import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX
} from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { api, type CanvasNodeData } from '../../api'
import {
  CROP_HANDLES,
  FULL_CROP,
  cropToPx,
  fitCrop,
  fitWhole,
  isFullSel,
  moveCropSel,
  pxToCrop,
  resizeCropSel,
  type CropBox,
  type CropHandle,
  type PixelRect
} from '../../lib/canvas-crop'

/**
 * 画布节点组件（第八十八阶段）。
 *
 * 色值一律走 src/styles.css 里的 CSS 变量（渲染侧 .tsx 零裸 hex 不变量）。
 * 图片节点只拿到 mediaCode 引用，真实图片运行时再向主进程要 data URL。
 *
 * 第九十阶段（阶段二缺口⑨）：文本节点支持**双击内联编辑**。
 * 写回**必须**走既有 `canvas:apply-operations` 操作管线（幂等键 + baseRevision 乐观锁），
 * 绝不另开直接写盘的路径。
 */

/** 文本写回通道（由 Canvas.tsx 通过 Context 注入，底层就是 apply-operations） */
export interface CanvasNodePatchApi {
  /**
   * 写回节点正文。
   *
   * @returns ok=false 时带错误文案（版本冲突 / 节点不存在等）
   */
  patchText(nodeId: string, text: string): Promise<{ ok: boolean; error?: string }>
}

export const CanvasNodePatchContext = createContext<CanvasNodePatchApi | null>(null)

/**
 * 裁剪通道（第一百二十三阶段）：由 Canvas.tsx 通过 Context 注入。
 *
 * 写回仍走既有 `canvas:apply-operations` 操作管线（幂等键 + baseRevision 乐观锁），
 * 不另开直接写盘的路径。
 */
export interface CanvasCropApi {
  /** 当前处于裁剪态的节点 id（null = 不在裁剪态） */
  cropTargetId: string | null
  /** 应用裁剪（相对源图的归一化框） */
  applyCrop(nodeId: string, crop: CropBox): Promise<void>
  /** 退出裁剪态（不写回） */
  cancelCrop(): void
}

export const CanvasCropContext = createContext<CanvasCropApi | null>(null)

/** 裁剪交互用的指针事件（只要坐标 + stopPropagation） */
type CropPointerEvent = {
  clientX: number
  clientY: number
  stopPropagation: () => void
  /** 指针捕获：拖出节点框也要继续跟手（第一百二十八阶段） */
  pointerId?: number
  currentTarget?: unknown
}

/**
 * 节点框当前的画布缩放因子（屏幕 px / CSS px）。
 *
 * React Flow 的视口带 `scale()` 变换 → `getBoundingClientRect()` 给的是**屏幕 px**，
 * 而选区要写进 CSS `style.left/width`（**CSS px**），两者差一个 zoom。
 * 不除掉它：画布放大时选区会画偏、裁剪框也会落到错误位置（实测 zoom=2.5 时裁剪框整体偏移）。
 *
 * `.cnode-img-box` 无边框无内边距 → `rect.width / clientWidth` 就是 zoom。
 */
function boxZoom(el: HTMLElement, rect: DOMRect): number {
  const cw = el.clientWidth
  if (!cw || cw <= 0) return 1
  const z = rect.width / cw
  return z > 0.05 ? z : 1
}

/**
 * 连线把手（第九十二阶段：手动画线）。
 *
 * 每个节点**各一个** target（上）和 source（下），因此连线不需要带 handle id
 * （文档模型 CanvasEdge 只有 source/target 三个字段）。
 */
function CanvasHandles(): JSX.Element {
  return (
    <>
      <Handle type="target" position={Position.Top} className="cnode-handle nodrag nopan" />
      <Handle type="source" position={Position.Bottom} className="cnode-handle nodrag nopan" />
    </>
  )
}

/** 文本节点（多行文案，中文友好；双击进入内联编辑） */
export function CanvasTextNode({ id, data, selected }: NodeProps): JSX.Element {
  const d = data as CanvasNodeData
  const patch = useContext(CanvasNodePatchContext)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [err, setErr] = useState('')
  const taRef = useRef<HTMLTextAreaElement>(null)
  /** 提交闸门：失焦 + Enter 可能连着来，只提交一次 */
  const committing = useRef(false)

  // 进入编辑：把当前正文灌进草稿并聚焦
  useEffect(() => {
    if (!editing) return
    setDraft(d.text || '')
    const ta = taRef.current
    if (ta) {
      ta.focus()
      ta.setSelectionRange(ta.value.length, ta.value.length)
    }
  }, [editing, d.text])

  /** 提交（走 apply-operations；失败给可见提示，不假装成功） */
  const commit = useCallback(async (): Promise<void> => {
    if (committing.current) return
    committing.current = true
    const next = draft
    const origin = d.text ?? ''
    if (next === origin) {
      committing.current = false
      setEditing(false)
      return
    }
    try {
      if (!patch) {
        setErr('编辑通道不可用')
        setEditing(false)
        return
      }
      const res = await patch.patchText(id, next)
      if (!res.ok) {
        // 写回失败（版本冲突 / 节点不存在等）：留在编辑态并显示原因，草稿不丢
        setErr(res.error || '保存失败')
      } else {
        setErr('')
        setEditing(false)
      }
    } catch (e) {
      setErr(`保存失败：${(e as Error).message}`)
    } finally {
      committing.current = false
    }
  }, [d.text, draft, id, patch])

  /** 取消 */
  const cancel = useCallback((): void => {
    committing.current = true
    setEditing(false)
    setErr('')
    // 下一帧解锁，避免紧接着的 blur 又触发一次提交
    window.setTimeout(() => {
      committing.current = false
    }, 0)
  }, [])

  if (editing) {
    return (
      <div
        className={`cnode cnode-text${selected ? ' is-sel' : ''}`}
        data-testid="canvas-node-text"
      >
        <div className="cnode-head">{d.title || '文本'}</div>
        {/* nodrag/nopan：编辑时不让 React Flow 拖动节点 / 平移画布 */}
        <textarea
          ref={taRef}
          className="cnode-edit nodrag nopan"
          data-testid="canvas-node-edit"
          value={draft}
          placeholder="输入正文…"
          onChange={(e) => setDraft(e.target.value)}
          onMouseDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onBlur={() => void commit()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              void commit()
              return
            }
            if (e.key === 'Escape') {
              e.preventDefault()
              cancel()
            }
          }}
        />
        {err ? (
          <div className="cnode-edit-err" data-testid="canvas-node-edit-err">
            {err}
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div
      className={`cnode cnode-text${selected ? ' is-sel' : ''}`}
      data-testid="canvas-node-text"
      title="双击编辑正文"
      onDoubleClick={(e) => {
        e.stopPropagation()
        setErr('')
        setEditing(true)
      }}
    >
      <CanvasHandles />
      <div className="cnode-head">{d.title || '文本'}</div>
      <div className="cnode-body">{d.text || ''}</div>
      {err ? (
        <div className="cnode-edit-err" data-testid="canvas-node-edit-err">
          {err}
        </div>
      ) : null}
    </div>
  )
}

/** 图片节点（媒体引用 → 运行时向主进程要 data URL；第一百二十三阶段支持裁剪） */
export function CanvasImageNode({ id, data, selected }: NodeProps): JSX.Element {
  const d = data as CanvasNodeData
  const cropApi = useContext(CanvasCropContext)
  const [src, setSrc] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [nat, setNat] = useState<{ w: number; h: number }>({
    w: d.mediaWidth ?? 0,
    h: d.mediaHeight ?? 0
  })
  const [box, setBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 })
  const [sel, setSel] = useState<{ left: number; top: number; width: number; height: number } | null>(
    null
  )
  const boxRef = useRef<HTMLDivElement>(null)
  /**
   * 裁剪拖动会话（第一百二十八阶段 · 选区手柄）。
   *   - new    空白处按下 → 重新框选
   *   - move   选区内部按下 → 整体移动
   *   - resize 手柄上按下 → 按手柄拉伸
   */
  const dragRef = useRef<{
    mode: 'new' | 'move' | 'resize'
    handle?: CropHandle
    startX: number
    startY: number
    startSel: PixelRect | null
  } | null>(null)
  const cropping = Boolean(cropApi && cropApi.cropTargetId === id)

  useEffect(() => {
    let alive = true
    if (!d.mediaCode) {
      setSrc(null)
      return
    }
    setFailed(false)
    void api.canvas.mediaData(d.mediaCode).then((url) => {
      if (!alive) return
      setSrc(url)
      if (!url) setFailed(true)
    })
    return () => {
      alive = false
    }
  }, [d.mediaCode])

  // 量出节点里的图片框（裁剪映射全靠它）
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = (): void => setBox({ w: el.clientWidth, h: el.clientHeight })
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // 进出裁剪态：预置选区 = 已有裁剪框（没有就整图）
  useEffect(() => {
    if (!cropping) {
      setSel(null)
      return
    }
    if (box.w > 0 && box.h > 0 && nat.w > 0 && nat.h > 0) {
      setSel(cropToPx(d.crop ?? FULL_CROP, box.w, box.h, nat.w, nat.h))
    }
  }, [cropping, box.w, box.h, nat.w, nat.h, d.crop])

  // 裁剪态显示整图（用户要框选全图范围）；平时按裁剪框显示
  const fit = useMemo(
    () =>
      cropping
        ? fitWhole(box.w, box.h, nat.w, nat.h)
        : fitCrop(box.w, box.h, nat.w, nat.h, d.crop),
    [cropping, box.w, box.h, nat.w, nat.h, d.crop]
  )

  /** 抓住指针（拖出节点框也要继续跟手） */
  const capture = (e: CropPointerEvent): void => {
    const t = e.currentTarget as { setPointerCapture?: (id: number) => void } | undefined
    if (t && typeof t.setPointerCapture === 'function' && typeof e.pointerId === 'number') {
      try {
        t.setPointerCapture(e.pointerId)
      } catch {
        /* 某些环境不支持捕获 → 退化成普通跟手 */
      }
    }
  }

  const onDown = (e: CropPointerEvent): void => {
    if (!cropping) return
    const el = boxRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const z = boxZoom(el, r)
    const x = (e.clientX - r.left) / z
    const y = (e.clientY - r.top) / z
    dragRef.current = { mode: 'new', startX: x, startY: y, startSel: null }
    setSel({ left: x, top: y, width: 0, height: 0 })
    capture(e)
    e.stopPropagation()
  }

  /** 选区内部按下 → 整体移动（第一百二十八阶段） */
  const onSelDown = (e: CropPointerEvent): void => {
    if (!cropping || !sel) return
    // 整图预设选区：移动被夹成 no-op，还会截走遮罩所有按下 → 让位给重新框选
    if (isFullSel(sel, box.w, box.h, nat.w, nat.h)) {
      onDown(e)
      return
    }
    const el = boxRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const z = boxZoom(el, r)
    dragRef.current = {
      mode: 'move',
      startX: (e.clientX - r.left) / z,
      startY: (e.clientY - r.top) / z,
      startSel: { ...sel }
    }
    capture(e)
    e.stopPropagation()
  }

  /** 手柄上按下 → 按手柄拉伸（第一百二十八阶段） */
  const onHandleDown = (e: CropPointerEvent, handle: CropHandle): void => {
    if (!cropping || !sel) return
    const el = boxRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const z = boxZoom(el, r)
    dragRef.current = {
      mode: 'resize',
      handle,
      startX: (e.clientX - r.left) / z,
      startY: (e.clientY - r.top) / z,
      startSel: { ...sel }
    }
    capture(e)
    e.stopPropagation()
  }

  const onMove = (e: CropPointerEvent): void => {
    const drag = dragRef.current
    if (!drag) return
    const el = boxRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const z = boxZoom(el, r)
    const x = (e.clientX - r.left) / z
    const y = (e.clientY - r.top) / z
    if (drag.mode === 'move' && drag.startSel) {
      setSel(moveCropSel(drag.startSel, x - drag.startX, y - drag.startY, box.w, box.h))
    } else if (drag.mode === 'resize' && drag.startSel && drag.handle) {
      setSel(
        resizeCropSel(drag.startSel, drag.handle, x - drag.startX, y - drag.startY, box.w, box.h)
      )
    } else {
      setSel({
        left: Math.min(drag.startX, x),
        top: Math.min(drag.startY, y),
        width: Math.abs(x - drag.startX),
        height: Math.abs(y - drag.startY)
      })
    }
    e.stopPropagation()
  }

  const onUp = (): void => {
    dragRef.current = null
  }

  /** 应用裁剪（写回相对源图的归一化框） */
  const apply = (): void => {
    if (!sel || !cropApi) return
    if (sel.width < 4 || sel.height < 4) return
    const crop = pxToCrop(sel, box.w, box.h, nat.w, nat.h)
    void cropApi.applyCrop(id, crop)
  }

  return (
    <div
      className={`cnode cnode-image${selected ? ' is-sel' : ''}`}
      data-testid="canvas-node-image"
    >
      <CanvasHandles />
      <div className="cnode-img-box" ref={boxRef} data-testid="canvas-image-box">
        {src ? (
          <img
            className="cnode-img"
            src={src}
            alt={d.title || '图片'}
            draggable={false}
            style={{ width: fit.width, height: fit.height, left: fit.left, top: fit.top }}
            onLoad={(e) => {
              const img = e.currentTarget
              if (img.naturalWidth > 0) setNat({ w: img.naturalWidth, h: img.naturalHeight })
            }}
          />
        ) : (
          <div className="cnode-img-missing">{failed ? '图片读不到' : '加载中…'}</div>
        )}
        {d.crop && !cropping ? (
          <div className="cnode-crop-badge" data-testid="canvas-crop-badge">
            已裁剪
          </div>
        ) : null}
        {cropping ? (
          <div
            className="cnode-crop nodrag nopan"
            data-testid="canvas-crop-overlay"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
          >
            {sel ? (
              <div
                className="cnode-crop-sel"
                data-testid="canvas-crop-sel"
                style={{ left: sel.left, top: sel.top, width: sel.width, height: sel.height }}
                onPointerDown={onSelDown}
              >
                {CROP_HANDLES.map((h) => (
                  <span
                    key={h}
                    className={`cnode-crop-handle cnode-crop-handle-${h} nodrag nopan`}
                    data-testid={`canvas-crop-handle-${h}`}
                    onPointerDown={(e) => onHandleDown(e, h)}
                  />
                ))}
              </div>
            ) : null}
            <div
              className="cnode-crop-bar nodrag nopan"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <button className="cnode-crop-btn" data-testid="canvas-crop-apply" onClick={apply}>
                应用裁剪
              </button>
              <button
                className="cnode-crop-btn"
                data-testid="canvas-crop-cancel"
                onClick={() => cropApi?.cancelCrop()}
              >
                取消
              </button>
            </div>
          </div>
        ) : null}
      </div>
      {d.title ? <div className="cnode-head">{d.title}</div> : null}
    </div>
  )
}

/** 分组容器（可装子节点） */
export function CanvasGroupNode({ data, selected }: NodeProps): JSX.Element {
  const d = data as CanvasNodeData
  return (
    <div
      className={`cnode cnode-group${selected ? ' is-sel' : ''}`}
      data-testid="canvas-node-group"
    >
      <CanvasHandles />
      <span className="cnode-group-label">{d.title || '分组'}</span>
    </div>
  )
}

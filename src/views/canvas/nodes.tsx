import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type JSX
} from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { api, type CanvasNodeData } from '../../api'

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

/** 图片节点（媒体引用 → 运行时向主进程要 data URL） */
export function CanvasImageNode({ data, selected }: NodeProps): JSX.Element {
  const d = data as CanvasNodeData
  const [src, setSrc] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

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

  return (
    <div
      className={`cnode cnode-image${selected ? ' is-sel' : ''}`}
      data-testid="canvas-node-image"
    >
      <CanvasHandles />
      {src ? (
        <img className="cnode-img" src={src} alt={d.title || '图片'} draggable={false} />
      ) : (
        <div className="cnode-img-missing">{failed ? '图片读不到' : '加载中…'}</div>
      )}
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

import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react'
import {
  Background,
  ReactFlow,
  ReactFlowProvider,
  applyEdgeChanges,
  applyNodeChanges,
  useReactFlow,
  useViewport,
  type Edge,
  type EdgeChange,
  type Connection,
  type InternalNode,
  type Node,
  type NodeChange,
  type NodeTypes
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  api,
  type CanvasDocument,
  type CanvasDocumentMeta,
  type CanvasEdge,
  type CanvasHistory,
  type CanvasNode,
  type CanvasNodePatch,
  type CanvasOperation,
  type CanvasOperationItem
} from '../api'
import {
  CanvasCropContext,
  CanvasGroupNode,
  CanvasImageNode,
  CanvasNodePatchContext,
  CanvasTextNode,
  type CanvasCropApi,
  type CanvasNodePatchApi
} from './canvas/nodes'
import { type CropBox } from '../lib/canvas-crop'
import { GROUP_DEFAULT_TITLE, planGroup, planUngroup } from '../lib/canvas-group'
import { computeLayerOrder, type LayerMode } from '../../electron/shared/canvas-layer'

/**
 * 画布视图（第八十八阶段；对标达笔「达笔 / 无限画布」阶段一）。
 *
 * 分层：
 *   主进程 electron/main/canvas/*  —— 文档落盘 + 操作校验（幂等 + 乐观锁）
 *   本文件                            —— React Flow 画布 + 工具栏 + 撤销/重做
 *
 * 交互约定（探针铁证）：
 *   - 滚轮缩放**默认关**（zoomOnScroll=false）：普通滚轮不被画布劫持，交给页面滚动
 *   - Ctrl/⌘ + 滚轮缩放（zoomActivationKeyCode）
 *   - onlyRenderVisibleElements 打开（阶段一不做自研虚拟化）
 *   - 文本随 viewport transform 缩放（Chrome 会为 transform 重栅格化，不糊）
 */

const NODE_TYPES: NodeTypes = {
  text: CanvasTextNode,
  image: CanvasImageNode,
  group: CanvasGroupNode
}

/** 撤销栈的一格：正向操作 + 逆向操作 */
interface HistoryEntry {
  forward: CanvasOperationItem[]
  inverse: CanvasOperationItem[]
}

/** 文档 → React Flow 节点 */
function toFlowNodes(doc: CanvasDocument, selected: Set<string>): Node[] {
  // zIndex = 数组下标（第一百三十阶段：图层顺序 = 文档 nodes 数组顺序）。
  // 不给 zIndex 时 RF v12 的 'basic' 模式把所有节点算成 z=0，只靠 DOM 顺序决定压盖；
  // 显式给下标后，屏幕层叠 == 导出层叠。
  return doc.nodes.map((n, idx) => ({
    id: n.id,
    type: n.type,
    position: { x: n.position.x, y: n.position.y },
    data: { ...n.data } as Record<string, unknown>,
    parentId: n.parentId ?? undefined,
    width: n.width,
    height: n.height,
    zIndex: idx,
    selected: selected.has(n.id)
  }))
}

/** 文档 → React Flow 连线 */
function toFlowEdges(doc: CanvasDocument): Edge[] {
  return doc.edges.map((e) => ({ id: e.id, source: e.source, target: e.target }))
}

/** 两个节点是否等价（用于算逆操作） */
function sameNode(a: CanvasNode, b: CanvasNode): boolean {
  return (
    a.type === b.type &&
    a.position.x === b.position.x &&
    a.position.y === b.position.y &&
    (a.parentId ?? null) === (b.parentId ?? null) &&
    a.width === b.width &&
    a.height === b.height &&
    JSON.stringify(a.data) === JSON.stringify(b.data)
  )
}

/**
 * 由「前一个文档 → 后一个文档」算出逆操作（撤销用）。
 *
 * 顺序有讲究：
 *   1. 恢复节点（upsertNodes）
 *   2. 恢复连线（upsertEdges）
 *   3. 删掉新增的连线（removeEdges）—— 必须在删节点**之前**，否则线已被连带删掉
 *   4. 删掉新增的节点（removeNodes）
 */
function computeInverse(prev: CanvasDocument, next: CanvasDocument): CanvasOperationItem[] {
  const ops: CanvasOperationItem[] = []
  const prevNodes = new Map(prev.nodes.map((n) => [n.id, n]))
  const nextNodes = new Map(next.nodes.map((n) => [n.id, n]))
  const restore = prev.nodes.filter((n) => {
    const after = nextNodes.get(n.id)
    return !after || !sameNode(n, after)
  })
  const added = next.nodes.filter((n) => !prevNodes.has(n.id))
  const prevEdges = new Map(prev.edges.map((e) => [e.id, e]))
  const nextEdges = new Map(next.edges.map((e) => [e.id, e]))
  const restoreEdges = prev.edges.filter((e) => !nextEdges.has(e.id))
  const addedEdges = next.edges.filter((e) => !prevEdges.has(e.id))

  if (restore.length > 0) ops.push({ type: 'upsertNodes', nodes: restore })
  if (restoreEdges.length > 0) ops.push({ type: 'upsertEdges', edges: restoreEdges })
  if (addedEdges.length > 0) ops.push({ type: 'removeEdges', edgeIds: addedEdges.map((e) => e.id) })
  if (added.length > 0) ops.push({ type: 'removeNodes', nodeIds: added.map((n) => n.id) })
  return ops
}

/** 生成一个幂等键 */
function newOperationId(): string {
  return `op-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** 新节点 id */
function newNodeId(): string {
  return `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** 新连线 id（第九十二阶段：与节点 id 同风格的前缀） */
function newEdgeId(): string {
  return `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** 文本节点默认尺寸 */
const TEXT_NODE_W = 260
const TEXT_NODE_H = 140
/** 分组容器默认尺寸 */
const GROUP_NODE_W = 520
const GROUP_NODE_H = 360
/** 图片节点最大显示宽度 */
const IMAGE_MAX_W = 420

/**
 * 画布网格边长（第九十四阶段 · 达笔 P0-4 网格吸附）。
 *
 * 吸附网格必须与背景网格**同源**：否则「吸到的点」和「看到的格点」是两套坐标系，
 * 节点角点落在格点之间，看着像没吸上。
 */
const GRID_SIZE = 20

/**
 * 拖动过程中的即时落盘节流（第一百二十七阶段）。
 *
 * 拖动时每隔这么久把最新位置写一次盘 —— 掉电/崩溃最多丢最后一拍，
 * 而不是像以前那样整段拖动（可能几十秒）都只在松手那一瞬间才写。
 */
const DRAG_PERSIST_INTERVAL_MS = 400

/** 单个节点的拖动落位（位置 + 归属分组） */
type DragPlace = { position: { x: number; y: number }; parentId: string | null }

/**
 * 画布交互模式（第九十三阶段第二轮 · 达笔 P0-3）。
 *
 * pan    —— 平移模式：空白处左键拖拽 = 平移画布（**保持 ecclaw 既有默认行为**）
 * select —— 框选模式：空白处左键拖拽 = 拉框选节点
 *
 * 快捷键 H / V（对齐达笔 oc-canvas-mode-switch）。
 */
type CanvasMode = 'pan' | 'select'

export default function CanvasView(props: {
  documentId: string | null
  onSelectDocument: (documentId: string) => void
}): JSX.Element {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  )
}

function CanvasInner({
  documentId,
  onSelectDocument
}: {
  documentId: string | null
  onSelectDocument: (documentId: string) => void
}): JSX.Element {
  const rf = useReactFlow()
  const vp = useViewport()
  const wrapRef = useRef<HTMLDivElement>(null)
  const docRef = useRef<CanvasDocument | null>(null)
  const [docs, setDocs] = useState<CanvasDocumentMeta[]>([])
  const [doc, setDoc] = useState<CanvasDocument | null>(null)
  const [nodes, setNodes] = useState<Node[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [selected, setSelected] = useState<string[]>([])
  /** 选中的连线（第九十二阶段：手动画线后要能选中并删除） */
  const [selectedEdgeIds, setSelectedEdgeIds] = useState<string[]>([])
  const [undoStack, setUndoStack] = useState<HistoryEntry[]>([])
  const [redoStack, setRedoStack] = useState<HistoryEntry[]>([])
  /** 撤销/重做栈的 ref（回调里要读最新值，不进依赖数组） */
  const undoRef = useRef<HistoryEntry[]>([])
  const redoRef = useRef<HistoryEntry[]>([])
  const [zoomOnScroll, setZoomOnScroll] = useState(false)
  /** 视图三态（第九十三阶段 · 达笔 P0-2）：all=完整 / focus=隐藏节点副信息 / minimal=只留主视觉 */
  const [canvasView, setCanvasView] = useState<'all' | 'focus' | 'minimal'>('all')
  /** 平移 / 框选双模式（第九十三阶段第二轮 · 达笔 P0-3）：默认平移 = 保持既有左键拖拽平移行为 */
  const [canvasMode, setCanvasMode] = useState<CanvasMode>('pan')
  /** 网格吸附（第九十四阶段 · 达笔 P0-4）：拖动节点时实时对齐背景网格；默认关（零回归） */
  const [snapToGrid, setSnapToGrid] = useState(false)
  const [title, setTitle] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  /** 处于裁剪态的节点 id（第一百二十三阶段；null = 不在裁剪态） */
  const [cropTargetId, setCropTargetId] = useState<string | null>(null)
  /**
   * 导出参数（第一百三十六阶段：**PNG / SVG 合并为一个面板，共享一份参数**）。
   *
   * 底色 / 留白两格式同口径 → 只存一份（改一次两种格式一起生效）；
   * 倍率只对 PNG 有意义（矢量放大不糊）→ 只在 PNG 分支出现。
   */
  const [exportOpts, setExportOpts] = useState<{
    background: 'white' | 'transparent'
    padding: number
    scale: number
    // 导出范围（第一百三十七阶段）：all = 整张画布；selected = 只导选中内容
    scope: 'all' | 'selected' | 'images'
  }>({ background: 'white', padding: 24, scale: 1, scope: 'all' })
  /** 导出格式（第一百三十六阶段：面板内选 PNG / SVG；第一百三十七阶段加 JPG） */
  const [exportFormat, setExportFormat] = useState<'png' | 'jpg' | 'svg'>('png')
  /** 导出参数面板是否展开（第一百三十六阶段：一个面板、两种格式） */
  const [showExportPanel, setShowExportPanel] = useState(false)
  /**
   * 批量导出的**完成态汇总**（第一百三十九阶段 · 对齐达笔导出进度卡的终态）。
   *
   * 达笔的进度卡有流式阶段（preparing / packing / processing，带 completed/total 与取消按钮），
   * 但 ecclaw 的批量导出是**一次 IPC 调用**，主进程跑完才回结果 → 拿不到中间态。
   * 计划文档 Stage 2 允许「能只做完成态汇总就只做汇总」→ 这里只落完成态：
   * 成功（文件清单）/ 失败（渲染或写盘出错）/ 跳过（缺媒体引用，没开始）三张清单。
   */
  const [exportReport, setExportReport] = useState<{
    dir: string
    files: Array<{ nodeId: string; title: string; filePath: string }>
    failed: Array<{ nodeId: string; title: string; message: string }>
    skipped: Array<{ nodeId: string; title: string; message: string }>
  } | null>(null)
  /** 内置画布 Agent 能力开关（第九十一阶段：内置技能 + 命令行入口，不是 MCP 服务器，默认关） */
  const [agentCapabilityEnabled, setAgentCapabilityEnabled] = useState(false)
  /** 选中集合的 ref（回调里要读最新值，不进依赖数组） */
  const selectedRef = useRef<string[]>([])
  /** 最近一次操作失败的原因（节点内联编辑要把失败原因回报给用户） */
  const opErrorRef = useRef<string>('')
  /**
   * 拖动会话（第一百二十七阶段 · 拖动即时落盘）。
   *
   * 整段拖动 = **一次撤销**（逆操作回到拖动开始前的位置），
   * 拖动过程中每隔一拍拍一次盘（掉电/崩溃最多丢最后一拍）。
   */
  const dragSessionRef = useRef<{
    /** 被抓住的那个节点（RF 回调的 node 参数恒是它） */
    nodeId: string
    /** 本次拖动涉及的所有节点（多选拖动 = 整组）的起始位置 / 父节点 */
    start: Map<string, { position: { x: number; y: number }; parentId: string | null }>
    /** 还没写盘的最新落位（按节点 id；多选拖动 = 多个） */
    pending: Map<string, DragPlace> | null
  } | null>(null)
  /** 即时落盘的节流定时器（null = 没有待写） */
  const dragFlushTimerRef = useRef<number | null>(null)
  /** 正在飞的那次即时落盘（松手时要等它落地，否则最终写会用过期 baseRevision → 版本冲突） */
  const dragFlushPromiseRef = useRef<Promise<void> | null>(null)
  /** 落盘函数的 ref（定时器回调里要拿最新实现，不进依赖数组） */
  const flushDragRef = useRef<(() => Promise<void>) | null>(null)
  useEffect(() => {
    selectedRef.current = selected
  }, [selected])
  /**
   * 选区上报（C47 · 第一百九十阶段 · 会话↔画布绑定 + 选区读取）。
   *
   * 选区只活在**渲染层**的 React state 里，主进程从来不知道用户选了什么
   * ⇒ agent 侧读不到选区（达笔「已选中媒体直接作为生成输入」的真实缺口）。
   * 这里把 **documentId + 选中的节点 id** 推给主进程，主进程只记在**内存**里
   * （不落盘、不进 settings、不进撤销历史），agent 经宿主桥读它。
   */
  useEffect(() => {
    const docId = docRef.current?.documentId ?? documentId ?? ''
    void api.canvas.setSelection(docId, selected).catch(() => {
      /* 上报失败不打断画布本身（主进程没收到就当没选） */
    })
  }, [selected, doc?.documentId, documentId])
  // 离开画布视图时清掉选区（主进程不留过期的选区）
  useEffect(
    () => () => {
      try {
        void api.canvas.setSelection('', []).catch(() => {})
      } catch {
        /* 渲染进程已在收尾，报不上就报不上 */
      }
    },
    []
  )
  // 卸载时清掉待写定时器（别在组件没了之后还写盘）
  useEffect(
    () => () => {
      if (dragFlushTimerRef.current !== null) {
        window.clearTimeout(dragFlushTimerRef.current)
        dragFlushTimerRef.current = null
      }
    },
    []
  )

  /** 同时更新撤销/重做两条栈（state + ref 一起改，回调里读 ref 拿最新值） */
  const setStacks = useCallback((undo: HistoryEntry[], redo: HistoryEntry[]): void => {
    undoRef.current = undo
    redoRef.current = redo
    setUndoStack(undo)
    setRedoStack(redo)
  }, [])

  /**
   * 撤销历史落盘（第一百二十四阶段：撤销栈跨重启持久化）。
   *
   * 整份覆盖写（渲染侧持有完整的两条栈）→ 主进程落到 `<canvasDir>/<docId>/history.json`。
   * `revision` = 写这份历史时文档的版本号 → 重启后载入时与文档当前版本比对，
   * 对不上就作废（fail-closed）：说明文档被别处改过，撤销会回退掉不属于这条历史的改动。
   *
   * 写失败不打断画布本身（只是这次撤销历史没存上）→ 静默吞掉。
   */
  const persistHistory = useCallback(
    async (docId: string, undo: HistoryEntry[], redo: HistoryEntry[], revision: number): Promise<void> => {
      const history: CanvasHistory = {
        documentId: docId,
        revision,
        updatedAt: new Date().toISOString(),
        undo,
        redo
      }
      try {
        await api.canvas.saveHistory(docId, history)
      } catch {
        /* 存不上就存不上：画布本身照常用 */
      }
    },
    []
  )

  // 视图三态循环（Tab，对齐达笔 oc-canvas-zoom-controls；输入控件聚焦时不劫持 Tab）
  useEffect(() => {
    const cycleView = (): void => {
      setCanvasView((v) => (v === 'all' ? 'focus' : v === 'focus' ? 'minimal' : 'all'))
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      // 画布不可见（被其他视图隐藏）时不响应，避免劫持全局 Tab 焦点遍历
      const wrap = wrapRef.current
      if (!wrap || wrap.offsetParent === null) return
      e.preventDefault()
      cycleView()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /**
   * 平移 / 框选双模式快捷键（第九十三阶段第二轮 · 达笔 P0-3）：H = 平移，V = 框选。
   *
   * 护栏与 Tab 键一致：输入控件聚焦时不劫持、画布不可见（被其他视图隐藏）时不响应，
   * 带 Ctrl/⌘/Alt 时不响应（留给系统与快捷键组合）。
   */
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k !== 'h' && k !== 'v') return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      const wrap = wrapRef.current
      if (!wrap || wrap.offsetParent === null) return
      e.preventDefault()
      setCanvasMode(k === 'h' ? 'pan' : 'select')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /**
   * 网格吸附快捷键（第九十四阶段 · 达笔 P0-4）：G = 开 / 关网格吸附。
   *
   * 护栏与 H/V 一致：输入控件聚焦时不劫持、画布不可见（被其他视图隐藏）时不响应、
   * 带 Ctrl/⌘/Alt 时不响应（留给系统与快捷键组合）。
   */
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.toLowerCase() !== 'g') return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      const wrap = wrapRef.current
      if (!wrap || wrap.offsetParent === null) return
      e.preventDefault()
      setSnapToGrid((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /** 吸附网格（与背景 gap 同源；引用稳定，避免每次渲染都改动 store） */
  const snapGrid = useMemo<[number, number]>(() => [GRID_SIZE, GRID_SIZE], [])

  /** 自绘缩放控件（第九十三阶段 · 达笔 P0-1）：适配当前选区，未选中时退化为适配全部 */
  const fitSelection = useCallback((): void => {
    const targets = selectedRef.current
      .map((id) => rf.getInternalNode(id))
      .filter((n): n is InternalNode => n != null)
    void rf.fitView({
      nodes: targets.length > 0 ? targets : undefined,
      padding: 0.2,
      duration: 200
    })
  }, [rf])

  /** 文档清单 */
  const refreshDocs = useCallback(async (): Promise<void> => {    try {
      const list = await api.canvas.listDocuments()
      setDocs(list)
    } catch {
      /* 忽略：清单读不到不影响主流程 */
    }
  }, [])

  /** 读一次内置画布 Agent 能力开关的当前值 */
  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const on = await api.canvas.getAgentCapabilityEnabled()
        if (alive) setAgentCapabilityEnabled(on)
      } catch {
        /* 读不到就按默认关 */
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  /** 切换内置画布 Agent 能力开关（写 <stateDir>/canvas-agent.json） */
  const toggleAgentCapability = useCallback(async (next: boolean): Promise<void> => {
    try {
      const applied = await api.canvas.setAgentCapabilityEnabled(next)
      setAgentCapabilityEnabled(applied)
      setStatus(
        applied
          ? '已开启 Agent 画布能力（内置）：agent 现在可以通过应用自带命令操作画布。'
          : '已关闭 Agent 画布能力（内置）：agent 侧不能再操作画布。'
      )
    } catch (err) {
      setStatus(`切换 Agent 画布工具失败：${(err as Error).message || String(err)}`)
    }
  }, [])

  /** 载入一份文档 */
  const loadDoc = useCallback(
    async (id: string): Promise<void> => {
      try {
        const snap = await api.canvas.getSnapshot(id)
        docRef.current = snap.document
        setDoc(snap.document)
        setTitle(snap.document.title)
        setNodes(toFlowNodes(snap.document, new Set()))
        setEdges(toFlowEdges(snap.document))
        setSelected([])
        // 撤销历史（第一百二十四阶段）：从磁盘恢复；版本对不上就作废（fail-closed）
        let restored: HistoryEntry[] = []
        let restoredRedo: HistoryEntry[] = []
        let note = ''
        try {
          const h = await api.canvas.getHistory(id)
          if (h && h.revision === snap.document.revision) {
            restored = h.undo ?? []
            restoredRedo = h.redo ?? []
          } else if (h) {
            note = '撤销历史与当前版本不一致，已清空'
          }
        } catch {
          /* 读不到历史 = 没有可撤销的操作 */
        }
        setStacks(restored, restoredRedo)
        setStatus(note)
        onSelectDocument(id)
      } catch (err) {
        setStatus(`打开画布失败：${(err as Error).message}`)
      }
    },
    [onSelectDocument, setStacks]
  )

  // 首次进入：拉清单 + 打开当前（或第一份）文档
  useEffect(() => {
    void (async () => {
      await refreshDocs()
      const list = await api.canvas.listDocuments()
      const target = documentId ?? list[0]?.documentId ?? null
      if (target) await loadDoc(target)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 外部（会话 → 画布）切到另一份文档
  useEffect(() => {
    if (!documentId) return
    if (docRef.current?.documentId === documentId) return
    void loadDoc(documentId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentId])

  /**
   * 应用一批操作（幂等 + 乐观锁由主进程兜底）。
   *
   * opts（第一百二十七阶段新增）：
   *   - `transient`：中间态写入（拖动过程中的即时落盘）→ 不进撤销栈、不写撤销历史、
   *     不重建 nodes/edges 状态（拖动中以 React Flow 的内部位置为准）、
   *     不置 busy（免得拖动时工具条灰掉）、不刷文档清单。
   *   - `inverse`：自定义逆操作（整段拖动只算一步撤销时用 —— 逆操作要回到**拖动开始前**，
   *     而不是最后一次中间态）。
   */
  const applyOps = useCallback(
    async (
      items: CanvasOperationItem[],
      opts?: { transient?: boolean; inverse?: CanvasOperationItem[] }
    ): Promise<boolean> => {
      const cur = docRef.current
      if (!cur || items.length === 0) return false
      const operation: CanvasOperation = {
        operationId: newOperationId(),
        baseRevision: cur.revision,
        ops: items
      }
      const transient = opts?.transient === true
      if (!transient) setBusy(true)
      try {
        const res = await api.canvas.applyOperations(cur.documentId, operation)
        if (!res.ok || !res.document) {
          opErrorRef.current = res.error ?? '未知原因'
          setStatus(`操作被拒绝：${res.error ?? '未知原因'}`)
          return false
        }
        if (!res.duplicate && !transient) {
          const inverse = opts?.inverse ?? computeInverse(cur, res.document)
          const nextUndo = [...undoRef.current, { forward: items, inverse }].slice(-100)
          setStacks(nextUndo, [])
          // 撤销历史同步落盘（第一百二十四阶段）：退出应用后仍能撤销
          await persistHistory(res.document.documentId, nextUndo, [], res.document.revision)
        }
        docRef.current = res.document
        setDoc(res.document)
        if (!transient) {
          setNodes(toFlowNodes(res.document, new Set(selectedRef.current)))
          setEdges(toFlowEdges(res.document))
        }
        setStatus('')
        if (!transient) void refreshDocs()
        return true
      } catch (err) {
        opErrorRef.current = (err as Error).message
        setStatus(`操作失败：${(err as Error).message}`)
        return false
      } finally {
        if (!transient) setBusy(false)
      }
    },
    [refreshDocs, setStacks, persistHistory]
  )

  /**
   * 节点内联编辑的写回通道（第九十阶段）。
   *
   * **必须**复用 applyOps（= `canvas:apply-operations` 操作管线：幂等键 + baseRevision 乐观锁），
   * 不另开直接写盘的路径；baseRevision 过期（版本冲突）时返回失败原因，不假装成功。
   */
  const patchApi = useMemo<CanvasNodePatchApi>(
    () => ({
      patchText: async (nodeId: string, text: string) => {
        opErrorRef.current = ''
        const ok = await applyOps([{ type: 'patchNodes', patches: [{ id: nodeId, text }] }])
        return ok ? { ok: true } : { ok: false, error: opErrorRef.current || '保存失败' }
      }
    }),
    [applyOps]
  )

  /** 选中的图片节点（恰好选中一个、且是图片节点） */
  const selectedImageNode = useMemo<CanvasNode | undefined>(() => {
    if (selected.length !== 1) return undefined
    const node = doc?.nodes.find((n) => n.id === selected[0])
    return node && node.type === 'image' ? node : undefined
  }, [selected, doc])

  /**
   * 裁剪通道（第一百二十三阶段）。
   *
   * 写回**必须**走 applyOps（= `canvas:apply-operations` 操作管线：幂等键 + baseRevision 乐观锁），
   * 不另开直接写盘的路径；版本冲突时失败原因由 applyOps 落到状态条，不假装成功。
   */
  const cropApi = useMemo<CanvasCropApi>(
    () => ({
      cropTargetId,
      applyCrop: async (nodeId: string, crop: CropBox) => {
        setCropTargetId(null)
        await applyOps([{ type: 'patchNodes', patches: [{ id: nodeId, crop }] }])
      },
      cancelCrop: () => setCropTargetId(null)
    }),
    [cropTargetId, applyOps]
  )

  /**
   * 撤销 / 重做（都走同一套 IPC；逆向操作回放）。
   *
   * 返回是否真的回放成功 —— 失败时**不动两条栈**（第一百二十四阶段）：
   * 栈与文档状态必须始终对得上，否则撤销会跳过没撤成功的那一步。
   */
  const replay = useCallback(
    async (entry: HistoryEntry, dir: 'undo' | 'redo'): Promise<boolean> => {
      const cur = docRef.current
      if (!cur) return false
      const items = dir === 'undo' ? entry.inverse : entry.forward
      if (items.length === 0) return false
      const operation: CanvasOperation = {
        operationId: newOperationId(),
        baseRevision: cur.revision,
        ops: items
      }
      setBusy(true)
      try {
        const res = await api.canvas.applyOperations(cur.documentId, operation)
        if (!res.ok || !res.document) {
          setStatus(`${dir === 'undo' ? '撤销' : '重做'}失败：${res.error ?? '未知原因'}`)
          return false
        }
        docRef.current = res.document
        setDoc(res.document)
        setNodes(toFlowNodes(res.document, new Set(selectedRef.current)))
        setEdges(toFlowEdges(res.document))
        setStatus('')
        void refreshDocs()
        return true
      } catch (err) {
        setStatus(`${dir === 'undo' ? '撤销' : '重做'}失败：${(err as Error).message}`)
        return false
      } finally {
        setBusy(false)
      }
    },
    [refreshDocs]
  )

  const undo = useCallback((): void => {
    const entry = undoRef.current[undoRef.current.length - 1]
    const cur = docRef.current
    if (!entry || !cur) return
    void (async () => {
      const ok = await replay(entry, 'undo')
      if (!ok) return
      const nextUndo = undoRef.current.slice(0, -1)
      const nextRedo = [...redoRef.current, entry]
      setStacks(nextUndo, nextRedo)
      await persistHistory(
        cur.documentId,
        nextUndo,
        nextRedo,
        docRef.current?.revision ?? cur.revision
      )
    })()
  }, [replay, setStacks, persistHistory])

  const redo = useCallback((): void => {
    const entry = redoRef.current[redoRef.current.length - 1]
    const cur = docRef.current
    if (!entry || !cur) return
    void (async () => {
      const ok = await replay(entry, 'redo')
      if (!ok) return
      const nextUndo = [...undoRef.current, entry]
      const nextRedo = redoRef.current.slice(0, -1)
      setStacks(nextUndo, nextRedo)
      await persistHistory(
        cur.documentId,
        nextUndo,
        nextRedo,
        docRef.current?.revision ?? cur.revision
      )
    })()
  }, [replay, setStacks, persistHistory])

  /**
   * 新节点落位：在画布**可视区**内找一个不与已有顶层节点重叠的空位。
   *
   * 第九十二阶段踩坑：
   *   ① 原先所有新节点都固定落在视口中心 → 连点两次得到两个**完全重合**的节点，
   *      拖 source 把手时命中的是节点自己的 target 把手 → 被「不能连到自己」守卫拒 → 手动画线不可用。
   *   ② 只做「就近避让」但不约束在可视区内 → 大尺寸分组节点被推到视口外，
   *      而画布开了 onlyRenderVisibleElements → 节点根本不渲染（点了「新建分组」屏幕上什么都没有）。
   * 这里只做「可视区内就近避让」，不引入网格/对齐等额外语义。
   */
  const placeFreeSlot = useCallback(
    (w: number, h: number): { x: number; y: number } => {
      const el = wrapRef.current
      const vp = rf.getViewport()
      const cw = el?.clientWidth ?? 800
      const ch = el?.clientHeight ?? 600
      const gap = 24
      const pad = 8
      // 可视区范围（flow 坐标）
      const vLeft = -vp.x / vp.zoom
      const vTop = -vp.y / vp.zoom
      const vRight = vLeft + cw / vp.zoom
      const vBottom = vTop + ch / vp.zoom
      const rects = nodes
        .filter((n) => !n.parentId)
        .map((n) => ({
          x: n.position.x,
          y: n.position.y,
          w: (n.width ?? 0) + gap,
          h: (n.height ?? 0) + gap
        }))
      const hits = (x: number, y: number): boolean =>
        rects.some(
          (r) =>
            x < r.x + r.w && r.x < x + w + gap && y < r.y + r.h && r.y < y + h + gap
        )
      const clampX = (x: number): number =>
        Math.min(Math.max(x, vLeft + pad), Math.max(vLeft + pad, vRight - w - pad))
      const clampY = (y: number): number =>
        Math.min(Math.max(y, vTop + pad), Math.max(vTop + pad, vBottom - h - pad))
      // 起点 = 视口中心，夹进可视区
      const startX = clampX((cw / 2 - vp.x) / vp.zoom)
      const startY = clampY((ch / 2 - vp.y) / vp.zoom)
      // 候选顺序：右 → 下 → 左 → 上（水平优先，让第二个节点的 target 把手离第一个节点的 source 足够远）
      const dirs: [number, number][] = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1]
      ]
      const seen = new Set<string>()
      for (let i = 0; i < 12; i++) {
        for (const [dx, dy] of dirs) {
          const x = clampX(startX + dx * i * (w + gap))
          const y = clampY(startY + dy * i * (h + gap))
          const key = `${Math.round(x)}:${Math.round(y)}`
          if (seen.has(key)) continue
          seen.add(key)
          if (!hits(x, y)) return { x, y }
        }
      }
      // 第九十三阶段修复：可视区小到放不下两个不重叠节点（高 zoom）时，
      // 退而求其次「小步偏移」：允许部分重叠但绝不同点——
      // 同点会让手动画线失效（phase92 缺陷），推出视口会让节点不渲染（phase92 坑②），两头都不能踩
      const off = Math.max(24, Math.min(w, h) / 2)
      for (let i = 1; i <= 8; i++) {
        for (const [dx, dy] of dirs) {
          const x = startX + dx * i * off
          const y = startY + dy * i * off
          if (!rects.some((r) => Math.abs(r.x - x) < 1 && Math.abs(r.y - y) < 1)) return { x, y }
        }
      }
      return { x: startX, y: startY }
    },
    [nodes]
  )

  // 第九十三阶段修复：切换文档时重置视野，
  // 否则新文档继承旧文档的高 zoom/平移，placeFreeSlot 可视区小到没处落位。
  // 有节点 → fit 到内容；空文档 → 回到 zoom 1 的原点（保证有落位空间）
  useEffect(() => {
    if (!doc) return
    const t = window.setTimeout(() => {
      if (rf.getNodes().length > 0) void rf.fitView({ padding: 0.2, duration: 0 })
      else void rf.setViewport({ x: 0, y: 0, zoom: 1 })
    }, 80)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc?.documentId])

  /** 选中的分组容器（新建节点时塞进去） */
  const selectedGroup = useMemo((): Node | null => {
    const groups = nodes.filter((n) => n.type === 'group' && selected.includes(n.id))
    return groups.length === 1 ? groups[0] : null
  }, [nodes, selected])

  /** 新建文本节点 */
  const newTextNode = useCallback((): void => {
    const group = selectedGroup
    const node: CanvasNode = {
      id: newNodeId(),
      type: 'text',
      // 有分组父节点时：position 是**相对父节点**的偏移（React Flow 语义）
      position: group ? { x: 32, y: 32 } : placeFreeSlot(TEXT_NODE_W, TEXT_NODE_H),
      data: { title: '文本', text: '' },
      parentId: group ? group.id : null,
      width: TEXT_NODE_W,
      height: TEXT_NODE_H
    }
    void applyOps([{ type: 'upsertNodes', nodes: [node] }])
  }, [applyOps, placeFreeSlot, selectedGroup])

  /** 新建分组容器 */
  const newGroupNode = useCallback((): void => {
    const node: CanvasNode = {
      id: newNodeId(),
      type: 'group',
      position: placeFreeSlot(GROUP_NODE_W, GROUP_NODE_H),
      data: { title: '分组' },
      parentId: null,
      width: GROUP_NODE_W,
      height: GROUP_NODE_H
    }
    void applyOps([{ type: 'upsertNodes', nodes: [node] }])
  }, [applyOps, placeFreeSlot])

  /**
   * 编组（第一百三十五阶段）：把选中的节点装进一个新分组容器。
   *
   * 口径对齐达笔画布的「编组」：≥2 个节点才编组；选中的分组先解散（成员一起进新组）；
   * 新组压在**最底层**（图层顺序 = 文档 nodes 数组下标，下标小 = 压下面），
   * 否则分组底色会把成员盖住。
   *
   * 操作顺序有讲究（主进程 `removeNodes` 会连带删子孙）：
   * 建组 → 改父（成员摘到新组下）→ 删被解散的旧组 → 调层。
   */
  const groupSelected = useCallback(async (): Promise<void> => {
    const cur = docRef.current
    if (!cur) return
    const groupId = newNodeId()
    const plan = planGroup(cur.nodes, selected, groupId)
    if (!plan.group) {
      setStatus(plan.warning ?? '无法编组')
      return
    }
    const ops: CanvasOperationItem[] = [
      {
        type: 'upsertNodes',
        nodes: [
          {
            id: groupId,
            type: 'group',
            position: plan.group.position,
            width: plan.group.width,
            height: plan.group.height,
            data: { title: GROUP_DEFAULT_TITLE },
            parentId: null
          }
        ]
      },
      { type: 'patchNodes', patches: plan.patches }
    ]
    if (plan.removeNodeIds.length > 0) {
      ops.push({ type: 'removeNodes', nodeIds: plan.removeNodeIds })
    }
    ops.push({ type: 'reorderNodes', order: plan.order })
    const ok = await applyOps(ops)
    if (!ok) return
    // 编完选中新组（达笔同一口径）
    const next = docRef.current
    setSelected([groupId])
    if (next) setNodes(toFlowNodes(next, new Set([groupId])))
    setStatus('已编组')
  }, [applyOps, selected])

  /**
   * 解组：把分组里的成员提到顶层（`parentId` 清空、坐标转绝对），分组本身删除。
   *
   * 顺序有讲究：先 `patchNodes` 把成员摘出来，再 `removeNodes` 删分组 ——
   * 主进程删节点会**连带删掉子孙**，顺序反了成员会跟着一起没了。
   */
  const ungroupSelected = useCallback(async (): Promise<void> => {
    const cur = docRef.current
    if (!cur) return
    const groupIds = cur.nodes
      .filter((n) => n.type === 'group' && selected.includes(n.id))
      .map((n) => n.id)
    if (groupIds.length === 0) {
      setStatus('请先选中一个分组')
      return
    }
    const plan = planUngroup(cur.nodes, groupIds)
    const ops: CanvasOperationItem[] = []
    if (plan.patches.length > 0) ops.push({ type: 'patchNodes', patches: plan.patches })
    if (plan.removeNodeIds.length > 0) {
      ops.push({ type: 'removeNodes', nodeIds: plan.removeNodeIds })
    }
    const ok = await applyOps(ops)
    if (!ok) return
    const next = docRef.current
    const keep = selected.filter((id) => !plan.removeNodeIds.includes(id))
    setSelected(keep)
    if (next) setNodes(toFlowNodes(next, new Set(keep)))
    setStatus('已解组')
  }, [applyOps, selected])

  /** 能不能编组：至少选中两个节点 */
  const groupable = useMemo(() => selected.length >= 2, [selected])

  /** 选中的分组节点（解组入口） */
  const selectedGroups = useMemo(
    () => (doc?.nodes ?? []).filter((n) => n.type === 'group' && selected.includes(n.id)),
    [doc, selected]
  )

  /** 导入图片（主进程弹对话框 → 复制进 appData → 节点只存引用） */
  const importImage = useCallback((): void => {
    const cur = docRef.current
    if (!cur) return
    void (async () => {
      setBusy(true)
      try {
        const media = await api.canvas.importMedia(cur.documentId)
        if (!media) return
        const ratio =
          media.width && media.height ? media.height / media.width : 0.62
        const w = Math.min(IMAGE_MAX_W, media.width ?? IMAGE_MAX_W)
        const group = selectedGroup
        const node: CanvasNode = {
          id: newNodeId(),
          type: 'image',
          position: group
            ? { x: 32, y: 32 }
            : placeFreeSlot(w, Math.round(w * ratio)),
          data: {
            title: media.fileName,
            // 节点里**只存引用**，二进制不进文档
            mediaCode: media.mediaCode,
            mediaWidth: media.width ?? undefined,
            mediaHeight: media.height ?? undefined
          },
          parentId: group ? group.id : null,
          width: w,
          height: Math.round(w * ratio)
        }
        await applyOps([{ type: 'upsertNodes', nodes: [node] }])
      } catch (err) {
        setStatus(`导入图片失败：${(err as Error).message}`)
      } finally {
        setBusy(false)
      }
    })()
  }, [applyOps, placeFreeSlot, selectedGroup])

  /**
   * 派生新图（第一百二十三阶段）：按当前裁剪框把原图裁成**新的一张图**，作为新节点放上去。
   *
   * 原图不动（原节点保留裁剪框）；新图是独立的媒体文件（原图 + 裁剪 → 新 PNG）。
   */
  const deriveImage = useCallback(async (): Promise<void> => {
    const cur = docRef.current
    const node = selectedImageNode
    if (!cur || !node || !node.data.mediaCode || !node.data.crop) return
    setBusy(true)
    try {
      const media = await api.canvas.cropMedia(cur.documentId, node.data.mediaCode, node.data.crop)
      if (!media) {
        setStatus('派生失败：没能裁出新图')
        return
      }
      const mw = media.width ?? 0
      const mh = media.height ?? 0
      const w = Math.min(IMAGE_MAX_W, mw || IMAGE_MAX_W)
      const h = mw > 0 && mh > 0 ? Math.round((w * mh) / mw) : w
      const created: CanvasNode = {
        id: newNodeId(),
        type: 'image',
        position: placeFreeSlot(w, h),
        data: {
          title: `${node.data.title || '图片'}-裁剪`,
          mediaCode: media.mediaCode,
          mediaWidth: mw || undefined,
          mediaHeight: mh || undefined
        },
        parentId: null,
        width: w,
        height: h
      }
      await applyOps([{ type: 'upsertNodes', nodes: [created] }])
      setStatus('已派生新图')
    } catch (err) {
      setStatus(`派生新图失败：${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }, [applyOps, placeFreeSlot, selectedImageNode])

  /** 取消裁剪（恢复显示整图；原图本来就没动过） */
  const clearCrop = useCallback(async (): Promise<void> => {
    const node = selectedImageNode
    if (!node?.data.crop) return
    await applyOps([{ type: 'patchNodes', patches: [{ id: node.id, crop: null }] }])
  }, [applyOps, selectedImageNode])

  /**
   * 删除选中（第九十二阶段：节点 + 连线一起删）。
   *
   * **先删线、再删节点**：removeNodes 会连带删掉挂在节点上的线，
   * 若先删节点，后面那批 removeEdges 会因「连线不存在」被整批拒绝。
   */
  const deleteSelected = useCallback((): void => {
    if (selected.length === 0 && selectedEdgeIds.length === 0) return
    const ops: CanvasOperationItem[] = []
    if (selectedEdgeIds.length > 0) ops.push({ type: 'removeEdges', edgeIds: selectedEdgeIds })
    if (selected.length > 0) ops.push({ type: 'removeNodes', nodeIds: selected })
    void applyOps(ops)
  }, [applyOps, selected, selectedEdgeIds])

  /**
   * 调层（第一百三十阶段：置顶 / 上移 / 下移 / 置底）。
   *
   * 图层顺序 = 文档 `nodes` 数组顺序 → 这里算出新顺序，整份下发一条 `reorderNodes` 操作。
   * 逆操作就是「把旧顺序再发一遍」→ 撤销一步回到原层叠。
   */
  const moveLayer = useCallback(
    (mode: LayerMode): void => {
      const cur = docRef.current
      if (!cur) return
      const oldOrder = cur.nodes.map((n) => n.id)
      const next = computeLayerOrder(cur.nodes, selected, mode)
      if (next.join(',') === oldOrder.join(',')) {
        setStatus(mode === 'front' ? '已经在最上层' : mode === 'back' ? '已经在最下层' : '这一层没有可换位的对象')
        return
      }
      void applyOps([{ type: 'reorderNodes', order: next }], {
        inverse: [{ type: 'reorderNodes', order: oldOrder }]
      })
    },
    [applyOps, selected]
  )

  /** 能不能调层：选中里至少有一个顶层节点 */
  const layerable = useMemo(
    () => selected.some((id) => doc?.nodes.some((n) => n.id === id && !(n.parentId ?? null))),
    [selected, doc]
  )

  /** 保存（标题落盘；节点改动每批操作已经落盘） */
  const save = useCallback((): void => {
    const cur = docRef.current
    if (!cur) return
    void (async () => {
      try {
        const list = await api.canvas.rename(cur.documentId, title)
        setDocs(list)
        setStatus('已保存')
      } catch (err) {
        setStatus(`保存失败：${(err as Error).message}`)
      }
    })()
  }, [title])

  /** 导出文档 JSON */
  const exportDoc = useCallback((): void => {
    const cur = docRef.current
    if (!cur) return
    void (async () => {
      try {
        const file = await api.canvas.exportDocument(cur.documentId)
        setStatus(file ? `已导出：${file}` : '已取消导出')
      } catch (err) {
        setStatus(`导出失败：${(err as Error).message}`)
      }
    })()
  }, [])

  /** 导出范围对应的节点子集（第一百三十七阶段）：全量时传 undefined，不动老契约 */
  const exportNodeIds = useCallback(
    (): string[] | undefined => (exportOpts.scope === 'selected' ? selected : undefined),
    [exportOpts.scope, selected]
  )

  /**
   * 导出画布光栅图（第九十阶段；第一百三十二阶段带底色 / 留白 / 倍率；第一百三十七阶段加 JPG + 选中内容）
   *
   * PNG 与 JPG 共用一套参数（留白 / 倍率 / 范围），只差输出编码。
   */
  const exportRaster = useCallback(
    (format: 'png' | 'jpg'): void => {
      const cur = docRef.current
      if (!cur) return
      const opts = exportOpts
      const nodeIds = exportNodeIds()
      if (opts.scope === 'selected' && !nodeIds?.length) {
        setStatus('没有选中内容可导出')
        return
      }
      const label = format.toUpperCase()
      void (async () => {
        try {
          const res = await api.canvas.exportPng(cur.documentId, {
            background: format === 'jpg' ? 'white' : opts.background,
            padding: opts.padding,
            scale: opts.scale,
            format,
            nodeIds
          })
          if (!res) {
            setStatus('已取消导出')
            return
          }
          setStatus(`已导出 ${label}：${res.filePath}（${res.width}×${res.height}）`)
        } catch (err) {
          setStatus(`导出 ${label} 失败：${(err as Error).message}`)
        }
      })()
    },
    [exportOpts, exportNodeIds]
  )

  /**
   * 批量导出全部图片（第一百三十八阶段 · 对齐达笔「导出全部图片」）。
   *
   * 每个图片节点落一个文件（不生成合成画布）；目录由主进程弹「选择目录」。
   */
  const exportImages = useCallback(
    (format: 'png' | 'jpg'): void => {
      const cur = docRef.current
      if (!cur) return
      const opts = exportOpts
      // 重新导出前先清掉上一轮的汇总（别把旧清单和新结果混在一起）
      setExportReport(null)
      void (async () => {
        try {
          const res = await api.canvas.exportImages(cur.documentId, {
            background: format === 'jpg' ? 'white' : opts.background,
            padding: opts.padding,
            scale: opts.scale,
            format
          })
          if (!res) {
            setStatus('已取消导出')
            return
          }
          // 第一百三十九阶段：成功 / 失败 / 跳过 三张清单（失败与跳过分开记）
          const failed = res.failed ?? []
          setExportReport({
            dir: res.dir,
            files: res.files.map((f) => ({ nodeId: f.nodeId, title: f.title, filePath: f.filePath })),
            failed,
            skipped: res.skipped ?? []
          })
          setStatus(
            `导出完成：成功 ${res.files.length} 项，失败 ${failed.length} 项，跳过 ${(res.skipped ?? []).length} 项`
          )
        } catch (err) {
          setStatus(`批量导出失败：${(err as Error).message}`)
        }
      })()
    },
    [exportOpts]
  )

  /** 导出画布 SVG（第一百三十三阶段：矢量；底色 / 留白与 PNG 同口径，无倍率） */
  const exportSvg = useCallback((): void => {
    const cur = docRef.current
    if (!cur) return
    const opts = exportOpts
    const nodeIds = exportNodeIds()
    if (opts.scope === 'selected' && !nodeIds?.length) {
      setStatus('没有选中内容可导出')
      return
    }
    void (async () => {
      try {
        const res = await api.canvas.exportSvg(cur.documentId, {
          background: opts.background,
          padding: opts.padding,
          nodeIds
        })
        if (!res) {
          setStatus('已取消导出')
          return
        }
        setStatus(`已导出 SVG：${res.filePath}（${res.width}×${res.height}）`)
      } catch (err) {
        setStatus(`导出 SVG 失败：${(err as Error).message}`)
      }
    })()
  }, [exportOpts, exportNodeIds])

  /**
   * 打开导出面板（第一百三十六阶段）。
   *
   * 工具栏两个按钮「导出 PNG」「导出 SVG」是**同一个面板的两个入口**：
   * 点击 = 打开面板并预设格式；面板内可再切格式（参数共享，不丢）。
   * 再点同一个按钮 = 收起面板。
   */
  const openExportPanel = useCallback(
    (format: 'png' | 'jpg' | 'svg'): void => {
      if (showExportPanel && exportFormat === format) {
        setShowExportPanel(false)
        return
      }
      setExportFormat(format)
      // 「全部图片」只对光栅批量导出有效，SVG 模式回落「全部内容」
      if (format === 'svg') {
        setExportOpts((o) => (o.scope === 'images' ? { ...o, scope: 'all' } : o))
      }
      setShowExportPanel(true)
    },
    [showExportPanel, exportFormat]
  )

  /** 新建一份空文档 */
  const newDocument = useCallback((): void => {
    void (async () => {
      try {
        const snap = await api.canvas.createFromText('', '未命名画布')
        await refreshDocs()
        await loadDoc(snap.document.documentId)
      } catch (err) {
        setStatus(`新建画布失败：${(err as Error).message}`)
      }
    })()
  }, [loadDoc, refreshDocs])

  /** 删除当前文档 */
  const deleteDocument = useCallback((): void => {
    const cur = docRef.current
    if (!cur) return
    if (!window.confirm(`删除画布「${cur.title}」？`)) return
    void (async () => {
      try {
        await api.canvas.deleteDocument(cur.documentId)
        docRef.current = null
        setDoc(null)
        setNodes([])
        setEdges([])
        // 文档没了，它的撤销历史也没了（历史文件跟文档目录一起删）
        setStacks([], [])
        const list = await api.canvas.listDocuments()
        setDocs(list)
        if (list[0]) await loadDoc(list[0].documentId)
      } catch (err) {
        setStatus(`删除失败：${(err as Error).message}`)
      }
    })()
  }, [loadDoc, setStacks])

  /** 节点本地变化（拖动 / 选择） */
  const onNodesChange = useCallback((changes: NodeChange[]): void => {
    setNodes((nds) => applyNodeChanges(changes, nds))
  }, [])

  const onEdgesChange = useCallback((changes: EdgeChange[]): void => {
    setEdges((eds) => applyEdgeChanges(changes, eds))
  }, [])

  /**
   * 拖线落点 → 新建一条连线（第九十二阶段：手动画线）。
   *
   * 走既有 `canvas:apply-operations` 管线（幂等键 + baseRevision 乐观锁），
   * 不另开写盘路径；后端 assertEdge 会再兜一层（禁自环、两端必须存在）。
   */
  const onConnect = useCallback(
    (params: Connection): void => {
      const { source, target } = params
      if (!source || !target) return
      if (source === target) {
        setStatus('不能连到自己')
        return
      }
      const cur = docRef.current
      if (cur?.edges.some((e) => e.source === source && e.target === target)) {
        setStatus('这两个节点已经连过了')
        return
      }
      const edge: CanvasEdge = { id: newEdgeId(), source, target }
      void applyOps([{ type: 'upsertEdges', edges: [edge] }])
    },
    [applyOps]
  )

  const onSelectionChange = useCallback(
    ({ nodes: sel, edges: selEdges }: { nodes: Node[]; edges: Edge[] }): void => {
      setSelected(sel.map((n) => n.id))
      setSelectedEdgeIds(selEdges.map((e) => e.id))
    },
    []
  )

  /**
   * 算出节点当前的落位（位置 + 归属分组）。
   *
   * `detectGroup=false`（拖动过程中的中间态）：只看**当前父节点** ——
   * 中途改父节点会让 React Flow 重新挂载节点 → 拖动跳变，所以改父只在松手时做。
   * `detectGroup=true`（松手时）：中心点落在哪个 group 里就挂到哪个 group。
   */
  const computeDragPlacement = useCallback(
    (
      node: Node,
      detectGroup: boolean
    ): { position: { x: number; y: number }; parentId: string | null } | null => {
      const internal = rf.getInternalNode(node.id) as InternalNode | undefined
      const abs = internal?.internals?.positionAbsolute
      if (!abs) return null
      const cur = docRef.current
      if (!cur) return null
      const self = cur.nodes.find((n) => n.id === node.id)
      if (!self) return null

      // 找落点分组：中心点落在哪个 group 里
      let target: CanvasNode | null = null
      if (detectGroup && self.type !== 'group') {
        for (const g of cur.nodes) {
          if (g.type !== 'group' || g.id === self.id) continue
          const gi = rf.getInternalNode(g.id) as InternalNode | undefined
          const ga = gi?.internals?.positionAbsolute
          if (!ga) continue
          const gw = gi?.measured?.width ?? g.width ?? 0
          const gh = gi?.measured?.height ?? g.height ?? 0
          const cx = abs.x + (node.measured?.width ?? self.width ?? 0) / 2
          const cy = abs.y + (node.measured?.height ?? self.height ?? 0) / 2
          if (cx >= ga.x && cx <= ga.x + gw && cy >= ga.y && cy <= ga.y + gh) {
            target = g
            break
          }
        }
      }
      const parentId = detectGroup ? (target ? target.id : null) : (self.parentId ?? null)

      // 位置：顶层 = 绝对坐标；子节点 = 相对父节点的偏移
      let position = { x: abs.x, y: abs.y }
      if (parentId) {
        const pi = rf.getInternalNode(parentId) as InternalNode | undefined
        const pa = pi?.internals?.positionAbsolute
        if (pa) position = { x: abs.x - pa.x, y: abs.y - pa.y }
      }
      return { position, parentId }
    },
    [rf]
  )

  /** 排一次节流写盘（已有待写就不重复排） */
  const scheduleDragFlush = useCallback((): void => {
    if (dragFlushTimerRef.current !== null) return
    dragFlushTimerRef.current = window.setTimeout(() => {
      dragFlushTimerRef.current = null
      void flushDragRef.current?.()
    }, DRAG_PERSIST_INTERVAL_MS)
  }, [])

  /**
   * 把拖动中的最新位置写盘（第一百二十七阶段 · 即时落盘）。
   *
   * 走**同一条**操作管线（幂等键 + baseRevision 乐观锁），只是标成 transient：
   * 不进撤销栈、不写撤销历史（整段拖动最后只算一步）。
   */
  const flushDrag = useCallback(async (): Promise<void> => {
    const sess = dragSessionRef.current
    if (!sess) return
    const pending = sess.pending
    if (!pending || pending.size === 0) return
    sess.pending = null
    // 多选拖动时整组一起写（只写位置；改父节点只在松手时做）
    const patches = [...pending].map(([id, place]) => ({ id, position: place.position }))
    const writing = applyOps([{ type: 'patchNodes', patches }], { transient: true })
    // 记下在飞的那次写：松手的最终写要等它落地（否则 baseRevision 过期 → 版本冲突）
    const tracked = writing.then(() => undefined)
    dragFlushPromiseRef.current = tracked
    const ok = await writing
    if (dragFlushPromiseRef.current === tracked) dragFlushPromiseRef.current = null
    if (!ok) return
    // 写入期间又动了 → 补一次（不等下一个节流窗口）
    if (dragSessionRef.current?.pending?.size) scheduleDragFlush()
  }, [applyOps, scheduleDragFlush])

  useEffect(() => {
    flushDragRef.current = flushDrag
  }, [flushDrag])

  /**
   * 拖动开始：记下**所有被拖节点**的起始位置（撤销要回到这里）。
   *
   * 多选拖动时 RF 的第三个参数 `nodes` 是整组被拖节点（它有 `isParentSelected` 过滤，
   * 已被选中的父节点的子节点不会重复出现 → 不会重复写）。
   */
  const onNodeDragStart = useCallback(
    (_event: MouseEvent | TouchEvent, node: Node, nodes: Node[]): void => {
      const cur = docRef.current
      if (!cur) return
      const dragged = nodes && nodes.length > 0 ? nodes : [node]
      const start = new Map<
        string,
        { position: { x: number; y: number }; parentId: string | null }
      >()
      for (const n of dragged) {
        const self = cur.nodes.find((d) => d.id === n.id)
        if (!self) continue
        start.set(n.id, { position: { ...self.position }, parentId: self.parentId ?? null })
      }
      if (start.size === 0) return
      dragSessionRef.current = { nodeId: node.id, start, pending: null }
    },
    []
  )

  /** 拖动中：攒下整组的最新落位，按节流写盘（即时落盘） */
  const onNodeDrag = useCallback(
    (_event: MouseEvent | TouchEvent, node: Node, nodes: Node[]): void => {
      const sess = dragSessionRef.current
      if (!sess) return
      const dragged = nodes && nodes.length > 0 ? nodes : [node]
      const pending = sess.pending ?? (sess.pending = new Map<string, DragPlace>())
      let any = false
      for (const n of dragged) {
        if (!sess.start.has(n.id)) continue
        const place = computeDragPlacement(n, false)
        if (!place) continue
        pending.set(n.id, place)
        any = true
      }
      if (any) scheduleDragFlush()
    },
    [computeDragPlacement, scheduleDragFlush]
  )

  /**
   * 拖动结束：把最终位置落盘（子节点存**相对父节点**的偏移）。
   * 顺手做「拖进 / 拖出分组」的改父节点。
   *
   * 整段拖动只算**一步撤销**：逆操作回到拖动开始前的位置/父节点
   * （不是回到最后一次中间态 —— 否则撤销一次只退半步）。
   */
  const onNodeDragStop = useCallback(
    (_event: MouseEvent | TouchEvent, node: Node, nodes: Node[]): void => {
      const sess = dragSessionRef.current
      const dragged = nodes && nodes.length > 0 ? nodes : [node]
      // 先算出整组的最终落位（RF 的内部位置此刻已是松手位置）
      const places = new Map<string, DragPlace>()
      for (const n of dragged) {
        const place = computeDragPlacement(n, true)
        if (place) places.set(n.id, place)
      }
      dragSessionRef.current = null
      // 松手时的最终写是权威的 → 掉待写的中间态
      if (dragFlushTimerRef.current !== null) {
        window.clearTimeout(dragFlushTimerRef.current)
        dragFlushTimerRef.current = null
      }
      // 等在飞的那次即时落盘落地 —— 否则最终写拿到的是过期 baseRevision → 版本冲突
      const inFlight = dragFlushPromiseRef.current
      void (async (): Promise<void> => {
        if (inFlight) await inFlight
        const cur = docRef.current
        if (!cur) return
        const patches: CanvasNodePatch[] = []
        const inversePatches: CanvasNodePatch[] = []
        for (const n of dragged) {
          const place = places.get(n.id)
          if (!place) continue
          const self = cur.nodes.find((d) => d.id === n.id)
          if (!self) continue
          const start = sess?.start.get(n.id) ?? {
            position: { ...self.position },
            parentId: self.parentId ?? null
          }
          const parentChanged = (self.parentId ?? null) !== place.parentId
          const moved =
            start.position.x !== place.position.x || start.position.y !== place.position.y
          if (!moved && !parentChanged) continue
          patches.push({
            id: self.id,
            position: place.position,
            ...(parentChanged ? { parentId: place.parentId } : {})
          })
          inversePatches.push({
            id: self.id,
            position: start.position,
            // 逆操作的判据是「最终父节点 ≠ 起始父节点」——不能拿文档里的旧值比，
            // 否则拖进/拖出分组后撤销只回位置、不回归属（位置语义就错了）
            ...(start.parentId !== place.parentId ? { parentId: start.parentId } : {})
          })
        }
        if (patches.length === 0) return
        await applyOps([{ type: 'patchNodes', patches }], {
          inverse: [{ type: 'patchNodes', patches: inversePatches }]
        })
      })()
    },
    [applyOps, computeDragPlacement]
  )

  const currentDocId = doc?.documentId ?? documentId ?? ''

  return (
    <section className="view canvas-view" data-testid="canvas-view">
      <div className="view-head">
        <h1>画布</h1>
        <span className="tag">
          {doc ? `${doc.title} · 版本 ${doc.revision} · ${doc.nodes.length} 个节点` : '还没有画布'}
        </span>
      </div>

      <div className="canvas-bar" data-testid="canvas-docs">
        <select
          className="canvas-select"
          value={currentDocId}
          data-testid="canvas-doc-select"
          onChange={(e) => void loadDoc(e.target.value)}
        >
          {docs.length === 0 ? <option value="">（还没有画布文档）</option> : null}
          {docs.map((d) => (
            <option key={d.documentId} value={d.documentId}>
              {d.title}（{d.nodeCount} 节点）
            </option>
          ))}
        </select>
        <button className="tool" data-testid="canvas-new-doc" onClick={() => void newDocument()}>
          新建画布
        </button>
        <button
          className="tool"
          data-testid="canvas-del-doc"
          disabled={!doc}
          onClick={() => void deleteDocument()}
        >
          删除画布
        </button>
      </div>

      <div className="canvas-toolbar" data-testid="canvas-toolbar">
        <button className="tool" data-testid="canvas-new-text" onClick={() => void newTextNode()}>
          新建文本
        </button>
        <button className="tool" data-testid="canvas-new-group" onClick={() => void newGroupNode()}>
          新建分组
        </button>
        <button
          className="tool"
          data-testid="canvas-group-selected"
          disabled={busy || !doc || !groupable}
          onClick={() => void groupSelected()}
        >
          编组
        </button>
        <button
          className="tool"
          data-testid="canvas-ungroup"
          disabled={busy || !doc || selectedGroups.length === 0}
          onClick={() => void ungroupSelected()}
        >
          解组
        </button>
        <button
          className="tool"
          data-testid="canvas-import-image"
          disabled={busy || !doc}
          onClick={() => void importImage()}
        >
          导入图片
        </button>
        <button
          className="tool"
          data-testid="canvas-crop"
          disabled={busy || !selectedImageNode}
          onClick={() => setCropTargetId(selectedImageNode?.id ?? null)}
        >
          裁剪图片
        </button>
        <button
          className="tool"
          data-testid="canvas-derive-image"
          disabled={busy || !selectedImageNode?.data.crop}
          onClick={() => void deriveImage()}
        >
          派生新图
        </button>
        <button
          className="tool"
          data-testid="canvas-clear-crop"
          disabled={busy || !selectedImageNode?.data.crop}
          onClick={() => void clearCrop()}
        >
          取消裁剪
        </button>
        <button
          className="tool"
          data-testid="canvas-delete"
          disabled={selected.length === 0 && selectedEdgeIds.length === 0}
          onClick={() => void deleteSelected()}
        >
          删除选中
        </button>
        <button
          className="tool"
          data-testid="canvas-layer-front"
          disabled={busy || !layerable}
          title="置顶：把选中的对象压到最上层"
          onClick={() => moveLayer('front')}
        >
          置顶
        </button>
        <button
          className="tool"
          data-testid="canvas-layer-forward"
          disabled={busy || !layerable}
          title="上移一层：压过紧邻的上面那个对象"
          onClick={() => moveLayer('forward')}
        >
          上移
        </button>
        <button
          className="tool"
          data-testid="canvas-layer-backward"
          disabled={busy || !layerable}
          title="下移一层：挪到紧邻的下面那个对象底下"
          onClick={() => moveLayer('backward')}
        >
          下移
        </button>
        <button
          className="tool"
          data-testid="canvas-layer-back"
          disabled={busy || !layerable}
          title="置底：把选中的对象压到最下层"
          onClick={() => moveLayer('back')}
        >
          置底
        </button>
        <button
          className="tool"
          data-testid="canvas-undo"
          disabled={undoStack.length === 0}
          onClick={() => undo()}
        >
          撤销
        </button>
        <button
          className="tool"
          data-testid="canvas-redo"
          disabled={redoStack.length === 0}
          onClick={() => redo()}
        >
          重做
        </button>
        <input
          className="canvas-title"
          value={title}
          data-testid="canvas-title"
          placeholder="画布标题"
          onChange={(e) => setTitle(e.target.value)}
        />
        <button className="tool" data-testid="canvas-save" disabled={!doc} onClick={() => void save()}>
          保存
        </button>
        <button
          className="tool"
          data-testid="canvas-export"
          disabled={!doc}
          onClick={() => void exportDoc()}
        >
          导出 JSON
        </button>
        <button
          className="tool"
          data-testid="canvas-export-png"
          disabled={!doc}
          onClick={() => openExportPanel('png')}
        >
          导出 PNG
        </button>
        <button
          className="tool"
          data-testid="canvas-export-svg"
          disabled={!doc}
          onClick={() => openExportPanel('svg')}
        >
          导出 SVG
        </button>
        {showExportPanel && (
          <div
            className="canvas-export-panel"
            data-testid="canvas-export-panel"
            data-export-opts={JSON.stringify(exportOpts)}
          >
            {/* 格式选择（第一百三十六阶段）：达笔同款「请选择导出格式」 */}
            <label className="canvas-toggle" title="导出格式">
              <input
                type="radio"
                name="canvas-export-format"
                data-testid="canvas-export-format-png"
                checked={exportFormat === 'png'}
                onChange={() => setExportFormat('png')}
              />
              <span>PNG</span>
            </label>
            <label className="canvas-toggle" title="导出格式">
              <input
                type="radio"
                name="canvas-export-format"
                data-testid="canvas-export-format-jpg"
                checked={exportFormat === 'jpg'}
                onChange={() => setExportFormat('jpg')}
              />
              <span>JPG</span>
            </label>
            <label className="canvas-toggle" title="导出格式">
              <input
                type="radio"
                name="canvas-export-format"
                data-testid="canvas-export-format-svg"
                checked={exportFormat === 'svg'}
                onChange={() => {
                  setExportFormat('svg')
                  setExportOpts((o) => (o.scope === 'images' ? { ...o, scope: 'all' } : o))
                }}
              />
              <span>SVG</span>
            </label>
            {/* 导出范围（第一百三十七阶段）：全量 / 只导选中内容 */}
            <label className="canvas-toggle" title="导出整张画布">
              <input
                type="radio"
                name="canvas-export-scope"
                data-testid="canvas-export-scope-all"
                checked={exportOpts.scope === 'all'}
                onChange={() => setExportOpts((o) => ({ ...o, scope: 'all' }))}
              />
              <span>全部内容</span>
            </label>
            <label
              className="canvas-toggle"
              title={selected.length ? '只导出选中内容' : '先在画布上选中节点才能只导选中内容'}
            >
              <input
                type="radio"
                name="canvas-export-scope"
                data-testid="canvas-export-scope-selected"
                checked={exportOpts.scope === 'selected'}
                disabled={selected.length === 0}
                onChange={() => setExportOpts((o) => ({ ...o, scope: 'selected' }))}
              />
              <span>选中内容{selected.length ? `（${selected.length}）` : ''}</span>
            </label>
            {/* 批量范围（第一百三十八阶段）：全部图片 = 每个图片节点落一个文件（对齐达笔） */}
            {exportFormat !== 'svg' && (
              <label
                className="canvas-toggle"
                title={
                  (doc?.nodes ?? []).some((n) => n.type === 'image')
                    ? '每个图片节点导出一个文件'
                    : '画布里还没有图片节点'
                }
              >
                <input
                  type="radio"
                  name="canvas-export-scope"
                  data-testid="canvas-export-scope-images"
                  checked={exportOpts.scope === 'images'}
                  disabled={!(doc?.nodes ?? []).some((n) => n.type === 'image')}
                  onChange={() => setExportOpts((o) => ({ ...o, scope: 'images' }))}
                />
                <span>全部图片</span>
              </label>
            )}
            {exportFormat !== 'svg' ? (
              <div
                data-testid={exportFormat === 'jpg' ? 'canvas-export-jpg-panel' : 'canvas-export-png-group'}
                data-export-format={exportFormat}
              >
                <select
                  className="canvas-select"
                  data-testid={exportFormat === 'jpg' ? 'canvas-export-jpg-bg' : 'canvas-export-bg'}
                  value={exportFormat === 'jpg' ? 'white' : exportOpts.background}
                  disabled={exportFormat === 'jpg'}
                  onChange={(e) =>
                    setExportOpts((o) => ({
                      ...o,
                      background: e.target.value === 'transparent' ? 'transparent' : 'white'
                    }))
                  }
                >
                  <option value="white">白底</option>
                  <option value="transparent">透明底{exportFormat === 'jpg' ? '（JPG 不支持）' : ''}</option>
                </select>
                <input
                  className="canvas-select"
                  type="number"
                  data-testid={exportFormat === 'jpg' ? 'canvas-export-jpg-padding' : 'canvas-export-padding'}
                  value={exportOpts.padding}
                  min={0}
                  max={200}
                  onChange={(e) =>
                    setExportOpts((o) => ({
                      ...o,
                      padding: Math.max(0, Math.min(200, Math.round(Number(e.target.value) || 0)))
                    }))
                  }
                />
                <select
                  className="canvas-select"
                  data-testid={exportFormat === 'jpg' ? 'canvas-export-jpg-scale' : 'canvas-export-scale'}
                  value={String(exportOpts.scale)}
                  onChange={(e) => setExportOpts((o) => ({ ...o, scale: Number(e.target.value) || 1 }))}
                >
                  <option value="0.5">0.5×</option>
                  <option value="1">1×</option>
                  <option value="2">2×</option>
                  <option value="3">3×</option>
                </select>
                <button
                  className="tool"
                  data-testid={exportFormat === 'jpg' ? 'canvas-export-jpg-confirm' : 'canvas-export-confirm'}
                  onClick={() =>
                    void (exportOpts.scope === 'images'
                      ? exportImages(exportFormat === 'jpg' ? 'jpg' : 'png')
                      : exportRaster(exportFormat === 'jpg' ? 'jpg' : 'png'))
                  }
                >
                  确认导出
                </button>
                <button
                  className="tool"
                  data-testid={exportFormat === 'jpg' ? 'canvas-export-jpg-cancel' : 'canvas-export-cancel'}
                  onClick={() => setShowExportPanel(false)}
                >
                  取消
                </button>
              </div>
            ) : (
              <div
                data-testid="canvas-export-svg-panel"
                data-export-svg-opts={JSON.stringify({
                  background: exportOpts.background,
                  padding: exportOpts.padding
                })}
              >
                <select
                  className="canvas-select"
                  data-testid="canvas-export-svg-bg"
                  value={exportOpts.background}
                  onChange={(e) =>
                    setExportOpts((o) => ({
                      ...o,
                      background: e.target.value === 'transparent' ? 'transparent' : 'white'
                    }))
                  }
                >
                  <option value="white">白底</option>
                  <option value="transparent">透明底</option>
                </select>
                <input
                  className="canvas-select"
                  type="number"
                  data-testid="canvas-export-svg-padding"
                  value={exportOpts.padding}
                  min={0}
                  max={200}
                  onChange={(e) =>
                    setExportOpts((o) => ({
                      ...o,
                      padding: Math.max(0, Math.min(200, Math.round(Number(e.target.value) || 0)))
                    }))
                  }
                />
                <button
                  className="tool"
                  data-testid="canvas-export-svg-confirm"
                  onClick={() => void exportSvg()}
                >
                  确认导出
                </button>
                <button
                  className="tool"
                  data-testid="canvas-export-svg-cancel"
                  onClick={() => setShowExportPanel(false)}
                >
                  取消
                </button>
              </div>
            )}
          </div>
        )}
        {/* 批量导出的完成态汇总卡（第一百三十九阶段 · 对齐达笔 oc-canvas-export-progress） */}
        {exportReport && (
          <section
            className="canvas-export-report"
            data-testid="canvas-export-report"
            role="status"
            aria-label="画布导出结果"
            data-succeeded={exportReport.files.length}
            data-failed={exportReport.failed.length}
            data-skipped={exportReport.skipped.length}
          >
            <div className="canvas-export-report-head">
              <span data-testid="canvas-export-report-summary">
                成功 {exportReport.files.length} 项，失败 {exportReport.failed.length} 项，跳过{' '}
                {exportReport.skipped.length} 项
              </span>
              <button
                className="tool"
                data-testid="canvas-export-report-close"
                onClick={() => setExportReport(null)}
              >
                关闭
              </button>
            </div>
            {exportReport.files.length > 0 && (
              <ul className="canvas-export-report-list" data-testid="canvas-export-report-files">
                {exportReport.files.map((f) => (
                  <li key={f.nodeId}>{f.title}</li>
                ))}
              </ul>
            )}
            {exportReport.failed.length > 0 && (
              <ul
                className="canvas-export-report-list is-failed"
                data-testid="canvas-export-report-failed"
              >
                {exportReport.failed.map((f) => (
                  <li key={f.nodeId}>
                    {f.title}：{f.message}
                  </li>
                ))}
              </ul>
            )}
            {exportReport.skipped.length > 0 && (
              <ul
                className="canvas-export-report-list is-skipped"
                data-testid="canvas-export-report-skipped"
              >
                {exportReport.skipped.map((f) => (
                  <li key={f.nodeId}>
                    {f.title}：{f.message}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
        <button
          className="tool"
          data-testid="canvas-fit"
          onClick={() => void rf.fitView({ padding: 0.2, duration: 200 })}
        >
          适配视图
        </button>
        <label className="canvas-toggle" title="默认关：普通滚轮不劫持页面滚动">
          <input
            type="checkbox"
            checked={zoomOnScroll}
            data-testid="canvas-zoom-toggle"
            onChange={(e) => setZoomOnScroll(e.target.checked)}
          />
          滚轮缩放
        </label>
        <label
          className="canvas-toggle"
          title="开启后 agent 可以通过应用自带的画布命令（内置技能）操作画布；默认关"
        >
          <input
            type="checkbox"
            checked={agentCapabilityEnabled}
            data-testid="canvas-agent-tools-toggle"
            onChange={(e) => void toggleAgentCapability(e.target.checked)}
          />
          Agent 画布能力（内置）
        </label>
      </div>

      {status ? (
        <div className="canvas-status" data-testid="canvas-status">
          {status}
        </div>
      ) : null}

      <div
        className={`canvas-canvas${canvasView === 'focus' ? ' cv-focus' : canvasView === 'minimal' ? ' cv-minimal' : ''}${canvasMode === 'select' ? ' cv-mode-select' : ' cv-mode-pan'}`}
        ref={wrapRef}
        data-testid="canvas-canvas"
        data-canvas-view={canvasView}
        data-canvas-mode={canvasMode}
        data-canvas-snap={snapToGrid ? 'on' : 'off'}
      >
        <CanvasNodePatchContext.Provider value={patchApi}>
          <CanvasCropContext.Provider value={cropApi}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onSelectionChange={onSelectionChange}
            onNodeDragStart={onNodeDragStart}
            onNodeDrag={onNodeDrag}
            onNodeDragStop={onNodeDragStop}
            zoomOnScroll={zoomOnScroll}
            panOnScroll={false}
            zoomActivationKeyCode="Control"
            /* 平移/框选双模式（达笔 P0-3）：
               - pan    ：panOnDrag=true → 空白处左键拖拽平移
               - select ：panOnDrag=[1]（仅中键可平移）+ selectionOnDrag=true → 空白处左键拖拽拉框选
               RF v12 源码铁证：`selectionOnDrag` 只在 `panOnDrag !== true` 时才生效
               （布尔 true 会被库静默关掉框选），故框选态必须给数组而非 true。 */
            panOnDrag={canvasMode === 'pan' ? true : [1]}
            selectionOnDrag={canvasMode === 'select'}
            /* 网格吸附（第九十四阶段 · 达笔 P0-4）：
               RF v12 铁证（@xyflow/system XYDrag.updateNodes）：
               `if (snapToGrid) nextPosition = snapPosition(nextPosition, snapGrid)`
               → 拖动过程中**实时**吸附（不是松手才吸），snapPosition = 取网格最近整数倍。
               多选拖拽时 RF 走的是另一条分支（Math.round 到整数），不保证落在网格点上。 */
            snapToGrid={snapToGrid}
            snapGrid={snapGrid}
            onlyRenderVisibleElements
            minZoom={0.2}
            maxZoom={2.5}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            /* 选中不抬层（第一百三十阶段）：
               RF v12 默认 `elevateNodesOnSelect=true` → 选中的节点 z +1000 临时跳到最前，
               于是「屏幕上的层叠」和「文档里的层叠」对不上，导出出来跟看到的不一样。
               关掉它，层叠只由 zIndex（下标）决定。 */
            elevateNodesOnSelect={false}
            deleteKeyCode={null}
            nodesConnectable={true}
            onConnect={onConnect}
            proOptions={{ hideAttribution: true }}
          >
            {/* 背景格点与吸附网格同源：
                offset=0.5 让点中心落在世界坐标 GRID_SIZE 的整数倍上。
                RF 默认 offset=0 时点位相位是 -(GRID_SIZE/2 + 1/zoom)，随缩放漂移，
                节点角点吸附后会与可见格点错开半个格 → 看着像没吸上。 */}
            <Background gap={GRID_SIZE} offset={0.5} color="var(--canvas-grid)" />
            <div className="canvas-controls" data-testid="canvas-controls">
              <button
                className="canvas-ctrl-btn"
                data-testid="canvas-ctrl-mode"
                data-mode={canvasMode}
                title="当前模式：点击切换 平移 ⇄ 框选（快捷键 H 平移 / V 框选）"
                onClick={() => setCanvasMode((m) => (m === 'pan' ? 'select' : 'pan'))}
              >
                {canvasMode === 'pan' ? '平移' : '框选'}
              </button>
              <button
                className="canvas-ctrl-btn"
                data-testid="canvas-ctrl-zoom-out"
                title="缩小"
                onClick={() => void rf.zoomOut({ duration: 150 })}
              >
                −
              </button>
              <span className="canvas-ctrl-zoom" data-testid="canvas-ctrl-zoom-pct">
                {Math.round(vp.zoom * 100)}%
              </span>
              <button
                className="canvas-ctrl-btn"
                data-testid="canvas-ctrl-zoom-in"
                title="放大"
                onClick={() => void rf.zoomIn({ duration: 150 })}
              >
                +
              </button>
              <button
                className="canvas-ctrl-btn"
                data-testid="canvas-ctrl-fit-selection"
                title="适配当前选区（未选中时适配全部）"
                onClick={fitSelection}
              >
                适配
              </button>
              <button
                className="canvas-ctrl-btn"
                data-testid="canvas-ctrl-view"
                title="切换视图：完整 → 聚焦 → 精简（快捷键 Tab）"
                onClick={() =>
                  setCanvasView((v) => (v === 'all' ? 'focus' : v === 'focus' ? 'minimal' : 'all'))
                }
              >
                {canvasView === 'all' ? '完整' : canvasView === 'focus' ? '聚焦' : '精简'}
              </button>
              <button
                className="canvas-ctrl-btn"
                data-testid="canvas-ctrl-snap"
                data-snap={snapToGrid ? 'on' : 'off'}
                title="网格吸附：拖动节点时对齐到背景网格（快捷键 G）"
                onClick={() => setSnapToGrid((v) => !v)}
              >
                {snapToGrid ? '吸附·开' : '吸附'}
              </button>
            </div>
          </ReactFlow>
          </CanvasCropContext.Provider>
        </CanvasNodePatchContext.Provider>
      </div>
    </section>
  )
}

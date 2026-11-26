import fs from 'node:fs'
import path from 'node:path'
import type {
  CanvasHistory,
  CanvasHistoryEntry,
  CanvasNode,
  CanvasOperationItem
} from '../../shared/types'
import { canvasDocDir, isSafeId } from './store'

/**
 * 画布撤销历史落盘（第一百二十四阶段：撤销栈跨重启持久化）。
 *
 * 为什么要落盘：
 *   撤销栈原来只在渲染进程内存里（`Canvas.tsx` 的 useState）→ 退出应用就没了，
 *   「撤销」只能撤销本次会话里的操作。用户最需要撤销的往往正是**上次没干完**的那一步。
 *
 * 落盘位置：`<canvasDir>/<documentId>/history.json`
 *   - 跟这份文档自己的媒体目录在一起 → 文档被删时目录一起删，历史不会变孤儿；
 *   - 不放在 `<canvasDir>` 顶层 → 不会混进「画布文档清单」（清单只认 `<id>.json`）。
 *
 * 一致性判据（fail-closed）：
 *   历史里记着写它时的文档版本号；载入时**必须**与文档当前版本一致才认。
 *   不一致 = 文档被别处改过（agent 侧操作 / 崩在两次落盘之间）→ 历史作废，
 *   否则撤销会回退掉不属于这条历史的改动。
 */

/** 每条栈最多留多少格（与渲染侧 slice(-100) 对齐） */
export const HISTORY_ENTRY_LIMIT = 100

/** 整个历史文件的上限（字节）；超了从最老的一格开始丢 */
export const HISTORY_MAX_BYTES = 4 * 1024 * 1024

const OPERATION_TYPES = new Set([
  'upsertNodes',
  'patchNodes',
  'removeNodes',
  'upsertEdges',
  'removeEdges',
  'reorderNodes'
])

const NODE_TYPES = new Set(['text', 'image', 'group'])

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.length > 0
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v)
}

/** 节点形状粗筛（真正的校验在 operations.ts 里，这里只挡明显脏数据） */
function isNodeLike(v: unknown): v is CanvasNode {
  if (!v || typeof v !== 'object') return false
  const n = v as Partial<CanvasNode>
  if (!isNonEmptyString(n.id)) return false
  if (typeof n.type !== 'string' || !NODE_TYPES.has(n.type)) return false
  if (!n.position || !isFiniteNumber(n.position.x) || !isFiniteNumber(n.position.y)) return false
  if (n.width !== undefined && !isFiniteNumber(n.width)) return false
  if (n.height !== undefined && !isFiniteNumber(n.height)) return false
  if (n.data !== undefined && (typeof n.data !== 'object' || n.data === null)) return false
  return true
}

/** patch 形状粗筛（必须有节点 id） */
function isPatchLike(v: unknown): boolean {
  if (!v || typeof v !== 'object') return false
  return isNonEmptyString((v as { id?: unknown }).id)
}

/** 归一化一个操作项（只认已知类型 + 已知载荷字段） */
function normalizeItem(raw: unknown): CanvasOperationItem | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Record<string, unknown>
  const type = obj.type
  if (typeof type !== 'string' || !OPERATION_TYPES.has(type)) return null
  if (type === 'upsertNodes') {
    if (!Array.isArray(obj.nodes)) return null
    const nodes = obj.nodes.filter(isNodeLike)
    // 载荷被筛空 = 这一项什么也不做 → 丢掉（空操作项回放没有意义）
    if (nodes.length === 0) return null
    return { type, nodes }
  }
  if (type === 'patchNodes') {
    if (!Array.isArray(obj.patches)) return null
    const patches = obj.patches.filter(isPatchLike)
    if (patches.length === 0) return null
    return { type, patches }
  }
  if (type === 'removeNodes') {
    if (!Array.isArray(obj.nodeIds)) return null
    const nodeIds = obj.nodeIds.filter(isNonEmptyString)
    if (nodeIds.length === 0) return null
    return { type, nodeIds }
  }
  if (type === 'upsertEdges') {
    if (!Array.isArray(obj.edges)) return null
    const edges = obj.edges.filter(
      (e): e is { id: string; source: string; target: string } =>
        Boolean(e) &&
        typeof e === 'object' &&
        isNonEmptyString((e as { id?: unknown }).id) &&
        isNonEmptyString((e as { source?: unknown }).source) &&
        isNonEmptyString((e as { target?: unknown }).target)
    )
    if (edges.length === 0) return null
    return { type, edges }
  }
  if (type === 'removeEdges') {
    if (!Array.isArray(obj.edgeIds)) return null
    const edgeIds = obj.edgeIds.filter(isNonEmptyString)
    if (edgeIds.length === 0) return null
    return { type, edgeIds }
  }
  if (type === 'reorderNodes') {
    // 第一百三十阶段：调层操作的载荷 = 节点 id 的新顺序
    if (!Array.isArray(obj.order)) return null
    const order = obj.order.filter(isNonEmptyString)
    if (order.length === 0) return null
    return { type, order }
  }
  return null
}

/** 归一化一批操作项（丢掉脏项；全脏则返回空数组） */
function normalizeItems(raw: unknown): CanvasOperationItem[] {
  if (!Array.isArray(raw)) return []
  const out: CanvasOperationItem[] = []
  for (const item of raw) {
    const norm = normalizeItem(item)
    if (norm) out.push(norm)
  }
  return out
}

/**
 * 归一化一格历史。
 *
 * 逆向操作为空的格子直接丢（那是一次「什么都没改」的操作，撤销它也没有意义）。
 */
function normalizeEntry(raw: unknown): CanvasHistoryEntry | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Record<string, unknown>
  const forward = normalizeItems(obj.forward)
  const inverse = normalizeItems(obj.inverse)
  if (forward.length === 0 || inverse.length === 0) return null
  return { forward, inverse }
}

/** 归一化一条栈（丢掉脏格；只留最近 HISTORY_ENTRY_LIMIT 格） */
function normalizeStack(raw: unknown): CanvasHistoryEntry[] {
  if (!Array.isArray(raw)) return []
  const out: CanvasHistoryEntry[] = []
  for (const item of raw) {
    const norm = normalizeEntry(item)
    if (norm) out.push(norm)
  }
  return out.slice(-HISTORY_ENTRY_LIMIT)
}

/**
 * 归一化整份历史（纯函数，可单独测）。
 *
 * 返回 null = 这份数据根本不是历史（不是对象 / documentId 不符 / 版本号非法）。
 */
export function normalizeHistory(raw: unknown, documentId: string): CanvasHistory | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Partial<CanvasHistory>
  if (!isNonEmptyString(obj.documentId) || obj.documentId !== documentId) return null
  if (!isFiniteNumber(obj.revision) || obj.revision < 0) return null
  return {
    documentId: obj.documentId,
    revision: obj.revision,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : '',
    undo: normalizeStack(obj.undo),
    redo: normalizeStack(obj.redo)
  }
}

/** 历史文件路径 */
export function historyFile(documentId: string): string {
  return path.join(canvasDocDir(documentId), 'history.json')
}

/**
 * 读一份文档的撤销历史。
 *
 * 没有文件 / 读坏了 / 文档 id 非法 → null（调用方按「没有可撤销的操作」处理）。
 */
export function readCanvasHistory(documentId: string): CanvasHistory | null {
  if (!isSafeId(documentId)) return null
  const file = historyFile(documentId)
  if (!fs.existsSync(file)) return null
  try {
    return normalizeHistory(JSON.parse(fs.readFileSync(file, 'utf8')), documentId)
  } catch {
    return null
  }
}

/** 序列化（超上限就从最老的一格开始丢；一格都放不下就写空历史） */
function serializeCapped(history: CanvasHistory): string {
  const build = (undo: CanvasHistoryEntry[], redo: CanvasHistoryEntry[]): string =>
    JSON.stringify({
      documentId: history.documentId,
      revision: history.revision,
      updatedAt: history.updatedAt,
      undo,
      redo
    })
  let undo = history.undo
  let redo = history.redo
  let text = build(undo, redo)
  while (Buffer.byteLength(text, 'utf8') > HISTORY_MAX_BYTES && (undo.length > 0 || redo.length > 0)) {
    if (undo.length > 0) undo = undo.slice(1)
    else redo = redo.slice(1)
    text = build(undo, redo)
  }
  return text
}

/**
 * 写一份文档的撤销历史（整份覆盖写；先写临时文件再改名）。
 *
 * 写失败不抛异常（返回 false）—— 历史没存上不该打断画布本身的编辑。
 */
export function writeCanvasHistory(documentId: string, history: CanvasHistory): boolean {
  if (!isSafeId(documentId)) return false
  const norm = normalizeHistory(history, documentId)
  if (!norm) return false
  try {
    const dir = canvasDocDir(documentId)
    fs.mkdirSync(dir, { recursive: true })
    const file = historyFile(documentId)
    const tmp = `${file}.tmp`
    fs.writeFileSync(tmp, serializeCapped(norm), 'utf8')
    fs.renameSync(tmp, file)
    return true
  } catch {
    return false
  }
}

import type {
  CanvasCrop,
  CanvasDocument,
  CanvasEdge,
  CanvasNode,
  CanvasNodePatch,
  CanvasOperation,
  CanvasOperationItem
} from '../../shared/types'

/**
 * 画布操作校验与应用（第八十八阶段）。
 *
 * 对齐达笔的 operations 语义（upsertNodes / patchNodes / removeNodes / upsertEdges），
 * 但自己实现：
 * - 幂等：主进程按 `documentId:operationId` 去重，重复投递不重复应用
 * - 乐观锁：baseRevision 必须等于文档当前 revision，否则整批拒绝（不做部分应用）
 * - 校验：节点 id 唯一、父节点必须存在且是 group、连线不能自环、父子不能成环
 *
 * 坐标语义：**子节点 position 相对父节点**（React Flow 语义）。
 */

/** 校验失败 / 冲突 */
export class CanvasOpError extends Error {
  code: 'conflict' | 'invalid' | 'not-found'
  constructor(code: 'conflict' | 'invalid' | 'not-found', message: string) {
    super(message)
    this.code = code
    this.name = 'CanvasOpError'
  }
}

const NODE_TYPES = new Set(['text', 'image', 'group'])

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v)
}

/**
 * 裁剪框校验（第一百二十三阶段）。
 *
 * 归一化比例（0..1）：w/h 必须 > 0，且不得越出源图边界。
 */
function assertCrop(crop: CanvasCrop, nodeId: string): void {
  const c = crop as CanvasCrop
  if (
    !c ||
    !isFiniteNumber(c.x) ||
    !isFiniteNumber(c.y) ||
    !isFiniteNumber(c.w) ||
    !isFiniteNumber(c.h)
  ) {
    throw new CanvasOpError('invalid', `裁剪框非法：${nodeId}`)
  }
  if (c.x < 0 || c.y < 0 || c.w <= 0 || c.h <= 0 || c.x + c.w > 1.000001 || c.y + c.h > 1.000001) {
    throw new CanvasOpError('invalid', `裁剪框超出范围：${nodeId}`)
  }
}

/** 节点 id 在文档内唯一 */
function assertUniqueNodeIds(nodes: CanvasNode[]): void {
  const seen = new Set<string>()
  for (const n of nodes) {
    if (seen.has(n.id)) throw new CanvasOpError('invalid', `节点 id 重复：${n.id}`)
    seen.add(n.id)
  }
}

/** 父节点必须存在、必须是 group、不能是自己、不能成环 */
function assertParent(
  nodeId: string,
  parentId: string | null | undefined,
  lookup: (id: string) => CanvasNode | undefined
): void {
  if (parentId === null || parentId === undefined || parentId === '') return
  if (parentId === nodeId) throw new CanvasOpError('invalid', `节点不能把自己当父节点：${nodeId}`)
  const parent = lookup(parentId)
  if (!parent) throw new CanvasOpError('invalid', `父节点不存在：${parentId}`)
  if (parent.type !== 'group') {
    throw new CanvasOpError('invalid', `父节点必须是分组容器：${parentId}`)
  }
  // 沿父链往上查，不能成环
  const chain = new Set<string>([nodeId])
  let cursor: string | null | undefined = parentId
  let guard = 0
  while (cursor) {
    if (chain.has(cursor)) throw new CanvasOpError('invalid', `父子关系成环：${nodeId}`)
    chain.add(cursor)
    const next = lookup(cursor)
    if (!next) break
    cursor = next.parentId ?? null
    if (++guard > 64) throw new CanvasOpError('invalid', `父子关系链过长：${nodeId}`)
  }
}

/** 节点本体校验（类型 / 位置 / 尺寸） */
function assertNodeShape(node: CanvasNode): void {
  if (!node || typeof node.id !== 'string' || !node.id.trim()) {
    throw new CanvasOpError('invalid', '节点 id 不能为空')
  }
  if (!NODE_TYPES.has(node.type)) {
    throw new CanvasOpError('invalid', `未知节点类型：${String(node.type)}`)
  }
  if (!node.position || !isFiniteNumber(node.position.x) || !isFiniteNumber(node.position.y)) {
    throw new CanvasOpError('invalid', `节点坐标非法：${node.id}`)
  }
  if (node.width !== undefined && (!isFiniteNumber(node.width) || node.width <= 0)) {
    throw new CanvasOpError('invalid', `节点宽度非法：${node.id}`)
  }
  if (node.height !== undefined && (!isFiniteNumber(node.height) || node.height <= 0)) {
    throw new CanvasOpError('invalid', `节点高度非法：${node.id}`)
  }
  if (node.data !== undefined && (typeof node.data !== 'object' || node.data === null)) {
    throw new CanvasOpError('invalid', `节点数据非法：${node.id}`)
  }
}

/** 连线校验：两端节点必须存在，且不能自环 */
function assertEdge(edge: CanvasEdge, byId: Map<string, CanvasNode>): void {
  if (!edge || typeof edge.id !== 'string' || !edge.id.trim()) {
    throw new CanvasOpError('invalid', '连线 id 不能为空')
  }
  if (edge.source === edge.target) {
    throw new CanvasOpError('invalid', `连线不能自环：${edge.id}`)
  }
  if (!byId.has(edge.source)) {
    throw new CanvasOpError('invalid', `连线起点不存在：${edge.source}`)
  }
  if (!byId.has(edge.target)) {
    throw new CanvasOpError('invalid', `连线终点不存在：${edge.target}`)
  }
}

/** 深拷贝节点（避免外部改到文档内部） */
function cloneNode(node: CanvasNode): CanvasNode {
  return {
    id: node.id,
    type: node.type,
    position: { x: node.position.x, y: node.position.y },
    data: {
      ...(node.data ?? {}),
      // 裁剪框深拷贝：避免外部改到文档内部（第一百二十三阶段）
      ...(node.data?.crop ? { crop: { ...node.data.crop } } : {})
    },
    parentId: node.parentId ?? null,
    width: node.width,
    height: node.height
  }
}

/** 深拷贝连线 */
function cloneEdge(edge: CanvasEdge): CanvasEdge {
  return { id: edge.id, source: edge.source, target: edge.target }
}

/** 应用一个子操作（就地改 doc） */
function applyItem(doc: CanvasDocument, item: CanvasOperationItem): void {
  const byId = new Map(doc.nodes.map((n) => [n.id, n]))

  if (item.type === 'upsertNodes') {
    const nodes = item.nodes ?? []
    assertUniqueNodeIds(nodes)
    for (const node of nodes) assertNodeShape(node)
    // 本批内新增的节点也可能当别人的父节点 —— 合并进查找表一起校验
    const merged = new Map<string, CanvasNode>(byId)
    for (const n of nodes) merged.set(n.id, n)
    for (const node of nodes) {
      assertParent(node.id, node.parentId, (id) => merged.get(id))
    }
    for (const node of nodes) {
      const clone = cloneNode(node)
      const idx = doc.nodes.findIndex((n) => n.id === node.id)
      if (idx >= 0) doc.nodes[idx] = clone
      else doc.nodes.push(clone)
    }
    return
  }

  if (item.type === 'patchNodes') {
    const patches = item.patches ?? []
    const seen = new Set<string>()
    for (const patch of patches) {
      if (!patch || typeof patch.id !== 'string' || !patch.id) {
        throw new CanvasOpError('invalid', 'patch 的节点 id 不能为空')
      }
      if (seen.has(patch.id)) throw new CanvasOpError('invalid', `patch id 重复：${patch.id}`)
      seen.add(patch.id)
      const node = doc.nodes.find((n) => n.id === patch.id)
      if (!node) throw new CanvasOpError('not-found', `节点不存在：${patch.id}`)
      if (patch.position && (!isFiniteNumber(patch.position.x) || !isFiniteNumber(patch.position.y))) {
        throw new CanvasOpError('invalid', `节点坐标非法：${patch.id}`)
      }
      if (patch.width !== undefined && (!isFiniteNumber(patch.width) || patch.width <= 0)) {
        throw new CanvasOpError('invalid', `节点宽度非法：${patch.id}`)
      }
      if (patch.height !== undefined && (!isFiniteNumber(patch.height) || patch.height <= 0)) {
        throw new CanvasOpError('invalid', `节点高度非法：${patch.id}`)
      }
      if (patch.parentId !== undefined) {
        assertParent(patch.id, patch.parentId, (id) => byId.get(id))
      }
      if (patch.title !== undefined) node.data.title = patch.title
      if (patch.text !== undefined) node.data.text = patch.text
      if (patch.crop !== undefined) {
        if (patch.crop === null) {
          delete node.data.crop
        } else {
          assertCrop(patch.crop, patch.id)
          node.data.crop = { x: patch.crop.x, y: patch.crop.y, w: patch.crop.w, h: patch.crop.h }
        }
      }
      if (patch.position) node.position = { x: patch.position.x, y: patch.position.y }
      if (patch.parentId !== undefined) node.parentId = patch.parentId
      if (patch.width !== undefined) node.width = patch.width
      if (patch.height !== undefined) node.height = patch.height
    }
    return
  }

  if (item.type === 'removeNodes') {
    const ids = item.nodeIds ?? []
    const doomed = new Set<string>()
    for (const id of ids) {
      if (!doc.nodes.some((n) => n.id === id)) {
        throw new CanvasOpError('not-found', `节点不存在：${id}`)
      }
      doomed.add(id)
    }
    // 连带删掉所有子孙节点
    let grew = true
    while (grew) {
      grew = false
      for (const node of doc.nodes) {
        if (node.parentId && doomed.has(node.parentId) && !doomed.has(node.id)) {
          doomed.add(node.id)
          grew = true
        }
      }
    }
    doc.nodes = doc.nodes.filter((n) => !doomed.has(n.id))
    // 连带删掉相关连线
    doc.edges = doc.edges.filter((e) => !doomed.has(e.source) && !doomed.has(e.target))
    return
  }

  if (item.type === 'upsertEdges') {
    const edges = item.edges ?? []
    const seen = new Set<string>()
    for (const edge of edges) {
      if (seen.has(edge.id)) throw new CanvasOpError('invalid', `连线 id 重复：${edge.id}`)
      seen.add(edge.id)
      assertEdge(edge, byId)
    }
    for (const edge of edges) {
      const clone = cloneEdge(edge)
      const idx = doc.edges.findIndex((e) => e.id === edge.id)
      if (idx >= 0) doc.edges[idx] = clone
      else doc.edges.push(clone)
    }
    return
  }

  if (item.type === 'removeEdges') {
    for (const id of item.edgeIds ?? []) {
      if (!doc.edges.some((e) => e.id === id)) {
        throw new CanvasOpError('not-found', `连线不存在：${id}`)
      }
    }
    const kill = new Set(item.edgeIds ?? [])
    doc.edges = doc.edges.filter((e) => !kill.has(e.id))
    return
  }

  if (item.type === 'reorderNodes') {
    // 第一百三十阶段：调层（置顶/上移/下移/置底）。
    // 载荷 = 节点 id 的**新顺序**（自底向上）；必须是现有节点的一个全排列。
    const order = item.order ?? []
    if (order.length !== doc.nodes.length) {
      throw new CanvasOpError('invalid', `节点顺序长度不匹配：${order.length} ≠ ${doc.nodes.length}`)
    }
    const byIdLocal = new Map(doc.nodes.map((n) => [n.id, n]))
    const seen = new Set<string>()
    for (const id of order) {
      if (!byIdLocal.has(id)) throw new CanvasOpError('invalid', `节点不存在：${id}`)
      if (seen.has(id)) throw new CanvasOpError('invalid', `节点顺序里有重复：${id}`)
      seen.add(id)
    }
    doc.nodes = order.map((id) => byIdLocal.get(id) as CanvasNode)
    return
  }

  throw new CanvasOpError('invalid', `未知操作类型：${String((item as CanvasOperationItem).type)}`)
}

/**
 * 应用一批操作。
 *
 * 成功 → 返回新文档（version +1）。
 * 失败 → 抛 CanvasOpError（conflict / invalid / not-found），调用方负责转成结果对象。
 */
export function applyOperation(doc: CanvasDocument, operation: CanvasOperation): CanvasDocument {
  if (!operation || typeof operation.operationId !== 'string' || !operation.operationId.trim()) {
    throw new CanvasOpError('invalid', 'operationId 不能为空')
  }
  if (!Array.isArray(operation.ops)) {
    throw new CanvasOpError('invalid', 'ops 必须是数组')
  }
  if (operation.baseRevision !== doc.revision) {
    throw new CanvasOpError(
      'conflict',
      `版本冲突：文档当前版本 ${doc.revision}，本次操作基于 ${operation.baseRevision}`
    )
  }
  // 先在副本上试跑：任何一步不通过就整批拒绝，不做部分应用
  const draft: CanvasDocument = {
    ...doc,
    nodes: doc.nodes.map(cloneNode),
    edges: doc.edges.map(cloneEdge),
    appliedOperationIds: [...(doc.appliedOperationIds ?? [])]
  }
  for (const item of operation.ops) {
    if (!item || typeof item.type !== 'string') {
      throw new CanvasOpError('invalid', '操作项缺少 type')
    }
    applyItem(draft, item)
  }
  draft.revision = doc.revision + 1
  draft.updatedAt = new Date().toISOString()
  draft.appliedOperationIds = [...(draft.appliedOperationIds ?? []), operation.operationId].slice(-200)
  return draft
}

/** 应用一批操作的统一出口（幂等 + 乐观锁 + 校验） */
export interface CanvasApplyOutcome {
  ok: boolean
  /** 应用后的文档（失败时 = 当前文档） */
  document: CanvasDocument
  /** 应用后的版本 */
  revision: number
  /** 幂等命中（重复投递，未重复应用） */
  duplicate: boolean
  error?: string
  code?: 'conflict' | 'invalid' | 'not-found'
}

/**
 * 幂等 + 乐观锁 + 校验的统一入口。
 *
 * - 幂等键：`documentId:operationId`（重复投递 → 直接返回当前文档，不重复应用）
 * - 乐观锁：baseRevision 必须等于文档当前 revision，否则报 conflict（不做部分应用）
 *
 * 单独抽出来是为了能在**不启动 Electron** 的前提下直接测这套逻辑。
 */
export function applyCanvasOperation(
  doc: CanvasDocument,
  operation: CanvasOperation
): CanvasApplyOutcome {
  const operationId =
    operation && typeof operation.operationId === 'string' ? operation.operationId : ''
  if (operationId && (doc.appliedOperationIds ?? []).includes(operationId)) {
    return { ok: true, document: doc, revision: doc.revision, duplicate: true }
  }
  try {
    const next = applyOperation(doc, operation)
    return { ok: true, document: next, revision: next.revision, duplicate: false }
  } catch (err) {
    return {
      ok: false,
      document: doc,
      revision: doc.revision,
      duplicate: false,
      error: err instanceof Error ? err.message : String(err),
      code: err instanceof CanvasOpError ? err.code : 'invalid'
    }
  }
}

/** 由 patch 列表反推出一份完整节点（撤销时用） */
export function patchToNode(node: CanvasNode, patch: CanvasNodePatch): CanvasNode {
  const next = cloneNode(node)
  if (patch.title !== undefined) next.data.title = patch.title
  if (patch.text !== undefined) next.data.text = patch.text
  if (patch.position) next.position = { x: patch.position.x, y: patch.position.y }
  if (patch.parentId !== undefined) next.parentId = patch.parentId
  if (patch.width !== undefined) next.width = patch.width
  if (patch.height !== undefined) next.height = patch.height
  if (patch.crop !== undefined) {
    if (patch.crop === null) delete next.data.crop
    else next.data.crop = { x: patch.crop.x, y: patch.crop.y, w: patch.crop.w, h: patch.crop.h }
  }
  return next
}

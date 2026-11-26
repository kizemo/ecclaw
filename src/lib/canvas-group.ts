/**
 * 画布编组 / 解组（第一百三十五阶段）· 纯函数。
 *
 * 口径对齐达笔（dabi）画布的「编组 / 解组」（取自 CanvasPanel 的编组实现）：
 *
 * 1. **编组**：选中 ≥2 个节点 → 新建一个分组容器把它们装进去；
 *    选中的分组**先解散**（它的成员一起进新组）—— 达笔同一口径。
 * 2. **解组**：把分组里的成员提到**顶层**（`parentId` 清空、坐标转绝对），分组本身删除。
 * 3. **组永远在最底层**：新组插到 `nodes` 数组最前（数组下标 = 图层顺序，下标小 = 压下面），
 *    成员跟着组一起往上 —— 否则分组底色会把成员盖住。
 *
 * 坐标口径（两处都要换算，别混）：
 * - 节点的 `position` **相对父节点**（React Flow 语义）；
 * - 本模块对外一律换算成**画布绝对坐标**，算完再按需要写回相对值。
 */

/** 只用到编组需要的字段 —— CanvasNode 天然满足 */
export interface GroupNode {
  id: string
  type: string
  position: { x: number; y: number }
  width?: number
  height?: number
  parentId?: string | null
  /** 节点自定义数据（本模块不读它，只是带着走） */
  data?: unknown
}

/** 改父节点 + 改坐标（对应主进程 `patchNodes`） */
export interface GroupPatch {
  id: string
  parentId: string | null
  position: { x: number; y: number }
}

/** 编组 / 解组的计划（渲染侧照着下发操作即可） */
export interface GroupPlan {
  /** 新建的分组节点（id 由调用方给） */
  group?: {
    type: 'group'
    position: { x: number; y: number }
    width: number
    height: number
    data: { title: string }
  }
  /** 成员改父 + 改相对坐标 */
  patches: GroupPatch[]
  /** 要删掉的旧分组（编组时被解散的） */
  removeNodeIds: string[]
  /** 新图层顺序（组在最底）；解组时为空数组 */
  order: string[]
  /** 做不了时的原因（给用户看） */
  warning?: string
}

/** 新建分组的默认标题 */
export const GROUP_DEFAULT_TITLE = '新建组'
/** 组左右留白（px） */
export const GROUP_PAD_X = 20
/** 组上方留白（px）—— 给组标题留位置 */
export const GROUP_PAD_TOP = 28
/** 组下方留白（px） */
export const GROUP_PAD_BOTTOM = 20
/** 节点没写尺寸时的兜底 */
const DEFAULT_W = 160
const DEFAULT_H = 120

/** 节点的画布绝对坐标（沿父链往上累加） */
export function absolutePosition(
  node: GroupNode,
  byId: Map<string, GroupNode>
): { x: number; y: number } {
  let x = node.position?.x ?? 0
  let y = node.position?.y ?? 0
  let pid = node.parentId ?? null
  let guard = 0
  while (pid && guard++ < 64) {
    const parent = byId.get(pid)
    if (!parent) break
    x += parent.position?.x ?? 0
    y += parent.position?.y ?? 0
    pid = parent.parentId ?? null
  }
  return { x, y }
}

/** 节点尺寸（没写就用兜底值） */
export function nodeSize(node: GroupNode): { width: number; height: number } {
  return {
    width: node.width && node.width > 0 ? node.width : DEFAULT_W,
    height: node.height && node.height > 0 ? node.height : DEFAULT_H
  }
}

/** 某节点的直接子节点 id（按原数组顺序） */
export function childrenOf(nodes: GroupNode[], parentId: string): string[] {
  return nodes.filter((n) => (n.parentId ?? null) === parentId).map((n) => n.id)
}

/**
 * 一批节点的合并包围盒（画布绝对坐标 + 组留白）。
 *
 * 返回 null = 一个节点都没有。
 */
export function computeGroupBounds(
  nodes: GroupNode[],
  ids: string[],
  byId?: Map<string, GroupNode>
): { x: number; y: number; width: number; height: number } | null {
  const map = byId ?? new Map(nodes.map((n) => [n.id, n]))
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  let count = 0
  for (const id of ids) {
    const node = map.get(id)
    if (!node) continue
    const p = absolutePosition(node, map)
    const s = nodeSize(node)
    minX = Math.min(minX, p.x)
    minY = Math.min(minY, p.y)
    maxX = Math.max(maxX, p.x + s.width)
    maxY = Math.max(maxY, p.y + s.height)
    count++
  }
  if (count === 0) return null
  return {
    x: minX - GROUP_PAD_X,
    y: minY - GROUP_PAD_TOP,
    width: maxX - minX + GROUP_PAD_X * 2,
    height: maxY - minY + GROUP_PAD_TOP + GROUP_PAD_BOTTOM
  }
}

/**
 * 编组计划。
 *
 * @param nodes 文档全部节点
 * @param selectedIds 当前选中的节点 id
 * @param groupId 新分组的 id（由调用方生成）
 */
export function planGroup(
  nodes: GroupNode[],
  selectedIds: string[],
  groupId: string
): GroupPlan {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const selected = [...new Set(selectedIds)].filter((id) => byId.has(id))
  if (selected.length === 0) {
    return { patches: [], removeNodeIds: [], order: [], warning: '请先选择节点' }
  }

  // 选中的分组先解散：它的直接成员一起进新组（达笔同一口径）
  const dissolved = new Set<string>()
  const members: string[] = []
  for (const id of selected) {
    const node = byId.get(id) as GroupNode
    if (node.type === 'group') {
      dissolved.add(id)
      for (const childId of childrenOf(nodes, id)) {
        if (!members.includes(childId)) members.push(childId)
      }
    } else if (!members.includes(id)) {
      members.push(id)
    }
  }
  if (members.length < 2) {
    return {
      patches: [],
      removeNodeIds: [],
      order: [],
      warning: '请选择至少两个节点进行编组'
    }
  }

  const bounds = computeGroupBounds(nodes, members, byId)
  if (!bounds) {
    return { patches: [], removeNodeIds: [], order: [], warning: '计算节点边界失败' }
  }

  // 成员的坐标改成「相对新组」；绝对位置保持不变
  const patches: GroupPatch[] = members.map((id) => {
    const node = byId.get(id) as GroupNode
    const abs = absolutePosition(node, byId)
    return {
      id,
      parentId: groupId,
      position: { x: abs.x - bounds.x, y: abs.y - bounds.y }
    }
  })

  return {
    group: {
      type: 'group',
      position: { x: bounds.x, y: bounds.y },
      width: bounds.width,
      height: bounds.height,
      data: { title: GROUP_DEFAULT_TITLE }
    },
    patches,
    removeNodeIds: [...dissolved],
    // 新组压在最底；其余节点保持原相对顺序
    order: [groupId, ...nodes.map((n) => n.id).filter((id) => !dissolved.has(id))]
  }
}

/**
 * 解组计划：把分组里的成员提到顶层（`parentId` 清空、坐标转绝对），分组本身删除。
 *
 * 注意：主进程 `removeNodes` 会**连带删掉子孙节点** → 调用方必须先 `patchNodes`
 * 把成员摘出来，再 `removeNodes` 删分组（否则成员一起没了）。
 */
export function planUngroup(nodes: GroupNode[], groupIds: string[]): GroupPlan {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const groups = [...new Set(groupIds)]
    .map((id) => byId.get(id))
    .filter((n): n is GroupNode => Boolean(n) && n!.type === 'group')
  const patches: GroupPatch[] = []
  const removeNodeIds: string[] = []
  for (const group of groups) {
    for (const childId of childrenOf(nodes, group.id)) {
      const child = byId.get(childId) as GroupNode
      const abs = absolutePosition(child, byId)
      patches.push({ id: childId, parentId: null, position: abs })
    }
    removeNodeIds.push(group.id)
  }
  return { patches, removeNodeIds, order: [] }
}

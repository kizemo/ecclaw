/**
 * 画布图层顺序（第一百三十阶段）· 纯函数。
 *
 * **图层顺序 = 文档里 `nodes` 数组的下标顺序**（下标小的压在下面）。
 * 渲染侧把下标直接喂给 React Flow 的 `zIndex`，导出侧按同一顺序绘制 →
 * 屏幕看到的层叠关系 == 导出出来的层叠关系。
 *
 * 三条约定（都有原因，别随便改）：
 *
 * 1. **只有顶层节点能单独调层**（`parentId` 为空）。
 *    分组里的成员跟着分组走 —— 成员在分组内部，单独把它提到分组之上没有意义，
 *    也会和 React Flow「子节点永远压在父节点之上」的硬约束打架。
 *
 * 2. **分组连同它的子孙作为一个整体移动**。
 *    把分组提到最上面时，它里面的东西必须一起上去，否则导出时分组底色会把成员盖住。
 *
 * 3. **上移/下移 = 与紧邻的上下一个顶层对象换位**，不是「挪一格」。
 *    调层是相对操作，用户的直觉是「压过上面那个」，不是「往下数一格」。
 */

/** 调层方式 */
export type LayerMode = 'front' | 'back' | 'forward' | 'backward'

/** 只用到 id 与父节点 —— CanvasNode 天然满足 */
export interface LayerNode {
  id: string
  parentId?: string | null
}

/** 某个节点的子孙（深度优先，按原数组顺序） */
function descendantsOf(nodes: LayerNode[], rootId: string): string[] {
  const out: string[] = []
  const seen = new Set<string>([rootId])
  const stack: string[] = [rootId]
  let guard = 0
  while (stack.length > 0 && guard++ < 10000) {
    const cur = stack.pop() as string
    for (const n of nodes) {
      if ((n.parentId ?? null) === cur && !seen.has(n.id)) {
        seen.add(n.id)
        out.push(n.id)
        stack.push(n.id)
      }
    }
  }
  return out
}

/**
 * 算出调层之后的新顺序（节点 id 数组，自底向上）。
 *
 * 返回的数组永远是原数组的一个**全排列**；「已经在最上/最下」时原样返回
 * （调用方据此判定「无变化」，不写盘、不进撤销栈）。
 */
export function computeLayerOrder(
  nodes: LayerNode[],
  ids: string[],
  mode: LayerMode
): string[] {
  const order = nodes.map((n) => n.id)
  if (order.length === 0 || ids.length === 0) return order
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const wanted = new Set(ids)

  // 只有存在的、且是顶层节点的才可单独调层
  const targets = order.filter((id) => wanted.has(id) && byId.has(id) && !(byId.get(id)!.parentId ?? null))
  if (targets.length === 0) return order

  // 块 = 目标节点 + 它们的子孙
  const block = new Set<string>()
  for (const t of targets) {
    block.add(t)
    for (const d of descendantsOf(nodes, t)) block.add(d)
  }
  const blockList = order.filter((id) => block.has(id))
  const remaining = order.filter((id) => !block.has(id))

  if (mode === 'front') return [...remaining, ...blockList]
  if (mode === 'back') return [...blockList, ...remaining]

  // 上移 / 下移：与紧邻的上下一个「不在块里」的节点换位。
  // 注意方向：数组下标越大 = 画得越靠上（后画的压前面），
  // 所以「上移」是往**后面**挪，「下移」是往**前面**挪。
  const firstTarget = order.indexOf(targets[0])
  const lastTarget = order.indexOf(targets[targets.length - 1])

  if (mode === 'forward') {
    let up = -1
    for (let i = firstTarget + 1; i < order.length; i++) {
      if (!block.has(order[i])) {
        up = i
        break
      }
    }
    if (up < 0) return order
    const idx = remaining.indexOf(order[up])
    return [...remaining.slice(0, idx + 1), ...blockList, ...remaining.slice(idx + 1)]
  }

  let down = -1
  for (let i = lastTarget - 1; i >= 0; i--) {
    if (!block.has(order[i])) {
      down = i
      break
    }
  }
  if (down < 0) return order
  const idx = remaining.indexOf(order[down])
  return [...remaining.slice(0, idx), ...blockList, ...remaining.slice(idx)]
}

/**
 * 绘制顺序（导出用）：与数组顺序一致，但**父节点一定先于子节点**。
 *
 * 为什么还要这一层：老文档里子节点可能排在父节点前面（先建子节点、后再归组），
 * 导出时先画子节点、再画父节点底色 → 成员被分组底色盖住。
 */
export function computeDrawOrder<T extends LayerNode>(nodes: T[]): T[] {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const out: T[] = []
  const placed = new Set<string>()
  const place = (node: T, guard: number): void => {
    if (placed.has(node.id) || guard > 64) return
    const parentId = node.parentId ?? null
    if (parentId) {
      const parent = byId.get(parentId)
      if (parent) place(parent, guard + 1)
    }
    if (placed.has(node.id)) return
    placed.add(node.id)
    out.push(node)
  }
  for (const n of nodes) place(n, 0)
  return out
}

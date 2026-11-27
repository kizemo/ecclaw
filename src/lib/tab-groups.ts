/**
 * 第一百四十二阶段：标签分组（对齐达笔渲染层 group 模型 / browser-group-panel）
 *
 * 达笔铁证（asar 渲染层 chunk 原文，探针见 docs/relay/ 下本阶段记录）：
 *   - 颜色 9 种：grey / blue / red / green / yellow / pink / purple / cyan / orange
 *   - 标签条分段：遍历标签序；未分组的单独成段；已分组的并入「紧邻的上一段同组」，
 *     否则新开一个分组段（达笔保证组内标签连续）
 *   - 组名缺省显示「未命名分组」
 *   - 分组动作位：折叠/展开、在分组内添加新标签页、关闭分组、取消分组、删除分组
 *
 * 本模块是**纯函数**（无 DOM / 无 Electron 依赖）→ tsc 编译后可在 node 里直接自测。
 */

/** 分组颜色（达笔 9 色，顺序即渲染顺序） */
export const GROUP_COLORS = ['grey', 'blue', 'red', 'green', 'yellow', 'pink', 'purple', 'cyan', 'orange'] as const

export type GroupColor = (typeof GROUP_COLORS)[number]

/** 一个分组（达笔 group 对象：id / name / color / collapsed） */
export interface TabGroup {
  id: string
  name: string
  color: GroupColor
  collapsed: boolean
}

/** 参与分组的最小标签信息（本模块只用到 tabId） */
export interface GroupableTab {
  tabId: number
}

/** 标签 id → 分组 id */
export type GroupAssignment = Record<number, string>

/** 标签条分段结果：单标签段 或 分组段（组内标签连续） */
export type TabSegment<T extends GroupableTab = GroupableTab> =
  | { type: 'tab'; tab: T }
  | { type: 'group'; group: TabGroup; tabs: T[] }

/** 组名缺省显示（达笔「未命名分组」） */
export function groupLabel(group: TabGroup): string {
  const name = group.name.trim()
  return name || '未命名分组'
}

export function isGroupColor(value: unknown): value is GroupColor {
  return typeof value === 'string' && (GROUP_COLORS as readonly string[]).includes(value)
}

/** 新建分组（id 形如 g3，冲突时顺延；颜色缺省 grey） */
export function createGroup(groups: TabGroup[], color: GroupColor = 'grey'): TabGroup {
  const used = new Set(groups.map((g) => g.id))
  let n = groups.length + 1
  while (used.has(`g${n}`)) n += 1
  return { id: `g${n}`, name: '', color, collapsed: false }
}

/**
 * 标签条分段顺序（对齐达笔）。
 *
 * 达笔原文按「上一个段是不是同一组」合并，本模块在此基础上**强制组内连续**：
 * 段的位置 = 该组首个成员标签在标签序里的位置，段内收录该组全部成员。
 * （达笔的 store 本来就保证组内连续，ecclaw 允许把任意标签加入分组，故显式收敛。）
 */
export function buildSegments<T extends GroupableTab>(
  tabs: T[],
  groups: TabGroup[],
  assignment: GroupAssignment
): TabSegment<T>[] {
  const byId = new Map(groups.map((g) => [g.id, g]))
  const out: TabSegment<T>[] = []
  const done = new Set<string>()
  for (const tab of tabs) {
    const gid = assignment[tab.tabId]
    if (!gid) {
      out.push({ type: 'tab', tab })
      continue
    }
    if (done.has(gid)) continue
    const group = byId.get(gid)
    if (!group) {
      // 分组已被删除 → 该标签按未分组处理
      out.push({ type: 'tab', tab })
      continue
    }
    done.add(gid)
    out.push({ type: 'group', group, tabs: tabs.filter((t) => assignment[t.tabId] === gid) })
  }
  return out
}

/** 某组的成员标签 */
export function groupMembers<T extends GroupableTab>(
  tabs: T[],
  assignment: GroupAssignment,
  groupId: string
): T[] {
  return tabs.filter((t) => assignment[t.tabId] === groupId)
}

export function assignTab(assignment: GroupAssignment, tabId: number, groupId: string): GroupAssignment {
  return { ...assignment, [tabId]: groupId }
}

export function unassignTab(assignment: GroupAssignment, tabId: number): GroupAssignment {
  const next = { ...assignment }
  delete next[tabId]
  return next
}

/** 丢掉已无成员标签的分组（空组不显示） */
export function pruneEmptyGroups<T extends GroupableTab>(
  groups: TabGroup[],
  tabs: T[],
  assignment: GroupAssignment
): TabGroup[] {
  return groups.filter((g) => groupMembers(tabs, assignment, g.id).length > 0)
}

/** 丢掉已不存在标签的归属（标签被关掉后清理，避免分组段里出现幽灵成员） */
export function pruneAssignment<T extends GroupableTab>(
  assignment: GroupAssignment,
  tabs: T[]
): GroupAssignment {
  const alive = new Set(tabs.map((t) => t.tabId))
  const next: GroupAssignment = {}
  for (const [tabId, groupId] of Object.entries(assignment)) {
    const id = Number(tabId)
    if (alive.has(id)) next[id] = groupId
  }
  return next
}

/* ------------------------------------------------------------------
 * 拖拽落点判定（第一百四十三阶段 · 对齐达笔渲染层 gs()）
 *
 * 达笔铁证（mermaid-*.js 渲染层 chunk，函数 gs）：
 *   - 拖动中的标签落在**别的分组徽标**范围内 → 目标 groupId = 该分组
 *   - 落在**别的分组的成员标签**范围内     → 目标 groupId = 该分组
 *   - 落在**自己所在分组**范围内           → 保持原分组
 *   - 落在其它空白处                      → groupId = null（移出分组）
 *   - 徽标边缘有容差（达笔常量 rT），落点判定带一点容差
 * ------------------------------------------------------------------ */

/** 落点判定用矩形（视口坐标） */
export interface DropRect {
  left: number
  top: number
  right: number
  bottom: number
}

/** 一个分组的落点区域：徽标矩形 + 组内标签整体包围盒（组内无标签时 members 为 null） */
export interface GroupDropZone {
  groupId: string
  chip: DropRect
  members: DropRect | null
}

/** 落点判定结果 */
export interface GroupDropResult {
  /** 命中的目标分组；null = 落点不在任何分组 → 移出分组 */
  groupId: string | null
  /** 命中位置类型：徽标 / 组内标签 / 自己所在分组 / 空白 */
  zone: 'chip' | 'members' | 'self' | 'outside'
}

/** 点是否落在矩形内（tol = 边缘容差，对齐达笔 rT） */
export function rectHit(r: DropRect, x: number, y: number, tol = 0): boolean {
  return x >= r.left - tol && x <= r.right + tol && y >= r.top - tol && y <= r.bottom + tol
}

/** 合并若干矩形为包围盒；空数组返回 null */
export function unionRects(rects: DropRect[]): DropRect | null {
  if (rects.length === 0) return null
  let left = rects[0].left
  let top = rects[0].top
  let right = rects[0].right
  let bottom = rects[0].bottom
  for (const r of rects) {
    if (r.left < left) left = r.left
    if (r.top < top) top = r.top
    if (r.right > right) right = r.right
    if (r.bottom > bottom) bottom = r.bottom
  }
  return { left, top, right, bottom }
}

/**
 * 拖拽落点判定（对齐达笔 gs()）。
 *
 * 优先级：别的分组徽标 → 别的分组成员 → 自己所在分组 → 空白（移出分组）。
 */
export function resolveGroupDrop(
  x: number,
  y: number,
  zones: GroupDropZone[],
  currentGroupId: string | null = null,
  tol = 6
): GroupDropResult {
  for (const z of zones) {
    if (z.groupId === currentGroupId) continue
    if (rectHit(z.chip, x, y, tol)) return { groupId: z.groupId, zone: 'chip' }
  }
  for (const z of zones) {
    if (z.groupId === currentGroupId) continue
    if (z.members && rectHit(z.members, x, y, tol)) return { groupId: z.groupId, zone: 'members' }
  }
  if (currentGroupId) {
    const own = zones.find((z) => z.groupId === currentGroupId)
    if (own && (rectHit(own.chip, x, y, tol) || (own.members && rectHit(own.members, x, y, tol)))) {
      return { groupId: currentGroupId, zone: 'self' }
    }
  }
  return { groupId: null, zone: 'outside' }
}

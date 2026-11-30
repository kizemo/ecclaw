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
  /**
   * 是否是固定页（pinned）—— 可选、向后兼容（第一百五十一阶段 C3 引入）。
   * 成员计数口径排除 pinned（达笔的 pinned 页在独立容器里，不占组成员名额）。
   */
  pinned?: boolean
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

/* ------------------------------------------------------------------
 * 标签顺序（第一百四十八阶段 · 对齐达笔渲染层 gs() / sT() / Us()）
 *
 * 达笔铁证（mermaid-*.js 渲染层 chunk，探针见 docs/relay/stage-3-l1-diff.md §三）：
 *   - gs(k)：落点判定 → { beforeId, groupId, targetIndex }
 *     beforeId 口径 = **after-anchor**：落位后**紧跟在自己后面**的那个标签 id
 *     （把去掉自己的 id 列表在下标 F 处插入自己 → 新位置后面那个元素就是 beforeId；
 *      插到末尾则 beforeId = null）
 *   - sT(e)：组内连续重排（未分组的各自成段，命中某组首个成员 → 该组全部成员整体成段）
 *   - Us(k)：整组挪位（顶层槽位里把整段挪到新下标，取其后一段的 firstTabId 作 beforeId）
 * ------------------------------------------------------------------ */

/** 排序落点判定用矩形（视口坐标，横向） */
export interface OrderRect {
  /** 标签 id */
  tabId: number
  left: number
  right: number
  /** 纵向标签栏用（垂直排布时按 top/bottom 算中点） */
  top?: number
  bottom?: number
}

/**
 * 排序落点 → after-anchor 锚点（对齐达笔 gs() 的 Ne 口径）。
 *
 * 落点判定 = 中点法（与书签栏同款）：指针落在哪个标签的**左半边** → 插到它前面；
 * 右半边 → 插到它后面（下一个可见标签之前）。全部标签都在指针左边 → 落到末尾。
 *
 * @param order 参与排序的扁平标签序（tabId 数组）
 * @param rects 各标签横向矩形（视口坐标）；折叠分组的组内标签不渲染 → 没有矩形
 * @param dragId 被拖动的标签 id
 * @param x 指针横坐标
 * @returns beforeId = 落位后紧跟在自己后面的那个标签 id；null = 落到末尾
 */
export function resolveOrderDrop(
  order: number[],
  rects: OrderRect[],
  dragId: number,
  pos: number,
  axis: 'x' | 'y' = 'x'
): number | null {
  const rest = order.filter((id) => id !== dragId)
  const byId = new Map(rects.map((r) => [r.tabId, r]))
  for (const id of rest) {
    const r = byId.get(id)
    if (!r) continue
    let mid: number | null = null
    if (axis === 'y') {
      if (r.top === undefined || r.bottom === undefined) continue
      mid = (r.top + r.bottom) / 2
    } else {
      mid = (r.left + r.right) / 2
    }
    // 中点法：指针在标签靠前的一半 → 插到它前面（锚点 = 它）
    if (pos < mid) return id
  }
  return null
}

/**
 * 把 tabId 挪到 beforeId **之前**（after-anchor 口径：beforeId 是落位后紧跟在它后面的标签）。
 * beforeId = null → 落到末尾；beforeId 不在序里 → 原序不动。
 */
export function moveTabInOrder(order: number[], tabId: number, beforeId: number | null): number[] {
  const next = order.filter((id) => id !== tabId)
  const at = beforeId === null ? next.length : next.indexOf(beforeId)
  if (at < 0) return order.slice()
  next.splice(at, 0, tabId)
  return next
}

/**
 * 同一「桶」内重排（桶 = 同一分组，或都是未分组）。
 *
 * 桶成员在扁平序里占的槽位**保持不动**，只换桶内成员的相对顺序 ——
 * 别的分组 / 别的标签的位置不会被顺带挪动（对齐达笔 sT() 的组内重排语义）。
 *
 * @param order 扁平序（tabId 数组）
 * @param bucket 桶成员 id（顺序不限，内部按 order 里的出现顺序取）
 * @param dragId 被拖动的标签 id（必须在桶里）
 * @param beforeId 落位锚点（桶内另一个标签 id；null = 落到桶末尾）
 */
export function reorderWithinBucket(
  order: number[],
  bucket: number[],
  dragId: number,
  beforeId: number | null
): number[] {
  const set = new Set(bucket)
  const slots: number[] = []
  for (let i = 0; i < order.length; i += 1) {
    if (set.has(order[i])) slots.push(i)
  }
  const members = slots.map((i) => order[i])
  if (!members.includes(dragId)) return order.slice()
  const nextMembers = moveTabInOrder(members, dragId, beforeId)
  const next = order.slice()
  for (let k = 0; k < slots.length; k += 1) next[slots[k]] = nextMembers[k]
  return next
}

/**
 * 整组挪位（对齐达笔 Us()）：成员整块搬到 beforeId 之前。
 * beforeId = null → 搬到末尾；beforeId 是本组成员（已从 rest 摘掉）→ 原序不动。
 */
export function moveGroupInOrder(
  order: number[],
  members: number[],
  beforeId: number | null
): number[] {
  const set = new Set(members)
  const next = order.filter((id) => !set.has(id))
  const at = beforeId === null ? next.length : next.indexOf(beforeId)
  if (at < 0) return order.slice()
  next.splice(at, 0, ...members)
  return next
}

/* ------------------------------------------------------------------
 * 分组跨重启持久化（第一百四十四阶段 · 对齐达笔 tab.groupId 序列化）
 *
 * 达笔铁证：主进程 asar/dist-electron/electron/browser/session/serialization/utility.js
 *   序列化 tab.groupId → 分组归属随会话跨重启恢复。
 *
 * ecclaw 的键口径：**不能用 tabId**（主进程 tabSeq 顺延分配，重启后重排）；
 *   改用「partition + \0 + url」派生键（同一 partition 同一 URL 多开 → 按出现顺序配对）。
 * ------------------------------------------------------------------ */

/** 落盘条目：一个标签的分组归属（按派生键索引） */
export interface GroupEntry {
  /** 派生键 = partition + '\0' + url */
  key: string
  /** 归属的分组 id */
  groupId: string
}

/** 落盘的分组状态（整体存 settings 顶层扁平键 browserTabGroups） */
export interface PersistedGroupState {
  version: number
  groups: TabGroup[]
  entries: GroupEntry[]
}

/** 需要参与键派生的标签最小信息 */
export interface GroupKeyedTab {
  tabId: number
  partition?: string
  url?: string
}

/** 派生键（partition + \0 + url）—— 跨重启能对上标签的原因：tabId 每次启动都重排 */
export function tabGroupKey(partition?: string, url?: string): string {
  return `${partition || ''} ${url || ''}`
}

/** 从运行时状态算出落盘状态（只收「分组还在 + 标签还在」的归属） */
export function serializeGroupState(
  groups: TabGroup[],
  assignment: GroupAssignment,
  tabs: GroupKeyedTab[]
): PersistedGroupState {
  const alive = new Set(groups.map((g) => g.id))
  const entries: GroupEntry[] = []
  for (const tab of tabs) {
    const gid = assignment[tab.tabId]
    if (!gid || !alive.has(gid)) continue
    entries.push({ key: tabGroupKey(tab.partition, tab.url), groupId: gid })
  }
  return {
    version: 1,
    groups: groups.map((g) => ({ id: g.id, name: g.name, color: g.color, collapsed: g.collapsed })),
    entries
  }
}

/** 解析落盘状态（坏数据 → null；fail-closed：宁可不分组也不能起不来） */
export function parseGroupState(raw: unknown): PersistedGroupState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as { groups?: unknown; entries?: unknown }
  const groups: TabGroup[] = []
  if (Array.isArray(obj.groups)) {
    for (const g of obj.groups) {
      if (!g || typeof g !== 'object') continue
      const gg = g as { id?: unknown; name?: unknown; color?: unknown; collapsed?: unknown }
      if (typeof gg.id !== 'string' || !gg.id) continue
      groups.push({
        id: gg.id,
        name: typeof gg.name === 'string' ? gg.name : '',
        color: isGroupColor(gg.color) ? gg.color : 'grey',
        collapsed: gg.collapsed === true
      })
    }
  }
  const entries: GroupEntry[] = []
  if (Array.isArray(obj.entries)) {
    for (const e of obj.entries) {
      if (!e || typeof e !== 'object') continue
      const ee = e as { key?: unknown; groupId?: unknown }
      if (typeof ee.key !== 'string' || !ee.key) continue
      if (typeof ee.groupId !== 'string' || !ee.groupId) continue
      entries.push({ key: ee.key, groupId: ee.groupId })
    }
  }
  if (groups.length === 0 && entries.length === 0) return null
  return { version: 1, groups, entries }
}

/** 条目唯一 id（同一个 key 允许配多个组 → 用 key+groupId 区分） */
export function groupEntryId(entry: GroupEntry): string {
  return `${entry.key}${entry.groupId}`
}

/**
 * 按落盘条目把分组归属还原到当前标签上。
 *
 * 条目有序、标签有序 → 同一 partition 同一 URL 开了多个标签时按出现顺序一一配对。
 * `used` 里的条目视为已被认领（跨多次调用不重复认领）。
 */
export function restoreGroupAssignment(
  entries: GroupEntry[],
  tabs: GroupKeyedTab[],
  used: Set<string> = new Set()
): { assignment: GroupAssignment; used: Set<string> } {
  const assignment: GroupAssignment = {}
  const taken = new Set(used)
  for (const tab of tabs) {
    const key = tabGroupKey(tab.partition, tab.url)
    for (const entry of entries) {
      if (entry.key !== key) continue
      const id = groupEntryId(entry)
      if (taken.has(id)) continue
      taken.add(id)
      assignment[tab.tabId] = entry.groupId
      break
    }
  }
  return { assignment, used: taken }
}

/**
 * 合并「当前运行时状态」与「盘上状态」。
 *
 * 盘上那些**当前标签里还没有**的条目要保留（标签刚回来 / 还没回来时写回不能把归属抹了）；
 * 但用户在本会话里明确删掉的组（关闭分组 / 取消分组 / 删除分组）与明确移出分组的标签不再写回。
 *
 * 注意：不能用「键在当前标签里」当作「以运行时为准」的判据 —— 启动时归属还没还原，
 * 那样会在还原前把盘上状态抹平。故以「运行时已有同键归属」为准。
 */
export function mergeGroupState(
  live: PersistedGroupState,
  disk: PersistedGroupState | null,
  deletedGroupIds: string[] = [],
  removedKeys: string[] = []
): PersistedGroupState {
  if (!disk) return live
  const deleted = new Set(deletedGroupIds)
  const removed = new Set(removedKeys)
  const liveKeys = new Set(live.entries.map((e) => e.key))
  // 盘上条目：
  //   - 运行时已有同键归属 → 以运行时为准（用户改过分组 / 已移出 / 归属还没还原）
  //   - 用户把标签移出了分组 → 旧条目作废
  //   - 用户删掉了组 → 该组条目作废
  //   - 其余（标签当前没开）→ 保留，等它回来时归属还在
  const pending = disk.entries.filter(
    (e) => !liveKeys.has(e.key) && !removed.has(e.key) && !deleted.has(e.groupId)
  )
  const pendingIds = new Set(pending.map((e) => e.groupId))
  const pendingGroups = disk.groups.filter(
    (g) => !live.groups.some((x) => x.id === g.id) && !deleted.has(g.id) && pendingIds.has(g.id)
  )
  return {
    version: 1,
    groups: [...live.groups, ...pendingGroups],
    entries: [...live.entries, ...pending]
  }
}

/* ------------------------------------------------------------------
 * 整组拖拽（第一百四十九阶段 · 对齐达笔渲染层 Us()）
 *
 * 达笔铁证（mermaid-*.js @1175651 定义 / @1178055 调用）：
 *   - 落点 = **顶层槽位**的 after-anchor（Us() 返回落位后紧跟其后的槽位首标签），
 *     不是逐标签中点法；
 *   - 顶层槽位 = 分组段（整块）/ 未分组单标签；pinned 页不参与；
 *   - 提交后仍过 sT() 保组内连续（ecclaw 由 buildSegments + members 连块保证）。
 * ------------------------------------------------------------------ */

/** 顶层槽位矩形（分组段 = 徽标 + 成员包围盒；未分组标签 = 标签矩形） */
export interface GroupSlotRect {
  /** 分组 id；null = 未分组单标签槽 */
  groupId: string | null
  /** 槽位首标签 id（after-anchor 锚点） */
  firstTabId: number
  left: number
  right: number
  top?: number
  bottom?: number
}

/**
 * 整组拖拽落点 → after-anchor 锚点（对齐达笔 Us()）。
 *
 * 只比较**槽位中点**（分组段整块算一个槽位），跳过被拖的组自身：
 * 指针在槽位中点之前 → 整段插到该槽位首标签之前；全都在指针之前 → 落到末尾（null）。
 */
export function resolveGroupSlotDrop(
  slots: GroupSlotRect[],
  dragGroupId: string,
  pos: number,
  axis: 'x' | 'y' = 'x'
): number | null {
  for (const s of slots) {
    if (s.groupId === dragGroupId) continue
    let mid: number | null = null
    if (axis === 'y') {
      if (s.top === undefined || s.bottom === undefined) continue
      mid = (s.top + s.bottom) / 2
    } else {
      mid = (s.left + s.right) / 2
    }
    if (pos < mid) return s.firstTabId
  }
  return null
}

/* ------------------------------------------------------------------
 * 标签顺序跨重启持久化（第一百四十九阶段 · 对齐达笔会话 V2 的 tabs 数组序）
 *
 * 达笔铁证（dabi-main.js @2426511 起）：会话 V2 载荷 `{version, tabs(数组序), groups, activeTabId}`，
 *   顺序 = tabs 数组序；ecclaw 顺序权威在主进程 tabOrder，渲染侧只用同一派生键口径落盘。
 * 键口径同 browserTabGroups：partition + '\0' + url（tabId 每次启动都重排，禁用）。
 * ------------------------------------------------------------------ */

/** 落盘的标签顺序（整体存 settings 顶层扁平键 browserTabOrder；数组序即顺序，允许重复键） */
export interface PersistedTabOrder {
  version: number
  keys: string[]
}

/** 运行时标签序 → 落盘状态（数组序即顺序） */
export function serializeTabOrder(tabs: GroupKeyedTab[]): PersistedTabOrder {
  return { version: 1, keys: tabs.map((t) => tabGroupKey(t.partition, t.url)) }
}

/** 解析落盘顺序（坏数据 / 空序 → null；fail-closed） */
export function parseTabOrder(raw: unknown): PersistedTabOrder | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as { keys?: unknown }
  if (!Array.isArray(obj.keys)) return null
  const keys: string[] = []
  for (const k of obj.keys) if (typeof k === 'string') keys.push(k)
  if (keys.length === 0) return null
  return { version: 1, keys }
}

/**
 * 按落盘键序算目标扁平序（tabId 数组）。
 *
 * 同一派生键多开 → 按落盘出现顺序与当前标签顺序一一配对（phase144 restoreGroupAssignment 同口径）；
 * 没配上的标签按当前顺序补在末尾。**一个都对不上 → null**（标签全换了 / 坏数据 → 不排序）。
 */
export function restoreTabOrder(keys: string[], tabs: GroupKeyedTab[]): number[] | null {
  const pool = tabs.map((t) => ({ tab: t, key: tabGroupKey(t.partition, t.url), used: false }))
  const out: number[] = []
  let matched = 0
  for (const key of keys) {
    const hit = pool.find((p) => !p.used && p.key === key)
    if (!hit) continue
    hit.used = true
    matched += 1
    out.push(hit.tab.tabId)
  }
  if (matched === 0) return null
  for (const p of pool) if (!p.used) out.push(p.tab.tabId)
  return out
}

/** 顺序指纹（用于判断「要不要写回」） */
export function tabOrderSignature(state: PersistedTabOrder | null): string {
  return state ? state.keys.join('\u0000|\u0000') : ''
}

/** 状态指纹（顺序无关）—— 用于判断「要不要写回」 */
export function groupStateSignature(state: PersistedGroupState | null): string {
  if (!state) return ''
  const gs = state.groups
    .map((g) => `${g.id}${g.name}${g.color}${g.collapsed ? 1 : 0}`)
    .sort()
    .join('')
  const es = state.entries.map((e) => groupEntryId(e)).sort().join('')
  return `${gs}${es}`
}

/* ------------------------------------------------------------------
 * 单成员组入口（第一百五十一阶段 · C3 · 对齐达笔渲染层 vh()）
 *
 * 达笔铁证（mermaid-*.js 渲染层 chunk @1173559，逐字原文）：
 *   !T&&I.groupId!=null&&($i.get(I.groupId)??0)<=1?Mn(k,"group",I.groupId):Mn(k,"tab",I.id)
 * 读法（三件套同时成立才走整组通道）：
 *   - !T             = 非垂直标签栏（仅横排启用）
 *   - groupId!=null  = 该标签属于某个分组
 *   - 组成员数 <= 1  = 该组**恰好 1 个成员**（被拖标签自己就是组里唯一成员）
 * 另：达笔 pinned 分支在更前面就 return ⇒ **固定页永远不进整组通道**。
 *
 * ecclaw 口径差异（有意为之，见 docs/relay/stage-1-c3-inventory.md 风险 4）：
 *   达笔的 $i 统计**含 pinned**，但达笔的固定页住在独立容器里；
 *   ecclaw 的固定页仍留在分组里 → 若照抄「含 pinned」会把「1 个成员」算成 2，
 *   分支静默失效 ⇒ ecclaw 侧成员数**排除 pinned**，且 pinned 标签自己也不进这条通道。
 *
 * 本函数是**纯函数**（无 DOM / 无 Electron）⇒ 可在 node 里直接自测。
 * ------------------------------------------------------------------ */

/* ------------------------------------------------------------------
 * 拖拽让位（第一百五十二阶段 · C2 · 对齐达笔渲染层 tn Map）
 *
 * 达笔铁证（mermaid-*.js 渲染层 chunk @1178600–1180100，useMemo tn）：
 *   - 单一 Map 两档：t{id}（单标签档）/ g{id}（整组档）/ c{id}（组徽标档）
 *   - 单标签档：F = 被拖标签宽 + gap(2px)；被挤开的标签**逐个**平移 ±F（不是整段一起位移）
 *   - 整组档：F = 组宽 + gap(2px)；作用对象 = 整组容器（组内成员随之移动）
 *   - pinned 不参与：达笔 Z.kind==="pinned" ⇒ tn 直接 null
 *   - 让位只在拖拽中存在（松手即复位）；每次 pointermove 重算（无节流）
 *
 * ecclaw 的等价简化（见 docs/relay/stage-1-c2-inventory.md §三 / §七）：
 *   - ecclaw 标签条是**扁平渲染**（无分组容器）⇒ 整组档落到「组徽标 + 组内成员一起平移」；
 *   - ecclaw 的被拖对象**不跟随指针移动**（保持现状）⇒ 让位只作用于**别的**槽位
 *     （达笔被拖者是 `t{id}` = deltaX 跟随指针）；
 *   - 达笔第三键 `c{id}`（组徽标随组内成员补偿位移）**本环不做**（ecclaw 扁平渲染无组容器）。
 *
 * 让位槽位集合与达笔 tn Map 逐字一致（把被拖者摘掉后的「缝隙下标」口径）：
 *   往右落 → 中间槽位逐个左移 `-(被拖宽 + gap)`；往左落 → 中间槽位逐个右移 `+(被拖宽 + gap)`。
 * ------------------------------------------------------------------ */

/** 让位档位：'tab' = 单标签档（结果写 tabOffsets）；'group' = 整组档（结果写 groupOffsets） */
export type GiveWayKind = 'tab' | 'group'

/** 让位计算用的槽位（纯数据；DOM 测量在渲染侧做） */
export interface GiveWayItem<TId = string> {
  /** 槽位 id（标签 id 或分组 id） */
  id: TId
  /** 槽位左边界（未位移基准；本函数不读它，只保留口径一致） */
  left: number
  /** 槽位宽度（让位量级 = 被拖槽位宽 + gap） */
  width: number
  /** 档位 */
  kind: GiveWayKind
  /** 固定页（pinned）不参与让位（既不被挤开，也不占下标） */
  pinned?: boolean
  /** 所属分组 id（单标签档 c{id} 徽标补偿用；拖组档无需填） */
  groupId?: string
}

/** 让位计划（两档各一张表 + 徽标补偿；缺省 = 不位移） */
export interface GiveWayPlan<TId = string> {
  /** 单标签档位移量：槽位 id → translate(px) */
  tabOffsets: Map<TId, number>
  /** 整组档位移量：分组 id → translate(px) */
  groupOffsets: Map<TId, number>
  /**
   * C11（B-③）：组徽标补偿（达笔 `c{id}`）——单标签档拖出某组成员时，
   * 该组徽标跟随**剩余成员**平移（分组 id → translate(px)）。
   */
  chipOffsets: Map<string, number>
}

/**
 * 拖拽让位计算（纯函数，零 DOM / 零 Electron）。
 *
 * 语义（逐字对齐达笔渲染层 tn Map 的 `t{id}` / `g{id}` 两档）：
 *   把被拖槽位从「原缝隙」挪到「落点缝隙」⇒ **两个缝隙之间的槽位逐个让位一格**：
 *   - 往右落（落点缝隙在原缝隙右侧）：中间槽位逐个**左移** `-(被拖宽 + gap)`
 *   - 往左落（落点缝隙在原缝隙左侧）：中间槽位逐个**右移** `+(被拖宽 + gap)`
 *   - 被拖者自身**不让位**（ecclaw 的被拖对象不跟随指针移动；达笔是 `deltaX` 跟随）
 *   - 让位量级 = 被拖槽位宽 + gap（达笔 `F = 元素宽 + nT(2)`；逐格平移、不是整段位移）
 *
 * 「缝隙下标」口径（与达笔 `wm()` 的落点下标 F 同义 —— 落在「被拖者摘掉后的序列」里）：
 *   被拖槽位摘掉后，剩下 n-1 个槽位、n 个缝隙（下标 0..n-1）：
 *   - 被拖者原来的缝隙下标 = 它在原序里的下标 I
 *   - 落点缝隙下标 = targetIndex（= 落位后紧跟在被拖者**后面**的那个槽位在摘掉序里的下标；
 *     落到末尾 = n-1）
 *   - targetIndex === I ⇒ 落回原位 ⇒ 完全不让位
 *   两个缝隙之间的槽位（摘掉序里的闭区间 `[min(I,target), max(I,target)-1]`）逐个让位一格。
 *
 * 锚点（落点缝隙右邻的槽位）在**往右落**时不动（缝隙开在它左边）、
 * 在**往左落**时随中间段一起右移一格（它被挤到缝隙右边）——
 * 与达笔 tn Map 的 `G<=ie&&ie<I` 档一致。
 *
 * 与达笔 tn Map 的逐字对拍（chunk @1178600–1180100，单标签档）：
 *   `ie===I ? k.set('t'+he, Z.deltaX) : I<ie&&ie<=G ? k.set('t'+he, -F) : G<=ie&&ie<I && k.set('t'+he, F)`
 *   ⇒ 往右落（G>I）：原序下标 I+1..G 的标签**逐个**左移 F；往左落（G<I）：G..I-1 逐个右移 F。
 *   本函数的 targetIndex ≡ 达笔的 G；「逐格平移、不是整段位移」是达笔的硬口径。
 *
 * @param items 参与让位的槽位序（**渲染侧给的是未位移基准**；pinned 由本函数自动剔除）
 * @param draggedId 被拖槽位 id
 * @param targetIndex 落点缝隙下标（在被拖者摘掉后的序列里；合法范围 0..items.length-1）
 * @param gap 槽位之间的间距（ecclaw 标签条 gap = 2px）
 * @returns 让位计划（无让位时两张表都是空表）
 */
export function computeGiveWayOffsets<TId = string>(
  items: GiveWayItem<TId>[],
  draggedId: TId,
  targetIndex: number,
  gap: number
): GiveWayPlan<TId> {
  const plan: GiveWayPlan<TId> = {
    tabOffsets: new Map(),
    groupOffsets: new Map(),
    chipOffsets: new Map()
  }
  // 固定页既不被挤开，也不占下标（与 singleMemberGroupId 的 pinned 早退同风格）
  const live = items.filter((it) => !it.pinned)
  const I = live.findIndex((it) => it.id === draggedId)
  // 找不到被拖对象（标签已关 / 槽位已删）或被拖对象是固定页 → 完全不让位
  // （对齐达笔：Z.kind==="pinned" ⇒ tn 直接 null）
  if (I < 0) return plan
  const n = live.length
  // 落点越界（拖到范围外 / 锚点算不出来）→ 不让位
  if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex > n - 1) return plan
  // 落回原位 → 不让位
  if (targetIndex === I) return plan
  // 让位量级 = 被拖槽位宽 + gap（达笔 F = 元素宽 + nT）
  const amount = live[I].width + gap
  // 摘掉序里两个缝隙之间的槽位（闭区间）
  const from = Math.min(I, targetIndex)
  const to = Math.max(I, targetIndex) - 1
  // 往右落 → 往左让；往左落 → 往右让
  const offset = targetIndex > I ? -amount : amount
  for (let j = from; j <= to; j += 1) {
    // 摘掉序下标 → 原序下标（被拖者之后的槽位整体前移一格）
    const it = live[j < I ? j : j + 1]
    if (it.kind === 'group') plan.groupOffsets.set(it.id, offset)
    else plan.tabOffsets.set(it.id, offset)
  }
  // 第三表 c{id}（达笔公式）：单标签档拖出某组成员时，该组徽标跟随**剩余成员**。
  //   c{id} = min(余成员 baseLeft + 该成员 tabOffset) - 首成员 baseLeft
  //   ⇒ 徽标平移到「落位后最左的剩余成员」处，与 D 达笔扁平等价（无组容器）。
  // 拖组档（slotItems 是分组槽位、无 groupId）天然不进这段。
  const draggedGroupId = live[I].groupId
  if (draggedGroupId) {
    const members = live.filter((m) => m.groupId === draggedGroupId)
    const remaining = members.filter((m) => m.id !== draggedId)
    if (remaining.length > 0) {
      const firstMemberLeft = members[0].left
      let minLeft = Infinity
      for (const m of remaining) {
        const left = m.left + (plan.tabOffsets.get(m.id) ?? 0)
        if (left < minLeft) minLeft = left
      }
      if (Number.isFinite(minLeft)) {
        plan.chipOffsets.set(draggedGroupId, minLeft - firstMemberLeft)
      }
    }
  }
  return plan
}

/**
 * 单成员组的成员标签 → 其组 id；否则 null。
 *
 * @param tabs 参与判定的标签列表（需带 pinned 标记才生效；缺失 pinned 时按「非固定」算）
 * @param assignment 标签 id → 分组 id
 * @param tabId 被拖标签 id
 * @param groups 现有分组定义（可选）：给了就检查组是否还在 —— **组已删 → null**
 * @returns 该标签是「组里唯一的非固定成员」时返回组 id，否则 null
 */
export function singleMemberGroupId<T extends GroupableTab>(
  tabs: T[],
  assignment: GroupAssignment,
  tabId: number,
  groups?: TabGroup[]
): string | null {
  const gid = assignment[tabId]
  if (!gid) return null
  // 组已删 → 该标签按未分组处理（与 buildSegments 的既有口径一致）
  if (groups && !groups.some((g) => g.id === gid)) return null
  const target = tabs.find((t) => t.tabId === tabId)
  // 找不到该标签（标签已关）或它是固定页 → 不进整组通道（对齐达笔 pinned 早退）
  if (!target || target.pinned) return null
  let count = 0
  for (const t of tabs) {
    if (t.pinned) continue
    if (assignment[t.tabId] === gid) count += 1
  }
  return count === 1 ? gid : null
}

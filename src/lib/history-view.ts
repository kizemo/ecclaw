/**
 * 历史记录页的纯逻辑（第一百二十一阶段 · 对齐达笔 browser-history 页）。
 *
 * 全部函数**无 DOM / 无 electron 依赖** → 可在纯 node 里直接 require 做秒级自测。
 *
 * 达笔铁证（`dist/renderer/assets/browser-history-*.js`）：
 *   - 分组：`Q(visitedAt)` → 今天 / 昨天 前缀 + `YYYY年M月D日星期X`
 *   - 行内时间：`Z(visitedAt)` → `HH:mm`
 *   - 域名：`U(url)` → `new URL(url).host`
 *   - 搜索高亮：`z(text, query)` → 命中片段包 `<mark>`
 */

/** 历史记录的一行（与主进程 HostHistoryListItem 同形） */
export interface HistoryRow {
  url: string
  title: string
  visitCount: number
  lastVisited: number
  hasUserVisit: boolean
  hasAgentVisit: boolean
}

/** 按天分组后的一组 */
export interface HistoryGroup {
  /** 分组键（当天） */
  key: string
  /** 今天 / 昨天（其余为空） */
  prefix: string
  /** 组标题：`YYYY年M月D日星期X` */
  date: string
  items: HistoryRow[]
}

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** 当天的分组键（本地时区）：`YYYY-M-D` */
export function historyDayKey(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

/** 组标题：`2026年11月25日星期二`（达笔同款） */
export function historyDateLabel(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日${WEEKDAYS[d.getDay()]}`
}

/** 今天 / 昨天 前缀（其余为空串） */
export function historyDayPrefix(ts: number, now = Date.now()): string {
  const key = historyDayKey(ts)
  if (key === historyDayKey(now)) return '今天'
  if (key === historyDayKey(now - 86_400_000)) return '昨天'
  return ''
}

/** 行内时间：`HH:mm` */
export function formatHistoryTime(ts: number): string {
  const d = new Date(ts)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

/** 域名（取不到就原样返回） */
export function hostOfUrl(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

/**
 * 按天分组（保持传入顺序 → 组内按时间倒序）。
 * 相邻同 key 的行归到同一组（达笔同款：按顺序扫，key 相同就并进上一组）。
 */
export function groupHistoryByDay(rows: HistoryRow[], now = Date.now()): HistoryGroup[] {
  const groups: HistoryGroup[] = []
  for (const row of rows) {
    const key = historyDayKey(row.lastVisited)
    const last = groups[groups.length - 1]
    if (last && last.key === key) {
      last.items.push(row)
      continue
    }
    groups.push({
      key,
      prefix: historyDayPrefix(row.lastVisited, now),
      date: historyDateLabel(row.lastVisited),
      items: [row]
    })
  }
  return groups
}

/** 按查询词过滤（地址或标题包含，不区分大小写） */
export function filterHistoryRows(rows: HistoryRow[], query: string): HistoryRow[] {
  const q = (query ?? '').trim().toLowerCase()
  if (!q) return rows
  return rows.filter(
    (r) => r.url.toLowerCase().includes(q) || (r.title ?? '').toLowerCase().includes(q)
  )
}

/** 高亮片段 */
export interface HighlightSegment {
  text: string
  /** 是否命中查询词 */
  hit: boolean
}

/** 把文本切成「命中 / 未命中」片段（达笔 `<mark>` 同款，渲染侧包 <mark>） */
export function splitHighlight(text: string, query: string): HighlightSegment[] {
  const src = text ?? ''
  const q = (query ?? '').trim()
  if (!src) return []
  if (!q) return [{ text: src, hit: false }]
  const lower = src.toLowerCase()
  const ql = q.toLowerCase()
  const out: HighlightSegment[] = []
  let i = 0
  while (i < src.length) {
    const at = lower.indexOf(ql, i)
    if (at < 0) {
      out.push({ text: src.slice(i), hit: false })
      break
    }
    if (at > i) out.push({ text: src.slice(i, at), hit: false })
    out.push({ text: src.slice(at, at + q.length), hit: true })
    i = at + q.length
  }
  return out
}

/** 选中集合的增删（返回新集合；不可变） */
export function toggleSelected(selected: Set<string>, url: string): Set<string> {
  const next = new Set(selected)
  if (next.has(url)) next.delete(url)
  else next.add(url)
  return next
}

/**
 * Shift 区间选中（达笔同款：点第一行 → Shift 点另一行 → 选中整段）。
 * from / to 都是行下标；from 大于 to 时自动交换。
 */
export function selectRange(
  selected: Set<string>,
  rows: HistoryRow[],
  from: number,
  to: number
): Set<string> {
  const next = new Set(selected)
  const lo = Math.min(from, to)
  const hi = Math.max(from, to)
  for (let i = lo; i <= hi && i < rows.length; i += 1) {
    const row = rows[i]
    if (row) next.add(row.url)
  }
  return next
}

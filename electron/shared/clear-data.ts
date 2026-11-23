/**
 * 「删除浏览数据」共享契约与纯函数（第一百一十八阶段 · 对齐达笔 clear-data 弹窗）。
 *
 * 探针铁证（`C:/Temp/ecclaw-verify/phase118-probe2.cjs` / `phase118-probe3.cjs`，
 * 达笔 asar 362 个 js）：
 *   - 达笔弹层 kind = `clear-data`（渲染层 chunk `browser-popover-De8vLMx_.js`），
 *     标题「删除浏览数据」，说明「将删除所选的浏览器数据。时间范围仅精确作用于浏览记录;
 *     Cookie 可选择清理范围。」；
 *   - 时间范围下拉 = `all`(时间不限) / `last-7d`(过去 7 天) / `last-4w`(过去 4 周)，
 *     渲染层默认 `all`，主进程默认 `last-hour`；
 *   - 四个勾选项：缓存的图片和文件 / Cookie 及其他网站数据 / 浏览记录 / 已保存的密码；
 *     Cookie 项在有当前站点时给 radio：所有网站(all) / 当前网站(current-site)，
 *     当前站点提示「仅清除 <host>」；
 *   - 提交动作 `window.popover.action("clear", {cache,cookies,history,timeRange,
 *     passwords,cookieScope,cookieSite})`；全不勾选时「删除数据」按钮禁用；
 *   - 执行后忙态 `aria-label="正在删除浏览数据"`，失败文案「删除失败，请重试。」。
 *
 * 本文件**只放纯函数与类型**（无 DOM / 无 electron 依赖）→ 渲染侧与主进程共用，
 * 也能在纯 node 里秒级自测。
 */

/** 时间范围档位（all = 时间不限） */
export type ClearDataTimeRange = 'all' | 'last-15min' | 'last-hour' | 'last-24h' | 'last-7d' | 'last-4w'

/** Cookie 清理范围：所有网站 / 当前网站 */
export type ClearDataCookieScope = 'all' | 'current-site'

/** 一次「删除浏览数据」的请求（渲染侧 → 主进程） */
export interface ClearDataRequest {
  /** 缓存的图片和文件 */
  cache: boolean
  /** Cookie 及其他网站数据 */
  cookies: boolean
  /** 浏览记录 */
  history: boolean
  /** 已保存的密码（ecclaw 无密码管理器 → 本轮不提供该控件，字段保留只为对齐达笔契约） */
  passwords: boolean
  /** Cookie 清理范围 */
  cookieScope: ClearDataCookieScope
  /** 当前站点 host（cookieScope=current-site 时才有意义） */
  cookieSite: string | null
  /** 浏览记录的时间范围 */
  timeRange: ClearDataTimeRange
}

/** 执行结果（主进程 → 渲染侧） */
export interface ClearDataResult {
  ok: boolean
  cleared: {
    /** 清掉缓存的 partition 数 */
    cache: number
    /** 清掉 Cookie/网站数据的 partition 数 */
    cookies: number
    /** 清掉的浏览记录条数 */
    history: number
  }
  error?: string
}

/** 时间范围下拉的档位（达笔弹窗同款三档：all / 7 天 / 4 周） */
export const CLEAR_TIME_RANGES: ReadonlyArray<{ key: ClearDataTimeRange; label: string }> = [
  { key: 'all', label: '时间不限' },
  { key: 'last-7d', label: '过去 7 天' },
  { key: 'last-4w', label: '过去 4 周' }
]

/** 各档位对应的毫秒数（达笔主进程 CLEAR_RANGE_MS 同值） */
export const CLEAR_RANGE_MS: Readonly<Record<Exclude<ClearDataTimeRange, 'all'>, number>> = {
  'last-15min': 9e5,
  'last-hour': 36e5,
  'last-24h': 864e5,
  'last-7d': 6048e5,
  'last-4w': 24192e5
}

/** 档位 → 毫秒；all 返回 null（= 不限时间） */
export function rangeToMs(key: ClearDataTimeRange): number | null {
  if (key === 'all') return null
  return CLEAR_RANGE_MS[key] ?? null
}

/** 缺省勾选状态（达笔主进程同款：缓存开 / Cookie 关 / 记录开 / 范围不限） */
export function defaultClearDataRequest(): ClearDataRequest {
  return {
    cache: true,
    cookies: false,
    history: true,
    passwords: false,
    cookieScope: 'all',
    cookieSite: null,
    timeRange: 'all'
  }
}

/** 全不勾选 → 无事可做（达笔此时「删除数据」按钮禁用） */
export function isClearDataEmpty(req: ClearDataRequest): boolean {
  return !req.cache && !req.cookies && !req.history && !req.passwords
}

/** 白名单归一（IPC 边界：外部传什么都只认合法枚举） */
export function normalizeClearDataRequest(raw: unknown): ClearDataRequest {
  const r = (raw ?? {}) as Record<string, unknown>
  const timeRange = (typeof r.timeRange === 'string' &&
  (CLEAR_TIME_RANGES.some((t) => t.key === r.timeRange) || r.timeRange in CLEAR_RANGE_MS)
    ? (r.timeRange as ClearDataTimeRange)
    : 'all')
  const cookieScope: ClearDataCookieScope = r.cookieScope === 'current-site' ? 'current-site' : 'all'
  const site = typeof r.cookieSite === 'string' ? r.cookieSite.trim().toLowerCase() : ''
  return {
    cache: r.cache === true,
    cookies: r.cookies === true,
    history: r.history === true,
    passwords: r.passwords === true,
    cookieScope,
    cookieSite: site.length > 0 ? site : null,
    timeRange
  }
}

/**
 * 浏览记录按时间范围过滤：since=null 表示全清；否则只删「落在该时间范围内的条目」。
 *
 * 达笔铁证（`asar/dist-electron/electron/main.js`）：
 *   `historySink.clearBrowsingData(timeRange==="all" ? void 0 : Date.now()-CLEAR_RANGE_MS[timeRange])`
 *   → `clearBrowsingData(since, until)` → `since==null ? clear() : removeRange(since, until)`；
 *   `removeRange(since, until=Infinity)` 的实现是 `keep(v => v.visitedAt < since || v.visitedAt > until)`
 *   → 即**删掉 [since, ∞) 这段的最近记录**（与 Chrome「过去 7 天」同款：清最近、留更早）。
 *
 * 纯函数（主进程 host-history 调用，自测直接调）。
 */
export function filterHistoryBySince<T extends { lastVisited: number }>(
  entries: T[],
  since: number | null
): { kept: T[]; removed: number } {
  if (since === null) return { kept: [], removed: entries.length }
  const kept: T[] = []
  let removed = 0
  for (const e of entries) {
    if (e.lastVisited >= since) removed += 1
    else kept.push(e)
  }
  return { kept, removed }
}

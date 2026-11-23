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

/* ------------------------------------------------------------------
 * 偏好持久化（第一百一十九阶段 · 对齐达笔 browser-clear-data-prefs.json）
 * ------------------------------------------------------------------ */

/**
 * 「删除浏览数据」的偏好（上次清理用的勾选状态 + 时间范围 + Cookie 范围）。
 *
 * 达笔铁证（`C:/Temp/ecclaw-verify/phase119-probe{,2}.cjs`）：
 *   - 落盘位置 `paths.openclawStateDir()/browser-clear-data-prefs.json`（与 browser-history.json 同级）；
 *   - `DEFAULT_CLEAR_DATA_PREFS = {cache:true, cookies:false, history:true, timeRange:"last-hour", cookieScope:"all"}`；
 *   - `VALID_RANGES = ["last-15min","last-hour","last-24h","last-7d","last-4w","all"]`、
 *     `VALID_COOKIE_SCOPES = ["all","current-site"]`；
 *   - 读：文件不存在 / JSON 坏了 / 字段不合法 → 一律回落默认（`isValidPrefs` 全字段校验）；
 *   - 写：`.tmp` + `rename` 原子替换，写失败不抛；
 *   - **只在用户点「删除数据」时落盘**（达笔 `clearBrowsingData` 开头 `clearDataPrefs.set({...})`），
 *     取消弹窗不写；
 *   - 落盘字段只有 cache / cookies / history / timeRange / cookieScope
 *     —— **不含 `passwords`，也不含 `cookieSite`**（站点每次现取）。
 */
export interface ClearDataPrefs {
  cache: boolean
  cookies: boolean
  history: boolean
  timeRange: ClearDataTimeRange
  cookieScope: ClearDataCookieScope
}

/**
 * 缺省偏好。
 *
 * 与达笔唯一差异：达笔主进程默认时间范围是 `last-hour`（界面首次渲染仍是「时间不限」），
 * ecclaw 统一用界面默认「时间不限」→ 首次打开弹窗就是界面那三档的缺省值。
 */
export const DEFAULT_CLEAR_DATA_PREFS: Readonly<ClearDataPrefs> = {
  cache: true,
  cookies: false,
  history: true,
  timeRange: 'all',
  cookieScope: 'all'
}

/** 偏好里合法的时间范围（达笔同款六档；ecclaw 界面只提供三档，其余归一回「时间不限」） */
export const CLEAR_PREFS_VALID_RANGES: ReadonlyArray<ClearDataTimeRange> = [
  'all',
  'last-15min',
  'last-hour',
  'last-24h',
  'last-7d',
  'last-4w'
]

/** 偏好里合法的 Cookie 范围 */
export const CLEAR_PREFS_VALID_COOKIE_SCOPES: ReadonlyArray<ClearDataCookieScope> = [
  'all',
  'current-site'
]

/** 全字段校验（达笔 `isValidPrefs` 同款：缺一项 / 类型不对 → 整份作废） */
export function isValidClearDataPrefs(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object') return false
  const p = raw as Record<string, unknown>
  return (
    typeof p.cache === 'boolean' &&
    typeof p.cookies === 'boolean' &&
    typeof p.history === 'boolean' &&
    typeof p.timeRange === 'string' &&
    CLEAR_PREFS_VALID_RANGES.includes(p.timeRange as ClearDataTimeRange) &&
    (p.cookieScope == null ||
      (typeof p.cookieScope === 'string' &&
        CLEAR_PREFS_VALID_COOKIE_SCOPES.includes(p.cookieScope as ClearDataCookieScope)))
  )
}

/**
 * 偏好归一：非法 → 缺省；合法 → 逐字段白名单。
 * 时间范围若落在界面不提供的档（15 分钟 / 1 小时 / 24 小时）→ 归一回「时间不限」。
 */
export function normalizeClearDataPrefs(raw: unknown): ClearDataPrefs {
  if (!isValidClearDataPrefs(raw)) return { ...DEFAULT_CLEAR_DATA_PREFS }
  const p = raw as Record<string, unknown>
  const range = p.timeRange as ClearDataTimeRange
  const uiRange = CLEAR_TIME_RANGES.some((t) => t.key === range) ? range : 'all'
  const scope = p.cookieScope as ClearDataCookieScope | null | undefined
  return {
    cache: p.cache === true,
    cookies: p.cookies === true,
    history: p.history === true,
    timeRange: uiRange,
    cookieScope: scope === 'current-site' ? 'current-site' : 'all'
  }
}

/** 请求 → 偏好（丢 passwords / cookieSite，对齐达笔 `clearDataPrefs.set` 的落盘字段） */
export function prefsFromClearDataRequest(req: ClearDataRequest): ClearDataPrefs {
  return {
    cache: req.cache === true,
    cookies: req.cookies === true,
    history: req.history === true,
    timeRange: req.timeRange,
    cookieScope: req.cookieScope === 'current-site' ? 'current-site' : 'all'
  }
}

/**
 * 偏好 → 弹窗初始状态。
 * 没有当前站点时把 Cookie 范围收回「所有网站」——否则会带着「当前网站」去清一个拿不到的站点
 * （phase118 的 fail-closed 铁律：宁可报错也不误清所有网站）。
 */
export function prefsToClearDataRequest(
  prefs: ClearDataPrefs,
  cookieSite: string | null
): ClearDataRequest {
  const site = typeof cookieSite === 'string' ? cookieSite.trim().toLowerCase() : ''
  const hasSite = site.length > 0
  const normalized = normalizeClearDataPrefs(prefs)
  return {
    cache: normalized.cache,
    cookies: normalized.cookies,
    history: normalized.history,
    passwords: false,
    cookieScope: hasSite && normalized.cookieScope === 'current-site' ? 'current-site' : 'all',
    cookieSite: hasSite ? site : null,
    timeRange: normalized.timeRange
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

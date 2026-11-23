import { session } from 'electron'
import { clearHostHistory } from './host-history'
import {
  normalizeClearDataRequest,
  rangeToMs,
  type ClearDataRequest,
  type ClearDataResult
} from '../shared/clear-data'

/**
 * 「删除浏览数据」的执行器（第一百一十八阶段 · 对齐达笔 clearBrowsingData）。
 *
 * 达笔铁证（`C:/Temp/ecclaw-verify/phase118-probe2.cjs` / `phase118-probe3.cjs`）：
 *   - cache → `ses.clearCache()`（每个 partition 各来一次）；
 *   - cookies → `ses.clearStorageData()`（达笔还额外清 vault —— ecclaw 无 vault 概念）；
 *   - history → `historySink.clearBrowsingData(since)`，since 由时间范围换算
 *     （达笔 CLEAR_RANGE_MS：15 分钟=9e5 / 1 小时=36e5 / 24 小时=864e5 / 7 天=6048e5 / 4 周=24192e5）；
 *   - passwords → 达笔有密码管理器，**ecclaw 没有** → 本轮不提供该控件，也不在此执行。
 *
 * 红线：
 *   - 只清**宿主 partition**（浏览器线），不碰宿主应用自身渲染进程的默认 session；
 *   - 任一段失败即整体报失败（达笔 BROWSER_DATA_CLEAR_INCOMPLETE 的 fail-closed 口径）；
 *   - 当前站点范围只清该 origin 的 cookie / 存储，不波及其它站点；
 *   - 勾了「当前网站」却拿不到站点（无活动页 / 活动页非 http(s)）→ 整段失败，
 *     **绝不退化成「清所有网站」**（否则一次误操作踢掉所有站点登录态）。
 */

/** 清站点数据时涉及的 storage 类型（不含 'filesystem' —— 那会误伤站点文件） */
const SITE_STORAGES = [
  'cookies',
  'localstorage',
  'indexdb',
  'serviceworkers',
  'cachestorage'
] as const

export interface ClearDataEnv {
  /** 要清理的 partition 集合（宿主 profile + 各标签页独立 partition） */
  partitions: string[]
  /** 活动标签页的 URL（用于「当前网站」范围） */
  activeUrl: string | null
}

/** 当前站点的 origin（https://host:port），拿不到就返回 null */
export function originOf(url: string | null): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    return u.origin
  } catch {
    return null
  }
}

/** host 是否属于该站点（域相等或其子域） */
function hostMatches(host: string, site: string): boolean {
  const h = host.toLowerCase()
  const s = site.toLowerCase()
  return h === s || h.endsWith(`.${s}`)
}

/** 清某个 partition 里属于该站点的 cookie（Electron 只能按 url+name 逐个删） */
async function clearCookiesOfSite(
  ses: Electron.Session,
  site: string
): Promise<void> {
  const all = await ses.cookies.get({})
  for (const c of all) {
    const domain = (c.domain ?? '').replace(/^\./, '')
    if (!hostMatches(domain, site)) continue
    // Electron 的 Cookie 类型不带 url 字段 → 用 domain + path 拼一个（Chromium 按域匹配）
    const url = `https://${domain}${c.path ?? '/'}`
    try {
      await ses.cookies.remove(url, c.name)
    } catch {
      /* 单个 cookie 删不掉不阻断整体 */
    }
  }
}

/**
 * 执行一次「删除浏览数据」。
 * 抛异常 = 整体失败（渲染侧弹「删除失败，请重试。」）。
 */
export async function clearBrowsingData(
  env: ClearDataEnv,
  raw: unknown
): Promise<ClearDataResult> {
  const req: ClearDataRequest = normalizeClearDataRequest(raw)
  const partitions = [...new Set(env.partitions.filter((p) => typeof p === 'string' && p.length > 0))]
  const cleared: ClearDataResult['cleared'] = { cache: 0, cookies: 0, history: 0 }
  const failures: string[] = []

  if (req.cache) {
    for (const p of partitions) {
      try {
        await session.fromPartition(p).clearCache()
        cleared.cache += 1
      } catch {
        failures.push(`cache:${p}`)
      }
    }
  }

  if (req.cookies) {
    const origin = originOf(env.activeUrl)
    const site = req.cookieSite
    // 「当前网站」范围拿不到站点（没活动页 / 活动页不是 http(s)）→ **绝不能退化成「清所有网站」**（fail-closed）
    if (req.cookieScope === 'current-site' && (site === null || origin === null)) {
      failures.push('cookies:site-scope-unavailable')
    } else if (req.cookieScope === 'current-site') {
      for (const p of partitions) {
        const ses = session.fromPartition(p)
        try {
          await ses.clearStorageData({ origin: origin as string, storages: [...SITE_STORAGES] })
          await clearCookiesOfSite(ses, site as string)
          cleared.cookies += 1
        } catch {
          failures.push(`cookies:${p}`)
        }
      }
    } else {
      for (const p of partitions) {
        const ses = session.fromPartition(p)
        try {
          await ses.clearStorageData()
          cleared.cookies += 1
        } catch {
          failures.push(`cookies:${p}`)
        }
      }
    }
  }

  if (req.history) {
    try {
      const since = rangeToMs(req.timeRange)
      cleared.history = clearHostHistory(since === null ? null : Date.now() - since)
    } catch {
      failures.push('history')
    }
  }

  if (failures.length > 0) {
    const err = new Error(`BROWSER_DATA_CLEAR_INCOMPLETE:${failures.join(',')}`)
    throw err
  }
  return { ok: true, cleared }
}

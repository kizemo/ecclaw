import fs from 'node:fs'
import path from 'node:path'
import { paths } from './paths'
import { filterHistoryBySince } from '../shared/clear-data'
import type { HostHistoryListItem } from '../shared/types'

/**
 * 浏览器访问历史存储（第一百零八阶段 · 对齐达笔 omnibox 联想）。
 *
 * 探针铁证（`C:/Temp/ecclaw-verify/dabi-main.js`）：
 *   达笔 HistoryStore 记 `{url,title,visitCount,typedCount,lastVisited,hasUserVisit,hasAgentVisit}`，
 *   `record(url, {source, transition})` 时 forward_back/reload 不记；
 *   `suggest(query)` 打分：prefix 命中 2000 / 包含 500，user 访问 +1000、
 *   typedCount×50、min(visitCount,20)×10、recencyBoost=max(0,500−天数×6)，
 *   「只有 agent 访问过」−3000（agent 浏览不该污染人的地址栏联想）；
 *   入池门槛：typedCount>0 或 visitCount≥4 或 72 小时内访问过。
 *
 * ecclaw 此前**没有任何访问历史存储**（`page` 事件是护栏审计线，不是检索源）→ 真实缺口。
 *
 * 落盘位置：`<openclawStateDir>/host-history.json`（与 host-session.json 同级同风格）。
 * 红线：
 *   - 只记 http/https、只记 URL + 标题（不记页面内容）；
 *   - 原子写（.tmp + rename），读坏文件 / 写失败都不抛；
 *   - URL 条数上限（LRU 淘汰最久未访问的），防无限增长。
 */

export interface HistoryEntry {
  url: string
  title: string
  visitCount: number
  /** 用户在地址栏「键入并提交」该地址的次数（达笔同款强信号） */
  typedCount: number
  /** 最近一次访问时间戳（ms） */
  lastVisited: number
  hasUserVisit: boolean
  hasAgentVisit: boolean
}

/** 联想返回的一条候选（kind 由调用方标注；分数口径与达笔一致） */
export interface HistorySuggestion {
  url: string
  title: string
  score: number
}

/** URL 条目上限：超出淘汰「最久未访问」（Map 插入序 = MRU 序，见 recordVisit） */
const MAX_URLS = 300
/** 达笔入池门槛：visitCount≥4 才靠「访问次数」入选 */
const SUGGEST_MIN_VISITS = 4
/** 达笔入池门槛：72 小时内的访问直接入选 */
const SUGGEST_RECENT_MS = 72 * 3600_000
/** 只接受 http/https（与 host-session 同口径） */
const HTTP_URL_RE = /^https?:\/\//i
const MAX_URL_LEN = 2048
const MAX_TITLE_LEN = 200

let fileOverride: string | null = null
/** 自测注入落盘路径（生产不传，走默认 openclawStateDir） */
export function setHostHistoryFile(file: string | null): void {
  fileOverride = file
  store = null
}

const historyFile = (): string => fileOverride ?? path.join(paths.openclawStateDir(), 'host-history.json')

/** url → 条目；插入序 = 最近访问序（recordVisit 先 delete 再 set 保持 MRU） */
let store: Map<string, HistoryEntry> | null = null
let persistTimer: NodeJS.Timeout | null = null

function loadStore(): Map<string, HistoryEntry> {
  if (store) return store
  store = new Map()
  try {
    const raw = fs.readFileSync(historyFile(), 'utf8')
    const parsed = JSON.parse(raw) as { version?: number; entries?: unknown[] }
    if (parsed && parsed.version === 1 && Array.isArray(parsed.entries)) {
      for (const r of parsed.entries.slice(0, MAX_URLS)) {
        const e = sanitizeEntry(r)
        if (e) store.set(e.url, e)
      }
    }
  } catch {
    /* 文件不存在 / 坏了：从空表开始，下次落盘覆盖 */
  }
  return store
}

function sanitizeEntry(raw: unknown): HistoryEntry | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const url = typeof r.url === 'string' ? r.url.trim() : ''
  if (!url || url.length > MAX_URL_LEN || !HTTP_URL_RE.test(url)) return null
  const num = (v: unknown): number =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0
  return {
    url,
    title: typeof r.title === 'string' ? r.title.slice(0, MAX_TITLE_LEN) : '',
    visitCount: Math.max(1, num(r.visitCount)),
    typedCount: num(r.typedCount),
    lastVisited: num(r.lastVisited) || Date.now(),
    hasUserVisit: r.hasUserVisit === true,
    hasAgentVisit: r.hasAgentVisit === true
  }
}

function schedulePersist(): void {
  if (persistTimer) clearTimeout(persistTimer)
  // 达笔同款 1s 防抖：一次开页连着来好几条导航事件，合并成一次写盘
  persistTimer = setTimeout(() => {
    persistTimer = null
    persistNow()
  }, 1000)
}

function persistNow(): void {
  if (!store) return
  try {
    const file = historyFile()
    fs.mkdirSync(path.dirname(file), { recursive: true })
    const payload = { version: 1, savedAt: new Date().toISOString(), entries: [...store.values()] }
    const tmp = `${file}.tmp`
    fs.writeFileSync(tmp, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    fs.renameSync(tmp, file)
  } catch {
    /* 落盘失败不抛：内存里还在，下次再写 */
  }
}

/**
 * 记一次访问（browser-host 的导航挂点调用）。
 * 只记 http/https；about:blank / 内部页自动被滤掉。
 * `typed` = 用户在地址栏键入并提交（达笔的 transition==="typed"）。
 */
export function recordVisit(
  url: string,
  opts: { title?: string; source: 'user' | 'agent'; typed?: boolean }
): void {
  const target = (url ?? '').trim()
  if (!target || target.length > MAX_URL_LEN || !HTTP_URL_RE.test(target)) return
  const table = loadStore()
  const now = Date.now()
  const prev = table.get(target)
  if (prev) table.delete(target)
  table.set(target, {
    url: target,
    title: (opts.title ?? '').trim().slice(0, MAX_TITLE_LEN) || prev?.title || '',
    visitCount: (prev?.visitCount ?? 0) + 1,
    typedCount: (prev?.typedCount ?? 0) + (opts.typed ? 1 : 0),
    lastVisited: now,
    hasUserVisit: (prev?.hasUserVisit ?? false) || opts.source === 'user',
    hasAgentVisit: (prev?.hasAgentVisit ?? false) || opts.source === 'agent'
  })
  // LRU 淘汰：插入序 = MRU 序，删最前（最久未访问）
  while (table.size > MAX_URLS) {
    const oldest = table.keys().next()
    if (oldest.done) break
    table.delete(oldest.value)
  }
  schedulePersist()
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase()
  } catch {
    return ''
  }
}

/** 达笔 matchesOmniboxQuery 口径：host 前缀 / url 前缀 / 去 scheme 前缀；包含 = url 或标题 */
function matchQuery(url: string, title: string, q: string): { prefix: boolean; sub: boolean } {
  const lowerUrl = url.toLowerCase()
  const lowerTitle = title.toLowerCase()
  const strip = lowerUrl.replace(/^https?:\/\//, '')
  return {
    prefix: hostOf(url).startsWith(q) || lowerUrl.startsWith(q) || strip.startsWith(q),
    sub: lowerUrl.includes(q) || lowerTitle.includes(q)
  }
}

/** 达笔 recencyBoost：max(0, 500 − 距上次访问天数 × 6) */
function recencyBoost(now: number, lastVisited: number): number {
  const days = (now - lastVisited) / 86_400_000
  return Math.max(0, Math.round(500 - days * 6))
}

/**
 * 按查询词联想历史记录（分数与过滤门槛全部对齐达笔）。
 * 返回按分数降序、至多 limit 条。
 */
export function suggest(query: string, limit = 8, now = Date.now()): HistorySuggestion[] {
  const q = (query ?? '').trim().toLowerCase()
  const max = Number.isFinite(limit) ? Math.max(0, Math.min(64, Math.floor(limit))) : 0
  if (!q || max === 0) return []
  const table = loadStore()
  const scored: Array<{ entry: HistoryEntry; score: number }> = []
  for (const entry of table.values()) {
    if (!(entry.typedCount > 0 || entry.visitCount >= SUGGEST_MIN_VISITS || now - entry.lastVisited < SUGGEST_RECENT_MS)) {
      continue
    }
    const { prefix, sub } = matchQuery(entry.url, entry.title, q)
    if (!prefix && !sub) continue
    let score = prefix ? 2000 : 500
    if (entry.hasUserVisit) score += 1000
    score += entry.typedCount * 50
    score += Math.min(entry.visitCount, 20) * 10
    score += recencyBoost(now, entry.lastVisited)
    if (!entry.hasUserVisit && entry.hasAgentVisit) score -= 3000
    scored.push({ entry, score })
  }
  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, max).map(({ entry, score }) => ({
    url: entry.url,
    title: entry.title,
    score
  }))
}

/** 单测/复位用：清内存表（不落盘、不删文件） */
export function resetHostHistoryForTest(): void {
  store = null
}

/**
 * 列出历史记录条目（第一百二十一阶段 · 历史记录页）。
 *
 * 达笔铁证（`browser-history-*.js` + 主进程 `history:query`）：
 *   `store.query({text, domain, before, beforeId, limit=100, includeAgent})`
 *   → `{visits, nextBefore, nextBeforeId}`，面板按访问时间倒序、搜索走 `text`。
 *
 * ecclaw 口径差异：本地存储是**按 URL 聚合**（达笔按每次访问一条 visit）→
 * 这里每 URL 一条，`lastVisited` = 最近一次访问时间；搜索按地址 / 标题包含过滤。
 */
export function listHostHistory(query = ''): HostHistoryListItem[] {
  const q = (query ?? '').trim().toLowerCase()
  const table = loadStore()
  const out: HostHistoryListItem[] = []
  for (const entry of table.values()) {
    if (q) {
      const hit =
        entry.url.toLowerCase().includes(q) || entry.title.toLowerCase().includes(q)
      if (!hit) continue
    }
    out.push({
      url: entry.url,
      title: entry.title,
      visitCount: entry.visitCount,
      lastVisited: entry.lastVisited,
      hasUserVisit: entry.hasUserVisit,
      hasAgentVisit: entry.hasAgentVisit
    })
  }
  // 最近访问的排前面；同一毫秒内用地址兜底，保证顺序稳定
  out.sort((a, b) => (b.lastVisited - a.lastVisited) || a.url.localeCompare(b.url))
  return out
}

/**
 * 删除指定地址的历史条目（第一百二十一阶段 · 历史记录页的「删除」）。
 *
 * 达笔有两条删除通道：`history:remove`（按 URL 整条删）与 `history:remove-visits`
 * （按某一次访问删）。ecclaw 的存储是按 URL 聚合的，没有「单次访问」粒度 →
 * 只提供 URL 级删除（对齐 `history:remove`）。
 *
 * 立即落盘（不等防抖）：用户的删除动作要当场生效。
 * 返回实际删掉的条数。
 */
export function removeHostHistory(urls: string[]): number {
  const list = (Array.isArray(urls) ? urls : []).filter(
    (u): u is string => typeof u === 'string' && u.trim().length > 0
  )
  if (list.length === 0) return 0
  const table = loadStore()
  let removed = 0
  for (const raw of list) {
    if (table.delete(raw.trim())) removed += 1
  }
  if (removed === 0) return 0
  // 立即落盘：先掐掉挂起的防抖定时器，再直接写
  if (persistTimer) {
    clearTimeout(persistTimer)
    persistTimer = null
  }
  persistNow()
  return removed
}

/**
 * 清浏览记录（第一百一十八阶段「删除浏览数据」用）。
 * since=null → 全清；否则只删「上次访问早于 since」的条目（时间范围口径）。
 * 立即落盘（不等防抖）—— 用户的删除动作要当场生效。
 * 返回清掉的条数。
 */
export function clearHostHistory(since: number | null = null): number {
  const table = loadStore()
  const entries = [...table.values()]
  const { kept, removed } = filterHistoryBySince(entries, since)
  if (removed === 0) return 0
  table.clear()
  for (const e of kept) table.set(e.url, e)
  // 立即落盘：先掐掉挂起的防抖定时器，再直接写
  if (persistTimer) {
    clearTimeout(persistTimer)
    persistTimer = null
  }
  persistNow()
  return removed
}

import fs from 'node:fs'
import path from 'node:path'
import { paths } from './paths'
import type { HostDownloadItem, HostDownloadState } from '../shared/types'

/**
 * 下载记录存储（第一百二十二阶段 · 对齐达笔 browser-downloads）。
 *
 * 达笔铁证（`browser-downloads-*.js` + dabi-main `will-download`）：
 *   行字段 filename / sourcePageDomain / state / totalBytes / receivedBytes /
 *   percent / bytesPerSecond / fileDeleted / cleanupPending / canResume；
 *   态集 10 个（progressing/queued/awaiting-permission/paused/interrupted/
 *   finalizing/cancelled/failed/blocked/completed）。
 *
 * ecclaw 本轮口径（砍掉项见 README §5.126）：
 *   状态只四类 `progressing / completed / cancelled / interrupted`
 *   （Electron DownloadItem 实际只有 progressing/interrupted + done 三终态）；
 *   不做暂停/继续/取消/重试（需跨导航持有活体 DownloadItem）；
 *   不做字节/秒速率、文件已删除标记、完成弹窗。
 *
 * 落盘位置：`<openclawStateDir>/host-downloads.json`（与 host-history.json 同级同风格）。
 * 红线：
 *   - 只记文件名 + 地址 + 大小 + 状态 + savePath，**不记文件内容**；
 *   - 原子写（.tmp + rename），读坏文件 / 写失败都不抛；
 *   - 条数上限 LRU 200（淘汰 startedAt 最旧）。
 */

/** 记录条数上限：超出淘汰 startedAt 最旧的一条 */
const MAX_ITEMS = 200
const MAX_FILENAME_LEN = 300
const MAX_URL_LEN = 2048
const DOWNLOAD_STATES: HostDownloadState[] = ['progressing', 'completed', 'cancelled', 'interrupted']

/** 内存记录 = 契约快照同形 */
type Rec = HostDownloadItem

let fileOverride: string | null = null
/** 自测注入落盘路径（生产不传，走默认 openclawStateDir） */
export function setHostDownloadsFile(file: string | null): void {
  fileOverride = file
  store = null
}

const downloadsFile = (): string => fileOverride ?? path.join(paths.openclawStateDir(), 'host-downloads.json')

/** id → 记录；插入序即建表序 */
let store: Map<number, Rec> | null = null
/** 新记录自增 id（开表时从盘上 max(id)+1 续号，phase3o 先例） */
let nextId = 1
let persistTimer: NodeJS.Timeout | null = null

function sanitizeEntry(raw: unknown): Rec | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const str = (v: unknown, max: number): string =>
    typeof v === 'string' ? v.slice(0, max) : ''
  const url = str(r.url, MAX_URL_LEN)
  const filename = str(r.filename, MAX_FILENAME_LEN)
  if (!filename) return null
  const num = (v: unknown): number =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0
  const state = DOWNLOAD_STATES.includes(r.state as HostDownloadState)
    ? (r.state as HostDownloadState)
    : null
  if (!state) return null
  const id = num(r.id)
  if (id <= 0) return null
  return {
    id,
    filename,
    url,
    sourcePageUrl: str(r.sourcePageUrl, MAX_URL_LEN),
    sourcePageDomain: str(r.sourcePageDomain, MAX_FILENAME_LEN),
    savePath: str(r.savePath, MAX_URL_LEN),
    state,
    totalBytes: num(r.totalBytes),
    receivedBytes: num(r.receivedBytes),
    startedAt: num(r.startedAt) || Date.now(),
    endedAt: typeof r.endedAt === 'number' && Number.isFinite(r.endedAt) && r.endedAt >= 0
      ? Math.floor(r.endedAt)
      : null
  }
}

function loadStore(): Map<number, Rec> {
  if (store) return store
  store = new Map()
  nextId = 1
  try {
    const raw = fs.readFileSync(downloadsFile(), 'utf8')
    const parsed = JSON.parse(raw) as { version?: number; entries?: unknown[] }
    if (parsed && parsed.version === 1 && Array.isArray(parsed.entries)) {
      for (const r of parsed.entries.slice(0, MAX_ITEMS)) {
        const e = sanitizeEntry(r)
        if (e) {
          store.set(e.id, e)
          if (e.id >= nextId) nextId = e.id + 1
        }
      }
    }
  } catch {
    /* 文件不存在 / 坏了：从空表开始，下次落盘覆盖 */
  }
  return store
}

function schedulePersist(): void {
  if (persistTimer) clearTimeout(persistTimer)
  // host-history 同款 1s 防抖：多条事件合并成一次写盘
  persistTimer = setTimeout(() => {
    persistTimer = null
    persistNow()
  }, 1000)
}

function persistNow(): void {
  if (!store) return
  try {
    const file = downloadsFile()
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
 * 下载目录（运行时才调 —— paths/app 在 node 自测里会炸，同 phase121 教训）。
 * ECCLAW_DOWNLOADS_DIR 用于沙箱跑批隔离；缺省走系统下载目录。
 */
export function downloadRoot(): string {
  return process.env.ECCLAW_DOWNLOADS_DIR || paths.downloadsDir()
}

/** 同名去重：`base (1).ext` 递增直到不存在（自己实现，别信 Electron） */
export function uniquePath(dir: string, filename: string): string {
  const ext = path.extname(filename)
  const base = path.basename(filename, ext)
  let candidate = path.join(dir, filename)
  let n = 1
  while (fs.existsSync(candidate)) {
    candidate = path.join(dir, `${base} (${n})${ext}`)
    n += 1
  }
  return candidate
}

/**
 * 建下载记录（browser-host 的 will-download 挂点调用）。
 * 返回快照供即时推给渲染侧。
 */
export function beginDownload(input: {
  filename: string
  url: string
  pageUrl: string
  domain: string
  savePath: string
}): Rec {
  const table = loadStore()
  const rec: Rec = {
    id: nextId++,
    filename: (input.filename ?? '').slice(0, MAX_FILENAME_LEN) || 'download',
    url: (input.url ?? '').slice(0, MAX_URL_LEN),
    sourcePageUrl: (input.pageUrl ?? '').slice(0, MAX_URL_LEN),
    sourcePageDomain: (input.domain ?? '').slice(0, MAX_FILENAME_LEN),
    savePath: input.savePath ?? '',
    state: 'progressing',
    totalBytes: 0,
    receivedBytes: 0,
    startedAt: Date.now(),
    endedAt: null
  }
  table.set(rec.id, rec)
  // LRU：超上限删 startedAt 最旧的一条
  while (table.size > MAX_ITEMS) {
    let oldestId: number | null = null
    let oldestAt = Infinity
    for (const r of table.values()) {
      if (r.startedAt < oldestAt) {
        oldestAt = r.startedAt
        oldestId = r.id
      }
    }
    if (oldestId === null) break
    table.delete(oldestId)
  }
  schedulePersist()
  return { ...rec }
}

/** 进度只写内存（updated 高频，不落盘；done / 面板动作才 persist） */
export function updateDownloadProgress(id: number, receivedBytes: number, totalBytes: number): void {
  const rec = (store ?? loadStore()).get(id)
  if (!rec) return
  rec.receivedBytes = Number.isFinite(receivedBytes) && receivedBytes >= 0 ? Math.floor(receivedBytes) : rec.receivedBytes
  rec.totalBytes = Number.isFinite(totalBytes) && totalBytes >= 0 ? Math.floor(totalBytes) : rec.totalBytes
}

/** 终态落账：endedAt + 立即落盘（掐防抖） */
export function finishDownload(id: number, state: 'completed' | 'cancelled' | 'interrupted'): Rec | null {
  const rec = (store ?? loadStore()).get(id)
  if (!rec) return null
  rec.state = state
  rec.endedAt = Date.now()
  if (persistTimer) {
    clearTimeout(persistTimer)
    persistTimer = null
  }
  persistNow()
  return { ...rec }
}

/** 当前快照（will-download 的 updated 节流推送用） */
export function snapshotDownload(id: number): Rec | null {
  const rec = (store ?? loadStore()).get(id)
  return rec ? { ...rec } : null
}

/**
 * 列出下载记录（第一百二十二阶段 · 下载内容页）。
 * startedAt 倒序；query 对 文件名 / 地址 / 来源域名 小写包含过滤（listHostHistory 同风格）。
 */
export function listHostDownloads(query = ''): Rec[] {
  const q = (query ?? '').trim().toLowerCase()
  const table = loadStore()
  const out: Rec[] = []
  for (const rec of table.values()) {
    if (q) {
      const hit =
        rec.filename.toLowerCase().includes(q) ||
        rec.url.toLowerCase().includes(q) ||
        rec.sourcePageDomain.toLowerCase().includes(q)
      if (!hit) continue
    }
    out.push({ ...rec })
  }
  out.sort((a, b) => (b.startedAt - a.startedAt) || (b.id - a.id))
  return out
}

/**
 * 删除记录（**不删文件** —— 达笔「从下载内容中移除」同款语义）。
 * 立即落盘。返回实际删掉的条数。
 */
export function removeHostDownloads(ids: number[]): number {
  const list = (Array.isArray(ids) ? ids : []).filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v)
  )
  if (list.length === 0) return 0
  const table = loadStore()
  let removed = 0
  for (const id of list) {
    if (table.delete(id)) removed += 1
  }
  if (removed === 0) return 0
  if (persistTimer) {
    clearTimeout(persistTimer)
    persistTimer = null
  }
  persistNow()
  return removed
}

/** 查记录的落盘路径（open / reveal 动作前校验 id 存在性） */
export function getHostDownloadSavePath(id: number): string | null {
  const rec = (store ?? loadStore()).get(id)
  return rec?.savePath || null
}

/** 单测/复位用：清内存表（不落盘、不删文件） */
export function resetHostDownloadsForTest(): void {
  store = null
  nextId = 1
}

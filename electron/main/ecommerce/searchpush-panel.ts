import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import { paths } from '../paths'
import { defaultEcommerceStateDir } from './creative-runner'
import type {
  EcommerceSearchPushBatch,
  EcommerceSearchPushMeta,
  EcommerceSearchPushOldGroup,
  EcommerceSearchPushOutcome,
  EcommerceSearchPushPrune,
  EcommerceSearchPushReview,
  EcommerceSearchPushState
} from '../../shared/types'

/**
 * E6e：电商工具箱 · 搜推发布/清理面板 + 支持诊断面板主进程后端。
 *
 * - 业务口径来自本地 searchpush core（E1 搬运产物，只调用 contracts.cjs / core/prune.cjs /
 *   core/review.cjs / core/support-feedback.cjs 的纯逻辑）；
 * - 不加载 runtime.cjs（E7 才新建），不碰 chrome.* / DOM，不发任何网络请求；
 * - 本文件不 import electron、不注册 ipcMain：IPC 注册在 electron/main/index.ts；
 * - 面板为离线演练：起跑批次 / 删除素材只登记本地状态与流程日志，不触达千牛或任何真站；
 * - 状态文件：<defaultEcommerceStateDir()>/searchpush/state.json（原子写：tmp + renameSync）；
 * - 导出目录：<defaultEcommerceStateDir()>/searchpush/exports/logs-<epochMs>.json；
 * - 所有业务错误以 { ok:false, code, message } 返回，不跨 IPC 抛；兜底码 SP_ERROR；
 * - 种子数据：仅在本店（shop-default）桶首次创建时注入 1 条待核对发布 + 1 条未完成旧图组，
 *   其他店铺桶为空（保证切店后列表清空；不覆盖已存在桶）。
 */
type AnyObject = Record<string, any>
type LogEntry = { ts: number; action: string; code: string; brief: string }
type PruneScan = NonNullable<EcommerceSearchPushPrune['scan']>
type PrunePending = NonNullable<EcommerceSearchPushPrune['pending']>
type StoredPrune = Omit<EcommerceSearchPushPrune, 'status'>
type Bucket = {
  batches: EcommerceSearchPushBatch[]
  reviews: EcommerceSearchPushReview[]
  oldGroups: EcommerceSearchPushOldGroup[]
  prune: StoredPrune
  logs: LogEntry[]
}
type Store = { v: 1; currentShop: string; shops: Record<string, Bucket> }
type Core = { contracts: AnyObject; prune: AnyObject; review: AnyObject; feedback: AnyObject }
type Ctx = Core & { store: Store; shop: string; bucket: Bucket; trimmed?: boolean }

const SHOP_RE = /^[A-Za-z0-9_-]{1,40}$/
const ID_RE = /^\d{3,20}$/
const TASK_ID_RE = /^[A-Za-z0-9_-]{1,40}$/
const SENSITIVE_RE = /token|cookie|session|密码|password|secret/i
const CODE_RE = /^SP_[A-Z_]+$/
const DEFAULT_SHOP = 'shop-default'
const LOG_DAYS = 7
const LOG_MAX = 1200
const MAX_POSTS_MAX = 999
const BUDGET_MAX = 1000000

const OFFLINE_BANNER =
  '离线演练模式：未接千牛浏览器自动化（E7 接入），本页写操作只登记本地状态与日志，不触达真站。'
const SCREENSHOT_NOTE =
  '脱敏截图本期未接（需 E7 页面自动化）；接入后仅任务专用千牛页面、遮盖文字与图片、30 分钟后清除'
const SOURCE_NOTICE = '业务口径来自本地 searchpush core（E1 搬运）；面板为离线演练，不访问千牛或任何真站'

const BATCH_MODES: EcommerceSearchPushMeta['batchModes'] = [
  { id: 'all', label: '全店在售' },
  { id: 'specified', label: '指定商品' }
]
const BATCH_STATUSES: EcommerceSearchPushMeta['batchStatuses'] = ['running', 'paused', 'archived']
const PRUNE_STATUSES: EcommerceSearchPushMeta['pruneStatuses'] = [
  'idle',
  'scanned',
  'await_verify',
  'confirmed',
  'await_readback',
  'cleared'
]
const REVIEW_MODES: EcommerceSearchPushMeta['reviewModes'] = [
  { id: 'original', label: '用原图重试' },
  { id: 'giveUp', label: '放弃等待' }
]
const OLD_GROUP_ACTIONS: EcommerceSearchPushMeta['oldGroupActions'] = [
  { id: 'park', label: '暂不发布' },
  { id: 'keep', label: '保留旧单另开任务' }
]
const BROWSERS: string[] = ['chrome', 'edge', 'electron']

class PanelError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'PanelError'
    this.code = code
  }
}

function fail(code: string, message: string): never {
  throw new PanelError(code, message)
}

function errorOf(err: unknown): { code: string; message: string } {
  if (err instanceof PanelError) return { code: err.code, message: err.message }
  const e = err as { code?: string; message?: string } | null
  const raw = e && typeof e.code === 'string' ? e.code : ''
  return {
    code: CODE_RE.test(raw) ? raw : 'SP_ERROR',
    message: e && e.message ? String(e.message) : String(err)
  }
}

function handled(action: string, fn: () => EcommerceSearchPushOutcome): EcommerceSearchPushOutcome {
  try {
    return fn()
  } catch (err) {
    const e = errorOf(err)
    if (action) recordFailure(action, e.code, e.message)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ 路径与 core ------------------------------ */

function searchpushDir(): string {
  return path.join(defaultEcommerceStateDir(), 'searchpush')
}
function stateFile(): string {
  return path.join(searchpushDir(), 'state.json')
}
function exportDir(): string {
  return path.join(searchpushDir(), 'exports')
}

let coreCache: Core | null = null

/** 用 createRequire 以绝对路径加载 searchpush core 纯逻辑（不加载 runtime.cjs） */
function searchpushCore(): Core {
  if (coreCache) return coreCache
  const dir = path.join(paths.bundledPackagesDir(), 'searchpush')
  const req = createRequire(path.join(dir, 'ecclaw-anchor.cjs'))
  const contracts = req(path.join(dir, 'contracts.cjs'))
  if (!(globalThis as AnyObject).QSP) (globalThis as AnyObject).QSP = contracts
  coreCache = {
    contracts,
    prune: req(path.join(dir, 'core', 'prune.cjs')),
    review: req(path.join(dir, 'core', 'review.cjs')),
    feedback: req(path.join(dir, 'core', 'support-feedback.cjs'))
  }
  return coreCache
}

/* ------------------------------ 状态读写 ------------------------------ */

function isPlainObject(value: unknown): value is AnyObject {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function numOr0(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

/** 原子写（tmp + rename），与 creative-runner 同款约定 */
function atomicWriteJson(file: string, data: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

function normalizeBatch(raw: unknown): EcommerceSearchPushBatch | null {
  if (!isPlainObject(raw) || typeof raw.id !== 'string' || !raw.id) return null
  const mode: EcommerceSearchPushBatch['mode'] = raw.mode === 'specified' ? 'specified' : 'all'
  const status: EcommerceSearchPushBatch['status'] =
    raw.status === 'paused' || raw.status === 'archived' ? raw.status : 'running'
  const progressRaw = isPlainObject(raw.progress) ? raw.progress : {}
  return {
    id: raw.id,
    mode,
    ids: Array.isArray(raw.ids) ? raw.ids.map((v: unknown) => String(v)) : [],
    images: numOr0(raw.images),
    maxPerItem: numOr0(raw.maxPerItem),
    maxPosts: typeof raw.maxPosts === 'number' && Number.isFinite(raw.maxPosts) ? raw.maxPosts : null,
    budget: typeof raw.budget === 'number' && Number.isFinite(raw.budget) ? raw.budget : null,
    status,
    progress: { done: numOr0(progressRaw.done), total: numOr0(progressRaw.total) },
    createdAt: numOr0(raw.createdAt),
    updatedAt: numOr0(raw.updatedAt)
  }
}

function normalizeReview(raw: unknown): EcommerceSearchPushReview | null {
  if (!isPlainObject(raw) || typeof raw.id !== 'string' || !raw.id) return null
  return {
    id: raw.id,
    item: typeof raw.item === 'string' && raw.item ? raw.item : null,
    kinds: Array.isArray(raw.kinds) ? raw.kinds.map((v: unknown) => String(v)) : ['any'],
    source: typeof raw.source === 'string' ? raw.source : '',
    reason: typeof raw.reason === 'string' ? raw.reason : '',
    detail: isPlainObject(raw.detail) ? raw.detail : null,
    addedAt: numOr0(raw.addedAt),
    status: raw.status === 'confirmed' ? 'confirmed' : 'open',
    readback: raw.readback ?? null,
    confirmedAt: typeof raw.confirmedAt === 'number' ? raw.confirmedAt : null,
    disposition:
      raw.disposition === 'retrying' || raw.disposition === 'abandoned' ? raw.disposition : null
  }
}

function normalizeOldGroup(raw: unknown): EcommerceSearchPushOldGroup | null {
  if (!isPlainObject(raw) || typeof raw.id !== 'string' || !raw.id) return null
  const status: EcommerceSearchPushOldGroup['status'] =
    raw.status === 'parked' || raw.status === 'kept' ? raw.status : 'pending'
  return {
    id: raw.id,
    item: typeof raw.item === 'string' ? raw.item : '',
    label: typeof raw.label === 'string' ? raw.label : '',
    status
  }
}

function normalizeScan(raw: unknown): PruneScan | null {
  if (!isPlainObject(raw)) return null
  const status: PruneScan['status'] | null =
    raw.status === 'scanned' || raw.status === 'confirmed' || raw.status === 'await_verify'
      ? raw.status
      : null
  if (!status || typeof raw.scanId !== 'string' || !raw.scanId) return null
  const listRaw = Array.isArray(raw.list) ? raw.list : []
  const list: PruneScan['list'] = listRaw
    .filter(isPlainObject)
    .filter((x) => typeof x.item === 'string' && typeof x.cid === 'string')
    .map((x) => ({
      item: String(x.item),
      cid: String(x.cid),
      title: typeof x.title === 'string' ? x.title : '',
      label: typeof x.label === 'string' ? x.label : '',
      support: typeof x.support === 'string' ? x.support : '',
      ageDays: numOr0(x.ageDays),
      reason: typeof x.reason === 'string' ? x.reason : ''
    }))
  const cRaw = isPlainObject(raw.counts) ? raw.counts : {}
  return {
    scanId: raw.scanId,
    status,
    ageDays: numOr0(raw.ageDays),
    at: numOr0(raw.at),
    expiresAt: numOr0(raw.expiresAt),
    total: numOr0(raw.total),
    unread: numOr0(raw.unread),
    list,
    counts: {
      featured: numOr0(cRaw.featured),
      nonFeatured: numOr0(cRaw.nonFeatured),
      unsure: numOr0(cRaw.unsure),
      aged: numOr0(cRaw.aged),
      toDelete: numOr0(cRaw.toDelete)
    },
    verifyBlocked: raw.verifyBlocked === true
  }
}

function normalizePending(raw: unknown): PrunePending | null {
  if (!isPlainObject(raw)) return null
  if (raw.status !== 'await_readback') return null
  if (typeof raw.pendingId !== 'string' || !raw.pendingId) return null
  if (typeof raw.cid !== 'string' || !raw.cid) return null
  return {
    pendingId: raw.pendingId,
    scanId: typeof raw.scanId === 'string' ? raw.scanId : '',
    item: typeof raw.item === 'string' ? raw.item : '',
    cid: raw.cid,
    title: typeof raw.title === 'string' ? raw.title : '',
    at: numOr0(raw.at),
    status: 'await_readback'
  }
}

function normalizeBucket(raw: unknown): Bucket {
  const b = isPlainObject(raw) ? raw : {}
  const batches = Array.isArray(b.batches)
    ? (b.batches.map(normalizeBatch).filter(Boolean) as EcommerceSearchPushBatch[])
    : []
  const reviews = Array.isArray(b.reviews)
    ? (b.reviews.map(normalizeReview).filter(Boolean) as EcommerceSearchPushReview[])
    : []
  const oldGroups = Array.isArray(b.oldGroups)
    ? (b.oldGroups.map(normalizeOldGroup).filter(Boolean) as EcommerceSearchPushOldGroup[])
    : []
  const pruneRaw = isPlainObject(b.prune) ? b.prune : {}
  const historyRaw = Array.isArray(pruneRaw.history) ? pruneRaw.history : []
  const history: EcommerceSearchPushPrune['history'] = historyRaw
    .filter(isPlainObject)
    .filter((h) => typeof h.pendingId === 'string' && typeof h.cid === 'string')
    .map((h) => ({
      pendingId: String(h.pendingId),
      cid: String(h.cid),
      item: typeof h.item === 'string' ? h.item : '',
      stillThere: h.stillThere === true,
      state: h.state === 'gone' ? 'gone' : 'still-present',
      at: numOr0(h.at)
    }))
  const prune: StoredPrune = {
    scan: normalizeScan(pruneRaw.scan),
    pending: normalizePending(pruneRaw.pending),
    history
  }
  const logs: LogEntry[] = Array.isArray(b.logs)
    ? b.logs
        .filter(isPlainObject)
        .filter((l) => typeof l.ts === 'number' && Number.isFinite(l.ts))
        .map((l) => ({
          ts: Number(l.ts),
          action: typeof l.action === 'string' ? l.action : '',
          code: typeof l.code === 'string' ? l.code : '',
          brief: typeof l.brief === 'string' ? l.brief : ''
        }))
    : []
  return { batches, reviews, oldGroups, prune, logs }
}

function normalizeStore(raw: unknown): Store {
  const base = isPlainObject(raw) ? raw : {}
  const shopsRaw = isPlainObject(base.shops) ? base.shops : {}
  const shops: Record<string, Bucket> = {}
  for (const key of Object.keys(shopsRaw)) {
    if (!SHOP_RE.test(key)) continue
    shops[key] = normalizeBucket(shopsRaw[key])
  }
  const currentShop =
    typeof base.currentShop === 'string' && SHOP_RE.test(base.currentShop.trim())
      ? base.currentShop.trim()
      : DEFAULT_SHOP
  return { v: 1, currentShop, shops }
}

function readStore(): Store {
  let raw: unknown = null
  try {
    if (fs.existsSync(stateFile())) raw = JSON.parse(fs.readFileSync(stateFile(), 'utf8'))
  } catch {
    raw = null
  }
  return normalizeStore(raw)
}

function writeStore(ctx: Ctx): void {
  atomicWriteJson(stateFile(), ctx.store)
}

function ensureShop(store: Store, shop: string, reviewCore: AnyObject): Bucket {
  if (!store.shops[shop]) {
    const bucket: Bucket = {
      batches: [],
      reviews: [],
      oldGroups: [],
      prune: { scan: null, pending: null, history: [] },
      logs: []
    }
    if (shop === DEFAULT_SHOP) {
      const entry = reviewCore.newEntry({
        id: 'rv-init-' + shop,
        item: '700001',
        source: 'submit-unknown',
        reason: '提交结果不明：需回查原帖确认是否已发布',
        detail: { page: 'post', seeded: true }
      })
      entry.disposition = null
      const normalized = normalizeReview(entry)
      if (normalized) bucket.reviews.push(normalized)
      bucket.oldGroups.push({
        id: 'og-init-' + shop,
        item: '700002',
        label: '旧单未完成图组（离线示例）',
        status: 'pending'
      })
    }
    store.shops[shop] = bucket
  }
  return store.shops[shop]
}

function openCtx(): Ctx {
  const core = searchpushCore()
  const store = readStore()
  const shop = store.currentShop
  const bucket = ensureShop(store, shop, core.review)
  // 记录「打开上下文时是否裁掉了过期/超额日志」：searchpushLoad / searchpushExportLogs 依赖它把裁剪写回盘，
  // 否则首读只在内存裁到 1200、磁盘仍是旧条数（2026-12-23 由 phase197 日志上限断言抓到的真实缺陷）。
  const trimmed = trimLogs(bucket, Date.now())
  return { ...core, store, shop, bucket, trimmed }
}

/* ------------------------------ 通用工具 ------------------------------ */

function trimLogs(bucket: Bucket, now: number): boolean {
  const cutoff = now - LOG_DAYS * 86400000
  const kept = bucket.logs.filter((l) => l.ts >= cutoff).slice(-LOG_MAX)
  const changed = kept.length !== bucket.logs.length
  bucket.logs = kept
  return changed
}

function clip(text: string, max: number): string {
  const s = String(text ?? '')
  return s.length > max ? s.slice(0, max) : s
}

function appendLog(bucket: Bucket, now: number, action: string, code: string, brief: string): void {
  bucket.logs.push({ ts: now, action, code, brief: clip(brief, 120) })
  trimLogs(bucket, now)
}

function recordFailure(action: string, code: string, message: string): void {
  try {
    const ctx = openCtx()
    appendLog(ctx.bucket, Date.now(), action, code, message)
    writeStore(ctx)
  } catch {
    /* 流程日志记录失败不影响业务错误返回 */
  }
}

function pruneStatusOf(prune: StoredPrune): EcommerceSearchPushPrune['status'] {
  if (prune.pending) return 'await_readback'
  if (prune.scan) return prune.scan.status
  return prune.history.length > 0 ? 'cleared' : 'idle'
}

function pruneView(bucket: Bucket): EcommerceSearchPushPrune {
  return {
    status: pruneStatusOf(bucket.prune),
    scan: bucket.prune.scan,
    pending: bucket.prune.pending,
    history: bucket.prune.history
  }
}

function stateOf(ctx: Ctx): EcommerceSearchPushState {
  const b = ctx.bucket
  return {
    shop: ctx.shop,
    shops: Object.keys(ctx.store.shops),
    batches: b.batches,
    reviews: b.reviews,
    oldGroups: b.oldGroups,
    prune: pruneView(b),
    logs: b.logs,
    logCount: b.logs.length
  }
}

function toInt(value: unknown): number | null {
  if (typeof value === 'number') return Number.isInteger(value) && Number.isSafeInteger(value) ? value : null
  if (typeof value === 'string') {
    const s = value.trim()
    if (!/^-?\d+$/.test(s)) return null
    const n = Number(s)
    return Number.isSafeInteger(n) ? n : null
  }
  return null
}

function makeBatchId(now: number): string {
  return 'b-' + now + '-' + Math.random().toString(36).slice(2, 5)
}

function parseIds(raw: unknown): string[] {
  const list: string[] = Array.isArray(raw)
    ? raw.map((v) => String(v ?? '').trim())
    : typeof raw === 'string'
      ? raw.split(/[\s,;，；]+/).map((s) => s.trim())
      : []
  const seen = new Set<string>()
  const out: string[] = []
  for (const id of list) {
    if (!id || seen.has(id)) continue
    seen.add(id)
    out.push(id)
  }
  return out
}

/* ------------------------------ 16 个面板导出 ------------------------------ */

export function searchpushMeta(): EcommerceSearchPushOutcome {
  const action = ''
  return handled(action, () => {
    const core = searchpushCore()
    const c = core.contracts
    const p = core.prune
    const meta: EcommerceSearchPushMeta = {
      version: String(c.VERSION ?? ''),
      offline: true,
      banner: OFFLINE_BANNER,
      batchModes: BATCH_MODES,
      limits: {
        imagesMin: Number(c.MIN_IMAGES),
        imagesMax: Number(c.MAX_IMAGES),
        maxPerItemMax: Number(c.MAX_POSTS_PER_ITEM),
        maxPostsMax: MAX_POSTS_MAX,
        budgetMax: BUDGET_MAX,
        ageMinDays: 1,
        ageMaxDays: Number(p.AGE_MAX_DAYS),
        logDays: LOG_DAYS,
        logMax: LOG_MAX,
        previewTtlMs: Number(p.LIST_VALID_MS),
        folderListMax: Number(p.FOLDER_LIST_MAX)
      },
      batchStatuses: BATCH_STATUSES,
      pruneStatuses: PRUNE_STATUSES,
      reviewModes: REVIEW_MODES,
      oldGroupActions: OLD_GROUP_ACTIONS,
      browsers: BROWSERS,
      screenshotNote: SCREENSHOT_NOTE,
      sourceNotice: SOURCE_NOTICE,
      dirs: { stateFile: stateFile(), exportDir: exportDir() }
    }
    return { ok: true, meta }
  })
}

export function searchpushLoad(): EcommerceSearchPushOutcome {
  return handled('', () => {
    const ctx = openCtx()
    const now = Date.now()
    const changed = ctx.trimmed === true || trimLogs(ctx.bucket, now)
    if (changed) writeStore(ctx)
    return { ok: true, state: stateOf(ctx) }
  })
}

export function searchpushSwitchShop(shopRef: string): EcommerceSearchPushOutcome {
  return handled('switch-shop', () => {
    const ctx = openCtx()
    const shop = String(shopRef ?? '').trim()
    if (!SHOP_RE.test(shop)) {
      fail('SP_SHOP_INVALID', '店铺标识不合法：仅允许字母、数字、下划线和连字符（1–40 位）')
    }
    const now = Date.now()
    ctx.store.currentShop = shop
    ctx.shop = shop
    ctx.bucket = ensureShop(ctx.store, shop, ctx.review)
    appendLog(ctx.bucket, now, 'switch-shop', 'OK', '切换店铺：' + shop)
    writeStore(ctx)
    return { ok: true, state: stateOf(ctx) }
  })
}

export function searchpushSaveBatch(input: Record<string, any>): EcommerceSearchPushOutcome {
  return handled('save-batch', () => {
    const src = isPlainObject(input) ? input : {}
    const ctx = openCtx()
    const now = Date.now()
    const mode = src.mode === 'all' || src.mode === 'specified' ? src.mode : null
    if (!mode) fail('SP_BATCH_INVALID', '批次模式不合法：仅支持全店在售（all）或指定商品（specified）')
    const ids = mode === 'specified' ? parseIds(src.ids) : []
    if (mode === 'specified') {
      if (ids.length === 0) fail('SP_BATCH_IDS_REQUIRED', '指定商品模式必须填写至少一个商品 ID')
      for (const id of ids) {
        if (!ID_RE.test(id)) fail('SP_BATCH_IDS_INVALID', '商品 ID 不合法（仅允许 3–20 位数字）：' + id)
      }
    }
    const images = toInt(src.images)
    const imagesMin = Number(ctx.contracts.MIN_IMAGES)
    const imagesMax = Number(ctx.contracts.MAX_IMAGES)
    if (images === null || images < imagesMin || images > imagesMax) {
      fail('SP_BATCH_INVALID', `每条图文图片数不合法：需为 ${imagesMin}–${imagesMax} 的整数`)
    }
    const maxPerItem = toInt(src.maxPerItem)
    const maxPerItemMax = Number(ctx.contracts.MAX_POSTS_PER_ITEM)
    if (maxPerItem === null || maxPerItem < 1 || maxPerItem > maxPerItemMax) {
      fail('SP_BATCH_INVALID', `每商品最多补条数不合法：需为 1–${maxPerItemMax} 的整数`)
    }
    let maxPosts: number | null = null
    if (src.maxPosts !== undefined && src.maxPosts !== null && src.maxPosts !== '') {
      maxPosts = toInt(src.maxPosts)
      if (maxPosts === null || maxPosts < 1 || maxPosts > MAX_POSTS_MAX) {
        fail('SP_BATCH_INVALID', `本次最多发不合法：留空或填写 1–${MAX_POSTS_MAX} 的整数`)
      }
    }
    let budget: number | null = null
    if (src.budget !== undefined && src.budget !== null && src.budget !== '') {
      budget = toInt(src.budget)
      if (budget === null || budget < 1 || budget > BUDGET_MAX) {
        fail('SP_BATCH_INVALID', `本批预算/调用上限不合法：留空或填写 1–${BUDGET_MAX} 的整数`)
      }
    }
    const total = maxPosts !== null ? maxPosts : mode === 'specified' ? ids.length * maxPerItem : 0
    const batch: EcommerceSearchPushBatch = {
      id: makeBatchId(now),
      mode,
      ids,
      images,
      maxPerItem,
      maxPosts,
      budget,
      status: 'running',
      progress: { done: 0, total },
      createdAt: now,
      updatedAt: now
    }
    ctx.bucket.batches.push(batch)
    appendLog(
      ctx.bucket,
      now,
      'save-batch',
      'OK',
      `mode=${mode} images=${images} maxPerItem=${maxPerItem} total=${total}`
    )
    writeStore(ctx)
    return { ok: true, batch, state: stateOf(ctx) }
  })
}

export function searchpushBatchPlan(batchId: string): EcommerceSearchPushOutcome {
  return handled('', () => {
    const ctx = openCtx()
    const batch = ctx.bucket.batches.find((b) => b.id === String(batchId ?? ''))
    if (!batch) fail('SP_BATCH_STATE', '批次不存在：' + String(batchId ?? ''))
    let lines: string[]
    if (batch.mode === 'specified') {
      const seen = new Set<string>()
      const ordered: string[] = []
      for (const id of batch.ids) {
        if (!seen.has(id)) {
          seen.add(id)
          ordered.push(id)
        }
      }
      lines = ordered.map((id) => `item:${id} ×${batch.maxPerItem}`)
      lines.push(`total=${ordered.length}`)
    } else {
      lines = [
        '全店在售：范围在执行时由平台枚举，离线只给占位顺序（全店）',
        `item:（全店） ×${batch.maxPerItem}`,
        'total=0'
      ]
    }
    return { ok: true, plan: { batchId: batch.id, lines }, state: stateOf(ctx) }
  })
}

export function searchpushBatchControl(batchId: string, action: string): EcommerceSearchPushOutcome {
  return handled('batch-control', () => {
    const ctx = openCtx()
    const now = Date.now()
    const batch = ctx.bucket.batches.find((b) => b.id === String(batchId ?? ''))
    if (!batch) fail('SP_BATCH_STATE', '批次不存在：' + String(batchId ?? ''))
    let nextStatus: EcommerceSearchPushBatch['status']
    let logAction: string
    if (action === 'pause') {
      if (batch.status !== 'running') fail('SP_BATCH_STATE', '只有进行中的批次可以暂停')
      nextStatus = 'paused'
      logAction = 'batch-pause'
    } else if (action === 'resume') {
      if (batch.status !== 'paused') fail('SP_BATCH_STATE', '只有已暂停的批次可以继续（已归档不可恢复）')
      nextStatus = 'running'
      logAction = 'batch-resume'
    } else if (action === 'archive') {
      if (batch.status !== 'running' && batch.status !== 'paused') {
        fail('SP_BATCH_STATE', '只有进行中或已暂停的批次可以归档')
      }
      nextStatus = 'archived'
      logAction = 'batch-archive'
    } else {
      fail('SP_BATCH_STATE', '不支持的批次操作：' + String(action ?? ''))
    }
    batch.status = nextStatus
    batch.updatedAt = now
    appendLog(ctx.bucket, now, logAction, 'OK', `batch=${batch.id} status=${nextStatus}`)
    writeStore(ctx)
    return { ok: true, batch, state: stateOf(ctx) }
  })
}

export function searchpushRemoveBatch(batchId: string): EcommerceSearchPushOutcome {
  return handled('remove-batch', () => {
    const ctx = openCtx()
    const now = Date.now()
    const idx = ctx.bucket.batches.findIndex((b) => b.id === String(batchId ?? ''))
    if (idx < 0) fail('SP_BATCH_STATE', '批次不存在：' + String(batchId ?? ''))
    const batch = ctx.bucket.batches[idx]
    if (batch.status !== 'archived') fail('SP_BATCH_STATE', '只有已归档的批次可以删除')
    ctx.bucket.batches.splice(idx, 1)
    appendLog(ctx.bucket, now, 'remove-batch', 'OK', `batch=${batch.id}`)
    writeStore(ctx)
    return { ok: true, state: stateOf(ctx) }
  })
}

export function searchpushResolveReview(input: Record<string, any>): EcommerceSearchPushOutcome {
  return handled('resolve-review', () => {
    const src = isPlainObject(input) ? input : {}
    const ctx = openCtx()
    const now = Date.now()
    if (src.riskAck !== true) {
      fail('SP_RISK_NOT_ACKED', '请先勾选风险提示：两种处理都可能重复发布；重新生图另扣费')
    }
    const mode = src.mode === 'original' || src.mode === 'giveUp' ? src.mode : null
    if (!mode) fail('SP_ERROR', '待核对处理方式不合法：仅支持 original 或 giveUp')
    const entry = ctx.bucket.reviews.find(
      (r) => r.id === String(src.id ?? '') && r.status === 'open' && !r.disposition
    )
    if (!entry) fail('SP_REVIEW_NOT_FOUND', '待核对条目不存在或已处置')
    if (mode === 'giveUp') {
      entry.disposition = 'abandoned'
      appendLog(ctx.bucket, now, 'review-giveUp', 'OK', `review=${entry.id} disposition=abandoned`)
    } else {
      entry.disposition = 'retrying'
      const created = ctx.review.newEntry({
        id: `retry-${now}-${entry.id}`,
        item: entry.item,
        source: 'retry-original',
        reason: '用原图重试（离线登记）',
        detail: { retryOf: entry.id }
      })
      created.disposition = null
      const normalized = normalizeReview(created)
      if (normalized) {
        const added = ctx.review.addEntries(ctx.bucket.reviews, [normalized])
        if (Array.isArray(added && added.list)) {
          ctx.bucket.reviews = added.list.map(normalizeReview).filter(Boolean) as EcommerceSearchPushReview[]
        }
      }
      appendLog(ctx.bucket, now, 'review-original', 'OK', `review=${entry.id} disposition=retrying`)
    }
    writeStore(ctx)
    return { ok: true, state: stateOf(ctx) }
  })
}

export function searchpushOldGroupAction(input: Record<string, any>): EcommerceSearchPushOutcome {
  return handled('oldgroup-action', () => {
    const src = isPlainObject(input) ? input : {}
    const ctx = openCtx()
    const now = Date.now()
    const group = ctx.bucket.oldGroups.find(
      (g) => g.id === String(src.id ?? '') && g.status === 'pending'
    )
    if (!group) fail('SP_OLDGROUP_STATE', '旧图组不存在或已处置')
    const action = src.action === 'park' || src.action === 'keep' ? src.action : null
    if (!action) fail('SP_OLDGROUP_STATE', '旧图组处理方式不合法：仅支持 park 或 keep')
    if (action === 'park') {
      group.status = 'parked'
      appendLog(ctx.bucket, now, 'oldgroup-park', 'OK', `group=${group.id} status=parked`)
    } else {
      group.status = 'kept'
      const draft: EcommerceSearchPushBatch = {
        id: makeBatchId(now),
        mode: 'specified',
        ids: [group.item],
        images: Number(ctx.contracts.MIN_IMAGES),
        maxPerItem: 1,
        maxPosts: null,
        budget: null,
        status: 'running',
        progress: { done: 0, total: 0 },
        createdAt: now,
        updatedAt: now
      }
      ctx.bucket.batches.push(draft)
      appendLog(
        ctx.bucket,
        now,
        'oldgroup-keep',
        'OK',
        `group=${group.id} status=kept batch=${draft.id}`
      )
    }
    writeStore(ctx)
    return { ok: true, state: stateOf(ctx) }
  })
}

export function searchpushPruneScan(input: Record<string, any>): EcommerceSearchPushOutcome {
  return handled('prune-scan', () => {
    const src = isPlainObject(input) ? input : {}
    const ctx = openCtx()
    const now = Date.now()
    const ageLimit = ctx.prune.cleanAgeDays(src.ageDays)
    if (ageLimit === 0) fail('SP_PRUNE_AGE_INVALID', '清理龄期不合法：需为 1–365 天的整数')
    const materials = src.materials
    if (!Array.isArray(materials)) {
      fail('SP_PRUNE_MATERIALS_INVALID', '素材清单必须是 JSON 数组')
    }
    for (const m of materials) {
      if (!isPlainObject(m)) fail('SP_PRUNE_MATERIALS_INVALID', '素材清单数组中含有非对象项')
      if (typeof m.item !== 'string' || !m.item.trim()) {
        fail('SP_PRUNE_MATERIALS_INVALID', '素材项缺少商品 ID（item）')
      }
      if (typeof m.cid !== 'string' || !m.cid.trim()) {
        fail('SP_PRUNE_MATERIALS_INVALID', '素材项缺少内容 ID（cid）')
      }
    }
    if (ctx.bucket.prune.pending) {
      fail('SP_PRUNE_STATE', '存在待回查素材：核对之前不会再删任何素材，请先回报回查结果')
    }
    const pruneRules = ctx.contracts.PRUNE || {}
    const labelOf = (text: string): string =>
      typeof pruneRules.label === 'function' ? String(pruneRules.label(text) ?? '') : ''
    const supportOf = (text: string): string =>
      typeof pruneRules.support === 'function' ? String(pruneRules.support(text) ?? '') : ''
    const counts: PruneScan['counts'] = {
      featured: 0,
      nonFeatured: 0,
      unsure: 0,
      aged: 0,
      toDelete: 0
    }
    const list: PruneScan['list'] = []
    let unread = 0
    let labelCount = 0
    for (const m of materials) {
      const item = String(m.item).trim()
      const cid = String(m.cid).trim()
      const title = typeof m.title === 'string' ? m.title : ''
      // core 的 label/support 是「逐条标签文案」语义（^…$ 锚定），必须逐个 text 判定后取首个非空值；
      // 曾把 texts 拼成一整串再调用，导致多标签素材（如 ['非精选','已完成流量扶持']）正则以 ^…$ 全串失配。
      // 见 ec-6e-design.md §3.4 规则 1（2026-12-23 回改）。
      const tagTexts: string[] = Array.isArray(m.texts) ? m.texts.filter((t: unknown): t is string => typeof t === 'string') : []
      let label = ''
      let support = ''
      for (const t of tagTexts) {
        if (!label) label = labelOf(t)
        if (!support) support = supportOf(t)
        if (label && support) break
      }
      if (label) labelCount++
      if (label === 'yes') counts.featured++
      else if (label === 'no') counts.nonFeatured++
      else if (label === 'unsure') counts.unsure++
      const publishedAt = m.publishedAt
      if (
        typeof publishedAt !== 'number' ||
        !Number.isInteger(publishedAt) ||
        publishedAt <= 0
      ) {
        unread++
        continue
      }
      const age = Math.floor((now - publishedAt) / 86400000)
      if (age >= ageLimit) counts.aged++
      if (age < ageLimit) continue
      const reasons: string[] = []
      if (label === 'no') reasons.push('非精选')
      if (support === 'ended') reasons.push('已完成流量扶持')
      if (reasons.length === 0) continue
      list.push({
        item,
        cid,
        title,
        label,
        support,
        ageDays: age,
        reason: reasons.join('、')
      })
    }
    const allLabelsEmpty = materials.length > 0 && labelCount === 0
    const verifyBlocked =
      src.verifyBlocked === true || src.verifyBlocked === 1 || src.verifyBlocked === '1' || src.verifyBlocked === 'true'
    const blocked = verifyBlocked || allLabelsEmpty
    const status: PruneScan['status'] = blocked ? 'await_verify' : 'scanned'
    if (blocked) {
      list.length = 0
      counts.toDelete = 0
    } else {
      counts.toDelete = list.length
    }
    const scan: PruneScan = {
      scanId: 'scan-' + now,
      status,
      ageDays: ageLimit,
      at: now,
      expiresAt: now + Number(ctx.prune.LIST_VALID_MS),
      total: materials.length,
      unread,
      list,
      counts,
      verifyBlocked
    }
    ctx.bucket.prune.scan = scan
    appendLog(
      ctx.bucket,
      now,
      'prune-scan',
      'OK',
      `status=${status} ageDays=${ageLimit} total=${materials.length} toDelete=${list.length} unread=${unread}`
    )
    writeStore(ctx)
    return { ok: true, prune: pruneView(ctx.bucket), state: stateOf(ctx) }
  })
}

export function searchpushPruneConfirm(input: Record<string, any>): EcommerceSearchPushOutcome {
  return handled('prune-confirm', () => {
    const src = isPlainObject(input) ? input : {}
    const ctx = openCtx()
    const now = Date.now()
    const scan = ctx.bucket.prune.scan
    if (!scan || scan.status !== 'scanned' || now > scan.expiresAt) {
      fail('SP_PRUNE_STATE', '清理状态机不允许确认：请先完成一次有效的只读扫描')
    }
    if (ctx.bucket.prune.pending) {
      fail('SP_PRUNE_STATE', '存在待回查素材：请先回报回查结果')
    }
    if (!ctx.prune.confirmOk({ list: scan.list }, src.count)) {
      fail(
        'SP_CONFIRM_MISMATCH',
        `核对条数不一致：清单共 ${scan.list.length} 条，你填的是 ${String(src.count ?? '').trim() || '空'}`
      )
    }
    scan.status = 'confirmed'
    appendLog(ctx.bucket, now, 'prune-confirm', 'OK', `count=${scan.list.length} scan=${scan.scanId}`)
    writeStore(ctx)
    return { ok: true, prune: pruneView(ctx.bucket), state: stateOf(ctx) }
  })
}

export function searchpushPruneDelete(input: Record<string, any>): EcommerceSearchPushOutcome {
  return handled('prune-delete', () => {
    const src = isPlainObject(input) ? input : {}
    const ctx = openCtx()
    const now = Date.now()
    if (src.ackIrreversible !== true) {
      fail('SP_IRREVERSIBLE_NOT_ACKED', '删除不可撤回：请先勾选二次确认')
    }
    if (ctx.bucket.prune.pending) {
      fail('SP_PRUNE_AWAIT_READBACK', '存在待回查素材：核对之前不会再删任何素材，请先回报回查结果')
    }
    const scan = ctx.bucket.prune.scan
    if (!scan || scan.status !== 'confirmed' || now > scan.expiresAt) {
      fail('SP_PRUNE_STATE', '清理状态机不允许删除：请先扫描并确认清单')
    }
    const first = scan.list[0]
    if (!first) fail('SP_PRUNE_STATE', '清单为空：没有可删除的素材')
    const pending: PrunePending = {
      pendingId: 'pd-' + now,
      scanId: scan.scanId,
      item: first.item,
      cid: first.cid,
      title: first.title,
      at: now,
      status: 'await_readback'
    }
    ctx.bucket.prune.pending = pending
    ctx.bucket.prune.scan = null
    appendLog(ctx.bucket, now, 'prune-delete', 'OK', `cid=${first.cid} item=${first.item}`)
    writeStore(ctx)
    return { ok: true, prune: pruneView(ctx.bucket), state: stateOf(ctx) }
  })
}

export function searchpushPruneReadback(input: Record<string, any>): EcommerceSearchPushOutcome {
  return handled('prune-readback', () => {
    const src = isPlainObject(input) ? input : {}
    const ctx = openCtx()
    const now = Date.now()
    const pending = ctx.bucket.prune.pending
    if (!pending || typeof src.stillThere !== 'boolean') {
      fail('SP_PRUNE_STATE', '当前没有待回查素材，或回查结果不是布尔值')
    }
    const stillThere = src.stillThere
    const readback: NonNullable<EcommerceSearchPushOutcome['readback']> = stillThere
      ? { state: 'still-present', action: 'retain', note: '素材仍在：删除未生效，请人工核对后再处理' }
      : { state: 'gone', action: 'removed', note: '该内容 ID 已不在素材行中：删除已生效' }
    ctx.bucket.prune.history.push({
      pendingId: pending.pendingId,
      cid: pending.cid,
      item: pending.item,
      stillThere,
      state: readback.state,
      at: now
    })
    ctx.bucket.prune.pending = null
    appendLog(
      ctx.bucket,
      now,
      'prune-readback',
      'OK',
      `state=${readback.state} action=${readback.action} cid=${pending.cid}`
    )
    writeStore(ctx)
    return { ok: true, prune: pruneView(ctx.bucket), readback, state: stateOf(ctx) }
  })
}

export function searchpushDiagnose(input: Record<string, any>): EcommerceSearchPushOutcome {
  return handled('', () => {
    const src = isPlainObject(input) ? input : {}
    const core = searchpushCore()
    const rawTask = String(src.taskId ?? '').trim()
    const taskId = TASK_ID_RE.test(rawTask) && !SENSITIVE_RE.test(rawTask) ? rawTask : ''
    const normalizedCode = core.feedback.feedbackCode(String(src.errorCode ?? '').trim())
    const errorCode = normalizedCode ? String(normalizedCode) : 'UNRECOGNIZED'
    const version = String(core.contracts.VERSION ?? '')
    const system = `${os.platform()} ${os.release()}`
    const rawBrowser = String(src.browser ?? '').trim().toLowerCase()
    const browser = BROWSERS.includes(rawBrowser) ? rawBrowser : 'electron'
    const rawControls = Number(src.controls)
    const controls =
      Number.isFinite(rawControls) && Number.isInteger(rawControls) && rawControls >= 0
        ? rawControls
        : 0
    const rawReadback = String(src.readback ?? '').trim()
    const readback = SENSITIVE_RE.test(rawReadback)
      ? '[已脱敏]'
      : clip(rawReadback, 60)
    const brief: Record<string, any> = {
      taskId,
      errorCode,
      version,
      system,
      browser,
      controls,
      readback
    }
    const text = [
      `taskId: ${brief.taskId}`,
      `errorCode: ${brief.errorCode}`,
      `version: ${brief.version}`,
      `system: ${brief.system}`,
      `browser: ${brief.browser}`,
      `controls: ${brief.controls}`,
      `readback: ${brief.readback}`
    ].join('\n')
    const supportErrors = core.feedback.SUPPORT_ERRORS || {}
    const message =
      typeof supportErrors[errorCode] === 'string' && supportErrors[errorCode]
        ? supportErrors[errorCode]
        : '已生成脱敏简报'
    return { ok: true, brief, text, message }
  })
}

export function searchpushExportLogs(): EcommerceSearchPushOutcome {
  return handled('', () => {
    const ctx = openCtx()
    const now = Date.now()
    const changed = ctx.trimmed === true || trimLogs(ctx.bucket, now)
    if (changed) writeStore(ctx)
    const file = path.join(exportDir(), `logs-${now}.json`)
    const payload = {
      exportedAt: now,
      version: String(ctx.contracts.VERSION ?? ''),
      shop: ctx.shop,
      logDays: LOG_DAYS,
      logMax: LOG_MAX,
      count: ctx.bucket.logs.length,
      logs: ctx.bucket.logs
    }
    atomicWriteJson(file, payload)
    return { ok: true, file, count: ctx.bucket.logs.length, state: stateOf(ctx) }
  })
}

export function searchpushClearHistory(): EcommerceSearchPushOutcome {
  return handled('clear-history', () => {
    const ctx = openCtx()
    ctx.bucket.batches = []
    ctx.bucket.logs = []
    writeStore(ctx)
    return {
      ok: true,
      state: stateOf(ctx),
      message: '已清除本店历史任务记录（保留待核对发布与待回查条目）'
    }
  })
}

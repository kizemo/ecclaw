import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { paths } from '../paths'
import { ecommerceResourcesDir } from './model-client'
import { buildCsvContent, buildXlsxBytes } from '../platform-actions'
import type {
  EcommerceCollectCreateInput,
  EcommerceCollectDateInfo,
  EcommerceCollectDerivedCreateInput,
  EcommerceCollectDerivedPlanInput,
  EcommerceCollectDerivedPlanOutcome,
  EcommerceCollectDiagnoseOutcome,
  EcommerceCollectExportOutcome,
  EcommerceCollectJob,
  EcommerceCollectJobList,
  EcommerceCollectJobOutcome,
  EcommerceCollectPageInput,
  EcommerceCollectPageOutcome,
  EcommerceCollectPlanOutcome,
  EcommerceCollectorKindInfo,
  EcommerceCollectorMeta
} from '../../shared/types'

/**
 * E6a：电商工具箱 · 数据采集面板主进程落地层。
 *
 * - 纯逻辑在 resources/ecommerce/core/collector.cjs（解析 / 页面状态 / 诊断 / 会话状态机 / 日期 / 导出请求）；
 * - 本文件只负责：采集任务落盘（<state>/ecommerce/collect-jobs/<id>.json，原子写）、
 *   导出落盘（<state>/ecommerce/exports/，CSV = UTF-8 BOM + CRLF，XLSX = platform-actions buildXlsxBytes）、
 *   把 core 函数串成面板需要的 13 个动作（返回 outcome 对象，不抛业务错）；
 * - 不接 IPC（在 electron/main/index.ts 注册），不注册 MCP 工具，不发起真实站点访问。
 */

type Job = Record<string, any>

export interface CollectorRunnerOptions {
  jobsDir?: string
  exportsDir?: string
  ecommerceDir?: string
  now?: string | (() => string)
  runAction?: (capability: string, payloadJson: string, url?: string) => Promise<any>
}

const KIND_META: Record<string, { label: string; capability: string }> = {
  'sycm-keywords': { label: '生意参谋关键词', capability: 'taobao.sycm.collectKeywords' },
  'sycm-market-rank': { label: '市场排行', capability: 'taobao.sycm.collectMarketRank' },
  'sales-top': { label: '淘宝销量Top', capability: 'taobao.search.collectSalesTop' }
}

const DERIVED_MAX_PAGES_PER_WORD = 50
const DERIVED_WORD_MAX_LEN = 64

const STOP_TO_DIAG: Record<string, string> = {
  login_required: 'login_required',
  verification_required: 'verification_required',
  no_data: 'no_data',
  not_loaded: 'not_loaded',
  max_pages: 'max_pages',
  manual_stop: 'manual_stop',
  invalid_payload: 'invalid_payload',
  empty_result: 'empty_result'
}

const CODE_TO_KIND: Record<string, string> = {
  LOGIN_REQUIRED: 'login_required',
  VERIFICATION_REQUIRED: 'verification_required',
  NO_DATA: 'no_data',
  PAGE_NOT_LOADED: 'not_loaded',
  NO_BROWSER: 'no_browser',
  MAX_PAGES: 'max_pages',
  MAX_PAGES_REACHED: 'max_pages',
  MANUAL_STOP: 'manual_stop',
  INVALID_PAYLOAD: 'invalid_payload',
  EMPTY_RESULT: 'empty_result'
}

const coreCache = new Map<string, Record<string, any>>()

export function loadCollectorCore(ecommerceDir?: string): Record<string, any> {
  const dir = path.resolve(ecommerceDir ?? ecommerceResourcesDir())
  const cached = coreCache.get(dir)
  if (cached) return cached
  const req = createRequire(path.join(dir, 'ecclaw-anchor.cjs'))
  const core = req(path.join(dir, 'core', 'collector.cjs')) as Record<string, any>
  coreCache.set(dir, core)
  return core
}

export function defaultCollectJobsDir(): string {
  return path.join(paths.openclawStateDir(), 'ecommerce', 'collect-jobs')
}
export function defaultCollectExportsDir(): string {
  return path.join(paths.openclawStateDir(), 'ecommerce', 'exports')
}

function jobsDirOf(options: CollectorRunnerOptions): string {
  return path.resolve(options.jobsDir ?? defaultCollectJobsDir())
}
function exportsDirOf(options: CollectorRunnerOptions): string {
  return path.resolve(options.exportsDir ?? defaultCollectExportsDir())
}
function nowOf(options: CollectorRunnerOptions): string {
  if (typeof options.now === 'function') return options.now()
  if (typeof options.now === 'string') return options.now
  return new Date().toISOString()
}
const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/
function jobFile(options: CollectorRunnerOptions, id: string): string {
  return path.join(jobsDirOf(options), `${id}.json`)
}
function atomicWriteJson(file: string, data: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}
function readJson(file: string): Job {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as Job
}
function loadRaw(options: CollectorRunnerOptions, jobId: string): Job | null {
  const id = String(jobId ?? '')
  if (!SAFE_ID.test(id)) return null
  const file = jobFile(options, id)
  if (!fs.existsSync(file)) return null
  try {
    return readJson(file)
  } catch {
    return null
  }
}
function notFound(jobId: string): EcommerceCollectJobOutcome {
  return { ok: false, code: 'JOB_NOT_FOUND', message: `采集任务不存在：${jobId || '（空）'}` }
}

function viewJob(raw: Job, core: Record<string, any>): EcommerceCollectJob {
  const session = raw.session && typeof raw.session === 'object' ? raw.session : core.createCollectSession(raw.options || {})
  const baseCols: string[] = Array.isArray(core.columnsFor(raw.kind)) ? [...core.columnsFor(raw.kind)] : []
  const columns = raw.mode === 'derived' ? [...baseCols, '衍生词'] : baseCols
  const meta = KIND_META[String(raw.kind)] || { label: String(raw.kind || ''), capability: '' }
  const opts = session.options || raw.options || core.normalizeCollectOptions({})
  return {
    id: String(raw.id || ''),
    mode: raw.mode === 'derived' ? 'derived' : 'single',
    kind: raw.kind,
    kindLabel: raw.kindLabel || meta.label,
    capability: raw.capability || meta.capability,
    date: raw.date || { type: null, unchanged: false, label: '', start: null, end: null },
    options: {
      source: String(opts.source || 'auto'),
      minIntervalMs: Number(opts.minIntervalMs) || 0,
      maxIntervalMs: Number(opts.maxIntervalMs) || 0,
      maxPages: Number(opts.maxPages) || 0
    },
    columns,
    rows: Array.isArray(session.rows) ? session.rows : [],
    status: session.status === 'stopped' ? 'stopped' : 'running',
    stopReason: session.stopReason || null,
    page: Number(session.page) || 0,
    pagesDone: Number(session.pagesDone) || 0,
    maxPages: Number(session.maxPages) || 0,
    nextDelayMs: session.nextDelayMs === undefined ? null : session.nextDelayMs,
    totalFilteredOut: Number(session.totalFilteredOut) || 0,
    diagnostics: Array.isArray(session.diagnostics) ? session.diagnostics : [],
    derived: raw.derived || null,
    lastResult: raw.lastResult || null,
    createdAt: String(raw.createdAt || ''),
    updatedAt: String(raw.updatedAt || '')
  }
}

function saveRaw(options: CollectorRunnerOptions, raw: Job, session: Job, core: Record<string, any>): EcommerceCollectJob {
  raw.session = core.serializeSession(session)
  raw.options = (raw.session && raw.session.options) || raw.options
  raw.updatedAt = nowOf(options)
  atomicWriteJson(jobFile(options, String(raw.id)), raw)
  return viewJob(raw, core)
}

function buildDateInput(input: Job): unknown {
  if (!input || typeof input !== 'object') return undefined
  if (input.unchanged === true || input.dateType === '不改动') return '不改动'
  if (input.dateStart || input.dateEnd) {
    return {
      type: input.dateType || undefined,
      start: input.dateStart || undefined,
      end: input.dateEnd || undefined
    }
  }
  return input.dateType ? String(input.dateType) : undefined
}

function normalizeJobMeta(
  core: Record<string, any>,
  input: Job
): { ok: true; kind: string; meta: { label: string; capability: string }; date: Job; options: Job } | { ok: false; code: string; message: string } {
  const kind = String((input && input.kind) || '')
  const meta = KIND_META[kind]
  if (!meta) return { ok: false, code: 'KIND_INVALID', message: `不支持的采集类型：${kind || '（空）'}` }
  const date = core.normalizeDateRange(buildDateInput(input))
  if (!date || !date.ok) {
    return { ok: false, code: String((date && date.code) || 'DATE_TYPE_INVALID'), message: String((date && date.message) || '日期参数无效') }
  }
  const options = core.normalizeCollectOptions({
    source: input.source,
    minIntervalMs: input.minIntervalMs,
    maxIntervalMs: input.maxIntervalMs,
    maxPages: input.maxPages
  })
  return {
    ok: true,
    kind,
    meta,
    date: { type: date.type, unchanged: date.unchanged, label: date.label, start: date.start, end: date.end },
    options
  }
}

/* ------------------------------ 面板元数据 ------------------------------ */

export function collectorMeta(ecommerceDir?: string): EcommerceCollectorMeta {
  const core = loadCollectorCore(ecommerceDir)
  const kinds: EcommerceCollectorKindInfo[] = Object.keys(KIND_META).map((kind) => ({
    kind: kind as EcommerceCollectorKindInfo['kind'],
    label: KIND_META[kind].label,
    capability: KIND_META[kind].capability,
    columns: [...(core.columnsFor(kind) || [])]
  }))
  const dateTypes: EcommerceCollectDateInfo[] = Object.entries(core.DATE_TYPE_MAP || {}).map(([label, type]) => ({
    label: String(label),
    type: String(type)
  }))
  return {
    ok: true,
    kinds,
    sources: [
      { value: 'table', label: '页面表格' },
      { value: 'network', label: '接口 JSON' }
    ],
    dateTypes,
    dateUnchanged: String(core.DATE_UNCHANGED || '不改动'),
    defaultDateType: String(core.DEFAULT_DATE_TYPE || 'recent30'),
    defaults: {
      source: String(core.COLLECTOR_DEFAULTS?.source || 'auto'),
      minIntervalMs: Number(core.COLLECTOR_DEFAULTS?.minIntervalMs) || 5000,
      maxIntervalMs: Number(core.COLLECTOR_DEFAULTS?.maxIntervalMs) || 12000,
      maxPages: Number(core.COLLECTOR_DEFAULTS?.maxPages) || 0,
      stopOnLoginOrVerify: core.COLLECTOR_DEFAULTS?.stopOnLoginOrVerify !== false,
      keepCollectedOnStop: core.COLLECTOR_DEFAULTS?.keepCollectedOnStop !== false
    },
    derivedMaxPagesPerWord: DERIVED_MAX_PAGES_PER_WORD,
    complianceNotice: String(core.COMPLIANCE_NOTICE || '')
  }
}

/* ------------------------------ 任务 CRUD ------------------------------ */

export function createCollectJob(input?: EcommerceCollectCreateInput | Job, options: CollectorRunnerOptions = {}): EcommerceCollectJobOutcome {
  const core = loadCollectorCore(options.ecommerceDir)
  const src = input && typeof input === 'object' ? (input as Job) : {}
  const checked = normalizeJobMeta(core, src)
  if (!checked.ok) return { ok: false, code: checked.code, message: checked.message }
  const now = nowOf(options)
  const raw: Job = {
    id: `collect-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    mode: 'single',
    kind: checked.kind,
    kindLabel: checked.meta.label,
    capability: checked.meta.capability,
    date: checked.date,
    options: checked.options,
    derived: null,
    session: core.serializeSession(core.createCollectSession(checked.options)),
    createdAt: now,
    updatedAt: now,
    lastResult: null
  }
  atomicWriteJson(jobFile(options, raw.id), raw)
  return { ok: true, job: viewJob(raw, core) }
}

export function listCollectJobs(options: CollectorRunnerOptions = {}): EcommerceCollectJobList {
  const core = loadCollectorCore(options.ecommerceDir)
  const dir = jobsDirOf(options)
  const jobs: EcommerceCollectJob[] = []
  if (fs.existsSync(dir)) {
    for (const name of fs.readdirSync(dir)) {
      if (!name.startsWith('collect-') || !name.endsWith('.json')) continue
      try {
        jobs.push(viewJob(readJson(path.join(dir, name)), core))
      } catch {
        /* 跳过损坏文件 */
      }
    }
  }
  jobs.sort((a, b) => {
    const t = String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))
    return t !== 0 ? t : String(b.id).localeCompare(String(a.id))
  })
  return { ok: true, jobs, jobsDir: dir }
}

export function readCollectJob(jobId: string, options: CollectorRunnerOptions = {}): EcommerceCollectJobOutcome {
  const core = loadCollectorCore(options.ecommerceDir)
  const raw = loadRaw(options, jobId)
  if (!raw) return notFound(jobId)
  return { ok: true, job: viewJob(raw, core) }
}

/* ------------------------------ 分页解析与提交 ------------------------------ */

type ParsedOutcome =
  | { ok: true; kind: 'rows'; rows: any[]; filteredOut: number; matchedBy?: string; source: string }
  | { ok: false; kind: 'invalid'; code: string; rows: any[]; filteredOut: number; matchedBy?: string; source: string }
  | { ok: false; kind: 'empty'; code: string; rows: any[]; filteredOut: number; matchedBy?: string; source: string }

function extractFromInput(core: Record<string, any>, kind: string, source: string, input: Job): ParsedOutcome {
  const src = input && typeof input === 'object' ? input : {}
  const htmlField = typeof src.html === 'string' && src.html.trim() ? src.html : ''
  const rawPayload = src.payload !== undefined && src.payload !== null ? src.payload : src.html
  const payloadStr = typeof rawPayload === 'string' ? rawPayload : rawPayload
  const looksHtml = typeof payloadStr === 'string' && /^\s*</.test(payloadStr)
  const useTable = source === 'table' || (source === 'auto' && (htmlField !== '' || looksHtml))

  if (useTable) {
    const html = htmlField || (typeof payloadStr === 'string' ? payloadStr : '')
    const res = core.extractTableRows(html, kind)
    if (res && res.ok) {
      return {
        ok: true,
        kind: 'rows',
        rows: Array.isArray(res.rows) ? res.rows : [],
        filteredOut: Number(res.filteredOut) || 0,
        matchedBy: res.matchedBy || 'header',
        source: 'table'
      }
    }
    if (res && res.code === 'NO_TABLE') {
      return { ok: false, kind: 'invalid', code: 'NO_TABLE', rows: [], filteredOut: 0, matchedBy: 'none', source: 'table' }
    }
    return {
      ok: false,
      kind: 'empty',
      code: String((res && res.code) || 'EMPTY_RESULT'),
      rows: [],
      filteredOut: Number(res && res.filteredOut) || 0,
      matchedBy: (res && res.matchedBy) || 'none',
      source: 'table'
    }
  }

  const parsed = core.parseJsonSafe(payloadStr)
  if (parsed === null || parsed === undefined) {
    return { ok: false, kind: 'invalid', code: 'INVALID_PAYLOAD', rows: [], filteredOut: 0, source: 'network' }
  }
  let res: Job
  if (kind === 'sycm-keywords') res = core.extractSycmKeywordRows(parsed)
  else if (kind === 'sycm-market-rank') res = core.extractSycmMarketRankRows(parsed)
  else res = core.extractSalesTopRows(parsed)
  if (res && res.ok) {
    return {
      ok: true,
      kind: 'rows',
      rows: Array.isArray(res.rows) ? res.rows : [],
      filteredOut: Number(res.filteredOut) || 0,
      matchedBy: res.matchedBy || 'headers',
      source: 'network'
    }
  }
  if (res && (res.code === 'INVALID_PAYLOAD' || res.code === 'NO_ROWS_FOUND')) {
    return { ok: false, kind: 'invalid', code: 'INVALID_PAYLOAD', rows: [], filteredOut: 0, source: 'network' }
  }
  return {
    ok: false,
    kind: 'empty',
    code: String((res && res.code) || 'EMPTY_RESULT'),
    rows: [],
    filteredOut: Number(res && res.filteredOut) || 0,
    source: 'network'
  }
}

function entriesAllStopped(raw: Job): boolean {
  const entries = raw && raw.derived && Array.isArray(raw.derived.entries) ? raw.derived.entries : []
  return entries.length > 0 && entries.every((e: Job) => e && e.status !== 'running')
}

export function submitCollectPage(
  jobId: string,
  input?: EcommerceCollectPageInput | Job,
  options: CollectorRunnerOptions = {}
): EcommerceCollectPageOutcome {
  const core = loadCollectorCore(options.ecommerceDir)
  const raw = loadRaw(options, jobId)
  if (!raw) return { ok: false, code: 'JOB_NOT_FOUND', message: `采集任务不存在：${jobId}` }
  const session = core.resumeSession(raw.session, (raw.session && raw.session.options) || raw.options)
  const src = input && typeof input === 'object' ? (input as Job) : {}
  const kind = String(raw.kind || '')
  const isDerived = raw.mode === 'derived'
  const pageGuess = Number.isFinite(Number(src.page)) && Number(src.page) > 0 ? Math.floor(Number(src.page)) : Number(session.page || 0) + 1

  let word = ''
  let derivedEntries: Job[] = []
  let derivedEntry: Job | null = null
  if (isDerived) {
    word = String(src.word ?? '').trim()
    derivedEntries = raw.derived && Array.isArray(raw.derived.entries) ? raw.derived.entries : []
    derivedEntry = derivedEntries.find((e: Job) => e && e.word === word) || null
    if (!word || !derivedEntry) {
      return { ok: false, code: 'WORD_NOT_FOUND', message: '请先选择或填写衍生词', job: viewJob(raw, core) }
    }
    if (derivedEntry.status !== 'running' || Number(derivedEntry.pagesDone) >= Number(derivedEntry.maxPages)) {
      return {
        ok: false,
        code: 'DERIVED_PAGE_LIMIT',
        message: `衍生词「${word}」已达页数上限（${derivedEntry.maxPages} 页）`,
        job: viewJob(raw, core)
      }
    }
  }

  const parsedOut = extractFromInput(core, kind, String((session.options && session.options.source) || 'auto'), src)
  const htmlForState =
    typeof src.html === 'string' && src.html
      ? src.html
      : typeof src.payload === 'string' && /^\s*</.test(src.payload)
        ? src.payload
        : ''
  const ps = core.detectPageState({
    url: src.url || '',
    title: src.title || '',
    text: src.text || '',
    html: htmlForState,
    rows: parsedOut.ok ? parsedOut.rows : []
  })

  const markDerivedStop = (entry: Job | null, reason: string, page: number): void => {
    if (!entry) return
    entry.pagesDone = Number(entry.pagesDone || 0) + 1
    entry.rowCount = Number(entry.rowCount || 0)
    entry.status = 'stopped'
    entry.stopReason = reason
    if (entriesAllStopped(raw)) {
      session.status = 'stopped'
      const firstReason = (derivedEntries.find((e: Job) => e && e.stopReason) || {}).stopReason
      session.stopReason = firstReason || reason
      session.nextDelayMs = null
    }
    void page
  }

  if (!parsedOut.ok && parsedOut.kind === 'invalid') {
    const page = pageGuess
    if (ps.state === 'verification_required' || ps.state === 'login_required') {
      core.applyPageResult(session, { state: ps.state, page, evidence: ps.evidence || [] })
      if (derivedEntry) {
        derivedEntry.pagesDone = Number(derivedEntry.pagesDone || 0) + 1
        derivedEntry.status = 'stopped'
        derivedEntry.stopReason = ps.state
        if (entriesAllStopped(raw)) {
          session.status = 'stopped'
          session.stopReason = ps.state
          session.nextDelayMs = null
        }
      }
      raw.lastResult = {
        ok: false,
        code: parsedOut.code,
        count: 0,
        filteredOut: 0,
        source: parsedOut.source,
        matchedBy: parsedOut.matchedBy,
        pageState: ps.state,
        at: nowOf(options)
      }
      const job = saveRaw(options, raw, session, core)
      const code = ps.state === 'login_required' ? 'LOGIN_REQUIRED' : 'VERIFICATION_REQUIRED'
      return { ok: false, code, message: String(core.diagnose(ps.state).message || ''), job }
    }
    const d = core.diagnose('invalid_payload')
    if (!Array.isArray(session.diagnostics)) session.diagnostics = []
    session.diagnostics.push({
      code: d.code,
      message: d.message,
      suggestions: Array.isArray(d.suggestions) ? [...d.suggestions] : [],
      page
    })
    if (derivedEntry) {
      markDerivedStop(derivedEntry, 'invalid_payload', page)
    } else {
      session.page = page
    }
    raw.lastResult = {
      ok: false,
      code: 'INVALID_PAYLOAD',
      count: 0,
      filteredOut: 0,
      source: parsedOut.source,
      matchedBy: parsedOut.matchedBy,
      pageState: ps.state,
      at: nowOf(options)
    }
    const job = saveRaw(options, raw, session, core)
    const message =
      parsedOut.code === 'NO_TABLE'
        ? '未识别到表格，请粘贴包含 <table> 的页面 HTML'
        : '接口 JSON 解析失败，请检查内容是否为合法 JSON 数据'
    return { ok: false, code: 'INVALID_PAYLOAD', message, job }
  }

  if (!parsedOut.ok && parsedOut.kind === 'empty') {
    const page = pageGuess
    core.applyPageResult(session, { state: 'no_data', page, evidence: ps.evidence || [] })
    if (derivedEntry) {
      derivedEntry.pagesDone = Number(derivedEntry.pagesDone || 0) + 1
      derivedEntry.status = 'stopped'
      derivedEntry.stopReason = 'no_data'
    }
    raw.lastResult = {
      ok: false,
      code: 'NO_DATA',
      count: 0,
      filteredOut: parsedOut.filteredOut || 0,
      source: parsedOut.source,
      matchedBy: parsedOut.matchedBy,
      pageState: 'no_data',
      at: nowOf(options)
    }
    const job = saveRaw(options, raw, session, core)
    return { ok: false, code: 'NO_DATA', message: String(core.diagnose('no_data').message || ''), job }
  }

  const rows: any[] = parsedOut.kind === 'rows' ? parsedOut.rows : []
  const page = isDerived && derivedEntry ? Number(derivedEntry.pagesDone || 0) + 1 : pageGuess
  const taggedRows = isDerived
    ? rows.map((r) => ({ ...(r && typeof r === 'object' ? r : {}), 衍生词: word }))
    : rows
  const before = Array.isArray(session.rows) ? session.rows.length : 0
  core.applyPageResult(session, {
    state: 'ready',
    page,
    rows: taggedRows,
    filteredOut: parsedOut.filteredOut || 0,
    evidence: ps.evidence || []
  })
  const added = (Array.isArray(session.rows) ? session.rows.length : 0) - before

  if (!isDerived) {
    if (session.status === 'running') core.planNextPage(session)
    raw.lastResult = {
      ok: true,
      code: 'OK',
      count: added,
      filteredOut: parsedOut.filteredOut || 0,
      matchedBy: parsedOut.matchedBy,
      source: parsedOut.source,
      pageState: 'ready',
      at: nowOf(options)
    }
    const job = saveRaw(options, raw, session, core)
    return {
      ok: true,
      job,
      parsed: {
        count: added,
        filteredOut: parsedOut.filteredOut || 0,
        matchedBy: parsedOut.matchedBy,
        source: parsedOut.source,
        pageState: 'ready'
      }
    }
  }

  if (derivedEntry) {
    derivedEntry.pagesDone = Number(derivedEntry.pagesDone || 0) + 1
    derivedEntry.rowCount = Number(derivedEntry.rowCount || 0) + Math.max(0, added)
    if (derivedEntry.pagesDone >= derivedEntry.maxPages) {
      derivedEntry.status = 'stopped'
      derivedEntry.stopReason = 'max_pages'
      const d = core.diagnose('max_pages')
      if (!Array.isArray(session.diagnostics)) session.diagnostics = []
      session.diagnostics.push({
        code: d.code,
        message: `衍生词「${word}」${String(d.message || '已达最大采集页数')}`,
        suggestions: [],
        page,
        word
      })
    }
  }
  if (entriesAllStopped(raw)) {
    session.status = 'stopped'
    const firstReason = (derivedEntries.find((e: Job) => e && e.stopReason) || {}).stopReason
    session.stopReason = firstReason || 'max_pages'
    session.nextDelayMs = null
  } else {
    session.nextDelayMs = core.pickIntervalMs(session.options)
  }
  raw.lastResult = {
    ok: true,
    code: 'OK',
    count: added,
    filteredOut: parsedOut.filteredOut || 0,
    matchedBy: parsedOut.matchedBy,
    source: parsedOut.source,
    pageState: 'ready',
    at: nowOf(options)
  }
  const job = saveRaw(options, raw, session, core)
  return {
    ok: true,
    job,
    parsed: {
      count: added,
      filteredOut: parsedOut.filteredOut || 0,
      matchedBy: parsedOut.matchedBy,
      source: parsedOut.source,
      pageState: 'ready'
    }
  }
}

export function planNextCollectJob(jobId: string, options: CollectorRunnerOptions = {}): EcommerceCollectPlanOutcome {
  const core = loadCollectorCore(options.ecommerceDir)
  const raw = loadRaw(options, jobId)
  if (!raw) return { ...notFound(jobId), action: undefined }
  const session = core.resumeSession(raw.session, (raw.session && raw.session.options) || raw.options)
  const plan = core.planNextPage(session)
  const job = saveRaw(options, raw, session, core)
  return {
    ok: true,
    action: plan.action === 'continue' ? 'continue' : 'stop',
    nextPage: plan.nextPage === undefined ? null : plan.nextPage,
    delayMs: plan.delayMs === undefined ? null : plan.delayMs,
    reason: plan.reason || null,
    job
  }
}

/** 从当前宿主页面采集一页：runAction 由主进程注入（hostRunAction('taobao', capability, payloadJson, url)） */
export async function runCollectFromPage(
  jobId: string,
  input?: { url?: string; word?: string },
  options: CollectorRunnerOptions = {}
): Promise<EcommerceCollectPageOutcome> {
  const core = loadCollectorCore(options.ecommerceDir)
  const raw = loadRaw(options, jobId)
  if (!raw) return { ok: false, code: 'JOB_NOT_FOUND', message: `采集任务不存在：${jobId}` }
  const meta = KIND_META[String(raw.kind)] || { label: String(raw.kind || ''), capability: '' }
  if (typeof options.runAction !== 'function') {
    return { ok: false, code: 'NO_RUNNER', message: '当前环境没有可用的页面执行器', job: viewJob(raw, core) }
  }
  const src = input && typeof input === 'object' ? input : {}
  const word = raw.mode === 'derived' ? String(src.word ?? '').trim() : undefined
  const session0 = core.resumeSession(raw.session, (raw.session && raw.session.options) || raw.options)
  const payloadJson = JSON.stringify({
    kind: raw.kind,
    date: raw.date,
    options: session0.options,
    page: Number(session0.page || 0) + 1,
    word: word || null
  })
  let res: Job | null = null
  try {
    res = await options.runAction(meta.capability, payloadJson, src.url)
  } catch {
    res = null
  }
  if (!res || res.ok === false) {
    const message = String((res && res.error) || '宿主页面动作失败（可能没有打开的采集页面）')
    const d = core.diagnose('no_browser')
    if (!Array.isArray(session0.diagnostics)) session0.diagnostics = []
    session0.diagnostics.push({
      code: d.code,
      message,
      suggestions: Array.isArray(d.suggestions) ? d.suggestions : [],
      page: Number(session0.page || 0) + 1
    })
    const job = saveRaw(options, raw, session0, core)
    return { ok: false, code: 'HOST_ACTION_FAILED', message, job }
  }
  const value: Job = res.value && typeof res.value === 'object' ? res.value : {}
  if (Array.isArray(value.rows)) {
    return submitCollectPage(
      jobId,
      {
        payload: JSON.stringify({ data: { rows: value.rows } }),
        url: src.url,
        word,
        page: Number.isFinite(Number(value.page)) && Number(value.page) > 0 ? Number(value.page) : undefined
      },
      options
    )
  }
  if (typeof value.payload === 'string' || typeof value.html === 'string') {
    return submitCollectPage(
      jobId,
      {
        payload: typeof value.payload === 'string' ? value.payload : undefined,
        html: typeof value.html === 'string' ? value.html : undefined,
        url: src.url,
        title: typeof value.title === 'string' ? value.title : undefined,
        text: typeof value.text === 'string' ? value.text : undefined,
        word
      },
      options
    )
  }
  if (typeof value.body === 'string' || typeof value.responseText === 'string') {
    return submitCollectPage(
      jobId,
      { payload: String(value.body || value.responseText), url: src.url, word },
      options
    )
  }
  return submitCollectPage(
    jobId,
    {
      payload: typeof value.raw === 'string' ? value.raw : '',
      html: typeof value.html === 'string' ? value.html : undefined,
      url: src.url,
      title: typeof value.title === 'string' ? value.title : undefined,
      text: typeof value.text === 'string' ? value.text : undefined,
      word
    },
    options
  )
}

/* ------------------------------ 停止 / 清空 / 诊断 ------------------------------ */

export function stopCollectJob(jobId: string, reason?: string, options: CollectorRunnerOptions = {}): EcommerceCollectJobOutcome {
  const core = loadCollectorCore(options.ecommerceDir)
  const raw = loadRaw(options, jobId)
  if (!raw) return notFound(jobId)
  const session = core.resumeSession(raw.session, (raw.session && raw.session.options) || raw.options)
  const why = String(reason || 'manual_stop')
  core.stopCollect(session, why)
  if (raw.mode === 'derived' && raw.derived && Array.isArray(raw.derived.entries)) {
    for (const e of raw.derived.entries) {
      if (e && e.status === 'running') {
        e.status = 'stopped'
        e.stopReason = why
      }
    }
  }
  const job = saveRaw(options, raw, session, core)
  return { ok: true, job }
}

export function clearCollectJob(jobId: string, options: CollectorRunnerOptions = {}): EcommerceCollectJobOutcome {
  const core = loadCollectorCore(options.ecommerceDir)
  const raw = loadRaw(options, jobId)
  if (!raw) return notFound(jobId)
  const opts = (raw.session && raw.session.options) || raw.options || {}
  const fresh = core.createCollectSession(opts)
  raw.session = core.serializeSession(fresh)
  raw.lastResult = null
  if (raw.derived && Array.isArray(raw.derived.entries)) {
    raw.derived.entries = raw.derived.entries.map((e: Job) => ({
      ...e,
      pagesDone: 0,
      rowCount: 0,
      status: 'running',
      stopReason: null
    }))
  }
  raw.updatedAt = nowOf(options)
  atomicWriteJson(jobFile(options, String(raw.id)), raw)
  return { ok: true, job: viewJob(raw, core) }
}

export function diagnoseCollectJob(jobId: string, options: CollectorRunnerOptions = {}): EcommerceCollectDiagnoseOutcome {
  const core = loadCollectorCore(options.ecommerceDir)
  const raw = loadRaw(options, jobId)
  if (!raw) {
    return { ok: false, code: 'JOB_NOT_FOUND', message: `采集任务不存在：${jobId}`, suggestions: [], jobStatus: undefined, stopReason: null }
  }
  const session = core.serializeSession(core.resumeSession(raw.session, (raw.session && raw.session.options) || raw.options))
  if (session.status === 'stopped' && session.stopReason) {
    const kind = STOP_TO_DIAG[String(session.stopReason)] || String(session.stopReason)
    const d = core.diagnose(kind)
    return {
      ok: Boolean(d.ok),
      code: String(d.code || ''),
      message: String(d.message || ''),
      suggestions: Array.isArray(d.suggestions) ? d.suggestions : [],
      jobStatus: session.status,
      stopReason: session.stopReason
    }
  }
  const rows = Array.isArray(session.rows) ? session.rows : []
  if (rows.length === 0) {
    const diagnostics = Array.isArray(session.diagnostics) ? session.diagnostics : []
    const last = [...diagnostics].reverse().find((x: Job) => x && x.code)
    const kind = last ? CODE_TO_KIND[String(last.code)] || 'no_data' : 'no_data'
    const d = core.diagnose(kind)
    return {
      ok: Boolean(d.ok),
      code: String(d.code || ''),
      message: String(d.message || ''),
      suggestions: Array.isArray(d.suggestions) ? d.suggestions : [],
      jobStatus: session.status,
      stopReason: session.stopReason || null
    }
  }
  const d = core.diagnose('ok')
  return {
    ok: Boolean(d.ok),
    code: String(d.code || 'OK'),
    message: String(d.message || '未发现异常'),
    suggestions: Array.isArray(d.suggestions) ? d.suggestions : [],
    jobStatus: session.status,
    stopReason: session.stopReason || null
  }
}

/* ------------------------------ 导出 ------------------------------ */

function uniqueFileName(dir: string, fileName: string): string {
  const ext = path.extname(fileName)
  const base = fileName.slice(0, fileName.length - ext.length)
  let name = fileName
  let i = 2
  while (fs.existsSync(path.join(dir, name))) {
    name = `${base}-${i}${ext}`
    i += 1
  }
  return name
}

export function exportCollectJob(jobId: string, format?: string, options: CollectorRunnerOptions = {}): EcommerceCollectExportOutcome {
  const core = loadCollectorCore(options.ecommerceDir)
  const raw = loadRaw(options, jobId)
  if (!raw) return { ok: false, code: 'JOB_NOT_FOUND', message: `采集任务不存在：${jobId}` }
  const session = core.resumeSession(raw.session, (raw.session && raw.session.options) || raw.options)
  const rows = Array.isArray(session.rows) ? session.rows : []
  if (rows.length === 0) {
    return { ok: false, code: 'EMPTY_RESULT', message: String(core.diagnose('empty_result').message || '暂无可导出的采集数据') }
  }
  const fmt = String(format || 'csv').toLowerCase() === 'xlsx' ? 'xlsx' : 'csv'
  let fileName = ''
  let table: Job | null = null
  let workbook: Job | null = null
  if (raw.mode === 'derived') {
    const cols = [...(core.columnsFor(raw.kind) || []), '衍生词']
    const matrix = rows.map((r: Job) => cols.map((c) => (r && r[c] !== undefined && r[c] !== null ? String(r[c]) : '')))
    // core 未导出 FILE_PREFIX，从 defaultFileName 推前缀（sycm-keywords.csv → sycm-keywords）
    const prefix = String(core.defaultFileName(raw.kind, fmt) || 'ec-collect.csv').replace(/\.(csv|xlsx)$/i, '') || 'ec-collect'
    fileName = `${prefix}-derived.${fmt}`
    table = { fileName, columns: cols, rows: matrix }
    workbook = { fileName, sheets: [{ name: core.SHEET_NAMES[raw.kind] || '采集数据', columns: cols, rows: matrix }] }
  } else {
    const req = core.buildExportRequest(raw.kind, rows, { format: fmt })
    if (fmt === 'xlsx') {
      workbook = req.input.workbooks[0]
      fileName = workbook && workbook.fileName ? String(workbook.fileName) : ''
    } else {
      table = req.input.tables[0]
      fileName = table && table.fileName ? String(table.fileName) : ''
    }
  }
  if (!fileName) fileName = String(core.defaultFileName(raw.kind, fmt))
  const dir = exportsDirOf(options)
  fs.mkdirSync(dir, { recursive: true })
  const finalName = uniqueFileName(dir, fileName)
  const filePath = path.join(dir, finalName)
  let buf: Buffer
  if (fmt === 'xlsx') buf = Buffer.from(buildXlsxBytes(workbook as Job))
  else buf = Buffer.from(buildCsvContent(table as Job), 'utf8')
  fs.writeFileSync(filePath, buf)
  return { ok: true, format: fmt, fileName: finalName, filePath, bytes: buf.length }
}

/* ------------------------------ 衍生采集 ------------------------------ */

function splitWords(text: unknown): string[] {
  return String(text ?? '')
    .split(/[,，;；、\s]+/)
    .map((w) => w.trim())
    .filter(Boolean)
    .map((w) => (w.length > DERIVED_WORD_MAX_LEN ? w.slice(0, DERIVED_WORD_MAX_LEN) : w))
}

export function planDerivedCollect(input?: EcommerceCollectDerivedPlanInput | Job): EcommerceCollectDerivedPlanOutcome {
  const src = input && typeof input === 'object' ? (input as Job) : {}
  const maxRaw = Number(src.maxPagesPerWord)
  const maxPagesPerWord =
    Number.isFinite(maxRaw) && maxRaw > 0
      ? Math.min(DERIVED_MAX_PAGES_PER_WORD, Math.max(1, Math.floor(maxRaw)))
      : DERIVED_MAX_PAGES_PER_WORD
  const seen = new Map<string, { word: string; custom: boolean; maxPages: number }>()
  for (const w of splitWords(src.words)) {
    if (!seen.has(w)) seen.set(w, { word: w, custom: false, maxPages: maxPagesPerWord })
  }
  for (const w of splitWords(src.customWords)) {
    if (!seen.has(w)) seen.set(w, { word: w, custom: true, maxPages: maxPagesPerWord })
  }
  const entries = [...seen.values()]
  if (entries.length === 0) {
    const message = '请至少填写一个关键词（或自定义衍生词）'
    return { ok: false, code: 'DERIVED_WORDS_EMPTY', message, errors: [message] }
  }
  return { ok: true, maxPagesPerWord, entries, totalPagesUpperBound: entries.length * maxPagesPerWord }
}

export function createDerivedJob(input?: EcommerceCollectDerivedCreateInput | Job, options: CollectorRunnerOptions = {}): EcommerceCollectJobOutcome {
  const core = loadCollectorCore(options.ecommerceDir)
  const src = input && typeof input === 'object' ? (input as Job) : {}
  const plan = planDerivedCollect(src)
  if (!plan.ok) return { ok: false, code: plan.code, message: plan.message, errors: plan.errors }
  const checked = normalizeJobMeta(core, { ...src, maxPages: 0 })
  if (!checked.ok) return { ok: false, code: checked.code, message: checked.message }
  const opts = { ...checked.options, maxPages: 0 }
  const now = nowOf(options)
  const raw: Job = {
    id: `collect-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}-d`,
    mode: 'derived',
    kind: checked.kind,
    kindLabel: checked.meta.label,
    capability: checked.meta.capability,
    date: checked.date,
    options: opts,
    derived: {
      maxPagesPerWord: plan.maxPagesPerWord,
      entries: (plan.entries || []).map((e) => ({
        word: e.word,
        custom: e.custom,
        maxPages: e.maxPages,
        pagesDone: 0,
        rowCount: 0,
        status: 'running',
        stopReason: null
      }))
    },
    session: core.serializeSession(core.createCollectSession(opts)),
    createdAt: now,
    updatedAt: now,
    lastResult: null
  }
  atomicWriteJson(jobFile(options, raw.id), raw)
  return { ok: true, job: viewJob(raw, core) }
}

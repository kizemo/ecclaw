import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { createRequire } from 'node:module'
import { paths } from '../../paths'
import { ecommerceResourcesDir } from '../model-client'
import { extractXlsxFirstSheetFromBytes } from '../../document-preview'
import { buildXlsxBytes } from '../../platform-actions'

/**
 * E9：电商经营报告工作台 · 主进程落地层。
 *
 * - 纯逻辑在 resources/ecommerce/reports/report-core.cjs（确定性计算 + 诊断 + Markdown/CSV 渲染）；
 * - 本文件只做「读用户本机导出文件（xlsx/csv）→ 调核心建报告 → 落盘 → 校验失效 → 导出」；
 * - 不联网、不调用模型、不接入任何第三方账号；
 * - 报告存储：<state>/ecommerce/reports/<reportId>/report.json + inputs.json（inputs 保留原始明细行与来源文件指纹）；
 * - 导出目录：<state>/ecommerce/exports/report-<reportId>.<ext>（md/csv/xlsx）。
 */

type Plain = Record<string, any>

export class ReportError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'ReportError'
    this.code = code
  }
}

const MAX_TABLE_BYTES = 20 * 1024 * 1024
const REPORT_ID_PATTERN = /^[A-Za-z0-9_-][A-Za-z0-9._-]{0,79}$/
const INPUTS_SCHEMA = 'EC_REPORT_INPUTS_V1'

const coreCache = new Map<string, Plain>()

/** 加载报告纯逻辑核心（按目录缓存）。 */
export function loadReportCore(ecommerceDir?: string): Plain {
  const dir = path.resolve(ecommerceDir || ecommerceResourcesDir())
  const cached = coreCache.get(dir)
  if (cached) return cached
  const req = createRequire(path.join(dir, 'ecclaw-anchor.cjs'))
  const loaded = req(path.join(dir, 'reports', 'report-core.cjs')) as Plain
  coreCache.set(dir, loaded)
  return loaded
}

export function defaultReportsDir(): string {
  return path.join(paths.openclawStateDir(), 'ecommerce', 'reports')
}

export function defaultExportsDir(): string {
  return path.join(paths.openclawStateDir(), 'ecommerce', 'exports')
}

export interface ReportRunnerOptions {
  reportsDir?: string
  exportsDir?: string
  ecommerceDir?: string
  now?: string
}

function resolveReportsDir(options?: ReportRunnerOptions): string {
  return options && options.reportsDir ? path.resolve(options.reportsDir) : defaultReportsDir()
}

function resolveExportsDir(options?: ReportRunnerOptions): string {
  return options && options.exportsDir ? path.resolve(options.exportsDir) : defaultExportsDir()
}

function nowIso(options?: ReportRunnerOptions): string {
  return options && options.now ? String(options.now) : new Date().toISOString()
}

function sha256Of(buf: Uint8Array | string): string {
  return crypto.createHash('sha256').update(buf).digest('hex')
}

/* ------------------------------ 表格读取 ------------------------------ */

export interface ReportTableData {
  fileName: string
  filePath: string
  columns: string[]
  rows: string[][]
  rowCount: number
  sha256: string
  sheetName?: string
  truncated?: boolean
}

/** CSV 文本解析（支持引号、双写引号、CRLF/LF/CR；跳过全空行）。 */
function parseCsvText(text: string): string[][] {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
  const records: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuotes = false
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i]
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"'
          i += 1
        } else {
          inQuotes = false
        }
      } else {
        cell += ch
      }
      continue
    }
    if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && src[i + 1] === '\n') i += 1
      row.push(cell)
      cell = ''
      records.push(row)
      row = []
    } else {
      cell += ch
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell)
    records.push(row)
  }
  return records.filter((r) => r.some((c) => String(c).trim() !== ''))
}

/** 读取用户本机导出的 xlsx/csv 表（首行作列名）。 */
export function readTableFile(filePath: string): ReportTableData {
  const raw = String(filePath == null ? '' : filePath).trim()
  if (!raw) throw new ReportError('TABLE_PATH_REQUIRED', '请填写表格文件路径')
  const abs = path.resolve(raw)
  let stat: fs.Stats
  try {
    stat = fs.statSync(abs)
  } catch {
    throw new ReportError('TABLE_NOT_FOUND', `找不到表格文件：${abs}`)
  }
  if (!stat.isFile()) throw new ReportError('TABLE_NOT_FOUND', `不是文件：${abs}`)
  const ext = path.extname(abs).toLowerCase()
  if (ext !== '.xlsx' && ext !== '.csv') {
    throw new ReportError('TABLE_FORMAT_UNSUPPORTED', `仅支持 .xlsx / .csv 表格：${path.basename(abs)}`)
  }
  if (stat.size > MAX_TABLE_BYTES) {
    throw new ReportError('TABLE_TOO_LARGE', `表格超过 20MB 上限：${path.basename(abs)}`)
  }
  let bytes: Buffer
  try {
    bytes = fs.readFileSync(abs)
  } catch (err) {
    throw new ReportError('TABLE_READ_FAILED', `表格读取失败：${String((err as Error)?.message || err)}`)
  }
  let columns: string[] = []
  let rows: string[][] = []
  let sheetName: string | undefined
  let truncated = false
  if (ext === '.xlsx') {
    let sheet: { sheetName?: string; columns?: unknown[]; rows?: unknown[][]; truncated?: boolean }
    try {
      sheet = extractXlsxFirstSheetFromBytes(new Uint8Array(bytes)) as typeof sheet
    } catch (err) {
      throw new ReportError('TABLE_READ_FAILED', `xlsx 解析失败：${String((err as Error)?.message || err)}`)
    }
    sheetName = sheet && sheet.sheetName ? String(sheet.sheetName) : undefined
    truncated = Boolean(sheet && sheet.truncated)
    columns = Array.isArray(sheet?.columns) ? sheet.columns.map((c) => String(c == null ? '' : c)) : []
    rows = Array.isArray(sheet?.rows)
      ? sheet.rows.map((r) => (Array.isArray(r) ? r.map((x) => String(x == null ? '' : x)) : []))
      : []
  } else {
    const text = bytes.toString('utf8')
    const records = parseCsvText(text)
    columns = records.length ? records[0].map((c) => String(c == null ? '' : c)) : []
    rows = records.length ? records.slice(1).map((r) => r.map((c) => String(c == null ? '' : c))) : []
  }
  if (columns.length === 0 || columns.every((c) => !c.trim())) {
    throw new ReportError('TABLE_EMPTY', `表格没有表头行：${path.basename(abs)}`)
  }
  rows = rows.filter((r) => r.some((c) => String(c).trim() !== ''))
  rows = rows.map((r) => {
    const out = r.slice(0, columns.length)
    while (out.length < columns.length) out.push('')
    return out
  })
  return {
    fileName: path.basename(abs),
    filePath: abs,
    columns,
    rows,
    rowCount: rows.length,
    sha256: sha256Of(bytes),
    ...(sheetName !== undefined ? { sheetName } : {}),
    ...(truncated ? { truncated } : {})
  }
}

/* ------------------------------ 磁盘读写 ------------------------------ */

function writeJsonAtomic(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath)
  fs.mkdirSync(dir, { recursive: true })
  const tmp = path.join(
    dir,
    `.${path.basename(filePath)}.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}.tmp`
  )
  try {
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8')
    fs.renameSync(tmp, filePath)
  } catch (err) {
    try {
      fs.rmSync(tmp, { force: true })
    } catch {
      /* ignore */
    }
    throw err
  }
}

function normalizeReportId(reportId: string): string {
  const id = String(reportId == null ? '' : reportId).trim()
  if (!id || !REPORT_ID_PATTERN.test(id) || id.includes('..')) {
    throw new ReportError('REPORT_ID_INVALID', `报告编号不合法：${String(reportId)}`)
  }
  return id
}

function reportDirOf(reportsDir: string, reportId: string): string {
  const root = path.resolve(reportsDir)
  const dir = path.resolve(root, reportId)
  const rel = path.relative(root, dir)
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new ReportError('REPORT_ID_INVALID', `报告编号不合法：${reportId}`)
  }
  return dir
}

function reportFileOf(reportsDir: string, reportId: string): string {
  return path.join(reportDirOf(reportsDir, reportId), 'report.json')
}

function inputsFileOf(reportsDir: string, reportId: string): string {
  return path.join(reportDirOf(reportsDir, reportId), 'inputs.json')
}

function readJsonFile(filePath: string, missingCode: string, label: string): Plain {
  if (!fs.existsSync(filePath)) throw new ReportError(missingCode, `找不到${label}：${filePath}`)
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as Plain
  } catch (err) {
    throw new ReportError('REPORT_INVALID', `${label}解析失败：${String((err as Error)?.message || err)}`)
  }
}

/* ------------------------------ 输入与来源 ------------------------------ */

export interface GenerateDatasetInput {
  id?: string
  role: string
  name?: string
  path?: string
  columns?: string[]
  rows?: string[][]
  mapping?: Record<string, string | null>
}

export interface GenerateReportInput {
  type: string
  title?: string
  notes?: string
  reportId?: string
  datasets: GenerateDatasetInput[]
  createdAt?: string
  updatedAt?: string
}

interface PreparedDataset {
  input: GenerateDatasetInput
  columns: string[]
  rows: string[][]
  source: { role: string; name: string; path: string; sha256: string; fileName: string } | null
}

function prepareDataset(ds: GenerateDatasetInput): PreparedDataset {
  if (!ds || typeof ds !== 'object') throw new ReportError('DATASET_INVALID', '数据集格式无效')
  if (ds.path && String(ds.path).trim()) {
    const table = readTableFile(String(ds.path))
    const role = String(ds.role || '')
    const name = String(ds.name || '').trim() || table.fileName
    return {
      input: Object.assign({}, ds, { name }),
      columns: table.columns,
      rows: table.rows,
      source: { role, name, path: table.filePath, sha256: table.sha256, fileName: table.fileName }
    }
  }
  const columns = Array.isArray(ds.columns) ? ds.columns.map((c) => String(c == null ? '' : c)) : []
  const rows = Array.isArray(ds.rows)
    ? ds.rows.map((r) => (Array.isArray(r) ? r.map((x) => String(x == null ? '' : x)) : []))
    : []
  return { input: ds, columns, rows, source: null }
}

function inputsPayload(
  report: Plain,
  prepared: PreparedDataset[],
  sources: Array<{ role: string; name: string; path: string; sha256: string; fileName: string }>
): Plain {
  return {
    schema: INPUTS_SCHEMA,
    reportId: report.reportId,
    type: report.type,
    title: report.title,
    notes: report.notes,
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
    datasets: report.datasets.map((rd: Plain, i: number) => {
      const p = prepared[i]
      return {
        id: rd.id,
        role: rd.role,
        name: rd.name,
        columns: rd.columns,
        rows: p ? p.rows : [],
        mapping: rd.mapping
      }
    }),
    sources
  }
}

function hashFile(filePath: string): string | null {
  try {
    return sha256Of(fs.readFileSync(filePath))
  } catch {
    return null
  }
}

/** 校验报告输入来源文件是否仍与生成时一致（缺失 / 内容变化）。 */
export function checkSources(reportsDir: string, reportId: string): Array<Plain> {
  const inputsFile = inputsFileOf(reportsDir, reportId)
  if (!fs.existsSync(inputsFile)) return []
  let inputs: Plain
  try {
    inputs = JSON.parse(fs.readFileSync(inputsFile, 'utf8')) as Plain
  } catch {
    return []
  }
  const sources = Array.isArray(inputs.sources) ? inputs.sources : []
  const changed: Array<Plain> = []
  for (const s of sources) {
    const p = String(s && s.path ? s.path : '')
    const role = String(s && s.role ? s.role : '')
    const name = String(s && s.name ? s.name : '')
    const expected = String(s && s.sha256 ? s.sha256 : '')
    if (!p || !fs.existsSync(p)) {
      changed.push({ role, name, path: p, reason: 'missing', expected })
      continue
    }
    const actual = hashFile(p)
    if (actual === null) {
      changed.push({ role, name, path: p, reason: 'missing', expected })
      continue
    }
    if (actual !== expected) {
      changed.push({ role, name, path: p, reason: 'changed', expected, actual })
    }
  }
  return changed
}

/* ------------------------------ 生成 / 列表 / 读取 ------------------------------ */

export interface GenerateReportResult {
  report: Plain
  inputs: Plain
  reportFile: string
  inputsFile: string
  reportsDir: string
  stale: boolean
  changed: Array<Plain>
}

export function generateReport(input: GenerateReportInput, options?: ReportRunnerOptions): GenerateReportResult {
  const core = loadReportCore(options?.ecommerceDir)
  if (!input || typeof input !== 'object') throw new ReportError('REPORT_INPUT_INVALID', '报告输入无效')
  if (!Array.isArray(input.datasets) || input.datasets.length === 0) {
    throw new ReportError('DATASETS_EMPTY', '至少需要一个数据集')
  }
  const reportsDir = resolveReportsDir(options)
  const requestedId = input.reportId ? normalizeReportId(input.reportId) : ''
  if (requestedId && fs.existsSync(path.join(reportDirOf(reportsDir, requestedId), 'report.json'))) {
    throw new ReportError('REPORT_EXISTS', `报告编号已存在：${requestedId}`)
  }
  const prepared = input.datasets.map((d) => prepareDataset(d))
  const sources: Array<{ role: string; name: string; path: string; sha256: string; fileName: string }> = []
  for (const p of prepared) {
    if (p.source) sources.push(p.source)
  }
  const createdAt = options?.now ? String(options.now) : input.createdAt || new Date().toISOString()
  const updatedAt = options?.now ? String(options.now) : input.updatedAt || createdAt
  const coreDatasets = prepared.map((p, i) =>
    Object.assign({}, p.input, {
      columns: p.columns,
      rows: p.rows,
      role: p.input.role
    })
  )
  let report: Plain
  let reportId = requestedId
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const draft = core.buildReport({
      type: input.type,
      title: input.title,
      notes: input.notes,
      datasets: coreDatasets,
      reportId: reportId || undefined,
      createdAt,
      updatedAt
    }) as Plain
    const id = normalizeReportId(String(draft.reportId))
    if (!fs.existsSync(path.join(reportDirOf(reportsDir, id), 'report.json'))) {
      report = draft
      reportId = id
      break
    }
    if (requestedId) throw new ReportError('REPORT_EXISTS', `报告编号已存在：${requestedId}`)
    reportId = ''
  }
  if (!report!) throw new ReportError('REPORT_EXISTS', '生成报告时编号冲突，请重试')
  const reportFile = reportFileOf(reportsDir, reportId)
  const inputsFile = inputsFileOf(reportsDir, reportId)
  const inputs = inputsPayload(report, prepared, sources)
  writeJsonAtomic(reportFile, report)
  writeJsonAtomic(inputsFile, inputs)
  return { report, inputs, reportFile, inputsFile, reportsDir, stale: false, changed: [] }
}

export interface ListReportsResult {
  reports: Array<Plain>
  reportsDir: string
}

export function listReports(options?: ReportRunnerOptions): ListReportsResult {
  const reportsDir = resolveReportsDir(options)
  const out: Array<Plain> = []
  if (fs.existsSync(reportsDir)) {
    let names: string[] = []
    try {
      names = fs.readdirSync(reportsDir)
    } catch {
      names = []
    }
    for (const name of names) {
      const dir = path.join(reportsDir, name)
      let stat: fs.Stats
      try {
        stat = fs.statSync(dir)
      } catch {
        continue
      }
      if (!stat.isDirectory()) continue
      const reportFile = path.join(dir, 'report.json')
      if (!fs.existsSync(reportFile)) continue
      let report: Plain
      try {
        report = JSON.parse(fs.readFileSync(reportFile, 'utf8')) as Plain
      } catch {
        continue
      }
      const reportId = String(report.reportId || name)
      let changed: Array<Plain> = []
      try {
        changed = checkSources(reportsDir, reportId)
      } catch {
        changed = []
      }
      out.push({
        reportId,
        type: String(report.type || ''),
        typeLabel: String(report.typeLabel || ''),
        title: String(report.title || ''),
        createdAt: String(report.createdAt || ''),
        updatedAt: String(report.updatedAt || report.createdAt || ''),
        period: report.period || null,
        datasetCount: Array.isArray(report.datasets) ? report.datasets.length : 0,
        metricCount: Array.isArray(report.metrics) ? report.metrics.length : 0,
        insufficientCount:
          report.quality && Number.isFinite(Number(report.quality.insufficientCount))
            ? Number(report.quality.insufficientCount)
            : 0,
        stale: changed.length > 0,
        changed
      })
    }
  }
  out.sort((a, b) => {
    const ta = String(a.updatedAt || '')
    const tb = String(b.updatedAt || '')
    if (ta !== tb) return ta < tb ? 1 : -1
    const ia = String(a.reportId || '')
    const ib = String(b.reportId || '')
    return ia < ib ? 1 : ia > ib ? -1 : 0
  })
  return { reports: out, reportsDir }
}

export interface ReadReportResult {
  report: Plain
  inputs: Plain
  stale: boolean
  changed: Array<Plain>
  reportsDir: string
}

export function readReport(reportId: string, options?: ReportRunnerOptions): ReadReportResult {
  const reportsDir = resolveReportsDir(options)
  const id = normalizeReportId(reportId)
  const reportFile = reportFileOf(reportsDir, id)
  if (!fs.existsSync(reportFile)) throw new ReportError('REPORT_NOT_FOUND', `找不到报告：${id}`)
  const report = readJsonFile(reportFile, 'REPORT_NOT_FOUND', '报告')
  const inputsFile = inputsFileOf(reportsDir, id)
  const inputs = fs.existsSync(inputsFile)
    ? readJsonFile(inputsFile, 'REPORT_NOT_FOUND', '报告输入')
    : { schema: INPUTS_SCHEMA, reportId: id, datasets: [], sources: [] }
  const changed = checkSources(reportsDir, id)
  return { report, inputs, stale: changed.length > 0, changed, reportsDir }
}

export interface CheckReportResult {
  reportId: string
  stale: boolean
  changed: Array<Plain>
  fingerprint: string
  reportsDir: string
}

export function checkReport(reportId: string, options?: ReportRunnerOptions): CheckReportResult {
  const result = readReport(reportId, options)
  return {
    reportId: String(result.report.reportId || normalizeReportId(reportId)),
    stale: result.stale,
    changed: result.changed,
    fingerprint: String(result.report.fingerprint || ''),
    reportsDir: result.reportsDir
  }
}

/* ------------------------------ 映射校正（remap） ------------------------------ */

export interface RemapPatch {
  datasetId?: string
  role?: string
  mapping: Record<string, string | null>
}

export interface RemapInput {
  datasets?: RemapPatch[]
  datasetId?: string
  role?: string
  mapping?: Record<string, string | null>
}

function normalizeRemapPatches(input: RemapInput): RemapPatch[] {
  const patches: RemapPatch[] = []
  if (input && typeof input === 'object') {
    if (Array.isArray(input.datasets)) {
      for (const p of input.datasets) {
        if (p && p.mapping && typeof p.mapping === 'object') {
          patches.push({
            datasetId: p.datasetId ? String(p.datasetId) : undefined,
            role: p.role ? String(p.role) : undefined,
            mapping: p.mapping
          })
        }
      }
    } else if (input.mapping && typeof input.mapping === 'object') {
      patches.push({
        datasetId: input.datasetId ? String(input.datasetId) : undefined,
        role: input.role ? String(input.role) : undefined,
        mapping: input.mapping
      })
    }
  }
  return patches
}

export function remapReport(reportId: string, input: RemapInput, options?: ReportRunnerOptions): ReadReportResult {
  const core = loadReportCore(options?.ecommerceDir)
  const reportsDir = resolveReportsDir(options)
  const id = normalizeReportId(reportId)
  const current = readReport(id, options)
  const patches = normalizeRemapPatches(input)
  if (patches.length === 0) throw new ReportError('REPORT_INPUT_INVALID', '缺少映射校正内容')
  const storedDatasets = Array.isArray(current.inputs.datasets) ? (current.inputs.datasets as Plain[]) : []
  if (storedDatasets.length === 0) throw new ReportError('REPORT_INVALID', '报告输入缺少数据集明细')
  const rebuilt = storedDatasets.map((ds, i) => {
    const role = String(ds.role || '')
    let built = core.buildDataset({
      id: ds.id || `${role}-${i + 1}`,
      role,
      name: ds.name || `${role}-${i + 1}`,
      columns: ds.columns,
      rows: ds.rows,
      mapping: ds.mapping || null
    }) as Plain
    for (const patch of patches) {
      const matchById = patch.datasetId && String(ds.id || '') === patch.datasetId
      const matchByRole = patch.role && role === patch.role
      if (patch.datasetId || patch.role) {
        if (matchById || matchByRole) built = core.applyMapping(built, patch.mapping) as Plain
      } else {
        built = core.applyMapping(built, patch.mapping) as Plain
      }
    }
    return built
  })
  const updatedAt = nowIso(options)
  const report = core.buildReport({
    type: current.report.type,
    title: current.report.title,
    notes: current.report.notes,
    datasets: rebuilt,
    reportId: id,
    createdAt: current.report.createdAt,
    updatedAt
  }) as Plain
  // 重映射后的数据集要还原成 PrepareDataset 结构：inputsPayload 只取 prepared[i].rows，
  // 但 input 必须带齐 GenerateDatasetInput 的必填 role（此前填 {} 会让整项目 typecheck 非零）。
  const prepared: PreparedDataset[] = rebuilt.map((b) => ({
    input: {
      id: b.id,
      role: String(b.role || ''),
      name: String(b.name || ''),
      columns: b.columns,
      rows: b.rows,
      mapping: b.mapping || null
    },
    columns: b.columns,
    rows: b.rows,
    source: null
  }))
  const sources = Array.isArray(current.inputs.sources) ? current.inputs.sources : []
  const inputs = inputsPayload(report, prepared, sources)
  writeJsonAtomic(reportFileOf(reportsDir, id), report)
  writeJsonAtomic(inputsFileOf(reportsDir, id), inputs)
  const changed = checkSources(reportsDir, id)
  return { report, inputs, stale: changed.length > 0, changed, reportsDir }
}

/* ------------------------------ 导出 ------------------------------ */

export interface ExportReportResult {
  format: string
  fileName: string
  filePath: string
  bytes: number
}

function csvEscapeCell(value: unknown): string {
  const s = String(value == null ? '' : value)
  if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"'
  return s
}

export function exportReport(reportId: string, format?: string, options?: ReportRunnerOptions): ExportReportResult {
  const core = loadReportCore(options?.ecommerceDir)
  const reportsDir = resolveReportsDir(options)
  const id = normalizeReportId(reportId)
  const rawFmt = String(format == null ? '' : format).trim().toLowerCase()
  const fmt = rawFmt === '' ? 'md' : rawFmt === 'markdown' ? 'md' : rawFmt
  if (fmt !== 'md' && fmt !== 'csv' && fmt !== 'xlsx') {
    throw new ReportError('EXPORT_FORMAT_INVALID', `导出格式不支持：${String(format)}（仅支持 md / csv / xlsx）`)
  }
  const reportFile = reportFileOf(reportsDir, id)
  if (!fs.existsSync(reportFile)) throw new ReportError('REPORT_NOT_FOUND', `找不到报告：${id}`)
  const report = readJsonFile(reportFile, 'REPORT_NOT_FOUND', '报告')
  const ext = fmt
  const fileName = `report-${id}.${ext}`
  const dir = resolveExportsDir(options)
  fs.mkdirSync(dir, { recursive: true })
  const filePath = path.join(dir, fileName)
  let buf: Buffer
  if (fmt === 'md') {
    buf = Buffer.from(String(core.toMarkdown(report)), 'utf8')
  } else if (fmt === 'csv') {
    const rows = core.toCsvRows(report) as string[][]
    const text = rows.map((r) => r.map((c) => csvEscapeCell(c)).join(',')).join('\r\n') + '\r\n'
    buf = Buffer.from('\uFEFF' + text, 'utf8')
  } else {
    const rows = core.toCsvRows(report) as string[][]
    const bytes = buildXlsxBytes({
      fileName,
      sheets: [{ name: '经营报告', columns: rows[0] || [], rows: rows.slice(1) }]
    })
    buf = Buffer.from(bytes)
  }
  fs.writeFileSync(filePath, buf)
  return { format: fmt, fileName, filePath, bytes: buf.length }
}

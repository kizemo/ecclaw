import fs from 'node:fs'
import path from 'node:path'
import { paths } from '../paths'
import { extractXlsxFirstSheetFromBytes } from '../document-preview'
import { buildCsvContent, buildXlsxBytes } from '../platform-actions'
import {
  correctPersistedCategory,
  confirmPersistedBudget,
  confirmPersistedKeep,
  createPersistedJob,
  defaultJobsDir,
  estimatePersistedJob,
  excludePersistedPage,
  exportPersistedJob,
  keepPersistedPage,
  listPersistedJobs,
  pausePersistedJob,
  previewPersistedJob,
  readPersistedJob,
  restorePersistedPage,
  resumePersistedJob,
  runPersistedJob,
  startPersistedJob,
  terminatePersistedJob,
  RunnerOptions
} from './link-plan-runner'
import type {
  EcommerceLinkPlanCategoryOutcome,
  EcommerceLinkPlanConfirmKeepOutcome,
  EcommerceLinkPlanCreateInput,
  EcommerceLinkPlanExportOutcome,
  EcommerceLinkPlanJobOutcome,
  EcommerceLinkPlanListOutcome,
  EcommerceLinkPlanMeta,
  EcommerceLinkPlanPageOutcome,
  EcommerceLinkPlanPreviewOutcome,
  EcommerceLinkPlanReadOutcome,
  EcommerceLinkPlanRunOutcome,
  EcommerceLinkPlanTableOutcome
} from '../../shared/types'

/**
 * E6b：电商工具箱 · 词根/链接企划面板主进程落地层。
 *
 * - 业务逻辑在 resources/ecommerce/core/link-plan.cjs，落盘/状态机由 link-plan-runner.ts 提供；
 * - 本文件把 runner 能力包成面板 IPC 需要的 outcome 对象（业务错误转 {ok:false,code,message}，不跨 IPC 抛）；
 * - 离线夹具：环境变量 ECCLAW_LINKPLAN_FIXTURE=1 时注入确定性 mock callModel（与 tools/fixtures/ecommerce/e4-plan-e2e.mjs
 *   同一套规则），仅供沙箱 GUI 回归套件使用，绝不发起真实模型外呼；
 * - 导出文件写到 <state>/ecommerce/exports/（xlsx = platform-actions.buildXlsxBytes，csv = buildCsvContent）。
 */

type Job = Record<string, any>

const FIXTURE_ENV = 'ECCLAW_LINKPLAN_FIXTURE'

function errorOf(err: unknown): { code: string; message: string } {
  const e = err as { code?: string; message?: string } | null
  return {
    code: e && e.code ? String(e.code) : 'LINKPLAN_ERROR',
    message: e && e.message ? String(e.message) : String(err)
  }
}

/* --------------------------- 离线夹具 mock --------------------------- */

const FIXTURE_ORDER: Array<[string, string]> = [
  ['大容量', '属性'],
  ['儿童', '人群'],
  ['礼物', '场景'],
  ['便携', '属性'],
  ['保温杯', '品类']
]

function fixtureSplitRoots(keyword: string): Array<{ r: string; t: string }> {
  const parts: Array<{ r: string; t: string }> = []
  let rest = keyword
  for (const [root, type] of FIXTURE_ORDER) {
    if (rest.includes(root)) {
      parts.push({ r: root, t: type })
      rest = rest.replace(root, '')
    }
  }
  if (rest) parts.push({ r: rest, t: '属性' })
  return parts
}

function fixtureDemandType(root: string): string {
  if (root.includes('大容量') || root.includes('便携')) return '属性'
  if (root.includes('儿童')) return '人群'
  if (root.includes('礼物')) return '场景'
  if (root.includes('保温杯')) return '品类'
  return '属性'
}

function fixturePlanTemplate(category: string): Job {
  return {
    版本: 'MARKETING_PLAN_V1',
    商品定义: category,
    总主张: {
      主标题: '一整天都暖和',
      副标题: '便携不漏水',
      用户受益: '随时喝热水',
      竞争理由: '双层真空锁温',
      证据标签: ['材质']
    },
    论点数量: 6,
    论点: Array.from({ length: 6 }, (_, i) => ({
      角色: i < 2 ? '结果利益' : i < 4 ? '竞争差异' : '决策保障',
      短标题: '短标题' + (i + 1),
      明确解释: '解释' + (i + 1),
      支撑理由: '理由',
      论据: ['论据'],
      证据需求: ['证据'],
      视觉证明: '图'
    })),
    场景承接: [{ 短文案: '通勤路上' }]
  }
}

function fixtureCallModel(request: { promptId: string; input: any }): Promise<string> {
  const input = request && typeof request.input === 'object' && request.input ? request.input : {}
  if (request.promptId === 'linkmatrix-keyword-root') {
    const map: Record<string, unknown> = {}
    for (const keyword of input.keywords || []) map[String(keyword)] = fixtureSplitRoots(String(keyword))
    return Promise.resolve(JSON.stringify(map))
  }
  if (request.promptId === 'linkmatrix-demand-classify') {
    const map: Record<string, unknown> = {}
    for (const root of input.roots || []) map[String(root)] = fixtureDemandType(String(root))
    return Promise.resolve(JSON.stringify(map))
  }
  if (request.promptId === 'linkmatrix-selling-brief') {
    const map: Record<string, unknown> = {}
    for (const combo of input.combos || [])
      map[String(combo.comboId)] = fixturePlanTemplate(String(input.category || '保温杯'))
    return Promise.resolve('```json\n' + JSON.stringify(map) + '\n```')
  }
  return Promise.reject(new Error(`unexpected prompt: ${String(request.promptId)}`))
}

export function linkPlanFixtureEnabled(): boolean {
  return process.env[FIXTURE_ENV] === '1'
}

function panelOptions(): RunnerOptions {
  const options: RunnerOptions = {}
  if (linkPlanFixtureEnabled()) options.callModel = fixtureCallModel
  return options
}

/* ------------------------------ 基础动作 ------------------------------ */

export function linkPlanMeta(): EcommerceLinkPlanMeta {
  return {
    columns: [
      '链接编号',
      '搜索关键词',
      '词根',
      '词根需求类型',
      '组合编号',
      '类目',
      '商品定位',
      '目标人群',
      '核心卖点',
      '场景切入',
      '主标题',
      '副标题',
      '用户受益',
      '竞争理由',
      '证据标签',
      '论点数量',
      '售卖企划',
      '售卖企划版本',
      '上架状态',
      '备注'
    ],
    demandTypes: ['品类', '属性', '人群', '功能', '场景', '风格', '品牌', '定制'],
    limits: { pageRows: 100, segmentRows: 100, maxRows: 100, allRows: 20000 },
    statuses: ['draft', 'estimated', 'running', 'paused', 'reviewing', 'done', 'failed', 'terminated'],
    prompts: ['linkmatrix-keyword-root', 'linkmatrix-demand-classify', 'linkmatrix-selling-brief'],
    fixture: linkPlanFixtureEnabled(),
    jobsDir: defaultJobsDir()
  }
}

export function linkPlanList(): EcommerceLinkPlanListOutcome {
  try {
    return { ok: true, jobsDir: defaultJobsDir(), jobs: listPersistedJobs(panelOptions()) }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, jobsDir: defaultJobsDir(), jobs: [], code: e.code, message: e.message }
  }
}

export function linkPlanRead(jobId: string): EcommerceLinkPlanReadOutcome {
  try {
    return { ok: true, job: readPersistedJob(panelOptions(), String(jobId ?? '')), jobsDir: defaultJobsDir() }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/** 读取本机 xlsx 首个工作表 → {sheetName, columns, rows}（只读本地文件，不联网） */
export async function linkPlanReadTable(input: { path?: string }): Promise<EcommerceLinkPlanTableOutcome> {
  const raw = input && typeof input === 'object' ? String(input.path ?? '') : ''
  const file = raw.trim()
  if (!file) return { ok: false, code: 'FILE_REQUIRED', message: '请填写表格文件路径（.xlsx）' }
  if (!/\.xlsx$/i.test(file)) return { ok: false, code: 'FILE_TYPE_INVALID', message: '只支持 .xlsx 文件' }
  try {
    const stat = fs.statSync(file)
    if (!stat.isFile()) return { ok: false, code: 'FILE_INVALID', message: '路径不是文件' }
    if (stat.size > 20 * 1024 * 1024) return { ok: false, code: 'FILE_TOO_LARGE', message: '文件过大（>20MB）' }
    const first = await extractXlsxFirstSheetFromBytes(fs.readFileSync(file))
    return {
      ok: true,
      sheetName: first.sheetName,
      columns: first.columns,
      rows: first.rows,
      rowCount: first.rows.length
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

function toTableRaw(input: any): unknown {
  if (!input || typeof input !== 'object') return undefined
  if (Array.isArray(input.columns) && Array.isArray(input.rows)) {
    return { sheets: [{ name: String(input.name || 'Sheet1'), columns: input.columns, rows: input.rows }] }
  }
  if (Array.isArray(input.sheets)) return input
  return undefined
}

export function linkPlanCreate(input: EcommerceLinkPlanCreateInput): EcommerceLinkPlanJobOutcome {
  const src = input && typeof input === 'object' ? (input as any) : {}
  const tables: Record<string, unknown> = { keywords: toTableRaw(src.keywordsTable) }
  const market = toTableRaw(src.marketTable)
  if (market) tables.market = market
  const spec: Record<string, unknown> = {
    category: src.category,
    tables,
    sources: src.sources && typeof src.sources === 'object' ? src.sources : {},
    options: src.options && typeof src.options === 'object' ? src.options : {}
  }
  if (src.jobId !== undefined && src.jobId !== null && String(src.jobId).trim() !== '') {
    spec.jobId = String(src.jobId).trim()
  }
  try {
    const job = createPersistedJob(panelOptions(), spec)
    return { ok: true, job }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function linkPlanEstimate(jobId: string): EcommerceLinkPlanJobOutcome {
  try {
    return { ok: true, job: estimatePersistedJob(panelOptions(), String(jobId ?? '')) }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function linkPlanConfirm(jobId: string, confirmation: Record<string, unknown>): EcommerceLinkPlanJobOutcome {
  try {
    return {
      ok: true,
      job: confirmPersistedBudget(panelOptions(), String(jobId ?? ''), confirmation || {})
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function linkPlanStart(jobId: string): EcommerceLinkPlanJobOutcome {
  try {
    return { ok: true, job: startPersistedJob(panelOptions(), String(jobId ?? '')) }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export async function linkPlanRun(jobId: string): Promise<EcommerceLinkPlanRunOutcome> {
  try {
    const out = await runPersistedJob(panelOptions(), String(jobId ?? ''))
    return { ok: out.ok === true, outcome: String(out.outcome || ''), job: out.job as Job }
  } catch (err) {
    const e = errorOf(err)
    // 失败时尽量回读最新任务态，便于界面刷新
    let job: Job | undefined
    try {
      job = readPersistedJob(panelOptions(), String(jobId ?? ''))
    } catch {
      job = undefined
    }
    return { ok: false, code: e.code, message: e.message, job }
  }
}

export function linkPlanPause(jobId: string): EcommerceLinkPlanJobOutcome {
  try {
    return { ok: true, job: pausePersistedJob(panelOptions(), String(jobId ?? '')) }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function linkPlanResume(jobId: string): EcommerceLinkPlanJobOutcome {
  try {
    return { ok: true, job: resumePersistedJob(panelOptions(), String(jobId ?? '')) }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function linkPlanTerminate(jobId: string, reason?: string): EcommerceLinkPlanJobOutcome {
  try {
    return {
      ok: true,
      job: terminatePersistedJob(panelOptions(), String(jobId ?? ''), typeof reason === 'string' ? reason : undefined)
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ 人工复核 ------------------------------ */

export function linkPlanPreview(jobId: string, page?: number): EcommerceLinkPlanPreviewOutcome {
  try {
    const preview = previewPersistedJob(panelOptions(), String(jobId ?? ''), page)
    return { ok: true, preview }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function linkPlanCorrectCategory(jobId: string, category: string): EcommerceLinkPlanCategoryOutcome {
  try {
    const result = correctPersistedCategory(panelOptions(), String(jobId ?? ''), String(category ?? '')) as Job
    if (result && result.ok === true) return { ...result, ok: true } as EcommerceLinkPlanCategoryOutcome
    return {
      ok: false,
      code: result && result.code ? String(result.code) : 'CATEGORY_CORRECTION_FAILED',
      message: result && result.error ? String(result.error) : '类目更正未通过',
      job: result && result.job ? (result.job as Job) : undefined
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function linkPlanPageAction(
  jobId: string,
  action: string,
  pageId: string
): EcommerceLinkPlanPageOutcome {
  const act = String(action || '')
  const pid = String(pageId ?? '')
  try {
    const options = panelOptions()
    const id = String(jobId ?? '')
    const result =
      act === 'keep'
        ? keepPersistedPage(options, id, pid)
        : act === 'exclude'
          ? excludePersistedPage(options, id, pid)
          : act === 'restore'
            ? restorePersistedPage(options, id, pid)
            : null
    if (!result) return { ok: false, code: 'ACTION_INVALID', message: `未知的页面动作：${act}` }
    const r = result as Job
    if (r.ok === true) return { ok: true, ...r } as EcommerceLinkPlanPageOutcome
    return {
      ok: false,
      code: r.code ? String(r.code) : 'PAGE_ACTION_FAILED',
      message: r.error ? String(r.error) : '页面动作未通过'
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function linkPlanConfirmKeep(jobId: string): EcommerceLinkPlanConfirmKeepOutcome {
  try {
    const result = confirmPersistedKeep(panelOptions(), String(jobId ?? '')) as Job
    if (result && result.ok === true) return { ok: true, ...result } as EcommerceLinkPlanConfirmKeepOutcome
    return {
      ok: false,
      code: result && result.code ? String(result.code) : 'CONFIRM_KEEP_FAILED',
      message: result && result.error ? String(result.error) : '确认保留未通过'
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* -------------------------------- 导出 -------------------------------- */

function exportsDir(): string {
  return path.join(paths.openclawStateDir(), 'ecommerce', 'exports')
}

function uniqueName(dir: string, name: string): string {
  const ext = path.extname(name)
  const base = name.slice(0, name.length - ext.length)
  let candidate = name
  let i = 1
  while (fs.existsSync(path.join(dir, candidate))) {
    candidate = `${base}-${i}${ext}`
    i += 1
  }
  return candidate
}

export function linkPlanExport(jobId: string, format?: string): EcommerceLinkPlanExportOutcome {
  const fmt = String(format || 'xlsx').toLowerCase() === 'csv' ? 'csv' : 'xlsx'
  try {
    const req = exportPersistedJob(panelOptions(), String(jobId ?? ''), fmt) as Job
    const input = req && req.input && typeof req.input === 'object' ? req.input : {}
    const dir = exportsDir()
    fs.mkdirSync(dir, { recursive: true })
    const files: Array<{ fileName: string; filePath: string; bytes: number }> = []
    if (fmt === 'xlsx') {
      const workbooks: Job[] = Array.isArray(input.workbooks) ? input.workbooks : []
      for (const wb of workbooks) {
        const rawName = wb && wb.fileName ? String(wb.fileName) : 'link-plan.xlsx'
        const finalName = uniqueName(dir, rawName)
        const buf = Buffer.from(buildXlsxBytes(wb as Job))
        const filePath = path.join(dir, finalName)
        fs.writeFileSync(filePath, buf)
        files.push({ fileName: finalName, filePath, bytes: buf.length })
      }
    } else {
      const tables: Job[] = Array.isArray(input.tables) ? input.tables : []
      for (const table of tables) {
        const rawName = table && table.fileName ? String(table.fileName) : 'link-plan.csv'
        const finalName = uniqueName(dir, rawName)
        const buf = Buffer.from(buildCsvContent(table as Job), 'utf8')
        const filePath = path.join(dir, finalName)
        fs.writeFileSync(filePath, buf)
        files.push({ fileName: finalName, filePath, bytes: buf.length })
      }
    }
    if (!files.length) return { ok: false, code: 'EXPORT_EMPTY', message: '没有可导出的文件' }
    const first = files[0]
    return {
      ok: true,
      format: fmt,
      fileName: first.fileName,
      filePath: first.filePath,
      bytes: files.reduce((n, f) => n + f.bytes, 0),
      files
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/**
 * E10：电商联动工作流 · 运行器（主进程）。
 *
 * 把 workflow-core 的纯状态机接到本机既有能力上：
 *   采集结果（collector-runner 落盘任务）
 *     → 整理去重（关键词表）
 *     → 链接企划（复用 link-plan-panel，预算门先确认）
 *     → 人工复核（复用 link-plan-panel 的「确认保留」）
 *     → 发布队列（复用 searchpush-panel 的本地批次保存）
 *
 * 约定：
 * - 全部读写本机状态目录（paths.openclawStateDir()/ecommerce/**），不联网、不触达真站；
 * - 工作流主体落 `<id>.json`（原子写），事件另落 `<id>.events.jsonl`（只追加）；
 * - 每次外部写入（链接企划创建/确认/运行、发布队列保存）之前，必须已有人工确认门
 *   处于 confirmed 状态；未确认不写；
 * - 任何外部步骤失败都进 failStage（status=failed），不静默吞掉。
 */

import fs from 'node:fs'
import path from 'node:path'
import { paths } from '../../paths'
import * as core from './workflow-core'
import type { Workflow, WorkflowEvent } from './workflow-core'
import { readCollectJob } from '../collector-runner'
import {
  linkPlanCreate,
  linkPlanEstimate,
  linkPlanConfirm,
  linkPlanStart,
  linkPlanRun,
  linkPlanRead,
  linkPlanConfirmKeep
} from '../link-plan-panel'
import { searchpushSaveBatch } from '../searchpush-panel'

export interface WorkflowRunnerOptions {
  workflowsDir?: string
  collectJobsDir?: string
  now?: () => number
}

const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/
const MAX_KEYWORDS = 2000
const RUN_MAX_STEPS = 24

export function defaultWorkflowsDir(): string {
  return path.join(paths.openclawStateDir(), 'ecommerce', 'workflows')
}

function dirOf(options: WorkflowRunnerOptions = {}): string {
  return path.resolve(options.workflowsDir ?? defaultWorkflowsDir())
}

function nowOf(options: WorkflowRunnerOptions = {}): number {
  return typeof options.now === 'function' ? Math.floor(options.now()) : Date.now()
}

export function validateWorkflowId(id: string): string {
  const value = String(id ?? '')
  if (!SAFE_ID.test(value)) throw core.coreError('WF_ID_INVALID', `非法工作流 id：${value}`)
  return value
}

export function workflowFile(id: string, options: WorkflowRunnerOptions = {}): string {
  return path.join(dirOf(options), `${validateWorkflowId(id)}.json`)
}

export function workflowEventsFile(id: string, options: WorkflowRunnerOptions = {}): string {
  return path.join(dirOf(options), `${validateWorkflowId(id)}.events.jsonl`)
}

function atomicWriteJson(file: string, data: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

function readJson(file: string): Workflow {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as Workflow
}

export function loadWorkflow(id: string, options: WorkflowRunnerOptions = {}): Workflow {
  const file = workflowFile(id, options)
  if (!fs.existsSync(file)) throw core.coreError('WF_NOT_FOUND', `工作流不存在：${String(id ?? '')}`)
  const wf = readJson(file)
  if (!wf || typeof wf !== 'object' || wf.schema !== core.SCHEMA) {
    throw core.coreError('WF_STORE_INVALID', '工作流文件格式不合法')
  }
  return wf
}

export function workflowExists(id: string, options: WorkflowRunnerOptions = {}): boolean {
  try {
    return fs.existsSync(workflowFile(id, options))
  } catch {
    return false
  }
}

export function listWorkflowIds(options: WorkflowRunnerOptions = {}): string[] {
  const dir = dirOf(options)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.json') && !name.includes('.tmp-') && SAFE_ID.test(name.slice(0, -5)))
    .map((name) => name.slice(0, -5))
}

export function listWorkflows(options: WorkflowRunnerOptions = {}): Workflow[] {
  const out: Workflow[] = []
  for (const id of listWorkflowIds(options)) {
    try {
      out.push(loadWorkflow(id, options))
    } catch {
      /* 跳过损坏文件 */
    }
  }
  out.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0) || String(b.id).localeCompare(String(a.id)))
  return out
}

/** 事件日志只追加：按事件 seq 比对已落盘最大序号，仅追加其后的新事件 */
function syncEventLog(wf: Workflow, options: WorkflowRunnerOptions = {}): void {
  const file = workflowEventsFile(wf.id, options)
  let maxSeq = 0
  if (fs.existsSync(file)) {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
    for (const line of lines) {
      if (!line.trim()) continue
      try {
        const parsed = JSON.parse(line) as WorkflowEvent
        const seq = Number(parsed && parsed.seq)
        if (Number.isFinite(seq) && seq > maxSeq) maxSeq = seq
      } catch {
        /* 损坏行忽略，不影响追加 */
      }
    }
  }
  const fresh = wf.events.filter((ev) => Number(ev.seq) > maxSeq)
  if (!fresh.length) return
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.appendFileSync(file, fresh.map((ev) => JSON.stringify(ev)).join('\n') + '\n', 'utf8')
}

export function saveWorkflow(wf: Workflow, options: WorkflowRunnerOptions = {}): Workflow {
  validateWorkflowId(wf.id)
  atomicWriteJson(workflowFile(wf.id, options), wf)
  syncEventLog(wf, options)
  return wf
}

export function readWorkflowEvents(id: string, options: WorkflowRunnerOptions = {}): WorkflowEvent[] {
  const file = workflowEventsFile(id, options)
  if (!fs.existsSync(file)) return []
  const events: WorkflowEvent[] = []
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (!line.trim()) continue
    try {
      const ev = JSON.parse(line) as WorkflowEvent
      if (ev && typeof ev === 'object' && Number.isFinite(Number(ev.seq))) events.push(ev)
    } catch {
      /* 跳过损坏行 */
    }
  }
  return events
}

function generateWorkflowId(options: WorkflowRunnerOptions = {}): string {
  for (let i = 0; i < 8; i += 1) {
    const id = `wf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    if (!workflowExists(id, options)) return id
  }
  throw core.coreError('WF_ID_EXHAUSTED', '无法生成不冲突的工作流 id')
}

export interface CreateWorkflowInput {
  collectJobId?: unknown
  category?: unknown
  name?: unknown
  options?: unknown
}

export function createWorkflow(input: CreateWorkflowInput, options: WorkflowRunnerOptions = {}): Workflow {
  const src = input && typeof input === 'object' ? input : {}
  const collectJobId = String(src.collectJobId ?? '').trim()
  const category = String(src.category ?? '').trim()
  const name = typeof src.name === 'string' ? src.name.trim() : ''
  const opts =
    src.options && typeof src.options === 'object' && !Array.isArray(src.options)
      ? (src.options as Record<string, unknown>)
      : {}
  const wf = core.createWorkflow({
    id: generateWorkflowId(options),
    collectJobId,
    category,
    name: name || undefined,
    options: opts,
    now: nowOf(options)
  })
  return saveWorkflow(wf, options)
}

/* ------------------------------ 关键词整理 ------------------------------ */

const KEYWORD_KEYS = ['商品关键词', '搜索关键词', '关键词', '搜索词', '热词', '核心词']

function pickKeyword(row: Record<string, unknown>, columns: string[]): string {
  const keys = Object.keys(row)
  for (const candidate of KEYWORD_KEYS) {
    if (typeof row[candidate] === 'string' && String(row[candidate]).trim()) return String(row[candidate]).trim()
  }
  for (const key of keys) {
    if (key !== '排名' && key.includes('词') && typeof row[key] === 'string' && String(row[key]).trim()) {
      return String(row[key]).trim()
    }
  }
  for (const col of columns) {
    if (typeof row[col] === 'string' && String(row[col]).trim()) return String(row[col]).trim()
  }
  return ''
}

export function extractKeywordsFromRows(
  rows: unknown,
  columns: unknown
): Array<{ keyword: string; row: number }> {
  const list = Array.isArray(rows) ? rows : []
  const cols = Array.isArray(columns) ? columns.map((c) => String(c ?? '')) : []
  const seen = new Set<string>()
  const out: Array<{ keyword: string; row: number }> = []
  for (let i = 0; i < list.length && out.length < MAX_KEYWORDS; i += 1) {
    const item = list[i]
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const keyword = pickKeyword(item as Record<string, unknown>, cols)
    if (!keyword || seen.has(keyword)) continue
    seen.add(keyword)
    out.push({ keyword, row: i + 1 })
  }
  return out
}

function readJob(options: WorkflowRunnerOptions, jobId: string): Record<string, any> | null {
  const out = options.collectJobsDir
    ? readCollectJob(jobId, { jobsDir: options.collectJobsDir })
    : readCollectJob(jobId)
  if (!out || out.ok !== true || !out.job) return null
  return out.job as unknown as Record<string, any>
}

/* ------------------------------ 单步推进 ------------------------------ */

async function stepIngest(wf: Workflow, options: WorkflowRunnerOptions, now: number): Promise<boolean> {
  const jobId = wf.input.collectJobId
  const out = options.collectJobsDir ? readCollectJob(jobId, { jobsDir: options.collectJobsDir }) : readCollectJob(jobId)
  if (!out || out.ok !== true || !out.job) {
    const code = out && out.code ? String(out.code) : 'COLLECT_NOT_FOUND'
    const message = out && out.message ? String(out.message) : `采集任务不存在或不可读：${jobId}`
    core.failStage(wf, 'ingest', code, message, now)
    return true
  }
  const job = out.job as unknown as Record<string, any>
  const rowCount = Array.isArray(job.rows) ? job.rows.length : 0
  const kind = String(job.kind ?? '')
  core.completeStage(
    wf,
    'ingest',
    {
      note: `读取采集任务 ${jobId}（${kind || '未知类型'}）：${rowCount} 行`,
      artifacts: { collectJobId: jobId, collectKind: kind }
    },
    now
  )
  return true
}

function stepOrganize(wf: Workflow, options: WorkflowRunnerOptions, now: number): boolean {
  const job = readJob(options, wf.input.collectJobId)
  if (!job) {
    core.failStage(wf, 'organize', 'COLLECT_NOT_FOUND', `采集任务已不可读：${wf.input.collectJobId}`, now)
    return true
  }
  const keywords = extractKeywordsFromRows(job.rows, job.columns)
  if (!keywords.length) {
    core.failStage(wf, 'organize', 'WF_KEYWORDS_EMPTY', '采集结果里没有可整理的关键词', now)
    return true
  }
  core.completeStage(
    wf,
    'organize',
    {
      note: `整理去重得到 ${keywords.length} 个关键词`,
      artifacts: { keywords, keywordsCount: keywords.length }
    },
    now
  )
  return true
}

async function stepPlan(wf: Workflow, options: WorkflowRunnerOptions, now: number): Promise<boolean> {
  let planJobId = wf.artifacts.planJobId
  if (!planJobId) {
    const keywords = Array.isArray(wf.artifacts.keywords) ? wf.artifacts.keywords : []
    const planOptions: { pageCategory?: string; hotWordCategory?: string; userCategory?: string } = {}
    const rawOptions = wf.input.options && typeof wf.input.options === 'object' ? wf.input.options : {}
    for (const key of ['pageCategory', 'hotWordCategory', 'userCategory'] as const) {
      if (typeof rawOptions[key] === 'string') planOptions[key] = String(rawOptions[key])
    }
    const created = linkPlanCreate({
      category: wf.input.category,
      keywordsTable: {
        columns: ['搜索关键词'],
        rows: keywords.map((k) => [String(k.keyword)])
      },
      sources: { collectJobId: wf.input.collectJobId, workflowId: wf.id } as unknown as { pageCategory?: string; hotWordCategory?: string; userCategory?: string },
      options: planOptions
    })
    if (!created.ok || !created.job) {
      core.failStage(
        wf,
        'plan',
        created.code ? String(created.code) : 'WF_PLAN_CREATE_FAILED',
        created.message ? String(created.message) : '创建链接企划任务失败',
        now
      )
      return true
    }
    const createdJob = created.job as Record<string, any>
    planJobId = String(createdJob.jobId ?? createdJob.id ?? '').trim()
    if (!planJobId) {
      core.failStage(wf, 'plan', 'WF_PLAN_CREATE_FAILED', '链接企划任务缺少 id', now)
      return true
    }
    const estimated = linkPlanEstimate(planJobId)
    if (!estimated.ok || !estimated.job) {
      core.failStage(
        wf,
        'plan',
        estimated.code ? String(estimated.code) : 'WF_PLAN_ESTIMATE_FAILED',
        estimated.message ? String(estimated.message) : '链接企划估算失败',
        now
      )
      return true
    }
    const estJob = estimated.job as Record<string, any>
    wf.artifacts.planJobId = planJobId
    wf.artifacts.planStatus = String(estJob.status ?? 'estimated')
    core.requestGate(
      wf,
      'budget',
      {
        planJobId,
        planStatus: wf.artifacts.planStatus,
        category: wf.input.category,
        keywordsCount: wf.artifacts.keywordsCount,
        estimate: estJob.budget ?? null,
        estimateFingerprint: String(estJob.estimateFingerprint ?? '')
      },
      now
    )
    return true
  }

  const budgetGate = wf.gates.budget
  if (!budgetGate || budgetGate.status !== 'confirmed') return false

  if (wf.artifacts.planStatus === 'estimated') {
    const confirmation = { ...(budgetGate.confirmation || {}), confirmedByUser: true }
    const confirmed = linkPlanConfirm(planJobId, confirmation)
    if (!confirmed.ok || !confirmed.job) {
      core.failStage(
        wf,
        'plan',
        confirmed.code ? String(confirmed.code) : 'WF_PLAN_CONFIRM_FAILED',
        confirmed.message ? String(confirmed.message) : '确认链接企划预算失败',
        now
      )
      return true
    }
    wf.artifacts.planStatus = String((confirmed.job as Record<string, any>).status ?? 'estimated')
    const started = linkPlanStart(planJobId)
    if (!started.ok || !started.job) {
      core.failStage(
        wf,
        'plan',
        started.code ? String(started.code) : 'WF_PLAN_START_FAILED',
        started.message ? String(started.message) : '启动链接企划失败',
        now
      )
      return true
    }
    wf.artifacts.planStatus = String((started.job as Record<string, any>).status ?? 'running')
  }

  if (wf.artifacts.planStatus === 'running') {
    const ran = await linkPlanRun(planJobId)
    const job = (ran.job || null) as Record<string, any> | null
    const status = String((job && job.status) ?? (ran.ok ? 'reviewing' : 'failed'))
    wf.artifacts.planStatus = status
    if (status === 'failed' || status === 'terminated' || (!ran.ok && status !== 'reviewing' && status !== 'done')) {
      core.failStage(
        wf,
        'plan',
        'WF_PLAN_RUN_FAILED',
        ran.message ? String(ran.message) : `链接企划运行失败（${String(ran.outcome || status || 'failed')}）`,
        now
      )
      return true
    }
  }

  if (wf.artifacts.planStatus === 'reviewing' || wf.artifacts.planStatus === 'done') {
    core.completeStage(
      wf,
      'plan',
      {
        note: `链接企划 ${planJobId} 已生成（状态：${wf.artifacts.planStatus}）`,
        artifacts: { planJobId, planStatus: wf.artifacts.planStatus }
      },
      now
    )
    core.startStage(wf, 'review', now)
    core.requestGate(
      wf,
      'review',
      {
        planJobId,
        planStatus: wf.artifacts.planStatus,
        message: '请到链接企划页人工复核后确认保留'
      },
      now
    )
    return true
  }

  core.failStage(wf, 'plan', 'WF_PLAN_STATUS_UNEXPECTED', `链接企划状态异常：${wf.artifacts.planStatus || '未知'}`, now)
  return true
}

function stepReview(wf: Workflow, options: WorkflowRunnerOptions, now: number): boolean {
  const planJobId = wf.artifacts.planJobId
  const read = linkPlanRead(planJobId)
  if (!read.ok || !read.job) {
    core.failStage(
      wf,
      'review',
      read.code ? String(read.code) : 'WF_PLAN_NOT_FOUND',
      read.message ? String(read.message) : `链接企划任务不存在：${planJobId}`,
      now
    )
    return true
  }
  const current = read.job as Record<string, any>
  const status = String(current.status ?? '')
  if (status === 'reviewing') {
    const keep = linkPlanConfirmKeep(planJobId)
    if (!keep.ok) {
      core.failStage(
        wf,
        'review',
        keep.code ? String(keep.code) : 'WF_REVIEW_KEEP_FAILED',
        keep.message ? String(keep.message) : '确认保留链接企划失败',
        now
      )
      return true
    }
  } else if (status !== 'done') {
    core.failStage(wf, 'review', 'WF_REVIEW_STATUS_INVALID', `链接企划当前状态不可确认保留：${status || '未知'}`, now)
    return true
  }
  wf.artifacts.planStatus = 'done'
  core.completeStage(
    wf,
    'review',
    { note: '人工已确认保留，链接企划定稿', artifacts: { planJobId, planStatus: 'done' } },
    now
  )
  core.startStage(wf, 'queue', now)
  core.requestGate(
    wf,
    'queue',
    {
      planJobId,
      planStatus: 'done',
      waitingFor: 'queue-confirm',
      message: '请填写发布队列批次参数（模式 / 商品 ID / 图片数 / 每商品条数）后确认写入'
    },
    now
  )
  return true
}

function stepQueue(wf: Workflow, options: WorkflowRunnerOptions, now: number): boolean {
  const gate = wf.gates.queue
  if (!gate || gate.status !== 'confirmed') return false
  const confirmation = (gate.confirmation || {}) as Record<string, any>
  const saved = searchpushSaveBatch(confirmation)
  if (!saved.ok || !saved.batch) {
    core.failStage(
      wf,
      'queue',
      saved.code ? String(saved.code) : 'WF_QUEUE_SAVE_FAILED',
      saved.message ? String(saved.message) : '写入发布队列失败',
      now
    )
    return true
  }
  const batch = saved.batch as unknown as Record<string, any>
  const shopFromState =
    saved.state && typeof saved.state === 'object' ? String((saved.state as Record<string, any>).shop ?? '') : ''
  const batchId = String(batch.id ?? '')
  wf.artifacts.queueBatchId = batchId
  wf.artifacts.queueShop = shopFromState
  core.completeStage(
    wf,
    'queue',
    {
      note: `已写入发布队列：批次 ${batchId}（店铺 ${shopFromState || '未知'}）`,
      artifacts: { queueBatchId: batchId, queueShop: shopFromState }
    },
    now
  )
  core.finishWorkflow(wf, now)
  return true
}

async function stepOnce(wf: Workflow, options: WorkflowRunnerOptions): Promise<boolean> {
  const now = nowOf(options)
  if (wf.status === 'draft') {
    core.startWorkflow(wf, now)
    return true
  }
  if (wf.status !== 'running') return false
  const stage = wf.currentStage
  const st = core.stageState(wf, stage)
  if (!st) return false
  if (st.status === 'pending') {
    core.startStage(wf, stage, now)
    return true
  }
  if (st.status !== 'running') return false
  if (stage === 'ingest') return stepIngest(wf, options, now)
  if (stage === 'organize') return stepOrganize(wf, options, now)
  if (stage === 'plan') return stepPlan(wf, options, now)
  if (stage === 'review') return stepReview(wf, options, now)
  if (stage === 'queue') return stepQueue(wf, options, now)
  return false
}

/** 推进到下一个停点（等待确认 / 暂停 / 完成 / 失败 / 终止）；每步都落盘，失败可断点续跑 */
export async function advanceWorkflow(wf: Workflow, options: WorkflowRunnerOptions = {}): Promise<Workflow> {
  assertNotTerminal(wf)
  if (wf.status === 'awaiting_confirm' || wf.status === 'paused') return wf
  const before = JSON.stringify(wf)
  await stepOnce(wf, options)
  if (JSON.stringify(wf) !== before) saveWorkflow(wf, options)
  return wf
}

/** 连续推进，直到遇到等待确认 / 暂停 / 终态，或达到单次步数上限 */
export async function runWorkflow(wf: Workflow, options: WorkflowRunnerOptions = {}): Promise<Workflow> {
  assertNotTerminal(wf)
  for (let i = 0; i < RUN_MAX_STEPS; i += 1) {
    if (wf.status !== 'draft' && wf.status !== 'running') break
    const before = JSON.stringify(wf)
    const changed = await stepOnce(wf, options)
    if (JSON.stringify(wf) !== before) saveWorkflow(wf, options)
    if (!changed) break
  }
  return wf
}

export function assertNotTerminal(wf: Workflow): void {
  if (wf.status === 'done' || wf.status === 'terminated' || wf.status === 'failed') {
    throw core.coreError('WF_STATUS_INVALID', `当前状态不可推进：${core.STATUS_LABELS[wf.status]}`)
  }
}

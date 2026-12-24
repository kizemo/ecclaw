import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { paths } from '../paths'
import { createChatTransport, ecommerceResourcesDir, parseStrictJson } from './model-client'

/**
 * E5：创作工作流主进程落地层。
 *
 * - 纯逻辑在 resources/ecommerce/core/{creative-workflow,fact-guard,video-studio,knowledge-base}.cjs；
 * - 本文件只负责：任务/知识库/档案落盘（<state>/ecommerce/{jobs,archives,knowledge}，原子写）、
 *   模型调用接入（createChatTransport 或注入 callModel）、把 core 的二阶段/详情/事实护栏/知识库/视频串起来；
 * - 不接 IPC（属 E6），不注册 MCP 工具，不发起真实外呼校验；所有模型调用均可被 mock 注入。
 */

type Job = Record<string, any>

export class CreativeRunnerError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'CreativeRunnerError'
    this.code = code
  }
}

export interface CreativeOptions {
  jobsDir?: string
  archivesDir?: string
  knowledgeDir?: string
  ecommerceDir?: string
  promptsDir?: string
  configPath?: string
  eventsFile?: string
  callModel?: (request: { promptId: string; input: unknown; attempt?: number }) => Promise<string>
  fetchImpl?: unknown
  timeoutMs?: number
  now?: string | (() => string)
}

export interface CreativeControl {
  paused?: boolean
  terminated?: boolean
}

const coreCache = new Map<string, Record<string, any>>()

export function defaultEcommerceStateDir(): string {
  return path.join(paths.openclawStateDir(), 'ecommerce')
}
export function defaultJobsDir(): string {
  return path.join(defaultEcommerceStateDir(), 'jobs')
}
export function defaultArchivesDir(): string {
  return path.join(defaultEcommerceStateDir(), 'archives')
}
export function defaultKnowledgeDir(): string {
  return path.join(defaultEcommerceStateDir(), 'knowledge')
}

function resolveDir(options: CreativeOptions): string {
  return path.resolve(options.ecommerceDir ?? ecommerceResourcesDir())
}

/** 用 createRequire 以绝对路径加载 CJS 核心（不依赖 TS 模块 url/filename） */
export function loadCreativeCore(ecommerceDir?: string): Record<string, any> {
  const dir = path.resolve(ecommerceDir ?? ecommerceResourcesDir())
  const cached = coreCache.get(dir)
  if (cached) return cached
  const req = createRequire(path.join(dir, 'ecclaw-anchor.cjs'))
  const core = {
    workflow: req(path.join(dir, 'core', 'creative-workflow.cjs')),
    fact: req(path.join(dir, 'core', 'fact-guard.cjs')),
    video: req(path.join(dir, 'core', 'video-studio.cjs')),
    knowledge: req(path.join(dir, 'core', 'knowledge-base.cjs'))
  }
  coreCache.set(dir, core)
  return core
}

function coreOf(options: CreativeOptions): Record<string, any> {
  return loadCreativeCore(resolveDir(options))
}
function jobsDirOf(options: CreativeOptions): string {
  return path.resolve(options.jobsDir ?? defaultJobsDir())
}
function archivesDirOf(options: CreativeOptions): string {
  return path.resolve(options.archivesDir ?? defaultArchivesDir())
}
function knowledgeDirOf(options: CreativeOptions): string {
  return path.resolve(options.knowledgeDir ?? defaultKnowledgeDir())
}
function nowOf(options: CreativeOptions): string {
  if (typeof options.now === 'function') return options.now()
  if (typeof options.now === 'string') return options.now
  return new Date().toISOString()
}
const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/
function safeId(id: string): string {
  if (!SAFE_ID.test(id)) throw new CreativeRunnerError('JOB_ID_INVALID', `非法 id：${id}`)
  return id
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

function resolveModel(options: CreativeOptions): (req: { promptId: string; input: unknown; attempt?: number }) => Promise<string> {
  if (typeof options.callModel === 'function') return options.callModel
  const transport = createChatTransport({
    ecommerceDir: resolveDir(options),
    promptsDir: options.promptsDir,
    configPath: options.configPath,
    fetchImpl: options.fetchImpl,
    timeoutMs: options.timeoutMs
  } as any)
  return (req) => transport.callModel(req as any)
}

function parseModelResult(text: string): Job {
  const parsed = parseStrictJson(text)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new CreativeRunnerError('MODEL_OUTPUT_INVALID', '模型输出必须是 JSON 对象')
  }
  return parsed as Job
}

/* ------------------------------ 视觉二阶段 ------------------------------ */

function visualFile(options: CreativeOptions, jobId: string): string {
  return path.join(jobsDirOf(options), `visual-${safeId(jobId)}.json`)
}
export function createPersistedVisualJob(options: CreativeOptions, spec: Job): Job {
  const core = coreOf(options)
  const job = core.workflow.createVisualJob({ ...spec, now: spec.now ?? nowOf(options) })
  atomicWriteJson(visualFile(options, job.jobId), job)
  return job
}
export function readPersistedVisualJob(options: CreativeOptions, jobId: string): Job {
  const file = visualFile(options, jobId)
  if (!fs.existsSync(file)) throw new CreativeRunnerError('JOB_NOT_FOUND', `任务不存在：${jobId}`)
  return readJson(file)
}
export function listPersistedVisualJobs(options: CreativeOptions): Job[] {
  const dir = jobsDirOf(options)
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((n) => n.startsWith('visual-') && n.endsWith('.json')).map((n) => readJson(path.join(dir, n)))
}
export function writePersistedVisualJob(options: CreativeOptions, job: Job): Job {
  atomicWriteJson(visualFile(options, String(job.jobId)), job)
  return job
}

/** 第一阶段：调用模型产出恰好 3 个短方案（只出方案不出图） */
export async function buildPersistedVisualShortlist(options: CreativeOptions, jobId: string): Promise<Job> {
  const core = coreOf(options)
  const job = readPersistedVisualJob(options, jobId)
  if (job.stage !== 'shortlist') throw new CreativeRunnerError('STAGE_INVALID', '当前不在方案阶段')
  const promptId = job.task === 'detail' ? 'image-detail-options-brief' : 'image-main-options-brief'
  const text = await resolveModel(options)({
    promptId,
    input: {
      linkId: job.linkId,
      task: job.task,
      ratio: job.options.ratio,
      language: job.options.language,
      negativePrompt: job.options.negativePrompt,
      sourceNotice: job.sourceNotice
    }
  })
  const parsed = parseModelResult(text)
  const plans = parsed.shortPlans ?? parsed.plans
  const next = core.workflow.setShortPlans(job, plans, nowOf(options))
  writePersistedVisualJob(options, next)
  return next
}

export function selectPersistedVisualPlan(options: CreativeOptions, jobId: string, planId: string): Job {
  const core = coreOf(options)
  const next = core.workflow.selectPlan(readPersistedVisualJob(options, jobId), planId, nowOf(options))
  writePersistedVisualJob(options, next)
  return next
}

export function planPersistedVisualShots(options: CreativeOptions, jobId: string, count: number): Job {
  const core = coreOf(options)
  const next = core.workflow.planShots(readPersistedVisualJob(options, jobId), count, nowOf(options))
  writePersistedVisualJob(options, next)
  return next
}

/** 第二阶段：只对选中方案逐张执行；每张落盘一次，支持暂停/继续（已完成不重跑） */
export async function runPersistedVisualShots(
  options: CreativeOptions,
  jobId: string,
  control: CreativeControl = {}
): Promise<{ ok: boolean; job: Job; modelCalls: number }> {
  const core = coreOf(options)
  const wf = core.workflow
  let job = readPersistedVisualJob(options, jobId)
  if (job.stage !== 'final') throw new CreativeRunnerError('PLAN_NOT_SELECTED', '必须先选中方案后再逐张执行')
  if (job.status === 'done') return { ok: true, job, modelCalls: 0 }
  if (job.status === 'paused') {
    job = wf.resumeVisualJob(job, nowOf(options))
    writePersistedVisualJob(options, job)
  }
  job = { ...job, status: 'running' }
  writePersistedVisualJob(options, job)
  let modelCalls = 0
  const model = resolveModel(options)
  for (const shot of wf.pendingShots(job)) {
    if (control.terminated) {
      job = wf.terminateVisualJob(job, nowOf(options))
      writePersistedVisualJob(options, job)
      return { ok: false, job, modelCalls }
    }
    if (control.paused) {
      job = wf.pauseVisualJob(job, nowOf(options))
      writePersistedVisualJob(options, job)
      return { ok: false, job, modelCalls }
    }
    const text = await model({
      promptId: 'image-main-role',
      input: {
        shot,
        selectedPlan: (job.shortPlans || []).find((p: Job) => p.id === job.selectedPlanId) || null,
        sourceNotice: job.sourceNotice
      }
    })
    modelCalls += 1
    const parsed = parseModelResult(text)
    const result = {
      shotId: shot.shotId,
      promptText: String(parsed.promptText ?? parsed.prompt ?? ''),
      ratio: shot.ratio,
      language: shot.language,
      negativePrompt: shot.negativePrompt,
      raw: parsed,
      at: nowOf(options)
    }
    job = wf.markShotDone(job, shot.shotId, result, nowOf(options))
    writePersistedVisualJob(options, job)
  }
  return { ok: job.status === 'done', job, modelCalls }
}

export function pausePersistedVisualJob(options: CreativeOptions, jobId: string): Job {
  const core = coreOf(options)
  const next = core.workflow.pauseVisualJob(readPersistedVisualJob(options, jobId), nowOf(options))
  writePersistedVisualJob(options, next)
  return next
}
export function resumePersistedVisualJob(options: CreativeOptions, jobId: string): Job {
  const core = coreOf(options)
  const next = core.workflow.resumeVisualJob(readPersistedVisualJob(options, jobId), nowOf(options))
  writePersistedVisualJob(options, next)
  return next
}

/* ------------------------------ 详情 5–16 屏 ------------------------------ */

function detailFile(options: CreativeOptions, planId: string): string {
  return path.join(jobsDirOf(options), `detail-${safeId(planId)}.json`)
}
export function createPersistedDetailPlan(options: CreativeOptions, spec: Job): Job {
  const core = coreOf(options)
  const plan = core.workflow.createDetailPlan({ ...spec, now: spec.now ?? nowOf(options) })
  atomicWriteJson(detailFile(options, plan.planId), plan)
  return plan
}
export function readPersistedDetailPlan(options: CreativeOptions, planId: string): Job {
  const file = detailFile(options, planId)
  if (!fs.existsSync(file)) throw new CreativeRunnerError('PLAN_NOT_FOUND', `详情方案不存在：${planId}`)
  return readJson(file)
}
export function writePersistedDetailPlan(options: CreativeOptions, plan: Job): Job {
  atomicWriteJson(detailFile(options, String(plan.planId)), plan)
  return plan
}

/** 详情编辑动作：edit / reorder / remove / copy / merge / bind / lock */
export function editPersistedDetailPlan(options: CreativeOptions, planId: string, action: string, payload: Job = {}): Job {
  const core = coreOf(options)
  const wf = core.workflow
  const plan = readPersistedDetailPlan(options, planId)
  const now = nowOf(options)
  let next: Job
  switch (action) {
    case 'edit':
      next = wf.detailEditScreen(plan, payload.screenId, payload.patch || {}, now)
      break
    case 'reorder':
      next = wf.detailReorderScreen(plan, payload.screenId, payload.toIndex, now)
      break
    case 'remove':
      next = wf.detailRemoveScreen(plan, payload.screenId, now)
      break
    case 'copy':
      next = wf.detailCopyScreen(plan, payload.screenId, now)
      break
    case 'merge':
      next = wf.detailMergeScreens(plan, payload.keepId, payload.removeId, now)
      break
    case 'bind':
      next = wf.detailBindSubjects(plan, payload.subjects, payload.models, now)
      break
    case 'lock':
      next = wf.detailLockStructure(plan, now)
      break
    default:
      throw new CreativeRunnerError('ACTION_INVALID', `未知详情编辑动作：${action}`)
  }
  writePersistedDetailPlan(options, next)
  return next
}

/** 详情批量生成：锁结构后逐屏执行；支持暂停 / 处理未完成页 / 刷新续做（已完成屏不重跑） */
export async function runPersistedDetailBatch(
  options: CreativeOptions,
  planId: string,
  control: CreativeControl = {}
): Promise<{ ok: boolean; plan: Job; modelCalls: number }> {
  const core = coreOf(options)
  const wf = core.workflow
  let plan = readPersistedDetailPlan(options, planId)
  if (!plan.locked) throw new CreativeRunnerError('STRUCTURE_NOT_LOCKED', '锁结构后才能批量生成')
  if (plan.status === 'done') return { ok: true, plan, modelCalls: 0 }
  if (plan.status === 'paused') {
    plan = wf.detailResume(plan, nowOf(options))
    writePersistedDetailPlan(options, plan)
  }
  plan = { ...plan, status: 'running' }
  writePersistedDetailPlan(options, plan)
  let modelCalls = 0
  const model = resolveModel(options)
  for (const screen of wf.detailPendingScreens(plan)) {
    if (control.paused) {
      plan = wf.detailPause(plan, nowOf(options))
      writePersistedDetailPlan(options, plan)
      return { ok: false, plan, modelCalls }
    }
    const text = await model({
      promptId: 'image-detail-role',
      input: { planId: plan.planId, linkId: plan.linkId, screen, subjects: plan.subjects, models: plan.models, sourceNotice: plan.sourceNotice }
    })
    modelCalls += 1
    const parsed = parseModelResult(text)
    plan = wf.detailMarkScreenDone(plan, screen.id, {
      screenId: screen.id,
      promptText: String(parsed.promptText ?? parsed.prompt ?? ''),
      raw: parsed,
      at: nowOf(options)
    }, nowOf(options))
    writePersistedDetailPlan(options, plan)
  }
  return { ok: plan.status === 'done', plan, modelCalls }
}
export function pausePersistedDetailBatch(options: CreativeOptions, planId: string): Job {
  const core = coreOf(options)
  const next = core.workflow.detailPause(readPersistedDetailPlan(options, planId), nowOf(options))
  writePersistedDetailPlan(options, next)
  return next
}
export function resumePersistedDetailBatch(options: CreativeOptions, planId: string): Job {
  const core = coreOf(options)
  const next = core.workflow.detailResume(readPersistedDetailPlan(options, planId), nowOf(options))
  writePersistedDetailPlan(options, next)
  return next
}
export function detailLongPreviewOf(options: CreativeOptions, planId: string): Job {
  const core = coreOf(options)
  return core.workflow.detailLongPreview(readPersistedDetailPlan(options, planId))
}

/* ------------------------------ 事实护栏 ------------------------------ */

function factFile(options: CreativeOptions, draftId: string): string {
  return path.join(jobsDirOf(options), `fact-${safeId(draftId)}.json`)
}
export function createPersistedFactDraft(options: CreativeOptions, draftId: string, input: Job): Job {
  const core = coreOf(options)
  const draft = core.fact.createFactDraft(input)
  const record = { draftId, draft }
  atomicWriteJson(factFile(options, draftId), record)
  return record
}
export function readPersistedFactDraft(options: CreativeOptions, draftId: string): Job {
  const file = factFile(options, draftId)
  if (!fs.existsSync(file)) throw new CreativeRunnerError('DRAFT_NOT_FOUND', `事实草稿不存在：${draftId}`)
  return readJson(file)
}
/** 识别走模型（只产出建议草稿，不直接 approved） */
export async function runPersistedFactIdentification(options: CreativeOptions, draftId: string, input: Job): Promise<Job> {
  const text = await resolveModel(options)({ promptId: 'image-fact-identification', input })
  const parsed = parseModelResult(text)
  const factInput = {
    sourceImage: parsed.sourceImage ?? input?.sourceImage,
    facts: parsed.facts ?? [],
    uncertain: parsed.uncertain ?? [],
    missingImages: parsed.missingImages ?? input?.missingImages ?? []
  }
  return createPersistedFactDraft(options, draftId, factInput)
}
export function requestPersistedFactApproval(options: CreativeOptions, draftId: string): Job {
  const core = coreOf(options)
  const record = readPersistedFactDraft(options, draftId)
  const ticket = core.fact.requestFactApproval(record.draft, { now: nowOf(options), draftId })
  record.ticket = ticket
  atomicWriteJson(factFile(options, draftId), record)
  return ticket
}
function appendEvent(options: CreativeOptions, event: Job): void {
  const file = options.eventsFile ?? path.join(path.dirname(jobsDirOf(options)), 'events.jsonl')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.appendFileSync(file, JSON.stringify(event) + '\n', 'utf8')
}
/** 批准/驳回：写票据 + 事件落盘（同 host-events 的 approval 事件形状，可回放） */
export function approvePersistedFacts(options: CreativeOptions, draftId: string, payload: Job = {}): Job {
  const core = coreOf(options)
  const record = readPersistedFactDraft(options, draftId)
  const approvalId = payload.approvalId ?? record.ticket?.approvalId
  const result = core.fact.approveFacts(record.draft, {
    approvalId,
    confirmedByUser: payload.confirmedByUser,
    ticket: record.ticket,
    eventId: payload.eventId,
    now: nowOf(options)
  })
  record.draft = result.draft
  atomicWriteJson(factFile(options, draftId), record)
  appendEvent(options, result.event)
  return result
}
export function rejectPersistedFacts(options: CreativeOptions, draftId: string, payload: Job = {}): Job {
  const core = coreOf(options)
  const record = readPersistedFactDraft(options, draftId)
  const result = core.fact.rejectFacts(record.draft, { reason: payload.reason, approvalId: payload.approvalId, now: nowOf(options) })
  record.draft = result.draft
  atomicWriteJson(factFile(options, draftId), record)
  appendEvent(options, result.event)
  return result
}
export function replayPersistedApprovalEvents(options: CreativeOptions): Job[] {
  const file = options.eventsFile ?? path.join(path.dirname(jobsDirOf(options)), 'events.jsonl')
  if (!fs.existsSync(file)) return []
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l) as Job)
}
export function qualityCheckText(options: CreativeOptions, text: string): Job {
  return coreOf(options).fact.qualityCheck(text)
}

/* ------------------------------ 知识库 ------------------------------ */

function knowledgeFile(options: CreativeOptions): string {
  return path.join(knowledgeDirOf(options), 'knowledge-base.json')
}
export function savePersistedKnowledge(options: CreativeOptions, kb: Job): Job {
  const core = coreOf(options)
  core.knowledge.validateKnowledge(kb)
  atomicWriteJson(knowledgeFile(options), kb)
  return kb
}
export function loadPersistedKnowledge(options: CreativeOptions): Job {
  const file = knowledgeFile(options)
  if (!fs.existsSync(file)) throw new CreativeRunnerError('KNOWLEDGE_NOT_FOUND', '知识库不存在')
  return readJson(file)
}
export function buildPersistedKnowledgeDraft(options: CreativeOptions, answers: Job): Job {
  return coreOf(options).knowledge.buildGuidedDraft({ ...answers, now: answers?.now ?? nowOf(options) })
}
/** 导入来源（>8 份整批拒收；逐份报错；导入后按 scope 关联） */
export function importPersistedKnowledgeSources(options: CreativeOptions, kb: Job, files: Job[]): Job {
  const core = coreOf(options)
  const result = core.knowledge.importSourceFiles(files)
  if (!result.ok) {
    return { ...result, kb }
  }
  const nextKb = { ...kb, sources: result.imported.map((f: Job) => ({ file: f.file, format: f.format, scope: f.scope, text: f.text })) }
  return { ...result, kb: nextKb }
}
export function injectPersistedKnowledge(options: CreativeOptions, kb: Job, scope: string, opts: Job = {}): Job {
  const core = coreOf(options)
  return core.knowledge.injectScope(kb, scope, opts)
}

/* ------------------------------ 档案与视频台账 ------------------------------ */

export function writePersistedArchive(options: CreativeOptions, entry: Job): Job {
  if (!entry || typeof entry.id !== 'string' || !SAFE_ID.test(entry.id)) {
    throw new CreativeRunnerError('ARCHIVE_ID_INVALID', '档案 id 非法')
  }
  const record = { ...entry, archivedAt: entry.archivedAt ?? nowOf(options) }
  atomicWriteJson(path.join(archivesDirOf(options), `archive-${entry.id}.json`), record)
  return record
}
export function listPersistedArchives(options: CreativeOptions): Job[] {
  const dir = archivesDirOf(options)
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((n) => n.startsWith('archive-') && n.endsWith('.json')).map((n) => readJson(path.join(dir, n)))
}

function videoFile(options: CreativeOptions, taskId: string): string {
  return path.join(jobsDirOf(options), `video-${safeId(taskId)}.json`)
}
export function createPersistedVideoTask(options: CreativeOptions, spec: Job): Job {
  const core = coreOf(options)
  const validated = core.video.validateVideoParams(spec.params || {})
  const task = {
    schemaVersion: core.video.CONTRACT_VERSION,
    taskId: spec.taskId,
    state: 'draft',
    params: spec.params,
    validation: validated,
    mainImages: Array.isArray(spec.mainImages) ? spec.mainImages : [],
    result: null,
    createdAt: nowOf(options)
  }
  atomicWriteJson(videoFile(options, task.taskId), task)
  return task
}
export function readPersistedVideoTask(options: CreativeOptions, taskId: string): Job {
  const file = videoFile(options, taskId)
  if (!fs.existsSync(file)) throw new CreativeRunnerError('TASK_NOT_FOUND', `视频任务不存在：${taskId}`)
  return readJson(file)
}
export function transitionPersistedVideoTask(options: CreativeOptions, taskId: string, to: string): Job {
  const core = coreOf(options)
  const task = readPersistedVideoTask(options, taskId)
  task.state = core.video.transitionTask(task.state, to)
  atomicWriteJson(videoFile(options, taskId), task)
  return task
}
export function validatePersistedVideoStoryboard(options: CreativeOptions, taskId: string, storyboard: Job): Job {
  const core = coreOf(options)
  const task = readPersistedVideoTask(options, taskId)
  return core.video.validateStoryboard(storyboard, { mode: task.params?.mode, audioMode: task.params?.audioMode, mainImages: task.mainImages })
}
export function listPersistedVideoTasks(options: CreativeOptions): Job[] {
  const dir = jobsDirOf(options)
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((n) => n.startsWith('video-') && n.endsWith('.json')).map((n) => readJson(path.join(dir, n)))
}

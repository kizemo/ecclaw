import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { paths } from '../paths'
import {
  createChatTransport,
  ecommerceResourcesDir,
  type ChatTransport
} from './model-client'

/**
 * E4：链接企划 20 列流水线的主进程落地层。
 *
 * - 纯逻辑全部在 resources/ecommerce/core/link-plan.cjs（零宿主依赖）；
 * - 本文件只负责：任务文件落盘（openclaw/.openclaw/ecommerce/jobs/<jobId>.json，原子写）、
 *   模型调用接入（createChatTransport 或注入 callModel）、以及把 core 的状态机/复核动作串起来；
 * - 不接 IPC（E6 才接），不注册 MCP 工具，不联网校验；
 * - 不用 __filename / import.meta.url 定位核心（e2e 以 ESM 方式加载 TS 时二者不可用）。
 */

export type PlanJob = Record<string, unknown>

export interface CoreModule {
  COLUMNS: string[]
  JOB_SCHEMA: string
  createJob: (spec: Record<string, unknown>) => PlanJob
  estimateJob: (job: PlanJob, options?: { now?: string }) => PlanJob
  confirmBudget: (job: PlanJob, confirmation: Record<string, unknown>, now?: string) => PlanJob
  startJob: (job: PlanJob, now?: string) => PlanJob
  pauseJob: (job: PlanJob, now?: string) => PlanJob
  resumeJob: (job: PlanJob, now?: string) => PlanJob
  terminateJob: (job: PlanJob, now?: string, reason?: string) => PlanJob
  runJob: (
    job: PlanJob,
    runtime: Record<string, unknown>
  ) => Promise<{ ok: boolean; outcome: string; job: PlanJob; error?: unknown }>
  previewReview: (job: PlanJob, options?: Record<string, unknown>) => Record<string, unknown>
  reviewCorrectCategory: (job: PlanJob, category: string, now?: string) => Record<string, unknown>
  reviewKeepPage: (job: PlanJob, pageId: string, now?: string) => Record<string, unknown>
  reviewExcludePage: (job: PlanJob, pageId: string, now?: string) => Record<string, unknown>
  reviewRestorePage: (job: PlanJob, pageId: string, now?: string) => Record<string, unknown>
  reviewConfirmKeep: (job: PlanJob, now?: string) => Record<string, unknown>
  buildExportRequests: (job: PlanJob, format: string) => Record<string, unknown>
  toPlanOutput: (job: PlanJob) => Record<string, unknown>
  serializeJob: (job: PlanJob) => string
  deserializeJob: (text: string | Record<string, unknown>) => PlanJob
}

export class RunnerError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'RunnerError'
    this.code = code
  }
}

export interface RunnerOptions {
  jobsDir?: string
  ecommerceDir?: string
  promptsDir?: string
  configPath?: string
  fetchImpl?: typeof fetch
  callModel?: (request: { promptId: string; input: unknown; attempt?: number }) => Promise<string>
  now?: string | (() => string)
  control?: unknown
  timeoutMs?: number
}

export interface JobSummary {
  jobId: string
  status: string
  category: string
  updatedAt: string
}

const JOB_ID_PATTERN = /^[A-Za-z0-9_-][A-Za-z0-9._-]{0,79}$/
const coreCache = new Map<string, CoreModule>()

export function defaultJobsDir(): string {
  return path.join(paths.openclawStateDir(), 'ecommerce', 'jobs')
}

/** 用 createRequire 以绝对路径加载 CJS 核心（路径不依赖 TS 模块自身的 url/filename） */
export function loadLinkPlanCore(ecommerceDir?: string): CoreModule {
  const dir = path.resolve(ecommerceDir ?? ecommerceResourcesDir())
  const cached = coreCache.get(dir)
  if (cached) return cached
  const req = createRequire(path.join(dir, 'ecclaw-anchor.cjs'))
  const core = req(path.join(dir, 'core', 'link-plan.cjs')) as CoreModule
  coreCache.set(dir, core)
  return core
}

function resolveJobsDir(options: RunnerOptions): string {
  return path.resolve(options.jobsDir ?? defaultJobsDir())
}

function resolveEcommerceDir(options: RunnerOptions): string {
  return path.resolve(options.ecommerceDir ?? ecommerceResourcesDir())
}

function validateJobId(jobId: string): string {
  if (!JOB_ID_PATTERN.test(jobId) || jobId.includes('..')) {
    throw new RunnerError('JOB_ID_INVALID', `任务编号不合法：${String(jobId)}`)
  }
  return jobId
}

export function jobFilePath(jobsDir: string, jobId: string): string {
  const safeId = validateJobId(jobId)
  const root = path.resolve(jobsDir)
  const full = path.resolve(root, `${safeId}.json`)
  const rel = path.relative(root, full)
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new RunnerError('JOB_ID_INVALID', '任务文件路径越界')
  }
  return full
}

function nowOf(options: RunnerOptions): string {
  if (typeof options.now === 'function') return options.now()
  if (typeof options.now === 'string' && options.now) return options.now
  return new Date().toISOString()
}

function jobIdOf(job: PlanJob): string {
  const id = job.jobId
  if (typeof id !== 'string' || !id) throw new RunnerError('JOB_ID_INVALID', '任务对象缺少 jobId')
  return validateJobId(id)
}

/** 原子写：同目录临时文件写完后 rename 覆盖，避免半截 JSON */
export function writeJobAtomic(jobsDir: string, job: PlanJob): void {
  const safeId = jobIdOf(job)
  const root = path.resolve(jobsDir)
  fs.mkdirSync(root, { recursive: true })
  const target = jobFilePath(root, safeId)
  const tmp = path.join(
    root,
    `.${safeId}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`
  )
  fs.writeFileSync(tmp, `${JSON.stringify(job, null, 2)}\n`, 'utf8')
  try {
    fs.renameSync(tmp, target)
  } catch (err) {
    try {
      fs.rmSync(tmp, { force: true })
    } catch {
      /* 清理失败不掩盖原始错误 */
    }
    throw err
  }
}

export function readJobFromDisk(jobsDir: string, jobId: string): PlanJob {
  const file = jobFilePath(jobsDir, jobId)
  if (!fs.existsSync(file)) {
    throw new RunnerError('JOB_NOT_FOUND', `任务不存在：${validateJobId(jobId)}`)
  }
  let text: string
  try {
    text = fs.readFileSync(file, 'utf8')
  } catch {
    throw new RunnerError('JOB_READ_FAILED', `任务文件不可读：${validateJobId(jobId)}`)
  }
  const core = loadLinkPlanCore()
  return core.deserializeJob(text)
}

export function listJobsOnDisk(jobsDir: string): JobSummary[] {
  const root = path.resolve(jobsDir)
  if (!fs.existsSync(root)) return []
  const out: JobSummary[] = []
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.json') || entry.name.startsWith('.')) continue
    const jobId = entry.name.slice(0, -5)
    if (!JOB_ID_PATTERN.test(jobId) || jobId.includes('..')) continue
    try {
      const job = readJobFromDisk(root, jobId)
      const stat = fs.statSync(path.join(root, entry.name))
      out.push({
        jobId,
        status: typeof job.status === 'string' ? job.status : '',
        category: typeof job.category === 'string' ? job.category : '',
        updatedAt: stat.mtime.toISOString()
      })
    } catch {
      /* 损坏文件跳过，不让一次列目录挂掉 */
    }
  }
  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

function buildTransport(options: RunnerOptions): ChatTransport {
  return createChatTransport({
    ecommerceDir: resolveEcommerceDir(options),
    promptsDir: options.promptsDir,
    configPath: options.configPath,
    fetchImpl: options.fetchImpl,
    timeoutMs: options.timeoutMs
  })
}

export function resolveCallModel(
  options: RunnerOptions
): (request: { promptId: string; input: unknown; attempt?: number }) => Promise<string> {
  if (typeof options.callModel === 'function') return options.callModel
  const transport = buildTransport(options)
  return (request) => transport.callModel(request)
}

function coreOf(options: RunnerOptions): CoreModule {
  return loadLinkPlanCore(resolveEcommerceDir(options))
}

function jobsDirOf(options: RunnerOptions): string {
  return resolveJobsDir(options)
}

export function createPersistedJob(
  options: RunnerOptions,
  spec: Record<string, unknown>
): PlanJob {
  const core = coreOf(options)
  const job = core.createJob(spec)
  writeJobAtomic(jobsDirOf(options), job)
  return job
}

export function readPersistedJob(options: RunnerOptions, jobId: string): PlanJob {
  const file = jobFilePath(jobsDirOf(options), jobId)
  if (!fs.existsSync(file)) {
    throw new RunnerError('JOB_NOT_FOUND', `任务不存在：${validateJobId(jobId)}`)
  }
  const text = fs.readFileSync(file, 'utf8')
  return coreOf(options).deserializeJob(text)
}

export function listPersistedJobs(options: RunnerOptions): JobSummary[] {
  return listJobsOnDisk(jobsDirOf(options))
}

function persist(options: RunnerOptions, job: PlanJob): PlanJob {
  writeJobAtomic(jobsDirOf(options), job)
  return job
}

export function estimatePersistedJob(options: RunnerOptions, jobId: string): PlanJob {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  const next = core.estimateJob(current, { now: nowOf(options) })
  return persist(options, next)
}

export function confirmPersistedBudget(
  options: RunnerOptions,
  jobId: string,
  confirmation: Record<string, unknown>
): PlanJob {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  const next = core.confirmBudget(current, confirmation, nowOf(options))
  return persist(options, next)
}

export function startPersistedJob(options: RunnerOptions, jobId: string): PlanJob {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  const next = core.startJob(current, nowOf(options))
  return persist(options, next)
}

export async function runPersistedJob(
  options: RunnerOptions,
  jobId: string
): Promise<{ ok: boolean; outcome: string; job: PlanJob; error?: unknown }> {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  const callModel = resolveCallModel(options)
  const result = await core.runJob(current, {
    callModel,
    now: nowOf(options),
    control: options.control
  })
  if (result && result.job) persist(options, result.job)
  return result
}

export function pausePersistedJob(options: RunnerOptions, jobId: string): PlanJob {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  return persist(options, core.pauseJob(current, nowOf(options)))
}

export function resumePersistedJob(options: RunnerOptions, jobId: string): PlanJob {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  return persist(options, core.resumeJob(current, nowOf(options)))
}

export function terminatePersistedJob(
  options: RunnerOptions,
  jobId: string,
  reason?: string
): PlanJob {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  return persist(options, core.terminateJob(current, nowOf(options), reason))
}

export function previewPersistedJob(
  options: RunnerOptions,
  jobId: string,
  page?: number
): Record<string, unknown> {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  return core.previewReview(current, page === undefined ? {} : { page })
}

export function correctPersistedCategory(
  options: RunnerOptions,
  jobId: string,
  category: string
): Record<string, unknown> {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  const result = core.reviewCorrectCategory(current, category, nowOf(options))
  if (result && result.ok === true && result.job) persist(options, result.job as PlanJob)
  return result
}

function pageActionResult(
  options: RunnerOptions,
  jobId: string,
  action: 'keep' | 'exclude' | 'restore',
  pageId: string
): Record<string, unknown> {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  const now = nowOf(options)
  const result =
    action === 'keep'
      ? core.reviewKeepPage(current, pageId, now)
      : action === 'exclude'
        ? core.reviewExcludePage(current, pageId, now)
        : core.reviewRestorePage(current, pageId, now)
  if (result && result.ok === true && result.job) persist(options, result.job as PlanJob)
  return result
}

export function keepPersistedPage(
  options: RunnerOptions,
  jobId: string,
  pageId: string
): Record<string, unknown> {
  return pageActionResult(options, jobId, 'keep', pageId)
}

export function excludePersistedPage(
  options: RunnerOptions,
  jobId: string,
  pageId: string
): Record<string, unknown> {
  return pageActionResult(options, jobId, 'exclude', pageId)
}

export function restorePersistedPage(
  options: RunnerOptions,
  jobId: string,
  pageId: string
): Record<string, unknown> {
  return pageActionResult(options, jobId, 'restore', pageId)
}

export function confirmPersistedKeep(
  options: RunnerOptions,
  jobId: string
): Record<string, unknown> {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  const result = core.reviewConfirmKeep(current, nowOf(options))
  if (result && result.ok === true && result.job) persist(options, result.job as PlanJob)
  return result
}

export function exportPersistedJob(
  options: RunnerOptions,
  jobId: string,
  format: string
): Record<string, unknown> {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  return core.buildExportRequests(current, format)
}

export function planOutputOfPersistedJob(
  options: RunnerOptions,
  jobId: string
): Record<string, unknown> {
  const core = coreOf(options)
  const current = readPersistedJob(options, jobId)
  return core.toPlanOutput(current)
}

import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { ecommerceResourcesDir } from './model-client'
import {
  approvePersistedFacts,
  buildPersistedVisualShortlist,
  createPersistedDetailPlan,
  createPersistedFactDraft,
  createPersistedVisualJob,
  defaultArchivesDir,
  defaultJobsDir,
  detailLongPreviewOf,
  editPersistedDetailPlan,
  listPersistedArchives,
  listPersistedVisualJobs,
  pausePersistedDetailBatch,
  pausePersistedVisualJob,
  planPersistedVisualShots,
  qualityCheckText,
  readPersistedDetailPlan,
  readPersistedFactDraft,
  readPersistedVisualJob,
  rejectPersistedFacts,
  replayPersistedApprovalEvents,
  requestPersistedFactApproval,
  resumePersistedDetailBatch,
  resumePersistedVisualJob,
  runPersistedDetailBatch,
  runPersistedFactIdentification,
  runPersistedVisualShots,
  selectPersistedVisualPlan,
  CreativeControl,
  CreativeOptions
} from './creative-runner'
import type {
  EcommerceCreativeMeta,
  EcommerceCreativeOutcome
} from '../../shared/types'

/**
 * E6c：电商工具箱 · 图像/详情工作台主进程落地层。
 *
 * - 业务能力全部在 creative-runner.ts（E5）+ resources/ecommerce/core/{creative-workflow,fact-guard,reference-detail-ocr-core}.cjs；
 * - 本文件把 runner 能力包成面板 IPC 的 outcome 对象（业务错误转 {ok:false,code,message}，不跨 IPC 抛）；
 * - 离线夹具：环境变量 ECCLAW_CREATIVE_FIXTURE=1 时注入确定性 mock callModel（覆盖 5 条提示词：
 *   image-main-options-brief / image-detail-options-brief / image-main-role / image-detail-role /
 *   image-fact-identification），仅供沙箱 GUI 回归套件使用，绝不发起真实模型外呼；
 * - OCR 走本机 vendor 的 tesseract.js（chi_sim，langPath 指向 resources/ecommerce/vendor/ocr/lang，零网络）；
 * - 画布联动本轮不接（主进程无独立 canvas IPC 入口，canvas-server 走 host-bridge；见 ec-6c-design.md §4）。
 */

type Job = Record<string, any>

const FIXTURE_ENV = 'ECCLAW_CREATIVE_FIXTURE'

export const CREATIVE_PROMPTS = [
  'image-main-options-brief',
  'image-detail-options-brief',
  'image-main-role',
  'image-detail-role',
  'image-fact-identification'
]

const DETAIL_MIN_SCREENS = 5
const DETAIL_MAX_SCREENS = 16
const VISUAL_SHORT_PLAN_COUNT = 3

function errorOf(err: unknown): { code: string; message: string } {
  const e = err as { code?: string; message?: string } | null
  return {
    code: e && e.code ? String(e.code) : 'CREATIVE_ERROR',
    message: e && e.message ? String(e.message) : String(err)
  }
}

/* --------------------------- 离线夹具 mock --------------------------- */

function fixtureCallModel(request: { promptId: string; input: any }): Promise<string> {
  const input = request && typeof request.input === 'object' && request.input ? request.input : {}
  if (request.promptId === 'image-main-options-brief' || request.promptId === 'image-detail-options-brief') {
    const shortPlans = [
      { id: 'P1', title: '方案一 · 主体居中', summary: '主体居中展示，干净背景，突出轮廓' },
      { id: 'P2', title: '方案二 · 场景带入', summary: '日常使用场景，主体占画面主要位置' },
      { id: 'P3', title: '方案三 · 细节特写', summary: '局部细节特写，保留完整商品结构' }
    ]
    return Promise.resolve(JSON.stringify({ shortPlans: shortPlans.slice(0, VISUAL_SHORT_PLAN_COUNT) }))
  }
  if (request.promptId === 'image-main-role') {
    const shot = input.shot || {}
    return Promise.resolve(JSON.stringify({ shotId: shot.shotId || null, promptText: '主图分镜画面：' + String(shot.shotId || '') }))
  }
  if (request.promptId === 'image-detail-role') {
    const screen = input.screen || {}
    return Promise.resolve(
      JSON.stringify({ screenId: screen.id || null, promptText: '详情屏画面：' + String(screen.title || screen.id || '') })
    )
  }
  if (request.promptId === 'image-fact-identification') {
    return Promise.resolve(
      JSON.stringify({
        sourceImage: input.sourceImage || 'subject.png',
        facts: [{ field: '主体形状', value: '圆形环状', evidence: '画面中央外轮廓', visibility: 'visible' }],
        uncertain: [{ field: '材质成分', reason: '图片未标注材质牌号' }],
        missingImages: []
      })
    )
  }
  return Promise.reject(new Error(`unexpected prompt: ${String(request.promptId)}`))
}

export function creativeFixtureEnabled(): boolean {
  return process.env[FIXTURE_ENV] === '1'
}

function panelOptions(): CreativeOptions {
  const options: CreativeOptions = {}
  if (creativeFixtureEnabled()) options.callModel = fixtureCallModel as CreativeOptions['callModel']
  return options
}

/* ------------------------------ 元数据 ------------------------------ */

export function creativeMeta(): EcommerceCreativeMeta {
  return {
    prompts: CREATIVE_PROMPTS.slice(),
    fixture: creativeFixtureEnabled(),
    jobsDir: defaultJobsDir(),
    archivesDir: defaultArchivesDir(),
    limits: {
      shortPlans: VISUAL_SHORT_PLAN_COUNT,
      detailMinScreens: DETAIL_MIN_SCREENS,
      detailMaxScreens: DETAIL_MAX_SCREENS
    }
  }
}

/* ------------------------------ 视觉二阶段 ------------------------------ */

function scanJsonFiles(dir: string, prefix: string): Job[] {
  if (!fs.existsSync(dir)) return []
  const out: Job[] = []
  for (const name of fs.readdirSync(dir)) {
    if (!name.startsWith(prefix) || !name.endsWith('.json')) continue
    try {
      out.push(JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')) as Job)
    } catch {
      /* 跳过损坏文件，列表继续 */
    }
  }
  return out
}

export function creativeListJobs(): EcommerceCreativeOutcome {
  try {
    const jobsDir = defaultJobsDir()
    const archivesDir = defaultArchivesDir()
    const visual = listPersistedVisualJobs(panelOptions())
    const details = scanJsonFiles(jobsDir, 'detail-')
    const facts = scanJsonFiles(jobsDir, 'fact-')
    const videos = scanJsonFiles(jobsDir, 'video-')
    return {
      ok: true,
      jobsDir,
      archivesDir,
      fixture: creativeFixtureEnabled(),
      jobs: { visual, details, facts, videos }
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeCreateVisual(input: Record<string, any>): EcommerceCreativeOutcome {
  const src = input && typeof input === 'object' ? input : {}
  const jobId = String(src.jobId ?? '').trim()
  const linkId = String(src.linkId ?? 'L001').trim() || 'L001'
  const task = String(src.task ?? 'main-image') === 'detail' ? 'detail' : 'main-image'
  const ratio = String(src.ratio ?? '1:1').trim() || '1:1'
  const language = String(src.language ?? '中文简体').trim() || '中文简体'
  try {
    const job = createPersistedVisualJob(panelOptions(), {
      jobId,
      linkId,
      options: { task, ratio, language }
    })
    return { ok: true, job }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export async function creativeShortlist(jobId: string): Promise<EcommerceCreativeOutcome> {
  try {
    const job = await buildPersistedVisualShortlist(panelOptions(), String(jobId ?? ''))
    return { ok: true, job }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeSelectPlan(jobId: string, planId: string): EcommerceCreativeOutcome {
  try {
    const job = selectPersistedVisualPlan(panelOptions(), String(jobId ?? ''), String(planId ?? ''))
    return { ok: true, job }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativePlanShots(jobId: string, count?: number): EcommerceCreativeOutcome {
  const n = typeof count === 'number' && Number.isFinite(count) ? Math.max(1, Math.floor(count)) : 1
  try {
    const job = planPersistedVisualShots(panelOptions(), String(jobId ?? ''), n)
    return { ok: true, job }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

const visualPausePending = new Set<string>()

export async function creativeRunVisual(jobId: string): Promise<EcommerceCreativeOutcome> {
  const id = String(jobId ?? '')
  try {
    const control: CreativeControl = { paused: visualPausePending.has(id) }
    visualPausePending.delete(id)
    const out = await runPersistedVisualShots(panelOptions(), id, control)
    const job = out.job
    return {
      ok: out.ok === true,
      job,
      modelCalls: out.modelCalls,
      code: out.ok === true ? undefined : job && job.status === 'paused' ? 'VISUAL_PAUSED' : 'VISUAL_INCOMPLETE',
      message: out.ok === true ? undefined : job && job.status === 'paused' ? '已暂停（可继续后再次运行）' : '逐张执行未全部完成'
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativePauseVisual(jobId: string): EcommerceCreativeOutcome {
  const id = String(jobId ?? '')
  try {
    const job = readPersistedVisualJob(panelOptions(), id)
    visualPausePending.add(id)
    return { ok: true, job, message: '已请求暂停（下一次运行时生效）' }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeResumeVisual(jobId: string): EcommerceCreativeOutcome {
  const id = String(jobId ?? '')
  visualPausePending.delete(id)
  try {
    let job = readPersistedVisualJob(panelOptions(), id)
    if (job.status === 'paused') job = resumePersistedVisualJob(panelOptions(), id)
    return { ok: true, job }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativePauseVisualPersisted(jobId: string): EcommerceCreativeOutcome {
  try {
    return { ok: true, job: pausePersistedVisualJob(panelOptions(), String(jobId ?? '')) }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ 详情 5–16 屏 ------------------------------ */

function defaultDetailScreens(): Job[] {
  return [
    { id: 'sc-1', title: '首屏主视觉', purpose: '吸引停留', layout: '主图 + 标题', text: '主体实物正面展示' },
    { id: 'sc-2', title: '核心卖点', purpose: '说明用途', layout: '图文左右', text: '密封圈结构与安装位置' },
    { id: 'sc-3', title: '使用场景', purpose: '带入场景', layout: '场景大图', text: '日常使用中的安装效果' },
    { id: 'sc-4', title: '细节展示', purpose: '建立信任', layout: '局部特写', text: '边缘与接口细节实拍' },
    { id: 'sc-5', title: '规格说明', purpose: '辅助决策', layout: '参数表', text: '尺寸与适配型号列表' }
  ]
}

export function creativeCreateDetail(input: Record<string, any>): EcommerceCreativeOutcome {
  const src = input && typeof input === 'object' ? input : {}
  const planId = String(src.planId ?? '').trim()
  const linkId = String(src.linkId ?? 'L001').trim() || 'L001'
  const screens = Array.isArray(src.screens) && src.screens.length > 0 ? src.screens : defaultDetailScreens()
  try {
    const plan = createPersistedDetailPlan(panelOptions(), { planId, linkId, screens })
    return { ok: true, plan }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeEditDetail(planId: string, action: string, payload: Record<string, any>): EcommerceCreativeOutcome {
  try {
    const plan = editPersistedDetailPlan(panelOptions(), String(planId ?? ''), String(action ?? ''), payload || {})
    return { ok: true, plan }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

const detailPausePending = new Set<string>()

export async function creativeRunDetail(planId: string): Promise<EcommerceCreativeOutcome> {
  const id = String(planId ?? '')
  try {
    const control: CreativeControl = { paused: detailPausePending.has(id) }
    detailPausePending.delete(id)
    const out = await runPersistedDetailBatch(panelOptions(), id, control)
    const plan = out.plan
    return {
      ok: out.ok === true,
      plan,
      modelCalls: out.modelCalls,
      code: out.ok === true ? undefined : plan && plan.status === 'paused' ? 'DETAIL_PAUSED' : 'DETAIL_INCOMPLETE',
      message: out.ok === true ? undefined : plan && plan.status === 'paused' ? '已暂停（可继续后再次运行）' : '批量生成未全部完成'
    }
  } catch (err) {
    const e = errorOf(err)
    let plan: Job | undefined
    try {
      plan = readPersistedDetailPlan(panelOptions(), id)
    } catch {
      plan = undefined
    }
    return { ok: false, code: e.code, message: e.message, plan }
  }
}

export function creativePauseDetail(planId: string): EcommerceCreativeOutcome {
  const id = String(planId ?? '')
  try {
    const plan = readPersistedDetailPlan(panelOptions(), id)
    detailPausePending.add(id)
    return { ok: true, plan, message: '已请求暂停（下一次运行时生效）' }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeResumeDetail(planId: string): EcommerceCreativeOutcome {
  const id = String(planId ?? '')
  detailPausePending.delete(id)
  try {
    let plan = readPersistedDetailPlan(panelOptions(), id)
    if (plan.status === 'paused') plan = resumePersistedDetailBatch(panelOptions(), id)
    return { ok: true, plan }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativePauseDetailPersisted(planId: string): EcommerceCreativeOutcome {
  try {
    return { ok: true, plan: pausePersistedDetailBatch(panelOptions(), String(planId ?? '')) }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeLongPreview(planId: string): EcommerceCreativeOutcome {
  try {
    const preview = detailLongPreviewOf(panelOptions(), String(planId ?? ''))
    return { ok: true, preview }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ 事实护栏 ------------------------------ */

const DEFAULT_FACT_SOURCE = 'subject.png'

export function creativeFactDraft(input: Record<string, any>): EcommerceCreativeOutcome {
  const src = input && typeof input === 'object' ? input : {}
  const draftId = String(src.draftId ?? '').trim()
  const sourceImage = String(src.sourceImage ?? DEFAULT_FACT_SOURCE).trim() || DEFAULT_FACT_SOURCE
  try {
    const record = createPersistedFactDraft(panelOptions(), draftId, {
      sourceImage,
      facts: [{ field: '主体形状', value: '圆形环状', evidence: '画面中央外轮廓', visibility: 'visible' }],
      uncertain: [{ field: '材质成分', reason: '图片未标注材质牌号' }],
      missingImages: []
    })
    return { ok: true, record }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export async function creativeFactIdentify(draftId: string, input?: Record<string, any>): Promise<EcommerceCreativeOutcome> {
  const src = input && typeof input === 'object' ? input : {}
  const sourceImage = String(src.sourceImage ?? DEFAULT_FACT_SOURCE).trim() || DEFAULT_FACT_SOURCE
  try {
    const record = await runPersistedFactIdentification(panelOptions(), String(draftId ?? ''), {
      sourceImage,
      missingImages: Array.isArray(src.missingImages) ? src.missingImages : []
    })
    return { ok: true, record }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeFactRequestApproval(draftId: string): EcommerceCreativeOutcome {
  try {
    const ticket = requestPersistedFactApproval(panelOptions(), String(draftId ?? ''))
    return { ok: true, ticket }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeFactApprove(draftId: string, payload: Record<string, any>): EcommerceCreativeOutcome {
  try {
    const result = approvePersistedFacts(panelOptions(), String(draftId ?? ''), payload || {})
    return { ok: true, result }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeFactReject(draftId: string, payload: Record<string, any>): EcommerceCreativeOutcome {
  try {
    const result = rejectPersistedFacts(panelOptions(), String(draftId ?? ''), payload || {})
    return { ok: true, result }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeFactReplay(): EcommerceCreativeOutcome {
  try {
    const events = replayPersistedApprovalEvents(panelOptions())
    return { ok: true, events }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeQualityCheck(text: string): EcommerceCreativeOutcome {
  try {
    const quality = qualityCheckText(panelOptions(), String(text ?? ''))
    return { ok: true, quality }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function creativeReadFactDraft(draftId: string): EcommerceCreativeOutcome {
  try {
    const record = readPersistedFactDraft(panelOptions(), String(draftId ?? ''))
    return { ok: true, record }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ 档案 ------------------------------ */

export function creativeListArchives(): EcommerceCreativeOutcome {
  try {
    return { ok: true, archives: listPersistedArchives(panelOptions()), archivesDir: defaultArchivesDir() }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ OCR ------------------------------ */

export async function creativeOcrReference(input: { path?: string }): Promise<EcommerceCreativeOutcome> {
  const raw = input && typeof input === 'object' ? String(input.path ?? '').trim() : ''
  if (!raw) return { ok: false, code: 'FILE_REQUIRED', message: '请填写图片路径' }
  let stat: fs.Stats
  try {
    stat = fs.statSync(raw)
  } catch {
    return { ok: false, code: 'FILE_NOT_FOUND', message: '图片不存在：' + raw }
  }
  if (!stat.isFile()) return { ok: false, code: 'FILE_INVALID', message: '路径不是文件' }
  if (stat.size > 20 * 1024 * 1024) return { ok: false, code: 'FILE_TOO_LARGE', message: '图片过大（>20MB）' }
  const vendor = path.join(ecommerceResourcesDir(), 'vendor', 'ocr')
  try {
    const vendorReq = createRequire(path.join(vendor, 'node', 'anchor.cjs'))
    const T = vendorReq('tesseract.js')
    const worker = await T.createWorker('chi_sim', 1, {
      langPath: path.join(vendor, 'lang'),
      gzip: true,
      cacheMethod: 'none',
      logger: () => {}
    })
    try {
      const out = await worker.recognize(raw)
      const data = (out && out.data) || {}
      const text = String(data.text || '').replace(/\s+/g, '')
      const ocrCore = createRequire(path.join(ecommerceResourcesDir(), 'ecclaw-anchor.cjs'))(
        path.join(ecommerceResourcesDir(), 'core', 'reference-detail-ocr-core.cjs')
      )
      return {
        ok: true,
        ocr: {
          text,
          confidence: data.confidence ?? null,
          bytes: stat.size,
          limits: ocrCore && ocrCore.LIMITS ? ocrCore.LIMITS : null,
          engine: 'tesseract.js/chi_sim (local vendor)'
        }
      }
    } finally {
      try {
        await worker.terminate()
      } catch {
        /* ignore */
      }
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

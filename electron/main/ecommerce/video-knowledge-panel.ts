import fs from 'node:fs'
import path from 'node:path'
import {
  buildPersistedKnowledgeDraft,
  createPersistedVideoTask,
  defaultArchivesDir,
  defaultEcommerceStateDir,
  defaultJobsDir,
  defaultKnowledgeDir,
  importPersistedKnowledgeSources,
  injectPersistedKnowledge,
  listPersistedArchives,
  listPersistedVideoTasks,
  loadCreativeCore,
  loadPersistedKnowledge,
  readPersistedVideoTask,
  savePersistedKnowledge,
  transitionPersistedVideoTask,
  validatePersistedVideoStoryboard,
  CreativeOptions
} from './creative-runner'
import type { EcommerceVideoKbMeta, EcommerceVideoKbOutcome } from '../../shared/types'

/**
 * E6d：电商工具箱 · 视频工坊 + 知识库主进程面板后端。
 *
 * - 业务能力全部在 creative-runner.ts（E5）+ resources/ecommerce/core/{video-studio,knowledge-base}.cjs（纯逻辑）；
 * - 本文件把 E5 runner + core 能力包成面板 IPC 的统一 outcome（业务错误转 {ok:false,code,message}，不跨 IPC 抛）；
 * - 分镜草稿是本地确定性构造，不调任何模型（零真实外呼）；本文件零网络请求，不 import 任何 http 客户端；
 * - 素材库（<state>/ecommerce/assets/asset-<id>.json）与服务配置状态由本文件自管原子写，不改 creative-runner.ts；
 * - 服务配置状态只回报「本机是否已配置 Key」（configured/source/keyMasked/keyLength），Key 值永不跨 IPC、永不外呼。
 */

type Job = Record<string, any>

const FIXTURE_ENV = 'ECCLAW_CREATIVE_FIXTURE'
const PROVIDER_KEY_ENV = 'ECCLAW_VIDEO_PROVIDER_KEY'
const PROVIDER_NOTE = '「Key 仅保存在本机，面板只读取是否已配置，不读取、不展示 Key 内容」'

const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/
const MODE_ORDER = ['direct', 'assist', 'remix']

/** 知识库 11 字段中文标签（core 只有字段名，标签在本面板维护） */
const KB_FIELD_LABELS: { key: string; label: string }[] = [
  { key: 'knowledgeBaseName', label: '知识库名称' },
  { key: 'productIdentity', label: '产品身份' },
  { key: 'brandIdentity', label: '品牌身份' },
  { key: 'categoryBoundary', label: '品类边界' },
  { key: 'coreAudience', label: '核心受众' },
  { key: 'usageScenarios', label: '使用场景' },
  { key: 'coreSellingPoints', label: '核心功能卖点' },
  { key: 'differentiation', label: '差异化与竞争壁垒' },
  { key: 'copyTone', label: '文案语气' },
  { key: 'visualDesignLogic', label: '视觉设计逻辑' },
  { key: 'complianceElements', label: '合规表达要素' }
]

/** 三作用域中文标签（core 只有作用域 id，标签在本面板维护） */
const KB_SCOPE_LABELS: { id: string; label: string }[] = [
  { id: 'link-positioning', label: '链接定位' },
  { id: 'main-image-prompt', label: '主图提示词' },
  { id: 'detail-page-prompt', label: '详情页提示词' }
]

/** 素材扩展名 → 素材种类（未知扩展名一律 reference） */
const ASSET_KIND_BY_EXT: Record<string, string> = {
  '.jpg': 'image',
  '.jpeg': 'image',
  '.png': 'image',
  '.webp': 'image',
  '.gif': 'image',
  '.mp4': 'video',
  '.mov': 'video',
  '.webm': 'video',
  '.mkv': 'video',
  '.mp3': 'audio',
  '.wav': 'audio',
  '.m4a': 'audio',
  '.aac': 'audio',
  '.flac': 'audio'
}

function errorOf(err: unknown): { code: string; message: string } {
  const e = err as { code?: string; message?: string } | null
  return {
    code: e && e.code ? String(e.code) : 'VIDEOKB_ERROR',
    message: e && e.message ? String(e.message) : String(err)
  }
}

function isPlainObject(value: unknown): value is Job {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function isSafeId(id: string): boolean {
  return SAFE_ID.test(id)
}

/** 面板不需要任何模型调用：不注入 callModel，也不会创建任何 transport（零外呼） */
function panelOptions(): CreativeOptions {
  return {}
}

/** 原子写（tmp + rename），与 creative-runner 同款约定 */
function atomicWriteJson(file: string, data: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

/* ------------------------------ 元数据 ------------------------------ */

function assetsDir(): string {
  return path.join(defaultEcommerceStateDir(), 'assets')
}

function buildVideoKbMeta(core: Record<string, any>): EcommerceVideoKbMeta {
  const video = core.video || {}
  const knowledge = core.knowledge || {}

  const modes = video.MODES || {}
  const modeIds = MODE_ORDER.filter((id) => Object.prototype.hasOwnProperty.call(modes, id))
  for (const id of Object.keys(modes)) if (!modeIds.includes(id)) modeIds.push(id)
  const modeList: EcommerceVideoKbMeta['modes'] = modeIds.map((id) => {
    const spec = modes[id] || {}
    const entry: EcommerceVideoKbMeta['modes'][number] = {
      id: String(spec.id ?? id),
      label: String(spec.label ?? id),
      imageMin: Number(spec.imageMin ?? 0),
      imageMax: Number(spec.imageMax ?? 0),
      videoMin: Number(spec.videoMin ?? 0),
      videoMax: Number(spec.videoMax ?? 0),
      audioMax: Number(spec.audioMax ?? 0),
      requiresAnalysis: spec.requiresAnalysis === true,
      requiresConfirmation: spec.requiresConfirmation === true
    }
    if (spec.referenceFrameMin !== undefined) entry.referenceFrameMin = Number(spec.referenceFrameMin)
    if (spec.referenceFrameMax !== undefined) entry.referenceFrameMax = Number(spec.referenceFrameMax)
    return entry
  })

  const audioModes = video.AUDIO_MODES || {}
  const audioModeList: EcommerceVideoKbMeta['audioModes'] = Object.keys(audioModes).map((id) => {
    const spec = audioModes[id] || {}
    return { id: String(spec.id ?? id), label: String(spec.label ?? id) }
  })

  const routes = video.CREATIVE_ROUTES || {}
  const creativeRoutes: EcommerceVideoKbMeta['creativeRoutes'] = Object.keys(routes).map((id) => {
    const spec = routes[id] || {}
    return {
      id: String(spec.id ?? id),
      label: String(spec.label ?? id),
      description: String(spec.description ?? ''),
      supportedModes: Array.isArray(spec.supportedModes) ? spec.supportedModes.map(String) : []
    }
  })

  const styles = video.STYLE_PROFILES || {}
  const styleProfiles: EcommerceVideoKbMeta['styleProfiles'] = Object.keys(styles).map((id) => {
    const spec = styles[id] || {}
    return {
      id: String(spec.id ?? id),
      label: String(spec.label ?? id),
      description: String(spec.description ?? '')
    }
  })

  const providerModels = video.DEFAULT_PROVIDER_MODELS || {}
  const models: EcommerceVideoKbMeta['models'] = Object.keys(providerModels).map((key) => ({
    key,
    providerModel: String(providerModels[key])
  }))

  const bannedMap = video.BANNED || {}
  const banned: EcommerceVideoKbMeta['banned'] = Object.keys(bannedMap).map((code) => ({
    code,
    label: String((bannedMap[code] || {}).label ?? code)
  }))

  const transitionMap = video.TRANSITIONS || {}
  const transitions: Record<string, string[]> = {}
  for (const key of Object.keys(transitionMap)) {
    const value = transitionMap[key]
    transitions[key] = Array.isArray(value) ? value.map(String) : []
  }

  const scopeFieldMap = knowledge.SCOPE_FIELDS || {}
  const kbScopeFields: Record<string, string[]> = {}
  for (const key of Object.keys(scopeFieldMap)) {
    const value = scopeFieldMap[key]
    kbScopeFields[key] = Array.isArray(value) ? value.map(String) : []
  }

  return {
    fixture: process.env[FIXTURE_ENV] === '1',
    modes: modeList,
    audioModes: audioModeList,
    assetRoles: Array.isArray(video.ASSET_ROLES) ? video.ASSET_ROLES.map(String) : [],
    creativeRoutes,
    styleProfiles,
    resolutions: Array.isArray(video.RESOLUTIONS) ? video.RESOLUTIONS.map(String) : [],
    ratios: Array.isArray(video.RATIOS) ? video.RATIOS.map(String) : [],
    models,
    taskStates: Array.isArray(video.TASK_STATES) ? video.TASK_STATES.map(String) : [],
    terminalStates: Array.isArray(video.TERMINAL_STATES) ? video.TERMINAL_STATES.map(String) : [],
    transitions,
    banned,
    kbFields: KB_FIELD_LABELS.map((item) => ({ ...item })),
    kbScopes: KB_SCOPE_LABELS.map((item) => ({ ...item })),
    kbScopeFields,
    kbLimits: {
      maxSourceFiles: Number(knowledge.MAX_SOURCE_FILES),
      maxSourceChars: Number(knowledge.MAX_SOURCE_CHARS)
    },
    obsidianUrl: String(knowledge.OBSIDIAN_LOCAL_URL ?? ''),
    sourceNotice: String(knowledge.SOURCE_NOTICE ?? ''),
    dirs: {
      jobsDir: defaultJobsDir(),
      knowledgeDir: defaultKnowledgeDir(),
      assetsDir: assetsDir(),
      archivesDir: defaultArchivesDir()
    }
  }
}

export function videokbMeta(): EcommerceVideoKbOutcome {
  try {
    return { ok: true, meta: buildVideoKbMeta(loadCreativeCore()) }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ 视频工坊 ------------------------------ */

export function videokbValidateParams(params: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    const core = loadCreativeCore()
    const result = core.video.validateVideoParams(isPlainObject(params) ? params : {})
    return { ok: true, result }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbCreateTask(input: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    const src = isPlainObject(input) ? input : {}
    const taskId = String(src.taskId ?? '').trim()
    if (!isSafeId(taskId)) return { ok: false, code: 'JOB_ID_INVALID', message: '非法任务 id：' + taskId }
    const params = isPlainObject(src.params) ? src.params : {}
    const mainImages = Array.isArray(src.mainImages) ? src.mainImages : []
    const task = createPersistedVideoTask(panelOptions(), { taskId, params, mainImages })
    return { ok: true, task }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbListTasks(): EcommerceVideoKbOutcome {
  try {
    return { ok: true, tasks: listPersistedVideoTasks(panelOptions()) }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbReadTask(taskId: string): EcommerceVideoKbOutcome {
  try {
    const task = readPersistedVideoTask(panelOptions(), String(taskId ?? ''))
    return { ok: true, task }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbTransitionTask(taskId: string, to: string): EcommerceVideoKbOutcome {
  try {
    const task = transitionPersistedVideoTask(panelOptions(), String(taskId ?? ''), String(to ?? ''))
    return { ok: true, task }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/** 任务未声明主图时的占位主图（与设计文档 §4 的草稿形状一致） */
const PLACEHOLDER_MAIN_IMAGE = 'subject.png'

/**
 * 分镜草稿：本地确定性构造（不调模型）。
 * 任务未声明主图（mainImages 为空）时，回填占位主图并写回任务记录，
 * 使草稿引用的图一定属于任务声明的主图，否则 core 会判 IMAGE_NOT_PROVIDED。
 */
export function videokbGenerateStoryboard(taskId: string): EcommerceVideoKbOutcome {
  try {
    const core = loadCreativeCore()
    const task = readPersistedVideoTask(panelOptions(), String(taskId ?? ''))
    const params = isPlainObject(task.params) ? task.params : {}
    const mode = String(core.video.normalizeMode(params.mode))
    const audioMode = String(params.audioMode ?? 'silent')
    let mainImages = Array.isArray(task.mainImages) ? task.mainImages : []
    if (mainImages.length === 0) {
      task.mainImages = [PLACEHOLDER_MAIN_IMAGE]
      atomicWriteJson(videoTaskFile(String(task.taskId ?? taskId)), task)
      mainImages = task.mainImages
    }
    const image = typeof mainImages[0] === 'string' && mainImages[0].trim() ? mainImages[0] : PLACEHOLDER_MAIN_IMAGE
    const point = '结构清晰耐用'
    const narration = audioMode === 'narration' ? '“' + point + '”' : ''
    const storyboard = {
      schemaVersion: String(core.video.STORYBOARD_VERSION),
      mode,
      audioMode,
      hookSeconds: 2,
      selling_points: [{ image, point }],
      segments: [
        { point, narration, image, scene: '干净台面', motion: '缓慢推近', person: false },
        { point, narration: '', image, scene: '简洁台面', motion: '横向平移', person: false }
      ]
    }
    return { ok: true, result: storyboard }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbValidateStoryboard(taskId: string, storyboard: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    if (!isPlainObject(storyboard)) {
      return { ok: false, code: 'STORYBOARD_INVALID_JSON', message: '分镜 JSON 解析失败：必须是对象' }
    }
    const validation = validatePersistedVideoStoryboard(panelOptions(), String(taskId ?? ''), storyboard)
    const violations = Array.isArray(validation.violations) ? validation.violations : []
    return { ok: true, validation, violations }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

function videoTaskFile(taskId: string): string {
  return path.join(path.resolve(defaultJobsDir()), 'video-' + taskId + '.json')
}

export function videokbSaveStoryboard(taskId: string, storyboard: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    const id = String(taskId ?? '').trim()
    if (!isSafeId(id)) return { ok: false, code: 'JOB_ID_INVALID', message: '非法任务 id：' + id }
    if (!isPlainObject(storyboard)) {
      return { ok: false, code: 'STORYBOARD_INVALID_JSON', message: '分镜 JSON 解析失败：必须是对象' }
    }
    const task = readPersistedVideoTask(panelOptions(), id)
    task.storyboard = storyboard
    atomicWriteJson(videoTaskFile(id), task)
    return { ok: true, task }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbScanCompliance(text: string): EcommerceVideoKbOutcome {
  try {
    const core = loadCreativeCore()
    const hits = core.video.scanCompliance(String(text ?? ''))
    return { ok: true, hits }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ 素材库 ------------------------------ */

function assetKindOf(file: string): string {
  const ext = path.extname(String(file || '')).toLowerCase()
  return ASSET_KIND_BY_EXT[ext] || 'reference'
}

function assetFile(id: string): string {
  return path.join(assetsDir(), 'asset-' + id + '.json')
}

function readAllAssets(): Job[] {
  const dir = assetsDir()
  if (!fs.existsSync(dir)) return []
  const out: Job[] = []
  for (const name of fs.readdirSync(dir)) {
    if (!name.startsWith('asset-') || !name.endsWith('.json')) continue
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'))
      if (isPlainObject(parsed)) out.push(parsed)
    } catch {
      /* 跳过损坏文件，列表继续 */
    }
  }
  out.sort(
    (a, b) =>
      String(a.createdAt || '').localeCompare(String(b.createdAt || '')) ||
      String(a.id || '').localeCompare(String(b.id || ''))
  )
  return out
}

export function videokbListAssets(): EcommerceVideoKbOutcome {
  try {
    return { ok: true, assets: readAllAssets() }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbAddAsset(input: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    const src = isPlainObject(input) ? input : {}
    const file = String(src.file ?? '').trim()
    if (!file) return { ok: false, code: 'ASSET_FILE_REQUIRED', message: '请填写素材文件路径' }
    let stat: fs.Stats
    try {
      stat = fs.statSync(file)
    } catch {
      return { ok: false, code: 'ASSET_FILE_NOT_FOUND', message: '素材文件不存在：' + file }
    }
    if (!stat.isFile()) {
      return { ok: false, code: 'ASSET_FILE_NOT_FOUND', message: '素材路径不是文件：' + file }
    }
    const core = loadCreativeCore()
    const role = String(src.role ?? '').trim()
    const roles: string[] = Array.isArray(core.video.ASSET_ROLES) ? core.video.ASSET_ROLES.map(String) : []
    if (!roles.includes(role)) return { ok: false, code: 'ASSET_ROLE_INVALID', message: '素材角色非法：' + role }
    const rawId = src.id === undefined || src.id === null ? '' : String(src.id).trim()
    const id = rawId || 'asset-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
    if (!isSafeId(id)) return { ok: false, code: 'ASSET_ID_INVALID', message: '非法素材 id：' + id }
    const absolute = path.resolve(file)
    const record: Job = {
      id,
      file: absolute,
      role,
      kind: assetKindOf(absolute),
      name: path.basename(absolute),
      createdAt: new Date().toISOString()
    }
    atomicWriteJson(assetFile(id), record)
    return { ok: true, assets: readAllAssets() }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbRemoveAsset(assetId: string): EcommerceVideoKbOutcome {
  try {
    const id = String(assetId ?? '').trim()
    if (!isSafeId(id)) return { ok: false, code: 'ASSET_ID_INVALID', message: '非法素材 id：' + id }
    const file = assetFile(id)
    if (!fs.existsSync(file)) return { ok: false, code: 'ASSET_NOT_FOUND', message: '素材不存在：' + id }
    fs.rmSync(file, { force: true })
    return { ok: true, assets: readAllAssets() }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ 服务配置状态 ------------------------------ */

export function videokbProviderStatus(): EcommerceVideoKbOutcome {
  try {
    const envKey = String(process.env[PROVIDER_KEY_ENV] ?? '').trim()
    let fileKey = ''
    const keyFile = path.join(defaultEcommerceStateDir(), 'provider-key.json')
    if (fs.existsSync(keyFile)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(keyFile, 'utf8'))
        fileKey = isPlainObject(parsed) && typeof parsed.key === 'string' ? parsed.key.trim() : ''
      } catch {
        fileKey = ''
      }
    }
    const configured = envKey.length > 0 || fileKey.length > 0
    const source = envKey.length > 0 ? '环境变量' : fileKey.length > 0 ? '本机文件' : '未配置'
    const keyLength = envKey.length > 0 ? envKey.length : fileKey.length
    return {
      ok: true,
      provider: {
        configured,
        source,
        keyMasked: configured ? '********' : '',
        keyLength,
        endpoint: '',
        note: PROVIDER_NOTE
      }
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ 知识库 ------------------------------ */

export function videokbKbDraft(answers: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    const src = isPlainObject(answers) ? answers : {}
    const draft = buildPersistedKnowledgeDraft(panelOptions(), src)
    return { ok: true, draft }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbKbValidate(kb: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    const core = loadCreativeCore()
    core.knowledge.validateKnowledge(kb)
    return { ok: true, valid: true }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message, valid: false }
  }
}

/** raw 文本 → 来源列表：每行「文件名|内容」，只按第一个 | 切分，空行跳过 */
function parseRawSources(raw: string): Job[] {
  const out: Job[] = []
  for (const line of String(raw ?? '').split(/\r?\n/)) {
    if (!line.trim()) continue
    const idx = line.indexOf('|')
    if (idx < 0) {
      out.push({ name: '', content: line })
      continue
    }
    out.push({ name: line.slice(0, idx).trim(), content: line.slice(idx + 1) })
  }
  return out
}

export function videokbKbImportSources(input: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    const src = isPlainObject(input) ? input : {}
    const kb = src.kb
    if (!isPlainObject(kb)) return { ok: false, code: 'KB_INVALID_JSON', message: '知识库 JSON 非法：必须是对象' }
    const scope = typeof src.scope === 'string' && src.scope.trim() ? src.scope.trim() : undefined
    let files: Job[]
    if (src.files !== undefined && src.files !== null) {
      if (!Array.isArray(src.files)) {
        return { ok: false, code: 'FILES_INVALID', message: '导入内容必须是数组' }
      }
      files = src.files.map((item: Job) => {
        const el = isPlainObject(item) ? item : {}
        const own = el.scope === undefined || el.scope === null || el.scope === '' ? scope : el.scope
        return { name: el.name ?? el.file, content: el.content, scope: own }
      })
    } else {
      files = parseRawSources(String(src.raw ?? '')).map((item) => ({ ...item, scope }))
    }
    const core = loadCreativeCore()
    const maxFiles = Number(core.knowledge.MAX_SOURCE_FILES)
    if (files.length > maxFiles) {
      return {
        ok: false,
        code: 'KNOWLEDGE_TOO_MANY_FILES',
        message: '最多导入 ' + maxFiles + ' 份文件，请删减（当前 ' + files.length + ' 份）'
      }
    }
    const out = importPersistedKnowledgeSources(panelOptions(), kb, files)
    const imported = Array.isArray(out.imported) ? out.imported : []
    const errors = Array.isArray(out.errors) ? out.errors : []
    if (out.ok !== true) {
      const first = errors[0] || {}
      return {
        ok: false,
        code: String(first.code ?? 'KB_IMPORT_FAILED'),
        message: String(first.message ?? '来源导入失败'),
        imported,
        errors,
        kb: out.kb
      }
    }
    return { ok: true, imported, errors, kb: out.kb }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbKbLoad(): EcommerceVideoKbOutcome {
  try {
    const kb = loadPersistedKnowledge(panelOptions())
    return { ok: true, kb }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbKbSave(kb: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    const saved = savePersistedKnowledge(panelOptions(), kb)
    return { ok: true, kb: saved }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbKbInject(input: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    const src = isPlainObject(input) ? input : {}
    const keyword = src.keyword === undefined || src.keyword === null ? '' : String(src.keyword)
    const injection = injectPersistedKnowledge(panelOptions(), src.kb, String(src.scope ?? ''), { keyword })
    return { ok: true, injection }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbKbSetScopes(input: Record<string, any>): EcommerceVideoKbOutcome {
  try {
    const src = isPlainObject(input) ? input : {}
    const kb = src.kb
    if (!isPlainObject(kb)) return { ok: false, code: 'KB_INVALID_JSON', message: '知识库 JSON 非法：必须是对象' }
    const scopes = src.scopes
    if (!Array.isArray(scopes) || scopes.length < 1 || scopes.length > 3) {
      return { ok: false, code: 'SCOPES_INVALID', message: '作用域必须选择 1-3 项' }
    }
    const core = loadCreativeCore()
    const valid: string[] = Array.isArray(core.knowledge.SCOPES) ? core.knowledge.SCOPES.map(String) : []
    const ids = scopes.map((item) => String(item))
    for (const id of ids) {
      if (!valid.includes(id)) return { ok: false, code: 'SCOPES_INVALID', message: '作用域非法：' + id }
    }
    const prev = isPlainObject(kb.scopeStats) ? kb.scopeStats : {}
    const linkedCount =
      Number.isInteger(prev.linkedCount) && Number(prev.linkedCount) >= 0 ? Number(prev.linkedCount) : 0
    const hitCount = Number.isInteger(prev.hitCount) && Number(prev.hitCount) >= 0 ? Number(prev.hitCount) : 0
    const next = core.knowledge.withScopeStats(
      { ...kb, injectionScopes: ids.slice() },
      { linkedCount, hitCount }
    )
    return { ok: true, kb: next }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

/* ------------------------------ Obsidian / 档案 ------------------------------ */

export function videokbObsidianCheck(url?: string): EcommerceVideoKbOutcome {
  try {
    const core = loadCreativeCore()
    const target = url === undefined || url === null ? '' : url
    const res = core.knowledge.validateObsidianEndpoint(target)
    return {
      ok: true,
      obsidian: {
        enabled: res.enabled === true,
        url: String(res.url ?? core.knowledge.OBSIDIAN_LOCAL_URL ?? '')
      }
    }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

export function videokbListArchives(): EcommerceVideoKbOutcome {
  try {
    return { ok: true, archives: listPersistedArchives(panelOptions()) }
  } catch (err) {
    const e = errorOf(err)
    return { ok: false, code: e.code, message: e.message }
  }
}

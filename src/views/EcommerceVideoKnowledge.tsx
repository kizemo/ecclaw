import { useCallback, useEffect, useMemo, useState, type JSX } from 'react'

/* ============================================================================
 * E6d：电商工具箱 · 视频工坊 + 知识库面板。
 *
 * - 视频工坊：三模式（direct / assist / remix）参数表单 + 音频三态 + 创意路线 / 风格 /
 *   模型 / 分辨率 / 比例 / 时长 / 四类素材数量；参数校验、任务台账与状态机、分镜草稿
 *   （本地确定性构造，不调模型）、分镜合规校验、素材库（7 角色）、文案合规扫描、
 *   服务配置状态（只报「有没有」，Key 永不跨 IPC、永不外呼）。
 * - 知识库：三步引导底稿（11 字段）、≤8 份来源导入、三作用域开关与注入预览
 *   （连接数量 ≠ 命中数量）、Obsidian 本机回环连接状态（不发任何请求）。
 * - 所有动作经主进程 IPC（ecommerce:videokb-*）；业务错误一律以 { ok:false, code, message }
 *   返回，界面原样透出错误码与中文提示。
 *
 * 说明：类型刻意在本地自包含（不 import electron/shared/types），以便与共享类型的
 * 并行改动解耦；等共享类型落地后由集成者改接即可。
 * ==========================================================================*/

/** 允许任意字段访问的任务 / 知识库对象（主进程面板结构由既有自测守护） */
type Job = Record<string, any>

/** 三模式规格（meta.modes 的一项） */
type VideoKbMode = {
  id: string
  label: string
  imageMin: number
  imageMax: number
  videoMin: number
  videoMax: number
  audioMax: number
  referenceFrameMin?: number
  referenceFrameMax?: number
  requiresAnalysis: boolean
  requiresConfirmation: boolean
}

/** meta 返回形状（合同 §四） */
type VideoKbMeta = {
  fixture: boolean
  modes: VideoKbMode[]
  audioModes: { id: string; label: string }[]
  assetRoles: string[]
  creativeRoutes: { id: string; label: string; description: string; supportedModes: string[] }[]
  styleProfiles: { id: string; label: string; description: string }[]
  resolutions: string[]
  ratios: string[]
  models: { key: string; providerModel: string }[]
  taskStates: string[]
  terminalStates: string[]
  transitions: Record<string, string[]>
  banned: { code: string; label: string }[]
  kbFields: { key: string; label: string }[]
  kbScopes: { id: string; label: string }[]
  kbScopeFields: Record<string, string[]>
  kbLimits: { maxSourceFiles: number; maxSourceChars: number }
  obsidianUrl: string
  sourceNotice: string
  dirs: { jobsDir: string; knowledgeDir: string; assetsDir: string; archivesDir: string }
}

/** 统一 outcome 形状（合同 §3.1） */
type VideoKbOutcome = {
  ok: boolean
  code?: string
  message?: string
  meta?: VideoKbMeta
  result?: Job
  task?: Job
  tasks?: Job[]
  draft?: Job
  kb?: Job
  assets?: Job[]
  archives?: Job[]
  validation?: Job
  violations?: { code: string; detail: string }[]
  hits?: { code: string; label: string }[]
  imported?: Job[]
  errors?: { file: string; code: string; message: string }[]
  injection?: Job
  provider?: Job
  obsidian?: { enabled: boolean; url: string }
  valid?: boolean
}

/** 23 个 ecommerce:videokb-* 方法（合同 §3.2） */
type VideoKbApi = {
  videokbMeta: () => Promise<VideoKbOutcome>
  videokbValidateParams: (params: Record<string, any>) => Promise<VideoKbOutcome>
  videokbCreateTask: (input: {
    taskId: string
    params: Record<string, any>
    mainImages?: string[]
  }) => Promise<VideoKbOutcome>
  videokbListTasks: () => Promise<VideoKbOutcome>
  videokbReadTask: (taskId: string) => Promise<VideoKbOutcome>
  videokbTransitionTask: (taskId: string, to: string) => Promise<VideoKbOutcome>
  videokbGenerateStoryboard: (taskId: string) => Promise<VideoKbOutcome>
  videokbValidateStoryboard: (taskId: string, storyboard: Record<string, any>) => Promise<VideoKbOutcome>
  videokbSaveStoryboard: (taskId: string, storyboard: Record<string, any>) => Promise<VideoKbOutcome>
  videokbScanCompliance: (text: string) => Promise<VideoKbOutcome>
  videokbListAssets: () => Promise<VideoKbOutcome>
  videokbAddAsset: (input: { file: string; role: string; id?: string }) => Promise<VideoKbOutcome>
  videokbRemoveAsset: (assetId: string) => Promise<VideoKbOutcome>
  videokbProviderStatus: () => Promise<VideoKbOutcome>
  videokbKbDraft: (answers: Record<string, any>) => Promise<VideoKbOutcome>
  videokbKbValidate: (kb: Record<string, any>) => Promise<VideoKbOutcome>
  videokbKbImportSources: (input: {
    kb: Record<string, any>
    raw?: string
    files?: Job[]
    scope?: string
  }) => Promise<VideoKbOutcome>
  videokbKbLoad: () => Promise<VideoKbOutcome>
  videokbKbSave: (kb: Record<string, any>) => Promise<VideoKbOutcome>
  videokbKbInject: (input: { kb: Record<string, any>; scope: string; keyword?: string }) => Promise<VideoKbOutcome>
  videokbKbSetScopes: (input: { kb: Record<string, any>; scopes: string[] }) => Promise<VideoKbOutcome>
  videokbObsidianCheck: (url?: string) => Promise<VideoKbOutcome>
  videokbListArchives: () => Promise<VideoKbOutcome>
}

/** 11 个知识库字段（顺序固定，合同 §四） */
const KB_FIELD_KEYS = [
  'knowledgeBaseName',
  'productIdentity',
  'brandIdentity',
  'categoryBoundary',
  'coreAudience',
  'usageScenarios',
  'coreSellingPoints',
  'differentiation',
  'copyTone',
  'visualDesignLogic',
  'complianceElements'
] as const

/** 11 个知识库字段的中文标签（meta 未就绪时的兜底） */
const KB_FIELD_LABELS: Record<string, string> = {
  knowledgeBaseName: '知识库名称',
  productIdentity: '产品身份',
  brandIdentity: '品牌身份',
  categoryBoundary: '品类边界',
  coreAudience: '核心受众',
  usageScenarios: '使用场景',
  coreSellingPoints: '核心功能卖点',
  differentiation: '差异化与竞争壁垒',
  copyTone: '文案语气',
  visualDesignLogic: '视觉设计逻辑',
  complianceElements: '合规表达要素'
}

/** 三个知识库作用域（顺序固定，合同 §四） */
const KB_SCOPES = [
  { id: 'link-positioning', label: '链接定位' },
  { id: 'main-image-prompt', label: '主图提示词' },
  { id: 'detail-page-prompt', label: '详情页提示词' }
]

/** 7 个素材角色的中文标签（meta 只给 id，不给标签） */
const ASSET_ROLE_LABELS: Record<string, string> = {
  product: '产品',
  person: '人物',
  scene: '场景',
  style: '风格',
  motion: '动效',
  rhythm: '节奏',
  asset: '通用素材'
}

/** 任务状态的中文文案（界面展示用，状态机本身仍用英文 id） */
const TASK_STATE_LABELS: Record<string, string> = {
  draft: '草稿',
  analyzing: '分析中',
  needs_confirmation: '待确认',
  queued: '已排队',
  submitting: '提交中',
  processing: '处理中',
  succeeded: '已成功',
  failed: '已失败',
  cancelled: '已取消'
}

/** Key 固定提示文案（合同 §2.3） */
const KEY_LOCAL_NOTICE = 'Key 仅保存在本机，面板只读取是否已配置，不读取、不展示 Key 内容'

/**
 * meta 尚未返回时的兜底常量（逐字取自合同 §四 / resources/ecommerce/contracts/video-studio.json）。
 * 用途：让下拉框在首屏就有选项，避免「面板已渲染但 meta 还在路上」这段窗口内选项为空。
 * meta 到达后一律以 meta 为准。
 */
const FALLBACK_MODES: VideoKbMode[] = [
  {
    id: 'direct',
    label: '脚本直出',
    imageMin: 0,
    imageMax: 30,
    videoMin: 0,
    videoMax: 10,
    audioMax: 10,
    requiresAnalysis: false,
    requiresConfirmation: false
  },
  {
    id: 'assist',
    label: '脚本帮写',
    imageMin: 0,
    imageMax: 30,
    videoMin: 0,
    videoMax: 10,
    audioMax: 10,
    requiresAnalysis: true,
    requiresConfirmation: true
  },
  {
    id: 'remix',
    label: '爆款复刻',
    imageMin: 1,
    imageMax: 30,
    videoMin: 0,
    videoMax: 0,
    audioMax: 3,
    referenceFrameMin: 1,
    referenceFrameMax: 6,
    requiresAnalysis: true,
    requiresConfirmation: true
  }
]
const FALLBACK_AUDIO_MODES = [
  { id: 'silent', label: '无声音' },
  { id: 'sound_only', label: '生成声音 · 无口播' },
  { id: 'narration', label: '生成声音 · 有口播' }
]
const FALLBACK_ASSET_ROLES = ['product', 'person', 'scene', 'style', 'motion', 'rhythm', 'asset']
const FALLBACK_ROUTES = [
  { id: 'free_direct', label: '自由直出', description: '', supportedModes: ['direct', 'assist'] },
  { id: 'hero_product', label: '商品主角', description: '', supportedModes: ['direct', 'assist'] },
  { id: 'elements_compose', label: '多元素编排', description: '', supportedModes: ['direct', 'assist'] },
  { id: 'storyboard_direct', label: '分镜叙事', description: '', supportedModes: ['direct', 'assist'] },
  { id: 'reference_rebuild', label: '参考重构', description: '', supportedModes: ['remix'] },
  { id: 'audio_visual', label: '音画共创', description: '', supportedModes: ['direct', 'assist'] }
]
const FALLBACK_STYLES = [
  { id: 'commerce_studio', label: '商业棚拍', description: '' },
  { id: 'lifestyle_social', label: '生活方式', description: '' },
  { id: 'ugc_mobile', label: 'UGC 手机感', description: '' },
  { id: 'cinematic_brand', label: '电影品牌片', description: '' },
  { id: 'viral_fastcut', label: '爆款快切', description: '' },
  { id: 'animation_ip', label: '动画 IP', description: '' },
  { id: 'mixed_motion', label: '实拍动效融合', description: '' },
  { id: 'surreal_vfx', label: '超现实特效', description: '' }
]
const FALLBACK_MODELS = [
  { key: 'seedance-2.0', providerModel: 'doubao-seedance-2-0-260128' },
  { key: 'seedance-2.5', providerModel: 'doubao-seedance-2-5-260628' }
]
const FALLBACK_RESOLUTIONS = ['480p', '720p', '1080p', '4k']
const FALLBACK_RATIOS = ['9:16', '16:9', '1:1', '3:4', '4:3', '21:9', 'adaptive']

/** 取窗口上的电商接口（共享类型落地前先走本地窄类型，避免与并行改动耦合） */
function videokbApi(): VideoKbApi {
  const host = window as unknown as { ecclaw?: { ecommerce?: Partial<VideoKbApi> } }
  const ecom = host.ecclaw?.ecommerce
  if (!ecom) throw new Error('视频工坊接口未就绪（window.ecclaw.ecommerce 缺失）')
  return ecom as VideoKbApi
}

/** 输入框 → 素材数量（core 只接受非负整数） */
function toCount(raw: string): number {
  const n = Number.parseInt(String(raw), 10)
  return Number.isFinite(n) && n > 0 ? n : 0
}

/** 输入框 → 时长秒数（core 要求 number，非法则省略该字段） */
function toDuration(raw: string): number | undefined {
  const text = String(raw).trim()
  if (!text) return undefined
  const n = Number(text)
  return Number.isFinite(n) ? n : undefined
}

export default function EcommerceVideoKnowledge(): JSX.Element {
  /* ---------------- 公共状态 ---------------- */
  const [meta, setMeta] = useState<VideoKbMeta | null>(null)
  const [noticeText, setNoticeText] = useState('')
  const [noticeCode, setNoticeCode] = useState('')

  /* ---------------- 视频工坊 ---------------- */
  const [mode, setMode] = useState('direct')
  const [audioMode, setAudioMode] = useState('silent')
  const [creativeRoute, setCreativeRoute] = useState('free_direct')
  const [styleProfile, setStyleProfile] = useState('commerce_studio')
  const [model, setModel] = useState('seedance-2.0')
  const [resolution, setResolution] = useState('720p')
  const [ratio, setRatio] = useState('9:16')
  const [duration, setDuration] = useState('6')
  const [images, setImages] = useState('0')
  const [videos, setVideos] = useState('0')
  const [audios, setAudios] = useState('0')
  const [referenceFrames, setReferenceFrames] = useState('0')
  const [analysisConfirmed, setAnalysisConfirmed] = useState(false)
  const [confirmedByUser, setConfirmedByUser] = useState(false)

  const [paramsResult, setParamsResult] = useState<{ ok: boolean; code: string; text: string } | null>(null)
  const [taskId, setTaskId] = useState('v1')
  const [tasks, setTasks] = useState<Job[]>([])
  const [selectedTaskId, setSelectedTaskId] = useState('')
  const [selectedTask, setSelectedTask] = useState<Job | null>(null)
  const [storyboardText, setStoryboardText] = useState('')
  const [violations, setViolations] = useState<{ ok: boolean; code: string; items: { code: string; detail: string }[] } | null>(
    null
  )

  const [assetFile, setAssetFile] = useState('')
  const [assetRole, setAssetRole] = useState('product')
  const [assets, setAssets] = useState<Job[]>([])
  const [complianceText, setComplianceText] = useState('')
  const [complianceHits, setComplianceHits] = useState<{ code: string; label: string }[]>([])
  const [provider, setProvider] = useState<Job | null>(null)

  /* ---------------- 知识库 ---------------- */
  const [kbFields, setKbFields] = useState<Record<string, string>>({})
  const [kbState, setKbState] = useState<Job | null>(null)
  const [kbScopes, setKbScopes] = useState<string[]>([])
  const [kbStatus, setKbStatus] = useState('暂无知识库')
  const [importRaw, setImportRaw] = useState('')
  const [importScope, setImportScope] = useState('')
  const [importResult, setImportResult] = useState<{ ok: boolean; code: string; imported: Job[]; errors: Job[] } | null>(
    null
  )
  const [injectScope, setInjectScope] = useState('link-positioning')
  const [injectKeyword, setInjectKeyword] = useState('')
  const [injectResult, setInjectResult] = useState<Job | null>(null)
  const [obsidianUrl, setObsidianUrl] = useState('')
  const [obsidianResult, setObsidianResult] = useState<{ enabled: boolean; url: string; code: string; message: string } | null>(
    null
  )

  /* ---------------- 派生数据（meta 未就绪时用兜底常量，保证下拉框首屏即有选项） ---------------- */
  const modeOptions = useMemo<VideoKbMode[]>(
    () => (meta && meta.modes && meta.modes.length ? meta.modes : FALLBACK_MODES),
    [meta]
  )
  const audioOptions = useMemo(
    () => (meta && meta.audioModes && meta.audioModes.length ? meta.audioModes : FALLBACK_AUDIO_MODES),
    [meta]
  )
  const routeOptions = useMemo(
    () =>
      (meta && meta.creativeRoutes && meta.creativeRoutes.length ? meta.creativeRoutes : FALLBACK_ROUTES).filter((r) =>
        (r.supportedModes || []).includes(mode)
      ),
    [meta, mode]
  )
  const styleOptions = useMemo(
    () => (meta && meta.styleProfiles && meta.styleProfiles.length ? meta.styleProfiles : FALLBACK_STYLES),
    [meta]
  )
  const modelOptions = useMemo(
    () => (meta && meta.models && meta.models.length ? meta.models : FALLBACK_MODELS),
    [meta]
  )
  const resolutionOptions = useMemo(
    () => (meta && meta.resolutions && meta.resolutions.length ? meta.resolutions : FALLBACK_RESOLUTIONS),
    [meta]
  )
  const ratioOptions = useMemo(
    () => (meta && meta.ratios && meta.ratios.length ? meta.ratios : FALLBACK_RATIOS),
    [meta]
  )
  const assetRoleOptions = useMemo(
    () => (meta && meta.assetRoles && meta.assetRoles.length ? meta.assetRoles : FALLBACK_ASSET_ROLES),
    [meta]
  )
  const modeSpec = useMemo<VideoKbMode | null>(() => modeOptions.find((m) => m.id === mode) || null, [modeOptions, mode])

  const kbFieldLabels = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = { ...KB_FIELD_LABELS }
    for (const f of (meta && meta.kbFields) || []) {
      if (f && f.key) map[f.key] = f.label || map[f.key] || f.key
    }
    return map
  }, [meta])

  const scopeOptions = useMemo(() => {
    const labels: Record<string, string> = {}
    for (const s of (meta && meta.kbScopes) || []) {
      if (s && s.id) labels[s.id] = s.label || labels[s.id] || s.id
    }
    return KB_SCOPES.map((s) => ({ id: s.id, label: labels[s.id] || s.label }))
  }, [meta])

  const paramsHint = useMemo(() => {
    if (!modeSpec) return '未加载元数据'
    const base = `图片 ${modeSpec.imageMin}-${modeSpec.imageMax} · 视频 ${modeSpec.videoMin}-${modeSpec.videoMax} · 音频 0-${modeSpec.audioMax}`
    if (modeSpec.referenceFrameMin !== undefined && modeSpec.referenceFrameMax !== undefined) {
      return `${base} · 参考帧 ${modeSpec.referenceFrameMin}-${modeSpec.referenceFrameMax}`
    }
    return base
  }, [modeSpec])

  const needsConfirm =
    mode === 'assist' || mode === 'remix' || !!(modeSpec && (modeSpec.requiresAnalysis || modeSpec.requiresConfirmation))

  const currentState = selectedTask ? String(selectedTask.state || '') : ''
  const nextState = meta && currentState ? (meta.transitions[currentState] || [])[0] || '' : ''
  const terminalStates = (meta && meta.terminalStates) || []
  const transitionDisabled = !selectedTask || !nextState || terminalStates.includes(currentState)

  const providerConfigured = !!(provider && provider.configured)

  /* ---------------- act 包装（统一错误出口） ---------------- */
  const act = useCallback(
    async (fn: () => Promise<VideoKbOutcome>, options?: { swallow?: boolean }): Promise<VideoKbOutcome | null> => {
      try {
        const out = await fn()
        if (!out.ok) {
          const code = out.code || 'VIDEOKB_ERROR'
          if (!options || !options.swallow) {
            setNoticeCode(code)
            setNoticeText(`${code}：${out.message || '操作失败'}`)
          }
          return out
        }
        if (!options || !options.swallow) {
          setNoticeCode('')
          setNoticeText(out.message || '')
        }
        return out
      } catch (err) {
        if (!options || !options.swallow) {
          setNoticeCode('VIDEOKB_TRANSPORT_ERROR')
          setNoticeText(`接口调用失败：${String(err)}`)
        }
        return null
      }
    },
    []
  )

  /* ---------------- 知识库辅助 ---------------- */
  const applyKb = useCallback((kb: Job): void => {
    setKbState(kb)
    const next: Record<string, string> = {}
    for (const key of KB_FIELD_KEYS) {
      const v = kb[key]
      next[key] = typeof v === 'string' ? v : ''
    }
    setKbFields(next)
    const scopes = Array.isArray(kb.injectionScopes) ? kb.injectionScopes.map((s) => String(s)) : []
    setKbScopes(scopes)
  }, [])

  /** 组装待提交的知识库对象（字段取自输入框，来源取自已加载/已导入的知识库） */
  const buildKb = useCallback((): Job => {
    const base: Job = kbState && typeof kbState === 'object' ? { ...kbState } : {}
    const next: Job = { ...base }
    next.schemaVersion = String(base.schemaVersion || 'EC_KNOWLEDGE_BASE_V1')
    for (const key of KB_FIELD_KEYS) next[key] = kbFields[key] ?? ''
    next.sources = Array.isArray(base.sources) ? base.sources : []
    next.injectionScopes = kbScopes.length > 0 ? kbScopes.slice() : ['main-image-prompt']
    const stats = base.scopeStats && typeof base.scopeStats === 'object' ? base.scopeStats : null
    next.scopeStats = {
      linkedCount: stats ? Number(stats.linkedCount) || 0 : 0,
      hitCount: stats ? Number(stats.hitCount) || 0 : 0
    }
    return next
  }, [kbState, kbFields, kbScopes])

  /* ---------------- 挂载：并行拉取（知识库失败只提示「暂无知识库」） ---------------- */
  useEffect(() => {
    let alive = true
    void (async () => {
      const [m, t, a, p, k] = await Promise.all([
        act(() => videokbApi().videokbMeta()),
        act(() => videokbApi().videokbListTasks()),
        act(() => videokbApi().videokbListAssets()),
        act(() => videokbApi().videokbProviderStatus()),
        act(() => videokbApi().videokbKbLoad(), { swallow: true })
      ])
      if (!alive) return
      if (m && m.ok && m.meta) setMeta(m.meta)
      if (t && t.ok && Array.isArray(t.tasks)) setTasks(t.tasks)
      if (a && a.ok && Array.isArray(a.assets)) setAssets(a.assets)
      if (p && p.ok && p.provider) setProvider(p.provider)
      if (k && k.ok && k.kb) {
        applyKb(k.kb)
        setKbStatus(`已加载知识库：${String(k.kb.knowledgeBaseName || '未命名')}`)
      } else {
        setKbStatus('暂无知识库')
      }
    })()
    return () => {
      alive = false
    }
  }, [act, applyKb])

  /* ---------------- 选项就绪后校正默认值（保证下拉框值一定落在选项里） ---------------- */
  useEffect(() => {
    setMode((prev) => (modeOptions.some((m) => m.id === prev) ? prev : modeOptions[0]?.id || 'direct'))
    setAudioMode((prev) => (audioOptions.some((a) => a.id === prev) ? prev : audioOptions[0]?.id || 'silent'))
    setStyleProfile((prev) => (styleOptions.some((s) => s.id === prev) ? prev : styleOptions[0]?.id || ''))
    setModel((prev) => (modelOptions.some((m) => m.key === prev) ? prev : modelOptions[0]?.key || 'seedance-2.0'))
    setResolution((prev) => (resolutionOptions.includes(prev) ? prev : resolutionOptions[0] || '720p'))
    setRatio((prev) => (ratioOptions.includes(prev) ? prev : ratioOptions[0] || '9:16'))
    setAssetRole((prev) => (assetRoleOptions.includes(prev) ? prev : assetRoleOptions[0] || 'product'))
  }, [modeOptions, audioOptions, styleOptions, modelOptions, resolutionOptions, ratioOptions, assetRoleOptions])

  /* ---------------- 模式变化时，创意路线收敛到该模式支持的路线 ---------------- */
  useEffect(() => {
    setCreativeRoute((prev) => (routeOptions.some((r) => r.id === prev) ? prev : routeOptions[0]?.id || ''))
  }, [routeOptions])

  /* ---------------- 视频工坊：动作 ---------------- */
  function buildParams(): Record<string, any> {
    const params: Record<string, any> = {
      mode,
      audioMode,
      images: toCount(images),
      videos: toCount(videos),
      audios: toCount(audios),
      referenceFrames: toCount(referenceFrames),
      analysisConfirmed,
      confirmedByUser
    }
    if (creativeRoute) params.creativeRoute = creativeRoute
    if (styleProfile) params.styleProfile = styleProfile
    if (model) params.model = model
    if (resolution) params.resolution = resolution
    if (ratio) params.ratio = ratio
    const dur = toDuration(duration)
    if (dur !== undefined) params.durationSeconds = dur
    return params
  }

  async function onValidateParams(): Promise<void> {
    const out = await act(() => videokbApi().videokbValidateParams(buildParams()))
    if (!out) return
    if (!out.ok) {
      const code = out.code || 'VIDEOKB_ERROR'
      setParamsResult({ ok: false, code, text: `${code}：${out.message || '参数校验未通过'}` })
      return
    }
    const r = out.result || {}
    const counts = r.counts || {}
    setParamsResult({
      ok: true,
      code: '',
      text: `参数校验通过：模式 ${String(r.mode || mode)} · 图片 ${String(counts.images ?? '-')} · 视频 ${String(
        counts.videos ?? '-'
      )} · 音频 ${String(counts.audios ?? '-')} · 参考帧 ${String(counts.referenceFrames ?? '-')}`
    })
  }

  async function refreshTasks(selectId?: string): Promise<void> {
    const out = await act(() => videokbApi().videokbListTasks())
    if (!out || !out.ok || !Array.isArray(out.tasks)) return
    setTasks(out.tasks)
    if (selectId) {
      const found = out.tasks.find((t) => String(t.taskId) === selectId)
      if (found) {
        setSelectedTask(found)
        setSelectedTaskId(selectId)
      }
    }
  }

  async function onCreateTask(): Promise<void> {
    const id = taskId.trim() || 'v1'
    // 任务主图取自素材库里的图片素材（kind=image）⇒ 草稿分镜引用的图与任务声明的主图一致
    const mainImages = assets
      .filter((a) => String(a.kind || '') === 'image' && String(a.file || '').trim().length > 0)
      .map((a) => String(a.file))
    const out = await act(() => videokbApi().videokbCreateTask({ taskId: id, params: buildParams(), mainImages }))
    if (!out || !out.ok) return
    if (out.task) {
      setSelectedTask(out.task)
      setSelectedTaskId(String(out.task.taskId || id))
    }
    await refreshTasks(String((out.task && out.task.taskId) || id))
    setNoticeText(`已创建视频任务：${id}`)
  }

  function selectTask(t: Job): void {
    const id = String(t.taskId || '')
    setSelectedTask(t)
    setSelectedTaskId(id)
    void refreshSelectedTask(id)
  }

  /** 拉取选中任务的完整记录（失败时保留列表里的副本，不打断面板） */
  async function refreshSelectedTask(id: string): Promise<void> {
    if (!id) return
    const out = await act(() => videokbApi().videokbReadTask(id), { swallow: true })
    if (!out || !out.ok || !out.task) return
    setSelectedTask((prev) => (prev && String(prev.taskId) === id ? out.task : prev))
  }

  async function onTransition(): Promise<void> {
    if (!selectedTask) {
      setNoticeCode('TASK_NOT_FOUND')
      setNoticeText('TASK_NOT_FOUND：请先在任务台账中选择一个任务')
      return
    }
    const from = currentState
    if (!nextState) {
      setNoticeCode('INVALID_TRANSITION')
      setNoticeText(`INVALID_TRANSITION：状态 ${from} 没有后续迁移`)
      return
    }
    const out = await act(() => videokbApi().videokbTransitionTask(selectedTaskId, nextState))
    if (!out || !out.ok) return
    if (out.task) setSelectedTask(out.task)
    await refreshTasks(selectedTaskId)
    setNoticeText(`任务 ${selectedTaskId} 状态推进：${from} → ${nextState}`)
  }

  async function onGenerateStoryboard(): Promise<void> {
    if (!selectedTaskId) {
      setNoticeCode('TASK_NOT_FOUND')
      setNoticeText('TASK_NOT_FOUND：请先在任务台账中选择一个任务')
      return
    }
    const out = await act(() => videokbApi().videokbGenerateStoryboard(selectedTaskId))
    if (!out || !out.ok) return
    setStoryboardText(JSON.stringify(out.result || {}, null, 2))
    setNoticeText('已生成草稿分镜（本地确定性构造，未调用任何模型）')
  }

  function parseStoryboard(): { ok: boolean; value: Job | null; code: string; message: string } {
    const text = storyboardText.trim()
    if (!text) return { ok: false, value: null, code: 'STORYBOARD_INVALID_JSON', message: '分镜内容为空' }
    try {
      const parsed = JSON.parse(text)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false, value: null, code: 'STORYBOARD_INVALID_JSON', message: '分镜必须是 JSON 对象' }
      }
      return { ok: true, value: parsed as Job, code: '', message: '' }
    } catch (err) {
      return { ok: false, value: null, code: 'STORYBOARD_INVALID_JSON', message: `分镜 JSON 解析失败：${String(err)}` }
    }
  }

  async function onValidateStoryboard(): Promise<void> {
    if (!selectedTaskId) {
      setNoticeCode('TASK_NOT_FOUND')
      setNoticeText('TASK_NOT_FOUND：请先在任务台账中选择一个任务')
      return
    }
    const parsed = parseStoryboard()
    const board = parsed.value
    if (!parsed.ok || !board) {
      setViolations({ ok: false, code: parsed.code, items: [] })
      setNoticeCode(parsed.code)
      setNoticeText(`${parsed.code}：${parsed.message}`)
      return
    }
    const out = await act(() => videokbApi().videokbValidateStoryboard(selectedTaskId, board))
    if (!out) return
    const items = Array.isArray(out.violations) ? out.violations : []
    const ok = out.ok && out.validation?.ok !== false
    setViolations({ ok, code: ok ? '' : out.code || 'STORYBOARD_INVALID', items })
  }

  async function onSaveStoryboard(): Promise<void> {
    if (!selectedTaskId) {
      setNoticeCode('TASK_NOT_FOUND')
      setNoticeText('TASK_NOT_FOUND：请先在任务台账中选择一个任务')
      return
    }
    const parsed = parseStoryboard()
    const board = parsed.value
    if (!parsed.ok || !board) {
      setNoticeCode(parsed.code)
      setNoticeText(`${parsed.code}：${parsed.message}`)
      return
    }
    const out = await act(() => videokbApi().videokbSaveStoryboard(selectedTaskId, board))
    if (!out || !out.ok) return
    if (out.task) setSelectedTask(out.task)
    setNoticeText(`任务 ${selectedTaskId} 的分镜已保存`)
  }

  async function onAddAsset(): Promise<void> {
    const file = assetFile.trim()
    if (!file) {
      setNoticeCode('ASSET_FILE_REQUIRED')
      setNoticeText('ASSET_FILE_REQUIRED：请填写素材文件路径')
      return
    }
    const out = await act(() => videokbApi().videokbAddAsset({ file, role: assetRole }))
    if (!out || !out.ok) return
    if (Array.isArray(out.assets)) setAssets(out.assets)
    setAssetFile('')
    setNoticeText(`已登记素材：${file}`)
  }

  async function onRemoveAsset(assetId: string): Promise<void> {
    const out = await act(() => videokbApi().videokbRemoveAsset(assetId))
    if (!out || !out.ok) return
    if (Array.isArray(out.assets)) setAssets(out.assets)
    setNoticeText(`已删除素材：${assetId}`)
  }

  async function onScanCompliance(): Promise<void> {
    const out = await act(() => videokbApi().videokbScanCompliance(complianceText))
    if (!out || !out.ok) return
    setComplianceHits(Array.isArray(out.hits) ? out.hits : [])
  }

  /* ---------------- 知识库：动作 ---------------- */
  async function onKbDraft(): Promise<void> {
    const answers: Record<string, any> = {}
    for (const key of KB_FIELD_KEYS) answers[key] = kbFields[key] ?? ''
    answers.injectionScopes = kbScopes.slice()
    const out = await act(() => videokbApi().videokbKbDraft(answers))
    if (!out || !out.ok) return
    const draft = out.draft || {}
    const next: Record<string, string> = {}
    for (const key of KB_FIELD_KEYS) {
      const v = draft[key]
      next[key] = typeof v === 'string' && v.trim() ? v : '待补证据'
    }
    setKbFields(next)
    if (Array.isArray(draft.injectionScopes)) setKbScopes(draft.injectionScopes.map((s) => String(s)))
    setNoticeText('已生成三步引导底稿（未填项统一标记为「待补证据」）')
  }

  async function onKbImport(): Promise<void> {
    const raw = importRaw
    if (!raw.trim()) {
      setNoticeCode('FILES_INVALID')
      setNoticeText('FILES_INVALID：请填写导入内容（每行「文件名|内容」）')
      return
    }
    const out = await act(() =>
      videokbApi().videokbKbImportSources({ kb: buildKb(), raw, scope: importScope || undefined })
    )
    if (!out) return
    const imported = Array.isArray(out.imported) ? out.imported : []
    const errors = Array.isArray(out.errors) ? out.errors : []
    const ok = !!out.ok && errors.length === 0
    const code = ok ? '' : out.code || (errors[0] ? String(errors[0].code) : 'KB_IMPORT_FAILED')
    setImportResult({ ok, code, imported, errors })
    if (ok && out.kb) applyKb(out.kb)
    setNoticeText(ok ? `已导入 ${imported.length} 份来源` : `导入失败：${errors.map((e) => String(e.code)).join('、')}`)
  }

  async function onKbSave(): Promise<void> {
    const out = await act(() => videokbApi().videokbKbSave(buildKb()))
    if (!out || !out.ok) return
    if (out.kb) applyKb(out.kb)
    setKbStatus('已保存知识库')
    setNoticeText('知识库已保存')
  }

  async function onKbLoad(): Promise<void> {
    const out = await act(() => videokbApi().videokbKbLoad(), { swallow: true })
    if (!out) {
      setKbStatus('暂无知识库')
      return
    }
    if (!out.ok) {
      setKbStatus('暂无知识库')
      setNoticeCode('')
      setNoticeText('暂无知识库')
      return
    }
    if (out.kb) {
      applyKb(out.kb)
      setKbStatus(`已加载知识库：${String(out.kb.knowledgeBaseName || '未命名')}`)
    }
  }

  async function onApplyScopes(): Promise<void> {
    const out = await act(() => videokbApi().videokbKbSetScopes({ kb: buildKb(), scopes: kbScopes.slice() }))
    if (!out || !out.ok) return
    if (out.kb) applyKb(out.kb)
    setNoticeText(`已应用作用域：${kbScopes.join('、') || '（空）'}`)
  }

  async function onKbInject(): Promise<void> {
    const scope = injectScope || kbScopes[0] || 'link-positioning'
    setInjectResult(null)
    const keyword = injectKeyword.trim()
    const out = await act(() => videokbApi().videokbKbInject({ kb: buildKb(), scope, keyword: keyword || undefined }))
    if (!out || !out.ok) return
    setInjectResult(out.injection || {})
  }

  async function onObsidianCheck(): Promise<void> {
    const url = obsidianUrl.trim()
    const out = await act(() => videokbApi().videokbObsidianCheck(url))
    if (!out) return
    if (!out.ok) {
      setObsidianResult({ enabled: false, url, code: out.code || 'OBSIDIAN_ENDPOINT_INVALID', message: out.message || '' })
      return
    }
    const ob = out.obsidian || { enabled: false, url }
    setObsidianResult({ enabled: !!ob.enabled, url: String(ob.url || url), code: '', message: '' })
  }

  /* ---------------- 渲染 ---------------- */
  const injection = injectResult || {}
  const connectionCount = Number(injection.connectionCount ?? injection.linkedCount ?? 0) || 0
  const hitCount = Number(injection.hitCount ?? 0) || 0

  return (
    <div className="ecvk-panel" data-testid="ecvk-panel">
      <header className="ecvk-card">
        <h3>电商工具箱 · 视频工坊 + 知识库</h3>
        <p className="ecvk-chip">
          {meta
            ? `模式 ${meta.modes.length} · 音频态 ${meta.audioModes.length} · 创意路线 ${meta.creativeRoutes.length} · 风格 ${meta.styleProfiles.length} · 模型 ${meta.models.length}`
            : '未加载元数据'}
        </p>
        {meta && meta.sourceNotice ? <p className="ecvk-chip">{meta.sourceNotice}</p> : null}
      </header>

      <div className="ecvk-notice" data-testid="ecvk-notice" data-code={noticeCode}>
        {noticeText}
      </div>

      <div className="ecvk-split">
        {/* ==================== 视频工坊 ==================== */}
        <section className="ecvk-card" data-testid="ecvk-video-panel">
          <h3>视频工坊</h3>

          <div className="ecvk-row">
            <label className="ecvk-field">
              <span>模式</span>
              <select data-testid="ecvk-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
                {modeOptions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="ecvk-field">
              <span>音频模式</span>
              <select data-testid="ecvk-audio-mode" value={audioMode} onChange={(e) => setAudioMode(e.target.value)}>
                {audioOptions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="ecvk-field">
              <span>创意路线</span>
              <select
                data-testid="ecvk-route"
                value={creativeRoute}
                onChange={(e) => setCreativeRoute(e.target.value)}
              >
                {routeOptions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="ecvk-row">
            <label className="ecvk-field">
              <span>风格档案</span>
              <select
                data-testid="ecvk-style"
                value={styleProfile}
                onChange={(e) => setStyleProfile(e.target.value)}
              >
                {styleOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="ecvk-field">
              <span>模型</span>
              <select data-testid="ecvk-model" value={model} onChange={(e) => setModel(e.target.value)}>
                {modelOptions.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.key}
                  </option>
                ))}
              </select>
            </label>
            <label className="ecvk-field">
              <span>分辨率</span>
              <select
                data-testid="ecvk-resolution"
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
              >
                {resolutionOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="ecvk-field">
              <span>比例</span>
              <select data-testid="ecvk-ratio" value={ratio} onChange={(e) => setRatio(e.target.value)}>
                {ratioOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="ecvk-field">
              <span>时长（秒）</span>
              <input
                type="number"
                data-testid="ecvk-duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </label>
          </div>

          <div className="ecvk-row">
            <label className="ecvk-field">
              <span>图片数量</span>
              <input type="number" data-testid="ecvk-images" value={images} onChange={(e) => setImages(e.target.value)} />
            </label>
            <label className="ecvk-field">
              <span>视频数量</span>
              <input type="number" data-testid="ecvk-videos" value={videos} onChange={(e) => setVideos(e.target.value)} />
            </label>
            <label className="ecvk-field">
              <span>音频数量</span>
              <input type="number" data-testid="ecvk-audios" value={audios} onChange={(e) => setAudios(e.target.value)} />
            </label>
            <label className="ecvk-field">
              <span>参考帧数量</span>
              <input
                type="number"
                data-testid="ecvk-refs"
                value={referenceFrames}
                onChange={(e) => setReferenceFrames(e.target.value)}
              />
            </label>
          </div>

          <p className="ecvk-chip" data-testid="ecvk-params-hint">
            {paramsHint}
          </p>

          {needsConfirm ? (
            <div className="ecvk-row">
              <label className="ecvk-field">
                <input
                  type="checkbox"
                  data-testid="ecvk-analysis-confirm"
                  checked={analysisConfirmed}
                  onChange={(e) => setAnalysisConfirmed(e.target.checked)}
                />
                <span>素材分析已确认</span>
              </label>
              <label className="ecvk-field">
                <input
                  type="checkbox"
                  data-testid="ecvk-user-confirm"
                  checked={confirmedByUser}
                  onChange={(e) => setConfirmedByUser(e.target.checked)}
                />
                <span>用户已确认</span>
              </label>
            </div>
          ) : null}

          <div className="ecvk-actions">
            <button className="ecvk-btn" data-testid="ecvk-validate-params" onClick={() => void onValidateParams()}>
              校验参数
            </button>
            <label className="ecvk-field">
              <span>任务 ID</span>
              <input data-testid="ecvk-task-id" value={taskId} onChange={(e) => setTaskId(e.target.value)} />
            </label>
            <button className="ecvk-btn" data-testid="ecvk-create-task" onClick={() => void onCreateTask()}>
              创建任务
            </button>
          </div>

          <p
            className="ecvk-chip"
            data-testid="ecvk-params-result"
            data-ok={paramsResult ? String(paramsResult.ok) : 'false'}
            data-code={paramsResult ? paramsResult.code : ''}
          >
            {paramsResult ? paramsResult.text : '尚未校验参数'}
          </p>

          <div className="ecvk-row">
            <span>任务台账（{tasks.length}）</span>
            <span className="ecvk-chip" data-testid="ecvk-task-state" data-state={currentState}>
              {currentState || '未选择任务'}
            </span>
            <button
              className="ecvk-btn"
              data-testid="ecvk-transition"
              disabled={transitionDisabled}
              onClick={() => void onTransition()}
            >
              推进状态
            </button>
          </div>
          <div className="ecvk-list" data-testid="ecvk-task-list">
            {tasks.map((t) => (
              <div
                className="ecvk-item"
                key={String(t.taskId)}
                data-testid="ecvk-task-item"
                data-task-id={String(t.taskId)}
                data-state={String(t.state || '')}
                onClick={() => selectTask(t)}
              >
                <span>
                  {`${String(t.taskId)} · ${String(t.state || '')}（${TASK_STATE_LABELS[String(t.state || '')] || '未知'}）`}
                </span>
              </div>
            ))}
          </div>

          <label className="ecvk-field">
            <span>分镜 JSON</span>
            <textarea
              data-testid="ecvk-storyboard"
              rows={8}
              value={storyboardText}
              onChange={(e) => setStoryboardText(e.target.value)}
              placeholder='{"schemaVersion":"ECOMMERCE_VIDEO_STORYBOARD_V1","mode":"direct"}'
            />
          </label>
          <div className="ecvk-actions">
            <button
              className="ecvk-btn"
              data-testid="ecvk-generate-storyboard"
              onClick={() => void onGenerateStoryboard()}
            >
              生成草稿分镜
            </button>
            <button
              className="ecvk-btn"
              data-testid="ecvk-validate-storyboard"
              onClick={() => void onValidateStoryboard()}
            >
              校验分镜
            </button>
            <button className="ecvk-btn" data-testid="ecvk-save-storyboard" onClick={() => void onSaveStoryboard()}>
              保存分镜
            </button>
          </div>
          <div
            className="ecvk-list"
            data-testid="ecvk-violations"
            data-ok={violations ? String(violations.ok) : 'false'}
            data-code={violations ? violations.code : ''}
          >
            {violations ? (
              violations.ok ? (
                <span>分镜校验通过，无违规</span>
              ) : (
                violations.items.map((v, i) => (
                  <span className="ecvk-chip" key={`${v.code}-${i}`} data-code={v.code}>
                    {`${v.code}：${v.detail}`}
                  </span>
                ))
              )
            ) : (
              <span>尚未校验分镜</span>
            )}
          </div>

          <div className="ecvk-row">
            <label className="ecvk-field">
              <span>素材文件路径</span>
              <input
                data-testid="ecvk-asset-file"
                value={assetFile}
                onChange={(e) => setAssetFile(e.target.value)}
                placeholder="D:\素材\主图.png"
              />
            </label>
            <label className="ecvk-field">
              <span>素材角色</span>
              <select data-testid="ecvk-asset-role" value={assetRole} onChange={(e) => setAssetRole(e.target.value)}>
                {assetRoleOptions.map((r) => (
                  <option key={r} value={r}>
                    {`${ASSET_ROLE_LABELS[r] || r}（${r}）`}
                  </option>
                ))}
              </select>
            </label>
            <button className="ecvk-btn" data-testid="ecvk-add-asset" onClick={() => void onAddAsset()}>
              添加素材
            </button>
          </div>
          <div className="ecvk-list" data-testid="ecvk-asset-list">
            {assets.map((a) => (
              <div
                className="ecvk-item"
                key={String(a.id)}
                data-testid="ecvk-asset-item"
                data-asset-id={String(a.id)}
                data-role={String(a.role || '')}
              >
                <span>{`${String(a.id)} · ${String(a.role || '')} · ${String(a.file || '')}`}</span>
                <button
                  className="ecvk-btn"
                  data-testid="ecvk-remove-asset"
                  data-asset-id={String(a.id)}
                  onClick={() => void onRemoveAsset(String(a.id))}
                >
                  删除
                </button>
              </div>
            ))}
          </div>

          <label className="ecvk-field">
            <span>合规扫描文本</span>
            <textarea
              data-testid="ecvk-compliance-text"
              rows={3}
              value={complianceText}
              onChange={(e) => setComplianceText(e.target.value)}
              placeholder="粘贴文案，扫描限时抢购等违规表达"
            />
          </label>
          <div className="ecvk-actions">
            <button className="ecvk-btn" data-testid="ecvk-scan-compliance" onClick={() => void onScanCompliance()}>
              合规扫描
            </button>
          </div>
          <div className="ecvk-list" data-testid="ecvk-compliance-result" data-hits={String(complianceHits.length)}>
            {complianceHits.length === 0 ? (
              <span>未发现违规表达</span>
            ) : (
              complianceHits.map((h, i) => (
                <span className="ecvk-chip" key={`${h.code}-${i}`} data-code={h.code}>
                  {`${h.code}：${h.label}`}
                </span>
              ))
            )}
          </div>

          <p className="ecvk-chip" data-testid="ecvk-provider-status" data-configured={String(providerConfigured)}>
            {providerConfigured ? `已配置（来源：${String(provider?.source || '本机')}）` : '未配置'} ·{' '}
            {String(provider?.note || KEY_LOCAL_NOTICE)}
          </p>
        </section>

        {/* ==================== 知识库 ==================== */}
        <section className="ecvk-card" data-testid="ecvk-kb-panel">
          <h3>知识库</h3>
          <p className="ecvk-chip">{kbStatus}</p>

          <div className="ecvk-actions">
            <button className="ecvk-btn" data-testid="ecvk-kb-draft" onClick={() => void onKbDraft()}>
              生成三步底稿
            </button>
          </div>

          {KB_FIELD_KEYS.map((key) => (
            <label className="ecvk-field" key={key}>
              <span>{kbFieldLabels[key] || key}</span>
              <input
                data-testid={`ecvk-kb-field-${key}`}
                value={kbFields[key] || ''}
                onChange={(e) => setKbFields((prev) => ({ ...prev, [key]: e.target.value }))}
              />
            </label>
          ))}

          <label className="ecvk-field">
            <span>导入来源（每行「文件名|内容」）</span>
            <textarea
              data-testid="ecvk-kb-import-raw"
              rows={5}
              value={importRaw}
              onChange={(e) => setImportRaw(e.target.value)}
              placeholder={'产品说明.md|这是产品说明正文\n竞品对比.txt|这是竞品对比正文'}
            />
          </label>
          <label className="ecvk-field">
            <span>导入作用域</span>
            <select
              data-testid="ecvk-kb-import-scope"
              value={importScope}
              onChange={(e) => setImportScope(e.target.value)}
            >
              <option value="">不限</option>
              {scopeOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <div className="ecvk-actions">
            <button className="ecvk-btn" data-testid="ecvk-kb-import" onClick={() => void onKbImport()}>
              导入来源
            </button>
            <button className="ecvk-btn" data-testid="ecvk-kb-save" onClick={() => void onKbSave()}>
              保存知识库
            </button>
            <button className="ecvk-btn" data-testid="ecvk-kb-load" onClick={() => void onKbLoad()}>
              加载知识库
            </button>
          </div>
          <div
            className="ecvk-list"
            data-testid="ecvk-kb-import-result"
            data-ok={importResult ? String(importResult.ok) : 'false'}
            data-code={importResult ? importResult.code : ''}
          >
            {importResult ? (
              importResult.ok ? (
                <span>{`已导入 ${importResult.imported.length} 份来源`}</span>
              ) : (
                importResult.errors.map((e, i) => (
                  <span className="ecvk-chip" key={`${String(e.code)}-${i}`} data-code={String(e.code || '')}>
                    {`${String(e.file || '')} · ${String(e.code || '')}：${String(e.message || '')}`}
                  </span>
                ))
              )
            ) : (
              <span>尚未导入来源</span>
            )}
          </div>

          <div className="ecvk-row">
            {scopeOptions.map((s) => (
              <label className="ecvk-field" key={s.id}>
                <input
                  type="checkbox"
                  data-testid={`ecvk-kb-scope-${s.id}`}
                  checked={kbScopes.includes(s.id)}
                  onChange={(e) =>
                    setKbScopes((prev) => (e.target.checked ? [...prev, s.id] : prev.filter((x) => x !== s.id)))
                  }
                />
                <span>{s.label}</span>
              </label>
            ))}
            <button className="ecvk-btn" data-testid="ecvk-kb-apply-scopes" onClick={() => void onApplyScopes()}>
              应用作用域
            </button>
          </div>

          <label className="ecvk-field">
            <span>注入作用域</span>
            <select
              data-testid="ecvk-kb-inject-scope"
              value={injectScope}
              onChange={(e) => setInjectScope(e.target.value)}
            >
              {scopeOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="ecvk-field">
            <span>注入关键词（可选）</span>
            <input data-testid="ecvk-kb-keyword" value={injectKeyword} onChange={(e) => setInjectKeyword(e.target.value)} />
          </label>
          <div className="ecvk-actions">
            <button className="ecvk-btn" data-testid="ecvk-kb-inject" onClick={() => void onKbInject()}>
              注入预览
            </button>
          </div>
          <div className="ecvk-list" data-testid="ecvk-kb-inject-result">
            {injectResult ? (
              <>
                <span className="ecvk-chip" data-connection-count={String(connectionCount)}>
                  {`连接数量：${connectionCount}`}
                </span>
                <span className="ecvk-chip" data-hit-count={String(hitCount)}>
                  {`命中数量：${hitCount}`}
                </span>
                <span className="ecvk-chip">连接数量 ≠ 命中数量</span>
              </>
            ) : (
              <span>尚未注入</span>
            )}
          </div>

          <label className="ecvk-field">
            <span>Obsidian 地址（仅本机回环）</span>
            <input
              data-testid="ecvk-obsidian-url"
              value={obsidianUrl}
              onChange={(e) => setObsidianUrl(e.target.value)}
              placeholder="http://127.0.0.1:27123"
            />
          </label>
          <div className="ecvk-actions">
            <button className="ecvk-btn" data-testid="ecvk-obsidian-check" onClick={() => void onObsidianCheck()}>
              检查连接
            </button>
          </div>
          <div
            className="ecvk-list"
            data-testid="ecvk-obsidian-result"
            data-enabled={obsidianResult ? String(obsidianResult.enabled) : 'false'}
          >
            {obsidianResult ? (
              obsidianResult.enabled ? (
                <span>{`已连接本机 Obsidian：${obsidianResult.url}`}</span>
              ) : (
                <span>
                  {obsidianResult.code
                    ? `${obsidianResult.code}：${obsidianResult.message || '仅允许本机回环地址'}`
                    : '未启用（仅允许 http://127.0.0.1:27123）'}
                </span>
              )
            ) : (
              <span>尚未检查连接</span>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

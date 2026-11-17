import { useEffect, useMemo, useState, type JSX } from 'react'
import {
  api,
  type AllowRule,
  type FileEntry,
  type GatewayStatus,
  type HostEventExportFile,
  type HostEventExportFormat,
  type HostEventLogInfo,
  type LibraryDirInfo,
  type DefaultModelInfo,
  type ModelProvider,
  type RolloutLocalInfo,
  type WriteGuardMode
} from '../api'
import {
  UI_DENSITIES,
  UI_FONTS,
  UI_FONT_SIZES,
  type UiDensity,
  type UiFont
} from '../ui-prefs'

/** 界面主题（深色 / 浅色）—— 与 settings 文件里的 uiTheme 对应 */
export type UiTheme = 'dark' | 'light'

/** 一个设置分组 */
interface SetGroup {
  /** 稳定 key：控件按 key 挂载（真控件） */
  key: string
  title: string
  desc: string
}

/** 一个设置分类 */
interface SetSection {
  key: string
  label: string
  title: string
  desc: string
  groups: SetGroup[]
}

/** 搜索命中的一个分组（分类 › 分组），或一个整类命中（第八十阶段） */
interface SetHit {
  /** 所属分类 key */
  sectionKey: string
  /** 所属分类名（显示用） */
  sectionLabel: string
  /** 分组 key（整类命中时为空串） */
  groupKey: string
  /** 分组标题（显示用；整类命中时 = 分类标题） */
  groupTitle: string
  /** 分组描述（只有描述命中时作为「为什么命中」显示；整类命中时 = 分类描述） */
  groupDesc: string
  /** 分组在该分类内的序号（跳转定位用；整类命中时 = -1） */
  groupIndex: number
  /** 排序权重：0 = 标题前缀命中，1 = 标题包含，2 = 仅描述命中 */
  rank: number
  /** 标题是否命中（决定命中项要不要补描述摘要） */
  titleHit: boolean
  /** 命中粒度：group = 分组命中；section = 分类名/分类描述命中 */
  kind: 'group' | 'section'
}

/** 把命中的关键词包成 <mark>（大小写不敏感，只高亮第一处） */
function highlightHit(text: string, query: string): JSX.Element | string {
  if (!query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx < 0) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="set-hl">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  )
}

/** 字节数 → 人话（设置页显示事件日志体积用） */
function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '-'
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`
}

/**
 * 上次自动拉起内核的结果（第八十五阶段）。
 * 由主进程写进 settings 顶层扁平键 lastAutoStart —— 真数据，不是界面编的。
 */
interface AutoStartRecord {
  /** ISO 时间戳 */
  at: string
  ok: boolean
  port?: number | null
  error?: string | null
}

/** ISO 时间戳 → 本地可读时间 */
function formatStamp(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(
    d.getMinutes()
  )}:${p(d.getSeconds())}`
}

/**
 * 参与文档预览的格式（第八十一阶段）。
 * CSV 自第七十五阶段起后端已支持，但文件库路由门此前把它漏在外面 —— 本轮打通。
 */
const PREVIEW_FORMATS: Array<{ ext: string; label: string }> = [
  { ext: 'pdf', label: 'PDF' },
  { ext: 'docx', label: 'DOCX' },
  { ext: 'pptx', label: 'PPTX' },
  { ext: 'xlsx', label: 'XLSX' },
  { ext: 'csv', label: 'CSV' }
]

/** 左侧导航按「常用 / 能力 / 关于」三段分组（v2 定稿原型） */
const SECTIONS: Array<{ group: string; items: SetSection[] }> = [
  {
    group: '常用',
    items: [
      {
        key: 'general',
        label: '常规',
        title: '常规',
        desc: 'ecclaw 的基础行为。所有改动即时生效。',
        groups: [
          { key: 'startup', title: '启动', desc: '应用启动时自动拉起内核网关。' },
          { key: 'defaultView', title: '默认工作区', desc: '打开应用时默认进入的视图。' },
          { key: 'update', title: '更新', desc: '检查远端平台包仓库的新版本。' }
        ]
      },
      {
        key: 'appearance',
        label: '外观',
        title: '外观',
        desc: '界面配色、字号与信息密度。',
        groups: [
          { key: 'theme', title: '主题', desc: '界面配色方案（深色 / 浅色），立即生效并记住。' },
          { key: 'font', title: '字体与字号', desc: '界面字体族与整体字号，立即生效。' },
          { key: 'density', title: '信息密度', desc: '列表与卡片的行高与间距，立即生效。' }
        ]
      }
    ]
  },
  {
    group: '能力',
    items: [
      {
        key: 'providers',
        label: '模型与服务商',
        title: '模型与服务商',
        desc: '大模型 Provider、默认模型与连通性。',
        groups: [
          { key: 'defaultProvider', title: '默认服务商', desc: '未显式指定时使用的 Provider。' },
          { key: 'defaultModel', title: '默认模型', desc: '新会话默认使用的模型 id。' },
          { key: 'connectivity', title: '连通性测试', desc: '保存前的可用性探测策略。' }
        ]
      },
      {
        key: 'skills',
        label: '技能与平台包',
        title: '技能与平台包',
        desc: '托管技能目录、平台包仓库与灰度策略。',
        groups: [
          { key: 'skillSync', title: '技能同步', desc: '把平台包能力生成到托管技能目录（手动触发）。' },
          { key: 'packageRepo', title: '平台包仓库', desc: '远程包仓库的 index.json 地址。' },
          { key: 'rollout', title: '灰度策略', desc: '按客户端分桶的发布比例。' }
        ]
      },
      {
        key: 'files',
        label: '文件库',
        title: '文件库',
        desc: '文件库目录与文档预览行为。',
        groups: [
          { key: 'libraryDir', title: '库目录', desc: '文件库监听的目录位置。' },
          { key: 'previewBehavior', title: '预览行为', desc: '打开文档时是否自动渲染首页位图。' },
          { key: 'fileTypes', title: '文件类型', desc: '参与预览的格式范围。' }
        ]
      },
      {
        key: 'host',
        label: '宿主与护栏',
        title: '宿主与护栏',
        desc: '内嵌浏览器宿主与写操作信任规则。',
        groups: [
          { key: 'writeMode', title: '写操作模式', desc: '每次询问 / 直接放行 / 全部拒绝。' },
          { key: 'siteTrust', title: '站点信任', desc: '按站点与路径持久化的放行规则。' },
          { key: 'eventRetention', title: '事件保留', desc: '宿主事件日志的保留期与当前占用。' }
        ]
      }
    ]
  },
  {
    group: '关于',
    items: [
      {
        key: 'about',
        label: '版本与诊断',
        title: '版本与诊断',
        desc: '应用版本、内核状态与诊断信息。',
        groups: [
          { key: 'version', title: '版本信息', desc: '应用版本与构建时间。' },
          { key: 'kernel', title: '内核状态', desc: '网关地址、端口与最近一次启动结果。' },
          { key: 'diagnostics', title: '诊断导出', desc: '导出宿主事件日志与已有导出物，便于排查。' }
        ]
      }
    ]
  }
]

const ALL_ITEMS: SetSection[] = SECTIONS.flatMap((s) => s.items)

/** 写操作三档策略的界面文案 */
const GUARD_MODE_TEXT: Record<WriteGuardMode, string> = {
  ask: '每次询问（默认）',
  allow: '直接放行',
  deny: '全部拒绝'
}

/** 设置页外部要用的东西：主题与默认工作区由外壳持有（App.tsx），这里只负责改它们 */
interface SettingsProps {
  theme: UiTheme
  onThemeChange: (next: UiTheme) => void
  /** 界面字体族（第八十六阶段） */
  uiFont: UiFont
  onUiFontChange: (next: UiFont) => void
  /** 界面字号（第八十六阶段） */
  uiFontSize: number
  onUiFontSizeChange: (next: number) => void
  /** 信息密度（第八十六阶段） */
  uiDensity: UiDensity
  onUiDensityChange: (next: UiDensity) => void
  defaultView: string
  onDefaultViewChange: (next: string) => void
  /** 可选的业务视图（活动栏那几项） */
  viewOptions: Array<{ key: string; label: string }>
  appVersion: string
}

/**
 * 设置页（第七十六阶段骨架 → 第七十七阶段接真数据）。
 * 左分类导航 + 搜索框 + 分组卡片；有真实后端支撑的分组接真控件，
 * 没有后端支撑的分组保留占位（明确写「尚未接入」，不做假开关）。
 */
export default function Settings(props: SettingsProps): JSX.Element {
  const {
    theme,
    onThemeChange,
    uiFont,
    onUiFontChange,
    uiFontSize,
    onUiFontSizeChange,
    uiDensity,
    onUiDensityChange,
    defaultView,
    onDefaultViewChange,
    viewOptions,
    appVersion
  } = props
  const [activeKey, setActiveKey] = useState('general')
  const [query, setQuery] = useState('')
  /** 模型与服务商 */
  const [providers, setProviders] = useState<ModelProvider[]>([])
  /** 宿主与护栏 */
  const [guardMode, setGuardMode] = useState<WriteGuardMode>('ask')
  const [rules, setRules] = useState<AllowRule[]>([])
  /** 技能与平台包 */
  const [repoUrl, setRepoUrl] = useState('')
  const [repoMsg, setRepoMsg] = useState('')
  const [repoBusy, setRepoBusy] = useState(false)
  /** 已安装平台包数量（技能同步分组的状态行） */
  const [pkgCount, setPkgCount] = useState<number | null>(null)
  const [syncBusy, setSyncBusy] = useState(false)
  const [syncMsg, setSyncMsg] = useState('')
  /** 版本与诊断 */
  const [gateway, setGateway] = useState<GatewayStatus | null>(null)
  const [modelMsg, setModelMsg] = useState('')
  /** 宿主事件落盘概况（事件保留分组） */
  const [logInfo, setLogInfo] = useState<HostEventLogInfo | null>(null)
  /** 事件导出物清单（诊断导出分组） */
  const [exportFiles, setExportFiles] = useState<HostEventExportFile[]>([])
  const [exportBusy, setExportBusy] = useState(false)
  const [exportMsg, setExportMsg] = useState('')
  /** 文件库（库目录 / 文件类型 / 预览行为三个分组，第八十一阶段接真数据） */
  const [libDir, setLibDir] = useState<LibraryDirInfo | null>(null)
  const [libFiles, setLibFiles] = useState<FileEntry[]>([])
  /** 打开文档时是否自动渲染首页位图（落盘在 settings 顶层扁平键 previewAutoRender） */
  const [previewAutoRender, setPreviewAutoRender] = useState(true)
  const [libMsg, setLibMsg] = useState('')
  /** 内核默认模型（agents.defaults.model.primary，第八十二阶段接真数据） */
  const [kernelModel, setKernelModel] = useState<DefaultModelInfo | null>(null)
  /** 已装平台包明细（更新分组用） */
  const [pkgRows, setPkgRows] = useState<
    { id: string; name: string; version: string; pages: number }[]
  >([])
  const [updateMsg, setUpdateMsg] = useState('')
  const [updateBusy, setUpdateBusy] = useState(false)
  /** 连通性测试（第八十三阶段接真数据） */
  /** 保存服务商前是否先做一次真实探测（落盘在 settings 顶层扁平键 testProviderBeforeSave） */
  const [testBeforeSave, setTestBeforeSave] = useState(false)
  const [connBusy, setConnBusy] = useState(false)
  const [connMsg, setConnMsg] = useState('')
  /** 每个服务商的最近一次探测结果（真数据：后端返回的 ok / message / latencyMs） */
  const [connResults, setConnResults] = useState<
    Record<string, { ok: boolean; message: string; latencyMs?: number }>
  >({})
  /** 灰度策略（第八十四阶段接真数据：本机匿名标识 + 本地分桶自检） */
  const [rolloutInfo, setRolloutInfo] = useState<RolloutLocalInfo | null>(null)
  const [rolloutId, setRolloutId] = useState('')
  const [rolloutPercent, setRolloutPercent] = useState('')
  const [rolloutMsg, setRolloutMsg] = useState('')
  const [rolloutBusy, setRolloutBusy] = useState(false)
  /** 启动时自动拉起内核（第八十五阶段；落盘在 settings 顶层扁平键 autoStartGateway） */
  const [autoStart, setAutoStart] = useState(false)
  /** 上次自动拉起的结果（主进程落盘的 lastAutoStart；真数据） */
  const [lastAutoStart, setLastAutoStart] = useState<AutoStartRecord | null>(null)
  const [startupMsg, setStartupMsg] = useState('')

  /** 搜索：命中的分组 + 只命中分类名/分类描述的分类（第八十阶段补齐分类级命中） */
  const hitGroups = useMemo<SetHit[]>(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const out: SetHit[] = []
    for (const s of SECTIONS) {
      for (const i of s.items) {
        const groupHits: SetHit[] = []
        i.groups.forEach((g, gi) => {
          const title = g.title.toLowerCase()
          const titleHit = title.includes(q)
          const descHit = g.desc.toLowerCase().includes(q)
          if (!titleHit && !descHit) return
          groupHits.push({
            sectionKey: i.key,
            sectionLabel: i.label,
            groupKey: g.key,
            groupTitle: g.title,
            groupDesc: g.desc,
            groupIndex: gi,
            rank: title.startsWith(q) ? 0 : titleHit ? 1 : 2,
            titleHit,
            kind: 'group'
          })
        })
        out.push(...groupHits)
        // 分类级命中：分类名 / 分类标题 / 分类描述命中，且该分类内**没有任何分组命中**
        // （分组命中已经在「where」里带出分类名，再单列一条分类没有信息量）
        if (groupHits.length > 0) continue
        const label = i.label.toLowerCase()
        const title = i.title.toLowerCase()
        const desc = i.desc.toLowerCase()
        const titleHit = label.includes(q) || title.includes(q)
        const descHit = desc.includes(q)
        if (!titleHit && !descHit) continue
        out.push({
          sectionKey: i.key,
          sectionLabel: i.label,
          groupKey: '',
          groupTitle: i.title,
          groupDesc: i.desc,
          groupIndex: -1,
          rank: label.startsWith(q) || title.startsWith(q) ? 0 : titleHit ? 1 : 2,
          titleHit,
          kind: 'section'
        })
      }
    }
    // 标题前缀 > 标题包含 > 仅描述命中；同档保持定义顺序（sort 稳定 + 显式序号兜底）
    return out
      .map((h, idx) => ({ h, idx }))
      .sort((a, b) => a.h.rank - b.h.rank || a.idx - b.idx)
      .map((x) => x.h)
  }, [query])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SECTIONS
    const hitSections = new Set(hitGroups.map((h) => h.sectionKey))
    return SECTIONS.map((s) => ({
      ...s,
      items: s.items.filter(
        (i) =>
          i.label.toLowerCase().includes(q) ||
          i.title.toLowerCase().includes(q) ||
          i.desc.toLowerCase().includes(q) ||
          hitSections.has(i.key)
      )
    })).filter((s) => s.items.length > 0)
  }, [query, hitGroups])

  /** 当前分类：被搜索过滤掉时落到第一个命中分类（派生，不改 state） */
  const active = useMemo(() => {
    const kept = filtered.some((s) => s.items.some((i) => i.key === activeKey))
    if (kept) return ALL_ITEMS.find((i) => i.key === activeKey) ?? ALL_ITEMS[0]
    return filtered[0]?.items[0] ?? ALL_ITEMS[0]
  }, [filtered, activeKey])

  /** 当前分类里命中的分组（卡片高亮） */
  const hitGroupKeys = useMemo(
    () => new Set(hitGroups.filter((h) => h.sectionKey === active.key).map((h) => h.groupKey)),
    [hitGroups, active.key]
  )

  /** 点命中项 → 跳到该分类并闪一下该分组 */
  const [jumpTo, setJumpTo] = useState<SetHit | null>(null)
  useEffect(() => {
    if (!jumpTo || jumpTo.sectionKey !== active.key) return
    // 整类命中 → 定位到分类标题；分组命中 → 定位到该分组卡片
    const el =
      jumpTo.kind === 'section'
        ? document.querySelector('[data-testid="set-title"]')
        : document.querySelector(`[data-testid="set-group-${jumpTo.groupIndex}"]`)
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    el?.classList.add('hit-flash')
    const timer = setTimeout(() => {
      el?.classList.remove('hit-flash')
      setJumpTo(null)
    }, 1200)
    return () => clearTimeout(timer)
  }, [jumpTo, active.key])

  // 真实数据：模型服务商 / 护栏策略与站点信任 / 网关状态 / 已存的仓库地址
  useEffect(() => {
    void api.providers.list().then(setProviders)
    void api.host.writeGuardMode().then(setGuardMode)
    void api.host.guardAllowlist().then(setRules)
    void api.gateway.status().then(setGateway)
    void api.settings.get().then((settings) => {
      const saved = settings.packageRepo as { baseUrl?: string } | undefined
      if (saved?.baseUrl) setRepoUrl(saved.baseUrl)
      // 「自动渲染首页位图」：缺省开，只有显式存了 false 才关
      if (settings.previewAutoRender === false) setPreviewAutoRender(false)
      // 「保存服务商前先测连通性」：缺省关，只有显式存了 true 才开（第八十三阶段）
      if (settings.testProviderBeforeSave === true) setTestBeforeSave(true)
      // 「启动时自动拉起内核」：缺省关，只有显式存了 true 才开（第八十五阶段）
      if (settings.autoStartGateway === true) setAutoStart(true)
      const last = settings.lastAutoStart as AutoStartRecord | undefined
      if (last && typeof last === 'object' && typeof last.at === 'string') setLastAutoStart(last)
    })
    // 文件库：库目录 + 库内文件清单（第八十一阶段）
    void api.files
      .libraryDir()
      .then(setLibDir)
      .catch(() => setLibDir(null))
    void api.files
      .list()
      .then(setLibFiles)
      .catch(() => setLibFiles([]))
    void api.packages
      .list()
      .then((list) => {
        setPkgCount(list.length)
        setPkgRows(
          list.map((p) => ({
            id: p.manifest?.packageId ?? '',
            name: p.manifest?.displayName ?? '',
            version: p.manifest?.version ?? '',
            pages: Array.isArray(p.manifest?.pages) ? p.manifest.pages.length : 0
          }))
        )
      })
      .catch(() => setPkgCount(null))
    // 内核默认模型（第八十二阶段）
    void api.providers
      .defaultModel()
      .then(setKernelModel)
      .catch(() => setKernelModel(null))
    // 灰度策略：本机匿名标识 + 分桶区间（第八十四阶段；只读本地，不联网）
    void api.packages
      .rolloutInfo()
      .then(setRolloutInfo)
      .catch(() => setRolloutInfo(null))
    // 事件落盘概况 + 导出物清单（第八十阶段：事件保留 / 诊断导出接真数据）
    void api.host
      .hostEventLogInfo()
      .then(setLogInfo)
      .catch(() => setLogInfo(null))
    void api.host
      .listEventExports()
      .then(setExportFiles)
      .catch(() => setExportFiles([]))
  }, [])

  /** 库内文件按扩展名计数 + 总体积（文件类型 / 库目录分组用） */
  const libStats = useMemo(() => {
    const byExt = new Map<string, number>()
    let totalBytes = 0
    for (const f of libFiles) {
      const m = /\.([A-Za-z0-9]+)$/.exec(f.name)
      const ext = m ? m[1].toLowerCase() : '其他'
      byExt.set(ext, (byExt.get(ext) ?? 0) + 1)
      totalBytes += f.size
    }
    const previewExts = new Set(PREVIEW_FORMATS.map((t) => t.ext))
    let other = 0
    for (const [ext, n] of byExt) if (!previewExts.has(ext)) other += n
    return { byExt, totalBytes, other }
  }, [libFiles])

  /** 「打开文档时自动渲染首页位图」开关（落盘到 settings 顶层扁平键） */
  const toggleAutoRender = async (next: boolean): Promise<void> => {
    setPreviewAutoRender(next)
    setLibMsg('')
    try {
      await api.settings.set({ previewAutoRender: next })
      setLibMsg(next ? '已开启：打开 PDF 时自动渲染第 1 页位图' : '已关闭：打开 PDF 时不再自动渲染第 1 页位图')
    } catch (err) {
      setPreviewAutoRender(!next)
      setLibMsg(`保存失败：${(err as Error).message}`)
    }
  }

  /** 当前默认模型（内核只有一个全局默认：agents.defaults.model.primary） */
  const defaultModel = useMemo(() => {
    const p = providers.find((x) => x.defaultModel)
    return p ? { providerId: p.id, modelId: p.defaultModel as string, label: `${p.label} · ${p.defaultModel}` } : null
  }, [providers])

  /** 可选的「服务商 / 模型」组合（下拉用序号做 value，避免模型 id 含 / 时解析歧义） */
  const modelChoices = useMemo(
    () =>
      providers.flatMap((p) =>
        p.models.map((m) => ({ providerId: p.id, modelId: m, label: `${p.label} · ${m}` }))
      ),
    [providers]
  )

  const pickModel = async (index: string): Promise<void> => {
    const choice = modelChoices[Number(index)]
    if (!choice) return
    setModelMsg('')
    try {
      setProviders(await api.providers.setDefaultModel(choice.providerId, choice.modelId))
      setModelMsg(`内核默认模型已设为 ${choice.providerId}/${choice.modelId}`)
    } catch (err) {
      setModelMsg(`设置默认失败：${(err as Error).message}`)
    }
  }

  const pickGuardMode = async (mode: WriteGuardMode): Promise<void> => {
    setGuardMode(await api.host.setWriteGuardMode(mode))
  }

  /** 手动全量同步：每个已安装平台包 → 托管技能目录（与「平台包」视图同一后端） */
  const syncSkills = async (): Promise<void> => {
    setSyncBusy(true)
    setSyncMsg('')
    try {
      const results = await api.packages.syncSkills()
      const ok = results.filter((r) => r.skillPath).length
      const failed = results.filter((r) => r.error)
      setSyncMsg(
        failed.length
          ? `已生成 ${ok} 个托管技能；失败 ${failed.length} 个：${failed
              .map((r) => `${r.packageId}（${r.error}）`)
              .join('、')}`
          : `已生成 ${ok} 个托管技能（可在「技能」视图查看）`
      )
    } catch (err) {
      setSyncMsg(`同步失败：${(err as Error).message}`)
    } finally {
      setSyncBusy(false)
    }
  }

  const saveRepo = async (): Promise<void> => {
    setRepoBusy(true)
    setRepoMsg('')
    try {
      await api.settings.set({ packageRepo: { baseUrl: repoUrl.trim() } })
      setRepoMsg('已保存平台包仓库地址')
    } catch (err) {
      setRepoMsg(`保存失败：${(err as Error).message}`)
    } finally {
      setRepoBusy(false)
    }
  }

  const testRepo = async (): Promise<void> => {
    setRepoBusy(true)
    setRepoMsg('')
    try {
      const index = await api.packages.repoIndex(repoUrl.trim())
      setRepoMsg(`连通正常，远端清单 ${index.packages.length} 个包`)
    } catch (err) {
      setRepoMsg(`拉取清单失败：${(err as Error).message}`)
    } finally {
      setRepoBusy(false)
    }
  }

  /** 与远端平台包仓库比对版本（按需触发；仓库地址未配置时如实显示失败原因） */
  const checkUpdates = async (): Promise<void> => {
    setUpdateBusy(true)
    setUpdateMsg('')
    try {
      const index = await api.packages.repoIndex(repoUrl.trim())
      const remote = index?.packages ?? []
      const newer = remote.filter((r) => {
        const local = pkgRows.find((p) => p.id === r.packageId)
        return Boolean(local && r.version && r.version !== local.version)
      })
      setUpdateMsg(
        newer.length === 0
          ? `远端 ${remote.length} 个包，本机已装版本都是最新的`
          : `远端有 ${newer.length} 个新版本：` +
              newer.map((r) => `${r.packageId} ${r.version}`).join('、')
      )
    } catch (err) {
      setUpdateMsg(`远端比对失败：${(err as Error).message}`)
    } finally {
      setUpdateBusy(false)
    }
  }

  /** 「保存服务商前先测连通性」开关（落盘到 settings 顶层扁平键；主进程保存时据此先探测） */
  const toggleTestBeforeSave = async (next: boolean): Promise<void> => {
    setTestBeforeSave(next)
    setConnMsg('')
    try {
      await api.settings.set({ testProviderBeforeSave: next })
      setConnMsg(
        next
          ? '已开启：保存服务商会先做一次真实探测，探测不通过则不保存'
          : '已关闭：保存服务商不做连通性探测'
      )
    } catch (err) {
      setTestBeforeSave(!next)
      setConnMsg(`保存失败：${(err as Error).message}`)
    }
  }

  /** 「启动时自动拉起内核」开关（落盘到 settings 顶层扁平键；主进程启动时读它） */
  const toggleAutoStart = async (next: boolean): Promise<void> => {
    setAutoStart(next)
    setStartupMsg('')
    try {
      await api.settings.set({ autoStartGateway: next })
      setStartupMsg(
        next
          ? '已开启：下次打开应用会自动拉起内核网关'
          : '已关闭：打开应用不会自动拉起内核，需要手动启动'
      )
    } catch (err) {
      setAutoStart(!next)
      setStartupMsg(`保存失败：${(err as Error).message}`)
    }
  }

  /** 切到「常规」分类时重读一次设置（主进程可能刚写完 lastAutoStart） */
  useEffect(() => {
    if (active.key !== 'general') return
    void api.settings.get().then((settings) => {
      const last = settings.lastAutoStart as AutoStartRecord | undefined
      if (last && typeof last === 'object' && typeof last.at === 'string') setLastAutoStart(last)
    })
  }, [active.key])

  /** 按需探测单个服务商的连通性（真打接口；成功失败都如实显示后端返回） */
  const testOneProvider = async (p: ModelProvider): Promise<void> => {
    setConnBusy(true)
    setConnMsg('')
    try {
      const r = await api.providers.test(p)
      setConnResults((prev) => ({
        ...prev,
        [p.id]: { ok: r.ok, message: r.message, latencyMs: r.latencyMs }
      }))
      const latency = typeof r.latencyMs === 'number' ? ` · ${r.latencyMs} ms` : ''
      setConnMsg(`${p.label}：${r.ok ? '连接正常' : '连接失败'} · ${r.message}${latency}`)
    } catch (err) {
      const message = (err as Error).message
      setConnResults((prev) => ({ ...prev, [p.id]: { ok: false, message } }))
      setConnMsg(`${p.label}：连接失败 · ${message}`)
    } finally {
      setConnBusy(false)
    }
  }

  /** 导出宿主事件日志（真写文件到宿主导出目录；导出物不自动删，由用户自己清理） */
  const exportEvents = async (format: HostEventExportFormat): Promise<void> => {
    setExportBusy(true)
    setExportMsg('')
    try {
      const r = await api.host.exportHostEvents(undefined, { format })
      setExportMsg(
        `已导出 ${r.count} 条事件（${formatBytes(r.bytes)}）→ ${r.file}` +
          (r.truncated ? '；已达单次导出上限（5 万条），更早的事件未导出' : '')
      )
      setExportFiles(await api.host.listEventExports())
    } catch (err) {
      setExportMsg(`导出失败：${(err as Error).message}`)
    } finally {
      setExportBusy(false)
    }
  }

  /** 在系统文件管理器里定位一个导出物 */
  const locateExport = async (file: string): Promise<void> => {
    try {
      const ok = await api.host.showInFolder(file)
      if (!ok) setExportMsg('无法在文件管理器中定位该文件')
    } catch (err) {
      setExportMsg(`定位失败：${(err as Error).message}`)
    }
  }

  /** 本机分桶自检：分桶由主进程算（渲染侧不复刻算法，避免两套实现漂） */
  const calcRollout = async (): Promise<void> => {
    const id = rolloutId.trim()
    if (!id) {
      setRolloutMsg('请先填写灰度 ID（远端 index.json 里的 rollout.id）')
      return
    }
    const raw = rolloutPercent.trim()
    const percent = raw === '' ? undefined : Number(raw)
    if (percent !== undefined && !Number.isFinite(percent)) {
      setRolloutMsg('灰度比例必须是 0-100 的数字，或留空只算分桶')
      return
    }
    setRolloutBusy(true)
    setRolloutMsg('')
    try {
      const info = await api.packages.rolloutInfo(id, percent)
      setRolloutInfo(info)
      const probe = info.probe
      if (!probe) {
        setRolloutMsg('没有算出分桶结果')
        return
      }
      setRolloutMsg(
        `灰度 ID ${probe.rolloutId}：分桶 ${probe.bucket} · ` +
          (probe.eligible === undefined
            ? `需要灰度比例 ≥ ${probe.bucket + 1}% 才命中`
            : `${probe.eligible ? '命中灰度' : '未命中灰度'}（比例 ${probe.percent}%）`)
      )
    } catch (err) {
      setRolloutMsg(`计算失败：${(err as Error).message}`)
    } finally {
      setRolloutBusy(false)
    }
  }

  /** 有真实后端支撑的分组 → 真控件；其余 → 占位（明确写「尚未接入」） */
  const renderControl = (g: SetGroup): JSX.Element | null => {
    switch (g.key) {
      case 'startup':
        return (
          <div data-testid="set-ctl-startup">
            <div className="set-row">
              <label htmlFor="set-auto-start">启动行为</label>
              <select
                id="set-auto-start"
                data-testid="set-autostart-toggle"
                value={autoStart ? 'on' : 'off'}
                onChange={(e) => void toggleAutoStart(e.target.value === 'on')}
              >
                <option value="on">打开应用时自动拉起内核</option>
                <option value="off">不自动拉起（手动启动）</option>
              </select>
              <span className="set-msg">下次打开应用时生效；开关只落本地设置，不上传</span>
            </div>
            {startupMsg ? (
              <p className="set-msg" data-testid="set-startup-msg">
                {startupMsg}
              </p>
            ) : null}
            <p className="set-msg" data-testid="set-startup-note">
              内核冷启动可能要几十秒（本机实测 31–47 秒）；自动拉起在后台进行，不阻塞窗口
            </p>
            <p className="set-value" data-testid="set-startup-last">
              上次自动拉起：
              {lastAutoStart
                ? `${formatStamp(lastAutoStart.at)} · ${lastAutoStart.ok ? '成功' : '失败'}`
                : '尚无记录（开关关着，或本次启动还没自动拉起）'}
            </p>
            {lastAutoStart && !lastAutoStart.ok && lastAutoStart.error ? (
              <p className="set-msg err" data-testid="set-startup-error">
                失败原因：{lastAutoStart.error}
              </p>
            ) : null}
            <p className="set-msg" data-testid="set-startup-binary">
              内核可执行文件：{gateway?.binary ?? '未找到（将回落到 PATH 上的 openclaw）'}
            </p>
          </div>
        )
      case 'defaultView':
        return (
          <div className="set-row" data-testid="set-ctl-defaultView">
            <label htmlFor="set-default-view">默认视图</label>
            <select
              id="set-default-view"
              value={defaultView}
              onChange={(e) => onDefaultViewChange(e.target.value)}
            >
              {viewOptions.map((v) => (
                <option key={v.key} value={v.key}>
                  {v.label}
                </option>
              ))}
            </select>
            <span className="set-msg">下次打开应用时直接进入该视图</span>
          </div>
        )
      case 'theme':
        return (
          <div className="set-row" data-testid="set-ctl-theme">
            <label htmlFor="set-theme">配色</label>
            <select id="set-theme" value={theme} onChange={(e) => onThemeChange(e.target.value === 'light' ? 'light' : 'dark')}>
              <option value="dark">深色（VS Code Dark+）</option>
              <option value="light">浅色（VS Code Light Modern）</option>
            </select>
            <span className="set-msg">立即生效并记住</span>
          </div>
        )
      case 'font':
        return (
          <div data-testid="set-ctl-font">
            <div className="set-row">
              <label htmlFor="set-font-family">界面字体</label>
              <select
                id="set-font-family"
                data-testid="set-font-family"
                value={uiFont}
                onChange={(e) => onUiFontChange(e.target.value as UiFont)}
              >
                {UI_FONTS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
              <span className="set-msg">立即生效；代码与等宽文本仍用等宽字体</span>
            </div>
            <div className="set-row">
              <label htmlFor="set-font-size">界面字号</label>
              <select
                id="set-font-size"
                data-testid="set-font-size"
                value={String(uiFontSize)}
                onChange={(e) => onUiFontSizeChange(Number(e.target.value))}
              >
                {UI_FONT_SIZES.map((s) => (
                  <option key={s} value={String(s)}>
                    {s} px
                  </option>
                ))}
              </select>
              <span className="set-msg">整体等比缩放（消息、列表、设置页一起变）</span>
            </div>
          </div>
        )
      case 'density':
        return (
          <div className="set-row" data-testid="set-ctl-density">
            <label htmlFor="set-density">信息密度</label>
            <select
              id="set-density"
              data-testid="set-density"
              value={uiDensity}
              onChange={(e) => onUiDensityChange(e.target.value as UiDensity)}
            >
              {UI_DENSITIES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
            <span className="set-msg">立即生效；影响列表与卡片的行高、间距</span>
          </div>
        )
      case 'defaultModel':
        return (
          <div className="set-row" data-testid="set-ctl-defaultModel">
            <label htmlFor="set-default-model">默认模型</label>
            <select
              id="set-default-model"
              value={defaultModel ? String(modelChoices.findIndex((c) => c.providerId === defaultModel.providerId && c.modelId === defaultModel.modelId)) : ''}
              onChange={(e) => void pickModel(e.target.value)}
            >
              <option value="">未设置</option>
              {modelChoices.map((c, i) => (
                <option key={`${c.providerId}/${c.modelId}`} value={String(i)}>
                  {c.label}
                </option>
              ))}
            </select>
            <span className="set-msg">{defaultModel ? `当前：${defaultModel.label}` : '当前未设置默认模型'}</span>
            {modelMsg ? <p className="set-msg">{modelMsg}</p> : null}
          </div>
        )
      case 'skillSync':
        return (
          <div className="set-row" data-testid="set-ctl-skillSync">
            <label>托管技能</label>
            <button
              className="primary"
              data-testid="set-sync-skills"
              disabled={syncBusy}
              onClick={() => void syncSkills()}
            >
              {syncBusy ? '同步中…' : '立即同步'}
            </button>
            <span className="set-msg" data-testid="set-sync-msg">
              {syncMsg ||
                (pkgCount === null
                  ? '正在读取平台包…'
                  : `已安装 ${pkgCount} 个平台包；安装后需手动生成托管技能`)}
            </span>
          </div>
        )
      case 'packageRepo':
        return (
          <>
            <div className="set-row" data-testid="set-ctl-packageRepo">
              <label htmlFor="set-repo-url">仓库地址</label>
              <input
                id="set-repo-url"
                type="text"
                value={repoUrl}
                placeholder="https://…/index.json"
                onChange={(e) => setRepoUrl(e.target.value)}
              />
              <button className="primary" disabled={repoBusy} onClick={() => void saveRepo()}>
                保存
              </button>
              <button className="ghost" disabled={repoBusy} onClick={() => void testRepo()}>
                测试连接
              </button>
            </div>
            {repoMsg ? <p className="set-msg">{repoMsg}</p> : null}
          </>
        )
      case 'rollout':
        return (
          <div data-testid="set-ctl-rollout">
            <p className="set-value" data-testid="set-rollout-clientid">
              本机客户端标识：{rolloutInfo ? rolloutInfo.clientId : '读取中…'}
            </p>
            <p className="set-msg" data-testid="set-rollout-rule">
              分桶规则：sha256(客户端标识:灰度 ID) 取前 8 位十六进制 % 100 →
              {rolloutInfo ? `${rolloutInfo.bucketMin}-${rolloutInfo.bucketMax}` : '0-99'} 桶；
              准入顺序：排除名单 &gt; 内测名单 &gt; 分桶小于灰度比例
            </p>
            <div className="set-row">
              <label htmlFor="set-rollout-id">灰度 ID</label>
              <input
                id="set-rollout-id"
                type="text"
                data-testid="set-rollout-id-input"
                value={rolloutId}
                placeholder="远端 index.json 里的 rollout.id"
                onChange={(e) => setRolloutId(e.target.value)}
              />
              <label htmlFor="set-rollout-percent">灰度比例</label>
              <input
                id="set-rollout-percent"
                type="text"
                data-testid="set-rollout-percent-input"
                value={rolloutPercent}
                placeholder="0-100，可留空"
                onChange={(e) => setRolloutPercent(e.target.value)}
              />
              <button
                className="primary"
                data-testid="set-rollout-calc"
                disabled={rolloutBusy}
                onClick={() => void calcRollout()}
              >
                {rolloutBusy ? '计算中…' : '本地计算分桶'}
              </button>
            </div>
            {rolloutMsg ? (
              <p className="set-msg" data-testid="set-rollout-msg">
                {rolloutMsg}
              </p>
            ) : null}
            <p className="set-msg">
              客户端标识只落本地设置、绝不上传；同一标识 + 同一灰度 ID 恒定，重启不变
            </p>
          </div>
        )
      case 'writeMode':
        return (
          <div className="set-row" data-testid="set-ctl-writeMode">
            <label htmlFor="set-write-mode">写操作</label>
            <select
              id="set-write-mode"
              value={guardMode}
              onChange={(e) => void pickGuardMode(e.target.value as WriteGuardMode)}
            >
              {(Object.keys(GUARD_MODE_TEXT) as WriteGuardMode[]).map((m) => (
                <option key={m} value={m}>
                  {GUARD_MODE_TEXT[m]}
                </option>
              ))}
            </select>
            <span className="set-msg">改动页面的操作（点按 / 滚动）按此策略处理</span>
          </div>
        )
      case 'siteTrust':
        return (
          <div data-testid="set-ctl-siteTrust">
            <p className="set-value">
              已持久化信任 {rules.length} 个站点
              {rules.length === 0 ? '（暂无）' : ''}
            </p>
            {rules.length > 0 ? (
              <ul className="set-list">
                {rules.map((r, i) => (
                  <li key={`${r.host}-${i}`}>{r.host}</li>
                ))}
              </ul>
            ) : null}
          </div>
        )
      case 'update':
        return (
          <div data-testid="set-ctl-update">
            <p className="set-value" data-testid="set-update-summary">
              已装 {pkgRows.length} 个平台包
            </p>
            <ul className="set-list" data-testid="set-update-pkgs">
              {pkgRows.slice(0, 8).map((p) => (
                <li key={p.id} data-testid={`set-update-pkg-${p.id}`}>
                  {p.name || p.id} · {p.version || '未知版本'} · {p.pages} 个页面
                </li>
              ))}
            </ul>
            <p className="set-msg">
              上方是本机已装平台包的真实版本；与远端比对需要在「平台包仓库」分组填好仓库地址
            </p>
            <div className="set-row">
              <button
                className="ghost"
                data-testid="set-update-check"
                disabled={updateBusy}
                onClick={() => void checkUpdates()}
              >
                {updateBusy ? '检查中…' : '检查远端版本'}
              </button>
            </div>
            {updateMsg ? (
              <p className="set-msg" data-testid="set-update-msg">
                {updateMsg}
              </p>
            ) : null}
          </div>
        )
      case 'defaultProvider':
        return (
          <div data-testid="set-ctl-defaultProvider">
            <p className="set-value" data-testid="set-defprov-name">
              {kernelModel
                ? providers.find((p) => p.id === kernelModel.provider)?.label || kernelModel.provider
                : '未设置默认模型'}
            </p>
            <p className="set-msg" data-testid="set-defprov-id">
              内核默认模型：{kernelModel ? kernelModel.primary : '未设置'}
            </p>
            {kernelModel ? (
              <p className="set-msg" data-testid="set-defprov-detail">
                服务商 {kernelModel.provider} · 模型 {kernelModel.model}
              </p>
            ) : null}
            <ul className="set-list" data-testid="set-provider-list">
              {providers.map((p) => (
                <li key={p.id} data-testid={`set-provider-${p.id}`}>
                  {p.label} · {p.kind} · {p.models.length} 个模型 ·{' '}
                  {p.hasApiKey ? '已配密钥' : '未配密钥'}
                </li>
              ))}
            </ul>
          </div>
        )
      case 'connectivity':
        return (
          <div data-testid="set-ctl-connectivity">
            <div className="set-row">
              <label htmlFor="set-test-before-save">保存前探测</label>
              <select
                id="set-test-before-save"
                data-testid="set-conn-toggle"
                value={testBeforeSave ? 'on' : 'off'}
                onChange={(e) => void toggleTestBeforeSave(e.target.value === 'on')}
              >
                <option value="on">保存服务商前先测连通性</option>
                <option value="off">保存服务商时不测</option>
              </select>
              <span className="set-msg">打开后保存服务商会先做一次真实探测，探测不通过则不落盘</span>
            </div>
            {connMsg ? (
              <p className="set-msg" data-testid="set-conn-msg">
                {connMsg}
              </p>
            ) : null}
            {providers.length === 0 ? (
              <p className="set-msg" data-testid="set-conn-empty">
                尚无已配置的服务商，无法探测连通性
              </p>
            ) : (
              <ul className="set-list" data-testid="set-conn-providers">
                {providers.map((p) => {
                  const r = connResults[p.id]
                  return (
                    <li key={p.id} data-testid={`set-conn-provider-${p.id}`}>
                      {p.label} · {p.kind} · {p.hasApiKey ? '已配密钥' : '未配密钥'}
                      <button
                        className="ghost"
                        data-testid={`set-conn-test-${p.id}`}
                        disabled={connBusy}
                        onClick={() => void testOneProvider(p)}
                      >
                        {connBusy ? '测试中…' : '测试'}
                      </button>
                      {r ? (
                        <span
                          className={r.ok ? 'set-msg' : 'set-msg err'}
                          data-testid={`set-conn-result-${p.id}`}
                        >
                          {r.ok ? '连接正常' : '连接失败'} · {r.message}
                          {typeof r.latencyMs === 'number' ? ` · ${r.latencyMs} ms` : ''}
                        </span>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            )}
            <p className="set-msg">按需触发：只有点「测试」才真的联网；打开设置不会自动探测</p>
          </div>
        )
      case 'libraryDir':
        return (
          <div data-testid="set-ctl-libraryDir">
            <p className="set-value" data-testid="set-lib-filesdir">
              放文件目录：{libDir ? libDir.filesDir : '读取中…'}
            </p>
            <p className="set-msg">库根目录：{libDir ? libDir.dir : '读取中…'}</p>
            <p className="set-msg" data-testid="set-lib-summary">
              当前 {libFiles.length} 个文件 · 共 {formatBytes(libStats.totalBytes)}
            </p>
            <p className="set-msg">把文件放进「放文件目录」才会出现在文件库视图（只读，不会上传）</p>
          </div>
        )
      case 'fileTypes':
        return (
          <div data-testid="set-ctl-fileTypes">
            <p className="set-value">参与预览的格式：PDF / DOCX / PPTX / XLSX / CSV</p>
            <ul className="set-list" data-testid="set-file-types">
              {PREVIEW_FORMATS.map((t) => (
                <li key={t.ext} data-testid={`set-filetype-${t.ext}`}>
                  {t.label} · {libStats.byExt.get(t.ext) ?? 0} 个
                </li>
              ))}
              <li data-testid="set-filetype-other">
                其他格式 · {libStats.other} 个（只读原文，不走预览引擎）
              </li>
            </ul>
          </div>
        )
      case 'previewBehavior':
        return (
          <div className="set-row" data-testid="set-ctl-previewBehavior">
            <label htmlFor="set-preview-auto-render">首页位图</label>
            <select
              id="set-preview-auto-render"
              value={previewAutoRender ? 'on' : 'off'}
              onChange={(e) => void toggleAutoRender(e.target.value === 'on')}
            >
              <option value="on">打开文档时自动渲染</option>
              <option value="off">不自动渲染（手动翻页）</option>
            </select>
            <span className="set-msg">关掉后打开 PDF 不再自动渲染第 1 页位图（预览文本不受影响）</span>
            {libMsg ? <p className="set-msg">{libMsg}</p> : null}
          </div>
        )
      case 'eventRetention':
        return (
          <div data-testid="set-ctl-eventRetention">
            {logInfo ? (
              <>
                <p className="set-value" data-testid="set-retention-summary">
                  已落盘 {logInfo.total} 条事件 · {formatBytes(logInfo.bytes)} · 覆盖 {logInfo.days.length} 天
                </p>
                <p className="set-msg">落盘目录：{logInfo.dir}</p>
                <p className="set-msg" data-testid="set-retention-policy">
                  保留策略：明文 {logInfo.retention.retainDays} 天后压缩归档，归档 {logInfo.retention.archiveDays} 天后删除；
                  单文件上限 {formatBytes(logInfo.retention.maxFileBytes)}，总量上限{' '}
                  {formatBytes(logInfo.retention.maxTotalBytes)}
                </p>
                <p className="set-msg">
                  明文分片 {logInfo.plainFiles} 个 · 压缩归档 {logInfo.archivedFiles} 个
                </p>
              </>
            ) : (
              <p className="set-msg">暂无事件落盘（宿主事件还没写盘，或读不到落盘目录）</p>
            )}
          </div>
        )
      case 'diagnostics':
        return (
          <div data-testid="set-ctl-diagnostics">
            <div className="set-row">
              <label>事件日志导出</label>
              <button
                className="primary"
                data-testid="set-export-jsonl"
                disabled={exportBusy}
                onClick={() => void exportEvents('jsonl')}
              >
                {exportBusy ? '导出中…' : '导出 JSONL'}
              </button>
              <button
                className="ghost"
                data-testid="set-export-csv"
                disabled={exportBusy}
                onClick={() => void exportEvents('csv')}
              >
                导出 CSV
              </button>
              <span className="set-msg">单次最多导出 5 万条，超出部分不导出</span>
            </div>
            {exportMsg ? (
              <p className="set-msg" data-testid="set-export-msg">
                {exportMsg}
              </p>
            ) : null}
            {exportFiles.length > 0 ? (
              <>
                <p className="set-value" data-testid="set-export-count">
                  已有导出物 {exportFiles.length} 个
                </p>
                <ul className="set-list" data-testid="set-export-list">
                  {exportFiles.slice(0, 10).map((f) => (
                    <li key={f.name}>
                      {f.name} · {formatBytes(f.bytes)} · {f.modifiedAt.slice(0, 19).replace('T', ' ')}
                      <button className="ghost" onClick={() => void locateExport(f.file)}>
                        在文件夹中显示
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="set-msg">暂无导出物</p>
            )}
          </div>
        )
      case 'version':
        return (
          <div className="set-row" data-testid="set-ctl-version">
            <label>应用版本</label>
            <span className="set-value">{appVersion}</span>
          </div>
        )
      case 'kernel':
        return (
          <div data-testid="set-ctl-kernel">
            <p className="set-value">
              {gateway ? (gateway.running ? '内核已启动' : '内核未启动') : '状态未知'}
              {gateway?.port ? ` · 端口 ${gateway.port}` : ''}
              {gateway?.baseUrl ? ` · ${gateway.baseUrl}` : ''}
              {gateway?.version ? ` · 版本 ${gateway.version}` : ''}
            </p>
            {gateway?.error ? <p className="set-msg err">{gateway.error}</p> : null}
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="settings">
      <nav className="set-nav" data-testid="set-nav">
        {filtered.map((s) => (
          <div key={s.group}>
            <div className="sec">{s.group}</div>
            {s.items.map((i) => (
              <button
                key={i.key}
                className={i.key === active.key ? 'si active' : 'si'}
                data-testid={`set-nav-${i.key}`}
                onClick={() => setActiveKey(i.key)}
              >
                {i.label}
              </button>
            ))}
          </div>
        ))}
        {filtered.length === 0 ? <p className="hint" style={{ padding: '6px 10px' }}>没有匹配的分类</p> : null}
      </nav>

      <div className="set-body">
        <h2 data-testid="set-title">{active.title}</h2>
        <p className="sub">{active.desc}</p>
        <input
          className="set-search"
          data-testid="set-search"
          placeholder="搜索设置…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {hitGroups.length > 0 ? (
          <div data-testid="set-hits">
            <p className="set-hits-count" data-testid="set-hits-count">
              {hitGroups.length} 项命中
            </p>
            <ul className="set-hits">
              {hitGroups.map((h) => (
                <li key={`${h.sectionKey}-${h.groupKey || 'section'}`}>
                  <button
                    className="set-hit"
                    data-testid={
                      h.kind === 'section' ? `set-hit-section-${h.sectionKey}` : `set-hit-${h.sectionKey}-${h.groupKey}`
                    }
                    data-rank={h.rank}
                    data-kind={h.kind}
                    onClick={() => {
                      setActiveKey(h.sectionKey)
                      setJumpTo(h)
                    }}
                  >
                    <span className="where">{h.kind === 'section' ? '分类' : h.sectionLabel}</span>
                    <span className="what">
                      {highlightHit(h.groupTitle, query.trim())}
                      {h.kind === 'section' || !h.titleHit ? (
                        <span className="why">{highlightHit(h.groupDesc, query.trim())}</span>
                      ) : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {active.groups.map((g, i) => (
          <div
            className={hitGroupKeys.has(g.key) ? 'set-group hit' : 'set-group'}
            key={g.key}
            data-testid={`set-group-${i}`}
          >
            <h4>{g.title}</h4>
            <p>{g.desc}</p>
            {renderControl(g) ?? (
              <div className="placeholder" data-testid={`set-placeholder-${i}`}>
                尚未接入（无后端支撑）
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react'
import {
  api,
  type AllowRule,
  type ApprovalScope,
  type AutomationScriptInfo,
  type CanvasDocumentMeta,
  type ChatMessage,
  type DocumentOutlineNode,
  type DocumentPageImage,
  type DocumentPreview,
  type FileEntry,
  type GatewayStatus,
  type GuardRuleGroups,
  type HostEvent,
  type HostProfileState,
  type ModelProvider,
  type OptionalPackageInfo,
  type PlatformPackageCapabilities,
  type PlatformPackageInfo,
  type PlatformPackageSkillSyncResult,
  type RemotePackageEntry,
  type RemoteRepoIndex,
  type SkillInfo,
  type WriteApproval,
  type WriteApprovalStatus,
  type WriteGuardMode
} from './api'
import Chat from './views/Chat'
import AutomationScripts from './views/AutomationScripts'
import Ecommerce from './views/Ecommerce'
import CanvasView from './views/Canvas'
import Models from './views/Models'
import HostEvents from './views/HostEvents'
import Help from './views/Help'
import Settings, { type UiTheme } from './views/Settings'
import Workbench from './views/Workbench'
import {
  applyUiPrefs,
  readBootPrefs,
  sanitizeDensity,
  sanitizeFont,
  sanitizeFontSize,
  UI_DENSITY_KEY,
  UI_FONT_KEY,
  UI_FONT_SIZE_KEY,
  type UiDensity,
  type UiFont,
  type UiPrefs
} from './ui-prefs'
import {
  IconAutomation,
  IconCanvas,
  IconChat,
  IconDesktop,
  IconEcommerce,
  IconFiles,
  IconHelp,
  IconHost,
  IconModels,
  IconPackages,
  IconRefresh,
  IconSettings,
  IconSkills,
  IconSplit,
  type IconProps
} from './views/icons'

type View =
  | 'desktop'
  | 'chat'
  | 'models'
  | 'skills'
  | 'packages'
  | 'automation'
  | 'ecommerce'
  | 'files'
  | 'host'
  | 'canvas'
  | 'settings'
  | 'help'

/** 写操作票据状态在卡片上的文案 */
const APPROVAL_STATUS_TEXT: Record<WriteApprovalStatus, string> = {
  pending: '等待确认',
  approved: '已允许，正在执行',
  executed: '已执行',
  failed: '执行失败',
  rejected: '已拒绝',
  timeout: '已超时（自动拒绝，未执行）'
}

/** 卡片最多保留最近几张（避免历史票据堆满屏幕） */
const APPROVAL_CARD_LIMIT = 8

/** PDF 预览：缩略图窗口一次显示多少页 */
const THUMB_WINDOW = 12
/** PDF 预览：缩略图目标宽度（像素） */
const THUMB_WIDTH = 132
/** PDF 预览：可选缩放倍率 */
const ZOOM_LEVELS = [0.5, 0.75, 1, 1.5, 2, 3]
/** PDF 预览：默认缩放倍率 */
const DEFAULT_ZOOM = 1.5

/** 目录树 → 扁平列表（带层级，界面按缩进显示；测试按序号定位） */
function flattenOutline(nodes: DocumentOutlineNode[] | undefined): Array<{ title: string; page: number | null; depth: number }> {
  const out: Array<{ title: string; page: number | null; depth: number }> = []
  const walk = (list: DocumentOutlineNode[] | undefined, depth: number): void => {
    for (const n of list ?? []) {
      out.push({ title: n.title, page: n.page ?? null, depth })
      walk(n.children, depth + 1)
    }
  }
  walk(nodes, 0)
  return out
}

/** 活动栏条目（图标 + 名称）；设置固定在底部 */
interface NavEntry {
  key: View
  label: string
  Icon: (props: IconProps) => JSX.Element
}

const NAV: NavEntry[] = [
  { key: 'desktop', label: '桌面', Icon: IconDesktop },
  { key: 'chat', label: '对话', Icon: IconChat },
  { key: 'models', label: '大模型', Icon: IconModels },
  { key: 'skills', label: '技能', Icon: IconSkills },
  { key: 'packages', label: '平台包', Icon: IconPackages },
  { key: 'automation', label: '脚本', Icon: IconAutomation },
  { key: 'ecommerce', label: '电商', Icon: IconEcommerce },
  { key: 'files', label: '文件库', Icon: IconFiles },
  { key: 'host', label: '宿主事件', Icon: IconHost },
  { key: 'canvas', label: '画布', Icon: IconCanvas },
  { key: 'help', label: '帮助', Icon: IconHelp }
]

/** 侧栏标题与筛选框占位文案（按视图切换） */
const SIDE_META: Record<View, { title: string; filter: string }> = {
  desktop: { title: '工作台', filter: '' },
  chat: { title: '对话', filter: '筛选对话…' },
  models: { title: '大模型', filter: '筛选服务商…' },
  skills: { title: '技能', filter: '筛选技能…' },
  packages: { title: '平台包', filter: '筛选平台包…' },
  automation: { title: '自动化脚本', filter: '筛选脚本…' },
  ecommerce: { title: '电商工具箱', filter: '筛选采集任务…' },
  files: { title: '文件库', filter: '筛选文件…' },
  host: { title: '宿主事件', filter: '筛选事件…' },
  canvas: { title: '画布', filter: '' },
  settings: { title: '设置', filter: '' },
  help: { title: '帮助', filter: '' }
}

/** 侧栏列表条目 */
interface SideItem {
  label: string
  sub?: string
}

/** 侧栏列表分组 */
interface SideGroup {
  head: string
  items: SideItem[]
}

/** MCP 工具数（铁律：恒 27） */
const MCP_TOOL_COUNT = 27
/** 应用版本（package.json version） */
const APP_VERSION = 'v0.2.0'

/** 主题设置键（settings 文件顶层键；主进程按同一个键同步原生窗口配色） */
const THEME_KEY = 'uiTheme'
/** 默认工作区设置键 */
const DEFAULT_VIEW_KEY = 'uiDefaultView'
/** 打开文档时是否自动渲染首页位图（第八十一阶段；缺省 = 开） */
const PREVIEW_AUTO_RENDER_KEY = 'previewAutoRender'

/**
 * 参与文档预览的格式（第八十一阶段补 CSV —— 此前 CSV 后端已支持，
 * 但文件库路由门把它漏在外面，点开 .csv 走的是原始文本读取）。
 */
const PREVIEW_EXTS: Array<{ ext: string; label: string }> = [
  { ext: 'pdf', label: 'PDF' },
  { ext: 'docx', label: 'DOCX' },
  { ext: 'pptx', label: 'PPTX' },
  { ext: 'xlsx', label: 'XLSX' },
  { ext: 'csv', label: 'CSV' }
]

/** 首屏主题：主进程把当前主题挂在 URL 查询上（file://…?theme=light），避免首帧闪色 */
function bootTheme(): UiTheme {
  try {
    return new URLSearchParams(window.location.search).get('theme') === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

/**
 * 首屏界面偏好（字体 / 字号 / 密度，第八十六阶段）。
 * 主进程把当前设置挂在 URL 查询上（?theme=…&font=…&fs=…&density=…），
 * 首帧就按真实偏好渲染，避免「默认样式闪一下再跳变」。
 */
function bootUiPrefs(): UiPrefs {
  try {
    return readBootPrefs(window.location.search)
  } catch {
    return { font: 'system', fontSize: 13, density: 'normal' }
  }
}

/** 默认工作区只能选业务视图（设置页本身不算） */
function isBusinessView(key: string): key is View {
  return (
    key === 'desktop' ||
    key === 'chat' ||
    key === 'models' ||
    key === 'skills' ||
    key === 'packages' ||
    key === 'automation' ||
    key === 'ecommerce' ||
    key === 'files' ||
    key === 'host' ||
    key === 'canvas'
  )
}

export default function App(): JSX.Element {
  const [view, setView] = useState<View>('chat')
  const [gateway, setGateway] = useState<GatewayStatus | null>(null)
  const [skills, setSkills] = useState<SkillInfo[]>([])
  const [packages, setPackages] = useState<PlatformPackageInfo[]>([])
  /** 可选包清单（随安装包分发、默认未启用；含未启用项，供界面勾选） */
  const [optionalPackages, setOptionalPackages] = useState<OptionalPackageInfo[]>([])
  const [files, setFiles] = useState<FileEntry[]>([])
  const [busy, setBusy] = useState(false)
  const [approvals, setApprovals] = useState<WriteApproval[]>([])
  /** 新确认卡片的默认信任范围（用户在卡片上可改） */
  const [scope, setScope] = useState<ApprovalScope>('once')
  /** 每次批准写操作后 +1，触发平台包页重拉信任规则 */
  const [guardEpoch, setGuardEpoch] = useState(0)
  /** 侧栏筛选关键词（按当前视图过滤侧栏列表） */
  const [filter, setFilter] = useState('')
  /** 手动折叠侧栏（顶行工具按钮） */
  const [slim, setSlim] = useState(false)
  /** 侧栏数据源：服务商 / 会话记录 / 宿主事件 */
  const [providers, setProviders] = useState<ModelProvider[]>([])
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [hostEvents, setHostEvents] = useState<HostEvent[]>([])
  /** 界面主题（深色 / 浅色）—— 落盘在 settings 的 uiTheme */
  const [theme, setTheme] = useState<UiTheme>(() => {
    const t = bootTheme()
    document.documentElement.dataset.theme = t
    return t
  })
  /**
   * 界面偏好（字体族 / 界面字号 / 信息密度）—— 第八十六阶段。
   * 落盘在 settings 顶层扁平键 uiFont / uiFontSize / uiDensity；
   * 首帧先按 URL 查询里的真值上到 <html> 的 data-* 属性，避免闪一下默认样式。
   */
  const [uiPrefs, setUiPrefs] = useState<UiPrefs>(() => {
    const p = bootUiPrefs()
    applyUiPrefs(p)
    return p
  })
  /** 默认工作区（落盘在 settings 的 uiDefaultView） */
  const [defaultView, setDefaultView] = useState<string>('chat')
  /** 用户是否已手动切过视图：设置加载完不再把用户拽回默认工作区 */
  const userNavRef = useRef(false)
  /** 当前画布文档 id（第八十八阶段；画布视图的当前文档） */
  const [canvasDocId, setCanvasDocId] = useState<string | null>(null)
  /** 画布文档清单（侧栏显示） */
  const [canvasDocs, setCanvasDocs] = useState<CanvasDocumentMeta[]>([])
  /** 自动化脚本清单（C64；侧栏显示） */
  const [autoScripts, setAutoScripts] = useState<AutomationScriptInfo[]>([])

  const refreshGateway = useCallback(async () => {
    setGateway(await api.gateway.status())
  }, [])

  /** 侧栏相关数据重拉（顶行「刷新」按钮 + 启动时） */
  const refreshShell = useCallback(async (): Promise<void> => {
    setSkills(await api.skills.list())
    setPackages(await api.packages.list())
    setOptionalPackages(await api.packages.optionalList())
    setFiles(await api.files.list())
    setProviders(await api.providers.list())
    setMessages(await api.chat.history())
    setHostEvents((await api.host.hostEvents(0)).slice(-50))
  }, [])

  useEffect(() => {
    void refreshGateway()
    void api.skills.list().then(setSkills)
    void api.packages.list().then(setPackages)
    void api.packages.optionalList().then(setOptionalPackages)
    void api.files.list().then(setFiles)
    void refreshShell()
    const timer = setInterval(() => void refreshGateway(), 5000)
    return () => clearInterval(timer)
  }, [refreshGateway, refreshShell])

  // 第九十八阶段：文件库变了（浏览器侧存了 .md）→ 重拉清单
  useEffect(
    () => api.files.onChanged(() => void api.files.list().then(setFiles)),
    []
  )

  // 启动读设置：主题 + 默认工作区 + 界面偏好（默认工作区只在用户还没手动切过视图时生效）
  useEffect(() => {
    void api.settings.get().then((settings) => {
      const t = String(settings[THEME_KEY] ?? '') === 'light' ? 'light' : 'dark'
      setTheme(t)
      const dv = String(settings[DEFAULT_VIEW_KEY] ?? '')
      if (isBusinessView(dv)) {
        setDefaultView(dv)
        if (!userNavRef.current) setView(dv)
      }
      // 第八十六阶段：界面偏好（字体 / 字号 / 密度）——脏值一律清洗后回落默认值
      setUiPrefs({
        font: sanitizeFont(settings[UI_FONT_KEY]),
        fontSize: sanitizeFontSize(settings[UI_FONT_SIZE_KEY]),
        density: sanitizeDensity(settings[UI_DENSITY_KEY])
      })
    })
  }, [])

  // 第八十八阶段：进画布视图时拉一次文档清单（侧栏显示）
  useEffect(() => {
    if (view !== 'canvas') return
    void api.canvas
      .listDocuments()
      .then(setCanvasDocs)
      .catch(() => setCanvasDocs([]))
  }, [view])

  // C64：进自动化脚本视图时拉一次脚本清单（侧栏显示）
  useEffect(() => {
    if (view !== 'automation') return
    void api.automation
      .list()
      .then((l) => setAutoScripts(l.scripts))
      .catch(() => setAutoScripts([]))
  }, [view])

  // 主题写进 <html data-theme>：CSS token 整块切换
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // 界面偏好写进 <html data-font/data-font-size/data-density>：CSS token 整块切换
  useEffect(() => {
    applyUiPrefs(uiPrefs)
  }, [uiPrefs])

  /** 切视图（记住用户手动导航，别被默认工作区覆盖） */
  const go = (next: View): void => {
    userNavRef.current = true
    setView(next)
  }

  /** 换主题：立刻应用 + 落盘（主进程按同一份设置同步原生窗口底色） */
  const changeTheme = (next: UiTheme): void => {
    setTheme(next)
    void api.settings.set({ [THEME_KEY]: next })
  }

  /** 换默认工作区：落盘（下次启动生效） */
  const changeDefaultView = (next: string): void => {
    setDefaultView(next)
    void api.settings.set({ [DEFAULT_VIEW_KEY]: next })
  }

  /** 换界面字体族：立刻应用 + 落盘（第八十六阶段） */
  const changeUiFont = (next: UiFont): void => {
    setUiPrefs((p) => ({ ...p, font: next }))
    void api.settings.set({ [UI_FONT_KEY]: next })
  }

  /** 换界面字号：立刻应用 + 落盘（第八十六阶段） */
  const changeUiFontSize = (next: number): void => {
    setUiPrefs((p) => ({ ...p, fontSize: next }))
    void api.settings.set({ [UI_FONT_SIZE_KEY]: next })
  }

  /** 换信息密度：立刻应用 + 落盘（第八十六阶段） */
  const changeUiDensity = (next: UiDensity): void => {
    setUiPrefs((p) => ({ ...p, density: next }))
    void api.settings.set({ [UI_DENSITY_KEY]: next })
  }

  // 写操作确认：主进程推送请求 → 这里显示确认卡片 → 用户点「允许 / 拒绝」
  // 票据状态变化（批准 / 执行完 / 失败 / 超时）由主进程推送，卡片就地更新
  useEffect(() => {
    const off = api.host.onWriteApproval((request) => {
      setApprovals((list) =>
        list.some((r) => r.id === request.id)
          ? list
          : [...list, { ...request, status: 'pending' as const, updatedAt: request.createdAt }].slice(
              -APPROVAL_CARD_LIMIT
            )
      )
    })
    const offUpdate = api.host.onWriteApprovalUpdate((approval) => {
      setApprovals((list) =>
        (list.some((r) => r.id === approval.id)
          ? list.map((r) => (r.id === approval.id ? approval : r))
          : [...list, approval]
        ).slice(-APPROVAL_CARD_LIMIT)
      )
    })
    void api.host.pendingApprovals().then((list) => setApprovals(list.slice(-APPROVAL_CARD_LIMIT)))
    return () => {
      off()
      offUpdate()
    }
  }, [])

  const answer = useCallback(
    async (id: string, approved: boolean, scope: ApprovalScope = 'once', legacyTrust?: boolean): Promise<void> => {
      const ok = await api.host.respondApproval(id, approved, scope, legacyTrust)
      if (!ok) {
        setApprovals((list) => list.filter((r) => r.id !== id))
        return
      }
      setApprovals((list) =>
        list.map((r) =>
          r.id === id
            ? {
                ...r,
                status: approved ? 'approved' : 'rejected',
                updatedAt: new Date().toISOString()
              }
            : r
        )
      )
      // 这次批准可能顺带写入了信任规则（session / persistent*）→ 让平台包页重拉一次
      setGuardEpoch((n) => n + 1)
    },
    []
  )

  // 终态卡片（已执行 / 已拒绝 / 超时）留一会儿展示结果，然后自动收掉，避免浮层堆满
  useEffect(() => {
    const timer = setInterval(() => {
      const cutoff = Date.now() - 12_000
      setApprovals((list) =>
        list.filter((r) => r.status === 'pending' || new Date(r.updatedAt).getTime() > cutoff)
      )
    }, 3000)
    return () => clearInterval(timer)
  }, [])

  const toggleGateway = async (): Promise<void> => {
    setBusy(true)
    try {
      const next = gateway?.running ? await api.gateway.stop() : await api.gateway.start()
      setGateway(next)
    } finally {
      setBusy(false)
    }
  }

  /** 侧栏列表：按当前视图取真实数据（骨架阶段不造假数据） */
  const sideGroups = useMemo<SideGroup[]>(() => {
    const kindText: Record<string, string> = { observe: '观察', approval: '写操作', page: '页面' }
    switch (view) {
      case 'chat':
        return [
          {
            head: '会话',
            items: [{ label: '默认会话', sub: `${messages.length} 条消息` }]
          }
        ]
      case 'models':
        return [
          {
            head: '服务商',
            items: providers.map((p) => ({
              label: p.label,
              sub: `${p.models.length} 个模型${p.defaultModel ? ` · 默认 ${p.defaultModel}` : ''}`
            }))
          }
        ]
      case 'skills':
        return [
          {
            head: '已安装',
            items: skills.map((s) => ({
              label: s.name,
              sub: s.origin === 'user' ? '用户' : '托管'
            }))
          }
        ]
      case 'packages':
        return [
          {
            head: '本地',
            items: packages.map((p) => ({
              label: p.manifest.displayName,
              sub: p.manifest.version
            }))
          }
        ]
      case 'automation':
        return [
          {
            head: '脚本',
            items: autoScripts.map((s) => ({
              label: s.name,
              sub: `${s.origin === 'local' ? '本地 · ' : ''}${s.steps} 步`
            }))
          }
        ]
      case 'files':
        return [
          {
            head: '文档',
            items: files.map((f) => ({ label: f.name, sub: `${f.size} B` }))
          }
        ]
      case 'canvas':
        return [
          {
            head: '画布文档',
            items: canvasDocs.map((d) => ({
              label: d.title,
              sub: `${d.nodeCount} 节点 · v${d.revision}`
            }))
          }
        ]
      case 'host':
        return [
          {
            head: '最近事件',
            items: [...hostEvents]
              .reverse()
              .slice(0, 12)
              .map((e) => ({
                label: kindText[e.kind] ?? e.kind,
                sub: e.pageId ?? e.packageId ?? `#${e.seq}`
              }))
          }
        ]
      default:
        return []
    }
  }, [view, messages, providers, skills, packages, files, hostEvents, autoScripts])

  /** 侧栏列表按筛选词过滤 */
  const shownGroups = useMemo<SideGroup[]>(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return sideGroups
    return sideGroups
      .map((g) => ({
        head: g.head,
        items: g.items.filter((i) => i.label.toLowerCase().includes(q))
      }))
      .filter((g) => g.items.length > 0)
  }, [sideGroups, filter])

  const sideMeta = SIDE_META[view]
  /** 顶行面包屑 */
  const crumb = view === 'settings' ? '设置 › 常规' : sideMeta.title
  /** 待确认写操作数（活动栏徽标 + 状态栏） */
  const pendingCount = approvals.filter((a) => a.status === 'pending').length
  /** 默认模型（状态栏） */
  const defaultModel = providers.find((p) => p.defaultModel)?.defaultModel ?? '未设置'
  /** 外壳类名：设置页与帮助页收起外侧栏（帮助自带章节目录）；slim = 手动折叠；wb-mode = 桌面工作台（隐藏侧栏） */
  const shellClass = `shell${view === 'settings' || view === 'help' ? ' set-mode' : ''}${slim ? ' slim' : ''}${view === 'desktop' ? ' wb-mode' : ''}`

  return (
    <div className={shellClass}>
      {/* 活动栏 */}
      <div className="activity">
        <div className="brand">
          {/* 第八十九阶段：品牌位改用 src/logo_ec.png 生成的方章位图（与窗口/任务栏图标同一份资源、同一像素） */}
          <div className="brand-mark" role="img" aria-label="ecclaw" />
        </div>
        {NAV.map((item) => (
          <button
            key={item.key}
            className={view === item.key ? 'act active' : 'act'}
            title={item.label}
            data-testid={`act-${item.key}`}
            onClick={() => go(item.key)}
          >
            <item.Icon />
            {item.key === 'host' && pendingCount > 0 ? (
              <span className="badge">{pendingCount}</span>
            ) : null}
          </button>
        ))}
        <button
          className={view === 'settings' ? 'act bottom active' : 'act bottom'}
          title="设置"
          data-testid="act-settings"
          onClick={() => go('settings')}
        >
          <IconSettings />
        </button>
      </div>

      {/* 侧栏 */}
      <aside className="sidebar">
        <div className="side-head">
          <span>{sideMeta.title}</span>
        </div>
        <div className="side-filter">
          <input
            placeholder={sideMeta.filter}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        <div className="side-list" data-testid="side-list">
          {shownGroups.length === 0 ? <p className="side-empty">没有匹配的条目</p> : null}
          {shownGroups.map((g) => (
            <div key={g.head}>
              <div className="group-head">{g.head}</div>
              {g.items.map((it) => (
                <div key={`${g.head}-${it.label}`} className="item">
                  {it.label}
                  {it.sub ? <span className="sub">{it.sub}</span> : null}
                </div>
              ))}
            </div>
          ))}
        </div>
      </aside>

      {/* 主工作区（data-view 把当前视图暴露到 DOM：状态可观测、可断言，沿用 data-theme/data-density 机制） */}
      <main className="main" data-view={view}>
        <div className="topbar" data-testid="topbar">
          <span>ecclaw</span>
          <span className="sep">›</span>
          <b data-testid="crumb">{crumb}</b>
          <div className="spacer" />
          <button
            className="tool"
            title={slim ? '展开侧栏' : '折叠侧栏'}
            data-testid="topbar-slim"
            onClick={() => setSlim((v) => !v)}
          >
            <IconSplit width={16} height={16} />
          </button>
          <button
            className="tool"
            title="刷新"
            data-testid="topbar-refresh"
            onClick={() => void refreshShell()}
          >
            <IconRefresh width={16} height={16} />
          </button>
        </div>
        {view === 'settings' ? (
          <Settings
            theme={theme}
            onThemeChange={changeTheme}
            uiFont={uiPrefs.font}
            onUiFontChange={changeUiFont}
            uiFontSize={uiPrefs.fontSize}
            onUiFontSizeChange={changeUiFontSize}
            uiDensity={uiPrefs.density}
            onUiDensityChange={changeUiDensity}
            defaultView={defaultView}
            onDefaultViewChange={changeDefaultView}
            viewOptions={NAV.filter((n) => n.key !== 'help').map((n) => ({ key: n.key, label: n.label }))}
            appVersion={APP_VERSION}
          />
        ) : (
          <div className="work" data-testid="work">
            {view === 'desktop' && <Workbench onNavigate={go} />}
            {view === 'chat' && (
              <Chat gateway={gateway} onOpenCanvas={(id) => { setCanvasDocId(id); go('canvas') }} />
            )}
            {view === 'canvas' && (
              <CanvasView documentId={canvasDocId} onSelectDocument={setCanvasDocId} />
            )}
            {view === 'models' && <Models />}
            {view === 'skills' && (
              <SkillsView skills={skills} onChange={setSkills} />
            )}
            {view === 'packages' && (
              <PackagesView
                packages={packages}
                onChange={setPackages}
                optionalPackages={optionalPackages}
                onOptionalChange={setOptionalPackages}
                guardEpoch={guardEpoch}
              />
            )}
            {view === 'automation' && <AutomationScripts />}
            {view === 'ecommerce' && <Ecommerce />}
            {view === 'files' && <FilesView files={files} onChange={setFiles} />}
            {view === 'host' && <HostEvents />}
            {view === 'help' && <Help />}
          </div>
        )}
      </main>

      {/* 状态栏 */}
      <div className="statusbar" data-testid="statusbar">
        <button
          className="seg"
          disabled={busy}
          title={gateway?.running ? '停止内核' : '启动内核'}
          onClick={() => void toggleGateway()}
        >
          <span className={gateway?.running ? 'dot ok' : 'dot'} />
          {gateway?.running ? '内核已启动' : '内核未启动'}
        </button>
        <div className="seg">
          默认模型 <b>{defaultModel}</b>
        </div>
        <div className="seg">
          文件库 <b>{files.length}</b> 项
        </div>
        <div className="grow" />
        {gateway?.error ? (
          <div className="seg err" title={gateway.error}>
            {gateway.error}
          </div>
        ) : null}
        <div className="seg">
          待确认 <b>{pendingCount}</b>
        </div>
        <div className="seg">
          MCP <b>{MCP_TOOL_COUNT}</b>
        </div>
        <div className="seg">{APP_VERSION}</div>
      </div>

      {approvals.length > 0 ? (
        <div className="approval-stack">
          {approvals.map((req) => (
            <div key={req.id} className="approval-card" data-approval-id={req.id}>
              <strong>agent 请求写操作</strong>
              <p className="hint">{req.summary}</p>
              {req.status === 'pending' ? (
                <>
                  <div className="row">
                    <label className="hint" htmlFor={`scope-${req.id}`}>
                      信任范围：
                    </label>
                    <select
                      id={`scope-${req.id}`}
                      value={scope}
                      onChange={(e) => setScope(e.target.value as ApprovalScope)}
                    >
                      <option value="once">仅本次</option>
                      <option value="session">本次会话内信任本站</option>
                      <option value="persistent">永久信任本站（含子域）</option>
                      <option value="persistent-scroll">永久信任本站（只放行滚动）</option>
                      <option value="persistent-path">永久信任本站当前路径</option>
                    </select>
                    <button className="ghost" onClick={() => void answer(req.id, false)}>
                      拒绝
                    </button>
                    <button className="primary" onClick={() => void answer(req.id, true, scope)}>
                      允许
                    </button>
                    <button className="primary" onClick={() => void answer(req.id, true, 'persistent', true)}>
                      允许并信任本页面
                    </button>
                  </div>
                  <p className="hint">
                    「永久信任本站」= 该域名之后的写操作直接放行，不再弹卡片；
                    「只放行滚动」= 滚动免确认，点按仍逐次询问；
                    「永久信任本站当前路径」= 只信任当前页面所在路径前缀，换到别的路径仍逐次询问。
                  </p>
                </>
              ) : (
                <p className="hint">
                  {APPROVAL_STATUS_TEXT[req.status]}
                  {req.error ? `：${req.error}` : ''}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function SkillsView({
  skills,
  onChange
}: {
  skills: SkillInfo[]
  onChange: (s: SkillInfo[]) => void
}): JSX.Element {
  const [name, setName] = useState('')
  const [content, setContent] = useState('')
  const [pendingDel, setPendingDel] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const load = async (skillName: string): Promise<void> => {
    const text = await api.skills.read(skillName)
    setName(skillName)
    setContent(text ?? '')
  }

  const save = async (): Promise<void> => {
    if (!name.trim()) return
    onChange(await api.skills.save(name.trim(), content))
  }

  const toggle = async (skill: SkillInfo): Promise<void> => {
    try {
      onChange(await api.skills.setEnabled(skill.name, !skill.enabled))
      setErr('')
      setMsg(skill.enabled ? `已停用 ${skill.name}` : `已启用 ${skill.name}`)
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  const remove = async (skill: SkillInfo): Promise<void> => {
    if (pendingDel !== skill.name) {
      setPendingDel(skill.name)
      return
    }
    setPendingDel('')
    try {
      onChange(await api.skills.remove(skill.name))
      if (name === skill.name) {
        setName('')
        setContent('')
      }
      setErr('')
      setMsg(`已卸载 ${skill.name}`)
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  return (
    <section className="view">
      <h1>技能</h1>
      <div className="split">
        <ul className="list">
          {skills.length === 0 ? <li className="empty">暂无技能</li> : null}
          {skills.map((skill) => (
            <li key={`${skill.origin}-${skill.name}`}>
              <button className="link" onClick={() => void load(skill.name)}>
                {skill.name}
              </button>
              <span className="tag">{skill.origin === 'user' ? '用户' : '托管'}</span>
              <span className="tag" data-testid={`skill-state-${skill.name}`}>
                {skill.enabled ? '已启用' : '已停用'}
              </span>
              <button
                className="link"
                data-testid={`skill-toggle-${skill.name}`}
                onClick={() => void toggle(skill)}
              >
                {skill.enabled ? '停用' : '启用'}
              </button>
              {skill.origin === 'user' ? (
                <button
                  className="link"
                  data-testid={`skill-delete-${skill.name}`}
                  onClick={() => void remove(skill)}
                >
                  {pendingDel === skill.name ? '确认卸载' : '卸载'}
                </button>
              ) : null}
              <p>{skill.description}</p>
            </li>
          ))}
          {msg ? (
            <li>
              <p className="hint" data-testid="skill-op-msg">
                {msg}
              </p>
            </li>
          ) : null}
          {err ? (
            <li>
              <p className="error-text" data-testid="skill-op-error">
                {err}
              </p>
            </li>
          ) : null}
        </ul>
        <div className="editor">
          <input
            placeholder="技能名（新技能请填写）"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <textarea
            rows={18}
            placeholder={'---\nname: my-skill\ndescription: 描述\n---\n\n正文…'}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button className="primary" onClick={() => void save()}>
            保存到 user-skills
          </button>
        </div>
      </div>
    </section>
  )
}

function PackagesView({
  packages,
  onChange,
  optionalPackages,
  onOptionalChange,
  guardEpoch
}: {
  packages: PlatformPackageInfo[]
  onChange: (p: PlatformPackageInfo[]) => void
  /** 可选包清单（随安装包分发、默认未启用；含未启用项，供界面勾选） */
  optionalPackages: OptionalPackageInfo[]
  onOptionalChange: (p: OptionalPackageInfo[]) => void
  /** 每次批准写操作后 +1 → 重拉信任规则（批准可能顺带写入新规则） */
  guardEpoch: number
}): JSX.Element {
  const [caps, setCaps] = useState<PlatformPackageCapabilities[]>([])
  /** 可选包勾选操作态：包 id（'' = 当前没有操作在途） */
  const [optionalBusy, setOptionalBusy] = useState('')
  /** 可选包勾选的结果提示 */
  const [optionalMsg, setOptionalMsg] = useState('')
  const [optionalMsgKind, setOptionalMsgKind] = useState<'ok' | 'err'>('ok')
  const [probing, setProbing] = useState(false)
  const [syncResults, setSyncResults] = useState<PlatformPackageSkillSyncResult[]>([])
  const [syncing, setSyncing] = useState(false)
  const [repoUrl, setRepoUrl] = useState('')
  const [repo, setRepo] = useState<RemoteRepoIndex | null>(null)
  const [repoBusy, setRepoBusy] = useState(false)
  const [repoMsg, setRepoMsg] = useState('')
  const [hostUrl, setHostUrl] = useState('')
  const [hostPkg, setHostPkg] = useState('')
  const [hostQuery, setHostQuery] = useState('')
  const [hostArgs, setHostArgs] = useState('{}')
  const [hostCapability, setHostCapability] = useState('')
  const [hostPageId, setHostPageId] = useState('')
  const [hostVisible, setHostVisible] = useState(false)
  const [hostBusy, setHostBusy] = useState(false)
  const [hostOut, setHostOut] = useState('')
  const [bridge, setBridge] = useState<{ ready: boolean; port?: number } | null>(null)
  const [guardMode, setGuardMode] = useState<WriteGuardMode>('ask')
  const [guardGroups, setGuardGroups] = useState<GuardRuleGroups>({
    session: [],
    persistent: []
  })
  // 店铺登录态 profile（第十五阶段）：一个 profile = 一个独立 partition
  const [profileState, setProfileState] = useState<HostProfileState>({
    profiles: [],
    activeId: 'default'
  })
  const [profileName, setProfileName] = useState('')
  /** 移除店铺的二次确认：存住待确认的 profile id（空 = 没在确认） */
  const [profilePendingRemove, setProfilePendingRemove] = useState('')
  /** 店铺切换/新建/移除的结果提示（失败原因也走这里） */
  const [profileMsg, setProfileMsg] = useState('')
  const hostBoxRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    void api.settings.get().then((settings) => {
      const saved = settings.packageRepo as { baseUrl?: string } | undefined
      if (saved?.baseUrl) setRepoUrl(saved.baseUrl)
    })
    void api.host.bridgeStatus().then(setBridge)
    void api.host.writeGuardMode().then(setGuardMode)
    void api.host.listProfiles().then(setProfileState)
  }, [])

  // 信任规则：首次进入 + 每次批准写操作后（批准可能顺带写入 session/persistent 规则）都重拉
  useEffect(() => {
    void api.host.guardRuleGroups().then(setGuardGroups)
  }, [guardEpoch])

  // 可见内嵌浏览器：把占位盒的位置同步给主进程（主进程据此摆放 WebContentsView）
  useEffect(() => {
    if (!hostVisible) {
      void api.host.setViewport(null)
      return
    }
    const sync = (): void => {
      const el = hostBoxRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      if (rect.width < 10 || rect.height < 10) return
      void api.host.setViewport({
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height
      })
    }
    const raf = (): void => {
      void requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener('resize', raf)
    window.addEventListener('scroll', raf, true)
    const ro = new ResizeObserver(sync)
    if (hostBoxRef.current) ro.observe(hostBoxRef.current)
    return () => {
      window.removeEventListener('resize', raf)
      window.removeEventListener('scroll', raf, true)
      ro.disconnect()
      void api.host.setViewport(null)
    }
  }, [hostVisible])

  const fetchRepo = async (): Promise<void> => {
    setRepoBusy(true)
    setRepoMsg('')
    try {
      const index = await api.packages.repoIndex(repoUrl)
      setRepo(index)
      setRepoMsg(`远端清单：${index.packages.length} 个包`)
      await api.settings.set({ packageRepo: { baseUrl: repoUrl.trim() } })
    } catch (err) {
      setRepoMsg(`拉取清单失败：${(err as Error).message}`)
    } finally {
      setRepoBusy(false)
    }
  }

  const installRemote = async (entry: RemotePackageEntry): Promise<void> => {
    setRepoBusy(true)
    setRepoMsg('')
    try {
      const res = await api.packages.repoInstall(repoUrl, entry.packageId, entry.version)
      setRepoMsg(`已安装 ${res.packageId}@${res.version}（${res.files} 个文件）`)
      onChange(await api.packages.reload())
    } catch (err) {
      setRepoMsg(`安装失败：${(err as Error).message}`)
    } finally {
      setRepoBusy(false)
    }
  }

  const probe = async (): Promise<void> => {
    setProbing(true)
    try {
      setCaps(await api.packages.capabilities())
    } finally {
      setProbing(false)
    }
  }

  const runHost = async (label: string, task: () => Promise<unknown>): Promise<void> => {
    setHostBusy(true)
    setHostOut('')
    try {
      const result = await task()
      setHostOut(`${label}\n${JSON.stringify(result, null, 2)}`)
    } catch (err) {
      setHostOut(`${label}失败：${(err as Error).message}`)
    } finally {
      setHostBusy(false)
    }
  }

  const sync = async (): Promise<void> => {
    setSyncing(true)
    try {
      setSyncResults(await api.packages.syncSkills())
    } finally {
      setSyncing(false)
    }
  }

  /**
   * 按站点分组（第十三阶段）。
   * 同一站点往往被授权过多条路径规则（/seller/item、/seller/payout…），
   * 平铺成一行看不出哪几条属于同一个站 —— 分组后一眼可见，还能整站撤销。
   */
  const groupByHost = (rules: AllowRule[]): Array<{ host: string; rules: AllowRule[] }> => {
    const map = new Map<string, AllowRule[]>()
    for (const rule of rules) {
      const list = map.get(rule.host) ?? []
      list.push(rule)
      map.set(rule.host, list)
    }
    return [...map.entries()]
      .map(([host, list]) => ({
        host,
        rules: [...list].sort((a, b) => (a.path ?? '').localeCompare(b.path ?? ''))
      }))
      .sort((a, b) => a.host.localeCompare(b.host))
  }

  /** 一个站点的信任组：站点名 + 每条路径规则（可单独移除）+ 整站清空 */
  const guardHostGroup = (
    group: { host: string; rules: AllowRule[] },
    scope: 'session' | 'persistent'
  ): JSX.Element => (
    <span
      key={`${scope}-${group.host}`}
      className="tag"
      title={
        scope === 'session'
          ? '仅本次宿主运行有效，重启即失效'
          : '永久信任（写入 settings）'
      }
    >
      {group.host}
      {group.rules.map((rule) => (
        <span key={`${rule.match}-${rule.ops}-${rule.path ?? ''}`} className="hint">
          {' · '}
          {rule.path ? `路径 ${rule.path}` : '整站'}
          {rule.match === 'host' ? '（精确）' : ''}
          {rule.ops === 'scroll' ? '（只滚动）' : ''}
          <button
            className="link"
            title="移除这条信任"
            onClick={() => {
              void api.host.removeGuardAllow(rule).then(() => {
                void api.host.guardRuleGroups().then(setGuardGroups)
              })
            }}
          >
            移除
          </button>
        </span>
      ))}
      <button
        className="link"
        title={`移除该站点的全部${scope === 'session' ? '本次会话' : '永久'}信任`}
        onClick={() => {
          void api.host.removeGuardRules(group.host, undefined, scope).then(() => {
            void api.host.guardRuleGroups().then(setGuardGroups)
          })
        }}
      >
        清空本站
      </button>
    </span>
  )

  /** 可选包勾选：主进程返回刷新后的全量列表，就地更新 */
  const applyOptional = async (list: OptionalPackageInfo[]): Promise<void> => {
    onOptionalChange(list)
    // 已勾选的可选包会进匹配面 → 平台包清单同步刷新
    onChange(await api.packages.list())
  }

  const toggleOptional = async (packageId: string, enabled: boolean): Promise<void> => {
    setOptionalBusy(packageId)
    try {
      await applyOptional(await api.packages.optionalSetEnabled(packageId, enabled))
      setOptionalMsg(`${enabled ? '已启用' : '已停用'} ${packageId}`)
      setOptionalMsgKind('ok')
    } catch (err) {
      setOptionalMsg(`切换失败：${(err as Error).message}`)
      setOptionalMsgKind('err')
    } finally {
      setOptionalBusy('')
    }
  }

  /**
   * 批量启用「安全项」：ok=true 且既非风险包（catch-all / loopback）也非覆盖内置的包。
   * 风险包与覆盖内置的包一律不批量带上 —— 逐个手动勾选（types.ts 对 risk 的约定）。
   */
  const enableSafeOptional = async (): Promise<void> => {
    const safe = optionalPackages.filter((p) => p.ok && !p.risk && !p.overridesBundled && !p.enabled)
    if (safe.length === 0) {
      setOptionalMsg('没有可批量启用的安全项')
      setOptionalMsgKind('ok')
      return
    }
    setOptionalBusy('__bulk__')
    try {
      let list = optionalPackages
      for (const p of safe) {
        list = await api.packages.optionalSetEnabled(p.packageId, true)
      }
      await applyOptional(list)
      setOptionalMsg(`已批量启用 ${safe.length} 套安全项（不含风险包与覆盖内置的包）`)
      setOptionalMsgKind('ok')
    } catch (err) {
      setOptionalMsg(`批量启用失败：${(err as Error).message}`)
      setOptionalMsgKind('err')
    } finally {
      setOptionalBusy('')
    }
  }

  const disableAllOptional = async (): Promise<void> => {
    const on = optionalPackages.filter((p) => p.enabled)
    if (on.length === 0) {
      setOptionalMsg('当前没有已启用的可选包')
      setOptionalMsgKind('ok')
      return
    }
    setOptionalBusy('__bulk__')
    try {
      let list = optionalPackages
      for (const p of on) {
        list = await api.packages.optionalSetEnabled(p.packageId, false)
      }
      await applyOptional(list)
      setOptionalMsg(`已停用 ${on.length} 套可选包`)
      setOptionalMsgKind('ok')
    } catch (err) {
      setOptionalMsg(`全部停用失败：${(err as Error).message}`)
      setOptionalMsgKind('err')
    } finally {
      setOptionalBusy('')
    }
  }

  return (
    <section className="view">
      <div className="view-head">
        <h1>平台技能包</h1>
        <div className="actions">
          <button onClick={() => void api.packages.reload().then(onChange)}>重新扫描</button>
          <button className="primary" disabled={probing} onClick={() => void probe()}>
            {probing ? '探测中…' : '探测能力'}
          </button>
          <button
            disabled={syncing}
            onClick={() => void sync()}
            title="把探测到的能力目录写成 openclaw 托管技能 <stateDir>/skills/<packageId>/SKILL.md"
          >
            {syncing ? '生成中…' : '生成 Agent 技能'}
          </button>
        </div>
      </div>
      <p className="hint">
        包协议对齐 dabi platform-packages：manifest 声明站点匹配、页面描述与站点知识文档，runtime.cjs
        提供工具实现。目录：resources/platform-packages（内置）与用户数据目录（本地）。
      </p>
      {syncResults.length > 0 ? (
        <p className="hint">
          已生成 {syncResults.filter((r) => r.skillPath).length} 个托管技能（state 目录 skills/
          下，「技能」页可见）
          {syncResults.some((r) => r.error)
            ? `；失败：${syncResults
                .filter((r) => r.error)
                .map((r) => `${r.packageId}（${r.error}）`)
                .join('、')}`
            : ''}
        </p>
      ) : null}
      <article className="card">
        <header>
          <strong>内嵌浏览器宿主（实验）</strong>
          <span className="tag">打开页面 → 读 DOM → 返回结果</span>
          <button
            className="ghost"
            onClick={() => setHostVisible((v) => !v)}
            title="在下方占位盒里显示宿主页面（主进程把 WebContentsView 摆到该位置）"
          >
            {hostVisible ? '隐藏内嵌浏览器' : '显示内嵌浏览器'}
          </button>
        </header>
        <p className="hint">
          宿主用 Electron WebContentsView 承载页面，按 dabi 的动作 context 契约把页面求值能力
          （context.eval）暴露给平台包。数据查询走「包内 buildExpression → 宿主在页面里求值」。
        </p>
        <div className="row">
          <span className="tag">{bridge?.ready ? `宿主桥已就绪 :${bridge.port}` : '宿主桥未就绪'}</span>
          <label className="hint" htmlFor="host-guard-mode">
            agent 写操作：
          </label>
          <select
            id="host-guard-mode"
            value={guardMode}
            onChange={(e) => {
              const mode = e.target.value as WriteGuardMode
              setGuardMode(mode)
              void api.host.setWriteGuardMode(mode)
            }}
          >
            <option value="ask">每次询问</option>
            <option value="allow">直接放行</option>
            <option value="deny">全部拒绝</option>
          </select>
        </div>
        {/* 店铺登录态 profile（第十五阶段）：一个 profile = 一个独立 partition */}
        <div className="row">
          <label className="hint" htmlFor="host-profile">
            店铺登录态：
          </label>
          <select
            id="host-profile"
            data-testid="host-profile-select"
            value={profileState.activeId}
            onChange={(e) => {
              const id = e.target.value
              setProfileMsg('')
              void api.host
                .useProfile(id)
                .then((state) => {
                  setProfileState(state)
                  setProfileMsg('已切换店铺（内嵌浏览器页面需重新打开）')
                })
                .catch((err: unknown) => setProfileMsg(String((err as Error)?.message ?? err)))
            }}
          >
            {profileState.profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.builtin ? '（默认）' : ''}
              </option>
            ))}
          </select>
          <input
            placeholder="新店铺名"
            data-testid="host-profile-name"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
          />
          <button
            className="ghost"
            data-testid="host-profile-create"
            disabled={!profileName.trim()}
            onClick={() => {
              const name = profileName.trim()
              setProfileMsg('')
              void api.host
                .createProfile(name)
                .then((state) => {
                  setProfileState(state)
                  setProfileName('')
                  setProfileMsg(`已新建店铺「${name}」（独立登录态）`)
                })
                .catch((err: unknown) => setProfileMsg(String((err as Error)?.message ?? err)))
            }}
          >
            新建店铺
          </button>
          <span className="hint">
            当前 partition：
            {profileState.profiles.find((p) => p.id === profileState.activeId)?.partition ?? '—'}
          </span>
        </div>
        <div className="row">
          <span className="hint">
            每个店铺一个独立 partition（登录态互不串味）；切换店铺会关闭当前页面，需要重新打开。
          </span>
          {profileMsg ? <span className="hint">{profileMsg}</span> : null}
        </div>
        {profileState.profiles.filter((p) => !p.builtin).length > 0 ? (
          <div className="row">
            <span className="hint">移除店铺（只移除配置，不删磁盘上的登录数据）：</span>
            {profileState.profiles
              .filter((p) => !p.builtin)
              .map((p) => (
                <button
                  key={p.id}
                  className="ghost"
                  data-testid={`host-profile-remove-${p.id}`}
                  onClick={() => {
                    if (profilePendingRemove !== p.id) {
                      setProfilePendingRemove(p.id)
                      return
                    }
                    setProfilePendingRemove('')
                    setProfileMsg('')
                    void api.host
                      .removeProfile(p.id)
                      .then((state) => {
                        setProfileState(state)
                        setProfileMsg(`已移除「${p.name}」（磁盘上的登录数据未删除）`)
                      })
                      .catch((err: unknown) => setProfileMsg(String((err as Error)?.message ?? err)))
                  }}
                >
                  {profilePendingRemove === p.id ? `确认移除「${p.name}」？` : `移除 ${p.name}`}
                </button>
              ))}
          </div>
        ) : null}
        {guardGroups.session.length > 0 ? (
          <div className="row">
            <span className="hint">本次会话信任：</span>
            {groupByHost(guardGroups.session).map((g) => guardHostGroup(g, 'session'))}
            <button
              className="ghost"
              title="只清掉本次会话的信任，永久规则保留"
              onClick={() => {
                void api.host.clearSessionGuardRules().then(() => {
                  void api.host.guardRuleGroups().then(setGuardGroups)
                })
              }}
            >
              清空本次会话
            </button>
          </div>
        ) : null}
        {guardGroups.persistent.length > 0 ? (
          <div className="row">
            <span className="hint">永久信任：</span>
            {groupByHost(guardGroups.persistent).map((g) => guardHostGroup(g, 'persistent'))}
          </div>
        ) : null}
        <div className="row">
          <input
            value={hostUrl}
            placeholder="https://example.com/page"
            onChange={(e) => setHostUrl(e.target.value)}
          />
          <button
            disabled={hostBusy || !hostUrl.trim()}
            onClick={() =>
              void runHost('读 DOM', async () => api.host.readDom(hostUrl.trim()))
            }
          >
            打开并读 DOM
          </button>
        </div>
        <div className="row">
          <input
            value={hostPkg}
            placeholder="平台包 id（如 databank）"
            onChange={(e) => setHostPkg(e.target.value)}
          />
          <input
            value={hostQuery}
            placeholder="数据查询 id"
            onChange={(e) => setHostQuery(e.target.value)}
          />
          <input value={hostArgs} placeholder='{"keyword":"x"}' onChange={(e) => setHostArgs(e.target.value)} />
          <button
            disabled={hostBusy || !hostPkg.trim() || !hostQuery.trim()}
            onClick={() =>
              void runHost('数据查询', async () =>
                api.packages.runDataQuery(
                  hostPkg.trim(),
                  hostQuery.trim(),
                  hostArgs,
                  hostUrl.trim() || undefined
                )
              )
            }
          >
            执行数据查询
          </button>
        </div>
        <div className="row">
          <input
            value={hostCapability}
            placeholder="动作能力 id（如 taobao.product.collectReviews）"
            onChange={(e) => setHostCapability(e.target.value)}
          />
          <button
            disabled={hostBusy || !hostPkg.trim() || !hostCapability.trim()}
            onClick={() =>
              void runHost('页面动作', async () =>
                api.packages.runAction(
                  hostPkg.trim(),
                  hostCapability.trim(),
                  '{}',
                  hostUrl.trim() || undefined
                )
              )
            }
          >
            执行页面动作
          </button>
        </div>
        <div className="row">
          <input
            value={hostPageId}
            placeholder="页面 id（留空则按 match 自动匹配）"
            onChange={(e) => setHostPageId(e.target.value)}
          />
          <button
            disabled={hostBusy || !hostPkg.trim()}
            onClick={() =>
              void runHost('页面提取', async () =>
                api.packages.runExtract(
                  hostPkg.trim(),
                  hostPageId.trim() || undefined,
                  hostUrl.trim() || undefined
                )
              )
            }
          >
            执行页面提取
          </button>
          <button
            disabled={hostBusy || !hostPkg.trim()}
            onClick={() =>
              void runHost('页面观察', async () =>
                api.packages.runObserve(
                  hostPkg.trim(),
                  hostPageId.trim() || undefined,
                  hostUrl.trim() || undefined
                )
              )
            }
          >
            执行页面观察
          </button>
        </div>
        {hostVisible ? (
          <div className="host-viewport" ref={hostBoxRef}>
            <span className="host-viewport-hint">宿主页面显示区</span>
          </div>
        ) : null}
        {hostOut ? <pre className="mono host-out">{hostOut}</pre> : null}
      </article>
      <article className="card">
        <header>
          <strong>远程包仓库</strong>
          <span className="tag">index.json → 下载 → 安全解包 → 落盘</span>
        </header>
        <p className="hint">
          仓库根目录需提供 index.json（packages[] 含 packageUrl 签名直链）。安装会校验归档 sha256 与
          manifest 哈希，再写到本地包目录并更新 current.json 指针。
        </p>
        <div className="row">
          <input
            value={repoUrl}
            placeholder="https://repo.example.com/platform-packages"
            onChange={(e) => setRepoUrl(e.target.value)}
          />
          <button disabled={repoBusy || !repoUrl.trim()} onClick={() => void fetchRepo()}>
            {repoBusy ? '处理中…' : '拉取清单'}
          </button>
        </div>
        {repoMsg ? <p className="hint">{repoMsg}</p> : null}
        {repo?.packages.map((entry) => {
          const blocked = entry.eligible === false
          const rolloutLabel = entry.rollout
            ? entry.eligibleReason === 'allowlisted'
              ? '内测名单'
              : entry.eligibleReason === 'denylisted'
                ? '已排除'
                : blocked
                  ? `未灰度到（${entry.bucket ?? '-'}/${entry.rollout.percent}%）`
                  : `灰度命中（${entry.bucket ?? '-'}/${entry.rollout.percent}%）`
            : null
          const key = `${entry.packageId}@${entry.version ?? 'unknown'}`
          return (
            <div key={key} className="row" data-testid={`repo-entry-${key}`}>
              <span className="mono">{entry.packageId}</span>
              <span className="tag">{entry.version ?? '未知版本'}</span>
              {entry.channel ? <span className="tag">{entry.channel}</span> : null}
              {rolloutLabel ? (
                <span className="tag" data-testid={`repo-rollout-${key}`}>
                  {rolloutLabel}
                </span>
              ) : null}
              <button
                className="ghost"
                disabled={repoBusy || blocked}
                title={blocked ? '灰度未放行，不能安装' : undefined}
                data-testid={`repo-install-${key}`}
                onClick={() => void installRemote(entry)}
              >
                {blocked ? '未放行' : '安装'}
              </button>
            </div>
          )
        })}
      </article>
      <div className="cards">
        {packages.length === 0 ? <p className="empty">未发现平台包</p> : null}
        {packages.map((pkg) => {
          const cap = caps.find((c) => c.packageId === pkg.manifest.packageId)
          const actionCount = cap
            ? cap.pages.reduce((n, p) => n + new Set([...p.actions, ...p.automationActions]).size, 0)
            : 0
          const total = cap ? actionCount + cap.tools.length + cap.dataQueries.length : 0
          return (
            <article key={pkg.manifest.packageId} className="card">
              <header>
                <strong>{pkg.manifest.displayName}</strong>
                <span className="tag">{pkg.manifest.version}</span>
                <span className="tag">
                  {pkg.origin === 'bundled' ? '内置' : pkg.origin === 'optional' ? '可选' : '本地'}
                </span>
              </header>
              <p className="mono">{pkg.manifest.packageId}</p>
              <p>
                站点：{(pkg.registry?.match ?? pkg.manifest.match ?? pkg.manifest.sites ?? []).join('、') ||
                  '—'}
                {pkg.registry?.matchPriority ?? pkg.manifest.matchPriority
                  ? `（优先级 ${pkg.registry?.matchPriority ?? pkg.manifest.matchPriority}）`
                  : ''}
              </p>
              <p>页面：{(pkg.manifest.pages ?? []).map((p) => p.path).join('、') || '—'}</p>
              <p className="hint">文档 {pkg.docs.length} 篇 · 运行时 {pkg.manifest.runtime ?? '—'}</p>
              {cap ? (
                <>
                  <p className="hint">
                    能力 {total} 项 · 页面 {cap.pages.length} 个
                    {cap.error ? ` · 探测提示：${cap.error}` : ''}
                  </p>
                  {cap.tools.length > 0 ? (
                    <p className="hint">工具：{cap.tools.map((t) => t.name).join('、')}</p>
                  ) : null}
                  {cap.dataQueries.length > 0 ? (
                    <p className="hint">数据查询：{cap.dataQueries.join('、')}</p>
                  ) : null}
                  {cap.pages.map((page) => (
                    <div key={page.id} className="hint">
                      <p className="mono">{page.id}</p>
                      {page.actions.map((a) => (
                        <span key={a} className="tag">
                          {a}
                        </span>
                      ))}
                    </div>
                  ))}
                </>
              ) : null}
            </article>
          )
        })}
      </div>

      {/* 可选包（随安装包分发，默认未启用）：勾选后才进匹配面 */}
      <div className="opt-head">
        <strong>可选包（随安装包分发，默认未启用）</strong>
        <span className="hint">
          共 {optionalPackages.length} 套 · 已启用{' '}
          {optionalPackages.filter((p) => p.enabled).length} 套
        </span>
        <div className="actions">
          <button
            disabled={optionalBusy !== ''}
            data-testid="opt-enable-safe"
            title="只启用 ok=true 且既非风险包、也非覆盖内置同 id 包的包"
            onClick={() => void enableSafeOptional()}
          >
            批量启用安全项
          </button>
          <button
            disabled={optionalBusy !== ''}
            data-testid="opt-disable-all"
            onClick={() => void disableAllOptional()}
          >
            全部停用
          </button>
        </div>
      </div>
      <p className="hint">
        这些包随安装包一起分发，默认全部未启用；勾选后才会参与站点匹配。带「全站兜底 / 本机回环」标记的风险包、
        以及会顶替内置同 id 包的包，一律不参与批量启用，需要逐个手动勾选。
      </p>
      {optionalMsg ? (
        <p className={optionalMsgKind === 'err' ? 'hint err' : 'hint'}>{optionalMsg}</p>
      ) : null}
      <div className="cards">
        {optionalPackages.length === 0 ? <p className="empty">未发现可选包</p> : null}
        {optionalPackages.map((p) => {
          const actionCount = p.pages.reduce(
            (n, page) => n + new Set([...page.actions, ...page.automationActions]).size,
            0
          )
          return (
            <article key={p.packageId} className="card">
              <header>
                <strong>{p.displayName}</strong>
                <span className="tag">{p.version}</span>
                <span className="tag">{p.kind === 'business' ? '业务包' : '平台包'}</span>
                {p.risk ? (
                  <span className="tag risk">{p.risk === 'catch-all' ? '全站兜底' : '本机回环'}</span>
                ) : null}
                {p.overridesBundled ? <span className="tag warn">覆盖内置</span> : null}
              </header>
              <p className="mono">{p.packageId}</p>
              <p>
                站点：{p.match.join('、') || '—'}
                {p.kind === 'platform' ? `（优先级 ${p.matchPriority}）` : ''}
              </p>
              {p.riskDetail ? <p className="hint opt-detail">{p.riskDetail}</p> : null}
              {p.overridesBundled ? (
                <p className="hint opt-detail">勾选后会顶替内置的同 id 包。</p>
              ) : null}
              {p.kind === 'business' ? (
                <p className="hint">
                  业务包（不参与站点匹配）
                  {p.packageFormatVersion ? ` · 格式 ${p.packageFormatVersion}` : ''}
                  {p.hostApiVersion ? ` · 宿主 API ${p.hostApiVersion}` : ''}
                </p>
              ) : (
                <p className="hint">
                  能力 {actionCount} 项 · 页面 {p.pages.length} 个
                  {p.minClientVersion ? ` · 声明最低客户端 ${p.minClientVersion}` : ''}
                </p>
              )}
              {!p.ok ? (
                <p className="hint err">
                  不可挂载：
                  {p.issues.map((i) => `${i.code}（${i.severity}）${i.detail}`).join('；')}
                </p>
              ) : null}
              <label className="opt-toggle">
                <input
                  type="checkbox"
                  checked={p.enabled}
                  disabled={!p.ok || optionalBusy !== ''}
                  data-testid={`opt-toggle-${p.packageId}`}
                  onChange={(e) => void toggleOptional(p.packageId, e.target.checked)}
                />
                <span>{p.enabled ? '已启用' : '未启用'}</span>
              </label>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function FilesView({
  files,
  onChange
}: {
  files: FileEntry[]
  onChange: (f: FileEntry[]) => void
}): JSX.Element {
  const [content, setContent] = useState('')
  const [current, setCurrent] = useState('')
  const [preview, setPreview] = useState<DocumentPreview | null>(null)
  const [previewError, setPreviewError] = useState('')
  const [previewing, setPreviewing] = useState(false)
  const [image, setImage] = useState<DocumentPageImage | null>(null)
  const [imageBusy, setImageBusy] = useState(false)
  const [imageError, setImageError] = useState('')
  const [zoom, setZoom] = useState(DEFAULT_ZOOM)
  const [pageInput, setPageInput] = useState('1')
  const [thumbs, setThumbs] = useState<Record<number, DocumentPageImage>>({})
  const [thumbBusy, setThumbBusy] = useState(false)
  const [thumbError, setThumbError] = useState('')
  const thumbsRef = useRef<Record<number, DocumentPageImage>>({})
  /** 文件右键菜单（第一百四十四阶段）：重命名 / 复制副本 / 在文件夹中显示 / 删除（移入回收站） */
  const [ctx, setCtx] = useState<{ file: FileEntry; x: number; y: number } | null>(null)
  const [renaming, setRenaming] = useState<{ file: FileEntry; value: string } | null>(null)
  const [confirmDel, setConfirmDel] = useState('')
  const [opBusy, setOpBusy] = useState(false)
  const [opMsg, setOpMsg] = useState('')
  const [opError, setOpError] = useState('')

  const runFileOp = async (fn: () => Promise<unknown>): Promise<void> => {
    if (opBusy) return
    setOpBusy(true)
    setOpError('')
    setOpMsg('')
    try {
      await fn()
      onChange(await api.files.list())
    } catch (e) {
      setOpError(String(e instanceof Error ? e.message : e).slice(0, 200))
    } finally {
      setOpBusy(false)
    }
  }

  const submitRename = async (): Promise<void> => {
    if (!renaming) return
    const { file, value } = renaming
    if (!value.trim()) {
      setOpError('文件名非法：不能为空')
      return
    }
    await runFileOp(async () => {
      const next = await api.files.rename(file.path, value)
      setRenaming(null)
      if (current === file.name) setCurrent(next.name)
      setOpMsg(`已重命名为 ${next.name}`)
    })
  }

  const duplicateFile = async (file: FileEntry): Promise<void> => {
    setCtx(null)
    setConfirmDel('')
    await runFileOp(async () => {
      const next = await api.files.duplicate(file.path)
      setOpMsg(`已复制副本：${next.name}`)
    })
  }

  const deleteFile = async (file: FileEntry): Promise<void> => {
    if (confirmDel !== file.path) {
      setConfirmDel(file.path)
      return
    }
    setCtx(null)
    setConfirmDel('')
    await runFileOp(async () => {
      await api.files.remove(file.path)
      if (current === file.name) {
        setCurrent('')
        setContent('')
        setPreview(null)
      }
      setOpMsg(`已移入回收站：${file.name}`)
    })
  }

  const revealFile = (file: FileEntry): void => {
    setCtx(null)
    setConfirmDel('')
    void runFileOp(async () => {
      await api.files.reveal(file.path)
      setOpMsg(`已在文件夹中显示：${file.name}`)
    })
  }

  const showPage = async (filePath: string, page: number, scale = zoom): Promise<void> => {
    setImageBusy(true)
    setImageError('')
    try {
      const img = await api.files.renderPage(filePath, page, scale)
      setImage(img)
      setPageInput(String(img.page))
    } catch (e) {
      setImage(null)
      setImageError(String(e instanceof Error ? e.message : e).slice(0, 200))
    } finally {
      setImageBusy(false)
    }
  }

  /**
   * 渲染缩略图窗口。已渲染过的页直接命中缓存，不重复渲染（主进程每次都要重解 PDF）。
   * thumbsRef 与 state 双写：ref 同步更新（判断「缺哪几页」不能等 React 提交），
   * state 用于渲染。
   */
  const loadThumbs = useCallback(async (filePath: string, pages: number[]): Promise<void> => {
    const missing = pages.filter((p) => !thumbsRef.current[p])
    if (missing.length === 0) return
    setThumbBusy(true)
    setThumbError('')
    try {
      const res = await api.files.renderThumbs(filePath, missing, THUMB_WIDTH)
      const merged = { ...thumbsRef.current }
      for (const t of res.thumbs) merged[t.page] = t
      thumbsRef.current = merged
      setThumbs(merged)
    } catch (e) {
      setThumbError(String(e instanceof Error ? e.message : e).slice(0, 200))
    } finally {
      setThumbBusy(false)
    }
  }, [])

  const totalPages = preview?.pageCount ?? 0
  const currentPage = image?.page ?? 1

  /** 目录（书签）扁平列表；没有书签就是空数组（不显示面板） */
  const outlineItems = useMemo(() => flattenOutline(preview?.outline), [preview])

  /** 缩略图窗口：以当前页为中心的连续若干页（页数不够时从头排） */
  const thumbPages = useMemo(() => {
    if (!totalPages) return []
    const win = Math.min(THUMB_WINDOW, totalPages)
    const start = Math.min(Math.max(1, currentPage - Math.floor(win / 2)), Math.max(1, totalPages - win + 1))
    return Array.from({ length: win }, (_, i) => start + i)
  }, [totalPages, currentPage])

  useEffect(() => {
    if (!preview || preview.kind !== 'pdf' || !preview.pageCount || !preview.path) return
    void loadThumbs(preview.path, thumbPages)
  }, [preview, thumbPages, loadThumbs])

  /** 「打开文档时自动渲染首页位图」开关（设置页可关；缺省开） */
  const autoRenderFirstPage = async (): Promise<boolean> => {
    try {
      const s = await api.settings.get()
      return s[PREVIEW_AUTO_RENDER_KEY] !== false
    } catch {
      return true
    }
  }

  const open = async (file: FileEntry): Promise<void> => {
    setCurrent(file.name)
    setContent('')
    setPreview(null)
    setPreviewError('')
    setImage(null)
    setImageError('')
    setZoom(DEFAULT_ZOOM)
    setPageInput('1')
    setThumbs({})
    setThumbError('')
    thumbsRef.current = {}
    // PDF / DOCX / PPTX / XLSX / CSV 走文档预览；其余格式维持原来的纯文本读取
    const isPdf = /\.pdf$/i.test(file.name)
    const isDoc = /\.(docx|pptx|xlsx|csv)$/i.test(file.name)
    if (isPdf || isDoc) {
      setPreviewing(true)
      try {
        const p = await api.files.preview(file.path)
        setPreview(p)
        if (p.error) setPreviewError(p.error)
        // PDF 额外渲染第 1 页位图（只给界面看，agent 仍读文本）
        // 显式给默认倍率：此刻 zoom 状态还没提交，闭包里的旧值可能是上一次打开时的缩放
        // 「自动渲染首页位图」可在设置页关掉（第八十一阶段）
        if (isPdf && !p.error && (await autoRenderFirstPage())) void showPage(file.path, 1, DEFAULT_ZOOM)
      } catch (e) {
        setPreviewError(String(e instanceof Error ? e.message : e).slice(0, 200))
      } finally {
        setPreviewing(false)
      }
      return
    }
    const text = await api.files.read(file.path)
    setContent(text ?? '')
  }

  return (
    <section className="view">
      <h1>文件库</h1>
      <div className="split">
        <ul className="list">
          {files.length === 0 ? <li className="empty">文件库为空</li> : null}
          {files.map((file) => (
            <li
              key={file.path}
              data-testid={`file-item-${file.name}`}
              onContextMenu={(e) => {
                e.preventDefault()
                setConfirmDel('')
                setCtx({ file, x: e.clientX, y: e.clientY })
              }}
            >
              {renaming?.file.path === file.path ? (
                <span className="file-rename">
                  <input
                    autoFocus
                    data-testid="file-rename-input"
                    value={renaming.value}
                    disabled={opBusy}
                    onChange={(e) => setRenaming({ file, value: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void submitRename()
                      if (e.key === 'Escape') setRenaming(null)
                    }}
                  />
                  <button
                    className="link"
                    data-testid="file-rename-save"
                    disabled={opBusy}
                    onClick={() => void submitRename()}
                  >
                    保存
                  </button>
                  <button
                    className="link"
                    data-testid="file-rename-cancel"
                    disabled={opBusy}
                    onClick={() => setRenaming(null)}
                  >
                    取消
                  </button>
                </span>
              ) : (
                <button className="link" onClick={() => void open(file)}>
                  {file.name}
                </button>
              )}
              <button
                className="link file-more"
                title="文件操作"
                data-testid={`file-more-${file.name}`}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  setConfirmDel('')
                  setCtx({ file, x: r.left, y: r.bottom + 4 })
                }}
              >
                ⋯
              </button>
              <span className="tag">{file.size} B</span>
              {PREVIEW_EXTS.filter((t) => new RegExp(`\\.${t.ext}$`, 'i').test(file.name)).map((t) => (
                <span className="tag" key={t.ext}>
                  {t.label} 预览
                </span>
              ))}
            </li>
          ))}
        </ul>
        <div className="editor">
          <h2>{current}</h2>
          {previewing ? <p className="hint">正在解析文档…</p> : null}
          {previewError ? (
            <p className="error-text" data-testid="doc-preview-error">
              {previewError}
            </p>
          ) : null}
          {preview ? (
            <div data-testid="doc-preview">
              <p className="hint" data-testid="doc-preview-meta">
                {preview.kind === 'pdf'
                  ? `PDF · ${preview.pageCount ?? '?'} 页`
                  : preview.kind === 'docx'
                    ? 'DOCX · 文本预览'
                    : preview.kind === 'pptx'
                      ? 'PPTX · 文本预览'
                    : preview.kind === 'xlsx'
                        ? 'XLSX · 文本预览'
                        : preview.kind === 'csv'
                          ? 'CSV · 表格预览'
                          : '非 PDF/DOCX/PPTX/XLSX/CSV 文档'}{' '}
                · {preview.size} B{preview.truncated ? ' · 内容已截断' : ''}
              </p>
              {preview.kind === 'pdf' ? (
                <div className="doc-preview-pdf">
                  {outlineItems.length ? (
                    <div className="doc-preview-outline" data-testid="doc-preview-outline">
                      <p className="hint">目录</p>
                      {outlineItems.map((item, i) => (
                        <button
                          key={i}
                          className="doc-preview-outline-item"
                          data-testid={`doc-preview-outline-${i}`}
                          data-page={item.page === null ? '' : String(item.page)}
                          data-depth={item.depth}
                          disabled={item.page === null}
                          style={{ paddingLeft: `${8 + item.depth * 16}px` }}
                          onClick={() => {
                            if (item.page) void showPage(preview.path, item.page)
                          }}
                        >
                          <span className="doc-preview-outline-title">{item.title || '（无标题）'}</span>
                          <span className="doc-preview-outline-page">{item.page === null ? '?' : item.page}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <div className="doc-preview-toolbar" data-testid="doc-preview-toolbar">
                    <button
                      className="link"
                      data-testid="doc-preview-prev"
                      disabled={imageBusy || currentPage <= 1}
                      onClick={() => void showPage(preview.path, currentPage - 1)}
                    >
                      上一页
                    </button>{' '}
                    <label className="inline">
                      第
                      <input
                        className="doc-preview-page-input"
                        data-testid="doc-preview-page-input"
                        type="number"
                        min={1}
                        max={totalPages || 1}
                        value={pageInput}
                        onChange={(e) => setPageInput(e.target.value)}
                      />
                      / {totalPages || '?'} 页
                    </label>{' '}
                    <button
                      className="link"
                      data-testid="doc-preview-goto"
                      disabled={imageBusy || totalPages <= 1}
                      onClick={() => {
                        const n = Math.floor(Number(pageInput))
                        if (!Number.isFinite(n) || n < 1) return
                        void showPage(preview.path, Math.min(n, totalPages))
                      }}
                    >
                      跳转
                    </button>{' '}
                    <button
                      className="link"
                      data-testid="doc-preview-next"
                      disabled={imageBusy || currentPage >= totalPages}
                      onClick={() => void showPage(preview.path, currentPage + 1)}
                    >
                      下一页
                    </button>{' '}
                    <label className="inline">
                      缩放
                      <select
                        className="doc-preview-zoom"
                        data-testid="doc-preview-zoom"
                        value={String(zoom)}
                        onChange={(e) => {
                          const z = Number(e.target.value)
                          setZoom(z)
                          void showPage(preview.path, currentPage, z)
                        }}
                      >
                        {ZOOM_LEVELS.map((z) => (
                          <option key={z} value={String(z)}>
                            {Math.round(z * 100)}%
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {totalPages > 1 ? (
                    <div className="doc-preview-thumbs" data-testid="doc-preview-thumbs">
                      {thumbBusy ? (
                        <span className="hint" data-testid="doc-preview-thumbs-busy">
                          正在渲染缩略图…
                        </span>
                      ) : null}
                      {thumbError ? (
                        <span className="error-text" data-testid="doc-preview-thumbs-error">
                          {thumbError}
                        </span>
                      ) : null}
                      {thumbPages.map((p) =>
                        thumbs[p] ? (
                          <button
                            key={p}
                            className="doc-preview-thumb"
                            data-testid={`doc-preview-thumb-${p}`}
                            data-active={currentPage === p ? 'true' : 'false'}
                            title={`第 ${p} 页`}
                            onClick={() => void showPage(preview.path, p)}
                          >
                            <img src={thumbs[p].dataUrl} alt={`第 ${p} 页缩略图`} />
                            <span>{p}</span>
                          </button>
                        ) : null
                      )}
                    </div>
                  ) : null}
                  {imageBusy ? (
                    <p className="hint" data-testid="doc-preview-image-busy">
                      正在渲染位图…
                    </p>
                  ) : null}
                  {imageError ? (
                    <p className="error-text" data-testid="doc-preview-image-error">
                      {imageError}
                    </p>
                  ) : null}
                  {image ? (
                    <figure data-testid="doc-preview-image-wrap">
                      <img
                        className="doc-preview-image"
                        data-testid="doc-preview-image"
                        src={image.dataUrl}
                        alt={`第 ${image.page} 页`}
                      />
                      <figcaption className="hint" data-testid="doc-preview-image-meta">
                        第 {image.page} / {preview.pageCount ?? '?'} 页 · {image.width}×{image.height}
                      </figcaption>
                    </figure>
                  ) : null}
                </div>
              ) : null}
              {preview.kind === 'docx' || preview.kind === 'pptx' || preview.kind === 'xlsx' || preview.kind === 'csv' ? (
                <pre data-testid="doc-preview-text">{preview.text || '（没有可抽取的文字）'}</pre>
              ) : null}
              {preview.pages.map((p) => (
                <section key={p.page} data-testid={`doc-preview-page-${p.page}`}>
                  <p className="mono">第 {p.page} 页</p>
                  <pre data-testid={`doc-preview-text-${p.page}`}>{p.text || '（本页没有可抽取的文字）'}</pre>
                </section>
              ))}
            </div>
          ) : null}
          {!preview && !previewing ? <textarea rows={18} readOnly value={content} /> : null}
        </div>
      </div>
      {opMsg ? (
        <p className="hint" data-testid="file-op-msg">
          {opMsg}
        </p>
      ) : null}
      {opError ? (
        <p className="error-text" data-testid="file-op-error">
          {opError}
        </p>
      ) : null}
      {ctx ? (
        <>
          <div
            className="file-ctx-backdrop"
            data-testid="file-ctx-backdrop"
            onClick={() => {
              setCtx(null)
              setConfirmDel('')
            }}
            onContextMenu={(e) => {
              e.preventDefault()
              setCtx(null)
              setConfirmDel('')
            }}
          />
          <div
            className="file-ctx-menu"
            role="menu"
            data-testid="file-ctx-menu"
            style={{ left: ctx.x, top: ctx.y }}
          >
            <button
              role="menuitem"
              data-testid="file-ctx-rename"
              onClick={() => {
                const ext = /\.[^./\\]+$/.exec(ctx.file.name)?.[0] ?? ''
                setRenaming({
                  file: ctx.file,
                  value: ctx.file.name.slice(0, ctx.file.name.length - ext.length)
                })
                setCtx(null)
                setOpError('')
              }}
            >
              重命名
            </button>
            <button
              role="menuitem"
              data-testid="file-ctx-duplicate"
              disabled={opBusy}
              onClick={() => void duplicateFile(ctx.file)}
            >
              复制副本
            </button>
            <button
              role="menuitem"
              data-testid="file-ctx-reveal"
              onClick={() => revealFile(ctx.file)}
            >
              在文件夹中显示
            </button>
            <button
              role="menuitem"
              data-testid="file-ctx-delete"
              disabled={opBusy}
              onClick={() => void deleteFile(ctx.file)}
            >
              {confirmDel === ctx.file.path ? '确认删除（移入回收站）' : '删除（移入回收站）'}
            </button>
          </div>
        </>
      ) : null}
    </section>
  )
}

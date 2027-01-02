import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { app, BrowserWindow, ipcMain, Menu, screen, shell } from 'electron'
import { paths } from './paths'
import {
  chatSend,
  chatHistory,
  gatewayStatus,
  restartGateway,
  startGateway,
  stopGateway
} from './gateway'
import {
  listProviders,
  readDefaultModel,
  readSettings,
  removeProvider,
  saveProvider,
  setDefaultModel,
  testProvider,
  writeSettings
} from './openclaw-config'
import {
  clearCollectJob,
  collectorMeta,
  createCollectJob,
  createDerivedJob,
  diagnoseCollectJob,
  exportCollectJob,
  listCollectJobs,
  planDerivedCollect,
  planNextCollectJob,
  readCollectJob,
  runCollectFromPage,
  stopCollectJob,
  submitCollectPage
} from './ecommerce/collector-runner'
import {
  linkPlanConfirm,
  linkPlanConfirmKeep,
  linkPlanCorrectCategory,
  linkPlanCreate,
  linkPlanEstimate,
  linkPlanExport,
  linkPlanList,
  linkPlanMeta,
  linkPlanPageAction,
  linkPlanPause,
  linkPlanPreview,
  linkPlanRead,
  linkPlanReadTable,
  linkPlanResume,
  linkPlanRun,
  linkPlanStart,
  linkPlanTerminate
} from './ecommerce/link-plan-panel'
import {
  creativeCreateDetail,
  creativeCreateVisual,
  creativeEditDetail,
  creativeFactApprove,
  creativeFactDraft,
  creativeFactIdentify,
  creativeFactReject,
  creativeFactReplay,
  creativeFactRequestApproval,
  creativeListArchives,
  creativeListJobs,
  creativeLongPreview,
  creativeMeta,
  creativeOcrReference,
  creativePauseDetail,
  creativePauseVisual,
  creativePlanShots,
  creativeQualityCheck,
  creativeResumeDetail,
  creativeResumeVisual,
  creativeRunDetail,
  creativeRunVisual,
  creativeSelectPlan,
  creativeShortlist
} from './ecommerce/creative-panel'
import {
  videokbMeta,
  videokbValidateParams,
  videokbCreateTask,
  videokbListTasks,
  videokbReadTask,
  videokbTransitionTask,
  videokbGenerateStoryboard,
  videokbValidateStoryboard,
  videokbSaveStoryboard,
  videokbScanCompliance,
  videokbListAssets,
  videokbAddAsset,
  videokbRemoveAsset,
  videokbProviderStatus,
  videokbKbDraft,
  videokbKbValidate,
  videokbKbImportSources,
  videokbKbLoad,
  videokbKbSave,
  videokbKbInject,
  videokbKbSetScopes,
  videokbObsidianCheck,
  videokbListArchives
} from './ecommerce/video-knowledge-panel'
import {
  searchpushMeta,
  searchpushLoad,
  searchpushSwitchShop,
  searchpushSaveBatch,
  searchpushBatchPlan,
  searchpushBatchControl,
  searchpushRemoveBatch,
  searchpushResolveReview,
  searchpushOldGroupAction,
  searchpushPruneScan,
  searchpushPruneConfirm,
  searchpushPruneDelete,
  searchpushPruneReadback,
  searchpushDiagnose,
  searchpushExportLogs,
  searchpushClearHistory
} from './ecommerce/searchpush-panel'
import { installSearchpushWriteGate, searchpushIssueTicket } from './ecommerce/searchpush-write'
import {
  reportsMeta,
  reportsList,
  reportsRead,
  reportsReadTable,
  reportsPreviewMapping,
  reportsGenerate,
  reportsRemap,
  reportsCheck,
  reportsExport
} from './ecommerce/reports/report-panel'
import {
  workflowMeta,
  workflowList,
  workflowRead,
  workflowReplay,
  workflowCreate,
  workflowRun,
  workflowAdvance,
  workflowPause,
  workflowResume,
  workflowTerminate,
  workflowConfirm
} from './ecommerce/workflows/workflow-panel'
import { listOptionalPackages, listPackages, setOptionalPackageEnabled } from './platform-packages'
import { fetchRepoIndex, installRemotePackage, localRolloutInfo } from './package-repository'
import { loadAllCapabilities } from './platform-runtime'
import {
  hostOpen,
  hostReadDom,
  hostRunAction,
  hostRunDataQuery,
  hostRunExtract,
  hostRunObserve,
  hostSetViewport,
  hostStartWatch,
  hostStopWatch,
  hostListWatches,
  hostNextEvent,
  hostReplayEvents,
  hostEventLogInfo,
  hostEventSummary,
  hostExportEvents,
  hostEventExports,
  hostRemoveEventExport,
  hostGuardRuleGroups,
  hostClearSessionGuardRules,
  hostRemoveGuardRules,
  hostStatus,
  hostProfiles,
  hostCreateProfile,
  hostUseProfile,
  hostRemoveProfile,
  hostTabs,
  hostOpenTab,
  hostHistorySuggest,
  hostHistoryList,
  hostHistoryRemove,
  hostDownloadsList,
  hostDownloadsRemove,
  hostDownloadsOpen,
  hostDownloadsReveal,
  hostClearData,
  hostClearDataPrefs,
  hostCloseTab,
  hostSwitchTab,
  hostReorderTabs,
  hostReloadTab,
  hostSetTabPinned,
  hostSetTabMuted,
  hostNavigate,
  hostGoBack,
  hostGoForward,
  hostReload,
  hostStop,
  hostFindInPage,
  hostStopFindInPage,
  hostCertError,
  browserCertProceed,
  browserCertGoBack,
  initHost,
  // C9 · 分离窗口（面板跨窗同步）
  MAIN_WINDOW_KEY,
  broadcastToHostWindows,
  registerHostWindow,
  unregisterHostWindow,
  hostPanelSnapshot,
  hostSetPanelMode,
  hostPanelAlwaysOnTop,
  hostSetPanelAlwaysOnTop,
  hostAttachViewsTo
} from './host-service'
import { initHostEventLog, listHostEvents, setHostEventEmitter } from './host-events'
import { hostAccounts, hostExtractContent, hostOpenAccountTab, hostSavePageMarkdown } from './host-service'
import {
  hostClearAutomationRuns,
  hostDeleteAutomationRun,
  hostDeleteAutomationScript,
  hostListAutomationRuns,
  hostListAutomationScripts,
  hostRunAutomationScript,
  hostReadAutomationScript,
  hostSaveAutomationScript,
  hostValidateAutomationDraft
} from './host-service'
import { syncPackageSkills } from './package-skills'
import { hostBridgeStatus, startHostBridge } from './host-bridge'
import { ensureMcpServer } from './mcp-bridge'
import {
  approvalStatus,
  listGuardRules,
  listPendingApprovals,
  removeGuardRule,
  resolveWriteApproval,
  setWriteApprovalEmitter,
  setWriteApprovalUpdateEmitter,
  writeGuardMode
} from './write-guard'
import { setRuntimeGroupCache } from './browser-host'
import type {
  AllowRule,
  ApprovalScope,
  AutomationRunResultInfo,
  BrowserPanelGroupInfo,
  HostViewportBounds,
  WriteGuardMode
} from '../shared/types'
import {
  listFiles,
  libraryDir,
  listSkills,
  readFile,
  readSkill,
  saveSkill,
  deleteSkill,
  setSkillEnabled,
  renameLibraryFile,
  duplicateLibraryFile,
  resolveLibraryFile
} from './library'
import { previewDocument, renderDocumentPage, renderDocumentThumbs } from './document-preview'
import { registerCanvasIpc } from './canvas'
import { installCanvasSkill } from './canvas/skill'
import { installBuiltinSkills } from './builtin-skills'

let mainWindow: BrowserWindow | null = null

/* ------------------------------------------------------------------
 * C9 · 分离窗口（浏览器面板脱离主窗口）
 *
 * 形态 = 第二个 BrowserWindow + 第二个渲染入口 HTML（裁定 2）。
 * 标签页 view **换父**过去（不新建 webContents、不重载）⇒ 登录态天然共享（裁定 10）。
 * ------------------------------------------------------------------ */

/** 分离窗口键（宿主窗口注册表里的第二个键） */
const DETACHED_WINDOW_KEY = 'detached'

/** 分离窗口实例（null = 当前没有分离窗） */
let detachedWindow: BrowserWindow | null = null

/** 主题 → 原生窗口底色 + 标题栏覆盖色（覆盖色必须与渲染侧 .topbar 背景一致） */
const THEME_CHROME: Record<'dark' | 'light', { bg: string; title: string; symbol: string }> = {
  dark: { bg: '#1e1e1e', title: '#3c3c3c', symbol: '#cccccc' },
  light: { bg: '#ffffff', title: '#f8f8f8', symbol: '#3b3b3b' }
}

/** 当前主题（settings 的 uiTheme；脏值一律当深色） */
function currentTheme(): 'dark' | 'light' {
  return String(readSettings().uiTheme) === 'light' ? 'light' : 'dark'
}

/**
 * 当前界面偏好（第八十六阶段）：字体族 / 界面字号 / 信息密度。
 * 挂到首帧 URL 查询上，渲染侧首帧就按真值渲染，避免闪一下默认样式。
 * 允许值与渲染侧 src/ui-prefs.ts 一致；脏值在这里先挡一道（渲染侧还会再清洗一次）。
 */
function currentUiPrefs(): { font: string; fs: number; density: string } {
  const s = readSettings()
  const font = String(s.uiFont ?? '')
  const density = String(s.uiDensity ?? '')
  const fs = Number(s.uiFontSize)
  return {
    font: font === 'mono' || font === 'serif' ? font : 'system',
    fs: [12, 13, 14, 15, 16].includes(fs) ? fs : 13,
    density: density === 'compact' || density === 'spacious' ? density : 'normal'
  }
}

/** 把主题同步到原生窗口（底色 + 标题栏系统按钮区） */
function applyTheme(win: BrowserWindow | null, theme: 'dark' | 'light'): void {
  if (!win || win.isDestroyed()) return
  const c = THEME_CHROME[theme]
  win.setBackgroundColor(c.bg)
  if (process.platform !== 'darwin') {
    win.setTitleBarOverlay({ color: c.title, symbolColor: c.symbol, height: 35 })
  }
}

/**
 * 解析 IPC 传来的 kind 列表（第十七阶段的多选过滤）。
 * 只认三种已知 kind；空 / 脏数据一律当没传（不限类型）。
 */
function parseEventKinds(value: unknown): ('observe' | 'approval' | 'page')[] | undefined {
  if (!Array.isArray(value)) return undefined
  const out: ('observe' | 'approval' | 'page')[] = []
  for (const v of value) {
    if (v === 'observe' || v === 'approval' || v === 'page') out.push(v)
  }
  return out.length > 0 ? out : undefined
}

function ensureDirs(): void {
  for (const dir of [
    paths.openclawConfigDir(),
    paths.openclawStateDir(),
    paths.managedSkillsDir(),
    paths.userSkillsDir(),
    paths.localPackagesDir(),
    paths.workspaceDir(),
    paths.fileLibraryDir()
  ]) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

/**
 * 证书警告内部页 base（第一百五十三阶段 · C8）。
 * prod = out/renderer/cert-warning.html（第二渲染入口）；dev = Vite 服务器同名页面。
 */
function certWarningBaseUrl(): string {
  const dev = process.env.ELECTRON_RENDERER_URL
  if (dev) return `${dev}/cert-warning.html`
  return pathToFileURL(path.join(__dirname, '../renderer/cert-warning.html')).toString()
}

function createWindow(): void {
  // 第七十七阶段：主题从设置读（uiTheme），决定原生窗口底色与标题栏覆盖色
  const theme = currentTheme()
  // 第一百二十五阶段（修沙箱抢前台）：沙箱实例跑在**独立虚拟桌面**上。
  // 窗口若「创建即显示」，Windows 会把用户的输入桌面切到那个虚拟桌面 → 用户看到窗口被抢到前台、
  // 手上的活儿被打断。沙箱下改成「先隐藏 → 首帧就绪后 showInactive()（显示但不激活）」。
  const sandbox = process.env.ECCLAW_SANDBOX === '1'
  mainWindow = new BrowserWindow({
    show: !sandbox,
    width: 1440,
    height: 900,
    minWidth: 1080,
    minHeight: 680,
    backgroundColor: THEME_CHROME[theme].bg,
    title: 'ecclaw',
    // 第八十七阶段：窗口左上角与任务栏图标 = L8 ec 方章
    // （Windows 用 .ico，其余平台用 .png；路径相对构建产物 out/main → 仓库根 resources/）
    icon: path.join(
      __dirname,
      '../../resources',
      process.platform === 'win32' ? 'icon.ico' : 'icon.png'
    ),
    // 第七十六阶段：去掉系统窗框与菜单栏，改用渲染侧自绘标题栏。
    // 根因：Windows 11 会给原生标题栏画系统强调色（顶部蓝条），且原生窗框 + 默认菜单栏
    // 吃掉 65px 高度（实测 innerHeight 835 / outerHeight 900）。
    titleBarStyle: 'hidden',
    // 覆盖色必须与渲染侧 .topbar 背景一致（否则右上角会露出一块色差）；
    // 第七十七阶段：颜色随主题走（深色 #3c3c3c / 浅色 #f8f8f8）
    titleBarOverlay: {
      color: THEME_CHROME[theme].title,
      symbolColor: THEME_CHROME[theme].symbol,
      height: 35
    },
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })
  // 沙箱窗口：显示但不激活（showInactive）→ 虚拟桌面上的窗口不会把用户输入桌面抢走
  if (sandbox) {
    const reveal = () => {
      if (!mainWindow || mainWindow.isDestroyed() || mainWindow.isVisible()) return
      try {
        mainWindow.showInactive()
      } catch {
        /* 窗口已销毁就算了 */
      }
    }
    mainWindow.once('ready-to-show', reveal)
    // 兜底：首帧没来（页面加载异常）时最多等 15s 也要把窗口显示出来，否则 e2e 截不到 DOM
    const timer = setTimeout(reveal, 15000)
    if (typeof timer.unref === 'function') timer.unref()
  }
  // 彻底不注册应用菜单（autoHideMenuBar 只是按 Alt 才临时显示）
  Menu.setApplicationMenu(null)

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url)
    return { action: 'deny' }
  })

  // C10 · R2：主窗关闭 ⇒ 分离窗随主窗一起关（不合并回一个正在关闭的窗口）
  mainWindow.on('close', () => {
    destroyDetachedOnMainClose()
  })

  initHost(mainWindow, certWarningBaseUrl())

  // 写操作确认：主进程发起 → 渲染进程弹确认卡片 → 用户点「允许/拒绝」回传
  // C9：广播到所有宿主窗口（主窗 + 分离窗）；裁决权始终在主进程（裁定 8）
  setWriteApprovalEmitter((request) => {
    broadcastToHostWindows('host:write-approval-request', request)
  })
  // 票据状态变化（批准 / 执行完 / 失败 / 超时）→ 卡片就地更新状态
  setWriteApprovalUpdateEmitter((approval) => {
    broadcastToHostWindows('host:write-approval-update', approval)
  })
  // 宿主增量事件（poll 持续刷新产出）→ 渲染进程增量追加
  setHostEventEmitter((event) => {
    broadcastToHostWindows('host:host-event', event)
  })

  // 主题 + 界面偏好挂到 URL 查询上：渲染侧首帧就能读到，避免深/浅色与字号闪一下
  // C9：win = 本窗口键（主窗 = main；分离窗 = detached）—— 两个窗口用同一套约定读自己的键
  const prefs = currentUiPrefs()
  const query = `theme=${theme}&font=${prefs.font}&fs=${prefs.fs}&density=${prefs.density}&win=${MAIN_WINDOW_KEY}`
  const devServer = process.env.ELECTRON_RENDERER_URL
  if (devServer) {
    void mainWindow.loadURL(`${devServer}${devServer.includes('?') ? '&' : '?'}${query}`)
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'), {
      query: {
        theme,
        font: prefs.font,
        fs: String(prefs.fs),
        density: prefs.density,
        win: MAIN_WINDOW_KEY
      }
    })
  }
}

/**
 * 分离窗口落位：主窗 bounds **+48px**，再 clamp 到所在显示器的 workArea。
 * （对齐达笔：@3293900 —— 主窗右下偏移 48px，超出屏幕就夹回来）
 */
function placeDetachedWindow(win: BrowserWindow): void {
  const width = 1080
  const height = 720
  const base = mainWindow && !mainWindow.isDestroyed() ? mainWindow.getBounds() : null
  const area = screen.getDisplayMatching(base ?? win.getBounds()).workArea
  let x = base ? base.x + 48 : area.x + 48
  let y = base ? base.y + 48 : area.y + 48
  x = Math.min(Math.max(x, area.x), area.x + Math.max(0, area.width - width))
  y = Math.min(Math.max(y, area.y), area.y + Math.max(0, area.height - height))
  win.setBounds({ x, y, width, height })
}

/**
 * 创建分离窗口（第二个渲染入口：`browser-detached.html`）。
 *
 * 窗口参数照抄达笔语义（裁定 3）：无边框自绘 chrome、1080×720 / min 800×600、
 * `show:false` → 首帧就绪后 show+focus、alwaysOnTop 默认 true 且 level = floating、
 * contextIsolation + sandbox、**无 parent / 无 modal / 不新建 partition**。
 */
function createDetachedWindow(): BrowserWindow {
  const theme = currentTheme()
  const prefs = currentUiPrefs()
  const win = new BrowserWindow({
    width: 1080,
    height: 720,
    minWidth: 800,
    minHeight: 600,
    // 无边框：分离窗里的浏览器 chrome 自绘（与主窗同一套 wb-* 约定）
    frame: false,
    // 先隐藏 → 首帧就绪后再显示（达笔同款：避免白屏闪一下）
    show: false,
    backgroundColor: THEME_CHROME[theme].bg,
    title: 'AI 浏览器',
    // 达笔默认置顶（floating 层级：不抢全屏）
    alwaysOnTop: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      // 与主窗保持一致（sandbox:false）：两个窗口共用同一个 preload 文件，
      // contextBridge / ipcRenderer 语义必须完全相同，否则同一个 API 在两个窗口表现不一。
      sandbox: false
    }
  })
  win.setAlwaysOnTop(true, 'floating')
  placeDetachedWindow(win)

  // 与主窗同款：window.open 一律 deny + 交给系统浏览器（裁定 4 / U5：入口走 IPC，不走 window.open）
  win.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url)
    return { action: 'deny' }
  })

  // 首帧就绪 → 显示 + 聚焦（达笔同款）
  win.once('ready-to-show', () => {
    if (win.isDestroyed()) return
    win.show()
    win.focus()
  })
  // 兜底：首帧没来（页面加载异常）时最多等 15s 也要显示出来，否则分离窗「凭空消失」
  const revealTimer = setTimeout(() => {
    if (win.isDestroyed() || win.isVisible()) return
    win.show()
  }, 15000)
  if (typeof revealTimer.unref === 'function') revealTimer.unref()

  // 载入第二个渲染入口（dev = Vite 服务；prod = out/renderer/browser-detached.html）
  const query = {
    theme,
    font: prefs.font,
    fs: String(prefs.fs),
    density: prefs.density,
    win: DETACHED_WINDOW_KEY
  }
  const devServer = process.env.ELECTRON_RENDERER_URL
  if (devServer) {
    const base = devServer.endsWith('/') ? devServer.slice(0, -1) : devServer
    void win.loadURL(`${base}/browser-detached.html?${new URLSearchParams(query).toString()}`)
  } else {
    void win.loadFile(path.join(__dirname, '../renderer/browser-detached.html'), { query })
  }

  // 首帧就绪 → 推一次**全量快照**（裁定 9-A：创建时推全量快照）。
  // 必需：分离窗的渲染脚本是异步加载的，创建那一刻的广播它还收不到。
  win.webContents.on('did-finish-load', () => {
    broadcastToHostWindows('browser:panel-snapshot', hostPanelSnapshot())
  })

  // 登记进宿主窗口注册表（广播收件人）
  registerHostWindow(DETACHED_WINDOW_KEY, win)
  win.on('closed', () => {
    unregisterHostWindow(DETACHED_WINDOW_KEY)
    if (detachedWindow === win) detachedWindow = null
  })
  // 直接点关闭 ⇒ 走「合并回主窗口」而不是销毁标签页（本链自决，偏离 ①）
  win.on('close', (e) => {
    if (win.isDestroyed()) return
    // 已经不是当前分离窗（已被合并 / 替换）→ 正常关闭，别把窗口卡住
    if (detachedWindow !== win) return
    // 主窗没了 ⇒ 无处可并 → 正常关闭（视图随之销毁）
    if (!mainWindow || mainWindow.isDestroyed()) return
    e.preventDefault()
    mergePanel()
  })
  return win
}

/**
 * 合并回主窗口（把标签页 view 换回主窗 → 模式回 embedded → 关掉分离窗）。
 * 幂等：已经 embedded 时直接返回当前快照。
 */
function mergePanel(): ReturnType<typeof hostPanelSnapshot> {
  const win = detachedWindow
  if (!win || win.isDestroyed()) {
    // 没有分离窗 ⇒ 已经是 embedded
    hostSetPanelMode('embedded')
    broadcastToHostWindows('browser:panel-snapshot', hostPanelSnapshot())
    return hostPanelSnapshot()
  }
  if (!mainWindow || mainWindow.isDestroyed()) {
    // 主窗没了 ⇒ 无处可并（保持 detached，等主窗重建后再并）
    return hostPanelSnapshot()
  }
  hostAttachViewsTo(mainWindow, MAIN_WINDOW_KEY)
  hostSetPanelMode('embedded')
  unregisterHostWindow(DETACHED_WINDOW_KEY)
  detachedWindow = null
  win.destroy()
  broadcastToHostWindows('browser:panel-snapshot', hostPanelSnapshot())
  mainWindow.focus()
  return hostPanelSnapshot()
}

/**
 * C10 · R2：主窗关闭时销毁分离窗（`destroy()` 绕过分离窗自己的 merge 拦截），
 * 主窗照常销毁 ⇒ `window-all-closed` 正常触发 ⇒ 应用干净退出。
 * 不执行「合并回主窗」：合并目标正是要关闭的窗口，毫无收益。
 */
function destroyDetachedOnMainClose(): void {
  const win = detachedWindow
  if (!win || win.isDestroyed()) return
  detachedWindow = null
  unregisterHostWindow(DETACHED_WINDOW_KEY)
  win.destroy()
}

/**
 * 分离到独立窗口（幂等）。
 * 顺序：先建窗 → 换父 → 切模式 → 广播快照（裁定 9-A：创建后推全量快照）。
 */
function detachPanel(): ReturnType<typeof hostPanelSnapshot> {
  const existing = detachedWindow
  if (existing && !existing.isDestroyed()) {
    hostSetPanelMode('detached')
    existing.focus()
    broadcastToHostWindows('browser:panel-snapshot', hostPanelSnapshot())
    return hostPanelSnapshot()
  }
  const win = createDetachedWindow()
  detachedWindow = win
  hostAttachViewsTo(win, DETACHED_WINDOW_KEY)
  hostSetPanelMode('detached')
  hostSetPanelAlwaysOnTop(true)
  win.setAlwaysOnTop(true, 'floating')
  broadcastToHostWindows('browser:panel-snapshot', hostPanelSnapshot())
  return hostPanelSnapshot()
}

/** 切换分离窗置顶（embedded 态 = no-op，只回当前快照） */
function toggleAlwaysOnTop(): ReturnType<typeof hostPanelSnapshot> {
  const next = !hostPanelAlwaysOnTop()
  hostSetPanelAlwaysOnTop(next)
  const win = detachedWindow
  if (win && !win.isDestroyed()) win.setAlwaysOnTop(next, 'floating')
  broadcastToHostWindows('browser:panel-snapshot', hostPanelSnapshot())
  return hostPanelSnapshot()
}

/**
 * 启动时自动拉起内核（第八十五阶段）。
 * 开关落盘在 settings 顶层扁平键 autoStartGateway（缺省关 = 保持原有行为）。
 * 拉起结果落盘 lastAutoStart（顶层扁平键），设置页「启动」组直接读它。
 * 刻意不 await：startGateway 内部最多等 120s 健康检查（openclaw 冷启动实测 31–47s），绝不能挡住窗口创建。
 */
function autoStartGatewayOnBoot(): void {
  if (readSettings().autoStartGateway !== true) return
  void startGateway().then((status) => {
    writeSettings({
      lastAutoStart: {
        at: new Date().toISOString(),
        ok: status.running === true,
        port: status.port ?? null,
        error: status.error ?? null
      }
    })
  })
}

function registerIpc(): void {
  ipcMain.handle('gateway:status', () => gatewayStatus())
  ipcMain.handle('gateway:start', () => startGateway())
  ipcMain.handle('gateway:stop', () => stopGateway())
  ipcMain.handle('gateway:restart', () => restartGateway())

  ipcMain.handle('providers:list', () => listProviders())
  ipcMain.handle('providers:default', () => readDefaultModel())
  ipcMain.handle('providers:save', async (_e, provider) => {
    // 「保存服务商前先测连通性」开关（第八十三阶段）：开着时先真探测一次，探测不通过就不落盘
    if (readSettings().testProviderBeforeSave === true) {
      const probe = await testProvider(provider)
      if (!probe.ok) throw new Error(`连通性测试未通过：${probe.message}`)
    }
    return saveProvider(provider)
  })
  ipcMain.handle('providers:remove', (_e, id: string) => removeProvider(id))
  ipcMain.handle('providers:test', (_e, provider) => testProvider(provider))
  ipcMain.handle('providers:set-default', (_e, providerId: string, modelId: string) => {
    setDefaultModel(providerId, modelId)
    return listProviders()
  })

  ipcMain.handle('packages:list', () => listPackages())
  ipcMain.handle('packages:reload', () => listPackages())
  // 可选包（随包分发、默认不启用）：列出全部（含未启用）+ 勾选 / 停用单个包
  ipcMain.handle('packages:optional-list', () => listOptionalPackages())
  ipcMain.handle('packages:optional-set-enabled', (_e, packageId: string, enabled: boolean) =>
    setOptionalPackageEnabled(packageId, enabled === true)
  )
  ipcMain.handle('packages:capabilities', () => loadAllCapabilities())
  ipcMain.handle('packages:sync-skills', () => syncPackageSkills())
  ipcMain.handle('packages:repo-index', (_e, baseUrl: string) => fetchRepoIndex(baseUrl))
  // 本机灰度身份 + 分桶自检（第八十四阶段）：只读、零网络，不碰远端清单
  ipcMain.handle('packages:rollout-info', (_e, rolloutId?: string, percent?: number) =>
    localRolloutInfo(rolloutId, percent)
  )
  ipcMain.handle(
    'packages:repo-install',
    (
      _e,
      baseUrl: string,
      packageId: string,
      version?: string,
      opts?: { bypassRollout?: boolean }
    ) => installRemotePackage(baseUrl, packageId, version, opts)
  )
  ipcMain.handle('packages:run-data-query', (_e, packageId: string, queryId: string, argsJson?: string, url?: string) =>
    hostRunDataQuery(packageId, queryId, argsJson, url)
  )
  ipcMain.handle('packages:run-action', (_e, packageId: string, capability: string, payloadJson?: string, url?: string) =>
    hostRunAction(packageId, capability, payloadJson, url)
  )
  ipcMain.handle('packages:run-extract', (_e, packageId: string, pageId?: string, url?: string) =>
    hostRunExtract(packageId, pageId, url)
  )
  ipcMain.handle('packages:run-observe', (_e, packageId: string, pageId?: string, url?: string) =>
    hostRunObserve(packageId, pageId, url)
  )

  /* ----- C64：自动化脚本（界面：浏览脚本 → 填变量 → 运行 → 看结果） ----- */
  ipcMain.handle('automation:list', () => {
    const list = hostListAutomationScripts()
    return {
      scripts: list.scripts,
      issues: list.issues,
      localDir: paths.localAutomationScriptsDir(),
      bundledDir: paths.bundledAutomationScriptsDir()
    }
  })
  // 界面里点「运行」= 用户自己在界面发起的动作 ⇒ source='ui'（写操作直接执行，不弹确认卡）
  ipcMain.handle(
    'automation:run',
    async (_e, scriptId: string, variables: Record<string, string>) => {
      const res = await hostRunAutomationScript(String(scriptId ?? ''), variables ?? {}, undefined, 'ui')
      return {
        ok: res.ok === true,
        error: res.ok ? undefined : res.error,
        durationMs: res.durationMs ?? 0,
        result: res.ok ? (res.value as AutomationRunResultInfo) : undefined
      }
    }
  )
  // 把本地脚本目录在系统文件管理器里打开（用户往里放 .json 即新增脚本）
  ipcMain.handle('automation:reveal-local-dir', () => {
    const dir = paths.localAutomationScriptsDir()
    void shell.openPath(dir)
    return true
  })

  /* ----- C65：界面里新建 / 编辑脚本（校验 → 落盘到本地目录） ----- */
  ipcMain.handle('automation:validate', (_e, draft: unknown) => hostValidateAutomationDraft(draft))
  ipcMain.handle('automation:read', (_e, scriptId: string) =>
    hostReadAutomationScript(String(scriptId ?? ''))
  )
  ipcMain.handle('automation:save', (_e, draft: unknown, targetFile?: string) =>
    hostSaveAutomationScript(draft, targetFile)
  )
  // C67：删除本地脚本文件（只认本地目录里的 .json；内置脚本拒绝；删前界面二次确认）
  ipcMain.handle('automation:delete', (_e, file: string) =>
    hostDeleteAutomationScript(String(file ?? ''))
  )
  // C66：运行历史（读最近 50 条；传 scriptId 只看该脚本）
  ipcMain.handle('automation:runs', (_e, scriptId?: string) =>
    hostListAutomationRuns(typeof scriptId === 'string' ? scriptId : undefined)
  )
  // C68：运行历史删除 / 清空（只动本机 automation-runs.json；不进 MCP 工具面）
  ipcMain.handle('automation:runs-delete', (_e, id: string) =>
    hostDeleteAutomationRun(String(id ?? ''))
  )
  ipcMain.handle('automation:runs-clear', () => hostClearAutomationRuns())

  /* ----- E6a：电商工具箱 · 数据采集面板（内部 IPC，不进 MCP 工具面） ----- */
  ipcMain.handle('ecommerce:collector-meta', () => collectorMeta())
  ipcMain.handle('ecommerce:collector-list', () => listCollectJobs())
  ipcMain.handle('ecommerce:collector-read', (_e, jobId: string) => readCollectJob(String(jobId ?? '')))
  ipcMain.handle('ecommerce:collector-create', (_e, input) => createCollectJob(input))
  ipcMain.handle('ecommerce:collector-submit-page', (_e, jobId: string, input) =>
    submitCollectPage(String(jobId ?? ''), input)
  )
  ipcMain.handle('ecommerce:collector-plan-next', (_e, jobId: string) => planNextCollectJob(String(jobId ?? '')))
  ipcMain.handle('ecommerce:collector-run', (_e, jobId: string, url?: string, word?: string) =>
    runCollectFromPage(
      String(jobId ?? ''),
      { url, word },
      {
        runAction: (capability: string, payloadJson: string, targetUrl?: string) =>
          hostRunAction('taobao', capability, payloadJson, targetUrl)
      }
    )
  )
  ipcMain.handle('ecommerce:collector-stop', (_e, jobId: string, reason?: string) =>
    stopCollectJob(String(jobId ?? ''), typeof reason === 'string' ? reason : undefined)
  )
  ipcMain.handle('ecommerce:collector-clear', (_e, jobId: string) => clearCollectJob(String(jobId ?? '')))
  ipcMain.handle('ecommerce:collector-diagnose', (_e, jobId: string) => diagnoseCollectJob(String(jobId ?? '')))
  ipcMain.handle('ecommerce:collector-export', (_e, jobId: string, format?: string) =>
    exportCollectJob(String(jobId ?? ''), format)
  )
  ipcMain.handle('ecommerce:collector-derived-plan', (_e, input) => planDerivedCollect(input))
  ipcMain.handle('ecommerce:collector-derived-create', (_e, input) => createDerivedJob(input))

  /* ----- E6b：电商工具箱 · 词根/链接企划面板（内部 IPC，不进 MCP 工具面） ----- */
  ipcMain.handle('ecommerce:linkplan-meta', () => linkPlanMeta())
  ipcMain.handle('ecommerce:linkplan-list', () => linkPlanList())
  ipcMain.handle('ecommerce:linkplan-read', (_e, jobId: string) => linkPlanRead(String(jobId ?? '')))
  ipcMain.handle('ecommerce:linkplan-read-table', (_e, input) => linkPlanReadTable(input))
  ipcMain.handle('ecommerce:linkplan-create', (_e, input) => linkPlanCreate(input))
  ipcMain.handle('ecommerce:linkplan-estimate', (_e, jobId: string) => linkPlanEstimate(String(jobId ?? '')))
  ipcMain.handle('ecommerce:linkplan-confirm', (_e, jobId: string, confirmation: Record<string, unknown>) =>
    linkPlanConfirm(String(jobId ?? ''), confirmation)
  )
  ipcMain.handle('ecommerce:linkplan-start', (_e, jobId: string) => linkPlanStart(String(jobId ?? '')))
  ipcMain.handle('ecommerce:linkplan-run', (_e, jobId: string) => linkPlanRun(String(jobId ?? '')))
  ipcMain.handle('ecommerce:linkplan-pause', (_e, jobId: string) => linkPlanPause(String(jobId ?? '')))
  ipcMain.handle('ecommerce:linkplan-resume', (_e, jobId: string) => linkPlanResume(String(jobId ?? '')))
  ipcMain.handle('ecommerce:linkplan-terminate', (_e, jobId: string, reason?: string) =>
    linkPlanTerminate(String(jobId ?? ''), typeof reason === 'string' ? reason : undefined)
  )
  ipcMain.handle('ecommerce:linkplan-preview', (_e, jobId: string, page?: number) =>
    linkPlanPreview(String(jobId ?? ''), typeof page === 'number' ? page : undefined)
  )
  ipcMain.handle('ecommerce:linkplan-correct-category', (_e, jobId: string, category: string) =>
    linkPlanCorrectCategory(String(jobId ?? ''), String(category ?? ''))
  )
  ipcMain.handle('ecommerce:linkplan-page-action', (_e, jobId: string, action: string, pageId: string) =>
    linkPlanPageAction(String(jobId ?? ''), String(action ?? ''), String(pageId ?? ''))
  )
  ipcMain.handle('ecommerce:linkplan-confirm-keep', (_e, jobId: string) => linkPlanConfirmKeep(String(jobId ?? '')))
  ipcMain.handle('ecommerce:linkplan-export', (_e, jobId: string, format?: string) =>
    linkPlanExport(String(jobId ?? ''), format)
  )

  /* ----- E6c：电商工具箱 · 图像/详情工作台（内部 IPC，不进 MCP 工具面） ----- */
  ipcMain.handle('ecommerce:creative-meta', () => creativeMeta())
  ipcMain.handle('ecommerce:creative-list-jobs', () => creativeListJobs())
  ipcMain.handle('ecommerce:creative-create-visual', (_e, input) => creativeCreateVisual(input))
  ipcMain.handle('ecommerce:creative-shortlist', (_e, jobId: string) => creativeShortlist(String(jobId ?? '')))
  ipcMain.handle('ecommerce:creative-select-plan', (_e, jobId: string, planId: string) =>
    creativeSelectPlan(String(jobId ?? ''), String(planId ?? ''))
  )
  ipcMain.handle('ecommerce:creative-plan-shots', (_e, jobId: string, count: number) =>
    creativePlanShots(String(jobId ?? ''), Number(count) || 0)
  )
  ipcMain.handle('ecommerce:creative-run-visual', (_e, jobId: string) => creativeRunVisual(String(jobId ?? '')))
  ipcMain.handle('ecommerce:creative-pause-visual', (_e, jobId: string) => creativePauseVisual(String(jobId ?? '')))
  ipcMain.handle('ecommerce:creative-resume-visual', (_e, jobId: string) => creativeResumeVisual(String(jobId ?? '')))
  ipcMain.handle('ecommerce:creative-create-detail', (_e, input) => creativeCreateDetail(input))
  ipcMain.handle('ecommerce:creative-edit-detail', (_e, planId: string, action: string, payload) =>
    creativeEditDetail(String(planId ?? ''), String(action ?? ''), payload)
  )
  ipcMain.handle('ecommerce:creative-run-detail', (_e, planId: string) => creativeRunDetail(String(planId ?? '')))
  ipcMain.handle('ecommerce:creative-pause-detail', (_e, planId: string) =>
    creativePauseDetail(String(planId ?? ''))
  )
  ipcMain.handle('ecommerce:creative-resume-detail', (_e, planId: string) =>
    creativeResumeDetail(String(planId ?? ''))
  )
  ipcMain.handle('ecommerce:creative-long-preview', (_e, planId: string) =>
    creativeLongPreview(String(planId ?? ''))
  )
  ipcMain.handle('ecommerce:creative-fact-draft', (_e, input) => creativeFactDraft(input))
  ipcMain.handle('ecommerce:creative-fact-identify', (_e, draftId: string, input) =>
    creativeFactIdentify(String(draftId ?? ''), input)
  )
  ipcMain.handle('ecommerce:creative-fact-request-approval', (_e, draftId: string) =>
    creativeFactRequestApproval(String(draftId ?? ''))
  )
  ipcMain.handle('ecommerce:creative-fact-approve', (_e, draftId: string, payload) =>
    creativeFactApprove(String(draftId ?? ''), payload)
  )
  ipcMain.handle('ecommerce:creative-fact-reject', (_e, draftId: string, payload) =>
    creativeFactReject(String(draftId ?? ''), payload)
  )
  ipcMain.handle('ecommerce:creative-fact-replay', () => creativeFactReplay())
  ipcMain.handle('ecommerce:creative-quality-check', (_e, text: string) => creativeQualityCheck(String(text ?? '')))
  ipcMain.handle('ecommerce:creative-list-archives', () => creativeListArchives())
  ipcMain.handle('ecommerce:creative-ocr-reference', (_e, input) => creativeOcrReference(input))

  /* ----- E6d：电商工具箱 · 视频工坊 + 知识库（内部 IPC，不进 MCP 工具面） ----- */
  ipcMain.handle('ecommerce:videokb-meta', () => videokbMeta())
  ipcMain.handle('ecommerce:videokb-validate-params', (_e, params) => videokbValidateParams(params))
  ipcMain.handle('ecommerce:videokb-create-task', (_e, input) => videokbCreateTask(input))
  ipcMain.handle('ecommerce:videokb-list-tasks', () => videokbListTasks())
  ipcMain.handle('ecommerce:videokb-read-task', (_e, taskId: string) => videokbReadTask(String(taskId ?? '')))
  ipcMain.handle('ecommerce:videokb-transition-task', (_e, taskId: string, to: string) =>
    videokbTransitionTask(String(taskId ?? ''), String(to ?? ''))
  )
  ipcMain.handle('ecommerce:videokb-generate-storyboard', (_e, taskId: string) =>
    videokbGenerateStoryboard(String(taskId ?? ''))
  )
  ipcMain.handle('ecommerce:videokb-validate-storyboard', (_e, taskId: string, storyboard) =>
    videokbValidateStoryboard(String(taskId ?? ''), storyboard)
  )
  ipcMain.handle('ecommerce:videokb-save-storyboard', (_e, taskId: string, storyboard) =>
    videokbSaveStoryboard(String(taskId ?? ''), storyboard)
  )
  ipcMain.handle('ecommerce:videokb-scan-compliance', (_e, text: string) => videokbScanCompliance(String(text ?? '')))
  ipcMain.handle('ecommerce:videokb-list-assets', () => videokbListAssets())
  ipcMain.handle('ecommerce:videokb-add-asset', (_e, input) => videokbAddAsset(input))
  ipcMain.handle('ecommerce:videokb-remove-asset', (_e, assetId: string) => videokbRemoveAsset(String(assetId ?? '')))
  ipcMain.handle('ecommerce:videokb-provider-status', () => videokbProviderStatus())
  ipcMain.handle('ecommerce:videokb-kb-draft', (_e, answers) => videokbKbDraft(answers))
  ipcMain.handle('ecommerce:videokb-kb-validate', (_e, kb) => videokbKbValidate(kb))
  ipcMain.handle('ecommerce:videokb-kb-import-sources', (_e, input) => videokbKbImportSources(input))
  ipcMain.handle('ecommerce:videokb-kb-load', () => videokbKbLoad())
  ipcMain.handle('ecommerce:videokb-kb-save', (_e, kb) => videokbKbSave(kb))
  ipcMain.handle('ecommerce:videokb-kb-inject', (_e, input) => videokbKbInject(input))
  ipcMain.handle('ecommerce:videokb-kb-set-scopes', (_e, input) => videokbKbSetScopes(input))
  ipcMain.handle('ecommerce:videokb-obsidian-check', (_e, url?: string) => videokbObsidianCheck(url))
  ipcMain.handle('ecommerce:videokb-list-archives', () => videokbListArchives())

  /* ----- E6e：电商工具箱 · 搜推发布/清理 + 支持诊断（内部 IPC，不进 MCP 工具面） ----- */
  ipcMain.handle('ecommerce:searchpush-meta', () => searchpushMeta())
  ipcMain.handle('ecommerce:searchpush-load', () => searchpushLoad())
  ipcMain.handle('ecommerce:searchpush-switch-shop', (_e, shopRef: string) => searchpushSwitchShop(String(shopRef ?? '')))
  ipcMain.handle('ecommerce:searchpush-save-batch', (_e, input) => searchpushSaveBatch(input))
  ipcMain.handle('ecommerce:searchpush-batch-plan', (_e, batchId: string) => searchpushBatchPlan(String(batchId ?? '')))
  ipcMain.handle('ecommerce:searchpush-batch-control', (_e, batchId: string, action: string) =>
    searchpushBatchControl(String(batchId ?? ''), String(action ?? ''))
  )
  ipcMain.handle('ecommerce:searchpush-remove-batch', (_e, batchId: string) =>
    searchpushRemoveBatch(String(batchId ?? ''))
  )
  ipcMain.handle('ecommerce:searchpush-resolve-review', (_e, input) => searchpushResolveReview(input))
  ipcMain.handle('ecommerce:searchpush-oldgroup-action', (_e, input) => searchpushOldGroupAction(input))
  ipcMain.handle('ecommerce:searchpush-prune-scan', (_e, input) => searchpushPruneScan(input))
  ipcMain.handle('ecommerce:searchpush-prune-confirm', (_e, input) => searchpushPruneConfirm(input))
  ipcMain.handle('ecommerce:searchpush-prune-delete', (_e, input) => searchpushPruneDelete(input))
  ipcMain.handle('ecommerce:searchpush-prune-readback', (_e, input) => searchpushPruneReadback(input))
  ipcMain.handle('ecommerce:searchpush-diagnose', (_e, input) => searchpushDiagnose(input))
  ipcMain.handle('ecommerce:searchpush-export-logs', () => searchpushExportLogs())
  ipcMain.handle('ecommerce:searchpush-clear-history', () => searchpushClearHistory())
  ipcMain.handle('ecommerce:searchpush-issue-ticket', (_e, input) => searchpushIssueTicket(input))

  /* ----- E9：经营报告工作台（纯本地计算，读用户本机导出文件；不联网、不调模型） ----- */
  ipcMain.handle('ecommerce:reports-meta', () => reportsMeta())
  ipcMain.handle('ecommerce:reports-list', () => reportsList())
  ipcMain.handle('ecommerce:reports-read', (_e, reportId: string) => reportsRead(String(reportId ?? '')))
  ipcMain.handle('ecommerce:reports-read-table', (_e, input) => reportsReadTable(input))
  ipcMain.handle('ecommerce:reports-preview-mapping', (_e, input) => reportsPreviewMapping(input))
  ipcMain.handle('ecommerce:reports-generate', (_e, input) => reportsGenerate(input))
  ipcMain.handle('ecommerce:reports-remap', (_e, reportId: string, input) => reportsRemap(String(reportId ?? ''), input))
  ipcMain.handle('ecommerce:reports-check', (_e, reportId: string) => reportsCheck(String(reportId ?? '')))
  ipcMain.handle('ecommerce:reports-export', (_e, reportId: string, format?: string) =>
    reportsExport(String(reportId ?? ''), format === undefined ? undefined : String(format))
  )

  /* ----- E10：电商联动工作流（采集 → 链接企划 → 发布队列；三道人工确认门，未确认不写） ----- */
  ipcMain.handle('ecommerce:workflow-meta', () => workflowMeta())
  ipcMain.handle('ecommerce:workflow-list', () => workflowList())
  ipcMain.handle('ecommerce:workflow-read', (_e, id: string) => workflowRead(String(id ?? '')))
  ipcMain.handle('ecommerce:workflow-replay', (_e, id: string) => workflowReplay(String(id ?? '')))
  ipcMain.handle('ecommerce:workflow-create', (_e, input) => workflowCreate(input))
  ipcMain.handle('ecommerce:workflow-run', (_e, id: string) => workflowRun(String(id ?? '')))
  ipcMain.handle('ecommerce:workflow-advance', (_e, id: string) => workflowAdvance(String(id ?? '')))
  ipcMain.handle('ecommerce:workflow-pause', (_e, id: string) => workflowPause(String(id ?? '')))
  ipcMain.handle('ecommerce:workflow-resume', (_e, id: string) => workflowResume(String(id ?? '')))
  ipcMain.handle('ecommerce:workflow-terminate', (_e, id: string, reason?: string) =>
    workflowTerminate(String(id ?? ''), reason === undefined ? undefined : String(reason))
  )
  ipcMain.handle('ecommerce:workflow-confirm', (_e, id: string, kind: string, confirmation) =>
    workflowConfirm(String(id ?? ''), String(kind ?? ''), confirmation)
  )

  ipcMain.handle('host:open', (_e, url: string) => hostOpen(url))
  ipcMain.handle('host:read-dom', (_e, url: string) => hostReadDom(url))
  ipcMain.handle('host:set-viewport', (_e, bounds: HostViewportBounds | null, target?: string) =>
    hostSetViewport(bounds, target)
  )
  ipcMain.handle('host:status', () => hostStatus())
  // 标签页（第九十五阶段：工作台）
  ipcMain.handle('host:tabs', () => hostTabs())
  ipcMain.handle('host:tab-open', (_e, url: string, opts?: { typed?: boolean }) =>
    hostOpenTab(url, opts)
  )
  // 地址栏联想（第一百零八阶段）：只查本地历史存储，零网络
  ipcMain.handle('host:history-suggest', (_e, query: string, limit?: number) =>
    hostHistorySuggest(query, limit)
  )
  // 历史记录页（第一百二十一阶段 · 对齐达笔 browser-history）
  ipcMain.handle('host:history-list', (_e, query?: string) => hostHistoryList(query))
  ipcMain.handle('host:history-remove', (_e, urls?: string[]) => hostHistoryRemove(urls))
  // 下载内容页（第一百二十二阶段 · 对齐达笔 browser-downloads；事件通道 host:download-event 由 browser-host 直接 send）
  ipcMain.handle('host:downloads-list', (_e, query?: string) => hostDownloadsList(query))
  ipcMain.handle('host:downloads-remove', (_e, ids?: number[]) => hostDownloadsRemove(ids))
  ipcMain.handle('host:downloads-open', (_e, id?: number) => hostDownloadsOpen(id))
  ipcMain.handle('host:downloads-reveal', (_e, id?: number) => hostDownloadsReveal(id))
  // 删除浏览数据（第一百一十八阶段 · 对齐达笔 clear-data 弹窗）
  ipcMain.handle('host:clear-data', (_e, req: unknown) => hostClearData(req))
  // 删除浏览数据 · 偏好（第一百一十九阶段 · 对齐达笔 browser-clear-data-prefs.json）
  ipcMain.handle('host:clear-data-prefs', () => hostClearDataPrefs())
  // 账号（第九十六阶段：多账号同时保活 + 页面内容喂 Agents）
  ipcMain.handle('host:accounts', () => hostAccounts())
  ipcMain.handle('host:account-tab-open', (_e, profileId: string, url: string) =>
    hostOpenAccountTab(String(profileId ?? ''), String(url ?? ''))
  )
  ipcMain.handle('host:content-extract', () => hostExtractContent())
  // 第九十八阶段：达笔式 saveMarkdown（当前页 → .md 落文件库）
  ipcMain.handle('host:save-markdown', async () => {
    const res = await hostSavePageMarkdown()
    // 文件库变了 → 通知渲染侧重拉清单（谁触发的保存都算，不只界面按钮那条路）
    broadcastToHostWindows('files:changed')
    return res
  })
  ipcMain.handle('host:tab-close', (_e, tabId: number) => hostCloseTab(tabId))
  ipcMain.handle('host:tab-switch', (_e, tabId: number) => hostSwitchTab(tabId))
  // 第一百四十八阶段：标签拖拽排序（对齐达笔 gs()/sT()/Us()）
  ipcMain.handle('host:tabs-reorder', (_e, order: number[]) => hostReorderTabs(order))
  // 标签页右键菜单（第一百二十阶段 · 对齐达笔 browser-ctx-menu）
  ipcMain.handle('host:tab-reload', (_e, tabId: number) => hostReloadTab(tabId))
  ipcMain.handle('host:tab-pinned', (_e, tabId: number, pinned: boolean) =>
    hostSetTabPinned(tabId, pinned === true)
  )
  ipcMain.handle('host:tab-muted', (_e, tabId: number, muted: boolean) =>
    hostSetTabMuted(tabId, muted === true)
  )
  ipcMain.handle('host:navigate', (_e, url: string, typed?: boolean) => hostNavigate(url, typed))
  ipcMain.handle('host:go-back', () => hostGoBack())
  ipcMain.handle('host:go-forward', () => hostGoForward())
  ipcMain.handle('host:reload', () => hostReload())
  ipcMain.handle('host:stop', () => hostStop())
  // 页内查找（第一百一十二阶段）：只作用在活动页，零网络
  ipcMain.handle(
    'host:find-in-page',
    (_e, text: string, opts?: { forward?: boolean; restart?: boolean }) =>
      hostFindInPage(String(text ?? ''), opts)
  )
  ipcMain.handle('host:find-stop', () => hostStopFindInPage())
  // 证书警告页（第一百五十三阶段 · C8）：两条 fire-and-forget，主进程校验来源
  ipcMain.on('browser-cert:proceed', (e) => browserCertProceed(e.sender))
  ipcMain.on('browser-cert:goBack', (e) => browserCertGoBack(e.sender))
  ipcMain.handle('host:bridge-status', () => {
    const ep = hostBridgeStatus()
    return ep ? { ready: true, port: ep.port, pid: ep.pid, startedAt: ep.startedAt } : { ready: false }
  })
  ipcMain.handle('host:write-guard-mode', () => writeGuardMode())
  ipcMain.handle('host:write-guard-mode-set', (_e, mode: WriteGuardMode) => {
    writeSettings({ hostWriteGuard: mode })
    return writeGuardMode()
  })
  ipcMain.handle('host:write-approvals', () => listPendingApprovals())
  ipcMain.handle('host:write-approval-status', (_e, id: string) => approvalStatus(id))
  ipcMain.handle(
    'host:write-approval-respond',
    (_e, id: string, approved: boolean, scope?: ApprovalScope, legacyTrust?: boolean) =>
      resolveWriteApproval(id, approved, scope ?? 'once', legacyTrust === true)
  )
  ipcMain.handle('host:write-guard-allowlist', () => listGuardRules())
  ipcMain.handle('host:write-guard-allowlist-remove', (_e, rule: AllowRule) => removeGuardRule(rule))
  // 信任规则分组（本次会话 / 永久）+ 只清本次会话
  ipcMain.handle('host:write-guard-rule-groups', () => hostGuardRuleGroups())
  ipcMain.handle('host:write-guard-clear-session', () => hostClearSessionGuardRules())
  // 按「站点 + 可选路径」移除信任规则（不给 path = 清掉该站点全部规则）
  ipcMain.handle('host:write-guard-remove', (_e, host: string, path?: string, scope?: string) =>
    hostRemoveGuardRules(
      String(host ?? ''),
      typeof path === 'string' ? path : undefined,
      scope === 'session' || scope === 'persistent' ? scope : 'all'
    )
  )
  // 导出后把文件交给用户：在系统文件管理器里定位
  ipcMain.handle('host:show-in-folder', (_e, file: string) => {
    if (typeof file !== 'string' || !file.trim()) return false
    shell.showItemInFolder(file)
    return true
  })

  // 宿主增量事件（poll 订阅式持续刷新）
  ipcMain.handle('host:host-events', (_e, sinceSeq?: number) => listHostEvents(Number(sinceSeq ?? 0)))
  ipcMain.handle('host:host-event-next', (_e, sinceSeq?: number, timeoutMs?: number) =>
    hostNextEvent(Number(sinceSeq ?? 0), Math.min(Number(timeoutMs ?? 30000), 55_000))
  )
  ipcMain.handle('host:watch-start', (_e, packageId: string, pageId?: string) =>
    hostStartWatch(packageId, pageId)
  )
  ipcMain.handle('host:watch-stop', (_e, watchId: string) => hostStopWatch(watchId))
  ipcMain.handle('host:watch-list', () => hostListWatches())
  ipcMain.handle('host:host-event-replay', (_e, filter?: Record<string, unknown>) =>
    hostReplayEvents({
      sinceSeq: filter?.sinceSeq === undefined ? undefined : Number(filter.sinceSeq),
      untilSeq: filter?.untilSeq === undefined ? undefined : Number(filter.untilSeq),
      sinceAt: typeof filter?.sinceAt === 'string' ? filter.sinceAt : undefined,
      untilAt: typeof filter?.untilAt === 'string' ? filter.untilAt : undefined,
      packageId: typeof filter?.packageId === 'string' ? filter.packageId : undefined,
      pageId: typeof filter?.pageId === 'string' ? filter.pageId : undefined,
      kind:
        typeof filter?.kind === 'string'
          ? (filter.kind as 'observe' | 'approval' | 'page')
          : undefined,
      kinds: parseEventKinds(filter?.kinds),
      limit: filter?.limit === undefined ? undefined : Number(filter.limit)
    })
  )
  ipcMain.handle('host:host-event-log-info', () => hostEventLogInfo())
  ipcMain.handle('host:host-event-summary', (_e, filter?: Record<string, unknown>, bucket?: string) =>
    hostEventSummary(
      {
        sinceSeq: filter?.sinceSeq === undefined ? undefined : Number(filter.sinceSeq),
        untilSeq: filter?.untilSeq === undefined ? undefined : Number(filter.untilSeq),
        sinceAt: typeof filter?.sinceAt === 'string' ? filter.sinceAt : undefined,
        untilAt: typeof filter?.untilAt === 'string' ? filter.untilAt : undefined,
        packageId: typeof filter?.packageId === 'string' ? filter.packageId : undefined,
        pageId: typeof filter?.pageId === 'string' ? filter.pageId : undefined,
        kind:
          typeof filter?.kind === 'string'
            ? (filter.kind as 'observe' | 'approval' | 'page')
            : undefined,
        kinds: parseEventKinds(filter?.kinds)
      },
      { bucket: bucket === 'hour' ? 'hour' : 'day' }
    )
  )
  ipcMain.handle(
    'host:host-event-export',
    (_e, filter?: Record<string, unknown>, options?: { format?: string; splitByKind?: boolean }) =>
      hostExportEvents(
        {
          sinceSeq: filter?.sinceSeq === undefined ? undefined : Number(filter.sinceSeq),
          untilSeq: filter?.untilSeq === undefined ? undefined : Number(filter.untilSeq),
          sinceAt: typeof filter?.sinceAt === 'string' ? filter.sinceAt : undefined,
          untilAt: typeof filter?.untilAt === 'string' ? filter.untilAt : undefined,
          packageId: typeof filter?.packageId === 'string' ? filter.packageId : undefined,
          pageId: typeof filter?.pageId === 'string' ? filter.pageId : undefined,
          kind:
            typeof filter?.kind === 'string'
              ? (filter.kind as 'observe' | 'approval' | 'page')
              : undefined,
          kinds: parseEventKinds(filter?.kinds)
        },
        {
          format: options?.format === 'csv' ? 'csv' : 'jsonl',
          splitByKind: options?.splitByKind === true
        }
      )
  )
  // 导出物清单 + 逐个删除（程序不自动删；只有用户点「删除」才走这条）
  ipcMain.handle('host:event-exports', () => hostEventExports().files)
  ipcMain.handle('host:event-export-remove', (_e, name: string) =>
    hostRemoveEventExport(String(name ?? ''))
  )
  // 店铺登录态 profile（第十五阶段）：一个 profile = 一个独立 partition
  ipcMain.handle('host:profiles', () => hostProfiles())
  ipcMain.handle('host:profile-create', (_e, name: string) => hostCreateProfile(String(name ?? '')))
  ipcMain.handle('host:profile-use', (_e, id: string) => hostUseProfile(String(id ?? '')))
  ipcMain.handle('host:profile-remove', (_e, id: string) => hostRemoveProfile(String(id ?? '')))

  ipcMain.handle('skills:list', () => listSkills())
  ipcMain.handle('skills:read', (_e, name: string) => readSkill(name))
  ipcMain.handle('skills:save', (_e, name: string, content: string) => saveSkill(name, content))
  ipcMain.handle('skills:delete', (_e, name: string) => deleteSkill(name))
  ipcMain.handle('skills:set-enabled', (_e, name: string, enabled: boolean) =>
    setSkillEnabled(name, enabled)
  )

  ipcMain.handle('files:list', () => listFiles())
  ipcMain.handle('files:library-dir', () => libraryDir())
  ipcMain.handle('files:read', (_e, filePath: string) => readFile(filePath))
  ipcMain.handle('files:rename', (_e, filePath: string, newBase: string) =>
    renameLibraryFile(filePath, newBase)
  )
  ipcMain.handle('files:duplicate', (_e, filePath: string) => duplicateLibraryFile(filePath))
  ipcMain.handle('files:delete', async (_e, filePath: string) => {
    const target = resolveLibraryFile(filePath)
    await shell.trashItem(target)
    return listFiles()
  })
  ipcMain.handle('files:reveal', (_e, filePath: string) => {
    const target = resolveLibraryFile(filePath)
    shell.showItemInFolder(target)
  })
  ipcMain.handle('files:preview', (_e, filePath: string) => previewDocument({ path: filePath }))
  ipcMain.handle('files:preview-image', (_e, filePath: string, page?: number, scale?: number) =>
    renderDocumentPage({ path: filePath, page, scale })
  )
  ipcMain.handle('files:preview-thumbs', (_e, filePath: string, pages?: number[], width?: number) =>
    renderDocumentThumbs({ path: filePath, pages, width })
  )

  ipcMain.handle('chat:send', (_e, text: string, sessionId?: string) => chatSend(text, sessionId))
  ipcMain.handle('chat:history', (_e, sessionId?: string) => chatHistory(sessionId))

  ipcMain.handle('settings:get', () => readSettings())
  ipcMain.handle('settings:set', (_e, patch: Record<string, unknown>) => {
    const next = writeSettings(patch)
    // 主题改了 → 原生窗口底色与标题栏覆盖色跟着换（渲染侧 CSS 由 data-theme 切换）
    if (patch && Object.prototype.hasOwnProperty.call(patch, 'uiTheme')) {
      applyTheme(mainWindow, String(next.uiTheme) === 'light' ? 'light' : 'dark')
    }
    // 分组态改了 → 两个窗口的分组视图都要跟着变（裁定 8：分组参与同步）
    if (patch && Object.prototype.hasOwnProperty.call(patch, 'browserTabGroups')) {
      broadcastToHostWindows('browser:panel-snapshot', hostPanelSnapshot())
    }
    return next
  })

  /* ------------------------------------------------------------------
   * C9 · 浏览器面板命令（扁平通道 `browser:cmd:*`，本链只新增 3 条 —— 裁定 13）
   * ------------------------------------------------------------------ */
  ipcMain.handle('browser:cmd:detach', () => detachPanel())
  ipcMain.handle('browser:cmd:merge', () => mergePanel())
  ipcMain.handle('browser:cmd:toggle-always-on-top', () => toggleAlwaysOnTop())

  /* ------------------------------------------------------------------
   * C12 · 分离窗窗口控件（红绿灯组；内部 IPC，不进 MCP 工具集 ⇒ MCP 恒 27）
   *
   * 口径：命令一律作用于**发起调用的那个窗口**（event.sender → BrowserWindow），
   * 不看 detachedWindow 全局态 ⇒ 主窗与分离窗互不误伤。
   * `close` 复用分离窗既有的 merge 语义（win.on('close') → mergePanel）：
   * 关窗 = 合并回主窗口，**不销毁标签页、不清会话**。
   * ------------------------------------------------------------------ */
  ipcMain.handle('browser:cmd:window-minimize', (e) => {
    BrowserWindow.fromWebContents(e.sender)?.minimize()
  })
  ipcMain.handle('browser:cmd:window-toggle-maximize', (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    if (!win) return
    if (win.isMaximized()) win.unmaximize()
    else win.maximize()
  })
  ipcMain.handle('browser:cmd:window-toggle-fullscreen', (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    if (!win) return
    win.setFullScreen(!win.isFullScreen())
  })
  ipcMain.handle('browser:cmd:window-close', (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    if (!win) return
    // 分离窗走它自己的 close 拦截（mergePanel）；主窗走系统 close 流程
    win.close()
  })
  // C11：渲染侧上报运行时分组态（纯内存、不落盘）→ 存缓存后补一次快照广播
  ipcMain.handle(
    'browser:cmd:sync-groups',
    (_e, payload: { groups?: BrowserPanelGroupInfo[]; tabGroupOf?: Record<number, string> }) => {
      if (payload && Array.isArray(payload.groups) && payload.tabGroupOf) {
        setRuntimeGroupCache(payload.groups, payload.tabGroupOf)
        broadcastToHostWindows('browser:panel-snapshot', hostPanelSnapshot())
      }
    }
  )

  // 画布视图（第八十八阶段）：普通 IPC，不动 MCP 工具数
  registerCanvasIpc()
}

app.whenReady().then(() => {
  ensureDirs()
  initHostEventLog()
  // E7：安装搜推写护栏门（票据消费 + 主机白名单 + 写审批 + host 事件）
  installSearchpushWriteGate()
  registerIpc()
  // 第一百五十三阶段 · C8：证书错误总闸 —— 默认 fail-closed，只有宿主标签页 + 已放行 host 才允许
  app.on('certificate-error', (event, wc, certUrl, _error, _certificate, callback) => {
    if (hostCertError(wc, certUrl)) {
      event.preventDefault()
      callback(true)
      return
    }
    callback(false)
  })
  createWindow()
  // 第八十五阶段：按设置决定是否在启动时自动拉起内核（缺省关 = 保持原有行为）
  autoStartGatewayOnBoot()
  // 宿主桥（loopback HTTP）+ openclaw MCP 服务注册：
  // 让 agent 能通过 MCP 工具真正调用内嵌浏览器宿主（能力 id → 宿主调用）。
  startHostBridge()
  const mcp = ensureMcpServer()
  if (!mcp.registered) {
    process.stderr.write(`[ecclaw] MCP 服务注册失败：${mcp.error ?? '未知原因'}\n`)
  } else {
    process.stdout.write(`[ecclaw] MCP 服务已注册：${mcp.serverName}（${mcp.scriptPath}）\n`)
  }
  // 内置画布 Agent 能力（第九十一阶段）：随包分发技能 + 命令行入口，**不注册 MCP 服务器**。
  // 用户在画布视图用开关显式启用；关着时 host-bridge 的画布分支一律拒。
  const canvasSkill = installCanvasSkill()
  if (!canvasSkill.installed) {
    process.stderr.write(`[ecclaw] 内置画布能力安装失败：${canvasSkill.error ?? '未知原因'}\n`)
  } else {
    process.stdout.write(`[ecclaw] 内置画布能力已就绪：${canvasSkill.skillPath}\n`)
  }
  // E2：电商工具箱内置技能 —— 把 resources/skills/ecommerce-* 渲染到托管技能目录，供 listSkills() 发现。
  // 仍不注册 MCP 服务器、不动宿主 MCP 工具面。
  const builtinSkills = installBuiltinSkills()
  if (!builtinSkills.installed) {
    process.stderr.write(`[ecclaw] 内置技能安装失败：${builtinSkills.error ?? '未知原因'}\n`)
  } else {
    process.stdout.write(
      `[ecclaw] 内置技能已就绪：${builtinSkills.skills.map((s) => s.name).join(', ')}\n`
    )
  }
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// 第八十五阶段：应用退出时回收内核。
// 自动拉起后若不回收，反复开关应用会堆 openclaw 进程并占住 43117 端口，
// 下次启动的新内核因端口占用起不来（表现为「未在 120s 内监听端口」）。
app.on('before-quit', () => {
  // C10 · R2 防御行：任何绕过主窗 close 的退出路径（如 app.quit 直调）也把分离窗收掉
  destroyDetachedOnMainClose()
  void stopGateway()
})

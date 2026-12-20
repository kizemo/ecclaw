import { BrowserWindow, WebContentsView, ipcMain, session } from 'electron'
import * as fs from 'node:fs'
import * as path from 'node:path'
import { requestWriteApproval, runWithWriteApproval, type WriteSource } from './write-guard'
import { pushHostEvent } from './host-events'
import { buildExtractPayload, type MdNode } from './browser-markdown'
import { PAGE_TREE_SCRIPT, PAGE_TEXT_SCRIPT } from './browser-page-tree'
import { loadHostSession, saveHostSession, type HostSessionTab } from './host-session'
import { recordVisit } from './host-history'
import { readSettings } from './openclaw-config'
import {
  captureCardsToCanvas,
  isTaobaoSearchPageUrl,
  normalizeCards,
  type ImageAssistantCaptureResult
} from './browser-image-assistant'
import {
  isCommercePenaltyEligible,
  judgeCommercePenalty,
  type CommercePenaltyStatus
} from './browser-commerce-penalty'
import {
  CertExceptionStore,
  certWarningHostOf,
  certWarningUrl,
  decideCertError,
  isCertErrorDescription,
  isCertWarningUrl
} from './cert-exceptions'
import {
  beginDownload,
  downloadRoot,
  finishDownload,
  snapshotDownload,
  uniquePath,
  updateDownloadProgress
} from './host-downloads'
import type {
  BrowserPanelGroupEntry,
  BrowserPanelGroupInfo,
  BrowserPanelMode,
  BrowserPanelSnapshot,
  HostContentExtract,
  HostDownloadEvent,
  HostFindCommand,
  HostFindResult
} from '../shared/types'

/**
 * 内嵌浏览器宿主（ecclaw 最小宿主原型）。
 *
 * 依据：docs/dabi-宿主契约-context字段清单-2026-11-02.md
 * 平台包从不直接接触 webContents —— 与页面之间唯一的桥是 `context.eval(source)`，
 * 返回值必须是**结构化值**（taobao 包里写的是 `const state = await context.eval(JS)`
 * 然后直接访问 `state.url` / `state.data`）。
 *
 * 页面用 Electron 的 WebContentsView 承载，挂在主窗口 contentView 下；
 * 渲染进程把「占位盒」的 getBoundingClientRect 传过来，宿主据此摆位（可见内嵌浏览器）。
 * 安全：sandbox + contextIsolation + nodeIntegration=false，页面拿不到 Node 能力。
 */

export interface HostPageInfo {
  /** 宿主分配的标签页 id（对齐 dabi 的 context.tabId） */
  tabId: number
  url: string
  title: string
}

/**
 * 宿主标签页信息（第九十五阶段：工作台标签条 + 工具条状态）。
 *
 * 一个标签页 = 一个 WebContentsView；工作台（达笔「桌面」同款）按这个列表画标签条，
 * 并用 canGoBack / canGoForward 决定后退/前进按钮是否可点。
 */
export interface HostTabInfo {
  /** 标签页 id（宿主分配，递增） */
  tabId: number
  /** 当前地址 */
  url: string
  /** 页面标题 */
  title: string
  /** 是否是当前活动页 */
  active: boolean
  /** 能否后退 */
  canGoBack: boolean
  /** 能否前进 */
  canGoForward: boolean
  /** 是否正在加载 */
  loading: boolean
  /** 该标签页绑定的登录态分区（= 账号；第九十六阶段：多账号同时在线） */
  partition: string
  /** 是否被「固定」（第一百二十阶段 · 对齐达笔 setPinned） */
  pinned: boolean
  /** 是否被「静音」（第一百二十阶段 · 对齐达笔 setMuted） */
  muted: boolean
}

/** 宿主内部的一个标签页 */
interface HostTab {
  id: number
  view: WebContentsView
  /** 该页绑定的登录态分区（第九十六阶段：一个标签页 = 一个账号的登录态） */
  partition: string
  /**
   * 最近一次导航的发起方（第一百零八阶段：访问历史打分要区分 user/agent ——
   * 达笔对「只有 agent 访问过」的历史候选打 −3000，agent 浏览不该污染人的联想）。
   * `restore` = 启动恢复会话时建的页（第一百零五阶段），恢复不算「新访问」。
   */
  navSource: 'user' | 'agent' | 'restore'
  /** 下一次导航是否是用户在地址栏键入并提交（达笔 transition==="typed"） */
  navTyped: boolean
  /**
   * 这一页**打算去**的地址（最近一次 loadURL 的目标 / 最近一次实际导航的地址）。
   *
   * 会话落盘时用它兜底：新开的页在导航提交前 `wc.getURL()` 可能还是 `about:blank`，
   * 若这时实例被关（落盘去抖 400ms 窗口内），该页会被会话的 http 白名单丢掉
   * ⇒ 重启后标签消失（探针 `C:/Temp/ecclaw-verify/c9-p144-repro2.cjs` 复现：
   * 杀实例紧跟 openTab 时，host-session.json 只剩前一个标签）。
   */
  intendedUrl: string
  /**
   * 是否被「固定」（第一百二十阶段 · 对齐达笔 `setPinned`）。
   * 达笔口径：**固定只是打标记，不改标签顺序**；且固定与分组互斥（固定会清掉分组）。
   * ecclaw 无分组 → 只保留标记语义。
   */
  pinned: boolean
  /**
   * 是否被「静音」（第一百二十阶段 · 对齐达笔 `setMuted`）。
   * 达笔口径：静音状态存在标签页对象里，换页后重新 `setAudioMuted(true)` → 跨导航有效。
   */
  muted: boolean
}

export interface HostEvalOptions {
  timeoutMs?: number
}

/** 宿主页面在主窗口里的可视区域（渲染进程测得，主进程据此摆放 WebContentsView） */
export interface HostViewportBounds {
  x: number
  y: number
  width: number
  height: number
}

/**
 * 宿主页面的持久化 partition（第十阶段）。
 *
 * 为什么要有：真实站点（淘宝/抖音小店…）的观察与提取往往要登录态才有意义。
 * 用默认 session 的话 cookie 跟宿主自己的渲染进程混在一起，而且
 * 「Electron 退出 → 重启」之间的登录态保留行为不可控。
 * 独立 partition 后，cookie / localStorage 落在
 * `<userData>/Partitions/ecclaw-host/`，重启后仍在 —— 用户登录一次，
 * agent 之后就能在登录态下继续读页面。
 *
 * `persist:` 前缀是 Electron 的约定：不加前缀的 partition 是内存态，退出即丢。
 */
export const HOST_PARTITION = 'persist:ecclaw-host'

/* ------------------------------------------------------------------
 * C9 · 宿主窗口注册表（主窗 + 分离窗）
 *
 * 跨窗同步的唯一机制：**主进程单点广播**（裁定 7）。
 * 不引入 BroadcastChannel、不新增状态层 —— 标签页 / 活动页 / 分组 / 模式
 * 全部留在主进程单例（BrowserHost）里，两个窗口都是它的「视图」。
 * ------------------------------------------------------------------ */

/** 主窗口键（宿主窗口注册表的主键；也是 host:set-viewport 的缺省目标） */
export const MAIN_WINDOW_KEY = 'main'

/** 宿主窗口注册表：窗口键 → 窗口（主窗 + 分离窗） */
const hostWindows = new Map<string, BrowserWindow>()

/** 登记一个宿主窗口（主窗 / 分离窗） */
export function registerHostWindow(key: string, win: BrowserWindow): void {
  hostWindows.set(key, win)
}

/** 注销一个宿主窗口（窗口关闭时调用） */
export function unregisterHostWindow(key: string): void {
  hostWindows.delete(key)
}

/** 当前所有宿主窗口的键 */
export function hostWindowKeys(): string[] {
  return [...hostWindows.keys()]
}

/**
 * 主进程单点广播：把一条 main→renderer 推送发给**所有**宿主窗口。
 * 分离窗不存在时只有一个目标 ⇒ 与旧的「只发单窗」行为完全一致。
 */
export function broadcastToHostWindows(channel: string, payload?: unknown): void {
  for (const win of hostWindows.values()) {
    try {
      if (win.isDestroyed()) continue
      win.webContents.send(channel, payload)
    } catch {
      /* 窗口没了就不推了 */
    }
  }
}

/** 分组色白名单（与渲染侧 src/lib/tab-groups.ts 的 GROUP_COLORS 同款；主进程不 import src） */
const PANEL_GROUP_COLORS = new Set([
  'grey',
  'blue',
  'red',
  'green',
  'yellow',
  'pink',
  'purple',
  'cyan',
  'orange'
])

/**
 * 只读解析渲染侧落盘的分组态（settings 顶层扁平键 `browserTabGroups`）。
 *
 * 权威存储口径在渲染侧 `src/lib/tab-groups.ts`；主进程只做**只读解析**，
 * 好让分离窗也能看到分组。坏数据一律当空（fail-closed：宁可不分组也别让面板起不来）。
 */
function readPersistedGroups(): { groups: BrowserPanelGroupInfo[]; entries: BrowserPanelGroupEntry[] } {
  const empty = { groups: [] as BrowserPanelGroupInfo[], entries: [] as BrowserPanelGroupEntry[] }
  let raw: unknown
  try {
    raw = readSettings().browserTabGroups
  } catch {
    return empty
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty
  const obj = raw as { groups?: unknown; entries?: unknown }
  const groups: BrowserPanelGroupInfo[] = []
  if (Array.isArray(obj.groups)) {
    for (const g of obj.groups) {
      if (!g || typeof g !== 'object') continue
      const gg = g as { id?: unknown; name?: unknown; color?: unknown; collapsed?: unknown }
      if (typeof gg.id !== 'string' || !gg.id) continue
      groups.push({
        id: gg.id,
        name: typeof gg.name === 'string' ? gg.name : '',
        color:
          typeof gg.color === 'string' && PANEL_GROUP_COLORS.has(gg.color) ? gg.color : 'grey',
        collapsed: gg.collapsed === true
      })
    }
  }
  const entries: BrowserPanelGroupEntry[] = []
  if (Array.isArray(obj.entries)) {
    for (const e of obj.entries) {
      if (!e || typeof e !== 'object') continue
      const ee = e as { key?: unknown; groupId?: unknown }
      if (typeof ee.key !== 'string' || !ee.key) continue
      if (typeof ee.groupId !== 'string' || !ee.groupId) continue
      entries.push({ key: ee.key, groupId: ee.groupId })
    }
  }
  return { groups, entries }
}

/**
 * C11：运行时分组缓存（渲染侧上报，纯内存、不落盘）。
 *
 * 主窗 state 是 tabId 键控的权威归属（导航改 URL 不漂移）→ 用它补快照，
 * 分离窗不再被迫用会随导航漂移的派生键做权威对拍（消除瞬时掉组）。
 * 缺省 null = 尚未上报 → panelSnapshot 走盘上语义（现行为，J6）。
 */
interface RuntimeGroupCache {
  groups: BrowserPanelGroupInfo[]
  tabGroupOf: Record<number, string>
}
let runtimeGroupCache: RuntimeGroupCache | null = null

/** 写入运行时分组缓存（渲染侧 `browser:cmd:sync-groups` 调用；持久化语义不变） */
export function setRuntimeGroupCache(
  groups: BrowserPanelGroupInfo[],
  tabGroupOf: Record<number, string>
): void {
  runtimeGroupCache = { groups, tabGroupOf }
}

/** 宿主捕获到的网络事件（对齐 dabi 的 context.event，mode=network-response） */
export interface HostNetworkEvent {
  mode: 'network-response'
  request: {
    url: string
    method: string
    headers: Record<string, string>
    postData?: string
  }
  response: { status: number }
  bodyText?: string
  base64Encoded?: boolean
  /** 命中的观察器 id（对应 context.observation.id） */
  observationId?: string
}

/** 观察器的请求匹配条件（来自包内 observations() 的 request 段） */
export interface HostNetworkMatcher {
  observationId?: string
  urlIncludes?: string[]
  method?: string
  captureBody?: boolean
}

/** dom-signal 模式：页面内脚本通过 console 消息上报（对齐 dabi 的 context.event.mode='dom-signal'） */
export interface HostDomSignalEvent {
  mode: 'dom-signal'
  /** 页面 console 输出的原始消息（前缀 + 负载） */
  message: string
  /** 包内约定的消息前缀 */
  prefix: string
  /** 命中的观察器 id（对应 context.observation.id） */
  observationId?: string
}

/** 页面求值结果（与 dabi 的 context.eval 返回类型一致：结构化值） */
export type HostEvalResult = unknown

/** 页面 DOM 概览（宿主只读动作的返回） */
export interface DomSnapshot {
  url: string
  title: string
  h1: string
  itemCount: number
  itemTexts: string[]
  bodyText: string
  linkCount: number
}

/**
 * 宿主隐藏时的「离屏布局尺寸」。
 * 隐藏不能真的把 view 收成 0×0：那样页面布局宽度为 0，元素 getBoundingClientRect 全是 0，
 * 写操作（点击坐标、滚动落点）就无从计算。改成「有尺寸但不显示」。
 */
const HIDDEN_LAYOUT = { x: 0, y: 0, width: 1280, height: 800 }

/** 写操作的目标描述（对齐 dabi 的 browser.* 入参） */
export interface WriteTarget {
  /** CSS 选择器 */
  selector?: string
  /** 元素文本（配合 selector 一起用：选中文字命中的那个） */
  text?: string
  /** 所在 iframe 的选择器（宿主用 contentDocument 进入同源 iframe） */
  frame?: string
}

/** 写操作选项（对齐 dabi 的第二参数） */
export interface WriteOptions {
  timeoutMs?: number
  /** 拟人化：加随机延迟与坐标抖动 */
  humanize?: boolean
}

export class BrowserHost {
  /**
   * 标签页表（第九十五阶段：一个标签页 = 一个 WebContentsView）。
   *
   * 旧实现只有**一个** view，`open()` 复用它 —— 工作台要显示多个标签就必须拆开。
   * 活动页 = tabs 里 active 的那个；非活动页 `setVisible(false)` 但**继续加载**、
   * 保留登录态（隐藏不等于卸载）。
   */
  private tabMap = new Map<number, HostTab>()
  /**
   * 标签页顺序（第一百四十八阶段 · 标签拖拽排序）。
   *
   * 之前顺序 = tabId 升序（打开顺序，第一百一十阶段），主进程**没有**顺序状态，
   * 真排序必须主进程持顺序 + 新 IPC（契约变更 → 触发全量 L1）。
   * 口径：**空序 = 现状 tabId 升序**（老断言全绿）；非空序 = 用户拖拽定的顺序。
   */
  private tabOrder: number[] = []
  /** 当前活动标签页 id（null = 一个都没开） */
  private activeTabId: number | null = null
  /**
   * agent 专用标签页（第九十五阶段）。
   *
   * agent 的读 / 写操作（eval / readDom / click / scroll / interceptNext）打**这个**页，
   * 不受用户在工作台切标签的影响 —— 否则用户一切标签，agent 的点击就打到别的页面上了。
   * 只有 `open()`（agent 链路）会改它；工作台的导航操作只改 activeTabId。
   */
  private agentTabId: number | null = null
  private tabSeq = 0
  /**
   * 页内查找的请求号（第一百一十二阶段）：tabId → 当前那次 findInPage 的 requestId。
   * 快速输入时前一次请求的结果可能后到 → 只转发「当前请求号」的结果（过期结果丢弃）。
   */
  private findRequests = new Map<number, number>()
  /** 标签页数量上限：超出后关掉最老的**非活动**页（防止 agent 反复开页把内存吃光） */
  private static readonly MAX_TABS = 12
  /**
   * 当前可视区域 —— **按窗口键分槽**（C9 · 裁定 6）。
   *
   * 之前是单例单值：第二个窗口一报位置就会覆写第一个窗口的摆放位置。
   * 现在每个宿主窗口一个槽位（主窗 = MAIN_WINDOW_KEY，分离窗 = 自己的键），
   * `applyViewport()` 只用**当前持有标签页那个窗口**的槽位摆位。
   */
  private viewportSlots = new Map<string, HostViewportBounds | null>()
  /** 当前持有标签页 view 的窗口键（决定用哪个槽位摆位） */
  private viewOwnerKey = MAIN_WINDOW_KEY
  /**
   * 面板模式（宿主级单例；裁定 5）。
   * `embedded` = 标签页 view 挂在主窗；`detached` = 挂在独立窗口。
   * 本链不实现 `hidden`。
   */
  private panelModeValue: BrowserPanelMode = 'embedded'
  /** 分离窗是否置顶（达笔默认 true；embedded 态下无意义） */
  private panelAlwaysOnTopValue = true
  /** CDP Network 域：requestId → 请求信息 */
  private netRequests = new Map<string, { url: string; method: string; headers: Record<string, string>; postData?: string; status?: number; wc: Electron.WebContents }>()
  private netMatchers: HostNetworkMatcher[] = []
  /** CDP Network 域是否已开启（开着的话新建标签页也要挂上） */
  private netCaptureEnabled = false
  private netListener: ((event: HostNetworkEvent) => void) | null = null
  /** dom-signal：console 监听器与包内给的停止脚本 */
  private domSignalListener: ((event: HostDomSignalEvent) => void) | null = null
  /** 监听器还没挂上时先存着（注入脚本可能立刻触发 console 消息） */
  private domSignalPending: HostDomSignalEvent | null = null
  private domSignalPrefix = ''
  private domSignalObservationId = ''
  private domSignalStopScript: string | null = null
  /** 已挂 console 监听的 webContents（多标签后每个标签页各挂一次） */
  private consoleListenerWcs = new WeakSet<Electron.WebContents>()
  /** 写操作：等待中的「下一次匹配请求」拦截器 */
  private interceptors: Array<{
    pattern: string
    resolve: (value: unknown) => void
    reject: (err: Error) => void
    timer: NodeJS.Timeout
  }> = []
  /**
   * 当前登录态 profile 对应的 partition（第十五阶段：店铺登录态 profile）。
   * 默认值就是第十阶段那个 `persist:ecclaw-host`（含已有的登录态，一个字符都不改）。
   */
  private partition: string = HOST_PARTITION
  /**
   * 会话落盘的防抖定时器（第一百零五阶段 · 标签页会话持久化）。
   *
   * 标签页变化（开 / 关 / 切 / 导航）都会触发落盘 —— 但开一次页会连着触发
   * 「did-start-loading / did-navigate / 标题更新」好几次，直接写盘太频繁，
   * 所以合并成一次延迟落盘。
   */
  private persistTimer: NodeJS.Timeout | null = null
  /** 正在恢复会话（恢复期间不再触发落盘，避免把「恢复中」的状态写回去） */
  private restoring = false
  /** 证书警告内部页 base（prod = file://…/out/renderer/cert-warning.html；dev = ELECTRON_RENDERER_URL） */
  private readonly certWarningBaseUrl: string
  /** 证书例外（达笔同款：纯内存、按小写 hostname；进程退出即清空） */
  private certExceptions = new CertExceptionStore()
  /** 证书失败待回跳的原始 URL（webContents → 原 URL；警告页显示期间用它对外表示标签 URL） */
  private certPending = new Map<Electron.WebContents, string>()
  /**
   * C59 环 3：站点匹配回调（由 host-service 在宿主初始化时注入）。
   * 浏览器宿主不认识平台包：传进来的只是一个 URL → packageId | null 的纯函数，
   * 保持 browser-host 不反向 import host-service（防循环依赖）。
   */
  private navigateMountResolver: ((url: string) => string | null) | null = null
  /** C59 环 3：最近一次真实导航事件（did-navigate / did-navigate-in-page 主帧）解析出的挂载结果 */
  private lastNavigateMount: { tabId: number; url: string; packageId: string | null } | null = null

  constructor(
    private owner: BrowserWindow,
    partition: string = HOST_PARTITION,
    certWarningBaseUrl: string = '',
    ownerKey: string = MAIN_WINDOW_KEY
  ) {
    this.partition = partition
    this.certWarningBaseUrl = certWarningBaseUrl
    this.viewOwnerKey = ownerKey
    this.registerImageAssistantIpc()
    this.registerCommercePenaltyIpc()
  }

  /* ------------------------------------------------------------------
   * 图片助手接画布（第一百八十二阶段 · C38 环 2）
   *
   * 通道：
   * - 渲染侧 → 主进程 `image-assistant:capture`（invoke，仅宿主窗口可调）
   * - 主进程 → 标签页 `image-assistant:collect`（只发给活动标签页）
   * - 标签页 → 主进程 `image-assistant:visible-cards`（按 requestId 回投）
   * 信任边界在主进程：来源必须是本宿主标签页、页面 URL 必须在搜索页白名单内。
   * ------------------------------------------------------------------ */

  /** 一次采集请求的待回投表：requestId → 回投回调 */
  private imageAssistantPending = new Map<string, (cards: unknown) => void>()

  private registerImageAssistantIpc(): void {
    ipcMain.on('image-assistant:visible-cards', (event, payload: unknown) => {
      if (this.tabByWebContents(event.sender) === undefined) return
      const p = payload as { requestId?: unknown; cards?: unknown } | null
      const requestId = p && typeof p.requestId === 'string' ? p.requestId : ''
      if (!requestId) return
      const resolve = this.imageAssistantPending.get(requestId)
      if (!resolve) return
      this.imageAssistantPending.delete(requestId)
      resolve(p && p.cards)
    })
    ipcMain.handle('image-assistant:capture', async (event, opts?: { documentId?: unknown }) => {
      if (!this.isHostWindowWebContents(event.sender)) {
        return {
          ok: false,
          reason: 'not-host',
          message: '来源不是 ecclaw 工作台',
          added: 0,
          failed: 0,
          nodeIds: []
        }
      }
      return this.captureImageAssistant(opts)
    })
  }

  /** 渲染侧 sender 是否属于本宿主的某一个窗口 */
  private isHostWindowWebContents(wc: Electron.WebContents): boolean {
    for (const win of hostWindows.values()) {
      if (!win.isDestroyed() && win.webContents === wc) return true
    }
    return false
  }

  /**
   * 活动标签页取图送画布。fail-closed：任何一步不成立都返回明确原因，
   * 不落盘、不写画布（下载与导入在 browser-image-assistant 里完成）。
   */
  async captureImageAssistant(opts?: { documentId?: unknown }): Promise<ImageAssistantCaptureResult> {
    const tab = this.activeTab()
    if (!tab) {
      return { ok: false, reason: 'no-tab', message: '没有活动标签页', added: 0, failed: 0, nodeIds: [] }
    }
    let pageUrl = ''
    try {
      pageUrl = tab.view.webContents.getURL()
    } catch {
      pageUrl = ''
    }
    if (!isTaobaoSearchPageUrl(pageUrl)) {
      return {
        ok: false,
        reason: 'not-eligible',
        message: '当前页面不是淘宝 / 天猫搜索页',
        added: 0,
        failed: 0,
        nodeIds: []
      }
    }
    const requestId = `ia-${Date.now()}-${Math.random().toString(16).slice(2)}`
    const rawCards = await new Promise<unknown>((resolve) => {
      const timer = setTimeout(() => {
        this.imageAssistantPending.delete(requestId)
        resolve([])
      }, 5000)
      this.imageAssistantPending.set(requestId, (cards) => {
        clearTimeout(timer)
        resolve(cards)
      })
      try {
        tab.view.webContents.send('image-assistant:collect', { requestId })
      } catch {
        clearTimeout(timer)
        this.imageAssistantPending.delete(requestId)
        resolve([])
      }
    })
    const cards = normalizeCards(rawCards)
    if (cards.length === 0) {
      return {
        ok: false,
        reason: 'no-cards',
        message: '没读到可用的商品图（页面未加载完 / 图片域名不在白名单）',
        added: 0,
        failed: 0,
        nodeIds: []
      }
    }
    const documentId = opts && typeof opts.documentId === 'string' ? opts.documentId : ''
    return captureCardsToCanvas({ documentId, pageUrl, cards })
  }

  /* ------------------------------------------------------------------
   * 电商账号处罚 / 访问风险（第一百八十三阶段 · C38 环 3）
   *
   * 通道：
   * - 主进程 → 标签页 `commerce-penalty:scan`（页是否加载完由 did-finish-load 触发）
   * - 标签页 → 主进程 `commerce-penalty:evidence`（只回文本，判定在主进程）
   * - 渲染侧 → 主进程 `commerce-penalty:get`（invoke，仅宿主窗口可调）
   * - 主进程 → 渲染侧 `commerce-penalty:changed`（推送当前活动页状态或 null）
   * 只观测不处置；非电商域族 / 判不出一律 null（fail-closed）。
   * ------------------------------------------------------------------ */

  /** 每个标签页最近一次判定结果（导航后清空） */
  private commercePenaltyByTab = new Map<number, CommercePenaltyStatus>()
  /** 待回投的检测请求：requestId → 回投回调 */
  private commercePenaltyPending = new Map<string, (evidence: { url: string; text: string }) => void>()

  private registerCommercePenaltyIpc(): void {
    ipcMain.on('commerce-penalty:evidence', (event, payload: unknown) => {
      if (this.tabByWebContents(event.sender) === undefined) return
      const p = payload as { requestId?: unknown; url?: unknown; text?: unknown } | null
      const requestId = p && typeof p.requestId === 'string' ? p.requestId : ''
      if (!requestId) return
      const resolve = this.commercePenaltyPending.get(requestId)
      if (!resolve) return
      this.commercePenaltyPending.delete(requestId)
      resolve({
        url: p && typeof p.url === 'string' ? p.url : '',
        text: p && typeof p.text === 'string' ? p.text : ''
      })
    })
    ipcMain.handle('commerce-penalty:get', (event) => {
      if (!this.isHostWindowWebContents(event.sender)) return null
      return this.activeCommercePenalty()
    })
  }

  /** 当前活动标签页的处罚 / 风险状态（没有 = null） */
  private activeCommercePenalty(): CommercePenaltyStatus | null {
    const tab = this.activeTab()
    if (!tab) return null
    return this.commercePenaltyByTab.get(tab.id) ?? null
  }

  /** 把当前活动页状态推给所有宿主窗口（主窗 + 分离窗） */
  private emitCommercePenalty(): void {
    broadcastToHostWindows('commerce-penalty:changed', this.activeCommercePenalty())
  }

  /**
   * 对单个标签页做一次检测。非电商域族 ⇒ 清空该页状态；拿不到证据 ⇒ 保持原状态不变（不猜）。
   */
  private async scanCommercePenalty(tab: HostTab): Promise<void> {
    const wc = tab.view.webContents
    if (wc.isDestroyed()) return
    let pageUrl = ''
    try {
      pageUrl = wc.getURL()
    } catch {
      pageUrl = ''
    }
    if (!isCommercePenaltyEligible(pageUrl)) {
      if (this.commercePenaltyByTab.delete(tab.id)) this.emitCommercePenalty()
      return
    }
    const requestId = `cp-${Date.now()}-${Math.random().toString(16).slice(2)}`
    const evidence = await new Promise<{ url: string; text: string } | null>((resolve) => {
      const timer = setTimeout(() => {
        this.commercePenaltyPending.delete(requestId)
        resolve(null)
      }, 4000)
      this.commercePenaltyPending.set(requestId, (value) => {
        clearTimeout(timer)
        resolve(value)
      })
      try {
        wc.send('commerce-penalty:scan', { requestId })
      } catch {
        clearTimeout(timer)
        this.commercePenaltyPending.delete(requestId)
        resolve(null)
      }
    })
    if (!evidence) return
    const status = judgeCommercePenalty({
      url: evidence.url || pageUrl,
      text: evidence.text
    })
    if (status) this.commercePenaltyByTab.set(tab.id, status)
    else this.commercePenaltyByTab.delete(tab.id)
    this.emitCommercePenalty()
  }

  /* ------------------------------------------------------------------
   * 证书警告（第一百五十三阶段 · C8 · 对齐达笔 certificate-error）
   * ------------------------------------------------------------------ */

  /** 按 webContents 反查宿主标签页（达笔 browserRegistry.resolve 的 ecclaw 等价物） */
  private tabByWebContents(wc: Electron.WebContents): HostTab | undefined {
    for (const tab of this.tabMap.values()) {
      if (tab.view.webContents === wc) return tab
    }
    return undefined
  }

  private isThirdPartyTab(wc: Electron.WebContents): boolean {
    return this.tabByWebContents(wc) !== undefined
  }

  private isHostAllowed(url: string): boolean {
    const host = certWarningHostOf(url)
    return host ? this.certExceptions.isAllowed(host) : false
  }

  /**
   * certificate-error 裁决：true = 放行（调用方必须 event.preventDefault() + callback(true)）。
   * 默认 fail-closed：非宿主标签页 / 无 host / host 不在例外表 → false。
   */
  certErrorDecision(wc: Electron.WebContents, certUrl: string): boolean {
    const host = certWarningHostOf(certUrl)
    return (
      decideCertError({
        isThirdPartyTab: this.isThirdPartyTab(wc),
        host,
        isAllowed: host ? this.certExceptions.isAllowed(host) : false
      }) === 'allow'
    )
  }

  /** 用自绘警告页替换失败页面（达笔 showCertInterstitial） */
  private showCertInterstitial(wc: Electron.WebContents, failedUrl: string, code: string): void {
    if (wc.isDestroyed()) return
    this.certPending.set(wc, failedUrl)
    try {
      wc.stop()
    } catch {
      /* 页已销毁 */
    }
    const target = certWarningUrl(this.certWarningBaseUrl, {
      url: failedUrl,
      host: certWarningHostOf(failedUrl) ?? '',
      code
    })
    void wc.loadURL(target).catch(() => undefined)
    this.emitTabs()
  }

  /** 用户在警告页点「继续前往」：按 host 写入内存例外 → 回跳原 URL（达笔 proceedCert） */
  proceedCert(wc: Electron.WebContents): void {
    const orig = this.certPending.get(wc)
    if (!orig || wc.isDestroyed()) return
    this.certExceptions.allow(certWarningHostOf(orig))
    this.certPending.delete(wc)
    wc.once('did-navigate', () => this.dropCertWarningHistoryEntries(wc))
    void wc.loadURL(orig).catch(() => undefined)
    this.emitTabs()
    this.schedulePersist()
  }

  /** 用户在警告页点「返回安全连接」：回空白页（ecclaw 的「新标签页」= 未加载内容） */
  goBackCert(wc: Electron.WebContents): void {
    this.certPending.delete(wc)
    if (!wc.isDestroyed()) {
      const tab = this.tabByWebContents(wc)
      if (tab) tab.navSource = 'user'
      void wc.loadURL('about:blank').catch(() => undefined)
    }
    this.emitTabs()
    this.schedulePersist()
  }

  /** IPC 来源校验：sender 必须是宿主标签页，且当前就在警告页（达笔 isCertWarningWebContents） */
  isCertWarningWebContents(wc: Electron.WebContents): boolean {
    if (this.tabByWebContents(wc) === undefined) return false
    try {
      return !wc.isDestroyed() && isCertWarningUrl(wc.getURL(), this.certWarningBaseUrl)
    } catch {
      return false
    }
  }

  /** 回跳成功后把警告页从导航历史里摘掉（达笔 dropCertWarningHistoryEntries） */
  private dropCertWarningHistoryEntries(wc: Electron.WebContents): void {
    if (wc.isDestroyed()) return
    try {
      const nav = wc.navigationHistory
      const entries = nav.getAllEntries()
      for (let i = entries.length - 1; i >= 0; i--) {
        if (isCertWarningUrl(entries[i].url, this.certWarningBaseUrl)) nav.removeEntryAtIndex(i)
      }
    } catch {
      /* 导航历史不可用就算了 */
    }
  }

  /**
   * 取 agent 链路的操作目标 view（eval / readDom / click / scroll 都打这里）。
   * 优先 agent 自己的标签页；没有就借活动页；再没有就现建一个
   * （保持旧语义：「宿主页面作为可求值的容器始终存在」）。
   */
  private ensureView(): WebContentsView {
    const agent = this.agentTabId !== null ? this.tabMap.get(this.agentTabId) : undefined
    if (agent && !agent.view.webContents.isDestroyed()) return agent.view
    const active = this.activeTabId !== null ? this.tabMap.get(this.activeTabId) : undefined
    if (active) {
      this.agentTabId = active.id
      return active.view
    }
    const tab = this.createTab()
    this.agentTabId = tab.id
    this.setActiveTab(tab.id)
    return tab.view
  }

  /** 取活动标签页（工作台的导航 / 前进后退只作用在它身上） */
  private activeTab(): HostTab | undefined {
    if (this.activeTabId === null) return undefined
    const tab = this.tabMap.get(this.activeTabId)
    return tab && !tab.view.webContents.isDestroyed() ? tab : undefined
  }

  /** 新建一个标签页（不激活） */
  private createTab(partition?: string): HostTab {
    const id = ++this.tabSeq
    // 第九十六阶段：partition 可以按标签页指定 —— 多账号（千牛多账号 / 淘宝买家账号）
    // 各自一个持久化 partition，同时在线、互不串味。
    const tabPartition = partition ?? this.partition
    const view = new WebContentsView({
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        webSecurity: true,
        // 第一百五十三阶段：标签页专用 preload（只暴露证书警告页的 proceed/goBack）
        preload: path.join(__dirname, '../preload/browser-tab.js'),
        // 第九十六阶段：后台标签页**不节流** —— 千牛 / 淘宝页面自己的心跳请求
        // 在隐藏标签里继续跑，隐藏的账号才算「保活」（Electron 默认会把后台页定时器降频）。
        backgroundThrottling: false,
        // 第十阶段：独立持久化 partition —— 登录态（cookie / localStorage）在
        // 应用重启后保留，agent 才能在用户登录过的站点上继续干活。
        // 用独立 partition 而不是默认 session，是为了别跟宿主自己的渲染进程共享 cookie。
        // 第十五阶段：partition 由「店铺登录态 profile」决定（默认仍是 HOST_PARTITION）。
        partition: tabPartition
      }
    })
    this.owner.contentView.addChildView(view)
    const tab: HostTab = {
      id,
      view,
      partition: tabPartition,
      navSource: 'user',
      navTyped: false,
      intendedUrl: '',
      pinned: false,
      muted: false
    }
    this.tabMap.set(id, tab)
    // 第一百四十八阶段：新开的标签追加到顺序末尾
    this.tabOrder.push(id)
    this.wireTab(tab)
    // 第一百二十二阶段：下载捕获（按 partition 去重挂 watch，幂等）
    this.watchDownloads(tabPartition)
    // 网络捕获是开着的 → 新页也要挂上（否则 observe 在新页上抓不到请求）
    if (this.netCaptureEnabled) {
      try {
        this.attachDebugger(view.webContents)
        void view.webContents.debugger.sendCommand('Network.enable').catch(() => undefined)
      } catch {
        /* 附着失败不影响开页 */
      }
    }
    this.pruneTabs()
    return tab
  }

  /** 挂标签页事件（标题 / 导航 / 加载状态）→ 推给渲染侧刷新标签条 */
  private wireTab(tab: HostTab): void {
    const wc = tab.view.webContents
    const emit = (): void => {
      this.emitTabs()
    }
    wc.on('page-title-updated', emit)
    wc.on('did-navigate', (_event, navUrl: string) => {
      // 实际导航过的地址 —— 覆盖「打算去的地址」（用户可能又跳去了别处）
      tab.intendedUrl = navUrl
      // C59 环 3：真实导航到申报站点 ⇒ 解析命中的平台包（未申报站点 ⇒ null，fail-closed）
      this.recordNavigateMount(tab.id, navUrl)
      // 第一百八十三阶段：换页 → 旧的处罚/风险状态作废（新页加载完再检测）
      if (this.commercePenaltyByTab.delete(tab.id)) this.emitCommercePenalty()
      emit()
      // 第一百一十二阶段：换页 → 旧的查找会话作废（高亮随页面卸载）
      this.findRequests.delete(tab.id)
      // 地址变了 → 会话要跟着变（第一百零五阶段）
      this.schedulePersist()
      // 第一百零八阶段：记访问历史（供地址栏 omnibox 联想）。
      // 恢复会话建的页不算新访问；about:blank 等由 recordVisit 的 http/https 白名单挡掉。
      if (tab.navSource !== 'restore' && !isCertWarningUrl(navUrl, this.certWarningBaseUrl)) {
        try {
          recordVisit(navUrl, {
            title: wc.getTitle(),
            source: tab.navSource,
            typed: tab.navTyped
          })
        } catch {
          /* 历史落点失败不该影响页面 */
        }
      }
      tab.navTyped = false
    })
    wc.on('did-navigate-in-page', (_event, navUrl: string, isMainFrame: boolean) => {
      // C59 环 3：仅主帧的页内导航（hash / history API）触发站点匹配；子帧不触发
      if (isMainFrame === true) this.recordNavigateMount(tab.id, navUrl)
      emit()
      this.schedulePersist()
    })
    wc.on('did-start-loading', () => {
      emit()
      // 第一百二十阶段：静音跨导航有效（达笔口径：载入新页时若 muted 重新静音）
      if (tab.muted) {
        try {
          wc.setAudioMuted(true)
        } catch {
          /* 页已销毁 */
        }
      }
    })
    wc.on('did-stop-loading', emit)
    // 第一百八十三阶段：页加载完 → 延迟检测（给前端渲染/弹层一点时间），只观测不处置
    wc.on('did-finish-load', () => {
      setTimeout(() => {
        void this.scanCommercePenalty(tab)
      }, 1200)
    })
    // 第一百五十三阶段 · C8：证书校验失败 → 自绘警告页替换（达笔同款互补链路）。
    // certificate-error 已默认 callback(false) 拒绝证书；这里再接住 did-fail-load 的 ERR_CERT_*。
    wc.on(
      'did-fail-load',
      (
        _event,
        _errorCode,
        errorDescription: string,
        validatedURL: string,
        isMainFrame: boolean
      ) => {
        if (!isMainFrame) return
        const desc = String(errorDescription ?? '')
        if (!isCertErrorDescription(desc)) return
        const failed = String(validatedURL || '')
        if (!/^https?:\/\//i.test(failed)) return
        if (this.isHostAllowed(failed)) return
        this.showCertInterstitial(wc, failed, desc)
      }
    )
    // 第一百一十二阶段：页内查找 —— 命中结果转给渲染侧（查找条上的「第 N/M 个」）
    wc.on('found-in-page', (_event, result) => {
      this.emitFindResult(tab.id, result)
    })
    // 第一百一十二阶段：页面聚焦时也能用 Ctrl+F / Ctrl+G（达笔把快捷键挂在页面 webContents 上，
    // ecclaw 应用层 window keydown 只在应用自身有焦点时才触发 → 页面里按不到）
    wc.on('before-input-event', (event, input) => {
      if (input.type !== 'keyDown') return
      if (!input.control || input.alt || input.meta) return
      const key = String(input.key ?? '').toLowerCase()
      if (key === 'f') {
        event.preventDefault()
        this.emitFindCommand('open')
        return
      }
      if (key === 'g') {
        event.preventDefault()
        this.emitFindCommand(input.shift ? 'prev' : 'next')
      }
    })
    wc.on('destroyed', () => {
      this.tabMap.delete(tab.id)
      // 第一百四十八阶段：页自己没了（崩溃 / 被关）→ 顺序里也摘掉
      this.tabOrder = this.tabOrder.filter((x) => x !== tab.id)
      this.findRequests.delete(tab.id)
      if (this.agentTabId === tab.id) this.agentTabId = null
      if (this.activeTabId === tab.id) {
        this.activeTabId = null
        // 活动页没了 → 顺位激活最后一个还活着的页
        const last = [...this.tabMap.keys()].pop()
        if (last !== undefined) this.setActiveTab(last)
      }
      this.emitTabs()
      // 页被销毁（崩溃 / 被关）→ 会话也要跟着变
      this.schedulePersist()
    })
  }

  /**
   * 触发下载的页面地址（wc 可能已销毁 → 空串兜底，别让它炸 will-download）。
   */
  private pageUrlOf(wc: Electron.WebContents): string {
    try {
      return wc.isDestroyed() ? '' : wc.getURL()
    } catch {
      return ''
    }
  }

  /**
   * 已挂 will-download 的 partition 集合（第一百二十二阶段）。
   * 多标签共用同一 partition → 只挂一次监听，防重复记录。
   */
  private downloadsWatched = new Set<string>()

  /**
   * 下载捕获（第一百二十二阶段 · 对齐达笔 dabi-main `ses.on("will-download")`）。
   * 本轮不弹保存框：第一时间 setSavePath 直接落下载目录（不调用会弹系统保存框，Electron 默认行为）。
   */
  private watchDownloads(partition: string): void {
    if (this.downloadsWatched.has(partition)) return
    this.downloadsWatched.add(partition)
    try {
      const ses = session.fromPartition(partition)
      ses.on('will-download', (_event, item, wc) => {
        try {
          const dir = downloadRoot()
          fs.mkdirSync(dir, { recursive: true })
          const savePath = uniquePath(dir, item.getFilename() || 'download')
          item.setSavePath(savePath)
          const pageUrl = this.pageUrlOf(wc)
          let domain = ''
          try {
            domain = pageUrl ? new URL(pageUrl).hostname.toLowerCase() : ''
          } catch {
            /* 解析不出域名 → 空串，行上不显示「来自」 */
          }
          const rec = beginDownload({
            filename: path.basename(savePath),
            url: item.getURL() || '',
            pageUrl,
            domain,
            savePath
          })
          this.emitDownload({ kind: 'upsert', item: rec })
          let lastPush = 0
          item.on('updated', (_e, state) => {
            updateDownloadProgress(rec.id, item.getReceivedBytes(), item.getTotalBytes())
            const now = Date.now()
            // updated 高频 → 800ms 节流推 IPC；interrupted 立即可见
            if (state === 'interrupted' || now - lastPush >= 800) {
              lastPush = now
              const snap = snapshotDownload(rec.id)
              if (snap) this.emitDownload({ kind: 'upsert', item: snap })
            }
          })
          item.on('done', (_e, state) => {
            // done 三终态映射（d.ts 各版本联合不全 → 字符串化兜底，未知态归 interrupted）
            const s = String(state ?? '')
            const final: 'completed' | 'cancelled' | 'interrupted' =
              s === 'completed' ? 'completed' : s === 'cancelled' ? 'cancelled' : 'interrupted'
            const snap = finishDownload(rec.id, final)
            if (snap) this.emitDownload({ kind: 'upsert', item: snap })
          })
        } catch {
          /* 下载挂点失败不该影响页面 */
        }
      })
    } catch {
      /* partition 异常 → 不挂（页面照常） */
    }
  }

  /** 推下载事件给渲染侧（C9：广播到所有宿主窗口 —— 主窗 + 分离窗） */
  private emitDownload(ev: HostDownloadEvent): void {
    broadcastToHostWindows('host:download-event', ev)
  }

  /** 推标签页快照给渲染侧（C9：广播到所有宿主窗口 —— 主窗 + 分离窗） */
  private emitTabs(): void {
    broadcastToHostWindows('host:tab-updated', this.tabs())
    // 标签页列表变了 → 面板全量快照也跟着变（裁定 9-B）
    this.emitPanelSnapshot()
  }

  /** 切换活动标签页 */
  private setActiveTab(tabId: number): void {
    if (!this.tabMap.has(tabId)) return
    // 第一百一十二阶段：切页 → 旧页的查找高亮清掉（达笔 syncFindForActiveTab 同款）
    if (this.activeTabId !== null && this.activeTabId !== tabId) {
      const prev = this.tabMap.get(this.activeTabId)
      if (prev && !prev.view.webContents.isDestroyed()) {
        try {
          prev.view.webContents.stopFindInPage('clearSelection')
        } catch {
          /* 页面没了 */
        }
      }
      this.findRequests.delete(this.activeTabId)
    }
    this.activeTabId = tabId
    this.applyViewport()
    this.emitTabs()
    // 第一百八十三阶段：切页 → 当前页的处罚/风险状态跟着换
    this.emitCommercePenalty()
  }

  /** 标签页超限时关掉最老的非活动页 */
  private pruneTabs(): void {
    if (this.tabMap.size <= BrowserHost.MAX_TABS) return
    for (const id of [...this.tabMap.keys()].sort((a, b) => a - b)) {
      if (this.tabMap.size <= BrowserHost.MAX_TABS) break
      if (id === this.activeTabId) continue
      this.destroyTab(id)
    }
  }

  /** 销毁一个标签页（关掉 webContents + 从主窗口摘掉） */
  private destroyTab(tabId: number): void {
    const tab = this.tabMap.get(tabId)
    if (!tab) return
    this.tabMap.delete(tabId)
    // 第一百八十三阶段：关页 → 摘掉该页的处罚/风险状态
    if (this.commercePenaltyByTab.delete(tabId)) this.emitCommercePenalty()
    // 第一百四十八阶段：关掉的标签从顺序里摘掉
    this.tabOrder = this.tabOrder.filter((x) => x !== tabId)
    try {
      this.owner.contentView.removeChildView(tab.view)
    } catch {
      /* 窗口已销毁 */
    }
    try {
      if (!tab.view.webContents.isDestroyed()) tab.view.webContents.close()
    } catch {
      /* 已销毁 */
    }
  }

  /**
   * 关掉某个分区下的全部标签页（第九十六阶段：移除账号时收尾）。
   *
   * 账号没了，它那个 partition 的页面就不该继续留着（但**磁盘上的登录数据不动** ——
   * 那是用户文件，删除权在用户手上，见 host-profiles.ts）。
   */
  closeTabsOfPartition(partition: string): void {
    for (const [id, tab] of [...this.tabMap.entries()]) {
      if (tab.partition === partition) this.destroyTab(id)
    }
    if (this.agentTabId !== null && !this.tabMap.has(this.agentTabId)) this.agentTabId = null
    if (this.activeTabId !== null && !this.tabMap.has(this.activeTabId)) {
      this.activeTabId = null
      const last = [...this.tabMap.keys()].sort((a, b) => a - b).pop()
      if (last !== undefined) this.setActiveTab(last)
    }
    this.emitTabs()
  }

  /**
   * 切换登录态 partition（第十五阶段：店铺登录态 profile）。
   *
   * 实现要点：
   * - 换 partition **必须重建 view** —— partition 是 webPreferences 的创建期参数，改不动已有 view；
   * - 旧 view 直接销毁（cookie 落在磁盘上，不受影响），下次 ensureView 按新 partition 重建；
   * - viewport 要留着：close() 会把 viewport 清成 null，不恢复的话内嵌浏览器会「看不见」
   *   （占位盒还在、页面却不在屏幕上）。
   *
   * 第九十六阶段（多账号同时在线）：**只关旧默认分区的标签页**，
   * 其它账号（各自独立 partition）的标签页继续开着、继续保活 ——
   * 这是「千牛多账号 + 淘宝买家账号同时在线」的关键：切默认账号不再踢掉别人。
   */
  async usePartition(partition: string): Promise<void> {
    if (partition === this.partition) return
    const box = this.currentViewport()
    const previous = this.partition
    for (const [id, tab] of [...this.tabMap.entries()]) {
      if (tab.partition === previous) this.destroyTab(id)
    }
    if (this.agentTabId !== null && !this.tabMap.has(this.agentTabId)) this.agentTabId = null
    if (this.activeTabId !== null && !this.tabMap.has(this.activeTabId)) {
      this.activeTabId = null
      const last = [...this.tabMap.keys()].sort((a, b) => a - b).pop()
      if (last !== undefined) this.setActiveTab(last)
    }
    this.viewportSlots.set(this.viewOwnerKey, box)
    this.partition = partition
    this.applyViewport()
    this.emitTabs()
  }

  /**
   * 把可视区域套用到 view 上。
   * 隐藏时不能收成 0×0（那样页面布局宽度为 0，元素坐标全废），
   * 也不能挪到画面外（那样视口宽度会被裁成 0）——
   * 实测只有「保持 1280×800 布局 + setVisible(false)」能拿到正确布局。
   * 代价：隐藏的 widget 不接收 CDP 真实鼠标事件（实测点击无效），
   * 所以隐藏态走 DOM 点击，可见态才派发真实鼠标事件。
   *
   * 第九十五阶段：多标签 —— 只有**活动页**摆到可视区域并显示，
   * 其余页退到隐藏布局（继续加载、保留登录态，只是不显示）。
   */
  private applyViewport(): void {
    const box = this.currentViewport()
    const visible = !!box && box.width > 0 && box.height > 0
    for (const tab of this.tabMap.values()) {
      const isActive = tab.id === this.activeTabId
      if (!isActive || !visible) {
        tab.view.setBounds(HIDDEN_LAYOUT)
        tab.view.setVisible(false)
      } else {
        tab.view.setBounds({
          x: Math.round(box.x),
          y: Math.round(box.y),
          width: Math.round(box.width),
          height: Math.round(box.height)
        })
        tab.view.setVisible(true)
      }
    }
  }

  /** 宿主页面当前是否真的显示在屏幕上（决定走真实鼠标事件还是 DOM 事件） */
  private get pageVisible(): boolean {
    const box = this.currentViewport()
    return this.activeTabId !== null && !!box && box.width > 0 && box.height > 0
  }

  /**
   * 当前可视区域（取**持有标签页那个窗口**的槽位）。
   * 两个窗口各有各的槽位，互不覆写（裁定 6）。
   */
  private currentViewport(): HostViewportBounds | null {
    return this.viewportSlots.get(this.viewOwnerKey) ?? null
  }

  /**
   * 设置宿主页面在某个窗口里的位置（渲染进程把占位盒的 getBoundingClientRect 传进来）。
   * 传 null 表示隐藏宿主页面。
   *
   * `windowKey` = 目标窗口键（缺省 = 主窗口，保持旧调用兼容）；
   * 分离窗必须传自己的键，否则会覆写主窗的摆放位置。
   */
  setViewport(bounds: HostViewportBounds | null, windowKey: string = MAIN_WINDOW_KEY): void {
    this.viewportSlots.set(windowKey, bounds)
    this.applyViewport()
  }

  /** 当前页面信息（agent 链路的操作目标页；未打开任何页面时 url/title 为空串） */
  info(): HostPageInfo {
    const tab = this.agentTabId !== null ? this.tabMap.get(this.agentTabId) : undefined
    const wc = tab?.view.webContents
    return {
      tabId: this.agentTabId ?? this.tabSeq,
      url: wc?.getURL() ?? '',
      title: wc?.getTitle() ?? ''
    }
  }

  /** 宿主当前状态（页面信息 + 摆放位置） */
  status(): { info: HostPageInfo; bounds: HostViewportBounds | null } {
    return { info: this.info(), bounds: this.currentViewport() }
  }

  /** C59 环 3：注入站点匹配回调（host-service 在宿主初始化时调用） */
  setNavigateMountResolver(fn: ((url: string) => string | null) | null): void {
    this.navigateMountResolver = fn
  }

  /** C59 环 3：最近一次真实导航事件解析出的挂载结果（只读；无导航 / 未注入 ⇒ null） */
  navigationMount(): { tabId: number; url: string; packageId: string | null } | null {
    return this.lastNavigateMount
  }

  /** C59 环 3：真实导航事件 → 站点匹配（回调抛错按未命中处理，不误报） */
  private recordNavigateMount(tabId: number, url: string): void {
    const resolver = this.navigateMountResolver
    if (!resolver) return
    let packageId: string | null = null
    try {
      packageId = resolver(url)
    } catch {
      packageId = null
    }
    this.lastNavigateMount = { tabId, url, packageId }
  }

  /* ------------------------------------------------------------------
   * C9 · 面板模式（分离窗口 / 工具栏）
   *
   * 状态住在主进程单例 BrowserHost 里 ⇒ 两个窗口天然共享同一份状态，
   * 不需要「状态层」，也不需要 BroadcastChannel（裁定 7）。
   * ------------------------------------------------------------------ */

  /** 当前面板模式（embedded / detached） */
  panelMode(): BrowserPanelMode {
    return this.panelModeValue
  }

  /** 设置面板模式（调用方负责随后广播快照） */
  setPanelMode(mode: BrowserPanelMode): void {
    this.panelModeValue = mode
  }

  /** 分离窗是否置顶（达笔默认 true） */
  panelAlwaysOnTop(): boolean {
    return this.panelAlwaysOnTopValue
  }

  /** 设置分离窗置顶（调用方负责随后广播快照 + 应用到窗口） */
  setPanelAlwaysOnTop(value: boolean): void {
    this.panelAlwaysOnTopValue = value
  }

  /**
   * 面板全量快照（跨窗同步的唯一载荷）。
   *
   * 分组来自渲染侧落盘的 settings 顶层扁平键 `browserTabGroups`（主进程只读解析，
   * 避免 main → src 反向耦合；权威口径仍是 src/lib/tab-groups.ts）。
   */
  panelSnapshot(): BrowserPanelSnapshot {
    const { groups: diskGroups, entries } = readPersistedGroups()
    // 有运行时缓存 → groups/tabGroupOf 出缓存，groupEntries 照旧出盘（重启恢复语义零改动）；
    // 无缓存 → 现行为（groups 出盘、不带 tabGroupOf，J6）。
    const cache = runtimeGroupCache
    return {
      mode: this.panelModeValue,
      alwaysOnTop: this.panelAlwaysOnTopValue,
      tabs: this.tabs(),
      activeTabId: this.activeTabId,
      groups: cache ? cache.groups : diskGroups,
      groupEntries: entries,
      ...(cache ? { tabGroupOf: cache.tabGroupOf } : {})
    }
  }

  /** 广播面板全量快照到所有宿主窗口（裁定 7 / 9） */
  emitPanelSnapshot(): void {
    broadcastToHostWindows('browser:panel-snapshot', this.panelSnapshot())
  }

  /**
   * 把全部标签页 view **换父**到另一个窗口（裁定 2）。
   *
   * 关键点：换父**不新建 webContents、不重载** ⇒ 登录态 / partition 天然共享（裁定 10）。
   * 换完之后 `this.owner` 跟着换 ⇒ 后续新建 / 销毁标签页都挂在新窗口上。
   */
  attachViewsTo(target: BrowserWindow, targetKey: string): void {
    if (target.isDestroyed()) return
    const from = this.owner
    const fromKey = this.viewOwnerKey
    for (const tab of this.tabMap.values()) {
      try {
        if (!from.isDestroyed()) from.contentView.removeChildView(tab.view)
      } catch {
        /* 源窗口没了就跳过 */
      }
      try {
        target.contentView.addChildView(tab.view)
      } catch {
        /* 加不进去就算了（不阻断模式切换） */
      }
    }
    this.owner = target
    this.viewOwnerKey = targetKey
    // 换父期间两边都还没量到新的占位盒 ⇒ 先清槽位，等渲染侧回报再摆位
    this.viewportSlots.set(targetKey, null)
    // 源窗口不再显示这些 view ⇒ 它的槽位也作废（否则合并回来时会被旧值摆错位）
    this.viewportSlots.set(fromKey, null)
    this.applyViewport()
  }

  /* ------------------------------------------------------------------
   * 标签页（第九十五阶段：工作台）
   * ------------------------------------------------------------------ */

  /**
   * 重排标签页顺序（第一百四十八阶段 · 标签拖拽排序）。
   *
   * 载荷 = 渲染侧算好的**完整 tabId 顺序**（渲染侧是唯一知道可见顺序的地方）。
   * 校验：只认当前活着的标签；重复 id 忽略；没提到的活页按 tabId 升序补在末尾（不丢标签）。
   * 排序后立刻推一次快照 → 标签条重排。
   */
  reorderTabs(order: number[]): HostTabInfo[] {
    const alive = new Set(this.tabMap.keys())
    const seen = new Set<number>()
    const next: number[] = []
    for (const id of order) {
      if (!alive.has(id) || seen.has(id)) continue
      seen.add(id)
      next.push(id)
    }
    const rest = [...alive].filter((id) => !seen.has(id)).sort((a, b) => a - b)
    this.tabOrder = [...next, ...rest]
    this.emitTabs()
    return this.tabs()
  }

  /**
   * 全部标签页快照。
   *
   * 第一百一十阶段：排序**只按 tabId（= 打开顺序）**，不再把活动页提到最前 ——
   * 达笔 `snapshot()` 是 `tabs: this.order.flatMap(...)` + `activeTabId: this.activeId`
   * （顺序与活动页是两个独立字段，切标签**不改** tabs 顺序）。
   * 早先 ecclaw 用 active-first 排序 → 点一次标签它就跳到最前（标签条重排，
   * 双击/长按等「两次点击落在同一元素」的交互会打到别的标签上）。
   */
  tabs(): HostTabInfo[] {
    const out: HostTabInfo[] = []
    for (const tab of this.tabMap.values()) {
      const wc = tab.view.webContents
      if (wc.isDestroyed()) continue
      const history = wc.navigationHistory
      out.push({
        tabId: tab.id,
        // 警告页显示期间对外返回原 URL（达笔 onNav 的 interstitial 口径）
        url: this.certPending.get(wc) ?? wc.getURL(),
        title: wc.getTitle(),
        active: tab.id === this.activeTabId,
        canGoBack: history.canGoBack(),
        canGoForward: history.canGoForward(),
        loading: wc.isLoading(),
        partition: tab.partition,
        pinned: tab.pinned,
        muted: tab.muted
      })
    }
    // 顺序 = 用户拖拽定的顺序（第一百四十八阶段）；tabOrder 为空 → 退回打开顺序（tabId 递增）
    if (this.tabOrder.length > 0) {
      const pos = new Map(this.tabOrder.map((id, i) => [id, i]))
      out.sort((a, b) => {
        const ia = pos.get(a.tabId)
        const ib = pos.get(b.tabId)
        if (ia !== undefined && ib !== undefined) return ia - ib
        if (ia !== undefined) return -1
        if (ib !== undefined) return 1
        return a.tabId - b.tabId
      })
    } else {
      // 顺序 = 打开顺序（tabId 递增），稳定不随活动页变化（第一百一十阶段）
      out.sort((a, b) => a.tabId - b.tabId)
    }
    return out
  }

  /* ------------------------------------------------------------------
   * 标签页会话持久化（第一百零五阶段 · 对齐达笔 panel session restore）
   * ------------------------------------------------------------------ */

  /**
   * 合并式落盘（标签页变化后调用）。
   *
   * 开一次页会连着触发「did-start-loading / did-navigate / 标题更新」好几次，
   * 每次都写盘太频繁 —— 所以合并成一次延迟落盘。
   */
  private schedulePersist(): void {
    if (this.restoring) return
    if (this.persistTimer) clearTimeout(this.persistTimer)
    this.persistTimer = setTimeout(() => {
      this.persistTimer = null
      this.persistNow()
    }, 400)
  }

  /** 立刻落盘当前标签页会话（只记 URL + 登录态分区，不记 cookie / 标题） */
  private persistNow(): void {
    if (this.restoring) return
    const tabs: HostSessionTab[] = []
    let activeIndex = -1
    for (const tab of this.tabMap.values()) {
      const wc = tab.view.webContents
      if (wc.isDestroyed()) continue
      const raw = wc.getURL()
      // 新开的页在导航提交前 wc.getURL() 可能还是 about:blank ⇒ 用「这页打算去的地址」兜底。
      // 否则「开页后落盘去抖窗口（400ms）内实例被关」会把这一页从会话里丢掉 ⇒ 重启后标签消失。
      const url =
        /^https?:\/\//i.test(raw) || isCertWarningUrl(raw, this.certWarningBaseUrl)
          ? raw
          : /^https?:\/\//i.test(tab.intendedUrl)
            ? tab.intendedUrl
            : raw
      // 第一百五十三阶段：证书警告页 URL 绝不落盘（dev 下是 http://localhost，必须显式排除）
      if (isCertWarningUrl(url, this.certWarningBaseUrl)) continue
      // 只记 http/https：about:blank 之类没必要恢复，本地协议更不该被自动打开
      if (!/^https?:\/\//i.test(url)) continue
      if (tab.id === this.activeTabId) activeIndex = tabs.length
      tabs.push({ url, partition: tab.partition, pinned: tab.pinned, muted: tab.muted })
    }
    saveHostSession({ version: 1, savedAt: '', tabs, activeIndex })
  }

  /**
   * 恢复上次会话的标签页（应用启动时调用）。
   *
   * 达笔行为对齐（探针：`failed to restore panel session` + localStorage 落盘）：
   * 重启后把上次的标签页原样开回来，活动页也回到上次那个。
   *
   * 实现要点：
   *   - **标签页同步建好**（不 await 页面加载）→ 渲染侧首帧就能看到标签条；
   *   - 页面载入**不阻塞**：URL 加载失败（断网 / 域名不通）也只是打不开，标签页照样在；
   *   - 恢复期间不落盘（否则会把「正在恢复」的中间态写回磁盘）。
   */
  restoreSession(): void {
    if (this.restoring) return
    const session = loadHostSession()
    if (session.tabs.length === 0) return
    this.restoring = true
    try {
      const created: HostTab[] = []
      for (const t of session.tabs) {
        // 第一百五十三阶段：证书警告页 URL 绝不恢复（防御脏数据；persistNow 也已排除）
        if (isCertWarningUrl(t.url, this.certWarningBaseUrl)) continue
        const tab = this.createTab(t.partition)
        tab.navSource = 'restore'
        // 第一百二十阶段：固定 / 静音状态随会话恢复（达笔把这两个标记存在标签页对象里）
        tab.pinned = t.pinned === true
        tab.muted = t.muted === true
        if (tab.muted) {
          try {
            tab.view.webContents.setAudioMuted(true)
          } catch {
            /* 页还没建好就忽略 */
          }
        }
        created.push(tab)
        // 载入不阻塞：标签页先出来，页面随后自己加载
        void this.safeLoad(tab, t.url)
      }
      const activeAt =
        session.activeIndex >= 0 && session.activeIndex < created.length ? session.activeIndex : created.length - 1
      if (activeAt >= 0) this.setActiveTab(created[activeAt].id)
      this.emitTabs()
    } finally {
      this.restoring = false
    }
  }

  /** 新开一个标签页并激活（工作台的「新标签」/ 磁贴点击走这里） */
  async openTab(
    url: string,
    options?: { partition?: string; typed?: boolean }
  ): Promise<HostTabInfo> {
    const tab = this.createTab(options?.partition)
    tab.navSource = 'user'
    tab.navTyped = options?.typed === true
    tab.intendedUrl = url
    this.setActiveTab(tab.id)
    // 立刻落盘，不等去抖窗口：新开的页此刻还没提交导航，
    // 若这时实例被杀，去抖窗口内的下一次落盘会把这页丢掉 ⇒ 重启后标签消失。
    this.persistNow()
    await this.safeLoad(tab, url)
    this.emitTabs()
    this.schedulePersist()
    return this.tabs().find((t) => t.tabId === tab.id) ?? {
      tabId: tab.id,
      url: '',
      title: '',
      active: true,
      canGoBack: false,
      canGoForward: false,
      loading: false,
      partition: tab.partition,
      pinned: tab.pinned,
      muted: tab.muted
    }
  }

  /**
   * 载入 URL；失败（断网 / 域名不通）**不抛** ——
   * 标签页照样建出来（用户能看到「打不开」的错误页），
   * 抛出去会让整个工作台动作链断掉。
   */
  private async safeLoad(tab: HostTab, url: string): Promise<void> {
    // 这页要去哪 —— 落盘兜底用（导航提交前 wc.getURL() 可能还是 about:blank）
    tab.intendedUrl = url
    try {
      await tab.view.webContents.loadURL(url)
    } catch {
      /* 载入失败：保留标签页（页面区显示错误页） */
    }
  }

  /** 关掉一个标签页（活动页被关掉 → 顺位激活下一个） */
  closeTab(tabId: number): HostTabInfo[] {
    if (!this.tabMap.has(tabId)) return this.tabs()
    const wasActive = this.activeTabId === tabId
    const wasAgent = this.agentTabId === tabId
    this.destroyTab(tabId)
    if (wasAgent) this.agentTabId = null
    if (wasActive) {
      this.activeTabId = null
      const last = [...this.tabMap.keys()].sort((a, b) => a - b).pop()
      if (last !== undefined) this.setActiveTab(last)
    }
    this.applyViewport()
    this.emitTabs()
    this.schedulePersist()
    return this.tabs()
  }

  /** 切换活动标签页 */
  switchTab(tabId: number): HostTabInfo[] {
    if (!this.tabMap.has(tabId)) return this.tabs()
    this.setActiveTab(tabId)
    this.schedulePersist()
    return this.tabs()
  }

  /** 在活动页里导航（工作台地址栏 / 书签 / 磁贴的内链） */
  async navigate(url: string, opts?: { typed?: boolean }): Promise<HostTabInfo[]> {
    const tab = this.activeTab() ?? this.ensureTab()
    tab.navSource = 'user'
    tab.navTyped = opts?.typed === true
    await this.safeLoad(tab, url)
    this.emitTabs()
    this.schedulePersist()
    return this.tabs()
  }

  /** 没有活动页时现建一个并激活 */
  private ensureTab(): HostTab {
    const tab = this.createTab()
    this.setActiveTab(tab.id)
    return tab
  }

  /** 后退 */
  goBack(): HostTabInfo[] {
    const tab = this.activeTab()
    if (tab) tab.view.webContents.navigationHistory.goBack()
    this.emitTabs()
    return this.tabs()
  }

  /** 前进 */
  goForward(): HostTabInfo[] {
    const tab = this.activeTab()
    if (tab) tab.view.webContents.navigationHistory.goForward()
    this.emitTabs()
    return this.tabs()
  }

  /** 刷新活动页 */
  reload(): HostTabInfo[] {
    const tab = this.activeTab()
    if (tab) tab.view.webContents.reload()
    this.emitTabs()
    return this.tabs()
  }

  /** 停止加载活动页 */
  stop(): HostTabInfo[] {
    const tab = this.activeTab()
    if (tab) tab.view.webContents.stop()
    this.emitTabs()
    return this.tabs()
  }

  /* ------------------------------------------------------------------
   * 标签页右键菜单的动作（第一百二十阶段 · 对齐达笔 browser-ctx-menu）
   * ------------------------------------------------------------------ */

  /**
   * 刷新**指定**标签页（达笔右键菜单「重新加载」作用于被右击的那个页，不必先切过去）。
   * 既有 `reload()` 刷的是活动页 —— 右键菜单要的是「右了谁刷谁」。
   */
  reloadTab(tabId: number): HostTabInfo[] {
    const tab = this.tabMap.get(tabId)
    if (tab && !tab.view.webContents.isDestroyed()) tab.view.webContents.reload()
    this.emitTabs()
    return this.tabs()
  }

  /**
   * 固定 / 取消固定（达笔 `setPinned(id, pinned)`）。
   * 达笔口径：**固定只是打标记，不改标签顺序**（探针：store 里只改 `tab.pinned`）。
   */
  setTabPinned(tabId: number, pinned: boolean): HostTabInfo[] {
    const tab = this.tabMap.get(tabId)
    if (tab) {
      tab.pinned = pinned === true
      this.emitTabs()
      this.schedulePersist()
    }
    return this.tabs()
  }

  /**
   * 静音 / 取消静音（达笔 `setMuted(id, muted)` → `webContents.setAudioMuted(muted)`）。
   * 静音状态跟着标签页走，换页后重新静音（见 wireTab 的 did-start-loading）。
   */
  setTabMuted(tabId: number, muted: boolean): HostTabInfo[] {
    const tab = this.tabMap.get(tabId)
    if (tab) {
      tab.muted = muted === true
      try {
        tab.view.webContents.setAudioMuted(tab.muted)
      } catch {
        /* 页已销毁 */
      }
      this.emitTabs()
      this.schedulePersist()
    }
    return this.tabs()
  }

  /* ------------------------------------------------------------------
   * 页内查找（第一百一十二阶段 · 对齐达笔 findNext / findPrev）
   * ------------------------------------------------------------------ */

  /**
   * 在活动页里查找文本。
   *
   * flag 语义（探针实证：`C:/Temp/ecclaw-verify/findinpage-probe.cjs`，
   * 独立 Electron 实例 + 4 处 `zebra` 的页面）：
   *   - `findNext:false` = **另起一次会话**（从页面开头找，命中第 1 个）；
   *   - `findNext:true`  = **续查**（前进 / 后退到下一个命中）。
   * ⚠️ Electron 官方注释把 findNext 写成「begin a new session」，与实际相反 —— 以探针为准。
   */
  findInPage(text: string, opts?: { forward?: boolean; restart?: boolean }): boolean {
    const tab = this.activeTab()
    if (!tab) return false
    const wc = tab.view.webContents
    if (wc.isDestroyed()) return false
    const query = String(text ?? '')
    if (!query) {
      // 空查询 = 清掉高亮（达笔 updateFindQuery 空串同款）
      this.stopFindInPage()
      return false
    }
    const forward = opts?.forward !== false
    const findNext = opts?.restart === true ? false : true
    try {
      const requestId = wc.findInPage(query, { findNext, forward })
      this.findRequests.set(tab.id, requestId)
      return true
    } catch {
      return false
    }
  }

  /** 停止查找并清除页面里的高亮 */
  stopFindInPage(): boolean {
    const tab = this.activeTab()
    if (!tab) return false
    const wc = tab.view.webContents
    if (wc.isDestroyed()) return false
    try {
      wc.stopFindInPage('clearSelection')
      this.findRequests.delete(tab.id)
      return true
    } catch {
      return false
    }
  }

  /** 命中结果 → 渲染侧（查找条上的「第 N/M 个」） */
  private emitFindResult(
    tabId: number,
    result: { requestId: number; activeMatchOrdinal: number; matches: number }
  ): void {
    // 只认当前请求号的结果：快速输入时上一次请求的结果可能后到（过期）
    if (this.findRequests.get(tabId) !== result.requestId) return
    const payload: HostFindResult = {
      tabId,
      requestId: result.requestId,
      activeIndex: result.activeMatchOrdinal,
      matchCount: result.matches
    }
    broadcastToHostWindows('host:find-result', payload)
  }

  /** 页面内按了 Ctrl+F / Ctrl+G → 渲染侧（达笔把快捷键挂在页面 webContents 上） */
  private emitFindCommand(command: HostFindCommand): void {
    try {
      // 打开查找条时把键盘焦点从页面交回应用层（Chrome 同款：查找框要能直接打字）。
      // ⚠️ 不交回焦点的话页面会继续吃按键 —— 实测（diag-find8）：页面一收到按键，
      //    Chromium 的查找会话就被重置，续查（Ctrl+G）会退化成「从头找」（命中第 1 个）。
      if (command === 'open' && !this.owner.isDestroyed()) this.owner.webContents.focus()
      broadcastToHostWindows('host:find-command', command)
    } catch {
      /* 窗口没了就不推了 */
    }
  }

  /**
   * 提取当前活动页的正文（第九十六阶段：把浏览器内容喂给 Agents 对话；
   * 第九十七阶段：正文升级为**结构化 Markdown**）。
   *
   * 两段式：
   *   ① 页面内脚本摊出「可见节点树」→ 主进程纯函数渲染成 Markdown
   *      （表格 → GFM 管道表、列表 → `-`/`1.`、标题 → `#`、行内强调/链接 → `**`/`[]()`、代码 → 围栏）；
   *   ② 渲染不出（页面结构异常 / 空页面）→ 降级到 `document.body.innerText` 纯文本。
   *
   * 可见性口径与 innerText 一致（隐藏元素 / 脚本 / 样式不进正文），全程**不改页面 DOM**
   * （不克隆、不删节点）。活动页没有 → 抛错（调用方负责给提示，不静默返回空串）。
   */
  async extractContent(maxChars = 12000): Promise<HostContentExtract> {
    const tab = this.activeTab()
    if (!tab) throw new Error('当前没有打开的页面')
    let tree: MdNode[] | null = null
    try {
      tree = (await tab.view.webContents.executeJavaScript(PAGE_TREE_SCRIPT, true)) as MdNode[] | null
    } catch {
      tree = null
    }
    let fallback: { url?: string; title?: string; text?: string } = {}
    try {
      fallback = (await tab.view.webContents.executeJavaScript(PAGE_TEXT_SCRIPT, true)) as typeof fallback
    } catch {
      fallback = {}
    }
    return buildExtractPayload({
      tree,
      fallbackText: fallback.text ?? '',
      url: fallback.url ?? '',
      title: fallback.title ?? '',
      maxChars
    })
  }

  /**
   * 打开 CDP Network 域，开始捕获宿主页面的网络请求/响应。
   * dabi 的 observe 路径依赖它：`page.observations()` 给出 urlIncludes/method，
   * 宿主匹配到响应后把 body 喂给 `page.observe(context)`。
   */
  async enableNetworkCapture(): Promise<void> {
    this.netCaptureEnabled = true
    const wc = this.ensureDebugger()
    await wc.debugger.sendCommand('Network.enable')
  }

  /**
   * 挂上 CDP 调试器（写操作要发 Input.* 事件，必须先 attach）。
   * 刻意做成**同步**：interceptNext 要在收到 RPC 的同一拍就登记拦截器，
   * 中间任何 await 都会让后续 eval 触发的请求抢先发出。
   */
  private ensureDebugger(): Electron.WebContents {
    const wc = this.ensureView().webContents
    this.attachDebugger(wc)
    return wc
  }

  /**
   * 给某个 webContents 挂 CDP 调试器（写操作要发 Input.* 事件，必须先 attach）。
   * 幂等：已挂着就不重复挂（重复挂会抛）。
   */
  private attachDebugger(wc: Electron.WebContents): void {
    if (wc.isDestroyed()) return
    if (wc.debugger.isAttached()) return
    wc.debugger.attach('1.3')
    wc.debugger.on('message', (_event, method, params) => {
      void this.onDebuggerMessage(wc, method, params as Record<string, unknown>)
    })
  }

  /** 设置请求匹配条件（来自包内 observations()） */
  setNetworkMatchers(matchers: HostNetworkMatcher[]): void {
    this.netMatchers = matchers
  }

  /** 注册网络事件回调（observe 执行器用） */
  onNetworkEvent(listener: ((event: HostNetworkEvent) => void) | null): void {
    this.netListener = listener
  }

  /** 注册 dom-signal 回调（observe 执行器用） */
  onDomSignal(listener: ((event: HostDomSignalEvent) => void) | null): void {
    this.domSignalListener = listener
    if (listener && this.domSignalPending) {
      const pending = this.domSignalPending
      this.domSignalPending = null
      listener(pending)
    }
  }

  /**
   * dom-signal 模式：把包内给的注入脚本装进页面，并监听 console 消息前缀。
   * 包内脚本形如 `console.info('prefix:changed')`，宿主据此还原「页面主动上报」事件。
   */
  async installDomSignal(opts: {
    script: string
    stopScript?: string
    prefix: string
    observationId?: string
  }): Promise<void> {
    const wc = this.ensureView().webContents
    this.domSignalPrefix = opts.prefix
    this.domSignalObservationId = opts.observationId ?? ''
    this.domSignalStopScript = opts.stopScript ?? null
    if (!this.consoleListenerWcs.has(wc)) {
      this.consoleListenerWcs.add(wc)
      // Electron 45：console-message 的第一个参数即 Event<WebContentsConsoleMessageEventParams>
      wc.on('console-message', (event) => {
        const message = String(event?.message ?? '')
        const prefix = this.domSignalPrefix
        if (!prefix || !message.startsWith(prefix)) return
        const signal: HostDomSignalEvent = {
          mode: 'dom-signal',
          message,
          prefix,
          observationId: this.domSignalObservationId
        }
        if (this.domSignalListener) this.domSignalListener(signal)
        else this.domSignalPending = signal
      })
    }
    await wc.executeJavaScript(opts.script, true)
  }

  /** 停止 dom-signal：跑包内的 stopScript 并摘掉回调 */
  async stopDomSignal(): Promise<void> {
    const stop = this.domSignalStopScript
    this.domSignalStopScript = null
    this.domSignalPrefix = ''
    this.domSignalListener = null
    this.domSignalPending = null
    if (!stop) return
    try {
      await this.ensureView().webContents.executeJavaScript(stop, true)
    } catch {
      // 页面可能已关闭，忽略
    }
  }

  private async onDebuggerMessage(wc: Electron.WebContents, method: string, params: Record<string, unknown>): Promise<void> {
    if (method === 'Network.requestWillBeSent') {
      const request = (params.request ?? {}) as Record<string, unknown>
      const id = String(params.requestId ?? '')
      this.netRequests.set(id, {
        url: String(request.url ?? ''),
        method: String(request.method ?? 'GET'),
        headers: (request.headers ?? {}) as Record<string, string>,
        postData: typeof request.postData === 'string' ? request.postData : undefined,
        wc
      })
      return
    }
    if (method === 'Network.responseReceived') {
      const id = String(params.requestId ?? '')
      const response = (params.response ?? {}) as Record<string, unknown>
      const hit = this.netRequests.get(id)
      if (hit) hit.status = Number(response.status ?? 0)
      return
    }
    if (method === 'Network.loadingFinished') {
      const id = String(params.requestId ?? '')
      const hit = this.netRequests.get(id)
      if (!hit) return
      this.netRequests.delete(id)
      // 写操作拦截器优先：browser.interceptNext 等的是「下一次匹配请求」
      const interceptor = this.interceptors.find((it) => globMatch(it.pattern, hit.url))
      if (interceptor) {
        this.removeInterceptor(interceptor)
        let bodyText = ''
        let base64Encoded = false
        try {
          const body = (await hit.wc.debugger.sendCommand(
            'Network.getResponseBody',
            { requestId: id }
          )) as { body?: string; base64Encoded?: boolean }
          bodyText = body.body ?? ''
          base64Encoded = body.base64Encoded === true
        } catch {
          bodyText = ''
        }
        interceptor.resolve({
          url: hit.url,
          method: hit.method,
          status: hit.status ?? 0,
          body: bodyText,
          base64Encoded,
          headers: hit.headers
        })
        return
      }
      const matcher = this.netMatchers.find((m) => this.matches(m, hit))
      if (!matcher || !this.netListener) return
      let bodyText: string | undefined
      let base64Encoded = false
      if (matcher.captureBody !== false) {
        try {
          const body = (await hit.wc.debugger.sendCommand(
            'Network.getResponseBody',
            { requestId: id }
          )) as { body?: string; base64Encoded?: boolean }
          bodyText = body.body
          base64Encoded = body.base64Encoded === true
        } catch {
          bodyText = undefined
        }
      }
      this.netListener({
        mode: 'network-response',
        request: {
          url: hit.url,
          method: hit.method,
          headers: hit.headers,
          postData: hit.postData
        },
        response: { status: hit.status ?? 0 },
        bodyText,
        base64Encoded,
        observationId: matcher.observationId
      })
    }
  }

  private matches(matcher: HostNetworkMatcher, req: { url: string; method: string }): boolean {
    if (matcher.method && matcher.method.toUpperCase() !== req.method.toUpperCase()) return false
    const includes = matcher.urlIncludes ?? []
    if (includes.length === 0) return true
    return includes.some((part) => req.url.includes(part))
  }

  /**
   * 打开一个页面（分配新的 tabId）。
   *
   * 第九十五阶段：改成「每次开页 = 一个新标签页」（对齐 dabi 的 openUrlInNewTab）。
   * 旧实现复用同一个 view —— 工作台要显示多个标签就必须拆开；
   * tabId 语义不变（每次开页递增），agent 链路（eval / click / scroll）只认活动页。
   */
  async open(url: string): Promise<HostPageInfo> {
    const tab = this.createTab()
    tab.navSource = 'agent' // 第一百零八阶段：agent 链路开的页，历史记为 agent 来源
    this.agentTabId = tab.id
    this.setActiveTab(tab.id)
    await this.safeLoad(tab, url)
    const info = this.info()
    // 页面事件（第十九阶段）：'page' 这一类此前只在类型里声明、全项目零产生点 ——
    // 「agent 打开了哪些页面」完全无痕。开页不走写操作护栏（护栏只管 click/scroll），
    // 所以这里是唯一能留下这条痕迹的地方。
    // 事件系统挂了不该影响开页 → try/catch 包住（与 write-guard 的落点同一纪律）。
    try {
      pushHostEvent({
        kind: 'page',
        pageId: String(info.tabId),
        value: { action: 'open', url: info.url, tabId: info.tabId, title: info.title }
      })
    } catch {
      /* 忽略：事件落盘失败不该阻断开页 */
    }
    return info
  }

  /**
   * 在页面里执行表达式并回传结构化值（= dabi 的 context.eval）。
   * source 既可以是表达式（`location.href`）也可以是 IIFE 语句。
   */
  async eval(source: string, options?: HostEvalOptions): Promise<HostEvalResult> {
    const wc = this.ensureView().webContents
    const timeoutMs = options?.timeoutMs ?? 15000
    let timer: NodeJS.Timeout | undefined
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error(`页面求值超时（${timeoutMs}ms）`)), timeoutMs)
    })
    try {
      return await Promise.race([wc.executeJavaScript(source, true), timeout])
    } finally {
      if (timer) clearTimeout(timer)
    }
  }

  /**
   * 只读动作：读当前页面的 DOM 概览。
   * 走的是与 dabi `context.eval` 完全相同的求值通道，
   * 用于验证「打开页面 → 读 DOM → 返回结果」这条最小链路。
   */
  async readDom(): Promise<DomSnapshot> {
    const source = `(() => {
      const text = (el) => (el && el.textContent ? el.textContent : '').trim()
      const items = document.querySelectorAll('li, .item, [data-item], [data-ecclaw-item]')
      return {
        url: location.href,
        title: document.title,
        h1: text(document.querySelector('h1')).slice(0, 200),
        itemCount: items.length,
        itemTexts: Array.from(items).slice(0, 20).map((el) => text(el).slice(0, 120)),
        bodyText: text(document.body).slice(0, 2000),
        linkCount: document.querySelectorAll('a[href]').length
      }
    })()`
    return (await this.eval(source)) as DomSnapshot
  }

  /* ------------------------------------------------------------------
   * 写操作（对齐 dabi 的 browser.click / scroll / interceptNext / waitForNavigation）
   *
   * 语义来自真实 dabi 包的用法（taobao / wxt / amazon / doudian-compass）：
   *   click({ selector, text?, frame? }, { humanize?, timeoutMs? })
   *   scroll({ deltaY?, target?: { selector, frame? }, humanize? }, { timeoutMs? })
   *   interceptNext(pattern, { timeoutMs })  → Promise<{ body, url, status, ... }>
   *   waitForNavigation({ timeoutMs })       → Promise<{ url }>
   * ------------------------------------------------------------------ */

  /**
   * 子进程（平台包 runner）写操作的统一入口。
   *
   * mode 两种等待形态：
   * - blocking（默认）：等用户点头后当场执行并返回结果 —— 平台包 runner 必须这样，
   *   因为包内 await 的就是执行结果，塞一张票据进去包会误判。
   * - deferred：立即返回票据 {status:"pending", approvalId}，用户批准后才在后台执行，
   *   agent 用 ecclaw_approval_status 轮询 —— MCP 直连工具用这个，
   *   人的等待时间与 MCP SDK 的 60s 硬超时彻底解耦。
   */
  async runOp(
    op: string,
    params: Record<string, unknown>,
    options?: { timeoutMs?: number; source?: WriteSource; mode?: 'blocking' | 'deferred' }
  ): Promise<unknown> {
    const source: WriteSource = options?.source ?? 'ui'
    const deferred = options?.mode === 'deferred'
    switch (op) {
      case 'click': {
        const target = (params.target ?? {}) as WriteTarget
        const details = {
          selector: target.selector,
          text: target.text,
          frame: target.frame,
          url: this.info().url
        }
        const run = (): Promise<unknown> =>
          this.click(target, (params.options ?? {}) as WriteOptions)
        if (deferred) return requestWriteApproval('click', details, source, run)
        return runWithWriteApproval('click', details, source, run)
      }
      case 'scroll': {
        const target = (params.target ?? {}) as WriteTarget & { deltaY?: number; target?: WriteTarget }
        const inner = target.target ?? {}
        const details = {
          selector: inner.selector,
          frame: inner.frame,
          url: this.info().url
        }
        const run = (): Promise<unknown> =>
          this.scroll(target, (params.options ?? {}) as WriteOptions)
        if (deferred) return requestWriteApproval('scroll', details, source, run)
        return runWithWriteApproval('scroll', details, source, run)
      }
      case 'intercept-next':
        return this.interceptNext(String(params.pattern ?? ''), (params.options ?? {}) as WriteOptions)
      case 'wait-for-navigation':
        return this.waitForNavigation((params.options ?? {}) as WriteOptions)
      default:
        throw new Error(`未知宿主写操作：${op}`)
    }
  }

  /** 定位元素：返回视口坐标（供 CDP 派发真实鼠标事件） */
  private async locate(target: WriteTarget): Promise<{
    found: boolean
    reason?: string
    x?: number
    y?: number
    width?: number
    height?: number
    inFrame?: boolean
    tag?: string
  }> {
    const source = `(() => {
      const selector = ${JSON.stringify(target.selector ?? '')}
      const text = ${JSON.stringify(target.text ?? '')}
      const frameSelector = ${JSON.stringify(target.frame ?? '')}
      const doc = frameSelector ? (document.querySelector(frameSelector)?.contentDocument ?? null) : document
      if (!doc) return { found: false, reason: 'frame 不可访问（跨域？）' }
      let el = null
      try {
        const nodes = Array.from(doc.querySelectorAll(selector))
        el = text
          ? nodes.find((n) => String(n.textContent || '').includes(text)) || null
          : nodes[0] || null
      } catch (e) {
        return { found: false, reason: '选择器无效：' + selector }
      }
      if (!el) return { found: false, reason: '未找到元素：' + selector + (text ? '（文本 ' + text + '）' : '') }
      try { el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }) } catch (e) {}
      const r = el.getBoundingClientRect()
      return {
        found: true,
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        width: r.width,
        height: r.height,
        inFrame: !!frameSelector,
        tag: el.tagName
      }
    })()`
    return (await this.eval(source)) as {
      found: boolean
      reason?: string
      x?: number
      y?: number
      width?: number
      height?: number
      inFrame?: boolean
      tag?: string
    }
  }

  /** 点击元素（优先派发真实鼠标事件；坐标系不可用时退化为 DOM click） */
  async click(target: WriteTarget, options: WriteOptions): Promise<unknown> {
    if (!target.selector) throw new Error('点击缺少 selector')
    const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 15000
    const deadline = Date.now() + timeoutMs
    let reason = '未找到元素'
    for (;;) {
      const loc = await this.locate(target)
      if (loc.found) {
        // 宿主页面隐藏时派发真实鼠标事件会被丢弃（隐藏 widget 不收输入），改走 DOM 点击
        if (loc.inFrame || !this.pageVisible || !(loc.width! > 0 && loc.height! > 0)) {
          const dom = (await this.eval(this.domClickSource(target))) as { ok?: boolean; reason?: string }
          if (!dom?.ok) throw new Error(`点击失败：${dom?.reason ?? reason}`)
          return { ok: true, mode: 'dom-click', selector: target.selector }
        }
        const wc = this.ensureDebugger()
        if (options.humanize) await sleep(80 + Math.random() * 220)
        const jitter = options.humanize ? (Math.random() - 0.5) * 3 : 0
        const x = (loc.x ?? 0) + jitter
        const y = (loc.y ?? 0) + jitter
        try {
          wc.focus()
        } catch {
          // 聚焦失败不致命
        }
        await wc.debugger.sendCommand('Input.dispatchMouseEvent', {
          type: 'mouseMoved', x, y, buttons: 0
        })
        await wc.debugger.sendCommand('Input.dispatchMouseEvent', {
          type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1
        })
        // 按下与抬起之间留一点间隔（真实点击也是这样，个别前端框架要求完整的按下/抬起序列）
        await sleep(options.humanize ? 40 + Math.random() * 60 : 30)
        await wc.debugger.sendCommand('Input.dispatchMouseEvent', {
          type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1
        })
        return { ok: true, mode: 'cdp-click', selector: target.selector, x, y }
      }
      reason = loc.reason ?? reason
      if (Date.now() >= deadline) throw new Error(`点击失败：${reason}`)
      await sleep(200)
    }
  }

  /** DOM 级点击（iframe 内或布局坐标不可用时的退化路径） */
  private domClickSource(target: WriteTarget): string {
    return `(() => {
      const selector = ${JSON.stringify(target.selector ?? '')}
      const text = ${JSON.stringify(target.text ?? '')}
      const frameSelector = ${JSON.stringify(target.frame ?? '')}
      const doc = frameSelector ? (document.querySelector(frameSelector)?.contentDocument ?? null) : document
      if (!doc) return { ok: false, reason: 'frame 不可访问（跨域？）' }
      let el = null
      try {
        const nodes = Array.from(doc.querySelectorAll(selector))
        el = text
          ? nodes.find((n) => String(n.textContent || '').includes(text)) || null
          : nodes[0] || null
      } catch (e) {
        return { ok: false, reason: '选择器无效' }
      }
      if (!el) return { ok: false, reason: '未找到元素：' + selector }
      try { el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }) } catch (e) {}
      el.click()
      return { ok: true }
    })()`
  }

  /** 滚动：滚窗口（无 target）或滚指定容器/元素（target.selector） */
  async scroll(target: WriteTarget, options: WriteOptions): Promise<unknown> {
    const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 15000
    const deadline = Date.now() + timeoutMs
    const inner = (target as WriteTarget & { deltaY?: number; target?: WriteTarget }).target
    const scrollTarget = inner ?? {}
    const deltaY = Math.round(Number((target as WriteTarget & { deltaY?: number }).deltaY ?? 0))
    if (!scrollTarget.selector) {
      // 滚窗口
      const amount = deltaY || 400
      const before = await this.readWindowScrollY()
      if (this.pageVisible) {
        const wc = this.ensureDebugger()
        if (options.humanize) await sleep(60 + Math.random() * 160)
        const dims = (await this.eval('({ w: window.innerWidth, h: window.innerHeight })')) as {
          w?: number
          h?: number
        }
        await this.gestureScroll(
          wc,
          Math.max(1, Math.round((dims?.w ?? 800) / 2)),
          Math.max(1, Math.round((dims?.h ?? 600) / 2)),
          amount
        )
        await sleep(200)
        const after = await this.readWindowScrollY()
        if (after !== null && before !== null && after !== before) {
          return { ok: true, mode: 'gesture', deltaY: amount, scrollY: after }
        }
      }
      // 回退：DOM 滚动（真实滚轮在部分场景不生效）
      await this.eval(`window.scrollBy(0, ${amount}); true`)
      return { ok: true, mode: 'dom-scroll', deltaY: amount, scrollY: await this.readWindowScrollY() }
    }
    // 滚指定容器/元素
    for (;;) {
      const loc = await this.locate(scrollTarget)
      if (loc.found) {
        const domOnly = loc.inFrame || !this.pageVisible || !(loc.width! > 0 && loc.height! > 0)
        if (!domOnly && deltaY) {
          const wc = this.ensureDebugger()
          if (options.humanize) await sleep(60 + Math.random() * 160)
          const before = await this.readScrollTop(scrollTarget)
          await this.gestureScroll(wc, loc.x ?? 0, loc.y ?? 0, deltaY)
          await sleep(200)
          const after = await this.readScrollTop(scrollTarget)
          if (after !== null && before !== null && after !== before) {
            return { ok: true, mode: 'gesture', deltaY, scrollTop: after }
          }
        }
        const dom = (await this.eval(this.domScrollSource(scrollTarget, deltaY))) as {
          ok?: boolean
          reason?: string
          scrollTop?: number | null
        }
        if (!dom?.ok) throw new Error(`滚动失败：${dom?.reason ?? '未知'}`)
        return {
          ok: true,
          mode: deltaY ? 'dom-scroll' : 'scroll-into-view',
          deltaY,
          scrollTop: dom.scrollTop ?? null
        }
      }
      if (Date.now() >= deadline) throw new Error(`滚动失败：${loc.reason ?? '未找到元素'}`)
      await sleep(200)
    }
  }

  /**
   * 合成一次滚动手势。
   * 优先用 Input.synthesizeScrollGesture（更接近真实滚轮，能触发虚拟列表加载），
   * 失败再退回 mouseWheel。
   */
  private async gestureScroll(
    wc: Electron.WebContents,
    x: number,
    y: number,
    deltaY: number
  ): Promise<void> {
    try {
      await wc.debugger.sendCommand('Input.synthesizeScrollGesture', {
        x,
        y,
        xDistance: 0,
        // CDP 语义：yDistance 为正表示「向上滚」，向下滚取负
        yDistance: -deltaY,
        gestureSourceType: 'mouse',
        speed: 2000,
        preventFling: true
      })
      return
    } catch {
      // 退回到 mouseWheel
    }
    await wc.debugger.sendCommand('Input.dispatchMouseEvent', {
      type: 'mouseWheel',
      x,
      y,
      deltaX: 0,
      deltaY,
      buttons: 0
    })
  }

  /** 读窗口滚动位置 */
  private async readWindowScrollY(): Promise<number | null> {
    const value = await this.eval('window.scrollY')
    return typeof value === 'number' ? value : null
  }

  /** 读元素滚动位置 */
  private async readScrollTop(target: WriteTarget): Promise<number | null> {
    const source = `(() => {
      const selector = ${JSON.stringify(target.selector ?? '')}
      const frameSelector = ${JSON.stringify(target.frame ?? '')}
      const doc = frameSelector ? (document.querySelector(frameSelector)?.contentDocument ?? null) : document
      if (!doc) return null
      const el = doc.querySelector(selector)
      return el ? el.scrollTop : null
    })()`
    const value = await this.eval(source)
    return typeof value === 'number' ? value : null
  }

  /** DOM 级滚动（iframe 内或布局坐标不可用时的退化路径） */
  private domScrollSource(target: WriteTarget, deltaY: number): string {
    return `(() => {
      const selector = ${JSON.stringify(target.selector ?? '')}
      const frameSelector = ${JSON.stringify(target.frame ?? '')}
      const delta = ${JSON.stringify(deltaY)}
      const doc = frameSelector ? (document.querySelector(frameSelector)?.contentDocument ?? null) : document
      if (!doc) return { ok: false, reason: 'frame 不可访问（跨域？）' }
      const el = doc.querySelector(selector)
      if (!el) return { ok: false, reason: '未找到元素：' + selector }
      el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
      if (delta) el.scrollBy(0, delta)
      return { ok: true, scrollTop: el.scrollTop ?? null }
    })()`
  }

  /**
   * 拦截「下一次」匹配 pattern 的网络请求，回传响应体。
   * pattern 是 glob（`*` 通配），例：`*mtop.taobao.shop*`。
   */
  async interceptNext(pattern: string, options: WriteOptions): Promise<unknown> {
    const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 20000
    // 注意：这里不能 await —— 拦截器必须在本拍登记，否则随后的页面请求会抢先发出
    const wc = this.ensureDebugger()
    void wc.debugger.sendCommand('Network.enable').catch(() => undefined)
    return new Promise<unknown>((resolve, reject) => {
      const interceptor = {
        pattern,
        resolve,
        reject,
        timer: setTimeout(() => {
          this.removeInterceptor(interceptor)
          reject(new Error(`未捕获到匹配请求：${pattern}`))
        }, timeoutMs)
      }
      this.interceptors.push(interceptor)
    })
  }

  private removeInterceptor(interceptor: { pattern: string; timer: NodeJS.Timeout }): void {
    clearTimeout(interceptor.timer)
    this.interceptors = this.interceptors.filter((it) => it !== interceptor)
  }

  /** 等待下一次页面跳转（armed 之后的导航） */
  async waitForNavigation(options: WriteOptions): Promise<unknown> {
    const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 30000
    const wc = this.ensureView().webContents
    const armedUrl = wc.getURL()
    return new Promise<unknown>((resolve, reject) => {
      let done = false
      const cleanup = (): void => {
        wc.removeListener('did-navigate', onNavigate)
        wc.removeListener('did-navigate-in-page', onNavigateInPage)
        clearTimeout(timer)
      }
      const settle = (url: string): void => {
        if (done) return
        done = true
        cleanup()
        resolve({ url })
      }
      const onNavigate = (_event: unknown, url: string): void => {
        if (url && url !== armedUrl) settle(url)
      }
      const onNavigateInPage = (_event: unknown, url: string, isMainFrame: boolean): void => {
        if (isMainFrame && url && url !== armedUrl) settle(url)
      }
      const timer = setTimeout(() => {
        if (done) return
        done = true
        cleanup()
        reject(new Error(`等待页面跳转超时（${timeoutMs}ms）`))
      }, timeoutMs)
      wc.on('did-navigate', onNavigate)
      wc.on('did-navigate-in-page', onNavigateInPage)
    })
  }

  /** 关闭宿主页面（不销毁主窗口）；第九十五阶段：关掉**全部**标签页 */
  async close(): Promise<void> {
    this.viewportSlots.set(this.viewOwnerKey, null)
    this.activeTabId = null
    this.agentTabId = null
    for (const id of [...this.tabMap.keys()]) this.destroyTab(id)
    this.tabMap.clear()
    this.tabOrder = []
    this.emitTabs()
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)))
}

/** glob 匹配（`*` 通配）；无 `*` 时按子串包含匹配 */
function globMatch(pattern: string, url: string): boolean {
  const p = String(pattern ?? '').trim()
  if (!p) return false
  if (!p.includes('*')) return url.includes(p)
  const escaped = p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')
  return new RegExp(escaped, 'i').test(url)
}

import { session, shell, type BrowserWindow, type Cookie, type WebContents } from 'electron'
import path from 'node:path'
import {
  BrowserHost,
  MAIN_WINDOW_KEY,
  broadcastToHostWindows,
  registerHostWindow,
  unregisterHostWindow
} from './browser-host'
import { suggest as historySuggestFn, listHostHistory as historyListFn, removeHostHistory } from './host-history'
import {
  getHostDownloadSavePath,
  listHostDownloads,
  removeHostDownloads
} from './host-downloads'
import { buildSavedMarkdown } from './browser-markdown'
import { saveMarkdownFile } from './library'
import type { HostAccount, HostContentExtract, HostSavedMarkdown } from '../shared/types'
import { listPackages } from './platform-packages'
import { paths } from './paths'
import { resolveMountForUrl } from './platform-package/mount'
import { runtimeFile } from './platform-runtime'
import {
  runDataQuery,
  runPageAction,
  runPageExtract,
  runPageObserve,
  runAutomationScriptById,
  startContinuousObserve,
  type ContinuousObserveHandle
} from './platform-actions'
import {
  appendAutomationRunHistory,
  buildAutomationRunHistoryEntry,
  checkAutomationScriptDraft,
  clearAutomationRunHistory,
  deleteAutomationRunHistoryEntry,
  deleteAutomationScriptFile,
  findAutomationScript,
  loadAutomationRunHistory,
  loadAutomationScripts,
  readAutomationScriptDraft,
  saveAutomationScriptFile,
  type AutomationRunHistoryEntry,
  type AutomationRunResult
} from './automation-scripts'
import {
  exportHostEvents as exportHostEventsRaw,
  hostEventExportDir,
  hostEventLogInfo as hostEventLogInfoRaw,
  listHostEventExports as listHostEventExportsRaw,
  removeHostEventExport as removeHostEventExportRaw,
  pushHostEvent,
  replayHostEvents,
  summarizeHostEvents,
  waitHostEvent
} from './host-events'
import {
  createHostProfile,
  getActiveProfile,
  getProfileState,
  listHostProfiles,
  removeHostProfile,
  setActiveProfile
} from './host-profiles'
import { clearSessionGuardRules, guardRuleGroups, removeGuardRules } from './write-guard'
import type { WriteSource } from './write-guard'
import { clearBrowsingData } from './host-clear-data'
import { loadHostClearDataPrefs, saveHostClearDataPrefs } from './host-clear-data-prefs'
import {
  normalizeClearDataRequest,
  prefsFromClearDataRequest,
  type ClearDataPrefs,
  type ClearDataResult
} from '../shared/clear-data'
import type {
  BrowserPanelMode,
  BrowserPanelSnapshot,
  DomSnapshot,
  GuardRuleGroups,
  HostCommandResult,
  HostEvent,
  HostEventExportFile,
  HostEventExportOptions,
  HostEventExportResult,
  HostEventFilter,
  HostEventLogInfo,
  HostEventSummary,
  HostEventTrendBucket,
  HostPageInfo,
  HostProfileState,
  HostStatus,
  HostTabInfo,
  HostViewportBounds,
  HostWatch
} from '../shared/types'

/**
 * 内嵌浏览器宿主的服务层（把「宿主 + 平台包执行器」组装成 IPC 可调用的能力）。
 *
 * 契约依据：docs/dabi-宿主契约-context字段清单-2026-11-02.md
 */

let host: BrowserHost | null = null

/** 绑定到主窗口（窗口重建时重新绑定） */
export function initHost(win: BrowserWindow, certWarningBaseUrl: string = ''): void {
  // 第十五阶段：按当前激活的店铺 profile 建 partition（默认仍是 `persist:ecclaw-host`）
  host = new BrowserHost(win, getActiveProfile().partition, certWarningBaseUrl, MAIN_WINDOW_KEY)
  // C59 环 3：把站点匹配注入真实浏览器导航事件流（browser-host 不认识平台包，只收一个纯函数）
  host.setNavigateMountResolver((url) => {
    try {
      return resolveMountForUrl(url, [paths.bundledPackagesDir(), paths.localPackagesDir()])?.packageId ?? null
    } catch {
      return null
    }
  })
  // C9：主窗口登记进宿主窗口注册表（跨窗广播的收件人之一）
  registerHostWindow(MAIN_WINDOW_KEY, win)
  // 第一百零五阶段：恢复上次的标签页会话（对齐达笔 panel session restore）
  host.restoreSession()
}

/* ------------------------------------------------------------------
 * C9 · 宿主窗口注册表（主窗 + 分离窗）
 * ------------------------------------------------------------------ */

export { MAIN_WINDOW_KEY, broadcastToHostWindows, registerHostWindow, unregisterHostWindow }

/* ------------------------------------------------------------------
 * 证书警告（第一百五十三阶段 · C8）
 * ------------------------------------------------------------------ */

/** certificate-error 裁决（true = 放行；默认 fail-closed） */
export function hostCertError(wc: WebContents, certUrl: string): boolean {
  return requireHost().certErrorDecision(wc, certUrl)
}

/** 警告页「继续前往」：只有来源是警告页才执行 */
export function browserCertProceed(sender: WebContents): void {
  if (!requireHost().isCertWarningWebContents(sender)) return
  requireHost().proceedCert(sender)
}

/** 警告页「返回安全连接」：只有来源是警告页才执行 */
export function browserCertGoBack(sender: WebContents): void {
  if (!requireHost().isCertWarningWebContents(sender)) return
  requireHost().goBackCert(sender)
}

function requireHost(): BrowserHost {
  if (!host) throw new Error('内嵌浏览器宿主尚未初始化')
  return host
}

/** 找到包的 runtime.cjs 绝对路径 */
function packageRuntime(packageId: string): string {
  const pkg = listPackages().find((p) => p.manifest.packageId === packageId)
  if (!pkg) throw new Error(`未找到平台包：${packageId}`)
  const file = runtimeFile(pkg)
  if (!file) throw new Error(`平台包 ${packageId} 没有可用的 runtime 文件`)
  return file
}

function parseJsonArg(text: string | undefined, label: string): Record<string, unknown> {
  const raw = (text ?? '').trim()
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('必须是 JSON 对象')
    }
    return parsed as Record<string, unknown>
  } catch (err) {
    throw new Error(`${label} 不是合法 JSON：${(err as Error).message}`)
  }
}

/** 打开页面 */
export async function hostOpen(url: string): Promise<HostPageInfo> {
  const target = url.trim()
  if (!target) throw new Error('URL 不能为空')
  return requireHost().open(target)
}

/** 打开页面并读 DOM 概览（只读动作） */
export async function hostReadDom(url: string): Promise<DomSnapshot> {
  const target = url.trim()
  if (!target) throw new Error('URL 不能为空')
  const h = requireHost()
  await h.open(target)
  return h.readDom()
}

/** 跑一条包内数据查询 */
export async function hostRunDataQuery(
  packageId: string,
  queryId: string,
  argsJson?: string,
  url?: string
): Promise<HostCommandResult> {
  const h = requireHost()
  const args = parseJsonArg(argsJson, '查询参数')
  const runtime = packageRuntime(packageId)
  if (url?.trim()) await h.open(url.trim())
  return runDataQuery(runtime, queryId.trim(), args, h)
}

/** 站点匹配 → 挂载结果（agent 可见的挂载面；未命中任何包返回 null = 什么都不挂） */
export interface HostMountInfo {
  /** 挂载的包（优先级最高的命中包） */
  packageId: string
  displayName: string
  version: string
  /** 判定用的 URL */
  url: string
  /** 命中该 URL 的全部包及其声明的能力 */
  packages: {
    packageId: string
    capabilities: string[]
    automationCapabilities: string[]
  }[]
  /** 挂载包的站点知识文档（正文直接注入 agent 上下文） */
  docs: {
    pageId: string
    path: string
    bytes: number
    content: string
    truncated: boolean
  }[]
}

/** 解析某 URL 命中的挂载包（纯读盘，不开页面、不触网） */
export function hostResolveMount(url: string): HostMountInfo | null {
  const target = url.trim()
  if (!target) return null
  const mount = resolveMountForUrl(target, [paths.bundledPackagesDir(), paths.localPackagesDir()])
  if (!mount) return null
  return {
    packageId: mount.packageId,
    displayName: mount.displayName,
    version: mount.version,
    url: mount.url,
    packages: mount.packages.map((view) => ({
      packageId: view.packageId,
      capabilities: view.capabilities,
      automationCapabilities: view.automationCapabilities
    })),
    docs: mount.docs.map((doc) => ({
      pageId: doc.pageId,
      path: doc.path,
      bytes: doc.bytes,
      content: doc.content,
      truncated: doc.truncated
    }))
  }
}

/**
 * 挂载闸门（站点匹配驱动 · fail-closed）。
 *
 * 动作必须在「该站点命中的包」里；能力 id 必须在该包声明的动作表里
 * （声明为空的老包保持旧行为，不因本环新增口径被打断）。
 * 站点没命中任何包 ⇒ 拒绝执行（不猜）。
 */
function assertMounted(url: string, packageId: string, capability: string): void {
  const mount = resolveMountForUrl(url, [paths.bundledPackagesDir(), paths.localPackagesDir()])
  if (!mount) throw new Error(`站点未匹配任何平台包，拒绝执行动作（fail-closed）：${url}`)
  const view = mount.packages.find((item) => item.packageId === packageId)
  if (!view) throw new Error(`站点未挂载包 ${packageId}（当前挂载：${mount.packageId}）`)
  if (view.capabilities.length > 0 && !view.capabilities.includes(capability)) {
    throw new Error(
      `包 ${packageId} 未声明动作 ${capability}（已声明：${view.capabilities.join(', ')}）`
    )
  }
}

/** 跑一条包内页面动作 */
export async function hostRunAction(
  packageId: string,
  capability: string,
  payloadJson?: string,
  url?: string,
  source: WriteSource = 'ui'
): Promise<HostCommandResult> {
  const h = requireHost()
  const payload = parseJsonArg(payloadJson, '动作参数')
  const runtime = packageRuntime(packageId)
  const target = url?.trim() ?? ''
  if (target) {
    // 先判挂载再开页面：站点没挂上包就不该产生导航副作用。
    assertMounted(target, packageId, capability.trim())
    await h.open(target)
  }
  return runPageAction(runtime, capability.trim(), payload, h, source)
}

/** C62：自动化脚本搜索目录（用户目录优先于内置目录） */
function automationScriptDirs(): string[] {
  return [paths.localAutomationScriptsDir(), paths.bundledAutomationScriptsDir()]
}

/** C62：列出可用自动化脚本（只读；非法脚本进 issues，不抛错） */
export function hostListAutomationScripts(): {
  scripts: Array<{
    id: string
    name: string
    description: string
    platform: string
    startUrl?: string
    variables: Array<{
      key: string
      label: string
      type: string
      required: boolean
      placeholder?: string
      defaultValue?: string
    }>
    steps: number
    stepList: Array<{ action: string; description: string }>
    source: string
    origin: 'local' | 'bundled'
  }>
  issues: Array<{ file: string; error: string }>
} {
  const { scripts, issues } = loadAutomationScripts(automationScriptDirs())
  const localRoot = path.resolve(paths.localAutomationScriptsDir())
  return {
    scripts: scripts.map((item) => ({
      id: item.script.id,
      name: item.script.name,
      description: item.script.description ?? '',
      platform: item.script.platform ?? 'web',
      startUrl: item.script.startUrl,
      variables: item.script.variables.map((v) => ({
        key: v.key,
        label: v.label ?? v.key,
        type: v.type ?? 'string',
        required: v.required === true,
        placeholder: v.placeholder,
        defaultValue: v.default === undefined || v.default === null ? undefined : String(v.default)
      })),
      steps: item.script.steps.length,
      // C64：步骤摘要（动作 + 描述）—— 界面要列出「这条脚本会做哪几步」
      stepList: item.script.steps.map((s) => ({
        action: s.action,
        description: s.description ?? ''
      })),
      source: item.file,
      // C64：来源判定（本地目录优先于内置目录，同 id 时本地覆盖内置）
      origin: path.resolve(item.rootDir) === localRoot ? 'local' : 'bundled'
    })),
    issues: issues.map((issue) => ({ file: issue.file, error: issue.error }))
  }
}

/** C65：校验脚本草稿（界面保存前用；只读，不落盘） */
export function hostValidateAutomationDraft(draft: unknown): {
  ok: boolean
  errors: string[]
  warnings: string[]
} {
  const check = checkAutomationScriptDraft(draft)
  return { ok: check.ok, errors: check.errors, warnings: check.warnings }
}

/** C65：读脚本原文（编辑器回填用；内置脚本只读 ⇒ 编辑走「复制到本地」） */
export function hostReadAutomationScript(scriptId: string): {
  id: string
  origin: 'local' | 'bundled'
  file: string
  script: Record<string, unknown>
} {
  const loaded = findAutomationScript(automationScriptDirs(), scriptId)
  const localRoot = path.resolve(paths.localAutomationScriptsDir())
  return {
    id: loaded.script.id,
    origin: path.resolve(loaded.rootDir) === localRoot ? 'local' : 'bundled',
    file: loaded.file,
    script: readAutomationScriptDraft(loaded.rootDir, loaded.file)
  }
}

/** C65：把脚本草稿保存到本地脚本目录（界面里点「保存」用） */
export function hostSaveAutomationScript(
  draft: unknown,
  targetFile?: string
): {
  ok: boolean
  id?: string
  file?: string
  errors: string[]
} {
  const check = checkAutomationScriptDraft(draft)
  if (!check.ok) return { ok: false, errors: check.errors }
  try {
    const saved = saveAutomationScriptFile(paths.localAutomationScriptsDir(), draft, targetFile)
    return { ok: true, id: saved.id, file: saved.file, errors: [] }
  } catch (err) {
    return { ok: false, errors: [err instanceof Error ? err.message : String(err)] }
  }
}

/** C67：删除本地脚本目录里的一个脚本文件（内置脚本 / 越界路径 / 非 .json 一律拒绝） */
export function hostDeleteAutomationScript(file: string): {
  ok: boolean
  file?: string
  errors: string[]
} {
  try {
    const removed = deleteAutomationScriptFile(paths.localAutomationScriptsDir(), file)
    return { ok: true, file: removed.file, errors: [] }
  } catch (err) {
    return { ok: false, errors: [err instanceof Error ? err.message : String(err)] }
  }
}

/** C66：读最近的运行历史（最新在前；传 scriptId 只看该脚本） */
export function hostListAutomationRuns(scriptId?: string): AutomationRunHistoryEntry[] {
  const all = loadAutomationRunHistory(paths.automationRunsFile())
  const id = typeof scriptId === 'string' ? scriptId.trim() : ''
  return id ? all.filter((entry) => entry.scriptId === id) : all
}

/** C68：删除运行历史里的一条记录（只动 automation-runs.json，不动脚本与产物文件） */
export function hostDeleteAutomationRun(id: string): {
  ok: boolean
  removed?: number
  remaining?: number
  errors: string[]
} {
  try {
    const res = deleteAutomationRunHistoryEntry(paths.automationRunsFile(), id)
    return { ok: true, removed: res.removed, remaining: res.remaining, errors: [] }
  } catch (err) {
    return { ok: false, errors: [err instanceof Error ? err.message : String(err)] }
  }
}

/** C68：清空全部运行历史（只动 automation-runs.json，不动脚本与产物文件） */
export function hostClearAutomationRuns(): {
  ok: boolean
  removed?: number
  remaining: number
  errors: string[]
} {
  try {
    const res = clearAutomationRunHistory(paths.automationRunsFile())
    return { ok: true, removed: res.removed, remaining: 0, errors: [] }
  } catch (err) {
    return { ok: false, remaining: 0, errors: [err instanceof Error ? err.message : String(err)] }
  }
}

/** C62：按 id 执行一条自动化脚本（agent 入口；写操作仍走写护栏） */
export async function hostRunAutomationScript(
  scriptId: string,
  variables: Record<string, unknown> = {},
  url?: string,
  source: WriteSource = 'agent'
): Promise<HostCommandResult> {
  const h = requireHost()
  const vars: Record<string, unknown> =
    variables && typeof variables === 'object' && !Array.isArray(variables) ? { ...variables } : {}
  const target = url?.trim() ?? ''
  if (target && vars.url === undefined) vars.url = target
  const id = scriptId.trim()
  let scriptName = id
  try {
    scriptName = findAutomationScript(automationScriptDirs(), id).script.name || id
  } catch {
    /* 找不到脚本时沿用 id，运行本身照常返回错误 */
  }
  const res = await runAutomationScriptById(
    id,
    vars,
    h,
    automationScriptDirs(),
    source,
    target || undefined
  )
  // C66：每次运行都记一条历史（界面与 agent 触发都记）；历史写失败不影响本次运行结果
  try {
    const ok = res.ok === true
    const result = ok ? (res.value as AutomationRunResult) : null
    const entry = buildAutomationRunHistoryEntry({
      scriptId: id,
      name: result?.name || scriptName,
      ok,
      error: ok ? undefined : res.error,
      durationMs: res.durationMs ?? 0,
      source,
      variables: vars,
      result
    })
    appendAutomationRunHistory(paths.automationRunsFile(), entry)
  } catch {
    /* 历史落盘失败不影响本次运行结果 */
  }
  return res
}

/**
 * 直接执行一条宿主写操作（不经平台包）。
 * 供 MCP 的 ecclaw_click / ecclaw_scroll 使用：agent 不依赖任何平台包也能驱动页面。
 *
 * 走两段式（deferred）：需要用户确认时**立即**返回票据 {status:"pending", approvalId}，
 * 用户批准后才真正执行，agent 用 ecclaw_approval_status 轮询结果。
 */
export async function hostWriteOp(
  op: string,
  params: Record<string, unknown>,
  source: WriteSource = 'agent'
): Promise<unknown> {
  return requireHost().runOp(op, params, { source, mode: 'deferred' })
}

/** 跑一次包内页面提取（只读读 DOM） */
export async function hostRunExtract(
  packageId: string,
  pageId?: string,
  url?: string
): Promise<HostCommandResult> {
  const h = requireHost()
  const runtime = packageRuntime(packageId)
  if (url?.trim()) await h.open(url.trim())
  return runPageExtract(runtime, pageId?.trim() || undefined, h)
}

/**
 * 摆放宿主页面（可见内嵌浏览器）；bounds 为 null 时隐藏。
 * `windowKey` = 目标窗口键（缺省 = 主窗口）；分离窗必须传自己的键（裁定 6）。
 */
export function hostSetViewport(bounds: HostViewportBounds | null, windowKey?: string): void {
  requireHost().setViewport(bounds, windowKey || MAIN_WINDOW_KEY)
}

/** 跑一次包内页面观察（observations → 宿主捕获网络事件 → page.observe(context)） */
export async function hostRunObserve(
  packageId: string,
  pageId?: string,
  url?: string
): Promise<HostCommandResult> {
  const h = requireHost()
  const runtime = packageRuntime(packageId)
  if (url?.trim()) await h.open(url.trim())
  return runPageObserve(runtime, pageId?.trim() || undefined, h)
}

/** 宿主当前状态（页面信息 + 摆放位置） */
export function hostStatus(): HostStatus {
  return requireHost().status()
}

/** C59 环 3：最近一次真实导航事件（did-navigate / did-navigate-in-page 主帧）解析出的挂载包 */
export function hostNavigationMount(): { tabId: number; url: string; packageId: string | null } | null {
  return requireHost().navigationMount()
}

/* ------------------------------------------------------------------
 * C9 · 浏览器面板（分离窗口 / 工具栏）
 * ------------------------------------------------------------------ */

/** 面板全量快照 */
export function hostPanelSnapshot(): BrowserPanelSnapshot {
  return requireHost().panelSnapshot()
}

/** 当前面板模式 */
export function hostPanelMode(): BrowserPanelMode {
  return requireHost().panelMode()
}

/** 设置面板模式 */
export function hostSetPanelMode(mode: BrowserPanelMode): void {
  requireHost().setPanelMode(mode)
}

/** 分离窗置顶态 */
export function hostPanelAlwaysOnTop(): boolean {
  return requireHost().panelAlwaysOnTop()
}

/** 设置分离窗置顶态 */
export function hostSetPanelAlwaysOnTop(value: boolean): void {
  requireHost().setPanelAlwaysOnTop(value)
}

/**
 * 把标签页 view 换父到另一个窗口（换父不重载 ⇒ 登录态天然共享，裁定 2 / 10）。
 */
export function hostAttachViewsTo(win: BrowserWindow, windowKey: string): void {
  requireHost().attachViewsTo(win, windowKey)
}

/* ------------------------------------------------------------------
 * 标签页（第九十五阶段：工作台）
 * ------------------------------------------------------------------ */

/** 全部标签页（按打开顺序稳定排列；活动页由 active 字段标记，第一百一十阶段） */
export function hostTabs(): HostTabInfo[] {
  return requireHost().tabs()
}

/** 新开标签页并激活（typed=地址栏键入提交，第一百零八阶段历史强信号） */
export async function hostOpenTab(
  url: string,
  opts?: { typed?: boolean }
): Promise<HostTabInfo[]> {
  const target = url.trim()
  if (!target) throw new Error('URL 不能为空')
  await requireHost().openTab(target, opts)
  return requireHost().tabs()
}

/** 关掉一个标签页 */
export function hostCloseTab(tabId: number): HostTabInfo[] {
  return requireHost().closeTab(tabId)
}

/** 切换活动标签页 */
export function hostSwitchTab(tabId: number): HostTabInfo[] {
  return requireHost().switchTab(tabId)
}

/** 第一百四十八阶段：拖拽排序（对齐达笔 gs()/sT()/Us()） */
export function hostReorderTabs(order: number[]): HostTabInfo[] {
  return requireHost().reorderTabs(order)
}

/* ------------------------------------------------------------------
 * 标签页右键菜单的动作（第一百二十阶段 · 对齐达笔 browser-ctx-menu）
 * ------------------------------------------------------------------ */

/** 刷新指定标签页（右键菜单「重新加载」作用于被右击的那个页） */
export function hostReloadTab(tabId: number): HostTabInfo[] {
  return requireHost().reloadTab(tabId)
}

/** 固定 / 取消固定标签页（达笔 setPinned：只打标记，不改顺序） */
export function hostSetTabPinned(tabId: number, pinned: boolean): HostTabInfo[] {
  return requireHost().setTabPinned(tabId, pinned === true)
}

/** 静音 / 取消静音标签页（达笔 setMuted） */
export function hostSetTabMuted(tabId: number, muted: boolean): HostTabInfo[] {
  return requireHost().setTabMuted(tabId, muted === true)
}

/** 在活动页里导航 */
export async function hostNavigate(url: string, typed?: boolean): Promise<HostTabInfo[]> {
  const target = url.trim()
  if (!target) throw new Error('URL 不能为空')
  return requireHost().navigate(target, { typed: typed === true })
}

/** 地址栏联想：查访问历史（第一百零八阶段 · 对齐达笔 omnibox；书签在渲染侧合并） */
export function hostHistorySuggest(query: string, limit?: number): ReturnType<typeof historySuggestFn> {
  return historySuggestFn(typeof query === 'string' ? query : '', typeof limit === 'number' ? limit : 8)
}

/**
 * 历史记录列表（第一百二十一阶段 · 对齐达笔 history:query / 历史记录页）。
 * 只读本地存储，零网络。
 */
export function hostHistoryList(query?: string): ReturnType<typeof historyListFn> {
  return historyListFn(typeof query === 'string' ? query : '')
}

/**
 * 删除指定地址的历史条目（第一百二十一阶段 · 对齐达笔 history:remove 的 URL 级删除）。
 * 返回实际删掉的条数。
 */
export function hostHistoryRemove(urls?: string[]): number {
  return removeHostHistory(Array.isArray(urls) ? urls : [])
}

/* ------------------------------------------------------------------
 * 下载内容页（第一百二十二阶段 · 对齐达笔 browser-downloads）
 * ------------------------------------------------------------------ */

/** 下载记录列表：只读本地存储，零网络 */
export function hostDownloadsList(query?: string) {
  return listHostDownloads(typeof query === 'string' ? query : '')
}

/** 删除下载记录（不删文件），返回实际删掉的条数 */
export function hostDownloadsRemove(ids?: number[]): number {
  return removeHostDownloads(Array.isArray(ids) ? ids : [])
}

/** 用系统默认程序打开已下载文件（shell.openPath 空串 = 成功）；未知 id → false */
export async function hostDownloadsOpen(id?: number): Promise<boolean> {
  const savePath = typeof id === 'number' ? getHostDownloadSavePath(id) : null
  if (!savePath) return false
  try {
    const err = await shell.openPath(savePath)
    return err === ''
  } catch {
    return false
  }
}

/** 在文件夹中显示（shell.showItemInFolder）；未知 id → false */
export function hostDownloadsReveal(id?: number): boolean {
  const savePath = typeof id === 'number' ? getHostDownloadSavePath(id) : null
  if (!savePath) return false
  try {
    shell.showItemInFolder(savePath)
    return true
  } catch {
    return false
  }
}

/* ------------------------------------------------------------------
 * 删除浏览数据（第一百一十八阶段 · 对齐达笔 clear-data 弹窗）
 * ------------------------------------------------------------------ */

/**
 * 执行一次「删除浏览数据」。
 * partition 集合 = 所有宿主 profile 的 partition + 各标签页独立 partition（第九十六阶段多账号）。
 * 只清浏览器线的数据，不碰宿主应用自身的默认 session。
 *
 * 偏好持久化（第一百一十九阶段 · 对齐达笔）：**在执行前**把这次的勾选状态落盘
 * （达笔 `clearBrowsingData` 开头就是 `clearDataPrefs.set({...})`）→ 下次打开弹窗预填上次的选择。
 */
export async function hostClearData(req: unknown): Promise<ClearDataResult> {
  const h = requireHost()
  const partitions = new Set<string>()
  for (const p of listHostProfiles()) partitions.add(p.partition)
  for (const t of h.tabs()) partitions.add(t.partition)
  const activeUrl = h.status().info.url ?? null
  const normalized = normalizeClearDataRequest(req)
  saveHostClearDataPrefs(prefsFromClearDataRequest(normalized))
  return clearBrowsingData({ partitions: [...partitions], activeUrl }, normalized)
}

/** 读「删除浏览数据」的偏好（第一百一十九阶段 · 渲染侧打开弹窗时预填） */
export function hostClearDataPrefs(): ClearDataPrefs {
  return loadHostClearDataPrefs()
}

/** 后退 */
export function hostGoBack(): HostTabInfo[] {
  return requireHost().goBack()
}

/** 前进 */
export function hostGoForward(): HostTabInfo[] {
  return requireHost().goForward()
}

/** 刷新活动页 */
export function hostReload(): HostTabInfo[] {
  return requireHost().reload()
}

/** 停止加载活动页 */
export function hostStop(): HostTabInfo[] {
  return requireHost().stop()
}

/* ------------------------------------------------------------------
 * 页内查找（第一百一十二阶段 · 对齐达笔 findNext / findPrev）
 * ------------------------------------------------------------------ */

/** 在活动页里查找文本（restart=true 另起会话；forward=false 往回找） */
export function hostFindInPage(
  text: string,
  opts?: { forward?: boolean; restart?: boolean }
): boolean {
  return requireHost().findInPage(text, opts)
}

/** 停止查找并清除高亮 */
export function hostStopFindInPage(): boolean {
  return requireHost().stopFindInPage()
}

/* ------------------------------------------------------------------
 * 持续观察（poll 订阅式持续刷新）
 *
 * dabi 的 poll 观察器是持续刷新的（侧栏随页面联动），这里把它补上：
 * 启动一个常驻子进程，按包内 intervalMs 循环调用 page.observe，
 * 每轮产出一条**增量**事件进宿主事件总线 —— 界面增量更新、agent 长轮询取走。
 * ------------------------------------------------------------------ */

interface WatchEntry {
  watch: HostWatch
  handle: ContinuousObserveHandle
  stopped: boolean
}

const watches = new Map<string, WatchEntry>()
let watchSeq = 0

/** 当前所有持续观察 */
export function hostListWatches(): HostWatch[] {
  return [...watches.values()].map((entry) => entry.watch)
}

/** 启动一个持续观察（poll 订阅） */
export async function hostStartWatch(packageId: string, pageId?: string): Promise<HostWatch[]> {
  const h = requireHost()
  const runtime = packageRuntime(packageId)
  const page = pageId?.trim() || undefined
  const watchId = `w-${Date.now().toString(36)}-${++watchSeq}`
  await h.enableNetworkCapture()
  const entry: WatchEntry = {
    watch: {
      watchId,
      packageId,
      pageId: page,
      startedAt: new Date().toISOString(),
      eventCount: 0
    },
    handle: null as unknown as ContinuousObserveHandle,
    stopped: false
  }
  entry.handle = startContinuousObserve(runtime, page, h, (value, observationId) => {
    entry.watch.eventCount += 1
    pushHostEvent({
      kind: 'observe',
      packageId,
      pageId: page,
      observationId,
      value
    })
  })
  watches.set(watchId, entry)
  void entry.handle.done.then((result) => {
    if (entry.stopped) return
    // 一条都没产出 = 子进程自己退了（包里没有 poll 观察器 / 异常），留一条错误事件
    if (entry.watch.eventCount === 0) {
      const payload = result?.value as Record<string, unknown> | undefined
      const detail =
        payload && typeof payload === 'object' && typeof payload.error === 'string'
          ? payload.error
          : '持续观察已结束'
      pushHostEvent({ kind: 'observe', packageId, pageId: page, value: { error: detail } })
    }
    watches.delete(watchId)
  })
  return hostListWatches()
}

/** 停掉一个持续观察 */
export function hostStopWatch(watchId: string): HostWatch[] {
  const entry = watches.get(watchId)
  if (!entry) return hostListWatches()
  entry.stopped = true
  entry.handle.stop()
  watches.delete(watchId)
  return hostListWatches()
}

/** 长轮询等下一个增量事件（超时返回 null，不是错误） */
export async function hostNextEvent(sinceSeq: number, timeoutMs: number): Promise<HostEvent | null> {
  return waitHostEvent(sinceSeq, timeoutMs)
}

/**
 * 回放历史事件（第十阶段：事件落盘后，崩了/重启了也能把之前观察到的数据取回来）。
 */
export function hostReplayEvents(
  filter: HostEventFilter & { limit?: number }
): HostEvent[] {
  return replayHostEvents(filter)
}

/** 事件日志概况（落盘目录 / 覆盖天数 / 总条数 / 保留策略） */
export function hostEventLogInfo(): HostEventLogInfo {
  return hostEventLogInfoRaw()
}

/**
 * 事件汇总（第十一阶段）：按平台包 / 类型 / 天聚合。
 * agent 想知道「哪个包产了多少事件」时用这个，而不是把几千条原始事件拉进上下文。
 *
 * 第十三阶段加了 bucket：趋势分桶粒度（'day' 默认 / 'hour'）。
 */
export function hostEventSummary(
  filter: HostEventFilter = {},
  options: { bucket?: HostEventTrendBucket } = {}
): HostEventSummary {
  return summarizeHostEvents(filter, options)
}

/**
 * 导出已落盘的事件到文件（第十二阶段）。
 * 过滤语义与回放 / 汇总完全一致；导出物落在 <userData>/host-events/exports/。
 */
export function hostExportEvents(
  filter: HostEventFilter = {},
  options: HostEventExportOptions = {}
): HostEventExportResult {
  return exportHostEventsRaw(filter, options)
}

/**
 * 列出导出物（第十四阶段：导出物清理入口）。
 * 程序绝不自动删导出物 —— 这里只是让界面能列出来，让用户自己决定删哪个。
 */
export function hostEventExports(): { dir: string; files: HostEventExportFile[] } {
  return { dir: hostEventExportDir(), files: listHostEventExportsRaw() }
}

/** 删除一个导出物（精确文件名；禁通配符 / 批量）。只有用户明确点了「删除」才会走到这。 */
export function hostRemoveEventExport(name: string): boolean {
  return removeHostEventExportRaw(name)
}

/** 信任规则分组（本次会话 / 永久） */
export function hostGuardRuleGroups(): GuardRuleGroups {
  return guardRuleGroups()
}

/** 清空本次会话的信任规则（返回清掉几条） */
export function hostClearSessionGuardRules(): number {
  return clearSessionGuardRules()
}

/**
 * 按「站点 + 可选路径」移除信任规则（返回移除条数）。
 * 不给 path = 清掉该站点全部规则（session + persistent）。
 */
export function hostRemoveGuardRules(
  host: string,
  path?: string,
  scope: 'session' | 'persistent' | 'all' = 'all'
): number {
  return removeGuardRules(host, path, scope)
}

/* ------------------------------------------------------------------
 * 店铺登录态 profile（第十五阶段）
 *
 * 一个 profile = 一个独立 partition；切换 profile = 换 partition + 重建宿主页面。
 * 默认 profile 沿用第十阶段的 `persist:ecclaw-host`（已有登录态不受影响）。
 * ------------------------------------------------------------------ */

/** 全部 profile + 当前激活 id */
export function hostProfiles(): HostProfileState {
  return getProfileState()
}

/** 新建一个 profile（= 一个新的空 partition；不碰任何已有 partition 的数据） */
export function hostCreateProfile(name: string): HostProfileState {
  createHostProfile(name)
  return getProfileState()
}

/** 切换当前 profile：换 partition 并重建宿主页面（当前页面会被关闭） */
export async function hostUseProfile(id: string): Promise<HostProfileState> {
  const profile = setActiveProfile(id)
  await requireHost().usePartition(profile.partition)
  return getProfileState()
}

/**
 * 移除一个 profile 的配置记录。
 * **不删**磁盘上的登录数据（那是用户文件，删除权在用户手上）；
 * 删的是当前 profile 时激活项复位到默认 profile，宿主 partition 一并切回去。
 */
export async function hostRemoveProfile(id: string): Promise<HostProfileState> {
  // 第九十六阶段：移除前先记住它的 partition —— 账号没了，它那个分区的标签页要收掉
  // （**只关页面，不删磁盘登录数据**）。
  const before = getProfileState().profiles.find((p) => p.id === id)
  const removed = removeHostProfile(id)
  if (!removed) throw new Error('未找到该店铺，或内置默认店铺不可移除')
  if (before) requireHost().closeTabsOfPartition(before.partition)
  await requireHost().usePartition(getActiveProfile().partition)
  return getProfileState()
}

/* ------------------------------------------------------------------
 * 账号（第九十六阶段：多账号同时保活）
 *
 * 达笔逆向结论（见 handoff-ecclaw-phase96-wip-2026-11-20.md）：
 * 达笔的「商家账号」= 每个账号一个持久化 partition（persist:browser-merchant-login-*），
 * 各账号各开自己的后台页面，**同时在线**；登录态用淘宝系信号 cookie 判定。
 * ecclaw 复用第十五阶段的 profile（= partition）做账号，只是把「一次只能激活一个」
 * 放宽成「多账号并行在线」。
 * ------------------------------------------------------------------ */

/** 淘宝系登录信号 cookie（达笔同款：sgcookie / unb / wk_unb） */
const LOGIN_SIGNAL_COOKIES = new Set(['sgcookie', 'unb', 'wk_unb'])

/**
 * 判定某个分区里有没有淘宝系登录态（只读 cookie，**不发任何网络请求**）。
 * 读不到（分区还没建 / cookie 读失败）→ 'unknown'，不假装「没登录」。
 */
async function loginStateOf(partition: string): Promise<'logged-in' | 'logged-out' | 'unknown'> {
  try {
    const ses = session.fromPartition(partition)
    const cookies = await ses.cookies.get({ url: 'https://www.taobao.com' })
    if (cookies.some((c) => LOGIN_SIGNAL_COOKIES.has(c.name) && !!c.value)) return 'logged-in'
    return 'logged-out'
  } catch {
    return 'unknown'
  }
}

/* ------------------------------------------------------------------
 * 淘宝身份（第一百零三阶段：账号卡片显示真实登录昵称）
 *
 * 达笔逆向结论（`dist-electron/electron/main.js` 的 `identity2(cookies)`）：
 * 达笔用**一组 cookie** 派生「这是哪个淘宝账号」——
 *   · 域白名单：taobao.com / login.taobao.com / tmall.com / login.tmall.com；
 *   · 账号 id：优先 `wk_unb`，否则 `unb`（只在 taobao.com 系域里找）；
 *   · 昵称：优先 `lid`，否则 `dnk` → `tracknick` → `_nk_`，URL 解码后去重；
 *   · 昵称候选**不唯一**（一个分区混了多个账号）→ 认不出，不猜。
 * 达笔商家账号卡的「登录账号：{sellerNick}」用的是页面内注入的店铺身份，
 * ecclaw 没有插件场景也没有云端账号表，只能用**同一套 cookie 派生**出昵称（纯本地、零网络）。
 * ------------------------------------------------------------------ */

/** 达笔 identity2 同款：淘宝系登录 cookie 域白名单 */
const IDENTITY_COOKIE_DOMAINS = new Set(['taobao.com', 'login.taobao.com', 'tmall.com', 'login.tmall.com'])

/** 达笔 identity2 同款：昵称候选 cookie 顺序（`lid` 优先，命中了就不用这组） */
const NICK_COOKIE_NAMES = ['dnk', 'tracknick', '_nk_']

/** 从淘宝系 cookie 派生的账号身份 */
export interface TaobaoIdentity {
  /** 账号 id（unb / wk_unb）；候选不唯一或没有 → null */
  id: string | null
  /** 登录昵称；候选不唯一或没有 → null（**不猜**） */
  nick: string | null
}

/**
 * 达笔 `identity2(cookies)` 同款算法：从淘宝系 cookie 派生账号身份。
 * 纯函数（便于自测）；**只读 cookie，不发任何网络请求**。
 */
export function taobaoIdentityOf(cookies: Cookie[]): TaobaoIdentity {
  const domainOf = (c: Cookie): string => (c.domain || '').replace(/^\./, '').toLowerCase()
  const applicable = cookies.filter((c) => IDENTITY_COOKIE_DOMAINS.has(domainOf(c)))
  const values = (name: string, list: Cookie[] = applicable): string[] => [
    ...new Set(list.filter((c) => c.name === name).map((c) => (c.value || '').trim()).filter(Boolean))
  ]
  const taobao = applicable.filter((c) => domainOf(c).endsWith('taobao.com'))
  const modern = values('wk_unb', taobao)
  const ids = modern.length ? modern : values('unb', taobao)
  const loginNames = values('lid')
  const nicks = [
    ...new Set(
      (loginNames.length ? loginNames : NICK_COOKIE_NAMES.flatMap((n) => values(n)))
        .map((v) => {
          try {
            return decodeURIComponent(v).trim()
          } catch {
            return v.trim()
          }
        })
        .filter(Boolean)
    )
  ]
  return { id: ids.length === 1 ? ids[0] : null, nick: nicks.length === 1 ? nicks[0] : null }
}

/**
 * 读分区 cookie → 派生真实淘宝昵称（只读、零网络）。
 * 读不到（分区还没建 / cookie 读失败）→ null（不假装「没登录」，只是认不出昵称）。
 */
async function taobaoNickOf(partition: string): Promise<string | null> {
  try {
    const ses = session.fromPartition(partition)
    const cookies = await ses.cookies.get({})
    return taobaoIdentityOf(cookies).nick
  } catch {
    return null
  }
}

/** 账号清单（profile + 登录态判定 + 真实淘宝昵称） */
export async function hostAccounts(): Promise<HostAccount[]> {
  const state = getProfileState()
  const out: HostAccount[] = []
  for (const p of state.profiles) {
    const nick = await taobaoNickOf(p.partition)
    out.push({
      id: p.id,
      name: p.name,
      partition: p.partition,
      builtin: p.builtin,
      active: p.id === state.activeId,
      loginState: await loginStateOf(p.partition),
      ...(nick ? { taobaoNick: nick } : {})
    })
  }
  return out
}

/**
 * 在指定账号的登录态分区里新开标签页 —— 多账号同时在线的关键动作。
 * 不改默认账号（默认账号只影响「无账号上下文的新标签页」）。
 */
export async function hostOpenAccountTab(profileId: string, url: string): Promise<HostTabInfo[]> {
  const target = url.trim()
  if (!target) throw new Error('URL 不能为空')
  const profile = getProfileState().profiles.find((p) => p.id === profileId)
  if (!profile) throw new Error(`未找到账号：${profileId}`)
  await requireHost().openTab(target, { partition: profile.partition })
  return requireHost().tabs()
}

/** 提取当前活动页正文（喂给 Agents 对话） */
export async function hostExtractContent(): Promise<HostContentExtract> {
  return requireHost().extractContent()
}

/**
 * 达笔式 saveMarkdown（第九十八阶段）：把当前活动页正文存成 `.md` 落文件库。
 *
 * 达笔的形状（`browser/private-browser-bridge.js` 的 `saveMarkdown` 动作）：
 * `article.contentHtml → htmlToMarkdown → .md`，文件头是 `# 标题` + 元信息行 + `---` + 正文。
 * ecclaw 的正文来自第九十七阶段的 `extractContent()`（结构化 Markdown；
 * 渲染不出时降级 innerText 纯文本 —— 与达笔 `contentHtml || contentText` 的兜底一致）。
 */
export async function hostSavePageMarkdown(): Promise<HostSavedMarkdown> {
  const content = await requireHost().extractContent()
  if (!content.text.trim()) throw new Error('没有要保存的 Markdown 内容')
  const title = (content.title ?? '').trim() || content.url || '未命名页面'
  const markdown = buildSavedMarkdown({
    title,
    url: content.url,
    body: content.text,
    savedAt: localStamp()
  })
  const file = saveMarkdownFile(title, markdown)
  return { file, format: content.format, title, url: content.url }
}

/** 本地时间戳（落盘文件头里的「保存时间」，可读优先于 ISO） */
function localStamp(): string {
  const d = new Date()
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

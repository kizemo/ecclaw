/**
 * C9 · 分离窗口（浏览器面板脱离主窗口）的渲染侧脚本。
 *
 * 形态：第二个渲染入口 `browser-detached.html`（对齐达笔 detached 面板）。
 * 状态：全部来自主进程单点广播的面板全量快照（裁定 7 / 9）——
 * 本文件**不持有自己的状态层**，只把快照画出来。
 *
 * 同步范围（裁定 8）：标签页列表 + 分组 + activeTab + 模式 + 置顶。
 * 设置项不广播（裁定 8）—— 本文件读不到、也不需要设置项。
 *
 * 登录态 / partition 不参与同步（裁定 10）：标签页 view 是换父过来的，
 * webContents 没重建 ⇒ 登录态天然共享。
 *
 * 所有文本一律走 textContent，绝不拼 innerHTML。
 */

import { api } from '../api'
import { applyUiPrefs, readBootPrefs } from '../ui-prefs'
import { tabGroupKey } from '../lib/tab-groups'
import type {
  BrowserPanelSnapshot,
  EcclawApi,
  HostFindResult,
  HostTabInfo
} from '../../electron/shared/types'

/* ------------------------------------------------------------------
 * 启动参数
 * ------------------------------------------------------------------ */

/** 本窗口键（主进程在 URL 上挂的 win=…；缺省 detached） */
const WINDOW_KEY = ((): string => {
  try {
    return new URLSearchParams(location.search).get('win') || 'detached'
  } catch {
    return 'detached'
  }
})()

/** 主题（首帧就位，避免闪一下默认样式） */
const THEME: 'dark' | 'light' =
  ((): 'dark' | 'light' => {
    try {
      return new URLSearchParams(location.search).get('theme') === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })()

document.documentElement.dataset.theme = THEME
applyUiPrefs(readBootPrefs(location.search))

/* ------------------------------------------------------------------
 * DOM
 * ------------------------------------------------------------------ */

function pick<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null
}

const tabStrip = pick<HTMLDivElement>('tab-strip')
const navBar = pick<HTMLDivElement>('nav-bar')
const viewportBox = pick<HTMLDivElement>('wb-viewport')
const backBtn = pick<HTMLButtonElement>('btn-back')
const forwardBtn = pick<HTMLButtonElement>('btn-forward')
const reloadBtn = pick<HTMLButtonElement>('btn-reload')
const urlInput = pick<HTMLInputElement>('wb-url-input')
const pinBtn = pick<HTMLButtonElement>('btn-pin-on-top')
const mergeBtn = pick<HTMLButtonElement>('btn-detach-merge')
// C10 · R6：页内查找条（在流横条，复用主窗 wb-find testid 族）
const findBar = pick<HTMLDivElement>('wb-find')
const findInput = pick<HTMLInputElement>('wb-find-input')
const findCountEl = pick<HTMLSpanElement>('wb-find-count')
const findPrevBtn = pick<HTMLButtonElement>('btn-find-prev')
const findNextBtn = pick<HTMLButtonElement>('btn-find-next')
const findCloseBtn = pick<HTMLButtonElement>('btn-find-close')
// C12 · 窗口按钮组（红绿灯）+ 停止加载按钮
const winCloseBtn = pick<HTMLButtonElement>('btn-window-close')
const winMinimizeBtn = pick<HTMLButtonElement>('btn-window-minimize')
const winZoomBtn = pick<HTMLButtonElement>('btn-window-zoom')
const stopBtn = pick<HTMLButtonElement>('btn-stop')

/* ------------------------------------------------------------------
 * C12 · 窗口控件（红绿灯组）
 *
 * 分离窗 frame:false ⇒ 系统标题栏不存在 ⇒ 用户原本无法最小化/最大化，
 * 唯一能点的是「合并回主窗口」。这里补上窗口级操作入口（达笔 `dw` 组件口径）。
 * ------------------------------------------------------------------ */

/**
 * 分离窗窗口控件的跨桥契约类型。
 *
 * 就地声明而非从 `electron/shared/types.ts` 引：`EcclawApi` 里没有 `window` 组，
 * 而阶段二写集不含 types.ts ⇒ 两侧同名同形，改一处必须同步另一处
 * （见 `electron/preload/index.ts` 的同名接口）。
 */
interface DetachedWindowControls {
  minimize(): Promise<void>
  toggleMaximize(): Promise<void>
  toggleFullscreen(): Promise<void>
  close(): Promise<void>
}

/** 窗口控件桥（主进程按 event.sender 解析发起窗口 ⇒ 只作用于本窗） */
const windowCtl = (api as EcclawApi & { window: DetachedWindowControls }).window

/**
 * 窗口聚焦态 → `data-window-focus`（红绿灯聚焦彩色 / 失焦降灰）。
 * 达笔口径：失焦时三色圆点统一灰化。
 */
function syncWindowFocus(): void {
  const focused = typeof document.hasFocus === 'function' ? document.hasFocus() : true
  document.documentElement.setAttribute('data-window-focus', focused ? '1' : '0')
}

window.addEventListener('focus', syncWindowFocus)
window.addEventListener('blur', syncWindowFocus)
syncWindowFocus()

/* ------------------------------------------------------------------
 * 状态（只存快照，不造状态层）
 * ------------------------------------------------------------------ */

/** 最近一次收到的面板快照 */
let snapshot: BrowserPanelSnapshot | null = null

/** 地址栏当前内容（用户正在编辑时不许被快照覆写） */
let urlEditing = false

/**
 * 地址栏输入 → 可导航的 URL。
 *
 * 口径与 `src/views/Workbench.tsx` 的 `normalizeUrl` 一致（只做 URL，不做搜索引擎）。
 * 这里单独写一份是为了不把 React 工作台整个打进分离窗的产物里。
 */
function normalizeUrl(raw: string): string {
  const t = raw.trim()
  if (!t) return ''
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) return t
  if (/^(about|data|blob|file|chrome|devtools):/i.test(t)) return t
  if (/^localhost(:\d+)?(\/.*)?$/i.test(t)) return `http://${t}`
  if (/^\d{1,3}(\.\d{1,3}){3}(:\d+)?(\/.*)?$/.test(t)) return `http://${t}`
  if (t.includes('.') && !t.includes(' ')) return `https://${t}`
  return ''
}

/* ------------------------------------------------------------------
 * 渲染
 * ------------------------------------------------------------------ */

/**
 * 标签页 → 分组 id。
 *
 * C11：运行时归属（`snap.tabGroupOf` 的 tabId→groupId）优先 —— 导航改 URL 也不会掉组；
 * 缺运行时归属则回退到派生键（partition+url，口径与 src/lib/tab-groups.ts 一致）对拍（J6 旧行为）。
 */
function groupIdOfTab(
  tab: HostTabInfo,
  entries: Map<string, string>,
  tabGroupOf?: Record<number, string>
): string | null {
  const runtime = tabGroupOf?.[tab.tabId]
  if (runtime) return runtime
  const gid = entries.get(tabGroupKey(tab.partition, tab.url))
  return gid ?? null
}

/** 建一个标签按钮 */
function tabButton(tab: HostTabInfo, groupId: string | null): HTMLButtonElement {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = tab.active ? 'wb-tab active' : 'wb-tab'
  if (groupId) b.classList.add('in-group')
  b.setAttribute('data-testid', `wb-tab-${tab.tabId}`)
  b.setAttribute('data-tab-id', String(tab.tabId))
  if (groupId) b.setAttribute('data-group-id', groupId)
  b.title = tab.title || tab.url
  b.addEventListener('click', () => {
    void api.host.switchTab(tab.tabId)
  })
  const title = document.createElement('span')
  title.className = 'wb-tab-title'
  title.textContent = tab.title || tab.url || '新标签页'
  b.appendChild(title)
  return b
}

/** 建一个分组徽标 */
function groupChip(
  groupId: string,
  name: string,
  color: string,
  count: number
): HTMLButtonElement {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = `wb-group-chip group-${color}`
  b.setAttribute('data-testid', `wb-group-chip-${groupId}`)
  b.setAttribute('data-group-id', groupId)
  const dot = document.createElement('span')
  dot.className = 'wb-group-dot'
  const label = document.createElement('span')
  label.className = 'wb-group-name'
  label.textContent = name || '未命名分组'
  const cnt = document.createElement('span')
  cnt.className = 'wb-group-count'
  cnt.textContent = String(count)
  b.appendChild(dot)
  b.appendChild(label)
  b.appendChild(cnt)
  return b
}

/** 画标签条（分组徽标 + 标签按钮；组内标签连着排） */
function renderTabs(snap: BrowserPanelSnapshot): void {
  if (!tabStrip) return
  tabStrip.textContent = ''
  const entries = new Map<string, string>()
  for (const e of snap.groupEntries) entries.set(e.key, e.groupId)
  // C11：定义优先取运行时 groups（主进程已在有缓存时用运行时值填充 snap.groups）；
  // 无缓存时 snap.groups 仍是盘上定义 → 行为不变。
  const groups = new Map<string, BrowserPanelSnapshot['groups'][number]>()
  for (const g of snap.groups) groups.set(g.id, g)
  const runtimeGroupOf = snap.tabGroupOf

  const emitted = new Set<string>()
  for (const tab of snap.tabs) {
    const gid = groupIdOfTab(tab, entries, runtimeGroupOf)
    if (!gid) {
      tabStrip.appendChild(tabButton(tab, null))
      continue
    }
    if (emitted.has(gid)) continue
    emitted.add(gid)
    const g = groups.get(gid)
    const members = snap.tabs.filter((t) => groupIdOfTab(t, entries, runtimeGroupOf) === gid)
    tabStrip.appendChild(groupChip(gid, g?.name ?? '', g?.color ?? 'grey', members.length))
    for (const m of members) tabStrip.appendChild(tabButton(m, gid))
  }
}

/** 画导航条（后退 / 前进可用性 + 地址栏 + 置顶态 + 加载中切「停止」） */
function renderBar(snap: BrowserPanelSnapshot): void {
  const active = snap.tabs.find((t) => t.active) ?? null
  if (backBtn) backBtn.disabled = !active?.canGoBack
  if (forwardBtn) forwardBtn.disabled = !active?.canGoForward
  if (urlInput && !urlEditing) {
    urlInput.value = !active || active.url === 'about:blank' ? '' : active.url
  }
  // C12：加载中把「刷新」换成「停止」（达笔 nav-bar 同款；宿主 host:stop 已存在）
  const loading = active?.loading === true
  if (reloadBtn) reloadBtn.hidden = loading
  if (stopBtn) stopBtn.hidden = !loading
  if (pinBtn) {
    pinBtn.textContent = snap.alwaysOnTop ? '已置顶' : '置顶'
    pinBtn.setAttribute('data-always-on-top', String(snap.alwaysOnTop))
    // C12：置顶按钮补无障碍属性（达笔 btn-pin-on-top 带 aria-pressed）
    pinBtn.setAttribute('aria-pressed', String(snap.alwaysOnTop))
  }
}

/** 应用一份快照 */
function applySnapshot(snap: BrowserPanelSnapshot): void {
  snapshot = snap
  // 模式感知：标签条挂 data-mode（裁定 12）
  if (tabStrip) tabStrip.setAttribute('data-mode', snap.mode)
  renderTabs(snap)
  renderBar(snap)
  handleSnapshotForFind(snap)
  reportViewport()
}

/* ------------------------------------------------------------------
 * 占位盒 → 主进程（按窗口分槽，裁定 6）
 * ------------------------------------------------------------------ */

/** 把占位盒的位置报给主进程（带本窗口键 ⇒ 两个窗口互不覆写） */
function reportViewport(): void {
  if (!viewportBox) return
  const rect = viewportBox.getBoundingClientRect()
  if (rect.width < 10 || rect.height < 10) {
    void api.host.setViewport(null, WINDOW_KEY)
    return
  }
  void api.host.setViewport(
    { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
    WINDOW_KEY
  )
}

/* ------------------------------------------------------------------
 * C10 · R6：页内查找条（达笔 popover ∪ 主窗 wb-find 语义）
 *
 * 链路零新增：invoke `host:find-in-page` / `host:find-stop`，订阅
 * `host:find-result` / `host:find-command`（主进程广播到所有宿主窗口）。
 * 分离窗与主窗同病：Chromium 续查在焦点扰动后会僵死 ⇒ 移植主窗的
 * stepFind 快路径 + 自愈。
 * ------------------------------------------------------------------ */

/** 120ms 防抖（达笔 Yi=120）：输入停手才查，键动作前先冲刷 */
const FIND_DEBOUNCE_MS = 120

let findOpen = false
let findQuery = ''
/** 当前命中序号 / 总数（走位要用最新值，不能用过期的 DOM） */
const findState = { index: 0, count: 0 }
/** 等待中的「下一次查找结果」回调（Chromium 每次查找只回一条） */
const findWaiters: Array<(r: HostFindResult) => void> = []
/** 正在走位中（连按 Ctrl+G 排队，不并发） */
let findStepping = false
/** 走位期间又按了 → 记下方向 */
let findPendingDir: boolean | null = null
/** 防抖定时器 */
let findTimer: number | null = null
/** IME 组字中（组字期间不查，compositionend 补发一次） */
let findComposing = false
/** 上一次快照的活动页 / 模式（变化 ⇒ 收掉查找条） */
let lastFindTabId: number | null = null
let lastFindMode: string | null = null

/** 重画查找条（显隐 / 计数 / 无结果红字） */
function renderFind(): void {
  if (!findBar) return
  const q = findQuery.trim()
  findBar.hidden = !findOpen
  findBar.classList.toggle('is-empty', q.length > 0 && findState.count === 0)
  if (findCountEl) {
    findCountEl.textContent = q ? `${findState.index}/${findState.count}` : ''
  }
  if (findInput && document.activeElement !== findInput) {
    // 用户切走时不抢焦点；仅在内容与状态不同步时回填
    if (findInput.value !== findQuery) findInput.value = findQuery
  }
}

function focusFindInput(): void {
  if (!findInput) return
  findInput.focus()
  findInput.select()
}

/** 打开查找条（Ctrl+F / 页面内 Ctrl+F 广播 / onFindCommand('open') 共用收口） */
function openFind(): void {
  findOpen = true
  renderFind()
  window.setTimeout(focusFindInput, 0)
}

/** 关闭查找条并清掉页面高亮 */
function closeFind(): void {
  if (findTimer !== null) {
    window.clearTimeout(findTimer)
    findTimer = null
  }
  findOpen = false
  findQuery = ''
  findState.index = 0
  findState.count = 0
  if (findInput) findInput.value = ''
  renderFind()
  void api.host.stopFindInPage()
}

/** 换关键词 → 另起一次会话（从头找）；主进程按 requestId 丢弃过期结果 */
function searchFind(raw: string): void {
  const q = raw.trim()
  findState.index = 0
  findState.count = 0
  renderFind()
  if (!q) {
    void api.host.stopFindInPage()
    return
  }
  void api.host.findInPage(q, { forward: true, restart: true })
}

/** 输入 → 120ms 防抖 */
function scheduleFind(raw: string): void {
  findQuery = raw
  renderFind()
  if (findTimer !== null) window.clearTimeout(findTimer)
  findTimer = window.setTimeout(() => {
    findTimer = null
    searchFind(findQuery)
  }, FIND_DEBOUNCE_MS)
}

/** 键动作前冲刷未决防抖（达笔同款） */
function flushFind(): void {
  if (findTimer === null) return
  window.clearTimeout(findTimer)
  findTimer = null
  searchFind(findQuery)
}

/** 发起一次查找并等 Chromium 回报（FIFO；超时按「没动」处理 → 交自愈） */
async function runFind(
  opts: { forward: boolean; restart: boolean },
  timeoutMs = 1500
): Promise<HostFindResult | null> {
  const q = findQuery.trim()
  if (!q) return null
  let onResult: (r: HostFindResult) => void = () => {}
  const waiter = new Promise<HostFindResult | null>((resolve) => {
    const timer = window.setTimeout(() => {
      const i = findWaiters.indexOf(onResult)
      if (i >= 0) findWaiters.splice(i, 1)
      resolve(null)
    }, timeoutMs)
    onResult = (r: HostFindResult): void => {
      window.clearTimeout(timer)
      resolve(r)
    }
    findWaiters.push(onResult)
  })
  const ok = await api.host.findInPage(q, opts)
  if (!ok) return null
  return await waiter
}

/**
 * 下一个 / 上一个命中（移植主窗 stepFind）：先试 Chromium 续查；
 * 序号对不上就自愈（另起会话 → 从新序号朝目标序号走位）。
 */
function stepFind(forward: boolean): void {
  const q = findQuery.trim()
  if (!q) return
  if (findStepping) {
    findPendingDir = forward
    return
  }
  findStepping = true
  void (async () => {
    try {
      let dir = forward
      for (;;) {
        const count = findState.count
        const cur = findState.index
        if (!count || !cur) break
        const expected = ((cur - 1 + (dir ? 1 : -1)) % count + count) % count + 1
        let r = await runFind({ forward: dir, restart: false })
        if (!r || r.activeIndex !== expected) {
          r = await runFind({ forward: true, restart: true })
          if (!r) break
          let guard = 0
          while (r.activeIndex !== expected && guard++ < count + 2) {
            const n = await runFind({ forward: r.activeIndex < expected, restart: false })
            if (!n || n.activeIndex === r.activeIndex) break
            r = n
          }
        }
        const next = findPendingDir
        findPendingDir = null
        if (next === null) break
        dir = next
      }
    } finally {
      findStepping = false
    }
  })()
}

/** 快照变化：切页 / 模式变化 ⇒ 收掉查找条（换父后命中位置语义不可靠） */
function handleSnapshotForFind(snap: BrowserPanelSnapshot): void {
  if (lastFindTabId !== null && snap.activeTabId !== lastFindTabId && findOpen) closeFind()
  if (lastFindMode !== null && snap.mode !== lastFindMode && findOpen) closeFind()
  lastFindTabId = snap.activeTabId
  lastFindMode = snap.mode
}

/* ---- 查找条事件接线 ---- */

findInput?.addEventListener('input', (e) => {
  const ev = e as InputEvent
  // IME 组字中不查（compositionend 补发）；主窗没有这层保护，分离窗按达笔口径补上
  if (ev.isComposing || findComposing) {
    findQuery = findInput.value
    renderFind()
    return
  }
  scheduleFind(findInput.value)
})

findInput?.addEventListener('compositionstart', () => {
  findComposing = true
})

findInput?.addEventListener('compositionend', () => {
  findComposing = false
  scheduleFind(findInput?.value ?? '')
})

findInput?.addEventListener('keydown', (e) => {
  // 组字中的按键不处理（keyCode 229 = IME 处理中，达笔同款）
  if (e.isComposing || e.keyCode === 229) return
  if (e.key === 'Enter') {
    e.preventDefault()
    e.stopPropagation()
    flushFind()
    stepFind(!e.shiftKey)
    return
  }
  if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    closeFind()
    return
  }
  if (e.ctrlKey && !e.altKey && !e.metaKey && (e.key === 'f' || e.key === 'F')) {
    e.preventDefault()
    e.stopPropagation()
    focusFindInput()
    return
  }
  if (e.ctrlKey && !e.altKey && !e.metaKey && (e.key === 'g' || e.key === 'G')) {
    e.preventDefault()
    e.stopPropagation()
    flushFind()
    stepFind(!e.shiftKey)
  }
})

findPrevBtn?.addEventListener('click', () => {
  flushFind()
  stepFind(false)
})

findNextBtn?.addEventListener('click', () => {
  flushFind()
  stepFind(true)
})

findCloseBtn?.addEventListener('click', () => {
  closeFind()
})

// 应用层键位（焦点不在输入框时；输入框内已由上面的 handler 处理并阻止冒泡）
window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.isComposing || e.keyCode === 229) return
  if (e.ctrlKey && !e.altKey && !e.metaKey && (e.key === 'f' || e.key === 'F')) {
    e.preventDefault()
    openFind()
    return
  }
  if (e.ctrlKey && !e.altKey && !e.metaKey && (e.key === 'g' || e.key === 'G')) {
    e.preventDefault()
    flushFind()
    stepFind(!e.shiftKey)
    return
  }
  if (e.key === 'Escape' && findOpen) {
    e.preventDefault()
    closeFind()
  }
})

/* ------------------------------------------------------------------
 * 事件接线
 * ------------------------------------------------------------------ */

backBtn?.addEventListener('click', () => {
  void api.host.goBack()
})

forwardBtn?.addEventListener('click', () => {
  void api.host.goForward()
})

reloadBtn?.addEventListener('click', () => {
  void api.host.reload()
})

// C12：停止加载（宿主 host:stop 已存在 ⇒ 零新 IPC 语义）
stopBtn?.addEventListener('click', () => {
  void api.host.stop()
})

/* ---- C12 · 窗口按钮组（红绿灯）接线 ---- */

// 关闭：语义 = 合并回主窗口（主进程侧复用分离窗既有的 merge 拦截，不销毁标签页）
winCloseBtn?.addEventListener('click', () => {
  void windowCtl.close()
})

// 最小化
winMinimizeBtn?.addEventListener('click', () => {
  void windowCtl.minimize()
})

// 缩放：达笔口径 —— Alt+点击 = 最大化，普通点击 = 全屏
winZoomBtn?.addEventListener('click', (e) => {
  const ev = e as MouseEvent
  if (ev.altKey) {
    void windowCtl.toggleMaximize()
    return
  }
  void windowCtl.toggleFullscreen()
})

urlInput?.addEventListener('focus', () => {
  urlEditing = true
})

urlInput?.addEventListener('blur', () => {
  urlEditing = false
  if (snapshot) renderBar(snapshot)
})

urlInput?.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return
  const url = normalizeUrl(urlInput.value)
  if (!url) return
  void api.host.navigate(url, true)
})

pinBtn?.addEventListener('click', () => {
  void api.browser.toggleAlwaysOnTop()
})

mergeBtn?.addEventListener('click', () => {
  void api.browser.merge()
})

window.addEventListener('resize', () => {
  reportViewport()
})

if (viewportBox) {
  const ro = new ResizeObserver(() => {
    reportViewport()
  })
  ro.observe(viewportBox)
}

/* ------------------------------------------------------------------
 * 订阅（主进程单点广播 → 两个窗口都收）
 * ------------------------------------------------------------------ */

// 面板快照（模式 / 标签页 / 分组 / 置顶）
api.browser.onPanelSnapshot((snap) => {
  applySnapshot(snap)
})

// C10 · R6：命中结果 → 计数（只认活动页）+ 唤醒走位等待者
api.host.onFindResult((r) => {
  const active = snapshot?.activeTabId ?? null
  if (active !== null && r.tabId !== active) return
  findState.index = r.activeIndex
  findState.count = r.matchCount
  renderFind()
  const w = findWaiters.shift()
  if (w) w(r)
})

// C10 · R6：页面内 Ctrl+F / Ctrl+G（主进程 before-input-event 广播）→ 开条 / 走位
api.host.onFindCommand((cmd) => {
  if (cmd === 'open') {
    openFind()
    return
  }
  flushFind()
  stepFind(cmd === 'next')
})

// 标签页变化（新增 / 关闭 / 切页 / 导航）—— 与主窗同一路广播
api.host.onTabUpdate((tabs) => {
  if (!snapshot) return
  applySnapshot({ ...snapshot, tabs })
})

// 首屏：先拉一次标签页（快照到达前的空窗）
void api.host.tabs().then((tabs) => {
  if (snapshot) return
  applySnapshot({
    mode: 'detached',
    alwaysOnTop: true,
    tabs,
    activeTabId: tabs.find((t) => t.active)?.tabId ?? null,
    groups: [],
    groupEntries: []
  })
})

// 首帧后再报一次位置（DOM 布局稳定后占位盒才有真实尺寸）
window.addEventListener('load', () => {
  reportViewport()
})

// 查找条初始态（HTML 里带 hidden；这里同步一次计数与红字状态）
renderFind()

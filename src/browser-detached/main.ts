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
import type { BrowserPanelSnapshot, HostTabInfo } from '../../electron/shared/types'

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

/** 标签页 → 分组 id（派生键口径与 src/lib/tab-groups.ts 一致） */
function groupIdOfTab(tab: HostTabInfo, entries: Map<string, string>): string | null {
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
  const groups = new Map<string, BrowserPanelSnapshot['groups'][number]>()
  for (const g of snap.groups) groups.set(g.id, g)

  const emitted = new Set<string>()
  for (const tab of snap.tabs) {
    const gid = groupIdOfTab(tab, entries)
    if (!gid) {
      tabStrip.appendChild(tabButton(tab, null))
      continue
    }
    if (emitted.has(gid)) continue
    emitted.add(gid)
    const g = groups.get(gid)
    const members = snap.tabs.filter((t) => groupIdOfTab(t, entries) === gid)
    tabStrip.appendChild(groupChip(gid, g?.name ?? '', g?.color ?? 'grey', members.length))
    for (const m of members) tabStrip.appendChild(tabButton(m, gid))
  }
}

/** 画导航条（后退 / 前进可用性 + 地址栏 + 置顶态） */
function renderBar(snap: BrowserPanelSnapshot): void {
  const active = snap.tabs.find((t) => t.active) ?? null
  if (backBtn) backBtn.disabled = !active?.canGoBack
  if (forwardBtn) forwardBtn.disabled = !active?.canGoForward
  if (urlInput && !urlEditing) {
    urlInput.value = !active || active.url === 'about:blank' ? '' : active.url
  }
  if (pinBtn) {
    pinBtn.textContent = snap.alwaysOnTop ? '已置顶' : '置顶'
    pinBtn.setAttribute('data-always-on-top', String(snap.alwaysOnTop))
  }
}

/** 应用一份快照 */
function applySnapshot(snap: BrowserPanelSnapshot): void {
  snapshot = snap
  // 模式感知：标签条挂 data-mode（裁定 12）
  if (tabStrip) tabStrip.setAttribute('data-mode', snap.mode)
  renderTabs(snap)
  renderBar(snap)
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

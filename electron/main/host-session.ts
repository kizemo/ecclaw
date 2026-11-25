import fs from 'node:fs'
import path from 'node:path'
import { paths } from './paths'

/**
 * 浏览器标签页会话持久化（第一百零五阶段 · 对齐达笔 panel session restore）。
 *
 * 探针铁证（达笔 app.asar 直读，`C:/Temp/ecclaw-verify/dabi-index.js`）：
 *   达笔把面板会话写进 localStorage（`setItem(<key>, JSON.stringify({...s, restored:d}))`），
 *   启动时读回并恢复（源码里有 `failed to restore panel session` 这条告警），
 *   恢复内容含 `{tabs, groups, activeTabId, mode, alwaysOnTop, internalPageBases}`。
 *   → **达笔的浏览器标签页跨重启是保留的**。
 *
 * ecclaw 的 `BrowserHost.tabMap` 此前是**纯内存**（进程退出即丢），
 * 用户开了一堆店铺后台页，重启应用后全没了 —— 与达笔不一致，属真实缺口。
 *
 * 落盘位置：`<openclawStateDir>/host-session.json`（与 `host-profiles.json` 同级同风格）。
 *
 * 红线：
 *   - **只落 URL 与登录态分区名**，不落 cookie / 标题 / 页面内容 —— 登录态本来就在 partition 里。
 *   - **只恢复 http/https**：`file:` / `javascript:` / `data:` 一律丢弃（恢复 = 自动打开页面，
 *     放行本地文件协议等于让磁盘上的文件在应用启动时被自动渲染，收益为零风险不小）。
 *   - **只恢复程序自己生成的 partition**（`persist:` 前缀白名单），不接受任意外部字符串。
 *   - 写盘用「临时文件 + rename」原子替换；写失败**不抛**（持久化失败不该拖垮宿主）。
 */

/** 会话里记的一个标签页 */
export interface HostSessionTab {
  /** 该页的地址（http/https） */
  url: string
  /** 该页绑定的登录态分区名 */
  partition: string
  /**
   * 该页是否被「固定」（第一百二十阶段 · 对齐达笔 `setPinned`）。
   * 达笔把固定状态放在标签页对象里，随 panel session 一起持久化 → 跨重启保留。
   */
  pinned?: boolean
  /**
   * 该页是否被「静音」（第一百二十阶段 · 对齐达笔 `setMuted`）。
   * 达笔载入新页时若 muted 会重新 `setAudioMuted(true)` → 静音跨导航有效。
   */
  muted?: boolean
}

/** 落盘的会话 */
export interface HostSession {
  version: 1
  /** 落盘时间（ISO） */
  savedAt: string
  /** 标签页（按创建顺序；不含标题 —— 标题重新加载后自然更新） */
  tabs: HostSessionTab[]
  /** 活动页下标（-1 = 没有活动页） */
  activeIndex: number
}

/** 标签页数量上限（与 `BrowserHost.MAX_TABS` 对齐） */
const MAX_SESSION_TABS = 12
/** 只接受 http/https */
const HTTP_URL_RE = /^https?:\/\//i
/** URL 长度上限（防御超长串） */
const MAX_URL_LEN = 2048
/** partition 白名单：宿主自己生成的持久化分区名 */
const PARTITION_RE = /^persist:[A-Za-z0-9._-]{1,64}$/

const sessionFile = (): string => path.join(paths.openclawStateDir(), 'host-session.json')

/** 空会话 */
function emptySession(): HostSession {
  return { version: 1, savedAt: '', tabs: [], activeIndex: -1 }
}

/** 校验单个标签页（不合格返回 null） */
function sanitizeTab(raw: unknown): HostSessionTab | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as { url?: unknown; partition?: unknown; pinned?: unknown; muted?: unknown }
  const url = typeof r.url === 'string' ? r.url.trim() : ''
  if (!url || url.length > MAX_URL_LEN) return null
  if (!HTTP_URL_RE.test(url)) return null
  const partition = typeof r.partition === 'string' ? r.partition : ''
  if (!PARTITION_RE.test(partition)) return null
  return { url, partition, pinned: r.pinned === true, muted: r.muted === true }
}

/**
 * 读会话（文件不存在 / 坏了 / 不合规 → 空会话，**不抛**）。
 *
 * 坏文件只会被丢掉一次（下次落盘就覆盖成好文件），不会让应用起不来。
 */
export function loadHostSession(): HostSession {
  try {
    const raw = fs.readFileSync(sessionFile(), 'utf8')
    const parsed = JSON.parse(raw) as Partial<HostSession>
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.tabs)) return emptySession()
    const tabs: HostSessionTab[] = []
    for (const t of parsed.tabs.slice(0, MAX_SESSION_TABS)) {
      const clean = sanitizeTab(t)
      if (clean) tabs.push(clean)
    }
    const activeIndex =
      typeof parsed.activeIndex === 'number' && Number.isInteger(parsed.activeIndex)
        ? Math.max(-1, Math.min(parsed.activeIndex, tabs.length - 1))
        : -1
    return {
      version: 1,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : '',
      tabs,
      activeIndex
    }
  } catch {
    return emptySession()
  }
}

/** 落盘会话（原子写；失败不抛） */
export function saveHostSession(session: HostSession): void {
  try {
    const tabs = session.tabs.slice(0, MAX_SESSION_TABS).map((t) => ({
      url: String(t.url ?? '').slice(0, MAX_URL_LEN),
      partition: String(t.partition ?? ''),
      pinned: t.pinned === true,
      muted: t.muted === true
    }))
    const payload: HostSession = {
      version: 1,
      savedAt: new Date().toISOString(),
      tabs,
      activeIndex:
        typeof session.activeIndex === 'number' ? Math.max(-1, Math.min(session.activeIndex, tabs.length - 1)) : -1
    }
    const file = sessionFile()
    fs.mkdirSync(path.dirname(file), { recursive: true })
    const tmp = `${file}.tmp`
    fs.writeFileSync(tmp, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    fs.renameSync(tmp, file)
  } catch {
    /* 落盘失败：会话保持「不恢复」，不拖垮宿主 */
  }
}

import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react'
import { api, type HostAccount, type HostTabInfo } from '../api'
import {
  IconArrowLeft,
  IconArrowRight,
  IconClose,
  IconHome,
  IconMore,
  IconPlus,
  IconReload
} from './icons'

/**
 * 工作台（第九十五阶段）—— 达笔「桌面」同款：内置浏览器 + 多标签 + 首页磁贴。
 *
 * 逆向依据（rea 静态分析达笔 asar，见 handoff-ecclaw-phase95-wip-2026-11-20.md）：
 * - 左栏第一项「桌面」= 浏览器工作台（本文件）；
 * - 标签条 + 工具条（后退/前进/停止/刷新/主页/地址栏/自定义及控制）+ 书签条 + 页面区；
 * - 首页是磁贴网格（外部站点 + 内部入口）+ 问候语 + 时钟（30s 刷新）。
 *
 * 第一百阶段补充（达笔 newtab 对齐）：达笔每个新标签都落在 newtab「首页」
 * （asar `dist/renderer/browser-newtab.html` 标题即「首页」；入口清单
 * `BROWSER_NEWTAB_ENTRY_IDS` = taobao/qianniu/sycm/dmp/alibaba_1688/canvas/bi/
 * research_report/xiaohongshu/douyin/jingdong + 内部 chat/files/schedule/skills）。
 * ecclaw 的「+」新标签原为 about:blank 白洞 → 空白新标签同样画磁贴首页；
 * `tasks`（任务管理）因 ecclaw 无对应视图不做（纪律 2）。
 *
 * 三条纪律：
 * 1. **零裸 hex**：颜色一律走 `var(--wb-*)` token（hex 只写在 styles.css 的 :root 里）；
 * 2. **不做假功能**：地址栏只导航 URL（不做搜索引擎）、磁贴只指向真实可达的页面；
 * 3. **首页是伪标签**：不占主进程 viewport（它是渲染侧画的），真实标签才占；
 *    空白新标签（about:blank）视同首页展示，不占 viewport。
 */

/** 外部磁贴（达笔同款清单；去掉 dabids.cn —— ecclaw 自带画布，不重复做外链） */
const EXTERNAL_TILES: Array<{
  id: string
  name: string
  domain: string
  url: string
  glyph: string
  tone: string
}> = [
  { id: 'taobao', name: '淘宝网', domain: 'taobao.com', url: 'https://www.taobao.com', glyph: '淘', tone: 'taobao' },
  { id: 'qianniu', name: '千牛工作台', domain: 'myseller.taobao.com', url: 'https://myseller.taobao.com/home.htm', glyph: '千', tone: 'qianniu' },
  { id: 'sycm', name: '生意参谋', domain: 'sycm.taobao.com', url: 'https://sycm.taobao.com', glyph: '参', tone: 'sycm' },
  { id: 'dmp', name: '达摩盘', domain: 'dmp.taobao.com', url: 'https://dmp.taobao.com/index_new.html', glyph: '摩', tone: 'dmp' },
  { id: 'alibaba', name: '1688', domain: '1688.com', url: 'https://www.1688.com', glyph: '1688', tone: 'alibaba' },
  { id: 'bi', name: 'BI 系统', domain: 'go.ecbis.cn', url: 'https://go.ecbis.cn', glyph: 'BI', tone: 'bi' },
  { id: 'research', name: '研报分析', domain: 'agent.ecbis.cn', url: 'https://agent.ecbis.cn', glyph: '研', tone: 'research' },
  { id: 'xiaohongshu', name: '小红书', domain: 'xiaohongshu.com', url: 'https://www.xiaohongshu.com', glyph: '红', tone: 'xiaohongshu' },
  { id: 'douyin', name: '抖音', domain: 'douyin.com', url: 'https://www.douyin.com', glyph: '抖', tone: 'douyin' },
  { id: 'jingdong', name: '京东', domain: 'jd.com', url: 'https://www.jd.com', glyph: '京', tone: 'jingdong' }
]

/** 内部入口磁贴（进 ecclaw 自己的视图，不是网页） */
const INTERNAL_TILES: Array<{
  id: string
  name: string
  desc: string
  glyph: string
  tone: string
  view: 'chat' | 'files' | 'skills' | 'canvas'
}> = [
  { id: 'canvas', name: '无限画布', desc: '自由编排你的画布', glyph: '画', tone: 'purple', view: 'canvas' },
  { id: 'assistant', name: 'AI 助手', desc: '智能工作助手', glyph: 'AI', tone: 'purple', view: 'chat' },
  { id: 'files', name: '文件系统', desc: '我的文件管理', glyph: '文件', tone: 'amber', view: 'files' },
  { id: 'skills', name: '技能市场', desc: '发现更多实用技能', glyph: '技能', tone: 'teal', view: 'skills' }
]

/** 书签设置键（settings 浅合并 → 新键必须顶层扁平） */
const BOOKMARK_KEY = 'browserBookmarks'

interface Bookmark {
  title: string
  url: string
}

/** 默认书签（达笔截图同款：淘宝 / 生意参谋 / 千牛） */
const DEFAULT_BOOKMARKS: Bookmark[] = [
  { title: '淘宝网', url: 'https://www.taobao.com' },
  { title: '生意参谋', url: 'https://sycm.taobao.com' },
  { title: '千牛工作台', url: 'https://myseller.taobao.com/home.htm' }
]

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

/** 按时段问候（达笔原文：<6 凌晨好 / <11 上午好 / <13 中午好 / <18 下午好 / 否则 晚上好） */
function greetingOf(hour: number): string {
  if (hour < 6) return '凌晨好'
  if (hour < 11) return '上午好'
  if (hour < 13) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

/** 时钟（达笔原文：HH:MM + M月D日 星期X，30s 刷新） */
function clockOf(now: Date): { time: string; date: string } {
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return {
    time: `${hh}:${mm}`,
    date: `${now.getMonth() + 1}月${now.getDate()}日 ${WEEKDAYS[now.getDay()]}`
  }
}

/**
 * 地址栏输入 → 可导航的 URL。
 * 只做 URL（**不做搜索引擎** —— 假搜索框是假功能）；不像 URL 就返回空串。
 */
export function normalizeUrl(raw: string): string {
  const t = raw.trim()
  if (!t) return ''
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) return t
  // 内建协议（about:blank / data:… / file:…）—— 没有 // 也要认
  if (/^(about|data|blob|file|chrome|devtools):/i.test(t)) return t
  if (/^localhost(:\d+)?(\/.*)?$/i.test(t)) return `http://${t}`
  if (/^\d{1,3}(\.\d{1,3}){3}(:\d+)?(\/.*)?$/.test(t)) return `http://${t}`
  if (t.includes('.') && !t.includes(' ')) return `https://${t}`
  return ''
}

interface WorkbenchProps {
  /** 内部磁贴 → 切到 ecclaw 自己的视图 */
  onNavigate: (view: 'chat' | 'files' | 'skills' | 'canvas') => void
}

export default function Workbench({ onNavigate }: WorkbenchProps): JSX.Element {
  const [tabs, setTabs] = useState<HostTabInfo[]>([])
  /** 首页伪标签是否在前台（true = 显示磁贴页，不占 viewport） */
  const [homeActive, setHomeActive] = useState(true)
  const [urlText, setUrlText] = useState('')
  const [urlHint, setUrlHint] = useState('')
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(DEFAULT_BOOKMARKS)
  const [menuOpen, setMenuOpen] = useState(false)
  /** 账号菜单（第九十六阶段：千牛多账号 / 淘宝买家账号同时在线） */
  const [accounts, setAccounts] = useState<HostAccount[]>([])
  const [acctOpen, setAcctOpen] = useState(false)
  const [acctName, setAcctName] = useState('')
  const [acctHint, setAcctHint] = useState('')
  /** 待二次确认移除的账号 id（null = 没有待确认项） */
  const [acctConfirm, setAcctConfirm] = useState<string | null>(null)
  const [now, setNow] = useState(() => new Date())
  /** 页面占位盒（主进程按它的位置摆 WebContentsView） */
  const hostBoxRef = useRef<HTMLDivElement | null>(null)
  /** 地址栏是否有焦点（有焦点就别用后台事件覆盖用户正在输入的内容） */
  const urlFocusRef = useRef(false)
  /** 上一次看到的活动标签页 id（变了 → 说明有新页打开 → 离开首页） */
  const lastActiveRef = useRef<number | null>(null)

  const activeTab = useMemo(() => tabs.find((t) => t.active) ?? null, [tabs])
  const activeTabId = activeTab ? activeTab.tabId : null
  /** 第一百阶段：活动页是空白新标签（about:blank / 尚未出 URL）→ 页面区照常显示快捷入口 */
  const blankTabActive =
    !homeActive && activeTab !== null && (activeTab.url === 'about:blank' || activeTab.url === '')
  const showHome = homeActive || blankTabActive

  /* ---------- 标签页订阅 ---------- */
  const applyTabs = useCallback((list: HostTabInfo[]): void => {
    setTabs(list)
    // 标签全被关光（含 agent 侧关闭）→ 回首页（与 UI × 路径同一收口，第一百阶段补洞）
    if (list.length === 0) setHomeActive(true)
    const act = list.find((t) => t.active)
    const id = act ? act.tabId : null
    if (id !== null && id !== lastActiveRef.current) {
      lastActiveRef.current = id
      // 活动页变了（agent 开页 / 新开标签）→ 自动离开首页
      setHomeActive(false)
    }
    // 空白新标签地址栏留空（about:blank 是内部实现细节，达笔 newtab 同样不露出）
    if (act && !urlFocusRef.current) setUrlText(act.url === 'about:blank' ? '' : act.url)
  }, [])

  useEffect(() => {
    let off = (): void => undefined
    void api.host.tabs().then((list) => {
      applyTabs(list)
      const act = list.find((t) => t.active)
      if (act) setHomeActive(false)
    })
    off = api.host.onTabUpdate(applyTabs)
    return () => {
      off()
    }
  }, [applyTabs])

  /* ---------- 书签（settings 顶层扁平键） ---------- */
  useEffect(() => {
    void api.settings.get().then((settings) => {
      const raw = settings[BOOKMARK_KEY]
      if (!Array.isArray(raw)) return
      const list = raw
        .filter((b): b is { title: string; url: string } => {
          const o = b as { title?: unknown; url?: unknown }
          return typeof o?.title === 'string' && typeof o?.url === 'string'
        })
        .map((b) => ({ title: b.title, url: b.url }))
      if (list.length > 0) setBookmarks(list)
    })
  }, [])

  /* ---------- 时钟（30s 刷新，达笔同频） ---------- */
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  /* ---------- 可见内嵌浏览器：占位盒位置 → 主进程 ---------- */
  useEffect(() => {
    if (showHome || activeTabId === null) {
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
  }, [showHome, activeTabId])

  /* ---------- 动作 ---------- */

  /** 打开一个 URL：没有活动页就新开标签页，否则在活动页里导航 */
  const goto = useCallback(
    (raw: string): void => {
      const url = normalizeUrl(raw)
      if (!url) {
        setUrlHint('请输入网址（含 . 或 http://）')
        return
      }
      setUrlHint('')
      setHomeActive(false)
      if (activeTabId === null) {
        void api.host.openTab(url).then(applyTabs)
      } else {
        void api.host.navigate(url).then(applyTabs)
      }
    },
    [activeTabId, applyTabs]
  )

  /** 新开标签页（Chrome 式：空白新标签） */
  const addTab = useCallback((): void => {
    setHomeActive(false)
    void api.host.openTab('about:blank').then(applyTabs)
  }, [applyTabs])

  const switchTab = useCallback(
    (tabId: number): void => {
      setHomeActive(false)
      void api.host.switchTab(tabId).then(applyTabs)
    },
    [applyTabs]
  )

  const closeTab = useCallback(
    (tabId: number): void => {
      void api.host.closeTab(tabId).then((list) => {
        applyTabs(list)
        if (list.length === 0) setHomeActive(true)
      })
    },
    [applyTabs]
  )

  const goBack = useCallback((): void => {
    void api.host.goBack().then(applyTabs)
  }, [applyTabs])

  const goForward = useCallback((): void => {
    void api.host.goForward().then(applyTabs)
  }, [applyTabs])

  const reload = useCallback((): void => {
    void api.host.reload().then(applyTabs)
  }, [applyTabs])

  /**
   * 第九十八阶段：达笔式 saveMarkdown —— 当前页正文存成 .md 落文件库。
   * 提示挂在地址栏下方（复用 urlHint 通道，不新造一套提示条）。
   */
  const savePageMarkdown = useCallback(async (): Promise<void> => {
    setMenuOpen(false)
    try {
      const res = await api.host.saveMarkdown()
      setUrlHint(`已保存到文件库：${res.file.name}`)
    } catch (err) {
      setUrlHint(`保存失败：${(err as Error).message}`)
    }
  }, [])

  /** 收藏当前页（写进 settings 顶层扁平键 —— 落盘有人读，不是假开关） */
  const bookmarkCurrent = useCallback((): void => {
    const url = activeTab?.url ?? urlText.trim()
    if (!url) {
      setUrlHint('当前没有可收藏的页面')
      return
    }
    let title = activeTab?.title ?? ''
    if (!title) {
      try {
        title = new URL(url).hostname
      } catch {
        title = url
      }
    }
    const next = bookmarks.some((b) => b.url === url)
      ? bookmarks
      : [...bookmarks, { title, url }]
    setBookmarks(next)
    setMenuOpen(false)
    void api.settings.set({ [BOOKMARK_KEY]: next })
  }, [activeTab, urlText, bookmarks])

  /* ---------- 账号（第九十六阶段：多账号同时保活） ---------- */

  /** 拉账号清单（登录态判定在主进程只读 cookie，渲染侧不发任何网络请求） */
  const loadAccounts = useCallback(async (): Promise<void> => {
    try {
      setAccounts(await api.host.accounts())
    } catch {
      setAccounts([])
    }
  }, [])

  /** 达笔 newtab 同款：首页可见时按登录态刷新问候语账号名（登录/退出后回首页即更新） */
  useEffect(() => {
    if (showHome) void loadAccounts()
  }, [showHome, loadAccounts])

  /** 在指定账号的登录态分区里打开站点（**不改默认账号**，其它账号继续在线保活） */
  const openAccount = useCallback(
    async (id: string, url: string): Promise<void> => {
      try {
        setAcctHint('')
        await api.host.openAccountTab(id, url)
        void api.host.tabs().then(applyTabs)
        await loadAccounts()
      } catch (err) {
        setAcctHint(`打开失败：${(err as Error).message}`)
      }
    },
    [applyTabs, loadAccounts]
  )

  /** 设为默认账号（切默认 partition；**其它账号的标签页不受影响**，继续保活） */
  const useAccount = useCallback(
    async (id: string): Promise<void> => {
      try {
        setAcctHint('')
        await api.host.useProfile(id)
        void api.host.tabs().then(applyTabs)
        await loadAccounts()
      } catch (err) {
        setAcctHint(`切换失败：${(err as Error).message}`)
      }
    },
    [applyTabs, loadAccounts]
  )

  /** 新建账号（= 一个新的独立 partition，登录数据落在本地磁盘） */
  const createAccount = useCallback(
    async (): Promise<void> => {
      const name = acctName.trim()
      if (!name) {
        setAcctHint('请输入账号名称')
        return
      }
      try {
        setAcctHint('')
        await api.host.createProfile(name)
        setAcctName('')
        await loadAccounts()
      } catch (err) {
        setAcctHint(`新建失败：${(err as Error).message}`)
      }
    },
    [acctName, loadAccounts]
  )

  /** 移除账号（两段式确认；**只删记录，不删磁盘上的登录数据**） */
  const removeAccount = useCallback(
    async (id: string): Promise<void> => {
      try {
        setAcctHint('')
        await api.host.removeProfile(id)
        setAcctConfirm(null)
        void api.host.tabs().then(applyTabs)
        await loadAccounts()
      } catch (err) {
        setAcctHint(`移除失败：${(err as Error).message}`)
      }
    },
    [applyTabs, loadAccounts]
  )

  const clock = useMemo(() => clockOf(now), [now])
  const greeting = useMemo(() => greetingOf(now.getHours()), [now])
  /**
   * 达笔 newtab 同款问候名：登录态账号用账号名，否则「卖家朋友」。
   * 达笔原文 `T(e)`：`e.status === 'logged-in' && e.profile.dname?.trim() || '卖家朋友'`；
   * ecclaw 的账号名即 profile 名（默认店铺 / 用户自建），登录态沿用 hostAccounts 的 cookie 判定。
   */
  const greetName = useMemo(() => {
    const act = accounts.find((a) => a.active)
    return act && act.loginState === 'logged-in' && act.name.trim() ? act.name.trim() : '卖家朋友'
  }, [accounts])
  const canBack = !homeActive && !!activeTab?.canGoBack
  const canForward = !homeActive && !!activeTab?.canGoForward

  return (
    <div className="wb" data-testid="wb">
      {/* 标签条 */}
      <div className="wb-tabs" data-testid="wb-tabs">
        <button
          type="button"
          className={homeActive ? 'wb-tab home active' : 'wb-tab home'}
          data-testid="wb-tab-home"
          title="打开主页"
          onClick={() => setHomeActive(true)}
        >
          <IconHome width={13} height={13} />
          <span>首页</span>
        </button>
        {tabs.map((t) => (
          <div
            key={t.tabId}
            className={t.active ? 'wb-tab active' : 'wb-tab'}
            data-testid={`wb-tab-${t.tabId}`}
            data-active={t.active ? 'on' : 'off'}
            title={t.title && t.title !== 'about:blank' ? t.title : (t.url && t.url !== 'about:blank' ? t.url : '新标签页')}
            onClick={() => switchTab(t.tabId)}
          >
            <span className="wb-tab-title">
              {t.title && t.title !== 'about:blank' ? t.title : (t.url && t.url !== 'about:blank' ? t.url : '新标签页')}
            </span>
            <button
              type="button"
              className="wb-tab-x"
              data-testid={`wb-tab-close-${t.tabId}`}
              title="关闭标签"
              onClick={(e) => {
                e.stopPropagation()
                closeTab(t.tabId)
              }}
            >
              <IconClose width={11} height={11} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="wb-tab-add"
          data-testid="wb-tab-add"
          title="新开标签"
          onClick={addTab}
        >
          <IconPlus width={14} height={14} />
        </button>
      </div>

      {/* 工具条 */}
      <div className="wb-bar" data-testid="wb-toolbar">
        <button
          type="button"
          className="wb-btn"
          data-testid="wb-back"
          title="后退"
          disabled={!canBack}
          onClick={goBack}
        >
          <IconArrowLeft width={16} height={16} />
        </button>
        <button
          type="button"
          className="wb-btn"
          data-testid="wb-forward"
          title="前进"
          disabled={!canForward}
          onClick={goForward}
        >
          <IconArrowRight width={16} height={16} />
        </button>
        <button
          type="button"
          className="wb-btn"
          data-testid="wb-reload"
          title="刷新"
          onClick={reload}
        >
          <IconReload width={15} height={15} />
        </button>
        <button
          type="button"
          className="wb-btn"
          data-testid="wb-home-btn"
          title="打开主页"
          onClick={() => setHomeActive(true)}
        >
          <IconHome width={15} height={15} />
        </button>
        <div className="wb-url">
          <input
            data-testid="wb-url"
            placeholder="输入网址"
            spellCheck={false}
            value={urlText}
            onFocus={() => {
              urlFocusRef.current = true
            }}
            onBlur={() => {
              urlFocusRef.current = false
            }}
            onChange={(e) => {
              setUrlText(e.target.value)
              setUrlHint('')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') goto(e.currentTarget.value)
            }}
          />
          {urlHint ? (
            <span className="wb-url-hint" data-testid="wb-url-hint">
              {urlHint}
            </span>
          ) : null}
        </div>
        <div className="wb-acct-wrap">
          <button
            type="button"
            className="wb-btn"
            data-testid="wb-accounts"
            title="商家账号（多账号同时在线）"
            onClick={() => {
              setAcctOpen((v) => !v)
              void loadAccounts()
            }}
          >
            账号
          </button>
          {acctOpen ? (
            <div className="wb-acct-menu" data-testid="wb-acct-menu">
              <div className="wb-acct-title">
                <span>商家账号</span>
                <span data-testid="wb-acct-count">{accounts.length} 个</span>
              </div>
              {accounts.map((a) => (
                <div key={a.id} className="wb-acct-row" data-testid={`wb-acct-row-${a.id}`}>
                  <span
                    className={
                      a.loginState === 'logged-in'
                        ? 'wb-acct-dot on'
                        : a.loginState === 'logged-out'
                          ? 'wb-acct-dot off'
                          : 'wb-acct-dot'
                    }
                    data-testid={`wb-acct-dot-${a.id}`}
                    data-state={a.loginState}
                    title={
                      a.loginState === 'logged-in'
                        ? '已登录'
                        : a.loginState === 'logged-out'
                          ? '未登录'
                          : '未知'
                    }
                  />
                  <div className="wb-acct-main">
                    <span className="wb-acct-name">{a.name}</span>
                    {/* 第一百零三阶段：真实淘宝登录昵称（主进程从 partition cookie 派生，达笔 identity2 同款算法）。
                        达笔商家账号卡同款位置（姓名下方的「登录账号」行），昵称与账号名相同时不重复显示。 */}
                    {a.taobaoNick && a.taobaoNick.trim() !== a.name.trim() ? (
                      <span className="wb-acct-meta" data-testid={`wb-acct-nick-${a.id}`}>
                        登录账号：{a.taobaoNick.trim()}
                      </span>
                    ) : null}
                    <span className="wb-acct-meta">
                      {a.loginState === 'logged-in'
                        ? '已登录'
                        : a.loginState === 'logged-out'
                          ? '未登录'
                          : '未知'}
                      {a.active ? ' · 默认' : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="wb-acct-act"
                    data-testid={`wb-acct-qianniu-${a.id}`}
                    title="在该账号的登录态里打开千牛工作台"
                    onClick={() => void openAccount(a.id, 'https://myseller.taobao.com/home.htm')}
                  >
                    千牛
                  </button>
                  <button
                    type="button"
                    className="wb-acct-act"
                    data-testid={`wb-acct-taobao-${a.id}`}
                    title="在该账号的登录态里打开淘宝"
                    onClick={() => void openAccount(a.id, 'https://www.taobao.com')}
                  >
                    淘宝
                  </button>
                  {/* 第九十九阶段：达笔 MERCHANT_BACKEND_URLS 的商家后台入口（生意参谋/阿里妈妈/达摩盘），复用该账号 partition 打开 */}
                  <button
                    type="button"
                    className="wb-acct-act"
                    data-testid={`wb-acct-sycm-${a.id}`}
                    title="在该账号的登录态里打开生意参谋"
                    onClick={() => void openAccount(a.id, 'https://sycm.taobao.com/portal/home.htm')}
                  >
                    参谋
                  </button>
                  <button
                    type="button"
                    className="wb-acct-act"
                    data-testid={`wb-acct-alimama-${a.id}`}
                    title="在该账号的登录态里打开阿里妈妈"
                    onClick={() => void openAccount(a.id, 'https://one.alimama.com/index.html')}
                  >
                    妈妈
                  </button>
                  <button
                    type="button"
                    className="wb-acct-act"
                    data-testid={`wb-acct-dmp-${a.id}`}
                    title="在该账号的登录态里打开达摩盘"
                    onClick={() => void openAccount(a.id, 'https://dmp.taobao.com/index_new.html')}
                  >
                    达摩盘
                  </button>
                  <button
                    type="button"
                    className="wb-acct-act"
                    data-testid={`wb-acct-default-${a.id}`}
                    title="设为默认账号"
                    onClick={() => void useAccount(a.id)}
                  >
                    默认
                  </button>
                  {!a.builtin ? (
                    <button
                      type="button"
                      className="wb-acct-act"
                      data-testid={`wb-acct-remove-${a.id}`}
                      title="移除该账号（磁盘上的登录数据保留）"
                      onClick={() => setAcctConfirm(a.id)}
                    >
                      移除
                    </button>
                  ) : null}
                </div>
              ))}
              {acctConfirm ? (
                <div className="wb-acct-new" data-testid="wb-acct-confirm">
                  <span className="wb-acct-meta">移除该账号？磁盘上的登录数据会保留。</span>
                  <button
                    type="button"
                    className="wb-acct-act"
                    data-testid="wb-acct-confirm-ok"
                    onClick={() => void removeAccount(acctConfirm)}
                  >
                    确认
                  </button>
                  <button
                    type="button"
                    className="wb-acct-act"
                    onClick={() => setAcctConfirm(null)}
                  >
                    取消
                  </button>
                </div>
              ) : null}
              <div className="wb-acct-new">
                <input
                  data-testid="wb-acct-name"
                  placeholder="新账号名称"
                  value={acctName}
                  onChange={(e) => setAcctName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void createAccount()
                  }}
                />
                <button
                  type="button"
                  className="wb-acct-act"
                  data-testid="wb-acct-create"
                  onClick={() => void createAccount()}
                >
                  新建
                </button>
              </div>
              {acctHint ? (
                <div className="wb-acct-hint" data-testid="wb-acct-hint">
                  {acctHint}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="wb-menu-wrap">
          <button
            type="button"
            className="wb-btn"
            data-testid="wb-more"
            title="自定义及控制"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <IconMore width={16} height={16} />
          </button>
          {menuOpen ? (
            <div className="wb-menu" data-testid="wb-menu">
              <button type="button" data-testid="wb-menu-bookmark" onClick={bookmarkCurrent}>
                收藏当前页
              </button>
              <button
                type="button"
                data-testid="wb-menu-save-md"
                onClick={() => void savePageMarkdown()}
              >
                存为 Markdown（落文件库）
              </button>
              <button
                type="button"
                data-testid="wb-menu-reload"
                onClick={() => {
                  setMenuOpen(false)
                  reload()
                }}
              >
                刷新
              </button>
              <button
                type="button"
                data-testid="wb-menu-home"
                onClick={() => {
                  setMenuOpen(false)
                  setHomeActive(true)
                }}
              >
                打开主页
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* 书签条 */}
      <div className="wb-bms" data-testid="wb-bookmarks">
        {bookmarks.map((b) => (
          <button
            key={b.url}
            type="button"
            className="wb-bm"
            data-testid="wb-bm-item"
            title={b.url}
            onClick={() => goto(b.url)}
          >
            <span className="wb-bm-glyph">{b.title.slice(0, 1)}</span>
            <span className="wb-bm-title">{b.title}</span>
          </button>
        ))}
      </div>

      {/* 页面区（第一百阶段：首页伪标签与空白新标签共用磁贴首页） */}
      <div className="wb-page" data-testid="wb-page">
        {showHome ? (
          <div className="wb-home" data-testid="wb-home">
            <header className="wb-home-head">
              <div className="wb-hello" data-testid="wb-hello">
                {greeting}，
                <span className="wb-hello-name" data-testid="wb-hello-name">
                  {greetName}
                </span>
              </div>
              <div className="wb-sub" data-testid="wb-sub">
                欢迎回来！选择应用开始你的工作
              </div>
              <div className="wb-clock" data-testid="wb-clock">
                <span className="wb-clock-time" data-testid="wb-clock-time">
                  {clock.time}
                </span>
                <span className="wb-clock-date" data-testid="wb-clock-date">
                  {clock.date}
                </span>
              </div>
            </header>
            <section className="wb-launch" aria-label="快捷入口">
              <div className="wb-grid" data-testid="wb-tiles">
                {EXTERNAL_TILES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="wb-tile"
                    data-testid={`wb-tile-${t.id}`}
                    data-kind="external"
                    onClick={() => goto(t.url)}
                  >
                    <span
                      className="wb-tile-icon"
                      style={{ background: `var(--wb-tile-${t.tone})` }}
                    >
                      {t.glyph}
                    </span>
                    <span className="wb-tile-name">{t.name}</span>
                    <span className="wb-tile-sub">{t.domain}</span>
                  </button>
                ))}
                {INTERNAL_TILES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="wb-tile"
                    data-testid={`wb-tile-${t.id}`}
                    data-kind="internal"
                    onClick={() => onNavigate(t.view)}
                  >
                    <span
                      className="wb-tile-icon"
                      style={{ background: `var(--wb-tone-${t.tone})` }}
                    >
                      {t.glyph}
                    </span>
                    <span className="wb-tile-name">{t.name}</span>
                    <span className="wb-tile-sub">{t.desc}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        ) : activeTab ? (
          <div className="wb-viewport" data-testid="wb-viewport" ref={hostBoxRef} />
        ) : (
          <div className="wb-blank" data-testid="wb-blank">
            还没有打开的页面
          </div>
        )}
      </div>
    </div>
  )
}

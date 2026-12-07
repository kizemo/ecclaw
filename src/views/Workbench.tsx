import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent as ReactChangeEvent,
  type CSSProperties,
  type JSX,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent
} from 'react'
import { api, type HostAccount, type HostFindResult, type HostTabInfo } from '../api'
import {
  GROUP_COLORS,
  assignTab,
  buildSegments,
  computeGiveWayOffsets,
  createGroup,
  groupEntryId,
  groupLabel,
  groupMembers,
  groupStateSignature,
  mergeGroupState,
  moveGroupInOrder,
  parseGroupState,
  parseTabOrder,
  pruneAssignment,
  pruneEmptyGroups,
  rectHit,
  reorderWithinBucket,
  resolveGroupDrop,
  resolveGroupSlotDrop,
  resolveOrderDrop,
  restoreGroupAssignment,
  restoreTabOrder,
  serializeGroupState,
  serializeTabOrder,
  singleMemberGroupId,
  tabGroupKey,
  tabOrderSignature,
  unionRects,
  unassignTab,
  type DropRect,
  type GiveWayItem,
  type GiveWayPlan,
  type GroupAssignment,
  type GroupColor,
  type GroupDropResult,
  type GroupDropZone,
  type GroupSlotRect,
  type OrderRect,
  type PersistedGroupState,
  type PersistedTabOrder,
  type TabGroup
} from '../lib/tab-groups'
import {
  IconArrowLeft,
  IconArrowRight,
  IconClose,
  IconHome,
  IconMore,
  IconMute,
  IconPin,
  IconPlus,
  IconReload,
  IconSplit
} from './icons'
import {
  WORKBENCH_ENTRIES_KEY,
  entryFallbackGlyph,
  entryFaviconUrl,
  moveWorkbenchEntry,
  parseWorkbenchEntries,
  removeWorkbenchEntry,
  serializeWorkbenchEntries,
  upsertWorkbenchEntry,
  type WorkbenchEntry
} from '../lib/workbench-entries'
import HistoryPanel from './HistoryPanel'
import DownloadsPanel from './DownloadsPanel'
import {
  formatImportMessage,
  mergeImportedBookmarks,
  parseBookmarkHtml
} from '../lib/bookmark-html'
import {
  applyBookmarkEdit,
  collectFolderBookmarkUrls,
  countFolderBookmarks,
  isHttpBookmarkUrl
} from '../lib/bookmark-ops'
import {
  CLEAR_TIME_RANGES,
  defaultClearDataRequest,
  isClearDataEmpty,
  prefsToClearDataRequest,
  type ClearDataRequest,
  type ClearDataTimeRange
} from '../../electron/shared/clear-data'
import type { BrowserPanelMode } from '../../electron/shared/types'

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

/** 书签栏显示/隐藏开关（settings 顶层扁平键；缺省可见 —— 与达笔 `barVisible=!0` 一致） */
const BOOKMARK_BAR_KEY = 'browserBookmarkBarVisible'

/**
 * 第一百一十三阶段：书签文件夹表（settings 顶层扁平键）。
 *
 * 达笔把书签存成一棵树（`browser-bookmarks.json`：bar / other 双根 + 节点 children）；
 * ecclaw 保留 `browserBookmarks` 的扁平数组形状（兼容 omnibox 联想与既有断言），
 * 用「书签条目上的 folderId + 单独一张文件夹表」拼出同一棵树。
 */
const BOOKMARK_FOLDER_KEY = 'browserBookmarkFolders'

/**
 * 第一百四十四阶段：标签分组的跨重启持久化（settings 顶层扁平键）。
 *
 * 落盘口径：主进程 `<userData>/ecclaw-settings.json` 的顶层扁平键 `browserTabGroups`，
 * 经**既有通用** settings:get / settings:set 通道写回 —— 故 IPC 契约不变
 * （electron/shared/types.ts / preload / main/index.ts 全不动 → 不触发全量 L1）。
 * 分组定义（名称 / 颜色 / 折叠）+ 归属条目一起落。
 */
const TAB_GROUPS_KEY = 'browserTabGroups'

/**
 * 第一百四十九阶段：标签顺序跨重启持久化（settings 顶层扁平键）。
 *
 * 落盘口径：主进程 `<userData>/ecclaw-settings.json` 的顶层扁平键 `browserTabOrder`，
 * 经既有通用 settings:get / settings:set 通道写回 —— IPC 契约不变。
 * 顺序语义对齐达笔会话 V2：**tabs 数组序即顺序**；键口径同 browserTabGroups
 * （partition + '\0' + url，禁用 tabId —— 主进程 tabSeq 重启后重排）。
 */
const TAB_ORDER_KEY = 'browserTabOrder'

/** 达笔同款默认文件夹名（`createFolder` 的缺省标题） */
const DEFAULT_FOLDER_TITLE = '新建文件夹'

/**
 * 第一百零九阶段：双击标签页关闭开关（settings 顶层扁平键；键名与达笔同名）。
 *
 * 达笔同款键 `browserDoubleClickClosesTab`，**缺省 false**（双击不关标签页）；
 * 关闭手势在达笔浏览器菜单里可切换（`set-double-click-close-tab` 动作）。
 */
const DOUBLE_CLICK_CLOSE_KEY = 'browserDoubleClickClosesTab'

/**
 * 第一百四十一阶段：标签页位置（垂直 / 水平标签栏），对齐达笔 `browserTabPosition`。
 *
 * 达笔渲染层原文（`asar/dist/renderer/assets/mermaid-*.js` 工作台组件）：
 *   `T = !v && t?.browserTabPosition === "vertical"`（只有 user 变体才生效）
 *   浏览器菜单动作 `set-tab-position` → `window.dabiai.preferences.set("browserTabPosition", position)`
 *   标签页右键菜单动作 `toggle-tab-position` → 文案「垂直显示标签页」/「水平显示标签页」
 *   折叠态 `browserVerticalTabsCollapsed`；宽度 `browserVerticalTabsWidth`
 *   （resizer 的 `aria-valuemin=160` / `aria-valuemax=400`）
 *
 * ecclaw 走 settings 顶层扁平键（与 `browserDoubleClickClosesTab` 同族），
 * **缺省水平**（达笔缺省同样是 horizontal → 不动既有布局与断言）。
 */
const TAB_POSITION_KEY = 'browserTabPosition'
const VERT_COLLAPSED_KEY = 'browserVerticalTabsCollapsed'
const VERT_WIDTH_KEY = 'browserVerticalTabsWidth'
const VERT_WIDTH_MIN = 160
const VERT_WIDTH_MAX = 400
const VERT_WIDTH_DEFAULT = 220
/** 折叠态标签栏只留一枚展开按钮时的宽度 */
const VERT_COLLAPSED_WIDTH = 44

interface Bookmark {
  title: string
  url: string
  /** 第一百一十三阶段：所属文件夹 id（缺省 = 书签栏根） */
  folderId?: string
}

/**
 * 第一百一十三阶段：书签文件夹节点。
 * `parentId` 缺省 = 书签栏根；`id` 由渲染侧生成并随节点落盘。
 */
interface BookmarkFolder {
  id: string
  title: string
  parentId?: string
}

/**
 * 第一百一十四阶段：书签栏拖拽（对齐达笔 bm-bar 拖拽排序 / 拖入文件夹 + bmfly 浮层）。
 *
 * 达笔渲染层原文（`asar/dist/renderer/assets/mermaid-*.js`，书签栏组件）：
 *   容器 `#bookmarks-bar` → `.bm-bar-items`；项 `.bm-bar-item`
 *   （文件夹带 `data-bm-chip` + `data-bm-folder="1"`，书签带 `data-bm-entry`）；
 *   拖拽中：文件夹项加 `.drop-target`，缝隙插 `.bm-bar-insert-line`（left = lineX）；
 *   落点：文件夹 → `move({id, parentId: folderId})`；缝隙 → `move({id, parentId, index})`。
 *   拖拽浮层（bmfly）= 全屏 `data-bm-overlay`，悬停文件夹时叠出该文件夹内容的列。
 */
interface BmDrag {
  kind: 'bookmark' | 'folder'
  /** 书签拖拽 = url；文件夹拖拽 = 文件夹 id */
  url?: string
  folderId?: string
}

/** 拖拽落点：into = 放进文件夹；between = 同组内排序（x = 插入线位置，相对书签条左缘） */
type BmDrop =
  | { kind: 'into'; folderId: string }
  | { kind: 'between'; group: 'folder' | 'bookmark'; index: number; x: number }

/** target 是否是 ancestor 的子孙（拖文件夹时禁止移进自己的子孙，避免成环） */
function isFolderDescendant(folders: BookmarkFolder[], target: string, ancestor: string): boolean {
  let cur = folders.find((f) => f.id === target)
  const seen = new Set<string>()
  while (cur?.parentId && !seen.has(cur.parentId)) {
    if (cur.parentId === ancestor) return true
    seen.add(cur.parentId)
    cur = folders.find((f) => f.id === cur?.parentId)
  }
  return false
}

/**
 * 第一百零六阶段：最近关闭的标签页条目（渲染侧关闭栈）
 * 达笔对应 `window.popover.action("open-closed")` 的关闭项结构（kind/url/title/closedAt），
 * ecclaw 只保留能还原的最小集：url + 标题 + 关闭时间。
 */
interface ClosedTab {
  url: string
  title: string
  closedAt: number
  /**
   * 第一百四十二阶段：整组关闭时记录组内标签页（Ctrl+Shift+T 恢复时整组回来，
   * 对齐达笔「关闭后可用 Ctrl/⌘+Shift+T 恢复整组」）。
   */
  group?: {
    id: string
    name: string
    color: GroupColor
    tabs: { url: string; title: string }[]
  }
}

/** 关闭栈上限（达笔也只保留有限条；防止长时间使用把内存吃满） */
const CLOSED_TAB_LIMIT = 20

/**
 * 第一百四十二阶段：标签条渲染项
 * - chip = 分组徽标（达笔 `.tab-group-chip`，data-group-chip）
 * - tab  = 标签本体（`group` 非空 → 组内标签，达笔同名类 `tab in-group group-<color>`）
 */
type RenderItem =
  | { kind: 'chip'; group: TabGroup; count: number }
  | { kind: 'tab'; tab: HostTabInfo; group?: TabGroup }

/**
 * 第一百五十二阶段（C2）：拖拽让位的**基准**（拖拽刚激活时量一次）。
 *
 * 为什么缓存基准：让位会把别的槽位 translate 掉，而 `getBoundingClientRect()`
 * 量的是**已位移**的位置 → 每次 pointermove 重新量会让落点判定越漂越远
 * （见 docs/relay/stage-1-c2-inventory.md §七·8）。基准量一次、之后一直用。
 */
interface GiveWayBase {
  /** 单标签档：非固定标签的扁平序（DOM 序） */
  order: number[]
  /** 单标签档：对应矩形（未位移基准） */
  rects: OrderRect[]
  /** 单标签档：让位槽位 */
  tabItems: GiveWayItem[]
  /** 整组档：顶层槽位矩形（分组段整块 / 未分组单标签） */
  slots: GroupSlotRect[]
  /** 整组档：让位槽位（与 slots 同序） */
  slotItems: GiveWayItem[]
}

/** 标签条槽位间距（`.wb-tabs { gap: 2px }`；达笔同款 nT = 2） */
const GIVE_WAY_GAP = 2

/**
 * 第一百五十二阶段（C2）：一次 pointermove 的产物 = 让位计划 + 落点插入标记。
 *
 * 落点插入标记 = 达笔「组内落点区间高亮」（`--group-preview-left/right` 裁切区间）
 * 在 ecclaw **扁平渲染**（无分组容器）下的等价口径：画一道落在插入缝上的细条。
 */
interface GiveWayFrame {
  /** 让位计划（哪些槽位平移多少） */
  plan: GiveWayPlan
  /** 落点插入缝（视口坐标；null = 本次没有有效落点） */
  caret: { x: number; y: number } | null
}

/**
 * 第一百八十三阶段 · C38 环 3：电商处罚/访问风险状态（主进程判定，三轴）。
 * 渲染侧只展示，不做任何自动处置。
 */
interface CommercePenaltyStatus {
  url: string
  domain: string
  riskType?: 'RISK_CAPTCHA' | 'RISK_VERIFICATION' | 'RISK_ACCOUNT_PENALTY'
  punishReason?: 'ACCESS_ABNORMAL' | 'UNAUTHORIZED_DATA_ACCESS' | 'UNKNOWN'
  punishSeverity?: 'RESTRICTED' | 'ESCALATABLE'
  notice: string
  observedAt: string
}

/**
 * 第一百零八阶段：地址栏联想项（达笔 omnibox：历史 + 书签按分数合并）。
 * 历史候选来自主进程 host-history（分数：prefix 2000 / 包含 500、user+1000、
 * typed×50、visit×10、recency、agent-only −3000）；书签候选渲染侧合并
 * （达笔 BookmarkSuggestionIndex：prefix 1500 / 包含 400）。
 */
interface OmniboxItem {
  url: string
  title: string
  kind: 'history' | 'bookmark'
  score: number
}

/** 联想下拉最多几条（达笔 ipc suggest 默认 limit 8） */
const OMNIBOX_LIMIT = 8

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
  /* 第一百四十二阶段：标签分组（达笔 browser-group-panel / 渲染层 group 模型） */
  const [groups, setGroups] = useState<TabGroup[]>([])
  const [tabGroupOf, setTabGroupOf] = useState<GroupAssignment>({})
  /**
   * 用户明确删掉的分组 id（关闭分组 / 取消分组 / 删除分组）→ 落盘时不再写回这些组的条目。
   * 第一百四十四阶段跨重启持久化用：分组的「消失」有两种原因 —— 用户删的（要丢）
   * 与组内标签全关了（要留住，等标签回来）→ 必须显式区分，否则空组会被误删。
   */
  const groupDeletedRef = useRef<Set<string>>(new Set())
  /** 用户把标签移出分组时的派生键（partition+url）→ 盘上旧条目作废（否则重启后分组又回来了） */
  const groupRemovedRef = useRef<Set<string>>(new Set())
  const [groupPanel, setGroupPanel] = useState<{ groupId: string; x: number; y: number } | null>(null)
  const [groupConfirm, setGroupConfirm] = useState<'ungroup' | 'delete' | null>(null)
  const [groupMenuOpen, setGroupMenuOpen] = useState(false)
  /* 第一百四十三阶段：标签拖拽入组（达笔渲染层 gs() 落点判定） */
  const [tabDrag, setTabDrag] = useState<{
    tabId: number
    overGroupId: string | null
    dx: number
    dy: number
  } | null>(null)
  const dragRef = useRef<{ tabId: number; startX: number; startY: number; active: boolean } | null>(null)
  const dragSuppressRef = useRef(0)
  /* 第一百四十九阶段：整组拖拽（第四条独立通道 —— 拖分组徽标 = 整段挪位，对齐达笔 Us()） */
  const [groupDrag, setGroupDrag] = useState<{
    groupId: string
    dx: number
    dy: number
  } | null>(null)
  const groupDragRef = useRef<{ groupId: string; startX: number; startY: number; active: boolean } | null>(
    null
  )
  /* 第一百五十二阶段（C2）：拖拽让位预览（对齐达笔渲染层 tn Map 两档） */
  /** 当前让位计划（null = 没有让位 / 拖拽已结束） */
  const [giveWay, setGiveWay] = useState<GiveWayPlan | null>(null)
  /** 落点插入标记（标签条内容坐标；null = 不画）—— 达笔「组内落点区间高亮」的扁平等价 */
  const [dropCaret, setDropCaret] = useState<{ x: number; y: number } | null>(null)
  /** 让位基准（拖拽激活时量一次；之后一直用，避免位移后测量漂移） */
  const giveWayBaseRef = useRef<GiveWayBase | null>(null)
  /** 让位计划指纹（只在计划真变了时才 setState —— pointermove 每次都算，别每次都重渲染） */
  const giveWaySigRef = useRef('')
  /** 落点标记指纹（同上：指针每动一次都算，别每次都重渲染） */
  const giveWayCaretSigRef = useRef('')
  /** 首页伪标签是否在前台（true = 显示磁贴页，不占 viewport） */
  const [homeActive, setHomeActive] = useState(true)
  const [urlText, setUrlText] = useState('')
  // 第一百八十二阶段 · C38 环 2：商品图送画布（状态提示 + 进行中锁）
  const [captureStatus, setCaptureStatus] = useState('')
  const [capturing, setCapturing] = useState(false)
  // 第一百八十三阶段 · C38 环 3：电商处罚/访问风险（只观测不处置；null = 无状态）
  const [commercePenalty, setCommercePenalty] = useState<CommercePenaltyStatus | null>(null)
  /**
   * 取当前活动搜索页的可见商品图 → 主进程下载 → 落画布。
   * 判定与下载全在主进程（这里只展示结果，不猜状态）。
   */
  const captureImagesToCanvas = useCallback(async (): Promise<void> => {
    const fn = (
      api.host as typeof api.host & {
        captureImages?: (opts?: { documentId?: string }) => Promise<{
          ok?: boolean
          message?: string
          added?: number
        } | null>
      }
    ).captureImages
    if (!fn) {
      setCaptureStatus('当前版本不支持取图送画布')
      return
    }
    setCapturing(true)
    try {
      const res = await fn({})
      setCaptureStatus(res && typeof res.message === 'string' ? res.message : '取图完成')
    } catch (err) {
      setCaptureStatus('取图失败：' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setCapturing(false)
    }
  }, [])
  const [urlHint, setUrlHint] = useState('')
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(DEFAULT_BOOKMARKS)
  /** 第一百零七阶段：书签栏显示/隐藏（对齐达笔 Ctrl+Shift+B「隐藏书签栏」） */
  const [bmBarVisible, setBmBarVisible] = useState(true)
  /* ---------- 第一百一十三阶段：书签文件夹树 ---------- */
  /** 文件夹表（书签栏根 + 子文件夹） */
  const [folders, setFolders] = useState<BookmarkFolder[]>([])
  /** 打开中的文件夹面板 id（null = 面板关闭） */
  const [bmOpenFolder, setBmOpenFolder] = useState<string | null>(null)
  /** 文件夹面板锚点（fixed 定位，跟随被点的文件夹按钮） */
  const [bmPopPos, setBmPopPos] = useState<{ left: number; top: number } | null>(null)
  /** 面板内被收起的子文件夹 id（默认全展开） */
  const [bmCollapsed, setBmCollapsed] = useState<string[]>([])
  /** 书签/文件夹右键菜单（达笔 bookmark-ctx 同款动作） */
  const [bmCtx, setBmCtx] = useState<{ x: number; y: number; kind: 'folder' | 'bookmark'; id: string } | null>(null)
  /** 第一百二十阶段：标签页右键菜单（tabId=null = 标签条空白处） */
  const [tabCtx, setTabCtx] = useState<{ x: number; y: number; tabId: number | null } | null>(null)
  /** 「移到文件夹…」选择面板（锚点 + 目标书签 url） */
  const [bmMove, setBmMove] = useState<{ x: number; y: number; url: string } | null>(null)
  /** 正在重命名的文件夹 id（null = 不在重命名） */
  const [bmRenameId, setBmRenameId] = useState<string | null>(null)
  const [bmRenameDraft, setBmRenameDraft] = useState('')
  /* ---------- 第一百一十四阶段：书签栏拖拽 ---------- */
  /** 正在拖拽的项（null = 没在拖） */
  const [bmDrag, setBmDrag] = useState<BmDrag | null>(null)
  /** 当前落点（插入线 / 目标文件夹高亮） */
  const [bmDrop, setBmDrop] = useState<BmDrop | null>(null)
  /** 拖拽浮层（达笔 bmfly）：悬停文件夹后弹出的内容列 */
  const [bmFly, setBmFly] = useState<{ folderId: string; x: number; y: number } | null>(null)
  /** 书签条容器（命中测试用） */
  const bmBarRef = useRef<HTMLDivElement | null>(null)
  /** 按下但还没超过阈值 —— 可能只是一次普通点击 */
  const bmDragCandRef = useRef<{ drag: BmDrag; x: number; y: number } | null>(null)
  /** 已经真的拖起来了 */
  const bmDraggingRef = useRef(false)
  /** 拖完要吞掉紧随其后的那一次 click */
  const bmSuppressClickRef = useRef(false)
  /** 浮层延迟定时器 */
  const bmFlyTimerRef = useRef<number | null>(null)
  /* ---------- 第一百一十五阶段：书签栏溢出折叠（达笔 bm-bar-chevron「隐藏的书签」） ---------- */
  /** 被折叠进 chevron 菜单的根级条目 key（f:<folderId> / b:<url>） */
  const [bmHidden, setBmHidden] = useState<string[]>([])
  /** chevron 折叠菜单锚点（null = 关闭） */
  const [bmMore, setBmMore] = useState<{ left: number; top: number } | null>(null)
  const bmHiddenRef = useRef<string[]>([])
  /* ---------- 第一百一十六阶段：书签导入 HTML（达笔「导入书签…」） ---------- */
  /** 导入结果提示（空串 = 不显示） */
  const [bmImportHint, setBmImportHint] = useState('')
  /** 书签栏空白处右键菜单锚点（null = 关闭） */
  const [bmBarMenu, setBmBarMenu] = useState<{ x: number; y: number } | null>(null)
  /** 隐藏的文件选择框（点「导入书签…」后由它弹系统文件对话框） */
  const bmFileRef = useRef<HTMLInputElement | null>(null)
  /* ---------- 第一百一十七阶段：书签操作补齐（达笔 bookmark-ctx 动作全集） ---------- */
  /** 「修改…」弹窗状态（null = 未打开；url = 被改书签的原地址） */
  const [bmEdit, setBmEdit] = useState<{ url: string; title: string; urlDraft: string } | null>(null)
  /** 「修改…」弹窗的校验提示（空串 = 无提示） */
  const [bmEditHint, setBmEditHint] = useState('')
  /* ---------- 第一百一十八阶段：删除浏览数据（达笔 clear-data 弹窗） ---------- */
  /** 弹窗是否打开 */
  const [clearOpen, setClearOpen] = useState(false)
  /** 勾选状态（缓存 / Cookie / 浏览记录 + 时间范围 + Cookie 范围） */
  const [clearReq, setClearReq] = useState<ClearDataRequest>(defaultClearDataRequest)
  /** 执行中（禁用按钮 + 转圈文案） */
  const [clearBusy, setClearBusy] = useState(false)
  /** 失败提示（空串 = 无提示） */
  const [clearError, setClearError] = useState('')
  /** 用户是否已手动改过勾选（第一百一十九阶段：偏好回来后不要覆盖用户操作） */
  const clearTouchedRef = useRef(false)
  /* ---------- 第一百二十一阶段：历史记录面板（达笔 browser-history 页） ---------- */
  /** 面板是否打开 */
  const [historyOpen, setHistoryOpen] = useState(false)
  /* ---------- 第一百二十二阶段：下载内容面板（达笔 browser-downloads 页） ---------- */
  /** 面板是否打开 */
  const [downloadsOpen, setDownloadsOpen] = useState(false)
  /** 文件夹 id 自增序号（渲染侧生成，落盘后由节点自身持有） */
  const bmSeqRef = useRef(0)
  const [dblCloseTab, setDblCloseTab] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  /** 账号菜单（第九十六阶段：千牛多账号 / 淘宝买家账号同时在线） */
  const [accounts, setAccounts] = useState<HostAccount[]>([])
  const [acctOpen, setAcctOpen] = useState(false)
  const [acctName, setAcctName] = useState('')
  const [acctHint, setAcctHint] = useState('')
  /** 待二次确认移除的账号 id（null = 没有待确认项） */
  const [acctConfirm, setAcctConfirm] = useState<string | null>(null)
  const [now, setNow] = useState(() => new Date())
  /** 第一百零六阶段：标签页搜索面板（对齐达笔 Ctrl+Shift+A「搜索标签页」） */
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  /** 第一百零六阶段：最近关闭的标签页（渲染侧关闭栈，最新在前） */
  const [closedTabs, setClosedTabs] = useState<ClosedTab[]>([])
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  /** 第一百零八阶段：地址栏联想（对齐达笔 omnibox：历史+书签按分数排序） */
  const [omni, setOmni] = useState<OmniboxItem[]>([])
  const [omniOpen, setOmniOpen] = useState(false)
  /** 键盘上下键选中的下标（-1 = 没选中，Enter 直接导航输入框内容） */
  const [omniIdx, setOmniIdx] = useState(-1)
  /** 联想请求序号（快速输入时丢弃过期响应） */
  const omniSeqRef = useRef(0)
  /**
   * 第一百一十二阶段：页内查找条（对齐达笔 findNext / findPrev）。
   * 键位同达笔：Ctrl+F 打开 / Ctrl+G 下一个 / Ctrl+Shift+G 上一个。
   */
  const [findOpen, setFindOpen] = useState(false)
  const [findQuery, setFindQuery] = useState('')
  /** 当前命中的序号（1 起；0 = 还没命中） */
  const [findIndex, setFindIndex] = useState(0)
  /** 页面内命中总数 */
  const [findCount, setFindCount] = useState(0)
  const findInputRef = useRef<HTMLInputElement | null>(null)
  /** 等待中的「下一次查找结果」回调（Chromium 每次查找只回一条 found-in-page） */
  const findWaiters = useRef<Array<(r: HostFindResult) => void>>([])
  /** 当前命中序号 / 总数的镜像（走位时要用最新值，不能用闭包里过期的 state） */
  const findState = useRef({ index: 0, count: 0 })
  /** 正在走位中（连按 Ctrl+G 时排队，不要并发跑两条查找） */
  const findStepping = useRef(false)
  /** 走位期间又按了 → 记下方向，走完接着走 */
  const findPendingDir = useRef<boolean | null>(null)
  /** 上一次看到的活动标签页 id（变了 = 切页 → 查找条收掉，达笔 syncFindForActiveTab 同款） */
  const lastFindTabRef = useRef<number | null>(null)
  /** C10 · J5：上一次看到的面板模式（分离/合一切换 → 主窗查找条收掉） */
  const lastFindModeRef = useRef<BrowserPanelMode | null>(null)
  /** 页面占位盒（主进程按它的位置摆 WebContentsView） */
  const hostBoxRef = useRef<HTMLDivElement | null>(null)
  /** 地址栏是否有焦点（有焦点就别用后台事件覆盖用户正在输入的内容） */
  const urlFocusRef = useRef(false)
  /** 上一次看到的活动标签页 id（变了 → 说明有新页打开 → 离开首页） */
  const lastActiveRef = useRef<number | null>(null)
  /**
   * 第一百零九阶段：双击手势记录（双击的第一击命中的标签 + 时间戳）。
   *
   * 为什么要记：标签条在切换标签后会**重排**（主进程把活动标签排在最前，
   * 见 electron/main/browser-host.ts 的 active-first 排序），双击的第二击
   * 会落到另一个标签元素上 → 直接用 dblclick 的 target 会关错标签。
   * 记第一击命中谁，双击时就关谁。
   */
  const dblTabRef = useRef<{ id: number; t: number } | null>(null)

  /* ---------- 第一百四十一阶段：标签页位置（垂直 / 水平） ---------- */
  /** 标签栏位置：缺省水平（达笔 browserTabPosition 缺省 horizontal） */
  const [tabPosition, setTabPosition] = useState<'horizontal' | 'vertical'>('horizontal')
  /** 垂直标签栏折叠态（达笔 browserVerticalTabsCollapsed） */
  const [vertCollapsed, setVertCollapsed] = useState(false)
  /** 垂直标签栏宽度（达笔 browserVerticalTabsWidth，160~400） */
  const [vertWidth, setVertWidth] = useState(VERT_WIDTH_DEFAULT)
  /** 拖动过程中宽度会连续变，用 ref 让 pointerup 能读到最新值 */
  const vertWidthRef = useRef(VERT_WIDTH_DEFAULT)

  const activeTab = useMemo(() => tabs.find((t) => t.active) ?? null, [tabs])
  const activeTabId = activeTab ? activeTab.tabId : null
  /**
   * 第一百八十三阶段 · C38 环 3：订阅当前活动页的电商处罚/访问风险状态。
   * 主进程判定（三轴 + fail-closed），渲染侧只展示，不做任何自动处置。
   */
  useEffect((): (() => void) => {
    const hostApi = api.host as typeof api.host & {
      commercePenalty?: () => Promise<CommercePenaltyStatus | null>
      onCommercePenaltyChanged?: (cb: (status: CommercePenaltyStatus | null) => void) => () => void
    }
    let cancelled = false
    const apply = (status: CommercePenaltyStatus | null): void => {
      if (!cancelled) setCommercePenalty(status && typeof status === 'object' ? status : null)
    }
    if (hostApi.commercePenalty) {
      void hostApi
        .commercePenalty()
        .then((s) => apply(s ?? null))
        .catch(() => apply(null))
    } else {
      apply(null)
    }
    const off = hostApi.onCommercePenaltyChanged
      ? hostApi.onCommercePenaltyChanged((s) => apply(s ?? null))
      : undefined
    return () => {
      cancelled = true
      if (off) off()
    }
  }, [activeTabId])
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

  /* ---------- C9 · 面板模式（分离窗口 / 工具栏） ----------
     模式是**窗口级 mode**，不是第 10 个 view（裁定 14）：
     View 枚举与 data-view 语义一律不动，只在标签条上挂 data-mode 做模式感知。 */
  const [panelMode, setPanelMode] = useState<BrowserPanelMode>('embedded')

  useEffect(() => {
    const off = api.browser.onPanelSnapshot((snapshot) => {
      setPanelMode(snapshot.mode)
    })
    return () => {
      off()
    }
  }, [])

  /** 分离到独立窗口（达笔侧无入口可抄 —— 入口自建，裁定 4） */
  const detachPanel = useCallback((): void => {
    void api.browser.detach()
  }, [])

  /** 合并回主窗口 */
  const mergePanel = useCallback((): void => {
    void api.browser.merge()
  }, [])

  /* ---------- 第一百四十一阶段：标签页位置动作 ---------- */

  /** 当前是否垂直标签栏 */
  const vertical = tabPosition === 'vertical'

  /** 垂直 / 水平切换（达笔 `toggle-tab-position`；菜单动作 `set-tab-position`） */
  const toggleTabPosition = useCallback((): void => {
    const next = tabPosition === 'vertical' ? 'horizontal' : 'vertical'
    setTabPosition(next)
    void api.settings.set({ [TAB_POSITION_KEY]: next })
  }, [tabPosition])

  /** 折叠 / 展开垂直标签栏（达笔 `browserVerticalTabsCollapsed`） */
  const toggleVertCollapsed = useCallback((): void => {
    setVertCollapsed((cur) => {
      const next = !cur
      void api.settings.set({ [VERT_COLLAPSED_KEY]: next })
      return next
    })
  }, [])

  /** 拖动分隔条改垂直标签栏宽度（达笔 `browserVerticalTabsWidth`，160~400） */
  const startVertResize = useCallback((e: ReactPointerEvent<HTMLDivElement>): void => {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    const startX = e.clientX
    const startW = vertWidthRef.current
    const move = (ev: PointerEvent): void => {
      const w = Math.min(
        VERT_WIDTH_MAX,
        Math.max(VERT_WIDTH_MIN, Math.round(startW + (ev.clientX - startX)))
      )
      vertWidthRef.current = w
      setVertWidth(w)
    }
    const up = (): void => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      void api.settings.set({ [VERT_WIDTH_KEY]: vertWidthRef.current })
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }, [])

  /* ---------- 第一百八十四阶段 · 可编辑工作台入口（settings 顶层扁平键） ---------- */
  const [wbEntries, setWbEntries] = useState<WorkbenchEntry[]>([])
  const [wbEditing, setWbEditing] = useState(false)
  const [wbFormOpen, setWbFormOpen] = useState(false)
  const [wbForm, setWbForm] = useState<{ id: string | null; name: string; url: string }>({
    id: null,
    name: '',
    url: ''
  })
  const [wbFormError, setWbFormError] = useState('')

  useEffect(() => {
    void api.settings.get().then((settings) => {
      setWbEntries(parseWorkbenchEntries(settings[WORKBENCH_ENTRIES_KEY]))
    })
  }, [])

  const persistWbEntries = useCallback((next: WorkbenchEntry[]): void => {
    setWbEntries(next)
    void api.settings.set({ [WORKBENCH_ENTRIES_KEY]: serializeWorkbenchEntries(next) })
  }, [])

  const openWbAddForm = useCallback((): void => {
    setWbForm({ id: null, name: '', url: '' })
    setWbFormError('')
    setWbFormOpen(true)
  }, [])

  const openWbEditForm = useCallback((entry: WorkbenchEntry): void => {
    setWbForm({
      id: entry.id,
      name: entry.name,
      url: entry.target.kind === 'website' ? entry.target.url : ''
    })
    setWbFormError('')
    setWbFormOpen(true)
  }, [])

  const submitWbEntry = useCallback((): void => {
    const result = upsertWorkbenchEntry(wbEntries, { name: wbForm.name, url: wbForm.url }, wbForm.id)
    if (!result.ok) {
      setWbFormError(result.message ?? '入口不合法')
      return
    }
    persistWbEntries(result.entries)
    setWbForm({ id: null, name: '', url: '' })
    setWbFormError('')
    setWbFormOpen(false)
  }, [wbEntries, wbForm, persistWbEntries])

  /* ---------- 书签（settings 顶层扁平键） ---------- */
  useEffect(() => {
    void api.settings.get().then((settings) => {
      // 书签栏可见性：脏值（非 boolean）一律回落「可见」，与达笔默认 barVisible=!0 同口径
      const barRaw = settings[BOOKMARK_BAR_KEY]
      setBmBarVisible(typeof barRaw === 'boolean' ? barRaw : true)
      // 双击关标签页：脏值一律回落 false（与达笔 browserDoubleClickClosesTab 缺省 false 同口径）
      const dblRaw = settings[DOUBLE_CLICK_CLOSE_KEY]
      setDblCloseTab(dblRaw === true)
      // 第一百四十一阶段：标签页位置 / 垂直标签栏折叠与宽度（脏值一律回落缺省）
      const posRaw = settings[TAB_POSITION_KEY]
      setTabPosition(posRaw === 'vertical' ? 'vertical' : 'horizontal')
      const colRaw = settings[VERT_COLLAPSED_KEY]
      setVertCollapsed(colRaw === true)
      const wRaw = settings[VERT_WIDTH_KEY]
      const w =
        typeof wRaw === 'number' && Number.isFinite(wRaw)
          ? Math.min(VERT_WIDTH_MAX, Math.max(VERT_WIDTH_MIN, Math.round(wRaw)))
          : VERT_WIDTH_DEFAULT
      setVertWidth(w)
      vertWidthRef.current = w
      const raw = settings[BOOKMARK_KEY]
      if (Array.isArray(raw)) {
        const list = raw
          .filter((b): b is { title: string; url: string; folderId?: string } => {
            const o = b as { title?: unknown; url?: unknown }
            return typeof o?.title === 'string' && typeof o?.url === 'string'
          })
          .map((b) =>
            typeof b.folderId === 'string'
              ? { title: b.title, url: b.url, folderId: b.folderId }
              : { title: b.title, url: b.url }
          )
        if (list.length > 0) setBookmarks(list)
      }
      // 第一百一十三阶段：文件夹树（脏值条目直接丢弃）
      const fRaw = settings[BOOKMARK_FOLDER_KEY]
      if (Array.isArray(fRaw)) {
        const fl = fRaw
          .filter((f): f is { id: string; title: string; parentId?: string } => {
            const o = f as { id?: unknown; title?: unknown }
            return typeof o?.id === 'string' && typeof o?.title === 'string'
          })
          .map((f) =>
            typeof f.parentId === 'string'
              ? { id: f.id, title: f.title, parentId: f.parentId }
              : { id: f.id, title: f.title }
          )
        setFolders(fl)
      }
    })
  }, [])

  /* ---------- 第一百一十三阶段：书签文件夹树派生数据 ---------- */
  /** 书签栏根级文件夹（parentId 缺省） */
  const rootFolders = useMemo(() => folders.filter((f) => !f.parentId), [folders])
  /** 书签栏根级书签（folderId 缺省） */
  const rootBookmarks = useMemo(() => bookmarks.filter((b) => !b.folderId), [bookmarks])

  /* ---------- 第一百一十五阶段：书签栏溢出折叠 ---------- */
  /** 量可用宽度时要扣掉的固定占位（左右 padding / 新建文件夹按钮 / 项间距） */
  const BM_BAR_PAD = 8
  const BM_NEW_W = 24
  const BM_CHEVRON_W = 24
  const BM_GAP = 4

  /**
   * 量一遍根级条目，算出哪些要从尾部折叠进 chevron。
   * 量之前先把被折叠项临时展开（同一帧内完成，不会闪），量完立刻按结果恢复。
   */
  const measureBmOverflow = useCallback((): void => {
    const bar = bmBarRef.current
    if (!bar) return
    const wraps = Array.from(bar.querySelectorAll<HTMLElement>('.wb-bm-wrap'))
    for (const w of wraps) w.style.display = ''
    const avail = bar.clientWidth - BM_BAR_PAD * 2 - BM_NEW_W - BM_GAP
    const widths = wraps.map((w) => w.getBoundingClientRect().width + BM_GAP)
    const total = widths.reduce((a, b) => a + b, 0)
    let next: string[] = []
    if (total > avail) {
      let used = 0
      let cut = wraps.length
      for (let i = 0; i < wraps.length; i += 1) {
        if (used + widths[i] > avail - BM_CHEVRON_W - BM_GAP) {
          cut = i
          break
        }
        used += widths[i]
      }
      next = wraps
        .slice(cut)
        .map((w) => w.dataset.bmKey || '')
        .filter(Boolean)
    }
    const prev = bmHiddenRef.current
    if (next.length !== prev.length || next.some((k, i) => k !== prev[i])) {
      bmHiddenRef.current = next
      setBmHidden(next)
      if (next.length === 0) setBmMore(null)
    }
    // 状态没变时 React 不会重渲染 → 这里手动把内联 display 恢复到折叠结果上
    for (const w of wraps) {
      w.style.display = next.includes(w.dataset.bmKey || '') ? 'none' : ''
    }
  }, [])

  // 每次渲染后重量（条目 / 标题 / 重命名宽度都会变）；窗口缩放也重量
  useEffect(() => {
    measureBmOverflow()
  })
  useEffect(() => {
    const onResize = (): void => measureBmOverflow()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [measureBmOverflow])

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
    // C9：面板已分离到独立窗口 → 主窗不再占位（标签页 view 在那个窗口里，由它自己报位置）
    if (panelMode === 'detached') {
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
  }, [showHome, activeTabId, panelMode])

  /* ---------- 动作 ---------- */

  /** 打开一个 URL：没有活动页就新开标签页，否则在活动页里导航（typed=地址栏键入提交） */
  const goto = useCallback(
    (raw: string, typed = false): void => {
      const url = normalizeUrl(raw)
      if (!url) {
        setUrlHint('请输入网址（含 . 或 http://）')
        return
      }
      setUrlHint('')
      setOmniOpen(false)
      setHomeActive(false)
      if (activeTabId === null) {
        void api.host.openTab(url, { typed }).then(applyTabs)
      } else {
        void api.host.navigate(url, typed).then(applyTabs)
      }
    },
    [activeTabId, applyTabs]
  )

  /** 第一百零八阶段：查联想（历史走主进程，书签在渲染侧按达笔分数合并） */
  const requestSuggest = useCallback(
    (raw: string): void => {
      const q = raw.trim().toLowerCase()
      if (!q) {
        setOmni([])
        setOmniOpen(false)
        return
      }
      const seq = ++omniSeqRef.current
      void api.host
        .historySuggest(q, OMNIBOX_LIMIT)
        .then((hist) => {
          if (seq !== omniSeqRef.current) return
          const seen = new Set(hist.map((h) => h.url))
          // 达笔 BookmarkSuggestionIndex 口径：host/url/去scheme 前缀命中 1500，包含命中 400
          const bm: OmniboxItem[] = []
          for (const b of bookmarks) {
            if (seen.has(b.url)) continue
            const u = b.url.toLowerCase()
            const t = (b.title ?? '').toLowerCase()
            let hostv = ''
            try {
              hostv = new URL(b.url).hostname.toLowerCase()
            } catch {
              /* 非法 URL 不参联想 */
            }
            const strip = u.replace(/^https?:\/\//, '')
            const prefix = hostv.startsWith(q) || u.startsWith(q) || strip.startsWith(q)
            const sub = u.includes(q) || t.includes(q)
            if (!prefix && !sub) continue
            bm.push({ url: b.url, title: b.title || b.url, kind: 'bookmark', score: prefix ? 1500 : 400 })
          }
          const merged: OmniboxItem[] = hist
            .map((h): OmniboxItem => ({ url: h.url, title: h.title, kind: 'history', score: h.score }))
            .concat(bm)
            .sort((a, b) => b.score - a.score)
            .slice(0, OMNIBOX_LIMIT)
          setOmni(merged)
          setOmniIdx(-1)
          setOmniOpen(merged.length > 0)
        })
        .catch(() => {
          if (seq !== omniSeqRef.current) return
          setOmni([])
          setOmniOpen(false)
        })
    },
    [bookmarks]
  )

  /** 选中一条联想：填回输入框并导航（选条目不算「键入提交」，达笔同款口径） */
  const selectOmni = useCallback(
    (item: OmniboxItem): void => {
      setUrlText(item.url)
      setOmniOpen(false)
      goto(item.url, false)
    },
    [goto]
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
      // 第一百零九阶段：关闭即作废「双击手势记录」，避免陈旧记录误关别的标签
      dblTabRef.current = null
      const gone = tabs.find((t) => t.tabId === tabId)
      void api.host.closeTab(tabId).then((list) => {
        applyTabs(list)
        if (list.length === 0) setHomeActive(true)
        // 第一百零六阶段：记入关闭栈（Ctrl+Shift+T / 搜索面板可恢复）
        if (gone && gone.url) {
          setClosedTabs((prev) =>
            [
              {
                url: gone.url,
                title: gone.title && gone.title !== 'about:blank' ? gone.title : gone.url,
                closedAt: Date.now()
              },
              ...prev.filter((c) => c.url !== gone.url)
            ].slice(0, CLOSED_TAB_LIMIT)
          )
        }
      })
    },
    [applyTabs, tabs]
  )

  /** 第一百零六阶段：恢复最近关闭的标签页（不传则恢复最近一条） */
  const reopenClosed = useCallback(
    (target?: ClosedTab): void => {
      const item = target ?? closedTabs[0]
      if (!item) return
      setClosedTabs((prev) => prev.filter((c) => c !== item))
      setHomeActive(false)
      if (!item.group) {
        void api.host.openTab(item.url).then(applyTabs)
        return
      }
      // 第一百四十二阶段：整组恢复（达笔「关闭后可用 Ctrl/⌘+Shift+T 恢复整组」）
      const src = item.group
      const g = createGroup(groups, src.color)
      void (async () => {
        const opened: number[] = []
        let list: HostTabInfo[] = []
        for (const t of src.tabs) {
          const before = new Set(list.map((x) => x.tabId))
          list = await api.host.openTab(t.url)
          const fresh = list.find((x) => !before.has(x.tabId))
          if (fresh) opened.push(fresh.tabId)
        }
        applyTabs(list)
        setGroups((prev) => (prev.some((x) => x.id === g.id) ? prev : [...prev, { ...g, name: src.name }]))
        setTabGroupOf((prev) => {
          let next = prev
          for (const id of opened) next = assignTab(next, id, g.id)
          return next
        })
      })()
    },
    [applyTabs, closedTabs, groups]
  )

  /* ------------------------------------------------------------------
   * 标签分组（第一百四十二阶段 · 对齐达笔 browser-group-panel）
   * ------------------------------------------------------------------ */

  /** 打开分组面板（锚在分组徽标下方；达笔是独立窗口，ecclaw 用渲染侧弹层） */
  const openGroupPanel = useCallback((groupId: string, anchor: HTMLElement): void => {
    const rect = anchor.getBoundingClientRect()
    setGroupPanel({ groupId, x: rect.left, y: rect.bottom + 4 })
    setGroupConfirm(null)
  }, [])

  /** 新建分组并把标签放进去（达笔「添加到新分组」/ 子菜单「新建分组」） */
  const createGroupWithTab = useCallback(
    (tabId: number): void => {
      const g = createGroup(groups)
      setGroups((prev) => (prev.some((x) => x.id === g.id) ? prev : [...prev, g]))
      setTabGroupOf((prev) => assignTab(prev, tabId, g.id))
    },
    [groups]
  )

  /** 把标签加入已有分组（达笔子菜单里选一个分组） */
  const addTabToGroup = useCallback((tabId: number, groupId: string): void => {
    setTabGroupOf((prev) => assignTab(prev, tabId, groupId))
  }, [])

  /** 从分组移出（达笔「从分组中移除」；组空了则分组一并消失） */
  const removeTabFromGroup = useCallback(
    (tabId: number): void => {
      const next = unassignTab(tabGroupOf, tabId)
      setTabGroupOf(next)
      setGroups((prev) => pruneEmptyGroups(prev, tabs, next))
      // 记下「用户移出」→ 盘上旧条目作废
      const t = tabs.find((x) => x.tabId === tabId)
      if (t) groupRemovedRef.current.add(tabGroupKey(t.partition, t.url))
    },
    [tabGroupOf, tabs]
  )

  /** 更新分组（名称 / 颜色 / 折叠） */
  const updateGroup = useCallback((groupId: string, patch: Partial<Omit<TabGroup, 'id'>>): void => {
    setGroups((prev) => prev.map((g) => (g.id === groupId ? { ...g, ...patch } : g)))
  }, [])

  /** 在分组内新增标签页（达笔「在分组内添加新标签页」） */
  const addTabInGroup = useCallback(
    (groupId: string): void => {
      void api.host.openTab('about:blank').then((list) => {
        applyTabs(list)
        const fresh = list[list.length - 1]
        if (fresh) setTabGroupOf((prev) => assignTab(prev, fresh.tabId, groupId))
      })
      setGroupPanel(null)
    },
    [applyTabs]
  )

  /** 关闭整组（达笔「关闭分组」：组内标签页全关，整组可从最近关闭恢复） */
  const closeGroup = useCallback(
    (groupId: string): void => {
      const g = groups.find((x) => x.id === groupId)
      const members = groupMembers(tabs, tabGroupOf, groupId)
      if (!g || members.length === 0) {
        setGroupPanel(null)
        return
      }
      const urls = members.map((t) => ({
        url: t.url,
        title: t.title && t.title !== 'about:blank' ? t.title : t.url
      }))
      void (async () => {
        let list: HostTabInfo[] = []
        for (const m of members) list = await api.host.closeTab(m.tabId)
        applyTabs(list)
        setClosedTabs((prev) =>
          [
            {
              url: urls[0].url,
              title: groupLabel(g),
              closedAt: Date.now(),
              group: { id: g.id, name: g.name, color: g.color, tabs: urls }
            },
            ...prev.filter((c) => c.group?.id !== g.id)
          ].slice(0, CLOSED_TAB_LIMIT)
        )
        groupDeletedRef.current.add(groupId)
        setTabGroupOf((prev) => {
          const next = { ...prev }
          for (const m of members) delete next[m.tabId]
          return next
        })
        setGroupPanel(null)
        setGroupConfirm(null)
      })()
    },
    [applyTabs, groups, tabGroupOf, tabs]
  )

  /** 取消分组（达笔「取消分组」：组内标签页仍保持打开） */
  const ungroupGroup = useCallback((groupId: string): void => {
    setTabGroupOf((prev) => {
      const next = { ...prev }
      for (const [tabId, gid] of Object.entries(next)) if (gid === groupId) delete next[Number(tabId)]
      return next
    })
    groupDeletedRef.current.add(groupId)
    setGroupPanel(null)
    setGroupConfirm(null)
  }, [])

  /** 删除分组（达笔「删除分组」：组内标签页会关闭，可从最近关闭恢复整组） */
  const deleteGroup = useCallback(
    (groupId: string): void => {
      closeGroup(groupId)
      setGroupConfirm(null)
    },
    [closeGroup]
  )

  // 分组归属随标签增减清理（标签没了 → 归属清掉；组空了 → 组消失）
  useEffect(() => {
    const pruned = pruneAssignment(tabGroupOf, tabs)
    if (Object.keys(pruned).length !== Object.keys(tabGroupOf).length) setTabGroupOf(pruned)
    const kept = pruneEmptyGroups(groups, tabs, pruned)
    if (kept.length !== groups.length) setGroups(kept)
  }, [groups, tabGroupOf, tabs])

  /* ------------------------------------------------------------------
   * 分组跨重启持久化（第一百四十四阶段 · 对齐达笔 tab.groupId 序列化）
   *
   * 落盘口径：settings 顶层扁平键 browserTabGroups（主进程 ecclaw-settings.json）。
   *   - 不改 IPC 契约：settings:get / settings:set 本就是通用键值通道，新键顶层扁平即可
   *     → electron/shared/types.ts / preload / main/index.ts 全不动（不触发全量 L1）。
   *   - 不放渲染侧 localStorage：prod 走 file:// origin（localStorage 不可靠），且仓内零先例。
   * 键口径：标签 id 由主进程 tabSeq 顺延分配、重启后重排 → 不能当键；
   *   改用 partition + url 派生键（同一 partition 同一 URL 多开 → 按出现顺序配对）。
   * ------------------------------------------------------------------ */
  /** 盘上的落盘状态（启动读回；写回后更新） */
  const groupStateRef = useRef<PersistedGroupState | null>(null)
  /** 已认领的落盘条目（key|groupId）—— 同一条目只认领一次 */
  const groupUsedRef = useRef<Set<string>>(new Set())
  /** 运行时镜像（effect 里读最新值，避免闭包过期） */
  const groupsRef = useRef<TabGroup[]>([])
  const tabGroupOfRef = useRef<GroupAssignment>({})
  const tabsRef = useRef<HostTabInfo[]>([])
  /** 盘上状态是否已读回来（没读回来之前一律不许写回，否则会抹掉盘上的状态） */
  const [groupsLoaded, setGroupsLoaded] = useState(false)

  // 启动：读回落盘状态
  useEffect(() => {
    let alive = true
    void api.settings.get().then((settings) => {
      if (!alive) return
      groupStateRef.current = parseGroupState(settings[TAB_GROUPS_KEY])
      setGroupsLoaded(true)
    })
    return () => {
      alive = false
    }
  }, [])

  // 运行时镜像（声明在还原/写回之前 → 它们读到的是最新值）
  useEffect(() => {
    groupsRef.current = groups
    tabGroupOfRef.current = tabGroupOf
    tabsRef.current = tabs
  }, [groups, tabGroupOf, tabs])

  // 还原：盘上条目按派生键（partition+url）配对当前标签 —— tabId 重排也不影响对上
  useEffect(() => {
    if (!groupsLoaded) return
    const state = groupStateRef.current
    if (!state) return
    const current = tabGroupOfRef.current
    const candidates = tabs.filter((t) => !current[t.tabId])
    if (candidates.length === 0) return
    // 用户已移出 / 已删掉的组不再复活
    const usable = state.entries.filter(
      (e) => !groupRemovedRef.current.has(e.key) && !groupDeletedRef.current.has(e.groupId)
    )
    const { assignment, used } = restoreGroupAssignment(usable, candidates, groupUsedRef.current)
    groupUsedRef.current = used
    const valid = Object.keys(assignment).filter((id) =>
      state.groups.some((g) => g.id === assignment[Number(id)])
    )
    if (valid.length === 0) return
    const nextAssign = { ...current }
    for (const id of valid) nextAssign[Number(id)] = assignment[Number(id)]
    tabGroupOfRef.current = nextAssign
    setTabGroupOf(nextAssign)
    // 命中的分组要进 UI（没命中的空组不进 —— 与既有 pruneEmptyGroups 口径一致）
    setGroups((prev) => {
      const defs = valid
        .map((id) => state.groups.find((g) => g.id === assignment[Number(id)]))
        .filter((g): g is TabGroup => !!g)
        .filter((g) => !prev.some((p) => p.id === g.id))
        .filter((g) => !groupDeletedRef.current.has(g.id))
      if (defs.length === 0) return prev
      return [...prev, ...defs]
    })
  }, [tabs, groupsLoaded])

  // 写回：分组定义/归属变了（改名改色入组出组关组）或分组标签的键变了（导航过）→ 落盘
  useEffect(() => {
    if (!groupsLoaded) return
    const live = serializeGroupState(groupsRef.current, tabGroupOfRef.current, tabsRef.current)
    const disk = groupStateRef.current
    // 用户移出分组时记下的键：只有该标签现在确实没有归属时才算数
    const liveKeys = new Set(live.entries.map((e) => e.key))
    const removedKeys = [...groupRemovedRef.current].filter((k) => !liveKeys.has(k))
    // 用户删掉的组：从「已删」集合里剔除仍活着的 id（新建分组可能复用同一个 id）
    const deletedGroups = [...groupDeletedRef.current].filter(
      (id) => !groupsRef.current.some((g) => g.id === id)
    )
    const merged = mergeGroupState(live, disk, deletedGroups, removedKeys)
    if (groupStateSignature(merged) === groupStateSignature(disk)) return
    groupStateRef.current = merged
    groupUsedRef.current = new Set(
      merged.entries
        .filter((e) => live.entries.some((l) => l.key === e.key && l.groupId === e.groupId))
        .map((e) => groupEntryId(e))
    )
    void api.settings.set({ [TAB_GROUPS_KEY]: merged })
  }, [groups, tabGroupOf, tabs, groupsLoaded])

  // C11（A）：上报运行时分组态给主进程（纯内存）→ 补进面板快照的运行时归属 → 分离窗按 tabId 归属，
  // 导航改 URL 也不会瞬时掉组。关键：**只依赖 groups/tabGroupOf**（不依赖 tabs）——
  // 否则「导航 → 上报 → 广播 → …」会自我放大成死循环（stage 1 §4 风险 1）。
  useEffect(() => {
    if (!groupsLoaded) return
    void api.browser.syncGroups({ groups, tabGroupOf })
  }, [groups, tabGroupOf, groupsLoaded])

  /* ------------------------------------------------------------------
   * 标签顺序跨重启持久化（第一百四十九阶段 · 对齐达笔会话 V2 tabs 数组序）
   *
   * 顺序权威 = 主进程 tabOrder（phase148 的 host:tabs-reorder）；
   * 渲染侧只做两件事：启动时按落盘键序算目标序提交一次；顺序变了写回 settings。
   *   - 键口径 partition + '\0' + url（禁用 tabId）；同一键多开按出现顺序配对；
   *   - 坏数据 / 一个都对不上 → 不排序（fail-closed），也不回写（由后续变更自然覆盖）；
   *   - 还原完成前禁止写回（否则会把盘上顺序覆盖成启动默认的 tabId 升序）。
   * ------------------------------------------------------------------ */
  const orderStateRef = useRef<PersistedTabOrder | null>(null)
  const [orderLoaded, setOrderLoaded] = useState(false)
  /** 还原是否已处理完（true 之后才允许写回） */
  const [orderReady, setOrderReady] = useState(false)
  const orderAppliedRef = useRef(false)

  // 启动：读回落盘顺序
  useEffect(() => {
    let alive = true
    void api.settings.get().then((settings) => {
      if (!alive) return
      orderStateRef.current = parseTabOrder(settings[TAB_ORDER_KEY])
      setOrderLoaded(true)
    })
    return () => {
      alive = false
    }
  }, [])

  // 还原：标签就绪后按存序算目标序 → 一次 reorderTabs（不新增 IPC）
  useEffect(() => {
    if (!orderLoaded || orderAppliedRef.current) return
    if (!orderStateRef.current) {
      orderAppliedRef.current = true
      setOrderReady(true)
      return
    }
    if (tabs.length === 0) return
    const next = restoreTabOrder(
      orderStateRef.current.keys,
      tabs.map((t) => ({ tabId: t.tabId, partition: t.partition, url: t.url }))
    )
    orderAppliedRef.current = true
    if (!next || next.join(',') === tabs.map((t) => t.tabId).join(',')) {
      setOrderReady(true)
      return
    }
    void api.host.reorderTabs(next).then((list) => {
      applyTabs(list)
      setOrderReady(true)
    })
  }, [orderLoaded, tabs, applyTabs])

  // 写回：顺序变化（拖拽 / 开 / 关 / 固定）→ 落盘已提交序
  useEffect(() => {
    if (!orderLoaded || !orderReady || tabs.length === 0) return
    const live = serializeTabOrder(
      tabs.map((t) => ({ tabId: t.tabId, partition: t.partition, url: t.url }))
    )
    if (tabOrderSignature(live) === tabOrderSignature(orderStateRef.current)) return
    orderStateRef.current = live
    void api.settings.set({ [TAB_ORDER_KEY]: live })
  }, [orderLoaded, orderReady, tabs])

  /* ------------------------------------------------------------------
   * 标签拖拽入组（第一百四十三阶段 · 对齐达笔渲染层 gs()）
   * 落点判定是纯函数（src/lib/tab-groups.ts 的 resolveGroupDrop），
   * 这里只负责取几何：徽标矩形 + 组内标签包围盒。
   * ------------------------------------------------------------------ */

  /** 拖拽落点区域（徽标矩形 + 组内标签整体包围盒） */
  const collectDropZones = useCallback((excludeTabId?: number): GroupDropZone[] => {
    const strip = document.querySelector('[data-testid="wb-tabs"]')
    if (!strip) return []
    const zones: GroupDropZone[] = []
    for (const g of groups) {
      const chipEl = strip.querySelector(`[data-group-chip="${g.id}"]`)
      if (!chipEl) continue
      const cr = chipEl.getBoundingClientRect()
      // C11（B-②）回归修复：被拖标签跟随指针（transform）后，若仍算进本组 members
      // 包围盒，它会拖着「本组落点区」跟到指针下 → 落空白被判成落回本组（self），
      // 标签永远移不出分组。被拖者不是自己的落点对象 → 从本组 members 里剔除。
      const memberEls = Array.from(strip.querySelectorAll(`[data-group-id="${g.id}"]`)).filter(
        (el) => excludeTabId === undefined || Number(el.getAttribute('data-tab-id')) !== excludeTabId
      )
      const rects: DropRect[] = memberEls.map((el) => {
        const r = el.getBoundingClientRect()
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
      })
      zones.push({
        groupId: g.id,
        chip: { left: cr.left, top: cr.top, right: cr.right, bottom: cr.bottom },
        members: unionRects(rects)
      })
    }
    return zones
  }, [groups])

  /** 落点 → 目标分组（null = 落点不在任何分组 → 移出分组） */
  const resolveDrop = useCallback(
    (x: number, y: number, tabId: number): GroupDropResult =>
      resolveGroupDrop(x, y, collectDropZones(tabId), tabGroupOf[tabId] ?? null),
    [collectDropZones, tabGroupOf]
  )

  /* ------------------------------------------------------------------
   * 标签拖拽排序（第一百四十八阶段 · 对齐达笔渲染层 gs()/sT()/Us()）
   *
   * 落点分三路（phase143 的「落哪个组」之上加一路「落在同桶标签上 = 排序」）：
   *   - 落徽标 / 落他组标签 → 入组（第一百四十三阶段）
   *   - 落同组标签 / 落同为未分组的标签 → 排序（本阶段）
   *   - 落空白 → 移出分组（第一百四十三阶段）
   * 顺序权威 = 主进程 tabOrder（第一百四十八阶段新增的 IPC 契约）。
   * ------------------------------------------------------------------ */

  /** 标签矩形（DOM 序；水平用 left/right，垂直用 top/bottom） */
  const collectOrderRects = useCallback((): OrderRect[] => {
    const strip = document.querySelector('[data-testid="wb-tabs"]')
    if (!strip) return []
    const out: OrderRect[] = []
    for (const el of Array.from(strip.querySelectorAll('[data-tab-id]'))) {
      const id = Number(el.getAttribute('data-tab-id'))
      if (!Number.isFinite(id)) continue
      const r = el.getBoundingClientRect()
      out.push({ tabId: id, left: r.left, right: r.right, top: r.top, bottom: r.bottom })
    }
    return out
  }, [])

  /** 指针落在哪个标签上（排除被拖的那个） */
  const tabIdAtPoint = useCallback(
    (x: number, y: number, excludeId: number): number | null => {
      for (const r of collectOrderRects()) {
        if (r.tabId === excludeId) continue
        if (x < r.left || x > r.right) continue
        if (y < (r.top ?? 0) || y > (r.bottom ?? 0)) continue
        return r.tabId
      }
      return null
    },
    [collectOrderRects]
  )

  /**
   * 排序：把 dragId 挪到落点位置（桶 = 同一分组 / 都是未分组）。
   * 渲染侧算扁平序 → 一次 IPC → 主进程 tabOrder 为准 → emitTabs() → 标签条重排。
   */
  const reorderTab = useCallback(
    (dragId: number, x: number, y: number): void => {
      const order = tabsRef.current.map((t) => t.tabId)
      if (!order.includes(dragId)) return
      const gid = tabGroupOfRef.current[dragId] ?? null
      const bucket = order.filter((id) => (tabGroupOfRef.current[id] ?? null) === gid)
      const rects = collectOrderRects()
      const axis: 'x' | 'y' = vertical ? 'y' : 'x'
      const beforeId = resolveOrderDrop(bucket, rects, dragId, axis === 'y' ? y : x, axis)
      const next = reorderWithinBucket(order, bucket, dragId, beforeId)
      if (next.join(',') === order.join(',')) return
      void api.host.reorderTabs(next).then(applyTabs)
    },
    [applyTabs, collectOrderRects, vertical]
  )

  /* ------------------------------------------------------------------
   * 整组拖拽（第一百四十九阶段 · 对齐达笔 Us()：第四条独立落点通道）
   *
   * 通道隔离（不得复用前三条）：
   *   - 落徽标 / 落他组标签 = 入组（phase143）
   *   - 落同桶标签 = 排序（phase148）
   *   - 落空白 = 移出分组（phase143）
   *   - 拖分组徽标 = 整段挪位（本通道：指针down 在徽标上，pointerup 只算槽位，不看标签命中）
   * 落点 = 顶层槽位 after-anchor；pinned 不参与（提交时保持其原位置不动）。
   * ------------------------------------------------------------------ */

  /** 顶层槽位（未分组单标签 + 分组段整块；折叠组只取徽标矩形；pinned 排除） */
  const collectGroupSlots = useCallback((): GroupSlotRect[] => {
    const strip = document.querySelector('[data-testid="wb-tabs"]')
    if (!strip) return []
    const live = tabsRef.current.filter((t) => !t.pinned)
    const slots: GroupSlotRect[] = []
    for (const seg of buildSegments(live, groupsRef.current, tabGroupOfRef.current)) {
      if (seg.type === 'tab') {
        const el = strip.querySelector(`[data-tab-id="${seg.tab.tabId}"]`)
        if (!el) continue
        const r = el.getBoundingClientRect()
        slots.push({
          groupId: null,
          firstTabId: seg.tab.tabId,
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom
        })
        continue
      }
      const first = seg.tabs[0]
      if (!first) continue
      const rects: DropRect[] = []
      const chipEl = strip.querySelector(`[data-group-chip="${seg.group.id}"]`)
      if (chipEl) {
        const cr = chipEl.getBoundingClientRect()
        rects.push({ left: cr.left, top: cr.top, right: cr.right, bottom: cr.bottom })
      }
      for (const el of Array.from(strip.querySelectorAll(`[data-group-id="${seg.group.id}"]`))) {
        const r = el.getBoundingClientRect()
        rects.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom })
      }
      const box = unionRects(rects)
      if (!box) continue
      slots.push({
        groupId: seg.group.id,
        firstTabId: first.tabId,
        left: box.left,
        right: box.right,
        top: box.top,
        bottom: box.bottom
      })
    }
    return slots
  }, [])

  /** 整组挪位：算目标序 → 一次现有 IPC（契约不变）→ 主进程 tabOrder 为准 */
  const moveGroupTo = useCallback(
    (groupId: string, x: number, y: number): void => {
      const list = tabsRef.current
      const order = list.map((t) => t.tabId)
      const pinned = new Set(list.filter((t) => t.pinned).map((t) => t.tabId))
      const rest = order.filter((id) => !pinned.has(id))
      const members = rest.filter((id) => tabGroupOfRef.current[id] === groupId)
      if (members.length === 0) return
      const axis: 'x' | 'y' = vertical ? 'y' : 'x'
      const beforeId = resolveGroupSlotDrop(collectGroupSlots(), groupId, axis === 'y' ? y : x, axis)
      const moved = moveGroupInOrder(rest, members, beforeId)
      if (moved.join(',') === rest.join(',')) return
      // pinned 保持原槽位不动；非 pinned 槽位按新序填回
      const next = order.slice()
      let k = 0
      for (let i = 0; i < next.length; i += 1) {
        if (pinned.has(next[i])) continue
        next[i] = moved[k]
        k += 1
      }
      void api.host.reorderTabs(next).then(applyTabs)
    },
    [applyTabs, collectGroupSlots, vertical]
  )

  /* ------------------------------------------------------------------
   * 拖拽让位预览（第一百五十二阶段 · C2 · 对齐达笔渲染层 tn Map）
   *
   * 两档 = 同一个机制（一张计划表的两列），区别只在作用对象：
   *   - 单标签档（通道三：拖标签）：被拖标签**两侧的中间标签**逐个平移 ±(被拖宽 + gap)
   *   - 整组档（通道四：拖组徽标 / 单成员组拖成员）：被拖组**两侧的中间槽位**逐个平移 ±(组宽 + gap)
   *     （ecclaw 标签条扁平渲染、没有分组容器 ⇒ 整组档落到「组徽标 + 组内成员一起平移」）
   *
   * 落点锚点复用既有中点法（resolveOrderDrop / resolveGroupSlotDrop），不新写第二套规则。
   * 让位只在拖拽中存在（松手即复位）；每次 pointermove 重算（无节流、无 rAF）。
   * ------------------------------------------------------------------ */

  /** 沿拖拽轴的槽位长度（横排 = 宽，竖排 = 高） */
  const giveWayExtent = useCallback(
    (r: { left: number; right: number; top?: number; bottom?: number }): number =>
      vertical && r.top !== undefined && r.bottom !== undefined ? r.bottom - r.top : r.right - r.left,
    [vertical]
  )

  /** 拖拽刚激活：量一次「未位移」的基准（之后每次 pointermove 都用这份，别再测实时 rect） */
  const captureGiveWayBase = useCallback((): void => {
    const strip = document.querySelector('[data-testid="wb-tabs"]')
    if (!strip) {
      giveWayBaseRef.current = null
      return
    }
    // 固定页不参与让位（达笔 pinned 在独立容器里，不进 Z.tabs）
    const pinned = new Set(tabsRef.current.filter((t) => t.pinned).map((t) => t.tabId))
    const order: number[] = []
    const rects: OrderRect[] = []
    const tabItems: GiveWayItem[] = []
    for (const el of Array.from(strip.querySelectorAll('[data-tab-id]'))) {
      const id = Number(el.getAttribute('data-tab-id'))
      if (!Number.isFinite(id) || pinned.has(id)) continue
      const r = el.getBoundingClientRect()
      order.push(id)
      rects.push({ tabId: id, left: r.left, right: r.right, top: r.top, bottom: r.bottom })
      tabItems.push({
        id: String(id),
        left: r.left,
        width: giveWayExtent(r),
        kind: 'tab',
        // C11（B-③）：带上所属分组，供 computeGiveWayOffsets 算徽标补偿（c{id}）
        groupId: tabGroupOfRef.current[id]
      })
    }
    const slots = collectGroupSlots()
    const slotItems: GiveWayItem[] = slots.map((s) =>
      s.groupId
        ? { id: s.groupId, left: s.left, width: giveWayExtent(s), kind: 'group' }
        : { id: String(s.firstTabId), left: s.left, width: giveWayExtent(s), kind: 'tab' }
    )
    giveWayBaseRef.current = { order, rects, tabItems, slots, slotItems }
  }, [collectGroupSlots, giveWayExtent])

  /** 视口坐标 → 标签条内容坐标（标签条可横向滚动；绝对定位伪元素按内容坐标落位） */
  const toStripPos = useCallback((p: { x: number; y: number }): { x: number; y: number } => {
    const strip = document.querySelector('[data-testid="wb-tabs"]')
    if (!strip) return p
    const r = strip.getBoundingClientRect()
    return {
      x: p.x - r.left + strip.scrollLeft,
      y: p.y - r.top + strip.scrollTop
    }
  }, [])

  /** 让位计划落到 state（指纹比对 → 计划没变就不重渲染） */
  const applyGiveWay = useCallback(
    (frame: GiveWayFrame | null): void => {
      const plan = frame?.plan ?? null
      const caret = frame?.caret ? toStripPos(frame.caret) : null
      const sig = plan
        ? `${Array.from(plan.tabOffsets.entries())
            .map(([k, v]) => `${k}=${v}`)
            .join(',')}|${Array.from(plan.groupOffsets.entries())
            .map(([k, v]) => `${k}=${v}`)
            .join(',')}|${Array.from(plan.chipOffsets.entries())
            .map(([k, v]) => `${k}=${v}`)
            .join(',')}`
        : ''
      const csig = caret ? `${Math.round(caret.x)},${Math.round(caret.y)}` : ''
      if (sig === giveWaySigRef.current && csig === giveWayCaretSigRef.current) return
      giveWaySigRef.current = sig
      giveWayCaretSigRef.current = csig
      setGiveWay(plan)
      setDropCaret(caret)
    },
    [toStripPos]
  )

  /** 清掉让位（拖拽结束 / 取消 → 位移归零，元素回原位） */
  const clearGiveWay = useCallback((): void => {
    giveWayBaseRef.current = null
    applyGiveWay(null)
  }, [applyGiveWay])

  /** 单标签档：拖标签时的让位计划（通道三） */
  const computeTabGiveWay = useCallback(
    (tabId: number, x: number, y: number): GiveWayFrame | null => {
      const base = giveWayBaseRef.current
      if (!base || base.order.length === 0) return null
      const axis: 'x' | 'y' = vertical ? 'y' : 'x'
      const pos = axis === 'y' ? y : x
      const I = base.order.indexOf(tabId)
      if (I < 0) return null
      // 落点锚点 = 落位后紧跟在自己后面的那个槽位（既有中点法）
      const beforeId = resolveOrderDrop(base.order, base.rects, tabId, pos, axis)
      // 落点缝隙下标 = 锚点在「被拖者摘掉后的序列」里的下标（达笔 wm() 的 F 口径）
      const rest = base.order.filter((id) => id !== tabId)
      const F = beforeId === null ? rest.length : rest.indexOf(beforeId)
      if (F < 0) return null
      const plan = computeGiveWayOffsets(base.tabItems, String(tabId), F, GIVE_WAY_GAP)
      // 落点插入缝（视口坐标）：锚点槽位的左（上）边；落到末尾 → 末尾槽位的右（下）边 + gap
      const anchor = beforeId === null ? null : (base.rects.find((r) => r.tabId === beforeId) ?? null)
      const tail = rest.length
        ? (base.rects.find((r) => r.tabId === rest[rest.length - 1]) ?? null)
        : null
      const caret = anchor
        ? { x: anchor.left, y: anchor.top ?? 0 }
        : tail
          ? { x: tail.right + GIVE_WAY_GAP, y: (tail.bottom ?? 0) + GIVE_WAY_GAP }
          : null
      return { plan, caret }
    },
    [vertical]
  )

  /** 整组档：拖组时的让位计划（通道四） */
  const computeGroupGiveWay = useCallback(
    (groupId: string, x: number, y: number): GiveWayFrame | null => {
      const base = giveWayBaseRef.current
      if (!base || base.slots.length === 0) return null
      const axis: 'x' | 'y' = vertical ? 'y' : 'x'
      const pos = axis === 'y' ? y : x
      const I = base.slots.findIndex((s) => s.groupId === groupId)
      if (I < 0) return null
      // 落点锚点 = 顶层槽位（既有中点法；拖的组自身已被跳过）
      const beforeId = resolveGroupSlotDrop(base.slots, groupId, pos, axis)
      // 落点缝隙下标 = 锚点槽位在「被拖组摘掉后的槽位序」里的下标
      let F: number
      if (beforeId === null) {
        F = base.slots.length - 1
      } else {
        const ai = base.slots.findIndex((s) => s.firstTabId === beforeId)
        if (ai < 0) return null
        F = ai < I ? ai : ai - 1
      }
      if (F < 0) return null
      const plan = computeGiveWayOffsets(base.slotItems, groupId, F, GIVE_WAY_GAP)
      // 落点插入缝（视口坐标）：锚点槽位的左（上）边；落到末尾 → 末尾槽位的右（下）边 + gap
      const anchor = beforeId === null ? null : (base.slots.find((s) => s.firstTabId === beforeId) ?? null)
      const restSlots = base.slots.filter((s) => s.groupId !== groupId)
      const tail = restSlots.length ? restSlots[restSlots.length - 1] : null
      const caret = anchor
        ? { x: anchor.left, y: anchor.top ?? 0 }
        : tail
          ? { x: tail.right + GIVE_WAY_GAP, y: (tail.bottom ?? 0) + GIVE_WAY_GAP }
          : null
      return { plan, caret }
    },
    [vertical]
  )

  /**
   * 整组拖拽 starter（**唯一**入口）：分组徽标 + 单成员组的成员标签共用这一段。
   * 只设 groupDragRef —— 不碰 dragRef（两条通道互斥，见下方 onTabPointerDown）。
   */
  const startGroupDrag = useCallback((e: ReactPointerEvent, groupId: string): void => {
    groupDragRef.current = { groupId, startX: e.clientX, startY: e.clientY, active: false }
  }, [])

  const onGroupChipPointerDown = useCallback(
    (e: ReactPointerEvent, groupId: string): void => {
      if (e.button !== 0) return
      startGroupDrag(e, groupId)
    },
    [startGroupDrag]
  )

  const onGroupDragPointerMove = useCallback(
    (e: PointerEvent): void => {
      const d = groupDragRef.current
      if (!d) return
      if (!d.active) {
        if (Math.abs(e.clientX - d.startX) < 4 && Math.abs(e.clientY - d.startY) < 4) return
        d.active = true
        dragSuppressRef.current = Date.now()
        // 第一百五十二阶段（C2）：量一次未位移基准（整组档的槽位矩形）
        captureGiveWayBase()
      }
      // C11（B-②）：被拖组跟随指针（每次 pointermove 更新位移；与让位位移叠加）
      setGroupDrag({
        groupId: d.groupId,
        dx: e.clientX - d.startX,
        dy: e.clientY - d.startY
      })
      // 第一百五十二阶段（C2）：整组档让位计划（每次 pointermove 重算）
      applyGiveWay(computeGroupGiveWay(d.groupId, e.clientX, e.clientY))
    },
    [applyGiveWay, captureGiveWayBase, computeGroupGiveWay]
  )

  const onGroupDragPointerUp = useCallback(
    (e: PointerEvent): void => {
      const d = groupDragRef.current
      groupDragRef.current = null
      setGroupDrag(null)
      // 第一百五十二阶段（C2）：松手 → 位移归零（元素回原位）
      clearGiveWay()
      if (!d || !d.active) return
      moveGroupTo(d.groupId, e.clientX, e.clientY)
    },
    [clearGiveWay, moveGroupTo]
  )

  const groupMoveRef = useRef(onGroupDragPointerMove)
  const groupUpRef = useRef(onGroupDragPointerUp)
  useEffect(() => {
    groupMoveRef.current = onGroupDragPointerMove
    groupUpRef.current = onGroupDragPointerUp
  })
  useEffect(() => {
    const move = (e: PointerEvent): void => groupMoveRef.current(e)
    const up = (e: PointerEvent): void => groupUpRef.current(e)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  /** 按下标签（可能开始拖拽；中键 / 关闭按钮不参与） */
  const onTabPointerDown = useCallback(
    (e: ReactPointerEvent, tabId: number): void => {
      if (e.button !== 0) return
      if ((e.target as HTMLElement).closest('.wb-tab-x')) return
      // 第一百五十一阶段（C3）：**单成员组**的成员标签 → 走整组挪位通道
      // （对齐达笔 chunk @1173559：!T && groupId!=null && 组成员数<=1 → Mn(k,"group",gid)）
      // 通道隔离：这里只设 groupDragRef，**不设** dragRef（两条通道不得同时激活）
      // 排除项：垂直标签栏（达笔 !T）；固定页由纯函数早退（达笔 pinned 先 return）
      if (!vertical) {
        const gid = singleMemberGroupId(
          tabsRef.current,
          tabGroupOfRef.current,
          tabId,
          groupsRef.current
        )
        if (gid) {
          startGroupDrag(e, gid)
          return
        }
      }
      dragRef.current = { tabId, startX: e.clientX, startY: e.clientY, active: false }
    },
    [startGroupDrag, vertical]
  )

  const onDragPointerMove = useCallback(
    (e: PointerEvent): void => {
      const d = dragRef.current
      if (!d) return
      if (!d.active) {
        if (Math.abs(e.clientX - d.startX) < 4 && Math.abs(e.clientY - d.startY) < 4) return
        d.active = true
        dragSuppressRef.current = Date.now()
        // 第一百五十二阶段（C2）：量一次未位移基准（标签矩形 / 顶层槽位）
        captureGiveWayBase()
      }
      const hit = resolveDrop(e.clientX, e.clientY, d.tabId)
      // C11（B-②）：被拖标签跟随指针（每次 pointermove 更新位移；与让位位移叠加）
      setTabDrag({
        tabId: d.tabId,
        overGroupId: hit.groupId,
        dx: e.clientX - d.startX,
        dy: e.clientY - d.startY
      })
      // 第一百五十二阶段（C2）：单标签档让位计划（每次 pointermove 重算）
      applyGiveWay(computeTabGiveWay(d.tabId, e.clientX, e.clientY))
    },
    [applyGiveWay, captureGiveWayBase, computeTabGiveWay, resolveDrop]
  )

  const onDragPointerUp = useCallback(
    (e: PointerEvent): void => {
      const d = dragRef.current
      dragRef.current = null
      setTabDrag(null)
      // 第一百五十二阶段（C2）：松手 → 位移归零（元素回原位）
      clearGiveWay()
      if (!d || !d.active) return
      const current = tabGroupOf[d.tabId] ?? null
      // 第一百四十八阶段：落点若在「同桶」标签上 → 排序（分组内重排 / 未分组之间重排）
      const overTab = tabIdAtPoint(e.clientX, e.clientY, d.tabId)
      if (overTab !== null && (tabGroupOf[overTab] ?? null) === current) {
        reorderTab(d.tabId, e.clientX, e.clientY)
        return
      }
      const hit = resolveDrop(e.clientX, e.clientY, d.tabId)
      if (hit.groupId && hit.groupId !== current) addTabToGroup(d.tabId, hit.groupId)
      else if (!hit.groupId && current) removeTabFromGroup(d.tabId)
    },
    [
      addTabToGroup,
      clearGiveWay,
      removeTabFromGroup,
      reorderTab,
      resolveDrop,
      tabGroupOf,
      tabIdAtPoint
    ]
  )

  const dragMoveRef = useRef(onDragPointerMove)
  const dragUpRef = useRef(onDragPointerUp)
  useEffect(() => {
    dragMoveRef.current = onDragPointerMove
    dragUpRef.current = onDragPointerUp
  })
  useEffect(() => {
    const move = (e: PointerEvent): void => dragMoveRef.current(e)
    const up = (e: PointerEvent): void => dragUpRef.current(e)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  /**
   * 第一百五十二阶段（C2）：拖拽被**取消**（浏览器接管 / 指针丢失）→
   * 让位位移复位、拖拽通道关闭（取消的拖拽不提交落点）。
   */
  useEffect(() => {
    const cancel = (): void => {
      dragRef.current = null
      groupDragRef.current = null
      setTabDrag(null)
      setGroupDrag(null)
      clearGiveWay()
    }
    window.addEventListener('pointercancel', cancel)
    return () => window.removeEventListener('pointercancel', cancel)
  }, [clearGiveWay])

  /* ------------------------------------------------------------------
   * 标签页右键菜单（第一百二十阶段 · 对齐达笔 browser-ctx-menu）
   * ------------------------------------------------------------------ */

  /** 打开标签页右键菜单（tabId=null → 标签条空白处：新建 / 恢复关闭的标签页） */
  const openTabCtx = useCallback((e: ReactMouseEvent, tabId: number | null): void => {
    e.preventDefault()
    e.stopPropagation()
    setTabCtx({ x: e.clientX, y: e.clientY, tabId })
  }, [])

  /** 重新加载被右击的那个页（达笔口径：不切换活动页） */
  const reloadOneTab = useCallback(
    (tabId: number): void => {
      setTabCtx(null)
      void api.host.reloadTab(tabId).then(applyTabs)
    },
    [applyTabs]
  )

  /** 复制标签页（达笔 duplicate(id)：同地址新开一页） */
  const duplicateTab = useCallback(
    (t: HostTabInfo): void => {
      setTabCtx(null)
      if (!t.url || t.url === 'about:blank') return
      setHomeActive(false)
      void api.host.openTab(t.url).then(applyTabs)
    },
    [applyTabs]
  )

  /** 固定 / 取消固定（达笔 setPinned：只打标记，不改标签顺序） */
  const togglePinTab = useCallback(
    (t: HostTabInfo): void => {
      setTabCtx(null)
      void api.host.setTabPinned(t.tabId, !t.pinned).then(applyTabs)
    },
    [applyTabs]
  )

  /** 静音 / 取消静音（达笔 setMuted） */
  const toggleMuteTab = useCallback(
    (t: HostTabInfo): void => {
      setTabCtx(null)
      void api.host.setTabMuted(t.tabId, !t.muted).then(applyTabs)
    },
    [applyTabs]
  )

  /** 关闭其他标签页（达笔口径：除目标页外全部关掉，固定页也不例外） */
  const closeOtherTabs = useCallback(
    (t: HostTabInfo): void => {
      setTabCtx(null)
      for (const other of tabs.filter((x) => x.tabId !== t.tabId)) closeTab(other.tabId)
    },
    [closeTab, tabs]
  )

  /** 关闭右侧标签页（达笔口径：关掉目标页之后的所有页） */
  const closeRightTabs = useCallback(
    (t: HostTabInfo): void => {
      setTabCtx(null)
      const idx = tabs.findIndex((x) => x.tabId === t.tabId)
      if (idx < 0) return
      for (const right of tabs.slice(idx + 1)) closeTab(right.tabId)
    },
    [closeTab, tabs]
  )

  /** 右键菜单当前指向的标签页（null = 标签条空白处） */
  const ctxTab = useMemo(
    () =>
      tabCtx && tabCtx.tabId !== null
        ? tabs.find((x) => x.tabId === tabCtx.tabId) ?? null
        : null,
    [tabCtx, tabs]
  )

  /** 第一百四十二阶段：右键菜单指向的标签当前属于哪个分组（null = 未分组） */
  const ctxTabGroupId = ctxTab ? (tabGroupOf[ctxTab.tabId] ?? null) : null

  /** 第一百四十二阶段：标签条渲染项（分组徽标 + 分组内标签，未分组的标签各自成项） */
  const renderItems = useMemo(() => {
    const items: RenderItem[] = []
    for (const seg of buildSegments(tabs, groups, tabGroupOf)) {
      if (seg.type === 'tab') {
        items.push({ kind: 'tab', tab: seg.tab })
        continue
      }
      items.push({ kind: 'chip', group: seg.group, count: seg.tabs.length })
      if (seg.group.collapsed) continue
      for (const mt of seg.tabs) items.push({ kind: 'tab', tab: mt, group: seg.group })
    }
    return items
  }, [groups, tabGroupOf, tabs])

  /** 第一百四十二阶段：分组面板当前对应的分组 */
  const panelGroup = useMemo(
    () => (groupPanel ? (groups.find((g) => g.id === groupPanel.groupId) ?? null) : null),
    [groupPanel, groups]
  )

  /** 右键菜单关掉时收起分组子菜单（第一百四十二阶段） */
  useEffect(() => {
    if (!tabCtx) setGroupMenuOpen(false)
  }, [tabCtx])

  /** 右键菜单：点外面 / 按 Esc 关掉 */
  useEffect(() => {
    if (!tabCtx) return
    const onDown = (e: MouseEvent): void => {
      const el = e.target as HTMLElement | null
      if (el && el.closest('.wb-tab-ctx, .wb-tab')) return
      setTabCtx(null)
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setTabCtx(null)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [tabCtx])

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

  /**
   * 第一百零七阶段：删除书签（达笔 bookmark-ctx 菜单的删除动作）。
   * 只从 settings 顶层扁平键 browserBookmarks 移除该条并写回，落盘有人读。
   */
  const removeBookmark = useCallback(
    (url: string): void => {
      const next = bookmarks.filter((b) => b.url !== url)
      if (next.length === bookmarks.length) return
      setBookmarks(next)
      void api.settings.set({ [BOOKMARK_KEY]: next })
    },
    [bookmarks]
  )

  /** 第一百零七阶段：书签栏显示/隐藏（对齐达笔 Ctrl+Shift+B「隐藏书签栏」） */
  const toggleBookmarkBar = useCallback((): void => {
    const next = !bmBarVisible
    setBmBarVisible(next)
    void api.settings.set({ [BOOKMARK_BAR_KEY]: next })
    setMenuOpen(false)
  }, [bmBarVisible])

  /* ---------- 第一百一十三阶段：书签文件夹树 ---------- */

  /** 写回书签表（settings 顶层扁平键） */
  const saveBookmarks = useCallback((next: Bookmark[]): void => {
    setBookmarks(next)
    void api.settings.set({ [BOOKMARK_KEY]: next })
  }, [])

  /** 写回文件夹表（settings 顶层扁平键） */
  const saveFolders = useCallback((next: BookmarkFolder[]): void => {
    setFolders(next)
    void api.settings.set({ [BOOKMARK_FOLDER_KEY]: next })
  }, [])

  /** 新建文件夹（parentId 缺省 = 书签栏根）；建完直接进重命名（达笔默认标题「新建文件夹」） */
  const createFolder = useCallback(
    (parentId?: string): void => {
      bmSeqRef.current += 1
      const id = `f${Date.now().toString(36)}-${bmSeqRef.current}`
      const folder: BookmarkFolder = parentId
        ? { id, title: DEFAULT_FOLDER_TITLE, parentId }
        : { id, title: DEFAULT_FOLDER_TITLE }
      saveFolders([...folders, folder])
      setBmCtx(null)
      setBmRenameId(id)
      setBmRenameDraft(DEFAULT_FOLDER_TITLE)
    },
    [folders, saveFolders]
  )

  /** 提交重命名（空标题回落默认名 —— 文件夹不允许无名） */
  const commitFolderRename = useCallback((): void => {
    if (!bmRenameId) return
    const id = bmRenameId
    const title = bmRenameDraft.trim() || DEFAULT_FOLDER_TITLE
    setBmRenameId(null)
    setBmRenameDraft('')
    const next = folders.map((f) => (f.id === id ? { ...f, title } : f))
    if (next.some((f, i) => f.title !== folders[i].title)) saveFolders(next)
  }, [bmRenameId, bmRenameDraft, folders, saveFolders])

  /** 进入重命名（右键菜单「重命名…」） */
  const startFolderRename = useCallback(
    (id: string): void => {
      const f = folders.find((x) => x.id === id)
      setBmCtx(null)
      setBmRenameId(id)
      setBmRenameDraft(f?.title ?? DEFAULT_FOLDER_TITLE)
    },
    [folders]
  )

  /**
   * 删除文件夹：连带删掉全部子孙文件夹；
   * 其中的书签**上提到书签栏根**（不静默丢用户书签 —— 与达笔整棵删不同，有意偏离并写进文档）。
   */
  const deleteFolder = useCallback(
    (id: string): void => {
      const ids = new Set<string>([id])
      let grew = true
      while (grew) {
        grew = false
        for (const f of folders) {
          if (f.parentId && ids.has(f.parentId) && !ids.has(f.id)) {
            ids.add(f.id)
            grew = true
          }
        }
      }
      saveFolders(folders.filter((f) => !ids.has(f.id)))
      saveBookmarks(
        bookmarks.map((b) => {
          if (!b.folderId || !ids.has(b.folderId)) return b
          return { title: b.title, url: b.url }
        })
      )
      setBmCtx(null)
      setBmMove(null)
      setBmOpenFolder((cur) => (cur && ids.has(cur) ? null : cur))
      setBmCollapsed((cur) => cur.filter((x) => !ids.has(x)))
    },
    [folders, bookmarks, saveFolders, saveBookmarks]
  )

  /** 把书签移到某文件夹（folderId 缺省 = 移到书签栏根） */
  const moveBookmarkTo = useCallback(
    (url: string, folderId?: string): void => {
      saveBookmarks(
        bookmarks.map((b) => {
          if (b.url !== url) return b
          return folderId ? { title: b.title, url: b.url, folderId } : { title: b.title, url: b.url }
        })
      )
      setBmCtx(null)
      setBmMove(null)
      setBmOpenFolder(null)
    },
    [bookmarks, saveBookmarks]
  )

  /** 打开/关闭文件夹面板（点文件夹按钮） */
  const toggleFolderPanel = useCallback((id: string, el: HTMLElement): void => {
    const rect = el.getBoundingClientRect()
    setBmPopPos({ left: rect.left, top: rect.bottom + 4 })
    setBmOpenFolder((cur) => (cur === id ? null : id))
    setBmCtx(null)
    setBmMove(null)
  }, [])

  /** 展开 / 收起子文件夹（默认全展开） */
  const toggleFolderExpanded = useCallback((id: string): void => {
    setBmCollapsed((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }, [])

  /** 书签/文件夹右键菜单（达笔 bookmark-ctx 同款动作位） */
  const openBookmarkCtx = useCallback(
    (e: ReactMouseEvent, kind: 'folder' | 'bookmark', id: string): void => {
      e.preventDefault()
      e.stopPropagation()
      setBmCtx({ x: e.clientX, y: e.clientY, kind, id })
      setBmMove(null)
    },
    []
  )

  /* ---------- 第一百一十六阶段：书签导入 HTML（达笔「导入书签…」） ---------- */

  /** 书签栏空白处右键菜单（菜单里带「导入书签…」—— 达笔书签菜单同款位置） */
  const openBarCtx = useCallback((e: ReactMouseEvent): void => {
    e.preventDefault()
    e.stopPropagation()
    setBmBarMenu({ x: e.clientX, y: e.clientY })
    setBmCtx(null)
  }, [])

  /** 弹系统文件对话框选书签 HTML（达笔 import-bookmarks-html 入口） */
  const startBmImport = useCallback((): void => {
    setBmBarMenu(null)
    setBmCtx(null)
    setMenuOpen(false)
    bmFileRef.current?.click()
  }, [])

  /** 读文件 → 解析 → 并进书签表 → 提示结果（用户取消 = 静默，对齐达笔 cancelled） */
  const handleBmImportFile = useCallback(
    async (e: ReactChangeEvent<HTMLInputElement>): Promise<void> => {
      const file = e.target.files?.[0]
      e.target.value = '' // 允许连续选同一个文件再导一次
      if (!file) return
      let text: string
      try {
        text = await file.text()
      } catch {
        setBmImportHint('导入失败：文件无法读取')
        return
      }
      const parsed = parseBookmarkHtml(text)
      const merged = mergeImportedBookmarks(bookmarks, folders, parsed, () => {
        bmSeqRef.current += 1
        return `f${Date.now().toString(36)}-${bmSeqRef.current}`
      })
      if (merged.imported > 0 || merged.folders.length > folders.length) {
        saveBookmarks(merged.bookmarks)
        saveFolders(merged.folders)
      }
      setBmImportHint(formatImportMessage(merged))
    },
    [bookmarks, folders, saveBookmarks, saveFolders]
  )

  /** 导入提示 8 秒后自动消失 */
  useEffect(() => {
    if (!bmImportHint) return
    const timer = window.setTimeout(() => setBmImportHint(''), 8000)
    return () => window.clearTimeout(timer)
  }, [bmImportHint])

  /* ---------- 第一百一十七阶段：书签操作补齐（达笔 bookmark-ctx 动作全集） ---------- */

  /**
   * 「在新标签页中打开」（达笔 action `open-new-tab`）。
   * 达笔主进程 `openBookmark(url)` → `store.addTab({source:"bookmark"})` = 新开标签并聚焦。
   */
  const openBookmarkInNewTab = useCallback(
    (url: string): void => {
      setBmCtx(null)
      setBmOpenFolder(null)
      void api.host.openTab(url).then(applyTabs)
    },
    [applyTabs]
  )

  /**
   * 中键（button === 1）打开书签 —— 达笔书签栏项 `onAuxClick: z => z.button===1 && T(j.url)`。
   * 达笔的 T 与左键同路径（都调 openBookmark = 新标签页打开），故 ecclaw 中键 = 新标签页打开。
   */
  const openBookmarkOnAuxClick = useCallback(
    (e: ReactMouseEvent, url: string): void => {
      if (e.button !== 1) return
      e.preventDefault()
      openBookmarkInNewTab(url)
    },
    [openBookmarkInNewTab]
  )

  /** 「打开所有书签(N)」（达笔 action `open-all`）：文件夹内（含子文件夹）书签逐个开新标签 */
  const openAllFolderBookmarks = useCallback(
    (folderId: string): void => {
      const urls = collectFolderBookmarkUrls(folders, bookmarks, folderId)
      setBmCtx(null)
      setBmOpenFolder(null)
      if (urls.length === 0) return
      void (async (): Promise<void> => {
        let list: HostTabInfo[] | null = null
        for (const u of urls) {
          list = await api.host.openTab(u)
        }
        if (list) applyTabs(list)
      })()
    },
    [folders, bookmarks, applyTabs]
  )

  /** 进入「修改…」（达笔 action `edit` + mode `edit-modal`：名称 / 网址） */
  const startBookmarkEdit = useCallback(
    (url: string): void => {
      const b = bookmarks.find((x) => x.url === url)
      setBmCtx(null)
      setBmEditHint('')
      setBmEdit({ url, title: b?.title ?? '', urlDraft: b?.url ?? url })
    },
    [bookmarks]
  )

  /** 提交「修改…」：网址只认 http/https；空标题回落原标题；空网址回落原网址 */
  const commitBookmarkEdit = useCallback((): void => {
    if (!bmEdit) return
    const draft = bmEdit.urlDraft.trim()
    if (draft && !isHttpBookmarkUrl(draft)) {
      setBmEditHint('网址需以 http:// 或 https:// 开头')
      return
    }
    const next = applyBookmarkEdit(bookmarks, bmEdit.url, {
      title: bmEdit.title,
      url: bmEdit.urlDraft
    })
    setBmEdit(null)
    setBmEditHint('')
    if (next !== bookmarks) saveBookmarks(next)
  }, [bmEdit, bookmarks, saveBookmarks])

  /* ---------- 第一百一十八阶段：删除浏览数据（达笔 clear-data 弹窗） ---------- */

  /** 当前活动页的 host（达笔「当前网站」范围用；拿不到就 null） */
  const clearSite = useMemo((): string | null => {
    const url = activeTab?.url ?? ''
    if (!/^https?:\/\//i.test(url)) return null
    try {
      return new URL(url).hostname.toLowerCase()
    } catch {
      return null
    }
  }, [activeTab])

  /** 打开「删除浏览数据」弹窗（达笔 kind=clear-data） */
  const openClearData = useCallback((): void => {
    setClearError('')
    setClearBusy(false)
    clearTouchedRef.current = false
    setClearReq({ ...defaultClearDataRequest(), cookieSite: clearSite })
    setClearOpen(true)
    // 第一百一十九阶段：预填「上次清理用的偏好」（达笔 openClearDataDialog 传 prefs 同款）
    void api.host
      .clearDataPrefs()
      .then((prefs) => {
        if (clearTouchedRef.current) return
        setClearReq(prefsToClearDataRequest(prefs, clearSite))
      })
      .catch(() => {
        /* 读不到偏好 → 保持缺省 */
      })
  }, [clearSite])

  /** 提交「删除浏览数据」：全不勾选 → 按钮禁用；失败 → 提示「删除失败，请重试。」 */
  const commitClearData = useCallback((): void => {
    if (clearBusy || isClearDataEmpty(clearReq)) return
    setClearBusy(true)
    setClearError('')
    void api.host
      .clearData(clearReq)
      .then(() => {
        setClearBusy(false)
        setClearOpen(false)
        // 达笔清完缓存后硬重载活动页（ecclaw 同款：刷新当前页）
        reload()
      })
      .catch(() => {
        setClearBusy(false)
        setClearError('删除失败，请重试。')
      })
  }, [clearBusy, clearReq, reload])

  /** 改勾选状态 */
  const patchClearReq = useCallback((patch: Partial<ClearDataRequest>): void => {
    clearTouchedRef.current = true
    setClearReq((prev) => ({ ...prev, ...patch }))
  }, [])

  /* ---------- 第一百二十一阶段：历史记录面板 ---------- */

  /** 打开历史记录面板（达笔 Ctrl+H） */
  const openHistory = useCallback((): void => {
    setHistoryOpen(true)
  }, [])

  /** 关闭历史记录面板 */
  const closeHistory = useCallback((): void => {
    setHistoryOpen(false)
  }, [])

  /** 点历史里的标题 → 在当前标签页打开该地址（达笔 window.__navigate） */
  const openHistoryUrl = useCallback((url: string): void => {
    setHistoryOpen(false)
    void api.host.navigate(url).catch(() => {
      /* 导航失败不打断面板（面板已关） */
    })
  }, [])

  /* ---------- 第一百二十二阶段：下载内容面板 ---------- */

  /** 打开下载内容面板（Chrome 族标准键位：Ctrl+J） */
  const openDownloads = useCallback((): void => {
    setDownloadsOpen(true)
  }, [])

  /** 关闭下载内容面板 */
  const closeDownloads = useCallback((): void => {
    setDownloadsOpen(false)
  }, [])

  /** 改时间范围 */
  const setClearRange = useCallback((key: string): void => {
    clearTouchedRef.current = true
    setClearReq((prev) => ({ ...prev, timeRange: key as ClearDataTimeRange }))
  }, [])

  /** 「移到文件夹…」面板 */
  const openMovePanel = useCallback((e: ReactMouseEvent, url: string): void => {
    e.preventDefault()
    e.stopPropagation()
    setBmMove({ x: e.clientX, y: e.clientY, url })
    setBmCtx(null)
  }, [])

  /** 文件夹深度（面板缩进用） */
  const folderDepth = useCallback(
    (id: string): number => {
      let depth = 0
      let cur = folders.find((f) => f.id === id)
      const seen = new Set<string>()
      while (cur?.parentId && !seen.has(cur.parentId)) {
        seen.add(cur.parentId)
        depth += 1
        cur = folders.find((f) => f.id === cur?.parentId)
      }
      return depth
    },
    [folders]
  )

  /* ---------- 第一百一十四阶段：书签栏拖拽 ---------- */

  /** 按下书签/文件夹 → 记拖拽候选（移动超过 4px 才算拖拽，否则仍是一次普通点击） */
  const startBmDrag = useCallback((e: ReactMouseEvent, drag: BmDrag): void => {
    if (e.button !== 0) return
    bmDragCandRef.current = { drag, x: e.clientX, y: e.clientY }
    bmDraggingRef.current = false
  }, [])

  /**
   * 命中测试：算当前落点。
   * - 拖拽浮层里的子文件夹 → 放进那一层
   * - 文件夹项：两侧 28% 是排序缝隙，中间 = 放进这个文件夹（达笔 .drop-target 同款）
   * - 书签项：按中点判定插到它前面还是后面
   */
  const computeBmDrop = useCallback((clientX: number, clientY: number, drag: BmDrag): BmDrop | null => {
    const flyEls = Array.from(document.querySelectorAll<HTMLElement>('[data-testid="wb-bm-fly-folder"]'))
    for (const el of flyEls) {
      const r = el.getBoundingClientRect()
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return { kind: 'into', folderId: el.dataset.folderId ?? '' }
      }
    }
    // 浮层空白处 = 放进这个浮层对应的文件夹
    const flyPanel = document.querySelector<HTMLElement>('[data-testid="wb-bm-fly"]')
    if (flyPanel) {
      const fr = flyPanel.getBoundingClientRect()
      if (clientX >= fr.left && clientX <= fr.right && clientY >= fr.top && clientY <= fr.bottom) {
        return { kind: 'into', folderId: flyPanel.dataset.folderId ?? '' }
      }
    }
    const bar = bmBarRef.current
    if (!bar) return null
    const barRect = bar.getBoundingClientRect()
    if (clientY < barRect.top || clientY > barRect.bottom) return null
    // 文件夹项：书签拖上去 = 放进文件夹；文件夹拖上去 = 两侧 28% 是排序缝隙、中间 = 放进这一层
    const folderEls = Array.from(bar.querySelectorAll<HTMLElement>('[data-testid="wb-bm-folder"]'))
    for (let i = 0; i < folderEls.length; i++) {
      const r = folderEls[i].getBoundingClientRect()
      if (clientX < r.left || clientX > r.right) continue
      if (clientY < r.top || clientY > r.bottom) continue
      if (drag.kind === 'folder') {
        const edge = r.width * 0.28
        if (clientX <= r.left + edge) {
          return { kind: 'between', group: 'folder', index: i, x: r.left - barRect.left }
        }
        if (clientX >= r.right - edge) {
          return { kind: 'between', group: 'folder', index: i + 1, x: r.right - barRect.left }
        }
      }
      return { kind: 'into', folderId: folderEls[i].dataset.folderId ?? '' }
    }
    // 同组排序（书签组 / 文件夹组各排各的 —— 与既有「文件夹在前、书签在后」渲染口径一致）
    const group = drag.kind === 'folder' ? 'folder' : 'bookmark'
    if (group === 'bookmark') {
      const els = Array.from(bar.querySelectorAll<HTMLElement>('[data-testid="wb-bm-item"]'))
      for (let i = 0; i < els.length; i++) {
        const r = els[i].getBoundingClientRect()
        if (clientX < r.left || clientX > r.right) continue
        if (clientY < r.top || clientY > r.bottom) continue
        const before = clientX < r.left + r.width / 2
        return {
          kind: 'between',
          group,
          index: before ? i : i + 1,
          x: (before ? r.left : r.right) - barRect.left
        }
      }
    }
    return null
  }, [])

  /** 落下：执行移动（同组排序 / 放进文件夹） */
  const applyBmDrop = useCallback(
    (drag: BmDrag, drop: BmDrop): void => {
      if (drop.kind === 'into') {
        const target = drop.folderId
        if (!target) return
        if (drag.kind === 'bookmark') {
          if (!drag.url) return
          const cur = bookmarks.find((b) => b.url === drag.url)
          if (!cur || cur.folderId === target) return
          saveBookmarks(
            bookmarks.map((b) =>
              b.url === drag.url ? { title: b.title, url: b.url, folderId: target } : b
            )
          )
          return
        }
        // 文件夹移进另一个文件夹（不能移进自己或自己的子孙）
        if (!drag.folderId || drag.folderId === target) return
        if (isFolderDescendant(folders, target, drag.folderId)) return
        saveFolders(
          folders.map((f) =>
            f.id === drag.folderId ? { id: f.id, title: f.title, parentId: target } : f
          )
        )
        return
      }
      // 同组重排（文件夹组 / 书签组各排各的 —— 与既有「文件夹在前、书签在后」渲染口径一致）
      if (drop.group === 'folder') {
        const roots = folders.filter((f) => !f.parentId)
        const from = roots.findIndex((f) => f.id === drag.folderId)
        if (from < 0) return
        const rest = roots.slice()
        const picked = rest.splice(from, 1)[0]
        let to = drop.index
        if (to > from) to -= 1
        if (to === from) return
        rest.splice(to, 0, picked)
        const slots = folders.map((f, i) => (f.parentId ? -1 : i)).filter((i) => i >= 0)
        const next = folders.slice()
        slots.forEach((slot, k) => {
          next[slot] = rest[k]
        })
        saveFolders(next)
        return
      }
      const roots = bookmarks.filter((b) => !b.folderId)
      const from = roots.findIndex((b) => b.url === drag.url)
      if (from < 0) return
      const rest = roots.slice()
      const picked = rest.splice(from, 1)[0]
      let to = drop.index
      if (to > from) to -= 1
      if (to === from) return
      rest.splice(to, 0, picked)
      const slots = bookmarks.map((b, i) => (b.folderId ? -1 : i)).filter((i) => i >= 0)
      const next = bookmarks.slice()
      slots.forEach((slot, k) => {
        next[slot] = rest[k]
      })
      saveBookmarks(next)
    },
    [bookmarks, folders, saveBookmarks, saveFolders]
  )

  /** 拖拽会话：mousemove 超过阈值才起拖，mouseup 落点执行移动 */
  useEffect(() => {
    const clearFlyTimer = (): void => {
      if (bmFlyTimerRef.current !== null) {
        window.clearTimeout(bmFlyTimerRef.current)
        bmFlyTimerRef.current = null
      }
    }
    const onMove = (ev: MouseEvent): void => {
      const cand = bmDragCandRef.current
      if (!cand) return
      if (!bmDraggingRef.current) {
        if (Math.abs(ev.clientX - cand.x) < 4 && Math.abs(ev.clientY - cand.y) < 4) return
        bmDraggingRef.current = true
        setBmDrag(cand.drag)
      }
      ev.preventDefault()
      const drop = computeBmDrop(ev.clientX, ev.clientY, cand.drag)
      setBmDrop(drop)
      clearFlyTimer()
      if (drop && drop.kind === 'into') {
        // 只有悬停在书签条上的文件夹才弹浮层；浮层里的子文件夹不动浮层本身
        const bar = bmBarRef.current
        const el = bar?.querySelector<HTMLElement>(
          `[data-testid="wb-bm-folder"][data-folder-id="${drop.folderId}"]`
        )
        if (el) {
          const rect = el.getBoundingClientRect()
          bmFlyTimerRef.current = window.setTimeout(() => {
            bmFlyTimerRef.current = null
            setBmFly({ folderId: drop.folderId, x: rect.left, y: rect.bottom + 4 })
          }, 260)
        }
      } else {
        setBmFly(null)
      }
    }
    const onUp = (ev: MouseEvent): void => {
      const cand = bmDragCandRef.current
      bmDragCandRef.current = null
      clearFlyTimer()
      const wasDragging = bmDraggingRef.current
      bmDraggingRef.current = false
      setBmDrag(null)
      setBmDrop(null)
      setBmFly(null)
      if (!wasDragging || !cand) return
      bmSuppressClickRef.current = true
      const drop = computeBmDrop(ev.clientX, ev.clientY, cand.drag)
      if (drop) applyBmDrop(cand.drag, drop)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      clearFlyTimer()
    }
  }, [computeBmDrop, applyBmDrop])

  /** 点面板/菜单外部 → 收起文件夹面板与右键菜单 */
  useEffect(() => {
    if (!bmOpenFolder && !bmCtx && !bmMove && !bmMore && !bmBarMenu) return
    const onDown = (e: MouseEvent): void => {
      const t = e.target as HTMLElement | null
      if (t && t.closest('.wb-bms, .wb-bm-pop, .wb-bm-ctx')) return
      setBmOpenFolder(null)
      setBmCtx(null)
      setBmMove(null)
      setBmMore(null)
      setBmBarMenu(null)
    }
    document.addEventListener('mousedown', onDown, true)
    return () => document.removeEventListener('mousedown', onDown, true)
  }, [bmOpenFolder, bmCtx, bmMove, bmMore, bmBarMenu])

  /* ---------- 第一百一十二阶段：页内查找 ---------- */

  /**
   * 把焦点交给查找输入框。
   * 页面内按 Ctrl+F 时焦点原先在页面上 → 主进程会 `webContents.focus()` 把焦点交回应用层，
   * 但那是异步的 → 这里补一次重试 + 监听 window 的 focus 事件，保证「打开就能打字」。
   */
  const focusFindInput = useCallback((): void => {
    const el = findInputRef.current
    if (el && document.activeElement !== el) el.focus()
  }, [])

  /** 打开查找条（Ctrl+F / 页面内 Ctrl+F / 工具条菜单共用一条收口） */
  const openFind = useCallback((): void => {
    setMenuOpen(false)
    setFindOpen(true)
    // 已经在打开状态时再按 Ctrl+F → 焦点回到输入框（Chrome 同款）
    window.setTimeout(focusFindInput, 0)
  }, [focusFindInput])

  /** 关闭查找条并清掉页面里的高亮 */
  const closeFind = useCallback((): void => {
    setFindOpen(false)
    setFindQuery('')
    setFindIndex(0)
    setFindCount(0)
    findState.current = { index: 0, count: 0 }
    void api.host.stopFindInPage()
  }, [])

  /**
   * 发起一次查找并等 Chromium 回报结果（超时按「没动」处理 → 交给自愈逻辑）。
   * Chromium 每次查找只回一条 found-in-page，所以按 FIFO 取等待者。
   */
  const runFind = useCallback(
    async (
      opts: { forward: boolean; restart: boolean },
      timeoutMs = 1500
    ): Promise<HostFindResult | null> => {
      const q = findQuery.trim()
      if (!q) return null
      let onResult: (r: HostFindResult) => void = () => {}
      const waiter = new Promise<HostFindResult | null>((resolve) => {
        const timer = window.setTimeout(() => {
          const i = findWaiters.current.indexOf(onResult)
          if (i >= 0) findWaiters.current.splice(i, 1)
          resolve(null)
        }, timeoutMs)
        onResult = (r: HostFindResult): void => {
          window.clearTimeout(timer)
          resolve(r)
        }
        findWaiters.current.push(onResult)
      })
      const ok = await api.host.findInPage(q, opts)
      if (!ok) return null
      return await waiter
    },
    [findQuery]
  )

  /**
   * 下一个 / 上一个命中（forward=false = 往回找）。
   *
   * ⚠️ Chromium 的「续查」（findNext=true）在**焦点/点击扰动后会僵死**：
   * 探针实证（`C:/Temp/ecclaw-verify/diag-find15.cjs`）——在页面里点一下再按 Ctrl+G，
   * 计数会一直停在 1/M（每次都退化成「从头找」）。
   * → 快路径先试续查；**序号对不上就自愈**：
   *    ① 另起一次会话（restart=true；**不** stopFindInPage —— 实测 stop 之后续查仍是死的）；
   *    ② 从新序号朝目标序号逐个走位。
   */
  const stepFind = useCallback(
    (forward: boolean): void => {
      const q = findQuery.trim()
      if (!q) return
      if (findStepping.current) {
        findPendingDir.current = forward
        return
      }
      findStepping.current = true
      void (async () => {
        try {
          let dir = forward
          for (;;) {
            const count = findState.current.count
            const cur = findState.current.index
            if (!count || !cur) break
            const expected = ((cur - 1 + (dir ? 1 : -1)) % count + count) % count + 1
            // 快路径：Chromium 续查（会话健康时一次到位）
            let r = await runFind({ forward: dir, restart: false })
            if (!r || r.activeIndex !== expected) {
              // 自愈：另起会话 → 从新序号朝目标序号走位
              r = await runFind({ forward: true, restart: true })
              if (!r) break
              let guard = 0
              while (r.activeIndex !== expected && guard++ < count + 2) {
                const n = await runFind({ forward: r.activeIndex < expected, restart: false })
                if (!n || n.activeIndex === r.activeIndex) break
                r = n
              }
            }
            const next = findPendingDir.current
            findPendingDir.current = null
            if (next === null) break
            dir = next
          }
        } finally {
          findStepping.current = false
        }
      })()
    },
    [findQuery, runFind]
  )

  /** 换关键词 → 另起一次会话（从头找）；主进程按 requestId 丢弃过期结果 */
  const searchFind = useCallback((raw: string): void => {
    const q = raw.trim()
    setFindIndex(0)
    setFindCount(0)
    findState.current = { index: 0, count: 0 }
    void api.host.findInPage(q, { forward: true, restart: true })
  }, [])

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

  /* ---------- 第一百零六阶段：标签页搜索 + 最近关闭恢复 ---------- */

  /** 搜索面板里命中的标签页（标题或 URL 含关键词，不区分大小写） */
  const matchedTabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return tabs
    return tabs.filter((t) => {
      const title = (t.title ?? '').toLowerCase()
      const url = (t.url ?? '').toLowerCase()
      return title.includes(q) || url.includes(q)
    })
  }, [tabs, searchQuery])

  /** 打开搜索面板（工具条菜单与快捷键共用一条收口） */
  const openSearch = useCallback((): void => {
    setMenuOpen(false)
    setSearchOpen(true)
    setSearchQuery('')
  }, [])

  /** 关闭搜索面板 */
  const closeSearch = useCallback((): void => {
    setSearchOpen(false)
    setSearchQuery('')
  }, [])

  /* ---------- 第一百一十二阶段：页内查找（主进程转发 + 状态同步） ---------- */

  /** 命中结果 → 查找条上的「第 N/M 个」（只认活动页的结果） */
  useEffect(() => {
    const off = api.host.onFindResult((r) => {
      if (activeTabId !== null && r.tabId !== activeTabId) return
      setFindIndex(r.activeIndex)
      setFindCount(r.matchCount)
      findState.current = { index: r.activeIndex, count: r.matchCount }
      // 唤醒等待中的走位逻辑（Chromium 每次查找只回一条结果）
      const w = findWaiters.current.shift()
      if (w) w(r)
    })
    return off
  }, [activeTabId])

  /** 页面内按 Ctrl+F / Ctrl+G（主进程 before-input-event 转发）→ 打开 / 上一个 / 下一个 */
  useEffect(() => {
    const off = api.host.onFindCommand((cmd) => {
      // C10 · J5：分离态下页面在分离窗里，主窗不弹条（否则两窗双开）
      if (panelMode === 'detached') return
      if (cmd === 'open') {
        setFindOpen(true)
        window.setTimeout(focusFindInput, 0)
        return
      }
      if (cmd === 'next') {
        stepFind(true)
        return
      }
      stepFind(false)
    })
    return off
  }, [focusFindInput, stepFind, panelMode])

  /** 查找条开着 → 焦点给输入框（页面内 Ctrl+F 打开时主进程才刚把焦点交回来，要补一次） */
  useEffect(() => {
    if (!findOpen) return
    focusFindInput()
    const t = window.setTimeout(focusFindInput, 120)
    window.addEventListener('focus', focusFindInput)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('focus', focusFindInput)
    }
  }, [findOpen, focusFindInput])

  /** 切页 → 查找条收掉（旧页的高亮由主进程在切页时清掉） */
  useEffect(() => {
    if (lastFindTabRef.current === activeTabId) return
    lastFindTabRef.current = activeTabId
    setFindOpen(false)
    setFindQuery('')
    setFindIndex(0)
    setFindCount(0)
  }, [activeTabId])

  /** C10 · J5：分离 / 合一切换 → 主窗查找条收掉（换父后命中位置语义不可靠） */
  useEffect(() => {
    if (lastFindModeRef.current === null) {
      lastFindModeRef.current = panelMode
      return
    }
    if (lastFindModeRef.current === panelMode) return
    lastFindModeRef.current = panelMode
    if (findOpen) closeFind()
  }, [panelMode, findOpen, closeFind])

  // 快捷键：Ctrl+Shift+A 搜索标签页 / Ctrl+Shift+T 恢复最近关闭 / Ctrl+Shift+B 书签栏开关 / Esc 关闭面板
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault()
        openSearch()
        return
      }
      if (e.ctrlKey && e.shiftKey && (e.key === 't' || e.key === 'T')) {
        e.preventDefault()
        reopenClosed()
        return
      }
      // 第一百零七阶段：书签栏显示/隐藏（达笔同族：shift&&!alt 分支里的 b）
      if (e.ctrlKey && e.shiftKey && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault()
        toggleBookmarkBar()
        return
      }
      // 第一百一十一阶段：刷新当前页（达笔同族：shift&&!alt 分支里的 r）
      if (e.ctrlKey && e.shiftKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault()
        reload()
        return
      }
      // 第一百一十八阶段：删除浏览数据（达笔同族：Ctrl+Shift+Delete）
      if (e.ctrlKey && e.shiftKey && (e.key === 'Delete' || e.key === 'delete')) {
        e.preventDefault()
        openClearData()
        return
      }
      // 第一百二十一阶段：历史记录页（达笔同款键位：Ctrl+H）
      if (e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey && (e.key === 'h' || e.key === 'H')) {
        e.preventDefault()
        openHistory()
        return
      }
      // 第一百二十二阶段：下载内容页（Chrome 族标准键位：Ctrl+J）
      if (e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey && (e.key === 'j' || e.key === 'J')) {
        e.preventDefault()
        openDownloads()
        return
      }
      // 第一百一十二阶段：页内查找（达笔同款键位：Ctrl+F 打开 / Ctrl+G 下一个 / Ctrl+Shift+G 上一个）
      if (e.ctrlKey && !e.altKey && !e.metaKey && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault()
        openFind()
        return
      }
      if (e.ctrlKey && !e.altKey && !e.metaKey && (e.key === 'g' || e.key === 'G')) {
        e.preventDefault()
        if (e.shiftKey) stepFind(false)
        else stepFind(true)
        return
      }
      if (e.key === 'Escape' && searchOpen) {
        e.preventDefault()
        closeSearch()
        return
      }
      if (e.key === 'Escape' && findOpen) {
        e.preventDefault()
        closeFind()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeFind, closeSearch, findOpen, openClearData, openFind, openHistory, openSearch, reopenClosed, reload, searchOpen, stepFind, toggleBookmarkBar])

  // 面板打开后把焦点交给搜索框（达笔同款：打开即输入）
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  /**
   * 第一百一十三阶段：文件夹面板里的树（递归渲染子文件夹 + 该文件夹下的书签）。
   * 达笔 popover 的 folderTree 同款：文件夹可展开收起，书签是叶子。
   */
  const renderFolderTree = (folderId: string, depth: number): JSX.Element => {
    const kids = folders.filter((f) => f.parentId === folderId)
    const marks = bookmarks.filter((b) => b.folderId === folderId)
    return (
      <>
        {kids.map((f) => {
          const expanded = !bmCollapsed.includes(f.id)
          return (
            <div key={f.id} className="wb-bm-pop-row" style={{ paddingLeft: 6 + depth * 14 }}>
              <button
                type="button"
                className="wb-bm-pop-caret"
                data-testid="wb-bm-pop-caret"
                title={expanded ? '收起' : '展开'}
                onClick={() => toggleFolderExpanded(f.id)}
              >
                {expanded ? '▾' : '▸'}
              </button>
              <button
                type="button"
                className="wb-bm-pop-folder"
                data-testid="wb-bm-pop-folder"
                data-folder-id={f.id}
                title={f.title}
                onClick={() => toggleFolderExpanded(f.id)}
                onContextMenu={(e) => openBookmarkCtx(e, 'folder', f.id)}
              >
                {f.title}
              </button>
              {expanded ? renderFolderTree(f.id, depth + 1) : null}
            </div>
          )
        })}
        {marks.map((b) => (
          <div key={b.url} className="wb-bm-pop-row" style={{ paddingLeft: 6 + depth * 14 }}>
            <button
              type="button"
              className="wb-bm-pop-item"
              data-testid="wb-bm-pop-item"
              title={b.url}
              onClick={() => {
                setBmOpenFolder(null)
                goto(b.url)
              }}
              onContextMenu={(e) => openBookmarkCtx(e, 'bookmark', b.url)}
            >
              {b.title}
            </button>
          </div>
        ))}
      </>
    )
  }

  return (
    <div
      className={vertical ? `wb wb-vertical${vertCollapsed ? ' wb-vert-collapsed' : ''}` : 'wb'}
      data-testid="wb"
      data-tab-position={tabPosition}
      style={
        vertical
          ? ({ '--wb-vert-w': `${vertCollapsed ? VERT_COLLAPSED_WIDTH : vertWidth}px` } as CSSProperties)
          : undefined
      }
    >
      {/* 标签条 */}
      <div
        className={
          (vertical ? 'wb-tabs wb-tabs-vertical' : 'wb-tabs') +
          // 第一百五十二阶段（C2）：拖拽中 → 让位过渡关掉（位移即时跟手；松手后才有回位动画）
          (tabDrag || groupDrag ? ' give-way-dragging' : '')
        }
        data-testid="wb-tabs"
        data-tab-position={tabPosition}
        data-mode={panelMode}
        style={
          // 第一百五十二阶段（C2）：落点插入标记的位置（标签条内容坐标；伪元素按它画细条）
          dropCaret
            ? ({ '--wb-drop-caret': `${vertical ? dropCaret.y : dropCaret.x}px` } as CSSProperties)
            : undefined
        }
        onContextMenu={(e) => {
          // 标签条空白处 → 达笔同款「新建标签页 / 重新打开关闭的标签页」
          if ((e.target as HTMLElement).closest('.wb-tab')) return
          openTabCtx(e, null)
        }}
      >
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
        {/* 第一百四十一阶段：垂直标签栏的收起 / 展开按钮（达笔 `.vertical-collapse`） */}
        {vertical ? (
          <button
            type="button"
            className="wb-vert-collapse"
            data-testid="wb-vert-collapse"
            aria-label={vertCollapsed ? '展开标签栏' : '收起标签栏'}
            aria-expanded={!vertCollapsed}
            title={vertCollapsed ? '展开标签栏' : '收起标签栏'}
            onClick={toggleVertCollapsed}
          >
            {vertCollapsed ? '»' : '«'}
          </button>
        ) : null}
        {renderItems.map((item) => {
          /* 第一百四十二阶段：分组徽标（达笔 `.tab-group-chip` / `[data-group-chip]`） */
          if (item.kind === 'chip') {
            const g = item.group
            /* 第一百五十二阶段（C2）：整组档 —— 组徽标随整组一起平移 */
            const gwChip = giveWay?.groupOffsets.get(g.id) ?? 0
            /* C11（B-③）：组徽标补偿（单标签档拖出组员时跟随剩余成员） */
            const chipComp = giveWay?.chipOffsets.get(g.id) ?? 0
            /* C11（B-②）：整组档 —— 被拖组徽标跟随指针 */
            const followChip =
              groupDrag && groupDrag.groupId === g.id ? (vertical ? groupDrag.dy : groupDrag.dx) : 0
            const chipShift = gwChip + chipComp + followChip
            return (
              <button
                key={`chip-${g.id}`}
                type="button"
                className={`wb-group-chip group-${g.color}${g.collapsed ? ' collapsed' : ''}${tabDrag?.overGroupId === g.id ? ' drop-target' : ''}${groupDrag?.groupId === g.id ? ' dragging' : ''}`}
                data-testid={`wb-group-chip-${g.id}`}
                data-group-chip={g.id}
                draggable={false}
                style={
                  chipShift
                    ? { transform: `translate${vertical ? 'Y' : 'X'}(${chipShift}px)` }
                    : undefined
                }
                onDragStart={(e) => e.preventDefault()}
                onPointerDown={(e) => onGroupChipPointerDown(e, g.id)}
                aria-label={`分组 ${groupLabel(g)}`}
                title={groupLabel(g)}
                onClick={(e) => {
                  e.stopPropagation()
                  // 第一百四十九阶段：刚拖完整组 → 抑制这次点击（否则会误开分组面板）
                  if (Date.now() - dragSuppressRef.current < 400) {
                    dragSuppressRef.current = 0
                    return
                  }
                  openGroupPanel(g.id, e.currentTarget)
                }}
              >
                <span className="wb-group-dot" aria-hidden="true" />
                <span className="wb-group-name">{groupLabel(g)}</span>
                <span className="wb-group-count">{item.count}</span>
              </button>
            )
          }
          const t = item.tab
          /* 第一百五十二阶段（C2）：让位位移
           *   - 单标签档：tabOffsets[标签 id]
           *   - 整组档：groupOffsets[所属组 id]（组徽标与组内成员一起平移 = 整组让位）
           *   - 固定页不参与让位（达笔 pinned 住在独立容器里，既不被挤开也不随组位移；
           *     ecclaw 的组槽位口径同样把固定页排除在组块之外） */
          const gwTab = giveWay?.tabOffsets.get(String(t.tabId)) ?? 0
          const gwOwn =
            item.group && !t.pinned ? (giveWay?.groupOffsets.get(item.group.id) ?? 0) : 0
          /* C11（B-②）：被拖标签 / 被拖组内成员跟随指针（沿拖拽轴；与让位位移叠加） */
          const followTab = tabDrag && tabDrag.tabId === t.tabId ? (vertical ? tabDrag.dy : tabDrag.dx) : 0
          const followGroup =
            groupDrag && item.group && !t.pinned && item.group.id === groupDrag.groupId
              ? vertical
                ? groupDrag.dy
                : groupDrag.dx
              : 0
          const gw = gwTab + gwOwn + followTab + followGroup
          return (
          <div
            key={t.tabId}
            className={
              (item.group
                ? `wb-tab in-group group-${item.group.color}${t.active ? ' active' : ''}`
                : t.active
                  ? 'wb-tab active'
                  : 'wb-tab') + (tabDrag?.tabId === t.tabId ? ' dragging' : '')
            }
            data-testid={`wb-tab-${t.tabId}`}
            data-tab-id={t.tabId}
            data-group-id={item.group?.id}
            draggable={false}
            style={gw ? { transform: `translate${vertical ? 'Y' : 'X'}(${gw}px)` } : undefined}
            onDragStart={(e) => e.preventDefault()}
            data-active={t.active ? 'on' : 'off'}
            title={t.title && t.title !== 'about:blank' ? t.title : (t.url && t.url !== 'about:blank' ? t.url : '新标签页')}
            onPointerDown={(e) => onTabPointerDown(e, t.tabId)}
            onContextMenu={(e) => openTabCtx(e, t.tabId)}
            onClick={(e) => {
              // 第一百四十三阶段：拖拽刚结束时抑制这次点击（否则拖完会误切标签）
              if (Date.now() - dragSuppressRef.current < 400) {
                dragSuppressRef.current = 0
                return
              }
              // 双击的第一击（detail===1）记录命中标签；第二击（detail===2）不覆盖
              if (e.detail === 1) dblTabRef.current = { id: t.tabId, t: Date.now() }
              switchTab(t.tabId)
            }}
            onMouseDown={(e) => {
              // 中键按下：阻止 Chromium 的中键自动滚动（否则光标变十字滚动标记）
              if (e.button === 1) e.preventDefault()
            }}
            onAuxClick={(e) => {
              // 第一百零九阶段：中键（button===1）关闭标签页 —— 达笔同款，无开关、无例外
              if (e.button !== 1) return
              e.preventDefault()
              e.stopPropagation()
              closeTab(t.tabId)
            }}
            onDoubleClick={(e) => {
              // 第一百零九阶段：双击关闭标签页 —— 达笔同款但**缺省关闭**
              // （browserDoubleClickClosesTab 默认 false，需用户在浏览器菜单里开启）
              if (!dblCloseTab) return
              // 双击落在关闭按钮上时交给按钮自己处理，不重复关一次
              if ((e.target as HTMLElement).closest('.wb-tab-x')) return
              // 关「双击的第一击命中的标签」而不是 dblclick 的落点标签
              // （标签条切换后会重排，第二击会落到别的标签上）
              const rec = dblTabRef.current
              if (!rec || Date.now() - rec.t > 500) return
              e.preventDefault()
              e.stopPropagation()
              closeTab(rec.id)
            }}
          >
            {t.pinned ? (
              <span
                className="wb-tab-flag"
                data-testid={`wb-tab-pinned-${t.tabId}`}
                title="已固定标签页"
              >
                <IconPin width={11} height={11} />
              </span>
            ) : null}
            {t.muted ? (
              <span
                className="wb-tab-flag"
                data-testid={`wb-tab-muted-${t.tabId}`}
                title="已静音标签页"
              >
                <IconMute width={11} height={11} />
              </span>
            ) : null}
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
          )
        })}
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
      {/* 第一百四十一阶段：垂直标签栏宽度分隔条（达笔 `.vertical-tabs-resizer`） */}
      {vertical && !vertCollapsed ? (
        <div
          className="wb-vert-resizer"
          data-testid="wb-vert-resizer"
          role="separator"
          aria-label="调整标签栏宽度"
          aria-orientation="vertical"
          aria-valuemin={VERT_WIDTH_MIN}
          aria-valuemax={VERT_WIDTH_MAX}
          aria-valuenow={vertWidth}
          onPointerDown={startVertResize}
        />
      ) : null}

      {/* 第一百零六阶段：标签页搜索面板（Ctrl+Shift=A）+ 最近关闭的标签页 */}
      {searchOpen ? (
        <div className="wb-search" data-testid="wb-search">
          <input
            ref={searchInputRef}
            className="wb-search-input"
            data-testid="wb-search-input"
            placeholder="搜索标签页"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="wb-search-sec">打开的标签页</div>
          <div className="wb-search-list" data-testid="wb-search-list">
            {matchedTabs.map((t) => (
              <button
                key={t.tabId}
                type="button"
                className="wb-search-row"
                data-testid={`wb-search-tab-${t.tabId}`}
                onClick={() => {
                  switchTab(t.tabId)
                  closeSearch()
                }}
              >
                <span className="wb-search-title">
                  {t.title && t.title !== 'about:blank' ? t.title : (t.url || '新标签页')}
                </span>
                <span className="wb-search-url">{t.url}</span>
              </button>
            ))}
            {matchedTabs.length === 0 ? (
              <div className="wb-search-empty" data-testid="wb-search-empty">
                无匹配的标签页
              </div>
            ) : null}
          </div>
          {closedTabs.length > 0 ? (
            <>
              <div className="wb-search-sec">最近关闭的标签页</div>
              <div className="wb-search-list" data-testid="wb-search-closed">
                {closedTabs.map((c, i) => (
                  <button
                    key={`${c.url}-${c.closedAt}-${i}`}
                    type="button"
                    className="wb-search-row"
                    data-testid="wb-search-reopen"
                    onClick={() => {
                      reopenClosed(c)
                      closeSearch()
                    }}
                  >
                    <span className="wb-search-title">
                      {c.group ? (
                        <span
                          className={`wb-group-dot group-${c.group.color}`}
                          data-testid="wb-search-closed-group"
                          aria-hidden="true"
                        />
                      ) : null}
                      {c.title}
                      {c.group ? `（${c.group.tabs.length} 个标签页）` : ''}
                    </span>
                    <span className="wb-search-url">{c.group ? c.group.name || '未命名分组' : c.url}</span>
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </div>
      ) : null}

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
        <button
          type="button"
          className="wb-btn"
          data-testid="wb-image-assistant"
          title="商品图送画布"
          disabled={capturing || !activeTab}
          onClick={() => {
            void captureImagesToCanvas()
          }}
        >
          图
        </button>
        {captureStatus ? (
          <span className="wb-capture-status" data-testid="wb-image-assistant-status">
            {captureStatus}
          </span>
        ) : null}
        {commercePenalty ? (
          <span
            className="wb-commerce-penalty"
            data-testid="wb-commerce-penalty"
            title="只观测不处置：建议动作由你自行决定"
          >
            <span data-testid="wb-commerce-penalty-domain">{commercePenalty.domain}</span>
            {commercePenalty.riskType ? (
              <span data-testid="wb-commerce-penalty-risk"> · {commercePenalty.riskType}</span>
            ) : null}
            {commercePenalty.punishReason ? (
              <span data-testid="wb-commerce-penalty-reason"> · {commercePenalty.punishReason}</span>
            ) : null}
            {commercePenalty.punishSeverity ? (
              <span data-testid="wb-commerce-penalty-severity"> · {commercePenalty.punishSeverity}</span>
            ) : null}
            <span> · 请自行决定处理方式</span>
          </span>
        ) : null}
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
              setOmniOpen(false)
            }}
            onChange={(e) => {
              setUrlText(e.target.value)
              setUrlHint('')
              requestSuggest(e.target.value)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && omni.length > 0) {
                e.preventDefault()
                setOmniIdx((i) => (i + 1) % omni.length)
                return
              }
              if (e.key === 'ArrowUp' && omni.length > 0) {
                e.preventDefault()
                setOmniIdx((i) => (i - 1 + omni.length) % omni.length)
                return
              }
              if (e.key === 'Escape') {
                setOmniOpen(false)
                return
              }
              if (e.key === 'Enter') {
                const pick = omniOpen && omniIdx >= 0 ? omni[omniIdx] : undefined
                if (pick) {
                  selectOmni(pick)
                  return
                }
                goto(e.currentTarget.value, true)
              }
            }}
          />
          {omniOpen && omni.length > 0 ? (
            <div className="wb-omni" data-testid="wb-omni">
              {omni.map((s, i) => (
                <div
                  key={`${s.kind}:${s.url}`}
                  className={`wb-omni-row${i === omniIdx ? ' is-sel' : ''}`}
                  data-testid={`wb-omni-${i}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setOmniIdx(i)}
                  onClick={() => selectOmni(s)}
                >
                  <span className="wb-omni-kind" data-testid={`wb-omni-kind-${i}`}>
                    {s.kind === 'bookmark' ? '书签' : '历史'}
                  </span>
                  <span className="wb-omni-title">{s.title || s.url}</span>
                  <span className="wb-omni-url">{s.url}</span>
                </div>
              ))}
            </div>
          ) : null}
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
        {/* C9：分离入口（达笔渲染层无任何 detach 调用点 ⇒ 入口自建，裁定 4） */}
        {panelMode === 'embedded' ? (
          <button
            type="button"
            className="wb-btn"
            data-testid="wb-detach"
            title="分离到独立窗口"
            onClick={detachPanel}
          >
            <IconSplit width={15} height={15} />
          </button>
        ) : null}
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
                data-testid="wb-menu-search"
                onClick={() => openSearch()}
              >
                搜索标签页（Ctrl+Shift+A）
              </button>
              <button
                type="button"
                data-testid="wb-menu-find"
                onClick={() => openFind()}
              >
                在页面中查找（Ctrl+F）
              </button>
              <button
                type="button"
                data-testid="wb-menu-bmbar"
                onClick={() => toggleBookmarkBar()}
              >
                {bmBarVisible ? '隐藏书签栏（Ctrl+Shift+B）' : '显示书签栏（Ctrl+Shift+B）'}
              </button>
              <button
                type="button"
                data-testid="wb-menu-import-bm"
                onClick={() => startBmImport()}
              >
                导入书签…（HTML）
              </button>
              <button
                type="button"
                data-testid="wb-menu-dblclose"
                role="menuitemcheckbox"
                aria-checked={dblCloseTab}
                onClick={() => {
                  const next = !dblCloseTab
                  setDblCloseTab(next)
                  void api.settings.set({ [DOUBLE_CLICK_CLOSE_KEY]: next })
                }}
              >
                {dblCloseTab ? '✓ 双击标签页关闭' : '双击标签页关闭'}
              </button>
              {/* 第一百四十一阶段：标签页位置（达笔 browser-menu 的 set-tab-position） */}
              <button
                type="button"
                data-testid="wb-menu-tab-position"
                onClick={() => {
                  setMenuOpen(false)
                  toggleTabPosition()
                }}
              >
                {vertical ? '水平显示标签页' : '垂直显示标签页'}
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
              {/* 第一百二十一阶段：历史记录（达笔 browser-history 页 · Ctrl+H） */}
              <button
                type="button"
                data-testid="wb-menu-history"
                onClick={() => {
                  setMenuOpen(false)
                  openHistory()
                }}
              >
                历史记录…（Ctrl+H）
              </button>
              {/* 第一百二十二阶段：下载内容（达笔 browser-downloads 页 · Ctrl+J） */}
              <button
                type="button"
                data-testid="wb-menu-downloads"
                onClick={() => {
                  setMenuOpen(false)
                  openDownloads()
                }}
              >
                下载内容…（Ctrl+J）
              </button>
              {/* 第一百一十八阶段：删除浏览数据（达笔 clear-data） */}
              <button
                type="button"
                data-testid="wb-menu-clear-data"
                onClick={() => {
                  setMenuOpen(false)
                  openClearData()
                }}
              >
                删除浏览数据…（Ctrl+Shift+Delete）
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

      {/* 第一百一十二阶段：页内查找条（Ctrl+F 打开 / Ctrl+G 下一个 / Ctrl+Shift+G 上一个） */}
      {findOpen ? (
        <div className="wb-find" data-testid="wb-find">
          <input
            ref={findInputRef}
            className="wb-find-input"
            data-testid="wb-find-input"
            placeholder="在页面中查找"
            spellCheck={false}
            value={findQuery}
            onChange={(e) => {
              setFindQuery(e.target.value)
              searchFind(e.target.value)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                stepFind(!e.shiftKey)
                return
              }
              if (e.key === 'Escape') {
                e.preventDefault()
                closeFind()
              }
            }}
          />
          <span className="wb-find-count" data-testid="wb-find-count">
            {findQuery.trim() ? `${findIndex}/${findCount}` : ''}
          </span>
          <button
            type="button"
            className="wb-find-btn"
            data-testid="wb-find-prev"
            title="上一个匹配（Ctrl+Shift+G）"
            onClick={() => stepFind(false)}
          >
            ↑
          </button>
          <button
            type="button"
            className="wb-find-btn"
            data-testid="wb-find-next"
            title="下一个匹配（Ctrl+G）"
            onClick={() => stepFind(true)}
          >
            ↓
          </button>
          <button
            type="button"
            className="wb-find-btn"
            data-testid="wb-find-close"
            title="关闭（Esc）"
            onClick={closeFind}
          >
            ×
          </button>
        </div>
      ) : null}

      {/* 书签条（第一百零七阶段：可整条隐藏；每条带删除按钮。第一百一十三阶段：文件夹树） */}
      {bmBarVisible ? (
        <div
          className={`wb-bms${bmDrag ? ' is-dragging' : ''}`}
          data-testid="wb-bookmarks"
          ref={bmBarRef}
          onContextMenu={openBarCtx}
        >
          {/* 根级文件夹（点开 → 下拉列出子文件夹与书签；右键 → 新建/重命名/删除） */}
          {rootFolders.map((f) => (
            <span className="wb-bm-wrap" key={f.id} data-bm-key={`f:${f.id}`}>
              {bmRenameId === f.id ? (
                <input
                  className="wb-bm-rename"
                  data-testid="wb-bm-rename"
                  value={bmRenameDraft}
                  autoFocus
                  onChange={(e) => setBmRenameDraft(e.target.value)}
                  onBlur={commitFolderRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      commitFolderRename()
                    } else if (e.key === 'Escape') {
                      e.preventDefault()
                      setBmRenameId(null)
                      setBmRenameDraft('')
                    }
                  }}
                />
              ) : (
                <button
                  type="button"
                  className={`wb-bm wb-bm-folder${
                    bmDrop?.kind === 'into' && bmDrop.folderId === f.id ? ' wb-bm-drop-target' : ''
                  }${bmDrag?.kind === 'folder' && bmDrag.folderId === f.id ? ' wb-bm-dragging' : ''}`}
                  data-testid="wb-bm-folder"
                  data-folder-id={f.id}
                  title={f.title}
                  onMouseDown={(e) => startBmDrag(e, { kind: 'folder', folderId: f.id })}
                  onClick={(e) => {
                    if (bmSuppressClickRef.current) {
                      bmSuppressClickRef.current = false
                      return
                    }
                    toggleFolderPanel(f.id, e.currentTarget)
                  }}
                  onContextMenu={(e) => openBookmarkCtx(e, 'folder', f.id)}
                >
                  <span className="wb-bm-glyph wb-bm-glyph-folder">夹</span>
                  <span className="wb-bm-title">{f.title}</span>
                </button>
              )}
            </span>
          ))}
          {/* 根级书签 */}
          {rootBookmarks.map((b) => (
            <span className="wb-bm-wrap" key={b.url} data-bm-key={`b:${b.url}`}>
              <button
                type="button"
                className={`wb-bm${
                  bmDrag?.kind === 'bookmark' && bmDrag.url === b.url ? ' wb-bm-dragging' : ''
                }`}
                data-testid="wb-bm-item"
                title={b.url}
                onMouseDown={(e) => startBmDrag(e, { kind: 'bookmark', url: b.url })}
                onClick={() => {
                  if (bmSuppressClickRef.current) {
                    bmSuppressClickRef.current = false
                    return
                  }
                  setBmOpenFolder(null)
                  goto(b.url)
                }}
                onContextMenu={(e) => openBookmarkCtx(e, 'bookmark', b.url)}
                onAuxClick={(e) => openBookmarkOnAuxClick(e, b.url)}
              >
                <span className="wb-bm-glyph">{b.title.slice(0, 1)}</span>
                <span className="wb-bm-title">{b.title}</span>
              </button>
              <button
                type="button"
                className="wb-bm-del"
                data-testid="wb-bm-del"
                title={`删除书签：${b.title}`}
                onClick={() => removeBookmark(b.url)}
              >
                ×
              </button>
            </span>
          ))}
          {/* 溢出折叠（第一百一十五阶段：达笔 .bm-bar-chevron「隐藏的书签」同款） */}
          {bmHidden.length > 0 ? (
            <button
              type="button"
              className="wb-bm-chev"
              data-testid="wb-bm-chevron"
              title={`隐藏的书签（${bmHidden.length}）`}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                setBmMore((cur) => (cur ? null : { left: r.left, top: r.bottom + 4 }))
                setBmOpenFolder(null)
                setBmCtx(null)
              }}
            >
              »
            </button>
          ) : null}
          {/* 新建文件夹（达笔 popover「新建文件夹」同款入口） */}
          <button
            type="button"
            className="wb-bm-new"
            data-testid="wb-bm-new-folder"
            title="新建文件夹"
            onClick={() => createFolder()}
          >
            ＋
          </button>
          {/* 排序插入线（达笔 .bm-bar-insert-line 同款） */}
          {bmDrop && bmDrop.kind === 'between' ? (
            <div
              className="wb-bm-insert-line"
              data-testid="wb-bm-insert-line"
              style={{ left: `${bmDrop.x}px` }}
            />
          ) : null}
        </div>
      ) : null}

      {/* 第一百一十六阶段：隐藏文件框（导入书签 HTML）+ 结果提示 + 书签栏右键菜单 */}
      <input
        type="file"
        accept=".html,.htm,text/html"
        className="wb-file-hidden"
        data-testid="wb-bm-import-file"
        ref={bmFileRef}
        onChange={(e) => void handleBmImportFile(e)}
      />
      {bmImportHint ? (
        <div className="wb-toast" data-testid="wb-bm-import-hint">
          {bmImportHint}
        </div>
      ) : null}
      {bmBarMenu ? (
        <div
          className="wb-bm-ctx"
          data-testid="wb-bm-bar-ctx"
          style={{ left: bmBarMenu.x, top: bmBarMenu.y }}
        >
          <button
            type="button"
            className="wb-bm-ctx-item"
            data-testid="wb-bm-bar-import"
            onClick={() => startBmImport()}
          >
            导入书签…（HTML）
          </button>
        </div>
      ) : null}

      {/* 第一百一十五阶段：溢出折叠菜单（达笔 .bm-bar-chevron 的「隐藏的书签」列） */}
      {bmMore && bmHidden.length > 0 ? (
        <div
          className="wb-bm-pop wb-bm-more"
          data-testid="wb-bm-more"
          style={{ left: bmMore.left, top: bmMore.top }}
        >
          <div className="wb-bm-pop-title">隐藏的书签</div>
          {rootFolders
            .filter((f) => bmHidden.includes(`f:${f.id}`))
            .map((f) => (
              <button
                type="button"
                key={f.id}
                className="wb-bm-pop-folder"
                data-testid="wb-bm-more-folder"
                data-folder-id={f.id}
                title={f.title}
                onClick={(e) => {
                  setBmMore(null)
                  toggleFolderPanel(f.id, e.currentTarget)
                }}
              >
                {f.title}
              </button>
            ))}
          {rootBookmarks
            .filter((b) => bmHidden.includes(`b:${b.url}`))
            .map((b) => (
              <button
                type="button"
                key={b.url}
                className="wb-bm-pop-item"
                data-testid="wb-bm-more-item"
                title={b.url}
                onClick={() => {
                  setBmMore(null)
                  setBmOpenFolder(null)
                  goto(b.url)
                }}
              >
                {b.title}
              </button>
            ))}
        </div>
      ) : null}

      {/* 第一百一十四阶段：拖拽浮层（达笔 bmfly：悬停文件夹后叠出该文件夹内容的列） */}
      {bmFly ? (
        <div
          className="wb-bm-pop wb-bm-fly"
          data-testid="wb-bm-fly"
          data-folder-id={bmFly.folderId}
          style={{ left: bmFly.x, top: bmFly.y }}
        >
          {folders.filter((f) => f.parentId === bmFly.folderId).length === 0 &&
          bookmarks.filter((b) => b.folderId === bmFly.folderId).length === 0 ? (
            <div className="wb-bm-fly-empty">（空文件夹）</div>
          ) : null}
          {folders
            .filter((f) => f.parentId === bmFly.folderId)
            .map((f) => (
              <button
                type="button"
                key={f.id}
                className="wb-bm-pop-folder"
                data-testid="wb-bm-fly-folder"
                data-folder-id={f.id}
                onMouseDown={(e) => e.preventDefault()}
              >
                {f.title}
              </button>
            ))}
          {bookmarks
            .filter((b) => b.folderId === bmFly.folderId)
            .map((b) => (
              <div key={b.url} className="wb-bm-pop-item">
                {b.title}
              </div>
            ))}
        </div>
      ) : null}

      {/* 第一百一十三阶段：文件夹面板（点文件夹按钮展开） */}
      {bmOpenFolder && bmPopPos ? (
        <div
          className="wb-bm-pop"
          data-testid="wb-bm-pop"
          style={{ left: bmPopPos.left, top: bmPopPos.top }}
        >
          {renderFolderTree(bmOpenFolder, 0)}
          <button
            type="button"
            className="wb-bm-pop-new"
            data-testid="wb-bm-pop-new"
            onClick={() => createFolder(bmOpenFolder)}
          >
            ＋ 新建子文件夹
          </button>
        </div>
      ) : null}

      {/* 第一百二十阶段：标签页右键菜单（达笔 browser-ctx-menu 同款动作位） */}
      {tabCtx ? (
        <div
          className="wb-tab-ctx"
          data-testid="wb-tab-ctx"
          style={{ left: tabCtx.x, top: tabCtx.y }}
        >
          {ctxTab ? (
            <>
              <button
                type="button"
                className="wb-tab-ctx-item"
                data-testid="wb-tab-ctx-reload"
                onClick={() => reloadOneTab(ctxTab.tabId)}
              >
                重新加载
              </button>
              <button
                type="button"
                className="wb-tab-ctx-item"
                data-testid="wb-tab-ctx-duplicate"
                onClick={() => duplicateTab(ctxTab)}
              >
                复制
              </button>
              <button
                type="button"
                className="wb-tab-ctx-item"
                data-testid="wb-tab-ctx-pin"
                onClick={() => togglePinTab(ctxTab)}
              >
                {ctxTab.pinned ? '取消固定' : '固定标签页'}
              </button>
              <button
                type="button"
                className="wb-tab-ctx-item"
                data-testid="wb-tab-ctx-mute"
                onClick={() => toggleMuteTab(ctxTab)}
              >
                {ctxTab.muted ? '取消静音' : '静音标签页'}
              </button>
              <div className="wb-tab-ctx-sep" />
              <button
                type="button"
                className="wb-tab-ctx-item"
                data-testid="wb-tab-ctx-close"
                onClick={() => {
                  setTabCtx(null)
                  closeTab(ctxTab.tabId)
                }}
              >
                关闭标签页
              </button>
              <button
                type="button"
                className="wb-tab-ctx-item"
                data-testid="wb-tab-ctx-close-others"
                onClick={() => closeOtherTabs(ctxTab)}
              >
                关闭其他标签页
              </button>
              <button
                type="button"
                className="wb-tab-ctx-item"
                data-testid="wb-tab-ctx-close-right"
                onClick={() => closeRightTabs(ctxTab)}
              >
                {vertical ? '关闭下方标签页' : '关闭右侧标签页'}
              </button>
              {/* 第一百四十二阶段：标签分组（达笔 browser-ctx-menu 的分组动作位） */}
              <div className="wb-tab-ctx-sep" />
              {groups.length === 0 ? (
                <button
                  type="button"
                  className="wb-tab-ctx-item"
                  data-testid="wb-tab-ctx-group-create"
                  onClick={() => {
                    setTabCtx(null)
                    createGroupWithTab(ctxTab.tabId)
                  }}
                >
                  添加到新分组
                </button>
              ) : (
                <button
                  type="button"
                  className="wb-tab-ctx-item"
                  data-testid="wb-tab-ctx-group-add"
                  aria-haspopup="menu"
                  aria-expanded={groupMenuOpen}
                  onClick={() => setGroupMenuOpen((v) => !v)}
                >
                  添加到分组
                  <span className="wb-tab-ctx-arrow" aria-hidden="true">
                    ›
                  </span>
                </button>
              )}
              {ctxTabGroupId ? (
                <button
                  type="button"
                  className="wb-tab-ctx-item"
                  data-testid="wb-tab-ctx-group-remove"
                  onClick={() => {
                    setTabCtx(null)
                    removeTabFromGroup(ctxTab.tabId)
                  }}
                >
                  从分组中移除
                </button>
              ) : null}
              {groupMenuOpen ? (
                <div
                  className="wb-tab-ctx-submenu"
                  data-testid="wb-tab-ctx-group-submenu"
                  role="menu"
                  aria-label="添加到分组"
                >
                  <button
                    type="button"
                    className="wb-tab-ctx-item"
                    role="menuitem"
                    data-testid="wb-tab-ctx-group-new"
                    onClick={() => {
                      setTabCtx(null)
                      setGroupMenuOpen(false)
                      createGroupWithTab(ctxTab.tabId)
                    }}
                  >
                    新建分组
                  </button>
                  {groups
                    .filter((g) => g.id !== ctxTabGroupId)
                    .map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        className="wb-tab-ctx-item"
                        role="menuitem"
                        data-testid={`wb-tab-ctx-group-add-${g.id}`}
                        onClick={() => {
                          setTabCtx(null)
                          setGroupMenuOpen(false)
                          addTabToGroup(ctxTab.tabId, g.id)
                        }}
                      >
                        <span className={`wb-group-dot group-${g.color}`} aria-hidden="true" />
                        <span className="wb-tab-ctx-item-text">{groupLabel(g)}</span>
                      </button>
                    ))}
                </div>
              ) : null}
            </>
          ) : (
            <>
              <button
                type="button"
                className="wb-tab-ctx-item"
                data-testid="wb-tab-ctx-new"
                onClick={() => {
                  setTabCtx(null)
                  addTab()
                }}
              >
                新建标签页
              </button>
              <button
                type="button"
                className="wb-tab-ctx-item"
                data-testid="wb-tab-ctx-reopen"
                onClick={() => {
                  setTabCtx(null)
                  reopenClosed()
                }}
              >
                重新打开关闭的标签页
              </button>
            </>
          )}
          {/* 第一百四十一阶段：标签页位置（达笔 browser-ctx-menu 的 toggle-tab-position，两种分支都出现） */}
          <div className="wb-tab-ctx-sep" />
          <button
            type="button"
            className="wb-tab-ctx-item"
            data-testid="wb-tab-ctx-tab-position"
            onClick={() => {
              setTabCtx(null)
              toggleTabPosition()
            }}
          >
            {vertical ? '水平显示标签页' : '垂直显示标签页'}
          </button>
        </div>
      ) : null}

      {/* 第一百四十二阶段：分组面板（达笔 browser-group-panel 独立窗口 → ecclaw 渲染侧弹层） */}
      {groupPanel && panelGroup ? (
        <div
          className={`wb-group-panel group-${panelGroup.color}`}
          data-testid="wb-group-panel"
          data-group-id={panelGroup.id}
          role="dialog"
          aria-label="分组"
          style={{ left: groupPanel.x, top: groupPanel.y }}
        >
          <input
            className="wb-group-name-input"
            data-testid="wb-group-name"
            placeholder="为分组命名"
            aria-label="分组名称"
            value={panelGroup.name}
            spellCheck={false}
            onChange={(e) => updateGroup(panelGroup.id, { name: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setGroupPanel(null)
            }}
          />
          <div className="wb-group-colors" data-testid="wb-group-colors">
            {GROUP_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`wb-group-color group-${c}${panelGroup.color === c ? ' selected' : ''}`}
                data-testid={`wb-group-color-${c}`}
                aria-label={`颜色 ${c}`}
                aria-pressed={panelGroup.color === c}
                onClick={() => updateGroup(panelGroup.id, { color: c })}
              />
            ))}
          </div>
          <div className="wb-group-actions">
            <button
              type="button"
              className="wb-group-action"
              data-testid="wb-group-collapse"
              onClick={() => {
                updateGroup(panelGroup.id, { collapsed: !panelGroup.collapsed })
                setGroupPanel(null)
              }}
            >
              {panelGroup.collapsed ? '展开分组' : '折叠分组'}
            </button>
            <button
              type="button"
              className="wb-group-action"
              data-testid="wb-group-new-tab"
              onClick={() => addTabInGroup(panelGroup.id)}
            >
              在分组内添加新标签页
            </button>
            <div className="wb-tab-ctx-sep" />
            <button
              type="button"
              className="wb-group-action"
              data-testid="wb-group-close"
              title="关闭后可用 Ctrl+Shift+T 恢复整组"
              onClick={() => closeGroup(panelGroup.id)}
            >
              关闭分组
            </button>
            <button
              type="button"
              className="wb-group-action"
              data-testid="wb-group-ungroup"
              onClick={() => setGroupConfirm('ungroup')}
            >
              取消分组
            </button>
            <button
              type="button"
              className="wb-group-action danger"
              data-testid="wb-group-delete"
              onClick={() => setGroupConfirm('delete')}
            >
              删除分组
            </button>
          </div>
        </div>
      ) : null}

      {/* 第一百四十二阶段：取消分组 / 删除分组 的确认弹层（达笔 group-confirm-overlay） */}
      {groupConfirm && panelGroup ? (
        <div className="wb-group-confirm-overlay" data-testid="wb-group-confirm">
          <div
            className="wb-group-confirm"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="wb-group-confirm-title"
            aria-describedby="wb-group-confirm-desc"
          >
            <h2
              id="wb-group-confirm-title"
              className="wb-group-confirm-title"
              data-testid="wb-group-confirm-title"
            >
              {groupConfirm === 'ungroup' ? '取消分组？' : '删除分组？'}
            </h2>
            <p
              id="wb-group-confirm-desc"
              className="wb-group-confirm-desc"
              data-testid="wb-group-confirm-desc"
            >
              {groupConfirm === 'ungroup'
                ? '取消分组后，组内标签页仍保持打开，可从最近关闭的标签页恢复分组。'
                : '删除后组内标签页会关闭，可从最近关闭的标签页恢复整组。'}
            </p>
            <div className="wb-group-confirm-actions">
              <button
                type="button"
                className="wb-group-action"
                data-testid="wb-group-confirm-back"
                onClick={() => setGroupConfirm(null)}
              >
                返回
              </button>
              <button
                type="button"
                className={`wb-group-action${groupConfirm === 'delete' ? ' danger' : ''}`}
                data-testid="wb-group-confirm-ok"
                onClick={() => {
                  if (groupConfirm === 'ungroup') ungroupGroup(panelGroup.id)
                  else deleteGroup(panelGroup.id)
                }}
              >
                {groupConfirm === 'ungroup' ? '取消分组' : '删除分组'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 第一百一十三阶段：书签/文件夹右键菜单（达笔 bookmark-ctx 同款动作位） */}
      {bmCtx ? (
        <div
          className="wb-bm-ctx"
          data-testid="wb-bm-ctx"
          style={{ left: bmCtx.x, top: bmCtx.y }}
        >
          {bmCtx.kind === 'folder' ? (
            <>
              <button
                type="button"
                className="wb-bm-ctx-item"
                data-testid="wb-bm-ctx-open-all"
                disabled={countFolderBookmarks(folders, bookmarks, bmCtx.id) === 0}
                onClick={() => openAllFolderBookmarks(bmCtx.id)}
              >
                打开所有书签({countFolderBookmarks(folders, bookmarks, bmCtx.id)})
              </button>
              <div className="wb-bm-ctx-sep" />
              <button
                type="button"
                className="wb-bm-ctx-item"
                data-testid="wb-bm-ctx-new"
                onClick={() => createFolder(bmCtx.id)}
              >
                新建子文件夹
              </button>
              <button
                type="button"
                className="wb-bm-ctx-item"
                data-testid="wb-bm-ctx-rename"
                onClick={() => startFolderRename(bmCtx.id)}
              >
                重命名…
              </button>
              <button
                type="button"
                className="wb-bm-ctx-item"
                data-testid="wb-bm-ctx-del"
                onClick={() => deleteFolder(bmCtx.id)}
              >
                删除文件夹
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="wb-bm-ctx-item"
                data-testid="wb-bm-ctx-open-tab"
                onClick={() => openBookmarkInNewTab(bmCtx.id)}
              >
                在新标签页中打开
              </button>
              <button
                type="button"
                className="wb-bm-ctx-item"
                data-testid="wb-bm-ctx-edit"
                onClick={() => startBookmarkEdit(bmCtx.id)}
              >
                修改…
              </button>
              <div className="wb-bm-ctx-sep" />
              <button
                type="button"
                className="wb-bm-ctx-item"
                data-testid="wb-bm-ctx-move"
                onClick={(e) => openMovePanel(e, bmCtx.id)}
              >
                移到文件夹…
              </button>
              <button
                type="button"
                className="wb-bm-ctx-item"
                data-testid="wb-bm-ctx-bar"
                onClick={() => moveBookmarkTo(bmCtx.id)}
              >
                移到书签栏
              </button>
              <button
                type="button"
                className="wb-bm-ctx-item"
                data-testid="wb-bm-ctx-del"
                onClick={() => {
                  removeBookmark(bmCtx.id)
                  setBmCtx(null)
                }}
              >
                删除书签
              </button>
            </>
          )}
        </div>
      ) : null}

      {/* 第一百一十七阶段：「修改…」弹窗（达笔 bookmark-edit / edit-modal：名称 + 网址） */}
      {bmEdit ? (
        <div
          className="wb-bm-edit"
          data-testid="wb-bm-edit"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setBmEdit(null)
              setBmEditHint('')
            }
          }}
        >
          <div className="wb-bm-edit-card">
            <div className="wb-bm-edit-head">修改书签</div>
            <label className="wb-bm-edit-row">
              <span className="wb-bm-edit-label">名称</span>
              <input
                className="wb-bm-edit-input"
                data-testid="wb-bm-edit-title"
                value={bmEdit.title}
                autoFocus
                onChange={(e) => setBmEdit({ ...bmEdit, title: e.target.value })}
              />
            </label>
            <label className="wb-bm-edit-row">
              <span className="wb-bm-edit-label">网址</span>
              <input
                className="wb-bm-edit-input"
                data-testid="wb-bm-edit-url"
                value={bmEdit.urlDraft}
                onChange={(e) => setBmEdit({ ...bmEdit, urlDraft: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    commitBookmarkEdit()
                  } else if (e.key === 'Escape') {
                    e.preventDefault()
                    setBmEdit(null)
                    setBmEditHint('')
                  }
                }}
              />
            </label>
            {bmEditHint ? (
              <div className="wb-bm-edit-hint" data-testid="wb-bm-edit-hint">
                {bmEditHint}
              </div>
            ) : null}
            <div className="wb-bm-edit-actions">
              <button
                type="button"
                className="wb-bm-edit-btn"
                data-testid="wb-bm-edit-cancel"
                onClick={() => {
                  setBmEdit(null)
                  setBmEditHint('')
                }}
              >
                取消
              </button>
              <button
                type="button"
                className="wb-bm-edit-btn wb-bm-edit-btn-primary"
                data-testid="wb-bm-edit-save"
                onClick={() => commitBookmarkEdit()}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 第一百二十一阶段：历史记录面板（达笔 browser-history 页） */}
      {historyOpen ? (
        <HistoryPanel
          onClose={closeHistory}
          onOpenUrl={openHistoryUrl}
          onOpenClearData={() => {
            setHistoryOpen(false)
            openClearData()
          }}
        />
      ) : null}

      {/* 第一百二十二阶段：下载内容面板（达笔 browser-downloads 页） */}
      {downloadsOpen ? <DownloadsPanel onClose={closeDownloads} /> : null}

      {/* 第一百一十八阶段：「删除浏览数据」弹窗（达笔 clear-data） */}
      {clearOpen ? (
        <div
          className="wb-clear"
          data-testid="wb-clear-data"
          aria-busy={clearBusy}
          data-clear-busy={clearBusy ? 'true' : 'false'}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !clearBusy) setClearOpen(false)
          }}
        >
          <div className="wb-clear-card">
            <div className="wb-clear-head">删除浏览数据</div>
            <div className="wb-clear-desc">
              将删除所选的浏览器数据。时间范围仅精确作用于浏览记录；Cookie 可选择清理范围。
            </div>
            <label className="wb-clear-row">
              <span className="wb-clear-label">时间范围</span>
              <select
                className="wb-clear-select"
                data-testid="wb-clear-range"
                value={clearReq.timeRange}
                disabled={clearBusy}
                onChange={(e) => setClearRange(e.target.value)}
              >
                {CLEAR_TIME_RANGES.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="wb-clear-check">
              <input
                type="checkbox"
                data-testid="wb-clear-cache"
                checked={clearReq.cache}
                disabled={clearBusy}
                onChange={(e) => patchClearReq({ cache: e.target.checked })}
              />
              <span className="wb-clear-check-body">
                <span className="wb-clear-check-label">缓存的图片和文件</span>
                <span className="wb-clear-hint">释放磁盘空间；页面会重新加载。</span>
              </span>
            </label>
            <div className="wb-clear-check">
              <label className="wb-clear-check-line">
                <input
                  type="checkbox"
                  data-testid="wb-clear-cookies"
                  checked={clearReq.cookies}
                  disabled={clearBusy}
                  onChange={(e) => patchClearReq({ cookies: e.target.checked })}
                />
                <span className="wb-clear-check-body">
                  <span className="wb-clear-check-label">Cookie 及其他网站数据</span>
                  <span className="wb-clear-hint">
                    {clearSite ? '可删除所有网站，也可只删除当前网站。' : '将退出所有已登录的网站。'}
                  </span>
                </span>
              </label>
              {clearReq.cookies && clearSite ? (
                <div className="wb-clear-scope">
                  <label className="wb-clear-scope-item">
                    <input
                      type="radio"
                      name="wb-clear-scope"
                      data-testid="wb-clear-scope-all"
                      checked={clearReq.cookieScope === 'all'}
                      disabled={clearBusy}
                      onChange={() => patchClearReq({ cookieScope: 'all' })}
                    />
                    所有网站
                  </label>
                  <label className="wb-clear-scope-item">
                    <input
                      type="radio"
                      name="wb-clear-scope"
                      data-testid="wb-clear-scope-site"
                      checked={clearReq.cookieScope === 'current-site'}
                      disabled={clearBusy}
                      onChange={() => patchClearReq({ cookieScope: 'current-site' })}
                    />
                    仅清除 <span className="wb-clear-site">{clearSite}</span>
                  </label>
                </div>
              ) : null}
            </div>
            <label className="wb-clear-check">
              <input
                type="checkbox"
                data-testid="wb-clear-history"
                checked={clearReq.history}
                disabled={clearBusy}
                onChange={(e) => patchClearReq({ history: e.target.checked })}
              />
              <span className="wb-clear-check-body">
                <span className="wb-clear-check-label">浏览记录</span>
                <span className="wb-clear-hint">
                  清除地址栏补全和历史记录中的记录（按上面的时间范围）。
                </span>
              </span>
            </label>
            {clearError ? (
              <div className="wb-clear-error" data-testid="wb-clear-error" role="alert">
                {clearError}
              </div>
            ) : null}
            <div className="wb-clear-actions">
              <button
                type="button"
                className="wb-clear-btn"
                data-testid="wb-clear-cancel"
                disabled={clearBusy}
                onClick={() => setClearOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className="wb-clear-btn wb-clear-btn-primary"
                data-testid="wb-clear-ok"
                disabled={clearBusy || isClearDataEmpty(clearReq)}
                onClick={() => commitClearData()}
              >
                {clearBusy ? '正在删除…' : '删除数据'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 第一百一十三阶段：「移到文件夹…」选择面板 */}
      {bmMove ? (
        <div
          className="wb-bm-pop wb-bm-move"
          data-testid="wb-bm-move"
          style={{ left: bmMove.x, top: bmMove.y }}
        >
          <div className="wb-bm-pop-title">移到文件夹…</div>
          <button
            type="button"
            className="wb-bm-pop-item"
            data-testid="wb-bm-move-bar"
            onClick={() => moveBookmarkTo(bmMove.url)}
          >
            书签栏（根）
          </button>
          {folders.map((f) => (
            <button
              type="button"
              key={f.id}
              className="wb-bm-pop-item"
              data-testid="wb-bm-move-item"
              data-folder-id={f.id}
              style={{ paddingLeft: 8 + folderDepth(f.id) * 14 }}
              onClick={() => moveBookmarkTo(bmMove.url, f.id)}
            >
              {f.title}
            </button>
          ))}
        </div>
      ) : null}

      {/* 页面区（第一百阶段：首页伪标签与空白新标签共用磁贴首页） */}
      <div className="wb-page" data-testid="wb-page">
        {panelMode === 'detached' ? (
          /* C9：面板已分离 → 主窗只留占位（达笔同款文案 + 合并回主窗口） */
          <div className="wb-blank" data-testid="wb-detached-placeholder">
            <div style={{ textAlign: 'center' }}>
              <div style={{ marginBottom: 12 }}>浏览器已分离到独立窗口</div>
              <button
                type="button"
                className="wb-acct-act"
                data-testid="wb-detached-merge"
                onClick={mergePanel}
              >
                合并回主窗口
              </button>
            </div>
          </div>
        ) : showHome ? (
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
              <div className="wb-launch-head" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="wb-launch-title" style={{ fontSize: 'var(--fs-13)', color: 'var(--wb-text-strong)' }}>
                  快捷入口
                </span>
                <button
                  type="button"
                  className="wb-acct-act"
                  data-testid="wb-edit-toggle"
                  onClick={() => {
                    const next = !wbEditing
                    setWbEditing(next)
                    if (!next) {
                      setWbFormOpen(false)
                      setWbFormError('')
                    }
                  }}
                >
                  {wbEditing ? '完成' : '编辑'}
                </button>
                {wbEditing ? (
                  <button
                    type="button"
                    className="wb-acct-act"
                    data-testid="wb-add-entry"
                    onClick={openWbAddForm}
                  >
                    添加入口
                  </button>
                ) : null}
              </div>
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
                {wbEntries.map((entry) => {
                  const targetUrl = entry.target.kind === 'website' ? entry.target.url : null
                  const favicon = entryFaviconUrl(entry)
                  return (
                    <div
                      key={entry.id}
                      className="wb-tile"
                      data-testid={`wb-tile-${entry.id}`}
                      data-kind="website"
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if (!wbEditing && targetUrl) goto(targetUrl)
                      }}
                    >
                      <span className="wb-tile-icon" style={{ background: 'var(--wb-hover)' }}>
                        {favicon ? (
                          <>
                            <img
                              data-testid={`wb-tile-favicon-${entry.id}`}
                              src={favicon}
                              alt=""
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none'
                                const glyph = e.currentTarget.nextElementSibling as HTMLElement | null
                                if (glyph) glyph.style.display = 'flex'
                              }}
                            />
                            <span
                              data-testid={`wb-tile-glyph-${entry.id}`}
                              style={{
                                display: 'none',
                                width: '100%',
                                height: '100%',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              {entryFallbackGlyph(entry.name)}
                            </span>
                          </>
                        ) : (
                          <span
                            style={{
                              display: 'flex',
                              width: '100%',
                              height: '100%',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            {entryFallbackGlyph(entry.name)}
                          </span>
                        )}
                      </span>
                      <span className="wb-tile-name">{entry.name}</span>
                      <span className="wb-tile-sub">{targetUrl ? new URL(targetUrl).host : '未接线'}</span>
                      {wbEditing ? (
                        <span
                          style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="wb-acct-act"
                            data-testid={`wb-entry-edit-${entry.id}`}
                            onClick={() => openWbEditForm(entry)}
                          >
                            改
                          </button>
                          <button
                            type="button"
                            className="wb-acct-act"
                            data-testid={`wb-entry-del-${entry.id}`}
                            onClick={() => persistWbEntries(removeWorkbenchEntry(wbEntries, entry.id))}
                          >
                            删
                          </button>
                          <button
                            type="button"
                            className="wb-acct-act"
                            data-testid={`wb-entry-up-${entry.id}`}
                            onClick={() => persistWbEntries(moveWorkbenchEntry(wbEntries, entry.id, -1))}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="wb-acct-act"
                            data-testid={`wb-entry-down-${entry.id}`}
                            onClick={() => persistWbEntries(moveWorkbenchEntry(wbEntries, entry.id, 1))}
                          >
                            ↓
                          </button>
                        </span>
                      ) : null}
                    </div>
                  )
                })}
              </div>
              <div
                className="wb-entry-form"
                data-testid="wb-entry-form"
                style={{
                  display: wbFormOpen ? 'flex' : 'none',
                  gap: 8,
                  marginTop: 12,
                  flexWrap: 'wrap',
                  alignItems: 'center'
                }}
              >
                <input
                  data-testid="wb-entry-name"
                  value={wbForm.name}
                  placeholder="名称（最多 80 字）"
                  onChange={(e: ReactChangeEvent<HTMLInputElement>) =>
                    setWbForm((f) => ({ ...f, name: e.target.value }))
                  }
                />
                <input
                  data-testid="wb-entry-url"
                  value={wbForm.url}
                  placeholder="https://…（最多 8192 字）"
                  onChange={(e: ReactChangeEvent<HTMLInputElement>) =>
                    setWbForm((f) => ({ ...f, url: e.target.value }))
                  }
                />
                <button
                  type="button"
                  className="wb-acct-act"
                  data-testid="wb-entry-save"
                  onClick={submitWbEntry}
                >
                  保存
                </button>
                <button
                  type="button"
                  className="wb-acct-act"
                  data-testid="wb-entry-cancel"
                  onClick={() => {
                    setWbFormOpen(false)
                    setWbFormError('')
                  }}
                >
                  取消
                </button>
                <span
                  data-testid="wb-entry-error"
                  style={{ fontSize: 'var(--fs-12)', color: 'var(--wb-danger, var(--accent))' }}
                >
                  {wbFormError}
                </span>
              </div>
              <section className="wb-apps" data-testid="wb-apps" aria-label="远程插件应用">
                <div className="wb-apps-title">远程插件应用</div>
                <div className="wb-apps-note" data-testid="wb-apps-note">
                  未接线 · 远程应用来源尚未接入，此处不展示任何应用条目
                </div>
              </section>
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

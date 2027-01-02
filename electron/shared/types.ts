/** ecclaw 主进程 <-> 渲染进程的共享契约（对应 preload 暴露的 window.ecclaw） */

import type { ClearDataPrefs, ClearDataRequest, ClearDataResult } from './clear-data'

export type ProviderKind = 'openai-compatible' | 'anthropic-compatible'

/** 用户自定义大模型接入配置 */
export interface DefaultModelInfo {
  /** 内核默认模型串，格式 "provider/model" */
  primary: string
  provider: string
  model: string
}

export interface ModelProvider {
  /** 唯一 id，写入 openclaw.json 的 models.providers 键名 */
  id: string
  label: string
  kind: ProviderKind
  /** OpenAI 兼容填 /v1 根地址；Anthropic 兼容填 API 根地址 */
  baseUrl: string
  /** 是否已保存密钥（密钥本体不外发到渲染进程） */
  hasApiKey: boolean
  /** 可选模型清单 */
  models: string[]
  defaultModel?: string
  /** 本地推理端点（Ollama / LM Studio / vLLM）标记 */
  local?: boolean
}

export interface ProviderTestResult {
  ok: boolean
  message: string
  latencyMs?: number
  models?: string[]
}

/** 平台技能包（对齐 dabi platform-packages 协议） */
export interface PlatformPackageManifest {
  schemaVersion: number
  packageId: string
  displayName: string
  version: string
  platform?: string
  sites?: string[]
  match?: string[]
  matchPriority?: number
  pages?: PackagePage[]
  minClientVersion?: string
  runtime?: string
  description?: string
}

export interface PackagePage {
  id: string
  path: string
  type?: string
  docs?: string
}

/**
 * 平台包注册表条目 —— 对齐 dabi 的 <root>/index.json 里 packages[] 的一项。
 * 注意：真实 dabi 把 match / matchPriority 放在注册表里，manifest 里没有。
 */
export interface PlatformPackageRegistryEntry {
  packageId: string
  displayName?: string
  /** 注册表里的最新版本（未必等于本地已安装版本） */
  version?: string
  channel?: string
  /** 域名匹配规则（注册表级，优先级高于 manifest） */
  match?: string[]
  matchPriority?: number
  /** 远程包下载地址（OSS 签名直链） */
  packageUrl?: string
  installedVersion?: string
  installedChannel?: string
  installStatus?: string
}

export interface PlatformPackageInfo {
  manifest: PlatformPackageManifest
  /** 包所在目录 */
  dir: string
  /** 来源：bundled（内置）| optional（随包分发、已勾选启用）| local（用户本地） */
  origin: 'bundled' | 'optional' | 'local'
  /** 文档清单（相对包内 docs 目录） */
  docs: string[]
  /** 对应的注册表条目（若根目录有 index.json） */
  registry?: PlatformPackageRegistryEntry
}

/**
 * 可选包（随包分发、默认不启用）的一项 —— 界面勾选与能力目录呈现的数据源。
 * kind=platform 走平台包协议；kind=business 是达比业务包格式（无 pages，不参与站点匹配）。
 */
export interface OptionalPackageInfo {
  kind: 'platform' | 'business'
  packageId: string
  displayName: string
  version: string
  channel?: string
  /** 是否已勾选启用（默认 false —— 老用户升级行为不变） */
  enabled: boolean
  /** 清单与指针是否全部合规（false = 不可挂载，界面须如实呈现 issues） */
  ok: boolean
  issues: Array<{ code: string; severity: string; detail: string }>
  /** 站点匹配规则（注册表级；业务包恒为空） */
  match: string[]
  matchPriority: number
  /**
   * 匹配规则风险标记（**只呈现、不改匹配语义**）：
   * catch-all = 兜底全站（match 含 `*`）；loopback = 本机回环（match 含 127.0.0.1 / localhost / ::1）。
   * 界面须显式标出，且「全部启用」不得带上它们。
   */
  risk?: 'catch-all' | 'loopback'
  /** 风险标记的人话说明（界面直接显示） */
  riskDetail?: string
  /** 勾选后会覆盖内置同 id 包（内置 1688 / douyin / taobao 与达比包同 id） */
  overridesBundled?: boolean
  /** 声明的最低客户端版本（ecclaw 不做版本比较，仅呈现） */
  minClientVersion?: string
  /** 能力目录（清单声明的页面与动作；业务包为空） */
  pages: Array<{
    id: string
    path: string
    type?: string
    docs?: string
    actions: string[]
    automationActions: string[]
  }>
  /** 业务包格式版本（仅 business） */
  packageFormatVersion?: string
  /** 业务包宿主 API 版本（仅 business） */
  hostApiVersion?: string
  /** 业务包工具合同哈希（仅 business） */
  toolContractHash?: string
  /** 包目录（版本目录） */
  dir: string
}

/**
 * 灰度发布配置（第二十阶段）。
 * 缺省 = 不对本客户端开放；percent 0-100；deny 优先于 allow。
 */
export interface PackageRollout {
  /** 灰度批次标识：参与分桶，换批次即重新洗牌 */
  id: string
  percent: number
  allowClientIds?: string[]
  denyClientIds?: string[]
}

export type PackageEligibilityReason =
  | 'all'
  | 'allowlisted'
  | 'denylisted'
  | 'rollout-hit'
  | 'rollout-miss'

/** 远程仓库清单里的一个包（对应远端 index.json 的 packages[] 条目） */
export interface RemotePackageEntry {
  packageId: string
  version?: string
  channel?: string
  displayName?: string
  match?: string[]
  /** 归档直链（可带 OSS 签名参数） */
  packageUrl: string
  size?: number
  /** 归档 sha256 */
  sha256?: string
  /** manifest.json 的 sha256 */
  manifestSha256?: string
  /** 灰度配置（可选；没有 = 全量可见） */
  rollout?: PackageRollout
  /** 以下为客户端派生字段：主进程按本地 clientId 计算，远端清单不需要提供 */
  eligible?: boolean
  bucket?: number
  eligibleReason?: PackageEligibilityReason
}

export interface RemoteRepoIndex {
  baseUrl: string
  packages: RemotePackageEntry[]
}

/** 一次本机分桶计算结果（第八十四阶段；纯本地，不联网） */
export interface RolloutLocalProbe {
  /** 灰度批次标识（参与分桶的 rollout.id） */
  rolloutId: string
  /** 本机分桶值 0-99（与主进程 rolloutBucket 同一套算法） */
  bucket: number
  /** 灰度比例（未填则不判定命中） */
  percent?: number
  /** 是否命中：bucket < percent；percent 未填时为 undefined */
  eligible?: boolean
}

/** 本机灰度身份与分桶自检信息（只读；零网络） */
export interface RolloutLocalInfo {
  /** 本机匿名标识：只落本地设置，绝不上传 */
  clientId: string
  /** 分桶区间下界（含） */
  bucketMin: number
  /** 分桶区间上界（含） */
  bucketMax: number
  /** 传入灰度 ID 时才有：一次本机分桶计算 */
  probe?: RolloutLocalProbe
}

export interface RemotePackageInstallResult {
  packageId: string
  version: string
  /** 落盘后的包目录 */
  dir: string
  /** 解出的文件数 */
  files: number
}

/** 单个工具（ecclaw 示例包契约 tools[]） */
export interface PlatformPackageTool {
  name: string
  label?: string
  description?: string
  parameters?: Record<string, unknown>
}

/** 单个页面（dabi 契约 pages[]）及其能力 id */
export interface PlatformPackagePageCapability {
  id: string
  /** 动作能力 id（agent 可见的 capability 名） */
  actions: string[]
  /** 需要「准备」阶段的能力 id */
  automationActions: string[]
  /** 页面观察器 id */
  observations: string[]
}

/** 平台包的能力目录（由 runtime.cjs 在子进程里探测得到） */
export interface PlatformPackageCapabilities {
  packageId: string
  version: string
  /** ecclaw 契约工具 */
  tools: PlatformPackageTool[]
  /** dabi 契约页面能力 */
  pages: PlatformPackagePageCapability[]
  /** dabi 契约数据查询能力（databank / txsale 这类包只暴露这一层） */
  dataQueries: string[]
  /** 探测失败原因（成功时为空） */
  error?: string
}

/** 平台包能力目录同步为 openclaw 托管技能（<stateDir>/skills/<packageId>/SKILL.md）的单包结果 */
export interface PlatformPackageSkillSyncResult {
  packageId: string
  /** 生成出的技能目录（失败时为空串） */
  skillPath: string
  capabilityCount: number
  error?: string
}

export interface SkillInfo {
  name: string
  description: string
  path: string
  origin: 'managed' | 'user'
  /** 启用状态（停用只记在 ecclaw-settings.json 的 skillsDisabled，不删文件） */
  enabled: boolean
}

export interface FileEntry {
  name: string
  path: string
  size: number
  modifiedAt: string
}

/** 文件库目录（只读，第八十一阶段）：根目录 + 实际放文件的子目录 */
export interface LibraryDirInfo {
  /** 库根目录（<state>/file-library） */
  dir: string
  /** 放文件的子目录（<state>/file-library/files）—— 丢文件到这里才会被文件库看到 */
  filesDir: string
}

/** 文档类型（第二十一阶段：PDF；第二十二阶段补 DOCX；第二十三阶段补 PPTX / XLSX；第七十五阶段补 CSV） */
export type DocumentKind = 'pdf' | 'docx' | 'pptx' | 'xlsx' | 'csv' | 'other'

/** 预览里的一页文本 */
export interface DocumentPreviewPage {
  page: number
  text: string
}

/** PDF 目录（书签）节点（第三十一阶段：目录跳转） */
export interface DocumentOutlineNode {
  title: string
  /** 目标页码（1 起）；书签目标解析不出来时为 null（不猜页码） */
  page: number | null
  /** 子目录（可为空） */
  children: DocumentOutlineNode[]
}

/** 文档预览结果（只读；error 非空时说明为什么预览不了） */
export interface DocumentPreview {
  kind: DocumentKind
  name: string
  path: string
  size: number
  modifiedAt: string
  pageCount: number | null
  pages: DocumentPreviewPage[]
  text: string
  truncated: boolean
  error: string | null
  /** 本次实际抽取的起始页（1 起；第三十一阶段起可指定页码范围） */
  pageStart?: number
  /** 本次实际抽取的结束页（含） */
  pageEnd?: number
  /** 目录（书签）：非 PDF 或没有书签时为空数组 */
  outline?: DocumentOutlineNode[]
}

/** 单页位图渲染结果（第二十二阶段：UI 位图预览，PDF 专用） */
export interface DocumentPageImage {
  page: number
  width: number
  height: number
  dataUrl: string
}

/** 多页缩略图渲染结果（第三十阶段：PDF 缩略图导航，PDF 专用） */
export interface DocumentPageThumbs {
  /** 文档总页数 */
  pageCount: number
  /** 已渲染的缩略图（按请求顺序） */
  thumbs: DocumentPageImage[]
}

export interface GatewayStatus {
  running: boolean
  pid?: number
  port?: number
  baseUrl?: string
  binary?: string
  version?: string
  error?: string
}

/** 内嵌浏览器宿主的页面信息（对齐 dabi 的 context.tabId / url / title） */
export interface HostPageInfo {
  tabId: number
  url: string
  title: string
}

/** 内嵌浏览器宿主的标签页信息（第九十五阶段：工作台标签条 / 工具条状态） */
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
  /** 是否被「固定」（第一百二十阶段 · 对齐达笔 setPinned：只打标记，不改顺序） */
  pinned: boolean
  /** 是否被「静音」（第一百二十阶段 · 对齐达笔 setMuted：跨导航有效） */
  muted: boolean
}

/** 地址栏联想的历史候选（第一百零八阶段 · 对齐达笔 omnibox；书签候选在渲染侧合并） */
export interface HostHistorySuggestion {
  url: string
  title: string
  /** 达笔同款打分：prefix 2000 / 包含 500，user+1000、typed×50、visit×10、recency，agent-only −3000 */
  score: number
}

/**
 * 第一百二十一阶段：历史记录列表条目（对齐达笔 browser-history 页）。
 *
 * 口径差异（已在 README §5.125 写明）：达笔按**每次访问**存一条 visit，
 * ecclaw 的 host-history 是**按 URL 聚合**（同一地址只有一条，visitCount 累加）→
 * 面板每 URL 一行，时间 = 最近一次访问时间。
 */
export interface HostHistoryListItem {
  url: string
  title: string
  /** 该地址累计访问次数 */
  visitCount: number
  /** 最近一次访问时间戳（ms） */
  lastVisited: number
  /** 是否被用户访问过 */
  hasUserVisit: boolean
  /** 是否被 AI 助手访问过（面板上打「AI」标记） */
  hasAgentVisit: boolean
}

/**
 * 第一百二十二阶段：下载状态（对齐达笔 browser-downloads，态集裁剪）。
 * 达笔有 10 态（含 queued/paused/canResume 一族）；Electron DownloadItem 实际只有
 * progressing/interrupted + done 三终态 → ecclaw 只做四类，暂停/继续/重试砍掉（README §5.126）。
 */
export type HostDownloadState = 'progressing' | 'completed' | 'cancelled' | 'interrupted'

/**
 * 下载记录的一行（对齐达笔 browser-downloads 行字段的 ecclaw 子集）。
 * 只记文件名 + 地址 + 大小 + 状态 + savePath，**不记文件内容**。
 */
export interface HostDownloadItem {
  /** 存储分配的记录 id（重启从盘上 max(id)+1 续号） */
  id: number
  /** 实际落盘文件名（同名去重后） */
  filename: string
  /** 下载地址 */
  url: string
  /** 触发下载的页面地址 */
  sourcePageUrl: string
  /** 页面域名（「来自 X」用） */
  sourcePageDomain: string
  /** 落盘完整路径 */
  savePath: string
  state: HostDownloadState
  /** 0 = 未知 */
  totalBytes: number
  receivedBytes: number
  startedAt: number
  /** 终态时间戳；progressing 时为 null */
  endedAt: number | null
}

/** 主进程 → 渲染侧的下载事件（面板按 id upsert 合并） */
export interface HostDownloadEvent {
  kind: 'upsert'
  item: HostDownloadItem
}

/**
 * 第一百一十二阶段：页内查找结果（主进程 `found-in-page` 事件转发给渲染侧）。
 * 口径对齐 Chromium/达笔：`activeIndex` 从 1 起，`matchCount` 是页面内命中总数。
 */
export interface HostFindResult {
  /** 标签页 id（结果属于哪个标签页） */
  tabId: number
  /** 本次查找请求 id（与 `findInPage` 的返回值一致） */
  requestId: number
  /** 当前命中的序号（1 起；0 = 还没命中） */
  activeIndex: number
  /** 页面内命中总数 */
  matchCount: number
}

/**
 * 第一百一十二阶段：页内查找命令。
 * `open` = 打开查找条；`next` = 下一个；`prev` = 上一个。
 * 页面内按 Ctrl+F / Ctrl+G 时由主进程 `before-input-event` 转发给渲染侧。
 */
export type HostFindCommand = 'open' | 'next' | 'prev'

/** 宿主只读动作：页面 DOM 概览 */
export interface DomSnapshot {
  url: string
  title: string
  h1: string
  itemCount: number
  itemTexts: string[]
  bodyText: string
  linkCount: number
}

/** 宿主页面在主窗口里的可视区域（渲染进程测得，主进程据此摆放 WebContentsView） */
export interface HostViewportBounds {
  x: number
  y: number
  width: number
  height: number
}

/** 宿主当前状态：正在承载的页面 + 在主窗口里的摆放位置 */
export interface HostStatus {
  info: HostPageInfo
  /** 当前可视区域（null = 隐藏） */
  bounds: HostViewportBounds | null
}

/** 包内命令（数据查询 / 页面动作 / 页面提取）的执行结果 */
export interface HostCommandResult {
  ok: boolean
  /** 数据查询时是包内 buildExpression 产出的表达式 */
  expression?: string
  /** 动作返回值 */
  value?: unknown
  error?: string
  durationMs: number
}

/** 写操作确认请求（agent 通过 MCP 触发的 click / scroll 需要用户点头） */
export interface WriteApprovalRequest {
  id: string
  op: string
  summary: string
  selector?: string
  text?: string
  frame?: string
  url?: string
  createdAt: string
}

/** 写操作票据的状态机 */
export type WriteApprovalStatus =
  /** 等用户点头 */
  | 'pending'
  /** 用户已批准（两段式下执行可能还在跑） */
  | 'approved'
  /** 已执行完（result 有值） */
  | 'executed'
  /** 执行报错（error 有值） */
  | 'failed'
  /** 用户明确拒绝 */
  | 'rejected'
  /** 超时未确认（fail-closed，不会执行） */
  | 'timeout'

/** 写操作票据：请求 + 状态 + 执行结果（agent 轮询的就是它） */
export interface WriteApproval extends WriteApprovalRequest {
  status: WriteApprovalStatus
  /** 执行结果（status=executed 时有值） */
  result?: unknown
  /** 失败原因（status=failed 时有值） */
  error?: string
  updatedAt: string
}

/** 写操作护栏策略 */
export type WriteGuardMode = 'ask' | 'allow' | 'deny'

/**
 * 用户批准一次写操作时顺带记住的信任范围。
 * - once：什么都不记（只放行这一次）
 * - session：本次宿主运行内信任该域名（内存，重启即失效）
 * - persistent：永久信任该域名（含子域，全部写操作）
 * - persistent-scroll：永久信任该域名，但只放行滚动，点按仍逐次确认
 * - persistent-path：永久信任该域名，但**只限当前页面的路径前缀**（第十二阶段）
 */
export type ApprovalScope =
  | 'once'
  | 'session'
  | 'persistent'
  | 'persistent-scroll'
  | 'persistent-path'

/**
 * 白名单条目（第十阶段起带粒度；旧格式字符串数组按 domain/all/persistent 解释）。
 *
 * 第十二阶段加了第三维 `path`：
 * - 缺省 / 空串 = 整个域名（与第十阶段行为完全一致）
 * - 非空 = 只对该 pathname 前缀生效（`pathname === path || pathname.startsWith(path + '/')`）
 *
 * 三个维度取**交集**（最严为准）：host（match）∧ path ∧ ops。
 */
export interface AllowRule {
  host: string
  match: 'host' | 'domain'
  ops: 'all' | 'scroll'
  ttl: 'persistent' | 'session'
  /** 路径前缀（缺省 = 整站）。规范化后不带尾斜杠，根路径是 '/'。 */
  path?: string
}

/** 信任规则分组（第十二阶段：界面与 agent 都要能分开看「本次会话」与「永久」） */
export interface GuardRuleGroups {
  /** 仅本次宿主运行有效的规则（重启即失效） */
  session: AllowRule[]
  /** 落盘永久生效的规则 */
  persistent: AllowRule[]
}

/** 宿主事件（poll 订阅式持续刷新的增量单位） */
export interface HostEvent {
  /** 单调递增序号；消费者记住它就能只取新事件 */
  seq: number
  kind: 'observe' | 'approval' | 'page'
  packageId?: string
  pageId?: string
  observationId?: string
  /** 事件载荷（observe 时是包内 page.observe 的返回值） */
  value?: unknown
  at: string
}

/** 宿主事件类型（observe=观察事件 / approval=写操作审计 / page=页面事件） */
export type HostEventKind = HostEvent['kind']

/** 写操作审计事件的阶段 */
export type ApprovalEventStage =
  /** 已向用户请求确认（护栏卡已弹出） */
  | 'requested'
  /** 已执行完 */
  | 'executed'
  /** 用户明确拒绝（fail-closed，不执行） */
  | 'rejected'
  /** 用户超时未确认（fail-closed，不执行） */
  | 'timeout'
  /** 执行报错 */
  | 'failed'

/**
 * 写操作事件（kind='approval'）的载荷。
 *
 * 为什么写操作要落事件：事件流 / 汇总 / 导出 / 趋势这套设施原本只覆盖「观察」，
 * agent 真的动了页面（滚一下、点一下）却查无此案 —— 写操作是唯一会**改变用户页面**
 * 的动作，必须留审计痕迹：谁发起、用户批没批、批的范围多大、执行结果如何。
 */
export interface ApprovalEventValue {
  /** 阶段 */
  stage: ApprovalEventStage
  /** 写操作类型：click / scroll */
  op: string
  /** 目标页面 */
  url?: string
  /** 目标站点（从 url 取 host） */
  host?: string
  /** 用户选定的信任范围 */
  scope?: ApprovalScope
  /** 发起方：ui = 用户自己在界面里点的；agent = agent 通过 MCP 触发的 */
  source: 'ui' | 'agent'
  /** 放行来源：user=用户点头；site-trust=站点信任规则；guard-allow=策略全放行；ui=界面直接触发 */
  via?: 'user' | 'site-trust' | 'guard-allow' | 'ui'
  /** 票据号 */
  approvalId?: string
  /** 是否成功 */
  ok?: boolean
  /** 失败原因 */
  error?: string
  /** 执行结果（click / scroll 的返回很小，整段带上） */
  result?: unknown
}

/** 事件落盘的过滤条件（回放与汇总共用） */
export interface HostEventFilter {
  sinceSeq?: number
  untilSeq?: number
  sinceAt?: string
  untilAt?: string
  packageId?: string
  pageId?: string
  /** 单类过滤（保留旧语义） */
  kind?: HostEvent['kind']
  /**
   * 多类过滤（第十七阶段）。
   *
   * 为什么要有它：事件流里「观察」与「写操作审计」是两类完全不同的东西 ——
   * 前者是机器看到的，后者是人批过的。混在一个列表里既看不过来，也没法只导出其中一类。
   * 给了 `kinds` 时以它为准（`kind` 被忽略）；空数组 = 不限。
   */
  kinds?: HostEventKind[]
}

/** 落盘日志概况（界面显示用） */
export interface HostEventLogInfo {
  /** 落盘目录 */
  dir: string
  /** 覆盖的日期 */
  days: string[]
  /** 总条数 */
  total: number
  /** 总体积（字节） */
  bytes: number
  /** 明文分片数量（events-DAY.jsonl） */
  plainFiles: number
  /** 压缩归档数量（events-DAY.jsonl.gz） */
  archivedFiles: number
  /** 保留策略 */
  retention: {
    /** 明文保留天数：超过就压缩归档（不再删除） */
    retainDays: number
    /** 归档保留天数：超过才删除 */
    archiveDays: number
    maxFileBytes: number
    maxTotalBytes: number
  }
}

/** 时间序列分桶粒度 */
export type HostEventTrendBucket = 'hour' | 'day'

/** 时间序列上的一个点 */
export interface HostEventTrendPoint {
  /** 桶起点（ISO 8601；hour 粒度精确到整点，day 粒度是当天 00:00 UTC） */
  start: string
  /** 该桶内的事件条数 */
  count: number
  /** 环比上一个桶的增减条数（第一个桶为 null） */
  delta: number | null
  /** 环比上一个桶的增减百分比（第一个桶、或上桶为 0 时为 null） */
  deltaPct: number | null
}

/** 时间序列趋势（第十三阶段）：环比 + 峰值 */
export interface HostEventTrend {
  bucket: HostEventTrendBucket
  /** 按时间升序的分桶（空桶补 0，环比才有意义） */
  points: HostEventTrendPoint[]
  /** 峰值桶（条数最多的一个） */
  peak: { start: string; count: number } | null
  /** 末桶相对首桶的总体变化（百分比；首桶为 0 时为 null） */
  overallDeltaPct: number | null
}

/** 事件汇总（按平台包 / 类型 / 天聚合） */
export interface HostEventSummary {
  dir: string
  /** 命中的事件总数 */
  total: number
  /** 命中的日期 */
  days: string[]
  /** 按平台包聚合（按条数倒序） */
  byPackage: Array<{
    packageId: string
    count: number
    firstSeq: number
    lastSeq: number
    firstAt: string
    lastAt: string
    /** 该包内各 kind 的条数 */
    kinds: Record<string, number>
  }>
  /** 按事件类型聚合 */
  byKind: Record<string, number>
  /** 按天聚合 */
  byDay: Array<{ day: string; count: number }>
  /** 时间序列趋势（环比 / 峰值） */
  trend: HostEventTrend
  firstAt?: string
  lastAt?: string
}

/** 一个持续观察（poll 订阅） */
export interface HostWatch {
  watchId: string
  packageId: string
  pageId?: string
  startedAt: string
  /** 已经产出的事件数 */
  eventCount: number
}

/** 事件导出格式（第十二阶段） */
export type HostEventExportFormat = 'jsonl' | 'csv'

/** 事件导出选项 */
export interface HostEventExportOptions {
  /** 导出格式（缺省 jsonl） */
  format?: HostEventExportFormat
  /** 只要这几类事件（缺省 / 空 = 全部） */
  kinds?: HostEventKind[]
  /**
   * 按 kind 拆成多个文件（第十七阶段）。
   *
   * 一份导出物里混着「观察事件」和「写操作审计」时，拿到手还要自己筛。
   * 勾上这个就是每个 kind 一个文件（observe.jsonl / approval.jsonl / …），
   * 文件名带 kind 后缀，导出物清单里也能一眼看出是哪种。
   */
  splitByKind?: boolean
}

/** 事件导出结果 */
export interface HostEventExportResult {
  /** 导出文件的完整路径（拆分时 = 第一个文件的路径，完整清单看 `files`） */
  file: string
  /** 实际导出的事件条数 */
  count: number
  /** 文件字节数（拆分时 = 各文件字节数之和） */
  bytes: number
  format: HostEventExportFormat
  /** 是否因为超过单次导出上限而被截断 */
  truncated: boolean
  /** 导出目录 */
  dir: string
  /** 本次导出的文件清单（单文件时长度 1） */
  files: HostEventExportFile[]
  /** 本次导出覆盖的 kind（单文件时 = 该文件里出现过的全部 kind） */
  kinds: string[]
  /** 是否按 kind 拆分成了多个文件 */
  split: boolean
}

/**
 * 一个导出物文件（第十四阶段：导出物清理入口）。
 *
 * 导出物是**用户主动产物**：程序绝不自动删，只在用户明确点「删除」时删这一个文件。
 */
export interface HostEventExportFile {
  /** 文件名（不含目录，如 ecclaw-events-20261102-175613.jsonl） */
  name: string
  /** 完整路径 */
  file: string
  /** 字节数 */
  bytes: number
  /** 最后修改时间（ISO 8601） */
  modifiedAt: string
  /**
   * 这一份是哪种事件（第十七阶段）。
   *
   * 按 kind 拆分导出时 = 该文件的 kind（observe / approval / page）；
   * 单文件导出 = undefined（里面混着多种）。
   */
  kind?: HostEventKind
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  ts: number
  sessionId?: string
}

/* ===================== 第八十八阶段：画布视图（对标达笔「达笔 / 无限画布」阶段一）===================== */

/**
 * 画布节点类型。
 * - text：多行文案节点（中文友好）
 * - image：图片节点（只存媒体引用，不存二进制）
 * - group：分组容器（可装子节点）
 */
export type CanvasNodeType = 'text' | 'image' | 'group'

/**
 * 画布节点数据。
 *
 * 刻意用 `type` 而不是 `interface`：`Node<CanvasNodeData>` 要求
 * `CanvasNodeData extends Record<string, unknown>`，而 TS 只给**类型别名**
 * 推导隐式索引签名（interface 没有），用 interface 会直接编译不过。
 */
/**
 * 画布图片裁剪框（第一百二十三阶段）。
 *
 * 坐标语义：**相对源图的归一化比例**（0..1，左上角为原点），不是像素 ——
 * 这样同一份裁剪在节点被缩放、导出成不同尺寸的 PNG 时都成立。
 */
export type CanvasCrop = {
  /** 左边界（占源图宽度比例） */
  x: number
  /** 上边界（占源图高度比例） */
  y: number
  /** 宽度（占源图宽度比例） */
  w: number
  /** 高度（占源图高度比例） */
  h: number
}

export type CanvasNodeData = {
  /** 节点标题 */
  title?: string
  /** 文本节点正文（多行） */
  text?: string
  /**
   * 图片节点的媒体引用码（格式 `<docId>/<fileName>`）。
   * 节点里**只存引用**，图片二进制一律留在主进程 appData 目录里。
   */
  mediaCode?: string
  /** 图片原始像素宽高 */
  mediaWidth?: number
  mediaHeight?: number
  /**
   * 图片节点的裁剪框（相对源图的归一化比例，0..1）。
   * 缺省 = 不裁剪（整张图）。
   */
  crop?: CanvasCrop
}

/** 画布节点 */
export interface CanvasNode {
  /** 节点 id（文档内唯一） */
  id: string
  type: CanvasNodeType
  /**
   * 节点位置。
   *
   * 坐标语义（React Flow 语义，**子节点 position 是相对父节点的**）：
   * - 顶层节点（无 parentId）：position 是画布绝对坐标
   * - 子节点（parentId 指向某个 group）：position 是**相对该 group 左上角**的偏移
   */
  position: { x: number; y: number }
  data: CanvasNodeData
  /** 父节点 id（必须是文档内已存在的 group 节点）；null / undefined = 顶层节点 */
  parentId?: string | null
  /** 显示宽高（px）；group 用它撑开容器 */
  width?: number
  height?: number
}

/** 画布连线（source / target 必须是已存在的节点，且不能自环） */
export interface CanvasEdge {
  id: string
  source: string
  target: string
}

/** 画布文档（落盘为 <appData>/canvas/<documentId>.json） */
export interface CanvasDocument {
  documentId: string
  title: string
  /** 版本号（乐观锁基准；每次成功应用一批操作 +1） */
  revision: number
  nodes: CanvasNode[]
  edges: CanvasEdge[]
  updatedAt: string
  /** 已应用的操作 id（幂等表；只保留最近若干条） */
  appliedOperationIds?: string[]
}

/** 操作类型 */
export type CanvasOperationType =
  | 'upsertNodes'
  | 'patchNodes'
  | 'removeNodes'
  | 'upsertEdges'
  | 'removeEdges'
  | 'reorderNodes'

/** 节点局部修改（patchNodes 用） */
export interface CanvasNodePatch {
  id: string
  title?: string
  text?: string
  /**
   * 新位置。
   * - 若同一批里同时改了 parentId：新 parentId 非空 → position 相对**新父节点**；
   *   新 parentId 为空（移出分组）→ position 是**画布绝对坐标**。
   * - 若没改 parentId：沿用原语义（子节点=相对父节点 / 顶层=绝对）。
   */
  position?: { x: number; y: number }
  /** 改父节点：必须是已存在的 group；null = 移出分组 */
  parentId?: string | null
  width?: number
  height?: number
  /**
   * 改图片裁剪框（相对源图的归一化比例，0..1）；null = 取消裁剪。
   * 第一百二十三阶段新增。
   */
  crop?: CanvasCrop | null
}

/** 批内子操作（整体原子应用） */
export interface CanvasOperationItem {
  type: CanvasOperationType
  /** upsertNodes 的载荷 */
  nodes?: CanvasNode[]
  /** patchNodes 的载荷 */
  patches?: CanvasNodePatch[]
  /** removeNodes 的载荷 */
  nodeIds?: string[]
  /** upsertEdges 的载荷 */
  edges?: CanvasEdge[]
  /** removeEdges 的载荷 */
  edgeIds?: string[]
  /**
   * reorderNodes 的载荷（第一百三十阶段）：**节点 id 的新顺序**（自底向上 = 数组下标小 = 压在下面）。
   *
   * 必须是文档现有节点 id 的一个**全排列**（不多不少、每个 id 恰好一次），
   * 否则主进程报 invalid。渲染侧算好顺序后整份下发 → 逆操作就是把旧顺序再发一遍。
   */
  order?: string[]
}

/**
 * 一批操作（对齐达笔的 operations 语义，自己实现）。
 *
 * - operationId：幂等键（主进程按 `documentId:operationId` 去重，重复投递不重复应用）
 * - baseRevision：乐观锁（不等于文档当前 revision 就报冲突，不做部分应用）
 */
export interface CanvasOperation {
  operationId: string
  baseRevision: number
  ops: CanvasOperationItem[]
}

/** 操作结果 */
export interface CanvasOperationResult {
  ok: boolean
  /** 应用后的版本（失败时 = 当前版本） */
  revision: number
  /** 应用后的文档（失败时 = 当前文档） */
  document: CanvasDocument | null
  error?: string
  /** 失败码：conflict = 版本冲突；invalid = 校验不通过；not-found = 文档/节点不存在 */
  code?: 'conflict' | 'invalid' | 'not-found'
  /** 幂等命中（重复投递，本次未重复应用） */
  duplicate?: boolean
}

/** 文档快照 */
export interface CanvasSnapshot {
  document: CanvasDocument
}

/**
 * 撤销历史的一格（第一百二十四阶段）。
 *
 * 一格 = 一次操作的正向操作 + 逆向操作（撤销时回放逆向）。
 * 两边都是**可序列化的操作项**，所以整份历史能原样落盘、跨进程重启恢复。
 */
export interface CanvasHistoryEntry {
  /** 正向操作（重做时回放） */
  forward: CanvasOperationItem[]
  /** 逆向操作（撤销时回放） */
  inverse: CanvasOperationItem[]
}

/**
 * 画布撤销历史（第一百二十四阶段：撤销栈跨重启持久化）。
 *
 * 落盘位置：`<canvasDir>/<documentId>/history.json`（跟这份文档自己的媒体目录在一起，
 * 文档被删时目录一起删 → 历史不会变成孤儿）。
 *
 * `revision` = 写这份历史时文档的版本号。**载入时必须与文档当前版本一致**才认，
 * 否则说明文档被别处改过（agent 侧操作 / 崩在两次落盘之间）→ 历史作废（fail-closed）。
 */
export interface CanvasHistory {
  documentId: string
  /** 写这份历史时的文档版本 */
  revision: number
  updatedAt: string
  /** 撤销栈（栈顶在最后一项） */
  undo: CanvasHistoryEntry[]
  /** 重做栈（栈顶在最后一项） */
  redo: CanvasHistoryEntry[]
}

/** 文档清单项 */
export interface CanvasDocumentMeta {
  documentId: string
  title: string
  revision: number
  nodeCount: number
  updatedAt: string
}

/**
 * 画布 PNG 导出结果（第九十阶段）。
 *
 * 导出由**主进程**光栅化（`@napi-rs/canvas`），渲染进程只拿落盘路径与尺寸。
 */
/**
 * 光栅导出参数（第一百三十二阶段：底色 / 留白 / 倍率；第一百三十七阶段：格式 / 选中子集）。
 *
 * 三个尺寸参数都按**内容坐标（1 倍）**给：留白 = 内容外的边距像素数，倍率 = 输出像素相对内容像素的倍数。
 */
export interface CanvasPngExportOptions {
  /** 底色：默认白色不透明（导出图给人看）；'transparent' = 透明底（JPG 无 alpha → 强制白底） */
  background?: 'white' | 'transparent'
  /** 内容外留白（px，1 倍坐标），默认 24 */
  padding?: number
  /** 输出倍率：1 = 原尺寸，2 = 两倍像素；默认 1 */
  scale?: number
  /** 输出格式：默认 png（第一百三十七阶段） */
  format?: 'png' | 'jpg'
  /**
   * 只导出这些节点（第一百三十七阶段：「导出选中内容」）。
   *
   * 缺省 / 空数组 = 整张画布；选中的分组会连同其后代一起导出。
   */
  nodeIds?: string[]
}

export interface CanvasPngExportResult {
  /** 落盘绝对路径 */
  filePath: string
  /** 输出像素宽 */
  width: number
  /** 输出像素高 */
  height: number
  /** 文件字节数 */
  bytes: number
}

/**
 * SVG 导出参数（第一百三十三阶段：矢量导出）。
 *
 * 与 PNG 的差别：**没有倍率** —— SVG 是矢量，尺寸由 `width`/`height` + `viewBox` 决定，
 * 放大不糊；倍率语义在 SVG 里没有意义，故不提供。
 */
export interface CanvasSvgExportOptions {
  /** 底色：默认白色不透明；'transparent' = 透明底（只导作品本身，不画节点底板/分组脚手架） */
  background?: 'white' | 'transparent'
  /** 内容外留白（px，逻辑单位），默认 24 */
  padding?: number
  /** 只导出这些节点（第一百三十七阶段：「导出选中内容」）；缺省 / 空数组 = 整张画布 */
  nodeIds?: string[]
}

export interface CanvasSvgExportResult {
  /** 落盘绝对路径 */
  filePath: string
  /** 输出逻辑宽（viewBox 宽） */
  width: number
  /** 输出逻辑高 */
  height: number
  /** 文件字节数 */
  bytes: number
}

/**
 * 批量导出图片的参数（第一百三十八阶段 · 对齐达笔「导出全部图片」）。
 *
 * 与单张光栅导出同一套参数（JPG 同样强制白底），但作用于**每个图片节点**：
 * 一个节点落一个文件，不生成合成画布。
 */
export interface CanvasImagesExportOptions {
  /** 输出格式：默认 png */
  format?: 'png' | 'jpg'
  /** 底色：默认白色（JPG 无 alpha → 强制白底） */
  background?: 'white' | 'transparent'
  /** 每个文件的留白（px，1 倍坐标），默认 24 */
  padding?: number
  /** 输出倍率，默认 1 */
  scale?: number
}

/** 批量导出成功的一个文件 */
export interface CanvasImagesExportItem {
  nodeId: string
  /** 节点标题（也是文件名来源） */
  title: string
  filePath: string
  width: number
  height: number
  bytes: number
}

/** 批量导出被跳过的图片节点（缺媒体等；不中断整批） */
export interface CanvasImagesExportSkip {
  nodeId: string
  title: string
  /** 跳过原因（给用户看的） */
  message: string
}

export interface CanvasImagesExportResult {
  /** 落盘目录 */
  dir: string
  files: CanvasImagesExportItem[]
  /**
   * 「没开始」的项目（缺媒体引用等）。
   *
   * 第一百三十九阶段：与达笔口径对齐，**跳过 ≠ 失败** —— 渲染 / 写盘出错的项目进 `failed`。
   */
  skipped: CanvasImagesExportSkip[]
  /** 渲染 / 写盘失败的项目（达笔导出任务结果里同样有 `failed` 数组） */
  failed: CanvasImagesExportSkip[]
}

/** 导入图片的结果（节点只拿 mediaCode，dataUrl 只在渲染时用） */
export interface CanvasMediaInfo {
  /** 媒体引用码（`<docId>/<fileName>`） */
  mediaCode: string
  fileName: string
  /** 原始像素宽高（读不出来时为 null） */
  width: number | null
  height: number | null
  bytes: number
  /** data: URL（渲染进程直接塞 <img src>；不落进节点数据） */
  dataUrl: string
}

/**
 * 画布选区里的一个节点（C47 · 第一百九十阶段）。
 *
 * 只回 agent 真正用得上的字段；**二进制一律不给**（图片只给 `mediaCode` 引用）。
 */
export interface CanvasSelectionNode {
  id: string
  type: CanvasNodeType
  title?: string
  text?: string
  /** 图片节点的媒体引用码（`<docId>/<fileName>`）—— 达笔「选中媒体直接作为输入」的落点 */
  mediaCode?: string
  position: { x: number; y: number }
  width?: number
  height?: number
}

/**
 * 画布选区状态（C47 · 第一百九十阶段）。
 *
 * `documentId` = **当前会话打开的画布**（会话↔画布绑定）——
 * 没有它，agent 不知道用户当下在看哪张画布。
 */
export interface CanvasSelectionState {
  documentId: string
  title: string
  /** 当前选中的节点 id（只含文档里还在的节点） */
  nodeIds: string[]
  nodes: CanvasSelectionNode[]
  updatedAt: string
}

/**
 * 画布媒体句柄（C47 · 第一百九十阶段）。
 *
 * 把 `mediaCode`（`<docId>/<fileName>`）还原成 agent 能用的素材事实：
 * 本地路径 + 像素尺寸 + 字节数。`mediaCode` 本身是**文档作用域**，
 * 跨文档不通用（见 `media.ts` 的生成点）。
 */
export interface CanvasMediaHandle {
  mediaCode: string
  fileName: string
  /** 落盘绝对路径（`<appData>/canvas/<docId>/media/<file>`） */
  filePath: string
  /** 原始像素宽高（读不出来时为 null） */
  width: number | null
  height: number | null
  bytes: number
  /** data: URL（默认不给；显式要才带，避免把二进制灌进 agent 上下文） */
  dataUrl?: string
}

/* ------------------------------------------------------------------
 * C9 · 分离窗口 / 工具栏（浏览器面板跨窗同步）
 * ------------------------------------------------------------------ */

/**
 * 浏览器面板模式（宿主级单例；本链不实现 hidden —— 裁定 5）。
 * `embedded` = 标签页 view 挂在主窗口；`detached` = 挂在独立窗口。
 */
export type BrowserPanelMode = 'embedded' | 'detached'

/**
 * 面板分组（对齐达笔 group 模型）。
 * 数据源 = 主进程 settings 顶层扁平键 `browserTabGroups`（渲染侧 src/lib/tab-groups.ts 是权威口径）。
 */
export interface BrowserPanelGroupInfo {
  id: string
  name: string
  color: string
  collapsed: boolean
}

/** 面板分组归属条目（key 口径与 src/lib/tab-groups.ts 的 tabGroupKey 一致） */
export interface BrowserPanelGroupEntry {
  key: string
  groupId: string
}

/**
 * 主进程 → 渲染侧：浏览器面板**全量快照**（C9 跨窗同步的唯一载荷）。
 * 主进程单点广播（主窗 + 分离窗都收），不引入 BroadcastChannel、不新增状态层。
 */
export interface BrowserPanelSnapshot {
  /** 当前模式 */
  mode: BrowserPanelMode
  /** 分离窗是否置顶（达笔默认 true） */
  alwaysOnTop: boolean
  /** 全部标签页（顺序同 host:tab-updated） */
  tabs: HostTabInfo[]
  /** 活动标签页 id（null = 一个都没开） */
  activeTabId: number | null
  /** 分组定义 */
  groups: BrowserPanelGroupInfo[]
  /** 分组归属条目（渲染侧按 tabGroupKey 对拍） */
  groupEntries: BrowserPanelGroupEntry[]
  /**
   * C11：运行时分组归属（tabId → groupId，实时；由渲染侧经 `browser:cmd:sync-groups` 上报，纯内存）。
   * 缺省 = 尚未上报 → 分离窗回退到 groupEntries 派生键对拍（J6：旧行为，闪但不错）。
   */
  tabGroupOf?: Record<number, string>
}

/* ---------------- C64：自动化脚本（界面侧契约） ---------------- */

/** 脚本里的一个变量声明（界面据此渲染输入框） */
export interface AutomationVariableInfo {
  key: string
  label: string
  type: string
  required: boolean
  placeholder?: string
  /** 脚本里写的默认值（界面用它预填） */
  defaultValue?: string
}

/** 脚本里的一个步骤摘要 */
export interface AutomationStepInfo {
  action: string
  description: string
}

/** 一条可用脚本 */
export interface AutomationScriptInfo {
  id: string
  name: string
  description: string
  platform: string
  startUrl?: string
  variables: AutomationVariableInfo[]
  /** 步骤总数 */
  steps: number
  /** 步骤摘要（动作 + 描述） */
  stepList: AutomationStepInfo[]
  /** 脚本文件绝对路径 */
  source: string
  /** 来源：local = 用户本地目录；bundled = 内置随包目录 */
  origin: 'local' | 'bundled'
}

/** 脚本清单 + 问题列表 + 两个搜索目录 */
export interface AutomationScriptList {
  scripts: AutomationScriptInfo[]
  /** 校验不过 / 读不了的脚本（不影响其它脚本照常跑） */
  issues: Array<{ file: string; error: string }>
  /** 用户可写目录（往里放 .json 即新增脚本） */
  localDir: string
  /** 内置只读目录（随包发布） */
  bundledDir: string
}

/** 一步的执行结果 */
export interface AutomationStepResultInfo {
  index: number
  action: string
  description?: string
  durationMs: number
  value?: unknown
}

/** 一次脚本运行的完整结果 */
export interface AutomationRunResultInfo {
  scriptId: string
  name: string
  startedAt: string
  durationMs: number
  steps: AutomationStepResultInfo[]
  /** 产物（如 saveMarkdown 存下的文件） */
  outputs: Record<string, unknown>
  contextKeys: string[]
}

/** 界面侧看到的运行结果（失败时只有 ok=false + error） */
export interface AutomationRunOutcome {
  ok: boolean
  error?: string
  durationMs: number
  result?: AutomationRunResultInfo
}

/** C65：脚本草稿校验结果（界面保存前用；错误文案面向普通用户） */
export interface AutomationDraftCheck {
  ok: boolean
  errors: string[]
  warnings: string[]
}

/** C65：脚本原文（编辑器回填用） */
export interface AutomationScriptDraft {
  id: string
  /** 来源：local = 用户本地目录；bundled = 内置随包目录（内置只读，保存会落到本地目录） */
  origin: 'local' | 'bundled'
  /** 脚本文件绝对路径 */
  file: string
  /** 脚本 JSON 原文（对象形态） */
  script: Record<string, unknown>
}

/** C65：保存结果（ok=false 时 errors 里有原因） */
export interface AutomationSaveOutcome {
  ok: boolean
  id?: string
  file?: string
  errors: string[]
}

/** C67：删除本地脚本结果（ok=false 时 errors 里有原因） */
export interface AutomationDeleteOutcome {
  ok: boolean
  /** 被删掉的文件绝对路径 */
  file?: string
  errors: string[]
}

/** C68：删除运行历史结果（ok=false 时 errors 里有原因） */
export interface AutomationRunDeleteOutcome {
  ok: boolean
  /** 删掉的条数（清空时 = 清空前的条数） */
  removed?: number
  /** 删除后剩余条数（清空恒为 0） */
  remaining?: number
  errors: string[]
}

/** C66：一次脚本运行的历史条目（落用户数据目录；长文本已截断） */
export interface AutomationRunHistoryEntry {
  id: string
  scriptId: string
  name: string
  ok: boolean
  error?: string
  /** 本地时间戳 */
  startedAt: string
  /** ISO 时刻（记录落盘时间） */
  finishedAt: string
  durationMs: number
  /** 触发来源：ui = 界面里点运行；agent = agent 经宿主触发 */
  source: string
  variables: Record<string, string>
  steps: AutomationStepResultInfo[]
  outputs: Record<string, unknown>
}

/* ------------------------------ E6a：电商工具箱 · 数据采集面板 ------------------------------ */

/** 采集类型（与 core collector 的 columnsFor / CAPABILITIES 口径一致） */
export type EcommerceCollectKind = 'sycm-keywords' | 'sycm-market-rank' | 'sales-top'

/** 数据来源：页面表格 / 接口 JSON / 自动 */
export type EcommerceCollectSource = 'auto' | 'network' | 'table'

export interface EcommerceCollectorKindInfo {
  kind: EcommerceCollectKind
  label: string
  capability: string
  columns: string[]
}

export interface EcommerceCollectDateInfo {
  label: string
  type: string
}

export interface EcommerceCollectorMeta {
  ok: boolean
  kinds: EcommerceCollectorKindInfo[]
  sources: Array<{ value: string; label: string }>
  dateTypes: EcommerceCollectDateInfo[]
  dateUnchanged: string
  defaultDateType: string
  defaults: {
    source: string
    minIntervalMs: number
    maxIntervalMs: number
    maxPages: number
    stopOnLoginOrVerify: boolean
    keepCollectedOnStop: boolean
  }
  derivedMaxPagesPerWord: number
  complianceNotice: string
}

export interface EcommerceCollectDateRange {
  type: string | null
  unchanged: boolean
  label: string
  start: string | null
  end: string | null
}

export interface EcommerceCollectOptions {
  source: string
  minIntervalMs: number
  maxIntervalMs: number
  maxPages: number
}

export interface EcommerceCollectDiagnostic {
  code: string
  message: string
  reason?: string
  suggestions?: string[]
  page?: number
  evidence?: string[]
  word?: string
}

export interface EcommerceCollectDerivedEntry {
  word: string
  custom: boolean
  maxPages: number
  pagesDone: number
  rowCount: number
  status: string
  stopReason: string | null
}

export interface EcommerceCollectDerivedState {
  maxPagesPerWord: number
  entries: EcommerceCollectDerivedEntry[]
}

export interface EcommerceCollectLastResult {
  ok: boolean
  code: string
  count: number
  filteredOut: number
  matchedBy?: string
  source?: string
  pageState?: string
  at?: string
}

export interface EcommerceCollectJob {
  id: string
  mode: 'single' | 'derived'
  kind: EcommerceCollectKind
  kindLabel: string
  capability: string
  date: EcommerceCollectDateRange
  options: EcommerceCollectOptions
  columns: string[]
  rows: Array<Record<string, unknown>>
  status: 'running' | 'stopped'
  stopReason: string | null
  page: number
  pagesDone: number
  maxPages: number
  nextDelayMs: number | null
  totalFilteredOut: number
  diagnostics: EcommerceCollectDiagnostic[]
  derived: EcommerceCollectDerivedState | null
  lastResult: EcommerceCollectLastResult | null
  createdAt: string
  updatedAt: string
}

export interface EcommerceCollectJobList {
  ok: boolean
  jobs: EcommerceCollectJob[]
  jobsDir: string
}

export interface EcommerceCollectJobOutcome {
  ok: boolean
  code?: string
  message?: string
  errors?: string[]
  job?: EcommerceCollectJob
}

export interface EcommerceCollectPageParsed {
  count: number
  filteredOut: number
  matchedBy?: string
  source?: string
  pageState?: string
}

export interface EcommerceCollectPageOutcome extends EcommerceCollectJobOutcome {
  parsed?: EcommerceCollectPageParsed
}

export interface EcommerceCollectPlanOutcome {
  ok: boolean
  code?: string
  message?: string
  action?: 'continue' | 'stop'
  nextPage?: number | null
  delayMs?: number | null
  reason?: string | null
  job?: EcommerceCollectJob
}

export interface EcommerceCollectDiagnoseOutcome {
  ok: boolean
  code: string
  message: string
  suggestions: string[]
  jobStatus?: string
  stopReason?: string | null
}

export interface EcommerceCollectExportOutcome {
  ok: boolean
  code?: string
  message?: string
  format?: string
  fileName?: string
  filePath?: string
  bytes?: number
}

export interface EcommerceCollectCreateInput {
  kind: EcommerceCollectKind
  source?: EcommerceCollectSource
  dateType?: string
  dateStart?: string
  dateEnd?: string
  unchanged?: boolean
  minIntervalMs?: number
  maxIntervalMs?: number
  maxPages?: number
}

export interface EcommerceCollectDerivedPlanInput {
  words?: string
  customWords?: string
  maxPagesPerWord?: number
}

export interface EcommerceCollectDerivedPlanEntry {
  word: string
  custom: boolean
  maxPages: number
}

export interface EcommerceCollectDerivedPlanOutcome {
  ok: boolean
  code?: string
  message?: string
  errors?: string[]
  maxPagesPerWord?: number
  entries?: EcommerceCollectDerivedPlanEntry[]
  totalPagesUpperBound?: number
}

export interface EcommerceCollectDerivedCreateInput extends EcommerceCollectCreateInput {
  words?: string
  customWords?: string
  maxPagesPerWord?: number
}

export interface EcommerceCollectPageInput {
  payload?: string
  html?: string
  url?: string
  title?: string
  text?: string
  page?: number
  word?: string
}

/* ----- E6b：电商工具箱 · 词根/链接企划面板 ----- */
export interface EcommerceLinkPlanTableInput {
  name?: string
  columns: string[]
  rows: unknown[][]
}
export interface EcommerceLinkPlanCreateInput {
  jobId?: string
  category: string
  keywordsTable?: EcommerceLinkPlanTableInput
  marketTable?: EcommerceLinkPlanTableInput
  sources?: { pageCategory?: string; hotWordCategory?: string; userCategory?: string }
  options?: Record<string, unknown>
}
export interface EcommerceLinkPlanJobOutcome {
  ok: boolean
  job?: Record<string, any>
  code?: string
  message?: string
}
export interface EcommerceLinkPlanListOutcome {
  ok: boolean
  jobsDir: string
  jobs: Array<{ jobId: string; status: string; category: string; updatedAt: string }>
  code?: string
  message?: string
}
export interface EcommerceLinkPlanReadOutcome extends EcommerceLinkPlanJobOutcome {
  jobsDir?: string
}
export interface EcommerceLinkPlanTableOutcome {
  ok: boolean
  sheetName?: string
  columns?: string[]
  rows?: string[][]
  rowCount?: number
  code?: string
  message?: string
}
export interface EcommerceLinkPlanPreviewOutcome {
  ok: boolean
  preview?: Record<string, any>
  code?: string
  message?: string
}
export interface EcommerceLinkPlanCategoryOutcome {
  ok: boolean
  code?: string
  message?: string
  error?: string
  job?: Record<string, any>
  from?: string
  to?: string
  rowsChanged?: number
  slotCount?: number
}
export interface EcommerceLinkPlanPageOutcome {
  ok: boolean
  code?: string
  message?: string
  error?: string
  job?: Record<string, any>
}
export interface EcommerceLinkPlanConfirmKeepOutcome {
  ok: boolean
  code?: string
  message?: string
  error?: string
  rowCount?: number
  job?: Record<string, any>
}
export interface EcommerceLinkPlanExportOutcome {
  ok: boolean
  format?: string
  fileName?: string
  filePath?: string
  bytes?: number
  files?: Array<{ fileName: string; filePath: string; bytes: number }>
  code?: string
  message?: string
}
export interface EcommerceLinkPlanRunOutcome {
  ok: boolean
  outcome?: string
  job?: Record<string, any>
  code?: string
  message?: string
}
export interface EcommerceLinkPlanMeta {
  columns: string[]
  demandTypes: string[]
  limits: Record<string, number>
  statuses: string[]
  prompts: string[]
  fixture: boolean
  jobsDir: string
}
/** E6c：图像/详情工作台（主进程 creative-runner + creative-panel） */
export interface EcommerceCreativeOutcome {
  ok: boolean
  code?: string
  message?: string
  job?: Record<string, any>
  plan?: Record<string, any>
  ticket?: Record<string, any>
  record?: Record<string, any>
  result?: Record<string, any>
  quality?: Record<string, any>
  preview?: Record<string, any>
  ocr?: Record<string, any>
  jobs?: Record<string, any>
  events?: Array<Record<string, any>>
  archives?: Array<Record<string, any>>
  modelCalls?: number
  jobsDir?: string
  archivesDir?: string
  fixture?: boolean
}
export interface EcommerceCreativeMeta {
  prompts: string[]
  fixture: boolean
  jobsDir: string
  archivesDir: string
  limits: { shortPlans: number; detailMinScreens: number; detailMaxScreens: number }
}

/** E6d：视频工坊 + 知识库（主进程 video-knowledge-panel） */
export interface EcommerceVideoKbOutcome {
  ok: boolean
  code?: string
  message?: string
  meta?: EcommerceVideoKbMeta
  result?: unknown
  task?: Record<string, any>
  tasks?: Record<string, any>[]
  draft?: Record<string, any>
  kb?: Record<string, any>
  assets?: Record<string, any>[]
  archives?: Record<string, any>[]
  validation?: Record<string, any>
  violations?: { code: string; detail: string }[]
  hits?: { code: string; label: string }[]
  imported?: { file: string; format: string; scope?: string; text: string }[]
  errors?: { file: string; code: string; message: string }[]
  injection?: Record<string, any>
  provider?: Record<string, any>
  obsidian?: { enabled: boolean; url: string }
  valid?: boolean
}
export interface EcommerceVideoKbMeta {
  fixture: boolean
  modes: {
    id: string
    label: string
    imageMin: number
    imageMax: number
    videoMin: number
    videoMax: number
    audioMax: number
    referenceFrameMin?: number
    referenceFrameMax?: number
    requiresAnalysis: boolean
    requiresConfirmation: boolean
  }[]
  audioModes: { id: string; label: string }[]
  assetRoles: string[]
  creativeRoutes: { id: string; label: string; description: string; supportedModes: string[] }[]
  styleProfiles: { id: string; label: string; description: string }[]
  resolutions: string[]
  ratios: string[]
  models: { key: string; providerModel: string }[]
  taskStates: string[]
  terminalStates: string[]
  transitions: Record<string, string[]>
  banned: { code: string; label: string }[]
  kbFields: { key: string; label: string }[]
  kbScopes: { id: string; label: string }[]
  kbScopeFields: Record<string, string[]>
  kbLimits: { maxSourceFiles: number; maxSourceChars: number }
  obsidianUrl: string
  sourceNotice: string
  dirs: { jobsDir: string; knowledgeDir: string; assetsDir: string; archivesDir: string }
}

/** E6e：搜推发布/清理面板 + 支持诊断（主进程 searchpush-panel；离线面板，不触达真站） */
export interface EcommerceSearchPushOutcome {
  ok: boolean
  code?: string
  message?: string
  meta?: EcommerceSearchPushMeta
  state?: EcommerceSearchPushState
  batch?: EcommerceSearchPushBatch
  plan?: { batchId: string; lines: string[] }
  prune?: EcommerceSearchPushPrune
  readback?: { state: 'still-present' | 'gone'; action: 'retain' | 'removed'; note: string }
  brief?: Record<string, any>
  text?: string
  file?: string
  count?: number
  /** E7：签发成功的写操作票据（单次使用） */
  ticket?: { id: string; op: string; shop: string; issuedAt: number; expiresAt: number }
}

/** E9：电商经营报告工作台（纯本地计算；不联网、不调模型、不触达真站） */
export interface EcommerceReportsType {
  id: string
  label: string
  description: string
  roles: string[]
}
export interface EcommerceReportsRole {
  id: string
  label: string
}
export interface EcommerceReportsField {
  key: string
  label: string
  aliases: string[]
}
export interface EcommerceReportsDirs {
  reportsDir: string
  exportsDir: string
}
export interface EcommerceReportsMeta {
  schema: string
  types: EcommerceReportsType[]
  roles: EcommerceReportsRole[]
  fields: EcommerceReportsField[]
  insufficientText: string
  notice: string
  dirs: EcommerceReportsDirs
}
export interface EcommerceReportsTable {
  fileName: string
  filePath: string
  columns: string[]
  rows: string[][]
  rowCount: number
  sha256: string
  sheetName?: string
  truncated?: boolean
}
export interface EcommerceReportsChanged {
  role: string
  name: string
  path: string
  reason: 'missing' | 'changed'
  expected?: string
  actual?: string
}
export interface EcommerceReportDatasetMetric {
  name: string
  label: string
  value: number | null
  display: string
  unit: string
  formula: string
  sourceRows: number[]
  missing: boolean
  insufficient: string[]
}
export interface EcommerceReportMetric extends EcommerceReportDatasetMetric {
  key: string
  role: string
  roleLabel: string
  datasetId: string
}
export interface EcommerceReportDiagnosis {
  code: string
  level: 'high' | 'warn' | 'info'
  levelLabel: string
  title: string
  detail: string
  action: string
  metric: string | null
  sourceRows: number[]
}
export interface EcommerceReportAction {
  code: string
  priority: string
  title: string
  text: string
  basedOn: string[]
  sourceRows: number[]
}
export interface EcommerceReportTrendPoint {
  date: string
  role: string
  roleLabel: string
  uv?: number | null
  gmv?: number | null
  orders?: number | null
}
export interface EcommerceReportDataset {
  id: string
  role: string
  roleLabel: string
  name: string
  columns: string[]
  rowCount: number
  mapping: Record<string, string | null>
  unmapped: string[]
  missingFields: string[]
  metrics: EcommerceReportDatasetMetric[]
  sha256: string
}
export interface EcommerceReport {
  schema: string
  reportId: string
  type: string
  typeLabel: string
  typeDescription: string
  title: string
  notes: string
  createdAt: string
  updatedAt: string
  period: { start: string; end: string } | null
  datasets: EcommerceReportDataset[]
  metrics: EcommerceReportMetric[]
  trend: EcommerceReportTrendPoint[]
  diagnoses: EcommerceReportDiagnosis[]
  actions: EcommerceReportAction[]
  quality: {
    insufficientCount: number
    insufficientFields: string[]
    datasetMissingFields: { role: string; roleLabel: string; name: string; missingFields: string[] }[]
    rowTraceable: boolean
    notice: string
  }
  fingerprint: string
}
export interface EcommerceReportSummary {
  reportId: string
  type: string
  typeLabel: string
  title: string
  createdAt: string
  updatedAt: string
  period: { start: string; end: string } | null
  datasetCount: number
  metricCount: number
  insufficientCount: number
  stale: boolean
  changed: EcommerceReportsChanged[]
}
export interface EcommerceReportsExport {
  format: string
  fileName: string
  filePath: string
  bytes: number
}
export interface EcommerceReportsOutcome {
  ok: boolean
  code?: string
  message?: string
  meta?: EcommerceReportsMeta
  reports?: EcommerceReportSummary[]
  report?: EcommerceReport
  stale?: boolean
  changed?: EcommerceReportsChanged[]
  reportId?: string
  fingerprint?: string
  table?: EcommerceReportsTable
  mapping?: Record<string, string | null>
  unmapped?: string[]
  matchedCount?: number
  missingFields?: string[]
  exported?: EcommerceReportsExport
  reportsDir?: string
  exportsDir?: string
}
export interface EcommerceWorkflowMeta {
  stages: Array<{ id: string; label: string }>
  statuses: Array<{ id: string; label: string }>
  gates: Array<{ id: string; label: string }>
  workflowsDir: string
}
export interface EcommerceWorkflowSummary {
  id: string
  name: string
  status: string
  statusLabel: string
  currentStage: string
  currentStageLabel: string
  collectJobId: string
  category: string
  keywordsCount: number
  planJobId: string
  planStatus: string
  queueBatchId: string
  queueShop: string
  createdAt: number
  updatedAt: number
  eventCount: number
}
export interface EcommerceWorkflowOutcome {
  ok: boolean
  code?: string
  message?: string
  meta?: EcommerceWorkflowMeta
  workflows?: EcommerceWorkflowSummary[]
  workflowsDir?: string
  workflow?: Record<string, any>
  events?: Array<Record<string, any>>
  allowed?: string[]
  pendingGate?: Record<string, any> | null
  verify?: Record<string, any>
  stopped?: string
}
export interface EcommerceSearchPushState {
  shop: string
  shops: string[]
  batches: EcommerceSearchPushBatch[]
  reviews: EcommerceSearchPushReview[]
  oldGroups: EcommerceSearchPushOldGroup[]
  prune: EcommerceSearchPushPrune
  logs: { ts: number; action: string; code: string; brief: string }[]
  logCount: number
}
export interface EcommerceSearchPushBatch {
  id: string
  mode: 'all' | 'specified'
  ids: string[]
  images: number
  maxPerItem: number
  maxPosts: number | null
  budget: number | null
  status: 'running' | 'paused' | 'archived'
  progress: { done: number; total: number }
  createdAt: number
  updatedAt: number
}
export interface EcommerceSearchPushReview {
  id: string
  item: string | null
  kinds: string[]
  source: string
  reason: string
  detail: Record<string, any> | null
  addedAt: number
  status: 'open' | 'confirmed'
  readback: any
  confirmedAt: number | null
  disposition: 'retrying' | 'abandoned' | null
}
export interface EcommerceSearchPushOldGroup {
  id: string
  item: string
  label: string
  status: 'pending' | 'parked' | 'kept'
}
export interface EcommerceSearchPushPrune {
  status: 'idle' | 'scanned' | 'await_verify' | 'confirmed' | 'await_readback' | 'cleared'
  scan: null | {
    scanId: string
    status: 'scanned' | 'confirmed' | 'await_verify'
    ageDays: number
    at: number
    expiresAt: number
    total: number
    unread: number
    list: { item: string; cid: string; title: string; label: string; support: string; ageDays: number; reason: string }[]
    counts: { featured: number; nonFeatured: number; unsure: number; aged: number; toDelete: number }
    verifyBlocked: boolean
  }
  pending: null | { pendingId: string; scanId: string; item: string; cid: string; title: string; at: number; status: 'await_readback' }
  history: { pendingId: string; cid: string; item: string; stillThere: boolean; state: 'still-present' | 'gone'; at: number }[]
}
export interface EcommerceSearchPushMeta {
  version: string
  offline: boolean
  banner: string
  batchModes: { id: 'all' | 'specified'; label: string }[]
  limits: {
    imagesMin: number
    imagesMax: number
    maxPerItemMax: number
    maxPostsMax: number
    budgetMax: number
    ageMinDays: number
    ageMaxDays: number
    logDays: number
    logMax: number
    previewTtlMs: number
    folderListMax: number
  }
  batchStatuses: string[]
  pruneStatuses: string[]
  reviewModes: { id: 'original' | 'giveUp'; label: string }[]
  oldGroupActions: { id: 'park' | 'keep'; label: string }[]
  browsers: string[]
  screenshotNote: string
  sourceNotice: string
  dirs: { stateFile: string; exportDir: string }
}

export interface EcclawApi {
  gateway: {
    status(): Promise<GatewayStatus>
    start(): Promise<GatewayStatus>
    stop(): Promise<GatewayStatus>
    restart(): Promise<GatewayStatus>
  }
  providers: {
    list(): Promise<ModelProvider[]>
    save(provider: ModelProvider & { apiKey?: string }): Promise<ModelProvider[]>
    remove(id: string): Promise<ModelProvider[]>
    test(provider: ModelProvider & { apiKey?: string }): Promise<ProviderTestResult>
    /** 把某 Provider 的某模型设为内核默认（agents.defaults.model.primary） */
    setDefaultModel(providerId: string, modelId: string): Promise<ModelProvider[]>
    /** 读内核默认模型（agents.defaults.model.primary），无则 null */
    defaultModel(): Promise<DefaultModelInfo | null>
  }
  packages: {
    list(): Promise<PlatformPackageInfo[]>
    reload(): Promise<PlatformPackageInfo[]>
    /** 列出全部可选包（含未启用），供界面勾选与能力目录呈现 */
    optionalList(): Promise<OptionalPackageInfo[]>
    /** 勾选 / 停用单个可选包，返回刷新后的全量列表；未知 packageId 直接拒绝 */
    optionalSetEnabled(packageId: string, enabled: boolean): Promise<OptionalPackageInfo[]>
    /** 探测各包 runtime.cjs 的能力目录 */
    capabilities(): Promise<PlatformPackageCapabilities[]>
    /** 把能力目录写成 openclaw 托管技能 <stateDir>/skills/<packageId>/SKILL.md */
    syncSkills(): Promise<PlatformPackageSkillSyncResult[]>
    /** 拉取远程包仓库清单 */
    repoIndex(baseUrl: string): Promise<RemoteRepoIndex>
    /**
     * 本机灰度身份 + 分桶自检（只读、零网络）。
     * 不传灰度 ID 只回本机标识与分桶区间；传入则顺带算一次本机分桶与命中判定。
     */
    rolloutInfo(rolloutId?: string, percent?: number): Promise<RolloutLocalInfo>
    /**
     * 从远程仓库安装一个包（下载 → 安全解包 → 校验 → 写 current.json 指针）。
     * version 只用于选条目；灰度未放行时仍会拒绝，除非显式 bypassRollout（默认 false）。
     */
    repoInstall(
      baseUrl: string,
      packageId: string,
      version?: string,
      opts?: { bypassRollout?: boolean }
    ): Promise<RemotePackageInstallResult>
    /** 跑一条包内数据查询（包内 buildExpression → 宿主在页面里求值） */
    runDataQuery(
      packageId: string,
      queryId: string,
      argsJson: string,
      url?: string
    ): Promise<HostCommandResult>
    /** 跑一条包内页面动作（page.actions[capability]） */
    runAction(
      packageId: string,
      capability: string,
      payloadJson: string,
      url?: string
    ): Promise<HostCommandResult>
    /** 跑一次包内页面提取（page.extract(context)，只读读 DOM；pageId 留空则按 match 自动匹配） */
    runExtract(packageId: string, pageId?: string, url?: string): Promise<HostCommandResult>
    /** 跑一次包内页面观察（observations → 宿主捕获网络事件 → page.observe(context)） */
    runObserve(packageId: string, pageId?: string, url?: string): Promise<HostCommandResult>
  }
  /** 自动化脚本（C62 引擎 · C64 界面） */
  automation: {
    /** 列出可用脚本（含问题列表与两个搜索目录） */
    list(): Promise<AutomationScriptList>
    /** 跑一条脚本（变量由界面填好） */
    run(scriptId: string, variables: Record<string, string>): Promise<AutomationRunOutcome>
    /** 在系统文件管理器里打开本地脚本目录（用户往里放脚本） */
    revealLocalDir(): Promise<boolean>
    /** C65：校验脚本草稿（只读；不落盘） */
    validate(draft: unknown): Promise<AutomationDraftCheck>
    /** C65：读脚本原文（编辑器回填；内置脚本 origin='bundled'） */
    read(scriptId: string): Promise<AutomationScriptDraft>
    /** C65：把草稿保存到本地脚本目录（targetFile = 编辑时写回原文件） */
    save(draft: unknown, targetFile?: string): Promise<AutomationSaveOutcome>
    /** C66：读最近的运行历史（最新在前；传 scriptId 只看该脚本） */
    runs(scriptId?: string): Promise<AutomationRunHistoryEntry[]>
    /** C68：删除运行历史里的一条记录（只动本机运行记录，不动脚本与产物文件） */
    deleteRun(id: string): Promise<AutomationRunDeleteOutcome>
    /** C68：清空全部运行历史（所有脚本的本机运行记录） */
    clearRuns(): Promise<AutomationRunDeleteOutcome>
    /** C67：删除本地脚本目录里的脚本文件（只认本地 .json；内置脚本拒绝） */
    delete(file: string): Promise<AutomationDeleteOutcome>
  }
  /** E6a：电商工具箱采集（主进程 runner；任务持久化在 ecommerce/collect-jobs） */
  ecommerce: {
    collectorMeta(): Promise<EcommerceCollectorMeta>
    collectorList(): Promise<EcommerceCollectJobList>
    collectorRead(jobId: string): Promise<EcommerceCollectJobOutcome>
    collectorCreate(input: EcommerceCollectCreateInput): Promise<EcommerceCollectJobOutcome>
    collectorSubmitPage(jobId: string, input: EcommerceCollectPageInput): Promise<EcommerceCollectPageOutcome>
    collectorPlanNext(jobId: string): Promise<EcommerceCollectPlanOutcome>
    collectorRun(jobId: string, url?: string, word?: string): Promise<EcommerceCollectPageOutcome>
    collectorStop(jobId: string, reason?: string): Promise<EcommerceCollectJobOutcome>
    collectorClear(jobId: string): Promise<EcommerceCollectJobOutcome>
    collectorDiagnose(jobId: string): Promise<EcommerceCollectDiagnoseOutcome>
    collectorExport(jobId: string, format?: string): Promise<EcommerceCollectExportOutcome>
    collectorDerivedPlan(input: EcommerceCollectDerivedPlanInput): Promise<EcommerceCollectDerivedPlanOutcome>
    collectorDerivedCreate(input: EcommerceCollectDerivedCreateInput): Promise<EcommerceCollectJobOutcome>
    /** E6b：词根/链接企划面板（主进程 link-plan-runner；任务持久化在 ecommerce/jobs） */
    linkPlanMeta(): Promise<EcommerceLinkPlanMeta>
    linkPlanList(): Promise<EcommerceLinkPlanListOutcome>
    linkPlanRead(jobId: string): Promise<EcommerceLinkPlanReadOutcome>
    linkPlanReadTable(input: { path?: string }): Promise<EcommerceLinkPlanTableOutcome>
    linkPlanCreate(input: EcommerceLinkPlanCreateInput): Promise<EcommerceLinkPlanJobOutcome>
    linkPlanEstimate(jobId: string): Promise<EcommerceLinkPlanJobOutcome>
    linkPlanConfirm(jobId: string, confirmation: Record<string, unknown>): Promise<EcommerceLinkPlanJobOutcome>
    linkPlanStart(jobId: string): Promise<EcommerceLinkPlanJobOutcome>
    linkPlanRun(jobId: string): Promise<EcommerceLinkPlanRunOutcome>
    linkPlanPause(jobId: string): Promise<EcommerceLinkPlanJobOutcome>
    linkPlanResume(jobId: string): Promise<EcommerceLinkPlanJobOutcome>
    linkPlanTerminate(jobId: string, reason?: string): Promise<EcommerceLinkPlanJobOutcome>
    linkPlanPreview(jobId: string, page?: number): Promise<EcommerceLinkPlanPreviewOutcome>
    linkPlanCorrectCategory(jobId: string, category: string): Promise<EcommerceLinkPlanCategoryOutcome>
    linkPlanPageAction(jobId: string, action: string, pageId: string): Promise<EcommerceLinkPlanPageOutcome>
    linkPlanConfirmKeep(jobId: string): Promise<EcommerceLinkPlanConfirmKeepOutcome>
    linkPlanExport(jobId: string, format?: string): Promise<EcommerceLinkPlanExportOutcome>
    /** E6c：图像/详情工作台（主进程 creative-panel；任务持久化在 ecommerce/jobs） */
    creativeMeta(): Promise<EcommerceCreativeMeta>
    creativeListJobs(): Promise<EcommerceCreativeOutcome>
    creativeCreateVisual(input: Record<string, any>): Promise<EcommerceCreativeOutcome>
    creativeShortlist(jobId: string): Promise<EcommerceCreativeOutcome>
    creativeSelectPlan(jobId: string, planId: string): Promise<EcommerceCreativeOutcome>
    creativePlanShots(jobId: string, count: number): Promise<EcommerceCreativeOutcome>
    creativeRunVisual(jobId: string): Promise<EcommerceCreativeOutcome>
    creativePauseVisual(jobId: string): Promise<EcommerceCreativeOutcome>
    creativeResumeVisual(jobId: string): Promise<EcommerceCreativeOutcome>
    creativeCreateDetail(input: Record<string, any>): Promise<EcommerceCreativeOutcome>
    creativeEditDetail(planId: string, action: string, payload: Record<string, any>): Promise<EcommerceCreativeOutcome>
    creativeRunDetail(planId: string): Promise<EcommerceCreativeOutcome>
    creativePauseDetail(planId: string): Promise<EcommerceCreativeOutcome>
    creativeResumeDetail(planId: string): Promise<EcommerceCreativeOutcome>
    creativeLongPreview(planId: string): Promise<EcommerceCreativeOutcome>
    creativeFactDraft(input: Record<string, any>): Promise<EcommerceCreativeOutcome>
    creativeFactIdentify(draftId: string, input?: Record<string, any>): Promise<EcommerceCreativeOutcome>
    creativeFactRequestApproval(draftId: string): Promise<EcommerceCreativeOutcome>
    creativeFactApprove(draftId: string, payload: Record<string, any>): Promise<EcommerceCreativeOutcome>
    creativeFactReject(draftId: string, payload: Record<string, any>): Promise<EcommerceCreativeOutcome>
    creativeFactReplay(): Promise<EcommerceCreativeOutcome>
    creativeQualityCheck(text: string): Promise<EcommerceCreativeOutcome>
    creativeListArchives(): Promise<EcommerceCreativeOutcome>
    creativeOcrReference(input: { path?: string }): Promise<EcommerceCreativeOutcome>
    /** E6d：视频工坊 + 知识库（主进程 video-knowledge-panel；视频任务与知识库持久化在 ecommerce/{jobs,knowledge}） */
    videokbMeta(): Promise<EcommerceVideoKbOutcome>
    videokbValidateParams(params: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbCreateTask(input: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbListTasks(): Promise<EcommerceVideoKbOutcome>
    videokbReadTask(taskId: string): Promise<EcommerceVideoKbOutcome>
    videokbTransitionTask(taskId: string, to: string): Promise<EcommerceVideoKbOutcome>
    videokbGenerateStoryboard(taskId: string): Promise<EcommerceVideoKbOutcome>
    videokbValidateStoryboard(taskId: string, storyboard: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbSaveStoryboard(taskId: string, storyboard: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbScanCompliance(text: string): Promise<EcommerceVideoKbOutcome>
    videokbListAssets(): Promise<EcommerceVideoKbOutcome>
    videokbAddAsset(input: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbRemoveAsset(assetId: string): Promise<EcommerceVideoKbOutcome>
    videokbProviderStatus(): Promise<EcommerceVideoKbOutcome>
    videokbKbDraft(answers: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbKbValidate(kb: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbKbImportSources(input: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbKbLoad(): Promise<EcommerceVideoKbOutcome>
    videokbKbSave(kb: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbKbInject(input: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbKbSetScopes(input: Record<string, any>): Promise<EcommerceVideoKbOutcome>
    videokbObsidianCheck(url?: string): Promise<EcommerceVideoKbOutcome>
    videokbListArchives(): Promise<EcommerceVideoKbOutcome>
    /** E6e：搜推发布/清理面板 + 支持诊断（离线面板，只登记本地状态与日志） */
    searchpushMeta(): Promise<EcommerceSearchPushOutcome>
    searchpushLoad(): Promise<EcommerceSearchPushOutcome>
    searchpushSwitchShop(shopRef: string): Promise<EcommerceSearchPushOutcome>
    searchpushSaveBatch(input: Record<string, any>): Promise<EcommerceSearchPushOutcome>
    searchpushBatchPlan(batchId: string): Promise<EcommerceSearchPushOutcome>
    searchpushBatchControl(batchId: string, action: string): Promise<EcommerceSearchPushOutcome>
    searchpushRemoveBatch(batchId: string): Promise<EcommerceSearchPushOutcome>
    searchpushResolveReview(input: Record<string, any>): Promise<EcommerceSearchPushOutcome>
    searchpushOldGroupAction(input: Record<string, any>): Promise<EcommerceSearchPushOutcome>
    searchpushPruneScan(input: Record<string, any>): Promise<EcommerceSearchPushOutcome>
    searchpushPruneConfirm(input: Record<string, any>): Promise<EcommerceSearchPushOutcome>
    searchpushPruneDelete(input: Record<string, any>): Promise<EcommerceSearchPushOutcome>
    searchpushPruneReadback(input: Record<string, any>): Promise<EcommerceSearchPushOutcome>
    searchpushDiagnose(input: Record<string, any>): Promise<EcommerceSearchPushOutcome>
    searchpushExportLogs(): Promise<EcommerceSearchPushOutcome>
    searchpushClearHistory(): Promise<EcommerceSearchPushOutcome>
    /** E7：签发一张搜推写操作票据（本地、单次使用） */
    searchpushIssueTicket(input: Record<string, any>): Promise<EcommerceSearchPushOutcome>
    /** E9：经营报告工作台（纯本地计算，读用户本机导出文件；不联网、不调模型） */
    reportsMeta(): Promise<EcommerceReportsOutcome>
    reportsList(): Promise<EcommerceReportsOutcome>
    reportsRead(reportId: string): Promise<EcommerceReportsOutcome>
    reportsReadTable(input: Record<string, any>): Promise<EcommerceReportsOutcome>
    reportsPreviewMapping(input: Record<string, any>): Promise<EcommerceReportsOutcome>
    reportsGenerate(input: Record<string, any>): Promise<EcommerceReportsOutcome>
    reportsRemap(reportId: string, input: Record<string, any>): Promise<EcommerceReportsOutcome>
    reportsCheck(reportId: string): Promise<EcommerceReportsOutcome>
    reportsExport(reportId: string, format?: string): Promise<EcommerceReportsOutcome>
    /* ----- E10：电商联动工作流（采集 → 链接企划 → 发布队列，三道人工确认门） ----- */
    workflowMeta(): Promise<EcommerceWorkflowOutcome>
    workflowList(): Promise<EcommerceWorkflowOutcome>
    workflowRead(id: string): Promise<EcommerceWorkflowOutcome>
    workflowReplay(id: string): Promise<EcommerceWorkflowOutcome>
    workflowCreate(input: Record<string, any>): Promise<EcommerceWorkflowOutcome>
    workflowRun(id: string): Promise<EcommerceWorkflowOutcome>
    workflowAdvance(id: string): Promise<EcommerceWorkflowOutcome>
    workflowPause(id: string): Promise<EcommerceWorkflowOutcome>
    workflowResume(id: string): Promise<EcommerceWorkflowOutcome>
    workflowTerminate(id: string, reason?: string): Promise<EcommerceWorkflowOutcome>
    workflowConfirm(id: string, kind: string, confirmation: Record<string, any>): Promise<EcommerceWorkflowOutcome>
  }
  /** 内嵌浏览器宿主 */
  host: {
    /** 打开一个页面 */
    open(url: string): Promise<HostPageInfo>
    /** 打开页面并读 DOM 概览（只读动作） */
    readDom(url: string): Promise<DomSnapshot>
    /**
     * 摆放宿主页面（可见内嵌浏览器）；传 null 隐藏。
     * `target` = 目标窗口键（缺省 = 主窗口，保持旧调用兼容）；
     * 分离窗必须传自己的键，否则两个窗口会互相覆写摆放位置（裁定 6）。
     */
    setViewport(bounds: HostViewportBounds | null, target?: string): Promise<void>
    /** 宿主当前状态（页面信息 + 摆放位置） */
    status(): Promise<HostStatus>
    /* ----- 标签页（第九十五阶段：工作台）----- */
    /** 全部标签页（按打开顺序稳定排列；活动页由 active 字段标记，第一百一十阶段） */
    tabs(): Promise<HostTabInfo[]>
    /** 新开一个标签页并激活（typed=地址栏键入提交，第一百零八阶段历史强信号） */
    openTab(url: string, opts?: { typed?: boolean }): Promise<HostTabInfo[]>
    /* ----- 账号（第九十六阶段：多账号同时保活）----- */
    /** 账号清单（含登录态判定） */
    accounts(): Promise<HostAccount[]>
    /** 在指定账号的登录态分区里新开标签页（多账号同时在线的关键动作） */
    openAccountTab(profileId: string, url: string): Promise<HostTabInfo[]>
    /** 提取当前活动页正文（给 Agents 对话用） */
    extractContent(): Promise<HostContentExtract>
    /** 第九十八阶段：把当前活动页正文存成 .md 落文件库（达笔式 saveMarkdown） */
    saveMarkdown(): Promise<HostSavedMarkdown>
    /** 关掉一个标签页 */
    closeTab(tabId: number): Promise<HostTabInfo[]>
    /** 刷新指定标签页（第一百二十阶段：右键菜单「重新加载」作用于被右击的那个页） */
    reloadTab(tabId: number): Promise<HostTabInfo[]>
    /** 固定 / 取消固定标签页（第一百二十阶段 · 对齐达笔 setPinned） */
    setTabPinned(tabId: number, pinned: boolean): Promise<HostTabInfo[]>
    /** 静音 / 取消静音标签页（第一百二十阶段 · 对齐达笔 setMuted） */
    setTabMuted(tabId: number, muted: boolean): Promise<HostTabInfo[]>
    /** 切换活动标签页 */
    switchTab(tabId: number): Promise<HostTabInfo[]>
    /** 第一百四十八阶段：标签拖拽排序（对齐达笔 gs()/sT()/Us()） */
    reorderTabs(order: number[]): Promise<HostTabInfo[]>
    /** 在活动页里导航（typed=用户在地址栏键入提交，计入历史强信号） */
    navigate(url: string, typed?: boolean): Promise<HostTabInfo[]>
    /** 第一百零八阶段：地址栏联想 · 查历史（书签候选由渲染侧合并） */
    historySuggest(query: string, limit?: number): Promise<HostHistorySuggestion[]>
    /**
     * 第一百二十一阶段：历史记录列表（对齐达笔 history:query）。
     * 按最近访问时间倒序；query 非空时按地址 / 标题包含过滤。
     */
    historyList(query?: string): Promise<HostHistoryListItem[]>
    /**
     * 第一百二十一阶段：删除指定地址的历史条目（对齐达笔 history:remove 的 URL 级删除）。
     * 返回实际删掉的条数。
     */
    historyRemove(urls: string[]): Promise<number>
    /**
     * 第一百二十二阶段：下载记录列表（对齐达笔 browser-downloads 页）。
     * 按 startedAt 倒序；query 非空时按 文件名 / 地址 / 来源域名 包含过滤。
     */
    downloadsList(query?: string): Promise<HostDownloadItem[]>
    /**
     * 第一百二十二阶段：删除下载记录（**不删文件**，达笔「从下载内容中移除」同款语义）。
     * 返回实际删掉的条数。
     */
    downloadsRemove(ids: number[]): Promise<number>
    /** 第一百二十二阶段：用系统默认程序打开已下载文件；未知 id → false */
    downloadsOpen(id: number): Promise<boolean>
    /** 第一百二十二阶段：在文件夹中显示（shell.showItemInFolder）；未知 id → false */
    downloadsReveal(id: number): Promise<boolean>
    /** 第一百二十二阶段：订阅下载事件（will-download / updated 节流 / done 推送） */
    onDownloadUpdate(cb: (ev: HostDownloadEvent) => void): () => void
    /**
     * 第一百一十八阶段：删除浏览数据（对齐达笔 clear-data）。
     * 勾选项：缓存的图片和文件 / Cookie 及其他网站数据 / 浏览记录；
     * 浏览记录按 timeRange 过滤，Cookie 可限「当前网站」。
     */
    clearData(req: ClearDataRequest): Promise<ClearDataResult>
    /**
     * 第一百一十九阶段：删除浏览数据 · 偏好（对齐达笔 browser-clear-data-prefs.json）。
     * 返回上次清理用的勾选状态 / 时间范围 / Cookie 范围；文件缺失或坏了 → 缺省。
     */
    clearDataPrefs(): Promise<ClearDataPrefs>
    /* ----- 页内查找（第一百一十二阶段 · 对齐达笔 findNext/findPrev）----- */
    /**
     * 在活动页里查找文本。
     * `restart=true` = 另起一次会话（从头找）；否则续查（前进/后退一个命中）。
     * `forward=false` = 往回找。
     */
    findInPage(text: string, opts?: { forward?: boolean; restart?: boolean }): Promise<boolean>
    /** 停止查找并清除页面里的高亮 */
    stopFindInPage(): Promise<boolean>
    /** 订阅查找结果（主进程 `found-in-page` 转发） */
    onFindResult(cb: (result: HostFindResult) => void): () => void
    /** 订阅查找命令（页面内按 Ctrl+F / Ctrl+G 时主进程转发） */
    onFindCommand(cb: (command: HostFindCommand) => void): () => void
    /** 后退 */
    goBack(): Promise<HostTabInfo[]>
    /** 前进 */
    goForward(): Promise<HostTabInfo[]>
    /** 刷新活动页 */
    reload(): Promise<HostTabInfo[]>
    /** 停止加载活动页 */
    stop(): Promise<HostTabInfo[]>
    /** 订阅标签页变化（标题 / 导航 / 加载状态，主进程推送） */
    onTabUpdate(cb: (tabs: HostTabInfo[]) => void): () => void
    /** 宿主桥（loopback HTTP）是否就绪 */
    bridgeStatus(): Promise<{ ready: boolean; port?: number; pid?: number; startedAt?: string }>
    /** 当前写操作护栏策略 */
    writeGuardMode(): Promise<WriteGuardMode>
    /** 设置写操作护栏策略 */
    setWriteGuardMode(mode: WriteGuardMode): Promise<WriteGuardMode>
    /** 待确认的写操作票据（agent 触发） */
    pendingApprovals(): Promise<WriteApproval[]>
    /** 查一张写操作票据的状态与结果（agent 轮询用） */
    approvalStatus(id: string): Promise<WriteApproval | null>
    /** 回应一次写操作确认（scope 决定顺带记住多少信任：once/session/persistent/persistent-scroll；legacyTrust=旧格式字符串落盘，仅「允许并信任本页面」按钮用） */
    respondApproval(id: string, approved: boolean, scope?: ApprovalScope, legacyTrust?: boolean): Promise<boolean>
    /** 当前白名单条目（含仅本次会话有效的） */
    guardAllowlist(): Promise<AllowRule[]>
    /** 当前信任规则分组（本次会话 / 永久） */
    guardRuleGroups(): Promise<GuardRuleGroups>
    /** 清空「本次会话」的信任规则（不影响永久规则），返回清掉几条 */
    clearSessionGuardRules(): Promise<number>
    /** 删掉一条白名单条目 */
    removeGuardAllow(rule: AllowRule): Promise<AllowRule[]>
    /** 按「站点 + 可选路径」移除信任规则（不给 path = 清掉该站点全部），返回移除条数 */
    removeGuardRules(
      host: string,
      path?: string,
      scope?: 'session' | 'persistent' | 'all'
    ): Promise<number>
    /** 订阅写操作确认请求（主进程推送） */
    onWriteApproval(cb: (request: WriteApprovalRequest) => void): () => void
    /** 订阅写操作票据的状态变化（批准 / 执行完 / 失败 / 超时） */
    onWriteApprovalUpdate(cb: (approval: WriteApproval) => void): () => void
    /** 订阅宿主增量事件（poll 持续刷新产出） */
    onHostEvent(cb: (event: HostEvent) => void): () => void
    /** 增量拉取宿主事件（sinceSeq 之后的事件） */
    hostEvents(sinceSeq?: number): Promise<HostEvent[]>
    /** 长轮询等下一个宿主事件（超时返回 null，不是错误） */
    nextHostEvent(sinceSeq?: number, timeoutMs?: number): Promise<HostEvent | null>
    /** 启动一个持续观察（poll 订阅） */
    startWatch(packageId: string, pageId?: string): Promise<HostWatch[]>
    /** 停掉一个持续观察 */
    stopWatch(watchId: string): Promise<HostWatch[]>
    /** 当前持续观察列表 */
    listWatches(): Promise<HostWatch[]>
    /** 回放历史宿主事件（落盘后进程重启也能取回） */
    replayHostEvents(filter?: HostEventFilter & { limit?: number }): Promise<HostEvent[]>
    /** 事件汇总（按平台包 / 类型 / 天聚合 + 时间序列趋势） */
    eventSummary(
      filter?: HostEventFilter,
      options?: { bucket?: HostEventTrendBucket }
    ): Promise<HostEventSummary>
    /** 导出已落盘的事件到文件（jsonl / csv） */
    exportHostEvents(
      filter?: HostEventFilter,
      options?: HostEventExportOptions
    ): Promise<HostEventExportResult>
    /** 列出导出物（程序不自动删，由用户自己清理） */
    listEventExports(): Promise<HostEventExportFile[]>
    /** 删除一个导出物（精确文件名；禁通配符 / 批量），返回是否删掉了 */
    removeEventExport(name: string): Promise<boolean>
    /** 在系统文件管理器里定位一个文件（导出后把文件交给用户） */
    showInFolder(file: string): Promise<boolean>
    /** 事件落盘日志概况（目录 / 覆盖天数 / 总条数 / 保留策略） */
    hostEventLogInfo(): Promise<HostEventLogInfo>
    /** 列出店铺登录态 profile + 当前激活项 */
    listProfiles(): Promise<HostProfileState>
    /** 新建一个店铺 profile（= 一个新的空 partition） */
    createProfile(name: string): Promise<HostProfileState>
    /** 切换当前店铺 profile（会重建宿主页面，登录态按 partition 隔离） */
    useProfile(id: string): Promise<HostProfileState>
    /** 移除一个 profile 的配置记录（**不删**磁盘上的登录数据） */
    removeProfile(id: string): Promise<HostProfileState>
  }
  /**
   * 浏览器面板（C9 · 分离窗口 / 工具栏）。
   * 命令走扁平通道 `browser:cmd:*`；快照走主进程广播 `browser:panel-snapshot`。
   */
  browser: {
    /** 把内嵌浏览器面板分离到独立窗口（已分离 → 幂等返回当前快照） */
    detach(): Promise<BrowserPanelSnapshot>
    /** 把面板合并回主窗口（已在主窗 → 幂等返回当前快照） */
    merge(): Promise<BrowserPanelSnapshot>
    /** 切换分离窗置顶（embedded 态 = no-op，返回当前快照） */
    toggleAlwaysOnTop(): Promise<BrowserPanelSnapshot>
    /**
     * C11：渲染侧上报运行时分组态（纯内存，不落盘）→ 主进程据此把快照补上运行时归属，
     * 分离窗按 tabId 归属（导航改 URL 也不会瞬时掉组）。
     */
    syncGroups(payload: {
      groups: BrowserPanelGroupInfo[]
      tabGroupOf: Record<number, string>
    }): Promise<void>
    /** 订阅面板全量快照（主进程广播 → 渲染侧；返回取消订阅函数） */
    onPanelSnapshot(cb: (snapshot: BrowserPanelSnapshot) => void): () => void
  }
  skills: {
    list(): Promise<SkillInfo[]>
    read(name: string): Promise<string>
    save(name: string, content: string): Promise<SkillInfo[]>
    /** 启用 / 停用技能（只落设置，不删文件） */
    setEnabled(name: string, enabled: boolean): Promise<SkillInfo[]>
    /** 卸载用户自建技能（托管技能后端拒绝） */
    remove(name: string): Promise<SkillInfo[]>
  }
  files: {
    list(): Promise<FileEntry[]>
    /** 文件库目录（只读）：根目录 + 实际放文件的子目录 */
    libraryDir(): Promise<LibraryDirInfo>
    read(path: string): Promise<string>
    /** 第一百四十四阶段：重命名（只改基名、保留扩展名；同名已存在拒绝覆盖） */
    rename(path: string, newBase: string): Promise<FileEntry>
    /** 第一百四十四阶段：复制副本（`base-副本.ext` 递增，不覆盖已有文件） */
    duplicate(path: string): Promise<FileEntry>
    /** 第一百四十四阶段：删除（移入系统回收站，可恢复） */
    remove(path: string): Promise<FileEntry[]>
    /** 第一百四十四阶段：在系统文件管理器中显示该文件 */
    reveal(path: string): Promise<void>
    preview(path: string): Promise<DocumentPreview>
    renderPage(path: string, page?: number, scale?: number): Promise<DocumentPageImage>
    renderThumbs(path: string, pages?: number[], width?: number): Promise<DocumentPageThumbs>
    /** 第九十八阶段：文件库内容变了（新增 .md 等）→ 通知渲染侧重拉清单 */
    onChanged(cb: () => void): () => void
  }
  chat: {
    send(text: string, sessionId?: string): Promise<ChatMessage>
    history(sessionId?: string): Promise<ChatMessage[]>
  }
  settings: {
    get(): Promise<Record<string, unknown>>
    set(patch: Record<string, unknown>): Promise<Record<string, unknown>>
  }
  /** 画布视图（第八十八阶段） */
  canvas: {
    /** 读一份文档快照 */
    getSnapshot(documentId: string): Promise<CanvasSnapshot>
    /** 列出全部画布文档 */
    listDocuments(): Promise<CanvasDocumentMeta[]>
    /** 以一段文案新建画布文档（会话 → 画布入口） */
    createFromText(text: string, title?: string): Promise<CanvasSnapshot>
    /** 应用一批操作（幂等键 + 乐观锁） */
    applyOperations(documentId: string, operation: CanvasOperation): Promise<CanvasOperationResult>
    /** 删除一份画布文档（只删这一份，不碰别的） */
    deleteDocument(documentId: string): Promise<boolean>
    /** 导入图片（主进程弹系统文件对话框；复制进 appData/canvas/<docId>/media/） */
    importMedia(documentId: string): Promise<CanvasMediaInfo | null>
    /** 取媒体的 data URL（渲染时用；节点里不存） */
    mediaData(mediaCode: string): Promise<string | null>
    /** 导出文档 JSON（主进程弹另存为对话框） */
    exportDocument(documentId: string): Promise<string | null>
    /**
     * 导出画布 PNG（主进程弹另存为对话框 → 主进程光栅化整份文档）。
     *
     * @param options 导出参数（底色 / 留白 / 倍率）；不传 = 白底 + 24px 留白 + 1 倍
     */
    exportPng(
      documentId: string,
      options?: CanvasPngExportOptions
    ): Promise<CanvasPngExportResult | null>
    /**
     * 导出画布 SVG（矢量；主进程生成 SVG 文本 → 落盘）。
     *
     * @param options 导出参数（底色 / 留白）；不传 = 白底 + 24px 留白
     */
    exportSvg(
      documentId: string,
      options?: CanvasSvgExportOptions
    ): Promise<CanvasSvgExportResult | null>
    /**
     * 批量导出图片（第一百三十八阶段）：每个图片节点落一个文件。
     *
     * 目录由主进程弹「选择目录」对话框；缺媒体的图片节点记入 skipped，不中断整批。
     */
    exportImages(
      documentId: string,
      options?: CanvasImagesExportOptions
    ): Promise<CanvasImagesExportResult | null>
    /** 改文档标题 */
    rename(documentId: string, title: string): Promise<CanvasDocumentMeta[]>
    /** 内置画布 Agent 能力当前是否已启用（默认关） */
    getAgentCapabilityEnabled(): Promise<boolean>
    /** 开关内置画布 Agent 能力（只写 <stateDir>/canvas-agent.json 这一个文件） */
    setAgentCapabilityEnabled(enabled: boolean): Promise<boolean>
    /**
     * 上报当前选区（C47 · 第一百九十阶段）。
     *
     * 渲染层在**选区变化 / 切换画布**时调用；主进程只把 id 记在内存里。
     * 这是「会话↔画布绑定 + 选区读取」的唯一入口（普通 IPC，不进 MCP 工具面）。
     */
    setSelection(documentId: string, nodeIds: string[]): Promise<boolean>
    /**
     * 读主进程记着的当前选区（C47 · 第一百九十阶段）。
     *
     * 不传 documentId = 读**当前会话画布**的选区；
     * 传了 = 读那份文档的选区（当前会话不在那份文档上时返回空选区，不报错）。
     */
    getSelection(documentId?: string): Promise<CanvasSelectionState | null>
    /**
     * 裁剪派生（第一百二十三阶段）：按裁剪框把媒体裁成**新的一张图**。
     *
     * 主进程用既有依赖 `@napi-rs/canvas` 光栅化 → PNG 落进 `<appData>/canvas/<docId>/media/`；
     * **原图不动**（裁剪框本身也只是节点数据，见 `CanvasNodeData.crop`）。
     */
    cropMedia(documentId: string, mediaCode: string, crop: CanvasCrop): Promise<CanvasMediaInfo | null>
    /**
     * 读撤销历史（第一百二十四阶段）。
     *
     * 没有历史 / 读坏了 / 文档不存在 → 返回 null（调用方按「没有可撤销的操作」处理）。
     */
    getHistory(documentId: string): Promise<CanvasHistory | null>
    /**
     * 写撤销历史（第一百二十四阶段）。
     *
     * 整份覆盖写（渲染侧持有完整的两条栈）→ 落 `<canvasDir>/<documentId>/history.json`。
     * 返回是否写成功（失败不抛异常，调用方只当作「历史没存上」）。
     */
    saveHistory(documentId: string, history: CanvasHistory): Promise<boolean>
  }
}

/** 店铺登录态 profile（第十五阶段）：一个 profile = 一个独立 partition */
export interface HostProfile {
  id: string
  name: string
  partition: string
  createdAt: string
  /** 内置默认 profile（不可移除） */
  builtin: boolean
}

/** 全部 profile + 当前激活的 profile id */
export interface HostProfileState {
  profiles: HostProfile[]
  activeId: string
}

/**
 * 浏览器账号（第九十六阶段 · 多账号同时保活）
 *
 * 一个账号 = 一个 profile = 一个持久化 partition（cookie / localStorage 各自独立）。
 * 与第十五阶段「一次只能激活一个 profile」的区别：现在**多个账号可以同时在线** ——
 * 每个账号各开自己的标签页，登录态互不串味（对齐达笔的「商家账号」多开）。
 */
export interface HostAccount {
  /** profile id */
  id: string
  /** 账号名（用户自取，如「千牛A」「买家B」） */
  name: string
  /** 登录态分区名（persist:ecclaw-*） */
  partition: string
  /** 内置默认账号（不可移除） */
  builtin: boolean
  /** 是否是当前默认账号（新开的标签页默认用它） */
  active: boolean
  /** 登录态判定（读 partition 里的淘宝系登录 cookie —— 达笔同款信号 cookie） */
  loginState: 'logged-in' | 'logged-out' | 'unknown'
  /**
   * 真实淘宝登录昵称（第一百零三阶段：从 partition 的淘宝系 cookie 派生，达笔 `identity2` 同款算法）。
   * 未登录 / 昵称候选不唯一（识别不出）时**缺省**（不塞空串，避免调用方误判）。
   */
  taobaoNick?: string
}

/** 从页面提取出来的正文（喂给 Agents 对话用） */
export interface HostContentExtract {
  url: string
  title: string
  /** 正文（第九十七阶段：结构化 Markdown；渲染不出时降级为纯文本） */
  text: string
  /** 是否被截断（正文超长时截） */
  truncated: boolean
  /** 正文格式：`markdown` = 结构化 Markdown；`text` = 降级的 innerText 纯文本 */
  format: 'markdown' | 'text'
}

/** 页面存为 Markdown 的结果（第九十八阶段：达笔式 saveMarkdown，落文件库） */
export interface HostSavedMarkdown {
  /** 落到文件库的文件条目 */
  file: FileEntry
  /** 正文格式：`markdown` = 结构化 Markdown；`text` = 降级的 innerText 纯文本 */
  format: 'markdown' | 'text'
  /** 页面标题（同时用作落盘文件名基名） */
  title: string
  /** 页面地址 */
  url: string
}

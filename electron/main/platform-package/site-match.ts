/**
 * 站点匹配 → 能力挂载（纯函数，零 IO）。
 *
 * 语义与达笔 3.0.28 宿主源码逐条同构（口径 M1–M8，见
 * docs/relay/stage-1-c55-inventory.md §2；宿主实现见其 dist-electron 主进程快照）：
 *
 *   M1 只接受 http: / https:，其余协议一律不匹配
 *   M2 主机名归一：trim → 小写 → 去尾点
 *   M3 无 * 的模式全等匹配；含 * 的模式转正则 ^…$（大小写不敏感）
 *   M4 *.x.com ⇒ ^.*\.x\.com$ ⇒ 不匹配裸 x.com（apex 与 *.apex 必须成对写）
 *   M5 多包同时命中：matchPriority 高者优先；同优先级按注册表顺序，先出现者胜
 *   M6 matchPriority 缺失 / 非有限数 ⇒ 视为 0
 *   M7 无任何命中 ⇒ 不挂任何东西（fail-closed，不猜）
 *   M8 注册表条目校验（packageId 形状 / 严格 semver / channel / match[] 非空）
 *
 * 与达笔的差异：ecclaw 的匹配模式来源是「注册表优先、manifest 兜底」的**已解析**结果
 * （由 loader.ts 解析成 matchPatterns），sites 是站点种类、永不参与匹配。
 */

/** 可参与匹配的包（结构上刻意不含 capability 语义，只含匹配与页面声明）。 */
export interface MatchCandidate {
  packageId: string
  /** 已解析的匹配模式（注册表优先 / manifest 兜底） */
  match?: string[]
  /** 匹配优先级；缺省或非有限数按 0 处理 */
  matchPriority?: number
  /** 站点种类（展示元数据，**永不参与匹配**） */
  sites?: string[]
}

/** 页面声明（挂载动作集合的来源）。 */
export interface MountablePage {
  id: string
  actions?: string[]
  automationActions?: string[]
}

/** 可挂载的包（匹配候选 + 页面能力声明）。 */
export interface MountablePackage extends MatchCandidate {
  pages?: MountablePage[]
}

/** 挂载结果：命中包 + 该包的动作能力集合。 */
export interface MountedPackage {
  packageId: string
  /** 动作能力 id 集合（去重、按字典序） */
  capabilities: string[]
  /** 命中包的页面声明 */
  pages: MountablePage[]
}

/** 主机名归一（M2）：trim → 小写 → 去尾点。 */
export function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/\.$/, '')
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 通配模式编译（M3）：任意位置的 * 转 .*，锚定首尾，大小写不敏感。 */
export function hostGlobToRegExp(pattern: string): RegExp {
  const source = normalizeHost(pattern)
    .split('*')
    .map(escapeRegExp)
    .join('.*')
  return new RegExp(`^${source}$`, 'i')
}

/** 单个模式是否命中主机名（M3 / M4）。 */
export function hostMatchesPattern(hostname: string, pattern: string): boolean {
  const host = normalizeHost(hostname)
  const glob = normalizeHost(pattern)
  if (!host || !glob) return false
  if (!glob.includes('*')) return host === glob
  return hostGlobToRegExp(glob).test(host)
}

/** URL 是否命中该候选的任一模式（M1 / M7 的一部分）。 */
export function urlMatchesCandidate(url: string, candidate: MatchCandidate): boolean {
  const patterns = candidate.match ?? []
  if (patterns.length === 0) return false
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return false
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false
  return patterns.some((pattern) => hostMatchesPattern(parsed.hostname, pattern))
}

/** 优先级口径（M6）：非有限数一律视为 0。 */
export function matchPriorityOf(candidate: MatchCandidate): number {
  return Number.isFinite(candidate.matchPriority) ? (candidate.matchPriority as number) : 0
}

/**
 * 命中该 URL 的包，按 M5 排序（优先级高者在前；同优先级按传入顺序）。
 * 无命中返回空数组（fail-closed，M7）。
 */
export function resolvePackagesForUrl<T extends MatchCandidate>(url: string, candidates: T[]): T[] {
  return candidates
    .map((candidate, order) => ({ candidate, order, priority: matchPriorityOf(candidate) }))
    .filter((entry) => urlMatchesCandidate(url, entry.candidate))
    .sort((a, b) => b.priority - a.priority || a.order - b.order)
    .map((entry) => entry.candidate)
}

/**
 * 站点匹配 → 挂载动作集合（纯函数）。
 *
 * 挂载口径与达笔一致：一次只挂**优先级最高的那个包**（宿主 acquirePluginTaskPackage 语义）；
 * 未命中返回 null —— 调用方据此不挂任何东西（M7）。
 */
export function resolveMountedPackage(
  url: string,
  packages: MountablePackage[]
): MountedPackage | null {
  const winner = resolvePackagesForUrl(url, packages)[0]
  if (!winner) return null
  const pages = winner.pages ?? []
  const capabilities = new Set<string>()
  for (const page of pages) {
    for (const capability of page.actions ?? []) capabilities.add(capability)
  }
  return {
    packageId: winner.packageId,
    capabilities: [...capabilities].sort(),
    pages
  }
}

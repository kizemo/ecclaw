/**
 * 电商账号处罚与访问风险检测（第一百八十三阶段 · C38 环 3）。
 *
 * 对齐达笔 3.0.28 的**三条正交轴**（不是七个平级状态；`INVALID_FILES` 属插件文件选择器，与处罚无关）：
 * - risk_type      = RISK_CAPTCHA | RISK_VERIFICATION | RISK_ACCOUNT_PENALTY
 * - punish_reason  = ACCESS_ABNORMAL | UNAUTHORIZED_DATA_ACCESS | UNKNOWN
 * - punish_severity= RESTRICTED | ESCALATABLE
 *
 * 边界：
 * - **只观测不处置** —— 不代替用户申诉 / 改设置 / 做任何店铺动作；
 * - 页面侧只上报文本（`electron/preload/browser-tab.ts`），判定一律在主进程（本模块）；
 * - **fail-closed**：非电商域族 / 拿不到页面文本 / 命中标记但判不出轴 ⇒ 返回 null，不弹提示、不猜；
 * - 公告文本截断上限 1024（对齐达笔 COMMERCE_PUNISH_NOTICE_MAX_CHARS）。
 */

/** 公告文本截断上限（达笔 COMMERCE_PUNISH_NOTICE_MAX_CHARS 逐字） */
export const COMMERCE_PENALTY_NOTICE_MAX_CHARS = 1024

export type CommerceRiskType = 'RISK_CAPTCHA' | 'RISK_VERIFICATION' | 'RISK_ACCOUNT_PENALTY'
export type CommercePunishReason = 'ACCESS_ABNORMAL' | 'UNAUTHORIZED_DATA_ACCESS' | 'UNKNOWN'
export type CommercePunishSeverity = 'RESTRICTED' | 'ESCALATABLE'

/** 一次观测到的状态（至少一个轴有值；否则不产生状态） */
export interface CommercePenaltyStatus {
  url: string
  /** 命中的电商域族键：taobao / tmall / alimama / alibaba_1688；夹具态为 fixture */
  domain: string
  riskType?: CommerceRiskType
  punishReason?: CommercePunishReason
  punishSeverity?: CommercePunishSeverity
  /** 截断到 1024 字的公告 / 页面文本片段 */
  notice: string
  observedAt: string
}

/** 域族（达笔 COMMERCE_ACCESS_DOMAIN_ROOTS 逐字） */
export const COMMERCE_ACCESS_DOMAIN_ROOTS: ReadonlyArray<readonly [string, string]> = [
  ['taobao.com', 'taobao'],
  ['tmall.com', 'tmall'],
  ['tmall.hk', 'tmall'],
  ['alimama.com', 'alimama'],
  ['1688.com', 'alibaba_1688']
]

/** 达笔 RISK_BLOCK_MARKERS 逐字 */
const RISK_BLOCK_MARKERS = ['访问异常提示', '系统检测到当前访问存在异常']
/** 达笔 punish_reason 判定文案（逐字） */
const ACCESS_ABNORMAL_MARKERS = ['访问行为存在异常']
const UNAUTHORIZED_MARKERS = ['不当获取使用平台商业信息']
/** 达笔 punish_severity 判定文案（逐字） */
const ESCALATABLE_MARKERS = ['升级处置']
/** 访问风险类型：验证码 / 身份验证（页面侧常见中文文案） */
const CAPTCHA_MARKERS = ['滑动验证', '拖动滑块', '请完成验证', '验证码', '安全验证']
const VERIFICATION_MARKERS = ['身份验证', '人脸验证']
const PUNISH_MARKERS = [...ACCESS_ABNORMAL_MARKERS, ...UNAUTHORIZED_MARKERS]

function hostMatches(host: string, root: string): boolean {
  return host === root || host.endsWith('.' + root)
}

function containsAny(text: string, markers: ReadonlyArray<string>): boolean {
  return markers.some((m) => text.includes(m))
}

/**
 * e2e 离线夹具钩子（与 ECCLAW_IMAGE_ASSISTANT_FIXTURE 同族）：只有显式设了
 * `ECCLAW_COMMERCE_PENALTY_FIXTURE=1` 才把本机回环的 `/commerce-fixture` 当电商页。
 * 生产默认关闭，不改变任何真实站点判定。
 */
function isFixtureCommerceUrl(url: URL): boolean {
  if (process.env.ECCLAW_COMMERCE_PENALTY_FIXTURE !== '1') return false
  if (url.protocol !== 'http:') return false
  const host = url.hostname
  if (host !== '127.0.0.1' && host !== 'localhost') return false
  return url.pathname === '/commerce-fixture' || url.pathname.startsWith('/commerce-fixture/')
}

/** URL 是否属于电商域族（返回域族键；否则 null） */
export function commerceDomainForUrl(raw: string): string | null {
  if (typeof raw !== 'string' || !raw) return null
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  const host = url.hostname.toLowerCase()
  for (const [root, key] of COMMERCE_ACCESS_DOMAIN_ROOTS) {
    if (hostMatches(host, root)) return key
  }
  try {
    if (isFixtureCommerceUrl(url)) return 'fixture'
  } catch {
    return null
  }
  return null
}

/** 是否值得为该页发起一次检测（域族命中） */
export function isCommercePenaltyEligible(raw: string): boolean {
  return commerceDomainForUrl(raw) !== null
}

/** 公告文本截断（≤1024） */
export function normalizeNotice(text: unknown): string {
  const value = typeof text === 'string' ? text.replace(/\r\n?/g, '\n').trim() : ''
  return value.length > COMMERCE_PENALTY_NOTICE_MAX_CHARS
    ? value.slice(0, COMMERCE_PENALTY_NOTICE_MAX_CHARS)
    : value
}

export interface JudgeInput {
  url: string
  text: string
  /** 观测时间（缺省 = now；注入便于断言） */
  observedAt?: string
}

/**
 * 从页面文本判定三轴状态。返回 null = 不产生任何状态（fail-closed）。
 *
 * 判定顺序：
 * 1. 命中处罚文案（访问行为异常 / 不当获取商业信息） ⇒ RISK_ACCOUNT_PENALTY + reason + severity；
 * 2. 否则命中风险拦截标记 + 验证码文案 ⇒ RISK_CAPTCHA；
 * 3. 否则命中风险拦截标记 + 身份验证文案 ⇒ RISK_VERIFICATION；
 * 4. 其余一律 null（包括「有拦截标记但认不出类型」——不猜）。
 */
export function judgeCommercePenalty(input: JudgeInput): CommercePenaltyStatus | null {
  const domain = commerceDomainForUrl(input.url)
  if (!domain) return null
  const text = typeof input.text === 'string' ? input.text : ''
  if (!text) return null
  const notice = normalizeNotice(text)
  if (!notice) return null

  const observedAt =
    typeof input.observedAt === 'string' && input.observedAt
      ? input.observedAt
      : new Date().toISOString()
  const base = { url: input.url, domain, notice, observedAt }

  if (containsAny(text, PUNISH_MARKERS)) {
    const punishReason: CommercePunishReason = containsAny(text, UNAUTHORIZED_MARKERS)
      ? 'UNAUTHORIZED_DATA_ACCESS'
      : containsAny(text, ACCESS_ABNORMAL_MARKERS)
        ? 'ACCESS_ABNORMAL'
        : 'UNKNOWN'
    const punishSeverity: CommercePunishSeverity = containsAny(text, ESCALATABLE_MARKERS)
      ? 'ESCALATABLE'
      : 'RESTRICTED'
    return { ...base, riskType: 'RISK_ACCOUNT_PENALTY', punishReason, punishSeverity }
  }

  const hasBlockMarker = containsAny(text, RISK_BLOCK_MARKERS)
  if (hasBlockMarker && containsAny(text, CAPTCHA_MARKERS)) {
    return { ...base, riskType: 'RISK_CAPTCHA' }
  }
  if (hasBlockMarker && containsAny(text, VERIFICATION_MARKERS)) {
    return { ...base, riskType: 'RISK_VERIFICATION' }
  }
  return null
}
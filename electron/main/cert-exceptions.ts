/**
 * 证书警告（第一百五十三阶段 · C8，对齐达笔 browser-cert-warning）。
 *
 * 纯逻辑，不依赖 electron —— 便于自测与主进程复用。
 * 达笔原文见 docs/relay/stage-1-c8-inventory.md §1.2(b)(f)。
 *
 * 安全口径（硬约束）：
 *   - 默认 fail-closed：只有「宿主标签页 && host 非空 && 该 host 已在例外表」三真才放行；
 *   - 例外只按小写 hostname 精确匹配，纯进程内存，不落任何持久化文件；
 *   - 只有用户在自绘警告页点「继续前往」才会写入例外。
 */

export type CertDecision = 'allow' | 'block'

/** 证书例外表（达笔 CertExceptionStore 同款：纯内存 Set<string>，键 = 小写 hostname） */
export class CertExceptionStore {
  private allowed = new Set<string>()

  isAllowed(host: string): boolean {
    return this.allowed.has(host.toLowerCase())
  }

  allow(host?: string | null): void {
    if (!host) return
    this.allowed.add(host.toLowerCase())
  }

  clear(): void {
    this.allowed.clear()
  }

  get size(): number {
    return this.allowed.size
  }
}

/** 达笔 decideCertError 同款：三个条件全真才 allow，否则 block */
export function decideCertError(input: {
  isThirdPartyTab: boolean
  host: string | null
  isAllowed: boolean
}): CertDecision {
  const { isThirdPartyTab, host, isAllowed } = input
  return isThirdPartyTab && !!host && isAllowed ? 'allow' : 'block'
}

/** 达笔 isCertError 同款：did-fail-load 的 errorDescription 是否证书类错误 */
export function isCertErrorDescription(desc: string): boolean {
  return /^ERR_CERT_/.test(desc)
}

/**
 * 从 URL 取小写 hostname（取不到返回 null）。
 * 注意：host-history.ts / write-guard.ts 已有同名 `hostOf`，本文件刻意另起名，避免重复定义。
 */
export function certWarningHostOf(url: string): string | null {
  try {
    const host = new URL(url).hostname.toLowerCase()
    return host || null
  } catch {
    return null
  }
}

/** 达笔 certWarningUrl 同款：内部页 URL = base + url/host/code 三个查询参数 */
export function certWarningUrl(
  base: string,
  params: { url: string; host: string; code: string }
): string {
  const u = new URL(base)
  u.searchParams.set('url', params.url)
  u.searchParams.set('host', params.host)
  u.searchParams.set('code', params.code)
  return u.toString()
}

/**
 * 达笔 isCertWarningUrl 同款：
 * 协议必须一致；file: 比 pathname，其它比 origin + pathname。
 */
export function isCertWarningUrl(href: string, base: string): boolean {
  if (!href || !base) return false
  try {
    const u = new URL(href)
    const b = new URL(base)
    if (u.protocol !== b.protocol) return false
    if (u.protocol === 'file:') return u.pathname === b.pathname
    return u.origin === b.origin && u.pathname === b.pathname
  } catch {
    return false
  }
}

/** 达笔 certWarningOriginalUrl 同款：从警告页 URL 取回原 URL */
export function certWarningOriginalUrl(href: string): string | null {
  try {
    return new URL(href).searchParams.get('url')
  } catch {
    return null
  }
}
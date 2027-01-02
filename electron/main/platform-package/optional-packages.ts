/**
 * 可选包（随包分发、默认不启用）的**纯逻辑**：启用状态解析 + 清单呈现。
 *
 * 为什么单独成文件：本模块不 import electron，settings 由调用方传入，
 * 离线自测（optional-packages.selftest.mjs）能在无 electron 环境里逐条验证门控语义。
 *
 * 两类可选包（达比侧格式不同，不能混着喂给平台包 loader）：
 *   - platform：平台包协议 —— <root>/index.json 注册表 + <id>/current.json → 版本目录；
 *     走 loader.ts 同一套校验（ok / issues / matchPatterns 真源），不另立一套；
 *     唯一刻意差异：可选根的 `docs_missing` 降级为 warning（达比原包不随包分发站点知识文档，
 *     口径唯一真源 = loader.missingDocsSeverityFor），其余 error 一律不放宽。
 *   - business：达比业务包格式 —— <root>/<version-dir>/manifest.json，无 schemaVersion / pages，
 *     带 packageFormatVersion / hostApiVersion / toolContractHash。本轮只如实呈现，不做动作执行。
 */

import fs from 'node:fs'
import path from 'node:path'
import { loadPackagesFromRoot, missingDocsSeverityFor, readPackageRegistry } from './loader'
import type { OptionalPackageInfo } from '../../shared/types'

/** 启用状态在 ecclaw-settings.json 里的顶层键（writeSettings 按顶层键合并） */
export const OPTIONAL_PACKAGES_SETTING_KEY = 'optionalPackages'

/** 一个可选包根目录。 */
export interface OptionalRoot {
  root: string
  kind: 'platform' | 'business'
}

/**
 * 读出「已勾选启用的可选包 id」。
 * 缺省 / 形状不对一律回空数组 —— 默认全部未启用，老用户升级行为不变。
 */
export function readEnabledOptionalPackageIds(settings: Record<string, unknown>): string[] {
  const node = settings?.[OPTIONAL_PACKAGES_SETTING_KEY] as { enabled?: unknown } | undefined
  const raw = node?.enabled
  if (!Array.isArray(raw)) return []
  const ids = raw.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
  return [...new Set(ids)].sort()
}

/** 生成「勾选 / 停用某个包」的 settings patch（不落盘；落盘由调用方 writeSettings）。 */
export function withOptionalPackageEnabled(
  settings: Record<string, unknown>,
  packageId: string,
  enabled: boolean
): Record<string, unknown> {
  const current = readEnabledOptionalPackageIds(settings)
  const next = enabled
    ? [...new Set([...current, packageId])]
    : current.filter((id) => id !== packageId)
  return { [OPTIONAL_PACKAGES_SETTING_KEY]: { enabled: next.sort() } }
}

function toIssueList(issues: Array<{ code: string; severity: string; detail: string }>): OptionalPackageInfo['issues'] {
  return issues.map((issue) => ({
    code: issue.code,
    severity: issue.severity,
    detail: issue.detail
  }))
}

/** 本机回环主机名（匹配规则指向它们 = 疑似达比内部 / 测试包）。 */
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]'])

/**
 * 匹配规则风险标记 —— **只呈现，不改匹配语义**（规则原样透传给 site-match）。
 * catch-all：match 含 `*`（site-match 会把它编译成 `^.*$`，即所有 http(s) 站点都命中）。
 */
export function optionalPackageRisk(match: string[]): {
  risk?: OptionalPackageInfo['risk']
  riskDetail?: string
} {
  const patterns = match.map((pattern) => pattern.trim().toLowerCase())
  if (patterns.includes('*')) {
    return {
      risk: 'catch-all',
      riskDetail: '匹配规则含 *（兜底全部站点）：启用后任何 http(s) 站点都会命中它'
    }
  }
  if (patterns.some((pattern) => LOOPBACK_HOSTS.has(pattern))) {
    return {
      risk: 'loopback',
      riskDetail: '匹配规则指向本机回环地址（疑似达比内部 / 测试包）'
    }
  }
  return {}
}

/** 平台包根：走 loader 同一套校验，match / matchPriority 以注册表为权威。 */
function listPlatformOptional(
  root: string,
  enabledIds: string[],
  bundledIds: string[]
): OptionalPackageInfo[] {
  const registry = readPackageRegistry(root)
  // 可选根 = 达比包：docs 悬空降级为 warning（口径唯一真源 loader.missingDocsSeverityFor）
  const options = { missingDocsSeverity: missingDocsSeverityFor('optional') }
  return loadPackagesFromRoot(root, registry, options).map((pkg) => {
    const manifest = pkg.manifest
    const packageId = manifest.packageId
    return {
      kind: 'platform',
      packageId,
      displayName: manifest.displayName ?? packageId,
      version: manifest.version,
      channel: registry.get(packageId)?.channel,
      enabled: enabledIds.includes(packageId),
      ok: pkg.ok,
      issues: toIssueList(pkg.issues),
      match: pkg.matchPatterns,
      matchPriority: pkg.matchPriority,
      ...optionalPackageRisk(pkg.matchPatterns),
      overridesBundled: bundledIds.includes(packageId),
      minClientVersion: manifest.minClientVersion,
      pages: pkg.pages.map((page) => ({
        id: page.id,
        path: page.path,
        type: page.type,
        docs: page.docs,
        actions: page.actions,
        automationActions: page.automationActions
      })),
      dir: pkg.dir
    }
  })
}

/**
 * 业务包根：达比业务包格式，**不能**喂给平台包 loader（无 schemaVersion / pages）。
 * 只做「清单读得出来 + 声明的运行时入口在盘上 + 工具合同文件在盘上」三项如实校验。
 */
function listBusinessOptional(root: string, enabledIds: string[]): OptionalPackageInfo[] {
  let entries: fs.Dirent[] = []
  try {
    entries = fs.readdirSync(root, { withFileTypes: true })
  } catch {
    return []
  }
  const out: OptionalPackageInfo[] = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const dir = path.join(root, entry.name)
    const manifestFile = path.join(dir, 'manifest.json')
    if (!fs.existsSync(manifestFile)) continue
    const issues: OptionalPackageInfo['issues'] = []
    let raw: Record<string, unknown> | null = null
    try {
      raw = JSON.parse(fs.readFileSync(manifestFile, 'utf8')) as Record<string, unknown>
    } catch {
      issues.push({
        code: 'manifest_unreadable',
        severity: 'error',
        detail: `清单读不出来：${manifestFile}`
      })
    }
    const packageId = typeof raw?.packageId === 'string' ? raw.packageId : entry.name
    const runtime = typeof raw?.runtime === 'string' ? raw.runtime : undefined
    if (runtime && !fs.existsSync(path.join(dir, runtime))) {
      issues.push({
        code: 'runtime_missing',
        severity: 'error',
        detail: `声明的运行时入口不存在：${runtime}`
      })
    }
    const toolContractHash = typeof raw?.toolContractHash === 'string' ? raw.toolContractHash : undefined
    if (toolContractHash && !fs.existsSync(path.join(dir, 'tool-contract.json'))) {
      issues.push({
        code: 'tool_contract_missing',
        severity: 'error',
        detail: '清单声明了 toolContractHash，但包内没有 tool-contract.json'
      })
    }
    out.push({
      kind: 'business',
      packageId,
      displayName: packageId,
      version: typeof raw?.version === 'string' ? raw.version : '0.0.0',
      enabled: enabledIds.includes(packageId),
      ok: issues.length === 0,
      issues,
      match: [],
      matchPriority: 0,
      pages: [],
      packageFormatVersion: typeof raw?.packageFormatVersion === 'string' ? raw.packageFormatVersion : undefined,
      hostApiVersion: typeof raw?.hostApiVersion === 'string' ? raw.hostApiVersion : undefined,
      toolContractHash,
      dir
    })
  }
  return out
}

/**
 * 列出全部可选包（**含未启用**），按 packageId 升序 —— 界面勾选与能力目录呈现的唯一数据源。
 * 注意：这里刻意不做启用过滤，否则界面就看不到「还能勾哪些」。
 *
 * @param bundledPackageIds 内置包根里的 packageId（用来标出「勾选后会覆盖内置同 id 包」）
 */
export function listOptionalPackagesFromRoots(
  roots: OptionalRoot[],
  enabledIds: string[],
  bundledPackageIds: string[] = []
): OptionalPackageInfo[] {
  const out: OptionalPackageInfo[] = []
  for (const entry of roots) {
    if (!entry.root) continue
    if (entry.kind === 'business') out.push(...listBusinessOptional(entry.root, enabledIds))
    else out.push(...listPlatformOptional(entry.root, enabledIds, bundledPackageIds))
  }
  return out.sort((a, b) => a.packageId.localeCompare(b.packageId))
}

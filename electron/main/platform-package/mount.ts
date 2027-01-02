/**
 * 站点匹配 → 能力挂载（C55 环 3 · Y3-3）。
 *
 * 口径：
 *   - 匹配用 site-match.ts 的纯函数（M1–M8，与达笔同构）；本模块只做 IO 编排；
 *   - 挂载语义与达笔 acquirePluginTaskPackage 一致：**只挂优先级最高的那个命中包**；
 *   - fail-closed：清单 / 指针有 error 级 issue 的包（ok=false）一律不挂载；
 *     站点没有命中任何包 ⇒ 返回 null（调用方据此什么都不挂）。
 *
 * 与既有 electron/main/platform-packages.ts 的分工：既有文件是「注册表 + 目录扫描 +
 * 旧匹配语义」，本模块是 C55 新协议（环 2）的加载器 + 纯匹配之上的挂载编排；
 * 宿主接线在 electron/main/host-service.ts（执行闸门）与 host-bridge.ts（挂载面）。
 */

import fs from 'node:fs'
import {
  loadPackagesFromRoot,
  missingDocsSeverityFor,
  readPackageRegistry,
  type LoadedPackage
} from './loader'
import type { PackageRoot } from './adapter'
import { resolvePackagesForUrl, type MountablePackage } from './site-match'

/** 单篇站点知识文档注入上限（防上下文炸裂；超出部分截断并在产物里如实标注）。 */
export const MOUNT_DOC_MAX_CHARS = 8000

export interface MountedPageView {
  id: string
  path: string
  type?: string
  docs?: string
}

export interface MountedPackageView {
  packageId: string
  displayName: string
  version: string
  matchPriority: number
  /** 该包声明的动作能力 id（去重、字典序） */
  capabilities: string[]
  /** 该包声明的 automationActions（双表口径的子集） */
  automationCapabilities: string[]
  pages: MountedPageView[]
}

export interface MountedDoc {
  packageId: string
  pageId: string
  /** 包内相对路径 */
  path: string
  bytes: number
  /** 正文（可能被 MOUNT_DOC_MAX_CHARS 截断） */
  content: string
  truncated: boolean
}

export interface MountResult {
  /** 挂载的包（优先级最高的命中包） */
  packageId: string
  displayName: string
  version: string
  /** 命中该 URL 的全部包（按优先级降序；首个即挂载包） */
  packages: MountedPackageView[]
  /** 挂载包的站点知识文档 */
  docs: MountedDoc[]
  /** 判定用的 URL */
  url: string
}

/**
 * 挂载根：字符串（= 不过滤、docs 悬空按 error 判）或 adapter 的 PackageRoot
 * （带 origin / onlyPackageIds —— 可选包根靠它只放行已勾选的包）。
 */
export type MountRoot = string | PackageRoot

/**
 * 载入可挂载的包。
 * roots 顺序 = 优先级顺序（后者覆盖前者的同 id 包：本地包覆盖内置包）。
 */
export function loadMountedPackages(roots: MountRoot[]): LoadedPackage[] {
  const byId = new Map<string, LoadedPackage>()
  for (const entry of roots) {
    const root = typeof entry === 'string' ? entry : entry.root
    if (!root) continue
    const only = typeof entry === 'string' ? undefined : entry.onlyPackageIds
    const registry = readPackageRegistry(root)
    const options = {
      missingDocsSeverity: missingDocsSeverityFor(typeof entry === 'string' ? undefined : entry.origin)
    }
    for (const pkg of loadPackagesFromRoot(root, registry, options)) {
      // 空数组 = 一个都不放行（与 adapter 的 onlyPackageIds 口径一致）
      if (only && !only.includes(pkg.manifest.packageId)) continue
      byId.set(pkg.manifest.packageId, pkg)
    }
  }
  return [...byId.values()]
}

function viewOf(pkg: LoadedPackage): MountedPackageView {
  const capabilities = new Set<string>()
  const automation = new Set<string>()
  for (const page of pkg.pages) {
    for (const id of page.actions) capabilities.add(id)
    for (const id of page.automationActions) automation.add(id)
  }
  return {
    packageId: pkg.manifest.packageId,
    displayName: pkg.manifest.displayName,
    version: pkg.manifest.version,
    matchPriority: pkg.matchPriority,
    capabilities: [...capabilities].sort(),
    automationCapabilities: [...automation].sort(),
    pages: pkg.pages.map((page) => ({
      id: page.id,
      path: page.path,
      type: page.type,
      docs: page.docs
    }))
  }
}

/**
 * 站点匹配 → 挂载结果。
 * 未命中任何包 ⇒ null（fail-closed：调用方不挂任何东西）。
 */
export function resolveMountForUrl(url: string, roots: MountRoot[]): MountResult | null {
  const loaded = loadMountedPackages(roots)
  const byId = new Map(loaded.map((pkg) => [pkg.manifest.packageId, pkg]))
  const candidates: MountablePackage[] = loaded
    .filter((pkg) => pkg.ok)
    .map((pkg) => ({
      packageId: pkg.manifest.packageId,
      match: pkg.matchPatterns,
      matchPriority: pkg.matchPriority,
      pages: pkg.pages.map((page) => ({
        id: page.id,
        actions: page.actions,
        automationActions: page.automationActions
      }))
    }))
  const matched = resolvePackagesForUrl(url, candidates)
  if (matched.length === 0) return null

  const packages = matched.map((candidate) => {
    const pkg = byId.get(candidate.packageId)
    return pkg ? viewOf(pkg) : null
  }).filter((view): view is MountedPackageView => view !== null)
  if (packages.length === 0) return null

  const winner = packages[0]
  const winnerPkg = byId.get(winner.packageId)
  const docs: MountedDoc[] = []
  for (const page of winnerPkg?.pages ?? []) {
    if (!page.docsPath || !page.docsExists) continue
    try {
      const raw = fs.readFileSync(page.docsPath, 'utf8')
      docs.push({
        packageId: winner.packageId,
        pageId: page.id,
        path: page.docs ?? '',
        bytes: page.docsBytes,
        content: raw.slice(0, MOUNT_DOC_MAX_CHARS),
        truncated: raw.length > MOUNT_DOC_MAX_CHARS
      })
    } catch {
      /* 读不到就不给文档，不猜 */
    }
  }

  return {
    packageId: winner.packageId,
    displayName: winner.displayName,
    version: winner.version,
    packages,
    docs,
    url
  }
}

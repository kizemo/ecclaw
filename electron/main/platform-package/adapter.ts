/**
 * 旧平台包入口的**适配层**（C56 环 3 · Y3-4「消除双实现分叉」）。
 *
 * 背景：仓内曾有两套「包扫描 + 站点匹配」实现并行：
 *   - 旧：electron/main/platform-packages.ts —— 自带目录扫描 + 自带匹配语义，
 *     且把 `sites`（站点种类）当域名用（`pkg.manifest.match ?? pkg.manifest.sites`）；
 *   - 新：electron/main/platform-package/{loader,site-match,mount}.ts —— C55 新协议。
 * 两套在 electron/main/host-service.ts 里同时被使用 ⇒ 「包是什么」来自旧扫描、
 * 「挂不挂」来自新协议，语义分叉。
 *
 * 本模块的收敛口径（**单一真源**）：
 *   - 扫描 / 校验真源 = loader.ts（读盘、协议形状、docs 指针、ok 判定）；
 *   - 匹配真源       = site-match.ts（主机名归一、通配语法、优先级、fail-closed）；
 *   - 本模块只做「新协议结果 ↔ 旧返回形状」的映射，**不再自带一套匹配语义**。
 *
 * 为什么单独成文件：electron/main/platform-packages.ts 依赖 electron
 * （paths.ts → app.getPath），纯 node 自测无法直接 import；拆出本纯模块后，
 * 自测可以在无 electron 环境里逐条比对「旧入口」与「新协议」的命中结果。
 */

import fs from 'node:fs'
import {
  loadPackagesFromRoot,
  missingDocsSeverityFor,
  readPackageRegistry,
  type LoadedPackage,
  type PackageRegistryEntry
} from './loader'
import { hostMatchesPattern, matchPriorityOf } from './site-match'
import type {
  PlatformPackageInfo,
  PlatformPackageManifest,
  PlatformPackageRegistryEntry
} from '../../shared/types'

/** 一个包根目录（内置包根 / 可选包根 / 用户本地包根）。 */
export interface PackageRoot {
  root: string
  origin: PlatformPackageInfo['origin']
  /**
   * 只保留这些 packageId（按**清单里的** packageId 过滤；undefined = 不过滤）。
   * 空数组 = 一个都不保留 —— 可选包门控靠它把未勾选的包挡在匹配 / 挂载面之外。
   */
  onlyPackageIds?: string[]
}

/** 载入结果：按 roots 顺序展开（后者覆盖前者的同 id 包）。 */
interface LoadedRoot {
  origin: PlatformPackageInfo['origin']
  packages: LoadedPackage[]
  registry: Map<string, PackageRegistryEntry>
}

/** 一个包在「合并后清单」里的位置信息。 */
interface MergedPackage {
  pkg: LoadedPackage
  origin: PlatformPackageInfo['origin']
  registry?: PackageRegistryEntry
}

function loadRoots(roots: PackageRoot[]): LoadedRoot[] {
  const out: LoadedRoot[] = []
  for (const entry of roots) {
    if (!entry.root) continue
    const registry = readPackageRegistry(entry.root)
    const packages = loadPackagesFromRoot(entry.root, registry, {
      missingDocsSeverity: missingDocsSeverityFor(entry.origin)
    })
    out.push({
      origin: entry.origin,
      registry,
      // onlyPackageIds 按清单里的 packageId 过滤（版本化布局下目录名 ≠ packageId）；
      // 空数组 = 一个都不保留，undefined = 不过滤。
      packages: entry.onlyPackageIds
        ? packages.filter((pkg) => entry.onlyPackageIds!.includes(pkg.manifest.packageId))
        : packages
    })
  }
  return out
}

/** 合并各根目录的包（同 id 后者覆盖前者），顺序 = 旧实现的口径（内置先、本地后）。 */
function mergedPackages(roots: PackageRoot[]): MergedPackage[] {
  const byId = new Map<string, MergedPackage>()
  for (const loaded of loadRoots(roots)) {
    for (const pkg of loaded.packages) {
      const id = pkg.manifest.packageId
      // 清单没有合法 packageId 的包不入清单（与旧实现的 `manifest?.packageId` 门槛一致）
      if (!id) continue
      const registryEntry = loaded.registry.get(id)
      byId.set(id, { pkg, origin: loaded.origin, registry: registryEntry })
    }
  }
  return [...byId.values()].sort((a, b) =>
    a.pkg.manifest.packageId.localeCompare(b.pkg.manifest.packageId)
  )
}

/**
 * 包内站点知识文档清单（旧字段 `PlatformPackageInfo.docs` 的口径）。
 *
 * 旧实现是「docs 目录下的 .md 文件递归列举」；收敛后改为**清单声明的页面文档**
 * （protocol.pages[].docs 才是站点知识文档的协议来源），并保持「相对 docs 目录」的
 * 旧形状（`docs/` 前缀剥掉），这样 package-skills / App.tsx 的既有读法不变。
 */
function docsListOf(pkg: LoadedPackage): string[] {
  const out = new Set<string>()
  for (const page of pkg.manifest.pages ?? []) {
    if (!page.docs) continue
    out.add(page.docs.startsWith('docs/') ? page.docs.slice('docs/'.length) : page.docs)
  }
  return [...out].sort()
}

/** 新协议的 LoadedPackage → 旧的 PlatformPackageInfo 形状。 */
function toInfo(entry: MergedPackage): PlatformPackageInfo {
  const pkg = entry.pkg
  const manifest = pkg.manifest
  const mergedMatch = [...new Set([...(entry.registry?.match ?? []), ...(manifest.match ?? [])])]
  const info: PlatformPackageInfo = {
    manifest: {
      schemaVersion: manifest.schemaVersion,
      packageId: manifest.packageId,
      displayName: manifest.displayName,
      version: manifest.version,
      platform: manifest.platform,
      sites: manifest.sites,
      // 旧形状：注册表 match 与 manifest match 的并集（host-bridge / package-skills / App.tsx
      // 都按这个读法展示「站点匹配」）；两者都为空时保持 undefined（与旧实现一致）。
      match: mergedMatch.length > 0 ? mergedMatch : manifest.match,
      matchPriority:
        entry.registry && Number.isFinite(entry.registry.matchPriority)
          ? entry.registry.matchPriority
          : manifest.matchPriority,
      pages: (manifest.pages ?? []).map((page) => ({
        id: page.id,
        path: page.path,
        type: page.type,
        docs: page.docs
      })),
      minClientVersion: manifest.minClientVersion,
      runtime: manifest.runtime,
      description: manifest.description
    } as PlatformPackageManifest,
    dir: pkg.dir,
    origin: entry.origin,
    docs: docsListOf(pkg)
  }
  if (entry.registry) {
    info.registry = {
      ...entry.registry,
      packageId: entry.registry.packageId ?? manifest.packageId
    } as PlatformPackageRegistryEntry
  }
  return info
}

/**
 * 列出全部平台包（内置优先，用户本地覆盖同 id），按 packageId 排序。
 * 旧入口 `listPackages()` 的实现。
 */
export function listPackagesFromRoots(roots: PackageRoot[]): PlatformPackageInfo[] {
  return mergedPackages(roots).map(toInfo)
}

/**
 * 按主机名匹配包（旧入口 `matchPackages()` 的收敛实现）。
 *
 * 收敛后的口径（与 site-match.ts 逐条一致）：
 *   - 只认**主机名**：`sites`（站点种类）永不参与匹配（旧实现的 `?? pkg.manifest.sites` 兜底已删除）；
 *   - 主机名归一（M2）、通配语法（M3/M4）由 site-match.ts 的 hostMatchesPattern 裁决；
 *   - `ok=false` 的包（清单 / docs 指针有 error 级问题）不参与 —— 不绕过挂载闸门；
 *   - 排序：matchPriority 降序，同优先级按清单顺序（packageId 升序）；
 *   - 未命中返回空数组（保持旧返回形状）。
 */
export function matchPackagesByHost(hostname: string, roots: PackageRoot[]): PlatformPackageInfo[] {
  const merged = mergedPackages(roots)
  const hits: { info: PlatformPackageInfo; order: number; priority: number }[] = []
  merged.forEach((entry, order) => {
    if (!entry.pkg.ok) return
    const patterns = entry.pkg.matchPatterns
    if (patterns.length === 0) return
    if (!patterns.some((pattern) => hostMatchesPattern(hostname, pattern))) return
    hits.push({
      info: toInfo(entry),
      order,
      priority: matchPriorityOf({
        packageId: entry.pkg.manifest.packageId,
        matchPriority: entry.pkg.matchPriority
      })
    })
  })
  return hits
    .sort((a, b) => b.priority - a.priority || a.order - b.order)
    .map((hit) => hit.info)
}

/**
 * 读包内站点知识文档正文（旧入口 `readPackageDoc()` 的收敛实现）。
 *
 * 收敛后只读**清单声明的页面文档**（loader 解析出的 docsPath，同一真源）：
 * 指针越界的包在 loader 阶段就是 ok=false，不会走到这里；读不到就返回 null，不猜。
 */
export function readPackageDocFromRoots(
  pkgId: string,
  docRel: string,
  roots: PackageRoot[]
): string | null {
  const wanted = docRel.startsWith('docs/') ? docRel : `docs/${docRel}`
  for (const entry of mergedPackages(roots)) {
    if (entry.pkg.manifest.packageId !== pkgId) continue
    for (const page of entry.pkg.pages) {
      if (!page.docs || !page.docsPath) continue
      if (page.docs !== docRel && page.docs !== wanted) continue
      try {
        return fs.readFileSync(page.docsPath, 'utf8')
      } catch {
        return null
      }
    }
  }
  return null
}

/**
 * 平台技能包加载器（IO 层）—— 读一份符合同构最小规范的包，产出可挂载描述。
 *
 * 职责边界：
 *   - 本模块做 IO（读盘 / stat）；**判定**（协议形状 + 站点匹配）在 protocol.ts / site-match.ts；
 *   - 匹配模式来源：**注册表优先、manifest 兜底**（裁决见 stage-1 产物 §7 第 2 条）；
 *     sites 是站点种类，永不参与匹配；
 *   - fail-closed：清单不合规 / 指针悬空 ⇒ 该包标 ok=false，调用方不得挂载。
 *
 * 与既有 electron/main/platform-packages.ts 的关系：既有文件不在本环写集内（stage-1 §6.2
 * 写集冲突登记），本模块是**新增的独立实现**，两者暂不互相调用；接线留给后续环。
 */

import fs from 'node:fs'
import path from 'node:path'
import {
  validatePackageManifest,
  type PackageIssue,
  type PackageIssueSeverity,
  type PackageManifestV1
} from './protocol'

/**
 * docs 指针悬空（清单声明了、包内没有文件）时的级别 —— **按包根来源区分**。
 *
 * 缺省 'error'（fail-closed）：我们自己的内置包与用户本地包，声明了文档就必须有文档。
 * 只有 `optional` 根（随包分发的达比包）降级为 'warning'：达比原包**不随包分发站点知识文档**
 * （manifest 只留指针字符串，runtime.cjs 里也没有内嵌正文），一律判 error 会让整批包永远不可挂载。
 * 降级只影响这一条 issue，**不放宽**任何其它 error（page_path_missing / action_missing_handler / 指针越界等）。
 */
export function missingDocsSeverityFor(origin: string | undefined): PackageIssueSeverity {
  return origin === 'optional' ? 'warning' : 'error'
}

/** 载入选项（只影响上面那一条 docs 悬空级别）。 */
export interface LoadPackageOptions {
  missingDocsSeverity?: PackageIssueSeverity
}

/**
 * 注册表条目（<root>/index.json 的 packages[] 一项）——
 * match / matchPriority 是匹配规则的权威来源；其余字段是发布元数据（旧入口的
 * `PlatformPackageInfo.registry` 字段要整条透出，故此处保留全字段）。
 */
export interface PackageRegistryEntry {
  packageId?: string
  displayName?: string
  version?: string
  channel?: string
  match?: string[]
  matchPriority?: number
  packageUrl?: string
  installedVersion?: string
  installedChannel?: string
  installStatus?: string
}

export interface LoadedPage {
  id: string
  path: string
  type?: string
  /** 站点知识文档指针（相对包根） */
  docs?: string
  /** 解析后的文档绝对路径（docs 声明缺失时为 undefined） */
  docsPath?: string
  /** 文档是否存在于磁盘 */
  docsExists: boolean
  /** 文档字节数（未命中为 0） */
  docsBytes: number
  /** 动作能力 id（双表口径：actions 是处理器表） */
  actions: string[]
  /** 需要准备阶段的能力 id（必须是 actions 的子集） */
  automationActions: string[]
}

export interface LoadedPackage {
  /** 包目录 */
  dir: string
  manifest: PackageManifestV1
  /** 最终生效的匹配模式（注册表优先 / manifest 兜底） */
  matchPatterns: string[]
  /** 最终生效的匹配优先级（非有限数按 0） */
  matchPriority: number
  pages: LoadedPage[]
  issues: PackageIssue[]
  /** 清单与指针全部合规才为 true */
  ok: boolean
}

/**
 * 解析包目录：支持「直布局」（<id>/manifest.json）与「版本化布局」
 * （<id>/current.json → <id>/<version-dir>/manifest.json），另含字典序最大版本的退化路径。
 */
export function resolvePackageDir(root: string, packageId: string): string | null {
  const base = path.join(root, packageId)
  if (!fs.existsSync(base)) return null
  try {
    const current = JSON.parse(fs.readFileSync(path.join(base, 'current.json'), 'utf8')) as {
      dir?: string
    }
    if (current?.dir) {
      const versioned = path.join(base, current.dir)
      if (fs.existsSync(path.join(versioned, 'manifest.json'))) return versioned
    }
  } catch {
    /* current.json 坏掉：走下面的退化路径 */
  }
  if (fs.existsSync(path.join(base, 'manifest.json'))) return base
  let versions: string[] = []
  try {
    versions = fs
      .readdirSync(base, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()
      .reverse()
  } catch {
    return null
  }
  for (const version of versions) {
    if (fs.existsSync(path.join(base, version, 'manifest.json'))) return path.join(base, version)
  }
  return null
}

function statFile(file: string): { exists: boolean; bytes: number } {
  try {
    const stat = fs.statSync(file)
    return { exists: stat.isFile(), bytes: stat.size }
  } catch {
    return { exists: false, bytes: 0 }
  }
}

/**
 * 读取并校验一个包目录。
 *
 * @param dir 包目录（内含 manifest.json）
 * @param registryEntry 该包的注册表条目（若存在）—— match / matchPriority 的权威来源
 */
export function loadPackageDir(
  dir: string,
  registryEntry?: PackageRegistryEntry,
  options?: LoadPackageOptions
): LoadedPackage | null {
  const missingDocsSeverity = options?.missingDocsSeverity ?? 'error'
  const manifestFile = path.join(dir, 'manifest.json')
  let raw: unknown
  try {
    raw = JSON.parse(fs.readFileSync(manifestFile, 'utf8'))
  } catch {
    return null
  }

  const check = validatePackageManifest(raw)
  const issues: PackageIssue[] = [...check.issues]
  if (!check.manifest) {
    return {
      dir,
      manifest: {
        schemaVersion: 1,
        packageId: path.basename(dir),
        displayName: path.basename(dir),
        version: '0.0.0'
      },
      matchPatterns: [],
      matchPriority: 0,
      pages: [],
      issues,
      ok: false
    }
  }

  const manifest = check.manifest

  // 匹配模式：注册表优先、manifest 兜底；sites 永不参与。
  const registryPatterns = (registryEntry?.match ?? []).filter(
    (pattern) => typeof pattern === 'string' && pattern.trim().length > 0
  )
  const manifestPatterns = (manifest.match ?? []).filter(
    (pattern) => typeof pattern === 'string' && pattern.trim().length > 0
  )
  const matchPatterns = registryPatterns.length > 0 ? registryPatterns : manifestPatterns
  const rawPriority = registryEntry?.matchPriority
  const matchPriority = Number.isFinite(rawPriority) ? (rawPriority as number) : (manifest.matchPriority ?? 0)

  const pages: LoadedPage[] = []
  for (const page of manifest.pages ?? []) {
    const actions = page.actions ?? []
    const automationActions = page.automationActions ?? []
    let docsPath: string | undefined
    let docsExists = false
    let docsBytes = 0
    if (page.docs) {
      const resolved = path.resolve(dir, page.docs)
      const root = path.resolve(dir)
      if (resolved !== root && !resolved.startsWith(root + path.sep)) {
        issues.push({
          code: 'docs_pointer_escape',
          severity: 'error',
          detail: `页面 ${page.id} 的 docs 指针越出包目录：${page.docs}`
        })
      } else {
        docsPath = resolved
        const stat = statFile(resolved)
        docsExists = stat.exists
        docsBytes = stat.bytes
        if (!stat.exists) {
          issues.push({
            code: 'docs_missing',
            severity: missingDocsSeverity,
            detail:
              missingDocsSeverity === 'warning'
                ? `页面 ${page.id} 的站点知识文档不存在：${page.docs}（达比原包不随包分发站点知识文档）`
                : `页面 ${page.id} 的站点知识文档不存在：${page.docs}`
          })
        } else if (stat.bytes === 0) {
          issues.push({
            code: 'docs_empty',
            severity: 'warning',
            detail: `页面 ${page.id} 的站点知识文档为空：${page.docs}`
          })
        }
      }
    }
    pages.push({
      id: page.id,
      path: page.path,
      type: page.type,
      docs: page.docs,
      docsPath,
      docsExists,
      docsBytes,
      actions,
      automationActions
    })
  }

  if (manifest.runtime) {
    const runtimeFile = path.resolve(dir, manifest.runtime)
    if (!statFile(runtimeFile).exists) {
      issues.push({
        code: 'runtime_missing',
        severity: 'error',
        detail: `声明的运行时入口不存在：${manifest.runtime}`
      })
    }
  }

  const ok = !issues.some((issue) => issue.severity === 'error')
  return { dir, manifest, matchPatterns, matchPriority, pages, issues, ok }
}

/** 读包目录里清单声明的 packageId（读不出就回目录名）。 */
function manifestPackageId(dir: string): string | null {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')) as {
      packageId?: unknown
    }
    return typeof raw?.packageId === 'string' && raw.packageId.trim().length > 0
      ? raw.packageId
      : null
  } catch {
    return null
  }
}

/** 扫描一个根目录下的全部包（直布局 + 版本化布局），跳过读不出清单的目录。 */
export function loadPackagesFromRoot(
  root: string,
  registry?: Map<string, PackageRegistryEntry>,
  options?: LoadPackageOptions
): LoadedPackage[] {
  const out: LoadedPackage[] = []
  let entries: string[] = []
  try {
    entries = fs.readdirSync(root)
  } catch {
    return out
  }
  for (const id of entries) {
    if (id === 'index.json' || id === 'index.json.prev' || id === 'retry-state.json') continue
    const dir = resolvePackageDir(root, id)
    if (!dir) continue
    // 注册表按 **清单里的 packageId** 取（版本化布局下目录名 ≠ packageId）；
    // 取不到再回落到目录名。
    const registryEntry = registry?.get(manifestPackageId(dir) ?? id) ?? registry?.get(id)
    const loaded = loadPackageDir(dir, registryEntry, options)
    if (loaded) out.push(loaded)
  }
  return out
}

/** 读根注册表 index.json 的 packages[]（match / matchPriority 的权威来源）。 */
export function readPackageRegistry(root: string): Map<string, PackageRegistryEntry> {
  const map = new Map<string, PackageRegistryEntry>()
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(root, 'index.json'), 'utf8')) as {
      packages?: PackageRegistryEntry[]
    }
    for (const entry of raw?.packages ?? []) {
      if (entry && typeof entry === 'object') {
        const id = entry.packageId
        if (id) map.set(id, { ...entry, packageId: id })
      }
    }
  } catch {
    /* 没有注册表 = 无注册表级模式 */
  }
  return map
}

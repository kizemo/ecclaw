import { paths } from './paths'
import { readSettings, writeSettings } from './openclaw-config'
import {
  listPackagesFromRoots,
  matchPackagesByHost,
  readPackageDocFromRoots,
  type PackageRoot
} from './platform-package/adapter'
import {
  listOptionalPackagesFromRoots,
  readEnabledOptionalPackageIds,
  withOptionalPackageEnabled,
  type OptionalRoot
} from './platform-package/optional-packages'
import type { OptionalPackageInfo, PlatformPackageInfo } from '../shared/types'

/**
 * 平台技能包（platform-package）旧入口 —— **C56 环 3 已收敛为适配层**。
 *
 * 历史：本文件曾自带「目录扫描 + 匹配语义」两套实现（把 `sites` 当域名用），
 * 与新协议 electron/main/platform-package/{loader,site-match,mount}.ts 并行分叉。
 * 现状：**扫描 / 校验真源 = loader.ts，匹配真源 = site-match.ts**，
 * 本文件只做「新协议结果 ↔ 旧返回形状」的映射（实现在 platform-package/adapter.ts，
 * 拆成纯模块是为了让无 electron 的自测也能直接验证收敛结果）。
 *
 * 对外形状一字未变：
 *   listPackages()     —— 全部包（内置优先，本地覆盖同 id），按 packageId 排序；
 *   matchPackages(host)—— 按主机名匹配的包（sites 不参与；ok=false 的包不参与）；
 *   readPackageDoc()   —— 读包内清单声明的站点知识文档正文。
 *
 * 协议对齐 dabi 的 platform-packages：
 *   <root>/index.json                            —— 注册表（match[] / matchPriority 在这里）
 *   <root>/<packageId>/manifest.json            —— 直接布局
 *   <root>/<packageId>/current.json            —— 版本化布局（指向 <version-dir>）
 *   <root>/<packageId>/<version-dir>/manifest.json
 *
 * manifest 字段：packageId / displayName / version / platform / sites /
 *                pages[] / minClientVersion / runtime
 * 注册表字段：match[] / matchPriority / channel / packageUrl / installStatus
 * 包内 docs/ 存放站点知识文档（供 agent 阅读的站点操作说明）。
 *
 * 实测（2026-11-01，见 docs/逆向分析补充-平台包协议实证-2026-11-01.md）：
 * 真实 dabi 的 manifest.json **不含** match / matchPriority，二者在根目录 index.json 的
 * packages[] 里。ecclaw 因此以注册表为匹配规则的权威来源，manifest.match 仅作自有扩展兼容。
 */

/**
 * 包根目录（顺序 = 优先级顺序，后者的同 id 包覆盖前者）：
 *   bundled（内置） < optional（随包分发、**仅已勾选启用**） < local（用户本地）
 *
 * 可选包默认全部未启用 ⇒ 未勾选任何包时本数组与改动前逐字一致，老用户升级行为不变。
 * 勾选后同 id 的可选包会**覆盖内置包**（内置 1688 / douyin / taobao 与达比包同 id）。
 *
 * 导出给 host-service 用：站点匹配 / 挂载闸门必须走**同一条**根链，否则已勾选的可选包
 * 进得了包清单却进不了挂载面。
 */
export function packageRoots(): PackageRoot[] {
  const roots: PackageRoot[] = [{ root: paths.bundledPackagesDir(), origin: 'bundled' }]
  const enabled = readEnabledOptionalPackageIds(readSettings())
  if (enabled.length > 0) {
    roots.push({ root: paths.optionalPackagesDir(), origin: 'optional', onlyPackageIds: enabled })
  }
  roots.push({ root: paths.localPackagesDir(), origin: 'local' })
  return roots
}

/** 列出全部平台包：内置优先，用户本地覆盖同 id */
export function listPackages(): PlatformPackageInfo[] {
  return listPackagesFromRoots(packageRoots())
}

/**
 * 按站点主机名匹配包（收敛后与 site-match.ts 同一真源）。
 * sites 是站点种类、永不参与匹配；ok=false 的包不参与（不绕过挂载闸门）。
 */
export function matchPackages(hostname: string): PlatformPackageInfo[] {
  return matchPackagesByHost(hostname, packageRoots())
}

/** 读取包内清单声明的站点知识文档正文 */
export function readPackageDoc(pkgId: string, docRel: string): string | null {
  return readPackageDocFromRoots(pkgId, docRel, packageRoots())
}

/** 可选包根（平台包 + 业务包；业务包格式不同，只用于清单呈现，不进包根优先级链）。 */
function optionalRoots(): OptionalRoot[] {
  return [
    { root: paths.optionalPackagesDir(), kind: 'platform' },
    { root: paths.optionalBusinessPackagesDir(), kind: 'business' }
  ]
}

/**
 * 列出全部可选包（**含未启用**），按 packageId 升序 —— 界面勾选与能力目录呈现的数据源。
 * 刻意不做启用过滤：过滤掉就看不到「还能勾哪些」。
 */
export function listOptionalPackages(): OptionalPackageInfo[] {
  const bundledIds = listPackagesFromRoots([{ root: paths.bundledPackagesDir(), origin: 'bundled' }]).map(
    (pkg) => pkg.manifest.packageId
  )
  return listOptionalPackagesFromRoots(
    optionalRoots(),
    readEnabledOptionalPackageIds(readSettings()),
    bundledIds
  )
}

/**
 * 勾选 / 停用单个可选包，返回刷新后的全量列表。
 * 未知 packageId 直接拒绝 —— 不把垃圾 id 写进设置（fail-closed）。
 * `ok=false` 的包**不允许启用**：启用后它会顶掉同 id 的内置包，把本来能用的站点变成不能用。
 */
export function setOptionalPackageEnabled(packageId: string, enabled: boolean): OptionalPackageInfo[] {
  const known = listOptionalPackages().find((pkg) => pkg.packageId === packageId)
  if (!known) throw new Error(`未知的可选包：${packageId}`)
  if (enabled && !known.ok) {
    const reason = known.issues
      .filter((issue) => issue.severity === 'error')
      .map((issue) => issue.detail)
      .join('；')
    throw new Error(`可选包 ${packageId} 不可挂载，不能启用：${reason || '清单校验未通过'}`)
  }
  writeSettings(withOptionalPackageEnabled(readSettings(), packageId, enabled))
  return listOptionalPackages()
}

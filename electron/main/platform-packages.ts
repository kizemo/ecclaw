import { paths } from './paths'
import {
  listPackagesFromRoots,
  matchPackagesByHost,
  readPackageDocFromRoots,
  type PackageRoot
} from './platform-package/adapter'
import type { PlatformPackageInfo } from '../shared/types'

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

/** 包根目录（内置 + 用户本地；顺序 = 优先级顺序，后者的同 id 包覆盖前者）。 */
function packageRoots(): PackageRoot[] {
  return [
    { root: paths.bundledPackagesDir(), origin: 'bundled' },
    { root: paths.localPackagesDir(), origin: 'local' }
  ]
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

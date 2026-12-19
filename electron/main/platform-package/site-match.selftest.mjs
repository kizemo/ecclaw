// 平台技能包协议 / 站点匹配自测（C55 环 2 · Y2-1）
//
// 用法：node electron/main/platform-package/site-match.selftest.mjs
//
// 纪律：
//   - 零依赖（只用 node 内置）；不写盘、不删盘、不联网、不起进程；
//   - 只读仓内 __fixtures__ 夹具包；
//   - 断言口径逐条对应 docs/relay/stage-1-c55-inventory.md §2 的 M1–M8 与 §5 的 Y2-1；
//   - 本文件是**链内新增自测**，不并入 L1 跑批套件（L1 套件数 / 断言基线不变）。
//
// 说明（为什么用 node 内置 type stripping 直吃 .ts）：
//   仓内 TS 模块之间用无扩展名的相对导入（'./protocol'），这是 electron-vite /
//   tsc(bundler) 的写法；node 的 ESM 解析要求显式扩展名，故这里挂一个 resolve 钩子，
//   把 './xxx' 映射到 './xxx.ts'。生产代码保持仓内写法不变。

import { registerHooks } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('./') && !/\.[a-z]+$/i.test(specifier)) {
      try {
        return nextResolve(`${specifier}.ts`, context)
      } catch {
        /* 落到默认解析 */
      }
    }
    return nextResolve(specifier, context)
  }
})

const HERE = path.dirname(fileURLToPath(import.meta.url))
const FIXTURES = path.join(HERE, '__fixtures__')

const { validatePackageManifest, CAPABILITY_ID_RE } = await import('./protocol.ts')
const {
  normalizeHost,
  hostGlobToRegExp,
  hostMatchesPattern,
  resolvePackagesForUrl,
  resolveMountedPackage
} = await import('./site-match.ts')
const { loadPackageDir, resolvePackageDir } = await import('./loader.ts')

const results = []
function check(name, ok, detail) {
  results.push({ name, ok: Boolean(ok), detail: detail ?? '' })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` · ${detail}` : ''}`)
}
function eq(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  check(name, ok, ok ? String(JSON.stringify(actual)) : `got=${JSON.stringify(actual)} want=${JSON.stringify(expected)}`)
}

/* ---------------- M1：只接受 http / https ---------------- */
const apex = { packageId: 'p-apex', match: ['taobao.com', '*.taobao.com'] }
check('M1 http URL 命中', resolvePackagesForUrl('http://taobao.com/x', [apex]).length === 1)
check('M1 https URL 命中', resolvePackagesForUrl('https://taobao.com/x', [apex]).length === 1)
check('M1 ftp 协议不命中', resolvePackagesForUrl('ftp://taobao.com/x', [apex]).length === 0)
check('M1 file 协议不命中', resolvePackagesForUrl('file:///taobao.com/x', [apex]).length === 0)
check('M1 javascript 协议不命中', resolvePackagesForUrl('javascript:taobao.com', [apex]).length === 0)
check('M1 非法 URL 字符串不命中且不抛', resolvePackagesForUrl('not-a-url', [apex]).length === 0)

/* ---------------- M2：主机名归一 ---------------- */
check('M2 大写主机名归一后命中', resolvePackagesForUrl('https://TAOBAO.COM/x', [apex]).length === 1)
check('M2 尾点归一后命中', resolvePackagesForUrl('https://taobao.com./x', [apex]).length === 1)
eq('M2 normalizeHost 归一结果', normalizeHost('  Taobao.COM.  '), 'taobao.com')

/* ---------------- M3 / M4：通配与全等 ---------------- */
check('M3 apex 全等命中', resolvePackagesForUrl('https://taobao.com/', [apex]).length === 1)
check('M3 子域命中 *.taobao.com', resolvePackagesForUrl('https://sell.taobao.com/', [apex]).length === 1)
check('M4 apex 不被 *.taobao.com 命中',
  resolvePackagesForUrl('https://taobao.com/', [{ packageId: 'p', match: ['*.taobao.com'] }]).length === 0)
check('M3 中段通配命中',
  resolvePackagesForUrl('https://shop-1.taobao.com/', [{ packageId: 'p', match: ['shop-*.taobao.com'] }]).length === 1)
check('M3 通配大小写不敏感',
  resolvePackagesForUrl('https://SHOP-1.TAOBAO.COM/', [{ packageId: 'p', match: ['shop-*.taobao.com'] }]).length === 1)
check('M3 hostMatchesPattern 直调', hostMatchesPattern('a.taobao.com', '*.taobao.com') === true)
check('M3 hostGlobToRegExp 锚定', hostGlobToRegExp('*.taobao.com').source === '^.*\\.taobao\\.com$')

/* ---------------- M5 / M6：优先级与次序 ---------------- */
const low = { packageId: 'p-low', match: ['taobao.com'], matchPriority: 10 }
const high = { packageId: 'p-high', match: ['taobao.com'], matchPriority: 30 }
eq('M5 优先级高者在前',
  resolvePackagesForUrl('https://taobao.com/', [low, high]).map((p) => p.packageId),
  ['p-high', 'p-low'])
eq('M5 同优先级按传入顺序',
  resolvePackagesForUrl('https://taobao.com/', [low, { ...low, packageId: 'p-second' }]).map((p) => p.packageId),
  ['p-low', 'p-second'])
eq('M6 缺省 matchPriority 按 0',
  resolvePackagesForUrl('https://taobao.com/', [{ packageId: 'p-none', match: ['taobao.com'] }, low]).map((p) => p.packageId),
  ['p-low', 'p-none'])
eq('M6 非有限 matchPriority 按 0',
  resolvePackagesForUrl('https://taobao.com/', [{ packageId: 'p-nan', match: ['taobao.com'], matchPriority: Number.NaN }, low]).map((p) => p.packageId),
  ['p-low', 'p-nan'])

/* ---------------- M7：未命中 fail-closed ---------------- */
check('M7 未命中返回空数组', resolvePackagesForUrl('https://example.org/', [apex]).length === 0)
check('M7 空 match 数组不命中', resolvePackagesForUrl('https://taobao.com/', [{ packageId: 'p', match: [] }]).length === 0)
check('M7 sites 永不参与匹配（只有 sites 无 match ⇒ 不命中）',
  resolvePackagesForUrl('https://taobao.com/', [{ packageId: 'p', sites: ['taobao.com'] }]).length === 0)
check('M7 URL 带端口仍按 hostname 命中',
  resolvePackagesForUrl('https://taobao.com:8443/x', [apex]).length === 1)

/* ---------------- 挂载：站点匹配 → 动作集合 ---------------- */
const mountable = [{
  packageId: 'pkg-a',
  match: ['taobao.com'],
  matchPriority: 10,
  pages: [
    { id: 'a:detail', actions: ['taobao.product.exportSkuList', 'taobao.product.readDetail'] },
    { id: 'a:shop', actions: ['taobao.shop.exportProfile'], automationActions: ['taobao.shop.exportProfile'] }
  ]
}]
const mounted = resolveMountedPackage('https://taobao.com/', mountable)
check('挂载：命中包返回 packageId', mounted?.packageId === 'pkg-a', mounted ? mounted.packageId : 'null')
eq('挂载：能力集合去重且排序',
  mounted?.capabilities,
  ['taobao.product.exportSkuList', 'taobao.product.readDetail', 'taobao.shop.exportProfile'])
check('挂载：未命中返回 null（fail-closed）', resolveMountedPackage('https://example.org/', mountable) === null)
check('挂载：多包竞争时优先级最高者胜出',
  resolveMountedPackage('https://taobao.com/', [
    { packageId: 'pkg-low', match: ['taobao.com'], matchPriority: 10 },
    { packageId: 'pkg-high', match: ['taobao.com'], matchPriority: 30 }
  ])?.packageId === 'pkg-high')

/* ---------------- 协议形状判定 ---------------- */
const validManifest = {
  schemaVersion: 1,
  packageId: 'ecclaw-fixture',
  displayName: '夹具包',
  version: '1.0.0',
  sites: ['fixture'],
  match: ['fixture.example.com'],
  matchPriority: 10,
  pages: [{ id: 'fixture:detail', path: 'detail', type: 'product', docs: 'docs/detail.md', actions: ['fixture.product.readDetail'] }]
}
check('协议：合法清单 ok', validatePackageManifest(validManifest).ok === true)
check('协议：schemaVersion 非 1 判红',
  validatePackageManifest({ ...validManifest, schemaVersion: 2 }).issues.some((i) => i.code === 'schema_version_unsupported'))
check('协议：packageId 非法字符判红',
  validatePackageManifest({ ...validManifest, packageId: 'bad id!' }).issues.some((i) => i.code === 'package_id_invalid'))
check('协议：version 非 semver 判红',
  validatePackageManifest({ ...validManifest, version: '1.0' }).issues.some((i) => i.code === 'version_not_semver'))
check('协议：page 缺 path 判红',
  validatePackageManifest({ ...validManifest, pages: [{ id: 'x' }] }).issues.some((i) => i.code === 'page_path_missing'))
check('协议：能力 id 非点分三段判红',
  validatePackageManifest({ ...validManifest, pages: [{ id: 'x', path: 'x', actions: ['a.b'] }] })
    .issues.some((i) => i.code === 'capability_id_invalid'))
check('协议：automationActions 缺 actions 处理器判红（双表口径）',
  validatePackageManifest({
    ...validManifest,
    pages: [{ id: 'x', path: 'x', actions: [], automationActions: ['a.b.c'] }]
  }).issues.some((i) => i.code === 'action_missing_handler'))
check('协议：page 无 docs 只记 warning 不阻断',
  validatePackageManifest({ ...validManifest, pages: [{ id: 'x', path: 'x' }] }).ok === true &&
  validatePackageManifest({ ...validManifest, pages: [{ id: 'x', path: 'x' }] })
    .issues.some((i) => i.code === 'page_docs_missing' && i.severity === 'warning'))
check('协议：match 非字符串数组判红',
  validatePackageManifest({ ...validManifest, match: [1, 2] }).issues.some((i) => i.code === 'match_invalid'))
check('协议：能力 id 正则接受三段形态', CAPABILITY_ID_RE.test('taobao.product.exportSkuList') === true)

/* ---------------- 加载器 ---------------- */
const loaded = loadPackageDir(path.join(FIXTURES, 'valid-package'))
check('加载器：合法夹具包 ok', loaded?.ok === true, loaded ? loaded.issues.map((i) => i.code).join(',') : 'null')
eq('加载器：matchPatterns 取自 manifest', loaded?.matchPatterns, ['fixture.example.com', '*.fixture.example.com'])
eq('加载器：matchPriority 取自 manifest', loaded?.matchPriority, 10)
check('加载器：站点知识文档存在且非空',
  (loaded?.pages ?? []).every((p) => p.docsExists && p.docsBytes > 0),
  (loaded?.pages ?? []).map((p) => `${p.id}:${p.docsBytes}B`).join(' '))
const registered = loadPackageDir(path.join(FIXTURES, 'valid-package'), {
  match: ['registry.example.com'],
  matchPriority: 30
})
eq('加载器：注册表 match 覆盖 manifest（注册表优先）', registered?.matchPatterns, ['registry.example.com'])
eq('加载器：注册表 matchPriority 覆盖 manifest', registered?.matchPriority, 30)
const broken = loadPackageDir(path.join(FIXTURES, 'broken-package'))
check('加载器：docs 指针悬空 ⇒ ok=false',
  broken?.ok === false && broken.issues.some((i) => i.code === 'docs_missing'),
  broken ? broken.issues.map((i) => i.code).join(',') : 'null')
check('加载器：双表缺失 ⇒ ok=false',
  broken?.issues.some((i) => i.code === 'action_missing_handler') === true)
const versionedDir = resolvePackageDir(FIXTURES, 'versioned-package')
check('加载器：版本化布局按 current.json 解析',
  Boolean(versionedDir) && versionedDir.endsWith(path.join('versioned-package', 'stable-1.0.0')),
  versionedDir ?? 'null')
const versioned = versionedDir ? loadPackageDir(versionedDir) : null
check('加载器：版本化夹具包 ok', versioned?.ok === true && versioned.manifest.packageId === 'ecclaw-fixture-versioned')

/* ---------------- 汇总 ---------------- */
const failed = results.filter((r) => !r.ok)
console.log(`\n=== c55 platform-package selftest: ${results.length - failed.length}/${results.length} PASS, FAIL=${failed.length} ===`)
process.exit(failed.length === 0 ? 0 : 1)

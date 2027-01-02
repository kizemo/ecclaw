/**
 * 可选包门控自测（离线、零依赖、不联网、不起 electron 进程）。
 *
 * 第一段 · 纯逻辑（optional-packages.ts + adapter.ts）：
 *   1. 启用状态解析：缺省 / 形状不对 ⇒ 空（默认全部未启用）；
 *   2. 勾选 / 停用 patch：只增删目标 id，其余保留，落在 optionalPackages.enabled；
 *   3. 可选包清单：平台包 + 业务包都列得出（含未启用），enabled 随设置变；
 *   4. onlyPackageIds 门控：只留指定 id；空数组 = 一个都不留；undefined = 不过滤；
 *   5. 优先级：bundled < optional < local（local 仍可覆盖同 id 可选包）；
 *   6. minClientVersion：ecclaw 不做版本比较 —— 声明 99.0.0 的包照样 ok=true；
 *   7. fail-closed 不被绕过：ok=false 的包不参与站点匹配；
 *   7b. docs 悬空级别**按根来源区分**：optional 根降为 warning（b 可挂载），
 *       bundled / local 根仍是 error（bundled-broken 不参与匹配），
 *       其它 error 一律不放宽（d 的 action_missing_handler 仍 ok=false）。
 *
 * 第二段 · 真实接线（platform-packages.ts，electron 用 data: URL 桩，env 覆盖四个根）：
 *   8. 默认未启用 ⇒ 包根与改动前一致（无 optional）；
 *   9. 勾选后落盘 ecclaw-settings.json，包进包根并可匹配；业务包**不**进平台包面；
 *  10. 优先级链：optional 覆盖 bundled、local 覆盖 optional；
 *  11. 未知 packageId 拒绝且不写脏设置；停用后回到默认。
 *
 * 跑法：node electron/main/platform-package/optional-packages.selftest.mjs
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { registerHooks } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const FIX = 'C:/Temp/ecclaw-verify/optional-selftest-fixtures'
const USER_DATA = path.join(FIX, 'user-data')
const REPO_ROOT = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))))

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'electron') {
      const stub =
        'export const app = { getPath: () => ' +
        JSON.stringify(USER_DATA) +
        ', getAppPath: () => ' +
        JSON.stringify(REPO_ROOT) +
        ' }'
      return { url: 'data:text/javascript,' + encodeURIComponent(stub), shortCircuit: true }
    }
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
const optional = await import(pathToFileURL(path.join(HERE, 'optional-packages.ts')).href)
const adapter = await import(pathToFileURL(path.join(HERE, 'adapter.ts')).href)

fs.rmSync(FIX, { recursive: true, force: true })

function writeFile(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text, 'utf8')
}

/** 能力 id 必须是点分三段（protocol.ts 的 CAPABILITY_ID_RE） */
const CAP = 'demo.home.read'

/** 写一个版本化布局的平台包（<root>/<id>/current.json → <root>/<id>/<dir>/manifest.json） */
function writePlatformPackage(root, id, opts = {}) {
  const version = opts.version ?? '1.0.0'
  const dir = `stable-${version}-${id}`
  const base = path.join(root, id)
  writeFile(path.join(base, 'current.json'), JSON.stringify({ version, channel: 'stable', dir }, null, 2))
  const manifest = {
    schemaVersion: 1,
    packageId: id,
    displayName: opts.displayName ?? id,
    version,
    pages: opts.pages ?? [{ id: 'home', path: '/', actions: [CAP] }]
  }
  if (opts.minClientVersion) manifest.minClientVersion = opts.minClientVersion
  if (opts.runtime) manifest.runtime = opts.runtime
  writeFile(path.join(base, dir, 'manifest.json'), JSON.stringify(manifest, null, 2))
  for (const page of manifest.pages) {
    if (page.docs && opts.withDocs !== false) writeFile(path.join(base, dir, page.docs), `# ${id} ${page.id}\n`)
  }
  if (opts.runtime) writeFile(path.join(base, dir, opts.runtime), 'module.exports = {}\n')
  return dir
}

function writeRegistry(root, entries) {
  writeFile(path.join(root, 'index.json'), JSON.stringify({ packages: entries }, null, 2))
}

const PLATFORM_ROOT = path.join(FIX, 'platform-optional')
const BUSINESS_ROOT = path.join(FIX, 'business-optional')
const BUNDLED_ROOT = path.join(FIX, 'bundled')
const LOCAL_ROOT = path.join(FIX, 'local')
const EMPTY_ROOT = path.join(FIX, 'empty')
const MISSING_ROOT = path.join(FIX, 'does-not-exist')
fs.mkdirSync(EMPTY_ROOT, { recursive: true })

// 平台包根：a（正常）、b（docs 指针悬空）、c（声明 minClientVersion 99.0.0）、
// d（真 error：automationActions 里的能力缺 actions 处理器）
writePlatformPackage(PLATFORM_ROOT, 'a', {
  pages: [{ id: 'home', path: '/', docs: 'docs/home.md', actions: [CAP] }]
})
writePlatformPackage(PLATFORM_ROOT, 'b', {
  pages: [{ id: 'home', path: '/', docs: 'docs/missing.md', actions: [CAP] }],
  withDocs: false
})
writePlatformPackage(PLATFORM_ROOT, 'c', { minClientVersion: '99.0.0' })
writePlatformPackage(PLATFORM_ROOT, 'd', {
  pages: [{ id: 'home', path: '/', actions: ['demo.other.read'], automationActions: [CAP] }]
})
writeRegistry(PLATFORM_ROOT, [
  { packageId: 'a', match: ['a.example.com'], matchPriority: 10, channel: 'stable' },
  { packageId: 'b', match: ['b.example.com'], matchPriority: 10, channel: 'stable' },
  { packageId: 'c', match: ['c.example.com'], matchPriority: 10, channel: 'stable' },
  { packageId: 'd', match: ['d.example.com'], matchPriority: 10, channel: 'stable' }
])

// 业务包根：达比业务包格式（无 schemaVersion / pages）
writeFile(
  path.join(BUSINESS_ROOT, '1.0.0-abc', 'manifest.json'),
  JSON.stringify(
    {
      packageId: 'biz-one',
      version: '1.0.0',
      packageFormatVersion: '2',
      hostApiVersion: '1',
      runtime: 'runtime.cjs',
      toolContractHash: 'deadbeef'
    },
    null,
    2
  )
)
writeFile(path.join(BUSINESS_ROOT, '1.0.0-abc', 'runtime.cjs'), 'module.exports = {}\n')
writeFile(path.join(BUSINESS_ROOT, '1.0.0-abc', 'tool-contract.json'), '{}\n')

// 内置根 / 本地根：各放一个与可选包同 id 的 a（验优先级）+ 一个独有包（验 origin 可见性）
// 内置根另放一个 docs 悬空包（验「降级只给 optional 根」这条边界）
writePlatformPackage(BUNDLED_ROOT, 'a', { version: '0.1.0', displayName: 'bundled-a' })
writePlatformPackage(BUNDLED_ROOT, 'bundled-only', { version: '0.1.0' })
writePlatformPackage(BUNDLED_ROOT, 'bundled-broken', {
  version: '0.1.0',
  pages: [{ id: 'home', path: '/', docs: 'docs/missing.md', actions: [CAP] }],
  withDocs: false
})
writeRegistry(BUNDLED_ROOT, [
  { packageId: 'a', match: ['a.example.com'], matchPriority: 10 },
  { packageId: 'bundled-broken', match: ['broken.example.com'], matchPriority: 10 }
])
writePlatformPackage(LOCAL_ROOT, 'a', { version: '9.9.9', displayName: 'local-a' })
writePlatformPackage(LOCAL_ROOT, 'local-only', { version: '9.9.9' })
writeRegistry(LOCAL_ROOT, [{ packageId: 'a', match: ['a.example.com'], matchPriority: 10 }])

const results = []
function check(name, fn) {
  fn()
  results.push(name)
  console.log('  ok  ' + name)
}

console.log('optional-packages.selftest · 第一段（纯逻辑）')

check('默认未启用：空 settings / 形状不对都回空数组', () => {
  assert.deepEqual(optional.readEnabledOptionalPackageIds({}), [])
  assert.deepEqual(optional.readEnabledOptionalPackageIds({ optionalPackages: {} }), [])
  assert.deepEqual(optional.readEnabledOptionalPackageIds({ optionalPackages: { enabled: 'a' } }), [])
  assert.deepEqual(optional.readEnabledOptionalPackageIds({ optionalPackages: { enabled: ['a', '', 3, 'a'] } }), ['a'])
})

check('勾选 / 停用 patch：只增删目标 id，其余保留', () => {
  const s0 = { optionalPackages: { enabled: ['a', 'b'] }, other: 1 }
  const on = optional.withOptionalPackageEnabled(s0, 'c', true)
  assert.deepEqual(on, { optionalPackages: { enabled: ['a', 'b', 'c'] } })
  const off = optional.withOptionalPackageEnabled(s0, 'a', false)
  assert.deepEqual(off, { optionalPackages: { enabled: ['b'] } })
  const again = optional.withOptionalPackageEnabled(s0, 'b', true)
  assert.deepEqual(again, { optionalPackages: { enabled: ['a', 'b'] } })
})

check('清单列全（含未启用），enabled 跟随设置', () => {
  const roots = [
    { root: PLATFORM_ROOT, kind: 'platform' },
    { root: BUSINESS_ROOT, kind: 'business' }
  ]
  const all = optional.listOptionalPackagesFromRoots(roots, [])
  assert.deepEqual(all.map((p) => p.packageId), ['a', 'b', 'biz-one', 'c', 'd'])
  assert.ok(all.every((p) => p.enabled === false))
  const some = optional.listOptionalPackagesFromRoots(roots, ['a', 'biz-one'])
  assert.deepEqual(some.filter((p) => p.enabled).map((p) => p.packageId), ['a', 'biz-one'])
  const biz = some.find((p) => p.packageId === 'biz-one')
  assert.equal(biz.kind, 'business')
  assert.equal(biz.ok, true)
  assert.equal(biz.packageFormatVersion, '2')
  assert.deepEqual(biz.pages, [])
})

check('可选根 docs 悬空降为 warning（b 可挂载）；真 error 的 d 仍 ok=false；正常包 ok=true', () => {
  const all = optional.listOptionalPackagesFromRoots([{ root: PLATFORM_ROOT, kind: 'platform' }], [])
  // b：docs 指针悬空，但根来源是 optional ⇒ 只有 warning，无 error ⇒ ok=true
  const b = all.find((p) => p.packageId === 'b')
  assert.equal(b.ok, true)
  assert.ok(
    b.issues.some((i) => i.code === 'docs_missing' && i.severity === 'warning'),
    'b 必须带 docs_missing(warning)'
  )
  assert.deepEqual(
    b.issues.filter((i) => i.severity === 'error'),
    [],
    'b 不得带任何 error'
  )
  // d：automationActions 里的能力缺 actions 处理器 ⇒ 降级不放宽这条 ⇒ 仍 ok=false
  const d = all.find((p) => p.packageId === 'd')
  assert.equal(d.ok, false)
  assert.ok(
    d.issues.some((i) => i.code === 'action_missing_handler' && i.severity === 'error'),
    'd 必须带 action_missing_handler(error)'
  )
  const a = all.find((p) => p.packageId === 'a')
  assert.equal(a.ok, true)
  assert.deepEqual(a.match, ['a.example.com'])
  assert.equal(a.pages[0].docs, 'docs/home.md')
  assert.deepEqual(a.pages[0].actions, [CAP])
})

check('降级只给 optional 根：内置根同形状的 docs 悬空仍是 error', () => {
  const bundled = adapter.listPackagesFromRoots([{ root: BUNDLED_ROOT, origin: 'bundled' }])
  const broken = bundled.find((p) => p.manifest.packageId === 'bundled-broken')
  assert.ok(broken, 'bundled-broken 必须列得出来')
  // 匹配面口径：ok=false 的包不参与匹配（bundled 根不做降级）—— 若降级漏到 bundled，它会命中
  assert.deepEqual(
    adapter.matchPackagesByHost('broken.example.com', [{ root: BUNDLED_ROOT, origin: 'bundled' }]),
    []
  )
})

check('minClientVersion 不构成拦点：声明 99.0.0 的包照样 ok=true', () => {
  const all = optional.listOptionalPackagesFromRoots([{ root: PLATFORM_ROOT, kind: 'platform' }], [])
  const c = all.find((p) => p.packageId === 'c')
  assert.equal(c.minClientVersion, '99.0.0')
  assert.equal(c.ok, true)
})

check('onlyPackageIds 门控：只留指定 id / 空数组一个不留 / undefined 不过滤', () => {
  const only = (ids) =>
    adapter
      .listPackagesFromRoots([{ root: PLATFORM_ROOT, origin: 'optional', onlyPackageIds: ids }])
      .map((p) => p.manifest.packageId)
  assert.deepEqual(only(['a', 'c']), ['a', 'c'])
  assert.deepEqual(only([]), [])
  assert.deepEqual(
    adapter
      .listPackagesFromRoots([{ root: PLATFORM_ROOT, origin: 'optional' }])
      .map((p) => p.manifest.packageId),
    ['a', 'b', 'c', 'd']
  )
})

check('优先级：bundled < optional < local（local 仍可覆盖同 id 可选包）', () => {
  const roots = [
    { root: BUNDLED_ROOT, origin: 'bundled' },
    { root: PLATFORM_ROOT, origin: 'optional', onlyPackageIds: ['a'] },
    { root: LOCAL_ROOT, origin: 'local' }
  ]
  const merged = adapter.listPackagesFromRoots(roots)
  const a = merged.find((p) => p.manifest.packageId === 'a')
  assert.equal(a.origin, 'local')
  assert.equal(a.manifest.version, '9.9.9')
  const noLocal = adapter.listPackagesFromRoots(roots.slice(0, 2))
  const a2 = noLocal.find((p) => p.manifest.packageId === 'a')
  assert.equal(a2.origin, 'optional')
  assert.equal(a2.manifest.version, '1.0.0')
})

check('未启用的包不进匹配面；降级后 b 可匹配；真 error 的 d 即使启用也不参与匹配', () => {
  const enabledOnlyA = [{ root: PLATFORM_ROOT, origin: 'optional', onlyPackageIds: ['a'] }]
  assert.deepEqual(
    adapter.matchPackagesByHost('b.example.com', enabledOnlyA).map((p) => p.manifest.packageId),
    []
  )
  assert.deepEqual(
    adapter.matchPackagesByHost('a.example.com', enabledOnlyA).map((p) => p.manifest.packageId),
    ['a']
  )
  // b 在 optional 根已降级为 warning ⇒ 勾选后照常命中
  const withB = [{ root: PLATFORM_ROOT, origin: 'optional', onlyPackageIds: ['a', 'b'] }]
  assert.deepEqual(
    adapter.matchPackagesByHost('b.example.com', withB).map((p) => p.manifest.packageId),
    ['b']
  )
  // d 有真 error（action_missing_handler）⇒ 降级不放宽它 ⇒ 勾选也不参与匹配
  const withD = [{ root: PLATFORM_ROOT, origin: 'optional', onlyPackageIds: ['d'] }]
  assert.deepEqual(
    adapter.matchPackagesByHost('d.example.com', withD).map((p) => p.manifest.packageId),
    []
  )
})

check('根目录不存在不抛错', () => {
  assert.deepEqual(optional.listOptionalPackagesFromRoots([{ root: MISSING_ROOT, kind: 'platform' }], []), [])
  assert.deepEqual(adapter.listPackagesFromRoots([{ root: MISSING_ROOT, origin: 'optional' }]), [])
})

// ---------------- 第二段：真实接线（electron 桩 + env 覆盖四个根） ----------------
console.log('optional-packages.selftest · 第二段（platform-packages.ts 真实接线）')

process.env.ECCLAW_PACKAGES_DIR = BUNDLED_ROOT
process.env.ECCLAW_LOCAL_PACKAGES_DIR = LOCAL_ROOT
process.env.ECCLAW_OPTIONAL_PACKAGES_DIR = PLATFORM_ROOT
process.env.ECCLAW_OPTIONAL_BUSINESS_PACKAGES_DIR = BUSINESS_ROOT
fs.mkdirSync(USER_DATA, { recursive: true })

const platformPackages = await import(pathToFileURL(path.join(HERE, '..', 'platform-packages.ts')).href)
const SETTINGS_FILE = path.join(USER_DATA, 'ecclaw-settings.json')
const readSettingsFile = () => JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'))
const originsOf = () => [...new Set(platformPackages.listPackages().map((p) => p.origin))].sort()

check('默认未启用：包根里没有 optional，老用户行为不变', () => {
  assert.deepEqual(originsOf(), ['bundled', 'local'])
  const all = platformPackages.listOptionalPackages()
  assert.deepEqual(all.map((p) => p.packageId), ['a', 'b', 'biz-one', 'c', 'd'])
  assert.ok(all.every((p) => p.enabled === false))
  assert.equal(fs.existsSync(SETTINGS_FILE), false)
  assert.deepEqual(platformPackages.matchPackages('c.example.com'), [])
})

check('勾选后落盘 ecclaw-settings.json，包进包根并可匹配；业务包不进平台包面', () => {
  const afterA = platformPackages.setOptionalPackageEnabled('a', true)
  assert.equal(afterA.find((p) => p.packageId === 'a').enabled, true)
  assert.deepEqual(readSettingsFile().optionalPackages, { enabled: ['a'] })
  // 只勾 a 时可选根只放行 a，c 仍不可见
  assert.deepEqual(platformPackages.matchPackages('c.example.com'), [])

  const afterC = platformPackages.setOptionalPackageEnabled('c', true)
  assert.equal(afterC.find((p) => p.packageId === 'c').enabled, true)
  assert.deepEqual(readSettingsFile().optionalPackages, { enabled: ['a', 'c'] })
  assert.deepEqual(originsOf(), ['bundled', 'local', 'optional'])
  const hit = platformPackages.matchPackages('c.example.com')
  assert.deepEqual(hit.map((p) => p.manifest.packageId), ['c'])
  assert.equal(hit[0].origin, 'optional')

  const afterBiz = platformPackages.setOptionalPackageEnabled('biz-one', true)
  assert.equal(afterBiz.find((p) => p.packageId === 'biz-one').enabled, true)
  assert.deepEqual(readSettingsFile().optionalPackages, { enabled: ['a', 'biz-one', 'c'] })
  // 业务包根不在包根优先级链里：平台包面看不到它
  assert.equal(
    platformPackages.listPackages().some((p) => p.manifest.packageId === 'biz-one'),
    false
  )
})

check('优先级链：optional 覆盖 bundled，local 覆盖 optional', () => {
  const findA = () => platformPackages.listPackages().find((p) => p.manifest.packageId === 'a')
  assert.equal(findA().origin, 'local')
  assert.equal(findA().manifest.version, '9.9.9')

  process.env.ECCLAW_LOCAL_PACKAGES_DIR = EMPTY_ROOT
  assert.equal(findA().origin, 'optional')
  assert.equal(findA().manifest.version, '1.0.0')

  process.env.ECCLAW_OPTIONAL_PACKAGES_DIR = MISSING_ROOT
  assert.equal(findA().origin, 'bundled')
  assert.equal(findA().manifest.version, '0.1.0')

  process.env.ECCLAW_OPTIONAL_PACKAGES_DIR = PLATFORM_ROOT
  process.env.ECCLAW_LOCAL_PACKAGES_DIR = LOCAL_ROOT
})

check('未知 packageId 拒绝且不写脏设置；停用后回到默认', () => {
  const before = fs.readFileSync(SETTINGS_FILE, 'utf8')
  assert.throws(() => platformPackages.setOptionalPackageEnabled('nope', true), /未知的可选包/)
  assert.equal(fs.readFileSync(SETTINGS_FILE, 'utf8'), before)

  platformPackages.setOptionalPackageEnabled('a', false)
  platformPackages.setOptionalPackageEnabled('c', false)
  platformPackages.setOptionalPackageEnabled('biz-one', false)
  assert.deepEqual(readSettingsFile().optionalPackages, { enabled: [] })
  assert.deepEqual(originsOf(), ['bundled', 'local'])
  assert.deepEqual(platformPackages.matchPackages('c.example.com'), [])
})

console.log(`\n${results.length} 项全过`)

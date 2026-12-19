// 真实包落地 + 站点匹配挂载自测（C55 环 3 · Y3-1 / Y3-3）
//
// 用法：node electron/main/platform-package/taobao-package.selftest.mjs
//
// 纪律：零依赖（只用 node 内置）；只读仓内 resources/platform-packages；不写盘、不删盘、不联网。
// 本文件是**产品侧自测**，不并入 L1 跑批套件（纯逻辑断言不得依赖应用启动，L1 基线不变）。

import { registerHooks } from 'node:module'
import { createRequire } from 'node:module'
import path from 'node:path'
import fs from 'node:fs'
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
const ROOT = path.resolve(HERE, '..', '..', '..')
const BUNDLED = path.join(ROOT, 'resources', 'platform-packages')
const TAOBAO = path.join(BUNDLED, 'taobao')

const { CAPABILITY_ID_RE } = await import('./protocol.ts')
const { resolveMountForUrl } = await import('./mount.ts')
const { loadPackageDir } = await import('./loader.ts')

const results = []
function check(name, ok, detail) {
  results.push({ name, ok: Boolean(ok) })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` · ${detail}` : ''}`)
}
function eq(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  check(name, ok, ok ? String(JSON.stringify(actual)) : `got=${JSON.stringify(actual)} want=${JSON.stringify(expected)}`)
}

/* ---------------- 清单：双表口径 + 站点知识文档 ---------------- */
const manifest = JSON.parse(fs.readFileSync(path.join(TAOBAO, 'manifest.json'), 'utf8'))
check('清单：packageId=taobao', manifest.packageId === 'taobao')
check('清单：声明了 3 个页面', manifest.pages.length === 3, `pages=${manifest.pages.length}`)
const declared = []
for (const page of manifest.pages) {
  check(`清单：页面 ${page.id} 声明了 actions`, Array.isArray(page.actions) && page.actions.length > 0)
  check(`清单：页面 ${page.id} 声明了 automationActions`, Array.isArray(page.automationActions) && page.automationActions.length > 0)
  for (const id of page.automationActions) {
    check(`双表口径：${id} 同时登记在 actions`, page.actions.includes(id))
  }
  for (const id of page.actions) {
    check(`能力 id 形态合规：${id}`, CAPABILITY_ID_RE.test(id))
    declared.push(id)
  }
}
check('清单：至少 1 个可执行动作', declared.length >= 1, `capabilities=${declared.length}`)

const loaded = loadPackageDir(TAOBAO)
check('加载器：淘宝包 ok（docs 指针不再悬空）', loaded?.ok === true,
  loaded ? loaded.issues.map((i) => `${i.code}/${i.severity}`).join(',') : 'null')
check('加载器：淘宝包 3 篇站点知识文档均存在且非空',
  (loaded?.pages ?? []).every((page) => page.docsExists && page.docsBytes > 0),
  (loaded?.pages ?? []).map((page) => `${page.id}:${page.docsBytes}B`).join(' '))

/* ---------------- runtime：声明的能力都有处理器且可执行 ---------------- */
const require = createRequire(import.meta.url)
const runtime = require(path.join(TAOBAO, 'runtime.cjs'))
check('runtime：导出 pages[]', Array.isArray(runtime.pages) && runtime.pages.length === 3)
const handlers = new Map()
for (const page of runtime.pages ?? []) {
  for (const [id, fn] of Object.entries(page.actions ?? {})) handlers.set(id, fn)
  for (const [id, fn] of Object.entries(page.automationActions ?? {})) handlers.set(id, fn)
}
for (const id of declared) {
  check(`runtime：声明的动作 ${id} 有处理器`, typeof handlers.get(id) === 'function')
}

const stub = { url: 'https://item.taobao.com/item.htm?id=1', tabId: 1, title: 'stub', payload: {} }
const exportSku = handlers.get('taobao.product.exportSkuList')
const exported = await exportSku(stub)
check('可执行动作：返回结构完整', exported && exported.capability === 'taobao.product.exportSkuList' && typeof exported.skuCount === 'number',
  JSON.stringify({ capability: exported?.capability, skuCount: exported?.skuCount }))
check('可执行动作：无浏览器上下文时不编数据', exported?.skuCount === 0 && typeof exported?.note === 'string')
const prepare = handlers.get('taobao.product.prepareExport')
const prepared = await prepare(stub)
check('可执行动作：准备阶段在淘宝域内 ready=true', prepared?.ready === true)
const prepareOff = await prepare({ url: 'https://example.org/x' })
check('可执行动作：非淘宝域准备阶段 ready=false', prepareOff?.ready === false)

/* ---------------- 挂载：真实包 + 站点匹配 ---------------- */
const roots = [BUNDLED]
const taobaoMount = resolveMountForUrl('https://item.taobao.com/item.htm?id=1', roots)
check('挂载：淘宝 URL 命中淘宝包', taobaoMount?.packageId === 'taobao', taobaoMount?.packageId ?? 'null')
eq('挂载：淘宝包能力集合 = 清单声明',
  taobaoMount?.packages[0]?.capabilities,
  [...declared].sort())
check('挂载：挂载包带 3 篇站点知识文档正文',
  (taobaoMount?.docs ?? []).length === 3 && (taobaoMount?.docs ?? []).every((doc) => doc.content.trim().length > 0),
  (taobaoMount?.docs ?? []).map((doc) => `${doc.pageId}:${doc.bytes}B`).join(' '))
check('挂载：天猫 URL 同样命中淘宝包',
  resolveMountForUrl('https://www.tmall.com/', roots)?.packageId === 'taobao')
check('挂载：子域命中（*.taobao.com）',
  resolveMountForUrl('https://s.taobao.com/search?q=x', roots)?.packageId === 'taobao')
check('挂载：非淘宝 URL 不挂载（负例 · fail-closed）',
  resolveMountForUrl('https://www.example.org/', roots) === null)
check('挂载：裸 apex 命中（清单同时声明了 apex 与 *.apex）',
  resolveMountForUrl('https://taobao.com/', roots)?.packageId === 'taobao')

/* ---------------- 1688 包：docs 悬空已治本（C56 环 3 · Y3-1 / Y3-2） ---------------- */
const PKG1688 = path.join(BUNDLED, '1688')
const loaded1688 = loadPackageDir(PKG1688)
check('加载器：1688 包 ok（docs 指针已补齐，不再悬空）', loaded1688?.ok === true,
  loaded1688 ? loaded1688.issues.map((i) => `${i.code}/${i.severity}`).join(',') : 'null')
check('加载器：1688 两篇站点知识文档均存在且非空',
  (loaded1688?.pages ?? []).length === 2 &&
  (loaded1688?.pages ?? []).every((page) => page.docsExists && page.docsBytes > 0),
  (loaded1688?.pages ?? []).map((page) => `${page.id}:${page.docsBytes}B`).join(' '))
const mount1688 = resolveMountForUrl('https://detail.1688.com/offer/1.html', roots)
check('挂载：1688 URL 命中 1688 包（正例 · Y3-2）', mount1688?.packageId === '1688',
  mount1688?.packageId ?? 'null')
check('挂载：1688 挂载结果带回 2 篇站点知识文档正文',
  (mount1688?.docs ?? []).length === 2 &&
  (mount1688?.docs ?? []).every((doc) => doc.content.trim().length > 0),
  (mount1688?.docs ?? []).map((doc) => `${doc.pageId}:${doc.bytes}B`).join(' '))
check('挂载：1688 apex 命中（清单同时声明了 apex 与 *.apex）',
  resolveMountForUrl('https://1688.com/', roots)?.packageId === '1688')
check('挂载：非 1688 域名不挂载 1688（负例 · Y3-3）',
  resolveMountForUrl('https://www.1688-example.com/', roots) === null)
check('挂载：淘宝 URL 命中的仍是淘宝包（1688 不抢命中）',
  resolveMountForUrl('https://item.taobao.com/item.htm?id=1', roots)?.packageId === 'taobao')

/* ---------------- 真负例：故意悬空的包 ⇒ 不挂载（fail-closed · Y3-3） ---------------- */
const FIXTURES = path.join(HERE, '__fixtures__')
const fixtureRoots = [FIXTURES]
check('挂载：真负例 · 故意悬空的夹具包不挂载（ok=false）',
  resolveMountForUrl('https://broken.example.com/x', fixtureRoots) === null)
check('挂载：真负例对照 · 同一根下合规夹具包可挂载（证明上一条不是空判）',
  resolveMountForUrl('https://fixture.example.com/x', fixtureRoots)?.packageId === 'ecclaw-fixture')

const failed = results.filter((r) => !r.ok)
console.log(`\n=== c55 taobao package selftest: ${results.length - failed.length}/${results.length} PASS, FAIL=${failed.length} ===`)
process.exit(failed.length === 0 ? 0 : 1)

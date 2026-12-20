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
const { readPackageDocFromRoots } = await import('./adapter.ts')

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

/* ---------------- C59 环 2 · Y2-1：douyin / 两示例包按新协议补齐 docs ---------------- */
const pkgRootsC59 = [{ root: BUNDLED, origin: 'bundled' }]
const C59_DOC_CASES = [
  {
    pkgId: 'douyin',
    dir: path.join(BUNDLED, 'douyin'),
    pages: [
      ['builtin:douyin-creator-home', 'dy/douyin/creator-home.md'],
      ['builtin:douyin-video-list', 'dy/douyin/video-list.md']
    ],
    mountUrl: 'https://www.douyin.com/',
    extraUrl: 'https://fxg.jinritemai.com/'
  },
  {
    pkgId: 'ecclaw-observer-demo',
    dir: path.join(BUNDLED, 'ecclaw-observer-demo'),
    pages: [
      ['builtin:ecclaw-observer-demo', 'ecclaw/observer-demo/demo.md'],
      ['builtin:ecclaw-observer-demo-poll', 'ecclaw/observer-demo/demo-poll.md'],
      ['builtin:ecclaw-observer-demo-signal', 'ecclaw/observer-demo/demo-signal.md']
    ],
    mountUrl: 'http://127.0.0.1:8897/',
    extraUrl: 'http://localhost:8897/'
  },
  {
    pkgId: 'ecclaw-writer-demo',
    dir: path.join(BUNDLED, 'ecclaw-writer-demo'),
    pages: [['builtin:ecclaw-writer-demo', 'ecclaw/writer-demo/writer.md']],
    mountUrl: null,
    extraUrl: null
  }
]
for (const c of C59_DOC_CASES) {
  const pkg = loadPackageDir(c.dir)
  check(`C59：${c.pkgId} 包 loader ok=true`, pkg?.ok === true,
    pkg ? pkg.issues.map((i) => `${i.code}/${i.severity}`).join(',') || 'no-issues' : 'null')
  const codes = (pkg?.issues ?? []).map((i) => i.code)
  check(`C59：${c.pkgId} 无 page_docs_missing / docs_missing / docs_empty`,
    !codes.includes('page_docs_missing') && !codes.includes('docs_missing') && !codes.includes('docs_empty'),
    codes.join(',') || 'none')
  check(`C59：${c.pkgId} 页面数与声明一致且每页 docs 实体非空`,
    (pkg?.pages ?? []).length === c.pages.length &&
      (pkg?.pages ?? []).every((p) => p.docsExists && p.docsBytes > 0),
    (pkg?.pages ?? []).map((p) => `${p.id}:${p.docsBytes}B`).join(' '))
  for (const [pageId, relDoc] of c.pages) {
    const doc = readPackageDocFromRoots(c.pkgId, relDoc, pkgRootsC59)
    check(`C59：${c.pkgId} readPackageDocFromRoots 可读 ${pageId}`,
      typeof doc === 'string' && doc.trim().length > 0,
      doc ? `${doc.length} 字符` : 'null')
  }
  if (c.mountUrl) {
    const mount = resolveMountForUrl(c.mountUrl, roots)
    check(`C59：${c.pkgId} 挂载 ${c.mountUrl} 带回全部页面文档`,
      mount?.packageId === c.pkgId && (mount?.docs ?? []).length === c.pages.length &&
        (mount?.docs ?? []).every((d) => d.content.trim().length > 0),
      mount ? `${mount.packageId}:docs=${mount.docs.length}` : 'null')
    const extra = resolveMountForUrl(c.extraUrl, roots)
    check(`C59：${c.pkgId} 挂载 ${c.extraUrl} 同样命中`, extra?.packageId === c.pkgId,
      extra?.packageId ?? 'null')
  }
}
const writerMount = resolveMountForUrl('http://localhost:8897/writer', roots)
check('C59：localhost 挂载赢家仍是 ecclaw-observer-demo（匹配语义未变，writer-demo 被同优先级遮蔽）',
  writerMount?.packageId === 'ecclaw-observer-demo',
  writerMount?.packageId ?? 'null')

/* ---------------- C59 环 2 · Y2-1：1688 / taobao 不退化 ---------------- */
const pkg1688C59 = loadPackageDir(PKG1688)
const codes1688 = (pkg1688C59?.issues ?? []).map((i) => i.code)
check('C59：1688 包无 page_docs_missing', !codes1688.includes('page_docs_missing'), codes1688.join(',') || 'none')
const taobaoMountC59 = resolveMountForUrl('https://item.taobao.com/item.htm?id=1', roots)
check('C59：taobao 挂载能力数仍为 6 且 observable docs=3',
  taobaoMountC59?.packages[0]?.capabilities.length === 6 && (taobaoMountC59?.docs ?? []).length === 3,
  taobaoMountC59 ? `caps=${taobaoMountC59.packages[0].capabilities.length}:docs=${taobaoMountC59.docs.length}` : 'null')
check('C59：未申报站点仍 fail-closed（example.org ⇒ null）',
  resolveMountForUrl('https://example.org/', roots) === null)

/* ---------------- 真负例：故意悬空的包 ⇒ 不挂载（fail-closed · Y3-3） ---------------- */
const FIXTURES = path.join(HERE, '__fixtures__')
const fixtureRoots = [FIXTURES]
check('挂载：真负例 · 故意悬空的夹具包不挂载（ok=false）',
  resolveMountForUrl('https://broken.example.com/x', fixtureRoots) === null)
check('挂载：真负例对照 · 同一根下合规夹具包可挂载（证明上一条不是空判）',
  resolveMountForUrl('https://fixture.example.com/x', fixtureRoots)?.packageId === 'ecclaw-fixture')

/* ---------------- C59 环 3 · Y3-1：站点匹配接进真实浏览器导航事件流 ---------------- */
const MAIN_DIR = path.resolve(HERE, '..')
const BH_SRC = fs.readFileSync(path.join(MAIN_DIR, 'browser-host.ts'), 'utf8')
const HS_SRC = fs.readFileSync(path.join(MAIN_DIR, 'host-service.ts'), 'utf8')
const HB_SRC = fs.readFileSync(path.join(MAIN_DIR, 'host-bridge.ts'), 'utf8')

check('C59环3：browser-host 暴露 setNavigateMountResolver 与 navigationMount',
  BH_SRC.includes('setNavigateMountResolver(') && BH_SRC.includes('navigationMount():'))
check('C59环3：browser-host did-navigate 调用 recordNavigateMount（真实导航解析挂载）',
  /wc\.on\('did-navigate',[^)]*\)\s*=>\s*\{[\s\S]*?this\.recordNavigateMount\(tab\.id, navUrl\)/.test(BH_SRC))
check('C59环3：browser-host did-navigate-in-page 仅在 isMainFrame === true 时触发解析',
  /wc\.on\('did-navigate-in-page',\s*\(_event,\s*navUrl:\s*string,\s*isMainFrame:\s*boolean\)\s*=>\s*\{[\s\S]*?if \(isMainFrame === true\) this\.recordNavigateMount\(tab\.id, navUrl\)/.test(BH_SRC))
check('C59环3：recordNavigateMount 恰有两处调用（did-navigate + in-page 主帧）',
  (BH_SRC.match(/this\.recordNavigateMount\(/g) ?? []).length === 2)
check('C59环3：browser-host 不反向 import host-service / 平台包匹配（防循环依赖）',
  !/from '\.\/host-service'/.test(BH_SRC) && !BH_SRC.includes('resolveMountForUrl('))
check('C59环3：host-service initHost 注入 setNavigateMountResolver',
  /host\.setNavigateMountResolver\(\(url\)\s*=>/.test(HS_SRC))
check('C59环3：host-service 注入回调复用 resolveMountForUrl 与 bundled/local 两处 roots',
  HS_SRC.includes('resolveMountForUrl(url, [paths.bundledPackagesDir(), paths.localPackagesDir()])?.packageId ?? null'))
check('C59环3：host-service 导出 hostNavigationMount 并委托 BrowserHost.navigationMount()',
  HS_SRC.includes('export function hostNavigationMount()') && HS_SRC.includes('.navigationMount()'))
check('C59环3：host-bridge 导入 hostNavigationMount',
  /import \{[\s\S]*?hostNavigationMount[\s\S]*?\} from '\.\/host-service'/.test(HB_SRC))
check('C59环3：host-bridge capabilitiesPayload 追加 navigationMount additive 字段',
  HB_SRC.includes('mounted: currentMountPayload(),') && HB_SRC.includes('navigationMount: navigationMountPayload()'))
check('C59环3：真实导航目标 detail.1688.com ⇒ 命中 1688',
  resolveMountForUrl('https://detail.1688.com/offer/1.html', roots)?.packageId === '1688')
check('C59环3：真实导航目标 www.douyin.com ⇒ 命中 douyin',
  resolveMountForUrl('https://www.douyin.com/', roots)?.packageId === 'douyin')
check('C59环3：真实导航目标 item.taobao.com ⇒ 命中 taobao',
  resolveMountForUrl('https://item.taobao.com/item.htm?id=1', roots)?.packageId === 'taobao')
check('C59环3：did-navigate-in-page 主帧 hash 变化（s.taobao.com/#/shop）⇒ 仍命中 taobao',
  resolveMountForUrl('https://s.taobao.com/#/shop', roots)?.packageId === 'taobao')
check('C59环3：未申报站点 example.org ⇒ null（不误报）',
  resolveMountForUrl('https://example.org/', roots) === null)
check('C59环3：非 http(s)（about:blank）⇒ null（M1 fail-closed）',
  resolveMountForUrl('about:blank', roots) === null)

/* ---------------- C59 开放项 4：demo 两包能力 id 规范化（点分三段 + manifest 声明） ---------------- */
const OBS_DEMO = path.join(BUNDLED, 'ecclaw-observer-demo')
const WRITER_DEMO = path.join(BUNDLED, 'ecclaw-writer-demo')
const obsManifest = JSON.parse(fs.readFileSync(path.join(OBS_DEMO, 'manifest.json'), 'utf8'))
const writerManifest = JSON.parse(fs.readFileSync(path.join(WRITER_DEMO, 'manifest.json'), 'utf8'))
const obsRuntime = require(path.join(OBS_DEMO, 'runtime.cjs'))
const writerRuntime = require(path.join(WRITER_DEMO, 'runtime.cjs'))
const OBS_ACTIONS = ['ecclaw-observer-demo.observe.echo']
const WRITER_ACTIONS = [
  'ecclaw-writer-demo.write.click',
  'ecclaw-writer-demo.write.scroll',
  'ecclaw-writer-demo.write.intercept',
  'ecclaw-writer-demo.write.navigate'
]
const obsPage = obsManifest.pages.find((p) => p.id === 'builtin:ecclaw-observer-demo')
eq('C59开放4：observer-demo manifest demo 页 actions = [observe.echo]', obsPage?.actions, OBS_ACTIONS)
check('C59开放4：observer-demo manifest 能力 id 三段合规', OBS_ACTIONS.every((id) => CAPABILITY_ID_RE.test(id)))
eq('C59开放4：observer-demo runtime actions 键与 manifest 一致', Object.keys(obsRuntime.pages[0].actions), OBS_ACTIONS)
const obsEcho = await obsRuntime.pages[0].actions['ecclaw-observer-demo.observe.echo']({
  url: 'http://127.0.0.1:8897/demo',
  title: 't',
  tabId: 7,
  pageIdentity: 'p'
})
eq('C59开放4：observer-demo echo 动作可调用并原样回显', obsEcho, {
  url: 'http://127.0.0.1:8897/demo',
  title: 't',
  tabId: 7,
  pageIdentity: 'p'
})
const obsPkgC59 = loadPackageDir(OBS_DEMO)
check('C59开放4：observer-demo loader ok 且无 capability_id_invalid',
  obsPkgC59?.ok === true && !(obsPkgC59?.issues ?? []).some((i) => i.code === 'capability_id_invalid'),
  obsPkgC59 ? obsPkgC59.issues.map((i) => `${i.code}/${i.severity}`).join(',') || 'no-issues' : 'null')
const obsMountC59 = resolveMountForUrl('http://127.0.0.1:8897/demo', roots)
const obsCapsC59 = obsMountC59?.packages?.[0]?.capabilities ?? []
check('C59开放4：observer-demo 挂载能力表含 observe.echo 且不含旧两段 id',
  obsMountC59?.packageId === 'ecclaw-observer-demo' &&
    obsCapsC59.includes('ecclaw-observer-demo.observe.echo') &&
    !obsCapsC59.includes('ecclaw-observer-demo.echo'),
  JSON.stringify(obsCapsC59))

const writerPageC59 = writerManifest.pages.find((p) => p.id === 'builtin:ecclaw-writer-demo')
eq('C59开放4：writer-demo manifest writer 页 actions = 四个 write 动作', writerPageC59?.actions, WRITER_ACTIONS)
check('C59开放4：writer-demo manifest 能力 id 三段合规', WRITER_ACTIONS.every((id) => CAPABILITY_ID_RE.test(id)))
eq('C59开放4：writer-demo runtime actions 键与 manifest 一致', Object.keys(writerRuntime.pages[0].actions), WRITER_ACTIONS)
check('C59开放4：writer-demo 四个动作处理器均为函数',
  WRITER_ACTIONS.every((id) => typeof writerRuntime.pages[0].actions[id] === 'function'))
const writerPkgC59 = loadPackageDir(WRITER_DEMO)
check('C59开放4：writer-demo loader ok 且无 capability_id_invalid',
  writerPkgC59?.ok === true && !(writerPkgC59?.issues ?? []).some((i) => i.code === 'capability_id_invalid'),
  writerPkgC59 ? writerPkgC59.issues.map((i) => `${i.code}/${i.severity}`).join(',') || 'no-issues' : 'null')
const writerMountCapsC59 =
  resolveMountForUrl('http://127.0.0.1:8897/writer', roots)?.packages.find((p) => p.packageId === 'ecclaw-writer-demo')
    ?.capabilities ?? []
check('C59开放4：writer-demo 挂载能力表 = 四个 write 动作（不含旧两段 id）',
  JSON.stringify([...writerMountCapsC59].sort()) === JSON.stringify([...WRITER_ACTIONS].sort()),
  JSON.stringify(writerMountCapsC59))

/* ---------------- 旧契约 tools[]+execute 动作执行（1688 / douyin） ---------------- */
const { runPageAction } = await import('../platform-actions.ts')
const stubHost = {
  info: () => ({ tabId: 1, url: '', title: '' }),
  enableNetworkCapture: async () => {},
  eval: async () => {
    throw new Error('stub host 不支持 eval')
  },
  runOp: async () => {
    throw new Error('stub host 不支持 op')
  }
}
const r1688Search = await runPageAction(
  path.join(BUNDLED, '1688', 'runtime.cjs'),
  'alibaba_1688_search_products',
  { keyword: '充电宝', page: 2 },
  stubHost
)
check(
  '旧契约执行：1688 search 工具经 runner 返回结果',
  r1688Search.ok === true && JSON.stringify(r1688Search.value) === JSON.stringify({ keyword: '充电宝', page: 2 }),
  `${r1688Search.ok}:${JSON.stringify(r1688Search.value)}`
)
const r1688Detail = await runPageAction(
  path.join(BUNDLED, '1688', 'runtime.cjs'),
  'alibaba_1688_get_supply_detail',
  {},
  stubHost
)
check(
  '旧契约执行：1688 detail 缺 offerId 时错误透传',
  r1688Detail.ok === false && String(r1688Detail.error).includes('offerId 不能为空'),
  String(r1688Detail.error)
)
const rDouyinList = await runPageAction(
  path.join(BUNDLED, 'douyin', 'runtime.cjs'),
  'douyin_list_videos',
  {},
  stubHost
)
check(
  '旧契约执行：douyin list 工具默认 days=30',
  rDouyinList.ok === true && JSON.stringify(rDouyinList.value) === JSON.stringify({ days: 30 }),
  `${rDouyinList.ok}:${JSON.stringify(rDouyinList.value)}`
)
const rDouyinStats = await runPageAction(
  path.join(BUNDLED, 'douyin', 'runtime.cjs'),
  'douyin_get_video_stats',
  { videoId: 'v-001' },
  stubHost
)
check(
  '旧契约执行：douyin stats 工具返回 videoId',
  rDouyinStats.ok === true && JSON.stringify(rDouyinStats.value) === JSON.stringify({ videoId: 'v-001' }),
  `${rDouyinStats.ok}:${JSON.stringify(rDouyinStats.value)}`
)
const r1688Unknown = await runPageAction(
  path.join(BUNDLED, '1688', 'runtime.cjs'),
  'alibaba_1688_not_declared',
  {},
  stubHost
)
check(
  '旧契约执行：1688 未声明工具名仍报未找到动作',
  r1688Unknown.ok === false && String(r1688Unknown.error).includes('未找到动作：alibaba_1688_not_declared'),
  String(r1688Unknown.error)
)
const rTaobaoUnknown = await runPageAction(
  path.join(BUNDLED, 'taobao', 'runtime.cjs'),
  'taobao.unknown.action',
  {},
  stubHost
)
check(
  '旧契约执行：taobao 未声明能力仍报未找到动作（pages 路径不退化）',
  rTaobaoUnknown.ok === false && String(rTaobaoUnknown.error).includes('未找到动作：taobao.unknown.action'),
  String(rTaobaoUnknown.error)
)

const failed = results.filter((r) => !r.ok)
console.log(`\n=== c55 taobao package selftest: ${results.length - failed.length}/${results.length} PASS, FAIL=${failed.length} ===`)
process.exit(failed.length === 0 ? 0 : 1)

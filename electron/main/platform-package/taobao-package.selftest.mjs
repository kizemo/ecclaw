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
    if (specifier === 'electron') {
      // C61 · Y2：纯 Node 下加载 document-preview.ts 需要 electron 虚拟桩（只读路径不碰盘）
      return {
        url:
          'data:text/javascript,' +
          encodeURIComponent(
            "export const app = { getPath: () => 'C:/Temp/ecclaw-verify/selftest-user-data', getAppPath: () => process.cwd() }"
          ),
        shortCircuit: true
      }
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
check('清单：声明了 5 个页面', manifest.pages.length === 5, `pages=${manifest.pages.length}`)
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
check('加载器：淘宝包 5 篇站点知识文档均存在且非空',
  (loaded?.pages ?? []).every((page) => page.docsExists && page.docsBytes > 0),
  (loaded?.pages ?? []).map((page) => `${page.id}:${page.docsBytes}B`).join(' '))

/* ---------------- runtime：声明的能力都有处理器且可执行 ---------------- */
const require = createRequire(import.meta.url)
const runtime = require(path.join(TAOBAO, 'runtime.cjs'))
check('runtime：导出 pages[]', Array.isArray(runtime.pages) && runtime.pages.length === 5)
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
check('挂载：挂载包带 5 篇站点知识文档正文',
  (taobaoMount?.docs ?? []).length === 5 && (taobaoMount?.docs ?? []).every((doc) => doc.content.trim().length > 0),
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
check('C59：taobao 挂载能力数仍为 13 且 observable docs=5',
  taobaoMountC59?.packages[0]?.capabilities.length === 13 && (taobaoMountC59?.docs ?? []).length === 5,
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

/* ---------------- C61 环 2 · Y2：readXlsxFirstSheet 真实现（零新增依赖） ---------------- */
const FIXTURES_DIR = path.join(ROOT, 'tools', 'fixtures')
const { handleLibraryRpc } = await import('../platform-actions.ts')
const dp = await import('../document-preview.ts')
const PA_SRC = fs.readFileSync(path.join(MAIN_DIR, 'platform-actions.ts'), 'utf8')
const fixtureB64 = (name) => fs.readFileSync(path.join(FIXTURES_DIR, name)).toString('base64')
const codeOf = async (promise) => {
  try {
    await promise
    return 'NO_ERROR'
  } catch (err) {
    return String(err && err.code ? err.code : err && err.message ? err.message : err)
  }
}

const tableBefore = fs.readFileSync(path.join(FIXTURES_DIR, 'table.xlsx'))
const rTable = await handleLibraryRpc('read-xlsx-first-sheet', { input: { base64: fixtureB64('table.xlsx') } })
eq('C61-Y2：table.xlsx base64 ⇒ 首表 {sheetName, columns, rows}', rTable, {
  sheetName: '报价',
  columns: ['款号', '颜色', '单价'],
  rows: [
    ['A102', '米白', '58'],
    ['合计', '', '58']
  ],
  truncated: false
})
check('C61-Y2：读取只读不写盘不改文件（夹具字节不变且文件库目录未被创建）',
  fs.readFileSync(path.join(FIXTURES_DIR, 'table.xlsx')).equals(tableBefore) &&
    !fs.existsSync('C:/Temp/ecclaw-verify/selftest-user-data'))

const rEmpty = await handleLibraryRpc('read-xlsx-first-sheet', { input: { base64: fixtureB64('empty.xlsx') } })
eq('C61-Y2：空表 ⇒ {columns:[], rows:[]} 且不抛错', rEmpty, {
  sheetName: '报价',
  columns: [],
  rows: [],
  truncated: false
})

const rPlain = await handleLibraryRpc('read-xlsx-first-sheet', { input: { base64: fixtureB64('plain4l.xlsx') } })
eq('C61-Y2：inlineStr + 数值单元格回读（plain4l.xlsx）', rPlain, {
  sheetName: '链接批注',
  columns: ['季度', '10'],
  rows: [['合计', '20']],
  truncated: false
})

const emptyStyles = { numFmtCodes: new Map(), cellXfFmtIds: [] }
const singleRow = dp.parseXlsxSheetMatrix(
  '<sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>列1</t></is></c><c r="B1" t="inlineStr"><is><t>列2</t></is></c></row></sheetData>',
  [],
  emptyStyles,
  false
)
eq('C61-Y2：单行表（仅表头）⇒ columns 为表头、rows=[]', singleRow, {
  columns: ['列1', '列2'],
  rows: [],
  truncated: false
})

const padded = dp.parseXlsxSheetMatrix(
  '<sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>h1</t></is></c><c r="B1" t="inlineStr"><is><t>h2</t></is></c><c r="C1" t="inlineStr"><is><t>h3</t></is></c></row>' +
    '<row r="2"><c r="B2" t="inlineStr"><is><t>x</t></is></c></row></sheetData>',
  [],
  emptyStyles,
  false
)
eq('C61-Y2：缺列补空串、稀疏列按列号落位', padded, {
  columns: ['h1', 'h2', 'h3'],
  rows: [['', 'x', '']],
  truncated: false
})

const hugeText = 'a'.repeat(17000)
const clipped = dp.parseXlsxSheetMatrix(
  `<sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>h</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>${hugeText}</t></is></c></row></sheetData>`,
  [],
  emptyStyles,
  false
)
check('C61-Y2：单格文本超 16384 字符截断并置 truncated=true',
  clipped.truncated === true && clipped.rows[0][0].length === 16384)

const badCode = await codeOf(
  handleLibraryRpc('read-xlsx-first-sheet', { input: { base64: Buffer.from('not a zip').toString('base64') } })
)
check('C61-Y2：坏文件（非 xlsx 字节）⇒ XLSX_OPEN_FAILED', badCode === 'XLSX_OPEN_FAILED', badCode)

const missingCode = await codeOf(handleLibraryRpc('read-xlsx-first-sheet', { input: {} }))
check('C61-Y2：缺输入 ⇒ XLSX_INPUT_MISSING', missingCode === 'XLSX_INPUT_MISSING', missingCode)

const outsideCode = await codeOf(
  handleLibraryRpc('read-xlsx-first-sheet', { input: { path: path.join(ROOT, 'package.json') } })
)
check('C61-Y2：文件库外路径 ⇒ XLSX_PATH_REJECTED', outsideCode === 'XLSX_PATH_REJECTED', outsideCode)

const traversalCode = await codeOf(
  handleLibraryRpc('read-xlsx-first-sheet', { input: { fileName: '../../evil.xlsx' } })
)
check('C61-Y2：fileName 路径穿越 ⇒ XLSX_PATH_REJECTED', traversalCode === 'XLSX_PATH_REJECTED', traversalCode)

const noFileCode = await codeOf(
  handleLibraryRpc('read-xlsx-first-sheet', {
    input: { path: path.join(dp.fileLibraryFilesDir(), 'no-such-file.xlsx') }
  })
)
check('C61-Y2：不存在的文件 ⇒ XLSX_OPEN_FAILED', noFileCode === 'XLSX_OPEN_FAILED', noFileCode)

check('C61-Y2：runner SDK 桩已改接 rpcLibrary（不再返回 null）',
  PA_SRC.includes("readXlsxFirstSheet: (input, options) => rpcLibrary('read-xlsx-first-sheet'") &&
    !PA_SRC.includes('readXlsxFirstSheet: async () => null'))
check('C61-Y2：主进程 runRunner 处理 {type:library} 并经 handleLibraryRpc 回包',
  PA_SRC.includes("msg.type === 'library'") && PA_SRC.includes('export async function handleLibraryRpc('))

/* ---------------- C61 环 3 · Y3：saveCSV / saveXLSX 真实现（零新增依赖） ---------------- */
const SELFTEST_USER_DATA = 'C:/Temp/ecclaw-verify/selftest-user-data'
const FILES_DIR = path.join(SELFTEST_USER_DATA, 'openclaw', '.openclaw', 'file-library', 'files')
const cleanupSelftestDir = () => {
  try {
    fs.rmSync(SELFTEST_USER_DATA, { recursive: true, force: true })
  } catch {
    /* ignore */
  }
}
cleanupSelftestDir()

const csvRes = await handleLibraryRpc('save-csv', {
  input: {
    tables: [
      {
        fileName: '报价',
        columns: [
          { key: 'name', header: '名称' },
          { key: 'note', header: '备注' }
        ],
        rows: [
          { name: 'A', note: '含,逗号' },
          { name: 'B"', note: '引"号' }
        ]
      }
    ]
  }
})
check('C61-Y3：saveCSV 落盘成功并返回 saved/dataDir',
  csvRes.ok === true && csvRes.saved.length === 1 && csvRes.saved[0].name === '报价.csv' &&
    csvRes.dataDir === FILES_DIR && fs.existsSync(csvRes.saved[0].path), JSON.stringify(csvRes.saved))
const csvPath = csvRes.saved[0].path
const csvBefore = fs.readFileSync(csvPath)
eq('C61-Y3：CSV 正文 = BOM + CRLF + 逗号/引号转义', fs.readFileSync(csvPath, 'utf8'),
  '\uFEFF名称,备注\r\nA,"含,逗号"\r\n"B""","引""号"')

const csvNewline = await handleLibraryRpc('save-csv', {
  input: {
    tables: [
      {
        columns: ['key', { key: 'v', header: '文本' }],
        rows: [
          { key: 'k1', v: '第一行\n第二行' },
          { key: 'k2', v: null }
        ]
      }
    ]
  }
})
check('C61-Y3：CSV 换行格加引号、null ⇒ 空串、缺省文件名 table-1.csv',
  csvNewline.ok === true && csvNewline.saved[0].name === 'table-1.csv' &&
    fs.readFileSync(csvNewline.saved[0].path, 'utf8') ===
      '\uFEFFkey,文本\r\nk1,"第一行\n第二行"\r\nk2,',
  JSON.stringify(csvNewline.saved))

const csvSanitized = await handleLibraryRpc('save-csv', {
  input: { tables: [{ fileName: '  我的 报表.xlsx  ', columns: ['a'], rows: [{ a: '1' }] }] }
})
check('C61-Y3：CSV 文件名净化（去首尾空白/压空白/去 .xlsx 后缀）',
  csvSanitized.ok === true && csvSanitized.saved[0].name === '我的 报表.csv', JSON.stringify(csvSanitized.saved))

const csvAgain = await handleLibraryRpc('save-csv', {
  input: { tables: [{ fileName: '报价', columns: [{ key: 'name', header: '名称' }], rows: [{ name: '其他' }] }] }
})
check('C61-Y3：CSV 同名再存递增不覆盖（报价-1.csv）且原文件字节不变',
  csvAgain.ok === true && csvAgain.saved[0].name === '报价-1.csv' &&
    fs.readFileSync(csvPath).equals(csvBefore), JSON.stringify(csvAgain.saved))

const csvTraversal = await codeOf(
  handleLibraryRpc('save-csv', { input: { tables: [{ fileName: '../evil', columns: ['a'], rows: [{ a: '1' }] }] } })
)
check('C61-Y3：CSV 文件名路径穿越（../evil）⇒ FILENAME_INVALID', csvTraversal === 'FILENAME_INVALID', csvTraversal)

const csvReserved = await codeOf(
  handleLibraryRpc('save-csv', { input: { tables: [{ fileName: 'CON', columns: ['a'], rows: [{ a: '1' }] }] } })
)
check('C61-Y3：CSV 文件名 Windows 保留名（CON）⇒ FILENAME_INVALID', csvReserved === 'FILENAME_INVALID', csvReserved)

const csvEmpty = await handleLibraryRpc('save-csv', { input: { tables: [] } })
check('C61-Y3：CSV 空 tables ⇒ {ok:false, saved:[], message}',
  csvEmpty.ok === false && csvEmpty.saved.length === 0 && csvEmpty.message === '没有要保存的 CSV 表格',
  JSON.stringify(csvEmpty))

const xlsxRes = await handleLibraryRpc('save-xlsx', {
  input: {
    workbooks: [
      {
        fileName: '报表',
        sheets: [
          {
            name: '数据',
            columns: [
              { key: 'k', header: '列1' },
              { key: 'v', header: '列2' }
            ],
            rows: [
              { k: '甲', v: '1' },
              { k: '乙', v: '含<&>字符' }
            ]
          }
        ]
      }
    ]
  }
})
check('C61-Y3：saveXLSX 落盘成功并返回 saved/dataDir',
  xlsxRes.ok === true && xlsxRes.saved.length === 1 && xlsxRes.saved[0].name === '报表.xlsx' &&
    xlsxRes.dataDir === FILES_DIR && fs.existsSync(xlsxRes.saved[0].path), JSON.stringify(xlsxRes.saved))
const readBack = await handleLibraryRpc('read-xlsx-first-sheet', { input: { path: xlsxRes.saved[0].path } })
eq('C61-Y3：saveXLSX 写出经 extractXlsxFirstSheet 回读一致（含 XML 转义字符）', readBack, {
  sheetName: '数据',
  columns: ['列1', '列2'],
  rows: [
    ['甲', '1'],
    ['乙', '含<&>字符']
  ],
  truncated: false
})

const xlsxAgain = await handleLibraryRpc('save-xlsx', {
  input: { workbooks: [{ fileName: '报表', sheets: [{ name: '数据', columns: ['a'], rows: [{ a: '1' }] }] }] }
})
check('C61-Y3：saveXLSX 同名再存递增不覆盖（报表-1.xlsx）',
  xlsxAgain.ok === true && xlsxAgain.saved[0].name === '报表-1.xlsx', JSON.stringify(xlsxAgain.saved))

const { unzipSync } = await import('fflate')
const dupRes = await handleLibraryRpc('save-xlsx', {
  input: {
    workbooks: [
      { fileName: '重名', sheets: [{ name: 'a/b:c', rows: [['x']] }, { name: 'a/b:c', rows: [['y']] }] }
    ]
  }
})
const dupEntries = unzipSync(new Uint8Array(fs.readFileSync(dupRes.saved[0].path)))
const dupWorkbookXml = new TextDecoder().decode(dupEntries['xl/workbook.xml'])
check('C61-Y3：工作表名净化（a/b:c ⇒ abc）且重名去重（abc (2)）',
  dupWorkbookXml.includes('name="abc"') && dupWorkbookXml.includes('name="abc (2)"'), dupWorkbookXml)

const xlsxEmpty = await handleLibraryRpc('save-xlsx', { input: { workbooks: [] } })
check('C61-Y3：XLSX 空 workbooks ⇒ {ok:false, saved:[], message}',
  xlsxEmpty.ok === false && xlsxEmpty.saved.length === 0 && xlsxEmpty.message === '没有要保存的 Excel 工作簿',
  JSON.stringify(xlsxEmpty))

const xlsxTraversal = await codeOf(
  handleLibraryRpc('save-xlsx', { input: { workbooks: [{ fileName: '../evil', sheets: [{ rows: [['x']] }] }] } })
)
check('C61-Y3：XLSX 文件名路径穿越（../evil）⇒ FILENAME_INVALID', xlsxTraversal === 'FILENAME_INVALID', xlsxTraversal)

const lib = await import('../library.ts')
const badCodes = []
for (const bad of ['../evil', 'a/b', 'a\\b', 'CON', 'name.', '.hidden']) {
  try {
    lib.saveLibraryFile(bad, 'csv', 'x')
    badCodes.push('NO_ERROR')
  } catch (err) {
    badCodes.push(String(err && err.code ? err.code : err))
  }
}
eq('C61-Y3：saveLibraryFile 拒绝穿越/非法字符/保留名/尾点/首点（FILENAME_INVALID）', badCodes,
  ['FILENAME_INVALID', 'FILENAME_INVALID', 'FILENAME_INVALID', 'FILENAME_INVALID', 'FILENAME_INVALID', 'FILENAME_INVALID'])

check('C61-Y3：runner SDK 桩 saveCSV/saveXLSX 已改接 rpcLibrary（不再返回 null）',
  PA_SRC.includes("saveCSV: (input, options) => rpcLibrary('save-csv'") &&
    PA_SRC.includes("saveXLSX: (input, options) => rpcLibrary('save-xlsx'") &&
    !PA_SRC.includes('saveCSV: async () => null') &&
    !PA_SRC.includes('saveXLSX: async () => null'))

/* ---------------- C62：自动化脚本引擎（脚本目录 + 步骤 DSL 执行器 + 接线） ---------------- */
const auto = await import('../automation-scripts.ts')
const AUTO_DIR = path.join(ROOT, 'resources', 'automation-scripts')
const errInfo = async (fn) => {
  try {
    await fn()
    return { code: 'NO_ERROR', message: '' }
  } catch (err) {
    return {
      code: String(err && err.code ? err.code : 'NO_CODE'),
      message: String(err && err.message ? err.message : err)
    }
  }
}
const syncErrCode = (fn) => {
  try {
    fn()
    return 'NO_ERROR'
  } catch (err) {
    return String(err && err.code ? err.code : err && err.message ? err.message : err)
  }
}

const autoLoaded = auto.loadAutomationScripts([AUTO_DIR])
eq('C62：内置脚本目录加载内置脚本（web-article + 3 个电商采集脚本）且无 issue', { count: autoLoaded.scripts.length, issues: autoLoaded.issues.length }, { count: 4, issues: 0 })
const webArticle = autoLoaded.scripts.find((s) => (s && s.script && s.script.id === 'web-article') || (s && s.id === 'web-article'))
eq('C62：内置 web-article 步骤动作序列', webArticle.script.steps.map((s) => s.action), ['wait', 'assertPageState', 'execute', 'saveMarkdown'])
eq('C62：内置 web-article 变量与必填标记', webArticle.script.variables.map((v) => ({ key: v.key, required: v.required === true })), [{ key: 'url', required: true }, { key: 'exportDir', required: false }])

eq('C62：renderTemplate 替换声明变量（含空白）', auto.renderTemplate('{{url}}/a/{{ exportDir }}', { url: 'http://x', exportDir: 'dir' }), 'http://x/a/dir')
check('C62：renderTemplate 未声明变量 ⇒ AUTOMATION_VARIABLE_MISSING', syncErrCode(() => auto.renderTemplate('{{nope}}', {})) === 'AUTOMATION_VARIABLE_MISSING')
const webArtScript = webArticle.script
check('C62：resolveAutomationVariables 缺必填变量 ⇒ AUTOMATION_VARIABLE_MISSING', syncErrCode(() => auto.resolveAutomationVariables(webArtScript, {})) === 'AUTOMATION_VARIABLE_MISSING')
eq('C62：resolveAutomationVariables 缺可选变量补空串', auto.resolveAutomationVariables(webArtScript, { url: 'http://x/1' }), { url: 'http://x/1', exportDir: '' })
eq('C62：validateAutomationScript 拒绝非对象/非法 id/空 steps', [
  syncErrCode(() => auto.validateAutomationScript(null)),
  syncErrCode(() => auto.validateAutomationScript({ id: 'bad id', steps: [{ action: 'wait' }] })),
  syncErrCode(() => auto.validateAutomationScript({ id: 'ok-id', steps: [] }))
], ['AUTOMATION_SCRIPT_INVALID', 'AUTOMATION_SCRIPT_INVALID', 'AUTOMATION_SCRIPT_INVALID'])

const AUTO_TMP = 'C:/Temp/ecclaw-verify/automation-selftest'
fs.rmSync(AUTO_TMP, { recursive: true, force: true })
fs.mkdirSync(AUTO_TMP, { recursive: true })
fs.writeFileSync(path.join(AUTO_TMP, 'helper.js'), 'async function(ctx){ return { ok: 1 } }\n', 'utf8')
fs.writeFileSync(path.join(AUTO_TMP, 'good.json'), JSON.stringify({ id: 't-good', variables: [{ key: 'url', required: true }], steps: [{ action: 'wait', duration: 10 }, { action: 'execute', params: { saveAs: 'r', fnFile: 'helper.js' } }] }), 'utf8')
fs.writeFileSync(path.join(AUTO_TMP, 'bad.json'), JSON.stringify({ id: 'bad id', steps: [] }), 'utf8')
const tmpLoaded = auto.loadAutomationScripts([AUTO_TMP])
eq('C62：目录加载器隔离合法与非法脚本', { scripts: tmpLoaded.scripts.map((s) => s.script.id), issues: tmpLoaded.issues.length }, { scripts: ['t-good'], issues: 1 })
check('C62：非法脚本 issue 指向 bad.json', tmpLoaded.issues[0] && path.basename(tmpLoaded.issues[0].file) === 'bad.json')
eq('C62：readAutomationFnFile 拒绝穿越/非 .js/缺失', [
  syncErrCode(() => auto.readAutomationFnFile(AUTO_TMP, '../evil.js')),
  syncErrCode(() => auto.readAutomationFnFile(AUTO_TMP, 'a.txt')),
  syncErrCode(() => auto.readAutomationFnFile(AUTO_TMP, 'no.js'))
], ['AUTOMATION_FN_PATH_REJECTED', 'AUTOMATION_FN_PATH_REJECTED', 'AUTOMATION_FN_NOT_FOUND'])
check('C62：readAutomationFnFile 读取根内 .js', auto.readAutomationFnFile(AUTO_TMP, 'helper.js').includes('return { ok: 1 }'))
eq('C62：pickAutomationDelay 区间/定值/缺省', [
  auto.pickAutomationDelay([4000, 6000], () => 0.5),
  auto.pickAutomationDelay(120),
  auto.pickAutomationDelay(undefined)
], [5000, 120, 0])
check('C62：findAutomationScript 未知 id ⇒ AUTOMATION_SCRIPT_NOT_FOUND', syncErrCode(() => auto.findAutomationScript([AUTO_DIR], 'no-such-script')) === 'AUTOMATION_SCRIPT_NOT_FOUND')
check('C62：assertPageState 不支持条件类型 ⇒ AUTOMATION_ASSERT_INVALID', syncErrCode(() => auto.normalizeAssertConditions([{ type: 'xpath', value: '//a' }])) === 'AUTOMATION_ASSERT_INVALID')

const unknownLoaded = { script: auto.validateAutomationScript({ id: 't-unknown', steps: [{ action: 'type', params: {} }] }), file: 'memory', rootDir: AUTO_TMP }
const unknownErr = await errInfo(() => auto.executeAutomationScript(unknownLoaded, {}, {}))
check('C62：未知步骤动作 ⇒ AUTOMATION_ACTION_UNSUPPORTED（错误含步骤定位）',
  unknownErr.code === 'AUTOMATION_ACTION_UNSUPPORTED' && unknownErr.message.includes('第 1 步（type）') && unknownErr.message.includes('不支持的自动化步骤动作'),
  `${unknownErr.code} · ${unknownErr.message}`)

const assertScript = auto.validateAutomationScript({ id: 't-assert', steps: [{ action: 'assertPageState', timeout: 200, params: { failWhen: [{ type: 'text', value: '请完成验证' }] } }] })
const assertLoaded = { script: assertScript, file: 'memory', rootDir: AUTO_TMP }
const assertPassRes = await auto.executeAutomationScript(assertLoaded, {}, { eval: async () => ({ hits: [] }) }, { deps: { sleep: async () => {} } })
check('C62：assertPageState 无命中即通过', assertPassRes.steps[0].value.passed === true && assertPassRes.steps[0].value.attempts === 1, JSON.stringify(assertPassRes.steps[0].value))
let assertCalls = 0
const assertRetryRes = await auto.executeAutomationScript(assertLoaded, {}, { eval: async () => (++assertCalls === 1 ? { hits: [{ type: 'text', value: '请完成验证' }] } : { hits: [] }) }, { deps: { sleep: async () => {} } })
check('C62：assertPageState 命中后消失可重试通过', assertRetryRes.steps[0].value.passed === true && assertRetryRes.steps[0].value.attempts === 2, JSON.stringify(assertRetryRes.steps[0].value))
const assertFailScript = auto.validateAutomationScript({ id: 't-assert-fail', steps: [{ action: 'assertPageState', timeout: 40, params: { failWhen: [{ type: 'text', value: '请完成验证' }], errorMessage: '页面出现验证拦截，无法继续保存文章' } }] })
const assertFail = await errInfo(() => auto.executeAutomationScript({ script: assertFailScript, file: 'memory', rootDir: AUTO_TMP }, {}, { eval: async () => ({ hits: [{ type: 'text', value: '请完成验证' }] }) }))
check('C62：assertPageState 持续命中超时 ⇒ AUTOMATION_ASSERT_FAILED（含 errorMessage）',
  assertFail.code === 'AUTOMATION_ASSERT_FAILED' && assertFail.message.includes('页面出现验证拦截，无法继续保存文章') && assertFail.message.includes('命中'),
  `${assertFail.code} · ${assertFail.message}`)

let execEvalSource = ''
const execScript = auto.validateAutomationScript({ id: 't-exec', variables: [{ key: 'url', required: true }], steps: [{ action: 'execute', params: { saveAs: 'article', fn: 'async function(ctx) { return { title: "T", len: ctx.page.url.length } }' } }] })
const execHost = {
  info: () => ({ url: 'http://x/1', title: '示例' }),
  eval: async (source) => {
    execEvalSource = source
    return { title: 'T', contentText: '正文', url: 'http://x/1' }
  }
}
const execRes = await auto.executeAutomationScript({ script: execScript, file: 'memory', rootDir: AUTO_TMP }, { url: 'http://x/1' }, execHost)
eq('C62：execute 步骤结果记录 saveAs 与 keys（不塞大对象）', execRes.steps[0].value, { saveAs: 'article', keys: ['title', 'contentText', 'url'] })
check('C62：execute 步骤把变量与页面信息作为参数送入页面函数',
  execEvalSource.startsWith('(async function(ctx) {') && execEvalSource.includes('{"variables":{"url":"http://x/1"},"page":{"url":"http://x/1","title":"示例"}}'),
  execEvalSource)
eq('C62：execute 步骤结果存入上下文', execRes.contextKeys, ['article'])
const thisBoundHost = {
  pageUrl: 'http://this-bound/1',
  info() {
    return { url: this.pageUrl, title: '绑定检查' }
  },
  async eval() {
    if (!this.pageUrl) throw new Error('this 丢失')
    return { hits: [] }
  }
}
const thisBoundScript = auto.validateAutomationScript({
  id: 't-this-bound',
  steps: [
    { action: 'assertPageState', timeout: 50, params: { failWhen: [{ type: 'text', value: '验证' }] } },
    { action: 'execute', params: { saveAs: 'r', fn: 'async function(ctx) { return { ok: true } }' } }
  ]
})
const thisBoundErr = await errInfo(() =>
  auto.executeAutomationScript({ script: thisBoundScript, file: 'memory', rootDir: AUTO_TMP }, {}, thisBoundHost, {
    deps: { sleep: async () => {} }
  })
)
check('C62：步骤执行器以宿主对象为 this 调用 eval/info（不丢绑定）', thisBoundErr.code === 'NO_ERROR', `${thisBoundErr.code} · ${thisBoundErr.message}`)

let savedCapture = null
const saveStepScript = auto.validateAutomationScript({
  id: 't-save',
  variables: [{ key: 'url', required: true }, { key: 'exportDir', required: false }],
  steps: [
    { action: 'execute', params: { saveAs: 'article', fn: 'async function(ctx) { return {} }' } },
    { action: 'saveMarkdown', params: { inputFrom: 'article', destDir: '{{exportDir}}', defaultDir: 'openclaw-articles', saveAs: 'exportResult' } }
  ]
})
const saveHost = {
  info: () => ({ url: 'http://x/1', title: '页面标题' }),
  eval: async () => ({ title: '示例文章', url: 'http://x/1', contentText: '正文内容' })
}
const saveRes = await auto.executeAutomationScript(
  { script: saveStepScript, file: 'memory', rootDir: AUTO_TMP },
  { url: 'http://x/1' },
  saveHost,
  {
    deps: {
      sleep: async () => {},
      savedAt: () => '2026-12-21 12:00',
      saveMarkdown: (fileName, markdown) => {
        savedCapture = { fileName, markdown }
        return { name: fileName + '.md', path: 'C:/fake/' + fileName + '.md' }
      }
    }
  }
)
check('C62：saveMarkdown 组装 Markdown（标题/来源/保存时间/正文）',
  savedCapture && savedCapture.fileName === '示例文章' &&
    savedCapture.markdown.startsWith('# 示例文章') &&
    savedCapture.markdown.includes('**来源**：http://x/1') &&
    savedCapture.markdown.includes('**保存时间**：2026-12-21 12:00') &&
    savedCapture.markdown.includes('正文内容'),
  savedCapture ? savedCapture.fileName : 'no-capture')
eq('C62：saveMarkdown 产出 requestedDir/format 并写入 outputs', saveRes.outputs.exportResult, {
  title: '示例文章',
  url: 'http://x/1',
  requestedDir: 'openclaw-articles',
  format: 'markdown',
  file: { name: '示例文章.md', path: 'C:/fake/示例文章.md' }
})
const missingInputScript = auto.validateAutomationScript({ id: 't-save-missing', steps: [{ action: 'saveMarkdown', params: { inputFrom: 'article' } }] })
const missingInputErr = await errInfo(() => auto.executeAutomationScript({ script: missingInputScript, file: 'memory', rootDir: AUTO_TMP }, {}, saveHost))
check('C62：saveMarkdown 缺输入 ⇒ AUTOMATION_INPUT_MISSING', missingInputErr.code === 'AUTOMATION_INPUT_MISSING' && missingInputErr.message.includes('找不到输入：article'), `${missingInputErr.code} · ${missingInputErr.message}`)

const autoOpened = []
const articleHost = {
  open: async (url) => {
    autoOpened.push(url)
  },
  info: () => ({ url: autoOpened[autoOpened.length - 1] || '', title: '示例文章' }),
  eval: async (source) => {
    if (source.includes('const hits')) return { hits: [] }
    return {
      title: '示例文章',
      author: '',
      publishTime: '',
      errorHint: '',
      contentText: '正文内容',
      contentHtml: '<p>正文内容</p>',
      imageUrls: [],
      url: autoOpened[autoOpened.length - 1] || ''
    }
  }
}
const articleRun = await auto.executeAutomationScript(
  webArticle,
  { url: 'http://127.0.0.1:9361/demo' },
  articleHost,
  { deps: { sleep: async () => {}, pickDelay: () => 0, savedAt: () => '2026-12-21 12:00' } }
)
eq('C62：内置 web-article 经 startUrl 打开变量渲染后的地址', autoOpened, ['http://127.0.0.1:9361/demo'])
eq('C62：内置 web-article 全链路四步均记录', articleRun.steps.map((s) => s.action), ['wait', 'assertPageState', 'execute', 'saveMarkdown'])
const exportOut = articleRun.outputs.exportResult
const exportFileExists = Boolean(exportOut && exportOut.file && fs.existsSync(exportOut.file.path))
const exportedText = exportFileExists ? fs.readFileSync(exportOut.file.path, 'utf8') : ''
check('C62：内置 web-article 落盘文件库且含标题/正文',
  Boolean(exportOut) && exportOut.title === '示例文章' && exportOut.requestedDir === 'openclaw-articles' &&
    exportOut.format === 'markdown' && exportFileExists &&
    path.resolve(path.dirname(exportOut.file.path)) === path.resolve(FILES_DIR) &&
    exportedText.startsWith('# 示例文章') && exportedText.includes('正文内容'),
  exportOut && exportOut.file ? String(exportOut.file.path) : 'no-output')

const HOST_SERVER_SRC = fs.readFileSync(path.join(ROOT, 'resources', 'mcp', 'host-server.mjs'), 'utf8')
const HOST_BRIDGE_SRC = fs.readFileSync(path.join(MAIN_DIR, 'host-bridge.ts'), 'utf8')
const HOST_SERVICE_SRC = fs.readFileSync(path.join(MAIN_DIR, 'host-service.ts'), 'utf8')
check('C62：runner SDK 桩 runAutomationScript 接 rpcAutomation（不再 unsupported）',
  PA_SRC.includes('function rpcAutomation(') && PA_SRC.includes('runAutomationScript: (scriptId, variables, options) => rpcAutomation') &&
    !PA_SRC.includes("unsupported('runAutomationScript')"))
check('C62：主进程 runRunner 处理 {type:automation} 并导出 runAutomationScriptById',
  PA_SRC.includes("msg.type === 'automation'") && PA_SRC.includes('export async function runAutomationScriptById(') &&
    PA_SRC.includes('dirs = [pathsMod.paths.localAutomationScriptsDir(), pathsMod.paths.bundledAutomationScriptsDir()]'))
check('C62：host-service 导出自动化脚本列出与执行入口',
  HOST_SERVICE_SRC.includes('export function hostListAutomationScripts(') &&
    HOST_SERVICE_SRC.includes('export async function hostRunAutomationScript(') &&
    HOST_SERVICE_SRC.includes('localAutomationScriptsDir()'))
check('C62：host-bridge 能力目录带 automationScripts 且有 automation-run op',
  HOST_BRIDGE_SRC.includes('automationScripts: (() =>') && HOST_BRIDGE_SRC.includes("case 'automation-run':") &&
    HOST_BRIDGE_SRC.includes('hostRunAutomationScript('))
check('C62：MCP ecclaw_run_action 支持 scriptId 路由到 automation-run',
  HOST_SERVER_SRC.includes("callBridge('automation-run'") && HOST_SERVER_SRC.includes('scriptId: { type') &&
    HOST_SERVER_SRC.includes('variables: { type'))
eq('C62：MCP 工具数保持 27（不新增工具）', (HOST_SERVER_SRC.match(/^    name: 'ecclaw_/gm) || []).length, 27)

/* ---------------- C63：自动化脚本动作面（click / scroll / waitForNavigation） ---------------- */
eq('C63：动作白名单含 7 个动作', Array.from(auto.AUTOMATION_STEP_ACTIONS),
  ['wait', 'click', 'scroll', 'waitForNavigation', 'execute', 'assertPageState', 'saveMarkdown'])

const opCalls = []
const opHost = {
  marker: 'op-host',
  info() {
    return { url: 'http://x/1', title: '动作面' }
  },
  async runOp(op, params, options) {
    if (!this.marker) throw new Error('this 丢失')
    opCalls.push({ op, params, options })
    return { ok: true, op }
  }
}
const clickScript = auto.validateAutomationScript({
  id: 't-click',
  variables: [{ key: 'sel', required: true }],
  steps: [
    { action: 'click', params: { target: { selector: '{{sel}}' }, options: { humanize: true }, timeoutMs: 1500 } },
    { action: 'scroll', params: { deltaY: 600 } },
    { action: 'scroll', params: { selector: '#more' } }
  ]
})
const clickErr = await errInfo(() =>
  auto.executeAutomationScript({ script: clickScript, file: 'memory', rootDir: AUTO_TMP }, { sel: '#go' }, opHost, {
    source: 'agent',
    deps: { sleep: async () => {} }
  })
)
check('C63：click/scroll 步骤以宿主对象为 this 调用 runOp（不丢绑定）', clickErr.code === 'NO_ERROR', `${clickErr.code} · ${clickErr.message}`)
eq('C63：click 步骤把 selector 模板渲染后交给宿主 click', opCalls[0] && opCalls[0].params.target, { selector: '#go' })
eq('C63：click 步骤透传动作名/options/source/超时', opCalls[0] && {
  op: opCalls[0].op,
  humanize: opCalls[0].params.options.humanize,
  source: opCalls[0].options.source,
  timeoutMs: opCalls[0].options.timeoutMs
}, { op: 'click', humanize: true, source: 'agent', timeoutMs: 1500 })
eq('C63：scroll 步骤按 deltaY 映射到宿主 scroll', opCalls[1] && opCalls[1].params.target, { deltaY: 600 })
eq('C63：scroll 步骤把 selector 包成 target.target', opCalls[2] && opCalls[2].params.target, { target: { selector: '#more' } })

const clickBadScript = auto.validateAutomationScript({ id: 't-click-bad', steps: [{ action: 'click', params: {} }] })
const clickBadErr = await errInfo(() => auto.executeAutomationScript({ script: clickBadScript, file: 'memory', rootDir: AUTO_TMP }, {}, opHost))
check('C63：click 缺 target ⇒ AUTOMATION_STEP_INVALID', clickBadErr.code === 'AUTOMATION_STEP_INVALID' && clickBadErr.message.includes('click 步骤缺少'), `${clickBadErr.code} · ${clickBadErr.message}`)

const noOpHostScript = auto.validateAutomationScript({ id: 't-click-nohost', steps: [{ action: 'click', params: { target: { selector: '#x' } } }] })
const noOpHostErr = await errInfo(() => auto.executeAutomationScript({ script: noOpHostScript, file: 'memory', rootDir: AUTO_TMP }, {}, { info: () => ({ url: 'http://x/1' }) }))
check('C63：宿主缺 runOp ⇒ AUTOMATION_HOST_MISSING', noOpHostErr.code === 'AUTOMATION_HOST_MISSING', `${noOpHostErr.code} · ${noOpHostErr.message}`)

let navClock = 0
const navDeps = { now: () => navClock, sleep: async (ms) => { navClock += ms } }
const navScript = auto.validateAutomationScript({ id: 't-nav', steps: [{ action: 'waitForNavigation', params: { urlIncludes: 'page2', settleMs: 300, timeoutMs: 2000 } }] })
const navRes = await auto.executeAutomationScript({ script: navScript, file: 'memory', rootDir: AUTO_TMP }, {}, { info: () => ({ url: 'http://x/page2', title: '落地页' }) }, { deps: navDeps })
eq('C63：waitForNavigation 命中 urlIncludes 且等到 URL 稳定', navRes.steps[0].value && { matched: navRes.steps[0].value.matched, url: navRes.steps[0].value.url }, { matched: true, url: 'http://x/page2' })
check('C63：waitForNavigation 未稳定前不提前返回（settleMs 生效）', navRes.steps[0].value.settledMs >= 300, String(navRes.steps[0].value.settledMs))

const navPlainScript = auto.validateAutomationScript({ id: 't-nav-plain', steps: [{ action: 'waitForNavigation', params: { settleMs: 100, timeoutMs: 2000 } }] })
const navPlainRes = await auto.executeAutomationScript({ script: navPlainScript, file: 'memory', rootDir: AUTO_TMP }, {}, { info: () => ({ url: 'http://x/still' }) }, { deps: navDeps })
check('C63：waitForNavigation 不给 urlIncludes 时按 URL 稳定判定', navPlainRes.steps[0].value.matched === true && navPlainRes.steps[0].value.url === 'http://x/still', JSON.stringify(navPlainRes.steps[0].value))

const navTimeoutScript = auto.validateAutomationScript({ id: 't-nav-timeout', steps: [{ action: 'waitForNavigation', params: { urlIncludes: 'expected-page', timeoutMs: 300 } }] })
const navTimeoutErr = await errInfo(() => auto.executeAutomationScript({ script: navTimeoutScript, file: 'memory', rootDir: AUTO_TMP }, {}, { info: () => ({ url: 'http://x/old' }) }, { deps: navDeps }))
check('C63：waitForNavigation 未命中 ⇒ AUTOMATION_NAVIGATION_TIMEOUT', navTimeoutErr.code === 'AUTOMATION_NAVIGATION_TIMEOUT' && navTimeoutErr.message.includes('URL 未包含'), `${navTimeoutErr.code} · ${navTimeoutErr.message}`)

/* ---------------- C64：自动化脚本界面接线（共享契约 → 主进程 → preload） ---------------- */
const SHARED_TYPES_SRC = fs.readFileSync(path.join(ROOT, 'electron', 'shared', 'types.ts'), 'utf8')
const MAIN_INDEX_SRC = fs.readFileSync(path.join(MAIN_DIR, 'index.ts'), 'utf8')
const PRELOAD_SRC = fs.readFileSync(path.join(ROOT, 'electron', 'preload', 'index.ts'), 'utf8')
check('C64：共享契约声明 automation 组与界面侧类型',
  /automation:\s*\{/.test(SHARED_TYPES_SRC) &&
    ['AutomationScriptList', 'AutomationScriptInfo', 'AutomationVariableInfo', 'AutomationStepInfo',
      'AutomationRunOutcome', 'AutomationRunResultInfo', 'AutomationStepResultInfo'].every((t) =>
      SHARED_TYPES_SRC.includes(`export interface ${t} `)),
  'automation 组 / 类型声明')
eq('C64：主进程注册三个自动化脚本 IPC', [
  MAIN_INDEX_SRC.includes("ipcMain.handle('automation:list'"),
  MAIN_INDEX_SRC.includes("'automation:run'"),
  MAIN_INDEX_SRC.includes("ipcMain.handle('automation:reveal-local-dir'")
], [true, true, true])
check('C64：界面触发的运行用 source=ui（写操作不弹确认卡）',
  MAIN_INDEX_SRC.includes("hostRunAutomationScript(String(scriptId ?? ''), variables ?? {}, undefined, 'ui')"),
  'source=ui')
check('C64：automation:list 同时返回本地与内置两个目录',
  MAIN_INDEX_SRC.includes('localDir: paths.localAutomationScriptsDir()') &&
    MAIN_INDEX_SRC.includes('bundledDir: paths.bundledAutomationScriptsDir()'),
  '两个目录')
check('C64：preload 暴露 automation 三个通道',
  /automation:\s*\{/.test(PRELOAD_SRC) &&
    PRELOAD_SRC.includes("ipcRenderer.invoke('automation:list')") &&
    PRELOAD_SRC.includes("ipcRenderer.invoke('automation:run'") &&
    PRELOAD_SRC.includes("ipcRenderer.invoke('automation:reveal-local-dir')"),
  'preload automation')
check('C64：脚本清单带步骤摘要/来源/默认值（界面要显示）',
  HOST_SERVICE_SRC.includes('stepList:') && HOST_SERVICE_SRC.includes('origin:') &&
    HOST_SERVICE_SRC.includes('defaultValue:'),
  'host-service 列表字段')

/* ---------------- C65：脚本草稿校验与落盘（界面里新建 / 编辑脚本） ---------------- */
const fnOk = auto.checkAutomationFnSource('(ctx) => ({ title: ctx.page.title })')
const fnBad = String(auto.checkAutomationFnSource('(ctx) => ({ title: '))
const fnEmpty = String(auto.checkAutomationFnSource(''))
const fnStmt = String(auto.checkAutomationFnSource('const a = 1; return a'))
check('C65：fn 语法检查：合法箭头函数通过', fnOk === null, String(fnOk))
check('C65：fn 语法检查：坏语法被拦下并带错误文案', fnBad.length > 0, fnBad.slice(0, 120))
check('C65：fn 语法检查：空 fn 被拦下', fnEmpty.includes('不能为空'), fnEmpty)
check('C65：fn 语法检查：多语句写法被拦下（必须是单表达式）', fnStmt.length > 0, fnStmt.slice(0, 120))

const c65GoodDraft = {
  id: 'c65-good',
  name: 'C65 样例',
  startUrl: '{{url}}',
  variables: [{ key: 'url', label: '网址', required: true }],
  steps: [
    { action: 'wait', duration: 100 },
    { action: 'execute', params: { saveAs: 'a', fn: '(ctx) => ({ t: ctx.page.title })' } }
  ]
}
const c65GoodCheck = auto.checkAutomationScriptDraft(c65GoodDraft)
check('C65：草稿校验：合法草稿通过', c65GoodCheck.ok === true, JSON.stringify(c65GoodCheck.errors))
check('C65：草稿校验：动作不在白名单要报错',
  auto.checkAutomationScriptDraft({ id: 'x', steps: [{ action: 'teleport' }] }).errors.some((e) => e.includes('白名单')))
check('C65：草稿校验：模板变量未声明要报错',
  auto.checkAutomationScriptDraft({ id: 'x', startUrl: '{{nope}}', steps: [{ action: 'wait' }] }).errors.some((e) => e.includes('nope')))
check('C65：草稿校验：fn 语法错要报错',
  auto.checkAutomationScriptDraft({ id: 'x', steps: [{ action: 'execute', params: { fn: '(ctx) => ({' } }] }).errors.some((e) => e.includes('fn')))
check('C65：草稿校验：结构非法（空 steps）要报错',
  auto.checkAutomationScriptDraft({ id: 'x', steps: [] }).errors.length > 0)
check('C65：草稿校验：重复变量 key 要报错',
  auto.checkAutomationScriptDraft({ id: 'x', variables: [{ key: 'a' }, { key: 'a' }], steps: [{ action: 'wait' }] }).errors.some((e) => e.includes('重复')))
check('C65：草稿校验：没有起始地址只给警告（不是错误）',
  auto.checkAutomationScriptDraft({ id: 'x', steps: [{ action: 'wait' }] }).warnings.length > 0 &&
    auto.checkAutomationScriptDraft({ id: 'x', steps: [{ action: 'wait' }] }).ok === true)

const C65_DIR = path.join(AUTO_TMP, 'c65-saved')
const c65Saved = auto.saveAutomationScriptFile(C65_DIR, c65GoodDraft)
check('C65：保存脚本：文件真的落盘（文件名 = id.json）',
  fs.existsSync(c65Saved.file) && path.basename(c65Saved.file) === 'c65-good.json', c65Saved.file)
const c65Raw = JSON.parse(fs.readFileSync(c65Saved.file, 'utf8'))
check('C65：保存脚本：落盘内容是脚本 JSON（id 一致、步骤 2 条）',
  c65Raw.id === 'c65-good' && Array.isArray(c65Raw.steps) && c65Raw.steps.length === 2,
  JSON.stringify({ id: c65Raw.id, steps: c65Raw.steps?.length }))
check('C65：保存脚本：保存后能被加载器读回',
  auto.loadAutomationScripts([C65_DIR]).scripts.map((s) => s.script.id).includes('c65-good'))
check('C65：保存脚本：校验不过的草稿不落盘',
  syncErrCode(() => auto.saveAutomationScriptFile(C65_DIR, { id: 'bad id', steps: [] })) === 'AUTOMATION_SCRIPT_INVALID')
check('C65：保存脚本：目标文件越出本地目录要拒绝',
  syncErrCode(() => auto.saveAutomationScriptFile(C65_DIR, c65GoodDraft, path.join(AUTO_TMP, 'evil.json'))) === 'AUTOMATION_SCRIPT_INVALID')
const c65Target = path.join(C65_DIR, 'renamed-file.json')
const c65Resaved = auto.saveAutomationScriptFile(C65_DIR, { ...c65GoodDraft, name: '改名了' }, c65Target)
check('C65：保存脚本：编辑已有脚本时写回同一个文件（不新建第二份）',
  c65Resaved.file === c65Target && fs.existsSync(c65Target) &&
    JSON.parse(fs.readFileSync(c65Target, 'utf8')).name === '改名了',
  c65Resaved.file)

const EDITOR_SRC = fs.readFileSync(path.join(ROOT, 'src', 'views', 'AutomationScriptEditor.tsx'), 'utf8')
const AUTO_VIEW_SRC = fs.readFileSync(path.join(ROOT, 'src', 'views', 'AutomationScripts.tsx'), 'utf8')
check('C65：共享契约声明草稿校验/原文/保存结果三类型',
  ['AutomationDraftCheck', 'AutomationScriptDraft', 'AutomationSaveOutcome'].every((t) =>
    SHARED_TYPES_SRC.includes(`export interface ${t} `)), '三类')
check('C65：主进程注册三个新 IPC（validate/read/save）',
  MAIN_INDEX_SRC.includes("ipcMain.handle('automation:validate'") &&
    MAIN_INDEX_SRC.includes("ipcMain.handle('automation:read'") &&
    MAIN_INDEX_SRC.includes("ipcMain.handle('automation:save'"), 'validate/read/save')
check('C65：preload 暴露三个新通道',
  PRELOAD_SRC.includes("ipcRenderer.invoke('automation:validate'") &&
    PRELOAD_SRC.includes("ipcRenderer.invoke('automation:read'") &&
    PRELOAD_SRC.includes("ipcRenderer.invoke('automation:save'"), 'preload')
check('C65：host-service 暴露草稿校验/读原文/保存三个入口',
  HOST_SERVICE_SRC.includes('export function hostValidateAutomationDraft(') &&
    HOST_SERVICE_SRC.includes('export function hostReadAutomationScript(') &&
    HOST_SERVICE_SRC.includes('export function hostSaveAutomationScript('), 'host-service')
check('C65：界面有编辑器组件（保存 + 实时校验 + 三种模式）',
  EDITOR_SRC.replace(/\s+/g, '').includes('api.automation.validate(script)') &&
    EDITOR_SRC.replace(/\s+/g, '').includes('api.automation.save(script,targetFile)') &&
    EDITOR_SRC.includes('data-testid="auto-ed-save"') &&
    EDITOR_SRC.includes("mode === 'copy'"), 'editor')
check('C65：脚本视图接入新建/编辑入口',
  AUTO_VIEW_SRC.includes('data-testid="auto-new"') &&
    AUTO_VIEW_SRC.includes('data-testid="auto-edit"') &&
    AUTO_VIEW_SRC.includes('<AutomationScriptEditor'), '视图接线')

/* ---------------- C66：自动化脚本运行历史（落用户数据目录 · 界面回看） ---------------- */

const c66Dir = path.join(AUTO_TMP, 'c66-history')
const c66File = path.join(c66Dir, 'automation-runs.json')
check('C66：运行历史：文件不存在时读到空数组',
  Array.isArray(auto.loadAutomationRunHistory(c66File)) && auto.loadAutomationRunHistory(c66File).length === 0)

const c66Now = new Date('2026-12-21T08:00:00.000Z')
const c66Result = {
  scriptId: 'c66-demo',
  name: 'C66 样例脚本',
  startedAt: '2026-12-21 16:00:00',
  durationMs: 1234,
  steps: [
    { index: 1, action: 'wait', description: '等一下', durationMs: 400, value: { waitedMs: 400 } },
    { index: 2, action: 'execute', description: '抓正文', durationMs: 800, value: { title: '标题', contentText: 'x'.repeat(3000) } }
  ],
  outputs: { savedMarkdown: { file: { name: 'c66.md', path: '/tmp/c66.md' }, bytes: 12 } },
  contextKeys: ['article', 'savedMarkdown']
}
const c66Entry = auto.buildAutomationRunHistoryEntry({
  scriptId: 'c66-demo',
  name: 'C66 样例脚本',
  ok: true,
  durationMs: 1234,
  source: 'ui',
  variables: { url: 'https://example.com/article', body: 'y'.repeat(2500) },
  result: c66Result,
  now: c66Now
})
check('C66：运行历史条目：成功条目带脚本 id/名称/source',
  c66Entry.ok === true && c66Entry.scriptId === 'c66-demo' && c66Entry.name === 'C66 样例脚本' && c66Entry.source === 'ui',
  JSON.stringify({ ok: c66Entry.ok, id: c66Entry.scriptId, source: c66Entry.source }))
check('C66：运行历史条目：步骤与产物摘要保留',
  c66Entry.steps.length === 2 && c66Entry.steps[0].action === 'wait' &&
    c66Entry.outputs.savedMarkdown && c66Entry.outputs.savedMarkdown.file.path === '/tmp/c66.md')
const c66LongStep = c66Entry.steps[1].value && c66Entry.steps[1].value.contentText
check('C66：运行历史条目：长文本被截断并带原长说明',
  typeof c66LongStep === 'string' && c66LongStep.includes('已截断') && c66LongStep.length < 1200,
  `len=${c66LongStep && c66LongStep.length}`)
check('C66：运行历史条目：超长变量也被截断',
  c66Entry.variables.body.includes('已截断') && c66Entry.variables.url === 'https://example.com/article')

const c66Appended = auto.appendAutomationRunHistory(c66File, c66Entry)
check('C66：运行历史落盘：文件真的写入', fs.existsSync(c66File) && c66Appended.length === 1, c66File)
const c66Loaded = auto.loadAutomationRunHistory(c66File)
check('C66：运行历史读回：内容一致',
  c66Loaded.length === 1 && c66Loaded[0].id === c66Entry.id && c66Loaded[0].ok === true && c66Loaded[0].steps.length === 2)
check('C66：运行历史落盘：不留临时文件',
  fs.readdirSync(c66Dir).filter((f) => f.includes('.tmp')).length === 0, fs.readdirSync(c66Dir).join(','))

const c66Fail = auto.buildAutomationRunHistoryEntry({
  scriptId: 'c66-demo', name: 'C66 样例脚本', ok: false, error: 'AUTOMATION_ASSERT_FAILED: 页面出现坏状态',
  durationMs: 50, source: 'agent', variables: {}, result: null, now: c66Now
})
const c66AfterFail = auto.appendAutomationRunHistory(c66File, c66Fail)
check('C66：失败运行也记历史（ok=false + error）',
  c66AfterFail.length === 2 && c66AfterFail[0].ok === false &&
    String(c66AfterFail[0].error).includes('AUTOMATION_ASSERT_FAILED') && c66AfterFail[0].source === 'agent')
check('C66：最新一条排在最前', c66AfterFail[0].id === c66Fail.id && c66AfterFail[1].id === c66Entry.id)

const c66Other = auto.buildAutomationRunHistoryEntry({ scriptId: 'another-script', ok: true, durationMs: 5, variables: {}, result: null, now: c66Now })
auto.appendAutomationRunHistory(c66File, c66Other)
check('C66：历史文件损坏时容错读空', (() => { fs.writeFileSync(c66File, '{bad json', 'utf8'); return auto.loadAutomationRunHistory(c66File).length === 0 })())
check('C66：历史文件损坏后再追加可从零恢复', (() => {
  const r = auto.appendAutomationRunHistory(c66File, c66Entry)
  return r.length === 1 && auto.loadAutomationRunHistory(c66File).length === 1
})())

const c66CapFile = path.join(c66Dir, 'cap-runs.json')
for (let i = 0; i < 7; i++) {
  const capEntry = auto.buildAutomationRunHistoryEntry({ scriptId: `cap-${i}`, ok: true, durationMs: i, variables: {}, result: null, now: c66Now })
  auto.appendAutomationRunHistory(c66CapFile, capEntry, 5)
}
const c66Capped = auto.loadAutomationRunHistory(c66CapFile)
check('C66：历史条数有上限（超限丢最老）',
  c66Capped.length === 5 && c66Capped[0].scriptId === 'cap-6' && c66Capped[4].scriptId === 'cap-2',
  c66Capped.map((x) => x.scriptId).join(','))
check('C66：默认上限常量 = 50', auto.AUTOMATION_RUN_HISTORY_LIMIT === 50, String(auto.AUTOMATION_RUN_HISTORY_LIMIT))

check('C66：host-service 提供历史读取并在运行后落历史',
  HOST_SERVICE_SRC.includes('export function hostListAutomationRuns(') &&
    HOST_SERVICE_SRC.includes('appendAutomationRunHistory(paths.automationRunsFile(), entry)') &&
    HOST_SERVICE_SRC.includes('buildAutomationRunHistoryEntry('), 'host-service')
check('C66：共享契约声明 AutomationRunHistoryEntry 且 EcclawApi.automation 增 runs',
  SHARED_TYPES_SRC.includes('export interface AutomationRunHistoryEntry ') &&
    /automation:\s*\{[\s\S]*?runs\(scriptId\?: string\)/.test(SHARED_TYPES_SRC), 'types')
check('C66：主进程注册 automation:runs IPC', MAIN_INDEX_SRC.includes("ipcMain.handle('automation:runs'"), 'index')
check('C66：preload 暴露 automation.runs 通道', PRELOAD_SRC.includes("ipcRenderer.invoke('automation:runs'"), 'preload')
check('C66：界面有运行历史区并接入 api.automation.runs',
  AUTO_VIEW_SRC.replace(/\s+/g, '').includes('api.automation.runs()') &&
    AUTO_VIEW_SRC.includes('data-testid="auto-history-item"') &&
    AUTO_VIEW_SRC.includes('data-testid="auto-history"'), '视图')
check('C66：paths 暴露 automationRunsFile（可 env 覆盖）',
  fs.readFileSync(path.join(MAIN_DIR, 'paths.ts'), 'utf8').includes('automationRunsFile: () =>') &&
    fs.readFileSync(path.join(MAIN_DIR, 'paths.ts'), 'utf8').includes('ECCLAW_AUTOMATION_RUNS_FILE'), 'paths')

/* ---------------- C67：删除本地脚本（仅本地 .json 普通文件 · 界面二次确认） ---------------- */
const c67Dir = path.join(AUTO_TMP, 'c67-delete')
const c67Saved = auto.saveAutomationScriptFile(c67Dir, c65GoodDraft)
const c67File = c67Saved.file
let c67Del = null
try {
  c67Del = auto.deleteAutomationScriptFile(c67Dir, c67File)
} catch (e) {
  c67Del = { err: String(e) }
}
check('C67：删除脚本：本地脚本文件真的被删掉',
  c67Del && c67Del.file === path.resolve(c67File) && !fs.existsSync(c67File), JSON.stringify(c67Del))
check('C67：删除脚本：删后清单不再出现该脚本', auto.loadAutomationScripts([c67Dir]).scripts.length === 0)

const c67Outside = path.join(AUTO_TMP, 'c67-outside.json')
fs.writeFileSync(c67Outside, JSON.stringify(c65GoodDraft), 'utf8')
check('C67：删除脚本：目录外的 json 文件拒绝删除（文件仍在）',
  syncErrCode(() => auto.deleteAutomationScriptFile(c67Dir, c67Outside)) === 'AUTOMATION_SCRIPT_DELETE_REJECTED' &&
    fs.existsSync(c67Outside))
check('C67：删除脚本：用 .. 穿越到目录外也拒绝',
  syncErrCode(() => auto.deleteAutomationScriptFile(c67Dir, path.join(c67Dir, '..', 'c67-outside.json'))) ===
      'AUTOMATION_SCRIPT_DELETE_REJECTED' && fs.existsSync(c67Outside))
const c67Txt = path.join(c67Dir, 'keep.txt')
fs.mkdirSync(c67Dir, { recursive: true })
fs.writeFileSync(c67Txt, 'keep', 'utf8')
check('C67：删除脚本：非 .json 文件拒绝删除（文件仍在）',
  syncErrCode(() => auto.deleteAutomationScriptFile(c67Dir, c67Txt)) === 'AUTOMATION_SCRIPT_DELETE_REJECTED' &&
    fs.existsSync(c67Txt))
check('C67：删除脚本：空路径拒绝',
  syncErrCode(() => auto.deleteAutomationScriptFile(c67Dir, '')) === 'AUTOMATION_SCRIPT_DELETE_REJECTED')
check('C67：删除脚本：不存在的文件报 NOT_FOUND',
  syncErrCode(() => auto.deleteAutomationScriptFile(c67Dir, path.join(c67Dir, 'nope.json'))) ===
    'AUTOMATION_SCRIPT_NOT_FOUND')
const c67Broken = path.join(c67Dir, 'broken.json')
fs.writeFileSync(c67Broken, '{bad json', 'utf8')
let c67BrokenOk = false
try {
  auto.deleteAutomationScriptFile(c67Dir, c67Broken)
  c67BrokenOk = !fs.existsSync(c67Broken)
} catch {
  c67BrokenOk = false
}
check('C67：删除脚本：写坏的 JSON 也能删（不依赖解析内容）', c67BrokenOk)
const c67Folder = path.join(c67Dir, 'folder.json')
fs.mkdirSync(c67Folder, { recursive: true })
check('C67：删除脚本：同名文件夹不是普通文件，拒绝删除',
  syncErrCode(() => auto.deleteAutomationScriptFile(c67Dir, c67Folder)) === 'AUTOMATION_SCRIPT_DELETE_REJECTED' &&
    fs.existsSync(c67Folder))
const c67Bundled = path.join(ROOT, 'resources', 'automation-scripts', 'web-article.json')
check('C67：删除脚本：把内置脚本路径塞给本地目录根也拒绝（文件仍在）',
  syncErrCode(() => auto.deleteAutomationScriptFile(c67Dir, c67Bundled)) === 'AUTOMATION_SCRIPT_DELETE_REJECTED' &&
    fs.existsSync(c67Bundled))

check('C67：host-service 暴露 hostDeleteAutomationScript 并限定本地目录',
  HOST_SERVICE_SRC.includes('export function hostDeleteAutomationScript(') &&
    HOST_SERVICE_SRC.includes('deleteAutomationScriptFile(paths.localAutomationScriptsDir(), file)'), 'host-service')
check('C67：共享契约声明 AutomationDeleteOutcome 且 EcclawApi.automation 增 delete',
  SHARED_TYPES_SRC.includes('export interface AutomationDeleteOutcome ') &&
    /automation:\s*\{[\s\S]*?delete\(file: string\)/.test(SHARED_TYPES_SRC), 'types')
check('C67：主进程注册 automation:delete IPC', MAIN_INDEX_SRC.includes("ipcMain.handle('automation:delete'"), 'index')
check('C67：preload 暴露 automation.delete 通道', PRELOAD_SRC.includes("ipcRenderer.invoke('automation:delete'"), 'preload')
check('C67：界面本地脚本有删除入口且必须二次确认',
  AUTO_VIEW_SRC.includes("selected.origin === 'local'") &&
    AUTO_VIEW_SRC.includes('data-testid="auto-delete"') &&
    AUTO_VIEW_SRC.includes('data-testid="auto-delete-confirm"') &&
    AUTO_VIEW_SRC.replace(/\s+/g, '').includes('api.automation.delete('), '视图')
check('C67：界面问题列表可删本地坏脚本并带确认',
  AUTO_VIEW_SRC.includes('data-testid="auto-issue-delete"') &&
    AUTO_VIEW_SRC.includes('data-testid="auto-issue-delete-confirm"') &&
    AUTO_VIEW_SRC.includes('isInsideDir('), '视图')
check('C67：src/api.ts 转出 AutomationDeleteOutcome',
  fs.readFileSync(path.join(ROOT, 'src', 'api.ts'), 'utf8').includes('AutomationDeleteOutcome'))

/* ---------------- C68：运行历史删除 / 清空（只动 automation-runs.json） ---------------- */
const c68Dir = path.join(AUTO_TMP, 'c68-runs')
const c68File = path.join(c68Dir, 'automation-runs.json')
const c68MakeEntry = (id, scriptId = 'local-ui-demo') => ({
  id,
  scriptId,
  name: '演示脚本',
  ok: true,
  startedAt: '2026-12-21 10:00:00',
  finishedAt: '2026-12-21T02:00:00.000Z',
  durationMs: 120,
  source: 'ui',
  variables: {},
  steps: [],
  outputs: {}
})
fs.mkdirSync(c68Dir, { recursive: true })
fs.writeFileSync(
  c68File,
  JSON.stringify([c68MakeEntry('r3'), c68MakeEntry('r2'), c68MakeEntry('r1')], null, 2) + '\n',
  'utf8'
)
const c68Del = auto.deleteAutomationRunHistoryEntry(c68File, 'r2')
const c68AfterDel = auto.loadAutomationRunHistory(c68File)
check('C68：删除历史：删中间一条后剩余 2 条且顺序不变',
  c68Del.removed === 1 && c68Del.remaining === 2 &&
    c68AfterDel.length === 2 && c68AfterDel[0].id === 'r3' && c68AfterDel[1].id === 'r1',
  JSON.stringify(c68Del))
check('C68：删除历史：盘上 JSON 可解析且无临时文件残留',
  Array.isArray(JSON.parse(fs.readFileSync(c68File, 'utf8'))) &&
    !fs.existsSync(`${c68File}.${process.pid}.tmp`))
const c68BeforeBad = fs.readFileSync(c68File, 'utf8')
check('C68：删除历史：id 不存在报 NOT_FOUND 且文件不变',
  syncErrCode(() => auto.deleteAutomationRunHistoryEntry(c68File, 'nope')) === 'AUTOMATION_RUN_NOT_FOUND' &&
    fs.readFileSync(c68File, 'utf8') === c68BeforeBad)
check('C68：删除历史：空 id 报 DELETE_REJECTED',
  syncErrCode(() => auto.deleteAutomationRunHistoryEntry(c68File, '   ')) === 'AUTOMATION_RUN_DELETE_REJECTED')
const c68LastDel = auto.deleteAutomationRunHistoryEntry(c68File, 'r3')
const c68LastDel2 = auto.deleteAutomationRunHistoryEntry(c68File, 'r1')
let c68EmptyRaw = null
try {
  c68EmptyRaw = JSON.parse(fs.readFileSync(c68File, 'utf8'))
} catch {
  c68EmptyRaw = null
}
check('C68：删除历史：删掉最后一条后文件写回合法 []',
  c68LastDel.remaining === 1 && c68LastDel2.remaining === 0 &&
    Array.isArray(c68EmptyRaw) && c68EmptyRaw.length === 0,
  JSON.stringify({ a: c68LastDel, b: c68LastDel2 }))
const c68Keep = path.join(c68Dir, 'keep.txt')
const c68Side = path.join(c68Dir, 'artifact.md')
fs.writeFileSync(c68Keep, 'keep', 'utf8')
fs.writeFileSync(c68Side, '# artifact', 'utf8')
fs.writeFileSync(
  c68File,
  JSON.stringify([c68MakeEntry('a1'), c68MakeEntry('a2', 'other-script')], null, 2) + '\n',
  'utf8'
)
const c68Clear = auto.clearAutomationRunHistory(c68File)
check('C68：清空历史：removed 计数正确且 load 为 0',
  c68Clear.removed === 2 && auto.loadAutomationRunHistory(c68File).length === 0,
  JSON.stringify(c68Clear))
check('C68：清空历史：只动 automation-runs.json（同目录旁路文件仍在）',
  fs.existsSync(c68Keep) && fs.existsSync(c68Side) &&
    fs.readFileSync(c68Keep, 'utf8') === 'keep' && fs.readFileSync(c68Side, 'utf8') === '# artifact')
const c68MissingDir = path.join(AUTO_TMP, 'c68-missing')
const c68MissingFile = path.join(c68MissingDir, 'automation-runs.json')
let c68MissingRes = null
try {
  c68MissingRes = auto.clearAutomationRunHistory(c68MissingFile)
} catch (e) {
  c68MissingRes = { err: String(e) }
}
check('C68：清空历史：文件不存在 ⇒ removed=0 且不创建文件',
  c68MissingRes && c68MissingRes.removed === 0 &&
    !fs.existsSync(c68MissingFile) && !fs.existsSync(c68MissingDir),
  JSON.stringify(c68MissingRes))
const c68BrokenFile = path.join(c68Dir, 'broken-runs.json')
fs.writeFileSync(c68BrokenFile, '{bad json', 'utf8')
const c68BrokenClear = auto.clearAutomationRunHistory(c68BrokenFile)
let c68BrokenJson = null
try {
  c68BrokenJson = JSON.parse(fs.readFileSync(c68BrokenFile, 'utf8'))
} catch {
  c68BrokenJson = null
}
check('C68：清空历史：损坏文件写回合法 []（removed=0）',
  c68BrokenClear.removed === 0 && Array.isArray(c68BrokenJson) && c68BrokenJson.length === 0)
check('C68：host-service 暴露 hostDeleteAutomationRun / hostClearAutomationRuns 并固定 automationRunsFile',
  HOST_SERVICE_SRC.includes('export function hostDeleteAutomationRun(') &&
    HOST_SERVICE_SRC.includes('export function hostClearAutomationRuns(') &&
    HOST_SERVICE_SRC.includes('deleteAutomationRunHistoryEntry(paths.automationRunsFile(), id)') &&
    HOST_SERVICE_SRC.includes('clearAutomationRunHistory(paths.automationRunsFile())'), 'host-service')
check('C68：共享契约声明 AutomationRunDeleteOutcome 且 EcclawApi.automation 增 deleteRun/clearRuns',
  SHARED_TYPES_SRC.includes('export interface AutomationRunDeleteOutcome ') &&
    /automation:\s*\{[\s\S]*?deleteRun\(id: string\)/.test(SHARED_TYPES_SRC) &&
    /automation:\s*\{[\s\S]*?clearRuns\(\)/.test(SHARED_TYPES_SRC), 'types')
check('C68：主进程注册 automation:runs-delete / automation:runs-clear IPC',
  MAIN_INDEX_SRC.includes("ipcMain.handle('automation:runs-delete'") &&
    MAIN_INDEX_SRC.includes("ipcMain.handle('automation:runs-clear'"), 'index')
check('C68：preload 暴露 automation.deleteRun / clearRuns 通道',
  PRELOAD_SRC.includes("ipcRenderer.invoke('automation:runs-delete'") &&
    PRELOAD_SRC.includes("ipcRenderer.invoke('automation:runs-clear'"), 'preload')
check('C68：界面运行历史有单条删除 + 清空全部入口且必须二次确认',
  AUTO_VIEW_SRC.includes('data-testid="auto-history-clear"') &&
    AUTO_VIEW_SRC.includes('data-testid="auto-history-clear-confirm"') &&
    AUTO_VIEW_SRC.includes('data-testid="auto-history-delete"') &&
    AUTO_VIEW_SRC.includes('data-testid="auto-history-delete-confirm"') &&
    AUTO_VIEW_SRC.replace(/\s+/g, '').includes('api.automation.clearRuns(') &&
    AUTO_VIEW_SRC.replace(/\s+/g, '').includes('api.automation.deleteRun('), '视图')
check('C68：src/api.ts 转出 AutomationRunDeleteOutcome',
  fs.readFileSync(path.join(ROOT, 'src', 'api.ts'), 'utf8').includes('AutomationRunDeleteOutcome'))

fs.rmSync(AUTO_TMP, { recursive: true, force: true })

cleanupSelftestDir()

const failed = results.filter((r) => !r.ok)
console.log(`\n=== c55 taobao package selftest: ${results.length - failed.length}/${results.length} PASS, FAIL=${failed.length} ===`)
process.exit(failed.length === 0 ? 0 : 1)

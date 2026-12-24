// E7：搜推平台包落地 + 票据 + 写护栏门"未安装 fail-closed"自测
//
// 用法：node electron/main/platform-package/searchpush-package.selftest.mjs
//
// 纪律：零依赖（只用 node 内置）；只读仓内资源；票据用例只写 C:\Temp\ecclaw-verify\；
// 不启动 Electron、不联网、不触真站。最后一行输出 JSON 供 ecommerce-selftest 解析。

import { registerHooks, createRequire } from 'node:module'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'electron') {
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
const PKG = path.join(BUNDLED, 'searchpush')
const VERIFY_ROOT = process.env.ECCLAW_VERIFY_DIR || 'C:/Temp/ecclaw-verify'
const TICKET_TMP = path.join(VERIFY_ROOT, 'searchpush-selftest')

const results = []
function check(name, ok, detail) {
  results.push({ name, ok: Boolean(ok) })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` · ${detail}` : ''}`)
}
function eq(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  check(name, ok, ok ? String(JSON.stringify(actual)) : `got=${JSON.stringify(actual)} want=${JSON.stringify(expected)}`)
}

/* ---------------- 1. 清单：双表口径 + docs 指针 ---------------- */
const manifest = JSON.parse(fs.readFileSync(path.join(PKG, 'manifest.json'), 'utf8'))
check('清单：packageId=searchpush', manifest.packageId === 'searchpush', manifest.packageId)
check('清单：版本 0.1.0 且 matchPriority=20（覆盖 taobao 的 10）', manifest.version === '0.1.0' && manifest.matchPriority === 20, `${manifest.version}/${manifest.matchPriority}`)
check('清单：站点匹配含 myseller 与 market.m.taobao.com',
  Array.isArray(manifest.match) && manifest.match.includes('myseller.taobao.com') && manifest.match.includes('market.m.taobao.com'),
  JSON.stringify(manifest.match))
check('清单：声明了 4 个页面', Array.isArray(manifest.pages) && manifest.pages.length === 4, `pages=${(manifest.pages || []).length}`)
const declared = []
for (const page of manifest.pages || []) {
  check(`清单：页面 ${page.id} 声明了 actions`, Array.isArray(page.actions) && page.actions.length > 0)
  check(`清单：页面 ${page.id} 声明了 automationActions`, Array.isArray(page.automationActions) && page.automationActions.length > 0)
  for (const id of page.automationActions || []) {
    check(`双表口径：${id} 同时登记在 actions`, (page.actions || []).includes(id))
  }
  for (const id of page.actions || []) declared.push(id)
}
check('清单：能力 id 均为点分三段', declared.every((id) => /^searchpush\.[a-z]+\.[a-zA-Z]+$/.test(id)), declared.join(','))
check('清单：至少 1 个可执行动作', declared.length >= 9, `capabilities=${declared.length}`)

/* ---------------- 2. 加载器 + 挂载 ---------------- */
const { loadPackageDir } = await import('./loader.ts')
const { resolveMountForUrl } = await import('./mount.ts')
const loaded = loadPackageDir(PKG)
check('加载器：searchpush 包 ok', loaded?.ok === true,
  loaded ? (loaded.issues || []).map((i) => `${i.code}/${i.severity}`).join(',') || 'no-issues' : 'null')
check('加载器：4 篇站点知识文档存在且非空',
  (loaded?.pages || []).length === 4 && (loaded?.pages || []).every((p) => p.docsExists && p.docsBytes > 0),
  (loaded?.pages || []).map((p) => `${p.id}:${p.docsBytes}B`).join(' '))

const roots = [BUNDLED]
const m1 = resolveMountForUrl('https://myseller.taobao.com/home.htm/SellManage', roots)
check('挂载：myseller.taobao.com 命中 searchpush（优先级 20 压过 taobao）', m1?.packageId === 'searchpush', m1?.packageId ?? 'null')
const m2 = resolveMountForUrl('https://market.m.taobao.com/app/x/page', roots)
check('挂载：market.m.taobao.com 命中 searchpush', m2?.packageId === 'searchpush', m2?.packageId ?? 'null')
check('挂载：子域 a.myseller.taobao.com 命中 searchpush',
  resolveMountForUrl('https://a.myseller.taobao.com/x', roots)?.packageId === 'searchpush')
check('挂载：淘宝 item 站仍命中 taobao（不受影响）',
  resolveMountForUrl('https://item.taobao.com/item.htm?id=1', roots)?.packageId === 'taobao')
check('挂载：未申报站点 fail-closed（null）',
  resolveMountForUrl('https://www.example.org/', roots) === null)
check('挂载：searchpush 挂载带回 4 篇文档正文',
  (m1?.docs || []).length === 4 && (m1?.docs || []).every((d) => d.content.trim().length > 0),
  (m1?.docs || []).map((d) => `${d.pageId}:${d.bytes}B`).join(' '))

/* ---------------- 3. runtime 能力面 ---------------- */
const require = createRequire(import.meta.url)
const runtime = require(path.join(PKG, 'runtime.cjs'))
check('runtime：导出 pages[] 共 4 页', Array.isArray(runtime.pages) && runtime.pages.length === 4, String(runtime.pages?.length))
const handlers = new Map()
for (const page of runtime.pages || []) {
  for (const [id, fn] of Object.entries(page.actions || {})) handlers.set(id, fn)
  for (const [id, fn] of Object.entries(page.automationActions || {})) handlers.set(id, fn)
}
for (const id of declared) {
  check(`runtime：声明的动作 ${id} 有处理器`, typeof handlers.get(id) === 'function')
}
const stubCtx = (over) => Object.assign({
  url: 'http://127.0.0.1:9001/material.html',
  tabId: 1,
  title: 'stub',
  capability: '',
  payload: {},
  sleep: async () => {},
  eval: async () => {
    throw new Error('SP_TEST_NO_PAGE')
  }
}, over || {})

const gh = await handlers.get('searchpush.guanghe.status')(stubCtx({ payload: {} }))
check('runtime：guanghe.status 诚实 adapted=false / SP_GUANGHE_NOT_ADAPTED',
  gh?.ok === true && gh?.adapted === false && gh?.code === 'SP_GUANGHE_NOT_ADAPTED', JSON.stringify(gh))

const rmNoTicket = await handlers.get('searchpush.material.remove')(stubCtx({ payload: { cid: 'cid-1', fixture: true } }))
check('runtime：无票据 remove 返 SP_TICKET_REQUIRED 且不触页面',
  rmNoTicket?.ok === false && rmNoTicket?.code === 'SP_TICKET_REQUIRED', JSON.stringify(rmNoTicket))
const rmBadHost = await handlers.get('searchpush.material.remove')(stubCtx({ url: 'https://evil.example.com/x', payload: { cid: 'cid-1', ticketId: 'spt-1234567890' } }))
check('runtime：非白名单主机 remove 返 SP_HOST_REJECTED',
  rmBadHost?.ok === false && rmBadHost?.code === 'SP_HOST_REJECTED', JSON.stringify(rmBadHost))
const subNoTicket = await handlers.get('searchpush.publish.submit')(stubCtx({ url: 'http://127.0.0.1:9001/publish.html', payload: { fixture: true } }))
check('runtime：无票据 submit 返 SP_TICKET_REQUIRED',
  subNoTicket?.ok === false && subNoTicket?.code === 'SP_TICKET_REQUIRED', JSON.stringify(subNoTicket))
const scanErr = await handlers.get('searchpush.material.scan')(stubCtx({ payload: { fixture: true } }))
check('runtime：页面求值失败时 scan 返 SP_SCAN_FAILED（不编数据）',
  scanErr?.ok === false && scanErr?.code === 'SP_SCAN_FAILED', JSON.stringify(scanErr))
const rdErr = await handlers.get('searchpush.material.readback')(stubCtx({ payload: { cid: 'cid-1' } }))
check('runtime：页面求值失败时 readback 返 SP_READBACK_FAILED',
  rdErr?.ok === false && rdErr?.code === 'SP_READBACK_FAILED', String(rdErr?.code))

const scanStub = await handlers.get('searchpush.material.scan')(stubCtx({
  payload: { fixture: true, ageDays: 90 },
  eval: async () => ({
    url: 'http://127.0.0.1:9001/material.html',
    count: 3,
    list: [
      { cid: 'cid-1', title: '旧素材A', publishedAt: 1700000000000, texts: ['非精选', '已完成流量扶持'] },
      { cid: 'cid-2', title: '精选素材B', publishedAt: Date.now() - 5 * 86400000, texts: ['平台精选', '流量加权中'] },
      { cid: 'cid-4', title: '无标签', publishedAt: Date.now() - 5 * 86400000, texts: [] }
    ]
  })
}))
check('runtime：scan 镜像口径（featured=1 / nonFeatured=1 / unsure=1 / toDelete=1）',
  scanStub?.ok === true && scanStub?.counts?.featured === 1 && scanStub?.counts?.nonFeatured === 1 &&
    scanStub?.counts?.unsure === 1 && scanStub?.counts?.toDelete === 1 &&
    scanStub?.list?.find((x) => x.cid === 'cid-1')?.eligible === true &&
    scanStub?.list?.find((x) => x.cid === 'cid-1')?.reason === '非精选+已完成流量扶持',
  JSON.stringify(scanStub?.counts))
const scanBlocked = await handlers.get('searchpush.material.scan')(stubCtx({
  payload: { fixture: true, verifyBlocked: true },
  eval: async () => ({ url: 'http://127.0.0.1:9001/material.html', count: 1, list: [{ cid: 'cid-1', title: 'x', publishedAt: 1700000000000, texts: ['非精选'] }] })
}))
check('runtime：verifyBlocked ⇒ blocked=true / list 清空 / toDelete=0',
  scanBlocked?.ok === true && scanBlocked?.blocked === true && (scanBlocked?.list || []).length === 0 && scanBlocked?.counts?.toDelete === 0,
  JSON.stringify({ blocked: scanBlocked?.blocked, toDelete: scanBlocked?.counts?.toDelete }))
const prepStub = await handlers.get('searchpush.publish.prepare')(stubCtx({
  url: 'http://127.0.0.1:9001/publish.html',
  payload: { fixture: true },
  eval: async () => ({ url: 'http://127.0.0.1:9001/publish.html', hasTitle: true, titleValue: '', hasRichText: true, richTextLength: 3, fileInputs: 1, hasSubmit: true, postId: '' })
}))
check('runtime：prepare 夹具页 ready=true / maxImageBytes=26214400',
  prepStub?.ok === true && prepStub?.ready === true && prepStub?.hostAllowed === true && prepStub?.maxImageBytes === 26214400,
  JSON.stringify({ ready: prepStub?.ready, mb: prepStub?.maxImageBytes }))
const prepOff = await handlers.get('searchpush.publish.prepare')(stubCtx({
  url: 'https://evil.example.com/publish.html',
  payload: {},
  eval: async () => ({ url: 'https://evil.example.com/publish.html', hasTitle: true, hasRichText: true, fileInputs: 0, hasSubmit: true, postId: '' })
}))
check('runtime：非白名单主机 prepare ready=false 且 hostAllowed=false',
  prepOff?.ok === true && prepOff?.ready === false && prepOff?.hostAllowed === false, JSON.stringify({ ready: prepOff?.ready, allowed: prepOff?.hostAllowed }))
const prodStub = await handlers.get('searchpush.product.list')(stubCtx({
  url: 'http://127.0.0.1:9001/product.html',
  eval: async () => ({ url: 'http://127.0.0.1:9001/product.html', count: 2, list: [{ itemId: '700001', title: '商品甲' }, { itemId: '700002', title: '商品乙' }] })
}))
check('runtime：product.list 返回 2 条 itemId+title',
  prodStub?.ok === true && prodStub?.count === 2 && prodStub?.list?.[0]?.itemId === '700001', JSON.stringify(prodStub?.list))

/* ---------------- 4. 票据：单次 / 过期 / op 不匹配 ---------------- */
const ticketMod = await import('../ecommerce/searchpush-ticket.ts')
fs.rmSync(TICKET_TMP, { recursive: true, force: true })
fs.mkdirSync(TICKET_TMP, { recursive: true })
const t0 = 1_800_000_000_000
const issP = ticketMod.issueTicket(TICKET_TMP, { op: 'publish', shop: 'shop-a', ttlMs: 10 * 60_000 }, t0)
check('票据：issue 成功且 id=spt-<32hex>',
  issP.ok === true && /^spt-[a-f0-9]{32}$/.test(issP.ticket?.id || '') && issP.ticket?.op === 'publish' && issP.ticket?.shop === 'shop-a',
  places(issP))
function places(x) { return JSON.stringify(x).slice(0, 160) }
const used1 = ticketMod.consumeTicket(TICKET_TMP, issP.ticket.id, 'publish', t0 + 1000)
check('票据：首次消费成功', used1.ok === true && used1.ticket?.usedAt === t0 + 1000, places(used1))
const used2 = ticketMod.consumeTicket(TICKET_TMP, issP.ticket.id, 'publish', t0 + 2000)
check('票据：同票重用 ⇒ SP_TICKET_USED', used2.ok === false && used2.code === 'SP_TICKET_USED', places(used2))
const issDel = ticketMod.issueTicket(TICKET_TMP, { op: 'prune-delete' }, t0)
check('票据：缺省 shop=shop-default', issDel.ok === true && issDel.ticket?.shop === 'shop-default', places(issDel))
const mis = ticketMod.consumeTicket(TICKET_TMP, issDel.ticket.id, 'publish', t0 + 1000)
check('票据：op 不匹配 ⇒ SP_TICKET_OP_MISMATCH', mis.ok === false && mis.code === 'SP_TICKET_OP_MISMATCH', places(mis))
const exp = ticketMod.consumeTicket(TICKET_TMP, issDel.ticket.id, 'prune-delete', t0 + 10 * 60_000 + 1)
check('票据：过期 ⇒ SP_TICKET_EXPIRED', exp.ok === false && exp.code === 'SP_TICKET_EXPIRED', places(exp))
const badOp = ticketMod.issueTicket(TICKET_TMP, { op: 'delete-all' }, t0)
check('票据：非法 op ⇒ SP_TICKET_OP_INVALID', badOp.ok === false && badOp.code === 'SP_TICKET_OP_INVALID', places(badOp))
const badShop = ticketMod.issueTicket(TICKET_TMP, { op: 'publish', shop: 'bad shop!' }, t0)
check('票据：非法 shop ⇒ SP_TICKET_SHOP_INVALID', badShop.ok === false && badShop.code === 'SP_TICKET_SHOP_INVALID', places(badShop))
const miss = ticketMod.consumeTicket(TICKET_TMP, '', 'publish', t0)
check('票据：空票据 ⇒ SP_TICKET_REQUIRED', miss.ok === false && miss.code === 'SP_TICKET_REQUIRED', places(miss))
const issClamp = ticketMod.issueTicket(TICKET_TMP, { op: 'retry', ttlMs: 999 * 60_000 }, t0)
check('票据：TTL 夹取上限 30 分钟', issClamp.ok === true && issClamp.ticket.expiresAt - issClamp.ticket.issuedAt === 30 * 60_000, places(issClamp))
check('票据：三类写能力映射正确',
  ticketMod.opForCapability('searchpush.publish.submit') === 'publish' &&
    ticketMod.opForCapability('searchpush.publish.retry') === 'retry' &&
    ticketMod.opForCapability('searchpush.material.remove') === 'prune-delete' &&
    ticketMod.opForCapability('searchpush.material.scan') === null)

/* ---------------- 5. 写护栏门：未安装 fail-closed + 安装后生效 ---------------- */
const pa = await import('../platform-actions.ts')
const hostStub = {
  info: () => ({ tabId: 1, url: 'https://myseller.taobao.com/x', title: 'x' }),
  enableNetworkCapture: async () => {}
}
const noGate = await pa.runPageAction(path.join(PKG, 'runtime.cjs'), 'searchpush.material.remove', { cid: 'cid-1', ticketId: 'spt-1234567890' }, hostStub, 'ui')
check('写护栏门：未安装时写能力 fail-closed（error 含 SP_TICKET_REQUIRED）',
  noGate?.ok === false && String(noGate?.error || '').includes('SP_TICKET_REQUIRED'), String(noGate?.error || '').slice(0, 120))
let gateCalls = []
pa.setSearchpushWriteGate(async (input) => {
  gateCalls.push({ capability: input.capability, source: input.source, url: input.url, payload: input.payload })
  return { value: { ok: true, gated: true } }
})
const gated = await pa.runPageAction(path.join(PKG, 'runtime.cjs'), 'searchpush.publish.submit', { ticketId: 'spt-1234567890', fixture: true }, hostStub, 'ui')
check('写护栏门：安装后写能力经门执行并回传门结果',
  gated?.ok === true && gated?.value?.gated === true && gateCalls.length === 1 &&
    gateCalls[0].capability === 'searchpush.publish.submit' && gateCalls[0].source === 'ui' && gateCalls[0].url === 'https://myseller.taobao.com/x',
  JSON.stringify({ ok: gated?.ok, calls: gateCalls.length }))
pa.setSearchpushWriteGate(null)
const noGateRe2 = await pa.runPageAction(path.join(PKG, 'runtime.cjs'), 'searchpush.publish.retry', { ticketId: 'spt-1234567890' }, hostStub, 'ui')
check('写护栏门：可以卸载回到 fail-closed', noGateRe2?.ok === false && String(noGateRe2?.error || '').includes('SP_TICKET_REQUIRED'))

/* ---------------- 6. 自动化脚本静态检查 + 禁词 ---------------- */
const SCRIPTS = path.join(ROOT, 'resources', 'automation-scripts')
for (const [file, id] of [
  ['ecommerce-searchpush-material-scan.json', 'ecommerce-searchpush-material-scan'],
  ['ecommerce-searchpush-publish-graphic.json', 'ecommerce-searchpush-publish-graphic']
]) {
  const p = path.join(SCRIPTS, file)
  let s = null
  try { s = JSON.parse(fs.readFileSync(p, 'utf8')) } catch { s = null }
  check(`脚本：${file} 可解析且 id 正确`, !!s && s.id === id && s.platform === 'taobao', s ? `${s.id}/${s.platform}` : 'null')
  check(`脚本：${file} 步骤非空且全部只读（无 click/type 等写入动作）`,
    !!s && Array.isArray(s.steps) && s.steps.length >= 3 &&
      s.steps.every((step) => ['wait', 'assertPageState', 'execute', 'saveMarkdown'].includes(step.action)) &&
      s.steps.some((step) => step.action === 'assertPageState'),
    s ? (s.steps || []).map((x) => x.action).join(',') : 'null')
}

const newFiles = [
  path.join(PKG, 'manifest.json'),
  path.join(PKG, 'runtime.cjs'),
  path.join(PKG, 'docs', 'material.md'),
  path.join(PKG, 'docs', 'publish.md'),
  path.join(PKG, 'docs', 'product.md'),
  path.join(PKG, 'docs', 'guanghe.md'),
  path.join(ROOT, 'electron', 'main', 'ecommerce', 'searchpush-ticket.ts'),
  path.join(ROOT, 'electron', 'main', 'ecommerce', 'searchpush-write.ts'),
  path.join(SCRIPTS, 'ecommerce-searchpush-material-scan.json'),
  path.join(SCRIPTS, 'ecommerce-searchpush-publish-graphic.json')
]
const forbidden = /(shaozhuangai\.com|searchpush-pilot|sanjie_session|x-sanjie-session|X-Material-Pilot-Grant|少壮AI)/
let missingFiles = 0
let hits = 0
for (const f of newFiles) {
  if (!fs.existsSync(f)) { missingFiles++; check('文件存在：' + path.relative(ROOT, f), false); continue }
  if (forbidden.test(fs.readFileSync(f, 'utf8'))) { hits++; check('禁词：' + path.relative(ROOT, f), false) }
}
check('文件：E7 新增/修改文件全部存在', missingFiles === 0, `missing=${missingFiles}`)
check('禁词：E7 文件零命中（不接 shaozhuangai.com / searchpush-pilot）', hits === 0, `hits=${hits}`)

/* ---------------- 输出 ---------------- */
const failed = results.filter((r) => !r.ok)
console.log(JSON.stringify({ ok: failed.length === 0, checks: results.length, failed: failed.length, failedNames: failed.map((f) => f.name) }))
process.exit(failed.length === 0 ? 0 : 1)

// 第一百九十八阶段 · E7：千牛搜推素材发布与清理自动化 GUI e2e
//
// 口径（与 docs/ecommerce-integration/ec-7-design.md 验收表逐条对应）：
//   ① 平台包 searchpush 已被宿主注册（packages.list 含 searchpush 0.1.0；能力表含 9 条能力）；
//   ② 只读能力：product.list 读出 700001 / 700002（商品甲 / 商品乙）；
//      material.scan 镜像 E6e 口径（count 4 / eligible cid-1 / cid-2 精选 / counts featured1 nonFeatured2 unsure1 aged1 toDelete1 / blocked=false）；
//      verifyBlocked=true ⇒ blocked=true 且 toDelete=0、list 清空；
//   ③ 写护栏门（fail-closed）：无票 material.remove ⇒ res.ok=false 且 error 含 SP_TICKET_REQUIRED，页面 cid-1 仍在；
//      非法 op 签发票据 ⇒ SP_TICKET_OP_INVALID；合法签发 prune-delete 票据（spt- 前缀 / shop-default）；
//      带票 remove ⇒ removed=true / dialogConfirmed=true / stillThere=false，页面回查 cid-1 不在、scan count=3；
//      同票重用 ⇒ SP_TICKET_USED，页面 cid-2 仍在；磁盘 tickets.json 对应票据已写 usedAt；
//   ④ 发布：publish.prepare ⇒ ready=true / hostAllowed=true / maxImageBytes=26214400；
//      签票 op=publish 后 submit ⇒ submitted=true / postId=post-1001；publish.readback ⇒ found=true；
//      op 错配（publish 票打 retry）⇒ SP_TICKET_OP_MISMATCH；签票 op=retry 后 retry ⇒ retried=true / mode=retry-original；
//   ⑤ 事件留痕：hostEvents 含 searchpush page 事件（phase=ticket/result；无票那次 ticket ok=false；
//      成功写操作 result ok=true 且 ticketPrefix 与票据前 12 位一致）；含 approval executed 事件（op=searchpush.* / via=ui）；
//   ⑥ 零外呼：CDP Network 捕获的 taobao/alicdn 请求 0 条；
//   ⑦ 夹具与页面全部走本地 127.0.0.1 静态服务器（自造夹具，不触达真站）。
//
// 铁律：
//   - 不自 spawn electron.exe，一律走 tools/lib/launch-sandbox-instance.cjs（沙箱虚拟桌面 + show:false）；
//   - 独立端口（CDP 9272，可被 ECCLAW_CDP_PORT 覆盖）与隔离 user-data（TMP/phase198-userdata）；
//   - 路径只走 tools/lib/suite-paths.cjs 的 TMP 根；
//   - 收尾在 finally 里 stopSandboxInstance(inst.pid) + killElectronByUserDataDir(USER_DATA) + 关本地服务器。
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const {
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  resetTempDir,
  killElectronByUserDataDir
} = require('../lib/launch-sandbox-instance.cjs')
const { connect, client } = require('../lib/cdp-client.cjs')
const { TMP } = require('../lib/suite-paths.cjs')

const CDP_PORT = Number(process.env.ECCLAW_CDP_PORT || 9272)
const USER_DATA = path.join(TMP, 'phase198-userdata')
const SEARCHPUSH_DIR = path.join(USER_DATA, 'openclaw', '.openclaw', 'ecommerce', 'searchpush')
const TICKETS_FILE = path.join(SEARCHPUSH_DIR, 'tickets.json')
const SUITE_NAME = 'phase198-ecommerce-searchpush-automation'
const REPO_ROOT = path.resolve(__dirname, '..', '..')
const FIXTURE_DIR = path.join(REPO_ROOT, 'tools', 'fixtures', 'searchpush-fake')
const MAX_IMAGE_BYTES = 26214400

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const passed = []
const failed = []
const skipped = []
function check(name, ok, detail = '') {
  if (ok) {
    passed.push(name)
    console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`)
  } else {
    failed.push(name)
    console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`)
  }
}
function skip(name, reason = '') {
  skipped.push(name)
  console.log(`[*] SKIP ${name}${reason ? ' · ' + reason : ''}`)
}

let server = null
let inst = null
let ws = null

function startFixtureServer() {
  const allowed = new Set(['material.html', 'publish.html', 'product.html'])
  server = http.createServer((req, res) => {
    try {
      const u = new URL(req.url || '/', 'http://127.0.0.1')
      const name = path.basename(u.pathname)
      if (!allowed.has(name)) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('not found')
        return
      }
      const body = fs.readFileSync(path.join(FIXTURE_DIR, name))
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
      res.end(body)
    } catch (err) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
      res.end(String((err && err.message) || err))
    }
  })
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => resolve(server.address().port))
  })
}

;(async () => {
  resetTempDir(USER_DATA)
  const port = await startFixtureServer()
  const base = `http://127.0.0.1:${port}`

  /* ---------- 1. 起沙箱实例 ---------- */
  inst = launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: '',
    userDataDir: USER_DATA,
    env: {}
  })
  check('沙箱实例已启动（独立端口 + 隔离 profile）', Boolean(inst && inst.pid), `pid=${inst && inst.pid} port=${CDP_PORT}`)

  const target = await waitForCdpTarget(CDP_PORT, (x) => x.url.includes('out/renderer/index.html'), {
    timeoutMs: 90000
  })
  ws = await connect(target.webSocketDebuggerUrl)
  const cdp = client(ws)
  const { evaluate } = cdp
  await sleep(1500)

  /* ---------- CDP Network 捕获（零外呼） ---------- */
  const netUrls = []
  ws.addEventListener('message', (ev) => {
    try {
      const m = JSON.parse(ev.data)
      if (m.method === 'Network.requestWillBeSent') {
        const u = m.params && m.params.request ? String(m.params.request.url || '') : ''
        if (u) netUrls.push(u)
      }
    } catch {
      /* ignore */
    }
  })
  try {
    await cdp.send('Network.enable')
  } catch {
    /* ignore */
  }

  /* ---------- 小工具 ---------- */

  const callAction = async (capability, payload, retries = 0) => {
    let last = null
    for (let i = 0; i <= retries; i++) {
      last = await evaluate(
        `(async () => { try { return await window.ecclaw.packages.runAction('searchpush', ${JSON.stringify(capability)}, ${JSON.stringify(JSON.stringify(payload))}) } catch (e) { return { ok: false, error: String((e && e.message) || e) } } })()`
      )
      if (last && last.ok) return last
      if (i < retries) await sleep(500)
    }
    return last
  }
  const valOf = (res) => (res && res.value && typeof res.value === 'object' ? res.value : {})
  const errOf = (res) => String((res && res.error) || '')

  // 注：平台包动作（host.info()/eval）只打「agent 标签页」（browser-host.ts ensureView），
  // 工作台的 openTab 不会切换 agent 标签页 ⇒ 套件必须走 host.open(url)（agent 链路）。
  const openPage = async (file) => {
    const url = `${base}/${file}`
    const info = await evaluate(
      `(async () => { try { return await window.ecclaw.host.open(${JSON.stringify(url)}) } catch (e) { return { url: '', title: '', error: String((e && e.message) || e) } } })()`
    )
    await sleep(700)
    return Boolean(info && String(info.url || '').includes(file))
  }

  const issueTicket = (input) =>
    evaluate(
      `(async () => { try { return await window.ecclaw.ecommerce.searchpushIssueTicket(${JSON.stringify(input)}) } catch (e) { return { ok: false, error: String((e && e.message) || e) } } })()`
    )

  const hostEvents = () => evaluate(`(async () => { try { return await window.ecclaw.host.hostEvents(0) } catch (e) { return [] } })()`)

  /* ---------- 2. 平台包已注册 ---------- */
  let pkgs = await evaluate(`(async () => { try { return await window.ecclaw.packages.list() } catch (e) { return [] } })()`)
  if (!Array.isArray(pkgs) || !pkgs.some((p) => p && p.manifest && p.manifest.packageId === 'searchpush')) {
    await evaluate(`(async () => { try { await window.ecclaw.packages.reload(); return true } catch (e) { return false } })()`)
    pkgs = await evaluate(`(async () => { try { return await window.ecclaw.packages.list() } catch (e) { return [] } })()`)
  }
  const spInfo = Array.isArray(pkgs) ? pkgs.find((p) => p && p.manifest && p.manifest.packageId === 'searchpush') : null
  const spVer = spInfo && spInfo.manifest ? spInfo.manifest.version : ''
  check('平台包 searchpush 已被宿主注册（packages.list 含 searchpush 0.1.0）', Boolean(spInfo && spVer === '0.1.0'), spInfo ? `v=${spVer} origin=${spInfo.origin}` : 'missing')

  const capJson = await evaluate(
    `(async () => { try { return JSON.stringify(await window.ecclaw.packages.capabilities()) } catch (e) { return '' } })()`
  )
  const capIds = [
    'searchpush.material.scan',
    'searchpush.material.readback',
    'searchpush.material.remove',
    'searchpush.publish.prepare',
    'searchpush.publish.submit',
    'searchpush.publish.retry',
    'searchpush.publish.readback',
    'searchpush.product.list',
    'searchpush.guanghe.status'
  ]
  const missingCaps = capIds.filter((id) => !String(capJson || '').includes(id))
  check('能力表含 9 条 searchpush 能力（packages.capabilities 全命中）', missingCaps.length === 0, `missing=${missingCaps.join(',') || 'none'}`)

  /* ---------- 3. 只读：product.list ---------- */
  const openedProduct = await openPage('product.html')
  const prodRes = await callAction('searchpush.product.list', { fixture: true }, 3)
  const prodVal = valOf(prodRes)
  const prodList = Array.isArray(prodVal.list) ? prodVal.list : []
  const prodIds = prodList.map((x) => String(x && x.itemId ? x.itemId : x && x.id ? x.id : ''))
  const prodTitles = prodList.map((x) => String(x && x.title ? x.title : ''))
  const prodOk =
    prodRes && prodRes.ok === true &&
    prodVal.ok === true &&
    prodVal.count === 2 &&
    prodIds.includes('700001') && prodIds.includes('700002') &&
    prodTitles.some((t) => t.includes('商品甲')) && prodTitles.some((t) => t.includes('商品乙'))
  check(
    'product.list 可读出 700001 / 700002（商品甲 / 商品乙）',
    openedProduct === true && prodOk,
    `opened=${openedProduct} count=${prodVal.count} list=${JSON.stringify(prodList).slice(0, 120)}`
  )

  /* ---------- 4. 只读：material.scan（镜像 E6e 计数） ---------- */
  const openedMaterial = await openPage('material.html')
  const scanRes = await callAction('searchpush.material.scan', { fixture: true, ageDays: 90 }, 3)
  const scanVal = valOf(scanRes)
  const scanList = Array.isArray(scanVal.list) ? scanVal.list : []
  const scanCounts = scanVal.counts || {}
  const cid1 = scanList.find((x) => x.cid === 'cid-1') || null
  const cid2 = scanList.find((x) => x.cid === 'cid-2') || null
  const scanOk =
    scanRes && scanRes.ok === true &&
    scanVal.ok === true &&
    scanVal.count === 4 &&
    scanVal.blocked === false &&
    scanCounts.featured === 1 &&
    scanCounts.nonFeatured === 2 &&
    scanCounts.unsure === 1 &&
    scanCounts.aged === 1 &&
    scanCounts.toDelete === 1 &&
    Boolean(cid1 && cid1.eligible === true && String(cid1.reason || '').includes('非精选') && String(cid1.reason || '').includes('已完成流量扶持')) &&
    Boolean(cid2 && cid2.label === 'yes')
  check(
    'material.scan：count=4 / featured1 nonFeatured2 unsure1 aged1 toDelete1 / blocked=false，cid-1 eligible（非精选+已完成流量扶持）、cid-2 精选',
    openedMaterial === true && scanOk,
    `opened=${openedMaterial} count=${scanVal.count} counts=${JSON.stringify(scanCounts)} cid1=${cid1 ? cid1.reason : 'null'} cid2=${cid2 ? cid2.label : 'null'}`
  )

  const blockedRes = await callAction('searchpush.material.scan', { fixture: true, ageDays: 90, verifyBlocked: true }, 1)
  const blockedVal = valOf(blockedRes)
  check(
    'material.scan verifyBlocked=true ⇒ blocked=true、toDelete=0、list 清空（不产可删清单）',
    blockedRes && blockedRes.ok === true && blockedVal.blocked === true && blockedVal.counts && blockedVal.counts.toDelete === 0 && Array.isArray(blockedVal.list) && blockedVal.list.length === 0,
    `blocked=${blockedVal.blocked} toDelete=${blockedVal.counts ? blockedVal.counts.toDelete : '?'} list=${Array.isArray(blockedVal.list) ? blockedVal.list.length : '?'}`
  )

  /* ---------- 5. 写护栏门：无票拒绝 + 票据签发 ---------- */
  const noTicketRes = await callAction('searchpush.material.remove', { fixture: true, cid: 'cid-1' })
  const noTicketErr = errOf(noTicketRes)
  const rbAfterNoTicket = await callAction('searchpush.material.readback', { fixture: true, cid: 'cid-1' })
  const rb1 = valOf(rbAfterNoTicket)
  check(
    '无票 remove 被拒 SP_TICKET_REQUIRED（res.ok=false），页面 cid-1 仍在（stillThere=true）',
    noTicketRes && noTicketRes.ok === false && noTicketErr.includes('SP_TICKET_REQUIRED') && rb1.ok === true && rb1.stillThere === true,
    `err=${noTicketErr.slice(0, 80)} stillThere=${rb1.stillThere}`
  )

  const badIssue = await issueTicket({ op: 'not-a-real-op' })
  check(
    '非法 op 签发被拒 SP_TICKET_OP_INVALID',
    badIssue && badIssue.ok === false && badIssue.code === 'SP_TICKET_OP_INVALID',
    `code=${badIssue && badIssue.code}`
  )

  const issue1 = await issueTicket({ op: 'prune-delete' })
  const t1 = issue1 && issue1.ticket ? issue1.ticket : null
  check(
    '签发 prune-delete 票据（id 以 spt- 开头 / op=prune-delete / shop=shop-default / expiresAt>issuedAt）',
    issue1 && issue1.ok === true && Boolean(t1) && String(t1.id).startsWith('spt-') && t1.op === 'prune-delete' && t1.shop === 'shop-default' && t1.expiresAt > t1.issuedAt,
    t1 ? `id=${String(t1.id).slice(0, 12)}… ttl=${t1.expiresAt - t1.issuedAt}` : 'no-ticket'
  )
  const ticket1 = t1 ? t1.id : ''

  /* ---------- 6. 带票删除 + 回查 + 同票重用 ---------- */
  const removeRes = await callAction('searchpush.material.remove', { fixture: true, cid: 'cid-1', ticketId: ticket1 })
  const removeVal = valOf(removeRes)
  const rbAfterRemove = await callAction('searchpush.material.readback', { fixture: true, cid: 'cid-1' })
  const rb2 = valOf(rbAfterRemove)
  const scanAfter = await callAction('searchpush.material.scan', { fixture: true, ageDays: 90 }, 1)
  const scanAfterVal = valOf(scanAfter)
  check(
    '带票 remove：removed=true / dialogConfirmed=true / stillThere=false，页面回查 cid-1 不在',
    removeRes && removeRes.ok === true && removeVal.ok === true && removeVal.removed === true && removeVal.dialogConfirmed === true && removeVal.stillThere === false && rb2.ok === true && rb2.stillThere === false,
    `removed=${removeVal.removed} dialog=${removeVal.dialogConfirmed} rbStill=${rb2.stillThere}`
  )
  check(
    '删除后重扫：count=3、toDelete=0（仅旧「非精选」素材可删，删后不再产可删项）',
    scanAfter && scanAfter.ok === true && scanAfterVal.ok === true && scanAfterVal.count === 3 && scanAfterVal.counts && scanAfterVal.counts.toDelete === 0,
    `count=${scanAfterVal.count} toDelete=${scanAfterVal.counts ? scanAfterVal.counts.toDelete : '?'}`
  )

  const reuseRes = await callAction('searchpush.material.remove', { fixture: true, cid: 'cid-2', ticketId: ticket1 })
  const reuseErr = errOf(reuseRes)
  const rbCid2 = await callAction('searchpush.material.readback', { fixture: true, cid: 'cid-2' })
  const rbCid2Val = valOf(rbCid2)
  check(
    '同票重用被拒 SP_TICKET_USED（res.ok=false），页面 cid-2 仍在',
    reuseRes && reuseRes.ok === false && reuseErr.includes('SP_TICKET_USED') && rbCid2Val.stillThere === true,
    `err=${reuseErr.slice(0, 80)} stillThere=${rbCid2Val.stillThere}`
  )

  let diskTickets = null
  try {
    diskTickets = JSON.parse(fs.readFileSync(TICKETS_FILE, 'utf8'))
  } catch {
    diskTickets = null
  }
  const diskT1 = diskTickets && Array.isArray(diskTickets.tickets) ? diskTickets.tickets.find((x) => x && x.id === ticket1) : null
  check(
    '磁盘 tickets.json 复核：票据已写入 usedAt（单次使用落盘）',
    Boolean(diskT1 && typeof diskT1.usedAt === 'number' && diskT1.usedAt > 0),
    diskT1 ? `usedAt=${diskT1.usedAt}` : 'missing'
  )

  /* ---------- 7. 发布链路：prepare → 签票 → submit → readback ---------- */
  const openedPublish = await openPage('publish.html')
  const prepRes = await callAction('searchpush.publish.prepare', { fixture: true }, 3)
  const prepVal = valOf(prepRes)
  check(
    'publish.prepare：ready=true / hostAllowed=true / hasTitle / hasRichText / hasSubmit / fileInputs≥1 / maxImageBytes=26214400',
    openedPublish === true &&
      prepRes && prepRes.ok === true &&
      prepVal.ok === true &&
      prepVal.ready === true &&
      prepVal.hostAllowed === true &&
      prepVal.hasTitle === true &&
      prepVal.hasRichText === true &&
      prepVal.hasSubmit === true &&
      Number(prepVal.fileInputs) >= 1 &&
      prepVal.maxImageBytes === MAX_IMAGE_BYTES,
    `opened=${openedPublish} ready=${prepVal.ready} fileInputs=${prepVal.fileInputs} max=${prepVal.maxImageBytes} note=${prepVal.note || ''}`
  )

  const issuePub = await issueTicket({ op: 'publish' })
  const ticketPub = issuePub && issuePub.ticket ? issuePub.ticket.id : ''
  const submitRes = await callAction('searchpush.publish.submit', { fixture: true, ticketId: ticketPub })
  const submitVal = valOf(submitRes)
  check(
    '带票 publish.submit：submitted=true，返回 postId=post-1001',
    submitRes && submitRes.ok === true && submitVal.ok === true && submitVal.submitted === true && String(submitVal.postId || '') === 'post-1001',
    `postId=${submitVal.postId} lookupRequired=${submitVal.lookupRequired}`
  )

  const pubRbRes = await callAction('searchpush.publish.readback', { fixture: true, postId: 'post-1001' })
  const pubRbVal = valOf(pubRbRes)
  check(
    'publish.readback：回查到 post-1001（found=true / stillThere=true）',
    pubRbRes && pubRbRes.ok === true && pubRbVal.ok === true && pubRbVal.found === true && pubRbVal.postId === 'post-1001' && pubRbVal.stillThere === true,
    `found=${pubRbVal.found} postId=${pubRbVal.postId} postIds=${JSON.stringify(pubRbVal.postIds || []).slice(0, 60)}`
  )

  /* ---------- 8. 重试：op 错配拒绝 + 正确签票 retry ---------- */
  const issuePub2 = await issueTicket({ op: 'publish' })
  const ticketPub2 = issuePub2 && issuePub2.ticket ? issuePub2.ticket.id : ''
  const mismatchRes = await callAction('searchpush.publish.retry', { fixture: true, ticketId: ticketPub2 })
  const mismatchErr = errOf(mismatchRes)
  check(
    '票据 op 错配：publish 票打 retry 被拒 SP_TICKET_OP_MISMATCH',
    mismatchRes && mismatchRes.ok === false && mismatchErr.includes('SP_TICKET_OP_MISMATCH'),
    `err=${mismatchErr.slice(0, 80)}`
  )
  const issueRetry = await issueTicket({ op: 'retry' })
  const ticketRetry = issueRetry && issueRetry.ticket ? issueRetry.ticket.id : ''
  const retryRes = await callAction('searchpush.publish.retry', { fixture: true, ticketId: ticketRetry, mode: 'retry-original' })
  const retryVal = valOf(retryRes)
  check(
    '正确签票 retry：retried=true / mode=retry-original',
    retryRes && retryRes.ok === true && retryVal.ok === true && retryVal.retried === true && retryVal.mode === 'retry-original',
    `retried=${retryVal.retried} mode=${retryVal.mode} postId=${retryVal.postId}`
  )

  /* ---------- 9. 事件留痕（page phase=ticket/result + approval executed） ---------- */
  const events = await hostEvents()
  const evList = Array.isArray(events) ? events : []
  const spPage = evList.filter((e) => e && e.kind === 'page' && e.packageId === 'searchpush')
  const ticketEvs = spPage.filter((e) => e.value && e.value.phase === 'ticket')
  const resultEvs = spPage.filter((e) => e.value && e.value.phase === 'result')
  const noTicketEv = ticketEvs.find((e) => e.pageId === 'searchpush.material.remove' && e.value && e.value.ok === false && e.value.code === 'SP_TICKET_REQUIRED')
  const removeResultEv = resultEvs.find((e) => e.pageId === 'searchpush.material.remove' && e.value && e.value.ok === true && e.value.ticketPrefix === ticket1.slice(0, 12))
  const submitResultEv = resultEvs.find((e) => e.pageId === 'searchpush.publish.submit' && e.value && e.value.ok === true && e.value.ticketPrefix === ticketPub.slice(0, 12))
  check(
    'hostEvents page 事件：无票 ticket ok=false（SP_TICKET_REQUIRED），delete/submit result ok=true 且 ticketPrefix 与票据前 12 位一致',
    Boolean(noTicketEv) && Boolean(removeResultEv) && Boolean(submitResultEv),
    `page=${spPage.length} ticket=${ticketEvs.length} result=${resultEvs.length} noTicket=${Boolean(noTicketEv)} remove=${Boolean(removeResultEv)} submit=${Boolean(submitResultEv)}`
  )
  const spApprovals = evList.filter(
    (e) =>
      e && e.kind === 'approval' && e.value &&
      String(e.value.op || '').startsWith('searchpush.') &&
      e.value.stage === 'executed' &&
      e.value.ok === true &&
      e.value.via === 'ui'
  )
  const approvalOps = new Set(spApprovals.map((e) => e.value.op))
  check(
    'approval executed 事件留痕（source=ui / via=ui）：material.remove、publish.submit、publish.retry 均有记录',
    approvalOps.has('searchpush.material.remove') && approvalOps.has('searchpush.publish.submit') && approvalOps.has('searchpush.publish.retry'),
    `ops=${[...approvalOps].join(',') || 'none'} count=${spApprovals.length}`
  )

  /* ---------- 10. 零外呼 ---------- */
  const netBad = netUrls.filter((u) => /taobao\.com|alicdn\.com/i.test(u))
  check(
    '零外呼：CDP Network 捕获的 taobao/alicdn 请求 0 条（全部走本地 127.0.0.1 夹具）',
    netBad.length === 0,
    `net=${netUrls.length} bad=${netBad.length}`
  )

  process.exitCode = failed.length === 0 ? 0 : 1
})()
  .catch((err) => {
    console.error(`[${SUITE_NAME}] ERROR`, err && err.stack ? err.stack : err)
    process.exitCode = 1
  })
  .finally(() => {
    try {
      if (ws) ws.close()
    } catch {
      /* ignore */
    }
    if (inst) {
      stopSandboxInstance(inst.pid)
      inst = null
    }
    try {
      killElectronByUserDataDir(USER_DATA)
    } catch {
      /* ignore */
    }
    try {
      if (server) server.close()
    } catch {
      /* ignore */
    }
    console.log(`\n=== ${SUITE_NAME}: PASS=${passed.length} FAIL=${failed.length} SKIP=${skipped.length} ===`)
  })
  .then(() => {
    process.exit(process.exitCode || 0)
  })

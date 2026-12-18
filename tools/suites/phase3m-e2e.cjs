// phase3m 端到端验证：压缩归档 + 时间序列趋势 + 护栏按路径/作用域移除
// 用法: node phase3m-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const SETTINGS = path.join(USERDATA, 'ecclaw-settings.json')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
// 夹具自播种（见 tools/lib/p3m-fixture.cjs 的约定）：窗口锚点 = 今天往前 30 天，
// pkg 带锚点日期 ⇒ 跨天互不干扰；归档形态（.gz）由播种器直接写 ⇒ 断言恒定。
const meta = require('../lib/p3m-fixture.cjs').seedFixture()

/* ---------------- 设置基线 ---------------- */
const originalSettings = (() => {
  try { return JSON.parse(fs.readFileSync(SETTINGS, 'utf8')) } catch { return {} }
})()
function patchSettings(patch) {
  const next = { ...originalSettings, ...patch }
  fs.writeFileSync(SETTINGS, JSON.stringify(next, null, 2), 'utf8')
  return next
}
function restoreSettings() {
  fs.writeFileSync(SETTINGS, JSON.stringify(originalSettings, null, 2), 'utf8')
}
function currentAllowlist() {
  try {
    const v = JSON.parse(fs.readFileSync(SETTINGS, 'utf8')).hostWriteGuardAllowlist
    return Array.isArray(v) ? v : []
  } catch { return [] }
}

/* ---------------- CDP ---------------- */
async function findAppTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes('out/renderer/index.html'))
      if (t) return t
    } catch {}
    await sleep(500)
  }
  throw new Error('CDP 主应用目标未就绪')
}
function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.onopen = () => resolve(ws)
    ws.onerror = (e) => reject(new Error(`ws error: ${e.message ?? 'unknown'}`))
  })
}
function cdpClient(ws) {
  let id = 0
  const pending = new Map()
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
  }
  const evaluate = (expression) => new Promise((resolve) => {
    const mid = ++id
    pending.set(mid, resolve)
    ws.send(JSON.stringify({ id: mid, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }))
  }).then((r) => {
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    return r.result?.result?.value
  })
  return { evaluate }
}

/* ---------------- MCP 客户端 ---------------- */
const child = spawn(process.execPath, [script], {
  env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: bridgeFile },
  stdio: ['pipe', 'pipe', 'pipe']
})
let out = ''
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => { out += c })
child.stderr.setEncoding('utf8')
child.stderr.on('data', (c) => process.stderr.write(`[stderr] ${c}`))

let seq = 0
const waiters = new Map()
function send(method, params) {
  const id = ++seq
  const payload = { jsonrpc: '2.0', id, method }
  if (params) payload.params = params
  child.stdin.write(`${JSON.stringify(payload)}\n`)
  return new Promise((resolve) => {
    const to = setTimeout(() => {
      if (waiters.delete(id)) resolve({ result: { content: [{ text: 'TIMEOUT-90s' }], isError: true } })
    }, 90000)
    waiters.set(id, (m) => { clearTimeout(to); resolve(m) })
  })
}
function pump() {
  let idx
  while ((idx = out.indexOf('\n')) >= 0) {
    const line = out.slice(0, idx).trim()
    out = out.slice(idx + 1)
    if (!line) continue
    let msg
    try { msg = JSON.parse(line) } catch { continue }
    const w = waiters.get(msg.id)
    if (w) { waiters.delete(msg.id); w(msg) }
  }
}
const timer = setInterval(pump, 50)
function payload(msg) {
  const text = (msg.result?.content ?? []).map((c) => c.text).join('\n')
  if (msg.result?.isError) throw new Error(`工具报错：${text}`)
  try { return JSON.parse(text) } catch { return text }
}
async function call(name, args) {
  return payload(await send('tools/call', { name, arguments: args }))
}

/* ---------------- 宿主桥 ---------------- */
async function bridge(op, params = {}) {
  const endpoint = JSON.parse(fs.readFileSync(bridgeFile, 'utf8'))
  const body = await (await fetch(`http://127.0.0.1:${endpoint.port}/rpc`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ecclaw-token': endpoint.token },
    body: JSON.stringify({ op, params })
  })).json()
  if (body.error) throw new Error(`桥 ${op} 报错：${body.error}`)
  return body.result ?? body
}

/* ---------------- 确认卡片 ---------------- */
let app = null
const cards = []
let lastCardText = null
let polling = false
const FIND_CARD = `(() => { const cards=[...document.querySelectorAll('.approval-card')];
  const c=cards.find(c=>[...c.querySelectorAll('button')].some(b=>b.textContent.trim()==='允许'));
  return c ? c.textContent.trim() : null })()`
async function cardPoller() {
  polling = true
  while (polling) {
    try {
      const t = await app.evaluate(FIND_CARD)
      if (t && t !== lastCardText) { cards.push({ at: new Date().toISOString(), text: t }); lastCardText = t } else if (!t) lastCardText = null
    } catch {}
    await sleep(250)
  }
}
async function answerCard(scope) {
  for (let i = 0; i < 100; i++) {
    const sel = await app.evaluate(`(() => { const cards=[...document.querySelectorAll('.approval-card')];
      const c=cards.find(c=>[...c.querySelectorAll('button')].some(b=>b.textContent.trim()==='允许'));
      if(!c) return 'NO_CARD';
      const s=c.querySelector('select'); if(!s) return 'NO_SELECT';
      const setter=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set;
      setter.call(s,'${scope}');
      s.dispatchEvent(new Event('change',{bubbles:true}));
      return 'SET:'+s.value; })()`)
    if (sel !== 'NO_CARD' && sel !== 'NO_SELECT') {
      await sleep(700)
      const clicked = await app.evaluate(`(() => { const cards=[...document.querySelectorAll('.approval-card')];
        const c=cards.find(c=>[...c.querySelectorAll('button')].some(b=>b.textContent.trim()==='允许'));
        if(!c) return 'NO_CARD';
        const s=c.querySelector('select');
        const b=[...c.querySelectorAll('button')].find(b=>b.textContent.trim()==='允许');
        b.click();
        return 'CLICKED:'+(s?s.value:'?'); })()`)
      if (clicked.startsWith('CLICKED')) {
        return clicked === `CLICKED:${scope}` ? clicked : `CLICKED_WRONG_SCOPE(${clicked},want=${scope})`
      }
    }
    await sleep(400)
  }
  return 'TIMEOUT'
}
async function stats() {
  try { return await (await fetch('http://127.0.0.1:8897/api/writer/stats')).json() } catch (e) { return { echoCount: -1, error: String(e) } }
}
async function writeOp(tool, args, scope) {
  const before = await stats()
  const cardsBefore = cards.length
  const ticket = await call(tool, args)
  let cardAnswer = null
  let final = null
  if (ticket && ticket.status === 'pending' && ticket.approvalId) {
    cardAnswer = await answerCard(scope)
    for (let i = 0; i < 60; i++) {
      const rec = await call('ecclaw_approval_status', { approvalId: ticket.approvalId })
      if (rec && rec.status !== 'pending' && rec.status !== 'approved') { final = rec; break }
      await sleep(700)
    }
  }
  await sleep(1200)
  const after = await stats()
  return {
    ticket, final, cardAnswer,
    cardsDelta: cards.length - cardsBefore,
    countDelta: (after.echoCount ?? -1) - (before.echoCount ?? -1)
  }
}

const results = []
const record = (name, ok, detail) => { results.push({ name, ok, detail }); console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail}`) }

;(async () => {
  const target = await findAppTarget()
  app = cdpClient(await connect(target.webSocketDebuggerUrl))
  void cardPoller()

  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-phase3m-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const names = tools.map((t) => t.name)

  /* ============ A. 工具面 ============ */
  record('MCP 工具数 = 27', tools.length === 27, `工具数=${tools.length}`)
  record('ecclaw_guard_remove 存在', names.includes('ecclaw_guard_remove'), '')
  const sumTool = tools.find((t) => t.name === 'ecclaw_event_summary')
  const sumProps = Object.keys(sumTool?.inputSchema?.properties ?? {})
  record('ecclaw_event_summary 有 bucket 参数', sumProps.includes('bucket'), sumProps.join(','))

  /* ============ B. 压缩归档 ============ */
  record('夹具以归档形态落盘（.gz 在 · 明文不在）', fs.existsSync(meta.gz) === true && fs.existsSync(meta.plain) === false,
    `gz=${fs.existsSync(meta.gz)} plain=${fs.existsSync(meta.plain)}`)
  const gzBytes = fs.existsSync(meta.gz) ? fs.statSync(meta.gz).size : -1
  record('归档体积远小于明文（压缩生效）', gzBytes > 0 && gzBytes < 4096, `gz=${gzBytes}B`)

  const replay = await call('ecclaw_event_replay', { packageId: meta.pkg, limit: 100 })
  const replayArr = Array.isArray(replay) ? replay : []
  record('压缩后仍能回放出全部夹具事件（条数与压缩前一致）', replayArr.length === meta.count,
    `回放=${replayArr.length} 期望=${meta.count}`)
  record('回放事件内容完好（seq/at 齐全）', replayArr.every((e) => typeof e?.seq === 'number' && typeof e?.at === 'string'),
    JSON.stringify(replayArr[0] ?? {}).slice(0, 160))

  const info = await bridge('event-log-info', {})
  record('落盘概况含明文/归档分片计数', typeof info?.plainFiles === 'number' && typeof info?.archivedFiles === 'number',
    `plain=${info?.plainFiles} archived=${info?.archivedFiles}`)
  record('归档分片数 ≥ 1（夹具已入归档）', (info?.archivedFiles ?? 0) >= 1, `archived=${info?.archivedFiles}`)
  record('保留策略 = 明文 14 天 / 归档 90 天', info?.retention?.retainDays === 14 && info?.retention?.archiveDays === 90,
    JSON.stringify(info?.retention))

  // 压缩归档的事件照样能导出（回归：导出走 scanDiskEvents，读路径必须认 .gz）
  const expPkg = await call('ecclaw_event_export', { packageId: meta.pkg })
  record('归档事件可导出（导出条数 = 夹具条数）', expPkg?.count === meta.count, `导出=${expPkg?.count} 期望=${meta.count}`)

  /* ============ C. 时间序列趋势 ============ */
  const sumDay = await call('ecclaw_event_summary', { packageId: meta.pkg, bucket: 'day' })
  const tDay = sumDay?.trend
  record('汇总返回 trend 字段', tDay && typeof tDay === 'object', JSON.stringify(tDay).slice(0, 160))
  record('day 桶粒度标识正确', tDay?.bucket === 'day', String(tDay?.bucket))
  record('day 桶补空桶（首末之间每桶都有点）', Array.isArray(tDay?.points) && tDay.points.length === 3,
    `点数=${tDay?.points?.length}`)
  const p0 = tDay?.points?.[0], p1 = tDay?.points?.[1], p2 = tDay?.points?.[2]
  record('day 桶起点对齐 UTC 00:00:00.000Z', p0?.start === `${meta.d0}T00:00:00.000Z` && p2?.start === `${meta.d2}T00:00:00.000Z`,
    `${p0?.start} → ${p2?.start}`)
  record('day 桶计数正确（D0=3 / D1=0 / D2=5）', p0?.count === 3 && p1?.count === 0 && p2?.count === 5,
    `${p0?.count}/${p1?.count}/${p2?.count}`)
  record('首个桶无环比（delta/deltaPct 均为 null）', p0?.delta === null && p0?.deltaPct === null,
    `delta=${p0?.delta} deltaPct=${p0?.deltaPct}`)
  record('环比 = 逐桶差值（空桶为 -3 / +5）', p1?.delta === -3 && p2?.delta === 5, `${p1?.delta} / ${p2?.delta}`)
  record('环比百分比：上桶为 0 时不除零（null）', p1?.deltaPct === -100 && p2?.deltaPct === null,
    `p1=${p1?.deltaPct} p2=${p2?.deltaPct}`)
  record('峰值桶 = 条数最多的桶（D2, 5 条）', tDay?.peak?.start === `${meta.d2}T00:00:00.000Z` && tDay?.peak?.count === 5,
    JSON.stringify(tDay?.peak))
  record('末桶较首桶总体变化 = +66.7%', tDay?.overallDeltaPct === 66.7, String(tDay?.overallDeltaPct))

  const sumHour = await call('ecclaw_event_summary', { packageId: meta.pkg, bucket: 'hour' })
  const tHour = sumHour?.trend
  record('hour 桶粒度标识正确', tHour?.bucket === 'hour', String(tHour?.bucket))
  record('hour 桶补空桶（08:00 → +2天12:00 共 53 桶）', Array.isArray(tHour?.points) && tHour.points.length === 53,
    `点数=${tHour?.points?.length}`)
  record('hour 桶起点对齐整点', tHour?.points?.[0]?.start === `${meta.d0}T08:00:00.000Z`,
    String(tHour?.points?.[0]?.start))
  record('hour 桶末点对齐整点', tHour?.points?.[52]?.start === `${meta.d2}T12:00:00.000Z`,
    String(tHour?.points?.[52]?.start))
  const h0 = tHour?.points?.[0], h1 = tHour?.points?.[1], h2 = tHour?.points?.[2]
  record('hour 桶计数正确（08 时 2 条 / 09 时 1 条 / 10 时 0 条）', h0?.count === 2 && h1?.count === 1 && h2?.count === 0,
    `${h0?.count}/${h1?.count}/${h2?.count}`)
  record('hour 桶环比百分比正确（1 条较 2 条 = -50%）', h1?.delta === -1 && h1?.deltaPct === -50,
    `delta=${h1?.delta} deltaPct=${h1?.deltaPct}`)
  record('hour 桶峰值 = 最早达到最大值的桶（08 时 2 条）', tHour?.peak?.start === `${meta.d0}T08:00:00.000Z` && tHour?.peak?.count === 2,
    JSON.stringify(tHour?.peak))
  const sumNoBucket = await call('ecclaw_event_summary', { packageId: meta.pkg })
  record('不传 bucket 时默认按天', sumNoBucket?.trend?.bucket === 'day', String(sumNoBucket?.trend?.bucket))
  const sumBad = await call('ecclaw_event_summary', { packageId: meta.pkg, bucket: 'week' })
  record('非法 bucket 归一到 day（不抛错）', sumBad?.trend?.bucket === 'day', String(sumBad?.trend?.bucket))

  /* ============ D. 护栏按路径/作用域移除 ============ */
  patchSettings({ hostWriteGuard: 'ask', hostWriteGuardAllowlist: [] })
  await call('ecclaw_guard_clear_session', {})
  // 塞一条别的站点的永久规则，验证移除不误伤其它站点
  patchSettings({
    hostWriteGuardAllowlist: [
      { host: 'example.com', match: 'domain', ops: 'all', ttl: 'persistent' }
    ]
  })

  // 造规则：/foo 与 /bar 各一条带路径的永久规则
  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/foo' })
  await sleep(900)
  const g1 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'persistent-path')
  record('授权 /foo 路径永久信任', g1.ticket?.status === 'pending' && g1.cardAnswer === 'CLICKED:persistent-path' && g1.final?.status === 'executed' && g1.countDelta === 1,
    `answer=${g1.cardAnswer} final=${g1.final?.status} Δ=${g1.countDelta}`)
  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/bar' })
  await sleep(900)
  const g2 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'persistent-path')
  record('授权 /bar 路径永久信任', g2.ticket?.status === 'pending' && g2.cardAnswer === 'CLICKED:persistent-path' && g2.final?.status === 'executed' && g2.countDelta === 1,
    `answer=${g2.cardAnswer} final=${g2.final?.status} Δ=${g2.countDelta}`)

  /* --- D2. 界面：路径维度必须在规则还在的时候就看 --- */
  await app.evaluate("(() => { const b=document.querySelector('[data-testid=\"act-packages\"]'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1500)
  const pathUi = await app.evaluate("(() => { const rows=[...document.querySelectorAll('.row')].map(r=>r.textContent.trim()); return rows.filter(t=>t.includes('永久信任')).join(' | ').slice(0,800) })()")
  record('界面按站点分组显示（同站多条路径规则归在一组）', String(pathUi).includes('127.0.0.1') && String(pathUi).includes('路径 /foo'),
    String(pathUi).slice(0, 300))
  record('界面路径维度可见（路径 /foo 与 /bar）', /路径\s*\/foo/.test(String(pathUi)) && /路径\s*\/bar/.test(String(pathUi)),
    String(pathUi).slice(0, 300))
  const pathRemoveBtns = await app.evaluate("(() => { const rows=[...document.querySelectorAll('.row')]; const permRow=rows.find(r=>r.textContent.includes('永久信任')); if(!permRow) return -1; return [...permRow.querySelectorAll('button')].filter(b=>b.textContent.trim()==='移除').length })()")
  record('界面每条路径规则各有独立「移除」按钮', pathRemoveBtns === 3, `移除按钮数=${pathRemoveBtns}`)
  const hasClearSite2 = await app.evaluate("(() => { const rows=[...document.querySelectorAll('.row')]; const permRow=rows.find(r=>r.textContent.includes('永久信任')); if(!permRow) return false; return [...permRow.querySelectorAll('button')].some(b=>b.textContent.trim()==='清空本站') })()")
  record('界面存在「清空本站」按钮（站点粒度）', hasClearSite2 === true, `has=${hasClearSite2}`)

  /* --- D3. 会话规则（必须早于整站永久授权：session 档本身就是整站规则，
         授了它之后同站点的写操作全部自动放行，就不会再弹卡了） --- */
  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/sess' })
  await sleep(900)
  const g4 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'session')
  record('授权本次会话信任（会话档是整站规则）', g4.ticket?.status === 'pending' && g4.cardAnswer === 'CLICKED:session' && g4.final?.status === 'executed' && g4.countDelta === 1,
    `answer=${g4.cardAnswer} final=${g4.final?.status} Δ=${g4.countDelta}`)

  // 整站永久规则：等价的「用户永久授权过本站」状态，用 settings 直写
  patchSettings({
    hostWriteGuardAllowlist: [
      { host: 'example.com', match: 'domain', ops: 'all', ttl: 'persistent' },
      { host: '127.0.0.1', match: 'domain', ops: 'all', ttl: 'persistent', path: '/foo' },
      { host: '127.0.0.1', match: 'domain', ops: 'all', ttl: 'persistent', path: '/bar' },
      { host: '127.0.0.1', match: 'domain', ops: 'all', ttl: 'persistent' }
    ]
  })

  let groups = await call('ecclaw_guard_rules', {})
  const wl = currentAllowlist()
  record('永久规则含 /foo、/bar 两条路径规则', (groups?.persistent ?? []).some((r) => r.path === '/foo') && (groups?.persistent ?? []).some((r) => r.path === '/bar'),
    JSON.stringify(groups?.persistent))
  record('永久规则含一条整站规则（无 path）', (groups?.persistent ?? []).some((r) => !r.path && r.host === '127.0.0.1'),
    JSON.stringify(groups?.persistent))
  record('会话规则在 session 组', (groups?.session ?? []).some((r) => r.host === '127.0.0.1' && r.ttl === 'session'),
    JSON.stringify(groups?.session))

  // 1) 路径不存在 → 移除 0 条
  const r0 = await call('ecclaw_guard_remove', { host: '127.0.0.1', path: '/no-such-path', scope: 'all' })
  record('移除不存在的路径返回 0 条', r0 === 0, `removed=${JSON.stringify(r0)}`)
  groups = await call('ecclaw_guard_rules', {})
  record('移除 0 条后规则不变', (groups?.persistent ?? []).length === 4 && (groups?.session ?? []).length === 1,
    `persistent=${groups?.persistent?.length} session=${groups?.session?.length}`)

  // 2) 路径粒度：只移除该站点该路径那一条
  const r1 = await call('ecclaw_guard_remove', { host: '127.0.0.1', path: '/foo', scope: 'persistent' })
  groups = await call('ecclaw_guard_rules', {})
  record('按路径移除返回 1 条', r1 === 1, `removed=${JSON.stringify(r1)}`)
  record('被移除的 /foo 规则消失', !(groups?.persistent ?? []).some((r) => r.path === '/foo'), JSON.stringify(groups?.persistent))
  record('同站点其它路径规则保留（/bar）', (groups?.persistent ?? []).some((r) => r.path === '/bar'), JSON.stringify(groups?.persistent))
  record('作用域隔离：persistent 移除不影响 session 组', (groups?.session ?? []).length === 1, JSON.stringify(groups?.session))
  record('作用域隔离：不误伤其它站点（example.com 仍在）', (groups?.persistent ?? []).some((r) => r.host === 'example.com'), JSON.stringify(groups?.persistent))

  // 3) 作用域粒度：只清 session
  const r2 = await call('ecclaw_guard_remove', { host: '127.0.0.1', scope: 'session' })
  groups = await call('ecclaw_guard_rules', {})
  record('只清 session 返回 1 条', r2 === 1, `removed=${JSON.stringify(r2)}`)
  record('session 组已空', (groups?.session ?? []).length === 0, JSON.stringify(groups?.session))
  record('只清 session 不动永久组', (groups?.persistent ?? []).length === 3, JSON.stringify(groups?.persistent))

  // 4) path 空串 ≡ 整站
  const r3 = await call('ecclaw_guard_remove', { host: '127.0.0.1', path: '', scope: 'persistent' })
  groups = await call('ecclaw_guard_rules', {})
  record('path 空串按整站口径命中整站规则', r3 === 1, `removed=${JSON.stringify(r3)}`)
  record('整站规则已移除，路径规则 /bar 保留', !(groups?.persistent ?? []).some((r) => !r.path && r.host === '127.0.0.1') && (groups?.persistent ?? []).some((r) => r.path === '/bar'),
    JSON.stringify(groups?.persistent))

  // 5) 不给 path → 站点粒度清空
  const r4 = await call('ecclaw_guard_remove', { host: '127.0.0.1' })
  groups = await call('ecclaw_guard_rules', {})
  record('站点粒度移除返回剩余条数', r4 === 1, `removed=${JSON.stringify(r4)}`)
  record('该站点规则已全部清空', !(groups?.persistent ?? []).some((r) => r.host === '127.0.0.1'), JSON.stringify(groups?.persistent))
  record('其它站点规则仍在', (groups?.persistent ?? []).some((r) => r.host === 'example.com'), JSON.stringify(groups?.persistent))

  // 6) 界面的逐条「移除」必须删对组（session 与 permanent 同形时不能删错）
  //    先清空所有规则 —— 整站规则会让后续写操作全部自动放行，就不会再弹卡了
  patchSettings({ hostWriteGuardAllowlist: [] })
  await call('ecclaw_guard_clear_session', {})
  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/sess2' })
  await sleep(900)
  const g5 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'session')
  record('再造一条会话规则（整站）', g5.ticket?.status === 'pending' && g5.cardAnswer === 'CLICKED:session' && g5.final?.status === 'executed',
    `answer=${g5.cardAnswer} final=${g5.final?.status}`)
  // 同形的 permanent 规则直写 settings（等价于用户之前永久授权过本站）
  patchSettings({
    hostWriteGuardAllowlist: [
      { host: '127.0.0.1', match: 'domain', ops: 'all', ttl: 'persistent' }
    ]
  })
  groups = await call('ecclaw_guard_rules', {})
  record('两组各有一条同形规则（session 与 permanent 都是整站规则）', (groups?.session ?? []).some((r) => r.host === '127.0.0.1') && (groups?.persistent ?? []).some((r) => r.host === '127.0.0.1'),
    JSON.stringify(groups))

  /* ============ E. 界面 ============ */
  // 上面直接改过 settings —— 界面只在「批准写操作」后重拉信任分组，
  // 这里重载一次页面，让它拿到最新的两组规则。
  await app.evaluate("location.reload()")
  await sleep(3500)
  await app.evaluate("(() => { const b=document.querySelector('[data-testid=\"act-packages\"]'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1500)
  const guardUi = await app.evaluate("(() => { const rows=[...document.querySelectorAll('.row')].map(r=>r.textContent.trim()); return rows.filter(t=>t.includes('信任')).join(' | ').slice(0,800) })()")
  record('界面信任规则按站点分组显示', String(guardUi).includes('127.0.0.1'), String(guardUi).slice(0, 300))
  const hasClearSite = await app.evaluate("(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='清空本站'); return !!b })()")
  record('界面存在「清空本站」按钮（站点粒度）', hasClearSite === true, `has=${hasClearSite}`)
  const ruleRemoveCount = await app.evaluate("(() => { const b=[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='移除'); return b.length })()")
  record('界面每条规则都有独立「移除」按钮', ruleRemoveCount >= 2, `移除按钮数=${ruleRemoveCount}`)

  // 逐条移除：点「永久信任」分组里那条的移除，session 那条必须还在
  const before = await call('ecclaw_guard_rules', {})
  await app.evaluate("(() => { const rows=[...document.querySelectorAll('.row')]; const permRow=rows.find(r=>r.textContent.includes('永久信任')); if(!permRow) return 'NO_ROW'; const btns=[...permRow.querySelectorAll('button')].filter(b=>b.textContent.trim()==='移除'); if(!btns.length) return 'NO_BTN'; btns[0].click(); return 'clicked' })()")
  await sleep(1500)
  const after = await call('ecclaw_guard_rules', {})
  record('点永久信任的「移除」删掉的是永久那条', (after?.persistent ?? []).length === (before?.persistent?.length ?? 0) - 1,
    `persistent ${before?.persistent?.length} → ${after?.persistent?.length}`)
  record('点永久信任的「移除」不动会话规则', (after?.session ?? []).length === (before?.session?.length ?? 0),
    `session ${before?.session?.length} → ${after?.session?.length}`)

  // 宿主事件页：趋势面板
  await app.evaluate("(() => { const b=document.querySelector('[data-testid=\"act-host\"]'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1500)
  const bucketSel = await app.evaluate("(() => { const s=document.querySelector('select[aria-label=\"趋势分桶粒度\"]'); return s ? [...s.options].map(o=>o.value).join(',') : 'NO_SELECT' })()")
  record('趋势粒度下拉含 day / hour', bucketSel === 'day,hour', String(bucketSel))

  // 用界面筛出夹具包，验证趋势渲染正确（只取趋势面板自己的列表，别混进别的面板）
  const uiTrend = await app.evaluate(`(async () => {
    const sel = document.querySelector('select[aria-label="趋势分桶粒度"]');
    if (!sel) return 'NO_SELECT';
    const row = sel.closest('.row');
    const input = row.querySelector('input');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
    setter.call(input, '${meta.pkg}');
    input.dispatchEvent(new Event('input',{bubbles:true}));
    await new Promise(r=>setTimeout(r,300));
    const btn = [...row.querySelectorAll('button')].find(b=>b.textContent.trim()==='汇总');
    if (!btn) return 'NO_BTN';
    btn.click();
    // 等待口径修正（2026-12-18 C53）：宿主汇总 = 先扫全盘事件目录再按 packageId 过滤
    // ⇒ 耗时随事件总量增长（33 天数据实测整盘约 3.1s），固定 sleep(1800) 必然读早 ⇒ 改为轮询「面板已出本次结果」。
    const t0 = Date.now();
    let out = { hasH3: false, hint: 'NO_HINT', n: 0, first: '', last: '' };
    while (Date.now() - t0 < 30000) {
      const h3 = [...document.querySelectorAll('h3')].find(h=>h.textContent.includes('时间序列趋势'));
      const box = h3 ? h3.parentElement : null;
      const hints = box ? [...box.querySelectorAll('p.hint')].map(p=>p.textContent.trim()) : [];
      const hint = hints.find(t=>t.includes('粒度：')) || '';
      const items = box ? [...box.querySelectorAll('li')].map(li=>li.textContent.trim()) : [];
      if (hint && items.length > 0) {
        out = { hasH3: true, hint, n: items.length, first: items[0]||'', last: items[items.length-1]||'' };
        break;
      }
      await new Promise(r=>setTimeout(r,250));
    }
    return JSON.stringify(out);
  })()`)
  const ui = (() => { try { return JSON.parse(uiTrend) } catch { return { hint: String(uiTrend) } } })()
  record('汇总后界面出现「时间序列趋势」面板', ui.hasH3 === true, `hasH3=${ui.hasH3}`)
  record('界面趋势显示「按天 · 3 个点」', /粒度：按天 · 3 个点/.test(ui.hint ?? ''), String(ui.hint).slice(0, 200))
  record('界面趋势显示峰值', /峰值/.test(ui.hint ?? ''), String(ui.hint).slice(0, 200))
  record('界面趋势显示末桶较首桶变化', /末桶较首桶/.test(ui.hint ?? ''), String(ui.hint).slice(0, 200))
  // 趋势列表是倒序渲染（最近的在前），所以「首个桶」在最后一项
  record('界面趋势列出 3 个点且首个桶标注「首个桶，无环比」', ui.n === 3 && /首个桶，无环比/.test(String(ui.last)),
    `n=${ui.n} last=${String(ui.last).slice(0, 140)}`)

  // 切成按小时
  const uiHour = await app.evaluate(`(async () => {
    const sel = document.querySelector('select[aria-label="趋势分桶粒度"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set;
    setter.call(sel,'hour');
    sel.dispatchEvent(new Event('change',{bubbles:true}));
    await new Promise(r=>setTimeout(r,300));
    const row = sel.closest('.row');
    const btn = [...row.querySelectorAll('button')].find(b=>b.textContent.trim()==='汇总');
    btn.click();
    // 同上：轮询「本次按小时汇总已出结果」；注意必须等「按小时」而不是任意 hint，
    // 否则会读到上一次按天汇总留下的旧 hint（C52 实测 m6 就是这样假红的）。
    const t0 = Date.now();
    let last = 'NO_HINT';
    while (Date.now() - t0 < 30000) {
      const h3 = [...document.querySelectorAll('h3')].find(h=>h.textContent.includes('时间序列趋势'));
      const box = h3 ? h3.parentElement : null;
      const hints = box ? [...box.querySelectorAll('p.hint')].map(p=>p.textContent.trim()) : [];
      last = hints.find(t=>t.includes('粒度：')) || 'NO_HINT';
      if (last.includes('按小时')) break;
      await new Promise(r=>setTimeout(r,250));
    }
    return last;
  })()`)
  record('界面切到按小时后趋势随之切换', /粒度：按小时/.test(String(uiHour)), String(uiHour).slice(0, 200))

  /* ============ 收尾 ============ */
  restoreSettings()
  const ok = results.every((r) => r.ok)
  console.log('=== 汇总 ===')
  console.log(JSON.stringify(results, null, 2))
  console.log(`断言整体通过 = ${ok}（${results.filter((r) => r.ok).length}/${results.length}）`)
  console.log(`观察到的确认卡片 ${cards.length} 张`)
  polling = false
  clearInterval(timer)
  child.kill()
  process.exit(ok ? 0 : 1)
})().catch((e) => {
  console.error(e)
  try { restoreSettings() } catch {}
  polling = false
  clearInterval(timer)
  child.kill()
  process.exit(1)
})

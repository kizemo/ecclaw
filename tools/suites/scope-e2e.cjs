// 护栏「信任范围」四档 · 端到端验证
// 用法: node scope-e2e.cjs <hostServerPath> <bridgeFile> <p1|p2|p3>
//   p1: once 两次都弹卡 + session 第二次直接放行（不落盘）
//   p2: 重启后 session 失效（又弹卡）+ persistent 落盘并直接放行
//   p3: 重启后 persistent 仍放行 + persistent-scroll（滚动放行、点按仍确认）
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile, phase] = process.argv.slice(2)
const SETTINGS = path.join(require('../lib/suite-paths.cjs').USERDATA, 'ecclaw-settings.json')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function stats() {
  try {
    const r = await fetch('http://127.0.0.1:8897/api/writer/stats')
    return await r.json()
  } catch (e) {
    return { echoCount: -1, error: String(e) }
  }
}
function settings() {
  try {
    return JSON.parse(fs.readFileSync(SETTINGS, 'utf8'))
  } catch {
    return {}
  }
}
function allowlist() {
  const v = settings().hostWriteGuardAllowlist
  return Array.isArray(v) ? v : []
}

/* ---------------- CDP：渲染进程 ---------------- */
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

/* ---------------- 卡片应答 ---------------- */
let app = null
/** 观察到的确认卡片（每出现一张记一条） */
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
      if (t && t !== lastCardText) {
        cards.push({ at: new Date().toISOString(), text: t })
        lastCardText = t
      } else if (!t) {
        lastCardText = null
      }
    } catch {}
    await sleep(250)
  }
}

/** 选范围 + 点「允许」；返回 'CLICKED:<scope>' 之类 */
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
      await sleep(700) // 等 React 状态刷新，否则点到的还是旧 scope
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

/** 一次写操作：返回 {ticket, final, cardAnswer, cardsDelta, countDelta} */
async function writeOp(tool, args, scope) {
  const before = await stats()
  const cardsBefore = cards.length
  const t0 = Date.now()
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
    ticket,
    final,
    cardAnswer,
    cardsDelta: cards.length - cardsBefore,
    countBefore: before.echoCount,
    countAfter: after.echoCount,
    countDelta: after.echoCount - before.echoCount,
    elapsed: Date.now() - t0
  }
}

function log(step, msg) { console.log(`[${step}] ${msg}`) }

;(async () => {
  const target = await findAppTarget()
  app = cdpClient(await connect(target.webSocketDebuggerUrl))
  void cardPoller()

  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-scope-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  log('0', `MCP 工具数 = ${tools.length}；phase = ${phase}`)
  log('0', `白名单初始 = ${JSON.stringify(allowlist())}`)

  // C13：phase 缺失/非法 ⇒ 显式失败退出。绝不允许「零断言却报整体通过」。
  if (!['p1', 'p2', 'p3'].includes(phase)) {
    console.log(`[*] FAIL · phase 参数缺失或非法 · phase=${String(phase)}（合法值 p1/p2/p3）`)
    console.log('断言合计：0 PASS / 1 FAIL')
    polling = false
    clearInterval(timer)
    child.kill()
    process.exit(1)
  }

  const results = []
  const record = (name, ok, detail) => { results.push({ name, ok, detail }); log('*', `${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail}`) }

  if (phase === 'p1') {
    await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/' })
    await sleep(800)

    const c1 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'once')
    log('1', `once#1 → ${JSON.stringify(c1)}`)
    record('once#1 弹卡并执行', c1.ticket?.status === 'pending' && c1.cardAnswer === 'CLICKED:once' && c1.final?.status === 'executed' && c1.countDelta === 1, `answer=${c1.cardAnswer} final=${c1.final?.status} Δ=${c1.countDelta}`)

    const c2 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'once')
    log('2', `once#2 → ${JSON.stringify(c2)}`)
    record('once#2 仍弹卡（不记忆）', c2.ticket?.status === 'pending' && c2.cardAnswer === 'CLICKED:once' && c2.final?.status === 'executed' && c2.countDelta === 1, `answer=${c2.cardAnswer} final=${c2.final?.status} Δ=${c2.countDelta}`)

    const wl1 = allowlist()
    record('once 不写白名单', !wl1.some((r) => (typeof r === 'string' ? r : r.host) === '127.0.0.1'), JSON.stringify(wl1))

    const c3 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'session')
    log('3', `session#1 → ${JSON.stringify(c3)}`)
    record('session#1 弹卡并执行', c3.ticket?.status === 'pending' && c3.cardAnswer === 'CLICKED:session' && c3.final?.status === 'executed' && c3.countDelta === 1, `answer=${c3.cardAnswer} final=${c3.final?.status} Δ=${c3.countDelta}`)

    const c4 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'once')
    log('4', `session#2 → ${JSON.stringify(c4)}`)
    record('session#2 直接放行（不再弹卡）', c4.ticket?.status === 'executed' && c4.cardsDelta === 0 && c4.countDelta === 1, `ticket=${c4.ticket?.status} cardsΔ=${c4.cardsDelta} Δ=${c4.countDelta}`)

    const wl2 = allowlist()
    record('session 不落盘', !wl2.some((r) => (typeof r === 'string' ? r : r.host) === '127.0.0.1'), JSON.stringify(wl2))
  }

  if (phase === 'p2') {
    await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/' })
    await sleep(800)

    const c5 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'once')
    log('5', `session 过期后 → ${JSON.stringify(c5)}`)
    record('重启后 session 失效（又弹卡）', c5.ticket?.status === 'pending' && c5.cardAnswer === 'CLICKED:once' && c5.final?.status === 'executed' && c5.countDelta === 1, `ticket=${c5.ticket?.status} answer=${c5.cardAnswer} Δ=${c5.countDelta}`)

    const c6 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'persistent')
    log('6', `persistent#1 → ${JSON.stringify(c6)}`)
    record('persistent#1 弹卡并执行', c6.ticket?.status === 'pending' && c6.cardAnswer === 'CLICKED:persistent' && c6.final?.status === 'executed' && c6.countDelta === 1, `answer=${c6.cardAnswer} final=${c6.final?.status} Δ=${c6.countDelta}`)

    const wl = allowlist()
    record('persistent 已落盘为对象条目', wl.some((r) => typeof r === 'object' && r.host === '127.0.0.1' && r.match === 'domain' && r.ops === 'all' && r.ttl === 'persistent'), JSON.stringify(wl))

    const c7 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'once')
    log('7', `persistent#2 → ${JSON.stringify(c7)}`)
    record('persistent#2 直接放行', c7.ticket?.status === 'executed' && c7.cardsDelta === 0 && c7.countDelta === 1, `ticket=${c7.ticket?.status} cardsΔ=${c7.cardsDelta} Δ=${c7.countDelta}`)
  }

  if (phase === 'p3') {
    await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/' })
    await sleep(800)

    const c8 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'once')
    log('8', `persistent 跨重启 → ${JSON.stringify(c8)}`)
    record('重启后 persistent 仍放行', c8.ticket?.status === 'executed' && c8.cardsDelta === 0 && c8.countDelta === 1, `ticket=${c8.ticket?.status} cardsΔ=${c8.cardsDelta} Δ=${c8.countDelta}`)

    await call('ecclaw_open_page', { url: 'http://localhost:8897/' })
    await sleep(800)

    const c9 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'persistent-scroll')
    log('9', `persistent-scroll#1 → ${JSON.stringify(c9)}`)
    record('persistent-scroll 弹卡并执行', c9.ticket?.status === 'pending' && c9.cardAnswer === 'CLICKED:persistent-scroll' && c9.final?.status === 'executed' && c9.countDelta === 1, `answer=${c9.cardAnswer} final=${c9.final?.status} Δ=${c9.countDelta}`)

    const s10 = await writeOp('ecclaw_scroll', { selector: '#scroll-box', deltaY: 200 }, 'once')
    log('10', `scroll → ${JSON.stringify(s10)}`)
    record('persistent-scroll 滚动直接放行', s10.ticket?.status === 'executed' && s10.cardsDelta === 0, `ticket=${s10.ticket?.status} cardsΔ=${s10.cardsDelta}`)

    const c11 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'once')
    log('11', `persistent-scroll 点按 → ${JSON.stringify(c11)}`)
    record('persistent-scroll 点按仍弹卡', c11.ticket?.status === 'pending' && c11.cardAnswer === 'CLICKED:once' && c11.final?.status === 'executed' && c11.countDelta === 1, `ticket=${c11.ticket?.status} answer=${c11.cardAnswer} Δ=${c11.countDelta}`)

    const wl = allowlist()
    record('persistent-scroll 落盘为 scroll 粒度', wl.some((r) => typeof r === 'object' && r.host === 'localhost' && r.ops === 'scroll' && r.ttl === 'persistent'), JSON.stringify(wl))
  }

  const ok = results.every((r) => r.ok)
  const nPass = results.filter((r) => r.ok).length
  const nFail = results.length - nPass
  console.log('=== 汇总 ===')
  console.log(JSON.stringify(results, null, 2))
  console.log(`断言整体通过 = ${ok}（${nPass}/${results.length}）`)
  console.log(`断言合计：${nPass} PASS / ${nFail} FAIL`)
  console.log(`观察到的确认卡片 ${cards.length} 张`)
  polling = false
  clearInterval(timer)
  child.kill()
  process.exit(ok ? 0 : 1)
})().catch((e) => {
  console.error(e)
  polling = false
  clearInterval(timer)
  child.kill()
  process.exit(1)
})

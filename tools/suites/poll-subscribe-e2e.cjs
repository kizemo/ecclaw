// poll 订阅式持续刷新 · 端到端验证
// 步骤1：ecclaw_watch 启动持续观察（包内 poll 观察器 intervalMs=800、runImmediately）
// 步骤2：ecclaw_next_event 长轮询连续取到多条增量事件
// 步骤3：ecclaw_watch_stop 后不再产出事件（长轮询超时返回 null）
// 步骤4：渲染进程界面增量出现这些事件
// 用法: node poll-subscribe-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* C13：逐条判定 → 跑批器可计数（[*] PASS/FAIL），判据与条数零改动 */
const results = []
const record = (name, ok, detail) => {
  results.push({ name, ok, detail })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` · ${detail}` : ''}`)
}

const child = spawn(process.execPath, [script], {
  env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: bridgeFile },
  stdio: ['pipe', 'pipe', 'pipe']
})
let out = ''
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => { out += c })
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

/* ---- CDP：读渲染进程界面 ---- */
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
  }).then((r) => r.result?.result?.value)
  return { evaluate }
}

;(async () => {
  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-poll-e2e', version: '0.1.0' }
  })
  const list = await send('tools/list', {})
  const names = (list.result?.tools ?? []).map((t) => t.name)
  const hasAll = ['ecclaw_watch', 'ecclaw_watch_stop', 'ecclaw_next_event'].every((n) => names.includes(n))
  console.log(`[0] MCP 工具总数 = ${names.length}；三个新工具齐备 = ${hasAll}`)
  record('MCP 工具面含 watch/watch_stop/next_event', hasAll, `工具数=${names.length}`)

  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8898/demo' })

  const watches = await call('ecclaw_watch', {
    packageId: 'ecclaw-observer-demo',
    pageId: 'builtin:ecclaw-observer-demo-poll'
  })
  console.log(`[1] ecclaw_watch → ${JSON.stringify(watches)}`)
  const watchId = Array.isArray(watches) ? watches[0]?.watchId : undefined
  const okWatch = typeof watchId === 'string'
  record('ecclaw_watch 返回 watchId', okWatch, `watchId=${String(watchId).slice(0, 40)}`)

  const e1 = await call('ecclaw_next_event', { timeoutMs: 15000 })
  console.log(`[2] next_event#1 → ${JSON.stringify(e1)}`)
  const okE1 = e1 && e1.kind === 'observe' && typeof e1.seq === 'number' && e1.seq > 0
  record('next_event#1 取到 observe 事件', okE1, `kind=${e1?.kind} seq=${e1?.seq}`)

  const e2 = await call('ecclaw_next_event', { sinceSeq: e1?.seq ?? 0, timeoutMs: 15000 })
  console.log(`[3] next_event#2 → ${JSON.stringify(e2)}`)
  const okE2 = e2 && e2.seq > (e1?.seq ?? 0)
  record('next_event#2 seq 递增', okE2, `seq ${e1?.seq}→${e2?.seq}`)

  const e3 = await call('ecclaw_next_event', { sinceSeq: e2?.seq ?? 0, timeoutMs: 15000 })
  console.log(`[4] next_event#3 → ${JSON.stringify(e3)}`)
  const okE3 = e3 && e3.seq > (e2?.seq ?? 0)
  record('next_event#3 seq 递增', okE3, `seq ${e2?.seq}→${e3?.seq}`)

  // 界面侧：切到「宿主事件」页，看事件流是否增量出现
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))
  await app.evaluate(
    "(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='宿主事件'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()"
  )
  await sleep(1200)
  const uiText = await app.evaluate(
    "(() => { const el=[...document.querySelectorAll('.list li')].map(li=>li.textContent.trim()); return el.slice(0,5).join(' | ') })()"
  )
  console.log(`[5] 界面事件流前几条 = ${uiText}`)
  const okUi = typeof uiText === 'string' && uiText.includes('observe')
  record('宿主事件页出现 observe 事件', okUi, String(uiText).slice(0, 120))

  const stopped = await call('ecclaw_watch_stop', { watchId })
  console.log(`[6] watch_stop → ${JSON.stringify(stopped)}`)
  await sleep(1500)
  // 停止后把缓冲区排干：最多取 5 次，最终必须返回 null（证明不再有新事件）
  let cursor = e3?.seq ?? 0
  let drained = 0
  let nullSeen = false
  for (let i = 0; i < 5; i++) {
    const ev = await call('ecclaw_next_event', { sinceSeq: cursor, timeoutMs: 3000 })
    if (ev === null || ev === 'null') { nullSeen = true; break }
    cursor = ev.seq
    drained++
  }
  console.log(`[7] 停止后排干：残留 ${drained} 条，最终 null = ${nullSeen}`)
  const okStop = nullSeen
  record('watch_stop 后不再产出新事件', okStop, `残留 ${drained} 条，null=${nullSeen}`)

  const ok = hasAll && okWatch && okE1 && okE2 && okE3 && okUi && okStop
  const nPass = results.filter((r) => r.ok).length
  const nFail = results.length - nPass
  console.log(`断言整体通过 = ${ok}`)
  console.log(`断言合计：${nPass} PASS / ${nFail} FAIL`)
  clearInterval(timer)
  child.kill()
  process.exit(nFail ? 1 : 0)
})().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})

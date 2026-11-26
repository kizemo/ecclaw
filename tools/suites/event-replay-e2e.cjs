// 事件落盘与回放 · 端到端验证
// 用法: node event-replay-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const EVENT_DIR = path.join(USERDATA, 'host-events')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---- CDP ---- */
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

/* ---- MCP ---- */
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

const results = []
const record = (name, ok, detail) => { results.push({ name, ok, detail }); console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail}`) }

;(async () => {
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))

  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-event-replay-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('ecclaw_event_replay 工具存在', tools.some((t) => t.name === 'ecclaw_event_replay'), `工具数=${tools.length}`)

  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8898/demo' })
  await sleep(800)

  const watches = await call('ecclaw_watch', {
    packageId: 'ecclaw-observer-demo',
    pageId: 'builtin:ecclaw-observer-demo-poll'
  })
  const watchId = Array.isArray(watches) ? watches[0]?.watchId : undefined
  record('ecclaw_watch 启动持续观察', typeof watchId === 'string', JSON.stringify(watches))

  // 连续取 3 条事件（制造增量）
  const seen = []
  for (let i = 0; i < 3; i++) {
    const ev = await call('ecclaw_next_event', { sinceSeq: seen[seen.length - 1]?.seq ?? 0, timeoutMs: 15000 })
    if (ev && ev.seq) seen.push(ev)
  }
  record('产出至少 3 条增量事件', seen.length >= 3, `取到 ${seen.length} 条`)

  await call('ecclaw_watch_stop', { watchId })
  await sleep(800)

  /* ---- 回放 ----
     第十四阶段起 seq 跨重启续号（全局单调），落盘仍保留修复前的多个 seq 空间（历史文件不改写）。
     ecclaw_event_replay 返回过滤窗口中最旧的 limit 条 → 不带 sinceSeq 时取到的是历史头部，
     本轮新事件（seq 极大）根本不在窗口里。改为取本轮增量窗口。 */
  const all = await call('ecclaw_event_replay', { sinceSeq: (seen[0]?.seq ?? 1) - 1, limit: 500 })
  const arr = Array.isArray(all) ? all : (all?.events ?? [])
  record('回放返回事件数组', Array.isArray(arr) && arr.length > 0, `回放 ${arr.length} 条`)
  const asc = arr.every((e, i) => i === 0 || e.seq > arr[i - 1].seq)
  record('回放按 seq 升序', asc, arr.length ? `seq ${arr[0].seq} … ${arr[arr.length - 1].seq}` : '')
  record('回放覆盖刚才观察到的 seq', seen.length > 0 && arr.some((e) => e.seq === seen[0].seq), `首个事件 seq=${seen[0]?.seq}`)

  const filtered = await call('ecclaw_event_replay', { packageId: 'ecclaw-observer-demo', limit: 200 })
  const fArr = Array.isArray(filtered) ? filtered : []
  record('按 packageId 过滤', fArr.length > 0 && fArr.every((e) => e.packageId === 'ecclaw-observer-demo'), `过滤后 ${fArr.length} 条`)

  const none = await call('ecclaw_event_replay', { packageId: '__不存在的包__' })
  record('过滤无结果返回空', Array.isArray(none) && none.length === 0, JSON.stringify(none).slice(0, 120))

  /* ---- 磁盘落盘 ---- */
  let files = []
  try { files = fs.readdirSync(EVENT_DIR).filter((f) => f.endsWith('.jsonl')) } catch {}
  record('磁盘存在 events-*.jsonl', files.length > 0, `${EVENT_DIR} → ${JSON.stringify(files)}`)
  let lines = 0
  let parsed = 0
  let stray = 0
  if (files.length) {
    const raw = fs.readFileSync(path.join(EVENT_DIR, files[files.length - 1]), 'utf8')
    for (const l of raw.split('\n').filter((x) => x.trim())) {
      lines++
      try { JSON.parse(l); parsed++ } catch {
        // event-summary 套件为 8MB 分片测试往里写 1MB 的 'x' 填充行 → 跑批自污染，不是产品写的，不计脏数据
        if (!/^x+$/.test(l)) stray++
      }
    }
  }
  record('JSONL 每行都是合法 JSON（跑批填充行除外）', lines > 0 && stray === 0, `行数=${lines} 合法=${parsed} 意外脏数据=${stray}`)

  /* ---- 桥：event-log-info ---- */
  const endpoint = JSON.parse(fs.readFileSync(bridgeFile, 'utf8'))
  const info = await (await fetch(`http://127.0.0.1:${endpoint.port}/rpc`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ecclaw-token': endpoint.token },
    body: JSON.stringify({ op: 'event-log-info', params: {} })
  })).json()
  const infoBody = info?.result ?? info
  record('event-log-info 返回概况', !!infoBody && typeof infoBody.total === 'number' && Array.isArray(infoBody.days), JSON.stringify(infoBody).slice(0, 200))

  /* ---- 界面：历史回放面板 ---- */
  // 宿主事件页现在从活动栏进入（phase76 起 VS Code 式外壳）
  await app.evaluate("(() => { const b=document.querySelector('[data-testid=\"act-host\"]'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1200)
  const clicked = await app.evaluate("(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='回放'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1500)
  const uiText = await app.evaluate("(() => { const el=[...document.querySelectorAll('.list li')].map(li=>li.textContent.trim()); return el.filter(t=>t.includes('#')).slice(0,3).join(' | ') })()")
  record('界面「历史回放」面板能回放', clicked === 'clicked' && typeof uiText === 'string' && uiText.includes('#'), `click=${clicked} 列表=${String(uiText).slice(0, 120)}`)

  const ok = results.every((r) => r.ok)
  console.log('=== 汇总 ===')
  console.log(JSON.stringify(results, null, 2))
  console.log(`断言整体通过 = ${ok}（${results.filter((r) => r.ok).length}/${results.length}）`)
  clearInterval(timer)
  child.kill()
  process.exit(ok ? 0 : 1)
})().catch((e) => {
  console.error(e)
  clearInterval(timer)
  child.kill()
  process.exit(1)
})

// phase3m-③ 事件主动推送通道（SSE）端到端验证
// 用法: node sse-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')

const [script, bridgeFile] = process.argv.slice(2)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const results = []
const record = (name, ok, detail) => { results.push({ name, ok, detail }); console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail}`) }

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

/* ---------------- 裸 SSE 客户端（直接连宿主桥，验证端点本身） ---------------- */
function openSse(sinceSeq) {
  const ep = JSON.parse(fs.readFileSync(bridgeFile, 'utf8'))
  const received = []
  let status = 0
  let contentType = ''
  let resolveStatus
  const statusReady = new Promise((r) => { resolveStatus = r })
  const req = require('node:http').request(
    {
      host: '127.0.0.1',
      port: ep.port,
      path: `/events?sinceSeq=${sinceSeq}`,
      method: 'GET',
      headers: { 'x-ecclaw-token': ep.token }
    },
    (res) => {
      status = res.statusCode
      contentType = String(res.headers['content-type'] ?? '')
      resolveStatus(status)
      let buf = ''
      res.setEncoding('utf8')
      res.on('data', (chunk) => {
        buf += chunk
        let idx
        while ((idx = buf.indexOf('\n\n')) >= 0) {
          const frame = buf.slice(0, idx)
          buf = buf.slice(idx + 2)
          for (const line of frame.split('\n')) {
            if (!line.startsWith('data:')) continue
            try { received.push(JSON.parse(line.slice(5).trim())) } catch { /* ignore */ }
          }
        }
      })
    }
  )
  req.on('error', () => resolveStatus(-1))
  req.end()
  return { received, statusReady, get status() { return status }, get contentType() { return contentType }, close: () => req.destroy() }
}

;(async () => {
  /* ============ A. SSE 端点本身 ============ */
  const sse = openSse(0)
  const st = await sse.statusReady
  record('GET /events 返回 200', st === 200, `status=${st}`)
  record('GET /events 是 text/event-stream', String(sse.contentType).includes('text/event-stream'), String(sse.contentType))

  const ep = JSON.parse(fs.readFileSync(bridgeFile, 'utf8'))
  const noAuth = await fetch(`http://127.0.0.1:${ep.port}/events`).then((r) => r.status).catch(() => -1)
  record('无 token 访问 /events 被拒（403）', noAuth === 403, `status=${noAuth}`)

  /* ============ B. MCP 侧 ============ */
  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-sse-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const names = tools.map((t) => t.name)
  record('MCP 工具数 = 27', tools.length === 27, `工具数=${tools.length}`)
  record('ecclaw_events_since 存在', names.includes('ecclaw_events_since'), '')

  // 等推送连接建立（首次连接会把内存里的存量事件补发过来；没有存量时缓冲是空的）
  await sleep(2500)
  const first = await call('ecclaw_events_since', { sinceSeq: 0, limit: 50 })
  const firstArr = Array.isArray(first?.events) ? first.events : []
  record('ecclaw_events_since 能取到事件', firstArr.length > 0, `取到 ${firstArr.length} 条 · source=${first?.source}`)
  record('事件带 seq/at', firstArr.every((e) => typeof e?.seq === 'number' && typeof e?.at === 'string'),
    JSON.stringify(firstArr[0] ?? {}).slice(0, 140))

  /* ============ C. 宿主产生新事件 → 推送立刻到达 ============ */
  // 观察器要匹配站点：先把演示页打开
  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8898/demo' })
  await sleep(1200)
  const before = sse.received.length
  // 消费方游标 = 新事件之前最后一条的 seq（agent 记住的就是这个数）
  const prevSeq = before > 0 ? sse.received[before - 1].seq : 0
  const watches = await call('ecclaw_watch', {
    packageId: 'ecclaw-observer-demo',
    pageId: 'builtin:ecclaw-observer-demo-poll'
  })
  const watchIds = (Array.isArray(watches) ? watches : []).map((w) => w?.watchId).filter(Boolean)
  record('启动持续观察', watchIds.length > 0, JSON.stringify(watches))

  // 等推送（不轮询）：只等 SSE 收包
  let waited = 0
  while (sse.received.length === before && waited < 25000) {
    await sleep(250)
    waited += 250
  }
  record('宿主产生事件时 SSE 主动推过来（无需轮询）', sse.received.length > before,
    `收到 ${sse.received.length - before} 条 · 等待 ${waited}ms`)

  // 从「新事件之前」的游标取件 → 应该正好取到刚推来的那几条，且走推送缓冲
  const since = await call('ecclaw_events_since', { sinceSeq: prevSeq, limit: 50 })
  const sinceArr = Array.isArray(since?.events) ? since.events : []
  record('ecclaw_events_since 按 sinceSeq 增量取件', sinceArr.length > 0 && sinceArr.every((e) => e.seq > prevSeq),
    `游标=${prevSeq} 取到 ${sinceArr.length} 条 · source=${since?.source}`)
  record('增量取件走的是推送缓冲（source=push）', since?.source === 'push', `source=${since?.source}`)
  record('推送缓冲里取到刚才推来的事件', sinceArr.length > 0, `取到 ${sinceArr.length} 条`)

  /* ============ D. 没有新事件时立刻返回（不挂住） ============ */
  // 先把观察停掉，否则一直有新事件，「没有新事件」这个前提不成立
  for (const id of watchIds) await call('ecclaw_watch_stop', { watchId: id })
  await sleep(800)
  // 游标取 SSE 客户端见过的最大 seq（它连接得最早，看到的最全）
  const curSeq = sse.received.length > 0 ? Math.max(...sse.received.map((e) => e.seq)) : prevSeq
  const t0 = Date.now()
  const empty = await call('ecclaw_events_since', { sinceSeq: curSeq, limit: 50 })
  const dt = Date.now() - t0
  const emptyArr = Array.isArray(empty?.events) ? empty.events : []
  record('没有新事件时立即返回空数组（不挂住）', dt < 2000 && emptyArr.length === 0,
    `耗时=${dt}ms 条数=${emptyArr.length} · source=${empty?.source}`)
  record('空取件也走推送缓冲（不回落扫盘）', empty?.source === 'push', `source=${empty?.source}`)

  sse.close()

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

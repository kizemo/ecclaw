// 两段式写操作确认 · 端到端验证（MCP 工具 + 渲染进程用户应答 + fixture 服务端计数）
// 用法: node two-stage-e2e.cjs <scriptPath> <bridgeFile> <allow|deny>
const { spawn } = require('node:child_process')
const path = require('node:path')

const [script, bridgeFile, action] = process.argv.slice(2)
const WANT = action === 'deny' ? '拒绝' : '允许'
const HERE = __dirname

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* C13：逐条判定 → 跑批器可计数（[*] PASS/FAIL），判据与条数零改动 */
const results = []
const record = (name, ok, detail) => {
  results.push({ name, ok, detail })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` · ${detail}` : ''}`)
}

async function stats() {
  try {
    const r = await fetch('http://127.0.0.1:8897/api/writer/stats')
    return await r.json()
  } catch (e) {
    return { error: String(e) }
  }
}

// ---- 1) 看门狗：轮询渲染进程，出现卡片就点「允许 / 拒绝」 ----
const watcher = spawn(process.execPath, [path.join(HERE, 'approval-watcher.cjs'), WANT, '60'], {
  stdio: ['ignore', 'pipe', 'pipe']
})
let watcherOut = ''
watcher.stdout.setEncoding('utf8')
watcher.stdout.on('data', (c) => {
  watcherOut += c
})

// ---- 2) MCP 客户端 ----
const child = spawn(process.execPath, [script], {
  env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: bridgeFile },
  stdio: ['pipe', 'pipe', 'pipe']
})
let out = ''
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => {
  out += c
})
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
    try {
      msg = JSON.parse(line)
    } catch {
      continue
    }
    const w = waiters.get(msg.id)
    if (w) {
      waiters.delete(msg.id)
      w(msg)
    }
  }
}
const timer = setInterval(pump, 50)
function payload(msg) {
  const text = (msg.result?.content ?? []).map((c) => c.text).join('\n')
  if (msg.result?.isError) throw new Error(`工具报错：${text}`)
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

;(async () => {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-two-stage-e2e', version: '0.1.0' }
  })
  const list = await send('tools/list', {})
  const tools = list.result?.tools ?? []
  const before = await stats()

  await send('tools/call', { name: 'ecclaw_open_page', arguments: { url: 'http://127.0.0.1:8897/' } })

  const t0 = Date.now()
  const click = await send('tools/call', {
    name: 'ecclaw_click',
    arguments: { selector: '#btn-increment' }
  })
  const ticket = payload(click)
  const elapsed = Date.now() - t0
  const ok1 = ticket && ticket.status === 'pending' && typeof ticket.approvalId === 'string'
  console.log(`[1] ecclaw_click 返回耗时 ${elapsed}ms → ${JSON.stringify(ticket)}`)
  console.log(`    断言 status=pending 且带 approvalId = ${ok1}`)
  record('ecclaw_click 返回 pending 票据且带 approvalId', ok1, `status=${ticket?.status} approvalId=${String(ticket?.approvalId).slice(0, 40)}`)

  let final = null
  const seen = []
  for (let i = 0; i < 60; i++) {
    const rec = payload(
      await send('tools/call', {
        name: 'ecclaw_approval_status',
        arguments: { approvalId: ticket.approvalId }
      })
    )
    if (seen[seen.length - 1] !== rec?.status) {
      seen.push(rec?.status)
      console.log(`    [${((Date.now() - t0) / 1000).toFixed(1)}s] status = ${rec?.status}`)
    }
    if (rec && rec.status !== 'pending' && rec.status !== 'approved') {
      final = rec
      break
    }
    await sleep(800)
  }
  console.log(`[2] 最终票据 = ${JSON.stringify(final)}`)

  await sleep(1200)
  const after = await stats()
  watcher.kill()
  await sleep(300)
  console.log(`[3] fixture 服务端计数 before=${before.echoCount} after=${after.echoCount}`)
  console.log(`[4] 看门狗：${watcherOut.replace(/\s+/g, ' ').trim().slice(0, 400)}`)

  const expectExecuted = action !== 'deny'
  const ok2 = expectExecuted
    ? final?.status === 'executed' && after.echoCount === before.echoCount + 1
    : final?.status === 'rejected' && after.echoCount === before.echoCount
  console.log(`断言整体通过 = ${ok2}`)
  record(
    expectExecuted ? '票据终态 executed 且 fixture 计数 +1' : '票据终态 rejected 且 fixture 计数不变',
    ok2,
    `final=${final?.status} before=${before.echoCount} after=${after.echoCount}`
  )
  const nPass = results.filter((r) => r.ok).length
  const nFail = results.length - nPass
  console.log(`断言合计：${nPass} PASS / ${nFail} FAIL`)
  clearInterval(timer)
  child.kill()
  process.exit(nFail ? 1 : 0)
})().catch((e) => {
  console.error(e)
  watcher.kill()
  child.kill()
  process.exit(1)
})

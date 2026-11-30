// 护栏粒度（站点白名单）· 端到端验证
// 步骤1：首次点击 → 弹卡 → 看门狗点「允许并信任本页面」→ executed，计数 +1
// 步骤2：再次点击 → 直接 executed（不再弹卡），计数再 +1
// 用法: node whitelist-e2e.cjs <scriptPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const HERE = __dirname
const SETTINGS = path.join(require('../lib/suite-paths.cjs').USERDATA, 'ecclaw-settings.json')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* C13：逐条判定 → 跑批器可计数（[*] PASS/FAIL），判据与条数零改动 */
const results = []
const record = (name, ok, detail) => {
  results.push({ name, ok, detail })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` · ${detail}` : ''}`)
}

async function stats() {
  const r = await fetch('http://127.0.0.1:8897/api/writer/stats')
  return r.json()
}
function settings() {
  try {
    return JSON.parse(fs.readFileSync(SETTINGS, 'utf8'))
  } catch {
    return {}
  }
}

const watcher = spawn(process.execPath, [path.join(HERE, 'approval-watcher.cjs'), '允许并信任本页面', '45'], {
  stdio: ['ignore', 'pipe', 'pipe']
})
let watcherOut = ''
watcher.stdout.setEncoding('utf8')
watcher.stdout.on('data', (c) => { watcherOut += c })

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

async function click(sel) {
  const t0 = Date.now()
  const r = await send('tools/call', { name: 'ecclaw_click', arguments: { selector: sel } })
  return { ticket: payload(r), elapsed: Date.now() - t0 }
}
async function pollStatus(id) {
  for (let i = 0; i < 40; i++) {
    const rec = payload(await send('tools/call', {
      name: 'ecclaw_approval_status', arguments: { approvalId: id }
    }))
    if (rec && rec.status !== 'pending' && rec.status !== 'approved') return rec
    await sleep(700)
  }
  return null
}

;(async () => {
  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-whitelist-e2e', version: '0.1.0' }
  })
  const before = await stats()
  console.log(`[0] 基线计数 = ${before.echoCount}；白名单 = ${JSON.stringify(settings().hostWriteGuardAllowlist ?? [])}`)

  await send('tools/call', { name: 'ecclaw_open_page', arguments: { url: 'http://127.0.0.1:8897/' } })

  // ---- 步骤1：首次点击（应弹卡，看门狗点「允许并信任本页面」）----
  const c1 = await click('#btn-increment')
  console.log(`[1] 首次 ecclaw_click ${c1.elapsed}ms → ${JSON.stringify(c1.ticket)}`)
  const ok1a = c1.ticket?.status === 'pending' && typeof c1.ticket.approvalId === 'string'
  console.log(`    断言 pending+approvalId = ${ok1a}`)
  record('首次点击返回 pending 票据且带 approvalId', ok1a, `status=${c1.ticket?.status}`)
  const rec1 = c1.ticket?.approvalId ? await pollStatus(c1.ticket.approvalId) : null
  console.log(`[2] 票据终态 = ${JSON.stringify(rec1)}`)
  const after1 = await stats()
  console.log(`[3] 计数 ${before.echoCount} → ${after1.echoCount}`)
  const ok1 = rec1?.status === 'executed' && after1.echoCount === before.echoCount + 1
  console.log(`    断言 executed 且计数 +1 = ${ok1}`)
  record('首次点击票据终态 executed 且计数 +1', ok1, `final=${rec1?.status} ${before.echoCount}→${after1.echoCount}`)

  const wl = settings().hostWriteGuardAllowlist
  console.log(`[4] settings.hostWriteGuardAllowlist = ${JSON.stringify(wl)}`)
  const okWl = Array.isArray(wl) && wl.includes('127.0.0.1')
  console.log(`    断言已落盘 127.0.0.1 = ${okWl}`)
  record('白名单已落盘 127.0.0.1', okWl, JSON.stringify(wl))

  // ---- 步骤2：再次点击（应直接放行，不再弹卡）----
  await sleep(1500)
  const c2 = await click('#btn-increment')
  console.log(`[5] 二次 ecclaw_click ${c2.elapsed}ms → ${JSON.stringify(c2.ticket)}`)
  const ok2a = c2.ticket?.status === 'executed'
  console.log(`    断言直接 executed（不弹卡）= ${ok2a}`)
  record('二次点击直接放行（不再弹卡）', ok2a, `status=${c2.ticket?.status}`)
  await sleep(1200)
  const after2 = await stats()
  console.log(`[6] 计数 ${after1.echoCount} → ${after2.echoCount}`)
  const ok2 = after2.echoCount === after1.echoCount + 1
  console.log(`    断言计数再 +1 = ${ok2}`)
  record('二次点击计数再 +1', ok2, `${after1.echoCount}→${after2.echoCount}`)

  console.log(`[7] 看门狗：${watcherOut.replace(/\s+/g, ' ').trim().slice(0, 300)}`)
  const ok = ok1a && ok1 && okWl && ok2a && ok2
  const nPass = results.filter((r) => r.ok).length
  const nFail = results.length - nPass
  console.log(`断言整体通过 = ${ok}`)
  console.log(`断言合计：${nPass} PASS / ${nFail} FAIL`)
  clearInterval(timer)
  watcher.kill()
  child.kill()
  process.exit(nFail ? 1 : 0)
})().catch((e) => {
  console.error(e)
  watcher.kill()
  child.kill()
  process.exit(1)
})

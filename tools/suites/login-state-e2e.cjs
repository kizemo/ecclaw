// 登录态持久 partition · 端到端验证
// 用法: node login-state-e2e.cjs <hostServerPath> <bridgeFile> <set|check>
//   set  : 打开 /set-probe 种 cookie，再读 /api/writer/probe 看浏览器带回来的 cookie
//   check: 宿主重启后只做读，确认 cookie 仍在（登录态没丢）
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile, phase] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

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

/* C13：逐条判定 → 跑批器可计数（[*] PASS/FAIL），判据与条数零改动 */
const results = []
const record = (name, ok, detail) => {
  results.push({ name, ok, detail })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` · ${detail}` : ''}`)
}

function domText(res) {
  if (!res) return ''
  if (typeof res === 'string') return res
  const parts = []
  for (const k of ['title', 'text', 'bodyText', 'summary', 'preview', 'content']) {
    if (typeof res[k] === 'string') parts.push(`${k}=${res[k]}`)
  }
  return JSON.stringify(res)
}

;(async () => {
  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-login-state-e2e', version: '0.1.0' }
  })

  if (phase === 'set') {
    const setRes = await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/set-probe' })
    console.log(`[1] open /set-probe → ${JSON.stringify(setRes).slice(0, 200)}`)
    await sleep(1200)
  }

  const probe = await call('ecclaw_read_dom', { url: 'http://127.0.0.1:8897/api/writer/probe' })
  const text = domText(probe)
  const hasCookie = text.includes('ecclaw_probe=probe-20261102')
  console.log(`[2] read_dom /api/writer/probe → ${text.slice(0, 400)}`)

  const partDir = path.join(USERDATA, 'Partitions', 'ecclaw-host')
  const hasPartition = fs.existsSync(path.join(partDir, 'Network'))
  console.log(`[3] 持久 partition 目录存在 = ${hasPartition}（${partDir}）`)

  record('浏览器侧带回登录 cookie', hasCookie, `probe=${text.slice(0, 120)}`)
  record('持久 partition 目录存在', hasPartition, partDir)

  const ok = hasCookie && hasPartition
  const nPass = results.filter((r) => r.ok).length
  const nFail = results.length - nPass
  console.log(`断言整体通过 = ${ok}（phase=${phase}）`)
  console.log(`断言合计：${nPass} PASS / ${nFail} FAIL`)
  clearInterval(timer)
  child.kill()
  process.exit(nFail ? 1 : 0)
})().catch((e) => {
  console.error(e)
  clearInterval(timer)
  child.kill()
  process.exit(1)
})

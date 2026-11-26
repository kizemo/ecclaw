// phase55 端到端：XLSX 图形类条件格式（色阶 / 数据条 / 图标集）
// 用法: node phase55-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const V = require('../lib/suite-paths.cjs').FIXTURES
const ARROW = '→'

const child = spawn(process.execPath, [script], {
  env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: bridgeFile },
  stdio: ['pipe', 'pipe', 'pipe']
})
let out = ''
let seq = 0
const waiters = new Map()
function send(method, params) {
  const id = ++seq
  const payload = { jsonrpc: '2.0', id, method }
  if (params) payload.params = params
  child.stdin.write(`${JSON.stringify(payload)}\n`)
  return new Promise((resolve) => {
    const to = setTimeout(() => {
      if (waiters.delete(id)) resolve({ result: { content: [{ text: 'TIMEOUT-90s' }] }, isError: true })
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
    try {
      const m = JSON.parse(line)
      if (m.id !== undefined && waiters.has(m.id)) waiters.get(m.id)(m)
    } catch {}
  }
}
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => { out += c; pump() })
child.stderr.setEncoding('utf8')
child.stderr.on('data', (c) => process.stderr.write(`[stderr] ${c}`))

const call = async (name, args) => {
  const r = await send('tools/call', { name, arguments: args })
  try { return JSON.parse(r.result?.content?.[0]?.text ?? '{}') } catch { return {} }
}
let n = 0
let fails = 0
const record = (msg, cond, detail) => {
  n++
  console.log(`[*] ${cond ? 'PASS' : 'FAIL'} · ${msg} · ${detail ?? ''}`)
  if (!cond) fails++
}
async function preview(src, tag) {
  const name = 'ecclaw-phase55-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase55-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) 图形类条件格式（色阶 / 数据条 / 图标集） ---------- */
  const cf = await preview(`${V}/probe-cfscale.xlsx`, 'probe-cfscale.xlsx')
  record('图形CF · 色阶3色/数据条/图标集',
    cf.includes(`[图形条件格式] A1: 色阶(3色: F8696B${ARROW}FFEB84${ARROW}63BE7B) · B1: 数据条(638EC6) · C1: 图标集(3TrafficLights1)`),
    cf.includes('[图形条件格式]') ? '出图形条件格式行' : '未出图形条件格式行')
  const co = await preview(`${V}/colors.xlsx`, 'colors.xlsx')
  record('图形CF · 既有夹具2色色阶', co.includes(`[图形条件格式] B17: 色阶(2色: F8696B${ARROW}63BE7B)`))

  /* ---------- 2) 旧口径逐字不变 ---------- */
  record('旧 [条件格式] 行不变 · 语义仍在',
    co.includes('[条件格式]') && co.includes('大于100') && co.includes('包含"急"') && co.includes('(命中即停)'))
  const rc = await preview(`${V}/rangecf.xlsx`, 'rangecf.xlsx')
  record('旧 [条件格式] 行不变 · 排名/均值/重复唯一',
    rc.includes('前2名') && rc.includes('高于均值') && rc.includes('重复值') && rc.includes('唯一值'))

  /* ---------- 3) 红线：无图形规则绝不出该行 ---------- */
  record('红线 · 无图形规则不出行(rangecf)', !rc.includes('[图形条件格式]'))
  const tc = await preview(`${V}/phase52/tabcolor.xlsx`, 'tabcolor.xlsx')
  record('红线 · 无图形规则不出行(tabcolor)', !tc.includes('[图形条件格式]'))
  const cn = await preview(`${V}/cn.pdf`, 'cn.pdf')
  record('红线 · PDF 不出图形条件格式行', !cn.includes('[图形条件格式]'))

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => { console.error(e); child.kill(); process.exit(1) })

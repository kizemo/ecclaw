// phase4v 端到端：DOCX 域代码 + XLSX 数组/共享范围 + 外部链接（工具面 / 抽取）
// 用法: node phase4v-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const V = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase4v')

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
child.stdout.on('data', pump)
const call = async (name, args) => {
  const r = await send('tools/call', { name, arguments: args })
  try { return JSON.parse(r.result?.content?.[0]?.text ?? '{}') } catch { return {} }
}
let n = 0, fails = 0
const record = (msg, cond, detail) => {
  n++
  console.log(`${cond ? 'PASS' : 'FAIL'}: ${msg}` + (cond || !detail ? '' : ` :: ${detail}`))
  // C13：追加跑批器可计数的 [*] 标记行（原文保留，判据与条数零改动）
  console.log(`[*] ${cond ? 'PASS' : 'FAIL'} · ${msg}${detail ? ` · ${detail}` : ''}`)
  if (!cond) fails++
}
async function preview(fileName) {
  const src = path.join(V, fileName)
  const name = 'ecclaw-phase4v-' + fileName
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase4v-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  const fields = await preview('fields.docx')
  record('TOC 域指令可见', fields.includes('[域: TOC \\o "1-3" \\h \\z \\u]'))
  record('REF 域指令可见', fields.includes('[域: REF _Ref1 \\r \\h]'))
  record('SEQ 域指令可见', fields.includes('[域: SEQ 图 \\* ARABIC]'))
  record('HYPERLINK 域 → [链接:]', fields.includes('[链接: https://example.com/field-target]'))
  record('HYPERLINK 域不出 [域: 标记', !fields.includes('[域: HYPERLINK'))
  record('fldSimple PAGE 可见', fields.includes('[域: PAGE]'))
  record('域结果文本仍可见', fields.includes('TOC_RES') && fields.includes('PAGERES'))

  const txbx = await preview('txbx.docx')
  record('无域文档不出 [域: 标记（回归红线）', !txbx.includes('[域:'))
  record('文本框内容抽取维持', txbx.includes('box inner text TXBX_PROBE'))

  const arr = await preview('array.xlsx')
  record('数组公式带 (数组→C1:C3)', arr.includes('[公式: SUM(A1:A3*B1:B3)(数组→C1:C3)]'))
  record('共享 master 带 (共享→D1:D3)', arr.includes('[公式: A1*3(共享→D1:D3)]'))
  record('follower 旧口径不变', arr.includes('[公式: 共享 A1*3]'))
  record('无外部链接部件不出行', !arr.includes('[外部链接]'))

  const ext = await preview('extlink.xlsx')
  record('外部链接行含目标路径', ext.includes('[外部链接] [1] Sheet1 → https://other.example.com/finance/budget1.xlsx'))
  record('第二个外部链接', ext.includes('[2] Sheet1 → https://other.example.com/finance/budget2.xlsx'))
  record('外部引用公式文本在位', ext.includes('[公式: [1]Sheet1!$A$1+5]'))

  console.log(`phase4v e2e: ${n - fails}/${n} 通过`)
  console.log(`断言合计：${n - fails} PASS / ${fails} FAIL`)
  child.kill()
  process.exit(fails ? 1 : 0)
}
main().catch((e) => { console.error('ERROR', e); child.kill(); process.exit(1) })

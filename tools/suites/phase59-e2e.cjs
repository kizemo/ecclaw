// phase59 端到端：XLSX 单元格对齐 + 单元格边框（工作表级汇总行）· DOCX w:pBdr 段落边框
// 用法: node phase59-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const V = require('../lib/suite-paths.cjs').FIXTURES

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
  const name = 'ecclaw-phase59-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}
const count = (s, re) => (s.match(re) || []).length

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase59-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) XLSX 合成夹具：对齐 + 边框 ---------- */
  const syn = await preview(`${V}/phase59/p59-align-border.xlsx`, 'align-border.xlsx')
  record('夹具 · 对齐行存在', /^\[单元格对齐\]/m.test(syn), (syn.match(/^\[单元格对齐\].*$/m) || [''])[0])
  record('夹具 · 水平居中 3格', syn.includes('水平居中 3格'))
  record('夹具 · 垂直居中 3格', syn.includes('垂直居中 3格'))
  record('夹具 · 自动换行/缩进/旋转', syn.includes('自动换行 1格') && syn.includes('缩进2 1格') && syn.includes('旋转45° 1格'))
  record('夹具 · 边框行存在', /^\[单元格边框\]/m.test(syn), (syn.match(/^\[单元格边框\].*$/m) || [''])[0])
  record('夹具 · 四周细线 2格', syn.includes('四周细线 2格'))
  record('夹具 · 竖线细线 1格', syn.includes('竖线细线 1格'))
  record('夹具 · 四周粗线(绿) 1格', syn.includes('四周粗线(绿) 1格'))
  record('夹具 · 斜线方向解析（左下→右上）', syn.includes('斜线(左下→右上) 1格'))

  /* ---------- 2) XLSX 全默认：两行都不出 ---------- */
  const plain = await preview(`${V}/phase59/p59-plain.xlsx`, 'plain.xlsx')
  record('红线 · 全默认文档不出对齐行', !plain.includes('[单元格对齐]'))
  record('红线 · 全默认文档不出边框行', !plain.includes('[单元格边框]'))

  /* ---------- 3) 真实规格表 ---------- */
  const ma = await preview('F:/soft/Ma31(M-Rex4)规格表-中文版.xlsx', 'ma31cn.xlsx')
  record('真实 XLSX · Ma31 中文版出对齐行', /^\[单元格对齐\].*垂直居中 3658格/m.test(ma),
    (ma.match(/^\[单元格对齐\].*$/m) || [''])[0])
  record('真实 XLSX · Ma31 中文版出边框行（含 9 种组合）', /^\[单元格边框\].*四周细线 46格.*共9项/m.test(ma),
    (ma.match(/^\[单元格边框\].*$/m) || [''])[0])
  const ms = await preview('F:/soft/手表/Ma31(M-Rex4)Specs.xlsx', 'ma31en.xlsx')
  record('真实 XLSX · Ma31 英文版边框四周细线 250格', ms.includes('[单元格边框] 四周细线 250格'),
    (ms.match(/^\[单元格边框\].*$/m) || [''])[0])
  const t8 = await preview('F:/soft/手表/T8PRO 中文规格书.xlsx', 't8pro.xlsx')
  record('真实 XLSX · T8PRO 对齐垂直居中 111格', t8.includes('垂直居中 111格'))
  record('真实 XLSX · T8PRO 斜线(左上→右下) 2格', t8.includes('斜线(左上→右下) 2格'))

  /* ---------- 4) DOCX 夹具：段落边框 ---------- */
  const pb = await preview(`${V}/phase59/p59-pbdr.docx`, 'pbdr.docx')
  record('DOCX 夹具 · 四边同款压成一个词', pb.includes('[段落格式: 四边框实线(0.5pt)]'), pb.split('\n').find((l) => l.includes('四边同款')) || '')
  record('DOCX 夹具 · 上下不同逐边报', pb.includes('上框双线(1pt·红)') && pb.includes('下框虚线(0.5pt)'))
  record('DOCX 夹具 · nil/none 不出框项', !pb.includes('全无边框 [段落格式: 框'))
  record('DOCX 夹具 · 无边框段不带框标记', !/无边框段[^\n]*框/.test(pb))

  /* ---------- 5) 负例 ---------- */
  const para = await preview(`${V}/phase56/para.docx`, 'para.docx')
  record('负例 · para.docx 无 pBdr 框线标记', !/框(实线|双线|虚线|点线)\(/.test(para))

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})
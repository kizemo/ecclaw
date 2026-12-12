// phase58 端到端：DOCX 图片裁剪 + 显式分页符 + XLSX 图形锚定位置
// 用法: node phase58-e2e.cjs [hostServerPath] [bridgeFile]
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
  const name = 'ecclaw-phase58-' + tag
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
    clientInfo: { name: 'ecclaw-phase58-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) DOCX 图片裁剪（真实 Word 档） ---------- */
  const t1 = await preview('F:/soft/13TV/工具/小米电视精简包/1.教程.docx', 'tutorial.docx')
  record('真实 DOCX · 14 条裁剪标记', count(t1, /· 裁剪: /g) === 14, `裁剪=${count(t1, /· 裁剪: /g)}`)
  record('真实 DOCX · 裁剪百分比格式（千分比→%）', /· 裁剪: 左6\.8% 上16\.7% 右30\.6% 下4\.9%/.test(t1),
    (t1.match(/· 裁剪: [^\n]{0,60}/) || [''])[0])
  record('真实 DOCX · 不出 0% 边', !t1.includes('下0%') && !t1.includes('右0%'))

  /* ---------- 2) DOCX 显式分页符 ---------- */
  record('真实 DOCX · 1.教程 3 处分页', count(t1, /\[分页\]/g) === 3, `分页=${count(t1, /\[分页\]/g)}`)
  const v04 = await preview(`${V}/phase57/synthetic-v04-qa-report.docx`, 'v04.docx')
  record('合成 DOCX · 合成质检档 3 处分页', count(v04, /\[分页\]/g) === 3, `分页=${count(v04, /\[分页\]/g)}`)

  /* ---------- 3) DOCX 夹具：裁剪边界 + 分页 ---------- */
  const crop = await preview(`${V}/phase58/crop.docx`, 'crop.docx')
  record('DOCX 夹具 · 四边裁剪百分比', crop.includes('· 裁剪: 左5.4% 上16.6% 右3% 下4.9%'))
  record('DOCX 夹具 · 四边全 0 不出裁剪', !/裁剪全零图[^\n]*裁剪/.test(crop))
  record('DOCX 夹具 · 微值边不进位成 0%', crop.includes('· 裁剪: 左0.5%') && !crop.includes('下0%'))
  record('DOCX 夹具 · 显式分页符出 [分页]', crop.includes('第一段[分页]第二段'))
  record('DOCX 夹具 · 普通换行不出 [分页]', count(crop, /\[分页\]/g) === 1)

  /* ---------- 4) 负例：srcRect 空标签 → 不出裁剪 ---------- */
  const easy = await preview('F:/soft/09hardware/易网络系列EG105GW产品EG_3.0 B11P35/易网络产品升级教程.docx', 'easy.docx')
  record('负例 · 易网络教程无裁剪标记', !easy.includes('· 裁剪: '))
  record('负例 · 易网络教程无分页标记', !easy.includes('[分页]'))

  /* ---------- 5) XLSX 图形锚定位置 ---------- */
  const t8 = await preview('F:/soft/手表/T8PRO 中文规格书.xlsx', 't8pro.xlsx')
  record('真实 XLSX · T8PRO 3 张图带位置', count(t8, /· 位置: /g) === 3, `位置=${count(t8, /· 位置: /g)}`)
  record('真实 XLSX · 位置格式 C1:D3', t8.includes('· 位置: C1:D3'))
  const cn = await preview('F:/soft/Ma31(M-Rex4)规格表-中文版.xlsx', 'ma31cn.xlsx')
  record('真实 XLSX · Ma31 中文版 6 张图带位置（非自闭合 rels 修复）', count(cn, /· 位置: /g) === 6,
    `位置=${count(cn, /· 位置: /g)}`)
  const chart = await preview(`${V}/phase4w/chart.xlsx`, 'chart.xlsx')
  record('XLSX 夹具 · oneCellAnchor 图表位置 D2', /\[图表:[^\n]*· 位置: D2/.test(chart),
    (chart.match(/\[图表:[^\n]{0,60}/) || [''])[0])
  const ext = await preview(`${V}/phase50/extdata.xlsx`, 'extdata.xlsx')
  record('XLSX 夹具 · twoCellAnchor 图表位置 G2:M17', /\[图表:[^\n]*· 位置: G2:M17/.test(ext))

  /* ---------- 6) 红线：既有夹具不误出 ---------- */
  const para = await preview(`${V}/phase56/para.docx`, 'para.docx')
  record('红线 · para.docx 不出裁剪/分页/位置', !para.includes('裁剪') && !para.includes('[分页]') && !para.includes('· 位置: '))

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => { console.error(e); child.kill(); process.exit(1) })

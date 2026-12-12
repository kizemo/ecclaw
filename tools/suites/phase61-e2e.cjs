// phase61 端到端：DOCX run 级「字号 + 字体名」→ 行内标记 [字号12pt] / [字体:宋体]
// 用法: node phase61-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const { unzipSync, zipSync, strToU8 } = require(path.join(path.join(__dirname, '..', '..'), 'node_modules', 'fflate'))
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
  const name = 'ecclaw-phase61-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}
const count = (s, re) => (s.match(re) || []).length

/* ---------------- 合成夹具（run 级字号/字体切换） ---------------- */
const CONTAINER = `${V}/phase58/crop.docx`
const SZ = (v) => `<w:rPr><w:sz w:val="${v}"/></w:rPr>`
const RF = (n) => `<w:rPr><w:rFonts w:ascii="${n}" w:eastAsia="${n}" w:hAnsi="${n}"/></w:rPr>`
const R = (t, props) => `<w:r>${props || ''}<w:t xml:space="preserve">${t}</w:t></w:r>`
const P = (runs) => `<w:p>${runs}</w:p>`

// 基准：10pt（20）×3、微软雅黑×3 —— 众数即基准
const SZ_DOC =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>` +
  P(R('基准', SZ(20)) + R('同档', SZ(20)) + R('标题', SZ(28)) + R('同档2', SZ(28)) + R('回到', SZ(20))) +
  P(R('微调', SZ(22)) + R('小标', SZ(24))) +
  P(R('甲', RF('微软雅黑')) + R('乙', RF('宋体')) + R('丙', RF('微软雅黑'))) +
  P(R('   ', RF('宋体')) + R('丁', RF('微软雅黑'))) +
  `</w:body></w:document>`

const PLAIN_DOC =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>` +
  P(R('普通段落没有任何格式')) +
  `</w:body></w:document>`

function makeDocx(xml, out) {
  const entries = unzipSync(new Uint8Array(fs.readFileSync(CONTAINER)))
  entries['word/document.xml'] = strToU8(xml)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, Buffer.from(zipSync(entries)))
  return out
}
const FIX_DIR = path.join(require('../lib/suite-paths.cjs').TMP, 'phase61')
fs.mkdirSync(FIX_DIR, { recursive: true })
const szFix = makeDocx(SZ_DOC, `${FIX_DIR}/p61-szfont.docx`)
const plainFix = makeDocx(PLAIN_DOC, `${FIX_DIR}/p61-plain.docx`)

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase61-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) DOCX 合成夹具：字号 / 字体 ---------- */
  const syn = await preview(szFix, 'szfont.docx')
  record('夹具 · 字号切换处出 [字号14pt]', syn.includes('标题同档2 [字号14pt]'))
  record('夹具 · 同档只报 1 次', count(syn, /字号14pt/g) === 1, `实际 ${count(syn, /字号14pt/g)}`)
  record('夹具 · 回到基准不报', !/回到 \[/.test(syn))
  record('夹具 · 1pt 之差（11pt）不报', !/微调 \[字号/.test(syn))
  record('夹具 · 2pt 之差（12pt）出 [字号12pt]', syn.includes('小标 [字号12pt]'))
  record('夹具 · 字体切换出 [字体:宋体]', syn.includes('乙 [字体:宋体]'))
  record('夹具 · 字体标记只 1 条', count(syn, /字体:/g) === 1, `实际 ${count(syn, /字体:/g)}`)
  record('夹具 · 空白 run 的另一种字体不报', !/丁 \[/.test(syn))
  record('夹具 · 字号标记总数 = 2', count(syn, /字号[\d.]+pt/g) === 2, `实际 ${count(syn, /字号[\d.]+pt/g)}`)

  /* ---------- 2) 负例：无字号/字体的文档 ---------- */
  const plain = await preview(plainFix, 'plain.docx')
  record('负例 · 无字号文档不出字号标记', count(plain, /字号[\d.]+pt/g) === 0, plain.slice(0, 60))
  record('负例 · 无字体文档不出字体标记', count(plain, /字体:[^\]]+/g) === 0, plain.slice(0, 60))

  /* ---------- 3) 合成档 + 在盘真实档（只读） ---------- */
  const v4 = await preview(`${V}/phase57/synthetic-v04-qa-report.docx`, 'v04.docx')
  const n4 = count(v4, /字号[\d.]+pt/g)
  record('合成 DOCX · 合成质检档 字号标记数 = 57', n4 === 57, `实际 ${n4}`)
  record('合成 DOCX · 合成质检档 字体标记数 = 0', count(v4, /字体:[^\]]+/g) === 0, `实际 ${count(v4, /字体:[^\]]+/g)}`)
  record('合成 DOCX · 合成质检档 大标题标 18pt', /字号18pt/.test(v4))
  record('合成 DOCX · 合成质检档 章节标题标 14pt', /字号14pt/.test(v4))
  record('合成 DOCX · 合成质检档 正文 10pt 不标', !/字号10pt/.test(v4))
  record('合成 DOCX · 合成质检档 表格 9pt 不标', !/字号9pt/.test(v4))
  const v5 = await preview(`${V}/phase57/synthetic-v05-sales-diagnosis.docx`, 'v05.docx')
  record('合成 DOCX · 合成诊断档 字号标记数 = 15', count(v5, /字号[\d.]+pt/g) === 15, `实际 ${count(v5, /字号[\d.]+pt/g)}`)
  record('合成 DOCX · 合成诊断档 字体标记数 = 0', count(v5, /字体:[^\]]+/g) === 0, `实际 ${count(v5, /字体:[^\]]+/g)}`)
  const yw = await preview(
    'F:/soft/09hardware/易网络系列EG105GW产品EG_3.0 B11P35/易网络产品升级教程.docx',
    'yiwanglu.docx'
  )
  record('真实 DOCX · 易网络 字号标记数 = 4', count(yw, /字号[\d.]+pt/g) === 4, `实际 ${count(yw, /字号[\d.]+pt/g)}`)
  record('真实 DOCX · 易网络 字体标记数 = 0', count(yw, /字体:[^\]]+/g) === 0, `实际 ${count(yw, /字体:[^\]]+/g)}`)

  /* ---------- 4) 旁路回归：第六十/五十九阶段特性仍在 ---------- */
  record('回归 · DOCX 底纹仍在（合成质检档 = 70）', count(v4, /底纹:/g) === 70, `实际 ${count(v4, /底纹:/g)}`)
  record('回归 · DOCX 评级「不合格」仍标红', /不合格 \[底纹:红\]/.test(v4))
  const ma = await preview('F:/soft/Ma31(M-Rex4)规格表-中文版.xlsx', 'ma31cn.xlsx')
  record('回归 · XLSX 仍出 [单元格对齐]', /^\[单元格对齐\]/m.test(ma), (ma.match(/^\[单元格对齐\].*$/m) || [''])[0])
  record('回归 · XLSX 仍出 [单元格边框]', /^\[单元格边框\]/m.test(ma), (ma.match(/^\[单元格边框\].*$/m) || [''])[0])
  const pb = await preview(`${V}/phase59/p59-pbdr.docx`, 'pbdr.docx')
  record('回归 · DOCX 段落边框仍出四边框实线', pb.includes('[段落格式: 四边框实线(0.5pt)]'))

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})

// phase60 端到端：DOCX 表格单元格底纹（w:tcPr/w:shd）→ 行内标记 [底纹:红]
// 用法: node phase60-e2e.cjs [hostServerPath] [bridgeFile]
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
  const name = 'ecclaw-phase60-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}
const count = (s, re) => (s.match(re) || []).length

/* ---------------- 合成夹具（cell 级底纹各种边界） ---------------- */
const CONTAINER = `${V}/phase58/crop.docx`
const P = (t) => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`
const TC = (inner, props) => `<w:tc>${props ? `<w:tcPr>${props}</w:tcPr>` : ''}${inner}</w:tc>`
const SHD = (fill) => `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>`
const NESTED = `<w:tc><w:tbl><w:tr>` + TC(P('内层蓝底'), SHD('2980B9')) + `</w:tr></w:tbl></w:tc>`

const SHADE_DOC =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>` +
  `<w:tbl><w:tr>` +
  TC(P('蓝底'), SHD('2980B9')) + TC(P('红底'), SHD('C0392B')) +
  TC(P('白底'), SHD('FFFFFF')) + TC(P('无属性')) +
  `</w:tr><w:tr>` +
  TC(P('auto底'), `<w:shd w:val="clear" w:color="auto" w:fill="auto"/>`) +
  TC(P('非六位'), `<w:shd w:val="clear" w:fill="red"/>`) +
  TC(P('空带底纹'), SHD('2980B9')) + TC(P('黄底'), SHD('F1C40F')) +
  `</w:tr><w:tr>` +
  TC(P('橙底'), SHD('E67E22')) + NESTED + TC(P('外层无底纹')) +
  `</w:tr><w:tr>` +
  TC('', SHD('CCCCCC')) +
  `</w:tr></w:tbl>` +
  `</w:body></w:document>`

const PLAIN_DOC =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>` +
  P('没有表格的段落') +
  `</w:body></w:document>`

function makeDocx(xml, out) {
  const entries = unzipSync(new Uint8Array(fs.readFileSync(CONTAINER)))
  entries['word/document.xml'] = strToU8(xml)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, Buffer.from(zipSync(entries)))
  return out
}
const FIX_DIR = path.join(require('../lib/suite-paths.cjs').TMP, 'phase60')
fs.mkdirSync(FIX_DIR, { recursive: true })
const shadeFix = makeDocx(SHADE_DOC, `${FIX_DIR}/p60-shade.docx`)
const plainFix = makeDocx(PLAIN_DOC, `${FIX_DIR}/p60-plain.docx`)

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase60-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) DOCX 合成夹具：单元格底纹 ---------- */
  const syn = await preview(shadeFix, 'shade.docx')
  record('夹具 · 蓝底格出 [底纹:蓝]', syn.includes('蓝底 [底纹:蓝]'))
  record('夹具 · 红底格出 [底纹:红]', syn.includes('红底 [底纹:红]'))
  record('夹具 · 黄底格出 [底纹:黄]', syn.includes('黄底 [底纹:黄]'))
  record('夹具 · 橙底格出 [底纹:橙]', syn.includes('橙底 [底纹:橙]'))
  record('夹具 · 白底格不出标记', /\| 白底 \|/.test(syn) && !/白底 \[底纹/.test(syn))
  record('夹具 · fill=auto 不出标记', /\| auto底 \|/.test(syn) && !/auto底 \[底纹/.test(syn))
  record('夹具 · 无 tcPr 格不出标记', /\| 无属性 \|/.test(syn))
  record('夹具 · 非六位色回退原值', syn.includes('非六位 [底纹:red]'))
  record('夹具 · 空内容格只出标记（无其他文字）', syn.split('\n').some((l) => /^\|\s*\[底纹:浅灰\]\s*\|/.test(l.trim())))
  record('夹具 · 嵌套表内层格带标记', syn.includes('内层蓝底 [底纹:蓝]'))
  record('夹具 · 外层格不因内层而带标记', /\| 外层无底纹 \|/.test(syn))
  record('夹具 · 底纹标记总数 = 8', count(syn, /底纹:/g) === 8, `实际 ${count(syn, /底纹:/g)}`)

  /* ---------- 2) 负例：无表格文档 ---------- */
  const plain = await preview(plainFix, 'plain.docx')
  record('负例 · 无表格文档不出任何底纹标记', !plain.includes('底纹:'), plain.slice(0, 60))

  /* ---------- 3) 合成档（只读） ---------- */
  const v4 = await preview(`${V}/phase57/synthetic-v04-qa-report.docx`, 'v04.docx')
  const n4 = count(v4, /底纹:/g)
  record('合成 DOCX · 合成质检档 底纹标记数 = 70', n4 === 70, `实际 ${n4}`)
  record('合成 DOCX · 合成质检档 表头蓝底出现 [底纹:蓝]', v4.includes('[底纹:蓝]'))
  record('合成 DOCX · 合成质检档 评级「良好」标黄', /良好 \[底纹:黄\]/.test(v4))
  record('合成 DOCX · 合成质检档 评级「不合格」标红', /不合格 \[底纹:红\]/.test(v4))
  record('合成 DOCX · 合成质检档 评级「待改进」标橙', /待改进 \[底纹:橙\]/.test(v4))
  const v5 = await preview(`${V}/phase57/synthetic-v05-sales-diagnosis.docx`, 'v05.docx')
  const n5 = count(v5, /底纹:/g)
  record('合成 DOCX · 合成诊断档 底纹标记数 = 7', n5 === 7, `实际 ${n5}`)
  record('合成 DOCX · 合成诊断档 含红/橙/黄评级色块', /底纹:(红|橙|黄)/.test(v5))

  /* ---------- 4) 旁路回归：第五十九阶段特性仍在 ---------- */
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

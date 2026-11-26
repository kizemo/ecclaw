// phase67 端到端：DOCX 表格单元格层（w:vAlign 垂直对齐 + w:tcBorders 单元格边框）→ [单元格对齐]/[单元格边框]
// 用法: node phase67-e2e.cjs
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const { zipSync, strToU8 } = require(path.join(path.join(__dirname, '..', '..'), 'node_modules', 'fflate'))
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')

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

const callRaw = async (name, args) => {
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
async function previewFull(src, tag, extraArgs) {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase67-' + tag), fs.readFileSync(src))
  return callRaw('ecclaw_document_preview', { name: 'ecclaw-phase67-' + tag, ...(extraArgs || {}) })
}

/* 合成 DOCX：单元格垂直对齐 + 单元格边框 */
const WNS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
const P = (t) => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`
const TC = (text, props) => `<w:tc>${props ? `<w:tcPr>${props}</w:tcPr>` : ''}${P(text)}</w:tc>`
const B4 = (v, sz) =>
  '<w:tcBorders>' +
  ['top', 'left', 'bottom', 'right'].map((s) => `<w:${s} w:val="${v}" w:sz="${sz}" w:space="0" w:color="auto"/>`).join('') +
  '</w:tcBorders>'
const docXml =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${WNS}><w:body><w:tbl><w:tr>` +
  TC('居中格', '<w:vAlign w:val="center"/>') +
  TC('顶对齐格', '<w:vAlign w:val="top"/>') +
  `</w:tr><w:tr>` +
  TC('四边框格', B4('single', 4)) +
  TC('无属性格') +
  `</w:tr></w:tbl></w:body></w:document>`
const docTypes =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
  `<Default Extension="xml" ContentType="application/xml"/>` +
  `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
  `</Types>`
const docRels =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
  `</Relationships>`
const SYNTH = path.join(require('../lib/suite-paths.cjs').TMP, 'phase67', 'p67-e2e.docx')
fs.mkdirSync(path.dirname(SYNTH), { recursive: true })
fs.writeFileSync(
  SYNTH,
  Buffer.from(
    zipSync({
      '[Content_Types].xml': strToU8(docTypes),
      '_rels/.rels': strToU8(docRels),
      'word/document.xml': strToU8(docXml)
    })
  )
)

const REAL_V = 'F:/soft/01design/ckeditor5-48.4.0/packages/ckeditor5-paste-from-office/docs/assets/CKEditor5.PFO.Sample.Recognition_of_Achievement.docx'
const REAL_NIL = 'F:/soft/00selfmade/cpp-handbook/knowlege/11-real-time-cpp/examples/chapter10_08a/src/mcal/avr/memboard.docx'

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase67-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) 合成档：单元格垂直对齐 + 单元格边框 ---------- */
  const syn = await previewFull(SYNTH, 'synth.docx')
  const s = syn.text || ''
  record('合成 · 出 [单元格对齐] 行', /\[单元格对齐\]/.test(s), s.slice(0, 200))
  record('合成 · 垂直居中 1 格', /\[单元格对齐\][^\n]*垂直居中 1格/.test(s), s.slice(0, 200))
  record('合成 · 默认 top 不报（无「垂直顶」）', !/垂直顶/.test(s), s.slice(0, 200))
  record('合成 · 出 [单元格边框] 行', /\[单元格边框\]/.test(s), s.slice(0, 200))
  record('合成 · 四边框实线(0.5pt) 1 格', /\[单元格边框\][^\n]*四边框实线\(0\.5pt\) 1格/.test(s), s.slice(0, 200))
  record('合成 · 汇总行在表格之前', s.indexOf('[单元格对齐]') < s.indexOf('| 居中格 |'), s.slice(0, 200))
  record('合成 · 表格正文完整', s.includes('| 居中格 | 顶对齐格 |') && s.includes('| 四边框格 | 无属性格 |'), s.slice(0, 300))

  /* ---------- 2) 真实档：vAlign 12 格 ---------- */
  const real = await previewFull(REAL_V, 'ckeditor.docx')
  const t = real.text || ''
  record('真实档 · 出 [单元格对齐] 垂直居中 12 格', /\[单元格对齐\][^\n]*垂直居中 12格/.test(t), (t.match(/\[单元格对齐\][^\n]*/g) || []).join(' | '))
  record('真实档 · 无 [单元格边框] 行（真实档边框全是 nil）', !/\[单元格边框\]/.test(t), (t.match(/\[单元格边框\][^\n]*/g) || []).join(' | '))
  record('真实档 · 正文没丢字', t.includes('Recognition of Achievement') || t.length > 1000, `长度 ${t.length}`)

  /* ---------- 3) 负例：全 nil 边框档不报边框 ---------- */
  const nilDoc = await previewFull(REAL_NIL, 'memboard.docx')
  record('负例 · memboard.docx 无 [单元格边框] 行', !/\[单元格边框\]/.test(nilDoc.text || ''), (nilDoc.text || '').slice(0, 200))

  /* ---------- 4) 回归：既有 PPTX 夹具输出不变 ---------- */
  const OLD = [
    ['struct4k.pptx', 284],
    ['deck.pptx', 53],
    ['comment4n.pptx', 34],
    ['link4n.pptx', 46],
    ['pic4n.pptx', 47]
  ]
  for (const [f, len] of OLD) {
    const p = path.join(require('../lib/suite-paths.cjs').TMP, f)
    if (!fs.existsSync(p)) { record('夹具存在 ' + f, false, p); continue }
    const o = await previewFull(p, f)
    record(`回归 · ${f} 输出不变（${len} 字符）`, (o.text || '').length === len, `实际 ${(o.text || '').length}`)
  }

  /* ---------- 5) 回归：DOCX / XLSX 线不受影响 ---------- */
  const v4 = await previewFull('F:/soft/v0.4-话术质检报告-2026-07-06.docx', 'v04.docx')
  record('回归 · DOCX 字号标记仍 57 条', (v4.text.match(/字号[\d.]+pt/g) || []).length === 57, `字号 ${(v4.text.match(/字号[\d.]+pt/g) || []).length}`)
  record('回归 · v0.4 档无单元格对齐行（该档无 vAlign）', !/\[单元格对齐\]/.test(v4.text || ''), (v4.text || '').slice(0, 200))
  const v4c = await previewFull('F:/soft/v0.4-话术质检报告-2026-07-06.docx', 'v04c.docx', { maxChars: 3000 })
  record('回归 · DOCX 截断提示仍在', v4c.truncated === true && /\[注意：文档过长，已截断/.test(v4c.text || ''))
  const lht = await previewFull('F:/soft/00selfmade/skill-ecommercial/.work/红绿灯报表.xlsx', 'honglv.xlsx')
  record('回归 · XLSX 截断提示仍在', lht.truncated === true && /\[注意：文档过长，已截断/.test(lht.text || ''))

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})

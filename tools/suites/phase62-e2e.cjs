// phase62 端到端：XLSX 命名空间前缀归一（`x:` 前缀的工作簿整本抽不出内容 → 修好）
// 用法: node phase62-e2e.cjs [hostServerPath] [bridgeFile]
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
  const name = 'ecclaw-phase62-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}
const count = (s, re) => (s.match(re) || []).length

/* ---------------- 合成夹具：x: 前缀工作簿 ---------------- */
const CONTAINER = `${V}/dates.xlsx`
const MAIN_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const REL_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'

function makeXlsx(prefix, out) {
  const p = prefix ? `${prefix}:` : ''
  const nsDecl = prefix ? `xmlns:${prefix}="${MAIN_NS}"` : `xmlns="${MAIN_NS}"`
  const workbook =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<${p}workbook ${nsDecl} xmlns:r="${REL_NS}"><${p}sheets>` +
    `<${p}sheet name="前缀表" sheetId="1" r:id="rId1"/>` +
    `</${p}sheets></${p}workbook>`
  const sheet =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<${p}worksheet ${nsDecl}><${p}sheetData>` +
    `<${p}row r="1"><${p}c r="A1" t="s"><${p}v>0</${p}v></${p}c>` +
    `<${p}c r="B1" t="s"><${p}v>1</${p}v></${p}c></${p}row>` +
    `<${p}row r="2"><${p}c r="A2" t="inlineStr"><${p}is><${p}t>直接值</${p}t></${p}is></${p}c></${p}row>` +
    `</${p}sheetData></${p}worksheet>`
  const sst =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<${p}sst ${nsDecl} count="2" uniqueCount="2">` +
    `<${p}si><${p}t>共享串甲</${p}t></${p}si>` +
    `<${p}si><${p}t>共享串乙</${p}t></${p}si>` +
    `</${p}sst>`
  const entries = unzipSync(new Uint8Array(fs.readFileSync(CONTAINER)))
  entries['xl/workbook.xml'] = strToU8(workbook)
  entries['xl/worksheets/sheet1.xml'] = strToU8(sheet)
  entries['xl/sharedStrings.xml'] = strToU8(sst)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, Buffer.from(zipSync(entries)))
  return out
}
const FIX_DIR = path.join(require('../lib/suite-paths.cjs').TMP, 'phase62')
fs.mkdirSync(FIX_DIR, { recursive: true })
const preFix = makeXlsx('x', `${FIX_DIR}/p62-prefix.xlsx`)
const plainFix = makeXlsx(null, `${FIX_DIR}/p62-plain.xlsx`)
const TPL_DIR =
  'F:/soft/10ecommercial/运营之旅·天猫品牌经营决策BI_Windows一键安装包_v2.8.2/OPJ-Tmall-Brand-BI-Windows-x64-v2.8.2/payload/app/dist/templates'
const TPL1 = path.join(TPL_DIR, '01_生意参谋商品日报模板.xlsx')

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase62-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) 合成夹具：x: 前缀 ---------- */
  const pre = await preview(preFix, 'prefix.xlsx')
  record('夹具 · x: 前缀出表名', pre.includes('[工作表 前缀表]'), pre.slice(0, 100))
  record('夹具 · x: 前缀出共享串', pre.includes('共享串甲') && pre.includes('共享串乙'))
  record('夹具 · x: 前缀出内联串', pre.includes('直接值'))
  const plain = await preview(plainFix, 'plain.xlsx')
  record('夹具 · 默认命名空间不受影响', plain.includes('[工作表 前缀表]') && plain.includes('直接值'))
  record('夹具 · 两种命名空间输出一致', pre === plain, `pre=${pre.length} plain=${plain.length}`)

  /* ---------- 2) 真实档（只读）：带 x: 前缀的模板 ---------- */
  if (fs.existsSync(TPL1)) {
    const t1 = await preview(TPL1, 'tpl01.xlsx')
    record('真实 XLSX · 前缀模板抽出内容（>5000 字符）', t1.length > 5000, `长度=${t1.length}`)
    record('真实 XLSX · 前缀模板出工作表块', /\[工作表 /.test(t1))
    record('真实 XLSX · 前缀模板保留 [主题] 行', t1.includes('[主题]'))
    record('真实 XLSX · 前缀模板有表名「使用说明」', t1.includes('使用说明'))
  } else {
    record('真实 XLSX · 前缀模板存在', false, TPL1)
  }

  /* ---------- 3) 回归：无前缀档输出不变 ---------- */
  const ma = await preview('F:/soft/Ma31(M-Rex4)规格表-中文版.xlsx', 'ma31cn.xlsx')
  record('回归 · XLSX 仍出 [单元格对齐]', /^\[单元格对齐\]/m.test(ma), (ma.match(/^\[单元格对齐\].*$/m) || [''])[0])
  record('回归 · XLSX 仍出 [单元格边框]', /^\[单元格边框\]/m.test(ma), (ma.match(/^\[单元格边框\].*$/m) || [''])[0])
  const spec = await preview('F:/soft/手表/Ma31(M-Rex4)Specs.xlsx', 'ma31spec.xlsx')
  record('回归 · 无前缀 xlsx 长度不变（3349）', spec.length === 3349, `实际 ${spec.length}`)

  /* ---------- 4) 旁路回归：上一阶段（DOCX 字号/字体、底纹）仍在 ---------- */
  const v4 = await preview(`${V}/phase57/synthetic-v04-qa-report.docx`, 'v04.docx')
  record('回归 · DOCX 字号标记仍在（合成质检档 = 57）', count(v4, /字号[\d.]+pt/g) === 57, `实际 ${count(v4, /字号[\d.]+pt/g)}`)
  record('回归 · DOCX 底纹仍在（合成质检档 = 70）', count(v4, /底纹:/g) === 70, `实际 ${count(v4, /底纹:/g)}`)
  const v5 = await preview(`${V}/phase57/synthetic-v05-sales-diagnosis.docx`, 'v05.docx')
  record('回归 · DOCX 合成诊断档 字号标记 = 15', count(v5, /字号[\d.]+pt/g) === 15, `实际 ${count(v5, /字号[\d.]+pt/g)}`)

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})

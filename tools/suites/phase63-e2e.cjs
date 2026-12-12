// phase63 端到端：Office 全文截断 = 行边界切 + [注意：…已截断…] 提示（真 Electron + MCP stdio）
// 用法: node phase63-e2e.cjs
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const { zipSync, strToU8 } = require(path.join(path.join(__dirname, '..', '..'), 'node_modules', 'fflate'))
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const V = require('../lib/suite-paths.cjs').FIXTURES
const script = path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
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
  fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase63-' + tag), fs.readFileSync(src))
  return callRaw('ecclaw_document_preview', { name: 'ecclaw-phase63-' + tag, ...(extraArgs || {}) })
}

/* 合成大 XLSX（>200000 字符，整行结构可控） */
function makeXlsxBig(out) {
  const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
  let rows = ''
  for (let i = 1; i <= 1200; i++)
    rows += `<row r="${i}"><c r="A${i}" t="inlineStr"><is><t>R${i}-${'数据段'.repeat(60)}</t></is></c></row>`
  const wb = `<?xml version="1.0"?><workbook xmlns="${MAIN}"><sheets><sheet name="大表" sheetId="1" r:id="rId1" xmlns:r="${REL}"/></sheets></workbook>`
  const sh = `<?xml version="1.0"?><worksheet xmlns="${MAIN}"><sheetData>${rows}</sheetData></worksheet>`
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, Buffer.from(zipSync({ 'xl/workbook.xml': strToU8(wb), 'xl/worksheets/sheet1.xml': strToU8(sh) })))
  return out
}
const BIG = makeXlsxBig(path.join(require('../lib/suite-paths.cjs').TMP, 'phase63', 'p63-big.xlsx'))
const LHT = 'F:/soft/00selfmade/skill-ecommercial/.work/红绿灯报表.xlsx'
const MARKER_RE = /\[注意：文档过长，已截断——全文 (\d+) 字符\/(\d+) 行，此处仅输出前 (\d+) 字符\/(\d+) 行，其余 (\d+) 字符\/(\d+) 行未输出\]$/

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase63-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) 真实档撞截断：红绿灯报表.xlsx ---------- */
  const lh = await previewFull(LHT, 'honglv.xlsx')
  const m = MARKER_RE.exec(lh.text || '')
  record('真实档 · 信封 truncated=true', lh.truncated === true)
  record('真实档 · 文本尾部出现截断提示（此前静默裸切）', !!m, (lh.text || '').slice(-80))
  if (m) {
    record('真实档 · 提示报全文 480460 字符/916 行', m[1] === '480460' && m[2] === '916', `m=${m.slice(1, 3)}`)
    record('真实档 · 保留行边界整行（第 605 行）且丢 311 行', m[4] === '605' && m[6] === '311', `m=${m.slice(4, 7)}`)
    record('真实档 · 字符数对账（保留+丢失=全文）', +m[3] + +m[5] === +m[1] && +m[4] + +m[6] === +m[2])
    record('真实档 · 不再停在半行公式上', !lh.text.endsWith('IF(O') && lh.text[m[3] - 1] !== undefined)
  }

  /* ---------- 2) 合成大 XLSX：同样带提示、行边界 ---------- */
  const big = await previewFull(BIG, 'big.xlsx')
  const mb = MARKER_RE.exec(big.text || '')
  record('合成 XLSX · truncated + 提示', big.truncated === true && !!mb)
  if (mb) record('合成 XLSX · 字符账目自洽', +mb[3] + +mb[5] === +mb[1] && +mb[4] + +mb[6] === +mb[2], `m=${mb.slice(1)}`)

  /* ---------- 3) 自定义小 maxChars 同样受提示保护 ---------- */
  const v4 = await previewFull(`${V}/phase57/synthetic-v04-qa-report.docx`, 'v04.docx', { maxChars: 3000 })
  const mv = MARKER_RE.exec(v4.text || '')
  record('DOCX · maxChars=3000 → 截断+提示', v4.truncated === true && !!mv, (v4.text || '').slice(-60))
  if (mv) record('DOCX · 提示报保留 ≤3000 字符且账目自洽', +mv[3] <= 3000 && +mv[1] > 3000 && +mv[3] + +mv[5] === +mv[1] && +mv[4] + +mv[6] === +mv[2], `m=${mv.slice(1)}`)

  /* ---------- 4) 未撞上限：输出无提示、行为不变（回归） ---------- */
  const spec = await previewFull('F:/soft/手表/Ma31(M-Rex4)Specs.xlsx', 'ma31spec.xlsx')
  record('回归 · 小 XLSX 无提示不截断（长度 3349 不变）', spec.truncated === false && spec.text.length === 3349 && !/\[注意/.test(spec.text), `len=${spec.text.length}`)
  const v5 = await previewFull(`${V}/phase57/synthetic-v05-sales-diagnosis.docx`, 'v05.docx')
  record('回归 · 合成 DOCX 不截断（6339 字符）', v5.truncated === false && v5.text.length === 6339 && !/\[注意/.test(v5.text), `len=${v5.text.length}`)
  const v4full = await previewFull(`${V}/phase57/synthetic-v04-qa-report.docx`, 'v04full.docx')
  record('回归 · 合成质检档 全文不截断 · 字号标记 57 仍在', v4full.truncated === false && (v4full.text.match(/字号[\d.]+pt/g) || []).length === 57)
  const list = await callRaw('ecclaw_document_preview', {})
  record('回归 · 清单模式不受影响（无 path/name 返回数组清单）', Array.isArray(list) && list.some((d) => String(d.name).startsWith('ecclaw-phase63-')), `条数=${Array.isArray(list) ? list.length : typeof list}`)

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})

// phase73 端到端：PDF 正文单元定位标记 [第 N 页]（真 Electron + MCP stdio）
// 用法: node phase73-e2e.cjs
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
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
  fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase73-' + tag), fs.readFileSync(src))
  return callRaw('ecclaw_document_preview', { name: 'ecclaw-phase73-' + tag, ...(extraArgs || {}) })
}

/** 手写最小 N 页 PDF（无依赖；xref 偏移算准） */
function makePdf(n) {
  const objs = []
  const kids = []
  for (let i = 1; i <= n; i++) kids.push(`${2 * i + 2} 0 R`)
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objs[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${n} >>`
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  for (let i = 1; i <= n; i++) {
    const content = `BT /F1 12 Tf 20 100 Td (PHASE73 PAGE ${i}) Tj ET`
    objs[2 * i + 2] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /Font << /F1 3 0 R >> >> /Contents ${2 * i + 3} 0 R >>`
    objs[2 * i + 3] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`
  }
  let out = '%PDF-1.4\n'
  const offsets = []
  for (let i = 1; i < objs.length; i++) {
    if (!objs[i]) continue
    offsets[i] = out.length
    out += `${i} 0 obj\n${objs[i]}\nendobj\n`
  }
  const maxObj = objs.length - 1
  const xrefAt = out.length
  out += `xref\n0 ${maxObj + 1}\n0000000000 65535 f \n`
  for (let i = 1; i <= maxObj; i++) out += `${String(offsets[i] ?? 0).padStart(10, '0')} 00000 n \n`
  out += `trailer\n<< /Size ${maxObj + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`
  return Buffer.from(out, 'latin1')
}
fs.mkdirSync(path.join(require('../lib/suite-paths.cjs').TMP, 'phase73'), { recursive: true })
const P201 = path.join(require('../lib/suite-paths.cjs').TMP, 'phase73', 'p73-201页.pdf')
const P3 = path.join(require('../lib/suite-paths.cjs').TMP, 'phase73', 'p73-3页.pdf')
fs.writeFileSync(P201, makePdf(201))
fs.writeFileSync(P3, makePdf(3))

const NOTICE_RE = /\[注意：文档过长，已截断——全文 (\d+) 页，此处仅输出第 (\d+)-(\d+) 页(?:，其余 (\d+) 页未输出)?(?: · 原因：(.+))?\]$/
const marksOf = (t) => (t || '').match(/\[第 \d+ 页\]/g) || []

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase73-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) 合成 201 页 PDF：撞页数上限 + 页标记 ---------- */
  const a = await previewFull(P201, 'p201.pdf')
  const ma = NOTICE_RE.exec((a.text || '').trimEnd())
  const mka = marksOf(a.text)
  record('201 页夹具 · 正文有 200 个页标记', mka.length === 200, `n=${mka.length}`)
  record('201 页夹具 · 标记从第 1 页到第 200 页且顺序正确',
    mka[0] === '[第 1 页]' && mka[199] === '[第 200 页]' && mka.every((x, i) => x === `[第 ${i + 1} 页]`),
    `${mka[0]} … ${mka[199]}`)
  record('201 页夹具 · 标记在正文之前、紧跟本页文字', a.text.indexOf('[第 1 页]') < a.text.indexOf('PHASE73 PAGE 1'),
    a.text.slice(0, 80))
  record('201 页夹具 · 标记页号与信封 pages[].page 同口径', a.pages?.[0]?.page === 1 && a.pages?.[199]?.page === 200,
    `${a.pages?.[0]?.page} … ${a.pages?.[199]?.page}`)
  record('201 页夹具 · 逐页内容 pages[].text 不含标记（未被污染）', !/\[第 \d+ 页\]/.test(a.pages?.[0]?.text || ''),
    JSON.stringify((a.pages?.[0]?.text || '').slice(0, 40)))
  record('回归 · 截断提示行仍在最后一行', (a.text || '').trimEnd().split('\n').pop().startsWith('[注意：文档过长'), '')
  record('回归 · 提示仍报全文 201 页 / 第 1-200 页 / 其余 1 页未输出', !!ma && ma[1] === '201' && ma[3] === '200' && ma[4] === '1',
    `m=${ma ? ma.slice(1) : 'no-match'}`)

  /* ---------- 2) 指定页码范围：标记用物理页号 ---------- */
  const b = await previewFull(P201, 'p201-range.pdf', { startPage: 2, endPage: 4 })
  const mkb = marksOf(b.text)
  record('指定范围 · 标记是第 2/3/4 页（物理页序，不是相对序号）',
    mkb.length === 3 && mkb.join(',') === '[第 2 页],[第 3 页],[第 4 页]', mkb.join(','))
  record('回归 · 指定范围 · 抽到 3 页（2,3,4）', b.pages?.length === 3 && b.pages.map((p) => p.page).join(',') === '2,3,4',
    b.pages?.map((p) => p.page)?.join(','))

  /* ---------- 3) 小 PDF ---------- */
  const d = await previewFull(P3, 'p3.pdf')
  const mkd = marksOf(d.text)
  record('小 PDF · 3 个标记且顺序正确', mkd.length === 3 && mkd.join(',') === '[第 1 页],[第 2 页],[第 3 页]', mkd.join(','))
  record('回归 · 小 PDF 无截断提示', d.truncated === false && !/\[注意/.test(d.text || ''), `len=${(d.text || '').length}`)

  /* ---------- 4) 真实档：2098 页 PDF ---------- */
  const e = await previewFull('F:/soft/00selfmade/cpp-handbook/knowlege/05-modern-cpp-course/modern-cpp.pdf', 'modern-cpp.pdf')
  const mke = marksOf(e.text)
  record('真实档 · 200 个页标记', mke.length === 200, `n=${mke.length}`)
  record('真实档 · 末页标记是 [第 200 页]', mke[199] === '[第 200 页]', mke[199])
  const i47 = (e.text || '').indexOf('[第 47 页]')
  record('真实档 · 能按标记定位到第 47 页的正文', i47 > 0 && (e.text || '').slice(i47, i47 + 40).length > 8,
    JSON.stringify((e.text || '').slice(i47, i47 + 40)))
  const me = NOTICE_RE.exec((e.text || '').trimEnd())
  record('回归 · 真实档截断提示仍在最后一行', !!me, (e.text || '').slice(-100))

  /* ---------- 5) Office 分支不受影响（跨格式不串味） ---------- */
  const list = await callRaw('ecclaw_document_preview', {})
  record('回归 · 清单模式不受影响', Array.isArray(list) && list.some((x) => String(x.name).startsWith('ecclaw-phase73-')),
    `条数=${Array.isArray(list) ? list.length : typeof list}`)
  const docxNames = (Array.isArray(list) ? list : []).map((x) => String(x.name)).filter((nm) => /\.docx$/i.test(nm))
  let docxName = ''
  let docxText = ''
  for (const nm of docxNames) {
    const g = await callRaw('ecclaw_document_preview', { name: nm })
    if ((g.text || '').trim()) { docxName = nm; docxText = g.text || ''; break }
  }
  if (docxName) {
    record('Office 档 · 不含 [第 N 页]（跨格式不串味）', !/\[第 \d+ 页\]/.test(docxText), `${docxName}`)
    record('回归 · Office 档 · 不含 PDF 风格截断提示', !/此处仅输出第/.test(docxText), `${docxName}`)
  } else {
    record('Office 档 · 不含 [第 N 页]（跨格式不串味）', false, '文件库里找不到非空 docx')
  }

  /* ---------- 6) 同档两次调用结果一致（标记不是随机态） ---------- */
  const a2 = await previewFull(P201, 'p201-again.pdf')
  record('同档两次调用 · 正文逐字一致', a2.text === a.text, `len=${(a.text || '').length}/${(a2.text || '').length}`)

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})

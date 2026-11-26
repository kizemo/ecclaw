// phase72 端到端：PDF 截断提示行（真 Electron + MCP stdio）
// 用法: node phase72-e2e.cjs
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
  fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase72-' + tag), fs.readFileSync(src))
  return callRaw('ecclaw_document_preview', { name: 'ecclaw-phase72-' + tag, ...(extraArgs || {}) })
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
    const content = `BT /F1 12 Tf 20 100 Td (PHASE72 PAGE ${i}) Tj ET`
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
fs.mkdirSync(path.join(require('../lib/suite-paths.cjs').TMP, 'phase72'), { recursive: true })
const P201 = path.join(require('../lib/suite-paths.cjs').TMP, 'phase72', 'p72-201页.pdf')
const P3 = path.join(require('../lib/suite-paths.cjs').TMP, 'phase72', 'p72-3页.pdf')
fs.writeFileSync(P201, makePdf(201))
fs.writeFileSync(P3, makePdf(3))

const NOTICE_RE = /\[注意：文档过长，已截断——全文 (\d+) 页，此处仅输出第 (\d+)-(\d+) 页(?:，其余 (\d+) 页未输出)?(?: · 原因：(.+))?\]$/

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase72-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) 合成 201 页 PDF：撞页数上限 ---------- */
  const a = await previewFull(P201, 'p201.pdf')
  const ma = NOTICE_RE.exec((a.text || '').trimEnd())
  record('201 页夹具 · truncated=true', a.truncated === true, String(a.truncated))
  record('201 页夹具 · 正文末尾出现截断提示', !!ma, (a.text || '').slice(-90))
  if (ma) {
    record('201 页夹具 · 报全文 201 页 / 输出第 1-200 页 / 其余 1 页未输出', ma[1] === '201' && ma[2] === '1' && ma[3] === '200' && ma[4] === '1', `m=${ma.slice(1)}`)
    record('201 页夹具 · 原因=已达页数上限 200 页', (ma[5] || '').includes('已达页数上限 200 页'), `原因=${ma[5]}`)
  }
  record('201 页夹具 · 提示行就是最后一行', (a.text || '').trimEnd().split('\n').pop().startsWith('[注意：文档过长'), '')

  /* ---------- 2) 指定页码范围 ---------- */
  const b = await previewFull(P201, 'p201-range.pdf', { startPage: 2, endPage: 4 })
  const mb = NOTICE_RE.exec((b.text || '').trimEnd())
  record('指定范围 · 抽到第 2-4 页', b.pages?.length === 3 && b.pages.map((p) => p.page).join(',') === '2,3,4', b.pages?.map((p) => p.page).join(','))
  record('指定范围 · 提示报「其余 198 页未输出 · 原因：按指定页码范围抽取」', !!mb && mb[4] === '198' && (mb[5] || '').includes('按指定页码范围抽取'), `m=${mb ? mb.slice(1) : 'no-match'}`)

  /* ---------- 3) 字符上限 ---------- */
  const c = await previewFull(P3, 'p3-maxchars.pdf', { maxChars: 5 })
  const mc = NOTICE_RE.exec((c.text || '').trimEnd())
  record('小 PDF + maxChars=5 · 提示含字符上限原因', c.truncated === true && !!mc && (mc[5] || '').includes('已达字符上限 5 字符'), `m=${mc ? mc.slice(1) : 'no-match'}`)

  /* ---------- 4) 未截断红线 ---------- */
  const d = await previewFull(P3, 'p3.pdf')
  record('回归 · 小 PDF 无提示不截断', d.truncated === false && !/\[注意/.test(d.text || ''), `len=${(d.text || '').length}`)

  /* ---------- 5) 真实语料：2098 页的 PDF ---------- */
  const e = await previewFull('F:/soft/00selfmade/cpp-handbook/knowlege/05-modern-cpp-course/modern-cpp.pdf', 'modern-cpp.pdf')
  const me = NOTICE_RE.exec((e.text || '').trimEnd())
  record('真实档 · 2098 页 PDF 出现截断提示', e.truncated === true && !!me, (e.text || '').slice(-110))
  if (me) record('真实档 · 报全文 2098 页 / 第 1-200 页 / 其余 1898 页未输出', me[1] === '2098' && me[3] === '200' && me[4] === '1898', `m=${me.slice(1)}`)

  /* ---------- 6) 两因并存（字符上限 + 页数上限同时命中，selftest 未覆盖的分支） ---------- */
  const f = await previewFull(P201, 'p201-both.pdf', { maxChars: 50 })
  const mf = NOTICE_RE.exec((f.text || '').trimEnd())
  record(
    '两因并存 · 原因同时含「已达字符上限 50 字符」与「已达页数上限 200 页」',
    !!mf && (mf[5] || '').includes('已达字符上限 50 字符') && (mf[5] || '').includes('已达页数上限 200 页'),
    `m=${mf ? mf.slice(1) : 'no-match'}`
  )

  /* ---------- 7) 信封与正文口径一致 ---------- */
  record('201 页夹具 · 信封 pages 长度 = 200，与提示行「第 1-200 页」一致', a.pages?.length === 200, `n=${a.pages?.length}`)

  /* ---------- 8) Office 分支不受 PDF 提示行影响 ---------- */
  const list = await callRaw('ecclaw_document_preview', {})
  record('回归 · 清单模式不受影响', Array.isArray(list) && list.some((x) => String(x.name).startsWith('ecclaw-phase72-')), `条数=${Array.isArray(list) ? list.length : typeof list}`)
  const docxNames = (Array.isArray(list) ? list : []).map((x) => String(x.name)).filter((nm) => /\.docx$/i.test(nm))
  let docxName = ''
  let docxText = ''
  for (const nm of docxNames) {
    const g = await callRaw('ecclaw_document_preview', { name: nm })
    if ((g.text || '').trim()) { docxName = nm; docxText = g.text || ''; break }
  }
  if (docxName) {
    record('Office 档 · 不含 PDF 风格截断提示（跨格式不串味）', !/此处仅输出第/.test(docxText), `${docxName} · ${docxText.trimEnd().slice(-70)}`)
  } else {
    record('Office 档 · 不含 PDF 风格截断提示（跨格式不串味）', false, '文件库里找不到非空 docx')
  }

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})

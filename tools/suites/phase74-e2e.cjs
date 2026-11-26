// phase74 端到端：PDF 信封去重（真 Electron + MCP stdio）
// 用法: node phase74-e2e.cjs [host-server路径] [host-bridge.json路径]
// 默认走部署副本（注册时从仓库拷贝过去的那份）—— 忘了重新注册就会在这里现形
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const REPO_SERVER = path.join(path.join(__dirname, '..', '..'), 'resources', 'mcp', 'host-server.mjs')
const PLACEHOLDER = '(见 text 字段)'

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
    waiters.set(id, (m) => {
      clearTimeout(to)
      resolve(m)
    })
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
    } catch {
      /* 忽略非 JSON 行 */
    }
  }
}
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => {
  out += c
  pump()
})
child.stderr.setEncoding('utf8')
child.stderr.on('data', (c) => process.stderr.write(`[stderr] ${c}`))

const callRaw = async (name, args) => {
  const r = await send('tools/call', { name, arguments: args })
  try {
    return JSON.parse(r.result?.content?.[0]?.text ?? '{}')
  } catch {
    return {}
  }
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
  fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase74-' + tag), fs.readFileSync(src))
  return callRaw('ecclaw_document_preview', { name: 'ecclaw-phase74-' + tag, ...(extraArgs || {}) })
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
    const content = `BT /F1 12 Tf 20 100 Td (PHASE74 PAGE ${i}) Tj ET`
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
fs.mkdirSync(path.join(require('../lib/suite-paths.cjs').TMP, 'phase74'), { recursive: true })
const P201 = path.join(require('../lib/suite-paths.cjs').TMP, 'phase74', 'p74-201页.pdf')
const P3 = path.join(require('../lib/suite-paths.cjs').TMP, 'phase74', 'p74-3页.pdf')
fs.writeFileSync(P201, makePdf(201))
fs.writeFileSync(P3, makePdf(3))

const NOTICE_RE = /\[注意：文档过长，已截断——全文 (\d+) 页，此处仅输出第 (\d+)-(\d+) 页(?:，其余 (\d+) 页未输出)?(?: · 原因：(.+))?\]$/
const marksOf = (t) => (t || '').match(/\[第 \d+ 页\]/g) || []
const md5 = (f) => {
  try {
    return crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')
  } catch {
    return 'missing'
  }
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase74-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')
  record('工具说明写明 pages[] 只给页号、逐页正文在 text 字段',
    /pages\[\] 只给页号/.test(docTool?.description || '') && /text 字段/.test(docTool?.description || ''), '')

  record('部署副本 = 仓库最新（改完必须重新注册/重启才生效）',
    md5(script) === md5(REPO_SERVER), `部署=${md5(script).slice(0, 8)} 仓库=${md5(REPO_SERVER).slice(0, 8)}`)

  /* ---------- 1) 合成 3 页 PDF：逐页正文换成占位、正文一字不少 ---------- */
  const a = await previewFull(P3, 'p3.pdf')
  const ma = marksOf(a.text)
  record('小 PDF · pages[] 长度 = 3', a.pages?.length === 3, `n=${a.pages?.length}`)
  record('小 PDF · 逐页正文全部换成占位', (a.pages || []).every((p) => p.text === PLACEHOLDER),
    JSON.stringify((a.pages || [])[0]))
  record('小 PDF · 页号序列保留 1,2,3', (a.pages || []).map((p) => p.page).join(',') === '1,2,3',
    (a.pages || []).map((p) => p.page).join(','))
  record('小 PDF · 每页正文仍在 text 字段（无损）',
    ['PHASE74 PAGE 1', 'PHASE74 PAGE 2', 'PHASE74 PAGE 3'].every((s) => (a.text || '').includes(s)), '')
  record('小 PDF · 三个页标记都在且与页号同口径',
    ma.length === 3 && ma.join(',') === '[第 1 页],[第 2 页],[第 3 页]', ma.join(','))
  record('小 PDF · 截断提示不在（未截断）', !NOTICE_RE.test((a.text || '').trimEnd()), '')

  /* ---------- 2) 合成 201 页 PDF：撞上限 + 逐页占位 ---------- */
  const b = await previewFull(P201, 'p201.pdf')
  const mb = marksOf(b.text)
  record('201 页夹具 · pages[] 长度 = 200', b.pages?.length === 200, `n=${b.pages?.length}`)
  record('201 页夹具 · 逐页正文全部换成占位', (b.pages || []).every((p) => p.text === PLACEHOLDER), '')
  record('201 页夹具 · 200 个页标记', mb.length === 200, `n=${mb.length}`)
  record('201 页夹具 · 标记页号与 pages[] 页号逐个对齐',
    mb.every((mk, i) => mk === `[第 ${b.pages[i].page} 页]`), `${mb[0]} / ${mb[199]}`)
  record('201 页夹具 · 末页正文仍在 text 字段（无损）', (b.text || '').includes('PHASE74 PAGE 200'), '')
  const nb = NOTICE_RE.exec((b.text || '').trimEnd())
  record('回归 · 截断提示行仍在最后一行', !!nb, (b.text || '').slice(-90))
  record('回归 · 提示仍报全文 201 页 / 第 1-200 页 / 其余 1 页未输出',
    !!nb && nb[1] === '201' && nb[3] === '200' && nb[4] === '1', `m=${nb ? nb.slice(1) : 'no-match'}`)

  /* ---------- 3) 指定页码范围：页号保留 + 正文仍在 ---------- */
  const c = await previewFull(P201, 'p201-range.pdf', { startPage: 2, endPage: 4 })
  record('指定范围 · pages[] 长度 = 3 且页号 2,3,4',
    c.pages?.length === 3 && c.pages.map((p) => p.page).join(',') === '2,3,4', c.pages?.map((p) => p.page)?.join(','))
  record('指定范围 · 三页正文仍在 text 字段',
    ['PHASE74 PAGE 2', 'PHASE74 PAGE 3', 'PHASE74 PAGE 4'].every((s) => (c.text || '').includes(s)), '')
  record('指定范围 · 标记用物理页号', marksOf(c.text).join(',') === '[第 2 页],[第 3 页],[第 4 页]', marksOf(c.text).join(','))

  /* ---------- 4) 真实档：2098 页 PDF ---------- */
  const e = await previewFull('F:/soft/00selfmade/cpp-handbook/knowlege/05-modern-cpp-course/modern-cpp.pdf', 'modern-cpp.pdf')
  const me = marksOf(e.text)
  record('真实档 · 200 个页标记', me.length === 200, `n=${me.length}`)
  record('真实档 · pages[] 长度 = 200 且逐页换成占位',
    e.pages?.length === 200 && e.pages.every((p) => p.text === PLACEHOLDER), `n=${e.pages?.length}`)
  record('真实档 · 标记页号与 pages[] 页号逐个对齐',
    e.pages?.every((p, i) => me[i] === `[第 ${p.page} 页]`), `${me[0]} / ${me[199]}`)
  const i47 = (e.text || '').indexOf('[第 47 页]')
  record('真实档 · 能按标记定位到第 47 页的正文', i47 > 0 && (e.text || '').slice(i47, i47 + 40).length > 8,
    JSON.stringify((e.text || '').slice(i47, i47 + 40)))
  record('真实档 · 信封瘦身（正文仍在但逐页副本没了）',
    e.pages?.every((p) => p.text === PLACEHOLDER) && (e.text || '').length > 50000,
    `text=${(e.text || '').length}`)

  /* ---------- 5) 大档中文正文：HTTP 桥往返不许截断多字节字符 ---------- */
  const cjk = await previewFull('F:/soft/00selfmade/cpp-handbook/knowlege/12-iso-draft/papers/n4567.pdf', 'n4567.pdf')
  const cjkText = cjk.text || ''
  record('大档中文 · 正文长度 > 20 万', cjkText.length > 200000, `len=${cjkText.length}`)
  record('大档中文 · 没有 U+FFFD（分块截断的痕迹）', (cjkText.match(/�/g) || []).length === 0,
    `U+FFFD=${(cjkText.match(/�/g) || []).length}`)
  record('大档中文 · 「跳转: 内部链接]」整串没被劈开', cjkText.includes('跳转: 内部链接]') && !cjkText.includes('内部链��'), '')

  /* ---------- 6) Office 分支不受影响（跨格式不串味） ---------- */
  const list = await callRaw('ecclaw_document_preview', {})
  record('回归 · 清单模式不受影响', Array.isArray(list) && list.some((x) => String(x.name).startsWith('ecclaw-phase74-')),
    `条数=${Array.isArray(list) ? list.length : typeof list}`)
  const docxNames = (Array.isArray(list) ? list : []).map((x) => String(x.name)).filter((nm) => /\.docx$/i.test(nm))
  let docxName = ''
  let docxText = ''
  for (const nm of docxNames) {
    const g = await callRaw('ecclaw_document_preview', { name: nm })
    if ((g.text || '').trim()) {
      docxName = nm
      docxText = g.text || ''
      if (!g.pages || g.pages.length === 0) break
    }
  }
  if (docxName) {
    const g = await callRaw('ecclaw_document_preview', { name: docxName })
    record('Office 档 · pages[] 为空数组（跨格式不串味）', Array.isArray(g.pages) && g.pages.length === 0, `${docxName}`)
    record('回归 · Office 档 · 正文里没有占位串', !docxText.includes(PLACEHOLDER), `${docxName}`)
    record('回归 · Office 档 · 不含 PDF 风格截断提示', !/此处仅输出第/.test(docxText), `${docxName}`)
  } else {
    record('Office 档 · pages[] 为空数组（跨格式不串味）', false, '文件库里找不到非空 docx')
  }

  /* ---------- 6) 同档两次调用结果一致（不是随机态；文件名不同 → 只比内容） ---------- */
  const a2 = await previewFull(P3, 'p3-again.pdf')
  record('同档两次调用 · 正文逐字一致', a2.text === a.text, `len=${(a.text || '').length}/${(a2.text || '').length}`)
  record('同档两次调用 · pages[] 逐字一致', JSON.stringify(a2.pages) === JSON.stringify(a.pages), '')

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})

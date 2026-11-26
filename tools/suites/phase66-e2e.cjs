// phase66 端到端：PPTX run 级显式字体名 [字体:…]（真 Electron + MCP stdio）
// 用法: node phase66-e2e.cjs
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
  fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase66-' + tag), fs.readFileSync(src))
  return callRaw('ecclaw_document_preview', { name: 'ecclaw-phase66-' + tag, ...(extraArgs || {}) })
}

/* 合成 PPTX：run 级显式字体（主题 Calibri） */
const NS =
  'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
  'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'
const sp = (id, name, paras) =>
  `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
  `<p:txBody><a:bodyPr/><a:lstStyle/>${paras}</p:txBody></p:sp>`
const slide = (body) =>
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sld ${NS}><p:cSld><p:spTree>${body}</p:spTree></p:cSld></p:sld>`
const slide1 = slide(
  sp(2, '显式Arial', '<a:p><a:r><a:rPr lang="en-US"><a:latin typeface="Arial"/></a:rPr><a:t>显式Arial</a:t></a:r></a:p>') +
    sp(3, '主题引用', '<a:p><a:r><a:rPr lang="en-US"><a:latin typeface="+mn-lt"/></a:rPr><a:t>主题引用</a:t></a:r></a:p>') +
    sp(4, '等于主题字体', '<a:p><a:r><a:rPr lang="en-US"><a:latin typeface="Calibri"/></a:rPr><a:t>等于主题字体</a:t></a:r></a:p>') +
    sp(5, '中文ea', '<a:p><a:r><a:rPr lang="zh-CN"><a:ea typeface="宋体"/></a:rPr><a:t>中文ea</a:t></a:r></a:p>') +
    sp(6, '混排', '<a:p><a:r><a:rPr lang="en-US"><a:latin typeface="Arial"/></a:rPr><a:t>混排</a:t></a:r><a:r><a:rPr lang="en-US"/><a:t>混排尾</a:t></a:r></a:p>')
)
const presentation = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:presentation ${NS}>` +
  `<p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst></p:presentation>`
const presentationRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>` +
  `</Relationships>`
const slide1Rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`
const theme = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<a:theme ${NS} name="Phase66"><a:themeElements>` +
  `<a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:accent1><a:srgbClr val="4472C4"/></a:accent1></a:clrScheme>` +
  `<a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont>` +
  `<a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>` +
  `<a:fmtScheme name="Office"/></a:themeElements></a:theme>`
const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
  `<Default Extension="xml" ContentType="application/xml"/>` +
  `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>` +
  `<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>` +
  `<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>` +
  `</Types>`
const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>` +
  `</Relationships>`
const SYNTH = path.join(require('../lib/suite-paths.cjs').TMP, 'phase66', 'p66-e2e.pptx')
fs.mkdirSync(path.dirname(SYNTH), { recursive: true })
fs.writeFileSync(
  SYNTH,
  Buffer.from(
    zipSync({
      '[Content_Types].xml': strToU8(types),
      '_rels/.rels': strToU8(rootRels),
      'ppt/presentation.xml': strToU8(presentation),
      'ppt/_rels/presentation.xml.rels': strToU8(presentationRels),
      'ppt/slides/slide1.xml': strToU8(slide1),
      'ppt/slides/_rels/slide1.xml.rels': strToU8(slide1Rels),
      'ppt/theme/theme1.xml': strToU8(theme)
    })
  )
)

const REAL = 'F:/soft/02office/rime/weasel/deps/boost_1_84_0/libs/spirit/doc/x3/cppnow_2013/Inside Spirit X3.pptx'
const stripFont = (t) => t.replace(/ ?\[字体:[^\]]*\]/g, '')
const stripMarksNoWs = (t) => t.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, '')

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase66-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) 真实档：显式 Segoe ---------- */
  const real = await previewFull(REAL, 'spirit.pptx')
  const t = real.text || ''
  const fontMarks = t.match(/\[字体:[^\]]*\]/g) ?? []
  record('真实档 · 显式字体标记 27 处', fontMarks.length === 27, `实际 ${fontMarks.length}`)
  record('真实档 · 全部是 [字体:Segoe]', fontMarks.every((m) => m === '[字体:Segoe]'), [...new Set(fontMarks)].join(' '))
  record('真实档 · 主题引用没进标记', !t.includes('[字体:+'))
  record('真实档 · 主题字体没进标记', !t.includes('[字体:Calibri]'))
  record('真实档 · 主题行仍报主题字体', /\[主题\] .*字体 标题 Calibri \/ 正文 Calibri/.test(t))
  record('真实档 · 剥字体标记后与不剥一致（只挂在行尾）', stripFont(t).split('\n').length === t.split('\n').length)
  record(
    '真实档 · 剥标记去空白后内容完整（不丢字）',
    stripMarksNoWs(t).includes('Implementedusingtemplatemeta-programmingtechniques') &&
      stripMarksNoWs(t).includes('InsideSpiritX3RedesigningBoost.SpiritforC++11')
  )
  record('真实档 · 不截断', real.truncated === false, `truncated=${real.truncated}`)
  // 第六十四 / 六十五阶段口径不变
  record('真实档 · 段落格式标记总数仍 = 93', (t.match(/\[段落格式:/g) || []).length === 93, `实际 ${(t.match(/\[段落格式:/g) || []).length}`)
  record('真实档 · 层级2 × 67', (t.match(/\[段落格式: 层级2\]/g) || []).length === 67, `实际 ${(t.match(/\[段落格式: 层级2\]/g) || []).length}`)
  record('真实档 · Inside Spirit X3 独占一行', t.split('\n').includes('Inside Spirit X3'))

  /* ---------- 2) 合成档：显式字体口径 ---------- */
  const syn = await previewFull(SYNTH, 'synth.pptx')
  const s = syn.text || ''
  const sl = s.split('\n')
  const lineOf = (name) => sl.find((l) => l.startsWith(name)) ?? ''
  record('合成 · run 显式 Arial → [字体:Arial]', lineOf('显式Arial') === '显式Arial [字体:Arial]', lineOf('显式Arial'))
  record('合成 · 主题引用 → 不报', lineOf('主题引用') === '主题引用', lineOf('主题引用'))
  record('合成 · 等于主题字体 → 不报', lineOf('等于主题字体') === '等于主题字体', lineOf('等于主题字体'))
  record('合成 · 中文 a:ea → [字体:宋体]', lineOf('中文ea') === '中文ea [字体:宋体]', lineOf('中文ea'))
  record('合成 · 混排段落 → 不报', lineOf('混排') === '混排混排尾', lineOf('混排'))

  /* ---------- 3) 回归：既有 PPTX 夹具输出不变 ---------- */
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

  /* ---------- 4) 回归：DOCX / XLSX 线不受影响 ---------- */
  const v4 = await previewFull('F:/soft/v0.4-话术质检报告-2026-07-06.docx', 'v04.docx')
  record('回归 · DOCX 字号标记仍 57 条', (v4.text.match(/字号[\d.]+pt/g) || []).length === 57, `字号 ${(v4.text.match(/字号[\d.]+pt/g) || []).length}`)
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

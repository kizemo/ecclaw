// phase64 端到端：PPTX 段落结构格式（层级 / 对齐）→ `[段落格式: …]`（真 Electron + MCP stdio）
// 用法: node phase64-e2e.cjs
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const { zipSync, strToU8 } = require(path.join(path.join(__dirname, '..', '..'), 'node_modules', 'fflate'))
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
  fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase64-' + tag), fs.readFileSync(src))
  return callRaw('ecclaw_document_preview', { name: 'ecclaw-phase64-' + tag, ...(extraArgs || {}) })
}

/* 合成 PPTX：段落层级 + 对齐（表格 / 备注 / 母版里的段落都带 lvl，都不该报） */
const NS =
  'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
  'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'
const para = (text, pPr = '') =>
  `<a:p>${pPr}<a:r><a:rPr lang="zh-CN"/><a:t>${text}</a:t></a:r></a:p>`
const sp = (id, name, ph, paras) =>
  `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr/><p:nvPr>${ph}</p:nvPr></p:nvSpPr>` +
  `<p:txBody><a:bodyPr/><a:lstStyle/>${paras}</p:txBody></p:sp>`
const tc = (text, pPr = '') =>
  `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p>${pPr}<a:r><a:rPr lang="zh-CN"/><a:t>${text}</a:t></a:r></a:p></a:txBody></a:tc>`
const tr = (cells) => `<a:tr h="370840">${cells}</a:tr>`
const frame = (id, name, rows) =>
  `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="${name}"/>` +
  `<p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>` +
  `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table">` +
  `<a:tbl><a:tblPr/><a:tblGrid><a:gridCol w="2590800"/><a:gridCol w="2590800"/></a:tblGrid>${rows}</a:tbl>` +
  `</a:graphicData></a:graphic></p:graphicFrame>`
const slide = (body) =>
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sld ${NS}><p:cSld><p:spTree>${body}</p:spTree></p:cSld></p:sld>`

const slide1 = slide(
  sp(2, '标题 1', '<p:ph type="title"/>', para('e2e 标题')) +
    sp(
      3,
      '内容占位符 2',
      '<p:ph idx="1"/>',
      para('一级默认', '<a:pPr lvl="0"/>') +
        para('二级子项', '<a:pPr lvl="1"/>') +
        para('三级子项', '<a:pPr lvl="2"/>') +
        para('居中段', '<a:pPr algn="ctr"/>') +
        para('右对齐段', '<a:pPr algn="r"/>') +
        para('左对齐默认', '<a:pPr algn="l"/>')
    ) +
    frame(4, '表格 3', tr(tc('表头一') + tc('表头二')) + tr(tc('表格单元', '<a:pPr lvl="1"/>') + tc('普通')))
)
const slide2 = slide(sp(6, '普通文本框 1', '', para('第二页普通文字')))
const notes1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:notes ${NS}><p:cSld><p:spTree>` +
  sp(2, '备注占位符 1', '<p:ph type="body" idx="1"/>', para('备注里的二级项', '<a:pPr lvl="1"/>')) +
  `</p:spTree></p:cSld></p:notes>`
const master1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sldMaster ${NS}><p:cSld><p:spTree>` +
  sp(2, '母版标题', '<p:ph type="title"/>', para('母版层级项', '<a:pPr lvl="1"/>')) +
  `</p:spTree></p:cSld></p:sldMaster>`
const presentation = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:presentation ${NS}>` +
  `<p:sldIdLst><p:sldId id="256" r:id="rId1"/><p:sldId id="257" r:id="rId2"/></p:sldIdLst></p:presentation>`
const presentationRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>` +
  `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/>` +
  `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>` +
  `</Relationships>`
const slide1Rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide1.xml"/>` +
  `</Relationships>`
const slide2Rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`
const master1Rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>` +
  `</Relationships>`
const layout1 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sldLayout ${NS}><p:cSld name="标题版式"><p:spTree>` +
  sp(2, '版式标题', '<p:ph type="title"/>', para('版式层级项', '<a:pPr lvl="1"/>')) +
  `</p:spTree></p:cSld></p:sldLayout>`
const layout1Rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>` +
  `</Relationships>`
const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
  `<Default Extension="xml" ContentType="application/xml"/>` +
  `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>` +
  `<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>` +
  `<Override PartName="/ppt/slides/slide2.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>` +
  `<Override PartName="/ppt/notesSlides/notesSlide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>` +
  `<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>` +
  `<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>` +
  `</Types>`
const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>` +
  `</Relationships>`
const SYNTH = path.join(require('../lib/suite-paths.cjs').TMP, 'phase64', 'p64-e2e.pptx')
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
      'ppt/slides/slide2.xml': strToU8(slide2),
      'ppt/slides/_rels/slide2.xml.rels': strToU8(slide2Rels),
      'ppt/notesSlides/notesSlide1.xml': strToU8(notes1),
      'ppt/slideMasters/slideMaster1.xml': strToU8(master1),
      'ppt/slideMasters/_rels/slideMaster1.xml.rels': strToU8(master1Rels),
      'ppt/slideLayouts/slideLayout1.xml': strToU8(layout1),
      'ppt/slideLayouts/_rels/slideLayout1.xml.rels': strToU8(layout1Rels)
    })
  )
)

const REAL = 'F:/soft/02office/rime/weasel/deps/boost_1_84_0/libs/spirit/doc/x3/cppnow_2013/Inside Spirit X3.pptx'
const stripMarks = (t) => t.replace(/\[[^\]]*\]/g, '')
const stripMarksNoWs = (t) => stripMarks(t).replace(/\s+/g, '')

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase64-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) 真实档：层级 + 对齐标记 ---------- */
  const real = await previewFull(REAL, 'spirit.pptx')
  const t = real.text || ''
  const lvl2 = (t.match(/\[段落格式: 层级2\]/g) || []).length
  const ctr = (t.match(/\[段落格式: 居中\]/g) || []).length
  record('真实档 · 层级2 × 67', lvl2 === 67, `实际 ${lvl2}`)
  record('真实档 · 居中 × 26', ctr === 26, `实际 ${ctr}`)
  record('真实档 · 段落格式标记总数 = 93', (t.match(/\[段落格式:/g) || []).length === 93, `实际 ${(t.match(/\[段落格式:/g) || []).length}`)
  record('真实档 · 二级子项行确实带层级2', /Implemented using template meta-programming techniques \[段落格式: 层级2\]/.test(t))
  record('真实档 · 一级项不带层级标记', /A object oriented, recursive-descent parser and output generation library for C\+\+ \[占位符: 正文\]/.test(t))
  record('真实档 · 剥标记后仍是完整正文（不丢字）', stripMarks(t).includes('Implemented using template meta-programming techniques') && stripMarksNoWs(t).includes('Implementedusingtemplatemeta-programmingtechniques'))
  record('真实档 · 不截断', real.truncated === false, `truncated=${real.truncated}`)

  /* ---------- 2) 合成档：各种段落属性 ---------- */
  const syn = await previewFull(SYNTH, 'synth.pptx')
  const s = syn.text || ''
  const has = (t2) => s.includes(t2)
  record('合成 · lvl=1 → 层级2', has('二级子项 [段落格式: 层级2]'))
  record('合成 · lvl=2 → 层级3', has('三级子项 [段落格式: 层级3]'))
  record('合成 · lvl=0 不报', has('一级默认 [占位符: 对象]') && !has('一级默认 [段落格式'))
  record('合成 · algn=ctr → 居中', has('居中段 [段落格式: 居中]'))
  record('合成 · algn=r → 右对齐', has('右对齐段 [段落格式: 右对齐]'))
  record('合成 · algn=l 不报', has('左对齐默认') && !has('左对齐默认 [段落格式'))
  record('合成 · 表格单元格不报', has('| 表格单元 | 普通 |') && !has('表格单元 [段落格式'))
  record('合成 · 备注页不报', has('[备注] 备注里的二级项') && !has('备注里的二级项 [段落格式'))
  record('合成 · 母版不报', has('[母版] 母版层级项') && !has('母版层级项 [段落格式'))
  record('合成 · 版式不报', has('[版式: 标题版式] 版式层级项') && !has('版式层级项 [段落格式'))
  record('合成 · 第二页普通文字无标记', has('第二页普通文字') && !has('第二页普通文字 [段落格式'))
  record('合成 · 标记总数 = 4', (s.match(/\[段落格式:/g) || []).length === 4, `实际 ${(s.match(/\[段落格式:/g) || []).length}`)

  /* ---------- 3) 回归：既有 PPTX 夹具输出不变（无 pPr → 无标记、长度不变） ---------- */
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
    record(`回归 · ${f} 输出不变（${len} 字符、无段落格式标记）`, (o.text || '').length === len && !/\[段落格式/.test(o.text || ''), `实际 ${(o.text || '').length}`)
  }

  /* ---------- 4) 回归：DOCX / XLSX 线不受影响 ---------- */
  const v4 = await previewFull('F:/soft/v0.4-话术质检报告-2026-07-06.docx', 'v04.docx')
  record('回归 · DOCX 字号标记仍 57 条（DOCX 本就带段落格式标记，不受影响）', (v4.text.match(/字号[\d.]+pt/g) || []).length === 57, `字号 ${(v4.text.match(/字号[\d.]+pt/g) || []).length}`)
  const v4c = await previewFull('F:/soft/v0.4-话术质检报告-2026-07-06.docx', 'v04c.docx', { maxChars: 3000 })
  record('回归 · DOCX 截断提示仍在（第六十三阶段不回归）', v4c.truncated === true && /\[注意：文档过长，已截断/.test(v4c.text || ''))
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

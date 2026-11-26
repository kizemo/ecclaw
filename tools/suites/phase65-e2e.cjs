// phase65 端到端：PPTX 软换行 <a:br> 带子元素写法（换行被吞 → 文字粘连）修复（真 Electron + MCP stdio）
// 用法: node phase65-e2e.cjs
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
  fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase65-' + tag), fs.readFileSync(src))
  return callRaw('ecclaw_document_preview', { name: 'ecclaw-phase65-' + tag, ...(extraArgs || {}) })
}

/* 合成 PPTX：三种 <a:br> 写法 */
const NS =
  'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
  'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'
const run = (t) => `<a:r><a:rPr lang="en-US"/><a:t>${t}</a:t></a:r>`
const paraOf = (runs) => `<a:p>${runs.join('')}</a:p>`
const sp = (id, name, ph, paras) =>
  `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr/><p:nvPr>${ph}</p:nvPr></p:nvSpPr>` +
  `<p:txBody><a:bodyPr/><a:lstStyle/>${paras}</p:txBody></p:sp>`
const slide = (body) =>
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sld ${NS}><p:cSld><p:spTree>${body}</p:spTree></p:cSld></p:sld>`

const slide1 = slide(
  sp(
    2,
    '标题 1',
    '<p:ph type="title"/>',
    paraOf([run('自闭合前'), '<a:br/>', run('自闭合后')]) +
      paraOf([run('带子元素前'), '<a:br><a:rPr lang="en-US" sz="2000"/></a:br>', run('带子元素后')]) +
      paraOf([run('带属性前'), '<a:br lang="en-US"/>', run('带属性后')]) +
      paraOf([run('连续前'), '<a:br><a:rPr lang="en-US"/></a:br>', '<a:br><a:rPr lang="en-US"/></a:br>', run('连续后')])
  )
)
const presentation = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:presentation ${NS}>` +
  `<p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst></p:presentation>`
const presentationRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>` +
  `</Relationships>`
const slide1Rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`
const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
  `<Default Extension="xml" ContentType="application/xml"/>` +
  `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>` +
  `<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>` +
  `</Types>`
const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>` +
  `</Relationships>`
const SYNTH = path.join(require('../lib/suite-paths.cjs').TMP, 'phase65', 'p65-e2e.pptx')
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
      'ppt/slides/_rels/slide1.xml.rels': strToU8(slide1Rels)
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
    clientInfo: { name: 'ecclaw-phase65-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) 真实档：换行恢复 ---------- */
  const real = await previewFull(REAL, 'spirit.pptx')
  const t = real.text || ''
  const rl = t.split('\n')
  record('真实档 · 不再出现 Inside Spirit X3Redesigning 粘连', !t.includes('Inside Spirit X3Redesigning'))
  record('真实档 · Inside Spirit X3 独占一行', rl.includes('Inside Spirit X3'))
  record('真实档 · Redesigning Boost.Spirit for C++11 独立成行', rl.includes('Redesigning Boost.Spirit for C++11 [占位符: 标题]'))
  record(
    '真实档 · slide45 长段被换行拆成 4 行',
    rl.includes('(a >> b) := vector<T> → a := T, b := T') &&
      rl.includes('→ a := vector<T>, b := T') &&
      rl.includes('→ a := T, b := vector<T>') &&
      rl.includes('→ a := vector<T>, b := vector<T> [段落格式: 层级2]')
  )
  record(
    '真实档 · 剥标记去空白后内容完整（不丢字）',
    stripMarksNoWs(t).includes('Implementedusingtemplatemeta-programmingtechniques') &&
      stripMarksNoWs(t).includes('InsideSpiritX3RedesigningBoost.SpiritforC++11')
  )
  record('真实档 · 不截断', real.truncated === false, `truncated=${real.truncated}`)
  // 第六十四阶段口径不变
  record('真实档 · 段落格式标记总数仍 = 93', (t.match(/\[段落格式:/g) || []).length === 93, `实际 ${(t.match(/\[段落格式:/g) || []).length}`)
  record('真实档 · 层级2 × 67', (t.match(/\[段落格式: 层级2\]/g) || []).length === 67, `实际 ${(t.match(/\[段落格式: 层级2\]/g) || []).length}`)

  /* ---------- 2) 合成档：三种 a:br 写法 ---------- */
  const syn = await previewFull(SYNTH, 'synth.pptx')
  const s = syn.text || ''
  const sl = s.split('\n')
  const someLine = (p) => sl.some((l) => l.startsWith(p))
  record('合成 · 自闭合 a:br → 换行保留', someLine('自闭合前') && someLine('自闭合后'))
  record('合成 · 带子元素 a:br → 换行保留', someLine('带子元素前') && someLine('带子元素后'))
  record('合成 · 带属性自闭合 a:br → 换行保留', someLine('带属性前') && someLine('带属性后'))
  record('合成 · 连续两个 a:br → 中间空行', s.includes('连续前\n\n连续后'))
  record('合成 · 换行前后文字不再粘连', !s.includes('带子元素前带子元素后') && !s.includes('自闭合前自闭合后'))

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

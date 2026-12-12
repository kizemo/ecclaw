#!/usr/bin/env node
/**
 * 合成夹具 F2 · tools/fixtures/phase57/synthetic-v05-sales-diagnosis.docx（C43 环 2 · R-23）
 *
 * 用途：替代**已不可复现**的真实档 `F:/soft/v0.5-小新-销售话术诊断-2026-07-06.docx`
 *       （C42 环 1 全盘深度 3 搜索零副本 ⇒ 原始真实档已不可复现，套件被 ENV_MISS 豁免空跑）。
 *
 * ⚠️ 本文件产出的是**合成档**，不是真实业务文档。文件名 / 注释 / 自检三处都标明 synthetic，
 *    全文为合成文本，**不含任何真实客户、门店或业务资料**（真实店名一律不入仓）。
 *
 * 产出必须满足的产品口径（逐条取自 electron/main/document-preview.ts，环 2 实读确认）：
 *   1) 字号标记 = 15 处：1 个 18pt 标题 + 14 个 14pt 章节标题。
 *      基准字号 = 全文众数 10pt（正文 20 段 sz=20 压过 标题 1 + 章节 14 + 表格 8）；
 *      差 ≥2pt（半磅 ≥4）才报；表格 9pt（sz=18）与基准差 1pt ⇒ 不报。
 *   2) 底纹标记 = 7 处：底纹只挂在单元格 `w:tcPr/w:shd`（表 2 行 × 4 列 = 8 格，其中 7 格带底纹），
 *      run 级 `w:shd` 一处不写；白底（FFFFFF）与 auto 不算底纹。
 *   3) 字体标记 = 0 处：全文不写 `w:rFonts`（基准字体为空 ⇒ 永不报字体）。
 *   4) 表格首行 4 格 `w:tcW w:type="dxa" w:w="4320"` ⇒ `[表格列宽] 7.62cm · 7.62cm · 7.62cm · 7.62cm`。
 *   5) **全文渲染长度必须精确 = 6339 字符**（第六十三阶段断言绑定的是渲染后文本长度，
 *      不是字节数；等号语义不得放宽）—— 本文件用**产品同口径的渲染模型**反算补白段长度，
 *      生成后自检；环 3 用真机探针实测复核。
 *   6) 不写 `w:vAlign` ⇒ 无 `[单元格对齐]` 行；不写 `w:tcBorders` ⇒ 无 `[单元格边框]` 行。
 *   7) 含红 / 橙 / 黄评级色块（第六十阶段断言 `底纹:(红|橙|黄)`）。
 *
 * 自检：生成后按**产品同口径**重算一遍标记数（字号 / 底纹 / 字体）与渲染长度，
 *       任一不符即 exit 1（宁可不产出，也不产出「看起来对」的夹具）。
 *
 * 零新增依赖：只用 node 内置 + 仓内 node_modules/fflate。
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { zipSync, unzipSync, strToU8 } = require(path.join(
  __dirname, '..', '..', 'node_modules', 'fflate'
))

const OUT_DIR = path.join(__dirname, 'phase57')
const OUT = path.join(OUT_DIR, 'synthetic-v05-sales-diagnosis.docx')

/* ---------------- 结构常量（改动任一项都要同步自检期望值） ---------------- */
const HEADINGS = 14 // 14pt 章节标题数（+ 1 个 18pt 标题 = 15 处字号标记）
const BODY_PARAS = 20 // 10pt 正文段数（必须 > 表格 run 数，保证基准字号是 10pt）
const FILLER_UNIT = '合成销售话术诊断要点' // 补白单元（10 字，重复拼接不改变长度语义）
const EXPECT = { sizeMarks: 15, shadeMarks: 7, fontMarks: 0, textLen: 6339 }

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** 一个 run（rPr 可选） */
const run = (text, rPr = '') =>
  `<w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ''}<w:t>${esc(text)}</w:t></w:r>`

/** 一个段落（pPr 可选） */
const para = (runs, pPr = '') =>
  `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${runs}</w:p>`

/** 单元格（shd 底纹 / tcW 列宽均可选） */
const cell = (text, { shade = '', width = 0, sz = 18 } = {}) => {
  const tcPrParts = []
  if (width) tcPrParts.push(`<w:tcW w:w="${width}" w:type="dxa"/>`)
  if (shade) tcPrParts.push(`<w:shd w:val="clear" w:color="auto" w:fill="${shade}"/>`)
  const tcPr = tcPrParts.length ? `<w:tcPr>${tcPrParts.join('')}</w:tcPr>` : ''
  return `<w:tc>${tcPr}${para(run(text, `<w:sz w:val="${sz}"/>`))}</w:tc>`
}

const row = (cells) => `<w:tr>${cells.join('')}</w:tr>`

const table = (rows, widths) => {
  const grid = `<w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`
  return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/></w:tblPr>${grid}${rows.join('')}</w:tbl>`
}

/* ---------------- 正文内容（全部为合成文本） ---------------- */

const TITLE = '合成示例销售话术诊断报告'
const H_TITLE = '合成销售话术诊断说明'
const BODY_LEAD = '合成正文第%s段：用于标定文档预览线的正文基准字号与段落渲染口径，内容为合成文本，不含任何真实业务资料。'

/** 正文段落的 rPr / 文本：第 5 段红字、第 11 段灰字（白字不出现） */
function bodySpec(i) {
  if (i === 5) {
    return {
      rPr: '<w:color w:val="FF0000"/><w:sz w:val="20"/>',
      text: '合成警示：本次销售话术诊断结论为不合格，请按合成示例流程复核。',
      mark: '[红字]'
    }
  }
  if (i === 11) {
    return {
      rPr: '<w:color w:val="808080"/><w:sz w:val="20"/>',
      text: '合成备注：以上内容为合成样例，仅供预览口径标定使用。',
      mark: '[灰字]'
    }
  }
  return { rPr: '<w:sz w:val="20"/>', text: BODY_LEAD.replace('%s', String(i)), mark: '' }
}

/* ---------------- 表格内容（2 行 × 4 列 = 8 格，其中 7 格带底纹） ---------------- */

const TBL_ROW1 = [
  { text: '检查项', shade: '1F4E79' }, // 蓝
  { text: '评级', shade: 'FFFF00' }, // 黄
  { text: '说明', shade: '1F4E79' }, // 蓝
  { text: '备注', shade: '1F4E79' } // 蓝
]
const TBL_ROW2 = [
  { text: '合成项1', shade: '1F4E79' }, // 蓝
  { text: '不合格', shade: 'FF0000' }, // 红
  { text: '合成说明1', shade: 'FFA500' }, // 橙
  { text: '合成备注1', shade: '' } // 无底纹（凑 7 格）
]

const COLOR_NAME = {
  '1F4E79': '蓝',
  FFFF00: '黄',
  FF0000: '红',
  FFA500: '橙'
}

/* ---------------- 渲染模型（产品同口径） ---------------- */

/**
 * 产品同口径的 DOCX 渲染结果（用于反算补白段长度 + 自检）。
 * - 段落 = 文本 + （字符级标记）+ （段落格式标记），标记前带一个空格；
 * - 表格 = 表头说明行（表格列宽）+ 首行 + 分隔行 + 其余行；
 * - 末尾 normalizeText：NFKC + 压空格 + \n{3,} → \n\n + trim。
 */
function renderLines(extraPerPara) {
  const lines = []
  lines.push(`**${TITLE}** [蓝字·字号18pt] [段落格式: 居中]`)
  for (let i = 1; i <= HEADINGS; i++) {
    lines.push(`**第${i}节 ${H_TITLE}** [字号14pt]`)
  }
  for (let i = 1; i <= BODY_PARAS; i++) {
    const spec = bodySpec(i)
    const extra = extraPerPara(i)
    const text = extra ? spec.text + extra : spec.text
    lines.push(spec.mark ? `${text} ${spec.mark}` : text)
  }
  // 表格：表头说明行（列宽）+ 首行 + 分隔行 + 数据行
  lines.push('[表格列宽] 7.62cm · 7.62cm · 7.62cm · 7.62cm')
  const rowLine = (cells) =>
    `| ${cells
      .map((c) => (c.shade ? `${c.text} [底纹:${COLOR_NAME[c.shade]}]` : c.text))
      .join(' | ')} |`
  lines.push(rowLine(TBL_ROW1))
  lines.push('| --- | --- | --- | --- |')
  lines.push(rowLine(TBL_ROW2))
  return lines
}

/** 产品同口径的末尾归一（NFKC + 压空格 + 多空行收敛 + trim） */
function normalizeText(s) {
  return s
    .normalize('NFKC')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const renderLength = (extraPerPara) => normalizeText(renderLines(extraPerPara).join('\n')).length

/* ---------------- 反算补白段长度（把全文渲染长度钉到 6339） ---------------- */

const baseLen = renderLength(() => '')
const deficit = EXPECT.textLen - baseLen
if (deficit < 0) {
  console.error(
    `[FAIL] 合成夹具 F2 自检失败：固定内容渲染长度 ${baseLen} 已超过目标 ${EXPECT.textLen}`
  )
  process.exit(1)
}
const perPara = Math.floor(deficit / BODY_PARAS)
const remainder = deficit - perPara * BODY_PARAS
const extraFor = (i) => {
  const n = perPara + (i === 1 ? remainder : 0)
  if (n <= 0) return ''
  const q = Math.floor(n / FILLER_UNIT.length)
  const r = n - q * FILLER_UNIT.length
  return FILLER_UNIT.repeat(q) + '合'.repeat(r)
}

/* ---------------- 生成文档 ---------------- */

const blocks = []

// 1) 标题：18pt 蓝色粗体 + 居中
blocks.push(
  para(run(TITLE, '<w:b/><w:color w:val="0000FF"/><w:sz w:val="36"/>'), '<w:jc w:val="center"/>')
)

// 2) 章节标题：14pt 粗体
for (let i = 1; i <= HEADINGS; i++) {
  blocks.push(para(run(`第${i}节 ${H_TITLE}`, '<w:b/><w:sz w:val="28"/>')))
}

// 3) 正文：10pt（基准字号）
for (let i = 1; i <= BODY_PARAS; i++) {
  const spec = bodySpec(i)
  const extra = extraFor(i)
  blocks.push(para(run(extra ? spec.text + extra : spec.text, spec.rPr)))
}

// 4) 表格：2 行 × 4 列，7 格带底纹，首行 4 格列宽 4320 dxa
const row1 = row(
  TBL_ROW1.map((c) => cell(c.text, { shade: c.shade, width: 4320 }))
)
const row2 = row(TBL_ROW2.map((c) => cell(c.text, { shade: c.shade })))
blocks.push(table([row1, row2], [4320, 4320, 4320, 4320]))

const documentXml =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
  `<w:body>${blocks.join('')}</w:body></w:document>`

const contentTypes =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
  `<Default Extension="xml" ContentType="application/xml"/>` +
  `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
  `</Types>`

const rootRels =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
  `</Relationships>`

/* ---------------- 自检：按产品同口径重算标记数与渲染长度 ---------------- */

const stripRev = (s) => s.replace(/<w:(?:rPr|pPr)Change\b[\s\S]*?<\/w:(?:rPr|pPr)Change>/g, '')

/** 段落 → run 列表 */
const paraRuns = (pXml) => {
  const out = []
  for (const m of pXml.matchAll(/<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g)) {
    const body = m[1]
    const rPr = /<w:rPr(?:\s[^>]*)?>([\s\S]*?)<\/w:rPr>/.exec(stripRev(body))?.[1] ?? ''
    const sz = /\bw:sz\b[^>]*?\bw:val="(\d+)"/.exec(rPr)?.[1] ?? ''
    const font = (/<w:rFonts\b([^>]*)>/.exec(rPr)?.[1] ?? '')
    const fontName =
      /\bw:eastAsia="([^"]+)"/.exec(font)?.[1] ??
      /\bw:ascii="([^"]+)"/.exec(font)?.[1] ??
      /\bw:hAnsi="([^"]+)"/.exec(font)?.[1] ??
      /\bw:cs="([^"]+)"/.exec(font)?.[1] ??
      ''
    let text = ''
    for (const t of body.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)) text += t[1]
    const bold = /<w:b(?:(\s[^>]*?)?)(\/?)>/.test(rPr) && !/w:val="(?:0|false)"/.test(rPr)
    out.push({ text, plain: text, sz, font: fontName, bold })
  }
  return out
}

/** 全文众数（与产品同口径：只统计有可见文字的 run；并列取先出现者） */
const modeOf = (counts) => {
  let best = ''
  let bestN = 0
  for (const [k, n] of counts) if (n > bestN) {
    bestN = n
    best = k
  }
  return best
}

function countMarkers(docXml) {
  const runs = []
  for (const m of docXml.matchAll(/<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g)) {
    const body = m[1]
    const rPr = /<w:rPr(?:\s[^>]*)?>([\s\S]*?)<\/w:rPr>/.exec(stripRev(body))?.[1] ?? ''
    const sz = /\bw:sz\b[^>]*?\bw:val="(\d+)"/.exec(rPr)?.[1] ?? ''
    const font = (/<w:rFonts\b([^>]*)>/.exec(rPr)?.[1] ?? '')
    const fontName =
      /\bw:eastAsia="([^"]+)"/.exec(font)?.[1] ??
      /\bw:ascii="([^"]+)"/.exec(font)?.[1] ??
      /\bw:hAnsi="([^"]+)"/.exec(font)?.[1] ??
      /\bw:cs="([^"]+)"/.exec(font)?.[1] ??
      ''
    let plain = ''
    for (const t of body.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)) plain += t[1]
    runs.push({ sz, font: fontName, visible: /\S/.test(plain) })
  }
  const szCount = new Map()
  const fontCount = new Map()
  for (const r of runs) {
    if (!r.sz && !r.font) continue
    if (!r.visible) continue
    if (r.sz) szCount.set(r.sz, (szCount.get(r.sz) ?? 0) + 1)
    if (r.font) fontCount.set(r.font, (fontCount.get(r.font) ?? 0) + 1)
  }
  const baseSz = modeOf(szCount)
  const baseFont = modeOf(fontCount)

  let curSz = ''
  let curFont = ''
  let markSz = ''
  let markFont = ''
  let sizeMarks = 0
  let fontMarks = 0
  for (const p of docXml.matchAll(/<w:p(?:\s[^>]*)?>([\s\S]*?)<\/w:p>/g)) {
    const rs = paraRuns(p[1])
    const chunks = []
    for (const r of rs) {
      const visible = /\S/.test(r.plain)
      if (visible) {
        if (r.sz && r.sz !== curSz) {
          curSz = r.sz
          markSz = baseSz && Math.abs(Number(r.sz) - Number(baseSz)) >= 4 ? r.sz : ''
        }
        if (r.font && r.font !== curFont) {
          curFont = r.font
          markFont = baseFont && r.font !== baseFont ? r.font : ''
        }
      }
      const marks = []
      if (markSz && r.sz === markSz) marks.push(`字号${Number(markSz) / 2}pt`)
      if (markFont && r.font === markFont) marks.push(`字体:${r.font}`)
      const key = `${r.bold}|${marks.join('·')}`
      const last = chunks[chunks.length - 1]
      if (last && last.key === key) last.n++
      else chunks.push({ key, n: 1, marks })
    }
    for (const c of chunks) {
      if (c.marks.some((m) => m.startsWith('字号'))) sizeMarks++
      if (c.marks.some((m) => m.startsWith('字体:'))) fontMarks++
    }
  }
  const shadeMarks = (
    docXml.match(/<w:tcPr(?:\s[^>]*)?>[\s\S]*?<w:shd\b[^>]*?\bw:fill="([^"]*)"/g) ?? []
  ).filter((s) => {
    const fill = /\bw:fill="([^"]*)"/.exec(s)?.[1] ?? ''
    return fill && fill.toUpperCase() !== 'FFFFFF' && fill.toLowerCase() !== 'auto'
  }).length
  return { sizeMarks, shadeMarks, fontMarks }
}

/* ---------------- 落盘 + 自检 ---------------- */

fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(
  OUT,
  Buffer.from(
    zipSync({
      '[Content_Types].xml': strToU8(contentTypes),
      '_rels/.rels': strToU8(rootRels),
      'word/document.xml': strToU8(documentXml)
    })
  )
)

const back = unzipSync(new Uint8Array(fs.readFileSync(OUT)))
for (const need of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml']) {
  if (!back[need]) {
    console.error(`[FAIL] 合成夹具 F2 自检失败：zip 缺少部件 ${need}`)
    process.exit(1)
  }
}
const backDoc = Buffer.from(back['word/document.xml']).toString('utf8')
const got = countMarkers(backDoc)
const problems = []
for (const [k, want] of Object.entries(EXPECT)) {
  if (k === 'textLen') continue
  if (got[k] !== want) problems.push(`${k}: 期望 ${want}，实际 ${got[k]}`)
}
const modelLen = renderLength(extraFor)
if (modelLen !== EXPECT.textLen) {
  problems.push(`渲染长度: 期望 ${EXPECT.textLen}，模型 ${modelLen}`)
}
if (/<w:vAlign\b/.test(backDoc)) problems.push('出现了 w:vAlign（应无 [单元格对齐] 行）')
if (/<w:tcBorders\b/.test(backDoc)) problems.push('出现了 w:tcBorders（应无 [单元格边框] 行）')
if (/<w:rFonts\b/.test(backDoc)) problems.push('出现了 w:rFonts（应无字体标记）')
if (/w:fill="FFFFFF"/i.test(backDoc)) problems.push('出现了 FFFFFF 底纹（白色不报）')
const shadeCount = (backDoc.match(/<w:shd\b/g) ?? []).length
if (shadeCount !== EXPECT.shadeMarks) {
  problems.push(`w:shd 元素数: 期望 ${EXPECT.shadeMarks}，实际 ${shadeCount}`)
}
if (problems.length) {
  console.error('[FAIL] 合成夹具 F2 自检失败：\n  - ' + problems.join('\n  - '))
  process.exit(1)
}
console.log(
  `[OK] 合成夹具 F2 生成完成：${path.relative(path.join(__dirname, '..', '..'), OUT)}\n` +
    `     字号标记 ${got.sizeMarks} · 底纹标记 ${got.shadeMarks} · 字体标记 ${got.fontMarks} · 渲染长度 ${modelLen}`
)

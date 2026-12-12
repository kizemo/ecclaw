#!/usr/bin/env node
/**
 * 合成夹具 F1 · tools/fixtures/phase57/synthetic-v04-qa-report.docx（C43 环 2 · R-23）
 *
 * 用途：替代**已不可复现**的真实档 `F:/soft/v0.4-话术质检报告-2026-07-06.docx`
 *       （C42 环 1 全盘深度 3 搜索零副本 ⇒ 原始真实档已不可复现，套件被 ENV_MISS 豁免空跑）。
 *
 * ⚠️ 本文件产出的是**合成档**，不是真实业务文档。文件名 / 注释 / 自检三处都标明 synthetic，
 *    全文为合成文本，**不含任何真实客户、门店或业务资料**（真实店名一律不入仓）。
 *
 * 产出必须满足的产品口径（逐条取自 electron/main/document-preview.ts，环 2 实读确认）：
 *   1) 字号标记 = 57 处：1 个 18pt 标题 + 56 个 14pt 章节标题。
 *      基准字号 = 全文众数 10pt（正文 80 段 sz=20 压过 标题 1 + 章节 56 + 表格 70）；
 *      差 ≥2pt（半磅 ≥4）才报；9pt 表格文本（sz=18）与基准差 1pt ⇒ 不报。
 *   2) 底纹标记 = 70 处：底纹只挂在单元格 `w:tcPr/w:shd`（表 A 66 格 + 表 B 4 格），
 *      run 级 `w:shd` 一处不写（真实档的底纹也全在单元格上）。
 *   3) 字体标记 = 0 处：全文不写 `w:rFonts`（基准字体为空 ⇒ 永不报字体）。
 *   4) 分页 = 3 处（`<w:br w:type="page"/>`）。
 *   5) `[表格列宽] 5.08cm · 5.08cm · 5.08cm`：表 A 首行 3 格 `w:tcW w:type="dxa" w:w="2880"`。
 *   6) 不写 `w:vAlign` ⇒ 无 `[单元格对齐]` 行；不写 `w:tcBorders` ⇒ 无 `[单元格边框]` 行。
 *   7) 含 `[蓝字]`（0000FF）/ `[红字]`（FF0000）/ `[灰字]`（808080），不含 `[白字]`（FFFFFF 不报）。
 *
 * 自检：生成后按**产品同口径**重算一遍标记数（字号 / 底纹 / 字体 / 分页），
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
const OUT = path.join(OUT_DIR, 'synthetic-v04-qa-report.docx')

/* ---------------- 结构常量（改动任一项都要同步自检期望值） ---------------- */
const HEADINGS = 56 // 14pt 章节标题数
const BODY_PARAS = 80 // 10pt 正文段数（必须 > 表格 run 数，保证基准字号是 10pt）
const TBL_A_ROWS = 22 // 表 A 行数 × 3 列 = 66 格
const TBL_B_ROWS = 2 // 表 B 行数 × 2 列 = 4 格
const EXPECT = { sizeMarks: 57, shadeMarks: 70, fontMarks: 0, pageBreaks: 3 }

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

const table = (rows, cols, widths) => {
  const grid = `<w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`
  return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/></w:tblPr>${grid}${rows.join('')}</w:tbl>`
}

/* ---------------- 正文内容（全部为合成文本） ---------------- */

const TITLE = '合成示例医疗器械专营店'

const blocks = []

// 1) 标题：18pt 蓝色粗体 + 居中
blocks.push(
  para(run(TITLE, '<w:b/><w:color w:val="0000FF"/><w:sz w:val="36"/>'), '<w:jc w:val="center"/>')
)

// 2) 章节标题：14pt 粗体（每段独立 ⇒ 每段一个 14pt 标记）
for (let i = 1; i <= HEADINGS; i++) {
  blocks.push(para(run(`第${i}节 合成质检要点说明`, '<w:b/><w:sz w:val="28"/>')))
}

// 3) 正文：10pt（基准字号）；含红字 / 灰字（白字不出现）
const RATINGS = ['良好', '不合格', '待改进']
const RATING_SHADE = ['FFFF00', 'FF0000', 'FFA500'] // 黄 / 红 / 橙
for (let i = 1; i <= BODY_PARAS; i++) {
  let rPr = '<w:sz w:val="20"/>'
  let text = `合成正文第${i}段：用于标定文档预览线的正文基准字号与段落渲染口径，内容为合成文本，不含任何真实业务资料。`
  if (i === 7) {
    rPr = '<w:color w:val="FF0000"/><w:sz w:val="20"/>'
    text = '合成警示：本次质检结论为不合格，请按合成示例流程复核。'
  } else if (i === 13) {
    rPr = '<w:color w:val="808080"/><w:sz w:val="20"/>'
    text = '合成备注：以上内容为合成样例，仅供预览口径标定使用。'
  }
  blocks.push(para(run(text, rPr)))
}

// 3.1) 蓝色字符标记（10pt ⇒ 与基准同字号 ⇒ 只出 [蓝字]，不叠字号标记）
blocks.push(
  para(run('合成蓝字示例：本段用于标定蓝色字符标记的独立输出，内容为合成文本。', '<w:color w:val="0000FF"/><w:sz w:val="20"/>'))
)

// 4) 三处分页（显式分页符，run 不带 rPr ⇒ 不参与字号基准）
for (let i = 1; i <= EXPECT.pageBreaks; i++) {
  blocks.push(para('<w:r><w:br w:type="page"/></w:r>'))
}

// 5) 表 A：3 列 × 22 行 = 66 格，全部带底纹（表头蓝底 + 评级色块）
const aRows = []
aRows.push(
  row([
    cell('检查项', { shade: '1F4E79', width: 2880 }),
    cell('评级', { shade: '1F4E79', width: 2880 }),
    cell('说明', { shade: '1F4E79', width: 2880 })
  ])
)
for (let i = 1; i < TBL_A_ROWS; i++) {
  const k = (i - 1) % RATINGS.length
  aRows.push(
    row([
      cell(`合成项目${i}`, { shade: '1F4E79', width: 2880 }),
      cell(RATINGS[k], { shade: RATING_SHADE[k], width: 2880 }),
      cell(`合成说明${i}`, { shade: '1F4E79', width: 2880 })
    ])
  )
}
blocks.push(table(aRows, 3, [2880, 2880, 2880]))

// 6) 表 B：2 列 × 2 行 = 4 格，全部带底纹（凑满 70 格底纹）
const bRows = []
for (let i = 1; i <= TBL_B_ROWS; i++) {
  bRows.push(
    row([
      cell(`合成补充项${i}`, { shade: '1F4E79', width: 4320 }),
      cell(`合成取值${i}`, { shade: '1F4E79', width: 4320 })
    ])
  )
}
blocks.push(table(bRows, 2, [4320, 4320]))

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

/* ---------------- 自检：按产品同口径重算标记数 ---------------- */

const stripRev = (s) => s.replace(/<w:(?:rPr|pPr)Change\b[\s\S]*?<\/w:(?:rPr|pPr)Change>/g, '')

/** 段落 → run 列表（含 bold / italic / 标记） */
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
  for (const [k, n] of counts) if (n > bestN) { bestN = n; best = k }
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

  // 逐段落走一遍（跨段落粘滞 curSz / 段内同标记合并成块）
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
      if (markSz && r.sz === markSz) marks.push(`字号${Number(r.sz) / 2}pt`)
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
  const shadeMarks = (docXml.match(/<w:tcPr(?:\s[^>]*)?>[\s\S]*?<w:shd\b[^>]*?\bw:fill="([^"]*)"/g) ?? []).filter(
    (s) => {
      const fill = /\bw:fill="([^"]*)"/.exec(s)?.[1] ?? ''
      return fill && fill.toUpperCase() !== 'FFFFFF' && fill.toLowerCase() !== 'auto'
    }
  ).length
  const pageBreaks = (docXml.match(/<w:br\b[^>]*\bw:type="page"/g) ?? []).length
  return { sizeMarks, shadeMarks, fontMarks, pageBreaks }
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

// 回读 zip，确认三部件齐全且 document.xml 与写入一致
const back = unzipSync(new Uint8Array(fs.readFileSync(OUT)))
for (const need of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml']) {
  if (!back[need]) {
    console.error(`[FAIL] 合成夹具 F1 自检失败：zip 缺少部件 ${need}`)
    process.exit(1)
  }
}
const backDoc = Buffer.from(back['word/document.xml']).toString('utf8')
const got = countMarkers(backDoc)
const problems = []
for (const [k, want] of Object.entries(EXPECT)) {
  if (got[k] !== want) problems.push(`${k}: 期望 ${want}，实际 ${got[k]}`)
}
if (/<w:vAlign\b/.test(backDoc)) problems.push('出现了 w:vAlign（应无 [单元格对齐] 行）')
if (/<w:tcBorders\b/.test(backDoc)) problems.push('出现了 w:tcBorders（应无 [单元格边框] 行）')
if (/<w:rFonts\b/.test(backDoc)) problems.push('出现了 w:rFonts（应无字体标记）')

// 蓝色 10pt run（与基准同字号 ⇒ 只出 [蓝字]，不叠字号标记）
if (!/<w:color w:val="0000FF"\/><w:sz w:val="20"\/>/.test(backDoc)) {
  problems.push('缺少蓝色 10pt run（应出独立 [蓝字] 标记）')
}
if (/w:fill="FFFFFF"/i.test(backDoc)) problems.push('出现了 FFFFFF 底纹（白色不报）')
// 首行 3 格 tcW dxa=2880 ⇒ 产品会出 [表格列宽] 5.08cm · 5.08cm · 5.08cm
const firstTbl = /<w:tr\b[\s\S]*?<\/w:tr>/.exec(backDoc)?.[0] ?? ''
const firstWidths = [...firstTbl.matchAll(/<w:tcW\b([^>]*)\/?>/g)]
  .map((m) => /\bw:w="(\d+)"/.exec(m[1])?.[1] ?? '')
  .filter(Boolean)
if (firstWidths.length !== 3 || firstWidths.some((w) => Number(w) !== 2880)) {
  problems.push(`表 A 首行列宽不是 3×2880（实际 ${firstWidths.join(',')}）`)
}
if (problems.length) {
  console.error('[FAIL] 合成夹具 F1 自检失败：\n  - ' + problems.join('\n  - '))
  process.exit(1)
}
console.log(
  `[OK] 合成夹具 F1 生成完成：${path.relative(path.join(__dirname, '..', '..'), OUT)}\n` +
    `     字号标记 ${got.sizeMarks} · 底纹标记 ${got.shadeMarks} · 字体标记 ${got.fontMarks} · 分页 ${got.pageBreaks}`
)

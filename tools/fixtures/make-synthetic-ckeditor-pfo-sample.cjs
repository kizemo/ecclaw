#!/usr/bin/env node
/**
 * 合成夹具 F4 · tools/fixtures/phase67/synthetic-ckeditor-pfo-sample.docx（C43 环 2 · R-23）
 *
 * 用途：替代**已不可复现**的真实档
 *       `F:/soft/01design/ckeditor5-48.4.0/packages/ckeditor5-paste-from-office/docs/assets/CKEditor5.PFO.Sample.Recognition_of_Achievement.docx`
 *       （C42 环 1 全盘深度 3 搜索零副本 ⇒ 原始真实档已不可复现，套件被 ENV_MISS 豁免空跑）。
 *
 * ⚠️ 本文件产出的是**合成档**，不是真实业务文档，也不是原样例文档的复制品。
 *    文件名 / 注释 / 自检三处都标明 synthetic；**全文为合成文本**，
 *    不含任何真实客户、门店、业务资料，也不含原样例文档的原文（第三方样例文案不入仓）。
 *    断言里的字符串随之为合成等价字面量（等号语义不变，只换字面量）。
 *
 * 产出必须满足的产品口径（逐条取自 electron/main/document-preview.ts，环 2 实读确认）：
 *   1) `[单元格对齐] 垂直居中 12格`：整份文档里**恰好 12 个**单元格带
 *      `w:tcPr/w:vAlign w:val="center"`（`both` 同归「垂直居中」）。
 *      缺省的垂直对齐是 top（不报），所以其余 4 格**不写** `w:vAlign`。
 *   2) **不写** `w:tcBorders` ⇒ 不出 `[单元格边框]` 行（真实档的边框全是 nil）。
 *   3) 表格首行 4 格 `w:tcW w:type="dxa" w:w="2880"` ⇒ `[表格列宽] 5.08cm · 5.08cm · 5.08cm · 5.08cm`。
 *   4) 正文含合成标题文本（断言绑定「正文没丢字」）。
 *   5) 不写 `w:rFonts` ⇒ 无字体标记；正文 10pt 为基准 ⇒ 全文无字号标记。
 *
 * 自检：生成后按**产品同口径**重算（垂直居中格数 / 边框行 / 合成标题在正文里），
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

const OUT_DIR = path.join(__dirname, 'phase67')
const OUT = path.join(OUT_DIR, 'synthetic-ckeditor-pfo-sample.docx')

/* ---------------- 结构常量（改动任一项都要同步自检期望值） ---------------- */
const ROWS = 4
const COLS = 4
const CENTER_CELLS = 12 // 恰好 12 格 w:vAlign=center
const EXPECT = { centerCells: CENTER_CELLS, cells: ROWS * COLS }

/* ---------------- 合成文案 ---------------- */
const DOC_TITLE = '合成示例成就识别文本'
const BODY = [
  '合成正文第一段：用于标定单元格垂直对齐与单元格边框口径，内容为合成文本。',
  '合成正文第二段：全表 16 格，其中 12 格垂直居中，其余 4 格保持默认顶对齐。',
  '合成正文第三段：全文不写单元格边框，因此不产生单元格边框汇总行。'
]

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const run = (text, rPr = '') =>
  `<w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ''}<w:t>${esc(text)}</w:t></w:r>`

const para = (runs, pPr = '') =>
  `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${runs}</w:p>`

/** 单元格：center=true 写 w:vAlign=center；width>0 写 tcW(dxa) */
const cell = (text, { center = false, width = 0, sz = 20 } = {}) => {
  const tcPrParts = []
  if (width) tcPrParts.push(`<w:tcW w:w="${width}" w:type="dxa"/>`)
  if (center) tcPrParts.push('<w:vAlign w:val="center"/>')
  const tcPr = tcPrParts.length ? `<w:tcPr>${tcPrParts.join('')}</w:tcPr>` : ''
  return `<w:tc>${tcPr}${para(run(text, `<w:sz w:val="${sz}"/>`))}</w:tc>`
}

const row = (cells) => `<w:tr>${cells.join('')}</w:tr>`

const table = (rows, widths) => {
  const grid = `<w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`
  return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/></w:tblPr>${grid}${rows.join('')}</w:tbl>`
}

/* ---------------- 表格编排：16 格，前 12 格垂直居中 ---------------- */

const blocks = []

// 标题段（合成）：断言绑定「正文没丢字」
blocks.push(para(run(DOC_TITLE, '<w:b/><w:sz w:val="20"/>')))
for (const t of BODY) blocks.push(para(run(t, '<w:sz w:val="20"/>')))

const rows = []
let centerSeen = 0
for (let r = 0; r < ROWS; r++) {
  const cells = []
  for (let c = 0; c < COLS; c++) {
    // 前 12 格（按行优先）垂直居中，其余 4 格默认顶对齐（不写 vAlign）
    const center = centerSeen < CENTER_CELLS
    if (center) centerSeen++
    cells.push(cell(`合成格${r + 1}-${c + 1}`, { center, width: r === 0 ? 2880 : 0 }))
  }
  rows.push(row(cells))
}
blocks.push(table(rows, [2880, 2880, 2880, 2880]))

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

/* ---------------- 落盘 + 自检（产品同口径） ---------------- */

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
    console.error(`[FAIL] 合成夹具 F4 自检失败：zip 缺少部件 ${need}`)
    process.exit(1)
  }
}
const backDoc = Buffer.from(back['word/document.xml']).toString('utf8')

const problems = []
const cells = backDoc.match(/<w:tc\b[\s\S]*?<\/w:tc>/g) ?? []
if (cells.length !== EXPECT.cells) {
  problems.push(`单元格数: 期望 ${EXPECT.cells}，实际 ${cells.length}`)
}
// 垂直居中格数：w:tcPr 里带 w:vAlign val=center|both
const centerCells = cells.filter((c) =>
  /<w:vAlign\b[^>]*?\bw:val="(?:center|both)"/.test(c.match(/<w:tcPr\b[\s\S]*?<\/w:tcPr>/)?.[0] ?? '')
).length
if (centerCells !== EXPECT.centerCells) {
  problems.push(`垂直居中格数: 期望 ${EXPECT.centerCells}，实际 ${centerCells}`)
}
if (/<w:tcBorders\b/.test(backDoc)) problems.push('出现了 w:tcBorders（应无 [单元格边框] 行）')
if (/<w:rFonts\b/.test(backDoc)) problems.push('出现了 w:rFonts（应无字体标记）')
if (!backDoc.includes(DOC_TITLE)) problems.push('正文缺合成标题文本')
// 首行 4 格 tcW dxa=2880 ⇒ 产品会出 [表格列宽] 5.08cm · 5.08cm · 5.08cm · 5.08cm
const firstTbl = /<w:tr\b[\s\S]*?<\/w:tr>/.exec(backDoc)?.[0] ?? ''
const firstWidths = [...firstTbl.matchAll(/<w:tcW\b([^>]*)\/?>/g)]
  .map((m) => /\bw:w="(\d+)"/.exec(m[1])?.[1] ?? '')
  .filter(Boolean)
if (firstWidths.length !== COLS || firstWidths.some((w) => Number(w) !== 2880)) {
  problems.push(`表首行列宽不是 ${COLS}×2880（实际 ${firstWidths.join(',')}）`)
}
if (problems.length) {
  console.error('[FAIL] 合成夹具 F4 自检失败：\n  - ' + problems.join('\n  - '))
  process.exit(1)
}
console.log(
  `[OK] 合成夹具 F4 生成完成：${path.relative(path.join(__dirname, '..', '..'), OUT)}\n` +
    `     单元格 ${cells.length} · 垂直居中 ${centerCells} · 单元格边框 0`
)

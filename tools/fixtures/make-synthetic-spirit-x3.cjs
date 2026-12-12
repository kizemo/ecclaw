#!/usr/bin/env node
/**
 * 合成夹具 F3 · tools/fixtures/phase64/synthetic-spirit-x3.pptx（C43 环 2 · R-23）
 *
 * 用途：替代**已不可复现**的真实档
 *       `F:/soft/02office/rime/weasel/deps/boost_1_84_0/libs/spirit/doc/x3/cppnow_2013/Inside Spirit X3.pptx`
 *       （C42 环 1 全盘深度 3 搜索零副本 ⇒ 原始真实档已不可复现，套件被 ENV_MISS 豁免空跑）。
 *
 * ⚠️ 本文件产出的是**合成档**，不是真实业务文档，也不是原演示文稿的复制品。
 *    文件名 / 注释 / 自检三处都标明 synthetic；**全文为合成文本**，
 *    不含任何真实客户、门店、业务资料，也不含原演示文稿的原文（第三方的演示文案不入仓）。
 *    断言里的字符串随之为合成等价字面量（等号语义不变，只换字面量）。
 *
 * 产出必须满足的产品口径（逐条取自 electron/main/document-preview.ts，环 2 实读确认）：
 *   1) 段落格式标记 = 93 处 = 层级2 × 67 + 居中 × 26（两类**不得重叠**：
 *      带 lvl 的段落一律不写 algn，带 algn 的一律不写 lvl）。
 *      层级 2 来自 `a:pPr@lvl="1"`（lvl ≥ 1 才报，lvl 0 / 缺省不报）；
 *      居中来自 `a:pPr@algn="ctr"`（左对齐 r / 缺省不报）。
 *   2) 字体标记 = 27 处，全部是 `[字体:Segoe]`：
 *      run 上**显式**写 `<a:latin typeface="Segoe"/>`；主题引用 `+mj-lt` 不报；
 *      与主题字体（majorFont / minorFont 的 latin）相同的不报；**整段带文字 run 字体一致**才报。
 *      主题 latin 统一取 Calibri ⇒ `[主题] … 字体 标题 Calibri / 正文 Calibri`，Segoe 不等于它 ⇒ 报。
 *   3) 占位符标记：title → `[占位符: 标题]`，body → `[占位符: 正文]`（`p:ph@type`）。
 *   4) 软换行 `a:br` → 换行（自闭合与带子元素两种写法都认），长段被拆成 4 行，
 *      **段落级标记挂在末行行尾**。
 *   5) 不写 `a:xfrm` ⇒ 无 `[几何: …]` 行。
 *
 * 自检：生成后按**产品同口径**重算标记数（层级2 / 居中 / 段落格式总数 / 字体），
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

const OUT_DIR = path.join(__dirname, 'phase64')
const OUT = path.join(OUT_DIR, 'synthetic-spirit-x3.pptx')

/* ---------------- 结构常量（改动任一项都要同步自检期望值） ---------------- */
const LVL2_TOTAL = 67 // 层级2 段落数（a:pPr@lvl="1"）
const CTR_TOTAL = 26 // 居中段落数（a:pPr@algn="ctr"）
const SEGOE_TOTAL = 27 // 显式 Segoe 段落数（[字体:Segoe]）
const FILLER_LVL2 = LVL2_TOTAL - 2 // 65 条补白层级项（另 2 条是矢量长段与二级子项）
const FILLER_CTR = CTR_TOTAL // 26 条居中带字体项
const EXPECT = {
  lvl2: LVL2_TOTAL,
  ctr: CTR_TOTAL,
  paraFmt: LVL2_TOTAL + CTR_TOTAL,
  segoe: SEGOE_TOTAL
}

/* ---------------- 合成文案（全部为合成文本） ---------------- */
const T_PLAIN = '合成示例 Spirit 解析器'
const T_TITLE = '合成示例标题占位符文本'
const T_BODY = '合成示例一级正文占位符文本'
const T_SUB = '合成示例二级子项文本'
const VEC = [
  '合成推导第1行 → 合成结果<甲>',
  '→ 合成结果乙',
  '→ 合成结果丙',
  '→ 合成结果丁'
]

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const NS =
  'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
  'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'

/** 一个段落：pPr 可选、run 的 rPr 可选、可用 a:br 软换行 */
const para = (text, { pPr = '', font = '', breaks = [] } = {}) => {
  const rPr = font
    ? `<a:rPr lang="zh-CN"><a:latin typeface="${font}"/></a:rPr>`
    : '<a:rPr lang="zh-CN"/>'
  const first = `<a:r>${rPr}<a:t>${esc(text)}</a:t></a:r>`
  const rest = breaks.map((t) => `<a:br/><a:r>${rPr}<a:t>${esc(t)}</a:t></a:r>`).join('')
  return `<a:p>${pPr}${first}${rest}</a:p>`
}

/** 一个形状（p:sp）：ph 为占位符声明（'' = 普通文本框） */
const sp = (id, name, ph, paras) =>
  `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr/><p:nvPr>${ph}</p:nvPr></p:nvSpPr>` +
  `<p:txBody><a:bodyPr/><a:lstStyle/>${paras}</p:txBody></p:sp>`

const slide = (body) =>
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sld ${NS}><p:cSld><p:spTree>${body}</p:spTree></p:cSld></p:sld>`

/* ---------------- 形状编排（顺序即渲染顺序） ---------------- */

// ① 普通文本框：单行文本（必须独占一行，且与 ② 相邻）
const shapePlain = sp(2, '普通文本框 1', '', para(T_PLAIN))
// ② 标题占位符
const shapeTitle = sp(3, '标题 1', '<p:ph type="title"/>', para(T_TITLE))
// ③ 正文占位符（一级项：不带 lvl ⇒ 不报层级）
const shapeBody = sp(4, '内容占位符 2', '<p:ph type="body"/>', para(T_BODY))
// ④ 普通文本框：软换行长段（4 行，段落级 lvl=1 ⇒ 标记挂在末行行尾）
const shapeVector = sp(
  5,
  '普通文本框 2',
  '',
  para(VEC[0], { pPr: '<a:pPr lvl="1"/>', breaks: VEC.slice(1) })
)
// ⑤ 普通文本框：二级子项（lvl=1）
const shapeSub = sp(6, '普通文本框 3', '', para(T_SUB, { pPr: '<a:pPr lvl="1"/>' }))
// ⑥ 普通文本框：65 条层级 2 补白项
const shapeLvlFillers = sp(
  7,
  '普通文本框 4',
  '',
  Array.from({ length: FILLER_LVL2 }, (_, i) =>
    para(`合成层级子项${i + 1}`, { pPr: '<a:pPr lvl="1"/>' })
  ).join('')
)
// ⑦ 普通文本框：26 条居中 + 显式 Segoe
const shapeCtrSegoe = sp(
  8,
  '普通文本框 5',
  '',
  Array.from({ length: FILLER_CTR }, (_, i) =>
    para(`合成居中项${i + 1}`, { pPr: '<a:pPr algn="ctr"/>', font: 'Segoe' })
  ).join('')
)
// ⑧ 普通文本框：1 条显式 Segoe（不居中 ⇒ 只出字体标记）
const shapeSegoe = sp(9, '普通文本框 6', '', para('合成显式字体项', { font: 'Segoe' }))

const slide1 = slide(
  shapePlain + shapeTitle + shapeBody + shapeVector + shapeSub + shapeLvlFillers + shapeCtrSegoe + shapeSegoe
)

/* ---------------- 主题（majorFont / minorFont 的 latin 统一 Calibri） ---------------- */

const theme1 =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="合成主题">` +
  `<a:themeElements><a:clrScheme name="合成配色">` +
  `<a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1>` +
  `<a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>` +
  `<a:dk2><a:srgbClr val="44546A"/></a:dk2>` +
  `<a:lt2><a:srgbClr val="E7E6E6"/></a:lt2>` +
  `<a:accent1><a:srgbClr val="4472C4"/></a:accent1>` +
  `<a:accent2><a:srgbClr val="ED7D31"/></a:accent2>` +
  `<a:accent3><a:srgbClr val="A5A5A5"/></a:accent3>` +
  `<a:accent4><a:srgbClr val="FFC000"/></a:accent4>` +
  `<a:accent5><a:srgbClr val="5B9BD5"/></a:accent5>` +
  `<a:accent6><a:srgbClr val="70AD47"/></a:accent6>` +
  `<a:hlink><a:srgbClr val="0563C1"/></a:hlink>` +
  `<a:folHlink><a:srgbClr val="954F72"/></a:folHlink>` +
  `</a:clrScheme><a:fontScheme name="合成字体">` +
  `<a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont>` +
  `<a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont>` +
  `</a:fontScheme><a:fmtScheme name="合成格式"/></a:themeElements></a:theme>`

const presentation =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:presentation ${NS}>` +
  `<p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst>` +
  `<p:sldSz cx="9144000" cy="6858000"/></p:presentation>`

const presentationRels =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>` +
  `</Relationships>`

const slide1Rels =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`

const types =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
  `<Default Extension="xml" ContentType="application/xml"/>` +
  `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>` +
  `<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>` +
  `<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>` +
  `</Types>`

const rootRels =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>` +
  `</Relationships>`

/* ---------------- 自检：按产品同口径重算标记数 ---------------- */

/** XML 实体解码（产品同口径） */
const decodeXmlEntities = (s) =>
  String(s)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')

/** 一段文字（产品同口径：a:t 取文本并解实体，a:br 记换行） */
const paraText = (pXml) => {
  let out = ''
  const re =
    /<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>|<a:br\b[^>]*\/>|<a:br\b[^>]*>(?:(?!<\/a:p>)[\s\S])*?<\/a:br>/g
  for (const m of pXml.matchAll(re)) {
    if (m[1] !== undefined) out += decodeXmlEntities(m[1])
    else out += '\n'
  }
  return out
}

/** 段落的段落格式标记（产品同口径） */
const paraFormatMark = (pXml) => {
  const pPr = /<(?:([\w.-]+):)?pPr\b([^>]*?)(?:\/>|>)/.exec(pXml)?.[2] ?? ''
  if (!pPr) return ''
  const out = []
  const lvl = /\blvl="(\d+)"/.exec(pPr)?.[1]
  if (lvl !== undefined && Number(lvl) >= 1) out.push(`层级${Number(lvl) + 1}`)
  const algn = /\balgn="(\w+)"/.exec(pPr)?.[1] ?? ''
  const algnNames = { ctr: '居中', r: '右对齐', just: '两端对齐', dist: '分散对齐' }
  if (algnNames[algn]) out.push(algnNames[algn])
  if (out.length === 0) return ''
  return `[段落格式: ${out.join(' · ')}]`
}

/** 段落的显式字体标记（产品同口径；主题 latin = Calibri） */
const runFontMark = (pXml, themeFonts) => {
  const fonts = []
  for (const rm of pXml.matchAll(/<a:r(?:\s[^>]*)?>([\s\S]*?)<\/a:r>/g)) {
    const text = /<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>/.exec(rm[1])?.[1] ?? ''
    if (!text.trim()) continue
    const rPr = /<a:rPr(?:\s[^>]*)?>([\s\S]*?)<\/a:rPr>/.exec(rm[1])?.[1] ?? ''
    if (!rPr) {
      fonts.push('')
      continue
    }
    const pick = (tag) => new RegExp(`<a:${tag}\\b[^>]*?\\btypeface="([^"]*)"`).exec(rPr)?.[1] ?? ''
    const name = pick('ea') || pick('latin') || pick('cs')
    if (!name || name.startsWith('+') || themeFonts.has(name)) {
      fonts.push('')
      continue
    }
    fonts.push(name)
  }
  if (fonts.length === 0) return ''
  const distinct = [...new Set(fonts)]
  if (distinct.length !== 1 || !distinct[0]) return ''
  return `[字体:${distinct[0]}]`
}

const themeFonts = new Set(['Calibri'])

/** 渲染一页的形状行（产品同口径的最小模型：形状顺序 → 段落行 → 占位符标记挂首行） */
function renderSlideLines(slideXml) {
  const lines = []
  const tree = /<p:spTree\b[^>]*>([\s\S]*?)<\/p:spTree>/.exec(slideXml)?.[1] ?? ''
  const shapes = tree.match(/<p:sp\b[\s\S]*?<\/p:sp>/g) ?? []
  for (const shape of shapes) {
    const start = lines.length
    const paras = shape.match(/<a:p\b[\s\S]*?<\/a:p>/g) ?? []
    for (const p of paras) {
      const text = paraText(p).trim()
      if (!text) continue
      const marks = []
      const fmt = paraFormatMark(p)
      if (fmt) marks.push(fmt)
      const font = runFontMark(p, themeFonts)
      if (font) marks.push(font)
      lines.push(marks.length > 0 ? `${text} ${marks.join(' ')}` : text)
    }
    const ph = /<p:ph\b[^>]*?\btype="([^"]*)"/.exec(shape)?.[1] ?? ''
    if (ph && lines.length > start) {
      lines[start] = `${lines[start]} [占位符: ${ph === 'title' ? '标题' : ph === 'body' ? '正文' : '对象'}]`
    }
  }
  return lines
}

const rendered = renderSlideLines(slide1)
const all = rendered.join('\n')
const got = {
  lvl2: (all.match(/\[段落格式: 层级2\]/g) ?? []).length,
  ctr: (all.match(/\[段落格式: 居中\]/g) ?? []).length,
  paraFmt: (all.match(/\[段落格式:/g) ?? []).length,
  segoe: (all.match(/\[字体:Segoe\]/g) ?? []).length
}

const problems = []
for (const [k, want] of Object.entries(EXPECT)) {
  if (got[k] !== want) problems.push(`${k}: 期望 ${want}，实际 ${got[k]}`)
}
// 关键行必须逐字成立（断言侧也按同样的等号语义绑定）
const mustLines = [
  T_PLAIN,
  `${T_TITLE} [占位符: 标题]`,
  `${T_BODY} [占位符: 正文]`,
  `${T_SUB} [段落格式: 层级2]`,
  ...VEC.map((v, i) => (i === VEC.length - 1 ? `${v} [段落格式: 层级2]` : v))
]
for (const l of mustLines) {
  if (!all.includes(l)) problems.push(`缺少渲染行：${l}`)
}
// 段落格式标记不得重叠（同一段不得同时出现层级与居中）
if (/\[段落格式: [^]]*层级2[^]]*居中/.test(all) || /\[段落格式: [^]]*居中[^]]*层级2/.test(all)) {
  problems.push('层级与居中标记出现在同一段落（会破坏 67 / 26 的等号口径）')
}
if (/<a:xfrm\b/.test(slide1)) problems.push('出现了 a:xfrm（应无 [几何: …] 行）')
if (/\+mj-lt|\+mn-lt/.test(slide1)) problems.push('出现了主题字体引用（应只报显式字体）')
if (/typeface="Calibri"/.test(slide1)) problems.push('正文里写了 Calibri（应等于主题字体 ⇒ 不报）')

/* ---------------- 落盘 + 自检 ---------------- */

fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(
  OUT,
  Buffer.from(
    zipSync({
      '[Content_Types].xml': strToU8(types),
      '_rels/.rels': strToU8(rootRels),
      'ppt/presentation.xml': strToU8(presentation),
      'ppt/_rels/presentation.xml.rels': strToU8(presentationRels),
      'ppt/slides/slide1.xml': strToU8(slide1),
      'ppt/slides/_rels/slide1.xml.rels': strToU8(slide1Rels),
      'ppt/theme/theme1.xml': strToU8(theme1)
    })
  )
)

const back = unzipSync(new Uint8Array(fs.readFileSync(OUT)))
for (const need of [
  '[Content_Types].xml',
  '_rels/.rels',
  'ppt/presentation.xml',
  'ppt/_rels/presentation.xml.rels',
  'ppt/slides/slide1.xml',
  'ppt/theme/theme1.xml'
]) {
  if (!back[need]) {
    console.error(`[FAIL] 合成夹具 F3 自检失败：zip 缺少部件 ${need}`)
    process.exit(1)
  }
}
if (problems.length) {
  console.error('[FAIL] 合成夹具 F3 自检失败：\n  - ' + problems.join('\n  - '))
  process.exit(1)
}
console.log(
  `[OK] 合成夹具 F3 生成完成：${path.relative(path.join(__dirname, '..', '..'), OUT)}\n` +
    `     层级2 ${got.lvl2} · 居中 ${got.ctr} · 段落格式 ${got.paraFmt} · 显式字体 ${got.segoe}`
)

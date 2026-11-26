// phase4n 夹具：PPTX 超链接（run 级 / 形状级 / 内部跳转）+ PPTX 批注（旧格式 / 新格式 / 无归属）+ 负向 plain
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const req = createRequire('F:/soft/00selfmade/ecclaw/ecclaw-pdfjs-anchor.cjs')
const { zipSync } = req('fflate')
const enc = (s) => new TextEncoder().encode(s)
const OUT = __dirname

const A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"'
const P = 'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'
const R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'

const pptxTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>
</Types>`
const pptxRootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`
const pptxPres = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation ${P} ${A} ${R}><p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst></p:presentation>`
const pptxPresRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>
</Relationships>`

function writePptx(name, slideXml, slideRels, extra = {}) {
  const files = {
    '[Content_Types].xml': enc(pptxTypes),
    '_rels/.rels': enc(pptxRootRels),
    'ppt/presentation.xml': enc(pptxPres),
    'ppt/_rels/presentation.xml.rels': enc(pptxPresRels),
    'ppt/slides/slide1.xml': enc(slideXml),
    'ppt/slides/_rels/slide1.xml.rels': enc(slideRels)
  }
  for (const [k, v] of Object.entries(extra)) files[k] = enc(v)
  fs.writeFileSync(path.join(OUT, name), zipSync(files))
}

const slide = (body) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld ${P} ${A} ${R}><p:cSld><p:spTree>${body}</p:spTree></p:cSld></p:sld>`

/** 文本形状：id / 文字 / rPr 附加 / cNvPr 附加 */
function sp(id, text, { rpr = '', cnv = '', extra = '' } = {}) {
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="文本框 ${id}">${cnv}</p:cNvPr><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
<p:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
<p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="zh-CN"${rpr}/><a:t>${text}</a:t></a:r>${extra}</a:p></p:txBody></p:sp>`
}

/** 图片形状：id / alt / cNvPr 附加 */
function pic(id, alt, cnv = '') {
  return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="图片 ${id}" descr="${alt}">${cnv}</p:cNvPr><p:cNvPicPr/></p:nvPicPr>
<p:blipFill><a:blip r:embed="rId99"/></p:blipFill><p:spPr/></p:pic>`
}

const rels = (inner) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${inner}</Relationships>`
const hyperlink = (id, target) =>
  `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${target}" TargetMode="External"/>`
const commentsRel = (id, target) =>
  `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="${target}"/>`

/* 1. run 级超链接 */
writePptx(
  'link4n.pptx',
  slide(sp(2, '带链接的文字', { rpr: '><a:hlinkClick r:id="rId2"' })),
  rels(hyperlink('rId2', 'https://example.com/slide'))
)

/* 2. 形状级超链接（整个形状可点） */
writePptx(
  'shape4n.pptx',
  slide(sp(2, '整个形状可点', { cnv: '<a:hlinkClick r:id="rId2"/>' })),
  rels(hyperlink('rId2', 'https://example.com/shape'))
)

/* 3. 旧格式批注（p:cm + commentAuthors.xml，idx 指向形状 id） */
writePptx(
  'comment4n.pptx',
  slide(sp(2, '被评论的幻灯片')),
  rels(commentsRel('rId3', '../comments/comment1.xml')),
  {
    'ppt/comments/comment1.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:cmLst ${P} ${A}><p:cm authorId="1" dt="2026-01-01T00:00:00" idx="2"><p:pos x="10" y="20"/><p:text>幻灯片批注正文</p:text></p:cm></p:cmLst>`,
    'ppt/commentAuthors.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:cmAuthorLst ${P}><p:cmAuthor id="1" name="演示者"/></p:cmAuthorLst>`
  }
)

/* 4. 新格式批注（p188:cm + authors.xml） */
writePptx(
  'modern4n.pptx',
  slide(sp(2, '新版批注幻灯片')),
  rels(
    `<Relationship Id="rId3" Type="http://schemas.microsoft.com/office/2011/relationships/comments" Target="../comments/modernComment_1.xml"/>` +
      `<Relationship Id="rId4" Type="http://schemas.microsoft.com/office/2018/08/relationships/authors" Target="../authors.xml"/>`
  ),
  {
    'ppt/comments/modernComment_1.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p188:cmLst xmlns:p188="http://schemas.microsoft.com/office/powerpoint/2018/annotation" ${A} ${P}>
<p188:cm authorId="1" dt="2026-01-01T00:00:00.00Z" idx="2">
<p188:txBody><a:bodyPr/><a:p><a:r><a:rPr lang="zh-CN"/><a:t>新版批注正文</a:t></a:r></a:p></p188:txBody>
</p188:cm></p188:cmLst>`,
    'ppt/authors.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p188:authorLst xmlns:p188="http://schemas.microsoft.com/office/powerpoint/2018/annotation"><p188:author id="1" name="新版作者" initials="XS"/></p188:authorLst>`
  }
)

/* 5. 混排：run 链接 + 形状链接 + 批注（顺序 文本 → 链接 → 批注） */
writePptx(
  'mix4n.pptx',
  slide(sp(2, '文字', { rpr: '><a:hlinkClick r:id="rId2"', cnv: '<a:hlinkClick r:id="rId3"/>' })),
  rels(hyperlink('rId2', 'https://example.com/run') + hyperlink('rId3', 'https://example.com/shape') + commentsRel('rId4', '../comments/comment1.xml')),
  {
    'ppt/comments/comment1.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:cmLst ${P} ${A}><p:cm authorId="1" dt="2026-01-01T00:00:00" idx="2"><p:pos x="0" y="0"/><p:text>批注正文</p:text></p:cm></p:cmLst>`,
    'ppt/commentAuthors.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:cmAuthorLst ${P}><p:cmAuthor id="1" name="演示者"/></p:cmAuthorLst>`
  }
)

/* 6. 批注找不到归属形状（idx=99）→ 该页末尾 */
writePptx(
  'orphan4n.pptx',
  slide(sp(2, '没有形状的批注')),
  rels(commentsRel('rId3', '../comments/comment1.xml')),
  {
    'ppt/comments/comment1.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:cmLst ${P} ${A}><p:cm authorId="1" dt="2026-01-01T00:00:00" idx="99"><p:pos x="0" y="0"/><p:text>找不到归属的批注</p:text></p:cm></p:cmLst>`,
    'ppt/commentAuthors.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:cmAuthorLst ${P}><p:cmAuthor id="1" name="演示者"/></p:cmAuthorLst>`
  }
)

/* 7. 内部跳转链接（无外部 URL）→ 不输出 */
writePptx(
  'jump4n.pptx',
  slide(sp(2, '内部跳转的文字', { rpr: ' action="ppaction://hlinksldjump"' })),
  rels(`<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slide2.xml"/>`)
)

/* 8. 图片形状带链接 */
writePptx(
  'pic4n.pptx',
  slide(pic(4, '柱状图', '><a:hlinkClick r:id="rId2"/></p:cNvPr')),
  rels(hyperlink('rId2', 'https://example.com/pic'))
)

/* 9. 负向：没有链接 / 没有批注 */
writePptx('plain4n.pptx', slide(sp(2, '普通幻灯片')), rels(''))

console.log('phase4n 夹具已生成：' + fs.readdirSync(OUT).filter((f) => /4n\.pptx$/.test(f)).join(', '))

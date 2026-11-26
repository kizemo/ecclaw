// phase4m 夹具：XLSX 公式 / 共享公式 / DOCX 修订痕迹 / 移动修订 / 段落标记修订 / 混排 / 负向 plain 件
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const req = createRequire('F:/soft/00selfmade/ecclaw/ecclaw-pdfjs-anchor.cjs')
const { zipSync } = req('fflate')
const enc = (s) => new TextEncoder().encode(s)
const OUT = __dirname

const SS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
const SS_R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
const WR = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'

/* ---------------- XLSX ---------------- */
const xlsxTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`
const xlsxRootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
const xlsxWorkbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
const xlsxStyles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet ${SS}><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="1"><fill><patternFill patternType="none"/></fill></fills>
<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellXfs></styleSheet>`
const xlsxSheet = (body) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet ${SS} ${SS_R}>${body}</worksheet>`
const xlsxWb = (name) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook ${SS} ${SS_R}><sheets><sheet name="${name}" sheetId="1" r:id="rId1"/></sheets></workbook>`

function writeXlsx(name, sheetName, sheetBody) {
  fs.writeFileSync(
    path.join(OUT, name),
    zipSync({
      '[Content_Types].xml': enc(xlsxTypes),
      '_rels/.rels': enc(xlsxRootRels),
      'xl/workbook.xml': enc(xlsxWb(sheetName)),
      'xl/_rels/workbook.xml.rels': enc(xlsxWorkbookRels),
      'xl/styles.xml': enc(xlsxStyles),
      'xl/worksheets/sheet1.xml': enc(xlsxSheet(sheetBody))
    })
  )
}

/* 普通公式 + 数组公式 */
writeXlsx(
  'formula4m.xlsx',
  '公式',
  `<sheetData>
<row r="1"><c r="A1"><f>SUM(B1:B9)</f><v>30</v></c><c r="B1"><v>5</v></c></row>
<row r="2"><c r="A2" t="str"><f>CONCAT(A1,"元")</f><v>30元</v></c></row>
<row r="3"><c r="A3"><f>B1*2</f><v>10</v></c></row>
<row r="4"><c r="A4"><f t="array" ref="A4:A6">SUM(A1:A3)</f><v>40</v></c></row>
</sheetData>`
)

/* 共享公式：master（si=0，带体）+ 两个 follower（si=0，空体） */
writeXlsx(
  'shared4m.xlsx',
  '共享',
  `<sheetData>
<row r="1"><c r="A1"><f t="shared" ref="A1:A3" si="0">B1*2</f><v>2</v></c></row>
<row r="2"><c r="A2"><f t="shared" si="0"/><v>4</v></c></row>
<row r="3"><c r="A3"><f t="shared" si="0"/><v>6</v></c></row>
</sheetData>`
)

/* 负向：没有公式（其中一格字面量长得像公式，也不能被标） */
writeXlsx(
  'plain4m.xlsx',
  '普通',
  `<sheetData>
<row r="1"><c r="A1" t="inlineStr"><is><t>季度</t></is></c><c r="B1"><v>10</v></c></row>
<row r="2"><c r="A2" t="inlineStr"><is><t>合计</t></is></c><c r="B2"><v>20</v></c></row>
<row r="3"><c r="A3" t="inlineStr"><is><t>=SUM(A1:A2)</t></is></c><c r="B3"><v>30</v></c></row>
</sheetData>`
)

/* ---------------- DOCX ---------------- */
const docxTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
const docxRootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
const docDoc = (body) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document ${W} ${WR}><w:body>${body}</w:body></w:document>`

function writeDocx(name, documentXml, extra = {}) {
  const files = {
    '[Content_Types].xml': enc(docxTypes),
    '_rels/.rels': enc(docxRootRels),
    'word/document.xml': enc(documentXml)
  }
  for (const [k, v] of Object.entries(extra)) files[k] = enc(v)
  fs.writeFileSync(path.join(OUT, name), zipSync(files))
}

/* 插入 + 删除 */
writeDocx(
  'tracked4m.docx',
  docDoc(`<w:p><w:ins w:id="1" w:author="张三" w:date="2026-01-01T00:00:00Z"><w:r><w:t>新增的内容</w:t></w:r></w:ins><w:r><w:t>中间</w:t></w:r><w:del w:id="2" w:author="李四" w:date="2026-01-02T00:00:00Z"><w:r><w:delText>删掉的内容</w:delText></w:r></w:del></w:p>
<w:p><w:r><w:t>普通段落</w:t></w:r></w:p>`)
)

/* 移动修订：moveFrom（删除语义）+ moveTo（插入语义） */
writeDocx(
  'move4m.docx',
  docDoc(`<w:p><w:moveFrom w:id="10" w:author="王五" w:date="2026-01-03T00:00:00Z"><w:r><w:delText>移动前文字</w:delText></w:r></w:moveFrom><w:moveTo w:id="11" w:author="王五" w:date="2026-01-03T00:00:00Z"><w:r><w:t>移动后文字</w:t></w:r></w:moveTo></w:p>`)
)

/* 负向：只有段落标记被插入（w:pPr/w:rPr/w:ins 空壳）→ 不能冒出修订标记 */
writeDocx(
  'pmark4m.docx',
  docDoc(`<w:p><w:pPr><w:rPr><w:ins w:id="1" w:author="赵七" w:date="2026-01-04T00:00:00Z"/></w:rPr></w:pPr><w:r><w:t>段落标记被插入</w:t></w:r></w:p>`)
)

/* 混排：修订 + 超链接 + 批注（验证顺序 修订 → 链接 → 批注） */
writeDocx(
  'mix4m.docx',
  docDoc(`<w:p><w:ins w:id="1" w:author="张三" w:date="2026-01-01T00:00:00Z"><w:r><w:t>新插入</w:t></w:r></w:ins><w:hyperlink r:id="rId1"><w:r><w:t>链接文字</w:t></w:r></w:hyperlink><w:r><w:t>普通</w:t></w:r><w:commentRangeStart w:id="1"/></w:p>`),
  {
    'word/_rels/document.xml.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.com/x" TargetMode="External"/>
</Relationships>`,
    'word/comments.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:comments ${W}><w:comment w:id="1" w:author="审阅人" w:date="2026-01-01T00:00:00Z"><w:p><w:r><w:t>批注正文</w:t></w:r></w:p></w:comment></w:comments>`
  }
)

/* 负向：没有修订 */
writeDocx(
  'plain4m.docx',
  docDoc(`<w:p><w:r><w:t>普通段落</w:t></w:r></w:p>
<w:tbl><w:tr><w:tc><w:p><w:r><w:t>单元格</w:t></w:r></w:p></w:tc></w:tr></w:tbl>`)
)

console.log('phase4m 夹具已生成：' + fs.readdirSync(OUT).filter((f) => /4m\./.test(f)).join(', '))

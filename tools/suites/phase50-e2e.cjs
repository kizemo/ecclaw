// phase50 端到端：PDF 表格结构 / DOCX 格式修订 / 图表 externalData /
//                图片像素+DPI / XLSX 保护规则 / 行列尺寸 / 视图特征 / DOCX 页面设置
// 用法: node phase50-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const P50 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase50')
const P49 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase49')
const V = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase4v')
const W = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase4w')
const N = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'probe4n')

const child = spawn(process.execPath, [script], {
  env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: bridgeFile },
  stdio: ['pipe', 'pipe', 'pipe']
})
let out = ''
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => { out += c })
child.stderr.setEncoding('utf8')
child.stderr.on('data', (c) => process.stderr.write(`[stderr] ${c}`))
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
child.stdout.on('data', pump)
const call = async (name, args) => {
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
async function preview(src, tag) {
  const name = 'ecclaw-phase50-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase50-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) DOCX 格式修订 ---------- */
  const fmtrev = await preview(`${P50}/fmtrev.docx`, 'fmtrev.docx')
  record('run 属性修订带作者+日期', fmtrev.includes('[格式修订+dave(2026-11-04T11:00:00Z): 斜体 → 粗体]'))
  record('段落属性修订带作者+日期', fmtrev.includes('[格式修订+carol(2026-11-03T10:00:00Z): 左对齐 → 居中]'))
  record('rPrChange 误读修复 · 正文渲染为粗体', fmtrev.includes('**FMT_REV_TEXT**') && !fmtrev.includes('***'))
  record('格式修订标记仍是 2 个', (fmtrev.match(/\[格式修订\+/g) || []).length === 2, `count=${(fmtrev.match(/\[格式修订\+/g) || []).length}`)

  /* ---------- 2) DOCX 页面设置 ---------- */
  const sect = await preview(`${P50}/sect.docx`, 'sect.docx')
  record('页面设置含纸张/方向/四边边距', sect.includes('[页面设置] A4 纵向 · 边距 上2.54cm 下2.54cm 左3.18cm 右3.18cm'))
  record('页面设置不吞正文', sect.includes('SECT_ONLY_TEXT'))
  record('页面设置行在正文之前', sect.indexOf('[页面设置]') < sect.indexOf('SECT_ONLY_TEXT'))
  const fields = await preview(`${V}/fields.docx`, 'fields.docx')
  record('非 A4 纸张报 Letter 尺寸', fields.includes('[页面设置] Letter 纵向 · 边距 上2.54cm 下2.54cm 左3.18cm 右3.18cm'))

  /* ---------- 3) 图片原生像素 + DPI ---------- */
  const pxdoc = await preview(`${P50}/px.docx`, 'px.docx')
  record('DOCX 图片带原生像素与有效 DPI', pxdoc.includes('[图片: PX_PIC_ALT (8.89×6.67cm · 200×100px · 57DPI)]'))
  const pxppt = await preview(`${P50}/px.pptx`, 'px.pptx')
  record('PPTX 图片带原生像素与有效 DPI', pxppt.includes('[图片: PPTX_PX_ALT (12.7×6.35cm · 200×100px · 40DPI)]'))
  const pic49 = await preview(`${P49}/pic.docx`, 'pic49.docx')
  record('1×1 像素夹具出像素不出 DPI', pic49.includes('[图片: DOCX_PIC_ALT (8.89×6.67cm · 1×1px)]') && !pic49.includes('DPI'))

  /* ---------- 4) XLSX 保护规则明细 ---------- */
  const prot = await preview(`${P50}/prot.xlsx`, 'prot.xlsx')
  record('保护规则列出被锁对象与密码算法', prot.includes('[保护规则] 禁止编辑对象 · 禁止编辑方案 · 密码(SHA-512)'))
  const merged = await preview(`${P49}/merged.xlsx`, 'merged49.xlsx')
  record('保护规则列出被禁止的操作', merged.includes('[保护规则] 禁止格式化单元格 · 禁止格式化列 · 禁止格式化行'))
  record('受保护标注与明细并存', merged.includes('[工作表 S1(受保护)]'))

  /* ---------- 5) XLSX 行列尺寸 ---------- */
  record('行列尺寸列出列宽与行高', prot.includes('[行列尺寸] 列宽 A=22.5 · B=13.75 · 行高 1=33pt'))
  const hidden = await preview(`${N}/n8-hidden.xlsx`, 'n8-hidden.xlsx')
  record('只列出显式设置过的列', hidden.includes('[行列尺寸] 列宽 B=10'))

  /* ---------- 6) XLSX 视图特征 ---------- */
  record('视图行含冻结窗格与自动筛选', prot.includes('[视图] 冻结窗格 A2(冻结 1 行) · 自动筛选 A1:B2'))
  record('只有自动筛选时只出自动筛选', hidden.includes('[视图] 自动筛选 A1:C9'))

  /* ---------- 7) 图表 externalData 内嵌数据表 ---------- */
  const ext = await preview(`${P50}/extdata.xlsx`, 'extdata.xlsx')
  record('图表标题仍在', ext.includes('[图表: EXT_CHART_TITLE]'))
  record('图表系列回查内嵌工作簿数据', ext.includes('[图表系列] v1: c1=11, c2=22'))
  record('父工作簿数据行不受内嵌表影响', ext.includes('c1 | 10'))

  /* ---------- 8) PDF 表格结构 ---------- */
  const table = await preview(`${P50}/table.pdf`, 'table.pdf')
  record('认出表格时出 [表格] 块', table.includes('[表格]'))
  record('表格行按列还原', table.includes('A1 | B1 | C1') && table.includes('A2 | B2 | C2') && table.includes('A3 | B3 | C3'))
  record('表格周边正文未丢', table.includes('LOOSE_TEXT'))
  record('原始文字流逐字保留', table.includes('A1 B1 C1'))
  const cn = await preview(path.join(require('../lib/suite-paths.cjs').FIXTURES, 'cn.pdf'), 'cn.pdf')
  record('红线 · 无表格 PDF 不出 [表格] 块', !cn.includes('[表格]'))
  record('红线 · 无表格 PDF 正文逐字不变', cn.includes('款号 颜色 尺码 单价 数量'))
  const plain = await preview(path.join(require('../lib/suite-paths.cjs').FIXTURES, 'plain.pdf'), 'plain.pdf')
  record('红线 · 纯文字 PDF 逐字不变', !plain.includes('[表格]') && plain.includes('PHASE4F PAGE ONE'))

  /* ---------- 9) 红线 ---------- */
  const rev = await preview(`${P49}/rev.docx`, 'rev49.docx')
  record('红线 · 无 rPrChange 的 DOCX 逐字不变', rev === 'INS_BODY_TEXT [修订+alice(2026-11-01T08:30:00Z): INS_BODY_TEXT] [修订-bob(2026-11-02T09:00:00Z): DEL_BODY_TEXT]', JSON.stringify(rev))
  record('红线 · 无 sectPr 的 DOCX 不出页面设置', !rev.includes('[页面设置]'))
  const picNo = await preview(`${P49}/pic_noextent.docx`, 'pic-noext.docx')
  record('红线 · DOCX 无 media 部件不出 px 后缀', picNo.split('\n').filter((l) => l.startsWith('[图片:'))[0] === '[图片: DOCX_PIC_ALT]', JSON.stringify(picNo))
  const picNoP = await preview(`${P49}/pic_noextent.pptx`, 'pic-noext.pptx')
  record('红线 · PPTX 无 media 部件不出 px 后缀', picNoP.split('\n').filter((l) => l.startsWith('[图片:'))[0] === '[图片: PPTX_PIC_ALT]', JSON.stringify(picNoP))
  const arr = await preview(`${V}/array.xlsx`, 'array.xlsx')
  record('红线 · 无 sheetProtection 不出保护规则', !arr.includes('[保护规则]'))
  record('红线 · 无 mergeCells 不出合并单元格', !arr.includes('[合并单元格]'))
  record('红线 · 无 sheetView 不出视图行', !arr.includes('[视图]'))
  record('红线 · 无 cols/rows 不出行列尺寸行', !arr.includes('[行列尺寸]'))
  record('红线 · 普通工作表数据行不变', arr.includes('10 | 1 |'))
  const plainCh = await preview(`${W}/plainchart.xlsx`, 'plainchart.xlsx')
  record('红线 · 普通图逐字不变', !plainCh.includes('[图表类型]') && !plainCh.includes('[图表标签]') && plainCh.includes('[图表系列] 销售额: 1月=120, 2月=150, 3月=180'))

  /* ---------- 10) C39 · PDF 中文（pdfjs cmaps / standard_fonts） ---------- */
  // 夹具在仓外（C:/Temp/c39-probe/，由 make-fixtures.mjs 离线生成），不进仓库。
  // 只增断言：既有的第 1–9 段一行未动。
  const C39_CJK = 'C:/Temp/c39-probe/cjk-cid.pdf'
  if (!fs.existsSync(C39_CJK)) {
    record('C39 · 仓外中文夹具存在（cjk-cid.pdf）', false, `missing=${C39_CJK}`)
  } else {
    record('C39 · 仓外中文夹具存在（cjk-cid.pdf）', true, C39_CJK)
    // 预定义 CMap（/UniGB-UCS2-H）且不内嵌字体：没有 cMapUrl 时 pdfjs 抽不出字符串。
    const cjk = await preview(C39_CJK, 'cjk-cid.pdf')
    record('C39 · 预定义 CMap 中文 PDF 抽出中文', cjk.includes('中文'), JSON.stringify(cjk))
    record('C39 · 中文 PDF 页定位标记在位', cjk.includes('[第 1 页]'), JSON.stringify(cjk))
  }
  // 非中文样本逐字不变：与改动前基线（环 1 探针 current 列 = 改动前产品配置）逐字相等。
  // 基线取自真实 app → MCP 全链路的预览输出（三页全文 + 页面尺寸行）。
  const C39_PLAIN_BASELINE =
    '[页面尺寸] A4 纵向(595×842pt) · 共 3 页\n[第 1 页]\nPHASE4F PAGE ONE\n\n[第 2 页]\nPHASE4F PAGE TWO\n\n[第 3 页]\nPHASE4F PAGE THREE'
  record('C39 · 非中文样本逐字不变（plain.pdf 基线）', plain === C39_PLAIN_BASELINE, JSON.stringify(plain))
  // 静态：三条 pdfjs 配置键齐全，且文本/位图两条路径共用同一 options 构造。
  const SRC = path.join(__dirname, '..', '..', 'electron', 'main', 'document-preview.ts')
  const srcText = fs.readFileSync(SRC, 'utf8')
  record('C39 · pdfjs 配置三键齐全（cMapUrl/cMapPacked/standardFontDataUrl）',
    srcText.includes('cMapUrl') && srcText.includes('cMapPacked') && srcText.includes('standardFontDataUrl'))
  const callSites = srcText.split(/\r?\n/).filter((l) => l.includes('pdfjs.getDocument('))
  record('C39 · 两处 getDocument 均取自同一 options 构造',
    callSites.length === 2 && callSites.every((l) => l.includes('pdfDocumentOptions(')),
    JSON.stringify(callSites))
  record('C39 · 无裸 getDocument({...}) 字面量', !/pdfjs\.getDocument\(\s*\{/.test(srcText))

  console.log(`phase50 e2e: ${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails ? 1 : 0)
}
main().catch((e) => { console.error('ERROR', e); child.kill(); process.exit(1) })

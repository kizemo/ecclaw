// phase51 端到端：DOCX 文档保护/书签/内容控件/重复标题行
//                XLSX 隐藏行列/打印设置/工作簿保护/表格列名
//                PPTX 主题/切换动画 / PDF 页面尺寸旋转/标签结构
// 用法: node phase51-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const P51 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase51')
const P49 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase49')
const V = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase4v')
const W = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase4w')
const N = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'probe4n')
const P = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'probe4p')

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
  const name = 'ecclaw-phase51-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase51-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) DOCX 文档保护 ---------- */
  const prot = await preview(`${P51}/prot2.docx`, 'prot2.docx')
  record('文档保护报只读+强制+密码', prot.includes('[文档保护] 只读 · 已强制 · 密码(已设置)'))
  record('文档保护不吞正文', prot.includes('PROT_TEXT'))

  /* ---------- 2) DOCX 书签 ---------- */
  const bm = await preview(`${P51}/bm.docx`, 'bm.docx')
  record('书签名列出', bm.includes('[书签] SalesTotal'))
  record('Word 自动书签 _GoBack 跳过', !bm.includes('_GoBack'))
  const fields = await preview(`${V}/fields.docx`, 'fields.docx')
  record('交叉引用锚点 _Ref 保留', fields.includes('[书签] _Ref1'))

  /* ---------- 3) DOCX 内容控件 ---------- */
  const sdt = await preview(`${P51}/sdt.docx`, 'sdt.docx')
  record('块级内容控件出别名+标签+类型', sdt.includes('[内容控件] 客户名称(cust_name,文本)'))
  const sdtIn = await preview(`${P51}/sdtinline.docx`, 'sdtinline.docx')
  record('行内内容控件挂段落末尾', sdtIn.includes('[内容控件: 日期(dt,日期)]'))

  /* ---------- 4) DOCX 重复标题行 ---------- */
  const tbl = await preview(`${P51}/tblhdr.docx`, 'tblhdr.docx')
  record('重复标题行出标记', tbl.includes('[重复标题行] 表头跨页重复'))
  record('表格内容照出', tbl.includes('| H1 | H2 |') && tbl.includes('| D1 | D2 |'))

  /* ---------- 5) XLSX 隐藏行列 ---------- */
  const hid = await preview(`${N}/n8-hidden.xlsx`, 'n8-hidden.xlsx')
  record('隐藏行列出标记', hid.includes('[隐藏] 行 1 · 列 B'))
  record('隐藏行列内容照出', hid.includes('隐藏行') && hid.includes('隐藏列 | 5'))

  /* ---------- 6) XLSX 打印设置 ---------- */
  const pr = await preview(`${P51}/print.xlsx`, 'print.xlsx')
  record('打印设置报方向/纸张/适合', pr.includes('[打印设置] 横向 · A4 · 适合1页宽'))
  record('页边距英寸转 cm', pr.includes('页边距 上1.91cm 下1.91cm 左1.78cm 右1.78cm'))
  record('页眉去位置码', pr.includes('页眉 HEADER_TEXT'))
  record('页脚 &P 翻成页码', pr.includes('页脚 PAGE 页码'))

  /* ---------- 7) XLSX 工作簿保护 ---------- */
  const wbp = await preview(`${P51}/wbprot.xlsx`, 'wbprot.xlsx')
  record('工作簿保护报结构锁定+密码', wbp.includes('[工作簿保护] 结构已锁定 · 密码(已设置)'))
  const combo = await preview(`${P49}/combo_full.xlsx`, 'combo49.xlsx')
  record('红线 · 空 workbookProtection 不报工作簿保护', !combo.includes('[工作簿保护]'))

  /* ---------- 8) XLSX 表格列名 ---------- */
  const tb = await preview(`${P}/b5-table.xlsx`, 'b5-table.xlsx')
  record('表格对象补出表头列名', tb.includes('[表格] 销售明细表 (A1:C10) · 列 日期|金额|状态'))

  /* ---------- 9) PPTX 主题 ---------- */
  const mst = await preview(`${W}/master.pptx`, 'master.pptx')
  record('主题出配色', mst.includes('[主题] 配色') && mst.includes('强调1 4F81BD'))
  record('主题出标题/正文字体', mst.includes('字体 标题 Calibri / 正文 Calibri'))

  /* ---------- 10) PPTX 切换与动画 ---------- */
  const tr = await preview(`${P51}/trans.pptx`, 'trans.pptx')
  record('幻灯片切换出类型与速度', tr.includes('[切换] 淡入淡出(fade) · 慢速'))
  record('动画出效果类型', tr.includes('[动画] fade'))

  /* ---------- 11) PDF 页面尺寸与旋转 ---------- */
  const ps = await preview(`${P51}/pagesize.pdf`, 'pagesize.pdf')
  record('逐页报尺寸', ps.includes('[页面尺寸] 第1页 A4 纵向(595×842pt)'))
  record('旋转 90° 宽高互换', ps.includes('第3页 A4 横向·旋转90°(842×595pt)'))
  const cn = await preview(path.join(require('../lib/suite-paths.cjs').FIXTURES, 'cn.pdf'), 'cn.pdf')
  record('同尺寸合并成一行', cn.includes('[页面尺寸] Letter 纵向(612×792pt) · 共 1 页'))
  record('PDF 正文逐字不变', cn.includes('款号 颜色 尺码 单价 数量'))

  /* ---------- 12) PDF 标签结构与语言 ---------- */
  record('标签结构出语言与角色计数', cn.includes('[标签结构] 语言 zh-CN · H1×1 · P×2 · Table×1(表头5 数据10)'))
  const plainPdf = await preview(path.join(require('../lib/suite-paths.cjs').FIXTURES, 'plain.pdf'), 'plain.pdf')
  record('红线 · 无标签树 PDF 不出标签结构行', !plainPdf.includes('[标签结构]'))

  /* ---------- 13) 红线 ---------- */
  const rev = await preview(`${P49}/rev.docx`, 'rev49.docx')
  record('红线 · 无新特征的 DOCX 逐字不变', rev === 'INS_BODY_TEXT [修订+alice(2026-11-01T08:30:00Z): INS_BODY_TEXT] [修订-bob(2026-11-02T09:00:00Z): DEL_BODY_TEXT]', JSON.stringify(rev))
  const arr = await preview(`${V}/array.xlsx`, 'array.xlsx')
  record('红线 · 默认页边距不出打印设置行', !arr.includes('[打印设置]'))
  record('红线 · 无隐藏行列不出隐藏行', !arr.includes('[隐藏]'))

  console.log(`phase51 e2e: ${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails ? 1 : 0)
}
main().catch((e) => { console.error('ERROR', e); child.kill(); process.exit(1) })

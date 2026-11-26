// phase4w 端到端：PDF 内嵌附件 / PPTX 母版版式 / DOCX OLE+自定义XML+文本框标记 /
//                XLSX 外部链接缓存值 / 图表数据标签与图例（工具面 / 抽取）
// 用法: node phase4w-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const W = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase4w')
const V = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase4v')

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
let n = 0, fails = 0
const record = (msg, cond, detail) => {
  n++
  console.log(`[*] ${cond ? 'PASS' : 'FAIL'} · ${msg} · ${detail ?? ''}`)
  if (!cond) fails++
}
async function preview(src, tag) {
  const name = 'ecclaw-phase4w-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase4w-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) PDF 内嵌附件 ---------- */
  const emb = await preview(`${W}/emb.pdf`, 'emb.pdf')
  record('PDF 附件行含名字与字节数', emb.includes('[附件] data.txt (47 B)'))
  record('PDF 文本附件内容可见', emb.includes('ATTACHED_TEXT_CONTENT'))
  record('PDF 二进制附件只报大小', emb.includes('[附件] binary.bin (256 B)'))
  record('PDF 二进制附件不吐乱码', !emb.includes('�'))
  record('PDF 正文仍在', emb.includes('PDF BODY TEXT PROBE'))
  record('附件行排在正文之前', emb.indexOf('[附件]') < emb.indexOf('PDF BODY TEXT PROBE'))
  const noatt = await preview(path.join(require('../lib/suite-paths.cjs').FIXTURES, 'dummy.pdf'), 'dummy.pdf')
  record('无附件的 PDF 不出附件行（回归红线）', !noatt.includes('[附件]'))

  /* ---------- 2) PPTX 母版 / 版式文本 ---------- */
  const master = await preview(`${W}/master.pptx`, 'master.pptx')
  record('母版文字可见', master.includes('[母版] MASTER_TITLE_TEXT'))
  record('版式文字可见（带版式名）', master.includes('[版式: Title Slide] LAYOUT0_TEXT'))
  record('幻灯片正文仍在', master.includes('母版探针标题'))
  record('母版提示语被过滤', !master.includes('Click to edit Master'))
  record('母版层级提示语被过滤', !master.includes('Second level'))
  record('页码占位被过滤', !master.includes('‹#›'))
  record('母版行排在幻灯片之前', master.indexOf('[母版]') < master.indexOf('[幻灯片 1]'))
  const plain = await preview(`${W}/plain.pptx`, 'plain.pptx')
  record('无母版文字的 PPTX 不出母版行（回归红线）', !plain.includes('[母版]'))
  record('无版式文字的 PPTX 不出版式行（回归红线）', !plain.includes('[版式:'))
  record('普通 PPTX 正文仍在', plain.includes('普通幻灯片标题'))

  /* ---------- 3) DOCX OLE 嵌入对象 ---------- */
  const ole = await preview(`${W}/ole.docx`, 'ole.docx')
  record('OLE 嵌入对象：ProgID + 部件名 + 大小', ole.includes('[嵌入对象: Excel.Sheet.12 → oleObject1.bin (680 B)]'))
  record('DOCX 正文仍在', ole.includes('普通正文段落'))

  /* ---------- 4) DOCX 自定义 XML ---------- */
  record('自定义 XML 部件可见', ole.includes('[自定义XML] item1.xml:'))
  record('自定义 XML 内容可见', ole.includes('VALUE_PROBE'))

  /* ---------- 5) DOCX 文本框标记 ---------- */
  const txbx = await preview(`${V}/txbx.docx`, 'txbx.docx')
  record('文本框内容抽取维持', txbx.includes('box inner text TXBX_PROBE'))
  record('文本框标记可见', txbx.includes('[文本框]'))
  record('无 OLE 的 DOCX 不出嵌入对象行（回归红线）', !txbx.includes('[嵌入对象:'))
  record('空的自定义 XML 不出标记（回归红线）', !txbx.includes('[自定义XML]'))

  /* ---------- 6) XLSX 外部链接缓存值 ---------- */
  const ext = await preview(`${V}/extlink.xlsx`, 'extlink.xlsx')
  record('外部链接路径（旧口径不变）', ext.includes('[外部链接] [1] Sheet1 → https://other.example.com/finance/budget1.xlsx'))
  record('外部链接缓存值 1', ext.includes('(缓存值: A1=100)'))
  record('外部链接缓存值 2', ext.includes('(缓存值: A1=200)'))
  const arr = await preview(`${V}/array.xlsx`, 'array.xlsx')
  record('无外部链接部件不出行（回归红线）', !arr.includes('[外部链接]'))

  /* ---------- 7) 图表数据标签 / 图例 ---------- */
  const ch = await preview(`${W}/chart.xlsx`, 'chart.xlsx')
  record('数据标签 + 图例位置', ch.includes('[图表标签] 数据标签: 数值 · 图例: 底部'))
  record('图表系列不受影响', ch.includes('[图表系列] 销售额: 1月=120, 2月=150, 3月=180'))
  const plainCh = await preview(`${W}/plainchart.xlsx`, 'plainchart.xlsx')
  record('无数据标签无图例的图表不出这行（回归红线）', !plainCh.includes('[图表标签]'))
  record('图表标题仍在', plainCh.includes('[图表: 无图例探针图]'))

  console.log(`phase4w e2e: ${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails ? 1 : 0)
}
main().catch((e) => { console.error('ERROR', e); child.kill(); process.exit(1) })

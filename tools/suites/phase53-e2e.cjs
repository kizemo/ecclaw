// phase53 端到端：DOCX 页眉页脚类型·页码格式行号 / XLSX 打印语义·表对象·富文本·视图 / PDF 语言·显示偏好
// 用法: node phase53-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const P53 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase53')
const P52 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase52')
const P50 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase50')
const V = require('../lib/suite-paths.cjs').FIXTURES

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
  const name = 'ecclaw-phase53-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase53-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) DOCX 页眉页脚类型 ---------- */
  const hd = await preview(`${P53}/hdrtypes.docx`, 'hdrtypes.docx')
  record('DOCX 首页页眉带类型标注', hd.includes('[页眉(首页)] 首页页眉'))
  record('DOCX 偶数页页眉带类型标注', hd.includes('[页眉(偶数页)] 偶数页页眉'))
  record('DOCX 页眉页脚开关行', hd.includes('[页眉页脚] 首页不同 · 奇偶页不同'))

  /* ---------- 2) DOCX 页码格式 / 行号 ---------- */
  const pg = await preview(`${P53}/pgnum.docx`, 'pgnum.docx')
  record('页码格式出行', pg.includes('[页码格式] 起始3 · 格式小写罗马'))
  record('行号出行', pg.includes('[行号] 每页连续'))

  /* ---------- 3) XLSX 打印区域 / 打印标题 ---------- */
  const pa = await preview(`${P53}/printarea.xlsx`, 'printarea.xlsx')
  record('打印区域出行', pa.includes('[打印区域] PRINT!$A$1:$D$3'))
  record('打印标题出行', pa.includes('[打印标题] 行标题=PRINT!$1:$1 · 列标题=PRINT!$A:$A'))

  /* ---------- 4) XLSX 隐藏定义名降噪 ---------- */
  const pt = await preview(`${P50}/prot.xlsx`, 'prot.xlsx')
  record('隐藏 _FilterDatabase 不再进定义名称', !pt.includes('_FilterDatabase'))

  /* ---------- 5) XLSX 表对象属性 ---------- */
  const tp = await preview(`${P53}/tableprops.xlsx`, 'tableprops.xlsx')
  record('表对象属性行', tp.includes('[表格属性] 样式 TableStyleMedium2') && tp.includes('汇总1行'))

  /* ---------- 6) XLSX 富文本 ---------- */
  const rt = await preview(`${V}/probe4n/n9-richtext.xlsx`, 'n9-richtext.xlsx')
  record('富文本分段标记', rt.includes('[富文本: 加粗加粗部分/普通部分]'))

  /* ---------- 7) XLSX 视图扩展 ---------- */
  const zm = await preview(`${P53}/zoom.xlsx`, 'zoom.xlsx')
  record('视图缩放/网格线/选区', zm.includes('[视图] 缩放150% · 隐藏网格线'))

  /* ---------- 8) PDF 语言 + 显示偏好 ---------- */
  const cn = await preview(`${V}/cn.pdf`, 'cn.pdf')
  record('PDF 文档语言', cn.includes('[文档语言] zh-CN'))
  record('PDF 显示偏好', cn.includes('[显示偏好] 显示标题栏'))

  /* ---------- 9) 红线 ---------- */
  const md = await preview(`${V}/markdown.docx`, 'markdown.docx')
  record('红线 · 无开关 DOCX 不出页眉页脚行', !md.includes('[页眉页脚]'))
  const tc = await preview(`${P52}/tabcolor.xlsx`, 'tabcolor.xlsx')
  record('红线 · 无打印名不出打印区域行', !tc.includes('[打印区域]'))
  record('红线 · 默认选区 A1 不出行', !tc.includes('选中 A1'))

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => { console.error(e); child.kill(); process.exit(1) })
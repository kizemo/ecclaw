// phase54 端到端：XLSX 条件格式语义·筛选条件 / DOCX·PPTX 表格样式 / PDF 显示模式·标注子类型
// 用法: node phase54-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const P54 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase54')
const V = require('../lib/suite-paths.cjs').FIXTURES

const child = spawn(process.execPath, [script], {
  env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: bridgeFile },
  stdio: ['pipe', 'pipe', 'pipe']
})
let out = ''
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
// 顺序要紧：先挂累积监听器，再挂 pump —— 否则早到的 chunk 会被漏掉
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => { out += c; pump() })
child.stderr.setEncoding('utf8')
child.stderr.on('data', (c) => process.stderr.write(`[stderr] ${c}`))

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
  const name = 'ecclaw-phase54-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase54-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) XLSX 条件格式规则语义 ---------- */
  const cf = await preview(`${V}/colors.xlsx`, 'colors.xlsx')
  record('条件格式 · 数值比较', cf.includes('[条件格式]') && cf.includes('大于100'))
  record('条件格式 · 文本包含', cf.includes('包含"急"'))
  record('条件格式 · 命中即停', cf.includes('(命中即停)'))
  const rc = await preview(`${V}/rangecf.xlsx`, 'rangecf.xlsx')
  record('条件格式 · 排名/均值/重复唯一', rc.includes('前2名') && rc.includes('高于均值') && rc.includes('重复值') && rc.includes('唯一值'))
  const px = await preview(`${V}/probe-exp.xlsx`, 'probe-exp.xlsx')
  record('条件格式 · 公式', px.includes('公式='))

  /* ---------- 2) XLSX 自动筛选条件 ---------- */
  const fc = await preview(`${P54}/filtercond.xlsx`, 'filtercond.xlsx')
  record('筛选条件 · 自定义比较', fc.includes('[筛选条件]') && fc.includes('大于100'))
  record('筛选条件 · 值集合', fc.includes('属于alice|bob'))

  /* ---------- 3) DOCX 表格样式 ---------- */
  const ts = await preview(`${P54}/tblstyle.docx`, 'tblstyle.docx')
  record('DOCX 表格样式行', ts.includes('[表格样式] TableGrid'))
  record('DOCX tblLook 开关', ts.includes('首行') && ts.includes('带状行'))

  /* ---------- 4) PPTX 表格样式 ---------- */
  const ps = await preview(`${V}/struct4k.pptx`, 'struct4k.pptx')
  record('PPTX 表格样式行', ps.includes('[表格样式] 首行 · 带状行'))

  /* ---------- 5) PDF 打开显示模式 ---------- */
  const ol = await preview(`${V}/outlined.pdf`, 'outlined.pdf')
  record('PDF 显示模式 大纲', ol.includes('[显示模式] 大纲'))
  const fs2 = await preview(`${P54}/fullscreen.pdf`, 'fullscreen.pdf')
  record('PDF 显示模式 全屏', fs2.includes('[显示模式] 全屏'))

  /* ---------- 6) PDF 标注子类型 ---------- */
  const an = await preview(`${P54}/annot.pdf`, 'annot.pdf')
  record('PDF 标注 高亮', an.includes('[标注(alice): 高亮 · review me]'))
  record('PDF 标注 下划线', an.includes('[标注(bob): 下划线 · keep this]'))
  record('PDF 标注 删除线', an.includes('[标注: 删除线 · obsolete]'))

  /* ---------- 7) 红线 ---------- */
  const cn = await preview(`${V}/cn.pdf`, 'cn.pdf')
  record('红线 · 无 PageMode 不出显示模式行', !cn.includes('[显示模式]'))
  record('红线 · 非标注子类型不出标注行', !cn.includes('[标注'))
  const tc = await preview(`${V}/phase52/tabcolor.xlsx`, 'tabcolor.xlsx')
  record('红线 · 无 CF 不出条件格式行', !tc.includes('[条件格式]'))
  record('红线 · 无筛选条件不出筛选条件行', !tc.includes('[筛选条件]'))

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => { console.error(e); child.kill(); process.exit(1) })

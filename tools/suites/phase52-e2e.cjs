// phase52 端到端：DOCX 主题 / XLSX 主题 / PPTX 幻灯片尺寸 / PPTX 隐藏页
//                XLSX 标签色·行分组 / XLSX 内嵌图片 / PDF 标记信息·页标签
// 用法: node phase52-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const P52 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase52')
const P49 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase49')
const P51 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase51')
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
  const name = 'ecclaw-phase52-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase52-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) DOCX 主题 ---------- */
  const td = await preview(`${P52}/theme.docx`, 'theme.docx')
  record('DOCX 主题出配色', td.includes('[主题] 配色') && td.includes('强调1 4F81BD'))
  record('DOCX 主题出标题/正文字体', td.includes('字体 标题 Calibri / 正文 Cambria'))

  /* ---------- 2) XLSX 主题 ---------- */
  const tx = await preview(`${P52}/theme.xlsx`, 'theme.xlsx')
  record('XLSX 主题出配色', tx.includes('[主题] 配色') && tx.includes('强调1 4F81BD'))
  record('XLSX 主题出标题/正文字体', tx.includes('字体 标题 Cambria / 正文 Calibri'))

  /* ---------- 3) PPTX 幻灯片尺寸 ---------- */
  const s169 = await preview(`${P52}/size169.pptx`, 'size169.pptx')
  record('16:9 尺寸报比例', s169.includes('[幻灯片尺寸] 33.87×19.05cm(16:9)'))
  const tr = await preview(`${P51}/trans.pptx`, 'trans.pptx')
  record('4:3 尺寸报比例', tr.includes('[幻灯片尺寸] 25.4×19.05cm(4:3)'))

  /* ---------- 4) PPTX 隐藏页 ---------- */
  const hid = await preview(`${P52}/hidden.pptx`, 'hidden.pptx')
  record('隐藏页出标记', hid.includes('[幻灯片 2(隐藏)]'))
  record('可见页不出隐藏标记', hid.includes('[幻灯片 1]') && !hid.includes('[幻灯片 1(隐藏)]'))

  /* ---------- 5) XLSX 标签色 + 行分组 ---------- */
  const tc = await preview(`${P52}/tabcolor.xlsx`, 'tabcolor.xlsx')
  record('标签色出行', tc.includes('[标签色] FF0000'))
  record('行分组按级别归并行段', tc.includes('[行分组] 级别1 行2-5 · 级别2 行7'))

  /* ---------- 6) XLSX 内嵌图片 ---------- */
  const ti = await preview(`${P52}/image.xlsx`, 'image.xlsx')
  record('内嵌图片出行', ti.includes('[图片: image1.png'))

  /* ---------- 7) PDF 标记信息 + 页标签 ---------- */
  const cn = await preview(`${V}/cn.pdf`, 'cn.pdf')
  record('已标记 PDF 出标记信息行', cn.includes('[标记信息] 已标记'))
  const lb = await preview(`${P52}/labels.pdf`, 'labels.pdf')
  record('页标签出行', lb.includes('[页标签] 第1页=i · 第2页=ii'))

  /* ---------- 8) 红线 ---------- */
  const md = await preview(`${V}/markdown.docx`, 'markdown.docx')
  record('红线 · 无主题 DOCX 不出主题行', !md.includes('[主题]'))
  const dk = await preview(`${V}/deck.pptx`, 'deck.pptx')
  record('红线 · 无 sldSz 的 PPTX 不出尺寸行', !dk.includes('[幻灯片尺寸]'))
  record('红线 · 无隐藏页不出隐藏标记', !dk.includes('(隐藏)'))
  const combo = await preview(`${P49}/combo_full.xlsx`, 'combo49.xlsx')
  record('红线 · 无标签色不出标签色行', !combo.includes('[标签色]'))
  record('红线 · 无行分组不出行分组行', !combo.includes('[行分组]'))
  const dm = await preview(`${V}/dummy.pdf`, 'dummy.pdf')
  record('红线 · 未标记 PDF 不出标记信息行', !dm.includes('[标记信息]'))
  record('红线 · 无页标签 PDF 不出页标签行', !dm.includes('[页标签]'))

  console.log(`phase52 e2e: ${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails ? 1 : 0)
}
main().catch((e) => { console.error('ERROR', e); child.kill(); process.exit(1) })

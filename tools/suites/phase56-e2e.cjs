// phase56 端到端：DOCX 正文段落格式行尾标记 [段落格式: …]
// 用法: node phase56-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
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
  const name = 'ecclaw-phase56-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase56-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) para.docx 各标记逐条 ---------- */
  const para = await preview(`${V}/phase56/para.docx`, 'para.docx')
  const lines = para.split('\n')
  const hasLine = (l) => lines.includes(l)
  record('对齐标记 · 居中/右对齐/两端对齐',
    hasLine('本段居中 [段落格式: 居中]') &&
    hasLine('本段右对齐 [段落格式: 右对齐]') &&
    hasLine('本段两端对齐 一二三四五六七八九十 一二三四五六七八九十 [段落格式: 两端对齐]'))
  record('缩进标记 · 左/右/首行/悬挂（twips→cm 去尾零）',
    hasLine('左缩进1cm 右缩进0.5cm 首行缩进1.5cm [段落格式: 左缩进1cm · 右缩进0.5cm · 首行缩进1.5cm]') &&
    hasLine('悬挂缩进段:左2cm 首行-1cm [段落格式: 左缩进2cm · 悬挂缩进1cm]'))
  record('间距行距标记 · pt/倍/固定/按行',
    hasLine('段前12pt 段后6pt 行距1.5倍 [段落格式: 段前12pt · 段后6pt · 行距1.5倍]') &&
    hasLine('固定行距20pt [段落格式: 固定行距20pt]') &&
    hasLine('按行距:前1.5行 后0.5行(中文 Word beforeLines/afterLines) [段落格式: 段前1.5行 · 段后0.5行]'))

  /* ---------- 2) 负例：默认对齐与范围外轴不出标记 ---------- */
  record('负例 · jc:left 与范围外轴（tabs/contextualSpacing/textAlignment）不出标记',
    hasLine('本段显式左对齐') &&
    hasLine('关闭段间自动对齐 contextualSpacing') &&
    hasLine('行中文本对齐 textAlignment=center') &&
    hasLine('制表位段 居中列 右对齐列'), para.includes('[段落格式: 左对齐') ? '误出左对齐标记' : '')

  /* ---------- 3) ctrl56.docx 逐字不变红线 ---------- */
  const ctrl = await preview(`${V}/phase56/ctrl56.docx`, 'ctrl56.docx')
  record('红线 · 无直接格式夹具 ctrl56 不含 [段落格式', !ctrl.includes('[段落格式'))
  record('红线 · ctrl56 表格行逐字不变', ctrl.includes('| h1 | h2 |') && ctrl.includes('| a | b |'))

  /* ---------- 4) fmtrev.docx 连带：只多出 jc:center 一处 ---------- */
  const fmt = await preview(`${V}/phase50/fmtrev.docx`, 'fmtrev.docx')
  record('fmtrev · 唯一标记=[段落格式: 居中] 且旧 [格式修订] 行不变',
    (fmt.match(/\[段落格式/g) || []).length === 1 &&
    fmt.includes('[段落格式: 居中]') &&
    fmt.includes('[格式修订+carol(2026-11-03T10:00:00Z): 左对齐 → 居中]') &&
    !fmt.includes('[段落格式: 左对齐'), `count=${(fmt.match(/\[段落格式/g) || []).length}`)

  /* ---------- 5) 页眉/表格/其他格式不受影响 ---------- */
  const hdr = await preview(`${V}/phase53/hdrtypes.docx`, 'hdrtypes.docx')
  const hdrLines = hdr.split('\n').filter((l) => l.startsWith('[页眉') || l.startsWith('[页脚'))
  record('页眉/页脚行无段落格式标记', hdrLines.length > 0 && !hdrLines.some((l) => l.includes('[段落格式')))
  const sect = await preview(`${V}/phase50/sect.docx`, 'sect.docx')
  record('既有 DOCX 夹具 sect 不误出标记', !sect.includes('[段落格式'))
  const theme = await preview(`${V}/phase52/theme.docx`, 'theme.docx')
  record('既有 DOCX 夹具 theme 不误出标记', !theme.includes('[段落格式'))
  const hp = await preview(`${V}/phase52/hidden.pptx`, 'hidden.pptx')
  record('PPTX 不受影响（无 [段落格式）', !hp.includes('[段落格式'))

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => { console.error(e); child.kill(); process.exit(1) })

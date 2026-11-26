// phase4q 端到端验证：docProps/app.xml + custom.xml（工具面 / 抽取 / 界面）
// 用法: node phase4q-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'st4q')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const DOCX_INFO = '[文档信息] 标题: 季度报表 · 作者: 张三 · 应用: Microsoft Office Word · 公司: 星空科技 · 页数: 12 · 字数: 3456'
const DOCX_CUSTOM = '[自定义属性] 项目编号: PRJ-2026-0417 · 密级: 内部公开'
const XLSX_INFO = '[文档信息] 应用: Microsoft Excel · 公司: 远航'
const XLSX_CUSTOM = '[自定义属性] 数据口径: 含税价'
const PPTX_INFO = '[文档信息] 应用: Microsoft PowerPoint'
const PPTX_CUSTOM = '[自定义属性] 客户名称: 示例客户A'

/* ---------------- CDP ---------------- */
async function findAppTarget() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes('out/renderer/index.html'))
      if (t) return t
    } catch {}
    await sleep(500)
  }
  throw new Error('CDP 主应用目标未就绪')
}
function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.onopen = () => resolve(ws)
    ws.onerror = (e) => reject(new Error(`ws error: ${e.message ?? 'unknown'}`))
  })
}
function cdpClient(ws) {
  let id = 0
  const pending = new Map()
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
  }
  const raw = (method, params) => new Promise((resolve) => {
    const mid = ++id
    pending.set(mid, resolve)
    ws.send(JSON.stringify({ id: mid, method, params: params ?? {} }))
  })
  const evaluate = (expression) => raw('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }).then((r) => {
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    return r.result?.result?.value
  })
  return { evaluate, raw }
}

/* ---------------- MCP 客户端 ---------------- */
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
  const payload = { 'jsonrpc': '2.0', id, method }
  if (params) payload.params = params
  child.stdin.write(`${JSON.stringify(payload)}\n`)
  return new Promise((resolve) => {
    const to = setTimeout(() => {
      if (waiters.delete(id)) resolve({ result: { content: [{ text: 'TIMEOUT-90s' }], isError: true } })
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
    let msg
    try { msg = JSON.parse(line) } catch { continue }
    const w = waiters.get(msg.id)
    if (w) { waiters.delete(msg.id); w(msg) }
  }
}
const timer = setInterval(pump, 50)
function payload(msg) {
  const text = (msg.result?.content ?? []).map((c) => c.text).join('\n')
  if (msg.result?.isError) throw new Error(`工具报错：${text}`)
  try { return JSON.parse(text) } catch { return text }
}
async function call(name, args) {
  return payload(await send('tools/call', { name, arguments: args }))
}

/* ---------------- 断言 ---------------- */
const results = []
const record = (name, ok, detail) => {
  results.push({ name, ok, detail })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail}`)
}

/* ---------------- 夹具 ---------------- */
function prepareFixtures() {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  for (const n of ['s1.docx', 's4.docx', 's6.xlsx', 's7.pptx']) {
    fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase4q-' + n), fs.readFileSync(path.join(FIXTURE_DIR, n)))
  }
}
async function openAndReadText(app, fileName) {
  await app.evaluate(`(() => {
    const btn = [...document.querySelectorAll('button.link')].find(b => b.textContent.trim() === ${JSON.stringify(fileName)})
    if (btn) btn.click()
    return true
  })()`)
  let text = ''
  let meta = ''
  for (let i = 0; i < 40; i++) {
    meta = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-meta"]'); return el ? el.textContent.trim() : '' })()`))
    text = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-text"]'); return el ? el.textContent.trim() : '' })()`))
    if (text && meta) break
    await sleep(500)
  }
  return { text, meta }
}

;(async () => {
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase4q-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面 ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 抽取 ============ */
  prepareFixtures()

  const docx = await call('ecclaw_document_preview', { name: 'ecclaw-phase4q-s1.docx' })
  const docxLines = String(docx?.text ?? '').split('\n')
  record('DOCX · kind/docx 无错', docx?.kind === 'docx' && docx?.error === null, `kind=${docx?.kind} err=${docx?.error}`)
  record('DOCX · core+app 合一行且整行相等', docxLines[0] === DOCX_INFO, JSON.stringify(docxLines[0]))
  record('DOCX · 自定义属性单独一行', docxLines[1] === DOCX_CUSTOM, JSON.stringify(docxLines[1]))
  record('DOCX · 正文仍在元数据后', docxLines[2] === '正文一段', JSON.stringify(docxLines[2]))

  const xlsx = await call('ecclaw_document_preview', { name: 'ecclaw-phase4q-s6.xlsx' })
  const xlsxLines = String(xlsx?.text ?? '').split('\n')
  record('XLSX · kind/无错', xlsx?.kind === 'xlsx' && xlsx?.error === null, `kind=${xlsx?.kind} err=${xlsx?.error}`)
  record('XLSX · 文档信息整行相等', xlsxLines[0] === XLSX_INFO, JSON.stringify(xlsxLines[0]))
  record('XLSX · 自定义属性整行相等', xlsxLines[1] === XLSX_CUSTOM, JSON.stringify(xlsxLines[1]))
  record('XLSX · 元数据在工作表前', xlsxLines[2] === '[工作表 数据]', JSON.stringify(xlsxLines[2]))

  const pptx = await call('ecclaw_document_preview', { name: 'ecclaw-phase4q-s7.pptx' })
  const pptxLines = String(pptx?.text ?? '').split('\n')
  record('PPTX · kind/无错', pptx?.kind === 'pptx' && pptx?.error === null, `kind=${pptx?.kind} err=${pptx?.error}`)
  record('PPTX · 文档信息整行相等', pptxLines[0] === PPTX_INFO, JSON.stringify(pptxLines[0]))
  record('PPTX · 自定义属性整行相等', pptxLines[1] === PPTX_CUSTOM, JSON.stringify(pptxLines[1]))
  record('PPTX · 元数据在幻灯片前', pptxLines[2] === '[幻灯片 1]', JSON.stringify(pptxLines[2]))

  const plain = await call('ecclaw_document_preview', { name: 'ecclaw-phase4q-s4.docx' })
  const plainText = String(plain?.text ?? '')
  record('干净 DOCX · 无文档信息行', !plainText.includes('[文档信息]'), JSON.stringify(plainText))
  record('干净 DOCX · 无自定义属性行', !plainText.includes('[自定义属性]'), JSON.stringify(plainText))
  record('干净 DOCX · 首行仍是正文', plainText.split('\n')[0] === '正文一段', JSON.stringify(plainText.split('\n')[0]))

  /* ============ C. 界面 ============ */
  await app.raw('Page.reload', {})
  let navOk = false
  for (let i = 0; i < 40 && !navOk; i++) {
    navOk = await app.evaluate(`(() => {
      const btn = document.querySelector('[data-testid="act-files"]') || [...document.querySelectorAll('nav button')].find(b => b.textContent.trim() === '文件库')
      if (!btn) return false
      btn.click()
      return true
    })()`)
    if (!navOk) await sleep(500)
  }
  record('导航栏出现「文件库」入口', navOk, '')

  let listText = ''
  for (let i = 0; i < 40; i++) {
    listText = String(await app.evaluate(`document.body.innerText`))
    if (listText.includes('ecclaw-phase4q-s7.pptx')) break
    await sleep(500)
  }
  record('文件库列出 PPTX 夹具', listText.includes('ecclaw-phase4q-s7.pptx'), '')

  const ui = await openAndReadText(app, 'ecclaw-phase4q-s7.pptx')
  record('界面 meta 显示 PPTX 预览', /PPTX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示文档信息行（应用）', ui.text.includes(PPTX_INFO), ui.text.slice(0, 160))
  record('界面显示自定义属性行', ui.text.includes(PPTX_CUSTOM), ui.text.slice(0, 200))

  const fails = results.filter((r) => !r.ok).length
  const passes = results.length - fails
  console.log(`\n断言整体通过 = ${fails === 0}（${passes}/${results.length}）`)
  clearInterval(timer)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
})().catch((e) => {
  console.error('FATAL', e)
  clearInterval(timer)
  child.kill()
  process.exit(2)
})
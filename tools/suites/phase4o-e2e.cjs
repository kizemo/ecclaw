// phase4o 端到端验证：三格式 docProps/core.xml 元数据（工具面 / 抽取 / 界面）
// 用法: node phase4o-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = require('../lib/suite-paths.cjs').FIXTURES
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const DOCX_META = '[文档信息] 标题: 季度 & 年度报表 · 作者: 张三 · 修改人: 王五 · 修改时间: 2026-02-06T09:30:00Z'
const PPTX_META = '[文档信息] 标题: Q1 复盘'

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
const FIXTURES = ['s1.docx', 's2.pptx', 's3.xlsx', 'm4-defval.xlsx']
function prepareFixtures() {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  for (const n of FIXTURES) {
    const src = fs.existsSync(path.join(FIXTURE_DIR, 'st4o', n))
      ? path.join(FIXTURE_DIR, 'st4o', n)
      : path.join(FIXTURE_DIR, 'probe4o', n)
    fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase4o-' + n), fs.readFileSync(src))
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
    clientInfo: { name: 'ecclaw-phase4o-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面 ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 抽取 ============ */
  prepareFixtures()

  const docx = await call('ecclaw_document_preview', { name: 'ecclaw-phase4o-s1.docx' })
  const docxLines = String(docx?.text ?? '').split('\n')
  record('DOCX · kind/docx 无错', docx?.kind === 'docx' && docx?.error === null, `kind=${docx?.kind} err=${docx?.error}`)
  record('DOCX · 元数据整行相等', docxLines[0] === DOCX_META, JSON.stringify(docxLines[0]))
  record('DOCX · 正文仍在', docxLines.includes('正文'), JSON.stringify(docxLines))

  const pptx = await call('ecclaw_document_preview', { name: 'ecclaw-phase4o-s2.pptx' })
  const pptxLines = String(pptx?.text ?? '').split('\n')
  record('PPTX · kind/无错', pptx?.kind === 'pptx' && pptx?.error === null, `kind=${pptx?.kind} err=${pptx?.error}`)
  record('PPTX · 元数据整行相等（仅标题）', pptxLines[0] === PPTX_META, JSON.stringify(pptxLines[0]))
  record('PPTX · 元数据在幻灯片前', pptxLines[1] === '[幻灯片 1]', JSON.stringify(pptxLines[1]))
  record('PPTX · 幻灯片正文仍在', pptxLines.includes('幻灯片正文'), JSON.stringify(pptxLines))

  const xlsxPlain = await call('ecclaw_document_preview', { name: 'ecclaw-phase4o-s3.xlsx' })
  const xlsxPlainText = String(xlsxPlain?.text ?? '')
  record('XLSX · 无 core.xml 不输出文档信息', !xlsxPlainText.includes('[文档信息]'), JSON.stringify(xlsxPlainText))
  record('XLSX · 工作表仍在', xlsxPlainText.includes('[工作表 数据]'), '')

  const xlsxMeta = await call('ecclaw_document_preview', { name: 'ecclaw-phase4o-m4-defval.xlsx' })
  const xlsxMetaLines = String(xlsxMeta?.text ?? '').split('\n')
  record('XLSX · 元数据整行相等', xlsxMetaLines[0] === '[文档信息] 标题: 年度销售台账 · 作者: 李四 · 修改时间: 2026-03-01T10:00:00Z', JSON.stringify(xlsxMetaLines[0]))
  // 断言过期修正（phase4s）：新增文档级 [定义名称] 行后，工作表行不再紧邻元数据行
  // → 改成顺序断言：工作表行之前只允许文档级标记行（[文档信息]/[自定义属性]/[定义名称]）
  const xlsxWsIdx = xlsxMetaLines.indexOf('[工作表 数据]')
  record(
    'XLSX · 元数据在工作表前',
    xlsxWsIdx > 0 && xlsxMetaLines.slice(1, xlsxWsIdx).every((l) => /^\[(文档信息|自定义属性|定义名称)\]/.test(l)),
    JSON.stringify(xlsxMetaLines.slice(0, xlsxWsIdx + 1))
  )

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
    if (listText.includes('ecclaw-phase4o-s2.pptx')) break
    await sleep(500)
  }
  record('文件库列出 PPTX 夹具', listText.includes('ecclaw-phase4o-s2.pptx'), '')

  const ui = await openAndReadText(app, 'ecclaw-phase4o-s2.pptx')
  record('界面 meta 显示 PPTX 预览', /PPTX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示文档信息行', ui.text.includes('[文档信息] 标题: Q1 复盘'), ui.text.slice(0, 120))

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
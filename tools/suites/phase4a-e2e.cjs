// phase4a 端到端验证：DOCX 合并单元格（gridSpan / vMerge）→ Markdown 表格
// 用法: node phase4a-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = require('../lib/suite-paths.cjs').FIXTURES
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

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
  const merged = path.join(LIB_DIR, 'ecclaw-phase4a-合并.docx')
  fs.writeFileSync(merged, fs.readFileSync(path.join(FIXTURE_DIR, 'merged.docx')))
  return { merged }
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
    clientInfo: { name: 'ecclaw-phase4a-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 DOCX', /DOCX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 横向合并 gridSpan ============ */
  const fx = prepareFixtures()
  const doc = await call('ecclaw_document_preview', { name: path.basename(fx.merged) })
  const text = String(doc?.text ?? '')
  const lineOf = (needle) => text.split('\n').find((l) => l.includes(needle)) ?? ''
  record('合并夹具 → kind=docx', doc?.kind === 'docx', `kind=${doc?.kind}`)
  record('跨 2 列合并格 → 内容在首格、次格补空', text.includes('| 合并表头 | | 备注 |'), lineOf('合并表头'))
  record('整行跨 3 列 → | 合计 | | |', text.includes('| 合计 | | |'), lineOf('合计'))
  record('表头分隔行仍按 3 列', text.includes('| --- | --- | --- |'), lineOf('---'))
  record('合并后续行仍对齐 3 列（| | 杭州 | 80 |）', text.includes('| | 杭州 | 80 |'), lineOf('杭州'))
  record('gridSpan=0 视为 1 列', text.includes('| 无效跨度 | X | Y |'), lineOf('无效跨度'))

  /* ============ C. 纵向合并 vMerge ============ */
  record('vMerge restart 起始格内容保留', text.includes('| 华东 | 上海 | 100 |'), lineOf('华东 |'))
  record('vMerge 续格无内容 → 空（不重复上级内容）', text.includes('| | 杭州 | 80 |'), lineOf('杭州'))
  record('vMerge 续格自带文本不丢（fail-safe）', text.includes('| 华东(续) | 南京 | 60 |'), lineOf('华东(续)'))

  /* ============ D. 跨度上限 + 表格边界 ============ */
  const wide = lineOf('超宽')
  record('gridSpan=999 截到 32 格（33 个竖线）', (wide.match(/\|/g) ?? []).length === 33, `竖线数=${(wide.match(/\|/g) ?? []).length}`)
  const sepCount = text.split('\n').filter((l) => /^\| --- /.test(l)).length
  record('两个表格各出一行分隔线', sepCount === 2, `分隔行=${sepCount}`)
  record('表格前后段落保留', text.includes('合并单元格表格') && text.includes('大跨度表格') && text.includes('文档结束'), '')
  record('合并夹具预览不报错', doc?.error === null, String(doc?.error ?? ''))

  /* ============ E. 界面 ============ */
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
    if (listText.includes(path.basename(fx.merged))) break
    await sleep(500)
  }
  record('文件库列出合并夹具', listText.includes(path.basename(fx.merged)), '')

  const ui = await openAndReadText(app, path.basename(fx.merged))
  record('界面 meta 显示 DOCX 预览', /DOCX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示合并表头行', ui.text.includes('| 合并表头 | | 备注 |'), ui.text.slice(0, 80))

  const fails = results.filter((r) => !r.ok).length
  const passes = results.length - fails
  console.log(`\n断言整体通过 = ${fails === 0}（${passes}/${results.length}）`)
  console.log(JSON.stringify(results, null, 2))
  clearInterval(timer)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
})().catch((e) => {
  console.error('FATAL', e)
  clearInterval(timer)
  child.kill()
  process.exit(2)
})
// phase3y 端到端验证：XLSX 日期还原（读 styles.xml 的 numberFormat，序列号 → 日期）
// 用法: node phase3y-e2e.cjs <hostServerPath> <bridgeFile>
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
  const dates = path.join(LIB_DIR, 'ecclaw-phase3y-排期.xlsx')
  const dates1904 = path.join(LIB_DIR, 'ecclaw-phase3y-1904.xlsx')
  const plain = path.join(LIB_DIR, 'ecclaw-phase3y-报价表.xlsx')
  const docx = path.join(LIB_DIR, 'ecclaw-phase3y-报价单.docx')
  const pdf = path.join(LIB_DIR, 'ecclaw-phase3y-sample.pdf')
  fs.writeFileSync(dates, fs.readFileSync(path.join(FIXTURE_DIR, 'dates.xlsx')))
  fs.writeFileSync(dates1904, fs.readFileSync(path.join(FIXTURE_DIR, 'dates1904.xlsx')))
  fs.writeFileSync(plain, fs.readFileSync(path.join(FIXTURE_DIR, 'table.xlsx')))
  fs.writeFileSync(docx, fs.readFileSync(path.join(FIXTURE_DIR, 'quote.docx')))
  fs.writeFileSync(pdf, fs.readFileSync(path.join(FIXTURE_DIR, 'cn.pdf')))
  return { dates, dates1904, plain, docx, pdf }
}

/* ---------------- 界面：点开某个文件并等出文本预览 ---------------- */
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
  meta = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-meta"]'); return el ? el.textContent.trim() : '' })()`))
  return { text, meta }
}

;(async () => {
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase3y-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record(
    'document_preview 描述仍覆盖 XLSX',
    /XLSX/.test(docTool?.description ?? ''),
    String(docTool?.description ?? '').slice(0, 60)
  )
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 清单 ============ */
  const fx = prepareFixtures()
  const list = await call('ecclaw_document_preview', {})
  const arr = Array.isArray(list) ? list : []
  const kindOf = (p) => arr.find((i) => i.name === path.basename(p))?.kind
  record('清单里能认出日期夹具（kind=xlsx）', kindOf(fx.dates) === 'xlsx', JSON.stringify(arr.find((i) => i.name === path.basename(fx.dates)) ?? {}))
  record('清单里能认出 1904 夹具（kind=xlsx）', kindOf(fx.dates1904) === 'xlsx', '')

  /* ============ C. 日期还原 ============ */
  const doc = await call('ecclaw_document_preview', { name: path.basename(fx.dates) })
  const text = String(doc?.text ?? '')
  const line = (label) => text.match(new RegExp(`${label}[^\\n]*`))?.[0] ?? ''
  record('日期夹具 → kind=xlsx', doc?.kind === 'xlsx', `kind=${doc?.kind}`)
  record('有工作表分隔标记', text.includes('[工作表 排期]'), '')
  record('内置日期格式 14（m/d/yy）→ 3/15/23', text.includes('交期 | 3/15/23'), line('交期'))
  record('自定义格式 164（yyyy-mm-dd）→ 2023-03-15', text.includes('自定义格式 | 2023-03-15'), line('自定义格式'))
  record('日期+时分 22 → 3/15/23 13:30', text.includes('带时分 | 3/15/23 13:30'), line('带时分'))
  record('无样式纯数字不被误转（仍是 45000）', text.includes('纯数字 | 45000'), line('纯数字'))
  record('纯时分 20（h:mm）→ 12:00', text.includes('只有时分 | 12:00'), line('只有时分'))
  record('到秒 21（h:mm:ss）→ 12:30:00', text.includes('到秒 | 12:30:00'), line('到秒'))
  record('带日期样式的共享字符串不被转', text.includes('文本不转 | 交期文字'), line('文本不转'))
  record('只有年月 17（mmm-yy）→ Mar-23', text.includes('只有年月 | Mar-23'), line('只有年月'))
  record('时长格式 [h]:mm:ss → 36:00:00', text.includes('时长不转 | 36:00:00'), line('时长不转'))
  record('自定义非日期格式 165（0.00）→ 12.50', text.includes('自定义非日期 | 12.50'), line('自定义非日期'))
  record('日期夹具没有页概念（pageCount=null / pages=[]）', doc?.pageCount === null && Array.isArray(doc?.pages) && doc.pages.length === 0, '')
  record('日期夹具未标记截断', doc?.truncated === false, `truncated=${doc?.truncated}`)
  record('日期夹具预览不报错', doc?.error === null, String(doc?.error ?? ''))

  const doc1904 = await call('ecclaw_document_preview', { name: path.basename(fx.dates1904) })
  const t1904 = String(doc1904?.text ?? '')
  record('1904 历元：序列号 0 → 1/1/04', t1904.includes('1904 历元 | 1/1/04'), t1904.match(/1904 历元.*/)?.[0] ?? '')
  record('1904 历元：序列号 1 → 1/2/04', t1904.includes('第二天 | 1/2/04'), t1904.match(/第二天.*/)?.[0] ?? '')

  /* ============ D. 回归：没有日期的表不受影响 ============ */
  const plain = await call('ecclaw_document_preview', { name: path.basename(fx.plain) })
  const plainText = String(plain?.text ?? '')
  record('普通表数字仍是原样（A102 | 米白 | 58）', plainText.includes('A102 | 米白 | 58'), plainText.match(/A102.*/)?.[0] ?? '')
  record('普通表缺列补空仍在（合计 | | 58）', plainText.includes('合计 | | 58'), plainText.match(/合计.*/)?.[0] ?? '')
  const docx = await call('ecclaw_document_preview', { name: path.basename(fx.docx) })
  record('DOCX 预览不受影响', docx?.kind === 'docx' && String(docx?.text ?? '').includes('供应商报价单'), `kind=${docx?.kind}`)
  const pdf = await call('ecclaw_document_preview', { name: path.basename(fx.pdf) })
  record('PDF 预览不受影响', pdf?.kind === 'pdf' && String(pdf?.text ?? '').includes('报价单'), `kind=${pdf?.kind}`)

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
    if (listText.includes(path.basename(fx.dates))) break
    await sleep(500)
  }
  record('文件库列出日期夹具', listText.includes(path.basename(fx.dates)), '')
  record('日期夹具条目标了「XLSX 预览」', listText.includes('XLSX 预览'), '')

  const ui = await openAndReadText(app, path.basename(fx.dates))
  record('界面显示 XLSX 预览信息', /XLSX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示还原后的日期（2023-03-15）', ui.text.includes('2023-03-15'), ui.text.slice(0, 80))

  const fails = results.filter((r) => !r.ok).length
  const passes = results.length - fails
  console.log(`\n断言整体通过 = ${fails === 0}（${passes}/${results.length}）`)
  console.log(JSON.stringify(results, null, 2))
  clearInterval(timer)
  process.exit(fails === 0 ? 0 : 1)
})().catch((e) => {
  console.error('PHASE3Y-ERR', e && e.message)
  console.log(`\n断言整体通过 = false（${results.filter((r) => r.ok).length}/${results.length}）`)
  process.exit(1)
})

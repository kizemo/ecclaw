// phase4d 端到端验证：XLSX 科学计数法 / 分数格式渲染
// 用法: node phase4d-e2e.cjs <hostServerPath> <bridgeFile>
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
  const nums = path.join(LIB_DIR, 'ecclaw-phase4d-数字格式.xlsx')
  fs.writeFileSync(nums, fs.readFileSync(path.join(FIXTURE_DIR, 'nums.xlsx')))
  return { nums }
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
    clientInfo: { name: 'ecclaw-phase4d-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 XLSX', /XLSX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 科学计数法 / 分数 ============ */
  const fx = prepareFixtures()
  const doc = await call('ecclaw_document_preview', { name: path.basename(fx.nums) })
  const text = String(doc?.text ?? '')
  const line = (label) => text.split('\n').find((l) => l.startsWith(`${label} |`)) ?? ''
  const exact = (label, value) => line(label) === `${label} | ${value}`
  const detail = (label) => line(label)

  record('数字格式夹具 → kind=xlsx', doc?.kind === 'xlsx', `kind=${doc?.kind}`)
  record('0.00E+00 → 1.23E+04', exact('科学两位', '1.23E+04'), detail('科学两位'))
  record('单段格式负数 → -1.23E+04', exact('科学负数', '-1.23E+04'), detail('科学负数'))
  record('小数 → 1.23E-04', exact('科学小数', '1.23E-04'), detail('科学小数'))
  record('零 → 0.00E+00', exact('科学零', '0.00E+00'), detail('科学零'))
  record('##0.0E+0 → 12.3E+3', exact('科学一位', '12.3E+3'), detail('科学一位'))
  record('负段括号 → (1.23E+04)', exact('科学括号', '(1.23E+04)'), detail('科学括号'))
  record('内置 11 → 1.23E+04', exact('科学内置11', '1.23E+04'), detail('科学内置11'))
  record('内置 48 → 12.3E+3', exact('科学内置48', '12.3E+3'), detail('科学内置48'))

  record('# ?/? 带整数 → 2 1/2', exact('分数混合', '2 1/2'), detail('分数混合'))
  record('# ?/? 一半 → 0 1/2', exact('分数一半', '0 1/2'), detail('分数一半'))
  record('# ?/? 四分之三 → 0 3/4', exact('分数四分之三', '0 3/4'), detail('分数四分之三'))
  record('# ?/? 三分之一 → 0 1/3', exact('分数三分之一', '0 1/3'), detail('分数三分之一'))
  record('# ??/?? → 0 1/2', exact('分数两位', '0 1/2'), detail('分数两位'))
  record('?/? 无整数位 → 1/2', exact('纯分数', '1/2'), detail('纯分数'))
  record('?/? 带整数 → 3/2', exact('纯分数带整数', '3/2'), detail('纯分数带整数'))
  record('# ?/4 固定分母 → 0 1/4', exact('固定分母', '0 1/4'), detail('固定分母'))
  record('整数不补分数 → 2', exact('分数整数', '2'), detail('分数整数'))
  record('单段负数 → -2 1/2', exact('分数负数', '-2 1/2'), detail('分数负数'))
  record('负段显式负号 → -2 1/2', exact('分数负段', '-2 1/2'), detail('分数负段'))

  record('字面量 E 不当科学计数法 → E12.50', exact('字面量E', 'E12.50'), detail('字面量E'))
  record('字面量斜杠不当分数 → 保留原值 12.5', exact('字面量斜杠', '12.5'), detail('字面量斜杠'))
  record('分子放不下 → 回退原值 12.5', exact('分子放不下', '12.5'), detail('分子放不下'))
  record('数字格式夹具预览不报错', doc?.error === null, String(doc?.error ?? ''))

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
    if (listText.includes(path.basename(fx.nums))) break
    await sleep(500)
  }
  record('文件库列出数字格式夹具', listText.includes(path.basename(fx.nums)), '')

  const ui = await openAndReadText(app, path.basename(fx.nums))
  record('界面 meta 显示 XLSX 预览', /XLSX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示科学计数法与分数', ui.text.includes('1.23E+04') && ui.text.includes('2 1/2'), ui.text.slice(0, 120))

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

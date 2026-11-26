// phase4c 端到端验证：XLSX 格式段颜色 / 静态字体色与底色 / 条件格式
// 用法: node phase4c-e2e.cjs <hostServerPath> <bridgeFile>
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
  const colors = path.join(LIB_DIR, 'ecclaw-phase4c-颜色.xlsx')
  fs.writeFileSync(colors, fs.readFileSync(path.join(FIXTURE_DIR, 'colors.xlsx')))
  return { colors }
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
    clientInfo: { name: 'ecclaw-phase4c-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 XLSX', /XLSX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 格式段颜色 / 静态颜色 / 条件格式 ============ */
  const fx = prepareFixtures()
  const doc = await call('ecclaw_document_preview', { name: path.basename(fx.colors) })
  const text = String(doc?.text ?? '')
  const line = (label) => text.split('\n').find((l) => l.startsWith(`${label} |`)) ?? ''
  const exact = (label, value) => line(label) === `${label} | ${value}`
  const detail = (label) => line(label)

  record('颜色夹具 → kind=xlsx', doc?.kind === 'xlsx', `kind=${doc?.kind}`)
  record('[Red] 负段 → (1,234.50) [颜色:红]', exact('负数分段', '(1,234.50) [颜色:红]'), detail('负数分段'))
  record('同一格式的正数段不带颜色', exact('正数同段', '1,234.50'), detail('正数同段'))
  record('[Blue]0.00 → 12.50 [颜色:蓝]', exact('蓝字格式', '12.50 [颜色:蓝]'), detail('蓝字格式'))
  record('[Color10] → 7 [颜色:Color10]', exact('调色板', '7 [颜色:Color10]'), detail('调色板'))
  record('文本第 4 段 [Blue]@ → 备注 [颜色:蓝]', exact('文本蓝', '备注 [颜色:蓝]'), detail('文本蓝'))
  record('静态字体色 → 100 [颜色:红]', exact('静态红字', '100 [颜色:红]'), detail('静态红字'))
  record('静态填充 → 200 [底色:黄]', exact('静态黄底', '200 [底色:黄]'), detail('静态黄底'))
  record('非基础色输出 hex → 300 [颜色:#9C0006]', exact('深红字', '300 [颜色:#9C0006]'), detail('深红字'))
  record('theme 色不猜 → 400 无标记', exact('主题色不报', '400'), detail('主题色不报'))

  record('条件格式 cellIs > 100 → 字体+底色', exact('条件大于', '150 [颜色:#9C0006;底色:#FFC7CE]'), detail('条件大于'))
  record('条件不满足不加色 → 50', exact('条件不大于', '50'), detail('条件不大于'))
  record('containsText 急 → 加急订单 [颜色:红]', exact('条件包含急', '加急订单 [颜色:红]'), detail('条件包含急'))
  record('between 1–10 → 5 [颜色:蓝;底色:黄]', exact('条件区间', '5 [颜色:蓝;底色:黄]'), detail('条件区间'))
  record('stopIfTrue 截断低优先级规则 → 只有深红底粉', exact('停用规则', '200 [颜色:#9C0006;底色:#FFC7CE]'), detail('停用规则'))
  record('colorScale 图形规则跳过 → 42 无标记', exact('图形规则忽略', '42'), detail('图形规则忽略'))
  record('文本 cellIs equal "OK" → OK [颜色:红]', exact('文本条件等于', 'OK [颜色:红]'), detail('文本条件等于'))
  record('文本 cellIs equal 不命中 → NO 无标记', exact('文本条件不等', 'NO'), detail('文本条件不等'))
  record('颜色夹具预览不报错', doc?.error === null, String(doc?.error ?? ''))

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
    if (listText.includes(path.basename(fx.colors))) break
    await sleep(500)
  }
  record('文件库列出颜色夹具', listText.includes(path.basename(fx.colors)), '')

  const ui = await openAndReadText(app, path.basename(fx.colors))
  record('界面 meta 显示 XLSX 预览', /XLSX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示颜色标记（[颜色:红]）', ui.text.includes('[颜色:红]') && ui.text.includes('[底色:黄]'), ui.text.slice(0, 120))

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
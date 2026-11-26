// phase4g 端到端验证：XLSX 区间级条件格式（top10 / aboveAverage / duplicateValues / uniqueValues）
// 用法: node phase4g-e2e.cjs <hostServerPath> <bridgeFile>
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
  const rangecf = path.join(LIB_DIR, 'ecclaw-phase4g-区间条件格式.xlsx')
  fs.writeFileSync(rangecf, fs.readFileSync(path.join(FIXTURE_DIR, 'rangecf.xlsx')))
  return { rangecf }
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
    clientInfo: { name: 'ecclaw-phase4g-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 XLSX', /XLSX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 区间级条件格式抽取 ============ */
  const fx = prepareFixtures()
  const doc = await call('ecclaw_document_preview', { name: path.basename(fx.rangecf) })
  const text = String(doc?.text ?? '')
  const line = (label) => text.split('\n').find((l) => l.startsWith(`${label} |`)) ?? ''
  const exact = (label, value) => line(label) === `${label} | ${value}`
  const detail = (label) => line(label)

  record('区间条件夹具 → kind=xlsx', doc?.kind === 'xlsx', `kind=${doc?.kind}`)

  record('top10 前 2 名 → 50 [颜色:红]', exact('前二丁', '50 [颜色:红]'), detail('前二丁'))
  record('top10 未进前 2 → 30 无标记', exact('前二乙', '30'), detail('前二乙'))
  record('top10 前 25% → 4 [颜色:蓝]', exact('百分丁', '4 [颜色:蓝]'), detail('百分丁'))
  record('top10 前 25% 未命中 → 3 无标记', exact('百分丙', '3'), detail('百分丙'))
  record('top10 后 1 名 → 1 [颜色:绿]', exact('倒一甲', '1 [颜色:绿]'), detail('倒一甲'))
  record('top10 后 1 名未命中 → 2 无标记', exact('倒一乙', '2'), detail('倒一乙'))
  record('top10 rank > 个数 → 全部命中', exact('超rank丙', '9 [颜色:#7030A0]'), detail('超rank丙'))

  record('aboveAverage 高于均值 → 40 [颜色:#800080]', exact('高于丁', '40 [颜色:#800080]'), detail('高于丁'))
  record('aboveAverage 等于均值不命中 → 30 无标记', exact('高于丙', '30'), detail('高于丙'))
  record('aboveAverage + equalAverage → 30 [颜色:#ED7D31]', exact('等于丙', '30 [颜色:#ED7D31]'), detail('等于丙'))
  record('aboveAverage 低于均值 → 10 [颜色:#008080]', exact('低于甲', '10 [颜色:#008080]'), detail('低于甲'))
  record('aboveAverage 低于均值未命中 → 30 无标记', exact('低于丙', '30'), detail('低于丙'))
  record('aboveAverage stdDev 超 1σ → 50 [颜色:#808080]', exact('标准戊', '50 [颜色:#808080]'), detail('标准戊'))
  record('aboveAverage stdDev 1σ 内 → 40 无标记', exact('标准丁', '40'), detail('标准丁'))
  record('aboveAverage 单值范围不命中 → 7 无标记', exact('单值甲', '7'), detail('单值甲'))

  record('duplicateValues 重复项 → 甲 [颜色:品红]', exact('重复甲', '甲 [颜色:品红]'), detail('重复甲'))
  record('duplicateValues 唯一项不命中 → 乙 无标记', exact('重复乙', '乙'), detail('重复乙'))
  record('uniqueValues 唯一项 → 丁 [颜色:#8B4513]', exact('唯一丙', '丁 [颜色:#8B4513]'), detail('唯一丙'))
  record('uniqueValues 重复项不命中 → 丙 无标记', exact('唯一甲', '丙'), detail('唯一甲'))
  record('数字 5 与文本 "5" 不同类 → 5 无标记', exact('类型甲', '5'), detail('类型甲'))
  record('多区域 sqref 每段独立 → 戊 无标记', exact('多区甲', '戊'), detail('多区甲'))

  record('区间条件夹具预览不报错', doc?.error === null, String(doc?.error ?? ''))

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
    if (listText.includes(path.basename(fx.rangecf))) break
    await sleep(500)
  }
  record('文件库列出区间条件夹具', listText.includes(path.basename(fx.rangecf)), '')

  const ui = await openAndReadText(app, path.basename(fx.rangecf))
  record('界面 meta 显示 XLSX 预览', /XLSX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示区间条件格式标记', ui.text.includes('[颜色:红]') && ui.text.includes('[颜色:品红]'), ui.text.slice(0, 120))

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

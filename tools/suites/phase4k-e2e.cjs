// phase4k 端到端验证：PPTX 结构保真（表格列关系 / 演讲者备注 / 图片 alt）
// 用法: node phase4k-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = require('../lib/suite-paths.cjs').FIXTURES
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// 期望：整行相等（NFKC 归一化后中文全角标点会变成半角）
const EXPECT = [
  '[幻灯片 1]',
  '季度经营回顾 [占位符: 标题]',
  '要点说明 [占位符: 对象]',
  // phase54：表格前多一行 a:tblPr 排版开关（首行 / 带状行）
  '[表格样式] 首行 · 带状行',
  '| 季度 | 指标(合并两列) | |',
  '| --- | --- | --- |',
  '| Q1 | 营收 | 同比 |',
  '| | 120 | +8% |',
  '[图片: 营收趋势折线图 (2.92×2.92cm · 1×1px · 1DPI)]',
  '[备注] 这页先讲整体营收,再看明细。 第二行备注',
  '',
  '[幻灯片 2]',
  '第二条要点 [占位符: 对象]',
  '[表格样式] 首行 · 带状行',
  '| 项目 | 数值 |',
  '| --- | --- |',
  '| 甲 | 1 |',
  '[备注] 补充说明'
]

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
  const pptx = path.join(LIB_DIR, 'ecclaw-phase4k-struct.pptx')
  fs.writeFileSync(pptx, fs.readFileSync(path.join(FIXTURE_DIR, 'struct4k.pptx')))
  return { pptx }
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
    clientInfo: { name: 'ecclaw-phase4k-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 PPTX', /PPTX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 结构抽取 ============ */
  const fx = prepareFixtures()
  const doc = await call('ecclaw_document_preview', { name: path.basename(fx.pptx) })
  const text = String(doc?.text ?? '')
  const lines = text.split('\n')

  record('PPTX 夹具 → kind=pptx', doc?.kind === 'pptx', `kind=${doc?.kind}`)
  record('PPTX 夹具预览不报错', doc?.error === null, String(doc?.error ?? ''))

  EXPECT.forEach((want, i) => {
    record(`第 ${i + 1} 行 → ${JSON.stringify(want)}`, lines[i] === want, JSON.stringify(lines[i] ?? '<missing>'))
  })
  record('PPTX 行数 = 18', lines.length === EXPECT.length, `行数=${lines.length}`)

  /* ---- 负向 ---- */
  record('负向 · 不残留 NUL 哨兵', !text.includes(String.fromCharCode(0)), '')
  record('负向 · 不含制表符', !text.includes('\t'), '')
  record(
    '负向 · 表格是 markdown 结构（表头 + 分隔行 + 数据行）',
    lines.includes('| 季度 | 指标(合并两列) | |') &&
      lines.includes('| --- | --- | --- |') &&
      lines.includes('| Q1 | 营收 | 同比 |'),
    ''
  )
  record(
    '负向 · 合并格补空后列位对齐（每行 4 个竖线）',
    lines.filter((l) => l.startsWith('| ')).slice(0, 4).every((l) => (l.match(/\|/g) ?? []).length === 4),
    ''
  )
  record(
    '负向 · 纵向合并的续格为空（内容留在起始行）',
    lines.includes('| | 120 | +8% |') && !lines.includes('| Q1 | 120 | +8% |'),
    ''
  )
  record(
    '负向 · 备注落在页内末尾且两页都有',
    lines.includes('[备注] 这页先讲整体营收,再看明细。 第二行备注') &&
      lines.includes('[备注] 补充说明') &&
      lines.indexOf('[备注] 补充说明') === lines.length - 1,
    ''
  )
  record('负向 · 页码占位符的域文字不混进正文', !lines.some((l) => l.trim() === '1' || l.trim() === '2'), '')
  record(
    '负向 · 没有 alt 的图片不产生噪音行',
    lines.includes('[图片: 营收趋势折线图 (2.92×2.92cm · 1×1px · 1DPI)]') && lines.filter((l) => l.startsWith('[图片:')).length === 1,
    ''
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
    if (listText.includes(path.basename(fx.pptx))) break
    await sleep(500)
  }
  record('文件库列出 PPTX 夹具', listText.includes(path.basename(fx.pptx)), '')

  const ui = await openAndReadText(app, path.basename(fx.pptx))
  record('界面 meta 显示 PPTX 预览', /PPTX · 文本预览/.test(ui.meta), ui.meta)
  record(
    '界面显示表格列关系',
    ui.text.includes('| 季度 | 指标(合并两列) | |') && ui.text.includes('| Q1 | 营收 | 同比 |'),
    ui.text.slice(0, 120)
  )
  record(
    '界面显示演讲者备注与图片 alt',
    ui.text.includes('[备注] 补充说明') && ui.text.includes('[图片: 营收趋势折线图 (2.92×2.92cm · 1×1px · 1DPI)]'),
    ui.text.slice(0, 120)
  )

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

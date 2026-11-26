// phase3z 端到端验证：XLSX 照搬 Excel 显示样式 + DOCX 表格转 Markdown
// 用法: node phase3z-e2e.cjs <hostServerPath> <bridgeFile>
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
  const formats = path.join(LIB_DIR, 'ecclaw-phase3z-格式.xlsx')
  const markdown = path.join(LIB_DIR, 'ecclaw-phase3z-表格.docx')
  const dates = path.join(LIB_DIR, 'ecclaw-phase3z-排期.xlsx')
  const plain = path.join(LIB_DIR, 'ecclaw-phase3z-报价表.xlsx')
  fs.writeFileSync(formats, fs.readFileSync(path.join(FIXTURE_DIR, 'formats.xlsx')))
  fs.writeFileSync(markdown, fs.readFileSync(path.join(FIXTURE_DIR, 'markdown.docx')))
  fs.writeFileSync(dates, fs.readFileSync(path.join(FIXTURE_DIR, 'dates.xlsx')))
  fs.writeFileSync(plain, fs.readFileSync(path.join(FIXTURE_DIR, 'table.xlsx')))
  return { formats, markdown, dates, plain }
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
    clientInfo: { name: 'ecclaw-phase3z-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 XLSX', /XLSX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. XLSX 数字/日期显示样式 ============ */
  const fx = prepareFixtures()
  const doc = await call('ecclaw_document_preview', { name: path.basename(fx.formats) })
  const text = String(doc?.text ?? '')
  const line = (label) => text.match(new RegExp(`${label}[^\\n]*`))?.[0] ?? ''
  record('格式夹具 → kind=xlsx', doc?.kind === 'xlsx', `kind=${doc?.kind}`)
  record('千分位 #,##0.00 → 1,234,567.89', text.includes('千分位 | 1,234,567.89'), line('千分位'))
  record('百分比 0.00% → 12.34%', text.includes('百分比 | 12.34%'), line('百分比'))
  record('货币 "¥"#,##0.00 → ¥1,234.50', text.includes('货币 | ¥1,234.50'), line('货币'))
  record('负数分段 → (1,234.50)', text.includes('负数 | (1,234.50)'), line('负数'))
  record('中文日期字面量 → 2023年3月15日', text.includes('中文日期 | 2023年3月15日'), line('中文日期'))
  record('AM/PM → 1:30 PM', text.includes('十二小时 | 1:30 PM'), line('十二小时'))
  record('时长 [h]:mm:ss → 36:00:00', text.includes('时长 | 36:00:00'), line('时长'))
  record('星期 dddd → Wednesday', text.includes('星期 | Wednesday'), line('星期'))
  record('取整 0 → 13', text.includes('取整 | 13'), line('取整'))
  record('内置百分比 9 → 25%', text.includes('内置百分比 | 25%'), line('内置百分比'))
  record('科学计数 → 1.23E+03（第二十九阶段起支持；原「保留原值」口径作废）', text.includes('科学计数 | 1.23E+03'), line('科学计数'))
  record('General 无样式 → 保留原值 12.345', text.includes('无样式 | 12.345'), line('无样式'))
  record('格式夹具预览不报错', doc?.error === null, String(doc?.error ?? ''))

  /* ============ C. 日期口径回归（phase3y 的显示样式） ============ */
  const dates = await call('ecclaw_document_preview', { name: path.basename(fx.dates) })
  const datesText = String(dates?.text ?? '')
  record('内置 14 → 3/15/23', datesText.includes('交期 | 3/15/23'), datesText.match(/交期.*/)?.[0] ?? '')
  record('自定义 yyyy-mm-dd 保持 ISO', datesText.includes('自定义格式 | 2023-03-15'), datesText.match(/自定义格式.*/)?.[0] ?? '')
  record('日期+时分 22 → 3/15/23 13:30', datesText.includes('带时分 | 3/15/23 13:30'), datesText.match(/带时分.*/)?.[0] ?? '')
  record('文本不转', datesText.includes('文本不转 | 交期文字'), datesText.match(/文本不转.*/)?.[0] ?? '')

  /* ============ D. DOCX Markdown 表格 ============ */
  const md = await call('ecclaw_document_preview', { name: path.basename(fx.markdown) })
  const mdText = String(md?.text ?? '')
  record('Markdown 夹具 → kind=docx', md?.kind === 'docx', `kind=${md?.kind}`)
  record('表头行 → | 款号 | 颜色 | 备注 |', mdText.includes('| 款号 | 颜色 | 备注 |'), mdText.match(/\| 款号.*/)?.[0] ?? '')
  record('分隔行 → | --- | --- | --- |', mdText.includes('| --- | --- | --- |'), mdText.match(/\| ---.*/)?.[0] ?? '')
  record('数据行 → | A102 | 米白 | …', mdText.includes('| A102 | 米白 |'), mdText.match(/\| A102.*/)?.[0] ?? '')
  record('单元格内换行 → <br>', mdText.includes('第一行<br>第二行'), '')
  record('竖线转义 → A\\|B', mdText.includes('A\\|B'), '')
  record('缺列补空 → | A\\|B | | |', mdText.includes('| A\\|B | | |'), mdText.match(/\| A\\\|B.*/)?.[0] ?? '')
  record('表格前后段落保留', mdText.includes('表格标题') && mdText.includes('表格结束'), '')
  record('Markdown 夹具预览不报错', md?.error === null, String(md?.error ?? ''))

  /* ============ E. 普通表不受影响 ============ */
  const plain = await call('ecclaw_document_preview', { name: path.basename(fx.plain) })
  const plainText = String(plain?.text ?? '')
  record('普通表数字仍是原样（A102 | 米白 | 58）', plainText.includes('A102 | 米白 | 58'), plainText.match(/A102.*/)?.[0] ?? '')
  record('普通表缺列补空仍在（合计 | | 58）', plainText.includes('合计 | | 58'), plainText.match(/合计.*/)?.[0] ?? '')

  /* ============ F. 界面 ============ */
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
    if (listText.includes(path.basename(fx.formats))) break
    await sleep(500)
  }
  record('文件库列出格式夹具', listText.includes(path.basename(fx.formats)), '')

  const ui = await openAndReadText(app, path.basename(fx.formats))
  record('界面显示 XLSX 预览信息', /XLSX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示 Excel 显示样式（1,234,567.89）', ui.text.includes('1,234,567.89'), ui.text.slice(0, 80))

  const uiMd = await openAndReadText(app, path.basename(fx.markdown))
  record('界面显示 Markdown 表格分隔行', uiMd.text.includes('| --- |'), uiMd.text.slice(0, 80))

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
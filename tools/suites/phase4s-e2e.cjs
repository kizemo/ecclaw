// phase4s 端到端验证:XLSX 定义名称/数据校验/表格对象/线程批注 + DOCX alt 第三兜底源(工具面 / 抽取 / 界面)
// 用法: node phase4s-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'st4s')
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
const NEEDED = ['dn1.xlsx', 'dv1.xlsx', 'dv2.xlsx', 'tb1.xlsx', 'tb2.xlsx', 'th1.xlsx', 'th2.xlsx', 'alt1.docx', 'alt2.docx', 'ctrl1.xlsx']
function prepareFixtures() {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  for (const n of NEEDED) {
    fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase4s-' + n), fs.readFileSync(path.join(FIXTURE_DIR, n)))
  }
}
async function docText(fileName) {
  const r = await call('ecclaw_document_preview', { name: 'ecclaw-phase4s-' + fileName })
  return { kind: r?.kind, error: r?.error, text: String(r?.text ?? '') }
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
    clientInfo: { name: 'ecclaw-phase4s-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面 ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 抽取 ============ */
  prepareFixtures()

  /* --- E1 定义名称 --- */
  let d = await docText('dn1.xlsx')
  let L = d.text.split('\n')
  record('定义名称 · kind/xlsx 无错', d.kind === 'xlsx' && !d.error, `kind=${d.kind} err=${d.error}`)
  record('定义名称 · 全局名 + 目标', d.text.includes('[定义名称] 销售额 → 数据!$A$1:$A$10'), JSON.stringify(L[0]))
  record('定义名称 · 工作表级名标作用域', d.text.includes('Print_Area (工作表「数据」) → 数据!$A$1:$D$20'), '')
  record('定义名称 · 在 [工作表] 之前', d.text.indexOf('[定义名称]') < d.text.indexOf('[工作表 数据]'), JSON.stringify(L.slice(0, 2)))

  /* --- E2 数据校验 --- */
  d = await docText('dv1.xlsx')
  L = d.text.split('\n')
  record('数据校验 · 列表类型译名', d.text.includes('[数据校验] C2:C20: 列表(是,否,待定)'), JSON.stringify(L[L.length - 1]))
  record('数据校验 · 在表格内容之后', d.text.indexOf('[数据校验]') > d.text.indexOf('已确认'), '')

  d = await docText('dv2.xlsx')
  record('数据校验 · 整数介于译名', d.text.includes('B1 B2: 整数 介于 1~100'), JSON.stringify(d.text.split('\n').slice(-1)))
  record('数据校验 · 自定义公式译名', d.text.includes('D1: 自定义公式(LEN(A1)>3)'), '')
  record('数据校验 · type=none 跳过', !d.text.includes('F1:'), '')
  record('数据校验 · 日期小于等于译名', d.text.includes('G1: 日期 小于等于 45000'), '')

  /* --- E3 表格对象 --- */
  d = await docText('tb1.xlsx')
  L = d.text.split('\n')
  record('表格对象 · 名字 + 区间', d.text.includes('[表格] 销售明细表 (A1:C10)'), JSON.stringify(L.slice(0, 2)))
  record('表格对象 · 紧跟工作表头', d.text.includes('[工作表 数据]\n[表格]'), JSON.stringify(L.slice(0, 3)))

  d = await docText('tb2.xlsx')
  record('表格对象 · 多表每表各占一行（phase53 起每表紧跟自己的 [表格属性] 行）', d.text.includes('[表格] 仅显示名 (A1:A2) · 列 日期\n[表格属性] 表头1行\n[表格] 带&名 (C1:D2) · 列 日期\n[表格属性] 表头1行'), JSON.stringify(d.text.split('\n').slice(0, 5)))

  /* --- E4 线程批注 --- */
  d = await docText('th1.xlsx')
  record('线程批注 · 根批注', d.text.includes('[批注(王五): 这是线程批注]'), JSON.stringify(d.text))
  record('线程批注 · 回复摊平挂根', d.text.includes('[回复(赵六): 这是线程回复内容]'), '')
  record('线程批注 · 旧式批注共存', d.text.includes('[批注(王五): 这是传统批注]'), '')

  d = await docText('th2.xlsx')
  record('线程批注 · 决议态标注', d.text.includes('[批注(王五)(已解决): 已解决的批注]'), JSON.stringify(d.text))
  record('线程批注 · 多级回复摊平', d.text.includes('[批注(王五): 根批注] [回复(赵六): 孙回复] [回复(钱七): 二级回复]'), '')
  record('线程批注 · 父未知按独立批注', d.text.includes('[批注(王五): 父未知的独立批注]'), '')
  record('线程批注 · 内部字段不外泄', !d.text.includes('parentId') && !d.text.includes('personId'), '')

  /* --- DOCX alt 第三兜底源 --- */
  d = await docText('alt1.docx')
  record('图片 alt · docPr descr 优先', d.text.includes('[图片: 柱状图说明文本 (7.62×5.08cm)]'), JSON.stringify(d.text))
  record('图片 alt · cNvPr descr 兜底', d.text.includes('[图片: 图片备用描述 (7.62×5.08cm)]'), '')

  d = await docText('alt2.docx')
  record('图片 alt · docPr 命中不再读 cNvPr', !d.text.includes('pic层'), JSON.stringify(d.text))
  record('图片 alt · cNvPr 实体解码', d.text.includes('[图片: 图&注]'), '')
  record('图片 alt · 全空不出标记', (d.text.match(/\[图片:/g) || []).length === 2, JSON.stringify(d.text))

  /* --- 红线:无新部件的文件输出不变 --- */
  // phase54：ctrl1.xlsx 含条件格式 → 本阶段目标文件，输出多一行 [条件格式]（预期变更）
  d = await docText('ctrl1.xlsx')
  record('回归红线 · 控制文件逐字一致', d.text === '[工作表 数据]\n状态\n超时 [颜色:红]\n[条件格式] A2: 等于超时', JSON.stringify(d.text))
  record('回归红线 · 控制文件无新标记', !d.text.includes('[定义名称]') && !d.text.includes('[数据校验]') && !d.text.includes('[表格]'), '')
  // phase54：真正不含本阶段新部件的文件 → 输出必须逐字不变
  d = await docText('dv2.xlsx')
  record('回归红线 · 无新部件文件逐字不变', d.text === '[工作表 数据]\n状态\n已确认\n[数据校验] B1 B2: 整数 介于 1~100 · D1: 自定义公式(LEN(A1)>3) · G1: 日期 小于等于 45000', JSON.stringify(d.text))
  record('回归红线 · 无新部件文件无条件格式行', !d.text.includes('[条件格式]') && !d.text.includes('[筛选条件]'), '')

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
    if (listText.includes('ecclaw-phase4s-th1.xlsx')) break
    await sleep(500)
  }
  record('文件库列出线程批注夹具', listText.includes('ecclaw-phase4s-th1.xlsx'), '')

  let ui = await openAndReadText(app, 'ecclaw-phase4s-th1.xlsx')
  record('界面 meta 显示 XLSX 预览', /XLSX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示线程批注 + 回复', ui.text.includes('[批注(王五): 这是线程批注]') && ui.text.includes('[回复(赵六): 这是线程回复内容]'), ui.text.slice(0, 200))

  ui = await openAndReadText(app, 'ecclaw-phase4s-dn1.xlsx')
  record('界面显示定义名称行', ui.text.includes('[定义名称] 销售额 → 数据!$A$1:$A$10'), ui.text.slice(0, 200))

  ui = await openAndReadText(app, 'ecclaw-phase4s-tb1.xlsx')
  record('界面显示表格对象行', ui.text.includes('[表格] 销售明细表 (A1:C10)'), ui.text.slice(0, 200))

  ui = await openAndReadText(app, 'ecclaw-phase4s-alt1.docx')
  record('界面显示 cNvPr 兜底 alt', ui.text.includes('[图片: 图片备用描述 (7.62×5.08cm)]'), ui.text.slice(0, 200))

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

// phase4u 端到端验证:图表深度(轴标题/类别/数值) + XLSX 隐藏表标记（工具面 / 抽取 / 界面）
// 用法: node phase4u-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const PROBE_DIR = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'probe4p')
const FIXTURE_DIR = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'st4t')
const FIXTURE_DIR_4U = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'st4u')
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
const NEEDED = [
  ['b2-docxchart.docx', PROBE_DIR], ['b4-xlsxchart.xlsx', PROBE_DIR], ['b7-pptxchart.pptx', PROBE_DIR],
  ['b1-textbox.docx', PROBE_DIR],
  ['real1.xlsx', FIXTURE_DIR], ['real2.pptx', FIXTURE_DIR], ['real3.docx', FIXTURE_DIR],
  ['ch-notitle.pptx', FIXTURE_DIR], ['ch-two.pptx', FIXTURE_DIR],
  ['sa2.docx', FIXTURE_DIR], ['sa3.pptx', FIXTURE_DIR],
  ['pv2.xlsx', FIXTURE_DIR], ['mc2.pptx', FIXTURE_DIR], ['mc3.pptx', FIXTURE_DIR],
  ['px-chart.pptx', FIXTURE_DIR_4U], ['pd-chart.docx', FIXTURE_DIR_4U], ['px-hidden.xlsx', FIXTURE_DIR_4U]
]
function prepareFixtures() {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  for (const [n, dir] of NEEDED) {
    fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase4u-' + n), fs.readFileSync(path.join(dir, n)))
  }
}
async function docText(fileName) {
  const r = await call('ecclaw_document_preview', { name: 'ecclaw-phase4u-' + fileName })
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
    clientInfo: { name: 'ecclaw-phase4u-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面 ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 抽取 ============ */
  prepareFixtures()

  /* --- E1 图表：三格式 --- */
  let d = await docText('b2-docxchart.docx')
  record('图表 · DOCX 标题', d.text.includes('[图表: 月度销售趋势图]'), JSON.stringify(d.text))
  record('图表 · DOCX 系列名', d.text.includes('[图表系列] 销售额系列'), JSON.stringify(d.text))

  d = await docText('b4-xlsxchart.xlsx')
  record('图表 · XLSX 经 drawing 两层关系找到', d.text.includes('[图表: 月度销售趋势]') && d.text.includes('[图表系列] 销售额'), JSON.stringify(d.text.split('\n').slice(-1)))

  d = await docText('b7-pptxchart.pptx')
  record('图表 · PPTX 在 graphicFrame 位置', d.text.includes('[图表: 季度利润走势]') && d.text.includes('[图表系列] 净利润'), JSON.stringify(d.text))

  d = await docText('real1.xlsx')
  record('图表 · XLSX 无缓存值时按公式回查系列名', d.text.includes('[图表: 月度销售与成本对比]') && d.text.includes('[图表系列] 销售额: 1月=120, 2月=150, 3月=180') && d.text.includes('[图表系列] 成本: 1月=80, 2月=95, 3月=110'), JSON.stringify(d.text.split('\n').slice(-1)))
  record('图表 · XLSX 挂在工作表末尾', d.text.indexOf('[图表:') > d.text.indexOf('3月 | 180 | 110'), '')

  d = await docText('real2.pptx')
  record('图表 · PPTX 真结构', d.text.includes('[图表: 季度经营指标走势]') && d.text.includes('[坐标轴] 类别轴: 季度 · 数值轴: 金额(万元)') && d.text.includes('[图表系列] 收入: 一季度=1, 二季度=2, 三季度=3'), JSON.stringify(d.text.split('\n').slice(-1)))

  d = await docText('real3.docx')
  record('图表 · DOCX 挂图表所在段落', d.text.includes('图表前的段落') && d.text.includes('图表后的段落'), JSON.stringify(d.text))
  record('图表 · DOCX 就地内联在段落之间', d.text.indexOf('图表前的段落') < d.text.indexOf('[图表:') && d.text.indexOf('[图表:') < d.text.indexOf('图表后的段落'), '')

  /* --- E2 图表边界 --- */
  d = await docText('ch-notitle.pptx')
  record('图表 · 无标题只出系列名', d.text.includes('[图表]') && d.text.includes('[图表系列] 字面系列'), JSON.stringify(d.text))

  d = await docText('ch-two.pptx')
  record('图表 · 同一页两个图表各自成条', d.text.includes('[图表: 第一张图]') && d.text.includes('[图表系列] 甲') && d.text.includes('[图表: 第二张图]') && d.text.includes('[图表系列] 乙'), JSON.stringify(d.text))
  record('图表 · 两个图表按文档顺序', d.text.indexOf('第一张图') < d.text.indexOf('第二张图'), '')

  /* --- E2b phase4u: 图表深度（轴标题 / 类别 / 数值） --- */
  d = await docText('px-chart.pptx')
  record('图表深度 · PPTX 标题', d.text.includes('[图表: 季度营收走势]'), JSON.stringify(d.text))
  record('图表深度 · PPTX 坐标轴标题', d.text.includes('[坐标轴] 类别轴: 季度 · 数值轴: 金额(万元)'), JSON.stringify(d.text))
  record('图表深度 · PPTX 系列1 类别+数值', d.text.includes('[图表系列] 营收: Q1=120, Q2=150, Q3=180'), JSON.stringify(d.text))
  record('图表深度 · PPTX 系列2 类别+数值', d.text.includes('[图表系列] 成本: Q1=80, Q2=95, Q3=110'), JSON.stringify(d.text))

  d = await docText('pd-chart.docx')
  record('图表深度 · DOCX 标题', d.text.includes('[图表: 季度营收走势]'), JSON.stringify(d.text))
  record('图表深度 · DOCX 坐标轴标题', d.text.includes('[坐标轴] 类别轴: 季度 · 数值轴: 金额(万元)'), JSON.stringify(d.text))
  record('图表深度 · DOCX 系列 类别+数值', d.text.includes('[图表系列] 营收: Q1=120, Q2=150, Q3=180'), JSON.stringify(d.text))
  record('图表深度 · DOCX 图表块独立成块排段落后', d.text.indexOf('下面是季度营收图:') < d.text.indexOf('[图表: 季度营收走势]'), JSON.stringify(d.text))

  /* --- E2c phase4u: XLSX 隐藏 / veryHidden 工作表标记 --- */
  d = await docText('px-hidden.xlsx')
  record('隐藏表 · 可见表标题不变', d.text.includes('[工作表 可见数据]'), JSON.stringify(d.text))
  record('隐藏表 · hidden 标注', d.text.includes('[工作表 隐藏辅助表(隐藏)]'), JSON.stringify(d.text))
  record('隐藏表 · veryHidden 标注', d.text.includes('[工作表 严格隐藏表(veryHidden)]'), JSON.stringify(d.text))

  /* --- E3 SmartArt --- */
  d = await docText('sa2.docx')
  record('SmartArt · DOCX 段落末尾', d.text.includes('[SmartArt: 需求调研, 方案设计]'), JSON.stringify(d.text))

  d = await docText('sa3.pptx')
  record('SmartArt · PPTX graphicFrame 位置', d.text.includes('[SmartArt: 市场增长, 产品创新]'), JSON.stringify(d.text))

  /* --- E4 透视表 --- */
  d = await docText('pv2.xlsx')
  record('透视表 · 名称 + 字段', d.text.includes('[透视表: 销售透视表 · 字段: 品类, 金额]'), JSON.stringify(d.text.split('\n').slice(-1)))
  record('透视表 · 挂在工作表末尾', d.text.indexOf('[透视表:') > d.text.indexOf('[工作表 汇总]'), '')

  /* --- E5 PPTX 现代线程批注 --- */
  d = await docText('mc2.pptx')
  record('线程批注 · 规范版根批注', d.text.includes('[批注(规范作者): 规范版根批注]'), JSON.stringify(d.text))
  record('线程批注 · 规范版回复独立成条', d.text.includes('[回复(规范回复者): 规范版回复]'), '')

  d = await docText('mc3.pptx')
  record('线程批注 · 注解版根批注', d.text.includes('[批注(注解作者): 注解版父批注]'), JSON.stringify(d.text))
  record('线程批注 · 注解版回复挂根同行', d.text.includes('[批注(注解作者): 注解版父批注] [回复(注解回复者): 注解版回复]'), '')

  /* --- 红线:无新部件的文件输出不变 --- */
  d = await docText('b1-textbox.docx')
  record('回归红线 · 无图形部件不出新标记', !d.text.includes('[图表:') && !d.text.includes('[SmartArt:') && !d.text.includes('[透视表:'), JSON.stringify(d.text))
  record('回归红线 · 原文逐字不变（仅多出 [文本框] 标记）', d.text === '框前文字\n文本框里的文字 [文本框]\n框后文字', JSON.stringify(d.text))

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
    if (listText.includes('ecclaw-phase4u-b2-docxchart.docx')) break
    await sleep(500)
  }
  record('文件库列出图表夹具', listText.includes('ecclaw-phase4u-b2-docxchart.docx'), '')

  let ui = await openAndReadText(app, 'ecclaw-phase4u-b2-docxchart.docx')
  record('界面 meta 显示 DOCX 预览', /DOCX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示图表标记', ui.text.includes('[图表: 月度销售趋势图]') && ui.text.includes('[图表系列] 销售额系列'), ui.text.slice(0, 200))

  ui = await openAndReadText(app, 'ecclaw-phase4u-px-chart.pptx')
  record('界面显示图表深度（轴标题 + 类别数值）', ui.text.includes('[图表: 季度营收走势]') && ui.text.includes('[坐标轴] 类别轴: 季度 · 数值轴: 金额(万元)') && ui.text.includes('[图表系列] 营收: Q1=120, Q2=150, Q3=180'), ui.text.slice(0, 300))

  ui = await openAndReadText(app, 'ecclaw-phase4u-px-hidden.xlsx')
  record('界面显示隐藏表标记', ui.text.includes('[工作表 隐藏辅助表(隐藏)]') && ui.text.includes('[工作表 严格隐藏表(veryHidden)]'), ui.text.slice(0, 300))

  ui = await openAndReadText(app, 'ecclaw-phase4u-pv2.xlsx')
  record('界面显示透视表标记', ui.text.includes('[透视表: 销售透视表 · 字段: 品类, 金额]'), ui.text.slice(0, 200))

  ui = await openAndReadText(app, 'ecclaw-phase4u-mc3.pptx')
  record('界面显示线程批注 + 回复', ui.text.includes('[批注(注解作者): 注解版父批注]') && ui.text.includes('[回复(注解回复者): 注解版回复]'), ui.text.slice(0, 200))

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

// phase4r 端到端验证：DOCX 尾注 + 图片 alt + 批注回复（工具面 / 抽取 / 界面）
// 用法: node phase4r-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'st4r')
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
const NEEDED = ['en1.docx', 'en2.docx', 'alt1.docx', 'alt2.docx', 'th1.docx', 'th2.docx', 'th3.docx', 'th4.docx', 'mix1.docx', 'mix2.docx']
function prepareFixtures() {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  for (const n of NEEDED) {
    fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase4r-' + n), fs.readFileSync(path.join(FIXTURE_DIR, n)))
  }
}
async function docText(fileName) {
  const r = await call('ecclaw_document_preview', { name: 'ecclaw-phase4r-' + fileName })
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
    clientInfo: { name: 'ecclaw-phase4r-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面 ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 抽取 ============ */
  prepareFixtures()

  let d = await docText('en1.docx')
  let L = d.text.split('\n')
  record('尾注 · kind/docx 无错', d.kind === 'docx' && d.error === null, `kind=${d.kind} err=${d.error}`)
  record('尾注 · 正文内联角标 [1][2]', L.some((l) => l.includes('正文尾注A[1]B[2]')), JSON.stringify(L[0]))
  record('尾注 · [尾注] 段按引用顺序', L[L.indexOf('[尾注]') + 1] === '1. 尾注正文二' && L[L.indexOf('[尾注]') + 2] === '2. 尾注正文一', JSON.stringify(L.slice(L.indexOf('[尾注]'), L.indexOf('[尾注]') + 3)))
  record('尾注 · 分隔符不进段', !d.text.includes('SEP'), '')

  d = await docText('en2.docx')
  L = d.text.split('\n')
  record('脚注尾注共存 · 双角标', L.some((l) => l.includes('脚[1]尾[1]')), JSON.stringify(L[0]))
  record('脚注尾注共存 · 脚注段在前', L.indexOf('[脚注]') > 0 && L.indexOf('[脚注]') < L.indexOf('[尾注]'), JSON.stringify(L))

  d = await docText('alt1.docx')
  record('图片 alt · descr 实体解码', d.text.includes('[图片: 季度 & 趋势图]'), JSON.stringify(d.text))
  record('图片 alt · title 兜底', d.text.includes('[图片: 仅标题]'), '')
  record('图片 alt · name 是噪音不进输出', !d.text.includes('图片 2') && !d.text.includes('图片 3'), '')

  d = await docText('alt2.docx')
  record('图片无 alt · 不出标记', !d.text.includes('[图片') && !d.text.includes('Picture'), JSON.stringify(d.text))

  d = await docText('th1.docx')
  record('批注回复 · 根+两级回复摊平', d.text.includes('[批注(甲): 根批注] [回复(乙): 回复一] [回复(丙): 回复二]'), JSON.stringify(d.text))

  d = await docText('th2.docx')
  record('批注回复 · 回复自带锚点不重复出', !d.text.includes('[批注(乙)') && (d.text.match(/回复一/g) || []).length === 1, JSON.stringify(d.text))

  d = await docText('th3.docx')
  record('回归红线 · 无扩展部件根批注照常', d.text.includes('[批注(甲): 根批注]'), JSON.stringify(d.text))
  record('回归红线 · 无扩展部件回复不出现', !d.text.includes('回复(乙)') && !d.text.includes('[回复'), '')

  d = await docText('th4.docx')
  record('未知父 · 回复按独立批注输出', d.text.includes('[批注(乙): 回复一]'), JSON.stringify(d.text))

  d = await docText('mix1.docx')
  record('干净 DOCX · 无新增噪音', d.text.split('\n').join('|') === '普通正文', JSON.stringify(d.text))

  d = await docText('mix2.docx')
  record('尾注多段 · 空格连接', d.text.includes('1. 第一段 第二段'), JSON.stringify(d.text))
  record('表格内图片 alt 保留', d.text.includes('[图片: 表内图]'), '')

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
    if (listText.includes('ecclaw-phase4r-th1.docx')) break
    await sleep(500)
  }
  record('文件库列出批注回复夹具', listText.includes('ecclaw-phase4r-th1.docx'), '')

  let ui = await openAndReadText(app, 'ecclaw-phase4r-th1.docx')
  record('界面 meta 显示 DOCX 预览', /DOCX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示根批注+回复', ui.text.includes('[批注(甲): 根批注]') && ui.text.includes('[回复(乙): 回复一]') && ui.text.includes('[回复(丙): 回复二]'), ui.text.slice(0, 200))

  ui = await openAndReadText(app, 'ecclaw-phase4r-en1.docx')
  record('界面显示尾注段', ui.text.includes('[尾注]') && ui.text.includes('1. 尾注正文二'), ui.text.slice(0, 200))

  ui = await openAndReadText(app, 'ecclaw-phase4r-alt1.docx')
  record('界面显示图片 alt', ui.text.includes('[图片: 季度 & 趋势图]'), ui.text.slice(0, 200))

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

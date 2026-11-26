// phase4i 端到端验证：XLSX locale 扩展 + 时长 + 文本 @ 字面量
// 用法: node phase4i-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = require('../lib/suite-paths.cjs').FIXTURES
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// [label, 期望值]
const EXPECT = [
  ['zh-缩写月', '3月 15, 2023'],
  ['zh-全称月', '三月 15, 2023'],
  ['zh-星期', '2023-03-15 星期三'],
  ['zh-上下午', '12:00 下午'],
  ['zhTW-缩写月', '3月 15, 2023'],
  ['zhTW-全称月', '三月 15, 2023'],
  ['zhTW-星期', '2023-03-15 星期三'],
  ['ja-缩写月', '3月 15, 2023'],
  ['ja-全称月', '3月 15, 2023'],
  ['ja-星期全', '2023-03-15 水曜日'],
  ['ja-星期缩', '2023-03-15 水'],
  ['ja-上下午', '12:00 午後'],
  ['de-缩写月', 'Mär 15, 2023'],
  ['de-全称月', 'März 15, 2023'],
  ['de-星期全', '2023-03-15 Mittwoch'],
  ['de-星期缩', '2023-03-15 Mi'],
  ['fr-缩写月', 'mars 15, 2023'],
  ['fr-全称月', 'mars 15, 2023'],
  ['fr-星期全', '2023-03-15 mercredi'],
  ['fr-星期缩', '2023-03-15 mer.'],
  ['fr-前导零', 'mars'],
  ['en-显式locale', 'Mar 15, 2023'],
  ['en-未知locale', 'Mar 15, 2023'],
  ['en-无locale', 'Mar 15, 2023'],
  ['en-全称月', 'March 15, 2023'],
  ['en-星期全', '2023-03-15 Wednesday'],
  ['时长-总时', '36'],
  ['时长-时分秒', '36:00:00'],
  ['时长-时分', '36:00'],
  ['时长-分秒', '2160:00'],
  ['时长-总秒', '43200'],
  ['时长-有秒余', '36:01:40'],
  ['时长-负值', '-12:00:00'],
  ['时长-纯时钟', '12:00:00'],
  ['文本-币种前缀', '¥abc'],
  ['文本-纯at', 'abc'],
  ['文本-数字格式无效', 'abc'],
  ['文本-前后缀', '预abc后'],
  ['文本-字面量含at', 'a@bx'],
  ['文本-第四段', '段abc'],
  ['文本-第四段带色', 'abc [颜色:蓝]']
]
// 允许出现 CJK 的行（中文 / 繁体 / 日语）
const CJK_ALLOWED = EXPECT.filter(([l]) => /^(zh|zhTW|ja)-/.test(l)).map(([l]) => l)
const CJK = /[㐀-鿿぀-ヿ]/u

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
  const fmt = path.join(LIB_DIR, 'ecclaw-phase4i-locale.xlsx')
  fs.writeFileSync(fmt, fs.readFileSync(path.join(FIXTURE_DIR, 'fmt4i.xlsx')))
  return { fmt }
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
    clientInfo: { name: 'ecclaw-phase4i-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 XLSX', /XLSX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 格式渲染抽取 ============ */
  const fx = prepareFixtures()
  const doc = await call('ecclaw_document_preview', { name: path.basename(fx.fmt) })
  const text = String(doc?.text ?? '')
  const line = (label) => text.split('\n').find((l) => l.startsWith(`${label} |`)) ?? ''
  const exact = (label, value) => line(label) === `${label} | ${value}`
  const valueOf = (label) => {
    const row = line(label)
    const i = row.indexOf(' | ')
    return i < 0 ? '' : row.slice(i + 3)
  }

  record('locale 夹具 → kind=xlsx', doc?.kind === 'xlsx', `kind=${doc?.kind}`)

  for (const [label, value] of EXPECT) {
    record(`${label} → ${value}`, exact(label, value), line(label))
  }

  // 负向：非中文/日语/文本的数值行里不得出现 CJK
  record(
    '负向 · 非 CJK locale 行不出中文',
    text
      .split('\n')
      .slice(1)
      .filter((l) => l && !l.startsWith('文本-') && !CJK_ALLOWED.some((a) => l.startsWith(`${a} |`)))
      .every((l) => {
        const i = l.indexOf(' | ')
        return i < 0 || !CJK.test(l.slice(i + 3))
      }),
    ''
  )
  record(
    '负向 · 英文 / 未知 locale 保持英文',
    ['en-显式locale', 'en-未知locale', 'en-无locale'].every((l) => {
      const v = valueOf(l)
      return v !== '' && /^[A-Za-z]/.test(v) && !CJK.test(v)
    }),
    ['en-显式locale', 'en-未知locale', 'en-无locale'].map((l) => valueOf(l)).join(' / ')
  )
  record('locale 夹具预览不报错', doc?.error === null, String(doc?.error ?? ''))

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
    if (listText.includes(path.basename(fx.fmt))) break
    await sleep(500)
  }
  record('文件库列出 locale 夹具', listText.includes(path.basename(fx.fmt)), '')

  const ui = await openAndReadText(app, path.basename(fx.fmt))
  record('界面 meta 显示 XLSX 预览', /XLSX · 文本预览/.test(ui.meta), ui.meta)
  record(
    '界面显示日/德/法本地化 + 文本 @',
    ui.text.includes('水曜日') && ui.text.includes('Mittwoch') && ui.text.includes('mercredi') && ui.text.includes('¥abc'),
    ui.text.slice(0, 120)
  )
  record(
    '界面显示时长与中文日期',
    ui.text.includes('36:00:00') && ui.text.includes('12:00 下午'),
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

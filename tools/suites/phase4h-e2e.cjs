// phase4h 端到端验证：XLSX 单位 / 缩放 / 工程格式 / 会计格式 / 日期 locale
// 用法: node phase4h-e2e.cjs <hostServerPath> <bridgeFile>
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
  ['单位-引号kg', '12.5kg'],
  ['单位-引号件', '1,234 件'],
  ['单位-中文元', '3.50万元'],
  ['单位-反斜杠', '12.5kg'],
  ['缩放-尾逗号', '12'],
  ['缩放-双逗号', '12.3'],
  ['缩放-小数点后', '1.2'],
  ['缩放-带单位', '12.3百万'],
  ['工程-一位E', '12.3E+3'],
  ['工程-两位E', '12.35E+03'],
  ['工程-负数', '-12.3E+3'],
  ['工程-小数', '123.0E-6'],
  ['工程-零', '0.0E+0'],
  ['科学-对照', '1.23E+04'],
  ['科学-一位对照', '1.2E+4'],
  ['会计-美元四段', '$1,234.50'],
  ['会计-美元负', '$(1,234.50)'],
  ['会计-美元零', '$-'],
  ['会计-无币种', '1,234.50'],
  ['会计-人民币', '¥1,234.50'],
  ['会计-四段无星号', '$1,234.50'],
  ['会计-负段括号', '(1,234.50)'],
  ['会计-问号槽', '5.00'],
  ['会计-问号整格', '5'],
  ['货币-美元', '$1,234.50'],
  ['货币-人民币', '¥1,234.50'],
  ['货币-欧元', '€1,234.50'],
  ['locale-前缀', '1234.50'],
  ['locale-中文日期', '2023年3月15日'],
  ['locale-mmm', '3月 15, 2023'],
  ['locale-EEEE', '2023-03-15 星期三'],
  ['locale-AMPM', '12:00 下午'],
  ['locale-中文月全', '三月 15, 2023'],
  ['无locale-英文月', 'Mar 15, 2023'],
  ['无locale-英文星期', '2023-03-15 Wednesday'],
  ['无locale-英文AMPM', '12:00 PM'],
  ['英文locale-英文月', 'Mar 15, 2023']
]
const NEGATIVE_LABELS = ['无locale-英文月', '无locale-英文星期', '无locale-英文AMPM', '英文locale-英文月']
const ZH_ALLOWED = ['locale-中文日期', 'locale-mmm', 'locale-EEEE', 'locale-AMPM', 'locale-中文月全']
const ZH_PATTERN = /[月星期上下午三十二四五六日一二三四五六七八九十]/u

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
  const fmt = path.join(LIB_DIR, 'ecclaw-phase4h-数字格式.xlsx')
  fs.writeFileSync(fmt, fs.readFileSync(path.join(FIXTURE_DIR, 'fmt4h.xlsx')))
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
    clientInfo: { name: 'ecclaw-phase4h-e2e', version: '0.1.0' }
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

  record('数字格式夹具 → kind=xlsx', doc?.kind === 'xlsx', `kind=${doc?.kind}`)

  for (const [label, value] of EXPECT) {
    record(`${label} → ${value}`, exact(label, value), line(label))
  }

  // 负向：无 locale / 英文 locale 不得出现中文月/星期/上下午
  record(
    '负向 · 无 locale / 英文 locale 不出中文',
    NEGATIVE_LABELS.every((l) => {
      const v = valueOf(l)
      return v !== '' && !ZH_PATTERN.test(v)
    }),
    NEGATIVE_LABELS.map((l) => valueOf(l)).join(' / ')
  )
  record(
    '负向 · 整表除中文 locale 用例外不出中文',
    text
      .split('\n')
      .slice(1)
      .filter((l) => l && !ZH_ALLOWED.some((a) => l.startsWith(`${a} |`)))
      .every((l) => {
        const i = l.indexOf(' | ')
        return i < 0 || !ZH_PATTERN.test(l.slice(i + 3))
      }),
    ''
  )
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
    if (listText.includes(path.basename(fx.fmt))) break
    await sleep(500)
  }
  record('文件库列出数字格式夹具', listText.includes(path.basename(fx.fmt)), '')

  const ui = await openAndReadText(app, path.basename(fx.fmt))
  record('界面 meta 显示 XLSX 预览', /XLSX · 文本预览/.test(ui.meta), ui.meta)
  record(
    '界面显示会计 / 工程 / 中文日期',
    ui.text.includes('$1,234.50') && ui.text.includes('12.3E+3') && ui.text.includes('2023年3月15日'),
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

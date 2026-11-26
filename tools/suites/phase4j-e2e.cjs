// phase4j 端到端验证：DOCX 结构保真（标题层级 / 多级列表编号 / 粗斜体 / 页眉页脚脚注）
// 用法: node phase4j-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = require('../lib/suite-paths.cjs').FIXTURES
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// 期望：整行相等（缩进敏感）
const EXPECT = [
  '[页眉] 合同编号 2026-001',
  '# 项目概述',
  '## 背景与目标',
  '### 术语',
  '# 中文标题',
  '1. 第一章',
  '2. 第二章',
  '  2.1. 第二节',
  '    a) 条款',
  '3. 第三章',
  '• 要点一',
  '普通**粗体***斜体****粗斜***',
  '| **名称** | 数量 |',
  '| --- | --- |',
  '| 甲 | 3 |',
  '脚注引用[1]',
  '结尾段落',
  '[脚注]',
  '1. 脚注内容',
  '[页脚] 第 1 页'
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
  const docx = path.join(LIB_DIR, 'ecclaw-phase4j-struct.docx')
  fs.writeFileSync(docx, fs.readFileSync(path.join(FIXTURE_DIR, 'struct4j.docx')))
  return { docx }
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
    clientInfo: { name: 'ecclaw-phase4j-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 DOCX', /DOCX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 结构抽取 ============ */
  const fx = prepareFixtures()
  const doc = await call('ecclaw_document_preview', { name: path.basename(fx.docx) })
  const text = String(doc?.text ?? '')
  const lines = text.split('\n')

  record('DOCX 夹具 → kind=docx', doc?.kind === 'docx', `kind=${doc?.kind}`)
  record('DOCX 夹具预览不报错', doc?.error === null, String(doc?.error ?? ''))

  EXPECT.forEach((want, i) => {
    record(`第 ${i + 1} 行 → ${JSON.stringify(want)}`, lines[i] === want, JSON.stringify(lines[i] ?? '<missing>'))
  })
  record('DOCX 行数 = 20', lines.length === EXPECT.length, `行数=${lines.length}`)

  /* ---- 负向 ---- */
  record('负向 · 不残留 NUL 哨兵', !text.includes(String.fromCharCode(0)), '')
  record('负向 · 缩进只用空格', !text.includes('\t'), '')
  record('负向 · 标题用 # 前缀', lines.filter((l) => l.startsWith('#')).every((l) => /^#{1,6} /.test(l)), '')
  record(
    '负向 · 多级缩进宽度合法（2 的倍数且 ≤4）',
    lines.filter((l) => /^ +\S/.test(l) && /^\s+(?:\d+\.|\d+\.\d+\.|[a-z]\))/.test(l)).every((l) => {
      const ind = l.match(/^ +/)[0].length
      return ind % 2 === 0 && ind <= 4
    }),
    ''
  )
  record(
    '负向 · 页眉 / 正文 / 脚注 / 页脚 顺序正确',
    lines[0] === '[页眉] 合同编号 2026-001' &&
      lines.indexOf('[脚注]') > lines.indexOf('结尾段落') &&
      lines.indexOf('[页脚] 第 1 页') > lines.indexOf('[脚注]'),
    ''
  )
  record(
    '负向 · 表格 markdown 三行结构且首格加粗',
    lines.includes('| **名称** | 数量 |') && lines.includes('| --- | --- |') && lines.includes('| 甲 | 3 |'),
    ''
  )
  record('负向 · 脚注正文内联 [N] 且脚注条目同序', lines.includes('脚注引用[1]') && lines.includes('1. 脚注内容'), '')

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
    if (listText.includes(path.basename(fx.docx))) break
    await sleep(500)
  }
  record('文件库列出 DOCX 夹具', listText.includes(path.basename(fx.docx)), '')

  const ui = await openAndReadText(app, path.basename(fx.docx))
  record('界面 meta 显示 DOCX 预览', /DOCX · 文本预览/.test(ui.meta), ui.meta)
  record(
    '界面显示标题层级与列表编号',
    ui.text.includes('# 项目概述') && ui.text.includes('## 背景与目标') && ui.text.includes('2.1. 第二节'),
    ui.text.slice(0, 120)
  )
  record(
    '界面显示页眉页脚与脚注',
    ui.text.includes('[页眉] 合同编号 2026-001') && ui.text.includes('[页脚] 第 1 页') && ui.text.includes('[脚注]'),
    ui.text.slice(0, 120)
  )
  record(
    '界面显示粗斜体标记',
    ui.text.includes('**粗体**') && ui.text.includes('*斜体*'),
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

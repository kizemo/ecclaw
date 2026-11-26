// phase4n 端到端验证：PPTX 超链接（run 级 / 形状级 / 内部跳转）+ PPTX 批注（旧格式 / 新格式 / 无归属）
// 用法: node phase4n-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = require('../lib/suite-paths.cjs').FIXTURES
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* 期望：整行相等 */
const LINK_EXPECT = ['[幻灯片 1]', '带链接的文字 [链接: https://example.com/slide]']
const SHAPE_EXPECT = ['[幻灯片 1]', '整个形状可点 [链接: https://example.com/shape]']
const COMMENT_EXPECT = ['[幻灯片 1]', '被评论的幻灯片 [批注(演示者): 幻灯片批注正文]']
const MODERN_EXPECT = ['[幻灯片 1]', '新版批注幻灯片 [批注(新版作者): 新版批注正文]']
const MIX_EXPECT = [
  '[幻灯片 1]',
  '文字 [链接: https://example.com/run] [链接: https://example.com/shape] [批注(演示者): 批注正文]'
]
const ORPHAN_EXPECT = ['[幻灯片 1]', '没有形状的批注', '[批注(演示者): 找不到归属的批注]']
const JUMP_EXPECT = ['[幻灯片 1]', '内部跳转的文字']
const PIC_EXPECT = ['[幻灯片 1]', '[图片: 柱状图] [链接: https://example.com/pic]']
const PLAIN_EXPECT = ['[幻灯片 1]', '普通幻灯片']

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
const countOf = (text, re) => (text.match(re) ?? []).length

/* ---------------- 夹具 ---------------- */
const FIXTURES = [
  'link4n.pptx',
  'shape4n.pptx',
  'comment4n.pptx',
  'modern4n.pptx',
  'mix4n.pptx',
  'orphan4n.pptx',
  'jump4n.pptx',
  'pic4n.pptx',
  'plain4n.pptx'
]
function prepareFixtures() {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  for (const n of FIXTURES) {
    fs.writeFileSync(path.join(LIB_DIR, 'ecclaw-phase4n-' + n), fs.readFileSync(path.join(FIXTURE_DIR, n)))
  }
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
    clientInfo: { name: 'ecclaw-phase4n-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 PPTX', /PPTX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 抽取 ============ */
  prepareFixtures()

  const cases = [
    { fx: 'link4n.pptx', expect: LINK_EXPECT, links: 1, comments: 0, label: 'run 级链接' },
    { fx: 'shape4n.pptx', expect: SHAPE_EXPECT, links: 1, comments: 0, label: '形状级链接' },
    { fx: 'comment4n.pptx', expect: COMMENT_EXPECT, links: 0, comments: 1, label: '旧格式批注' },
    { fx: 'modern4n.pptx', expect: MODERN_EXPECT, links: 0, comments: 1, label: '新格式批注' },
    { fx: 'mix4n.pptx', expect: MIX_EXPECT, links: 2, comments: 1, label: '混排' },
    { fx: 'orphan4n.pptx', expect: ORPHAN_EXPECT, links: 0, comments: 1, label: '无归属批注' },
    { fx: 'jump4n.pptx', expect: JUMP_EXPECT, links: 0, comments: 0, label: '内部跳转' },
    { fx: 'pic4n.pptx', expect: PIC_EXPECT, links: 1, comments: 0, label: '图片形状链接' },
    { fx: 'plain4n.pptx', expect: PLAIN_EXPECT, links: 0, comments: 0, label: '负向普通' }
  ]

  for (const c of cases) {
    const doc = await call('ecclaw_document_preview', { name: 'ecclaw-phase4n-' + c.fx })
    const text = String(doc?.text ?? '')
    const lines = text.split('\n')
    record(`${c.label} · kind=pptx`, doc?.kind === 'pptx', `kind=${doc?.kind}`)
    record(`${c.label} · 预览不报错`, doc?.error === null, String(doc?.error ?? ''))
    c.expect.forEach((want, i) => {
      record(`${c.label} 第 ${i + 1} 行 → ${JSON.stringify(want)}`, lines[i] === want, JSON.stringify(lines[i] ?? '<missing>'))
    })
    record(`${c.label} · 行数 = ${c.expect.length}`, lines.length === c.expect.length, `行数=${lines.length}`)
    record(`${c.label} · 链接标记 ${c.links} 个`, countOf(text, /\[链接: /g) === c.links, `count=${countOf(text, /\[链接: /g)}`)
    record(`${c.label} · 批注标记 ${c.comments} 个`, countOf(text, /\[批注\(/g) === c.comments, `count=${countOf(text, /\[批注\(/g)}`)
  }

  /* ---- 负向 ---- */
  const plain = await call('ecclaw_document_preview', { name: 'ecclaw-phase4n-plain4n.pptx' })
  const plainText = String(plain?.text ?? '')
  record('负向 · 无链接无批注 PPTX 输出逐字不变', plainText === PLAIN_EXPECT.join('\n'), JSON.stringify(plainText))
  record('负向 · 不产生链接标记', !plainText.includes('[链接: '), '')
  record('负向 · 不产生批注标记', !plainText.includes('[批注('), '')
  const jump = await call('ecclaw_document_preview', { name: 'ecclaw-phase4n-jump4n.pptx' })
  const jumpText = String(jump?.text ?? '')
  record('负向 · 内部跳转不产生链接标记', !jumpText.includes('[链接: '), JSON.stringify(jumpText))
  record('负向 · 输出里没有裸 NUL 哨兵', !jumpText.includes(String.fromCharCode(0)), '')
  const mix = await call('ecclaw_document_preview', { name: 'ecclaw-phase4n-mix4n.pptx' })
  const mixText = String(mix?.text ?? '')
  record('负向 · 链接批注标记都不在行首', mixText.split('\n').every((l) => !l.startsWith('[链接') && !l.startsWith('[批注')), '')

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
    if (listText.includes('ecclaw-phase4n-mix4n.pptx')) break
    await sleep(500)
  }
  record('文件库列出 PPTX 夹具', listText.includes('ecclaw-phase4n-mix4n.pptx'), '')

  const ui = await openAndReadText(app, 'ecclaw-phase4n-mix4n.pptx')
  record('界面 meta 显示 PPTX 预览', /PPTX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示链接标记', ui.text.includes('[链接: https://example.com/run]'), ui.text.slice(0, 120))
  record('界面显示批注标记', ui.text.includes('[批注(演示者): 批注正文]'), ui.text.slice(0, 120))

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

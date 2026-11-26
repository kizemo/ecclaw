// phase4e 端到端验证：PDF 多页缩略图 + 指定页 / 缩放渲染参数
// 用法: node phase4e-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = require('../lib/suite-paths.cjs').FIXTURES
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const FILE_NAME = 'ecclaw-phase4e-多页.pdf'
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
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail ?? ''}`)
}

/* ---------------- 夹具 ---------------- */
function prepareFixtures() {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  const target = path.join(LIB_DIR, FILE_NAME)
  fs.writeFileSync(target, fs.readFileSync(path.join(FIXTURE_DIR, 'multipage.pdf')))
  return target
}

/* ---------------- 界面辅助 ---------------- */
async function waitFor(app, expr, tries = 60) {
  for (let i = 0; i < tries; i++) {
    const v = await app.evaluate(expr)
    if (v) return v
    await sleep(400)
  }
  return null
}

const metaText = `(() => { const el = document.querySelector('[data-testid="doc-preview-image-meta"]'); return el ? el.textContent.trim() : '' })()`
/** 等 meta 里出现指定页码 */
const waitPage = (n) =>
  `(() => { const el = document.querySelector('[data-testid="doc-preview-image-meta"]'); const m = el ? el.textContent.trim() : ''; return m.includes('第 ${n} /') ? m : '' })()`
/** 等 meta 出现指定宽度 */
const waitWidth = (w) =>
  `(() => { const el = document.querySelector('[data-testid="doc-preview-image-meta"]'); const m = el ? el.textContent.trim() : ''; return m.includes('${w}×') ? m : '' })()`
const thumbCount = `document.querySelectorAll('[data-testid^="doc-preview-thumb-"]').length`
const pageOf = (meta) => {
  const m = /第\s*(\d+)\s*\/\s*(\d+)\s*页/.exec(meta ?? '')
  return m ? { page: Number(m[1]), total: Number(m[2]) } : null
}
const sizeOf = (meta) => {
  const m = /(\d+)×(\d+)/.exec(meta ?? '')
  return m ? { w: Number(m[1]), h: Number(m[2]) } : null
}

;(async () => {
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase4e-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 PDF', /PDF/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 抽取（agent 侧口径不变） ============ */
  prepareFixtures()
  const doc = await call('ecclaw_document_preview', { name: FILE_NAME })
  record('多页 PDF → kind=pdf', doc?.kind === 'pdf', `kind=${doc?.kind}`)
  record('多页 PDF → pageCount=30', doc?.pageCount === 30, `pageCount=${doc?.pageCount}`)
  record('多页 PDF → 每页都有文字', String(doc?.text ?? '').includes('PHASE4E PAGE ONE') && String(doc?.text ?? '').includes('PHASE4E PAGE THIRTY'), '')
  record('多页 PDF 预览不报错', doc?.error === null, String(doc?.error ?? ''))

  /* ============ C. 界面：缩略图 / 指定页 / 缩放 ============ */
  await app.raw('Page.reload', {})
  const navOk = await waitFor(app, `(() => {
    const btn = document.querySelector('[data-testid="act-files"]') || [...document.querySelectorAll('nav button')].find(b => b.textContent.trim() === '文件库')
    if (!btn) return false
    btn.click()
    return true
  })()`)
  record('导航栏出现「文件库」入口', !!navOk, '')

  const listed = await waitFor(app, `document.body.innerText.includes(${JSON.stringify(FILE_NAME)})`)
  record('文件库列出多页 PDF 夹具', !!listed, '')

  await app.evaluate(`(() => {
    const btn = [...document.querySelectorAll('button.link')].find(b => b.textContent.trim() === ${JSON.stringify(FILE_NAME)})
    if (btn) btn.click()
    return true
  })()`)

  const meta1 = await waitFor(app, metaText)
  const p1 = pageOf(meta1)
  record('界面渲染出第 1 页位图', !!p1 && p1.page === 1, meta1 ?? '')
  record('meta 显示共 30 页', !!p1 && p1.total === 30, meta1 ?? '')
  const s1 = sizeOf(meta1)
  record('默认缩放 150% → 宽度 893（A4 页）', !!s1 && s1.w === 893, JSON.stringify(s1))

  const nThumbs = Number(await waitFor(app, thumbCount))
  record('缩略图条渲染出 12 张缩略图', nThumbs === 12, `n=${nThumbs}`)
  const active1 = await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-thumb-1"]'); return el ? el.getAttribute('data-active') : '' })()`)
  record('第 1 页缩略图标记为当前页', active1 === 'true', String(active1))

  // 点第 3 张缩略图 → 大图切到第 3 页
  await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-thumb-3"]'); if (el) el.click(); return true })()`)
  const meta3 = await waitFor(app, waitPage(3))
  record('点缩略图 → 大图切到第 3 页', !!pageOf(meta3) && pageOf(meta3).page === 3, meta3 ?? '')

  // 下一页按钮
  await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-next"]'); if (el) el.click(); return true })()`)
  const meta4 = await waitFor(app, waitPage(4))
  record('下一页按钮 → 第 4 页', !!pageOf(meta4) && pageOf(meta4).page === 4, meta4 ?? '')

  // 页码输入 + 跳转
  await app.evaluate(`(() => {
    const input = document.querySelector('[data-testid="doc-preview-page-input"]')
    if (!input) return false
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(input, '20')
    input.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  })()`)
  await sleep(300)
  await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-goto"]'); if (el) el.click(); return true })()`)
  const meta20 = await waitFor(app, waitPage(20))
  record('页码输入 20 + 跳转 → 第 20 页', !!pageOf(meta20) && pageOf(meta20).page === 20, meta20 ?? '')

  // 缩略图窗口跟随当前页：跳到 20 后窗口应含第 20 页
  const hasThumb20 = await waitFor(app, `!!document.querySelector('[data-testid="doc-preview-thumb-20"]')`)
  record('缩略图窗口跟随当前页（含第 20 页）', !!hasThumb20, '')

  // 缩放切到 200%
  await app.evaluate(`(() => {
    const sel = document.querySelector('[data-testid="doc-preview-zoom"]')
    if (!sel) return false
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set
    setter.call(sel, '2')
    sel.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  })()`)
  const meta200 = await waitFor(app, waitWidth(1224))
  record('缩放 200% → 宽度 1224（第 20 页是 Letter 宽 612）', !!meta200, meta200 ?? '')

  const noErr = !(await app.evaluate(`!!document.querySelector('[data-testid="doc-preview-image-error"]')`))
  record('位图渲染没有报错', noErr, '')
  const noThumbErr = !(await app.evaluate(`!!document.querySelector('[data-testid="doc-preview-thumbs-error"]')`))
  record('缩略图渲染没有报错', noThumbErr, '')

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

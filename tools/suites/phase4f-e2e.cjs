// phase4f 端到端验证：PDF 目录（书签）导航 + 页码范围抽取
// 用法: node phase4f-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = require('../lib/suite-paths.cjs').FIXTURES
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const FILE_NAME = 'ecclaw-phase4f-目录.pdf'
const PLAIN_NAME = 'ecclaw-phase4f-无目录.pdf'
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
  fs.writeFileSync(path.join(LIB_DIR, FILE_NAME), fs.readFileSync(path.join(FIXTURE_DIR, 'outlined.pdf')))
  fs.writeFileSync(path.join(LIB_DIR, PLAIN_NAME), fs.readFileSync(path.join(FIXTURE_DIR, 'plain.pdf')))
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
const waitPage = (n) =>
  `(() => { const el = document.querySelector('[data-testid="doc-preview-image-meta"]'); const m = el ? el.textContent.trim() : ''; return m.includes('第 ${n} /') ? m : '' })()`
const pageOf = (meta) => {
  const m = /第\s*(\d+)\s*\/\s*(\d+)\s*页/.exec(meta ?? '')
  return m ? { page: Number(m[1]), total: Number(m[2]) } : null
}

;(async () => {
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase4f-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 描述提到目录', /outline|目录/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 80))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')
  const props = docTool?.inputSchema?.properties ?? {}
  record('document_preview 新增 startPage 参数', typeof props.startPage?.type === 'string', String(props.startPage?.type ?? ''))
  record('document_preview 新增 endPage 参数', typeof props.endPage?.type === 'string', String(props.endPage?.type ?? ''))

  /* ============ B. 抽取（agent 侧） ============ */
  prepareFixtures()
  const doc = await call('ecclaw_document_preview', { name: FILE_NAME })
  record('带目录 PDF → kind=pdf', doc?.kind === 'pdf', `kind=${doc?.kind}`)
  record('带目录 PDF → pageCount=6', doc?.pageCount === 6, `pageCount=${doc?.pageCount}`)
  record('agent 侧拿到目录（顶层 3 项）', (doc?.outline?.length ?? 0) === 3, `n=${doc?.outline?.length}`)
  record('目录首项 = Chapter One → 第 1 页', doc?.outline?.[0]?.title === 'Chapter One' && doc?.outline?.[0]?.page === 1, JSON.stringify(doc?.outline?.[0] ?? null))
  record('目录含二级（Section 1.1 → 第 2 页）', doc?.outline?.[0]?.children?.[0]?.title === 'Section 1.1' && doc?.outline?.[0]?.children?.[0]?.page === 2, JSON.stringify(doc?.outline?.[0]?.children?.[0] ?? null))
  record('带目录 PDF 预览不报错', doc?.error === null, String(doc?.error ?? ''))

  const ranged = await call('ecclaw_document_preview', { name: FILE_NAME, startPage: 3, endPage: 5 })
  record('agent 侧 startPage/endPage → 只抽 3 页', ranged?.pages?.length === 3, `n=${ranged?.pages?.length}`)
  record('agent 侧 页码序列 3,4,5', (ranged?.pages ?? []).map((p) => p.page).join(',') === '3,4,5', (ranged?.pages ?? []).map((p) => p.page).join(','))
  record('agent 侧 pageStart/pageEnd 回传', ranged?.pageStart === 3 && ranged?.pageEnd === 5, `${ranged?.pageStart}..${ranged?.pageEnd}`)
  record('agent 侧 范围外文字不出现', !String(ranged?.text ?? '').includes('PHASE4F PAGE ONE'), '')
  record('范围外仍有目录（文档级信息）', (ranged?.outline?.length ?? 0) === 3, `n=${ranged?.outline?.length}`)

  const plainDoc = await call('ecclaw_document_preview', { name: PLAIN_NAME })
  record('无书签 PDF → 目录为空数组', Array.isArray(plainDoc?.outline) && plainDoc.outline.length === 0, `n=${plainDoc?.outline?.length}`)

  /* ============ C. 界面：目录面板 ============ */
  await app.raw('Page.reload', {})
  const navOk = await waitFor(app, `(() => {
    const btn = document.querySelector('[data-testid="act-files"]') || [...document.querySelectorAll('nav button')].find(b => b.textContent.trim() === '文件库')
    if (!btn) return false
    btn.click()
    return true
  })()`)
  record('导航栏出现「文件库」入口', !!navOk, '')

  const listed = await waitFor(app, `document.body.innerText.includes(${JSON.stringify(FILE_NAME)})`)
  record('文件库列出带目录 PDF 夹具', !!listed, '')

  await app.evaluate(`(() => {
    const btn = [...document.querySelectorAll('button.link')].find(b => b.textContent.trim() === ${JSON.stringify(FILE_NAME)})
    if (btn) btn.click()
    return true
  })()`)

  const outlineBox = await waitFor(app, `!!document.querySelector('[data-testid="doc-preview-outline"]')`)
  record('界面渲染出目录面板', !!outlineBox, '')
  const outlineCount = Number(await waitFor(app, `document.querySelectorAll('[data-testid^="doc-preview-outline-"]').length`))
  record('目录面板 5 项（3 顶层 + 2 子项）', outlineCount === 5, `n=${outlineCount}`)
  const first = await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-outline-0"]'); return el ? el.getAttribute('data-page') + '/' + el.getAttribute('data-depth') : '' })()`)
  record('目录首项 → 第 1 页（顶层）', first === '1/0', String(first))
  const second = await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-outline-1"]'); return el ? el.getAttribute('data-page') + '/' + el.getAttribute('data-depth') : '' })()`)
  record('目录第 2 项 → 第 2 页（二级）', second === '2/1', String(second))

  // 点目录最后一项（Appendix → 第 6 页）→ 大图跳过去
  await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-outline-4"]'); if (el) el.click(); return true })()`)
  const meta6 = await waitFor(app, waitPage(6))
  record('点目录项 → 大图跳到对应页', !!pageOf(meta6) && pageOf(meta6).page === 6, meta6 ?? '')

  /* ============ D. 不报错 ============ */
  const noErr = !(await app.evaluate(`!!document.querySelector('[data-testid="doc-preview-image-error"]')`))
  record('位图渲染没有报错', noErr, '')
  const noPreviewErr = !(await app.evaluate(`!!document.querySelector('[data-testid="doc-preview-error"]')`))
  record('预览没有报错', noPreviewErr, '')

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

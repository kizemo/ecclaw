// phase3w 端到端验证：文档预览增强（DOCX 抽取 + PDF 位图渲染）
// 用法: node phase3w-e2e.cjs <hostServerPath> <bridgeFile>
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
  const payload = { jsonrpc: '2.0', id, method }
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
  const docx = path.join(LIB_DIR, 'ecclaw-phase3w-报价单.docx')
  const empty = path.join(LIB_DIR, 'ecclaw-phase3w-empty.docx')
  const pdf = path.join(LIB_DIR, 'ecclaw-phase3w-sample.pdf')
  fs.writeFileSync(docx, fs.readFileSync(path.join(FIXTURE_DIR, 'quote.docx')))
  fs.writeFileSync(empty, fs.readFileSync(path.join(FIXTURE_DIR, 'empty.docx')))
  fs.writeFileSync(pdf, fs.readFileSync(path.join(FIXTURE_DIR, 'cn.pdf')))
  return { docx, empty, pdf }
}

;(async () => {
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase3w-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 描述已覆盖 DOCX', /DOCX/i.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 清单：认出 DOCX ============ */
  const fx = prepareFixtures()
  const list = await call('ecclaw_document_preview', {})
  const arr = Array.isArray(list) ? list : []
  const docxItem = arr.find((i) => i.name === path.basename(fx.docx))
  record('清单里能认出 DOCX（kind=docx）', docxItem?.kind === 'docx', JSON.stringify(docxItem ?? {}))
  record('空 DOCX 也标 kind=docx', arr.find((i) => i.name === path.basename(fx.empty))?.kind === 'docx', '')
  record('同一份清单里 PDF 仍是 kind=pdf', arr.find((i) => i.name === path.basename(fx.pdf))?.kind === 'pdf', '')

  /* ============ C. DOCX 抽取 ============ */
  const docx = await call('ecclaw_document_preview', { name: path.basename(fx.docx) })
  const docxText = String(docx?.text ?? '')
  record('DOCX 预览 → kind=docx', docx?.kind === 'docx', `kind=${docx?.kind}`)
  record('抽出中文段落', docxText.includes('供应商报价单'), docxText.slice(0, 60))
  record('抽到颜色（NFKC/实体正常）', docxText.includes('颜色'), '')
  record('表格按行列展开（a | b | c）', docxText.includes('款号 | 颜色 | 单价') && docxText.includes('A102 | 米白 | 58'), docxText.slice(0, 160))
  record('XML 实体被解码（&amp; / 数字实体）', docxText.includes('备注 & 实体 颜色 OK'), docxText.match(/备注.*/)?.[0] ?? '')
  record('制表符归一化为空格（款号 A102）', /款号 A102/.test(docxText), JSON.stringify(docxText.match(/款号.*A102/)?.[0] ?? ''))
  record('DOCX 没有页概念（pageCount=null / pages=[]）', docx?.pageCount === null && Array.isArray(docx?.pages) && docx.pages.length === 0, '')
  record('未标记截断', docx?.truncated === false, `truncated=${docx?.truncated}`)
  record('DOCX 预览不报错', docx?.error === null, String(docx?.error ?? ''))

  const capped = await call('ecclaw_document_preview', { name: path.basename(fx.docx), maxChars: 8 })
  // phase63 新口径：截断 = 正文(≤maxChars) + [注意：…已截断…] 提示行，旧断言「总长 ≤8」过期
  record('DOCX maxChars 截断 → truncated=true + 提示行', capped?.truncated === true && /\[注意：文档过长，已截断/.test(String(capped?.text ?? '')) && String(capped?.text ?? '').split('\n[注意')[0].length <= 8, `len=${String(capped?.text ?? '').length}`)

  const empty = await call('ecclaw_document_preview', { name: path.basename(fx.empty) })
  record('空 DOCX → 明确错误（不抛栈）', /没有可抽取的文字/.test(String(empty?.error ?? '')), String(empty?.error ?? ''))

  /* ============ D. PDF 文本回归（位图不影响文本接口） ============ */
  const pdf = await call('ecclaw_document_preview', { name: path.basename(fx.pdf) })
  record('PDF 文本预览仍然正常', pdf?.kind === 'pdf' && String(pdf?.text ?? '').includes('报价单'), `kind=${pdf?.kind}`)

  /* ============ E. 界面：DOCX ============ */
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
  record('文件库列出测试 DOCX', listText.includes(path.basename(fx.docx)), '')
  record('DOCX 条目标了「DOCX 预览」', listText.includes('DOCX 预览'), '')

  await app.evaluate(`(() => {
    const btn = [...document.querySelectorAll('button.link')].find(b => b.textContent.trim() === ${JSON.stringify(path.basename(fx.docx))})
    if (btn) btn.click()
    return true
  })()`)
  let docxUi = ''
  let docxMeta = ''
  for (let i = 0; i < 40; i++) {
    docxMeta = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-meta"]'); return el ? el.textContent.trim() : '' })()`))
    docxUi = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-text"]'); return el ? el.textContent.trim() : '' })()`))
    if (docxUi && docxMeta) break
    await sleep(500)
  }
  docxMeta = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-meta"]'); return el ? el.textContent.trim() : '' })()`))
  record('界面显示 DOCX 预览信息', /DOCX · 文本预览/.test(docxMeta), docxMeta)
  record('界面显示 DOCX 抽出的文本', docxUi.includes('供应商报价单') && docxUi.includes('颜色'), docxUi.slice(0, 60))

  /* ============ F. 界面：PDF 位图 ============ */
  await app.evaluate(`(() => {
    const btn = [...document.querySelectorAll('button.link')].find(b => b.textContent.trim() === ${JSON.stringify(path.basename(fx.pdf))})
    if (btn) btn.click()
    return true
  })()`)
  let img = null
  for (let i = 0; i < 60; i++) {
    img = await app.evaluate(`(() => {
      const el = document.querySelector('[data-testid="doc-preview-image"]')
      if (!el) return null
      return { w: el.naturalWidth, h: el.naturalHeight, src: String(el.src || '').slice(0, 22), complete: el.complete }
    })()`)
    if (img && img.complete && img.w > 0) break
    await sleep(500)
  }
  record('PDF 位图 <img> 已渲染（naturalWidth>0）', !!img && img.w > 0 && img.h > 0, JSON.stringify(img))
  record('位图是 PNG data URL', !!img && img.src.startsWith('data:image/png;base64'), String(img?.src ?? ''))

  let imgMeta = ''
  for (let i = 0; i < 40; i++) {
    imgMeta = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-image-meta"]'); return el ? el.textContent.trim() : '' })()`))
    if (imgMeta) break
    await sleep(500)
  }
  record('位图信息显示页码与尺寸', /第 1 \/ \d+ 页/.test(imgMeta) && /\d+×\d+/.test(imgMeta), imgMeta)
  record('位图渲染没有报错', !(await app.evaluate(`!!document.querySelector('[data-testid="doc-preview-image-error"]')`)), '')

  const fails = results.filter((r) => !r.ok).length
  const passes = results.length - fails
  console.log(`\n断言整体通过 = ${fails === 0}（${passes}/${results.length}）`)
  console.log(JSON.stringify(results, null, 2))
  clearInterval(timer)
  process.exit(fails === 0 ? 0 : 1)
})().catch((e) => {
  console.error('PHASE3W-ERR', e && e.message)
  console.log(`\n断言整体通过 = false（${results.filter((r) => r.ok).length}/${results.length}）`)
  process.exit(1)
})
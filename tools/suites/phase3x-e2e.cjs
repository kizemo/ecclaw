// phase3x 端到端验证：PPTX / XLSX 抽取（复用 zip + XML 路径）
// 用法: node phase3x-e2e.cjs <hostServerPath> <bridgeFile>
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
  const pptx = path.join(LIB_DIR, 'ecclaw-phase3x-汇报.pptx')
  const xlsx = path.join(LIB_DIR, 'ecclaw-phase3x-报价表.xlsx')
  const empty = path.join(LIB_DIR, 'ecclaw-phase3x-empty.xlsx')
  const docx = path.join(LIB_DIR, 'ecclaw-phase3x-报价单.docx')
  const pdf = path.join(LIB_DIR, 'ecclaw-phase3x-sample.pdf')
  fs.writeFileSync(pptx, fs.readFileSync(path.join(FIXTURE_DIR, 'deck.pptx')))
  fs.writeFileSync(xlsx, fs.readFileSync(path.join(FIXTURE_DIR, 'table.xlsx')))
  fs.writeFileSync(empty, fs.readFileSync(path.join(FIXTURE_DIR, 'empty.xlsx')))
  fs.writeFileSync(docx, fs.readFileSync(path.join(FIXTURE_DIR, 'quote.docx')))
  fs.writeFileSync(pdf, fs.readFileSync(path.join(FIXTURE_DIR, 'cn.pdf')))
  return { pptx, xlsx, empty, docx, pdf }
}

/* ---------------- 界面：点开某个文件并等出文本预览 ---------------- */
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
  meta = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-meta"]'); return el ? el.textContent.trim() : '' })()`))
  return { text, meta }
}

;(async () => {
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase3x-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record(
    'document_preview 描述已覆盖 PPTX / XLSX',
    /PPTX/.test(docTool?.description ?? '') && /XLSX/.test(docTool?.description ?? ''),
    String(docTool?.description ?? '').slice(0, 60)
  )
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 清单：认出 PPTX / XLSX ============ */
  const fx = prepareFixtures()
  const list = await call('ecclaw_document_preview', {})
  const arr = Array.isArray(list) ? list : []
  const kindOf = (p) => arr.find((i) => i.name === path.basename(p))?.kind
  record('清单里能认出 PPTX（kind=pptx）', kindOf(fx.pptx) === 'pptx', JSON.stringify(arr.find((i) => i.name === path.basename(fx.pptx)) ?? {}))
  record('清单里能认出 XLSX（kind=xlsx）', kindOf(fx.xlsx) === 'xlsx', JSON.stringify(arr.find((i) => i.name === path.basename(fx.xlsx)) ?? {}))
  record('DOCX 仍然认得（kind=docx，判定路径没被改坏）', kindOf(fx.docx) === 'docx', `kind=${kindOf(fx.docx)}`)
  record('PDF 仍然是 kind=pdf', kindOf(fx.pdf) === 'pdf', `kind=${kindOf(fx.pdf)}`)

  /* ============ C. PPTX 抽取 ============ */
  const pptx = await call('ecclaw_document_preview', { name: path.basename(fx.pptx) })
  const pptxText = String(pptx?.text ?? '')
  record('PPTX 预览 → kind=pptx', pptx?.kind === 'pptx', `kind=${pptx?.kind}`)
  record('PPTX 抽出标题文字', pptxText.includes('季度复盘'), pptxText.slice(0, 40))
  record('PPTX XML 实体被解码（营收 & 利润）', pptxText.includes('营收 & 利润'), pptxText.match(/营收.*/)?.[0] ?? '')
  record('PPTX 换行保留（要点一 / 要点二 各一行）', /要点一\n要点二/.test(pptxText), JSON.stringify(pptxText.match(/要点一.{0,12}/)?.[0] ?? ''))
  record('PPTX 第二页也抽到（下季度计划）', pptxText.includes('下季度计划'), '')
  record('PPTX 实体 <> 也被解码（渠道 A <华东>）', pptxText.includes('渠道 A <华东>'), pptxText.match(/渠道.*/)?.[0] ?? '')
  record('PPTX 有幻灯片分隔标记', pptxText.includes('[幻灯片 1]') && pptxText.includes('[幻灯片 2]'), '')
  record('PPTX 没有页概念（pageCount=null / pages=[]）', pptx?.pageCount === null && Array.isArray(pptx?.pages) && pptx.pages.length === 0, '')
  record('PPTX 未标记截断', pptx?.truncated === false, `truncated=${pptx?.truncated}`)
  record('PPTX 预览不报错', pptx?.error === null, String(pptx?.error ?? ''))

  const pptxCapped = await call('ecclaw_document_preview', { name: path.basename(fx.pptx), maxChars: 8 })
  // phase63 新口径：正文(≤maxChars) + 截断提示行
  record('PPTX maxChars 截断 → truncated=true + 提示行', pptxCapped?.truncated === true && /\[注意：文档过长，已截断/.test(String(pptxCapped?.text ?? '')) && String(pptxCapped?.text ?? '').split('\n[注意')[0].length <= 8, `len=${String(pptxCapped?.text ?? '').length}`)

  /* ============ D. XLSX 抽取 ============ */
  const xlsx = await call('ecclaw_document_preview', { name: path.basename(fx.xlsx) })
  const xlsxText = String(xlsx?.text ?? '')
  record('XLSX 预览 → kind=xlsx', xlsx?.kind === 'xlsx', `kind=${xlsx?.kind}`)
  record('XLSX 有工作表分隔标记', xlsxText.includes('[工作表 报价]') && xlsxText.includes('[工作表 说明]'), '')
  record('XLSX 表头行按列展开', xlsxText.includes('款号 | 颜色 | 单价'), xlsxText.match(/款号.*/)?.[0] ?? '')
  record('XLSX 共享字符串 + 数字单元格', xlsxText.includes('A102 | 米白 | 58'), xlsxText.match(/A102.*/)?.[0] ?? '')
  record('XLSX 内联字符串（inlineStr）被抽到', xlsxText.includes('合计'), xlsxText.match(/合计.*/)?.[0] ?? '')
  record('XLSX 缺列会补空（合计 | | 58；空白按全局归一化压成单空格）', xlsxText.includes('合计 | | 58'), xlsxText.match(/合计.*/)?.[0] ?? '')
  record('XLSX 第二个工作表也有内容', xlsxText.includes('报价以人民币计'), '')
  record('XLSX 没有页概念（pageCount=null / pages=[]）', xlsx?.pageCount === null && Array.isArray(xlsx?.pages) && xlsx.pages.length === 0, '')
  record('XLSX 未标记截断', xlsx?.truncated === false, `truncated=${xlsx?.truncated}`)
  record('XLSX 预览不报错', xlsx?.error === null, String(xlsx?.error ?? ''))

  const xlsxCapped = await call('ecclaw_document_preview', { name: path.basename(fx.xlsx), maxChars: 8 })
  // phase63 新口径：正文(≤maxChars) + 截断提示行
  record('XLSX maxChars 截断 → truncated=true + 提示行', xlsxCapped?.truncated === true && /\[注意：文档过长，已截断/.test(String(xlsxCapped?.text ?? '')) && String(xlsxCapped?.text ?? '').split('\n[注意')[0].length <= 8, `len=${String(xlsxCapped?.text ?? '').length}`)

  const emptyXlsx = await call('ecclaw_document_preview', { name: path.basename(fx.empty) })
  record('空 XLSX → 明确错误（不抛栈）', /没有可抽取的文字/.test(String(emptyXlsx?.error ?? '')), String(emptyXlsx?.error ?? ''))

  /* ============ E. DOCX / PDF 回归（判定路径改了，回归必须护住） ============ */
  const docx = await call('ecclaw_document_preview', { name: path.basename(fx.docx) })
  record('DOCX 文本预览仍然正常', docx?.kind === 'docx' && String(docx?.text ?? '').includes('供应商报价单'), `kind=${docx?.kind}`)
  const pdf = await call('ecclaw_document_preview', { name: path.basename(fx.pdf) })
  record('PDF 文本预览仍然正常', pdf?.kind === 'pdf' && String(pdf?.text ?? '').includes('报价单'), `kind=${pdf?.kind}`)

  /* ============ F. 界面：PPTX / XLSX ============ */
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
    if (listText.includes(path.basename(fx.pptx)) && listText.includes(path.basename(fx.xlsx))) break
    await sleep(500)
  }
  record('文件库列出测试 PPTX', listText.includes(path.basename(fx.pptx)), '')
  record('文件库列出测试 XLSX', listText.includes(path.basename(fx.xlsx)), '')
  record('PPTX 条目标了「PPTX 预览」', listText.includes('PPTX 预览'), '')
  record('XLSX 条目标了「XLSX 预览」', listText.includes('XLSX 预览'), '')

  const pptxUi = await openAndReadText(app, path.basename(fx.pptx))
  record('界面显示 PPTX 预览信息', /PPTX · 文本预览/.test(pptxUi.meta), pptxUi.meta)
  record('界面显示 PPTX 抽出的文本', pptxUi.text.includes('季度复盘') && pptxUi.text.includes('下季度计划'), pptxUi.text.slice(0, 60))

  const xlsxUi = await openAndReadText(app, path.basename(fx.xlsx))
  record('界面显示 XLSX 预览信息', /XLSX · 文本预览/.test(xlsxUi.meta), xlsxUi.meta)
  record('界面显示 XLSX 抽出的文本', xlsxUi.text.includes('款号') && xlsxUi.text.includes('A102'), xlsxUi.text.slice(0, 60))

  const fails = results.filter((r) => !r.ok).length
  const passes = results.length - fails
  console.log(`\n断言整体通过 = ${fails === 0}（${passes}/${results.length}）`)
  console.log(JSON.stringify(results, null, 2))
  clearInterval(timer)
  process.exit(fails === 0 ? 0 : 1)
})().catch((e) => {
  console.error('PHASE3X-ERR', e && e.message)
  console.log(`\n断言整体通过 = false（${results.filter((r) => r.ok).length}/${results.length}）`)
  process.exit(1)
})

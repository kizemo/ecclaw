// phase4l 端到端验证：链接 + 批注（DOCX / XLSX 双格式）
// 用法: node phase4l-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = require('../lib/suite-paths.cjs').FIXTURES
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* 期望：整行相等（NFKC 归一化后中文全角标点会变成半角） */
const XLSX_EXPECT = [
  '[工作表 链接批注]',
  '官网 [链接: https://example.com/docs] | 普通格',
  '区间首格 [链接: https://example.com/range] | 内部链接 [链接: Sheet2!A1]',
  '区间次格 [链接: https://example.com/range] | 两个批注 [批注(甲): 第一条] [批注(乙): 第二条]',
  '红字链接 [链接: https://example.com/red] [颜色:红] | 链接加批注 [链接: https://example.com/both] [批注(甲): 同格批注]'
]
const DOCX_EXPECT = [
  '参考 外部站点 结束 [链接: https://example.com/a]',
  '内部锚点 [链接: #书签]',
  '待复核段落 [批注(审阅人): 这段需要和法务确认]',
  '| 表格链接 [链接: https://example.com/b] | 表格批注 [批注(甲): 表格里的意见] |',
  '| --- | --- |',
  '普通段落'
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
const countOf = (text, re) => (text.match(re) ?? []).length

/* ---------------- 夹具 ---------------- */
function prepareFixtures() {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  const xlsx = path.join(LIB_DIR, 'ecclaw-phase4l-linkcomment.xlsx')
  const docx = path.join(LIB_DIR, 'ecclaw-phase4l-linkcomment.docx')
  const plainXlsx = path.join(LIB_DIR, 'ecclaw-phase4l-plain.xlsx')
  const plainDocx = path.join(LIB_DIR, 'ecclaw-phase4l-plain.docx')
  fs.writeFileSync(xlsx, fs.readFileSync(path.join(FIXTURE_DIR, 'linkcomment.xlsx')))
  fs.writeFileSync(docx, fs.readFileSync(path.join(FIXTURE_DIR, 'linkcomment.docx')))
  fs.writeFileSync(plainXlsx, fs.readFileSync(path.join(FIXTURE_DIR, 'plain4l.xlsx')))
  fs.writeFileSync(plainDocx, fs.readFileSync(path.join(FIXTURE_DIR, 'plain4l.docx')))
  return { xlsx, docx, plainXlsx, plainDocx }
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
    clientInfo: { name: 'ecclaw-phase4l-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 DOCX 与 XLSX', /DOCX/.test(docTool?.description ?? '') && /XLSX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 抽取 ============ */
  const fx = prepareFixtures()

  const xdoc = await call('ecclaw_document_preview', { name: path.basename(fx.xlsx) })
  const xtext = String(xdoc?.text ?? '')
  const xlines = xtext.split('\n')
  record('XLSX 夹具 → kind=xlsx', xdoc?.kind === 'xlsx', `kind=${xdoc?.kind}`)
  record('XLSX 夹具预览不报错', xdoc?.error === null, String(xdoc?.error ?? ''))
  XLSX_EXPECT.forEach((want, i) => {
    record(`XLSX 第 ${i + 1} 行 → ${JSON.stringify(want)}`, xlines[i] === want, JSON.stringify(xlines[i] ?? '<missing>'))
  })
  record('XLSX 行数 = 5', xlines.length === XLSX_EXPECT.length, `行数=${xlines.length}`)
  record('XLSX 链接标记 6 个', countOf(xtext, /\[链接: /g) === 6, `count=${countOf(xtext, /\[链接: /g)}`)
  record('XLSX 批注标记 3 个', countOf(xtext, /\[批注\(/g) === 3, `count=${countOf(xtext, /\[批注\(/g)}`)

  const ddoc = await call('ecclaw_document_preview', { name: path.basename(fx.docx) })
  const dtext = String(ddoc?.text ?? '')
  const dlines = dtext.split('\n')
  record('DOCX 夹具 → kind=docx', ddoc?.kind === 'docx', `kind=${ddoc?.kind}`)
  record('DOCX 夹具预览不报错', ddoc?.error === null, String(ddoc?.error ?? ''))
  DOCX_EXPECT.forEach((want, i) => {
    record(`DOCX 第 ${i + 1} 行 → ${JSON.stringify(want)}`, dlines[i] === want, JSON.stringify(dlines[i] ?? '<missing>'))
  })
  record('DOCX 行数 = 6', dlines.length === DOCX_EXPECT.length, `行数=${dlines.length}`)
  record('DOCX 链接标记 3 个', countOf(dtext, /\[链接: /g) === 3, `count=${countOf(dtext, /\[链接: /g)}`)
  record('DOCX 批注标记 2 个', countOf(dtext, /\[批注\(/g) === 2, `count=${countOf(dtext, /\[批注\(/g)}`)

  /* ---- 负向：无链接无批注的文档输出不变，且不产生任何标记 ---- */
  const pdoc = await call('ecclaw_document_preview', { name: path.basename(fx.plainXlsx) })
  const ptext = String(pdoc?.text ?? '')
  record('负向 · 无标记 XLSX 输出逐行不变', ptext === '[工作表 链接批注]\n季度 | 10\n合计 | 20', JSON.stringify(ptext))
  record('负向 · 无标记 XLSX 不产生链接/批注标记', !ptext.includes('[链接: ') && !ptext.includes('[批注('), '')
  const pddoc = await call('ecclaw_document_preview', { name: path.basename(fx.plainDocx) })
  const pdtext = String(pddoc?.text ?? '')
  record('负向 · 无标记 DOCX 输出逐行不变', pdtext === '普通段落\n| 单元格 |\n| --- |', JSON.stringify(pdtext))
  record('负向 · 无标记 DOCX 不产生链接/批注标记', !pdtext.includes('[链接: ') && !pdtext.includes('[批注('), '')
  record('负向 · 链接与批注文本里没有裸 NUL 哨兵', !xtext.includes(String.fromCharCode(0)) && !dtext.includes(String.fromCharCode(0)), '')
  record('负向 · 批注标记跟在宿主文本之后（不在行首）', dlines.every((l) => !l.startsWith('[批注(')), '')
  record(
    '负向 · 颜色标记仍在最末（链接不抢位置）',
    xlines.some((l) => l.includes('[链接: https://example.com/red] [颜色:红]')),
    ''
  )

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
    if (listText.includes(path.basename(fx.xlsx))) break
    await sleep(500)
  }
  record('文件库列出 XLSX 夹具', listText.includes(path.basename(fx.xlsx)), '')

  const ui = await openAndReadText(app, path.basename(fx.xlsx))
  record('界面 meta 显示 XLSX 预览', /XLSX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示链接与批注', ui.text.includes('[链接: https://example.com/docs]') && ui.text.includes('[批注(甲): 第一条]'), ui.text.slice(0, 120))

  const uiDocx = await openAndReadText(app, path.basename(fx.docx))
  record('界面 meta 显示 DOCX 预览', /DOCX · 文本预览/.test(uiDocx.meta), uiDocx.meta)
  record('界面显示 DOCX 批注', uiDocx.text.includes('[批注(审阅人): 这段需要和法务确认]'), uiDocx.text.slice(0, 120))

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

// phase4m 端到端验证：XLSX 公式（普通/共享/数组）+ DOCX 修订痕迹（插入/删除/移动）
// 用法: node phase4m-e2e.cjs <hostServerPath> <bridgeFile>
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
const FORMULA_EXPECT = [
  '[工作表 公式]',
  '30 [公式: SUM(B1:B9)] | 5',
  '30元 [公式: CONCAT(A1,"元")]',
  '10 [公式: B1*2]',
  '40 [公式: SUM(A1:A3)(数组→A4:A6)]'
]
const SHARED_EXPECT = ['[工作表 共享]', '2 [公式: B1*2(共享→A1:A3)]', '4 [公式: 共享 B1*2]', '6 [公式: 共享 B1*2]']
const TRACKED_EXPECT = ['新增的内容中间 [修订+张三(2026-01-01T00:00:00Z): 新增的内容] [修订-李四(2026-01-02T00:00:00Z): 删掉的内容]', '普通段落']
const MOVE_EXPECT = ['移动后文字 [修订-王五(2026-01-03T00:00:00Z): 移动前文字] [修订+王五(2026-01-03T00:00:00Z): 移动后文字]']
const MIX_EXPECT = ['新插入链接文字普通 [修订+张三(2026-01-01T00:00:00Z): 新插入] [链接: https://example.com/x] [批注(审阅人): 批注正文]']
const PLAIN_XLSX_EXPECT = '[工作表 普通]\n季度 | 10\n合计 | 20\n=SUM(A1:A2) | 30'
const PLAIN_DOCX_EXPECT = '普通段落\n| 单元格 |\n| --- |'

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
  const names = [
    'formula4m.xlsx',
    'shared4m.xlsx',
    'tracked4m.docx',
    'move4m.docx',
    'mix4m.docx',
    'pmark4m.docx',
    'plain4m.xlsx',
    'plain4m.docx'
  ]
  const out = {}
  for (const n of names) {
    const dest = path.join(LIB_DIR, 'ecclaw-phase4m-' + n)
    fs.writeFileSync(dest, fs.readFileSync(path.join(FIXTURE_DIR, n)))
    out[n] = dest
  }
  return out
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
    clientInfo: { name: 'ecclaw-phase4m-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面（不新增工具，仍是 27） ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍覆盖 DOCX 与 XLSX', /DOCX/.test(docTool?.description ?? '') && /XLSX/.test(docTool?.description ?? ''), String(docTool?.description ?? '').slice(0, 60))
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 抽取 ============ */
  const fx = prepareFixtures()

  const xdoc = await call('ecclaw_document_preview', { name: 'ecclaw-phase4m-formula4m.xlsx' })
  const xtext = String(xdoc?.text ?? '')
  const xlines = xtext.split('\n')
  record('XLSX 公式夹具 → kind=xlsx', xdoc?.kind === 'xlsx', `kind=${xdoc?.kind}`)
  record('XLSX 公式夹具预览不报错', xdoc?.error === null, String(xdoc?.error ?? ''))
  FORMULA_EXPECT.forEach((want, i) => {
    record(`XLSX 公式第 ${i + 1} 行 → ${JSON.stringify(want)}`, xlines[i] === want, JSON.stringify(xlines[i] ?? '<missing>'))
  })
  record('XLSX 公式行数 = 5', xlines.length === FORMULA_EXPECT.length, `行数=${xlines.length}`)
  record('XLSX 公式标记 4 个', countOf(xtext, /\[公式: /g) === 4, `count=${countOf(xtext, /\[公式: /g)}`)

  const sdoc = await call('ecclaw_document_preview', { name: 'ecclaw-phase4m-shared4m.xlsx' })
  const stext = String(sdoc?.text ?? '')
  const slines = stext.split('\n')
  record('XLSX 共享公式夹具 → kind=xlsx', sdoc?.kind === 'xlsx', `kind=${sdoc?.kind}`)
  record('XLSX 共享公式夹具预览不报错', sdoc?.error === null, String(sdoc?.error ?? ''))
  SHARED_EXPECT.forEach((want, i) => {
    record(`XLSX 共享公式第 ${i + 1} 行 → ${JSON.stringify(want)}`, slines[i] === want, JSON.stringify(slines[i] ?? '<missing>'))
  })
  record('XLSX 共享公式行数 = 4', slines.length === SHARED_EXPECT.length, `行数=${slines.length}`)
  record('XLSX 共享公式标记 3 个', countOf(stext, /\[公式: /g) === 3, `count=${countOf(stext, /\[公式: /g)}`)
  record('XLSX 共享公式 follower 标注为「共享」', stext.includes('[公式: 共享 B1*2]'), '')

  const tdoc = await call('ecclaw_document_preview', { name: 'ecclaw-phase4m-tracked4m.docx' })
  const ttext = String(tdoc?.text ?? '')
  const tlines = ttext.split('\n')
  record('DOCX 修订夹具 → kind=docx', tdoc?.kind === 'docx', `kind=${tdoc?.kind}`)
  record('DOCX 修订夹具预览不报错', tdoc?.error === null, String(tdoc?.error ?? ''))
  TRACKED_EXPECT.forEach((want, i) => {
    record(`DOCX 修订第 ${i + 1} 行 → ${JSON.stringify(want)}`, tlines[i] === want, JSON.stringify(tlines[i] ?? '<missing>'))
  })
  record('DOCX 修订行数 = 2', tlines.length === TRACKED_EXPECT.length, `行数=${tlines.length}`)
  record('DOCX 修订标记 2 个', countOf(ttext, /\[修订[+-]/g) === 2, `count=${countOf(ttext, /\[修订[+-]/g)}`)

  const mdoc = await call('ecclaw_document_preview', { name: 'ecclaw-phase4m-move4m.docx' })
  const mtext = String(mdoc?.text ?? '')
  const mlines = mtext.split('\n')
  record('DOCX 移动修订夹具 → kind=docx', mdoc?.kind === 'docx', `kind=${mdoc?.kind}`)
  record('DOCX 移动修订夹具预览不报错', mdoc?.error === null, String(mdoc?.error ?? ''))
  MOVE_EXPECT.forEach((want, i) => {
    record(`DOCX 移动修订第 ${i + 1} 行 → ${JSON.stringify(want)}`, mlines[i] === want, JSON.stringify(mlines[i] ?? '<missing>'))
  })
  record('DOCX 移动修订标记 2 个', countOf(mtext, /\[修订[+-]/g) === 2, `count=${countOf(mtext, /\[修订[+-]/g)}`)

  const mixdoc = await call('ecclaw_document_preview', { name: 'ecclaw-phase4m-mix4m.docx' })
  const mixtext = String(mixdoc?.text ?? '')
  record('DOCX 混排夹具 → kind=docx', mixdoc?.kind === 'docx', `kind=${mixdoc?.kind}`)
  record('DOCX 混排夹具预览不报错', mixdoc?.error === null, String(mixdoc?.error ?? ''))
  record('DOCX 混排输出行 → 修订在前、链接次之、批注最后', mixtext.split('\n')[0] === MIX_EXPECT[0], JSON.stringify(mixtext.split('\n')[0] ?? '<missing>'))
  record('DOCX 混排修订标记 1 个', countOf(mixtext, /\[修订[+-]/g) === 1, `count=${countOf(mixtext, /\[修订[+-]/g)}`)

  /* ---- 负向 ---- */
  const pdoc = await call('ecclaw_document_preview', { name: 'ecclaw-phase4m-plain4m.xlsx' })
  const ptext = String(pdoc?.text ?? '')
  record('负向 · 无公式 XLSX 输出逐字不变', ptext === PLAIN_XLSX_EXPECT, JSON.stringify(ptext))
  record('负向 · 无公式 XLSX 不产生公式标记', !ptext.includes('[公式: '), '')
  const pddoc = await call('ecclaw_document_preview', { name: 'ecclaw-phase4m-plain4m.docx' })
  const pdtext = String(pddoc?.text ?? '')
  record('负向 · 无修订 DOCX 输出逐字不变', pdtext === PLAIN_DOCX_EXPECT, JSON.stringify(pdtext))
  record('负向 · 无修订 DOCX 不产生修订标记', !pdtext.includes('[修订'), '')
  const mkdoc = await call('ecclaw_document_preview', { name: 'ecclaw-phase4m-pmark4m.docx' })
  const mktext = String(mkdoc?.text ?? '')
  record('负向 · 段落标记修订（pPr/rPr/ins 空壳）不产生标记', mktext === '段落标记被插入', JSON.stringify(mktext))
  record('负向 · 公式 / 修订文本里没有裸 NUL 哨兵', !xtext.includes(String.fromCharCode(0)) && !ttext.includes(String.fromCharCode(0)), '')
  record('负向 · 修订标记跟在宿主文本之后（不在行首）', tlines.every((l) => !l.startsWith('[修订')), '')
  record('负向 · 公式标记跟在单元格值之后（不在行首）', xlines.every((l) => !l.startsWith('[公式: ')), '')
  record('负向 · 删除内容不混进正文流', !ttext.includes('删掉的内容' + '\n') && ttext.includes('[修订-李四(2026-01-02T00:00:00Z): 删掉的内容]'), '')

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
    if (listText.includes('ecclaw-phase4m-formula4m.xlsx')) break
    await sleep(500)
  }
  record('文件库列出 XLSX 夹具', listText.includes('ecclaw-phase4m-formula4m.xlsx'), '')

  const ui = await openAndReadText(app, 'ecclaw-phase4m-formula4m.xlsx')
  record('界面 meta 显示 XLSX 预览', /XLSX · 文本预览/.test(ui.meta), ui.meta)
  record('界面显示公式标记', ui.text.includes('[公式: SUM(B1:B9)]'), ui.text.slice(0, 120))

  const uiDocx = await openAndReadText(app, 'ecclaw-phase4m-tracked4m.docx')
  record('界面 meta 显示 DOCX 预览', /DOCX · 文本预览/.test(uiDocx.meta), uiDocx.meta)
  record('界面显示修订标记', uiDocx.text.includes('[修订+张三(2026-01-01T00:00:00Z): 新增的内容]'), uiDocx.text.slice(0, 120))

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

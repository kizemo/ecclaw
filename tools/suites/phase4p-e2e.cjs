// phase4p 端到端验证：PDF 链接 / 注释 / 表单域 / 元数据（工具面 / 抽取 / 界面）
// 用法: node phase4p-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const FIXTURE_DIR = require('../lib/suite-paths.cjs').FIXTURES
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const META_LINE = '[文档信息] 标题: PDF 文档标题 · 作者: PDF 作者名 · 主题: PDF 主题 · 关键词: 关键词一,关键词二 · 创建工具: 测试工具 · 生成器: 测试PDF生成器 · 创建时间: 2026-01-01 12:00:00'
const ANNOT_NAME = 'ecclaw-phase4p-annots.pdf'
const CLEAN_NAME = 'ecclaw-phase4p-clean.pdf'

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
/** 造一个单页 PDF（无注释 / 无 Info）→ 回归红线用 */
function mkCleanPdf() {
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ]
  const stream = 'BT /F1 14 Tf 20 120 Td (Clean Body Text) Tj ET'
  objs.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`)
  let out = '%PDF-1.4\n'
  const offs = []
  objs.forEach((b, i) => {
    offs.push(out.length)
    out += `${i + 1} 0 obj\n${b}\nendobj\n`
  })
  const xref = out.length
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  for (const o of offs) out += `${String(o).padStart(10, '0')} 00000 n \n`
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(out, 'latin1')
}

function prepareFixtures() {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  const src = path.join(FIXTURE_DIR, 'probe4p', 'a6-pdf-annots.pdf')
  fs.writeFileSync(path.join(LIB_DIR, ANNOT_NAME), fs.readFileSync(src))
  fs.writeFileSync(path.join(LIB_DIR, CLEAN_NAME), mkCleanPdf())
}

;(async () => {
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase4p-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')

  /* ============ A. 工具面 ============ */
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  record('document_preview 仍无必填参数', (docTool?.inputSchema?.required ?? []).length === 0, '')

  /* ============ B. 抽取 ============ */
  prepareFixtures()

  const ann = await call('ecclaw_document_preview', { name: ANNOT_NAME })
  const annText = String(ann?.text ?? '')
  const annLines = annText.split('\n')
  record('带注释 PDF · kind=pdf 且无错', ann?.kind === 'pdf' && ann?.error === null, `kind=${ann?.kind} err=${ann?.error}`)
  record('带注释 PDF · 有页数', Number(ann?.pageCount) >= 1, `页数=${ann?.pageCount}`)
  record('元数据整行相等且置顶', annLines[0] === META_LINE, JSON.stringify(annLines[0]))
  record('页面尺寸行紧随元数据', annLines[1]?.startsWith('[页面尺寸]') === true, JSON.stringify(annLines[1]))
  // 第七十三阶段：PDF 正文每页前加 [第 N 页] 定位标记 → 正文前多一行（套件期望更新，产品未改）
  record('元数据在正文之前', annLines[2] === '[第 1 页]' && annLines[3]?.startsWith('PDF Body Text') === true, JSON.stringify(annLines.slice(2, 4)))
  record('正文仍在', annText.includes('PDF Body Text'), '')
  record('外部链接标记', annText.includes('[链接: https://example.com/pdf]'), '')
  record('内部跳转标记（页号）', annText.includes('[跳转: 第 1 页]'), '')
  record('便笺标记（带作者）', annText.includes('[注释(PDF 注释作者): 这是 PDF 注释内容]'), '')
  record('表单域标记', annText.includes('[表单: 审批人 = 张三已审批]'), '')
  record('标记挂在正文之后', /PDF Body Text \[链接:/.test(annText), JSON.stringify(annLines[1]))

  const clean = await call('ecclaw_document_preview', { name: CLEAN_NAME })
  const cleanText = String(clean?.text ?? '')
  record('干净 PDF · 输出只有页面尺寸+页码标记+正文', /^\[页面尺寸\] .+\n\[第 1 页\]\nClean Body Text$/.test(cleanText.trim()), JSON.stringify(cleanText))
  record('干净 PDF · 除页面尺寸与页码标记外没有任何标记', !cleanText.replace(/\[页面尺寸\][^\n]*/, '').replace(/^\[第 \d+ 页\]\n/m, '').includes('['), JSON.stringify(cleanText))
  record('干净 PDF · 无元数据行', !cleanText.includes('[文档信息]'), '')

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
    if (listText.includes(ANNOT_NAME)) break
    await sleep(500)
  }
  record('文件库列出带注释的 PDF', listText.includes(ANNOT_NAME), '')
  record('PDF 条目标了「PDF 预览」', listText.includes('PDF 预览'), '')

  await app.evaluate(`(() => {
    const btn = [...document.querySelectorAll('button.link')].find(b => b.textContent.trim() === ${JSON.stringify(ANNOT_NAME)})
    if (btn) btn.click()
    return true
  })()`)
  let meta = ''
  for (let i = 0; i < 40; i++) {
    meta = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-meta"]'); return el ? el.textContent.trim() : '' })()`))
    if (meta) break
    await sleep(500)
  }
  record('界面显示预览信息（页数）', /PDF · \d+ 页/.test(String(meta)), String(meta))

  let p1 = ''
  for (let i = 0; i < 40; i++) {
    p1 = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-text-1"]'); return el ? el.textContent.trim() : '' })()`))
    if (p1) break
    await sleep(500)
  }
  record('界面显示第 1 页正文', p1.includes('PDF Body Text'), p1.slice(0, 80))
  record('界面显示链接标记', p1.includes('[链接: https://example.com/pdf]'), p1.slice(0, 160))
  record('界面显示注释标记', p1.includes('[注释(PDF 注释作者): 这是 PDF 注释内容]'), p1.slice(0, 200))

  const fails = results.filter((r) => !r.ok).length
  const passes = results.length - fails
  console.log(`\n断言整体通过 = ${fails === 0}（${passes}/${results.length}）`)
  clearInterval(timer)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
})().catch((e) => {
  console.error('FATAL', e)
  clearInterval(timer)
  child.kill()
  process.exit(2)
})

// phase3v 端到端验证：文档预览（先 PDF）—— 清单 / 抽文本 / 路径守卫 / 界面预览
// 用法: node phase3v-e2e.cjs <hostServerPath> <bridgeFile>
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

/* ---------------- 夹具：把 PDF 放进文件库 ---------------- */
function prepareFixtures() {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  const cn = path.join(LIB_DIR, 'ecclaw-phase3v-报价单.pdf')
  const en = path.join(LIB_DIR, 'ecclaw-phase3v-sample.pdf')
  const bad = path.join(LIB_DIR, 'ecclaw-phase3v-broken.pdf')
  const txt = path.join(LIB_DIR, 'ecclaw-phase3v-note.txt')
  fs.writeFileSync(cn, fs.readFileSync(path.join(FIXTURE_DIR, 'cn.pdf')))
  fs.writeFileSync(en, fs.readFileSync(path.join(FIXTURE_DIR, 'dummy.pdf')))
  fs.writeFileSync(bad, '%PDF-1.7\nthis is not a real pdf body\n')
  fs.writeFileSync(txt, 'hello ecclaw\n')
  return { cn, en, bad, txt }
}

;(async () => {
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase3v-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const names = tools.map((t) => t.name)

  /* ============ A. 工具面 ============ */
  record('MCP 工具数 = 27（本阶段新增 1 个只读工具）', tools.length === 27, `工具数=${tools.length}`)
  record('ecclaw_document_preview 已注册', names.includes('ecclaw_document_preview'), '')
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')
  const props = Object.keys(docTool?.inputSchema?.properties ?? {})
  record('document_preview 参数含 path/name/maxPages/maxChars（都可选）',
    ['path', 'name', 'maxPages', 'maxChars'].every((k) => props.includes(k)) && props.length >= 4, props.join(','))
  record('document_preview 没有必填参数',
    (docTool?.inputSchema?.required ?? []).length === 0, JSON.stringify(docTool?.inputSchema?.required ?? []))
  record('document_preview 是只读工具（名字里没有写/删/发）',
    !/(write|delete|remove|send|upload)/i.test(docTool?.name ?? ''), docTool?.name ?? '')

  /* ============ B. 清单 ============ */
  const fx = prepareFixtures()
  const list = await call('ecclaw_document_preview', {})
  const arr = Array.isArray(list) ? list : []
  record('不传 path/name → 返回文件库文档清单', arr.length > 0, `条数=${arr.length}`)
  const cnItem = arr.find((i) => i.name === path.basename(fx.cn))
  record('清单里能认出 PDF（kind=pdf）', cnItem?.kind === 'pdf', JSON.stringify(cnItem ?? {}))
  record('清单里非 PDF 标成 other', arr.find((i) => i.name === path.basename(fx.txt))?.kind === 'other', '')
  record('清单项带 name/size/modifiedAt', typeof cnItem?.name === 'string' && Number(cnItem?.size) > 0 && !!cnItem?.modifiedAt, '')

  /* ============ C. 预览 ============ */
  const byName = await call('ecclaw_document_preview', { name: path.basename(fx.cn) })
  record('按 name 预览 → kind=pdf', byName?.kind === 'pdf', `kind=${byName?.kind}`)
  record('按 name 预览 → 有页数', Number(byName?.pageCount) >= 1, `页数=${byName?.pageCount}`)
  record('按 name 预览 → 抽出中文正文', String(byName?.text ?? '').includes('报价单'), String(byName?.text ?? '').slice(0, 60))
  record('NFKC 归一化生效（颜色不是部首 ⾊）',
    String(byName?.text ?? '').includes('颜色') && !String(byName?.text ?? '').includes('⾊'),
    String(byName?.text ?? '').match(/颜\S?色?/)?.[0] ?? '')
  record('逐页文本结构（pages[0].page=1）', byName?.pages?.[0]?.page === 1 && typeof byName?.pages?.[0]?.text === 'string', '')
  record('预览未标记截断', byName?.truncated === false, `truncated=${byName?.truncated}`)

  const byPath = await call('ecclaw_document_preview', { path: fx.cn })
  record('按 path 预览结果与按 name 一致', byPath?.text === byName?.text && byPath?.pageCount === byName?.pageCount, '')

  const en = await call('ecclaw_document_preview', { name: path.basename(fx.en) })
  record('英文 PDF 也能抽到文本', String(en?.text ?? '').includes('Dummy PDF'), String(en?.text ?? '').slice(0, 40))

  const capped = await call('ecclaw_document_preview', { name: path.basename(fx.cn), maxChars: 10 })
  record('maxChars 截断 → truncated=true', capped?.truncated === true, `truncated=${capped?.truncated}`)

  const broken = await call('ecclaw_document_preview', { name: path.basename(fx.bad) })
  record('损坏 PDF → 明确报错（不抛栈）', typeof broken?.error === 'string' && broken.error.length > 0, String(broken?.error ?? '').slice(0, 80))
  record('损坏 PDF 仍标 kind=pdf', broken?.kind === 'pdf', `kind=${broken?.kind}`)

  const other = await call('ecclaw_document_preview', { name: path.basename(fx.txt) })
  record('非 PDF → 明确告知只支持 PDF', String(other?.error ?? '').includes('PDF'), String(other?.error ?? '').slice(0, 60))

  /* ============ D. 路径守卫（fail-closed） ============ */
  let escaped = null
  try {
    await call('ecclaw_document_preview', { path: 'C:/Windows/win.ini' })
    escaped = null
  } catch (e) {
    escaped = String(e.message ?? e)
  }
  record('越界路径被拒绝（含「路径越界」）', /路径越界/.test(escaped ?? ''), String(escaped ?? '').slice(0, 120))

  let missing = null
  try {
    await call('ecclaw_document_preview', { name: '不存在的文件.pdf' })
    missing = null
  } catch (e) {
    missing = String(e.message ?? e)
  }
  record('不存在的文件给出明确错误', /没有这个文件|不存在/.test(missing ?? ''), String(missing ?? '').slice(0, 120))

  /* ============ E. 界面（CDP） ============ */
  // 文件列表是 App 挂载时拉一次的 → 夹具写在挂载之后，刷新页面让列表重拉
  await app.raw('Page.reload', {})
  // 冷启动时 React 可能还没挂好 → 轮询等待「文件库」导航按钮出现，再点进去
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
  // 列表是异步拉的 → 轮询等 PDF 文件名出现在页面上
  let listText = ''
  for (let i = 0; i < 40; i++) {
    listText = String(await app.evaluate(`document.body.innerText`))
    if (listText.includes(path.basename(fx.cn))) break
    await sleep(500)
  }
  record('文件库视图列出测试 PDF', String(listText).includes(path.basename(fx.cn)), '')
  record('PDF 条目标了「PDF 预览」', String(listText).includes('PDF 预览'), '')

  await app.evaluate(`(() => {
    const btn = [...document.querySelectorAll('button.link')].find(b => b.textContent.trim() === ${JSON.stringify(path.basename(fx.cn))})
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
  const p1 = await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-text-1"]'); return el ? el.textContent.trim() : '' })()`)
  record('界面显示第 1 页抽出的文本', String(p1).includes('报价单'), String(p1).slice(0, 60))

  await app.evaluate(`(() => {
    const btn = [...document.querySelectorAll('button.link')].find(b => b.textContent.trim() === ${JSON.stringify(path.basename(fx.bad))})
    if (btn) btn.click()
    return true
  })()`)
  let err = ''
  for (let i = 0; i < 40; i++) {
    err = String(await app.evaluate(`(() => { const el = document.querySelector('[data-testid="doc-preview-error"]'); return el ? el.textContent.trim() : '' })()`))
    if (err) break
    await sleep(500)
  }
  record('界面显示解析失败原因', String(err).length > 0, String(err).slice(0, 80))

  const fails = results.filter((r) => !r.ok).length
  const passes = results.length - fails
  console.log(`\n断言整体通过 = ${fails === 0}（${passes}/${results.length}）`)
  console.log(JSON.stringify(results, null, 2))
  process.exit(fails === 0 ? 0 : 1)
})().catch((e) => {
  console.error('PHASE3V-ERR', e && e.message)
  console.log(`\n断言整体通过 = false（${results.filter((r) => r.ok).length}/${results.length}）`)
  process.exit(1)
})

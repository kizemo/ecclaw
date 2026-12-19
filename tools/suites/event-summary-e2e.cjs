// 事件汇总 + 落盘保留策略 · 端到端验证（第十一阶段）
// 用法: node event-summary-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const EVENT_DIR = path.join(USERDATA, 'host-events')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const TODAY = new Date().toISOString().slice(0, 10)

/* ---- CDP ---- */
async function findAppTarget() {
  for (let i = 0; i < 40; i++) {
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
  const evaluate = (expression) => new Promise((resolve) => {
    const mid = ++id
    pending.set(mid, resolve)
    ws.send(JSON.stringify({ id: mid, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }))
  }).then((r) => r.result?.result?.value)
  return { evaluate }
}

/* ---- MCP ---- */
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

const results = []
const record = (name, ok, detail) => { results.push({ name, ok, detail }); console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail}`) }

/* ---- 桥 ---- */
async function bridge(op, params = {}) {
  const endpoint = JSON.parse(fs.readFileSync(bridgeFile, 'utf8'))
  const body = await (await fetch(`http://127.0.0.1:${endpoint.port}/rpc`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ecclaw-token': endpoint.token },
    body: JSON.stringify({ op, params })
  })).json()
  if (body.error) throw new Error(`桥 ${op} 报错：${body.error}`)
  return body.result ?? body
}

;(async () => {
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))

  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-event-summary-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数 = 27', tools.length === 27, `工具数=${tools.length}`)
  record('ecclaw_event_summary 工具存在', tools.some((t) => t.name === 'ecclaw_event_summary'), tools.map((t) => t.name).join(','))

  /* ---- 造事件 ---- */
  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8898/demo' })
  await sleep(800)
  const watches = await call('ecclaw_watch', {
    packageId: 'ecclaw-observer-demo',
    pageId: 'builtin:ecclaw-observer-demo-poll'
  })
  const watchId = Array.isArray(watches) ? watches[0]?.watchId : undefined
  record('ecclaw_watch 启动持续观察', typeof watchId === 'string', JSON.stringify(watches))

  const seen = []
  for (let i = 0; i < 3; i++) {
    const ev = await call('ecclaw_next_event', { sinceSeq: seen[seen.length - 1]?.seq ?? 0, timeoutMs: 15000 })
    if (ev && ev.seq) seen.push(ev)
  }
  record('产出至少 3 条增量事件', seen.length >= 3, `取到 ${seen.length} 条`)
  await call('ecclaw_watch_stop', { watchId })
  await sleep(800)

  /* ---- 汇总（MCP 工具） ---- */
  const sum = await call('ecclaw_event_summary', {})
  record('汇总返回结构完整', sum && typeof sum.total === 'number' && Array.isArray(sum.byPackage) && Array.isArray(sum.byDay) && !!sum.byKind, JSON.stringify(sum).slice(0, 200))
  record('汇总 total > 0', (sum?.total ?? 0) > 0, `total=${sum?.total}`)
  const pkg = (sum?.byPackage ?? []).find((p) => p.packageId === 'ecclaw-observer-demo')
  record('byPackage 含 ecclaw-observer-demo', !!pkg, JSON.stringify(sum?.byPackage).slice(0, 200))
  record('byKind.observe > 0', (sum?.byKind?.observe ?? 0) > 0, JSON.stringify(sum?.byKind))
  record('byDay 含当天', (sum?.byDay ?? []).some((d) => d.day === TODAY), JSON.stringify(sum?.byDay))
  record('byPackage 条目带 kind 细分', !!pkg && Object.keys(pkg.kinds).length > 0, JSON.stringify(pkg?.kinds))

  const sumPkg = await call('ecclaw_event_summary', { packageId: 'ecclaw-observer-demo' })
  record('按 packageId 过滤只返回该包', (sumPkg?.total ?? 0) > 0 && (sumPkg?.byPackage ?? []).every((p) => p.packageId === 'ecclaw-observer-demo'), `total=${sumPkg?.total} 包=${JSON.stringify((sumPkg?.byPackage ?? []).map((p) => p.packageId))}`)
  const sumNone = await call('ecclaw_event_summary', { packageId: '__不存在的包__' })
  record('过滤无结果 total=0', (sumNone?.total ?? -1) === 0, `total=${sumNone?.total}`)
  const sumKind = await call('ecclaw_event_summary', { kind: 'observe' })
  record('按 kind 过滤只返回 observe', Object.keys(sumKind?.byKind ?? {}).every((k) => k === 'observe'), JSON.stringify(sumKind?.byKind))

  // C57 环 3：聚合索引快路径（只带 packageId）与全盘扫描路径（无过滤）对同一包逐字段等值
  const fullPkg = (sum?.byPackage ?? []).find((p) => p.packageId === 'ecclaw-observer-demo')
  const idxPkg = (sumPkg?.byPackage ?? [])[0]
  record(
    '索引汇总与全盘扫描汇总逐字段等值（C57 环 3）',
    !!fullPkg && !!idxPkg &&
      sumPkg.total === fullPkg.count &&
      idxPkg.count === fullPkg.count &&
      idxPkg.firstSeq === fullPkg.firstSeq && idxPkg.lastSeq === fullPkg.lastSeq &&
      idxPkg.firstAt === fullPkg.firstAt && idxPkg.lastAt === fullPkg.lastAt &&
      JSON.stringify(idxPkg.kinds) === JSON.stringify(fullPkg.kinds) &&
      JSON.stringify(sumPkg.byKind) === JSON.stringify(fullPkg.kinds),
    `idx=${JSON.stringify(idxPkg)} full=${JSON.stringify(fullPkg)}`
  )
  const sumPkg2 = await call('ecclaw_event_summary', { packageId: 'ecclaw-observer-demo' })
  record(
    '索引汇总二次调用结果一致（C57 环 3 快路径稳定）',
    JSON.stringify(sumPkg2) === JSON.stringify(sumPkg),
    `total=${sumPkg2?.total}`
  )

  /* ---- 汇总（宿主桥 op） ---- */
  const bSum = await bridge('event-summary', {})
  record('桥 op event-summary 同形', bSum && typeof bSum.total === 'number' && Array.isArray(bSum.byPackage) && Array.isArray(bSum.byDay), JSON.stringify(bSum).slice(0, 200))
  const bSumPkg = await bridge('event-summary', { packageId: 'ecclaw-observer-demo' })
  record('桥 event-summary 支持过滤', (bSumPkg?.total ?? 0) > 0 && (bSumPkg?.byPackage ?? []).every((p) => p.packageId === 'ecclaw-observer-demo'), `total=${bSumPkg?.total}`)

  /* ---- 落盘概况 ---- */
  const info = await bridge('event-log-info', {})
  record('event-log-info 含 bytes 与 retention', typeof info?.bytes === 'number' && !!info?.retention && typeof info.retention.retainDays === 'number', JSON.stringify(info).slice(0, 240))
  record('保留策略常量正确', info?.retention?.retainDays === 14 && info?.retention?.maxFileBytes === 8 * 1024 * 1024 && info?.retention?.maxTotalBytes === 256 * 1024 * 1024, JSON.stringify(info?.retention))
  record('event-log-info 覆盖多天含当天', (info?.days ?? []).includes(TODAY), JSON.stringify(info?.days))

  /* ---- 界面 ---- */
  // 宿主事件页现在从活动栏进入（phase76 起 VS Code 式外壳）
  await app.evaluate("(() => { const b=document.querySelector('[data-testid=\"act-host\"]'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1200)
  const hasPanel = await app.evaluate("(() => { const h=[...document.querySelectorAll('h3')].some(h=>h.textContent.includes('事件汇总')); return h })()")
  record('界面存在「事件汇总」面板', hasPanel === true, `hasPanel=${hasPanel}`)
  const clicked = await app.evaluate("(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='汇总'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1500)
  // 宿主事件页现在是多面板同页 → 只取「事件汇总」面板自己，别混进回放/导出面板的文本
  const uiText = await app.evaluate("(() => { const h=[...document.querySelectorAll('h3')].find(h=>h.textContent.includes('事件汇总')); if(!h) return 'NO_PANEL'; const box=h.closest('.editor'); const ps=[...box.querySelectorAll('p, li, h3')].map(e=>e.textContent.trim()); return ps.join(' | ').slice(0,1200) })()")
  record('界面「事件汇总」渲染聚合结果', clicked === 'clicked' && typeof uiText === 'string' && uiText.includes('ecclaw-observer-demo') && uiText.includes('按平台包'), `click=${clicked} · ${String(uiText).slice(0, 240)}`)
  const replayHint = await app.evaluate("(() => { const h=[...document.querySelectorAll('h3')].find(h=>h.textContent.includes('历史回放')); if(!h) return 'NO_PANEL'; const box=h.closest('.editor'); const ps=[...box.querySelectorAll('.hint')].map(e=>e.textContent.trim()); return ps.join(' | ').slice(0,400) })()")
  record('「历史回放」提示含保留策略', typeof replayHint === 'string' && replayHint.includes('保留 14 天'), String(replayHint).slice(0, 200))

  /* ---- 单文件滚动（8MB 分片） ---- */
  const todayFile = path.join(EVENT_DIR, `events-${TODAY}.jsonl`)
  let rolled = false
  if (fs.existsSync(todayFile)) {
    const pad = 'x'.repeat(1024 * 1024) + '\n'
    const fd = fs.openSync(todayFile, 'a')
    for (let i = 0; i < 9; i++) fs.writeSync(fd, pad)
    fs.closeSync(fd)
    const w2 = await call('ecclaw_watch', { packageId: 'ecclaw-observer-demo', pageId: 'builtin:ecclaw-observer-demo-poll' })
    const w2id = Array.isArray(w2) ? w2[0]?.watchId : undefined
    await sleep(2000)
    await call('ecclaw_watch_stop', { watchId: w2id })
    rolled = fs.existsSync(path.join(EVENT_DIR, `events-${TODAY}.1.jsonl`))
  }
  record('单文件超 8MB 滚动到 .1 分片', rolled, `目录=${fs.existsSync(EVENT_DIR) ? fs.readdirSync(EVENT_DIR).filter((f) => f.endsWith('.jsonl')).join(',') : '无'}`)

  const ok = results.every((r) => r.ok)
  console.log('=== 汇总 ===')
  console.log(JSON.stringify(results, null, 2))
  console.log(`断言整体通过 = ${ok}（${results.filter((r) => r.ok).length}/${results.length}）`)
  clearInterval(timer)
  child.kill()
  process.exit(ok ? 0 : 1)
})().catch((e) => {
  console.error(e)
  clearInterval(timer)
  child.kill()
  process.exit(1)
})

// poll 订阅式持续刷新 · 端到端验证
// 步骤1：ecclaw_watch 启动持续观察（包内 poll 观察器 intervalMs=800、runImmediately）
// 步骤2：ecclaw_next_event 长轮询连续取到多条增量事件
// 步骤3：ecclaw_watch_stop 后不再产出事件（长轮询超时返回 null）
// 步骤4：渲染进程界面增量出现这些事件
// 用法: node poll-subscribe-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* C13：逐条判定 → 跑批器可计数（[*] PASS/FAIL），判据与条数零改动 */
const results = []
const record = (name, ok, detail) => {
  results.push({ name, ok, detail })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` · ${detail}` : ''}`)
}

const child = spawn(process.execPath, [script], {
  env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: bridgeFile },
  stdio: ['pipe', 'pipe', 'pipe']
})
let out = ''
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => { out += c })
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

/* C22 加固（P1）：next_event 是全局事件流长轮询（无 watch 隔离），且产品侧 schema 仅
 * sinceSeq/timeoutMs、无 kinds 参数（host-server.mjs L362-375 + 处理函数 L760-764 实读核证；
 * 环 1 裁定引用的 kinds 属 ecclaw_events_since，锚点行段误读）。open_page 自身的 page 事件
 * 会抢先入全局流，故用有界跳过取样把 observe 产出从流噪声里收窄出来：只认 observe，
 * 非 observe 推进游标续取。断言语义不放宽：仍要求取到 observe 且 seq 递增；预算耗尽
 * 返回 null 如实判红（不吞失败）。 */
async function nextObserveEvent(sinceSeq, tries = 8) {
  let cursor = sinceSeq
  for (let i = 0; i < tries; i++) {
    const ev = await call('ecclaw_next_event', { sinceSeq: cursor, timeoutMs: 15000 })
    if (ev === null || ev === 'null') return null
    if (ev.kind === 'observe') return ev
    cursor = ev.seq
  }
  return null
}

/* ---- CDP：读渲染进程界面 ---- */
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

;(async () => {
  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-poll-e2e', version: '0.1.0' }
  })
  const list = await send('tools/list', {})
  const names = (list.result?.tools ?? []).map((t) => t.name)
  const hasAll = ['ecclaw_watch', 'ecclaw_watch_stop', 'ecclaw_next_event'].every((n) => names.includes(n))
  console.log(`[0] MCP 工具总数 = ${names.length}；三个新工具齐备 = ${hasAll}`)
  record('MCP 工具面含 watch/watch_stop/next_event', hasAll, `工具数=${names.length}`)

  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8898/demo' })

  const watches = await call('ecclaw_watch', {
    packageId: 'ecclaw-observer-demo',
    pageId: 'builtin:ecclaw-observer-demo-poll'
  })
  console.log(`[1] ecclaw_watch → ${JSON.stringify(watches)}`)
  const watchId = Array.isArray(watches) ? watches[0]?.watchId : undefined
  const okWatch = typeof watchId === 'string'
  record('ecclaw_watch 返回 watchId', okWatch, `watchId=${String(watchId).slice(0, 40)}`)

  const e1 = await nextObserveEvent(0)
  console.log(`[2] next_event#1 → ${JSON.stringify(e1)}`)
  const okE1 = e1 && e1.kind === 'observe' && typeof e1.seq === 'number' && e1.seq > 0
  record('next_event#1 取到 observe 事件', okE1, `kind=${e1?.kind} seq=${e1?.seq}`)

  const e2 = await nextObserveEvent(e1?.seq ?? 0)
  console.log(`[3] next_event#2 → ${JSON.stringify(e2)}`)
  const okE2 = e2 && e2.seq > (e1?.seq ?? 0)
  record('next_event#2 seq 递增', okE2, `seq ${e1?.seq}→${e2?.seq}`)

  const e3 = await nextObserveEvent(e2?.seq ?? 0)
  console.log(`[4] next_event#3 → ${JSON.stringify(e3)}`)
  const okE3 = e3 && e3.seq > (e2?.seq ?? 0)
  record('next_event#3 seq 递增', okE3, `seq ${e2?.seq}→${e3?.seq}`)

  // 界面侧：切到「宿主事件」页，看事件流是否增量出现
  const target = await findAppTarget()
  const app = cdpClient(await connect(target.webSocketDebuggerUrl))
  // C22 加固（P2）：真因代码级定位——「宿主事件」导航是活动栏图标按钮（App.tsx L537-549：
  // title='宿主事件' + data-testid="act-host"，textContent 只含 svg/badge 数字），
  // 旧表达式 textContent==='宿主事件' 恒 NO_BUTTON，历史绿轮全靠视图恢复恰好停在宿主事件页。
  // 改用 data-testid 精确命中 + data-view="host" 状态锚点（phase104 先例），固定 sleep 换有界轮询；
  // 断言本体（列表前 5 条含 observe）不放宽。
  const clickHostEvents = () => app.evaluate(
    "(() => { const b=document.querySelector('[data-testid=\"act-host\"]'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()"
  )
  const readUiList = () => app.evaluate(
    "(() => { const el=[...document.querySelectorAll('.list li')].map(li=>li.textContent.trim()); return el.slice(0,5).join(' | ') })()"
  )
  let clickResult = await clickHostEvents()
  let uiText = ''
  let viewSeen = ''
  for (let i = 0; i < 10; i++) {
    await sleep(300)
    viewSeen = await app.evaluate(
      "(() => { const m=document.querySelector('.main'); return m ? (m.getAttribute('data-view') || '') : '' })()"
    )
    if (viewSeen === 'host') {
      uiText = await readUiList()
      if (typeof uiText === 'string' && uiText.includes('observe')) break
    } else if (i === 4) {
      clickResult = await clickHostEvents() // 视图未切换：中途重试一次 click
    }
  }
  console.log(`[5a] click=${clickResult} data-view=${viewSeen}`)
  console.log(`[5] 界面事件流前几条 = ${uiText}`)
  const okUi = typeof uiText === 'string' && uiText.includes('observe')
  record('宿主事件页出现 observe 事件', okUi, String(uiText).slice(0, 120))

  const stopped = await call('ecclaw_watch_stop', { watchId })
  console.log(`[6] watch_stop → ${JSON.stringify(stopped)}`)
  await sleep(1500)
  // 停止后把缓冲区排干，最终必须返回 null（证明不再有新事件）
  // C22 加固（P3）：watch_stop 只承诺该 watch 的 observe 产出停止；e3 取样到 stop 生效之间
  // watch 仍合法产出「在飞 observe」（R1 实证：立即判泄漏会误杀），全局流里其它事件源
  // （keepalive 页、demo 页 page 事件）也仍可能流动。故排干 = 有界耗尽（上限 5→10，只补预算）
  // 直至流静默返回 null；真泄漏（stop 后 observe 无限续产）由预算耗尽 nullSeen=false 判红。
  // nullSeen 判据不变。
  // C23 环5 加固（P3）：满负载下 nextObserveEvent(0) 从全局流「最旧保留事件」起跳取样，
  // e1~e3 可能全部落在停机前积压里（C23 环 4 全量 L1 实测：残留 10 条、null=false，预算
  // 在到达活尾前被积压耗尽；C22 已裁定非产品泄漏）。修法 = 排干锚点改为 **stop 时刻活尾**：
  // 用 ecclaw_event_summary 的 byPackage[].lastSeq 取已落盘事件库当前最大 seq 作锚，
  // 排干循环只度量 stop 之后的新产出；summary 失败/为空则回退 e3.seq 旧锚（行为退回 C22 版）。
  // 断言名与 nullSeen 判定语义零改动：真泄漏（stop 后 observe 无限续产）仍由预算 10 耗尽
  // nullSeen=false 判红，不放宽、不删、不新建套件。
  let cursor = e3?.seq ?? 0
  let tailAnchor = 'e3-fallback'
  try {
    const summary = await call('ecclaw_event_summary', {})
    const tailSeq = (summary?.byPackage ?? []).reduce((m, p) => Math.max(m, p?.lastSeq ?? 0), 0)
    if (tailSeq > cursor) { cursor = tailSeq; tailAnchor = `summary-tail=${tailSeq}` }
  } catch {}
  let drained = 0
  let inflight = 0
  let nullSeen = false
  for (let i = 0; i < 10; i++) {
    const ev = await call('ecclaw_next_event', { sinceSeq: cursor, timeoutMs: 3000 })
    if (ev === null || ev === 'null') { nullSeen = true; break }
    cursor = ev.seq
    if (ev.kind === 'observe') inflight++
    else drained++
  }
  console.log(`[7] 停止后排干：锚点 ${tailAnchor}，残留 ${drained + inflight} 条（在飞 observe ${inflight}），最终 null = ${nullSeen}`)
  const okStop = nullSeen
  record('watch_stop 后不再产出新事件', okStop, `残留 ${drained + inflight} 条，null=${nullSeen}`)

  const ok = hasAll && okWatch && okE1 && okE2 && okE3 && okUi && okStop
  const nPass = results.filter((r) => r.ok).length
  const nFail = results.length - nPass
  console.log(`断言整体通过 = ${ok}`)
  console.log(`断言合计：${nPass} PASS / ${nFail} FAIL`)
  clearInterval(timer)
  child.kill()
  process.exit(nFail ? 1 : 0)
})().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})

// phase3o 端到端验证：事件 seq 全局单调（跨重启续号）+ 导出物清理入口 + 趋势图
// 用法: node phase3o-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn, spawnSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const EXPORT_DIR = path.join(USERDATA, 'host-events', 'exports')
const VERIFY = require('../lib/suite-paths.cjs').TMP
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const DEMO_PKG = 'ecclaw-observer-demo'
const DEMO_PAGE = 'builtin:ecclaw-observer-demo-poll'
const DEMO_URL = 'http://127.0.0.1:8898/demo'
const EVENT_DIR = path.join(USERDATA, 'host-events')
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
  const evaluate = (expression) => new Promise((resolve) => {
    const mid = ++id
    pending.set(mid, resolve)
    ws.send(JSON.stringify({ id: mid, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }))
  }).then((r) => {
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    return r.result?.result?.value
  })
  return { evaluate }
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

/* ---------------- 宿主桥 ---------------- */
function bridgeBody(op, params = {}) {
  const endpoint = JSON.parse(fs.readFileSync(bridgeFile, 'utf8'))
  return fetch(`http://127.0.0.1:${endpoint.port}/rpc`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ecclaw-token': endpoint.token },
    body: JSON.stringify({ op, params })
  }).then((r) => r.json())
}
async function bridge(op, params = {}) {
  const body = await bridgeBody(op, params)
  if (body.error) throw new Error(`桥 ${op} 报错：${body.error}`)
  return body.result ?? body
}

/* ---------------- 断言 ---------------- */
const results = []
const record = (name, ok, detail) => { results.push({ name, ok, detail }); console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail}`) }

/* ---------------- 小工具 ---------------- */
const maxSeq = (arr) => arr.reduce((m, e) => Math.max(m, Number(e?.seq) || 0), 0)
/**
 * 直接读事件目录的最大 seq（独立于主进程，测试的「地面真相」）。
 * 为什么必须有它：ecclaw_event_replay 的 limit 截断的是**seq 最小的前 N 条**，
 * 事件攒多了以后「回放最大 seq」并不是真正的新事件 seq —— 早期版本用 limit=500 取最大，
 * 结果永远停在「第 500 小」那条（实测 900500 vs 真值 900568），断言假红。
 */
function diskMaxSeq() {
  let max = 0
  if (!fs.existsSync(EVENT_DIR)) return max
  for (const f of fs.readdirSync(EVENT_DIR)) {
    if (!/^events-.*\.jsonl$/.test(f)) continue
    const text = fs.readFileSync(path.join(EVENT_DIR, f), 'utf8')
    for (const m of text.matchAll(/"seq":(\d+)/g)) {
      const n = Number(m[1])
      if (n > max) max = n
    }
  }
  return max
}
/** 非递减（历史上有多个 seq 空间，重复 seq 合法；这里只要求「排好序了」） */
const isAsc = (arr) => arr.every((e, i) => i === 0 || Number(e.seq) >= Number(arr[i - 1].seq))
const isStrictAsc = (arr) => arr.every((e, i) => i === 0 || Number(e.seq) > Number(arr[i - 1].seq))

async function replayAll() {
  const r = await call('ecclaw_event_replay', { limit: 2000 })
  return Array.isArray(r) ? r : []
}
async function replaySince(sinceSeq) {
  const r = await call('ecclaw_event_replay', { sinceSeq, limit: 2000 })
  return Array.isArray(r) ? r : []
}
/**
 * 起一个持续观察，等第一条**新**事件落盘，返回它的 seq（拿不到返回 null）。
 * floorSeq = 造事件之前的落盘最大 seq；只取 sinceSeq=floorSeq 之后的事件 → 一定是新事件，
 * 不会因为回放 limit 截断而拿到「第 N 小」的旧事件。
 */
async function makeEvent(floorSeq) {
  let watchId = null
  try {
    const w = await call('ecclaw_watch', { packageId: DEMO_PKG, pageId: DEMO_PAGE })
    watchId = Array.isArray(w) ? w.find((x) => x.packageId === DEMO_PKG)?.watchId : null
  } catch (e) {
    record('启动持续观察失败', false, String(e).slice(0, 200))
    return null
  }
  let got = null
  for (let i = 0; i < 60; i++) {
    await sleep(400)
    const evs = await replaySince(floorSeq)
    if (evs.length) { got = maxSeq(evs); break }
  }
  if (watchId) { try { await call('ecclaw_watch_stop', { watchId }) } catch {} }
  await sleep(400)
  return got
}
/** 正常关闭 + 重启 Electron（保住 persist 分区 cookie）；返回新的桥接端点 */
function restartElectron(oldPort) {
  // 第一百三十阶段：重启改走仓内沙箱启动器（独立虚拟桌面 → 不抢前台；铁律 15/18）
  const REPO_ROOT = path.join(__dirname, '..', '..')
  const cdpPort = process.env.ECCLAW_CDP_PORT || '9223'
  spawnSync('powershell', ['-ExecutionPolicy', 'Bypass', '-File', path.join(REPO_ROOT, 'tools', 'stop-sandbox-electron.ps1'), String(cdpPort)],
    { stdio: 'ignore', timeout: 120000 })
  spawnSync('powershell', ['-ExecutionPolicy', 'Bypass', '-File', path.join(REPO_ROOT, 'tools', 'start-sandbox-electron.ps1'),
    String(cdpPort), 'ecclaw-t' + String(cdpPort), process.env.ECCLAW_DOWNLOADS_DIR || ''],
    { stdio: 'ignore', timeout: 180000 })
  return (async () => {
    for (let i = 0; i < 80; i++) {
      await sleep(500)
      try {
        const ep = JSON.parse(fs.readFileSync(bridgeFile, 'utf8'))
        if (ep.port && ep.port !== oldPort) return ep
      } catch {}
    }
    throw new Error('桥接端点未刷新')
  })()
}

;(async () => {
  let app = null
  const target = await findAppTarget()
  app = cdpClient(await connect(target.webSocketDebuggerUrl))

  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-phase3o-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const names = tools.map((t) => t.name)

  /* ============ A. 工具面 ============ */
  record('MCP 工具数 = 27', tools.length === 27, `工具数=${tools.length}`)
  record('ecclaw_export_list 已注册', names.includes('ecclaw_export_list'), '')
  const exportTools = names.filter((n) => n.includes('export'))
  record('导出相关工具只有 export_list / event_export 两个', exportTools.length === 2 && exportTools.includes('ecclaw_export_list'),
    exportTools.join(','))
  record('agent 侧没有导出物删除工具（只列不删）', !names.some((n) => n.includes('export') && /(remove|delete|del)/i.test(n)), exportTools.join(','))
  const exportTool = tools.find((t) => t.name === 'ecclaw_export_list')
  record('ecclaw_export_list 无参数（只读清单）', Object.keys(exportTool?.inputSchema?.properties ?? {}).length === 0,
    Object.keys(exportTool?.inputSchema?.properties ?? {}).join(','))

  /* ============ B. seq 全局单调（跨重启续号） ============ */
  const before = await replayAll()
  const replayMax = maxSeq(before)
  // 地面真相 = 直接读磁盘（回放有 limit 截断，回放最大未必是真最大）
  const maxBefore = diskMaxSeq()
  record('落盘事件可全量回放', before.length > 0, `条数=${before.length} 回放最大=${replayMax} 磁盘最大=${maxBefore}`)
  record('回放结果按 seq 升序（非递减）', isAsc(before), `前3个=${before.slice(0, 3).map((e) => e.seq).join(',')} 末3个=${before.slice(-3).map((e) => e.seq).join(',')}`)
  record('回放首条即最小 seq', before.length > 0 && Number(before[0].seq) === Math.min(...before.map((e) => Number(e.seq))), String(before[0]?.seq))

  // 造一条新事件（观察 demo 包，落在本地 8898 验证页，不碰真实站点）
  await call('ecclaw_open_page', { url: DEMO_URL })
  await sleep(1500)
  const seqA = await makeEvent(maxBefore)
  record('本轮产生新事件（seq 高于历史最大值）', seqA !== null && seqA > maxBefore, `seqA=${seqA} 历史最大=${maxBefore}`)

  // 重启 Electron（续号的关键验证点）
  const oldPort = JSON.parse(fs.readFileSync(bridgeFile, 'utf8')).port
  await restartElectron(oldPort)
  const t2 = await findAppTarget()
  app = cdpClient(await connect(t2.webSocketDebuggerUrl))
  record('重启后 Electron 重新就绪（CDP 可连）', !!t2?.webSocketDebuggerUrl, t2?.id ?? '')

  const afterRestart = await replayAll()
  const maxAfterRestart = diskMaxSeq()
  record('重启后落盘最大 seq 未归零（沿用上一轮）', maxAfterRestart >= (seqA ?? maxBefore), `重启后最大=${maxAfterRestart} 上一轮=${seqA}`)
  record('重启后回放仍按 seq 升序', isAsc(afterRestart), `条数=${afterRestart.length}`)

  await call('ecclaw_open_page', { url: DEMO_URL })
  await sleep(1500)
  const seqB = await makeEvent(diskMaxSeq())
  record('重启后新事件 seq 继续往上走（不归零）', seqB !== null && seqB > (seqA ?? 0), `seqB=${seqB} seqA=${seqA}`)
  record('重启后新事件 seq 高于历史夹具（900008）', seqB !== null && seqB > 900008, `seqB=${seqB}`)

  /* ============ C. 回放排序与过滤 ============ */
  const all = await replayAll()
  record('重启后全量回放按 seq 升序', isAsc(all), `条数=${all.length}`)
  const newOnes = all.filter((e) => Number(e.seq) > 900008)
  record('新空间内 seq 严格递增', newOnes.length > 1 && isStrictAsc(newOnes), `新事件=${newOnes.length} seq=${newOnes.slice(0, 3).map((e) => e.seq).join(',')}…`)
  const pivot = newOnes.length ? Number(newOnes[0].seq) : 900008
  const filtered = await replaySince(pivot)
  record('sinceSeq 过滤可靠（返回项全部大于游标）', filtered.length > 0 && filtered.every((e) => Number(e.seq) > pivot),
    `游标=${pivot} 返回=${filtered.length} 最小=${filtered.length ? Math.min(...filtered.map((e) => Number(e.seq))) : '-'}`)
  const ranged = await call('ecclaw_event_replay', { sinceSeq: pivot, untilSeq: pivot + 1, limit: 500 })
  const rangedArr = Array.isArray(ranged) ? ranged : []
  record('sinceSeq+untilSeq 区间过滤正确', rangedArr.every((e) => Number(e.seq) > pivot && Number(e.seq) <= pivot + 1),
    `返回=${rangedArr.length} seq=${rangedArr.map((e) => e.seq).join(',')}`)

  /* ============ D. 导出物清理 ============ */
  const list1 = await call('ecclaw_export_list', {})
  const files1 = Array.isArray(list1?.files) ? list1.files : []
  record('导出物清单返回 {dir, files}', Array.isArray(list1?.files) && typeof list1?.dir === 'string',
    `dir=${list1?.dir} 数量=${files1.length}`)
  record('导出目录指向 host-events/exports', String(list1?.dir).replace(/\\/g, '/').endsWith('host-events/exports'), String(list1?.dir))
  record('历史导出物一个都没少（>= 7 个）', files1.length >= 7, `数量=${files1.length}`)
  record('每个导出物含 name/file/bytes/modifiedAt', files1.every((f) => f?.name && f?.file && typeof f?.bytes === 'number' && typeof f?.modifiedAt === 'string'),
    JSON.stringify(files1[0] ?? {}).slice(0, 160))
  // 第十七阶段起，导出物多了「按 kind 拆分」的文件名形态：ecclaw-events-<kind>-YYYYMMDD-HHMMSS.ext
  // （单文件形态 ecclaw-events-YYYYMMDD-HHMMSS.ext 一字未改；同名再加 -N 去重后缀）
  record('导出物文件名符合 ecclaw-events[-kind]-YYYYMMDD-HHMMSS.ext', files1.every((f) => /^ecclaw-events-(?:[a-z0-9-]{1,32}-)?\d{8}-\d{6}(?:-\d{1,3})?\.(jsonl|csv)$/.test(f.name ?? '')),
    files1.map((f) => f.name).slice(0, 3).join(','))
  const historical = new Set(files1.map((f) => f.name))

  // 本轮自己造一个导出物
  const exp = await call('ecclaw_event_export', { format: 'jsonl' })
  const myFile = String(exp?.file ?? '')
  const myName = path.basename(myFile)
  record('本轮造出一个导出物（文件真实存在）', !!myName && fs.existsSync(myFile), `file=${myName} 条数=${exp?.count}`)
  const list2 = await call('ecclaw_export_list', {})
  const files2 = Array.isArray(list2?.files) ? list2.files : []
  record('清单里多出本轮导出物', files2.some((f) => f.name === myName), `${files1.length} → ${files2.length}`)

  // 负例 1：agent 侧根本没有删除通道
  const badOp = await bridgeBody('event-export-remove', { name: myName })
  record('宿主桥没有导出物删除操作（agent 无法删）', !!badOp?.error && String(badOp.error).includes('未知的宿主操作'), String(badOp?.error).slice(0, 120))

  // 负例 2：主进程删除函数拒绝通配符 / 路径穿越 / 不存在的名字
  const neg = JSON.parse(await app.evaluate(`(async () => {
    const names = ['*', '*.jsonl', '../events-2026-11-02.jsonl', 'ecclaw-events-20261102-999999.jsonl', 'nope.jsonl'];
    const out = {};
    for (const n of names) out[n] = await window.ecclaw.host.removeEventExport(n);
    return JSON.stringify(out);
  })()`))
  record('删除通配符 / 路径穿越 / 不存在文件一律被拒', Object.values(neg).every((v) => v === false), JSON.stringify(neg))
  const listAfterNeg = await call('ecclaw_export_list', {})
  const filesAfterNeg = Array.isArray(listAfterNeg?.files) ? listAfterNeg.files : []
  record('负例之后历史导出物一个不少', [...historical].every((n) => filesAfterNeg.some((f) => f.name === n)), `数量=${filesAfterNeg.length}`)
  record('负例之后本轮导出物也还在', filesAfterNeg.some((f) => f.name === myName), '')

  // 界面：两段式删除
  await app.evaluate("(() => { const b=document.querySelector('[data-testid=\"act-host\"]'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1800)
  const btnCount = await app.evaluate("document.querySelectorAll('[data-testid^=\"export-remove-\"]').length")
  record('界面逐个列出导出物（含本轮那个）', btnCount === files2.length, `按钮数=${btnCount} 期望=${files2.length}`)
  const first = await app.evaluate(`(() => { const b=document.querySelector('[data-testid="export-remove-${myName}"]'); if(!b) return 'NO_BTN'; b.click(); return 'clicked' })()`)
  await sleep(900)
  const label = await app.evaluate(`(() => { const b=document.querySelector('[data-testid="export-remove-${myName}"]'); return b ? b.textContent.trim() : 'GONE' })()`)
  record('界面第一次点「删除」只把文案变成「确认删除？」', label === '确认删除？', `点击=${first} 文案=${label}`)
  record('第一次点击后文件仍在（没有真删）', fs.existsSync(myFile), myName)
  await app.evaluate(`(() => { const b=document.querySelector('[data-testid="export-remove-${myName}"]'); if(!b) return 'NO_BTN'; b.click(); return 'clicked' })()`)
  await sleep(1800)
  record('第二次点击后文件真被删掉', !fs.existsSync(myFile), myName)
  const list3 = await call('ecclaw_export_list', {})
  const files3 = Array.isArray(list3?.files) ? list3.files : []
  record('删完清单里少了本轮那一个', !files3.some((f) => f.name === myName), `数量=${files3.length}`)
  record('删完历史导出物一个都没少', [...historical].every((n) => files3.some((f) => f.name === n)), `期望=${historical.size} 实际=${files3.length}`)
  record('历史导出物在磁盘上全部还在', [...historical].every((n) => fs.existsSync(path.join(EXPORT_DIR, n))), `目录=${EXPORT_DIR}`)

  /* ============ E. 趋势图 ============ */
  const uiRaw = await app.evaluate(`(async () => {
    const btn=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='汇总');
    if(!btn) return 'NO_BTN';
    btn.click();
    // 等待口径修正（2026-12-18 C53）：宿主汇总 = 先扫全盘事件目录再按 packageId 过滤
    // ⇒ 耗时随事件总量增长（33 天数据实测整盘约 3.1s），固定 sleep(2200) 必然读早 ⇒ 改为轮询「趋势图已出本次结果」。
    const t0=Date.now();
    let svg=null, hint='';
    while (Date.now()-t0<30000) {
      const s=document.querySelector('svg.trend-chart');
      if (s) {
        const h3=[...document.querySelectorAll('h3')].find(h=>h.textContent.includes('时间序列趋势'));
        const box=h3?h3.parentElement:null;
        const cur=box?([...box.querySelectorAll('p.hint')].map(p=>p.textContent.trim()).find(t=>t.includes('粒度：'))||''):'';
        if (cur) { svg=s; hint=cur; break; }
      }
      await new Promise(r=>setTimeout(r,250));
    }
    if(!svg) return 'NO_SVG';
    const bars=[...svg.querySelectorAll('rect.trend-bar')];
    const peaks=[...svg.querySelectorAll('rect.trend-bar.peak')];
    const titles=bars.map(b=>b.querySelector('title')?.textContent||'');
    return JSON.stringify({
      aria: svg.getAttribute('aria-label'),
      bars: bars.length, peaks: peaks.length,
      allTitle: titles.length===bars.length && titles.every(t=>t.length>0),
      sampleTitle: titles[0]||'',
      counts: bars.map(b=>Number(b.getAttribute('data-count'))),
      starts: bars.map(b=>b.getAttribute('data-start')),
      hint
    });
  })()`)
  const ui = (() => { try { return JSON.parse(uiRaw) } catch { return { raw: String(uiRaw) } } })()
  record('汇总后出现趋势柱状图 <svg class="trend-chart">', uiRaw !== 'NO_SVG' && uiRaw !== 'NO_BTN', String(uiRaw).slice(0, 120))
  record('趋势图有 aria-label（可访问）', ui.aria === '事件趋势柱状图', String(ui.aria))
  const hintPoints = Number(/(\d+) 个点/.exec(String(ui.hint ?? ''))?.[1] ?? -1)
  record('柱子数量 = 趋势点数', ui.bars > 0 && ui.bars === hintPoints, `柱子=${ui.bars} 提示=${hintPoints}`)
  record('峰值柱高亮（peak class ≥ 1）', (ui.peaks ?? 0) >= 1, `peak=${ui.peaks}`)
  record('每根柱子都有 hover 提示 <title>', ui.allTitle === true, String(ui.sampleTitle).slice(0, 80))
  const sum = await call('ecclaw_event_summary', { bucket: 'day' })
  const mcpPoints = Array.isArray(sum?.trend?.points) ? sum.trend.points : []
  record('柱子数量与 MCP 汇总点数一致', mcpPoints.length === ui.bars, `界面=${ui.bars} MCP=${mcpPoints.length}`)
  const uiCounts = Array.isArray(ui.counts) ? ui.counts : []
  record('柱子 data-count 与汇总计数一致', mcpPoints.length === uiCounts.length && mcpPoints.every((p, i) => Number(p.count) === uiCounts[i]),
    `界面=[${uiCounts.join(',')}] MCP=[${mcpPoints.map((p) => p.count).join(',')}]`)
  record('柱子 data-start 与汇总桶键一致', mcpPoints.length === (ui.starts?.length ?? 0) && mcpPoints.every((p, i) => String(p.start) === ui.starts[i]),
    `界面首桶=${ui.starts?.[0]} MCP首桶=${mcpPoints[0]?.start}`)

  /* ============ 收尾 ============ */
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

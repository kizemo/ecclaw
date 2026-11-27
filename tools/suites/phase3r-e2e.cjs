// phase3r 端到端验证：事件流 kind 多选筛选 + 导出物按 kind 拆分
// 用法: node phase3r-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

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
function payloadOf(msg) {
  const text = (msg.result?.content ?? []).map((c) => c.text).join('\n')
  if (msg.result?.isError) throw new Error(`工具报错：${text}`)
  try { return JSON.parse(text) } catch { return text }
}
async function call(name, args) {
  return payloadOf(await send('tools/call', { name, arguments: args }))
}

/* ---------------- 宿主桥直连（用来停掉遗留的持续观察） ---------------- */
const BRIDGE = JSON.parse(fs.readFileSync(bridgeFile, 'utf8'))
async function rpc(op, params) {
  const res = await fetch(`http://127.0.0.1:${BRIDGE.port}/rpc`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ecclaw-token': BRIDGE.token },
    body: JSON.stringify({ op, params })
  })
  const j = await res.json()
  if (j.error) throw new Error(j.error)
  return j.result
}

/* ---------------- CDP ---------------- */
async function findTarget(substr) {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes(substr))
      if (t) return t
    } catch { /* 等 */ }
    await sleep(500)
  }
  throw new Error(`CDP 目标未就绪：${substr}`)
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
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400))
    return r.result?.result?.value
  })
  return { evaluate }
}

/* ---------------- 断言 ---------------- */
const results = []
function record(name, ok, detail) {
  results.push({ name, ok, detail })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail}`)
}

/** 读一份导出物里的事件 kind 分布 */
function kindsInFile(file) {
  const text = fs.readFileSync(file, 'utf8')
  const counts = {}
  for (const line of text.split('\n')) {
    if (!line.trim()) continue
    try {
      const k = JSON.parse(line).kind
      counts[k] = (counts[k] ?? 0) + 1
    } catch { /* csv 之类跳过 */ }
  }
  return counts
}

;(async () => {
  const app = cdpClient(await connect((await findTarget('out/renderer/index.html')).webSocketDebuggerUrl))

  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-phase3r-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const byName = new Map(tools.map((t) => [t.name, t]))

  /* ============ A. 工具与 schema ============ */
  record('A1 MCP 工具数 = 27', tools.length === 27, `工具数=${tools.length}`)

  const kindsProp = (n) => byName.get(n)?.inputSchema?.properties?.kinds
  record('A2 三个事件工具的 inputSchema 都有 kinds（数组）',
    ['ecclaw_event_replay', 'ecclaw_event_summary', 'ecclaw_event_export'].every(
      (n) => kindsProp(n)?.type === 'array'
    ),
    JSON.stringify(['ecclaw_event_replay', 'ecclaw_event_summary', 'ecclaw_event_export']
      .map((n) => `${n}:${kindsProp(n)?.type ?? 'NONE'}`)))
  record('A3 ecclaw_event_export 有 splitByKind（布尔）',
    byName.get('ecclaw_event_export')?.inputSchema?.properties?.splitByKind?.type === 'boolean',
    String(byName.get('ecclaw_event_export')?.inputSchema?.properties?.splitByKind?.type))
  record('A4 ecclaw_events_since 有 kinds（数组）',
    byName.get('ecclaw_events_since')?.inputSchema?.properties?.kinds?.type === 'array',
    String(byName.get('ecclaw_events_since')?.inputSchema?.properties?.kinds?.type))

  /* ============ B. 回放多选过滤 ============ */
  // 先停掉所有遗留的持续观察：否则 observe 事件持续涌入，跨调用的条数比较会漂
  const staleWatches = (await rpc('watch-list', {})) ?? []
  for (const w of staleWatches) {
    try { await rpc('watch-stop', { watchId: w.watchId }) } catch { /* 已停 */ }
  }
  record('A5 清理遗留的持续观察（保证计数稳定）',
    true,
    `停掉 ${staleWatches.length} 个：${staleWatches.map((w) => w.watchId).join(',') || '无'}`)

  /* 开局清场（2026-11-03 修）：① 拒绝上一套件遗留的 pending 护栏卡
     ② 清「本次会话」信任残留 —— 残留信任会让本轮 fixture scroll 被直接放行 → 不产生 approval 事件。
     两者都不记断言（保持 31 条），失败走 console。 */
  for (let round = 0; round < 10; round++) {
    const ids = await app.evaluate(`[...document.querySelectorAll('.approval-card')].map(c => c.getAttribute('data-approval-id'))`)
    if (!ids || !ids.length) break
    for (const id of ids) {
      await app.evaluate(`(() => {
        const card = document.querySelector('.approval-card[data-approval-id="${id}"]')
        if (!card) return 'NO_CARD'
        const btn = [...card.querySelectorAll('button')].find(b => b.textContent.trim() === '拒绝')
        if (!btn) return 'NO_BTN'
        btn.click(); return 'CLICKED'
      })()`)
    }
    await sleep(1200)
  }
  const clearedSess = await call('ecclaw_guard_clear_session', {})
  console.log(`[.] 开局清场：拒绝遗留卡 + 清会话信任 ${JSON.stringify(clearedSess)}`)

  const all = await call('ecclaw_event_replay', { limit: 50000 })
  const allList = Array.isArray(all) ? all : []
  const allApproval = allList.filter((e) => e.kind === 'approval').length
  const allObserve = allList.filter((e) => e.kind === 'observe').length
  record('B0 磁盘上有两类事件可供筛选',
    allApproval > 0 && allObserve > 0,
    `全量 ${allList.length} 条：approval=${allApproval} observe=${allObserve}`)

  const onlyApproval = await call('ecclaw_event_replay', { kinds: ['approval'], limit: 50000 })
  const oa = Array.isArray(onlyApproval) ? onlyApproval : []
  record('B1 kinds=[approval] 只回 approval',
    oa.length > 0 && oa.every((e) => e.kind === 'approval'),
    `取到 ${oa.length} 条，kind 集合=${JSON.stringify([...new Set(oa.map((e) => e.kind))])}`)

  const onlyObserve = await call('ecclaw_event_replay', { kinds: ['observe'], limit: 50000 })
  const oo = Array.isArray(onlyObserve) ? onlyObserve : []
  record('B2 kinds=[observe] 只回 observe',
    oo.length > 0 && oo.every((e) => e.kind === 'observe'),
    `取到 ${oo.length} 条，kind 集合=${JSON.stringify([...new Set(oo.map((e) => e.kind))])}`)

  // 回放有服务端上限（electron/main/host-events.ts：limit 夹到 [1,2000]），
  // 所以「并集 = 单类之和」只在两类都没被截断时成立；按 summary 的全量数反推实际上限。
  const sumForB3 = await call('ecclaw_event_summary', {})
  const totalApproval = Number(sumForB3?.byKind?.approval ?? 0)
  const totalObserve = Number(sumForB3?.byKind?.observe ?? 0)
  const replayCap = Math.min(
    oa.length < totalApproval ? oa.length : Infinity,
    oo.length < totalObserve ? oo.length : Infinity)
  const both = await call('ecclaw_event_replay', { kinds: ['observe', 'approval'], limit: 50000 })
  const ob = Array.isArray(both) ? both : []
  const expectUnion = Math.min(replayCap, totalApproval + totalObserve)
  record('B3 kinds=[observe,approval] = 两类并集（回放上限内）',
    ob.length === expectUnion,
    `并集 ${ob.length} 条 vs 上限内期望 ${expectUnion}（单类 ${oa.length}+${oo.length}，全量 ${totalApproval}+${totalObserve}，回放上限 ${replayCap === Infinity ? '未触顶' : replayCap}）`)

  const conflict = await call('ecclaw_event_replay', { kind: 'approval', kinds: ['observe'], limit: 50000 })
  const cf = Array.isArray(conflict) ? conflict : []
  record('B4 kinds 优先于 kind（两者都给时以 kinds 为准）',
    cf.length > 0 && cf.every((e) => e.kind === 'observe'),
    `取到 ${cf.length} 条，kind 集合=${JSON.stringify([...new Set(cf.map((e) => e.kind))])}`)

  const dirty = await call('ecclaw_event_replay', { kinds: ['bogus', 'approval'], limit: 50000 })
  const dt = Array.isArray(dirty) ? dirty : []
  record('B5 脏 kind 被丢掉而不是报错',
    dt.length === oa.length && dt.every((e) => e.kind === 'approval'),
    `取到 ${dt.length} 条（bogus 已忽略），与单类 approval 数一致=${dt.length === oa.length}`)

  /* ============ C. 汇总过滤 ============ */
  const sumAll = sumForB3
  const sumApproval = await call('ecclaw_event_summary', { kinds: ['approval'] })
  const sumObserve = await call('ecclaw_event_summary', { kinds: ['observe'] })
  const sumPage = await call('ecclaw_event_summary', { kinds: ['page'] })
  record('C1 summary kinds=[approval] 的 byKind 只有 approval',
    Object.keys(sumApproval?.byKind ?? {}).length === 1 &&
      (sumApproval?.byKind?.approval ?? 0) > 0,
    JSON.stringify(sumApproval?.byKind ?? {}))
  record('C2 summary kinds=[approval] 的 total 与单类条数一致',
    sumApproval?.total === oa.length,
    `total=${sumApproval?.total} vs 回放单类=${oa.length}`)
  // 原来拿「不带 kinds 的回放条数」当全量数 —— 回放上限 2000 会把多类合计截断，
  // 而 summary 是全量聚合 → 两边口径不同。改成与逐类 summary 对拍（都是全量口径）。
  record('C3 summary 不带 kinds 时按全量聚合（与逐类 summary 一致）',
    (sumAll?.byKind?.approval ?? 0) === (sumApproval?.byKind?.approval ?? 0) &&
      (sumAll?.byKind?.observe ?? 0) === (sumObserve?.byKind?.observe ?? 0) &&
      (sumAll?.byKind?.page ?? 0) === (sumPage?.byKind?.page ?? 0),
    `${JSON.stringify(sumAll?.byKind ?? {})} vs 逐类 ${JSON.stringify({ ...(sumApproval?.byKind ?? {}), ...(sumObserve?.byKind ?? {}), ...(sumPage?.byKind ?? {}) })}`)

  /* ============ D. 导出：过滤 + 拆分 ============ */
  const expOne = await call('ecclaw_event_export', { kinds: ['approval'], format: 'jsonl' })
  const expOneCounts = expOne?.file && fs.existsSync(expOne.file) ? kindsInFile(expOne.file) : {}
  record('D1 export kinds=[approval] 单文件只含 approval',
    !!expOne?.file && fs.existsSync(expOne.file) &&
      Object.keys(expOneCounts).length === 1 && (expOneCounts.approval ?? 0) > 0,
    `file=${path.basename(expOne?.file ?? '')} 分布=${JSON.stringify(expOneCounts)}`)

  const expSplit = await call('ecclaw_event_export', { format: 'jsonl', splitByKind: true })
  const splitFiles = Array.isArray(expSplit?.files) ? expSplit.files : []
  record('D2 splitByKind=true 返回多个文件',
    splitFiles.length >= 2 && expSplit?.split === true,
    `files=${splitFiles.length} split=${expSplit?.split} 名字=${JSON.stringify(splitFiles.map((f) => f.name))}`)
  record('D3 每个拆分文件名都带 kind 前缀',
    splitFiles.length > 0 && splitFiles.every((f) => f.kind && f.name.includes(`-${f.kind}-`)),
    JSON.stringify(splitFiles.map((f) => ({ name: f.name, kind: f.kind }))))
  let splitOk = true
  let splitDetail = ''
  for (const f of splitFiles) {
    if (!fs.existsSync(f.file)) { splitOk = false; splitDetail = `缺文件 ${f.name}`; break }
    const counts = kindsInFile(f.file)
    const keys = Object.keys(counts)
    if (keys.length !== 1 || keys[0] !== f.kind) {
      splitOk = false
      splitDetail = `${f.name} 内容 kind=${JSON.stringify(counts)} 与标称 ${f.kind} 不符`
      break
    }
    splitDetail += `${f.name}:${counts[f.kind]} `
  }
  record('D4 每个拆分文件只含自己那类事件', splitOk, splitDetail)
  const splitTotal = splitFiles.reduce((n, f) => n + (f.bytes ?? 0), 0)
  record('D5 拆分产物字节合计 = 返回的 bytes',
    splitTotal === expSplit?.bytes, `合计 ${splitTotal} vs 返回 ${expSplit?.bytes}`)
  record('D6 拆分结果的 kinds 列表非空',
    Array.isArray(expSplit?.kinds) && expSplit.kinds.length >= 2,
    JSON.stringify(expSplit?.kinds ?? []))

  const expSplitFiltered = await call('ecclaw_event_export', { kinds: ['approval'], splitByKind: true })
  const sf = Array.isArray(expSplitFiltered?.files) ? expSplitFiltered.files : []
  record('D7 kinds 过滤 + 拆分 = 只出一个文件',
    sf.length === 1 && sf[0]?.kind === 'approval',
    `files=${JSON.stringify(sf.map((f) => ({ name: f.name, kind: f.kind })))}`)

  const expList = await call('ecclaw_export_list', {})
  const listed = Array.isArray(expList?.files) ? expList.files : []
  const listedKinds = listed.filter((f) => f.kind).map((f) => f.kind)
  record('D8 导出物清单带 kind 标签',
    listedKinds.includes('approval') || listedKinds.includes('observe'),
    `带 kind 的条目=${listedKinds.length} 种：${JSON.stringify([...new Set(listedKinds)])}`)

  /* ============ E. 同秒两次导出不覆盖 ============ */
  const d1 = await call('ecclaw_event_export', { kinds: ['observe'], format: 'jsonl' })
  const d2 = await call('ecclaw_event_export', { kinds: ['observe'], format: 'jsonl' })
  const bothExist = !!d1?.file && !!d2?.file && d1.file !== d2.file &&
    fs.existsSync(d1.file) && fs.existsSync(d2.file)
  record('E1 同秒连续两次导出得到两个不同文件（不覆盖）',
    bothExist,
    `${path.basename(d1?.file ?? '')} | ${path.basename(d2?.file ?? '')}`)

  /* ============ F. events_since 多选 ============ */
  const since = await call('ecclaw_events_since', { sinceSeq: 0, limit: 200, kinds: ['approval'] })
  const se = Array.isArray(since?.events) ? since.events : []
  record('F1 events_since kinds=[approval] 只给 approval',
    se.length > 0 && se.every((e) => e.kind === 'approval'),
    `取到 ${se.length} 条 source=${since?.source}`)

  /* ============ G. 界面：kind 筛选 + 拆分导出 ============ */
  await app.evaluate(`(() => {
    const b = document.querySelector('[data-testid="act-host"]')
    if (b) b.click()
    return 'OK'
  })()`)
  await sleep(1200)

  const pickerState = await app.evaluate(`JSON.stringify({
    stream: ['observe','approval','page'].map(k => !!document.querySelector('[data-testid="stream-kind-' + k + '"]')),
    replay: !!document.querySelector('[data-testid="replay-kind-observe"]'),
    exportk: !!document.querySelector('[data-testid="export-kind-observe"]'),
    split: !!document.querySelector('[data-testid="export-split"]')
  })`)
  const ps = JSON.parse(pickerState)
  record('G1 界面三处 kind 筛选控件 + 拆分开关都在',
    ps.stream.every(Boolean) && ps.replay && ps.exportk && ps.split,
    pickerState)

  // 造两类事件进事件流：一次被护栏拦下的滚动（approval）+ 持续观察（observe）
  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8898/demo' })
  await sleep(1500)
  await call('ecclaw_scroll', { deltaY: 120 })
  await sleep(1200)
  await call('ecclaw_watch', { packageId: 'ecclaw-observer-demo', pageId: 'builtin:ecclaw-observer-demo-poll' })
  await sleep(2500)

  const countText = async () => String(await app.evaluate(
    `(document.querySelector('[data-testid="stream-kind-count"]')?.textContent || '').trim()`
  ))
  const before = await countText()
  record('G2 事件流里同时有 observe 与 approval 两类',
    /observe=[1-9]/.test(before) && /approval=[1-9]/.test(before),
    `计数行：${before}`)

  // 只留 approval：勾上 approval（空选 = 不限，勾一个 = 只看这一类）
  await app.evaluate(`(() => {
    const a = document.querySelector('[data-testid="stream-kind-approval"]')
    if (a && !a.checked) a.click()
    return 'CHECK_APPROVAL'
  })()`)
  await sleep(700)
  const afterApproval = await countText()
  const shownOnly = await app.evaluate(`(() => {
    const items = [...document.querySelectorAll('.list li strong')].map(s => s.textContent || '')
    // 不截断：G3 要拿「实际渲染条目数」与计数行的 approval= 条数比对，
    // 早前这里 .slice(0,20) 造出恒假断言（approval=38 时 20 !== 38）
    return JSON.stringify(items.filter(t => /#\\d+/.test(t)))
  })()`)
  const shownArr = JSON.parse(shownOnly)
  const approvalCount = Number((afterApproval.match(/approval=(\d+)/) || [])[1] ?? 0)
  record('G3 勾选 approval 后事件流只剩 approval 条目',
    shownArr.length > 0 && shownArr.every((t) => /approval/.test(t)) &&
      shownArr.length === approvalCount,
    `计数行：${afterApproval}；条目数=${shownArr.length}；条目：${shownOnly.slice(0, 160)}`)
  record('G4 勾选 approval 后 observe 不再显示',
    /observe=([1-9]\d*)/.test(afterApproval) && shownArr.every((t) => !/observe/.test(t)),
    afterApproval)

  // 再勾上 observe → 两类都显示
  await app.evaluate(`(() => {
    const o = document.querySelector('[data-testid="stream-kind-observe"]')
    if (o && !o.checked) o.click()
    return 'CHECK_OBSERVE'
  })()`)
  await sleep(700)
  const afterBoth = await countText()
  record('G4b 勾选 observe 后两类都回到列表',
    shownArr.length < Number((afterBoth.match(/显示 (\d+)/) || [])[1] ?? 0),
    afterBoth)

  // 导出面板：勾「按 kind 拆分」→ 导出 → 界面出现多文件列表
  await app.evaluate(`(() => {
    const el = document.querySelector('[data-testid="export-split"]')
    if (el && !el.checked) el.click()
    const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === '导出')
    if (b) b.click()
    return 'CLICKED'
  })()`)
  await sleep(3000)
  const exportUi = await app.evaluate(`(() => {
    const t = document.body?.innerText || ''
    return JSON.stringify({
      splitTag: /按 kind 拆分/.test(t),
      names: (t.match(/ecclaw-events-[a-z]+-\\d{8}-\\d{6}(-\\d+)?\\.jsonl/g) || []).slice(0, 10)
    })
  })()`)
  const eu = JSON.parse(exportUi)
  record('G5 界面导出（按 kind 拆分）出现多份文件',
    eu.splitTag && eu.names.length >= 2,
    exportUi.slice(0, 300))

  const listHasKind = await app.evaluate(`(() => {
    const t = document.body?.innerText || ''
    return JSON.stringify({
      approvalTag: /观察事件|写操作审计/.test(t),
      exportNames: (t.match(/ecclaw-events-(observe|approval)-\\d{8}-\\d{6}(-\\d+)?\\.jsonl/g) || []).slice(0, 10)
    })
  })()`)
  const lhk = JSON.parse(listHasKind)
  record('G6 导出物清单里出现带 kind 的拆分文件名',
    lhk.exportNames.some((n) => /-observe-/.test(n) || /-approval-/.test(n)),
    listHasKind.slice(0, 300))

  /* 清场：本轮造出来的 pending 护栏卡（8898 demo 的滚动）逐张拒绝（fail-closed，不会执行）。
     不清就会把一张 pending 卡留给下一个套件 → 下个套件的「按 .approval-card 找卡」点错卡
     → 误批别的站点（本项目 2026-11-03 的 phase3q 6 连红就是这条链）。 */
  for (let round = 0; round < 10; round++) {
    const ids = await app.evaluate(`[...document.querySelectorAll('.approval-card')].map(c => c.getAttribute('data-approval-id'))`)
    if (!ids || !ids.length) break
    for (const id of ids) {
      await app.evaluate(`(() => {
        const card = document.querySelector('.approval-card[data-approval-id="${id}"]')
        if (!card) return 'NO_CARD'
        const btn = [...card.querySelectorAll('button')].find(b => b.textContent.trim() === '拒绝')
        if (!btn) return 'NO_BTN'
        btn.click(); return 'CLICKED'
      })()`)
    }
    await sleep(1500)
  }

  /* ============ 收尾 ============ */
  for (const w of (await rpc('watch-list', {})) ?? []) {
    try { await rpc('watch-stop', { watchId: w.watchId }) } catch { /* 已停 */ }
  }
  const failed = results.filter((r) => !r.ok)
  console.log(`\n=== phase3r: ${results.length - failed.length}/${results.length} 通过 ===`)
  if (failed.length) console.log('失败项：\n' + failed.map((f) => `  - ${f.name} :: ${f.detail}`).join('\n'))
  child.kill()
  clearInterval(timer)
  process.exit(failed.length ? 1 : 0)
})().catch((e) => {
  console.error('探针失败：', e.message)
  child.kill()
  clearInterval(timer)
  process.exit(1)
})

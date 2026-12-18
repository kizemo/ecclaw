// phase3t 端到端验证：kind:'page' 事件产生点 + 导出物面板归类视图
// 用法: node phase3t-e2e.cjs <hostServerPath> <bridgeFile>
//
// 纪律（跨套件通用的那几条）：
//  - 开局与收尾都「拒绝遗留 pending 卡 + ecclaw_guard_clear_session 清会话信任」
//  - 断言要比对总数就别给 DOM 条目加 .slice(0,N)
//  - 跑期间别碰 GUI 卡片
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const EXPORT_DIR = path.join(USERDATA, 'host-events', 'exports')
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

/* ---------------- 宿主桥直连 ---------------- */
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
    ws.send(JSON.stringify({
      id: mid, method: 'Runtime.evaluate',
      params: { expression, awaitPromise: true, returnByValue: true }
    }))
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

/** 改 React 受控的 <select>：必须用原生 setter + change 事件 */
async function setSelect(app, testid, value) {
  const r = await app.evaluate(`(() => {
    const el = document.querySelector('[data-testid="${testid}"]')
    if (!el) return 'NO_EL'
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set
    setter.call(el, ${JSON.stringify(value)})
    el.dispatchEvent(new Event('change', { bubbles: true }))
    return 'OK'
  })()`)
  await sleep(700)
  return r
}

/** 拒绝界面上所有遗留的护栏卡（开局/收尾都要做） */
async function rejectAllCards(app) {
  for (let round = 0; round < 10; round++) {
    const ids = await app.evaluate(
      `[...document.querySelectorAll('.approval-card')].map(c => c.getAttribute('data-approval-id'))`
    )
    if (!ids || !ids.length) return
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
}

/** 导出物清单：文件数 + 名称 */
function listExports() {
  try {
    return fs.readdirSync(EXPORT_DIR).filter((n) => n.startsWith('ecclaw-events-'))
  } catch { return [] }
}

;(async () => {
  const app = cdpClient(await connect((await findTarget('out/renderer/index.html')).webSocketDebuggerUrl))

  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-phase3t-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const byName = new Map(tools.map((t) => [t.name, t]))

  /* ============ A. 工具面 ============ */
  record('A1 MCP 工具数 = 27', tools.length === 27, `工具数=${tools.length}`)

  const kindsEnum = (n) => byName.get(n)?.inputSchema?.properties?.kinds?.items?.enum
  record('A2 事件工具的 kinds 枚举含 page',
    ['ecclaw_event_replay', 'ecclaw_event_summary', 'ecclaw_event_export']
      .every((n) => Array.isArray(kindsEnum(n)) && kindsEnum(n).includes('page')),
    JSON.stringify(['ecclaw_event_replay', 'ecclaw_event_summary', 'ecclaw_event_export']
      .map((n) => `${n}:${JSON.stringify(kindsEnum(n))}`)))

  /* ============ B. page 事件产生点 ============ */
  // 开局清场：停掉遗留 watch（否则 observe 涌入干扰计数）+ 拒绝遗留 pending 卡 + 清会话信任
  const stale = (await rpc('watch-list', {})) ?? []
  for (const w of stale) {
    try { await rpc('watch-stop', { watchId: w.watchId }) } catch { /* 已停 */ }
  }
  await rejectAllCards(app)
  const cleared = await call('ecclaw_guard_clear_session', {})
  console.log(`[.] 开局清场：停 watch=${stale.length} · 清会话信任=${JSON.stringify(cleared)}`)

  const pageEvents = async () => {
    const r = await call('ecclaw_event_replay', { kinds: ['page'], limit: 2000 })
    return Array.isArray(r) ? r : []
  }
  const before = await pageEvents()
  // 第一百二十九阶段修判据：page 事件攒过 2000 条后 replay(limit=2000) 的长度会饱和 → 长度差必假红
  // 改用 seq 增量（events_since 取 sinceSeq 之后的新事件）→ 与总量无关，恒定判读
  const maxSeqOf = (list) => list.reduce((m, e) => Math.max(m, Number(e && e.seq) || 0), 0)
  const beforeMaxSeq = maxSeqOf(before)

  const opened = await call('ecclaw_open_page', { url: 'http://127.0.0.1:8898/demo' })
  await sleep(1500)
  const after = await pageEvents()
  const freshRes = await call('ecclaw_events_since', { sinceSeq: beforeMaxSeq, limit: 200, kind: 'page' })
  const freshList = (Array.isArray(freshRes) ? freshRes : (freshRes && freshRes.events) || [])
    .filter((e) => Number(e && e.seq) > beforeMaxSeq)
  record('B1 开页后落了一条 kind=page 事件',
    freshList.length >= 1,
    `开页前 page 最大 seq=${beforeMaxSeq} → 开页后新 seq 事件 ${freshList.length} 条（replay 总数 ${before.length} → ${after.length}）`)

  // B2 取样修正（2026-12-18 C53）：replay(limit=2000) 已被 page 事件总量（约 3600 条）饱和，
  // 且 replayHostEvents 保留的是 seq 最小的前 N 条 ⇒ after 末条是历史事件而非本轮新事件
  // （C52 实测取到 8897/sess，而本轮开的是 8898/demo）。与 B1 同口径：改用 events_since 的 seq 增量，取本轮新事件里 seq 最大的那条。
  const latest = freshList.length
    ? freshList.reduce((m, e) => ((Number(e && e.seq) || 0) > (Number(m && m.seq) || 0) ? e : m), freshList[0])
    : null
  const v = latest?.value ?? {}
  record('B2 page 事件载荷是 {action:open,url,tabId,title}',
    latest?.kind === 'page' && v.action === 'open' &&
      typeof v.url === 'string' && v.url.includes('8898/demo') &&
      typeof v.tabId === 'number' && typeof v.title === 'string',
    JSON.stringify({ kind: latest?.kind, value: v }))

  const summary = await call('ecclaw_event_summary', { kinds: ['page'] })
  record('B3 事件汇总 byKind 里出现 page',
    Number(summary?.byKind?.page ?? 0) >= 1,
    `byKind=${JSON.stringify(summary?.byKind ?? {})}`)

  const since = await call('ecclaw_events_since', { sinceSeq: 0, limit: 200, kind: 'page' })
  const sinceList = Array.isArray(since) ? since : (since?.events ?? [])
  record('B4 events_since 带 kind=page 能取到',
    sinceList.length >= 1 && sinceList.every((e) => e.kind === 'page'),
    `取到 ${sinceList.length} 条`)

  const exp = await call('ecclaw_event_export', { kinds: ['page'], format: 'jsonl' })
  const expFile = exp?.file ?? ''
  let hasPage = false
  let expCount = 0
  if (expFile && fs.existsSync(expFile)) {
    const text = fs.readFileSync(expFile, 'utf8')
    expCount = text.split('\n').filter((l) => l.trim()).length
    hasPage = text.includes('"kind":"page"')
  }
  record('B5 导出物里有 page 事件',
    hasPage && expCount >= 1,
    `文件=${path.basename(expFile)} · ${expCount} 行 · 含 "kind":"page"=${hasPage}`)

  /* ============ C. 导出物归类视图 ============ */
  await app.evaluate(`(() => {
    const b = document.querySelector('[data-testid="act-host"]')
    if (b) b.click()
    return 'OK'
  })()`)
  await sleep(1500)
  await app.evaluate(`(() => {
    const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === '刷新清单')
    if (b) b.click()
    return 'OK'
  })()`)
  await sleep(1200)

  const groupbyState = await app.evaluate(`JSON.stringify({
    exists: !!document.querySelector('[data-testid="export-groupby"]'),
    options: [...(document.querySelector('[data-testid="export-groupby"]')?.options ?? [])].map(o => o.value),
    flat: document.querySelectorAll('button[data-testid^="export-remove-"]').length
  })`)
  const gb = JSON.parse(groupbyState)
  record('C1 归类控件存在且有三种模式',
    gb.exists && gb.options.join(',') === 'none,date,kind' && gb.flat > 0,
    groupbyState)
  const total = gb.flat

  // 按日期
  await setSelect(app, 'export-groupby', 'date')
  const dateGroups = JSON.parse(await app.evaluate(`JSON.stringify(
    [...document.querySelectorAll('[data-testid^="export-group-"]')].map(g => ({
      key: g.getAttribute('data-testid').replace('export-group-', ''),
      label: (g.querySelector('h4')?.textContent || '').trim(),
      items: g.querySelectorAll('li').length,
      delBtns: g.querySelectorAll('button[data-testid^="export-remove-"]').length
    }))
  )`))
  const dateSum = dateGroups.reduce((a, g) => a + g.items, 0)
  record('C2 按日期分组：组数 ≥2 且日期形如 YYYY-MM-DD',
    dateGroups.length >= 2 && dateGroups.every((g) => /\d{4}-\d{2}-\d{2}/.test(g.key)),
    `组=${JSON.stringify(dateGroups.map((g) => g.key))}`)
  record('C3 按日期分组：文件守恒（组内条目 = 删除按钮数，总和 = 平铺总数）',
    dateSum === total && dateGroups.every((g) => g.items === g.delBtns),
    `总和=${dateSum} · 平铺=${total} · ${JSON.stringify(dateGroups.map((g) => `${g.key}:${g.items}/${g.delBtns}`))}`)

  // 按类型
  await setSelect(app, 'export-groupby', 'kind')
  const kindGroups = JSON.parse(await app.evaluate(`JSON.stringify(
    [...document.querySelectorAll('[data-testid^="export-group-"]')].map(g => ({
      key: g.getAttribute('data-testid').replace('export-group-', ''),
      label: (g.querySelector('h4')?.textContent || '').trim(),
      items: g.querySelectorAll('li').length,
      delBtns: g.querySelectorAll('button[data-testid^="export-remove-"]').length
    }))
  )`))
  const kindSum = kindGroups.reduce((a, g) => a + g.items, 0)
  const KIND_LABEL = ['观察事件', '写操作审计', '页面事件', '混合']
  record('C4 按类型分组：组标签是已知 kind 名',
    kindGroups.length >= 1 && kindGroups.every((g) => KIND_LABEL.some((k) => g.label.includes(k))),
    `组=${JSON.stringify(kindGroups.map((g) => `${g.key}:${g.items}`))}`)
  record('C5 按类型分组：文件守恒',
    kindSum === total && kindGroups.every((g) => g.items === g.delBtns),
    `总和=${kindSum} · 平铺=${total} · ${JSON.stringify(kindGroups.map((g) => `${g.key}:${g.items}/${g.delBtns}`))}`)

  // 不分组（默认）：DOM 与此前一字不差
  await setSelect(app, 'export-groupby', 'none')
  const noneState = JSON.parse(await app.evaluate(`JSON.stringify({
    groups: document.querySelectorAll('[data-testid^="export-group-"]').length,
    delBtns: document.querySelectorAll('button[data-testid^="export-remove-"]').length,
    value: document.querySelector('[data-testid="export-groupby"]')?.value
  })`))
  record('C6 不分组：没有分组容器，删除按钮数与平铺一致',
    noneState.groups === 0 && noneState.delBtns === total && noneState.value === 'none',
    JSON.stringify(noneState))

  // 界面事件流里能看到 page 计数
  const countText = String(await app.evaluate(
    `(document.querySelector('[data-testid="stream-kind-count"]')?.textContent || '').trim()`
  ))
  record('C7 界面事件流计数行出现 page=N（N≥1）',
    /page=[1-9]\d*/.test(countText),
    `计数行：${countText}`)

  /* ============ D. 红线 ============ */
  const exportsNow = listExports()
  record('D1 导出物只增不删',
    exportsNow.length >= total,
    `导出目录 ${exportsNow.length} 个文件`)

  const settings = JSON.parse(fs.readFileSync(path.join(USERDATA, 'ecclaw-settings.json'), 'utf8'))
  record('D2 护栏设置无污染（ask + 白名单空）',
    settings.hostWriteGuard === 'ask' &&
      Array.isArray(settings.hostWriteGuardAllowlist) && settings.hostWriteGuardAllowlist.length === 0,
    `hostWriteGuard=${settings.hostWriteGuard} · 白名单=${JSON.stringify(settings.hostWriteGuardAllowlist)}`)

  /* ============ 收尾清场 ============ */
  await rejectAllCards(app)
  await call('ecclaw_guard_clear_session', {})
  for (const w of (await rpc('watch-list', {})) ?? []) {
    try { await rpc('watch-stop', { watchId: w.watchId }) } catch { /* 已停 */ }
  }

  const failed = results.filter((r) => !r.ok)
  console.log(`\n=== phase3t: ${results.length - failed.length}/${results.length} 通过 ===`)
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

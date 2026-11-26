// 事件导出 + 信任规则可视化 + 路径维度 · 端到端验证（第十二阶段）
// 用法: node export-guard-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const SETTINGS = path.join(USERDATA, 'ecclaw-settings.json')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------------- 设置基线（只动两个键，其余原样保留） ---------------- */
const originalSettings = (() => {
  try { return JSON.parse(fs.readFileSync(SETTINGS, 'utf8')) } catch { return {} }
})()
function patchSettings(patch) {
  const next = { ...originalSettings, ...patch }
  fs.writeFileSync(SETTINGS, JSON.stringify(next, null, 2), 'utf8')
  return next
}
function restoreSettings() {
  fs.writeFileSync(SETTINGS, JSON.stringify(originalSettings, null, 2), 'utf8')
}
function allowlist() {
  const v = originalSettings.hostWriteGuardAllowlist
  return Array.isArray(v) ? v : []
}
function currentAllowlist() {
  try {
    const v = JSON.parse(fs.readFileSync(SETTINGS, 'utf8')).hostWriteGuardAllowlist
    return Array.isArray(v) ? v : []
  } catch { return [] }
}

/* ---------------- CDP ---------------- */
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

/* ---------------- 确认卡片 ---------------- */
let app = null
const cards = []
let lastCardText = null
let polling = false
const FIND_CARD = `(() => { const cards=[...document.querySelectorAll('.approval-card')];
  const c=cards.find(c=>[...c.querySelectorAll('button')].some(b=>b.textContent.trim()==='允许'));
  return c ? c.textContent.trim() : null })()`
async function cardPoller() {
  polling = true
  while (polling) {
    try {
      const t = await app.evaluate(FIND_CARD)
      if (t && t !== lastCardText) { cards.push({ at: new Date().toISOString(), text: t }); lastCardText = t } else if (!t) lastCardText = null
    } catch {}
    await sleep(250)
  }
}
async function answerCard(scope) {
  for (let i = 0; i < 100; i++) {
    const sel = await app.evaluate(`(() => { const cards=[...document.querySelectorAll('.approval-card')];
      const c=cards.find(c=>[...c.querySelectorAll('button')].some(b=>b.textContent.trim()==='允许'));
      if(!c) return 'NO_CARD';
      const s=c.querySelector('select'); if(!s) return 'NO_SELECT';
      const setter=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set;
      setter.call(s,'${scope}');
      s.dispatchEvent(new Event('change',{bubbles:true}));
      return 'SET:'+s.value; })()`)
    if (sel !== 'NO_CARD' && sel !== 'NO_SELECT') {
      await sleep(700)
      const clicked = await app.evaluate(`(() => { const cards=[...document.querySelectorAll('.approval-card')];
        const c=cards.find(c=>[...c.querySelectorAll('button')].some(b=>b.textContent.trim()==='允许'));
        if(!c) return 'NO_CARD';
        const s=c.querySelector('select');
        const b=[...c.querySelectorAll('button')].find(b=>b.textContent.trim()==='允许');
        b.click();
        return 'CLICKED:'+(s?s.value:'?'); })()`)
      if (clicked.startsWith('CLICKED')) {
        return clicked === `CLICKED:${scope}` ? clicked : `CLICKED_WRONG_SCOPE(${clicked},want=${scope})`
      }
    }
    await sleep(400)
  }
  return 'TIMEOUT'
}
async function stats() {
  try { return await (await fetch('http://127.0.0.1:8897/api/writer/stats')).json() } catch (e) { return { echoCount: -1, error: String(e) } }
}
/** 一次写操作：返回 {ticket, final, cardAnswer, cardsDelta, countDelta} */
async function writeOp(tool, args, scope) {
  const before = await stats()
  const cardsBefore = cards.length
  const ticket = await call(tool, args)
  let cardAnswer = null
  let final = null
  if (ticket && ticket.status === 'pending' && ticket.approvalId) {
    cardAnswer = await answerCard(scope)
    for (let i = 0; i < 60; i++) {
      const rec = await call('ecclaw_approval_status', { approvalId: ticket.approvalId })
      if (rec && rec.status !== 'pending' && rec.status !== 'approved') { final = rec; break }
      await sleep(700)
    }
  }
  await sleep(1200)
  const after = await stats()
  return {
    ticket, final, cardAnswer,
    cardsDelta: cards.length - cardsBefore,
    countDelta: (after.echoCount ?? -1) - (before.echoCount ?? -1)
  }
}

const results = []
const record = (name, ok, detail) => { results.push({ name, ok, detail }); console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail}`) }
const log = (step, msg) => console.log(`[${step}] ${msg}`)

;(async () => {
  const target = await findAppTarget()
  app = cdpClient(await connect(target.webSocketDebuggerUrl))
  void cardPoller()

  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-export-guard-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const names = tools.map((t) => t.name)

  /* ============ A. 工具面 ============ */
  record('MCP 工具数 = 27', tools.length === 27, `工具数=${tools.length}`)
  record('ecclaw_event_export 存在', names.includes('ecclaw_event_export'), '')
  record('ecclaw_guard_rules 存在', names.includes('ecclaw_guard_rules'), '')
  record('ecclaw_guard_clear_session 存在', names.includes('ecclaw_guard_clear_session'), '')

  /* ============ B. 造事件 ============ */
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

  /* ============ C. 导出 ============ */
  const exp = await call('ecclaw_event_export', { format: 'jsonl' })
  record('导出 JSONL 返回结构完整', exp && typeof exp.file === 'string' && typeof exp.count === 'number' && exp.format === 'jsonl' && typeof exp.bytes === 'number' && typeof exp.truncated === 'boolean' && typeof exp.dir === 'string', JSON.stringify(exp).slice(0, 260))
  record('导出 JSONL 落盘在 exports/ 子目录', typeof exp?.file === 'string' && exp.file.includes('exports') && exp.file.endsWith('.jsonl'), exp?.file)
  const jsonlText = fs.existsSync(exp?.file ?? '') ? fs.readFileSync(exp.file, 'utf8') : ''
  const jsonlLines = jsonlText.split('\n').filter((l) => l.trim() !== '')
  record('JSONL 行数 = 导出条数', jsonlLines.length === exp?.count, `行数=${jsonlLines.length} count=${exp?.count}`)
  let allJson = jsonlLines.length > 0
  for (const l of jsonlLines) {
    try { const o = JSON.parse(l); if (typeof o.seq !== 'number' || typeof o.kind !== 'string' || typeof o.at !== 'string') { allJson = false; break } } catch { allJson = false; break }
  }
  record('JSONL 每行都是合法事件对象', allJson, `首行=${jsonlLines[0]?.slice(0, 120)}`)

  const expCsv = await call('ecclaw_event_export', { format: 'csv' })
  record('导出 CSV 返回 format=csv', expCsv?.format === 'csv' && String(expCsv?.file ?? '').endsWith('.csv'), expCsv?.file)
  const csvText = fs.existsSync(expCsv?.file ?? '') ? fs.readFileSync(expCsv.file, 'utf8') : ''
  const csvLines = csvText.split('\n').filter((l) => l.trim() !== '')
  record('CSV 表头正确', csvLines[0] === 'seq,at,kind,packageId,pageId,observationId,value', csvLines[0])
  record('CSV 行数 = 条数 + 表头', csvLines.length === (expCsv?.count ?? -1) + 1, `行数=${csvLines.length} count=${expCsv?.count}`)
  // value 列必然含逗号 / 引号 → 必须按 RFC4180 整格加引号、内部引号翻倍
  function parseCsvLine(line) {
    const out = []
    let cur = ''
    let inQ = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (inQ) {
        if (ch === '"') {
          if (line[i + 1] === '"') { cur += '"'; i++ } else inQ = false
        } else cur += ch
      } else if (ch === '"') inQ = true
      else if (ch === ',') { out.push(cur); cur = '' }
      else cur += ch
    }
    out.push(cur)
    return out
  }
  const csvRows = csvLines.slice(1).map(parseCsvLine)
  const csvShapeOk = csvRows.every((r) => r.length === 7)
  record('CSV 每行 7 列', csvShapeOk, `列数集合=${[...new Set(csvRows.map((r) => r.length))].join(',')}`)
  const csvValueOk = csvRows.every((r) => {
    if (r[6] === '') return true
    try { JSON.parse(r[6]); return true } catch { return false }
  })
  record('CSV value 列反解回 JSON', csvValueOk, `首行value=${csvRows[0]?.[6]?.slice(0, 120)}`)
  record('CSV 含引号的内容已翻倍转义', csvLines.slice(1).some((l) => l.includes('""')), `样例=${csvLines[1]?.slice(0, 160)}`)

  // 过滤一致性：按 packageId 过滤的导出条数 == 汇总过滤的 total
  const sumPkg = await call('ecclaw_event_summary', { packageId: 'ecclaw-observer-demo' })
  const expPkg = await call('ecclaw_event_export', { packageId: 'ecclaw-observer-demo' })
  record('导出与汇总的 packageId 过滤语义一致', expPkg?.count === sumPkg?.total, `导出=${expPkg?.count} 汇总=${sumPkg?.total}`)
  const expNone = await call('ecclaw_event_export', { packageId: '__不存在的包__' })
  record('过滤无结果时导出 0 条', expNone?.count === 0, `count=${expNone?.count}`)

  // 导出物不受落盘淘汰策略影响（exports/ 不匹配 LOG_FILE_RE）
  const bExp = await bridge('event-export', { format: 'jsonl' })
  record('桥 op event-export 同形', bExp && typeof bExp.file === 'string' && typeof bExp.count === 'number' && bExp.format === 'jsonl', JSON.stringify(bExp).slice(0, 200))
  const info = await bridge('event-log-info', {})
  record('导出物不计入落盘事件总数', (info?.total ?? 0) < (exp?.count ?? 0) + 1000 && !String(info?.dir ?? '').includes('exports'), `落盘 total=${info?.total} 导出 count=${exp?.count}`)

  /* ============ D. 信任规则分组 ============ */
  // 干净基线：本次会话清空、永久白名单清空、护栏回 ask
  patchSettings({ hostWriteGuard: 'ask', hostWriteGuardAllowlist: [] })
  await call('ecclaw_guard_clear_session', {})
  const groups0 = await call('ecclaw_guard_rules', {})
  record('ecclaw_guard_rules 返回两组', Array.isArray(groups0?.session) && Array.isArray(groups0?.persistent), JSON.stringify(groups0).slice(0, 200))
  record('干净基线：两组都为空', (groups0?.session?.length ?? -1) === 0 && (groups0?.persistent?.length ?? -1) === 0, JSON.stringify(groups0).slice(0, 200))
  const bGroups = await bridge('guard-rules', {})
  record('桥 op guard-rules 同形', Array.isArray(bGroups?.session) && Array.isArray(bGroups?.persistent), JSON.stringify(bGroups).slice(0, 200))

  // 制造一条 session 规则：在 /foo 上授权「本次会话内信任本站」
  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/foo' })
  await sleep(900)
  const s1 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'session')
  record('session 授权：弹卡并执行', s1.ticket?.status === 'pending' && s1.cardAnswer === 'CLICKED:session' && s1.final?.status === 'executed' && s1.countDelta === 1, `answer=${s1.cardAnswer} final=${s1.final?.status} Δ=${s1.countDelta}`)
  const groups1 = await call('ecclaw_guard_rules', {})
  record('session 规则出现在 session 组', (groups1?.session?.length ?? 0) >= 1 && groups1.session.some((r) => r.host === '127.0.0.1' && r.ttl === 'session'), JSON.stringify(groups1?.session))
  record('session 规则不进 permanent 组', !(groups1?.persistent ?? []).some((r) => r.host === '127.0.0.1'), JSON.stringify(groups1?.persistent))
  const cleared = await call('ecclaw_guard_clear_session', {})
  record('清空本次会话返回清掉的条数', typeof cleared === 'number' && cleared >= 1, `cleared=${JSON.stringify(cleared)}`)
  const groups2 = await call('ecclaw_guard_rules', {})
  record('清空后 session 组为空', (groups2?.session?.length ?? -1) === 0, JSON.stringify(groups2?.session))
  record('清空 session 不影响 permanent 组', (groups2?.persistent?.length ?? -1) === 0, JSON.stringify(groups2?.persistent))

  /* ============ E. 路径维度 ============ */
  const p1 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'persistent-path')
  record('persistent-path：弹卡并执行', p1.ticket?.status === 'pending' && p1.cardAnswer === 'CLICKED:persistent-path' && p1.final?.status === 'executed' && p1.countDelta === 1, `answer=${p1.cardAnswer} final=${p1.final?.status} Δ=${p1.countDelta}`)
  const wl = currentAllowlist()
  const pathRule = wl.find((r) => r && typeof r === 'object' && r.host === '127.0.0.1' && r.path)
  record('白名单落盘带 path=/foo 的条目', !!pathRule && pathRule.path === '/foo' && pathRule.ttl === 'persistent' && pathRule.ops === 'all', JSON.stringify(wl))
  const groups3 = await call('ecclaw_guard_rules', {})
  record('permanent 组含 path 维度', (groups3?.persistent ?? []).some((r) => r.path === '/foo'), JSON.stringify(groups3?.persistent))

  const p2 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'once')
  record('同路径再点：直接放行（不弹卡）', p2.ticket?.status === 'executed' && p2.cardsDelta === 0 && p2.countDelta === 1, `ticket=${p2.ticket?.status} cardsΔ=${p2.cardsDelta} Δ=${p2.countDelta}`)

  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/foo/bar' })
  await sleep(900)
  const p3 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'once')
  record('子路径 /foo/bar：直接放行（路径前缀匹配）', p3.ticket?.status === 'executed' && p3.cardsDelta === 0 && p3.countDelta === 1, `ticket=${p3.ticket?.status} cardsΔ=${p3.cardsDelta} Δ=${p3.countDelta}`)

  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/baz' })
  await sleep(900)
  const p4 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'once')
  record('别的路径 /baz：仍弹卡逐次确认', p4.ticket?.status === 'pending' && p4.cardAnswer === 'CLICKED:once' && p4.final?.status === 'executed' && p4.countDelta === 1, `ticket=${p4.ticket?.status} answer=${p4.cardAnswer} Δ=${p4.countDelta}`)
  const groups4 = await call('ecclaw_guard_rules', {})
  record('路径规则不因换路径而消失', (groups4?.persistent ?? []).some((r) => r.path === '/foo'), JSON.stringify(groups4?.persistent))

  /* ============ F. 界面 ============ */
  // 宿主事件页现在从活动栏进入（phase76 起 VS Code 式外壳）
  await app.evaluate("(() => { const b=document.querySelector('[data-testid=\"act-host\"]'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1200)
  const hasExportPanel = await app.evaluate("(() => { const h=[...document.querySelectorAll('h3')].some(h=>h.textContent.includes('导出')); return h })()")
  record('界面存在「导出」面板', hasExportPanel === true, `hasPanel=${hasExportPanel}`)
  const hasFormatSel = await app.evaluate("(() => { const s=document.getElementById('host-event-export-format'); return s ? [...s.options].map(o=>o.value).join(',') : 'NO_SELECT' })()")
  record('导出格式下拉含 jsonl / csv', hasFormatSel === 'jsonl,csv', String(hasFormatSel))
  const expClicked = await app.evaluate("(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='导出'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1800)
  // 多面板同页 → 只取「导出」面板自己的 tag/hint
  const expUi = await app.evaluate("(() => { const h=[...document.querySelectorAll('h3')].find(h=>h.textContent.includes('把观察记录拿走')); if(!h) return 'NO_PANEL'; const box=h.closest('.editor'); const t=[...box.querySelectorAll('.tag,.hint')].map(e=>e.textContent.trim()); return t.join(' | ').slice(0,600) })()")
  record('界面点「导出」后显示条数与文件路径', expClicked === 'clicked' && /条/.test(String(expUi)) && /\.jsonl|\.csv/.test(String(expUi)), `click=${expClicked} · ${String(expUi).slice(0, 240)}`)
  const hasShowBtn = await app.evaluate("(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='在文件夹中显示'); return !!b })()")
  record('导出结果带「在文件夹中显示」按钮', hasShowBtn === true, `has=${hasShowBtn}`)

  // 信任规则分组界面（平台包页）：先造一条 session 规则，批准后界面应自动出现「本次会话信任」行
  // 平台包页现在从活动栏进入（同 phase3m 的 [data-testid="act-packages"]）
  await app.evaluate("(() => { const b=document.querySelector('[data-testid=\"act-packages\"]'); if(b){b.click();return 'clicked'} return 'NO_BUTTON' })()")
  await sleep(1200)
  await call('ecclaw_open_page', { url: 'http://127.0.0.1:8897/sess-test' })
  await sleep(900)
  const u1 = await writeOp('ecclaw_click', { selector: '#btn-increment' }, 'session')
  record('界面场景：session 授权弹卡并执行', u1.ticket?.status === 'pending' && u1.cardAnswer === 'CLICKED:session' && u1.final?.status === 'executed' && u1.countDelta === 1, `answer=${u1.cardAnswer} final=${u1.final?.status} Δ=${u1.countDelta}`)
  await sleep(1500)
  const guardUi = await app.evaluate("(() => { const rows=[...document.querySelectorAll('.row')].map(r=>r.textContent.trim()); return rows.filter(t=>t.includes('信任')||t.includes('清空')).join(' | ').slice(0,600) })()")
  record('界面「永久信任」行显示 path 维度', String(guardUi).includes('永久信任') && String(guardUi).includes('/foo'), String(guardUi).slice(0, 240))
  record('界面「本次会话信任」行自动出现（批准后即时刷新）', String(guardUi).includes('本次会话信任'), String(guardUi).slice(0, 240))
  const hasClearBtn = await app.evaluate("(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='清空本次会话'); return !!b })()")
  record('界面存在「清空本次会话」按钮', hasClearBtn === true, `has=${hasClearBtn}`)
  if (hasClearBtn === true) {
    await app.evaluate("(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='清空本次会话'); b.click(); return 'clicked' })()")
    await sleep(1500)
    const afterUi = await app.evaluate("(() => { const rows=[...document.querySelectorAll('.row')].map(r=>r.textContent.trim()); return rows.filter(t=>t.includes('本次会话信任')).join(' | ').slice(0,300) })()")
    record('点「清空本次会话」后该行消失', !String(afterUi).includes('本次会话信任'), `after=${afterUi}`)
    const g5 = await call('ecclaw_guard_rules', {})
    record('清空后 permanent 组仍在（只清 session）', (g5?.persistent?.length ?? 0) >= 1 && (g5?.session?.length ?? -1) === 0, JSON.stringify(g5).slice(0, 240))
  }

  /* ============ 收尾 ============ */
  restoreSettings()
  const ok = results.every((r) => r.ok)
  console.log('=== 汇总 ===')
  console.log(JSON.stringify(results, null, 2))
  console.log(`断言整体通过 = ${ok}（${results.filter((r) => r.ok).length}/${results.length}）`)
  console.log(`观察到的确认卡片 ${cards.length} 张`)
  polling = false
  clearInterval(timer)
  child.kill()
  process.exit(ok ? 0 : 1)
})().catch((e) => {
  console.error(e)
  try { restoreSettings() } catch {}
  polling = false
  clearInterval(timer)
  child.kill()
  process.exit(1)
})

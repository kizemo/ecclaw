// phase3p 端到端验证：店铺登录态 profile（多店铺登录隔离）
// 用法: node phase3p-e2e.cjs <hostServerPath> <bridgeFile>
const { spawn, spawnSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const STATE_DIR = path.join(USERDATA, 'openclaw', '.openclaw')
const PARTITIONS = path.join(USERDATA, 'Partitions')
const VERIFY = require('../lib/suite-paths.cjs').TMP
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const DEMO_URL = 'http://127.0.0.1:8898/demo'
const PROBE = 'shopProbe'
const LEGACY = 'legacyProbe'
const PROFILE_FILE = path.join(STATE_DIR, 'host-profiles.json')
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
  // 通用 CDP 命令（带超时：目标被关掉时 onmessage 永远不来）
  const raw = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id
    const to = setTimeout(() => {
      if (pending.has(mid)) { pending.delete(mid); resolve({ __timeout: true }) }
    }, 8000)
    pending.set(mid, (m) => { clearTimeout(to); resolve(m) })
    try {
      ws.send(JSON.stringify({ id: mid, method, params }))
    } catch {
      clearTimeout(to)
      resolve({ __timeout: true })
    }
  })
  const evaluate = (expression) => raw('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }).then((r) => {
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    return r.result?.result?.value
  })
  return { evaluate, send: raw }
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

/* 正常关闭 + 重启 Electron（保住 persist 分区 cookie）；返回新的桥接端点 */
async function restartElectron(oldPort, app) {
  // 第一百三十阶段：重启改走仓内沙箱启动器（独立虚拟桌面 → 不抢前台；铁律 15/18）
  const REPO_ROOT = path.join(__dirname, '..', '..')
  const cdpPort = process.env.ECCLAW_CDP_PORT || '9223'
  // 第一百三十阶段补：**先优雅退出（Browser.close）再兜底强杀**。
  // 旧实现直接 `Stop-Process -Force` → Chromium 来不及把 persist partition 的 cookie 落盘
  // → 「重启后 A 店的登录态仍在（persist partition 生效）」假红（run169 / run170 都复现 44/1）。
  try { await app.send('Browser.close', {}) } catch { /* 已退出 */ }
  for (let i = 0; i < 20; i++) {
    let alive = true
    try { await fetch(`http://127.0.0.1:${cdpPort}/json/version`) } catch { alive = false }
    if (!alive) break
    await sleep(500)
  }
  spawnSync('powershell', ['-ExecutionPolicy', 'Bypass', '-File', path.join(REPO_ROOT, 'tools', 'stop-sandbox-electron.ps1'), String(cdpPort)],
    { stdio: 'ignore', timeout: 120000 })
  // 第一百九十一阶段：**第 4 参 = 隔离 --user-data-dir**。不设 ECCLAW_USERDATA_DIR 时
  // 传空串 ⇒ 启动器不加该 flag ⇒ 行为与从前逐字相同（真实 profile 实例仍用默认目录）。
  // 设了 ⇒ 重启后的实例与套件的 USERDATA 根指向同一目录 ⇒ 不与交互端实例争用
  // 默认 partition 的 Chromium cookie 库（C47 那条 :287 假红的根因）。
  spawnSync('powershell', ['-ExecutionPolicy', 'Bypass', '-File', path.join(REPO_ROOT, 'tools', 'start-sandbox-electron.ps1'),
    String(cdpPort), 'ecclaw-t' + String(cdpPort), process.env.ECCLAW_DOWNLOADS_DIR || '',
    process.env.ECCLAW_USERDATA_DIR || ''],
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

/** 读宿主页面的 cookie 回显（证明登录态在哪个 partition 里） */
async function cookieEcho(url) {
  const dom = await bridge('read-dom', { url })
  return String(dom?.bodyText ?? '')
}

;(async () => {
  const target = await findAppTarget()
  let app = cdpClient(await connect(target.webSocketDebuggerUrl))

  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-phase3p-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  const names = tools.map((t) => t.name)

  /* ============ A. 工具面 ============ */
  record('MCP 工具数 = 27', tools.length === 27, `工具数=${tools.length}`)
  record('ecclaw_profile_list 已注册', names.includes('ecclaw_profile_list'), '')
  record('ecclaw_profile_use 已注册', names.includes('ecclaw_profile_use'), '')
  const profileTools = names.filter((n) => n.includes('profile'))
  record('agent 侧只有 profile_list / profile_use（无新建、无删除）',
    profileTools.length === 2 && profileTools.includes('ecclaw_profile_list') && profileTools.includes('ecclaw_profile_use'),
    profileTools.join(','))
  const listTool = tools.find((t) => t.name === 'ecclaw_profile_list')
  record('ecclaw_profile_list 无参数（只读清单）', Object.keys(listTool?.inputSchema?.properties ?? {}).length === 0,
    Object.keys(listTool?.inputSchema?.properties ?? {}).join(','))
  const useTool = tools.find((t) => t.name === 'ecclaw_profile_use')
  record('ecclaw_profile_use 只有 id 一个参数',
    Object.keys(useTool?.inputSchema?.properties ?? {}).join(',') === 'id',
    Object.keys(useTool?.inputSchema?.properties ?? {}).join(','))

  /* ============ B. 默认 profile 不变（登录态没被改名） ============ */
  const p0 = await call('ecclaw_profile_list', {})
  const profiles0 = Array.isArray(p0?.profiles) ? p0.profiles : []
  record('清单返回 {profiles, activeId}', Array.isArray(p0?.profiles) && typeof p0?.activeId === 'string',
    `profiles=${profiles0.length} activeId=${p0?.activeId}`)
  const def = profiles0.find((p) => p.id === 'default')
  record('存在内置默认 profile', !!def && def.builtin === true, JSON.stringify(def ?? {}).slice(0, 140))
  record('默认 profile 的 partition 仍是 persist:ecclaw-host（已有登录态不受影响）',
    def?.partition === 'persist:ecclaw-host', String(def?.partition))

  /* 清掉上一轮遗留的测试 profile（只删配置记录，不删磁盘数据） */
  const leftovers = profiles0.filter((p) => !p.builtin && /^测试店铺|^界面店铺/.test(p.name))
  for (const p of leftovers) {
    await app.evaluate(`(async () => { try { await window.ecclaw.host.removeProfile(${JSON.stringify(p.id)}) } catch (e) {} })()`)
  }
  if (leftovers.length) record('上一轮遗留的测试 profile 已清掉', true, leftovers.map((p) => p.name).join(','))

  /* 默认店铺先「登录」一次（自造持久 cookie）—— 后面的跨重启断言靠它，不依赖历史遗留 cookie */
  await cookieEcho(`${DEMO_URL}?setcookie=${LEGACY}=L1`)
  const legacyNow = await cookieEcho(DEMO_URL)
  record('默认店铺里能读到自己的登录态', legacyNow.includes(`${LEGACY}=L1`), legacyNow.slice(0, 100))

  /* ============ C. 新建 profile ============ */
  // 基线要取「清理遗留之后」的清单，否则计数会差一个
  const base = await call('ecclaw_profile_list', {})
  const baseCount = Array.isArray(base?.profiles) ? base.profiles.length : 0
  const created = JSON.parse(await app.evaluate(`(async () => {
    const st = await window.ecclaw.host.createProfile('测试店铺A');
    return JSON.stringify(st);
  })()`))
  const profiles1 = Array.isArray(created?.profiles) ? created.profiles : []
  const shopA = profiles1.find((p) => p.name === '测试店铺A')
  record('新建后清单里多出一个店铺', !!shopA && profiles1.length === baseCount + 1,
    `数量=${profiles1.length}`)
  record('新店铺的 partition 是 persist:ecclaw-profile-*',
    /^persist:ecclaw-profile-[a-z0-9-]+$/.test(String(shopA?.partition ?? '')), String(shopA?.partition))
  record('新店铺不是内置（可移除）', shopA?.builtin === false, String(shopA?.builtin))
  record('profile 状态文件已落盘', fs.existsSync(PROFILE_FILE), PROFILE_FILE)
  const fileJson = fs.existsSync(PROFILE_FILE) ? fs.readFileSync(PROFILE_FILE, 'utf8') : ''
  record('状态文件里有新店铺的记录', fileJson.includes(String(shopA?.id ?? 'x')), fileJson.slice(0, 120))

  /* ============ D. 登录态隔离（核心） ============ */
  await call('ecclaw_profile_use', { id: shopA.id })
  const stA = await call('ecclaw_profile_list', {})
  record('切换后 activeId = 测试店铺A', stA?.activeId === shopA.id, String(stA?.activeId))

  await cookieEcho(`${DEMO_URL}?setcookie=${PROBE}=A`)   // 在 A 店「登录」
  const echoA = await cookieEcho(DEMO_URL)
  record('测试店铺A 里能读到自己的登录态', echoA.includes(`${PROBE}=A`), echoA.slice(0, 120))

  await call('ecclaw_profile_use', { id: 'default' })
  const echoD = await cookieEcho(DEMO_URL)
  record('默认店铺读不到 A 店的登录态（partition 隔离生效）', !echoD.includes(`${PROBE}=A`), echoD.slice(0, 120))

  await call('ecclaw_profile_use', { id: shopA.id })
  const echoA2 = await cookieEcho(DEMO_URL)
  record('切回 A 店登录态还在（partition 内持久）', echoA2.includes(`${PROBE}=A`), echoA2.slice(0, 120))

  const partDir = path.join(PARTITIONS, String(shopA.partition).replace('persist:', ''))
  record('A 店的 partition 目录已在磁盘上建出来', fs.existsSync(partDir), partDir)
  const defaultDir = path.join(PARTITIONS, 'ecclaw-host')
  record('默认 partition 目录仍在（老登录态没被挪走）', fs.existsSync(defaultDir), defaultDir)

  /* ============ E. 负例 ============ */
  let useErr = null
  try { await call('ecclaw_profile_use', { id: 'p-not-exist-xxx' }) } catch (e) { useErr = e }
  record('切换到不存在的 profile 会报错', !!useErr, String(useErr).slice(0, 120))
  const rmDefault = await app.evaluate(`(async () => {
    try { await window.ecclaw.host.removeProfile('default'); return 'REMOVED' }
    catch (e) { return 'REFUSED:' + String((e && e.message) || e) }
  })()`)
  record('内置默认店铺不可移除', String(rmDefault).startsWith('REFUSED'), String(rmDefault).slice(0, 140))
  const stillDefault = await call('ecclaw_profile_list', {})
  record('负例之后默认店铺还在', stillDefault?.profiles?.some((p) => p.id === 'default' && p.builtin === true),
    `数量=${stillDefault?.profiles?.length}`)

  /* ============ F. 重启后仍然持久 ============ */
  await call('ecclaw_profile_use', { id: 'default' })
  const oldPort = JSON.parse(fs.readFileSync(bridgeFile, 'utf8')).port
  await restartElectron(oldPort, app)
  const t2 = await findAppTarget()
  app = cdpClient(await connect(t2.webSocketDebuggerUrl))
  record('重启后 Electron 重新就绪（CDP 可连）', !!t2?.webSocketDebuggerUrl, String(t2?.id ?? ''))

  const st2 = await call('ecclaw_profile_list', {})
  record('重启后 profile 清单还在', st2?.profiles?.some((p) => p.id === shopA.id),
    `数量=${st2?.profiles?.length}`)
  record('重启后激活项仍是默认', st2?.activeId === 'default', String(st2?.activeId))
  const echoD2 = await cookieEcho(DEMO_URL)
  record('重启后默认店铺仍读不到 A 店的登录态', !echoD2.includes(`${PROBE}=A`), echoD2.slice(0, 120))
  record('重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）',
    echoD2.includes(`${LEGACY}=L1`), echoD2.slice(0, 160))
  await call('ecclaw_profile_use', { id: shopA.id })
  const echoA3 = await cookieEcho(DEMO_URL)
  record('重启后 A 店的登录态仍在（persist partition 生效）', echoA3.includes(`${PROBE}=A`), echoA3.slice(0, 120))

  /* ============ G. 界面：店铺下拉 + 新建 + 两段式移除 ============ */
  const navRaw = await app.evaluate(`(() => {
    const b=document.querySelector('[data-testid="act-packages"]');
    if(!b) return 'NO_BTN'; b.click(); return 'clicked';
  })()`)
  await sleep(1500)
  record('切到「平台包」视图', navRaw === 'clicked', String(navRaw))

  const selRaw = await app.evaluate(`(() => {
    const s=document.querySelector('[data-testid="host-profile-select"]');
    if(!s) return JSON.stringify({ found:false });
    return JSON.stringify({
      found:true,
      value: s.value,
      options: [...s.options].map(o=>({ v:o.value, t:o.textContent.trim() }))
    });
  })()`)
  const sel = JSON.parse(selRaw)
  record('界面有店铺下拉框', sel.found === true, selRaw.slice(0, 140))
  record('下拉选项数 = profile 数', (sel.options?.length ?? 0) === (st2?.profiles?.length ?? 0),
    `选项=${sel.options?.length} profile=${st2?.profiles?.length}`)
  record('下拉里有「测试店铺A」', (sel.options ?? []).some((o) => o.t.includes('测试店铺A')),
    (sel.options ?? []).map((o) => o.t).join(' | '))

  // 界面新建：填名字 → 点「新建店铺」
  const beforeUi = (await call('ecclaw_profile_list', {}))?.profiles?.length ?? 0
  await app.evaluate(`(() => {
    const el=document.querySelector('[data-testid="host-profile-name"]');
    const setter=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
    setter.call(el,'界面店铺B');
    el.dispatchEvent(new Event('input',{bubbles:true}));
    return el.value;
  })()`)
  await sleep(400)
  await app.evaluate(`(() => { const b=document.querySelector('[data-testid="host-profile-create"]'); if(b) b.click(); return 'clicked' })()`)
  await sleep(1200)
  const afterUi = await call('ecclaw_profile_list', {})
  const shopB = afterUi?.profiles?.find((p) => p.name === '界面店铺B')
  record('界面「新建店铺」可用（多出一个 profile）', !!shopB && afterUi.profiles.length === beforeUi + 1,
    `${beforeUi} → ${afterUi?.profiles?.length}`)

  // 先在界面上把当前店铺切到「界面店铺B」，让它自己的 partition 真正在磁盘上落目录 ——
  // 否则「移除没删磁盘数据」这条红线无从验证（目录压根没建过）。
  const shopBPartition = String(shopB?.partition ?? '').replace('persist:', '')
  const shopBDir = path.join(PARTITIONS, shopBPartition)
  const switchRaw = await app.evaluate(`(() => {
    const s = document.querySelector('[data-testid="host-profile-select"]');
    if (!s) return 'NO_SELECT';
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(s, ${JSON.stringify(shopB.id)});
    s.dispatchEvent(new Event('change', { bubbles: true }));
    return 'switched';
  })()`)
  await sleep(1500)
  const afterSwitch = await call('ecclaw_profile_list', {})
  const diskActive = fs.existsSync(PROFILE_FILE)
    ? JSON.parse(fs.readFileSync(PROFILE_FILE, 'utf8')).activeId
    : '(无文件)'
  record('界面下拉能切换店铺（激活项 = 界面店铺B）', afterSwitch?.activeId === shopB.id,
    `切换=${switchRaw} mcp=${afterSwitch?.activeId} 磁盘=${diskActive} 目标=${shopB.id}`)
  const hintRaw = await app.evaluate(`(() => {
    const spans = [...document.querySelectorAll('span')].map((s) => s.textContent.trim());
    return spans.some((t) => t.includes('切换店铺会关闭当前页面')) ? 'HAS_HINT' : 'NO_HINT';
  })()`)
  record('界面提示「切换店铺会关闭当前页面」', hintRaw === 'HAS_HINT', hintRaw)
  const msgRaw = await app.evaluate(`(() => {
    const spans = [...document.querySelectorAll('span')].map((s) => s.textContent.trim());
    return spans.filter((t) => t.includes('已切换店铺')).join(' | ') || 'NO_MSG';
  })()`)
  record('切换店铺后界面给出结果提示', String(msgRaw).includes('已切换店铺'), String(msgRaw))
  await cookieEcho(DEMO_URL)   // 在该 partition 里真的开一次页 → 目录落盘
  record('界面店铺B 的 partition 目录已落盘', fs.existsSync(shopBDir), shopBDir)

  // 两段式移除
  const rmBtn = `[data-testid="host-profile-remove-${shopB.id}"]`
  const firstClick = await app.evaluate(`(() => { const b=document.querySelector('${rmBtn}'); if(!b) return 'NO_BTN'; b.click(); return 'clicked' })()`)
  await sleep(900)
  const label = await app.evaluate(`(() => { const b=document.querySelector('${rmBtn}'); return b ? b.textContent.trim() : 'GONE' })()`)
  record('第一次点「移除」只变成「确认移除「…」？」', String(label).startsWith('确认移除'), `点击=${firstClick} 文案=${label}`)
  const stillThere = await call('ecclaw_profile_list', {})
  record('第一次点击后 profile 还在（没有真删）', stillThere?.profiles?.some((p) => p.id === shopB.id), '')
  await app.evaluate(`(() => { const b=document.querySelector('${rmBtn}'); if(b) b.click(); return 'clicked' })()`)
  await sleep(1200)
  const afterRm = await call('ecclaw_profile_list', {})
  record('第二次点击后 profile 记录真被移除', !afterRm?.profiles?.some((p) => p.id === shopB.id),
    `数量=${afterRm?.profiles?.length}`)
  const shopBPartition2 = String(shopB?.partition ?? '').replace('persist:', '')
  const shopBDir2 = path.join(PARTITIONS, shopBPartition2)
  record('移除 profile **没有**删掉磁盘上的登录数据（红线）', fs.existsSync(shopBDir2), shopBDir2)

  /* 收尾：切回默认店铺 */
  await call('ecclaw_profile_use', { id: 'default' })
  const finalState = await call('ecclaw_profile_list', {})
  record('收尾：当前激活 = 默认店铺', finalState?.activeId === 'default', String(finalState?.activeId))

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

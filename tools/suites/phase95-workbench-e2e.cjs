// 第九十五阶段 CDP 端到端（真机 GUI）：工作台 / 内置浏览器（达笔「桌面」同款）
// 口径：
//   ① 活动栏第一项「桌面」进入工作台；标签条 + 工具条 + 地址栏 + 书签条 + 磁贴首页齐备
//   ② 磁贴 = 10 外部 + 4 内部（画布/AI 助手/文件系统/技能市场）
//   ③ 外部磁贴 → 新标签页；标签条可切换/关闭；「+」新开
//   ④ 地址栏回车导航；后退/前进 disabled 随 canGoBack/canGoForward
//   ⑤ 书签：默认 3 条；⋮「收藏当前页」写 settings（顶层扁平键 browserBookmarks）并即时上屏
//   ⑥ viewport 占位盒 rect 与主进程 host:status bounds 对拍；切走桌面视图 → bounds 为 null
// 坑（承自 phase93-r2 / phase94）：
//   - 输入事件必须打到**可见**窗口（最小化 → Chromium 不处理输入 → CDP 不回 ack）；
//   - CDP send 一律加超时；Runtime.evaluate 用 awaitPromise + returnByValue。
//   - 导航类断言不要用 IPC 返回值（goBack 是异步的），要轮询 api.host.tabs()。
const http = require('node:http')
const { execFileSync } = require('node:child_process')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`) }
  else { fail++; console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`) }
}

async function findTarget(substr) {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes(substr))
      if (t) return t
    } catch {}
    await sleep(400)
  }
  throw new Error(`CDP 目标未就绪：${substr}`)
}
function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.onopen = () => resolve(ws)
    ws.onerror = () => reject(new Error('ws error'))
  })
}
function client(ws) {
  let seq = 0
  const pending = new Map()
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
  }
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = ++seq
      const to = setTimeout(() => { if (pending.has(id)) { pending.delete(id); resolve({ __timeout: true, method }) } }, 15000)
      pending.set(id, (m) => { clearTimeout(to); resolve(m) })
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression, timeoutMs = 20000) => {
    const p = send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    const r = timeoutMs ? await Promise.race([p, sleep(timeoutMs).then(() => ({ __timeout: true }))]) : await p
    if (r && r.__timeout) return { __timeout: true }
    if (r?.result?.exceptionDetails) throw new Error('eval 异常: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    return r?.result?.result?.value
  }
  return { send, evaluate }
}
function restoreWindow() {
  if (process.env.ECCLAW_SANDBOX) return
  if (!process.env.ECCLAW_SANDBOX) try {
    execFileSync('powershell', ['-NoProfile', '-Command',
      "$sig='[DllImport(\"user32.dll\")] public static extern bool ShowWindow(IntPtr h,int n); [DllImport(\"user32.dll\")] public static extern bool SetForegroundWindow(IntPtr h);'; Add-Type -MemberDefinition $sig -Name W -Namespace N; $p = Get-Process electron -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1; if ($p) { [N.W]::ShowWindow($p.MainWindowHandle, 9) | Out-Null; [N.W]::SetForegroundWindow($p.MainWindowHandle) | Out-Null }"],
      { timeout: 15000, windowsHide: true })
  } catch { /* 兜底靠可见性复查 */ }
}

;(async () => {
  /* ---------- 本地小站：确定性导航（不依赖外网） ---------- */
  const server = http.createServer((req, res) => {
    const name = req.url === '/b' ? 'B' : 'A'
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(`<!doctype html><html><head><title>Page ${name}</title></head><body><h1>${name}</h1></body></html>`)
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const PORT = server.address().port
  const URL_A = `http://127.0.0.1:${PORT}/a`
  const URL_B = `http://127.0.0.1:${PORT}/b`

  const t = await findTarget('out/renderer/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { send, evaluate } = client(ws)
  restoreWindow()
  await sleep(600)

  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  const q = (sel) => evaluate(`(() => { const e = document.querySelector('${sel}'); return e ? e.textContent : null })()`)
  const qa = (sel) => evaluate(`Array.from(document.querySelectorAll('${sel}')).map(e => e.textContent)`)
  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const hostStatus = () => evaluate(`(async () => (await window.ecclaw.host.status()))()`)
  const settingsGet = () => evaluate(`(async () => (await window.ecclaw.settings.get()))()`)
  /** 轮询直到 cond(expression) 为真 */
  async function waitFor(expression, timeoutMs = 8000, step = 250) {
    const end = Date.now() + timeoutMs
    let last = null
    while (Date.now() < end) {
      last = await evaluate(expression)
      if (last) return last
      await sleep(step)
    }
    return last
  }

  /* ---------- ① 入口 ---------- */
  check('活动栏第一项是「桌面」', (await evaluate(`(() => {
    const acts = Array.from(document.querySelectorAll('.activity .act'))
    if (!acts.length) return false
    const first = acts[0]
    return first.getAttribute('data-testid') === 'act-desktop' && first.title === '桌面'
  })()`)) === true)
  check('点「桌面」进工作台', (await click('act-desktop')) === true)
  await sleep(1200)

  // 复位：关掉所有残留标签页 + 回首页 → 让「点磁贴 → 新标签页」这类断言可重复跑
  for (const t of await tabs()) {
    await evaluate(`(async () => { await window.ecclaw.host.closeTab(${t.tabId}); return true })()`)
  }
  await sleep(600)
  await click('wb-tab-home')
  await sleep(600)

  check('工作台根节点渲染', (await evaluate(`!!document.querySelector('[data-testid="wb"]')`)) === true)
  check('面包屑 = 工作台', (await q('[data-testid="crumb"]')) === '工作台')
  for (const id of ['wb-tabs', 'wb-toolbar', 'wb-bookmarks', 'wb-page']) {
    check(`区块存在：${id}`, (await evaluate(`!!document.querySelector('[data-testid="${id}"]')`)) === true)
  }
  check('默认停在首页（磁贴页）', (await evaluate(`!!document.querySelector('[data-testid="wb-home"]')`)) === true)
  check('首页伪标签高亮', (await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-home"]'); return !!e && e.className.includes('active') })()`)) === true)
  check('首页时不占用主进程 viewport', (await evaluate(`!document.querySelector('[data-testid="wb-viewport"]')`)) === true)

  /* ---------- ② 问候语 + 时钟 ---------- */
  // 第一百零二阶段：问候名 = 登录态 active 账号名，否则「卖家朋友」（达笔 newtab 同款；同 phase95-e2e 口径）
  const expectHello = await evaluate(`(async () => {
    const h = new Date().getHours()
    const g = h < 6 ? '凌晨好' : h < 11 ? '上午好' : h < 13 ? '中午好' : h < 18 ? '下午好' : '晚上好'
    const list = await window.ecclaw.host.accounts().catch(() => [])
    const act = list.find((a) => a.active)
    const name = act && act.loginState === 'logged-in' && act.name.trim() ? act.name.trim() : '卖家朋友'
    return g + '，' + name
  })()`)
  let hello = await q('[data-testid="wb-hello"]')
  for (let i = 0; i < 20 && hello !== expectHello; i++) { await sleep(150); hello = await q('[data-testid="wb-hello"]') }
  check('问候语按时段', hello === expectHello, `got=${hello} expect=${expectHello}`)
  const clockTime = await q('[data-testid="wb-clock-time"]')
  const clockDate = await q('[data-testid="wb-clock-date"]')
  check('时钟格式 HH:MM', /^\d{2}:\d{2}$/.test(String(clockTime)), `got=${clockTime}`)
  check('时钟格式 M月D日 星期X', /^\d{1,2}月\d{1,2}日 星期[日一二三四五六]$/.test(String(clockDate)), `got=${clockDate}`)
  // 时钟按达笔口径 30s 刷新 → 允许落后 1 分钟
  const clockOk = await evaluate(`(() => {
    const d = new Date()
    const p = n => String(n).padStart(2, '0')
    const now = p(d.getHours()) + ':' + p(d.getMinutes())
    const prev = new Date(d.getTime() - 60000)
    const before = p(prev.getHours()) + ':' + p(prev.getMinutes())
    const el = document.querySelector('[data-testid="wb-clock-time"]')
    const v = el ? el.textContent.trim() : ''
    return v === now || v === before
  })()`)
  check('时钟与系统时间一致（30s 刷新容差 ±1 分钟）', clockOk === true, `got=${clockTime}`)

  /* ---------- ③ 磁贴 ---------- */
  const ext = await qa('.wb-tile[data-kind="external"]')
  const int = await qa('.wb-tile[data-kind="internal"]')
  check('外部磁贴 10 个', ext.length === 10, `n=${ext.length}`)
  check('内部磁贴 4 个', int.length === 4, `n=${int.length} ${JSON.stringify(int)}`)
  for (const id of ['wb-tile-canvas', 'wb-tile-assistant', 'wb-tile-files', 'wb-tile-skills']) {
    check(`内部磁贴存在：${id}`, (await evaluate(`!!document.querySelector('[data-testid="${id}"]')`)) === true)
  }
  check('外部磁贴含淘宝 / 千牛 / 生意参谋',
    ['淘宝网', '千牛工作台', '生意参谋'].every((n) => ext.some((x) => x.includes(n))),
    JSON.stringify(ext.map((x) => x.split('\n')[0])))

  /* ---------- ④ 内部磁贴 → 切到 ecclaw 自己的视图 ---------- */
  await click('wb-tile-files')
  await sleep(1200)
  check('内部磁贴切到文件库视图', (await q('[data-testid="crumb"]')) === '文件库', `crumb=${await q('[data-testid="crumb"]')}`)
  await click('act-desktop')
  await sleep(1200)
  check('从内部磁贴能回到工作台', (await q('[data-testid="crumb"]')) === '工作台')

  /* ---------- ⑤ 外部磁贴 → 新标签页 ---------- */
  const before = (await tabs()).length
  await click('wb-tile-taobao')
  await sleep(1500)
  let list = await tabs()
  check('点外部磁贴开新标签页', list.length === before + 1, `before=${before} after=${list.length}`)
  check('新标签页是活动页', list.length > 0 && list[0].active === true, JSON.stringify(list.map((x) => ({ id: x.tabId, a: x.active }))))

  /* ---------- ⑥ 标签条：切换 / 新开 / 关闭 ---------- */
  await click('wb-tab-add')
  await sleep(1200)
  list = await tabs()
  check('「+」新开标签页', list.length === before + 2, `n=${list.length}`)
  check('新标签页无历史 → 后退 disabled', (await evaluate(`document.querySelector('[data-testid="wb-back"]').disabled`)) === true)
  const newTabId = list.find((x) => x.active) ? list.find((x) => x.active).tabId : null
  const otherTabId = list.find((x) => x.tabId !== newTabId).tabId
  check('标签条渲染真实标签', (await evaluate(`!!document.querySelector('[data-testid="wb-tab-${otherTabId}"]')`)) === true)
  await click(`wb-tab-${otherTabId}`)
  await sleep(800)
  list = await tabs()
  check('点标签条切换活动页', list.find((x) => x.active).tabId === otherTabId, `active=${list.find((x) => x.active).tabId} want=${otherTabId}`)
  await click(`wb-tab-close-${newTabId}`)
  await sleep(1000)
  list = await tabs()
  check('× 关闭标签页', !list.some((x) => x.tabId === newTabId), `ids=${list.map((x) => x.tabId)}`)

  /* ---------- ⑦ 地址栏导航 + 后退/前进 ---------- */
  const typeUrl = (v) => evaluate(`(() => {
    const i = document.querySelector('[data-testid="wb-url"]')
    if (!i) return false
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(i, ${JSON.stringify(v)})
    i.dispatchEvent(new Event('input', { bubbles: true }))
    i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    i.blur()
    return true
  })()`)
  await typeUrl(`127.0.0.1:${PORT}/a`)
  await sleep(2000)
  list = await tabs()
  const act = list.find((x) => x.active)
  check('地址栏回车可导航', act && act.url === URL_A, `url=${act && act.url} want=${URL_A}`)
  check('导航后地址栏回填', (await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-url"]'); return i ? i.value : null })()`)) === URL_A, `got=${await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-url"]'); return i ? i.value : null })()`)}`)
  await typeUrl(`127.0.0.1:${PORT}/b`)
  await sleep(2000)
  const afterB = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const a = l.find(t=>t.active); return a && a.url === ${JSON.stringify(URL_B)} })()`)
  check('第二次导航成功', afterB === true)
  check('有历史时后退可点', (await evaluate(`document.querySelector('[data-testid="wb-back"]').disabled`)) === false)
  await click('wb-back')
  await sleep(1500)
  const backOk = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const a = l.find(t=>t.active); return a && a.url === ${JSON.stringify(URL_A)} })()`)
  check('后退回到上一页', backOk === true, `active=${(await tabs()).find((x) => x.active).url}`)
  check('后退后前进可点', (await evaluate(`document.querySelector('[data-testid="wb-forward"]').disabled`)) === false)
  await click('wb-forward')
  await sleep(1500)
  const fwdOk = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const a = l.find(t=>t.active); return a && a.url === ${JSON.stringify(URL_B)} })()`)
  check('前进回到下一页', fwdOk === true, `active=${(await tabs()).find((x) => x.active).url}`)

  /* ---------- ⑧ 书签 ---------- */
  const origBm = (await settingsGet()).browserBookmarks
  check('书签条默认 3 条', (await qa('[data-testid="wb-bm-item"]')).length === 3, `n=${(await qa('[data-testid="wb-bm-item"]')).length}`)
  await click('wb-more')
  await sleep(500)
  check('⋮ 菜单打开', (await evaluate(`!!document.querySelector('[data-testid="wb-menu"]')`)) === true)
  await click('wb-menu-bookmark')
  await sleep(1200)
  check('收藏后书签条 +1', (await qa('[data-testid="wb-bm-item"]')).length === 4, `n=${(await qa('[data-testid="wb-bm-item"]')).length}`)
  const bmSaved = (await settingsGet()).browserBookmarks
  check('收藏写进 settings（顶层扁平键 browserBookmarks）',
    Array.isArray(bmSaved) && bmSaved.length === 4 && bmSaved.some((b) => b.url === URL_B),
    JSON.stringify(bmSaved))
  check('菜单收藏后自动收起', (await evaluate(`!document.querySelector('[data-testid="wb-menu"]')`)) === true)
  // 还原用户设置（settings 是浅合并，键删不掉 → 原样写回原值；原本没有就写回默认 3 条）
  await evaluate(`(async () => {
    const restore = ${JSON.stringify(Array.isArray(origBm) ? origBm : [
      { title: '淘宝网', url: 'https://www.taobao.com' },
      { title: '生意参谋', url: 'https://sycm.taobao.com' },
      { title: '千牛工作台', url: 'https://myseller.taobao.com/home.htm' }
    ])}
    await window.ecclaw.settings.set({ browserBookmarks: restore })
    return true
  })()`)
  await sleep(800)
  const bmRestored = (await settingsGet()).browserBookmarks
  check('书签设置已还原到落盘值', Array.isArray(bmRestored) && bmRestored.length === 3, JSON.stringify(bmRestored))
  // 书签列表是挂载时从 settings 读的 → 重新挂载工作台验证「落盘有人读」
  await click('act-chat')
  await sleep(900)
  await click('act-desktop')
  await sleep(1200)
  check('重挂载后书签条读回落盘值（3 条）', (await qa('[data-testid="wb-bm-item"]')).length === 3, `n=${(await qa('[data-testid="wb-bm-item"]')).length}`)

  /* ---------- ⑨ viewport 对拍 ---------- */
  const vpRect = await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-viewport"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height } })()`)
  check('有活动页时渲染出 viewport 占位盒', vpRect !== null, JSON.stringify(vpRect))
  const st = await hostStatus()
  const b = st && st.bounds
  check('主进程 viewport bounds 与占位盒对拍',
    Boolean(b) && vpRect && Math.abs(b.x - vpRect.x) < 3 && Math.abs(b.y - vpRect.y) < 3 &&
    Math.abs(b.width - vpRect.width) < 3 && Math.abs(b.height - vpRect.height) < 3,
    `bounds=${JSON.stringify(b)} rect=${JSON.stringify(vpRect)}`)
  await click('wb-home-btn')
  await sleep(1000)
  check('回首页 → 主进程 viewport 置空', (await hostStatus()).bounds === null, JSON.stringify((await hostStatus()).bounds))

  /* ---------- ⑩ 切走工作台 → viewport 置空 ---------- */
  await click('act-chat')
  await sleep(1200)
  check('切走工作台 → 主进程 viewport 置空', (await hostStatus()).bounds === null, JSON.stringify((await hostStatus()).bounds))
  await click('act-desktop')
  await sleep(1200)
  check('切回工作台正常', (await evaluate(`!!document.querySelector('[data-testid="wb"]')`)) === true)

  console.log(`\nRESULT: ${pass} PASS / ${fail} FAIL`)
  server.close()
  ws.close()
  process.exit(fail > 0 ? 1 : 0)
})().catch((e) => { console.error('E2E ERROR:', e.message); process.exit(2) })

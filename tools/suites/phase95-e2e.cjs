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
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const os = require('node:os')
// 第一百四十四阶段：跨重启持久化验证用的隔离实例（独立 user-data-dir + 独立 CDP 端口）
const {
  TEMP_ROOT,
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  resetTempDir
} = require('../lib/launch-sandbox-instance.cjs')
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
  // /slow 的服务端侧计数器（C12：证明加载真被掐断，见路由处注释）
  let slowHits = 0
  let slowDelivered = 0
  const server = http.createServer((req, res) => {
    // /find：页内查找用例页（第一百一十二阶段）—— 4 处**可见**的 ecclawfindtarget
    if (req.url === '/find') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(`<!doctype html><html><head><title>Find Page</title></head><body><h1>查找用例页</h1><p>ecclawfindtarget 一</p><p>ecclawfindtarget 二</p><p>ecclawfindtarget 三</p><p>ecclawfindtarget 四</p></body></html>`)
      return
    }
    // /slow：慢响应页（C12：加载中切「停止」按钮的动态用例）—— 响应延迟 6s，
    // 客户端中途 abort 时清掉定时器（否则写已断开的 socket）。
    // 服务端侧计数器：slowHits = 请求确实到达过；slowDelivered = 响应确实送达过。
    // 二者组合（hits≥1 且 delivered=0）才能证明「加载真被掐断」，而不是只翻了 UI 状态。
    if (req.url === '/slow') {
      slowHits += 1
      res.on('error', () => {})
      const slowTimer = setTimeout(() => {
        try {
          if (!req.destroyed && !res.writableEnded) {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
            res.end('<!doctype html><html><head><title>Slow</title></head><body><h1>slow</h1></body></html>')
            slowDelivered += 1
          }
        } catch {}
      }, 6000)
      req.on('close', () => clearTimeout(slowTimer))
      return
    }
    // /dl：下载用例页（第一百二十二阶段）—— attachment 触发 will-download，~200KB 确定性内容
    const dlMatch = /^\/dl\?name=([\w.\-]+)$/.exec(req.url || '')
    if (dlMatch) {
      const payload = Buffer.alloc(200 * 1024, 0x41)
      res.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${dlMatch[1]}"`,
        'Content-Length': String(payload.length)
      })
      res.end(payload)
      return
    }
    // /dlpage：下载发起页（第一百二十二阶段）—— 页内自动点击 attachment 链接。
    // 为什么必须有这一页：顶层导航直下 attachment 时**页面不会提交**（导航被取消），
    // 发起时 wc.getURL() 还是上一页 → 「来自 <域名>」会显示上一页域名。
    // 由页面内 a.click() 发起时，当前页仍是本页 → 域名取本页 origin（127.0.0.1）。
    const dlPageMatch = /^\/dlpage\?name=([\w.\-]+)(?:&.*)?$/.exec(req.url || '')
    if (dlPageMatch) {
      const nm = dlPageMatch[1]
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(`<!doctype html><html><head><title>DL Page</title></head><body><h1>下载页</h1><a id="dl-link" href="/dl?name=${nm}">下载 ${nm}</a><script>setTimeout(function(){var a=document.getElementById('dl-link'); if(a) a.click();}, 120);</script></body></html>`)
      return
    }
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
  // 第一百零二阶段：问候名 = 登录态 active 账号名，否则「卖家朋友」（达笔 newtab 同款）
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
  const beforeIds = (await tabs()).map((x) => x.tabId)
  await click('wb-tile-taobao')
  await sleep(1500)
  let list = await tabs()
  check('点外部磁贴开新标签页', list.length === before + 1, `before=${before} after=${list.length}`)
  // 第一百一十阶段：标签顺序稳定 → 新标签**不再**被提到最前，活动页改由 active 字段标记
  const tileTabId = list.find((x) => !beforeIds.includes(x.tabId))?.tabId
  check('新标签页是活动页', tileTabId != null && list.find((x) => x.tabId === tileTabId)?.active === true,
    JSON.stringify(list.map((x) => ({ id: x.tabId, a: x.active }))))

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

  /* ---------- ⑧-b 书签删除 + 书签栏开关（第一百零七阶段） ---------- */
  const origBarVisible = (await settingsGet()).browserBookmarkBarVisible
  const restoreBm = Array.isArray(origBm) ? origBm : [
    { title: '淘宝网', url: 'https://www.taobao.com' },
    { title: '生意参谋', url: 'https://sycm.taobao.com' },
    { title: '千牛工作台', url: 'https://myseller.taobao.com/home.htm' }
  ]
  const bmCount = () => evaluate(`document.querySelectorAll('[data-testid="wb-bm-item"]').length`)
  check('书签栏默认可见', (await evaluate(`!!document.querySelector('[data-testid="wb-bookmarks"]')`)) === true)
  const firstBmUrl = await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-bm-item"]'); return b ? b.getAttribute('title') : null })()`)
  check('取到第一条书签 URL', typeof firstBmUrl === 'string' && firstBmUrl.length > 0, String(firstBmUrl))
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-bm-del"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(1200)
  check('删除一条书签后书签条剩 2 条', (await bmCount()) === 2, `n=${await bmCount()}`)
  const bmDelSaved = (await settingsGet()).browserBookmarks
  check('删除写进 settings（顶层扁平键 browserBookmarks）',
    Array.isArray(bmDelSaved) && bmDelSaved.length === 2 && !bmDelSaved.some((b) => b.url === firstBmUrl),
    JSON.stringify(bmDelSaved))
  // 还原书签（写回落盘 → 重挂载工作台验证「落盘有人读」）
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserBookmarks: ${JSON.stringify(restoreBm)} }); return true })()`)
  await sleep(800)
  await click('act-chat')
  await sleep(900)
  await click('act-desktop')
  await sleep(1200)
  check('还原后书签条回到 3 条', (await bmCount()) === 3, `n=${await bmCount()}`)
  // Ctrl+Shift+B 隐藏书签栏（达笔同族键）
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', ctrlKey: true, shiftKey: true, bubbles: true }))`)
  await sleep(1000)
  check('Ctrl+Shift+B 隐藏书签栏', (await evaluate(`!!document.querySelector('[data-testid="wb-bookmarks"]')`)) === false)
  check('隐藏状态写进 settings（顶层扁平键 browserBookmarkBarVisible）',
    (await settingsGet()).browserBookmarkBarVisible === false, JSON.stringify((await settingsGet()).browserBookmarkBarVisible))
  await click('wb-more')
  await sleep(500)
  check('工具条菜单出现「显示书签栏」入口',
    (await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-menu-bmbar"]'); return b ? b.textContent.includes('显示书签栏') : false })()`)) === true)
  await click('wb-menu-bmbar')
  await sleep(1000)
  check('点菜单入口恢复显示书签栏', (await evaluate(`!!document.querySelector('[data-testid="wb-bookmarks"]')`)) === true)
  // 还原书签栏可见性原值（原本没有该键 → 写回 true）
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserBookmarkBarVisible: ${JSON.stringify(typeof origBarVisible === 'boolean' ? origBarVisible : true)} }); return true })()`)
  await sleep(800)
  check('书签栏可见性已还原到落盘值',
    (await settingsGet()).browserBookmarkBarVisible === (typeof origBarVisible === 'boolean' ? origBarVisible : true),
    JSON.stringify((await settingsGet()).browserBookmarkBarVisible))

  /* ---------- ⑧-c 地址栏联想 omnibox（第一百零八阶段） ---------- */
  // 前提：⑦ 已 typed 导航过 URL_A/URL_B → 主进程 host-history 已记（72h 内必入池）。
  // React 受控输入：native setter + input 事件触发 onChange（同 ⑦ typeUrl 套路，已实证可用）。
  const URL_C = `http://127.0.0.1:${PORT}/c` // 无历史，只有书签 → 书签行不被 seen 去重
  const Q_PREFIX = `127.0.0.1:${PORT}`
  const typeQuery = (v) => evaluate(`(() => {
    const i = document.querySelector('[data-testid="wb-url"]')
    if (!i) return false
    i.focus()
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(i, ${JSON.stringify(v)})
    i.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  })()`)
  const keyToUrl = (key) => evaluate(`(() => {
    const i = document.querySelector('[data-testid="wb-url"]')
    if (!i) return false
    i.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(key)}, bubbles: true }))
    return true
  })()`)
  const omniRows = () => evaluate(`Array.from(document.querySelectorAll('.wb-omni-row')).map(r => ({ url: (r.querySelector('.wb-omni-url')||{}).textContent, kind: (r.querySelector('.wb-omni-kind')||{}).textContent, sel: r.className.includes('is-sel') }))`)
  const omniOpen = () => evaluate(`!!document.querySelector('[data-testid="wb-omni"]')`)

  check('导航过的页已进历史（⑦ 副作用）', (await evaluate(`(async () => { const h = await window.ecclaw.host.historySuggest(${JSON.stringify(Q_PREFIX)}, 8); return h.some(x => x.url === ${JSON.stringify(URL_A)} || x.url === ${JSON.stringify(URL_B)}) })()`)) === true)
  await typeQuery(Q_PREFIX)
  await waitFor(`!!document.querySelector('[data-testid="wb-omni"]')`)
  let rows = await omniRows()
  check('输入历史前缀 → 下拉出现且 ≥2 行', rows.length >= 2, `n=${rows.length}`)
  check('历史行带「历史」徽标且排前', rows.length >= 2 && rows[0].kind === '历史', `first=${JSON.stringify(rows[0])}`)
  await keyToUrl('ArrowDown')
  await sleep(400)
  rows = await omniRows()
  check('ArrowDown 选中首行', rows.length > 0 && rows[0].sel === true, JSON.stringify(rows.map((r) => r.sel)))
  const firstUrl = rows[0].url
  await keyToUrl('ArrowDown')
  await sleep(400)
  rows = await omniRows()
  check('再按 ArrowDown 移动选中', rows.some((r) => r.sel) && rows.findIndex((r) => r.sel) !== 0, JSON.stringify(rows.map((r) => r.sel)))
  const wantUrl = (await omniRows()).find((r) => r.sel).url
  await keyToUrl('Enter')
  const navOk = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const a = l.find(t=>t.active); return a && a.url === ${JSON.stringify(wantUrl)} })()`)
  check('Enter 导航到选中行（活动页 URL 变化）', navOk === true, `want=${wantUrl} got=${(await tabs()).find((x) => x.active).url}`)
  await typeQuery(Q_PREFIX)
  await waitFor(`!!document.querySelector('[data-testid="wb-omni"]')`)
  await keyToUrl('Escape')
  await sleep(400)
  check('Esc 关闭联想下拉', (await omniOpen()) === false)
  const histIpc = await evaluate(`(async () => (await window.ecclaw.host.historySuggest(${JSON.stringify(Q_PREFIX)}, 8)))()`)
  check('historySuggest IPC 契约通（非空、分数>0、含本地页）',
    Array.isArray(histIpc) && histIpc.length >= 2 && histIpc.every((s) => typeof s.score === 'number' && s.score > 0) &&
      histIpc.some((s) => s.url === URL_A) && histIpc.some((s) => s.url === URL_B),
    JSON.stringify(histIpc))
  // 书签联想：临时加一条无历史的本地书签 → 重挂载刷新 bookmarks → 应出「书签」徽标行
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserBookmarks: ${JSON.stringify([...restoreBm, { title: '本地C', url: URL_C }])} }); return true })()`)
  await click('act-chat')
  await sleep(900)
  await click('act-desktop')
  await sleep(1200)
  await typeQuery(`${Q_PREFIX}/c`)
  await waitFor(`(() => { const rs = document.querySelectorAll('.wb-omni-row'); return rs.length > 0 })()`)
  rows = await omniRows()
  check('书签前缀命中 → 出现「书签」徽标行', rows.some((r) => r.kind === '书签' && r.url === URL_C), JSON.stringify(rows))
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserBookmarks: ${JSON.stringify(restoreBm)} }); return true })()`)
  await click('act-chat')
  await sleep(900)
  await click('act-desktop')
  await sleep(1200)
  check('书签已还原（3 条）', (await qa('[data-testid="wb-bm-item"]')).length === 3)

  /* ---------- ⑧-d 书签文件夹树（第一百一十三阶段） ---------- */
  // 数据模型：书签数组保留 {title,url} 形状 + 可选 folderId；文件夹表 = browserBookmarkFolders
  const origFolders = (await settingsGet()).browserBookmarkFolders
  const restoreFolders = Array.isArray(origFolders) ? origFolders : []
  const setRenameInput = (v) => evaluate(`(() => {
    const i = document.querySelector('[data-testid="wb-bm-rename"]')
    if (!i) return false
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(i, ${JSON.stringify(v)})
    i.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  })()`)
  const pressEnter = (testid) => evaluate(`(() => {
    const i = document.querySelector('[data-testid="${testid}"]')
    if (!i) return false
    i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    return true
  })()`)
  const rightClick = (testid) => evaluate(`(() => {
    const b = document.querySelector('[data-testid="${testid}"]')
    if (!b) return false
    b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 140 }))
    return true
  })()`)

  // 1) 新建文件夹（书签栏尾部「＋」）→ 进重命名 + 落盘
  await click('wb-bm-new-folder')
  await sleep(900)
  check('新建文件夹后进入重命名（出现输入框）',
    (await evaluate(`!!document.querySelector('[data-testid="wb-bm-rename"]')`)) === true)
  const foldersSaved1 = (await settingsGet()).browserBookmarkFolders
  check('文件夹写进 settings（顶层扁平键 browserBookmarkFolders）',
    Array.isArray(foldersSaved1) && foldersSaved1.length === 1 && foldersSaved1[0].title === '新建文件夹',
    JSON.stringify(foldersSaved1))
  const folderId = Array.isArray(foldersSaved1) ? foldersSaved1[0].id : null
  check('文件夹节点带 id', typeof folderId === 'string' && folderId.length > 0, String(folderId))
  // 2) 重命名（输入框改标题 + Enter 提交）
  await setRenameInput('常用')
  await sleep(300)
  await pressEnter('wb-bm-rename')
  await sleep(900)
  check('重命名写进 settings', (await settingsGet()).browserBookmarkFolders[0].title === '常用',
    JSON.stringify((await settingsGet()).browserBookmarkFolders))
  check('书签栏出现文件夹项', (await qa('[data-testid="wb-bm-folder"]')).length === 1,
    `n=${(await qa('[data-testid="wb-bm-folder"]')).length}`)
  // 3) 右键菜单（达笔 bookmark-ctx 同款动作位）
  await rightClick('wb-bm-folder')
  await sleep(600)
  check('文件夹右键菜单打开', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-ctx"]')`)) === true)
  check('文件夹右键菜单有「新建子文件夹/重命名/删除」',
    (await evaluate(`(() => {
      const ids = ['wb-bm-ctx-new', 'wb-bm-ctx-rename', 'wb-bm-ctx-del']
      return ids.every((i) => !!document.querySelector('[data-testid="' + i + '"]'))
    })()`)) === true)
  await click('wb-bm-ctx-rename')
  await sleep(600)
  check('右键「重命名…」进入重命名', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-rename"]')`)) === true)
  await setRenameInput('工作')
  await sleep(300)
  await pressEnter('wb-bm-rename')
  await sleep(900)
  check('右键改名写进 settings', (await settingsGet()).browserBookmarkFolders[0].title === '工作',
    JSON.stringify((await settingsGet()).browserBookmarkFolders))
  // 4) 书签归入文件夹（右键书签 → 移到文件夹… → 选文件夹）
  await rightClick('wb-bm-item')
  await sleep(600)
  check('书签右键菜单打开', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-ctx"]')`)) === true)
  await click('wb-bm-ctx-move')
  await sleep(600)
  check('「移到文件夹…」面板打开', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-move"]')`)) === true)
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-bm-move-item"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(900)
  check('书签移入文件夹后根级少 1 条', (await bmCount()) === 2, `n=${await bmCount()}`)
  const bmMoved = (await settingsGet()).browserBookmarks
  check('归属写进 settings（书签条目 folderId）',
    Array.isArray(bmMoved) && bmMoved.filter((b) => b.folderId === folderId).length === 1,
    JSON.stringify(bmMoved))
  // 5) 文件夹面板里能看到归入的书签
  await click('wb-bm-folder')
  await sleep(700)
  check('文件夹面板打开', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-pop"]')`)) === true)
  check('面板里出现归入的书签', (await qa('[data-testid="wb-bm-pop-item"]')).length === 1,
    JSON.stringify(await qa('[data-testid="wb-bm-pop-item"]')))
  // 6) 删除文件夹 → 其中书签回到根级（不静默丢书签）
  await rightClick('wb-bm-folder')
  await sleep(600)
  await click('wb-bm-ctx-del')
  await sleep(900)
  check('删除后文件夹项消失', (await qa('[data-testid="wb-bm-folder"]')).length === 0)
  check('文件夹表已清空', (await settingsGet()).browserBookmarkFolders.length === 0,
    JSON.stringify((await settingsGet()).browserBookmarkFolders))
  check('删除文件夹后其中书签回到根级', (await bmCount()) === 3, `n=${await bmCount()}`)
  // 还原用户设置 + 重挂载验证「落盘有人读」
  await evaluate(`(async () => {
    await window.ecclaw.settings.set({
      browserBookmarks: ${JSON.stringify(restoreBm)},
      browserBookmarkFolders: ${JSON.stringify(restoreFolders)}
    })
    return true
  })()`)
  await click('act-chat')
  await sleep(900)
  await click('act-desktop')
  await sleep(1200)
  check('书签与文件夹已还原（3 条书签 / 0 个文件夹）',
    (await bmCount()) === 3 && (await qa('[data-testid="wb-bm-folder"]')).length === 0,
    `bm=${await bmCount()} folders=${(await qa('[data-testid="wb-bm-folder"]')).length}`)

  /* ---------- ⑧-e 书签栏拖拽（第一百一十四阶段） ---------- */
  // 达笔 bm-bar 拖拽：拖到文件夹上 = 放进文件夹；拖到缝隙 = 同组排序（插入线）；悬停文件夹 = 弹拖拽浮层
  const rectOf = (sel, idx = 0) => evaluate(`(() => {
    const els = document.querySelectorAll('${sel}')
    const el = els[${idx}]
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left, right: r.right, top: r.top, bottom: r.bottom }
  })()`)
  const mouseDrag = async (from, to, opts = {}) => {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: from.x, y: from.y, button: 'left', buttons: 1, clickCount: 1 })
    const steps = opts.steps || 10
    for (let i = 1; i <= steps; i++) {
      const x = from.x + (to.x - from.x) * (i / steps)
      const y = from.y + (to.y - from.y) * (i / steps)
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 })
      await sleep(25)
    }
    if (opts.hold) await sleep(opts.hold)
    if (opts.mid) await opts.mid()
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: to.x, y: to.y, button: 'left', buttons: 0, clickCount: 1 })
  }

  // 造一个目标文件夹「拖拽目标」
  await click('wb-bm-new-folder')
  await sleep(900)
  await setRenameInput('拖拽目标')
  await sleep(250)
  await pressEnter('wb-bm-rename')
  await sleep(900)
  const dragFolderId = ((await settingsGet()).browserBookmarkFolders || [])[0]?.id || null
  check('拖拽用例：目标文件夹已建', typeof dragFolderId === 'string' && dragFolderId.length > 0, String(dragFolderId))

  // 1) 同组排序：把最后一条拖到第一条左边 → 出现插入线 + 顺序翻转
  const orderBefore = await qa('[data-testid="wb-bm-item"]')
  const bmRectLast = await rectOf('[data-testid="wb-bm-item"]', 2)
  const bmRectFirst = await rectOf('[data-testid="wb-bm-item"]', 0)
  check('拖拽用例：拿到书签坐标', Boolean(bmRectLast && bmRectFirst), JSON.stringify({ bmRectLast, bmRectFirst }))
  let insertLineSeen = false
  await mouseDrag({ x: bmRectLast.x, y: bmRectLast.y }, { x: bmRectFirst.left + 3, y: bmRectLast.y }, {
    mid: async () => {
      insertLineSeen = (await evaluate(`!!document.querySelector('[data-testid="wb-bm-insert-line"]')`)) === true
    }
  })
  await sleep(900)
  const orderAfter = await qa('[data-testid="wb-bm-item"]')
  check('拖拽中显示排序插入线', insertLineSeen === true)
  check('拖到前面 → 根级书签顺序翻转',
    orderBefore.length === 3 && orderAfter.length === 3 && orderAfter[0] === orderBefore[2],
    JSON.stringify({ orderBefore, orderAfter }))

  // 2) 拖书签到文件夹上 → 放进文件夹（根级少 1 条 + 落盘 folderId）
  const fldRect = await rectOf('[data-testid="wb-bm-folder"]', 0)
  const bmRect0 = await rectOf('[data-testid="wb-bm-item"]', 0)
  const draggedUrl = await evaluate(`(() => {
    const el = document.querySelectorAll('[data-testid="wb-bm-item"]')[0]
    return el ? el.getAttribute('title') : null
  })()`)
  check('拖拽用例：拿到文件夹坐标', Boolean(fldRect && bmRect0), JSON.stringify({ fldRect, bmRect0 }))
  await mouseDrag({ x: bmRect0.x, y: bmRect0.y }, { x: fldRect.x, y: fldRect.y })
  await sleep(900)
  check('拖到文件夹上 → 根级书签少 1 条', (await bmCount()) === 2, `n=${await bmCount()}`)
  const bmAfterDrop = (await settingsGet()).browserBookmarks
  check('拖进文件夹后落盘 folderId',
    Array.isArray(bmAfterDrop) && bmAfterDrop.filter((b) => b.folderId === dragFolderId).length === 1,
    JSON.stringify(bmAfterDrop))
  check('被拖的那条确实进了文件夹',
    Array.isArray(bmAfterDrop) && bmAfterDrop.some((b) => b.folderId === dragFolderId && b.url === draggedUrl),
    JSON.stringify({ draggedUrl, bmAfterDrop }))

  // 3) 悬停文件夹 → 弹拖拽浮层（达笔 bmfly）
  const bmRect1 = await rectOf('[data-testid="wb-bm-item"]', 0)
  await mouseDrag({ x: bmRect1.x, y: bmRect1.y }, { x: fldRect.x, y: fldRect.y }, {
    hold: 700,
    mid: async () => {
      check('悬停文件夹 → 弹拖拽浮层', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-fly"]')`)) === true)
      check('浮层对应该文件夹',
        (await evaluate(`(() => {
          const p = document.querySelector('[data-testid="wb-bm-fly"]')
          return p ? p.getAttribute('data-folder-id') === ${JSON.stringify(dragFolderId)} : false
        })()`)) === true)
    }
  })
  await sleep(900)
  check('浮层落下 → 第二条也进了文件夹', (await bmCount()) === 1, `n=${await bmCount()}`)

  // 还原用户设置 + 重挂载
  await evaluate(`(async () => {
    await window.ecclaw.settings.set({
      browserBookmarks: ${JSON.stringify(restoreBm)},
      browserBookmarkFolders: ${JSON.stringify(restoreFolders)}
    })
    return true
  })()`)
  await click('act-chat')
  await sleep(900)
  await click('act-desktop')
  await sleep(1200)
  check('拖拽用例后书签已还原（3 条）', (await bmCount()) === 3, `n=${await bmCount()}`)

  /* ---------- ⑧-f 书签栏溢出折叠 chevron（第一百一十五阶段） ---------- */
  // 达笔 .bm-bar-chevron：书签栏放不下时，尾部条目折叠进「隐藏的书签」菜单
  const manyBm = Array.from({ length: 30 }, (_, i) => ({
    title: `溢出书签第${i + 1}号测试标题`,
    url: `http://example.test/overflow-${i + 1}`
  }))
  await evaluate(`(async () => {
    await window.ecclaw.settings.set({ browserBookmarks: ${JSON.stringify(manyBm)}, browserBookmarkFolders: [] })
    return true
  })()`)
  await click('act-chat')
  await sleep(900)
  await click('act-desktop')
  await waitFor(`!!document.querySelector('[data-testid="wb-bm-chevron"]')`, 6000)
  const wrapTotal = await evaluate(`document.querySelectorAll('.wb-bm-wrap').length`)
  const wrapVisible = await evaluate(`Array.from(document.querySelectorAll('.wb-bm-wrap')).filter((e) => e.offsetParent !== null).length`)
  check('放不下 → 出现溢出 chevron', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-chevron"]')`)) === true)
  check('可见 + 折叠 = 全部根级条目',
    wrapTotal === 30 && wrapVisible > 0 && wrapVisible < wrapTotal,
    `visible=${wrapVisible} total=${wrapTotal}`)
  const chevTitle = await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-bm-chevron"]'); return e ? e.title : null })()`)
  check('chevron 提示「隐藏的书签（N）」', /^隐藏的书签（\d+）$/.test(String(chevTitle)), String(chevTitle))
  await click('wb-bm-chevron')
  await sleep(500)
  check('点 chevron → 弹出折叠菜单',
    (await evaluate(`!!document.querySelector('[data-testid="wb-bm-more"]')`)) === true)
  const moreRows = await evaluate(`document.querySelectorAll('[data-testid="wb-bm-more"] [data-testid^="wb-bm-more-"]').length`)
  check('折叠菜单条数 = 被折叠条数', moreRows === wrapTotal - wrapVisible, `rows=${moreRows} hidden=${wrapTotal - wrapVisible}`)
  await click('wb-bm-chevron')
  await sleep(400)
  check('再点 chevron → 收起折叠菜单',
    (await evaluate(`!document.querySelector('[data-testid="wb-bm-more"]')`)) === true)

  // 还原用户设置 + 重挂载
  await evaluate(`(async () => {
    await window.ecclaw.settings.set({
      browserBookmarks: ${JSON.stringify(restoreBm)},
      browserBookmarkFolders: ${JSON.stringify(restoreFolders)}
    })
    return true
  })()`)
  await click('act-chat')
  await sleep(900)
  await click('act-desktop')
  await sleep(1200)
  check('溢出用例后恢复 3 条且 chevron 消失',
    (await bmCount()) === 3 && (await evaluate(`!document.querySelector('[data-testid="wb-bm-chevron"]')`)) === true,
    `n=${await bmCount()}`)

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

  /* ---------- ⑪ 标签页关闭手势：中键 / 双击（第一百零九阶段） ---------- */
  // 达笔同款：中键（button===1）无条件关标签；双击关标签**缺省关**（browserDoubleClickClosesTab 默认 false）。
  // 坑：标签条切换标签后会重排（主进程 active-first 排序）→ 双击第二击会落到别的标签上，
  //     所以断言要核「双击的那个 tabId 消失且只少了一个」，不能只看标签数。
  const origDbl = (await settingsGet()).browserDoubleClickClosesTab
  const realTabIds = () => evaluate(`Array.from(document.querySelectorAll('[data-testid^="wb-tab-"]')).filter(e => /^wb-tab-[0-9]+$/.test(e.getAttribute('data-testid'))).map(e => e.getAttribute('data-testid').slice(7))`)
  const tabRect = (id) => evaluate(`(() => {
    const e = document.querySelector('[data-testid="wb-tab-${id}"]')
    if (!e) return null
    const r = e.getBoundingClientRect()
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), visible: r.left >= 0 && r.right <= window.innerWidth && r.width > 30 }
  })()`)
  const middleClickAt = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'middle', buttons: 4, clickCount: 1 })
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'middle', buttons: 0, clickCount: 1 })
  }
  const doubleClickAt = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 })
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 })
    await sleep(120)
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 2 })
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 2 })
  }
  const ensureMenuOpen = async () => {
    if (!(await evaluate(`!!document.querySelector('[data-testid="wb-menu"]')`))) {
      await click('wb-more')
      await sleep(600)
    }
  }
  const dblMenuChecked = () => evaluate(`(() => { const b = document.querySelector('[data-testid="wb-menu-dblclose"]'); return b ? b.getAttribute('aria-checked') : null })()`)
  /** 挑一个完整可见的真实标签（标签条溢出时末尾标签可能跑到窗口外，点不到） */
  const pickVisibleTab = async () => {
    const ids = await realTabIds()
    for (const id of ids) {
      const r = await tabRect(id)
      if (r && r.visible) return { id, r }
    }
    return null
  }
  /** 保证至少有 n 个真实标签（关标签的用例会把标签用光 → 后面用例就没目标了） */
  const ensureTabs = async (n) => {
    for (let i = 0; i < 8; i++) {
      const ids = await realTabIds()
      if (ids.length >= n) return ids
      await click('wb-tab-add')
      await sleep(900)
    }
    return realTabIds()
  }

  // 开关先置 false（确定性起点；收尾还原原值）
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserDoubleClickClosesTab: false }); return true })()`)
  await click('act-chat'); await sleep(900); await click('act-desktop'); await sleep(1300)

  // ① 中键关闭（无条件，与开关无关）
  const midTarget = await pickVisibleTab()
  check('有可点的真实标签（中键用例前提）', midTarget !== null, JSON.stringify(midTarget))
  if (midTarget) {
    const before = await tabs()
    await middleClickAt(midTarget.r.x, midTarget.r.y)
    const gone = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); return !l.some(t => t.tabId === ${Number(midTarget.id)}) })()`)
    check('中键点标签体 → 该标签关闭', gone === true,
      `id=${midTarget.id} before=${before.map((t) => t.tabId)} after=${(await tabs()).map((t) => t.tabId)}`)
  }

  // ② 双击 + 开关关 → 不关任何标签
  await ensureTabs(1)
  const offTarget = await pickVisibleTab()
  check('有可点的真实标签（双击关用例前提）', offTarget !== null, JSON.stringify(offTarget))
  if (offTarget) {
    const before = (await tabs()).map((t) => t.tabId)
    await doubleClickAt(offTarget.r.x, offTarget.r.y)
    await sleep(1200)
    const after = (await tabs()).map((t) => t.tabId)
    check('双击标签 + 开关关 → 不关闭（达笔默认 browserDoubleClickClosesTab=false）',
      before.length === after.length, `id=${offTarget.id} before=${JSON.stringify(before)} after=${JSON.stringify(after)}`)
  }

  // ③ 浏览器菜单打开开关 → 双击 → 关掉「双击的那个」标签
  await ensureMenuOpen()
  check('浏览器菜单出现「双击标签页关闭」勾选项', (await dblMenuChecked()) === 'false', String(await dblMenuChecked()))
  await click('wb-menu-dblclose')
  await sleep(900)
  check('勾选项写进 settings（顶层扁平键 browserDoubleClickClosesTab）',
    (await settingsGet()).browserDoubleClickClosesTab === true, JSON.stringify((await settingsGet()).browserDoubleClickClosesTab))
  await ensureMenuOpen()
  check('勾选项显示为已勾选', (await dblMenuChecked()) === 'true', String(await dblMenuChecked()))
  await click('wb-more') // 收起菜单，避免浮层挡住标签条
  await sleep(500)

  const onTarget = (await ensureTabs(1), await pickVisibleTab())
  check('有可点的真实标签（双击开用例前提）', onTarget !== null, JSON.stringify(onTarget))
  if (onTarget) {
    const before = (await tabs()).map((t) => t.tabId)
    await doubleClickAt(onTarget.r.x, onTarget.r.y)
    const gone = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); return !l.some(t => t.tabId === ${Number(onTarget.id)}) })()`)
    const after = (await tabs()).map((t) => t.tabId)
    check('双击标签 + 开关开 → 双击的那个标签关闭', gone === true,
      `id=${onTarget.id} before=${JSON.stringify(before)} after=${JSON.stringify(after)}`)
    check('双击只关一个标签（不是重排后落点的那个）', before.length - after.length === 1,
      `before=${before.length} after=${after.length}`)
  }

  // ④ 还原开关原值
  await ensureMenuOpen()
  const checkedNow = await dblMenuChecked()
  if (checkedNow === 'true') { await click('wb-menu-dblclose'); await sleep(900) }
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserDoubleClickClosesTab: ${JSON.stringify(origDbl === true)} }); return true })()`)
  await sleep(800)
  check('开关已还原到原值',
    (await settingsGet()).browserDoubleClickClosesTab === (origDbl === true),
    `orig=${JSON.stringify(origDbl)} now=${JSON.stringify((await settingsGet()).browserDoubleClickClosesTab)}`)

  /* ---------- ⑫ 垂直标签栏（第一百四十一阶段 · 对齐达笔 browserTabPosition） ---------- */
  // 达笔同款（渲染层 mermaid-*.js）：偏好键 browserTabPosition = horizontal|vertical（缺省 horizontal）；
  // 浏览器菜单动作 set-tab-position / 标签页右键菜单动作 toggle-tab-position，
  // 文案「垂直显示标签页」/「水平显示标签页」；垂直态另有收起按钮 + 宽度分隔条（160~400）。
  const origPos = (await settingsGet()).browserTabPosition
  const posOf = () => evaluate(`(() => { const e = document.querySelector('[data-testid="wb"]'); return e ? e.getAttribute('data-tab-position') : null })()`)
  const tabsDir = () => evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tabs"]'); return e ? getComputedStyle(e).flexDirection : null })()`)
  const stripBox = () => evaluate(`(() => {
    const s = document.querySelector('[data-testid="wb-tabs"]')
    const p = document.querySelector('[data-testid="wb-page"]')
    const r0 = document.querySelector('[data-testid="wb"]')
    if (!s || !p || !r0) return null
    const sr = s.getBoundingClientRect()
    const pr = p.getBoundingClientRect()
    const rr = r0.getBoundingClientRect()
    // left 相对 .wb 容器（工作台自身左侧可能被外壳栅格偏移，不能拿视口 0 当基准）
    return { w: Math.round(sr.width), left: Math.round(sr.left - rr.left), absLeft: Math.round(sr.left), pageLeft: Math.round(pr.left - rr.left), wbLeft: Math.round(rr.left) }
  })()`)
  const collapseLabel = () => evaluate(`(() => { const b = document.querySelector('[data-testid="wb-vert-collapse"]'); return b ? b.getAttribute('aria-label') : null })()`)
  const menuPosText = () => evaluate(`(() => { const b = document.querySelector('[data-testid="wb-menu-tab-position"]'); return b ? b.textContent.trim() : null })()`)

  // 起点：显式水平（同时验证「重启后从 settings 读回」这条链路）
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserTabPosition: 'horizontal', browserVerticalTabsCollapsed: false }); return true })()`)
  await click('act-chat'); await sleep(900); await click('act-desktop'); await sleep(1400)
  check('显式水平态：工作台 data-tab-position=horizontal', (await posOf()) === 'horizontal', String(await posOf()))
  check('水平态：标签条是横排（flex-direction=row）', (await tabsDir()) === 'row', String(await tabsDir()))

  // ① 浏览器菜单 → 垂直显示标签页
  await ensureMenuOpen()
  check('浏览器菜单出现「垂直显示标签页」', (await menuPosText()) === '垂直显示标签页', String(await menuPosText()))
  await click('wb-menu-tab-position')
  await sleep(1400)
  check('切换后写入 settings（顶层扁平键 browserTabPosition=vertical）',
    (await settingsGet()).browserTabPosition === 'vertical', JSON.stringify((await settingsGet()).browserTabPosition))
  check('垂直态：工作台 data-tab-position=vertical', (await posOf()) === 'vertical', String(await posOf()))
  check('垂直态：标签条改成竖排（flex-direction=column）', (await tabsDir()) === 'column', String(await tabsDir()))
  const vBox = await stripBox()
  check('垂直态：标签条贴左侧且不是整行宽度', vBox !== null && vBox.left === 0 && vBox.w < 400, JSON.stringify(vBox))
  check('垂直态：页面区让出左侧标签栏宽度', vBox !== null && vBox.pageLeft >= vBox.w - 2, JSON.stringify(vBox))
  check('垂直态：出现收起按钮（aria-label=收起标签栏）', (await collapseLabel()) === '收起标签栏', String(await collapseLabel()))
  check('垂直态：出现宽度分隔条（调整标签栏宽度 / 160~400）', await evaluate(`(() => {
    const b = document.querySelector('[data-testid="wb-vert-resizer"]')
    if (!b) return false
    return b.getAttribute('aria-label') === '调整标签栏宽度' &&
      b.getAttribute('aria-valuemin') === '160' && b.getAttribute('aria-valuemax') === '400'
  })()`) === true)

  // ② 收起 / 展开垂直标签栏
  await click('wb-vert-collapse')
  await sleep(1000)
  check('收起后写入 settings（browserVerticalTabsCollapsed=true）',
    (await settingsGet()).browserVerticalTabsCollapsed === true, JSON.stringify((await settingsGet()).browserVerticalTabsCollapsed))
  check('收起后按钮文案变「展开标签栏」', (await collapseLabel()) === '展开标签栏', String(await collapseLabel()))
  await click('wb-vert-collapse')
  await sleep(1000)
  check('展开后 browserVerticalTabsCollapsed=false',
    (await settingsGet()).browserVerticalTabsCollapsed === false, JSON.stringify((await settingsGet()).browserVerticalTabsCollapsed))

  // ③ 标签页右键菜单同款动作位 → 切回水平
  // 前置：本段之前的前置用例可能已把真实标签用光 → 先保证至少有一个可右击的标签
  await ensureTabs(1)
  await sleep(600)
  const p141Dispatch = await evaluate(`(() => {
    const all = Array.from(document.querySelectorAll('[data-testid^="wb-tab-"]'))
    const el = all.find((e) => /^wb-tab-[0-9]+$/.test(e.getAttribute('data-testid')))
    if (!el) return { ok: false, all: all.map((e) => e.getAttribute('data-testid')) }
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: Math.round(r.left + 8), clientY: Math.round(r.top + 8) }))
    return { ok: true, id: el.getAttribute('data-testid'), rect: { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }
  })()`)
  await sleep(700)
  const p141MenuState = await evaluate(`(() => {
    const m = document.querySelector('[data-testid="wb-tab-ctx"]')
    const b = document.querySelector('[data-testid="wb-tab-ctx-tab-position"]')
    return { menu: !!m, text: b ? b.textContent.trim() : null, items: Array.from(document.querySelectorAll('[data-testid^="wb-tab-ctx-"]')).map((e) => e.textContent.trim()) }
  })()`)
  check('标签页右键菜单出现「水平显示标签页」',
    p141MenuState.text === '水平显示标签页',
    JSON.stringify({ dispatch: p141Dispatch, menu: p141MenuState }))
  await click('wb-tab-ctx-tab-position')
  await sleep(1400)
  check('右键菜单切换后写入 settings（browserTabPosition=horizontal）',
    (await settingsGet()).browserTabPosition === 'horizontal', JSON.stringify((await settingsGet()).browserTabPosition))
  check('切回水平：标签条恢复横排', (await tabsDir()) === 'row', String(await tabsDir()))

  // ④ 还原原值
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserTabPosition: ${JSON.stringify(origPos === 'vertical' ? 'vertical' : 'horizontal')}, browserVerticalTabsCollapsed: false }); return true })()`)
  await sleep(900)
  check('标签页位置已还原到原值',
    (await settingsGet()).browserTabPosition === (origPos === 'vertical' ? 'vertical' : 'horizontal'),
    `orig=${JSON.stringify(origPos)} now=${JSON.stringify((await settingsGet()).browserTabPosition)}`)

  /* ---------- ⑫ 标签条顺序稳定（第一百一十阶段） ---------- */
  // 达笔：snapshot() = { tabs: this.order.flatMap(...), activeTabId: this.activeId }
  //      → 顺序与活动页是两个独立字段，**切标签不改 tabs 顺序**。
  // ecclaw 早先 active-first 排序 → 点一次标签它就跳到最前（标签条重排，
  // 双击/长按这类「两次点击落在同一元素」的交互会打到别的标签上）。
  await click('act-desktop')
  await sleep(1200)
  await ensureTabs(3)
  const list0 = await tabs()
  const idsBefore = list0.map((t) => t.tabId)
  const activeBefore = list0.find((t) => t.active)?.tabId
  const domBefore = await realTabIds()
  check('标签条 DOM 顺序 == host.tabs() 顺序', domBefore.join(',') === idsBefore.join(','),
    `dom=${domBefore.join(',')} host=${idsBefore.join(',')}`)

  // 找一个「可见且非活动」的标签来点
  let orderTarget = null
  for (const id of idsBefore) {
    if (id === activeBefore) continue
    const r = await tabRect(id)
    if (r && r.visible) { orderTarget = { id, r }; break }
  }
  check('有可点的非活动标签（顺序稳定性用例前提）', orderTarget !== null,
    JSON.stringify({ idsBefore, activeBefore }))
  if (orderTarget) {
    await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${orderTarget.id}"]'); if (!e) return false; e.click(); return true })()`)
    await sleep(1200)
    const list1 = await tabs()
    const domAfter = await realTabIds()
    check('点标签后 host.tabs() 顺序不变（不再把活动页提到最前）',
      list1.map((t) => t.tabId).join(',') === idsBefore.join(','),
      `before=${idsBefore.join(',')} after=${list1.map((t) => t.tabId).join(',')}`)
    check('点标签后标签条 DOM 顺序不变', domAfter.join(',') === domBefore.join(','),
      `before=${domBefore.join(',')} after=${domAfter.join(',')}`)
    check('点标签后活动页 = 被点的那个标签', list1.find((t) => t.active)?.tabId === orderTarget.id,
      `active=${list1.find((t) => t.active)?.tabId} want=${orderTarget.id}`)
    check('活动标签在标签条上的位置不变（不再跳到最前）',
      list1.map((t) => t.tabId).indexOf(orderTarget.id) === idsBefore.indexOf(orderTarget.id),
      `idx=${list1.map((t) => t.tabId).indexOf(orderTarget.id)} want=${idsBefore.indexOf(orderTarget.id)}`)
  }

  // 新标签追加到末尾（不再插到最前）
  await click('wb-tab-add')
  await sleep(1200)
  const list2 = await tabs()
  const lastId = list2.length ? list2[list2.length - 1].tabId : null
  check('新开的标签追加到标签条末尾（且为活动页）',
    list2.length === idsBefore.length + 1 && lastId === list2.find((t) => t.active)?.tabId,
    `ids=${list2.map((t) => t.tabId).join(',')} active=${list2.find((t) => t.active)?.tabId}`)

  /* ---------- ⑬ Ctrl+Shift+R 刷新当前页（第一百一十一阶段） ---------- */
  // 达笔 shift&&!alt 分支里的 r = 刷新当前页；ecclaw 原有刷新按钮/菜单但没有快捷键。
  // 渲染侧不能 stub reload（contextBridge 暴露对象被冻结）→ 在真标签页放探针，按真键后看探针是否被重载清掉。
  const reloadNavOk = await evaluate(`(async () => {
    await window.ecclaw.host.navigate('http://127.0.0.1:8898/');
    return true;
  })()`)
  check('刷新用例前提：活动标签已导航到 mock 站', reloadNavOk === true)
  await sleep(1500)
  let pageTarget = null
  for (let i = 0; i < 20; i++) {
    const list = await (await fetch(`${CDP}/json/list`)).json()
    pageTarget = list.find((x) => x.type === 'page' && x.url.startsWith('http://127.0.0.1:8898'))
    if (pageTarget) break
    await sleep(250)
  }
  check('刷新用例前提：标签页 CDP 目标可连', !!pageTarget, pageTarget ? pageTarget.url : 'no target')
  if (pageTarget) {
    const pws = await connect(pageTarget.webSocketDebuggerUrl)
    const pc = client(pws)
    await pc.evaluate(`window.__reloadProbe = 'alive'`)
    await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', ctrlKey: true, shiftKey: true, bubbles: true }))`)
    await sleep(2000)
    const probe = await pc.evaluate(`typeof window.__reloadProbe`)
    check('Ctrl+Shift+R 真刷新了当前页（页面探针被清掉）', probe === 'undefined', `probe=${JSON.stringify(probe)}`)
    try { pws.close() } catch {}
  }

  /* ---------- ⑭ 页内查找（第一百一十二阶段） ---------- */
  // 达笔键位：Ctrl+F 打开 / Ctrl+G 下一个 / Ctrl+Shift+G 上一个。
  // 两条路径都要覆盖：
  //   ① 应用层 window keydown（应用自身有焦点时）；
  //   ② 主进程 before-input-event（**页面里有焦点**时；应用层 keydown 那时根本不触发）。
  const FIND_URL = `http://127.0.0.1:${PORT}/find`
  await evaluate(`(async () => { await window.ecclaw.host.navigate('${FIND_URL}'); return true })()`)
  await sleep(1500)
  let findPage = null
  for (let i = 0; i < 20; i++) {
    const list = await (await fetch(`${CDP}/json/list`)).json()
    findPage = list.find((x) => x.type === 'page' && x.url.startsWith(`http://127.0.0.1:${PORT}/find`))
    if (findPage) break
    await sleep(250)
  }
  check('查找用例前提：页面 CDP 目标可连', !!findPage, findPage ? findPage.url : 'no target')

  // --- 应用层路径：Ctrl+F ---
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', ctrlKey: true, bubbles: true }))`)
  await sleep(500)
  check('Ctrl+F 打开页内查找条', (await evaluate(`!!document.querySelector('[data-testid="wb-find"]')`)) === true)
  check('查找条输入框自动聚焦',
    (await evaluate(`document.activeElement && document.activeElement.getAttribute('data-testid') === 'wb-find-input'`)) === true)

  // --- 输入关键词 → 命中计数 ---
  await evaluate(`(() => {
    const inp = document.querySelector('[data-testid="wb-find-input"]')
    if (!inp) return false
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(inp, 'ecclawfindtarget')
    inp.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  })()`)
  const cnt1 = await waitFor(`(() => {
    const e = document.querySelector('[data-testid="wb-find-count"]')
    const t = e ? e.textContent.trim() : ''
    return /^1\\/4$/.test(t) ? t : null
  })()`, 8000)
  check('输入关键词后命中计数 = 1/4', cnt1 === '1/4', `count=${JSON.stringify(cnt1)}`)

  // --- 下一个 / 上一个 ---
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-find-next"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(700)
  const cnt2 = await q('[data-testid="wb-find-count"]')
  check('点「下一个」计数 = 2/4', String(cnt2).trim() === '2/4', `count=${JSON.stringify(cnt2)}`)
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-find-prev"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(700)
  const cnt3 = await q('[data-testid="wb-find-count"]')
  check('点「上一个」计数 = 1/4', String(cnt3).trim() === '1/4', `count=${JSON.stringify(cnt3)}`)

  // --- Esc 关闭 ---
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`)
  await sleep(400)
  check('Esc 关闭查找条', (await evaluate(`!!document.querySelector('[data-testid="wb-find"]')`)) === false)

  // --- 页面内路径：OS 级**真实按键** → 主进程 before-input-event ---
  // ⚠️ CDP 的 Input.dispatchKeyEvent **不会**触发 Electron 的 before-input-event
  //    （合成事件绕过浏览器侧键盘流水线；实测 diag-find3.cjs：CDP 按完查找条仍关、OS 真按键才打开）。
  //    → 页内路径必须用 OS 级 keybd_event 发真按键。
  if (findPage && process.env.ECCLAW_SANDBOX) {
    // 沙箱模式：虚拟桌面上的窗口拿不到 OS 级按键（也不该抢前台焦点）→ 页内路径记 SKIP
    console.log('[*] SKIP 页面内 OS 级真按键路径（沙箱模式：ECCLAW_SANDBOX=1，主进程 before-input-event 转发路径本轮未验证）')
  } else if (findPage) {
    const pws = await connect(findPage.webSocketDebuggerUrl)
    const pc = client(pws)
    /** OS 级真实按键（keybd_event）：70='F' / 71='G'；ctrl / shift 为修饰键 */
    const realKey = (vk, ctrl = false, shift = false) => {
      const down = (k) => `[KK.K]::keybd_event(${k},0,0,[UIntPtr]::Zero)`
      const up = (k) => `[KK.K]::keybd_event(${k},0,2,[UIntPtr]::Zero)`
      const seq = []
      if (ctrl) seq.push(down('0x11'))
      if (shift) seq.push(down('0x10'))
      seq.push(down(`0x${vk.toString(16)}`))
      seq.push(up(`0x${vk.toString(16)}`))
      if (shift) seq.push(up('0x10'))
      if (ctrl) seq.push(up('0x11'))
      const script = `$sig='[DllImport("user32.dll")] public static extern void keybd_event(byte b,byte s,uint f,UIntPtr e);'; Add-Type -MemberDefinition $sig -Name K -Namespace KK; ${seq.join('; ')}; 'sent'`
      return execFileSync('powershell', ['-NoProfile', '-Command', script], { timeout: 20000, windowsHide: true }).toString().trim()
    }
    // 点一下页面 → 页面拿到焦点（真按键要打到页面上，才会走主进程 before-input-event）
    await pc.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 300, y: 200, button: 'left', clickCount: 1 })
    await pc.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 300, y: 200, button: 'left', clickCount: 1 })
    await sleep(600)
    restoreWindow()
    await sleep(600)
    realKey(0x46, true)
    await sleep(1400)
    check('页面内按 Ctrl+F 也打开查找条（主进程 before-input-event 转发）',
      (await evaluate(`!!document.querySelector('[data-testid="wb-find"]')`)) === true)
    check('页面内打开后焦点落在查找输入框（主进程把焦点交回应用层）',
      (await evaluate(`document.activeElement && document.activeElement.getAttribute('data-testid') === 'wb-find-input'`)) === true)
    // 输入关键词
    await evaluate(`(() => {
      const inp = document.querySelector('[data-testid="wb-find-input"]')
      if (!inp) return false
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      setter.call(inp, 'ecclawfindtarget')
      inp.dispatchEvent(new Event('input', { bubbles: true }))
      return true
    })()`)
    const c0 = await waitFor(`(() => {
      const e = document.querySelector('[data-testid="wb-find-count"]')
      const t = e ? e.textContent.trim() : ''
      return /^1\\/4$/.test(t) ? t : null
    })()`, 8000)
    check('页面内路径输入关键词计数 = 1/4', c0 === '1/4', `count=${JSON.stringify(c0)}`)
    realKey(0x47, true)
    await sleep(1400)
    const c1 = await q('[data-testid="wb-find-count"]')
    check('页面内按 Ctrl+G 计数前进到 2/4', String(c1).trim() === '2/4', `count=${JSON.stringify(c1)}`)
    realKey(0x47, true, true)
    await sleep(1400)
    const c2 = await q('[data-testid="wb-find-count"]')
    check('页面内按 Ctrl+Shift+G 计数后退到 1/4', String(c2).trim() === '1/4', `count=${JSON.stringify(c2)}`)
    try { pws.close() } catch {}
  }

  // --- 工具条菜单入口 ---
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-more"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(300)
  check('⋮ 菜单有「在页面中查找（Ctrl+F）」入口',
    (await evaluate(`!!document.querySelector('[data-testid="wb-menu-find"]')`)) === true)

  /* ---------- 书签导入 HTML（第一百一十六阶段，对齐达笔「导入书签…」） ---------- */
  const fsMod = require('node:fs')
  const fixtureHtml = fsMod.readFileSync(path.join(require('../lib/suite-paths.cjs').FIXTURES, 'fixture-bookmarks.html'), 'utf8')
  // 入口 1：⋮ 菜单里的「导入书签…（HTML）」（菜单可能已开着 → 先看有没有，没有再点开）
  await evaluate(`(() => { const m = document.querySelector('[data-testid="wb-menu"]'); if (m) return true; const b = document.querySelector('[data-testid="wb-more"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(300)
  check('⋮ 菜单有「导入书签…（HTML）」入口',
    (await evaluate(`!!document.querySelector('[data-testid="wb-menu-import-bm"]')`)) === true)
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-more"]'); if (b) b.click(); return true })()`)
  await sleep(200)
  // 入口 2：书签栏空白处右键 → 菜单里带「导入书签…」
  await evaluate(`(() => { const bar = document.querySelector('[data-testid="wb-bookmarks"]'); if (!bar) return false; const r = bar.getBoundingClientRect(); bar.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 40, clientY: r.top + 5 })); return true })()`)
  await sleep(300)
  check('书签栏空白处右键 → 打开书签菜单',
    (await evaluate(`!!document.querySelector('[data-testid="wb-bm-bar-ctx"]')`)) === true)
  check('书签菜单里有「导入书签…」',
    (await evaluate(`!!document.querySelector('[data-testid="wb-bm-bar-import"]')`)) === true)
  await evaluate(`(() => { document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); return true })()`)
  await sleep(200)
  check('点别处 → 书签菜单收起',
    (await evaluate(`!!document.querySelector('[data-testid="wb-bm-bar-ctx"]')`)) === false)

  // 导入前的书签/文件夹（用于断言与还原）
  const origSettings = await settingsGet()
  const beforeBm = Array.isArray(origSettings.browserBookmarks)
    ? origSettings.browserBookmarks
    : [
        { title: '淘宝网', url: 'https://www.taobao.com' },
        { title: '生意参谋', url: 'https://sycm.taobao.com' },
        { title: '千牛工作台', url: 'https://myseller.taobao.com/home.htm' }
      ]
  const beforeFolders = Array.isArray(origSettings.browserBookmarkFolders) ? origSettings.browserBookmarkFolders : []
  const beforeRootBm = beforeBm.filter((b) => !b.folderId).length
  const beforeRootFolder = beforeFolders.filter((f) => !f.parentId).length

  // 注入真实 Netscape 书签 HTML（夹具）→ change → 导入
  await evaluate(`(() => {
    const inp = document.querySelector('[data-testid="wb-bm-import-file"]')
    if (!inp) return false
    const file = new File([${JSON.stringify(fixtureHtml)}], 'bookmarks.html', { type: 'text/html' })
    const dt = new DataTransfer()
    dt.items.add(file)
    inp.files = dt.files
    inp.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  })()`)
  const hintText = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-bm-import-hint"]'); const t = e ? e.textContent.trim() : ''; return t || null })()`, 8000)
  check('导入结果提示出现（达笔同款文案）', hintText === '导入完成：成功 4 个，跳过 5 个，失败 1 个', JSON.stringify(hintText))

  const afterBm = (await settingsGet()).browserBookmarks
  const afterFolders = (await settingsGet()).browserBookmarkFolders
  check('导入书签写进 settings（顶层扁平键 browserBookmarks）',
    Array.isArray(afterBm) && afterBm.some((b) => b.url === 'https://github.com/') && afterBm.some((b) => b.url === 'https://example.com/amp'),
    JSON.stringify(afterBm))
  check('导入文件夹写进 settings（顶层扁平键 browserBookmarkFolders）',
    Array.isArray(afterFolders) && afterFolders.some((f) => f.title === '工具') && afterFolders.some((f) => f.title === '其他书签'),
    JSON.stringify(afterFolders))
  check('「Bookmarks bar」映射为书签栏根（不建同名文件夹）',
    Array.isArray(afterFolders) && !afterFolders.some((f) => f.title === 'Bookmarks bar'), JSON.stringify(afterFolders))
  check('嵌套文件夹「调试」挂在「工具」下',
    Array.isArray(afterFolders) && afterFolders.some((f) => f.title === '调试' && afterFolders.find((p) => p.id === f.parentId)?.title === '工具'),
    JSON.stringify(afterFolders))
  check('无效链接（not-a-valid-url）不入库',
    Array.isArray(afterBm) && !afterBm.some((b) => b.url === 'not-a-valid-url'), JSON.stringify(afterBm))

  // 界面：导入的书签进文件夹 → 根级书签数不变，根级文件夹 +2（工具 / 其他书签）
  await click('act-chat')
  await sleep(700)
  await click('act-desktop')
  await sleep(1100)
  const rootBmNow = (await qa('[data-testid="wb-bm-item"]')).length
  const rootFolderNow = (await qa('[data-testid="wb-bm-folder"]')).length
  check('导入的书签进文件夹（根级书签数不变）', rootBmNow === beforeRootBm, `n=${rootBmNow} expect=${beforeRootBm}`)
  check('书签栏多出 2 个根文件夹（工具 / 其他书签）', rootFolderNow === beforeRootFolder + 2, `n=${rootFolderNow} expect=${beforeRootFolder + 2}`)
  const folderTitles = await evaluate(`Array.from(document.querySelectorAll('[data-testid="wb-bm-folder"]')).map((e) => e.getAttribute('title'))`)
  check('根文件夹含「工具」「其他书签」', folderTitles.includes('工具') && folderTitles.includes('其他书签'), JSON.stringify(folderTitles))

  // 幂等：再导一次同一份 → 全部跳过
  await evaluate(`(() => {
    const inp = document.querySelector('[data-testid="wb-bm-import-file"]')
    if (!inp) return false
    const file = new File([${JSON.stringify(fixtureHtml)}], 'bookmarks.html', { type: 'text/html' })
    const dt = new DataTransfer()
    dt.items.add(file)
    inp.files = dt.files
    inp.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  })()`)
  const hint2 = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-bm-import-hint"]'); const t = e ? e.textContent.trim() : ''; return t === '导入完成：跳过 9 个，失败 1 个' ? t : null })()`, 8000)
  check('重复导入 → 全部跳过（幂等）', hint2 === '导入完成：跳过 9 个，失败 1 个', JSON.stringify(hint2))

  // 还原书签与文件夹（写回落盘 → 重挂载验证「落盘有人读」）
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserBookmarks: ${JSON.stringify(beforeBm)}, browserBookmarkFolders: ${JSON.stringify(beforeFolders)} }); return true })()`)
  await click('act-chat')
  await sleep(700)
  await click('act-desktop')
  await sleep(1100)
  check('导入测试后书签已还原',
    (await qa('[data-testid="wb-bm-item"]')).length === beforeRootBm && (await qa('[data-testid="wb-bm-folder"]')).length === beforeRootFolder,
    `bm=${(await qa('[data-testid="wb-bm-item"]')).length} folders=${(await qa('[data-testid="wb-bm-folder"]')).length}`)

  /* ---------- 书签操作补齐（第一百一十七阶段，对齐达笔 bookmark-ctx 动作全集） ---------- */
  const BM_URL = 'http://127.0.0.1:8898/p117a'
  const BM_URL2 = 'http://127.0.0.1:8898/p117b'
  const BM_URL3 = 'http://127.0.0.1:8898/p117c'
  const saveBm = (await settingsGet()).browserBookmarks
  const saveFolders = (await settingsGet()).browserBookmarkFolders
  const setInput = (testid, value) => evaluate(`(() => {
    const el = document.querySelector('[data-testid="${testid}"]')
    if (!el) return false
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(el, ${JSON.stringify(value)})
    el.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  })()`)
  const remount = async () => {
    await click('act-chat')
    await sleep(700)
    await click('act-desktop')
    await sleep(1100)
  }
  const ctxOn = (testid, match) => evaluate(`(() => {
    const el = Array.from(document.querySelectorAll('[data-testid="${testid}"]')).find((e) => e.textContent.includes(${JSON.stringify(match)}))
    if (!el) return false
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 5, clientY: r.top + 5 }))
    return true
  })()`)
  const closeTabByUrl = async (url) => {
    const id = await evaluate(`(async () => { const l = await window.ecclaw.host.tabs(); const t = l.find((x) => x.url === ${JSON.stringify(url)}); return t ? t.tabId : null })()`)
    if (id === null) return false
    await evaluate(`(async () => { await window.ecclaw.host.closeTab(${JSON.stringify(id)}); return true })()`)
    await sleep(400)
    return true
  }

  // 布景：一条根级书签 + 一个空文件夹
  const bmNext = [...(Array.isArray(saveBm) ? saveBm : []), { title: 'P117甲', url: BM_URL }]
  const foldersNext = [...(Array.isArray(saveFolders) ? saveFolders : []), { id: 'p117f1', title: 'P117夹' }]
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserBookmarks: ${JSON.stringify(bmNext)}, browserBookmarkFolders: ${JSON.stringify(foldersNext)} }); return true })()`)
  await remount()
  const barTitles = await qa('[data-testid="wb-bm-item"]')
  check('布景：书签栏出现测试书签', barTitles.some((t) => t.includes('P117甲')), JSON.stringify(barTitles))

  // 书签项右键菜单（达笔 bookmark-ctx）
  check('书签项右键可打开菜单', (await ctxOn('wb-bm-item', 'P117甲')) === true)
  await sleep(300)
  check('书签右键菜单出现', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-ctx"]')`)) === true)
  check('书签右键菜单有「在新标签页中打开」', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-ctx-open-tab"]')`)) === true)
  check('书签右键菜单有「修改…」', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-ctx-edit"]')`)) === true)

  // 「在新标签页中打开」
  const tabsA = (await tabs()).length
  await click('wb-bm-ctx-open-tab')
  const openTabId = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const t = l.find((x) => x.url === ${JSON.stringify(BM_URL)}); return t ? t.tabId : null })()`, 8000)
  check('「在新标签页中打开」新开标签', (await tabs()).length === tabsA + 1, `n=${(await tabs()).length} expect=${tabsA + 1}`)
  check('新标签 URL = 书签地址', openTabId !== null, String(openTabId))
  await closeTabByUrl(BM_URL)

  // 中键打开书签（达笔 onAuxClick button===1）
  const tabsB = (await tabs()).length
  await evaluate(`(() => {
    const el = Array.from(document.querySelectorAll('[data-testid="wb-bm-item"]')).find((e) => e.textContent.includes('P117甲'))
    if (!el) return false
    el.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1 }))
    return true
  })()`)
  const midTabId = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const t = l.find((x) => x.url === ${JSON.stringify(BM_URL)}); return t ? t.tabId : null })()`, 8000)
  check('中键打开书签 → 新开标签', (await tabs()).length === tabsB + 1, `n=${(await tabs()).length} expect=${tabsB + 1}`)
  check('中键新标签 URL = 书签地址', midTabId !== null, String(midTabId))
  await closeTabByUrl(BM_URL)

  // 「修改…」弹窗
  await ctxOn('wb-bm-item', 'P117甲')
  await sleep(250)
  await click('wb-bm-ctx-edit')
  await sleep(350)
  check('「修改…」打开弹窗', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-edit"]')`)) === true)
  const editTitle = await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-bm-edit-title"]'); return e ? e.value : null })()`)
  const editUrl = await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-bm-edit-url"]'); return e ? e.value : null })()`)
  check('弹窗带出原名称', editTitle === 'P117甲', String(editTitle))
  check('弹窗带出原网址', editUrl === BM_URL, String(editUrl))
  // 非法网址 → 提示 + 不写盘
  await setInput('wb-bm-edit-title', 'P117改')
  await setInput('wb-bm-edit-url', 'javascript:alert(1)')
  await click('wb-bm-edit-save')
  await sleep(350)
  const editHint = await q('[data-testid="wb-bm-edit-hint"]')
  check('非法网址 → 提示文案', editHint === '网址需以 http:// 或 https:// 开头', String(editHint))
  check('非法网址 → 弹窗不关', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-edit"]')`)) === true)
  const bmBad = (await settingsGet()).browserBookmarks
  check('非法网址 → 不写盘', Array.isArray(bmBad) && bmBad.some((b) => b.url === BM_URL && b.title === 'P117甲'), JSON.stringify(bmBad))
  // 合法网址 → 保存
  await setInput('wb-bm-edit-url', BM_URL2)
  await click('wb-bm-edit-save')
  await sleep(400)
  check('保存后弹窗关闭', (await evaluate(`!!document.querySelector('[data-testid="wb-bm-edit"]')`)) === false)
  const bmGood = (await settingsGet()).browserBookmarks
  check('修改写盘（名称 + 网址）', Array.isArray(bmGood) && bmGood.some((b) => b.url === BM_URL2 && b.title === 'P117改'), JSON.stringify(bmGood))

  // 文件夹「打开所有书签(N)」：空文件夹 → 禁用
  const ctxFolder = async () => evaluate(`(() => {
    const el = Array.from(document.querySelectorAll('[data-testid="wb-bm-folder"]')).find((e) => e.getAttribute('title') === 'P117夹')
    if (!el) return false
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 5, clientY: r.top + 5 }))
    return true
  })()`)
  check('文件夹右键可打开菜单', (await ctxFolder()) === true)
  await sleep(300)
  const openAllText = await q('[data-testid="wb-bm-ctx-open-all"]')
  const openAllDisabled = await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-bm-ctx-open-all"]'); return b ? b.disabled : null })()`)
  check('文件夹菜单有「打开所有书签(0)」', openAllText === '打开所有书签(0)', String(openAllText))
  check('空文件夹时「打开所有书签」禁用', openAllDisabled === true, String(openAllDisabled))
  await evaluate(`document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))`)
  await sleep(200)

  // 往文件夹里放一条书签 → N=1 → 可点 → 开新标签
  const bmNext2 = [...(Array.isArray(saveBm) ? saveBm : []), { title: 'P117甲', url: BM_URL2 }, { title: 'P117夹内', url: BM_URL3, folderId: 'p117f1' }]
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserBookmarks: ${JSON.stringify(bmNext2)}, browserBookmarkFolders: ${JSON.stringify(foldersNext)} }); return true })()`)
  await remount()
  check('文件夹右键可打开菜单（含书签后）', (await ctxFolder()) === true)
  await sleep(300)
  const openAllText2 = await q('[data-testid="wb-bm-ctx-open-all"]')
  const openAllDisabled2 = await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-bm-ctx-open-all"]'); return b ? b.disabled : null })()`)
  check('文件夹菜单显示「打开所有书签(1)」', openAllText2 === '打开所有书签(1)', String(openAllText2))
  check('有书签时「打开所有书签」可点', openAllDisabled2 === false, String(openAllDisabled2))
  const tabsC = (await tabs()).length
  await click('wb-bm-ctx-open-all')
  const allTabId = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const t = l.find((x) => x.url === ${JSON.stringify(BM_URL3)}); return t ? t.tabId : null })()`, 8000)
  check('「打开所有书签」开了新标签', (await tabs()).length === tabsC + 1, `n=${(await tabs()).length} expect=${tabsC + 1}`)
  check('新标签 URL = 文件夹内书签', allTabId !== null, String(allTabId))
  await closeTabByUrl(BM_URL3)

  // 还原书签与文件夹
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserBookmarks: ${JSON.stringify(Array.isArray(saveBm) ? saveBm : [])}, browserBookmarkFolders: ${JSON.stringify(Array.isArray(saveFolders) ? saveFolders : [])} }); return true })()`)
  await remount()
  const restoredTitles = await qa('[data-testid="wb-bm-item"]')
  check('书签操作测试后书签已还原', !restoredTitles.some((t) => t.includes('P117')), JSON.stringify(restoredTitles))
  const restoredBm = (await settingsGet()).browserBookmarks
  check('还原后无 P117 测试书签', Array.isArray(restoredBm) && !restoredBm.some((b) => String(b.url).includes('p117')), JSON.stringify(restoredBm))

  /* ---------- 删除浏览数据（第一百一十八阶段，对齐达笔 clear-data 弹窗） ---------- */
  // 第一百一十九阶段前置：把偏好文件复位成缺省 → 「默认勾选」断言不受上一轮跑批残留影响
  const PREFS_FILE = path.join(require('../lib/suite-paths.cjs').USERDATA, 'openclaw', '.openclaw', 'host-clear-data-prefs.json')
  const writePrefs = (obj) => {
    fs.mkdirSync(path.dirname(PREFS_FILE), { recursive: true })
    fs.writeFileSync(PREFS_FILE, `${JSON.stringify(obj, null, 2)}\n`, 'utf8')
  }
  writePrefs({ cache: true, cookies: false, history: true, timeRange: 'all', cookieScope: 'all' })
  // 前提：活动页必须是 http(s) → 弹窗才有「当前网站」范围（达笔同款条件）
  await evaluate(`(async () => { await window.ecclaw.host.navigate(${JSON.stringify(URL_A)}); return true })()`)
  const navToA = await waitFor(`(() => { const i = document.querySelector('[data-testid="wb-url"]'); return i && i.value === ${JSON.stringify(URL_A)} })()`, 8000)
  check('活动页导航到 http 页（为「当前网站」范围铺路）', navToA === true, String(navToA))

  const isChecked = (id) => evaluate(`(() => { const e = document.querySelector('[data-testid="${id}"]'); return e ? e.checked : null })()`)
  const isDisabled = (id) => evaluate(`(() => { const e = document.querySelector('[data-testid="${id}"]'); return e ? e.disabled : null })()`)

  // ① 菜单入口
  await click('wb-more')
  await sleep(400)
  check('工具条菜单出现「删除浏览数据…」入口',
    (await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-menu-clear-data"]'); return b ? b.textContent.includes('删除浏览数据') : false })()`)) === true)
  await click('wb-menu-clear-data')
  await sleep(400)
  check('「删除浏览数据…」打开弹窗', (await evaluate(`!!document.querySelector('[data-testid="wb-clear-data"]')`)) === true)
  check('弹窗标题 = 「删除浏览数据」', (await q('.wb-clear-head')) === '删除浏览数据')

  // ② 时间范围三档（达笔同款 all / 过去 7 天 / 过去 4 周）
  const rangeOpts = await qa('[data-testid="wb-clear-range"] option')
  check('时间范围下拉三档（时间不限 / 过去 7 天 / 过去 4 周）',
    rangeOpts.length === 3 && rangeOpts[0].includes('时间不限') && rangeOpts[1].includes('过去 7 天') && rangeOpts[2].includes('过去 4 周'),
    JSON.stringify(rangeOpts))
  check('时间范围默认 = 时间不限', (await evaluate(`(() => { const s = document.querySelector('[data-testid="wb-clear-range"]'); return s ? s.value : null })()`)) === 'all')

  // ③ 默认勾选（达笔主进程同款：缓存开 / Cookie 关 / 记录开 / 范围不限）
  check('默认勾选「缓存的图片和文件」', (await isChecked('wb-clear-cache')) === true)
  check('默认不勾「Cookie 及其他网站数据」', (await isChecked('wb-clear-cookies')) === false)
  check('默认勾选「浏览记录」', (await isChecked('wb-clear-history')) === true)
  check('默认「删除数据」可点', (await isDisabled('wb-clear-ok')) === false)

  // ④ 全不勾选 → 「删除数据」禁用（达笔同款）
  await click('wb-clear-cache')
  await sleep(250)
  await click('wb-clear-history')
  await sleep(250)
  check('全不勾选 → 「删除数据」禁用', (await isDisabled('wb-clear-ok')) === true)

  // ⑤ 勾 Cookie → 出「所有网站 / 当前网站」范围（达笔同款）
  await click('wb-clear-cookies')
  await sleep(300)
  check('勾 Cookie → 出现「所有网站」范围', (await evaluate(`!!document.querySelector('[data-testid="wb-clear-scope-all"]')`)) === true)
  check('勾 Cookie → 出现「当前网站」范围', (await evaluate(`!!document.querySelector('[data-testid="wb-clear-scope-site"]')`)) === true)
  const scopeSiteText = await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-clear-scope-site"]'); if (!e) return null; const lb = e.closest('label'); return lb ? lb.textContent.trim() : null })()`)
  check('「当前网站」带出站点名', typeof scopeSiteText === 'string' && scopeSiteText.includes('仅清除') && scopeSiteText.includes('127.0.0.1'), String(scopeSiteText))
  await click('wb-clear-scope-site')
  await sleep(250)
  check('「当前网站」可选中', (await isChecked('wb-clear-scope-site')) === true)
  await click('wb-clear-cookies')
  await sleep(300)
  check('取消勾 Cookie → 范围选项收起', (await evaluate(`!!document.querySelector('[data-testid="wb-clear-scope-all"]')`)) === false)

  // ⑥ 取消 → 弹窗关闭
  await click('wb-clear-cancel')
  await sleep(300)
  check('「取消」关闭弹窗', (await evaluate(`!!document.querySelector('[data-testid="wb-clear-data"]')`)) === false)

  // ⑦ 快捷键 Ctrl+Shift+Delete 重开（达笔同族键）
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', ctrlKey: true, shiftKey: true, bubbles: true }))`)
  await sleep(400)
  check('Ctrl+Shift+Delete 打开弹窗', (await evaluate(`!!document.querySelector('[data-testid="wb-clear-data"]')`)) === true)
  check('重开后恢复默认勾选',
    (await isChecked('wb-clear-cache')) === true && (await isChecked('wb-clear-history')) === true && (await isChecked('wb-clear-cookies')) === false)

  // ⑧ IPC 契约通（全不勾选 = 无事可做 → 不动任何真实数据）
  const noop = await evaluate(`(async () => { const r = await window.ecclaw.host.clearData({ cache: false, cookies: false, history: false, passwords: false, cookieScope: 'all', cookieSite: null, timeRange: 'all' }); return r })()`)
  check('clearData IPC 通（渲染 → preload → 主进程 全链）',
    !!noop && noop.ok === true && !!noop.cleared && noop.cleared.cache === 0 && noop.cleared.cookies === 0 && noop.cleared.history === 0,
    JSON.stringify(noop))
  check('非法 timeRange 被归一（不抛）',
    (await evaluate(`(async () => { try { const r = await window.ecclaw.host.clearData({ cache: false, cookies: false, history: false, passwords: false, cookieScope: 'all', cookieSite: null, timeRange: 'evil' }); return !!(r && r.ok) } catch (e) { return false } })()`)) === true)
  // fail-closed：勾了「当前网站」却拿不到站点 → 报错，**绝不退化成「清所有网站」**（此处不真清任何 Cookie）
  const siteScopeBroken = await evaluate(`(async () => { try { await window.ecclaw.host.clearData({ cache: false, cookies: true, history: false, passwords: false, cookieScope: 'current-site', cookieSite: null, timeRange: 'all' }); return 'resolved' } catch (e) { return 'rejected:' + String((e && e.message) || e) } })()`)
  check('「当前网站」缺站点 → fail-closed 报错（不清所有 Cookie）',
    typeof siteScopeBroken === 'string' && siteScopeBroken.startsWith('rejected:'), String(siteScopeBroken))

  // ⑨ 真提交一次：只清「缓存的图片和文件」（缓存可再生；**Cookie / 浏览记录一律不碰**，避免踢登录态 / 删用户历史）
  await click('wb-clear-history')
  await sleep(250)
  check('只勾缓存时「删除数据」可点', (await isDisabled('wb-clear-ok')) === false)
  await click('wb-clear-ok')
  const closed = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-clear-data"]'); return e ? false : true })()`, 15000)
  check('清完缓存 → 弹窗关闭', closed === true, String(closed))
  check('清缓存无报错', (await evaluate(`!!document.querySelector('[data-testid="wb-clear-error"]')`)) === false)

  /* ---------- 清理数据偏好持久化（第一百一十九阶段，对齐达笔 browser-clear-data-prefs.json） ---------- */
  const openClearByKey = async () => {
    await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', ctrlKey: true, shiftKey: true, bubbles: true }))`)
    await waitFor(`!!document.querySelector('[data-testid="wb-clear-data"]')`, 8000)
  }
  const rangeValue = () => evaluate(`(() => { const s = document.querySelector('[data-testid="wb-clear-range"]'); return s ? s.value : null })()`)

  // ① 写路径：⑨ 那次「只清缓存」应已把偏好落盘（达笔 clearDataPrefs.set 同款：执行前落盘）
  let savedPrefs = null
  try { savedPrefs = JSON.parse(fs.readFileSync(PREFS_FILE, 'utf8')) } catch (e) { savedPrefs = null }
  check('清理后偏好已落盘（缓存开 / Cookie 关 / 记录关 / 时间不限 / 所有网站）',
    !!savedPrefs && savedPrefs.cache === true && savedPrefs.cookies === false && savedPrefs.history === false && savedPrefs.timeRange === 'all' && savedPrefs.cookieScope === 'all',
    JSON.stringify(savedPrefs))
  check('偏好只落五个字段（不落 passwords / cookieSite）',
    !!savedPrefs && savedPrefs.passwords === undefined && savedPrefs.cookieSite === undefined,
    JSON.stringify(savedPrefs))

  // ② 读路径：重开弹窗 → 预填上次的选择（浏览记录未勾选 ≠ 缺省 → 证明来自偏好文件）
  await openClearByKey()
  const restoredHistory = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-clear-history"]'); return e ? (e.checked === false) : false })()`, 6000)
  check('重开弹窗按偏好预填：浏览记录未勾选', restoredHistory === true, String(restoredHistory))
  check('重开弹窗按偏好预填：缓存仍勾选', (await isChecked('wb-clear-cache')) === true)
  await click('wb-clear-cancel')
  await sleep(300)

  // ③ 取消不写偏好（达笔同款：只有点「删除数据」才落盘）
  writePrefs({ cache: true, cookies: false, history: false, timeRange: 'last-7d', cookieScope: 'all' })
  await openClearByKey()
  const restoredRange = await waitFor(`(() => { const s = document.querySelector('[data-testid="wb-clear-range"]'); return s ? (s.value === 'last-7d') : false })()`, 6000)
  check('重开弹窗按偏好预填：时间范围 = 过去 7 天', restoredRange === true, String(restoredRange))
  await click('wb-clear-cancel')
  await sleep(300)
  let afterCancel = null
  try { afterCancel = JSON.parse(fs.readFileSync(PREFS_FILE, 'utf8')) } catch (e) { afterCancel = null }
  check('取消弹窗不写偏好文件（达笔同款）',
    !!afterCancel && afterCancel.timeRange === 'last-7d', JSON.stringify(afterCancel))

  // ④ 偏好文件坏了 → 回落缺省（达笔 isValidPrefs 同款：不抛、回缺省）
  fs.writeFileSync(PREFS_FILE, '{ not json at all', 'utf8')
  await openClearByKey()
  const fallbackRange = await waitFor(`(() => { const s = document.querySelector('[data-testid="wb-clear-range"]'); return s ? (s.value === 'all') : false })()`, 6000)
  check('偏好文件坏了 → 回落缺省（时间范围 = 时间不限）', fallbackRange === true, String(fallbackRange))
  check('偏好文件坏了 → 回落缺省（浏览记录勾选）', (await isChecked('wb-clear-history')) === true)
  await click('wb-clear-cancel')
  await sleep(300)

  // ⑤ 复原：偏好文件写回缺省（下一轮跑批从干净状态开始）
  writePrefs({ cache: true, cookies: false, history: true, timeRange: 'all', cookieScope: 'all' })
  await openClearByKey()
  const finalDefaults = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-clear-history"]'); return e ? (e.checked === true) : false })()`, 6000)
  check('复原后重开弹窗 = 缺省勾选', finalDefaults === true && (await rangeValue()) === 'all')
  await click('wb-clear-cancel')
  await sleep(300)

  /* ---------- 标签页右键菜单（第一百二十阶段，对齐达笔 browser-ctx-menu） ---------- */
  // 准备：两个标签页（用真实地址，about:blank 无「复制」语义）
  await evaluate(`(async () => { await window.ecclaw.host.openTab('http://127.0.0.1:8898/'); await window.ecclaw.host.openTab('http://127.0.0.1:8898/'); })()`)
  await sleep(600)
  const p120List = await tabs()
  const p120A = p120List[p120List.length - 2]
  const p120B = p120List[p120List.length - 1]
  check('准备出两个待测标签页', !!p120A && !!p120B, JSON.stringify([p120A && p120A.tabId, p120B && p120B.tabId]))

  // ① 右键某个标签页 → 菜单出现，动作位与达笔一致
  await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${p120A.tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
  const p120Menu = await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx"]')`, 4000)
  check('右键标签页弹出右键菜单', p120Menu === true, String(p120Menu))
  const p120Items = await qa('[data-testid^="wb-tab-ctx-"]')
  // 第一百四十一阶段：达笔 browser-ctx-menu 末尾固定带 toggle-tab-position 项（两种右键分支都出现）
  // 第一百四十二阶段：标签分组动作位插在「关闭右侧标签页」之后、「标签页位置」之前
  //   → 标签分支变成 9 项（无分组：「添加到新分组」）/ 10 项（已在组里：多一项「从分组中移除」）
  //   → 「添加到分组」按钮内含箭头 span，故用 startsWith 判，别用等值
  const p120GroupItem = (p120Items[7] || '').trim()
  check('右键菜单动作位齐备（重新加载/复制/固定标签页/静音标签页/关闭标签页/关闭其他标签页/关闭右侧标签页 + 分组动作位 + 标签页位置）',
    (p120Items.length === 9 || p120Items.length === 10) &&
    p120Items[0] === '重新加载' && p120Items[1] === '复制' && p120Items[2] === '固定标签页' && p120Items[3] === '静音标签页' && p120Items[4] === '关闭标签页' && p120Items[5] === '关闭其他标签页' && p120Items[6] === '关闭右侧标签页' &&
    (p120GroupItem === '添加到新分组' || p120GroupItem.startsWith('添加到分组')) &&
    /^(垂直|水平)显示标签页$/.test((p120Items[p120Items.length - 1] || '').trim()),
    JSON.stringify(p120Items))

  // ② 固定标签页（达笔 setPinned：只打标记，不改顺序）
  await click('wb-tab-ctx-pin')
  await sleep(400)
  const p120Pinned = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const t = l.find(x => x.tabId === ${p120A.tabId}); return t ? t.pinned === true : false })()`, 5000)
  check('固定标签页：主进程状态 pinned = true', p120Pinned === true, String(p120Pinned))
  check('固定标签页：标签条出现固定标记', (await evaluate(`!!document.querySelector('[data-testid="wb-tab-pinned-${p120A.tabId}"]')`)) === true)
  await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${p120A.tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
  await sleep(300)
  check('已固定的标签页菜单文案 = 取消固定', (await q('[data-testid="wb-tab-ctx-pin"]')) === '取消固定')

  // ③ 静音标签页（达笔 setMuted）
  await click('wb-tab-ctx-mute')
  await sleep(400)
  const p120Muted = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const t = l.find(x => x.tabId === ${p120A.tabId}); return t ? t.muted === true : false })()`, 5000)
  check('静音标签页：主进程状态 muted = true', p120Muted === true, String(p120Muted))
  check('静音标签页：标签条出现静音标记', (await evaluate(`!!document.querySelector('[data-testid="wb-tab-muted-${p120A.tabId}"]')`)) === true)

  // ④ 复制标签页（同地址新开一页）
  const p120BeforeList = await tabs()
  const p120Before = p120BeforeList.length
  const p120BeforeSame = p120BeforeList.filter((t) => t.url === p120A.url).length
  await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${p120A.tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
  await sleep(300)
  await click('wb-tab-ctx-duplicate')
  await sleep(600)
  const p120After = await tabs()
  const p120AfterSame = p120After.filter((t) => t.url === p120A.url).length
  check('复制标签页：标签数 +1 且同地址页 +1',
    p120After.length === p120Before + 1 && p120AfterSame === p120BeforeSame + 1,
    JSON.stringify({ before: p120Before, after: p120After.length, sameBefore: p120BeforeSame, sameAfter: p120AfterSame }))

  // ⑤ 关闭其他标签页（达笔口径：除目标页外全关）
  await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${p120A.tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
  await sleep(300)
  await click('wb-tab-ctx-close-others')
  await sleep(900)
  const p120Left = await tabs()
  check('关闭其他标签页：只剩目标页', p120Left.length === 1 && p120Left[0].tabId === p120A.tabId, JSON.stringify(p120Left.map((t) => t.tabId)))

  // ⑥ 标签条空白处右键 → 新建 / 恢复关闭的标签页
  await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tabs"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 400, clientY: 60 })); return true })()`)
  const p120BarMenu = await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx-new"]')`, 4000)
  check('标签条空白处右键 → 弹出「新建标签页 / 重新打开关闭的标签页」', p120BarMenu === true, String(p120BarMenu))
  const p120BarItems = await qa('[data-testid^="wb-tab-ctx-"]')
  // 达笔 browser-ctx-menu：toggle-tab-position 项在「标签条空白处」分支同样出现
  check('空白处菜单项齐备（新建标签页/重新打开关闭的标签页 + 标签页位置）',
    p120BarItems.length === 3 && p120BarItems[0] === '新建标签页' && p120BarItems[1] === '重新打开关闭的标签页' && /^(垂直|水平)显示标签页$/.test(p120BarItems[2]),
    JSON.stringify(p120BarItems))

  /* ---------- 历史记录面板（第一百二十一阶段，对齐达笔 browser-history 页） ---------- */
  // 准备：开一个真实地址的标签页 → 导航会记一条历史
  await evaluate(`(async () => { await window.ecclaw.host.openTab('http://127.0.0.1:8898/') })()`)
  await sleep(1500)

  // ① Ctrl+H 打开面板
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', ctrlKey: true, bubbles: true }))`)
  const p121Open = await waitFor(`!!document.querySelector('[data-testid="wb-history"]')`, 6000)
  check('Ctrl+H 打开历史记录面板', p121Open === true, String(p121Open))
  check('面板标题 = 历史记录', (await q('[data-testid="wb-history"] .wb-history-title')) === '历史记录')
  check('搜索框 placeholder = 搜索历史记录',
    (await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-history-search"]'); return i ? i.placeholder : null })()`)) === '搜索历史记录')
  check('左栏两项（历史记录 / 删除浏览数据）',
    JSON.stringify(await qa('.wb-history-rail-item')) === JSON.stringify(['历史记录', '删除浏览数据']),
    JSON.stringify(await qa('.wb-history-rail-item')))

  // ② 行内容：时间 HH:mm + 域名 + AI 标记数与契约一致
  await waitFor(`document.querySelectorAll('[data-testid="wb-history-row"]').length > 0`, 8000)
  const p121Rows = await qa('[data-testid="wb-history-row"]')
  check('有历史行', p121Rows.length > 0, String(p121Rows.length))
  const p121Times = await qa('[data-testid="wb-history-time"]')
  check('行时间格式 HH:mm', p121Times.length > 0 && p121Times.every((t) => /^\d{2}:\d{2}$/.test(t)), JSON.stringify(p121Times.slice(0, 3)))
  const p121Domains = await qa('[data-testid="wb-history-domain"]')
  check('行有域名', p121Domains.length > 0 && p121Domains.every((d) => d.length > 0), JSON.stringify(p121Domains.slice(0, 3)))
  const p121AiShown = (await evaluate(`Array.from(document.querySelectorAll('[data-testid="wb-history-ai"]')).length`))
  const p121AiExpect = (await evaluate(`(async () => { const l = await window.ecclaw.host.historyList(); return l.filter((x) => x.hasAgentVisit).length })()`))
  check('AI 标记数与契约一致', p121AiShown === p121AiExpect, `${p121AiShown} vs ${p121AiExpect}`)

  // ③ 搜索无命中 → 空态
  const setHistorySearch = (v) => evaluate(`(() => {
    const i = document.querySelector('[data-testid="wb-history-search"]')
    if (!i) return false
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(i, ${JSON.stringify(v)})
    i.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  })()`)
  await setHistorySearch('zzz-查不到的关键词-zzz')
  await sleep(700)
  const p121Empty = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-history-empty"]'); return e ? e.textContent : null })()`, 6000)
  check('搜索无命中 → 空态「没有匹配的历史记录」', p121Empty === '没有匹配的历史记录', String(p121Empty))

  // ④ 清空搜索 → 行回来
  await setHistorySearch('')
  await sleep(700)
  check('清空搜索 → 历史行回来', (await qa('[data-testid="wb-history-row"]')).length > 0)

  // ⑤ 勾选一行 → 出现「删除（1）」
  await evaluate(`(() => { const c = document.querySelector('[data-testid="wb-history-check"]'); if (!c) return false; c.click(); return true })()`)
  await sleep(400)
  const p121DelBtn = await q('[data-testid="wb-history-del-selected"]')
  check('勾选一行 → 出现「删除（1）」', p121DelBtn === '删除（1）', String(p121DelBtn))

  // ⑥ 批量删除确认框（达笔文案）+ 取消不删
  await click('wb-history-del-selected')
  const p121Confirm = await waitFor(`!!document.querySelector('[data-testid="wb-history-confirm"]')`, 4000)
  check('批量删除弹出确认框', p121Confirm === true, String(p121Confirm))
  const p121ConfirmText = await q('[data-testid="wb-history-confirm"] .wb-history-dialog-desc')
  check('确认框文案 = 确定要删除选中的 1 条历史记录吗？此操作无法撤销。',
    p121ConfirmText === '确定要删除选中的 1 条历史记录吗？此操作无法撤销。', String(p121ConfirmText))
  await click('wb-history-confirm-cancel')
  await sleep(400)
  check('取消 → 确认框关闭', (await evaluate(`!!document.querySelector('[data-testid="wb-history-confirm"]')`)) === false)

  // ⑦ 行尾删除按钮 → 该地址从历史里消失
  const p121FirstUrl = await evaluate(`(() => { const r = document.querySelector('[data-testid="wb-history-row"]'); return r ? r.getAttribute('data-url') : null })()`)
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-history-del-row"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(1000)
  const p121Gone = await evaluate(`(async () => { const l = await window.ecclaw.host.historyList(); return !l.some((x) => x.url === ${JSON.stringify(p121FirstUrl)}) })()`)
  check('行删除 → 该地址从历史里消失', p121Gone === true, String(p121FirstUrl))

  // ⑧ 勾选两行 → 批量删除 → 确认 → 条目 -2
  await evaluate(`(() => { const c = document.querySelector('[data-testid="wb-history-check"]'); if (!c) return false; c.click(); return true })()`)
  await sleep(400)
  await evaluate(`(() => { const cs = document.querySelectorAll('[data-testid="wb-history-check"]'); if (cs.length < 2) return false; cs[1].click(); return true })()`)
  await sleep(400)
  check('勾选两行 → 「删除（2）」', (await q('[data-testid="wb-history-del-selected"]')) === '删除（2）', String(await q('[data-testid="wb-history-del-selected"]')))
  const p121Before = (await evaluate(`(async () => (await window.ecclaw.host.historyList()).length)()`))
  await click('wb-history-del-selected')
  await sleep(300)
  await click('wb-history-confirm-ok')
  await sleep(1000)
  const p121After = (await evaluate(`(async () => (await window.ecclaw.host.historyList()).length)()`))
  check('批量删除 → 历史条目 -2', p121After === p121Before - 2, `${p121Before} → ${p121After}`)

  // ⑨ 点标题 → 面板关闭 + 当前页导航到该地址
  const p121TitleUrl = await evaluate(`(() => { const r = document.querySelector('[data-testid="wb-history-row"]'); return r ? r.getAttribute('data-url') : null })()`)
  await evaluate(`(() => { const t = document.querySelector('[data-testid="wb-history-title"]'); if (!t) return false; t.click(); return true })()`)
  await sleep(1500)
  check('点标题 → 面板关闭', (await evaluate(`!!document.querySelector('[data-testid="wb-history"]')`)) === false)
  const p121Active = await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const a = l.find((x) => x.active); return a ? a.url : null })()`, 8000)
  check('点标题 → 当前页导航到该地址', p121Active === p121TitleUrl, `${p121Active} vs ${p121TitleUrl}`)

  // ⑩ 菜单入口 + 关闭按钮
  await click('wb-more')
  await sleep(400)
  check('菜单里有「历史记录…（Ctrl+H）」', (await q('[data-testid="wb-menu-history"]')) === '历史记录…（Ctrl+H）', String(await q('[data-testid="wb-menu-history"]')))
  await click('wb-menu-history')
  const p121Open2 = await waitFor(`!!document.querySelector('[data-testid="wb-history"]')`, 5000)
  check('菜单点「历史记录…」→ 面板打开', p121Open2 === true, String(p121Open2))
  await click('wb-history-close')
  await sleep(400)
  check('关闭按钮 → 面板关闭', (await evaluate(`!!document.querySelector('[data-testid="wb-history"]')`)) === false)

  /* ---------- 下载内容页（第一百二十二阶段，对齐达笔 browser-downloads 页） ---------- */
  const DL_DIR = process.env.ECCLAW_DOWNLOADS_DIR || ''
  // 文件名带运行戳：下载目录里可能留着上一轮的文件 → 同名去重会递增成 (2)/(3)，
  // 那样文件名搜索/高亮断言与「(1) 递增」断言都会假红。每轮用独立基名，断言可钉死。
  const DL_NAME = `phase122-dl-${Date.now()}.bin`
  const DL_BASE = DL_NAME.replace(/\.bin$/, '')
  const dlIpc = () => evaluate(`(async () => (await window.ecclaw.host.downloadsList()))()`)
  // 基线清零：面板断言从空态起算
  await evaluate(`(async () => { const l = await window.ecclaw.host.downloadsList(); const ids = l.map((r) => r.id); if (ids.length) await window.ecclaw.host.downloadsRemove(ids); return ids.length })()`)

  // ① 菜单入口打开面板（沙箱 OS 级真按键测不到 → 走菜单点击；Ctrl+J 由自测 C 段静态 grep 兜底）
  await click('wb-more')
  await sleep(400)
  await click('wb-menu-downloads')
  const p122Open = await waitFor(`!!document.querySelector('[data-testid="wb-dl"]')`, 5000)
  check('菜单「下载内容…」打开面板', p122Open === true, String(p122Open))
  check('面板标题 = 下载内容', (await q('[data-testid="wb-dl"] .wb-dl-title')) === '下载内容')
  check('搜索 placeholder', (await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-dl-search"]'); return i ? i.placeholder : null })()`)) === '搜索下载内容')
  const p122Empty0 = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-dl-empty"]'); return e ? e.textContent : null })()`, 5000)
  check('清零后空态 = 暂无下载内容', p122Empty0 === '暂无下载内容', String(p122Empty0))

  // ② 触发真实下载（页面内 attachment 链接 → will-download），面板开着走实时事件路径
  await evaluate(`(async () => { await window.ecclaw.host.navigate(${JSON.stringify(`http://127.0.0.1:${PORT}/dlpage?name=${DL_NAME}`)}) })()`)
  const p122Row = await waitFor(`!!document.querySelector('[data-testid="wb-dl-row"]')`, 10000)
  check('下载行实时出现（事件路径）', p122Row === true, String(p122Row))
  const p122Done = await waitFor(`!!document.querySelector('[data-testid="wb-dl-row"][data-dl-state="completed"]')`, 15000)
  check('行进入 completed', p122Done === true, String(p122Done))
  const p122Status = await q('[data-testid="wb-dl-status"]')
  check('状态文案含「已完成」+ 大小', p122Status && p122Status.includes('已完成') && p122Status.includes('200 KB'), String(p122Status))
  const p122Domain = await q('[data-testid="wb-dl-domain"]')
  check('「来自 127.0.0.1」域名行', p122Domain && p122Domain.includes('来自 127.0.0.1'), String(p122Domain))
  const dlList1 = await dlIpc()
  const dlRec1 = (dlList1 || [])[0] || {}
  check('savePath 指向下载目录', DL_DIR ? String(dlRec1.savePath).replace(/\\/g, '/').toLowerCase().startsWith(DL_DIR.replace(/\\/g, '/').toLowerCase()) : String(dlRec1.savePath).length > 0, dlRec1.savePath)
  check('文件真实落盘', DL_DIR ? fs.existsSync(dlRec1.savePath) : fs.existsSync(String(dlRec1.savePath || '')))
  check('completed 行有「在文件夹中显示」钮（不点）', (await evaluate(`!!document.querySelector('[data-testid="wb-dl-reveal"]')`)) === true)
  check('completed 行文件名可打开锚点（不点）', (await evaluate(`!!document.querySelector('[data-testid="wb-dl-open"]')`)) === true)
  const p122Time = await q('[data-testid="wb-dl-time"]')
  check('行时间 HH:mm', /^\d{2}:\d{2}$/.test(String(p122Time)), String(p122Time))

  // ③ 搜索过滤 + 高亮
  await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-dl-search"]'); if (!i) return false; const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, ${JSON.stringify(DL_NAME)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
  await sleep(600)
  check('搜索命中行', (await qa('[data-testid="wb-dl-row"]')).length >= 1)
  check('命中片段有 <mark>', (await evaluate(`(() => { const n = document.querySelector('[data-testid="wb-dl-name"]'); return n ? n.querySelectorAll('mark').length : 0 })()`)) >= 1)
  await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-dl-search"]'); if (!i) return false; const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, 'zzz-nomatch'); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
  await sleep(600)
  const p122NoHit = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-dl-empty"]'); return e ? e.textContent : null })()`, 5000)
  check('未命中空态文案', p122NoHit === '没有匹配的下载内容', String(p122NoHit))
  await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-dl-search"]'); if (!i) return false; const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, ''); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
  await sleep(600)

  // ④ 同名去重：再下一发 → (1) 递增文件名（重新载入发起页 → 重置「多次自动下载」限额）
  await evaluate(`(async () => { await window.ecclaw.host.navigate(${JSON.stringify(`http://127.0.0.1:${PORT}/dlpage?name=${DL_NAME}&n=2`)}); await new Promise((r) => setTimeout(r, 300)); })()`)
  const p122Dup = await waitFor(`(async () => { const l = await window.ecclaw.host.downloadsList(); return l.length === 2 && l.some((r) => r.filename === ${JSON.stringify(DL_BASE + ' (1).bin')}) })()`, 15000)
  check('同名去重 (1) 递增', p122Dup === true, String(p122Dup))

  // ⑤ 行移除（不删文件）
  const p122Rem = await evaluate(`(async () => { const b = document.querySelector('[data-testid="wb-dl-remove"]'); if (!b) return false; b.click(); await new Promise((r) => setTimeout(r, 700)); const l = await window.ecclaw.host.downloadsList(); return l.length === 1 })()`)
  check('✕ 行移除 → 记录减一', p122Rem === true, String(p122Rem))

  // ⑥ 全部清除（确认弹窗；文件保留）
  await click('wb-dl-clear-all')
  const p122Confirm = await waitFor(`!!document.querySelector('[data-testid="wb-dl-confirm"]')`, 4000)
  check('全部清除弹确认框', p122Confirm === true)
  const p122ConfirmText = await q('[data-testid="wb-dl-confirm"] .wb-dl-dialog-desc')
  check('确认文案「不会删除已下载的文件」', p122ConfirmText && p122ConfirmText.includes('不会删除已下载的文件'), String(p122ConfirmText))
  const keepPath = (await dlIpc())[0]?.savePath || ''
  await click('wb-dl-confirm-ok')
  const p122Cleared = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-dl-empty"]'); return e && e.textContent === '暂无下载内容' })()`, 5000)
  check('清除后空态复位', p122Cleared === true)
  check('清除不删文件（文件仍在）', keepPath ? fs.existsSync(keepPath) : !!DL_DIR === false)

  // ⑦ Esc 关面板（渲染层 window keydown，同 phase121 打法）
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'j', ctrlKey: true, bubbles: true }))`)
  const p122Reopen = await waitFor(`!!document.querySelector('[data-testid="wb-dl"]')`, 5000)
  check('Ctrl+J 键位挂窗可用', p122Reopen === true, String(p122Reopen))
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`)
  await sleep(500)
  check('Esc 关闭下载面板', (await evaluate(`!!document.querySelector('[data-testid="wb-dl"]')`)) === false)

  /* ---------- 标签分组（第一百四十二阶段，对齐达笔 browser-group-panel / browser-group-chip） ---------- */
  // 达笔口径：
  //   - 右键标签：无分组 →「添加到新分组」；有分组 →「添加到分组 ›」子菜单；已在组里 →「从分组中移除」
  //   - 标签条出现分组徽标（.tab-group-chip / [data-group-chip]），组内标签 class = tab in-group group-<color>
  //   - 点徽标 → 分组面板：改名（缺省「未命名分组」）/ 9 色 / 折叠展开 / 组内加页 / 关闭分组 / 取消分组 / 删除分组
  //   - 取消分组、删除分组走确认弹层（group-confirm-overlay）
  //   - 关闭分组 → 组内标签全关，整组进「最近关闭」，可恢复整组
  // 环境净化：历史中断轮次可能把分组残留在 settings（浅合并删不掉键）→
  // 本段前置条件是「无分组」（ctx 菜单才出「添加到新分组」），先删净遗留分组，保证每轮自洽。
  {
    for (let guard = 0; guard < 12; guard += 1) {
      const gid = await evaluate(`(() => { const c = document.querySelector('[data-group-chip]'); return c ? c.getAttribute('data-group-chip') : null })()`)
      if (!gid) break
      await click(`wb-group-chip-${gid}`)
      if ((await waitFor(`!!document.querySelector('[data-testid="wb-group-panel"]')`, 3000)) !== true) break
      await click('wb-group-delete')
      await sleep(250)
      if ((await waitFor(`!!document.querySelector('[data-testid="wb-group-confirm-ok"]')`, 2500)) === true) {
        await click('wb-group-confirm-ok')
      }
      await sleep(500)
    }
    check('环境净化：遗留分组已清空',
      (await evaluate(`document.querySelectorAll('[data-group-chip]').length`)) === 0,
      String(await evaluate(`document.querySelectorAll('[data-group-chip]').length`)))
  }
  // 准备：开两个确定性标签页（套件自带本地小站 /a 与 /b）
  await evaluate(`(async () => { await window.ecclaw.host.openTab('http://127.0.0.1:${PORT}/a'); await window.ecclaw.host.openTab('http://127.0.0.1:${PORT}/b'); })()`)
  await sleep(1000)
  const p142List = await tabs()
  const p142A = p142List[p142List.length - 2]
  const p142B = p142List[p142List.length - 1]
  check('准备出两个待分组标签页', !!p142A && !!p142B, JSON.stringify([p142A && p142A.tabId, p142B && p142B.tabId]))

  /** 右键某个标签 → 等菜单出现 */
  const p142Ctx = async (tabId) => {
    await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
    return await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx"]')`, 4000)
  }
  /** 打开「更多」菜单（wb-more 是开关，先看菜单在不在，不在再点） */
  const p142OpenMore = async () => {
    for (let i = 0; i < 3; i++) {
      if (await evaluate(`!!document.querySelector('[data-testid="wb-menu-search"]')`)) return true
      await click('wb-more')
      await sleep(400)
    }
    return await evaluate(`!!document.querySelector('[data-testid="wb-menu-search"]')`)
  }

  // 第一百四十四阶段：先记下用户原有的分组设置
  // （settings 是浅合并 → 键删不掉 → 套件收尾只能原样写回原值）
  const p144OrigGroups = (await settingsGet()).browserTabGroups
  // ① 右键标签 → 无分组时菜单出现「添加到新分组」
  await p142Ctx(p142A.tabId)
  check('右键标签页弹出右键菜单（分组用例）',
    (await evaluate(`!!document.querySelector('[data-testid="wb-tab-ctx"]')`)) === true)
  check('无分组时菜单出现「添加到新分组」',
    (await q('[data-testid="wb-tab-ctx-group-create"]')) === '添加到新分组',
    String(await q('[data-testid="wb-tab-ctx-group-create"]')))

  // ② 点它 → 标签条出现分组徽标，组内标签带 in-group
  await click('wb-tab-ctx-group-create')
  await sleep(700)
  const p142Gid = await evaluate(`(() => { const c = document.querySelector('[data-group-chip]'); return c ? c.getAttribute('data-group-chip') : null })()`)
  check('新建分组 → 标签条出现分组徽标', !!p142Gid, String(p142Gid))
  check('组内标签带 in-group 类',
    (await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${p142A.tabId}"]'); return e ? e.className.includes('in-group') : false })()`)) === true)
  check('徽标计数 = 1',
    (await q(`[data-testid="wb-group-chip-${p142Gid}"] .wb-group-count`)) === '1',
    String(await q(`[data-testid="wb-group-chip-${p142Gid}"] .wb-group-count`)))

  // ③ 点徽标 → 分组面板（名称输入 + 9 色）
  await click(`wb-group-chip-${p142Gid}`)
  const p142Panel = await waitFor(`!!document.querySelector('[data-testid="wb-group-panel"]')`, 4000)
  check('点徽标 → 分组面板打开', p142Panel === true, String(p142Panel))
  check('面板有名称输入（placeholder=为分组命名）',
    (await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-group-name"]'); return i ? i.placeholder : null })()`)) === '为分组命名')
  check('面板有 9 个颜色按钮（达笔 9 色）',
    (await evaluate(`document.querySelectorAll('[data-testid^="wb-group-color-"]').length`)) === 9)

  // ④ 改名 → 徽标文案更新
  await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-group-name"]'); if (!i) return false; const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, '工作'); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
  await sleep(500)
  check('改名后徽标显示新名',
    (await q(`[data-testid="wb-group-chip-${p142Gid}"] .wb-group-name`)) === '工作',
    String(await q(`[data-testid="wb-group-chip-${p142Gid}"] .wb-group-name`)))

  // ⑤ 选色 → 徽标换色 + 颜色按钮 aria-pressed
  await click('wb-group-color-blue')
  await sleep(500)
  check('选色后徽标 class 含 group-blue',
    (await evaluate(`(() => { const c = document.querySelector('[data-testid="wb-group-chip-${p142Gid}"]'); return c ? c.className.includes('group-blue') : false })()`)) === true)

  /* ---------- 分组跨重启持久化（第一百四十四阶段）：写回 settings ---------- */
  // 口径：分组定义 + 归属条目落到 settings 顶层扁平键 browserTabGroups（不改 IPC 契约）
  const p144Saved = await waitFor(`(async () => {
    const s = await window.ecclaw.settings.get()
    const g = s.browserTabGroups
    if (!g || !Array.isArray(g.groups) || !Array.isArray(g.entries)) return null
    const hit = g.groups.find((x) => x.id === ${JSON.stringify(p142Gid)})
    if (!hit || hit.name !== '工作' || hit.color !== 'blue') return null
    return g
  })()`, 12000)
  check('分组状态写进 settings（顶层扁平键 browserTabGroups）', !!p144Saved,
    p144Saved ? `groups=${p144Saved.groups.length} entries=${p144Saved.entries.length}` : '未落盘')
  if (p144Saved) {
    const p144G = p144Saved.groups.find((g) => g.id === p142Gid)
    check('落盘分组定义保留名称与颜色', !!p144G && p144G.name === '工作' && p144G.color === 'blue',
      JSON.stringify(p144G))
    check('落盘条目用「partition+url」派生键（含分隔符）',
      p144Saved.entries.every((e) => typeof e.key === 'string' && e.key.includes('\u0000')),
      JSON.stringify(p144Saved.entries))
    check('落盘条目指向存在的分组',
      p144Saved.entries.every((e) => p144Saved.groups.some((g) => g.id === e.groupId)),
      JSON.stringify(p144Saved.entries))
    check('落盘含本组归属条目', p144Saved.entries.some((e) => e.groupId === p142Gid),
      JSON.stringify(p144Saved.entries.filter((e) => e.groupId === p142Gid)))
    check('落盘版本号 = 1', p144Saved.version === 1, String(p144Saved.version))
  }

  check('选中的颜色按钮 aria-pressed=true',
    (await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-group-color-blue"]'); return b ? b.getAttribute('aria-pressed') : null })()`)) === 'true')

  // ⑥ 折叠 → 组内标签收起（计数保留）；展开 → 回来
  await click('wb-group-collapse')
  await sleep(600)
  check('折叠分组 → 组内标签不再渲染',
    (await evaluate(`!!document.querySelector('[data-testid="wb-tab-${p142A.tabId}"]')`)) === false)
  check('折叠后徽标计数仍保留',
    (await q(`[data-testid="wb-group-chip-${p142Gid}"] .wb-group-count`)) === '1')
  await click(`wb-group-chip-${p142Gid}`)
  await sleep(400)
  check('折叠后动作位文案 = 展开分组',
    (await q('[data-testid="wb-group-collapse"]')) === '展开分组',
    String(await q('[data-testid="wb-group-collapse"]')))
  await click('wb-group-collapse')
  await sleep(600)
  check('展开分组 → 组内标签回来',
    (await evaluate(`!!document.querySelector('[data-testid="wb-tab-${p142A.tabId}"]')`)) === true)

  // ⑦ 第二个标签经「添加到分组 ›」子菜单入组
  await p142Ctx(p142B.tabId)
  const p142AddItem = (await q('[data-testid="wb-tab-ctx-group-add"]')) || ''
  check('有分组后菜单出现「添加到分组 ›」', p142AddItem.trim().startsWith('添加到分组'), p142AddItem)
  await click('wb-tab-ctx-group-add')
  const p142Sub = await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx-group-submenu"]')`, 4000)
  check('「添加到分组」展开子菜单', p142Sub === true, String(p142Sub))
  await click(`wb-tab-ctx-group-add-${p142Gid}`)
  await sleep(700)
  check('入组后徽标计数 = 2',
    (await q(`[data-testid="wb-group-chip-${p142Gid}"] .wb-group-count`)) === '2',
    String(await q(`[data-testid="wb-group-chip-${p142Gid}"] .wb-group-count`)))
  check('第二个标签带 in-group + group-blue',
    (await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${p142B.tabId}"]'); return e ? (e.className.includes('in-group') && e.className.includes('group-blue')) : false })()`)) === true)

  // ⑧ 「从分组中移除」
  await p142Ctx(p142B.tabId)
  check('组内标签菜单出现「从分组中移除」',
    (await q('[data-testid="wb-tab-ctx-group-remove"]')) === '从分组中移除',
    String(await q('[data-testid="wb-tab-ctx-group-remove"]')))
  await click('wb-tab-ctx-group-remove')
  await sleep(700)
  check('移出后徽标计数 = 1',
    (await q(`[data-testid="wb-group-chip-${p142Gid}"] .wb-group-count`)) === '1')
  check('移出后标签不再带 in-group',
    (await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${p142B.tabId}"]'); return e ? !e.className.includes('in-group') : false })()`)) === true)

  // ⑨ 再加回来（供关闭分组用例）
  await p142Ctx(p142B.tabId)
  await click('wb-tab-ctx-group-add')
  await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx-group-submenu"]')`, 4000)
  await click(`wb-tab-ctx-group-add-${p142Gid}`)
  await sleep(700)
  check('重新入组 → 徽标计数 = 2',
    (await q(`[data-testid="wb-group-chip-${p142Gid}"] .wb-group-count`)) === '2')

  // ⑩ 取消分组 / 删除分组 的确认弹层（达笔 group-confirm-overlay）
  await click(`wb-group-chip-${p142Gid}`)
  await sleep(400)
  await click('wb-group-ungroup')
  const p142Confirm = await waitFor(`!!document.querySelector('[data-testid="wb-group-confirm"]')`, 4000)
  check('「取消分组」弹确认层', p142Confirm === true, String(p142Confirm))
  check('确认层标题 = 取消分组？',
    (await q('[data-testid="wb-group-confirm-title"]')) === '取消分组？',
    String(await q('[data-testid="wb-group-confirm-title"]')))
  check('确认层描述 = 达笔口径',
    (await q('[data-testid="wb-group-confirm-desc"]')) === '取消分组后，组内标签页仍保持打开，可从最近关闭的标签页恢复分组。',
    String(await q('[data-testid="wb-group-confirm-desc"]')))
  await click('wb-group-confirm-back')
  await sleep(400)
  check('「返回」→ 确认层关闭且分组还在',
    (await evaluate(`!!document.querySelector('[data-testid="wb-group-confirm"]')`)) === false &&
    (await evaluate(`!!document.querySelector('[data-testid="wb-group-chip-${p142Gid}"]')`)) === true)
  await click('wb-group-delete')
  const p142DelConfirm = await waitFor(`!!document.querySelector('[data-testid="wb-group-confirm"]')`, 4000)
  check('「删除分组」弹确认层且标题 = 删除分组？',
    p142DelConfirm === true && (await q('[data-testid="wb-group-confirm-title"]')) === '删除分组？',
    String(await q('[data-testid="wb-group-confirm-title"]')))
  await click('wb-group-confirm-back')
  await sleep(400)

  // ⑪ 关闭分组 → 组内标签全关 + 徽标消失
  const p142CountBefore = (await tabs()).length
  await click('wb-group-close')
  await sleep(1500)
  const p142AfterClose = await tabs()
  check('关闭分组 → 组内标签全关',
    p142AfterClose.filter((t) => t.tabId === p142A.tabId || t.tabId === p142B.tabId).length === 0,
    JSON.stringify(p142AfterClose.map((t) => t.tabId)))
  check('关闭分组 → 徽标消失',
    (await evaluate(`!!document.querySelector('[data-group-chip]')`)) === false)

  // ⑫ 最近关闭出现整组项 → 点它恢复整组
  await p142OpenMore()
  await click('wb-menu-search')
  const p142SearchOpen = await waitFor(`!!document.querySelector('[data-testid="wb-search"]')`, 6000)
  check('打开标签页搜索面板（看最近关闭）', p142SearchOpen === true, String(p142SearchOpen))
  const p142ClosedRows = await qa('[data-testid="wb-search-reopen"]')
  check('最近关闭出现整组项（含「（2 个标签页」）',
    p142ClosedRows.some((r) => r.includes('（2 个标签页）')),
    JSON.stringify(p142ClosedRows.slice(0, 3)))
  check('整组项带分组色点',
    (await evaluate(`!!document.querySelector('[data-testid="wb-search-closed-group"]')`)) === true)
  await evaluate(`(() => { const rows = Array.from(document.querySelectorAll('[data-testid="wb-search-reopen"]')); const r = rows.find((x) => x.textContent.includes('（2 个标签页）')); if (!r) return false; r.click(); return true })()`)
  await sleep(1500)
  const p142Restored = await waitFor(`(() => { const c = document.querySelector('[data-group-chip]'); if (!c) return false; const n = c.querySelector('.wb-group-count'); return n ? n.textContent === '2' : false })()`, 8000)
  check('恢复整组 → 徽标计数 = 2', p142Restored === true, String(p142Restored))
  check('恢复整组 → 标签数回到关闭前', (await tabs()).length === p142CountBefore,
    `${p142CountBefore} → ${(await tabs()).length}`)

  /* ---------- 标签拖拽入组（第一百四十三阶段，对齐达笔渲染层 gs() 落点判定） ---------- */
  // 达笔口径（mermaid-*.js 函数 gs）：
  //   拖中的标签落在**别的分组徽标**或**该组成员标签**上 → 加入该分组；
  //   落在自己所在分组上 → 保持原分组；落在空白处 → 移出分组（groupId=null）
  // 用 CDP 派发真实指针事件（Input.dispatchMouseEvent），走产品真实拖拽路径
  await evaluate(`(async () => { await window.ecclaw.host.openTab('http://127.0.0.1:${PORT}/a'); await window.ecclaw.host.openTab('http://127.0.0.1:${PORT}/b'); })()`)
  await sleep(1200)
  const p143List = await tabs()
  const p143A = p143List[p143List.length - 2]
  const p143B = p143List[p143List.length - 1]
  check('准备出两个待拖拽标签页', !!p143A && !!p143B,
    JSON.stringify([p143A && p143A.tabId, p143B && p143B.tabId]))

  // 造一个分组：A 右键 →「添加到新分组」
  // 徽标 id 必须取「新增的那个」：前面的阶段可能已留下别的组（第一个 [data-group-chip] 未必是本组的）
  const p143ChipIds = () => evaluate(`Array.from(document.querySelectorAll('[data-group-chip]')).map((c) => c.getAttribute('data-group-chip'))`)
  const p143OldChips = await p143ChipIds()
  await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${p143A.tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
  await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx"]')`, 4000)
  // 「添加到新分组」只在没有分组时出现；已有分组时菜单给的是「添加到分组 → 新建分组」（达笔同款两层）
  await click('wb-tab-ctx-group-add')
  await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx-group-submenu"]')`, 4000)
  await click('wb-tab-ctx-group-new')
  await sleep(900)
  const p143NewChips = await p143ChipIds()
  const p143Gid = p143NewChips.find((id) => !p143OldChips.includes(id)) || null
  check('准备：分组徽标已建', !!p143Gid, JSON.stringify([p143OldChips, p143NewChips]))

  /** CDP 指针拖拽（中途可插入断言） */
  const p143Drag = async (from, to, mid) => {
    const mouse = (type, x, y, extra) =>
      send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', ...extra })
    await mouse('mouseMoved', from.x, from.y)
    await mouse('mousePressed', from.x, from.y, { buttons: 1, clickCount: 1 })
    for (let i = 1; i <= 8; i++) {
      await mouse('mouseMoved', from.x + ((to.x - from.x) * i) / 8, from.y + ((to.y - from.y) * i) / 8, { buttons: 1 })
    }
    if (mid) await mid()
    await mouse('mouseReleased', to.x, to.y, { buttons: 0, clickCount: 1 })
  }
  /**
   * 取「确实落在元素本体上」的坐标（视口坐标，与 CDP Input 同坐标系）。
   * 不用几何中心：窄标签的中心可能被关闭按钮 .wb-tab-x 盖住 → 指针落在按钮上 → 产品按设计不启动拖拽。
   */
  const p143Point = async (sel) => evaluate(`(() => {
    const e = document.querySelector('${sel}');
    if (!e) return null;
    const r = e.getBoundingClientRect();
    const cands = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 10, r.top + r.height / 2], [r.left + 5, r.top + 5], [r.left + 3, r.top + r.height / 2]];
    for (const c of cands) {
      const hit = document.elementFromPoint(c[0], c[1]);
      if (hit && (hit === e || e.contains(hit))) return { x: c[0], y: c[1], w: Math.round(r.width), h: Math.round(r.height) };
    }
    return { x: r.left + 4, y: r.top + r.height / 2, w: Math.round(r.width), h: Math.round(r.height) };
  })()`)
  const p143InGroup = (tabId) => evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${tabId}"]'); return e ? e.className.includes('in-group') : false })()`)

  // ① 拖 B 到分组徽标上 → B 入组
  const p143TabBRect = await p143Point(`[data-testid="wb-tab-${p143B.tabId}"]`)
  const p143ChipRect = await p143Point(`[data-testid="wb-group-chip-${p143Gid}"]`)
  check('取到标签与徽标坐标', !!p143TabBRect && !!p143ChipRect,
    JSON.stringify([p143TabBRect, p143ChipRect]))
  await p143Drag(p143TabBRect, p143ChipRect, async () => {
    const hot = await evaluate(`(() => { const c = document.querySelector('[data-testid="wb-group-chip-${p143Gid}"]'); return c ? c.className.includes('drop-target') : false })()`)
    check('拖到徽标上 → 徽标出现落点高亮', hot === true, String(hot))
  })
  await sleep(900)
  check('拖到徽标 → 标签入组（in-group）', (await p143InGroup(p143B.tabId)) === true)
  check('拖到徽标 → 徽标计数 = 2',
    (await q(`[data-testid="wb-group-chip-${p143Gid}"] .wb-group-count`)) === '2',
    String(await q(`[data-testid="wb-group-chip-${p143Gid}"] .wb-group-count`)))

  // ② 拖 B 到空白处（首页伪标签不在任何分组）→ 移出分组
  const p143HomeRect = await p143Point('[data-testid="wb-tab-home"]')
  if (p143HomeRect) {
    await p143Drag(await p143Point(`[data-testid="wb-tab-${p143B.tabId}"]`), p143HomeRect)
    await sleep(900)
    check('拖到空白处 → 没有徽标被标为落点',
      (await evaluate(`document.querySelectorAll('[data-group-chip].drop-target').length`)) === 0)
    check('拖到空白处 → 标签移出分组', (await p143InGroup(p143B.tabId)) === false)
    check('移出后徽标计数 = 1',
      (await q(`[data-testid="wb-group-chip-${p143Gid}"] .wb-group-count`)) === '1',
      String(await q(`[data-testid="wb-group-chip-${p143Gid}"] .wb-group-count`)))
  } else {
    check('拖到空白处 → 标签移出分组（无首页伪标签，跳过）', false, 'no wb-tab-home')
  }

  // ③ 小位移（<4px）不算拖拽 → 不改变分组归属
  const p143Before = await p143InGroup(p143B.tabId)
  const p143Rect2 = await p143Point(`[data-testid="wb-tab-${p143B.tabId}"]`)
  await p143Drag(p143Rect2, { x: p143Rect2.x + 2, y: p143Rect2.y })
  await sleep(600)
  check('位移不足 4px → 不触发拖拽（归属不变）', (await p143InGroup(p143B.tabId)) === p143Before)


  /* ---------- 标签拖拽排序（第一百四十八阶段，对齐达笔渲染层 gs()/sT()/Us()） ---------- */
  // 达笔口径（mermaid-*.js 函数 gs）：落点 → { beforeId, groupId, targetIndex }；
  //   beforeId = after-anchor —— 落位后**紧跟在自己后面**的那个标签 id（不是「插到谁前面」）。
  // ecclaw 口径：顺序权威 = 主进程 tabOrder（新增 IPC host:tabs-reorder）；
  //   落同组标签 / 落同为未分组的标签 → 排序；落徽标 / 落他组标签 → 入组；落空白 → 移出分组。
  // 第一百四十九阶段：先记下用户原有的标签顺序设置（收尾原样写回）
  const p149OrigOrder = (await settingsGet()).browserTabOrder
  await evaluate(`(async () => { await window.ecclaw.host.openTab('http://127.0.0.1:${PORT}/s1'); await window.ecclaw.host.openTab('http://127.0.0.1:${PORT}/s2'); })()`)
  await sleep(1200)
  const p148List = await tabs()
  const p148X = p148List[p148List.length - 2]
  const p148Y = p148List[p148List.length - 1]
  check('准备出两个待排序标签页', !!p148X && !!p148Y,
    JSON.stringify([p148X && p148X.tabId, p148Y && p148Y.tabId]))

  /** 标签条 DOM 序（tabId 数组） */
  const p148DomOrder = () => evaluate(`Array.from(document.querySelectorAll('[data-tab-id]')).map((e) => Number(e.getAttribute('data-tab-id')))`)
  /** 主进程权威序（tabId 数组） */
  const p148MainOrder = async () => (await tabs()).map((t) => t.tabId)
  /**
   * 取标签上的坐标：frac=0.25 → 落在左半边（中点法：左半边 = 插到它前面）。
   * 避开关闭按钮 .wb-tab-x（落在按钮上产品按设计不启动拖拽）。
   */
  const p148Point = async (sel, frac) => evaluate(`(() => {
    const e = document.querySelector('${sel}');
    if (!e) return null;
    const r = e.getBoundingClientRect();
    const xs = [r.left + r.width * ${frac}, r.left + 10, r.left + 4];
    for (const x of xs) {
      const y = r.top + r.height / 2;
      const hit = document.elementFromPoint(x, y);
      if (!hit) continue;
      if (hit.closest('.wb-tab-x')) continue;
      if (hit === e || e.contains(hit)) return { x, y };
    }
    return null;
  })()`)

  // 标签条 overflow-x:auto → 末尾的标签可能被裁掉 → 先把条滚到最右，保证待拖标签可见
  await evaluate(`(() => { const s = document.querySelector('[data-testid="wb-tabs"]'); if (s) s.scrollLeft = s.scrollWidth; return true })()`)
  await sleep(300)

  // ① 未分组标签之间排序：拖 Y（后开的）到 X（先开的）左半边 → Y 排到 X 前面
  const p148Start = await p148Point(`[data-testid="wb-tab-${p148Y.tabId}"]`, 0.5)
  const p148Drop = await p148Point(`[data-testid="wb-tab-${p148X.tabId}"]`, 0.25)
  check('取到待排序标签的坐标', !!p148Start && !!p148Drop, JSON.stringify([p148Start, p148Drop]))
  if (p148Start && p148Drop) {
    await p143Drag(p148Start, p148Drop)
    await sleep(900)
    const p148Dom = await p148DomOrder()
    check('未分组拖拽排序：标签条里 Y 排到 X 前',
      p148Dom.indexOf(p148Y.tabId) < p148Dom.indexOf(p148X.tabId), JSON.stringify(p148Dom))
    const p148Main = await p148MainOrder()
    check('未分组拖拽排序：主进程 tabOrder 也把 Y 排到 X 前',
      p148Main.indexOf(p148Y.tabId) < p148Main.indexOf(p148X.tabId), JSON.stringify(p148Main))
  }

  // ② 同一分组内排序：X / Y 都入 p143Gid → 拖 X 到 Y 左半边 → X 排到 Y 前
  const p148CtxAdd = async (tabId) => {
    await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
    await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx"]')`, 4000)
    await click('wb-tab-ctx-group-add')
    await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx-group-submenu"]')`, 4000)
    await click(`wb-tab-ctx-group-add-${p143Gid}`)
    await sleep(700)
  }
  await p148CtxAdd(p148X.tabId)
  await p148CtxAdd(p148Y.tabId)
  check('两个标签都入组（徽标计数 = 3）',
    (await q(`[data-testid="wb-group-chip-${p143Gid}"] .wb-group-count`)) === '3',
    String(await q(`[data-testid="wb-group-chip-${p143Gid}"] .wb-group-count`)))
  await evaluate(`(() => { const s = document.querySelector('[data-testid="wb-tabs"]'); if (s) s.scrollLeft = s.scrollWidth; return true })()`)
  await sleep(300)
  const p148Start2 = await p148Point(`[data-testid="wb-tab-${p148X.tabId}"]`, 0.5)
  const p148Drop2 = await p148Point(`[data-testid="wb-tab-${p148Y.tabId}"]`, 0.25)
  check('取到组内待排序标签的坐标', !!p148Start2 && !!p148Drop2, JSON.stringify([p148Start2, p148Drop2]))
  if (p148Start2 && p148Drop2) {
    await p143Drag(p148Start2, p148Drop2)
    await sleep(900)
    const p148Dom2 = await p148DomOrder()
    check('组内拖拽排序：标签条里 X 排到 Y 前',
      p148Dom2.indexOf(p148X.tabId) < p148Dom2.indexOf(p148Y.tabId), JSON.stringify(p148Dom2))
    const p148Main2 = await p148MainOrder()
    check('组内拖拽排序：主进程 tabOrder 也把 X 排到 Y 前',
      p148Main2.indexOf(p148X.tabId) < p148Main2.indexOf(p148Y.tabId), JSON.stringify(p148Main2))
  }
  /* ---------- 整组拖拽 + 顺序跨重启持久化（第一百四十九阶段，对齐达笔渲染层 Us()） ---------- */
  // D1：拖分组徽标 = 整段挪位（第四条独立落点通道；不与「入组 / 排序 / 移出」复用）
  // D2：顺序 = tabs 数组序 → settings 顶层扁平键 browserTabOrder（键 = partition + NUL + url）
  await evaluate(`(() => { const s = document.querySelector('[data-testid="wb-tabs"]'); if (s) s.scrollLeft = 0; return true })()`)
  await sleep(400)
  const p149Members = await evaluate(`Array.from(document.querySelectorAll('[data-group-id="${p143Gid}"]')).map((e) => Number(e.getAttribute('data-tab-id')))`)
  // 落点优先取组段前面最近的未分组标签；组已在最左时改取组后最近的未分组标签
  // （两向都覆盖：组前落 0.25 = 放到目标前 / 组后落 0.75 = 放到目标后，保证一定产生位移）
  // 组段位置一律以标签条真实顺序 p148DomOrder 为准，不按 className 猜
  const p149DomBefore = await p148DomOrder()
  const p149MemberSet = new Set(p149Members)
  const p149GroupStart = p149DomBefore.findIndex((id) => p149MemberSet.has(id))
  let p149TargetId = null
  let p149Dir = 0
  if (p149GroupStart >= 0) {
    for (let i = p149GroupStart - 1; i >= 0; i -= 1) {
      if (!p149MemberSet.has(p149DomBefore[i])) { p149TargetId = p149DomBefore[i]; p149Dir = -1; break }
    }
    if (p149TargetId === null) {
      for (let i = p149DomBefore.length - 1; i >= 0; i -= 1) {
        if (!p149MemberSet.has(p149DomBefore[i])) { p149TargetId = p149DomBefore[i]; p149Dir = 1; break }
      }
    }
  }
  const p149ChipPt = await p143Point(`[data-testid="wb-group-chip-${p143Gid}"]`)
  const p149DropPt = p149TargetId === null ? null : await p148Point(`[data-testid="wb-tab-${p149TargetId}"]`, p149Dir < 0 ? 0.25 : 0.75)
  check('准备：整组拖拽坐标（徽标 + 组前未分组标签左缘）',
    !!p149ChipPt && !!p149DropPt && p149Members.length >= 2,
    JSON.stringify({ chip: p149ChipPt, drop: p149DropPt, members: p149Members, target: p149TargetId }))
  if (p149ChipPt && p149DropPt) {
    await p143Drag(p149ChipPt, p149DropPt, async () => {
      const cls = await evaluate(`(() => { const c = document.querySelector('[data-testid="wb-group-chip-${p143Gid}"]'); return c ? c.className : '' })()`)
      check('拖徽标中：徽标进入 dragging 态', String(cls).includes('dragging'), String(cls))
    })
    await sleep(900)
    const p149DomAfter = await p148DomOrder()
    const p149FirstMember = p149Members[0]
    check('整组拖拽：组段整体挪到落点槽位之前',
      p149DomAfter.indexOf(p149FirstMember) >= 0 && (p149Dir < 0
        ? p149DomAfter.indexOf(p149FirstMember) < p149DomAfter.indexOf(p149TargetId) &&
          p149DomAfter.indexOf(p149FirstMember) < p149DomBefore.indexOf(p149FirstMember)
        : p149DomAfter.indexOf(p149FirstMember) > p149DomAfter.indexOf(p149TargetId) &&
          p149DomAfter.indexOf(p149FirstMember) > p149DomBefore.indexOf(p149FirstMember)),
      JSON.stringify({ before: p149DomBefore, after: p149DomAfter, members: p149Members, target: p149TargetId, dir: p149Dir }))
    const p149MembersAfter = await evaluate(`Array.from(document.querySelectorAll('[data-group-id="${p143Gid}"]')).map((e) => Number(e.getAttribute('data-tab-id')))`)
    check('整组拖拽：成员保持连续且组内相对顺序不变',
      p149MembersAfter.join(',') === p149Members.join(','),
      JSON.stringify(p149MembersAfter))
    check('整组拖拽不触发入组/移出（徽标计数仍 = 3）',
      (await q(`[data-testid="wb-group-chip-${p143Gid}"] .wb-group-count`)) === '3',
      String(await q(`[data-testid="wb-group-chip-${p143Gid}"] .wb-group-count`)))
    check('拖拽结束不误开分组面板',
      (await evaluate(`!!document.querySelector('[data-testid="wb-group-panel"]')`)) === false)
  }

  // D2：顺序写回 settings（必须在主进程序变更后与主进程序一致）
  const p149Saved = await waitFor(`(async () => {
    const s = await window.ecclaw.settings.get()
    const o = s.browserTabOrder
    if (!o || !Array.isArray(o.keys) || o.keys.length === 0) return null
    const ts = await window.ecclaw.host.tabs()
    const want = ts.map((t) => (t.partition || '') + String.fromCharCode(0) + (t.url || ''))
    return o.keys.join('|') === want.join('|') ? o : null
  })()`, 12000)
  check('标签顺序写进 settings（顶层扁平键 browserTabOrder）', !!p149Saved,
    p149Saved ? `keys=${p149Saved.keys.length}` : '未落盘或与主进程序不一致')
  if (p149Saved) {
    check('落盘顺序键用 partition+url 派生（含分隔符）',
      p149Saved.keys.every((k) => typeof k === 'string' && k.includes(String.fromCharCode(0))))
    check('落盘顺序版本号 = 1', p149Saved.version === 1, String(p149Saved.version))
  }

  /* ---------- 分组跨重启持久化（第一百四十四阶段）：重启后分组还在 ---------- */
  // 口径：同一 user-data-dir 重启 → 分组徽标 + 组内归属都还在（对齐达笔 tab.groupId 序列化）
  // 用隔离 profile（不碰用户真实 profile）+ 独立 CDP 端口 9244
  const p144Port = 9244
  const p144UserData = path.join(TEMP_ROOT, 'ph144-userdata')
  const p144LocalPackages =
    process.env.ECCLAW_LOCAL_PACKAGES_DIR ||
    path.join(os.homedir(), 'AppData', 'Roaming', 'ecclaw', 'platform-packages')
  const p144Url = `http://127.0.0.1:${PORT}/p144`
  let p144Inst = null
  try {
    const p144Launch = () =>
      launchSandboxInstance({
        port: p144Port,
        desktopName: 'ecclaw-t' + p144Port,
        userDataDir: p144UserData,
        localPackagesDir: p144LocalPackages
      })
    resetTempDir(p144UserData)
    p144Inst = p144Launch()
    let tgt = await waitForCdpTarget(p144Port, 'out/renderer/index.html')
    let p144Ws = await connect(tgt.webSocketDebuggerUrl)
    let p144Eval = client(p144Ws).evaluate
    const p144WaitFor = async (expr, timeoutMs = 12000) => {
      const end = Date.now() + timeoutMs
      for (;;) {
        const v = await p144Eval(expr)
        if (v) return v
        if (Date.now() > end) return null
        await sleep(300)
      }
    }
    await sleep(2500)
    await p144Eval(`(async () => { await window.ecclaw.host.openTab(${JSON.stringify(p144Url)}); return true })()`)
    await sleep(1500)
    await p144Eval(`(() => { const b = document.querySelector('[data-testid="act-desktop"]'); if (!b) return false; b.click(); return true })()`)
    await sleep(1500)
    const p144Tabs = await p144Eval(`(async () => (await window.ecclaw.host.tabs()))()`)
    const p144Tab = (p144Tabs || []).find((x) => String(x.url || '').includes('/p144'))
    check('隔离实例：标签页已开', !!p144Tab, JSON.stringify(p144Tab && p144Tab.url))
    const p144Dom = await p144WaitFor(`(() => !!document.querySelector('[data-testid="wb-tab-${p144Tab && p144Tab.tabId}"]'))()`, 10000)
    check('隔离实例：标签条渲染出该标签页', p144Dom === true)
    await p144Eval(`(() => { const e = document.querySelector('[data-testid="wb-tab-${p144Tab && p144Tab.tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
    const p144Menu = await p144WaitFor(`!!document.querySelector('[data-testid="wb-tab-ctx"]')`, 6000)
    check('隔离实例：右键菜单弹出', p144Menu === true)
    await p144Eval(`(() => { const b = document.querySelector('[data-testid="wb-tab-ctx-group-create"]'); if (!b) return false; b.click(); return true })()`)
    await sleep(900)
    const p144Chip = await p144Eval(`(() => { const c = document.querySelector('[data-group-chip]'); return c ? c.getAttribute('data-group-chip') : null })()`)
    check('隔离实例：分组徽标出现', !!p144Chip, String(p144Chip))
    const p144Disk = await p144WaitFor(`(async () => { const s = await window.ecclaw.settings.get(); const g = s.browserTabGroups; return (g && Array.isArray(g.entries) && g.entries.length >= 1) ? g : null })()`, 12000)
    check('隔离实例：分组状态已落盘', !!p144Disk, p144Disk ? `entries=${p144Disk.entries.length}` : '未落盘')

    // 第一百四十九阶段：再开一个标签并反转主进程序 → 顺序写进 browserTabOrder
    // （主进程 host-session 只按 tabMap 创建序落盘 → 重启后顺序本就丢失，靠渲染侧还原）
    const p149IsoUrl2 = `http://127.0.0.1:${PORT}/p144b`
    const p144List2 = await p144Eval(`(async () => (await window.ecclaw.host.openTab(${JSON.stringify(p149IsoUrl2)})))()`)
    const p144Rev = (p144List2 || []).map((t) => t.tabId).reverse()
    await p144Eval(`(async () => (await window.ecclaw.host.reorderTabs(${JSON.stringify(p144Rev)})))()`)
    const p144OrderSaved = await p144WaitFor(`(async () => {
      const s = await window.ecclaw.settings.get()
      const o = s.browserTabOrder
      if (!o || !Array.isArray(o.keys) || o.keys.length < 2) return null
      const ts = await window.ecclaw.host.tabs()
      const first = (ts[0].partition || '') + String.fromCharCode(0) + (ts[0].url || '')
      return o.keys[0] === first ? o : null
    })()`, 12000)
    check('隔离实例：顺序写进 settings（browserTabOrder）', !!p144OrderSaved,
      p144OrderSaved ? `keys=${p144OrderSaved.keys.length}` : '未落盘或首键不一致')

    // 杀掉实例 → 用同一个 user-data-dir 重启 → 分组应还在
    stopSandboxInstance(p144Inst.pid)
    p144Inst = null
    await sleep(2500)
    p144Inst = p144Launch()
    tgt = await waitForCdpTarget(p144Port, 'out/renderer/index.html')
    p144Ws = await connect(tgt.webSocketDebuggerUrl)
    p144Eval = client(p144Ws).evaluate
    await sleep(3000)
    await p144Eval(`(() => { const b = document.querySelector('[data-testid="act-desktop"]'); if (!b) return false; b.click(); return true })()`)
    await sleep(2000)
    const p144After = await p144WaitFor(`(() => {
      const chip = document.querySelector('[data-group-chip]')
      const cnt = chip ? chip.querySelector('.wb-group-count') : null
      return { chip: chip ? chip.getAttribute('data-group-chip') : null, count: cnt ? cnt.textContent : null, inGroup: document.querySelectorAll('.in-group').length }
    })()`, 20000)
    check('重启后分组徽标还在', !!p144After && !!p144After.chip, JSON.stringify(p144After))
    if (p144After && p144After.chip) {
      check('重启后分组 id 与重启前一致', p144After.chip === p144Chip, `${p144Chip} → ${p144After.chip}`)
      check('重启后组内标签恢复（带 in-group）', p144After.inGroup >= 1, String(p144After.inGroup))
      check('重启后徽标计数 = 1', p144After.count === '1', String(p144After.count))
    }
    // 第一百四十九阶段：重启后顺序应由渲染侧按 browserTabOrder 还原（后开的 p144b 排在前）
    const p149IsoRestored = await p144WaitFor(`(async () => {
      const ts = await window.ecclaw.host.tabs()
      const us = ts.map((t) => String(t.url || ''))
      const b = us.findIndex((u) => u.endsWith('/p144b'))
      const a = us.findIndex((u) => u.endsWith('/p144'))
      return (b >= 0 && a >= 0 && b < a) ? us : null
    })()`, 20000)
    check('重启后标签顺序恢复（后开的 p144b 排在 p144 前）', !!p149IsoRestored,
      JSON.stringify(p149IsoRestored))
    try { p144Ws.close() } catch { /* noop */ }
  } catch (e) {
    check('隔离实例跨重启验证', false, String((e && e.message) || e))
  } finally {
    if (p144Inst) stopSandboxInstance(p144Inst.pid)
  }

  /* ---------- C3：单成员组拖成员 = 拖整组（第一百五十一阶段，对齐达笔 chunk @1173559） ---------- */
  // 达笔口径：`!T && I.groupId!=null && ($i.get(I.groupId)??0)<=1 ? Mn(k,"group",gid) : Mn(k,"tab",id)`
  //   - !T          = 非垂直标签栏（仅横排启用）
  //   - 成员数 <= 1 = 该组**恰好 1 个成员**（被拖标签自己）
  //   - pinned 早退：固定页永远不进整组通道
  // 可观察差异（不靠最终顺序，靠拖拽中的形态）：
  //   整组通道 → **分组徽标**进入 dragging 态；单标签通道 → **被拖标签**进入 dragging 态。
  const c3ChipIds = () => evaluate(`Array.from(document.querySelectorAll('[data-group-chip]')).map((c) => c.getAttribute('data-group-chip'))`)
  const c3Class = (sel) => evaluate(`(() => { const e = document.querySelector('${sel}'); return e ? e.className : null })()`)
  /** 取元素上「不落在关闭按钮上」的坐标（横排 / 竖排通用） */
  const c3Point = async (sel) => evaluate(`(() => {
    const e = document.querySelector('${sel}');
    if (!e) return null;
    const r = e.getBoundingClientRect();
    const xs = [r.left + r.width * 0.5, r.left + 10, r.left + 4];
    for (const x of xs) {
      const y = r.top + r.height / 2;
      const hit = document.elementFromPoint(x, y);
      if (!hit) continue;
      if (hit.closest('.wb-tab-x')) continue;
      if (hit === e || e.contains(hit)) return { x, y };
    }
    return null;
  })()`)

  // ① 造一个「只有 1 个成员」的组
  const c3OldChips = await c3ChipIds()
  await evaluate(`(async () => { await window.ecclaw.host.openTab('http://127.0.0.1:${PORT}/c3'); return true })()`)
  await sleep(1500)
  const c3List = await tabs()
  const c3Tab = c3List[c3List.length - 1]
  check('准备：单成员组的成员标签已开', !!c3Tab && String(c3Tab.url || '').includes('/c3'),
    JSON.stringify(c3Tab && { tabId: c3Tab.tabId, url: c3Tab.url }))
  await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${c3Tab && c3Tab.tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
  await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx"]')`, 4000)
  await click('wb-tab-ctx-group-add')
  await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx-group-submenu"]')`, 4000)
  await click('wb-tab-ctx-group-new')
  await sleep(1200)
  const c3NewChips = await c3ChipIds()
  const c3Gid = c3NewChips.find((id) => !c3OldChips.includes(id)) || null
  check('准备：单成员组已建（徽标计数 = 1）',
    !!c3Gid && (await q(`[data-testid="wb-group-chip-${c3Gid}"] .wb-group-count`)) === '1',
    JSON.stringify({ gid: c3Gid, chips: c3NewChips }))

  // ② 单成员组的成员标签 → 走整组通道（徽标 dragging，成员标签不 dragging）
  if (c3Gid) {
    await evaluate(`(() => { const s = document.querySelector('[data-testid="wb-tabs"]'); if (s) s.scrollLeft = s.scrollWidth; return true })()`)
    await sleep(400)
    const c3From = await c3Point(`[data-testid="wb-tab-${c3Tab.tabId}"]`)
    check('准备：取到单成员组成员的坐标', !!c3From, JSON.stringify(c3From))
    if (c3From) {
      await p143Drag(c3From, { x: c3From.x + 30, y: c3From.y }, async () => {
        await sleep(200)
        const chipCls = await c3Class(`[data-testid="wb-group-chip-${c3Gid}"]`)
        const tabCls = await c3Class(`[data-testid="wb-tab-${c3Tab.tabId}"]`)
        check('单成员组：拖成员 → 徽标进入 dragging 态（整组通道）',
          String(chipCls).includes('dragging'), String(chipCls))
        check('单成员组：拖成员 → 成员标签本身不进入 dragging 态（未走单标签通道）',
          !String(tabCls).includes('dragging'), String(tabCls))
      })
      await sleep(900)
      check('单成员组：拖成员后仍留在原组（徽标计数 = 1）',
        (await q(`[data-testid="wb-group-chip-${c3Gid}"] .wb-group-count`)) === '1',
        String(await q(`[data-testid="wb-group-chip-${c3Gid}"] .wb-group-count`)))
    }
  }

  // ③ 多成员组的成员标签 → 仍走单标签通道（成员 dragging，徽标不 dragging）
  if (p143Gid) {
    const c3Multi = await evaluate(`Array.from(document.querySelectorAll('[data-group-id="${p143Gid}"]')).map((e) => Number(e.getAttribute('data-tab-id')))`)
    check('准备：多成员组有 ≥2 个成员', c3Multi.length >= 2, JSON.stringify(c3Multi))
    if (c3Multi.length >= 2) {
      const mFrom = await p148Point(`[data-testid="wb-tab-${c3Multi[0]}"]`, 0.5)
      const mTo = await p148Point(`[data-testid="wb-tab-${c3Multi[1]}"]`, 0.25)
      if (mFrom && mTo) {
        await p143Drag(mFrom, mTo, async () => {
          await sleep(200)
          const chipCls = await c3Class(`[data-testid="wb-group-chip-${p143Gid}"]`)
          const tabCls = await c3Class(`[data-testid="wb-tab-${c3Multi[0]}"]`)
          check('多成员组：拖成员 → 成员标签进入 dragging 态（仍走单标签通道）',
            String(tabCls).includes('dragging'), String(tabCls))
          check('多成员组：拖成员 → 徽标不进入 dragging 态（未走整组通道）',
            !String(chipCls).includes('dragging'), String(chipCls))
        })
        await sleep(900)
        check('多成员组：拖成员后归属不变（徽标计数不变）',
          (await q(`[data-testid="wb-group-chip-${p143Gid}"] .wb-group-count`)) === String(c3Multi.length),
          String(await q(`[data-testid="wb-group-chip-${p143Gid}"] .wb-group-count`)))
      }
    }
  }

  // ④ 固定页：把单成员组的成员 pin 住 → 该组非固定成员数 = 0 → 不进整组通道（达笔 pinned 早退）
  if (c3Gid) {
    await evaluate(`(async () => { await window.ecclaw.host.setTabPinned(${c3Tab.tabId}, true); return true })()`)
    await sleep(1500)
    const pinFrom = await c3Point(`[data-testid="wb-tab-${c3Tab.tabId}"]`)
    const pinTo = await c3Point(`[data-testid="wb-group-chip-${c3Gid}"]`)
    check('准备：取到固定页与所属组徽标的坐标', !!pinFrom && !!pinTo, JSON.stringify([pinFrom, pinTo]))
    if (pinFrom && pinTo) {
      await p143Drag(pinFrom, pinTo, async () => {
        await sleep(200)
        const chipCls = await c3Class(`[data-testid="wb-group-chip-${c3Gid}"]`)
        const tabCls = await c3Class(`[data-testid="wb-tab-${c3Tab.tabId}"]`)
        check('固定页：拖固定页 → 固定页进入 dragging 态（走单标签通道）',
          String(tabCls).includes('dragging'), String(tabCls))
        check('固定页：拖固定页 → 徽标不进入 dragging 态（未走整组通道）',
          !String(chipCls).includes('dragging'), String(chipCls))
      })
      await sleep(900)
    }
    await evaluate(`(async () => { await window.ecclaw.host.setTabPinned(${c3Tab.tabId}, false); return true })()`)
    await sleep(1200)
    check('固定页：取消固定后恢复单成员组（徽标计数 = 1）',
      (await q(`[data-testid="wb-group-chip-${c3Gid}"] .wb-group-count`)) === '1',
      String(await q(`[data-testid="wb-group-chip-${c3Gid}"] .wb-group-count`)))
  }

  // ⑤ 垂直标签栏：不启用该入口（达笔 !T）→ 拖成员仍走单标签通道
  const c3OrigPos = (await settingsGet()).browserTabPosition
  await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${c3Tab && c3Tab.tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
  await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx"]')`, 4000)
  await click('wb-tab-ctx-tab-position')
  await sleep(1500)
  const c3Vert = await evaluate(`!!document.querySelector('.wb-tabs-vertical')`)
  check('准备：已切到垂直标签栏', c3Vert === true, String(c3Vert))
  if (c3Vert) {
    const vFrom = await c3Point(`[data-testid="wb-tab-${c3Tab.tabId}"]`)
    const vTo = await c3Point(`[data-testid="wb-group-chip-${c3Gid}"]`)
    check('准备：取到垂直态下的坐标', !!vFrom && !!vTo, JSON.stringify([vFrom, vTo]))
    if (vFrom && vTo) {
      await p143Drag(vFrom, vTo, async () => {
        await sleep(200)
        const chipCls = await c3Class(`[data-testid="wb-group-chip-${c3Gid}"]`)
        const tabCls = await c3Class(`[data-testid="wb-tab-${c3Tab.tabId}"]`)
        check('垂直标签栏：拖单成员组成员 → 成员标签进入 dragging 态（未走整组通道）',
          String(tabCls).includes('dragging'), String(tabCls))
        check('垂直标签栏：拖单成员组成员 → 徽标不进入 dragging 态',
          !String(chipCls).includes('dragging'), String(chipCls))
      })
      await sleep(900)
    }
    // 切回水平
    await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${c3Tab && c3Tab.tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
    await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx"]')`, 4000)
    await click('wb-tab-ctx-tab-position')
    await sleep(1500)
    check('垂直标签栏：已切回水平', (await evaluate(`!!document.querySelector('.wb-tabs-vertical')`)) === false)
  }
  // 还原标签栏位置设置（浅合并 → 键删不掉 → 原样写回原值；原本没有则写回 null）
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserTabPosition: ${JSON.stringify(c3OrigPos === undefined ? null : c3OrigPos)} }); return true })()`)
  const c3PosBack = (await settingsGet()).browserTabPosition
  check('还原原有标签栏位置设置', JSON.stringify(c3PosBack) === JSON.stringify(c3OrigPos === undefined ? null : c3OrigPos),
    `orig=${JSON.stringify(c3OrigPos)} now=${JSON.stringify(c3PosBack)}`)

  /* ---------- C2：拖拽让位预览（第一百五十二阶段，对齐达笔渲染层 tn Map） ---------- */
  // 达笔口径：拖拽中把「原缝隙」与「落点缝隙」之间的槽位**逐格**平移 ±(被拖宽 + gap2)；松手归零。
  //   单标签档（拖标签）：中间的标签平移 ±(被拖标签宽 + 2)
  //   整组档（拖组徽标）：中间的**槽位**（组徽标 + 组内成员整块）平移 ±(组宽 + 2)
  // 观察口径：读 getComputedStyle(el).transform 的 matrix tx（**不能**去比 translateX 字符串）。
  /** 读一个元素的位移量（transform 的 tx 分量；无位移 → 0；元素不存在 → null） */
  const c2Tx = async (sel) => evaluate(`(() => {
    const e = document.querySelector('${sel}');
    if (!e) return null;
    const t = getComputedStyle(e).transform;
    if (!t || t === 'none') return 0;
    const a = t.indexOf('('), b = t.lastIndexOf(')');
    if (a < 0 || b < 0) return 0;
    const p = t.slice(a + 1, b).split(',');
    return Math.round((parseFloat(p[4]) || 0) * 100) / 100;
  })()`)
  /** 标签条 live 序（DOM 序去掉固定页——固定页不进让位序列）+ 标签条可视区 */
  const c2Live = () => evaluate(`(() => {
    const strip = document.querySelector('[data-testid="wb-tabs"]');
    const sr = strip ? strip.getBoundingClientRect() : { left: 0, right: 0 };
    const tabs = Array.from(document.querySelectorAll('[data-tab-id]'))
      .filter((e) => !e.querySelector('[data-testid^="wb-tab-pinned-"]'))
      .map((e) => {
        const r = e.getBoundingClientRect();
        return {
          id: Number(e.getAttribute('data-tab-id')),
          gid: e.getAttribute('data-group-id') || null,
          left: r.left, right: r.right, width: r.width
        };
      });
    return { stripLeft: sr.left, stripRight: sr.right, tabs };
  })()`)
  /** 标签条顶层层级槽位序（分组段 = 徽标 + 成员整块；未分组单标签 = 单槽；固定页排除） */
  const c2Slots = () => evaluate(`(() => {
    const strip = document.querySelector('[data-testid="wb-tabs"]');
    const slots = [];
    for (const el of Array.from(strip.children)) {
      if (el.hasAttribute('data-group-chip')) {
        slots.push({ gid: el.getAttribute('data-group-chip'), chip: el, members: [] });
        continue;
      }
      if (!el.hasAttribute('data-tab-id')) continue;
      if (el.querySelector('[data-testid^="wb-tab-pinned-"]')) continue;
      const gid = el.getAttribute('data-group-id');
      if (gid) {
        let s = null;
        for (const x of slots) { if (x.gid === gid) { s = x; break; } }
        if (!s) { s = { gid, chip: null, members: [] }; slots.push(s); }
        s.members.push(el);
      } else {
        slots.push({ gid: null, chip: null, members: [el] });
      }
    }
    return slots.map((s) => {
      const els = (s.chip ? [s.chip] : []).concat(s.members);
      let l = Infinity, r = -Infinity;
      for (const e of els) { const b = e.getBoundingClientRect(); l = Math.min(l, b.left); r = Math.max(r, b.right); }
      return {
        gid: s.gid, left: l, right: r, width: r - l, mid: (l + r) / 2,
        members: s.members.map((e) => Number(e.getAttribute('data-tab-id')))
      };
    });
  })()`)
  /**
   * 找「live 序相邻 + 都未分组 + 都在标签条可视区内」的一对标签。
   * need=2 时额外要求再往左一个标签存在且可见（固定页用例要三个连续标签）。
   */
  const c2FindPair = async (need) => {
    for (const mode of ['right', 'left']) {
      await evaluate(`(() => { const s = document.querySelector('[data-testid="wb-tabs"]'); if (s) s.scrollLeft = ${mode === 'right' ? 's.scrollWidth' : '0'}; return true })()`)
      await sleep(400)
      const { stripLeft, stripRight, tabs } = await c2Live()
      const vis = (t) => t.left >= stripLeft - 1 && t.right <= stripRight + 1
      for (let i = tabs.length - 1; i >= 1; i -= 1) {
        if (tabs[i].gid || tabs[i - 1].gid) continue
        if (!vis(tabs[i]) || !vis(tabs[i - 1])) continue
        if (need) {
          if (i < need) continue
          if (!vis(tabs[i - need])) continue
        }
        return { tabs, i, a: tabs[i], b: tabs[i - 1] }
      }
    }
    return null
  }

  /* ① 单标签档：拖 A 落到 B 左边 → B 让位一格（右移 被拖宽 + 2） */
  {
    const pair = await c2FindPair(0)
    check('准备：找到相邻的两个未分组标签（单标签档素材）', !!pair,
      JSON.stringify(pair && pair.tabs.map((t) => ({ id: t.id, gid: t.gid }))))
    if (pair) {
      const A = pair.a
      const B = pair.b
      const from = await p148Point(`[data-testid="wb-tab-${A.id}"]`, 0.5)
      const to = await p148Point(`[data-testid="wb-tab-${B.id}"]`, 0.25)
      check('准备：取到待拖标签与落点坐标', !!from && !!to, JSON.stringify([from, to]))
      if (from && to) {
        let bTx = null
        let aTx = null
        let stripCls = ''
        let caretV = ''
        await p143Drag(from, to, async () => {
          await sleep(250)
          bTx = await c2Tx(`[data-testid="wb-tab-${B.id}"]`)
          aTx = await c2Tx(`[data-testid="wb-tab-${A.id}"]`)
          const info = await evaluate(`(() => {
            const s = document.querySelector('[data-testid="wb-tabs"]');
            return { cls: s ? s.className : '', v: s ? getComputedStyle(s).getPropertyValue('--wb-drop-caret').trim() : '' };
          })()`)
          stripCls = String(info.cls)
          caretV = String(info.v)
        })
        const expect = A.width + 2
        check('拖拽中：标签条进入让位态（give-way-dragging）', stripCls.includes('give-way-dragging'), stripCls)
        check('拖拽中：落点插入标记已落位（--wb-drop-caret 是 px 值）', /^-?\d+(\.\d+)?px$/.test(caretV), caretV)
        // C11（B-②）：被拖标签现在跟随指针 → 自身位移 = 指针位移（让位贡献 0）
        const followDx = to && from ? to.x - from.x : null
        check('拖拽中：被拖标签只跟随指针、不让位（tx = 跟随位移）',
          aTx !== null && followDx !== null && Math.abs(aTx - followDx) <= 3,
          `tx=${aTx} follow=${followDx}`)
        check('单标签档：被挤开的标签让位一格（右移 ≈ 被拖宽 + 2）',
          bTx !== null && Math.abs(bTx - expect) <= 3, `tx=${bTx} expect=${expect}`)
      }
    }
  }

  /* ② 整组档：拖右侧组徽标到左侧组的左边缘 → 左侧组整块让位（徽标 + 组内成员一起右移） */
  {
    const gs0 = (await c2Slots()).filter((s) => s.gid)
    check('准备：至少两个分组（整组档素材）', gs0.length >= 2, JSON.stringify(gs0.map((s) => s.gid)))
    let picked = null
    for (let i = gs0.length - 1; i >= 1 && !picked; i -= 1) {
      const R = gs0[i]
      const L = gs0[i - 1]
      // 左侧组必须渲染出成员（折叠组只渲染徽标 → 观察不到「成员与徽标同量位移」）
      if (!L.members.length) continue
      // 滚到两个组都落在标签条可视区里（跨度太大就换更近的一对）
      const ok = await evaluate(`(() => {
        const s = document.querySelector('[data-testid="wb-tabs"]');
        const a = document.querySelector('[data-testid="wb-group-chip-${R.gid}"]');
        const b = document.querySelector('[data-testid="wb-group-chip-${L.gid}"]');
        if (!s || !a || !b) return false;
        const sr = s.getBoundingClientRect();
        const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
        const lo = Math.min(ar.left, br.left), hi = Math.max(ar.right, br.right);
        if (hi - lo > sr.width - 24) return false;
        s.scrollLeft += (lo - sr.left) - 10;
        return true;
      })()`)
      if (!ok) continue
      await sleep(400)
      const g2 = (await c2Slots()).filter((s) => s.gid)
      const r2 = g2[g2.length - 1]
      const l2 = g2[g2.length - 2]
      if (!r2 || !l2 || r2.gid !== R.gid || l2.gid !== L.gid) continue
      picked = { r: r2, l: l2 }
    }
    check('准备：两个分组都已滚进可视区（整组档素材）', !!picked,
      JSON.stringify(picked && [picked.l.gid, picked.r.gid]))
    if (picked) {
      const from = await p148Point(`[data-testid="wb-group-chip-${picked.r.gid}"]`, 0.5)
      // 落点 = 左侧组块的左边缘（它整块在右边 → 落左侧 → 左侧组右移一格）
      const to = { x: picked.l.left + 2, y: from ? from.y : 0 }
      check('准备：取到组徽标坐标与落点', !!from, JSON.stringify([from, to]))
      if (from) {
        let chipTx = null
        let memberTx = null
        let rTx = null
        await p143Drag(from, to, async () => {
          await sleep(250)
          chipTx = await c2Tx(`[data-testid="wb-group-chip-${picked.l.gid}"]`)
          memberTx = picked.l.members.length
            ? await c2Tx(`[data-testid="wb-tab-${picked.l.members[0]}"]`)
            : null
          rTx = await c2Tx(`[data-testid="wb-group-chip-${picked.r.gid}"]`)
        })
        const expect = picked.r.width + 2
        check('整组档：左侧组徽标让位一格（右移 ≈ 组宽 + 2）',
          chipTx !== null && Math.abs(chipTx - expect) <= 3, `tx=${chipTx} expect=${expect}`)
        check('整组档：组内成员与徽标同量位移（整块一起让位）',
          memberTx !== null && chipTx !== null && Math.abs(memberTx - chipTx) <= 0.5,
          `chip=${chipTx} member=${memberTx}`)
        // C11（B-②）：被拖组自身现在按指针位移跟随（tx = 落点 - 起点）；
        // 原口径「不给让位位移」改写为「自身位移 = 跟随位移（让位贡献 0）」。
        const followDx = to.x - from.x
        check('整组档：被拖组自身只跟随指针、不让位（tx = 跟随位移）',
          rTx !== null && Math.abs(rTx - followDx) <= 3, `tx=${rTx} follow=${followDx}`)
      }
    }
  }

  /* ③ 固定页不参与让位：把中间那个固定住 → 让位落到它前面那个标签上，固定页自身不动 */
  {
    const pair = await c2FindPair(2)
    check('准备：找到三个相邻的标签（固定页素材：被拖 / 待固定 / 让位对象）', !!pair,
      JSON.stringify(pair && pair.tabs.map((t) => ({ id: t.id, gid: t.gid }))))
    if (pair) {
      const A = pair.a            // 被拖的标签
      const P = pair.b            // 打算固定的标签（夹在中间）
      const C = pair.tabs[pair.i - 2]  // 固定页被跳过之后的让位对象
      await evaluate(`(async () => { await window.ecclaw.host.setTabPinned(${P.id}, true); return true })()`)
      await sleep(1200)
      // 固定后标签会变宽（P 多了个别针）→ 把被拖标签滚回可视区再量
      await evaluate(`(() => {
        const s = document.querySelector('[data-testid="wb-tabs"]');
        const e = document.querySelector('[data-testid="wb-tab-${A.id}"]');
        if (!s || !e) return false;
        const sr = s.getBoundingClientRect(), er = e.getBoundingClientRect();
        if (er.right > sr.right - 8) s.scrollLeft += (er.right - sr.right) + 8;
        return true;
      })()`)
      await sleep(400)
      const live2 = await c2Live()
      const aW = (live2.tabs.find((t) => t.id === A.id) || A).width
      const from = await p148Point(`[data-testid="wb-tab-${A.id}"]`, 0.5)
      const to = await p148Point(`[data-testid="wb-tab-${C.id}"]`, 0.25)
      check('准备：取到固定页用例的坐标', !!from && !!to, JSON.stringify([from, to]))
      if (from && to) {
        let pTx = null
        let cTx = null
        await p143Drag(from, to, async () => {
          await sleep(250)
          pTx = await c2Tx(`[data-testid="wb-tab-${P.id}"]`)
          cTx = await c2Tx(`[data-testid="wb-tab-${C.id}"]`)
        })
        check('固定页：拖拽中固定页自身不被挤开（tx = 0）', pTx === 0, String(pTx))
        check('固定页：让位落到固定页前面那个标签（固定页被跳过、不占下标）',
          cTx !== null && Math.abs(cTx - (aW + 2)) <= 3, `tx=${cTx} expect=${aW + 2}`)
      }
      await evaluate(`(async () => { await window.ecclaw.host.setTabPinned(${P.id}, false); return true })()`)
      await sleep(1000)
    }
  }

  /* ④ 松手后让位归零 */
  await sleep(800)
  {
    const ids = await evaluate(`Array.from(document.querySelectorAll('[data-tab-id]')).map((e) => e.getAttribute('data-tab-id'))`)
    let maxAbs = 0
    for (const id of (ids || [])) {
      const tx = await c2Tx(`[data-testid="wb-tab-${id}"]`)
      if (tx === null) continue
      if (Math.abs(tx) > maxAbs) maxAbs = Math.abs(tx)
    }
    check('松手后：所有标签的让位位移归零', maxAbs === 0, String(maxAbs))
    const chipTx = await evaluate(`Array.from(document.querySelectorAll('[data-group-chip]')).map((c) => { const t = getComputedStyle(c).transform; return t && t !== 'none' ? t : 'none' })`)
    check('松手后：所有分组徽标的让位位移归零',
      Array.isArray(chipTx) && chipTx.every((t) => t === 'none'), JSON.stringify(chipTx))
    const caret = await evaluate(`(() => { const s = document.querySelector('[data-testid="wb-tabs"]'); return s ? getComputedStyle(s).getPropertyValue('--wb-drop-caret').trim() : '' })()`)
    check('松手后：落点插入标记已撤除', caret === '', JSON.stringify(caret))
  }

  /* ---------- C11 · B 四条口径（C2 剩余 4 条） ----------
   * B-① 落点细条内容坐标（含滚动）：caret = 锚点视口 left - 标签条 left + scrollLeft
   * B-② 被拖者跟随指针（transform 沿轴 = 指针位移；松手归零）
   * B-③ 单标签档拖出组首成员 → 组徽标补偿（达笔 c{id}）
   * B-④ 竖排整组档：拖组徽标上下移动 → 让位沿 y（非静默 null） */
  /** 读元素 transform 的 ty 分量（matrix 第 6 项） */
  const c11Ty = async (sel) => evaluate(`(() => {
    const e = document.querySelector('${sel}');
    if (!e) return null;
    const t = getComputedStyle(e).transform;
    if (!t || t === 'none') return 0;
    const a = t.indexOf('('), b = t.lastIndexOf(')');
    if (a < 0 || b < 0) return 0;
    const p = t.slice(a + 1, b).split(',');
    return Math.round((parseFloat(p[5]) || 0) * 100) / 100;
  })()`)

  /** C11 B①② 素材：同桶相邻即可（前段跑完后未分组标签可能已耗尽；同组相邻同样能排序） */
  const c11FindPair = async () => {
    for (const mode of ['right', 'left']) {
      await evaluate(`(() => { const s = document.querySelector('[data-testid="wb-tabs"]'); if (s) s.scrollLeft = ${mode === 'right' ? 's.scrollWidth' : '0'}; return true })()`)
      await sleep(400)
      const { stripLeft, stripRight, tabs } = await c2Live()
      const vis = (t) => t.left >= stripLeft - 1 && t.right <= stripRight + 1
      for (let i = tabs.length - 1; i >= 1; i -= 1) {
        if ((tabs[i].gid ?? null) !== (tabs[i - 1].gid ?? null)) continue
        if (!vis(tabs[i]) || !vis(tabs[i - 1])) continue
        return { tabs, i, a: tabs[i], b: tabs[i - 1] }
      }
    }
    return null
  }

  // B-①：细条内容坐标
  {
    const pair = await c11FindPair()
    check('C11 B①：找到素材（落点细条）', !!pair)
    if (pair) {
      const A = pair.a, B = pair.b
      const bPos = await evaluate(`(() => {
        const s = document.querySelector('[data-testid="wb-tabs"]');
        const e = document.querySelector('[data-testid="wb-tab-${B.id}"]');
        if (!s || !e) return null;
        return { left: e.getBoundingClientRect().left - s.getBoundingClientRect().left + s.scrollLeft, scrollLeft: s.scrollLeft };
      })()`)
      const from = await p148Point(`[data-testid="wb-tab-${A.id}"]`, 0.5)
      const to = await p148Point(`[data-testid="wb-tab-${B.id}"]`, 0.25)
      check('C11 B①：取到坐标', !!bPos && !!from && !!to, JSON.stringify([bPos, from, to]))
      if (bPos && from && to) {
        let caretPx = null
        await p143Drag(from, to, async () => {
          await sleep(200)
          caretPx = await evaluate(`(() => { const s = document.querySelector('[data-testid="wb-tabs"]'); const v = s ? getComputedStyle(s).getPropertyValue('--wb-drop-caret').trim() : ''; return v ? parseFloat(v) : null })()`)
        })
        check('C11 B①：caret 是内容坐标（≈ 锚点内容 left，含 scrollLeft）',
          caretPx !== null && Math.abs(caretPx - bPos.left) <= 3,
          `caret=${caretPx} expect=${Math.round(bPos.left)} scrollLeft=${bPos.scrollLeft}`)
      }
    }
  }

  // B-②：被拖者跟随指针
  {
    const pair = await c11FindPair()
    check('C11 B②：找到素材（被拖跟随）', !!pair)
    if (pair) {
      const A = pair.a, B = pair.b
      const from = await p148Point(`[data-testid="wb-tab-${A.id}"]`, 0.5)
      const to = await p148Point(`[data-testid="wb-tab-${B.id}"]`, 0.25)
      check('C11 B②：取到坐标', !!from && !!to, JSON.stringify([from, to]))
      if (from && to) {
        let aTx = null
        await p143Drag(from, to, async () => {
          await sleep(200)
          aTx = await c2Tx(`[data-testid="wb-tab-${A.id}"]`)
        })
        const expectFollow = Math.round((to.x - from.x) * 100) / 100
        check('C11 B②：被拖标签跟随指针（tx ≈ 指针位移）',
          aTx !== null && Math.abs(aTx - expectFollow) <= 3, `tx=${aTx} expect=${expectFollow}`)
        // 松手后 reset 走 React 状态提交 + 过渡样式，读一次会抓到中间值 → 轮询到归零
        const after = await waitFor(`(() => {
          const e = document.querySelector('[data-testid="wb-tab-${A.id}"]');
          if (!e) return false;
          const t = getComputedStyle(e).transform;
          if (!t || t === 'none') return true;
          const m = /^matrix\(1, 0, 0, 1, 0, 0\)$/;
          return m.test(t);
        })()`, 4000)
        check('C11 B②：松手后被拖标签位移归零', after === true, String(after))
      }
    }
  }

  // B-③：拖出组首成员 → 组徽标补偿（c{id}）
  {
    // 素材按 DOM 真实归属取：c2Slots 的槽位归类会被异步 panel-snapshot 刷新改写，不能当拖拽靶依据
    const grpInfo = await evaluate(`(() => {
      const els = Array.from(document.querySelectorAll('[data-testid="wb-tabs"] [data-tab-id]'));
      const live = els.filter((e) => !e.querySelector('[data-testid^="wb-tab-pinned-"]'));
      const firstLive = live.length ? Number(live[0].getAttribute('data-tab-id')) : null;
      const byGid = new Map(); const order = [];
      for (const e of live) {
        const gid = e.getAttribute('data-group-id'); if (!gid) continue;
        if (!byGid.has(gid)) { byGid.set(gid, []); order.push(gid); }
        byGid.get(gid).push(Number(e.getAttribute('data-tab-id')));
      }
      // 首成员就是标签条第一个 live 槽位时，往左拖是空操作（F===I 不让位）→ 换下一个组
      for (const gid of order) {
        const ids = byGid.get(gid);
        if (ids.length >= 2 && ids[0] !== firstLive) return { gid, ids };
      }
      return null
    })()`)
    check('C11 B③：找到含 ≥2 成员的分组（徽标补偿素材）', !!grpInfo, JSON.stringify(grpInfo))
    if (grpInfo) {
      const grp = { gid: grpInfo.gid }
      const m1 = grpInfo.ids[0]
      const m2 = grpInfo.ids[1]
      const base = await evaluate(`(() => {
        const a = document.querySelector('[data-testid="wb-tab-${m1}"]');
        const b = document.querySelector('[data-testid="wb-tab-${m2}"]');
        if (!a || !b) return null;
        return { m1Left: a.getBoundingClientRect().left, m2Left: b.getBoundingClientRect().left };
      })()`)
      const from = await p148Point(`[data-testid="wb-tab-${m1}"]`, 0.5)
      const home = await p143Point('[data-testid="wb-tab-home"]')
      check('C11 B③：取到坐标', !!base && !!from && !!home, JSON.stringify([base, from, home]))
      if (base && from && home) {
        let chipTx = null
        await p143Drag(from, home, async () => {
          await sleep(200)
          chipTx = await c2Tx(`[data-testid="wb-group-chip-${grp.gid}"]`)
          const dbg3 = await evaluate(`(() => {
            const t = document.querySelector('[data-testid="wb-tab-${m1}"]');
            const c = document.querySelector('[data-testid="wb-group-chip-${grp.gid}"]');
            const s = document.querySelector('[data-testid="wb-tabs"]');
            const tx = (e) => (e ? getComputedStyle(e).transform : null);
            return { cls: s ? s.className : null, tabGid: t ? t.getAttribute('data-group-id') : null,
              tabTf: tx(t), tabCls: t ? t.className : null,
              chipStyle: c ? c.getAttribute('style') : null, chipTf: tx(c),
              chips: document.querySelectorAll('[data-group-chip]').length };
          })()`)
          check('C11 B③：拖拽期间素材归属未漂移', !!dbg3 && dbg3.tabGid === grp.gid, JSON.stringify(dbg3))
        })
        const expect = Math.round(base.m2Left - base.m1Left)
        check('C11 B③：拖出组首成员时组徽标跟随剩余成员（chip tx ≈ 首/次成员间距）',
          chipTx !== null && Math.abs(chipTx - expect) <= 3, `chip=${chipTx} expect=${expect}`)
      }
      await sleep(600)
    }
  }

  // B-④：竖排整组档
  {
    const origPos2 = (await settingsGet()).browserTabPosition
    if (origPos2 !== 'vertical') {
      const anyTab = await evaluate(`(() => { const e = document.querySelector('[data-tab-id]'); return e ? Number(e.getAttribute('data-tab-id')) : null })()`)
      if (anyTab !== null) {
        await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${anyTab}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
        await sleep(600)
        if (await evaluate(`!!document.querySelector('[data-testid="wb-tab-ctx-tab-position"]')`)) {
          await click('wb-tab-ctx-tab-position')
          await sleep(1400)
        }
      }
    }
    check('C11 B④ 准备：竖排标签栏', (await settingsGet()).browserTabPosition === 'vertical',
      JSON.stringify((await settingsGet()).browserTabPosition))
    const vChips = await evaluate(`(() => {
      const strip = document.querySelector('[data-testid="wb-tabs"]');
      if (!strip) return [];
      return Array.from(strip.querySelectorAll('[data-group-chip]')).map((c) => {
        const r = c.getBoundingClientRect();
        return { gid: c.getAttribute('data-group-chip'), top: r.top, bottom: r.bottom, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
      }).sort((a, b) => a.top - b.top);
    })()`)
    check('C11 B④：竖排下至少两个分组徽标', Array.isArray(vChips) && vChips.length >= 2, JSON.stringify(vChips))
    if (Array.isArray(vChips) && vChips.length >= 2) {
      // C11 B④：见证者必须是**相邻**上方组（原取最顶组 g1；让位只推相邻槽位 g3）
      const lower = vChips[vChips.length - 1]
      const upper = vChips[vChips.length - 2]
      const vh = await evaluate(`window.innerHeight`)
      if (upper.top >= 0 && lower.bottom <= vh && lower.top > upper.bottom) {
        const from = { x: lower.cx, y: lower.cy }
        const to = { x: lower.cx, y: upper.top + 2 }
        let upperTy = null
        let draggedTy = null
        await p143Drag(from, to, async () => {
          await sleep(200)
          upperTy = await c11Ty(`[data-testid="wb-group-chip-${upper.gid}"]`)
          draggedTy = await c11Ty(`[data-testid="wb-group-chip-${lower.gid}"]`)
          const dbg = await evaluate(`(() => {
            const strip = document.querySelector('[data-testid="wb-tabs"]');
            if (!strip) return null;
            return {
              cls: strip.className,
              chips: Array.from(strip.querySelectorAll('[data-group-chip]')).map((c) => ({
                gid: c.getAttribute('data-group-chip'),
                style: c.getAttribute('style'),
                tf: getComputedStyle(c).transform,
                top: c.getBoundingClientRect().top
              }))
            };
          })()`)
          console.log('[*] DBG C11 B④', JSON.stringify(dbg))
        })
        const expectFollow = Math.round((to.y - from.y) * 100) / 100
        check('C11 B④：被拖组徽标沿竖轴跟随指针（ty ≈ 指针位移）',
          draggedTy !== null && Math.abs(draggedTy - expectFollow) <= 3, `ty=${draggedTy} expect=${expectFollow}`)
        check('C11 B④：竖排整组让位沿 y（相邻组 ty ≠ 0，非静默 null）',
          upperTy !== null && upperTy !== 0, String(upperTy))
      } else {
        console.log('[*] SKIP C11 B④ 动态观察（两徽标未同时进入竖排可视区）')
      }
    }
    // 还原原位置
    await evaluate(`(async () => { await window.ecclaw.settings.set({ browserTabPosition: ${JSON.stringify(origPos2 === 'vertical' ? 'vertical' : 'horizontal')} }); return true })()`)
    await sleep(900)
  }

  // 还原用户真实 profile 的分组设置（浅合并 → 键删不掉 → 原样写回原值；原本没有则写回 null）
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserTabGroups: ${JSON.stringify(p144OrigGroups === undefined ? null : p144OrigGroups)} }); return true })()`)
  const p144Back = (await settingsGet()).browserTabGroups
  check('还原用户原有分组设置', JSON.stringify(p144Back) === JSON.stringify(p144OrigGroups === undefined ? null : p144OrigGroups),
    `orig=${JSON.stringify(p144OrigGroups)} now=${JSON.stringify(p144Back)}`)

  // 第一百四十九阶段：还原用户原有标签顺序设置（同上：浅合并 → 键删不掉 → 原样写回）
  await evaluate(`(async () => { await window.ecclaw.settings.set({ browserTabOrder: ${JSON.stringify(p149OrigOrder === undefined ? null : p149OrigOrder)} }); return true })()`)
  const p149Back = (await settingsGet()).browserTabOrder
  check('还原用户原有标签顺序设置', JSON.stringify(p149Back) === JSON.stringify(p149OrigOrder === undefined ? null : p149OrigOrder),
    `orig=${JSON.stringify(p149OrigOrder)} now=${JSON.stringify(p149Back)}`)

  /* ---------- 第一百五十三阶段 · C8：证书警告插页 ---------- */
  {
    const https = require('node:https')
    const { pathToFileURL } = require('node:url')
    const listPages = async () => {
      try { return (await (await fetch(`${CDP}/json/list`)).json()).filter((x) => x.type === 'page') } catch { return [] }
    }
    const pageEval = async (tgt, expression) => {
      const pws = await connect(tgt.webSocketDebuggerUrl)
      try { return await client(pws).evaluate(expression) } finally { try { pws.close() } catch {} }
    }
    const findWarn = async () => { try { return await findTarget('cert-warning.html') } catch { return null } }
    const waitGone = async (substr, timeoutMs = 12000) => {
      const end = Date.now() + timeoutMs
      while (Date.now() < end) {
        if (!(await listPages()).some((x) => x.url.includes(substr))) return true
        await sleep(300)
      }
      return false
    }
    // 警告页 target 出现在 CDP 列表时文档可能还没解析完 → 轮询等 DOM 就绪（不依赖固定 sleep）
    const waitWarnDom = async (expression, timeoutMs = 12000) => {
      const end = Date.now() + timeoutMs
      while (Date.now() < end) {
        const t = await findWarn()
        if (t) {
          try { const v = await pageEval(t, expression); if (v) return true } catch { /* 文档切换中 */ }
        }
        await sleep(200)
      }
      return false
    }
    const openAndId = (url) => evaluate(`(async () => {
      const before = (await window.ecclaw.host.tabs()).map((t) => t.tabId)
      await window.ecclaw.host.openTab(${JSON.stringify(url)})
      const list = await window.ecclaw.host.tabs()
      const t = list.find((x) => !before.includes(x.tabId))
      return t ? t.tabId : null
    })()`)
    const closeId = (id) => evaluate(`(async () => { if (${JSON.stringify(id)} !== null) await window.ecclaw.host.closeTab(${JSON.stringify(id)}); return true })()`)

    // ① 无常量夹具：警告页可独立渲染（文案映射 + NET:: 行 + 按钮）
    const ROOT = path.resolve(__dirname, '..', '..')
    const direct = pathToFileURL(path.join(ROOT, 'out', 'renderer', 'cert-warning.html'))
    direct.searchParams.set('url', 'https://example.test/')
    direct.searchParams.set('host', 'example.test')
    direct.searchParams.set('code', 'ERR_CERT_DATE_INVALID')
    const directUrl = direct.toString()
    const directId = await openAndId(directUrl)
    const directWarn = await findWarn()
    check('C8 警告页可独立加载（构建产物存在）', !!directWarn, directWarn ? directWarn.url.slice(0, 120) : 'no target')
    if (directWarn) {
      const body = await pageEval(directWarn, 'document.body.innerText')
      check('C8 标题「您的连接不是私密连接」', typeof body === 'string' && body.includes('您的连接不是私密连接'))
      const codeText = await pageEval(directWarn, `(() => { const e = document.querySelector('[data-testid="cert-warning-code"]'); return e ? e.textContent : null })()`)
      check('C8 错误码行 NET::ERR_CERT_DATE_INVALID', codeText === 'NET::ERR_CERT_DATE_INVALID', JSON.stringify(codeText))
      check('C8 错误码中文文案（已过期）', typeof body === 'string' && body.includes('已过期'))
      const btns = await pageEval(directWarn, `[!!document.querySelector('[data-testid="cert-warning-back"]'), !!document.querySelector('[data-testid="cert-warning-advanced"]'), !!document.querySelector('[data-testid="cert-warning-proceed"]')]`)
      check('C8 三个按钮齐备（返回 / 高级 / 继续前往）', Array.isArray(btns) && btns.every(Boolean), JSON.stringify(btns))
    }
    check('C8 主渲染器不暴露 __certWarning', (await evaluate('typeof window.__certWarning')) === 'undefined',
      String(await evaluate('typeof window.__certWarning')))
    await closeId(directId)
    await waitGone('cert-warning.html', 8000)

    // ② 真证书链路：openssl 自签 + 本地 HTTPS（openssl 缺失 → SKIP，不伪造 PASS）
    const CERT_DIR = path.join(TEMP_ROOT, 'cert-fixture')
    let tls = null
    try {
      fs.mkdirSync(CERT_DIR, { recursive: true })
      const keyPath = path.join(CERT_DIR, 'key.pem')
      const certPath = path.join(CERT_DIR, 'cert.pem')
      execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes',
        '-keyout', keyPath, '-out', certPath, '-days', '1',
        '-subj', '/CN=127.0.0.1', '-addext', 'subjectAltName=IP:127.0.0.1'], { timeout: 30000, windowsHide: true })
      tls = { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) }
    } catch (e) {
      console.log('[*] SKIP 证书警告页真链路 · openssl_missing · ' + String((e && e.message) || e).slice(0, 120))
    }

    if (tls) {
      const server2 = https.createServer(tls, (_req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end('<!doctype html><html><head><title>Secure</title></head><body><h1>secure</h1></body></html>')
      })
      await new Promise((r) => server2.listen(0, '127.0.0.1', r))
      const tlsPort = server2.address().port
      const HTTPS_URL = `https://127.0.0.1:${tlsPort}/`
      const LOCAL_URL = `https://localhost:${tlsPort}/`
      const tlsId1 = await openAndId(HTTPS_URL)
      await waitWarnDom(`!!document.querySelector('[data-testid="cert-warning-code"]')`)
      const warnT = await findWarn()
      check('C8 自签名证书 → 自绘警告页替换原生错误页', !!warnT, warnT ? warnT.url.slice(0, 120) : 'no target')
      if (warnT) {
        const codeText = await pageEval(warnT, `(() => { const e = document.querySelector('[data-testid="cert-warning-code"]'); return e ? e.textContent : null })()`)
        check('C8 真链路错误码 NET::ERR_CERT_AUTHORITY_INVALID', codeText === 'NET::ERR_CERT_AUTHORITY_INVALID', JSON.stringify(codeText))
        // 「继续前往 …」在「高级」折叠区里 → innerText 取不到，直接看按钮文案（host 标签来源）
        const hostShown = await pageEval(warnT, `(() => { const p = document.querySelector('[data-testid="cert-warning-proceed"]'); return p ? p.textContent : null })()`)
        check('C8 真链路显示 host=127.0.0.1', typeof hostShown === 'string' && hostShown.includes('127.0.0.1'), JSON.stringify(hostShown))
      }
      const tabUrlDuring = await evaluate(`(async () => { const l = await window.ecclaw.host.tabs(); const t = l.find((x) => x.tabId === ${JSON.stringify(tlsId1)}); return t ? t.url : null })()`)
      check('C8 警告页期间标签对外仍显示原 URL', tabUrlDuring === HTTPS_URL, JSON.stringify(tabUrlDuring))

      if (warnT) {
        await pageEval(warnT, `(() => { const a = document.querySelector('[data-testid="cert-warning-advanced"]'); if (a) a.click(); const p = document.querySelector('[data-testid="cert-warning-proceed"]'); if (p) p.click(); return true })()`)
      }
      check('C8 继续前往后警告页撤除', await waitGone('cert-warning.html', 15000))
      await sleep(600)
      const secureTarget = (await listPages()).find((x) => x.url.startsWith(HTTPS_URL))
      let secureBody = ''
      if (secureTarget) secureBody = String(await pageEval(secureTarget, 'document.body.innerText'))
      check('C8 继续前往后原页加载成功（secure）', secureBody.includes('secure'), secureTarget ? secureTarget.url.slice(0, 120) : 'no target')

      // 同 host 再次访问应直接放行（例外只按 host、进程内存）
      const tlsId2 = await openAndId(HTTPS_URL)
      await sleep(1200)
      const after = await listPages()
      const warnCount = after.filter((x) => x.url.includes('cert-warning.html')).length
      const secureCount = after.filter((x) => x.url.startsWith(HTTPS_URL)).length
      check('C8 同 host 二次访问直接放行（无警告页）', warnCount === 0 && secureCount >= 2, `warn=${warnCount} secure=${secureCount}`)

      // 不同 host（localhost）仍被拦截；「返回安全连接」→ about:blank
      const localId = await openAndId(LOCAL_URL)
      await waitWarnDom(`!!document.querySelector('[data-testid="cert-warning-back"]')`)
      const warn2 = await findWarn()
      check('C8 不同 host（localhost）仍被拦截', !!warn2, warn2 ? warn2.url.slice(0, 120) : 'no target')
      if (warn2) {
        await pageEval(warn2, `(() => { const b = document.querySelector('[data-testid="cert-warning-back"]'); if (b) b.click(); return true })()`)
      }
      const backGone = await waitGone('cert-warning.html', 12000)
      await sleep(500)
      const localUrlNow = await evaluate(`(async () => { const l = await window.ecclaw.host.tabs(); const t = l.find((x) => x.tabId === ${JSON.stringify(localId)}); return t ? t.url : null })()`)
      check('C8 返回安全连接 → 空白页且警告页撤除', backGone && localUrlNow === 'about:blank', JSON.stringify({ backGone, localUrlNow }))

      // 收尾：关本轮开的标签页 + 清本轮写进历史的 URL（不碰用户其它标签）
      await closeId(tlsId1)
      await closeId(tlsId2)
      await closeId(localId)
      await evaluate(`(async () => { await window.ecclaw.host.historyRemove(${JSON.stringify([HTTPS_URL, LOCAL_URL])}); return true })()`)
      await sleep(600)
      server2.close()
    }
  }

  /* ---------- C9 · 分离窗口 / 工具栏 ----------
     口径：**契约级 + 静态级**断言（不开第二个真机窗口、不抢前台）。
     断言面 = ①契约形状 ②新建文件 ③命令通道 ④广播化 ⑤窗口参数
             ⑥渲染侧接线 ⑦View 枚举 / data-view 语义未被改动 ⑧运行时 API 形状 + 广播可达。
     依据：docs/relay/stage-1-c9-inventory.md §4（15 条裁定）。 */
  {
    const REPO = path.resolve(__dirname, '..', '..')
    const readSrc = (rel) => {
      try { return fs.readFileSync(path.join(REPO, rel), 'utf8') } catch { return '' }
    }
    const typesSrc = readSrc('electron/shared/types.ts')
    const preloadSrc = readSrc('electron/preload/index.ts')
    const indexSrc = readSrc('electron/main/index.ts')
    const hostSrc = readSrc('electron/main/browser-host.ts')
    const svcSrc = readSrc('electron/main/host-service.ts')
    const viteSrc = readSrc('electron.vite.config.ts')
    const wbSrc = readSrc('src/views/Workbench.tsx')
    const appSrc = readSrc('src/App.tsx')
    const detHtml = readSrc('src/browser-detached.html')
    const detTs = readSrc('src/browser-detached/main.ts')
    const detCss = readSrc('src/browser-detached/browser-detached.css')

    // ① 新建文件（恰好 3 个）
    check('C9 新建 src/browser-detached.html', detHtml.length > 0)
    check('C9 新建 src/browser-detached/main.ts', detTs.length > 0)
    check('C9 新建 src/browser-detached/browser-detached.css', detCss.length > 0)

    // ② 契约（electron/shared/types.ts）
    check('C9 契约：BrowserPanelMode 存在', typesSrc.includes('export type BrowserPanelMode'))
    check('C9 契约：BrowserPanelSnapshot 存在', typesSrc.includes('BrowserPanelSnapshot'))
    check('C9 契约：setViewport 增目标窗口参数',
      typesSrc.includes('setViewport(bounds: HostViewportBounds | null, target?: string)'))
    check('C9 契约：browser 组含 4 个方法',
      typesSrc.includes('detach(): Promise<BrowserPanelSnapshot>') &&
      typesSrc.includes('merge(): Promise<BrowserPanelSnapshot>') &&
      typesSrc.includes('toggleAlwaysOnTop(): Promise<BrowserPanelSnapshot>') &&
      typesSrc.includes('onPanelSnapshot(cb: (snapshot: BrowserPanelSnapshot) => void): () => void'))

    // ③ 命令通道（扁平 browser:cmd:*；C12 新增 4 条窗口控件 ⇒ 3 → 7）
    const cmdHandles = indexSrc.match(/ipcMain\.handle\('browser:cmd:[a-z-]+'/g) || []
    check('C9 命令通道：恰好 7 条 browser:cmd:*', cmdHandles.length === 7, cmdHandles.join(','))
    check('C9 命令通道：detach / merge / toggle-always-on-top',
      cmdHandles.some((c) => c.includes('detach')) &&
      cmdHandles.some((c) => c.includes('merge')) &&
      cmdHandles.some((c) => c.includes('toggle-always-on-top')))
    check('C9 preload：三条命令都走 invoke',
      preloadSrc.includes("ipcRenderer.invoke('browser:cmd:detach')") &&
      preloadSrc.includes("ipcRenderer.invoke('browser:cmd:merge')") &&
      preloadSrc.includes("ipcRenderer.invoke('browser:cmd:toggle-always-on-top')"))
    // C12：4 条窗口控件命令（红绿灯组；内部 IPC，MCP 工具数不受影响）
    check('C12 命令通道：4 条窗口控件命令齐备',
      cmdHandles.some((c) => c.includes('window-minimize')) &&
      cmdHandles.some((c) => c.includes('window-toggle-maximize')) &&
      cmdHandles.some((c) => c.includes('window-toggle-fullscreen')) &&
      cmdHandles.some((c) => c.includes('window-close')))
    check('C12 preload：4 条窗口控件命令都走 invoke',
      preloadSrc.includes("ipcRenderer.invoke('browser:cmd:window-minimize')") &&
      preloadSrc.includes("ipcRenderer.invoke('browser:cmd:window-toggle-maximize')") &&
      preloadSrc.includes("ipcRenderer.invoke('browser:cmd:window-toggle-fullscreen')") &&
      preloadSrc.includes("ipcRenderer.invoke('browser:cmd:window-close')"))
    check('C12 主进程：窗口命令作用于**发起窗口**（event.sender → BrowserWindow）',
      /browser:cmd:window-minimize[\s\S]{0,160}BrowserWindow\.fromWebContents\(e\.sender\)/.test(indexSrc) &&
      /browser:cmd:window-close[\s\S]{0,160}BrowserWindow\.fromWebContents\(e\.sender\)/.test(indexSrc))
    check('C9 preload：快照订阅可取消',
      preloadSrc.includes("ipcRenderer.on('browser:panel-snapshot'") &&
      preloadSrc.includes("ipcRenderer.removeListener('browser:panel-snapshot'"))

    // ④ 八条推送广播化（裁定 8）—— 主进程单点广播，不再只发单窗
    const allSrc = indexSrc + hostSrc
    const broadcasted = [
      'host:download-event', 'host:tab-updated', 'host:find-result', 'host:find-command',
      'host:write-approval-request', 'host:write-approval-update', 'host:host-event', 'files:changed'
    ]
    const notBroadcast = broadcasted.filter((c) => {
      const re = new RegExp(`webContents\\.send\\('${c.replace(/[-:]/g, '\\$&')}'`)
      return re.test(allSrc)
    })
    check('C9 八条推送全部广播化（无残留单窗 send）', notBroadcast.length === 0, notBroadcast.join(','))
    check('C9 广播辅助函数存在', hostSrc.includes('export function broadcastToHostWindows'))

    // ⑤ 窗口参数（照抄达笔语义，裁定 3）
    const detBlock = indexSrc.slice(indexSrc.indexOf('function createDetachedWindow'),
      indexSrc.indexOf('function mergePanel'))
    check('C9 分离窗：无边框 frame:false', detBlock.includes('frame: false'))
    check('C9 分离窗：先隐藏 show:false', detBlock.includes('show: false'))
    check('C9 分离窗：1080×720 / min 800×600',
      detBlock.includes('width: 1080') && detBlock.includes('height: 720') &&
      detBlock.includes('minWidth: 800') && detBlock.includes('minHeight: 600'))
    check('C9 分离窗：标题「AI 浏览器」', detBlock.includes("title: 'AI 浏览器'"))
    check('C9 分离窗：默认置顶 + floating 层级',
      detBlock.includes('alwaysOnTop: true') && detBlock.includes("setAlwaysOnTop(true, 'floating')"))
    check('C9 分离窗：contextIsolation + sandbox 开关',
      detBlock.includes('contextIsolation: true') && detBlock.includes('sandbox: false'))
    check('C9 分离窗：无 parent / 无 modal / 不新建 partition',
      !detBlock.includes('parent:') && !detBlock.includes('modal:') && !detBlock.includes('partition'))
    check('C9 分离窗：落位主窗 +48px 并 clamp',
      indexSrc.includes('base.x + 48') && indexSrc.includes('base.y + 48') &&
      indexSrc.includes('workArea'))

    // ⑥ 换父不重载 + 分槽 + 广播（裁定 2 / 6 / 7 / 10）
    check('C9 宿主：viewport 按窗口分槽', hostSrc.includes('viewportSlots'))
    check('C9 宿主：换父 attachViewsTo 存在', hostSrc.includes('attachViewsTo'))
    check('C9 宿主：换父只挪 view 不新建 webContents',
      hostSrc.includes('removeChildView(tab.view)') && hostSrc.includes('addChildView(tab.view)'))
    check('C9 宿主：模式状态机在主进程单例', hostSrc.includes('panelModeValue'))
    check('C9 宿主：分组只读解析渲染侧落盘态',
      hostSrc.includes('readPersistedGroups') && hostSrc.includes('browserTabGroups'))
    check('C9 服务层：set-viewport 透传窗口键',
      svcSrc.includes('hostSetViewport(bounds: HostViewportBounds | null, windowKey?: string)') &&
      svcSrc.includes('hostAttachViewsTo'))

    // ⑦ 渲染侧接线
    check('C9 渲染：vite 增第二入口 browser-detached', viteSrc.includes("'browser-detached'"))
    check('C9 渲染：分离窗含 tab-strip / nav-bar',
      detHtml.includes('id="tab-strip"') && detHtml.includes('id="nav-bar"'))
    check('C9 渲染：分离窗含置顶 / 合并按钮',
      detHtml.includes('id="btn-pin-on-top"') && detHtml.includes('id="btn-detach-merge"'))
    check('C9 渲染：分离窗标签条挂 data-mode=detached', detHtml.includes('data-mode="detached"'))
    check('C9 渲染：分离窗按窗口键报 viewport',
      detTs.includes('WINDOW_KEY') && detTs.includes('setViewport(null, WINDOW_KEY)'))
    check('C9 渲染：分离窗订阅面板快照', detTs.includes('onPanelSnapshot'))
    check('C9 渲染：主窗有分离入口 + 合并按钮',
      wbSrc.includes('data-testid="wb-detach"') && wbSrc.includes('data-testid="wb-detached-merge"'))
    check('C9 渲染：主窗标签条挂 data-mode', wbSrc.includes('data-mode={panelMode}'))
    check('C9 渲染：分离后主窗显示占位文案',
      wbSrc.includes('浏览器已分离到独立窗口') && wbSrc.includes('合并回主窗口'))

    // ⑧ 裁定 14：分离态是窗口级 mode —— View 枚举 / data-view 语义一律不动
    const viewBlock = (appSrc.match(/type View =([\s\S]*?)\n\n/) || ['', ''])[1]
    const viewMembers = (viewBlock.match(/'[^']+'/g) || []).length
    // 第一百八十九阶段（C46 帮助中心）：View 枚举加了 'help' ⇒ 9 → 10。
    // C64（自动化脚本界面）：View 枚举加了 'automation' ⇒ 10 → 11。
    // E6a（电商工具箱数据采集面板）：View 枚举加了 'ecommerce' ⇒ 11 → 12。
    // 断言的**原意**是「分离窗重构不得新增 View」⇒ 口径改为「枚举仍是 12 值（未加第 13 个 view）」，
    // 「不含 detached」那条继续独立守着原意（只改断言，不回退产品 —— 第一百四十一阶段先例）。
    check('C9 View 枚举仍是 12 值（未加第 13 个 view）', viewMembers === 12, `count=${viewMembers}`)
    check('C9 View 枚举不含 detached', !viewBlock.includes("'detached'"))
    check('C9 data-view 语义未改', wbSrc.includes('data-testid="wb"') && !wbSrc.includes("data-view='detached'"))

    // ⑨ 运行时：API 形状 + 广播可达（不开第二个真机窗口）
    const apiShape = await evaluate(`(() => {
      const b = window.ecclaw.browser
      return {
        hasBrowser: !!b,
        detach: typeof (b && b.detach),
        merge: typeof (b && b.merge),
        toggle: typeof (b && b.toggleAlwaysOnTop),
        onSnap: typeof (b && b.onPanelSnapshot),
        setViewportArity: window.ecclaw.host.setViewport.length,
        snapshot: b && b.onPanelSnapshot ? (() => { try { return typeof b.onPanelSnapshot(() => {}) } catch (e) { return 'err' } })() : 'n/a'
      }
    })()`)
    check('C9 运行时：window.ecclaw.browser 存在', apiShape.hasBrowser === true)
    check('C9 运行时：browser 组四方法齐备',
      apiShape.detach === 'function' && apiShape.merge === 'function' &&
      apiShape.toggle === 'function' && apiShape.onSnap === 'function',
      JSON.stringify(apiShape))
    check('C9 运行时：onPanelSnapshot 返回取消订阅函数', apiShape.snapshot === 'function')

    // ⚠️ 不要再用 `host.setViewport.length` 判 arity —— contextBridge 暴露的是代理函数，
    // `.length` 恒为 0（stage 3 实测 arity=0 而 preload 明明有第二参）⇒ 断言本身脆弱。
    // 改用**行为探针**：给一个不存在的目标窗口键上报 viewport，必须被接受，
    // 且**不得**覆写主窗自己的槽位（裁定 6：按窗口分槽）。
    const vpProbe = await evaluate(`(async () => {
      const before = await window.ecclaw.host.status()
      try {
        await window.ecclaw.host.setViewport(null, 'ecclaw-c9-probe')
      } catch (e) {
        return { ok: false, err: String((e && e.message) || e) }
      }
      const after = await window.ecclaw.host.status()
      return { ok: true, before: before && before.bounds, after: after && after.bounds }
    })()`)
    check('C9 运行时：host.setViewport 接受目标窗口参数（第二参被接受）', vpProbe.ok === true,
      JSON.stringify(vpProbe))
    check('C9 运行时：按窗口分槽 ⇒ 异窗上报不覆写主窗 viewport',
      vpProbe.ok === true && JSON.stringify(vpProbe.before) === JSON.stringify(vpProbe.after),
      JSON.stringify(vpProbe))
    // 静态口径：preload 确实把第二参透给主进程
    check('C9 preload：set-viewport 透传目标窗口参数',
      /setViewport:\s*\([^)]*target\?/s.test(preloadSrc) &&
      preloadSrc.includes("ipcRenderer.invoke('host:set-viewport', bounds, target)"))

    // 广播可达：触发一次标签页广播 → 渲染侧收到面板快照
    const snapSeen = await evaluate(`(async () => {
      let got = null
      const off = window.ecclaw.browser.onPanelSnapshot((s) => { got = s })
      const tabs = await window.ecclaw.host.tabs()
      await window.ecclaw.host.reorderTabs(tabs.map((t) => t.tabId))
      const end = Date.now() + 4000
      while (Date.now() < end && !got) { await new Promise((r) => setTimeout(r, 100)) }
      off()
      if (!got) return { ok: false }
      return {
        ok: true,
        mode: got.mode,
        alwaysOnTop: got.alwaysOnTop,
        tabs: Array.isArray(got.tabs) ? got.tabs.length : -1,
        hasGroups: Array.isArray(got.groups),
        hasEntries: Array.isArray(got.groupEntries),
        activeTabId: got.activeTabId === undefined ? 'missing' : got.activeTabId
      }
    })()`)
    check('C9 运行时：主进程广播 → 渲染侧收到面板快照', snapSeen.ok === true, JSON.stringify(snapSeen))
    check('C9 运行时：快照字段齐备（mode/alwaysOnTop/tabs/groups/activeTabId）',
      snapSeen.ok === true && snapSeen.mode === 'embedded' && snapSeen.alwaysOnTop === true &&
      snapSeen.tabs >= 0 && snapSeen.hasGroups && snapSeen.hasEntries,
      JSON.stringify(snapSeen))

    /* ---------- C12 · 分离窗窗口控件（红绿灯组）+ 停止加载 ----------
       口径：①DOM/样式/接线静态断言 ②真开分离窗做**关键交互断言**
             （点「关闭」⇒ 窗口控件 IPC 全链打通 ⇒ 合并回主窗口，不销毁标签页）。
       依据：docs/relay/stage-1-inventory.md §1（D1/D2）/§3（第 1~5 行判定）。 */

    // ① DOM：窗口按钮组三颗圆点 + 无障碍 + no-drag
    check('C12 渲染：分离窗含窗口按钮组容器（no-drag）',
      detHtml.includes('id="wb-window-controls"') &&
      detHtml.includes('class="wb-window-controls no-drag"'))
    for (const id of ['btn-window-close', 'btn-window-minimize', 'btn-window-zoom']) {
      check(`C12 渲染：窗口按钮组含 ${id}`, detHtml.includes(`id="${id}"`))
    }
    check('C12 渲染：三颗按钮带 aria-label（关闭/最小化/缩放）',
      detHtml.includes('aria-label="关闭"') &&
      detHtml.includes('aria-label="最小化"') &&
      detHtml.includes('aria-label="缩放"'))
    check('C12 渲染：置顶按钮带 aria-pressed / aria-label',
      /id="btn-pin-on-top"[\s\S]{0,400}aria-pressed="false"/.test(detHtml) &&
      detHtml.includes('aria-label="窗口置顶"'))
    check('C12 渲染：含停止加载按钮（缺省隐藏）',
      /id="btn-stop"[\s\S]{0,300}\bhidden\b/.test(detHtml))

    // ② 样式：三色圆点 / 失焦降灰 / hover 显符号 / no-drag
    check('C12 样式：三色圆点 token 齐备',
      detCss.includes('--traffic-close') && detCss.includes('--traffic-minimize') &&
      detCss.includes('--traffic-zoom'))
    check('C12 样式：失焦态变量与降灰规则',
      detCss.includes('--traffic-unfocused-bg') && detCss.includes('--traffic-unfocused-border') &&
      detCss.includes("[data-window-focus='0'] .wb-traffic-btn"))
    check('C12 样式：hover 才显符号 + no-drag（不得抢拖拽区）',
      detCss.includes('.wb-traffic-btn:hover .wb-traffic-symbol') &&
      detCss.includes('-webkit-app-region: no-drag'))
    check('C12 样式：hidden 优先级（.wb-btn[hidden]）',
      detCss.includes('.wb-btn[hidden] { display: none; }'))

    // ③ 渲染侧接线
    check('C12 渲染：缩放语义 Alt=最大化 / 否则全屏（达笔口径）',
      /altKey[\s\S]{0,240}toggleMaximize/.test(detTs) &&
      /altKey[\s\S]{0,240}toggleFullscreen/.test(detTs))
    check('C12 渲染：三颗按钮都接到窗口控件桥',
      detTs.includes('windowCtl.close()') && detTs.includes('windowCtl.minimize()') &&
      detTs.includes('windowCtl.toggleMaximize()') && detTs.includes('windowCtl.toggleFullscreen()'))
    check('C12 渲染：停止按钮接宿主 host.stop（零新 IPC 语义）',
      detTs.includes('api.host.stop()'))
    check('C12 渲染：加载中切「停止」（loading 驱动）',
      detTs.includes('active?.loading === true') && detTs.includes('reloadBtn.hidden = loading'))
    check('C12 渲染：置顶态同步 aria-pressed',
      detTs.includes("pinBtn.setAttribute('aria-pressed'"))

    // ④ 动态：真开分离窗 → 验红绿灯 DOM → 点「关闭」⇒ 合并回主窗（IPC 全链打通）
    try {
      await evaluate(`(async () => { await window.ecclaw.browser.detach(); return true })()`)
      const dt12 = await findTarget('browser-detached.html').catch(() => null)
      check('C12 动态：分离窗 CDP 目标就绪', !!dt12)
      if (dt12) {
        const ws12 = await connect(dt12.webSocketDebuggerUrl)
        const c12 = client(ws12)
        const e12 = c12.evaluate
        await sleep(900)
        const dom12 = await e12(`(() => {
          const q = (sel) => document.querySelector(sel)
          const g = q('[data-testid="wb-window-controls"]')
          const dots = ['wb-window-close','wb-window-minimize','wb-window-zoom'].map((id) => {
            const el = q('[data-testid="' + id + '"]')
            return el ? {
              id: id,
              label: el.getAttribute('aria-label'),
              w: el.getBoundingClientRect().width,
              h: el.getBoundingClientRect().height
            } : null
          })
          const pin = q('[data-testid="wb-pin-on-top"]')
          const reload = q('[data-testid="wb-reload"]')
          const stop = q('[data-testid="wb-stop"]')
          return {
            group: !!g,
            groupClass: g ? g.className : null,
            dots: dots,
            stop: !!stop,
            stopHidden: stop ? stop.hidden : null,
            reloadHidden: reload ? reload.hidden : null,
            pinPressed: pin ? pin.getAttribute('aria-pressed') : null,
            focusAttr: document.documentElement.getAttribute('data-window-focus'),
            winApi: typeof (window.ecclaw.window && window.ecclaw.window.minimize)
          }
        })()`)
        check('C12 动态：分离窗含窗口按钮组容器（no-drag）',
          dom12.group === true && /no-drag/.test(String(dom12.groupClass)),
          JSON.stringify(dom12.groupClass))
        check('C12 动态：三颗圆点齐备、各带 aria-label、尺寸 12px',
          Array.isArray(dom12.dots) && dom12.dots.length === 3 &&
          dom12.dots.every((d) => d && typeof d.label === 'string' && d.label.length > 0) &&
          dom12.dots.every((d) => Math.abs(d.w - 12) < 0.75 && Math.abs(d.h - 12) < 0.75),
          JSON.stringify(dom12.dots))
        check('C12 动态：置顶按钮 aria-pressed 已同步',
          dom12.pinPressed === 'true' || dom12.pinPressed === 'false', String(dom12.pinPressed))
        check('C12 动态：分离窗拿到窗口控件桥（window.ecclaw.window）',
          dom12.winApi === 'function', String(dom12.winApi))
        check('C12 动态：窗口聚焦态已上报（data-window-focus）',
          dom12.focusAttr === '1' || dom12.focusAttr === '0', String(dom12.focusAttr))
        check('C12 动态：刷新 / 停止 二选一（按 loading 切）',
          dom12.stop === true && dom12.reloadHidden !== dom12.stopHidden,
          JSON.stringify({ reloadHidden: dom12.reloadHidden, stopHidden: dom12.stopHidden }))

        // C12 动态：加载中把「刷新」换成「停止」→ 点「停止」真能掐断加载（6s 慢响应）
        const slowUrl12 = `http://127.0.0.1:${PORT}/slow`
        const t0_12 = Date.now()
        // 不能 await：host.navigate 内部 await safeLoad ⇒ 会阻塞到慢响应到达（6s）才返回，
        // 那样等我们再看按钮时加载早已结束 ⇒ 永远观察不到「停止」。必须 fire-and-forget。
        await evaluate(`(() => { window.ecclaw.host.navigate(${JSON.stringify(slowUrl12)}, true).catch(() => {}); return true })()`)
        const readNav12 = `(() => {
          const reload = document.querySelector('[data-testid="wb-reload"]')
          const stop = document.querySelector('[data-testid="wb-stop"]')
          return { reloadHidden: reload ? reload.hidden : null, stopHidden: stop ? stop.hidden : null }
        })()`
        let loadingUi12 = null
        for (let i = 0; i < 20; i++) {
          loadingUi12 = await e12(readNav12)
          if (loadingUi12 && loadingUi12.stopHidden === false) break
          await sleep(150)
        }
        check('C12 动态：加载中「刷新」换成「停止」',
          loadingUi12 && loadingUi12.stopHidden === false && loadingUi12.reloadHidden === true,
          JSON.stringify(loadingUi12))
        await e12(`(() => {
          const b = document.querySelector('[data-testid="wb-stop"]')
          if (!b) return false
          b.click()
          return true
        })()`)
        let stoppedUi12 = null
        for (let i = 0; i < 20; i++) {
          stoppedUi12 = await e12(readNav12)
          if (stoppedUi12 && stoppedUi12.reloadHidden === false) break
          await sleep(150)
        }
        const elapsed12 = Date.now() - t0_12
        check('C12 动态：点「停止」⇒ 加载被掐断（6s 慢响应到达前就回到「刷新」）',
          stoppedUi12 && stoppedUi12.reloadHidden === false && elapsed12 < 5000,
          `elapsed=${elapsed12}ms ${JSON.stringify(stoppedUi12)}`)

        // 服务端侧铁证：请求确实到达过（hits≥1），但 6s 后响应从未送达（delivered=0）
        // ⇒ 「停止」不是只翻了 UI 状态，而是真把这次加载掐断了。
        await sleep(6500)
        check('C12 动态：服务端侧证实加载真被掐断（请求到达过但响应从未送达）',
          slowHits >= 1 && slowDelivered === 0, JSON.stringify({ slowHits, slowDelivered }))

        // 点「关闭」⇒ 合并回主窗口（窗口控件 IPC 全链：preload → ipcMain → BrowserWindow.close → mergePanel）
        const clicked = await e12(`(() => {
          const b = document.querySelector('[data-testid="wb-window-close"]')
          if (!b) return false
          b.click()
          return true
        })()`)
        check('C12 动态：点得到「关闭」按钮', clicked === true)
        await sleep(1200)
        const merged12 = await evaluate(`(() => {
          const e = document.querySelector('[data-testid="wb-tabs"]')
          return e ? e.getAttribute('data-mode') : null
        })()`)
        check('C12 动态：点「关闭」⇒ 分离窗合并回主窗口（模式回 embedded，不销毁标签页）',
          merged12 === 'embedded', String(merged12))
        let gone12 = null
        for (let i = 0; i < 10; i++) {
          gone12 = await findTarget('browser-detached.html').catch(() => null)
          if (!gone12) break
          await sleep(400)
        }
        check('C12 动态：关闭后分离窗窗口已销毁', !gone12)
        try { ws12.close() } catch {}
      }
    } finally {
      try { await evaluate(`(async () => { await window.ecclaw.browser.merge(); return true })()`) } catch {}
    }
  }

  /* ---------- C10 · 分离窗查找条（R6）+ 主窗联关（R2） ----------
     口径：契约零改动 ⇒ 断言面 = ①分离窗查找条 DOM/CSS ②渲染侧行为移植
             ③主窗 close 联关 ④主窗归属守卫。
     依据：docs/relay/stage-1-inventory.md §4（J1-J9）/ §5（Stage 2 写集）。
     R2 的动态观察需 OS 级 PID 观察且会终止实例 → 按 U4 口径 SKIP-with-reason。 */
  {
    const REPO10 = path.resolve(__dirname, '..', '..')
    const readSrc10 = (rel) => {
      try { return fs.readFileSync(path.join(REPO10, rel), 'utf8') } catch { return '' }
    }
    const detHtml10 = readSrc10('src/browser-detached.html')
    const detTs10 = readSrc10('src/browser-detached/main.ts')
    const detCss10 = readSrc10('src/browser-detached/browser-detached.css')
    const indexSrc10 = readSrc10('electron/main/index.ts')
    const wbSrc10 = readSrc10('src/views/Workbench.tsx')

    // ① 分离窗查找条 DOM：wb-find 族 + 缺省隐藏 + 插在导航条与页面区之间
    const iNav = detHtml10.indexOf('id="nav-bar"')
    const iFind = detHtml10.indexOf('id="wb-find"')
    const iPage = detHtml10.indexOf('class="wb-page"')
    check('C10 分离窗：查找条 DOM 在 nav-bar 与 wb-page 之间（在流横条）',
      iNav >= 0 && iFind > iNav && iPage > iFind, `nav=${iNav} find=${iFind} page=${iPage}`)
    for (const id of ['wb-find-input', 'wb-find-count', 'wb-find-prev', 'wb-find-next', 'wb-find-close']) {
      check(`C10 分离窗：查找条含 ${id}`, detHtml10.includes(`data-testid="${id}"`))
    }
    check('C10 分离窗：查找条缺省隐藏（hidden 属性）',
      /<div id="wb-find"[^>]*\bhidden\b/.test(detHtml10))

    // ② 渲染侧行为移植（达笔 ∪ 主窗）
    check('C10 分离窗：120ms 防抖常量', detTs10.includes('FIND_DEBOUNCE_MS = 120') && detTs10.includes('setTimeout'))
    check('C10 分离窗：IME 保护 + compositionend 补发',
      detTs10.includes('isComposing') && detTs10.includes('keyCode === 229') &&
      detTs10.includes('compositionend') && detTs10.includes('compositionstart'))
    check('C10 分离窗：复用 host:find-* 链路（零 IPC 改动）',
      detTs10.includes("api.host.findInPage(q, { forward: true, restart: true })") &&
      detTs10.includes('api.host.stopFindInPage()') &&
      detTs10.includes('api.host.onFindResult') && detTs10.includes('api.host.onFindCommand'))
    check('C10 分离窗：stepFind 快路径 + 自愈移植', detTs10.includes('function stepFind') && detTs10.includes('findWaiters'))
    check('C10 分离窗：键位 Enter/Shift+Enter/Esc/Ctrl+F/Ctrl+G',
      detTs10.includes("e.key === 'Enter'") && detTs10.includes('e.shiftKey') &&
      detTs10.includes("e.key === 'Escape'") && detTs10.includes("'f' || e.key === 'F'") &&
      detTs10.includes("'g' || e.key === 'G'"))
    check('C10 分离窗：无结果 0/0 红字（is-empty 类）',
      detTs10.includes("classList.toggle('is-empty'") && detCss10.includes('.wb-find.is-empty'))
    check('C10 分离窗：hidden 优先级样式', detCss10.includes('.wb-find[hidden] { display: none; }'))
    check('C10 分离窗：计数 n/m 文案', detTs10.includes('findState.index}/${findState.count}'))
    check('C10 分离窗：切页 / 模式变化收条',
      detTs10.includes('handleSnapshotForFind') && detTs10.includes('snap.activeTabId !== lastFindTabId'))

    // ③ R2：主窗 close ⇒ 销毁分离窗（不合并），before-quit 兜底
    check('C10 R2：主窗 close 处理器存在', /mainWindow\.on\('close',\s*\(\)\s*=>\s*\{[^}]*destroyDetachedOnMainClose/.test(indexSrc10))
    check('C10 R2：销毁辅助用 destroy 绕过 merge 拦截',
      /function destroyDetachedOnMainClose\(\)[^}]*win\.destroy\(\)/s.test(indexSrc10))
    check('C10 R2：before-quit 兜底销毁',
      /before-quit',\s*\(\)\s*=>\s*\{[^}]*destroyDetachedOnMainClose/s.test(indexSrc10))
    check('C10 R2：分离窗自身 close 的 merge 语义未改（用户直接关分离窗仍合并）',
      indexSrc10.includes('e.preventDefault()') && indexSrc10.includes('mergePanel()'))

    // ④ J5：主窗归属守卫 + 模式切换收条
    check('C10 J5：主窗 onFindCommand 有 detached 守卫',
      /onFindCommand\(\(cmd\)\s*=>\s*\{[^}]*panelMode === 'detached'\)\s*return/s.test(wbSrc10))
    check('C10 J5：主窗模式变化收查找条', wbSrc10.includes('lastFindModeRef'))

    // ⑤ 动态 R6：分离窗查找条可见反馈（开窗 → Ctrl+F → 输入 → 计数 → 无结果 → Esc → 合并回来）
    try {
      const FIND_URL10 = `http://127.0.0.1:${PORT}/find`
      await evaluate(`(async () => { await window.ecclaw.host.navigate(${JSON.stringify(FIND_URL10)}, true); return true })()`)
      await waitFor(`(async () => { const l = await window.ecclaw.host.tabs(); const a = l.find(t=>t.active); return a && a.url.indexOf('/find') >= 0 })()`, 8000)
      await evaluate(`(async () => { await window.ecclaw.browser.detach(); return true })()`)
      const dt = await findTarget('browser-detached.html').catch(() => null)
      check('C10 动态：分离窗 CDP 目标就绪', !!dt)
      if (dt) {
        const dws = await connect(dt.webSocketDebuggerUrl)
        const dc = client(dws)
        const dq = (sel) => dc.evaluate(`(() => { const e = document.querySelector('${sel}'); return e ? e.textContent : null })()`)
        const dEval = dc.evaluate
        await sleep(600)
        check('C10 动态：查找条缺省隐藏',
          (await dEval(`(() => { const e = document.querySelector('[data-testid="wb-find"]'); return !!e && e.hidden })()`)) === true)
        await dEval(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', ctrlKey: true, bubbles: true }))`)
        await sleep(300)
        check('C10 动态：Ctrl+F 在分离窗打开查找条',
          (await dEval(`(() => { const e = document.querySelector('[data-testid="wb-find"]'); return !!e && !e.hidden })()`)) === true)
        check('C10 动态：打开后焦点在查找输入框',
          (await dEval(`document.activeElement && document.activeElement.getAttribute('data-testid') === 'wb-find-input'`)) === true)
        await dEval(`(() => {
          const inp = document.querySelector('[data-testid="wb-find-input"]')
          if (!inp) return false
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
          setter.call(inp, 'ecclawfindtarget')
          inp.dispatchEvent(new Event('input', { bubbles: true }))
          return true
        })()`)
        const dCnt = await (async () => {
          const end = Date.now() + 8000
          while (Date.now() < end) {
            const t = String((await dq('[data-testid="wb-find-count"]')) || '').trim()
            if (/^1\/4$/.test(t)) return t
            await sleep(250)
          }
          return null
        })()
        check('C10 动态：输入后 120ms 防抖计为 1/4', dCnt === '1/4', `count=${JSON.stringify(dCnt)}`)
        await dEval(`(() => { const b = document.querySelector('[data-testid="wb-find-next"]'); if (!b) return false; b.click(); return true })()`)
        await sleep(800)
        const dCnt2 = String((await dq('[data-testid="wb-find-count"]')) || '').trim()
        check('C10 动态：点「下一个」计数前进到 2/4', dCnt2 === '2/4', `count=${JSON.stringify(dCnt2)}`)
        await dEval(`(() => {
          const inp = document.querySelector('[data-testid="wb-find-input"]')
          if (!inp) return false
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
          setter.call(inp, 'zzz-no-such-text')
          inp.dispatchEvent(new Event('input', { bubbles: true }))
          return true
        })()`)
        const dEmpty = await (async () => {
          const end = Date.now() + 8000
          while (Date.now() < end) {
            const t = String((await dq('[data-testid="wb-find-count"]')) || '').trim()
            if (t === '0/0') return t
            await sleep(250)
          }
          return null
        })()
        check('C10 动态：无结果显示 0/0', dEmpty === '0/0', `count=${JSON.stringify(dEmpty)}`)
        check('C10 动态：无结果态染红（is-empty 类）',
          (await dEval(`(() => { const e = document.querySelector('[data-testid="wb-find"]'); return !!e && e.classList.contains('is-empty') })()`)) === true)
        await dEval(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`)
        await sleep(300)
        check('C10 动态：Esc 收条',
          (await dEval(`(() => { const e = document.querySelector('[data-testid="wb-find"]'); return !!e && e.hidden })()`)) === true)
        try { dws.close() } catch {}
      }
    } finally {
      // 无论上面成败都要并回主窗：后续（Stage 3 其余套件 / 本套件收尾）依赖 embedded
      try { await evaluate(`(async () => { await window.ecclaw.browser.merge(); return true })()`) } catch {}
      const restored = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-tabs"]'); return !!e && e.getAttribute('data-mode') === 'embedded' })()`, 8000)
      check('C10 动态：合并回主窗恢复 embedded', restored === true)
    }

    // ⑥ 动态 R2（进程退出）按 U4 口径 SKIP
    console.log('[*] SKIP C10 R2 动态观察（主窗关闭 ⇒ 进程退出需 OS 级 PID 观察且会终止共享实例；U4 口径，静态断言已覆盖接线）')
  }

  /* ---------- C11 · A：运行时归属补快照（分离窗按 tabId 归属，导航不闪掉组） ----------
   * 口径：主窗 state（tabId→groupId）经 browser.syncGroups 上报主进程（纯内存）→ 快照带 tabGroupOf；
   *   分离窗 groupIdOfTab 运行时优先 → 导航改 URL（派生键失效）后 wb-tab 仍 data-group-id。 */
  {
    // 静态：契约 / 通道 / 渲染侧接线（零产品码即可复核）
    const REPO11 = path.resolve(__dirname, '..', '..')
    const rs11 = (rel) => { try { return fs.readFileSync(path.join(REPO11, rel), 'utf8') } catch { return '' } }
    check('C11 A：快照载荷含可选 tabGroupOf', rs11('electron/shared/types.ts').includes('tabGroupOf?'))
    check('C11 A：新增 sync-groups IPC handle', rs11('electron/main/index.ts').includes("'browser:cmd:sync-groups'"))
    check('C11 A：preload 暴露 browser.syncGroups', rs11('electron/preload/index.ts').includes('syncGroups:'))
    check('C11 A：主进程运行时缓存 setter', rs11('electron/main/browser-host.ts').includes('setRuntimeGroupCache'))
    check('C11 A：分离窗 groupIdOfTab 运行时优先',
      /function groupIdOfTab\([\s\S]{0,220}tabGroupOf\?\.\[tab\.tabId\]/.test(rs11('src/browser-detached/main.ts')))
    check('C11 A：主窗上报 effect 不依赖 tabs',
      /syncGroups\(\{\s*groups,\s*tabGroupOf\s*\}\)[\s\S]{0,80}\},\s*\[groups,\s*tabGroupOf,\s*groupsLoaded\]/.test(rs11('src/views/Workbench.tsx')))

    try {
      // 保证有一个真实标签并给它建一个分组（右键 → 添加到新分组 / 添加到分组→新建）
      await evaluate(`(async () => { await window.ecclaw.host.openTab('http://127.0.0.1:${PORT}/c11a'); return true })()`)
      await sleep(1200)
      const aList = await tabs()
      const aTab = aList[aList.length - 1]
      const aOldChips = await evaluate(`Array.from(document.querySelectorAll('[data-group-chip]')).map((c) => c.getAttribute('data-group-chip'))`)
      await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-tab-${aTab && aTab.tabId}"]'); if (!e) return false; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 140, clientY: 60 })); return true })()`)
      await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx"]')`, 4000)
      if (await evaluate(`!!document.querySelector('[data-testid="wb-tab-ctx-group-add"]')`)) {
        await click('wb-tab-ctx-group-add')
        await waitFor(`!!document.querySelector('[data-testid="wb-tab-ctx-group-submenu"]')`, 4000)
        await click('wb-tab-ctx-group-new')
      } else {
        await click('wb-tab-ctx-group-create')
      }
      await sleep(1000)
      const aNewChips = await evaluate(`Array.from(document.querySelectorAll('[data-group-chip]')).map((c) => c.getAttribute('data-group-chip'))`)
      const aGid = aNewChips.find((id) => !aOldChips.includes(id)) || null
      check('C11 A 准备：已建分组并归属', !!aGid && !!aTab, JSON.stringify({ aGid, tabId: aTab && aTab.tabId }))
      if (aGid && aTab) {
        // 运行时上报是异步的 → 等一下确保主进程缓存已就绪再分离
        await sleep(600)
        await evaluate(`(async () => { await window.ecclaw.host.switchTab(${aTab.tabId}); await window.ecclaw.browser.detach(); return true })()`)
        const dtA = await findTarget('browser-detached.html').catch(() => null)
        check('C11 A 动态：分离窗就绪', !!dtA)
        if (dtA) {
          const aws = await connect(dtA.webSocketDebuggerUrl)
          const ac = client(aws)
          const aEval = ac.evaluate
          // 分离窗先按运行时归属渲染
          const beforeGid = await (async () => {
            const end = Date.now() + 8000
            while (Date.now() < end) {
              const g = await aEval(`(() => { const e = document.querySelector('[data-testid="wb-tab-${aTab.tabId}"]'); return e ? e.getAttribute('data-group-id') : null })()`)
              if (g) return g
              await sleep(250)
            }
            return null
          })()
          check('C11 A：分离窗按运行时归属渲染分组', beforeGid === aGid, `gid=${beforeGid} expect=${aGid}`)
          // 主窗把该组标签导航到新 URL（派生键改变）→ 广播快照
          await evaluate(`(async () => { await window.ecclaw.host.navigate('http://127.0.0.1:${PORT}/c11a-moved', true); return true })()`)
          await sleep(1200)
          const afterGid = await aEval(`(() => { const e = document.querySelector('[data-testid="wb-tab-${aTab.tabId}"]'); return e ? e.getAttribute('data-group-id') : null })()`)
          check('C11 A：导航后分离窗仍保持分组（不闪掉组）', afterGid === aGid, `gid=${afterGid} expect=${aGid}`)
          try { aws.close() } catch {}
        }
      }
    } finally {
      try { await evaluate(`(async () => { await window.ecclaw.browser.merge(); return true })()`) } catch {}
      await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-tabs"]'); return !!e && e.getAttribute('data-mode') === 'embedded' })()`, 8000)
    }
  }

  console.log(`\nRESULT: ${pass} PASS / ${fail} FAIL`)
  server.close()
  ws.close()
  process.exit(fail > 0 ? 1 : 0)
})().catch((e) => { console.error('E2E ERROR:', e.message); process.exit(2) })

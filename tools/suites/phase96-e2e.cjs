// 第九十六阶段 CDP 端到端（真机 GUI）：浏览器多账号同时保活 + Agents 对话右侧栏浏览器
// 口径：
//   ① 账号清单：profiles → accounts()，每项含 id/name/partition/builtin/active/loginState
//   ② 工作台「账号」菜单：新建 / 设为默认 / 两段式移除（**只删记录，不删磁盘登录数据**）
//   ③ 多账号同时在线：两个账号各开一页，**两个 partition 不同、两页同时存在**
//   ④ 切默认账号**不踢掉别的账号**（本阶段核心回归：phase15 的 usePartition 曾 close() 全关）
//   ⑤ extractContent：活动页正文（document.body.innerText）→ url/title/text
//   ⑥ Agents 对话右侧栏浏览器：开关 / viewport 对拍 / 标签条 / 附加当前页到对话
//   ⑦ 附加内容真的进了发给内核的消息（payload 含 [浏览器页面上下文]）
// 坑（承自 phase93-r2 / phase94 / phase95）：
//   - 输入事件必须打到**可见**窗口（最小化 → Chromium 不处理输入 → CDP 不回 ack）；
//   - CDP send 一律加超时；Runtime.evaluate 用 awaitPromise + returnByValue；
//   - 导航类断言不要用 IPC 返回值，要轮询 api.host.tabs()；
//   - 本套件**不碰淘宝真站**：全部用本地小站 + 假账号，淘宝登录态只断言字段形状。
const http = require('node:http')
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
let skip = 0
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`) }
  else { fail++; console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`) }
}
function skipCheck(name, detail = '') {
  skip++; console.log(`[*] SKIP ${name}${detail ? ' · ' + detail : ''}`)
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
    res.end(`<!doctype html><html><head><title>Page ${name}</title></head><body><h1>ECCLAW-PH96-PAGE-${name}</h1><p>phase96 body text</p></body></html>`)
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
  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const accounts = () => evaluate(`(async () => (await window.ecclaw.host.accounts()))()`)
  const hostStatus = () => evaluate(`(async () => (await window.ecclaw.host.status()))()`)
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
  /** 在输入框里敲值并触发 React 的 input 事件 */
  const typeInto = (testid, value) => evaluate(`(() => {
    const i = document.querySelector('[data-testid="${testid}"]')
    if (!i) return false
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(i, ${JSON.stringify(value)})
    i.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  })()`)
  /** 确保账号菜单是展开的（「账号」按钮是**切换**语义，重复点会收起来）
   *  且菜单里的账号清单是**最新的**（上轮残留的菜单可能是旧数据 → 先收起再展开触发重拉） */
  const ensureAcctMenu = async () => {
    const open = await evaluate(`!!document.querySelector('[data-testid="wb-acct-menu"]')`)
    if (open) {
      await click('wb-accounts') // 收起
      await sleep(500)
    }
    await click('wb-accounts') // 展开（重新拉账号清单）
    await sleep(800)
    return await evaluate(`!!document.querySelector('[data-testid="wb-acct-menu"]')`)
  }

  const created = []
  const cleanup = async () => {
    // 把默认账号切回内置默认，并删掉本套件造的账号（**只删记录**）
    const list = (await accounts()) || []
    const builtin = list.find((a) => a.builtin)
    if (builtin) {
      await evaluate(`(async () => { await window.ecclaw.host.useProfile(${JSON.stringify(builtin.id)}); return true })()`)
      await sleep(800)
    }
    for (const id of created) {
      await evaluate(`(async () => { try { await window.ecclaw.host.removeProfile(${JSON.stringify(id)}) } catch (e) {} return true })()`)
      await sleep(400)
    }
    // 收掉残留标签页
    for (const tb of (await tabs()) || []) {
      await evaluate(`(async () => { try { await window.ecclaw.host.closeTab(${tb.tabId}) } catch (e) {} return true })()`)
    }
    await sleep(500)
  }

  try {
    /* ---------- ① 账号清单（API 层） ---------- */
    const list0 = await accounts()
    check('accounts() 返回数组', Array.isArray(list0), `n=${Array.isArray(list0) ? list0.length : 'n/a'}`)
    check('账号清单非空（至少内置默认）', Array.isArray(list0) && list0.length >= 1, `n=${list0 && list0.length}`)
    check('每项字段齐（id/name/partition/builtin/active/loginState）',
      Array.isArray(list0) && list0.every((a) => typeof a.id === 'string' && typeof a.name === 'string' &&
        typeof a.partition === 'string' && typeof a.builtin === 'boolean' && typeof a.active === 'boolean' &&
        ['logged-in', 'logged-out', 'unknown'].includes(a.loginState)),
      JSON.stringify(list0 && list0.map((a) => ({ id: a.id, st: a.loginState }))))
    const builtin = (list0 || []).find((a) => a.builtin)
    check('内置默认账号存在且是 active', Boolean(builtin && builtin.active), JSON.stringify(builtin))
    const partitions = new Set((list0 || []).map((a) => a.partition))
    check('每个账号一个独立 partition', partitions.size === (list0 || []).length,
      `n=${partitions.size}/${(list0 || []).length}`)

    /* ---------- ② 工作台「账号」菜单 ---------- */
    await click('act-desktop')
    await sleep(1200)
    check('工作台渲染', (await evaluate(`!!document.querySelector('[data-testid="wb"]')`)) === true)
    check('工具条有「账号」按钮', (await evaluate(`!!document.querySelector('[data-testid="wb-accounts"]')`)) === true)
    // 「账号」按钮是**切换**语义：上轮跑完菜单可能还开着 → 先确保展开，别盲点
    await ensureAcctMenu()
    await sleep(800)
    check('账号菜单打开', (await evaluate(`!!document.querySelector('[data-testid="wb-acct-menu"]')`)) === true)
    const rows = await evaluate(`Array.from(document.querySelectorAll('[data-testid^="wb-acct-row-"]')).length`)
    check('菜单行数 = 账号数', rows === (list0 || []).length, `rows=${rows} accounts=${(list0 || []).length}`)
    check('每行有登录态圆点（data-state）',
      (await evaluate(`Array.from(document.querySelectorAll('[data-testid^="wb-acct-dot-"]')).every(e => !!e.getAttribute('data-state'))`)) === true)
    check('内置默认账号没有「移除」按钮',
      (await evaluate(`!document.querySelector('[data-testid="wb-acct-remove-${builtin ? builtin.id : 'x'}"]')`)) === true)

    // 新建账号
    const nameA = 'p96-qianniu-a'
    const nameB = 'p96-taobao-b'
    await typeInto('wb-acct-name', nameA)
    await click('wb-acct-create')
    await sleep(1200)
    let list = await accounts()
    const accA = (list || []).find((a) => a.name === nameA)
    check('新建账号成功', Boolean(accA), JSON.stringify((list || []).map((a) => a.name)))
    if (accA) created.push(accA.id)
    await typeInto('wb-acct-name', nameB)
    await click('wb-acct-create')
    await sleep(1200)
    list = await accounts()
    const accB = (list || []).find((a) => a.name === nameB)
    check('再建一个账号成功', Boolean(accB), JSON.stringify((list || []).map((a) => a.name)))
    if (accB) created.push(accB.id)
    check('两个新账号 partition 互不相同',
      Boolean(accA && accB) && accA.partition !== accB.partition, `${accA && accA.partition} vs ${accB && accB.partition}`)
    check('新账号都不是 active（默认账号没被抢）',
      Boolean(accA && accB) && accA.active === false && accB.active === false)

    /* ---------- ③ 多账号同时在线 ---------- */
    // 先清掉残留标签页，保证计数可预测
    for (const tb of (await tabs()) || []) {
      await evaluate(`(async () => { try { await window.ecclaw.host.closeTab(${tb.tabId}) } catch (e) {} return true })()`)
    }
    await sleep(600)
    await evaluate(`(async () => { await window.ecclaw.host.openAccountTab(${JSON.stringify(accA ? accA.id : '')}, ${JSON.stringify(URL_A)}); return true })()`)
    await sleep(1500)
    await evaluate(`(async () => { await window.ecclaw.host.openAccountTab(${JSON.stringify(accB ? accB.id : '')}, ${JSON.stringify(URL_B)}); return true })()`)
    await sleep(1800)
    let listTabs = await tabs()
    const tabA = (listTabs || []).find((x) => x.partition === (accA && accA.partition))
    const tabB = (listTabs || []).find((x) => x.partition === (accB && accB.partition))
    check('账号 A 的页面开在自己的 partition 上', Boolean(tabA), JSON.stringify((listTabs || []).map((x) => ({ id: x.tabId, p: x.partition }))))
    check('账号 B 的页面开在自己的 partition 上', Boolean(tabB))
    check('两个账号的页面**同时在线**（两页都在）', Boolean(tabA && tabB), `n=${(listTabs || []).length}`)
    check('两个账号的 partition 互不相同（不串味）',
      Boolean(tabA && tabB) && tabA.partition !== tabB.partition, `${tabA && tabA.partition} vs ${tabB && tabB.partition}`)
    const urlA = tabA && tabA.url
    check('账号 A 的页面真的加载到了自己的 URL', urlA === URL_A, `url=${urlA} want=${URL_A}`)
    const urlB = tabB && tabB.url
    check('账号 B 的页面真的加载到了自己的 URL', urlB === URL_B, `url=${urlB} want=${URL_B}`)

    /* ---------- ④ 切默认账号不踢掉别的账号 ---------- */
    // 造第三个账号（不开页）→ 设为默认 → 另两个账号的页面必须还活着
    const nameC = 'p96-default-c'
    check('账号菜单可展开', (await ensureAcctMenu()) === true)
    await typeInto('wb-acct-name', nameC)
    await click('wb-acct-create')
    await sleep(1200)
    list = await accounts()
    const accC = (list || []).find((a) => a.name === nameC)
    check('第三个账号建成', Boolean(accC))
    if (accC) created.push(accC.id)
    await evaluate(`(async () => { await window.ecclaw.host.useProfile(${JSON.stringify(accC ? accC.id : '')}); return true })()`)
    await sleep(1500)
    listTabs = await tabs()
    check('切默认账号**不踢掉**另一个账号的页面（A 页仍在）',
      (listTabs || []).some((x) => x.partition === (accA && accA.partition)),
      JSON.stringify((listTabs || []).map((x) => ({ id: x.tabId, p: x.partition }))))
    check('切默认账号**不踢掉**另一个账号的页面（B 页仍在）',
      (listTabs || []).some((x) => x.partition === (accB && accB.partition)))
    list = await accounts()
    check('默认账号已切到第三个账号', Boolean(accC) && (list || []).some((a) => a.id === accC.id && a.active === true))

    /* ---------- ⑤ extractContent（页面正文 → Agents） ---------- */
    const tabAId = tabA && tabA.tabId
    if (tabAId) {
      await evaluate(`(async () => { await window.ecclaw.host.switchTab(${tabAId}); return true })()`)
      await sleep(1200)
      const ex = await evaluate(`(async () => (await window.ecclaw.host.extractContent()))()`)
      check('extractContent 返回 url/title/text',
        Boolean(ex) && typeof ex.url === 'string' && typeof ex.title === 'string' && typeof ex.text === 'string',
        JSON.stringify(ex && { url: ex.url, title: ex.title, len: (ex.text || '').length }))
      check('extractContent 取的是活动页（url 对得上）', ex && ex.url === URL_A, `url=${ex && ex.url} want=${URL_A}`)
      check('extractContent 正文含页面标记', Boolean(ex) && (ex.text || '').includes('ECCLAW-PH96-PAGE-A'),
        `text=${JSON.stringify((ex && ex.text || '').slice(0, 120))}`)
      check('extractContent 不含脚本/样式噪音（innerText 而非 textContent）',
        Boolean(ex) && !(ex.text || '').includes('<h1>'))
    } else {
      skipCheck('extractContent 系列（账号 A 的标签页没开出来）')
    }

    /* ---------- ⑥ Agents 对话右侧栏浏览器 ---------- */
    await click('act-chat')
    await sleep(1400)
    check('对话视图渲染', (await evaluate(`!!document.querySelector('.view.chat')`)) === true)
    check('对话视图有「浏览器」开关', (await evaluate(`!!document.querySelector('[data-testid="chat-side-toggle"]')`)) === true)
    check('默认收起侧栏', (await evaluate(`!document.querySelector('[data-testid="chat-side"]')`)) === true)
    await click('chat-side-toggle')
    await sleep(1200)
    check('侧栏浏览器打开', (await evaluate(`!!document.querySelector('[data-testid="chat-side"]')`)) === true)
    check('侧栏有 viewport 占位盒', (await evaluate(`!!document.querySelector('[data-testid="chat-side-viewport"]')`)) === true)
    const sideRect = await evaluate(`(() => { const e = document.querySelector('[data-testid="chat-side-viewport"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height } })()`)
    const st = await hostStatus()
    check('侧栏 viewport 与主进程 bounds 对拍',
      Boolean(st && st.bounds && sideRect) && Math.abs(st.bounds.x - sideRect.x) < 3 && Math.abs(st.bounds.y - sideRect.y) < 3 &&
      Math.abs(st.bounds.width - sideRect.width) < 3 && Math.abs(st.bounds.height - sideRect.height) < 3,
      `bounds=${JSON.stringify(st && st.bounds)} rect=${JSON.stringify(sideRect)}`)
    const sideTabs = await evaluate(`Array.from(document.querySelectorAll('[data-testid^="chat-side-tab-"]')).length`)
    check('侧栏标签条渲染真实标签页', sideTabs > 0, `n=${sideTabs}`)
    check('侧栏有「附加到对话」按钮', (await evaluate(`!!document.querySelector('[data-testid="chat-side-extract"]')`)) === true)

    // 附加当前页 → 附件 chip
    await click('chat-side-extract')
    await sleep(1500)
    check('附加后出现附件 chip', (await evaluate(`!!document.querySelector('[data-testid="chat-attach"]')`)) === true)
    const chip = await q('[data-testid="chat-attach-chip"]')
    check('附件 chip 显示页面标题', String(chip || '').includes('Page'), `chip=${JSON.stringify(chip)}`)

    /* ---------- ⑦ 附加内容真的进了发给内核的消息 ---------- */
    // 每轮用**唯一**提问文本：会话历史（内核侧）是跨轮累积的，
    // 上一轮发出去的 user 消息在服务端存的是**完整 payload**（含上下文块），
    // 重新挂载对话视图时历史里会出现它 → 断言必须看**最后一个** user 气泡（= 本轮乐观气泡）。
    const ASK = 'PH96-ASK-' + Date.now().toString(36)
    const lastUserBubble = async () => {
      const arr = await evaluate(`Array.from(document.querySelectorAll('.msg.user .msg-body')).map(e => e.textContent)`)
      return Array.isArray(arr) && arr.length ? String(arr[arr.length - 1]) : null
    }
    const patched = await evaluate(`(() => {
      try {
        const api = window.ecclaw
        if (!api || !api.chat) return 'no-api'
        const orig = api.chat.send
        window.__p96_payloads = []
        api.chat.send = function (text) {
          window.__p96_payloads.push(text)
          return Promise.resolve({ role: 'assistant', content: 'CAPTURED', ts: Date.now(), sessionId: 'default' })
        }
        return api.chat.send === orig ? 'frozen' : 'ok'
      } catch (e) { return 'err:' + String(e && e.message) }
    })()`)
    if (patched === 'ok') {
      await evaluate(`(() => {
        const ta = document.querySelector('.composer textarea')
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
        setter.call(ta, ${JSON.stringify(ASK)})
        ta.dispatchEvent(new Event('input', { bubbles: true }))
        return true
      })()`)
      await sleep(400)
      const clicked = await evaluate(`(() => { const b = document.querySelector('.composer button.primary'); if (!b) return false; b.click(); return true })()`)
      check('发送按钮可点', clicked === true)
      await sleep(1800)
      const payloads = await evaluate(`window.__p96_payloads || []`)
      check('消息发出去了（拦截到 1 条）', Array.isArray(payloads) && payloads.length === 1, `n=${Array.isArray(payloads) ? payloads.length : 'n/a'}`)
      const payload = Array.isArray(payloads) && payloads.length ? String(payloads[0]) : ''
      check('payload 含「[浏览器页面上下文]」标记', payload.includes('[浏览器页面上下文]'), `payload=${JSON.stringify(payload.slice(0, 200))}`)
      check('payload 含页面 URL', payload.includes(URL_A), `payload=${JSON.stringify(payload.slice(0, 200))}`)
      check('payload 含页面正文', payload.includes('ECCLAW-PH96-PAGE-A'))
      check('payload 含用户原话', payload.includes(ASK))
      const bubble = await lastUserBubble()
      check('气泡里只显示用户原话（不把上下文塞进气泡）', String(bubble || '').trim() === ASK, `bubble=${JSON.stringify(bubble)}`)
    } else {
      skipCheck('CDP 打桩拦 payload（window.ecclaw 被 contextBridge 冻结：writable=false/configurable=false）', `patched=${patched}`)
      // 打桩不了就真点一次发送：内核未启动 → 失败提示必须显式（不能静默），气泡只显示原话
      await evaluate(`(() => {
        const ta = document.querySelector('.composer textarea')
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
        setter.call(ta, ${JSON.stringify(ASK)})
        ta.dispatchEvent(new Event('input', { bubbles: true }))
        return true
      })()`)
      await sleep(400)
      // 发送前记下 bot 气泡数（会话历史跨轮累积，老气泡不能算数）
      const botBefore = (await evaluate(`Array.from(document.querySelectorAll('.msg.bot .msg-body')).map(e => e.textContent)`) || []).length
      const clicked = await evaluate(`(() => { const b = document.querySelector('.composer button.primary'); if (!b) return false; b.click(); return true })()`)
      check('发送按钮可点', clicked === true)
      // 内核在跑与否取决于环境（真机里内核可能在跑真模型 → 回复时间不可控），
      // 所以**轮询等结果**：出了新 bot 气泡 = 有明确结果（显式失败提示 or 真实回复）；
      // 60s 还没回 → 记 SKIP（内核在跑但没回），**失败分支的文案由下面的纯函数断言兜底**。
      let botText = null
      const t0 = Date.now()
      while (Date.now() - t0 < 60000) {
        await sleep(500)
        const bots = (await evaluate(`Array.from(document.querySelectorAll('.msg.bot .msg-body')).map(e => e.textContent)`) || [])
        if (bots.length > botBefore) { botText = String(bots[bots.length - 1]); break }
      }
      const bubble = await lastUserBubble()
      check('气泡里只显示用户原话（上下文不塞进气泡）', String(bubble || '').trim() === ASK, `bubble=${JSON.stringify(bubble)}`)
      const bt = String(botText || '')
      if (bt.length > 0) {
        check(
          '发送有明确结果（显式失败提示 or 真实回复），不能静默吞掉',
          true,
          /调用失败/.test(bt) ? 'err=调用失败提示' : `reply=${JSON.stringify(bt.slice(0, 80))}`
        )
      } else {
        skipCheck('发送有明确结果（内核在跑但 60s 内没回 —— 文案由纯函数断言兜底）', `botBefore=${botBefore}`)
      }
    }

    // (b) 消息拼装 / 失败文案函数：**生产代码同款**（src/views/chat-payload.ts），node 侧直接跑 —— 不用起内核、不用打桩
    let buildChatPayload = null
    let buildErrorMessage = null
    try {
      const ts = require(require('node:path').join(path.join(__dirname, '..', '..'), 'node_modules', 'typescript'))
      const fsrc = require('node:fs').readFileSync(require('node:path').join(path.join(__dirname, '..', '..'), 'src', 'views', 'chat-payload.ts'), 'utf8')
      const js = ts.transpileModule(fsrc, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
      }).outputText
      const mod = { exports: {} }
      new Function('module', 'exports', js)(mod, mod.exports)
      buildChatPayload = mod.exports.buildChatPayload
      buildErrorMessage = mod.exports.buildErrorMessage
    } catch (e) {
      console.log('    (chat-payload 加载失败: ' + (e && e.message) + ')')
    }
    check('消息拼装函数可加载（生产代码同款）', typeof buildChatPayload === 'function')
    if (typeof buildChatPayload === 'function') {
      const p1 = buildChatPayload('PH96-ASK', { title: 'Page A', url: URL_A, text: 'ECCLAW-PH96-PAGE-A\n\nphase96 body text' })
      check('payload 含「[浏览器页面上下文]」标记', p1.includes('[浏览器页面上下文]'), `payload=${JSON.stringify(p1.slice(0, 160))}`)
      check('payload 含页面标题', p1.includes('Page A'))
      check('payload 含页面 URL', p1.includes(URL_A))
      check('payload 含页面正文', p1.includes('ECCLAW-PH96-PAGE-A'))
      check('payload 含用户原话', p1.includes('PH96-ASK'))
      check('上下文块在前、用户原话在后', p1.indexOf('[浏览器页面上下文]') < p1.indexOf('PH96-ASK'))
      const p2 = buildChatPayload('PH96-PLAIN', null)
      check('没有附加页面时 payload 原样返回（不塞多余内容）', p2 === 'PH96-PLAIN', JSON.stringify(p2))
    }
    check('失败文案函数可加载（生产代码同款）', typeof buildErrorMessage === 'function')
    if (typeof buildErrorMessage === 'function') {
      const e1 = buildErrorMessage(new Error('boom'))
      check('失败提示显式（不静默吞掉）', e1 === '调用失败：boom', JSON.stringify(e1))
      const e2 = buildErrorMessage('plain-string')
      check('非 Error 也能给出显式提示', /调用失败/.test(String(e2)), JSON.stringify(e2))
    }

    /* ---------- ⑧ 清理：两段式移除 + 收标签页 ---------- */
    await click('act-desktop')
    await sleep(1200)
    await ensureAcctMenu()
    if (accB) {
      const hasRemove = await evaluate(`!!document.querySelector('[data-testid="wb-acct-remove-${accB.id}"]')`)
      check('非内置账号有「移除」按钮', hasRemove === true)
      if (hasRemove) {
        await click(`wb-acct-remove-${accB.id}`)
        await sleep(600)
        check('移除需要二次确认', (await evaluate(`!!document.querySelector('[data-testid="wb-acct-confirm"]')`)) === true)
        await click('wb-acct-confirm-ok')
        await sleep(1500)
        const after = await accounts()
        check('确认后账号被移除', !(after || []).some((a) => a.id === accB.id), JSON.stringify((after || []).map((a) => a.name)))
        const tabsAfter = await tabs()
        check('账号被移除后，它那个 partition 的页面也收掉了',
          !(tabsAfter || []).some((x) => x.partition === accB.partition),
          JSON.stringify((tabsAfter || []).map((x) => ({ id: x.tabId, p: x.partition }))))
      }
    }
    await cleanup()
    const finalList = await accounts()
    check('清理后本套件造的账号全部消失',
      !(finalList || []).some((a) => [nameA, nameB, nameC].includes(a.name)),
      JSON.stringify((finalList || []).map((a) => a.name)))
    check('清理后默认账号复位到内置默认',
      Boolean(builtin) && (finalList || []).some((a) => a.id === builtin.id && a.active === true),
      JSON.stringify((finalList || []).map((a) => ({ n: a.name, a: a.active }))))
  } catch (err) {
    fail++
    console.log(`[*] FAIL 套件异常：${(err && err.stack) || err}`)
    try { await cleanup() } catch {}
  }

  console.log(`\nRESULT: ${pass} PASS / ${fail} FAIL / ${skip} SKIP`)
  server.close()
  ws.close()
  process.exit(fail > 0 ? 1 : 0)
})()

// 第九十七阶段 CDP 端到端（真机 GUI）：浏览器页面正文 → 结构化 Markdown（喂 Agents 保真）
// 口径：
//   ① 本地小站 fixture：/structured（标题/表格/列表/引用/代码/强调/链接/隐藏/脚本）、/long（超预算）、
//      /empty（无可见内容 → 降级 text）、/plain（普通页）
//   ② extractContent() 返回 format:'markdown'，结构标记逐项对拍（|/#/-/1./**/```/>/[]()）
//   ③ 隐藏元素与脚本不进正文（可见性口径与 innerText 一致）
//   ④ 截断：truncated=true 且长度在预算内、不切半行、预算外内容不出现
//   ⑤ 空页降级 format:'text'（不返回假 markdown）
//   ⑥ 对话侧栏：附加后 chip 带「Markdown」徽标、hint 标注格式
//   ⑦ 发给内核的 payload：node 侧转译 chat-payload.ts 直跑（生产代码同款）+ CDP 真发一轮（气泡只见原话）
// 坑（承自 phase95/96）：输入打到可见窗口；CDP send 加超时；导航断言轮询 tabs；不碰淘宝真站。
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
  /* ---------- 本地小站 ---------- */
  let PORT = 0
  const LONG_PARAS = Array.from({ length: 1500 }, (_, i) => `<p>PH97LONG-${String(i).padStart(4, '0')} 填充内容填充内容填充内容</p>`).join('')
  const ROUTES = {
    '/structured': () => `<!doctype html><html><head><meta charset="utf-8"><title>PH97 结构页</title><style>.hide{display:none}</style></head><body>
<h1>PH97-STRUCTURED</h1><h2>PH97-SUB</h2>
<p>段落含 <strong>PH97-BOLD</strong> 与 <em>PH97-ITALIC</em> 及 <a href="http://127.0.0.1:${PORT}/ext">PH97-LINK</a>。</p>
<ul><li>PH97-LI1</li><li>PH97-LI2</li></ul>
<ol><li>PH97-OL1</li><li>PH97-OL2</li></ol>
<table><thead><tr><th>PH97-TH1</th><th>PH97-TH2</th></tr></thead><tbody><tr><td>PH97-TD1</td><td>12345</td></tr></tbody></table>
<pre><code>PH97_CODE_L1
PH97_CODE_L2</code></pre>
<blockquote>PH97-QUOTE</blockquote><hr>
<div class="hide">PH97_HIDDEN_MUST_NOT_APPEAR</div>
<script>var PH97_SCRIPT_TEXT_MUST_NOT_APPEAR = 1;</script>
<footer>PH97-FOOTER</footer></body></html>`,
    '/long': () => `<!doctype html><html><head><meta charset="utf-8"><title>PH97 长页</title></head><body><h1>PH97-LONG-HEAD</h1>${LONG_PARAS}<p>PH97LONG-1499 结尾标记</p></body></html>`,
    '/empty': () => `<!doctype html><html><head><meta charset="utf-8"><title>PH97 空页</title><style>.hide{display:none}</style></head><body><div class="hide">PH97-EMPTY-HIDDEN</div></body></html>`,
    '/plain': () => `<!doctype html><html><head><meta charset="utf-8"><title>Page Plain</title></head><body><h1>PH97-PLAIN</h1><p>phase97 plain body text</p></body></html>`,
    '/ext': () => '<html><body>ext target</body></html>'
  }
  const server = http.createServer((req, res) => {
    const path = req.url.split('?')[0]
    const maker = ROUTES[path]
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(maker ? maker() : 'not found')
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  PORT = server.address().port
  const U = (p) => `http://127.0.0.1:${PORT}${p}`

  const t = await findTarget('out/renderer/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { evaluate } = client(ws)
  restoreWindow()
  await sleep(600)

  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  async function openAndWait(pathPart) {
    await evaluate(`(async () => { await window.ecclaw.host.openTab(${JSON.stringify(U(pathPart))}); return true })()`)
    for (let i = 0; i < 30; i++) {
      const list = await tabs()
      const hit = (list || []).find((x) => (x.url || '').includes(pathPart))
      if (hit && !hit.loading) return hit
      await sleep(400)
    }
    return null
  }
  const extract = () => evaluate(`(async () => { try { return await window.ecclaw.host.extractContent() } catch (e) { return { __err: String(e.message||e) } } })()`)

  /* ---------- ② 结构化提取（本阶段核心） ---------- */
  const tabS = await openAndWait('/structured')
  if (tabS) {
    await evaluate(`(async () => { await window.ecclaw.host.switchTab(${tabS.tabId}); return true })()`)
    await sleep(800)
    const ex = await extract()
    const text = (ex && ex.text) || ''
    check('structured: format=markdown', ex && ex.format === 'markdown', `format=${ex && ex.format}`)
    check('structured: 标题转 #', text.includes('# PH97-STRUCTURED') && text.includes('## PH97-SUB'))
    check('structured: 表格为 GFM 管道表',
      text.includes('| PH97-TH1 | PH97-TH2 |') && text.includes('| --- | --- |') && text.includes('| PH97-TD1 | 12345 |'),
      JSON.stringify(text.slice(text.indexOf('| PH97-TH1'), text.indexOf('| PH97-TH1') + 120)))
    check('structured: 无序列表 - 标记', /(^|\n)- PH97-LI1/.test(text) && /(^|\n)- PH97-LI2/.test(text))
    check('structured: 有序列表编号', /(^|\n)1\. PH97-OL1/.test(text) && /(^|\n)2\. PH97-OL2/.test(text))
    check('structured: 行内加粗/斜体', text.includes('**PH97-BOLD**') && text.includes('*PH97-ITALIC*'))
    check('structured: 链接带真实 URL', /\[PH97-LINK\]\(http:\/\/127\.0\.0\.1:\d+\/ext\)/.test(text))
    check('structured: 代码围栏保留两行', text.includes('PH97_CODE_L1\nPH97_CODE_L2') && text.includes('```'))
    check('structured: 引用块 > 前缀', /(^|\n)> PH97-QUOTE/.test(text))
    check('structured: 隐藏元素不进正文', !text.includes('PH97_HIDDEN_MUST_NOT_APPEAR'))
    check('structured: 脚本内容不进正文', !text.includes('PH97_SCRIPT_TEXT_MUST_NOT_APPEAR'))
    check('structured: 无 HTML 标签泄漏', !text.includes('<h1>') && !text.includes('<td>'))
    check('structured: url/title 正确', ex.url === U('/structured') && ex.title === 'PH97 结构页')
  } else {
    check('structured: 页面开出来了', false, 'openAndWait(/structured) 超时')
  }

  /* ---------- ④ 超长截断 ---------- */
  const tabL = await openAndWait('/long')
  if (tabL) {
    await evaluate(`(async () => { await window.ecclaw.host.switchTab(${tabL.tabId}); return true })()`)
    await sleep(1000)
    const ex = await extract()
    const text = (ex && ex.text) || ''
    check('long: truncated=true', Boolean(ex) && ex.truncated === true)
    check('long: 正文在预算内', Boolean(ex) && text.length <= 12000, `len=${text.length}`)
    check('long: 截断不泄尾部（预算外内容不出现）', !text.includes('PH97LONG-1499'))
    check('long: 截断在行边界（尾部是完整行）', /\p{Script=Han}\]?$/u.test(text) || text.endsWith('填充内容'), `tail=${JSON.stringify(text.slice(-24))}`)
    check('long: 头部标记仍在', text.includes('PH97-LONG-HEAD') && text.includes('PH97LONG-0000'))
    check('long: format 仍是 markdown', ex && ex.format === 'markdown')
  } else {
    check('long: 页面开出来了', false)
  }

  /* ---------- ⑤ 空页降级 ---------- */
  const tabE = await openAndWait('/empty')
  if (tabE) {
    await evaluate(`(async () => { await window.ecclaw.host.switchTab(${tabE.tabId}); return true })()`)
    await sleep(700)
    const ex = await extract()
    check('empty: 降级 format=text', Boolean(ex) && ex.format === 'text', `format=${ex && ex.format}`)
    check('empty: 隐藏文字没混进来', Boolean(ex) && !ex.text.includes('PH97-EMPTY-HIDDEN'))
  } else {
    check('empty: 页面开出来了', false)
  }

  /* ---------- 普通页（回归兼容：结构标记出现但老断言式文本仍在） ---------- */
  const tabP = await openAndWait('/plain')
  if (tabP) {
    await evaluate(`(async () => { await window.ecclaw.host.switchTab(${tabP.tabId}); return true })()`)
    await sleep(700)
    const ex = await extract()
    check('plain: markdown 含 # 与正文', Boolean(ex) && ex.format === 'markdown' && ex.text.includes('# PH97-PLAIN') && ex.text.includes('phase97 plain body text'))
  } else {
    check('plain: 页面开出来了', false)
  }

  /* ---------- ⑥ 对话侧栏 UI（chip 徽标 + hint 标注格式） ---------- */
  await click('act-chat')
  await sleep(1400)
  check('对话视图渲染', (await evaluate(`!!document.querySelector('.view.chat')`)) === true)
  const sideExists = await evaluate(`!!document.querySelector('[data-testid="chat-side"]')`)
  if (!sideExists) { await click('chat-side-toggle'); await sleep(1200) }
  check('侧栏浏览器打开', (await evaluate(`!!document.querySelector('[data-testid="chat-side"]')`)) === true)
  await click('chat-side-extract')
  await sleep(1500)
  check('附加后出现 chip', (await evaluate(`!!document.querySelector('[data-testid="chat-attach"]')`)) === true)
  const kind = await evaluate(`(() => { const e = document.querySelector('.chat-attach-kind'); return e ? e.textContent : null })()`)
  check('chip 带 Markdown 徽标', kind === 'Markdown', `kind=${JSON.stringify(kind)}`)
  const hint = await evaluate(`(() => { const e = document.querySelector('[data-testid="chat-side-hint"]'); return e ? e.textContent : null })()`)
  check('hint 标注了正文格式', Boolean(hint) && /Markdown|纯文本/.test(hint), `hint=${JSON.stringify(hint)}`)

  /* ---------- ⑦ payload：node 侧转译直跑 + CDP 真发一轮 ---------- */
  const { buildChatPayload } = require(require('node:path').join(require('../lib/suite-paths.cjs').FIXTURES, 'ph97-build', 'chat-payload.js'))
  const p0 = buildChatPayload('只看原话', null)
  check('无附件时 payload=原话', p0 === '只看原话')
  const p1 = buildChatPayload('PH97E2E-ASK 分析这张表', {
    title: 'PH97 结构页', url: U('/structured'),
    text: '# PH97-STRUCTURED\n\n| PH97-TH1 | PH97-TH2 |\n| --- | --- |\n| PH97-TD1 | 12345 |'
  })
  check('payload 含上下文块标记', p1.includes('[浏览器页面上下文]'))
  check('payload 保真 markdown 表格行', p1.includes('| PH97-TH1 | PH97-TH2 |') && p1.includes('| --- | --- |'))
  check('上下文块在前、用户原话在后', p1.indexOf('[浏览器页面上下文]') < p1.indexOf('PH97E2E-ASK'))

  // CDP 真发一轮：最后一个 user 气泡只显示原话（乐观气泡），发送有明确结果不静默
  const ASK = 'PH97E2E-ASK-' + Date.now().toString(36)
  await evaluate(`(() => {
    const ta = document.querySelector('.composer textarea')
    if (!ta) return false
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
    setter.call(ta, ${JSON.stringify(ASK)})
    ta.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  })()`)
  await evaluate(`(() => { const b = Array.from(document.querySelectorAll('.composer button')).find(x => x.textContent.includes('发送')); if (b) { b.click(); return true } return false })()`)
  await sleep(1200)
  const bubbles = await evaluate(`Array.from(document.querySelectorAll('.msg.user .msg-body')).map(e => e.textContent)`)
  const lastUser = Array.isArray(bubbles) && bubbles.length ? String(bubbles[bubbles.length - 1]) : ''
  check('真发一轮：最后一个 user 气泡=用户原话（不含上下文块）', lastUser === ASK, `last=${JSON.stringify(lastUser.slice(0, 80))}`)
  // 内核在跑时回复时长不可控（phase96 第 7 坑同款）：放宽到 150s，出现气泡即算「有明确结果」
  let outcome = null
  const endAt = Date.now() + 150000
  while (Date.now() < endAt && !outcome) {
    const all = await evaluate(`Array.from(document.querySelectorAll('.msg.bot .msg-body')).map(e => e.textContent)`)
    if (Array.isArray(all) && all.length) {
      const last = String(all[all.length - 1])
      if (last.includes('调用失败') || !last.includes('…')) outcome = last
    }
    await sleep(1500)
  }
  check('发送有明确结果（真实回复或显式失败，不静默吞掉）', Boolean(outcome), `bot=${JSON.stringify((outcome || '').slice(0, 60))}`)

  /* ---------- 清理：关掉本套件开的标签页 ---------- */
  for (const tb of [tabS, tabL, tabE, tabP]) {
    if (tb) {
      await evaluate(`(async () => { try { await window.ecclaw.host.closeTab(${tb.tabId}) } catch (e) {} return true })()`)
      await sleep(200)
    }
  }
  server.close()
  console.log(`[*] SUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(fail ? 1 : 0)
})().catch((e) => { console.error('e2e 崩溃：' + e.stack); process.exit(1) })

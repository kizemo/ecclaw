// 第九十三阶段 CDP 端到端（真机 GUI）：画布控件条 = 自绘缩放控件 + fit-to-selection + 视图三态
// 口径：
//   ① 自绘控件条在画布左下；RF 原生 <Controls> 已移除
//   ② 放大/缩小按钮改变 zoom 百分比
//   ③ fit-to-selection：把选中节点拖出视口后点「适配」→ 选中节点回到可视区
//   ④ 视图三态：按钮循环 all→focus→minimal→all；focus/minimal 隐藏 .cnode-head；
//      minimal 下 .cnode-body 收一行；Tab 键循环；输入框聚焦时 Tab 不被劫持
// 注意：输入事件必须打到**可见**窗口（最小化 → Chromium 不处理输入 → CDP 不回 ack）。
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
  const t = await findTarget('/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { send, evaluate } = client(ws)
  restoreWindow()

  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  const mouse = (type, x, y, button = 'left', clickCount = 1) =>
    send('Input.dispatchMouseEvent', { type, x, y, button, clickCount })
  async function realClick(x, y) {
    await mouse('mouseMoved', x, y)
    await mouse('mousePressed', x, y)
    await sleep(60)
    await mouse('mouseReleased', x, y)
  }
  async function realDrag(x0, y0, x1, y1, steps = 12) {
    await mouse('mouseMoved', x0, y0)
    await mouse('mousePressed', x0, y0)
    for (let i = 1; i <= steps; i++) {
      await mouse('mouseMoved', x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps)
      await sleep(20)
    }
    await mouse('mouseReleased', x1, y1)
  }
  async function realTab() {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 })
  }

  /* ---------- 进画布 + 新建文档 + 两个文本节点 ---------- */
  check('侧栏有「画布」入口', (await click('act-canvas')) === true)
  await sleep(1500)
  const idsBefore = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  await click('canvas-new-doc')
  await sleep(1800)
  const docInfo = await evaluate(`(async () => ({ ids: (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId) }))()`)
  const freshIds = docInfo.ids.filter((id) => !idsBefore.includes(id))
  check('新建文档成功', freshIds.length === 1, `new=${JSON.stringify(freshIds)}`)
  const docId = freshIds[0] || ''
  await click('canvas-new-text')
  await sleep(1000)
  await click('canvas-new-text')
  await sleep(1200)
  const snap = await evaluate(`(async () => {
    const s = await window.ecclaw.canvas.getSnapshot('${docId}');
    return { nodes: s.document.nodes.map(n => ({ id: n.id, type: n.type })) };
  })()`)
  check('两个文本节点建好', snap && snap.nodes.length === 2, `n=${snap && snap.nodes.length}`)
  const nodeA = snap.nodes[0].id

  /* ---------- ① 自绘控件条存在、RF 原生控件已移除 ---------- */
  const bar = await evaluate(`(() => {
    const b = document.querySelector('[data-testid="canvas-controls"]');
    const legacy = document.querySelector('.react-flow__controls');
    if (!b) return { ok: false };
    const r = b.getBoundingClientRect();
    return { ok: true, hasLegacy: Boolean(legacy), x: Math.round(r.left), y: Math.round(r.top) };
  })()`)
  check('自绘控件条渲染在画布内', bar && bar.ok === true)
  check('RF 原生 <Controls> 已移除', bar && bar.hasLegacy === false)

  /* ---------- ② 缩放按钮改变百分比 ---------- */
  const pct = async () => evaluate(`(() => { const e = document.querySelector('[data-testid="canvas-ctrl-zoom-pct"]'); return e ? parseInt(e.textContent, 10) : null })()`)
  let p0 = await pct()
  check('百分比读数有效', typeof p0 === 'number' && p0 > 0, `p0=${p0}`)
  // 离 maxZoom=2.5 顶部足够远再测放大
  while (p0 > 150) { await click('canvas-ctrl-zoom-out'); await sleep(300); p0 = await pct() }
  await click('canvas-ctrl-zoom-in')
  await sleep(500)
  const p1 = await pct()
  await click('canvas-ctrl-zoom-in')
  await sleep(500)
  const p2 = await pct()
  await click('canvas-ctrl-zoom-out')
  await sleep(500)
  const p3 = await pct()
  check('点「+」两次放大', p1 > p0 && p2 > p1, `${p0}→${p1}→${p2}`)
  check('点「−」缩小', p3 < p2, `→${p3}`)

  /* ---------- ③ fit-to-selection：选中节点拖出视口 → 点「适配」→ 回可视区 ---------- */
  const nodeBox = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node[data-id="${nodeA}"]');
    const w = document.querySelector('[data-testid="canvas-canvas"]').getBoundingClientRect();
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), wrap: { l: Math.round(w.left), t: Math.round(w.top), r: Math.round(w.right), b: Math.round(w.bottom) } };
  })()`)
  check('节点 A 在 DOM（初始在视口内）', nodeBox !== null)
  await realClick(nodeBox.cx, nodeBox.cy)
  await sleep(400)
  // 选中口径用产品自渲染的 .cnode.is-sel（NodeProps.selected 的直接证据；
  // RF wrapper 的 .selected class 在本版本异步补挂，不可靠）
  const selDiag = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node[data-id="${nodeA}"] .cnode');
    return { cls: el ? el.className : null,
      sel: Boolean(el && el.classList.contains('is-sel')) };
  })()`)
  check('真鼠标点选节点 A 成功', selDiag.sel === true, JSON.stringify(selDiag))
  // 空白处向右大幅拖拽平移画布，把 A 推出左视口外（起点取右上角空白，避开节点与控件条）
  const W = nodeBox.wrap
  await realDrag(W.r - 40, W.t + 30, W.l + 60, W.t + 30, 16)
  await sleep(600)
  const panDiag = await evaluate(`(() => {
    const vpEl = document.querySelector('.react-flow__viewport');
    return { transform: vpEl ? vpEl.style.transform : null,
      gone: !document.querySelector('.react-flow__node[data-id="${nodeA}"]') };
  })()`)
  check('平移后 A 被推出可视区（onlyRenderVisibleElements 生效）', panDiag.gone === true, `transform=${panDiag.transform}`)
  await click('canvas-ctrl-fit-selection')
  await sleep(800)
  const back = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node[data-id="${nodeA}"]');
    if (!el) return { inDom: false };
    const r = el.getBoundingClientRect();
    const w = document.querySelector('[data-testid="canvas-canvas"]').getBoundingClientRect();
    const c = el.querySelector('.cnode');
    return { inDom: true, inside: r.left >= w.left - 2 && r.top >= w.top - 2 && r.right <= w.right + 2 && r.bottom <= w.bottom + 2,
      sel: Boolean(c && c.classList.contains('is-sel')) };
  })()`)
  check('点「适配」后选中节点回到可视区内', back && back.inDom === true && back.inside === true, JSON.stringify(back))
  check('适配后 A 仍是选中态（fit 走的是选区而非全量）', back && back.sel === true)

  /* ---------- ④ 视图三态 ---------- */
  const getView = () => evaluate(`document.querySelector('[data-testid="canvas-canvas"]').getAttribute('data-canvas-view')`)
  check('初始视图态=all', (await getView()) === 'all')
  await click('canvas-ctrl-view')
  await sleep(300)
  check('点按钮 → focus', (await getView()) === 'focus')
  const headHidden = await evaluate(`(() => {
    const h = document.querySelector('[data-testid="canvas-node-text"] .cnode-head');
    return h ? getComputedStyle(h).display : null;
  })()`)
  check('focus 态隐藏节点头（副信息）', headHidden === 'none', `display=${headHidden}`)
  await click('canvas-ctrl-view')
  await sleep(300)
  check('再点 → minimal', (await getView()) === 'minimal')
  const minimal = await evaluate(`(() => {
    const el = document.querySelector('.canvas-canvas.cv-minimal');
    const h = el && el.querySelector('[data-testid="canvas-node-text"] .cnode-head');
    const b = el && el.querySelector('[data-testid="canvas-node-text"] .cnode-body');
    return { head: h ? getComputedStyle(h).display : null,
      clamp: b ? getComputedStyle(b).webkitLineClamp : null };
  })()`)
  check('minimal 态：头隐藏 + 正文收一行', minimal.head === 'none' && minimal.clamp === '1', JSON.stringify(minimal))
  await realTab()
  await sleep(300)
  check('真按 Tab → 循环回 all', (await getView()) === 'all')
  await realTab()
  await sleep(300)
  check('Tab 再按 → focus', (await getView()) === 'focus')
  await click('canvas-ctrl-view') // 归位 all
  await click('canvas-ctrl-view')
  await sleep(200)
  check('三态可回到 all（按钮路径）', (await getView()) === 'all')
  // 输入框聚焦时 Tab 不被劫持：视图态不变，且 Tab 走默认焦点遍历（离开输入框）
  await evaluate(`(() => { const i = document.querySelector('[data-testid="canvas-title"]'); i.focus(); return true })()`)
  await realTab()
  await sleep(300)
  const viewUnchanged = (await getView()) === 'all'
  const movedAway = await evaluate(`(() => { const a = document.activeElement; return !a || a.getAttribute('data-testid') !== 'canvas-title' })()`)
  check('标题输入框聚焦时 Tab 不劫持视图态', viewUnchanged === true)
  check('标题输入框聚焦时 Tab 走默认焦点遍历', movedAway === true)

  /* ---------- 收尾：删除本测试文档 ---------- */
  await evaluate(`(async () => { await window.ecclaw.canvas.deleteDocument('${docId}'); return true })()`)

  console.log(`\nRESULT: ${pass} PASS / ${fail} FAIL`)
  ws.close()
  process.exit(fail > 0 ? 1 : 0)
})().catch((e) => { console.error('E2E ERROR:', e.message); process.exit(2) })

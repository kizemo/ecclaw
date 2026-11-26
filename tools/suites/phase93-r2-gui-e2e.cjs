// 第九十三阶段第二轮 CDP 端到端（真机 GUI）：画布平移/框选双模式（H/V，达笔 P0-3）
// 口径：
//   ① 模式开关并入既有控件条 .canvas-controls（不另起浮层）
//   ② H → 平移模式：空白处左键拖拽 = 平移画布，且不出现框选矩形
//   ③ V → 框选模式：空白处左键拖拽 = 拉框选（出现 .react-flow__selection，viewport 不动）
//   ④ 框内节点被选中（口径用产品自渲染的 .cnode.is-sel）
//   ⑤ 框选模式下**节点仍可拖动**（框选不吃掉节点拖拽）
//   ⑥ 标题输入框聚焦时按 V 不劫持模式
// 坑（探针 v1 假阴性）：拖拽起点必须落在画布**内部**且无节点处；
//   拖出画布会触发 RF 边缘自动平移（autoPanOnSelection），污染 transform 判读。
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
  const mouse = (type, x, y, extra = {}) =>
    send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', ...extra })
  async function realDrag(x0, y0, x1, y1, steps = 14, midProbe = null) {
    await mouse('mouseMoved', x0, y0)
    await mouse('mousePressed', x0, y0, { buttons: 1, clickCount: 1 })
    let mid = null
    for (let i = 1; i <= steps; i++) {
      await mouse('mouseMoved', x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, { buttons: 1 })
      await sleep(30)
      if (midProbe && i === Math.floor(steps / 2)) mid = await midProbe()
    }
    await mouse('mouseReleased', x1, y1, { buttons: 0, clickCount: 1 })
    return mid
  }
  async function realKey(key, code, vk) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk })
  }
  const mode = () => evaluate(`document.querySelector('[data-testid="canvas-canvas"]').getAttribute('data-canvas-mode')`)
  const modeLabel = () => evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-ctrl-mode"]'); return b ? b.textContent : null })()`)
  const transform = () => evaluate(`(() => { const e = document.querySelector('.react-flow__viewport'); return e ? e.style.transform : null })()`)
  const hasSelRect = () => evaluate(`Boolean(document.querySelector('.react-flow__selection'))`)
  const selCount = () => evaluate(`document.querySelectorAll('.cnode.is-sel').length`)

  /** 画布内的空点（避开节点与控件条） */
  const findEmptyPoint = () => evaluate(`(() => {
    const w = document.querySelector('[data-testid="canvas-canvas"]').getBoundingClientRect();
    const rects = [...document.querySelectorAll('.react-flow__node')].map((el) => el.getBoundingClientRect());
    const c = document.querySelector('[data-testid="canvas-controls"]');
    const cb = c ? c.getBoundingClientRect() : null;
    const clear = (x, y) => rects.every((r) => x < r.left - 30 || x > r.right + 30 || y < r.top - 30 || y > r.bottom + 30)
      && !(cb && x > cb.left - 20 && x < cb.right + 20 && y > cb.top - 20 && y < cb.bottom + 20);
    for (let gy = w.top + 30; gy < w.bottom - 30; gy += 25)
      for (let gx = w.left + 30; gx < w.right - 30; gx += 25)
        if (clear(gx, gy)) return { x: gx, y: gy };
    return null;
  })()`)
  /** 离画布中心最近的节点小包围盒（夹在画布内，避免边缘自动平移） */
  const nodeSmallBox = () => evaluate(`(() => {
    const w = document.querySelector('[data-testid="canvas-canvas"]').getBoundingClientRect();
    const rects = [...document.querySelectorAll('.react-flow__node')].map((el) => el.getBoundingClientRect());
    if (rects.length === 0) return null;
    const cx = w.left + w.width / 2, cy = w.top + w.height / 2;
    rects.sort((a, b) => Math.hypot((a.left+a.right)/2-cx, (a.top+a.bottom)/2-cy) - Math.hypot((b.left+b.right)/2-cx, (b.top+b.bottom)/2-cy));
    const r = rects[0];
    return { l: Math.max(r.left - 15, w.left + 8), t: Math.max(r.top - 15, w.top + 8),
             r: Math.min(r.right + 15, w.right - 8), b: Math.min(r.bottom + 15, w.bottom - 8) };
  })()`)

  /* ---------- 场景：新建画布 + 两个文本节点 ---------- */
  check('侧栏有「画布」入口', (await click('act-canvas')) === true)
  await sleep(1500)
  const idsBefore = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  await click('canvas-new-doc')
  await sleep(1800)
  const docId = (await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)).filter((id) => !idsBefore.includes(id))[0]
  check('新建文档成功', Boolean(docId), `doc=${docId}`)
  await click('canvas-new-text')
  await sleep(1000)
  await click('canvas-new-text')
  await sleep(1200)
  await click('canvas-ctrl-fit-selection')
  await sleep(900)

  /* ---------- ① 模式开关并入既有控件条 ---------- */
  const inBar = await evaluate(`(() => {
    const bar = document.querySelector('[data-testid="canvas-controls"]');
    const btn = document.querySelector('[data-testid="canvas-ctrl-mode"]');
    if (!bar || !btn) return { ok: false };
    return { ok: true, inBar: bar.contains(btn), label: btn.textContent, mode: btn.getAttribute('data-mode') };
  })()`)
  check('模式开关并入既有控件条（非浮层）', inBar && inBar.ok === true && inBar.inBar === true, JSON.stringify(inBar))
  check('模式按钮带 data-mode 状态', inBar && (inBar.mode === 'pan' || inBar.mode === 'select'), `mode=${inBar && inBar.mode}`)

  /* ---------- ② H → 平移模式 ---------- */
  await realKey('h', 'KeyH', 72)
  await sleep(400)
  check('按 H → 平移模式', (await mode()) === 'pan')
  check('平移模式下按钮显示「平移」', (await modeLabel()) === '平移', `label=${await modeLabel()}`)

  const ep = await findEmptyPoint()
  const wrapBox = await evaluate(`(() => { const r = document.querySelector('[data-testid="canvas-canvas"]').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom } })()`)
  check('画布内找得到空点', ep !== null, JSON.stringify(ep))
  const ex = Math.max(wrapBox.l + 10, ep.x - 80)
  const ey = Math.max(wrapBox.t + 10, ep.y - 40)
  const t0 = await transform()
  const midPan = await realDrag(ep.x, ep.y, ex, ey, 14, () => hasSelRect())
  await sleep(500)
  const t1 = await transform()
  check('平移模式：空白处左键拖拽 = 平移画布', t0 !== t1, `${t0} → ${t1}`)
  check('平移模式：拖拽中不出现框选矩形', midPan === false)

  /* ---------- ③ V → 框选模式 ---------- */
  await realKey('v', 'KeyV', 86)
  await sleep(400)
  check('按 V → 框选模式', (await mode()) === 'select')
  check('框选模式下按钮显示「框选」', (await modeLabel()) === '框选', `label=${await modeLabel()}`)

  /* ---------- ④ 框选行为 ---------- */
  await click('canvas-ctrl-fit-selection')
  await sleep(900)
  const u = await nodeSmallBox()
  check('画布内有节点可框选', u !== null, JSON.stringify(u))
  const t2 = await transform()
  const midSel = await realDrag(u.l, u.t, u.r, u.b, 16, () => hasSelRect())
  await sleep(700)
  const t3 = await transform()
  check('框选模式：拖拽中出现选择矩形', midSel === true)
  check('框选模式：拖拽不移动 viewport（不误平移）', t2 === t3, `${t2} → ${t3}`)
  check('框选模式：框内节点被选中', (await selCount()) >= 1, `sel=${await selCount()}`)

  /* ---------- ⑤ 框选模式下节点仍可拖动 ---------- */
  const posOf = () => evaluate(`(() => { const el = document.querySelector('.react-flow__node'); return el ? el.style.transform : null })()`)
  const nb = await evaluate(`(() => { const el = document.querySelector('.react-flow__node'); const r = el.getBoundingClientRect(); return { cx: Math.round(r.left + r.width/2), cy: Math.round(r.top + r.height/2) } })()`)
  const before5 = await posOf()
  await realDrag(nb.cx, nb.cy, nb.cx + 80, nb.cy + 40, 12)
  await sleep(800)
  const after5 = await posOf()
  check('框选模式下节点仍可拖动', before5 !== after5, `${before5} → ${after5}`)

  /* ---------- ⑥ 按钮来回切换 + 输入框不劫持 ---------- */
  await click('canvas-ctrl-mode')
  await sleep(300)
  check('点模式按钮 → 切到平移', (await mode()) === 'pan')
  await click('canvas-ctrl-mode')
  await sleep(300)
  check('再点模式按钮 → 切回框选', (await mode()) === 'select')
  await evaluate(`(() => { const i = document.querySelector('[data-testid="canvas-title"]'); i.focus(); return true })()`)
  await realKey('h', 'KeyH', 72)
  await sleep(400)
  check('标题输入框聚焦时按 H 不劫持模式', (await mode()) === 'select', `mode=${await mode()}`)
  await evaluate(`(() => { if (document.activeElement) document.activeElement.blur(); return true })()`)

  /* ---------- 收尾：归位平移模式 + 删除本测试文档 ---------- */
  await realKey('h', 'KeyH', 72)
  await sleep(300)
  check('收尾已归位平移模式', (await mode()) === 'pan')
  await evaluate(`(async () => { await window.ecclaw.canvas.deleteDocument('${docId}'); return true })()`)

  console.log(`\nRESULT: ${pass} PASS / ${fail} FAIL`)
  ws.close()
  process.exit(fail > 0 ? 1 : 0)
})().catch((e) => { console.error('E2E ERROR:', e.message); process.exit(2) })

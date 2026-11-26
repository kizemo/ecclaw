// 第九十四阶段 CDP 端到端（真机 GUI）：画布网格吸附（达笔 P0-4）
// 口径：
//   ① 吸附开关并入既有控件条 .canvas-controls（不另起浮层，红线 12）
//   ② 默认关闭（零回归）：冷启动 data-canvas-snap="off"，按钮文案「吸附」
//   ③ 开启后拖动节点 → 落点是网格边长 GRID=20 的整数倍（世界坐标）
//   ④ 关闭后再拖 → 落点不是整数倍（确定性构造：先吸到整数倍，再从整数倍拖 +37/+23）
//   ⑤ 背景格点与吸附网格同源：pattern 宽高 = GRID*zoom，patternTransform = translate(-0.5*zoom)
//   ⑥ G 快捷键切换；输入框聚焦时不劫持
// 坑（承自 phase93-r2）：拖拽起点必须落在画布**内部**且无节点处；
//   拖出画布会触发 RF 边缘自动平移（autoPanOnDrag），污染 transform 判读。
// 注意：输入事件必须打到**可见**窗口（最小化 → Chromium 不处理输入 → CDP 不回 ack）。
const { execFileSync } = require('node:child_process')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const GRID = 20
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
  const t = await findTarget('out/renderer/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { send, evaluate } = client(ws)
  restoreWindow()

  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  const mouse = (type, x, y, extra = {}) =>
    send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', ...extra })
  async function realDrag(x0, y0, x1, y1, steps = 60) {
    await mouse('mouseMoved', x0, y0)
    await mouse('mousePressed', x0, y0, { buttons: 1, clickCount: 1 })
    for (let i = 1; i <= steps; i++) {
      await mouse('mouseMoved', x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, { buttons: 1 })
      await sleep(16)
    }
    await mouse('mouseReleased', x1, y1, { buttons: 0, clickCount: 1 })
  }
  async function realKey(key, code, vk) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk })
  }
  const blur = () => evaluate(`(() => { if (document.activeElement) document.activeElement.blur(); return true })()`)

  /** 画布根容器的 data-canvas-snap */
  const snapState = () => evaluate(`document.querySelector('[data-testid="canvas-canvas"]').getAttribute('data-canvas-snap')`)
  /** 吸附按钮文案 + 状态属性 */
  const snapBtn = () => evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-ctrl-snap"]'); return b ? { label: b.textContent, snap: b.getAttribute('data-snap') } : null })()`)
  /** 视口缩放（RF v12 = translate() scale()；退化读控件条百分比读数） */
  const zoom = () => evaluate(`(() => {
    const e = document.querySelector('.react-flow__viewport');
    const t = (e && e.style.transform) || '';
    const m = /scale\\(([-\\d.]+)\\)/.exec(t);
    if (m) return Number(m[1]);
    const mm = /matrix\\(([^)]+)\\)/.exec(t);
    if (mm) return Number(mm[1].split(',')[0]);
    const pct = document.querySelector('[data-testid="canvas-ctrl-zoom-pct"]');
    if (pct) return Number(pct.textContent.replace('%','')) / 100;
    return null;
  })()`)
  /** 节点世界坐标（RF v12 节点 transform = translate(Xpx, Ypx)） */
  const nodePos = () => evaluate(`(() => {
    const el = document.querySelector('.react-flow__node');
    if (!el) return null;
    const m = /translate\\(([-\\d.]+)px,\\s*([-\\d.]+)px\\)/.exec(el.style.transform || '');
    if (!m) return null;
    return { x: Number(m[1]), y: Number(m[2]) };
  })()`)
  /** flow→屏幕 的实际缩放（节点屏幕宽 / 节点 CSS 宽）——用来判「指针位移换算」是否 1:1 */
  const effectiveZoom = () => evaluate(`(() => {
    const el = document.querySelector('.react-flow__node');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const w = el.offsetWidth;
    if (!w) return null;
    return { screenW: r.width, cssW: w, zoom: r.width / w };
  })()`)
  /** 拖拽把手：优先节点标题栏（避免点到正文 textarea），退化到节点中心 */
  const dragHandle = () => evaluate(`(() => {
    const el = document.querySelector('.react-flow__node');
    if (!el) return null;
    const head = el.querySelector('.cnode-head');
    const r = (head || el).getBoundingClientRect();
    return { x: Math.round(r.left + Math.min(40, r.width / 2)), y: Math.round(r.top + Math.min(10, r.height / 2)) };
  })()`)
  /** 背景 pattern 的网格参数（gap / offset 落盘证据） */
  const bgPattern = () => evaluate(`(() => {
    const p = document.querySelector('.react-flow__background pattern');
    if (!p) return null;
    return { width: Number(p.getAttribute('width')), height: Number(p.getAttribute('height')), transform: p.getAttribute('patternTransform') || '' };
  })()`)

  /* ---------- 场景：进画布视图 + 新建文档 + 两个文本节点 ---------- */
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

  /* ---------- ① 开关并入既有控件条 ---------- */
  const inBar = await evaluate(`(() => {
    const bar = document.querySelector('[data-testid="canvas-controls"]');
    const btn = document.querySelector('[data-testid="canvas-ctrl-snap"]');
    if (!bar || !btn) return { ok: false };
    return { ok: true, inBar: bar.contains(btn), label: btn.textContent, snap: btn.getAttribute('data-snap') };
  })()`)
  check('吸附开关并入既有控件条（非浮层）', inBar && inBar.ok === true && inBar.inBar === true, JSON.stringify(inBar))
  check('吸附按钮带 data-snap 状态', inBar && (inBar.snap === 'on' || inBar.snap === 'off'), `snap=${inBar && inBar.snap}`)

  /* ---------- ② 默认关闭（零回归） ---------- */
  check('冷启动默认：吸附关', (await snapState()) === 'off', `state=${await snapState()}`)
  check('冷启动默认：按钮文案「吸附」', (await snapBtn()).label === '吸附', `label=${(await snapBtn()).label}`)

  /* ---------- ⑤ 背景格点与吸附网格同源（gap=20 / offset=0.5） ---------- */
  const z0 = await zoom()
  const bg = await bgPattern()
  check('背景格点间距 = GRID * zoom', bg && Math.abs(bg.width - GRID * z0) < 0.01, `pattern.width=${bg && bg.width} expect=${GRID * z0}`)
  const offOk = bg && /translate\(-([\d.]+),-([\d.]+)\)/.exec(bg.transform)
  check('背景格点相位补偿 offset=0.5（点落在 GRID 整数倍上）',
    Boolean(offOk) && Math.abs(Number(offOk[1]) - 0.5 * z0) < 0.01 && Math.abs(Number(offOk[2]) - 0.5 * z0) < 0.01,
    `patternTransform=${bg && bg.transform} expect=translate(-${0.5 * z0},-${0.5 * z0})`)

  /* ---------- ③ 开启吸附：拖动 → 落点是 GRID 整数倍 ---------- */
  await click('canvas-ctrl-snap')
  await sleep(400)
  check('点吸附按钮 → 开', (await snapState()) === 'on', `state=${await snapState()}`)
  check('开启后按钮文案「吸附·开」', (await snapBtn()).label === '吸附·开', `label=${(await snapBtn()).label}`)

  const z = await zoom()
  const h1 = await dragHandle()
  check('画布内取到节点拖拽把手', h1 !== null, JSON.stringify(h1))
  const pBefore1 = await nodePos()
  await realDrag(h1.x, h1.y, h1.x + Math.round(37 * z), h1.y + Math.round(23 * z), 12)
  await sleep(900)
  const p1 = await nodePos()
  const nearGrid = (v) => Math.abs(v - Math.round(v / GRID) * GRID) < 0.5
  check('吸附开：节点确实被拖动', Boolean(pBefore1) && Boolean(p1) && (p1.x !== pBefore1.x || p1.y !== pBefore1.y),
    `${JSON.stringify(pBefore1)} → ${JSON.stringify(p1)}`)
  check('吸附开：拖动后落在 GRID 整数倍', Boolean(p1) && nearGrid(p1.x) && nearGrid(p1.y), `pos=${JSON.stringify(p1)}`)

  /* ---------- ④ 关闭吸附：从整数倍再拖 (37,23) → 必不是整数倍 ---------- */
  await click('canvas-ctrl-snap')
  await sleep(400)
  check('再点吸附按钮 → 关', (await snapState()) === 'off', `state=${await snapState()}`)
  const h2 = await dragHandle()
  const z2 = await zoom()
  const pBefore2 = await nodePos()
  await realDrag(h2.x, h2.y, h2.x + Math.round(37 * z2), h2.y + Math.round(23 * z2), 12)
  await sleep(900)
  const p2 = await nodePos()
  check('吸附关：节点确实被拖动', Boolean(pBefore2) && Boolean(p2) && (p2.x !== pBefore2.x || p2.y !== pBefore2.y),
    `${JSON.stringify(pBefore2)} → ${JSON.stringify(p2)}`)
  check('吸附关：拖动后不再吸附（不是 GRID 整数倍）', Boolean(p2) && !nearGrid(p2.x) && !nearGrid(p2.y), `pos=${JSON.stringify(p2)}`)
  // 位移量断言改成「缺口有界」而不是「精确相等」：
  // RF v12 的拖拽在**首个被投递的 mousemove 事件**才建立锚点（nodeDragThreshold=1，
  // 同一事件里 startDrag 与 updateNodes 用同一坐标 → 该事件位移被吃掉），之后 1:1 跟随。
  // Chrome 会合并高频 mousemove（探针 16ms 步长时首段可达 ~5 屏幕px），故缺口是常数而非比例误差。
  // 逐点采样证据见 phase94-drag-diag.cjs：step1 位移 0，step2 起 deficit ≈ ±0.6 屏幕px（取整噪声）。
  const ez = await effectiveZoom()
  check('flow→屏幕 缩放与控件条读数一致（指针位移换算 1:1）',
    Boolean(ez) && Math.abs(ez.zoom - z2) / z2 < 0.01,
    `effectiveZoom=${ez && ez.zoom} readout=${z2} screenW=${ez && ez.screenW} cssW=${ez && ez.cssW}`)
  const defX = 37 - (p2.x - p1.x)
  const defY = 23 - (p2.y - p1.y)
  check('吸附关：节点 1:1 跟随指针（缺口仅 RF 拖拽锚点首段，≤8 屏幕px）',
    Boolean(p1) && Boolean(p2) && defX <= 8 / z2 + 1 && defY <= 8 / z2 + 1 && defX > -1 && defY > -1,
    `Δ=${JSON.stringify({ dx: p2.x - p1.x, dy: p2.y - p1.y })} deficitFlow=${defX.toFixed(2)},${defY.toFixed(2)}`)

  /* ---------- ⑥ G 快捷键 ---------- */
  await blur()
  await realKey('g', 'KeyG', 71)
  await sleep(400)
  check('按 G → 开吸附', (await snapState()) === 'on', `state=${await snapState()}`)
  await realKey('g', 'KeyG', 71)
  await sleep(400)
  check('再按 G → 关吸附', (await snapState()) === 'off', `state=${await snapState()}`)
  await evaluate(`(() => { const i = document.querySelector('[data-testid="canvas-title"]'); i.focus(); return true })()`)
  await realKey('g', 'KeyG', 71)
  await sleep(400)
  check('标题输入框聚焦时按 G 不劫持吸附', (await snapState()) === 'off', `state=${await snapState()}`)
  await blur()

  /* ---------- 收尾：归位 + 删除本测试文档 ---------- */
  await click('canvas-ctrl-fit-selection')
  await sleep(600)
  await evaluate(`(async () => { await window.ecclaw.canvas.deleteDocument('${docId}'); return true })()`)
  check('收尾：吸附保持关闭', (await snapState()) === 'off')

  console.log(`\nRESULT: ${pass} PASS / ${fail} FAIL`)
  ws.close()
  process.exit(fail > 0 ? 1 : 0)
})().catch((e) => { console.error('E2E ERROR:', e.message); process.exit(2) })

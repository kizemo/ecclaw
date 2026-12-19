// 第八十八阶段 CDP 端到端：画布视图（真 Electron + CDP 9223）
//
// 口径：
//   ① 能从侧栏切到「画布」视图，画布 DOM 真的渲染出来
//   ② 新建文本节点 → DOM 出现节点；再新建 → 节点数 +1
//   ③ 撤销 / 重做真的改变节点数（且落盘）
//   ④ 分组容器 + 子节点相对坐标语义（parentId + 相对 position）
//   ⑤ 刷新页面后文档仍在（落盘持久化）
//   ⑥ 会话里写文案 → 「在画布中新建」→ 画布里出现该文案
//   ⑦ 普通滚轮不劫持页面（不缩放、不改 scrollY）；Ctrl+滚轮能缩放
const { execFileSync } = require('node:child_process')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) {
    pass++
    console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`)
  } else {
    fail++
    console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`)
  }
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
    if (pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
    }
  }
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = ++seq
      const to = setTimeout(() => {
        if (pending.has(id)) { pending.delete(id); resolve({ __timeout: true, method }) }
      }, 15000)
      pending.set(id, (m) => { clearTimeout(to); resolve(m) })
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression, timeoutMs = 20000) => {
    const p = send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    })
    const r = timeoutMs
      ? await Promise.race([
          p,
          sleep(timeoutMs).then(() => ({ __timeout: true }))
        ])
      : await p
    if (r && r.__timeout) return { __timeout: true }
    if (r?.result?.exceptionDetails) {
      throw new Error('eval 异常: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    }
    return r?.result?.result?.value
  }
  return { send, evaluate }
}

const CHAT_TEXT = '阶段八十八：从会话拉起画布'

;(async () => {
  const t = await findTarget('/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { send, evaluate } = client(ws)

  const click = async (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  const nodeCount = () => evaluate(`document.querySelectorAll('.react-flow__node').length`)
  const viewportTransform = () =>
    evaluate(`(() => { const v = document.querySelector('.react-flow__viewport'); return v ? v.style.transform : '' })()`)

  /* ---------- ① 切到画布视图 ---------- */
  const navOk = await click('act-canvas')
  check('侧栏有「画布」入口（act-canvas）', navOk === true)
  await sleep(1800)
  const viewInfo = await evaluate(`(() => ({
    view: !!document.querySelector('[data-testid="canvas-view"]'),
    toolbar: !!document.querySelector('[data-testid="canvas-toolbar"]'),
    pane: !!document.querySelector('.react-flow__pane')
  }))()`)
  check('画布视图渲染出来', viewInfo.view === true && viewInfo.toolbar === true, JSON.stringify(viewInfo))
  check('React Flow 画布容器存在', viewInfo.pane === true)

  /* ---------- 新建一份画布 ---------- */
  const idsBefore = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  const newDoc = await click('canvas-new-doc')
  check('点「新建画布」不报错', newDoc === true)
  await sleep(1500)
  const docInfo = await evaluate(`(async () => {
    const list = await window.ecclaw.canvas.listDocuments();
    return { count: (list||[]).length, ids: (list||[]).map(d=>d.documentId) };
  })()`)
  check('文档清单里有画布', docInfo.count >= 1, `count=${docInfo.count}`)
  const freshIds = docInfo.ids.filter((id) => !idsBefore.includes(id))
  check('新建后清单里多出一份文档', freshIds.length === 1, `new=${JSON.stringify(freshIds)}`)
  const docId = freshIds[0] || docInfo.ids[0] || ''

  /* ---------- ② 新建文本节点 ---------- */
  await click('canvas-new-text')
  await sleep(1200)
  const n1 = await nodeCount()
  check('新建 1 个文本节点后画布上有 1 个节点', n1 === 1, `nodes=${n1}`)
  await click('canvas-new-text')
  await sleep(1200)
  const n2 = await nodeCount()
  check('再新建 1 个 → 节点数 2', n2 === 2, `nodes=${n2}`)

  const snap1 = await evaluate(`(async () => {
    const s = await window.ecclaw.canvas.getSnapshot('${docId}');
    const d = s.document;
    return {
      revision: d.revision,
      nodes: d.nodes.map(n => ({ id: n.id, type: n.type, x: n.position.x, y: n.position.y, parentId: n.parentId ?? null, w: n.width, h: n.height })),
      edges: d.edges.length
    };
  })()`)
  check('两个节点都落盘了', snap1.nodes.length === 2, `revision=${snap1.revision} nodes=${snap1.nodes.length}`)
  check('顶层节点坐标是绝对坐标（数值合理）', snap1.nodes.every((n) => Number.isFinite(n.x) && Number.isFinite(n.y)))
  check('节点带默认尺寸', snap1.nodes.every((n) => n.w > 0 && n.h > 0))

  /* ---------- ③ 撤销 / 重做 ---------- */
  await click('canvas-undo')
  await sleep(1200)
  const n3 = await nodeCount()
  check('撤销后节点数回到 1', n3 === 1, `nodes=${n3}`)
  await click('canvas-redo')
  await sleep(1200)
  const n4 = await nodeCount()
  check('重做后节点数回到 2', n4 === 2, `nodes=${n4}`)
  const snap2 = await evaluate(`(async () => {
    const s = await window.ecclaw.canvas.getSnapshot('${docId}');
    return { revision: s.document.revision, nodes: s.document.nodes.length };
  })()`)
  check('撤销/重做也落盘（版本号递增）', snap2.revision > snap1.revision, `rev ${snap1.revision} → ${snap2.revision}`)
  check('重做后磁盘上仍是 2 个节点', snap2.nodes === 2, `nodes=${snap2.nodes}`)

  /* ---------- ④ 分组容器 + 相对坐标 ---------- */
  await click('canvas-new-group')
  await sleep(1200)
  const groupInfo = await evaluate(`(async () => {
    const s = await window.ecclaw.canvas.getSnapshot('${docId}');
    const g = s.document.nodes.find(n => n.type === 'group');
    return g ? { id: g.id, x: g.position.x, y: g.position.y } : null;
  })()`)
  check('新建分组容器成功', groupInfo !== null, groupInfo ? groupInfo.id : 'no group')

  // 选中分组（React Flow 选中靠 mousedown，改用点击节点 DOM 的方式）
  const selected = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node-group');
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const opts = { bubbles: true, cancelable: true, clientX: r.left + r.width/2, clientY: r.top + 12, button: 0 };
    el.dispatchEvent(new MouseEvent('mousedown', opts));
    el.dispatchEvent(new MouseEvent('mouseup', opts));
    el.dispatchEvent(new MouseEvent('click', opts));
    return true;
  })()`)
  check('能选中小组容器', selected === true)
  await sleep(700)
  await click('canvas-new-text')
  await sleep(1200)
  const childInfo = await evaluate(`(async () => {
    const s = await window.ecclaw.canvas.getSnapshot('${docId}');
    const g = s.document.nodes.find(n => n.type === 'group');
    const child = s.document.nodes.find(n => n.parentId === g.id);
    return child ? { x: child.position.x, y: child.position.y, parentId: child.parentId } : null;
  })()`)
  check('子节点挂到分组下（parentId 指向 group）', childInfo !== null && childInfo.parentId === groupInfo.id, JSON.stringify(childInfo))
  check('子节点坐标是相对父节点的偏移（远小于分组绝对坐标）', childInfo !== null && childInfo.x < 200 && childInfo.y < 200, childInfo ? `x=${childInfo.x} y=${childInfo.y}` : '')

  /* ---------- ⑦ 滚轮语义 ---------- */
  // 窗口可见性守卫：窗口被最小化/遮挡时 Chromium 不处理输入事件，
  // Input.dispatchMouseEvent 永不返回（回归里表现为挂死到 12 分钟超时被杀）。
  // 先用 SW_RESTORE 把窗口恢复可见，再复查 visibilityState。
  if (!process.env.ECCLAW_SANDBOX) try {
    execFileSync('powershell', ['-NoProfile', '-Command',
      "$sig='[DllImport(\"user32.dll\")] public static extern bool ShowWindow(IntPtr h,int n); [DllImport(\"user32.dll\")] public static extern bool SetForegroundWindow(IntPtr h);'; Add-Type -MemberDefinition $sig -Name W -Namespace N; $p = Get-Process electron -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1; if ($p) { [N.W]::ShowWindow($p.MainWindowHandle, 9) | Out-Null; [N.W]::SetForegroundWindow($p.MainWindowHandle) | Out-Null }"],
      { timeout: 15000, windowsHide: true })
  } catch { /* 恢复失败就靠下面的可见性复查兜底 */ }
  await sleep(800)
  const vis = await evaluate(`document.visibilityState`)
  if (vis !== 'visible') {
    check('滚轮断言前置：应用窗口可见', false, `visibilityState=${vis}（窗口被最小化/遮挡时 Chromium 不处理输入事件，滚轮断言无法执行）`)
    console.log(`phase88-e2e: ${pass} PASS / ${fail} FAIL`)
    return
  }
  check('滚轮断言前置：应用窗口可见', true, 'visible')

  // 先把「滚轮缩放」开关归位为关（前一轮探针可能留在开）
  const toggleState = await evaluate(`(() => {
    const c = document.querySelector('[data-testid="canvas-zoom-toggle"]');
    if (!c) return 'missing';
    if (c.checked) { c.click(); return 'was-on→off'; }
    return 'was-off';
  })()`)
  console.log('  滚轮缩放开关初始态:', toggleState)
  await sleep(500)
  const box = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-canvas"]');
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), scrollY: window.scrollY };
  })()`)
  const tf0 = await viewportTransform()
  // 普通滚轮（不带 ctrl）
  await send('Input.dispatchMouseEvent', {
    type: 'mouseWheel', x: box.x, y: box.y, deltaX: 0, deltaY: 240, modifiers: 0
  })
  await sleep(900)
  const afterPlain = await evaluate(`(() => ({ tf: (document.querySelector('.react-flow__viewport')||{}).style?.transform || '', scrollY: window.scrollY }))()`)
  check('普通滚轮不缩放画布', afterPlain.tf === tf0, `tf=${afterPlain.tf}`)
  check('普通滚轮不劫持页面滚动（scrollY 不变）', afterPlain.scrollY === box.scrollY, `scrollY ${box.scrollY} → ${afterPlain.scrollY}`)
  // Ctrl + 滚轮 → 缩放（用「缩小」方向，避免撞上 maxZoom 上限而看起来没变化）
  await send('Input.dispatchMouseEvent', {
    type: 'mouseWheel', x: box.x, y: box.y, deltaX: 0, deltaY: 240, modifiers: 2
  })
  await sleep(900)
  const afterCtrl = await evaluate(`(() => ({ tf: (document.querySelector('.react-flow__viewport')||{}).style?.transform || '' }))()`)
  check('Ctrl+滚轮能缩放画布', afterCtrl.tf !== tf0, `tf=${tf0} → ${afterCtrl.tf}`)
  // 工具栏「滚轮缩放」开关：打开后普通滚轮才缩放
  await evaluate(`(() => { const c = document.querySelector('[data-testid="canvas-zoom-toggle"]'); if (c && !c.checked) c.click(); return true })()`)
  await sleep(400)
  const tf1 = await viewportTransform()
  await send('Input.dispatchMouseEvent', {
    type: 'mouseWheel', x: box.x, y: box.y, deltaX: 0, deltaY: 240, modifiers: 0
  })
  await sleep(900)
  const tf2 = await viewportTransform()
  check('打开「滚轮缩放」开关后普通滚轮才缩放', tf2 !== tf1, `tf=${tf1} → ${tf2}`)

  /* ---------- ⑥ 会话 → 画布 ---------- */
  // chat.send 不 await：用户消息在主进程里是**先入历史再调 CLI**，
  // 立刻返回即可验证「会话 → 画布」这条路径（内核回复慢不应阻塞断言）。
  const sendRes = await evaluate(
    `(async () => { try { window.ecclaw.chat.send('${CHAT_TEXT}').catch(() => {}); return 'fired' } catch (e) { return 'ERR:' + e.message } })()`
  )
  console.log('  chat.send 结果:', JSON.stringify(sendRes))
  await sleep(1500)
  const hist = await evaluate(`(async () => { const h = await window.ecclaw.chat.history(); return (h||[]).map(m => ({ role: m.role, content: String(m.content).slice(0, 30) })) })()`)
  check('会话里有消息（至少 1 条用户消息）', Array.isArray(hist) && hist.length >= 1, JSON.stringify(hist))
  const hasUserMsg = Array.isArray(hist) && hist.some((m) => m.role === 'user' && m.content.includes('阶段八十八'))
  check('会话里有我们发的那条文案', hasUserMsg === true, JSON.stringify(hist))

  await click('act-chat')
  await sleep(1200)
  const btnCount = await evaluate(`document.querySelectorAll('[data-testid^="chat-to-canvas-"]').length`)
  check('每条消息都有「在画布中新建」按钮', btnCount >= 1, `buttons=${btnCount}`)

  const idsBeforeChat = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  await click('chat-to-canvas-0')
  await sleep(2500)
  const afterChat = await evaluate(`(async () => {
    const list = await window.ecclaw.canvas.listDocuments();
    const before = ${JSON.stringify(idsBeforeChat)};
    const fresh = (list||[]).filter(d => !before.includes(d.documentId));
    const hit = fresh[0] || (list||[]).find(d => d.title.includes('阶段八十八'));
    if (!hit) return { found: false, list: (list||[]).map(d=>d.title) };
    const s = await window.ecclaw.canvas.getSnapshot(hit.documentId);
    return {
      found: true,
      fresh: fresh.length,
      inCanvasView: !!document.querySelector('[data-testid="canvas-view"]'),
      docId: hit.documentId,
      title: hit.title,
      nodeTexts: s.document.nodes.map(n => String((n.data||{}).text||'')),
      nodes: s.document.nodes.length
    };
  })()`)
  check('从会话新建出画布文档（清单多一份）', afterChat.found === true && afterChat.fresh >= 1, JSON.stringify(afterChat.fresh ?? afterChat.list))
  check('点按钮后自动切到画布视图', afterChat.inCanvasView === true)
  check(
    '画布里第一个节点带着会话文案',
    afterChat.nodeTexts && afterChat.nodeTexts.some((x) => x.includes('阶段八十八')),
    JSON.stringify(afterChat.nodeTexts)
  )

  /* ---------- ⑤ 刷新后仍在 ---------- */
  await send('Page.enable')
  await send('Page.reload', { ignoreCache: true })
  await sleep(4000)
  const afterReload = await evaluate(`(async () => {
    const list = await window.ecclaw.canvas.listDocuments();
    return { count: (list||[]).length, titles: (list||[]).map(d => d.title) };
  })()`)
  check('刷新后画布文档仍在磁盘上', afterReload.count >= 2, `count=${afterReload.count} titles=${JSON.stringify(afterReload.titles)}`)
  await click('act-canvas')
  await sleep(2000)
  const reopened = await evaluate(`(async () => {
    const list = await window.ecclaw.canvas.listDocuments();
    const hit = (list||[]).find(d => d.title.includes('阶段八十八'));
    if (!hit) return { found: false };
    // 固定 sleep 不等价于「控件已渲染」：切到画布视图后下拉框晚出现 ⇒ sel=null ⇒
    // setter.call(null, …) 抛 Illegal invocation（2026-12-19 C58 全量 L1 实测假红 rc=1）。
    // 改为轮询等下拉框出现（同 phase3m-e2e C53 先例）；超时仍返回 found:false ⇒ 判红，不放过真回归。
    let sel = null;
    for (let i = 0; i < 60; i++) {
      sel = document.querySelector('[data-testid="canvas-doc-select"]');
      if (sel) break;
      await new Promise(r => setTimeout(r, 250));
    }
    if (!sel) return { found: false, reason: 'NO_SELECT' };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, hit.documentId);
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(r => setTimeout(r, 1500));
    const s = await window.ecclaw.canvas.getSnapshot(hit.documentId);
    return { found: true, nodes: s.document.nodes.length, domNodes: document.querySelectorAll('.react-flow__node').length };
  })()`)
  check('刷新后能重新打开该画布', reopened.found === true, JSON.stringify(reopened))
  check('重开后节点仍在（渲染侧 DOM 也有节点）', reopened.nodes >= 1 && reopened.domNodes >= 1, JSON.stringify(reopened))

  // 收尾：把视图切回「对话」，避免给后续套件留下画布视图
  await click('act-chat')
  await sleep(600)

  ws.close()
  console.log(`\nphase88-e2e: ${pass} PASS / ${fail} FAIL`)
  process.exit(fail === 0 ? 0 : 1)
})().catch((e) => {
  console.error('phase88-e2e 失败:', e.message)
  console.log(`\nphase88-e2e: ${pass} PASS / ${fail} FAIL`)
  process.exit(1)
})

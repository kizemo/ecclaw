// 第九十二阶段 CDP 端到端（真机 GUI）：画布手动画线
// 口径：
//   ① 节点上有把手（每节点 top=target / bottom=source 各一个）
//   ② 真鼠标拖拽：A 下方 source 把手 → B 上方 target 把手 → DOM 出现 1 条 edge
//   ③ 画布 JSON 落盘含该边（source/target 正确）
//   ④ 选中边后「删除选中」能把边删掉（边选择 + 删除链路）
//   ⑤ 撤销新建的连线（addedEdges → removeEdges 逆操作）
// 注意：输入事件必须打到**可见**窗口，否则 Chromium 不处理输入（会挂死）。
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
    const p = send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    const r = timeoutMs
      ? await Promise.race([p, sleep(timeoutMs).then(() => ({ __timeout: true }))])
      : await p
    if (r && r.__timeout) return { __timeout: true }
    if (r?.result?.exceptionDetails) {
      throw new Error('eval 异常: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    }
    return r?.result?.result?.value
  }
  return { send, evaluate }
}

/** 把窗口恢复可见（最小化/遮挡时 Chromium 不处理输入事件） */
function restoreWindow() {
  if (process.env.ECCLAW_SANDBOX) return
  if (!process.env.ECCLAW_SANDBOX) try {
    execFileSync('powershell', ['-NoProfile', '-Command',
      "$sig='[DllImport(\"user32.dll\")] public static extern bool ShowWindow(IntPtr h,int n); [DllImport(\"user32.dll\")] public static extern bool SetForegroundWindow(IntPtr h);'; Add-Type -MemberDefinition $sig -Name W -Namespace N; $p = Get-Process electron -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1; if ($p) { [N.W]::ShowWindow($p.MainWindowHandle, 9) | Out-Null; [N.W]::SetForegroundWindow($p.MainWindowHandle) | Out-Null }"],
      { timeout: 15000, windowsHide: true })
  } catch { /* 恢复失败靠下面可见性复查兜底 */ }
}

;(async () => {
  const t = await findTarget('/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { send, evaluate } = client(ws)

  const click = async (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)

  /* ---------- 切到画布视图 + 新建文档 ---------- */
  const navOk = await click('act-canvas')
  check('侧栏有「画布」入口（act-canvas）', navOk === true)
  await sleep(2000)

  const idsBefore = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  const newDoc = await click('canvas-new-doc')
  check('点「新建画布」不报错', newDoc === true)
  await sleep(1800)
  const docInfo = await evaluate(`(async () => {
    const list = await window.ecclaw.canvas.listDocuments();
    return { ids: (list||[]).map(d=>d.documentId) };
  })()`)
  const freshIds = docInfo.ids.filter((id) => !idsBefore.includes(id))
  check('新建后清单里多出一份文档', freshIds.length === 1, `new=${JSON.stringify(freshIds)}`)
  const docId = freshIds[0] || docInfo.ids[0] || ''

  /* ---------- 建两个文本节点 ---------- */
  await click('canvas-new-text')
  await sleep(1200)
  await click('canvas-new-text')
  await sleep(1500)

  const snap = await evaluate(`(async () => {
    const s = await window.ecclaw.canvas.getSnapshot('${docId}');
    return {
      revision: s.document.revision,
      nodes: s.document.nodes.map(n => ({ id: n.id, type: n.type, x: n.position.x, y: n.position.y })),
      edges: s.document.edges.length
    };
  })()`)
  check('两个节点落盘', snap.nodes.length === 2, `rev=${snap.revision} nodes=${snap.nodes.length}`)
  const nodeA = snap.nodes[0] && snap.nodes[0].id
  const nodeB = snap.nodes[1] && snap.nodes[1].id
  check('拿到两个节点 id', Boolean(nodeA && nodeB && nodeA !== nodeB), `${nodeA} / ${nodeB}`)

  /* ---------- ① 把手存在 ---------- */
  const handles = await evaluate(`(() => {
    const out = {};
    for (const id of ${JSON.stringify([nodeA, nodeB])}) {
      const el = document.querySelector('.react-flow__node[data-id="' + id + '"]');
      if (!el) { out[id] = null; continue }
      const all = Array.from(el.querySelectorAll('.react-flow__handle'));
      out[id] = {
        total: all.length,
        types: all.map(h => {
          const cls = (h.className || '').split(' ');
          const role = cls.indexOf('source') >= 0 ? 'source' : (cls.indexOf('target') >= 0 ? 'target' : '');
          const pos = cls.indexOf('react-flow__handle-top') >= 0 ? 'top' : (cls.indexOf('react-flow__handle-bottom') >= 0 ? 'bottom' : '');
          return role + ':' + pos;
        }),
        rects: all.map(h => { const r = h.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2) } })
      };
    }
    return out;
  })()`)
  const hA = handles && handles[nodeA]
  const hB = handles && handles[nodeB]
  check('节点 A 有把手', Boolean(hA), JSON.stringify(hA))
  check('节点 B 有把手', Boolean(hB), JSON.stringify(hB))
  check('每个节点 2 个把手（top target + bottom source）',
    Boolean(hA && hB && hA.total === 2 && hB.total === 2),
    hA ? `A=${hA.types && hA.types.join(',')}` : '')
  check('把手没被 overflow 裁掉（有实际尺寸）',
    Boolean(hA && hA.rects && hA.rects.every(r => r.w > 0 && r.h > 0)),
    hA ? JSON.stringify(hA.rects) : '')
  check('A 有 bottom(source) 把手', Boolean(hA && hA.types.some(t => t === 'source:bottom')), hA ? hA.types.join(' | ') : '')
  check('B 有 top(target) 把手', Boolean(hB && hB.types.some(t => t === 'target:top')), hB ? hB.types.join(' | ') : '')

  /* ---------- 窗口可见性守卫 ---------- */
  restoreWindow()
  await sleep(900)
  const vis = await evaluate(`document.visibilityState`)
  if (vis !== 'visible') {
    check('拖拽前置：应用窗口可见', false, `visibilityState=${vis}`)
    console.log(`\nphase92-gui-e2e: ${pass} PASS / ${fail} FAIL`)
    process.exit(1)
  }
  check('拖拽前置：应用窗口可见', true, 'visible')

  /* ---------- ② 真鼠标拖拽：source(A 下) → target(B 上) ---------- */
  const srcRect = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node[data-id="${nodeA}"] .react-flow__handle-bottom');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2) };
  })()`)
  const dstRect = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node[data-id="${nodeB}"] .react-flow__handle-top');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2) };
  })()`)
  check('拿到 source 把手坐标', Boolean(srcRect), JSON.stringify(srcRect))
  check('拿到 target 把手坐标', Boolean(dstRect), JSON.stringify(dstRect))

  if (srcRect && dstRect) {
    const before = await evaluate(`document.querySelectorAll('.react-flow__edge').length`)
    await send('Input.dispatchMouseEvent', {
      type: 'mousePressed', x: srcRect.x, y: srcRect.y, button: 'left', buttons: 1, clickCount: 1
    })
    // 分几步移动（React Flow 需要 mousemove 才建立连接）
    const steps = 12
    for (let i = 1; i <= steps; i++) {
      const x = Math.round(srcRect.x + ((dstRect.x - srcRect.x) * i) / steps)
      const y = Math.round(srcRect.y + ((dstRect.y - srcRect.y) * i) / steps)
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 })
      await sleep(60)
    }
    await send('Input.dispatchMouseEvent', {
      type: 'mouseReleased', x: dstRect.x, y: dstRect.y, button: 'left', buttons: 0, clickCount: 1
    })
    await sleep(2500)
    const after = await evaluate(`document.querySelectorAll('.react-flow__edge').length`)
    check('拖拽后画布 DOM 出现 1 条连线', after === 1, `edges ${before} → ${after}`)

    /* ---------- ③ 落盘含该边 ---------- */
    const snap2 = await evaluate(`(async () => {
      const s = await window.ecclaw.canvas.getSnapshot('${docId}');
      return { revision: s.document.revision, edges: s.document.edges.map(e => ({ id: e.id, source: e.source, target: e.target })) };
    })()`)
    check('画布 JSON 落盘含 1 条边', snap2.edges.length === 1, JSON.stringify(snap2.edges))
    const e0 = snap2.edges[0]
    check('边的 source/target 正确', Boolean(e0 && e0.source === nodeA && e0.target === nodeB), JSON.stringify(e0))

    /* ---------- ④ 选中边 + 删除 ---------- */
    const selOk = await evaluate(`(() => {
      const el = document.querySelector('.react-flow__edge');
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const opts = { bubbles: true, cancelable: true, clientX: r.left + r.width/2, clientY: r.top + r.height/2, button: 0 };
      el.dispatchEvent(new MouseEvent('mousedown', opts));
      el.dispatchEvent(new MouseEvent('mouseup', opts));
      el.dispatchEvent(new MouseEvent('click', opts));
      return true;
    })()`)
    check('能点选连线', selOk === true)
    await sleep(800)
    const delState = await evaluate(`(() => {
      const b = document.querySelector('[data-testid="canvas-delete"]');
      return b ? { disabled: b.disabled } : null;
    })()`)
    check('选中边后「删除选中」按钮可用', Boolean(delState && delState.disabled === false), JSON.stringify(delState))
    await click('canvas-delete')
    await sleep(2000)
    const afterDel = await evaluate(`(async () => {
      const s = await window.ecclaw.canvas.getSnapshot('${docId}');
      return { edges: s.document.edges.length, dom: document.querySelectorAll('.react-flow__edge').length };
    })()`)
    check('删除后边没了（落盘 + DOM）', afterDel.edges === 0 && afterDel.dom === 0, JSON.stringify(afterDel))
  }

  /* ---------- ⑤ 撤销新建连线 ---------- */
  // 重新建一条线用于撤销验证（若上面删过，这里再拖一次）
  const srcRect2 = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node[data-id="${nodeA}"] .react-flow__handle-bottom');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2) };
  })()`)
  const dstRect2 = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node[data-id="${nodeB}"] .react-flow__handle-top');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2) };
  })()`)
  if (srcRect2 && dstRect2) {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: srcRect2.x, y: srcRect2.y, button: 'left', buttons: 1, clickCount: 1 })
    for (let i = 1; i <= 12; i++) {
      const x = Math.round(srcRect2.x + ((dstRect2.x - srcRect2.x) * i) / 12)
      const y = Math.round(srcRect2.y + ((dstRect2.y - srcRect2.y) * i) / 12)
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 })
      await sleep(60)
    }
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: dstRect2.x, y: dstRect2.y, button: 'left', buttons: 0, clickCount: 1 })
    await sleep(2200)
    const eBefore = await evaluate(`document.querySelectorAll('.react-flow__edge').length`)
    check('第二次拖拽建线成功', eBefore === 1, `edges=${eBefore}`)
    await click('canvas-undo')
    await sleep(2000)
    const eUndo = await evaluate(`(async () => {
      const s = await window.ecclaw.canvas.getSnapshot('${docId}');
      return { edges: s.document.edges.length, dom: document.querySelectorAll('.react-flow__edge').length };
    })()`)
    check('撤销后连线被回滚（落盘 + DOM）', eUndo.edges === 0 && eUndo.dom === 0, JSON.stringify(eUndo))
  }

  console.log(`\nphase92-gui-e2e: ${pass} PASS / ${fail} FAIL`)
  console.log(`[i] 测试画布文档 id=${docId}（标题含 phase92-gui），可在画布视图删除`)
  ws.close()
  process.exit(fail === 0 ? 0 : 1)
})().catch((e) => {
  console.error('phase92-gui-e2e 失败:', e.message)
  console.log(`\nphase92-gui-e2e: ${pass} PASS / ${fail} FAIL`)
  process.exit(1)
})

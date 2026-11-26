// 第一百二十七阶段 CDP 端到端（真机 GUI · 沙箱）：画布拖动节点**即时落盘**
// 跑法：node tools/suites/phase127-e2e.cjs（自带独立沙箱实例：独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① 拖动过程中（还没松手）磁盘上的文档 JSON 就已经更新 → 即时落盘（掉电最多丢最后一拍）
//   ② 松手后最终位置落盘
//   ③ 撤销**一次**回到拖动开始前的位置（整段拖动只算一步撤销）
//   ④ 中间态写入不进撤销栈（撤销一次直接回起点，而不是退半步）
const fs = require('node:fs')
const path = require('node:path')
const {
  REPO_ROOT: REPO,
  TEMP_ROOT,
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  resetTempDir
} = require('../lib/launch-sandbox-instance.cjs')
const { connect, client } = require('../lib/cdp-client.cjs')

const CDP_PORT = 9236
const USER_DATA_NAME = 'ph127-userdata'
const USER_DATA = path.join(TEMP_ROOT, USER_DATA_NAME)
const CANVAS_DIR = path.join(USER_DATA, 'openclaw', '.openclaw', 'canvas')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`) }
  else { fail++; console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`) }
}

/** 读磁盘上的画布文档 JSON（落盘证据，不看内存） */
function readDocOnDisk(docId) {
  const file = path.join(CANVAS_DIR, `${docId}.json`)
  if (!fs.existsSync(file)) return null
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null }
}

/** 取文本节点在文档里的位置 */
function nodePosOnDisk(docId) {
  const doc = readDocOnDisk(docId)
  if (!doc) return null
  const node = (doc.nodes || []).find((n) => n.type === 'text')
  if (!node) return null
  return { x: node.position.x, y: node.position.y, revision: doc.revision }
}

const findTarget = (matcher) => waitForCdpTarget(CDP_PORT, matcher)

/** 提到模块作用域：崩溃路径也能杀掉实例（否则残留进程锁住 userData → 下一个套件 EPERM） */
let inst = null

;(async () => {
  resetTempDir(USER_DATA)
  inst = launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: '',
    userDataDir: USER_DATA
  })
  const main = await findTarget((x) => x.url.includes('out/renderer/index.html'))
  const ws = await connect(main.webSocketDebuggerUrl)
  const cdp = client(ws)
  const { evaluate } = cdp
  await sleep(1200)

  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  const mouse = (type, x, y, extra = {}) =>
    cdp.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', ...extra })

  /* ---------- 建文档 + 文本节点 ---------- */
  check('侧栏有「画布」入口', (await click('act-canvas')) === true)
  await sleep(1500)
  const before = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  await click('canvas-new-doc')
  await sleep(1800)
  const docId = (await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)).filter((id) => !before.includes(id))[0]
  check('新建文档成功', Boolean(docId), `doc=${docId}`)
  await click('canvas-new-text')
  await sleep(1500)
  await click('canvas-fit')
  await sleep(1000)

  const start = nodePosOnDisk(docId)
  check('磁盘上已有文本节点', Boolean(start), JSON.stringify(start))
  if (!start) { console.log(`\nSUMMARY ${pass} PASS / ${fail} FAIL`); stopSandboxInstance(inst.pid); process.exit(1) }

  /* ---------- 取拖拽把手 + 缩放 ---------- */
  const handle = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node');
    if (!el) return null;
    const head = el.querySelector('.cnode-head');
    const r = (head || el).getBoundingClientRect();
    return { x: Math.round(r.left + Math.min(40, r.width / 2)), y: Math.round(r.top + Math.min(10, r.height / 2)) };
  })()`)
  check('画布内取到节点拖拽把手', Boolean(handle), JSON.stringify(handle))
  const zoom = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node');
    if (!el) return 1;
    const r = el.getBoundingClientRect();
    return el.offsetWidth ? r.width / el.offsetWidth : 1;
  })()`)

  const dx = Math.round(60 * zoom)
  const dy = Math.round(40 * zoom)

  /* ---------- 拖动中：按住不放，等节流窗口过去，再看磁盘 ---------- */
  await mouse('mouseMoved', handle.x, handle.y)
  await mouse('mousePressed', handle.x, handle.y, { buttons: 1, clickCount: 1 })
  const steps = 12
  for (let i = 1; i <= steps; i++) {
    await mouse('mouseMoved', handle.x + (dx * i) / steps, handle.y + (dy * i) / steps, { buttons: 1 })
    await sleep(30)
  }
  // 还在按住（未松手）：节流窗口 400ms，这里等 900ms → 至少两次中间态写盘
  await sleep(900)
  const mid = nodePosOnDisk(docId)
  check('拖动中（未松手）磁盘已更新 → 即时落盘', Boolean(mid) && (mid.x !== start.x || mid.y !== start.y),
    `start=${JSON.stringify(start)} mid=${JSON.stringify(mid)}`)
  check('即时落盘走的是操作管线（revision 递增）', Boolean(mid) && mid.revision > start.revision,
    `rev ${start.revision} → ${mid && mid.revision}`)

  /* ---------- 松手：最终位置落盘 ---------- */
  await mouse('mouseReleased', handle.x + dx, handle.y + dy, { buttons: 0, clickCount: 1 })
  await sleep(1200)
  const final = nodePosOnDisk(docId)
  check('松手后最终位置落盘', Boolean(final) && (final.x !== start.x || final.y !== start.y),
    `final=${JSON.stringify(final)}`)
  check('最终位置 = 拖动终点附近', Boolean(final) && Math.abs(final.x - mid.x) < 60 && Math.abs(final.y - mid.y) < 60,
    `mid=${JSON.stringify(mid)} final=${JSON.stringify(final)}`)

  /* ---------- 撤销一次 → 回到拖动起点 ---------- */
  await click('canvas-undo')
  await sleep(1500)
  const undone = nodePosOnDisk(docId)
  check('撤销一次回到拖动起点（整段拖动只算一步）',
    Boolean(undone) && Math.abs(undone.x - start.x) < 1 && Math.abs(undone.y - start.y) < 1,
    `start=${JSON.stringify(start)} undone=${JSON.stringify(undone)}`)

  /* ---------------------------------------------------------------
   * 多选拖动（第一百三十一阶段）：整组都要落盘，不能只写被按住的那个。
   * 旧缺陷：onNodeDragStop 只按 node.id 发 patch → 其余被拖节点重开文档回退。
   * --------------------------------------------------------------- */
  const before2 = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  await click('canvas-new-doc')
  await sleep(1800)
  const docId2 = (await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)).filter((id) => !before2.includes(id))[0]
  check('多选拖动用文档创建成功', Boolean(docId2), `doc=${docId2}`)

  const rev2 = await evaluate(`(async () => { const s = await window.ecclaw.canvas.getSnapshot('${docId2}'); return s.document.revision })()`)
  const seeded = await evaluate(`(async () => {
    const r = await window.ecclaw.canvas.applyOperations('${docId2}', {
      operationId: 'phase131-multidrag-' + Date.now(),
      baseRevision: ${rev2},
      ops: [{ type: 'upsertNodes', nodes: [
        { id: 'm1', type: 'text', position: { x: 40, y: 40 }, data: { title: '甲', text: '一' }, parentId: null, width: 200, height: 120 },
        { id: 'm2', type: 'text', position: { x: 400, y: 40 }, data: { title: '乙', text: '二' }, parentId: null, width: 200, height: 120 }
      ] }]
    })
    return { ok: r.ok, error: r.error || '' }
  })()`)
  check('两个文本节点写进文档', seeded && seeded.ok === true, JSON.stringify(seeded))

  // 切到该文档（触发 loadDoc）
  await evaluate(`(() => {
    const sel = document.querySelector('[data-testid="canvas-doc-select"]');
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, '${docId2}');
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`)
  await sleep(2000)
  await click('canvas-fit')
  await sleep(1200)
  check('UI 里出现 2 个文本节点', (await evaluate(`document.querySelectorAll('[data-testid="canvas-node-text"]').length`)) === 2)

  const rectOf = (sel) =>
    evaluate(`(() => {
      const el = document.querySelector('${sel}');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    })()`)
  const posOf = (id) => {
    const doc = readDocOnDisk(docId2)
    const n = doc && doc.nodes.find((x) => x.id === id)
    return n ? { x: n.position.x, y: n.position.y } : null
  }

  // 选中 m1，再 Ctrl+单击 m2（RF 的 multiSelectionKeyCode 默认 Control）
  const r1 = await rectOf('.react-flow__node[data-id="m1"]')
  if (r1) {
    const x = Math.round(r1.x + r1.w / 2)
    const y = Math.round(r1.y + 12)
    await mouse('mouseMoved', x, y)
    await mouse('mousePressed', x, y, { buttons: 1, clickCount: 1 })
    await mouse('mouseReleased', x, y, { buttons: 0, clickCount: 1 })
    await sleep(400)
  }
  // RF 的多选键走的是**键盘按下状态**（multiSelectionActive），不是鼠标事件的 ctrlKey
  // → 必须先真发一次 Control keydown，再 Ctrl+单击
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Control',
    code: 'ControlLeft',
    windowsVirtualKeyCode: 17,
    modifiers: 2
  })
  await sleep(120)
  const r2b = await rectOf('.react-flow__node[data-id="m2"]')
  if (r2b) {
    const x = Math.round(r2b.x + r2b.w / 2)
    const y = Math.round(r2b.y + 12)
    await mouse('mouseMoved', x, y, { modifiers: 2 })
    await mouse('mousePressed', x, y, { buttons: 1, clickCount: 1, modifiers: 2 })
    await mouse('mouseReleased', x, y, { buttons: 0, clickCount: 1, modifiers: 2 })
    await sleep(500)
  }
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Control',
    code: 'ControlLeft',
    windowsVirtualKeyCode: 17
  })
  await sleep(200)
  const selCount = await evaluate(`document.querySelectorAll('.react-flow__node.selected').length`)
  check('Ctrl+单击选中两个节点', selCount === 2, `selected=${selCount}`)

  const p1 = posOf('m1')
  const p2 = posOf('m2')
  const head = await rectOf('.react-flow__node[data-id="m1"] .cnode-head')
  const grab = head
    ? { x: Math.round(head.x + Math.min(40, head.w / 2)), y: Math.round(head.y + Math.min(10, head.h / 2)) }
    : null
  check('取到 m1 的拖拽把手', Boolean(grab), JSON.stringify(grab))
  if (grab) {
    const mdx = 80
    const mdy = 60
    await mouse('mouseMoved', grab.x, grab.y)
    await mouse('mousePressed', grab.x, grab.y, { buttons: 1, clickCount: 1 })
    for (let i = 1; i <= 10; i++) {
      await mouse('mouseMoved', grab.x + (mdx * i) / 10, grab.y + (mdy * i) / 10, { buttons: 1 })
      await sleep(30)
    }
    await mouse('mouseReleased', grab.x + mdx, grab.y + mdy, { buttons: 0, clickCount: 1 })
    await sleep(1800)

    const q1 = posOf('m1')
    const q2 = posOf('m2')
    check('被按住的节点落盘', Boolean(q1) && (q1.x !== p1.x || q1.y !== p1.y),
      `m1 ${JSON.stringify(p1)} → ${JSON.stringify(q1)}`)
    check('同组其余节点也落盘（多选拖动真缺陷）', Boolean(q2) && (q2.x !== p2.x || q2.y !== p2.y),
      `m2 ${JSON.stringify(p2)} → ${JSON.stringify(q2)}`)
    check('两节点位移量一致（整组平移）',
      Boolean(q1 && q2) && Math.abs((q1.x - p1.x) - (q2.x - p2.x)) < 1 && Math.abs((q1.y - p1.y) - (q2.y - p2.y)) < 1,
      `d1=(${q1 && q1.x - p1.x},${q1 && q1.y - p1.y}) d2=(${q2 && q2.x - p2.x},${q2 && q2.y - p2.y})`)

    await click('canvas-undo')
    await sleep(1500)
    const u1 = posOf('m1')
    const u2 = posOf('m2')
    check('撤销一步整组回起点（两个都回）',
      Boolean(u1 && u2) && Math.abs(u1.x - p1.x) < 1 && Math.abs(u1.y - p1.y) < 1 &&
        Math.abs(u2.x - p2.x) < 1 && Math.abs(u2.y - p2.y) < 1,
      `m1=${JSON.stringify(u1)} m2=${JSON.stringify(u2)}`)
  }

  await evaluate(`(async () => { await window.ecclaw.canvas.deleteDocument('${docId2}'); return true })()`)
  await sleep(400)

  /* ---------- 收尾 ---------- */
  await evaluate(`(async () => { await window.ecclaw.canvas.deleteDocument('${docId}'); return true })()`)
  await sleep(600)
  stopSandboxInstance(inst.pid)

  console.log(`\nSUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(fail ? 1 : 0)
})().catch((e) => {
  console.error('e2e 崩溃：' + (e && e.stack ? e.stack : e))
  if (typeof inst !== 'undefined' && inst) stopSandboxInstance(inst.pid)
  process.exit(2)
})

// 第一百三十阶段 CDP 端到端（真机 GUI · 沙箱）：画布**图层顺序**（置顶 / 上移 / 下移 / 置底）
// 跑法：node tools/suites/phase130-e2e.cjs（自带独立沙箱实例：独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① 图层顺序 = 文档 nodes 数组顺序 → 屏幕 z-index 与数组下标一致
//   ② 置顶 / 上移 / 下移 / 置底 真的改数组顺序（落盘证据）
//   ③ 撤销一步回到上一次的层叠（逆操作 = 把旧顺序再发一遍）
//   ④ 组内成员不能单独调层（只有顶层节点可调）
const fs = require('node:fs')
const path = require('node:path')
const {
  TEMP_ROOT,
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  resetTempDir
} = require('../lib/launch-sandbox-instance.cjs')
const { connect, client } = require('../lib/cdp-client.cjs')

const CDP_PORT = 9239
const USER_DATA_NAME = 'ph130-userdata'
const USER_DATA = path.join(TEMP_ROOT, USER_DATA_NAME)
const CANVAS_DIR = path.join(USER_DATA, 'openclaw', '.openclaw', 'canvas')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`) }
  else { fail++; console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`) }
}

/** 读磁盘上的画布文档 JSON（落盘证据） */
function readDocOnDisk(docId) {
  const file = path.join(CANVAS_DIR, `${docId}.json`)
  if (!fs.existsSync(file)) return null
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null }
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
  const rectOf = (sel) =>
    evaluate(`(() => {
      const el = document.querySelector('${sel}');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    })()`)
  /** 点一下某个节点（单击 = 选中；双击才是进编辑态） */
  async function clickNode(id) {
    const r = await rectOf(`.react-flow__node[data-id="${id}"]`)
    if (!r) return false
    const x = Math.round(r.x + r.w / 2)
    const y = Math.round(r.y + 12)
    await mouse('mouseMoved', x, y)
    await mouse('mousePressed', x, y, { buttons: 1, clickCount: 1 })
    await mouse('mouseReleased', x, y, { buttons: 0, clickCount: 1 })
    await sleep(500)
    return true
  }
  /** DOM 里的节点顺序 + 每个节点的 z-index */
  const domLayer = () =>
    evaluate(`(() => {
      const ids = []
      const z = {}
      document.querySelectorAll('.react-flow__node').forEach((el) => {
        const id = el.getAttribute('data-id');
        if (!id) return;
        ids.push(id);
        z[id] = el.style.zIndex || '';
      });
      return { ids, z };
    })()`)
  const diskOrder = (docId) => {
    const doc = readDocOnDisk(docId)
    return doc ? doc.nodes.map((n) => n.id) : null
  }

  /* ---------- 建文档 ---------- */
  check('侧栏有「画布」入口', (await click('act-canvas')) === true)
  await sleep(1500)
  const before = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  await click('canvas-new-doc')
  await sleep(1800)
  const docId = (await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)).filter((id) => !before.includes(id))[0]
  check('新建文档成功', Boolean(docId), `doc=${docId}`)

  /* ---------- 播种 3 个文本节点 ---------- */
  const rev = (await evaluate(`(async () => { const s = await window.ecclaw.canvas.getSnapshot('${docId}'); return s.document.revision })()`))
  const upsert = await evaluate(`(async () => {
    const r = await window.ecclaw.canvas.applyOperations('${docId}', {
      operationId: 'phase130-seed-' + Date.now(),
      baseRevision: ${rev},
      ops: [{ type: 'upsertNodes', nodes: [
        { id: 't1', type: 'text', position: { x: 40, y: 40 }, data: { title: '甲', text: '一' }, parentId: null, width: 200, height: 120 },
        { id: 't2', type: 'text', position: { x: 320, y: 40 }, data: { title: '乙', text: '二' }, parentId: null, width: 200, height: 120 },
        { id: 't3', type: 'text', position: { x: 40, y: 240 }, data: { title: '丙', text: '三' }, parentId: null, width: 200, height: 120 }
      ] }]
    })
    return { ok: r.ok, error: r.error || '' }
  })()`)
  check('3 个文本节点写进文档', upsert && upsert.ok === true, JSON.stringify(upsert))

  /* ---------- 切到该文档（触发 loadDoc） ---------- */
  await evaluate(`(() => {
    const sel = document.querySelector('[data-testid="canvas-doc-select"]');
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, '${docId}');
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`)
  await sleep(2000)
  await click('canvas-fit')
  await sleep(1200)
  check('UI 里出现 3 个文本节点', (await evaluate(`document.querySelectorAll('[data-testid="canvas-node-text"]').length`)) === 3)

  /* ---------- ① 初始层叠：数组顺序 = 屏幕顺序 = z-index ---------- */
  let layer = await domLayer()
  let order = diskOrder(docId)
  check('磁盘顺序 = [t1,t2,t3]', JSON.stringify(order) === JSON.stringify(['t1', 't2', 't3']), JSON.stringify(order))
  check('DOM 顺序 = 数组顺序', JSON.stringify(layer.ids) === JSON.stringify(['t1', 't2', 't3']), JSON.stringify(layer.ids))
  check('z-index 随下标递增', layer.z.t1 === '0' && layer.z.t2 === '1' && layer.z.t3 === '2', JSON.stringify(layer.z))

  /* ---------- ② 置顶 ---------- */
  await clickNode('t1')
  const selOk = await evaluate(`!!document.querySelector('.react-flow__node[data-id="t1"].selected')`)
  check('点一下节点即选中', selOk === true)
  const btnDisabled = await evaluate(`(document.querySelector('[data-testid="canvas-layer-front"]') || {}).disabled`)
  check('置顶按钮可用', btnDisabled === false, `disabled=${btnDisabled}`)
  await click('canvas-layer-front')
  await sleep(1200)
  order = diskOrder(docId)
  layer = await domLayer()
  check('置顶后磁盘顺序 = [t2,t3,t1]', JSON.stringify(order) === JSON.stringify(['t2', 't3', 't1']), JSON.stringify(order))
  check('置顶后 DOM 顺序同步', JSON.stringify(layer.ids) === JSON.stringify(['t2', 't3', 't1']), JSON.stringify(layer.ids))
  check('置顶后 t1 的 z-index 最大', Number(layer.z.t1) > Number(layer.z.t2) && Number(layer.z.t1) > Number(layer.z.t3), JSON.stringify(layer.z))

  /* ---------- ③ 下移一层 ---------- */
  await click('canvas-layer-backward')
  await sleep(1200)
  order = diskOrder(docId)
  check('下移后磁盘顺序 = [t2,t1,t3]', JSON.stringify(order) === JSON.stringify(['t2', 't1', 't3']), JSON.stringify(order))

  /* ---------- ④ 撤销两步回到初始 ---------- */
  await click('canvas-undo')
  await sleep(1200)
  order = diskOrder(docId)
  check('撤销一步 = 回到 [t2,t3,t1]', JSON.stringify(order) === JSON.stringify(['t2', 't3', 't1']), JSON.stringify(order))
  await click('canvas-undo')
  await sleep(1200)
  order = diskOrder(docId)
  check('再撤销一步 = 回到初始 [t1,t2,t3]', JSON.stringify(order) === JSON.stringify(['t1', 't2', 't3']), JSON.stringify(order))

  /* ---------- ⑤ 置底 ---------- */
  await clickNode('t3')
  await click('canvas-layer-back')
  await sleep(1200)
  order = diskOrder(docId)
  layer = await domLayer()
  check('置底后磁盘顺序 = [t3,t1,t2]', JSON.stringify(order) === JSON.stringify(['t3', 't1', 't2']), JSON.stringify(order))
  check('置底后 t3 的 z-index 最小', Number(layer.z.t3) < Number(layer.z.t1) && Number(layer.z.t3) < Number(layer.z.t2), JSON.stringify(layer.z))

  /* ---------- ⑥ 组内成员不能单独调层 ---------- */
  const rev2 = (await evaluate(`(async () => { const s = await window.ecclaw.canvas.getSnapshot('${docId}'); return s.document.revision })()`))
  const groupOp = await evaluate(`(async () => {
    const r = await window.ecclaw.canvas.applyOperations('${docId}', {
      operationId: 'phase130-group-' + Date.now(),
      baseRevision: ${rev2},
      ops: [{ type: 'upsertNodes', nodes: [
        { id: 'g1', type: 'group', position: { x: 700, y: 40 }, data: { title: '组' }, parentId: null, width: 400, height: 300 }
      ] }]
    })
    return { ok: r.ok, error: r.error || '' }
  })()`)
  check('分组节点写进文档', groupOp && groupOp.ok === true, JSON.stringify(groupOp))
  const rev3 = (await evaluate(`(async () => { const s = await window.ecclaw.canvas.getSnapshot('${docId}'); return s.document.revision })()`))
  const parentOp = await evaluate(`(async () => {
    const r = await window.ecclaw.canvas.applyOperations('${docId}', {
      operationId: 'phase130-parent-' + Date.now(),
      baseRevision: ${rev3},
      ops: [{ type: 'patchNodes', patches: [{ id: 't1', parentId: 'g1' }] }]
    })
    return { ok: r.ok, error: r.error || '' }
  })()`)
  check('把 t1 归进分组', parentOp && parentOp.ok === true, JSON.stringify(parentOp))
  await evaluate(`(() => {
    const sel = document.querySelector('[data-testid="canvas-doc-select"]');
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, '${docId}');
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`)
  await sleep(2000)
  await clickNode('t1')
  const inGroupDisabled = await evaluate(`(document.querySelector('[data-testid="canvas-layer-front"]') || {}).disabled`)
  check('组内成员的调层按钮不可用', inGroupDisabled === true, `disabled=${inGroupDisabled}`)

  /* ---------- 收尾 ---------- */
  await evaluate(`(async () => { await window.ecclaw.canvas.deleteDocument('${docId}'); return true })()`)
  await sleep(600)
  stopSandboxInstance(inst.pid)

  console.log(`\nSUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(fail ? 1 : 0)
})().catch((e) => {
  console.error('e2e 崩溃：' + (e && e.stack ? e.stack : e))
  if (inst) stopSandboxInstance(inst.pid)
  process.exit(2)
})

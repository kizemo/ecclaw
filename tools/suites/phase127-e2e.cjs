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

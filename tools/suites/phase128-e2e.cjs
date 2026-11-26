// 第一百二十八阶段 CDP 端到端（真机 GUI · 沙箱）：画布裁剪**选区手柄**（拉伸 / 整体移动）
// 跑法：node tools/suites/phase128-e2e.cjs（自带独立沙箱实例：独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① 裁剪态出现 8 个手柄（四角 + 四边）
//   ② 拖 'se' 手柄 → 选区按手柄方向收缩（不再只能重新框选）
//   ③ 拖选区内部 → 选区整体移动
//   ④ 应用裁剪 → 归一化裁剪框写进文档 JSON（走 apply-operations 管线），且与选区一致
// 坑：
//   - 图片节点用 raw applyOperations 塞进文档后，UI 不会自动刷新 → 用「切到另一份文档再切回来」触发 loadDoc
//   - 选区坐标按**选区元素**的矩形取（不是遮罩矩形），信箱留白会把映射带偏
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

const CDP_PORT = 9237
const USER_DATA_NAME = 'ph128-userdata'
const USER_DATA = path.join(TEMP_ROOT, USER_DATA_NAME)
const CANVAS_DIR = path.join(USER_DATA, 'openclaw', '.openclaw', 'canvas')
const SRC_W = 200
const SRC_H = 120
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`) }
  else { fail++; console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`) }
}

/** 造一张左红右蓝的源图 PNG（@napi-rs/canvas，既有依赖） */
function makeSeedPng(target) {
  const cv = require(path.join(
    path.join(__dirname, '..', '..'),
    'node_modules',
    '@napi-rs',
    'canvas'
  ))
  const surface = cv.createCanvas(SRC_W, SRC_H)
  const ctx = surface.getContext('2d')
  ctx.fillStyle = '#ff0000'
  ctx.fillRect(0, 0, SRC_W / 2, SRC_H)
  ctx.fillStyle = '#0000ff'
  ctx.fillRect(SRC_W / 2, 0, SRC_W / 2, SRC_H)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, surface.toBuffer('image/png'))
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
  async function realDrag(x0, y0, x1, y1, steps = 16) {
    await mouse('mouseMoved', x0, y0)
    await mouse('mousePressed', x0, y0, { buttons: 1, clickCount: 1 })
    for (let i = 1; i <= steps; i++) {
      await mouse('mouseMoved', x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, { buttons: 1 })
      await sleep(16)
    }
    await mouse('mouseReleased', x1, y1, { buttons: 0, clickCount: 1 })
  }
  const rectOf = (sel) =>
    evaluate(`(() => {
      const el = document.querySelector('${sel}');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    })()`)

  /* ---------- 建文档 ---------- */
  check('侧栏有「画布」入口', (await click('act-canvas')) === true)
  await sleep(1500)
  const before = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  await click('canvas-new-doc')
  await sleep(1800)
  const docId = (await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)).filter((id) => !before.includes(id))[0]
  check('新建文档成功', Boolean(docId), `doc=${docId}`)

  /* ---------- 播种源图 + 塞图片节点 ---------- */
  const seedPath = path.join(CANVAS_DIR, docId, 'media', 'seed.png')
  makeSeedPng(seedPath)
  check('源图已播种', fs.existsSync(seedPath), seedPath)
  const rev = (await evaluate(`(async () => { const s = await window.ecclaw.canvas.getSnapshot('${docId}'); return s.document.revision })()`))
  const upsert = await evaluate(`(async () => {
    const r = await window.ecclaw.canvas.applyOperations('${docId}', {
      operationId: 'phase128-seed-' + Date.now(),
      baseRevision: ${rev},
      ops: [{ type: 'upsertNodes', nodes: [{
        id: 'img-seed', type: 'image', position: { x: 60, y: 60 },
        data: { title: '种子图', mediaCode: '${docId}/seed.png', mediaWidth: ${SRC_W}, mediaHeight: ${SRC_H} },
        parentId: null, width: ${SRC_W}, height: ${SRC_H}
      }] }]
    })
    return { ok: r.ok, error: r.error || '' }
  })()`)
  check('图片节点写进文档', upsert && upsert.ok === true, JSON.stringify(upsert))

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
  check('UI 里出现图片节点', (await evaluate(`document.querySelectorAll('[data-testid="canvas-node-image"]').length`)) === 1)

  /* ---------- 选中图片节点 → 进裁剪态 ---------- */
  const imgRect = await rectOf('[data-testid="canvas-node-image"] .cnode-img')
  check('图片元素有尺寸', Boolean(imgRect) && imgRect.w > 10 && imgRect.h > 10, JSON.stringify(imgRect))
  await mouse('mouseMoved', Math.round(imgRect.x + imgRect.w / 2), Math.round(imgRect.y + imgRect.h / 2))
  await mouse('mousePressed', Math.round(imgRect.x + imgRect.w / 2), Math.round(imgRect.y + imgRect.h / 2), { buttons: 1, clickCount: 1 })
  await mouse('mouseReleased', Math.round(imgRect.x + imgRect.w / 2), Math.round(imgRect.y + imgRect.h / 2), { buttons: 0, clickCount: 1 })
  await sleep(800)
  await click('canvas-crop')
  await sleep(900)

  /* ---------- ① 8 个手柄都在 ---------- */
  const handleCount = await evaluate(`document.querySelectorAll('[data-testid^="canvas-crop-handle-"]').length`)
  check('裁剪态出现 8 个手柄', handleCount === 8, `count=${handleCount}`)
  const sel0 = await rectOf('[data-testid="canvas-crop-sel"]')
  check('选区覆盖整图', Boolean(sel0) && sel0.w > 10 && sel0.h > 10, JSON.stringify(sel0))

  /* ---------- ② 拖 'se' 手柄 → 选区收缩 ---------- */
  const se = await rectOf('[data-testid="canvas-crop-handle-se"]')
  check('se 手柄有尺寸', Boolean(se) && se.w > 0, JSON.stringify(se))
  const targetW = Math.round(sel0.w * 0.5)
  await realDrag(
    Math.round(se.x + se.w / 2),
    Math.round(se.y + se.h / 2),
    Math.round(se.x + se.w / 2 - (sel0.w - targetW)),
    Math.round(se.y + se.h / 2 - sel0.h * 0.25),
    16
  )
  await sleep(600)
  const sel1 = await rectOf('[data-testid="canvas-crop-sel"]')
  check('拖 se 手柄 → 选区变窄', Boolean(sel1) && sel1.w < sel0.w - 5, `${sel0.w} → ${sel1 && sel1.w}`)
  check('拖 se 手柄 → 选区变矮', Boolean(sel1) && sel1.h < sel0.h - 3, `${sel0.h} → ${sel1 && sel1.h}`)
  check('拖 se 手柄 → 左边界不动', Boolean(sel1) && Math.abs(sel1.x - sel0.x) < 3, `${sel0.x} → ${sel1 && sel1.x}`)

  /* ---------- ③ 拖选区内部 → 整体移动 ---------- */
  const midX = Math.round(sel1.x + sel1.w / 2)
  const midY = Math.round(sel1.y + sel1.h / 2)
  await realDrag(midX, midY, midX + 40, midY + 20, 12)
  await sleep(600)
  const sel2 = await rectOf('[data-testid="canvas-crop-sel"]')
  check('拖选区内部 → 选区整体右移', Boolean(sel2) && sel2.x > sel1.x + 5, `${sel1.x} → ${sel2 && sel2.x}`)
  check('整体移动不改变选区大小', Boolean(sel2) && Math.abs(sel2.w - sel1.w) < 3 && Math.abs(sel2.h - sel1.h) < 3,
    `${sel1.w}x${sel1.h} → ${sel2 && sel2.w}x${sel2 && sel2.h}`)

  /* ---------- ④ 应用裁剪 → 归一化框写进文档 ---------- */
  await click('canvas-crop-apply')
  await sleep(1600)
  const doc = readDocOnDisk(docId)
  const node = doc && (doc.nodes || []).find((n) => n.id === 'img-seed')
  const crop = node && node.data && node.data.crop
  check('裁剪框写进磁盘文档', Boolean(crop), JSON.stringify(crop))
  check('裁剪框在 0..1', Boolean(crop) && crop.x >= 0 && crop.y >= 0 && crop.w > 0 && crop.h > 0 && crop.w <= 1 && crop.h <= 1,
    crop ? JSON.stringify(crop) : 'no crop')
  check('选区缩了一半 → crop.w ≈ 0.5（±0.15）', Boolean(crop) && Math.abs(crop.w - 0.5) < 0.15, crop ? `w=${crop.w}` : 'no crop')
  check('整体右移 → crop.x > 0', Boolean(crop) && crop.x > 0.01, crop ? `x=${crop.x}` : 'no crop')
  check('节点出现「已裁剪」标记', (await evaluate(`!!document.querySelector('[data-testid="canvas-crop-badge"]')`)) === true)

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

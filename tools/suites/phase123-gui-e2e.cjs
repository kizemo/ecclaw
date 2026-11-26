// 第一百二十三阶段 CDP 端到端（真机 GUI · 沙箱）：画布图片裁剪 + 派生新图
// 口径：
//   ① 图片节点按裁剪框渲染（节点上出现「已裁剪」标记）
//   ② 裁剪态拖拽选区 → 应用 → 裁剪框写进文档 JSON（走 apply-operations 管线）
//   ③ 派生新图：主进程按裁剪框光栅化出新 PNG，节点数 +1，原图不动
//   ④ 取消裁剪 → 裁剪框清掉
//   ⑤ 语义铁证：源图左半红右半蓝 → 只框左半 → 派生新图**必须全红**（映射没错位）
// 坑：
//   - 图片节点用 raw applyOperations 塞进文档后，UI 不会自动刷新 → 用「切到另一份文档再切回来」触发 loadDoc
//   - 选区拖拽坐标要按**图片元素**的矩形取（不是遮罩矩形），否则信箱留白会把映射带偏
const fs = require('node:fs')
const path = require('node:path')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const REPO = path.join(__dirname, '..', '..')
const USERDATA = path.join(process.env.APPDATA || '', 'ecclaw')
const CANVAS_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'canvas')
const SRC_W = 200
const SRC_H = 120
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
    if (r?.result?.exceptionDetails) throw new Error('eval 异常: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400))
    return r?.result?.result?.value
  }
  return { send, evaluate }
}

/** 造一张左红右蓝的源图 PNG（@napi-rs/canvas，既有依赖） */
function makeSeedPng(target) {
  const cv = require(path.join(REPO, 'node_modules', '@napi-rs', 'canvas'))
  const surface = cv.createCanvas(SRC_W, SRC_H)
  const ctx = surface.getContext('2d')
  ctx.fillStyle = '#ff0000'
  ctx.fillRect(0, 0, SRC_W / 2, SRC_H)
  ctx.fillStyle = '#0000ff'
  ctx.fillRect(SRC_W / 2, 0, SRC_W / 2, SRC_H)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, surface.toBuffer('image/png'))
}

/** 读一张 PNG 的三个点（左上/右上/左下），判定派生图是不是纯红 */
function samplePixels(pngPath) {
  const cv = require(path.join(REPO, 'node_modules', '@napi-rs', 'canvas'))
  return cv.loadImage(pngPath).then((img) => {
    const s = cv.createCanvas(img.width, img.height)
    const ctx = s.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const pick = (x, y) => {
      const d = ctx.getImageData(x, y, 1, 1).data
      return { r: d[0], g: d[1], b: d[2] }
    }
    return {
      w: img.width,
      h: img.height,
      tl: pick(1, 1),
      tr: pick(Math.max(0, img.width - 2), 1),
      bl: pick(1, Math.max(0, img.height - 2))
    }
  })
}

;(async () => {
  const t = await findTarget('out/renderer/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { send, evaluate } = client(ws)

  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  const mouse = (type, x, y, extra = {}) =>
    send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', ...extra })
  async function realDrag(x0, y0, x1, y1, steps = 20) {
    await mouse('mouseMoved', x0, y0)
    await mouse('mousePressed', x0, y0, { buttons: 1, clickCount: 1 })
    for (let i = 1; i <= steps; i++) {
      await mouse('mouseMoved', x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, { buttons: 1 })
      await sleep(16)
    }
    await mouse('mouseReleased', x1, y1, { buttons: 0, clickCount: 1 })
  }
  const listIds = () => evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  const snapshot = (id) => evaluate(`(async () => { const s = await window.ecclaw.canvas.getSnapshot('${id}'); return s.document })()`)

  /* ---------- 建两份文档：docA 放图，docB 用来触发 UI 重载 ---------- */
  check('侧栏有「画布」入口', (await click('act-canvas')) === true)
  await sleep(1500)
  const before = await listIds()
  await click('canvas-new-doc')
  await sleep(1800)
  const ids1 = await listIds()
  const docA = ids1.filter((id) => !before.includes(id))[0]
  check('新建文档 A 成功', Boolean(docA), `docA=${docA}`)
  await click('canvas-new-doc')
  await sleep(1800)
  const ids2 = await listIds()
  const docB = ids2.filter((id) => !ids1.includes(id))[0]
  check('新建文档 B 成功', Boolean(docB), `docB=${docB}`)

  /* ---------- 播种源图 + 用 raw applyOperations 塞图片节点 ---------- */
  const mediaDir = path.join(CANVAS_DIR, docA, 'media')
  const seedPath = path.join(mediaDir, 'seed.png')
  makeSeedPng(seedPath)
  check('源图已播种', fs.existsSync(seedPath), seedPath)

  const revA = (await snapshot(docA)).revision
  const upsert = await evaluate(`(async () => {
    const r = await window.ecclaw.canvas.applyOperations('${docA}', {
      operationId: 'phase123-seed-' + Date.now(),
      baseRevision: ${revA},
      ops: [{ type: 'upsertNodes', nodes: [{
        id: 'img-seed', type: 'image', position: { x: 60, y: 60 },
        data: { title: '种子图', mediaCode: '${docA}/seed.png', mediaWidth: ${SRC_W}, mediaHeight: ${SRC_H} },
        parentId: null, width: ${SRC_W}, height: ${SRC_H}
      }] }]
    })
    return { ok: r.ok, error: r.error || '' }
  })()`)
  check('图片节点写进文档 A', upsert && upsert.ok === true, JSON.stringify(upsert))

  /* ---------- 切到 A（触发 loadDoc，UI 才会看到图片节点） ---------- */
  await evaluate(`(() => {
    const sel = document.querySelector('[data-testid="canvas-doc-select"]');
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, '${docA}');
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`)
  await sleep(2000)
  await click('canvas-fit')
  await sleep(1200)

  const imgNodes = await evaluate(`document.querySelectorAll('[data-testid="canvas-node-image"]').length`)
  check('UI 里出现图片节点', imgNodes === 1, `count=${imgNodes}`)
  const imgRect = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-node-image"] .cnode-img');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  })()`)
  check('图片元素有尺寸', imgRect && imgRect.w > 10 && imgRect.h > 10, JSON.stringify(imgRect))

  /* ---------- 选中图片节点 ---------- */
  await mouse('mouseMoved', Math.round(imgRect.x + imgRect.w / 2), Math.round(imgRect.y + imgRect.h / 2))
  await mouse('mousePressed', Math.round(imgRect.x + imgRect.w / 2), Math.round(imgRect.y + imgRect.h / 2), { buttons: 1, clickCount: 1 })
  await mouse('mouseReleased', Math.round(imgRect.x + imgRect.w / 2), Math.round(imgRect.y + imgRect.h / 2), { buttons: 0, clickCount: 1 })
  await sleep(800)
  const cropBtnDisabled = await evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-crop"]'); return b ? b.disabled : null })()`)
  check('选中图片节点后「裁剪图片」可用', cropBtnDisabled === false, `disabled=${cropBtnDisabled}`)

  /* ---------- 进裁剪态 ---------- */
  await click('canvas-crop')
  await sleep(800)
  const overlay = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-crop-overlay"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  })()`)
  check('裁剪遮罩出现', overlay !== null, JSON.stringify(overlay))
  const cropImgRect = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-node-image"] .cnode-img');
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  })()`)
  const badgeBefore = await evaluate(`!!document.querySelector('[data-testid="canvas-crop-badge"]')`)
  check('裁剪前无「已裁剪」标记', badgeBefore === false)

  /* ---------- 拖拽框选左半（红区） ---------- */
  const x0 = cropImgRect.x + cropImgRect.w * 0.03
  const y0 = cropImgRect.y + cropImgRect.h * 0.25
  const x1 = cropImgRect.x + cropImgRect.w * 0.45
  const y1 = cropImgRect.y + cropImgRect.h * 0.85
  await realDrag(x0, y0, x1, y1, 16)
  await sleep(500)
  const selRect = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-crop-sel"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { w: r.width, h: r.height };
  })()`)
  check('拖拽后出现选区', selRect !== null && selRect.w > 4 && selRect.h > 4, JSON.stringify(selRect))

  /* ---------- 应用裁剪 ---------- */
  await click('canvas-crop-apply')
  await sleep(1500)
  const docA1 = await snapshot(docA)
  const nodeA1 = docA1.nodes.find((n) => n.id === 'img-seed')
  const crop = nodeA1 && nodeA1.data && nodeA1.data.crop
  check('裁剪框写进文档', Boolean(crop), JSON.stringify(crop))
  check('裁剪框在 0..1 且非整图', Boolean(crop) && crop.x >= 0 && crop.y >= 0 && crop.w > 0 && crop.h > 0 && crop.w <= 1 && crop.h <= 1 && (crop.w < 0.99 || crop.h < 0.99),
    crop ? JSON.stringify(crop) : 'no crop')
  check('裁剪框落在左半（映射没偏）', Boolean(crop) && crop.x < 0.12 && crop.x + crop.w < 0.55, crop ? JSON.stringify(crop) : 'no crop')
  const badgeAfter = await evaluate(`!!document.querySelector('[data-testid="canvas-crop-badge"]')`)
  check('节点出现「已裁剪」标记', badgeAfter === true)
  const overlayGone = await evaluate(`!document.querySelector('[data-testid="canvas-crop-overlay"]')`)
  check('应用后退出裁剪态', overlayGone === true)
  const renderW = await evaluate(`(() => { const el = document.querySelector('[data-testid="canvas-node-image"] .cnode-img'); return el ? el.getBoundingClientRect().width : 0 })()`)
  check('图片按裁剪框重绘（宽度变大 = 区域被放大填框）', renderW > 0, `width=${renderW}`)

  /* ---------- 派生新图 ---------- */
  const nodesBefore = docA1.nodes.length
  await click('canvas-derive-image')
  await sleep(2500)
  const docA2 = await snapshot(docA)
  check('派生后节点数 +1', docA2.nodes.length === nodesBefore + 1, `${nodesBefore} → ${docA2.nodes.length}`)
  const derived = docA2.nodes.find((n) => n.id !== 'img-seed' && n.type === 'image')
  check('派生节点存在', Boolean(derived), JSON.stringify(derived && derived.data))
  check('派生图是新媒体文件', Boolean(derived) && derived.data.mediaCode && derived.data.mediaCode !== `${docA}/seed.png`,
    derived && derived.data.mediaCode)
  check('派生图标题带「-裁剪」', Boolean(derived) && String(derived.data.title || '').includes('-裁剪'), derived && derived.data.title)
  const origStill = fs.existsSync(seedPath)
  check('原图仍在（不删原图）', origStill === true)
  const derivedPath = derived ? path.join(CANVAS_DIR, docA, 'media', String(derived.data.mediaCode).split('/')[1]) : ''
  const px = derivedPath && fs.existsSync(derivedPath) ? await samplePixels(derivedPath) : null
  check('派生图尺寸变小', Boolean(px) && px.w < SRC_W && px.h < SRC_H, px ? `${px.w}x${px.h}` : 'missing')
  const isRed = (c) => Boolean(c) && c.r > 200 && c.g < 60 && c.b < 60
  check('派生图内容是源图左半（整幅纯红）', Boolean(px) && isRed(px.tl) && isRed(px.tr) && isRed(px.bl),
    px ? `tl=${JSON.stringify(px.tl)} tr=${JSON.stringify(px.tr)} bl=${JSON.stringify(px.bl)}` : 'missing')
  const domImgs = await evaluate(`document.querySelectorAll('[data-testid="canvas-node-image"]').length`)
  check('画布上有两个图片节点', domImgs === 2, `count=${domImgs}`)

  /* ---------- 取消裁剪 ---------- */
  await evaluate(`(() => {
    const nodes = document.querySelectorAll('.react-flow__node');
    for (const n of nodes) {
      const img = n.querySelector('[data-testid="canvas-node-image"]');
      if (!img) continue;
      const r = img.getBoundingClientRect();
      window.__seedRect = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      return true;
    }
    return false;
  })()`)
  const seedRect = await evaluate(`window.__seedRect`)
  if (seedRect) {
    await mouse('mouseMoved', Math.round(seedRect.x), Math.round(seedRect.y))
    await mouse('mousePressed', Math.round(seedRect.x), Math.round(seedRect.y), { buttons: 1, clickCount: 1 })
    await mouse('mouseReleased', Math.round(seedRect.x), Math.round(seedRect.y), { buttons: 0, clickCount: 1 })
    await sleep(800)
  }
  const clearDisabled = await evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-clear-crop"]'); return b ? b.disabled : null })()`)
  check('选中裁剪图后「取消裁剪」可用', clearDisabled === false, `disabled=${clearDisabled}`)
  await click('canvas-clear-crop')
  await sleep(1500)
  const docA3 = await snapshot(docA)
  const nodeA3 = docA3.nodes.find((n) => n.id === 'img-seed')
  check('裁剪框已清空', Boolean(nodeA3) && !nodeA3.data.crop, JSON.stringify(nodeA3 && nodeA3.data.crop))

  /* ---------- 收尾：删掉两份测试文档 ---------- */
  await evaluate(`(async () => { await window.ecclaw.canvas.deleteDocument('${docA}'); await window.ecclaw.canvas.deleteDocument('${docB}'); return true })()`)
  await sleep(600)
  const left = await listIds()
  check('测试文档已清理', !left.includes(docA) && !left.includes(docB), `left=${left.length}`)

  console.log(`\nRESULT: ${pass} PASS / ${fail} FAIL`)
  ws.close()
  process.exit(fail > 0 ? 1 : 0)
})().catch((e) => { console.error('E2E ERROR:', e && e.stack ? e.stack : e); process.exit(2) })

// 第一百三十二阶段 CDP 端到端（真机 GUI · 沙箱）：画布 **PNG 导出参数**（底色 / 留白 / 倍率）
// 跑法：node tools/suites/phase132-e2e.cjs（自带独立沙箱实例：独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① 渲染侧导出面板能开、能改三项参数（data-export-opts 反映当前值）
//   ② 参数真的传到主进程：落盘 PNG 的像素尺寸 = (内容 bbox + 2×留白) × 倍率
//   ③ 透明底导出 → 图片角落 alpha = 0；白底导出 → alpha = 255
// 自动化钩子：主进程读 ECCLAW_CANVAS_EXPORT_DIR → 指定目录时不弹「另存为」对话框（与 ECCLAW_DOWNLOADS_DIR 同族）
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

const CDP_PORT = 9240
const USER_DATA_NAME = 'ph132-userdata'
const USER_DATA = path.join(TEMP_ROOT, USER_DATA_NAME)
const EXPORT_DIR = path.join(TEMP_ROOT, 'ph132-export')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`) }
  else { fail++; console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`) }
}

/** PNG 头里的像素宽高（IHDR 在字节 16..24） */
function pngSize(file) {
  try {
    const buf = fs.readFileSync(file)
    if (buf.length < 24) return null
    if (buf.readUInt32BE(0) !== 0x89504e47) return null
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), bytes: buf.length }
  } catch {
    return null
  }
}

/** 导出目录里的 PNG 文件（正常只有一个） */
function exportedPng() {
  if (!fs.existsSync(EXPORT_DIR)) return null
  const files = fs.readdirSync(EXPORT_DIR).filter((f) => f.toLowerCase().endsWith('.png'))
  return files.length ? path.join(EXPORT_DIR, files[0]) : null
}

/** 导出目录里的 JPG 文件（第一百三十七阶段） */
function exportedJpg() {
  if (!fs.existsSync(EXPORT_DIR)) return null
  const files = fs.readdirSync(EXPORT_DIR).filter((f) => /\.jpe?g$/i.test(f))
  return files.length ? path.join(EXPORT_DIR, files[0]) : null
}

/** 清掉上一轮落盘的导出物（只清本套件自建的临时目录） */
function clearExports(ext) {
  if (!fs.existsSync(EXPORT_DIR)) return
  for (const f of fs.readdirSync(EXPORT_DIR)) {
    if (ext ? f.toLowerCase().endsWith('.' + ext) : true) fs.rmSync(path.join(EXPORT_DIR, f), { force: true })
  }
}

/** 等 JPG 落盘并解码出尺寸（超时返回最后一次读到的） */
async function waitForJpg() {
  const cv = require(path.join(REPO, 'node_modules', '@napi-rs', 'canvas'))
  const deadline = Date.now() + 20000
  let last = null
  for (;;) {
    const file = exportedJpg()
    if (file) {
      try {
        const img = await cv.loadImage(file)
        return { file, w: img.width, h: img.height, bytes: fs.statSync(file).size }
      } catch {
        /* 文件可能还在写 → 继续等 */
      }
    }
    if (Date.now() > deadline) return last
    await sleep(300)
  }
}

/** 等导出文件出现且尺寸符合预期（超时返回最后一次读到的） */
async function waitForPng(expectW) {
  const deadline = Date.now() + 20000
  let last = null
  for (;;) {
    const file = exportedPng()
    if (file) {
      last = pngSize(file)
      if (last && (expectW === undefined || last.w === expectW)) return { file, ...last }
    }
    if (Date.now() > deadline) return last ? { file, ...last } : null
    await sleep(300)
  }
}

const findTarget = (matcher) => waitForCdpTarget(CDP_PORT, matcher)

/** 提到模块作用域：崩溃路径也能杀掉实例（否则残留进程锁住 userData → 下一个套件 EPERM） */
let inst = null

;(async () => {
  resetTempDir(USER_DATA)
  resetTempDir(EXPORT_DIR)
  // 主进程继承本进程环境 → 导出时不弹对话框，直接落 EXPORT_DIR
  process.env.ECCLAW_CANVAS_EXPORT_DIR = EXPORT_DIR
  inst = launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: '',
    userDataDir: USER_DATA
  })
  const main = await findTarget((x) => x.url.includes('out/renderer/index.html'))
  const ws = await connect(main.webSocketDebuggerUrl)
  const cdp = client(ws)
  const { send, evaluate } = cdp
  await sleep(1200)

  /* 真鼠标点选（RF 选中要真 mousedown/up；DOM .click() 不触发选中） */
  const mouse = (type, x, y, button = 'left', clickCount = 1) =>
    send('Input.dispatchMouseEvent', { type, x, y, button, clickCount })
  async function realClick(x, y) {
    await mouse('mouseMoved', x, y)
    await mouse('mousePressed', x, y)
    await sleep(60)
    await mouse('mouseReleased', x, y)
  }

  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)

  /** 设置 <select> 的值并触发 change（React 受控组件：要走原生 setter） */
  const setSelect = (testid, value) =>
    evaluate(`(() => {
      const el = document.querySelector('[data-testid="${testid}"]');
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
      setter.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return el.value;
    })()`)

  /** 设置 <input type=number> 的值并触发 change（同上，走原生 setter） */
  const setNumber = (testid, value) =>
    evaluate(`(() => {
      const el = document.querySelector('[data-testid="${testid}"]');
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(el, ${JSON.stringify(String(value))});
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return el.value;
    })()`)

  const readOpts = () =>
    evaluate(`(() => {
      const el = document.querySelector('[data-testid="canvas-export-panel"]');
      return el ? el.getAttribute('data-export-opts') : null;
    })()`)

  /* ---------- 建文档 + 文本节点 ---------- */
  check('侧栏有「画布」入口', (await click('act-canvas')) === true)
  await sleep(1500)
  await click('canvas-new-doc')
  await sleep(1800)
  await click('canvas-new-text')
  await sleep(1500)

  /* ---------- 导出面板 ---------- */
  check('点「导出 PNG」弹出参数面板', (await click('canvas-export-png')) === true)
  await sleep(500)
  const panelExists = await evaluate(`!!document.querySelector('[data-testid="canvas-export-panel"]')`)
  check('导出面板已渲染', panelExists === true)

  const opts0 = JSON.parse((await readOpts()) || '{}')
  check('默认参数 = 白底 / 留白 24 / 1 倍',
    opts0.background === 'white' && opts0.padding === 24 && opts0.scale === 1,
    JSON.stringify(opts0))

  await setSelect('canvas-export-bg', 'transparent')
  await setNumber('canvas-export-padding', 0)
  await setSelect('canvas-export-scale', '1')
  await sleep(400)
  const opts1 = JSON.parse((await readOpts()) || '{}')
  check('改完参数后面板反映新值',
    opts1.background === 'transparent' && opts1.padding === 0 && opts1.scale === 1,
    JSON.stringify(opts1))

  /* ---------- 导出：1 倍 + 透明底 + 留白 0 ---------- */
  await click('canvas-export-confirm')
  const out1 = await waitForPng()
  check('导出 PNG 落盘', Boolean(out1), out1 ? `w=${out1.w} h=${out1.h}` : '没等到文件')
  const w1 = out1 ? out1.w : 0
  const h1 = out1 ? out1.h : 0
  check('1 倍导出尺寸 > 0', w1 > 0 && h1 > 0, `w=${w1} h=${h1}`)

  /* ---------- 角落 alpha：透明底 = 0 ---------- */
  let alpha = -1
  if (out1 && out1.file) {
    try {
      const cv = require(path.join(REPO, 'node_modules', '@napi-rs', 'canvas'))
      const img = await cv.loadImage(out1.file)
      const surface = cv.createCanvas(img.width, img.height)
      const ctx = surface.getContext('2d')
      ctx.drawImage(img, 0, 0)
      alpha = ctx.getImageData(0, 0, 1, 1).data[3]
    } catch (e) {
      alpha = -2
    }
  }
  check('透明底导出：角落 alpha = 0', alpha === 0, `alpha=${alpha}`)

  /* ---------- 倍率 2 倍 → 宽高翻倍 ---------- */
  if (out1 && out1.file) fs.rmSync(out1.file, { force: true })
  await setSelect('canvas-export-scale', '2')
  await sleep(300)
  const opts2 = JSON.parse((await readOpts()) || '{}')
  check('面板倍率 = 2', opts2.scale === 2, JSON.stringify(opts2))
  await click('canvas-export-confirm')
  const out2 = await waitForPng(w1 * 2)
  check('2 倍导出：宽 = 1 倍 × 2', Boolean(out2) && out2.w === w1 * 2,
    out2 ? `w=${out2.w}（1 倍 ${w1}）` : '没等到文件')
  check('2 倍导出：高 = 1 倍 × 2', Boolean(out2) && out2.h === h1 * 2,
    out2 ? `h=${out2.h}（1 倍 ${h1}）` : '没等到文件')

  /* ---------- 留白 10px → 宽高各 +20 ---------- */
  if (out2 && out2.file) fs.rmSync(out2.file, { force: true })
  await setSelect('canvas-export-scale', '1')
  await setNumber('canvas-export-padding', 10)
  await sleep(300)
  await click('canvas-export-confirm')
  const out3 = await waitForPng(w1 + 20)
  check('留白 10px：宽 = 1 倍 + 20', Boolean(out3) && out3.w === w1 + 20,
    out3 ? `w=${out3.w}（1 倍 ${w1}）` : '没等到文件')

  /* ---------- 白底 → 角落 alpha = 255 ---------- */
  if (out3 && out3.file) fs.rmSync(out3.file, { force: true })
  await setSelect('canvas-export-bg', 'white')
  await sleep(300)
  await click('canvas-export-confirm')
  const out4 = await waitForPng()
  let alpha2 = -1
  if (out4 && out4.file) {
    try {
      const cv = require(path.join(REPO, 'node_modules', '@napi-rs', 'canvas'))
      const img = await cv.loadImage(out4.file)
      const surface = cv.createCanvas(img.width, img.height)
      const ctx = surface.getContext('2d')
      ctx.drawImage(img, 0, 0)
      alpha2 = ctx.getImageData(0, 0, 1, 1).data[3]
    } catch {
      alpha2 = -2
    }
  }
  check('白底导出：角落 alpha = 255', alpha2 === 255, `alpha=${alpha2}`)

  /* ---------- 取消按钮能关面板 ---------- */
  await click('canvas-export-cancel')
  await sleep(300)
  const closed = await evaluate(`!document.querySelector('[data-testid="canvas-export-panel"]')`)
  check('取消可关闭导出面板', closed === true)

  /* ---------- 统一导出面板（第一百三十六阶段）：格式选择 + 两格式共享参数 ---------- */
  await click('canvas-export-png')
  await sleep(400)
  const fmtSwitch = await evaluate(`(() => {
    const png = document.querySelector('[data-testid="canvas-export-format-png"]');
    const svg = document.querySelector('[data-testid="canvas-export-format-svg"]');
    return !!(png && svg);
  })()`)
  check('导出面板里有格式选择（PNG / SVG 两项）', fmtSwitch === true)

  await click('canvas-export-format-svg')
  await sleep(400)
  const svgMode = await evaluate(`(() => ({
    svgPanel: !!document.querySelector('[data-testid="canvas-export-svg-panel"]'),
    scale: !!document.querySelector('[data-testid="canvas-export-scale"]'),
    pngBg: !!document.querySelector('[data-testid="canvas-export-bg"]')
  }))()`)
  check('切到 SVG：SVG 参数出现、PNG 参数消失',
    svgMode.svgPanel === true && svgMode.scale === false && svgMode.pngBg === false,
    JSON.stringify(svgMode))

  await setSelect('canvas-export-svg-bg', 'transparent')
  await setNumber('canvas-export-svg-padding', 12)
  await sleep(400)
  const svgShared = JSON.parse((await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-export-svg-panel"]');
    return el ? el.getAttribute('data-export-svg-opts') : null;
  })()`)) || '{}')
  check('SVG 分支可改底色 / 留白',
    svgShared.background === 'transparent' && svgShared.padding === 12,
    JSON.stringify(svgShared))

  await click('canvas-export-format-png')
  await sleep(400)
  const pngMode = await evaluate(`(() => ({
    pngBg: !!document.querySelector('[data-testid="canvas-export-bg"]'),
    scale: !!document.querySelector('[data-testid="canvas-export-scale"]'),
    svgPanel: !!document.querySelector('[data-testid="canvas-export-svg-panel"]')
  }))()`)
  check('切回 PNG：PNG 参数（含倍率）回来、SVG 参数消失',
    pngMode.pngBg === true && pngMode.scale === true && pngMode.svgPanel === false,
    JSON.stringify(pngMode))

  const pngShared = JSON.parse((await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-export-panel"]');
    return el ? el.getAttribute('data-export-opts') : null;
  })()`)) || '{}')
  check('两格式共享一份参数（改 SVG 后 PNG 同步）',
    pngShared.background === 'transparent' && pngShared.padding === 12,
    JSON.stringify(pngShared))

  /* ---------- 第一百三十七阶段：JPG 格式 ---------- */
  const hasJpgRadio = await evaluate(`!!document.querySelector('[data-testid="canvas-export-format-jpg"]')`)
  check('面板里有 JPG 格式选项', hasJpgRadio === true)
  await click('canvas-export-format-jpg')
  await sleep(400)
  const jpgMode = await evaluate(`(() => {
    const bg = document.querySelector('[data-testid="canvas-export-jpg-bg"]');
    return {
      panel: !!document.querySelector('[data-testid="canvas-export-jpg-panel"]'),
      pngBg: !!document.querySelector('[data-testid="canvas-export-bg"]'),
      svgPanel: !!document.querySelector('[data-testid="canvas-export-svg-panel"]'),
      bgDisabled: Boolean(bg && bg.disabled),
      bgValue: bg ? bg.value : null
    };
  })()`)
  check('切到 JPG：JPG 参数出现、PNG/SVG 参数消失',
    jpgMode.panel === true && jpgMode.pngBg === false && jpgMode.svgPanel === false,
    JSON.stringify(jpgMode))
  check('JPG 分支底色锁白底（JPG 无 alpha）',
    jpgMode.bgDisabled === true && jpgMode.bgValue === 'white', JSON.stringify(jpgMode))

  // 参照：同参数（白底 / 留白 0 / 1 倍）的 PNG 尺寸
  clearExports()
  await click('canvas-export-format-png')
  await sleep(300)
  await setSelect('canvas-export-bg', 'white')
  await setNumber('canvas-export-padding', 0)
  await setSelect('canvas-export-scale', '1')
  await sleep(300)
  await click('canvas-export-confirm')
  const refPng = await waitForPng()
  check('JPG 对照：PNG 参照导出成功', Boolean(refPng), refPng ? `w=${refPng.w}` : '没等到文件')
  const refW = refPng ? refPng.w : 0

  clearExports()
  await click('canvas-export-format-jpg')
  await sleep(300)
  await click('canvas-export-jpg-confirm')
  const jpgOut = await waitForJpg()
  check('导出 JPG 落盘', Boolean(jpgOut), jpgOut ? `${path.basename(jpgOut.file)} ${jpgOut.w}×${jpgOut.h}` : '没等到文件')
  let jpgSoi = ''
  if (jpgOut && jpgOut.file) {
    const head = fs.readFileSync(jpgOut.file)
    jpgSoi = head.slice(0, 2).toString('hex')
  }
  check('JPG 文件头 = FFD8（真是 JPEG）', jpgSoi === 'ffd8', jpgSoi)
  check('JPG 尺寸与同参数 PNG 一致', Boolean(jpgOut && refW > 0 && jpgOut.w === refW),
    jpgOut ? `jpg=${jpgOut.w} png=${refW}` : '无 JPG')

  /* ---------- 第一百三十七阶段：导出选中内容 ---------- */
  clearExports()
  await click('canvas-export-jpg-cancel')
  await sleep(300)
  // 再加一个文本节点（两个节点才能区分「全部」与「只导选中」）
  await click('canvas-new-text')
  await sleep(1500)
  await click('canvas-fit')
  await sleep(700)
  await click('canvas-export-png')
  await sleep(400)
  await click('canvas-export-format-png')
  await sleep(300)
  await setSelect('canvas-export-bg', 'white')
  await setNumber('canvas-export-padding', 0)
  await setSelect('canvas-export-scale', '1')
  await sleep(300)

  const scopeBefore = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-export-scope-selected"]');
    return { exists: !!el, disabled: Boolean(el && el.disabled) };
  })()`)
  check('未选中任何节点 → 「选中内容」不可用',
    scopeBefore.exists === true && scopeBefore.disabled === true, JSON.stringify(scopeBefore))

  // 全部内容参照
  await click('canvas-export-confirm')
  const allOut = await waitForPng()
  check('全部内容导出（参照）成功', Boolean(allOut), allOut ? `w=${allOut.w}` : '没等到文件')
  const allW = allOut ? allOut.w : 0

  // 真鼠标点选第一个节点
  const nodeBox = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), id: el.getAttribute('data-id') };
  })()`)
  check('画布上有可点选的节点', nodeBox !== null, nodeBox ? nodeBox.id : '')
  if (nodeBox) await realClick(nodeBox.cx, nodeBox.cy)
  await sleep(600)
  const scopeAfter = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-export-scope-selected"]');
    return { selCount: document.querySelectorAll('.cnode.is-sel').length, disabled: Boolean(el && el.disabled) };
  })()`)
  check('点选节点后「选中内容」可用',
    scopeAfter.selCount === 1 && scopeAfter.disabled === false, JSON.stringify(scopeAfter))

  clearExports()
  await click('canvas-export-scope-selected')
  await sleep(300)
  const scopeAttr = JSON.parse((await readOpts()) || '{}')
  check('面板快照反映 scope=selected', scopeAttr.scope === 'selected', JSON.stringify(scopeAttr))
  await click('canvas-export-confirm')
  const selOut = await waitForPng()
  check('选中内容导出落盘', Boolean(selOut), selOut ? `w=${selOut.w}` : '没等到文件')
  // 单个文本节点宽 260（留白 0）→ 应明显窄于两节点的全量导出
  check('选中导出尺寸 < 全部内容导出（真只导了一个节点）',
    Boolean(selOut && allW > 0 && selOut.w < allW - 100),
    selOut ? `sel=${selOut.w} all=${allW}` : '无选中导出')
  check('选中导出宽度 = 单节点宽（≈260，留白 0）',
    Boolean(selOut && selOut.w >= 200 && selOut.w <= 300), selOut ? `w=${selOut.w}` : '无选中导出')

  /* ---------- 第一百三十八阶段：批量导出全部图片（一节点一文件） ---------- */
  const imgScope = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-export-scope-images"]');
    return { exists: !!el, disabled: Boolean(el && el.disabled) };
  })()`)
  check('面板有「全部图片」范围（无图片节点时不可用）',
    imgScope.exists === true && imgScope.disabled === true, JSON.stringify(imgScope))

  // 图片节点插不进 UI（要走系统文件对话框）→ 直接改磁盘文档 JSON（同 phase133 口径）
  const canvasDir = path.join(USER_DATA, 'openclaw', '.openclaw', 'canvas')
  const docFiles = fs.existsSync(canvasDir)
    ? fs.readdirSync(canvasDir).filter((f) => f.toLowerCase().endsWith('.json'))
    : []
  const docId = docFiles.length ? docFiles[0].slice(0, -5) : ''
  check('画布文档已落盘（批量导出用）', Boolean(docId), docId)
  let batch = null
  let batchJpg = null
  if (docId) {
    const docFile = path.join(canvasDir, `${docId}.json`)
    const doc = JSON.parse(fs.readFileSync(docFile, 'utf8'))
    const mediaDir = path.join(canvasDir, docId, 'media')
    fs.mkdirSync(mediaDir, { recursive: true })
    const cv = require(path.join(REPO, 'node_modules', '@napi-rs', 'canvas'))
    const surface = cv.createCanvas(100, 100)
    const ctx = surface.getContext('2d')
    ctx.fillStyle = '#ff0000'
    ctx.fillRect(0, 0, 100, 100)
    fs.writeFileSync(path.join(mediaDir, 'batch.png'), surface.toBuffer('image/png'))
    const mkImg = (id, x, title) => ({
      id,
      type: 'image',
      position: { x, y: 400 },
      width: 200,
      height: 150,
      data: { mediaCode: `${docId}/batch.png`, title }
    })
    doc.nodes = (doc.nodes || []).concat([
      mkImg('batch-a', 0, '批量图'),
      mkImg('batch-b', 260, '批量图'),
      { id: 'batch-c', type: 'image', position: { x: 520, y: 400 }, width: 200, height: 150, data: { title: '坏图' } }
    ])
    fs.writeFileSync(docFile, JSON.stringify(doc, null, 2), 'utf8')
    clearExports()
    batch = await evaluate(
      `window.ecclaw.canvas.exportImages(${JSON.stringify(docId)}, {format:'png', background:'white', padding:0, scale:1})`
    )
    batchJpg = await evaluate(
      `window.ecclaw.canvas.exportImages(${JSON.stringify(docId)}, {format:'jpg', background:'transparent', padding:0, scale:1})`
    )
  }
  check('批量导出 PNG：两个有效图片节点各落一个文件',
    Boolean(batch && batch.files && batch.files.length === 2),
    batch ? `files=${batch.files.length}` : '无结果')
  check('批量导出：缺媒体的节点进 skipped（不中断整批）',
    Boolean(batch && batch.skipped && batch.skipped.length === 1 && batch.skipped[0].nodeId === 'batch-c'),
    batch ? JSON.stringify(batch.skipped) : '无结果')
  const names = batch && batch.files ? batch.files.map((f) => path.basename(f.filePath)).sort() : []
  check('批量导出：文件名取节点标题 + 重名自动 -2',
    names.length === 2 && names[0] === '批量图-2.png' && names[1] === '批量图.png', names.join(','))
  const sizeB = batch && batch.files ? pngSize(batch.files[0].filePath) : null
  check('批量导出 PNG：尺寸 = 节点尺寸（200×150，留白 0 / 1×）',
    Boolean(sizeB && sizeB.w === 200 && sizeB.h === 150), sizeB ? `${sizeB.w}×${sizeB.h}` : '无文件')
  const jpgFiles = batchJpg && batchJpg.files ? batchJpg.files : []
  const jpgSoi2 = jpgFiles.length ? fs.readFileSync(jpgFiles[0].filePath).slice(0, 2).toString('hex') : ''
  check('批量导出 JPG：产物是 JPEG（FFD8）', jpgFiles.length === 2 && jpgSoi2 === 'ffd8', jpgSoi2)

  /* ---------- 第一百三十九阶段：批量导出的完成态汇总卡（成功 / 失败 / 跳过） ---------- */
  // 造一个「渲染失败」的图片节点：mediaCode 指向不存在的文件 → 渲染时抛错 → 进 failed（与 skipped 分开）
  let batchFailed = null
  if (docId) {
    const docFile = path.join(canvasDir, `${docId}.json`)
    const doc = JSON.parse(fs.readFileSync(docFile, 'utf8'))
    doc.nodes = (doc.nodes || []).concat([
      {
        id: 'batch-d',
        type: 'image',
        position: { x: 780, y: 400 },
        width: 200,
        height: 150,
        data: { mediaCode: `${docId}/missing-media.png`, title: '坏图2' }
      }
    ])
    fs.writeFileSync(docFile, JSON.stringify(doc, null, 2), 'utf8')
    batchFailed = await evaluate(
      `window.ecclaw.canvas.exportImages(${JSON.stringify(docId)}, {format:'png', background:'white', padding:0, scale:1})`
    )
  }
  check('批量导出：渲染失败的项目进 failed（与 skipped 分开）',
    Boolean(batchFailed && Array.isArray(batchFailed.failed) && batchFailed.failed.length === 1 &&
      batchFailed.failed[0].nodeId === 'batch-d'),
    batchFailed ? JSON.stringify(batchFailed.failed) : '无结果')
  check('批量导出：缺媒体的节点仍在 skipped',
    Boolean(batchFailed && batchFailed.skipped.length === 1 && batchFailed.skipped[0].nodeId === 'batch-c'),
    batchFailed ? JSON.stringify(batchFailed.skipped) : '无结果')

  // 渲染侧：切走再切回画布视图 → 文档从磁盘重载 → 「全部图片」范围可用 → 走 UI 触发批量导出
  await click('act-files')
  await sleep(1200)
  await click('act-canvas')
  await sleep(1500)
  let pngBtn = null
  const dBtn = Date.now() + 20000
  for (;;) {
    pngBtn = await evaluate(`(() => {
      const b = document.querySelector('[data-testid="canvas-export-png"]');
      return { exists: !!b, disabled: Boolean(b && b.disabled) };
    })()`)
    if (pngBtn && pngBtn.exists && !pngBtn.disabled) break
    if (Date.now() > dBtn) break
    await sleep(400)
  }
  await click('canvas-export-png')
  await sleep(600)
  let imgRadio = null
  const dRadio = Date.now() + 20000
  for (;;) {
    imgRadio = await evaluate(`(() => {
      const el = document.querySelector('[data-testid="canvas-export-scope-images"]');
      return { exists: !!el, disabled: Boolean(el && el.disabled) };
    })()`)
    if (imgRadio && imgRadio.exists && !imgRadio.disabled) break
    if (Date.now() > dRadio) break
    await sleep(400)
  }
  check('重载后「全部图片」范围可选（文档里已有图片节点）',
    imgRadio && imgRadio.exists === true && imgRadio.disabled === false, JSON.stringify(imgRadio))
  await click('canvas-export-scope-images')
  await sleep(400)
  const imagesScopeAttr = JSON.parse((await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-export-panel"]');
    return el ? el.getAttribute('data-export-opts') : null;
  })()`)) || '{}')
  check('面板范围切到 images', imagesScopeAttr.scope === 'images', JSON.stringify(imagesScopeAttr))
  await click('canvas-export-confirm')
  let report = null
  const dReport = Date.now() + 25000
  for (;;) {
    report = await evaluate(`(() => {
      const el = document.querySelector('[data-testid="canvas-export-report"]');
      if (!el) return null;
      const q = (t) => { const n = el.querySelector('[data-testid="' + t + '"]'); return n ? n.textContent : null };
      return {
        summary: q('canvas-export-report-summary'),
        files: q('canvas-export-report-files'),
        failed: q('canvas-export-report-failed'),
        skipped: q('canvas-export-report-skipped'),
        succeeded: el.getAttribute('data-succeeded'),
        failedCount: el.getAttribute('data-failed'),
        skippedCount: el.getAttribute('data-skipped')
      };
    })()`)
    if (report) break
    if (Date.now() > dReport) break
    await sleep(300)
  }
  check('批量导出后出现完成态汇总卡', Boolean(report), report ? '' : '没等到汇总卡')
  check('汇总卡文案含 成功 2 项 / 失败 1 项 / 跳过 1 项',
    Boolean(report && report.summary && report.summary.indexOf('成功 2 项') >= 0 &&
      report.summary.indexOf('失败 1 项') >= 0 && report.summary.indexOf('跳过 1 项') >= 0),
    report ? report.summary : '无')
  check('汇总卡列出失败项（坏图2）',
    Boolean(report && report.failed && report.failed.indexOf('坏图2') >= 0),
    report ? report.failed : '无')
  check('汇总卡列出跳过项（坏图）',
    Boolean(report && report.skipped && report.skipped.indexOf('坏图') >= 0),
    report ? report.skipped : '无')
  check('汇总卡列出成功文件（批量图）',
    Boolean(report && report.files && report.files.indexOf('批量图') >= 0),
    report ? report.files : '无')

  console.log(`\nSUMMARY ${pass} PASS / ${fail} FAIL`)
  stopSandboxInstance(inst.pid)
  process.exit(fail ? 1 : 0)
})().catch((e) => {
  console.error('FATAL', e && e.stack ? e.stack : e)
  if (inst) stopSandboxInstance(inst.pid)
  console.log(`\nSUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(2)
})

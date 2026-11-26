// 第一百三十三阶段 CDP 端到端（真机 GUI · 沙箱）：画布 **SVG 导出**（矢量）
// 跑法：node tools/suites/phase133-e2e.cjs（自带独立沙箱实例：独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① SVG 导出面板能开、能改底色 / 留白（data-export-svg-opts 反映当前值）
//   ② 参数真的传到主进程：落盘 SVG 的 viewBox 尺寸 = 内容 bbox + 2×留白
//   ③ 透明底 → 只导「作品本身」（不含节点底板 / 分组脚手架）；白底 → 含
//   ④ 文本内容真的落在 <text> 里；取消可关面板
// 自动化钩子：主进程读 ECCLAW_CANVAS_EXPORT_DIR → 指定目录时不弹「另存为」对话框（与 PNG 导出同族）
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

const CDP_PORT = 9241
const USER_DATA_NAME = 'ph133-userdata'
const USER_DATA = path.join(TEMP_ROOT, USER_DATA_NAME)
const EXPORT_DIR = path.join(TEMP_ROOT, 'ph133-export')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`) }
  else { fail++; console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`) }
}

/** 导出目录里的 SVG 文件（正常只有一个） */
function exportedSvg() {
  if (!fs.existsSync(EXPORT_DIR)) return null
  const files = fs.readdirSync(EXPORT_DIR).filter((f) => f.toLowerCase().endsWith('.svg'))
  return files.length ? path.join(EXPORT_DIR, files[0]) : null
}

/** 清掉上一轮落盘的 SVG（只清本套件自建的临时目录） */
function clearSvg() {
  if (!fs.existsSync(EXPORT_DIR)) return
  for (const f of fs.readdirSync(EXPORT_DIR)) {
    if (f.toLowerCase().endsWith('.svg')) fs.rmSync(path.join(EXPORT_DIR, f), { force: true })
  }
}

/** 等 SVG 文件出现（超时返回最后一次读到的） */
async function waitForSvg() {
  const deadline = Date.now() + 20000
  let last = null
  for (;;) {
    const file = exportedSvg()
    if (file) {
      const text = fs.readFileSync(file, 'utf8')
      last = { file, text }
      return last
    }
    if (Date.now() > deadline) return last
    await sleep(300)
  }
}

/** 从 SVG 头里取 viewBox 尺寸（width/height 属性优先，其次 viewBox） */
function svgSize(text) {
  const head = String(text ?? '').slice(0, 800)
  const m = /<svg[^>]*\swidth="(\d+(?:\.\d+)?)"[^>]*\sheight="(\d+(?:\.\d+)?)"/.exec(head)
  if (m) return { w: Math.round(Number(m[1])), h: Math.round(Number(m[2])) }
  const vb = /viewBox="0\s+0\s+([\d.]+)\s+([\d.]+)"/.exec(head)
  if (vb) return { w: Math.round(Number(vb[1])), h: Math.round(Number(vb[2])) }
  return null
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

  const readSvgOpts = () =>
    evaluate(`(() => {
      const el = document.querySelector('[data-testid="canvas-export-svg-panel"]');
      return el ? el.getAttribute('data-export-svg-opts') : null;
    })()`)

  /* ---------- 建文档 + 文本节点 ---------- */
  check('侧栏有「画布」入口', (await click('act-canvas')) === true)
  await sleep(1500)
  await click('canvas-new-doc')
  await sleep(1800)
  await click('canvas-new-text')
  await sleep(1500)

  /* ---------- SVG 导出面板 ---------- */
  check('点「导出 SVG」弹出参数面板', (await click('canvas-export-svg')) === true)
  await sleep(500)
  const panelExists = await evaluate(`!!document.querySelector('[data-testid="canvas-export-svg-panel"]')`)
  check('SVG 导出面板已渲染', panelExists === true)

  const opts0 = JSON.parse((await readSvgOpts()) || '{}')
  check('默认参数 = 白底 / 留白 24',
    opts0.background === 'white' && opts0.padding === 24,
    JSON.stringify(opts0))

  /* ---------- 导出：默认（白底 / 留白 24）---------- */
  await click('canvas-export-svg-confirm')
  const out1 = await waitForSvg()
  check('导出 SVG 落盘', Boolean(out1), out1 ? `${out1.text.length} 字节` : '没等到文件')
  const size1 = out1 ? svgSize(out1.text) : null
  check('SVG 有可读尺寸', Boolean(size1) && size1.w > 0 && size1.h > 0,
    size1 ? `${size1.w}×${size1.h}` : '没解析出尺寸')
  check('SVG 含 <svg> 根标签', out1 ? /<svg[\s>]/.test(out1.text) : false)
  check('SVG 含 <text> 文本节点', out1 ? /<text[\s>]/.test(out1.text) : false)
  check('SVG 含 viewBox', out1 ? /viewBox="0 0 \d+ \d+"/.test(out1.text) : false)
  check('白底导出：含白底矩形', out1 ? /fill="#ffffff"/.test(out1.text) : false)

  /* ---------- 留白 10 → 宽高各少 28（24→10，每边 14）---------- */
  if (out1 && out1.file) fs.rmSync(out1.file, { force: true })
  await setNumber('canvas-export-svg-padding', 10)
  await sleep(400)
  const opts1 = JSON.parse((await readSvgOpts()) || '{}')
  check('改完留白后面板反映新值', opts1.padding === 10, JSON.stringify(opts1))
  await click('canvas-export-svg-confirm')
  const out2 = await waitForSvg()
  const size2 = out2 ? svgSize(out2.text) : null
  check('留白 10：宽 = 留白 24 的宽 - 28',
    Boolean(size1) && Boolean(size2) && size2.w === size1.w - 28,
    size1 && size2 ? `${size2.w}（基准 ${size1.w}）` : '没解析出尺寸')
  check('留白 10：高 = 留白 24 的高 - 28',
    Boolean(size1) && Boolean(size2) && size2.h === size1.h - 28,
    size1 && size2 ? `${size2.h}（基准 ${size1.h}）` : '没解析出尺寸')

  /* ---------- 透明底 → 只导作品本身（无节点底板 / 无分组脚手架）---------- */
  if (out2 && out2.file) fs.rmSync(out2.file, { force: true })
  await setSelect('canvas-export-svg-bg', 'transparent')
  await sleep(400)
  const opts2 = JSON.parse((await readSvgOpts()) || '{}')
  check('面板底色 = transparent', opts2.background === 'transparent', JSON.stringify(opts2))
  await click('canvas-export-svg-confirm')
  const out3 = await waitForSvg()
  check('透明底导出落盘', Boolean(out3), out3 ? `${out3.text.length} 字节` : '没等到文件')
  check('透明底：不含白色节点底板', out3 ? !/fill="#ffffff"/.test(out3.text) : false)
  check('透明底：不含灰色分组脚手架', out3 ? !/fill="#f3f3f3"/.test(out3.text) : false)
  check('透明底：作品本身还在（含 <text>）', out3 ? /<text[\s>]/.test(out3.text) : false)
  const size3 = out3 ? svgSize(out3.text) : null
  check('透明底与白底同尺寸（只改底色不改布局）',
    Boolean(size2) && Boolean(size3) && size3.w === size2.w && size3.h === size2.h,
    size2 && size3 ? `${size3.w}×${size3.h}` : '没解析出尺寸')

  /* ---------- 图片节点：内嵌 data URI + 裁剪 viewBox ----------
   * UI 插图要走系统文件对话框（自动化点不了）→ 改成直接改**磁盘上的文档 JSON**：
   * 主进程导出时按 documentId 重新读盘（readDocument），所以落盘后再点导出即可覆盖到新节点。
   */
  const canvasDir = path.join(USER_DATA, 'openclaw', '.openclaw', 'canvas')
  const docFiles = fs.existsSync(canvasDir)
    ? fs.readdirSync(canvasDir).filter((f) => f.toLowerCase().endsWith('.json'))
    : []
  check('画布文档已落盘（<appData>/canvas/<id>.json）', docFiles.length > 0, docFiles.join(','))
  const docId = docFiles.length ? docFiles[0].slice(0, -5) : ''
  let imgOk = false
  let imgDetail = ''
  if (docId) {
    const docFile = path.join(canvasDir, `${docId}.json`)
    const doc = JSON.parse(fs.readFileSync(docFile, 'utf8'))
    // 造一张 100×100 的真 PNG 放进该文档的媒体目录
    const mediaDir = path.join(canvasDir, docId, 'media')
    fs.mkdirSync(mediaDir, { recursive: true })
    const cv = require(path.join(REPO, 'node_modules', '@napi-rs', 'canvas'))
    const surface = cv.createCanvas(100, 100)
    const ctx = surface.getContext('2d')
    ctx.fillStyle = '#ff0000'
    ctx.fillRect(0, 0, 100, 100)
    fs.writeFileSync(path.join(mediaDir, 'probe.png'), surface.toBuffer('image/png'))
    doc.nodes = (doc.nodes || []).concat([
      {
        id: 'probe-img',
        type: 'image',
        position: { x: 400, y: 0 },
        width: 200,
        height: 150,
        data: {
          mediaCode: `${docId}/probe.png`,
          crop: { x: 0.25, y: 0.25, w: 0.5, h: 0.5 },
          title: '探针图'
        }
      }
    ])
    fs.writeFileSync(docFile, JSON.stringify(doc, null, 2), 'utf8')
    // 清掉旧导出 → 白底 / 留白 0 再导一次
    for (const f of fs.readdirSync(EXPORT_DIR)) fs.rmSync(path.join(EXPORT_DIR, f), { force: true })
    await setSelect('canvas-export-svg-bg', 'white')
    await setNumber('canvas-export-svg-padding', 0)
    await sleep(400)
    await click('canvas-export-svg-confirm')
    const out4 = await waitForSvg()
    if (out4) {
      const hasDataUri = /<image href="data:image\/png;base64,/.test(out4.text)
      const hasCrop = /viewBox="25 25 50 50"/.test(out4.text)
      imgOk = hasDataUri && hasCrop
      imgDetail = `dataURI=${hasDataUri} cropViewBox=${hasCrop}`
    } else {
      imgDetail = '没等到文件'
    }
  }
  check('图片节点：内嵌 data URI + 裁剪 viewBox 正确', imgOk, imgDetail)

  /* ---------- 取消按钮能关面板 ---------- */
  await click('canvas-export-svg-cancel')
  await sleep(300)
  const closed = await evaluate(`!document.querySelector('[data-testid="canvas-export-svg-panel"]')`)
  check('取消可关闭 SVG 导出面板', closed === true)

  /* ---------- 统一导出面板（第一百三十六阶段）：SVG 模式只出 SVG 参数 ---------- */
  await click('canvas-export-svg')
  await sleep(400)
  const svgOnly = await evaluate(`(() => ({
    fmtPng: !!document.querySelector('[data-testid="canvas-export-format-png"]'),
    fmtSvg: !!document.querySelector('[data-testid="canvas-export-format-svg"]'),
    svgPanel: !!document.querySelector('[data-testid="canvas-export-svg-panel"]'),
    scale: !!document.querySelector('[data-testid="canvas-export-scale"]'),
    pngBg: !!document.querySelector('[data-testid="canvas-export-bg"]')
  }))()`)
  check('SVG 模式：面板里有格式选择、只出 SVG 参数（无 PNG 倍率 / 底色）',
    svgOnly.fmtPng === true && svgOnly.fmtSvg === true && svgOnly.svgPanel === true &&
      svgOnly.scale === false && svgOnly.pngBg === false,
    JSON.stringify(svgOnly))

  await click('canvas-export-format-png')
  await sleep(400)
  const toPng = await evaluate(`(() => ({
    pngBg: !!document.querySelector('[data-testid="canvas-export-bg"]'),
    scale: !!document.querySelector('[data-testid="canvas-export-scale"]'),
    svgPanel: !!document.querySelector('[data-testid="canvas-export-svg-panel"]')
  }))()`)
  check('面板内切到 PNG：PNG 参数出现、SVG 参数消失',
    toPng.pngBg === true && toPng.scale === true && toPng.svgPanel === false,
    JSON.stringify(toPng))

  /* ---------- 第一百三十七阶段：SVG 只导选中内容 ---------- */
  await click('canvas-export-cancel')
  await sleep(300)
  await click('canvas-new-text')
  await sleep(1500)
  await click('canvas-fit')
  await sleep(700)
  await click('canvas-export-svg')
  await sleep(400)
  await setSelect('canvas-export-svg-bg', 'white')
  await setNumber('canvas-export-svg-padding', 0)
  await sleep(300)

  clearSvg()
  await click('canvas-export-svg-confirm')
  const allSvg = await waitForSvg()
  const allSize = allSvg ? svgSize(allSvg.text) : null
  check('两节点全量 SVG 导出（参照）成功', Boolean(allSize), allSize ? `w=${allSize.w}` : '没解析出尺寸')

  // 点选节点前先收起面板（面板是工具条浮层，可能盖住画布中心 → 点击打空）
  await click('canvas-export-svg-cancel')
  await sleep(400)
  const nodeBox = await evaluate(`(() => {
    const el = document.querySelector('.react-flow__node');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), id: el.getAttribute('data-id') };
  })()`)
  check('画布上有可点选的节点', nodeBox !== null, nodeBox ? nodeBox.id : '')
  if (nodeBox) await realClick(nodeBox.cx, nodeBox.cy)
  await sleep(600)
  const selCount = await evaluate(`document.querySelectorAll('.cnode.is-sel').length`)
  check('真鼠标点选节点成功（SVG 套件）', selCount === 1, `selCount=${selCount}`)

  await click('canvas-export-svg')
  await sleep(400)
  const scopeState = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="canvas-export-scope-selected"]');
    return { exists: !!el, disabled: Boolean(el && el.disabled) };
  })()`)
  check('有点选后「选中内容」可用（SVG 模式）',
    scopeState.exists === true && scopeState.disabled === false, JSON.stringify(scopeState))

  clearSvg()
  await click('canvas-export-scope-selected')
  await sleep(300)
  await click('canvas-export-svg-confirm')
  const selSvg = await waitForSvg()
  const selSize = selSvg ? svgSize(selSvg.text) : null
  check('选中内容 SVG 落盘', Boolean(selSize), selSize ? `w=${selSize.w}` : '没解析出尺寸')
  check('SVG 选中导出宽度 < 全量（真只导了一个节点）',
    Boolean(selSize && allSize && selSize.w < allSize.w - 100),
    selSize && allSize ? `sel=${selSize.w} all=${allSize.w}` : '尺寸缺失')

  /* ---------- 第一百三十八阶段：跨组连线语义（两端都在子集内才画） ----------
   * 达笔无「选中子集合成导出」口径（导出面板只出素材文件）→ 由 ecclaw 定口径并固化：
   *   选中分组 = 分组 + 后代；组内→组外的连线**丢弃**（不画悬空线）；
   *   两个分属不同组的节点同时选中 → 它们之间的连线保留。
   */
  if (docId) {
    const docFile = path.join(canvasDir, `${docId}.json`)
    const doc = JSON.parse(fs.readFileSync(docFile, 'utf8'))
    doc.nodes = (doc.nodes || []).concat([
      { id: 'g1', type: 'group', position: { x: 0, y: 800 }, width: 400, height: 300, data: { title: '组一' } },
      {
        id: 'g1c',
        type: 'text',
        parentId: 'g1',
        position: { x: 20, y: 20 },
        width: 260,
        height: 140,
        data: { title: '组内', text: '组内' }
      },
      {
        id: 'out1',
        type: 'text',
        position: { x: 900, y: 800 },
        width: 260,
        height: 140,
        data: { title: '组外', text: '组外' }
      }
    ])
    doc.edges = (doc.edges || []).concat([
      { id: 'e-cross', source: 'g1c', target: 'out1' },
      { id: 'e-inside', source: 'g1', target: 'g1c' }
    ])
    fs.writeFileSync(docFile, JSON.stringify(doc, null, 2), 'utf8')
    const linesOf = (res) => {
      if (!res || !res.filePath || !fs.existsSync(res.filePath)) return -1
      const text = fs.readFileSync(res.filePath, 'utf8')
      return (text.match(/<line /g) || []).length
    }
    const full = await evaluate(
      `window.ecclaw.canvas.exportSvg(${JSON.stringify(docId)}, {background:'transparent', padding:0})`
    )
    check('全量 SVG：两条连线都画', linesOf(full) === 2, `lines=${linesOf(full)}`)
    const onlyGroup = await evaluate(
      `window.ecclaw.canvas.exportSvg(${JSON.stringify(docId)}, {background:'transparent', padding:0, nodeIds:['g1']})`
    )
    check('选中分组：组内→组外的连线被丢弃（不画悬空线）', linesOf(onlyGroup) === 1, `lines=${linesOf(onlyGroup)}`)
    const twoGroups = await evaluate(
      `window.ecclaw.canvas.exportSvg(${JSON.stringify(docId)}, {background:'transparent', padding:0, nodeIds:['g1c','out1']})`
    )
    check('跨组选两个节点：它们之间的连线保留', linesOf(twoGroups) === 1, `lines=${linesOf(twoGroups)}`)
  } else {
    check('跨组连线：画布文档可用', false, '没有 docId')
  }

  console.log(`\nSUMMARY ${pass} PASS / ${fail} FAIL`)
  stopSandboxInstance(inst.pid)
  process.exit(fail ? 1 : 0)
})().catch((e) => {
  console.error('FATAL', e && e.stack ? e.stack : e)
  if (inst) stopSandboxInstance(inst.pid)
  console.log(`\nSUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(2)
})

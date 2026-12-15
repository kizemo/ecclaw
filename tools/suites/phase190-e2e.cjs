// 第一百九十阶段 · C47 环 3：画布宿主闭环（选区读取 / 素材编码句柄 / 画布定位 / 结果回写）
//
// 口径（对齐 stage-1-c47-inventory §6 验收判据表 + stage-2-c47-inventory §9）：
//   G1 选区：渲染层选中 → 上报 → 主进程内存态 → 桥 op → CLI selection 读出；
//             空选区**不是错误**（返回空数组）；跨文档读别的画布 → 空选区。
//   G2 素材：mediaCode → 素材事实（本地路径 / 像素宽高 / 字节数）；默认**不带** dataUrl；
//             --dataUrl 才给；跨文档的 mediaCode 被拒。
//   G3 定位：不带 --documentId 的 selection 读到「用户此刻打开的那张画布」（会话↔画布绑定）。
//   G4 回写：import-media 给本地路径即落成 image 节点（不经系统文件对话框）；
//             不给坐标时落位不与既有顶层节点重叠；给了坐标就按给的落。
//   红线：宿主 MCP 工具数仍 27、canvas_* MCP 工具仍 0、节点类型仍 text|image|group、
//         package.json 依赖清单零变化。
//   闸门：Agent 画布能力开关关着 → 三条新命令一律被拒。
//
// 本套件自带沙箱实例（独立虚拟桌面 + 独立 user-data-dir + 独立 CDP 端口 9247），
// 刻意**不吃** ECCLAW_CDP_PORT（跑批器的 REAL 族会注入那个变量）。
// 只读应用公开 DOM + 自己的隔离 profile 落盘，不写工作树、不写用户真实 profile。
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const { spawnSync } = require('node:child_process')
const {
  REPO_ROOT: REPO,
  TEMP_ROOT,
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  resetTempDir
} = require('../lib/launch-sandbox-instance.cjs')
const { connect, client } = require('../lib/cdp-client.cjs')

const CDP_PORT = Number(process.env.ECCLAW_PHASE190_CDP_PORT || 9247)
const USER_DATA = path.join(TEMP_ROOT, 'ph190-userdata')
const STATE = path.join(USER_DATA, 'openclaw', '.openclaw')
const CANVAS_DIR = path.join(STATE, 'canvas')
const BRIDGE = path.join(STATE, 'host-bridge.json')
const TOOL = path.join(STATE, 'tools', 'canvas-tool.mjs')
const SWITCH = path.join(STATE, 'canvas-agent.json')
const PNG_PATH = path.join(TEMP_ROOT, 'ph190-source.png')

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

/* ---------------- PNG 生成（零依赖：zlib + 手写 CRC32） ---------------- */

const CRC_TABLE = (() => {
  const t = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c
  }
  return t
})()
function crc32(buf) {
  let c = -1
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ -1) >>> 0
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([len, body, crc])
}
function makePng(w, h) {
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) {
    const off = y * (w * 3 + 1)
    raw[off] = 0
    for (let x = 0; x < w; x++) {
      const p = off + 1 + x * 3
      raw[p] = 0x20
      raw[p + 1] = 0x80
      raw[p + 2] = 0xc8
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8
  ihdr[9] = 2
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0))
  ])
}

/* ---------------- 落盘读文档 ---------------- */

function readDoc(docId) {
  const file = path.join(CANVAS_DIR, `${docId}.json`)
  if (!fs.existsSync(file)) return null
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}
function listDocIds() {
  if (!fs.existsSync(CANVAS_DIR)) return []
  return fs
    .readdirSync(CANVAS_DIR)
    .filter((f) => f.toLowerCase().endsWith('.json'))
    .map((f) => f.slice(0, -5))
}
async function waitDoc(predicate, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs
  let last = null
  for (;;) {
    for (const id of listDocIds()) {
      last = readDoc(id)
      if (last && predicate(last)) return last
    }
    if (Date.now() > deadline) return last
    await sleep(300)
  }
}

/* ---------------- CLI ---------------- */

function runCli(args) {
  const res = spawnSync(process.execPath, [TOOL, ...args], {
    env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: BRIDGE },
    encoding: 'utf8'
  })
  let json = null
  try {
    json = JSON.parse((res.stdout || '').trim())
  } catch {
    json = null
  }
  return { code: res.status, stdout: res.stdout || '', stderr: res.stderr || '', json }
}
const refused = (r) => r.code !== 0 && r.json && r.json.ok === false

/* ---------------- 矩形重叠 ---------------- */

function rectOf(node) {
  return {
    x: Number(node.position?.x ?? 0),
    y: Number(node.position?.y ?? 0),
    w: Number(node.width ?? 0),
    h: Number(node.height ?? 0)
  }
}
function overlaps(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
}

/* ---------------- 主流程 ---------------- */

let inst = null

;(async () => {
  resetTempDir(USER_DATA)
  fs.mkdirSync(TEMP_ROOT, { recursive: true })
  fs.writeFileSync(PNG_PATH, makePng(40, 30))

  inst = launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: '',
    userDataDir: USER_DATA
  })
  const target = await waitForCdpTarget(CDP_PORT, (x) => x.url.includes('out/renderer/index.html'), {
    timeoutMs: 90000
  })
  const ws = await connect(target.webSocketDebuggerUrl)
  const cdp = client(ws)
  const { evaluate } = cdp
  await sleep(1500)

  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  const mouse = (type, x, y, extra = {}) =>
    cdp.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', ...extra })
  const headRect = (id) =>
    evaluate(`(() => {
      const el = document.querySelector('.react-flow__node[data-id="${id}"] .cnode-head');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left + Math.min(40, r.width / 2)), y: Math.round(r.top + Math.min(10, r.height / 2)) };
    })()`)

  /* ---------- 0. 前置 ---------- */
  check('宿主桥端点文件存在', fs.existsSync(BRIDGE), BRIDGE)
  check('内置画布 CLI 已安装到状态目录', fs.existsSync(TOOL), TOOL)
  const installedCli = fs.existsSync(TOOL) ? fs.readFileSync(TOOL, 'utf8') : ''
  check(
    '安装的 CLI 含三条新命令（selection / media / import-media）',
    /case 'selection'/.test(installedCli) &&
      /case 'media'/.test(installedCli) &&
      /case 'import-media'/.test(installedCli)
  )
  const help = runCli(['help'])
  check(
    'CLI help 列出三条新命令',
    help.stdout.includes('canvas-tool selection') &&
      help.stdout.includes('canvas-tool media') &&
      help.stdout.includes('canvas-tool import-media')
  )

  /* ---------- 1. 闸门：开关关着时新命令被拒 ---------- */
  if (fs.existsSync(SWITCH)) fs.rmSync(SWITCH)
  const offSel = runCli(['selection'])
  check('开关关着时 selection 被拒（非 0 退出）', offSel.code !== 0, `code=${offSel.code}`)
  check('拒绝时输出是可解析 JSON 且 ok=false', refused(offSel))
  check('拒绝文案提到「未启用」', /未启用/.test(offSel.stdout + offSel.stderr))

  fs.writeFileSync(SWITCH, JSON.stringify({ enabled: true }, null, 2) + '\n', 'utf8')
  const list = runCli(['list'])
  check('开关打开后 list 成功', list.code === 0 && list.json && list.json.ok === true, `code=${list.code}`)

  /* ---------- 2. GUI 建文档 + 两个文本节点 ---------- */
  check('侧栏有「画布」入口（act-canvas）', (await click('act-canvas')) === true)
  await sleep(1600)
  await click('canvas-new-doc')
  await sleep(2000)
  await click('canvas-new-text')
  await sleep(1300)
  await click('canvas-new-text')
  await sleep(1300)
  await click('canvas-fit')
  await sleep(1000)

  const docIds = listDocIds()
  check('画布文档已落盘', docIds.length > 0, docIds.join(','))
  const docId = docIds[0] || ''
  if (!docId) {
    console.log(`\n[phase190] RESULT pass=${pass} fail=${fail}`)
    stopSandboxInstance(inst.pid)
    process.exit(1)
  }
  const doc0 = readDoc(docId)
  const texts = (doc0?.nodes ?? []).filter((n) => n.type === 'text')
  check('文档里有两个文本节点', texts.length === 2, `n=${texts.length}`)

  /* ---------- 3. G1 选区读取 ---------- */
  const head0 = await headRect(texts[0].id)
  check('取到第一个节点的头部坐标', Boolean(head0), JSON.stringify(head0))
  await mouse('mouseMoved', head0.x, head0.y)
  await mouse('mousePressed', head0.x, head0.y, { buttons: 1, clickCount: 1 })
  await mouse('mouseReleased', head0.x, head0.y, { buttons: 0, clickCount: 1 })
  await sleep(900)
  const selCount = await evaluate(`document.querySelectorAll('.react-flow__node.selected').length`)
  check('单击选中一个节点', selCount === 1, `selected=${selCount}`)
  const selId = await evaluate(
    `(() => { const e = document.querySelector('.react-flow__node.selected'); return e ? e.getAttribute('data-id') : '' })()`
  )
  await sleep(700)

  const sel = runCli(['selection', '--documentId', docId])
  check('CLI selection 成功', sel.code === 0 && sel.json && sel.json.ok === true, (sel.stdout + sel.stderr).slice(0, 200))
  check('选区落在请求的那份文档上', sel.json && sel.json.documentId === docId, String(sel.json && sel.json.documentId))
  check('选区 nodeIds 含被选中的节点', sel.json && Array.isArray(sel.json.nodeIds) && sel.json.nodeIds.includes(selId), JSON.stringify(sel.json && sel.json.nodeIds))
  check(
    '节点详情从画布文档展开（type + position 齐）',
    sel.json &&
      Array.isArray(sel.json.nodes) &&
      sel.json.nodes.length >= 1 &&
      sel.json.nodes[0].type === 'text' &&
      Number.isFinite(sel.json.nodes[0].position?.x),
    JSON.stringify(sel.json && sel.json.nodes?.[0])
  )
  check(
    '选区不泄露文档里不存在的节点（详情数 = nodeIds 数）',
    sel.json && sel.json.nodes.length === sel.json.nodeIds.length,
    `nodes=${sel.json?.nodes?.length} nodeIds=${sel.json?.nodeIds?.length}`
  )

  /* ---------- 4. G3 会话↔画布绑定（不带 --documentId） ---------- */
  const session = runCli(['selection'])
  check('不带 --documentId 的 selection 成功', session.code === 0 && session.json && session.json.ok === true)
  check(
    '不带 --documentId 读到「用户此刻打开的那张画布」',
    session.json && session.json.documentId === docId,
    `${session.json && session.json.documentId} 期望 ${docId}`
  )
  check(
    '会话选区同样非空（与显式指定文档一致）',
    session.json && Array.isArray(session.json.nodeIds) && session.json.nodeIds.includes(selId),
    JSON.stringify(session.json && session.json.nodeIds)
  )

  /* ---------- 5. 跨文档 / 空选区不是错误 ---------- */
  const created2 = runCli(['create', '--text', '阶段一百九十：另一份画布', '--title', 'phase190-doc2'])
  check('CLI create 第二份画布成功', created2.code === 0 && created2.json && created2.json.ok === true)
  const doc2 = created2.json && created2.json.document && created2.json.document.documentId
  check('第二份画布有 documentId', Boolean(doc2), String(doc2))
  const cross = runCli(['selection', '--documentId', doc2 || 'x'])
  check('读别的画布 → 返回空选区（不是错误）', cross.code === 0 && cross.json && cross.json.ok === true)
  check('空选区 nodeIds 为空数组', cross.json && Array.isArray(cross.json.nodeIds) && cross.json.nodeIds.length === 0)

  /* ---------- 6. G4 结果回写（图片） ---------- */
  const imp = runCli(['import-media', '--documentId', docId, '--file', PNG_PATH])
  check('CLI import-media 成功（不经系统文件对话框）', imp.code === 0 && imp.json && imp.json.ok === true, (imp.stdout + imp.stderr).slice(0, 240))
  const mediaCode = imp.json && imp.json.mediaCode
  const impNodeId = imp.json && imp.json.nodeId
  const impPos = imp.json && imp.json.position
  check('回写返回 mediaCode / nodeId / position', Boolean(mediaCode) && Boolean(impNodeId) && Boolean(impPos), JSON.stringify({ mediaCode, impNodeId, impPos }))
  check('mediaCode 是文档作用域的', typeof mediaCode === 'string' && mediaCode.startsWith(`${docId}/`), String(mediaCode))

  const after = await waitDoc((d) => (d.nodes ?? []).some((n) => n.type === 'image'))
  const imgNode = (after?.nodes ?? []).find((n) => n.type === 'image')
  check('落盘文档里出现 image 节点', Boolean(imgNode), imgNode ? imgNode.id : 'none')
  check('image 节点带同一个 mediaCode', imgNode && imgNode.data && imgNode.data.mediaCode === mediaCode, imgNode?.data?.mediaCode)
  check('image 节点只存引用（不存二进制）', imgNode && !('dataUrl' in (imgNode.data ?? {})), JSON.stringify(Object.keys(imgNode?.data ?? {})))
  const others = (after?.nodes ?? []).filter((n) => n.type !== 'image' && !n.parentId)
  const imgRect = imgNode ? rectOf(imgNode) : null
  const clash = others.some((n) => overlaps(imgRect, rectOf(n)))
  check(
    '自动落位不与既有顶层节点重叠',
    imgRect && !clash,
    `image=(${imgRect?.x},${imgRect?.y}) others=${others.map((n) => `${n.id}@${n.position.x},${n.position.y}`).join(';')}`
  )

  const imp2 = runCli(['import-media', '--documentId', docId, '--file', PNG_PATH, '--x', '520', '--y', '640'])
  check('给了 --x/--y 时按给定坐标落位', imp2.code === 0 && imp2.json && imp2.json.ok === true && imp2.json.position?.x === 520 && imp2.json.position?.y === 640, JSON.stringify(imp2.json && imp2.json.position))

  /* ---------- 7. G2 素材编码句柄 ---------- */
  const med = runCli(['media', '--documentId', docId, '--mediaCode', mediaCode])
  check('CLI media 成功', med.code === 0 && med.json && med.json.ok === true, (med.stdout + med.stderr).slice(0, 240))
  const m = med.json && med.json.media
  check('media 解出本地路径', m && typeof m.filePath === 'string' && fs.existsSync(m.filePath), m && m.filePath)
  check('media 解出像素宽高（40×30）', m && m.width === 40 && m.height === 30, m && `${m.width}×${m.height}`)
  check('media 解出字节数', m && typeof m.bytes === 'number' && m.bytes > 0, m && String(m.bytes))
  check('默认不带 dataUrl（不把二进制灌进上下文）', m && m.dataUrl === undefined, m && String(m.dataUrl))

  const medUrl = runCli(['media', '--documentId', docId, '--mediaCode', mediaCode, '--dataUrl'])
  const m2 = medUrl.json && medUrl.json.media
  check('--dataUrl 才给 dataUrl', m2 && typeof m2.dataUrl === 'string' && m2.dataUrl.startsWith('data:image/png;base64,'), m2 && String(m2.dataUrl).slice(0, 40))

  const medCross = runCli(['media', '--documentId', doc2 || 'x', '--mediaCode', mediaCode])
  check('跨文档的 mediaCode 被拒', refused(medCross), (medCross.stdout + medCross.stderr).slice(0, 200))
  check('跨文档拒绝文案说明不属于这份文档', /不属于这份文档/.test(medCross.stdout + medCross.stderr), (medCross.stdout + medCross.stderr).slice(0, 200))

  /* ---------- 8. 红线自检 ---------- */
  const hostServer = fs.readFileSync(path.join(REPO, 'resources', 'mcp', 'host-server.mjs'), 'utf8')
  const mcpNames = [...hostServer.matchAll(/name:\s*'(ecclaw_[a-z0-9_]+)'/g)].map((x) => x[1])
  check('宿主 MCP 工具数仍 27', mcpNames.length === 27, `count=${mcpNames.length}`)
  const canvasMcp = [...hostServer.matchAll(/name:\s*'(canvas_[a-z0-9_]+)'/g)].map((x) => x[1])
  check('canvas_* MCP 工具仍 0', canvasMcp.length === 0, canvasMcp.join(','))

  const typesSrc = fs.readFileSync(path.join(REPO, 'electron', 'shared', 'types.ts'), 'utf8')
  const nodeTypeLine = (typesSrc.match(/export type CanvasNodeType = .*/) || [''])[0]
  check('节点类型仍 text|image|group', nodeTypeLine === "export type CanvasNodeType = 'text' | 'image' | 'group'", nodeTypeLine)

  const pkg = JSON.parse(fs.readFileSync(path.join(REPO, 'package.json'), 'utf8'))
  const deps = Object.keys(pkg.dependencies || {}).sort()
  check(
    'package.json 依赖清单零变化（零新增依赖）',
    JSON.stringify(deps) === JSON.stringify(['@napi-rs/canvas', '@xyflow/react', 'fflate', 'openclaw', 'pdfjs-dist', 'react', 'react-dom']),
    deps.join(',')
  )

  /* ---------- 9. 闸门：开关关掉后三条新命令全被拒 ---------- */
  fs.writeFileSync(SWITCH, JSON.stringify({ enabled: false }, null, 2) + '\n', 'utf8')
  check('开关关掉后 selection 被拒', refused(runCli(['selection'])))
  check('开关关掉后 media 被拒', refused(runCli(['media', '--documentId', docId, '--mediaCode', mediaCode])))
  check('开关关掉后 import-media 被拒', refused(runCli(['import-media', '--documentId', docId, '--file', PNG_PATH])))

  ws.close()
  console.log(`\n[phase190] RESULT pass=${pass} fail=${fail}`)
  stopSandboxInstance(inst.pid)
  process.exit(fail === 0 ? 0 : 1)
})().catch((err) => {
  console.error('[phase190] ERROR', err && err.stack ? err.stack : err)
  try {
    if (inst) stopSandboxInstance(inst.pid)
  } catch {
    /* ignore */
  }
  console.log(`\n[phase190] RESULT pass=${pass} fail=${fail}`)
  process.exit(1)
})

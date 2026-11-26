// 第一百三十五阶段 CDP 端到端（真机 GUI · 沙箱）：画布 **编组 / 解组**
// 跑法：node tools/suites/phase135-e2e.cjs（自带独立沙箱实例：独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径（对齐达笔画布的「编组 / 解组」）：
//   ① 选中 ≥2 个节点 → 点「编组」→ 新建分组容器把成员装进去（成员 parentId = 组 id、坐标转相对）
//   ② 新组压在**最底层**（文档 nodes 数组下标 0 —— 数组下标 = 图层顺序）
//   ③ 编完自动选中新组 → 点「解组」→ 成员回到顶层（parentId 空、坐标转绝对）、组本身消失
//   ④ 选不够两个节点时「编组」按钮不可点
// 读盘口径：画布文档落在 <userData>/openclaw/.openclaw/canvas/<docId>.json，每批操作后即落盘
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

const CDP_PORT = 9242
const USER_DATA_NAME = 'ph135-userdata'
const USER_DATA = path.join(TEMP_ROOT, USER_DATA_NAME)
const CANVAS_DIR = path.join(USER_DATA, 'openclaw', '.openclaw', 'canvas')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`) }
  else { fail++; console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`) }
}

/** 读盘上的画布文档（按 documentId） */
function readDoc(docId) {
  const file = path.join(CANVAS_DIR, `${docId}.json`)
  if (!fs.existsSync(file)) return null
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

/** 等文档满足条件（超时返回最后一次读到的） */
async function waitDoc(docId, predicate, timeout = 15000) {
  const deadline = Date.now() + timeout
  let last = null
  for (;;) {
    last = readDoc(docId)
    if (last && predicate(last)) return last
    if (Date.now() > deadline) return last
    await sleep(300)
  }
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
  const disabled = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); return b ? b.disabled : null })()`)
  /** 节点头部（拖拽把手）的屏幕坐标 */
  const headRect = (id) =>
    evaluate(`(() => {
      const el = document.querySelector('.react-flow__node[data-id="${id}"] .cnode-head');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left + Math.min(40, r.width / 2)), y: Math.round(r.top + Math.min(10, r.height / 2)) };
    })()`)

  /* ---------- 建文档 + 两个文本节点 ---------- */
  check('侧栏有「画布」入口', (await click('act-canvas')) === true)
  await sleep(1500)
  await click('canvas-new-doc')
  await sleep(1800)
  await click('canvas-new-text')
  await sleep(1200)
  await click('canvas-new-text')
  await sleep(1200)
  await click('canvas-fit')
  await sleep(1000)

  const docFiles = fs.existsSync(CANVAS_DIR)
    ? fs.readdirSync(CANVAS_DIR).filter((f) => f.toLowerCase().endsWith('.json'))
    : []
  check('画布文档已落盘', docFiles.length > 0, docFiles.join(','))
  const docId = docFiles.length ? docFiles[0].slice(0, -5) : ''
  if (!docId) {
    console.log(`\nSUMMARY ${pass} PASS / ${fail} FAIL`)
    stopSandboxInstance(inst.pid)
    process.exit(1)
  }

  const doc0 = readDoc(docId)
  const texts = (doc0?.nodes ?? []).filter((n) => n.type === 'text')
  check('文档里有两个文本节点', texts.length === 2, `n=${texts.length}`)

  /* ---------- 只选一个 → 编组按钮不可点 ---------- */
  const head0 = await headRect(texts[0].id)
  check('取到第一个节点的头部坐标', Boolean(head0), JSON.stringify(head0))
  await mouse('mouseMoved', head0.x, head0.y)
  await mouse('mousePressed', head0.x, head0.y, { buttons: 1, clickCount: 1 })
  await mouse('mouseReleased', head0.x, head0.y, { buttons: 0, clickCount: 1 })
  await sleep(600)
  const selOne = await evaluate(`document.querySelectorAll('.react-flow__node.selected').length`)
  check('单击选中一个节点', selOne === 1, `selected=${selOne}`)
  check('只选一个时「编组」不可点', (await disabled('canvas-group-selected')) === true)

  /* ---------- Ctrl + 单击第二个 → 多选 ---------- */
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Control',
    code: 'ControlLeft',
    windowsVirtualKeyCode: 17,
    modifiers: 2
  })
  await sleep(150)
  const head1 = await headRect(texts[1].id)
  if (head1) {
    await mouse('mouseMoved', head1.x, head1.y, { modifiers: 2 })
    await mouse('mousePressed', head1.x, head1.y, { buttons: 1, clickCount: 1, modifiers: 2 })
    await mouse('mouseReleased', head1.x, head1.y, { buttons: 0, clickCount: 1, modifiers: 2 })
  }
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Control',
    code: 'ControlLeft',
    windowsVirtualKeyCode: 17
  })
  await sleep(700)
  const selTwo = await evaluate(`document.querySelectorAll('.react-flow__node.selected').length`)
  check('Ctrl+单击选中两个节点', selTwo === 2, `selected=${selTwo}`)
  check('选够两个后「编组」可点', (await disabled('canvas-group-selected')) === false)

  const before = readDoc(docId)
  const beforePos = new Map((before?.nodes ?? []).map((n) => [n.id, n.position]))

  /* ---------- 编组 ---------- */
  await click('canvas-group-selected')
  const grouped = await waitDoc(docId, (d) =>
    (d.nodes ?? []).some((n) => n.type === 'group') &&
    (d.nodes ?? []).filter((n) => n.type === 'text').every((n) => n.parentId)
  )
  const group = (grouped?.nodes ?? []).find((n) => n.type === 'group')
  const members = (grouped?.nodes ?? []).filter((n) => n.type === 'text')
  check('编组：文档里出现分组节点', Boolean(group), group ? `id=${group.id}` : '没找到组')
  check('编组：两个成员都挂到组下', members.length === 2 && members.every((n) => n.parentId === group?.id),
    members.map((n) => `${n.id}:${n.parentId}`).join(','))
  check('编组：组在最底层（数组下标 0）', grouped?.nodes?.[0]?.id === group?.id,
    grouped?.nodes?.[0]?.id)
  check('编组：成员坐标转成相对组（与绝对坐标不同）',
    members.every((n) => {
      const abs = beforePos.get(n.id)
      return abs && (Math.abs(abs.x - n.position.x) > 0.5 || Math.abs(abs.y - n.position.y) > 0.5)
    }),
    members.map((n) => `${n.position.x},${n.position.y}`).join(' '))
  check('编组：组有标题', group?.data?.title === '新建组', String(group?.data?.title))

  /* ---------- 编完自动选中新组 → 解组按钮可点 ---------- */
  await sleep(600)
  const selAfter = await evaluate(`document.querySelectorAll('.react-flow__node.selected').length`)
  check('编组后新组被选中', selAfter === 1, `selected=${selAfter}`)
  check('选中新组后「解组」可点', (await disabled('canvas-ungroup')) === false)

  /* ---------- 渲染上成员落在组框里 ----------
   * React Flow v12 的节点是**平铺**渲染的（父节点不会把子节点包进自己的 DOM），
   * 子节点的位置由 RF 按父链算成绝对坐标 → 这里量几何：成员的框必须落在组框内。
   */
  const memberIds = members.map((n) => n.id)
  const geom = await evaluate(`(() => {
    const g = document.querySelector('.react-flow__node[data-id="${group ? group.id : ''}"]');
    if (!g) return null;
    const gr = g.getBoundingClientRect();
    const ids = ${JSON.stringify(memberIds)};
    const out = ids.map((id) => {
      const el = document.querySelector('.react-flow__node[data-id="' + id + '"]');
      if (!el) return { id, missing: true };
      const r = el.getBoundingClientRect();
      return {
        id,
        w: Math.round(r.width),
        h: Math.round(r.height),
        inside:
          r.left >= gr.left - 2 &&
          r.top >= gr.top - 2 &&
          r.right <= gr.right + 2 &&
          r.bottom <= gr.bottom + 2
      };
    });
    return {
      group: { w: Math.round(gr.width), h: Math.round(gr.height) },
      out
    };
  })()`)
  check(
    '渲染上成员落在组框内且有尺寸',
    Boolean(geom) && geom.out.every((o) => o && !o.missing && o.inside && o.w > 0 && o.h > 0),
    JSON.stringify(geom)
  )

  /* ---------- 解组 ---------- */
  await click('canvas-ungroup')
  const ungrouped = await waitDoc(docId, (d) => !(d.nodes ?? []).some((n) => n.type === 'group'))
  const back = (ungrouped?.nodes ?? []).filter((n) => n.type === 'text')
  check('解组：分组节点已删除', !(ungrouped?.nodes ?? []).some((n) => n.type === 'group'))
  check('解组：成员回到顶层（parentId 空）', back.length === 2 && back.every((n) => !n.parentId),
    back.map((n) => `${n.id}:${n.parentId}`).join(','))
  check('解组：成员坐标转回绝对', back.every((n) => {
    const abs = beforePos.get(n.id)
    return abs && Math.abs(abs.x - n.position.x) < 0.5 && Math.abs(abs.y - n.position.y) < 0.5
  }),
    back.map((n) => `${n.position.x},${n.position.y}`).join(' '))

  console.log(`\nSUMMARY ${pass} PASS / ${fail} FAIL`)
  stopSandboxInstance(inst.pid)
  process.exit(fail ? 1 : 0)
})().catch((e) => {
  console.error('FATAL', e && e.stack ? e.stack : e)
  if (inst) stopSandboxInstance(inst.pid)
  console.log(`\nSUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(2)
})

// 第一百二十四阶段 CDP 端到端（真机 GUI · 沙箱）：画布撤销栈跨重启持久化
// 口径：
//   ① 建文档 → 加一个文本节点 → 撤销历史落盘（<canvasDir>/<docId>/history.json）
//   ② **真重启沙箱实例**（停 9223 → 再起 9223）→ 重开画布 → 撤销按钮仍可用（历史从磁盘恢复）
//   ③ 点撤销 → 节点真的消失（历史里的逆向操作能正确回放）
//   ④ 删文档 → 历史文件随文档目录一起清掉
// 坑：
//   - 主进程改动必须重新 build 后再起实例（e2e 跑的是真进程）
//   - 重启后 CDP 目标要重新找（旧的 target 已随进程消失）
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const REPO = path.join(__dirname, '..', '..')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const CANVAS_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'canvas')
const DL_DIR = path.join(require('../lib/suite-paths.cjs').TMP, 'dl-run164')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`) }
  else { fail++; console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`) }
}

async function findTarget(substr) {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes(substr))
      if (t) return t
    } catch {}
    await sleep(500)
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
      const to = setTimeout(() => { if (pending.has(id)) { pending.delete(id); resolve({ __timeout: true, method }) } }, 20000)
      pending.set(id, (m) => { clearTimeout(to); resolve(m) })
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression, timeoutMs = 25000) => {
    const p = send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    const r = timeoutMs ? await Promise.race([p, sleep(timeoutMs).then(() => ({ __timeout: true }))]) : await p
    if (r && r.__timeout) return { __timeout: true }
    if (r?.result?.exceptionDetails) throw new Error('eval 异常: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400))
    return r?.result?.result?.value
  }
  return { send, evaluate }
}

async function openCanvas(evaluate) {
  await evaluate(`(() => { const b = document.querySelector('[data-testid="act-canvas"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(2000)
}
async function selectDoc(evaluate, id) {
  await evaluate(`(() => {
    const sel = document.querySelector('[data-testid="canvas-doc-select"]');
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, '${id}');
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`)
  await sleep(2200)
}

;(async () => {
  /* ================= 第一段：建文档 + 加节点 + 落盘 ================= */
  let t = await findTarget('out/renderer/index.html')
  let ws = await connect(t.webSocketDebuggerUrl)
  let { evaluate } = client(ws)

  await openCanvas(evaluate)
  const before = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  await evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-new-doc"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(2200)
  const after = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  const docId = after.filter((id) => !before.includes(id))[0]
  check('新建画布文档成功', Boolean(docId), `docId=${docId}`)

  await evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-new-text"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(2200)
  const snap1 = await evaluate(`(async () => { const s = await window.ecclaw.canvas.getSnapshot('${docId}'); return s.document })()`)
  check('文本节点已写进文档', snap1 && snap1.nodes.length === 1, `nodes=${snap1 && snap1.nodes.length}`)
  check('文档版本 = 1', snap1 && snap1.revision === 1, `revision=${snap1 && snap1.revision}`)

  const undoDisabled = await evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-undo"]'); return b ? b.disabled : null })()`)
  check('撤销按钮可用', undoDisabled === false, `disabled=${undoDisabled}`)

  const histPath = path.join(CANVAS_DIR, docId, 'history.json')
  const histExists = fs.existsSync(histPath)
  check('历史文件已落盘', histExists, histPath)
  let histJson = null
  if (histExists) {
    try { histJson = JSON.parse(fs.readFileSync(histPath, 'utf8')) } catch (e) { histJson = null }
  }
  check('历史文件可解析', histJson !== null)
  check('历史 revision 与文档一致', histJson && histJson.revision === snap1.revision, `hist=${histJson && histJson.revision} doc=${snap1 && snap1.revision}`)
  check('历史里有 1 格撤销', histJson && histJson.undo && histJson.undo.length === 1, histJson && JSON.stringify(histJson.undo.length))
  check('历史格的逆向是删节点', histJson && histJson.undo[0] && histJson.undo[0].inverse[0] && histJson.undo[0].inverse[0].type === 'removeNodes',
    histJson && JSON.stringify(histJson.undo[0] && histJson.undo[0].inverse))

  ws.close()

  /* ================= 真重启：停沙箱 → 起沙箱 ================= */
  // 第一百三十阶段：重启端口跟随 ECCLAW_CDP_PORT（原写死 9223 → 会撞用户自己开着的实例）
  const CDP_PORT = String(process.env.ECCLAW_CDP_PORT || '9223')
  console.log(`--- 重启沙箱实例（${CDP_PORT}）---`)
  execFileSync('powershell.exe', ['-ExecutionPolicy', 'Bypass', '-File', path.join(REPO, 'tools', 'stop-sandbox-electron.ps1'), CDP_PORT], { stdio: 'pipe' })
  await sleep(3000)
  execFileSync('powershell.exe', ['-ExecutionPolicy', 'Bypass', '-File', path.join(REPO, 'tools', 'start-sandbox-electron.ps1'), CDP_PORT, 'ecclaw-test', DL_DIR], { stdio: 'pipe' })
  await sleep(2000)

  /* ================= 第二段：重开画布 → 撤销仍可用 → 撤销真的生效 ================= */
  t = await findTarget('out/renderer/index.html')
  ws = await connect(t.webSocketDebuggerUrl)
  ;({ evaluate } = client(ws))

  await openCanvas(evaluate)
  await selectDoc(evaluate, docId)
  const nodeCountBefore = await evaluate(`document.querySelectorAll('.react-flow__node').length`)
  check('重启后画布上有 1 个节点', nodeCountBefore === 1, `count=${nodeCountBefore}`)

  const undoDisabled2 = await evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-undo"]'); return b ? b.disabled : null })()`)
  check('重启后撤销按钮仍可用（历史从磁盘恢复）', undoDisabled2 === false, `disabled=${undoDisabled2}`)

  const redoDisabled2 = await evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-redo"]'); return b ? b.disabled : null })()`)
  check('重启后重做按钮不可用（本来就没重做过）', redoDisabled2 === true, `disabled=${redoDisabled2}`)

  await evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-undo"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(2500)
  const nodeCountAfter = await evaluate(`document.querySelectorAll('.react-flow__node').length`)
  check('点撤销后节点消失', nodeCountAfter === 0, `count=${nodeCountAfter}`)

  const snap2 = await evaluate(`(async () => { const s = await window.ecclaw.canvas.getSnapshot('${docId}'); return s.document })()`)
  check('文档里节点也没了', snap2 && snap2.nodes.length === 0, `nodes=${snap2 && snap2.nodes.length}`)
  check('文档版本 +1', snap2 && snap2.revision === 2, `revision=${snap2 && snap2.revision}`)

  const redoDisabled3 = await evaluate(`(() => { const b = document.querySelector('[data-testid="canvas-redo"]'); return b ? b.disabled : null })()`)
  check('撤销后重做按钮可用', redoDisabled3 === false, `disabled=${redoDisabled3}`)

  const hist2 = JSON.parse(fs.readFileSync(histPath, 'utf8'))
  check('历史文件版本跟着更新', hist2.revision === 2, `hist=${hist2.revision}`)
  check('撤销后 undo 空、redo 有 1 格', hist2.undo.length === 0 && hist2.redo.length === 1, `undo=${hist2.undo.length} redo=${hist2.redo.length}`)

  /* ================= 收尾：删文档 → 历史文件一起没 ================= */
  await evaluate(`(async () => { await window.ecclaw.canvas.deleteDocument('${docId}'); return true })()`)
  await sleep(800)
  const left = await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()).map(d=>d.documentId))()`)
  check('测试文档已清理', !left.includes(docId), `left=${left.length}`)
  check('历史文件随文档目录一起删掉', !fs.existsSync(histPath), histPath)

  console.log(`\nRESULT: ${pass} PASS / ${fail} FAIL`)
  ws.close()
  process.exit(fail > 0 ? 1 : 0)
})().catch((e) => { console.error('E2E ERROR:', e && e.stack ? e.stack : e); process.exit(2) })

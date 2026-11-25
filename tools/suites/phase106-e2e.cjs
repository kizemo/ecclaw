// 第一百零六阶段 CDP 端到端（真机 GUI）· 【第一百二十六阶段入仓：tools/suites/phase106-e2e.cjs】
// 跑法：node tools/suites/phase106-e2e.cjs（自带独立沙箱实例：起在独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：独立 Electron 实例（CDP 9233 + 独立 --user-data-dir 落 C:/Temp，不碰用户真实数据）；页面走本地 mock 8898。
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const {
  REPO_ROOT: REPO,
  TEMP_ROOT,
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  resetTempDir
} = require('../lib/launch-sandbox-instance.cjs')

/** 提到模块作用域：崩溃路径也能杀掉实例（否则残留进程锁住 userData → 下一个套件 EPERM） */
let inst = null
const { connect, client, waitFor } = require('../lib/cdp-client.cjs')

// REPO_ROOT 来自仓内共享库（本文件在 tools/suites/ 下 → 仓库根自动推导）
const CDP_PORT = 9233
const USER_DATA_NAME = 'ph106-userdata'
const USER_DATA = path.join(TEMP_ROOT, USER_DATA_NAME)
// 平台包目录：隔离 userData 后仍指向真实平台包（否则 agent 找不到包）
const LOCAL_PACKAGES_DIR =
  process.env.ECCLAW_LOCAL_PACKAGES_DIR ||
  path.join(os.homedir(), 'AppData', 'Roaming', 'ecclaw', 'platform-packages')
const MOCK = 'http://127.0.0.1:8898'
const URL_A = `${MOCK}/phase106-a`
const URL_B = `${MOCK}/phase106-b`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`) }
  else { fail++; console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`) }
}

const findTarget = (matcher) => waitForCdpTarget(CDP_PORT, matcher)
const launchInstance = () =>
  launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: process.env.ECCLAW_DOWNLOADS_DIR || '',
    userDataDir: USER_DATA,
    localPackagesDir: LOCAL_PACKAGES_DIR
  })
const killInstance = (inst) => stopSandboxInstance(inst.pid)

;(async () => {
  resetTempDir(USER_DATA)
  inst = launchInstance()
  const t = await findTarget('out/renderer/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { send, evaluate } = client(ws)
  await sleep(2000)

  // 切到工作台视图（标签条在那个视图里）
  await evaluate(`(() => { const b = document.querySelector('[data-testid="act-desktop"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(1200)

  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const panelOpen = () => evaluate(`!!document.querySelector('[data-testid="wb-search"]')`)

  check('初始没有搜索面板', (await panelOpen()) === false)

  /* ---------- 开两个标签页 ---------- */
  await evaluate(`(async () => { await window.ecclaw.host.openTab(${JSON.stringify(URL_A)}); return true })()`)
  await evaluate(`(async () => { await window.ecclaw.host.openTab(${JSON.stringify(URL_B)}); return true })()`)
  await sleep(1000)
  let list = await tabs()
  check('开了 2 个标签页', Array.isArray(list) && list.length === 2, `n=${list?.length}`)

  /* ---------- Ctrl+Shift+A：先试真按键，窗口没聚焦则退回合成事件 ---------- */
  await send('Page.bringToFront')
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'A', code: 'KeyA', modifiers: 2 | 8, windowsVirtualKeyCode: 65 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'A', code: 'KeyA', modifiers: 2 | 8, windowsVirtualKeyCode: 65 })
  await sleep(600)
  let opened = await panelOpen()
  const realKey = opened === true
  if (!opened) {
    await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, shiftKey: true, bubbles: true }))`)
    await sleep(400)
    opened = await panelOpen()
  }
  check('Ctrl+Shift+A 打开搜索面板', opened === true, realKey ? '真按键' : '真按键未达渲染进程（窗口未聚焦）→ 合成事件')
  check('搜索框已获得焦点', (await evaluate(`document.activeElement?.getAttribute('data-testid') === 'wb-search-input'`)) === true)

  /* ---------- 过滤 ---------- */
  await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-search-input"]'); const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, 'phase106-b'); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
  await sleep(400)
  let rows = await evaluate(`document.querySelectorAll('[data-testid^="wb-search-tab-"]').length`)
  check('按 URL 过滤后只剩 1 个标签页', rows === 1, `rows=${rows}`)

  await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-search-input"]'); const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, 'zzz-no-such'); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
  await sleep(400)
  check('无匹配时显示空态', (await evaluate(`!!document.querySelector('[data-testid="wb-search-empty"]')`)) === true)
  rows = await evaluate(`document.querySelectorAll('[data-testid^="wb-search-tab-"]').length`)
  check('无匹配时列表为空', rows === 0, `rows=${rows}`)

  /* ---------- 关闭标签 → 进入「最近关闭」 ---------- */
  await evaluate(`(() => { const i = document.querySelector('[data-testid="wb-search-input"]'); const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, ''); i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
  await sleep(300)
  const targetId = (await tabs()).find((x) => x.url === URL_B)?.tabId
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-tab-close-${targetId}"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(900)
  list = await tabs()
  check('关闭后只剩 1 个标签页', Array.isArray(list) && list.length === 1, `n=${list?.length}`)
  const closedRows = await evaluate(`document.querySelectorAll('[data-testid="wb-search-reopen"]').length`)
  check('最近关闭列表出现 1 条', closedRows === 1, `rows=${closedRows}`)

  /* ---------- 点「最近关闭」恢复 ---------- */
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-search-reopen"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(1000)
  list = await tabs()
  check('恢复后标签页回到 2 个', Array.isArray(list) && list.length === 2, `n=${list?.length}`)
  check('恢复的 URL 与关闭前一致', Array.isArray(list) && list.some((x) => x.url === URL_B), JSON.stringify(list?.map((x) => x.url)))

  /* ---------- Ctrl+Shift+T 恢复最近关闭 ---------- */
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-tab-close-${targetId}"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(900)
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 't', ctrlKey: true, shiftKey: true, bubbles: true }))`)
  await sleep(1000)
  list = await tabs()
  check('Ctrl+Shift+T 恢复最近关闭的标签页', Array.isArray(list) && list.length === 2, `n=${list?.length}`)

  /* ---------- Esc 关闭面板 ---------- */
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, shiftKey: true, bubbles: true }))`)
  await sleep(400)
  const opened2 = await panelOpen()
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`)
  await sleep(400)
  check('Esc 关闭搜索面板', opened2 === true && (await panelOpen()) === false)

  /* ---------- 工具条菜单入口 ---------- */
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-more"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(400)
  check('工具条菜单有「搜索标签页」入口', (await evaluate(`!!document.querySelector('[data-testid="wb-menu-search"]')`)) === true)
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-menu-search"]'); if (!b) return false; b.click(); return true })()`)
  await sleep(400)
  check('点菜单入口能打开搜索面板', (await panelOpen()) === true)

  killInstance(inst)
  try { ws.close() } catch { /* noop */ }
  console.log(`[*] SUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(fail ? 1 : 0)
})().catch((e) => {
  console.error('e2e 崩溃：' + e.stack); if (inst) stopSandboxInstance(inst.pid)
  process.exit(1)
})

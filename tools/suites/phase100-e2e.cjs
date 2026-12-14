// 第一百阶段 CDP 端到端（真机 GUI）· 【第一百二十六阶段入仓：tools/suites/phase100-e2e.cjs】
// 跑法：node tools/suites/phase100-e2e.cjs（自带独立沙箱实例：起在独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① **自带独立 Electron 实例**（CDP 9234 + 独立 --user-data-dir 落 C:/Temp）→ 不碰用户真实数据。
//   ② 真网络判据（承 phase83/99）：磁贴点进 sycm **只断言标签页 URL 命中**即关闭，不依赖页面内容/登录态。
//   ③ 断言面：空白新标签=首页磁贴（不占 viewport）、地址栏不露 about:blank、标签条显「新标签页」、
//      磁贴在空白标签内导航（不新开）、关标签回首页、内部磁贴切视图后回工作台空白标签仍显网格。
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
const CDP_PORT = 9234
const USER_DATA_NAME = 'ph100-userdata'
const USER_DATA = path.join(TEMP_ROOT, USER_DATA_NAME)
// 平台包目录：隔离 userData 后仍指向真实平台包（否则 agent 找不到包）
const LOCAL_PACKAGES_DIR =
  process.env.ECCLAW_LOCAL_PACKAGES_DIR ||
  path.join(os.homedir(), 'AppData', 'Roaming', 'ecclaw', 'platform-packages')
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

;(async () => {
  resetTempDir(USER_DATA)
  inst = launchInstance()
  const t = await findTarget('out/renderer/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { evaluate } = client(ws)
  await sleep(1200)

  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  const exists = (testid) => evaluate(`!!document.querySelector('[data-testid="${testid}"]')`)
  const text = (testid) =>
    evaluate(`(() => { const e = document.querySelector('[data-testid="${testid}"]'); return e ? (e.value !== undefined && e.tagName === 'INPUT' ? e.value : e.textContent.trim()) : null })()`)
  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const waitFor = (expr, tries = 40) =>
    (async () => { for (let i = 0; i < tries; i++) { if ((await evaluate(expr)) === true) return true; await sleep(150) } return false })()

  /* ---------- R-01 加固（只增）：UI 就绪门（产品码零改动） ----------
   *
   * C41 曾在批量跑批窗口复现本套件崩溃：TypeError: Cannot read properties of
   * null (reading 'disabled')（:88）。失败签名只可能来自三处套件侧脆弱点：
   *   (a) 无 UI 就绪门（外壳未挂载就开始断言）；
   *   (b) 点击助手找不到按钮时返回 false，但返回值从不被断言 ⇒ 静默 no-op；
   *   (c) wb-back 元素不存在时直接解引用 null ⇒ 把「UI 没就绪」放大成「套件崩溃」。
   * 本段**只增**：就绪门 + 点击生效断言 + wb-back null-safe 取值。
   * **不放宽、不删改**任何既有断言（`disabled === true` 仍是 `true` 才算过）。
   */
  /* ---------- C45 · R-01 故障注入（环境变量门控 · 默认关闭 · 零产品码） ----------
   *
   * 目的：让上面这条 UI 就绪门的 **fail-closed 分支被真实触发一次**，
   *       证明「act-desktop 不出现 ⇒ 恰 1 条确定性红 + 正常清理退出（不崩 null.disabled）」
   *       这条防线真的有效，而不是「写在代码里但从未跑过」。
   * 门控：ECCLAW_PH100_INJECT_UI_NOT_READY=1 才生效；**默认关闭** ⇒ 不设变量时行为与现状逐字等价。
   * 守门：跑批器 tools/run-gui-suites.cjs 给每个子套件铺 ECCLAW_SANDBOX=1
   *       ⇒ 被跑批托管时注入**不生效** ⇒ 注入红永远不会落进 gui-summary.txt / L1 基线。
   */
  const INJECT_ENV = 'ECCLAW_PH100_INJECT_UI_NOT_READY'
  const injectRequested = String(process.env[INJECT_ENV] || '').trim() === '1'
  const injectActive =
    injectRequested && String(process.env.ECCLAW_SANDBOX || '').trim() !== '1'
  if (injectRequested && !injectActive) {
    console.log('!! 故障注入被守门拦下（跑批托管 ECCLAW_SANDBOX=1）⇒ 按正常模式执行')
  }
  const uiReadyExpr = injectActive
    ? `!!document.querySelector('[data-testid="__c45_inject_act_desktop_absent__"]')`
    : `!!document.querySelector('[data-testid="act-desktop"]')`
  const uiReadyTries = injectActive ? 2 : 100
  const uiReady = await waitFor(uiReadyExpr, uiReadyTries)
  if (!uiReady) {
    // fail-closed：外壳没就绪 ⇒ 记一条确定性红并停止后续断言（不产生误导性连锁红）
    check('工作台外壳已就绪（act-desktop 存在）', false,
      injectActive ? '故障注入模式：act-desktop 强制缺席' : '15 s 内未出现 act-desktop')
    try { ws.close() } catch { /* noop */ }
    stopSandboxInstance(inst.pid)
    console.log(`[*] SUMMARY ${pass} PASS / ${fail} FAIL`)
    process.exit(1)
  }
  check('工作台外壳已就绪（act-desktop 存在）', true)

  /* ---------- 起点：工作台无标签 = 首页 ---------- */
  const desktopClicked = await click('act-desktop')
  check('点击「桌面」助手按钮成功', desktopClicked === true)
  await sleep(900)
  check('初始无标签页', (await tabs()).length === 0, `n=${(await tabs()).length}`)
  check('初始显示首页磁贴', (await exists('wb-home')) === true)
  check('首页不占 viewport', (await exists('wb-viewport')) === false)

  /* ---------- 「+」新标签 = 九宫格快捷入口（本轮核心） ---------- */
  await click('wb-tab-add')
  await sleep(1000)
  let list = await tabs()
  check('「+」开出一个标签页', list.length === 1, `n=${list.length}`)
  const blank = list.find((x) => x.active)
  check('新标签是 about:blank', blank && blank.url === 'about:blank', `url=${blank && blank.url}`)
  check('空白新标签显示快捷入口首页', (await exists('wb-home')) === true)
  check('空白新标签不占 viewport', (await exists('wb-viewport')) === false)
  check('空白新标签磁贴数=14', (await evaluate(`document.querySelectorAll('.wb-tile').length`)) === 14,
    `n=${await evaluate(`document.querySelectorAll('.wb-tile').length`)}`)
  check('地址栏不露 about:blank（留空）', (await text('wb-url')) === '', `got=${JSON.stringify(await text('wb-url'))}`)
  // R-01 加固：null-safe 取值（元素缺失 ⇒ null ⇒ 判红而不是**崩溃**）；期望值仍是 === true
  const backDisabled = await evaluate(
    `(() => { const b = document.querySelector('[data-testid="wb-back"]'); return b ? b.disabled : null })()`
  )
  check('新标签无历史 → 后退 disabled', backDisabled === true, `got=${JSON.stringify(backDisabled)}`)
  check('标签条显「新标签页」', (await text(`wb-tab-${blank.tabId}`)) === '新标签页',
    `got=${JSON.stringify(await text(`wb-tab-${blank.tabId}`))}`)

  /* ---------- 外部磁贴：在空白标签里导航，不新开 ---------- */
  await click('wb-tile-sycm')
  const hit = await waitFor(
    `(async () => { const l = await window.ecclaw.host.tabs(); const a = l.find(t=>t.active); return a && a.url.includes('sycm.taobao.com') })()`)
  check('点生意参谋磁贴 → 活动标签导航到 sycm', hit === true)
  list = await tabs()
  check('磁贴导航不新开标签（仍 1 个）', list.length === 1, `n=${list.length}`)
  check('导航后首页让位给 viewport', (await exists('wb-viewport')) === true && (await exists('wb-home')) === false)
  const barv = await waitFor(`(() => { const i = document.querySelector('[data-testid="wb-url"]'); return !!i && i.value.includes('sycm.taobao.com') })()`)
  check('地址栏回填目标 URL', barv === true, `got=${JSON.stringify(await text('wb-url'))}`)
  await evaluate(`(async () => { try { await window.ecclaw.host.closeTab(${blank.tabId}) } catch (e) {} return true })()`)
  await sleep(600)
  check('关掉唯一标签 → 回首页', (await tabs()).length === 0 && (await exists('wb-home')) === true)

  /* ---------- 内部磁贴：切视图后回工作台，空白标签仍显网格 ---------- */
  await click('wb-tab-add')
  await sleep(900)
  await click('wb-tile-files')
  await sleep(1200)
  check('内部磁贴切到文件库视图', (await text('crumb')) === '文件库', `crumb=${await text('crumb')}`)
  await click('act-desktop')
  await sleep(900)
  list = await tabs()
  const still = list.find((x) => x.active)
  check('回工作台：空白新标签仍在且显网格',
    still && still.url === 'about:blank' && (await exists('wb-home')) === true,
    `url=${still && still.url}`)
  await evaluate(`(async () => { try { await window.ecclaw.host.closeTab(${still.tabId}) } catch (e) {} return true })()`)

  /* ---------- 首页伪标签按钮不回退 ---------- */
  await click('wb-home-btn')
  await sleep(400)
  check('主页按钮显首页', (await exists('wb-home')) === true)

  try { ws.close() } catch { /* noop */ }
  stopSandboxInstance(inst.pid)
  console.log(`[*] SUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(fail ? 1 : 0)
})().catch((e) => {
  console.error('e2e 崩溃：' + e.stack); if (inst) stopSandboxInstance(inst.pid)
  process.exit(1)
})

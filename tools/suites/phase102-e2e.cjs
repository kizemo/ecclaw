// 第一百零二阶段 CDP 端到端（真机 GUI）· 【第一百二十六阶段入仓：tools/suites/phase102-e2e.cjs】
// 跑法：node tools/suites/phase102-e2e.cjs（自带独立沙箱实例：起在独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① 独立 Electron 实例（CDP 9234 + 独立 --user-data-dir 落 C:/Temp）→ 不碰用户真实数据/登录态。
//   ② 登录态用 **合成 cookie**（unb）在标签页 target 上 Network.setCookie 注入，零真站网络请求。
//   ③ 断言两支：未登录 → 「卖家朋友」；登录 → active 账号名（默认店铺）；退出 → 回落「卖家朋友」。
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
const USER_DATA_NAME = 'ph102-userdata'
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

function greetingOf(hour) {
  if (hour < 6) return '凌晨好'
  if (hour < 11) return '上午好'
  if (hour < 13) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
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
  const main = await findTarget((x) => x.url.includes('out/renderer/index.html'))
  const ws = await connect(main.webSocketDebuggerUrl)
  const { evaluate } = client(ws)
  await sleep(1200)

  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  const text = (testid) =>
    evaluate(`(() => { const e = document.querySelector('[data-testid="${testid}"]'); return e ? e.textContent.trim() : null })()`)
  const accounts = () => evaluate(`(async () => (await window.ecclaw.host.accounts()))()`)
  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const waitFor = async (expr, expected, tries = 50) => {
    for (let i = 0; i < tries; i++) {
      if ((await evaluate(expr)) === expected) return true
      await sleep(150)
    }
    return false
  }

  /* ---------- 起点：未登录 = 卖家朋友 ---------- */
  await click('act-desktop')
  await sleep(1000)
  const expectGreet = greetingOf(new Date().getHours())
  check('首页存在', (await evaluate(`!!document.querySelector('[data-testid="wb-home"]')`)) === true)
  check('问候语 = 时段问候，「卖家朋友」', (await text('wb-hello')) === `${expectGreet}，卖家朋友`, `actual=${await text('wb-hello')}`)
  check('问候名在独立 span（达笔 hello-name 同款）', (await text('wb-hello-name')) === '卖家朋友')

  const list0 = (await accounts()) || []
  const act0 = list0.find((a) => a.active)
  check('active 账号存在且未登录', !!act0 && act0.loginState !== 'logged-in', `st=${act0 && act0.loginState}`)

  /* ---------- 造一个「非空白」标签页（data: URL，零网络），再注入合成登录 cookie ---------- */
  await click('wb-tab-add')
  await sleep(900)
  const tabInfo = (await tabs()).find((t) => t.active)
  check('已开出一个标签页', !!tabInfo, `url=${tabInfo && tabInfo.url}`)

  const tabTarget = await findTarget((x) => x.url === 'about:blank' && x.id !== main.id)
  const tabWs = await connect(tabTarget.webSocketDebuggerUrl)
  const tabCdp = client(tabWs)
  await tabCdp.send('Page.navigate', { url: 'data:text/html,<title>probe</title><h1>probe</h1>' })
  await sleep(600)
  check('标签页离开 about:blank（首页让位）', (await evaluate(`!!document.querySelector('[data-testid="wb-home"]')`)) === false,
    `tabs=${JSON.stringify((await tabs()).map((t) => t.url))}`)

  const setCookie = await tabCdp.send('Network.setCookie', {
    name: 'unb', value: '102', url: 'https://www.taobao.com'
  })
  check('合成 unb cookie 写入成功', setCookie?.result?.success === true, JSON.stringify(setCookie?.result || setCookie))

  const list1 = (await accounts()) || []
  const act1 = list1.find((a) => a.active)
  check('accounts() 判定为 logged-in', !!act1 && act1.loginState === 'logged-in', `st=${act1 && act1.loginState}`)

  /* ---------- 回首页 → 问候语显示登录账号名 ---------- */
  await click('wb-tab-home')
  const shown = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-hello-name"]'); return e ? e.textContent.trim() : null })()`, act0 ? act0.name : '默认店铺')
  check('登录后问候语显示账号名', shown === true, `actual=${await text('wb-hello')}`)
  check('问候语前缀仍是时段问候', String(await text('wb-hello')).startsWith(`${expectGreet}，`), `actual=${await text('wb-hello')}`)

  /* ---------- 退出（删 cookie）→ 回落「卖家朋友」 ---------- */
  const del = await tabCdp.send('Network.deleteCookies', { name: 'unb', url: 'https://www.taobao.com' })
  check('合成 cookie 删除调用成功', del && !del.error, JSON.stringify(del?.error || 'ok'))
  await tabCdp.send('Page.navigate', { url: 'data:text/html,<title>probe2</title><h1>probe2</h1>' })
  await sleep(500)
  const list2 = (await accounts()) || []
  const act2 = list2.find((a) => a.active)
  check('删 cookie 后判定回 logged-out', !!act2 && act2.loginState !== 'logged-in', `st=${act2 && act2.loginState}`)
  // 真实路径：从标签页回首页才刷新（等价用户「在标签页退出登录 → 点首页」）；先离首页再点首页
  await click(`wb-tab-${tabInfo.tabId}`)
  await sleep(400)
  await click('wb-tab-home')
  const back = await waitFor(`(() => { const e = document.querySelector('[data-testid="wb-hello-name"]'); return e ? e.textContent.trim() : null })()`, '卖家朋友')
  check('退出后回落「卖家朋友」', back === true, `actual=${await text('wb-hello')}`)

  console.log(`\n[phase102] ${pass} PASS / ${fail} FAIL`)
  stopSandboxInstance(inst.pid)
  process.exit(fail ? 1 : 0)
})().catch((e) => { console.error('e2e 崩溃：' + e.stack); if (inst) stopSandboxInstance(inst.pid); process.exit(2) })
// 第一百零三阶段 CDP 端到端（真机 GUI）· 【第一百二十六阶段入仓：tools/suites/phase103-e2e.cjs】
// 跑法：node tools/suites/phase103-e2e.cjs（自带独立沙箱实例：起在独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① 独立 Electron 实例（CDP 9235 + 独立 --user-data-dir 落 C:/Temp）→ profile 注册表与 persist 分区全隔离，不碰用户真实数据/登录态。
//   ② 登录态与昵称都用**合成 cookie** 注入（零真站网络请求）：
//      unb/sgcookie 走 url（domain=www.taobao.com，对齐 loginState 的读法），
//      tracknick/dnk 走 domain=.taobao.com（达笔 identity2 的域白名单只认 taobao.com 系）。
//   ③ 断言四支：未登录 → 无「登录账号」行；唯一昵称 → 显示；昵称候选不唯一 → **不猜**（行消失）；清 cookie → 回落。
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
const CDP_PORT = 9235
const USER_DATA_NAME = 'ph103-userdata'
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
  const main = await findTarget((x) => x.url.includes('out/renderer/index.html'))
  const ws = await connect(main.webSocketDebuggerUrl)
  const { evaluate } = client(ws)
  await sleep(1200)

  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  const accounts = () => evaluate(`(async () => (await window.ecclaw.host.accounts()))()`)
  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const waitFor = async (expr, expected, tries = 50) => {
    for (let i = 0; i < tries; i++) {
      if ((await evaluate(expr)) === expected) return true
      await sleep(150)
    }
    return false
  }
  /** 账号菜单开关一次并等它出现（每次点击都会重新拉 accounts()） */
  const openAccountMenu = async () => {
    const isOpen = await evaluate(`!!document.querySelector('[data-testid="wb-acct-menu"]')`)
    if (isOpen) { await click('wb-accounts'); await sleep(350) }
    await click('wb-accounts')
    return waitFor(`!!document.querySelector('[data-testid="wb-acct-menu"]')`, true, 40)
  }
  /** 账号行里的「登录账号」行文本（没有 → null） */
  const nickLine = (id) =>
    evaluate(`(() => { const e = document.querySelector('[data-testid="wb-acct-nick-${id}"]'); return e ? e.textContent.trim() : null })()`)

  /* ---------- 起点：未登录 → 没有「登录账号」行 ---------- */
  await click('act-desktop')
  await sleep(1000)
  check('工作台首页存在', (await evaluate(`!!document.querySelector('[data-testid="wb-home"]')`)) === true)

  const list0 = (await accounts()) || []
  const act0 = list0.find((a) => a.active)
  check('active 账号存在且未登录', !!act0 && act0.loginState !== 'logged-in', `st=${act0 && act0.loginState}`)
  check('未登录时 accounts() 不给 taobaoNick', !!act0 && act0.taobaoNick === undefined, `nick=${act0 && act0.taobaoNick}`)

  check('账号菜单可打开', (await openAccountMenu()) === true)
  check('未登录时没有「登录账号」行', (await nickLine(act0.id)) === null, `line=${await nickLine(act0.id)}`)

  /* ---------- 造一个非空白标签页（data: URL，零网络），再注入合成 cookie ---------- */
  await click('wb-tab-add')
  await sleep(900)
  const tabInfo = (await tabs()).find((t) => t.active)
  check('已开出一个标签页', !!tabInfo, `url=${tabInfo && tabInfo.url}`)

  const tabTarget = await findTarget((x) => x.url === 'about:blank' && x.id !== main.id)
  const tabWs = await connect(tabTarget.webSocketDebuggerUrl)
  const tabCdp = client(tabWs)
  await tabCdp.send('Page.navigate', { url: 'data:text/html,<title>probe</title><h1>probe</h1>' })
  await sleep(600)

  const setCookie = async (params) => {
    const r = await tabCdp.send('Network.setCookie', params)
    return r?.result?.success === true
  }
  const okUnb = await setCookie({ name: 'unb', value: '102', url: 'https://www.taobao.com' })
  const okSg = await setCookie({ name: 'sgcookie', value: 'synthetic', url: 'https://www.taobao.com' })
  const okNick = await setCookie({ name: 'tracknick', value: encodeURIComponent('小明'), domain: '.taobao.com', path: '/' })
  check('合成登录 cookie 写入成功', okUnb && okSg && okNick, `unb=${okUnb} sg=${okSg} nick=${okNick}`)

  const list1 = (await accounts()) || []
  const act1 = list1.find((a) => a.active)
  check('accounts() 判定为 logged-in', !!act1 && act1.loginState === 'logged-in', `st=${act1 && act1.loginState}`)
  check('accounts() 派生出淘宝昵称「小明」', !!act1 && act1.taobaoNick === '小明', `nick=${act1 && act1.taobaoNick}`)

  /* ---------- 账号卡片显示「登录账号：小明」 ---------- */
  check('重新打开账号菜单', (await openAccountMenu()) === true)
  check('账号行显示「登录账号：小明」', (await nickLine(act1.id)) === '登录账号：小明', `line=${await nickLine(act1.id)}`)

  /* ---------- 昵称候选不唯一 → 不猜（达笔 identity2 同款：nicks.length>1 认不出） ---------- */
  const okDnk = await setCookie({ name: 'dnk', value: encodeURIComponent('小红'), domain: '.taobao.com', path: '/' })
  check('第二个昵称 cookie 写入成功', okDnk)
  const list2 = (await accounts()) || []
  const act2 = list2.find((a) => a.active)
  check('昵称候选不唯一时不给 taobaoNick', !!act2 && act2.taobaoNick === undefined, `nick=${act2 && act2.taobaoNick}`)
  check('重新打开账号菜单', (await openAccountMenu()) === true)
  check('昵称认不出时没有「登录账号」行', (await nickLine(act2.id)) === null, `line=${await nickLine(act2.id)}`)

  /* ---------- 清 cookie → 回落 ---------- */
  const cleared = await tabCdp.send('Network.clearBrowserCookies')
  check('清 cookie 调用成功', cleared && !cleared.error, JSON.stringify(cleared?.error || 'ok'))
  await sleep(400)
  const list3 = (await accounts()) || []
  const act3 = list3.find((a) => a.active)
  check('清 cookie 后判定回未登录', !!act3 && act3.loginState !== 'logged-in', `st=${act3 && act3.loginState}`)
  check('清 cookie 后没有 taobaoNick', !!act3 && act3.taobaoNick === undefined, `nick=${act3 && act3.taobaoNick}`)
  check('重新打开账号菜单', (await openAccountMenu()) === true)
  check('清 cookie 后没有「登录账号」行', (await nickLine(act3.id)) === null, `line=${await nickLine(act3.id)}`)

  console.log(`\n[phase103] ${pass} PASS / ${fail} FAIL`)
  stopSandboxInstance(inst.pid)
  process.exit(fail ? 1 : 0)
})().catch((e) => { console.error('e2e 崩溃：' + e.stack); if (inst) stopSandboxInstance(inst.pid); process.exit(2) })

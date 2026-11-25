// 第九十九阶段 CDP 端到端（真机 GUI）· 【第一百二十六阶段入仓：tools/suites/phase99-e2e.cjs】
// 跑法：node tools/suites/phase99-e2e.cjs（自带独立沙箱实例：起在独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① **自带独立 Electron 实例**（CDP 9232 + 独立 --user-data-dir 落 C:/Temp）→ 不碰用户真实数据。
//   ② 真网络判据（承 phase83）：**只断言「有结果」**= 点按钮后 tabs() 里出现目标站点 URL 的标签页，
//      不依赖页面内容/登录态；断到就立刻关标签页。
//   ③ 既有按钮（千牛/淘宝）不回退；开后台**不改默认账号**（active 不变）。
//   ④ URL 映射 = 达笔 MERCHANT_BACKEND_URLS：sycm.taobao.com/portal/home.htm、one.alimama.com/index.html、dmp.taobao.com/index_new.html。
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
const CDP_PORT = 9232
const USER_DATA_NAME = 'ph99-userdata'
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
  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const accounts = () => evaluate(`(async () => (await window.ecclaw.host.accounts()))()`)

  /* ---------- 进工作台、展开账号菜单 ---------- */
  await click('act-desktop')
  await sleep(800)
  check('工作台有「账号」按钮', (await exists('wb-accounts')) === true)
  await click('wb-accounts')
  await sleep(600)
  check('账号菜单已展开', (await exists('wb-acct-menu')) === true)
  const accs = await accounts()
  check('账号清单非空', Array.isArray(accs) && accs.length >= 1, `count=${accs?.length}`)
  const builtin = (accs || []).find((a) => a.builtin) || (accs || [])[0]
  const id = builtin.id
  check('取到基准账号', Boolean(id), `id=${id} name=${builtin.name}`)

  /* ---------- 三个新入口存在 + 文案 ---------- */
  const EXPECT = [
    { key: 'sycm', label: '参谋', title: '在该账号的登录态里打开生意参谋', url: 'https://sycm.taobao.com/portal/home.htm', hostIn: 'sycm.taobao.com' },
    { key: 'alimama', label: '妈妈', title: '在该账号的登录态里打开阿里妈妈', url: 'https://one.alimama.com/index.html', hostIn: 'one.alimama.com' },
    { key: 'dmp', label: '达摩盘', title: '在该账号的登录态里打开达摩盘', url: 'https://dmp.taobao.com/index_new.html', hostIn: 'dmp.taobao.com' }
  ]
  for (const e of EXPECT) {
    const tid = `wb-acct-${e.key}-${id}`
    check(`账号行有「${e.label}」按钮（${tid}）`, (await exists(tid)) === true)
    const title = await evaluate(`(() => { const b = document.querySelector('[data-testid="${tid}"]'); return b ? b.title : null })()`)
    check(`「${e.label}」按钮 title 正确`, title === e.title, `title=${JSON.stringify(title)}`)
    const text = await evaluate(`(() => { const b = document.querySelector('[data-testid="${tid}"]'); return b ? b.textContent : null })()`)
    check(`「${e.label}」按钮文字=${e.label}`, text === e.label, `text=${JSON.stringify(text)}`)
  }
  /* ---------- 既有按钮不回退 ---------- */
  check('既有「千牛」按钮还在', (await exists(`wb-acct-qianniu-${id}`)) === true)
  check('既有「淘宝」按钮还在', (await exists(`wb-acct-taobao-${id}`)) === true)

  /* ---------- 逐个点开：只断言「有结果」（出现目标 URL 的标签页），随即关闭 ---------- */
  const acctBefore = JSON.stringify((await accounts()).map((a) => [a.id, a.active]))
  for (const e of EXPECT) {
    await click(`wb-acct-${e.key}-${id}`)
    let hit = null
    for (let i = 0; i < 40 && !hit; i++) {
      const list = await tabs()
      hit = (list || []).find((x) => typeof x.url === 'string' && x.url.includes(e.hostIn))
      if (!hit) await sleep(150)
    }
    check(`点「${e.label}」→ 标签页出现 ${e.hostIn}`, Boolean(hit), hit ? `url=${hit.url.slice(0, 90)}` : '超时未见目标站点')
    if (hit) {
      await evaluate(`(async () => { try { await window.ecclaw.host.closeTab(${hit.tabId}) } catch (e) {} return true })()`)
      await sleep(300)
    }
    const hint = await evaluate(`(() => { const el = document.querySelector('[data-testid="wb-acct-hint"]'); return el ? el.textContent : null })()`)
    check(`「${e.label}」无失败提示`, !hint || !String(hint).includes('打开失败'), `hint=${JSON.stringify(hint)}`)
  }

  /* ---------- 不改默认账号 ---------- */
  const acctAfter = JSON.stringify((await accounts()).map((a) => [a.id, a.active]))
  check('开后台不改默认账号（active 集合不变）', acctBefore === acctAfter)

  serverlessCleanup(inst, ws)
})().catch((e) => {
  console.error('e2e 崩溃：' + e.stack); if (inst) stopSandboxInstance(inst.pid)
  process.exit(1)
})

function serverlessCleanup(inst, ws) {
  try { ws.close() } catch { /* noop */ }
  stopSandboxInstance(inst.pid)
  console.log(`[*] SUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(fail ? 1 : 0)
}

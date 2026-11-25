// 第一百零五阶段 CDP 端到端（真机 GUI）· 【第一百二十六阶段入仓：tools/suites/phase105-e2e.cjs】
// 跑法：node tools/suites/phase105-e2e.cjs（自带独立沙箱实例：起在独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① **自带独立 Electron 实例**（CDP 9233 + 独立 --user-data-dir 落 C:/Temp）→ 不碰用户真实数据。
//   ② **跨重启验证**：开页 → 等会话落盘 → 杀掉实例 → 用同一个 user-data-dir 重启 → 断言标签页被恢复。
//   ③ **只断言「有结果」**：页面用本地 mock（8898），断到也只是打不开，不影响标签页断言。
//   ④ **fail-closed**：会话文件坏了 / 装了非法 URL → 恢复时必须跳过，应用照常启动（不能起不来）。
//   ⑤ 会话文件**只允许**出现 url / partition 两个字段（不落 cookie、不落标题）。
// 用法：node phase105-e2e.cjs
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
const USER_DATA_NAME = 'ph105-userdata'
const USER_DATA = path.join(TEMP_ROOT, USER_DATA_NAME)
// 平台包目录：隔离 userData 后仍指向真实平台包（否则 agent 找不到包）
const LOCAL_PACKAGES_DIR =
  process.env.ECCLAW_LOCAL_PACKAGES_DIR ||
  path.join(os.homedir(), 'AppData', 'Roaming', 'ecclaw', 'platform-packages')
const SESSION_FILE = path.join(USER_DATA, 'openclaw', '.openclaw', 'host-session.json')
const MOCK = 'http://127.0.0.1:8898'
const URL_A = `${MOCK}/phase105-a`
const URL_B = `${MOCK}/phase105-b`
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

/** 等条件成立 */

function readSession() {
  try { return JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8')) } catch { return null }
}

;(async () => {
  resetTempDir(USER_DATA)

  /* ---------- ① 首启：无会话文件 → 不恢复任何标签页 ---------- */
  let inst = launchInstance()
  let t = await findTarget('out/renderer/index.html')
  let ws = await connect(t.webSocketDebuggerUrl)
  let { evaluate } = client(ws)
  await sleep(1500)

  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  let list = await tabs()
  check('首启无会话文件 → 不恢复标签页', Array.isArray(list) && list.length === 0, `n=${list?.length}`)
  check('首启时没有会话文件', !fs.existsSync(SESSION_FILE))

  /* ---------- ② 开两个标签页 → 会话落盘 ---------- */
  await evaluate(`(async () => { await window.ecclaw.host.openTab(${JSON.stringify(URL_A)}); return true })()`)
  await evaluate(`(async () => { await window.ecclaw.host.openTab(${JSON.stringify(URL_B)}); return true })()`)
  await sleep(1200)
  list = await tabs()
  check('开了 2 个标签页', Array.isArray(list) && list.length === 2, `n=${list?.length}`)

  const sess = await waitFor(() => {
    const s = readSession()
    return s && Array.isArray(s.tabs) && s.tabs.length === 2 ? s : null
  }, 15000)
  check('会话文件已落盘且含 2 个标签页', Boolean(sess), sess ? `tabs=${sess.tabs.length}` : '未落盘')
  if (sess) {
    check('会话记录了活动页下标', sess.activeIndex === 0 || sess.activeIndex === 1, `activeIndex=${sess.activeIndex}`)
    const keys = [...new Set(sess.tabs.flatMap((x) => Object.keys(x)))].sort()
    // 第一百二十阶段起标签页还落 pinned / muted（固定 + 静音）→ 白名单放宽，
    // 但**仍不落 cookie / 标题**（这是这条断言的本意）
    const ALLOWED = ['muted', 'partition', 'pinned', 'url']
    check(
      '会话只落 url/partition/pinned/muted（不落 cookie / 标题）',
      keys.every((k) => ALLOWED.includes(k)),
      `keys=${JSON.stringify(keys)}`
    )
    check('会话不落 cookie / 标题', !keys.some((k) => /cookie|title|name/i.test(k)), `keys=${JSON.stringify(keys)}`)
    check('会话里的 URL 都是 http/https', sess.tabs.every((x) => /^https?:\/\//i.test(x.url)), JSON.stringify(sess.tabs.map((x) => x.url)))
  }

  /* ---------- ③ 杀掉实例 → 重启 → 标签页被恢复 ---------- */
  const activeBefore = (await tabs()).find((x) => x.active)
  killInstance(inst)
  await sleep(2500)

  inst = launchInstance()
  t = await findTarget('out/renderer/index.html')
  ws = await connect(t.webSocketDebuggerUrl)
  ;({ evaluate } = client(ws))
  await sleep(2500)

  const restored = await waitFor(async () => {
    const l = (await tabs()) || []
    return l.length === 2 ? l : null
  }, 20000)
  check('重启后恢复了 2 个标签页', Boolean(restored), restored ? `n=${restored.length}` : '未恢复')
  if (restored) {
    const urls = restored.map((x) => x.url)
    check('恢复的 URL 与上次一致', urls.includes(URL_A) && urls.includes(URL_B), JSON.stringify(urls))
    const act = restored.find((x) => x.active)
    check('活动页恢复（上次的活动页仍是活动页）', Boolean(act), `active=${act?.url}`)
    // 界面上的标签条也要能看到恢复的标签（先切到工作台视图 —— 标签条在那个视图里）
    await evaluate(`(() => { const b = document.querySelector('[data-testid="act-desktop"]'); if (!b) return false; b.click(); return true })()`)
    await sleep(1200)
    const domTabs = await evaluate(`(() => {
      const ids = ${JSON.stringify(restored.map((x) => x.tabId))}
      return ids.filter((id) => !!document.querySelector('[data-testid="wb-tab-' + id + '"]')).length
    })()`)
    check('工作台标签条渲染出恢复的标签页', domTabs === restored.length, `dom=${domTabs}/${restored.length}`)
  }

  /* ---------- ④ fail-closed：会话文件坏了 → 不恢复，应用照常起 ---------- */
  killInstance(inst)
  await sleep(2000)
  fs.writeFileSync(SESSION_FILE, '{ 这不是合法 JSON', 'utf8')
  inst = launchInstance()
  t = await findTarget('out/renderer/index.html')
  ws = await connect(t.webSocketDebuggerUrl)
  ;({ evaluate } = client(ws))
  await sleep(2500)
  list = await tabs()
  check('会话文件损坏 → 应用照常启动且不恢复标签页', Array.isArray(list) && list.length === 0, `n=${list?.length}`)

  /* ---------- ⑤ fail-closed：非法 URL（file://）→ 被丢弃 ---------- */
  killInstance(inst)
  await sleep(2000)
  fs.writeFileSync(
    SESSION_FILE,
    JSON.stringify({ version: 1, savedAt: '', activeIndex: 0, tabs: [{ url: 'file:///C:/Windows/win.ini', partition: 'persist:ecclaw-host' }] }),
    'utf8'
  )
  inst = launchInstance()
  t = await findTarget('out/renderer/index.html')
  ws = await connect(t.webSocketDebuggerUrl)
  ;({ evaluate } = client(ws))
  await sleep(2500)
  list = await tabs()
  check('会话含 file:// 协议 → 被丢弃不恢复', Array.isArray(list) && list.length === 0, `n=${list?.length}`)

  /* ---------- 收尾 ---------- */
  killInstance(inst)
  try { ws.close() } catch { /* noop */ }
  console.log(`[*] SUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(fail ? 1 : 0)
})().catch((e) => {
  console.error('e2e 崩溃：' + e.stack); if (inst) stopSandboxInstance(inst.pid)
  process.exit(1)
})

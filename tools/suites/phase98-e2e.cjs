// 第九十八阶段 CDP 端到端（真机 GUI）· 【第一百二十六阶段入仓：tools/suites/phase98-e2e.cjs】
// 跑法：node tools/suites/phase98-e2e.cjs（自带独立沙箱实例：起在独立虚拟桌面 + 不激活窗口 → 不抢用户前台）
// 口径：
//   ① **自带独立 Electron 实例**（独立 CDP 端口 9231 + 独立 --user-data-dir 落在 C:/Temp）
//      → 不碰用户真实文件库（跑批期别碰应用数据），也不与主实例抢 9223。
//   ② 核心链路：host.saveMarkdown() 返回文件条目；文件正文 = 达笔式文档头（标题/来源/保存时间/---）+ 结构保真正文。
//   ③ 同名递增不覆盖：同页存两次 → 第二次 -1.md，首份内容一字不变。
//   ④ 空页拒绝：报「没有要保存的 Markdown 内容」（不写空文件）。
//   ⑤ 界面：工作台「更多 → 存为 Markdown」与对话侧栏「存为 Markdown」都出提示。
//   ⑥ 文件库视图能看到新 .md，打开后是 Markdown 源码。
// 坑（承 phase95/96/97）：CDP send 一律加超时；导航断言轮询；输入要打到可见窗口；不碰淘宝真站。
const http = require('node:http')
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
const CDP_PORT = 9231
const USER_DATA_NAME = 'ph98-userdata'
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

/** 起一个独立实例（隔离 userData + 隔离 CDP 端口） */
const launchInstance = () =>
  launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: process.env.ECCLAW_DOWNLOADS_DIR || '',
    userDataDir: USER_DATA,
    localPackagesDir: LOCAL_PACKAGES_DIR
  })

;(async () => {
  /* ---------- 本地小站 ---------- */
  let PORT = 0
  const ROUTES = {
    '/structured': () => `<!doctype html><html><head><meta charset="utf-8"><title>PH98 结构页</title></head><body>
<h1>PH98-STRUCTURED</h1>
<p>段落含 <strong>PH98-BOLD</strong> 与 <a href="http://127.0.0.1:${PORT}/ext">PH98-LINK</a>。</p>
<ul><li>PH98-LI1</li><li>PH98-LI2</li></ul>
<table><thead><tr><th>PH98-TH1</th><th>PH98-TH2</th></tr></thead><tbody><tr><td>PH98-TD1</td><td>12345</td></tr></tbody></table>
<pre><code>PH98_CODE</code></pre>
<blockquote>PH98-QUOTE</blockquote></body></html>`,
    '/empty': () => `<!doctype html><html><head><meta charset="utf-8"><title>PH98 空页</title><style>.hide{display:none}</style></head><body><div class="hide">PH98-EMPTY-HIDDEN</div></body></html>`,
    '/ext': () => '<html><body>ext</body></html>'
  }
  const server = http.createServer((req, res) => {
    const p = req.url.split('?')[0]
    const maker = ROUTES[p]
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(maker ? maker() : 'not found')
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  PORT = server.address().port
  const U = (p) => `http://127.0.0.1:${PORT}${p}`

  /* ---------- 起独立实例 ---------- */
  resetTempDir(USER_DATA)
  inst = launchInstance()
  const t = await findTarget('out/renderer/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { evaluate } = client(ws)
  await sleep(1200)

  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const click = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)
  async function openAndWait(pathPart) {
    await evaluate(`(async () => { await window.ecclaw.host.openTab(${JSON.stringify(U(pathPart))}); return true })()`)
    for (let i = 0; i < 30; i++) {
      const list = await tabs()
      const hit = (list || []).find((x) => (x.url || '').includes(pathPart))
      if (hit && !hit.loading) return hit
      await sleep(400)
    }
    return null
  }
  const saveMd = () =>
    evaluate(`(async () => { try { return await window.ecclaw.host.saveMarkdown() } catch (e) { return { __err: String(e.message || e) } } })()`)
  const readFile = (p) =>
    evaluate(`(async () => { try { return await window.ecclaw.files.read(${JSON.stringify(p)}) } catch (e) { return '__ERR__' + String(e.message || e) } })()`)

  /* ---------- ② 核心链路：页面 → .md ---------- */
  const tabS = await openAndWait('/structured')
  if (!tabS) check('structured 页开出来了', false, 'openAndWait 超时')
  else {
    await evaluate(`(async () => { await window.ecclaw.host.switchTab(${tabS.tabId}); return true })()`)
    await sleep(900)
    const res = await saveMd()
    check('saveMarkdown 返回文件条目', Boolean(res) && !res.__err && res.file && typeof res.file.name === 'string', JSON.stringify(res).slice(0, 200))
    check('文件名取自页面标题', res && res.file && res.file.name === 'PH98 结构页.md', res && res.file && res.file.name)
    check('正文格式回报 markdown', res && res.format === 'markdown', res && res.format)
    check('落点在文件库 files 目录', res && res.file && res.file.path.includes('file-library') && res.file.path.includes('files') && res.file.path.endsWith('.md'), res && res.file && res.file.path)
    check('回报标题与地址', res && res.title === 'PH98 结构页' && res.url === U('/structured'), res && `${res.title} ${res.url}`)

    const content = (await readFile(res.file.path)) || ''
    check('文件头：标题行', content.startsWith('# PH98 结构页\n'), JSON.stringify(content.slice(0, 60)))
    check('文件头：来源行', content.includes(`**来源**：${U('/structured')}`), JSON.stringify(content.slice(0, 160)))
    check('文件头：保存时间行', /\*{2}保存时间\*{2}：\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(content), JSON.stringify(content.slice(0, 200)))
    check('文件头：分隔线', content.includes('\n\n---\n\n'), JSON.stringify(content.slice(0, 200)))
    check('正文保真：页面标题', content.includes('# PH98-STRUCTURED'))
    check('正文保真：管道表', content.includes('| PH98-TH1 | PH98-TH2 |') && content.includes('| PH98-TD1 | 12345 |'))
    check('正文保真：列表/加粗/链接/代码/引用',
      content.includes('- PH98-LI1') && content.includes('**PH98-BOLD**') &&
      content.includes('[PH98-LINK]') && content.includes('PH98_CODE') && content.includes('> PH98-QUOTE'))
    check('文件里没有 HTML 标签泄漏', !content.includes('<h1>') && !content.includes('<td>'))

    /* ---------- ③ 同名递增、不覆盖 ---------- */
    const res2 = await saveMd()
    check('同名递增为 -1.md', res2 && res2.file && res2.file.name === 'PH98 结构页-1.md', res2 && res2.file && res2.file.name)
    const first = (await readFile(res.file.path)) || ''
    check('首份文件内容未被覆盖', first === content)
    const second = (await readFile(res2.file.path)) || ''
    check('第二份内容正确', second.startsWith('# PH98 结构页') && second.includes('PH98-STRUCTURED'))

    /* ---------- ⑥ 文件库视图看得见新 .md ---------- */
    await click('act-files')
    await sleep(1200)
    const inList = await evaluate(`(() => { const t = Array.from(document.querySelectorAll('.list button.link')).map(e => e.textContent); return t })()`)
    check('文件库列表出现新 .md', Array.isArray(inList) && inList.includes('PH98 结构页.md') && inList.includes('PH98 结构页-1.md'), JSON.stringify(inList).slice(0, 240))
    const opened = await evaluate(`(() => { const b = Array.from(document.querySelectorAll('.list button.link')).find(e => e.textContent === 'PH98 结构页.md'); if (!b) return false; b.click(); return true })()`)
    check('点开文件库条目', opened === true)
    await sleep(1200)
    const shown = await evaluate(`(() => { const e = document.querySelector('.editor'); return e ? e.textContent : '' })()`)
    check('打开后看到 Markdown 源码', String(shown).includes('# PH98 结构页') && String(shown).includes('PH98-STRUCTURED'), JSON.stringify(String(shown).slice(0, 120)))
  }

  /* ---------- ④ 空页拒绝 ---------- */
  const tabE = await openAndWait('/empty')
  if (!tabE) check('empty 页开出来了', false)
  else {
    await evaluate(`(async () => { await window.ecclaw.host.switchTab(${tabE.tabId}); return true })()`)
    await sleep(700)
    const res = await saveMd()
    check('空页：报错而不是写空文件', Boolean(res) && typeof res.__err === 'string' && res.__err.includes('没有要保存的 Markdown 内容'), JSON.stringify(res).slice(0, 160))
  }

  /* ---------- ⑤ 界面入口 ---------- */
  // 先把活动页切回结构页（空页是上一步的活动页，界面保存要对着有正文的那页）
  if (tabS) {
    await evaluate(`(async () => { await window.ecclaw.host.switchTab(${tabS.tabId}); return true })()`)
    await sleep(900)
  }
  // 工作台：更多 → 存为 Markdown
  await click('act-desktop')
  await sleep(1200)
  await click('wb-more')
  await sleep(500)
  const menuHas = await evaluate(`!!document.querySelector('[data-testid="wb-menu-save-md"]')`)
  check('工作台菜单有「存为 Markdown」', menuHas === true)
  const clicked = await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-menu-save-md"]'); if (!b) return false; b.click(); return true })()`)
  check('点了工作台的存为 Markdown', clicked === true)
  await sleep(2500)
  const wbHint = await evaluate(`(() => { const e = document.querySelector('[data-testid="wb-url-hint"]'); return e ? e.textContent : null })()`)
  check('工作台提示已保存到文件库', Boolean(wbHint) && String(wbHint).includes('已保存到文件库'), `hint=${JSON.stringify(wbHint)}`)

  // 对话侧栏：存为 Markdown
  await click('act-chat')
  await sleep(1400)
  const sideExists = await evaluate(`!!document.querySelector('[data-testid="chat-side"]')`)
  if (!sideExists) { await click('chat-side-toggle'); await sleep(1200) }
  const sideBtn = await evaluate(`!!document.querySelector('[data-testid="chat-side-save-md"]')`)
  check('对话侧栏有「存为 Markdown」按钮', sideBtn === true)
  await click('chat-side-save-md')
  await sleep(2500)
  const sideHint = await evaluate(`(() => { const e = document.querySelector('[data-testid="chat-side-hint"]'); return e ? e.textContent : null })()`)
  check('侧栏提示已保存到文件库', Boolean(sideHint) && String(sideHint).includes('已保存到文件库'), `hint=${JSON.stringify(sideHint)}`)

  /* ---------- 清理 ---------- */
  for (const tb of [tabS, tabE]) {
    if (tb) {
      await evaluate(`(async () => { try { await window.ecclaw.host.closeTab(${tb.tabId}) } catch (e) {} return true })()`)
      await sleep(200)
    }
  }
  server.close()
  stopSandboxInstance(inst.pid)
  console.log(`[*] SUMMARY ${pass} PASS / ${fail} FAIL`)
  process.exit(fail ? 1 : 0)
})().catch((e) => {
  console.error('e2e 崩溃：' + e.stack); if (inst) stopSandboxInstance(inst.pid)
  process.exit(1)
})

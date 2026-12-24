// 第七十七阶段 CDP 断言：设置页接真数据 + 亮色主题
// 用法：node phase77-e2e.cjs          （主套件）
//       node phase77-e2e.cjs --boot   （重启后：首屏应停在默认工作区）
const fs = require('node:fs')
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const SETTINGS_FILE = require('node:path').join(require('../lib/suite-paths.cjs').USERDATA, 'ecclaw-settings.json')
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

/** 读落盘设置（等 IPC 写盘完成，最多重试 ~3s） */
async function readSettings(key, timeoutMs = 3000) {
  const deadline = Date.now() + timeoutMs
  let last = null
  while (Date.now() < deadline) {
    try {
      last = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'))
    } catch {
      last = null
    }
    if (last && last[key] !== undefined) return last
    await sleep(200)
  }
  return last
}

async function findTarget(substr) {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes(substr))
      if (t) return t
    } catch {}
    await sleep(400)
  }
  throw new Error(`CDP 目标未就绪：${substr}`)
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.onopen = () => resolve(ws)
    ws.onerror = (e) => reject(new Error(`ws error: ${e.message ?? 'unknown'}`))
  })
}

function client(ws) {
  let seq = 0
  const pending = new Map()
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
    }
  }
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = ++seq
      pending.set(id, resolve)
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (r.result?.exceptionDetails) {
      throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600))
    }
    return r.result?.result?.value
  }
  return { evaluate, send }
}

/** 进设置页并切到某个分类 */
const gotoSection = `(async (key) => {
  document.querySelector('[data-testid=act-settings]').click();
  await new Promise((r) => setTimeout(r, 500));
  const b = document.querySelector('[data-testid=set-nav-' + key + ']');
  if (!b) return false;
  b.click();
  await new Promise((r) => setTimeout(r, 400));
  return true;
})`

/** 改 React 受控 select（必须走原生 setter + change 事件） */
const setSelect = `(async (testid, value) => {
  const el = document.querySelector('[data-testid=' + testid + '] select');
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 700));
  return true;
})`

async function main() {
  const t = await findTarget('out/renderer/index.html')
  const c = client(await connect(t.webSocketDebuggerUrl))

  /* ---------- 0) 重启后首屏默认工作区 ---------- */
  if (process.argv.includes('--boot')) {
    const boot = await c.evaluate(`(() => {
      const active = document.querySelector('.act.active');
      return {
        id: active ? active.getAttribute('data-testid') : '',
        theme: document.documentElement.dataset.theme,
        bodyBg: getComputedStyle(document.body).backgroundColor,
        settingsVisible: !!document.querySelector('.settings')
      }
    })()`)
    check('重启后首屏停在默认工作区（act-models）', boot.id === 'act-models', `实际 ${boot.id}`)
    check('重启后首屏不是设置页', boot.settingsVisible === false)
    console.log(`\nsummary: PASS=${pass} FAIL=${fail}`)
    process.exit(fail === 0 ? 0 : 1)
  }

  /* ---------- 1) 设置页地标回归 ---------- */
  const set = await c.evaluate(`(async () => {
    // 复位（phase76 教训）：设置页的当前分类是组件内部 state，上轮停在哪个分类就会带着
    // 先回业务视图（组件卸载 → state 重置），再进设置页，保证落在「常规」
    const chat = document.querySelector('[data-testid=act-chat]');
    if (chat) { chat.click(); await new Promise((r) => setTimeout(r, 500)) }
    document.querySelector('[data-testid=act-settings]').click();
    await new Promise((r) => setTimeout(r, 700));
    const s = document.querySelector('.settings');
    return {
      visible: !!s && getComputedStyle(s).display !== 'none',
      si: document.querySelectorAll('.set-nav .si').length,
      sec: document.querySelectorAll('.set-nav .sec').length,
      labels: [...document.querySelectorAll('.set-nav .si')].map((e) => e.innerText.trim()),
      search: !!document.querySelector('[data-testid=set-search]'),
      title: (document.querySelector('[data-testid=set-title]') || {}).textContent || '',
      groups: document.querySelectorAll('.set-group').length
    };
  })()`)
  check('设置页可见', set.visible)
  check('设置页 7 个分类项（地标回归）', set.si === 7, `实际 ${set.si} · ${(set.labels || []).join('/')}`)
  check('设置页 3 个分组标题（地标回归）', set.sec === 3, `实际 ${set.sec}`)
  check('设置页搜索框仍在（地标回归）', set.search)
  check('设置页标题正确', set.title === '常规', set.title)

  /* ---------- 2) 常规页：默认工作区真控件 ---------- */
  await c.evaluate(`${gotoSection}('general')`)
  const general = await c.evaluate(`(() => {
    const ctl = document.querySelector('[data-testid=set-ctl-defaultView]');
    const sel = ctl ? ctl.querySelector('select') : null;
    return {
      hasCtl: !!ctl,
      options: sel ? [...sel.options].map((o) => o.value) : [],
      labels: sel ? [...sel.options].map((o) => o.textContent.trim()) : [],
      value: sel ? sel.value : '',
      placeholders: [...document.querySelectorAll('.placeholder')].map((p) => p.innerText.trim()),
      placeholderCount: document.querySelectorAll('.placeholder').length
    };
  })()`)
  check('常规页有「默认工作区」真控件', general.hasCtl)
  // C64（自动化脚本界面）：业务视图多了 'automation' ⇒ 8 → 9。
  // E6a（电商工具箱）：业务视图多了 'ecommerce' ⇒ 9 → 10。
  // 沿用第一百四十一阶段先例：项数随产品增长而变 ⇒ **只改断言，不回退产品**。
  check('默认工作区是 10 个业务视图（不含设置）',
    general.options.length === 10 && !general.options.includes('settings') && general.options.includes('ecommerce'),
    general.options.join(','))



  /* ---------- 3) 外观页：主题真控件 + 亮色 ---------- */
  await c.evaluate(`${gotoSection}('appearance')`)
  const themeBefore = await c.evaluate(`(() => ({
    hasCtl: !!document.querySelector('[data-testid=set-ctl-theme]'),
    value: (document.querySelector('[data-testid=set-ctl-theme] select') || {}).value || '',
    dataset: document.documentElement.dataset.theme,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    topbarBg: (() => { const t = document.querySelector('.topbar'); return t ? getComputedStyle(t).backgroundColor : '' })()
  }))()`)
  check('外观页有「主题」真控件', themeBefore.hasCtl)
  check('主题初始为深色', themeBefore.dataset === 'dark', `dataset=${themeBefore.dataset} body=${themeBefore.bodyBg}`)

  const switched = await c.evaluate(`${setSelect}('set-ctl-theme', 'light')`)
  check('主题下拉可切到 light', switched)
  const themeLight = await c.evaluate(`(() => ({
    dataset: document.documentElement.dataset.theme,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    topbarBg: (() => { const t = document.querySelector('.topbar'); return t ? getComputedStyle(t).backgroundColor : '' })(),
    selValue: (document.querySelector('[data-testid=set-ctl-theme] select') || {}).value || ''
  }))()`)
  check('切 light 后 data-theme=light', themeLight.dataset === 'light', `dataset=${themeLight.dataset}`)
  check('切 light 后 body 背景变白', themeLight.bodyBg === 'rgb(255, 255, 255)', themeLight.bodyBg)
  check('切 light 后顶栏底色同步（与标题栏覆盖色一致）', themeLight.topbarBg === 'rgb(248, 248, 248)', themeLight.topbarBg)

  const sLight = await readSettings('uiTheme')
  check('uiTheme 已落盘 = light', sLight && sLight.uiTheme === 'light', JSON.stringify(sLight && sLight.uiTheme))

  // 切回深色（不留污染）
  await c.evaluate(`${setSelect}('set-ctl-theme', 'dark')`)
  const themeDark = await c.evaluate(`(() => ({
    dataset: document.documentElement.dataset.theme,
    bodyBg: getComputedStyle(document.body).backgroundColor
  }))()`)
  check('切回 dark 生效', themeDark.dataset === 'dark' && themeDark.bodyBg === 'rgb(30, 30, 30)',
    `dataset=${themeDark.dataset} body=${themeDark.bodyBg}`)
  const sDark = await readSettings('uiTheme')
  check('uiTheme 已落盘 = dark', sDark && sDark.uiTheme === 'dark', JSON.stringify(sDark && sDark.uiTheme))

  /* ---------- 4) 默认工作区落盘 ---------- */
  await c.evaluate(`${gotoSection}('general')`)
  await c.evaluate(`${setSelect}('set-ctl-defaultView', 'models')`)
  const sView = await readSettings('uiDefaultView')
  check('uiDefaultView 已落盘 = models', sView && sView.uiDefaultView === 'models',
    JSON.stringify(sView && sView.uiDefaultView))

  /* ---------- 5) 宿主与护栏页 ---------- */
  await c.evaluate(`${gotoSection}('host')`)
  const host = await c.evaluate(`(() => {
    const sel = document.querySelector('[data-testid=set-ctl-writeMode] select');
    const trust = document.querySelector('[data-testid=set-ctl-siteTrust]');
    return {
      hasWriteMode: !!sel,
      guardValue: sel ? sel.value : '',
      guardOptions: sel ? [...sel.options].map((o) => o.value) : [],
      trustText: trust ? trust.innerText.replace(/\\s+/g, ' ').trim() : ''
    };
  })()`)
  check('宿主页有「写操作模式」真控件', host.hasWriteMode)
  check('写操作模式值 = ask（默认询问）', host.guardValue === 'ask', `实际 ${host.guardValue}`)
  check('写操作模式三档齐全',
    host.guardOptions.length === 3 && ['ask', 'allow', 'deny'].every((m) => host.guardOptions.includes(m)),
    host.guardOptions.join(','))
  check('宿主页有「站点信任」只读列表', host.trustText.includes('已持久化信任'), host.trustText)

  /* ---------- 6) 版本与诊断页 ---------- */
  await c.evaluate(`${gotoSection}('about')`)
  const about = await c.evaluate(`(() => ({
    version: (document.querySelector('[data-testid=set-ctl-version]') || {}).innerText?.replace(/\\s+/g, ' ').trim() || '',
    kernel: (document.querySelector('[data-testid=set-ctl-kernel]') || {}).innerText?.replace(/\\s+/g, ' ').trim() || '',
    placeholders: document.querySelectorAll('.placeholder').length
  }))()`)
  check('版本信息显示 v0.2.0', about.version.includes('v0.2.0'), about.version)
  check('内核状态可见', /内核(已启动|未启动)/.test(about.kernel), about.kernel)
  // 第八十阶段起「诊断导出」已接真数据 → 关于页不再有占位分组（断言随产品更新，不回退产品）
  check('关于页无未接入占位（诊断导出已接真数据）', about.placeholders === 0, `${about.placeholders} 个`)

  /* ---------- 7) 无原生标题栏（换主题不破坏外壳） ---------- */
  const win = await c.evaluate(`({ inner: window.innerHeight, outer: window.outerHeight })`)
  check('无原生标题栏（innerHeight ≥ outerHeight − 16）',
    win.inner >= win.outer - 16, `inner=${win.inner} outer=${win.outer} 差 ${win.outer - win.inner}`)

  /* ---------- 第八十六阶段配套补丁：外观分类也接真控件 → 诚实占位归零 ---------- */
  await c.evaluate(`(async () => {
    const nav = document.querySelector('[data-testid=set-nav-appearance]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 600));
    return true;
  })()`)
  const appPh = await c.evaluate(`(() => ({
    count: document.querySelectorAll('.placeholder').length,
    texts: [...document.querySelectorAll('.placeholder')].map((p) => p.innerText.trim())
  }))()`)
  check('全站零占位（外观分类 font / density 也接了真控件）', appPh.count === 0, `placeholders=${appPh.count}`)
  check(
    '外观分类已无占位文案（font / density 也接真控件）',
    appPh.count === 0 && appPh.texts.length === 0,
    `placeholders=${appPh.count}`
  )
  await c.evaluate(`(async () => {
    const nav = document.querySelector('[data-testid=set-nav-general]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 600));
    return true;
  })()`)
  console.log(`\nsummary: PASS=${pass} FAIL=${fail}`)
  process.exit(fail === 0 ? 0 : 1)
}

main().catch((e) => {
  console.error('CDP 断言失败：', e.message)
  console.log(`\nsummary: PASS=${pass} FAIL=${fail}`)
  process.exit(1)
})

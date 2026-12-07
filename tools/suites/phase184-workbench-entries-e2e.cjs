// 第一百八十四阶段 · C38 环 4：可编辑工作台与新标签页应用列表（离线夹具，不联网）
//
// 口径（对齐 stage-1-inventory §3.3 与 R5）：
//   ① 内置磁贴仍在（回归）；按「编辑」出现可增删改排序控件
//   ② 新增 website 条目 ⇒ 磁贴出现、favicon 运行时加载；上移后顺序即数组序
//   ③ 重启（同 user-data-dir 再起一个实例）后顺序不变
//   ④ 负例：名称 81 / ftp / 空白 / 反斜杠 / 编码后 >8192 ⇒ 拒保存且条目数不变
//   ⑤ 满 500 条后再加 ⇒ 「最多添加 500 个入口」
//   ⑥ 落盘坏数据 / 重复 id ⇒ 回落内置磁贴（不白屏、不半加载）
//   ⑦ favicon 取不到 ⇒ 回落首字字形（无第三方素材）
//   ⑧ 远程插件应用区显示「未接线」，且没有任何伪造条目
//
// 本套件自带沙箱实例（独立 user-data-dir + CDP 9247），只读应用公开 API，不写工作树。
const http = require('node:http')
const path = require('node:path')
const os = require('node:os')
const {
  TEMP_ROOT,
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxPort,
  resetTempDir
} = require('../lib/launch-sandbox-instance.cjs')

const PORT = Number(process.env.ECCLAW_CDP_PORT || 9247)
const USER_DATA = path.join(TEMP_ROOT, 'ph184-userdata')
const LOCAL_PACKAGES =
  process.env.ECCLAW_LOCAL_PACKAGES_DIR ||
  path.join(os.homedir(), 'AppData', 'Roaming', 'ecclaw', 'platform-packages')
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZQmcAAAAASUVORK5CYII=',
  'base64'
)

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
    if (pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
    }
  }
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = ++seq
      const to = setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id)
          resolve({ __timeout: true, method })
        }
      }, 20000)
      pending.set(id, (m) => {
        clearTimeout(to)
        resolve(m)
      })
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    })
    if (r && r.__timeout) return { __timeout: true }
    if (r?.result?.exceptionDetails) {
      throw new Error('eval 异常: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    }
    return r?.result?.result?.value
  }
  return { send, evaluate }
}

;(async () => {
  // 夹具 HTTP：/favicon.ico 给 1×1 PNG，其余路径给普通页面
  const server = http.createServer((req, res) => {
    const url = (req.url || '/').split('?')[0]
    if (url === '/favicon.ico') {
      res.writeHead(200, { 'Content-Type': 'image/png', 'Content-Length': PNG_1X1.length })
      res.end(PNG_1X1)
      return
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end('<!doctype html><html><head><title>ph184</title></head><body>ok</body></html>')
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const base = 'http://127.0.0.1:' + server.address().port

  let inst = null
  let ws = null
  let evaluate = null

  async function connectApp() {
    const t = await waitForCdpTarget(PORT, 'out/renderer/index.html')
    ws = await connect(t.webSocketDebuggerUrl)
    evaluate = client(ws).evaluate
    await sleep(500)
  }

  async function reloadApp() {
    try {
      await evaluate('location.reload(); true')
    } catch {
      /* reload 时上下文可能先失效 */
    }
    if (ws) {
      try {
        ws.close()
      } catch {
        /* ignore */
      }
    }
    await sleep(1200)
    await connectApp()
  }

  async function openWorkbench() {
    await evaluate(
      `(() => { const b = document.querySelector('[data-testid="act-desktop"]'); if (b) b.click(); return true })()`
    )
    await sleep(600)
  }

  async function waitFor(expression, timeoutMs = 15000, step = 250) {
    const end = Date.now() + timeoutMs
    let last = null
    while (Date.now() < end) {
      last = await evaluate(expression)
      if (last) return last
      await sleep(step)
    }
    return last
  }

  const setInput = (sel, value) =>
    evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(sel)})
      if (!el) return false
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
      setter.call(el, ${JSON.stringify(value)})
      el.dispatchEvent(new Event('input', { bubbles: true }))
      return true
    })()`)

  const toggleEdit = () =>
    evaluate(
      `(() => { const b = document.querySelector('[data-testid="wb-edit-toggle"]'); if (!b) return false; b.click(); return true })()`
    )

  const openAdd = () =>
    evaluate(
      `(() => { const b = document.querySelector('[data-testid="wb-add-entry"]'); if (!b) return false; b.click(); return true })()`
    )

  const saveEntry = () =>
    evaluate(
      `(() => { const b = document.querySelector('[data-testid="wb-entry-save"]'); if (!b) return false; b.click(); return true })()`
    )

  const fillAndSave = async (name, url) => {
    await openAdd()
    await sleep(120)
    await setInput('[data-testid="wb-entry-name"]', name)
    await setInput('[data-testid="wb-entry-url"]', url)
    await saveEntry()
    await sleep(300)
  }

  const siteNames = () =>
    evaluate(
      `Array.from(document.querySelectorAll('[data-testid="wb-tiles"] [data-kind="website"] .wb-tile-name')).map((e) => e.textContent)`
    )

  const siteCount = () =>
    evaluate(`document.querySelectorAll('[data-testid="wb-tiles"] [data-kind="website"]').length`)

  const formError = () =>
    evaluate(
      `(() => { const e = document.querySelector('[data-testid="wb-entry-error"]'); return e ? e.textContent : '' })()`
    )

  const setEntries = (list) =>
    evaluate(`window.ecclaw.settings.set({ browserWorkbenchEntries: ${JSON.stringify(list)} })`)

  try {
    resetTempDir(USER_DATA)
    inst = launchSandboxInstance({
      port: PORT,
      desktopName: 'ecclaw-t' + PORT,
      userDataDir: USER_DATA,
      localPackagesDir: LOCAL_PACKAGES
    })
    await connectApp()
    await openWorkbench()

    /* ---------- ① 内置磁贴仍在；编辑态控件出现 ---------- */
    const builtinOk = await evaluate(
      `!!document.querySelector('[data-testid="wb-tile-taobao"]') && !!document.querySelector('[data-testid="wb-tile-canvas"]')`
    )
    check('内置磁贴仍在（淘宝 + 画布）', builtinOk === true)
    await toggleEdit()
    const addBtn = await waitFor(`!!document.querySelector('[data-testid="wb-add-entry"]')`, 5000)
    check('编辑态出现「添加入口」', addBtn === true)

    /* ---------- ② 新增两条 + favicon + 排序 ---------- */
    await fillAndSave('乙站', base + '/b')
    await fillAndSave('甲站', base + '/a')
    await sleep(300)
    check('新增两条 website 条目', (await siteCount()) === 2, 'count=' + (await siteCount()))
    // 渲染侧 CSP 为 `img-src 'self' data: https:`，离线夹具是 http://127.0.0.1 ⇒
    // 位图加载被 CSP 拦下（生产 https favicon 不受影响）。此处只断言运行时 favicon 地址
    // 接线正确、不打包任何第三方素材；取不到图的回落路径由 ⑦ 单独断言。
    const favSrc = await waitFor(
      `(() => {
        const img = document.querySelector('[data-testid="wb-tile-favicon-website:entry"]')
        return img ? img.getAttribute('src') : null
      })()`,
      8000
    )
    check('favicon 运行时地址接线正确（站点 host /favicon.ico）', favSrc === base + '/favicon.ico', 'src=' + favSrc)

    const ids = await evaluate(
      `Array.from(document.querySelectorAll('[data-testid="wb-tiles"] [data-kind="website"]')).map((e) => e.getAttribute('data-testid').slice('wb-tile-'.length))`
    )
    check('条目 id 形如 website:*', Array.isArray(ids) && ids.every((id) => /^website:/.test(id)), JSON.stringify(ids))
    const secondId = ids && ids[1]
    await evaluate(
      `(() => { const b = document.querySelector('[data-testid="wb-entry-up-${secondId}"]'); if (b) b.click(); return true })()`
    )
    await sleep(250)
    check(
      '上移后顺序为 甲站 → 乙站',
      JSON.stringify(await siteNames()) === JSON.stringify(['甲站', '乙站']),
      JSON.stringify(await siteNames())
    )

    /* ---------- ③ 同一实例重载后顺序不变 ---------- */
    await reloadApp()
    await openWorkbench()
    check(
      '重载后顺序保持 甲站 → 乙站',
      JSON.stringify(await siteNames()) === JSON.stringify(['甲站', '乙站']),
      JSON.stringify(await siteNames())
    )
    await toggleEdit()
    await sleep(200)

    /* ---------- ④ 负例：非法输入全部拒绝，条目数不变 ---------- */
    const before = await siteCount()
    const negatives = [
      ['名称 81 字', '长'.repeat(81), base + '/x', '80'],
      ['ftp 协议', 'ftp站', 'ftp://example.com/x', 'http'],
      ['网址含空白', '空白站', 'http://example.com/a b', '空白'],
      ['网址含反斜杠', '反斜杠站', 'http://example.com\\x', '反斜杠'],
      ['网址编码后 > 8192', '超长站', base + '/x?q=' + 'a'.repeat(9000), '8192']
    ]
    for (const [label, name, url, keyword] of negatives) {
      await fillAndSave(name, url)
      const err = String(await formError())
      check(`负例拒绝：${label}`, err.includes(keyword), 'err=' + err.slice(0, 80))
      check(`负例不改条目数：${label}`, (await siteCount()) === before, 'count=' + (await siteCount()))
    }

    /* ---------- ⑤ 满 500 条 ⇒ 容量文案 ---------- */
    const cap = []
    for (let i = 0; i < 500; i++) {
      cap.push({ id: 'website:cap-' + i, name: 'cap ' + i, target: { kind: 'website', url: 'https://example.com/' + i } })
    }
    await setEntries(cap)
    await reloadApp()
    await openWorkbench()
    await waitFor(`document.querySelectorAll('[data-testid="wb-tiles"] [data-kind="website"]').length === 500`, 20000)
    check('500 条全部渲染（容量边界输入）', (await siteCount()) === 500, 'count=' + (await siteCount()))
    await toggleEdit()
    await sleep(150)
    await fillAndSave('第 501 条', base + '/overflow')
    const capErr = String(await formError())
    check('第 501 条被拒并提示容量文案', capErr.includes('最多添加 500 个入口'), 'err=' + capErr.slice(0, 80))
    check('第 501 条未写入（仍为 500）', (await siteCount()) === 500)

    /* ---------- ⑥ 坏数据 / 重复 id ⇒ 回落内置 ---------- */
    await setEntries({ broken: true })
    await reloadApp()
    await openWorkbench()
    check('坏数据：内置磁贴仍在（不白屏）', (await evaluate(`!!document.querySelector('[data-testid="wb-tile-taobao"]')`)) === true)
    check('坏数据：零用户条目（不半加载）', (await siteCount()) === 0)

    const dup = [
      { id: 'website:dup', name: '重复 A', target: { kind: 'website', url: base + '/d1' } },
      { id: 'website:dup', name: '重复 B', target: { kind: 'website', url: base + '/d2' } }
    ]
    await setEntries(dup)
    await reloadApp()
    await openWorkbench()
    check('重复 id：整体回落（零用户条目）', (await siteCount()) === 0)

    /* ---------- ⑦ favicon 取不到 ⇒ 首字字形 ---------- */
    await setEntries([
      { id: 'website:no-fav', name: '无图标站', target: { kind: 'website', url: 'http://127.0.0.1:1/page' } }
    ])
    await reloadApp()
    await openWorkbench()
    const fallback = await waitFor(
      `(() => {
        const span = document.querySelector('[data-testid="wb-tile-glyph-website:no-fav"]')
        if (!span) return null
        const img = document.querySelector('[data-testid="wb-tile-favicon-website:no-fav"]')
        return span.style.display === 'flex' && span.textContent.trim().length > 0 && (!img || img.style.display === 'none')
          ? span.textContent.trim()
          : null
      })()`,
      10000
    )
    check('favicon 失败回落首字字形', fallback === '无', 'glyph=' + fallback)

    /* ---------- ⑧ 远程插件应用区：未接线、无伪造条目 ---------- */
    const appsText = await evaluate(
      `(() => { const e = document.querySelector('[data-testid="wb-apps"]'); return e ? e.textContent : '' })()`
    )
    const fakeApps = await evaluate(
      `(() => { const e = document.querySelector('[data-testid="wb-apps"]'); return e ? e.querySelectorAll('.wb-tile').length : -1 })()`
    )
    check('远程插件应用区显示「未接线」', String(appsText).includes('未接线'), String(appsText).slice(0, 80))
    check('远程插件应用区没有任何伪造条目', fakeApps === 0, 'tiles=' + fakeApps)

    /* ---------- ⑨ 真重启（同 user-data-dir）后顺序不变 ---------- */
    await setEntries([
      { id: 'website:entry', name: '乙站', target: { kind: 'website', url: base + '/b' } },
      { id: 'website:entry-2', name: '甲站', target: { kind: 'website', url: base + '/a' } }
    ])
    await sleep(400)
    if (ws) {
      try {
        ws.close()
      } catch {
        /* ignore */
      }
    }
    stopSandboxPort(PORT)
    await sleep(1200)
    inst = launchSandboxInstance({
      port: PORT,
      desktopName: 'ecclaw-t' + PORT,
      userDataDir: USER_DATA,
      localPackagesDir: LOCAL_PACKAGES
    })
    await connectApp()
    await openWorkbench()
    await waitFor(`document.querySelectorAll('[data-testid="wb-tiles"] [data-kind="website"]').length === 2`, 15000)
    check(
      '重启后顺序保持 乙站 → 甲站',
      JSON.stringify(await siteNames()) === JSON.stringify(['乙站', '甲站']),
      JSON.stringify(await siteNames())
    )
  } finally {
    try {
      if (evaluate) await setEntries([])
    } catch {
      /* ignore */
    }
    if (ws) {
      try {
        ws.close()
      } catch {
        /* ignore */
      }
    }
    try {
      stopSandboxPort(PORT)
    } catch {
      /* ignore */
    }
    try {
      server.close()
    } catch {
      /* ignore */
    }
  }

  console.log(`\n[phase184] RESULT pass=${pass} fail=${fail}`)
  process.exit(fail === 0 ? 0 : 1)
})().catch((err) => {
  console.error('[phase184] ERROR', err && err.message ? err.message : err)
  process.exit(1)
})
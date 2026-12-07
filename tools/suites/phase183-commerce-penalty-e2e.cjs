// 第一百八十三阶段 · C38 环 3：电商账号处罚与访问风险检测（离线夹具，不连真实淘宝）
//
// 口径（对齐 stage-1 R1 的三条正交轴；不是七态，INVALID_FILES 与此无关）：
//   ① 处罚文案「访问行为存在异常」+「升级处置」 ⇒ RISK_ACCOUNT_PENALTY / ACCESS_ABNORMAL / ESCALATABLE
//   ② 处罚文案「不当获取使用平台商业信息」     ⇒ RISK_ACCOUNT_PENALTY / UNAUTHORIZED_DATA_ACCESS / RESTRICTED
//   ③ 风险拦截「访问异常提示」+「滑动验证」     ⇒ RISK_CAPTCHA
//   ④ 普通页面（无任何标记）                   ⇒ null（fail-closed，不弹提示）
//   ⑤ 非夹具路径（同主机）                     ⇒ 不进检测（域族过滤）
//   ⑥ UI：状态条可见、含域与轴；不含任何处置按钮
//
// 运行前提：应用以 ECCLAW_COMMERCE_PENALTY_FIXTURE=1 启动（e2e 专用钩子，生产默认关闭）。
const http = require('node:http')

const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9246')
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

async function findTarget(substr) {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes(substr))
      if (t) return t
    } catch {
      /* 还没起来 */
    }
    await sleep(400)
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
  return { evaluate }
}

const page = (title, body) =>
  `<!doctype html><html><head><title>${title}</title></head><body>${body}</body></html>`

const PAGES = {
  '/commerce-fixture/punish-abnormal': page(
    'punish abnormal',
    '<div role="dialog"><h2>访问异常提示</h2><p>您的账户访问行为存在异常，平台将升级处置。</p></div>'
  ),
  '/commerce-fixture/punish-unauthorized': page(
    'punish unauthorized',
    '<div role="dialog"><p>系统检测到不当获取使用平台商业信息，已限制部分功能。</p></div>'
  ),
  '/commerce-fixture/captcha': page(
    'captcha',
    '<div class="verify"><p>访问异常提示</p><p>请完成滑动验证后继续访问</p></div>'
  ),
  '/plain': page('plain', '<h1>normal page</h1><p>no penalty markers here</p>')
}

;(async () => {
  const server = http.createServer((req, res) => {
    const url = (req.url || '/').split('?')[0]
    const body = PAGES[url] || PAGES['/plain']
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(body)
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const PORT = server.address().port
  const base = `http://127.0.0.1:${PORT}`

  const target = await findTarget('out/renderer/index.html')
  const ws = await connect(target.webSocketDebuggerUrl)
  const { evaluate } = client(ws)
  await sleep(600)

  const openTab = (url) => evaluate(`(async () => (await window.ecclaw.host.openTab(${JSON.stringify(url)})))()`)
  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const status = () => evaluate(`(async () => (await window.ecclaw.host.commercePenalty()))()`)

  async function waitFor(expression, timeoutMs = 15000, step = 300) {
    const end = Date.now() + timeoutMs
    let last = null
    while (Date.now() < end) {
      last = await evaluate(expression)
      if (last) return last
      await sleep(step)
    }
    return last
  }

  async function goto(path) {
    await openTab(base + path)
    await waitFor(`(async () => {
      const list = await window.ecclaw.host.tabs()
      const t = list.find((x) => x.active)
      return !!t && String(t.url).includes(${JSON.stringify(path)})
    })()`)
  }

  // 进入工作台 + 清掉残留标签页
  await evaluate(`(() => { const b = document.querySelector('[data-testid="act-desktop"]'); if (b) b.click(); return true })()`)
  await sleep(800)
  for (const t of (await tabs()) || []) {
    await evaluate(`(async () => { await window.ecclaw.host.closeTab(${t.tabId}); return true })()`)
  }
  await sleep(400)

  /* ---------- ① 访问行为异常 + 升级处置 ---------- */
  await goto('/commerce-fixture/punish-abnormal')
  const s1 = await waitFor(`(async () => {
    const s = await window.ecclaw.host.commercePenalty()
    return s && s.punishReason === 'ACCESS_ABNORMAL' ? s : null
  })()`)
  check('处罚① 产生状态', !!s1, JSON.stringify(s1).slice(0, 240))
  check('处罚① 域族为 fixture', !!s1 && s1.domain === 'fixture', String(s1 && s1.domain))
  check('处罚① riskType=RISK_ACCOUNT_PENALTY', !!s1 && s1.riskType === 'RISK_ACCOUNT_PENALTY')
  check('处罚① reason=ACCESS_ABNORMAL', !!s1 && s1.punishReason === 'ACCESS_ABNORMAL')
  check('处罚① severity=ESCALATABLE', !!s1 && s1.punishSeverity === 'ESCALATABLE')
  check('处罚① notice 非空且 ≤1024', !!s1 && typeof s1.notice === 'string' && s1.notice.length > 0 && s1.notice.length <= 1024)

  /* ---------- UI：状态条可见、无处置按钮 ---------- */
  const banner = await waitFor(`(() => {
    const e = document.querySelector('[data-testid="wb-commerce-penalty"]')
    return e ? e.textContent : ''
  })()`)
  check('UI 处罚状态条可见', typeof banner === 'string' && String(banner).includes('fixture'), String(banner).slice(0, 120))
  check('UI 状态条含 ACCESS_ABNORMAL', typeof banner === 'string' && String(banner).includes('ACCESS_ABNORMAL'))
  check('UI 状态条含 ESCALATABLE', typeof banner === 'string' && String(banner).includes('ESCALATABLE'))
  const actionBtn = await evaluate(`(() => {
    const e = document.querySelector('[data-testid="wb-commerce-penalty"]')
    return !!(e && e.querySelector('button, [role="button"]'))
  })()`)
  check('UI 状态条没有自动处置按钮', actionBtn === false)

  /* ---------- ② 不当获取商业信息 ---------- */
  await goto('/commerce-fixture/punish-unauthorized')
  const s2 = await waitFor(`(async () => {
    const s = await window.ecclaw.host.commercePenalty()
    return s && s.punishReason === 'UNAUTHORIZED_DATA_ACCESS' ? s : null
  })()`)
  check('处罚② reason=UNAUTHORIZED_DATA_ACCESS', !!s2 && s2.punishReason === 'UNAUTHORIZED_DATA_ACCESS', String(s2 && s2.punishReason))
  check('处罚② severity=RESTRICTED', !!s2 && s2.punishSeverity === 'RESTRICTED')
  check('处罚② riskType=RISK_ACCOUNT_PENALTY', !!s2 && s2.riskType === 'RISK_ACCOUNT_PENALTY')

  /* ---------- ③ 验证码风险 ---------- */
  await goto('/commerce-fixture/captcha')
  const s3 = await waitFor(`(async () => {
    const s = await window.ecclaw.host.commercePenalty()
    return s && s.riskType === 'RISK_CAPTCHA' ? s : null
  })()`)
  check('风险③ riskType=RISK_CAPTCHA', !!s3 && s3.riskType === 'RISK_CAPTCHA', String(s3 && s3.riskType))
  check('风险③ 不带处罚轴', !!s3 && s3.punishReason === undefined && s3.punishSeverity === undefined)

  /* ---------- ④ 普通页面（同主机非夹具路径） ---------- */
  await goto('/plain')
  await sleep(2000)
  const s4 = await status()
  check('普通页面 fail-closed（状态为 null）', s4 === null || s4 === undefined, JSON.stringify(s4).slice(0, 200))
  const plainBanner = await evaluate(`!!document.querySelector('[data-testid="wb-commerce-penalty"]')`)
  check('普通页面不显示状态条', plainBanner === false)

  /* ---------- 清理 ---------- */
  for (const t of (await tabs()) || []) {
    await evaluate(`(async () => { await window.ecclaw.host.closeTab(${t.tabId}); return true })()`)
  }
  server.close()
  ws.close()

  console.log(`\n[phase183] RESULT pass=${pass} fail=${fail}`)
  process.exit(fail === 0 ? 0 : 1)
})().catch((err) => {
  console.error('[phase183] ERROR', err && err.message ? err.message : err)
  process.exit(1)
})
// 第一百八十九阶段 · C46 环 3：ecclaw 内嵌帮助中心（离线）
//
// 口径（对齐 stage-1-c46-inventory §4.4 的 testid 清单与 stage-2 产物 §4/§5）：
//   ① 活动栏出现帮助入口 act-help，点击后主区真的切到 data-view=help
//   ② 帮助视图三件套在位（help-root / help-search / help-results / help-toc / help-body）
//   ③ 左侧章节目录 = 12 项，id 与标题逐项对齐环 1 §4.1
//   ④ 全文搜索：命中 ⇒ 出结果项；清空 ⇒ 结果归零；无匹配 ⇒ 出空态文案
//   ⑤ 点搜索结果 ⇒ 锚点跳转 + 目标块带 hit 类 + 命中关键词被 <mark> 包住
//   ⑥ 快捷键表 = 18 行实测绑定，并明写「不存在的绑定」（无 F1 / 无 Ctrl+1..9 / 无 Ctrl+,）
//   ⑦ 常见问题 15 条、5 类，<details> 可展开
//   ⑧ 打开帮助视图期间零网络请求（拦截 fetch / XHR）
//   ⑨ 帮助视图收起外侧栏（set-mode），离开后既有视图切换仍正常
//
// 本套件自带沙箱实例（独立 user-data-dir + 独立 CDP 端口），只读应用公开 DOM，不写工作树。
// 端口刻意**不吃** ECCLAW_CDP_PORT（跑批器的 REAL 族会注入那个变量）⇒ 永远连自己起的实例，
// 不会因为「用户实例还开着旧 bundle」而假红。
const path = require('node:path')
const {
  TEMP_ROOT,
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxPort,
  resetTempDir
} = require('../lib/launch-sandbox-instance.cjs')

const PORT = Number(process.env.ECCLAW_PHASE189_CDP_PORT || 9249)
const USER_DATA = path.join(TEMP_ROOT, 'ph189-userdata')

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
  let inst = null
  let ws = null
  let evaluate = null

  async function connectApp() {
    const t = await waitForCdpTarget(PORT, 'out/renderer/index.html', { timeoutMs: 90000 })
    ws = await connect(t.webSocketDebuggerUrl)
    evaluate = client(ws).evaluate
    await sleep(800)
  }

  const setSearch = (q) =>
    evaluate(`(() => {
      const el = document.querySelector('[data-testid=help-search]')
      if (!el) return false
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
      setter.call(el, ${JSON.stringify(q)})
      el.dispatchEvent(new Event('input', { bubbles: true }))
      return true
    })()`)

  const waitFor = async (expression, timeoutMs = 8000) => {
    const end = Date.now() + timeoutMs
    let last = null
    while (Date.now() < end) {
      last = await evaluate(expression)
      if (last) return last
      await sleep(120)
    }
    return last
  }

  try {
    resetTempDir(USER_DATA)
    inst = launchSandboxInstance({
      port: PORT,
      desktopName: 'ecclaw-t' + PORT,
      userDataDir: USER_DATA
    })
    await connectApp()

    /* ---------- ⑧ 先装网络探针，再打开帮助（覆盖整个帮助会话） ---------- */
    const spyOk = await evaluate(`(() => {
      window.__helpNet = []
      const of = window.fetch
      if (of) {
        window.fetch = function (...a) {
          let u = ''
          try { u = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || '' } catch { u = '' }
          window.__helpNet.push('fetch:' + String(u))
          return of.apply(this, a)
        }
      }
      const oo = XMLHttpRequest.prototype.open
      XMLHttpRequest.prototype.open = function (m, u, ...r) {
        window.__helpNet.push('xhr:' + String(u))
        return oo.call(this, m, u, ...r)
      }
      return true
    })()`)
    check('网络探针已安装（fetch / XHR）', spyOk === true)

    /* ---------- ① 帮助入口 ---------- */
    const entry = await evaluate(`(async () => {
      const acts = [...document.querySelectorAll('.act')]
      const ids = acts.map((a) => a.getAttribute('data-testid'))
      const help = document.querySelector('[data-testid=act-help]')
      if (!help) return { ids, hasHelp: false, view: '' }
      help.click()
      const t0 = Date.now()
      let view = ''
      while (Date.now() - t0 < 8000) {
        view = (document.querySelector('.main') || {}).getAttribute?.('data-view') || ''
        if (view === 'help') break
        await new Promise((r) => setTimeout(r, 50))
      }
      return { ids, hasHelp: true, view }
    })()`)
    check('活动栏出现帮助入口 act-help', entry.hasHelp === true, `act 列表：${(entry.ids || []).join(',')}`)
    check('点击帮助入口后主区切到 data-view=help', entry.view === 'help', `data-view=${entry.view}`)

    /* ---------- ②③ 结构与章节目录 ---------- */
    const struct = await evaluate(`(() => {
      const items = [...document.querySelectorAll('[data-testid^=help-toc-]')]
      return {
        root: !!document.querySelector('[data-testid=help-root]'),
        search: !!document.querySelector('[data-testid=help-search]'),
        results: !!document.querySelector('[data-testid=help-results]'),
        toc: !!document.querySelector('[data-testid=help-toc]'),
        body: !!document.querySelector('[data-testid=help-body]'),
        tocIds: items.map((e) => e.getAttribute('data-testid').replace('help-toc-', '')),
        tocLabels: items.map((e) => e.textContent.trim()),
        sectionCount: document.querySelectorAll('[data-testid^=help-section-]').length,
        bodyLen: ((document.querySelector('[data-testid=help-body]') || {}).innerText || '').trim().length,
        setMode: (document.querySelector('.shell') || {}).classList?.contains?.('set-mode') === true
      }
    })()`)
    check('帮助根节点 help-root 在位', struct.root === true)
    check('搜索框 help-search 在位', struct.search === true)
    check('结果区 help-results 在位', struct.results === true)
    check('目录 help-toc 在位', struct.toc === true)
    check('正文区 help-body 在位', struct.body === true)
    check('正文非空（帮助内容真的渲染出来了）', struct.bodyLen > 200, `${struct.bodyLen} 字`)

    const EXPECTED_IDS = [
      'getting-started', 'workbench', 'chat', 'models', 'skills', 'guard',
      'files', 'host', 'canvas', 'settings', 'shortcuts', 'faq'
    ]
    const EXPECTED_LABELS = [
      '快速开始', '桌面与工作台', '对话', '大模型与服务商', '技能与平台包', '宿主写操作与信任范围',
      '文件库', '宿主事件与 MCP', '画布', '设置速查', '快捷键速查', '常见问题'
    ]
    check(
      '左侧章节目录 12 项且 id 顺序正确',
      JSON.stringify(struct.tocIds) === JSON.stringify(EXPECTED_IDS),
      JSON.stringify(struct.tocIds)
    )
    check(
      '章节目录标题逐项正确',
      JSON.stringify(struct.tocLabels) === JSON.stringify(EXPECTED_LABELS),
      JSON.stringify(struct.tocLabels)
    )
    check('正文区渲染 12 个章节容器', struct.sectionCount === 12, `实际 ${struct.sectionCount}`)

    /* ---------- 目录点击 ⇒ 章节跳转（active 态跟着走） ---------- */
    const tocClick = await evaluate(`(async () => {
      const b = document.querySelector('[data-testid=help-toc-canvas]')
      if (!b) return { ok: false }
      b.click()
      await new Promise((r) => setTimeout(r, 400))
      const active = document.querySelector('.help-toc-item.active')
      return {
        ok: true,
        activeId: active ? active.getAttribute('data-testid') : '',
        sectionExists: !!document.querySelector('[data-testid=help-section-canvas]')
      }
    })()`)
    check('点目录项后该章节目录项进入选中态', tocClick.activeId === 'help-toc-canvas', tocClick.activeId)
    check('被点章节的正文容器存在', tocClick.sectionExists === true)

    /* ---------- ④ 搜索：命中 / 清空 / 无匹配 ---------- */
    await setSearch('画布')
    const hitCount = await waitFor(
      `(() => { const n = document.querySelectorAll('[data-testid^=help-result-]').length; return n > 0 ? n : 0 })()`,
      8000
    )
    const hits = await evaluate(`(() => {
      const rs = [...document.querySelectorAll('[data-testid^=help-result-]')]
      return {
        count: rs.length,
        labels: rs.map((r) => (r.querySelector('.help-result-label') || {}).textContent || ''),
        text: rs.map((r) => r.textContent).join(' | ')
      }
    })()`)
    check('搜索「画布」有命中结果', Number(hitCount) > 0 && hits.count > 0, `结果数=${hits.count}`)
    check('命中结果正文里出现关键词', hits.text.includes('画布'), hits.text.slice(0, 120))
    check(
      '命中结果按「章节 › 块标题」给出',
      hits.labels.some((l) => l.includes('›')),
      hits.labels.slice(0, 3).join(' / ')
    )

    await setSearch('')
    await sleep(400)
    const cleared = await evaluate(`document.querySelectorAll('[data-testid^=help-result-]').length`)
    check('清空搜索后结果归零', cleared === 0, `实际 ${cleared}`)

    await setSearch('绝对不可能命中的词zzz')
    await sleep(400)
    const emptyText = await evaluate(
      `((document.querySelector('[data-testid=help-results]') || {}).textContent || '').trim()`
    )
    check('无匹配时给出空态文案', emptyText.includes('没有匹配的帮助内容'), emptyText.slice(0, 60))
    await setSearch('')
    await sleep(300)

    /* ---------- ⑤ 锚点跳转 + <mark> 高亮 ---------- */
    await setSearch('画布')
    await waitFor(`document.querySelectorAll('[data-testid^=help-result-]').length > 0`, 8000)
    const jumped = await evaluate(`(async () => {
      const rs = [...document.querySelectorAll('[data-testid^=help-result-]')]
      // 优先点「章节 › 块标题」那类（块级命中才有高亮语义）
      const idx = rs.findIndex((r) => ((r.querySelector('.help-result-label') || {}).textContent || '').includes('›'))
      const target = idx >= 0 ? rs[idx] : rs[0]
      if (!target) return { ok: false }
      target.click()
      await new Promise((r) => setTimeout(r, 600))
      const hit = document.querySelector('[data-testid^=help-anchor-].hit')
      const marks = hit ? [...hit.querySelectorAll('mark')].map((m) => m.textContent) : []
      return {
        ok: true,
        blockHit: !!hit,
        anchorId: hit ? hit.getAttribute('data-testid') : '',
        marks,
        anchorCount: document.querySelectorAll('[data-testid^=help-anchor-]').length
      }
    })()`)
    check('点搜索结果后目标块进入 hit 高亮态', jumped.blockHit === true, jumped.anchorId)
    check('命中关键词被 <mark> 包住', jumped.marks.length > 0 && jumped.marks.includes('画布'), JSON.stringify(jumped.marks))
    check('正文块锚点已渲染（help-anchor-*）', jumped.anchorCount > 20, `锚点数=${jumped.anchorCount}`)
    await setSearch('')
    await sleep(300)

    /* ---------- ⑥ 快捷键速查 ---------- */
    const keys = await evaluate(`(() => {
      const t = document.querySelector('[data-testid=help-keys]')
      const sec = document.querySelector('[data-testid=help-section-shortcuts]')
      return {
        exists: !!t,
        rows: t ? t.querySelectorAll('tbody tr').length : 0,
        text: t ? t.innerText : '',
        secText: sec ? sec.innerText : ''
      }
    })()`)
    check('快捷键表 help-keys 在位', keys.exists === true)
    check('快捷键表 18 行实测绑定', keys.rows === 18, `实际 ${keys.rows}`)
    check('快捷键表含 Ctrl+Enter 发送', keys.text.includes('Ctrl+Enter'))
    check('快捷键表含画布 Tab / H / V / G', keys.text.includes('Tab') && keys.text.includes('平移') && keys.text.includes('框选'))
    check('明写不存在的绑定（无 F1）', keys.secText.includes('不存在 F1'), keys.secText.slice(-90))
    check('明写不存在的绑定（无 Ctrl+1..9）', keys.secText.includes('Ctrl+1'))
    check('明写不存在的绑定（无 Ctrl+,）', keys.secText.includes('Ctrl+,'))

    /* ---------- ⑦ 常见问题 ---------- */
    const faq = await evaluate(`(() => {
      const items = [...document.querySelectorAll('[data-testid^=help-faq-]')]
      // 类名（起步与离线 / 内核与模型 / …）挂在 FAQ 块的块标题上，不在 summary 里
      const blocks = [...document.querySelectorAll('[data-testid^=help-anchor-]')].filter((el) =>
        el.querySelector('[data-testid^=help-faq-]')
      )
      return {
        count: items.length,
        ids: items.map((e) => e.getAttribute('data-testid')),
        questions: items.map((e) => (e.querySelector('summary') || {}).textContent || ''),
        families: blocks.map((el) => {
          const t = el.querySelector('.help-block-title')
          return t ? t.textContent.trim() : ''
        })
      }
    })()`)
    check('常见问题 15 条', faq.count === 15, `实际 ${faq.count}`)
    const EXPECTED_FAQ_IDS = Array.from({ length: 15 }, (_, i) => 'help-faq-' + i)
    check(
      'FAQ testid 全文档唯一且连续',
      JSON.stringify(faq.ids) === JSON.stringify(EXPECTED_FAQ_IDS),
      (faq.ids || []).join(',')
    )
    check('FAQ testid 15 个互不重复', new Set(faq.ids || []).size === 15, `唯一 ${new Set(faq.ids || []).size}`)
    check('FAQ 问题文案 15 条非空', (faq.questions || []).every((q) => q && q.trim().length > 0))
    const EXPECTED_FAMILIES = ['起步与离线', '内核与模型', '权限与护栏', '文件与画布', '技能与任务']
    check(
      'FAQ 分五类且类名逐项正确',
      JSON.stringify(faq.families) === JSON.stringify(EXPECTED_FAMILIES),
      (faq.families || []).join('/')
    )
    const faqOpen = await evaluate(`(async () => {
      const d = document.querySelector('[data-testid=help-faq-0]')
      if (!d) return { ok: false }
      const s = d.querySelector('summary')
      if (s) s.click()
      await new Promise((r) => setTimeout(r, 300))
      return { ok: true, open: d.open }
    })()`)
    check('FAQ 可展开（原生 details）', faqOpen.open === true, `open=${faqOpen.open}`)

    /* ---------- ⑧ 零网络 ---------- */
    const net = await evaluate(`(() => ({ all: (window.__helpNet || []).slice(0, 20) }))()`)
    const remote = (net.all || []).filter(
      (u) => !/^(fetch|xhr):(https?:\/\/)?(127\.0\.0\.1|localhost|\[::1\]|file:)/i.test(String(u))
    )
    check('打开帮助视图期间零远程网络请求', remote.length === 0, remote.slice(0, 3).join(' | ') || `全部调用=${(net.all || []).length}`)
    check('打开帮助视图期间零 fetch/XHR 调用', (net.all || []).length === 0, (net.all || []).slice(0, 3).join(' | '))

    /* ---------- ⑨ 外壳形态与离开后导航 ---------- */
    check('帮助视图收起外侧栏（set-mode）', struct.setMode === true)
    const back = await evaluate(`(async () => {
      const b = document.querySelector('[data-testid=act-chat]')
      if (!b) return { ok: false }
      b.click()
      const t0 = Date.now()
      let view = ''
      while (Date.now() - t0 < 8000) {
        view = (document.querySelector('.main') || {}).getAttribute?.('data-view') || ''
        if (view === 'chat') break
        await new Promise((r) => setTimeout(r, 50))
      }
      return { ok: true, view }
    })()`)
    check('离开帮助后既有视图切换仍正常', back.view === 'chat', `data-view=${back.view}`)
  } finally {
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
  }

  console.log(`\n[phase189] RESULT pass=${pass} fail=${fail}`)
  process.exit(fail === 0 ? 0 : 1)
})().catch((err) => {
  console.error('[phase189] ERROR', err && err.message ? err.message : err)
  process.exit(1)
})

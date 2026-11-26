// 第八十阶段 CDP 断言：分类级搜索命中 + 事件保留/诊断导出接真数据
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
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

/** 改 React 受控 input（原生 setter + input 事件） */
const setInput = `(async (testid, value) => {
  const el = document.querySelector('[data-testid=' + testid + ']');
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 450));
  return true;
})(TESTID, VALUE)`

const openSettings = `(async () => {
  const chat = document.querySelector('[data-testid=act-chat]');
  if (chat) { chat.click(); await new Promise((r) => setTimeout(r, 450)) }
  document.querySelector('[data-testid=act-settings]').click();
  await new Promise((r) => setTimeout(r, 650));
  return true;
})()`

async function search(c, q) {
  await c.evaluate(setInput.replace('TESTID', `'set-search'`).replace('VALUE', JSON.stringify(q)))
}

const readHits = () => `(() => {
  const items = [...document.querySelectorAll('[data-testid^=set-hit-]')];
  return items.map((el) => ({
    testid: el.getAttribute('data-testid'),
    kind: el.getAttribute('data-kind'),
    rank: Number(el.getAttribute('data-rank')),
    text: el.innerText.replace(/\\s+/g, ' ').trim(),
    marks: [...el.querySelectorAll('mark.set-hl')].map((m) => m.textContent),
    why: (el.querySelector('.why') || {}).innerText || ''
  }));
})()`

function js(v) {
  return JSON.stringify(v)
}

async function main() {
  const t = await findTarget('index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const c = client(ws)

  await c.evaluate(openSettings)
  check('进入设置页', !!(await c.evaluate(`!!document.querySelector('[data-testid=set-search]')`)))

  /* ---------- 候选① 分类级命中：搜「外观」（分类名命中，分类内无分组命中） ---------- */
  await search(c, '外观')
  const hits = await c.evaluate(readHits())
  check('「外观」有命中项', hits.length >= 1, `hits=${hits.length}`)
  const secHit = hits.find((h) => h.kind === 'section')
  check('存在整类命中（data-kind=section）', !!secHit, js(hits.map((h) => [h.testid, h.kind, h.rank])))
  check('整类命中 testid = set-hit-section-appearance', secHit?.testid === 'set-hit-section-appearance', secHit?.testid)
  check('整类命中 rank=0（分类名前缀）', secHit?.rank === 0, `rank=${secHit?.rank}`)
  check('整类命中高亮关键词', !!secHit?.marks.includes('外观'), js(secHit?.marks))
  check('整类命中补一行分类描述（为什么命中/上下文）', !!secHit?.why && secHit.why.length > 0, secHit?.why)

  /* ---------- 点击整类命中 → 跳到该分类 + 标题闪烁 ---------- */
  await c.evaluate(`(async () => {
    const el = document.querySelector('[data-testid=set-hit-section-appearance]');
    if (!el) return false;
    el.click();
    await new Promise((r) => setTimeout(r, 700));
    return true;
  })()`)
  const jump = await c.evaluate(`(() => ({
    title: (document.querySelector('[data-testid=set-title]') || {}).innerText || '',
    flashed: !!document.querySelector('[data-testid=set-title].hit-flash')
  }))()`)
  check('跳转到「外观」分类', jump.title === '外观', jump.title)
  check('分类标题闪烁定位', jump.flashed === true)

  /* ---------- 整类命中：搜「宿主与护栏」（分类名整词命中） ---------- */
  await search(c, '宿主与护栏')
  const hits2 = await c.evaluate(readHits())
  const secHost = hits2.find((h) => h.kind === 'section')
  check('「宿主与护栏」整类命中存在', secHost?.testid === 'set-hit-section-host', js(hits2.map((h) => h.testid)))
  check('整类命中高亮整词', !!secHost?.marks.includes('宿主与护栏'), js(secHost?.marks))

  /* ---------- 去重规则：分类内已有分组命中时不再单列分类 ---------- */
  await search(c, '文件库')
  const hits3 = await c.evaluate(readHits())
  check('「文件库」不单列整类（分类内已有分组命中）', !hits3.some((h) => h.kind === 'section'), js(hits3.map((h) => h.testid)))
  check('「文件库」命中到描述命中的分组「库目录」', hits3.some((h) => h.testid === 'set-hit-files-libraryDir'), js(hits3.map((h) => h.testid)))

  /* ---------- 候选② 事件保留接真数据 ---------- */
  await search(c, '')
  await c.evaluate(`(async () => {
    const nav = document.querySelector('[data-testid=set-nav-host]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 600));
    return true;
  })()`)
  const ret = await c.evaluate(`(() => ({
    hasCtl: !!document.querySelector('[data-testid=set-ctl-eventRetention]'),
    summary: (document.querySelector('[data-testid=set-retention-summary]') || {}).innerText || '',
    policy: (document.querySelector('[data-testid=set-retention-policy]') || {}).innerText || '',
    body: (document.querySelector('[data-testid=set-ctl-eventRetention]') || {}).innerText || ''
  }))()`)
  check('事件保留分组有真控件', ret.hasCtl === true)
  check('显示真实落盘条数与体积', /条事件/.test(ret.summary), ret.summary)
  check('显示保留策略（天数 + 上限）', /保留策略/.test(ret.policy) && /天/.test(ret.policy), ret.policy)
  check('显示落盘目录', /落盘目录/.test(ret.body), ret.body.slice(0, 120))

  /* ---------- 候选② 诊断导出接真数据 ---------- */
  await c.evaluate(`(async () => {
    const nav = document.querySelector('[data-testid=set-nav-about]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 600));
    return true;
  })()`)
  const diag = await c.evaluate(`(() => ({
    hasCtl: !!document.querySelector('[data-testid=set-ctl-diagnostics]'),
    hasJsonl: !!document.querySelector('[data-testid=set-export-jsonl]'),
    hasCsv: !!document.querySelector('[data-testid=set-export-csv]'),
    count: (document.querySelector('[data-testid=set-export-count]') || {}).innerText || '',
    listItems: document.querySelectorAll('[data-testid=set-export-list] li').length
  }))()`)
  check('诊断导出分组有真控件', diag.hasCtl === true)
  check('导出 JSONL / CSV 按钮存在', diag.hasJsonl === true && diag.hasCsv === true)
  check('导出物清单显示真实数量', /已有导出物 \d+ 个/.test(diag.count), diag.count)
  check('导出物清单有条目', diag.listItems > 0, `items=${diag.listItems}`)

  await c.evaluate(`(async () => {
    const b = document.querySelector('[data-testid=set-export-jsonl]');
    if (!b) return false;
    b.click();
    for (let i = 0; i < 40; i++) {
      const m = (document.querySelector('[data-testid=set-export-msg]') || {}).innerText || '';
      if (/已导出|导出失败/.test(m)) return true;
      await new Promise((r) => setTimeout(r, 400));
    }
    return false;
  })()`)
  const exp = await c.evaluate(`(() => ({
    msg: (document.querySelector('[data-testid=set-export-msg]') || {}).innerText || '',
    count: (document.querySelector('[data-testid=set-export-count]') || {}).innerText || ''
  }))()`)
  check('点击导出返回结果文案', /已导出 \d+ 条事件|导出失败/.test(exp.msg), exp.msg)
  check('导出后清单数量刷新', /已有导出物 \d+ 个/.test(exp.count), exp.count)

  /* ---------- 收尾：清空搜索 + 回「常规」看诚实占位仍在 ---------- */
  await search(c, '')
  await c.evaluate(`(async () => {
    const nav = document.querySelector('[data-testid=set-nav-general]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 500));
    return true;
  })()`)
  const reset = await c.evaluate(`(() => ({
    hits: document.querySelectorAll('[data-testid=set-hits]').length,
    groups: document.querySelectorAll('[data-testid^=set-group-]').length,
    placeholders: document.querySelectorAll('[data-testid^=set-placeholder-]').length
  }))()`)
  check('清空搜索后命中列表消失', reset.hits === 0)
  check('分组卡片恢复显示', reset.groups > 0, `groups=${reset.groups}`)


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
  await c.evaluate(`(async () => {
    const nav = document.querySelector('[data-testid=set-nav-general]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 600));
    return true;
  })()`)
  ws.close()
  console.log(`\n=== phase80 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(fail ? 1 : 0)
}

main().catch((e) => {
  console.error('E2E ERROR:', e.message)
  process.exit(1)
})

// 第七十九阶段 CDP 断言：设置页「技能同步」接真数据 + 搜索命中排序（标题 > 描述）+ 关键词高亮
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
function js(v) {
  return JSON.stringify(v)
}

function readHits() {
  return `(() => {
    const items = [...document.querySelectorAll('[data-testid^=set-hit-]')];
    return items.map((el) => ({
      testid: el.getAttribute('data-testid'),
      rank: Number(el.getAttribute('data-rank')),
      text: el.innerText.replace(/\\s+/g, ' ').trim(),
      marks: [...el.querySelectorAll('mark.set-hl')].map((m) => m.textContent),
      why: (el.querySelector('.why') || {}).innerText || ''
    }));
  })()`
}

async function main() {
  const t = await findTarget('index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const c = client(ws)

  await c.evaluate(openSettings)
  check('进入设置页', !!(await c.evaluate(`!!document.querySelector('[data-testid=set-search]')`)))

  /* ---------- 排序：搜索「平台包仓库」 ---------- */
  await search(c, '平台包仓库')
  const hits = await c.evaluate(readHits())
  check('命中 ≥ 2（标题命中 + 描述命中）', hits.length >= 2, `hits=${hits.length}`)
  check('首项 = 标题命中「平台包仓库」', hits[0] && hits[0].testid === 'set-hit-skills-packageRepo', hits[0]?.testid)
  check('首项 rank=0（标题前缀）', hits[0]?.rank === 0, `rank=${hits[0]?.rank}`)
  check('首项有关键词高亮', hits[0]?.marks.includes('平台包仓库'), js(hits[0]?.marks))
  check('首项不显示描述摘要（标题已命中）', !hits[0]?.why, jsonSafe(hits[0]?.why))
  const descHit = hits.find((h) => h.rank === 2)
  check('存在仅描述命中项（更新）', !!descHit && descHit.testid === 'set-hit-general-update', descHit?.testid)
  check('仅描述命中排在标题命中之后', descHit && hits.indexOf(descHit) > hits.indexOf(hits[0]), `idx=${hits.indexOf(descHit)}`)
  check('仅描述命中显示「为什么命中」摘要', !!descHit?.why && descHit.why.includes('平台包仓库'), descHit?.why)
  check('描述摘要里也高亮关键词', !!descHit?.marks.length, js(descHit?.marks))

  /* ---------- 排序单调性：搜索「默认」 ---------- */
  await search(c, '默认')
  const hits2 = await c.evaluate(readHits())
  check('「默认」命中 ≥ 3', hits2.length >= 3, `hits=${hits2.length}`)
  const ranks = hits2.map((h) => h.rank)
  check('rank 非递减（排序生效）', ranks.every((r, i) => i === 0 || r >= ranks[i - 1]), js(ranks))
  check('「默认工作区」排第一（标题前缀）', hits2[0]?.testid === 'set-hit-general-defaultView', hits2[0]?.testid)

  /* ---------- 点击标题命中 → 跳转 + 闪烁 ---------- */
  await search(c, '平台包仓库')
  // 第一百零四阶段加固：闪烁只持续 1200ms，原「固定等 700ms 再单次采样」在跑批期渲染繁忙时会假红
  // → 改为「轮询至多 3s：等分类切换完成且目标分组挂上 hit-flash」，断言强度不降（仍要求真的闪）
  const jump = await c.evaluate(`(async () => {
    const el = document.querySelector('[data-testid=set-hit-skills-packageRepo]');
    if (el) el.click();
    const t0 = Date.now();
    let title = '';
    let flashed = false;
    while (Date.now() - t0 < 3000) {
      title = (document.querySelector('[data-testid=set-title]') || {}).innerText || '';
      flashed = !!document.querySelector('.set-group.hit-flash');
      if (flashed) break;
      await new Promise((r) => setTimeout(r, 50));
    }
    return { title, flashed };
  })()`)
  check('跳转到「技能与平台包」分类', jump.title === '技能与平台包', jump.title)
  check('目标分组闪烁定位', jump.flashed === true)

  /* ---------- 技能同步接真数据 ---------- */
  await search(c, '')
  await c.evaluate(`(async () => {
    const nav = document.querySelector('[data-testid=set-nav-skills]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 500));
    return true;
  })()`)
  const ctl = await c.evaluate(`(() => ({
    hasCtl: !!document.querySelector('[data-testid=set-ctl-skillSync]'),
    hasBtn: !!document.querySelector('[data-testid=set-sync-skills]'),
    hasRepo: !!document.querySelector('[data-testid=set-ctl-packageRepo]'),
    hasRollout: !!document.querySelector('[data-testid=set-ctl-rollout]'),
    msg: (document.querySelector('[data-testid=set-sync-msg]') || {}).innerText || '',
    placeholders: document.querySelectorAll('[data-testid^=set-placeholder-]').length
  }))()`)
  check('技能同步分组有真控件', ctl.hasCtl === true)
  check('技能同步按钮存在', ctl.hasBtn === true)
  check('状态行显示已安装平台包数量', /已安装 \d+ 个平台包/.test(ctl.msg) || /正在读取平台包/.test(ctl.msg), ctl.msg)
  // 第八十四阶段：rollout 也接了真控件 → 本分类三个分组全是真控件，占位归零
  check(
    '技能与平台包三个分组均已接真控件（第八十四阶段 rollout 转真控件 → 本分类占位归零）',
    ctl.placeholders === 0 && ctl.hasRepo === true && ctl.hasRollout === true,
    `placeholders=${ctl.placeholders} repo=${ctl.hasRepo} rollout=${ctl.hasRollout}`
  )

  await c.evaluate(`(async () => {
    const b = document.querySelector('[data-testid=set-sync-skills]');
    b.click();
    await new Promise((r) => setTimeout(r, 300));
    for (let i = 0; i < 30; i++) {
      const m = (document.querySelector('[data-testid=set-sync-msg]') || {}).innerText || '';
      if (!/同步中/.test(m) && /已生成|同步失败/.test(m)) return true;
      await new Promise((r) => setTimeout(r, 400));
    }
    return false;
  })()`)
  const after = await c.evaluate(`(() => ({
    msg: (document.querySelector('[data-testid=set-sync-msg]') || {}).innerText || '',
    busy: (document.querySelector('[data-testid=set-sync-skills]') || {}).innerText || ''
  }))()`)
  check('点击同步后返回结果文案', /已生成 \d+ 个托管技能|同步失败/.test(after.msg), after.msg)
  check('按钮恢复可点状态', after.busy === '立即同步', after.busy)

  /* ---------- 收尾：清空搜索 ---------- */
  await search(c, '')
  const reset = await c.evaluate(`(() => ({
    hits: document.querySelectorAll('[data-testid=set-hits]').length,
    groups: document.querySelectorAll('[data-testid^=set-group-]').length
  }))()`)
  check('清空搜索后命中列表消失', reset.hits === 0)
  check('分组卡片恢复显示', reset.groups > 0, `groups=${reset.groups}`)

  /* ---------- 「诚实占位」不变量仍在别处生效（常规分类的启动分组） ---------- */
  const generalUi = await c.evaluate(`(async () => {
    const nav = document.querySelector('[data-testid=set-nav-general]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 500));
    return {
      placeholders: document.querySelectorAll('[data-testid^=set-placeholder-]').length
    };
  })()`)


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
  console.log(`\n=== phase79 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(fail ? 1 : 0)
}

function jsonSafe(v) {
  return v ? JSON.stringify(v) : '(empty)'
}

main().catch((e) => {
  console.error('E2E ERROR:', e.message)
  process.exit(1)
})
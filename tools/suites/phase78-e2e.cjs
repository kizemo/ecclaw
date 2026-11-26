// 第七十八阶段 CDP 断言：设置页搜索增强 + 渲染侧零裸色值（补齐亮色主题）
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

/** 改 React 受控 input（必须走原生 setter + input 事件） */
const setInput = `(async (testid, value) => {
  const el = document.querySelector('[data-testid=' + testid + ']');
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 450));
  return true;
})`

/** 进设置页（先回业务视图复位：设置页当前分类是组件 state） */
const openSettings = `(async () => {
  const chat = document.querySelector('[data-testid=act-chat]');
  if (chat) { chat.click(); await new Promise((r) => setTimeout(r, 450)) }
  document.querySelector('[data-testid=act-settings]').click();
  await new Promise((r) => setTimeout(r, 650));
  return true;
})()`

/** 读当前设置页状态（一次拿全，避免反复 evaluate） */
const probeSet = `(() => {
  const q = (s) => (document.querySelector(s) || {}).textContent || '';
  return {
    si: document.querySelectorAll('.set-nav .si').length,
    sec: document.querySelectorAll('.set-nav .sec').length,
    labels: [...document.querySelectorAll('.set-nav .si')].map((e) => e.innerText.trim()),
    title: q('[data-testid=set-title]'),
    groups: document.querySelectorAll('.set-group').length,
    placeholders: document.querySelectorAll('.placeholder').length,
    hitGroups: document.querySelectorAll('.set-group.hit').length,
    hitsCount: document.querySelectorAll('.set-hit').length,
    hitsText: [...document.querySelectorAll('.set-hit')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim()),
    hitsLabel: q('[data-testid=set-hits-count]'),
    navHint: [...document.querySelectorAll('.set-nav p.hint')].map((e) => e.innerText.trim()).join(''),
    query: (document.querySelector('[data-testid=set-search]') || {}).value || ''
  };
})()`

/** 读图表色值：token + 真实 CSS 规则解析结果 */
const probeChart = `(() => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.innerHTML = '<line class="trend-grid" x1="0" y1="0" x2="1" y2="0"></line>';
  document.body.appendChild(svg);
  const line = svg.querySelector('line');
  const cs = getComputedStyle(line);
  const out = {
    stroke: cs.stroke,
    gridToken: getComputedStyle(document.documentElement).getPropertyValue('--chart-grid').trim(),
    barToken: getComputedStyle(document.documentElement).getPropertyValue('--chart-bar').trim(),
    labelToken: getComputedStyle(document.documentElement).getPropertyValue('--chart-label').trim(),
    imgBorderToken: getComputedStyle(document.documentElement).getPropertyValue('--img-border').trim(),
    theme: document.documentElement.dataset.theme
  };
  svg.remove();
  return out;
})()`

/** hex → rgb 字符串（断言用） */
function hexToRgb(hex) {
  const h = hex.replace('#', '')
  const s = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(s, 16)
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`
}

async function main() {
  const t = await findTarget('out/renderer/index.html')
  const c = client(await connect(t.webSocketDebuggerUrl))

  /* ---------- 1) 设置页地标回归（空搜索状态必须与 phase76/77 完全一致） ---------- */
  await c.evaluate(openSettings)
  const base = await c.evaluate(probeSet)
  check('设置页可见', !!(await c.evaluate(`!!document.querySelector('.settings')`)))
  check('设置页 7 个分类项（地标回归）', base.si === 7, `实际 ${base.si} · ${base.labels.join('/')}`)
  check('设置页 3 个分组标题（地标回归）', base.sec === 3, `实际 ${base.sec}`)
  check('设置页标题正确（常规）', base.title === '常规', base.title)

  check('空搜索时没有命中列表', base.hitsCount === 0 && base.hitGroups === 0,
    `hits=${base.hitsCount} hitGroups=${base.hitGroups}`)

  /* ---------- 2) 搜索命中分组标题（旧版搜不到：只搜分类名） ---------- */
  await c.evaluate(`${setInput}('set-search', '写操作')`)
  const s1 = await c.evaluate(probeSet)
  check('搜「写操作」命中 1 项', s1.hitsCount === 1, `实际 ${s1.hitsCount} · ${s1.hitsText.join('/')}`)
  check('搜「写操作」命中项写明「写操作模式」', (s1.hitsText[0] || '').includes('写操作模式'), s1.hitsText[0] || '')
  check('搜「写操作」命中项带分类名「宿主与护栏」', (s1.hitsText[0] || '').includes('宿主与护栏'), s1.hitsText[0] || '')
  check('搜「写操作」自动落到命中分类（宿主与护栏）', s1.title === '宿主与护栏', s1.title)
  check('搜「写操作」命中分组卡片高亮', s1.hitGroups === 1, `实际 ${s1.hitGroups}`)
  check('搜「写操作」导航只剩命中的分类', s1.si === 1 && (s1.labels[0] || '') === '宿主与护栏',
    `实际 ${s1.si} · ${s1.labels.join('/')}`)
  check('命中计数文案正确', s1.hitsLabel.includes('1'), s1.hitsLabel)

  /* ---------- 3) 多个分组标题都可达（主题 / 默认模型 / 站点信任） ---------- */
  for (const [q, want, sec] of [
    ['主题', '主题', '外观'],
    ['默认模型', '默认模型', '模型与服务商'],
    ['站点信任', '站点信任', '宿主与护栏'],
    ['平台包仓库', '平台包仓库', '技能与平台包']
  ]) {
    await c.evaluate(`${setInput}('set-search', '${q}')`)
    const s = await c.evaluate(probeSet)
    check(`搜「${q}」命中「${want}」`, s.hitsText.some((t) => t.includes(want)), s.hitsText.join(' / ') || `hits=${s.hitsCount}`)
    check(`搜「${q}」导航含分类「${sec}」`, s.labels.includes(sec), s.labels.join('/'))
  }

  /* ---------- 4) 搜分类名仍然可用（旧能力不退化） ---------- */
  await c.evaluate(`${setInput}('set-search', '常规')`)
  const s2 = await c.evaluate(probeSet)
  check('搜「常规」仍命中分类', s2.si >= 1 && (s2.labels[0] || '').includes('常规'), s2.labels.join('/'))

  /* ---------- 5) 点命中项 → 跳转 + 高亮闪烁 ---------- */
  await c.evaluate(`${setInput}('set-search', '默认模型')`)
  const beforeJump = await c.evaluate(probeSet)
  await c.evaluate(`(async () => {
    const b = document.querySelector('[data-testid=set-hit-providers-defaultModel]');
    if (!b) return false;
    b.click();
    await new Promise((r) => setTimeout(r, 350));
    return true;
  })()`)
  const flashed = await c.evaluate(`(() => {
    const el = document.querySelector('.set-group.hit-flash');
    return { has: !!el, idx: el ? el.getAttribute('data-testid') : '' };
  })()`)
  check('点命中项后目标分组被闪烁高亮', flashed.has, flashed.idx || 'no .hit-flash')
  check('点命中项后仍在命中的分类', (await c.evaluate(probeSet)).title === '模型与服务商')
  check('点命中项前命中项已存在', beforeJump.hitsCount === 1, `${beforeJump.hitsCount}`)

  /* ---------- 6) 无匹配 / 清空 ---------- */
  await c.evaluate(`${setInput}('set-search', 'zzz不存在的设置项')`)
  const s3 = await c.evaluate(probeSet)
  check('搜不到时导航提示「没有匹配的分类」', s3.navHint.includes('没有匹配的分类'), s3.navHint)
  check('搜不到时没有命中列表', s3.hitsCount === 0, `${s3.hitsCount}`)

  await c.evaluate(`${setInput}('set-search', '')`)
  const s4 = await c.evaluate(probeSet)
  check('清空搜索后恢复 7 个分类项', s4.si === 7, `实际 ${s4.si}`)
  check('清空搜索后恢复 3 个分组标题', s4.sec === 3, `实际 ${s4.sec}`)
  check('清空搜索后标题仍是某个有效分类（保留用户上次所在分类）',
    ['常规', '外观', '模型与服务商', '技能与平台包', '文件库', '宿主与护栏', '版本与诊断'].includes(s4.title),
    s4.title)

  /* ---------- 7) 图表色值随主题走 token ---------- */
  const chartDark = await c.evaluate(probeChart)
  check('深色下 --chart-grid = #2a2f3a', chartDark.gridToken === '#2a2f3a', chartDark.gridToken)
  check('深色下 --chart-bar = #4c8dff', chartDark.barToken === '#4c8dff', chartDark.barToken)
  check('深色下 --img-border = #ddd', chartDark.imgBorderToken === '#ddd', chartDark.imgBorderToken)
  check('深色下 .trend-grid 解析为深色网格线',
    chartDark.stroke === hexToRgb(chartDark.gridToken), `${chartDark.stroke} vs ${hexToRgb(chartDark.gridToken)}`)

  // 切到浅色（走设置页真控件，与 phase77 同一路径）
  await c.evaluate(`(async () => {
    const b = document.querySelector('[data-testid=set-nav-appearance]');
    if (b) { b.click(); await new Promise((r) => setTimeout(r, 400)) }
  })()`)
  const switched = await c.evaluate(`${setInput}('set-search', '')`)
  check('设置页可回到外观页', switched !== false)
  const themeSwitch = await c.evaluate(`(async () => {
    const el = document.querySelector('[data-testid=set-ctl-theme] select');
    if (!el) return 'NO_CTL';
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(el, 'light');
    el.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 700));
    return document.documentElement.dataset.theme;
  })()`)
  check('主题可切到 light', themeSwitch === 'light', String(themeSwitch))
  const chartLight = await c.evaluate(probeChart)
  check('浅色下 --chart-grid = #e5e5e5（不再露深色硬编码）',
    chartLight.gridToken === '#e5e5e5', chartLight.gridToken)
  check('浅色下 --chart-bar = #005fb8', chartLight.barToken === '#005fb8', chartLight.barToken)
  check('浅色下 --img-border = #cecece', chartLight.imgBorderToken === '#cecece', chartLight.imgBorderToken)
  check('浅色下 .trend-grid 解析为浅色网格线',
    chartLight.stroke === hexToRgb(chartLight.gridToken),
    `${chartLight.stroke} vs ${hexToRgb(chartLight.gridToken)}`)
  check('浅色下网格线与深色不同（主题真的作用到图表）',
    chartLight.stroke !== chartDark.stroke, `${chartDark.stroke} → ${chartLight.stroke}`)

  // 切回深色（不留污染）
  await c.evaluate(`(async () => {
    const el = document.querySelector('[data-testid=set-ctl-theme] select');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(el, 'dark');
    el.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 700));
    return document.documentElement.dataset.theme;
  })()`)
  const back = await c.evaluate(`document.documentElement.dataset.theme`)
  check('主题切回 dark', back === 'dark', String(back))

  /* ---------- 8) 外壳不破 ---------- */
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

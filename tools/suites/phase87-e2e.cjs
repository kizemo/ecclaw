// 第八十七阶段 CDP 断言：左上角品牌章（第八十九阶段起改为位图，断言同步更新）
// 口径：.brand-mark 必须是 <div> 位图容器（不再是文本方块，也不再是内联 SVG）；
//       背景图真的指向打包后的 brand-icon-*.png；尺寸仍是 30px；
//       --brand-badge token 保留（品牌章主题不变），亮色主题下仍不变。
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
    ws.onerror = (e) => reject(new Error('ws error: ' + (e.message ?? 'unknown')))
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
    const r = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    })
    const res = r?.result?.result
    if (r?.result?.exceptionDetails) {
      throw new Error('eval 异常: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    }
    return res?.value
  }
  return { send, evaluate }
}

;(async () => {
  const t = await findTarget('/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { evaluate } = client(ws)

  const info = await evaluate(`(() => {
    const el = document.querySelector('.brand-mark');
    if (!el) return { found: false };
    const cs = getComputedStyle(el);
    const rootCs = getComputedStyle(document.documentElement);
    return {
      found: true,
      tag: el.tagName.toLowerCase(),
      text: el.textContent.trim(),
      bg: cs.backgroundImage,
      bgSize: cs.backgroundSize,
      bgRepeat: cs.backgroundRepeat,
      bgPos: cs.backgroundPosition,
      w: cs.width, h: cs.height,
      visible: !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && cs.visibility !== 'hidden',
      hasSvg: !!el.querySelector('svg'),
      brandBadge: rootCs.getPropertyValue('--brand-badge').trim(),
      theme: document.documentElement.dataset.theme || ''
    };
  })()`)
  console.log('  brand-mark 实测:', JSON.stringify(info))

  check('左上角存在 .brand-mark', info.found === true)
  check('brand-mark 是 <div> 位图容器', info.tag === 'div', `tag=${info.tag}`)
  check('旧的 "ec" 文本已不存在', info.text === '', `text="${info.text}"`)
  check('品牌位不再是内联 SVG（第八十九阶段改位图）', info.hasSvg === false)
  check('背景图是位图 url(...brand-icon-....png)', /brand-icon-[^)]*\.png/.test(info.bg || ''), (info.bg || '').slice(0, 120))
  check('背景图按 contain 缩放', info.bgSize === 'contain', `bgSize=${info.bgSize}`)
  check('背景图不重复平铺', info.bgRepeat === 'no-repeat', `bgRepeat=${info.bgRepeat}`)
  check('尺寸仍 30x30', info.w === '30px' && info.h === '30px', `${info.w}x${info.h}`)
  check('品牌位可见', info.visible === true)
  check('--brand-badge 变量存在', info.brandBadge === '#04395e', `value=${info.brandBadge}`)

  // 亮色主题下品牌章底色不变（主题不变量）
  const light = await evaluate(`(() => {
    const prev = document.documentElement.dataset.theme;
    document.documentElement.dataset.theme = 'light';
    const v = getComputedStyle(document.documentElement).getPropertyValue('--brand-badge').trim();
    const bg = getComputedStyle(document.querySelector('.brand-mark')).backgroundImage;
    document.documentElement.dataset.theme = prev;
    return { v, bg };
  })()`)
  check('亮色主题下 --brand-badge 不变', light.v === '#04395e', `value=${light.v}`)
  check('亮色主题下品牌位背景图不变', /brand-icon-[^)]*\.png/.test(light.bg || ''), (light.bg || '').slice(0, 120))

  ws.close()
  console.log(`\nphase87-e2e: ${pass} PASS / ${fail} FAIL`)
  process.exit(fail === 0 ? 0 : 1)
})().catch((e) => {
  console.error('phase87-e2e 失败:', e.message)
  process.exit(1)
})

// 第八十四阶段 CDP 断言：设置页第六轮（灰度策略组接真数据）
// 口径：界面显示的 clientId / 分桶值必须与 window.ecclaw.packages.rolloutInfo() 的真实返回对拍，不写死常量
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
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600))
    return r.result?.result?.value
  }
  return { evaluate, send }
}

/** 重新加载渲染进程 —— 复位 React 组件 state，保证断言不受上一轮手动点击污染 */
async function reloadApp(c) {
  await c.send('Page.reload', { ignoreCache: true })
  for (let i = 0; i < 40; i++) {
    await sleep(400)
    const ready = await c
      .evaluate(`(() => { return !!document.querySelector('[data-testid=act-settings]'); })()`)
      .catch(() => false)
    if (ready === true) {
      await sleep(600)
      return true
    }
  }
  throw new Error('重载后应用未就绪')
}

const openSettings = `(async () => {
  document.querySelector('[data-testid=act-settings]').click();
  await new Promise((r) => setTimeout(r, 900));
  return true;
})()`

const pickSection = (key) => `(async () => {
  const hit = document.querySelector('[data-testid=set-nav-${key}]');
  if (!hit) return false;
  hit.click();
  await new Promise((r) => setTimeout(r, 900));
  return true;
})()`

async function main() {
  const target = await findTarget('index.html')
  const ws = await connect(target.webSocketDebuggerUrl)
  const c = client(ws)

  /* ---------- 1. 设置页 → 技能与平台包 → 灰度策略分组 ---------- */
  await reloadApp(c)
  await c.evaluate(openSettings)
  const picked = await c.evaluate(pickSection('skills'))
  check('能切到「技能与平台包」分类', picked === true)

  const ui = await c.evaluate(`(() => {
    const ctl = document.querySelector('[data-testid=set-ctl-rollout]');
    const group = ctl ? ctl.closest('[data-testid^=set-group-]') : null;
    const placeholder = group ? group.querySelector('[data-testid^=set-placeholder-]') : null;
    const idLine = document.querySelector('[data-testid=set-rollout-clientid]');
    const ruleLine = document.querySelector('[data-testid=set-rollout-rule]');
    return {
      ctlExists: !!ctl,
      placeholderExists: !!placeholder,
      idText: idLine ? idLine.textContent.trim() : null,
      ruleText: ruleLine ? ruleLine.textContent.trim() : null,
      idInput: !!document.querySelector('[data-testid=set-rollout-id-input]'),
      percentInput: !!document.querySelector('[data-testid=set-rollout-percent-input]'),
      calcBtn: !!document.querySelector('[data-testid=set-rollout-calc]')
    };
  })()`)
  check('灰度分组是真控件（不是占位）', ui.ctlExists === true && ui.placeholderExists === false)
  check('有灰度 ID / 比例输入与计算按钮', ui.idInput && ui.percentInput && ui.calcBtn)

  /* ---------- 2. 显示的 clientId 与真实 IPC 返回一致 ---------- */
  const real = await c.evaluate(`(async () => {
    try {
      const info = await window.ecclaw.packages.rolloutInfo();
      return { clientId: info.clientId, bucketMin: info.bucketMin, bucketMax: info.bucketMax, hasProbe: !!info.probe };
    } catch (e) { return { error: String((e && e.message) || e) }; }
  })()`)
  check('rolloutInfo 通道可用且返回本机标识', typeof real.clientId === 'string' && real.clientId.length > 0, JSON.stringify(real))
  check(
    '界面显示的 clientId 与 rolloutInfo() 真返回一致',
    typeof ui.idText === 'string' && ui.idText.includes(real.clientId),
    `ui=${ui.idText} real=${real.clientId}`
  )
  check('分桶区间随真数据显示', typeof ui.ruleText === 'string' && ui.ruleText.includes(`${real.bucketMin}-${real.bucketMax}`), ui.ruleText || '')

  /* ---------- 3. 填灰度 ID → 本地计算 → 与真实返回对拍 ---------- */
  const computed = await c.evaluate(`(async () => {
    const setVal = (el, v) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const idEl = document.querySelector('[data-testid=set-rollout-id-input]');
    const pEl = document.querySelector('[data-testid=set-rollout-percent-input]');
    if (!idEl || !pEl) return { error: 'no inputs' };
    setVal(idEl, 'e2e-rollout-id');
    setVal(pEl, '40');
    await new Promise((r) => setTimeout(r, 300));
    document.querySelector('[data-testid=set-rollout-calc]').click();
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 300));
      const msg = document.querySelector('[data-testid=set-rollout-msg]');
      if (msg && msg.textContent.trim()) {
        const truth = await window.ecclaw.packages.rolloutInfo('e2e-rollout-id', 40);
        return {
          msg: msg.textContent.trim(),
          truthBucket: truth.probe ? truth.probe.bucket : null,
          truthEligible: truth.probe ? truth.probe.eligible : null,
          truthPercent: truth.probe ? truth.probe.percent : null
        };
      }
    }
    return { timeout: true };
  })()`)
  check('点「本地计算分桶」有结果行', typeof computed.msg === 'string' && computed.msg.length > 0, computed.msg || JSON.stringify(computed))
  check(
    '结果行里的分桶值与真实返回一致',
    typeof computed.truthBucket === 'number' && computed.msg.includes(`分桶 ${computed.truthBucket}`),
    `ui=${computed.msg} real=${computed.truthBucket}`
  )
  check(
    '命中判定与真实返回一致（bucket < percent）',
    typeof computed.truthEligible === 'boolean' &&
      (computed.truthEligible
        ? computed.msg.includes('命中灰度') && !computed.msg.includes('未命中灰度')
        : computed.msg.includes('未命中灰度')),
    `ui=${computed.msg} real=${computed.truthEligible} percent=${computed.truthPercent}`
  )

  /* ---------- 4. 恒定性：同一 ID 两次算分桶相同 ---------- */
  const stable = await c.evaluate(`(async () => {
    const a = await window.ecclaw.packages.rolloutInfo('e2e-rollout-id', 40);
    const b = await window.ecclaw.packages.rolloutInfo('e2e-rollout-id', 40);
    return { a: a.probe ? a.probe.bucket : null, b: b.probe ? b.probe.bucket : null };
  })()`)
  check('同一灰度 ID 两次分桶相同（恒定）', stable.a !== null && stable.a === stable.b, JSON.stringify(stable))

  /* ---------- 5. 只读：不新增持久化键 ---------- */
  const persisted = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return { keys: Object.keys(s).sort(), clientId: s.clientId };
  })()`)
  check(
    '未新增持久化键（灰度组只读）',
    !persisted.keys.some((k) => /rollout|gray|灰度/i.test(k)),
    JSON.stringify(persisted.keys)
  )
  check('clientId 仍是同一个（本机标识未被改动）', persisted.clientId === real.clientId)

  ws.close()
  console.log(`\n=== phase84 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(fail ? 1 : 0)
}

main().catch((err) => {
  console.error('E2E ERROR:', err && err.message ? err.message : err)
  console.log(`\n=== phase84 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(1)
})

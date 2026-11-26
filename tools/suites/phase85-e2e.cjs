// 第八十五阶段 CDP 断言：设置页第七轮（启动组接真数据）
// 口径：界面显示的内核来源必须与 window.ecclaw.gateway.status() 的真实返回对拍；
//       开关必须真落盘到 settings（autoStartGateway），重载后仍在。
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

/** 选一个 <select> 的值（走 React 认识的 native setter + change 事件） */
const setSelect = (testid, value) => `(async () => {
  const el = document.querySelector('[data-testid=${testid}]');
  if (!el) return { error: 'no select' };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  setter.call(el, '${value}');
  el.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 800));
  return { value: el.value };
})()`

async function main() {
  const target = await findTarget('index.html')
  const ws = await connect(target.webSocketDebuggerUrl)
  const c = client(ws)

  /* ---------- 1. 设置页 → 常规 → 启动分组是真控件 ---------- */
  await reloadApp(c)
  await c.evaluate(openSettings)
  const picked = await c.evaluate(pickSection('general'))
  check('能切到「常规」分类', picked === true)

  const ui = await c.evaluate(`(() => {
    const ctl = document.querySelector('[data-testid=set-ctl-startup]');
    const group = ctl ? ctl.closest('[data-testid^=set-group-]') : null;
    const placeholder = group ? group.querySelector('[data-testid^=set-placeholder-]') : null;
    const toggle = document.querySelector('[data-testid=set-autostart-toggle]');
    const lastLine = document.querySelector('[data-testid=set-startup-last]');
    const binaryLine = document.querySelector('[data-testid=set-startup-binary]');
    return {
      ctlExists: !!ctl,
      placeholderExists: !!placeholder,
      hasToggle: !!toggle,
      toggleValue: toggle ? toggle.value : null,
      lastText: lastLine ? lastLine.textContent.trim() : null,
      binaryText: binaryLine ? binaryLine.textContent.trim() : null
    };
  })()`)
  check('启动分组是真控件（不是占位）', ui.ctlExists === true && ui.placeholderExists === false)
  check('有「启动行为」开关控件', ui.hasToggle === true)
  check('有「上次自动拉起」行', typeof ui.lastText === 'string' && ui.lastText.includes('上次自动拉起'))
  check('有「内核可执行文件」行', typeof ui.binaryText === 'string' && ui.binaryText.includes('内核可执行文件'))

  /* ---------- 2. 内核来源与 gateway.status() 真返回对拍 ---------- */
  const real = await c.evaluate(`(async () => {
    try {
      const g = await window.ecclaw.gateway.status();
      return { binary: g.binary, running: g.running, error: g.error || null };
    } catch (e) { return { error: String((e && e.message) || e) }; }
  })()`)
  check(
    '界面显示的内核来源与 gateway.status() 一致',
    typeof real.binary === 'string' && real.binary.length > 0 && ui.binaryText.includes(real.binary),
    `ui=${ui.binaryText} real=${real.binary}`
  )

  /* ---------- 3. 开关真落盘 ---------- */
  const before = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return { autoStartGateway: s.autoStartGateway, hasKey: 'autoStartGateway' in s };
  })()`)
  const turnedOn = await c.evaluate(setSelect('set-autostart-toggle', 'on'))
  check('开关能切到「开」', turnedOn.value === 'on', JSON.stringify(turnedOn))
  const after = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return { autoStartGateway: s.autoStartGateway, hasKey: 'autoStartGateway' in s };
  })()`)
  check('开关真落盘到 settings.autoStartGateway', after.autoStartGateway === true, JSON.stringify(after))

  /* ---------- 4. 重载后仍在（真持久化，不是内存态） ---------- */
  await reloadApp(c)
  await c.evaluate(openSettings)
  await c.evaluate(pickSection('general'))
  const afterReload = await c.evaluate(`(() => {
    const el = document.querySelector('[data-testid=set-autostart-toggle]');
    return { value: el ? el.value : null };
  })()`)
  check('重载后开关仍是「开」（真持久化）', afterReload.value === 'on', JSON.stringify(afterReload))

  /* ---------- 5. 切走再切回：上次自动拉起结果与落盘对拍 ---------- */
  const lastPair = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    const el = document.querySelector('[data-testid=set-startup-last]');
    const note = document.querySelector('[data-testid=set-startup-note]');
    return {
      text: el ? el.textContent.trim() : null,
      note: note ? note.textContent.trim() : null,
      last: s.lastAutoStart || null
    };
  })()`)
  // 有记录就显示记录的成败，无记录才显示「尚无记录」—— 两种状态都必须如实，不能写死
  const lastOk = lastPair.last
    ? typeof lastPair.text === 'string' &&
      lastPair.text.includes('成功') === (lastPair.last.ok === true) &&
      lastPair.text.includes('失败') === (lastPair.last.ok !== true)
    : typeof lastPair.text === 'string' && lastPair.text.includes('尚无记录')
  check('「上次自动拉起」与落盘记录对拍（无记录时如实说明）', lastOk, JSON.stringify(lastPair))
  check(
    '界面说明内核冷启动耗时',
    typeof lastPair.note === 'string' && lastPair.note.includes('几十秒'),
    lastPair.note || ''
  )

  /* ---------- 6. 收尾：把开关恢复为关（不污染后续轮次） ---------- */
  const restored = await c.evaluate(setSelect('set-autostart-toggle', 'off'))
  check('收尾能把开关切回「关」', restored.value === 'off', JSON.stringify(restored))
  const final = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return { autoStartGateway: s.autoStartGateway };
  })()`)
  check('收尾后落盘值回到 false', final.autoStartGateway === false, JSON.stringify(final))

  ws.close()
  console.log(`\n=== phase85 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(fail ? 1 : 0)
}

main().catch((err) => {
  console.error('E2E ERROR:', err && err.message ? err.message : err)
  console.log(`\n=== phase85 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(1)
})

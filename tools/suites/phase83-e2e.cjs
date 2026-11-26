// 第八十三阶段 CDP 断言：设置页第五轮（连通性测试组接真数据）
// 口径：只断言「有真结果」，不断言网络成功 / 具体失败文案 / 具体延迟（真机网络不确定 → flaky）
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
    const ready = await c.evaluate(`(() => {
      return !!document.querySelector('[data-testid=act-settings]');
    })()`).catch(() => false)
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

  /* ---------- 1. 设置页 → 模型与服务商 → 连通性测试分组 ---------- */
  await reloadApp(c)
  await c.evaluate(openSettings)
  const picked = await c.evaluate(pickSection('providers'))
  check('能切到「模型与服务商」分类', picked === true)

  const connUi = await c.evaluate(`(() => {
    const ctl = document.querySelector('[data-testid=set-ctl-connectivity]');
    const toggle = document.querySelector('[data-testid=set-conn-toggle]');
    const list = document.querySelector('[data-testid=set-conn-providers]');
    const empty = document.querySelector('[data-testid=set-conn-empty]');
    const rows = list ? [...list.querySelectorAll('li')] : [];
    return {
      ctlExists: !!ctl,
      toggleExists: !!toggle,
      toggleValue: toggle ? toggle.value : null,
      emptyExists: !!empty,
      rowCount: rows.length,
      testButtons: rows.filter((li) => li.querySelector('[data-testid^=set-conn-test-]')).length
    };
  })()`)
  check('连通性分组是真控件（不是占位）', connUi.ctlExists === true)
  check('有「保存前探测」开关', connUi.toggleExists === true, String(connUi.toggleValue))
  check(
    '每个服务商都有测试按钮',
    connUi.rowCount === 0 || connUi.testButtons === connUi.rowCount,
    `rows=${connUi.rowCount} btns=${connUi.testButtons}`
  )

  const persisted = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return { key: s.testProviderBeforeSave === true ? 'on' : 'off' };
  })()`)
  check('开关落盘状态与界面一致', persisted.key === connUi.toggleValue, `ui=${connUi.toggleValue} disk=${persisted.key}`)

  /* ---------- 2. 开关切到 on → 真落盘 ---------- */
  const toggled = await c.evaluate(`(async () => {
    const sel = document.querySelector('[data-testid=set-conn-toggle]');
    if (!sel) return { error: 'no toggle' };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, 'on');
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 900));
    const s = await window.ecclaw.settings.get();
    const msg = document.querySelector('[data-testid=set-conn-msg]');
    return { value: sel.value, persisted: s.testProviderBeforeSave, msg: msg ? msg.textContent.trim() : null };
  })()`)
  check('开关切到 on 后真落盘（settings.get 复核）', toggled.persisted === true && toggled.value === 'on', JSON.stringify(toggled))

  /* ---------- 3. 服务商清单与 providers.list 真数据一致 ---------- */
  const realProviders = await c.evaluate(`(async () => {
    try { const l = await window.ecclaw.providers.list(); return l.map((p) => p.id); }
    catch (e) { return { error: String((e && e.message) || e) }; }
  })()`)
  const realCount = Array.isArray(realProviders) ? realProviders.length : -1
  check('服务商清单与 providers.list 真数据一致（不写死数量）', realCount === connUi.rowCount, `ui=${connUi.rowCount} real=${realCount}`)

  /* ---------- 4. 点「测试」→ 有结果行（不断言网络成功） ---------- */
  const testRes = await c.evaluate(`(async () => {
    const list = document.querySelector('[data-testid=set-conn-providers]');
    if (!list) return { skipped: 'no provider list' };
    const first = list.querySelector('li');
    const btn = first && first.querySelector('[data-testid^=set-conn-test-]');
    if (!btn) return { skipped: 'no test button' };
    const tid = btn.getAttribute('data-testid');
    const rid = tid.replace('set-conn-test-', 'set-conn-result-');
    btn.click();
    for (let i = 0; i < 100; i++) {
      await new Promise((r) => setTimeout(r, 300));
      const res = document.querySelector('[data-testid=' + rid + ']');
      if (res && res.textContent.trim()) {
        const msg = document.querySelector('[data-testid=set-conn-msg]');
        return { rid, result: res.textContent.trim(), msg: msg ? msg.textContent.trim() : null };
      }
    }
    return { rid, timeout: true };
  })()`)
  if (testRes.skipped) {
    check('没有服务商时显示空态说明', connUi.emptyExists === true, String(testRes.skipped))
  } else {
    check(
      '点「测试」后有结果行（无论成功失败）',
      typeof testRes.result === 'string' && testRes.result.length > 0,
      testRes.result || JSON.stringify(testRes)
    )
    check(
      '结果行含成败判定与延迟（真数据）',
      /连接正常|连接失败/.test(testRes.result || '') && /\d+ ms/.test(testRes.result || ''),
      testRes.result || ''
    )
    check('全局消息行同步显示结果', typeof testRes.msg === 'string' && testRes.msg.length > 0, testRes.msg || '')
  }

  /* ---------- 5. 收尾：开关恢复为关（不污染后续轮次） ---------- */
  const restored = await c.evaluate(`(async () => {
    const sel = document.querySelector('[data-testid=set-conn-toggle]');
    if (!sel) return { error: 'no toggle' };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, 'off');
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 900));
    const s = await window.ecclaw.settings.get();
    return { value: sel.value, persisted: s.testProviderBeforeSave };
  })()`)
  check('收尾：开关恢复为关并落盘', restored.persisted === false && restored.value === 'off', JSON.stringify(restored))

  ws.close()
  console.log(`\n=== phase83 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(fail ? 1 : 0)
}

main().catch((err) => {
  console.error('E2E ERROR:', err && err.message ? err.message : err)
  console.log(`\n=== phase83 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(1)
})

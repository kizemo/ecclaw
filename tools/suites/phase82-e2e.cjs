// 第八十二阶段 CDP 断言：设置页第四轮（更新 / 默认服务商两组接真数据）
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

/** 重新加载渲染进程 —— 复位 React 组件 state，保证「挂载时不联网」断言不受上一轮手动点击污染 */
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

  /* ---------- 1. 设置页 → 常规 → 更新分组 ---------- */
  await reloadApp(c)
  await c.evaluate(openSettings)
  const pickedGeneral = await c.evaluate(pickSection('general'))
  check('能切到「常规」分类', pickedGeneral === true)

  const updateUi = await c.evaluate(`(() => {
    const ctl = document.querySelector('[data-testid=set-ctl-update]');
    const sum = document.querySelector('[data-testid=set-update-summary]');
    const list = document.querySelector('[data-testid=set-update-pkgs]');
    const btn = document.querySelector('[data-testid=set-update-check]');
    const msg = document.querySelector('[data-testid=set-update-msg]');
    const rows = list ? [...list.querySelectorAll('li')].map((li) => li.textContent.trim()) : [];
    return {
      ctlExists: !!ctl,
      sumText: sum ? sum.textContent.trim() : null,
      rowCount: rows.length,
      rowHead: rows.slice(0, 3),
      btnExists: !!btn,
      btnText: btn ? btn.textContent.trim() : null,
      msgOnMount: msg ? msg.textContent.trim() : null
    };
  })()`)
  check('更新分组是真控件（不是占位）', updateUi.ctlExists === true)
  check('更新分组显示已装平台包数量', /已装 \d+ 个平台包/.test(updateUi.sumText || ''), updateUi.sumText || '')
  check('挂载时不做远端比对（不联网）', updateUi.msgOnMount === null, String(updateUi.msgOnMount))
  check('更新分组列出已装包明细', updateUi.rowCount >= 1, `rows=${updateUi.rowCount} · ${JSON.stringify(updateUi.rowHead)}`)
  check(
    '已装包明细含版本与页面数',
    updateUi.rowHead.some((t) => /·\s*.+·\s*\d+ 个页面/.test(t)),
    JSON.stringify(updateUi.rowHead)
  )
  check('有「检查远端版本」按钮', updateUi.btnExists === true && /检查远端版本/.test(updateUi.btnText || ''), updateUi.btnText || '')

  const realCount = await c.evaluate(`(async () => {
    const l = await window.ecclaw.packages.list();
    return l.length;
  })()`)
  const shownCount = Number((/已装 (\d+) 个平台包/.exec(updateUi.sumText || '') || [])[1])
  check('显示数量与 packages.list 真数据一致', shownCount === realCount, `ui=${shownCount} real=${realCount}`)

  /* ---------- 2. 点「检查远端版本」→ 如实显示失败原因 ---------- */
  const afterCheck = await c.evaluate(`(async () => {
    const btn = document.querySelector('[data-testid=set-update-check]');
    if (!btn) return { error: 'no button' };
    btn.click();
    await new Promise((r) => setTimeout(r, 1800));
    const msg = document.querySelector('[data-testid=set-update-msg]');
    return { text: msg ? msg.textContent.trim() : null };
  })()`)
  check('远端比对给出失败提示（不假装成功）', /^远端比对失败/.test(afterCheck.text || ''), afterCheck.text || '')
  check('失败原因是后端真实报错', /仓库地址为空/.test(afterCheck.text || ''), afterCheck.text || '')

  /* ---------- 3. 设置页 → 模型与服务商 → 默认服务商分组 ---------- */
  const pickedProviders = await c.evaluate(pickSection('providers'))
  check('能切到「模型与服务商」分类', pickedProviders === true)

  const defUi = await c.evaluate(`(() => {
    const ctl = document.querySelector('[data-testid=set-ctl-defaultProvider]');
    const name = document.querySelector('[data-testid=set-defprov-name]');
    const id = document.querySelector('[data-testid=set-defprov-id]');
    const detail = document.querySelector('[data-testid=set-defprov-detail]');
    const list = document.querySelector('[data-testid=set-provider-list]');
    const rows = list ? [...list.querySelectorAll('li')].map((li) => li.textContent.trim()) : [];
    const placeholders = document.querySelectorAll('[data-testid^=set-placeholder-]').length;
    return {
      ctlExists: !!ctl,
      nameText: name ? name.textContent.trim() : null,
      idText: id ? id.textContent.trim() : null,
      detailText: detail ? detail.textContent.trim() : null,
      rowCount: rows.length,
      rowHead: rows.slice(0, 3),
      placeholdersInCategory: placeholders
    };
  })()`)
  check('默认服务商分组是真控件（不是占位）', defUi.ctlExists === true)
  check('展示内核默认模型 primary', /内核默认模型：\S+/.test(defUi.idText || ''), defUi.idText || '')
  check('展示服务商与模型明细', /服务商 \S+ · 模型 \S+/.test(defUi.detailText || ''), defUi.detailText || '')
  check('列出全部已配服务商', defUi.rowCount >= 1, `rows=${defUi.rowCount} · ${JSON.stringify(defUi.rowHead)}`)
  check(
    '服务商明细含类型 / 模型数 / 密钥状态',
    defUi.rowHead.some((t) => /个模型/.test(t) && /(已配密钥|未配密钥)/.test(t)),
    JSON.stringify(defUi.rowHead)
  )

  const kernelModel = await c.evaluate(`(async () => {
    try { return await window.ecclaw.providers.defaultModel(); }
    catch (e) { return { error: String(e && e.message || e) }; }
  })()`)
  check(
    'UI 显示的 primary 与内核配置一致',
    !!kernelModel && !kernelModel.error && (defUi.idText || '').includes(kernelModel.primary),
    `kernel=${JSON.stringify(kernelModel)} ui=${defUi.idText || ''}`
  )
  check(
    '默认服务商名取自 providers.list 真数据',
    !!kernelModel && !kernelModel.error && (defUi.nameText || '').length > 0 && (defUi.nameText || '') !== '未设置默认模型',
    defUi.nameText || ''
  )

  /* ---------- 4. 平台包视图 → 可选包（达比随包分发）勾选界面（只读断言） ---------- */
  const openedPackages = await c.evaluate(`(async () => {
    const b = document.querySelector('[data-testid=act-packages]');
    if (!b) return false;
    b.click();
    await new Promise((r) => setTimeout(r, 1800));
    return true;
  })()`)
  check('能切到「平台包」视图', openedPackages === true)

  const optTruth = await c.evaluate(`(async () => {
    try {
      const list = await window.ecclaw.packages.optionalList();
      return {
        n: list.length,
        enabled: list.filter((p) => p.enabled).map((p) => p.packageId),
        risk: list.filter((p) => p.risk).map((p) => p.packageId + ':' + p.risk),
        overrides: list.filter((p) => p.overridesBundled).map((p) => p.packageId),
        bad: list.filter((p) => !p.ok).map((p) => p.packageId)
      };
    } catch (e) { return { error: String(e && e.message || e) } }
  })()`)
  check('可选包清单接口可用（packages.optionalList）', !optTruth.error && optTruth.n >= 26, `n=${optTruth.n} err=${optTruth.error || ''}`)

  const optUi = await c.evaluate(`(() => {
    const head = document.querySelector('.opt-head');
    const cards = [...document.querySelectorAll('.opt-head ~ .cards .card')];
    const byId = {};
    let boxes = 0;
    for (const c of cards) {
      const id = ((c.querySelector('.mono') || {}).textContent || '').trim();
      const box = c.querySelector('input[type=checkbox]');
      if (box) boxes++;
      byId[id] = {
        text: (c.textContent || '').trim(),
        checked: !!(box && box.checked),
        disabled: !!(box && box.disabled)
      };
    }
    return {
      hasSection: !!head,
      headText: head ? head.textContent.trim() : '',
      cardCount: cards.length,
      boxCount: boxes,
      byId,
      enableSafeBtn: !!document.querySelector('[data-testid=opt-enable-safe]'),
      disableAllBtn: !!document.querySelector('[data-testid=opt-disable-all]')
    };
  })()`)
  check('平台包视图下方有「可选包」区', optUi.hasSection === true && /可选包/.test(optUi.headText), optUi.headText.slice(0, 120))
  check('可选包卡片数与 optionalList 真数据一致', optUi.cardCount === optTruth.n, `ui=${optUi.cardCount} real=${optTruth.n}`)
  check('可选包数量达到 25 套平台包 + 1 套业务包', optUi.cardCount >= 26, `cards=${optUi.cardCount}`)
  check('每张可选包卡片都有勾选框', optUi.boxCount === optUi.cardCount, `boxes=${optUi.boxCount} cards=${optUi.cardCount}`)
  check(
    '风险包显式标出（web=全站兜底 / shang-ang-purchase-workbench=本机回环）',
    /全站兜底/.test((optUi.byId.web || {}).text || '') &&
      /本机回环/.test((optUi.byId['shang-ang-purchase-workbench'] || {}).text || ''),
    JSON.stringify(optTruth.risk || [])
  )
  check(
    '覆盖内置的包显式标出（1688 / douyin / taobao）',
    ['1688', 'douyin', 'taobao'].every((id) => /覆盖内置/.test((optUi.byId[id] || {}).text || '')),
    JSON.stringify(optTruth.overrides || [])
  )
  check(
    '勾选态与后端 enabled 真数据一致',
    (optTruth.enabled || []).every((id) => (optUi.byId[id] || {}).checked === true),
    `enabled=${JSON.stringify(optTruth.enabled || [])}`
  )
  check('批量启用 / 全部停用按钮在位', optUi.enableSafeBtn === true && optUi.disableAllBtn === true)
  check(
    '不可挂载的包禁用勾选并列出 issues',
    (optTruth.bad || []).length === 0 ||
      (optTruth.bad || []).every((id) => (optUi.byId[id] || {}).disabled === true),
    JSON.stringify(optTruth.bad || [])
  )

  const originTruth = await c.evaluate(`(async () => {
    try {
      const l = await window.ecclaw.packages.list();
      return l.filter((p) => p.origin === 'optional').map((p) => p.manifest.packageId);
    } catch (e) { return [] }
  })()`)
  check(
    '已启用的可选包在平台包清单里 origin=optional',
    (optTruth.enabled || []).length === 0 || (optTruth.enabled || []).every((id) => originTruth.includes(id)),
    `enabled=${JSON.stringify(optTruth.enabled || [])} originOptional=${JSON.stringify(originTruth)}`
  )

  ws.close()
  console.log(`\n=== phase82 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(fail ? 1 : 0)
}

main().catch((err) => {
  console.error('E2E ERROR:', err && err.message ? err.message : err)
  console.log(`\n=== phase82 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(1)
})

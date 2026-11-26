// 第八十六阶段 CDP 断言：设置页 font / density 两组占位 → 真控件（新基础设施）
// 口径：改完控件必须能观测到 <html> 的 data-* 属性变化 + 计算样式真的变了；
//       偏好必须真落盘到 settings，重载后仍在（不是内存态）；收尾恢复默认。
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

/** 重新加载渲染进程 —— 复位 React 组件 state */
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

/** 读当前 <html> 的 data-* 与真实计算样式 */
const readState = `(() => {
  const el = document.documentElement;
  const cs = getComputedStyle(document.body);
  const group = document.querySelector('.set-group');
  const row = document.querySelector('.set-row');
  const gcs = group ? getComputedStyle(group) : null;
  const rcs = row ? getComputedStyle(row) : null;
  return {
    font: el.dataset.font || null,
    fontSize: el.dataset.fontSize || null,
    density: el.dataset.density || null,
    bodyFontSize: cs.fontSize,
    bodyFontFamily: cs.fontFamily,
    bodyLineHeight: cs.lineHeight,
    groupPadTop: gcs ? gcs.paddingTop : null,
    rowMarginBottom: rcs ? rcs.marginBottom : null,
    placeholders: document.querySelectorAll('.placeholder').length
  };
})()`

async function main() {
  const target = await findTarget('index.html')
  const ws = await connect(target.webSocketDebuggerUrl)
  const c = client(ws)

  /* ---------- 1. 外观分类 → 字体 / 密度都是真控件 ---------- */
  await reloadApp(c)
  await c.evaluate(openSettings)
  const picked = await c.evaluate(pickSection('appearance'))
  check('能切到「外观」分类', picked === true)

  const ui = await c.evaluate(`(() => {
    const font = document.querySelector('[data-testid=set-ctl-font]');
    const density = document.querySelector('[data-testid=set-ctl-density]');
    const fontGroup = font ? font.closest('[data-testid^=set-group-]') : null;
    const densityGroup = density ? density.closest('[data-testid^=set-group-]') : null;
    return {
      fontCtl: !!font,
      densityCtl: !!density,
      fontPlaceholder: fontGroup ? !!fontGroup.querySelector('[data-testid^=set-placeholder-]') : null,
      densityPlaceholder: densityGroup ? !!densityGroup.querySelector('[data-testid^=set-placeholder-]') : null,
      hasFamily: !!document.querySelector('[data-testid=set-font-family]'),
      hasSize: !!document.querySelector('[data-testid=set-font-size]'),
      hasDensity: !!document.querySelector('[data-testid=set-density]')
    };
  })()`)
  check('字体分组是真控件（不是占位）', ui.fontCtl === true && ui.fontPlaceholder === false)
  check('密度分组是真控件（不是占位）', ui.densityCtl === true && ui.densityPlaceholder === false)
  check('字体族 / 字号 / 密度三个下拉都在', ui.hasFamily === true && ui.hasSize === true && ui.hasDensity === true)

  /* ---------- 2. 设置页已无任何占位（全站零占位） ---------- */
  const st0 = await c.evaluate(readState)
  check('全应用零占位（设置页 21 组全部是真控件）', st0.placeholders === 0, `placeholders=${st0.placeholders}`)

  /* ---------- 3. 界面字号：改 → data 属性变 + 计算样式真的变 ---------- */
  const sizeBefore = await c.evaluate(readState)
  const sizeSet = await c.evaluate(setSelect('set-font-size', '16'))
  check('字号能切到 16px', sizeSet.value === '16', JSON.stringify(sizeSet))
  const sizeAfter = await c.evaluate(readState)
  check('<html> 挂上 data-font-size="16"', sizeAfter.fontSize === '16', `data-font-size=${sizeAfter.fontSize}`)
  check(
    '正文计算字号真的从 13px 变成 16px',
    sizeBefore.bodyFontSize === '13px' && sizeAfter.bodyFontSize === '16px',
    `${sizeBefore.bodyFontSize} → ${sizeAfter.bodyFontSize}`
  )

  /* ---------- 4. 字号真落盘 ---------- */
  const persistedSize = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return { v: s.uiFontSize, has: 'uiFontSize' in s };
  })()`)
  check('字号真落盘到 settings.uiFontSize', persistedSize.v === 16, JSON.stringify(persistedSize))

  /* ---------- 5. 信息密度：改 → 行高 / 间距真的变 ---------- */
  const denseBefore = await c.evaluate(readState)
  const denseSet = await c.evaluate(setSelect('set-density', 'compact'))
  check('密度能切到「紧凑」', denseSet.value === 'compact', JSON.stringify(denseSet))
  const denseAfter = await c.evaluate(readState)
  check('<html> 挂上 data-density="compact"', denseAfter.density === 'compact', `data-density=${denseAfter.density}`)
  check(
    '设置分组留白真的变小（密度生效）',
    parseFloat(denseAfter.groupPadTop) < parseFloat(denseBefore.groupPadTop),
    `${denseBefore.groupPadTop} → ${denseAfter.groupPadTop}`
  )
  check(
    '设置行间距真的变小（密度生效）',
    parseFloat(denseAfter.rowMarginBottom) < parseFloat(denseBefore.rowMarginBottom),
    `${denseBefore.rowMarginBottom} → ${denseAfter.rowMarginBottom}`
  )
  check(
    '行高真的变小（密度生效）',
    parseFloat(denseAfter.bodyLineHeight) < parseFloat(denseBefore.bodyLineHeight),
    `${denseBefore.bodyLineHeight} → ${denseAfter.bodyLineHeight}`
  )

  /* ---------- 6. 密度真落盘 ---------- */
  const persistedDensity = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return { v: s.uiDensity, has: 'uiDensity' in s };
  })()`)
  check('密度真落盘到 settings.uiDensity', persistedDensity.v === 'compact', JSON.stringify(persistedDensity))

  /* ---------- 7. 字体族：改 → font-family 真的变 ---------- */
  const fontSet = await c.evaluate(setSelect('set-font-family', 'mono'))
  check('字体族能切到「等宽」', fontSet.value === 'mono', JSON.stringify(fontSet))
  const fontAfter = await c.evaluate(readState)
  check('<html> 挂上 data-font="mono"', fontAfter.font === 'mono', `data-font=${fontAfter.font}`)
  check(
    '正文字体族真的换成等宽',
    /monospace/i.test(fontAfter.bodyFontFamily) && !/monospace/i.test(sizeBefore.bodyFontFamily),
    `${sizeBefore.bodyFontFamily} → ${fontAfter.bodyFontFamily}`
  )
  const persistedFont = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return { v: s.uiFont, has: 'uiFont' in s };
  })()`)
  check('字体族真落盘到 settings.uiFont', persistedFont.v === 'mono', JSON.stringify(persistedFont))

  /* ---------- 8. 重载后仍在（真持久化，不是内存态） ---------- */
  await reloadApp(c)
  await c.evaluate(openSettings)
  await c.evaluate(pickSection('appearance'))
  const afterReload = await c.evaluate(readState)
  check(
    '重载后字号 / 密度 / 字体族都还在',
    afterReload.fontSize === '16' && afterReload.density === 'compact' && afterReload.font === 'mono',
    JSON.stringify({ f: afterReload.font, fs: afterReload.fontSize, d: afterReload.density })
  )
  check('重载后字号仍真的生效（16px）', afterReload.bodyFontSize === '16px', afterReload.bodyFontSize)
  check(
    '重载后密度仍真的生效（分组留白 10px）',
    afterReload.groupPadTop === '10px',
    `groupPadTop=${afterReload.groupPadTop}`
  )
  const reloadCtl = await c.evaluate(`(() => {
    const f = document.querySelector('[data-testid=set-font-family]');
    const s = document.querySelector('[data-testid=set-font-size]');
    const d = document.querySelector('[data-testid=set-density]');
    return { f: f ? f.value : null, s: s ? s.value : null, d: d ? d.value : null };
  })()`)
  check(
    '重载后设置页控件回显持久化的值',
    reloadCtl.f === 'mono' && reloadCtl.s === '16' && reloadCtl.d === 'compact',
    JSON.stringify(reloadCtl)
  )

  /* ---------- 9. 收尾：恢复默认（不污染后续轮次） ---------- */
  await c.evaluate(setSelect('set-font-size', '13'))
  await c.evaluate(setSelect('set-density', 'normal'))
  await c.evaluate(setSelect('set-font-family', 'system'))
  const restored = await c.evaluate(readState)
  const restoredSettings = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return { f: s.uiFont, s: s.uiFontSize, d: s.uiDensity };
  })()`)
  check(
    '收尾能恢复默认（system / 13 / normal）',
    restored.font === 'system' && restored.fontSize === '13' && restored.density === 'normal',
    JSON.stringify(restoredSettings)
  )

  console.log(`\n=== phase86 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(fail ? 1 : 0)
}

main().catch((e) => {
  console.error('[phase86-e2e] 失败：', e && e.message ? e.message : e)
  process.exit(1)
})

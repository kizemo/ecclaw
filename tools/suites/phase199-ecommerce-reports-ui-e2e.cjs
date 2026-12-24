// 第一百九十九阶段 · E9：经营报告工作台 GUI e2e
//
// 口径（与 docs/ecommerce-integration/ec-9-design.md 验收表逐条对应）：
//   ① 第六页签「经营报告」可打开（ec-reports-panel）；报告类型 7 种 / 数据角色 5 种；
//   ② 读取本机 xlsx（经营日报 8 列 2 行）自动识别 8 个字段，缺失字段列出销量/收藏人数/退款金额；
//      非法路径报 TABLE_NOT_FOUND；
//   ③ 再加广告投放表 → 生成报告：访客 2,200 / 支付金额 ¥6,580.00 / 订单 34（来源 1,2）/ 转化率 1.55% /
//      退款率 1.75% / 广告花费 ¥1,300.00 / 广告点击率 5.60% / 广告 ROI 7.23；
//      缺失指标一律「数据不足」且来源行 —（共 5 项）；诊断 cvr_low / cart_abandon / data_insufficient；
//      落盘 report.json（EC_REPORT_V1）+ inputs.json（EC_REPORT_INPUTS_V1）；
//   ④ 映射校正：清空支付订单数 ⇒ 转化率降级数据不足、订单指标行消失、数据集缺失字段含支付订单数、落盘 mapping=null；
//      恢复 ⇒ 回到 1.55% / 34 / 5 项；
//   ⑤ 导出 md / csv / xlsx：md 含完整章节与口径声明；csv 首行表头固定；xlsx 可被 linkPlanReadTable 回读；
//   ⑥ 缺字段报告：仅经营简表（日期/访客数/支付金额）⇒ 数据不足 6 项，含 data_insufficient 诊断；
//   ⑦ stale：改写输入文件后刷新 ⇒ data-stale=true 且文案含数据已变化/内容已变化，列表摘要 stale=true；
//      恢复文件后 stale=false；重新生成新 reportId、stale=false；
//   ⑧ 重载渲染进程后持久化：三份报告可选，自动加载最新「复算报告」；
//   ⑨ 零外呼：CDP Network 捕获的非本机 http(s) 请求 0 条。
//
// 铁律：
//   - 不自 spawn electron.exe，一律走 tools/lib/launch-sandbox-instance.cjs（沙箱虚拟桌面 + show:false）；
//   - 独立端口（CDP 9273，可被 ECCLAW_CDP_PORT 覆盖）与隔离 user-data（TMP/phase199-userdata）；
//   - 路径只走 tools/lib/suite-paths.cjs 的 TMP 根；
//   - 收尾在 finally 里 stopSandboxInstance(inst.pid) + killElectronByUserDataDir(USER_DATA)。
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const {
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  resetTempDir,
  killElectronByUserDataDir
} = require('../lib/launch-sandbox-instance.cjs')
const { connect, client } = require('../lib/cdp-client.cjs')
const { TMP } = require('../lib/suite-paths.cjs')

const CDP_PORT = Number(process.env.ECCLAW_CDP_PORT || 9273)
const USER_DATA = path.join(TMP, 'phase199-userdata')
const FIXTURE_DIR = path.join(TMP, 'phase199-fixtures')
const SUITE_NAME = 'phase199-ecommerce-reports-ui'
const REPO_ROOT = path.resolve(__dirname, '..', '..')
const BUILD_SCRIPT = path.join(REPO_ROOT, 'tools', 'fixtures', 'ecommerce', 'e9-fixtures-build.mjs')
const OP_FILE = path.join(FIXTURE_DIR, 'e9-operation.xlsx')
const ADS_FILE = path.join(FIXTURE_DIR, 'e9-ads.xlsx')
const PARTIAL_FILE = path.join(FIXTURE_DIR, 'e9-operation-partial.xlsx')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const passed = []
const failed = []
const skipped = []
function check(name, ok, detail = '') {
  if (ok) {
    passed.push(name)
    console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`)
  } else {
    failed.push(name)
    console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`)
  }
}
function skip(name, reason = '') {
  skipped.push(name)
  console.log(`[*] SKIP ${name}${reason ? ' · ' + reason : ''}`)
}

let inst = null
let ws = null

;(async () => {
  resetTempDir(USER_DATA)
  resetTempDir(FIXTURE_DIR)
  const built = spawnSync(process.execPath, [BUILD_SCRIPT, FIXTURE_DIR], {
    encoding: 'utf8',
    timeout: 60000
  })
  const buildOk =
    built.status === 0 && fs.existsSync(OP_FILE) && fs.existsSync(ADS_FILE) && fs.existsSync(PARTIAL_FILE)
  check(
    '夹具生成：e9-operation / e9-ads / e9-operation-partial 三张 xlsx 就绪',
    buildOk,
    `status=${built.status} ${String(built.stdout || '').trim().slice(0, 90)} ${String(built.stderr || '').trim().slice(0, 90)}`
  )
  if (!buildOk) {
    throw new Error('夹具缺失 ⇒ 无法继续')
  }

  /* ---------- 1. 起沙箱实例 ---------- */
  inst = launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: '',
    userDataDir: USER_DATA,
    env: {}
  })
  check('沙箱实例已启动（独立端口 + 隔离 profile）', Boolean(inst && inst.pid), `pid=${inst && inst.pid} port=${CDP_PORT}`)

  const target = await waitForCdpTarget(CDP_PORT, (x) => x.url.includes('out/renderer/index.html'), {
    timeoutMs: 90000
  })
  ws = await connect(target.webSocketDebuggerUrl)
  const cdp = client(ws)
  const { evaluate } = cdp
  await sleep(1500)

  /* ---------- CDP Network 捕获（零外呼） ---------- */
  const netUrls = []
  ws.addEventListener('message', (ev) => {
    try {
      const m = JSON.parse(ev.data)
      if (m.method === 'Network.requestWillBeSent') {
        const u = m.params && m.params.request ? String(m.params.request.url || '') : ''
        if (u) netUrls.push(u)
      }
    } catch {
      /* ignore */
    }
  })
  try {
    await cdp.send('Network.enable')
  } catch {
    /* ignore */
  }

  /* ---------- CDP 小工具 ---------- */
  const sel = (t) => `[data-testid="${t}"]`
  const clickSel = (s) =>
    evaluate(`(() => { const b = document.querySelector(${JSON.stringify(s)}); if (!b) return false; b.click(); return true })()`)
  const clickT = (t) => clickSel(sel(t))
  const textSel = (s) =>
    evaluate(`(() => { const e = document.querySelector(${JSON.stringify(s)}); return e ? String(e.textContent || '').trim() : '' })()`)
  const textOf = (t) => textSel(sel(t))
  const attrSel = (s, attr) =>
    evaluate(
      `(() => { const e = document.querySelector(${JSON.stringify(s)}); return e ? String(e.getAttribute(${JSON.stringify(attr)}) || '') : '' })()`
    )
  const attrOf = (t, attr) => attrSel(sel(t), attr)
  const countSel = (s) => evaluate(`document.querySelectorAll(${JSON.stringify(s)}).length`)
  const countOf = (t) => countSel(sel(t))

  const setField = (t, value) =>
    evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(sel(t))});
      if (!el) return { ok: false, reason: 'not-found' };
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value');
      if (!setter || !setter.set) return { ok: false, reason: 'no-setter' };
      setter.set.call(el, ${JSON.stringify(String(value))});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, value: String(el.value || '') };
    })()`)

  const setChoice = (t, candidates) => {
    const cands = (Array.isArray(candidates) ? candidates : [candidates]).map((c) => String(c))
    return evaluate(`(() => {
      const cands = ${JSON.stringify(cands)};
      const el = document.querySelector(${JSON.stringify(sel(t))});
      if (!el) return { ok: false, reason: 'not-found' };
      const match = (x) => { const s = String(x == null ? '' : x).trim(); return cands.some((c) => s === c); };
      if (el.tagName === 'SELECT') {
        const opts = Array.from(el.options);
        const hit = opts.find((o) => match(o.value) || match(o.textContent));
        if (!hit) return { ok: false, reason: 'no-option', options: opts.map((o) => String(o.value)) };
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
        setter.call(el, hit.value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return { ok: true, value: String(el.value) };
      }
      return { ok: false, reason: 'not-select' };
    })()`)
  }

  const valueOf = (t) =>
    evaluate(`(() => { const el = document.querySelector(${JSON.stringify(sel(t))}); return el ? String(el.value || '') : '' })()`)

  async function waitDom(expression, timeoutMs = 20000, stepMs = 200) {
    const deadline = Date.now() + timeoutMs
    let last = null
    for (;;) {
      try {
        last = await evaluate(expression)
      } catch {
        last = null
      }
      if (last) return last
      if (Date.now() > deadline) return last
      await sleep(stepMs)
    }
  }
  const waitText = (t, substr, timeoutMs = 15000) =>
    waitDom(
      `(() => { const e = document.querySelector(${JSON.stringify(sel(t))}); return !!(e && String(e.textContent || '').includes(${JSON.stringify(substr)})) })()`,
      timeoutMs
    )
  const waitAttr = (t, attr, val, timeoutMs = 15000) =>
    waitDom(
      `(() => { const e = document.querySelector(${JSON.stringify(sel(t))}); return !!(e && e.getAttribute(${JSON.stringify(attr)}) === ${JSON.stringify(val)}) })()`,
      timeoutMs
    )
  const waitMetric = (role, name, expected, timeoutMs = 15000) =>
    waitDom(
      `(() => { const e = document.querySelector(${JSON.stringify(sel(`ecrp-metric-${role}-${name}`))}); return !!(e && String(e.textContent || '').trim() === ${JSON.stringify(expected)}) })()`,
      timeoutMs
    )

  /* ---------- 2. 入口：活动栏「电商」→ 第六页签「经营报告」 ---------- */
  const entered = await clickT('act-ecommerce')
  const viewShown = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 15000)
  check('活动栏「电商」入口可进电商视图（ecom-view）', entered === true && viewShown === true)
  if (!viewShown) {
    skip('经营报告其余断言', '电商视图不可达（ecom-view 未出现）')
    throw new Error('电商视图未出现 ⇒ 无法继续（可能 out/ 是旧构建）')
  }
  const tabClicked = await clickT('ec-tab-reports')
  const panelShown = await waitDom(`!!document.querySelector('[data-testid="ec-reports-panel"]')`, 20000)
  check('第六页签「经营报告」可打开（ec-reports-panel 出现）', tabClicked === true && panelShown === true, `tab=${tabClicked} panel=${panelShown}`)

  /* ---------- 3. 元信息：7 类报告 / 5 种角色 / 本地口径声明 ---------- */
  const metaReady = await waitDom(
    `document.querySelectorAll('[data-testid="ecrp-type"] option').length === 7 && document.querySelectorAll('[data-testid="ecrp-role"] option').length === 5`,
    20000
  )
  const typeVals = await evaluate(
    `Array.from(document.querySelectorAll('[data-testid="ecrp-type"] option')).map((o) => String(o.value || ''))`
  )
  const roleVals = await evaluate(
    `Array.from(document.querySelectorAll('[data-testid="ecrp-role"] option')).map((o) => String(o.value || ''))`
  )
  const headText = await evaluate(`String(document.body.innerText || '')`)
  check(
    '报告类型 7 种（operations..ads）+ 数据角色 5 种（operation..competitor）',
    metaReady === true &&
      Array.isArray(typeVals) &&
      typeVals.join(',') === 'operations,diagnosis,review,single,crowd,opportunity,ads' &&
      Array.isArray(roleVals) &&
      roleVals.join(',') === 'operation,market,product,ads,competitor',
    `types=${(typeVals || []).join(',')} roles=${(roleVals || []).join(',')}`
  )
  check(
    '本地口径声明常驻（纯本地确定性计算 / 不调用模型 / 数据不足）',
    headText.includes('纯本地确定性计算') && headText.includes('不调用模型') && headText.includes('数据不足'),
    headText.includes('纯本地确定性计算') ? 'notice=ok' : 'notice=missing'
  )

  /* ---------- 4. 读取经营日报表（自动字段识别 + 非法路径报错） ---------- */
  await setChoice('ecrp-role', ['operation'])
  await setField('ecrp-path', OP_FILE)
  await clickT('ecrp-add-dataset')
  const opAdded = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecrp-dataset-0"]'); return !!(e && e.getAttribute('data-rowcount') === '2' && e.getAttribute('data-role') === 'operation') })()`,
    15000
  )
  const opNotice = await textOf('ecrp-notice')
  const opMaps = {
    date: await valueOf('ecrp-map-0-date'),
    uv: await valueOf('ecrp-map-0-uv'),
    pv: await valueOf('ecrp-map-0-pv'),
    orders: await valueOf('ecrp-map-0-orders'),
    buyers: await valueOf('ecrp-map-0-buyers'),
    gmv: await valueOf('ecrp-map-0-gmv'),
    cartUsers: await valueOf('ecrp-map-0-cartUsers'),
    refundRate: await valueOf('ecrp-map-0-refundRate')
  }
  const opDatasetText = await textOf('ecrp-dataset-0')
  check(
    '读取经营日报：2 行 / 8 列，自动识别 8 个字段（日期/访客数/浏览量/订单/买家/支付金额/加购/退款率）',
    opAdded === true &&
      opNotice.includes('2 行') &&
      opNotice.includes('已识别 8 个字段') &&
      opMaps.date === '日期' &&
      opMaps.uv === '访客数' &&
      opMaps.pv === '浏览量' &&
      opMaps.orders === '支付订单数' &&
      opMaps.buyers === '支付买家数' &&
      opMaps.gmv === '支付金额' &&
      opMaps.cartUsers === '加购人数' &&
      opMaps.refundRate === '退款率',
    `notice=${opNotice} maps=${JSON.stringify(opMaps)}`
  )
  check(
    '经营数据角色缺失关键字段预提示（销量 / 收藏人数 / 退款金额）',
    opDatasetText.includes('缺失字段') && opDatasetText.includes('销量') && opDatasetText.includes('收藏人数') && opDatasetText.includes('退款金额'),
    opDatasetText.slice(0, 100)
  )

  await setField('ecrp-path', path.join(FIXTURE_DIR, 'not-exist.xlsx'))
  await clickT('ecrp-add-dataset')
  const missingPathNotice = await waitText('ecrp-notice', 'TABLE_NOT_FOUND', 12000)
  const dsCountAfterBad = await evaluate(`document.querySelectorAll('[data-testid^="ecrp-dataset-"][data-role]').length`)
  check(
    '非法路径读取失败如实报错（TABLE_NOT_FOUND）且不新增数据集',
    missingPathNotice === true && dsCountAfterBad === 1,
    `count=${dsCountAfterBad} notice=${(await textOf('ecrp-notice')).slice(0, 70)}`
  )

  /* ---------- 5. 再加广告投放表 → 生成报告 ---------- */
  await setChoice('ecrp-role', ['ads'])
  await setField('ecrp-path', ADS_FILE)
  await clickT('ecrp-add-dataset')
  const adsAdded = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecrp-dataset-1"]'); return !!(e && e.getAttribute('data-rowcount') === '2' && e.getAttribute('data-role') === 'ads') })()`,
    15000
  )
  const adsMaps = {
    keyword: await valueOf('ecrp-map-1-keyword'),
    impressions: await valueOf('ecrp-map-1-impressions'),
    clicks: await valueOf('ecrp-map-1-clicks'),
    adSpend: await valueOf('ecrp-map-1-adSpend'),
    gmv: await valueOf('ecrp-map-1-gmv'),
    orders: await valueOf('ecrp-map-1-orders'),
    roi: await valueOf('ecrp-map-1-roi')
  }
  check(
    '广告投放表自动识别（关键词/展现量/点击量/花费/支付金额/支付订单数/ROI）',
    adsAdded === true &&
      adsMaps.keyword === '关键词' &&
      adsMaps.impressions === '展现量' &&
      adsMaps.clicks === '点击量' &&
      adsMaps.adSpend === '花费' &&
      adsMaps.gmv === '支付金额' &&
      adsMaps.orders === '支付订单数' &&
      adsMaps.roi === 'ROI',
    JSON.stringify(adsMaps)
  )

  await setChoice('ecrp-type', ['operations'])
  await setField('ecrp-title', '12 月经营分析')
  await setField('ecrp-notes', 'E9 套件验证')
  await clickT('ecrp-generate')
  const genReady = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecrp-report-id"]'); const s = e ? String(e.textContent || '').trim() : ''; return s.length > 0 && document.querySelector('[data-testid="ecrp-metric-operation-uv"]') ? s : '' })()`,
    20000
  )
  const reportId1 = String(genReady || '').trim()
  const uvWaited = await waitMetric('operation', 'uv', '2,200', 15000)
  const gmvWaited = await waitMetric('operation', 'gmv', '¥6,580.00', 15000)
  const reportTitle = await textOf('ecrp-report-title')
  const reportType = await textOf('ecrp-report-type')
  const reportPeriod = await textOf('ecrp-report-period')
  const reportStale0 = await attrOf('ecrp-report-stale', 'data-stale')
  check(
    '生成报告：reportId 展示（rp- 前缀）+ 标题/类型/数据区间/stale=false',
    /^rp-[a-z0-9]+-[a-f0-9]+$/.test(reportId1) &&
      reportTitle === '12 月经营分析' &&
      reportType === '经营分析' &&
      reportPeriod === '2026-12-01 ~ 2026-12-02' &&
      reportStale0 === 'false',
    `id=${reportId1} title=${reportTitle} type=${reportType} period=${reportPeriod}`
  )

  const metrics = {
    uv: await textOf('ecrp-metric-operation-uv'),
    uvSrc: await textOf('ecrp-metric-src-operation-uv'),
    pv: await textOf('ecrp-metric-operation-pv'),
    orders: await textOf('ecrp-metric-operation-orders'),
    ordersSrc: await textOf('ecrp-metric-src-operation-orders'),
    buyers: await textOf('ecrp-metric-operation-buyers'),
    gmv: await textOf('ecrp-metric-operation-gmv'),
    cartUsers: await textOf('ecrp-metric-operation-cartUsers'),
    cvr: await textOf('ecrp-metric-operation-cvr'),
    cvrMissing: await attrOf('ecrp-metric-row-operation-cvr', 'data-missing'),
    refundRate: await textOf('ecrp-metric-operation-refundRate'),
    favVal: await textOf('ecrp-metric-operation-favoriteRate'),
    favMissing: await attrOf('ecrp-metric-row-operation-favoriteRate', 'data-missing'),
    favSrc: await textOf('ecrp-metric-src-operation-favoriteRate'),
    opRoiVal: await textOf('ecrp-metric-operation-roi'),
    opRoiSrc: await textOf('ecrp-metric-src-operation-roi'),
    adsAdSpend: await textOf('ecrp-metric-ads-adSpend'),
    adsGmv: await textOf('ecrp-metric-ads-gmv'),
    adsCtr: await textOf('ecrp-metric-ads-ctr'),
    adsRoi: await textOf('ecrp-metric-ads-roi'),
    adsRoiSrc: await textOf('ecrp-metric-src-ads-roi'),
    quality: await textOf('ecrp-quality'),
    missing: await textOf('ecrp-missing')
  }
  check(
    '核心指标汇总与来源行可回溯（访客 2,200 / 浏览量 6,600 / 订单 34 / 买家 29 / 支付金额 ¥6,580.00 / 加购 270）',
    uvWaited === true &&
      gmvWaited === true &&
      metrics.uv === '2,200' &&
      metrics.uvSrc === '1,2' &&
      metrics.pv === '6,600' &&
      metrics.orders === '34' &&
      metrics.ordersSrc === '1,2' &&
      metrics.buyers === '29' &&
      metrics.gmv === '¥6,580.00' &&
      metrics.cartUsers === '270' &&
      metrics.cvrMissing === 'false',
    `uv=${metrics.uv} pv=${metrics.pv} orders=${metrics.orders} gmv=${metrics.gmv} src=${metrics.uvSrc}`
  )
  check(
    '派生指标口径正确（转化率 1.55% / 退款率 1.75% / 广告花费 ¥1,300.00 / 广告支付金额 ¥9,400.00 / 点击率 5.60% / ROI 7.23）',
    metrics.cvr === '1.55%' &&
      metrics.refundRate === '1.75%' &&
      metrics.adsAdSpend === '¥1,300.00' &&
      metrics.adsGmv === '¥9,400.00' &&
      metrics.adsCtr === '5.60%' &&
      metrics.adsRoi === '7.23' &&
      metrics.adsRoiSrc === '1,2',
    `cvr=${metrics.cvr} refund=${metrics.refundRate} spend=${metrics.adsAdSpend} ctr=${metrics.adsCtr} roi=${metrics.adsRoi}`
  )
  check(
    '缺字段指标一律「数据不足」且来源行 —（经营数据收藏率/投入产出比）',
    metrics.favMissing === 'true' && metrics.favVal === '数据不足' && metrics.favSrc === '—' && metrics.opRoiVal === '数据不足' && metrics.opRoiSrc === '—',
    `fav=${metrics.favVal} roi=${metrics.opRoiVal}`
  )
  check(
    '质量声明 5 项数据不足（经营数据·收藏率、投入产出比；广告投放·支付转化率、访客价值、退款率）',
    metrics.quality === '数据不足项：5 项' &&
      metrics.missing.includes('经营数据·收藏率') &&
      metrics.missing.includes('经营数据·投入产出比') &&
      metrics.missing.includes('广告投放·支付转化率') &&
      metrics.missing.includes('广告投放·访客价值') &&
      metrics.missing.includes('广告投放·退款率'),
    `${metrics.quality} · ${metrics.missing}`
  )

  const diagCodes = await evaluate(
    `Array.from(document.querySelectorAll('[data-testid="ecrp-diagnosis"]')).map((e) => String(e.getAttribute('data-code') || ''))`
  )
  const actionCodes = await evaluate(
    `Array.from(document.querySelectorAll('[data-testid="ecrp-action"]')).map((e) => String(e.getAttribute('data-code') || ''))`
  )
  check(
    '诊断命中确定性规则（cvr_low / cart_abandon / data_insufficient）且行动计划一一对应',
    Array.isArray(diagCodes) &&
      diagCodes.includes('cvr_low') &&
      diagCodes.includes('cart_abandon') &&
      diagCodes.includes('data_insufficient') &&
      Array.isArray(actionCodes) &&
      actionCodes.includes('cvr_low') &&
      actionCodes.includes('cart_abandon') &&
      actionCodes.length >= 3,
    `diag=${(diagCodes || []).join(',')} action=${(actionCodes || []).join(',')}`
  )

  const metaEval = await evaluate(
    `(async () => { try { return await window.ecclaw.ecommerce.reportsMeta() } catch (e) { return { ok: false, error: String((e && e.message) || e) } } })()`
  )
  const reportsDir = metaEval && metaEval.meta && metaEval.meta.dirs ? String(metaEval.meta.dirs.reportsDir || '') : ''
  const reportFile1 = reportsDir ? path.join(reportsDir, reportId1, 'report.json') : ''
  const inputsFile1 = reportsDir ? path.join(reportsDir, reportId1, 'inputs.json') : ''
  let diskReport1 = null
  let diskInputs1 = null
  try {
    diskReport1 = JSON.parse(fs.readFileSync(reportFile1, 'utf8'))
  } catch {
    diskReport1 = null
  }
  try {
    diskInputs1 = JSON.parse(fs.readFileSync(inputsFile1, 'utf8'))
  } catch {
    diskInputs1 = null
  }
  check(
    '报告落盘：report.json（EC_REPORT_V1，insufficientCount=5）+ inputs.json（EC_REPORT_INPUTS_V1，2 份输入）',
    Boolean(reportFile1 && fs.existsSync(reportFile1) && fs.existsSync(inputsFile1)) &&
      Boolean(diskReport1) &&
      diskReport1.schema === 'EC_REPORT_V1' &&
      diskReport1.reportId === reportId1 &&
      diskReport1.quality &&
      diskReport1.quality.insufficientCount === 5 &&
      Boolean(diskInputs1) &&
      diskInputs1.schema === 'EC_REPORT_INPUTS_V1' &&
      Array.isArray(diskInputs1.datasets) &&
      diskInputs1.datasets.length === 2,
    `reportsDir=${reportsDir} report=${Boolean(diskReport1)} inputs=${Boolean(diskInputs1)}`
  )

  /* ---------- 6. 映射校正：清空支付订单数 → 恢复 ---------- */
  const createdAtBefore = await textOf('ecrp-report-created')
  await setChoice('ecrp-remap-operation-orders', ['', '（不映射）'])
  const remapOff = await waitMetric('operation', 'cvr', '数据不足', 15000)
  await sleep(200)
  const offCvrSrc = await textOf('ecrp-metric-src-operation-cvr')
  const offOrdersRows = await countOf('ecrp-metric-row-operation-orders')
  const offDatasetMissing = await attrOf('ecrp-report-dataset-operation', 'data-missing')
  const offMissing = await textOf('ecrp-missing')
  const offNotice = await textOf('ecrp-notice')
  let offDisk = null
  try {
    offDisk = JSON.parse(fs.readFileSync(reportFile1, 'utf8'))
  } catch {
    offDisk = null
  }
  const offMapping = offDisk && offDisk.datasets && offDisk.datasets[0] ? offDisk.datasets[0].mapping : {}
  check(
    '映射校正（清空支付订单数）：转化率降级数据不足、来源行 —、订单指标行消失、数据集缺失字段含支付订单数',
    remapOff === true &&
      offCvrSrc === '—' &&
      offOrdersRows === 0 &&
      offDatasetMissing.includes('支付订单数') &&
      offMissing.includes('支付转化率') &&
      offNotice.includes('已校正字段映射：orders'),
    `cvrSrc=${offCvrSrc} rows=${offOrdersRows} ds=${offDatasetMissing} notice=${offNotice.slice(0, 50)}`
  )
  check(
    '映射校正落盘：report.json 中 operation.mapping.orders=null，reportId 与 createdAt 保持不变',
    Boolean(offDisk) &&
      offMapping.orders === null &&
      offDisk.reportId === reportId1 &&
      String(offDisk.createdAt || '') === createdAtBefore,
    `orders=${offMapping.orders} createdAt=${offDisk && offDisk.createdAt}`
  )

  await setChoice('ecrp-remap-operation-orders', ['支付订单数'])
  const remapOn = await waitMetric('operation', 'cvr', '1.55%', 15000)
  const ordersBack = await waitMetric('operation', 'orders', '34', 15000)
  const restoredMissing = await attrOf('ecrp-report-dataset-operation', 'data-missing')
  const restoredQuality = await textOf('ecrp-quality')
  check(
    '映射校正（恢复支付订单数）：转化率回到 1.55%、订单 34，缺失项回到 5 项',
    remapOn === true && ordersBack === true && !restoredMissing.includes('支付订单数') && restoredQuality === '数据不足项：5 项',
    `quality=${restoredQuality} ds=${restoredMissing}`
  )

  /* ---------- 7. 导出 md / csv / xlsx ---------- */
  const exportPath = async (fmt) => {
    await clickT(`ecrp-export-${fmt}`)
    const p = await waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecrp-export-path"]'); const s = e ? String(e.textContent || '').trim() : ''; return s.toLowerCase().endsWith('.${fmt}') ? s : '' })()`,
      20000
    )
    return String(p || '').trim()
  }

  const mdPath = await exportPath('md')
  let mdText = ''
  try {
    mdText = fs.readFileSync(mdPath, 'utf8')
  } catch {
    mdText = ''
  }
  check(
    '导出 Markdown：report-<id>.md 落盘，含标题/五章/口径声明/数据不足 5 项',
    Boolean(mdPath) &&
      path.basename(mdPath) === `report-${reportId1}.md` &&
      mdText.includes('# 12 月经营分析') &&
      mdText.includes('## 一、数据概况') &&
      mdText.includes('## 二、核心指标') &&
      mdText.includes('## 三、业务诊断') &&
      mdText.includes('## 四、行动计划') &&
      mdText.includes('## 五、口径与限制') &&
      mdText.includes('¥6,580.00') &&
      mdText.includes('1.55%') &&
      mdText.includes('数据不足项：5 项'),
    `path=${mdPath} len=${mdText.length}`
  )

  const csvPath = await exportPath('csv')
  let csvText = ''
  try {
    csvText = fs.readFileSync(csvPath, 'utf8')
  } catch {
    csvText = ''
  }
  const csvHead = csvText.replace(/^\uFEFF/, '').split('\r\n')[0]
  check(
    '导出 CSV：首行表头「区块,指标/项目,数值/内容,口径/等级,来源行」+ 含经营数据·访客数与口径与限制',
    Boolean(csvPath) &&
      path.basename(csvPath) === `report-${reportId1}.csv` &&
      csvHead === '区块,指标/项目,数值/内容,口径/等级,来源行' &&
      csvText.includes('经营数据·访客数') &&
      csvText.includes('口径与限制'),
    `head=${csvHead} path=${csvPath}`
  )

  const xlsxPath = await exportPath('xlsx')
  const xlsxExists = Boolean(xlsxPath) && fs.existsSync(xlsxPath)
  let xlsxRb = null
  if (xlsxExists) {
    xlsxRb = await evaluate(
      `(async () => { try { return await window.ecclaw.ecommerce.linkPlanReadTable({ path: ${JSON.stringify(xlsxPath)} }) } catch (e) { return { ok: false, error: String((e && e.message) || e) } } })()`
    )
  }
  check(
    '导出 XLSX：report-<id>.xlsx 可被 linkPlanReadTable 回读（sheet=经营报告 / 5 列 / 首行数据概况）',
    xlsxExists &&
      Boolean(xlsxRb) &&
      xlsxRb.ok === true &&
      xlsxRb.sheetName === '经营报告' &&
      Array.isArray(xlsxRb.columns) &&
      xlsxRb.columns.join('|') === '区块|指标/项目|数值/内容|口径/等级|来源行' &&
      Array.isArray(xlsxRb.rows) &&
      xlsxRb.rows.length >= 10 &&
      xlsxRb.rows[0] &&
      xlsxRb.rows[0][0] === '数据概况',
    `ok=${xlsxRb && xlsxRb.ok} code=${xlsxRb && xlsxRb.code} sheet=${xlsxRb && xlsxRb.sheetName} rows=${xlsxRb && xlsxRb.rows ? xlsxRb.rows.length : 0}`
  )

  /* ---------- 8. 缺字段报告（仅经营简表） ---------- */
  await clickT('ecrp-dataset-remove-0')
  const afterRm1 = await waitDom(`document.querySelectorAll('[data-testid^="ecrp-dataset-"][data-role]').length === 1`, 10000)
  await clickT('ecrp-dataset-remove-0')
  const afterRm0 = await waitDom(`document.querySelectorAll('[data-testid^="ecrp-dataset-"][data-role]').length === 0`, 10000)
  check('草稿数据集可移除（2 → 1 → 0）', afterRm1 === true && afterRm0 === true)
  await setChoice('ecrp-role', ['operation'])
  await setField('ecrp-path', PARTIAL_FILE)
  await clickT('ecrp-add-dataset')
  const partialAdded = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecrp-dataset-0"]'); return !!(e && e.getAttribute('data-rowcount') === '2' && e.getAttribute('data-role') === 'operation') })()`,
    15000
  )
  await setField('ecrp-title', '数据不足示例')
  await clickT('ecrp-generate')
  const partialReady = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecrp-report-id"]'); const s = e ? String(e.textContent || '').trim() : ''; return s && s !== ${JSON.stringify(reportId1)} ? s : '' })()`,
    20000
  )
  const reportId2 = String(partialReady || '').trim()
  const pUv = await textOf('ecrp-metric-operation-uv')
  const pCvr = await textOf('ecrp-metric-operation-cvr')
  const pCvrSrc = await textOf('ecrp-metric-src-operation-cvr')
  const pCvrMissing = await attrOf('ecrp-metric-row-operation-cvr', 'data-missing')
  const pMissing = await textOf('ecrp-missing')
  const pQuality = await textOf('ecrp-quality')
  const pDatasetMissing = await attrOf('ecrp-report-dataset-operation', 'data-missing')
  const pDiagData = await countSel('[data-testid="ecrp-diagnosis"][data-code="data_insufficient"]')
  check(
    '缺字段报告：新 reportId，访客正常 2,200 而转化率「数据不足」（来源行 — / data-missing=true）',
    Boolean(reportId2) && reportId2 !== reportId1 && pUv === '2,200' && pCvr === '数据不足' && pCvrSrc === '—' && pCvrMissing === 'true',
    `id=${reportId2} uv=${pUv} cvr=${pCvr} src=${pCvrSrc}`
  )
  check(
    '缺字段报告：数据不足 6 项（含客单价/加购率/收藏率/退款率/投入产出比）+ 数据集缺失含支付订单数/浏览量 + data_insufficient 诊断',
    partialAdded === true &&
      pQuality === '数据不足项：6 项' &&
      pMissing.includes('经营数据·支付转化率') &&
      pMissing.includes('经营数据·客单价') &&
      pMissing.includes('经营数据·投入产出比') &&
      pDatasetMissing.includes('支付订单数') &&
      pDatasetMissing.includes('浏览量') &&
      pDatasetMissing.includes('退款率') &&
      pDiagData === 1,
    `${pQuality} · ${pMissing} · ${pDatasetMissing}`
  )
  const reportFile2 = reportsDir ? path.join(reportsDir, reportId2, 'report.json') : ''
  let diskReport2 = null
  try {
    diskReport2 = JSON.parse(fs.readFileSync(reportFile2, 'utf8'))
  } catch {
    diskReport2 = null
  }
  check(
    '缺字段报告落盘：report.json 存在且 insufficientCount=6',
    Boolean(diskReport2 && diskReport2.reportId === reportId2 && diskReport2.quality && diskReport2.quality.insufficientCount === 6),
    `report2=${Boolean(diskReport2)}`
  )

  /* ---------- 9. stale：输入文件变化 → 失效；恢复 → 有效 ---------- */
  await setChoice('ecrp-report-select', [reportId1])
  const backTo1 = await waitDom(
    `(() => { const id = document.querySelector('[data-testid="ecrp-report-id"]'); const t = document.querySelector('[data-testid="ecrp-report-title"]'); const st = document.querySelector('[data-testid="ecrp-report-stale"]'); return !!(id && String(id.textContent || '').trim() === ${JSON.stringify(reportId1)} && t && String(t.textContent || '').trim() === '12 月经营分析' && st && st.getAttribute('data-stale') === 'false') })()`,
    15000
  )
  check('回切第一份报告：reportId / 标题 / 有效状态一致（stale=false）', backTo1 === true)

  const originalOpBytes = fs.readFileSync(OP_FILE)
  const partialBytes = fs.readFileSync(PARTIAL_FILE)
  fs.writeFileSync(OP_FILE, partialBytes)
  await clickT('ecrp-reload')
  const staleTrue = await waitAttr('ecrp-report-stale', 'data-stale', 'true', 15000)
  const staleText = await textOf('ecrp-report-stale')
  const listStale = await evaluate(
    `(async () => { try { const r = await window.ecclaw.ecommerce.reportsList(); const hit = (r.reports || []).find((x) => x.reportId === ${JSON.stringify(reportId1)}); return hit ? Boolean(hit.stale) : null } catch (e) { return null } })()`
  )
  check(
    '输入文件变化 ⇒ 刷新后报告失效（stale=true，文案含数据已变化/内容已变化 + 文件名），列表摘要 stale=true',
    staleTrue === true &&
      staleText.includes('数据已变化') &&
      staleText.includes('内容已变化') &&
      staleText.includes('e9-operation.xlsx') &&
      listStale === true,
    `text=${staleText.slice(0, 90)} list=${listStale}`
  )
  fs.writeFileSync(OP_FILE, originalOpBytes)
  await clickT('ecrp-reload')
  const staleFalse = await waitAttr('ecrp-report-stale', 'data-stale', 'false', 15000)
  const validText = await textOf('ecrp-report-stale')
  check('恢复输入文件后刷新 ⇒ stale=false（输入未变化）', staleFalse === true && validText.includes('输入未变化'), validText.slice(0, 60))

  /* ---------- 10. 重新生成：新 reportId、stale=false ---------- */
  await clickT('ecrp-dataset-remove-0')
  await waitDom(`document.querySelectorAll('[data-testid^="ecrp-dataset-"][data-role]').length === 0`, 10000)
  await setChoice('ecrp-role', ['operation'])
  await setField('ecrp-path', OP_FILE)
  await clickT('ecrp-add-dataset')
  await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecrp-dataset-0"]'); return !!(e && e.getAttribute('data-role') === 'operation' && e.getAttribute('data-rowcount') === '2') })()`,
    15000
  )
  await setChoice('ecrp-role', ['ads'])
  await setField('ecrp-path', ADS_FILE)
  await clickT('ecrp-add-dataset')
  await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecrp-dataset-1"]'); return !!(e && e.getAttribute('data-role') === 'ads' && e.getAttribute('data-rowcount') === '2') })()`,
    15000
  )
  await setField('ecrp-title', '复算报告')
  await clickT('ecrp-generate')
  const regenerated = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecrp-report-id"]'); const s = e ? String(e.textContent || '').trim() : ''; return s && s !== ${JSON.stringify(reportId1)} && s !== ${JSON.stringify(reportId2)} ? s : '' })()`,
    20000
  )
  const reportId3 = String(regenerated || '').trim()
  const regenUv = await waitMetric('operation', 'uv', '2,200', 15000)
  const regenStale = await attrOf('ecrp-report-stale', 'data-stale')
  const regenQuality = await textOf('ecrp-quality')
  check(
    '恢复输入后重新生成：新 reportId（三份独立报告）、stale=false、访客 2,200、数据不足 5 项',
    Boolean(reportId3) && regenUv === true && regenStale === 'false' && regenQuality === '数据不足项：5 项',
    `id=${reportId3} stale=${regenStale} quality=${regenQuality}`
  )

  /* ---------- 11. 重载渲染进程后的持久化 ---------- */
  await evaluate('location.reload()')
  await sleep(2500)
  const afterReload = await waitDom(`!!document.querySelector('[data-testid="act-ecommerce"]')`, 30000)
  const entered2 = await clickT('act-ecommerce')
  const view2 = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 15000)
  const tab2 = await clickT('ec-tab-reports')
  const panel2 = await waitDom(`!!document.querySelector('[data-testid="ec-reports-panel"]')`, 20000)
  const listIds = await waitDom(
    `(() => { const opts = Array.from(document.querySelectorAll('[data-testid="ecrp-report-select"] option')).map((o) => String(o.value || '')); return opts.includes(${JSON.stringify(reportId1)}) && opts.includes(${JSON.stringify(reportId2)}) && opts.includes(${JSON.stringify(reportId3)}) ? opts : null })()`,
    20000
  )
  const reloadedTitle = await textOf('ecrp-report-title')
  const reloadedId = await textOf('ecrp-report-id')
  check(
    '重载渲染进程后持久化：三份报告可选，自动加载最新「复算报告」',
    afterReload === true &&
      entered2 === true &&
      view2 === true &&
      tab2 === true &&
      panel2 === true &&
      Array.isArray(listIds) &&
      listIds.includes(reportId1) &&
      listIds.includes(reportId2) &&
      listIds.includes(reportId3) &&
      reloadedTitle === '复算报告' &&
      reloadedId === reportId3,
    `loaded=${reloadedId} title=${reloadedTitle} opts=${Array.isArray(listIds) ? listIds.length : 0}`
  )

  let reportDirs = []
  try {
    reportDirs = reportsDir
      ? fs.readdirSync(reportsDir).filter((n) => fs.existsSync(path.join(reportsDir, n, 'report.json')))
      : []
  } catch {
    reportDirs = []
  }
  check(
    '报告目录落盘 3 份独立报告（report.json 各就各位）',
    reportDirs.length === 3 && reportDirs.includes(reportId1) && reportDirs.includes(reportId2) && reportDirs.includes(reportId3),
    `dirs=${reportDirs.join(',')}`
  )

  /* ---------- 12. 零外呼 ---------- */
  const netBad = netUrls.filter(
    (u) =>
      /^https?:\/\//i.test(u) &&
      !/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/)/i.test(u) &&
      !/devtools/i.test(u)
  )
  check(
    '零外呼：CDP Network 捕获的非本机 http(s) 请求 0 条（纯本地确定性计算）',
    netBad.length === 0,
    `net=${netUrls.length} bad=${netBad.length} ${netBad.slice(0, 3).join(' ')}`
  )

  process.exitCode = failed.length === 0 ? 0 : 1
})()
  .catch((err) => {
    console.error(`[${SUITE_NAME}] ERROR`, err && err.stack ? err.stack : err)
    process.exitCode = 1
  })
  .finally(() => {
    try {
      if (ws) ws.close()
    } catch {
      /* ignore */
    }
    if (inst) {
      stopSandboxInstance(inst.pid)
      inst = null
    }
    try {
      killElectronByUserDataDir(USER_DATA)
    } catch {
      /* ignore */
    }
    console.log(`\n=== ${SUITE_NAME}: PASS=${passed.length} FAIL=${failed.length} SKIP=${skipped.length} ===`)
  })
  .then(() => {
    process.exit(process.exitCode || 0)
  })

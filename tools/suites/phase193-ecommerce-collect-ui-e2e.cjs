// 第一百九十三阶段 · E6a：电商工具箱数据采集面板 GUI e2e（主进程 runner + IPC + 原生视图闭环）
//
// 口径（与界面契约一一对应）：
//   ① 活动栏 act-ecommerce → ecom-view；元数据来自主进程（3 类型 / 6 时间档 / 来源二选一 / 合规提示）；
//   ② 非法日期档走 IPC 新建被拒（DATE_TYPE_INVALID）；
//   ③ 界面新建接口 JSON 任务（7天 / 间隔 9000-3000 归一 / 最多 3 页），选项条展示归一结果；
//   ④ 无效 JSON 导入不终止任务（仍 running），诊断按钮给出 INVALID_PAYLOAD + 建议；
//   ⑤ 离线导入夹具 JSON：3 行、第 1 页、下次间隔 ms；重复导入仍 3 行、第 2 页；
//      第 3 页含新行 → 4 行、到上限停采（max_pages）+ 诊断「最大采集页数」；
//   ⑥ 导出 Excel（PK 头）/ CSV（UTF-8 BOM + 排名 + 首行商品）/ 复制提示；
//   ⑦ 不限页数任务：导入 → 停止（manual_stop）→ 清空（0 行 / 0 页 / running）；
//   ⑧ 页面表格来源：粘贴 12 列中文表头表格 HTML 解析 1 行；
//   ⑨ 衍生采集：计划 3 词（去重 / 自定义衍生词 / 上限 50 页/词 / 合计 150 页）、空词报错；
//      新建衍生任务（2 词）→ 保温杯 1/2 → 2/2 停（会话仍 running）→ 第 3 次被拒（上限）→ 户外水壶 1/2（共 6 行）
//      → 导出 CSV 含「衍生词」列与「户外水壶」；
//   ⑩ reload 重进：4 个任务在册、衍生任务（6 行）持久化仍在。
//
// 铁律：
//   - 不自 spawn electron.exe，一律走 tools/lib/launch-sandbox-instance.cjs（沙箱桌面 + show:false，不抢前台）；
//   - 独立端口（CDP 9267）与隔离 user-data（TMP/phase193-userdata）；不使用 OS 级真按键；
//   - 全部数据来自仓库内夹具（tools/fixtures/ecommerce/sycm-keywords.json），不访问真实站点、不发起模型外呼。
const fs = require('node:fs')
const path = require('node:path')
const {
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  resetTempDir,
  killElectronByUserDataDir
} = require('../lib/launch-sandbox-instance.cjs')
const { connect, client } = require('../lib/cdp-client.cjs')
const { TMP } = require('../lib/suite-paths.cjs')

const CDP_PORT = Number(process.env.ECCLAW_PHASE193_CDP_PORT || 9267)
const USER_DATA = path.join(TMP, 'phase193-userdata')
const STATE_DIR = path.join(USER_DATA, 'openclaw', '.openclaw')
const JOBS_DIR = path.join(STATE_DIR, 'ecommerce', 'collect-jobs')
const EXPORTS_DIR = path.join(STATE_DIR, 'ecommerce', 'exports')
const SUITE_NAME = 'phase193-ecommerce-collect-ui'
const FIXTURE_PATH = path.join(__dirname, '..', 'fixtures', 'ecommerce', 'sycm-keywords.json')

const FIXTURE = fs.readFileSync(FIXTURE_PATH, 'utf8')
const FIXTURE4 = (() => {
  const obj = JSON.parse(FIXTURE)
  obj.data.list.push({
    rank: 4,
    rankChange: '+1',
    title: '第四页新品保温杯 600ml',
    itemId: '7001004',
    itemPic: 'https://img.alicdn.com/k4.jpg',
    itemUrl: 'https://item.taobao.com/item.htm?id=7001004',
    shopName: '示范旗舰店',
    shopUrl: '',
    shopPic: '',
    uv: '1200',
    payBuyers: '60',
    keyword: '保温杯'
  })
  return JSON.stringify(obj)
})()

const TABLE_HTML = [
  '<table><thead><tr>',
  '<th>排名</th><th>排名环比</th><th>商品名称</th><th>商品ID</th>',
  '<th>商品图片URL</th><th>商品链接</th><th>店铺名称</th><th>店铺链接</th>',
  '<th>店铺图片URL</th><th>访客数(区间)</th><th>支付买家数(区间)</th><th>商品关键词</th>',
  '</tr></thead><tbody><tr>',
  '<td>1</td><td>+1</td><td>表格商品 500ml</td><td>7002001</td>',
  '<td>https://img.alicdn.com/t1.jpg</td><td>https://item.taobao.com/item.htm?id=7002001</td>',
  '<td>表格示范店</td><td></td><td></td><td>900</td><td>50</td><td>保温杯</td>',
  '</tr></tbody></table>'
].join('')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------------- 断言台账 ---------------- */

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

/* ---------------- 导出文件辅助 ---------------- */

function newestExport(ext) {
  try {
    const files = fs
      .readdirSync(EXPORTS_DIR)
      .filter((f) => f.toLowerCase().endsWith(ext))
      .map((f) => path.join(EXPORTS_DIR, f))
    files.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)
    return files[0] || ''
  } catch {
    return ''
  }
}

/* ---------------- 主流程 ---------------- */

let inst = null

;(async () => {
  resetTempDir(USER_DATA)

  /* ---------- 1. 起沙箱实例（不抢前台） ---------- */
  inst = launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: '',
    userDataDir: USER_DATA
  })
  check('沙箱实例已启动（独立端口 + 隔离 profile）', Boolean(inst && inst.pid), `pid=${inst && inst.pid} port=${CDP_PORT}`)

  const target = await waitForCdpTarget(CDP_PORT, (x) => x.url.includes('out/renderer/index.html'), {
    timeoutMs: 90000
  })
  const ws = await connect(target.webSocketDebuggerUrl)
  const cdp = client(ws)
  const { evaluate } = cdp
  await sleep(1500)

  /* ---------- CDP 小工具（只用 DOM，不做 OS 级按键） ---------- */

  const clickTestId = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)

  const setField = (testid, value) =>
    evaluate(`(() => {
      const el = document.querySelector('[data-testid="${testid}"]');
      if (!el) return { ok: false, reason: 'not-found' };
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value');
      if (!setter || !setter.set) return { ok: false, reason: 'no-setter' };
      setter.set.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, value: String(el.value || '') };
    })()`)

  const setSelect = (testid, value) =>
    evaluate(`(() => {
      const el = document.querySelector('[data-testid="${testid}"]');
      if (!el) return { ok: false, reason: 'not-found' };
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
      if (!setter || !setter.set) return { ok: false, reason: 'no-setter' };
      setter.set.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return { ok: true, value: String(el.value || '') };
    })()`)

  async function waitDom(expression, timeoutMs = 20000, stepMs = 250) {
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

  const textOf = (testid) =>
    evaluate(`(() => { const e = document.querySelector('[data-testid="${testid}"]'); return e ? String(e.textContent || '').trim() : '' })()`)

  const countOf = (testid) => evaluate(`document.querySelectorAll('[data-testid="${testid}"]').length`)

  const attrOf = (testid, attr) =>
    evaluate(`(() => { const e = document.querySelector('[data-testid="${testid}"]'); return e ? String(e.getAttribute('${attr}') || '') : '' })()`)

  const waitText = (testid, substr, timeoutMs = 15000) =>
    waitDom(
      `(() => { const e = document.querySelector('[data-testid="${testid}"]'); return !!(e && String(e.textContent || '').includes(${JSON.stringify(substr)})) })()`,
      timeoutMs,
      200
    )

  async function fillField(testid, value) {
    const r = await setField(testid, value)
    await sleep(120)
    return r
  }
  async function choose(testid, value) {
    const r = await setSelect(testid, value)
    await sleep(120)
    return r
  }

  const firstRowText = () =>
    evaluate(`(() => { const e = document.querySelector('[data-testid="ec-row"]'); return e ? String(e.textContent || '') : '' })()`)

  const entryInfo = (word) =>
    evaluate(
      `(() => { const e = document.querySelector('[data-testid="ec-derived-entry"][data-word="${word}"]'); return e ? { text: String(e.textContent || ''), status: String(e.getAttribute('data-status') || '') } : null })()`
    )

  const waitEntry = (word, needle, timeoutMs = 15000) =>
    waitDom(
      `(() => { const e = document.querySelector('[data-testid="ec-derived-entry"][data-word="${word}"]'); return !!(e && String(e.textContent || '').includes(${JSON.stringify(needle)})) })()`,
      timeoutMs,
      200
    )

  /* ---------- 2. 活动栏入口 → 电商视图 → 元数据 ---------- */
  const entered = await clickTestId('act-ecommerce')
  check('活动栏有「电商」入口（act-ecommerce）', entered === true, `click=${entered}`)
  const viewShown = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 15000, 250)
  check('进入电商工具箱视图（ecom-view 出现）', viewShown === true, `ecom-view=${viewShown}`)
  if (!viewShown) {
    skip('采集面板其余断言', '电商视图不可达（ecom-view 未出现）')
    throw new Error('电商视图未出现 ⇒ 无法继续（可能 out/ 是旧构建）')
  }

  const metaReady = await waitDom(`document.querySelectorAll('[data-testid="ec-kind"] option').length === 3`, 15000, 250)
  check('采集类型下拉 3 项（主进程元数据到达）', metaReady === true, `count=${await evaluate(`document.querySelectorAll('[data-testid="ec-kind"] option').length`)}`)
  const dateCount = await evaluate(`document.querySelectorAll('[data-testid="ec-date-type"] option').length`)
  check('时间档 6 项（不改动 + 30天/7天/日/周/月）', dateCount === 6, `count=${dateCount}`)
  const radiosOk = await evaluate(
    `!!document.querySelector('[data-testid="ec-source-table"]') && !!document.querySelector('[data-testid="ec-source-network"]')`
  )
  check('来源二选一（页面表格 / 接口 JSON）存在', radiosOk === true)
  const compliance = await textOf('ec-compliance')
  check('合规提示非空（ec-compliance）', compliance.length > 0, compliance.slice(0, 60))

  /* ---------- 3. IPC：非法日期档被拒 ---------- */
  const badDate = await evaluate(
    `(async () => { try { return await window.ecclaw.ecommerce.collectorCreate({ kind: 'sycm-keywords', dateType: '99天' }); } catch (err) { return { error: String(err) }; } })()`
  )
  check(
    'IPC 直接新建非法时间档 ⇒ ok:false / DATE_TYPE_INVALID',
    Boolean(badDate && badDate.ok === false && badDate.code === 'DATE_TYPE_INVALID'),
    JSON.stringify(badDate).slice(0, 140)
  )

  /* ---------- 4. 界面新建接口 JSON 任务（间隔反序由主进程归一） ---------- */
  await clickTestId('ec-source-network')
  await sleep(150)
  await choose('ec-kind', 'sycm-keywords')
  await choose('ec-date-type', '7天')
  await fillField('ec-min-interval', '9000')
  await fillField('ec-max-interval', '3000')
  await fillField('ec-max-pages', '3')
  await clickTestId('ec-create')
  const createdOk = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ec-options"]'); return !!(e && String(e.textContent || '').includes('最多 3 页')) })()`,
    15000,
    250
  )
  const optionsText = await textOf('ec-options')
  check(
    '新建接口 JSON 任务：选项条含 接口 JSON / 7天 / 3000–9000 / 最多 3 页',
    createdOk === true &&
      optionsText.includes('接口 JSON') &&
      optionsText.includes('7天') &&
      optionsText.includes('3000–9000') &&
      optionsText.includes('最多 3 页'),
    optionsText
  )
  check('新任务初始状态 running', (await attrOf('ec-progress', 'data-status')) === 'running')

  /* ---------- 5. 无效 JSON：不终止任务 + 诊断 INVALID_PAYLOAD ---------- */
  await fillField('ec-payload', '{oops')
  await clickTestId('ec-import')
  const noticeInvalid = await waitText('ec-notice', 'JSON', 15000)
  check('无效 JSON 导入提示含 JSON 失败原因', noticeInvalid === true, (await textOf('ec-notice')).slice(0, 120))
  check('无效 JSON 后任务仍 running（不终止采集）', (await attrOf('ec-progress', 'data-status')) === 'running')
  await clickTestId('ec-diagnose')
  const diagShown = await waitDom(`!!document.querySelector('[data-testid="ec-diag"]')`, 10000, 200)
  const diagCode = await attrOf('ec-diag', 'data-code')
  const diagMsg = await textOf('ec-diag-message')
  const diagSugCount = await countOf('ec-diag-suggestion')
  check('诊断给出 INVALID_PAYLOAD 且文案含 JSON', diagShown === true && diagCode === 'INVALID_PAYLOAD' && diagMsg.includes('JSON'), `code=${diagCode} msg=${diagMsg}`)
  check('诊断给修复建议（≥1 条）', diagSugCount >= 1, `count=${diagSugCount}`)

  /* ---------- 6. 离线导入夹具：第 1 页 3 行 ---------- */
  await fillField('ec-payload', FIXTURE)
  await clickTestId('ec-import')
  const page1Rows = await waitDom(`document.querySelectorAll('[data-testid="ec-row"]').length === 3`, 15000, 250)
  const rows1 = await countOf('ec-row')
  const row1Text = await firstRowText()
  const pages1 = await textOf('ec-pages-done')
  const delay1 = await textOf('ec-next-delay')
  check('导入夹具第 1 页：表内 3 行', page1Rows === true && rows1 === 3, `rows=${rows1}`)
  check('首行含 316L不锈钢保温杯 500ml', row1Text.includes('316L不锈钢保温杯 500ml'), row1Text.slice(0, 80))
  check('已完成页数含 1', pages1.includes('1'), pages1)
  check('下次间隔显示 ms（随机间隔已计划）', delay1.includes('ms'), delay1)

  /* ---------- 7. 重复导入同页：去重仍 3 行、页数 2、仍 running ---------- */
  await clickTestId('ec-import')
  const page2Done = await waitDom(`(() => { const e = document.querySelector('[data-testid="ec-pages-done"]'); return !!(e && String(e.textContent || '').includes('2')) })()`, 15000, 250)
  check('重复导入同页：仍 3 行（去重）', (await countOf('ec-row')) === 3 && page2Done === true, `rows=${await countOf('ec-row')} pages=${await textOf('ec-pages-done')}`)
  check('第 2 页后任务仍 running', (await attrOf('ec-progress', 'data-status')) === 'running')

  /* ---------- 8. 第 3 页含新行：4 行、到上限停采 + 诊断 ---------- */
  await fillField('ec-payload', FIXTURE4)
  await clickTestId('ec-import')
  const page3Done = await waitDom(`(() => { const e = document.querySelector('[data-testid="ec-row-count"]'); return !!(e && String(e.textContent || '').includes('4')) })()`, 15000, 250)
  const rows3 = await countOf('ec-row')
  const status3 = await attrOf('ec-progress', 'data-status')
  const reason3 = await textOf('ec-stop-reason')
  check('第 3 页含新行：表内 4 行', page3Done === true && rows3 === 4, `rows=${rows3}`)
  check('达最多 3 页 ⇒ 停采（stopped / max_pages）', status3 === 'stopped' && reason3.includes('max_pages'), `status=${status3} reason=${reason3}`)
  await clickTestId('ec-diagnose')
  const maxDiagShown = await waitText('ec-diag-message', '最大采集页数', 10000)
  const maxDiagCode = await attrOf('ec-diag', 'data-code')
  check('到页数上限诊断含「最大采集页数」', maxDiagShown === true, `code=${maxDiagCode} msg=${await textOf('ec-diag-message')}`)

  /* ---------- 9. 导出 Excel / CSV / 复制 ---------- */
  await clickTestId('ec-export-xlsx')
  const xlsxNotice = await waitText('ec-notice', '.xlsx', 15000)
  const xlsxFile = newestExport('.xlsx')
  let xlsxHead = ''
  let xlsxSize = 0
  if (xlsxFile) {
    const buf = fs.readFileSync(xlsxFile)
    xlsxSize = buf.length
    xlsxHead = buf.subarray(0, 2).toString('latin1')
  }
  check('导出 Excel：提示含 .xlsx 且文件落盘为 PK 头', xlsxNotice === true && Boolean(xlsxFile) && xlsxHead === 'PK' && xlsxSize > 0, `${xlsxFile} head=${xlsxHead} size=${xlsxSize}`)

  await clickTestId('ec-export-csv')
  const csvNotice = await waitText('ec-notice', '.csv', 15000)
  const csvFile = newestExport('.csv')
  let csvBom = ''
  let csvText = ''
  if (csvFile) {
    const buf = fs.readFileSync(csvFile)
    csvBom = buf.subarray(0, 3).toString('hex').toUpperCase()
    csvText = buf.toString('utf8')
  }
  check(
    '导出 CSV：UTF-8 BOM + 含表头「排名」与首行商品',
    csvNotice === true && csvBom === 'EFBBBF' && csvText.includes('排名') && csvText.includes('316L不锈钢保温杯 500ml'),
    `${csvFile} bom=${csvBom}`
  )

  await clickTestId('ec-copy')
  const copyNotice = await waitText('ec-notice', '复制', 10000)
  check('复制数据给出提示（已复制或复制失败回退）', copyNotice === true, (await textOf('ec-notice')).slice(0, 80))

  /* ---------- 10. 不限页数任务：导入 → 停止 → 清空 ---------- */
  await fillField('ec-max-pages', '0')
  await choose('ec-date-type', '不改动')
  await clickTestId('ec-create')
  const unlimitedShown = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ec-options"]'); return !!(e && String(e.textContent || '').includes('不限页数')) })()`,
    15000,
    250
  )
  check('新建不限页数任务（时间档 不改动 / 文案 不限页数）', unlimitedShown === true, (await textOf('ec-options')).slice(0, 120))
  await fillField('ec-payload', FIXTURE)
  await clickTestId('ec-import')
  await waitDom(`document.querySelectorAll('[data-testid="ec-row"]').length === 3`, 15000, 250)
  await clickTestId('ec-stop')
  const stoppedOk = await waitDom(`!!document.querySelector('[data-testid="ec-progress"][data-status="stopped"]')`, 10000, 200)
  const stopReason = await textOf('ec-stop-reason')
  check('停止采集：状态 stopped / 原因 manual_stop', stoppedOk === true && stopReason.includes('manual_stop'), `reason=${stopReason}`)
  await clickTestId('ec-clear')
  const clearedOk = await waitDom(`document.querySelectorAll('[data-testid="ec-row"]').length === 0`, 10000, 200)
  const pagesCleared = await textOf('ec-pages-done')
  const statusCleared = await attrOf('ec-progress', 'data-status')
  check('清空结果：0 行 / 已完成 0 页 / 恢复 running', clearedOk === true && pagesCleared.includes('0') && statusCleared === 'running', `pages=${pagesCleared} status=${statusCleared}`)

  /* ---------- 11. 页面表格来源：12 列中文表头 HTML → 1 行 ---------- */
  await clickTestId('ec-source-table')
  await sleep(150)
  await clickTestId('ec-create')
  const tableJobShown = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ec-options"]'); return !!(e && String(e.textContent || '').includes('页面表格')) })()`,
    15000,
    250
  )
  check('新建页面表格任务（来源 页面表格）', tableJobShown === true, (await textOf('ec-options')).slice(0, 120))
  await fillField('ec-payload', TABLE_HTML)
  await clickTestId('ec-import')
  const tableRows = await waitDom(`document.querySelectorAll('[data-testid="ec-row"]').length === 1`, 15000, 250)
  const tableRowText = await firstRowText()
  check('粘贴表格 HTML 解析出 1 行且含「表格商品 500ml」', tableRows === true && tableRowText.includes('表格商品 500ml'), tableRowText.slice(0, 100))

  /* ---------- 12. 衍生采集：计划（去重 / 自定义 / 上限 50 / 合计 150）与空词报错 ---------- */
  await fillField('ec-derived-words', '保温杯，咖啡杯\n保温杯')
  await fillField('ec-derived-custom', '户外水壶')
  await fillField('ec-derived-max-pages', '80')
  await clickTestId('ec-derived-plan')
  const planShown = await waitDom(`document.querySelectorAll('[data-testid="ec-derived-plan-item"]').length === 3`, 15000, 250)
  const planSummary = await textOf('ec-derived-plan-summary')
  const planItems = await evaluate(
    `Array.from(document.querySelectorAll('[data-testid="ec-derived-plan-item"]')).map((e) => ({ word: e.getAttribute('data-word'), custom: e.getAttribute('data-custom'), text: String(e.textContent || '') }))`
  )
  const customItem = (planItems || []).find((x) => x.word === '户外水壶')
  check('衍生计划：3 个词（去重「保温杯」、含自定义衍生词）', planShown === true && Array.isArray(planItems) && planItems.length === 3, JSON.stringify((planItems || []).map((x) => x.word)))
  check('衍生计划：户外水壶标记自定义且每词上限夹逼 50 页', Boolean(customItem && customItem.custom === 'true' && customItem.text.includes('最多 50 页')), JSON.stringify(customItem))
  check(
    '衍生计划摘要：共 3 个词 / 每词最多 50 页 / 合计上限 150 页',
    planSummary.includes('共 3 个词') && planSummary.includes('每词最多 50 页') && planSummary.includes('合计上限 150 页'),
    planSummary
  )
  await fillField('ec-derived-words', '')
  await fillField('ec-derived-custom', '')
  await clickTestId('ec-derived-plan')
  const derivedErrShown = await waitText('ec-derived-error', '至少', 10000)
  check('衍生计划空词：报错含「至少」', derivedErrShown === true, (await textOf('ec-derived-error')).slice(0, 80))

  /* ---------- 13. 新建衍生任务（接口 JSON，2 词，每词 2 页） ---------- */
  await clickTestId('ec-source-network')
  await sleep(150)
  await fillField('ec-derived-words', '保温杯')
  await fillField('ec-derived-custom', '户外水壶')
  await fillField('ec-derived-max-pages', '2')
  await clickTestId('ec-derived-create')
  const wordFieldShown = await waitDom(`!!document.querySelector('[data-testid="ec-word"]')`, 15000, 250)
  const entryCount = await countOf('ec-derived-entry')
  check('新建衍生采集任务：出现当前衍生词输入（ec-word）与 2 条词条', wordFieldShown === true && entryCount === 2, `entries=${entryCount}`)

  await fillField('ec-word', '保温杯')
  await fillField('ec-payload', FIXTURE)
  await clickTestId('ec-import')
  const d1 = await waitEntry('保温杯', '1/2 页', 15000)
  const d1Rows = await countOf('ec-row')
  const cols = await evaluate(`Array.from(document.querySelectorAll('[data-testid="ec-col"]')).map((e) => String(e.textContent || ''))`)
  const d1RowText = await firstRowText()
  check('衍生第 1 页：3 行且表头含「衍生词」列', d1 === true && d1Rows === 3 && cols.includes('衍生词'), `rows=${d1Rows} cols=${cols.length}`)
  check('衍生行标记当前衍生词「保温杯」', d1RowText.includes('保温杯'), d1RowText.slice(0, 100))

  await clickTestId('ec-import')
  const d2 = await waitEntry('保温杯', '2/2 页', 15000)
  const e1 = await entryInfo('保温杯')
  const d2Rows = await countOf('ec-row')
  const statusD2 = await attrOf('ec-progress', 'data-status')
  check(
    '同词第 2 页：保温杯 2/2 停（max_pages）、行数仍 3（去重）、会话仍 running（另一词未停）',
    d2 === true && Boolean(e1 && e1.status === 'stopped') && d2Rows === 3 && statusD2 === 'running',
    `rows=${d2Rows} status=${statusD2} entry=${e1 && e1.text}`
  )

  await clickTestId('ec-import')
  const limitNotice = await waitText('ec-notice', '上限', 15000)
  const d3Rows = await countOf('ec-row')
  check('同词第 3 次导入：被页数上限拒绝（提示含「上限」）且行数仍 3', limitNotice === true && d3Rows === 3, `rows=${d3Rows} notice=${(await textOf('ec-notice')).slice(0, 100)}`)

  await fillField('ec-word', '户外水壶')
  await clickTestId('ec-import')
  const d4 = await waitEntry('户外水壶', '1/2 页', 15000)
  const d4Rows = await waitDom(`document.querySelectorAll('[data-testid="ec-row"]').length === 6`, 15000, 250)
  check('切到「户外水壶」导入：词条 1/2、总行数 6', d4 === true && d4Rows === true && (await countOf('ec-row')) === 6, `rows=${await countOf('ec-row')}`)

  await clickTestId('ec-export-csv')
  const derivedCsvNotice = await waitText('ec-notice', '.csv', 15000)
  const derivedCsvFile = newestExport('.csv')
  const derivedCsvText = derivedCsvFile ? fs.readFileSync(derivedCsvFile, 'utf8') : ''
  check(
    '衍生任务导出 CSV：含「衍生词」列、「户外水壶」与「排名」',
    derivedCsvNotice === true && derivedCsvText.includes('衍生词') && derivedCsvText.includes('户外水壶') && derivedCsvText.includes('排名'),
    derivedCsvFile
  )

  /* ---------- 14. reload 重进：任务持久化 + 衍生任务选中 ---------- */
  try {
    await evaluate(`location.reload()`)
  } catch {
    /* reload 会中断当次求值 */
  }
  await sleep(2500)
  const reEntered = await waitDom(`!!document.querySelector('[data-testid="act-ecommerce"]')`, 20000, 300)
  const reClick = reEntered ? await clickTestId('act-ecommerce') : false
  const reView = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 20000, 300)
  const reJobs = reView
    ? await waitDom(
        `(() => { const s = document.querySelector('[data-testid="ec-job-select"]'); return !!(s && s.options.length >= 4 && s.value) })()`,
        15000,
        300
      )
    : false
  const jobSel = await evaluate(
    `(() => { const s = document.querySelector('[data-testid="ec-job-select"]'); if (!s) return null; return { count: s.options.length, value: s.value, label: s.options[s.selectedIndex] ? String(s.options[s.selectedIndex].textContent || '') : '' } })()`
  )
  const reRows = await countOf('ec-row')
  const reEntries = await countOf('ec-derived-entry')
  const diskJobs = (() => {
    try {
      return fs.readdirSync(JOBS_DIR).filter((f) => f.startsWith('collect-') && f.endsWith('.json')).length
    } catch {
      return 0
    }
  })()
  check(
    'reload 后磁盘仍有 4 个采集任务且下拉可选',
    reClick === true && reView === true && reJobs === true && Boolean(jobSel && jobSel.count >= 4) && diskJobs === 4,
    `click=${reClick} view=${reView} jobs=${jobSel && jobSel.count} disk=${diskJobs}`
  )
  check(
    'reload 后默认选中最新衍生任务（6 行、2 条词条仍在）',
    Boolean(jobSel && jobSel.label.includes('衍生') && jobSel.label.includes('6 行')) && reRows === 6 && reEntries === 2,
    `label=${jobSel && jobSel.label} rows=${reRows} entries=${reEntries}`
  )

  /* ---------- 收尾 ---------- */
  try {
    ws.close()
  } catch {
    /* ignore */
  }
  if (inst) stopSandboxInstance(inst.pid)
  inst = null

  console.log(`\n=== ${SUITE_NAME}: PASS=${passed.length} FAIL=${failed.length} SKIP=${skipped.length} ===`)
  process.exit(failed.length === 0 ? 0 : 1)
})().catch((err) => {
  console.error(`[${SUITE_NAME}] ERROR`, err && err.stack ? err.stack : err)
  try {
    if (inst) stopSandboxInstance(inst.pid)
  } catch {
    /* ignore */
  }
  try {
    killElectronByUserDataDir(USER_DATA)
  } catch {
    /* ignore */
  }
  console.log(`\n=== ${SUITE_NAME}: PASS=${passed.length} FAIL=${failed.length} SKIP=${skipped.length} ===`)
  process.exit(1)
})

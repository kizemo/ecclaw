// 第一百九十四阶段 · E6b：电商工具箱词根/链接企划面板 GUI e2e（link-plan-runner + IPC + 原生视图闭环）
//
// 口径（与界面契约一一对应）：
//   ① 电商视图内切换「词根/链接企划」页签；元数据来自主进程（20 列 / 3 条提示词白名单）；
//   ② 读取仓库夹具 xlsx（关键词表 / 市场排行表）→ 摘要（列数 / 行数）；
//   ③ 新建企划任务 → 草稿；未确认预算直接启动被拒（错误码显示）；
//   ④ 估算 → 预算确认门：未勾选确认按钮禁用；勾选 + 确认后 budget.confirmedByUser=true（指纹随确认上送）；
//   ⑤ 运行控制：启动（running）→ 暂停（paused）→ 继续（running）→ 终止（terminated）；
//   ⑥ 第二个任务全流程：估算 → 确认 → 启动 → 运行（离线夹具 mock callModel，不发起真实模型外呼）→ reviewing；
//   ⑦ 人工复核：20 列方案列表 + 分页信息；排除 page-1 → 冲突再保留报 PAGE_STATE_CONFLICT → 恢复；
//      更正类目（第二个任务用无效类目 123 新建 → 更正为 密封件；有效类目名按 core 规则不允许更正）；未确认保留导出报 EXPORT_NOT_CONFIRMED；
//   ⑧ 确认保留并重新编号（首行 L001）→ done；导出 xlsx（PK 头）/ csv（UTF-8 BOM + 链接编号 + L001）；
//   ⑨ reload 重进：2 个企划任务在册、磁盘 jobs 落盘。
//
// 铁律：
//   - 不自 spawn electron.exe，一律走 tools/lib/launch-sandbox-instance.cjs（沙箱桌面 + show:false，不抢前台）；
//   - 独立端口（CDP 9268）与隔离 user-data（TMP/phase194-userdata）；
//   - 启动实例时注入 ECCLAW_LINKPLAN_FIXTURE=1（主进程 link-plan-panel 的离线确定性 mock），全程零真实外呼、零访真站。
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

const CDP_PORT = Number(process.env.ECCLAW_PHASE194_CDP_PORT || 9268)
const USER_DATA = path.join(TMP, 'phase194-userdata')
const STATE_DIR = path.join(USER_DATA, 'openclaw', '.openclaw')
const JOBS_DIR = path.join(STATE_DIR, 'ecommerce', 'jobs')
const EXPORTS_DIR = path.join(STATE_DIR, 'ecommerce', 'exports')
const SUITE_NAME = 'phase194-ecommerce-linkplan-ui'
const FIXTURES_DIR = path.join(__dirname, '..', 'fixtures', 'ecommerce')
const KEYWORDS_XLSX = path.join(FIXTURES_DIR, 'e4-word-roots.xlsx')
const MARKET_XLSX = path.join(FIXTURES_DIR, 'e4-market-rank.xlsx')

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

let inst = null

;(async () => {
  resetTempDir(USER_DATA)

  /* ---------- 1. 起沙箱实例（不抢前台 + 离线夹具环境变量） ---------- */
  inst = launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: '',
    userDataDir: USER_DATA,
    env: { ECCLAW_LINKPLAN_FIXTURE: '1' }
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

  const clickPageItem = (pageId) =>
    evaluate(
      `(() => { const b = document.querySelector('[data-testid="ecp-page-goto"][data-page-id="${pageId}"]'); if (!b) return false; b.click(); return true })()`
    )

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

  const waitStatus = (status, timeoutMs = 20000) =>
    waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecp-status"]'); return !!(e && e.getAttribute('data-status') === ${JSON.stringify(status)}) })()`,
      timeoutMs,
      250
    )

  const pageItemStatus = (pageId) =>
    evaluate(
      `(() => { const e = document.querySelector('[data-testid="ecp-page-item"][data-page-id="${pageId}"]'); return e ? String(e.getAttribute('data-status') || '') : '' })()`
    )

  async function fillField(testid, value) {
    const r = await setField(testid, value)
    await sleep(120)
    return r
  }

  /* ---------- 2. 活动栏入口 → 电商视图 → 切到词根/链接企划页签 ---------- */
  const entered = await clickTestId('act-ecommerce')
  check('活动栏有「电商」入口（act-ecommerce）', entered === true, `click=${entered}`)
  const viewShown = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 15000, 250)
  check('进入电商工具箱视图（ecom-view 出现）', viewShown === true, `ecom-view=${viewShown}`)
  if (!viewShown) {
    skip('词根/链接企划面板其余断言', '电商视图不可达（ecom-view 未出现）')
    throw new Error('电商视图未出现 ⇒ 无法继续（可能 out/ 是旧构建）')
  }
  const tabClicked = await clickTestId('ec-tab-linkplan')
  const panelShown = await waitDom(`!!document.querySelector('[data-testid="ec-linkplan-panel"]')`, 15000, 250)
  check('切到「词根/链接企划」页签（ec-linkplan-panel 出现）', tabClicked === true && panelShown === true)

  const metaReady = await waitDom(`document.querySelectorAll('[data-testid="ecp-refresh"]').length === 1`, 15000, 250)
  const metaText = await textOf('ecp-meta')
  const jobsDirText = await textOf('ecp-jobs-dir')
  check('面板元数据到达（20 列 / 3 条提示词白名单）', metaReady === true && metaText.includes('20 列') && metaText.includes('3 条'), metaText.slice(0, 80))
  check('离线夹具模式提示（不发起真实模型外呼）', metaText.includes('离线夹具'), metaText.slice(0, 80))
  check('任务目录指向隔离 user-data（ecommerce/jobs）', jobsDirText.includes('ecommerce') && jobsDirText.includes('jobs'), jobsDirText)

  /* ---------- 3. 读取夹具 xlsx 两表 ---------- */
  await fillField('ecp-keywords-path', KEYWORDS_XLSX)
  await clickTestId('ecp-load-keywords')
  const kwSummary = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecp-keywords-summary"]'); return e && String(e.textContent || '').includes('已读') ? String(e.textContent || '') : '' })()`,
    15000,
    200
  )
  check('读取关键词表 xlsx 成功（摘要含已读/列/行）', Boolean(kwSummary && kwSummary.includes('列') && kwSummary.includes('行')), String(kwSummary))

  await fillField('ecp-market-path', MARKET_XLSX)
  await clickTestId('ecp-load-market')
  const mkSummary = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecp-market-summary"]'); return e && String(e.textContent || '').includes('已读') ? String(e.textContent || '') : '' })()`,
    15000,
    200
  )
  check('读取市场排行表 xlsx 成功', Boolean(mkSummary && mkSummary.includes('列')), String(mkSummary))

  /* ---------- 4. 新建任务 → 草稿；未确认预算启动被拒 ---------- */
  await clickTestId('ecp-create')
  const created = await waitStatus('draft', 15000)
  const createdNotice = await textOf('ecp-notice')
  check('新建词根/链接企划任务成功（draft）', created === true && createdNotice.includes('已新建'), createdNotice.slice(0, 80))
  const jobsAfterCreate = await evaluate(`(() => { const s = document.querySelector('[data-testid="ecp-job-select"]'); return s ? s.options.length : 0 })()`)
  check('任务下拉出现新建任务', jobsAfterCreate >= 1, `options=${jobsAfterCreate}`)

  await clickTestId('ecp-start')
  const draftStartError = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecp-error"]'); return e && String(e.textContent || '').trim() ? String(e.textContent || '').trim() : '' })()`,
    10000,
    200
  )
  const stillDraft = await attrOf('ecp-status', 'data-status')
  check('未确认预算直接启动被拒（错误提示 + 状态仍 draft）', Boolean(draftStartError) && stillDraft === 'draft', `err=${String(draftStartError).slice(0, 60)} status=${stillDraft}`)

  /* ---------- 5. 估算 → 预算确认门 ---------- */
  await clickTestId('ecp-estimate')
  const estimated = await waitStatus('estimated', 15000)
  const estimateText = await textOf('ecp-estimate-box')
  check('估算完成（estimated + 估算框含模型调用数与指纹）', estimated === true && estimateText.includes('模型调用') && estimateText.includes('指纹'), estimateText.slice(0, 90))
  const confirmDisabledBefore = await evaluate(`(() => { const b = document.querySelector('[data-testid="ecp-confirm"]'); return !!(b && b.disabled) })()`)
  check('预算确认门：未勾选确认前「确认预算并继续」禁用', confirmDisabledBefore === true)

  await clickTestId('ecp-confirm-check')
  await sleep(200)
  const confirmDisabledAfter = await evaluate(`(() => { const b = document.querySelector('[data-testid="ecp-confirm"]'); return !!(b && b.disabled) })()`)
  await clickTestId('ecp-confirm')
  const confirmed = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecp-budget-state"]'); return !!(e && e.getAttribute('data-confirmed') === 'true') })()`,
    15000,
    200
  )
  check('勾选后「确认预算并继续」可用 → 确认后预算已确认（confirmedByUser）', confirmDisabledAfter === false && confirmed === true)

  /* ---------- 6. 运行控制：启动 → 暂停 → 继续 → 终止 ---------- */
  await clickTestId('ecp-start')
  const started = await waitStatus('running', 15000)
  check('启动成功（running）', started === true)
  await clickTestId('ecp-pause')
  const paused = await waitStatus('paused', 15000)
  check('暂停成功（paused）', paused === true)
  await clickTestId('ecp-resume')
  const resumed = await waitStatus('running', 15000)
  check('继续成功（running）', resumed === true)
  await clickTestId('ecp-terminate')
  const terminated = await waitStatus('terminated', 15000)
  check('终止成功（terminated）', terminated === true)

  /* ---------- 7. 第二个任务全流程：估算 → 确认 → 启动 → 运行 → reviewing ---------- */
  // core 规则：有效类目名不允许人工更正（category_valid）；用无效类目 '123' 新建，便于后面验证「更正为密封件」。
  await fillField('ecp-category', '123')
  await clickTestId('ecp-create')
  const created2 = await waitStatus('draft', 15000)
  check('新建第二个企划任务（draft）', created2 === true)
  await clickTestId('ecp-estimate')
  await waitStatus('estimated', 15000)
  await clickTestId('ecp-confirm-check')
  await sleep(200)
  await clickTestId('ecp-confirm')
  await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecp-budget-state"]'); return !!(e && e.getAttribute('data-confirmed') === 'true') })()`,
    15000,
    200
  )
  await clickTestId('ecp-start')
  await waitStatus('running', 15000)
  await clickTestId('ecp-run')
  const reviewing = await waitStatus('reviewing', 30000)
  check('离线夹具运行完成进入人工复核（reviewing）', reviewing === true)
  if (!reviewing) {
    skip('人工复核与导出断言', '任务未进入 reviewing')
    const runErr = await textOf('ecp-error')
    check('运行失败时给出错误提示（诊断）', Boolean(runErr), runErr.slice(0, 120))
  } else {
    /* ---------- 8. 人工复核：20 列方案列表 + 分页 ---------- */
    const heads = await waitDom(`document.querySelectorAll('[data-testid="ecp-plan-head"]').length === 20`, 15000, 250)
    const headCount = await countOf('ecp-plan-head')
    const previewReady = await waitDom(
      `(() => { const rows = document.querySelectorAll('[data-testid="ecp-plan-row"]').length; const pages = document.querySelectorAll('[data-testid="ecp-page-item"]').length; const info = document.querySelector('[data-testid="ecp-page-info"]'); return rows > 0 && pages >= 1 && !!(info && String(info.textContent || '').includes('共')) })()`,
      20000,
      250
    )
    const rowCount = await countOf('ecp-plan-row')
    const pageInfo = await textOf('ecp-page-info')
    const pageItems = await countOf('ecp-page-item')
    check('方案列表 20 列表头渲染', heads === true && headCount === 20, `heads=${headCount}`)
    check('方案列表数据行 > 0 且分页信息/页摘要存在', rowCount > 0 && pageInfo.includes('共') && pageInfo.includes('page-') && pageItems >= 1, `rows=${rowCount} pages=${pageItems} info=${pageInfo.slice(0, 60)}`)
    const firstRowLinkId = await evaluate(
      `(() => { const e = document.querySelector('[data-testid="ecp-plan-row"]'); return e ? String(e.getAttribute('data-link-id') || '') : '' })()`
    )
    check('首行链接编号存在（data-link-id）', /^L\d+$/.test(String(firstRowLinkId)), `linkId=${firstRowLinkId}`)

    /* ---------- 9. 排除 / 冲突 / 恢复 ---------- */
    await clickTestId('ecp-exclude')
    const excludedOk = await waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecp-page-item"][data-page-id="page-1"]'); return !!(e && e.getAttribute('data-status') === 'excluded') })()`,
      15000,
      250
    )
    check('排除 page-1（页摘要状态 excluded）', excludedOk === true && (await pageItemStatus('page-1')) === 'excluded')

    await clickTestId('ecp-keep')
    const conflictText = await waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecp-review-error"]'); return e && String(e.textContent || '').includes('PAGE_STATE_CONFLICT') ? String(e.textContent || '') : '' })()`,
      10000,
      200
    )
    check('已排除页再点保留 ⇒ PAGE_STATE_CONFLICT 提示', Boolean(conflictText), String(conflictText).slice(0, 80))

    await clickTestId('ecp-restore')
    const restoredOk = await waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecp-page-item"][data-page-id="page-1"]'); return !!(e && e.getAttribute('data-status') !== 'excluded') })()`,
      15000,
      250
    )
    check('恢复 page-1（页摘要状态不再 excluded）', restoredOk === true, `status=${await pageItemStatus('page-1')}`)

    /* ---------- 10. 更正类目 ---------- */
    await fillField('ecp-new-category', '密封件')
    await clickTestId('ecp-correct-category')
    const correctText = await waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecp-correct-result"]'); return e && String(e.textContent || '').includes('密封件') ? String(e.textContent || '') : '' })()`,
      15000,
      250
    )
    const statusAfterCorrect = await textOf('ecp-status')
    check('更正类目（123 → 密封件）并在状态条生效', Boolean(correctText && correctText.includes('类目更正')) && statusAfterCorrect.includes('密封件'), String(correctText).slice(0, 90))

    /* ---------- 11. 未确认保留导出被拒 ---------- */
    await clickTestId('ecp-export-csv')
    const exportRejected = await waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecp-export-result"]'); return e && String(e.textContent || '').includes('EXPORT_NOT_CONFIRMED') ? String(e.textContent || '') : '' })()`,
      10000,
      200
    )
    check('未确认保留就导出 ⇒ EXPORT_NOT_CONFIRMED', Boolean(exportRejected), String(exportRejected).slice(0, 80))

    /* ---------- 12. 确认保留并重新编号 ---------- */
    await clickTestId('ecp-confirm-keep')
    const keepText = await waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecp-keep-result"]'); return e && String(e.textContent || '').includes('L001') ? String(e.textContent || '') : '' })()`,
      20000,
      250
    )
    const done = await waitStatus('done', 20000)
    check('确认保留并重新编号（首行 L001、状态 done）', Boolean(keepText) && done === true, `keep=${String(keepText).slice(0, 80)} status=${await attrOf('ecp-status', 'data-status')}`)

    /* ---------- 13. 导出 xlsx / csv 回读 ---------- */
    await clickTestId('ecp-export-xlsx')
    const xlsxNotice = await waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecp-export-result"]'); return e && String(e.textContent || '').includes('已导出 xlsx') ? String(e.textContent || '') : '' })()`,
      15000,
      250
    )
    const xlsxFile = newestExport('.xlsx')
    const xlsxOk = (() => {
      try {
        const b = fs.readFileSync(xlsxFile)
        return b.length > 0 && b[0] === 0x50 && b[1] === 0x4b
      } catch {
        return false
      }
    })()
    check('导出 Excel 落盘（PK 头）', Boolean(xlsxNotice) && xlsxOk, `${xlsxFile}`)

    await clickTestId('ecp-export-csv')
    const csvNotice = await waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecp-export-result"]'); return e && String(e.textContent || '').includes('已导出 csv') ? String(e.textContent || '') : '' })()`,
      15000,
      250
    )
    const csvFile = newestExport('.csv')
    const csvCheck = (() => {
      try {
        const b = fs.readFileSync(csvFile)
        const text = b.toString('utf8')
        return b.length > 0 && b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf && text.includes('链接编号') && text.includes('L001')
      } catch {
        return false
      }
    })()
    check('导出 CSV 落盘（UTF-8 BOM + 链接编号 + L001）', Boolean(csvNotice) && csvCheck, `${csvFile}`)
  }

  /* ---------- 14. 磁盘落盘 + reload 持久化 ---------- */
  const diskFiles = (() => {
    try {
      return fs.readdirSync(JOBS_DIR).filter((f) => f.endsWith('.json'))
    } catch {
      return []
    }
  })()
  check('企划任务落盘磁盘（jobs 目录 ≥2 个 json）', diskFiles.length >= 2, `files=${diskFiles.join(',')}`)

  try {
    await evaluate(`location.reload()`)
  } catch {
    /* reload 会中断当次求值 */
  }
  await sleep(2500)
  const reEntered = await waitDom(`!!document.querySelector('[data-testid="act-ecommerce"]')`, 20000, 300)
  const reClick = reEntered ? await clickTestId('act-ecommerce') : false
  const reView = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 20000, 300)
  const reTab = reView ? await clickTestId('ec-tab-linkplan') : false
  const reJobs = reTab
    ? await waitDom(`(() => { const s = document.querySelector('[data-testid="ecp-job-select"]'); return !!(s && s.options.length >= 2) })()`, 15000, 300)
    : false
  const jobSelInfo = await evaluate(
    `(() => { const s = document.querySelector('[data-testid="ecp-job-select"]'); if (!s) return null; return { count: s.options.length, labels: Array.from(s.options).map((o) => String(o.textContent || '')) } })()`
  )
  check(
    'reload 重进：企划页签仍在、2 个企划任务在册（含已完成）',
    reClick === true && reView === true && reTab === true && reJobs === true && Boolean(jobSelInfo && jobSelInfo.count >= 2) && jobSelInfo.labels.some((x) => x.includes('已完成')),
    `count=${jobSelInfo && jobSelInfo.count} labels=${jobSelInfo ? jobSelInfo.labels.join(' | ') : ''}`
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

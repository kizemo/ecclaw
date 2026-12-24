// 第一百九十五阶段 · E6c：电商工具箱图像/详情工作台 GUI e2e（creative-runner + fact-guard + OCR + IPC + 原生视图闭环）
//
// 口径（与界面契约一一对应）：
//   ① 电商视图内切换「图像/详情」页签；元数据来自主进程（5 条提示词 / 离线夹具 / 方案上限 3 / 详情 5–16 屏）；
//   ② 视觉二阶段 v1：新建 → 产出 3 个方案 → 选中 P1 → 逐张规划 2 张 → 执行 → done（分镜结果含画面文案）；
//   ③ 视觉二阶段 v2：暂停请求 → 执行 → paused（0 张完成）→ 继续 → 执行 → done（2 张完成）；
//   ④ 详情 d1：新建 5 屏 → 未锁结构执行被拒（STRUCTURE_NOT_LOCKED）→ 改文案 → 复制 sc-6 → 删除 sc-6 → 再复制 sc-6
//      → 合并 sc-1 + sc-6 → 移动 sc-5 到首屏 → 绑定主体 → 锁结构 → 锁后编辑被拒（STRUCTURE_LOCKED）→ 批量生成 done → 长图预览 5/5；
//   ⑤ 详情 d2：新建 → 绑定 → 锁结构 → 请求暂停 → 执行 paused（0 完成）→ 继续 → 执行 done（5 屏完成）；
//   ⑥ 事实护栏 f1：新建草稿 → 识别 → draft_pending_user_confirmation（事实项 + 不确定项）→ 批准按钮禁用 → 申请票据
//      → 勾选确认 → 批准 approved → 回放事件含 fact_approved；
//   ⑦ 事实护栏 f2：识别 → 申请票据 → 驳回（原因）→ rejected；
//   ⑧ 生成后质检：命中「价格 / 拼图 / 水印」→ data-ok=false + 拒收原因；干净文本 → data-ok=true；
//   ⑨ 档案库空态；OCR 用仓库夹具 e5-ocr-fixture.png（本机 tesseract.js chi_sim，零网络）识别出「密封」；
//   ⑩ reload 重进：2 个视觉任务 / 2 个详情方案 / 2 个事实草稿在册，磁盘 jobs 落盘。
//
// 铁律：
//   - 不自 spawn electron.exe，一律走 tools/lib/launch-sandbox-instance.cjs（沙箱桌面 + show:false，不抢前台）；
//   - 独立端口（CDP 9269）与隔离 user-data（TMP/phase195-userdata）；
//   - 启动实例时注入 ECCLAW_CREATIVE_FIXTURE=1（主进程 creative-panel 的离线确定性 mock），全程零真实外呼、零访真站。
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

const CDP_PORT = Number(process.env.ECCLAW_PHASE195_CDP_PORT || 9269)
const USER_DATA = path.join(TMP, 'phase195-userdata')
const STATE_DIR = path.join(USER_DATA, 'openclaw', '.openclaw')
const JOBS_DIR = path.join(STATE_DIR, 'ecommerce', 'jobs')
const SUITE_NAME = 'phase195-ecommerce-creative-ui'
const FIXTURES_DIR = path.join(__dirname, '..', 'fixtures', 'ecommerce')
const OCR_FIXTURE = path.join(FIXTURES_DIR, 'e5-ocr-fixture.png')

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

async function waitFileJson(file, predicate, timeoutMs = 15000, stepMs = 200) {
  const deadline = Date.now() + timeoutMs
  let last = null
  for (;;) {
    try {
      last = JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch {
      last = null
    }
    if (last && predicate(last)) return last
    if (Date.now() > deadline) return last
    await sleep(stepMs)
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
    env: { ECCLAW_CREATIVE_FIXTURE: '1' }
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

  const clickAttr = (testid, attr, value) =>
    evaluate(
      `(() => { const b = document.querySelector('[data-testid="${testid}"][${attr}="${value}"]'); if (!b) return false; b.click(); return true })()`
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

  const waitAttr = (testid, attr, value, timeoutMs = 20000, stepMs = 250) =>
    waitDom(
      `(() => { const e = document.querySelector('[data-testid="${testid}"]'); return !!(e && e.getAttribute('${attr}') === ${JSON.stringify(value)}) })()`,
      timeoutMs,
      stepMs
    )

  const waitText = (testid, substr, timeoutMs = 15000) =>
    waitDom(
      `(() => { const e = document.querySelector('[data-testid="${testid}"]'); return !!(e && String(e.textContent || '').includes(${JSON.stringify(substr)})) })()`,
      timeoutMs,
      200
    )

  const waitCount = (testid, min, timeoutMs = 15000) =>
    waitDom(`document.querySelectorAll('[data-testid="${testid}"]').length >= ${min}`, timeoutMs, 200)

  async function fillField(testid, value) {
    const r = await setField(testid, value)
    await sleep(120)
    return r
  }

  const visualFile = (id) => path.join(JOBS_DIR, `visual-${id}.json`)
  const detailFile = (id) => path.join(JOBS_DIR, `detail-${id}.json`)
  const factFile = (id) => path.join(JOBS_DIR, `fact-${id}.json`)

  /* ---------- 2. 活动栏入口 → 电商视图 → 切到图像/详情页签 ---------- */
  const entered = await clickTestId('act-ecommerce')
  check('活动栏有「电商」入口（act-ecommerce）', entered === true, `click=${entered}`)
  const viewShown = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 15000, 250)
  check('进入电商工具箱视图（ecom-view 出现）', viewShown === true, `ecom-view=${viewShown}`)
  if (!viewShown) {
    skip('图像/详情工作台其余断言', '电商视图不可达（ecom-view 未出现）')
    throw new Error('电商视图未出现 ⇒ 无法继续（可能 out/ 是旧构建）')
  }
  const tabClicked = await clickTestId('ec-tab-creative')
  const panelShown = await waitDom(`!!document.querySelector('[data-testid="ec-creative-panel"]')`, 15000, 250)
  check('切到「图像/详情」页签（ec-creative-panel 出现）', tabClicked === true && panelShown === true)

  const metaReady = await waitDom(`document.querySelectorAll('[data-testid="ecpc-refresh"]').length === 1`, 15000, 250)
  const metaText = await textOf('ecpc-meta')
  const jobsDirText = await textOf('ecpc-jobs-dir')
  const archivesDirText = await textOf('ecpc-archives-dir')
  check('面板元数据到达（5 条提示词 / 方案上限 3）', metaReady === true && metaText.includes('5 条') && metaText.includes('方案上限 3'), metaText.slice(0, 90))
  check('离线夹具模式提示（不发起真实模型外呼）', metaText.includes('离线夹具') && metaText.includes('开启'), metaText.slice(0, 90))
  check('任务目录指向隔离 user-data（ecommerce/jobs）', jobsDirText.includes('ecommerce') && jobsDirText.includes('jobs'), jobsDirText)
  check('档案目录指向隔离 user-data（ecommerce/archives）', archivesDirText.includes('ecommerce') && archivesDirText.includes('archives'), archivesDirText)

  /* ---------- 3. 视觉二阶段 v1：新建 → 方案 → 选中 → 分镜 → 执行 ---------- */
  await fillField('ecpc-visual-id', 'v1')
  await fillField('ecpc-visual-link', 'L001')
  await clickTestId('ecpc-visual-create')
  const v1Created = await waitAttr('ecpc-visual-status', 'data-job-id', 'v1', 15000)
  const v1Stage = await attrOf('ecpc-visual-status', 'data-stage')
  check('新建视觉任务 v1（stage=shortlist）', v1Created === true && v1Stage === 'shortlist', `stage=${v1Stage}`)

  await clickTestId('ecpc-visual-shortlist')
  const plansAfterShortlist = await waitCount('ecpc-visual-plan', 3, 15000)
  const v1Plans = await countOf('ecpc-visual-plan')
  check('产出 3 个短方案（只出方案不出图）', plansAfterShortlist === true && v1Plans === 3, `plans=${v1Plans}`)

  const selectClicked = await clickAttr('ecpc-visual-select-plan', 'data-plan-id', 'P1')
  const v1Final = await waitAttr('ecpc-visual-status', 'data-stage', 'final', 15000)
  const v1Meta = await textOf('ecpc-visual-meta')
  check('选中方案 P1（stage=final，已选方案 P1）', selectClicked === true && v1Final === true && v1Meta.includes('已选方案 P1'), v1Meta)

  await fillField('ecpc-visual-shots', '2')
  await clickTestId('ecpc-visual-plan-shots')
  const shotsPlanned = await waitCount('ecpc-visual-shot', 2, 15000)
  const shotsCount = await countOf('ecpc-visual-shot')
  check('逐张规划 2 张分镜', shotsPlanned === true && shotsCount === 2, `shots=${shotsCount}`)

  await clickTestId('ecpc-visual-run')
  const v1Done = await waitAttr('ecpc-visual-status', 'data-status', 'done', 20000)
  const v1Disk = await waitFileJson(visualFile('v1'), (j) => j.status === 'done' && (j.completedShotIds || []).length === 2, 10000)
  const shotText1 = await evaluate(
    `(() => { const items = Array.from(document.querySelectorAll('[data-testid="ecpc-visual-shot"]')); return items.map((e) => String(e.textContent || '')).join(' | ') })()`
  )
  const shotDoneTrue = await evaluate(`document.querySelectorAll('[data-testid="ecpc-visual-shot"][data-done="true"]').length`)
  check(
    '执行 v1 完成（done，2 张分镜均完成且含画面文案）',
    v1Done === true && Boolean(v1Disk) && (v1Disk.completedShotIds || []).length === 2 && shotDoneTrue === 2 && shotText1.includes('主图分镜画面'),
    `doneAttr=${shotDoneTrue} text=${String(shotText1).slice(0, 80)}`
  )

  /* ---------- 4. 视觉二阶段 v2：暂停请求 → paused → 继续 → done ---------- */
  await fillField('ecpc-visual-id', 'v2')
  await clickTestId('ecpc-visual-create')
  const v2Created = await waitFileJson(visualFile('v2'), (j) => j.jobId === 'v2' && j.stage === 'shortlist', 15000)
  check('新建视觉任务 v2（stage=shortlist）', Boolean(v2Created && v2Created.jobId === 'v2'))

  await clickTestId('ecpc-visual-shortlist')
  const v2Short = await waitFileJson(visualFile('v2'), (j) => (j.shortPlans || []).length === 3, 15000)
  check('v2 产出 3 个短方案', Boolean(v2Short && (v2Short.shortPlans || []).length === 3))

  await clickAttr('ecpc-visual-select-plan', 'data-plan-id', 'P1')
  const v2Final = await waitFileJson(visualFile('v2'), (j) => j.stage === 'final' && j.selectedPlanId === 'P1', 15000)
  check('v2 选中方案 P1（stage=final）', Boolean(v2Final && v2Final.selectedPlanId === 'P1'))

  await clickTestId('ecpc-visual-plan-shots')
  const v2Shots = await waitFileJson(visualFile('v2'), (j) => (j.shotPlans || []).length === 2, 15000)
  check('v2 逐张规划 2 张分镜', Boolean(v2Shots && (v2Shots.shotPlans || []).length === 2))

  await clickTestId('ecpc-visual-pause')
  const v2PauseNotice = await waitText('ecpc-notice', '已请求暂停', 10000)
  check('v2 请求暂停已登记（提示下一次运行生效）', v2PauseNotice === true)

  await clickTestId('ecpc-visual-run')
  const v2Paused = await waitAttr('ecpc-visual-status', 'data-status', 'paused', 15000)
  const v2PausedDisk = await waitFileJson(visualFile('v2'), (j) => j.status === 'paused', 10000)
  check(
    'v2 执行命中暂停（paused，0 张完成）',
    v2Paused === true && Boolean(v2PausedDisk) && (v2PausedDisk.completedShotIds || []).length === 0,
    `completed=${v2PausedDisk ? (v2PausedDisk.completedShotIds || []).length : '-'}`
  )

  await clickTestId('ecpc-visual-resume')
  const v2Resumed = await waitFileJson(visualFile('v2'), (j) => j.status !== 'paused', 10000)
  check('v2 继续后离开 paused', Boolean(v2Resumed && v2Resumed.status !== 'paused'), `status=${v2Resumed && v2Resumed.status}`)

  await clickTestId('ecpc-visual-run')
  const v2Done = await waitAttr('ecpc-visual-status', 'data-status', 'done', 20000)
  const v2DoneDisk = await waitFileJson(visualFile('v2'), (j) => j.status === 'done' && (j.completedShotIds || []).length === 2, 10000)
  check(
    'v2 继续后执行完成（done，2 张完成）',
    v2Done === true && Boolean(v2DoneDisk) && (v2DoneDisk.completedShotIds || []).length === 2,
    `completed=${v2DoneDisk ? (v2DoneDisk.completedShotIds || []).length : '-'}`
  )

  /* ---------- 5. 详情 d1：新建 → 未锁被拒 → 编辑 → 复制/删除/合并 → 移动 → 绑定 → 锁 → 生成 → 预览 ---------- */
  await fillField('ecpc-detail-id', 'd1')
  await fillField('ecpc-detail-link', 'L001')
  await clickTestId('ecpc-detail-create')
  const d1Created = await waitFileJson(detailFile('d1'), (p) => (p.screens || []).length === 5, 15000)
  const d1ScreensUi = await waitCount('ecpc-detail-screen-item', 5, 15000)
  check('新建详情方案 d1（默认 5 屏）', Boolean(d1Created) && d1ScreensUi === true && (await countOf('ecpc-detail-screen-item')) === 5)

  await clickTestId('ecpc-detail-run')
  const notLockedError = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecpc-error"]'); return !!(e && String(e.textContent || '').includes('STRUCTURE_NOT_LOCKED')) })()`,
    10000,
    200
  )
  check('未锁结构直接批量生成被拒（STRUCTURE_NOT_LOCKED）', notLockedError === true, String(await textOf('ecpc-error')).slice(0, 70))

  await fillField('ecpc-detail-screen', 'sc-1')
  await fillField('ecpc-detail-edit-text', '主体实物正面展示（页面修订）')
  await clickTestId('ecpc-detail-edit')
  const d1Edited = await waitFileJson(
    detailFile('d1'),
    (p) => (p.screens || []).some((s) => s.id === 'sc-1' && String(s.text || '').includes('页面修订')),
    15000
  )
  const screenText = await evaluate(
    `(() => { const e = document.querySelector('[data-testid="ecpc-detail-screen-item"][data-screen-id="sc-1"]'); return e ? String(e.textContent || '') : '' })()`
  )
  check('编辑 sc-1 文案成功（落盘 + 界面刷新）', Boolean(d1Edited) && screenText.includes('页面修订'), screenText.slice(0, 70))

  await fillField('ecpc-detail-copy-id', 'sc-1')
  await clickTestId('ecpc-detail-copy')
  const d1Copied = await waitFileJson(detailFile('d1'), (p) => (p.screens || []).length === 6 && (p.screens || []).some((s) => s.id === 'sc-6'), 15000)
  check('复制 sc-1 生成 sc-6（6 屏）', Boolean(d1Copied && d1Copied.screens.length === 6))

  await fillField('ecpc-detail-remove-id', 'sc-6')
  await clickTestId('ecpc-detail-remove')
  const d1Removed = await waitFileJson(detailFile('d1'), (p) => (p.screens || []).length === 5 && !(p.screens || []).some((s) => s.id === 'sc-6'), 15000)
  check('删除 sc-6 回到 5 屏', Boolean(d1Removed && d1Removed.screens.length === 5))

  await clickTestId('ecpc-detail-copy')
  const d1Copied2 = await waitFileJson(detailFile('d1'), (p) => (p.screens || []).length === 6 && (p.screens || []).some((s) => s.id === 'sc-6'), 15000)
  check('再次复制 sc-1 生成 sc-6（6 屏）', Boolean(d1Copied2 && d1Copied2.screens.length === 6))

  await fillField('ecpc-detail-merge-keep', 'sc-1')
  await fillField('ecpc-detail-merge-remove', 'sc-6')
  await clickTestId('ecpc-detail-merge')
  const d1Merged = await waitFileJson(
    detailFile('d1'),
    (p) => (p.screens || []).length === 5 && (p.screens || []).some((s) => s.id === 'sc-1' && String(s.title || '').includes(' + ')),
    15000
  )
  check('合并 sc-1 与 sc-6（保留标题含 +，回到 5 屏）', Boolean(d1Merged && d1Merged.screens.some((s) => s.id === 'sc-1' && s.title.includes(' + '))))

  await fillField('ecpc-detail-reorder-id', 'sc-5')
  await fillField('ecpc-detail-reorder-to', '0')
  await clickTestId('ecpc-detail-reorder')
  const d1Reordered = await waitFileJson(detailFile('d1'), (p) => (p.screens || [])[0] && p.screens[0].id === 'sc-5', 15000)
  const firstScreenId = await evaluate(
    `(() => { const e = document.querySelector('[data-testid="ecpc-detail-screen-item"]'); return e ? String(e.getAttribute('data-screen-id') || '') : '' })()`
  )
  check('移动 sc-5 到首屏（下标 0 且界面首项为 sc-5）', Boolean(d1Reordered) && firstScreenId === 'sc-5', `first=${firstScreenId}`)

  await fillField('ecpc-detail-subjects', '主体-密封圈.png')
  await fillField('ecpc-detail-models', '')
  await clickTestId('ecpc-detail-bind')
  const d1Bound = await waitFileJson(detailFile('d1'), (p) => (p.subjects || []).includes('主体-密封圈.png'), 15000)
  const boundShown = await waitDom(`!!document.querySelector('[data-testid="ecpc-detail-bound"]')`, 10000, 200)
  const boundText = await textOf('ecpc-detail-bound')
  check('绑定主体图成功（ecpc-detail-bound 显示主体）', Boolean(d1Bound) && boundShown === true && boundText.includes('主体-密封圈.png'), boundText)

  await clickTestId('ecpc-detail-lock')
  const d1Locked = await waitAttr('ecpc-detail-plan', 'data-locked', 'true', 15000)
  const d1LockedDisk = await waitFileJson(detailFile('d1'), (p) => p.locked === true && p.status === 'locked', 10000)
  check('锁结构成功（locked=true, status=locked）', d1Locked === true && Boolean(d1LockedDisk))

  await clickTestId('ecpc-detail-edit')
  const lockedError = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecpc-error"]'); return !!(e && String(e.textContent || '').includes('STRUCTURE_LOCKED')) })()`,
    10000,
    200
  )
  check('锁后编辑被拒（STRUCTURE_LOCKED）', lockedError === true, String(await textOf('ecpc-error')).slice(0, 70))

  await clickTestId('ecpc-detail-run')
  const d1Done = await waitAttr('ecpc-detail-plan', 'data-status', 'done', 20000)
  const d1DoneDisk = await waitFileJson(detailFile('d1'), (p) => p.status === 'done' && (p.completedScreenIds || []).length === 5, 10000)
  check(
    'd1 批量生成完成（done，5 屏完成）',
    d1Done === true && Boolean(d1DoneDisk) && (d1DoneDisk.completedScreenIds || []).length === 5,
    `completed=${d1DoneDisk ? (d1DoneDisk.completedScreenIds || []).length : '-'}`
  )

  await clickTestId('ecpc-detail-preview')
  const previewBox = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecpc-detail-preview-box"]'); return !!(e && String(e.textContent || '').includes('完成 5/5')) })()`,
    10000,
    200
  )
  const previewDoneCount = await evaluate(`document.querySelectorAll('[data-testid="ecpc-detail-preview-item"][data-done="true"]').length`)
  check('长图预览显示完成 5/5 且 5 项数据完成', previewBox === true && previewDoneCount === 5, `done=${previewDoneCount}`)

  /* ---------- 6. 详情 d2：暂停请求 → paused → 继续 → done ---------- */
  await fillField('ecpc-detail-id', 'd2')
  await clickTestId('ecpc-detail-create')
  const d2Created = await waitFileJson(detailFile('d2'), (p) => (p.screens || []).length === 5 && p.locked !== true, 15000)
  check('新建详情方案 d2（5 屏）', Boolean(d2Created))

  await clickTestId('ecpc-detail-bind')
  const d2Bound = await waitFileJson(detailFile('d2'), (p) => (p.subjects || []).length >= 1, 15000)
  check('d2 绑定主体图', Boolean(d2Bound && (d2Bound.subjects || []).length >= 1))

  await clickTestId('ecpc-detail-lock')
  const d2Locked = await waitFileJson(detailFile('d2'), (p) => p.locked === true && p.status === 'locked', 15000)
  check('d2 锁结构', Boolean(d2Locked && d2Locked.locked === true))

  await clickTestId('ecpc-detail-pause')
  const d2PauseNotice = await waitText('ecpc-notice', '已请求暂停', 10000)
  check('d2 请求暂停已登记', d2PauseNotice === true)

  await clickTestId('ecpc-detail-run')
  const d2Paused = await waitAttr('ecpc-detail-plan', 'data-status', 'paused', 15000)
  const d2PausedDisk = await waitFileJson(detailFile('d2'), (p) => p.status === 'paused', 10000)
  check(
    'd2 批量生成命中暂停（paused，0 屏完成）',
    d2Paused === true && Boolean(d2PausedDisk) && (d2PausedDisk.completedScreenIds || []).length === 0,
    `completed=${d2PausedDisk ? (d2PausedDisk.completedScreenIds || []).length : '-'}`
  )

  await clickTestId('ecpc-detail-resume')
  const d2Running = await waitFileJson(detailFile('d2'), (p) => p.status === 'running', 10000)
  check('d2 继续（status=running）', Boolean(d2Running && d2Running.status === 'running'))

  await clickTestId('ecpc-detail-run')
  const d2Done = await waitAttr('ecpc-detail-plan', 'data-status', 'done', 20000)
  const d2DoneDisk = await waitFileJson(detailFile('d2'), (p) => p.status === 'done' && (p.completedScreenIds || []).length === 5, 10000)
  check(
    'd2 继续后批量生成完成（done，5 屏完成）',
    d2Done === true && Boolean(d2DoneDisk) && (d2DoneDisk.completedScreenIds || []).length === 5,
    `completed=${d2DoneDisk ? (d2DoneDisk.completedScreenIds || []).length : '-'}`
  )

  /* ---------- 7. 事实护栏 f1：草稿 → 识别 → 票据 → 确认 → 批准 → 回放 ---------- */
  await fillField('ecpc-fact-draft-id', 'f1')
  await fillField('ecpc-fact-source', 'subject.png')
  await clickTestId('ecpc-fact-create')
  const f1Created = await waitFileJson(factFile('f1'), (r) => r && r.draft && r.draft.status === 'draft_pending_user_confirmation', 15000)
  check('新建事实草稿 f1（草稿待用户确认）', Boolean(f1Created))

  await clickTestId('ecpc-fact-identify')
  const f1Identified = await waitFileJson(
    factFile('f1'),
    (r) => r && r.draft && r.draft.status === 'draft_pending_user_confirmation' && (r.draft.facts || []).length >= 1 && (r.draft.uncertain || []).length >= 1,
    20000
  )
  const factStatusUi = await attrOf('ecpc-fact-draft', 'data-status')
  const factItems = await countOf('ecpc-fact-item')
  const uncertainItems = await countOf('ecpc-fact-uncertain')
  const uncertainText = await textOf('ecpc-fact-uncertain')
  check(
    '识别事实产出草稿（事实项 + 不确定项待补证据）',
    Boolean(f1Identified) && factStatusUi === 'draft_pending_user_confirmation' && factItems >= 1 && uncertainItems >= 1 && uncertainText.includes('待补证据'),
    `facts=${factItems} uncertain=${uncertainItems}`
  )

  const approveDisabledBefore = await evaluate(`(() => { const b = document.querySelector('[data-testid="ecpc-fact-approve"]'); return !!(b && b.disabled) })()`)
  check('批准门禁：未申请票据且未勾选确认前「批准」禁用', approveDisabledBefore === true)

  await clickTestId('ecpc-fact-request')
  const ticketShown = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecpc-fact-ticket"]'); return !!(e && String(e.getAttribute('data-approval-id') || '').length > 0) })()`,
    10000,
    200
  )
  const ticketId = await attrOf('ecpc-fact-ticket', 'data-approval-id')
  const f1TicketDisk = await waitFileJson(factFile('f1'), (r) => r && r.ticket && typeof r.ticket.approvalId === 'string' && r.ticket.approvalId.length > 0, 10000)
  check('申请批准产出写票据（approvalId 显示 + 落盘）', ticketShown === true && Boolean(f1TicketDisk), `approvalId=${ticketId}`)

  await clickTestId('ecpc-fact-confirm-check')
  await sleep(250)
  const approveDisabledAfter = await evaluate(`(() => { const b = document.querySelector('[data-testid="ecpc-fact-approve"]'); return !!(b && b.disabled) })()`)
  await clickTestId('ecpc-fact-approve')
  const f1Approved = await waitFileJson(factFile('f1'), (r) => r && r.draft && r.draft.status === 'approved', 15000)
  const factStatusUi2 = await waitAttr('ecpc-fact-draft', 'data-status', 'approved', 10000)
  check('勾选确认后「批准」可用 → 批准为 approved', approveDisabledAfter === false && Boolean(f1Approved) && factStatusUi2 === true)

  await clickTestId('ecpc-fact-replay')
  const eventShown = await waitDom(
    `(() => { const list = Array.from(document.querySelectorAll('[data-testid="ecpc-fact-event"]')); return list.some((e) => e.getAttribute('data-action') === 'fact_approved') })()`,
    10000,
    200
  )
  const eventCount = await countOf('ecpc-fact-event')
  check('事件回放含 fact_approved 事件', eventShown === true && eventCount >= 1, `events=${eventCount}`)

  /* ---------- 8. 事实护栏 f2：识别 → 申请 → 驳回 ---------- */
  await fillField('ecpc-fact-draft-id', 'f2')
  await fillField('ecpc-fact-source', 'subject.png')
  await clickTestId('ecpc-fact-identify')
  const f2Identified = await waitFileJson(factFile('f2'), (r) => r && r.draft && r.draft.status === 'draft_pending_user_confirmation', 20000)
  check('识别事实草稿 f2', Boolean(f2Identified))

  await clickTestId('ecpc-fact-request')
  const f2Ticket = await waitFileJson(factFile('f2'), (r) => r && r.ticket && typeof r.ticket.approvalId === 'string' && r.ticket.approvalId.length > 0, 10000)
  check('f2 申请批准产出写票据', Boolean(f2Ticket))

  await fillField('ecpc-fact-reject-reason', '证据不足')
  await clickTestId('ecpc-fact-reject')
  const f2Rejected = await waitFileJson(factFile('f2'), (r) => r && r.draft && r.draft.status === 'rejected', 15000)
  const factStatusUi3 = await waitAttr('ecpc-fact-draft', 'data-status', 'rejected', 10000)
  check('驳回 f2 成功（rejected）', Boolean(f2Rejected) && factStatusUi3 === true)

  /* ---------- 9. 生成后质检（命中拒收项 / 通过） ---------- */
  await fillField('ecpc-quality-text', '无依据的价格和促销 拼图 新增水印')
  await clickTestId('ecpc-quality-check')
  const qualityBad = await waitAttr('ecpc-quality-result', 'data-ok', 'false', 10000)
  const qualityBadText = await textOf('ecpc-quality-result')
  check(
    '质检命中拒收项（data-ok=false 且列出拒收原因）',
    qualityBad === true && qualityBadText.includes('无依据的价格和促销') && qualityBadText.includes('拼图') && qualityBadText.includes('新增水印'),
    qualityBadText
  )

  await fillField('ecpc-quality-text', '主体形状为圆形环状')
  await clickTestId('ecpc-quality-check')
  const qualityGood = await waitAttr('ecpc-quality-result', 'data-ok', 'true', 10000)
  check('干净文本质检通过（data-ok=true）', qualityGood === true, await textOf('ecpc-quality-result'))

  /* ---------- 10. 档案库空态 + OCR 夹具识别 ---------- */
  const archivesEmpty = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecpc-archives-empty"]'); return !!(e && String(e.textContent || '').includes('暂无档案')) })()`,
    10000,
    200
  )
  check('档案库初始空态（暂无档案）', archivesEmpty === true)

  await fillField('ecpc-ocr-path', OCR_FIXTURE)
  await clickTestId('ecpc-ocr-run')
  const ocrOk = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecpc-ocr-result"]'); return !!(e && e.getAttribute('data-ok') === 'true') })()`,
    60000,
    400
  )
  const ocrText = await textOf('ecpc-ocr-result')
  check('参考图 OCR 识别成功（本机 tesseract.js 识别出「密封」）', ocrOk === true && ocrText.includes('密封'), ocrText.slice(0, 90))

  /* ---------- 11. 磁盘落盘 + reload 重进 ---------- */
  const diskFiles = (() => {
    try {
      return fs
        .readdirSync(JOBS_DIR)
        .filter((f) => /^(visual|detail|fact)-.*\.json$/.test(f))
        .sort()
    } catch {
      return []
    }
  })()
  check('图像/详情/事实任务落盘磁盘（jobs 目录 ≥6 个 json）', diskFiles.length >= 6, `files=${diskFiles.join(',')}`)

  try {
    await evaluate(`location.reload()`)
  } catch {
    /* reload 会中断当次求值 */
  }
  await sleep(2500)
  const reEntered = await waitDom(`!!document.querySelector('[data-testid="act-ecommerce"]')`, 20000, 300)
  const reClick = reEntered ? await clickTestId('act-ecommerce') : false
  const reView = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 20000, 300)
  const reTab = reView ? await clickTestId('ec-tab-creative') : false
  const rePanel = reTab ? await waitDom(`!!document.querySelector('[data-testid="ec-creative-panel"]')`, 15000, 300) : false
  const reVisual = rePanel ? await waitCount('ecpc-visual-job-item', 2, 15000) : false
  const reDetail = rePanel ? await waitCount('ecpc-detail-plan-item', 2, 15000) : false
  const reFact = rePanel ? await waitCount('ecpc-fact-draft-item', 2, 15000) : false
  const reVisualCount = await countOf('ecpc-visual-job-item')
  const reDetailCount = await countOf('ecpc-detail-plan-item')
  const reFactCount = await countOf('ecpc-fact-draft-item')
  check(
    'reload 重进：图像/详情页签仍在、2 视觉 / 2 详情 / 2 事实草稿在册',
    reClick === true && reView === true && reTab === true && rePanel === true && reVisual === true && reDetail === true && reFact === true,
    `visual=${reVisualCount} detail=${reDetailCount} fact=${reFactCount}`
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

// 第二百阶段 · E10：电商联动工作流 GUI e2e
//
// 口径（与 docs/ecommerce-integration/ec-10-report.md 验收表逐条对应）：
//   ① 第七页签「联动工作流」可打开（ecw-panel）；元信息 5 阶段 / 7 状态 / 3 道确认门；
//   ② 夹具采集结果（3 行含 1 重复词）→ UI 新建并运行：自动跑过 ingest / organize，生成链接企划并估算，
//      停在 budget 确认门（awaiting_confirm），关键词去重后 2 个；
//   ③ 未确认不写：budget 门等待时企划落盘 status=estimated，而 searchpush state.json 不存在；
//   ④ 确认预算 → 企划 status=reviewing，停在 review 确认门；state.json 仍不存在；
//   ⑤ 确认复核 → 企划 status=done，停在 queue 确认门；state.json 仍不存在；
//   ⑥ 队列门填参（指定商品 7001001 / 图片 1 / 每商品最多 1 条）并确认 → done，
//      artifacts.queueBatchId / queueShop 落盘，state.json 出现对应批次（mode/ids/images/maxPerItem/shop）；
//   ⑦ 事件流：jsonl 行数与 UI 事件数一致、seq 严格递增、关键事件类型齐全；
//   ⑧ 回放校验：ecw-replay → 回放一致（data-ok=true）；
//   ⑨ 暂停 / 恢复 / 终止：第二条工作流 pause→paused、resume→awaiting_confirm（断点续跑）、
//      terminate→terminated；终态再运行报 WF_STATUS_INVALID 且事件数不增；
//   ⑩ 重载渲染进程后持久化：两条工作流可选，第一条 done 且事件完整，第二条 terminated；
//   ⑪ 零外呼：CDP Network 捕获的非本机 http(s) 请求 0 条。
//
// 铁律：
//   - 不自 spawn electron.exe，一律走 tools/lib/launch-sandbox-instance.cjs；
//   - 独立端口（CDP 9274，可被 ECCLAW_CDP_PORT 覆盖）与隔离 user-data（TMP/phase200-userdata）；
//   - 启动注入 ECCLAW_LINKPLAN_FIXTURE=1（链接企划离线确定性 mock），全程零外呼、零访真站；
//   - 收尾在 finally 里 stopSandboxInstance(inst.pid) + killElectronByUserDataDir(USER_DATA)。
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

const CDP_PORT = Number(process.env.ECCLAW_CDP_PORT || 9274)
const USER_DATA = path.join(TMP, 'phase200-userdata')
const SUITE_NAME = 'phase200-ecommerce-workflow-ui'
const STATE_DIR = path.join(USER_DATA, 'openclaw', '.openclaw')
const EC_DIR = path.join(STATE_DIR, 'ecommerce')
const COLLECT_DIR = path.join(EC_DIR, 'collect-jobs')
const WF_DIR = path.join(EC_DIR, 'workflows')
const JOBS_DIR = path.join(EC_DIR, 'jobs')
const SP_STATE = path.join(EC_DIR, 'searchpush', 'state.json')
const COLLECT_ID = 'collect-e10'
const COLLECT_FILE = path.join(COLLECT_DIR, `${COLLECT_ID}.json`)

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
function readJsonSafe(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}
function readJsonl(file) {
  try {
    return fs
      .readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .filter((l) => l.trim())
      .map((l) => JSON.parse(l))
  } catch {
    return []
  }
}

let inst = null
let ws = null

;(async () => {
  resetTempDir(USER_DATA)
  fs.mkdirSync(COLLECT_DIR, { recursive: true })
  const nowIso = new Date().toISOString()
  const collectFixture = {
    id: COLLECT_ID,
    mode: 'single',
    kind: 'sycm-keywords',
    createdAt: nowIso,
    updatedAt: nowIso,
    options: { source: 'table', minIntervalMs: 0, maxIntervalMs: 0, maxPages: 0 },
    session: {
      status: 'stopped',
      page: 1,
      pagesDone: 1,
      maxPages: 0,
      options: { source: 'table', minIntervalMs: 0, maxIntervalMs: 0, maxPages: 0 },
      rows: [{ 商品关键词: '保温杯' }, { 商品关键词: '保温杯' }, { 商品关键词: '车载保温杯' }],
      diagnostics: []
    }
  }
  fs.writeFileSync(COLLECT_FILE, JSON.stringify(collectFixture, null, 2), 'utf8')
  check('夹具就绪：采集任务结果文件写入本地 collect-jobs（3 行 / 1 重复词）', fs.existsSync(COLLECT_FILE))

  /* ---------- 1. 起沙箱实例 ---------- */
  inst = launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: '',
    userDataDir: USER_DATA,
    env: { ECCLAW_LINKPLAN_FIXTURE: '1' }
  })
  check('沙箱实例已启动（独立端口 + 隔离 profile + 离线企划夹具）', Boolean(inst && inst.pid), `pid=${inst && inst.pid} port=${CDP_PORT}`)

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
  const waitAttr = (t, attr, val, timeoutMs = 20000) =>
    waitDom(
      `(() => { const e = document.querySelector(${JSON.stringify(sel(t))}); return !!(e && e.getAttribute(${JSON.stringify(attr)}) === ${JSON.stringify(val)}) })()`,
      timeoutMs
    )
  const waitGate = (kind, timeoutMs = 30000) =>
    waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecw-gate"]'); return !!(e && e.getAttribute('data-kind') === ${JSON.stringify(kind)} && e.getAttribute('data-status') === 'pending') })()`,
      timeoutMs
    )
  const stageStatusMap = () =>
    evaluate(
      `(() => { const out = {}; document.querySelectorAll('[data-testid="ecw-stage-item"]').forEach((e) => { out[String(e.getAttribute('data-stage') || '')] = String(e.getAttribute('data-status') || ''); }); return out })()`
    )

  /* ---------- 2. 入口：活动栏「电商」→ 第七页签「联动工作流」 ---------- */
  const entered = await clickT('act-ecommerce')
  const viewShown = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 15000)
  check('活动栏「电商」入口可进电商视图（ecom-view）', entered === true && viewShown === true)
  if (!viewShown) {
    skip('联动工作流其余断言', '电商视图不可达（ecom-view 未出现）')
    throw new Error('电商视图未出现 ⇒ 无法继续（可能 out/ 是旧构建）')
  }
  const tabClicked = await clickT('ec-tab-workflow')
  const panelShown = await waitDom(`!!document.querySelector('[data-testid="ecw-panel"]')`, 20000)
  check('第七页签「联动工作流」可打开（ecw-panel 出现）', tabClicked === true && panelShown === true, `tab=${tabClicked} panel=${panelShown}`)

  /* ---------- 3. 元信息：5 阶段 / 7 状态 / 3 道确认门 ---------- */
  const metaReady = await waitDom(`document.querySelector('[data-testid="ecw-meta"]')?.getAttribute('data-gates') === '3'`, 20000)
  const metaStages = await attrOf('ecw-meta', 'data-stages')
  const metaStatuses = await attrOf('ecw-meta', 'data-statuses')
  const metaGates = await attrOf('ecw-meta', 'data-gates')
  const metaText = await textOf('ecw-meta')
  const wfDirText = await textOf('ecw-workflows-dir')
  check(
    '元信息：5 阶段 / 7 状态 / 3 道确认门（预算、复核、队列）',
    metaReady === true &&
      metaStages === '5' &&
      metaStatuses === '7' &&
      metaGates === '3' &&
      metaText.includes('确认链接企划预算') &&
      metaText.includes('人工复核并确认保留') &&
      metaText.includes('确认写入发布队列'),
    `stages=${metaStages} statuses=${metaStatuses} gates=${metaGates}`
  )
  check('工作流目录显示为本地状态目录（ecommerce/workflows）', wfDirText.includes('workflows') && wfDirText.includes('ecommerce'), wfDirText.slice(0, 100))

  /* ---------- 4. 新建并运行：第一条主链停 budget 门 ---------- */
  await setField('ecw-collect-job', COLLECT_ID)
  await setField('ecw-category', '保温杯')
  await setField('ecw-name', 'E10联动主链')
  await clickT('ecw-create')
  const budgetGate = await waitGate('budget', 40000)
  const stBudget = await attrOf('ecw-status', 'data-status')
  const wfId1 = await textOf('ecw-wf-id')
  const kwCount = await textOf('ecw-keywords-count')
  const stages1 = await stageStatusMap()
  const payloadText1 = await textOf('ecw-gate-payload')
  let payload1 = null
  try {
    payload1 = JSON.parse(payloadText1)
  } catch {
    payload1 = null
  }
  check(
    '新建并运行：跑过采集接入 / 整理去重，停在预算确认门（awaiting_confirm），关键词去重后 2 个',
    budgetGate === true &&
      stBudget === 'awaiting_confirm' &&
      wfId1.startsWith('wf-') &&
      kwCount === '2' &&
      stages1.ingest === 'done' &&
      stages1.organize === 'done' &&
      stages1.plan === 'running',
    `gate=${budgetGate} status=${stBudget} id=${wfId1} kw=${kwCount} stages=${JSON.stringify(stages1)}`
  )

  const wfFile1 = path.join(WF_DIR, `${wfId1}.json`)
  const wfJson1 = readJsonSafe(wfFile1)
  const planJobId = payload1 ? String(payload1.planJobId || '') : ''
  const planFile = planJobId ? path.join(JOBS_DIR, `${planJobId}.json`) : ''
  const planJson1 = planJobId ? readJsonSafe(planFile) : null
  check(
    '确认门 payload 含企划任务号与估算信息；工作流文件落盘为 EC_WORKFLOW_V1',
    !!payload1 &&
      !!planJobId &&
      payload1.planStatus === 'estimated' &&
      payload1.keywordsCount === 2 &&
      Object.prototype.hasOwnProperty.call(payload1, 'estimate') &&
      !!wfJson1 &&
      wfJson1.schema === 'EC_WORKFLOW_V1' &&
      wfJson1.status === 'awaiting_confirm',
    `plan=${planJobId} payloadKeys=${payload1 ? Object.keys(payload1).join(',') : 'none'} schema=${wfJson1 && wfJson1.schema}`
  )
  check(
    '未确认不写（预算门）：企划落盘 status=estimated，发布队列 state.json 不存在',
    !!planJson1 && planJson1.status === 'estimated' && !fs.existsSync(SP_STATE),
    `planFile=${planJobId} status=${planJson1 && planJson1.status} spExists=${fs.existsSync(SP_STATE)}`
  )

  /* ---------- 5. 确认预算 → reviewing，停 review 门 ---------- */
  await clickT('ecw-gate-confirm')
  const reviewGate = await waitGate('review', 60000)
  const stReview = await attrOf('ecw-status', 'data-status')
  const planJson2 = readJsonSafe(planFile)
  const stages2 = await stageStatusMap()
  check(
    '确认预算 → 企划运行至 reviewing，停在人工复核确认门；state.json 仍不存在',
    reviewGate === true &&
      stReview === 'awaiting_confirm' &&
      !!planJson2 &&
      planJson2.status === 'reviewing' &&
      stages2.plan === 'done' &&
      stages2.review === 'running' &&
      !fs.existsSync(SP_STATE),
    `gate=${reviewGate} status=${stReview} planStatus=${planJson2 && planJson2.status} stages=${JSON.stringify(stages2)} spExists=${fs.existsSync(SP_STATE)}`
  )

  /* ---------- 6. 确认复核 → done，停 queue 门 ---------- */
  await clickT('ecw-gate-confirm')
  const queueGate = await waitGate('queue', 30000)
  const planJson3 = readJsonSafe(planFile)
  const planStatusUi = await textOf('ecw-plan-status')
  const stQueue = await attrOf('ecw-status', 'data-status')
  check(
    '确认复核 → 企划定稿 status=done，停在发布队列确认门；state.json 仍不存在',
    queueGate === true &&
      stQueue === 'awaiting_confirm' &&
      !!planJson3 &&
      planJson3.status === 'done' &&
      planStatusUi === 'done' &&
      !fs.existsSync(SP_STATE),
    `gate=${queueGate} status=${stQueue} planStatus=${planJson3 && planJson3.status} ui=${planStatusUi} spExists=${fs.existsSync(SP_STATE)}`
  )

  /* ---------- 7. 队列门填参并确认 → done + state.json 批次落盘 ---------- */
  await setChoice('ecw-queue-mode', ['specified'])
  await setField('ecw-queue-ids', '7001001')
  await setField('ecw-queue-images', '3')
  await setField('ecw-queue-max-per-item', '1')
  await clickT('ecw-gate-confirm')
  const doneWait = await waitAttr('ecw-status', 'data-status', 'done', 30000)
  const batchId = await textOf('ecw-queue-batch')
  const shopText = await textOf('ecw-queue-shop')
  const wfJsonDone = readJsonSafe(wfFile1)
  const spState = readJsonSafe(SP_STATE)
  const bucket = spState && spState.shops ? spState.shops['shop-default'] : null
  const batches = bucket && Array.isArray(bucket.batches) ? bucket.batches : []
  const batch = batches.find((b) => b && b.id === batchId) || null
  check(
    '队列确认 → 工作流 done，artifacts 记录队列批次与店铺（shop-default）',
    doneWait === true &&
      !!batchId &&
      batchId !== '—' &&
      shopText === 'shop-default' &&
      !!wfJsonDone &&
      wfJsonDone.status === 'done' &&
      !!wfJsonDone.artifacts &&
      wfJsonDone.artifacts.queueBatchId === batchId &&
      wfJsonDone.artifacts.queueShop === 'shop-default',
    `statusDone=${doneWait} batch=${batchId} shop=${shopText}`
  )
  check(
    '发布队列本地 state.json 落盘对应批次（mode=specified / ids=7001001 / images=3 / maxPerItem=1 / 店铺 shop-default）',
    !!batch &&
      batch.mode === 'specified' &&
      Array.isArray(batch.ids) &&
      batch.ids.map(String).includes('7001001') &&
      Number(batch.images) === 3 &&
      Number(batch.maxPerItem) === 1 &&
      spState.currentShop === 'shop-default',
    JSON.stringify(batch ? { id: batch.id, mode: batch.mode, ids: batch.ids, images: batch.images, maxPerItem: batch.maxPerItem } : null)
  )

  /* ---------- 8. 事件流落盘可回放 ---------- */
  const eventsFile1 = path.join(WF_DIR, `${wfId1}.events.jsonl`)
  const events1 = readJsonl(eventsFile1)
  const uiEventCount = await textOf('ecw-event-count')
  const types1 = events1.map((e) => (e && e.type ? String(e.type) : ''))
  const seqOk = events1.length > 0 && events1.every((e, i) => e && Number(e.seq) === i + 1)
  const needTypes = ['created', 'started', 'stage-done', 'confirm-requested', 'confirmed', 'completed']
  const missingTypes = needTypes.filter((t) => !types1.includes(t))
  const wfEventsCount = wfJsonDone && Array.isArray(wfJsonDone.events) ? wfJsonDone.events.length : -1
  check(
    '事件流落盘可回放：jsonl 行数与 UI 事件数一致、seq 严格递增、关键事件类型齐全',
    events1.length > 0 &&
      String(events1.length) === uiEventCount &&
      seqOk &&
      missingTypes.length === 0 &&
      !types1.includes('stage-failed') &&
      wfEventsCount === events1.length,
    `lines=${events1.length} ui=${uiEventCount} seqOk=${seqOk} missing=${missingTypes.join(',')} wfEvents=${wfEventsCount}`
  )

  /* ---------- 9. 回放校验 ---------- */
  await clickT('ecw-replay')
  const replayOk = await waitAttr('ecw-replay-result', 'data-ok', 'true', 20000)
  const replayText = await textOf('ecw-replay-result')
  check('回放校验：事件流可完整复算状态与阶段（回放一致）', replayOk === true && replayText.includes('回放一致'), replayText.slice(0, 80))

  /* ---------- 10. 暂停 / 恢复 / 终止 / 终态不可再运行 ---------- */
  await setField('ecw-name', '暂停恢复链')
  await clickT('ecw-create')
  const budget2 = await waitGate('budget', 40000)
  const wfId2 = await textOf('ecw-wf-id')
  await clickT('ecw-pause')
  const pausedWait = await waitAttr('ecw-status', 'data-status', 'paused', 15000)
  await clickT('ecw-resume')
  const resumedWait = await waitDom(
    `(() => { const s = document.querySelector('[data-testid="ecw-status"]'); const g = document.querySelector('[data-testid="ecw-gate"]'); return !!(s && s.getAttribute('data-status') === 'awaiting_confirm' && g && g.getAttribute('data-kind') === 'budget') })()`,
    20000
  )
  await setField('ecw-terminate-reason', '验收终止')
  await clickT('ecw-terminate')
  const termWait = await waitAttr('ecw-status', 'data-status', 'terminated', 15000)
  check(
    '暂停 / 恢复 / 终止：paused → awaiting_confirm（断点续跑回到预算门）→ terminated，第二条工作流 id 独立',
    budget2 === true &&
      wfId2.startsWith('wf-') &&
      wfId2 !== wfId1 &&
      pausedWait === true &&
      resumedWait === true &&
      termWait === true,
    `wf2=${wfId2} paused=${pausedWait} resumed=${resumedWait} terminated=${termWait}`
  )

  const eventsFile2 = path.join(WF_DIR, `${wfId2}.events.jsonl`)
  const before2 = readJsonl(eventsFile2).length
  await clickT('ecw-run')
  const termNoticeWait = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecw-notice"]'); return !!(e && String(e.textContent || '').includes('WF_STATUS_INVALID')) })()`,
    15000
  )
  const termNotice = await textOf('ecw-notice')
  await sleep(400)
  const after2 = readJsonl(eventsFile2).length
  const wfJson2 = readJsonSafe(path.join(WF_DIR, `${wfId2}.json`))
  check(
    '终态再运行被拒：提示 WF_STATUS_INVALID 且事件流不增',
    termNoticeWait === true && termNotice.includes('WF_STATUS_INVALID') && before2 === after2 && before2 > 0 && !!wfJson2 && wfJson2.status === 'terminated',
    `notice=${termNotice.slice(0, 70)} before=${before2} after=${after2} status=${wfJson2 && wfJson2.status}`
  )

  /* ---------- 11. 列表刷新两条工作流 ---------- */
  await clickT('ecw-refresh')
  await sleep(600)
  const optIds = await evaluate(
    `Array.from(document.querySelectorAll('[data-testid="ecw-select"] option')).map((o) => String(o.value || ''))`
  )
  check(
    '列表刷新后两条工作流均可见',
    Array.isArray(optIds) && optIds.includes(wfId1) && optIds.includes(wfId2),
    `opts=${Array.isArray(optIds) ? optIds.join(',') : 'none'}`
  )

  /* ---------- 12. 重载渲染进程后持久化 ---------- */
  await evaluate('location.reload()')
  await sleep(2500)
  const afterReload = await waitDom(`!!document.querySelector('[data-testid="act-ecommerce"]')`, 30000)
  const entered2 = await clickT('act-ecommerce')
  const view2 = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 15000)
  const tab2 = await clickT('ec-tab-workflow')
  const panel2 = await waitDom(`!!document.querySelector('[data-testid="ecw-panel"]')`, 20000)
  const listIds2 = await waitDom(
    `(() => { const opts = Array.from(document.querySelectorAll('[data-testid="ecw-select"] option')).map((o) => String(o.value || '')); return opts.includes(${JSON.stringify(wfId1)}) && opts.includes(${JSON.stringify(wfId2)}) ? opts : null })()`,
    20000
  )
  await setChoice('ecw-select', [wfId1])
  const st1After = await waitAttr('ecw-status', 'data-status', 'done', 15000)
  const evCountAfter = await textOf('ecw-event-count')
  await setChoice('ecw-select', [wfId2])
  const st2After = await waitAttr('ecw-status', 'data-status', 'terminated', 15000)
  check(
    '重载渲染进程后持久化：两条工作流可选，第一条 done 且事件完整，第二条 terminated',
    afterReload === true &&
      entered2 === true &&
      view2 === true &&
      tab2 === true &&
      panel2 === true &&
      Array.isArray(listIds2) &&
      listIds2.includes(wfId1) &&
      listIds2.includes(wfId2) &&
      st1After === true &&
      String(events1.length) === evCountAfter &&
      st2After === true,
    `loaded=${Array.isArray(listIds2) ? listIds2.length : 0} ev=${evCountAfter}/${events1.length} st1=${st1After} st2=${st2After}`
  )

  /* ---------- 13. 零外呼 ---------- */
  const netBad = netUrls.filter(
    (u) =>
      /^https?:\/\//i.test(u) &&
      !/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/)/i.test(u) &&
      !/devtools/i.test(u)
  )
  check(
    '零外呼：CDP Network 捕获的非本机 http(s) 请求 0 条（全本地联动）',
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

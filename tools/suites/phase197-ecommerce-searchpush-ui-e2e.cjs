// 第一百九十七阶段 · E6e：电商工具箱「搜推发布/清理 + 支持诊断」面板 GUI e2e
//
// 口径（与 docs/ecommerce-integration/ec-6e-design.md §五 / §六 验收表逐条对应）：
//   ① 第五页签「搜推」→ ecsp-panel + ecsp-offline-banner（离线 / 不触达真站）+ ecsp-notice + 五分区；
//   ② 批次：全店在售保存落盘 state.json；specified 空 ID ⇒ SP_BATCH_IDS_REQUIRED；非数字 ID ⇒ SP_BATCH_IDS_INVALID；
//      图片 0 / 10 ⇒ SP_BATCH_INVALID；预算 0 / 1000001 ⇒ SP_BATCH_INVALID；
//   ③ 进度与续跑：ecsp-batch-plan 出现 item: 顺序（total=2）；pause → resume → archive；
//      archive → resume 拒 SP_BATCH_STATE；非归档 remove 拒 SP_BATCH_STATE；归档后 remove 成功；
//   ④ 待核对：未勾风险两条路均拒 SP_RISK_NOT_ACKED；勾选后 retry-original ⇒ retrying 且新增一条 open；give-up ⇒ abandoned；
//   ⑤ 旧图组：keep ⇒ kept 且新增一条批次草稿（progress 0 / 0）；park ⇒ parked；
//   ⑥ 清理：age 非法 ⇒ SP_PRUNE_AGE_INVALID；materials 非法 JSON（视图本地）/ 缺 cid（后端）⇒ SP_PRUNE_MATERIALS_INVALID；
//      verifyBlocked ⇒ await_verify 不产清单；只读扫描 ⇒ ecsp-prune-item + 计数 2；确认条数不符 ⇒ SP_CONFIRM_MISMATCH；
//      未 ack 删除 ⇒ SP_IRREVERSIBLE_NOT_ACKED；ack 删除 ⇒ await_readback + ecsp-prune-await-note；
//      await_readback 期间再删 ⇒ SP_PRUNE_AWAIT_READBACK（直调 API 验证）；回查「还在」⇒ still-present/retain；
//      回查「不在」⇒ gone/removed；状态回 cleared；
//   ⑦ 诊断：脱敏简报 7 行白名单键；喂 `token=SECRET-TOKEN-123` 后简报不出现原文；
//      导出日志落盘 exports/logs-<ts>.json 且 count 与界面 logCount 一致；
//   ⑧ 日志上限：启动前预置 1300 条（含 5 条 8 天前）⇒ 读取后 1200 条且 7 天前条目不存在（磁盘 state.json 回读）；
//   ⑨ 持久化：reload 按钮 + 整页 location.reload 重进页签后批次 / 待核对 / 待回查仍在；
//   ⑩ 店铺隔离：非法店名 ⇒ SP_SHOP_INVALID；切 shop-b 列表清空（空态出现）；切回默认店数据仍在；
//   ⑪ 清除本店历史：归档批次与 logs 消失，reviews 与 prune.pending 保留；
//   ⑫ 零外呼：CDP Network 捕获的 taobao/alicdn 请求 0；页面资源条目 0；面板未加载 runtime.cjs（面板源码不 require/import 它；E7 起平台包自有 runtime.cjs 由 platform-actions 加载）。
//
// 种数说明（离线可测前提，合同 §3.4 未内置种子、面板仅在「桶不存在」时自动种 rv-init / og-init）：
//   本套在启动前直写 state.json 预置「shop-default」桶（等于抢在面板自动种之前建桶）：内含 1300 条日志 +
//   1 条待核对（rv-init-shop-default）+ 2 条未完成旧图组（og-init-shop-default 用于 keep、og-extra-park 用于 park）。
//   预置日志是为了第 ⑧ 条上限断言（一次性），其余数据全部经界面动作产生。
//
// 铁律：
//   - 不自 spawn electron.exe，一律走 tools/lib/launch-sandbox-instance.cjs（沙箱虚拟桌面 + show:false，不抢前台）；
//   - 独立端口（CDP 9271，可被 ECCLAW_CDP_PORT 覆盖）与隔离 user-data（TMP/phase197-userdata）；
//   - 路径只走 tools/lib/suite-paths.cjs 的 TMP 根；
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

const CDP_PORT = Number(process.env.ECCLAW_CDP_PORT || 9271)
const USER_DATA = path.join(TMP, 'phase197-userdata')
const STATE_DIR = path.join(USER_DATA, 'openclaw', '.openclaw')
const SEARCHPUSH_DIR = path.join(STATE_DIR, 'ecommerce', 'searchpush')
const STATE_FILE = path.join(SEARCHPUSH_DIR, 'state.json')
const EXPORT_DIR = path.join(SEARCHPUSH_DIR, 'exports')
const SUITE_NAME = 'phase197-ecommerce-searchpush-ui'
const REPO_ROOT = path.resolve(__dirname, '..', '..')
const SECRET_SENTINEL = 'SECRET-TOKEN-123'
const DAY_MS = 86400000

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

/* ---------------- 模块作用域状态（崩溃路径也要回收） ---------------- */

let inst = null
let ws = null

/* ---------------- 启动前预置 state.json ---------------- */

function seedState() {
  fs.mkdirSync(SEARCHPUSH_DIR, { recursive: true })
  const now = Date.now()
  const logs = []
  for (let i = 0; i < 5; i++) {
    logs.push({ ts: now - 8 * DAY_MS - i * 1000, action: 'ancient', code: 'OK', brief: `old-${i}` })
  }
  for (let i = 0; i < 1295; i++) {
    logs.push({ ts: now - (1295 - i) * 1000, action: 'tick', code: 'OK', brief: `log-${i}` })
  }
  const state = {
    v: 1,
    currentShop: 'shop-default',
    shops: {
      'shop-default': {
        batches: [],
        reviews: [
          {
            id: 'rv-init-shop-default',
            item: '700001',
            kinds: ['any'],
            source: 'submit-unknown',
            reason: '提交结果不明：需回查原帖确认是否已发布',
            detail: { page: 'post', seeded: true },
            addedAt: now,
            status: 'open',
            readback: null,
            confirmedAt: null,
            disposition: null
          }
        ],
        oldGroups: [
          { id: 'og-init-shop-default', item: '700002', label: '旧单未完成图组（离线示例）', status: 'pending' },
          { id: 'og-extra-park', item: '700003', label: '旧单未完成图组 2（暂不发布示例）', status: 'pending' }
        ],
        prune: { scan: null, pending: null, history: [] },
        logs
      }
    }
  }
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8')
}

/* ---------------- 领域数据 ---------------- */

function pruneMaterials() {
  const now = Date.now()
  return [
    { item: '700001', cid: 'cid-1', title: '旧素材A', publishedAt: now - 101 * DAY_MS, texts: ['非精选'] },
    { item: '700001', cid: 'cid-2', title: '旧素材B', publishedAt: now - 121 * DAY_MS, texts: ['非精选', '已完成流量扶持'] },
    { item: '700002', cid: 'cid-3', title: '新素材C', publishedAt: now - 11 * DAY_MS, texts: ['非精选'] },
    { item: '700002', cid: 'cid-4', title: '精选D', publishedAt: now - 201 * DAY_MS, texts: ['平台精选'] },
    { item: '700003', cid: 'cid-5', title: '缺时间E', publishedAt: null, texts: ['非精选'] },
    { item: '700003', cid: 'cid-6', title: '加权F', publishedAt: now - 151 * DAY_MS, texts: ['流量加权中'] }
  ]
}

;(async () => {
  resetTempDir(USER_DATA)
  seedState()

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

  /* ---------- CDP 小工具 ---------- */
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

  const setCheckbox = (t, want) =>
    evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(sel(t))});
      if (!el) return { ok: false, reason: 'not-found' };
      if (el.checked !== ${want}) el.click();
      return { ok: true, checked: el.checked };
    })()`)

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
  const waitAttrSel = (s, attr, val, timeoutMs = 15000) =>
    waitDom(
      `(() => { const e = document.querySelector(${JSON.stringify(s)}); return !!(e && e.getAttribute(${JSON.stringify(attr)}) === ${JSON.stringify(val)}) })()`,
      timeoutMs
    )
  const waitCode = (t, code, timeoutMs = 15000) => waitAttr(t, 'data-code', code, timeoutMs)
  const waitGone = (s, timeoutMs = 15000) => waitDom(`!document.querySelector(${JSON.stringify(s)})`, timeoutMs)
  const waitCount = (s, n, timeoutMs = 15000) =>
    waitDom(`document.querySelectorAll(${JSON.stringify(s)}).length === ${n}`, timeoutMs)
  const waitCodeCleared = (t, timeoutMs = 15000) =>
    waitDom(
      `(() => { const e = document.querySelector(${JSON.stringify(sel(t))}); return !!(e && e.getAttribute('data-code') === null) })()`,
      timeoutMs
    )

  const batchRow = (id) => `[data-testid="ecsp-batch-row"][data-batch-id="${id}"]`
  const reviewRow = (id) => `[data-testid="ecsp-review-row"][data-review-id="${id}"]`
  const oldRow = (id) => `[data-testid="ecsp-oldgroup-row"][data-group-id="${id}"]`
  const batchIds = () =>
    evaluate(`Array.from(document.querySelectorAll('[data-testid="ecsp-batch-row"]')).map((e) => String(e.getAttribute('data-batch-id') || ''))`)

  const reloadReset = async () => {
    await clickT('ecsp-reload')
    const ok = await waitCodeCleared('ecsp-batch-error', 10000)
    await sleep(150)
    return ok
  }

  const diskState = () => {
    try {
      return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
    } catch {
      return null
    }
  }

  /* ---------- 2. 入口：活动栏「电商」→ 第五页签「搜推」 ---------- */
  const entered = await clickT('act-ecommerce')
  const viewShown = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 15000)
  check('活动栏「电商」入口可进电商视图（ecom-view）', entered === true && viewShown === true)
  if (!viewShown) {
    skip('搜推面板其余断言', '电商视图不可达（ecom-view 未出现）')
    throw new Error('电商视图未出现 ⇒ 无法继续（可能 out/ 是旧构建）')
  }
  const tabClicked = await clickT('ec-tab-searchpush')
  const panelShown = await waitDom(`!!document.querySelector('[data-testid="ecsp-panel"]')`, 20000)
  check('第五页签「搜推」可打开（ecsp-panel 出现）', tabClicked === true && panelShown === true, `tab=${tabClicked} panel=${panelShown}`)

  const banner = await textOf('ecsp-offline-banner')
  check('离线横幅常驻且含「离线」「不触达真站」', banner.includes('离线') && banner.includes('不触达真站'), banner.slice(0, 60))
  const noticeExists = await countOf('ecsp-notice')
  const sectionsOk =
    (await countOf('ecsp-batch-section')) === 1 &&
    (await countOf('ecsp-review-section')) === 1 &&
    (await countOf('ecsp-oldgroup-section')) === 1 &&
    (await countOf('ecsp-prune-section')) === 1 &&
    (await countOf('ecsp-support-section')) === 1
  check('ecsp-notice 常驻 + 五个分区齐全', noticeExists === 1 && sectionsOk, `notice=${noticeExists} sections=${sectionsOk}`)
  const shopRef0 = await textOf('ecsp-shop-ref')
  check('当前店铺显示默认 shop-default', shopRef0 === 'shop-default', `shop=${shopRef0}`)

  /* ---------- 3. 日志上限（预置 1300 → 1200，7 天前条目消失） ---------- */
  const logCapText = await waitText('ecsp-diag-log-count', '流程记录 1200 条', 15000)
  const logCountText = await textOf('ecsp-diag-log-count')
  check(
    '日志上限：读取后计数=1200 且标注（最近 7 天，最多 1200 条）',
    logCapText === true && logCountText.includes('最近 7 天，最多 1200 条'),
    logCountText
  )
  const diskAfterLoad = await waitFileJson(
    STATE_FILE,
    (s) => s && s.shops && s.shops['shop-default'] && Array.isArray(s.shops['shop-default'].logs) && s.shops['shop-default'].logs.length === 1200,
    15000
  )
  const logsDisk = diskAfterLoad && diskAfterLoad.shops && diskAfterLoad.shops['shop-default'] ? diskAfterLoad.shops['shop-default'].logs : []
  const cutoff = Date.now() - 7 * DAY_MS - 5 * 60000
  const allFresh = logsDisk.length > 0 && logsDisk.every((l) => typeof l.ts === 'number' && l.ts >= cutoff)
  check(
    '日志上限：磁盘 state.json 复核 1200 条且 7 天前条目已被裁掉',
    logsDisk.length === 1200 && allFresh,
    `len=${logsDisk.length} minTs=${logsDisk.reduce((m, l) => Math.min(m, l.ts), Infinity)}`
  )
  const seededReview = await countSel(reviewRow('rv-init-shop-default'))
  const seededOld = await countSel(oldRow('og-init-shop-default'))
  check('预置数据可读：待核对 rv-init 与旧图组 og-init 行可见', seededReview === 1 && seededOld === 1, `review=${seededReview} old=${seededOld}`)

  /* ---------- 4. 批次配置：校验 + 落盘 + 进度 + 续跑顺序 ---------- */
  await setChoice('ecsp-batch-mode', ['all'])
  await setField('ecsp-batch-images', '3')
  await setField('ecsp-batch-max-per-item', '1')
  await setField('ecsp-batch-max-posts', '')
  await setField('ecsp-batch-budget', '')
  await sleep(120)
  await clickT('ecsp-batch-save')
  const saved1 = await waitDom(`document.querySelectorAll('[data-testid="ecsp-batch-row"]').length >= 1`, 15000)
  const ids1 = await batchIds()
  const batchId1 = ids1[0] || ''
  check('全店在售批次保存成功（ecsp-batch-row 出现）', saved1 === true && batchId1.length > 0, `id=${batchId1}`)
  const diskBatch1 = await waitFileJson(
    STATE_FILE,
    (s) => s && s.shops && s.shops['shop-default'] && s.shops['shop-default'].batches && s.shops['shop-default'].batches.length === 1,
    15000
  )
  check(
    '全店在售批次落盘 state.json（shops[shop-default].batches[0].mode=all）',
    Boolean(diskBatch1 && diskBatch1.shops['shop-default'].batches[0].mode === 'all')
  )
  const row1Text = await textSel(batchRow(batchId1))
  check('批次行显示模式与图片数（全店在售 / 图片 3 张）', row1Text.includes('全店在售') && row1Text.includes('图片 3 张'), row1Text.slice(0, 80))
  const row1Progress = await textSel(`${batchRow(batchId1)} [data-testid="ecsp-batch-progress"]`)
  check('全店在售进度显示 n / m（0 / 0）', row1Progress === '0 / 0', `progress=${row1Progress}`)

  // specified 空 ID
  await setChoice('ecsp-batch-mode', ['specified'])
  await setField('ecsp-batch-ids', '')
  await clickT('ecsp-batch-save')
  const eIdsReq = await waitCode('ecsp-batch-error', 'SP_BATCH_IDS_REQUIRED', 12000)
  await reloadReset()

  // 非数字 ID
  await setChoice('ecsp-batch-mode', ['specified'])
  await setField('ecsp-batch-ids', 'abc')
  await clickT('ecsp-batch-save')
  const eIdsInvalid = await waitCode('ecsp-batch-error', 'SP_BATCH_IDS_INVALID', 12000)
  await reloadReset()

  // 图片 0 / 10
  await setChoice('ecsp-batch-mode', ['all'])
  await setField('ecsp-batch-ids', '')
  await setField('ecsp-batch-images', '0')
  await clickT('ecsp-batch-save')
  const eImg0 = await waitCode('ecsp-batch-error', 'SP_BATCH_INVALID', 12000)
  const eImg0Text = await textOf('ecsp-batch-error')
  const eImg0Ok = eImg0 === true && eImg0Text.includes('图片数不合法')
  await reloadReset()

  await setField('ecsp-batch-images', '10')
  await clickT('ecsp-batch-save')
  const eImg10 = await waitCode('ecsp-batch-error', 'SP_BATCH_INVALID', 12000)
  const eImg10Text = await textOf('ecsp-batch-error')
  const eImg10Ok = eImg10 === true && eImg10Text.includes('图片数不合法')
  await reloadReset()

  // 预算 0 / 1000001
  await setField('ecsp-batch-images', '3')
  await setField('ecsp-batch-budget', '0')
  await clickT('ecsp-batch-save')
  const eBud0 = await waitCode('ecsp-batch-error', 'SP_BATCH_INVALID', 12000)
  const eBud0Text = await textOf('ecsp-batch-error')
  const eBud0Ok = eBud0 === true && eBud0Text.includes('预算')
  await reloadReset()

  await setField('ecsp-batch-budget', '1000001')
  await clickT('ecsp-batch-save')
  const eBudMax = await waitCode('ecsp-batch-error', 'SP_BATCH_INVALID', 12000)
  const eBudMaxText = await textOf('ecsp-batch-error')
  const eBudMaxOk = eBudMax === true && eBudMaxText.includes('预算')
  await reloadReset()

  const rowsAfterInvalid = await countOf('ecsp-batch-row')
  check(
    '批次校验：specified 空 ID ⇒ SP_BATCH_IDS_REQUIRED；非数字 ID ⇒ SP_BATCH_IDS_INVALID',
    eIdsReq === true && eIdsInvalid === true
  )
  check(
    '批次校验：图片 0 / 10 ⇒ SP_BATCH_INVALID（图片数不合法）',
    eImg0Ok && eImg10Ok,
    `0=${eImg0Text.slice(0, 40)} 10=${eImg10Text.slice(0, 40)}`
  )
  check(
    '批次校验：预算 0 / 1000001 ⇒ SP_BATCH_INVALID（预算不合法）',
    eBud0Ok && eBudMaxOk,
    `0=${eBud0Text.slice(0, 40)} max=${eBudMaxText.slice(0, 40)}`
  )
  check('批次校验失败不新增批次行（仍为 1 条）', rowsAfterInvalid === 1, `rows=${rowsAfterInvalid}`)

  // specified 合法批次（2 个商品 × 每商品 2 条 ⇒ total=4）
  await setChoice('ecsp-batch-mode', ['specified'])
  await setField('ecsp-batch-ids', '700001 700002')
  await setField('ecsp-batch-images', '3')
  await setField('ecsp-batch-max-per-item', '2')
  await setField('ecsp-batch-max-posts', '')
  await setField('ecsp-batch-budget', '')
  await clickT('ecsp-batch-save')
  const saved2 = await waitDom(`document.querySelectorAll('[data-testid="ecsp-batch-row"]').length >= 2`, 15000)
  const ids2 = await batchIds()
  const batchId2 = ids2.find((x) => x !== batchId1) || ''
  check('指定商品批次保存成功（第 2 条批次行）', saved2 === true && batchId2.length > 0, `id=${batchId2}`)
  const row2Progress = await waitDom(
    `(() => { const e = document.querySelector(${JSON.stringify(batchRow(batchId2) + ' [data-testid="ecsp-batch-progress"]')}); return e && String(e.textContent || '').trim() === '0 / 4' ? '0 / 4' : '' })()`,
    12000
  )
  check('指定商品批次进度显示 0 / 4（2 商品 × 2 条）', row2Progress === '0 / 4', `progress=${row2Progress}`)

  // 续跑顺序
  await clickSel(`${batchRow(batchId2)} [data-testid="ecsp-batch-plan-btn"]`)
  const planOk = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecsp-batch-plan"]'); return !!(e && String(e.textContent || '').includes('item:700001')) })()`,
    12000
  )
  const planText = await textOf('ecsp-batch-plan')
  check(
    '续跑顺序出现 item: 顺序（700001 / 700002 ×2，total=2）',
    planOk === true && planText.includes('item:700001 ×2') && planText.includes('item:700002 ×2') && planText.includes('total=2'),
    planText.replace(/\n/g, ' | ')
  )

  // 状态机：pause → resume → archive；archive → resume 拒；非归档 remove 拒；归档 remove 成功
  await clickSel(`${batchRow(batchId2)} [data-testid="ecsp-batch-pause-btn"]`)
  const paused = await waitAttrSel(batchRow(batchId2), 'data-status', 'paused', 12000)
  await clickSel(`${batchRow(batchId2)} [data-testid="ecsp-batch-resume-btn"]`)
  const resumed = await waitAttrSel(batchRow(batchId2), 'data-status', 'running', 12000)
  await clickSel(`${batchRow(batchId2)} [data-testid="ecsp-batch-archive-btn"]`)
  const archived = await waitAttrSel(batchRow(batchId2), 'data-status', 'archived', 12000)
  check('批次状态机：pause ⇒ paused → resume ⇒ running → archive ⇒ archived', paused === true && resumed === true && archived === true)
  await clickSel(`${batchRow(batchId2)} [data-testid="ecsp-batch-resume-btn"]`)
  const resumeRejected = await waitCode('ecsp-notice', 'SP_BATCH_STATE', 12000)
  check('archive → resume 被拒 SP_BATCH_STATE', resumeRejected === true)
  await clickSel(`${batchRow(batchId1)} [data-testid="ecsp-batch-remove-btn"]`)
  const removeRejected = await waitCode('ecsp-notice', 'SP_BATCH_STATE', 12000)
  check('非归档批次删除被拒 SP_BATCH_STATE', removeRejected === true)
  await clickSel(`${batchRow(batchId2)} [data-testid="ecsp-batch-remove-btn"]`)
  const removed = await waitGone(batchRow(batchId2), 12000)
  const rowsAfterRemove = await countOf('ecsp-batch-row')
  check('归档批次可删除（该行消失，剩 1 条）', removed === true && rowsAfterRemove === 1, `rows=${rowsAfterRemove}`)

  /* ---------- 5. 待核对发布 ---------- */
  const riskNote = await textOf('ecsp-review-risk-note')
  check(
    '风险提示常驻含「都可能重复发布」「重新生图另扣费」「提交结果不明只回查原帖」',
    riskNote.includes('都可能重复发布') && riskNote.includes('重新生图另扣费') && riskNote.includes('提交结果不明只回查原帖'),
    riskNote.slice(0, 70)
  )
  await setCheckbox('ecsp-review-risk-ack', false)
  await clickSel(`${reviewRow('rv-init-shop-default')} [data-testid="ecsp-review-retry-original"]`)
  const rej1 = await waitCode('ecsp-notice', 'SP_RISK_NOT_ACKED', 12000)
  const dispAfterRej1 = await attrSel(reviewRow('rv-init-shop-default'), 'data-disposition')
  await clickSel(`${reviewRow('rv-init-shop-default')} [data-testid="ecsp-review-give-up"]`)
  const rej2 = await waitCode('ecsp-notice', 'SP_RISK_NOT_ACKED', 12000)
  const dispAfterRej2 = await attrSel(reviewRow('rv-init-shop-default'), 'data-disposition')
  check(
    '未勾风险：用原图重试与放弃等待两路均拒 SP_RISK_NOT_ACKED（行未被处置）',
    rej1 === true && rej2 === true && dispAfterRej1 === '' && dispAfterRej2 === '',
    `disp=${dispAfterRej1}/${dispAfterRej2}`
  )
  await setCheckbox('ecsp-review-risk-ack', true)
  await clickSel(`${reviewRow('rv-init-shop-default')} [data-testid="ecsp-review-retry-original"]`)
  const retrying = await waitAttrSel(reviewRow('rv-init-shop-default'), 'data-disposition', 'retrying', 12000)
  const reviewIds2 = await evaluate(
    `Array.from(document.querySelectorAll('[data-testid="ecsp-review-row"]')).map((e) => String(e.getAttribute('data-review-id') || ''))`
  )
  const retryId = reviewIds2.find((x) => x !== 'rv-init-shop-default') || ''
  check(
    '勾选后用原图重试：原条目 retrying 且新增一条 open 待核对记录',
    retrying === true && reviewIds2.length === 2 && retryId.startsWith('retry-'),
    `ids=${reviewIds2.join(',')}`
  )
  await clickSel(`${reviewRow(retryId)} [data-testid="ecsp-review-give-up"]`)
  const abandoned = await waitAttrSel(reviewRow(retryId), 'data-disposition', 'abandoned', 12000)
  check('勾选后放弃等待：条目 disposition ⇒ abandoned', abandoned === true)
  const allDisposed = await evaluate(
    `Array.from(document.querySelectorAll('[data-testid="ecsp-review-row"]')).every((e) => (e.getAttribute('data-disposition') || '') !== '')`
  )
  check('待核对两条均已处置（无待办 disposition=null 的行）', allDisposed === true)

  /* ---------- 6. 未完成旧图组 ---------- */
  await clickSel(`${oldRow('og-extra-park')} [data-testid="ecsp-oldgroup-park"]`)
  const parked = await waitAttrSel(oldRow('og-extra-park'), 'data-status', 'parked', 12000)
  check('旧图组「暂不发布」⇒ parked', parked === true)
  const batchesBeforeKeep = await batchIds()
  await clickSel(`${oldRow('og-init-shop-default')} [data-testid="ecsp-oldgroup-keep"]`)
  const kept = await waitAttrSel(oldRow('og-init-shop-default'), 'data-status', 'kept', 12000)
  const draftBatchId = (await batchIds()).find((x) => !batchesBeforeKeep.includes(x)) || ''
  const draftText = draftBatchId ? await textSel(batchRow(draftBatchId)) : ''
  check(
    '旧图组「保留旧单另开任务」⇒ kept 且新增一条批次草稿（0 / 0）',
    kept === true && draftBatchId.length > 0 && draftText.includes('指定商品') && draftText.includes('0 / 0'),
    `id=${draftBatchId}`
  )

  /* ---------- 7. 清理状态机 ---------- */
  const status0 = await attrOf('ecsp-prune-status', 'data-status')
  check('清理初始状态 idle', status0 === 'idle', `status=${status0}`)

  const directRemoveBeforeScan = await evaluate(
    `window.ecclaw.ecommerce.searchpushPruneDelete({ ackIrreversible: true }).then((o) => (o && o.code) || '')`
  )
  check('未扫描确认就删被拒 SP_PRUNE_STATE（直调 API 验证）', directRemoveBeforeScan === 'SP_PRUNE_STATE', `code=${directRemoveBeforeScan}`)

  // age 非法
  await setField('ecsp-prune-age', '0')
  await setField('ecsp-prune-materials', '[]')
  await clickT('ecsp-prune-scan')
  const ageInvalid = await waitCode('ecsp-notice', 'SP_PRUNE_AGE_INVALID', 12000)
  check('清理扫描：年龄天数 0 ⇒ SP_PRUNE_AGE_INVALID', ageInvalid === true)
  await reloadReset()

  // materials 非法（本地 JSON 解析 / 后端结构校验）
  await setField('ecsp-prune-age', '90')
  await setField('ecsp-prune-materials', 'not-json')
  await clickT('ecsp-prune-scan')
  const matLocal = await waitCode('ecsp-notice', 'SP_PRUNE_MATERIALS_INVALID', 12000)
  await reloadReset()
  await setField('ecsp-prune-materials', '[{"item":"700001"}]')
  await clickT('ecsp-prune-scan')
  const matBackend = await waitCode('ecsp-notice', 'SP_PRUNE_MATERIALS_INVALID', 12000)
  check('清理扫描：materials 非法 JSON 与缺 cid 均报 SP_PRUNE_MATERIALS_INVALID', matLocal === true && matBackend === true)
  await reloadReset()

  // verifyBlocked ⇒ await_verify（不产清单）
  const matJson = JSON.stringify(pruneMaterials())
  await setField('ecsp-prune-age', '90')
  await setField('ecsp-prune-materials', matJson)
  await setCheckbox('ecsp-prune-verify-blocked', true)
  await clickT('ecsp-prune-scan')
  const verifyStatus = await waitAttr('ecsp-prune-status', 'data-status', 'await_verify', 12000)
  const verifyText = await textOf('ecsp-prune-status')
  const verifyCount = await attrOf('ecsp-prune-count', 'data-count')
  const verifyItems = await countOf('ecsp-prune-item')
  const verifyNotice = await textOf('ecsp-notice')
  check(
    'verifyBlocked ⇒ await_verify：状态文案含「暂停」「验证」，计数 0 且无清单项',
    verifyStatus === true &&
      verifyText.includes('暂停') &&
      verifyText.includes('验证') &&
      verifyCount === '0' &&
      verifyItems === 0,
    `status=${verifyStatus} count=${verifyCount} items=${verifyItems}`
  )
  check('await_verify 提示含「暂停」「验证」', verifyNotice.includes('暂停') && verifyNotice.includes('验证'), verifyNotice.slice(0, 50))
  await setCheckbox('ecsp-prune-verify-blocked', false)

  // 合法扫描
  await clickT('ecsp-prune-scan')
  const scanOk = await waitAttr('ecsp-prune-status', 'data-status', 'scanned', 12000)
  const scanCount = await attrOf('ecsp-prune-count', 'data-count')
  const itemCids = await evaluate(
    `Array.from(document.querySelectorAll('[data-testid="ecsp-prune-item"]')).map((e) => String(e.getAttribute('data-cid') || '')).sort()`
  )
  const scanItems = await countOf('ecsp-prune-item')
  const item1Text = await textSel('[data-testid="ecsp-prune-item"][data-cid="cid-1"]')
  check(
    '只读扫描 ⇒ scanned：清单 2 条（cid-1 / cid-2），计数 data-count=2',
    scanOk === true && scanCount === '2' && scanItems === 2 && itemCids.join(',') === 'cid-1,cid-2',
    `status=${scanOk} count=${scanCount} cids=${itemCids.join(',')}`
  )
  check('清单项显示内容 ID / 原因（cid-1 原因「非精选」）', item1Text.includes('内容 ID cid-1') && item1Text.includes('非精选'), item1Text.slice(0, 70))

  // 确认条数不符 ⇒ SP_CONFIRM_MISMATCH
  await setField('ecsp-prune-confirm-count', '3')
  await clickT('ecsp-prune-confirm')
  const confirmMismatch = await waitCode('ecsp-prune-confirm-error', 'SP_CONFIRM_MISMATCH', 12000)
  check('确认条数不符（3 ≠ 2）⇒ SP_CONFIRM_MISMATCH', confirmMismatch === true)
  // 正确确认 ⇒ confirmed
  await setField('ecsp-prune-confirm-count', '2')
  await clickT('ecsp-prune-confirm')
  const confirmed = await waitAttr('ecsp-prune-status', 'data-status', 'confirmed', 12000)
  const irrevNote = await textOf('ecsp-prune-irreversible-note')
  const ackExists = await countOf('ecsp-prune-delete-ack')
  const delBtnExists = await countOf('ecsp-prune-delete')
  check(
    '确认条数一致 ⇒ confirmed：出现「不可撤回」提示 + 二次确认框 + 删除按钮',
    confirmed === true && irrevNote.includes('不可撤回') && ackExists === 1 && delBtnExists === 1,
    `status=${confirmed}`
  )

  // 未 ack 删除 ⇒ SP_IRREVERSIBLE_NOT_ACKED
  await setCheckbox('ecsp-prune-delete-ack', false)
  await clickT('ecsp-prune-delete')
  const delNoAck = await waitCode('ecsp-prune-delete-error', 'SP_IRREVERSIBLE_NOT_ACKED', 12000)
  check('未勾二次确认删除 ⇒ SP_IRREVERSIBLE_NOT_ACKED', delNoAck === true)
  // ack 删除 ⇒ await_readback
  await setCheckbox('ecsp-prune-delete-ack', true)
  await clickT('ecsp-prune-delete')
  const awaitRb = await waitAttr('ecsp-prune-status', 'data-status', 'await_readback', 12000)
  const pendingText = await textOf('ecsp-prune-pending')
  const awaitNote = await textOf('ecsp-prune-await-note')
  const previewItems = await countOf('ecsp-prune-item')
  check(
    'ack 删除 ⇒ await_readback：待回查显示 cid-1，提示含「核对之前不会再删任何素材」，清单清空',
    awaitRb === true &&
      pendingText.includes('cid-1') &&
      awaitNote.includes('核对之前不会再删任何素材') &&
      previewItems === 0,
    `pending=${pendingText.slice(0, 40)} items=${previewItems}`
  )
  // await_readback 期间再删被拒（按钮已不渲染，直调 API 验证）
  const secondDelete = await evaluate(
    `window.ecclaw.ecommerce.searchpushPruneDelete({ ackIrreversible: true }).then((o) => (o && o.code) || '')`
  )
  check('await_readback 期间再次删除被拒 SP_PRUNE_AWAIT_READBACK（直调 API 验证）', secondDelete === 'SP_PRUNE_AWAIT_READBACK', `code=${secondDelete}`)
  // 回查「还在」⇒ still-present / retain ⇒ cleared
  await clickT('ecsp-prune-readback-still')
  const rbStill = await waitAttr('ecsp-prune-readback-result', 'data-state', 'still-present', 12000)
  const rbStillAction = await attrOf('ecsp-prune-readback-result', 'data-action')
  const cleared1 = await waitAttr('ecsp-prune-status', 'data-status', 'cleared', 12000)
  const pendingGone1 = await waitGone(sel('ecsp-prune-pending'), 12000)
  check(
    '回查「还在」⇒ data-state=still-present / data-action=retain，状态回 cleared，待回查清空',
    rbStill === true && rbStillAction === 'retain' && cleared1 === true && pendingGone1 === true,
    `state=${rbStill} action=${rbStillAction} cleared=${cleared1}`
  )

  // Cycle B：回查「不在」⇒ gone / removed
  await clickT('ecsp-prune-scan')
  await waitAttr('ecsp-prune-status', 'data-status', 'scanned', 12000)
  await setField('ecsp-prune-confirm-count', '2')
  await clickT('ecsp-prune-confirm')
  await waitAttr('ecsp-prune-status', 'data-status', 'confirmed', 12000)
  await setCheckbox('ecsp-prune-delete-ack', true)
  await clickT('ecsp-prune-delete')
  await waitAttr('ecsp-prune-status', 'data-status', 'await_readback', 12000)
  await clickT('ecsp-prune-readback-gone')
  const rbGone = await waitAttr('ecsp-prune-readback-result', 'data-state', 'gone', 12000)
  const rbGoneAction = await attrOf('ecsp-prune-readback-result', 'data-action')
  const cleared2 = await waitAttr('ecsp-prune-status', 'data-status', 'cleared', 12000)
  check(
    '回查「不在」⇒ data-state=gone / data-action=removed，状态回 cleared',
    rbGone === true && rbGoneAction === 'removed' && cleared2 === true,
    `state=${rbGone} action=${rbGoneAction} cleared=${cleared2}`
  )

  // Cycle C：留一条待回查（供持久化 / 店铺隔离 / 清除历史 保留断言）
  await clickT('ecsp-prune-scan')
  await waitAttr('ecsp-prune-status', 'data-status', 'scanned', 12000)
  await setField('ecsp-prune-confirm-count', '2')
  await clickT('ecsp-prune-confirm')
  await waitAttr('ecsp-prune-status', 'data-status', 'confirmed', 12000)
  await setCheckbox('ecsp-prune-delete-ack', true)
  await clickT('ecsp-prune-delete')
  const pendingC = await waitAttr('ecsp-prune-status', 'data-status', 'await_readback', 12000)
  const pendingCAttr = await countOf('ecsp-prune-pending')
  check('Cycle C：登记删除后进入 await_readback（留待回查一条）', pendingC === true && pendingCAttr === 1)
  const historyDisk = diskState()
  const histLen =
    historyDisk && historyDisk.shops && historyDisk.shops['shop-default'] && historyDisk.shops['shop-default'].prune
      ? historyDisk.shops['shop-default'].prune.history.length
      : 0
  check('prune.history 落盘 2 条回查记录', histLen === 2, `history=${histLen}`)

  /* ---------- 8. 支持诊断（脱敏简报 + 截图说明 + 导出日志） ---------- */
  await setField('ecsp-diag-task', 'task-12345')
  await setField('ecsp-diag-code', 'SP_ERROR')
  await setField('ecsp-diag-controls', '7')
  await setField('ecsp-diag-readback', '素材已不在')
  await setChoice('ecsp-diag-browser', ['edge'])
  await sleep(150)
  await clickT('ecsp-diag-run')
  const briefOk = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecsp-diag-brief-text"]'); return !!(e && String(e.textContent || '').includes('taskId: task-12345')) })()`,
    12000
  )
  const briefText = await textOf('ecsp-diag-brief-text')
  const briefKeys = ['taskId: task-12345', 'errorCode: SP_ERROR', 'version: 1.9.80', 'system: ', 'browser: edge', 'controls: 7', 'readback: 素材已不在']
  const briefMissing = briefKeys.filter((k) => !briefText.includes(k))
  check('脱敏简报含 7 个白名单键与对应值', briefOk === true && briefMissing.length === 0, briefMissing.length ? `缺=${briefMissing.join(',')}` : briefText.replace(/\n/g, ' | ').slice(0, 120))
  const shotNote = await textOf('ecsp-diag-screenshot-note')
  check('脱敏截图说明常驻含「脱敏截图」与「E7」', shotNote.includes('脱敏截图') && shotNote.includes('E7'), shotNote.slice(0, 50))

  await setField('ecsp-diag-task', `token=${SECRET_SENTINEL}`)
  await setField('ecsp-diag-code', `token=${SECRET_SENTINEL}`)
  await setField('ecsp-diag-readback', `x token=${SECRET_SENTINEL}`)
  await sleep(150)
  await clickT('ecsp-diag-run')
  const brief2Ok = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecsp-diag-brief-text"]'); return !!(e && String(e.textContent || '').includes('errorCode: UNRECOGNIZED')) })()`,
    12000
  )
  const brief2 = await textOf('ecsp-diag-brief-text')
  check(
    '脱敏：喂入 token=SECRET-TOKEN-123 后简报不出现原文（taskId 清空 / errorCode UNRECOGNIZED / readback [已脱敏]）',
    brief2Ok === true &&
      !brief2.includes(SECRET_SENTINEL) &&
      /(^|\n)taskId:\s*(\n|$)/.test(brief2) &&
      brief2.includes('readback: [已脱敏]'),
    brief2.replace(/\n/g, ' | ').slice(0, 130)
  )

  // 导出日志
  const logCountBefore = await textOf('ecsp-diag-log-count')
  const mCount = /流程记录 (\d+) 条/.exec(logCountBefore)
  const shownCount = mCount ? Number(mCount[1]) : -1
  await clickT('ecsp-diag-export-logs')
  const exportOk = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecsp-diag-export-result"]'); return !!(e && String(e.textContent || '').includes('logs-') && String(e.textContent || '').includes('.json')) })()`,
    12000
  )
  const exportText = await textOf('ecsp-diag-export-result')
  const mExp = /已导出 (\d+) 条：(.+)$/.exec(exportText.trim())
  const expCount = mExp ? Number(mExp[1]) : -1
  const expFile = mExp ? mExp[2].trim() : ''
  let expPayload = null
  try {
    expPayload = JSON.parse(fs.readFileSync(expFile, 'utf8'))
  } catch {
    expPayload = null
  }
  const inExportDir = expFile && path.resolve(expFile).startsWith(path.resolve(EXPORT_DIR))
  check(
    '导出流程日志落盘 exports/logs-<ts>.json：count 与界面 logCount 一致、内容条数一致',
    exportOk === true &&
      shownCount > 0 &&
      expCount === shownCount &&
      Boolean(expPayload) &&
      expPayload.count === expCount &&
      Array.isArray(expPayload.logs) &&
      expPayload.logs.length === expCount &&
      inExportDir === true,
    `shown=${shownCount} exported=${expCount} file=${expFile}`
  )

  /* ---------- 9. 持久化：reload 按钮 ---------- */
  await clickT('ecsp-reload')
  const reloaded = await waitText('ecsp-notice', '已重新读取当前店铺状态', 12000)
  const afterReloadBatch = await countSel(batchRow(batchId1))
  const afterReloadReviews = await countOf('ecsp-review-row')
  const afterReloadPending = await countOf('ecsp-prune-pending')
  check(
    'reload 按钮后：批次 / 待核对（2 行）/ 待回查仍在',
    reloaded === true && afterReloadBatch === 1 && afterReloadReviews === 2 && afterReloadPending === 1,
    `batch=${afterReloadBatch} reviews=${afterReloadReviews} pending=${afterReloadPending}`
  )

  /* ---------- 10. 持久化：整页 reload 重进页签 ---------- */
  try {
    await evaluate(`location.reload()`)
  } catch {
    /* reload 会中断当次求值 */
  }
  await sleep(2500)
  const reAct = await clickT('act-ecommerce')
  const reEnter = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 20000)
  let rePanel = false
  if (reEnter) {
    await clickT('ec-tab-searchpush')
    rePanel = await waitDom(`!!document.querySelector('[data-testid="ecsp-panel"]')`, 20000)
  }
  const reBatch = await waitDom(`!!document.querySelector(${JSON.stringify(batchRow(batchId1))})`, 12000)
  const rePending = await waitDom(`!!document.querySelector('[data-testid="ecsp-prune-pending"]')`, 12000)
  const reReviews = await countOf('ecsp-review-row')
  check(
    '整页 reload 重进「搜推」页签：批次 / 待回查 / 待核对仍在',
    reAct === true && reEnter === true && rePanel === true && reBatch === true && rePending === true && reReviews === 2,
    `act=${reAct} panel=${rePanel} batch=${reBatch} pending=${rePending} reviews=${reReviews}`
  )

  /* ---------- 11. 店铺隔离 ---------- */
  await setField('ecsp-shop-input', 'bad shop!')
  await clickT('ecsp-shop-switch')
  const badShop = await waitCode('ecsp-notice', 'SP_SHOP_INVALID', 12000)
  check('店铺标识非法 ⇒ SP_SHOP_INVALID', badShop === true)

  await setField('ecsp-shop-input', 'shop-b')
  await clickT('ecsp-shop-switch')
  const shopBChecked = await waitText('ecsp-shop-ref', 'shop-b', 12000)
  const bBatches = await countOf('ecsp-batch-row')
  const bReviews = await countOf('ecsp-review-row')
  const bEmpty = (await countOf('ecsp-review-empty')) === 1 && (await countOf('ecsp-oldgroup-empty')) === 1
  const bStatus = await attrOf('ecsp-prune-status', 'data-status')
  check(
    '切到 shop-b：列表清空（无批次 / 无待核对 / 空态出现 / 清理 idle）',
    shopBChecked === true && bBatches === 0 && bReviews === 0 && bEmpty === true && bStatus === 'idle',
    `batches=${bBatches} reviews=${bReviews} empty=${bEmpty} prune=${bStatus}`
  )
  await setField('ecsp-shop-input', 'shop-default')
  await clickT('ecsp-shop-switch')
  const backChecked = await waitText('ecsp-shop-ref', 'shop-default', 12000)
  const backBatch = await countOf('ecsp-batch-row')
  const backReviews = await countOf('ecsp-review-row')
  const backPending = await countOf('ecsp-prune-pending')
  check(
    '切回 shop-default：批次 / 待核对 / 待回查数据仍在',
    backChecked === true && backBatch >= 2 && backReviews === 2 && backPending === 1,
    `batches=${backBatch} reviews=${backReviews} pending=${backPending}`
  )

  /* ---------- 12. 清除本店历史 ---------- */
  const clearNote = await textOf('ecsp-clear-history-note')
  check(
    '清除历史说明常驻（仅清除历史任务记录，保留待核对发布与待回查条目）',
    clearNote.includes('仅清除历史任务记录') && clearNote.includes('保留待核对发布与待回查条目'),
    clearNote
  )
  await clickSel(`${batchRow(batchId1)} [data-testid="ecsp-batch-archive-btn"]`)
  const archived2 = await waitAttrSel(batchRow(batchId1), 'data-status', 'archived', 12000)
  check('清除前把主批次归档（archived）', archived2 === true)
  await clickT('ecsp-clear-history')
  const clearedBatches = await waitCount(sel('ecsp-batch-row'), 0, 12000)
  const logTextAfter = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecsp-diag-log-count"]'); return e && String(e.textContent || '').includes('流程记录 0 条') ? '0' : '' })()`,
    12000
  )
  const diskCleared = await waitFileJson(
    STATE_FILE,
    (s) =>
      s &&
      s.shops &&
      s.shops['shop-default'] &&
      s.shops['shop-default'].batches.length === 0 &&
      s.shops['shop-default'].logs.length === 0,
    12000
  )
  const keptReviews = await countOf('ecsp-review-row')
  const keptPending = await countOf('ecsp-prune-pending')
  check(
    '清除本店历史：归档批次与 logs 消失（界面 0 条 / 磁盘 batches=0 logs=0）',
    clearedBatches === true &&
      logTextAfter === '0' &&
      Boolean(diskCleared) &&
      diskCleared.shops['shop-default'].batches.length === 0 &&
      diskCleared.shops['shop-default'].logs.length === 0,
    `batches=${clearedBatches} logs=${logTextAfter}`
  )
  check(
    '清除本店历史：待核对发布（2 行）与待回查条目（1 条）保留',
    keptReviews === 2 && keptPending === 1,
    `reviews=${keptReviews} pending=${keptPending}`
  )

  /* ---------- 13. 零外呼 / 不加载 runtime.cjs ---------- */
  const perfBad = await evaluate(
    `performance.getEntriesByType('resource').map((e) => String(e.name || '')).filter((u) => /taobao\\.com|alicdn\\.com/i.test(u))`
  )
  const netBad = netUrls.filter((u) => /taobao\.com|alicdn\.com/i.test(u))
  check(
    '零外呼：CDP Network 捕获的 taobao/alicdn 请求 0 条，页面资源条目 0 条',
    Array.isArray(perfBad) && perfBad.length === 0 && netBad.length === 0,
    `net=${netUrls.length} bad=${netBad.length} perf=${Array.isArray(perfBad) ? perfBad.length : '?'}`
  )
  const runtimeFile = path.join(REPO_ROOT, 'resources', 'platform-packages', 'searchpush', 'runtime.cjs')
  const panelFile = path.join(REPO_ROOT, 'electron', 'main', 'ecommerce', 'searchpush-panel.ts')
  let panelSrc = ''
  try {
    panelSrc = fs.readFileSync(panelFile, 'utf8')
  } catch {
    panelSrc = ''
  }
  // E7 起平台包 `resources/platform-packages/searchpush/runtime.cjs` 已存在（由 platform-actions 加载），
  // 本断言只管 E6e 面板自身不加载它：面板源码不得以 require/import 指向 runtime.cjs，只引用 contracts / core/*。
  const staticOk =
    panelSrc.length > 0 &&
    !/require\([^)]*runtime\.cjs/.test(panelSrc) &&
    !/^\s*import\s[^\n]*runtime\.cjs/m.test(panelSrc) &&
    panelSrc.includes("core', 'prune.cjs'") &&
    panelSrc.includes("core', 'review.cjs'") &&
    panelSrc.includes("core', 'support-feedback.cjs'") &&
    !/https?:\/\//.test(panelSrc) &&
    !/\bfetch\s*\(/.test(panelSrc)
  check(
    '面板不加载 runtime.cjs：面板源码不引用 runtime.cjs，只引用 contracts / core/prune / core/review / core/support-feedback，无 http/fetch',
    staticOk,
    `runtimeExists=${fs.existsSync(runtimeFile)} src=${panelSrc.length}`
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

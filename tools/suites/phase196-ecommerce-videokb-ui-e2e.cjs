// 第一百九十六阶段 · E6d：电商工具箱视频工坊 + 知识库面板 GUI e2e（video-studio + knowledge-base + IPC + 原生视图闭环）
//
// 口径（与 docs/ecommerce-integration/ec-6d-design.md §5.3 / §6 验收表逐条对应）：
//   ① 入口：活动栏「电商」→ ecom-view → 第四页签「视频/知识库」→ ecvk-panel + ecvk-video-panel / ecvk-kb-panel 可见；
//   ② meta：模式 3（direct/assist/remix）/ 音频三态 3 / 创意路线 6（remix 模式含仅 remix 可用的参考重构）
//      / 风格档案 8 / 模型 2 + 参数上下限提示随模式刷新；
//   ③ 参数校验透出 core 错误码：assist 未勾两个确认 ⇒ ANALYSIS_REQUIRED；remix 视频数 1 ⇒ REMIX_VIDEO_FORBIDDEN；
//      direct 参考帧 1 ⇒ REFERENCE_FRAMES_NOT_ALLOWED；
//   ④ 建任务 v1 ⇒ 台账项 data-task-id=v1 / data-state=draft；磁盘 jobs/video-v1.json；
//   ⑤ 状态机：draft→analyzing→needs_confirmation；ecvk-task-state 显示当前态；非法迁移 ⇒ INVALID_TRANSITION；
//   ⑥ 分镜：生成草稿（selling_points + segments）→ 校验 ok → 编辑注入违规（卖点含「限时抢购」+ 段内「模特」而 person=false）
//      ⇒ URGE_ORDER + PERSON_IN_SCENE_WITHOUT_FLAG → 保存后磁盘 video-v1.json 含 storyboard；
//   ⑦ 素材库：路径不存在 ⇒ ASSET_FILE_NOT_FOUND；登记真实文件 ⇒ ecvk-asset-item[data-asset-id]；删除 ⇒ 该条消失；
//   ⑧ 合规扫描：命中违规词 ⇒ ecvk-compliance-result[data-hits≥1] 且列出命中标签；
//   ⑨ 服务配置状态：只报「已配置 / 未配置」，**界面绝不出现 Key 内容**（用哨兵环境变量实测）；
//   ⑩ 知识库：11 字段底稿（未填 =「待补证据」）→ 导入 1 份 ok → 9 份整批拒收（KNOWLEDGE_TOO_MANY_FILES）
//      → .exe 单份报错（UNSUPPORTED_FORMAT）→ 保存后 reload 仍能加载且名称保持；
//   ⑪ 三作用域开关 + 注入预览（连接数量 / 命中数量两个数 + 「连接数量 ≠ 命中数量」）；
//   ⑫ Obsidian：空地址 disabled / 回环地址 enabled / 非回环 ⇒ OBSIDIAN_ENDPOINT_NOT_LOCAL；
//   ⑬ reload 后视频任务台账仍在册。
//
// 铁律：
//   - 不自 spawn electron.exe，一律走 tools/lib/launch-sandbox-instance.cjs（沙箱虚拟桌面 + show:false，不抢前台）；
//   - 独立端口（CDP 9270，可被 ECCLAW_CDP_PORT 覆盖）与隔离 user-data（TMP/phase196-userdata）；
//   - 路径只走 tools/lib/suite-paths.cjs 的 TMP / FIXTURES 两个根，不写死用户目录与临时目录字面量；
//   - 收尾在 finally 里 stopSandboxInstance(inst.pid)，实例变量在模块作用域（崩溃路径也回收）。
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
const { TMP, FIXTURES } = require('../lib/suite-paths.cjs')

const CDP_PORT = Number(process.env.ECCLAW_CDP_PORT || 9270)
const USER_DATA = path.join(TMP, 'phase196-userdata')
const STATE_DIR = path.join(USER_DATA, 'openclaw', '.openclaw')
const JOBS_DIR = path.join(STATE_DIR, 'ecommerce', 'jobs')
const KNOWLEDGE_DIR = path.join(STATE_DIR, 'ecommerce', 'knowledge')
const SUITE_NAME = 'phase196-ecommerce-videokb-ui'
const ECOM_FIXTURES = path.join(FIXTURES, 'ecommerce')
const OCR_FIXTURE = path.join(ECOM_FIXTURES, 'e5-ocr-fixture.png')
const ALT_FIXTURE = path.join(ECOM_FIXTURES, 'taobao-sales-top.json')
const MISSING_FIXTURE = path.join(TMP, 'phase196-not-exist-asset.png')
/** 哨兵 Key：注入实例环境变量，只用来证明「界面不渲染 Key 内容」 */
const PROVIDER_KEY_SENTINEL = 'ecvk-sentinel-key-9f3a2b7c'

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

/* ---------------- 领域常量（与 ec-6d-design.md §四 逐字一致） ---------------- */

const MODES = [
  { id: 'direct', label: '脚本直出' },
  { id: 'assist', label: '脚本帮写' },
  { id: 'remix', label: '爆款复刻' }
]
const AUDIO_MODES = [
  { id: 'silent', label: '无声音' },
  { id: 'sound_only', label: '生成声音 · 无口播' },
  { id: 'narration', label: '生成声音 · 有口播' }
]
const CREATIVE_ROUTES = [
  { id: 'free_direct', label: '自由直出' },
  { id: 'hero_product', label: '商品主角' },
  { id: 'elements_compose', label: '多元素编排' },
  { id: 'storyboard_direct', label: '分镜叙事' },
  { id: 'reference_rebuild', label: '参考重构' },
  { id: 'audio_visual', label: '音画共创' }
]
const STYLE_PROFILES = [
  { id: 'commerce_studio', label: '商业棚拍' },
  { id: 'lifestyle_social', label: '生活方式' },
  { id: 'ugc_mobile', label: 'UGC' },
  { id: 'cinematic_brand', label: '电影品牌片' },
  { id: 'viral_fastcut', label: '爆款快切' },
  { id: 'animation_ip', label: '动画' },
  { id: 'mixed_motion', label: '实拍动效融合' },
  { id: 'surreal_vfx', label: '超现实特效' }
]
const PROVIDER_MODELS = [{ id: 'seedance-2.0', label: '2.0' }, { id: 'seedance-2.5', label: '2.5' }]
const RESOLUTIONS = ['480p', '720p', '1080p', '4k']
const KB_FIELDS = [
  'knowledgeBaseName',
  'productIdentity',
  'brandIdentity',
  'categoryBoundary',
  'coreAudience',
  'usageScenarios',
  'coreSellingPoints',
  'differentiation',
  'copyTone',
  'visualDesignLogic',
  'complianceElements'
]
const KB_SCOPES = ['link-positioning', 'main-image-prompt', 'detail-page-prompt']
const PENDING_TEXT = '待补证据'
const DISTINCTION_TEXT = '连接数量 ≠ 命中数量'
/** 任务状态 → 界面可能显示的文案别名（state code 或中文文案都算命中） */
const STATE_ALIASES = {
  draft: ['draft', '草稿'],
  analyzing: ['analyzing', '分析中', '分析'],
  needs_confirmation: ['needs_confirmation', '待用户确认', '待确认', '需确认'],
  queued: ['queued', '排队', '队列'],
  submitting: ['submitting', '提交中', '提交'],
  processing: ['processing', '处理中', '生成中', '处理'],
  succeeded: ['succeeded', '已完成', '成功'],
  failed: ['failed', '失败'],
  cancelled: ['cancelled', '已取消', '取消']
}

const videoFile = (id) => path.join(JOBS_DIR, `video-${id}.json`)
const kbFile = () => path.join(KNOWLEDGE_DIR, 'knowledge-base.json')

/* ---------------- 候选值归一（option value 或 option 文案都能命中） ---------------- */

function canonicalOf(options, table) {
  const out = []
  for (const opt of options || []) {
    const v = String(opt.value || '')
    const l = String(opt.label || '')
    const hit = table.find((t) => v === t.id || l.includes(t.label) || l.includes(t.id) || v.includes(t.id))
    out.push(hit ? hit.id : v)
  }
  return out
}
function sameSet(a, b) {
  const x = Array.from(new Set(a)).sort()
  const y = Array.from(new Set(b)).sort()
  return x.length === y.length && x.every((v, i) => v === y[i])
}
function stateMatches(text, state) {
  const s = String(text || '').toLowerCase()
  return (STATE_ALIASES[state] || [state]).some((a) => s.includes(String(a).toLowerCase()))
}

;(async () => {
  resetTempDir(USER_DATA)

  /* ---------- 1. 起沙箱实例（不抢前台 + 隔离 profile + 哨兵 Key 环境变量） ---------- */
  inst = launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: '',
    userDataDir: USER_DATA,
    env: { ECCLAW_VIDEO_PROVIDER_KEY: PROVIDER_KEY_SENTINEL }
  })
  check('沙箱实例已启动（独立端口 + 隔离 profile）', Boolean(inst && inst.pid), `pid=${inst && inst.pid} port=${CDP_PORT}`)

  const target = await waitForCdpTarget(CDP_PORT, (x) => x.url.includes('out/renderer/index.html'), {
    timeoutMs: 90000
  })
  ws = await connect(target.webSocketDebuggerUrl)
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
      setter.set.call(el, ${JSON.stringify(String(value))});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, value: String(el.value || '') };
    })()`)

  /** select / radio 通用赋值：候选值同时匹配 option value 与 option 文案 */
  const setChoice = (testid, candidates) => {
    const cands = (Array.isArray(candidates) ? candidates : [candidates]).map((c) => String(c))
    const js = JSON.stringify(cands)
    return evaluate(`(() => {
      const cands = ${js};
      const el = document.querySelector('[data-testid="${testid}"]');
      if (!el) return { ok: false, reason: 'not-found' };
      const match = (t) => { const s = String(t == null ? '' : t).trim(); return cands.some((c) => s === c); };
      if (el.tagName === 'SELECT') {
        const opts = Array.from(el.options);
        const hit = opts.find((o) => match(o.value) || match(o.textContent));
        if (!hit) return { ok: false, reason: 'no-option', options: opts.map((o) => String(o.value)) };
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
        setter.call(el, hit.value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return { ok: true, value: String(el.value), label: String(hit.textContent || '').trim() };
      }
      let group = [];
      if (el.type === 'radio' && el.name) {
        group = Array.from(document.querySelectorAll('input[type=radio][name="' + CSS.escape(el.name) + '"]'));
      } else {
        const radios = Array.from(el.querySelectorAll('input[type=radio]'));
        if (radios.length) {
          const name = radios[0].name;
          group = name ? Array.from(document.querySelectorAll('input[type=radio][name="' + CSS.escape(name) + '"]')) : radios;
        }
      }
      const hit = group.find((r) => match(r.value) || match((r.closest('label') || r.parentElement || {}).textContent));
      if (!hit) return { ok: false, reason: 'no-radio', options: group.map((r) => String(r.value)) };
      hit.click();
      return { ok: true, value: String(hit.value) };
    })()`)
  }

  /** 取 select / radio 的候选项（value + 文案），供「提供 N 项」类断言 */
  const choiceOptions = (testid) =>
    evaluate(`(() => {
      const el = document.querySelector('[data-testid="${testid}"]');
      if (!el) return [];
      const label = (n) => String((n && n.textContent) || '').trim();
      if (el.tagName === 'SELECT') {
        return Array.from(el.options).map((o) => ({ value: String(o.value || ''), label: label(o) }));
      }
      let group = [];
      if (el.type === 'radio' && el.name) {
        group = Array.from(document.querySelectorAll('input[type=radio][name="' + CSS.escape(el.name) + '"]'));
      } else {
        const radios = Array.from(el.querySelectorAll('input[type=radio]'));
        if (radios.length) {
          const name = radios[0].name;
          group = name ? Array.from(document.querySelectorAll('input[type=radio][name="' + CSS.escape(name) + '"]')) : radios;
        }
      }
      return group.map((r) => ({ value: String(r.value || ''), label: label(r.closest('label') || r.parentElement) }));
    })()`)

  const setCheckbox = (testid, want) =>
    evaluate(`(() => {
      const el = document.querySelector('[data-testid="${testid}"]');
      if (!el) return { ok: false, reason: 'not-found' };
      if (el.checked !== ${want}) el.click();
      return { ok: true, checked: el.checked };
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

  const valueOf = (testid) =>
    evaluate(`(() => { const e = document.querySelector('[data-testid="${testid}"]'); return e && e.value != null ? String(e.value) : '' })()`)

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

  const waitValue = (testid, expected, timeoutMs = 15000) =>
    waitDom(
      `(() => { const e = document.querySelector('[data-testid="${testid}"]'); return !!(e && e.value != null && String(e.value) === ${JSON.stringify(expected)}) })()`,
      timeoutMs,
      200
    )

  const waitTaskState = (taskId, state, timeoutMs = 15000) =>
    waitDom(
      `(() => { const e = document.querySelector('[data-testid="ecvk-task-item"][data-task-id="${taskId}"]'); return !!(e && String(e.getAttribute('data-state') || '') === ${JSON.stringify(state)}) })()`,
      timeoutMs,
      250
    )

  const taskStateAttr = (taskId) =>
    evaluate(`(() => { const e = document.querySelector('[data-testid="ecvk-task-item"][data-task-id="${taskId}"]'); return e ? String(e.getAttribute('data-state') || '') : '' })()`)

  const assetIds = () =>
    evaluate(`Array.from(document.querySelectorAll('[data-testid="ecvk-asset-item"]')).map((e) => String(e.getAttribute('data-asset-id') || ''))`)

  /** 错误码落地位置：先看 data-code 属性，再看可见文案（两处都算命中） */
  const findCode = async (testids, code) => {
    for (const t of testids) {
      const c = await attrOf(t, 'data-code')
      if (c && c === code) return true
      const txt = await textOf(t)
      if (txt && txt.includes(code)) return true
    }
    return false
  }

  async function fillField(testid, value) {
    const r = await setField(testid, value)
    await sleep(120)
    return r
  }

  /** 进入电商视图 → 切「视频/知识库」页签 */
  async function openVideokb() {
    const act = await clickTestId('act-ecommerce')
    const view = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 15000, 250)
    const tab = view ? await clickTestId('ec-tab-videokb') : false
    const panel = tab ? await waitDom(`!!document.querySelector('[data-testid="ecvk-panel"]')`, 20000, 250) : false
    return { act, view, tab, panel }
  }

  /* ---------- 2. 活动栏入口 → 电商视图 → 切到「视频/知识库」页签 ---------- */
  const entered = await clickTestId('act-ecommerce')
  check('活动栏有「电商」入口（act-ecommerce）', entered === true, `click=${entered}`)
  const viewShown = await waitDom(`!!document.querySelector('[data-testid="ecom-view"]')`, 15000, 250)
  check('进入电商工具箱视图（ecom-view 出现）', viewShown === true, `ecom-view=${viewShown}`)
  if (!viewShown) {
    skip('视频工坊 + 知识库其余断言', '电商视图不可达（ecom-view 未出现）')
    throw new Error('电商视图未出现 ⇒ 无法继续（可能 out/ 是旧构建）')
  }
  const tabClicked = await clickTestId('ec-tab-videokb')
  const panelShown = await waitDom(`!!document.querySelector('[data-testid="ecvk-panel"]')`, 20000, 250)
  check('切到「视频/知识库」页签（ecvk-panel 出现）', tabClicked === true && panelShown === true, `tab=${tabClicked} panel=${panelShown}`)

  const videoPanelShown = await waitDom(`!!document.querySelector('[data-testid="ecvk-video-panel"]')`, 10000, 250)
  const kbPanelShown = await waitDom(`!!document.querySelector('[data-testid="ecvk-kb-panel"]')`, 10000, 250)
  check('视频工坊与知识库两个分区同时可见（ecvk-video-panel / ecvk-kb-panel）', videoPanelShown === true && kbPanelShown === true)

  /* ---------- 3. meta：模式 / 音频三态 / 路线 / 风格 / 模型 + 参数上下限提示 ---------- */
  const modeOptions = await choiceOptions('ecvk-mode')
  const modeIds = canonicalOf(modeOptions, MODES)
  check(
    '模式选择提供 3 种模式（direct/assist/remix）',
    modeOptions.length === 3 && sameSet(modeIds, ['direct', 'assist', 'remix']),
    `options=${modeIds.join(',')}`
  )

  const audioOptions = await choiceOptions('ecvk-audio-mode')
  const audioIds = canonicalOf(audioOptions, AUDIO_MODES)
  check(
    '音频三态提供 3 项（silent/sound_only/narration）',
    audioOptions.length === 3 && sameSet(audioIds, ['silent', 'sound_only', 'narration']),
    `options=${audioIds.join(',')}`
  )

  // 创意路线按 supportedModes 过滤（设计 §5.2-2）⇒ 取两个模式下的并集核验 6 条路线齐备
  await setChoice('ecvk-mode', ['direct', '脚本直出'])
  await sleep(400)
  const routesDirect = canonicalOf(await choiceOptions('ecvk-route'), CREATIVE_ROUTES)
  const directHint = await textOf('ecvk-params-hint')
  await setChoice('ecvk-mode', ['remix', '爆款复刻'])
  await sleep(400)
  const routesRemix = canonicalOf(await choiceOptions('ecvk-route'), CREATIVE_ROUTES)
  const remixHint = await textOf('ecvk-params-hint')
  const routeUnion = Array.from(new Set([...routesDirect, ...routesRemix]))
  check(
    '创意路线 6 条齐备（direct 与 remix 两个模式下的路线并集覆盖 6 条）',
    routeUnion.length === 6 && CREATIVE_ROUTES.every((r) => routeUnion.includes(r.id)),
    `direct=${routesDirect.join(',')} remix=${routesRemix.join(',')}`
  )

  const styleOptions = await choiceOptions('ecvk-style')
  const styleIds = canonicalOf(styleOptions, STYLE_PROFILES)
  check(
    '风格档案提供 8 项',
    styleOptions.length === 8 && STYLE_PROFILES.every((s) => styleIds.includes(s.id)),
    `options=${styleIds.join(',')}`
  )

  const modelOptions = await choiceOptions('ecvk-model')
  const modelIds = canonicalOf(modelOptions, PROVIDER_MODELS)
  check(
    '模型提供 2 项（seedance-2.0 / seedance-2.5）',
    modelOptions.length === 2 && PROVIDER_MODELS.every((m) => modelIds.includes(m.id)),
    `options=${modelIds.join(',')}`
  )

  const resolutionOptions = await choiceOptions('ecvk-resolution')
  const resolutionIds = resolutionOptions.map((o) => String(o.value || ''))
  check(
    '分辨率提供 4 项（480p/720p/1080p/4k）',
    resolutionOptions.length === 4 && RESOLUTIONS.every((r) => resolutionIds.includes(r)),
    `options=${resolutionIds.join(',')}`
  )

  check(
    '参数上下限提示随模式刷新（remix 额外显示参考帧 1-6，且与 direct 不同）',
    remixHint.includes('参考帧') && remixHint.includes('1-6') && remixHint !== directHint,
    `remix=${remixHint.slice(0, 70)}`
  )

  check(
    '参数上下限提示（direct：图片 0-30 · 视频 0-10 · 音频 0-10）',
    directHint.includes('0-30') && directHint.includes('0-10'),
    directHint.slice(0, 90)
  )

  /* ---------- 4. 参数校验：core 错误码原样透出 ---------- */
  await setChoice('ecvk-mode', ['assist', '脚本帮写'])
  await fillField('ecvk-images', '0')
  await fillField('ecvk-videos', '0')
  await fillField('ecvk-audios', '0')
  await fillField('ecvk-refs', '0')
  await sleep(200)
  await clickTestId('ecvk-validate-params')
  const analysisErr = await waitAttr('ecvk-params-result', 'data-ok', 'false', 15000)
  const analysisCode = await attrOf('ecvk-params-result', 'data-code')
  check(
    'assist 模式未勾两个确认 ⇒ 透出 ANALYSIS_REQUIRED',
    analysisErr === true && analysisCode === 'ANALYSIS_REQUIRED',
    `data-ok=false 实际 code=${analysisCode}`
  )

  await setChoice('ecvk-mode', ['remix', '爆款复刻'])
  await sleep(300)
  await fillField('ecvk-images', '1')
  await fillField('ecvk-videos', '1')
  await fillField('ecvk-audios', '0')
  await fillField('ecvk-refs', '1')
  await sleep(200)
  await clickTestId('ecvk-validate-params')
  const remixErr = await waitAttr('ecvk-params-result', 'data-ok', 'false', 15000)
  const remixCode = await attrOf('ecvk-params-result', 'data-code')
  check(
    'remix 模式视频数 1 ⇒ 透出 REMIX_VIDEO_FORBIDDEN',
    remixErr === true && remixCode === 'REMIX_VIDEO_FORBIDDEN',
    `data-ok=false 实际 code=${remixCode}`
  )

  await setChoice('ecvk-mode', ['direct', '脚本直出'])
  await sleep(300)
  await fillField('ecvk-images', '0')
  await fillField('ecvk-videos', '0')
  await fillField('ecvk-audios', '0')
  await fillField('ecvk-refs', '1')
  await sleep(200)
  await clickTestId('ecvk-validate-params')
  const refErr = await waitAttr('ecvk-params-result', 'data-ok', 'false', 15000)
  const refCode = await attrOf('ecvk-params-result', 'data-code')
  check(
    'direct 模式参考帧 1 ⇒ 透出 REFERENCE_FRAMES_NOT_ALLOWED',
    refErr === true && refCode === 'REFERENCE_FRAMES_NOT_ALLOWED',
    `data-ok=false 实际 code=${refCode}`
  )

  /* ---------- 5. 素材库（先登记一条 product 素材，供任务主图引用） ---------- */
  const assetFileExists = fs.existsSync(OCR_FIXTURE) && fs.existsSync(ALT_FIXTURE)
  check('仓内夹具存在（e5-ocr-fixture.png / taobao-sales-top.json）', assetFileExists === true, `fixtures=${ECOM_FIXTURES}`)

  await setChoice('ecvk-asset-role', ['product', '商品'])
  await fillField('ecvk-asset-file', OCR_FIXTURE)
  await sleep(200)
  await clickTestId('ecvk-add-asset')
  const productAsset = await waitCount('ecvk-asset-item', 1, 15000)
  const productAssetId = await evaluate(
    `(() => { const e = document.querySelector('[data-testid="ecvk-asset-item"]'); return e ? String(e.getAttribute('data-asset-id') || '') : '' })()`
  )
  check(
    '登记 product 素材成功（列表出现 ecvk-asset-item 且带 data-asset-id）',
    productAsset === true && productAssetId.length > 0,
    `asset-id=${productAssetId}`
  )

  /* ---------- 6. 合法参数 ⇒ 建任务 v1 ---------- */
  await setChoice('ecvk-mode', ['direct', '脚本直出'])
  await sleep(300)
  await setChoice('ecvk-route', ['free_direct', '自由直出'])
  await fillField('ecvk-images', '1')
  await fillField('ecvk-videos', '0')
  await fillField('ecvk-audios', '0')
  await fillField('ecvk-refs', '0')
  await fillField('ecvk-duration', '8')
  await sleep(250)
  await clickTestId('ecvk-validate-params')
  const okAttr = await waitAttr('ecvk-params-result', 'data-ok', 'true', 15000)
  check('direct 模式合法参数 ⇒ 校验通过（ecvk-params-result data-ok=true）', okAttr === true, await textOf('ecvk-params-result'))

  await fillField('ecvk-task-id', 'v1')
  await sleep(150)
  await clickTestId('ecvk-create-task')
  const taskShown = await waitDom(
    `!!document.querySelector('[data-testid="ecvk-task-item"][data-task-id="v1"]')`,
    15000,
    250
  )
  const v1State = await taskStateAttr('v1')
  check(
    '创建任务 v1 ⇒ 台账出现 ecvk-task-item（data-task-id=v1 / data-state=draft）',
    taskShown === true && v1State === 'draft',
    `state=${v1State}`
  )

  const v1Disk = await waitFileJson(videoFile('v1'), (j) => j && j.taskId === 'v1' && j.state === 'draft', 10000)
  check('视频任务落盘（jobs/video-v1.json · state=draft）', Boolean(v1Disk), `file=${videoFile('v1')}`)

  /* ---------- 7. 状态机：draft → analyzing → needs_confirmation ---------- */
  await clickTestId('ecvk-transition')
  const analyzing = await waitTaskState('v1', 'analyzing', 15000)
  check('推进状态 draft→analyzing', analyzing === true, `state=${await taskStateAttr('v1')}`)

  await clickTestId('ecvk-transition')
  const confirmed = await waitTaskState('v1', 'needs_confirmation', 15000)
  check('推进状态 analyzing→needs_confirmation', confirmed === true, `state=${await taskStateAttr('v1')}`)

  const stateText = await textOf('ecvk-task-state')
  check('ecvk-task-state 显示当前状态（needs_confirmation）', stateMatches(stateText, 'needs_confirmation'), stateText.slice(0, 60))

  // 非法迁移：先把磁盘任务改成 queued（界面仍显示更早的状态）⇒ 推进必然非法
  let invalidCode = ''
  await clickTestId('ecvk-transition')
  await sleep(600)
  invalidCode = await attrOf('ecvk-notice', 'data-code')
  if (invalidCode !== 'INVALID_TRANSITION') {
    const file = videoFile('v1')
    let snapshot = ''
    try {
      snapshot = fs.readFileSync(file, 'utf8')
      const patched = JSON.parse(snapshot)
      patched.state = 'queued'
      fs.writeFileSync(file, JSON.stringify(patched, null, 2), 'utf8')
    } catch {
      snapshot = ''
    }
    if (snapshot) {
      await clickTestId('ecvk-transition')
      await sleep(800)
      invalidCode = await attrOf('ecvk-notice', 'data-code')
      try {
        fs.writeFileSync(file, snapshot, 'utf8')
      } catch {
        /* 还原失败不致命 */
      }
    }
  }
  check('非法迁移被拒（notice data-code=INVALID_TRANSITION）', invalidCode === 'INVALID_TRANSITION', `实际 code=${invalidCode}`)

  /* ---------- 8. 分镜：生成草稿 → 校验 → 编辑注入违规 → 复检 → 保存 ---------- */
  await clickTestId('ecvk-generate-storyboard')
  const storyboardText = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecvk-storyboard"]'); const v = e && e.value != null ? String(e.value) : ''; return v.length > 0 ? v : '' })()`,
    20000,
    250
  )
  check('生成草稿分镜 ⇒ 分镜文本框有内容', typeof storyboardText === 'string' && storyboardText.length > 0, `长度=${String(storyboardText || '').length}`)

  let storyboard = null
  try {
    storyboard = JSON.parse(String(storyboardText))
  } catch {
    storyboard = null
  }
  check(
    '草稿分镜是合法 JSON 且含 selling_points 与 segments',
    Boolean(storyboard) && Array.isArray(storyboard.selling_points) && storyboard.selling_points.length >= 1 && Array.isArray(storyboard.segments) && storyboard.segments.length >= 1,
    `segments=${storyboard && storyboard.segments ? storyboard.segments.length : '-'}`
  )

  await clickTestId('ecvk-validate-storyboard')
  const sbOk = await waitAttr('ecvk-violations', 'data-ok', 'true', 15000)
  check('草稿分镜合规校验通过（ecvk-violations data-ok=true）', sbOk === true, await textOf('ecvk-violations'))

  // 编辑分镜：卖点塞「限时抢购」，某段 scene 塞「模特」但 person 仍为 false
  let patchedSb = null
  try {
    const sb = JSON.parse(String(storyboardText))
    if (Array.isArray(sb.selling_points) && sb.selling_points[0]) sb.selling_points[0].point = '限时抢购'
    if (Array.isArray(sb.segments) && sb.segments[0]) {
      sb.segments[0].scene = '模特出镜展示台面'
      sb.segments[0].person = false
    }
    patchedSb = JSON.stringify(sb, null, 2)
  } catch {
    patchedSb = null
  }
  await fillField('ecvk-storyboard', patchedSb || '')
  const echoed = await valueOf('ecvk-storyboard')
  check(
    '分镜 JSON 已编辑回填（卖点「限时抢购」+ 段内「模特」而 person=false）',
    Boolean(patchedSb) && echoed.includes('限时抢购') && echoed.includes('模特'),
    `回填长度=${String(echoed || '').length}`
  )

  await clickTestId('ecvk-validate-storyboard')
  const sbBad = await waitAttr('ecvk-violations', 'data-ok', 'false', 15000)
  check('注入违规后分镜校验不通过（data-ok=false）', sbBad === true, await textOf('ecvk-violations'))

  const violationText = await textOf('ecvk-violations')
  check(
    '违规码可见（URGE_ORDER + PERSON_IN_SCENE_WITHOUT_FLAG）',
    violationText.includes('URGE_ORDER') && violationText.includes('PERSON_IN_SCENE_WITHOUT_FLAG'),
    violationText.slice(0, 110)
  )

  await clickTestId('ecvk-save-storyboard')
  const sbDisk = await waitFileJson(videoFile('v1'), (j) => j && JSON.stringify(j).includes('storyboard'), 12000)
  check('保存分镜 ⇒ 磁盘 video-v1.json 含 storyboard', Boolean(sbDisk), `file=${videoFile('v1')}`)

  /* ---------- 9. 素材库：不存在路径 ⇒ ASSET_FILE_NOT_FOUND；登记 ⇒ 删除 ---------- */
  await setChoice('ecvk-asset-role', ['scene', '场景'])
  await fillField('ecvk-asset-file', MISSING_FIXTURE)
  await sleep(200)
  await clickTestId('ecvk-add-asset')
  const missingCode = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecvk-notice"]'); const c = e ? String(e.getAttribute('data-code') || '') : ''; return c === 'ASSET_FILE_NOT_FOUND' ? c : '' })()`,
    12000,
    250
  )
  check('素材文件不存在 ⇒ 提示 ASSET_FILE_NOT_FOUND', missingCode === 'ASSET_FILE_NOT_FOUND', `实际 code=${missingCode}`)

  const idsBefore = await assetIds()
  await fillField('ecvk-asset-file', ALT_FIXTURE)
  await sleep(200)
  await clickTestId('ecvk-add-asset')
  const grew = await waitDom(
    `document.querySelectorAll('[data-testid="ecvk-asset-item"]').length >= ${idsBefore.length + 1}`,
    12000,
    250
  )
  const idsAfter = await assetIds()
  const newAssetId = idsAfter.find((id) => id && !idsBefore.includes(id)) || ''
  check(
    '登记真实文件素材 ⇒ 列表新增 ecvk-asset-item（带 data-asset-id）',
    grew === true && newAssetId.length > 0,
    `新增 asset-id=${newAssetId} 共 ${idsAfter.length} 项`
  )

  // 删除新增项 ⇒ 该条从列表消失（素材行内删除按钮按 data-asset-id 精确定位，删的就是新增那条）
  if (newAssetId) await clickAttr('ecvk-remove-asset', 'data-asset-id', newAssetId)
  await sleep(400)
  const shrank = await waitDom(
    `document.querySelectorAll('[data-testid="ecvk-asset-item"]').length === ${idsBefore.length}`,
    12000,
    250
  )
  const idsFinal = await assetIds()
  check(
    '删除素材 ⇒ 该素材从列表消失（数量回到删除前）',
    shrank === true && !idsFinal.includes(newAssetId),
    `剩余=${idsFinal.join(',') || '无'}`
  )

  /* ---------- 10. 合规扫描 ---------- */
  await fillField('ecvk-compliance-text', '限时抢购，销量第一')
  await sleep(150)
  await clickTestId('ecvk-scan-compliance')
  const hits = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecvk-compliance-result"]'); const n = Number(e ? e.getAttribute('data-hits') : '-1'); return n >= 0 ? n : -1 })()`,
    12000,
    250
  )
  check('合规扫描命中违规词（ecvk-compliance-result data-hits≥1）', typeof hits === 'number' && hits >= 1, `data-hits=${hits}`)

  const complianceText = await textOf('ecvk-compliance-result')
  check(
    '命中标签/码可见（催促下单 · 绝对化用语 · 编造参数…）',
    complianceText.includes('催促下单') ||
      complianceText.includes('URGE_ORDER') ||
      complianceText.includes('绝对化用语') ||
      complianceText.includes('ABSOLUTE_TERM'),
    complianceText.slice(0, 110)
  )

  /* ---------- 11. 服务配置状态：只报状态，绝不渲染 Key ---------- */
  const providerText = await textOf('ecvk-provider-status')
  const providerVisible = await waitDom(`!!document.querySelector('[data-testid="ecvk-provider-status"]')`, 8000, 250)
  check(
    '服务配置状态可见且明示是否已配置',
    providerVisible === true && (providerText.includes('已配置') || providerText.includes('未配置')),
    providerText.slice(0, 90)
  )
  check(
    '服务配置状态含「仅保存在本机」提示',
    providerText.includes('仅保存在本机') || providerText.includes('只读取') || providerText.includes('不读取'),
    providerText.slice(0, 110)
  )
  check('服务配置状态不含 Key 值（哨兵字符串未出现）', providerText.includes(PROVIDER_KEY_SENTINEL) === false, providerText.slice(0, 110))

  /* ---------- 12. 知识库：三步底稿 11 字段 ---------- */
  await fillField('ecvk-kb-field-knowledgeBaseName', '保温杯知识库')
  await fillField('ecvk-kb-field-productIdentity', '保温杯 500ml 真空')
  await fillField('ecvk-kb-field-brandIdentity', '示例品牌')
  await sleep(200)
  await clickTestId('ecvk-kb-draft')
  await sleep(800)

  const kbValues = {}
  for (const key of KB_FIELDS) {
    kbValues[key] = await valueOf(`ecvk-kb-field-${key}`)
  }
  const filledCount = KB_FIELDS.filter((k) => String(kbValues[k] || '').trim().length > 0).length
  const pendingCount = KB_FIELDS.filter((k) => String(kbValues[k] || '').includes(PENDING_TEXT)).length
  check('生成三步底稿 ⇒ 11 个字段输入框全部有值', filledCount === KB_FIELDS.length, `有值字段=${filledCount}/${KB_FIELDS.length}`)
  check(
    '未填字段显示「待补证据」',
    pendingCount >= 6 && String(kbValues.productIdentity || '').includes('保温杯'),
    `待补证据字段=${pendingCount} productIdentity=${String(kbValues.productIdentity || '').slice(0, 24)}`
  )

  /* ---------- 13. 知识库导入：1 份 ok / 9 份整批拒收 / .exe 单份报错 ---------- */
  await setChoice('ecvk-kb-import-scope', ['main-image-prompt', '主图提示词'])
  await fillField('ecvk-kb-import-raw', 'notes.md|保温杯 500ml')
  await sleep(200)
  await clickTestId('ecvk-kb-import')
  const importOk = await waitAttr('ecvk-kb-import-result', 'data-ok', 'true', 15000)
  check('导入 1 份来源成功（ecvk-kb-import-result data-ok=true）', importOk === true, await textOf('ecvk-kb-import-result'))

  const nine = ['a.md|a', 'b.md|b', 'c.md|c', 'd.md|d', 'e.md|e', 'f.md|f', 'g.md|g', 'h.md|h', 'i.md|i'].join('\n')
  await fillField('ecvk-kb-import-raw', nine)
  await sleep(200)
  await clickTestId('ecvk-kb-import')
  const tooManyBad = await waitAttr('ecvk-kb-import-result', 'data-ok', 'false', 15000)
  const tooManyCode = await findCode(['ecvk-kb-import-result', 'ecvk-notice'], 'KNOWLEDGE_TOO_MANY_FILES')
  check(
    '导入 9 份整批拒收（data-ok=false · KNOWLEDGE_TOO_MANY_FILES）',
    tooManyBad === true && tooManyCode === true,
    `data-ok=false 实际 code=${await attrOf('ecvk-kb-import-result', 'data-code')}`
  )

  await fillField('ecvk-kb-import-raw', 'tool.exe|binary')
  await sleep(200)
  await clickTestId('ecvk-kb-import')
  const formatBad = await waitAttr('ecvk-kb-import-result', 'data-ok', 'false', 15000)
  const formatCode = await findCode(['ecvk-kb-import-result', 'ecvk-notice'], 'UNSUPPORTED_FORMAT')
  check(
    '导入 .exe 单份报错（data-ok=false · UNSUPPORTED_FORMAT）',
    formatBad === true && formatCode === true,
    `data-ok=false 实际 code=${await attrOf('ecvk-kb-import-result', 'data-code')}`
  )

  /* ---------- 14. 保存知识库 → reload → 加载 ⇒ 名称仍在 ---------- */
  await clickTestId('ecvk-kb-save')
  const kbDisk = await waitFileJson(kbFile(), (j) => j && j.knowledgeBaseName === '保温杯知识库', 12000)
  check('保存知识库 ⇒ 落盘 knowledge-base.json', Boolean(kbDisk), `file=${kbFile()}`)

  try {
    await evaluate(`location.reload()`)
  } catch {
    /* reload 会中断当次求值 */
  }
  await sleep(2500)
  const reEnter1 = await openVideokb()
  check(
    'reload 后重进「视频/知识库」页签成功',
    reEnter1.view === true && reEnter1.tab === true && reEnter1.panel === true,
    `panel=${reEnter1.panel}`
  )

  await clickTestId('ecvk-kb-load')
  const nameKept = await waitValue('ecvk-kb-field-knowledgeBaseName', '保温杯知识库', 15000)
  check('加载知识库 ⇒ knowledgeBaseName 仍是已保存的值', nameKept === true, `当前=${await valueOf('ecvk-kb-field-knowledgeBaseName')}`)

  /* ---------- 15. 三作用域开关 + 应用 + 注入预览 ---------- */
  const scopeBoxes = []
  for (const scope of KB_SCOPES) {
    const r = await setCheckbox(`ecvk-kb-scope-${scope}`, true)
    scopeBoxes.push(r && r.checked === true)
    await sleep(120)
  }
  check('三个作用域开关全部勾选', scopeBoxes.every(Boolean), scopeBoxes.join(','))

  const codeBefore = await attrOf('ecvk-notice', 'data-code')
  await clickTestId('ecvk-kb-apply-scopes')
  await sleep(900)
  const codeAfter = await attrOf('ecvk-notice', 'data-code')
  const noNewError = !(codeAfter && codeAfter !== codeBefore)
  check('应用作用域成功（notice 未出现新的错误码）', noNewError, `before=${codeBefore || '(空)'} after=${codeAfter || '(空)'}`)

  // 作用域落盘核验：再保存一次，检查 injectionScopes 含三个作用域
  await clickTestId('ecvk-kb-save')
  const scopeDisk = await waitFileJson(
    kbFile(),
    (j) => j && KB_SCOPES.every((s) => JSON.stringify(j.injectionScopes || []).includes(s)),
    12000
  )
  check('应用作用域后落盘 injectionScopes 含三个作用域', Boolean(scopeDisk), `file=${kbFile()}`)

  await setChoice('ecvk-kb-inject-scope', ['main-image-prompt', '主图提示词'])
  await fillField('ecvk-kb-keyword', '不存在的关键词')
  await sleep(200)
  await clickTestId('ecvk-kb-inject')
  const injectText = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecvk-kb-inject-result"]'); const t = e ? String(e.textContent || '') : ''; return t.length > 0 ? t : '' })()`,
    15000,
    250
  )
  check(
    '注入预览同时显示连接数量与命中数量两个数',
    String(injectText).includes('连接数量') && String(injectText).includes('命中数量') && /\d/.test(String(injectText)),
    String(injectText).slice(0, 110)
  )
  check(
    '注入预览显示「连接数量 ≠ 命中数量」提示',
    String(injectText).includes(DISTINCTION_TEXT) || (String(injectText).includes('连接数量') && String(injectText).includes('≠')),
    String(injectText).slice(0, 110)
  )

  /* ---------- 16. Obsidian：空地址 / 回环地址 / 非回环地址 ---------- */
  await fillField('ecvk-obsidian-url', '')
  await sleep(200)
  await clickTestId('ecvk-obsidian-check')
  const obsDisabled = await waitAttr('ecvk-obsidian-result', 'data-enabled', 'false', 12000)
  check('Obsidian 空地址 ⇒ data-enabled=false', obsDisabled === true, await textOf('ecvk-obsidian-result'))

  await fillField('ecvk-obsidian-url', 'http://127.0.0.1:27123')
  await sleep(200)
  await clickTestId('ecvk-obsidian-check')
  const obsEnabled = await waitAttr('ecvk-obsidian-result', 'data-enabled', 'true', 12000)
  check('Obsidian 本机回环地址 ⇒ data-enabled=true', obsEnabled === true, await textOf('ecvk-obsidian-result'))

  await fillField('ecvk-obsidian-url', 'http://example.com')
  await sleep(200)
  await clickTestId('ecvk-obsidian-check')
  const notLocalCode = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="ecvk-notice"]'); const c = e ? String(e.getAttribute('data-code') || '') : ''; return c === 'OBSIDIAN_ENDPOINT_NOT_LOCAL' ? c : '' })()`,
    12000,
    250
  )
  check('Obsidian 非回环地址 ⇒ 提示 OBSIDIAN_ENDPOINT_NOT_LOCAL', notLocalCode === 'OBSIDIAN_ENDPOINT_NOT_LOCAL', `实际 code=${notLocalCode}`)

  /* ---------- 17. reload 后视频任务台账仍在册 ---------- */
  try {
    await evaluate(`location.reload()`)
  } catch {
    /* reload 会中断当次求值 */
  }
  await sleep(2500)
  const reEnter2 = await openVideokb()
  const taskStill = await waitDom(
    `!!document.querySelector('[data-testid="ecvk-task-item"][data-task-id="v1"]')`,
    15000,
    250
  )
  check(
    'reload 后视频任务台账仍在册（data-task-id=v1 仍在）',
    reEnter2.panel === true && taskStill === true,
    `panel=${reEnter2.panel} task=${taskStill}`
  )

  process.exitCode = failed.length === 0 ? 0 : 1
})()
  .catch((err) => {
    console.error(`[${SUITE_NAME}] ERROR`, err && err.stack ? err.stack : err)
    process.exitCode = 1
  })
  .finally(() => {
    /* 收尾：无论正常结束还是抛错，都回收本套自己起的实例（铁律 19） */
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

/**
 * E37 · 交互态取证（E36 一条命令的 `--interaction` 档 · 配套模块）
 *
 * E36 覆盖的是「首屏静态页」（11 个主页面 + 3 张宿主补拍）；本模块把取证矩阵扩到
 * **交互态**：页内二级抽屉 / 对话框 / 弹层 / 校验错误态。
 *
 * 与 E36 编排器的关系：
 *   - 本模块**只负责捕获**（起实例 → 触发交互 → 等目标出现 → 截图 → 读文本）；
 *   - 判据函数（interactionProblems / judgeInteractionShots）也放在这里，便于离线单测；
 *   - E36 编排器 `tools/e36-visual-audit.cjs` 通过 `--interaction` 把它接进一条命令。
 *
 * 设计约束（与 E35 / E36 一脉相承，全部实测过）：
 *   - 起停实例一律走仓内共享库 tools/lib/launch-sandbox-instance.cjs
 *     ⇒ 本文件**零字面量 PowerShell 捕获点**（不撞 ps-decode-selftest ⑹ 组普查基线）；
 *   - 路径根一律取自 tools/lib/suite-paths.cjs（不写死用户目录与临时目录）；
 *   - **不改 E35 任何文件** —— 夹具仍由 E35 的 writeDataFixture 写（只调用，不修改）；
 *   - 交互全部走 CDP（DOM 事件 / 渲染层截图），**不抢用户前台**（铁律 15 合规）。
 *
 * 判据分层：
 *   - `tier: 'required'`   —— 目标必须出现（字节 > 1000 ∧ U+FFFD = 0 ∧ 触发成功 ∧ 目标可见）；
 *   - `tier: 'best-effort'`—— 尽力而为（键盘快捷键驱动的浮层），**不判失败但必须记账**；
 *   - `requiresData: true` —— 干净态磁盘上没有数据 ⇒ 干净态**豁免**（环境缺口，不是产品缺陷）。
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { TMP } = require('./lib/suite-paths.cjs')
const {
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance
} = require('./lib/launch-sandbox-instance.cjs')
const { connect, client, waitFor, sleep } = require('./lib/cdp-client.cjs')
const {
  assertIsolatedTarget,
  resetIsolatedDir,
  writeDataFixture,
  primeUserDataSkeleton
} = require('./e35-data-fixture.cjs')

/* ================= 交互态清单 ================= */

/** 点第一个匹配 testid 的元素 */
const clickFirstTestIdJs = (id) =>
  `(() => { const el = document.querySelector('[data-testid="${id}"]'); if (!el) return false; el.click(); return true; })()`

/** 点第 N 个匹配 testid 的元素（n 从 0 起） */
const clickNthTestIdJs = (id, n) =>
  `(() => { const el = document.querySelectorAll('[data-testid="${id}"]')[${n}]; if (!el) return false; el.click(); return true; })()`

/** 在指定视图里点文本完全等于 needle 的按钮（找不到就点包含 needle 的） */
const clickExactTextJs = (view, needle) =>
  `(() => { const scope = document.querySelector('main[data-view="${view}"]') || document.body; const all = Array.from(scope.querySelectorAll('button, .link')); let el = all.find((x) => (x.textContent || '').trim() === ${JSON.stringify(needle)}); if (!el) el = all.find((x) => (x.textContent || '').includes(${JSON.stringify(needle)})); if (!el) return false; el.click(); return true; })()`

/**
 * 优先按 testid 点；点不到再按文本兜底。
 *
 * 注意：有些「按钮」其实是 div（例如历史面板里的「删除浏览数据」是
 * `div[data-testid="wb-history-rail-clear"]`），只按 `button` 标签找会漏掉。
 */
const clickTestIdOrTextJs = (id, needle) =>
  `(() => { const el = document.querySelector('[data-testid="${id}"]'); if (el) { el.click(); return true; } const all = Array.from(document.querySelectorAll('button, .link, [role="button"]')); let t = all.find((x) => (x.textContent || '').trim() === ${JSON.stringify(needle)}); if (!t) t = all.find((x) => (x.textContent || '').includes(${JSON.stringify(needle)})); if (!t) return false; t.click(); return true; })()`

/** 画布：选中第一个文档（导出按钮在无文档时是 disabled ⇒ 点了没反应） */
const selectFirstCanvasDocJs =
  `(() => { const sel = document.querySelector('[data-testid="canvas-doc-select"]'); if (!sel) return false; const opt = sel.querySelector('option'); if (!opt) return false; sel.value = opt.value; sel.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`

/** 关闭「删除浏览数据」弹窗：先点「取消」，没有就点遮罩本身（mask 的 mousedown 自带关闭） */
const closeClearDataJs =
  `(() => { const box = document.querySelector('[data-testid="wb-clear-data"]'); if (!box) return false; const b = Array.from(box.querySelectorAll('button')).find((x) => (x.textContent || '').trim() === '取消'); if (b) { b.click(); return true; } box.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); return true; })()`

/**
 * 交互态清单。
 *
 * - `expect`   ：交互完成后**必须出现**的 testid（可见且有文本）；
 * - `actions`  ：触发序列（每步 = 一个 JS 表达式；`key` 步 = CDP 键盘事件）；
 * - `cleanup`  ：收尾动作（把浮层关掉，避免遮罩挡住下一个状态的导航点击）；
 * - `requiresData` ：干净态磁盘上没有数据 ⇒ 干净态豁免（环境缺口，不是产品缺陷）。
 */
const INTERACTION_STATES = [
  {
    key: 'automation-editor',
    view: 'automation',
    kind: '弹层 · 模态脚本编辑器',
    tier: 'required',
    requiresData: false,
    expect: 'auto-ed-mask',
    actions: [{ name: 'click-auto-new', js: clickFirstTestIdJs('auto-new'), wait: 'auto-ed-mask', sleep: 900 }],
    cleanup: ['auto-ed-cancel']
  },
  {
    key: 'automation-editor-invalid',
    view: 'automation',
    kind: '错误态 · 表单实时校验',
    tier: 'required',
    requiresData: false,
    expect: 'auto-ed-error',
    actions: [
      { name: 'click-auto-new', js: clickFirstTestIdJs('auto-new'), wait: 'auto-ed-mask', sleep: 900 },
      { name: 'add-empty-variable', js: clickFirstTestIdJs('auto-ed-var-add'), wait: 'auto-ed-error', sleep: 900 }
    ],
    cleanup: ['auto-ed-cancel']
  },
  {
    key: 'automation-delete-confirm',
    view: 'automation',
    kind: '对话框 · 内联删除确认',
    tier: 'required',
    requiresData: true,
    expect: 'auto-delete-confirm-box',
    actions: [{ name: 'click-first-auto-delete', js: clickFirstTestIdJs('auto-delete'), wait: 'auto-delete-confirm-box', sleep: 800 }],
    cleanup: ['auto-delete-cancel']
  },
  {
    key: 'chat-side',
    view: 'chat',
    kind: '二级抽屉 · 内嵌浏览器侧栏',
    tier: 'required',
    requiresData: false,
    expect: 'chat-side',
    actions: [{ name: 'click-chat-side-toggle', js: clickFirstTestIdJs('chat-side-toggle'), wait: 'chat-side', sleep: 1200 }],
    cleanup: ['chat-side-toggle']
  },
  {
    key: 'files-doc-preview',
    view: 'files',
    kind: '二级面板 · 文档预览',
    tier: 'required',
    requiresData: true,
    expect: 'doc-preview',
    actions: [{ name: 'open-file-entry', js: clickExactTextJs('files', '演示销量日报'), wait: 'doc-preview', sleep: 1600 }],
    cleanup: []
  },
  {
    key: 'canvas-export-panel',
    view: 'canvas',
    kind: '二级抽屉 · 导出面板',
    tier: 'required',
    requiresData: true,
    expect: 'canvas-export-panel',
    actions: [
      { name: 'select-first-doc', js: selectFirstCanvasDocJs, sleep: 1500 },
      { name: 'click-export-png', js: clickFirstTestIdJs('canvas-export-png'), wait: 'canvas-export-panel', sleep: 900 }
    ],
    cleanup: ['canvas-export-cancel']
  },
  {
    key: 'history-clear-data',
    view: 'desktop',
    kind: '对话框 · 删除浏览数据',
    tier: 'best-effort',
    requiresData: false,
    expect: 'wb-clear-data',
    actions: [
      { name: 'ctrl-h-open-history', key: 'h', wait: 'wb-history', sleep: 1200 },
      { name: 'click-clear-data', js: clickTestIdOrTextJs('wb-history-rail-clear', '删除浏览数据'), wait: 'wb-clear-data', sleep: 900 }
    ],
    cleanup: [{ js: closeClearDataJs, sleep: 700 }]
  }
]

/** 干净态必过（不需要数据且是 required 档） */
const INTERACTION_REQUIRED_CLEAN = INTERACTION_STATES.filter(
  (s) => s.tier === 'required' && !s.requiresData
).map((s) => s.key)
/** 干净态豁免（需要数据 ⇒ 环境缺口） */
const INTERACTION_EXCUSED_CLEAN = INTERACTION_STATES.filter((s) => s.requiresData).map((s) => s.key)
/** 有数据态必过（全部 required 档） */
const INTERACTION_REQUIRED_DATA = INTERACTION_STATES.filter((s) => s.tier === 'required').map((s) => s.key)

/* ================= 纯函数（可离线单测） ================= */

/**
 * 单张交互态图的机器判据（返回问题串数组，空数组 = 通过）。
 *
 * @param {object} s
 * @param {string} label
 * @returns {string[]}
 */
function interactionProblems(s, label) {
  const p = []
  if (!s) return [label + '：缺失']
  if (s.triggered !== true) p.push(label + '：触发动作未执行成功')
  if (s.appeared !== true) p.push(label + '：交互目标未出现（' + (s.expect || '') + '）')
  if (!(Number(s.bytes) > 1000)) p.push(label + '：字节数 ≤ 1000（疑似黑图/空白）')
  if (Number(s.replacementChars) !== 0) p.push(label + '：存在 U+FFFD 替换字符')
  return p
}

/**
 * 交互态机器判据（分层：必过 / 豁免 / 尽力而为）。
 *
 * @param {Array<object>} shots
 * @param {{required?:string[],excused?:string[],expectedTotal?:number}} [opts]
 * @returns {{ok:boolean,count:number,required:number,problems:string[],excused:string[],bestEffort:object[]}}
 */
function judgeInteractionShots(shots, opts) {
  const o = opts || {}
  const required = Array.isArray(o.required) ? o.required : []
  const excused = Array.isArray(o.excused) ? o.excused : []
  const list = Array.isArray(shots) ? shots : []
  const problems = []
  const excusedProblems = []
  const bestEffort = []
  const byKey = new Map()
  for (const s of list) if (s && s.key) byKey.set(s.key, s)

  for (const k of required) {
    const s = byKey.get(k)
    if (!s) {
      problems.push(k + '：缺失')
      continue
    }
    if (s.skipped) {
      problems.push(k + '：被跳过（' + (s.reason || '') + '）')
      continue
    }
    problems.push(...interactionProblems(s, k))
  }

  for (const s of list) {
    if (!s || !s.key) continue
    if (required.includes(s.key)) continue
    if (s.skipped) {
      excusedProblems.push(s.key + '：' + (s.reason || '跳过'))
      continue
    }
    if (excused.includes(s.key)) {
      excusedProblems.push(...interactionProblems(s, s.key))
      continue
    }
    bestEffort.push({
      key: s.key,
      tier: s.tier || 'best-effort',
      problems: interactionProblems(s, s.key)
    })
  }

  const expectedTotal = Number(o.expectedTotal || 0)
  if (expectedTotal > 0 && list.length !== expectedTotal) {
    problems.push('交互态张数 ' + list.length + ' ≠ 期望 ' + expectedTotal)
  }

  return {
    ok: problems.length === 0,
    count: list.length,
    required: required.length,
    problems,
    excused: excusedProblems,
    bestEffort
  }
}

/* ================= 捕获 ================= */

/** 目标元素是否「可见且有内容」（display:none / 尺寸为 0 一律判未出现） */
const visibleTestIdJs = (id) =>
  `(() => { const el = document.querySelector('[data-testid="${id}"]'); if (!el) return false; const rects = el.getClientRects(); if (!rects || !rects.length) return false; const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false; return (el.textContent || '').trim().length > 0; })()`

/**
 * 跑一轮交互态取证（干净态 or 有数据态）。
 *
 * @param {object} [opts]
 * @param {number} [opts.port] CDP 端口
 * @param {number} [opts.primePort] 骨架预热端口
 * @param {string} [opts.outDir] 截图输出目录
 * @param {string} [opts.userDataDir] 隔离 user-data 目录
 * @param {string} [opts.downloadsDir] 隔离下载目录
 * @param {string} [opts.desktopName] 私有虚拟桌面名
 * @param {string} [opts.exePath] 安装件 exe（不给 ⇒ 共享库默认）
 * @param {boolean} [opts.withData] 是否写 13 项夹具（有数据态）
 * @returns {Promise<object>} 报告
 */
async function runInteractionShots(opts) {
  const o = opts || {}
  const port = Number(o.port || 9435)
  const primePort = Number(o.primePort || 9434)
  const outDir = path.resolve(String(o.outDir || path.join(TMP, 'e37-audit-interaction-shots')))
  const userDataDir = assertIsolatedTarget(
    path.resolve(String(o.userDataDir || path.join(TMP, 'e37-audit-interaction-userdata')))
  )
  const downloadsDir = path.resolve(String(o.downloadsDir || path.join(TMP, 'e37-audit-interaction-downloads')))
  const desktopName = String(o.desktopName || 'ecclaw-e37-audit-interaction')
  const exePath = String(o.exePath || '')
  const withData = Boolean(o.withData)

  fs.mkdirSync(outDir, { recursive: true })
  fs.mkdirSync(downloadsDir, { recursive: true })

  const report = {
    ok: false,
    state: withData ? 'data' : 'clean',
    outDir,
    userDataDir,
    downloadsDir,
    desktop: desktopName,
    cdpPort: port,
    fixture: null,
    shots: [],
    error: ''
  }

  /* ---- 1. 夹具：reset → 预热骨架（应用自建）→ 写夹具 ---- */
  try {
    const reset = resetIsolatedDir(userDataDir)
    report.fixtureResetWarning = reset.warning || ''
    report.prime = await primeUserDataSkeleton({
      userDataDir,
      downloadsDir,
      port: primePort,
      desktopName: desktopName + '-prime',
      exePath
    })
    if (withData) {
      const manifest = writeDataFixture(userDataDir, { clean: false })
      report.fixture = {
        ok: manifest.ok,
        userData: manifest.userData,
        itemCount: manifest.itemCount,
        kinds: manifest.written.map((w) => w.kind)
      }
    }
  } catch (e) {
    report.error = '夹具阶段失败：' + String((e && e.message) || e)
    return report
  }

  /* ---- 2. 起隔离实例（私有虚拟桌面，不抢前台） ---- */
  let inst = null
  try {
    inst = launchSandboxInstance({
      port,
      desktopName,
      downloadsDir,
      userDataDir,
      exePath,
      scope: 'self',
      requirePortFree: true,
      timeoutMs: o.timeoutMs || 180000
    })
    report.instancePid = inst.pid
  } catch (e) {
    report.error = '实例启动失败：' + String((e && e.message) || e)
    return report
  }

  try {
    /* ---- 3. 连 CDP ---- */
    const target = await waitForCdpTarget(
      port,
      (t) => t && t.type === 'page' && !!t.webSocketDebuggerUrl,
      { timeoutMs: 90000, stepMs: 500 }
    )
    if (!target) {
      report.error = 'CDP 目标未就绪'
      return report
    }
    const ws = await connect(target.webSocketDebuggerUrl)
    const c = client(ws)
    const evaluate = (expr) => c.evaluate(expr, 20000)
    const waitDom = async (expr, timeoutMs = 20000) =>
      waitFor(async () => ((await evaluate(expr)) === true ? true : null), timeoutMs, 250)

    const snap = async (name) => {
      const r = await c.send('Page.captureScreenshot', { format: 'png' })
      const data = r && r.result && r.result.data
      if (!data) return null
      const file = path.join(outDir, name + '.png')
      fs.writeFileSync(file, Buffer.from(data, 'base64'))
      return { file, bytes: fs.statSync(file).size }
    }
    const readText = async () => {
      const raw = await evaluate(
        `(() => { const t = (document.body && document.body.innerText) || ''; return JSON.stringify({ len: t.length, bad: (t.match(/\\uFFFD/g) || []).length, head: t.slice(0, 160) }); })()`
      )
      try {
        const info = JSON.parse(raw)
        return {
          textLen: Number(info.len) || 0,
          replacementChars: Number(info.bad) || 0,
          head: String(info.head || '').slice(0, 160)
        }
      } catch {
        return { textLen: 0, replacementChars: 0, head: '' }
      }
    }
    const pressCtrlKey = async (key) => {
      const upper = String(key || '').toUpperCase()
      const code = 'Key' + upper
      const vk = upper.charCodeAt(0)
      await c.send('Input.dispatchKeyEvent', {
        type: 'keyDown',
        modifiers: 2,
        key: String(key || ''),
        code,
        windowsVirtualKeyCode: vk,
        nativeVirtualKeyCode: vk
      })
      await c.send('Input.dispatchKeyEvent', {
        type: 'keyUp',
        modifiers: 2,
        key: String(key || ''),
        code,
        windowsVirtualKeyCode: vk,
        nativeVirtualKeyCode: vk
      })
      return true
    }

    const ready = await waitDom(`!!document.querySelector('[data-testid="act-desktop"]')`, 60000)
    if (!ready) {
      report.error = '主导航未就绪'
      return report
    }
    await sleep(2000)

    /* ---- 4. 逐个交互态：导航 → 触发 → 等目标出现 → 截图 ---- */
    for (const st of INTERACTION_STATES) {
      if (st.requiresData && !withData) {
        report.shots.push({
          key: st.key,
          view: st.view,
          kind: st.kind,
          tier: st.tier,
          expect: st.expect,
          requiresData: true,
          skipped: true,
          reason: '干净态磁盘无数据（环境缺口，不是产品缺陷）',
          triggered: false,
          appeared: false,
          textLen: 0,
          replacementChars: 0,
          head: '',
          file: null,
          bytes: 0,
          steps: []
        })
        continue
      }

      /* 导航到该状态所在视图 */
      await evaluate(clickFirstTestIdJs('act-' + st.view))
      try {
        await waitDom(
          `(() => { const el = document.querySelector('[data-testid="act-${st.view}"]'); return !!(el && el.classList.contains('active')); })()`,
          15000
        )
      } catch {
        /* 保持 false */
      }
      await sleep(1400)

      /* 触发交互 */
      let triggered = true
      const steps = []
      for (const act of st.actions) {
        let r = true
        if (act.key) {
          r = await pressCtrlKey(act.key)
        } else {
          r = await evaluate(act.js)
        }
        if (act.wait) await waitDom(`!!document.querySelector('[data-testid="${act.wait}"]')`, act.waitTimeout || 12000)
        if (act.sleep) await sleep(act.sleep)
        steps.push({ step: act.name || 'action', ok: r === true })
        if (r !== true) {
          triggered = false
          break
        }
      }

      /* 等交互目标出现（可见 + 有内容） */
      const appeared = (await waitDom(visibleTestIdJs(st.expect), 12000)) === true

      const s = await snap('page-' + st.key)
      const info = await readText()
      report.shots.push({
        key: st.key,
        view: st.view,
        kind: st.kind,
        tier: st.tier,
        expect: st.expect,
        requiresData: Boolean(st.requiresData),
        skipped: false,
        triggered,
        appeared,
        steps,
        textLen: info.textLen,
        replacementChars: info.replacementChars,
        head: info.head,
        file: s ? s.file : null,
        bytes: s ? s.bytes : 0
      })

      /* 收尾：把浮层关掉，避免遮罩挡住下一个状态的导航点击 */
      for (const cid of st.cleanup || []) {
        if (typeof cid === 'string') {
          await evaluate(clickFirstTestIdJs(cid))
          await sleep(700)
        } else if (cid && cid.js) {
          await evaluate(cid.js)
          await sleep(cid.sleep || 600)
        }
      }
    }
  } catch (e) {
    report.error = '交互态阶段失败：' + String((e && e.stack) || e)
  } finally {
    if (report.instancePid) {
      try {
        stopSandboxInstance(report.instancePid)
      } catch {
        /* 实例已退出 */
      }
    }
  }

  report.shotCount = report.shots.length
  report.expectedShotCount = INTERACTION_STATES.length
  report.ok = !report.error && report.shots.length === INTERACTION_STATES.length
  return report
}

module.exports = {
  INTERACTION_STATES,
  INTERACTION_REQUIRED_CLEAN,
  INTERACTION_EXCUSED_CLEAN,
  INTERACTION_REQUIRED_DATA,
  interactionProblems,
  judgeInteractionShots,
  runInteractionShots
}

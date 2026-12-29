/**
 * E35 · 有数据态逐页截图器（仓内化复现套件 · 第 2 件）
 *
 * 一条命令复现 E34 的「有数据态」界面取证：
 *   预热骨架 → 写夹具 → 起隔离实例 → 逐页截图 → 杀实例 → 落 JSON 报告
 *
 * 与 E34 仓外脚本的差异（本阶段刻意修掉的坑）：
 *   ① 起/停实例改走仓内共享库 tools/lib/launch-sandbox-instance.cjs
 *      （本文件**零字面量 PowerShell 捕获点** ⇒ 不撞 ps-decode-selftest 普查基线）；
 *   ② 「宿主事件 · 汇总区块补拍」合并进**同一个实例**（E34 为此多起了一个实例）；
 *   ③ 路径根全部取自 tools/lib/suite-paths.cjs，不写死用户目录与临时目录；
 *   ④ 实例变量放模块作用域 ⇒ 崩溃路径也会杀掉自己起的实例（铁律 19）。
 *
 * 取证口径（与 E33 空态逐页可比）：
 *   - 走 CDP `Page.captureScreenshot`（渲染层），**不走 OS 级抓屏**；
 *   - 每页记录正文长度、U+FFFD 替换字符数、导航是否点中/激活；
 *   - 判据 = 全部截图字节 > 1000 ∧ 替换字符 = 0 ∧ 导航点中且激活。
 *
 * 用法：
 *   node tools/e35-data-pageshots.cjs [--port 9415] [--out <目录>] [--userdata <目录>]
 *                                   [--downloads <目录>] [--desktop <名>] [--exe <安装件 exe>]
 *                                   [--prime-port 9414] [--skip-prime] [--skip-fixture]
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

/** 与 E33 空态同一批 11 个主应用页面（ecommerce 的 7 个子页在 E30 已覆盖） */
const PAGES = [
  { key: 'desktop', label: 'desktop' },
  { key: 'chat', label: 'chat' },
  { key: 'models', label: 'models' },
  { key: 'skills', label: 'skills' },
  { key: 'packages', label: 'packages' },
  { key: 'automation', label: 'automation' },
  { key: 'files', label: 'files' },
  { key: 'host', label: 'host' },
  { key: 'canvas', label: 'canvas' },
  { key: 'help', label: 'help' },
  { key: 'settings', label: 'settings' }
]

/** 额外补拍：宿主事件的「历史回放」「事件汇总」「汇总区块（滚动到视口）」 */
const EXTRA_SHOTS = 3
const EXPECTED_SHOTS = PAGES.length + EXTRA_SHOTS

const scopeJs = (view) =>
  `document.querySelector('main[data-view="${view}"]') || document.querySelector('main.main') || document.body`

/** 点一个 textContent 精确等于 label 的按钮 */
const clickButtonTextJs = (view, label) =>
  `(() => { const scope = ${scopeJs(view)}; const b = Array.from(scope.querySelectorAll('button')).find((x) => (x.textContent || '').trim() === ${JSON.stringify(label)}); if (!b) return false; b.click(); return true; })()`

/** 点一个 textContent 包含 needle 的 .link 按钮（文件库条目） */
const clickLinkTextJs = (view, needle) =>
  `(() => { const scope = ${scopeJs(view)}; const b = Array.from(scope.querySelectorAll('button.link')).find((x) => (x.textContent || '').includes(${JSON.stringify(needle)})); if (!b) return false; b.click(); return true; })()`

/** 模块作用域持有实例 pid（崩溃路径也要能杀） */
let instancePid = 0

function killInstance() {
  if (!instancePid) return
  stopSandboxInstance(instancePid)
  instancePid = 0
}

/**
 * 跑一整轮「有数据态」逐页截图。
 *
 * @param {object} [opts]
 * @param {number} [opts.port] CDP 端口（默认 9415）
 * @param {number} [opts.primePort] 预热端口（默认 9414）
 * @param {string} [opts.outDir] 截图输出目录
 * @param {string} [opts.userDataDir] 隔离 user-data 目录
 * @param {string} [opts.downloadsDir] 隔离下载目录
 * @param {string} [opts.desktopName] 私有虚拟桌面名
 * @param {string} [opts.exePath] 安装件 exe（不给 ⇒ 共享库默认）
 * @param {boolean} [opts.skipFixture] 不写夹具（用现成的隔离 profile）
 * @param {boolean} [opts.skipPrime] 不预热骨架
 * @returns {Promise<object>} 报告
 */
async function runPageShots(opts) {
  const o = opts || {}
  const port = Number(o.port || 9415)
  const primePort = Number(o.primePort || 9414)
  const outDir = path.resolve(String(o.outDir || path.join(TMP, 'e35-shots')))
  const userDataDir = assertIsolatedTarget(
    path.resolve(String(o.userDataDir || path.join(TMP, 'e35-shots-userdata')))
  )
  const downloadsDir = path.resolve(String(o.downloadsDir || path.join(TMP, 'e35-downloads')))
  const desktopName = String(o.desktopName || 'ecclaw-e35-shots')
  const exePath = String(o.exePath || '')

  fs.mkdirSync(outDir, { recursive: true })
  fs.mkdirSync(downloadsDir, { recursive: true })

  const report = {
    ok: false,
    outDir,
    userDataDir,
    downloadsDir,
    desktop: desktopName,
    cdpPort: port,
    fixture: null,
    shots: [],
    summaryBlockText: '',
    error: ''
  }

  /* ---- 1. 夹具（清理 → 预热骨架 → 覆盖写） ---- */
  if (!o.skipFixture) {
    try {
      const reset = resetIsolatedDir(userDataDir)
      report.fixtureResetWarning = reset.warning || ''
      if (!o.skipPrime) {
        report.prime = await primeUserDataSkeleton({
          userDataDir,
          downloadsDir,
          port: primePort,
          desktopName: `${desktopName}-prime`,
          exePath
        })
      }
      const manifest = writeDataFixture(userDataDir, { clean: false })
      report.fixture = {
        ok: manifest.ok,
        userData: manifest.userData,
        itemCount: manifest.itemCount,
        kinds: manifest.written.map((w) => w.kind)
      }
    } catch (e) {
      report.error = '夹具阶段失败：' + String((e && e.message) || e)
      return report
    }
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
    instancePid = inst.pid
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

    const ready = await waitDom(`!!document.querySelector('[data-testid="act-desktop"]')`, 60000)
    if (!ready) {
      report.error = '主导航未就绪'
      return report
    }
    await sleep(2000)

    /* E95：可选的**渲染视口覆盖**（零显示模式改动 / 零 OS 窗口外框改动 / 可逆）
       —— 目的：让本轮截图落到指定 PNG 像素格（几何家族内的未测格）。
       不传 viewportOverride ⇒ 行为与从前逐字不变。覆盖是否落地以**真实截图的 PNG 像素**为准。 */
    let clearViewport = null
    if (o.viewportOverride && o.viewportOverride.targetPng) {
      const { applyViewportOverride, clearViewportOverride } = require('./lib/cdp-viewport-override.cjs')
      const vo = await applyViewportOverride({
        c,
        targetPng: o.viewportOverride.targetPng
      })
      report.viewportOverride = vo
      if (!vo.exact) {
        report.error = '视口覆盖未命中目标 PNG：' + (vo.error || JSON.stringify(vo))
        return report
      }
      clearViewport = () => clearViewportOverride(c)
      await sleep(1500)
    }

    /* E44：窗口几何探针（渲染侧 window / screen / document / visualViewport / devicePixelRatio）
       —— 只记录几何事实（E36 据此推「PNG 尺寸 = 视口 CSS × DPR」，工作区夹窗口 ⇒ 尺寸漂移），不参与判据
       E45：同一分组在「首张前」与「末张后」各采一次 ⇒ 组内几何变化（屏幕/工作区中途切换）可见 */
    const probeGeometry = async (label) => {
      const at = new Date().toISOString()
      try {
        const raw = await evaluate(
          `(() => { const vv = window.visualViewport; const d = document.documentElement; return JSON.stringify({ inner: { w: window.innerWidth, h: window.innerHeight }, outer: { w: window.outerWidth, h: window.outerHeight }, screenXY: { x: window.screenX, y: window.screenY }, dpr: window.devicePixelRatio, screen: { w: screen.width, h: screen.height, aw: screen.availWidth, ah: screen.availHeight, al: screen.availLeft, at: screen.availTop }, docClient: { w: d.clientWidth, h: d.clientHeight }, visualViewport: vv ? { w: vv.width, h: vv.height, scale: vv.scale } : null, ua: navigator.userAgent }); })()`
        )
        return { label, at, raw: raw || null }
      } catch {
        return { label, at, raw: null }
      }
    }
    const beforeProbe = await probeGeometry('before')
    try {
      const rawProbe = beforeProbe.raw
      report.geometryProbe = rawProbe ? JSON.parse(rawProbe) : null
      report.geometryProbes = rawProbe
        ? [{ label: 'before', at: beforeProbe.at, probe: report.geometryProbe }]
        : []
    } catch {
      report.geometryProbe = null
      report.geometryProbes = []
    }

    /* ---- 4. 逐页截图 ---- */
    for (const p of PAGES) {
      const id = 'act-' + p.key
      const clicked = await evaluate(
        `(() => { const el = document.querySelector('[data-testid="${id}"]'); if (!el) return false; el.click(); return true; })()`
      )
      let active = false
      try {
        active =
          (await waitDom(
            `(() => { const el = document.querySelector('[data-testid="${id}"]'); return !!(el && el.classList.contains('active')); })()`,
            15000
          )) === true
      } catch {
        /* 保持 false */
      }
      await sleep(1600)

      const extras = []
      if (p.key === 'files') {
        // 点开第一个夹具文档 ⇒ 预览面板有真实内容
        const hit = await evaluate(clickLinkTextJs('files', '演示销量日报'))
        extras.push({ step: 'open-file', ok: hit === true })
        await sleep(1800)
      }

      const s = await snap('page-' + p.key)
      const info = await readText()
      report.shots.push({
        key: p.key,
        clicked: clicked === true,
        active,
        extras,
        textLen: info.textLen,
        replacementChars: info.replacementChars,
        head: info.head,
        file: s ? s.file : null,
        bytes: s ? s.bytes : 0
      })

      if (p.key === 'host') {
        /* 历史回放：读盘上的 JSONL（夹具命名空间）⇒ 真的有行 */
        const replay = await evaluate(clickButtonTextJs('host', '回放'))
        extras.push({ step: 'replay', ok: replay === true })
        await sleep(1600)
        const sr = await snap('page-host-replay')
        const ir = await readText()
        report.shots.push({
          key: 'host-replay',
          clicked: replay === true,
          active: true,
          extras,
          textLen: ir.textLen,
          replacementChars: ir.replacementChars,
          head: ir.head,
          file: sr ? sr.file : null,
          bytes: sr ? sr.bytes : 0
        })

        /* 事件汇总：点「汇总」后汇总区块在折叠下方 ⇒ 滚动到视口再补拍 */
        const sum = await evaluate(clickButtonTextJs('host', '汇总'))
        extras.push({ step: 'summary', ok: sum === true })
        await sleep(1800)
        const ss = await snap('page-host-summary')
        const is = await readText()
        report.shots.push({
          key: 'host-summary',
          clicked: sum === true,
          active: true,
          extras,
          textLen: is.textLen,
          replacementChars: is.replacementChars,
          head: is.head,
          file: ss ? ss.file : null,
          bytes: ss ? ss.bytes : 0
        })

        const scrolled = await evaluate(
          `(() => { const scope = ${scopeJs('host')}; const h = Array.from(scope.querySelectorAll('h3')).find((x) => (x.textContent || '').includes('事件汇总')); if (!h) return false; h.scrollIntoView({ block: 'start' }); return true; })()`
        )
        await sleep(1200)
        const sb = await snap('page-host-summary-block')
        const ib = await readText()
        report.shots.push({
          key: 'host-summary-block',
          clicked: sum === true && scrolled === true,
          active: true,
          extras: [...extras, { step: 'scroll-summary-block', ok: scrolled === true }],
          textLen: ib.textLen,
          replacementChars: ib.replacementChars,
          head: ib.head,
          file: sb ? sb.file : null,
          bytes: sb ? sb.bytes : 0
        })

        const blockText = await evaluate(
          `(() => { const scope = ${scopeJs('host')}; const h = Array.from(scope.querySelectorAll('h3')).find((x) => (x.textContent || '').includes('事件汇总')); if (!h) return ''; const box = h.closest('.editor') || h.parentElement; return box ? (box.innerText || '').slice(0, 1200) : ''; })()`
        )
        report.summaryBlockText = String(blockText || '')
      }
    }

    /* E45：末张后探针（组内几何变化可见：屏幕/工作区在取证中途切换时，首张与末张的期望 PNG 会不同） */
    const afterProbe = await probeGeometry('after')
    if (!Array.isArray(report.geometryProbes)) report.geometryProbes = []
    if (afterProbe.raw) {
      try {
        report.geometryProbes.push({ label: 'after', at: afterProbe.at, probe: JSON.parse(afterProbe.raw) })
      } catch {
        /* 解析失败：忽略本次探针 */
      }
    }
    /* E95：末张后清除视口覆盖（复原宿主真实视口；取证期内的覆盖态已由 before/after 探针记录） */
    if (clearViewport) {
      const cleared = await clearViewport()
      report.viewportOverrideCleared = cleared
    }
  } catch (e) {
    report.error = '截图阶段失败：' + String((e && e.stack) || e)
  }

  /* ---- 5. 判据 ---- */
  const mainKeys = new Set(PAGES.map((p) => p.key))
  const mainShots = report.shots.filter((s) => mainKeys.has(s.key))
  const extraShots = report.shots.filter((s) => !mainKeys.has(s.key))
  const ok =
    !report.error &&
    report.shots.length === EXPECTED_SHOTS &&
    mainShots.every(
      (s) => s.clicked === true && s.active === true && s.bytes > 1000 && s.replacementChars === 0
    ) &&
    extraShots.every((s) => s.clicked === true && s.bytes > 1000 && s.replacementChars === 0)
  report.ok = ok
  report.shotCount = report.shots.length
  report.expectedShotCount = EXPECTED_SHOTS
  return report
}

/* ================= CLI ================= */

function parseArgs(argv) {
  const out = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--')) {
      const key = a.slice(2)
      const next = argv[i + 1]
      if (next !== undefined && !next.startsWith('--')) {
        out[key] = next
        i++
      } else {
        out[key] = true
      }
    }
  }
  return out
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const report = await runPageShots({
    port: Number(args.port || 9415),
    primePort: Number(args['prime-port'] || 9414),
    outDir: args.out,
    userDataDir: args.userdata,
    downloadsDir: args.downloads,
    desktopName: args.desktop,
    exePath: args.exe,
    skipPrime: Boolean(args['skip-prime']),
    skipFixture: Boolean(args['skip-fixture'])
  })
  const file = path.join(report.outDir, 'e35-pageshots.json')
  fs.writeFileSync(file, JSON.stringify(report, null, 2), 'utf8')
  console.log(JSON.stringify(report, null, 2))
  console.log('报告已落盘：' + file)
  if (!report.ok) process.exitCode = 1
}

if (require.main === module) {
  main()
    .then(() => {
      killInstance()
      process.exit(process.exitCode || 0)
    })
    .catch((err) => {
      killInstance()
      console.error(String((err && err.stack) || err))
      process.exit(1)
    })
}

module.exports = { PAGES, EXPECTED_SHOTS, runPageShots }

/**
 * CDP 渲染视口覆盖（E95）。
 *
 * 背景：几何家族（PNG 宽 2520–2522 × 高 1355–1577）原先只能靠**改显示模式**去够新格，
 * 而显示模式一旦改了就还原不回来（E93 实战失败矩阵见
 * `docs/ecommerce-integration/ec-94-display-mode-sop.md` §四）⇒ 本模块给出
 * **零显示模式改动**的替代路径：用页面级 CDP `Emulation.setDeviceMetricsOverride`
 * 覆盖**渲染视口**，让截图落到指定像素格。
 *
 * 为什么不用「真改 OS 窗口外框」（探针实测结论，见 `docs/ecommerce-integration/ec-95-report.md` §三）：
 *   ① 页面级 CDP 会话**没有** `Browser` 域（`-32601 'Browser.getWindowForTarget' wasn't found`）；
 *   ② 浏览器级会话（`/json/version` 的 ws）**同样没有** `Browser.getWindowForTarget`
 *      （本仓 Electron 45.2.1 / Chrome 156 未实现该方法）
 *      ⇒ 不改产品代码就真改窗口外框这条路走不通。
 *
 * 已知副作用（必须随结论一起说清）：
 *   - 覆盖只改**渲染视口**，OS 窗口外框不动（`outerWidth/outerHeight` 保持原值）⇒ 零窗口副作用；
 *   - 覆盖期间 `screen.availWidth/availHeight` 会被 CDP 改成整屏高度（本机 867 → 915），
 *     因为 `avail*` 无法通过该接口指定 ⇒ 覆盖档下探针读到的「工作区」**不等于真实桌面工作区**；
 *     **E98 起已在覆盖生效前记录真实桌面工作区**（`applyViewportOverride` 返回的
 *     `preOverrideScreen`）⇒ 报告可同时给出「覆盖档读数」与「真实桌面工作区」两个值；
 *   - `Emulation.clearDeviceMetricsOverride` 可完全复原（实测复原到 2522×1518）。
 *
 * 口径：
 *   - PNG 像素 = `round(视口 CSS × DPR)`（**E111 起**：运行时实测取整是 round；
 *     原按 `ceil` 建模 ⇒ 多判出 32 个「打不出的幻影高度」、漏判 32 个真能打的高度；
 *     与 e36 的 E44 几何探针同一口径）；
 *   - 目标 PNG 尺寸不一定在该 DPR 下可达（如 DPR 1.75 时 PNG 高 2500 无整数视口可得）
 *     ⇒ `planViewports` 只给出**可达区间**内的候选，不可达时如实报 `reachable:false`；
 *   - 落地与否以**真实截图的 PNG 像素**为准（不靠公式自证）。
 */

'use strict'

/** 覆盖后等待渲染稳定的时间（ms） */
const DEFAULT_SETTLE_MS = 1000
/** 最多试几组候选（候选 = 可达区间内的整数视口组合） */
const DEFAULT_MAX_ATTEMPTS = 4
/** 视口下限（太小 ⇒ 页面布局退化） */
const MIN_VIEWPORT = { w: 320, h: 240 }
/** 视口上限（防呆） */
const MAX_VIEWPORT = { w: 6000, h: 4000 }

/**
 * 解析目标 PNG 尺寸：`"2520x1558"` / `"2520X1558"` / `"2520*1558"` → `{w:2520,h:1558}`。
 *
 * @param {string|number|object|null} text
 * @returns {{w:number,h:number}|null} 非法输入 ⇒ null
 */
function parseTargetPng(text) {
  if (text === null || text === undefined) return null
  if (typeof text === 'object') {
    const w = Number(text.w)
    const h = Number(text.h)
    if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) return { w, h }
    return null
  }
  const m = /^\s*(\d{2,5})\s*[x×X*]\s*(\d{2,5})\s*$/.exec(String(text))
  if (!m) return null
  const w = Number(m[1])
  const h = Number(m[2])
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null
  return { w, h }
}

/**
 * 给定目标 PNG 尺寸与 DPR，算出**可达**的视口 CSS 候选（整数）。
 *
 * 推导（**E111 修正**）：运行时实测 PNG 像素 = `round(视口 CSS × DPR)`
 * （E110 用 8 个实测点拟合：ceil 不符 1/8、floor 不符 5/8、round 不符 0/8）
 * ⇒ `round(v × d) = T` ⟺ `T − 0.5 ≤ v × d < T + 0.5`
 * ⇒ `(T−0.5)/d ≤ v < (T+0.5)/d`
 * ⇒ 整数 v ∈ `[ceil((T−0.5)/d) … ceil((T+0.5)/d) − 1]`。
 * 两侧各放宽 1 档后逐个用 `Math.round(v × d) === T` 精确复核（防浮点误差），
 * 复核不过的直接剔除 ⇒ 返回的候选**一定**能落到目标 PNG 像素。
 * 区间为空 ⇒ 该尺寸在本 DPR 下**不可达**（如实报不可达，不硬凑）。
 *
 * @param {{w:number,h:number}} targetPng
 * @param {number} dpr
 * @returns {{ws:number[],hs:number[],reachable:boolean,reason:string}}
 */
function planViewports(targetPng, dpr) {
  const d = Number(dpr) > 0 ? Number(dpr) : 1
  const t = targetPng && Number(targetPng.w) > 0 && Number(targetPng.h) > 0 ? targetPng : null
  if (!t) return { ws: [], hs: [], reachable: false, reason: '目标 PNG 尺寸非法' }
  const pick = (T) => {
    const lo = Math.ceil((T - 0.5) / d) - 1
    const hi = Math.ceil((T + 0.5) / d)
    const out = []
    for (let v = hi; v >= lo; v--) {
      if (v < MIN_VIEWPORT.w || v > MAX_VIEWPORT.w) continue
      if (Math.round(v * d) !== T) continue
      out.push(v)
    }
    return out
  }
  const ws = pick(t.w)
  const hs = pick(t.h)
  if (!ws.length || !hs.length) {
    return {
      ws,
      hs,
      reachable: false,
      reason: '目标 PNG ' + t.w + '×' + t.h + ' 在 DPR ' + d + ' 下无整数视口可达（可达宽 ' +
        (ws.length ? ws.join('/') : '无') + ' · 可达高 ' + (hs.length ? hs.join('/') : '无') + '）'
    }
  }
  return { ws, hs, reachable: true, reason: '' }
}

/**
 * 读 PNG 的 IHDR 宽高（字节 16–19 / 20–23，大端 uint32）。
 *
 * @param {Buffer} buf
 * @returns {{width:number,height:number}}
 */
function pngSize(buf) {
  try {
    if (!buf || buf.length < 24) return { width: 0, height: 0 }
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  } catch {
    return { width: 0, height: 0 }
  }
}

/**
 * 组装候选组合（宽候选 × 高候选，宽高各取靠前的若干个）。
 *
 * @param {{ws:number[],hs:number[]}} plan
 * @param {number} [limit]
 * @returns {{w:number,h:number}[]}
 */
function combineCandidates(plan, limit) {
  const n = Math.max(1, Number(limit) || 1)
  const out = []
  for (const w of plan.ws) {
    for (const h of plan.hs) {
      out.push({ w, h })
      if (out.length >= n) return out
    }
  }
  return out
}

/**
 * 量一次视口（渲染侧）。
 *
 * @param {{evaluate:Function}} c CDP client
 * @returns {Promise<{w:number,h:number,dpr:number}>}
 */
async function measureViewport(c) {
  const raw = await c.evaluate(
    '(() => { const vv = window.visualViewport; return { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio, vvW: vv ? vv.width : 0, vvH: vv ? vv.height : 0 }; })()',
    20000
  )
  let v = raw
  if (typeof v === 'string') {
    try {
      v = JSON.parse(v)
    } catch {
      v = null
    }
  }
  if (!v || typeof v !== 'object') return { w: 0, h: 0, dpr: 0 }
  return { w: Number(v.w) || 0, h: Number(v.h) || 0, dpr: Number(v.dpr) || 0 }
}

/**
 * 量一次屏幕信息（渲染侧）：`screen.width/height` + `availWidth/availHeight/availLeft/availTop`。
 *
 * E98：覆盖生效后 `avail*` 会被 CDP 改成整屏值（`avail*` 无法通过
 * `Emulation.setDeviceMetricsOverride` 指定）⇒ 必须在**覆盖生效前**读一次，
 * 作为「真实桌面工作区」的取值。本函数**不外露**（库导出集合恒 9 项），
 * 只经 `applyViewportOverride` 的返回值 `preOverrideScreen` 对外。
 *
 * @param {{evaluate:Function}} c CDP client
 * @returns {Promise<{w:number,h:number,aw:number,ah:number,al:number,at:number}>}
 */
async function measureScreen(c) {
  let raw = null
  try {
    raw = await c.evaluate(
      '(() => { const s = window.screen || {}; return { w: Number(s.width) || 0, h: Number(s.height) || 0, aw: Number(s.availWidth) || 0, ah: Number(s.availHeight) || 0, al: Number(s.availLeft) || 0, at: Number(s.availTop) || 0 }; })()',
      20000
    )
  } catch {
    raw = null
  }
  let v = raw
  if (typeof v === 'string') {
    try {
      v = JSON.parse(v)
    } catch {
      v = null
    }
  }
  if (!v || typeof v !== 'object') return { w: 0, h: 0, aw: 0, ah: 0, al: 0, at: 0 }
  return {
    w: Number(v.w) || 0,
    h: Number(v.h) || 0,
    aw: Number(v.aw) || 0,
    ah: Number(v.ah) || 0,
    al: Number(v.al) || 0,
    at: Number(v.at) || 0
  }
}

/**
 * 应用视口覆盖并**用真实截图**校验落地尺寸。
 *
 * @param {object} opts
 * @param {{evaluate:Function,send:Function}} opts.c CDP client
 * @param {{w:number,h:number}} opts.targetPng 目标 PNG 像素尺寸
 * @param {number} [opts.settleMs]
 * @param {number} [opts.maxAttempts]
 * @returns {Promise<object>} 结果对象（写进报告）
 */
async function applyViewportOverride(opts) {
  const o = opts || {}
  const c = o.c
  const targetPng = parseTargetPng(o.targetPng)
  const settleMs = Number(o.settleMs) > 0 ? Number(o.settleMs) : DEFAULT_SETTLE_MS
  const maxAttempts = Number(o.maxAttempts) > 0 ? Number(o.maxAttempts) : DEFAULT_MAX_ATTEMPTS
  const result = {
    ok: false,
    exact: false,
    targetPng: targetPng || null,
    dpr: 0,
    viewport: null,
    measuredViewport: null,
    achievedPng: null,
    attempts: [],
    candidates: [],
    dontSetVisibleSize: null,
    preOverrideScreen: null,
    error: ''
  }
  if (!c || typeof c.send !== 'function') {
    result.error = '缺少 CDP client'
    return result
  }
  if (!targetPng) {
    result.error = '目标 PNG 尺寸非法'
    return result
  }

  const before = await measureViewport(c)
  result.dpr = before.dpr || 0
  result.measuredViewport = before
  /* E98：覆盖生效前先读一次真实屏幕/工作区（覆盖后 `avail*` 会被 CDP 改成整屏值） */
  result.preOverrideScreen = await measureScreen(c)
  if (!result.dpr) {
    result.error = '读不到 devicePixelRatio'
    return result
  }

  const plan = planViewports(targetPng, result.dpr)
  result.candidates = plan.ws.map((w) => plan.hs.map((h) => ({ w, h }))).flat()
  if (!plan.reachable) {
    result.error = plan.reason
    return result
  }

  const combos = combineCandidates(plan, maxAttempts)
  // 两种「可见尺寸」设置各试一遍：前者不动 OS 窗口外框，后者让 Chromium 同步改窗口。
  const dvsChoices = [true, false]

  for (const combo of combos) {
    for (const dvs of dvsChoices) {
      const setRes = await c.send('Emulation.setDeviceMetricsOverride', {
        width: combo.w,
        height: combo.h,
        deviceScaleFactor: result.dpr,
        mobile: false,
        dontSetVisibleSize: dvs
      })
      if (setRes && setRes.error) {
        result.attempts.push({ viewport: combo, dontSetVisibleSize: dvs, error: JSON.stringify(setRes.error) })
        continue
      }
      await new Promise((r) => setTimeout(r, settleMs))
      const measured = await measureViewport(c)
      let shotPng = { width: 0, height: 0 }
      try {
        const shot = await c.send('Page.captureScreenshot', { format: 'png' })
        const data = shot && shot.result && shot.result.data
        if (data) shotPng = pngSize(Buffer.from(data, 'base64'))
      } catch {
        /* 截图失败 ⇒ 记 0，靠下一组候选 */
      }
      const attempt = {
        viewport: combo,
        dontSetVisibleSize: dvs,
        measuredViewport: { w: measured.w, h: measured.h },
        shotPng
      }
      result.attempts.push(attempt)
      result.viewport = combo
      result.measuredViewport = measured
      result.achievedPng = { w: shotPng.width, h: shotPng.height }
      result.dontSetVisibleSize = dvs
      if (shotPng.width === targetPng.w && shotPng.height === targetPng.h) {
        result.ok = true
        result.exact = true
        return result
      }
    }
  }

  result.error = '所有候选组合都未命中目标 PNG ' + targetPng.w + '×' + targetPng.h +
    '（实测 ' + (result.achievedPng ? result.achievedPng.w + '×' + result.achievedPng.h : '无') + '）'
  return result
}

/**
 * 清除视口覆盖（复原到宿主真实视口）。
 *
 * @param {{send:Function}} c CDP client
 * @returns {Promise<{ok:boolean,error:string}>}
 */
async function clearViewportOverride(c) {
  if (!c || typeof c.send !== 'function') return { ok: false, error: '缺少 CDP client' }
  try {
    const r = await c.send('Emulation.clearDeviceMetricsOverride', {})
    if (r && r.error) return { ok: false, error: JSON.stringify(r.error) }
    return { ok: true, error: '' }
  } catch (e) {
    return { ok: false, error: String((e && e.message) || e) }
  }
}

module.exports = {
  parseTargetPng,
  planViewports,
  combineCandidates,
  pngSize,
  measureViewport,
  applyViewportOverride,
  clearViewportOverride,
  MIN_VIEWPORT,
  MAX_VIEWPORT
}

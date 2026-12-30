/**
 * 目标 PNG 尺寸可达性判定（E102）。
 *
 * 背景：E101 把「可达格清单」做成了常驻只读子命令（`tools/reachable-grid.cjs`），
 * 能回答「这个尺寸在当前 DPR 下可达吗」；但 e36 的 `--target-png` 覆盖档是在
 * **整套取证跑完之后**才由覆盖步 fail-closed 报「覆盖未命中目标 PNG」
 * ⇒ 「这个尺寸根本打不出来」这件事，要等十几分钟取证跑完才知道。
 *
 * 本模块把可达性判定提到**取证之前**：给一个目标 PNG 尺寸，立刻回答
 *   ①「能不能命中」②「对应哪个视口」③「打不出来的话，最近的可达替代是什么」。
 *
 * 口径唯一真源：可达性判定直接调用 `tools/lib/cdp-viewport-override.cjs` 的
 * `planViewports`（PNG 像素 = `round(视口 CSS × DPR)`；目标 T 在 DPR d 下可达
 * ⟺ 存在整数视口 v 满足 `T−0.5 ≤ v × d < T+0.5`）⇒ 本模块**不另立口径**，
 * 视口覆盖库的导出集合恒 9 项不变。
 *
 * 「最近可达替代」（E102 新增能力）：E101 只枚举可达家族，不给出
 * 「打不出来时该改用哪个尺寸」；本模块按 |Δ| 升序给出最近的若干个可达 PNG 尺寸，
 * 且每个候选都**回 `planViewports` 复核**（不越库视口边界）⇒ 不给假替代。
 *
 * 纯函数模块：不读文件、不写文件、不起 Electron、不连夹具、不碰业务目录。
 */

'use strict'

const { planViewports, parseTargetPng } = require('./cdp-viewport-override.cjs')

/** 默认「最近可达替代」条数 */
const DEFAULT_ALT_LIMIT = 4
/** 默认候选视口搜索半径（围绕 `floor(T / DPR)`，两侧各 3 档） */
const DEFAULT_ALT_RADIUS = 3

/* ================= 单维探针 ================= */

/**
 * 单维探针：给定目标像素尺寸与 DPR，返回该维**可达的视口候选**。
 *
 * 走库口径 `planViewports`（把 T 同时当宽高传入 ⇒ 取宽候选即该尺寸的视口候选；
 * 库内 `pick` 对宽高用同一套 MIN/MAX 视口边界，故两维口径完全一致）。
 *
 * @param {number} size 目标 PNG 像素尺寸
 * @param {number} dpr
 * @param {string} [dim] `'w'` | `'h'`（只用于回显）
 * @returns {{dim:string,size:number,reachable:boolean,viewports:number[],reason:string}}
 */
function probeDim(size, dpr, dim) {
  const d = Number(dpr) > 0 ? Number(dpr) : 1
  const T = Number(size)
  const label = dim === 'h' ? 'height' : 'width'
  if (!Number.isFinite(T) || T <= 0) {
    return { dim: label, size: T, reachable: false, viewports: [], reason: '目标尺寸非法' }
  }
  const plan = planViewports({ w: T, h: T }, d)
  const viewports = (plan.ws || []).slice()
  return {
    dim: label,
    size: T,
    reachable: viewports.length > 0,
    viewports,
    reason: viewports.length
      ? ''
      : (plan.reason || ('目标 PNG ' + T + ' 在 DPR ' + d + ' 下无整数视口可达'))
  }
}

/* ================= 最近可达替代 ================= */

/**
 * 单维「最近可达替代」：在 `floor(T / DPR)` 附近找视口，换算成 PNG 尺寸后**回库复核**。
 *
 * 候选视口 v ∈ `[floor(T/d) − radius, floor(T/d) + radius]`，
 * 对应 PNG 尺寸 = `round(v × d)`（**E111 起**：与运行时取整同源；
 * 原用 `ceil` ⇒ 会把根本打不出的尺寸报成「最近可达替代」）；
 * 每个候选回 `planViewports` 复核（越视口边界的剔除）。
 * 排序：`|Δ|` 升序 ⇒ 同距时按 PNG 尺寸升序 ⇒ 取前 N 条。
 *
 * @param {number} size 目标 PNG 像素尺寸
 * @param {number} dpr
 * @param {number} [limit] 最多给几条
 * @param {number} [radius] 视口搜索半径
 * @returns {{png:number,viewport:number,delta:number}[]}
 */
function nearestReachableSizes(size, dpr, limit, radius) {
  const d = Number(dpr) > 0 ? Number(dpr) : 1
  const T = Number(size)
  const n = Math.max(0, Number(limit) || 0)
  if (!Number.isFinite(T) || T <= 0 || n === 0) return []
  const r = Math.max(1, Number(radius) || DEFAULT_ALT_RADIUS)
  const base = Math.floor(T / d)
  const seen = new Set()
  const out = []
  for (let v = base - r; v <= base + r; v++) {
    if (v < 1) continue
    const png = Math.round(v * d)
    if (seen.has(png)) continue
    seen.add(png)
    /* 回库复核：该 PNG 尺寸必须真的可达（库口径 + 视口边界） */
    const check = planViewports({ w: png, h: png }, d)
    if (!(check.ws || []).length) continue
    out.push({ png, viewport: v, delta: Math.abs(png - T) })
  }
  out.sort((a, b) => (a.delta - b.delta) || (a.png - b.png))
  return out.slice(0, n)
}

/**
 * 单维判定：可达性 + 视口候选 + 不可达时的最近可达替代。
 *
 * @param {number} size 目标 PNG 像素尺寸
 * @param {number} dpr
 * @param {number} [altLimit] 最近可达替代条数
 * @param {string} [dim] `'w'` | `'h'`
 * @returns {{dim:string,size:number,reachable:boolean,viewports:number[],alternatives:{png:number,viewport:number,delta:number}[]}}
 */
function dimensionVerdict(size, dpr, altLimit, dim) {
  const probe = probeDim(size, dpr, dim)
  const limit = altLimit === undefined || altLimit === null ? DEFAULT_ALT_LIMIT : Math.max(0, Number(altLimit) || 0)
  const alternatives = probe.reachable ? [] : nearestReachableSizes(probe.size, dpr, limit)
  return {
    dim: probe.dim,
    size: probe.size,
    reachable: probe.reachable,
    viewports: probe.viewports,
    alternatives
  }
}

/* ================= 目标判定 ================= */

/**
 * 目标 PNG 尺寸的可达性判定（含最近可达整格替代）。
 *
 * @param {string|object|null} target 目标（`'2521x1558'` 或 `{w,h}`）
 * @param {number} dpr
 * @param {object} [opts]
 * @param {number} [opts.altLimit] 最近可达替代条数（默认 4）
 * @param {number} [opts.altRadius] 候选视口搜索半径（默认 3）
 * @returns {{
 *   target:{w:number,h:number}|null,
 *   dpr:number,
 *   reachable:boolean,
 *   viewport:{w:number,h:number}|null,
 *   png:{w:number,h:number}|null,
 *   width:object|null,
 *   height:object|null,
 *   alternatives:{w:number,h:number}[],
 *   reason:string
 * }}
 */
function judgeTargetReachability(target, dpr, opts) {
  const o = opts || {}
  const d = Number(dpr) > 0 ? Number(dpr) : 1
  const altLimit = o.altLimit === undefined || o.altLimit === null
    ? DEFAULT_ALT_LIMIT
    : Math.max(0, Number(o.altLimit) || 0)
  const t = parseTargetPng(target)
  const out = {
    target: t ? { w: t.w, h: t.h } : null,
    dpr: d,
    reachable: false,
    viewport: null,
    png: t ? { w: t.w, h: t.h } : null,
    width: null,
    height: null,
    alternatives: [],
    reason: ''
  }
  if (!t) {
    out.reason = '目标 PNG 尺寸非法'
    return out
  }

  const width = dimensionVerdict(t.w, d, altLimit, 'w')
  const height = dimensionVerdict(t.h, d, altLimit, 'h')
  out.width = width
  out.height = height

  if (width.reachable && height.reachable) {
    out.reachable = true
    out.viewport = { w: width.viewports[0], h: height.viewports[0] }
    out.reason = ''
    return out
  }

  /* 不可达：宽高两维分别取「原值（该维可达时）」或「最近可达替代」，再取交叉网格 */
  const wList = width.reachable ? [t.w] : width.alternatives.map((a) => a.png)
  const hList = height.reachable ? [t.h] : height.alternatives.map((a) => a.png)
  const grid = []
  const seen = new Set()
  for (const w of wList) {
    for (const h of hList) {
      const k = w + 'x' + h
      if (seen.has(k)) continue
      seen.add(k)
      grid.push({ w, h, delta: Math.abs(w - t.w) + Math.abs(h - t.h) })
    }
  }
  grid.sort((a, b) => (a.delta - b.delta) || (a.w - b.w) || (a.h - b.h))
  out.alternatives = grid.slice(0, altLimit).map((g) => ({ w: g.w, h: g.h }))

  const bad = []
  if (!width.reachable) bad.push('宽 ' + t.w)
  if (!height.reachable) bad.push('高 ' + t.h)
  out.reason = bad.join(' 与 ') + ' 在 DPR ' + d + ' 下无整数视口可达'
  return out
}

/* ================= 人可读摘要 ================= */

/**
 * 人类可读摘要（报告 / stdout 用）。
 *
 * @param {object} verdict judgeTargetReachability 的返回值
 * @returns {string}
 */
function formatReachability(verdict) {
  const v = verdict || {}
  const L = []
  const t = v.target
  const head = t ? (t.w + '×' + t.h) : '(非法)'
  L.push('目标 PNG ' + head + ' · DPR ' + v.dpr + ' ⇒ ' + (v.reachable ? '可达 ✅' : '不可达 ❌'))
  if (v.width) {
    L.push(
      '  宽 ' + v.width.size + '：' +
      (v.width.reachable ? ('可达（视口 ' + v.width.viewports.join('/') + '）') : '不可达')
    )
  }
  if (v.height) {
    L.push(
      '  高 ' + v.height.size + '：' +
      (v.height.reachable ? ('可达（视口 ' + v.height.viewports.join('/') + '）') : '不可达')
    )
  }
  if (v.reachable && v.viewport) {
    L.push('  对应视口：' + v.viewport.w + '×' + v.viewport.h)
  } else {
    if (v.reason) L.push('  原因：' + v.reason)
    const alts = v.alternatives || []
    L.push(
      '  最近可达替代（PNG 像素）：' +
      (alts.length ? alts.map((a) => a.w + '×' + a.h).join(' · ') : '无')
    )
  }
  return L.join('\n')
}

module.exports = {
  DEFAULT_ALT_LIMIT,
  judgeTargetReachability,
  dimensionVerdict,
  probeDim,
  formatReachability
}

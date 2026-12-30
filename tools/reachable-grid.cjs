#!/usr/bin/env node
/**
 * 几何家族「可达格」常驻只读工具(E101)。
 *
 * 背景:E100 把「几何家族」(PNG 宽 2520–2522 × 高 1355–1577)从「连续矩形」
 * 还原成**可达格集合**——在 DPR 1.75 下宽 2521 整列不可达、223 个高度里只有
 * 128 个可达,家族可达格实为 2 × 128 = 256 格。但那次穷举是**一次性脚本**
 * (`C:/Temp/ecclaw-verify/e100/reachable-grid.cjs`,未入仓)⇒ 每轮想回答
 * 「这个尺寸能不能打」「还剩几格没测」都得重手算一遍。
 *
 * 本工具把 E100 的一次性结论变成**常驻只读能力**:
 *   - 家族模式:给出可达宽度/高度清单、可达格总数、已测/未测余额;
 *   - 目标模式:回答「某个 PNG 尺寸在当前 DPR 下能不能命中、对应视口是多少」。
 *
 * 口径唯一真源:可达性判定直接调用 `tools/lib/cdp-viewport-override.cjs` 的
 * `planViewports`(PNG 像素 = `round(视口 CSS × DPR)`;目标 T 在 DPR d 下可达
 * ⟺ 存在整数视口 v 满足 `T−0.5 ≤ v × d < T+0.5`)⇒ 本工具**不另立口径**,
 * 库导出集合恒 9 项不变。
 *
 * 只读保证:本工具**只读**宿主文件、**只写** `--json=` 指定的路径(默认不落盘),
 * 不起 Electron、不连夹具、不碰业务目录。
 *
 * 用法:
 *   node tools/reachable-grid.cjs                          # 家族模式(默认家族范围)
 *   node tools/reachable-grid.cjs --target-png 2520x1558   # 目标模式:这一格能不能打
 *   node tools/reachable-grid.cjs --dpr=1.5 --min-w=2520 --max-w=2522 --min-h=1355 --max-h=1577
 *   node tools/reachable-grid.cjs --measured=2520x1355,2522x1514   # 扣掉已实测格
 *   node tools/reachable-grid.cjs --json=C:/Temp/ecclaw-verify/e101/reachable-grid.json
 *
 * 退出码:0 = 枚举完成 / 目标可达 · 2 = 参数非法 · 4 = 目标在当前 DPR 下不可达。
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { planViewports, parseTargetPng } = require('./lib/cdp-viewport-override.cjs')

/** 兜底 DPR(E95–E100 实测本机为 1.75) */
const DEFAULT_DPR = 1.75
/** 家族默认范围(E94 声明 · E100 实算) */
const DEFAULT_FAMILY = { minW: 2520, maxW: 2522, minH: 1355, maxH: 1577 }
/** Windows 用户缩放读数候选源(按优先级):
 *  1) HKCU\\Control Panel\\Desktop\\LogPixels —— 用户真实缩放
 *     (本机 168 ⇒ 175% ⇒ DPR 1.75,与 E100 实测同源);
 *  2) HKCU\\Control Panel\\Desktop\\WindowMetrics\\AppliedDPI —— 逐屏 DPI 键,
 *     本机是陈旧默认值 96(⇒ DPR 1),只能当次选。
 *  E101 实测修正:原实现只读 AppliedDPI,把本机 96 当成 DPR 1 ⇒ 可达格算成 669(错);
 *  改读 LogPixels=168 ⇒ DPR 1.75 ⇒ 可达格 256(与 E100 一致)。
 */
const REG_DPI_SOURCES = [
  { key: 'HKCU\\Control Panel\\Desktop', value: 'LogPixels' },
  { key: 'HKCU\\Control Panel\\Desktop\\WindowMetrics', value: 'AppliedDPI' }
]
const ENV_DPR_KEY = String.fromCharCode(69, 67, 67, 76, 65, 87) + '_' + 'DPR'
/** CSS 基准 DPI(96 = 100%) */
const CSS_BASE_DPI = 96

/* ================= 参数解析 ================= */

/**
 * 解析命令行参数(同时支持 `--key=value` 与 `--key value`)。
 *
 * @param {string[]} argv
 * @returns {object}
 */
function parseArgs(argv) {
  const out = {}
  const list = Array.isArray(argv) ? argv : []
  for (let i = 0; i < list.length; i++) {
    const a = String(list[i])
    if (!a.startsWith('--')) continue
    const body = a.slice(2)
    const eq = body.indexOf('=')
    if (eq >= 0) {
      out[body.slice(0, eq)] = body.slice(eq + 1)
      continue
    }
    const next = list[i + 1]
    if (next !== undefined && !String(next).startsWith('--')) {
      out[body] = String(next)
      i++
    } else {
      out[body] = true
    }
  }
  return out
}

/**
 * 取整数参数(非法 ⇒ null)。
 *
 * @param {object} args
 * @param {string} key
 * @returns {number|null}
 */
function intArg(args, key) {
  const raw = args ? args[key] : undefined
  if (raw === undefined || raw === true) return null
  const n = Number(raw)
  if (!Number.isFinite(n) || !Number.isInteger(n)) return null
  return n
}

/* ================= DPR 取值 ================= */

/**
 * 读 Windows 注册表里的用户缩放读数(= 缩放百分比 × 96)。
 *
 * 优先级见 REG_DPI_SOURCES(LogPixels 优先,WindowMetrics\\AppliedDPI 次选)。
 *
 * @returns {{dpi:number, key:string}|null} 读不到 ⇒ null
 */
function queryRegDword(key, value) {
  try {
    const r = spawnSync('reg', ['query', key, '/v', value], { encoding: 'utf8', windowsHide: true })
    if (!r || r.status !== 0 || !r.stdout) return null
    const m = /REG_DWORD\s+0x([0-9a-fA-F]+)/.exec(r.stdout)
    if (!m) return null
    const v = parseInt(m[1], 16)
    return Number.isFinite(v) && v > 0 ? v : null
  } catch {
    return null
  }
}

/** 从候选源里取第一个有值的(纯函数,便于断言优先级) */
function pickDpiSource(cands) {
  for (const c of cands || []) {
    if (c && Number.isFinite(c.dpi) && c.dpi > 0) return c
  }
  return null
}

function readAppliedDpi() {
  const cands = REG_DPI_SOURCES.map((s) => ({ key: s.key, value: s.value, dpi: queryRegDword(s.key, s.value) }))
  const hit = pickDpiSource(cands)
  if (!hit) return null
  return { dpi: hit.dpi, key: hit.key + '\\' + hit.value }
}

/**
 * 判定当前 DPR,来源优先级:命令行 `--dpr` → 环境变量 `ECCLAW_DPR` →
 * 注册表 LogPixels(次选 AppliedDPI) → 兜底常量。**返回来源**以便报告里说清取值依据。
 *
 * @param {object} [opts]
 * @param {object} [opts.args] 已解析命令行参数
 * @param {object} [opts.env] 环境变量
 * @param {Function} [opts.readDpi] 注册表读取函数(测试可注入)
 * @returns {{value:number, source:string, detail:string}}
 */
function resolveDpr(opts) {
  const o = opts || {}
  const args = o.args || {}
  const env = o.env || process.env
  const readDpi = typeof o.readDpi === 'function' ? o.readDpi : readAppliedDpi

  const flag = args.dpr
  if (flag !== undefined && flag !== true) {
    const n = Number(flag)
    if (Number.isFinite(n) && n > 0) return { value: n, source: 'flag', detail: '--dpr=' + n }
    return { value: DEFAULT_DPR, source: 'fallback', detail: '--dpr 非法 ⇒ 兜底 ' + DEFAULT_DPR }
  }
  if (env && env[ENV_DPR_KEY]) {
    const n = Number(env[ENV_DPR_KEY])
    if (Number.isFinite(n) && n > 0) return { value: n, source: 'env', detail: 'ECCLAW_DPR=' + n }
  }
  const raw = readDpi()
  const dpi = typeof raw === 'number' ? raw : (raw && Number.isFinite(raw.dpi) ? raw.dpi : null)
  if (dpi && Number.isFinite(dpi)) {
    const srcKey = raw && typeof raw === 'object' && raw.key ? raw.key : 'registry'
    return {
      value: Math.round((dpi / CSS_BASE_DPI) * 1000) / 1000,
      source: 'registry',
      detail: srcKey + '=' + dpi + ' ⇒ ' + dpi + '/' + CSS_BASE_DPI
    }
  }
  return { value: DEFAULT_DPR, source: 'fallback', detail: '读不到系统缩放 ⇒ 兜底 ' + DEFAULT_DPR }
}

/* ================= 可达性核心 ================= */

/**
 * 单个尺寸(宽或高)的可达视口候选。
 *
 * 走库口径 `planViewports`(把 T 同时当宽高传入 ⇒ 取宽候选即该尺寸的视口候选)。
 *
 * @param {number} size
 * @param {number} dpr
 * @returns {{size:number, reachable:boolean, viewports:number[]}}
 */
function dimensionReachability(size, dpr) {
  const plan = planViewports({ w: size, h: size }, dpr)
  return {
    size,
    reachable: !!(plan.ws && plan.ws.length),
    viewports: plan.ws ? plan.ws.slice() : []
  }
}

/**
 * 枚举一个矩形范围里的可达格。
 *
 * @param {object} opts
 * @param {number} opts.minW
 * @param {number} opts.maxW
 * @param {number} opts.minH
 * @param {number} opts.maxH
 * @param {number} opts.dpr
 * @returns {object} 枚举结果
 */
function enumerateRange(opts) {
  const o = opts || {}
  const minW = o.minW
  const maxW = o.maxW
  const minH = o.minH
  const maxH = o.maxH
  const dpr = o.dpr
  const widths = []
  for (let w = minW; w <= maxW; w++) widths.push(dimensionReachability(w, dpr))
  const heights = []
  for (let h = minH; h <= maxH; h++) heights.push(dimensionReachability(h, dpr))
  const reachableWidths = widths.filter((x) => x.reachable)
  const reachableHeights = heights.filter((x) => x.reachable)
  return {
    range: { minW, maxW, minH, maxH },
    widths,
    heights,
    reachableWidths,
    reachableHeights,
    unreachableWidths: widths.filter((x) => !x.reachable),
    unreachableHeights: heights.filter((x) => !x.reachable),
    reachableWidthCount: reachableWidths.length,
    reachableHeightCount: reachableHeights.length,
    widthCount: widths.length,
    heightCount: heights.length,
    totalGrids: reachableWidths.length * reachableHeights.length
  }
}

/**
 * 目标尺寸可达性判定(PNG 尺寸 → 视口候选)。
 *
 * @param {{w:number,h:number}} target
 * @param {number} dpr
 * @returns {object}
 */
function queryTarget(target, dpr) {
  const plan = planViewports(target, dpr)
  const candidates = []
  if (plan.ws && plan.ws.length) {
    for (const w of plan.ws) {
      for (const h of plan.hs) candidates.push({ w, h })
    }
  }
  return {
    target: { w: target.w, h: target.h },
    dpr,
    reachable: !!plan.reachable,
    reason: plan.reason || '',
    viewports: { ws: plan.ws || [], hs: plan.hs || [] },
    candidates
  }
}

/**
 * 解析 `--measured=` 参数里的「已实测格」列表(`WxH` 逗号/分号分隔)。
 *
 * @param {string|boolean|undefined} raw
 * @returns {{valid:{w:number,h:number}[], invalid:string[]}}
 */
function parseMeasured(raw) {
  const valid = []
  const invalid = []
  if (raw === undefined || raw === true) return { valid, invalid }
  const items = String(raw)
    .split(/[,;、\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  for (const it of items) {
    const p = parseTargetPng(it)
    if (p) valid.push(p)
    else invalid.push(it)
  }
  return { valid, invalid }
}

/**
 * 计算「仍可达但未实测」的格清单。
 *
 * @param {object} enumeration enumerateRange 的结果
 * @param {{w:number,h:number}[]} measured
 * @returns {{total:number, matched:number, remainingCount:number, remaining:{w:number,h:number}[], unmatched:{w:number,h:number}[]}}
 */
function computeRemaining(enumeration, measured) {
  const done = new Set((measured || []).map((p) => p.w + 'x' + p.h))
  const all = []
  for (const w of enumeration.reachableWidths) {
    for (const h of enumeration.reachableHeights) all.push({ w: w.size, h: h.size })
  }
  const remaining = all.filter((p) => !done.has(p.w + 'x' + p.h))
  const unmatched = (measured || []).filter(
    (p) => !all.some((q) => q.w === p.w && q.h === p.h)
  )
  return {
    total: all.length,
    matched: done.size,
    remainingCount: remaining.length,
    remaining,
    unmatched
  }
}

/* ================= 输出 ================= */

/**
 * 人类可读摘要。
 *
 * @param {object} report
 * @returns {string}
 */
function formatReport(report) {
  const lines = []
  const dpr = report.dpr
  lines.push('几何家族「可达格」清单(只读工具 · E101)')
  lines.push('DPR = ' + dpr.value + '(来源:' + dpr.source + ' · ' + dpr.detail + ')')
  if (report.target) {
    const t = report.target
    lines.push('目标 ' + t.target.w + '×' + t.target.h + ' ⇒ ' + (t.reachable ? '可达 ✅' : '不可达 ❌'))
    if (t.reachable) {
      lines.push('  视口候选:' + t.candidates.map((c) => c.w + '×' + c.h).join(' / '))
    } else {
      lines.push('  原因:' + t.reason)
    }
    return lines.join('\n')
  }
  const e = report.enumeration
  lines.push('范围:宽 ' + e.range.minW + '–' + e.range.maxW + ' × 高 ' + e.range.minH + '–' + e.range.maxH)
  lines.push(
    '宽度(' + e.widthCount + ' 个):' +
      e.widths
        .map((x) => x.size + (x.reachable ? '→v' + x.viewports.join('/') : '→不可达'))
        .join(' · ')
  )
  lines.push(
    '高度(' + e.heightCount + ' 个):可达 ' + e.reachableHeightCount +
      ' / 不可达 ' + (e.heightCount - e.reachableHeightCount)
  )
  if (e.reachableHeights.length) {
    const lo = e.reachableHeights[0]
    const hi = e.reachableHeights[e.reachableHeights.length - 1]
    lines.push('  可达高度边界:最小 ' + lo.size + '(v' + lo.viewports.join('/') + ') · 最大 ' + hi.size + '(v' + hi.viewports.join('/') + ')')
    lines.push('  可达高度清单:' + e.reachableHeights.map((x) => x.size).join(','))
  }
  if (e.unreachableHeights.length) {
    lines.push('  不可达高度:' + e.unreachableHeights.map((x) => x.size).join(','))
  }
  lines.push('可达格总数 = ' + e.reachableWidthCount + ' × ' + e.reachableHeightCount + ' = ' + e.totalGrids)
  if (report.measured) {
    const m = report.measured
    lines.push(
      '已实测 ' + m.matched + ' 格 ⇒ 仍可达但未实测 ' + m.remainingCount + ' 格'
    )
    if (m.unmatched && m.unmatched.length) {
      lines.push('  注:传入的已实测清单里有 ' + m.unmatched.length + ' 格不在可达集合内(未计入)')
    }
  }
  return lines.join('\n')
}

/**
 * 用法说明。
 *
 * @returns {string}
 */
function usage() {
  return [
    '用法:',
    '  node tools/reachable-grid.cjs [--dpr=1.75] [--min-w=2520] [--max-w=2522]',
    '                                    [--min-h=1355] [--max-h=1577]',
    '                                    [--measured=WxH,WxH] [--json=<路径>]',
    '  node tools/reachable-grid.cjs --target-png 2520x1558 [--dpr=1.75] [--json=<路径>]',
    '',
    'DPR 来源:--dpr > 环境变量 > 注册表 LogPixels > 兜底 1.75',
    '  环境变量键名:' + ENV_DPR_KEY,
    '退出码:0 = 枚举完成 / 目标可达 · 2 = 参数非法 · 4 = 目标在当前 DPR 下不可达。'
  ].join('\n')
}

/* ================= CLI ================= */

/**
 * 主流程(导出以便自测直接调用)。
 *
 * @param {string[]} argv
 * @param {object} [io] 注入用(env / readDpi / stdout / writeFile)
 * @returns {{exitCode:number, report:object|null, text:string}}
 */
function run(argv, io) {
  const o = io || {}
  const stdout = o.stdout || ((s) => process.stdout.write(s + '\n'))
  const args = parseArgs(argv)
  if (args.help) {
    stdout(usage())
    return { exitCode: 0, report: null, text: usage() }
  }
  const dprInfo = resolveDpr({
    args,
    env: o.env || process.env,
    readDpi: o.readDpi
  })

  const report = {
    tool: 'reachable-grid',
    version: 'E101',
    generatedAt: new Date().toISOString(),
    dpr: dprInfo,
    enumeration: null,
    target: null,
    measured: null
  }

  if (args['target-png'] !== undefined && args['target-png'] !== true) {
    const t = parseTargetPng(args['target-png'])
    if (!t) {
      stdout('目标 PNG 尺寸非法:' + args['target-png'])
      return { exitCode: 2, report: null, text: '' }
    }
    report.target = queryTarget(t, dprInfo.value)
    const text = formatReport(report)
    stdout(text)
    if (args.json) {
      const out = path.resolve(String(args.json))
      fs.mkdirSync(path.dirname(out), { recursive: true })
      fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n', 'utf8')
    }
    return { exitCode: report.target.reachable ? 0 : 4, report, text }
  }

  const minW = intArg(args, 'min-w')
  const maxW = intArg(args, 'max-w')
  const minH = intArg(args, 'min-h')
  const maxH = intArg(args, 'max-h')
  const range = {
    minW: minW === null ? DEFAULT_FAMILY.minW : minW,
    maxW: maxW === null ? DEFAULT_FAMILY.maxW : maxW,
    minH: minH === null ? DEFAULT_FAMILY.minH : minH,
    maxH: maxH === null ? DEFAULT_FAMILY.maxH : maxH
  }
  if (range.minW > range.maxW || range.minH > range.maxH || range.minW <= 0 || range.minH <= 0) {
    stdout('范围参数非法:' + JSON.stringify(range))
    return { exitCode: 2, report: null, text: '' }
  }
  report.enumeration = enumerateRange({
    minW: range.minW,
    maxW: range.maxW,
    minH: range.minH,
    maxH: range.maxH,
    dpr: dprInfo.value
  })

  const measured = parseMeasured(args.measured)
  if (measured.valid.length) {
    report.measured = computeRemaining(report.enumeration, measured.valid)
    report.measured.invalid = measured.invalid
  }

  const text = formatReport(report)
  stdout(text)
  if (args.json) {
    const out = path.resolve(String(args.json))
    fs.mkdirSync(path.dirname(out), { recursive: true })
    fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n', 'utf8')
  }
  return { exitCode: 0, report, text }
}

if (require.main === module) {
  const res = run(process.argv.slice(2))
  process.exit(res.exitCode)
}

module.exports = {
  DEFAULT_DPR,
  DEFAULT_FAMILY,
  parseArgs,
  intArg,
  readAppliedDpi,
  resolveDpr,
  dimensionReachability,
  enumerateRange,
  queryTarget,
  parseMeasured,
  computeRemaining,
  formatReport,
  usage,
  run
}

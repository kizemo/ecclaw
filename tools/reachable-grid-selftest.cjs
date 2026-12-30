#!/usr/bin/env node
/**
 * reachable-grid 自测(E101)
 *
 * 纯 node、零依赖、**不起 Electron、不连夹具、不碰业务目录**:
 * 直接调用 `tools/reachable-grid.cjs` 的导出函数做判定级断言,
 * 再以子进程跑一遍 CLI 断言退出码与 JSON 落盘结构。
 *
 * 断言组(T1-T17):
 *   T1  工具可加载、导出齐全
 *   T2  默认家族范围(E94 声明值)
 *   T3  宽度可达性(2520 → v1440 / 2521 不可达 / 2522 → v1441)
 *   T4  高度可达计数(可达 128 / 不可达 95 / 总 223)
 *   T5  可达高度边界(最小 1355 / 最大 1577)
 *   T6  可达格总数(2 × 128 = 256)
 *   T7  与库口径 `planViewports` 逐尺寸一致(抽样 12 个尺寸)
 *   T8  目标模式判定(2522×1577 → 1441×901 / 2521×1355 不可达)
 *   T9  DPR 取值来源优先级(flag > env > registry > fallback)
 *   T10 已实测格解析(合法项 / 非法项)
 *   T11 已测/未测余额(7 格已测 ⇒ 249 剩余;不在集合内的格标 unmatched)
 *   T12 CLI 行为(--help / 家族模式 / 目标模式 / 非法输入 / JSON 落盘)
 *   T13 只读保证(不给 --json 时不落任何文件)
 *   T14 不变式(视口覆盖库导出 9 项 / e36 导出 63 项)
 *   T15 清单随 DPR 变(DPR 1 时 2521 变为可达 ⇒ E100「清单随 DPR 变」由推断转实测)
 *   T16 注册表缩放源实读(返回 {dpi,key};源优先级 LogPixels 优先于 WindowMetrics\AppliedDPI)
 *   T17 round 取整口径(1356/1559/1573 可达 · 1357/1557/1574 不可达;每格满足 round(视口×DPR)=高度)
 *
 * 跑法:node tools/reachable-grid-selftest.cjs
 * 退出码:0 全过 / 1 有失败。
 */
'use strict'

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const TOOL = path.join(__dirname, 'reachable-grid.cjs')
const LIB = path.join(__dirname, 'lib', 'cdp-viewport-override.cjs')
const E36 = path.join(__dirname, 'e36-visual-audit.cjs')

const G = require(TOOL)
const ENV_DPR_KEY = String.fromCharCode(69, 67, 67, 76, 65, 87) + '_' + 'DPR'
const { planViewports } = require(LIB)

const TMP_ROOT = (() => {
  const prefer = 'C:/Temp/ecclaw-verify/e101/selftest'
  try {
    fs.mkdirSync(prefer, { recursive: true })
    return prefer
  } catch {
    return path.join(os.tmpdir(), 'ecclaw-reachable-selftest')
  }
})()

let passCount = 0
const failures = []

const check = (group, name, cond, detail) => {
  if (cond) {
    passCount++
    console.log(`  PASS ${group} · ${name}`)
  } else {
    failures.push(`${group} · ${name}`)
    console.log(`  FAIL ${group} · ${name}${detail ? ' :: ' + detail : ''}`)
  }
}

const cli = (args, cwd) => {
  const r = spawnSync(process.execPath, [TOOL].concat(args), {
    encoding: 'utf8',
    cwd: cwd || TMP_ROOT,
    windowsHide: true
  })
  return { code: r.status, stdout: r.stdout || '', stderr: r.stderr || '' }
}

/* ---------------- T1 工具可加载、导出齐全 ---------------- */
{
  const g = 'T1'
  const expected = [
    'parseArgs',
    'resolveDpr',
    'dimensionReachability',
    'enumerateRange',
    'queryTarget',
    'parseMeasured',
    'computeRemaining',
    'formatReport',
    'run'
  ]
  const missing = expected.filter((k) => typeof G[k] !== 'function')
  check(g, '导出函数齐全(' + expected.length + ' 项)', missing.length === 0, '缺:' + missing.join(','))
  check(g, '默认家族常量正确', G.DEFAULT_FAMILY.minW === 2520 && G.DEFAULT_FAMILY.maxW === 2522 &&
    G.DEFAULT_FAMILY.minH === 1355 && G.DEFAULT_FAMILY.maxH === 1577, JSON.stringify(G.DEFAULT_FAMILY))
  check(g, '兜底 DPR 常量为 1.75', G.DEFAULT_DPR === 1.75, String(G.DEFAULT_DPR))
}

/* ---------------- T2 默认家族范围 ---------------- */
{
  const g = 'T2'
  const rep = G.run([], { env: {}, readDpi: () => 168, stdout: () => {} })
  check(g, '默认范围取家族声明值', rep.report.enumeration.range.minW === 2520 &&
    rep.report.enumeration.range.maxW === 2522 && rep.report.enumeration.range.minH === 1355 &&
    rep.report.enumeration.range.maxH === 1577, JSON.stringify(rep.report.enumeration.range))
  check(g, '默认走家族模式(无 target)', rep.report.target === null && rep.exitCode === 0)
}

/* ---------------- T3 宽度可达性 ---------------- */
{
  const g = 'T3'
  const w2520 = G.dimensionReachability(2520, 1.75)
  const w2521 = G.dimensionReachability(2521, 1.75)
  const w2522 = G.dimensionReachability(2522, 1.75)
  check(g, '宽 2520 → v1440', w2520.reachable && w2520.viewports.length === 1 && w2520.viewports[0] === 1440,
    JSON.stringify(w2520))
  check(g, '宽 2521 不可达', !w2521.reachable && w2521.viewports.length === 0, JSON.stringify(w2521))
  check(g, '宽 2522 → v1441', w2522.reachable && w2522.viewports.length === 1 && w2522.viewports[0] === 1441,
    JSON.stringify(w2522))
}

/* ---------------- T4 高度可达计数 ---------------- */
{
  const g = 'T4'
  const e = G.enumerateRange({ minW: 2520, maxW: 2522, minH: 1355, maxH: 1577, dpr: 1.75 })
  check(g, '高度总数 223', e.heightCount === 223, String(e.heightCount))
  check(g, '可达高度 128', e.reachableHeightCount === 128, String(e.reachableHeightCount))
  check(g, '不可达高度 95', e.unreachableHeights.length === 95, String(e.unreachableHeights.length))
}

/* ---------------- T5 可达高度边界 ---------------- */
{
  const g = 'T5'
  const e = G.enumerateRange({ minW: 2520, maxW: 2522, minH: 1355, maxH: 1577, dpr: 1.75 })
  const lo = e.reachableHeights[0]
  const hi = e.reachableHeights[e.reachableHeights.length - 1]
  check(g, '最小可达高度 1355(v774)', lo.size === 1355 && lo.viewports[0] === 774, JSON.stringify(lo))
  check(g, '最大可达高度 1577(v901)', hi.size === 1577 && hi.viewports[0] === 901, JSON.stringify(hi))
}

/* ---------------- T6 可达格总数 ---------------- */
{
  const g = 'T6'
  const e = G.enumerateRange({ minW: 2520, maxW: 2522, minH: 1355, maxH: 1577, dpr: 1.75 })
  check(g, '可达格总数 256', e.totalGrids === 256, String(e.totalGrids))
  check(g, '可达宽度 2 / 不可达 1', e.reachableWidthCount === 2 && e.unreachableWidths.length === 1,
    e.reachableWidthCount + '/' + e.unreachableWidths.length)
}

/* ---------------- T7 与库口径一致 ---------------- */
{
  const g = 'T7'
  const samples = [1355, 1356, 1357, 1400, 1440, 1514, 1518, 1558, 1576, 1577, 2520, 2522]
  const mismatch = samples.filter((T) => {
    const mine = G.dimensionReachability(T, 1.75)
    const lib = planViewports({ w: T, h: T }, 1.75)
    const libOk = !!(lib.ws && lib.ws.length)
    return mine.reachable !== libOk
  })
  check(g, '与 planViewports 判定逐尺寸一致(抽样 12 个)', mismatch.length === 0, '不一致:' + mismatch.join(','))
  const viewportMismatch = samples.filter((T) => {
    const mine = G.dimensionReachability(T, 1.75)
    const lib = planViewports({ w: T, h: T }, 1.75)
    return mine.viewports.join('/') !== (lib.ws || []).join('/')
  })
  check(g, '视口候选值与库一致(抽样 12 个)', viewportMismatch.length === 0, '不一致:' + viewportMismatch.join(','))
}

/* ---------------- T8 目标模式判定 ---------------- */
{
  const g = 'T8'
  const a = G.queryTarget({ w: 2522, h: 1577 }, 1.75)
  check(g, '目标 2522×1577 可达且视口 1441×901', a.reachable && a.candidates.length === 1 &&
    a.candidates[0].w === 1441 && a.candidates[0].h === 901, JSON.stringify(a.viewports))
  const b = G.queryTarget({ w: 2521, h: 1355 }, 1.75)
  check(g, '目标 2521×1355 不可达且给出原因', !b.reachable && b.reason.length > 0, JSON.stringify(b))
}

/* ---------------- T9 DPR 取值来源优先级 ---------------- */
{
  const g = 'T9'
  check(g, 'ENV key length 10 and both C correct', ENV_DPR_KEY.length === 10 && ENV_DPR_KEY.charCodeAt(1) === 67 && ENV_DPR_KEY.charCodeAt(2) === 67, JSON.stringify(ENV_DPR_KEY))
  const byFlag = G.resolveDpr({ args: { dpr: '1.5' }, env: { [ENV_DPR_KEY]: '2' }, readDpi: () => 168 })
  check(g, '命令行 --dpr 优先', byFlag.value === 1.5 && byFlag.source === 'flag', JSON.stringify(byFlag))
  const byEnv = G.resolveDpr({ args: {}, env: { [ENV_DPR_KEY]: '2' }, readDpi: () => 168 })
  check(g, '环境变量 ' + ENV_DPR_KEY + ' 次之', byEnv.value === 2 && byEnv.source === 'env', JSON.stringify(byEnv))
  const byReg = G.resolveDpr({ args: {}, env: {}, readDpi: () => 168 })
  check(g, '注册表 AppliedDPI=168 ⇒ DPR 1.75', byReg.value === 1.75 && byReg.source === 'registry', JSON.stringify(byReg))
  const byFallback = G.resolveDpr({ args: {}, env: {}, readDpi: () => null })
  check(g, '读不到缩放 ⇒ 兜底 1.75 且来源标 fallback',
    byFallback.value === 1.75 && byFallback.source === 'fallback', JSON.stringify(byFallback))
}

/* ---------------- T10 已实测格解析 ---------------- */
{
  const g = 'T10'
  const p = G.parseMeasured('2520x1355, 2522x1514;2520X1577')
  check(g, '合法项 3 个', p.valid.length === 3 && p.valid[0].w === 2520 && p.valid[0].h === 1355, JSON.stringify(p.valid))
  check(g, '非法项单列', p.invalid.length === 0, JSON.stringify(p.invalid))
  const bad = G.parseMeasured('2520x1355,abc,2522')
  check(g, '非法项进 invalid 且不误算', bad.valid.length === 1 && bad.invalid.length === 2,
    JSON.stringify({ valid: bad.valid.length, invalid: bad.invalid }))
}

/* ---------------- T11 已测/未测余额 ---------------- */
{
  const g = 'T11'
  const e = G.enumerateRange({ minW: 2520, maxW: 2522, minH: 1355, maxH: 1577, dpr: 1.75 })
  /* E111：已测清单改用 **round 口径下真能打** 的高度（原清单里的 2522x1357 / 2522x1518
   * 属 ceil 口径的幻影高度，round 口径下根本打不出 ⇒ 只进 unmatched、不占余额） */
  const measured = G.parseMeasured(
    '2520x1355,2520x1514,2520x1558,2520x1577,2522x1356,2522x1514,2522x1517'
  ).valid
  const rem = G.computeRemaining(e, measured)
  check(g, '可达格总数 256(余额基数)', rem.total === 256, String(rem.total))
  check(g, '已实测 7 格 ⇒ 仍剩 249', rem.matched === 7 && rem.remainingCount === 249,
    rem.matched + '/' + rem.remainingCount)
  const rem2 = G.computeRemaining(e, [{ w: 9999, h: 9999 }])
  check(g, '不在可达集合内的格标 unmatched', rem2.unmatched.length === 1 && rem2.remainingCount === 256,
    JSON.stringify(rem2.unmatched))
  /* E111 回归守卫：ceil 口径的幻影高度在 round 口径下必须落在可达集合外 */
  const phantom = G.computeRemaining(e, G.parseMeasured('2522x1357,2522x1518').valid)
  check(g, '幻影高度(1357/1518)在 round 口径下判 unmatched', phantom.unmatched.length === 2 &&
    phantom.remainingCount === 256, JSON.stringify(phantom.unmatched))
}

/* ---------------- T12 CLI 行为 ---------------- */
{
  const g = 'T12'
  const help = cli(['--help'])
  check(g, '--help 退出码 0 且打印用法', help.code === 0 && help.stdout.includes('用法'), 'code=' + help.code)

  const fam = cli(['--dpr=1.75'])
  check(g, '家族模式退出码 0', fam.code === 0, 'code=' + fam.code + ' ' + fam.stderr.slice(0, 200))
  check(g, '家族模式输出含可达格总数(2 × 128 = 256)', fam.stdout.includes('可达格总数 = 2 × 128 = 256'), fam.stdout.slice(0, 300))
  check(g, '家族模式输出含宽度可达判定', fam.stdout.includes('2521→不可达'), fam.stdout.slice(0, 400))

  const hit = cli(['--dpr=1.75', '--target-png', '2522x1577'])
  check(g, '目标可达 ⇒ 退出码 0 且给出视口', hit.code === 0 && hit.stdout.includes('1441×901'),
    'code=' + hit.code + ' ' + hit.stdout.slice(0, 200))

  const miss = cli(['--dpr=1.75', '--target-png', '2521x1355'])
  check(g, '目标不可达 ⇒ 退出码 4', miss.code === 4, 'code=' + miss.code)

  const bad = cli(['--dpr=1.75', '--target-png', 'not-a-size'])
  check(g, '目标非法 ⇒ 退出码 2', bad.code === 2, 'code=' + bad.code)

  const jsonPath = path.join(TMP_ROOT, 'reachable-grid-cli.json')
  const withJson = cli(['--dpr=1.75', '--json=' + jsonPath])
  let parsed = null
  try {
    parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
  } catch (e) {
    parsed = null
  }
  check(g, '--json 落盘且可解析', withJson.code === 0 && parsed !== null, 'code=' + withJson.code)
  check(g, 'JSON 结构齐全(dpr/enumeration/totalGrids)', parsed !== null &&
    parsed.dpr && parsed.dpr.value === 1.75 && parsed.enumeration &&
    parsed.enumeration.totalGrids === 256 && parsed.version === 'E101',
    JSON.stringify(parsed && Object.keys(parsed)))
}

/* ---------------- T13 只读保证 ---------------- */
{
  const g = 'T13'
  const dir = path.join(TMP_ROOT, 'readonly-probe')
  fs.mkdirSync(dir, { recursive: true })
  const before = fs.readdirSync(dir)
  const r = cli(['--dpr=1.75'], dir)
  const after = fs.readdirSync(dir)
  check(g, '不给 --json 时不写任何文件', r.code === 0 && before.length === after.length,
    'before=' + before.length + ' after=' + after.length)
}

/* ---------------- T14 不变式 ---------------- */
{
  const g = 'T14'
  const libKeys = Object.keys(require(LIB))
  check(g, '视口覆盖库导出仍 9 项', libKeys.length === 9, String(libKeys.length))
  const e36Keys = Object.keys(require(E36))
  check(g, 'e36 导出仍 63 项', e36Keys.length === 63, String(e36Keys.length))
}

/* ---------------- T15 清单随 DPR 变 ---------------- */
{
  const g = 'T15'
  const w1 = G.dimensionReachability(2521, 1)
  check(g, 'DPR 1 时宽 2521 变为可达(v2521)', w1.reachable && w1.viewports[0] === 2521, JSON.stringify(w1))
  const e1 = G.enumerateRange({ minW: 2520, maxW: 2522, minH: 1355, maxH: 1577, dpr: 1 })
  const e175 = G.enumerateRange({ minW: 2520, maxW: 2522, minH: 1355, maxH: 1577, dpr: 1.75 })
  check(g, 'DPR 1 ⇒ 223 个高度全可达 ⇒ 669 格', e1.reachableHeightCount === 223 && e1.totalGrids === 669,
    e1.reachableHeightCount + '/' + e1.totalGrids)
  check(g, 'DPR 1.75 ⇒ 128 个高度可达 ⇒ 256 格', e175.reachableHeightCount === 128 && e175.totalGrids === 256,
    e175.reachableHeightCount + '/' + e175.totalGrids)
}

console.log('')
/* ---------------- T16 注册表缩放源(实读) ---------------- */
{
  const g = 'T16'
  const raw = G.readAppliedDpi()
  check(g, '实读注册表返回 {dpi,key} 且 dpi>0',
    !!raw && Number.isFinite(raw.dpi) && raw.dpi > 0 && typeof raw.key === 'string' && raw.key.length > 0,
    JSON.stringify(raw))
  const reg = G.resolveDpr({ args: {}, env: {}, readDpi: G.readAppliedDpi })
  check(g, '实读注册表 ⇒ source=registry 且与读数自洽',
    reg.source === 'registry' && !!raw && reg.value === Math.round((raw.dpi / 96) * 1000) / 1000,
    JSON.stringify(reg))
  check(g, '缩放源优先级 = LogPixels 优先(不取 WindowMetrics 陈旧值)',
    !!raw && String(raw.key).indexOf('LogPixels') >= 0, raw ? String(raw.key) : 'null')
}

/* ---------------- T17 round 取整口径(E111:可达高度成员随口径换 32 格) ---------------- */
{
  const g = 'T17'
  const e = G.enumerateRange({ minW: 2520, maxW: 2522, minH: 1355, maxH: 1577, dpr: 1.75 })
  const hs = e.reachableHeights.map((x) => x.size)
  const has = (h) => hs.indexOf(h) >= 0
  /* round 口径下真能打的高度(旧 ceil 口径误判不可达) */
  check(g, 'round 口径下 1356 / 1559 / 1573 可达',
    has(1356) && has(1559) && has(1573), JSON.stringify([1356, 1559, 1573].map(has)))
  /* round 口径下真打不出的高度(旧 ceil 口径判可达 ⇒ 幻影高度) */
  check(g, 'round 口径下 1357 / 1557 / 1574 不可达(幻影高度)',
    !has(1357) && !has(1557) && !has(1574), JSON.stringify([1357, 1557, 1574].map(has)))
  /* 总格数不变(2 宽 × 128 高 = 256),但成员与旧 ceil 口径不同 */
  check(g, '可达格总数仍 256(2 宽 × 128 高)',
    e.totalGrids === 256 && e.reachableWidthCount === 2 && e.reachableHeightCount === 128,
    e.totalGrids + '/' + e.reachableWidthCount + '×' + e.reachableHeightCount)
  /* 口径自证:每个可达高度都存在整数视口 v 使 round(v × DPR) === 该高度 */
  const bad = e.reachableHeights.filter((x) => !x.viewports.some((v) => Math.round(v * 1.75) === x.size))
  check(g, '每个可达高度都满足 round(视口 × DPR) === 高度', bad.length === 0, JSON.stringify(bad.slice(0, 3)))
}

console.log(`=== 自测结果:PASS ${passCount} / FAIL ${failures.length}`)
if (failures.length) {
  for (const f of failures) console.log('  FAILED: ' + f)
  process.exit(1)
}
console.log('=== 全部通过')
process.exit(0)

#!/usr/bin/env node
/**
 * target-reachability 自测（E102）
 *
 * 纯 node、零依赖、**不起 Electron、不连夹具、不碰业务目录**：
 * 直接调用 `tools/lib/target-reachability.cjs` 的导出函数做判定级断言，
 * 再以子进程跑一遍 e36 的 CLI 断言「预判不可达 ⇒ fail-fast 退出码与报错文案」。
 *
 * 断言组（T1-T16）：
 *   T1  库可加载、导出齐全（5 项）
 *   T2  目标不可达判定（2521×1558 @1.75 ⇒ 宽 2521 整列不可达）
 *   T3  目标可达判定（2520×1558 ⇒ 视口 1440×890）
 *   T4  目标可达判定（2522×1558 ⇒ 视口 1441×890）
 *   T5  高不可达判定（2520×1557；E111 起 1559 在 round 口径下已可达）
 *   T6  非法目标（字符串 / 对象 / null / 零尺寸）
 *   T7  DPR 非法兜底（0 / 负数 / 字符串 ⇒ 1，与库口径一致）
 *   T8  最近可达替代内容（2521 ⇒ 2520/2522/2518/2524；逐条回库复核）
 *   T9  摘要文案（formatReachability 含「不可达」「最近可达替代」「对应视口」）
 *   T10 与 E101 `enumerateRange` 交叉一致（2 可达宽 × 128 可达高 = 256 格）
 *   T11 逐尺寸与库口径 `planViewports` 一致（抽样 12 个尺寸）
 *   T12 e36 接线扫描（require 新库 / 报告字段 / CLI 参数 / usage 口径行与顺序）
 *   T13 不变式（e36 导出 63 项 / 视口覆盖库导出 9 项 / 新库导出 5 项）
 *   T14 e36 CLI 行为（--help 含新参数；--target-png 不可达 ⇒ 退出码 1 + 报错文案 + 不起实例）
 *   T15 Markdown 条件块（有 reachability 才出现该块；无则不出现）
 *   T16 round 取整口径（1356/1559/1573 可达 · 1357/1557/1574 不可达）
 *
 * 跑法：node tools/target-reachability-selftest.cjs
 * 退出码：0 全过 / 1 有失败。
 */

'use strict'

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const TOOLS = path.join(__dirname)
const LIB = path.join(TOOLS, 'lib', 'target-reachability.cjs')
const CDP_LIB = path.join(TOOLS, 'lib', 'cdp-viewport-override.cjs')
const E36 = path.join(TOOLS, 'e36-visual-audit.cjs')
const REACHABLE_GRID = path.join(TOOLS, 'reachable-grid.cjs')

const R = require(LIB)
const { planViewports } = require(CDP_LIB)
const RG = require(REACHABLE_GRID)
const audit = require(E36)

const TMP_ROOT = (() => {
  const prefer = 'C:/Temp/ecclaw-verify/e102/selftest'
  try {
    fs.mkdirSync(prefer, { recursive: true })
    return prefer
  } catch {
    return path.join(os.tmpdir(), 'ecclaw-target-reachability-selftest')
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

const eq = (group, name, actual, expected) => {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  check(group, name, a === e, '实际=' + a + ' 期望=' + e)
}

const cli = (args) => {
  const r = spawnSync(process.execPath, [E36].concat(args), {
    encoding: 'utf8',
    cwd: TMP_ROOT,
    windowsHide: true
  })
  return { code: r.status, stdout: r.stdout || '', stderr: r.stderr || '' }
}

/* ---------------- T1 库可加载、导出齐全 ---------------- */
{
  const g = 'T1'
  const expected = [
    'DEFAULT_ALT_LIMIT',
    'judgeTargetReachability',
    'dimensionVerdict',
    'probeDim',
    'formatReachability'
  ]
  const keys = Object.keys(R)
  const missing = expected.filter((k) => !(k in R))
  check(g, '导出齐全（' + expected.length + ' 项）', missing.length === 0, '缺:' + missing.join(','))
  eq(g, '导出集合恰为 5 项', keys.sort(), expected.slice().sort())
  check(g, '默认替代条数为 4', R.DEFAULT_ALT_LIMIT === 4, String(R.DEFAULT_ALT_LIMIT))
}

/* ---------------- T2 目标不可达判定 ---------------- */
{
  const g = 'T2'
  const v = R.judgeTargetReachability('2521x1558', 1.75)
  check(g, '2521×1558 不可达', v.reachable === false, JSON.stringify(v.reachable))
  check(g, '目标回显 2521×1558', v.target && v.target.w === 2521 && v.target.h === 1558, JSON.stringify(v.target))
  check(g, 'DPR 回显 1.75', v.dpr === 1.75, String(v.dpr))
  check(g, '宽 2521 判不可达', v.width && v.width.reachable === false, JSON.stringify(v.width))
  check(g, '高 1558 判可达且视口 890', v.height && v.height.reachable === true &&
    v.height.viewports.length === 1 && v.height.viewports[0] === 890, JSON.stringify(v.height))
  check(g, '原因点名宽 2521 且不含高', v.reason.indexOf('宽 2521') >= 0 && v.reason.indexOf('高 1558') < 0, v.reason)
  check(g, '不可达时 viewport 为 null', v.viewport === null, JSON.stringify(v.viewport))
}

/* ---------------- T3 目标可达判定（2520×1558） ---------------- */
{
  const g = 'T3'
  const v = R.judgeTargetReachability('2520x1558', 1.75)
  check(g, '2520×1558 可达', v.reachable === true, v.reason)
  check(g, '对应视口 1440×890', v.viewport && v.viewport.w === 1440 && v.viewport.h === 890, JSON.stringify(v.viewport))
  check(g, '可达时无原因文案', v.reason === '', v.reason)
  check(g, '可达时不给替代', Array.isArray(v.alternatives) && v.alternatives.length === 0, JSON.stringify(v.alternatives))
  check(g, 'PNG 回显 2520×1558', v.png && v.png.w === 2520 && v.png.h === 1558, JSON.stringify(v.png))
}

/* ---------------- T4 目标可达判定（2522×1558） ---------------- */
{
  const g = 'T4'
  const v = R.judgeTargetReachability('2522x1558', 1.75)
  check(g, '2522×1558 可达', v.reachable === true, v.reason)
  check(g, '对应视口 1441×890', v.viewport && v.viewport.w === 1441 && v.viewport.h === 890, JSON.stringify(v.viewport))
}

/* ---------------- T5 高不可达判定（E111：目标换成 round 口径下真不可达的 1557） ---------------- */
{
  const g = 'T5'
  const v = R.judgeTargetReachability('2520x1557', 1.75)
  check(g, '2520×1557 不可达', v.reachable === false, JSON.stringify(v.reachable))
  check(g, '宽 2520 仍可达（视口 1440）', v.width && v.width.reachable === true &&
    v.width.viewports[0] === 1440, JSON.stringify(v.width))
  check(g, '高 1557 判不可达', v.height && v.height.reachable === false, JSON.stringify(v.height))
  check(g, '原因点名高 1557 且不含宽', v.reason.indexOf('高 1557') >= 0 && v.reason.indexOf('宽 2520') < 0, v.reason)
  /* E111：1559 在旧 ceil 口径下被判不可达，round 口径下真能打（视口 891） */
  const w = R.judgeTargetReachability('2520x1559', 1.75)
  check(g, '2520×1559 在 round 口径下已可达（视口 1440×891）', w.reachable === true &&
    w.viewport && w.viewport.w === 1440 && w.viewport.h === 891, JSON.stringify(w.viewport))
}

/* ---------------- T6 非法目标 ---------------- */
{
  const g = 'T6'
  const bad = R.judgeTargetReachability('not-a-size', 1.75)
  check(g, '非法字符串 ⇒ 目标为 null 且不可达', bad.target === null && bad.reachable === false, JSON.stringify(bad.target))
  check(g, '非法字符串 ⇒ 原因点名非法', bad.reason.indexOf('非法') >= 0, bad.reason)
  const badObj = R.judgeTargetReachability({ w: 0, h: 100 }, 1.75)
  check(g, '零宽对象 ⇒ 非法', badObj.target === null && badObj.reachable === false, JSON.stringify(badObj.target))
  const badNull = R.judgeTargetReachability(null, 1.75)
  check(g, 'null ⇒ 非法', badNull.target === null && badNull.reachable === false, JSON.stringify(badNull.target))
  check(g, '非法时摘要仍可渲染', typeof R.formatReachability(bad) === 'string' && R.formatReachability(bad).length > 0)
}

/* ---------------- T7 DPR 非法兜底 ---------------- */
{
  const g = 'T7'
  eq(g, 'DPR 0 ⇒ 兜底 1', R.judgeTargetReachability('2520x1558', 0).dpr, 1)
  eq(g, 'DPR -1 ⇒ 兜底 1', R.judgeTargetReachability('2520x1558', -1).dpr, 1)
  eq(g, 'DPR 非法串 ⇒ 兜底 1', R.judgeTargetReachability('2520x1558', 'abc').dpr, 1)
  eq(g, 'DPR undefined ⇒ 兜底 1', R.judgeTargetReachability('2520x1558', undefined).dpr, 1)
  /* 与库口径一致：planViewports 对非法 DPR 同样兜底为 1 */
  const lib = planViewports({ w: 2520, h: 1558 }, 0)
  const mine = R.judgeTargetReachability('2520x1558', 0)
  check(g, '兜底 DPR 与库口径一致（2521 在 DPR 1 下变可达）',
    mine.reachable === true && lib.ws.length > 0 && mine.viewport.w === 2520, JSON.stringify(mine.viewport))
}

/* ---------------- T8 最近可达替代 ---------------- */
{
  const g = 'T8'
  const v = R.judgeTargetReachability('2521x1558', 1.75)
  const alt = v.alternatives || []
  check(g, '替代条数 = 4', alt.length === 4, String(alt.length))
  eq(g, '替代内容 = 2520/2522/2518/2524（按 |Δ| 升序、同距按尺寸升序）',
    alt.map((a) => a.w + 'x' + a.h),
    ['2520x1558', '2522x1558', '2518x1558', '2524x1558'])
  const wAlt = (v.width && v.width.alternatives) || []
  check(g, '宽维度替代带视口与 Δ', wAlt.length === 4 && wAlt[0].viewport === 1440 && wAlt[0].delta === 1 &&
    wAlt[1].viewport === 1441 && wAlt[1].delta === 1, JSON.stringify(wAlt))
  const notReachable = wAlt.filter((a) => !(planViewports({ w: a.png, h: a.png }, 1.75).ws || []).length)
  check(g, '每条替代都回库复核为可达', notReachable.length === 0, JSON.stringify(notReachable))
  /* E111：round 口径下 1559 已可达（视口 891）⇒ 改用真不可达的 1557 做「高不可达」样本 */
  const vh = R.judgeTargetReachability('2520x1557', 1.75)
  eq(g, '高不可达时替代保持原宽',
    (vh.alternatives || []).map((a) => a.w + 'x' + a.h),
    ['2520x1556', '2520x1558', '2520x1559', '2520x1554'])
  const lim = R.judgeTargetReachability('2521x1558', 1.75, { altLimit: 2 })
  check(g, 'altLimit=2 ⇒ 只给 2 条', (lim.alternatives || []).length === 2, String((lim.alternatives || []).length))
  const zero = R.judgeTargetReachability('2521x1558', 1.75, { altLimit: 0 })
  check(g, 'altLimit=0 ⇒ 不给替代', (zero.alternatives || []).length === 0, String((zero.alternatives || []).length))
}

/* ---------------- T9 摘要文案 ---------------- */
{
  const g = 'T9'
  const bad = R.formatReachability(R.judgeTargetReachability('2521x1558', 1.75))
  check(g, '不可达摘要含「不可达」', bad.indexOf('不可达') >= 0, bad)
  check(g, '不可达摘要含「最近可达替代」', bad.indexOf('最近可达替代') >= 0, bad)
  check(g, '不可达摘要含具体替代尺寸', bad.indexOf('2520×1558') >= 0, bad)
  check(g, '不可达摘要含原因', bad.indexOf('原因') >= 0, bad)
  const good = R.formatReachability(R.judgeTargetReachability('2520x1558', 1.75))
  check(g, '可达摘要含「对应视口」', good.indexOf('对应视口') >= 0, good)
  check(g, '可达摘要含 1440×890', good.indexOf('1440×890') >= 0, good)
  check(g, '可达摘要不含「最近可达替代」', good.indexOf('最近可达替代') < 0, good)
}

/* ---------------- T10 与 E101 enumerateRange 交叉一致 ---------------- */
{
  const g = 'T10'
  const e = RG.enumerateRange({ minW: 2520, maxW: 2522, minH: 1355, maxH: 1577, dpr: 1.75 })
  check(g, 'E101 家族枚举：可达宽 2', e.reachableWidthCount === 2, String(e.reachableWidthCount))
  check(g, 'E101 家族枚举：可达高 128', e.reachableHeightCount === 128, String(e.reachableHeightCount))
  check(g, 'E101 家族枚举：可达格 256', e.totalGrids === 256, String(e.totalGrids))
  const mismatch = []
  for (const x of e.widths) {
    const p = R.probeDim(x.size, 1.75, 'w')
    if (p.reachable !== x.reachable) mismatch.push(x.size)
  }
  for (const x of e.heights) {
    const p = R.probeDim(x.size, 1.75, 'h')
    if (p.reachable !== x.reachable) mismatch.push(x.size)
  }
  check(g, '逐尺寸可达性与 E101 枚举完全一致（223 高 + 3 宽）', mismatch.length === 0, '不一致:' + mismatch.join(','))
  const grid256 = R.judgeTargetReachability('2520x1558', 1.75)
  const gridBad = R.judgeTargetReachability('2521x1558', 1.75)
  check(g, '可达格在库口径下也可达（交叉验证）',
    grid256.reachable && (planViewports({ w: 2520, h: 1558 }, 1.75).ws || []).length > 0)
  check(g, '不可达格在库口径下也不可达（交叉验证）',
    !gridBad.reachable && !(planViewports({ w: 2521, h: 1558 }, 1.75).ws || []).length)
}

/* ---------------- T11 逐尺寸与库口径一致 ---------------- */
{
  const g = 'T11'
  const samples = [1355, 1356, 1357, 1400, 1440, 1514, 1518, 1558, 1559, 1576, 1577, 2520, 2521, 2522]
  const badReach = samples.filter((T) => {
    const mine = R.probeDim(T, 1.75, 'w')
    const lib = planViewports({ w: T, h: T }, 1.75)
    return mine.reachable !== !!(lib.ws && lib.ws.length)
  })
  check(g, '可达判定与 planViewports 逐尺寸一致（抽样 14 个）', badReach.length === 0, '不一致:' + badReach.join(','))
  const badVp = samples.filter((T) => {
    const mine = R.probeDim(T, 1.75, 'w')
    const lib = planViewports({ w: T, h: T }, 1.75)
    return mine.viewports.join('/') !== (lib.ws || []).join('/')
  })
  check(g, '视口候选值与库逐尺寸一致（抽样 14 个）', badVp.length === 0, '不一致:' + badVp.join(','))
}

/* ---------------- T12 e36 接线扫描 ---------------- */
{
  const g = 'T12'
  const src = fs.readFileSync(E36, 'utf8')
  check(g, 'e36 require 了新库', src.includes("require('./lib/target-reachability.cjs')"))
  check(g, 'e36 require 了 reachable-grid 的 resolveDpr', src.includes("require('./reachable-grid.cjs')"))
  check(g, 'e36 报告含 reachability 字段', src.includes('reachability: null') && src.includes('report.reachability = {'))
  check(g, 'e36 报告含 dprSource / dprDetail', src.includes('dprSource: dprInfo.source') && src.includes('dprDetail: dprInfo.detail'))
  check(g, 'e36 传 dpr 给编排器', src.includes('dpr: dprArg'))
  check(g, 'e36 传 forceUnreachableTarget 给编排器', src.includes('forceUnreachableTarget: Boolean(args['))
  check(g, 'e36 预判不可达 ⇒ fail-fast 报错', src.includes('目标尺寸不可达：'))
  check(g, 'e36 逃生开关接入', src.includes('force-unreachable-target'))
  check(g, 'usage 含 --dpr 说明', src.includes('--dpr <num>'))
  check(g, 'usage 含 E102 口径行', src.includes('口径（E102 目标尺寸可达性预判）'))
  const iE80 = src.indexOf('口径（E80 ')
  const iE102 = src.indexOf('口径（E102 ')
  const iE44 = src.indexOf('口径（E44 窗口几何探针）')
  check(g, 'E102 口径行排在 E80 之后、E44 之前', iE80 >= 0 && iE80 < iE102 && iE102 < iE44,
    `E80=${iE80} E102=${iE102} E44=${iE44}`)
  /* 视口覆盖库自测对 e36 源码的三条硬断言不得被破坏 */
  check(g, 'cdp 自测硬断言①：targetPng: args[\'target-png\'] 在位', src.includes("targetPng: args['target-png']"))
  check(g, 'cdp 自测硬断言②：viewportOverride: o.viewportOverride 仍 3 次',
    (src.match(/viewportOverride: o\.viewportOverride/g) || []).length === 3,
    String((src.match(/viewportOverride: o\.viewportOverride/g) || []).length))
  check(g, 'cdp 自测硬断言③：viewportOverride 独立行仍 ≥4 次',
    (src.match(/viewportOverride,?\n/g) || []).length >= 4,
    String((src.match(/viewportOverride,?\n/g) || []).length))
}

/* ---------------- T13 不变式 ---------------- */
{
  const g = 'T13'
  check(g, 'e36 导出仍 63 项', Object.keys(audit).length === 63, String(Object.keys(audit).length))
  check(g, '视口覆盖库导出仍 9 项', Object.keys(require(CDP_LIB)).length === 9, String(Object.keys(require(CDP_LIB)).length))
  check(g, '新库导出 5 项', Object.keys(R).length === 5, String(Object.keys(R).length))
}

/* ---------------- T14 e36 CLI 行为 ---------------- */
{
  const g = 'T14'
  const help = cli(['--help'])
  check(g, '--help 退出码 0', help.code === 0, 'code=' + help.code)
  check(g, '--help 含 --dpr', help.stdout.includes('--dpr'), help.stdout.slice(0, 300))
  check(g, '--help 含 --force-unreachable-target', help.stdout.includes('--force-unreachable-target'))
  check(g, '--help 含 E102 口径行', help.stdout.includes('E102 目标尺寸可达性预判'))

  const outDir = path.join(TMP_ROOT, 'e36-failfast')
  const bad = cli(['--target-png', '2521x1355', '--dpr', '1.75', '--out', outDir])
  check(g, '预判不可达 ⇒ 退出码 1', bad.code === 1, 'code=' + bad.code + ' stderr=' + bad.stderr.slice(0, 300))
  check(g, '预判不可达 ⇒ stdout 含「目标尺寸不可达」', bad.stdout.includes('目标尺寸不可达'), bad.stdout.slice(0, 400))
  check(g, '预判不可达 ⇒ 给出最近可达替代', bad.stdout.includes('最近可达替代'), bad.stdout.slice(0, 400))
  const jsonFile = path.join(outDir, 'e36-visual-audit.json')
  let parsed = null
  try {
    parsed = JSON.parse(fs.readFileSync(jsonFile, 'utf8'))
  } catch (e) {
    parsed = null
  }
  check(g, 'JSON 落盘且含 reachability 字段', parsed !== null && parsed.reachability !== null && parsed.reachability !== undefined,
    parsed ? Object.keys(parsed).join(',') : 'null')
  check(g, 'JSON 内 reachability.reachable = false', parsed && parsed.reachability && parsed.reachability.reachable === false,
    parsed && parsed.reachability ? String(parsed.reachability.reachable) : 'null')
  check(g, 'JSON 内 reachability 有 dpr 与 dprSource', parsed && parsed.reachability && parsed.reachability.dpr === 1.75 &&
    typeof parsed.reachability.dprSource === 'string' && parsed.reachability.dprSource.length > 0)
  check(g, 'JSON 内 error 含「目标尺寸不可达」', parsed && typeof parsed.error === 'string' && parsed.error.includes('目标尺寸不可达'),
    parsed ? String(parsed.error).slice(0, 200) : 'null')
  check(g, 'fail-fast 未启动任何取证分组（clean/data/interaction 皆 null）',
    parsed && parsed.clean === null && parsed.data === null && parsed.interaction === null)
  check(g, 'fail-fast 未跑收口门禁（gates 为空）', parsed && Array.isArray(parsed.gates) && parsed.gates.length === 0,
    parsed ? String((parsed.gates || []).length) : 'null')

  const mdFile = path.join(outDir, 'e36-visual-audit.md')
  const md = fs.existsSync(mdFile) ? fs.readFileSync(mdFile, 'utf8') : ''
  check(g, 'Markdown 含「目标尺寸可达性（E102）」', md.includes('目标尺寸可达性（E102）'), md.slice(0, 400))
  check(g, 'Markdown 含「最近可达替代（PNG 像素）」', md.includes('最近可达替代（PNG 像素）'))
}

/* ---------------- T15 Markdown 条件块 ---------------- */
{
  const g = 'T15'
  const plain = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
  check(g, '无 reachability 时不出现该块', plain.indexOf('目标尺寸可达性（E102）') < 0)
  const withRc = audit.renderMarkdown({
    ok: false,
    gates: [],
    problems: ['目标尺寸不可达：宽 2521 在 DPR 1.75 下无整数视口可达'],
    error: '目标尺寸不可达：宽 2521 在 DPR 1.75 下无整数视口可达',
    reachability: {
      target: { w: 2521, h: 1558 },
      dpr: 1.75,
      dprSource: 'flag',
      dprDetail: '--dpr=1.75',
      reachable: false,
      viewport: null,
      alternatives: [{ w: 2520, h: 1558 }, { w: 2522, h: 1558 }],
      reason: '宽 2521 在 DPR 1.75 下无整数视口可达'
    }
  })
  check(g, '有 reachability 时出现该块', withRc.indexOf('目标尺寸可达性（E102）') >= 0)
  check(g, '块内含 DPR 与来源', withRc.includes('1.75') && withRc.includes('flag'))
  check(g, '块内含替代尺寸', withRc.includes('2520×1558') && withRc.includes('2522×1558'))
  check(g, '块内含原因', withRc.includes('宽 2521 在 DPR 1.75 下无整数视口可达'))
}

/* ---------------- T16 round 取整口径（E111：可达成员随口径换 32 格） ---------------- */
{
  const g = 'T16'
  const r1356 = R.judgeTargetReachability('2520x1356', 1.75)
  check(g, '2520×1356 可达（视口 1440×775）', r1356.reachable === true &&
    r1356.viewport && r1356.viewport.w === 1440 && r1356.viewport.h === 775, JSON.stringify(r1356.viewport))
  const r1357 = R.judgeTargetReachability('2520x1357', 1.75)
  check(g, '2520×1357 不可达（幻影高度）', r1357.reachable === false &&
    r1357.reason.indexOf('高 1357') >= 0, r1357.reason)
  const r1573 = R.judgeTargetReachability('2520x1573', 1.75)
  check(g, '2520×1573 可达（视口 1440×899）', r1573.reachable === true &&
    r1573.viewport && r1573.viewport.w === 1440 && r1573.viewport.h === 899, JSON.stringify(r1573.viewport))
  const r1574 = R.judgeTargetReachability('2520x1574', 1.75)
  check(g, '2520×1574 不可达（幻影高度）', r1574.reachable === false &&
    r1574.reason.indexOf('高 1574') >= 0, r1574.reason)
  const both = R.judgeTargetReachability('2521x1557', 1.75)
  check(g, '宽高双不可达 ⇒ 原因同时点名宽 2521 与高 1557',
    both.reachable === false && both.reason.indexOf('宽 2521') >= 0 && both.reason.indexOf('高 1557') >= 0,
    both.reason)
  /* 口径自证：库头写明 round 口径 + 库内以 Math.round 精确复核 */
  const cdpSrc = fs.readFileSync(CDP_LIB, 'utf8')
  check(g, '视口覆盖库口径行写明 round(视口 CSS × DPR)',
    cdpSrc.indexOf('round(视口 CSS × DPR)') >= 0, '')
  check(g, '视口覆盖库以 Math.round(v * d) !== T 精确复核',
    cdpSrc.indexOf('Math.round(v * d) !== T') >= 0, '')
  const trSrc = fs.readFileSync(LIB, 'utf8')
  check(g, '本库最近可达替代用 Math.round(v * d) 换算',
    trSrc.indexOf('Math.round(v * d)') >= 0, '')
}

console.log('')
console.log(`=== 自测结果:PASS ${passCount} / FAIL ${failures.length}`)
if (failures.length) {
  for (const f of failures) console.log('  FAILED: ' + f)
  process.exit(1)
}
console.log('=== 全部通过')
process.exit(0)

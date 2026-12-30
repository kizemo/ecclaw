/**
 * E36 · 装机后全量界面取证 —— 离线契约自检（零 GUI · 秒级）
 *
 * 覆盖：
 *   1. 门禁输出解析（三种真实形态 + 取最后一次匹配）
 *   2. 机器判据分层（主页面必过 / 补拍豁免 / 缺失 / 黑图 / U+FFFD）
 *   3. 逐张 sha256 对照（同 / 异 / 仅单方有）
 *   4. 报告渲染（章节齐全 + 诚实口径在位）
 *   5. 本文件自身合规（零字面量 PowerShell 捕获 · 不叫 *-e2e.cjs · 隔离目录不落仓库）
 *   6. **E35 三个文件未被 E36 改动**（哈希与 E35 台账登记值逐字一致）
 *
 * 退出码：0 = 全过；1 = 有失败项。
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const REPO_ROOT = path.resolve(__dirname, '..')
const audit = require('./e36-visual-audit.cjs')

/* ---- E35 三文件锁值（§五十七登记；E41 按铁律 23 补 2 项夹具后同步更新前两项，变更来源见 c46 §六十三；
       E44 按铁律 23 补只读 geometryProbe 字段后同步更新 e35-data-pageshots.cjs，变更来源见 c46 §六十六；
       E45 按铁律 23 补组内双探针（before/after）后再次同步更新 e35-data-pageshots.cjs，变更来源见 c46 §六十七；
       E95 按铁律 23 接入可选渲染视口覆盖（新增 tools/lib/cdp-viewport-override.cjs）后同步更新 e35-data-pageshots.cjs，变更来源见 c46 §一百一十七） ---- */
const E35_LOCKED = [
  ['tools/e35-data-fixture.cjs', 'EA172A722AD137C9B098631055BFE3AEA6AE7C0F50EAFDA37B8314593F8464EC'],
  ['tools/e35-data-pageshots.cjs', '1DC98744A7555510BF129032EA11668F346712A2958160235E5A70EBD76B5376'],
  ['tools/e35-data-selftest.cjs', '5CB15836ABCA48EF55353C6492E762CBC920C0CD0EA113DADC622CCD6E06300F']
]

let pass = 0
let fail = 0
const failures = []

function ok(name, cond, extra) {
  if (cond) {
    pass++
  } else {
    fail++
    failures.push(name + (extra ? '：' + extra : ''))
  }
}

function eq(name, actual, expected) {
  ok(name, JSON.stringify(actual) === JSON.stringify(expected), '实际 ' + JSON.stringify(actual) + ' 期望 ' + JSON.stringify(expected))
}

/* ================= 1. 门禁输出解析 ================= */
{
  const p = audit.parseGateCounts
  eq('parse:out 形态', p('PASS=99 FAIL=0'), { pass: 99, fail: 0, warn: null })
  eq('parse:gui 形态', p('PASS 219 / FAIL 0'), { pass: 219, fail: 0, warn: null })
  eq('parse:ecom 形态', p('PASS=1574 FAIL=0 WARN=3'), { pass: 1574, fail: 0, warn: 3 })
  eq('parse:空输入', p(''), { pass: null, fail: null, warn: null })
  eq('parse:null 输入', p(null), { pass: null, fail: null, warn: null })
  eq('parse:取最后一次匹配', p('PASS=1 FAIL=0\nPASS=99 FAIL=0\n'), { pass: 99, fail: 0, warn: null })
  eq('parse:只有 WARN', p('WARN=3'), { pass: null, fail: null, warn: 3 })
  ok('parse:不把无关数字当 PASS', p('共 12 项\n无错误').pass === null)

  /* ---- 回归：GUI 门禁真实输出形态（2026-12-25 实跑踩坑） ---- */
  eq('parse:GUI 权威行', p('=== 自测结果：PASS 219 / FAIL 0'), { pass: 219, fail: 0, warn: null })
  eq(
    'parse:RC_FAIL=1 不被误读成 FAIL=1',
    p('  PASS T8 · rc≠0 写 rc=；RED 且 FAIL=0 写 RC_FAIL=1 + class=\n=== 自测结果：PASS 219 / FAIL 0\n'),
    { pass: 219, fail: 0, warn: null }
  )
  eq(
    'parse:汇总行后有噪声行仍取汇总行',
    p('=== 自测结果：PASS 219 / FAIL 0\n没有匹配的套件：zzz-nonexistent-suite\n'),
    { pass: 219, fail: 0, warn: null }
  )
  eq('parse:单独的 RC_FAIL=1 不产出计数', p('RC_FAIL=1'), { pass: null, fail: null, warn: null })
  eq(
    'parse:分项 PASS 行不冒充汇总行',
    p('  PASS T20 · 条目字段完整（port / userDataDir / scope / roundId）\n=== 自测结果：PASS 219 / FAIL 0\n'),
    { pass: 219, fail: 0, warn: null }
  )
}

/* ================= 2. 机器判据分层 ================= */
{
  const J = audit.judgeShots
  const good = (key) => ({ key, clicked: true, active: true, bytes: 5000, replacementChars: 0 })
  const allMain = audit.MAIN_KEYS.map(good)

  const r1 = J(allMain, { required: audit.MAIN_KEYS, excused: audit.HOST_EXTRA_KEYS, expectedTotal: 0 })
  ok('judge:主页面全过 ⇒ ok', r1.ok === true, JSON.stringify(r1.problems))
  eq('judge:主页面计数', r1.required, 11)

  const r2 = J(allMain.concat([{ key: 'host-replay', clicked: false, active: true, bytes: 0, replacementChars: 2 }]), {
    required: audit.MAIN_KEYS,
    excused: audit.HOST_EXTRA_KEYS,
    expectedTotal: 0
  })
  ok('judge:豁免项失败不判失败', r2.ok === true, JSON.stringify(r2.problems))
  ok('judge:豁免项仍被记录', r2.excused.length > 0)

  const r3 = J(allMain.concat([{ key: 'host-replay', clicked: false, active: true, bytes: 0, replacementChars: 0 }]), {
    required: audit.MAIN_KEYS,
    excused: [],
    expectedTotal: 0
  })
  ok('judge:非豁免补拍失败 ⇒ 判失败', r3.ok === false)
  ok('judge:非豁免补拍问题串非空', r3.problems.length > 0)

  const r4 = J(allMain.slice(1), { required: audit.MAIN_KEYS, excused: [], expectedTotal: 0 })
  ok('judge:缺主页面 ⇒ 判失败', r4.ok === false)
  ok('judge:缺失信息里含「缺失」', r4.problems.some((p) => p.indexOf('缺失') >= 0))

  const r5 = J(allMain.map((s) => Object.assign({}, s, { bytes: 100 })), { required: audit.MAIN_KEYS, excused: [], expectedTotal: 0 })
  ok('judge:字节 ≤ 1000 ⇒ 判失败', r5.ok === false)
  ok('judge:字节问题串可读', r5.problems.some((p) => p.indexOf('字节') >= 0))

  const r6 = J(allMain.map((s) => Object.assign({}, s, { replacementChars: 1 })), { required: audit.MAIN_KEYS, excused: [], expectedTotal: 0 })
  ok('judge:U+FFFD ⇒ 判失败', r6.ok === false)

  const r7 = J(allMain.map((s) => Object.assign({}, s, { clicked: false })), { required: audit.MAIN_KEYS, excused: [], expectedTotal: 0 })
  ok('judge:未点中 ⇒ 判失败', r7.ok === false)

  const r8 = J(allMain.map((s) => Object.assign({}, s, { active: false })), { required: audit.MAIN_KEYS, excused: [], expectedTotal: 0 })
  ok('judge:未激活 ⇒ 判失败', r8.ok === false)

  const full = allMain.concat(audit.HOST_EXTRA_KEYS.map(good))
  const r9 = J(full, { required: audit.MAIN_KEYS, excused: [], expectedTotal: audit.EXPECTED_SHOTS })
  ok('judge:有数据态 14 张全过 ⇒ ok', r9.ok === true, JSON.stringify(r9.problems))
  const r10 = J(full.slice(0, 13), { required: audit.MAIN_KEYS, excused: [], expectedTotal: audit.EXPECTED_SHOTS })
  ok('judge:张数不足 ⇒ 判失败', r10.ok === false)
}

/* ================= 3. 逐张 sha256 对照 ================= */
{
  const tmp = path.join(require('./lib/suite-paths.cjs').TMP, 'e36-selftest-compare')

  /* --- 21.16 E67 调用点守卫语义升级（字面量屏蔽 + 括号配对作用域树 + 参数形态校验 badCalls） --- */
  {
    const src67 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const shapes67 = audit.REGION_ENGINE_CALL_SHAPES
    ok('e67:导出 REGION_ENGINE_CALL_SHAPES 且被冻结（条目亦冻结）', Boolean(shapes67) && Object.isFrozen(shapes67) && Object.isFrozen(shapes67.resolveNoiseRegion) && Object.isFrozen(shapes67.diffNoiseRegions))
    ok('e67:形态表 resolveNoiseRegion 1–3 实参 · 区域参数第 1 参；diffNoiseRegions 恰 3 实参 · 区域参数第 3 参', Boolean(shapes67) && shapes67.resolveNoiseRegion.minArgs === 1 && shapes67.resolveNoiseRegion.maxArgs === 3 && shapes67.resolveNoiseRegion.regionArg === 0 && shapes67.diffNoiseRegions.minArgs === 3 && shapes67.diffNoiseRegions.maxArgs === 3 && shapes67.diffNoiseRegions.regionArg === 2)
    const rReal67 = audit.auditRegionEngineCallers ? audit.auditRegionEngineCallers(src67) : {}
    ok('e67:真实源码 ok=true、badCalls 空、调用方仍为四个已登记函数', rReal67.ok === true && Array.isArray(rReal67.badCalls) && rReal67.badCalls.length === 0 && ((rReal67.callers || {}).resolveNoiseRegion || []).slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion' && ((rReal67.callers || {}).diffNoiseRegions || []).slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    const base67 = ['function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }', 'function resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }', 'function classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }', 'function diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'].join('\n')
    const rBase67 = audit.auditRegionEngineCallers(base67)
    ok('e67:基线合成源码 ok=true', rBase67.ok === true && rBase67.badCalls.length === 0)
    const arrowSrc67 = base67.replace('function classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }', 'function classifyNoiseRegions(a, b) {\n  const inner = () => diffNoiseRegions(a, b, [])\n  return inner()\n}')
    const rArrow67 = audit.auditRegionEngineCallers(arrowSrc67)
    ok('e67:已登记函数内的命名箭头（块体）调用归箭头名 ⇒ unregistered 指认 inner', rArrow67.ok === false && rArrow67.unregistered.length === 1 && rArrow67.unregistered[0].fn === 'inner' && rArrow67.unregistered[0].engine === 'diffNoiseRegions')
    const anonSrc67 = base67.replace('function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }', 'function resolveNoiseRegions(r, g) {\n  return [r].map((x) => resolveNoiseRegion(x, g))\n}')
    const rAnon67 = audit.auditRegionEngineCallers(anonSrc67)
    ok('e67:未命名箭头回调归外层命名作用域 ⇒ ok=true 且调用方为 resolveNoiseRegions', rAnon67.ok === true && (rAnon67.callers.resolveNoiseRegion || []).indexOf('resolveNoiseRegions') >= 0 && rAnon67.unregistered.length === 0)
    const exprSrc67 = base67 + '\nconst sneakyExpr = () => resolveNoiseRegion({ x0: 0 })'
    const rExpr67 = audit.auditRegionEngineCallers(exprSrc67)
    ok('e67:顶层命名箭头表达式体 ⇒ unregistered 指认 sneakyExpr', rExpr67.ok === false && rExpr67.unregistered.length === 1 && rExpr67.unregistered[0].fn === 'sneakyExpr')
    const methSrc67 = base67.replace('function classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }', 'function classifyNoiseRegions(a, b) {\n  const api = { sneaky(a, b) { return diffNoiseRegions(a, b, []) } }\n  return api.sneaky(a, b)\n}')
    const rMeth67 = audit.auditRegionEngineCallers(methSrc67)
    ok('e67:已登记函数内的对象方法调用归方法名 ⇒ unregistered 指认 sneaky', rMeth67.ok === false && rMeth67.unregistered.length === 1 && rMeth67.unregistered[0].fn === 'sneaky')
    const propFnSrc67 = base67 + '\nconst api67 = { sneakyFn: function (a, b) { return diffNoiseRegions(a, b, []) } }'
    const rPropFn67 = audit.auditRegionEngineCallers(propFnSrc67)
    ok('e67:对象属性函数 sneakyFn: function(...) ⇒ unregistered 指认 sneakyFn', rPropFn67.ok === false && rPropFn67.unregistered.length === 1 && rPropFn67.unregistered[0].fn === 'sneakyFn')
    const strSrc67 = base67 + '\nconst msg67 = "diffNoiseRegions(a, b, [])"\nconst tpl67 = `resolveNoiseRegion(x)`'
    const rStr67 = audit.auditRegionEngineCallers(strSrc67)
    ok('e67:字符串 / 模板字面量里的假调用被屏蔽（不误报）', rStr67.ok === true && rStr67.unregistered.length === 0)
    const blockSrc67 = base67 + '\nfunction sneakyOuter(a, b) {\n  if (a) { return 1 }\n  return diffNoiseRegions(a, b, [])\n}\nconst tail67 = resolveNoiseRegion({ x0: 0 })'
    const rBlock67 = audit.auditRegionEngineCallers(blockSrc67)
    ok('e67:花括号配对（函数内嵌套块后仍归 sneakyOuter；函数结束后顶层调用归 (top-level)）', rBlock67.ok === false && rBlock67.unregistered.some((u) => u.fn === 'sneakyOuter' && u.engine === 'diffNoiseRegions') && rBlock67.unregistered.some((u) => u.fn === '(top-level)' && u.engine === 'resolveNoiseRegion'))
    const fewSrc67 = base67.replace('function diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }', 'function diffWithinRect(a, b) { return diffNoiseRegions(a, b) }')
    const rFew67 = audit.auditRegionEngineCallers(fewSrc67)
    ok('e67:diffNoiseRegions 少传区域参数（2 实参）⇒ badCalls 记 too-few-args', rFew67.ok === false && rFew67.badCalls.length === 1 && rFew67.badCalls[0].engine === 'diffNoiseRegions' && rFew67.badCalls[0].reason === 'too-few-args' && rFew67.badCalls[0].fn === 'diffWithinRect')
    const nullSrc67 = base67.replace('function resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }', 'function resolveStatusBarRegion(g) { return resolveNoiseRegion(null, g) }')
    const rNullArg67 = audit.auditRegionEngineCallers(nullSrc67)
    ok('e67:resolveNoiseRegion 区域参数为 null ⇒ badCalls 记 null-region-arg', rNullArg67.ok === false && rNullArg67.badCalls.length === 1 && rNullArg67.badCalls[0].reason === 'null-region-arg' && rNullArg67.badCalls[0].engine === 'resolveNoiseRegion')
    const manySrc67 = base67.replace('function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }', 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g, undefined, 1) }')
    const rMany67 = audit.auditRegionEngineCallers(manySrc67)
    ok('e67:resolveNoiseRegion 4 实参 ⇒ badCalls 记 too-many-args', rMany67.ok === false && rMany67.badCalls.length === 1 && rMany67.badCalls[0].reason === 'too-many-args')
    const undefSrc67 = base67.replace('function diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }', 'function diffWithinRect(a, b) { return diffNoiseRegions(a, b, undefined) }')
    const rUndef67 = audit.auditRegionEngineCallers(undefSrc67)
    ok('e67:diffNoiseRegions 区域参数为 undefined ⇒ badCalls 记 undefined-region-arg', rUndef67.ok === false && rUndef67.badCalls.length === 1 && rUndef67.badCalls[0].reason === 'undefined-region-arg')
    const multiSrc67 = base67.replace('function diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }', 'function diffWithinRect(a, b) {\n  return diffNoiseRegions(a, b, [\n    { name: \'状态条\', x0: 0, x1: 1 }\n  ])\n}')
    const rMulti67 = audit.auditRegionEngineCallers(multiSrc67)
    ok('e67:多行调用 + 嵌套花括号实参正确切分（3 实参、不误判 badCalls）', rMulti67.ok === true && rMulti67.badCalls.length === 0 && rMulti67.unregistered.length === 0)
    ok('e67:usage 含 E67 口径且顺序在 E66 之后 E44 之前', src67.indexOf('口径（E67 调用点守卫语义升级）') >= 0 && src67.indexOf('口径（E66 区域引擎调用点守卫）') < src67.indexOf('口径（E67 调用点守卫语义升级）') && src67.indexOf('口径（E67 调用点守卫语义升级）') < src67.indexOf('口径（E44 窗口几何探针）'))
    const md67 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e67:Markdown 诚实口径含 E67 语义升级整行', md67.indexOf('区域引擎调用点守卫语义升级（E67）') >= 0 && md67.indexOf('badCalls') >= 0)
  }

  /* --- 21.17 E68 区域参数形态分类校验（REGION_ENGINE_ARG_FORMS + 原始源码偏移分类 + badCalls region-arg-<形态>） --- */
  {
    const src68 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const forms68 = audit.REGION_ENGINE_ARG_FORMS
    ok('e68:导出 REGION_ENGINE_ARG_FORMS 且两层冻结（条目与 forbiddenForms 均冻结）', Boolean(forms68) && Object.isFrozen(forms68) && Object.isFrozen(forms68.resolveNoiseRegion) && Object.isFrozen(forms68.resolveNoiseRegion.forbiddenForms) && Object.isFrozen(forms68.diffNoiseRegions) && Object.isFrozen(forms68.diffNoiseRegions.forbiddenForms))
    ok('e68:形态表 regionKind = object / array', Boolean(forms68) && forms68.resolveNoiseRegion.regionKind === 'object' && forms68.diffNoiseRegions.regionKind === 'array')
    ok('e68:resolveNoiseRegion forbiddenForms = array/string/number/boolean/template/regex', Boolean(forms68) && forms68.resolveNoiseRegion.forbiddenForms.slice().sort().join(',') === 'array,boolean,number,regex,string,template')
    ok('e68:diffNoiseRegions forbiddenForms = object/string/number/boolean/template/regex', Boolean(forms68) && forms68.diffNoiseRegions.forbiddenForms.slice().sort().join(',') === 'boolean,number,object,regex,string,template')
    ok('e68:null / undefined 不在 forbiddenForms（仍归 E67 专属 reason，不重复记账）', Boolean(forms68) && forms68.resolveNoiseRegion.forbiddenForms.indexOf('null') < 0 && forms68.resolveNoiseRegion.forbiddenForms.indexOf('undefined') < 0 && forms68.diffNoiseRegions.forbiddenForms.indexOf('null') < 0 && forms68.diffNoiseRegions.forbiddenForms.indexOf('undefined') < 0)
    const rReal68 = audit.auditRegionEngineCallers(src68)
    ok('e68:真实源码 ok=true、badCalls 空（四个已登记调用方形态合法）', rReal68.ok === true && rReal68.badCalls.length === 0 && rReal68.unregistered.length === 0 && rReal68.missing.length === 0)
    const base68 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'
    const subs68 = (needle, repl) => audit.auditRegionEngineCallers(base68.replace(needle, repl))
    const rArr68 = subs68('resolveNoiseRegion({}, g)', 'resolveNoiseRegion([{ x0: 0 }], g)')
    ok('e68:resolveNoiseRegion 收数组字面量 ⇒ region-arg-array', rArr68.ok === false && rArr68.badCalls.length === 1 && rArr68.badCalls[0].engine === 'resolveNoiseRegion' && rArr68.badCalls[0].reason === 'region-arg-array' && rArr68.badCalls[0].fn === 'resolveStatusBarRegion')
    const rStr68 = subs68('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(\'r\', g)')
    ok('e68:resolveNoiseRegion 收字符串字面量 ⇒ region-arg-string', rStr68.ok === false && rStr68.badCalls.length === 1 && rStr68.badCalls[0].reason === 'region-arg-string')
    const rNum68 = subs68('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(0, g)')
    ok('e68:resolveNoiseRegion 收数字字面量 ⇒ region-arg-number', rNum68.ok === false && rNum68.badCalls.length === 1 && rNum68.badCalls[0].reason === 'region-arg-number')
    const rBool68 = subs68('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(true, g)')
    ok('e68:resolveNoiseRegion 收布尔字面量 ⇒ region-arg-boolean', rBool68.ok === false && rBool68.badCalls.length === 1 && rBool68.badCalls[0].reason === 'region-arg-boolean')
    const rTpl68 = subs68('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(`r`, g)')
    ok('e68:resolveNoiseRegion 收模板字面量 ⇒ region-arg-template', rTpl68.ok === false && rTpl68.badCalls.length === 1 && rTpl68.badCalls[0].reason === 'region-arg-template')
    const rRe68 = subs68('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(/r/, g)')
    ok('e68:resolveNoiseRegion 收正则字面量 ⇒ region-arg-regex', rRe68.ok === false && rRe68.badCalls.length === 1 && rRe68.badCalls[0].reason === 'region-arg-regex')
    const rObj68 = subs68('diffNoiseRegions(a, b, [])', 'diffNoiseRegions(a, b, { x0: 0 })')
    ok('e68:diffNoiseRegions 收对象字面量 ⇒ region-arg-object', rObj68.ok === false && rObj68.badCalls.length === 1 && rObj68.badCalls[0].engine === 'diffNoiseRegions' && rObj68.badCalls[0].reason === 'region-arg-object' && rObj68.badCalls[0].fn === 'classifyNoiseRegions')
    const rDStr68 = subs68('diffNoiseRegions(a, b, [])', 'diffNoiseRegions(a, b, \'r\')')
    ok('e68:diffNoiseRegions 收字符串字面量 ⇒ region-arg-string', rDStr68.ok === false && rDStr68.badCalls.length === 1 && rDStr68.badCalls[0].reason === 'region-arg-string')
    const rDNum68 = subs68('diffNoiseRegions(a, b, [])', 'diffNoiseRegions(a, b, 3)')
    ok('e68:diffNoiseRegions 收数字字面量 ⇒ region-arg-number', rDNum68.ok === false && rDNum68.badCalls.length === 1 && rDNum68.badCalls[0].reason === 'region-arg-number')
    const allow68 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion(Object.assign({}, { x0: 0 }), g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, regions64) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, [{ name: \'状态条\', x0: 0, x1: 1 }]) }'
    const rAllow68 = audit.auditRegionEngineCallers(allow68)
    ok('e68:标识符 / 调用 / 对象字面量 / 数组字面量等合法形态不误报', rAllow68.ok === true && rAllow68.badCalls.length === 0)
    const allowM68 = allow68.replace('resolveNoiseRegion(r, g)', 'resolveNoiseRegion(\n    hat.region,\n    g\n  )')
    const rAllowM68 = audit.auditRegionEngineCallers(allowM68)
    ok('e68:多行成员访问实参（hat.region）不误报', rAllowM68.ok === true && rAllowM68.badCalls.length === 0)
    const rNull68 = subs68('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(null, g)')
    ok('e68:null 仍归 E67 单一 reason（不重复记 region-arg-*）', rNull68.ok === false && rNull68.badCalls.length === 1 && rNull68.badCalls[0].reason === 'null-region-arg')
    const rUndef68 = subs68('diffNoiseRegions(a, b, [])', 'diffNoiseRegions(a, b, undefined)')
    ok('e68:undefined 仍归 E67 单一 reason（不重复记 region-arg-*）', rUndef68.ok === false && rUndef68.badCalls.length === 1 && rUndef68.badCalls[0].reason === 'undefined-region-arg')
    const rStrNull68 = subs68('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(\'null\', g)')
    ok('e68:字符串 "null" 不被当成字面量 null（判为 region-arg-string）', rStrNull68.ok === false && rStrNull68.badCalls.length === 1 && rStrNull68.badCalls[0].reason === 'region-arg-string')
    const rComma68 = subs68('diffNoiseRegions(a, b, [])', 'diffNoiseRegions(a, \'x,y\', [])')
    ok('e68:（E80 迁移）字符串实参里的逗号仍不切分（屏蔽后偏移对齐）⇒ 记 arg-2-string 而非 too-many-args', rComma68.ok === false && rComma68.badCalls.length === 1 && rComma68.badCalls[0].reason === 'arg-2-string')
    ok('e68:usage 含 E68 口径且顺序在 E67 之后 E44 之前', src68.indexOf('口径（E68 区域参数形态分类）') >= 0 && src68.indexOf('口径（E67 调用点守卫语义升级）') < src68.indexOf('口径（E68 区域参数形态分类）') && src68.indexOf('口径（E68 区域参数形态分类）') < src68.indexOf('口径（E44 窗口几何探针）'))
    const md68 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e68:Markdown 诚实口径含 E68 参数形态分类整行', md68.indexOf('区域引擎参数形态分类校验（E68）') >= 0 && md68.indexOf('REGION_ENGINE_ARG_FORMS') >= 0)
  }

  /* --- 21.18 E69 模板插值内调用扫描（${…} 表达式代码可见 + 嵌套模板 / 转义 / 注释递归屏蔽） --- */
  {
    const src69 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const base69 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'
    const aud69 = (s) => audit.auditRegionEngineCallers(s)
    const rUnreg69 = aud69(base69 + '\nfunction sneaky(a) { return `x${resolveNoiseRegion({}, a)}` }')
    ok('e69:模板插值内未登记调用可见 ⇒ unregistered 指认 sneaky', rUnreg69.ok === false && rUnreg69.unregistered.length === 1 && rUnreg69.unregistered[0].fn === 'sneaky' && rUnreg69.unregistered[0].engine === 'resolveNoiseRegion')
    const rFew69 = aud69(base69.replace('function diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }', 'function diffWithinRect(a, b) { const x = diffNoiseRegions(a, b, []); return `v${diffNoiseRegions(a, b)}` }'))
    ok('e69:模板插值内少参调用可见 ⇒ badCalls 记 too-few-args', rFew69.ok === false && rFew69.badCalls.length === 1 && rFew69.badCalls[0].fn === 'diffWithinRect' && rFew69.badCalls[0].reason === 'too-few-args')
    const rForm69 = aud69(base69.replace('function resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }', "function resolveStatusBarRegion(g) { const a = resolveNoiseRegion({}, g); return `${resolveNoiseRegion('r', g)}` }"))
    ok('e69:模板插值内形态违规可见 ⇒ badCalls 记 region-arg-string', rForm69.ok === false && rForm69.badCalls.length === 1 && rForm69.badCalls[0].reason === 'region-arg-string' && rForm69.badCalls[0].engine === 'resolveNoiseRegion')
    const rNested69 = aud69(base69 + '\nfunction sneaky2(a) { return `a${`b${resolveNoiseRegion({}, a)}`}c` }')
    ok('e69:嵌套模板插值内调用可见 ⇒ unregistered 指认 sneaky2', rNested69.ok === false && rNested69.unregistered.length === 1 && rNested69.unregistered[0].fn === 'sneaky2')
    const rBrace69 = aud69(base69 + '\nfunction sneaky3(a) { return `${(() => { const o = { a: 1 }; return resolveNoiseRegion(o, a) })()}` }')
    ok('e69:插值内箭头函数块体（嵌套花括号）里的调用可见 ⇒ unregistered 指认 sneaky3', rBrace69.ok === false && rBrace69.unregistered.length === 1 && rBrace69.unregistered[0].fn === 'sneaky3')
    const rOnly69 = aud69(base69.replace('function resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }', 'function resolveStatusBarRegion(g) { return `${resolveNoiseRegion({ x0: 0 }, g)}` }'))
    ok('e69:已登记函数里原被模板遮蔽的唯一调用现被识别（不再误报 missing）', rOnly69.ok === true && rOnly69.missing.length === 0 && rOnly69.badCalls.length === 0 && (rOnly69.callers.resolveNoiseRegion || []).indexOf('resolveStatusBarRegion') >= 0)
    const rPlain69 = aud69(base69 + '\nconst msg = `resolveNoiseRegion(x)`')
    ok('e69:无插值模板文本里的假调用仍被屏蔽', rPlain69.ok === true && rPlain69.unregistered.length === 0)
    const rEsc69 = aud69(base69 + '\nconst msg2 = `x \\${resolveNoiseRegion({})}`')
    ok('e69:转义 \\${ 不算插值（假调用仍屏蔽）', rEsc69.ok === true && rEsc69.unregistered.length === 0)
    const rCom69 = aud69(base69 + '\nconst s3 = `${ "resolveNoiseRegion(x)" /* diffNoiseRegions(a,b,[]) */ }`')
    ok('e69:插值内字符串 / 注释里的假调用仍被屏蔽', rCom69.ok === true && rCom69.unregistered.length === 0 && rCom69.badCalls.length === 0)
    const rObj69 = aud69(base69.replace('function diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }', 'function diffWithinRect(a, b) { return `${diffNoiseRegions(a, b, [{ x0: 0 }])}` }'))
    ok('e69:插值内嵌套花括号（数组 + 对象字面量）正确配对，合法调用不误报', rObj69.ok === true && rObj69.badCalls.length === 0 && rObj69.unregistered.length === 0)
    const rInnerTpl69 = aud69(base69 + '\nconst s4 = `a ${ `resolveNoiseRegion(x)` } b`')
    ok('e69:插值内的嵌套模板文本里的假调用被屏蔽（不暴露成 code）', rInnerTpl69.ok === true && rInnerTpl69.unregistered.length === 0)
    const rRegex69 = aud69(base69 + '\nconst re = /`/; const d = 4 / 2; const t = `ok`')
    ok('e69:正则中的反引号不被当成模板起点（正则 / 除法屏蔽不受影响）', rRegex69.ok === true && rRegex69.unregistered.length === 0 && rRegex69.badCalls.length === 0)
    const rReal69 = aud69(src69)
    ok('e69:真实源码 ok=true、badCalls 空、调用方仍为四个已登记函数', rReal69.ok === true && rReal69.badCalls.length === 0 && rReal69.unregistered.length === 0 && rReal69.missing.length === 0 && rReal69.callers.resolveNoiseRegion.slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion' && rReal69.callers.diffNoiseRegions.slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    ok('e69:usage 含 E69 口径且顺序在 E68 之后 E44 之前', src69.indexOf('口径（E69 模板插值内调用扫描）') >= 0 && src69.indexOf('口径（E68 区域参数形态分类）') < src69.indexOf('口径（E69 模板插值内调用扫描）') && src69.indexOf('口径（E69 模板插值内调用扫描）') < src69.indexOf('口径（E44 窗口几何探针）'))
    const md69 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e69:Markdown 诚实口径含 E69 模板插值整行', md69.indexOf('模板插值内调用扫描（E69）') >= 0 && md69.indexOf('maskJsForAudit') >= 0)
    ok('e69:导出数仍为 63（未新增导出）', Object.keys(audit).length === 63)
  }

  /* --- 21.19 E70 跨实参位置形态与 void 校验（classify void + geometry / refGeometry 实参形态 + badCalls arg-2- / arg-3-） --- */
  {
    const src70 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const base70 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'
    const sub70 = (from, to) => audit.auditRegionEngineCallers(base70.replace(from, to))
    const one70 = (r, reason) => r.ok === false && r.badCalls.length === 1 && r.badCalls[0].reason === reason
    const rVoid70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(void 0, g)')
    ok('e70:区域参数 void 0（resolve）⇒ region-arg-void', one70(rVoid70, 'region-arg-void') && rVoid70.badCalls[0].engine === 'resolveNoiseRegion' && rVoid70.badCalls[0].fn === 'resolveStatusBarRegion')
    const rVoidD70 = sub70('diffNoiseRegions(a, b, [])', 'diffNoiseRegions(a, b, void 0)')
    ok('e70:区域参数 void 0（diff）⇒ region-arg-void', one70(rVoidD70, 'region-arg-void') && rVoidD70.badCalls[0].engine === 'diffNoiseRegions')
    const rVoidCall70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(void(0), g)')
    ok('e70:void(0) 同样归 region-arg-void', one70(rVoidCall70, 'region-arg-void'))
    const rVoidVar70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(void someVar, g)')
    ok('e70:void someVar 同样归 region-arg-void', one70(rVoidVar70, 'region-arg-void'))
    const rVoidId70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(voidx, g)')
    ok('e70:标识符 voidx 不误判为 void', rVoidId70.ok === true && rVoidId70.badCalls.length === 0)
    const rVoidCmt70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion(/* c */ void 0, g)')
    ok('e70:注释后 void 0 仍识别为 void', one70(rVoidCmt70, 'region-arg-void'))
    const rGstr70 = sub70('resolveNoiseRegion({}, g)', "resolveNoiseRegion({}, 'g')")
    ok('e70:geometry 传字符串 ⇒ arg-2-string', one70(rGstr70, 'arg-2-string') && rGstr70.badCalls[0].fn === 'resolveStatusBarRegion')
    const rGnum70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, 0)')
    ok('e70:geometry 传数字 ⇒ arg-2-number', one70(rGnum70, 'arg-2-number'))
    const rGbool70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, true)')
    ok('e70:geometry 传布尔 ⇒ arg-2-boolean', one70(rGbool70, 'arg-2-boolean'))
    const rGarr70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, [])')
    ok('e70:geometry 传数组 ⇒ arg-2-array', one70(rGarr70, 'arg-2-array'))
    const rGtpl70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, `g`)')
    ok('e70:geometry 传模板 ⇒ arg-2-template', one70(rGtpl70, 'arg-2-template'))
    const rGre70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, /g/)')
    ok('e70:geometry 传正则 ⇒ arg-2-regex', one70(rGre70, 'arg-2-regex'))
    const rRstr70 = sub70('resolveNoiseRegion({}, g)', "resolveNoiseRegion({}, {}, 'r')")
    ok('e70:refGeometry（第 3 参）传字符串 ⇒ arg-3-string', one70(rRstr70, 'arg-3-string'))
    const rRnum70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, g, 2522)')
    ok('e70:refGeometry 传数字 ⇒ arg-3-number', one70(rRnum70, 'arg-3-number'))
    const rGnull70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, null)')
    ok('e70:geometry 传 null 允许（回退默认）', rGnull70.ok === true && rGnull70.badCalls.length === 0)
    const rGundef70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, undefined)')
    ok('e70:geometry 传 undefined 允许（回退默认）', rGundef70.ok === true && rGundef70.badCalls.length === 0)
    const rGobj70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, { width: 2522, height: 1357 })')
    ok('e70:geometry 传对象字面量允许', rGobj70.ok === true && rGobj70.badCalls.length === 0)
    const rGcall70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, getGeom())')
    ok('e70:geometry 传函数调用允许', rGcall70.ok === true && rGcall70.badCalls.length === 0)
    const rGvoid70 = sub70('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, void 0, void 0)')
    ok('e70:geometry / refGeometry 传 void 0 不判（回退默认语义）', rGvoid70.ok === true && rGvoid70.badCalls.length === 0)
    const rGmulti70 = sub70('resolveNoiseRegion({}, g)', "resolveNoiseRegion({ x0: 0 },\n  'w',\n  {})")
    ok('e70:多行 geometry 实参传字符串仍 ⇒ arg-2-string', one70(rGmulti70, 'arg-2-string'))
    const rTwo70 = sub70('resolveNoiseRegion({}, g)', "resolveNoiseRegion({}, 'w', 2)")
    ok('e70:geometry 与 refGeometry 同时违规 ⇒ 两条 badCalls（arg-2-string + arg-3-number）', rTwo70.ok === false && rTwo70.badCalls.length === 2 && rTwo70.badCalls.map((b) => b.reason).sort().join(',') === 'arg-2-string,arg-3-number')
    const rReal70 = audit.auditRegionEngineCallers(src70)
    ok('e70:真实源码 ok=true、badCalls 空、调用方仍为四个已登记函数', rReal70.ok === true && rReal70.badCalls.length === 0 && rReal70.unregistered.length === 0 && rReal70.missing.length === 0 && rReal70.callers.resolveNoiseRegion.slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion' && rReal70.callers.diffNoiseRegions.slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    ok('e70:导出数仍为 63（未新增导出，REGION_ENGINE_ARG_CHECKS 仅内部常量）', Object.keys(audit).length === 63 && !Object.prototype.hasOwnProperty.call(audit, 'REGION_ENGINE_ARG_CHECKS'))
    ok('e70:usage 含 E70 口径且顺序在 E69 之后 E44 之前', src70.indexOf('口径（E70 跨实参位置形态与 void 校验）') >= 0 && src70.indexOf('口径（E69 模板插值内调用扫描）') < src70.indexOf('口径（E70 跨实参位置形态与 void 校验）') && src70.indexOf('口径（E70 跨实参位置形态与 void 校验）') < src70.indexOf('口径（E44 窗口几何探针）'))
    const md70 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e70:Markdown 诚实口径含 E70 跨实参整行', md70.indexOf('跨实参位置形态与 void 校验（E70）') >= 0 && md70.indexOf('REGION_ENGINE_ARG_CHECKS') >= 0)
  }

  /* --- 21.20 E71 diffNoiseRegions 图像实参形态校验（imgA 第 1 参 / imgB 第 2 参 + badCalls arg-1- / arg-2-） --- */
  {
    const src71 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const base71 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'
    const sub71 = (from, to) => audit.auditRegionEngineCallers(base71.replace(from, to))
    const one71 = (r, reason) => r.ok === false && r.badCalls.length === 1 && r.badCalls[0].reason === reason
    const D71 = 'diffNoiseRegions(a, b, [])'
    const rAArr71 = sub71(D71, 'diffNoiseRegions([], b, [])')
    ok('e71:imgA 传数组 ⇒ arg-1-array', one71(rAArr71, 'arg-1-array') && rAArr71.badCalls[0].engine === 'diffNoiseRegions' && rAArr71.badCalls[0].fn === 'classifyNoiseRegions')
    const rAObj71 = sub71(D71, 'diffNoiseRegions({}, b, [])')
    ok('e71:imgA 传对象字面量 ⇒ arg-1-object', one71(rAObj71, 'arg-1-object'))
    const rANum71 = sub71(D71, 'diffNoiseRegions(0, b, [])')
    ok('e71:imgA 传数字 ⇒ arg-1-number', one71(rANum71, 'arg-1-number'))
    const rABool71 = sub71(D71, 'diffNoiseRegions(true, b, [])')
    ok('e71:imgA 传布尔 ⇒ arg-1-boolean', one71(rABool71, 'arg-1-boolean'))
    const rATpl71 = sub71(D71, 'diffNoiseRegions(`x`, b, [])')
    ok('e71:imgA 传模板 ⇒ arg-1-template', one71(rATpl71, 'arg-1-template'))
    const rARe71 = sub71(D71, 'diffNoiseRegions(/x/, b, [])')
    ok('e71:imgA 传正则 ⇒ arg-1-regex', one71(rARe71, 'arg-1-regex'))
    const rBArr71 = sub71(D71, 'diffNoiseRegions(a, [], [])')
    ok('e71:imgB 传数组 ⇒ arg-2-array', one71(rBArr71, 'arg-2-array') && rBArr71.badCalls[0].fn === 'classifyNoiseRegions')
    const rBObj71 = sub71(D71, 'diffNoiseRegions(a, { x: 1 }, [])')
    ok('e71:imgB 传对象字面量 ⇒ arg-2-object', one71(rBObj71, 'arg-2-object'))
    const rBNum71 = sub71(D71, 'diffNoiseRegions(a, 3, [])')
    ok('e71:imgB 传数字 ⇒ arg-2-number', one71(rBNum71, 'arg-2-number'))
    const rBBool71 = sub71(D71, 'diffNoiseRegions(a, false, [])')
    ok('e71:imgB 传布尔 ⇒ arg-2-boolean', one71(rBBool71, 'arg-2-boolean'))
    const rBTpl71 = sub71(D71, 'diffNoiseRegions(a, `x`, [])')
    ok('e71:imgB 传模板 ⇒ arg-2-template', one71(rBTpl71, 'arg-2-template'))
    const rBRe71 = sub71(D71, 'diffNoiseRegions(a, /x/, [])')
    ok('e71:imgB 传正则 ⇒ arg-2-regex', one71(rBRe71, 'arg-2-regex'))
    const rBoth71 = sub71(D71, 'diffNoiseRegions([], 3, [])')
    ok('e71:imgA 与 imgB 同时违规 ⇒ 两条 badCalls（arg-1-array + arg-2-number）', rBoth71.ok === false && rBoth71.badCalls.length === 2 && rBoth71.badCalls.map((b) => b.reason).sort().join(',') === 'arg-1-array,arg-2-number')
    const rBStr71 = sub71(D71, "diffNoiseRegions(a, 'x,y', [])")
    ok('e71:（E80 迁移）字符串占位改判 arg-2-string（21.17 commaInStr 断言按新口径迁移）', rBStr71.ok === false && rBStr71.badCalls.length === 1 && rBStr71.badCalls[0].reason === 'arg-2-string')
    const rBNull71 = sub71(D71, 'diffNoiseRegions(a, null, [])')
    ok('e71:imgB 传 null 允许（早返回 null）', rBNull71.ok === true && rBNull71.badCalls.length === 0)
    const rBUndef71 = sub71(D71, 'diffNoiseRegions(a, undefined, [])')
    ok('e71:imgB 传 undefined 允许（早返回 null）', rBUndef71.ok === true && rBUndef71.badCalls.length === 0)
    const rBVoid71 = sub71(D71, 'diffNoiseRegions(a, void 0, [])')
    ok('e71:imgB 传 void 0 允许（等价 undefined）', rBVoid71.ok === true && rBVoid71.badCalls.length === 0)
    const rBMem71 = sub71(D71, 'diffNoiseRegions(state.a, state.b, [])')
    ok('e71:imgA / imgB 传成员访问允许', rBMem71.ok === true && rBMem71.badCalls.length === 0)
    const rBCall71 = sub71(D71, 'diffNoiseRegions(readA(), readB(), [])')
    ok('e71:imgA / imgB 传函数调用允许', rBCall71.ok === true && rBCall71.badCalls.length === 0)
    const rBMulti71 = sub71(D71, 'diffNoiseRegions(a,\n  3,\n  [])')
    ok('e71:多行 imgB 传数字仍 ⇒ arg-2-number', one71(rBMulti71, 'arg-2-number'))
    const rGStr71 = sub71('resolveNoiseRegion({}, g)', "resolveNoiseRegion({}, 'g')")
    ok('e71:resolve geometry 字符串仍 ⇒ arg-2-string（E70 回归）', one71(rGStr71, 'arg-2-string'))
    const rRNum71 = sub71('resolveNoiseRegion({}, g)', 'resolveNoiseRegion({}, g, 2522)')
    ok('e71:resolve refGeometry 数字仍 ⇒ arg-3-number（E70 回归）', one71(rRNum71, 'arg-3-number'))
    const rReal71 = audit.auditRegionEngineCallers(src71)
    ok('e71:真实源码 ok=true、badCalls 空、调用方仍为四个已登记函数', rReal71.ok === true && rReal71.badCalls.length === 0 && rReal71.unregistered.length === 0 && rReal71.missing.length === 0 && rReal71.callers.resolveNoiseRegion.slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion' && rReal71.callers.diffNoiseRegions.slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    ok('e71:导出数仍为 63（REGION_ENGINE_ARG_CHECKS 仍不导出）', Object.keys(audit).length === 63 && !Object.prototype.hasOwnProperty.call(audit, 'REGION_ENGINE_ARG_CHECKS'))
    ok('e71:usage 含 E71 口径且顺序在 E70 之后 E44 之前', src71.indexOf('口径（E71 diffNoiseRegions 图像实参形态校验）') >= 0 && src71.indexOf('口径（E70 跨实参位置形态与 void 校验）') < src71.indexOf('口径（E71 diffNoiseRegions 图像实参形态校验）') && src71.indexOf('口径（E71 diffNoiseRegions 图像实参形态校验）') < src71.indexOf('口径（E44 窗口几何探针）'))
    const md71 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e71:Markdown 诚实口径含 E71 整行', md71.indexOf('diffNoiseRegions 图像实参形态校验（E71）') >= 0 && md71.indexOf('arg-1-<形态>') >= 0)
  }

  /* --- 21.21 E72 条件（三元）表达式实参形态校验与真 AST 化评估结论 --- */
  {
    const src72 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const base72 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'
    const sub72 = (from, to) => audit.auditRegionEngineCallers(base72.replace(from, to))
    const one72 = (r, reason) => r.ok === false && r.badCalls.length === 1 && r.badCalls[0].reason === reason
    const R72 = 'resolveNoiseRegion({}, g)'
    const D72 = 'diffNoiseRegions(a, b, [])'
    const rCond72 = sub72(R72, 'resolveNoiseRegion(c ? [] : [], g)')
    ok('e72:区域参数三元两分支均为禁用字面量 ⇒ region-arg-conditional', one72(rCond72, 'region-arg-conditional') && rCond72.badCalls[0].engine === 'resolveNoiseRegion' && rCond72.badCalls[0].fn === 'resolveStatusBarRegion')
    const rCondOk72 = sub72(R72, 'resolveNoiseRegion(c ? {} : {}, g)')
    ok('e72:区域参数三元两分支均合法 ⇒ 放行', rCondOk72.ok === true && rCondOk72.badCalls.length === 0)
    const rCondMix72 = sub72(R72, 'resolveNoiseRegion(c ? [] : 3, g)')
    ok('e72:区域参数三元两分支形态不同但均禁用 ⇒ region-arg-conditional', one72(rCondMix72, 'region-arg-conditional'))
    const rCondMixOk72 = sub72(R72, 'resolveNoiseRegion(c ? [] : {}, g)')
    ok('e72:区域参数三元含合法分支（array / object 混合）⇒ 放行', rCondMixOk72.ok === true && rCondMixOk72.badCalls.length === 0)
    const rCondNull72 = sub72(R72, 'resolveNoiseRegion(c ? [] : null, g)')
    ok('e72:区域参数三元分支含 null（区域参数视作不可用）⇒ region-arg-conditional', one72(rCondNull72, 'region-arg-conditional'))
    const rCondVoid72 = sub72(R72, 'resolveNoiseRegion(c ? void 0 : [], g)')
    ok('e72:区域参数三元分支含 void 0 ⇒ region-arg-conditional', one72(rCondVoid72, 'region-arg-conditional'))
    const rCondNest72 = sub72(R72, 'resolveNoiseRegion(c ? d ? [] : [] : [], g)')
    ok('e72:嵌套三元（无括号）⇒ region-arg-conditional', one72(rCondNest72, 'region-arg-conditional'))
    const rCondMulti72 = sub72(R72, 'resolveNoiseRegion(\n  c\n    ? []\n    : [],\n  g)')
    ok('e72:多行三元 ⇒ region-arg-conditional', one72(rCondMulti72, 'region-arg-conditional'))
    const rCondCmt72 = sub72(R72, 'resolveNoiseRegion(/* c */ c ? [] : [], g)')
    ok('e72:前导注释后三元 ⇒ region-arg-conditional', one72(rCondCmt72, 'region-arg-conditional'))
    const rCondStr72 = sub72(R72, "resolveNoiseRegion(c ? 'a?b:c' : [], g)")
    ok('e72:字符串分支内的 ? : 不干扰判定 ⇒ region-arg-conditional', one72(rCondStr72, 'region-arg-conditional'))
    const rCondTpl72 = sub72(R72, 'resolveNoiseRegion(c ? `x?${y ? 1 : 2}:z` : [], g)')
    ok('e72:模板插值内的 ? : 不干扰判定 ⇒ region-arg-conditional', one72(rCondTpl72, 'region-arg-conditional'))
    const rCondParen72 = sub72(R72, 'resolveNoiseRegion(c ? (d ? [] : []) : [], g)')
    ok('e73 升级（原 e72 边界）：括号包裹的嵌套三元分支递归判定 ⇒ region-arg-conditional', one72(rCondParen72, 'region-arg-conditional'))
    const rCondWholeParen72 = sub72(R72, 'resolveNoiseRegion((c ? [] : []), g)')
    ok('e73 升级（原 e72 边界）：整体括号包裹的三元剥离后判定 ⇒ region-arg-conditional', one72(rCondWholeParen72, 'region-arg-conditional'))
    const rArgCond72 = sub72(R72, "resolveNoiseRegion({}, c ? 'a' : 'b')")
    ok('e72:geometry 三元两分支均字符串（禁用）⇒ arg-2-conditional', one72(rArgCond72, 'arg-2-conditional'))
    const rArgCondNull72 = sub72(R72, 'resolveNoiseRegion({}, c ? null : 0)')
    ok('e72:geometry 三元分支含 null（允许值）⇒ 放行', rArgCondNull72.ok === true && rArgCondNull72.badCalls.length === 0)
    const rArgCondMix72 = sub72(R72, 'resolveNoiseRegion({}, c ? getG() : {})')
    ok('e72:geometry 三元混入调用 / 对象字面量（允许）⇒ 放行', rArgCondMix72.ok === true && rArgCondMix72.badCalls.length === 0)
    const rImgA72 = sub72(D72, 'diffNoiseRegions(c ? [] : [], b, [])')
    ok('e72:imgA 三元两分支均数组（禁用）⇒ arg-1-conditional', one72(rImgA72, 'arg-1-conditional') && rImgA72.badCalls[0].fn === 'classifyNoiseRegions')
    const rImgB72 = sub72(D72, 'diffNoiseRegions(a, c ? 1 : 2, [])')
    ok('e72:imgB 三元两分支均数字（禁用）⇒ arg-2-conditional', one72(rImgB72, 'arg-2-conditional'))
    const rImgBStr72 = sub72(D72, 'diffNoiseRegions(a, c ? [] : {}, [])')
    ok('e72:imgB 三元两分支均禁用（array / object）⇒ arg-2-conditional', one72(rImgBStr72, 'arg-2-conditional'))
    const rImgBStrAllow72 = sub72(D72, "diffNoiseRegions(a, c ? 'x' : {}, [])")
    ok('e72:（E80 迁移）imgB 三元字符串分支现列禁 ⇒ 两分支均禁用记 arg-2-conditional', rImgBStrAllow72.ok === false && rImgBStrAllow72.badCalls.length === 1 && rImgBStrAllow72.badCalls[0].reason === 'arg-2-conditional')
    const rImgBAllow72 = sub72(D72, 'diffNoiseRegions(a, c ? null : a, [])')
    ok('e72:imgB 三元含允许值（null / 标识符）⇒ 放行', rImgBAllow72.ok === true && rImgBAllow72.badCalls.length === 0)
    const rKwNull72 = sub72(R72, 'resolveNoiseRegion(null ?? {}, g)')
    ok('e72:null ?? {} 不再误判为 null 字面量 ⇒ 放行', rKwNull72.ok === true && rKwNull72.badCalls.length === 0)
    const rKwTrue72 = sub72(R72, 'resolveNoiseRegion(true && {}, g)')
    ok('e72:true && {} 不再误判为 boolean 字面量 ⇒ 放行', rKwTrue72.ok === true && rKwTrue72.badCalls.length === 0)
    const rKwFalse72 = sub72(R72, 'resolveNoiseRegion(false || {}, g)')
    ok('e72:false || {} 归 identifier ⇒ 放行', rKwFalse72.ok === true && rKwFalse72.badCalls.length === 0)
    const rNullReg72 = sub72(R72, 'resolveNoiseRegion(null, g)')
    ok('e72:区域参数裸 null 仍走 E67 null-region-arg（回归）', one72(rNullReg72, 'null-region-arg'))
    const rArrReg72 = sub72(R72, 'resolveNoiseRegion([], g)')
    ok('e72:区域参数裸数组仍走 region-arg-array（回归）', one72(rArrReg72, 'region-arg-array'))
    const rMember72 = sub72(R72, 'resolveNoiseRegion(a?.region, g)')
    ok('e72:可选链 a?.region 不误判为三元 ⇒ member 放行', rMember72.ok === true && rMember72.badCalls.length === 0)
    const rCall72 = sub72(R72, 'resolveNoiseRegion(getDefault(), g)')
    ok('e72:函数返回值不判（边界）⇒ 放行', rCall72.ok === true && rCall72.badCalls.length === 0)
    const rTag72 = sub72(R72, 'resolveNoiseRegion(tag`x`, g)')
    ok('e72:标签模板不判（边界）⇒ 放行', rTag72.ok === true && rTag72.badCalls.length === 0)
    const rComma72 = sub72(R72, 'resolveNoiseRegion((0, {}), g)')
    ok('e72:逗号表达式（括号包裹）归 other ⇒ 放行', rComma72.ok === true && rComma72.badCalls.length === 0)
    const rLogic72 = sub72(R72, 'resolveNoiseRegion(a || [], g)')
    ok('e72:逻辑表达式不判（边界）⇒ 放行', rLogic72.ok === true && rLogic72.badCalls.length === 0)
    const rReal72 = audit.auditRegionEngineCallers(src72)
    ok('e72:真实源码 ok=true、badCalls 空、调用方仍为四个已登记函数', rReal72.ok === true && rReal72.badCalls.length === 0 && rReal72.unregistered.length === 0 && rReal72.missing.length === 0 && rReal72.callers.resolveNoiseRegion.slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion' && rReal72.callers.diffNoiseRegions.slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    ok('e72:导出数仍为 63（未新增导出）', Object.keys(audit).length === 63)
    ok('e72:usage 含 E72 口径且顺序在 E71 之后 E44 之前', src72.indexOf('口径（E72 条件表达式实参形态校验）') >= 0 && src72.indexOf('口径（E71 diffNoiseRegions 图像实参形态校验）') < src72.indexOf('口径（E72 条件表达式实参形态校验）') && src72.indexOf('口径（E72 条件表达式实参形态校验）') < src72.indexOf('口径（E44 窗口几何探针）'))
    const md72 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e72:Markdown 诚实口径含 E72 整行', md72.indexOf('条件表达式实参形态校验（E72）') >= 0 && md72.indexOf('region-arg-conditional') >= 0)
  }

  /* --- 21.22 E73 整体括号剥离、括号包裹分支递归判定与逗号表达式保护 --- */
  {
    const src73 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const base73 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'
    const sub73 = (from, to) => audit.auditRegionEngineCallers(base73.replace(from, to))
    const one73 = (r, reason) => r.ok === false && r.badCalls.length === 1 && r.badCalls[0].reason === reason
    const R73 = 'resolveNoiseRegion({}, g)'
    const D73 = 'diffNoiseRegions(a, b, [])'
    const rPArr73 = sub73(R73, 'resolveNoiseRegion(([]), g)')
    ok('e73:区域参数整体括号数组 ⇒ region-arg-array', one73(rPArr73, 'region-arg-array') && rPArr73.badCalls[0].fn === 'resolveStatusBarRegion')
    const rPNull73 = sub73(R73, 'resolveNoiseRegion((null), g)')
    ok('e73:区域参数整体括号 null ⇒ null-region-arg（E67 同名 reason）', one73(rPNull73, 'null-region-arg'))
    const rPUndef73 = sub73(R73, 'resolveNoiseRegion((undefined), g)')
    ok('e73:区域参数整体括号 undefined ⇒ undefined-region-arg', one73(rPUndef73, 'undefined-region-arg'))
    const rPVoid73 = sub73(R73, 'resolveNoiseRegion((void 0), g)')
    ok('e73:区域参数整体括号 void 0 ⇒ region-arg-void', one73(rPVoid73, 'region-arg-void'))
    const rPBool73 = sub73(R73, 'resolveNoiseRegion((true), g)')
    ok('e73:区域参数整体括号布尔字面量 ⇒ region-arg-boolean', one73(rPBool73, 'region-arg-boolean'))
    const rPObj73 = sub73(R73, 'resolveNoiseRegion(({}), g)')
    ok('e73:区域参数整体括号对象字面量（合法形态）⇒ 放行', rPObj73.ok === true && rPObj73.badCalls.length === 0)
    const rPStr73 = sub73(R73, "resolveNoiseRegion(('x'), g)")
    ok('e73:区域参数整体括号字符串 ⇒ region-arg-string', one73(rPStr73, 'region-arg-string'))
    const rPNum73 = sub73(R73, 'resolveNoiseRegion((0), g)')
    ok('e73:区域参数整体括号数字 ⇒ region-arg-number', one73(rPNum73, 'region-arg-number'))
    const rPTpl73 = sub73(R73, 'resolveNoiseRegion((`x`), g)')
    ok('e73:区域参数整体括号模板 ⇒ region-arg-template', one73(rPTpl73, 'region-arg-template'))
    const rPRe73 = sub73(R73, 'resolveNoiseRegion((/x/), g)')
    ok('e73:区域参数整体括号正则 ⇒ region-arg-regex', one73(rPRe73, 'region-arg-regex'))
    const rPDbl73 = sub73(R73, 'resolveNoiseRegion(((c ? [] : [])), g)')
    ok('e73:双层整体括号三元 ⇒ region-arg-conditional', one73(rPDbl73, 'region-arg-conditional'))
    const rPTail73 = sub73(R73, 'resolveNoiseRegion((c ? [] : []) /* t */, g)')
    ok('e73:整体括号三元 + 尾注释仍剥离 ⇒ region-arg-conditional', one73(rPTail73, 'region-arg-conditional'))
    const rPLead73 = sub73(R73, 'resolveNoiseRegion(/* l */ (c ? [] : []), g)')
    ok('e73:前导注释 + 整体括号三元 ⇒ region-arg-conditional', one73(rPLead73, 'region-arg-conditional'))
    const rPSpace73 = sub73(R73, 'resolveNoiseRegion(([] ), g)')
    ok('e73:整体括号内尾空格仍剥离 ⇒ region-arg-array', one73(rPSpace73, 'region-arg-array'))
    const rPWholeOk73 = sub73(R73, 'resolveNoiseRegion((c ? {} : {}), g)')
    ok('e73:整体括号三元两分支均合法 ⇒ 放行', rPWholeOk73.ok === true && rPWholeOk73.badCalls.length === 0)
    const rPWholeMix73 = sub73(R73, 'resolveNoiseRegion((c ? [] : {}), g)')
    ok('e73:整体括号三元含合法分支 ⇒ 放行', rPWholeMix73.ok === true && rPWholeMix73.badCalls.length === 0)
    const rBNest73 = sub73(R73, 'resolveNoiseRegion(c ? (d ? [] : {}) : [], g)')
    ok('e73:括号包裹分支（嵌套三元）含合法分支 ⇒ 放行', rBNest73.ok === true && rBNest73.badCalls.length === 0)
    const rBCmt73 = sub73(R73, 'resolveNoiseRegion(c ? (/* x */ d ? [] : []) : [], g)')
    ok('e73:括号包裹分支内含前导注释 ⇒ region-arg-conditional', one73(rBCmt73, 'region-arg-conditional'))
    const rBElse73 = sub73(R73, 'resolveNoiseRegion(false ? [] : (d ? [] : []), g)')
    ok('e73:else 分支为括号包裹三元 ⇒ region-arg-conditional', one73(rBElse73, 'region-arg-conditional'))
    const rBNull73 = sub73(R73, 'resolveNoiseRegion(c ? null : (undefined), g)')
    ok('e73:三元分支含括号 undefined（区域参数视作不可用）⇒ region-arg-conditional', one73(rBNull73, 'region-arg-conditional'))
    const rBDbl73 = sub73(R73, 'resolveNoiseRegion(c ? (d ? [] : null) : [], g)')
    ok('e73:括号包裹嵌套三元含 null 分支 ⇒ region-arg-conditional', one73(rBDbl73, 'region-arg-conditional'))
    const rLogicP73 = sub73(R73, 'resolveNoiseRegion((c ? [] : []) || x, g)')
    ok('e75 升级（原 e73 边界）：未整体包裹的括号三元 + || 尾随（左操作数全分支恒真）⇒ region-arg-conditional', one73(rLogicP73, 'region-arg-conditional'))
    const rPlusP73 = sub73(R73, 'resolveNoiseRegion((a) + (b), g)')
    ok('e73:两段括号不相接（(a) + (b)）不剥（边界）⇒ 放行', rPlusP73.ok === true && rPlusP73.badCalls.length === 0)
    const rComma73 = sub73(R73, 'resolveNoiseRegion((0, {}), g)')
    ok('e74 口径（原 e73 用例）：括号逗号表达式（0, {}）末项 {} 合法 ⇒ 放行', rComma73.ok === true && rComma73.badCalls.length === 0)
    const rCommaArr73 = sub73(R73, 'resolveNoiseRegion((a, []), g)')
    ok('e74 升级（原 e73 边界）：括号逗号表达式（a, []）末项数组 ⇒ region-arg-array', one73(rCommaArr73, 'region-arg-array'))
    const rCallP73 = sub73(R73, 'resolveNoiseRegion((getDefault()), g)')
    ok('e73:整体括号函数调用 ⇒ call 放行', rCallP73.ok === true && rCallP73.badCalls.length === 0)
    const rNullishP73 = sub73(R73, 'resolveNoiseRegion((null ?? {}), g)')
    ok('e73:整体括号关键字前缀（null ?? {}）⇒ identifier 放行', rNullishP73.ok === true && rNullishP73.badCalls.length === 0)
    const rIdP73 = sub73(R73, 'resolveNoiseRegion((c), g)')
    ok('e73:整体括号标识符 ⇒ 放行', rIdP73.ok === true && rIdP73.badCalls.length === 0)
    const rOptP73 = sub73(R73, 'resolveNoiseRegion((a?.region), g)')
    ok('e73:整体括号可选链成员 ⇒ 放行', rOptP73.ok === true && rOptP73.badCalls.length === 0)
    const rGeoCond73 = sub73(R73, "resolveNoiseRegion({}, (c ? 'a' : 'b'))")
    ok('e73:geometry 整体括号三元两分支均字符串（禁用）⇒ arg-2-conditional', one73(rGeoCond73, 'arg-2-conditional'))
    const rGeoArr73 = sub73(R73, 'resolveNoiseRegion({}, ([]))')
    ok('e73:geometry 整体括号数组 ⇒ arg-2-array', one73(rGeoArr73, 'arg-2-array'))
    const rGeoNull73 = sub73(R73, 'resolveNoiseRegion({}, (null))')
    ok('e73:geometry 整体括号 null（允许值）⇒ 放行', rGeoNull73.ok === true && rGeoNull73.badCalls.length === 0)
    const rImgA73 = sub73(D73, 'diffNoiseRegions((c ? [] : []), b, [])')
    ok('e73:imgA 整体括号三元 ⇒ arg-1-conditional', one73(rImgA73, 'arg-1-conditional') && rImgA73.badCalls[0].fn === 'classifyNoiseRegions')
    const rImgB73 = sub73(D73, 'diffNoiseRegions(a, (1), [])')
    ok('e73:imgB 整体括号数字 ⇒ arg-2-number', one73(rImgB73, 'arg-2-number'))
    const rImgBStr73 = sub73(D73, "diffNoiseRegions(a, (c ? 'x' : {}), [])")
    ok('e73:（E80 迁移）imgB 整体括号三元含字符串分支（现列禁）⇒ arg-2-conditional', rImgBStr73.ok === false && rImgBStr73.badCalls.length === 1 && rImgBStr73.badCalls[0].reason === 'arg-2-conditional')
    const rDiffReg73 = sub73(D73, 'diffNoiseRegions(a, b, (c ? {} : {}))')
    ok('e73:diff 区域参数整体括号三元两分支均对象（禁用）⇒ region-arg-conditional', one73(rDiffReg73, 'region-arg-conditional') && rDiffReg73.badCalls[0].engine === 'diffNoiseRegions')
    const rDiffArr73 = sub73(D73, 'diffNoiseRegions(a, b, ([]))')
    ok('e73:diff 区域参数整体括号数组（合法形态）⇒ 放行', rDiffArr73.ok === true && rDiffArr73.badCalls.length === 0)
    const rReal73 = audit.auditRegionEngineCallers(src73)
    ok('e73:真实源码 ok=true、badCalls 空、调用方仍为四个已登记函数', rReal73.ok === true && rReal73.badCalls.length === 0 && rReal73.unregistered.length === 0 && rReal73.missing.length === 0 && rReal73.callers.resolveNoiseRegion.slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion' && rReal73.callers.diffNoiseRegions.slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    ok('e73:导出数仍为 63（未新增导出）', Object.keys(audit).length === 63)
    ok('e73:usage 含 E73 口径且顺序在 E72 之后 E44 之前', src73.indexOf('口径（E73 括号剥离与条件表达式边界续补）') >= 0 && src73.indexOf('口径（E72 条件表达式实参形态校验）') < src73.indexOf('口径（E73 括号剥离与条件表达式边界续补）') && src73.indexOf('口径（E73 括号剥离与条件表达式边界续补）') < src73.indexOf('口径（E44 窗口几何探针）'))
    const md73 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e73:Markdown 诚实口径含 E73 整行', md73.indexOf('括号剥离与条件表达式边界续补（E73）') >= 0 && md73.indexOf('(d ? [] : [])') >= 0)
  }

  /* --- 21.23 E74 逗号表达式末项形态浅判定（a, b ⇒ b 归约到最后一个操作数） --- */
  {
    const src74 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const base74 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'
    const sub74 = (from, to) => audit.auditRegionEngineCallers(base74.replace(from, to))
    const one74 = (r, reason) => r.ok === false && r.badCalls.length === 1 && r.badCalls[0].reason === reason
    const R74 = 'resolveNoiseRegion({}, g)'
    const D74 = 'diffNoiseRegions(a, b, [])'
    const allow74 = (r) => r.ok === true && r.badCalls.length === 0
    const rCNum74 = sub74(R74, 'resolveNoiseRegion((a, 3), g)')
    ok('e74:逗号末项数字 ⇒ region-arg-number', one74(rCNum74, 'region-arg-number') && rCNum74.badCalls[0].fn === 'resolveStatusBarRegion')
    const rCStr74 = sub74(R74, "resolveNoiseRegion((a, 'x'), g)")
    ok('e74:逗号末项字符串 ⇒ region-arg-string', one74(rCStr74, 'region-arg-string'))
    const rCBool74 = sub74(R74, 'resolveNoiseRegion((a, true), g)')
    ok('e74:逗号末项布尔 ⇒ region-arg-boolean', one74(rCBool74, 'region-arg-boolean'))
    const rCNull74 = sub74(R74, 'resolveNoiseRegion((a, null), g)')
    ok('e74:逗号末项 null ⇒ null-region-arg（E67 同名 reason）', one74(rCNull74, 'null-region-arg'))
    const rCUndef74 = sub74(R74, 'resolveNoiseRegion((a, undefined), g)')
    ok('e74:逗号末项 undefined ⇒ undefined-region-arg', one74(rCUndef74, 'undefined-region-arg'))
    const rCVoid74 = sub74(R74, 'resolveNoiseRegion((a, void 0), g)')
    ok('e74:逗号末项 void 0 ⇒ region-arg-void', one74(rCVoid74, 'region-arg-void'))
    const rCCondBad74 = sub74(R74, 'resolveNoiseRegion((a, c ? [] : []), g)')
    ok('e74:逗号末项三元两分支均禁用 ⇒ region-arg-conditional', one74(rCCondBad74, 'region-arg-conditional'))
    const rCCondMix74 = sub74(R74, 'resolveNoiseRegion((a, c ? [] : {}), g)')
    ok('e74:逗号末项三元含合法分支 ⇒ 放行', allow74(rCCondMix74))
    const rCParenArr74 = sub74(R74, 'resolveNoiseRegion((a, ([])), g)')
    ok('e74:逗号末项括号包裹数组 ⇒ region-arg-array', one74(rCParenArr74, 'region-arg-array'))
    const rCChain74 = sub74(R74, 'resolveNoiseRegion((a, (0, [])), g)')
    ok('e74:链式逗号末项括号逗号末项数组 ⇒ region-arg-array', one74(rCChain74, 'region-arg-array'))
    const rCObjInner74 = sub74(R74, 'resolveNoiseRegion((a, {x: 1, y: 2}), g)')
    ok('e74:逗号末项对象内部逗号不算顶层 ⇒ 对象合法放行', allow74(rCObjInner74))
    const rCId74 = sub74(R74, 'resolveNoiseRegion((a, b), g)')
    ok('e74:逗号末项标识符 ⇒ 放行', allow74(rCId74))
    const rCFirstIgnored74 = sub74(R74, 'resolveNoiseRegion((c ? [] : {}, a), g)')
    ok('e74:结果取最后操作数 a（前导禁用三元不影响结果）⇒ 放行', allow74(rCFirstIgnored74))
    const rCFirstInvalid74 = sub74(R74, 'resolveNoiseRegion((c ? [] : {}, d ? [] : []), g)')
    ok('e74:结果取最后三元（全禁用）⇒ region-arg-conditional（先归约再判三元）', one74(rCFirstInvalid74, 'region-arg-conditional'))
    const rCCondNum74 = sub74(R74, 'resolveNoiseRegion((a, c ? 1 : 2), g)')
    ok('e74:逗号末项三元两分支均数字 ⇒ region-arg-conditional', one74(rCCondNum74, 'region-arg-conditional'))
    const rCTrail74 = sub74(R74, 'resolveNoiseRegion((a,), g)')
    ok('e74:尾随逗号空末项 ⇒ 归 other 放行（边界）', allow74(rCTrail74))
    const rCCmt74 = sub74(R74, 'resolveNoiseRegion((a, /* c */ []), g)')
    ok('e74:逗号末项前含注释 ⇒ region-arg-array', one74(rCCmt74, 'region-arg-array'))
    const rCTailCmt74 = sub74(R74, 'resolveNoiseRegion((a, [] /* t */), g)')
    ok('e74:逗号末项数组带尾注释 ⇒ region-arg-array', one74(rCTailCmt74, 'region-arg-array'))
    const rCStrComma74 = sub74(R74, "resolveNoiseRegion((a, 'x,y'), g)")
    ok('e74:字符串内逗号不切分 ⇒ region-arg-string（非 too-many-args）', one74(rCStrComma74, 'region-arg-string'))
    const rCArrInner74 = sub74(R74, 'resolveNoiseRegion((a, [1, 2]), g)')
    ok('e74:逗号末项数组内部逗号不切分 ⇒ region-arg-array', one74(rCArrInner74, 'region-arg-array'))
    const rCTpl74 = sub74(R74, 'resolveNoiseRegion((a, `x`), g)')
    ok('e74:逗号末项模板 ⇒ region-arg-template', one74(rCTpl74, 'region-arg-template'))
    const rCRe74 = sub74(R74, 'resolveNoiseRegion((a, /x/), g)')
    ok('e74:逗号末项正则 ⇒ region-arg-regex', one74(rCRe74, 'region-arg-regex'))
    const rGeoStr74 = sub74(R74, "resolveNoiseRegion({}, (a, 'g'))")
    ok('e74:geometry 逗号末项字符串 ⇒ arg-2-string', one74(rGeoStr74, 'arg-2-string'))
    const rGeoNum74 = sub74(R74, 'resolveNoiseRegion({}, (a, 0))')
    ok('e74:geometry 逗号末项数字 ⇒ arg-2-number', one74(rGeoNum74, 'arg-2-number'))
    const rGeoCall74 = sub74(R74, 'resolveNoiseRegion({}, (a, getG()))')
    ok('e74:geometry 逗号末项调用 ⇒ 放行', allow74(rGeoCall74))
    const rDiffObj74 = sub74(D74, 'diffNoiseRegions(a, b, (0, {}))')
    ok('e74:diff 区域参数逗号末项对象（禁用）⇒ region-arg-object', one74(rDiffObj74, 'region-arg-object'))
    const rDiffArrOk74 = sub74(D74, 'diffNoiseRegions(a, b, (0, []))')
    ok('e74:diff 区域参数逗号末项数组（合法形态）⇒ 放行', allow74(rDiffArrOk74))
    const rImgA74 = sub74(D74, 'diffNoiseRegions((0, []), b, [])')
    ok('e74:imgA 逗号末项数组 ⇒ arg-1-array', one74(rImgA74, 'arg-1-array') && rImgA74.badCalls[0].fn === 'classifyNoiseRegions')
    const rImgB74 = sub74(D74, 'diffNoiseRegions(a, (0, 3), [])')
    ok('e74:imgB 逗号末项数字 ⇒ arg-2-number', one74(rImgB74, 'arg-2-number'))
    const rDiffCond74 = sub74(D74, 'diffNoiseRegions(a, b, (a, c ? {} : {}))')
    ok('e74:diff 区域参数逗号末项三元两分支均对象 ⇒ region-arg-conditional', one74(rDiffCond74, 'region-arg-conditional') && rDiffCond74.badCalls[0].engine === 'diffNoiseRegions')
    const rBranchComma73 = sub74(R74, 'resolveNoiseRegion(c ? (0, []) : [], g)')
    ok('e74:三元分支括号逗号末项数组 ⇒ region-arg-conditional', one74(rBranchComma73, 'region-arg-conditional'))
    const rBranchCommaOk74 = sub74(R74, 'resolveNoiseRegion(c ? (0, {}) : [], g)')
    ok('e74:三元分支括号逗号末项对象（合法分支）⇒ 放行', allow74(rBranchCommaOk74))
    const rCommaCondMix74 = sub74(R74, 'resolveNoiseRegion((0, c ? [] : {}), g)')
    ok('e74:逗号末项三元混合（合法分支）⇒ 放行', allow74(rCommaCondMix74))
    const rLogicLast74 = sub74(R74, 'resolveNoiseRegion((a, b || []), g)')
    ok('e74:逗号末项逻辑表达式不判（边界）⇒ 放行', allow74(rLogicLast74))
    const rReal74 = audit.auditRegionEngineCallers(src74)
    ok('e74:真实源码 ok=true、badCalls 空、调用方仍为四个已登记函数', rReal74.ok === true && rReal74.badCalls.length === 0 && rReal74.unregistered.length === 0 && rReal74.missing.length === 0 && rReal74.callers.resolveNoiseRegion.slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion' && rReal74.callers.diffNoiseRegions.slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    ok('e74:导出数仍为 63（未新增导出）', Object.keys(audit).length === 63)
    ok('e74:usage 含 E74 口径且顺序在 E73 之后 E44 之前', src74.indexOf('口径（E74 逗号表达式末项形态浅判定）') >= 0 && src74.indexOf('口径（E73 括号剥离与条件表达式边界续补）') < src74.indexOf('口径（E74 逗号表达式末项形态浅判定）') && src74.indexOf('口径（E74 逗号表达式末项形态浅判定）') < src74.indexOf('口径（E44 窗口几何探针）'))
    const md74 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e74:Markdown 诚实口径含 E74 整行', md74.indexOf('逗号表达式末项形态浅判定（E74）') >= 0 && md74.indexOf('a, b ⇒ b') >= 0)
  }

  /* --- 21.24 E75 短路逻辑表达式确定侧归约（|| / && / ?? 仅左值可静态确定时归约） --- */
  {
    const src75 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const base75 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'
    const sub75 = (from, to) => audit.auditRegionEngineCallers(base75.replace(from, to))
    const one75 = (r, reason) => r.ok === false && r.badCalls.length === 1 && r.badCalls[0].reason === reason
    const allow75 = (r) => r.ok === true && r.badCalls.length === 0
    const R75 = 'resolveNoiseRegion({}, g)'
    const D75 = 'diffNoiseRegions(a, b, [])'
    const rOrNull75 = sub75(R75, 'resolveNoiseRegion((null || []), g)')
    ok('e75:|| 左值 null ⇒ 取右侧 [] ⇒ region-arg-array', one75(rOrNull75, 'region-arg-array') && rOrNull75.badCalls[0].fn === 'resolveStatusBarRegion')
    ok('e75:|| 左值 undefined ⇒ 取右侧 [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((undefined || []), g)'), 'region-arg-array'))
    ok('e75:|| 左值 false ⇒ 取右侧 [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((false || []), g)'), 'region-arg-array'))
    ok('e75:|| 左值 0 ⇒ 取右侧 [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((0 || []), g)'), 'region-arg-array'))
    ok('e75:|| 左值空字符串 ⇒ 取右侧 [] ⇒ region-arg-array', one75(sub75(R75, "resolveNoiseRegion(('' || []), g)"), 'region-arg-array'))
    ok('e75:|| 左值空模板 ⇒ 取右侧 [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((`` || []), g)'), 'region-arg-array'))
    ok('e75:|| 左值真数字 1 ⇒ 结果 1 ⇒ region-arg-number', one75(sub75(R75, 'resolveNoiseRegion((1 || []), g)'), 'region-arg-number'))
    ok('e75:|| 左值真字符串 ⇒ 结果该字符串 ⇒ region-arg-string', one75(sub75(R75, "resolveNoiseRegion(('x' || {}), g)"), 'region-arg-string'))
    ok('e75:|| 左值非空模板 ⇒ 结果该模板 ⇒ region-arg-template', one75(sub75(R75, 'resolveNoiseRegion((`x` || {}), g)'), 'region-arg-template'))
    ok('e75:|| 左值正则（恒真）⇒ 结果该正则 ⇒ region-arg-regex', one75(sub75(R75, 'resolveNoiseRegion((/x/ || {}), g)'), 'region-arg-regex'))
    ok('e75:|| 左值数组字面量（恒真）⇒ 结果该数组 ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion(([] || x), g)'), 'region-arg-array'))
    ok('e75:|| 左值对象字面量（恒真）⇒ 结果该对象 ⇒ 放行', allow75(sub75(R75, 'resolveNoiseRegion(({} || []), g)')))
    ok('e75:|| 左值 true ⇒ 结果 true ⇒ region-arg-boolean', one75(sub75(R75, 'resolveNoiseRegion((true || []), g)'), 'region-arg-boolean'))
    ok('e75:&& 左值 true ⇒ 取右侧 [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((true && []), g)'), 'region-arg-array'))
    ok('e75:&& 左值 true ⇒ 取右侧 {}（合法形态）⇒ 放行', allow75(sub75(R75, 'resolveNoiseRegion((true && {}), g)')))
    ok('e75:&& 左值 false ⇒ 结果 false ⇒ region-arg-boolean', one75(sub75(R75, 'resolveNoiseRegion((false && []), g)'), 'region-arg-boolean'))
    ok('e75:&& 左值 null ⇒ 结果 null ⇒ null-region-arg', one75(sub75(R75, 'resolveNoiseRegion((null && []), g)'), 'null-region-arg'))
    ok('e75:&& 左值 undefined ⇒ 结果 undefined ⇒ undefined-region-arg', one75(sub75(R75, 'resolveNoiseRegion((undefined && []), g)'), 'undefined-region-arg'))
    ok('e75:&& 左值 0 ⇒ 结果 0 ⇒ region-arg-number', one75(sub75(R75, 'resolveNoiseRegion((0 && []), g)'), 'region-arg-number'))
    ok('e75:&& 左值未知（a）⇒ 不归约、放行', allow75(sub75(R75, 'resolveNoiseRegion((a && []), g)')))
    ok('e75:?? 左值 null ⇒ 取右侧 [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((null ?? []), g)'), 'region-arg-array'))
    ok('e75:?? 左值 undefined ⇒ 取右侧 [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((undefined ?? []), g)'), 'region-arg-array'))
    ok('e75:?? 左值 0（非空值）⇒ 结果 0 ⇒ region-arg-number', one75(sub75(R75, 'resolveNoiseRegion((0 ?? []), g)'), 'region-arg-number'))
    ok('e75:?? 左值 false（非空值）⇒ 结果 false ⇒ region-arg-boolean', one75(sub75(R75, 'resolveNoiseRegion((false ?? []), g)'), 'region-arg-boolean'))
    ok('e75:?? 左值空字符串（非空值）⇒ 结果该字符串 ⇒ region-arg-string', one75(sub75(R75, "resolveNoiseRegion(('' ?? []), g)"), 'region-arg-string'))
    ok('e75:?? 左值未知（a）⇒ 不归约、放行', allow75(sub75(R75, 'resolveNoiseRegion((a ?? []), g)')))
    ok('e75:括号三元全分支恒真 + || 尾随 ⇒ region-arg-conditional（原 E73 边界升级）', one75(sub75(R75, 'resolveNoiseRegion((c ? [] : []) || x, g)'), 'region-arg-conditional'))
    ok('e75:括号三元混合（[] / {}）恒真 ⇒ 结果该三元 ⇒ 放行', allow75(sub75(R75, 'resolveNoiseRegion((c ? [] : {}) || x, g)')))
    ok('e75:括号三元分支 [] / null 真值不确定 ⇒ 不归约、放行（边界）', allow75(sub75(R75, 'resolveNoiseRegion((c ? [] : null) || [], g)')))
    ok('e75:|| 链 null || false || [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((null || false || []), g)'), 'region-arg-array'))
    ok('e75:|| 链 0 || 5 || [] ⇒ 5 恒真 ⇒ region-arg-number', one75(sub75(R75, 'resolveNoiseRegion((0 || 5 || []), g)'), 'region-arg-number'))
    ok('e75:优先级 (true && []) || {} ⇒ [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((true && [] || {}), g)'), 'region-arg-array'))
    ok('e75:优先级 (false && []) || {} ⇒ {} ⇒ 放行', allow75(sub75(R75, 'resolveNoiseRegion((false && [] || {}), g)')))
    ok('e75:优先级 null || (true && []) ⇒ [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((null || true && []), g)'), 'region-arg-array'))
    ok('e75:?? 链 null ?? undefined ?? [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((null ?? undefined ?? []), g)'), 'region-arg-array'))
    ok('e75:|| 左值 void 0（空值）⇒ 取右侧 [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((void 0 || []), g)'), 'region-arg-array'))
    ok('e75:回归：左值未知 a || [] ⇒ 放行（E72 边界保持）', allow75(sub75(R75, 'resolveNoiseRegion((a || []), g)')))
    ok('e75:回归：逗号末项 b || [] 左值未知 ⇒ 放行（E74 边界保持）', allow75(sub75(R75, 'resolveNoiseRegion((a, b || []), g)')))
    ok('e75:geometry || 左值 null ⇒ arg-2-array', one75(sub75(R75, 'resolveNoiseRegion({}, (null || []))'), 'arg-2-array'))
    ok('e75:geometry ?? 左值 undefined ⇒ arg-2-string', one75(sub75(R75, "resolveNoiseRegion({}, (undefined ?? 'g'))"), 'arg-2-string'))
    ok('e75:diff 区域 || 左值 false ⇒ region-arg-object', one75(sub75(D75, 'diffNoiseRegions(a, b, (false || {}))'), 'region-arg-object') && sub75(D75, 'diffNoiseRegions(a, b, (false || {}))').badCalls[0].engine === 'diffNoiseRegions')
    ok('e75:imgA || 左值 null ⇒ arg-1-array', one75(sub75(D75, 'diffNoiseRegions((null || []), b, [])'), 'arg-1-array'))
    ok('e75:imgB && 左值 true ⇒ arg-2-number', one75(sub75(D75, 'diffNoiseRegions(a, (true && 3), [])'), 'arg-2-number'))
    ok('e75:三元分支 (null || []) ⇒ region-arg-conditional', one75(sub75(R75, 'resolveNoiseRegion(c ? (null || []) : [], g)'), 'region-arg-conditional'))
    ok('e75:三元分支 (null || {}) 混合合法形态 ⇒ 放行', allow75(sub75(R75, 'resolveNoiseRegion(c ? (null || {}) : [], g)')))
    ok('e75:逗号末项 null || [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((a, null || []), g)'), 'region-arg-array'))
    ok('e75:字符串内 || 不切分 ⇒ region-arg-string', one75(sub75(R75, "resolveNoiseRegion(('a||b'), g)"), 'region-arg-string'))
    ok('e75:模板内 || 不切分 ⇒ region-arg-template', one75(sub75(R75, 'resolveNoiseRegion((`a||b`), g)'), 'region-arg-template'))
    ok('e75:正则内 || 不切分 ⇒ region-arg-regex', one75(sub75(R75, 'resolveNoiseRegion((/a||b/), g)'), 'region-arg-regex'))
    ok('e75:回归：null ?? {} ⇒ 归约到 {} ⇒ 放行（E72/E73 口径保持）', allow75(sub75(R75, 'resolveNoiseRegion((null ?? {}), g)')))
    ok('e75:回归：diff 区域 a || [] 左值未知 ⇒ 放行（边界保持）', allow75(sub75(D75, 'diffNoiseRegions(a, b, (a || []))')))
    ok('e75:diff 区域 true && {} ⇒ region-arg-object', one75(sub75(D75, 'diffNoiseRegions(a, b, (true && {}))'), 'region-arg-object'))
    ok('e75:|| 左值 0 ⇒ 取右侧 {}（合法形态）⇒ 放行（真结果而非首 token）', allow75(sub75(R75, 'resolveNoiseRegion((0 || {}), g)')))
    ok('e76 升级（原 e75 常量条件三元不折叠）：true ? [] : [] 折叠到 [] ⇒ region-arg-array', one75(sub75(R75, 'resolveNoiseRegion((true ? [] : []), g)'), 'region-arg-array'))
    ok('e75:?? 左值 {}（非空值）⇒ 结果对象 ⇒ 放行', allow75(sub75(R75, 'resolveNoiseRegion(({} ?? []), g)')))
    ok('e75:|| 链 null || undefined ⇒ 结果 undefined ⇒ undefined-region-arg', one75(sub75(R75, 'resolveNoiseRegion((null || undefined), g)'), 'undefined-region-arg'))
    ok('e75:&& 左值 false ⇒ 结果 false ⇒ region-arg-boolean', one75(sub75(R75, 'resolveNoiseRegion((false && undefined), g)'), 'region-arg-boolean'))
    ok('e75:&& true && null ⇒ 结果 null ⇒ null-region-arg', one75(sub75(R75, 'resolveNoiseRegion((true && null), g)'), 'null-region-arg'))
    ok('e75:可选链左值未知（a?.b || []）⇒ 放行', allow75(sub75(R75, 'resolveNoiseRegion((a?.b || []), g)')))
    ok('e75:二元表达式左值未知（a + b || []）⇒ 放行', allow75(sub75(R75, 'resolveNoiseRegion((a + b || []), g)')))
    const rReal75 = audit.auditRegionEngineCallers(src75)
    ok('e75:真实源码 ok=true、badCalls 空、调用方仍为四个已登记函数', rReal75.ok === true && rReal75.badCalls.length === 0 && rReal75.unregistered.length === 0 && rReal75.missing.length === 0 && rReal75.callers.resolveNoiseRegion.slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion' && rReal75.callers.diffNoiseRegions.slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    ok('e75:导出数仍为 63（未新增导出）', Object.keys(audit).length === 63)
    ok('e75:usage 含 E75 口径且顺序在 E74 之后 E44 之前', src75.indexOf('口径（E75 短路逻辑表达式确定侧归约）') >= 0 && src75.indexOf('口径（E74 逗号表达式末项形态浅判定）') < src75.indexOf('口径（E75 短路逻辑表达式确定侧归约）') && src75.indexOf('口径（E75 短路逻辑表达式确定侧归约）') < src75.indexOf('口径（E44 窗口几何探针）'))
    const md75 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e75:Markdown 诚实口径含 E75 整行', md75.indexOf('短路逻辑表达式确定侧归约（E75）') >= 0 && md75.indexOf('region-arg-conditional') >= 0)
  }

  /* --- 21.25 E76 静态守卫其余边界（操作数/运算符间注释裁剪 / 函数·类·箭头左值恒真 / 常量条件三元折叠） --- */
  {
    const src76 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const base76 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'
    const R76 = 'resolveNoiseRegion({}, g)'
    const D76 = 'diffNoiseRegions(a, b, [])'
    const sub76 = (from, to) => audit.auditRegionEngineCallers(base76.replace(from, to))
    const call76 = (expr) => sub76(R76, 'resolveNoiseRegion(' + expr + ', g)')
    const geo76 = (expr) => sub76(R76, 'resolveNoiseRegion({}, ' + expr + ')')
    const diff76 = (expr) => sub76(D76, 'diffNoiseRegions(a, b, ' + expr + ')')
    const imgA76 = (expr) => sub76(D76, 'diffNoiseRegions(' + expr + ', b, [])')
    const one76 = (r, reason) => r.ok === false && r.badCalls.length === 1 && r.badCalls[0].reason === reason
    const allow76 = (r) => r.ok === true && r.badCalls.length === 0 && r.unregistered.length === 0 && r.missing.length === 0
    // ① 操作数与运算符之间夹注释裁剪
    ok('e76:null /*c*/ || [] ⇒ region-arg-array', one76(call76('(null /*c*/ || [])'), 'region-arg-array'))
    ok('e76:null || /*c*/ [] ⇒ region-arg-array', one76(call76('(null || /*c*/ [])'), 'region-arg-array'))
    ok('e76:首尾注释包裹（/*a*/ null /*b*/ || [] /*c*/）⇒ region-arg-array', one76(call76('(/*a*/ null /*b*/ || [] /*c*/)'), 'region-arg-array'))
    ok('e76:true /*c*/ || [] ⇒ region-arg-boolean', one76(call76('(true /*c*/ || [])'), 'region-arg-boolean'))
    ok('e76:0 /*c*/ ?? [] ⇒ region-arg-number', one76(call76('(0 /*c*/ ?? [])'), 'region-arg-number'))
    ok('e76:false /*c*/ && [] ⇒ region-arg-boolean', one76(call76('(false /*c*/ && [])'), 'region-arg-boolean'))
    ok('e76:({}) /*c*/ ?? [] 注释裁剪后仍放行', allow76(call76('(({}) /*c*/ ?? [])')))
    ok('e76:行注释夹在操作数与运算符间（true // line\\n || []）⇒ region-arg-boolean', one76(call76('(true // line\n || [])'), 'region-arg-boolean'))
    ok('e76:尾随注释（null /*c*/ || [] /*t*/）⇒ region-arg-array', one76(call76('(null /*c*/ || [] /*t*/)'), 'region-arg-array'))
    ok('e76:字符串内 */ 不误裁（含 a*/b 的字符串 /*c*/ || {}）⇒ region-arg-string', one76(call76("('a*/b' /*c*/ || {})"), 'region-arg-string'))
    ok('e76:右操作数两侧注释（null /*c*/ || /*d*/ [] /*e*/）⇒ region-arg-array', one76(call76('(null /*c*/ || /*d*/ [] /*e*/)'), 'region-arg-array'))
    ok('e76:注释后二元左值未知（a /*c*/ || []）仍放行', allow76(call76('(a /*c*/ || [])')))
    // ② 函数 / 类 / 箭头表达式左值恒真
    ok('e76:(function(){}) && [] ⇒ region-arg-array', one76(call76('((function(){}) && [])'), 'region-arg-array'))
    ok('e76:(function f(){}) && [] ⇒ region-arg-array', one76(call76('((function f(){}) && [])'), 'region-arg-array'))
    ok('e76:(async function(){}) && [] ⇒ region-arg-array', one76(call76('((async function(){}) && [])'), 'region-arg-array'))
    ok('e76:(class {}) && [] ⇒ region-arg-array', one76(call76('((class {}) && [])'), 'region-arg-array'))
    ok('e76:(class A extends B { m(){} }) && [] ⇒ region-arg-array', one76(call76('((class A extends B { m(){} }) && [])'), 'region-arg-array'))
    ok('e76:(() => {}) && [] ⇒ region-arg-array', one76(call76('((() => {}) && [])'), 'region-arg-array'))
    ok('e76:(x => {}) && [] ⇒ region-arg-array', one76(call76('((x => {}) && [])'), 'region-arg-array'))
    ok('e76:(async () => {}) && [] ⇒ region-arg-array', one76(call76('((async () => {}) && [])'), 'region-arg-array'))
    ok('e76:((a, b) => a) && [] ⇒ region-arg-array', one76(call76('(((a, b) => a) && [])'), 'region-arg-array'))
    ok('e76:(function(){}) || [] 左值恒真取函数 ⇒ other 放行', allow76(call76('((function(){}) || [])')))
    ok('e76:(() => {}) || [] 左值恒真取箭头 ⇒ other 放行', allow76(call76('((() => {}) || [])')))
    ok('e76:(0 || (() => [])) && [] ⇒ region-arg-array', one76(call76('((0 || (() => [])) && [])'), 'region-arg-array'))
    ok('e76:三元分支箭头（c ? () => [] : x）放行', allow76(call76('(c ? () => [] : x)')))
    ok('e76:箭头函数体里的三元不折叠（x => x ? [] : {}）放行', allow76(call76('(x => x ? [] : {})')))
    ok('e76:箭头函数体里全禁用分支不误判（x => x ? [] : []）放行', allow76(call76('(x => x ? [] : [])')))
    ok('e76:函数体内三元不影响函数左值（(function(){ return c ? 1 : 2 }) && []）⇒ region-arg-array', one76(call76('((function(){ return c ? 1 : 2 }) && [])'), 'region-arg-array'))
    ok('e76:(function(){}) ?? [] 左值非空值 ⇒ other 放行', allow76(call76('((function(){}) ?? [])')))
    ok('e76:三元全分支箭头恒真 ⇒ truthy（(c ? () => {} : () => {}) && [] ⇒ region-arg-array）', one76(call76('((c ? () => {} : () => {}) && [])'), 'region-arg-array'))
    ok('e76:逻辑右操作数为函数（false || function(){}）再 && [] ⇒ region-arg-array', one76(call76('((false || function(){}) && [])'), 'region-arg-array'))
    // ③ 常量条件三元折叠
    ok('e76:true ? [] : {} ⇒ region-arg-array', one76(call76('(true ? [] : {})'), 'region-arg-array'))
    ok('e76:false ? [] : {} ⇒ 折叠到 {} 放行', allow76(call76('(false ? [] : {})')))
    ok('e76:false ? {} : [] ⇒ region-arg-array', one76(call76('(false ? {} : [])'), 'region-arg-array'))
    ok('e76:0 ? {} : [] ⇒ region-arg-array', one76(call76('(0 ? {} : [])'), 'region-arg-array'))
    ok('e76:1 ? [] : {} ⇒ region-arg-array', one76(call76('(1 ? [] : {})'), 'region-arg-array'))
    ok('e76:空字符串条件 ? [] : {} ⇒ 折叠到 {} 放行', allow76(call76("('' ? [] : {})")))
    ok('e76:null 条件 ? [] : {} ⇒ 折叠到 {} 放行', allow76(call76('(null ? [] : {})')))
    ok('e76:undefined 条件 ? [] : {} ⇒ 放行', allow76(call76('(undefined ? [] : {})')))
    ok('e76:void 0 条件 ? [] : {} ⇒ 放行', allow76(call76('(void 0 ? [] : {})')))
    ok('e76:true ? {} : [] ⇒ 折叠到 {} 放行', allow76(call76('(true ? {} : [])')))
    ok('e76:条件未知三元不折叠（c ? [] : [] 仍 region-arg-conditional）', one76(call76('(c ? [] : [])'), 'region-arg-conditional'))
    ok('e76:嵌套常量条件折叠（true ? (false ? {} : []) : {}）⇒ region-arg-array', one76(call76('(true ? (false ? {} : []) : {})'), 'region-arg-array'))
    ok('e76:常量条件在三元分支内折叠（c ? (true ? [] : {}) : []）⇒ region-arg-conditional', one76(call76('(c ? (true ? [] : {}) : [])'), 'region-arg-conditional'))
    ok('e76:常量条件在三元 else 分支内折叠（false ? {} : (true ? [] : {})）⇒ region-arg-array', one76(call76('(false ? {} : (true ? [] : {}))'), 'region-arg-array'))
    ok('e76:折叠后再经短路（(true ? [] : {}) || x）⇒ region-arg-array', one76(call76('((true ? [] : {}) || x)'), 'region-arg-array'))
    ok('e76:折叠到 null 后经短路（(false ? {} : null) || []）⇒ region-arg-array', one76(call76('((false ? {} : null) || [])'), 'region-arg-array'))
    ok('e76:geometry 常量三元折叠（true ? [] : []）⇒ arg-2-array', one76(geo76('(true ? [] : [])'), 'arg-2-array'))
    ok('e76:diff 区域常量三元折叠（true ? {} : []）⇒ region-arg-object', one76(diff76('(true ? {} : [])'), 'region-arg-object') && diff76('(true ? {} : [])').badCalls[0].engine === 'diffNoiseRegions')
    ok('e76:imgA 常量三元折叠（null ? [] : []）⇒ arg-1-array', one76(imgA76('(null ? [] : [])'), 'arg-1-array'))
    // 回归：既有边界保持
    ok('e76:回归：a || [] 左值未知仍放行', allow76(call76('(a || [])')))
    ok('e76:回归：c ? [] : {} 混合分支仍放行', allow76(call76('(c ? [] : {})')))
    ok('e76:回归：c ? [] : null || [] 仍 region-arg-conditional', one76(call76('(c ? [] : null || [])'), 'region-arg-conditional'))
    ok('e76:回归：零注释 [1] /*c*/ ⇒ region-arg-array', one76(call76('([1] /*c*/)'), 'region-arg-array'))
    ok('e76:回归：零注释 null /*c*/ ⇒ null-region-arg', one76(call76('(null /*c*/)'), 'null-region-arg'))
    ok('e76:回归：可选链左值未知（a?.b || []）仍放行', allow76(call76('(a?.b || [])')))
    const rReal76 = audit.auditRegionEngineCallers(src76)
    ok('e76:真实源码 ok=true、badCalls 空、调用方仍为四个已登记函数', rReal76.ok === true && rReal76.badCalls.length === 0 && rReal76.unregistered.length === 0 && rReal76.missing.length === 0 && rReal76.callers.resolveNoiseRegion.slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion' && rReal76.callers.diffNoiseRegions.slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    ok('e76:导出数仍为 63（未新增导出）', Object.keys(audit).length === 63)
    ok('e76:usage 含 E76 口径且顺序在 E75 之后 E44 之前', src76.indexOf('口径（E76 静态守卫其余边界）') >= 0 && src76.indexOf('口径（E75 短路逻辑表达式确定侧归约）') < src76.indexOf('口径（E76 静态守卫其余边界）') && src76.indexOf('口径（E76 静态守卫其余边界）') < src76.indexOf('口径（E44 窗口几何探针）'))
    const md76 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e76:Markdown 诚实口径含 E76 整行且保留 E75 整行', md76.indexOf('静态守卫其余边界（E76）') >= 0 && md76.indexOf('短路逻辑表达式确定侧归约（E75）') >= 0)
  }

  /* --- 21.26 E80 imgA / imgB 字符串形态列禁（REGION_ENGINE_ARG_CHECKS 增列 string + 迁移 E68 21.17 / E71 / E72 / E73 四条既有断言） --- */
  {
    const src80 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const base80 = 'function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }\nfunction resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }\nfunction classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }\nfunction diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'
    const sub80 = (from, to) => audit.auditRegionEngineCallers(base80.replace(from, to))
    const one80 = (r, reason) => r.ok === false && r.badCalls.length === 1 && r.badCalls[0].reason === reason
    const D80 = 'diffNoiseRegions(a, b, [])'
    const rAStr80 = sub80(D80, "diffNoiseRegions('x', b, [])")
    ok('e80:imgA 传字符串 ⇒ arg-1-string', one80(rAStr80, 'arg-1-string') && rAStr80.badCalls[0].engine === 'diffNoiseRegions' && rAStr80.badCalls[0].fn === 'classifyNoiseRegions')
    const rBStr80 = sub80(D80, "diffNoiseRegions(a, 'x', [])")
    ok('e80:imgB 传字符串 ⇒ arg-2-string', one80(rBStr80, 'arg-2-string'))
    const rComma80 = sub80(D80, "diffNoiseRegions(a, 'x,y', [])")
    ok('e80:imgB 字符串内逗号不切分 ⇒ 只记一条 arg-2-string（不误报 too-many-args）', one80(rComma80, 'arg-2-string'))
    const rBothStr80 = sub80(D80, "diffNoiseRegions('x', 'y', [])")
    ok('e80:imgA 与 imgB 同时传字符串 ⇒ 两条 badCalls（arg-1-string + arg-2-string）', rBothStr80.ok === false && rBothStr80.badCalls.length === 2 && rBothStr80.badCalls.map((b) => b.reason).sort().join(',') === 'arg-1-string,arg-2-string')
    const rCond80 = sub80(D80, "diffNoiseRegions(a, c ? 'x' : {}, [])")
    ok('e80:imgB 三元两分支均禁用（string + object）⇒ arg-2-conditional', one80(rCond80, 'arg-2-conditional'))
    const rCondOk80 = sub80(D80, "diffNoiseRegions(a, c ? 'x' : b, [])")
    ok('e80:imgB 三元含合法分支（标识符）⇒ 仍放行', rCondOk80.ok === true && rCondOk80.badCalls.length === 0)
    const rTpl80 = sub80(D80, 'diffNoiseRegions(a, `x`, [])')
    ok('e80:imgB 传模板 ⇒ arg-2-template（E71 既有口径不变）', one80(rTpl80, 'arg-2-template'))
    const rNull80 = sub80(D80, 'diffNoiseRegions(a, null, [])')
    ok('e80:imgB 传 null 仍允许（早返回 null）', rNull80.ok === true && rNull80.badCalls.length === 0)
    const rReal80 = audit.auditRegionEngineCallers(src80)
    ok('e80:真实源码 ok=true、badCalls 空、调用方仍为四个已登记函数', rReal80.ok === true && rReal80.badCalls.length === 0 && rReal80.unregistered.length === 0 && rReal80.missing.length === 0 && rReal80.callers.resolveNoiseRegion.slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion' && rReal80.callers.diffNoiseRegions.slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    ok('e80:导出数仍为 63（未新增导出）', Object.keys(audit).length === 63)
    ok('e80:usage 含 E80 口径且顺序在 E76 之后 E44 之前', src80.indexOf('口径（E80 imgA / imgB 字符串形态列禁）') >= 0 && src80.indexOf('口径（E76 静态守卫其余边界）') < src80.indexOf('口径（E80 imgA / imgB 字符串形态列禁）') && src80.indexOf('口径（E80 imgA / imgB 字符串形态列禁）') < src80.indexOf('口径（E44 窗口几何探针）'))
    const md80 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e80:Markdown 诚实口径含 E80 整行且保留 E76 整行', md80.indexOf('imgA / imgB 字符串形态列禁（E80）') >= 0 && md80.indexOf('静态守卫其余边界（E76）') >= 0)
  }
  fs.rmSync(tmp, { recursive: true, force: true })
  const a = path.join(tmp, 'a')
  const b = path.join(tmp, 'b')
  fs.mkdirSync(a, { recursive: true })
  fs.mkdirSync(b, { recursive: true })
  fs.writeFileSync(path.join(a, 'page-x.png'), 'same-bytes')
  fs.writeFileSync(path.join(b, 'page-x.png'), 'same-bytes')
  fs.writeFileSync(path.join(a, 'page-y.png'), 'aaa')
  fs.writeFileSync(path.join(b, 'page-y.png'), 'bbb')
  fs.writeFileSync(path.join(a, 'page-only-a.png'), 'aaa')
  fs.writeFileSync(path.join(b, 'page-only-b.png'), 'bbb')
  fs.writeFileSync(path.join(a, 'ignore.txt'), 'not-a-png')

  const c = audit.compareDirs(a, b)
  eq('compare:same', c.same, ['page-x.png'])
  eq('compare:diff', c.diff, ['page-y.png'])
  eq('compare:仅 A 有', c.onlyA, ['page-only-a.png'])
  eq('compare:仅 B 有', c.onlyB, ['page-only-b.png'])
  ok('compare:非 png 不参与', c.same.length + c.diff.length === 2)

  const c2 = audit.compareDirs(a, path.join(tmp, 'nope'))
  ok('compare:目录不存在 ⇒ 不抛异常', c2 && c2.onlyA.length === 1)
  fs.rmSync(tmp, { recursive: true, force: true })
}

/* ================= 4. 报告渲染 ================= */
{
  const fake = {
    ok: true,
    startedAt: '2026-12-25T00:00:00.000Z',
    finishedAt: '2026-12-25T00:10:00.000Z',
    exe: 'C:\\fake\\ecclaw.exe',
    outDir: 'C:\\Temp\\ecclaw-verify\\e36-audit',
    error: '',
    gates: [{ key: 'out', exitCode: 0, pass: 99, fail: 0, warn: null, baseline: { pass: 99, fail: 0, warn: 0 }, baselineMatch: true, durationMs: 10 }],
    clean: { ok: true, outDir: 'x', judge: { required: 11, count: 14, extras: ['host-replay'], problems: [], excused: [] }, shots: [] },
    data: { ok: true, outDir: 'y', expectedShotCount: 14, fixture: { itemCount: 13 }, judge: { count: 14, required: 11, problems: [], excused: [] }, shots: [] },
    compareCleanVsData: { a: 'A', b: 'B', same: [], diff: ['page-x.png'], onlyA: [], onlyB: [] },
    compareDataVsRef: { a: 'A', b: 'R', same: ['page-y.png'], diff: [], onlyA: [], onlyB: [] },
    problems: [],
    error: ''
  }
  const md = audit.renderMarkdown(fake)
  ok('render:含收口门禁节', md.indexOf('## 一、收口门禁') >= 0)
  ok('render:含干净态节', md.indexOf('## 二、干净态逐页截图') >= 0)
  ok('render:含有数据态节', md.indexOf('## 三、有数据态逐页截图') >= 0)
  ok('render:含 sha256 对照节', md.indexOf('## 五、逐张 sha256 对照') >= 0)
  ok('render:含交互态节', md.indexOf('## 四、交互态取证') >= 0)
  ok('render:含问题清单节', md.indexOf('## 六、问题清单') >= 0)
  ok('render:含诚实口径节', md.indexOf('## 八、诚实口径') >= 0)
  ok('render:诚实口径写明肉眼判据', md.indexOf('豆腐块') >= 0)
  ok('render:问题清单为空时写「无」', md.indexOf('- 无') >= 0)
  ok('render:门禁行渲染出基线', md.indexOf('99/0') >= 0)

  const md2 = audit.renderMarkdown({ problems: ['干净态 · desktop：缺失'], gates: [], clean: null, data: null })
  ok('render:缺字段不抛异常且问题可见', md2.indexOf('干净态 · desktop：缺失') >= 0)
}

/* ================= 5. 本文件自身合规 ================= */
{
  const self = fs.readFileSync(__filename, 'utf8')
  const auditSrc = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')

  const psCall = /(?:spawnSync|spawn|execSync|execFileSync|execFile|exec)\s*\(\s*['"`]powershell|(?:spawnSync|spawn|execSync|execFileSync|execFile|exec)\s*\(\s*['"`]pwsh/i
  ok('合规:编排器零字面量 PS 子进程调用', !psCall.test(auditSrc))
  const psLiteral = /['"`]powershell(?:\.exe)?['"`]|['"`]pwsh(?:\.exe)?['"`]/i
  ok('合规:编排器零字面量 PS 字符串', !psLiteral.test(auditSrc))
  ok('合规:自检本身零字面量 PS 子进程调用', !psCall.test(self))

  ok('合规:文件名不含 -e2e.cjs', !/__e2e\.cjs$/i.test(path.basename(__filename)))
  ok('合规:编排器文件名不含 -e2e.cjs', !/-e2e\.cjs$/i.test('e36-visual-audit.cjs'))

  for (const [k, L] of Object.entries(audit.LAYOUT)) {
    for (const key of ['outDir', 'userDataDir', 'downloadsDir']) {
      let okDir = true
      try {
        audit.LAYOUT[k] && require('./e35-data-fixture.cjs').assertIsolatedTarget(
          path.join(require('./lib/suite-paths.cjs').TMP, L[key])
        )
      } catch (e) {
        okDir = false
      }
      ok('合规:' + k + '.' + key + ' 落在隔离临时目录', okDir)
    }
  }
  const ports = []
  for (const L of Object.values(audit.LAYOUT)) {
    ports.push(L.port, L.primePort)
  }
  eq('合规:八个端口互不相同', new Set(ports).size, ports.length)
  eq('合规:端口总数 8', ports.length, 8)
  eq('合规:主页面 11 个', audit.MAIN_KEYS.length, 11)
  eq('合规:补拍 3 张', audit.HOST_EXTRA_KEYS.length, 3)
  eq('合规:期望总张数 14', audit.EXPECTED_SHOTS, 14)
}

/* ================= 6. E35 未被 E36 改动 ================= */
{
  for (const [rel, want] of E35_LOCKED) {
    const p = path.join(REPO_ROOT, rel.replace(/\//g, path.sep))
    let got = '(文件不存在)'
    try {
      got = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase()
    } catch {
      /* 保持 */
    }
    ok('E35 未被改动：' + rel, got === want, '盘上 ' + got + ' 台账 ' + want)
  }
}

/* ================= 7. 交互态契约（E37 · --interaction 档） ================= */
{
  const S = audit.INTERACTION_STATES
  const keys = S.map((s) => s.key)
  ok('interaction:状态清单非空', S.length >= 6, '实际 ' + S.length)
  eq('interaction:key 唯一', new Set(keys).size, keys.length)
  ok(
    'interaction:每态字段齐全',
    S.every((s) => s && s.key && s.view && s.kind && (s.expect || s.expectText) && Array.isArray(s.actions) && s.actions.length >= 1)
  )
  ok(
    'interaction:required 档都有触发动作与收尾口径',
    S.filter((s) => s.tier === 'required').every((s) => s.actions.length >= 1 && (s.expect || s.expectText))
  )
  ok(
    'interaction:尽力而为档不混进必过清单',
    S.filter((s) => s.tier === 'best-effort').every((s) => !audit.INTERACTION_REQUIRED_CLEAN.includes(s.key))
  )
  eq(
    'interaction:干净态豁免清单 = 需要数据的状态',
    audit.INTERACTION_EXCUSED_CLEAN.slice().sort(),
    S.filter((s) => s.requiresData).map((s) => s.key).sort()
  )
  ok(
    'interaction:干净态必过清单与豁免清单不相交',
    audit.INTERACTION_REQUIRED_CLEAN.every((k) => !audit.INTERACTION_EXCUSED_CLEAN.includes(k))
  )
  eq(
    'interaction:有数据态必过 = 全部 required 档',
    audit.INTERACTION_REQUIRED_DATA.slice().sort(),
    S.filter((s) => s.tier === 'required').map((s) => s.key).sort()
  )

  const J = audit.judgeInteractionShots
  const good = (key) => ({
    key,
    triggered: true,
    appeared: true,
    bytes: 5000,
    replacementChars: 0,
    tier: 'required'
  })
  const allGood = S.map((s) => Object.assign(good(s.key), { tier: s.tier }))

  const r1 = J(allGood, { required: audit.INTERACTION_REQUIRED_DATA, excused: [], expectedTotal: S.length })
  ok('judge:交互态全过 ⇒ ok', r1.ok === true, JSON.stringify(r1.problems))
  eq('judge:交互态计数', r1.count, S.length)

  const r2 = J(allGood.slice(1), { required: audit.INTERACTION_REQUIRED_DATA, excused: [], expectedTotal: S.length })
  ok('judge:交互态缺态 ⇒ 判失败', r2.ok === false)
  ok('judge:交互态缺失信息含「缺失」', r2.problems.some((p) => p.indexOf('缺失') >= 0))

  const r3 = J(allGood.map((s) => Object.assign({}, s, { appeared: false })), {
    required: audit.INTERACTION_REQUIRED_DATA,
    excused: [],
    expectedTotal: S.length
  })
  ok('judge:交互态目标未出现 ⇒ 判失败', r3.ok === false)

  const r4 = J(allGood.map((s) => Object.assign({}, s, { bytes: 100 })), {
    required: audit.INTERACTION_REQUIRED_DATA,
    excused: [],
    expectedTotal: S.length
  })
  ok('judge:交互态字节 ≤ 1000 ⇒ 判失败', r4.ok === false)

  const r5 = J(allGood.map((s) => Object.assign({}, s, { replacementChars: 1 })), {
    required: audit.INTERACTION_REQUIRED_DATA,
    excused: [],
    expectedTotal: S.length
  })
  ok('judge:交互态 U+FFFD ⇒ 判失败', r5.ok === false)

  const r6 = J(allGood.map((s) => Object.assign({}, s, { triggered: false })), {
    required: audit.INTERACTION_REQUIRED_DATA,
    excused: [],
    expectedTotal: S.length
  })
  ok('judge:交互态触发未成功 ⇒ 判失败', r6.ok === false)

  const excusedShot = Object.assign(good(audit.INTERACTION_EXCUSED_CLEAN[0]), {
    skipped: true,
    reason: '干净态磁盘无数据（环境缺口，不是产品缺陷）',
    appeared: false,
    bytes: 0
  })
  const r7 = J(allGood.map((s) => (s.key === excusedShot.key ? excusedShot : s)), {
    required: audit.INTERACTION_REQUIRED_CLEAN,
    excused: audit.INTERACTION_EXCUSED_CLEAN,
    expectedTotal: S.length
  })
  ok('judge:交互态跳过项（干净态无数据）不判失败', r7.ok === true, JSON.stringify(r7.problems))
  ok('judge:交互态跳过项仍被记账', r7.excused.some((x) => x.indexOf(excusedShot.key) >= 0))

  const r8 = J(
    allGood.map((s) => (s.key === excusedShot.key ? Object.assign({}, s, { appeared: false, bytes: 0 }) : s)),
    { required: audit.INTERACTION_REQUIRED_DATA, excused: [], expectedTotal: S.length }
  )
  ok('judge:交互态豁免项失败仍判失败（有数据态不许豁免）', r8.ok === false)

  const bestEffortKey = S.filter((s) => s.tier === 'best-effort').map((s) => s.key)[0]
  const r9 = J(
    allGood.map((s) => (s.key === bestEffortKey ? Object.assign({}, s, { appeared: false, bytes: 0 }) : s)),
    { required: audit.INTERACTION_REQUIRED_CLEAN, excused: audit.INTERACTION_EXCUSED_CLEAN, expectedTotal: S.length }
  )
  ok('judge:交互态尽力而为项失败不判失败', r9.ok === true, JSON.stringify(r9.problems))
  ok('judge:交互态尽力而为项仍被记账', r9.bestEffort.some((b) => b.key === bestEffortKey))

  const r10 = J(allGood, { required: audit.INTERACTION_REQUIRED_DATA, excused: [], expectedTotal: S.length + 1 })
  ok('judge:交互态张数不符 ⇒ 判失败', r10.ok === false)

  /* ---- 自身合规 ---- */
  const modPath = path.join(REPO_ROOT, 'tools', 'e37-interaction-shots.cjs')
  ok('合规:交互态模块存在', fs.existsSync(modPath))
  const modSrc = fs.existsSync(modPath) ? fs.readFileSync(modPath, 'utf8') : ''
  const psCall2 =
    /(?:spawnSync|spawn|execSync|execFileSync|execFile|exec)\s*\(\s*['"`]powershell|(?:spawnSync|spawn|execSync|execFileSync|execFile|exec)\s*\(\s*['"`]pwsh/i
  ok('合规:交互态模块零字面量 PS 子进程调用', !psCall2.test(modSrc))
  const psLiteral2 = /['"`]powershell(?:\.exe)?['"`]|['"`]pwsh(?:\.exe)?['"`]/i
  ok('合规:交互态模块零字面量 PS 字符串', !psLiteral2.test(modSrc))
  ok('合规:交互态模块文件名不含 -e2e.cjs', !/-e2e\.cjs$/i.test(path.basename(modPath)))
  ok('合规:交互态模块不含硬编码用户目录', !/C:\\Users\\/i.test(modSrc))
}

/* ================= 9. E39 交互态第三批（平台包详情 + 宿主事件明细）+ 文本判据 ================= */
{
  const S = audit.INTERACTION_STATES
  const keys = S.map((s) => s.key)
  ok('e39:新交互态存在 packages-probe', keys.includes('packages-probe'))
  ok('e39:新交互态存在 host-replay-detail', keys.includes('host-replay-detail'))
  eq('e39:交互态总数 15（E41 起 15，原 13）', S.length, 15)
  ok('e39:packages-probe 干净态必过', audit.INTERACTION_REQUIRED_CLEAN.includes('packages-probe'))
  ok('e39:host-replay-detail 干净态豁免', audit.INTERACTION_EXCUSED_CLEAN.includes('host-replay-detail'))
  ok('e39:host-replay-detail 有数据态必过', audit.INTERACTION_REQUIRED_DATA.includes('host-replay-detail'))
  ok(
    'e39:host-replay-detail 需要数据夹具',
    S.some((s) => s.key === 'host-replay-detail' && s.requiresData === true)
  )
  ok(
    'e39:packages-probe 用文本判据（产品侧无 testid）',
    S.some((s) => s.key === 'packages-probe' && !s.expect && typeof s.expectText === 'string' && s.expectText.length > 0)
  )
  eq('e39:干净态豁免 7 项（E41 起 7，原 5）', audit.INTERACTION_EXCUSED_CLEAN.length, 7)
  eq('e39:干净态必过 7 项', audit.INTERACTION_REQUIRED_CLEAN.length, 7)
  eq('e39:有数据态必过 14 项（E41 起 14，原 12）', audit.INTERACTION_REQUIRED_DATA.length, 14)
  const modSrc3 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e37-interaction-shots.cjs'), 'utf8')
  ok('e39:交互态模块含文本判据 visibleTextJs', modSrc3.indexOf('visibleTextJs') >= 0)
  ok('e39:交互态模块含文本滚动 scrollTextIntoViewJs', modSrc3.indexOf('scrollTextIntoViewJs') >= 0)
}

/* ================= 8. E38 交互态第二批 + PNG 尺寸记账 ================= */
{
  const S = audit.INTERACTION_STATES
  const keys = S.map((s) => s.key)
  for (const k of ['help-search', 'settings-search', 'wb-menu', 'canvas-export-svg-panel']) {
    ok('e38:新交互态存在 ' + k, keys.includes(k))
  }
  ok('e38:交互态总数 ≥ 11（E41 起为 15，精确值见第 9/11 组）', S.length >= 11, '实际 ' + S.length)
  ok('e38:help-search 干净态必过', audit.INTERACTION_REQUIRED_CLEAN.includes('help-search'))
  ok('e38:settings-search 干净态必过', audit.INTERACTION_REQUIRED_CLEAN.includes('settings-search'))
  ok('e38:wb-menu 干净态必过', audit.INTERACTION_REQUIRED_CLEAN.includes('wb-menu'))
  ok('e38:canvas-export-svg-panel 干净态豁免', audit.INTERACTION_EXCUSED_CLEAN.includes('canvas-export-svg-panel'))
  ok('e38:canvas-export-svg-panel 有数据态必过', audit.INTERACTION_REQUIRED_DATA.includes('canvas-export-svg-panel'))

  /* PNG 尺寸解析（合成最小 PNG 头：8 字节签名 + 长度 + 'IHDR' + 宽 + 高） */
  const mkPng = (w, h) => {
    const b = Buffer.alloc(24)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0)
    b.writeUInt32BE(13, 8)
    b.write('IHDR', 12, 'ascii')
    b.writeUInt32BE(w, 16)
    b.writeUInt32BE(h, 20)
    return b
  }
  eq('e38:pngDimensions 读宽高', audit.pngDimensions(mkPng(2522, 1518)), { width: 2522, height: 1518 })
  eq('e38:pngDimensions 非 PNG 返回 0', audit.pngDimensions(Buffer.from('not-a-png')), { width: 0, height: 0 })
  eq('e38:pngDimensions 短缓冲返回 0', audit.pngDimensions(Buffer.from([1, 2, 3])), { width: 0, height: 0 })

  /* 尺寸汇总（去重 + 计数；跳过 skipped 与无尺寸记录） */
  const geo = audit.collectGeometries({
    clean: { shots: [{ width: 2522, height: 1518 }, { skipped: true, width: 10, height: 10 }] },
    data: { shots: [{ width: 2522, height: 1518 }, { width: 0, height: 0 }] }
  })
  eq('e38:collectGeometries 去重计数', geo, [{ size: '2522×1518', count: 2 }])

  /* 报告渲染：尺寸入报告 */
  const fakeIx = {
    clean: {
      outDir: 'x',
      judge: { ok: true, count: 1, required: 1, excused: [], bestEffort: [] },
      shots: [{ key: 'k', view: 'help', kind: 'x', appeared: true, bytes: 5000, width: 2522, height: 1518, replacementChars: 0 }]
    },
    data: null
  }
  const md = audit.renderMarkdown({ ok: true, gates: [], problems: [], interaction: fakeIx, geometries: [{ size: '2522×1518', count: 2 }] })
  ok('e38:报告含图像像素尺寸行', md.indexOf('图像像素尺寸') >= 0)
  ok('e38:报告尺寸值可见', md.indexOf('2522×1518') >= 0)
  ok('e38:报告页签明细含尺寸列', md.indexOf('有数据态尺寸') >= 0)
  ok('e38:报告交互态表含尺寸列', md.indexOf('| 尺寸 |') >= 0)

  /* 交互态模块：截图前滚入视野 + 导出 pngDimensions */
  const modSrc2 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e37-interaction-shots.cjs'), 'utf8')
  ok('e38:交互态截图前调用 scrollIntoView', modSrc2.indexOf('scrollIntoView') >= 0)
  ok('e38:交互态模块导出 pngDimensions', typeof require('./e37-interaction-shots.cjs').pngDimensions === 'function')
}

/* ================= 10. E40 交互态像素基线（跨轮 sha256 对照） ================= */
{
  const { TMP } = require('./lib/suite-paths.cjs')
  const tmp = path.join(TMP, 'e40-selftest-compare')
  fs.rmSync(tmp, { recursive: true, force: true })
  const base = path.join(tmp, 'out')
  const cleanDir = path.join(base, audit.LAYOUT.interactionClean.outDir)
  const dataDir = path.join(base, audit.LAYOUT.interactionData.outDir)
  const refData = path.join(tmp, 'ref-data')
  const refClean = path.join(tmp, 'ref-clean')
  for (const d of [cleanDir, dataDir, refData, refClean]) fs.mkdirSync(d, { recursive: true })
  fs.writeFileSync(path.join(cleanDir, 'page-a.png'), 'same')
  fs.writeFileSync(path.join(dataDir, 'page-a.png'), 'same')
  fs.writeFileSync(path.join(refData, 'page-a.png'), 'same')
  fs.writeFileSync(path.join(refClean, 'page-a.png'), 'same')
  fs.writeFileSync(path.join(cleanDir, 'page-b.png'), 'clean-b')
  fs.writeFileSync(path.join(dataDir, 'page-b.png'), 'data-b')
  fs.writeFileSync(path.join(refData, 'page-b.png'), 'ref-b')
  fs.writeFileSync(path.join(dataDir, 'page-data-only.png'), 'd')
  fs.writeFileSync(path.join(refData, 'page-ref-only.png'), 'r')
  fs.writeFileSync(path.join(refClean, 'page-clean-only.png'), 'c')

  const r = audit.compareInteractionDirs(base, { hasClean: true, hasData: true, dataRefDir: refData, cleanRefDir: refClean })
  ok('e40:交互态干净 vs 有数据 有结果', !!r.cleanVsData)
  eq('e40:交互态干净 vs 有数据 same', r.cleanVsData.same, ['page-a.png'])
  eq('e40:交互态干净 vs 有数据 diff', r.cleanVsData.diff, ['page-b.png'])
  eq('e40:交互态干净 vs 有数据 仅数据态有', r.cleanVsData.onlyB, ['page-data-only.png'])
  ok('e40:交互态有数据 vs 参考 有结果', !!r.dataVsRef)
  eq('e40:交互态有数据 vs 参考 diff', r.dataVsRef.diff, ['page-b.png'])
  eq('e40:交互态有数据 vs 参考 仅参考有', r.dataVsRef.onlyB, ['page-ref-only.png'])
  ok('e40:交互态干净 vs 参考 有结果', !!r.cleanVsRef)
  eq('e40:交互态干净 vs 参考 仅本轮有', r.cleanVsRef.onlyA, ['page-b.png'])
  eq('e40:交互态干净 vs 参考 仅参考有', r.cleanVsRef.onlyB, ['page-clean-only.png'])

  const rNoClean = audit.compareInteractionDirs(base, { hasClean: false, hasData: true, dataRefDir: refData, cleanRefDir: refClean })
  ok('e40:缺干净态 ⇒ 不产出 cleanVsData / cleanVsRef', rNoClean.cleanVsData === null && rNoClean.cleanVsRef === null)
  ok('e40:有数据态仍在 ⇒ 仍产出 dataVsRef', !!rNoClean.dataVsRef)

  const rNoRef = audit.compareInteractionDirs(base, { hasClean: true, hasData: true, dataRefDir: path.join(tmp, 'nope'), cleanRefDir: path.join(tmp, 'nope') })
  ok('e40:参考目录不存在 ⇒ 参考对照为 null（不冒充全 diff）', rNoRef.dataVsRef === null && rNoRef.cleanVsRef === null)
  ok('e40:参考目录不存在时 cleanVsData 不受影响', !!rNoRef.cleanVsData && rNoRef.cleanVsData.same.length === 1)

  eq('e40:默认参考目录（有数据）落在 TMP 下', audit.INTERACTION_REFS.data, path.join(TMP, 'e39-audit', 'e37-audit-interaction-data-shots'))
  eq('e40:默认参考目录（干净）落在 TMP 下', audit.INTERACTION_REFS.clean, path.join(TMP, 'e39-audit', 'e37-audit-interaction-clean-shots'))

  const mdIx = audit.renderMarkdown({
    ok: true, gates: [], problems: [],
    compareInteractionCleanVsData: { a: 'A', b: 'B', same: ['page-a.png'], diff: ['page-b.png'], onlyA: [], onlyB: [] },
    compareInteractionDataVsRef: { a: 'A', b: 'REF-DATA', same: [], diff: ['page-b.png'], onlyA: [], onlyB: ['page-ref-only.png'] },
    compareInteractionCleanVsRef: { a: 'A', b: 'REF-CLEAN', same: [], diff: [], onlyA: ['page-clean-only.png'], onlyB: [] }
  })
  ok('e40:报告含交互态干净 vs 有数据行', mdIx.indexOf('交互态 · 干净态 vs 有数据态') >= 0)
  ok('e40:报告含交互态有数据 vs 参考行', mdIx.indexOf('交互态 · 有数据态 vs 参考目录') >= 0)
  ok('e40:报告含交互态干净 vs 参考行', mdIx.indexOf('交互态 · 干净态 vs 参考目录') >= 0)
  ok('e40:报告渲染出交互态参考目录名', mdIx.indexOf('REF-DATA') >= 0 && mdIx.indexOf('REF-CLEAN') >= 0)
  ok('e40:报告列出交互态 diff 文件名', mdIx.indexOf('page-b.png') >= 0)

  const auditSrc4 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  ok('e40:编排器接入 compareInteractionDirs 调用', auditSrc4.indexOf('const ic = compareInteractionDirs(') >= 0)
  ok('e40:编排器 CLI 提供 --interaction-data-ref', auditSrc4.indexOf("args['interaction-data-ref']") >= 0)
  ok('e40:编排器 CLI 提供 --interaction-clean-ref', auditSrc4.indexOf("args['interaction-clean-ref']") >= 0)
  ok('e40:stdout 摘要含交互态对照字段', auditSrc4.indexOf('compareInteractionDataVsRef: report.compareInteractionDataVsRef') >= 0)

  fs.rmSync(tmp, { recursive: true, force: true })
}

/* ================= 11. E41 自动化确认框补态（运行历史 + 损坏脚本夹具） ================= */
{
  const S = audit.INTERACTION_STATES
  const keys = S.map((s) => s.key)
  for (const k of ['auto-history-clear-confirm', 'auto-issue-delete-confirm']) {
    ok('e41:新交互态存在 ' + k, keys.includes(k))
    ok('e41:' + k + ' 有数据态必过', audit.INTERACTION_REQUIRED_DATA.includes(k))
    ok('e41:' + k + ' 干净态豁免', audit.INTERACTION_EXCUSED_CLEAN.includes(k))
    ok('e41:' + k + ' 需要数据夹具', S.some((s) => s.key === k && s.requiresData === true && s.tier === 'required'))
  }
  eq('e41:交互态总数 15', S.length, 15)
  eq('e41:干净态豁免 7 项', audit.INTERACTION_EXCUSED_CLEAN.length, 7)
  eq('e41:干净态必过 7 项', audit.INTERACTION_REQUIRED_CLEAN.length, 7)
  eq('e41:有数据态必过 14 项', audit.INTERACTION_REQUIRED_DATA.length, 14)
  const hc = S.find((s) => s.key === 'auto-history-clear-confirm') || {}
  const idc = S.find((s) => s.key === 'auto-issue-delete-confirm') || {}
  eq('e41:清空历史态目标 testid', hc.expect, 'auto-history-clear-box')
  ok(
    'e41:清空历史态点击 auto-history-clear',
    String((hc.actions && hc.actions[0] && hc.actions[0].js) || '').indexOf('auto-history-clear') >= 0
  )
  eq('e41:清空历史态收尾取消', hc.cleanup, ['auto-history-clear-cancel'])
  eq('e41:删除损坏脚本态目标 testid', idc.expect, 'auto-issue-delete-confirm')
  ok(
    'e41:删除损坏脚本态点击 auto-issue-delete',
    String((idc.actions && idc.actions[0] && idc.actions[0].js) || '').indexOf('auto-issue-delete') >= 0
  )
  eq('e41:删除损坏脚本态收尾取消', idc.cleanup, ['auto-issue-delete-cancel'])

  /* 夹具离线写入：运行历史 + 损坏脚本都落盘且契约校验通过 */
  const { TMP } = require('./lib/suite-paths.cjs')
  const fx = require('./e35-data-fixture.cjs')
  const dir = path.join(TMP, 'e41-selftest-fixture')
  fs.rmSync(dir, { recursive: true, force: true })
  const man = fx.writeDataFixture(dir, { clean: false })
  eq('e41:夹具条目数 15', man.itemCount, 15)
  const stateDir = path.join(dir, 'openclaw', '.openclaw')
  let runs = []
  try {
    runs = JSON.parse(fs.readFileSync(path.join(stateDir, fx.RUN_HISTORY_BASENAME), 'utf8'))
  } catch {
    runs = []
  }
  ok(
    'e41:运行历史夹具覆盖默认选中脚本与全部脚本',
    Array.isArray(runs) &&
      runs.some((r) => r.scriptId === 'demo-crm-lead-export') &&
      runs.some((r) => r.scriptId === 'demo-shop-sales-top'),
    'runs=' + runs.length
  )
  ok(
    'e41:运行历史条目字段齐全（steps 数组 / outputs 对象 / durationMs 数值）',
    Array.isArray(runs) &&
      runs.every(
        (r) =>
          r &&
          typeof r.id === 'string' &&
          typeof r.startedAt === 'string' &&
          typeof r.durationMs === 'number' &&
          Array.isArray(r.steps) &&
          r.steps.every((s) => s && typeof s.index === 'number' && typeof s.action === 'string' && typeof s.durationMs === 'number') &&
          r.outputs &&
          typeof r.outputs === 'object'
      )
  )
  const brokenFile = path.join(dir, fx.BROKEN_SCRIPT_REL)
  ok('e41:损坏脚本夹具存在', fs.existsSync(brokenFile))
  let brokenParses = true
  try {
    JSON.parse(fs.readFileSync(brokenFile, 'utf8'))
  } catch {
    brokenParses = false
  }
  ok('e41:损坏脚本夹具故意不可解析（触发 issues）', brokenParses === false)
  const val = fx.validateDataFixture(dir)
  ok(
    'e41:E35 夹具离线契约校验通过',
    val.ok === true,
    JSON.stringify(val.checks.filter((c) => !c.ok).map((c) => c.name))
  )
  const j15 = audit.judgeInteractionShots(
    S.map((s) => ({ key: s.key, triggered: true, appeared: true, bytes: 5000, replacementChars: 0 })),
    { required: audit.INTERACTION_REQUIRED_DATA, excused: [], expectedTotal: S.length }
  )
  ok('e41:有数据态判据对 15 态全过', j15.ok === true, JSON.stringify(j15.problems))
  fs.rmSync(dir, { recursive: true, force: true })
}

/* ================= 12. E42 几何漂移降级提示（几何不一致标记 + 汇总 + 渲染提示） ================= */
{
  const { TMP } = require('./lib/suite-paths.cjs')
  const tmp = path.join(TMP, 'e42-selftest-geometry')
  fs.rmSync(tmp, { recursive: true, force: true })
  const mkPng = (w, h, tag) => {
    const b = Buffer.alloc(24 + String(tag || '').length)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0)
    b.writeUInt32BE(13, 8)
    b.write('IHDR', 12, 'ascii')
    b.writeUInt32BE(w, 16)
    b.writeUInt32BE(h, 20)
    if (tag) b.write(String(tag), 24, 'utf8')
    return b
  }
  const A = path.join(tmp, 'a')
  const B = path.join(tmp, 'b')
  const C = path.join(tmp, 'c')
  const D = path.join(tmp, 'd')
  const E = path.join(tmp, 'e')
  const F = path.join(tmp, 'f')
  for (const d of [A, B, C, D, E, F]) fs.mkdirSync(d, { recursive: true })
  fs.writeFileSync(path.join(A, 'page-1.png'), mkPng(2520, 1577, 'a1'))
  fs.writeFileSync(path.join(B, 'page-1.png'), mkPng(2522, 1518, 'b1'))
  fs.writeFileSync(path.join(A, 'page-2.png'), mkPng(2520, 1577, 'a2'))
  fs.writeFileSync(path.join(B, 'page-2.png'), mkPng(2520, 1577, 'b2'))
  fs.writeFileSync(path.join(A, 'page-3.png'), mkPng(2520, 1577, 'same'))
  fs.writeFileSync(path.join(B, 'page-3.png'), mkPng(2520, 1577, 'same'))
  fs.writeFileSync(path.join(A, 'page-4.png'), mkPng(2520, 1577, 'only-a'))
  fs.writeFileSync(path.join(B, 'page-5.png'), mkPng(2520, 1577, 'only-b'))

  const mm = audit.compareDirs(A, B)
  eq('e42:几何集合 A', mm.geometryA, [{ size: '2520×1577', count: 4 }])
  eq('e42:几何集合 B', mm.geometryB, [{ size: '2520×1577', count: 3 }, { size: '2522×1518', count: 1 }])
  ok('e42:两侧几何不一致 ⇒ geometryMismatch', mm.geometryMismatch === true)
  ok('e42:几何不一致 ⇒ downgraded', mm.downgraded === true)
  eq('e42:diff 按几何变化分类', mm.diffGeometryChanged, ['page-1.png'])
  eq('e42:diff 同几何分类', mm.diffGeometrySame, ['page-2.png'])
  eq('e42:diff 原清单不变', mm.diff, ['page-1.png', 'page-2.png'])
  eq('e42:same 原清单不变', mm.same, ['page-3.png'])
  eq('e42:onlyA / onlyB 原清单不变', [mm.onlyA, mm.onlyB], [['page-4.png'], ['page-5.png']])

  /* 同几何：diff 只进 diffGeometrySame，不降级 */
  fs.writeFileSync(path.join(C, 'page-y.png'), mkPng(2520, 1577, 'c1'))
  fs.writeFileSync(path.join(D, 'page-y.png'), mkPng(2520, 1577, 'd1'))
  const sameGeo = audit.compareDirs(C, D)
  ok('e42:同几何 ⇒ geometryMismatch=false', sameGeo.geometryMismatch === false)
  ok('e42:同几何 ⇒ downgraded=false', sameGeo.downgraded === false)
  eq('e42:同几何 diff 进 diffGeometrySame', sameGeo.diffGeometrySame, ['page-y.png'])
  eq('e42:同几何 diffGeometryChanged 为空', sameGeo.diffGeometryChanged, [])

  /* 读不出尺寸（非 PNG 内容）⇒ 保守不降级 */
  fs.writeFileSync(path.join(E, 'page-x.png'), 'aaa')
  fs.writeFileSync(path.join(F, 'page-x.png'), 'bbb')
  const raw = audit.compareDirs(E, F)
  ok('e42:读不出尺寸 ⇒ 不判几何不一致', raw.geometryMismatch === false && raw.downgraded === false)
  eq('e42:读不出尺寸的 diff 保守归同几何', raw.diffGeometrySame, ['page-x.png'])

  /* 报告汇总清单 */
  const fakeReport = { compareDataVsRef: mm, compareCleanVsData: sameGeo, compareInteractionDataVsRef: null }
  const list = audit.collectGeometryMismatches(fakeReport)
  ok(
    'e42:collectGeometryMismatches 只摘几何不一致的对照',
    list.length === 1 && list[0].key === 'compareDataVsRef',
    JSON.stringify(list.map((m) => m.key))
  )
  ok(
    'e42:清单带标签与几何',
    Boolean(list[0]) && list[0].label.indexOf('有数据态 vs 参考目录') >= 0 && audit.formatGeometry(list[0].geometryB).indexOf('2522×1518') >= 0
  )
  ok('e42:清单计数（diff / 几何变化 / 同几何）', Boolean(list[0]) && list[0].diff === 2 && list[0].diffGeometryChanged === 1 && list[0].diffGeometrySame === 1)
  ok('e42:清单提示写明不应当作内容回归', Boolean(list[0]) && list[0].hint.indexOf('内容回归') >= 0)
  eq('e42:无几何不一致时清单为空', audit.collectGeometryMismatches({ compareDataVsRef: sameGeo, compareCleanVsRef: null }), [])

  /* 渲染：行尾降级提示 + 汇总块 */
  const md = audit.renderMarkdown({
    ok: true,
    gates: [],
    problems: [],
    compareDataVsRef: mm,
    geometries: [{ size: '2520×1577', count: 4 }, { size: '2522×1518', count: 1 }],
    geometryMismatch: true,
    geometryMismatches: list
  })
  ok('e42:Markdown 对照行带几何不一致提示', md.indexOf('几何不一致') >= 0 && md.indexOf('不应当作内容回归') >= 0)
  ok('e42:Markdown 含降级提示汇总块', md.indexOf('几何不一致降级提示') >= 0)
  ok('e42:Markdown 汇总块含两侧几何', md.indexOf('2522×1518') >= 0 && md.indexOf('2520×1577') >= 0)
  const mdOk = audit.renderMarkdown({
    ok: true,
    gates: [],
    problems: [],
    compareDataVsRef: sameGeo,
    geometries: [{ size: '2520×1577', count: 1 }]
  })
  ok('e42:同几何时 Markdown 不出现降级提示', mdOk.indexOf('几何不一致降级提示') < 0)

  /* 源码层：编排器接入 + 不把几何不一致写进 problems */
  const src = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  ok('e42:编排器导出 collectGeometryMismatches', typeof audit.collectGeometryMismatches === 'function')
  ok('e42:编排器报告写入 geometryMismatches', src.indexOf('report.geometryMismatches = collectGeometryMismatches(report)') >= 0)
  ok('e42:stdout 摘要含 geometryMismatch 字段', src.indexOf('geometryMismatch: Boolean(report.geometryMismatch)') >= 0)
  ok('e42:几何不一致不写进 problems', !/problems\.push\([^)]*几何/.test(src))
  fs.rmSync(tmp, { recursive: true, force: true })
}

/* ================= 13. E43 时钟噪声白名单（同几何 diff 剥离已知噪声；E51 改称已知噪声（时间 / 夹具状态）） ================= */
{
  const { TMP } = require('./lib/suite-paths.cjs')
  const tmp = path.join(TMP, 'e43-selftest-noise')
  fs.rmSync(tmp, { recursive: true, force: true })
  const mkPng = (w, h, tag) => {
    const b = Buffer.alloc(24 + String(tag || '').length)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0)
    b.writeUInt32BE(13, 8)
    b.write('IHDR', 12, 'ascii')
    b.writeUInt32BE(w, 16)
    b.writeUInt32BE(h, 20)
    if (tag) b.write(String(tag), 24, 'utf8')
    return b
  }
  const A = path.join(tmp, 'a')
  const B = path.join(tmp, 'b')
  const C = path.join(tmp, 'c')
  const D = path.join(tmp, 'd')
  const E = path.join(tmp, 'e')
  const F = path.join(tmp, 'f')
  for (const d of [A, B, C, D, E, F]) fs.mkdirSync(d, { recursive: true })
  /* A ⇄ B：同几何 diff —— 白名单文件 vs 普通文件 vs 完全相同的白名单文件 */
  fs.writeFileSync(path.join(A, 'page-wb-menu.png'), mkPng(2520, 1577, 'clock-1'))
  fs.writeFileSync(path.join(B, 'page-wb-menu.png'), mkPng(2520, 1577, 'clock-2'))
  fs.writeFileSync(path.join(A, 'page-automation.png'), mkPng(2520, 1577, 'auto-1'))
  fs.writeFileSync(path.join(B, 'page-automation.png'), mkPng(2520, 1577, 'auto-2'))
  fs.writeFileSync(path.join(A, 'page-desktop.png'), mkPng(2520, 1577, 'same'))
  fs.writeFileSync(path.join(B, 'page-desktop.png'), mkPng(2520, 1577, 'same'))
  /* C ⇄ D：白名单文件但几何变化 ⇒ 仍归 diffGeometryChanged，不进已知噪声 */
  fs.writeFileSync(path.join(C, 'page-wb-menu.png'), mkPng(2520, 1577, 'clock-3'))
  fs.writeFileSync(path.join(D, 'page-wb-menu.png'), mkPng(2522, 1518, 'clock-4'))
  /* E ⇄ F：非白名单普通 diff */
  fs.writeFileSync(path.join(E, 'page-other.png'), mkPng(2520, 1577, 'o1'))
  fs.writeFileSync(path.join(F, 'page-other.png'), mkPng(2520, 1577, 'o2'))

  const KN = audit.KNOWN_NOISE
  ok('e43:KNOWN_NOISE 已导出且含 page-wb-menu.png', Boolean(KN) && Object.prototype.hasOwnProperty.call(KN, 'page-wb-menu.png'))
  ok('e43:白名单原因写明时钟/时间驱动', String(KN && KN['page-wb-menu.png']).indexOf('时钟') >= 0)
  ok('e43:knownNoiseReason 命中返回原因、未命中返回空串', audit.knownNoiseReason('page-wb-menu.png').length > 0 && audit.knownNoiseReason('page-x.png') === '')

  const c = audit.compareDirs(A, B)
  eq('e43:同几何白名单 diff 进 diffKnownNoise', c.diffKnownNoise, ['page-wb-menu.png'])
  eq('e43:其余同几何 diff 进 diffContent', c.diffContent, ['page-automation.png'])
  eq('e43:diff 原清单不变', c.diff, ['page-automation.png', 'page-wb-menu.png'])
  eq('e43:diffGeometrySame 原清单不变', c.diffGeometrySame, ['page-automation.png', 'page-wb-menu.png'])
  eq('e43:same 原清单不变且相同文件不进噪声', [c.same, c.diffKnownNoise.indexOf('page-desktop.png')], [['page-desktop.png'], -1])
  ok('e43:同几何白名单 diff 不降级（geometryMismatch=false）', c.geometryMismatch === false && c.downgraded === false)

  const geoChg = audit.compareDirs(C, D)
  eq('e43:白名单文件几何变化仍归 diffGeometryChanged', geoChg.diffGeometryChanged, ['page-wb-menu.png'])
  eq('e43:几何变化的白名单文件不进噪声/内容', [geoChg.diffKnownNoise, geoChg.diffContent], [[], []])

  const plain = audit.compareDirs(E, F)
  eq('e43:非白名单 diff 一律进 diffContent', [plain.diffKnownNoise, plain.diffContent], [[], ['page-other.png']])

  const fakeReport = { compareDataVsRef: c, compareCleanVsData: plain, compareInteractionDataVsRef: null }
  const hits = audit.collectKnownNoiseHits(fakeReport)
  ok('e43:collectKnownNoiseHits 只摘有噪声命中的对照', hits.length === 1 && hits[0].key === 'compareDataVsRef', JSON.stringify(hits.map((h) => h.key)))
  ok('e43:清单带标签', Boolean(hits[0]) && hits[0].label.indexOf('有数据态 vs 参考目录') >= 0)
  ok('e43:清单计数（噪声 / 其余内容）', Boolean(hits[0]) && hits[0].diffKnownNoiseCount === 1 && hits[0].diffContentCount === 1)
  eq('e43:清单带其余同几何 diff 名单', hits[0] ? hits[0].diffContent : null, ['page-automation.png'])
  ok('e43:清单带原因', Boolean(hits[0]) && hits[0].reasons.length === 1 && hits[0].reasons[0].file === 'page-wb-menu.png' && hits[0].reasons[0].reason.length > 0)
  ok('e43:清单提示写明不应当作内容回归', Boolean(hits[0]) && hits[0].hint.indexOf('内容回归') >= 0)
  eq('e43:无噪声命中时清单为空', audit.collectKnownNoiseHits({ compareDataVsRef: plain, compareCleanVsRef: null }), [])

  const md = audit.renderMarkdown({
    ok: true, gates: [], problems: [],
    compareDataVsRef: c,
    knownNoiseHit: true,
    knownNoiseHits: hits,
    geometries: [{ size: '2520×1577', count: 3 }]
  })
  ok('e43:Markdown 对照行带已知噪声（时间 / 夹具状态）提示', md.indexOf('已知噪声（时间 / 夹具状态）') >= 0 && md.indexOf('白名单：page-wb-menu.png') >= 0)
  ok('e43:Markdown 含白名单命中汇总块', md.indexOf('已知噪声白名单命中') >= 0)
  ok('e43:Markdown 汇总块同时列出其余同几何 diff', md.indexOf('其余同几何 diff 1 张（page-automation.png）') >= 0)
  ok('e43:诚实口径写明白名单不改 ok', md.indexOf('不写 problems、不改 ok') >= 0)
  const mdPlain = audit.renderMarkdown({
    ok: true, gates: [], problems: [],
    compareDataVsRef: plain,
    geometries: [{ size: '2520×1577', count: 1 }]
  })
  ok('e43:无噪声命中时 Markdown 不出现命中汇总块', mdPlain.indexOf('已知噪声白名单命中') < 0)

  const src = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  ok('e43:编排器导出 collectKnownNoiseHits', typeof audit.collectKnownNoiseHits === 'function')
  ok('e43:编排器报告写入 knownNoiseHits', src.indexOf('report.knownNoiseHits = collectKnownNoiseHits(report)') >= 0)
  ok('e43:stdout 摘要含 knownNoiseHit 字段', src.indexOf('knownNoiseHit: Boolean(report.knownNoiseHit)') >= 0 && src.indexOf('knownNoise: report.compareDataVsRef.diffKnownNoise.length') >= 0)
  ok('e43:usage 写明 E43 口径', src.indexOf('口径（E43 时钟噪声白名单）') >= 0)
  ok('e43:噪声命中不写进 problems', !/problems\.push\([^)]*knownNoise/i.test(src) && !/problems\.push\([^)]*噪声/.test(src))
  fs.rmSync(tmp, { recursive: true, force: true })
}

/* ================= 14. E44 窗口几何探针（PNG 尺寸 = 视口 CSS × DPR · 工作区夹窗口） ================= */
{
  /* 本机实测值（2026-12-26 探针）：2560×1440 物理屏、175% 缩放、工作区 1463×823（任务栏 48 CSS） */
  const realProbe = {
    inner: { w: 1441, h: 775 },
    outer: { w: 1454, h: 782 },
    screenXY: { x: 5, y: 0 },
    dpr: 1.75,
    screen: { w: 1463, h: 823, aw: 1463, ah: 775, al: 0, at: 0 },
    docClient: { w: 1441, h: 775 },
    visualViewport: { w: 1441.1428, h: 775.4286, scale: 1 },
    ua: 'ecclaw/0.2.0 Chrome/156.0.8078.75 Electron/45.2.1'
  }
  ok('e44:summarizeGeometryProbe 导出', typeof audit.summarizeGeometryProbe === 'function')
  ok('e44:collectGeometryProbes / summarizeGeometryCause 导出', typeof audit.collectGeometryProbes === 'function' && typeof audit.summarizeGeometryCause === 'function')
  ok('e44:空探针返回 null', audit.summarizeGeometryProbe(null, null) === null && audit.summarizeGeometryProbe({}, null) === null)

  const s = audit.summarizeGeometryProbe(realProbe, { w: 2522, h: 1357 })
  ok('e44:期望 PNG = round(visualViewport × DPR) = 2522×1357', Boolean(s) && s.expectedPng.w === 2522 && s.expectedPng.h === 1357)
  ok('e44:实测 PNG 与期望一致 ⇒ pngMatch=true', Boolean(s) && s.pngMatch === true)
  ok('e44:工作区 1463×775 夹住高度（heightClamped=true）', Boolean(s) && s.heightClamped === true)
  ok('e44:宽度未被夹住（widthClamped=false）', Boolean(s) && s.widthClamped === false)
  ok('e44:期望值同时给出 inner 进位口径 2522×1357', Boolean(s) && s.expectedPngFromInner.w === 2522 && s.expectedPngFromInner.h === 1357)
  ok('e44:换算比约等于 DPR 1.75', Boolean(s) && s.ratio.w === 1.75 && s.ratio.h === 1.751)
  ok('e44:explanation 写明工作区夹住与期望/实测', Boolean(s) && s.explanation.indexOf('工作区 1463×775') >= 0 && s.explanation.indexOf('窗口被工作区夹住：高') >= 0 && s.explanation.indexOf('实测 PNG 2522×1357 ✓') >= 0)

  /* 未夹窗口场景（E41 型 2520×1577）：工作区足够高 */
  const tall = {
    inner: { w: 1440, h: 901 },
    dpr: 1.75,
    screen: { w: 2194, h: 1234, aw: 2194, ah: 1190, al: 0, at: 0 },
    visualViewport: { w: 1440, h: 901.1428, scale: 1 }
  }
  const st = audit.summarizeGeometryProbe(tall, { w: 2520, h: 1577 })
  ok('e44:未夹窗口场景期望 PNG 2520×1577 且未判夹住', Boolean(st) && st.expectedPng.w === 2520 && st.expectedPng.h === 1577 && st.heightClamped === false && st.widthClamped === false)
  ok('e44:未夹窗口 explanation 写「窗口未被工作区夹住」', Boolean(st) && st.explanation.indexOf('窗口未被工作区夹住') >= 0)

  const bad = audit.summarizeGeometryProbe(realProbe, { w: 2522, h: 1518 })
  ok('e44:实测与期望不符 ⇒ pngMatch=false 且提示「与期望不符」', Boolean(bad) && bad.pngMatch === false && bad.explanation.indexOf('与期望不符') >= 0)

  const noVv = audit.summarizeGeometryProbe(
    { inner: { w: 1441, h: 775 }, dpr: 1.75, screen: { w: 1463, h: 823, aw: 1463, ah: 775 } },
    { w: 2522, h: 1357 }
  )
  ok('e44:无 visualViewport 时退回 ceil(inner × DPR) = 2522×1357', Boolean(noVv) && noVv.expectedPng.w === 2522 && noVv.expectedPng.h === 1357 && noVv.pngMatch === true)

  const fakeReport = {
    clean: { geometryProbe: realProbe, shots: [{ skipped: false, width: 2522, height: 1357 }] },
    data: {
      geometryProbe: realProbe,
      shots: [{ skipped: true, width: 0, height: 0 }, { skipped: false, width: 2522, height: 1357 }]
    },
    interaction: {
      clean: { geometryProbe: tall },
      data: { shots: [] }
    }
  }
  const probes = audit.collectGeometryProbes(fakeReport)
  ok('e44:collectGeometryProbes 只摘有探针的分组', probes.length === 3 && probes.map((p) => p.key).join(',') === 'clean,data,interactionClean')
  ok('e44:分组带中文标签', Boolean(probes[0]) && probes[0].label === '干净态' && Boolean(probes[2]) && probes[2].label === '交互态 · 干净态')
  eq('e44:无探针报告返回空清单', audit.collectGeometryProbes({ clean: { shots: [] } }), [])

  const cause = audit.summarizeGeometryCause(probes)
  ok('e44:summarizeGeometryCause 可用且识别高度夹住', Boolean(cause) && cause.available === true && cause.heightClamped === true && cause.dpr === 1.75)
  ok('e44:多分组探针不一致时 consistent=false', Boolean(cause) && cause.consistent === false)
  ok('e44:cause 说明夹住 ⇒ 外部环境几何', String(cause.explanation).indexOf('外部环境几何') >= 0 && String(cause.explanation).indexOf('各分组探针不一致') >= 0)
  const noCause = audit.summarizeGeometryCause([])
  ok('e44:无探针时 cause.available=false', noCause.available === false && noCause.explanation.indexOf('未采集到窗口几何探针') >= 0)

  const mdReal = audit.renderMarkdown({
    ok: true,
    gates: [],
    problems: [],
    geometryProbes: probes,
    geometries: [{ size: '2522×1357', count: 2 }]
  })
  ok('e44:Markdown 含几何成因块', mdReal.indexOf('几何成因（E44 窗口/屏幕/DPR 探针') >= 0)
  ok('e44:Markdown 列各组探针明细', mdReal.indexOf('干净态：内视口 1441×775 CSS') >= 0 && mdReal.indexOf('交互态 · 干净态：内视口 1440×901 CSS') >= 0)
  ok('e44:Markdown 含工作区夹住与期望 PNG 提示', mdReal.indexOf('窗口被工作区夹住：高') >= 0 && mdReal.indexOf('期望 PNG 2522×1357') >= 0)
  ok('e44:诚实口径写「不改 ok」且列 E44', mdReal.indexOf('窗口几何探针（E44）') >= 0 && mdReal.indexOf('不写 problems、不改 ok') >= 0)
  const mdNoProbe = audit.renderMarkdown({
    ok: true,
    gates: [],
    problems: [],
    geometries: [{ size: '2522×1357', count: 1 }]
  })
  ok('e44:无探针报告不出现几何成因块', mdNoProbe.indexOf('几何成因（E44') < 0)

  const src = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  ok('e44:编排器报告写入 geometryProbes / geometryCause', src.indexOf('report.geometryProbes = collectGeometryProbes(report)') >= 0 && src.indexOf('report.geometryCause = summarizeGeometryCause(report.geometryProbes)') >= 0)
  ok('e44:stdout 摘要含 geometryCause 字段', src.indexOf('geometryCause: report.geometryCause,') >= 0)
  ok('e44:usage 写明 E44 口径', src.indexOf('口径（E44 窗口几何探针）') >= 0)
  ok('e44:几何成因不写进 problems', !/problems\.push\([^)]*几何成因/.test(src) && !/problems\.push\([^)]*geometryProbe/i.test(src))

  /* ================= E98 覆盖档工作区口径修正 ================= */
  const ovrProbe = {
    inner: { w: 1440, h: 901 },
    outer: { w: 1454, h: 874 },
    screen: { w: 1463, h: 915, aw: 1463, ah: 915, al: 0, at: 0 },
    dpr: 1.75,
    visualViewport: { w: 1440, h: 901, scale: 1 }
  }
  const ovrReal = { w: 1463, h: 915, aw: 1463, ah: 867, al: 0, at: 0, source: '干净态' }
  const ovrSum = audit.summarizeGeometryProbe(ovrProbe, { w: 2520, h: 1577 }, { realScreen: ovrReal })
  ok('e98:探针摘要带真实桌面工作区', (ovrSum.screen || {}).realAh === 867 && (ovrSum.screen || {}).realAw === 1463)
  ok('e98:摘要文案点明真实桌面工作区', String(ovrSum.explanation).indexOf('真实桌面工作区') >= 0)
  ok('e98:覆盖档读数仍单列', String(ovrSum.explanation).indexOf('覆盖档读数') >= 0)
  ok('e98:夹住判定仍按覆盖档读数（未误判被夹住）', ovrSum.heightClamped === false && ovrSum.widthClamped === false)
  const ovrPlain = audit.summarizeGeometryProbe(ovrProbe, { w: 2520, h: 1577 })
  ok('e98:不给真实工作区时口径与从前一致', String(ovrPlain.explanation).indexOf('真实桌面工作区') < 0 && (ovrPlain.screen || {}).realAh === 0 && (ovrPlain.screen || {}).workAreaOverridden === false)
  const ovrReport = {
    clean: {
      shots: [{ width: 2520, height: 1577 }],
      viewportOverride: { ok: true, preOverrideScreen: ovrReal },
      geometryProbes: [{ label: 'before', at: 't0', probe: ovrProbe }]
    }
  }
  const ovrGroups = audit.collectGeometryProbes(ovrReport)
  ok('e98:collectGeometryProbes 带上真实工作区', ovrGroups.length === 1 && (ovrGroups[0].screen || {}).realAh === 867)
  const ovrCause = audit.summarizeGeometryCause(ovrGroups)
  ok('e98:几何成因文案带真实桌面工作区', String(ovrCause.explanation).indexOf('真实桌面工作区') >= 0 && (ovrCause.realScreen || {}).ah === 867)
  ok('e98:编排器写入 viewportOverrideRealScreen', src.indexOf('report.viewportOverrideRealScreen = resolveRealWorkArea(report)') >= 0)
  ok('e44:几何探针不进入 judge/ok 计算', src.indexOf('report.ok = !report.error && report.problems.length === 0') >= 0)
  const src35 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e35-data-pageshots.cjs'), 'utf8')
  const src37 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e37-interaction-shots.cjs'), 'utf8')
  ok('e44:E35/E37 已采集 geometryProbe 字段', src35.indexOf('report.geometryProbe = rawProbe ? JSON.parse(rawProbe) : null') >= 0 && src37.indexOf('report.geometryProbe = rawProbe ? JSON.parse(rawProbe) : null') >= 0)
}

/* ================= 15. E45 组内双探针 + 屏幕/几何切换时序 ================= */
{
  const small = {
    inner: { w: 1441, h: 775 },
    dpr: 1.75,
    screen: { w: 1463, h: 823, aw: 1463, ah: 775, al: 0, at: 0 },
    visualViewport: { w: 1441.1428, h: 775.4286, scale: 1 },
    ua: 'ecclaw/0.2.0 Chrome/156.0.8078.75 Electron/45.2.1'
  }
  const big = {
    inner: { w: 1440, h: 901 },
    dpr: 1.75,
    screen: { w: 2195, h: 1235, aw: 2195, ah: 1187, al: 0, at: 0 },
    visualViewport: { w: 1440, h: 901.1428, scale: 1 },
    ua: 'ecclaw/0.2.0 Chrome/156.0.8078.75 Electron/45.2.1'
  }
  const t1 = '2026-12-26T02:24:36.000Z'
  const t2 = '2026-12-26T02:25:01.000Z'
  const t3 = '2026-12-26T02:25:43.000Z'
  const t4 = '2026-12-26T02:26:08.000Z'
  const t5 = '2026-12-26T02:26:52.000Z'
  const t6 = '2026-12-26T02:28:55.000Z'

  ok('e45:辅助导出 geometrySig / geometryLastPng / uniqueScreenList', typeof audit.geometrySig === 'function' && typeof audit.geometryLastPng === 'function' && typeof audit.uniqueScreenList === 'function')
  ok('e45:geometrySig 同几何相等、异屏幕不等', audit.geometrySig(small) === audit.geometrySig(small) && audit.geometrySig(small) !== audit.geometrySig(big) && audit.geometrySig(null) === '')
  eq('e45:geometryLastPng 取最后一张非跳过截图', audit.geometryLastPng({ shots: [{ width: 1, height: 1 }, { skipped: true, width: 9, height: 9 }, { width: 2520, height: 1577 }] }), { w: 2520, h: 1577 })
  ok('e45:geometryLastPng 无截图返回 null', audit.geometryLastPng({ shots: [] }) === null && audit.geometryLastPng(null) === null)

  const report = {
    clean: {
      geometryProbes: [
        { label: 'before', at: t1, probe: small },
        { label: 'after', at: t2, probe: small }
      ],
      shots: [{ skipped: false, width: 2522, height: 1357 }, { skipped: false, width: 2522, height: 1357 }]
    },
    data: {
      geometryProbes: [
        { label: 'before', at: t3, probe: small },
        { label: 'after', at: t4, probe: big }
      ],
      shots: [{ skipped: false, width: 2522, height: 1357 }, { skipped: false, width: 2520, height: 1577 }]
    },
    interaction: {
      clean: {
        geometryProbes: [
          { label: 'before', at: t5, probe: small },
          { label: 'after', at: t6, probe: small }
        ],
        shots: [{ skipped: false, width: 2522, height: 1357 }]
      }
    }
  }
  const groups = audit.collectGeometryProbes(report)
  ok('e45:collectGeometryProbes 摘出三组', groups.length === 3 && groups.map((g) => g.key).join(',') === 'clean,data,interactionClean')
  ok('e45:每组带两次探针（before/after）', groups.every((g) => Array.isArray(g.probes) && g.probes.length === 2) && groups[0].probes[0].label === 'before' && groups[0].probes[1].label === 'after')
  ok('e45:同几何分组 changed=false', groups[0].changed === false && groups[2].changed === false)
  ok('e45:跨屏幕分组 changed=true', groups[1].changed === true)
  ok('e45:首点对首张 PNG（2522×1357）', groups[1].before.pngMatch === true && groups[1].before.png.w === 2522 && groups[1].before.png.h === 1357)
  ok('e45:末点对末张 PNG（2520×1577）', groups[1].after.pngMatch === true && groups[1].after.png.w === 2520 && groups[1].after.png.h === 1577)
  ok('e45:before/after 期望 PNG 不同', groups[1].before.expectedPng.w !== groups[1].after.expectedPng.w || groups[1].before.expectedPng.h !== groups[1].after.expectedPng.h)
  ok('e45:screenSet 只列去重屏幕组合', Array.isArray(groups[1].screenSet) && groups[1].screenSet.length === 2 && groups[1].screenSet[0].w === 1463 && groups[1].screenSet[1].w === 2195 && groups[0].screenSet.length === 1)
  ok('e45:screenSet 带出现次数', groups[1].screenSet[0].count === 1 && groups[1].screenSet[1].count === 1 && groups[0].screenSet[0].count === 2)

  /* 旧报告兼容：只有单个 geometryProbe ⇒ 退回单点 */
  const legacy = audit.collectGeometryProbes({ clean: { geometryProbe: small, shots: [{ width: 2522, height: 1357 }] } })
  ok('e45:旧报告单 geometryProbe 退回单点', legacy.length === 1 && legacy[0].probes.length === 1 && legacy[0].changed === false && legacy[0].after === null)
  ok('e45:单点 label 为 before', legacy[0].before.label === 'before' && legacy[0].before.pngMatch === true)

  const cause = audit.summarizeGeometryCause(groups)
  ok('e45:cause 记录探针总数与分组数', cause.probeCount === 6 && cause.groupCount === 3)
  ok('e45:cause 的 timeline 含 6 个探针点', Array.isArray(cause.timeline) && cause.timeline.length === 6)
  ok('e45:timeline 带组名 / 标签 / 时间戳 / 屏幕 / 期望 PNG', cause.timeline[1].group === 'clean' && cause.timeline[1].groupLabel === '干净态' && cause.timeline[1].label === 'after' && cause.timeline[1].at === t2 && cause.timeline[1].screen.w === 1463 && cause.timeline[1].expectedPng.w === 2522)
  ok('e45:cause 检出 2 次几何/屏幕切换（去程 + 回程）', Array.isArray(cause.switches) && cause.switches.length === 2)
  ok('e45:切换 1 = 有数据态·before(1463×823) → 有数据态·after(2195×1235)', cause.switches[0].from.group === 'data' && cause.switches[0].from.label === 'before' && cause.switches[0].to.group === 'data' && cause.switches[0].to.label === 'after' && cause.switches[0].from.screen.w === 1463 && cause.switches[0].to.screen.w === 2195)
  ok('e45:切换 2 = 有数据态·after(2195×1235) → 交互态·干净态·before(1463×823)', cause.switches[1].from.group === 'data' && cause.switches[1].from.label === 'after' && cause.switches[1].to.group === 'interactionClean' && cause.switches[1].to.label === 'before' && cause.switches[1].to.screen.w === 1463)
  ok('e45:changedGroups 只列中途变化的分组', Array.isArray(cause.changedGroups) && cause.changedGroups.length === 1 && cause.changedGroups[0].key === 'data' && cause.changedGroups[0].label === '有数据态')
  ok('e45:cause.screens 去重并计数（两种屏幕）', Array.isArray(cause.screens) && cause.screens.length === 2 && cause.screens.reduce((a, s) => a + s.count, 0) === 6)
  ok('e45:一致时 consistent=true 且无切换', audit.summarizeGeometryCause(groups.filter((g) => g.key !== 'data')).consistent === true && audit.summarizeGeometryCause(groups.filter((g) => g.key !== 'data')).switches.length === 0)
  ok('e45:explanation 写探针次数 / 屏幕组合 / 切换次数 / 变化分组', cause.explanation.indexOf('探针 6 次 / 3 个分组') >= 0 && cause.explanation.indexOf('出现 2 种屏幕/工作区组合') >= 0 && cause.explanation.indexOf('检测到 2 次几何/屏幕切换') >= 0 && cause.explanation.indexOf('1 个分组在取证中途发生几何变化') >= 0)
  const emptyCause = audit.summarizeGeometryCause([])
  ok('e45:空探针 cause 带 E45 默认字段', emptyCause.probeCount === 0 && emptyCause.groupCount === 0 && Array.isArray(emptyCause.screens) && Array.isArray(emptyCause.timeline) && Array.isArray(emptyCause.switches) && Array.isArray(emptyCause.changedGroups))

  const md = audit.renderMarkdown({
    ok: true,
    gates: [],
    problems: [],
    geometryProbes: groups,
    geometryCause: cause,
    geometries: [{ size: '2522×1357', count: 3 }, { size: '2520×1577', count: 1 }]
  })
  ok('e45:Markdown 含探测时序块', md.indexOf('探测时序（E45 组内双探针') >= 0)
  ok('e45:时序行带时间戳 / 屏幕 / 工作区 / 期望 PNG', md.indexOf('干净态·after 02:25:01Z 屏 1463×823 / 区 1463×775 ⇒ 期望 PNG 2522×1357') >= 0)
  ok('e45:Markdown 含几何/屏幕切换块', md.indexOf('🔀 **几何/屏幕切换**：2 次') >= 0 && md.indexOf('有数据态·before→(有数据态·after) 屏 1463×823⇒2195×1235') >= 0 && md.indexOf('有数据态·after→(交互态 · 干净态·before) 屏 2195×1235⇒1463×823') >= 0)
  ok('e45:Markdown 组明细标出中途变化', md.indexOf('组内几何在取证中途发生变化') >= 0)
  ok('e45:诚实口径写 E45 双探针', md.indexOf('组内双探针与切换时序（E45）') >= 0)
  const mdClean = audit.renderMarkdown({
    ok: true,
    gates: [],
    problems: [],
    geometryProbes: groups.filter((g) => g.key === 'clean'),
    geometries: [{ size: '2522×1357', count: 2 }]
  })
  ok('e45:单几何报告出现时序块但没有切换块', mdClean.indexOf('探测时序（E45 组内双探针') >= 0 && mdClean.indexOf('🔀 **几何/屏幕切换**') < 0)

  const src = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  const src35 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e35-data-pageshots.cjs'), 'utf8')
  const src37 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e37-interaction-shots.cjs'), 'utf8')
  ok('e45:usage 写明 E45 口径', src.indexOf('口径（E45 组内双探针与切换时序）') >= 0)
  ok('e45:stdout 摘要含 E45 计数字段', src.indexOf('geometryProbeCount: report.geometryCause ? report.geometryCause.probeCount : 0') >= 0 && src.indexOf('geometrySwitchCount: report.geometryCause && Array.isArray(report.geometryCause.switches)') >= 0)
  ok('e45:stdout 每分组带 changed / probeCount', src.indexOf('changed: Boolean(p.changed)') >= 0 && src.indexOf('probeCount: Array.isArray(p.probes) ? p.probes.length : 0') >= 0)
  ok('e45:E35 采集首张前 + 末张后两次探针', src35.indexOf("probeGeometry('before')") >= 0 && src35.indexOf("probeGeometry('after')") >= 0 && src35.indexOf("label: 'after'") >= 0)
  ok('e45:E37 采集首张前 + 末张后两次探针', src37.indexOf("probeGeometry('before')") >= 0 && src37.indexOf("probeGeometry('after')") >= 0 && src37.indexOf("label: 'after'") >= 0)
  ok('e45:切换/时序只提示不写进 problems', !/problems\.push\([^)]*切换/.test(src) && !/problems\.push\([^)]*timeline/i.test(src) && !/problems\.push\([^)]*geometrySig/.test(src))
  ok('e45:默认参考目录未改', src.indexOf("path.join(TMP, 'e35-shots')") >= 0 && src.indexOf("path.join(TMP, 'e33-shots')") >= 0)
}

/* ================= 16. E47 端口噪声白名单扩展（page-packages.png 动态端口） ================= */
{
  const { TMP } = require('./lib/suite-paths.cjs')
  const tmp = path.join(TMP, 'e47-selftest-noise')
  fs.rmSync(tmp, { recursive: true, force: true })
  const mkPng = (w, h, tag) => {
    const b = Buffer.alloc(24 + String(tag || '').length)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0)
    b.writeUInt32BE(13, 8)
    b.write('IHDR', 12, 'ascii')
    b.writeUInt32BE(w, 16)
    b.writeUInt32BE(h, 20)
    if (tag) b.write(String(tag), 24, 'utf8')
    return b
  }
  const A = path.join(tmp, 'a')
  const B = path.join(tmp, 'b')
  const C = path.join(tmp, 'c')
  const D = path.join(tmp, 'd')
  const E = path.join(tmp, 'e')
  const F = path.join(tmp, 'f')
  for (const d of [A, B, C, D, E, F]) fs.mkdirSync(d, { recursive: true })
  /* A ⇄ B：同几何 diff —— 两张白名单文件（端口 + 时钟）+ 一张普通内容 diff + 一张相同 */
  fs.writeFileSync(path.join(A, 'page-packages.png'), mkPng(2522, 1518, 'port-1'))
  fs.writeFileSync(path.join(B, 'page-packages.png'), mkPng(2522, 1518, 'port-2'))
  fs.writeFileSync(path.join(A, 'page-wb-menu.png'), mkPng(2522, 1518, 'clock-1'))
  fs.writeFileSync(path.join(B, 'page-wb-menu.png'), mkPng(2522, 1518, 'clock-2'))
  fs.writeFileSync(path.join(A, 'page-automation.png'), mkPng(2522, 1518, 'auto-1'))
  fs.writeFileSync(path.join(B, 'page-automation.png'), mkPng(2522, 1518, 'auto-2'))
  fs.writeFileSync(path.join(A, 'page-desktop.png'), mkPng(2522, 1518, 'same'))
  fs.writeFileSync(path.join(B, 'page-desktop.png'), mkPng(2522, 1518, 'same'))
  /* C ⇄ D：page-packages 几何变化 ⇒ 仍归 diffGeometryChanged，不进白名单 */
  fs.writeFileSync(path.join(C, 'page-packages.png'), mkPng(2522, 1518, 'port-3'))
  fs.writeFileSync(path.join(D, 'page-packages.png'), mkPng(2520, 1577, 'port-4'))
  /* E ⇄ F：page-packages 完全相同 ⇒ same，不算噪声 */
  fs.writeFileSync(path.join(E, 'page-packages.png'), mkPng(2522, 1518, 'port-same'))
  fs.writeFileSync(path.join(F, 'page-packages.png'), mkPng(2522, 1518, 'port-same'))

  const KN = audit.KNOWN_NOISE
  ok('e47:KNOWN_NOISE 含 page-packages.png 且保留 page-wb-menu.png', Boolean(KN) && Object.prototype.hasOwnProperty.call(KN, 'page-packages.png') && Object.prototype.hasOwnProperty.call(KN, 'page-wb-menu.png'))
  eq('e47:KNOWN_NOISE 含六项（E58 瘦身后：E48 page-desktop · E55 两个编辑器页 · E56 探针页；5 张纯状态条页已移交掩膜）', Object.keys(KN || {}).sort(), ['page-automation-editor-invalid.png', 'page-automation-editor.png', 'page-desktop.png', 'page-packages-probe.png', 'page-packages.png', 'page-wb-menu.png'])
  ok('e47:page-packages 原因写明端口', String(KN && KN['page-packages.png']).indexOf('端口') >= 0)
  ok('e47:page-packages 原因带 E46 像素定位证据', String(KN && KN['page-packages.png']).indexOf('x622–662') >= 0 && String(KN && KN['page-packages.png']).indexOf('y402–414') >= 0)
  ok('e47:knownNoiseReason 命中 page-packages / 未命中仍空串', audit.knownNoiseReason('page-packages.png').length > 0 && audit.knownNoiseReason('page-not-exists.png') === '')

  const c = audit.compareDirs(A, B)
  eq('e47:同几何两张白名单 diff 都进 diffKnownNoise', c.diffKnownNoise, ['page-packages.png', 'page-wb-menu.png'])
  eq('e47:其余同几何 diff 仍进 diffContent', c.diffContent, ['page-automation.png'])
  eq('e47:diff 原清单不变', c.diff, ['page-automation.png', 'page-packages.png', 'page-wb-menu.png'])
  eq('e47:same 原清单不变且相同文件不进噪声', [c.same, c.diffKnownNoise.indexOf('page-desktop.png')], [['page-desktop.png'], -1])
  ok('e47:同几何白名单 diff 不降级', c.geometryMismatch === false && c.downgraded === false)

  const geoChg = audit.compareDirs(C, D)
  eq('e47:page-packages 几何变化仍归 diffGeometryChanged', geoChg.diffGeometryChanged, ['page-packages.png'])
  eq('e47:几何变化的 page-packages 不进噪声/内容', [geoChg.diffKnownNoise, geoChg.diffContent], [[], []])

  const samePkg = audit.compareDirs(E, F)
  eq('e47:page-packages 完全相同归 same 且不算噪声', [samePkg.same, samePkg.diffKnownNoise, samePkg.diffContent], [['page-packages.png'], [], []])

  const hits = audit.collectKnownNoiseHits({ compareDataVsRef: c, compareCleanVsData: null })
  ok('e47:collectKnownNoiseHits 命中一条且计数=2', hits.length === 1 && hits[0].diffKnownNoiseCount === 2 && hits[0].diffContentCount === 1)
  ok('e47:命中原因清单含 page-packages 端口原因', Boolean(hits[0]) && hits[0].reasons.length === 2 && hits[0].reasons.some((r) => r.file === 'page-packages.png' && r.reason.indexOf('端口') >= 0))

  const md = audit.renderMarkdown({
    ok: true, gates: [], problems: [],
    compareDataVsRef: c,
    knownNoiseHit: true,
    knownNoiseHits: hits,
    geometries: [{ size: '2522×1518', count: 4 }]
  })
  ok('e47:Markdown 对照行白名单列出两项（本夹具 page-desktop 为 same）', md.indexOf('白名单：page-packages.png · page-wb-menu.png') >= 0)
  ok('e47:Markdown 汇总块列出 page-packages.png', md.indexOf('已知噪声白名单命中') >= 0 && md.indexOf('已知噪声 2 张（page-packages.png · page-wb-menu.png）') >= 0)
  ok('e47:诚实口径含 page-packages.png 与时间/环境/夹具状态驱动', md.indexOf('`page-wb-menu.png · page-packages.png · page-desktop.png · page-automation-editor.png · page-automation-editor-invalid.png · page-packages-probe.png`') >= 0 && md.indexOf('时间/环境/夹具状态驱动显示（如工作台时钟、桌面首页时钟、动态端口号、底部状态条模型/文件库计数、自动化编辑器用户数据目录路径串、平台包探针页夹具数据差）') >= 0)
  ok('e47:诚实口径仍写明白名单不改 ok', md.indexOf('不写 problems、不改 ok') >= 0)

  const src = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  ok('e47:usage 写明 E47 端口噪声口径', src.indexOf('口径（E47 端口噪声白名单扩展）') >= 0 && src.indexOf('page-packages.png') >= 0)
  ok('e47:usage 仍保留 E43 时钟噪声口径', src.indexOf('口径（E43 时钟噪声白名单）') >= 0)
  ok('e47:端口噪声命中不写进 problems', !/problems\.push\([^)]*端口/.test(src) && !/problems\.push\([^)]*knownNoise/i.test(src))
  ok('e47:默认参考目录未改', src.indexOf("path.join(TMP, 'e39-audit', 'e37-audit-interaction-data-shots')") >= 0 && src.indexOf("path.join(TMP, 'e35-shots')") >= 0 && src.indexOf("path.join(TMP, 'e33-shots')") >= 0)
  fs.rmSync(tmp, { recursive: true, force: true })
}

/* ================= 17. E48 桌面首页时钟噪声白名单扩展（page-desktop.png 问候/时钟/日期） ================= */
{
  const { TMP } = require('./lib/suite-paths.cjs')
  const tmp = path.join(TMP, 'e48-selftest-noise')
  fs.rmSync(tmp, { recursive: true, force: true })
  const mkPng = (w, h, tag) => {
    const b = Buffer.alloc(24 + String(tag || '').length)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0)
    b.writeUInt32BE(13, 8)
    b.write('IHDR', 12, 'ascii')
    b.writeUInt32BE(w, 16)
    b.writeUInt32BE(h, 20)
    if (tag) b.write(String(tag), 24, 'utf8')
    return b
  }
  const A = path.join(tmp, 'a')
  const B = path.join(tmp, 'b')
  const C = path.join(tmp, 'c')
  const D = path.join(tmp, 'd')
  const E = path.join(tmp, 'e')
  const F = path.join(tmp, 'f')
  for (const d of [A, B, C, D, E, F]) fs.mkdirSync(d, { recursive: true })
  /* A ⇄ B：同几何 diff —— 三张白名单文件（桌面时钟 + 端口 + 工作台时钟）+ 一张普通内容 diff + 一张相同 */
  fs.writeFileSync(path.join(A, 'page-desktop.png'), mkPng(2522, 1518, 'time-1'))
  fs.writeFileSync(path.join(B, 'page-desktop.png'), mkPng(2522, 1518, 'time-2'))
  fs.writeFileSync(path.join(A, 'page-packages.png'), mkPng(2522, 1518, 'port-1'))
  fs.writeFileSync(path.join(B, 'page-packages.png'), mkPng(2522, 1518, 'port-2'))
  fs.writeFileSync(path.join(A, 'page-wb-menu.png'), mkPng(2522, 1518, 'clock-1'))
  fs.writeFileSync(path.join(B, 'page-wb-menu.png'), mkPng(2522, 1518, 'clock-2'))
  fs.writeFileSync(path.join(A, 'page-automation.png'), mkPng(2522, 1518, 'auto-1'))
  fs.writeFileSync(path.join(B, 'page-automation.png'), mkPng(2522, 1518, 'auto-2'))
  fs.writeFileSync(path.join(A, 'page-other.png'), mkPng(2522, 1518, 'same'))
  fs.writeFileSync(path.join(B, 'page-other.png'), mkPng(2522, 1518, 'same'))
  /* C ⇄ D：page-desktop 几何变化 ⇒ 仍归 diffGeometryChanged，不进白名单 */
  fs.writeFileSync(path.join(C, 'page-desktop.png'), mkPng(2522, 1518, 'time-3'))
  fs.writeFileSync(path.join(D, 'page-desktop.png'), mkPng(2520, 1577, 'time-4'))
  /* E ⇄ F：page-desktop 完全相同 ⇒ same，不算噪声 */
  fs.writeFileSync(path.join(E, 'page-desktop.png'), mkPng(2522, 1518, 'time-same'))
  fs.writeFileSync(path.join(F, 'page-desktop.png'), mkPng(2522, 1518, 'time-same'))

  const KN = audit.KNOWN_NOISE
  ok('e48:KNOWN_NOISE 含 page-desktop.png 且保留另外两项', Boolean(KN) && Object.prototype.hasOwnProperty.call(KN, 'page-desktop.png') && Object.prototype.hasOwnProperty.call(KN, 'page-packages.png') && Object.prototype.hasOwnProperty.call(KN, 'page-wb-menu.png'))
  eq('e48:KNOWN_NOISE 键恰好六项（E58 瘦身后）', Object.keys(KN || {}).sort(), ['page-automation-editor-invalid.png', 'page-automation-editor.png', 'page-desktop.png', 'page-packages-probe.png', 'page-packages.png', 'page-wb-menu.png'])
  ok('e48:page-desktop 原因写明问候/时钟/日期星期', ['问候', '时钟', '日期'].every((k) => String(KN && KN['page-desktop.png']).indexOf(k) >= 0))
  ok('e48:page-desktop 原因带 E48 像素定位证据', ['x137–292', 'y282–468', 'y282–314', 'y402–425', 'y450–468'].every((k) => String(KN && KN['page-desktop.png']).indexOf(k) >= 0))
  ok('e48:knownNoiseReason 命中 page-desktop / 未命中仍空串', audit.knownNoiseReason('page-desktop.png').length > 0 && audit.knownNoiseReason('page-not-exists.png') === '')

  const c = audit.compareDirs(A, B)
  eq('e48:同几何三张白名单 diff 都进 diffKnownNoise', c.diffKnownNoise, ['page-desktop.png', 'page-packages.png', 'page-wb-menu.png'])
  eq('e48:其余同几何 diff 仍进 diffContent', c.diffContent, ['page-automation.png'])
  eq('e48:diff 原清单不变', c.diff, ['page-automation.png', 'page-desktop.png', 'page-packages.png', 'page-wb-menu.png'])
  eq('e48:same 原清单不变且相同文件不进噪声', [c.same, c.diffKnownNoise.indexOf('page-other.png')], [['page-other.png'], -1])
  ok('e48:同几何白名单 diff 不降级', c.geometryMismatch === false && c.downgraded === false)

  const geoChg = audit.compareDirs(C, D)
  eq('e48:page-desktop 几何变化仍归 diffGeometryChanged', geoChg.diffGeometryChanged, ['page-desktop.png'])
  eq('e48:几何变化的 page-desktop 不进噪声/内容', [geoChg.diffKnownNoise, geoChg.diffContent], [[], []])

  const sameDesk = audit.compareDirs(E, F)
  eq('e48:page-desktop 完全相同归 same 且不算噪声', [sameDesk.same, sameDesk.diffKnownNoise, sameDesk.diffContent], [['page-desktop.png'], [], []])

  const hits = audit.collectKnownNoiseHits({ compareDataVsRef: c, compareCleanVsData: null })
  ok('e48:collectKnownNoiseHits 命中一条且计数=3', hits.length === 1 && hits[0].diffKnownNoiseCount === 3 && hits[0].diffContentCount === 1)
  ok('e48:命中原因清单含 page-desktop 时钟原因', Boolean(hits[0]) && hits[0].reasons.length === 3 && hits[0].reasons.some((r) => r.file === 'page-desktop.png' && r.reason.indexOf('时钟') >= 0))

  const md = audit.renderMarkdown({
    ok: true, gates: [], problems: [],
    compareDataVsRef: c,
    knownNoiseHit: true,
    knownNoiseHits: hits,
    geometries: [{ size: '2522×1518', count: 5 }]
  })
  ok('e48:Markdown 对照行白名单列出三项', md.indexOf('白名单：page-desktop.png · page-packages.png · page-wb-menu.png') >= 0)
  ok('e48:Markdown 汇总块列出 page-desktop.png', md.indexOf('已知噪声白名单命中') >= 0 && md.indexOf('已知噪声 3 张（page-desktop.png · page-packages.png · page-wb-menu.png）') >= 0)
  ok('e48:诚实口径含 page-desktop.png 与桌面首页时钟', md.indexOf('`page-wb-menu.png · page-packages.png · page-desktop.png · page-automation-editor.png · page-automation-editor-invalid.png · page-packages-probe.png`') >= 0 && md.indexOf('如工作台时钟、桌面首页时钟、动态端口号、底部状态条模型/文件库计数、自动化编辑器用户数据目录路径串、平台包探针页夹具数据差') >= 0)
  ok('e48:诚实口径仍写明白名单不改 ok', md.indexOf('不写 problems、不改 ok') >= 0)

  const src = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  ok('e48:usage 写明 E48 桌面首页时钟噪声口径', src.indexOf('口径（E48 桌面首页时钟噪声白名单扩展）') >= 0 && src.indexOf('page-desktop.png') >= 0)
  ok('e48:usage 仍保留 E43 / E47 口径', src.indexOf('口径（E43 时钟噪声白名单）') >= 0 && src.indexOf('口径（E47 端口噪声白名单扩展）') >= 0)
  ok('e48:时钟噪声命中不写进 problems', !/problems\.push\([^)]*时钟/.test(src) && !/problems\.push\([^)]*knownNoise/i.test(src))
  ok('e48:默认参考目录未改', src.indexOf("path.join(TMP, 'e39-audit', 'e37-audit-interaction-data-shots')") >= 0 && src.indexOf("path.join(TMP, 'e35-shots')") >= 0 && src.indexOf("path.join(TMP, 'e33-shots')") >= 0)
  fs.rmSync(tmp, { recursive: true, force: true })
}

/* ================= 18. E51 已知噪声文案 + E58 白名单瘦身（5 张纯状态条页移交掩膜） ================= */
{
  const { TMP } = require('./lib/suite-paths.cjs')
  const tmp = path.join(TMP, 'e51-selftest-noise')
  fs.rmSync(tmp, { recursive: true, force: true })
  const mkPng = (w, h, tag) => {
    const b = Buffer.alloc(24 + String(tag || '').length)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0)
    b.writeUInt32BE(13, 8)
    b.write('IHDR', 12, 'ascii')
    b.writeUInt32BE(w, 16)
    b.writeUInt32BE(h, 20)
    if (tag) b.write(String(tag), 24, 'utf8')
    return b
  }
  const A = path.join(tmp, 'a')
  const B = path.join(tmp, 'b')
  const C = path.join(tmp, 'c')
  const D = path.join(tmp, 'd')
  const E = path.join(tmp, 'e')
  const F = path.join(tmp, 'f')
  for (const d of [A, B, C, D, E, F]) fs.mkdirSync(d, { recursive: true })
  /* A ⇄ B：同几何 diff —— 3 张仍登记的白名单 + 5 张 E58 已移出白名单的纯状态条页 + 一张普通内容 diff + 一张相同 */
  const WHITE_REMAIN = ['page-desktop.png', 'page-packages.png', 'page-wb-menu.png']
  const SLIMMED = ['page-chat.png', 'page-help.png', 'page-chat-side.png', 'page-help-search.png', 'page-settings-search.png']
  const SLIMMED_SORTED = SLIMMED.slice().sort()
  const SIX = WHITE_REMAIN.concat(['page-automation-editor-invalid.png', 'page-automation-editor.png', 'page-packages-probe.png']).sort()
  const BOTH = WHITE_REMAIN.concat(SLIMMED)
  for (const n of BOTH) {
    fs.writeFileSync(path.join(A, n), mkPng(2522, 1357, 'old-' + n))
    fs.writeFileSync(path.join(B, n), mkPng(2522, 1357, 'new-' + n))
  }
  fs.writeFileSync(path.join(A, 'page-automation.png'), mkPng(2522, 1357, 'auto-1'))
  fs.writeFileSync(path.join(B, 'page-automation.png'), mkPng(2522, 1357, 'auto-2'))
  fs.writeFileSync(path.join(A, 'page-host.png'), mkPng(2522, 1357, 'same'))
  fs.writeFileSync(path.join(B, 'page-host.png'), mkPng(2522, 1357, 'same'))
  /* C ⇄ D：page-chat 几何变化 ⇒ 仍归 diffGeometryChanged，不进白名单 */
  fs.writeFileSync(path.join(C, 'page-chat.png'), mkPng(2522, 1357, 'g1'))
  fs.writeFileSync(path.join(D, 'page-chat.png'), mkPng(2520, 1577, 'g2'))
  /* E ⇄ F：page-chat-side 完全相同 ⇒ same，不算噪声 */
  fs.writeFileSync(path.join(E, 'page-chat-side.png'), mkPng(2522, 1357, 'sb-same'))
  fs.writeFileSync(path.join(F, 'page-chat-side.png'), mkPng(2522, 1357, 'sb-same'))

  const KN = audit.KNOWN_NOISE
  ok('e58:五张纯状态条页已移出 KNOWN_NOISE', SLIMMED.every((n) => !Object.prototype.hasOwnProperty.call(KN || {}, n)))
  eq('e51:KNOWN_NOISE 键恰好六项（E58 瘦身后）', Object.keys(KN || {}).sort(), SIX)
  ok('e58:五张纯状态条页 knownNoiseReason 均返回空串', SLIMMED.every((n) => audit.knownNoiseReason(n) === ''))
  ok('e58:仍登记三张原白名单页的 knownNoiseReason 非空', WHITE_REMAIN.every((n) => audit.knownNoiseReason(n).length > 0))
  ok('e51:knownNoiseReason 未知文件仍空串', audit.knownNoiseReason('page-nope.png') === '')
  ok('e51:KNOWN_NOISE_HINT 不再写「已知时间噪声」并写明夹具状态', String(audit.KNOWN_NOISE_HINT).indexOf('已知时间噪声') < 0 && String(audit.KNOWN_NOISE_HINT).indexOf('已知噪声') >= 0 && String(audit.KNOWN_NOISE_HINT).indexOf('夹具状态') >= 0)
  ok('e51:原三项原因补充底部状态条实情', ['page-wb-menu.png', 'page-packages.png', 'page-desktop.png'].every((n) => String(KN[n]).indexOf('底部状态条') >= 0))

  const c = audit.compareDirs(A, B)
  eq('e58:同几何仍登记的三张白名单进 diffKnownNoise', c.diffKnownNoise, WHITE_REMAIN)
  eq('e58:五张已移交页默认（关掩膜）落回 diffContent', c.diffContent, ['page-automation.png'].concat(SLIMMED_SORTED).sort())
  eq('e51:相同文件仍归 same', c.same, ['page-host.png'])
  ok('e51:同几何白名单 diff 不降级', c.geometryMismatch === false && c.downgraded === false)

  const geoChg = audit.compareDirs(C, D)
  eq('e51:移出白名单页几何变化仍归 diffGeometryChanged', geoChg.diffGeometryChanged, ['page-chat.png'])
  eq('e51:几何变化页不进噪声/内容', [geoChg.diffKnownNoise, geoChg.diffContent], [[], []])

  const sameOne = audit.compareDirs(E, F)
  eq('e51:移出白名单页完全相同归 same 且不算噪声', [sameOne.same, sameOne.diffKnownNoise, sameOne.diffContent], [['page-chat-side.png'], [], []])

  const hits = audit.collectKnownNoiseHits({ compareCleanVsData: c, compareInteractionCleanVsData: null })
  ok('e51:collectKnownNoiseHits 命中三张且其余内容六张', hits.length === 1 && hits[0].diffKnownNoiseCount === 3 && hits[0].diffContentCount === 6)
  ok('e51:命中原因清单含底部状态条原因（原三项）', Boolean(hits[0]) && hits[0].reasons.length === 3 && hits[0].reasons.some((r) => r.file === 'page-packages.png' && r.reason.indexOf('底部状态条') >= 0))
  ok('e51:hint 改称已知噪声且写明不应当作内容回归', Boolean(hits[0]) && hits[0].hint.indexOf('已知噪声') >= 0 && hits[0].hint.indexOf('已知时间噪声') < 0 && hits[0].hint.indexOf('内容回归') >= 0)

  const md = audit.renderMarkdown({
    ok: true, gates: [], problems: [],
    compareCleanVsData: c,
    knownNoiseHit: true,
    knownNoiseHits: hits,
    geometries: [{ size: '2522×1357', count: 10 }]
  })
  ok('e51:Markdown 对照行改称已知噪声（时间 / 夹具状态）并列三项白名单', md.indexOf('**已知噪声（时间 / 夹具状态）** 3 张（白名单：page-desktop.png · page-packages.png · page-wb-menu.png') >= 0)
  ok('e51:Markdown 不再出现旧文案「已知时间噪声」', md.indexOf('已知时间噪声') < 0)
  ok('e51:Markdown 汇总块改称「已知噪声白名单命中」并列出三张', md.indexOf('**已知噪声白名单命中**') >= 0 && md.indexOf('已知噪声 3 张（page-desktop.png · page-packages.png · page-wb-menu.png）') >= 0)
  ok('e51:诚实口径列出六项并写明夹具状态与底部状态条', md.indexOf('`page-wb-menu.png · page-packages.png · page-desktop.png · page-automation-editor.png · page-automation-editor-invalid.png · page-packages-probe.png`') >= 0 && md.indexOf('时间/环境/夹具状态驱动显示（如工作台时钟、桌面首页时钟、动态端口号、底部状态条模型/文件库计数、自动化编辑器用户数据目录路径串、平台包探针页夹具数据差）') >= 0)
  ok('e51:诚实口径仍写明白名单不改 ok', md.indexOf('不写 problems、不改 ok') >= 0)
  const mdPlain = audit.renderMarkdown({ ok: true, gates: [], problems: [], compareCleanVsData: sameOne, geometries: [{ size: '2522×1357', count: 1 }] })
  ok('e51:无噪声命中时 Markdown 不出现命中汇总块', mdPlain.indexOf('已知噪声白名单命中') < 0)

  const src = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  ok('e51:usage 写明 E51 文案修订与状态条登记口径', src.indexOf('口径（E51 已知噪声文案修订 + 状态条噪声登记）') >= 0 && src.indexOf('page-settings-search.png') >= 0)
  ok('e51:工具源不再含旧文案模板', src.indexOf('**已知时间噪声**') < 0 && src.indexOf('**已知时间噪声白名单命中**') < 0 && src.indexOf('⏱ 已知时间噪声（白名单') < 0)
  ok('e51:状态条噪声命中不写进 problems', !/problems\.push\([^)]*状态条/.test(src) && !/problems\.push\([^)]*knownNoise/i.test(src))
  ok('e51:默认参考目录未改', src.indexOf("path.join(TMP, 'e39-audit', 'e37-audit-interaction-data-shots')") >= 0 && src.indexOf("path.join(TMP, 'e35-shots')") >= 0 && src.indexOf("path.join(TMP, 'e33-shots')") >= 0)
  fs.rmSync(tmp, { recursive: true, force: true })
}

/* ================= 19. E55 自动化编辑器路径串噪声登记（F3） ================= */
{
  const { TMP } = require('./lib/suite-paths.cjs')
  const tmp = path.join(TMP, 'e55-selftest-noise')
  fs.rmSync(tmp, { recursive: true, force: true })
  const mkPng = (w, h, tag) => {
    const b = Buffer.alloc(24 + String(tag || '').length)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0)
    b.writeUInt32BE(13, 8)
    b.write('IHDR', 12, 'ascii')
    b.writeUInt32BE(w, 16)
    b.writeUInt32BE(h, 20)
    if (tag) b.write(String(tag), 24, 'utf8')
    return b
  }
  const A = path.join(tmp, 'a')
  const B = path.join(tmp, 'b')
  const C = path.join(tmp, 'c')
  const D = path.join(tmp, 'd')
  const E = path.join(tmp, 'e')
  const F = path.join(tmp, 'f')
  for (const d of [A, B, C, D, E, F]) fs.mkdirSync(d, { recursive: true })
  /* A ⇄ B：同几何 diff —— 两张 E55 路径串白名单 + 一张普通内容 diff + 一张相同 */
  const NEW_PAGES = ['page-automation-editor-invalid.png', 'page-automation-editor.png']
  const ALL6 = ['page-automation-editor-invalid.png', 'page-automation-editor.png', 'page-desktop.png', 'page-packages-probe.png', 'page-packages.png', 'page-wb-menu.png']
  for (const n of NEW_PAGES) {
    fs.writeFileSync(path.join(A, n), mkPng(2522, 1357, 'old-' + n))
    fs.writeFileSync(path.join(B, n), mkPng(2522, 1357, 'new-' + n))
  }
  fs.writeFileSync(path.join(A, 'page-automation.png'), mkPng(2522, 1357, 'auto-1'))
  fs.writeFileSync(path.join(B, 'page-automation.png'), mkPng(2522, 1357, 'auto-2'))
  fs.writeFileSync(path.join(A, 'page-host.png'), mkPng(2522, 1357, 'same'))
  fs.writeFileSync(path.join(B, 'page-host.png'), mkPng(2522, 1357, 'same'))
  /* C ⇄ D：page-automation-editor 几何变化 ⇒ 仍归 diffGeometryChanged，不进白名单 */
  fs.writeFileSync(path.join(C, 'page-automation-editor.png'), mkPng(2522, 1357, 'g1'))
  fs.writeFileSync(path.join(D, 'page-automation-editor.png'), mkPng(2520, 1577, 'g2'))
  /* E ⇄ F：page-automation-editor-invalid 完全相同 ⇒ same，不算噪声 */
  fs.writeFileSync(path.join(E, 'page-automation-editor-invalid.png'), mkPng(2522, 1357, 'pp-same'))
  fs.writeFileSync(path.join(F, 'page-automation-editor-invalid.png'), mkPng(2522, 1357, 'pp-same'))

  const KN = audit.KNOWN_NOISE
  ok('e55:两张自动化编辑器页都登记进 KNOWN_NOISE', NEW_PAGES.every((n) => Object.prototype.hasOwnProperty.call(KN || {}, n)))
  eq('e55:KNOWN_NOISE 键恰好六项（E58 瘦身后）', Object.keys(KN || {}).sort(), ALL6)
  ok('e55:两张原因写明路径串与 3,096 px 与 bbox', NEW_PAGES.every((n) => ['路径串', '保存后会写到本地脚本目录', '3,096 px', 'y124–144', 'x1228–1546'].every((k) => String(KN[n]).indexOf(k) >= 0)))
  ok('e55:两张原因带 E50 用户数据目录证据', NEW_PAGES.every((n) => ['clean-userdata', 'data-userdata', 'automation-scripts'].every((k) => String(KN[n]).indexOf(k) >= 0)))
  ok('e55:knownNoiseReason 命中两张且未知文件仍空串', NEW_PAGES.every((n) => audit.knownNoiseReason(n).length > 0) && audit.knownNoiseReason('page-nope-e55.png') === '')

  const c = audit.compareDirs(A, B)
  eq('e55:同几何两张新白名单都进 diffKnownNoise', c.diffKnownNoise, NEW_PAGES)
  eq('e55:普通内容 diff 仍在 diffContent', c.diffContent, ['page-automation.png'])
  eq('e55:相同文件仍归 same', c.same, ['page-host.png'])
  ok('e55:同几何白名单 diff 不降级', c.geometryMismatch === false && c.downgraded === false)

  const geoChg = audit.compareDirs(C, D)
  eq('e55:新白名单页几何变化仍归 diffGeometryChanged', geoChg.diffGeometryChanged, ['page-automation-editor.png'])
  eq('e55:几何变化的新白名单页不进噪声/内容', [geoChg.diffKnownNoise, geoChg.diffContent], [[], []])

  const sameOne = audit.compareDirs(E, F)
  eq('e55:新白名单页完全相同归 same 且不算噪声', [sameOne.same, sameOne.diffKnownNoise, sameOne.diffContent], [['page-automation-editor-invalid.png'], [], []])

  const hits = audit.collectKnownNoiseHits({ compareCleanVsData: null, compareInteractionCleanVsData: c })
  ok('e55:collectKnownNoiseHits 命中两张且其余内容一张', hits.length === 1 && hits[0].diffKnownNoiseCount === 2 && hits[0].diffContentCount === 1)
  ok('e55:命中原因清单含路径串原因', Boolean(hits[0]) && hits[0].reasons.length === 2 && hits[0].reasons.some((r) => r.file === 'page-automation-editor.png' && r.reason.indexOf('路径串') >= 0))

  const md = audit.renderMarkdown({
    ok: true, gates: [], problems: [],
    compareInteractionCleanVsData: c,
    knownNoiseHit: true,
    knownNoiseHits: hits,
    geometries: [{ size: '2522×1357', count: 4 }]
  })
  ok('e55:Markdown 交互对照行把两张列为已知噪声白名单', md.indexOf('白名单：page-automation-editor-invalid.png · page-automation-editor.png，不作内容回归') >= 0)
  ok('e55:诚实口径列出六项并写明自动化编辑器路径串', md.indexOf('`page-wb-menu.png · page-packages.png · page-desktop.png · page-automation-editor.png · page-automation-editor-invalid.png · page-packages-probe.png`') >= 0 && md.indexOf('自动化编辑器用户数据目录路径串') >= 0)
  ok('e55:诚实口径白名单前缀写明 E56（E43 / E47 / E48 / E51 / E55 / E56）', md.indexOf('已知噪声白名单（E43 / E47 / E48 / E51 / E55 / E56）') >= 0)

  const src = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  ok('e55:usage 写明 E55 路径串噪声登记口径', src.indexOf('口径（E55 自动化编辑器路径串噪声登记）') >= 0 && src.indexOf('page-automation-editor-invalid.png') >= 0)
  ok('e55:usage 仍保留 E51 口径', src.indexOf('口径（E51 已知噪声文案修订 + 状态条噪声登记）') >= 0)
  ok('e55:路径串噪声命中不写进 problems', !/problems\.push\([^)]*路径串/.test(src) && !/problems\.push\([^)]*knownNoise/i.test(src))
  ok('e55:默认参考目录未改', src.indexOf("path.join(TMP, 'e39-audit', 'e37-audit-interaction-data-shots')") >= 0 && src.indexOf("path.join(TMP, 'e35-shots')") >= 0 && src.indexOf("path.join(TMP, 'e33-shots')") >= 0)
  fs.rmSync(tmp, { recursive: true, force: true })
}

/* ================= 20. E56 平台包探针页夹具数据差噪声登记 ================= */
{
  const { TMP } = require('./lib/suite-paths.cjs')
  const tmp = path.join(TMP, 'e56-selftest-noise')
  fs.rmSync(tmp, { recursive: true, force: true })
  const mkPng = (w, h, tag) => {
    const b = Buffer.alloc(24 + String(tag || '').length)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0)
    b.writeUInt32BE(13, 8)
    b.write('IHDR', 12, 'ascii')
    b.writeUInt32BE(w, 16)
    b.writeUInt32BE(h, 20)
    if (tag) b.write(String(tag), 24, 'utf8')
    return b
  }
  const A = path.join(tmp, 'a')
  const B = path.join(tmp, 'b')
  const C = path.join(tmp, 'c')
  const D = path.join(tmp, 'd')
  const E = path.join(tmp, 'e')
  const F = path.join(tmp, 'f')
  for (const d of [A, B, C, D, E, F]) fs.mkdirSync(d, { recursive: true })
  /* A ⇄ B：同几何 diff —— E56 探针页白名单 + 一张普通内容 diff + 一张相同 */
  const PAGE = 'page-packages-probe.png'
  const SORTED6 = ['page-automation-editor-invalid.png', 'page-automation-editor.png', 'page-desktop.png', 'page-packages-probe.png', 'page-packages.png', 'page-wb-menu.png']
  fs.writeFileSync(path.join(A, PAGE), mkPng(2522, 1357, 'old-probe'))
  fs.writeFileSync(path.join(B, PAGE), mkPng(2522, 1357, 'new-probe'))
  fs.writeFileSync(path.join(A, 'page-automation.png'), mkPng(2522, 1357, 'auto-1'))
  fs.writeFileSync(path.join(B, 'page-automation.png'), mkPng(2522, 1357, 'auto-2'))
  fs.writeFileSync(path.join(A, 'page-host.png'), mkPng(2522, 1357, 'same'))
  fs.writeFileSync(path.join(B, 'page-host.png'), mkPng(2522, 1357, 'same'))
  /* C ⇄ D：探针页几何变化 ⇒ 仍归 diffGeometryChanged，不进白名单 */
  fs.writeFileSync(path.join(C, PAGE), mkPng(2522, 1357, 'g1'))
  fs.writeFileSync(path.join(D, PAGE), mkPng(2520, 1577, 'g2'))
  /* E ⇄ F：探针页完全相同 ⇒ same，不算噪声 */
  fs.writeFileSync(path.join(E, PAGE), mkPng(2522, 1357, 'probe-same'))
  fs.writeFileSync(path.join(F, PAGE), mkPng(2522, 1357, 'probe-same'))

  const KN = audit.KNOWN_NOISE
  ok('e56:探针页登记进 KNOWN_NOISE', Object.prototype.hasOwnProperty.call(KN || {}, PAGE))
  eq('e56:KNOWN_NOISE 键恰好六项（E58 瘦身后）', Object.keys(KN || {}).sort(), SORTED6)
  ok('e56:原因写明夹具数据差与两个演示包', ['夹具', '演示 CRM 平台包', '演示店铺平台包', '2 个本地演示平台包', '6 → 8'].every((k) => String(KN[PAGE]).indexOf(k) >= 0))
  ok('e56:原因写明网格重排 + 探测提示 + 底部状态条', ['卡片网格重排', '探测提示：runtime 未导出平台包对象', '底部状态条'].every((k) => String(KN[PAGE]).indexOf(k) >= 0))
  ok('e56:原因带逐像素证据', ['274,354 px', '8.017%', '63 簇', 'y801..935', 'x1840..2456'].every((k) => String(KN[PAGE]).indexOf(k) >= 0))
  ok('e56:knownNoiseReason 命中探针页且未知文件仍空串', audit.knownNoiseReason(PAGE).length > 0 && audit.knownNoiseReason('page-nope-e56.png') === '')

  const c = audit.compareDirs(A, B)
  eq('e56:同几何探针页 diff 进 diffKnownNoise', c.diffKnownNoise, [PAGE])
  eq('e56:普通内容 diff 仍在 diffContent', c.diffContent, ['page-automation.png'])
  eq('e56:相同文件仍归 same', c.same, ['page-host.png'])
  ok('e56:同几何白名单 diff 不降级', c.geometryMismatch === false && c.downgraded === false)

  const geoChg = audit.compareDirs(C, D)
  eq('e56:探针页几何变化仍归 diffGeometryChanged', geoChg.diffGeometryChanged, [PAGE])
  eq('e56:几何变化的探针页不进噪声/内容', [geoChg.diffKnownNoise, geoChg.diffContent], [[], []])

  const sameOne = audit.compareDirs(E, F)
  eq('e56:探针页完全相同归 same 且不算噪声', [sameOne.same, sameOne.diffKnownNoise, sameOne.diffContent], [[PAGE], [], []])

  const hits = audit.collectKnownNoiseHits({ compareCleanVsData: null, compareInteractionCleanVsData: c })
  ok('e56:collectKnownNoiseHits 命中探针页且内容一张', hits.length === 1 && hits[0].diffKnownNoiseCount === 1 && hits[0].diffContentCount === 1)
  ok('e56:命中原因清单含夹具数据差原因', Boolean(hits[0]) && hits[0].reasons.length === 1 && hits[0].reasons.some((r) => r.file === PAGE && r.reason.indexOf('夹具数据') >= 0))

  const md = audit.renderMarkdown({
    ok: true, gates: [], problems: [],
    compareInteractionCleanVsData: c,
    knownNoiseHit: true,
    knownNoiseHits: hits,
    geometries: [{ size: '2522×1357', count: 4 }]
  })
  ok('e56:Markdown 交互对照行把探针页列为已知噪声白名单', md.indexOf('白名单：page-packages-probe.png，不作内容回归') >= 0)
  ok('e56:诚实口径列出六项并写明平台包探针页夹具数据差', md.indexOf('`page-wb-menu.png · page-packages.png · page-desktop.png · page-automation-editor.png · page-automation-editor-invalid.png · page-packages-probe.png`') >= 0 && md.indexOf('平台包探针页夹具数据差') >= 0)
  ok('e56:诚实口径白名单前缀写明 E56', md.indexOf('已知噪声白名单（E43 / E47 / E48 / E51 / E55 / E56）') >= 0)

  const src = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  ok('e56:usage 写明 E56 探针页夹具数据差口径', src.indexOf('口径（E56 平台包探针页夹具数据差噪声登记）') >= 0 && src.indexOf('page-packages-probe.png') >= 0)
  ok('e56:usage 仍保留 E55 口径', src.indexOf('口径（E55 自动化编辑器路径串噪声登记）') >= 0)
  ok('e56:探针页噪声命中不写进 problems', !/problems\.push\([^)]*探针页/.test(src) && !/problems\.push\([^)]*knownNoise/i.test(src))
  ok('e56:默认参考目录未改', src.indexOf("path.join(TMP, 'e39-audit', 'e37-audit-interaction-data-shots')") >= 0 && src.indexOf("path.join(TMP, 'e35-shots')") >= 0 && src.indexOf("path.join(TMP, 'e33-shots')") >= 0)
  fs.rmSync(tmp, { recursive: true, force: true })
}

/* ================= 21. E57 状态条矩形可选判定（--status-bar-mask） ================= */
{
  const zlib = require('node:zlib')
  const { TMP } = require('./lib/suite-paths.cjs')
  const tmp = path.join(TMP, 'e57-selftest-statusbar')
  fs.rmSync(tmp, { recursive: true, force: true })
  const CRC_TABLE = (() => {
    const t = new Int32Array(256)
    for (let n = 0; n < 256; n++) {
      let c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      t[n] = c
    }
    return t
  })()
  const crc32 = (buf) => {
    let c = 0xffffffff
    for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
    return (c ^ 0xffffffff) >>> 0
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length, 0)
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(body), 0)
    return Buffer.concat([len, body, crc])
  }
  /* 纯 JS PNG 编码器夹具（8-bit RGB/RGBA、非隔行、滤波 0–4） */
  const makePng = (w, h, pixel, opts) => {
    const o = opts || {}
    const channels = o.rgba ? 4 : 3
    const filterTypes = o.filters || [0]
    const stride = w * channels
    const base = Buffer.alloc(h * stride)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = pixel(x, y)
        const off = y * stride + x * channels
        base[off] = px[0] & 0xff
        base[off + 1] = px[1] & 0xff
        base[off + 2] = px[2] & 0xff
        if (channels === 4) base[off + 3] = (px[3] === undefined ? 255 : px[3]) & 0xff
      }
    }
    const out = Buffer.alloc(h * (stride + 1))
    for (let y = 0; y < h; y++) {
      const f = filterTypes[y % filterTypes.length]
      out[y * (stride + 1)] = f
      for (let x = 0; x < stride; x++) {
        const cur = base[y * stride + x]
        const a = x >= channels ? base[y * stride + x - channels] : 0
        const b = y > 0 ? base[(y - 1) * stride + x] : 0
        const c = y > 0 && x >= channels ? base[(y - 1) * stride + x - channels] : 0
        let pred = 0
        if (f === 1) pred = a
        else if (f === 2) pred = b
        else if (f === 3) pred = (a + b) >> 1
        else if (f === 4) {
          const p = a + b - c
          const pa = Math.abs(p - a)
          const pb = Math.abs(p - b)
          const pc = Math.abs(p - c)
          pred = pa <= pb && pa <= pc ? a : pb <= pc ? b : c
        }
        out[y * (stride + 1) + 1 + x] = (cur - pred) & 0xff
      }
    }
    const ihdr = Buffer.alloc(13)
    ihdr.writeUInt32BE(w, 0)
    ihdr.writeUInt32BE(h, 4)
    ihdr[8] = 8
    ihdr[9] = channels === 4 ? 6 : 2
    ihdr[10] = 0
    ihdr[11] = 0
    ihdr[12] = 0
    return Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk('IHDR', ihdr),
      chunk('IDAT', zlib.deflateSync(out)),
      chunk('IEND', Buffer.alloc(0))
    ])
  }
  /* 只有 PNG 签名 + IHDR 头的假 PNG（几何可读、像素不可解码 ⇒ 掩膜 skipped） */
  const fakePng = (w, h, tag) => {
    const b = Buffer.alloc(24 + String(tag || '').length)
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0)
    b.writeUInt32BE(13, 8)
    b.write('IHDR', 12, 'ascii')
    b.writeUInt32BE(w, 16)
    b.writeUInt32BE(h, 20)
    if (tag) b.write(String(tag), 24, 'utf8')
    return b
  }

  /* --- 21.1 常量与纯函数 --- */
  eq('e57:STATUS_BAR_RECT 矩形值与 E50 逐像素一致', audit.STATUS_BAR_RECT, { x0: 259, x1: 526, y0: 1330, y1: 1349 })
  ok('e57:STATUS_BAR_MASK_HINT 写明只提示不改 ok', String(audit.STATUS_BAR_MASK_HINT).indexOf('只提示') >= 0 && String(audit.STATUS_BAR_MASK_HINT).indexOf('不改 ok') >= 0)

  /* --- 21.2 纯 JS PNG 解码器 round-trip（滤波 0–4 / RGB / RGBA / 坏输入） --- */
  const pat = (x, y) => [(x * 37 + y * 11) & 0xff, (x * 5 + y * 53) & 0xff, (x * 17 + y * 29) & 0xff]
  const small = makePng(9, 5, pat, { filters: [0, 1, 2, 3, 4] })
  const dec = audit.decodePng(small)
  ok('e57:decodePng 解码 8-bit RGB 非隔行 PNG', Boolean(dec) && dec.width === 9 && dec.height === 5 && dec.channels === 3)
  let patOk = Boolean(dec) && dec.data.length === 9 * 5 * 3
  if (patOk) {
    for (let y = 0; y < 5 && patOk; y++) {
      for (let x = 0; x < 9 && patOk; x++) {
        const px = pat(x, y)
        const off = (y * 9 + x) * 3
        if (dec.data[off] !== px[0] || dec.data[off + 1] !== px[1] || dec.data[off + 2] !== px[2]) patOk = false
      }
    }
  }
  ok('e57:decodePng 逐扫描线反滤波（0–4 型）像素一致', patOk)

  const rgbaPat = (x, y) => [(x * 7 + y * 3) & 0xff, (x * 11 + y * 5) & 0xff, (x * 13 + y * 17) & 0xff, (x + y) & 0xff]
  const decRgba = audit.decodePng(makePng(6, 4, rgbaPat, { rgba: true, filters: [1, 4] }))
  ok('e57:decodePng 解码 8-bit RGBA（ct=6）', Boolean(decRgba) && decRgba.channels === 4 && decRgba.data.length === 6 * 4 * 4)
  ok('e57:decodePng RGBA 像素一致', Boolean(decRgba) && decRgba.data[0] === 0 && decRgba.data[3] === 0 && decRgba.data[4] === 7 && decRgba.data[7] === 1)
  ok('e57:decodePng 坏输入返回 null', audit.decodePng(Buffer.from('not-a-png')) === null && audit.decodePng(fakePng(540, 1360, 'x')) === null && audit.decodePng(small.subarray(0, 20)) === null)

  /* --- 21.3 矩形掩膜差分 + 分类 --- */
  const W = 540
  const H = 1360
  const gray = () => [128, 128, 128]
  const variant = (pts) => {
    const s = new Set(pts.map((p) => p[0] + ',' + p[1]))
    return (x, y) => (s.has(x + ',' + y) ? [200, 10, 10] : [128, 128, 128])
  }
  const IN10 = [[259, 1330], [526, 1330], [259, 1349], [526, 1349], [300, 1340], [400, 1345], [500, 1331], [264, 1339], [310, 1332], [350, 1349]]
  const MIXED = [[300, 1340], [400, 1345], [500, 1331], [10, 10]]
  const OUTSIDE = [[258, 1330], [527, 1340], [300, 1350], [300, 1329], [5, 500]]
  const imgA = makePng(W, H, gray)
  const imgB = makePng(W, H, variant(IN10))
  const cls = audit.classifyStatusBarMask(imgA, imgB, audit.STATUS_BAR_RECT)
  ok('e57:classifyStatusBarMask 矩形内 10 px（含四角）⇒ withinRect', cls.ok && cls.width === W && cls.height === H && cls.diffPixels === 10 && cls.insidePixels === 10 && cls.outsidePixels === 0 && cls.withinRect === true)
  const clsOut = audit.classifyStatusBarMask(imgA, makePng(W, H, variant(OUTSIDE)), audit.STATUS_BAR_RECT)
  ok('e57:classifyStatusBarMask 边界外（x258/x527/y1329/y1350）⇒ outsidePixels 5', clsOut.ok && clsOut.diffPixels === 5 && clsOut.insidePixels === 0 && clsOut.outsidePixels === 5 && clsOut.withinRect === false)
  const clsGeo = audit.classifyStatusBarMask(imgA, makePng(W, H - 10, variant(IN10)), audit.STATUS_BAR_RECT)
  ok('e57:classifyStatusBarMask 几何不等返回 geometry-mismatch', clsGeo.ok === false && clsGeo.reason === 'geometry-mismatch')
  const clsBad = audit.classifyStatusBarMask(fakePng(W, H, 'bad-a'), imgB, audit.STATUS_BAR_RECT)
  ok('e57:classifyStatusBarMask 一侧解码失败返回 a-decode-failed', clsBad.ok === false && clsBad.reason === 'a-decode-failed')
  const clsNone = audit.diffWithinRect(audit.decodePng(imgA), audit.decodePng(imgA), audit.STATUS_BAR_RECT)
  ok('e57:diffWithinRect 完全相同 ⇒ 0 px 且 withinRect=false', Boolean(clsNone) && clsNone.diffPixels === 0 && clsNone.withinRect === false)

  /* --- 21.4 compareDirs 分桶（开 / 关掩膜对照） --- */
  const A = path.join(tmp, 'a')
  const B = path.join(tmp, 'b')
  fs.mkdirSync(A, { recursive: true })
  fs.mkdirSync(B, { recursive: true })
  const put = (dir, name, buf) => fs.writeFileSync(path.join(dir, name), buf)
  put(A, 'page-test-bar.png', imgA)
  put(B, 'page-test-bar.png', imgB)
  put(A, 'page-test-mixed.png', imgA)
  put(B, 'page-test-mixed.png', makePng(W, H, variant(MIXED)))
  put(A, 'page-test-outside.png', imgA)
  put(B, 'page-test-outside.png', makePng(W, H, variant(OUTSIDE)))
  put(A, 'page-test-geo.png', imgA)
  put(B, 'page-test-geo.png', makePng(W, H - 10, variant(IN10)))
  put(A, 'page-wb-menu.png', imgA)
  put(B, 'page-wb-menu.png', imgB)
  put(A, 'page-test-broken.png', fakePng(W, H, 'old-broken'))
  put(B, 'page-test-broken.png', fakePng(W, H, 'new-broken'))
  put(A, 'page-test-same.png', imgB)
  put(B, 'page-test-same.png', imgB)

  const masked = audit.compareDirs(A, B, { statusBarMask: true })
  eq('e57:开掩膜：仅矩形内差异归 diffStatusBarNoise', masked.diffStatusBarNoise, ['page-test-bar.png'])
  eq('e57:开掩膜：白名单页仍优先归 diffKnownNoise', masked.diffKnownNoise, ['page-wb-menu.png'])
  eq('e57:开掩膜：混合/矩形外/解码失败仍留 diffContent', masked.diffContent, ['page-test-broken.png', 'page-test-mixed.png', 'page-test-outside.png'])
  eq('e57:开掩膜：几何变化仍归 diffGeometryChanged 且不进掩膜扫描', [masked.diffGeometryChanged, masked.statusBarMask.scanned], [['page-test-geo.png'], 4])
  eq('e57:开掩膜：相同文件归 same', masked.same, ['page-test-same.png'])
  eq('e57:开掩膜：statusBarMask.enabled 与矩形登记', [masked.statusBarMask.enabled, masked.statusBarMask.rect], [true, { x0: 259, x1: 526, y0: 1330, y1: 1349 }])
  eq('e57:开掩膜：解码失败登记 skipped', masked.statusBarMask.skipped, [{ file: 'page-test-broken.png', reason: 'a-decode-failed' }])
  const det = masked.statusBarMask.details
  eq('e57:开掩膜：details 覆盖三张可解码 diff', det.map((d) => d.file), ['page-test-bar.png', 'page-test-mixed.png', 'page-test-outside.png'])
  ok('e57:开掩膜：矩形内详情 10/10/0 且 withinRect', Boolean(det[0]) && det[0].diffPixels === 10 && det[0].insidePixels === 10 && det[0].outsidePixels === 0 && det[0].withinRect === true)
  ok('e57:开掩膜：混合详情 4/3/1 且 !withinRect', Boolean(det[1]) && det[1].diffPixels === 4 && det[1].insidePixels === 3 && det[1].outsidePixels === 1 && det[1].withinRect === false)
  ok('e57:开掩膜：矩形外详情 5/0/5 且 !withinRect', Boolean(det[2]) && det[2].diffPixels === 5 && det[2].insidePixels === 0 && det[2].outsidePixels === 5 && det[2].withinRect === false)
  ok('e57:开掩膜：目录级几何不一致照旧标记（downgraded 跟随 geometryMismatch）', masked.geometryMismatch === true && masked.downgraded === true)
  const G = path.join(tmp, 'g')
  const Hh = path.join(tmp, 'h')
  fs.mkdirSync(G, { recursive: true })
  fs.mkdirSync(Hh, { recursive: true })
  put(G, 'page-test-bar.png', imgA)
  put(Hh, 'page-test-bar.png', imgB)
  const mPure = audit.compareDirs(G, Hh, { statusBarMask: true })
  ok('e57:开掩膜：同几何单页不改变几何/降级标记', mPure.geometryMismatch === false && mPure.downgraded === false && mPure.diffStatusBarNoise.length === 1)

  const plain = audit.compareDirs(A, B)
  eq('e57:关掩膜：默认行为与 E56 一致（矩形内差异留 diffContent）', plain.diffContent, ['page-test-bar.png', 'page-test-broken.png', 'page-test-mixed.png', 'page-test-outside.png'])
  eq('e57:关掩膜：diffStatusBarNoise 为空且 statusBarMask 未启用', [plain.diffStatusBarNoise, plain.statusBarMask.enabled, plain.statusBarMask.scanned, plain.statusBarMask.details, plain.statusBarMask.skipped], [[], false, 0, [], []])
  eq('e57:关掩膜：白名单与几何分桶不变', [plain.diffKnownNoise, plain.diffGeometryChanged], [['page-wb-menu.png'], ['page-test-geo.png']])

  /* --- 21.5 compareInteractionDirs 透传 --- */
  const ib = path.join(tmp, 'ix')
  const icDir = path.join(ib, audit.LAYOUT.interactionClean.outDir)
  const idDir = path.join(ib, audit.LAYOUT.interactionData.outDir)
  fs.mkdirSync(icDir, { recursive: true })
  fs.mkdirSync(idDir, { recursive: true })
  put(icDir, 'page-test-bar.png', imgA)
  put(idDir, 'page-test-bar.png', imgB)
  const ixOn = audit.compareInteractionDirs(ib, {
    hasClean: true, hasData: true, statusBarMask: true,
    dataRefDir: path.join(tmp, 'no-ref-1'), cleanRefDir: path.join(tmp, 'no-ref-2')
  })
  const ixOff = audit.compareInteractionDirs(ib, {
    hasClean: true, hasData: true, statusBarMask: false,
    dataRefDir: path.join(tmp, 'no-ref-1'), cleanRefDir: path.join(tmp, 'no-ref-2')
  })
  eq('e57:compareInteractionDirs 透传 statusBarMask（开 ⇒ diffStatusBarNoise）', ixOn.cleanVsData ? ixOn.cleanVsData.diffStatusBarNoise : null, ['page-test-bar.png'])
  eq('e57:compareInteractionDirs 透传 statusBarMask（关 ⇒ diffContent）', ixOff.cleanVsData ? ixOff.cleanVsData.diffContent : null, ['page-test-bar.png'])
  ok('e57:compareInteractionDirs 参考目录不存在时对应项为 null', ixOn.dataVsRef === null && ixOn.cleanVsRef === null)

  /* --- 21.6 报告汇总 + Markdown 渲染 --- */
  const hits = audit.collectStatusBarNoiseHits({ compareCleanVsData: masked, compareDataVsRef: null, compareInteractionCleanVsData: plain })
  ok('e57:collectStatusBarNoiseHits 只收开掩膜命中', hits.length === 1 && hits[0].key === 'compareCleanVsData' && hits[0].diffStatusBarNoiseCount === 1)
  ok('e57:collectStatusBarNoiseHits details/rect/hint 齐全', Boolean(hits[0]) && hits[0].details.length === 1 && hits[0].details[0].file === 'page-test-bar.png' && JSON.stringify(hits[0].rect) === JSON.stringify({ x0: 259, x1: 526, y0: 1330, y1: 1349 }) && String(hits[0].hint).indexOf('状态条噪声') >= 0)
  eq('e57:collectStatusBarNoiseHits 无命中返回空数组', audit.collectStatusBarNoiseHits({ compareCleanVsData: plain }), [])

  const md = audit.renderMarkdown({
    ok: true, gates: [], problems: [],
    compareCleanVsData: masked,
    statusBarMaskEnabled: true,
    statusBarMaskHit: true,
    statusBarMaskHits: hits,
    geometries: [{ size: '540×1360', count: 7 }]
  })
  ok('e57:Markdown 对照行带状态条矩形噪声提示', md.indexOf('状态条矩形噪声（E57 口径，E58 起默认开启）** 1 张（page-test-bar.png') >= 0 && md.indexOf('差异全落在 y1330–1349 × x259–526，只提示') >= 0)
  ok('e57:Markdown 含状态条矩形噪声命中汇总块', md.indexOf('状态条矩形噪声命中**（E57 口径，E58 起默认开启') >= 0 && md.indexOf('page-test-bar.png 10 px（全在矩形内）') >= 0)
  ok('e57:Markdown 诚实口径写明 E57 引入、E58 起默认开启', md.indexOf('状态条矩形掩膜（E57 引入，E58 起默认开启，可用 `--no-status-bar-mask` 关闭）') >= 0 && md.indexOf('不改默认参考目录') >= 0)

  const mdOff = audit.renderMarkdown({ ok: true, gates: [], problems: [], compareCleanVsData: plain, geometries: [] })
  ok('e57:关掩膜报告不出现状态条矩形噪声行', mdOff.indexOf('状态条矩形噪声（E57 口径，E58 起默认开启）') < 0 && mdOff.indexOf('状态条矩形噪声命中') < 0)

  /* --- 21.7 源约束 --- */
  const src = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  ok('e57:usage 写明 E57 状态条矩形可选判定口径', src.indexOf('口径（E57 状态条矩形可选判定 `--status-bar-mask`）') >= 0 && src.indexOf('--status-bar-mask') >= 0)
  ok('e57:usage 仍保留 E56 口径', src.indexOf('口径（E56 平台包探针页夹具数据差噪声登记）') >= 0)
  ok('e57:状态条噪声不写进 problems', !/problems\.push\([^)]*状态条/.test(src) && !/problems\.push\([^)]*statusBar/i.test(src))
  ok('e57:默认参考目录未改', src.indexOf("path.join(TMP, 'e39-audit', 'e37-audit-interaction-data-shots')") >= 0 && src.indexOf("path.join(TMP, 'e35-shots')") >= 0 && src.indexOf("path.join(TMP, 'e33-shots')") >= 0)
  eq('e58:KNOWN_NOISE 已瘦身为六项', Object.keys(audit.KNOWN_NOISE || {}).length, 6)
  ok('e57:导出 E57 纯函数与常量', typeof audit.decodePng === 'function' && typeof audit.diffWithinRect === 'function' && typeof audit.classifyStatusBarMask === 'function' && typeof audit.collectStatusBarNoiseHits === 'function' && Boolean(audit.STATUS_BAR_RECT))
  ok('e58:CLI 默认开启掩膜（--no-status-bar-mask 可关）', src.indexOf("statusBarMask: args['no-status-bar-mask'] ? false : true") >= 0)

  /* --- 21.8 E58 白名单瘦身：5 张纯状态条页改由掩膜接管（真实 PNG 夹具） --- */
  const E58 = path.join(tmp, 'e58')
  const e58A = path.join(E58, 'a')
  const e58B = path.join(E58, 'b')
  fs.mkdirSync(e58A, { recursive: true })
  fs.mkdirSync(e58B, { recursive: true })
  const SLIM5 = ['page-chat.png', 'page-help.png', 'page-chat-side.png', 'page-help-search.png', 'page-settings-search.png']
  const SLIM5_SORTED = SLIM5.slice().sort()
  for (const n of SLIM5) {
    put(e58A, n, imgA)
    put(e58B, n, imgB)
  }
  put(e58A, 'page-wb-menu.png', imgA)
  put(e58B, 'page-wb-menu.png', imgB)
  put(e58A, 'page-outside.png', imgA)
  put(e58B, 'page-outside.png', makePng(W, H, variant(OUTSIDE)))
  const slimOff = audit.compareDirs(e58A, e58B)
  eq('e58:关掩膜时 5 张已移交页全部落回 diffContent（白名单不再兜底）', slimOff.diffContent, SLIM5_SORTED.concat(['page-outside.png']).sort())
  eq('e58:关掩膜时白名单仅剩仍登记的 page-wb-menu', slimOff.diffKnownNoise, ['page-wb-menu.png'])
  eq('e58:关掩膜时无状态条噪声分桶', slimOff.diffStatusBarNoise, [])
  const slimOn = audit.compareDirs(e58A, e58B, { statusBarMask: true })
  eq('e58:开掩膜时 5 张已移交页由掩膜接管进 diffStatusBarNoise', slimOn.diffStatusBarNoise, SLIM5_SORTED)
  eq('e58:开掩膜时矩形外差异页仍留 diffContent', slimOn.diffContent, ['page-outside.png'])
  eq('e58:开掩膜时白名单仍优先于掩膜', slimOn.diffKnownNoise, ['page-wb-menu.png'])
  ok('e58:开掩膜时 5 张明细均为矩形内 10 px 且 outside 0', slimOn.statusBarMask.details.length === 6 && slimOn.statusBarMask.details.filter((d) => SLIM5.indexOf(d.file) >= 0).every((d) => d.diffPixels === 10 && d.outsidePixels === 0 && d.withinRect === true))
  ok('e58:兼容写法 --status-bar-mask 仍被 usage 与解析接受', src.indexOf('--status-bar-mask') >= 0 && src.indexOf("args['no-status-bar-mask']") >= 0)
  ok('e58:usage 写明 E58 白名单瘦身与掩膜默认开启', src.indexOf('口径（E58 白名单瘦身 + 状态条矩形掩膜默认开启）') >= 0 && src.indexOf('--no-status-bar-mask') >= 0 && src.indexOf('CLI 默认开启掩膜') >= 0)
  ok('e58:runVisualAudit 库层掩膜默认开启（显式 false 才关）', src.indexOf('o.statusBarMask === undefined ? true : Boolean(o.statusBarMask)') >= 0)
  ok('e58:诚实口径写明 E58 起默认开启与 --no-status-bar-mask', src.indexOf('E58 起默认开启，可用 `--no-status-bar-mask` 关闭') >= 0)
  /* --- 21.9 E60 白名单区域掩膜（真实几何 2522×1357 夹具） --- */
  const DW = 2522
  const DH = 1357
  const dots = (pts) => {
    const set = new Set(pts.map((p) => p[0] + ',' + p[1]))
    return (x, y) => (set.has(x + ',' + y) ? [200, 10, 10] : [128, 128, 128])
  }
  const gBase = dots([])
  const WB_IN = [[150, 300], [200, 410], [250, 460], [300, 1340]]
  const PKG_IN = [[620, 405], [200, 300], [2505, 800], [300, 1340]]
  const PATH_IN = [[1300, 130]]
  const ESC1 = [[10, 10]]
  const bigBase = makePng(DW, DH, gBase)
  const bigWbIn = makePng(DW, DH, dots(WB_IN))
  const bigPkgIn = makePng(DW, DH, dots(PKG_IN))
  const bigPathIn = makePng(DW, DH, dots(PATH_IN))
  const bigEsc = makePng(DW, DH, dots(ESC1))
  const E60 = path.join(tmp, 'e60')
  const e60A = path.join(E60, 'a')
  const e60B = path.join(E60, 'b')
  const e60C = path.join(E60, 'c')
  for (const d of [e60A, e60B, e60C]) fs.mkdirSync(d, { recursive: true })
  const E60_FILES = ['page-wb-menu.png', 'page-desktop.png', 'page-packages.png', 'page-automation-editor.png', 'page-automation-editor-invalid.png', 'page-packages-probe.png', 'page-plain.png']
  const E60_B = {
    'page-wb-menu.png': bigWbIn,
    'page-desktop.png': bigWbIn,
    'page-packages.png': bigPkgIn,
    'page-automation-editor.png': bigPathIn,
    'page-automation-editor-invalid.png': bigPathIn,
    'page-packages-probe.png': bigEsc,
    'page-plain.png': bigEsc
  }
  for (const n of E60_FILES) {
    put(e60A, n, bigBase)
    put(e60B, n, E60_B[n])
    put(e60C, n, bigEsc)
  }
  const WL6_SORTED = Object.keys(audit.KNOWN_NOISE).slice().sort()
  eq('e60:KNOWN_NOISE_REGIONS_GEOMETRY = 2522×1357', audit.KNOWN_NOISE_REGIONS_GEOMETRY, { width: 2522, height: 1357 })
  eq('e60:KNOWN_NOISE_REGIONS 键集合与 KNOWN_NOISE 一致（仍 6 键）', Object.keys(audit.KNOWN_NOISE_REGIONS).slice().sort(), WL6_SORTED)
  ok('e60:page-packages-probe 保持整页白名单（null），其余 5 键声明区域数组', audit.KNOWN_NOISE_REGIONS['page-packages-probe.png'] === null && ['page-wb-menu.png', 'page-desktop.png', 'page-packages.png', 'page-automation-editor.png', 'page-automation-editor-invalid.png'].every((n) => Array.isArray(audit.KNOWN_NOISE_REGIONS[n]) && audit.KNOWN_NOISE_REGIONS[n].length > 0))
  eq('e60:page-wb-menu 声明 4 区域（问候语/时钟/日期/状态条）', audit.KNOWN_NOISE_REGIONS['page-wb-menu.png'].map((r) => r.name), ['问候语', '时钟', '日期星期', '底部状态条'])
  ok('e60:page-wb-menu 状态条区域与 STATUS_BAR_RECT 一致', (() => { const r = audit.KNOWN_NOISE_REGIONS['page-wb-menu.png'].find((x) => x.name === '底部状态条'); const b = audit.STATUS_BAR_RECT; return r.x0 === b.x0 && r.x1 === b.x1 && r.y0 === b.y0 && r.y1 === b.y1 })())
  ok('e60:knownNoiseRegions 取区域 / null / undefined', Array.isArray(audit.knownNoiseRegions('page-desktop.png')) && audit.knownNoiseRegions('page-packages-probe.png') === null && audit.knownNoiseRegions('page-x.png') === undefined)
  ok('e60:KNOWN_NOISE_REGION_HINT 写明区域掩膜与不改 ok', String(audit.KNOWN_NOISE_REGION_HINT).indexOf('区域掩膜') >= 0 && String(audit.KNOWN_NOISE_REGION_HINT).indexOf('不改 ok') >= 0)

  const regBarBig = [{ name: 'all', x0: 250, x1: 540, y0: 1325, y1: 1355 }]
  const rSmall = audit.diffNoiseRegions(audit.decodePng(imgA), audit.decodePng(imgB), regBarBig)
  ok('e60:diffNoiseRegions 全在区域内 ⇒ withinRegions 且 10/10/0', Boolean(rSmall) && rSmall.diffPixels === 10 && rSmall.coveredPixels === 10 && rSmall.outsidePixels === 0 && rSmall.withinRegions === true && rSmall.regionHits.length === 1 && rSmall.regionHits[0].pixels === 10 && rSmall.outsideBbox === null)
  const rMix = audit.diffNoiseRegions(audit.decodePng(imgA), audit.decodePng(makePng(W, H, variant(MIXED))), regBarBig)
  ok('e60:diffNoiseRegions 有逃逸 ⇒ outsidePixels=1 且 bbox={10,10,10,10} 且 !withinRegions', Boolean(rMix) && rMix.diffPixels === 4 && rMix.coveredPixels === 3 && rMix.outsidePixels === 1 && rMix.withinRegions === false && rMix.outsideBbox && rMix.outsideBbox.x0 === 10 && rMix.outsideBbox.x1 === 10 && rMix.outsideBbox.y0 === 10 && rMix.outsideBbox.y1 === 10)
  const rNone = audit.diffNoiseRegions(audit.decodePng(imgA), audit.decodePng(imgA), regBarBig)
  ok('e60:diffNoiseRegions 无差异 ⇒ diffPixels=0 且 withinRegions=false', Boolean(rNone) && rNone.diffPixels === 0 && rNone.withinRegions === false)
  ok('e60:diffNoiseRegions 几何不等返回 null', audit.diffNoiseRegions(audit.decodePng(imgA), audit.decodePng(makePng(W, H - 10, gray)), regBarBig) === null)
  ok('e60:regionIndexAt 命中/未命中', audit.regionIndexAt(regBarBig, 250, 1325) === 0 && audit.regionIndexAt(regBarBig, 540, 1355) === 0 && audit.regionIndexAt(regBarBig, 249, 1325) === -1)

  const cRegOk = audit.classifyNoiseRegions(imgA, imgB, regBarBig, { width: W, height: H })
  ok('e60:classifyNoiseRegions 声明几何匹配 ⇒ ok 且 withinRegions', cRegOk.ok === true && cRegOk.width === W && cRegOk.height === H && cRegOk.withinRegions === true)
  const cRegGeo = audit.classifyNoiseRegions(imgA, imgB, regBarBig)
  ok('e60:classifyNoiseRegions 尺寸 != 声明几何 ⇒ declared-geometry-mismatch', cRegGeo.ok === false && cRegGeo.reason === 'declared-geometry-mismatch' && cRegGeo.width === W && cRegGeo.height === H)
  const cRegBad = audit.classifyNoiseRegions(fakePng(DW, DH, 'a'), fakePng(DW, DH, 'b'), audit.KNOWN_NOISE_REGIONS['page-wb-menu.png'])
  ok('e60:classifyNoiseRegions 声明几何下解码失败 ⇒ a-decode-failed', cRegBad.ok === false && cRegBad.reason === 'a-decode-failed')
  const cRegMis = audit.classifyNoiseRegions(imgA, makePng(W, H - 10, gray), regBarBig, { width: W, height: H })
  ok('e60:classifyNoiseRegions 两图几何不等 ⇒ geometry-mismatch', cRegMis.ok === false && cRegMis.reason === 'geometry-mismatch')

  const e60In = audit.compareDirs(e60A, e60B)
  eq('e60:区域内差异 ⇒ 6 键白名单全部仍归 diffKnownNoise', e60In.diffKnownNoise, WL6_SORTED)
  eq('e60:非白名单页差异留 diffContent', e60In.diffContent, ['page-plain.png'])
  eq('e60:区域掩膜 scanned=5（5 键有区域声明）', [e60In.knownNoiseRegionMask.scanned, e60In.knownNoiseRegionMask.protected], [5, 6])
  ok('e60:probe 页记 declared-whole-page；无 fallback/escaped/skipped', e60In.knownNoiseRegionMask.wholePage.length === 1 && e60In.knownNoiseRegionMask.wholePage[0].file === 'page-packages-probe.png' && e60In.knownNoiseRegionMask.wholePage[0].reason === 'declared-whole-page' && e60In.knownNoiseRegionMask.fallback.length === 0 && e60In.knownNoiseRegionMask.escaped.length === 0 && e60In.knownNoiseRegionMask.skipped.length === 0)
  const e60Det = e60In.knownNoiseRegionMask.details
  ok('e60:5 键明细均 withinRegions 且像素数正确', e60Det.length === 5 && e60Det.every((d) => d.withinRegions === true && d.outsidePixels === 0 && d.width === DW && d.height === DH) && e60Det.filter((d) => d.file === 'page-wb-menu.png' || d.file === 'page-desktop.png').every((d) => d.diffPixels === WB_IN.length) && e60Det.filter((d) => d.file === 'page-packages.png').every((d) => d.diffPixels === PKG_IN.length) && e60Det.filter((d) => d.file === 'page-automation-editor.png' || d.file === 'page-automation-editor-invalid.png').every((d) => d.diffPixels === PATH_IN.length))
  ok('e60:区域命中明细带 regionHits 区域名（page-packages 4 区域各 1 px）', (() => { const d = e60Det.find((x) => x.file === 'page-packages.png'); return Boolean(d) && d.regionHits.length === 4 && d.regionHits.every((h) => h.pixels === 1) })())

  const e60Esc = audit.compareDirs(e60A, e60C)
  eq('e60:区域外差异（逃逸）⇒ 5 键落回 diffContent', e60Esc.diffContent, ['page-automation-editor-invalid.png', 'page-automation-editor.png', 'page-desktop.png', 'page-packages.png', 'page-plain.png', 'page-wb-menu.png'])
  eq('e60:逃逸时仅 probe 页保持 diffKnownNoise', e60Esc.diffKnownNoise, ['page-packages-probe.png'])
  ok('e60:逃逸明细 escaped 5 条且 outsidePixels=1 / bbox 10,10', e60Esc.knownNoiseRegionMask.escaped.length === 5 && e60Esc.knownNoiseRegionMask.escaped.every((e) => e.outsidePixels === 1 && e.outsideBbox && e.outsideBbox.x0 === 10 && e.outsideBbox.y0 === 10) && e60Esc.knownNoiseRegionMask.details.filter((d) => d.file !== 'page-packages-probe.png').every((d) => d.withinRegions === false))

  const e60F = path.join(tmp, 'e60f')
  const e60Fa = path.join(e60F, 'a')
  const e60Fb = path.join(e60F, 'b')
  fs.mkdirSync(e60Fa, { recursive: true })
  fs.mkdirSync(e60Fb, { recursive: true })
  put(e60Fa, 'page-wb-menu.png', imgA)
  put(e60Fb, 'page-wb-menu.png', imgB)
  const e60Fallback = audit.compareDirs(e60Fa, e60Fb)
  ok('e60:尺寸 != 声明几何 ⇒ 退化为整页白名单并记 fallback', e60Fallback.diffKnownNoise.length === 1 && e60Fallback.diffKnownNoise[0] === 'page-wb-menu.png' && e60Fallback.knownNoiseRegionMask.fallback.length === 1 && e60Fallback.knownNoiseRegionMask.fallback[0].reason === 'declared-geometry-mismatch' && e60Fallback.knownNoiseRegionMask.fallback[0].width === W && e60Fallback.knownNoiseRegionMask.fallback[0].height === H && e60Fallback.knownNoiseRegionMask.wholePage[0].reason === 'geometry-fallback')

  const escHits = audit.collectKnownNoiseRegionEscapes({ compareCleanVsData: e60Esc, compareDataVsRef: e60In })
  ok('e60:collectKnownNoiseRegionEscapes 只收逃逸对照', escHits.length === 1 && escHits[0].key === 'compareCleanVsData' && escHits[0].escapedCount === 5 && String(escHits[0].hint).indexOf('区域掩膜') >= 0)
  eq('e60:无逃逸时 collectKnownNoiseRegionEscapes 为空数组', audit.collectKnownNoiseRegionEscapes({ compareCleanVsData: e60In }), [])
  const mdIn = audit.renderMarkdown({ ok: true, gates: [], problems: [], compareCleanVsData: e60In, geometries: [{ size: DW + '×' + DH, count: 7 }] })
  ok('e60:Markdown 含区域掩膜汇总块与像素明细', mdIn.indexOf('已知噪声区域掩膜（E60）') >= 0 && mdIn.indexOf('区域内命中 5 张') >= 0 && mdIn.indexOf('page-wb-menu.png 4 px / 区域 4 px') >= 0)
  const mdEsc = audit.renderMarkdown({ ok: true, gates: [], problems: [], compareCleanVsData: e60Esc, geometries: [{ size: DW + '×' + DH, count: 7 }] })
  ok('e60:Markdown 逃逸行尾提示 + 汇总块（bbox）', mdEsc.indexOf('已知噪声区域掩膜逃逸（E60）** 5 张') >= 0 && mdEsc.indexOf('bbox x10–10 y10–10') >= 0 && mdEsc.indexOf('已落回 diffContent') >= 0)
  ok('e60:Markdown 诚实口径写明 E60 区域掩膜与 2522×1357', mdIn.indexOf('已知噪声区域掩膜（E60）：KNOWN_NOISE 保留的 6 键中 5 键') >= 0 && mdIn.indexOf('声明几何 2522×1357') >= 0 && mdIn.indexOf('退化为整页白名单') >= 0)
  ok('e60:usage 写明 E60 口径与 5 键区域', src.indexOf('口径（E60 已知噪声白名单区域掩膜）') >= 0 && src.indexOf('口径（E60 已知噪声白名单区域掩膜）') < src.indexOf('口径（E44 窗口几何探针）'))
  ok('e60:usage 说明 --no-status-bar-mask 不影响 E60 区域掩膜', src.indexOf('不影响 E60 白名单区域掩膜，后者始终开启') >= 0)
  ok('e60:导出 E60 纯函数与常量', typeof audit.diffNoiseRegions === 'function' && typeof audit.classifyNoiseRegions === 'function' && typeof audit.knownNoiseRegions === 'function' && typeof audit.collectKnownNoiseRegionEscapes === 'function' && Boolean(audit.KNOWN_NOISE_REGIONS) && Boolean(audit.KNOWN_NOISE_REGIONS_GEOMETRY))
  ok('e60:编排器写入 knownNoiseRegionEscapes / 逃逸不写 problems', src.indexOf('report.knownNoiseRegionEscapes = collectKnownNoiseRegionEscapes(report)') >= 0 && src.indexOf('knownNoiseRegionEscaped: Boolean(report.knownNoiseRegionEscaped)') >= 0 && !/problems\.push\([^)]*区域掩膜/.test(src))
  ok('e60:compareDirs 返回 knownNoiseRegionMask（几何/计数/明细结构齐全）', Boolean(e60In.knownNoiseRegionMask) && e60In.knownNoiseRegionMask.geometry.width === DW && e60In.knownNoiseRegionMask.geometry.height === DH && typeof e60In.knownNoiseRegionMask.scanned === 'number' && Array.isArray(e60In.knownNoiseRegionMask.escaped))

  /* --- 21.10 E61 区域跨几何自适应（锚定解析 + 几何家族守卫，真实几何 2522×1518 / 2520×1577 合成夹具） --- */
  eq('e61:KNOWN_NOISE_REGIONS_FAMILY = 2520–2522 × 1355–1577', audit.KNOWN_NOISE_REGIONS_FAMILY, { minWidth: 2520, maxWidth: 2522, minHeight: 1355, maxHeight: 1577 })
  ok('e61:isKnownNoiseFamilyGeometry 家族内/外', audit.isKnownNoiseFamilyGeometry(2522, 1357) && audit.isKnownNoiseFamilyGeometry(2522, 1518) && audit.isKnownNoiseFamilyGeometry(2520, 1577) && audit.isKnownNoiseFamilyGeometry(2520, 1355) && !audit.isKnownNoiseFamilyGeometry(540, 1360) && !audit.isKnownNoiseFamilyGeometry(2522, 1578) && !audit.isKnownNoiseFamilyGeometry(2519, 1357) && !audit.isKnownNoiseFamilyGeometry(2523, 1357) && !audit.isKnownNoiseFamilyGeometry(2882, 1357))
  const wbRegs = audit.KNOWN_NOISE_REGIONS['page-wb-menu.png']
  const pkgRegs = audit.KNOWN_NOISE_REGIONS['page-packages.png']
  const refResolved = audit.resolveNoiseRegions(wbRegs, { width: 2522, height: 1357 })
  ok('e61:参考几何下解析恒等（wb-menu 4 区域坐标不变）', refResolved.length === 4 && refResolved.every((r, i) => r.x0 === wbRegs[i].x0 && r.x1 === wbRegs[i].x1 && r.y0 === wbRegs[i].y0 && r.y1 === wbRegs[i].y1 && r.name === wbRegs[i].name))
  const r1518 = audit.resolveNoiseRegions(wbRegs, { width: 2522, height: 1518 })
  const bar1518 = r1518.find((r) => r.name === '底部状态条')
  ok('e61:2522×1518 下状态条底锚定 y1491–1510，其余顶锚定不变', bar1518.x0 === 259 && bar1518.x1 === 526 && bar1518.y0 === 1491 && bar1518.y1 === 1510 && r1518.filter((r) => r.name !== '底部状态条').every((r, i) => r.y0 === wbRegs[i].y0 && r.y1 === wbRegs[i].y1))
  const pkg1577 = audit.resolveNoiseRegions(pkgRegs, { width: 2520, height: 1577 })
  const sb1577 = pkg1577.find((r) => r.name === '滚动条')
  const bar1577 = pkg1577.find((r) => r.name === '底部状态条')
  ok('e61:2520×1577 下滚动条右锚定 x2494–2521 且垂直并集带 y720–1115', sb1577.x0 === 2494 && sb1577.x1 === 2521 && sb1577.y0 === 720 && sb1577.y1 === 1115)
  ok('e61:2520×1577 下状态条底锚定 y1550–1569', bar1577.x0 === 259 && bar1577.x1 === 526 && bar1577.y0 === 1550 && bar1577.y1 === 1569)
  ok('e61:resolveNoiseRegions 非数组原样返回', audit.resolveNoiseRegions(null, { width: 2520, height: 1577 }) === null && audit.resolveNoiseRegions(undefined, { width: 2522, height: 1518 }) === undefined)

  const W1518 = 2522
  const H1518 = 1518
  const bigBase1518 = makePng(W1518, H1518, dots([]))
  const WB_1518 = [[150, 300], [200, 410], [250, 460], [300, 1500]]
  const OLD_BAR_1518 = [[300, 1340]]
  const bigWb1518 = makePng(W1518, H1518, dots(WB_1518))
  const bigOldBar1518 = makePng(W1518, H1518, dots(OLD_BAR_1518))
  const c1518 = audit.classifyNoiseRegions(bigBase1518, bigWb1518, wbRegs)
  ok('e61:2522×1518 自适应命中（4 px 全落在解析后区域，geometryAdapted=true）', c1518.ok === true && c1518.geometryAdapted === true && c1518.width === W1518 && c1518.height === H1518 && c1518.diffPixels === 4 && c1518.coveredPixels === 4 && c1518.outsidePixels === 0 && c1518.withinRegions === true)
  const c1518Esc = audit.classifyNoiseRegions(bigBase1518, bigOldBar1518, wbRegs)
  ok('e61:2522×1518 旧未锚定状态条位置（y1340）⇒ 逃逸', c1518Esc.ok === true && c1518Esc.geometryAdapted === true && c1518Esc.withinRegions === false && c1518Esc.outsidePixels === 1 && c1518Esc.outsideBbox && c1518Esc.outsideBbox.x0 === 300 && c1518Esc.outsideBbox.y0 === 1340)

  const W1577 = 2520
  const H1577 = 1577
  const bigBase1577 = makePng(W1577, H1577, dots([]))
  const PKG_1577 = [[620, 405], [200, 300], [2505, 1110], [300, 1560], [1500, 1460], [1500, 1505]]
  const bigPkg1577 = makePng(W1577, H1577, dots(PKG_1577))
  const c1577 = audit.classifyNoiseRegions(bigBase1577, bigPkg1577, pkgRegs)
  ok('e61:2520×1577 自适应命中（端口/列表/滚动条并集带/状态条/演示平台包卡片行两行 6 px）', c1577.ok === true && c1577.geometryAdapted === true && c1577.width === W1577 && c1577.height === H1577 && c1577.diffPixels === 6 && c1577.coveredPixels === 6 && c1577.outsidePixels === 0 && c1577.withinRegions === true && c1577.regionHits.length === 5)
  const cardReg = pkg1577.find((r) => r.name === '演示平台包卡片行')
  ok('e61:演示平台包卡片行区域左/顶锚定（y1446–1524 × x1221–2206 不变）', Boolean(cardReg) && cardReg.x0 === 1221 && cardReg.x1 === 2206 && cardReg.y0 === 1446 && cardReg.y1 === 1524 && cardReg.hx === 'left' && cardReg.vy === 'top')
  const c1578 = audit.classifyNoiseRegions(fakePng(2522, 1578, 'a'), fakePng(2522, 1578, 'b'), wbRegs)
  ok('e61:家族外（2522×1578）⇒ declared-geometry-mismatch', c1578.ok === false && c1578.reason === 'declared-geometry-mismatch' && c1578.width === 2522 && c1578.height === 1578)
  const cExplicit = audit.classifyNoiseRegions(bigBase1518, bigWb1518, wbRegs, { width: 2522, height: 1518 })
  ok('e61:显式 geometry ⇒ 精确语义不解析锚点（旧未锚定位置逃逸）', cExplicit.ok === true && cExplicit.geometryAdapted === false && cExplicit.withinRegions === false && cExplicit.outsidePixels === 1)

  const E61 = path.join(tmp, 'e61')
  const e61A = path.join(E61, 'a')
  const e61B = path.join(E61, 'b')
  const e61EscDir = path.join(E61, 'esc')
  for (const d of [e61A, e61B, e61EscDir]) fs.mkdirSync(d, { recursive: true })
  const PATH_1518 = [[1300, 130]]
  const PKG_1518 = [[620, 405], [200, 300], [2505, 1000], [300, 1500], [1500, 1460]]
  const bigPath1518 = makePng(W1518, H1518, dots(PATH_1518))
  const bigPkg1518 = makePng(W1518, H1518, dots(PKG_1518))
  const bigEsc1518 = makePng(W1518, H1518, dots(ESC1))
  const E61_FILES = ['page-wb-menu.png', 'page-desktop.png', 'page-packages.png', 'page-automation-editor.png', 'page-automation-editor-invalid.png', 'page-packages-probe.png', 'page-plain.png']
  const E61_HIT = {
    'page-wb-menu.png': bigWb1518,
    'page-desktop.png': bigWb1518,
    'page-packages.png': bigPkg1518,
    'page-automation-editor.png': bigPath1518,
    'page-automation-editor-invalid.png': bigPath1518,
    'page-packages-probe.png': bigEsc1518,
    'page-plain.png': bigEsc1518
  }
  const E61_ESC = {
    'page-wb-menu.png': bigOldBar1518,
    'page-desktop.png': bigOldBar1518,
    'page-packages.png': bigOldBar1518,
    'page-automation-editor.png': bigEsc1518,
    'page-automation-editor-invalid.png': bigEsc1518,
    'page-packages-probe.png': bigEsc1518,
    'page-plain.png': bigEsc1518
  }
  for (const n of E61_FILES) {
    put(e61A, n, bigBase1518)
    put(e61B, n, E61_HIT[n])
    put(e61EscDir, n, E61_ESC[n])
  }
  const e61In = audit.compareDirs(e61A, e61B)
  eq('e61:2522×1518 区域内差异 ⇒ 6 键白名单全部仍归 diffKnownNoise', e61In.diffKnownNoise, WL6_SORTED)
  eq('e61:2522×1518 非白名单页差异留 diffContent', e61In.diffContent, ['page-plain.png'])
  ok('e61:2522×1518 掩膜 adapted=5 / protected=6 / 无 fallback / 明细 geometryAdapted', e61In.knownNoiseRegionMask.scanned === 5 && e61In.knownNoiseRegionMask.adapted === 5 && e61In.knownNoiseRegionMask.protected === 6 && e61In.knownNoiseRegionMask.fallback.length === 0 && e61In.knownNoiseRegionMask.escaped.length === 0 && e61In.knownNoiseRegionMask.details.length === 5 && e61In.knownNoiseRegionMask.details.every((d) => d.geometryAdapted === true && d.withinRegions === true && d.width === W1518 && d.height === H1518))
  ok('e61:掩膜结构带 family 与 adapted 字段', e61In.knownNoiseRegionMask.family && e61In.knownNoiseRegionMask.family.minWidth === 2520 && e61In.knownNoiseRegionMask.family.maxHeight === 1577 && e61In.knownNoiseRegionMask.adapted === 5)

  const e61Esc = audit.compareDirs(e61A, e61EscDir)
  eq('e61:2522×1518 锚定外差异 ⇒ 5 键落回 diffContent', e61Esc.diffContent, ['page-automation-editor-invalid.png', 'page-automation-editor.png', 'page-desktop.png', 'page-packages.png', 'page-plain.png', 'page-wb-menu.png'])
  ok('e61:2522×1518 逃逸明细 5 条且 wb 系 bbox y1340', e61Esc.knownNoiseRegionMask.escaped.length === 5 && e61Esc.knownNoiseRegionMask.escaped.filter((e) => e.file.indexOf('automation-editor') < 0).every((e) => e.outsidePixels === 1 && e.outsideBbox && e.outsideBbox.y0 === 1340))

  const e61PkgA = path.join(E61, 'pkga')
  const e61PkgB = path.join(E61, 'pkgb')
  fs.mkdirSync(e61PkgA, { recursive: true })
  fs.mkdirSync(e61PkgB, { recursive: true })
  put(e61PkgA, 'page-packages.png', bigBase1577)
  put(e61PkgB, 'page-packages.png', bigPkg1577)
  const e61Pkg = audit.compareDirs(e61PkgA, e61PkgB)
  ok('e61:2520×1577 compareDirs 滚动条/状态条自适应 ⇒ diffKnownNoise 且 adapted=1', e61Pkg.diffKnownNoise.length === 1 && e61Pkg.diffKnownNoise[0] === 'page-packages.png' && e61Pkg.diffContent.length === 0 && e61Pkg.knownNoiseRegionMask.adapted === 1 && e61Pkg.knownNoiseRegionMask.details.length === 1 && e61Pkg.knownNoiseRegionMask.details[0].withinRegions === true && e61Pkg.knownNoiseRegionMask.details[0].geometryAdapted === true && e61Pkg.knownNoiseRegionMask.details[0].width === W1577 && e61Pkg.knownNoiseRegionMask.details[0].height === H1577)

  const e61F = path.join(E61, 'f')
  const e61Fa = path.join(e61F, 'a')
  const e61Fb = path.join(e61F, 'b')
  fs.mkdirSync(e61Fa, { recursive: true })
  fs.mkdirSync(e61Fb, { recursive: true })
  put(e61Fa, 'page-wb-menu.png', fakePng(2522, 1578, 'a'))
  put(e61Fb, 'page-wb-menu.png', fakePng(2522, 1578, 'b'))
  const e61Fallback = audit.compareDirs(e61Fa, e61Fb)
  ok('e61:家族外几何（2522×1578）⇒ 退化整页白名单并记 declared-geometry-mismatch', e61Fallback.diffKnownNoise.length === 1 && e61Fallback.diffKnownNoise[0] === 'page-wb-menu.png' && e61Fallback.knownNoiseRegionMask.fallback.length === 1 && e61Fallback.knownNoiseRegionMask.fallback[0].reason === 'declared-geometry-mismatch' && e61Fallback.knownNoiseRegionMask.wholePage[0].reason === 'geometry-fallback' && e61Fallback.knownNoiseRegionMask.adapted === 0)

  const md61 = audit.renderMarkdown({ ok: true, gates: [], problems: [], compareCleanVsData: e61In, geometries: [{ size: '2522×1518', count: 7 }] })
  ok('e61:Markdown 诚实口径含 E61 跨几何自适应（锚点/家族/并集带）', md61.indexOf('已知噪声区域跨几何自适应（E61）') >= 0 && md61.indexOf('2520–2522') >= 0 && md61.indexOf('y720–1115') >= 0 && md61.indexOf('declared-geometry-mismatch') >= 0)
  ok('e61:usage 含 E61 口径且顺序在 E60 之后 E44 之前', src.indexOf('口径（E61 已知噪声区域跨几何自适应）') >= 0 && src.indexOf('口径（E60 已知噪声白名单区域掩膜）') < src.indexOf('口径（E61 已知噪声区域跨几何自适应）') && src.indexOf('口径（E61 已知噪声区域跨几何自适应）') < src.indexOf('口径（E44 窗口几何探针）'))
  ok('e61:导出 E61 常量与纯函数', Boolean(audit.KNOWN_NOISE_REGIONS_FAMILY) && typeof audit.isKnownNoiseFamilyGeometry === 'function' && typeof audit.resolveNoiseRegion === 'function' && typeof audit.resolveNoiseRegions === 'function')
  ok('e61:区域声明带锚点（状态条 bottom / 滚动条 right+top）', wbRegs.find((r) => r.name === '底部状态条').vy === 'bottom' && pkgRegs.find((r) => r.name === '滚动条').hx === 'right' && pkgRegs.find((r) => r.name === '滚动条').vy === 'top' && pkgRegs.find((r) => r.name === '滚动条').y1 === 1115)
  /* --- 21.11 E62 状态条矩形掩膜跨几何自适应（底锚定 + 家族守卫） --- */
  {
    const EW = 2522
    const EH = 1518
    const FW = 2520
    const FH = 1577
    ok('e62:STATUS_BAR_RECT_ANCHOR 左/底锚定且基础矩形未变', Boolean(audit.STATUS_BAR_RECT_ANCHOR) && audit.STATUS_BAR_RECT_ANCHOR.hx === 'left' && audit.STATUS_BAR_RECT_ANCHOR.vy === 'bottom' && audit.STATUS_BAR_RECT.x0 === 259 && audit.STATUS_BAR_RECT.x1 === 526 && audit.STATUS_BAR_RECT.y0 === 1330 && audit.STATUS_BAR_RECT.y1 === 1349)
    eq('e62:resolveStatusBarRect 参考几何恒等', audit.resolveStatusBarRect({ width: EW, height: 1357 }), { x0: 259, x1: 526, y0: 1330, y1: 1349 })
    eq('e62:resolveStatusBarRect 2522×1518 底锚定 y1491–1510', audit.resolveStatusBarRect({ width: EW, height: EH }), { x0: 259, x1: 526, y0: 1491, y1: 1510 })
    eq('e62:resolveStatusBarRect 2520×1577 底锚定 y1550–1569', audit.resolveStatusBarRect({ width: FW, height: FH }), { x0: 259, x1: 526, y0: 1550, y1: 1569 })
    eq('e62:resolveStatusBarRect 自定义矩形按锚点平移', audit.resolveStatusBarRect({ width: FW, height: FH }, { x0: 1, x1: 2, y0: 10, y1: 20 }), { x0: 1, x1: 2, y0: 230, y1: 240 })
    eq('e62:resolveStatusBarRect 缺参恒等', audit.resolveStatusBarRect(), { x0: 259, x1: 526, y0: 1330, y1: 1349 })

    const bar1518 = makePng(EW, EH, dots([[300, 1500], [259, 1491], [526, 1510]]))
    const old1518 = makePng(EW, EH, dots([[300, 1340]]))
    const plain1518 = makePng(EW, EH, dots([]))
    const clsAuto = audit.classifyStatusBarMask(plain1518, bar1518)
    ok('e62:缺省矩形 2522×1518 自动锚定命中（3 px 全在 y1491–1510）', clsAuto.ok === true && clsAuto.geometryAdapted === true && clsAuto.diffPixels === 3 && clsAuto.insidePixels === 3 && clsAuto.outsidePixels === 0 && clsAuto.withinRect === true && clsAuto.rect.y0 === 1491 && clsAuto.rect.y1 === 1510 && clsAuto.rect.x0 === 259 && clsAuto.rect.x1 === 526)
    const clsEsc = audit.classifyStatusBarMask(plain1518, old1518)
    ok('e62:缺省矩形 2522×1518 旧位置 y1340 逃逸', clsEsc.ok === true && clsEsc.geometryAdapted === true && clsEsc.diffPixels === 1 && clsEsc.insidePixels === 0 && clsEsc.outsidePixels === 1 && clsEsc.withinRect === false)

    const clsRef = audit.classifyStatusBarMask(bigBase, bigWbIn)
    ok('e62:参考几何 2522×1357 自动模式几何恒等 adapted=false', clsRef.ok === true && clsRef.geometryAdapted === false && clsRef.diffPixels === 4 && clsRef.insidePixels === 1 && clsRef.outsidePixels === 3 && clsRef.withinRect === false && clsRef.rect.y0 === 1330 && clsRef.rect.y1 === 1349)

    const clsExBase = audit.classifyStatusBarMask(plain1518, bar1518, audit.STATUS_BAR_RECT)
    ok('e62:显式基础矩形 2522×1518 ⇒ 精确判定（3 px 全逃逸、不锚定）', clsExBase.ok === true && clsExBase.geometryAdapted === false && clsExBase.diffPixels === 3 && clsExBase.insidePixels === 0 && clsExBase.outsidePixels === 3 && clsExBase.withinRect === false && clsExBase.rect.y0 === 1330)
    const clsExAnch = audit.classifyStatusBarMask(plain1518, bar1518, { x0: 259, x1: 526, y0: 1491, y1: 1510 })
    ok('e62:显式锚定矩形 2522×1518 ⇒ 命中且 adapted=false', clsExAnch.ok === true && clsExAnch.geometryAdapted === false && clsExAnch.diffPixels === 3 && clsExAnch.withinRect === true)

    const clsGeoOk = audit.classifyStatusBarMask(plain1518, bar1518, null, { width: EW, height: EH })
    ok('e62:显式 geometry 匹配 ⇒ 不解析锚点（基础矩形逃逸、adapted=false）', clsGeoOk.ok === true && clsGeoOk.geometryAdapted === false && clsGeoOk.rect.y0 === 1330 && clsGeoOk.outsidePixels === 3)
    const clsGeoBad = audit.classifyStatusBarMask(plain1518, bar1518, null, { width: EW, height: 1357 })
    ok('e62:显式 geometry 不匹配 ⇒ declared-geometry-mismatch 带实际宽高', clsGeoBad.ok === false && clsGeoBad.reason === 'declared-geometry-mismatch' && clsGeoBad.width === EW && clsGeoBad.height === EH)
    const clsGeoMis = audit.classifyStatusBarMask(plain1518, makePng(EW, EH + 10, dots([])), null, { width: EW, height: EH })
    ok('e62:显式 geometry 两图尺寸不等 ⇒ geometry-mismatch', clsGeoMis.ok === false && clsGeoMis.reason === 'geometry-mismatch')

    const clsOutFam = audit.classifyStatusBarMask(imgA, imgB)
    ok('e62:家族外几何 540×1360 自动模式仍按基础矩形且 adapted=false', clsOutFam.ok === true && clsOutFam.geometryAdapted === false && clsOutFam.diffPixels === 10 && clsOutFam.insidePixels === 10 && clsOutFam.outsidePixels === 0 && clsOutFam.withinRect === true && clsOutFam.rect.y0 === 1330)

    const e62D = path.join(tmp, 'e62')
    const d1518a = path.join(e62D, 'a1518')
    const d1518b = path.join(e62D, 'b1518')
    fs.mkdirSync(d1518a, { recursive: true })
    fs.mkdirSync(d1518b, { recursive: true })
    put(d1518a, 'page-chat.png', plain1518)
    put(d1518b, 'page-chat.png', bar1518)
    put(d1518a, 'page-help.png', plain1518)
    put(d1518b, 'page-help.png', old1518)
    const cmp1518 = audit.compareDirs(d1518a, d1518b, { statusBarMask: true })
    eq('e62:2522×1518 目录锚定命中进 diffStatusBarNoise、旧位置留 diffContent', [cmp1518.diffStatusBarNoise, cmp1518.diffContent], [['page-chat.png'], ['page-help.png']])
    ok('e62:2522×1518 目录 statusBarMask.adapted=2（两张均锚定解析）且 details 带 rect/geometryAdapted', cmp1518.statusBarMask.adapted === 2 && cmp1518.statusBarMask.details.length === 2 && (() => { const a1 = cmp1518.statusBarMask.details.find((d) => d.file === 'page-chat.png'); const h1 = cmp1518.statusBarMask.details.find((d) => d.file === 'page-help.png'); return Boolean(a1) && Boolean(h1) && a1.geometryAdapted === true && a1.withinRect === true && a1.rect.y0 === 1491 && a1.rect.y1 === 1510 && h1.geometryAdapted === true && h1.withinRect === false && a1.width === EW && a1.height === EH })())
    ok('e62:statusBarMask 结构带 geometry / family / adapted 字段', Boolean(cmp1518.statusBarMask.geometry) && cmp1518.statusBarMask.geometry.width === 2522 && cmp1518.statusBarMask.geometry.height === 1357 && Boolean(cmp1518.statusBarMask.family) && cmp1518.statusBarMask.family.minWidth === 2520 && cmp1518.statusBarMask.family.maxHeight === 1577 && cmp1518.statusBarMask.rect.y0 === 1330)
    ok('e62:旧夹具 masked/slimOn 计数 adapted=0 且 details.geometryAdapted=false', masked.statusBarMask.adapted === 0 && masked.statusBarMask.details.every((d) => d.geometryAdapted === false) && slimOn.statusBarMask.adapted === 0)

    const d1577a = path.join(e62D, 'a1577')
    const d1577b = path.join(e62D, 'b1577')
    fs.mkdirSync(d1577a, { recursive: true })
    fs.mkdirSync(d1577b, { recursive: true })
    const plain1577 = makePng(FW, FH, dots([]))
    const bar1577 = makePng(FW, FH, dots([[300, 1560], [259, 1550], [526, 1569]]))
    put(d1577a, 'page-settings-search.png', plain1577)
    put(d1577b, 'page-settings-search.png', bar1577)
    const cmp1577 = audit.compareDirs(d1577a, d1577b, { statusBarMask: true })
    ok('e62:2520×1577 目录命中 bar 且 adapted=1 / rect y1550–1569', cmp1577.diffStatusBarNoise.length === 1 && cmp1577.diffStatusBarNoise[0] === 'page-settings-search.png' && cmp1577.diffContent.length === 0 && cmp1577.statusBarMask.adapted === 1 && cmp1577.statusBarMask.details[0].rect.y0 === 1550 && cmp1577.statusBarMask.details[0].rect.y1 === 1569 && cmp1577.statusBarMask.details[0].geometryAdapted === true && cmp1577.statusBarMask.details[0].width === FW && cmp1577.statusBarMask.details[0].height === FH)

    const md62 = audit.renderMarkdown({ ok: true, gates: [], problems: [], compareCleanVsData: cmp1518, geometries: [{ size: '2522×1518', count: 2 }] })
    ok('e62:Markdown 对照行/明细行写出 E62 锚定矩形', md62.indexOf('按几何锚定解析的底部状态条矩形内（E62：y1491–1510 × x259–526），只提示') >= 0)
    ok('e62:Markdown 汇总块逐条写 E62 锚定矩形', md62.indexOf('page-chat.png 3 px（E62 锚定矩形 y1491–1510 × x259–526）') >= 0)
    ok('e62:Markdown 诚实口径含 E62 跨几何自适应（底锚定/家族/声明几何）', md62.indexOf('状态条矩形掩膜跨几何自适应（E62）') >= 0 && md62.indexOf('底锚定') >= 0 && md62.indexOf('2520–2522') >= 0 && md62.indexOf('declared-geometry-mismatch') >= 0)
    ok('e62:usage 含 E62 口径且顺序在 E61 之后 E44 之前', src.indexOf('口径（E62 状态条矩形掩膜跨几何自适应）') >= 0 && src.indexOf('口径（E61 已知噪声区域跨几何自适应）') < src.indexOf('口径（E62 状态条矩形掩膜跨几何自适应）') && src.indexOf('口径（E62 状态条矩形掩膜跨几何自适应）') < src.indexOf('口径（E44 窗口几何探针）'))
    ok('e62:导出 E62 锚点与纯函数', Boolean(audit.STATUS_BAR_RECT_ANCHOR) && typeof audit.resolveStatusBarRect === 'function')
  }
  /* --- 21.12 E63 状态条矩形掩膜退化可见性（家族外自动模式留痕 + Markdown 只提示） --- */
  {
    const px63 = () => [200, 200, 200]
    const diff63at = (x, y) => (x === 300 && y === 1340 ? [10, 20, 30] : [200, 200, 200])
    const auto63 = (w, h) => audit.classifyStatusBarMask(makePng(w, h, px63), makePng(w, h, diff63at))

    const cFamOut63 = audit.classifyStatusBarMask(imgA, imgB)
    ok('e63:540×1360 自动模式家族外 ⇒ geometryFallback=true 且 reason/基础矩形不变', cFamOut63.ok === true && cFamOut63.geometryAdapted === false && cFamOut63.geometryFallback === true && cFamOut63.geometryFallbackReason === 'geometry-outside-family' && cFamOut63.rect.y0 === 1330 && cFamOut63.rect.y1 === 1349 && cFamOut63.diffPixels === 10 && cFamOut63.withinRect === true)
    const cWide63 = auto63(2523, 1357)
    ok('e63:2523×1357 宽过家族上限 ⇒ geometryFallback=true（基础矩形）', cWide63.ok === true && cWide63.geometryAdapted === false && cWide63.geometryFallback === true && cWide63.rect.y0 === 1330 && cWide63.rect.x0 === 259)
    const cNar63 = auto63(2519, 1357)
    ok('e63:2519×1357 宽低于家族下限 ⇒ geometryFallback=true', cNar63.ok === true && cNar63.geometryAdapted === false && cNar63.geometryFallback === true)
    const cLow63 = auto63(2522, 1354)
    ok('e63:2522×1354 高低于家族下限 ⇒ geometryFallback=true', cLow63.ok === true && cLow63.geometryAdapted === false && cLow63.geometryFallback === true && cLow63.rect.y0 === 1330)
    const cHigh63 = auto63(2522, 1578)
    ok('e63:2522×1578 高过家族上限 ⇒ geometryFallback=true（不 anchored）', cHigh63.ok === true && cHigh63.geometryAdapted === false && cHigh63.geometryFallback === true && cHigh63.rect.y0 === 1330)
    const cInMin63 = auto63(2520, 1355)
    ok('e63:2520×1355 家族左下角 ⇒ geometryAdapted=true 且 geometryFallback=false（y1328–1347）', cInMin63.ok === true && cInMin63.geometryAdapted === true && cInMin63.geometryFallback === false && cInMin63.rect.y0 === 1328 && cInMin63.rect.y1 === 1347 && cInMin63.withinRect === true)
    const cInMax63 = auto63(2522, 1577)
    ok('e63:2522×1577 家族右上角 ⇒ geometryAdapted=true 且 geometryFallback=false（y1550–1569）', cInMax63.ok === true && cInMax63.geometryAdapted === true && cInMax63.geometryFallback === false && cInMax63.rect.y0 === 1550 && cInMax63.rect.y1 === 1569)
    const cRef63 = auto63(2522, 1357)
    ok('e63:参考几何 2522×1357 ⇒ geometryAdapted=false 且 geometryFallback=false', cRef63.ok === true && cRef63.geometryAdapted === false && cRef63.geometryFallback === false && cRef63.rect.y0 === 1330 && cRef63.withinRect === true)
    const cExRect63 = audit.classifyStatusBarMask(makePng(W, H, px63), makePng(W, H, diff63at), audit.STATUS_BAR_RECT)
    ok('e63:显式矩形不记 fallback（自动模式关闭）', cExRect63.ok === true && cExRect63.geometryAdapted === false && cExRect63.geometryFallback === false && cExRect63.withinRect === true)
    const cExGeo63 = audit.classifyStatusBarMask(makePng(W, H, px63), makePng(W, H, diff63at), null, { width: W, height: H })
    ok('e63:显式 geometry 不记 fallback（精确语义）', cExGeo63.ok === true && cExGeo63.geometryAdapted === false && cExGeo63.geometryFallback === false && cExGeo63.withinRect === true)

    const e63D = path.join(tmp, 'e63')
    const f63A = path.join(e63D, 'famA')
    const f63B = path.join(e63D, 'famB')
    fs.mkdirSync(f63A, { recursive: true })
    fs.mkdirSync(f63B, { recursive: true })
    put(f63A, 'page-chat.png', makePng(W, H, px63))
    put(f63B, 'page-chat.png', makePng(W, H, diff63at))
    put(f63A, 'page-help.png', makePng(W, H, px63))
    put(f63B, 'page-help.png', makePng(W, H, px63))
    const cmpFam63 = audit.compareDirs(f63A, f63B, { statusBarMask: true })
    ok('e63:家族外目录 fallback 记 1 条（file/宽高/reason）且 adapted=0', Array.isArray(cmpFam63.statusBarMask.fallback) && cmpFam63.statusBarMask.fallback.length === 1 && cmpFam63.statusBarMask.fallback[0].file === 'page-chat.png' && cmpFam63.statusBarMask.fallback[0].width === W && cmpFam63.statusBarMask.fallback[0].height === H && cmpFam63.statusBarMask.fallback[0].reason === 'geometry-outside-family' && cmpFam63.statusBarMask.adapted === 0)
    ok('e63:家族外目录仍按基础矩形命中 bar（分桶不变）且 details.geometryFallback=true', cmpFam63.diffStatusBarNoise.length === 1 && cmpFam63.diffStatusBarNoise[0] === 'page-chat.png' && cmpFam63.diffContent.length === 0 && cmpFam63.statusBarMask.scanned === 1 && cmpFam63.statusBarMask.details[0].geometryFallback === true && cmpFam63.statusBarMask.details[0].geometryAdapted === false && cmpFam63.statusBarMask.details[0].rect.y0 === 1330)
    ok('e63:家族外目录不 skipped、不退出', cmpFam63.statusBarMask.skipped.length === 0 && cmpFam63.statusBarMask.enabled === true)

    const mdFam63 = audit.renderMarkdown({ ok: true, gates: [], problems: [], compareCleanVsData: cmpFam63, geometries: [{ size: W + '×' + H, count: 2 }] })
    ok('e63:Markdown 家族外追加 E63 未适配提示行（含基础矩形与宽高）', mdFam63.indexOf('状态条矩形掩膜未适配（E63：几何家族外，按基础矩形 y1330–1349 × x259–526 判定，只提示）：page-chat.png 540×1360') >= 0)
    ok('e63:Markdown 诚实口径含 E63 退化可见性整行', mdFam63.indexOf('状态条矩形掩膜退化可见性（E63）') >= 0 && mdFam63.indexOf('geometry-outside-family') >= 0 && mdFam63.indexOf('geometryFallback') >= 0)

    const i63A = path.join(e63D, 'inA')
    const i63B = path.join(e63D, 'inB')
    fs.mkdirSync(i63A, { recursive: true })
    fs.mkdirSync(i63B, { recursive: true })
    put(i63A, 'page-chat.png', makePng(2522, 1518, px63))
    put(i63B, 'page-chat.png', makePng(2522, 1518, (x, y) => (x === 300 && y === 1500 ? [10, 20, 30] : [200, 200, 200])))
    const cmpIn63 = audit.compareDirs(i63A, i63B, { statusBarMask: true })
    ok('e63:家族内目录 fallback 为空、adapted=1、details.geometryFallback=false', Array.isArray(cmpIn63.statusBarMask.fallback) && cmpIn63.statusBarMask.fallback.length === 0 && cmpIn63.statusBarMask.adapted === 1 && cmpIn63.statusBarMask.details[0].geometryFallback === false && cmpIn63.statusBarMask.details[0].geometryAdapted === true && cmpIn63.statusBarMask.details[0].rect.y0 === 1491)
    const mdIn63 = audit.renderMarkdown({ ok: true, gates: [], problems: [], compareCleanVsData: cmpIn63, geometries: [{ size: '2522×1518', count: 2 }] })
    ok('e63:家族内目录 Markdown 无未适配提示（E62 文案不变）', mdIn63.indexOf('  - ⚠ 状态条矩形掩膜未适配（E63：几何家族外') < 0 && mdIn63.indexOf('按几何锚定解析的底部状态条矩形内（E62：y1491–1510 × x259–526），只提示') >= 0)
    const mdNoFb63 = audit.renderMarkdown({ ok: true, gates: [], problems: [], compareCleanVsData: { a: 'a', b: 'b', same: [], diff: [], onlyA: [], onlyB: [], diffStatusBarNoise: [], diffContent: [], diffKnownNoise: [], diffGeometryChanged: [], diffGeometrySame: [], geometryMismatch: false, statusBarMask: { enabled: true, rect: { x0: 259, x1: 526, y0: 1330, y1: 1349 }, scanned: 0, adapted: 0, fallback: [], details: [], skipped: [] } } })
    ok('e63:无 fallback 的报告不出现未适配提示', mdNoFb63.indexOf('  - ⚠ 状态条矩形掩膜未适配（E63：几何家族外') < 0)
    const src63 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    ok('e63:usage 含 E63 口径且顺序在 E62 之后 E44 之前', src63.indexOf('口径（E63 状态条矩形掩膜退化可见性）') >= 0 && src63.indexOf('口径（E62 状态条矩形掩膜跨几何自适应）') < src63.indexOf('口径（E63 状态条矩形掩膜退化可见性）') && src63.indexOf('口径（E63 状态条矩形掩膜退化可见性）') < src63.indexOf('口径（E44 窗口几何探针）'))
    ok('e63:导出 STATUS_BAR_FALLBACK_REASON', audit.STATUS_BAR_FALLBACK_REASON === 'geometry-outside-family')
  }

  /* --- 21.13 E64 状态条矩形并入区域引擎（diffWithinRect 委托 diffNoiseRegions + resolveStatusBarRegion） --- */
  {
    ok('e64:导出 resolveStatusBarRegion 且为函数', typeof audit.resolveStatusBarRegion === 'function')
    const regRef = audit.resolveStatusBarRegion()
    ok('e64:resolveStatusBarRegion 缺参 ⇒ 参考几何区域对象（锚点+基础矩形）', Boolean(regRef) && regRef.name === '状态条' && regRef.x0 === 259 && regRef.x1 === 526 && regRef.y0 === 1330 && regRef.y1 === 1349 && regRef.hx === 'left' && regRef.vy === 'bottom')
    const reg1518 = audit.resolveStatusBarRegion({ width: 2522, height: 1518 })
    ok('e64:resolveStatusBarRegion 2522×1518 ⇒ y1491–1510 且保锚点', Boolean(reg1518) && reg1518.y0 === 1491 && reg1518.y1 === 1510 && reg1518.x0 === 259 && reg1518.x1 === 526 && reg1518.hx === 'left' && reg1518.vy === 'bottom')
    const reg1577c = audit.resolveStatusBarRegion({ width: 2520, height: 1577 }, { x0: 1, x1: 2, y0: 10, y1: 20 })
    ok('e64:resolveStatusBarRegion 自定义矩形按底锚点平移', Boolean(reg1577c) && reg1577c.x0 === 1 && reg1577c.x1 === 2 && reg1577c.y0 === 230 && reg1577c.y1 === 240)
    const rp1518 = audit.resolveStatusBarRect({ width: 2522, height: 1518 })
    ok('e64:resolveStatusBarRect 与 resolveStatusBarRegion 投影一致（4 键纯矩形）', rp1518.x0 === reg1518.x0 && rp1518.x1 === reg1518.x1 && rp1518.y0 === reg1518.y0 && rp1518.y1 === reg1518.y1 && Object.keys(rp1518).length === 4)

    const px64 = () => [200, 200, 200]
    const dot64 = (pts) => (x, y) => (pts.some((p) => p[0] === x && p[1] === y) ? [10, 20, 30] : [200, 200, 200])
    const a64 = audit.decodePng(makePng(W, H, px64))
    const bMix64 = audit.decodePng(makePng(W, H, dot64([[300, 1340], [259, 1340], [526, 1340], [527, 1340]])))
    const dW64 = audit.diffWithinRect(a64, bMix64)
    const dR64 = audit.diffNoiseRegions(a64, bMix64, [{ name: '状态条', x0: 259, x1: 526, y0: 1330, y1: 1349 }])
    ok('e64:diffWithinRect ≡ 区域引擎（混合 3 内 1 外，逐字段相等）', Boolean(dW64) && Boolean(dR64) && dW64.diffPixels === dR64.diffPixels && dW64.insidePixels === dR64.coveredPixels && dW64.outsidePixels === dR64.outsidePixels && dW64.withinRect === dR64.withinRegions && dW64.diffPixels === 4 && dW64.insidePixels === 3 && dW64.outsidePixels === 1)
    const bEdge64 = audit.decodePng(makePng(W, H, dot64([[259, 1330], [526, 1330], [259, 1349], [526, 1349], [258, 1340], [527, 1340], [300, 1329], [300, 1350]])))
    const dWe = audit.diffWithinRect(a64, bEdge64)
    const dRe = audit.diffNoiseRegions(a64, bEdge64, [{ name: '状态条', x0: 259, x1: 526, y0: 1330, y1: 1349 }])
    ok('e64:diffWithinRect ≡ 区域引擎（边界 8 点：4 内 4 外，含端点）', Boolean(dWe) && Boolean(dRe) && dWe.diffPixels === 8 && dWe.insidePixels === 4 && dWe.outsidePixels === 4 && dWe.diffPixels === dRe.diffPixels && dWe.insidePixels === dRe.coveredPixels && dWe.outsidePixels === dRe.outsidePixels && dWe.withinRect === false && dRe.withinRegions === false)
    const dWz = audit.diffWithinRect(a64, a64)
    ok('e64:零差异 ⇒ 两引擎皆 0 且 within=false', Boolean(dWz) && dWz.diffPixels === 0 && dWz.insidePixels === 0 && dWz.outsidePixels === 0 && dWz.withinRect === false && audit.diffNoiseRegions(a64, a64, [{ x0: 259, x1: 526, y0: 1330, y1: 1349 }]).withinRegions === false)
    ok('e64:diffWithinRect 尺寸不等 / null ⇒ null（与区域引擎一致）', audit.diffWithinRect(a64, audit.decodePng(makePng(W, H + 10, px64))) === null && audit.diffWithinRect(null, a64) === null && audit.diffNoiseRegions(a64, audit.decodePng(makePng(W, H + 10, px64)), [{ x0: 259, x1: 526, y0: 1330, y1: 1349 }]) === null)
    const custom64 = { x0: 1, x1: 2, y0: 10, y1: 20 }
    const a64s = audit.decodePng(makePng(64, 48, px64))
    const b64s = audit.decodePng(makePng(64, 48, dot64([[1, 10], [2, 20], [1, 20], [0, 9], [3, 20]])))
    const dWc = audit.diffWithinRect(a64s, b64s, custom64)
    const dRc = audit.diffNoiseRegions(a64s, b64s, [custom64])
    ok('e64:自定义矩形 {1,2,10,20} 5 点（3 内 2 外）两引擎一致', Boolean(dWc) && Boolean(dRc) && dWc.diffPixels === 5 && dWc.insidePixels === 3 && dWc.outsidePixels === 2 && dWc.insidePixels === dRc.coveredPixels && dWc.outsidePixels === dRc.outsidePixels && dWc.withinRect === dRc.withinRegions)
    const rgbaA = audit.decodePng(makePng(64, 48, () => [90, 90, 90, 200], { rgba: true }))
    const rgbaB = audit.decodePng(makePng(64, 48, (x, y) => (x === 1 && y === 10 ? [1, 2, 3, 250] : [90, 90, 90, 200]), { rgba: true }))
    const dWr = audit.diffWithinRect(rgbaA, rgbaB, custom64)
    ok('e64:RGBA 4 通道两引擎一致（1 px 命中）', Boolean(dWr) && dWr.diffPixels === 1 && dWr.insidePixels === 1 && dWr.withinRect === true && audit.diffNoiseRegions(rgbaA, rgbaB, [custom64]).coveredPixels === 1)

    const src64 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const i64 = src64.indexOf('function diffWithinRect')
    const seg64 = i64 >= 0 ? src64.slice(i64, src64.indexOf('\n}', i64) + 2) : ''
    ok('e64:diffWithinRect 体已委托 diffNoiseRegions（单一逐像素引擎）', seg64.indexOf('diffNoiseRegions(') >= 0 && seg64.indexOf('for (let y = 0; y < height; y++)') < 0)
    ok('e64:usage 含 E64 口径且顺序在 E63 之后 E44 之前', src64.indexOf('口径（E64 状态条矩形并入区域引擎）') >= 0 && src64.indexOf('口径（E63 状态条矩形掩膜退化可见性）') < src64.indexOf('口径（E64 状态条矩形并入区域引擎）') && src64.indexOf('口径（E64 状态条矩形并入区域引擎）') < src64.indexOf('口径（E44 窗口几何探针）'))
    const md64 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e64:Markdown 诚实口径含 E64 并入区域引擎整行', md64.indexOf('状态条矩形判定并入区域引擎（E64）') >= 0 && md64.indexOf('resolveStatusBarRegion') >= 0)
  }

  /* --- 21.14 E65 区域引擎共用方登记（REGION_ENGINE_CONSUMERS + 共用方注记 + usage/§八） --- */
  {
    const src65 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    const reg65 = audit.REGION_ENGINE_CONSUMERS
    ok('e65:导出 REGION_ENGINE_CONSUMERS 且被冻结', Boolean(reg65) && typeof reg65 === 'object' && Object.isFrozen(reg65))
    ok('e65:登记顶层引擎恰为 resolveNoiseRegion / diffNoiseRegions', Object.keys(reg65 || {}).sort().join(',') === 'diffNoiseRegions,resolveNoiseRegion')
    const rr65 = (reg65 && reg65.resolveNoiseRegion) || []
    const rd65 = (reg65 && reg65.diffNoiseRegions) || []
    ok('e65:resolveNoiseRegion 共用方 = resolveNoiseRegions + resolveStatusBarRegion', rr65.length === 2 && rr65[0].consumer === 'resolveNoiseRegions' && rr65[0].mask === 'known-noise-region' && rr65[0].since === 'E60' && rr65[1].consumer === 'resolveStatusBarRegion' && rr65[1].mask === 'status-bar-rect' && rr65[1].since === 'E64')
    ok('e65:diffNoiseRegions 共用方 = classifyNoiseRegions + diffWithinRect', rd65.length === 2 && rd65[0].consumer === 'classifyNoiseRegions' && rd65[0].mask === 'known-noise-region' && rd65[0].since === 'E61' && rd65[1].consumer === 'diffWithinRect' && rd65[1].mask === 'status-bar-rect' && rd65[1].since === 'E64')
    ok('e65:登记项均冻结', rr65.length === 2 && rd65.length === 2 && rr65.every((x) => Object.isFrozen(x)) && rd65.every((x) => Object.isFrozen(x)))
    const jr65 = src65.indexOf('/* E65：区域引擎共用方登记')
    const jrn65 = src65.indexOf('function resolveNoiseRegion(')
    const jdn65 = src65.indexOf('function diffNoiseRegions(')
    ok('e65:源内共用方登记块位于 resolveNoiseRegion 之前', jr65 >= 0 && jr65 < jrn65)
    ok('e65:resolveNoiseRegion 注记标明两共用方', src65.indexOf(' * 共用方（E65）：resolveNoiseRegions') >= 0 && src65.slice(src65.indexOf(' * 共用方（E65）：resolveNoiseRegions'), jrn65).indexOf('resolveStatusBarRegion') >= 0)
    ok('e65:diffNoiseRegions 注记标明两共用方', src65.indexOf(' * 共用方（E65）：classifyNoiseRegions') >= 0 && src65.slice(src65.indexOf(' * 共用方（E65）：classifyNoiseRegions'), jdn65).indexOf('diffWithinRect') >= 0)
    const nCallR65 = (src65.split('resolveNoiseRegion(').length - 1) - 1
    const nCallD65 = (src65.split('diffNoiseRegions(').length - 1) - 1
    ok('e65:resolveNoiseRegion 真实调用点数 == 登记共用方数（2）', nCallR65 === 2 && rr65.length === nCallR65)
    ok('e65:diffNoiseRegions 真实调用点数 == 登记共用方数（2）', nCallD65 === 2 && rd65.length === nCallD65)
    ok('e65:登记共用方名均出现在源内调用位置', rr65.length === 2 && rd65.length === 2 && rr65.every((x) => src65.indexOf(x.consumer + '(') >= 0) && rd65.every((x) => src65.indexOf(x.consumer + '(') >= 0))
    ok('e65:usage 含 E65 口径且顺序在 E64 之后 E44 之前', src65.indexOf('口径（E65 区域引擎共用方）') >= 0 && src65.indexOf('口径（E64 状态条矩形并入区域引擎）') < src65.indexOf('口径（E65 区域引擎共用方）') && src65.indexOf('口径（E65 区域引擎共用方）') < src65.indexOf('口径（E44 窗口几何探针）'))
    ok('e65:usage 含关系图与登记常量名', src65.includes('关系图：resolveStatusBarRegion') && src65.includes('REGION_ENGINE_CONSUMERS 登记共用关系'))
    const md65 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e65:Markdown 诚实口径含 E65 共用方整行', md65.indexOf('区域引擎共用方登记（E65）') >= 0 && md65.indexOf('REGION_ENGINE_CONSUMERS') >= 0)
  }

  /* --- 21.15 E66 区域引擎调用点守卫（auditRegionEngineCallers：调用点所在函数必须已登记） --- */
  {
    const src66 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
    ok('e66:导出 auditRegionEngineCallers 且为函数', typeof audit.auditRegionEngineCallers === 'function')
    const r66 = audit.auditRegionEngineCallers ? audit.auditRegionEngineCallers(src66) : {}
    ok('e66:真实源码扫描 ok=true（无未登记调用点、无漏调登记）', r66.ok === true && Array.isArray(r66.unregistered) && r66.unregistered.length === 0 && r66.missing.length === 0)
    ok('e66:真实源码 resolveNoiseRegion 调用方 = resolveNoiseRegions + resolveStatusBarRegion', ((r66.callers || {}).resolveNoiseRegion || []).slice().sort().join(',') === 'resolveNoiseRegions,resolveStatusBarRegion')
    ok('e66:真实源码 diffNoiseRegions 调用方 = classifyNoiseRegions + diffWithinRect', ((r66.callers || {}).diffNoiseRegions || []).slice().sort().join(',') === 'classifyNoiseRegions,diffWithinRect')
    const okSrc66 = ['function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }', 'function resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }', 'function classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }', 'function diffWithinRect(a, b) { return diffNoiseRegions(a, b, []) }'].join('\n')
    const rOk66 = audit.auditRegionEngineCallers ? audit.auditRegionEngineCallers(okSrc66) : {}
    ok('e66:合成源码（四个已登记调用方）⇒ ok=true', rOk66.ok === true && rOk66.unregistered.length === 0 && rOk66.missing.length === 0)
    const badSrc66 = okSrc66 + '\nfunction sneakyCaller(a, b) {\n  return diffNoiseRegions(a, b, [])\n}'
    const rBad66 = audit.auditRegionEngineCallers ? audit.auditRegionEngineCallers(badSrc66) : {}
    ok('e66:合成源码 + 未登记调用方 ⇒ ok=false 且 unregistered 指认 sneakyCaller', rBad66.ok === false && rBad66.unregistered.length === 1 && rBad66.unregistered[0].engine === 'diffNoiseRegions' && rBad66.unregistered[0].fn === 'sneakyCaller' && typeof rBad66.unregistered[0].line === 'number')
    const badSrc66b = ['function resolveNoiseRegions(r, g) { return resolveNoiseRegion(r, g) }', 'function resolveStatusBarRegion(g) { return resolveNoiseRegion({}, g) }', 'function classifyNoiseRegions(a, b) { return diffNoiseRegions(a, b, []) }'].join('\n')
    const rMiss66 = audit.auditRegionEngineCallers ? audit.auditRegionEngineCallers(badSrc66b) : {}
    ok('e66:缺失登记调用方 ⇒ ok=false 且 missing 列出 diffWithinRect', rMiss66.ok === false && rMiss66.missing.length === 1 && rMiss66.missing[0].engine === 'diffNoiseRegions' && rMiss66.missing[0].consumer === 'diffWithinRect')
    const defOnly66 = 'function diffNoiseRegions(a, b, r) { return null }\n' + okSrc66
    const rDef66 = audit.auditRegionEngineCallers ? audit.auditRegionEngineCallers(defOnly66) : {}
    ok('e66:定义行不计入调用点（自身定义不算未登记）', rDef66.ok === true && rDef66.unregistered.length === 0)
    const cmtSrc66 = okSrc66 + '\nfunction reader() {\n  // diffNoiseRegions(a, b, [])\n  /* resolveNoiseRegion(x) */\n  return 1\n}'
    const rCmt66 = audit.auditRegionEngineCallers ? audit.auditRegionEngineCallers(cmtSrc66) : {}
    ok('e66:注释行（// 与 /*）不计入调用点', rCmt66.ok === true && rCmt66.unregistered.length === 0)
    const topSrc66 = okSrc66 + '\nconst x66 = diffNoiseRegions(null, null, [])'
    const rTop66 = audit.auditRegionEngineCallers ? audit.auditRegionEngineCallers(topSrc66) : {}
    ok('e66:顶层（函数外）调用 ⇒ unregistered 记 (top-level)', rTop66.ok === false && rTop66.unregistered.length === 1 && rTop66.unregistered[0].fn === '(top-level)')
    const rNull66 = audit.auditRegionEngineCallers ? audit.auditRegionEngineCallers(null) : null
    ok('e66:null / 空源码安全（不抛异常，全部登记项记 missing）', Boolean(rNull66) && rNull66.ok === false && rNull66.missing.length === 4 && rNull66.unregistered.length === 0)
    ok('e66:usage 含 E66 口径且顺序在 E65 之后 E44 之前', src66.indexOf('口径（E66 区域引擎调用点守卫）') >= 0 && src66.indexOf('口径（E65 区域引擎共用方）') < src66.indexOf('口径（E66 区域引擎调用点守卫）') && src66.indexOf('口径（E66 区域引擎调用点守卫）') < src66.indexOf('口径（E44 窗口几何探针）'))
    const md66 = audit.renderMarkdown({ ok: true, gates: [], problems: [] })
    ok('e66:Markdown 诚实口径含 E66 调用点守卫整行', md66.indexOf('区域引擎调用点守卫（E66）') >= 0 && md66.indexOf('auditRegionEngineCallers') >= 0)
  }

  fs.rmSync(tmp, { recursive: true, force: true })
}

/* ================= 22. E112 覆盖路径期望 PNG 口径（整数覆盖视口 × DPR · round） ================= */
{
  /* E111 实测（2520×1363）：inner 1440×779 · vv 1440×779.4285888671875 · dpr 1.75
     ⇒ 旧口径 round(vv×dpr) = 2520×1364，而真实 PNG = round(779×1.75) = 2520×1363 ⇒ 差 1 px。 */
  const ovrProbe = {
    inner: { w: 1440, h: 779 },
    outer: { w: 2195, h: 1235 },
    dpr: 1.75,
    screen: { w: 2195, h: 1235, aw: 2195, ah: 1235, al: 0, at: 0 },
    visualViewport: { w: 1440, h: 779.4285888671875, scale: 1 },
    ua: 'ecclaw/0.2.0 Chrome/156.0.8078.75 Electron/45.2.1'
  }
  const src112 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')

  const withOv = audit.summarizeGeometryProbe(ovrProbe, { w: 2520, h: 1363 }, { overrideViewport: { w: 1440, h: 779 } })
  ok('e112:覆盖路径期望 PNG = round(覆盖视口 × DPR) = 2520×1363', Boolean(withOv) && withOv.expectedPng.w === 2520 && withOv.expectedPng.h === 1363)
  ok('e112:覆盖路径实测 PNG 与期望一致 ⇒ pngMatch=true', Boolean(withOv) && withOv.pngMatch === true)
  ok('e112:期望值来源标为 override-viewport', Boolean(withOv) && withOv.expectedPngSource === 'override-viewport')
  ok('e112:覆盖路径文案写明「覆盖视口 CSS × DPR · round」', Boolean(withOv) && withOv.explanation.indexOf('覆盖视口 CSS × DPR · round') >= 0)

  const noOv = audit.summarizeGeometryProbe(ovrProbe, { w: 2520, h: 1363 })
  ok('e112:不给覆盖视口 ⇒ 沿用 E44 旧口径 round(vv × DPR) = 2520×1364', Boolean(noOv) && noOv.expectedPng.w === 2520 && noOv.expectedPng.h === 1364)
  ok('e112:旧口径下期望值来源标为 visual-viewport', Boolean(noOv) && noOv.expectedPngSource === 'visual-viewport')
  ok('e112:旧口径下 pngMatch 仍为 false（口径未变时不掩盖差异）', Boolean(noOv) && noOv.pngMatch === false)

  const noVv112 = audit.summarizeGeometryProbe(
    { inner: { w: 1441, h: 775 }, dpr: 1.75, screen: { w: 1463, h: 823, aw: 1463, ah: 775 } },
    { w: 2522, h: 1357 }
  )
  ok('e112:无 visualViewport 且无覆盖 ⇒ 退回 ceil(inner × DPR) 且来源标 inner-ceil', Boolean(noVv112) && noVv112.expectedPng.w === 2522 && noVv112.expectedPng.h === 1357 && noVv112.expectedPngSource === 'inner-ceil')

  /* collectGeometryProbes：分组报告带 viewportOverride（exact）时按覆盖视口推导 */
  const ovrReport112 = {
    clean: {
      shots: [{ skipped: false, width: 2520, height: 1363 }],
      viewportOverride: { exact: true, viewport: { w: 1440, h: 779 }, preOverrideScreen: { aw: 2195, ah: 1187 } },
      geometryProbes: [{ label: 'before', at: '2026-12-30T00:00:00.000Z', probe: ovrProbe }]
    }
  }
  const g112 = audit.collectGeometryProbes(ovrReport112)
  ok('e112:collectGeometryProbes 覆盖路径期望 PNG 2520×1363 且 pngMatch=true', g112.length === 1 && g112[0].expectedPng.w === 2520 && g112[0].expectedPng.h === 1363 && g112[0].pngMatch === true)
  ok('e112:collectGeometryProbes 覆盖路径来源标为 override-viewport', g112.length === 1 && g112[0].expectedPngSource === 'override-viewport')

  /* 未命中（exact=false）的覆盖 ⇒ 不套用覆盖视口口径，回退旧口径 */
  const notExact112 = {
    clean: {
      shots: [{ skipped: false, width: 2520, height: 1363 }],
      viewportOverride: { exact: false, viewport: { w: 1440, h: 779 } },
      geometryProbes: [{ label: 'before', at: '2026-12-30T00:00:00.000Z', probe: ovrProbe }]
    }
  }
  const gNot112 = audit.collectGeometryProbes(notExact112)
  ok('e112:覆盖未命中（exact=false）⇒ 回退旧口径 2520×1364', gNot112.length === 1 && gNot112[0].expectedPng.h === 1364 && gNot112[0].expectedPngSource === 'visual-viewport')

  /* 物理窗口路径口径不变（E44 夹住场景 1441×775 ⇒ 2522×1357） */
  const phys112 = {
    inner: { w: 1441, h: 775 },
    dpr: 1.75,
    screen: { w: 1463, h: 823, aw: 1463, ah: 775, al: 0, at: 0 },
    visualViewport: { w: 1441.1428, h: 775.4286, scale: 1 }
  }
  const p112 = audit.summarizeGeometryProbe(phys112, { w: 2522, h: 1357 })
  ok('e112:物理窗口路径口径不变 ⇒ 2522×1357 且 pngMatch=true', Boolean(p112) && p112.expectedPng.w === 2522 && p112.expectedPng.h === 1357 && p112.pngMatch === true)
  ok('e112:物理窗口路径来源标为 visual-viewport', Boolean(p112) && p112.expectedPngSource === 'visual-viewport')

  ok('e112:expectedPngFromInner 口径不变（ceil，仍是 E44 物理窗口路径真值）', Boolean(withOv) && withOv.expectedPngFromInner.w === 2520 && withOv.expectedPngFromInner.h === 1364)
  ok('e112:stdout 摘要带 expectedPngSource 字段', src112.indexOf('expectedPngSource: p.expectedPngSource || null') >= 0)
  ok('e112:usage 含 E112 口径且顺序在 E44 之前', src112.indexOf('口径（E112 覆盖路径期望 PNG）') >= 0 && src112.indexOf('口径（E112 覆盖路径期望 PNG）') < src112.indexOf('口径（E44 窗口几何探针）'))
  ok('e112:诚实口径清单含 E112 覆盖路径期望 PNG 整行', src112.indexOf('覆盖路径期望 PNG 口径（E112）') >= 0 && src112.indexOf('expectedPngSource') >= 0)
  ok('e112:导出数仍为 63（未新增导出）', Object.keys(audit).length === 63)
}

console.log(failures.length ? failures.map((f) => 'FAIL ' + f).join('\n') : '')
console.log('PASS=' + pass + ' FAIL=' + fail)
process.exit(fail ? 1 : 0)

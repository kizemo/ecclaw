#!/usr/bin/env node
/**
 * l1-record-run 自测（E79 新增）
 *
 * 纯 node、零依赖、**不起 Electron、不碰业务目录**：
 * 每组用例在 `C:\Temp\ecclaw-verify\l1-record-run-selftest\` 里造自己的夹具
 * （合成 summary、合成 scope、合成登记表），跑一次 tools/l1-record-run.cjs，
 * 断言「解析结果 + 校验判定 + 只追加写盘」。
 *
 * 组表（T1-T8）：
 *   T1  summary 解析（套件行 / 尾部额外字段 / 统计行不算套件）
 *   T2  summary 变体（缺 PASS/FAIL、缺 SKIP、rc/class 变体）
 *   T3  scope 解析与「是不是全量轮」校验（定向轮 / 未跑全 / 套件数不符）
 *   T4  appendRun 只追加 + 递增约束 + 重复拒绝 + 字段校验
 *   T5  CLI 端到端（合成仓：成功追加 / --dry-run 不写盘 / 定向轮拒绝不改文件）
 *   T6  写盘后历史条目逐字不变（只追加的硬证据）
 *
 * 跑法：node tools/l1-record-run-selftest.cjs
 * 退出码：0 全过 / 1 有失败。
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { execFileSync } = require('node:child_process')

const TOOL = path.join(__dirname, 'l1-record-run.cjs')
const ROOT = (() => {
  const prefer = 'C:/Temp/ecclaw-verify/l1-record-run-selftest'
  try {
    fs.mkdirSync(prefer, { recursive: true })
    return prefer
  } catch {
    return path.join(os.tmpdir(), 'ecclaw-l1-record-run-selftest')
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

const fresh = (group) => {
  const dir = path.join(ROOT, group)
  try {
    fs.rmSync(dir, { recursive: true, force: true })
  } catch { /* 目录不存在或被占用：继续往下写 */ }
  fs.mkdirSync(dir, { recursive: true })
  return dir
}

const writeFile = (p, content) => {
  fs.mkdirSync(path.dirname(p), { recursive: true })
  fs.writeFileSync(p, content, 'utf8')
  return p
}

const REGISTRY_BASE = {
  schema: 'ecclaw/l1-full-runs@1',
  note: 'L1 全量实跑登记表（只追加，不改历史行）',
  runs: [
    { stage: 'E31', stage_ordinal: 252, date: '2026-12-25', suites: 122, pass: 3935, fail: 5, skip: 5, summary: 'C:/Temp/ecclaw-verify/runs/2026-12-25T03-14-57-529Z-419572/gui-summary.txt' },
    { stage: 'E77', stage_ordinal: 298, date: '2026-12-28', suites: 122, pass: 3969, fail: 0, skip: 5, summary: 'C:/Temp/ecclaw-verify/runs/2026-12-28T02-41-13-909Z-56844/gui-summary.txt' }
  ]
}

const SUMMARY_OK = [
  'phase100-e2e.cjs: PASS=21 FAIL=0 SKIP=0',
  'phase96-e2e.cjs: PASS=59 FAIL=0 SKIP=2',
  'scope-e2e.cjs: PASS=15 FAIL=0 SKIP=0 phases=p1,p2,p3',
  '=== ZERO: 0 个零断言套件 ===',
  '=== 缺段: 0 个套件阶段未跑全 ===',
  '=== 豁免: 0 个套件 rc≠0 但不计红 ===',
  '=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ==='
].join('\n')

const SCOPE_FULL = {
  round_id: '2026-12-28T02-41-13-909Z-56844',
  picked: [],
  only: '',
  selected: ['a', 'b', 'c'],
  ran: ['a', 'b', 'c']
}

console.log('l1-record-run 自测（E79）')
console.log(`夹具根目录：${ROOT}\n`)

const L1 = require(TOOL)

/* ---------------- T1 summary 解析 ---------------- */
console.log('[T1] summary 解析')
const s1 = L1.parseSummary(SUMMARY_OK)
check('T1', '套件数 = 3（统计行不算套件）', s1.suites === 3, `实得 ${s1.suites}`)
check('T1', 'PASS 合计 = 95', s1.pass === 95, `实得 ${s1.pass}`)
check('T1', 'FAIL 合计 = 0', s1.fail === 0, `实得 ${s1.fail}`)
check('T1', 'SKIP 合计 = 2', s1.skip === 2, `实得 ${s1.skip}`)
check('T1', '尾部额外字段不影响解析', s1.suiteNames.includes('scope-e2e.cjs'), JSON.stringify(s1.suiteNames))
check('T1', '统计行不进套件名清单', !s1.suiteNames.some((n) => n.startsWith('===')), JSON.stringify(s1.suiteNames))

/* ---------------- T2 summary 变体 ---------------- */
console.log('[T2] summary 变体')
const s2 = L1.parseSummary([
  'a-e2e.cjs: PASS=3 FAIL=1 SKIP=0 rc=1 class=FAIL',
  'b-e2e.cjs: PASS=5 FAIL=0',
  'c-e2e.cjs: rc=1 RC_FAIL=1 class=TRUE_RED',
  'd-e2e.cjs: PASS=2 FAIL=0 SKIP=1'
].join('\n'))
check('T2', '4 行里 3 行计数齐全（缺 PASS/FAIL 的记 missingCounts）', s2.suites === 3, `实得 ${s2.suites}`)
check('T2', '缺 PASS/FAIL 的行被点名', s2.missingCounts.length === 1 && s2.missingCounts.includes('c-e2e.cjs'), JSON.stringify(s2.missingCounts))
check('T2', '缺 SKIP 记 missingSkip 且按 0 计', s2.missingSkip === 1 && s2.skip === 1, `missingSkip=${s2.missingSkip} skip=${s2.skip}`)
check('T2', 'class=FAIL 的行记为有红', s2.redSuites === 1, `实得 ${s2.redSuites}`)
check('T2', 'PASS 合计只算解出计数的行（3+5+2=10）', s2.pass === 10, `实得 ${s2.pass}`)
const s2b = L1.parseSummary('')
check('T2', '空 summary ⇒ 0 套', s2b.suites === 0)

/* ---------------- T3 scope 与全量性校验 ---------------- */
console.log('[T3] scope 解析与全量性校验')
const sc = L1.parseScope(JSON.stringify(SCOPE_FULL))
check('T3', 'scope 字段解析正确', sc.picked === 0 && sc.only === '' && sc.selected === 3 && sc.ran === 3, JSON.stringify({ p: sc.picked, o: sc.only, s: sc.selected, r: sc.ran }))
const v3 = L1.validateRound({ summary: s1, scope: sc, allowTargeted: false, allowMismatch: false })
check('T3', '全量轮 + 计数齐全 ⇒ 通过', v3.ok === true, JSON.stringify(v3.reasons))
const v3b = L1.validateRound({ summary: s1, scope: L1.parseScope(JSON.stringify({ picked: ['a'], only: 'phase96', selected: ['a'], ran: ['a'] })), allowTargeted: false, allowMismatch: false })
check('T3', '定向轮 ⇒ 拒绝', v3b.ok === false && v3b.reasons.some((r) => r.includes('定向轮')), JSON.stringify(v3b.reasons))
const v3c = L1.validateRound({ summary: s1, scope: L1.parseScope(JSON.stringify({ picked: [], only: '', selected: ['a', 'b'], ran: ['a'] })), allowTargeted: false, allowMismatch: false })
check('T3', 'selected≠ran ⇒ 拒绝', v3c.ok === false && v3c.reasons.some((r) => r.includes('不一致')), JSON.stringify(v3c.reasons))
const v3d = L1.validateRound({ summary: s1, scope: L1.parseScope(JSON.stringify({ picked: [], only: '', selected: ['a', 'b', 'c', 'd'], ran: ['a', 'b', 'c', 'd'] })), allowTargeted: false, allowMismatch: false })
check('T3', 'ran 套件数与 summary 不一致 ⇒ 拒绝', v3d.ok === false && v3d.reasons.some((r) => r.includes('summary')), JSON.stringify(v3d.reasons))
const v3e = L1.validateRound({ summary: s1, scope: L1.parseScope(JSON.stringify({ picked: [], only: '', selected: ['a', 'b', 'c', 'd'], ran: ['a', 'b', 'c', 'd'] })), allowTargeted: false, allowMismatch: true })
check('T3', '--allow-mismatch ⇒ 放行', v3e.ok === true, JSON.stringify(v3e.reasons))
const v3f = L1.validateRound({ summary: s1, scope: null, allowTargeted: false, allowMismatch: false })
check('T3', '无 scope ⇒ 通过但留备注', v3f.ok === true && v3f.notes.some((n) => n.includes('未能验证')), JSON.stringify(v3f))
const v3g = L1.validateRound({ summary: s2, scope: sc, allowTargeted: false, allowMismatch: false })
check('T3', '有套件缺计数 ⇒ 拒绝', v3g.ok === false && v3g.reasons.some((r) => r.includes('缺 PASS/FAIL')), JSON.stringify(v3g.reasons))

/* ---------------- T4 appendRun ---------------- */
console.log('[T4] appendRun 只追加 + 约束')
const before = JSON.stringify(REGISTRY_BASE)
const next4 = L1.appendRun(REGISTRY_BASE, { stage: 'E79', stage_ordinal: 300, date: '2026-12-28', suites: 3, pass: 95, fail: 0, skip: 2, summary: 'C:/Temp/x/gui-summary.txt' })
check('T4', '追加后条目数 = 3', next4.runs.length === 3)
check('T4', '历史条目逐字不变', JSON.stringify(next4.runs.slice(0, 2)) === JSON.stringify(REGISTRY_BASE.runs))
check('T4', '原对象未被就地修改', JSON.stringify(REGISTRY_BASE) === before)
check('T4', '新条目在末尾', next4.runs[2].stage === 'E79' && next4.runs[2].stage_ordinal === 300)
const expectThrow = (fn) => {
  try {
    fn()
    return null
  } catch (err) {
    return err.message
  }
}
check('T4', 'stage_ordinal 不递增 ⇒ 拒绝', !!expectThrow(() => L1.appendRun(REGISTRY_BASE, { stage: 'E78', stage_ordinal: 298, date: '2026-12-28', suites: 1, pass: 1, fail: 0, skip: 0 })))
check('T4', 'stage_ordinal 更小 ⇒ 拒绝', !!expectThrow(() => L1.appendRun(REGISTRY_BASE, { stage: 'E50', stage_ordinal: 100, date: '2026-12-28', suites: 1, pass: 1, fail: 0, skip: 0 })))
check('T4', '重复 stage ⇒ 拒绝', !!expectThrow(() => L1.appendRun(REGISTRY_BASE, { stage: 'E77', stage_ordinal: 300, date: '2026-12-28', suites: 1, pass: 1, fail: 0, skip: 0 })))
check('T4', 'stage_ordinal 非整数 ⇒ 拒绝', !!expectThrow(() => L1.appendRun(REGISTRY_BASE, { stage: 'E79', stage_ordinal: 1.5, date: '2026-12-28', suites: 1, pass: 1, fail: 0, skip: 0 })))
check('T4', 'date 格式错 ⇒ 拒绝', !!expectThrow(() => L1.appendRun(REGISTRY_BASE, { stage: 'E79', stage_ordinal: 300, date: '2026/12/28', suites: 1, pass: 1, fail: 0, skip: 0 })))
check('T4', '登记表缺 runs 数组 ⇒ 拒绝', !!expectThrow(() => L1.appendRun({ note: 'x' }, { stage: 'E79', stage_ordinal: 300, date: '2026-12-28', suites: 1, pass: 1, fail: 0, skip: 0 })))

/* ---------------- T5 CLI 端到端 ---------------- */
console.log('[T5] CLI 端到端')
const cliDir = fresh('T5')
const regPath = writeFile(path.join(cliDir, 'docs', 'relay', 'l1-full-runs.json'), JSON.stringify(REGISTRY_BASE, null, 2) + '\n')
const sumPath = writeFile(path.join(cliDir, 'gui-summary.txt'), SUMMARY_OK)
const scopePath = writeFile(path.join(cliDir, 'gui-run-scope.json'), JSON.stringify(SCOPE_FULL))
const jsonOut = path.join(cliDir, 'out.json')
const runCli = (extra) => {
  const args = [TOOL, `--summary=${sumPath}`, '--stage=E79', '--stage-ordinal=300', `--registry=${regPath}`, `--json=${jsonOut}`].concat(extra)
  try {
    const out = execFileSync(process.execPath, args, { encoding: 'utf8' })
    return { code: 0, out }
  } catch (err) {
    return { code: typeof err.status === 'number' ? err.status : 1, out: String(err.stdout || ''), err: String(err.stderr || '') }
  }
}
const dry = runCli(['--scope=' + scopePath, '--dry-run'])
check('T5', '--dry-run 退出码 0', dry.code === 0, dry.err || dry.out.slice(0, 200))
check('T5', '--dry-run 不写盘（仍是 2 条）', JSON.parse(fs.readFileSync(regPath, 'utf8')).runs.length === 2)
const okRun = runCli(['--scope=' + scopePath])
check('T5', '正常登记退出码 0', okRun.code === 0, okRun.err || okRun.out.slice(0, 300))
const regAfter = JSON.parse(fs.readFileSync(regPath, 'utf8'))
check('T5', '登记后 3 条', regAfter.runs.length === 3, `实得 ${regAfter.runs.length}`)
check('T5', '新条目计数与 summary 一致', regAfter.runs[2].suites === 3 && regAfter.runs[2].pass === 95 && regAfter.runs[2].skip === 2, JSON.stringify(regAfter.runs[2]))
check('T5', 'JSON 落盘含 recorded=true', JSON.parse(fs.readFileSync(jsonOut, 'utf8')).recorded === true)
const dup = runCli(['--scope=' + scopePath])
check('T5', '重复登记（ordinal 不递增）⇒ 非 0 退出码', dup.code !== 0, `code=${dup.code}`)
check('T5', '重复登记不改文件（仍 3 条）', JSON.parse(fs.readFileSync(regPath, 'utf8')).runs.length === 3)
// 定向轮：换一份 scope
const targetedScope = writeFile(path.join(cliDir, 'targeted-scope.json'), JSON.stringify({ picked: ['phase96'], only: 'phase96', selected: ['phase96'], ran: ['phase96'] }))
const dir2 = fresh('T5b')
const reg2 = writeFile(path.join(dir2, 'docs', 'relay', 'l1-full-runs.json'), JSON.stringify(REGISTRY_BASE, null, 2) + '\n')
const sum2 = writeFile(path.join(dir2, 'gui-summary.txt'), SUMMARY_OK)
const t2 = (() => {
  const args = [TOOL, `--summary=${sum2}`, '--stage=E79', '--stage-ordinal=300', `--registry=${reg2}`, `--scope=${targetedScope}`]
  try {
    execFileSync(process.execPath, args, { encoding: 'utf8' })
    return { code: 0 }
  } catch (err) {
    return { code: typeof err.status === 'number' ? err.status : 1, err: String(err.stderr || '') }
  }
})()
check('T5', '定向轮 ⇒ 非 0 退出码', t2.code !== 0, `code=${t2.code}`)
check('T5', '定向轮不改登记表（仍 2 条）', JSON.parse(fs.readFileSync(reg2, 'utf8')).runs.length === 2)
const miss = (() => {
  const args = [TOOL, `--summary=${sum2}`, '--stage=E79', `--registry=${reg2}`]
  try {
    execFileSync(process.execPath, args, { encoding: 'utf8' })
    return { code: 0 }
  } catch (err) {
    return { code: typeof err.status === 'number' ? err.status : 1 }
  }
})()
check('T5', '缺 --stage-ordinal ⇒ 非 0 退出码', miss.code !== 0, `code=${miss.code}`)
check('T5', '缺 --stage-ordinal ⇒ 不改登记表', JSON.parse(fs.readFileSync(reg2, 'utf8')).runs.length === 2, `实得 ${JSON.parse(fs.readFileSync(reg2, 'utf8')).runs.length}`)

/* ---------------- T6 只追加硬证据 ---------------- */
console.log('[T6] 写盘后历史条目逐字不变')
const rawAfter = fs.readFileSync(regPath, 'utf8')
const rawBefore = JSON.stringify(REGISTRY_BASE, null, 2) + '\n'
check('T6', '写盘后以原登记表内容开头（历史逐字保留）', rawAfter.startsWith(rawBefore.trimEnd().split('\n').slice(0, 3).join('\n')), rawAfter.slice(0, 120))
check('T6', '写盘后原两条条目仍逐字相等', JSON.stringify(regAfter.runs.slice(0, 2)) === JSON.stringify(REGISTRY_BASE.runs))
check('T6', '写盘后 JSON 合法且可再解析', (() => { try { JSON.parse(rawAfter); return true } catch { return false } })())
check('T6', '无残留临时文件', !fs.existsSync(`${regPath}.tmp`))

/* ---------------- T7 共享解析模块（E82 口径合并） ---------------- */
console.log('[T7] 共享解析模块（E82 口径合并）')
const SH = require(path.join(__dirname, 'lib', 'gui-summary.cjs'))
check('T7', '共享模块导出齐全（summarize / parseSuiteRows / STAT_LINE_RE）', typeof SH.summarize === 'function' && typeof SH.parseSuiteRows === 'function' && !!SH.STAT_LINE_RE)
const sh7 = SH.summarize(SUMMARY_OK)
check('T7', '共享模块套件数与登记侧一致（3）', sh7.suites === 3, `实得 ${sh7.suites}`)
check('T7', '共享模块 PASS 合计与登记侧一致（95）', sh7.pass === 95, `实得 ${sh7.pass}`)
check('T7', '共享模块 SKIP 合计与登记侧一致（2）', sh7.skip === 2, `实得 ${sh7.skip}`)
check('T7', '登记侧 parseSummary 仍返回 8 个字段（老形状逐字不变）', Object.keys(L1.parseSummary(SUMMARY_OK)).length === 8, JSON.stringify(Object.keys(L1.parseSummary(SUMMARY_OK))))
const shRows = SH.parseSuiteRows(['a-e2e.cjs: PASS=3 FAIL=1 SKIP=0 rc=1 class=FAIL', 'b-e2e.cjs: PASS=5 FAIL=0', 'c-e2e.cjs: rc=1 RC_FAIL=1 class=TRUE_RED'].join('\n'))
check('T7', '共享 rows 与登记侧逐套计数一致（3 行里 2 行成套件）', shRows.rows.length === 2 && shRows.rows[0].pass === 3 && shRows.rows[0].fail === 1 && shRows.rows[1].pass === 5, JSON.stringify(shRows.rows))
check('T7', '缺 PASS/FAIL 的行进 missingCounts（不算套件）', shRows.missingCounts.length === 1 && shRows.missingCounts[0] === 'c-e2e.cjs', JSON.stringify(shRows.missingCounts))
check('T7', 'SKIP 缺席在共享 rows 里是三态未知（skip=null / skipKnown=false）', shRows.rows[1].skip === null && shRows.rows[1].skipKnown === false, JSON.stringify(shRows.rows[1]))
check('T7', 'SKIP 缺席在登记侧按 0 计并记 missingSkip（两侧记账差异写在一处）', L1.parseSummary('b-e2e.cjs: PASS=5 FAIL=0\n').skip === 0 && L1.parseSummary('b-e2e.cjs: PASS=5 FAIL=0\n').missingSkip === 1)
check('T7', '共享 byName 是 Map（差分口径按唯一套件名）', sh7.byName instanceof Map && sh7.byName.size === 3)

/* ---------------- 汇总 ---------------- */
console.log('')
console.log(`=== ${passCount} PASS / ${failures.length} FAIL ===`)
if (failures.length) {
  for (const f of failures) console.log(`  FAIL ${f}`)
  process.exitCode = 1
} else {
  console.log('ALL GREEN')
}

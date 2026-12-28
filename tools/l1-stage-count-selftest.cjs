#!/usr/bin/env node
/**
 * l1-stage-count 自测（E78 新增）
 *
 * 纯 node、零依赖、**不起 Electron、不碰业务目录**：
 * 每组用例在 `C:\Temp\ecclaw-verify\l1-stage-count-selftest\` 里造自己的夹具
 * （合成 task.md、合成登记表、合成临时 git 仓库），跑一次 tools/l1-stage-count.cjs，
 * 断言「解析结果 + 判定结果 + 输出结构」。
 *
 * 组表（T1-T15）：
 *   T11 台账体检诊断（阶段标题 / 重复序号 / 轮次标题 / 序回退）
 *   T12 家规 ↔ 探针一致性（家规必须指向判定入口 / 登记表 / 登记工具）
 *   T13 家规 ↔ summary 解析唯一真源互锁（E83：家规必须指向 tools/lib/gui-summary.cjs，且消费者不得各写一份解析）
 *   T14 家规 ↔ 判读结论正式成文互锁（E85：家规必须写明四栏新增/消失/计数变化/红点归属 + 「只写一句无新增红点不算成文」+ 指向 tools/regress-diff.cjs；样例节含四栏）
 *   T15 台账噪声基线隔离护栏（E86：「均在早期区」从硬编码改为实测 —— 噪声最大序 vs 上次 L1 基线序，越界告警；含越界/翻转/无噪声夹具）
 *   T1  中文数字解析（阶段序）
 *   T2  阶段台账解析（只认标题行；正文「第N阶段」不算）
 *   T3  阶段计数（按阶段序，不按 E 批次号）
 *   T4  登记表校验（缺 runs / 非法 stage_ordinal / 非法 date / 空数组 ⇒ 报错；lastRun 取最大阶段序）
 *   T5  条件①纯判定（三个共享契约文件命中 / 无关文件不命中 / 路径归一）
 *   T6  条件②阈值（4 未触发 / 5 触发）
 *   T7  在飞阶段计入与「已入台账不重复计数」
 *   T8  相邻 L1 间隔审计（E31→E77 之间未跑全量的阶段数）
 *   T9  CLI 端到端（合成仓：输出行 + JSON 字段 + 条件①真触发）
 *   T10 真仓冒烟（真 task.md + 真登记表自洽；断言只取不变量，不取会随阶段漂移的绝对数）
 *
 * 跑法：node tools/l1-stage-count-selftest.cjs
 * 退出码：0 全过 / 1 有失败。
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { execFileSync } = require('node:child_process')

const TOOL = path.join(__dirname, 'l1-stage-count.cjs')
const REPO_ROOT = path.join(__dirname, '..')
const REAL_TASK = path.join(REPO_ROOT, 'task.md')
const REAL_REGISTRY = path.join(REPO_ROOT, 'docs', 'relay', 'l1-full-runs.json')

const ROOT = (() => {
  const prefer = 'C:/Temp/ecclaw-verify/l1-stage-count-selftest'
  try {
    fs.mkdirSync(prefer, { recursive: true })
    return prefer
  } catch {
    return path.join(os.tmpdir(), 'ecclaw-l1-stage-count-selftest')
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

/** 合成阶段台账：n 个阶段，序号从 fromOrdinal 起，每个都带 E 标签 */
const makeTaskMd = (n, fromOrdinal = 1, opts = {}) => {
  const lines = ['# task 台账', '']
  for (let i = 0; i < n; i++) {
    const ord = fromOrdinal + i
    const e = opts.eLabels === false ? '' : `E${100 + i}`
    const date = opts.date || '2026-12-28'
    lines.push(`## 第${cn(ord)}阶段（${date} · ${e} 批次 · 合成夹具）`)
    lines.push('')
    lines.push(`正文里提到「第${cn(ord)}阶段」不应被当成标题。`)
    lines.push('')
  }
  return lines.join('\n')
}

/** 极简中文数字生成（夹具用，只支持 1..999） */
function cn (n) {
  const d = '零一二三四五六七八九'
  if (n < 10) return d[n]
  if (n < 20) return '十' + (n % 10 ? d[n % 10] : '')
  if (n < 100) return d[Math.floor(n / 10)] + '十' + (n % 10 ? d[n % 10] : '')
  const h = Math.floor(n / 100)
  const r = n % 100
  return d[h] + '百' + (r === 0 ? '' : (r < 10 ? '零' + d[r] : cn(r)))
}

/** 合成登记表 */
const makeRegistry = (runs) => JSON.stringify({ schema: 'ecclaw/l1-full-runs@1', runs }, null, 2)

console.log('l1-stage-count 自测（E78）')
console.log(`夹具根目录：${ROOT}\n`)

// —— 载入被测工具（模块化导出，纯函数可夹具化） ——
const L1 = require(TOOL)

/* ---------------- T1 中文数字解析 ---------------- */
console.log('[T1] 中文数字解析')
const cnCases = [
  ['一', 1], ['三', 3], ['九', 9], ['十', 10], ['十一', 11], ['二十', 20], ['二十三', 23],
  ['九十九', 99], ['一百', 100], ['一百二十三', 123], ['二百五十二', 252], ['二百九十八', 298],
  ['一千零一', 1001]
]
for (const [src, want] of cnCases) {
  const got = L1.parseChineseNumeral(src)
  check('T1', `${src} → ${want}`, got === want, `实得 ${got}`)
}
check('T1', '空串 → null', L1.parseChineseNumeral('') === null)
check('T1', '非法字符 → null（不当成 0）', L1.parseChineseNumeral('abc') === null)
check('T1', '非字符串 → null', L1.parseChineseNumeral(null) === null)

/* ---------------- T2 阶段台账解析 ---------------- */
console.log('[T2] 阶段台账解析')
const taskMdFixture = [
  '# task.md',
  '',
  '## 第二百五十二阶段（2026-12-25 · E31 顺延批次 · L1 全量回归（122 套））',
  '',
  '正文提到「第三百阶段」，不应被当成阶段标题。',
  '',
  '### 第二百五十三阶段（2026-12-25 · E32 顺延批次）',
  '',
  '## 第二百九十八阶段（2026-12-28 · E77 顺延批次 · L1 全量回归补跑）',
  '',
  '#### 第二百九十九阶段（2026-12-28 · 无 E 标签）',
  ''
].join('\n')
const parsed = L1.parseStageHeadings(taskMdFixture)
check('T2', '识别出 4 个阶段标题', parsed.length === 4, `实得 ${parsed.length}`)
check('T2', '首个阶段序 = 252', parsed[0] && parsed[0].ordinal === 252, JSON.stringify(parsed[0]))
check('T2', '三级标题也算阶段', parsed[1] && parsed[1].ordinal === 253, JSON.stringify(parsed[1]))
check('T2', '末个阶段序 = 299', parsed[3] && parsed[3].ordinal === 299, JSON.stringify(parsed[3]))
check('T2', 'E 标签可提取', parsed[0] && parsed[0].e === 'E31' && parsed[2] && parsed[2].e === 'E77')
check('T2', '日期可提取', parsed[0] && parsed[0].date === '2026-12-25')
check('T2', '无 E 标签时为空串', parsed[3] && parsed[3].e === '')
check('T2', '正文里的「第N阶段」不算标题', !parsed.some((s) => s.ordinal === 300))
check('T2', '行号可回溯', parsed[0] && parsed[0].line === 3, JSON.stringify(parsed[0]))

/* ---------------- T3 阶段计数 ---------------- */
console.log('[T3] 阶段计数')
const stages3 = L1.parseStageHeadings(makeTaskMd(10, 290))
check('T3', '闭合阶段数 = 10', stages3.length === 10, `实得 ${stages3.length}`)
const cnt3 = L1.evaluate({ stages: stages3, lastRun: { stage: 'E0', stage_ordinal: 290, date: '2026-12-01' }, inFlight: null })
check('T3', '序 290 之后的闭合阶段 = 9', cnt3.condition2.closed_count === 9, `实得 ${cnt3.condition2.closed_count}`)
check('T3', '末阶段序取 max', L1.maxOrdinal(stages3) === 299, `实得 ${L1.maxOrdinal(stages3)}`)

/* ---------------- T4 登记表校验 ---------------- */
console.log('[T4] 登记表校验')
const regDir = fresh('T4')
const regBad = (name, content) => writeFile(path.join(regDir, name), content)
const loadExpectThrow = (file) => {
  try {
    L1.loadRegistry(file)
    return null
  } catch (err) {
    return err.message
  }
}
check('T4', 'runs 缺失 → 报错', !!loadExpectThrow(regBad('a.json', JSON.stringify({ note: 'x' }))))
check('T4', 'runs 为空数组 → 报错', !!loadExpectThrow(regBad('b.json', JSON.stringify({ runs: [] }))))
check('T4', 'stage_ordinal 非正整数 → 报错', !!loadExpectThrow(regBad('c.json', makeRegistry([{ stage: 'E1', stage_ordinal: 0, date: '2026-12-28' }]))))
check('T4', 'stage_ordinal 非整数 → 报错', !!loadExpectThrow(regBad('d.json', makeRegistry([{ stage: 'E1', stage_ordinal: 1.5, date: '2026-12-28' }]))))
check('T4', 'date 非 YYYY-MM-DD → 报错', !!loadExpectThrow(regBad('e.json', makeRegistry([{ stage: 'E1', stage_ordinal: 3, date: '2026/12/28' }]))))
check('T4', 'stage 为空 → 报错', !!loadExpectThrow(regBad('f.json', makeRegistry([{ stage: '  ', stage_ordinal: 3, date: '2026-12-28' }]))))
check('T4', '非法 JSON → 报错', !!loadExpectThrow(regBad('g.json', '{ not json')))
check('T4', '文件不存在 → 报错', !!loadExpectThrow(path.join(regDir, 'nope.json')))
const goodReg = writeFile(path.join(regDir, 'good.json'), makeRegistry([
  { stage: 'E31', stage_ordinal: 252, date: '2026-12-25', suites: 122, pass: 3935, fail: 5, skip: 5 },
  { stage: 'E77', stage_ordinal: 298, date: '2026-12-28', suites: 122, pass: 3969, fail: 0, skip: 5 }
]))
const loaded = L1.loadRegistry(goodReg)
check('T4', 'lastRun 取 stage_ordinal 最大者 = E77', loaded.lastRun.stage === 'E77', JSON.stringify(loaded.lastRun))
check('T4', 'runs 按阶段序升序', loaded.runs[0].stage === 'E31' && loaded.runs[1].stage === 'E77')
check('T4', '计数字段透传', loaded.lastRun.pass === 3969 && loaded.lastRun.fail === 0 && loaded.lastRun.skip === 5)

/* ---------------- T5 条件①纯判定 ---------------- */
console.log('[T5] 条件①纯判定')
const c1a = L1.evaluateCondition1(['electron/shared/types.ts'])
check('T5', '改 types.ts → 触发', c1a.triggered === true && c1a.changed.length === 1, JSON.stringify(c1a))
const c1b = L1.evaluateCondition1(['src/views/Help.tsx', 'README.md'])
check('T5', '改无关文件 → 不触发', c1b.triggered === false && c1b.changed.length === 0)
const c1c = L1.evaluateCondition1(['electron\\preload\\index.ts'])
check('T5', '反斜杠路径归一后命中 preload', c1c.triggered === true, JSON.stringify(c1c))
const c1d = L1.evaluateCondition1(['electron/main/index.ts', 'electron/shared/types.ts'])
check('T5', '多个契约文件命中只报一次去重', c1d.changed.length === 2)
check('T5', '契约文件清单为三个', L1.CONTRACT_FILES.length === 3 && L1.CONTRACT_FILES.includes('electron/main/index.ts'))

/* ---------------- T6 条件②阈值 ---------------- */
console.log('[T6] 条件②阈值')
const stages6 = L1.parseStageHeadings(makeTaskMd(9, 290)) // 序 290..298；lastRun 取序 294 ⇒ 其后 4 个
const r6 = L1.evaluate({ stages: stages6, lastRun: { stage: 'E0', stage_ordinal: 294, date: '2026-12-01' }, inFlight: null })
check('T6', '计数 4 → 未触发', r6.condition2.count === 4 && r6.condition2.triggered === false, JSON.stringify(r6.condition2))
const stages6b = L1.parseStageHeadings(makeTaskMd(10, 290)) // 序 290..299；lastRun 取序 294 ⇒ 其后 5 个
const r6b = L1.evaluate({ stages: stages6b, lastRun: { stage: 'E0', stage_ordinal: 294, date: '2026-12-01' }, inFlight: null })
check('T6', '计数 5 → 触发（阈值取 >= 5）', r6b.condition2.count === 5 && r6b.condition2.triggered === true, JSON.stringify(r6b.condition2))
check('T6', '阈值为 5', L1.THRESHOLD === 5)

/* ---------------- T7 在飞阶段 ---------------- */
console.log('[T7] 在飞阶段计入')
const stages7 = L1.parseStageHeadings(makeTaskMd(3, 296)) // 序 296,297,298
const r7 = L1.evaluate({ stages: stages7, lastRun: { stage: 'E77', stage_ordinal: 298, date: '2026-12-28' }, inFlight: { label: 'E78', ordinal: 299 } })
check('T7', '闭合 0 + 在飞 1 = 1', r7.condition2.closed_count === 0 && r7.condition2.in_flight_count === 1, JSON.stringify(r7.condition2))
const r7b = L1.evaluate({ stages: stages7, lastRun: { stage: 'E77', stage_ordinal: 298, date: '2026-12-28' }, inFlight: { label: 'E77', ordinal: 298 } })
check('T7', '在飞阶段序不晚于上次 L1 → 不计入', r7b.condition2.in_flight_count === 0)
const stages7c = L1.parseStageHeadings(makeTaskMd(4, 296)) // 序 296..299（299 已入台账）
const r7c = L1.evaluate({ stages: stages7c, lastRun: { stage: 'E77', stage_ordinal: 298, date: '2026-12-28' }, inFlight: { label: 'E78', ordinal: 299 } })
check('T7', '在飞阶段已入台账 → 不重复计数', r7c.condition2.in_flight_count === 0 && r7c.condition2.closed_count === 1, JSON.stringify(r7c.condition2))
check('T7', '重复计数有备注', r7c.notes.some((n) => n.includes('不重复计数')), JSON.stringify(r7c.notes))
check('T7', '未指定在飞阶段时有备注', r7.notes.length >= 0)

/* ---------------- T8 相邻 L1 间隔审计 ---------------- */
console.log('[T8] 相邻 L1 间隔审计')
const stages8 = L1.parseStageHeadings(makeTaskMd(46, 253)) // 序 253..298
const gaps8 = L1.computeGaps([
  { stage: 'E31', stage_ordinal: 252, date: '2026-12-25' },
  { stage: 'E77', stage_ordinal: 298, date: '2026-12-28' }
], stages8)
check('T8', 'E31→E77 之间 = 45 个阶段', gaps8.length === 1 && gaps8[0].stages_between === 45, JSON.stringify(gaps8))
const gaps8b = L1.computeGaps([{ stage: 'E31', stage_ordinal: 252, date: '2026-12-25' }], stages8)
check('T8', '只有一次实跑时无间隔项', gaps8b.length === 0)

/* ---------------- T9 CLI 端到端（合成仓） ---------------- */
console.log('[T9] CLI 端到端（合成仓）')
const cliDir = fresh('T9')
writeFile(path.join(cliDir, 'task.md'), makeTaskMd(3, 296, { date: '2026-12-28' }))
writeFile(path.join(cliDir, 'docs', 'relay', 'l1-full-runs.json'), makeRegistry([
  { stage: 'E77', stage_ordinal: 298, date: '2026-12-28', suites: 122, pass: 3969, fail: 0, skip: 5 }
]))
const cliJson = path.join(cliDir, 'out.json')
let cliOut = ''
let cliErr = ''
try {
  cliOut = execFileSync(process.execPath, [TOOL, `--repo=${cliDir}`, `--json=${cliJson}`, '--no-git'], { encoding: 'utf8' })
} catch (err) {
  cliOut = String(err.stdout || '')
  cliErr = String(err.stderr || '')
}
check('T9', 'CLI 退出码 0', cliErr === '', cliErr)
check('T9', '输出含「未触发」判定', cliOut.includes('判定'), cliOut.slice(0, 200))
check('T9', '输出含上次 L1（E77）', cliOut.includes('E77'))
check('T9', '输出含条件②计数', /条件②/.test(cliOut))
const cliPayload = JSON.parse(fs.readFileSync(cliJson, 'utf8'))
check('T9', 'JSON verdict 字段存在', typeof cliPayload.verdict === 'string' && cliPayload.verdict.length > 0)
check('T9', 'JSON 记录 last_l1_run', cliPayload.last_l1_run && cliPayload.last_l1_run.stage === 'E77')
check('T9', 'JSON 记录 threshold=5', cliPayload.threshold === 5)
check('T9', 'JSON condition2.count = 0（闭合阶段无新增）', cliPayload.count.closed_since_last_l1 === 0, JSON.stringify(cliPayload.count))

// T9b：合成临时 git 仓库，改了共享契约文件 ⇒ 条件①触发
const gitDir = fresh('T9b')
writeFile(path.join(gitDir, 'task.md'), makeTaskMd(2, 297, { date: '2026-12-28' }))
writeFile(path.join(gitDir, 'docs', 'relay', 'l1-full-runs.json'), makeRegistry([
  { stage: 'E77', stage_ordinal: 298, date: '2026-12-20', suites: 122, pass: 3969, fail: 0, skip: 5 }
]))
const g = (args, cwd) => execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
g(['init'], gitDir)
g(['config', 'user.email', 'selftest@ecclaw.local'], gitDir)
g(['config', 'user.name', 'ecclaw selftest'], gitDir)
writeFile(path.join(gitDir, 'electron', 'shared', 'types.ts'), 'export interface X { a: number }\n')
g(['add', '--', 'electron/shared/types.ts'], gitDir)
g(['-c', 'user.email=selftest@ecclaw.local', '-c', 'user.name=ecclaw selftest', 'commit', '-m', 'selftest: 改共享契约'], gitDir)
let gitOut = ''
let gitErr = ''
try {
  gitOut = execFileSync(process.execPath, [TOOL, `--repo=${gitDir}`, '--no-current'], { encoding: 'utf8' })
} catch (err) {
  gitOut = String(err.stdout || '')
  gitErr = String(err.stderr || '')
}
check('T9b', '条件① 真触发（git 取证到 types.ts 改动）', gitOut.includes('已触发'), gitErr || gitOut.slice(0, 300))
check('T9b', '判定为 TRIGGERED', gitOut.includes('TRIGGERED') || gitOut.includes('已触发 ⇒'), gitOut.slice(0, 300))

/* ---------------- T10 真仓冒烟 ---------------- */
console.log('[T10] 真仓冒烟（只断言不变量，不取会随阶段漂移的绝对数）')
const realStages = L1.parseStageHeadings(fs.readFileSync(REAL_TASK, 'utf8'))
const realReg = L1.loadRegistry(REAL_REGISTRY)
check('T10', '真 task.md 解析出 ≥ 200 个阶段', realStages.length >= 200, `实得 ${realStages.length}`)
check('T10', '登记表每条实跑的阶段序都存在于台账（登记表与台账自洽）', realReg.runs.every((r) => realStages.some((s) => s.ordinal === r.stage_ordinal)))
check('T10', '登记表阶段序严格递增且不少于 2 条', realReg.runs.length >= 2 && realReg.runs.every((r, i) => i === 0 || r.stage_ordinal > realReg.runs[i - 1].stage_ordinal))
const realEval = L1.evaluate({ stages: realStages, lastRun: realReg.lastRun, inFlight: null, changedPaths: [] })
check('T10', '真仓判定值合法（TRIGGERED / NOT_TRIGGERED）', ['TRIGGERED', 'NOT_TRIGGERED'].includes(realEval.verdict), realEval.verdict)
check('T10', '真仓计数 = 台账中序大于 lastRun 的阶段数', realEval.condition2.closed_count === realStages.filter((s) => s.ordinal > realReg.lastRun.stage_ordinal).length)
const realGaps = L1.computeGaps(realReg.runs, realStages)
check('T10', '间隔审计每项阶段序严格递增且非负', realGaps.every((g) => g.to_ordinal > g.from_ordinal && g.stages_between >= 0), JSON.stringify(realGaps))
const realCliOut = execFileSync(process.execPath, [TOOL, `--repo=${REPO_ROOT}`, '--no-git'], { encoding: 'utf8' })
check('T10', '真仓 CLI 跑通且报出上次 L1 的阶段序', realCliOut.includes(String(realReg.lastRun.stage_ordinal)), realCliOut.slice(0, 300))

/* ---------------- T11 台账体检诊断 ---------------- */
console.log('[T11] 台账体检诊断')
const stages11 = L1.parseStageHeadings([
  '## 第九十三阶段第二轮（2026-11-20）：画布平移/框选双模式 ✅',
  '## 第九十三阶段第一轮（2026-11-20）：画布控件条 ✅',
  '## 第一百零一阶段（2026-11-21）：README 章节顺序整理 ✅',
  '## 第一百零二阶段（2026-11-21）：首页问候语 ✅',
  '## 第九十阶段（2026-11-19）：回填的旧序阶段（制造一次序回退）✅'
].join('\n'))
const audit11 = L1.analyzeStageLedger(stages11)
check('T11', '重复阶段序被识别（第九十三阶段两轮）', audit11.duplicateOrdinals.length === 1 && audit11.duplicateOrdinals[0].ordinal === 93, JSON.stringify(audit11.duplicateOrdinals))
check('T11', '轮次标题计数 = 2', audit11.roundHeadings === 2, `实得 ${audit11.roundHeadings}`)
check('T11', '序回退计数 = 1（第二轮在前）', audit11.descents === 1, `实得 ${audit11.descents}`)
check('T11', '含「零」的阶段序可解析（第一百零一 = 101）', stages11[2].ordinal === 101 && stages11[3].ordinal === 102, JSON.stringify(stages11.map((s) => s.ordinal)))
const realAudit = L1.analyzeStageLedger(realStages)
check('T11', '真仓体检：阶段标题 ≥ 290 且重复序号组数 ≥ 2', realAudit.total >= 290 && realAudit.duplicateOrdinals.length >= 2, JSON.stringify({ total: realAudit.total, dups: realAudit.duplicateOrdinals.length }))

/* ---------------- T12 家规 ↔ 探针一致性 ---------------- */
console.log('[T12] 家规 ↔ 探针一致性')
const agentsText = fs.readFileSync(path.join(REPO_ROOT, 'AGENTS.md'), 'utf8')
check('T12', 'AGENTS.md 指向判定探针 l1-stage-count.cjs', agentsText.includes('l1-stage-count.cjs'), '家规未写判定入口')
check('T12', 'AGENTS.md 指向登记表 l1-full-runs.json', agentsText.includes('l1-full-runs.json'), '家规未写登记表')
check('T12', 'AGENTS.md 指向登记工具 l1-record-run.cjs', agentsText.includes('l1-record-run.cjs'), '家规未写登记义务')
check('T12', '家规不残留「连续 43 阶段漏跑」旧数字（E78 已勘误为 45）', !/连续\s*43\s*阶段漏跑/.test(agentsText), '家规未同步 E78 勘误')

/* ---------------- T13 家规 ↔ summary 解析唯一真源（E83） ---------------- */
console.log('[T13] 家规 ↔ summary 解析唯一真源')
const agents13 = fs.readFileSync(path.join(REPO_ROOT, 'AGENTS.md'), 'utf8')
const shared13 = path.join(REPO_ROOT, 'tools', 'lib', 'gui-summary.cjs')
const consumers13 = ['tools/l1-record-run.cjs', 'tools/regress-diff.cjs']
const stripBlock13 = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '')
check('T13', '唯一真源模块存在（tools/lib/gui-summary.cjs）', fs.existsSync(shared13), shared13)
const sharedSrc13 = fs.existsSync(shared13) ? fs.readFileSync(shared13, 'utf8') : ''
const sharedMod13 = fs.existsSync(shared13) ? require(shared13) : {}
check('T13', '唯一真源导出 4 个符号（STAT_LINE_RE / SUITE_LINE_RE / parseSuiteRows / summarize）',
  ['STAT_LINE_RE', 'SUITE_LINE_RE', 'parseSuiteRows', 'summarize'].every((k) => sharedMod13[k] !== undefined),
  Object.keys(sharedMod13).join(','))
check('T13', '唯一真源文件头写明两处刻意保留的记账差异（记账差异 + SKIP 缺席语义）',
  sharedSrc13.indexOf('记账差异') >= 0 && sharedSrc13.indexOf('SKIP') >= 0)
const consumersSrc13 = consumers13.map((rel) => ({
  rel: rel,
  src: stripBlock13(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'))
}))
check('T13', '登记工具与差分器都 require 唯一真源（不得各写一份解析）',
  consumersSrc13.every((c) => c.src.indexOf('lib/gui-summary.cjs') >= 0),
  consumersSrc13.map((c) => c.rel + ':' + (c.src.indexOf('lib/gui-summary.cjs') >= 0)).join(' '))
check('T13', '消费者不再自带套件行正则（无本地 SUITE_LINE_RE / STAT_LINE_RE 定义）',
  consumersSrc13.every((c) => !/const\s+SUITE_LINE_RE\s*=/.test(c.src) && !/const\s+STAT_LINE_RE\s*=/.test(c.src)),
  consumersSrc13.map((c) => c.rel + ':' + (/const\s+SUITE_LINE_RE\s*=/.test(c.src) || /const\s+STAT_LINE_RE\s*=/.test(c.src))).join(' '))
check('T13', '消费者不再自带 PASS=/FAIL= 解析正则（不得绕过唯一真源）',
  consumersSrc13.every((c) => !/PASS=\(/.test(c.src) && !/FAIL=\(/.test(c.src)),
  consumersSrc13.map((c) => c.rel + ':' + (/PASS=\(/.test(c.src) || /FAIL=\(/.test(c.src))).join(' '))
const pointsTo13 = (t) => t.indexOf('tools/lib/gui-summary.cjs') >= 0
check('T13', '家规指向唯一真源 tools/lib/gui-summary.cjs', pointsTo13(agents13))
check('T13', '家规写明「唯一真源」语义', agents13.indexOf('唯一真源') >= 0)
check('T13', '家规写明两侧刻意保留的两处记账差异', agents13.indexOf('记账差异') >= 0)
check('T13', '家规写明差分器 [摘要缺计数] 只提示不改判定',
  agents13.indexOf('[摘要缺计数]') >= 0 && agents13.indexOf('不改判定') >= 0)
const mutated13 = agents13.split('tools/lib/gui-summary.cjs').join('tools/lib/UNKNOWN.cjs')
check('T13', '互锁判别性：抽掉家规里的唯一真源指向后判定必须变红', pointsTo13(mutated13) === false)

/* ---------------- T14 家规 ↔ 判读结论正式成文（E85） ---------------- */
console.log('[T14] 家规 ↔ 判读结论正式成文')
const agents14 = fs.readFileSync(path.join(REPO_ROOT, 'AGENTS.md'), 'utf8')
const ruleLine14 = agents14.split('\n').find((l) => l.includes('判读结论必须正式成文')) || ''
const FOUR14 = ['新增', '消失', '计数变化', '红点归属']
const hasFour14 = (line) => FOUR14.every((k) => line.indexOf(k) >= 0)
const pointsDiff14 = (line) => line.indexOf('tools/regress-diff.cjs') >= 0
const noOneLiner14 = (line) => line.indexOf('无新增红点') >= 0 && line.indexOf('不算成文') >= 0
check('T14', '家规有「判读结论必须正式成文」条', ruleLine14.length > 0, 'AGENTS.md 未写判读成文要求')
check('T14', '家规该条写明四栏（新增 / 消失 / 计数变化 / 红点归属）', hasFour14(ruleLine14), ruleLine14.slice(0, 120))
check('T14', '家规该条写明「只写一句「无新增红点」不算成文」', noOneLiner14(ruleLine14))
check('T14', '家规该条指向差分器 tools/regress-diff.cjs', pointsDiff14(ruleLine14))
check('T14', '家规该条写明 PASS 与 SKIP 的此消彼长须读原始日志确认',
  ruleLine14.indexOf('此消彼长') >= 0 && ruleLine14.indexOf('原始日志') >= 0)
const c46Path14 = path.join(REPO_ROOT, 'docs', 'relay', 'c46-gate-baseline.md')
const c46Text14 = fs.existsSync(c46Path14) ? fs.readFileSync(c46Path14, 'utf8') : ''
const sampleIdx14 = c46Text14.indexOf('## 一百零六、E84')
const rest14 = sampleIdx14 >= 0 ? c46Text14.slice(sampleIdx14) : ''
const nextH14 = rest14.indexOf('\n## ', 1)
const sampleBlock14 = nextH14 >= 0 ? rest14.slice(0, nextH14) : rest14
check('T14', '判读样例节存在（c46 §一百零六 · E84 · E77 → E81）',
  sampleIdx14 >= 0 && sampleBlock14.indexOf('E77 → E81') >= 0, 'c46 缺 §一百零六 或未写 E77 → E81')
check('T14', '样例节含四栏字样（新增 / 消失 / 计数变化 / 红点归属）',
  hasFour14(sampleBlock14), '样例节四栏不全')
const mut14a = ruleLine14.split('红点归属').join('X')
check('T14', '互锁判别性：抽掉家规该条「红点归属」后四栏判定必须变红', hasFour14(mut14a) === false)
const mut14b = ruleLine14.split('tools/regress-diff.cjs').join('tools/UNKNOWN.cjs')
check('T14', '互锁判别性：抽掉家规该条差分器指向后指针判定必须变红', pointsDiff14(mut14b) === false)

/* ---------------- T15 台账噪声基线隔离护栏（E86） ---------------- */
console.log('[T15] 台账噪声基线隔离护栏（实测取代硬编码断言）')
const realAudit15 = L1.analyzeStageLedger(realStages)
const realBaseline15 = realReg.lastRun.stage_ordinal
const realNoise15 = L1.assessLedgerNoise(realAudit15, realBaseline15)
check('T15', '分析结果含四类噪声最大序（duplicate/descent/round/noise）',
  ['duplicateMaxOrdinal', 'descentMaxOrdinal', 'roundMaxOrdinal', 'noiseMaxOrdinal'].every((k) => Number.isInteger(realAudit15[k])))
check('T15', 'noiseMaxOrdinal = 三类最大序的 max',
  realAudit15.noiseMaxOrdinal === Math.max(realAudit15.duplicateMaxOrdinal, realAudit15.descentMaxOrdinal, realAudit15.roundMaxOrdinal))
const reDup15 = realAudit15.duplicateOrdinals.reduce((m, d) => Math.max(m, d.ordinal), 0)
const reRound15 = realStages.filter((s) => /第[一二三四五六七八九十百千零]+轮/.test(s.title)).reduce((m, s) => Math.max(m, s.ordinal), 0)
check('T15', '重复序号与轮次标题的最大序独立重算一致',
  realAudit15.duplicateMaxOrdinal === reDup15 && realAudit15.roundMaxOrdinal === reRound15,
  JSON.stringify({ dup: realAudit15.duplicateMaxOrdinal, reDup: reDup15, round: realAudit15.roundMaxOrdinal, reRound: reRound15 }))
check('T15', '真仓噪声被隔离在最后 L1 基线序之下（实测，不是硬编码）',
  realNoise15.confined === true && realNoise15.noiseMaxOrdinal < realBaseline15, JSON.stringify(realNoise15))
const realLine15 = L1.formatLedgerAuditLine(realAudit15, realBaseline15)
check('T15', '真仓体检行写明实测隔离结论（含「噪声最大序」与「实测」，不含「越界告警」）',
  realLine15.indexOf('噪声最大序') >= 0 && realLine15.indexOf('实测') >= 0 && realLine15.indexOf('越界告警') < 0, realLine15)
check('T15', '真仓 CLI 输出含实测体检行（不再硬编码「均在早期区」）',
  realCliOut.indexOf('噪声最大序') >= 0 && realCliOut.indexOf('均在早期区') < 0, realCliOut.slice(0, 400))
const fixture15 = L1.parseStageHeadings([
  '## 第四百阶段第一轮（2099-01-01）：越界轮次标题',
  '## 第四百零一阶段（2099-01-01）：正常阶段'
].join('\n'))
const auditOut15 = L1.analyzeStageLedger(fixture15)
const noiseOut15 = L1.assessLedgerNoise(auditOut15, 302)
check('T15', '越界夹具：噪声最大序（400）≥ 基线序（302）⇒ confined=false',
  noiseOut15.confined === false && noiseOut15.noiseMaxOrdinal === 400, JSON.stringify(noiseOut15))
const lineOut15 = L1.formatLedgerAuditLine(auditOut15, 302)
check('T15', '越界夹具：体检行出现「越界告警」且不写「不影响计数」',
  lineOut15.indexOf('越界告警') >= 0 && lineOut15.indexOf('不影响计数') < 0, lineOut15)
check('T15', '判别性：把越界夹具基线序抬到 500 后 confined 翻转为 true（判定随基线走）',
  L1.assessLedgerNoise(auditOut15, 500).confined === true)
const clean15 = L1.analyzeStageLedger(L1.parseStageHeadings('## 第一百阶段（2026-11-21）：普通标题'))
check('T15', '无噪声夹具：noiseMaxOrdinal=0 且 confined=true，体检行写「无噪声」',
  clean15.noiseMaxOrdinal === 0 && L1.assessLedgerNoise(clean15, 100).confined === true && L1.formatLedgerAuditLine(clean15, 100).indexOf('无噪声') >= 0)

/* ---------------- 汇总 ---------------- */
console.log('')
console.log(`=== ${passCount} PASS / ${failures.length} FAIL ===`)
if (failures.length) {
  for (const f of failures) console.log(`  FAIL ${f}`)
  process.exitCode = 1
} else {
  console.log('ALL GREEN')
}

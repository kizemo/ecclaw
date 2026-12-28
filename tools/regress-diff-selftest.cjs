#!/usr/bin/env node
/**
 * regress-diff 自测（C14）
 *
 * 纯 node、零依赖、**不起 Electron、不连夹具、不碰业务目录**：
 * 每组用例在临时目录里造一份 prev/cur summary 与若干原始日志，跑一次
 * tools/regress-diff.cjs，断言「解析结果 + 是否误报」。
 *
 * 11 组断言（T1-T11，对应 docs/relay/stage-1-inventory.md §6 自测矩阵）：
 *   T1  跑批器约定 gui-<base>.log          → 命中该文件并打印其绝对路径
 *   T2  历史约定 <prefix>-<key>.log（含 .cjs）→ 命中该文件
 *   T3  摘要键带 .cjs / 日志名不带         → 命中 gui-<base>.log，不是 <prefix>-<key>.log
 *   T4  摘要键不带 .cjs（人工摘要）        → 仍能命中 gui-<base>.log
 *   T5  目录内多个前缀并存                  → 按候选序命中确定的一个，不报错
 *   T6  日志缺失                            → 显式记「未找到日志」，不得出现「必须单跑复核」
 *   T7  条件 SKIP（摘要带 SKIP=2）+ 日志缺失→ 判「条件跳过，非回归」，mustRecheck=false
 *   T8  零 SKIP（摘要无 SKIP + 日志可读且 skip=0）+ PASS 掉 → 必须单跑复核
 *   T9  prev 侧 0/0、cur 侧有计数          → 落「上轮口径漏计（基线不可信）」，不静默消失
 *   T10 摘要无 SKIP 字段 + 日志不可读      → 判「无法判定」，不进必须单跑复核
 *   T11 旧用法回归（--related/--prefix/--json）→ 不报错、输出结构兼容
 *
 * C25 新增组（T21-T27，显式 --scope= 路径负例，依据 docs/relay/stage-1-inventory.md §6.3）：
 *   T21 N1 显式路径不存在   T22 N2 显式路径是目录   T23 N3 合法 JSON 但非对象（7 种全测）
 *   T24 N4 显式空值（3 种）  T25 N5 相对路径解析口径  T26 N6 显式 scope 不给 --logs
 *   T27 N7 显式 scope 可用（+ --logs 在场）与自动探测入口可区分
 *   ⚠ T1–T20 逐字保留、零放宽、零删除；T21–T27 全部为**收紧**方向。
 *
 * 跑法：node tools/regress-diff-selftest.cjs
 * 退出码：0 全过 / 1 有失败。
 */
'use strict'
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const TOOL = path.join(__dirname, 'regress-diff.cjs')

/** E82 口径合并：差分器与登记工具必须对同一份 summary 解出同一批套件 ⇒ 自测里直接比两边的解析结果 */
const L1 = require(path.join(__dirname, 'l1-record-run.cjs'))

const ROOT = (() => {
  const prefer = 'C:/Temp/ecclaw-regress-selftest'
  try {
    fs.mkdirSync(prefer, { recursive: true })
    return prefer
  } catch {
    return path.join(os.tmpdir(), 'ecclaw-regress-selftest')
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

const writeFixture = (group, name, content) => {
  const dir = path.join(ROOT, group)
  fs.mkdirSync(dir, { recursive: true })
  const p = path.join(dir, name)
  fs.writeFileSync(p, content, 'utf8')
  return p
}

/**
 * 跑一次差分器，返回 { stdout, json }。
 * logs 省略 = 不传 --logs；prevName/curName 决定摘要文件名（文件名参与前缀推导）。
 */
const runDiff = (group, { prev, cur, logs, prevLogs, prevName = 'prev-summary.txt', curName = 'gui-summary.txt', extraArgs = [], scope = null, scopeInLogs = false }) => {
  const dir = path.join(ROOT, group)
  fs.mkdirSync(dir, { recursive: true })
  const prevPath = writeFixture(group, prevName, prev)
  const curPath = writeFixture(group, curName, cur)
  const jsonPath = path.join(dir, 'out.json')
  const args = [TOOL, prevPath, curPath]
  if (logs) args.push(`--logs=${logs}`)
  if (prevLogs) args.push(`--prev-logs=${prevLogs}`)
  for (const a of extraArgs) args.push(a)
  if (scope) {
    if (scopeInLogs) {
      fs.mkdirSync(logs, { recursive: true })
      fs.writeFileSync(path.join(logs, 'gui-run-scope.json'), JSON.stringify(scope, null, 2), 'utf8')
    } else {
      const sp = path.join(dir, 'scope-input.json')
      fs.writeFileSync(sp, JSON.stringify(scope, null, 2), 'utf8')
      args.push(`--scope=${sp}`)
    }
  }
  args.push(`--json=${jsonPath}`)
  let stdout = ''
  let exitCode = 0
  try {
    stdout = execFileSync(process.execPath, args, { encoding: 'utf8' })
  } catch (e) {
    exitCode = typeof e.status === 'number' ? e.status : -1
    stdout = (e.stdout || '') + (e.stderr || '')
  }
  let json = null
  try {
    json = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
  } catch { /* json 缺失由用例自己断言 */ }
  return { stdout, json, exitCode, dir }
}

const findSource = (json, name) => (json && Array.isArray(json.logSources) ? json.logSources.find((s) => s.name === name) : null)
const hasText = (stdout, needle) => stdout.includes(needle)
/** 只看「提到该套件的行」——「不得出现必须单跑复核」说的是这个套件的判读，
 *  不是分档标题（标题「新增红点 N 项（其中必须单跑复核 N 项）」是老文案，不算判读）。 */
const linesOf = (stdout, name) => stdout.split(/\r?\n/).filter((l) => l.includes(name))
const verdictSays = (stdout, name, needle) => linesOf(stdout, name).some((l) => l.includes(needle))

// ---- C25 新增跑法（与既有 runDiff 完全独立；不改既有 T1–T20 的任何一行）------------
// ① runTool：任意参数 + 可指定 cwd（用于「相对路径按 process.cwd() 解析」这条口径）。
// ② writeScopeRaw：scope 文件写**原始文本**（'null' / '[]' / '"x"' 这类非对象字面量）。
const runTool = (group, { prev, cur, args = [], cwd, prevName = 'prev-summary.txt', curName = 'gui-summary.txt' }) => {
  const dir = path.join(ROOT, group)
  fs.mkdirSync(dir, { recursive: true })
  const prevPath = writeFixture(group, prevName, prev)
  const curPath = writeFixture(group, curName, cur)
  const jsonPath = path.join(dir, 'out.json')
  const full = [TOOL, prevPath, curPath, ...args, `--json=${jsonPath}`]
  let stdout = ''
  let exitCode = 0
  try {
    stdout = execFileSync(process.execPath, full, { encoding: 'utf8', cwd })
  } catch (e) {
    exitCode = typeof e.status === 'number' ? e.status : -1
    stdout = (e.stdout || '') + (e.stderr || '')
  }
  let json = null
  try { json = JSON.parse(fs.readFileSync(jsonPath, 'utf8')) } catch { /* json 缺失由用例自己断言 */ }
  return { stdout, json, exitCode, dir }
}

/** scope 文件写原始文本（非对象字面量必须逐字写，不能 JSON.stringify） */
const writeScopeRaw = (group, name, content) => {
  const dir = path.join(ROOT, group)
  fs.mkdirSync(dir, { recursive: true })
  const p = path.join(dir, name)
  fs.writeFileSync(p, content, 'utf8')
  return p
}

console.log('regress-diff 自测（C14）· 临时目录 ' + ROOT)
console.log('')

// ---- T1 跑批器约定 gui-<base>.log ------------------------------------------------
{
  const g = 'T1'
  writeFixture(g, 'gui-demo-suite.log', '[*] PASS 一条\n断言合计：6 PASS / 0 FAIL\n')
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=6 FAIL=0\n',
    logs: path.join(ROOT, g)
  })
  const src = findSource(r.json, 'demo-suite.cjs')
  check(g, '日志来源命中 gui-<base>.log', !!src && src.found === true, JSON.stringify(src))
  check(g, '命中路径就是 gui-demo-suite.log', !!src && path.basename(src.path) === 'gui-demo-suite.log', src && src.path)
  check(g, 'stdout 打印了该日志的绝对路径', hasText(r.stdout, path.join(ROOT, g, 'gui-demo-suite.log')))
}

// ---- T2 历史约定 <prefix>-<key>.log（含 .cjs）------------------------------------
{
  const g = 'T2'
  writeFixture(g, 'run190-demo-suite.cjs.log', '[*] PASS 一条\n断言合计：6 PASS / 0 FAIL\n')
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=6 FAIL=0\n',
    curName: 'gui-summary-run190.txt',
    logs: path.join(ROOT, g)
  })
  const src = findSource(r.json, 'demo-suite.cjs')
  check(g, '命中历史约定 <prefix>-<key>.log', !!src && src.found === true && path.basename(src.path) === 'run190-demo-suite.cjs.log', src && src.path)
  check(g, '前缀由 cur 摘要文件名推导为 run190', !!r.json && r.json.prefixes && r.json.prefixes[0] === 'run190', JSON.stringify(r.json && r.json.prefixes))
}

// ---- T3 摘要键带 .cjs / 日志名不带 -----------------------------------------------
{
  const g = 'T3'
  writeFixture(g, 'gui-demo-suite.log', '[*] PASS 一条\n断言合计：6 PASS / 0 FAIL\n')
  writeFixture(g, 'gui-demo-suite.cjs.log', '[*] PASS 另一条\n断言合计：99 PASS / 0 FAIL\n')
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=6 FAIL=0\n',
    logs: path.join(ROOT, g)
  })
  const src = findSource(r.json, 'demo-suite.cjs')
  check(g, '命中的是 gui-<base>.log 而不是 <prefix>-<key>.log', !!src && path.basename(src.path) === 'gui-demo-suite.log', src && src.path)
}

// ---- T4 摘要键不带 .cjs（人工摘要）-----------------------------------------------
{
  const g = 'T4'
  writeFixture(g, 'gui-demo-suite.log', '[*] PASS 一条\n断言合计：6 PASS / 0 FAIL\n')
  const r = runDiff(g, {
    prev: 'demo-suite: PASS=5 FAIL=0\n',
    cur: 'demo-suite: PASS=6 FAIL=0\n',
    logs: path.join(ROOT, g)
  })
  const src = findSource(r.json, 'demo-suite')
  check(g, '不带 .cjs 的摘要键也能命中 gui-<base>.log', !!src && src.found === true && path.basename(src.path) === 'gui-demo-suite.log', src && src.path)
}

// ---- T5 目录内多个前缀并存 -------------------------------------------------------
{
  const g = 'T5'
  writeFixture(g, 'gui-demo-suite.log', '[*] PASS 一条\n断言合计：6 PASS / 0 FAIL\n')
  writeFixture(g, 'run7-demo-suite.log', '[*] PASS 另一条\n断言合计：77 PASS / 0 FAIL\n')
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=6 FAIL=0\n',
    logs: path.join(ROOT, g)
  })
  const src = findSource(r.json, 'demo-suite.cjs')
  check(g, '多前缀并存时按候选序命中确定的一个', !!src && src.found === true && path.basename(src.path) === 'gui-demo-suite.log', src && src.path)
  check(g, '多前缀并存不报错', r.exitCode === 0, 'exit=' + r.exitCode)
  check(g, '命中路径被打印出来', hasText(r.stdout, 'gui-demo-suite.log'))
}

// ---- T6 日志缺失 -----------------------------------------------------------------
{
  const g = 'T6'
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=3 FAIL=0\n',
    logs: path.join(ROOT, g)
  })
  const lost = r.json && r.json.lost ? r.json.lost[0] : null
  check(g, '日志缺失时显式记「未找到日志」', hasText(r.stdout, '日志来源：未找到'))
  check(g, '日志缺失时不得判「必须单跑复核」', !verdictSays(r.stdout, 'demo-suite.cjs', '必须单跑复核'), linesOf(r.stdout, 'demo-suite.cjs').join(' | '))
  check(g, 'lost 项落「需人工确认」而非必须单跑复核', !!lost && lost.mustRecheck === false && !!r.json.needsHuman.find((x) => x.name === 'demo-suite.cjs'))
  check(g, '必须单跑复核清单为空', !!r.json && Array.isArray(r.json.mustRecheck) && r.json.mustRecheck.length === 0, JSON.stringify(r.json && r.json.mustRecheck))
}

// ---- T7 条件 SKIP（摘要带 SKIP=2）+ 日志缺失（核心误报点）------------------------
{
  const g = 'T7'
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0 SKIP=1\n',
    cur: 'demo-suite.cjs: PASS=4 FAIL=0 SKIP=2\n',
    logs: path.join(ROOT, g)
  })
  const lost = r.json && r.json.lost ? r.json.lost[0] : null
  check(g, '条件 SKIP 判「非回归」且 mustRecheck=false', !!lost && lost.mustRecheck === false && lost.text.includes('非回归'), lost && lost.text)
  check(g, '摘要 SKIP 字段被真正读到（SKIP=2）', !!lost && lost.text.includes('SKIP=2'), lost && lost.text)
  check(g, 'PASS+SKIP 恒定被标注', !!lost && lost.text.includes('PASS+SKIP 恒定'), lost && lost.text)
  check(g, '不得判「必须单跑复核」', !verdictSays(r.stdout, 'demo-suite.cjs', '必须单跑复核'), linesOf(r.stdout, 'demo-suite.cjs').join(' | '))
  check(g, '不得进必须单跑复核清单', !!r.json && !r.json.mustRecheck.includes('demo-suite.cjs'), JSON.stringify(r.json && r.json.mustRecheck))
}

// ---- T8 零 SKIP（已知为 0）+ PASS 掉 ⇒ 必须单跑复核 -------------------------------
{
  const g = 'T8'
  writeFixture(g, 'gui-demo-suite.log', '[*] PASS 一条\n[*] PASS 二条\n[*] PASS 三条\n断言合计：3 PASS / 0 FAIL\n')
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=3 FAIL=0\n',
    logs: path.join(ROOT, g)
  })
  const lost = r.json && r.json.lost ? r.json.lost[0] : null
  check(g, 'SKIP 已知为 0 ⇒ 判「断言缺失/套件中途挂」', !!lost && lost.text.includes('断言缺失'), lost && lost.text)
  check(g, 'SKIP 已知为 0 ⇒ mustRecheck=true', !!lost && lost.mustRecheck === true)
  check(g, '必须单跑复核清单含该套件', !!r.json && r.json.mustRecheck.includes('demo-suite.cjs'), JSON.stringify(r.json && r.json.mustRecheck))
}

// ---- T9 prev 侧 0/0、cur 侧有计数 ------------------------------------------------
{
  const g = 'T9'
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=0 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=4 FAIL=0\n',
    logs: path.join(ROOT, g)
  })
  const bucket = r.json && r.json.prevUndercount ? r.json.prevUndercount.find((x) => x.name === 'demo-suite.cjs') : null
  check(g, '落「上轮口径漏计（基线不可信）」新桶', !!bucket && bucket.text.includes('基线不可信'), bucket && bucket.text)
  check(g, '不静默消失（该套件在输出里出现）', hasText(r.stdout, 'demo-suite.cjs'))
  check(g, '上轮基线不可信时不进必须单跑复核', !!r.json && !r.json.mustRecheck.includes('demo-suite.cjs'), JSON.stringify(r.json && r.json.mustRecheck))
  check(g, '没给 --prev-logs 时不拿本轮日志冒充上轮基线', !!r.json && r.json.prevPass === 0, JSON.stringify(r.json && r.json.prevPass))

  // T9b：给了 --prev-logs（上轮日志目录）才允许校正上轮基线
  const prevDir = path.join(ROOT, g + '-prev')
  fs.mkdirSync(prevDir, { recursive: true })
  fs.writeFileSync(path.join(prevDir, 'gui-demo-suite.log'), '[*] PASS 一条\n[*] PASS 二条\n[*] PASS 三条\n断言合计：3 PASS / 0 FAIL\n', 'utf8')
  const r2 = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=0 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=4 FAIL=0\n',
    logs: path.join(ROOT, g),
    prevLogs: prevDir
  })
  const b2 = r2.json && r2.json.prevUndercount ? r2.json.prevUndercount.find((x) => x.name === 'demo-suite.cjs') : null
  check(g, '给了 --prev-logs 后按上轮日志校正上轮基线', !!b2 && b2.corrected === true && r2.json.prevPass === 3, JSON.stringify(b2) + ' prevPass=' + (r2.json && r2.json.prevPass))
  check(g, '校正后的判读写明来源是上轮日志', !!b2 && b2.text.includes('上轮日志实为 3/0'), b2 && b2.text)
}

// ---- T10 摘要无 SKIP 字段 + 日志不可读 ⇒ 无法判定 -------------------------------
{
  const g = 'T10'
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=3 FAIL=0\n'
  })
  const lost = r.json && r.json.lost ? r.json.lost[0] : null
  check(g, 'SKIP 口径未知 ⇒ 判「无法判定」', !!lost && lost.text.includes('无法判定'), lost && lost.text)
  check(g, '无法判定 ⇒ mustRecheck=false', !!lost && lost.mustRecheck === false)
  check(g, '无法判定 ⇒ 进需人工确认分档', !!r.json && !!r.json.needsHuman.find((x) => x.name === 'demo-suite.cjs'))
  check(g, '无法判定 ⇒ 不得判「必须单跑复核」', !verdictSays(r.stdout, 'demo-suite.cjs', '必须单跑复核'), linesOf(r.stdout, 'demo-suite.cjs').join(' | '))
}

// ---- T11 旧用法回归（--related / --prefix / --json）-----------------------------
{
  const g = 'T11'
  writeFixture(g, 'run190-demo-suite.cjs.log', '[*] PASS 一条\n断言合计：5 PASS / 1 FAIL\n')
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=5 FAIL=1\n',
    logs: path.join(ROOT, g),
    extraArgs: ['--related=demo-suite.cjs', '--prefix=run190']
  })
  check(g, '旧用法退出码为 0', r.exitCode === 0, 'exit=' + r.exitCode)
  check(g, '--related 仍让相关族新增红点进必须单跑复核', !!r.json && r.json.mustRecheck.includes('demo-suite.cjs'), JSON.stringify(r.json && r.json.mustRecheck))
  check(g, '红点归属判据未放宽（仍是「① 相关族 → 必须单跑复核」）', !!r.json && !!r.json.added[0] && r.json.added[0].kind.includes('① 本轮相关族'), JSON.stringify(r.json && r.json.added[0]))
  check(g, '--prefix=run190 仍能读到旧目录日志', !!findSource(r.json, 'demo-suite.cjs') && findSource(r.json, 'demo-suite.cjs').found === true)
  check(g, '--json 结构兼容（老字段齐全）', !!r.json && ['suites', 'pass', 'fail', 'added', 'mustRecheck', 'lost', 'sameNoise', 'misc', 'newSuites', 'missing'].every((k) => k in r.json), JSON.stringify(r.json && Object.keys(r.json)))
}

// ---- C16 新增用例（T12-T20）：同轮校验三道 + 定向重跑模式 ----------------------
const PREV5 = ['a-e2e.cjs', 'b-e2e.cjs', 'c-e2e.cjs', 'd-e2e.cjs', 'e-e2e.cjs']
  .map((n) => `${n}: PASS=5 FAIL=0`).join('\n') + '\n'
const CUR1 = 'a-e2e.cjs: PASS=6 FAIL=0\n'

// ---- T12 校验①：--logs 与 --prev-logs 同目录 ⇒ 拒绝用该目录校正上轮基线 ---------
{
  const g = 'T12'
  const dir = path.join(ROOT, g)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'gui-demo-suite.log'), '[*] PASS 一条\n断言合计：9 PASS / 0 FAIL / 0 SKIP\n', 'utf8')
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=0 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=4 FAIL=0\n',
    logs: dir,
    prevLogs: dir
  })
  const bucket = r.json && r.json.prevUndercount ? r.json.prevUndercount.find((x) => x.name === 'demo-suite.cjs') : null
  check(g, '同目录 ⇒ 硬提示出现', hasText(r.stdout, '[同目录]'))
  check(g, '同目录 ⇒ json.sameLogsDir=true', !!r.json && r.json.sameLogsDir === true)
  check(g, '同目录 ⇒ 拒绝用该目录校正上轮基线（prevPass 保持 0，不得变成 9）', !!r.json && r.json.prevPass === 0, JSON.stringify(r.json && r.json.prevPass))
  check(g, '同目录 ⇒ 上轮漏计项标 corrected=false', !!bucket && bucket.corrected === false, JSON.stringify(bucket))
  check(g, '同目录 ⇒ 判读写明「拒绝用该目录校正上轮基线」', !!bucket && bucket.text.includes('拒绝用该目录校正上轮基线'), bucket && bucket.text)
  check(g, '同目录 ⇒ 只提示不改判定（退出码 0）', r.exitCode === 0, 'exit=' + r.exitCode)
}

// ---- T13 校验②：日志目录里的跨轮残留 ⇒ 提示（不改判定）--------------------------
{
  const g = 'T13'
  const dir = path.join(ROOT, g)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'gui-gamma-e2e.log'), '[*] PASS 一条\n断言合计：1 PASS / 0 FAIL / 0 SKIP\n', 'utf8')
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=6 FAIL=0\n',
    logs: dir
  })
  check(g, '跨轮残留 ⇒ 提示出现', hasText(r.stdout, '[跨轮残留]'))
  check(g, '跨轮残留 ⇒ 数量与样例可读', !!r.json && r.json.leftoverLogs && r.json.leftoverLogs.length === 1 && r.json.leftoverLogs[0] === 'gamma-e2e', JSON.stringify(r.json && r.json.leftoverLogs))
  check(g, '跨轮残留 ⇒ 只提示不改判定（退出码 0）', r.exitCode === 0, 'exit=' + r.exitCode)
}

// ---- T14 校验③：摘要口径 × 日志收尾行不一致 ⇒ 提示「疑似拿了别的轮的日志」--------
{
  const g = 'T14'
  const dir = path.join(ROOT, g)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'gui-demo-suite.log'), '[*] PASS 一条\n断言合计：3 PASS / 0 FAIL / 0 SKIP\n', 'utf8')
  const r = runDiff(g, {
    prev: 'demo-suite.cjs: PASS=5 FAIL=0\n',
    cur: 'demo-suite.cjs: PASS=6 FAIL=0\n',
    logs: dir
  })
  check(g, '摘要×日志不一致 ⇒ 提示出现', hasText(r.stdout, '[口径不一致]'))
  check(g, '不一致项被记录（名字 + 两边数）',
    !!r.json && r.json.logSummaryMismatch && r.json.logSummaryMismatch.length === 1 &&
    r.json.logSummaryMismatch[0].name === 'demo-suite.cjs' &&
    r.json.logSummaryMismatch[0].summary.pass === 6 && r.json.logSummaryMismatch[0].log.pass === 3,
    JSON.stringify(r.json && r.json.logSummaryMismatch))
  check(g, '只提示不改判定（退出码 0）', r.exitCode === 0, 'exit=' + r.exitCode)
}

// ---- T15 定向重跑轮：缺失不刷屏（自动探测 scope）--------------------------------
{
  const g = 'T15'
  const dir = path.join(ROOT, g)
  const scope = {
    round_id: 'r-1',
    started_at: '2026-12-02T00:00:00.000Z',
    finished_at: '2026-12-02T00:10:00.000Z',
    picked: ['a'],
    only: '',
    selected: ['a-e2e.cjs'],
    ran: ['a-e2e.cjs']
  }
  const r = runDiff(g, { prev: PREV5, cur: CUR1, logs: dir, scope, scopeInLogs: true })
  check(g, '定向轮 ⇒ scope 被自动探测并采用', !!r.json && r.json.scope && r.json.scope.usable === true && r.json.scope.targeted === true && r.json.scope.probed === true, JSON.stringify(r.json && r.json.scope))
  check(g, '定向轮 ⇒ 缺失改口径（不再刷屏）', hasText(r.stdout, '本轮未跑（定向重跑范围外）4 项'), r.stdout.slice(0, 500))
  check(g, '定向轮 ⇒ 老口径标题不再出现', !hasText(r.stdout, '=== 本轮缺失套件'))
  check(g, '定向轮 ⇒ json.missing 仍保留全量清单（4 项）', !!r.json && r.json.missing && r.json.missing.length === 4, JSON.stringify(r.json && r.json.missing))
  check(g, '定向轮 ⇒ missingOutside 4 项', !!r.json && r.json.missingOutside && r.json.missingOutside.length === 4, JSON.stringify(r.json && r.json.missingOutside))
  check(g, '定向轮 ⇒ 退出码 0', r.exitCode === 0, 'exit=' + r.exitCode)
}

// ---- T16 全量轮（scope 说 picked 为空）：缺失口径逐字不变 ------------------------
{
  const g = 'T16'
  const dir = path.join(ROOT, g)
  const scope = {
    round_id: 'r-2',
    started_at: '',
    finished_at: '',
    picked: [],
    only: '',
    selected: ['a-e2e.cjs', 'b-e2e.cjs', 'c-e2e.cjs', 'd-e2e.cjs', 'e-e2e.cjs'],
    ran: ['a-e2e.cjs']
  }
  const r = runDiff(g, { prev: PREV5, cur: CUR1, logs: dir, scope, scopeInLogs: true })
  check(g, '全量轮 ⇒ scope 被采用但判为非定向', !!r.json && r.json.scope.usable === true && r.json.scope.targeted === false, JSON.stringify(r.json && r.json.scope))
  check(g, '全量轮 ⇒ 缺失口径逐字不变', hasText(r.stdout, '=== 本轮缺失套件 4 项（上一轮有、本轮 summary 没有 → 核是否漏跑）'), r.stdout.slice(0, 800))
  check(g, '全量轮 ⇒ 逐项列出 4 项', ['b-e2e.cjs', 'c-e2e.cjs', 'd-e2e.cjs', 'e-e2e.cjs'].every((n) => hasText(r.stdout, '  - ' + n)))
  check(g, '全量轮 ⇒ 不出现定向口径标题', !hasText(r.stdout, '本轮未跑（定向重跑范围外）'))
}

// ---- T17 定向轮：计划内漏跑仍逐项报（不藏真漏跑）--------------------------------
{
  const g = 'T17'
  const dir = path.join(ROOT, g)
  const scope = {
    round_id: 'r-3',
    started_at: '',
    finished_at: '',
    picked: ['a', 'z'],
    only: '',
    selected: ['a-e2e.cjs', 'z-e2e.cjs'],
    ran: ['a-e2e.cjs']
  }
  const r = runDiff(g, { prev: PREV5, cur: CUR1, logs: dir, scope, scopeInLogs: true })
  check(g, '计划内漏跑 ⇒ 单列出来', hasText(r.stdout, '=== 计划内漏跑 1 项（本轮计划要跑、summary 里没有 → 真漏跑）'), r.stdout.slice(0, 900))
  check(g, '计划内漏跑 ⇒ 逐项报出 z-e2e.cjs', hasText(r.stdout, '  - z-e2e.cjs'))
  check(g, '计划内漏跑 ⇒ json.missingPlanned 记录', !!r.json && r.json.missingPlanned && r.json.missingPlanned.length === 1 && r.json.missingPlanned[0] === 'z-e2e.cjs', JSON.stringify(r.json && r.json.missingPlanned))
  check(g, '范围外仍只报数 + 样例', hasText(r.stdout, '本轮未跑（定向重跑范围外）4 项'))
}

// ---- T18 scope 过期（ran 与本轮摘要对不上）⇒ 提示 + 回落全量 --------------------
{
  const g = 'T18'
  const dir = path.join(ROOT, g)
  const scope = {
    round_id: 'r-4',
    started_at: '',
    finished_at: '',
    picked: ['a'],
    only: '',
    selected: ['a-e2e.cjs'],
    ran: ['zzz-e2e.cjs']
  }
  const r = runDiff(g, { prev: PREV5, cur: CUR1, logs: dir, scope, scopeInLogs: true })
  check(g, 'scope 过期 ⇒ 提示出现', hasText(r.stdout, '[scope 过期]'))
  check(g, 'scope 过期 ⇒ 不采用（usable=false, targeted=false）', !!r.json && r.json.scope.usable === false && r.json.scope.targeted === false, JSON.stringify(r.json && r.json.scope))
  check(g, 'scope 过期 ⇒ 回落全量口径（缺失照报）', hasText(r.stdout, '=== 本轮缺失套件 4 项（上一轮有、本轮 summary 没有 → 核是否漏跑）'))
}

// ---- T19 scope 读不出 ⇒ 提示 + 回落全量 ----------------------------------------
{
  const g = 'T19'
  const dir = path.join(ROOT, g)
  fs.mkdirSync(dir, { recursive: true })
  const badScope = path.join(dir, 'bad-scope.json')
  fs.writeFileSync(badScope, '{ not json', 'utf8')
  const r = runDiff(g, { prev: PREV5, cur: CUR1, logs: dir, extraArgs: [`--scope=${badScope}`] })
  check(g, 'scope 读不出 ⇒ 提示出现', hasText(r.stdout, '[scope 读不出]'))
  check(g, 'scope 读不出 ⇒ 回落全量口径', hasText(r.stdout, '=== 本轮缺失套件 4 项（上一轮有、本轮 summary 没有 → 核是否漏跑）'))
  check(g, 'scope 读不出 ⇒ 退出码 0', r.exitCode === 0, 'exit=' + r.exitCode)
}

// ---- T20 老用法回归（无 --logs / 无 --scope）：语义逐字不变 ----------------------
{
  const g = 'T20'
  const r = runDiff(g, { prev: PREV5, cur: CUR1 })
  check(g, '老用法 ⇒ 缺失照旧逐字报', hasText(r.stdout, '=== 本轮缺失套件 4 项（上一轮有、本轮 summary 没有 → 核是否漏跑）'))
  check(g, '老用法 ⇒ 退出码 0', r.exitCode === 0, 'exit=' + r.exitCode)
  check(g, '老用法 ⇒ json 老字段齐全', !!r.json && ['suites', 'pass', 'fail', 'added', 'mustRecheck', 'lost', 'sameNoise', 'misc', 'newSuites', 'missing'].every((k) => k in r.json))
}

// ---- C25 新增用例（T21-T27）：显式 --scope= 路径负例组 --------------------------
// 覆盖 N1–N7（依据 docs/relay/stage-1-inventory.md §6.3）：
//   T21 N1 显式路径不存在   T22 N2 显式路径是目录   T23 N3 合法 JSON 但非对象（7 种）
//   T24 N4 显式空值（3 种）  T25 N5 相对路径解析口径  T26 N6 显式 scope 不给 --logs
//   T27 N7 显式 scope 可用（+ --logs 在场）与探测入口可区分
// ⚠ 全部为**收紧**方向：不删、不放宽任何既有断言；既有 T1–T20 逐字保留。
const SCOPE_USABLE_C25 = {
  round_id: 'c25-1',
  started_at: '2026-12-04T00:00:00.000Z',
  finished_at: '2026-12-04T00:10:00.000Z',
  picked: ['a'],
  only: '',
  selected: ['a-e2e.cjs'],
  ran: ['a-e2e.cjs']
}
const FULL_ROUND_TEXT = '=== 本轮缺失套件 4 项（上一轮有、本轮 summary 没有 → 核是否漏跑）'

// ---- T21 N1：显式路径不存在 ⇒ 读不出提示 + 回落全量 -----------------------------
{
  const g = 'T21'
  const missingPath = path.join(ROOT, g, 'scope-not-there.json')
  const r = runTool(g, { prev: PREV5, cur: CUR1, args: [`--scope=${missingPath}`] })
  check(g, '显式路径不存在 ⇒ 提示出现', hasText(r.stdout, '[scope 读不出]'), r.stdout.slice(0, 500))
  check(g, '显式路径不存在 ⇒ source=explicit（入口来源可机读）', !!r.json && r.json.scope.source === 'explicit', JSON.stringify(r.json && r.json.scope))
  check(g, '显式路径不存在 ⇒ reason=unreadable', !!r.json && r.json.scope.reason === 'unreadable', JSON.stringify(r.json && r.json.scope))
  check(g, '显式路径不存在 ⇒ readError 非空', !!r.json && r.json.scope.readError !== '', JSON.stringify(r.json && r.json.scope))
  check(g, '显式路径不存在 ⇒ 不采用（usable=false / probed=false）', !!r.json && r.json.scope.usable === false && r.json.scope.probed === false)
  check(g, '显式路径不存在 ⇒ path 保留用户原值', !!r.json && r.json.scope.path === missingPath, r.json && r.json.scope.path)
  check(g, '显式路径不存在 ⇒ resolved 给出绝对路径', !!r.json && r.json.scope.resolved === path.resolve(missingPath), r.json && r.json.scope.resolved)
  check(g, '显式路径不存在 ⇒ 回落全量口径', hasText(r.stdout, FULL_ROUND_TEXT))
  check(g, '显式路径不存在 ⇒ 退出码 0（只提示不改判定）', r.exitCode === 0, 'exit=' + r.exitCode)
  check(g, '显式路径不存在 ⇒ 不得误报「不是对象」/「为空」', !hasText(r.stdout, '[scope 不是对象]') && !hasText(r.stdout, '[scope 为空]'))
}

// ---- T22 N2：显式路径是目录 ⇒ 读不出提示（EISDIR）+ 回落全量 ---------------------
{
  const g = 'T22'
  const dirScope = path.join(ROOT, g, 'scope-dir')
  fs.mkdirSync(dirScope, { recursive: true })
  const r = runTool(g, { prev: PREV5, cur: CUR1, args: [`--scope=${dirScope}`] })
  check(g, '显式路径是目录 ⇒ 提示出现', hasText(r.stdout, '[scope 读不出]'), r.stdout.slice(0, 500))
  check(g, '显式路径是目录 ⇒ readError 含 EISDIR', !!r.json && r.json.scope.readError.includes('EISDIR'), r.json && r.json.scope.readError)
  check(g, '显式路径是目录 ⇒ source=explicit / reason=unreadable', !!r.json && r.json.scope.source === 'explicit' && r.json.scope.reason === 'unreadable')
  check(g, '显式路径是目录 ⇒ 不采用（usable=false / probed=false）', !!r.json && r.json.scope.usable === false && r.json.scope.probed === false)
  check(g, '显式路径是目录 ⇒ 回落全量口径', hasText(r.stdout, FULL_ROUND_TEXT))
  check(g, '显式路径是目录 ⇒ 退出码 0（只提示不改判定）', r.exitCode === 0, 'exit=' + r.exitCode)
}

// ---- T23 N3：合法 JSON 但顶层非对象（7 种全测）⇒ 补提示 + 归因改准 --------------
{
  const g = 'T23'
  const NON_OBJECTS = [
    { id: 'null', label: 'null', raw: 'null', type: 'null' },
    { id: 'false', label: 'false', raw: 'false', type: 'boolean' },
    { id: 'zero', label: '0', raw: '0', type: 'number' },
    { id: 'emptystr', label: '""（空串）', raw: '""', type: 'string' },
    { id: 'emptyarr', label: '[]（空数组）', raw: '[]', type: 'array' },
    { id: 'num123', label: '123', raw: '123', type: 'number' },
    { id: 'strx', label: '"x"', raw: '"x"', type: 'string' }
  ]
  for (const c of NON_OBJECTS) {
    const sp = writeScopeRaw(g, `scope-nonobj-${c.id}.json`, c.raw)
    const r = runTool(g, { prev: PREV5, cur: CUR1, args: [`--scope=${sp}`] })
    check(g, `非对象 ${c.label} ⇒ 提示出现（消掉静默回落）`, hasText(r.stdout, '[scope 不是对象]'), r.stdout.slice(0, 600))
    check(g, `非对象 ${c.label} ⇒ 不得归因为「[scope 过期]」`, !hasText(r.stdout, '[scope 过期]'), r.stdout.slice(0, 600))
    check(g, `非对象 ${c.label} ⇒ 归因类型为 ${c.type}`, hasText(r.stdout, `（读到 ${c.type}）`), r.stdout.slice(0, 600))
    check(g, `非对象 ${c.label} ⇒ source=explicit / reason=not-object`, !!r.json && r.json.scope.source === 'explicit' && r.json.scope.reason === 'not-object', JSON.stringify(r.json && r.json.scope))
    check(g, `非对象 ${c.label} ⇒ 不采用（usable=false / matchedCur=false）`, !!r.json && r.json.scope.usable === false && r.json.scope.matchedCur === false)
    check(g, `非对象 ${c.label} ⇒ 回落全量口径`, hasText(r.stdout, FULL_ROUND_TEXT))
    check(g, `非对象 ${c.label} ⇒ 退出码 0（只提示不改判定）`, r.exitCode === 0, 'exit=' + r.exitCode)
  }
}

// ---- T24 N4：显式空值（--scope=）⇒ 不探测 + 不套用别的轮的 scope ------------------
{
  const g = 'T24'
  // ① 空值，不给 --logs
  const r1 = runTool(g, { prev: PREV5, cur: CUR1, args: ['--scope='] })
  check(g, '空值（不给 --logs）⇒ 提示出现', hasText(r1.stdout, '[scope 为空]'), r1.stdout.slice(0, 600))
  check(g, '空值（不给 --logs）⇒ source=empty / reason=empty', !!r1.json && r1.json.scope.source === 'empty' && r1.json.scope.reason === 'empty', JSON.stringify(r1.json && r1.json.scope))
  check(g, '空值（不给 --logs）⇒ path 为空串', !!r1.json && r1.json.scope.path === '', JSON.stringify(r1.json && r1.json.scope))
  check(g, '空值（不给 --logs）⇒ probed=false / usable=false', !!r1.json && r1.json.scope.probed === false && r1.json.scope.usable === false)
  check(g, '空值（不给 --logs）⇒ 回落全量口径', hasText(r1.stdout, FULL_ROUND_TEXT))
  check(g, '空值（不给 --logs）⇒ 退出码 0（只提示不改判定）', r1.exitCode === 0, 'exit=' + r1.exitCode)

  // ② 空值 + --logs 指向**含可用 scope** 的目录 ⇒ 不得自动探测、不得套用别的轮的 scope
  const logsWithScope = path.join(ROOT, g, 'logs-with-scope')
  fs.mkdirSync(logsWithScope, { recursive: true })
  fs.writeFileSync(path.join(logsWithScope, 'gui-run-scope.json'), JSON.stringify(SCOPE_USABLE_C25, null, 2), 'utf8')
  const r2 = runTool(g, { prev: PREV5, cur: CUR1, args: ['--scope=', `--logs=${logsWithScope}`] })
  check(g, '空值 + 含 scope 的 --logs ⇒ 提示出现', hasText(r2.stdout, '[scope 为空]'), r2.stdout.slice(0, 600))
  check(g, '空值 + 含 scope 的 --logs ⇒ 不得自动探测（probed=false）', !!r2.json && r2.json.scope.probed === false, JSON.stringify(r2.json && r2.json.scope))
  check(g, '空值 + 含 scope 的 --logs ⇒ 不得套用别的轮的 scope（usable=false / targeted=false）', !!r2.json && r2.json.scope.usable === false && r2.json.scope.targeted === false, JSON.stringify(r2.json && r2.json.scope))
  check(g, '空值 + 含 scope 的 --logs ⇒ path 仍为空串', !!r2.json && r2.json.scope.path === '')
  check(g, '空值 + 含 scope 的 --logs ⇒ stdout 不得出现「（自动探测）」', !hasText(r2.stdout, '（自动探测）'))
  check(g, '空值 + 含 scope 的 --logs ⇒ 不得走定向口径（回落全量）', hasText(r2.stdout, FULL_ROUND_TEXT) && !hasText(r2.stdout, '本轮未跑（定向重跑范围外）'))
  check(g, '空值 + 含 scope 的 --logs ⇒ 退出码 0', r2.exitCode === 0, 'exit=' + r2.exitCode)

  // ③ 空值 + --logs 指向**不含 scope** 的目录
  const logsNoScope = path.join(ROOT, g, 'logs-no-scope')
  fs.mkdirSync(logsNoScope, { recursive: true })
  const r3 = runTool(g, { prev: PREV5, cur: CUR1, args: ['--scope=', `--logs=${logsNoScope}`] })
  check(g, '空值 + 无 scope 的 --logs ⇒ 提示出现', hasText(r3.stdout, '[scope 为空]'))
  check(g, '空值 + 无 scope 的 --logs ⇒ source=empty / usable=false', !!r3.json && r3.json.scope.source === 'empty' && r3.json.scope.usable === false)

  // ④ 与「压根没给 --scope」必须可区分
  const r4 = runTool(g, { prev: PREV5, cur: CUR1 })
  check(g, '「没给 --scope」⇒ source=none（与 empty 可区分）', !!r4.json && r4.json.scope.source === 'none', JSON.stringify(r4.json && r4.json.scope))
  check(g, '「没给 --scope」⇒ reason=none', !!r4.json && r4.json.scope.reason === 'none')
  check(g, '「没给 --scope」⇒ 不得出现「[scope 为空]」提示', !hasText(r4.stdout, '[scope 为空]'))
}

// ---- T25 N5：相对路径 ⇒ 按 cwd 解析，口径可见（不改解析行为） --------------------
{
  const g = 'T25'
  const base = path.join(ROOT, g)
  fs.mkdirSync(path.join(base, 'fix'), { recursive: true })
  fs.writeFileSync(path.join(base, 'fix', 'scope-ok.json'), JSON.stringify(SCOPE_USABLE_C25, null, 2), 'utf8')
  // ① cwd = base ⇒ 相对路径命中
  const r1 = runTool(g, { prev: PREV5, cur: CUR1, args: ['--scope=fix/scope-ok.json'], cwd: base })
  check(g, '相对路径（cwd 内命中）⇒ source=explicit', !!r1.json && r1.json.scope.source === 'explicit', JSON.stringify(r1.json && r1.json.scope))
  check(g, '相对路径（cwd 内命中）⇒ relative=true', !!r1.json && r1.json.scope.relative === true)
  check(g, '相对路径（cwd 内命中）⇒ path 保留用户原值（不被改写成绝对路径）', !!r1.json && r1.json.scope.path === 'fix/scope-ok.json', r1.json && r1.json.scope.path)
  check(g, '相对路径（cwd 内命中）⇒ resolved = 按 cwd 解析出的绝对路径', !!r1.json && r1.json.scope.resolved === path.resolve(base, 'fix/scope-ok.json'), r1.json && r1.json.scope.resolved)
  check(g, '相对路径（cwd 内命中）⇒ scope 照常可用（usable/matchedCur=true）', !!r1.json && r1.json.scope.usable === true && r1.json.scope.matchedCur === true)
  check(g, '相对路径（cwd 内命中）⇒ stdout 标出相对路径解析口径', hasText(r1.stdout, '（显式指定·相对路径按当前工作目录解析）'), r1.stdout.slice(0, 800))
  // ② 同一相对串换 cwd ⇒ 读不出 + 有提示（不得静默套用）
  const other = path.join(base, 'other')
  fs.mkdirSync(other, { recursive: true })
  const r2 = runTool(g, { prev: PREV5, cur: CUR1, args: ['--scope=fix/scope-ok.json'], cwd: other })
  check(g, '相对路径（换 cwd）⇒ 读不出且有提示（不得静默套用）', hasText(r2.stdout, '[scope 读不出]') && !!r2.json && r2.json.scope.usable === false, r2.stdout.slice(0, 600))
  check(g, '相对路径（换 cwd）⇒ reason=unreadable', !!r2.json && r2.json.scope.reason === 'unreadable', JSON.stringify(r2.json && r2.json.scope))
  check(g, '相对路径（换 cwd）⇒ resolved 随 cwd 改变（解析基准可见）', !!r2.json && r2.json.scope.resolved === path.resolve(other, 'fix/scope-ok.json'), r2.json && r2.json.scope.resolved)
  // ③ 绝对路径 ⇒ relative=false
  const abs = path.join(base, 'fix', 'scope-ok.json')
  const r3 = runTool(g, { prev: PREV5, cur: CUR1, args: [`--scope=${abs}`] })
  check(g, '绝对路径 ⇒ relative=false', !!r3.json && r3.json.scope.relative === false)
  check(g, '绝对路径 ⇒ resolved = 该绝对路径', !!r3.json && r3.json.scope.resolved === path.resolve(abs))
  check(g, '绝对路径 ⇒ 退出码 0', r3.exitCode === 0, 'exit=' + r3.exitCode)
}

// ---- T26 N6：显式 scope 不给 --logs ⇒ 照常参与判定 + 入口标记 --------------------
{
  const g = 'T26'
  const sp = writeScopeRaw(g, 'scope-usable.json', JSON.stringify(SCOPE_USABLE_C25, null, 2))
  const r = runTool(g, { prev: PREV5, cur: CUR1, args: [`--scope=${sp}`] })
  check(g, '显式 scope（不给 --logs）⇒ source=explicit', !!r.json && r.json.scope.source === 'explicit', JSON.stringify(r.json && r.json.scope))
  check(g, '显式 scope（不给 --logs）⇒ probed=false', !!r.json && r.json.scope.probed === false)
  check(g, '显式 scope（不给 --logs）⇒ 照常参与判定（usable/matchedCur/targeted 全 true）', !!r.json && r.json.scope.usable === true && r.json.scope.matchedCur === true && r.json.scope.targeted === true, JSON.stringify(r.json && r.json.scope))
  check(g, '显式 scope（不给 --logs）⇒ stdout scope 段带「（显式指定）」', hasText(r.stdout, '（显式指定）'), r.stdout.slice(0, 900))
  check(g, '显式 scope（不给 --logs）⇒ stdout 不得带「（自动探测）」', !hasText(r.stdout, '（自动探测）'))
  check(g, '显式 scope（不给 --logs）⇒ 定向口径照旧生效', hasText(r.stdout, '本轮未跑（定向重跑范围外）4 项'))
  check(g, '显式 scope（不给 --logs）⇒ 退出码 0', r.exitCode === 0, 'exit=' + r.exitCode)
}

// ---- T27 N7：显式 scope 可用（+ --logs 在场）⇒ 与探测入口可区分 -------------------
{
  const g = 'T27'
  const sp = writeScopeRaw(g, 'scope-usable.json', JSON.stringify(SCOPE_USABLE_C25, null, 2))
  const logsDir = path.join(ROOT, g, 'logs')
  fs.mkdirSync(logsDir, { recursive: true })
  // 日志目录里放**另一轮**的（过期的）scope ⇒ 显式必须优先于探测
  fs.writeFileSync(path.join(logsDir, 'gui-run-scope.json'), JSON.stringify({ ...SCOPE_USABLE_C25, ran: ['zzz-e2e.cjs'] }, null, 2), 'utf8')
  const r = runTool(g, { prev: PREV5, cur: CUR1, args: [`--scope=${sp}`, `--logs=${logsDir}`] })
  check(g, '显式可用 + --logs 在场 ⇒ source=explicit（显式优先于探测）', !!r.json && r.json.scope.source === 'explicit', JSON.stringify(r.json && r.json.scope))
  check(g, '显式可用 + --logs 在场 ⇒ probed=false', !!r.json && r.json.scope.probed === false)
  check(g, '显式可用 + --logs 在场 ⇒ path = 用户给的原值', !!r.json && r.json.scope.path === sp, r.json && r.json.scope.path)
  check(g, '显式可用 + --logs 在场 ⇒ resolved = 绝对路径', !!r.json && r.json.scope.resolved === path.resolve(sp))
  check(g, '显式可用 + --logs 在场 ⇒ usable=true / reason=usable', !!r.json && r.json.scope.usable === true && r.json.scope.reason === 'usable')
  check(g, '显式可用 + --logs 在场 ⇒ stdout 带「（显式指定）」', hasText(r.stdout, '（显式指定）'), r.stdout.slice(0, 900))
  check(g, '显式可用 + --logs 在场 ⇒ stdout 不带「（自动探测）」', !hasText(r.stdout, '（自动探测）'))
  check(g, '显式可用 + --logs 在场 ⇒ 定向口径生效', hasText(r.stdout, '本轮未跑（定向重跑范围外）4 项'))

  // 同一 --logs，走探测入口 ⇒ source=probed ⇒ 两条入口在 --json 上可区分
  const r2 = runTool(g, { prev: PREV5, cur: CUR1, args: [`--logs=${logsDir}`] })
  check(g, '自动探测入口 ⇒ source=probed / probed=true', !!r2.json && r2.json.scope.source === 'probed' && r2.json.scope.probed === true, JSON.stringify(r2.json && r2.json.scope))
  check(g, '两条入口在 --json 上可区分（source 不同）', !!r.json && !!r2.json && r.json.scope.source !== r2.json.scope.source)
  check(g, '自动探测入口（探测到过期 scope）⇒ 回落全量口径', hasText(r2.stdout, FULL_ROUND_TEXT))
}

// ---- T28 E82 口径合并：变体形态上两侧解出同一批套件 -----------------------------
{
  const g = 'T28'
  const VARIANT_PREV = [
    'plain-e2e.cjs: PASS=5 FAIL=0 SKIP=0',
    '  indented-e2e.cjs: PASS=4 FAIL=0',
    'rc-e2e.cjs: class=ALL RC_FAIL=0 PASS=6 FAIL=0',
    'name with space-e2e.cjs: PASS=3 FAIL=0',
    'swap-e2e.cjs: FAIL=0 PASS=7'
  ].join('\n')
  const VARIANT_CUR = [
    'plain-e2e.cjs: PASS=6 FAIL=0 SKIP=0',
    '  indented-e2e.cjs: PASS=5 FAIL=0',
    'rc-e2e.cjs: class=ALL RC_FAIL=0 PASS=7 FAIL=0',
    'name with space-e2e.cjs: PASS=4 FAIL=0',
    'swap-e2e.cjs: FAIL=0 PASS=8'
  ].join('\n')
  const r = runDiff(g, { prev: VARIANT_PREV, cur: VARIANT_CUR })
  const wide = L1.parseSummary(VARIANT_CUR)
  const namesOf = (json) => (json && Array.isArray(json.logSources) ? json.logSources.map((s) => s.name).sort() : [])
  check(g, '登记侧解出 5 套（变体形态）', wide.suites === 5, `实得 ${wide.suites}`)
  check(g, '差分侧也解出 5 套（旧窄口径会整行漏掉）', !!r.json && r.json.suites === 5, `实得 ${r.json && r.json.suites}`)
  check(g, '两侧套件名逐字一致', JSON.stringify(namesOf(r.json)) === JSON.stringify([...wide.suiteNames].sort()), JSON.stringify(namesOf(r.json)) + ' vs ' + JSON.stringify([...wide.suiteNames].sort()))
  check(g, '两侧 PASS 合计一致', !!r.json && r.json.pass === wide.pass, `${r.json && r.json.pass} vs ${wide.pass}`)
  check(g, '两侧 FAIL 合计一致', !!r.json && r.json.fail === wide.fail, `${r.json && r.json.fail} vs ${wide.fail}`)
  check(g, '变体行不再被当成「本轮新增套件」（两侧集合相同）', !!r.json && Array.isArray(r.json.newSuites) && r.json.newSuites.length === 0, JSON.stringify(r.json && r.json.newSuites))
  check(g, '退出码 0', r.exitCode === 0, 'exit=' + r.exitCode)
}

// ---- T29 E82 口径合并：解不出 PASS/FAIL 的行两侧都不算套件 + 差分器给提示 --------
{
  const g = 'T29'
  const TEXT = [
    'ok-e2e.cjs: PASS=3 FAIL=0 SKIP=0',
    'broken-e2e.cjs: class=TRUE_RED RC_FAIL=1'
  ].join('\n')
  const r = runDiff(g, { prev: TEXT, cur: TEXT })
  const wide = L1.parseSummary(TEXT)
  check(g, '登记侧只认 1 套（缺计数的行不算套件）', wide.suites === 1, `实得 ${wide.suites}`)
  check(g, '缺计数的行被点名', wide.missingCounts.length === 1 && wide.missingCounts[0] === 'broken-e2e.cjs', JSON.stringify(wide.missingCounts))
  check(g, '差分侧同样只认 1 套', !!r.json && r.json.suites === 1, `实得 ${r.json && r.json.suites}`)
  check(g, '差分器提示「摘要缺计数」', hasText(r.stdout, '[摘要缺计数]'), r.stdout.slice(0, 600))
  check(g, '提示里点名了那一行', hasText(r.stdout, 'broken-e2e.cjs'))
  check(g, '退出码 0（只提示不改判定）', r.exitCode === 0, 'exit=' + r.exitCode)
}

console.log('')
console.log(`=== 自测结果：PASS ${passCount} / FAIL ${failures.length}`)
if (failures.length) {
  for (const f of failures) console.log('  FAILED: ' + f)
  process.exit(1)
}
console.log('=== 全部通过')
process.exit(0)

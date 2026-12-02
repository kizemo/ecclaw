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
 * 跑法：node tools/regress-diff-selftest.cjs
 * 退出码：0 全过 / 1 有失败。
 */
'use strict'
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const TOOL = path.join(__dirname, 'regress-diff.cjs')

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

console.log('')
console.log(`=== 自测结果：PASS ${passCount} / FAIL ${failures.length}`)
if (failures.length) {
  for (const f of failures) console.log('  FAILED: ' + f)
  process.exit(1)
}
console.log('=== 全部通过')
process.exit(0)

#!/usr/bin/env node
/**
 * run-gui-suites 自测（C15）
 *
 * 纯 node、零依赖、**不起 Electron、不连夹具、不碰业务目录**：
 * require 跑批器导出的纯函数（C15 可测性改造：module.exports + require.main 守卫），
 * 子脚本用例只 spawn 普通 node 进程，落在临时目录。
 *
 * 覆盖矩阵（docs/relay/stage-1-inventory.md §6，裁定 K1-K7）：
 *   T1  `[*]` 三标记计数（K1）
 *   T2  另类形态（`PASS:` 无 `[*]`）不计入（K1 不扩大）
 *   T3  stderr 上的 `[*]` 标记被计入且进 out（K2 双流捕获，stage 1 探针 A1 的修复实证）
 *   T4  子进程 rc≠0 路径：rc 透传、out 含 stderr、timedOut=false
 *   T5  超时路径：timedOut=true（K2 语义保持）
 *   T6  classifyRcFailure 四分支 + ENV_MISS 仓内/仓外边界
 *   T7  account 全状态（RED/EXEMPT/ZERO/GREEN；K6 全 SKIP→ZERO reason 含 SKIP=n）
 *   T8  buildSummaryLine 全字段与顺序（K3：SKIP=0 恒写、rc、RC_FAIL、class、phases；
 *       裸的无 class 0/0 行不可能出现）
 *   T9  buildTailLine 恒写 `/ S SKIP` 含 0（K4）
 *   T10 兼容性回归：新行可被 regress-diff.cjs 的 summary/tail 正则解析（SKIP known）
 *   T11 require 守卫不触发 main + CLI `--list` 回归（老用法零变化）
 *
 * 跑法：node tools/run-gui-suites-selftest.cjs
 * 退出码：0 全过 / 1 有失败。
 */
'use strict'
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const RUNNER = path.join(__dirname, 'run-gui-suites.cjs')
const R = require(RUNNER) // T11 同时实证：require 不触发 main（不抢锁、不起实例）

const ROOT = (() => {
  const prefer = 'C:/Temp/ecclaw-runner-selftest'
  try {
    fs.mkdirSync(prefer, { recursive: true })
    return prefer
  } catch {
    return path.join(os.tmpdir(), 'ecclaw-runner-selftest')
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

/** 造一个临时子脚本，返回绝对路径 */
const child = (name, code) => {
  const p = path.join(ROOT, name)
  fs.writeFileSync(p, code, 'utf8')
  return p
}

/** 跑一次跑批器 CLI（起子进程），返回 { stdout, stderr, rc, all } */
const runRunner = (args, env) => {
  let stdout = ''
  let stderr = ''
  let rc = 0
  try {
    stdout = execFileSync(process.execPath, [RUNNER, ...args], {
      encoding: 'utf8',
      timeout: 60000,
      windowsHide: true,
      env: { ...process.env, ...(env || {}) }
    })
  } catch (e) {
    rc = typeof e.status === 'number' ? e.status : -1
    stdout = String(e.stdout || '')
    stderr = String(e.stderr || '')
  }
  return { stdout, stderr, rc, all: stdout + stderr }
}

console.log('run-gui-suites 自测（C15）· 临时目录 ' + ROOT)
console.log('')

// ---- T1 [*] 三标记计数（K1）--------------------------------------------------------
{
  const g = 'T1'
  const c = R.countMarks('[*] PASS 甲\n[*] PASS 乙\n[*] FAIL 丙\n[*] SKIP 丁\n噪声行 PASS 不计\n')
  check(g, '三标记各自计数', c.pass === 2 && c.fail === 1 && c.skip === 2 - 1, JSON.stringify(c))
  check(g, '空输出全 0', JSON.stringify(R.countMarks('')) === '{"pass":0,"fail":0,"skip":0}')
}

// ---- T2 另类形态不计入（K1 不扩大）--------------------------------------------------
{
  const g = 'T2'
  const c = R.countMarks('PASS: 甲\nFAIL: 乙\nSKIP: 丙\n')
  check(g, 'PASS:/FAIL:/SKIP: 行首形态不被跑批器计数', c.pass === 0 && c.fail === 0 && c.skip === 0, JSON.stringify(c))
}

// ---- T3 stderr 标记计入（K2 双流捕获）-----------------------------------------------
{
  const g = 'T3'
  const p = child('child-stderr.cjs',
    "console.log('[*] PASS  stdout 一条');\nconsole.error('[*] FAIL  stderr 一条');\nprocess.exit(0)\n")
  const r = R.runChildScript(p, [], process.env)
  check(g, 'rc=0 时 stderr 的 [*] FAIL 被计数（旧实现漏计，探针 A1）', r.pass === 1 && r.fail === 1, JSON.stringify({ pass: r.pass, fail: r.fail }))
  check(g, 'stderr 内容进 out（⇒ 落日志）', r.out.includes('stderr 一条'), 'out 缺 stderr')
  check(g, 'rc=0 且未超时', r.rc === 0 && r.timedOut === false, `rc=${r.rc} timedOut=${r.timedOut}`)
}

// ---- T4 rc≠0 路径 -------------------------------------------------------------------
{
  const g = 'T4'
  const p = child('child-rc1.cjs',
    "console.log('[*] PASS 一条');\nconsole.error('Error: 夹具炸了');\nprocess.exit(7)\n")
  const r = R.runChildScript(p, [], process.env)
  check(g, 'rc 透传（7）', r.rc === 7, 'rc=' + r.rc)
  check(g, 'stdout+stderr 都在 out（stdout 在前）',
    r.out.includes('[*] PASS') && r.out.includes('Error: 夹具炸了') && r.out.indexOf('[*] PASS') < r.out.indexOf('Error:'),
    'out=' + JSON.stringify(r.out))
  check(g, '未超时', r.timedOut === false)
}

// ---- T5 超时路径（K2 语义保持）------------------------------------------------------
{
  const g = 'T5'
  const p = child('child-hang.cjs', 'setTimeout(() => {}, 60000)\n')
  const t0 = Date.now()
  const r = R.runChildScript(p, [], process.env, { timeout: 3000 })
  check(g, 'timeout 触发 timedOut=true', r.timedOut === true, JSON.stringify({ timedOut: r.timedOut, rc: r.rc }))
  check(g, '超时后进程被终止（rc≠0）', r.rc !== 0, 'rc=' + r.rc)
  check(g, '未拖满 60s（3s 上限生效）', Date.now() - t0 < 30000, (Date.now() - t0) + 'ms')
}

// ---- T6 classifyRcFailure 四分支 + ENV_MISS 边界 ------------------------------------
{
  const g = 'T6'
  check(g, 'timedOut ⇒ TIMEOUT', R.classifyRcFailure('', true).cls === 'TIMEOUT')
  check(g, 'rc≠0 无 Error 行 ⇒ TRUE_RED', R.classifyRcFailure('啥也没有\n', false).cls === 'TRUE_RED')
  check(g, 'CDP 主应用目标未就绪 ⇒ MULTI_INSTANCE_FAKE_RED',
    R.classifyRcFailure('Error: CDP 主应用目标未就绪\n', false).cls === 'MULTI_INSTANCE_FAKE_RED')
  const outside = R.classifyRcFailure(`Error: ENOENT: no such file or directory, open 'C:/definitely/outside/x.json'\n`, false)
  check(g, 'ENOENT 仓外绝对路径 ⇒ ENV_MISS', outside.cls === 'ENV_MISS', JSON.stringify(outside))
  const inside = R.classifyRcFailure(
    `Error: ENOENT: no such file or directory, open '${path.join(__dirname, 'fixtures', 'missing.json').replace(/\\/g, '/')}'\n`, false)
  check(g, 'ENOENT 仓内 fixtures 下 ⇒ TRUE_RED（不豁免）', inside.cls === 'TRUE_RED', JSON.stringify(inside))
}

// ---- T7 account 全状态（含 K6）------------------------------------------------------
{
  const g = 'T7'
  const a1 = R.account({ pass: 1, fail: 2, skip: 0, rc: 0, out: '', timedOut: false })
  check(g, 'FAIL>0 ⇒ RED class=FAIL', a1.state === 'RED' && a1.cls === 'FAIL', JSON.stringify(a1))
  const a2 = R.account({ pass: 0, fail: 0, skip: 0, rc: 1, out: "Error: ENOENT: no such file or directory, open 'C:/definitely/outside/x.json'", timedOut: false })
  check(g, 'rc≠0 ENV_MISS ⇒ EXEMPT', a2.state === 'EXEMPT' && a2.cls === 'ENV_MISS', JSON.stringify(a2))
  const a3 = R.account({ pass: 0, fail: 0, skip: 0, rc: 1, out: 'Error: CDP 主应用目标未就绪', timedOut: false })
  check(g, 'rc≠0 整族假红 ⇒ EXEMPT', a3.state === 'EXEMPT' && a3.cls === 'MULTI_INSTANCE_FAKE_RED', JSON.stringify(a3))
  const a4 = R.account({ pass: 1, fail: 0, skip: 0, rc: 1, out: 'Error: 别的原因', timedOut: false })
  check(g, 'rc≠0 其它 ⇒ RED TRUE_RED', a4.state === 'RED' && a4.cls === 'TRUE_RED', JSON.stringify(a4))
  const a5 = R.account({ pass: 0, fail: 0, skip: 0, rc: 0, out: '', timedOut: false })
  check(g, '0/0/rc=0 ⇒ ZERO', a5.state === 'ZERO' && a5.cls === 'ZERO', JSON.stringify(a5))
  check(g, 'skip=0 时 ZERO reason 不带 SKIP（K6 仅 skip>0 追加）', !a5.reason.includes('SKIP='), a5.reason)
  const a6 = R.account({ pass: 0, fail: 0, skip: 5, rc: 0, out: '', timedOut: false })
  check(g, '全 SKIP ⇒ ZERO 且 reason 含 SKIP=5（K6，探针 B2 修复）',
    a6.state === 'ZERO' && a6.reason.includes('SKIP=5'), JSON.stringify(a6))
  const a7 = R.account({ pass: 3, fail: 0, skip: 1, rc: 0, out: '', timedOut: false })
  check(g, 'PASS>0 rc=0 ⇒ GREEN', a7.state === 'GREEN' && a7.cls === '', JSON.stringify(a7))
}

// ---- T8 buildSummaryLine 全字段与顺序（K3）-------------------------------------------
{
  const g = 'T8'
  const green = R.account({ pass: 19, fail: 0, skip: 0, rc: 0, out: '', timedOut: false })
  const l1 = R.buildSummaryLine('x-e2e.cjs', { pass: 19, fail: 0, skip: 0 }, 0, green, null)
  check(g, 'skip=0 也恒写 SKIP=0（探针 C1 修复）', l1.includes(' SKIP=0'), l1)
  check(g, '字段顺序 PASS= FAIL= SKIP= 开头', /^x-e2e\.cjs: PASS=19 FAIL=0 SKIP=0$/.test(l1), l1)
  check(g, 'GREEN 不写 rc/RC_FAIL/class', !l1.includes('rc=') && !l1.includes('RC_FAIL') && !l1.includes('class='), l1)
  const redRc = R.account({ pass: 1, fail: 0, skip: 0, rc: 1, out: 'Error: 炸了', timedOut: false })
  const l2 = R.buildSummaryLine('y-e2e.cjs', { pass: 1, fail: 0, skip: 2 }, 1, redRc, null)
  check(g, 'rc≠0 写 rc=；RED 且 FAIL=0 写 RC_FAIL=1 + class=',
    l2.includes(' rc=1') && l2.includes(' RC_FAIL=1') && l2.includes(' class=TRUE_RED'), l2)
  check(g, 'SKIP 紧跟 FAIL（差分器 :160 正则依赖此序）',
    /PASS=1 FAIL=0 SKIP=2 rc=1 RC_FAIL=1 class=TRUE_RED/.test(l2), l2)
  const zero = R.account({ pass: 0, fail: 0, skip: 0, rc: 0, out: '', timedOut: false })
  const l3 = R.buildSummaryLine('z-e2e.cjs', { pass: 0, fail: 0, skip: 0 }, 0, zero, null)
  check(g, '0/0 行必带 class=ZERO（禁裸 0/0）', l3.includes('class=ZERO'), l3)
  const l4 = R.buildSummaryLine('w-e2e.cjs', { pass: 15, fail: 0, skip: 0 }, 0, green,
    { phases: ['p1', 'p2', 'p3'], skipped: ['p4'] })
  check(g, 'phases/phases_skipped 落在行尾', /class=.*$/.test(l4) === false && l4.endsWith('phases=p1,p2,p3 phases_skipped=p4 reason=reused_user_instance'), l4)
}

// ---- T9 buildTailLine 恒写 SKIP（K4）--------------------------------------------------
{
  const g = 'T9'
  check(g, 'skip=0 收尾行也带 / 0 SKIP', R.buildTailLine({ pass: 6, fail: 0, skip: 0 }) === '断言合计：6 PASS / 0 FAIL / 0 SKIP', R.buildTailLine({ pass: 6, fail: 0, skip: 0 }))
  check(g, 'skip>0 收尾行带 / n SKIP', R.buildTailLine({ pass: 6, fail: 1, skip: 3 }) === '断言合计：6 PASS / 1 FAIL / 3 SKIP')
}

// ---- T10 差分器正则兼容性回归（regress-diff.cjs :160 / :189 逐字复制）----------------
{
  const g = 'T10'
  const SUMMARY_RE = /^(\S+):\s*PASS=(\d+)\s+FAIL=(\d+)(?:\s+SKIP=(\d+))?/
  const TAIL_RE = /(\d+)\s*PASS\s*\/\s*(\d+)\s*FAIL(?:\s*\/\s*(\d+)\s*SKIP)?/i
  const green = R.account({ pass: 4, fail: 0, skip: 0, rc: 0, out: '', timedOut: false })
  const line = R.buildSummaryLine('demo-suite.cjs', { pass: 4, fail: 0, skip: 0 }, 0, green, null)
  const m = SUMMARY_RE.exec(line)
  check(g, '新 summary 行被 :160 正则命中', !!m, line)
  check(g, 'SKIP=0 被解析为已知 0（三态收敛）', !!m && m[4] === '0', m && m[4])
  const redRc = R.account({ pass: 4, fail: 0, skip: 2, rc: 1, out: 'Error: x', timedOut: false })
  const m2 = SUMMARY_RE.exec(R.buildSummaryLine('demo-suite.cjs', { pass: 4, fail: 0, skip: 2 }, 1, redRc, null))
  check(g, '带 rc=/RC_FAIL=/class= 的行不干扰 SKIP 解析', !!m2 && m2[4] === '2', m2 && m2[4])
  const t = TAIL_RE.exec(R.buildTailLine({ pass: 4, fail: 0, skip: 0 }))
  check(g, '新收尾行被 :189 正则命中且 SKIP 组=0', !!t && t[3] === '0', JSON.stringify(t && t.slice(1)))
}

// ---- T11 require 守卫 + CLI --list 回归 -----------------------------------------------
{
  const g = 'T11'
  check(g, '导出的纯函数齐全', ['countMarks', 'runChildScript', 'execSuite', 'classifyRcFailure', 'account', 'buildSummaryLine', 'buildTailLine'].every((k) => typeof R[k] === 'function'))
  const logDir = process.env.ECCLAW_LOG_DIR || 'C:/Temp/ecclaw-verify'
  const lockBefore = fs.existsSync(path.join(logDir, 'gui-runner.lock'))
  let out = ''
  let rc = 0
  try {
    out = execFileSync(process.execPath, [RUNNER, '--list'], { encoding: 'utf8', timeout: 60000, windowsHide: true })
  } catch (e) {
    rc = e.status ?? 1
    out = String(e.stdout || '') + String(e.stderr || '')
  }
  check(g, '--list 退出码 0（老用法不变）', rc === 0, 'rc=' + rc)
  check(g, '--list 输出三张表', out.includes('SELF(') && out.includes('ISOLATED(') && out.includes('REAL('), out.slice(0, 200))
  const lockAfter = fs.existsSync(path.join(logDir, 'gui-runner.lock'))
  check(g, 'require + --list 全程不抢跑批器锁', lockBefore === lockAfter, `before=${lockBefore} after=${lockAfter}`)
}

// ---- T12 ensureLogDir：目录不存在 / 已存在 / 路径是文件（C16 · C15-F1）------------
{
  const g = 'T12'
  const stamp = Date.now()
  const missingDir = path.join(ROOT, `T12-new-${stamp}`)
  const existingDir = path.join(ROOT, `T12-exist-${stamp}`)
  const filePath = path.join(ROOT, `T12-file-${stamp}`)

  const r1 = R.ensureLogDir(missingDir)
  check(g, '目录不存在 ⇒ 自建成功', r1.ok === true && r1.created === true, JSON.stringify(r1))
  check(g, '自建后目录真实存在', fs.existsSync(missingDir) === true, missingDir)
  check(g, '自建的是目录不是文件', fs.statSync(missingDir).isDirectory() === true)

  fs.mkdirSync(existingDir, { recursive: true })
  fs.writeFileSync(path.join(existingDir, 'keep.txt'), 'x', 'utf8')
  const r2 = R.ensureLogDir(existingDir)
  check(g, '目录已存在 ⇒ ok 且 created=false（行为逐字不变）', r2.ok === true && r2.created === false, JSON.stringify(r2))
  check(g, '已存在目录里的文件没被动', fs.existsSync(path.join(existingDir, 'keep.txt')) === true)

  fs.writeFileSync(filePath, 'not a dir', 'utf8')
  const r3 = R.ensureLogDir(filePath)
  check(g, '路径是文件 ⇒ ok=false（不静默吞掉）', r3.ok === false, JSON.stringify(r3))
  check(g, '失败原因非空且点到路径', !!r3.reason && r3.reason.length > 0 && r3.dir === filePath, JSON.stringify(r3))
}

// ---- T13 本轮意图载荷 + 落盘（C16 · C15-F4 数据源）-------------------------------
{
  const g = 'T13'
  const scope = R.buildRunScope({
    round_id: 'r-1',
    started_at: '2026-12-02T00:00:00.000Z',
    finished_at: '2026-12-02T00:10:00.000Z',
    picked: ['agent-guard'],
    only: '',
    selected: ['agent-guard-e2e.cjs'],
    ran: ['agent-guard-e2e.cjs']
  })
  check(g, '七个字段齐全', ['round_id', 'started_at', 'finished_at', 'picked', 'only', 'selected', 'ran'].every((k) => k in scope), JSON.stringify(Object.keys(scope)))
  check(g, 'picked/selected/ran 都是数组', Array.isArray(scope.picked) && Array.isArray(scope.selected) && Array.isArray(scope.ran))
  const dir = path.join(ROOT, `T13-scope-${Date.now()}`)
  fs.mkdirSync(dir, { recursive: true })
  const w = R.writeRunScope(dir, scope)
  check(g, 'scope 落盘 ok', w.ok === true && path.basename(w.path) === 'gui-run-scope.json', JSON.stringify(w))
  const back = JSON.parse(fs.readFileSync(w.path, 'utf8'))
  check(g, '落盘内容与载荷一致（可被差分器消费）', JSON.stringify(back) === JSON.stringify(scope), JSON.stringify(back))
  const w2 = R.writeRunScope(dir, scope)
  check(g, '重复落盘幂等', w2.ok === true)
}

// ---- T14 F1 端到端：ECCLAW_LOG_DIR 指向不存在目录 ⇒ 自建后正常走（不再崩溃）------
{
  const g = 'T14'
  const dir = path.join(ROOT, `T14-logdir-${Date.now()}`)
  const r = runRunner(['zzz-nonexistent-suite'], { ECCLAW_LOG_DIR: dir })
  check(g, '目录不存在时跑批器把它自建了', fs.existsSync(dir) === true, dir)
  check(g, '不再是「跑批器崩溃」', !r.all.includes('跑批器崩溃'), r.all.slice(0, 200))
  check(g, '走到套件匹配这一步并给出明确报错', r.all.includes('没有匹配的套件'), r.all.slice(0, 200))
  check(g, '退出码非 0（2）', r.rc === 2, 'rc=' + r.rc)
}

// ---- T15 F1 失败面：ECCLAW_LOG_DIR 指向一个已存在的文件 ⇒ 清晰报错、不静默 ------
{
  const g = 'T15'
  const filePath = path.join(ROOT, `T15-file-${Date.now()}`)
  fs.writeFileSync(filePath, 'not a dir', 'utf8')
  const r = runRunner(['zzz-nonexistent-suite'], { ECCLAW_LOG_DIR: filePath })
  check(g, '退出码非 0', r.rc !== 0, 'rc=' + r.rc)
  check(g, '报错文案点名该路径', r.all.includes(filePath), r.all.slice(0, 300))
  check(g, '报错文案说清是日志目录建不出来', r.all.includes('无法创建日志目录'), r.all.slice(0, 300))
  check(g, '不静默继续跑批（没落到「没有匹配的套件」之前就退出）', !r.all.includes('没有匹配的套件'), r.all.slice(0, 300))
  check(g, '不是 ENOENT 崩溃（自建失败 ≠ 目录不存在）', !r.all.includes('ENOENT'), r.all.slice(0, 300))
}

console.log('')
console.log(`=== 自测结果：PASS ${passCount} / FAIL ${failures.length}`)
if (failures.length) {
  for (const f of failures) console.log('  FAILED: ' + f)
  process.exit(1)
}
console.log('=== 全部通过')
process.exit(0)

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
const net = require('node:net')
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

/* ---------------- T20 · C56 环 2：沙箱实例登记表 + 跨进程回收（新增组） ----------------
 *
 * 组号说明：C56 环 2 新增的组用 **T20**（T1–T19 已被历链占用；T17 是 C18 的
 * 「夹具世代 preflight」组、T18 是 C19 的「PS 输出捕获解码层」组、T19 是既有的
 * 其它组）⇒ 组名不重名 ⇒ 按组统计断言数时不会被历史组污染。
 * ---------------------------------------------------------------------------
 *
 * 覆盖：登记 / 同 pid 幂等 / 注销 / 按 scope+roundId 过滤 / 回收只动命中项且只调一次终止。
 * 全程**不起 Electron、不杀任何真实进程**（终止函数注入假实现）⇒ 仍是纯 node 自测。
 * 登记表路径用 ECCLAW_SANDBOX_REGISTRY 覆盖到临时目录 ⇒ 不碰真实轮次的表。
 */
{
  const regFile = path.join(ROOT, 'sandbox-instances-selftest.json')
  process.env.ECCLAW_SANDBOX_REGISTRY = regFile
  const LIB = require(path.join(__dirname, 'lib', 'launch-sandbox-instance.cjs'))
  const dropReg = () => { try { fs.unlinkSync(regFile) } catch { /* 不存在 */ } }
  dropReg()

  const inst = {
    pid: 900001,
    port: 9243,
    desktopName: 'ecclaw-t9243',
    userDataDir: 'C:/Temp/ecclaw-verify/selftest-ph106'
  }
  const iso = {
    pid: 900002,
    port: 9244,
    desktopName: 'ecclaw-t9244',
    userDataDir: 'C:/Temp/ecclaw-verify/selftest-iso'
  }
  LIB.registerSandboxInstance(inst, { scope: 'self', roundId: 'round-A' })
  check('T20', '登记后表里有一条', LIB.listSandboxInstances().length === 1)
  LIB.registerSandboxInstance(inst, { scope: 'self', roundId: 'round-A' })
  check('T20', '同 pid 重复登记幂等（不产生第二条）', LIB.listSandboxInstances().length === 1)
  const row = LIB.listSandboxInstances()[0]
  check(
    'T20',
    '条目字段完整（port / userDataDir / scope / roundId）',
    row.port === 9243 &&
      row.userDataDir === inst.userDataDir &&
      row.scope === 'self' &&
      row.roundId === 'round-A'
  )
  LIB.registerSandboxInstance(iso, { scope: 'isolated', roundId: 'round-A' })
  check('T20', '按 scope 过滤只取命中项', LIB.listSandboxInstances({ scope: 'self' }).length === 1)
  check('T20', '按 roundId 过滤只取命中项', LIB.listSandboxInstances({ roundId: 'round-A' }).length === 2)
  check(
    'T20',
    '按 scope+roundId 组合过滤',
    LIB.listSandboxInstances({ scope: 'isolated', roundId: 'round-A' }).length === 1
  )
  check(
    'T20',
    '轮次不匹配的条目取不到',
    LIB.listSandboxInstances({ scope: 'self', roundId: 'round-B' }).length === 0
  )

  const killedDirs = []
  const out = LIB.reclaimSandboxInstances({
    scope: 'self',
    roundId: 'round-A',
    kill: (dir) => { killedDirs.push(dir); return { ok: true, pids: [111] } }
  })
  check('T20', '回收只动命中 scope+roundId 的条目', out.length === 1 && out[0].pid === 900001)
  check(
    'T20',
    '终止函数只对命中项调用一次（非命中 scope 不误杀）',
    killedDirs.length === 1 && killedDirs[0] === inst.userDataDir
  )
  check('T20', '回收后命中条目已注销', LIB.listSandboxInstances({ scope: 'self' }).length === 0)
  LIB.unregisterSandboxInstance(900002)
  check('T20', '注销后表空', LIB.listSandboxInstances().length === 0)
  dropReg()
}

/* ---------------- T22 · E81：L1 全量实跑登记自动接线（新增组） ----------------
 *
 * 覆盖：跑批器跑完后自动把「本轮是 L1 全量」写进实跑登记表（只追加、不改历史条目）。
 * 全程**不起 Electron、不跑任何真实套件**：summary / scope / 登记表全是**自造夹具**，
 * 落在临时目录（ROOT）⇒ **不碰真表** `docs/relay/l1-full-runs.json`。
 * 组号说明：T1–T21 已被历链占用（T17 = C18 夹具世代 preflight · T18 = C19 PS 解码层
 * · T19 = 既有其它组 · T20 = C56 环 2 沙箱实例登记表 · T21 = 回收进程树 taskkill 噪音组）
 * ⇒ 本组用 T22，不重名。
 * ---------------------------------------------------------------------------
 */
{
  const g = 'T22'
  const regFile = path.join(ROOT, 'l1-registry-selftest.json')
  const sumFile = path.join(ROOT, 'l1-summary-selftest.txt')
  const scopeFile = path.join(ROOT, 'l1-scope-selftest.json')
  const drop = () => {
    for (const f of [regFile, sumFile, scopeFile]) {
      try { fs.unlinkSync(f) } catch { /* 不存在 */ }
    }
  }
  drop()

  // 自造夹具：2 个套件 · PASS 3 / FAIL 1 / SKIP 1（有一红套件 ⇒ 登记表照实写）
  const FAKE_SUMMARY = [
    'phase001-e2e: PASS=2 FAIL=0 SKIP=0',
    'phase002-e2e: PASS=1 FAIL=1 SKIP=1',
    '=== ZERO: 0 个零断言套件 ===',
    ''
  ].join('\n')
  const FAKE_SCOPE = {
    round_id: 'selftest-round',
    started_at: '2026-12-28T00:00:00.000Z',
    finished_at: '2026-12-28T00:10:00.000Z',
    picked: [],
    only: '',
    selected: ['phase001-e2e', 'phase002-e2e'],
    ran: ['phase001-e2e', 'phase002-e2e']
  }
  const BASE_REGISTRY = {
    schema: 'ecclaw/l1-full-runs@1',
    note: 'selftest',
    runs: [
      { stage: 'E00', stage_ordinal: 1, date: '2026-12-01', suites: 9, pass: 9, fail: 0, skip: 0, summary: 'x' }
    ]
  }
  const writeFixture = (scopeObj) => {
    fs.writeFileSync(sumFile, FAKE_SUMMARY, 'utf8')
    fs.writeFileSync(scopeFile, JSON.stringify(scopeObj, null, 2) + '\n', 'utf8')
    fs.writeFileSync(regFile, JSON.stringify(BASE_REGISTRY, null, 2) + '\n', 'utf8')
  }
  const plan = (opts) =>
    R.planL1AutoRecord(Object.assign(
      {
        summaryText: FAKE_SUMMARY,
        scopeText: JSON.stringify(FAKE_SCOPE),
        stage: 'E81',
        stageOrdinal: 302,
        date: '2026-12-28',
        registry: BASE_REGISTRY,
        summaryPath: 'C:/Temp/ecclaw-runner-selftest/gui-summary.txt'
      },
      opts || {}
    ))

  // ① 导出面
  check(g, '① planL1AutoRecord 是导出函数', typeof R.planL1AutoRecord === 'function')
  check(g, '① autoRecordL1Run 是导出函数', typeof R.autoRecordL1Run === 'function')

  // ② 缺参数 ⇒ 不登记（不崩）
  const miss = plan({ stage: '', stageOrdinal: NaN })
  check(g, '② 缺 stage/ordinal ⇒ missing-args 且不产生 next',
    miss.status === 'missing-args' && miss.next === null, JSON.stringify(miss.status))

  // ③ scope 缺失 ⇒ 跳过（无法判定是否全量轮）
  const noScope = plan({ scopeText: null })
  check(g, '③ scope 缺失 ⇒ skipped（不登记）',
    noScope.status === 'skipped' && noScope.next === null, noScope.status)

  // ④ 定向轮 ⇒ 主动跳过（不是 L1 全量）
  const targeted = plan({ scopeText: JSON.stringify(Object.assign({}, FAKE_SCOPE, { picked: ['phase001-e2e'] })) })
  check(g, '④ 定向轮（picked 非空）⇒ skipped（不登记）',
    targeted.status === 'skipped' && targeted.next === null, targeted.status)
  const onlyTable = plan({ scopeText: JSON.stringify(Object.assign({}, FAKE_SCOPE, { only: 'real' })) })
  check(g, '④ only 非空 ⇒ skipped（不登记）',
    onlyTable.status === 'skipped' && onlyTable.next === null, onlyTable.status)

  // ⑤ 全量轮 ⇒ 登记内容正确
  const ok = plan()
  check(g, '⑤ 全量轮 ⇒ recorded', ok.status === 'recorded',
    JSON.stringify(ok.status) + ' ' + JSON.stringify(ok.reasons))
  check(g, '⑤ 条目计数正确（2 套 · PASS 3 / FAIL 1 / SKIP 1）',
    !!ok.run && ok.run.suites === 2 && ok.run.pass === 3 && ok.run.fail === 1 && ok.run.skip === 1,
    ok.run ? JSON.stringify(ok.run) : 'null')
  check(g, '⑤ 条目带 stage / ordinal / date',
    !!ok.run && ok.run.stage === 'E81' && ok.run.stage_ordinal === 302 && ok.run.date === '2026-12-28',
    ok.run ? JSON.stringify(ok.run) : 'null')

  // ⑥ 只追加：历史条目逐字不变，新条目追加在末尾
  check(g, '⑥ 历史条目逐字不变（只追加）',
    JSON.stringify(ok.next.runs[0]) === JSON.stringify(BASE_REGISTRY.runs[0]),
    JSON.stringify(ok.next.runs[0]))
  check(g, '⑥ 新条目追加在末尾且条目数 +1',
    ok.next.runs.length === 2 && ok.next.runs[1].stage === 'E81', String(ok.next.runs.length))

  // ⑦ 校验不过 ⇒ 拒绝登记
  const mismatch = plan({ scopeText: JSON.stringify(Object.assign({}, FAKE_SCOPE, { ran: ['phase001-e2e'] })) })
  check(g, '⑦ selected≠ran ⇒ rejected（不登记）',
    mismatch.status === 'rejected' && mismatch.next === null, mismatch.status)
  const countMismatch = plan({
    scopeText: JSON.stringify(Object.assign({}, FAKE_SCOPE, { selected: ['a', 'b', 'c'], ran: ['a', 'b', 'c'] }))
  })
  check(g, '⑦ ran≠套件数 ⇒ rejected（不登记）',
    countMismatch.status === 'rejected' && countMismatch.next === null, countMismatch.status)

  // ⑧ 阶段序不递增 / stage 重复 ⇒ 拒绝
  const oldOrd = plan({ stageOrdinal: 1 })
  check(g, '⑧ stage_ordinal 不大于现有最大 ⇒ error（不登记）',
    oldOrd.status === 'error' && oldOrd.next === null, oldOrd.status)
  const dup = plan({ stage: 'E00', stageOrdinal: 302 })
  check(g, '⑧ stage 重复 ⇒ error（不登记）', dup.status === 'error' && dup.next === null, dup.status)

  // ⑨ 有盘部分：真写盘 ⇒ 临时登记表多一条、历史条目逐字不变
  writeFixture(FAKE_SCOPE)
  const auto = R.autoRecordL1Run({
    summaryPath: sumFile,
    scopePath: scopeFile,
    stage: 'E81',
    stageOrdinal: 302,
    date: '2026-12-28',
    registryPath: regFile
  })
  check(g, '⑨ autoRecordL1Run 真写盘 ⇒ recorded',
    auto.status === 'recorded', JSON.stringify(auto.status) + ' ' + JSON.stringify(auto.reasons))
  const regAfter = JSON.parse(fs.readFileSync(regFile, 'utf8'))
  check(g, '⑨ 写盘后条目数 2 且末条是 E81 / 序 302',
    regAfter.runs.length === 2 && regAfter.runs[1].stage === 'E81' && regAfter.runs[1].stage_ordinal === 302,
    JSON.stringify(regAfter.runs))
  check(g, '⑨ 写盘后历史条目逐字不变',
    JSON.stringify(regAfter.runs[0]) === JSON.stringify(BASE_REGISTRY.runs[0]),
    JSON.stringify(regAfter.runs[0]))

  // ⑩ dry-run 只校验不落盘
  writeFixture(FAKE_SCOPE)
  const beforeBytes = fs.readFileSync(regFile).length
  const dry = R.autoRecordL1Run({
    summaryPath: sumFile,
    scopePath: scopeFile,
    stage: 'E81',
    stageOrdinal: 302,
    date: '2026-12-28',
    registryPath: regFile,
    dryRun: true
  })
  check(g, '⑩ dry-run ⇒ 状态 dry-run', dry.status === 'dry-run', dry.status)
  check(g, '⑩ dry-run ⇒ 登记表字节数不变（未落盘）',
    fs.readFileSync(regFile).length === beforeBytes, beforeBytes + ' -> ' + fs.readFileSync(regFile).length)

  // ⑪ 有盘部分读不到东西 ⇒ 只告警不抛（登记不拖累跑批）
  let threw = false
  try {
    R.autoRecordL1Run({
      summaryPath: path.join(ROOT, 'no-such-summary.txt'),
      scopePath: scopeFile, stage: 'E81', stageOrdinal: 302, registryPath: regFile
    })
  } catch (e) { threw = true }
  check(g, '⑪ 读不到 summary ⇒ 不抛（只告警）', threw === false)
  let threw2 = false
  try {
    R.autoRecordL1Run({
      summaryPath: sumFile,
      scopePath: scopeFile, stage: 'E81', stageOrdinal: 302,
      registryPath: path.join(ROOT, 'no-such-registry.json')
    })
  } catch (e) { threw2 = true }
  check(g, '⑪ 读不到登记表 ⇒ 不抛（只告警）', threw2 === false)

  // ⑫ 源码级：接线点在 scope 写盘之后、退出判定之前；退出码零变化
  const runnerSrc = fs.readFileSync(RUNNER, 'utf8')
  const iScopeWrite = runnerSrc.indexOf('const scopeWrite = writeRunScope(dirs.runDir, scopePayload)')
  const iAuto = runnerSrc.indexOf('autoRecordL1Run({')
  // 退出判定必须取**自动登记调用之后**的那一处（源码别处也可能有同名字面量）
  const iExit = runnerSrc.indexOf('process.exit(bad ? 1 : 0)', iAuto)
  check(g, '⑫ 自动登记调用在 scope 写盘之后、退出判定之前',
    iScopeWrite > 0 && iAuto > iScopeWrite && iExit > iAuto,
    'scope=' + iScopeWrite + ' auto=' + iAuto + ' exit=' + iExit)
  check(g, '⑫ 退出码仍只由 bad 决定（process.exit(bad ? 1 : 0) 逐字在）', iExit > 0)
  check(g, '⑫ 登记结果不参与退出码（源码里没有以登记结果决定退出的写法）',
    !/process\.exit\([^)]*l1[^)]*\)/.test(runnerSrc) && !/exitCode\s*=\s*[^;]*l1/i.test(runnerSrc))

  // ⑬ CLI：新参数不破坏老用法（--list 仍退出 0 并列出四张表）
  let listOut = ''
  let listRc = 0
  try {
    listOut = execFileSync(process.execPath, [RUNNER, '--list', '--l1-stage=E81', '--l1-stage-ordinal=302'], {
      encoding: 'utf8', timeout: 60000, windowsHide: true
    })
  } catch (e) {
    listRc = typeof e.status === 'number' ? e.status : -1
    listOut = String(e.stdout || '')
  }
  check(g, '⑬ --list 带新参数仍退出 0 并列出四张表',
    listRc === 0 && /SELF\(/.test(listOut) && /ISOLATED\(/.test(listOut) &&
      /FIXTURE\(/.test(listOut) && /REAL\(/.test(listOut),
    'rc=' + listRc + ' ' + listOut.slice(0, 200))

  drop()
}

/**
 * 收尾（打印结果并退出）。
 * T16 是**异步**用例（要等端口释放窗口）⇒ 收尾改由 T16 链尾调用，
 * 语义与原先的同步收尾逐字一致（同样的 PASS/FAIL 计数口径、同样的退出码）。
 */
const finish = () => {
  console.log('')
  console.log(`=== 自测结果：PASS ${passCount} / FAIL ${failures.length}`)
  if (failures.length) {
    for (const f of failures) console.log('  FAILED: ' + f)
    process.exit(1)
  }
  console.log('=== 全部通过')
  process.exit(0)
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
  check(g, '--list 输出四张表', out.includes('SELF(') && out.includes('ISOLATED(') && out.includes('REAL('), out.slice(0, 200))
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
  // C24：锁恒在稳定根 ⇒ E2E 用临时 ECCLAW_LOG_ROOT 把全局锁隔离，不干扰真实跑批
  const r = runRunner(['zzz-nonexistent-suite'], {
    ECCLAW_LOG_DIR: dir,
    ECCLAW_LOG_ROOT: path.join(ROOT, `T14-root-${Date.now()}`)
  })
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
  const r = runRunner(['zzz-nonexistent-suite'], {
    ECCLAW_LOG_DIR: filePath,
    ECCLAW_LOG_ROOT: path.join(ROOT, `T15-root-${Date.now()}`)
  })
  check(g, '退出码非 0', r.rc !== 0, 'rc=' + r.rc)
  check(g, '报错文案点名该路径', r.all.includes(filePath), r.all.slice(0, 300))
  check(g, '报错文案说清是日志目录建不出来', r.all.includes('无法创建日志目录'), r.all.slice(0, 300))
  check(g, '不静默继续跑批（没落到「没有匹配的套件」之前就退出）', !r.all.includes('没有匹配的套件'), r.all.slice(0, 300))
  check(g, '不是 ENOENT 崩溃（自建失败 ≠ 目录不存在）', !r.all.includes('ENOENT'), r.all.slice(0, 300))
}

// ---- T16 端口释放核验形态矩阵（C17 · C16-F6）---------------------------------------
// 形态矩阵（Stage 1 §7）：端口空闲 / 端口被占（本地 TCP server）/ 停后延迟释放 /
// 兜底后仍占用 ⇒ **不起 Electron**，只起 Node 本地 TCP 监听器；探针走真实 TCP connect。
;(async () => {
  const g = 'T16'

  /** 起一个本地 TCP server 占端口（Node 自身进程 ⇒ 端口上确实有人在 LISTENING） */
  const listen = (port) =>
    new Promise((resolve, reject) => {
      const s = net.createServer((c) => c.destroy())
      s.on('error', reject)
      s.listen(port, '127.0.0.1', () => resolve(s))
    })
  const close = (s) => new Promise((resolve) => s.close(() => resolve()))
  /** 拿一个当前空闲的端口号（先占再放） */
  const freePort = async () => {
    const s = await listen(0)
    const p = s.address().port
    await close(s)
    return p
  }
  /** 假停机（自测绝不真去杀进程，也不起 Electron） */
  const fakeStop = (port) => ({
    port, ok: true, timedOut: false, status: 0, error: null, stdout: `killed: fake-${port}`, elapsedMs: 1
  })

  // ① 端口空闲 ⇒ 核验通过、无告警
  {
    const port = await freePort()
    const r = await R.releasePortWithFallback(port, { stop: fakeStop, probe: R.defaultPortProbe })
    check(g, '① 端口空闲 ⇒ released=true', r.released === true, JSON.stringify(r))
    check(g, '① 端口空闲 ⇒ 无告警', r.warning === null, JSON.stringify(r.warning))
    check(g, '① 端口空闲 ⇒ 只处置 1 轮（不触发兜底）', r.rounds.length === 1, JSON.stringify(r.rounds.map((x) => x.round)))
  }

  // ② 端口被占 + 停后延迟释放 ⇒ 等待窗口内释放 ⇒ 不告警
  {
    const port = await freePort()
    const srv = await listen(port)
    let stops = 0
    const stop = (p) => {
      stops++
      setTimeout(() => {
        close(srv).catch(() => {})
      }, 600)
      return fakeStop(p)
    }
    const r = await R.releasePortWithFallback(port, {
      stop, probe: R.defaultPortProbe, waitTimeoutMs: 15000, pollMs: 100
    })
    check(g, '② 停后延迟释放 ⇒ released=true（不告警）', r.released === true && r.warning === null,
      JSON.stringify({ released: r.released, warning: r.warning }))
    check(g, '② 延迟释放只处置 1 轮（不触发兜底）', r.rounds.length === 1 && stops === 1,
      `rounds=${r.rounds.length} stops=${stops}`)
    await close(srv).catch(() => {})
  }

  // ③ 兜底后仍占用 ⇒ 告警 fires；处置轮次 = 2（1 + 恰好 1 轮兜底）
  {
    const port = await freePort()
    const srv = await listen(port)
    let stops = 0
    const stop = (p) => {
      stops++
      return fakeStop(p)
    }
    const r = await R.releasePortWithFallback(port, {
      stop, probe: R.defaultPortProbe, waitTimeoutMs: 1200, pollMs: 100, findPids: () => [111, 222]
    })
    check(g, '③ 兜底后仍占用 ⇒ released=false', r.released === false, JSON.stringify({ released: r.released }))
    check(g, '③ 兜底后仍占用 ⇒ 处置轮次=2（1 + 恰好 1 轮兜底）', r.rounds.length === 2 && stops === 2,
      `rounds=${r.rounds.length} stops=${stops}`)
    check(g, '③ 告警 stdout 行带 !! 前缀', !!r.warning && r.warning.stdout.startsWith('!!'),
      r.warning && r.warning.stdout)
    check(g, '③ 告警文案含端口号', !!r.warning && r.warning.stdout.includes(String(port)),
      r.warning && r.warning.stdout)
    check(g, '③ 告警文案含 LISTENING 与残留 pid 与轮次',
      !!r.warning && /LISTENING/.test(r.warning.stdout) && /111,222/.test(r.warning.stdout) && /2/.test(r.warning.stdout),
      r.warning && r.warning.stdout)
    await close(srv).catch(() => {})
  }

  // ④ 告警落点：summary 独立小节（缩进两格），且**不得**命中差分器正则
  {
    const r3 = {
      warning: R.buildPortResidueWarning(9238, true, [1145244, 1153148], 2)
    }
    const section = R.buildPortResidueSection([r3.warning.entry + ' · 场景=REAL 族收尾'])
    check(g, '④ summary 小节 = 标题行 + 条目', section.length === 2 && section[0].startsWith('=== 端口残留'),
      JSON.stringify(section))
    check(g, '④ summary 条目缩进两格', section[1].startsWith('  - '), JSON.stringify(section))
    check(g, '④ summary 小节不产生 ^(\\S+): PASS= 形态的行（差分器不受影响）',
      section.every((l) => !/^(\S+):\s*PASS=/.test(l)), JSON.stringify(section))
    check(g, '④ 无残留时小节为空（不产噪声行）', R.buildPortResidueSection([]).length === 0)
  }

  // ⑤ 退出码口径：端口残留是环境态 ⇒ **不改变**本轮退出码（不并入 bad）
  {
    const src = fs.readFileSync(RUNNER, 'utf8')
    check(g, '⑤ 跑批器退出码仍是 bad ? 1 : 0', /process\.exit\(bad \? 1 : 0\)/.test(src))
    check(g, '⑤ 没有把端口残留写进退出码判定的写法',
      !/process\.exit\([^)]*(residue|portResidue|RESIDUE)/i.test(src))
    const badIncs = src.split('\n').filter((l) => /bad\s*\+=/.test(l))
    check(g, '⑤ bad 只自增一次且不含端口残留变量', badIncs.length === 1 && !/residue/i.test(badIncs[0]),
      JSON.stringify(badIncs))
  }

  // ⑥ 结构化 stopPort 结果 + 新导出齐全 + 真实 TCP 探针口径
  {
    const names = ['stopPort', 'defaultPortProbe', 'isPortListening', 'waitPortReleased',
      'findPortOwnerPids', 'buildPortResidueWarning', 'buildPortResidueSection',
      'releasePortWithFallback', 'precleanPort']
    check(g, '⑥ 新导出齐全（既有导出一个不删）', names.every((k) => typeof R[k] === 'function'),
      JSON.stringify(names.filter((k) => typeof R[k] !== 'function')))
    const port = await freePort()
    check(g, '⑥ isPortListening 对空闲端口返回 false', (await R.isPortListening(port)) === false)
    const srv = await listen(port)
    check(g, '⑥ isPortListening 对被占端口返回 true（TCP connect 探针）',
      (await R.isPortListening(port)) === true)
    const pids = R.findPortOwnerPids(port)
    check(g, '⑥ findPortOwnerPids 能取到占用 pid（含本进程 pid）', Array.isArray(pids) && pids.includes(process.pid),
      JSON.stringify(pids))
    await close(srv).catch(() => {})
    const w = await R.waitPortReleased(port, { timeoutMs: 3000, pollMs: 100 })
    check(g, '⑥ waitPortReleased 对已释放端口立即返回 released=true', w.released === true, JSON.stringify(w))
  }

  // ⑦ stopPort 结构化结果字段（不真去杀任何进程 ⇒ 用注入的 stop 验证形状）
  {
    const r = await R.releasePortWithFallback(9247, {
      stop: (p) => ({ port: p, ok: false, timedOut: true, status: null, error: 'ETIMEDOUT', stdout: '', elapsedMs: 60034 }),
      probe: () => true,
      waitTimeoutMs: 100,
      pollMs: 50,
      findPids: () => []
    })
    check(g, '⑦ 停机超时（timedOut）仍被记进处置轮次（可核验）', r.rounds[0].stop.timedOut === true,
      JSON.stringify(r.rounds[0].stop))
    check(g, '⑦ 超时 + 仍占用 ⇒ 告警且端口判定为 LISTENING', r.released === false && r.stillListening === true,
      JSON.stringify({ released: r.released, stillListening: r.stillListening }))
  }

  // ---- T17 夹具世代 preflight 接入（C18 · Stage 1 §9 #5）---------------------------
  // 既有 87 条断言逐字保留；本组**只增不改**。端到端部分只起一个 node 诱饵
  // （**不起 Electron**、不跑任何套件）⇒ 跑批器在 preflight 处 fail-closed 即止。
  {
    const g = 'T17'
    const fg = require(path.join(__dirname, 'fixture-guard.cjs'))
    const { spawn } = require('node:child_process')

    // ① 接入点纯函数：需要哪些夹具端口（按本轮选中的套件源码判定）
    check(g, '① detectFixturePorts 是导出函数', typeof R.detectFixturePorts === 'function')
    check(g, '① 空套件集合 ⇒ 无需夹具', JSON.stringify(R.detectFixturePorts([])) === '[]')
    check(g, '① 8897 族套件 ⇒ [8897]',
      JSON.stringify(R.detectFixturePorts(['agent-guard-e2e.cjs'])) === '[8897]',
      JSON.stringify(R.detectFixturePorts(['agent-guard-e2e.cjs'])))
    check(g, '① 8898 族套件 ⇒ [8898]',
      JSON.stringify(R.detectFixturePorts(['phase3p-e2e.cjs'])) === '[8898]',
      JSON.stringify(R.detectFixturePorts(['phase3p-e2e.cjs'])))
    check(g, '① 两族兼有 ⇒ [8897,8898]',
      JSON.stringify(R.detectFixturePorts(['export-guard-e2e.cjs'])) === '[8897,8898]',
      JSON.stringify(R.detectFixturePorts(['export-guard-e2e.cjs'])))
    check(g, '① 不需要夹具的套件 ⇒ []',
      JSON.stringify(R.detectFixturePorts(['phase130-e2e.cjs'])) === '[]',
      JSON.stringify(R.detectFixturePorts(['phase130-e2e.cjs'])))
    check(g, '① localhost:8897 形态也认（scope 族用的是 localhost）',
      JSON.stringify(R.detectFixturePorts(['scope-e2e.cjs'])) === '[8897]',
      JSON.stringify(R.detectFixturePorts(['scope-e2e.cjs'])))

    // ② 接入顺序（源码级）
    const src = fs.readFileSync(RUNNER, 'utf8')
    const iLock = src.indexOf('acquireRunnerLock(lockFile)')
    const iSel = src.indexOf('const selectedSuites')
    const iPre = src.indexOf('fg.preflight(')
    // C24：summary 路径改为 path.join(dirs.runDir, 'gui-summary.txt') ⇒ 锚点跟随真实写盘点
    const iSum = src.indexOf('const sumFile =')
    check(g, '② preflight 落在套件筛选之后', iSel > 0 && iPre > iSel, `sel=${iSel} pre=${iPre}`)
    check(g, '② preflight 落在取锁之后', iLock > 0 && iPre > iLock, `lock=${iLock} pre=${iPre}`)
    check(g, '② 正常 summary 落盘仍在 preflight 之后（abort 分支自写 ABORT-only summary）',
      iPre > 0 && iSum > iPre, `pre=${iPre} sum=${iSum}`)
    check(g, '② 夹具端口绝不进 precleanPort（禁按端口裸杀）',
      !/precleanPort\(\s*(8897|8898)/.test(src))
    check(g, '② precleanPort 只用于调试端口',
      /precleanPort\(ISOLATED_CDP_PORT/.test(src) && /precleanPort\(REAL_CDP_PORT/.test(src))
    check(g, '② fail-closed 分支写中止标记并 exit 2',
      /gui-run-abort\.json/.test(src) && /process\.exit\(2\)/.test(src))

    // ③ 中止标记载荷形态
    const abort = fg.buildAbortPayload('r-1', '2026-12-03T00:00:00.000Z', '理由', {
      8898: { port: 8898, state: 'foreign', action: 'aborted', pid: 1, creationDate: 'x', reason: '异主' }
    })
    check(g, '③ 中止标记四个字段齐全',
      ['round_id', 'started_at', 'reason', 'fixtures'].every((k) => k in abort),
      JSON.stringify(Object.keys(abort)))
    check(g, '③ 中止标记的 fixtures 是数组',
      Array.isArray(abort.fixtures) && abort.fixtures.length === 1)
    // C26：中止标记载荷同样带「处置前的世代分类」（previousState）
    const abort2 = fg.buildAbortPayload('r-2', '2026-12-03T00:00:00.000Z', '理由', {
      8898: {
        port: 8898,
        state: 'fresh',
        action: 'restarted',
        pid: 2,
        creationDate: 'x',
        reason: '陈旧属主被换掉',
        previousState: 'stale'
      }
    })
    check(g, '③ 中止标记带 previousState（处置前的世代分类）',
      abort2.fixtures[0].previousState === 'stale', JSON.stringify(abort2.fixtures[0]))
    check(g, '③ 记录缺 previousState 时序列化后省略该键（不写 null）',
      !('previousState' in JSON.parse(JSON.stringify(abort.fixtures[0]))),
      JSON.stringify(Object.keys(JSON.parse(JSON.stringify(abort.fixtures[0])))))

    // ④ 端到端：非夹具进程占住 8898 ⇒ 跑批器必须 fail-closed
    //    （exit 2 · 写 ABORT-only gui-summary.txt · 写 gui-run-abort.json · **不杀**该进程）
    const logDir = path.join(ROOT, `T17-logdir-${Date.now()}`)
    const t17Root = path.join(ROOT, `T17-root-${Date.now()}`)
    fs.mkdirSync(logDir, { recursive: true })
    const spec8898 = { port: 8898, script: 'fixture-server.cjs', basename: 'fixture-server.cjs' }
    const owner = fg.findPortOwnerDetail(8898)
    // C24：测试借用的在位夹具必须归还（只归还原本就存在的那一个）
    const hadFixture = Boolean(owner && fg.isFixtureOwner(owner, spec8898.basename))
    let skipped = null
    if (owner && !hadFixture) {
      skipped = '8898 被第三方进程占用（pid=' + owner.pid + '）⇒ 跳过端到端断言（绝不碰第三方进程）'
    } else if (owner) {
      const k = fg.killFixtureOwner(spec8898, owner)
      if (!k.ok) {
        skipped = '腾端口失败：' + k.reason
      } else {
        const w = await fg.waitPortReleased(8898, { timeoutMs: 15000, pollMs: 200 })
        if (!w.released) skipped = '腾端口超时（' + w.waitedMs + 'ms）'
      }
    }
    if (skipped) {
      console.log('  SKIP T17 · ④ 端到端 fail-closed :: ' + skipped)
    } else {
      const decoyPath = child('decoy-not-a-fixture.cjs',
        "const http=require('node:http');http.createServer((q,s)=>{s.writeHead(200);s.end('decoy')}).listen(8898,'127.0.0.1');\n")
      const decoy = spawn(process.execPath, [decoyPath], {
        detached: true,
        windowsHide: true,
        stdio: 'ignore'
      })
      decoy.unref()
      const decoyPid = decoy.pid
      try {
        let up = false
        for (let i = 0; i < 60; i++) {
          const o = fg.findPortOwnerDetail(8898)
          if (o && o.pid === decoyPid) {
            up = true
            break
          }
          await new Promise((r) => setTimeout(r, 100))
        }
        check(g, '④ 诱饵进程（非夹具）占住 8898', up, 'decoy pid=' + decoyPid)
        const r = runRunner(['--only=real', 'phase3p'], {
          ECCLAW_LOG_DIR: logDir,
          ECCLAW_LOG_ROOT: t17Root
        })
        check(g, '④ preflight 拒跑 ⇒ 退出码 2', r.rc === 2, 'rc=' + r.rc + ' :: ' + r.all.slice(-300))
        check(g, '④ 显著告警（!! 行）', r.all.includes('!!'), r.all.slice(-300))
        // C58 · 环 3：abort 分支写 ABORT-only 摘要（无套件 PASS 行 ⇒ 差分器安全）
        const sumPath = path.join(logDir, 'gui-summary.txt')
        check(g, '④ abort 分支写 gui-summary.txt（ABORT-only 摘要）', fs.existsSync(sumPath), sumPath)
        let sumText = ''
        try { sumText = fs.readFileSync(sumPath, 'utf8') } catch { sumText = '' }
        check(g, '④ 中止摘要含 ABORT 标记',
          sumText.includes('ABORT') && sumText.includes('aborted'), sumText.slice(0, 200))
        check(g, '④ 中止摘要含诱饵属主 pid 与命令行（decoy-not-a-fixture）',
          sumText.includes(String(decoyPid)) && sumText.includes('decoy-not-a-fixture'),
          sumText.slice(0, 500))
        check(g, '④ 中止摘要不含套件 PASS 行（^(\\S+): PASS= 正则不命中）',
          sumText.split(/\r?\n/).every((l) => !/^(\S+):\s*PASS=/.test(l)), sumText)
        const abortPath = path.join(logDir, 'gui-run-abort.json')
        check(g, '④ 写中止标记 gui-run-abort.json', fs.existsSync(abortPath), abortPath)
        if (fs.existsSync(abortPath)) {
          const j = JSON.parse(fs.readFileSync(abortPath, 'utf8'))
          check(g, '④ 中止标记里记着夹具状态（端口 8898）',
            Array.isArray(j.fixtures) && j.fixtures.length === 1 && j.fixtures[0].port === 8898,
            JSON.stringify(j.fixtures))
          check(g, '④ 中止标记的形态是 foreign（异主 ⇒ 不杀）',
            j.fixtures[0].state === 'foreign', JSON.stringify(j.fixtures[0]))
          check(g, '④ 中止标记记着处置前的世代分类（previousState=foreign）',
            j.fixtures[0].previousState === 'foreign', JSON.stringify(j.fixtures[0]))
          check(g, '④ 中止标记带属主身份 name/commandLine（含 node 与 decoy）',
            typeof j.fixtures[0].name === 'string' &&
            j.fixtures[0].name.toLowerCase().includes('node') &&
            typeof j.fixtures[0].commandLine === 'string' &&
            j.fixtures[0].commandLine.includes('decoy-not-a-fixture'),
            JSON.stringify(j.fixtures[0]))
        }
        check(g, '④ **不杀**第三方进程（守卫负例）', fg.pidAlive(decoyPid) === true)
      } finally {
        try {
          execFileSync('taskkill', ['/PID', String(decoyPid), '/F'], { windowsHide: true })
        } catch {
          /* 收尾尽力而为 */
        }
        const released = await fg.waitPortReleased(8898, { timeoutMs: 15000, pollMs: 200 })
        if (hadFixture) {
          const restored = released.released
            ? await fg.startFixture(spec8898, { logDir: t17Root })
            : { ok: false, reason: '诱饵进程停掉后端口未释放，无法恢复在位夹具' }
          const now = fg.findPortOwnerDetail(8898)
          check(g, '④ 在位夹具已恢复（属主命令行匹配 fixture-server.cjs）',
            Boolean(restored && restored.ok && now && fg.isFixtureOwner(now, spec8898.basename)),
            JSON.stringify({ restored, owner: now }))
        } else {
          check(g, '④ 未凭空起夹具（原本无夹具 ⇒ 8898 仍空闲）',
            fg.findPortOwnerDetail(8898) === null,
            JSON.stringify(fg.findPortOwnerDetail(8898)))
        }
      }
    }
  }

  // ---- T19 目录布局：按轮分目录 + 稳定根（C24 · stage-1 §2）------------------------
  // 既有断言逐字保留；本组只增不改。E2E 只走「无匹配套件」的早退路径（不起实例、不跑套件）。
  {
    const g = 'T19'
    const stamp = Date.now()

    const dDefault = R.resolveLogDirs({}, { roundId: 'r-1' })
    check(g, '① 默认 ROOT = C:/Temp/ecclaw-verify',
      dDefault.root === R.DEFAULT_LOG_ROOT, JSON.stringify(dDefault))
    check(g, '① 默认 RUN_DIR = ROOT/runs/<round_id>',
      dDefault.runDir === path.join(R.DEFAULT_LOG_ROOT, 'runs', 'r-1') && dDefault.layout === 'per-round',
      JSON.stringify(dDefault))
    const dRoot = R.resolveLogDirs({ ECCLAW_LOG_ROOT: 'C:/Temp/ecclaw-c24-test' }, { roundId: 'r-2' })
    check(g, '② ECCLAW_LOG_ROOT 覆盖稳定根',
      dRoot.root === 'C:/Temp/ecclaw-c24-test' &&
      dRoot.runDir === path.join('C:/Temp/ecclaw-c24-test', 'runs', 'r-2'), JSON.stringify(dRoot))
    const dExplicit = R.resolveLogDirs(
      { ECCLAW_LOG_DIR: 'C:/Temp/ecclaw-flat', ECCLAW_LOG_ROOT: 'C:/Temp/x' }, { roundId: 'r-3' })
    check(g, '③ ECCLAW_LOG_DIR 显式 ⇒ RUN_DIR 逐字等于它（扁平旧语义）',
      dExplicit.runDir === 'C:/Temp/ecclaw-flat' && dExplicit.layout === 'explicit' && dExplicit.root === 'C:/Temp/x',
      JSON.stringify(dExplicit))
    const dFlat = R.resolveLogDirs({ ECCLAW_LOG_LAYOUT: 'flat' }, { roundId: 'r-4' })
    check(g, '④ ECCLAW_LOG_LAYOUT=flat ⇒ RUN_DIR = ROOT',
      dFlat.runDir === dFlat.root && dFlat.layout === 'flat', JSON.stringify(dFlat))
    const dEmpty = R.resolveLogDirs({ ECCLAW_LOG_DIR: '', ECCLAW_LOG_LAYOUT: '' }, { roundId: 'r-5' })
    check(g, '⑤ 空 env 值按未设处理（仍按轮分目录）',
      dEmpty.layout === 'per-round' && dEmpty.runDir.endsWith(path.join('runs', 'r-5')), JSON.stringify(dEmpty))

    // 源码级：锁/世代清单在 ROOT，summary/log/scope/abort 在 RUN_DIR
    const src = fs.readFileSync(RUNNER, 'utf8')
    check(g, '⑥ 锁落在稳定根（path.join(dirs.root, LOCK_BASENAME)）',
      /path\.join\(dirs\.root,\s*LOCK_BASENAME\)/.test(src) && /acquireRunnerLock\(lockFile\)/.test(src))
    check(g, '⑥ preflight 世代清单落 ROOT（logDir: dirs.root）', /logDir:\s*dirs\.root/.test(src))
    check(g, '⑥ summary/log/scope/abort 全部落 RUN_DIR',
      /path\.join\(dirs\.runDir, 'gui-summary\.txt'\)/.test(src) &&
      /path\.join\(dirs\.runDir, `gui-\$\{file/.test(src) &&
      /writeRunScope\(dirs\.runDir/.test(src) &&
      /path\.join\(dirs\.runDir, 'gui-run-abort\.json'\)/.test(src))
    check(g, '⑥ stdout 打印 LOG_ROOT= / LOG_DIR= 与差分器提示',
      src.includes('LOG_ROOT=') && src.includes('LOG_DIR=') && src.includes('regress-diff.cjs'))

    // E2E 默认布局：无匹配套件 ⇒ 建 ROOT 与 ROOT/runs/<round_id>，根不产 summary
    const rootDefault = path.join(ROOT, `T19-root-default-${stamp}`)
    const rd = runRunner(['zzz-nonexistent-suite'], {
      ECCLAW_LOG_ROOT: rootDefault, ECCLAW_LOG_DIR: '', ECCLAW_LOG_LAYOUT: ''
    })
    check(g, '⑦ 默认布局 E2E 走到「没有匹配的套件」（rc=2）',
      rd.rc === 2 && rd.all.includes('没有匹配的套件'), `rc=${rd.rc} :: ${rd.all.slice(0, 200)}`)
    check(g, '⑦ 默认布局打印 LOG_ROOT= 与 LOG_DIR=<ROOT>/runs/…',
      rd.all.includes(`LOG_ROOT=${rootDefault}`) && /LOG_DIR=.*[\\/]runs[\\/]/.test(rd.all),
      rd.all.slice(0, 400))
    let runDirs = []
    try { runDirs = fs.readdirSync(path.join(rootDefault, 'runs')) } catch { runDirs = [] }
    check(g, '⑦ 默认布局生成了 ROOT/runs/<round_id> 目录', runDirs.length === 1, JSON.stringify(runDirs))
    check(g, '⑦ 默认布局根目录不产 gui-summary.txt',
      fs.existsSync(path.join(rootDefault, 'gui-summary.txt')) === false)
    check(g, '⑦ 默认布局退出时已释放根目录锁',
      fs.existsSync(path.join(rootDefault, 'gui-runner.lock')) === false)

    // E2E flat 回退：LAYOUT=flat ⇒ 不建 runs/ 子目录
    const rootFlat = path.join(ROOT, `T19-root-flat-${stamp}`)
    const rf = runRunner(['zzz-nonexistent-suite'], {
      ECCLAW_LOG_ROOT: rootFlat, ECCLAW_LOG_DIR: '', ECCLAW_LOG_LAYOUT: 'flat'
    })
    check(g, '⑧ LAYOUT=flat E2E rc=2 且不建 runs/ 子目录',
      rf.rc === 2 && !fs.existsSync(path.join(rootFlat, 'runs')), `rc=${rf.rc}`)
  }

  // ---- T18 PS 输出捕获解码层（C19 · Stage 1 R4 / R5 / R6）---------------------
  // 既有 110 条断言逐字保留；本组**只增不改**。**不起 Electron、不起真夹具**、
  // 不连任何端口（纯字节级断言 ⇒ 秒级跑完）。
  {
    const g = 'T18'
    const dec = require(path.join(__dirname, 'lib', 'ps-decode.cjs'))
    const CN = '端口残留：调试端口 9238 仍 LISTENING · 残留进程=1234 · 已尝试处置轮次=2'
    // 「端口残留」的 GBK 字节（本机代码页 936 真实字节，PS 实测取得）
    const GBK_CN = Buffer.from([0xb6, 0xcb, 0xbf, 0xda, 0xb2, 0xd0, 0xc1, 0xf4])

    // ① 纯 ASCII 输出不受影响
    {
      const ascii = 'killed: 1234,5678'
      const out = dec.decodePsOutput(Buffer.from(ascii, 'ascii'))
      check(g, '① 纯 ASCII ⇒ 逐字不变', out === ascii, JSON.stringify(out))
      check(g, '① 纯 ASCII ⇒ 不含替换符', !out.includes('\uFFFD'), JSON.stringify(out))
    }

    // ② 合法 UTF-8 中文 ⇒ **不得**被二次重解
    {
      const out = dec.decodePsOutput(Buffer.from(CN, 'utf8'))
      check(g, '② 合法 UTF-8 中文 ⇒ 逐字正确', out === CN, JSON.stringify(out))
      check(g, '② 合法 UTF-8 中文 ⇒ 无替换符', !out.includes('\uFFFD'), JSON.stringify(out))
    }

    // ③ GBK 字节 ⇒ 回退正确解码（判据 = utf8 解出现 U+FFFD）
    {
      const asUtf8 = new TextDecoder('utf-8', { fatal: false }).decode(GBK_CN)
      check(g, '③ 前置条件：GBK 字节按 utf8 解 ⇒ 出现 U+FFFD', asUtf8.includes('\uFFFD'), JSON.stringify(asUtf8))
      const out = dec.decodePsOutput(GBK_CN)
      check(g, '③ GBK 字节 ⇒ 回退解出正确中文', out === '端口残留', JSON.stringify(out))
      check(g, '③ GBK 字节 ⇒ 解码结果无替换符', !out.includes('\uFFFD'), JSON.stringify(out))
    }

    // ④ 混合内容（ASCII 前缀 + GBK 中文）
    {
      const mixed = Buffer.concat([Buffer.from('ok: ', 'ascii'), GBK_CN])
      const out = dec.decodePsOutput(mixed)
      check(g, '④ 混合内容 ⇒ ASCII + GBK 中文都正确', out === 'ok: 端口残留', JSON.stringify(out))
    }

    // ⑤ 双坏（既不是合法 UTF-8 也不是合法 GBK）⇒ 退回 UTF-8 结果，不制造二次伤害
    {
      const broken = Buffer.from([0xff])
      const out = dec.decodePsOutput(broken)
      const asUtf8 = new TextDecoder('utf-8', { fatal: false }).decode(broken)
      check(g, '⑤ 双坏 ⇒ 退回 UTF-8 结果（不抛异常）', out === asUtf8, JSON.stringify(out))
      check(g, '⑤ 双坏 ⇒ 不抛异常且不返回空', typeof out === 'string' && out.length > 0)
    }

    // ⑥ 边界输入：null / undefined / 空串 / 已是字符串的输入
    {
      check(g, '⑥ null ⇒ 空串', dec.decodePsOutput(null) === '')
      check(g, '⑥ undefined ⇒ 空串', dec.decodePsOutput(undefined) === '')
      check(g, '⑥ 空 Buffer ⇒ 空串', dec.decodePsOutput(Buffer.alloc(0)) === '')
      check(g, '⑥ 已是字符串 ⇒ 原样返回（不二次解码）', dec.decodePsOutput(CN) === CN)
      check(g, '⑥ decodePsStderr 取到可读中文',
        dec.decodePsStderr({ stderr: GBK_CN }) === '端口残留',
        JSON.stringify(dec.decodePsStderr({ stderr: GBK_CN })))
      check(g, '⑥ decodePsStderr 无 stderr ⇒ 空串', dec.decodePsStderr(null) === '')
    }

    // ⑦ 解码层零新增依赖（只用 Node 内置 TextDecoder）
    {
      const src = fs.readFileSync(path.join(__dirname, 'lib', 'ps-decode.cjs'), 'utf8')
      check(g, '⑦ 解码层不 require 任何外部模块（零新增依赖）', !/require\s*\(/.test(src), src.slice(0, 120))
      check(g, '⑦ 解码层用 Node 内置 TextDecoder', src.includes('TextDecoder'))
    }

    // ⑧ 捕获层统一（源码级：PS 捕获一律走 buffer + 解码层）
    {
      const runnerSrc = fs.readFileSync(RUNNER, 'utf8')
      const utf8Count = (runnerSrc.match(/encoding: 'utf8'/g) || []).length
      const bufCount = (runnerSrc.match(/encoding: 'buffer'/g) || []).length
      check(g, '⑧ 跑批器里只剩 node 子进程那处 encoding:utf8', utf8Count === 1, 'utf8=' + utf8Count)
      check(g, '⑧ 跑批器四处 PS 捕获统一走 buffer', bufCount === 4, 'buffer=' + bufCount)
      check(g, '⑧ 跑批器引用了解码层', runnerSrc.includes('ps-decode.cjs'))
      const libSrc = fs.readFileSync(path.join(__dirname, 'lib', 'launch-sandbox-instance.cjs'), 'utf8')
      // C56 · 环 2（新基线 2 → 3）：沙箱库的**全部** PS 捕获都走 buffer + 解码层 ——
      // killElectronByUserDataDir 原先既无 encoding 也无解码层（默认 utf8 硬解），
      // 本环补齐成 buffer + decodePsOutput（输出含中文时不再出 U+FFFD）；
      // 端口探活 psPortListening 已改走 node 子进程 TCP 探测 ⇒ 不新增 PS 捕获点，
      // `tools/ps-decode-selftest.cjs` ⑹ 组的普查基线 8 逐字不动（该文件不在本环写集内）。
      check(g, '⑧ 沙箱库三处 PS 捕获统一走 buffer（C56 环 2：新基线 2 → 3）',
        (libSrc.match(/encoding: 'buffer'/g) || []).length === 3,
        'buffer=' + (libSrc.match(/encoding: 'buffer'/g) || []).length)
      check(g, '⑧ 沙箱库不再有 encoding:utf8', !libSrc.includes("encoding: 'utf8'"))
    }

    // ⑨ 端口残留告警的 ASCII 镜像（R6：中文四项保留 + 追加 ASCII 兜底）
    {
      const w = R.buildPortResidueWarning(9238, true, [111, 222], 2)
      check(g, '⑨ 告警 stdout 含 ASCII 镜像四项',
        w.stdout.includes('[ascii port=9238 still=LISTENING pids=111,222 rounds=2]'), w.stdout)
      check(g, '⑨ 中文四项逐字保留',
        w.stdout.includes('!! 端口残留：调试端口 9238 仍 LISTENING · 残留进程=111,222 · 已尝试处置轮次=2'),
        w.stdout)
      check(g, '⑨ summary entry 不含 ASCII 镜像（差分器基线不变）', !w.entry.includes('[ascii'), w.entry)
      const w2 = R.buildPortResidueWarning(9238, false, [], 1)
      check(g, '⑨ 无 pid ⇒ pids=NONE',
        w2.stdout.includes('[ascii port=9238 still=NOT_LISTENING pids=NONE rounds=1]'), w2.stdout)
      check(g, '⑨ 非 LISTENING 分支中文四项不变',
        w2.stdout.includes('!! 端口残留：调试端口 9238 仍 未释放 · 残留进程=(未取到) · 已尝试处置轮次=1'),
        w2.stdout)
    }

    // ⑩ .ps1 侧输出编码（BOM / 换行铁律：PS5.1 无 BOM 会按 GBK 读 ⇒ 吞 LF ⇒ 端口漂）
    {
      const buf = fs.readFileSync(path.join(__dirname, 'start-sandbox-electron.ps1'))
      const bom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf
      let crlf = 0
      for (let i = 0; i + 1 < buf.length; i++) if (buf[i] === 0x0d && buf[i + 1] === 0x0a) crlf++
      const lines = buf.toString('utf8').split('\n')
      const li = lines.findIndex((l) => l.trim().startsWith('[Console]::OutputEncoding'))
      check(g, '⑩ .ps1 保留 BOM', bom)
      check(g, '⑩ .ps1 仍为纯 LF（CRLF 计数=0）', crlf === 0, 'crlf=' + crlf)
      check(g, '⑩ .ps1 含 OutputEncoding=UTF8 行',
        li >= 0 && lines[li].includes('[Text.UTF8Encoding]::new($false)'), 'line=' + (li + 1))
      check(g, '⑩ .ps1 插入行不带 BOM 写出版（::new($false)）',
        li >= 0 && lines[li].includes('::new($false)'), li >= 0 ? lines[li] : '(none)')
    }
  }

  // ---- T21 跑批器 taskkill 噪音治本（C57 · 环 2）--------------------------------
  // 既有断言逐字保留；本组**只增不改**。行为探针只杀本测试自己起的普通 node 进程
  // （不是 Electron、不是夹具）⇒ 不碰业务目录/用户数据/真实轮次的登记表。
  {
    const g = 'T21'
    const { spawn, spawnSync } = require('node:child_process')
    const LIB = require(path.join(__dirname, 'lib', 'launch-sandbox-instance.cjs'))

    // ① 源码级：两处 taskkill 调用点都显式丢弃三路 stdio（防回归）
    const libSrc = fs.readFileSync(path.join(__dirname, 'lib', 'launch-sandbox-instance.cjs'), 'utf8')
    const stopFn = libSrc.slice(libSrc.indexOf('function stopSandboxInstance'), libSrc.indexOf('function stopSandboxPort'))
    check(g, '① 沙箱库 stopSandboxInstance 的 taskkill 调用带 stdio 全 ignore',
      /execFileSync\('taskkill\.exe'[\s\S]*?stdio:\s*\['ignore',\s*'ignore',\s*'ignore'\]/.test(stopFn))
    check(g, '① 沙箱库保留 /F /T /PID 参数与 timeout(20000) 语义',
      stopFn.includes("'/F', '/T', '/PID'") && stopFn.includes('timeout: 20000'))
    const fgSrc = fs.readFileSync(path.join(__dirname, 'fixture-guard.cjs'), 'utf8')
    const killFn = fgSrc.slice(fgSrc.indexOf('function killFixtureOwner'), fgSrc.indexOf('async function startFixture'))
    check(g, '① fixture-guard killFixtureOwner 的 taskkill 调用带 stdio 全 ignore',
      /execFileSync\('taskkill'[\s\S]*?stdio:\s*\['ignore',\s*'ignore',\s*'ignore'\]/.test(killFn))
    check(g, '① fixture-guard 仍按 e.status 返回结构化错误',
      killFn.includes("typeof e.status === 'number'") && killFn.includes('taskkill /PID '))

    // ② 行为级：对已退出 pid 回收 ⇒ 子进程 stderr 严判 0 字节 + 登记表条目摘除
    const dead = spawnSync(process.execPath, ['-e', 'process.exit(0)'], { windowsHide: true })
    const deadPid = dead.pid
    check(g, '② 前置：拿到已退出的 pid 且判死', Number.isFinite(deadPid) && LIB.isPidAlive(deadPid) === false,
      'pid=' + deadPid + ' alive=' + LIB.isPidAlive(deadPid))
    const regFile = path.join(ROOT, `sandbox-instances-t21-${process.pid}.json`)
    const probePath = child('t21-stop-dead.cjs',
      'const LIB = require(' + JSON.stringify(path.join(__dirname, 'lib', 'launch-sandbox-instance.cjs')) + ')\n' +
      'const deadPid = Number(process.argv[2])\n' +
      'process.env.ECCLAW_SANDBOX_REGISTRY = process.argv[3]\n' +
      'LIB.registerSandboxInstance({ pid: deadPid, port: 9251, desktopName: "ecclaw-t9251", userDataDir: "C:/Temp/ecclaw-verify/selftest-c57" }, { scope: "self", roundId: "c57-t21" })\n' +
      'LIB.stopSandboxInstance(deadPid)\n' +
      'const left = LIB.listSandboxInstances({ scope: "self", roundId: "c57-t21" }).filter((x) => x.pid === deadPid).length\n' +
      'process.stdout.write("left=" + left)\n')
    const r1 = spawnSync(process.execPath, [probePath, String(deadPid), regFile], {
      encoding: 'utf8', timeout: 30000, windowsHide: true
    })
    check(g, '② 对已退出 pid 回收：子进程 stderr 0 字节（无 taskkill 噪音）', r1.stderr === '',
      'stderr=' + JSON.stringify(String(r1.stderr || '').slice(0, 120)))
    check(g, '② 回收后登记表条目已摘除且进程正常退出', r1.status === 0 && r1.stdout === 'left=0',
      'rc=' + r1.status + ' stdout=' + JSON.stringify(r1.stdout))
    try { fs.unlinkSync(regFile) } catch { /* 不存在 */ }

    // ③ fixture-guard 同形姿势：encoding:utf8 + stdio ignore 仍拿到数值 status
    const fgProbe = child('t21-taskkill-status.cjs',
      'const { execFileSync } = require("node:child_process")\n' +
      'let out = "none"\n' +
      'try { execFileSync("taskkill", ["/PID", String(process.argv[2]), "/F"], { encoding: "utf8", timeout: 20000, windowsHide: true, stdio: ["ignore", "ignore", "ignore"] }) }\n' +
      'catch (e) { out = typeof e.status === "number" ? "status=" + e.status : "type=" + typeof e.status }\n' +
      'process.stdout.write(out)\n')
    const r2 = spawnSync(process.execPath, [fgProbe, String(deadPid)], {
      encoding: 'utf8', timeout: 30000, windowsHide: true
    })
    check(g, '③ fixture-guard 同形姿势：stderr 0 字节且 e.status 仍是数值', r2.stderr === '' && /^status=\d+$/.test(r2.stdout),
      'rc=' + r2.status + ' stderr=' + JSON.stringify(String(r2.stderr || '').slice(0, 120)) + ' stdout=' + JSON.stringify(r2.stdout))

    // ④ 回收语义不变：仍按 /T 连进程树终止存活假树（普通 node 父子进程）
    const treeScript = child('t21-tree-parent.cjs',
      'const { spawn } = require("node:child_process")\n' +
      'const gc = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore", windowsHide: true })\n' +
      'process.stdout.write(String(gc.pid) + "\\n")\n' +
      'setInterval(() => {}, 1000)\n')
    const parent = spawn(process.execPath, [treeScript], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true })
    let gcPid = 0
    parent.stdout.on('data', (b) => {
      const m = /(\d+)/.exec(String(b))
      if (m && !gcPid) gcPid = Number(m[1])
    })
    for (let i = 0; i < 50 && !gcPid; i++) await new Promise((r) => setTimeout(r, 100))
    check(g, '④ 前置：假进程树已起（父 pid + 孙 pid）',
      parent.pid > 0 && gcPid > 0 && LIB.isPidAlive(parent.pid) && LIB.isPidAlive(gcPid),
      'parent=' + parent.pid + ' gc=' + gcPid)
    LIB.stopSandboxInstance(parent.pid)
    let bothDead = false
    for (let i = 0; i < 50; i++) {
      if (!LIB.isPidAlive(parent.pid) && !LIB.isPidAlive(gcPid)) { bothDead = true; break }
      await new Promise((r) => setTimeout(r, 100))
    }
    check(g, '④ 回收语义不变：/T 连进程树终止（父子皆死）', bothDead,
      'parentAlive=' + LIB.isPidAlive(parent.pid) + ' gcAlive=' + LIB.isPidAlive(gcPid))
    if (!bothDead) {
      try { process.kill(parent.pid); process.kill(gcPid) } catch { /* 尽力 */ }
    }
  }

  // ---- C58① 夹具/宿主日归档命名空间隔离（C58 · 环 2）---------------------------
  // 既有断言逐字保留；本组**只增不改**。只在 C:/Temp 临时目录里播种夹具，
  // 全程不碰真实用户目录、不起 Electron、不跑任何套件。
  {
    const g = 'C58① 夹具/宿主日归档命名空间隔离'
    const crypto = require('node:crypto')
    const { spawnSync } = require('node:child_process')
    const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex')
    const FIXTURE_LIB = path.join(__dirname, 'lib', 'p3m-fixture.cjs')
    const meta = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'p3m-fixture-meta.json'), 'utf8'))
    const DAY_MS = 86_400_000
    const now = new Date()
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    const d0 = new Date(todayUtc - meta.anchorOffsetDays * DAY_MS).toISOString().slice(0, 10)

    // ① Y2-1 覆写不可能：预置宿主日归档哨兵，播种夹具后哨兵逐字节不变
    const tmp = 'C:/Temp/c58-r2-' + process.pid
    const hostDir = path.join(tmp, 'host-events')
    fs.mkdirSync(hostDir, { recursive: true })
    const sentinel = path.join(hostDir, `events-${d0}.jsonl.gz`)
    const sentinelBytes = Buffer.from('HOST-ARCHIVE-SENTINEL-' + d0 + '-DO-NOT-OVERWRITE\n', 'utf8')
    fs.writeFileSync(sentinel, sentinelBytes)
    const shaBefore = sha256(fs.readFileSync(sentinel))

    const probeCode =
      'const fx = require(' + JSON.stringify(FIXTURE_LIB) + ')\n' +
      'const out = fx.seedFixture()\n' +
      'process.stdout.write(JSON.stringify({ plain: out.plain, gz: out.gz, d0: out.d0, count: out.count }))\n'
    const r = spawnSync(process.execPath, ['-e', probeCode], {
      encoding: 'utf8',
      timeout: 30000,
      windowsHide: true,
      env: { ...process.env, ECCLAW_USERDATA_DIR: tmp }
    })
    const fsx = (() => { try { return JSON.parse(r.stdout) } catch { return null } })()
    check(g, '① 播种子进程正常退出且返回夹具口径', r.status === 0 && !!fsx,
      'rc=' + r.status + ' stderr=' + JSON.stringify(String(r.stderr || '').slice(0, 160)))

    const shaAfter = sha256(fs.readFileSync(sentinel))
    check(g, '① Y2-1 宿主日归档哨兵 sha256 播种前后不变（夹具物理上无法覆写）',
      shaBefore === shaAfter && fs.readFileSync(sentinel).equals(sentinelBytes),
      `before=${shaBefore.slice(0, 16)} after=${shaAfter.slice(0, 16)}`)

    const fxGz = path.join(hostDir, `fixture-events-${d0}.jsonl.gz`)
    check(g, '① 夹具落在独立命名空间 fixture-events-<d0>.jsonl.gz', fs.existsSync(fxGz), fxGz)
    check(g, '① 返回的 plain/gz 文件名都以 fixture-events- 开头',
      !!fsx && path.basename(fsx.plain).startsWith('fixture-events-') && path.basename(fsx.gz).startsWith('fixture-events-'),
      JSON.stringify(fsx))
    check(g, '① 不再产生旧分片名 events-<d0>.99.jsonl.gz',
      !fs.existsSync(path.join(hostDir, `events-${d0}.99.jsonl.gz`)))
    const entries = fs.readdirSync(hostDir)
    check(g, '① 目录里只有哨兵与夹具两份文件',
      entries.length === 2 &&
      entries.includes(`events-${d0}.jsonl.gz`) &&
      entries.includes(`fixture-events-${d0}.jsonl.gz`),
      JSON.stringify(entries))

    // ② Y2-2 源码级：命名空间隔离与写/压/清/淘汰排除
    const hostSrc = fs.readFileSync(path.join(__dirname, '..', 'electron', 'main', 'host-events.ts'), 'utf8')
    check(g, '② 宿主 LOG_FILE_RE 逐字保留',
      hostSrc.includes('const LOG_FILE_RE = /^events-(\\d{4}-\\d{2}-\\d{2})(?:\\.(\\d+))?\\.jsonl(\\.gz)?$/'))
    check(g, '② 宿主新增 FIXTURE_FILE_RE 独立命名空间',
      /const FIXTURE_FILE_RE = \/\^fixture-events-/.test(hostSrc))
    const slice = (a, b) => {
      const i = hostSrc.indexOf(a)
      const j = hostSrc.indexOf(b, i)
      return i >= 0 && j > i ? hostSrc.slice(i, j) : ''
    }
    const appendFn = slice('function appendToDisk(', 'function trimToSize(')
    const trimFn = slice('function trimToSize(', 'function sweepDisk(')
    const sweepFn = slice('function sweepDisk(', 'function scanDiskEvents(')
    const compressOldFn = slice('function compressOldLogs(', 'function fileBytes(')
    const compressOneFn = slice('function compressLogFile(', 'function compressOldLogs(')
    check(g, '② appendToDisk 只挑宿主命名空间（!f.fixture && !f.gz）',
      /!f\.fixture/.test(appendFn) && /!f\.gz/.test(appendFn))
    check(g, '② trimToSize 只淘汰宿主文件（!f.fixture）', /!f\.fixture/.test(trimFn))
    check(g, '② sweepDisk 跳过夹具条目（if (f.fixture) continue）',
      /if \(f\.fixture\) continue/.test(sweepFn))
    check(g, '② compressOldLogs 跳过夹具条目（f.fixture ||）', /f\.fixture \|\|/.test(compressOldFn))
    check(g, '② compressLogFile 顶部有 fail-closed 守卫（if (f.fixture) return false）',
      /function compressLogFile\([\s\S]*?if \(f\.fixture\) return false/.test(compressOneFn))
    check(g, '② 宿主源码里 !f.fixture 出现次数 >= 2 且含 f.fixture ||',
      (hostSrc.match(/!f\.fixture/g) || []).length >= 2 && hostSrc.includes('f.fixture ||'),
      'count=' + (hostSrc.match(/!f\.fixture/g) || []).length)

    const fxSrc = fs.readFileSync(FIXTURE_LIB, 'utf8')
    check(g, '② 夹具源码不再含 SHARD_PART / .99.jsonl',
      !fxSrc.includes('SHARD_PART') && !fxSrc.includes('.99.jsonl'))
    check(g, '② 夹具源码使用 fixture-events- 命名空间', fxSrc.includes('fixture-events-'))

    // 收尾：清理本次 C:/Temp 临时目录（允许路径）
    try { fs.rmSync(tmp, { recursive: true, force: true }) } catch { /* 尽力 */ }
  }

  // ---- C58② 跑批器 preflight 端口归属 fail-closed + abort summary（C58 · 环 3）------
  // 既有断言逐字保留；本组**只增不改**。不跑真实 powershell / 不起夹具 / 不杀进程。
  {
    const g = 'C58② 跑批器 preflight 端口归属 fail-closed + abort summary'
    const fg = require(path.join(__dirname, 'fixture-guard.cjs'))

    // ① buildAbortSummary 纯函数形态与差分器安全
    check(g, '① buildAbortSummary 是导出函数', typeof R.buildAbortSummary === 'function')
    const sample = R.buildAbortSummary({
      roundId: 'r-c58',
      startedAt: '2026-12-19T00:00:00.000Z',
      reason: '端口 8898：异主',
      fixtures: {
        8898: {
          port: 8898,
          state: 'foreign',
          action: 'aborted',
          pid: 4321,
          name: 'node.exe',
          commandLine: '"node.exe" C:\\tmp\\decoy-not-a-fixture.cjs',
          creationDate: '2026-12-19T00:00:00.000+08:00',
          reason: '端口属主不是夹具',
          previousState: 'foreign'
        }
      }
    })
    const sLines = sample.split(/\r?\n/)
    check(g, '① 首行标记 === RUN: aborted ===', sLines[0] === '=== RUN: aborted ===', sLines[0])
    check(g, '① 含 ABORT 标记与 round_id/started_at/reason',
      sample.includes('  === ABORT: preflight fail-closed ===') &&
      sample.includes('  round_id: r-c58') &&
      sample.includes('  started_at: 2026-12-19T00:00:00.000Z') &&
      sample.includes('  reason: 端口 8898：异主'),
      sample.slice(0, 400))
    check(g, '① 含夹具属主字段（port/state/action/pid/name/commandLine/reason/previousState）',
      sample.includes('  port=8898 state=foreign action=aborted pid=4321 name=node.exe creationDate=') &&
      sample.includes('    commandLine: "node.exe" C:\\tmp\\decoy-not-a-fixture.cjs') &&
      sample.includes('    reason: 端口属主不是夹具') &&
      sample.includes('    previousState: foreign'),
      sample)
    check(g, '① 所有详情行缩进（除首行外均以空格开头）',
      sLines.slice(1).filter(Boolean).every((l) => /^\s/.test(l)), JSON.stringify(sLines.slice(1)))
    check(g, '① 无任何行命中 ^(\\S+):\\s*PASS=（差分器正则安全）',
      sLines.every((l) => !/^(\S+):\s*PASS=/.test(l)), sample)
    const sampleNoPrev = R.buildAbortSummary({
      roundId: 'r', startedAt: 't', reason: 'x', fixtures: { 8897: { port: 8897 } }
    })
    check(g, '① 缺字段时不抛且 detail 写空',
      sampleNoPrev.includes('    previousState: ') &&
      sampleNoPrev.split(/\r?\n/).every((l) => !/^(\S+):\s*PASS=/.test(l)),
      sampleNoPrev)

    // ② 源码级：abort 分支先写 gui-summary.txt 再 exit 2 + 三态接线 + 预算
    const runnerSrc = fs.readFileSync(RUNNER, 'utf8')
    const iAbortCall = runnerSrc.indexOf(
      'buildAbortSummary({ roundId, startedAt: roundStartedAt, reason, fixtures: pre.fixtures })')
    const iAbortPath = runnerSrc.indexOf("const sumAbortPath = path.join(dirs.runDir, 'gui-summary.txt')")
    const iAbortExit = runnerSrc.indexOf('process.exit(2)', iAbortCall > 0 ? iAbortCall : 0)
    check(g, '② abort 分支写 gui-summary.txt 在 process.exit(2) 之前',
      iAbortPath > 0 && iAbortCall > iAbortPath && iAbortExit > iAbortCall,
      `path=${iAbortPath} call=${iAbortCall} exit=${iAbortExit}`)
    const abortSlice = iAbortPath > 0 && iAbortExit > iAbortPath
      ? runnerSrc.slice(iAbortPath, iAbortExit) : ''
    check(g, '② abort 分支 writeFileSync 到 gui-summary.txt 路径',
      abortSlice.includes('writeFileSync(') && abortSlice.includes('sumAbortPath'), abortSlice.slice(0, 200))
    const fgSrc = fs.readFileSync(path.join(__dirname, 'fixture-guard.cjs'), 'utf8')
    check(g, '② fixture-guard 三态接线 detectOwner: detectPortOwner',
      /detectOwner:\s*detectPortOwner/.test(fgSrc))
    check(g, '② FIXTURE_START_TIMEOUT_MS 数值 >= 90000（120000）',
      typeof fg.FIXTURE_START_TIMEOUT_MS === 'number' &&
      fg.FIXTURE_START_TIMEOUT_MS >= 90000 &&
      fg.FIXTURE_START_TIMEOUT_MS === 120000,
      String(fg.FIXTURE_START_TIMEOUT_MS))
    const bridgeBudgets = [...runnerSrc.matchAll(/waitBridgeFile\([^()]*?,\s*(\d+)\s*\)/g)].map((m) => Number(m[1]))
    check(g, '② waitBridgeFile 调用预算两处 >= 90000（旧 60000 已提）',
      bridgeBudgets.filter((n) => n >= 90000).length >= 2 && !bridgeBudgets.includes(60000),
      JSON.stringify(bridgeBudgets))

    // ③ fixture-guard 行为级：注入 detectOwner unknown ⇒ fail-closed（不起夹具、不杀进程）
    const tmpLogDir = 'C:/Temp/c58-r3-' + process.pid
    const started = []
    const killed = []
    const res = await fg.preflight({
      ports: [8897],
      roundStartedAt: new Date().toISOString(),
      roundId: 'c58-r3-selftest',
      logDir: tmpLogDir,
      deps: {
        findOwner: null,
        detectOwner: async () => ({ status: 'unknown', owner: null, reason: 'fake probe timeout' }),
        startFixture: async (spec) => {
          started.push(spec.port)
          return { ok: true, pid: 1, owner: null, reason: 'fake' }
        },
        killOwner: async (spec, owner) => {
          killed.push(owner && owner.pid)
          return { ok: true, reason: 'fake' }
        },
        waitReleased: async () => ({ released: true, waitedMs: 1, attempts: 1 }),
        probe: async () => false
      }
    })
    const f = res.fixtures['8897']
    check(g, '③ unknown ⇒ state=failed + action=aborted',
      f && f.state === 'failed' && f.action === 'aborted', JSON.stringify(f))
    check(g, '③ unknown ⇒ 不起夹具（started 为空）', started.length === 0, JSON.stringify(started))
    check(g, '③ unknown ⇒ 不杀进程（killed 为空）', killed.length === 0, JSON.stringify(killed))
    check(g, '③ unknown ⇒ previousState=unknown 且 reason 含探测原因',
      f && f.previousState === 'unknown' && String(f.reason).includes('fake probe timeout'),
      JSON.stringify(f))
  }
})().then(finish, (e) => {
  failures.push('T16 · 异步用例异常')
  console.log(`  FAIL T16 · 异步用例异常 :: ${e && e.stack ? e.stack : e}`)
  finish()
})

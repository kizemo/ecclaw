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

/* ---- E35 台账（§五十七）登记的 sha256 ⇒ 本轮用来证明「E36 没碰 E35」 ---- */
const E35_LOCKED = [
  ['tools/e35-data-fixture.cjs', '8EE50658B9E140906B3FFC2B16715DF2E63ECD990AEA0E1EF1C4ADD40D0E60BC'],
  ['tools/e35-data-pageshots.cjs', '86F4C931404DC3F08F841E511F5014B82C07882E2B7BB0D646A253A89BC417D4'],
  ['tools/e35-data-selftest.cjs', 'CC6BB8FF7FB6633CD71072CF03AEEE8DEEFD169FAD807A81EAC6E8C16B152A12']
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
    S.every((s) => s && s.key && s.view && s.kind && s.expect && Array.isArray(s.actions) && s.actions.length >= 1)
  )
  ok(
    'interaction:required 档都有触发动作与收尾口径',
    S.filter((s) => s.tier === 'required').every((s) => s.actions.length >= 1 && s.expect)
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

console.log(failures.length ? failures.map((f) => 'FAIL ' + f).join('\n') : '')
console.log('PASS=' + pass + ' FAIL=' + fail)
process.exit(fail ? 1 : 0)

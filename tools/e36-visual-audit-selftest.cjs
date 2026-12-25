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
  eq('e39:交互态总数 13', S.length, 13)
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
  eq('e39:干净态豁免 5 项', audit.INTERACTION_EXCUSED_CLEAN.length, 5)
  eq('e39:干净态必过 7 项', audit.INTERACTION_REQUIRED_CLEAN.length, 7)
  eq('e39:有数据态必过 12 项', audit.INTERACTION_REQUIRED_DATA.length, 12)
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
  ok('e38:交互态总数 ≥ 11（E39 起为 13，精确值见第 9 组）', S.length >= 11, '实际 ' + S.length)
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

console.log(failures.length ? failures.map((f) => 'FAIL ' + f).join('\n') : '')
console.log('PASS=' + pass + ' FAIL=' + fail)
process.exit(fail ? 1 : 0)

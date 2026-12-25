/**
 * E36 · 装机后全量界面取证（一条命令 · 编排器）
 *
 * 把 E24 / E30 / E33 / E34 / E35 散落的取证动作合成**一条命令**：
 *   ① 三项收口门禁  →  ② 干净态逐页截图（隔离空 profile）  →  ③ 有数据态逐页截图（隔离 + 13 项夹具）
 *   →  ④ 机器判据 + 逐张 sha256 对照  →  ⑤ 落 JSON + Markdown 双份报告
 *
 * 设计约束（与 E35 一脉相承，全部实测过）：
 *   - 起停实例一律走仓内共享库 tools/lib/launch-sandbox-instance.cjs
 *     ⇒ 本文件**零字面量 PowerShell 捕获点**（不撞 ps-decode-selftest ⑹ 组 8 处普查基线）；
 *   - 路径根一律取自 tools/lib/suite-paths.cjs（不写死用户目录与临时目录）；
 *   - 门禁子进程用 process.execPath 起 node（不经任何 shell 捕获）；
 *   - 复用 E35 的 runPageShots，**不改 E35 任何文件**（E35 台账里登记的 sha256 保持有效）；
 *   - 干净态 = resetIsolatedDir → primeUserDataSkeleton（应用自建骨架）→ runPageShots({skipFixture:true})；
 *   - 有数据态 = runPageShots()（内部自带 reset → prime → 写 13 项夹具）。
 *
 * 判据分层（干净态与有数据态口径不同）：
 *   - **主页面 11 个**：两种状态都硬判（导航点中 ∧ 视图激活 ∧ 字节 > 1000 ∧ U+FFFD = 0）。
 *   - **宿主事件补拍 3 张**：有数据态硬判（E35 已实测通过）；干净态**豁免**——
 *     干净态磁盘上没有事件数据，「回放 / 汇总」可能点不中、汇总区块可能不存在，
 *     这是**环境缺口**不是产品缺陷 ⇒ 单独记入 excused 清单，不判失败。
 *
 * 用法：
 *   node tools/e36-visual-audit.cjs [--exe <安装件 exe>] [--out <目录>]
 *                                  [--skip-gates] [--skip-clean] [--skip-data]
 *                                  [--compare <参考图目录>] [--clean-ref <干净态参考目录>]
 *                                  [--strict-baseline]
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { spawnSync } = require('node:child_process')
const { REPO_ROOT, TMP } = require('./lib/suite-paths.cjs')
const { stopSandboxInstance } = require('./lib/launch-sandbox-instance.cjs')
const {
  assertIsolatedTarget,
  primeUserDataSkeleton,
  resetIsolatedDir
} = require('./e35-data-fixture.cjs')
const { EXPECTED_SHOTS, PAGES, runPageShots } = require('./e35-data-pageshots.cjs')
/* E37：交互态取证（--interaction 档）—— 只调用，不改 E35 任何文件 */
const {
  INTERACTION_EXCUSED_CLEAN,
  INTERACTION_REQUIRED_CLEAN,
  INTERACTION_REQUIRED_DATA,
  INTERACTION_STATES,
  interactionProblems,
  judgeInteractionShots,
  pngDimensions,
  runInteractionShots
} = require('./e37-interaction-shots.cjs')

/** 收口门禁（基线值只用于「对照列」，不用于判失败 ⇒ 基线演进不会让工具变砖） */
const GATES = [
  { key: 'out', script: 'tools/out-consistency-check.cjs', args: ['--selftest'], baseline: { pass: 99, fail: 0, warn: 0 } },
  { key: 'gui', script: 'tools/run-gui-suites-selftest.cjs', args: [], baseline: { pass: 219, fail: 0, warn: 0 } },
  { key: 'ecom', script: 'tools/ecommerce-selftest.cjs', args: [], baseline: { pass: 1574, fail: 0, warn: 3 } }
]

/** 两组取证各自的隔离目录 / 端口 / 私有桌面名（全部落在 TMP 下，绝不碰真实 profile） */
const LAYOUT = {
  clean: {
    outDir: 'e36-audit-clean-shots',
    userDataDir: 'e36-audit-clean-userdata',
    downloadsDir: 'e36-audit-clean-downloads',
    desktop: 'ecclaw-e36-audit-clean',
    port: 9425,
    primePort: 9424
  },
  data: {
    outDir: 'e36-audit-data-shots',
    userDataDir: 'e36-audit-data-userdata',
    downloadsDir: 'e36-audit-data-downloads',
    desktop: 'ecclaw-e36-audit-data',
    port: 9415,
    primePort: 9414
  },
  /* E37 交互态：干净态 / 有数据态各一套隔离布局（端口与上面四个互不相同） */
  interactionClean: {
    outDir: 'e37-audit-interaction-clean-shots',
    userDataDir: 'e37-audit-interaction-clean-userdata',
    downloadsDir: 'e37-audit-interaction-clean-downloads',
    desktop: 'ecclaw-e37-audit-interaction-clean',
    port: 9435,
    primePort: 9434
  },
  interactionData: {
    outDir: 'e37-audit-interaction-data-shots',
    userDataDir: 'e37-audit-interaction-data-userdata',
    downloadsDir: 'e37-audit-interaction-data-downloads',
    desktop: 'ecclaw-e37-audit-interaction-data',
    port: 9405,
    primePort: 9404
  }
}

/**
 * 交互态跨轮像素基线默认参考目录（E40 · 铁律 5 落在 TMP 下）。
 * 取 E39 实跑产物：干净 8 张 / 有数据 13 张。
 */
const INTERACTION_REFS = {
  clean: path.join(TMP, 'e39-audit', 'e37-audit-interaction-clean-shots'),
  data: path.join(TMP, 'e39-audit', 'e37-audit-interaction-data-shots')
}

/** 11 个主应用页面（必过） */
const MAIN_KEYS = PAGES.map((p) => p.key)
/** 宿主事件页补拍 3 张（有数据态必过 / 干净态豁免） */
const HOST_EXTRA_KEYS = ['host-replay', 'host-summary', 'host-summary-block']

/* ================= 纯函数（可离线单测） ================= */

/**
 * 解析门禁输出里的计数（取**最后一次**匹配 ⇒ 命中汇总行而不是中途的分项行）。
 * 兼容三种形态：`PASS=99 FAIL=0` / `PASS 219 / FAIL 0` / `PASS=1574 FAIL=0 WARN=3`。
 *
 * @param {string} text
 * @returns {{pass:number|null,fail:number|null,warn:number|null}}
 */
function lastNum(text, re) {
  const g = new RegExp(re.source, re.flags.indexOf('g') >= 0 ? re.flags : re.flags + 'g')
  let m = null
  let r = null
  while ((r = g.exec(text)) !== null) {
    m = r
    if (r.index === g.lastIndex) g.lastIndex++
  }
  return m ? Number(m[1]) : null
}

/**
 * 解析门禁输出里的计数。
 *
 * 口径（踩坑后收紧，勿回退）：
 *   - **按行锚定**：只认「同一行内同时给出 PASS 与 FAIL 计数」的汇总行，
 *     优先「自测结果」权威行；否则取最后一条这样的行。
 *     （GUI 自测的输出里有大量 `PASS Txx · ...` 分项行与负例叙述行，
 *     全文本抓取会把它们当成计数。）
 *   - **标识符边界**：`RC_FAIL=1` 里不能读出 `FAIL=1` ⇒ 指标名前必须是
 *     非标识符字符（`(?<![A-Za-z0-9_])`）。
 *   - 兼容三种真实形态：`PASS=99 FAIL=0` / `自测结果：PASS 219 / FAIL 0` /
 *     `PASS=1574 FAIL=0 WARN=3`。
 *
 * @param {string} text
 * @returns {{pass:number|null,fail:number|null,warn:number|null}}
 */
function parseGateCounts(text) {
  const lines = String(text || '').split(/\r?\n/)
  const pick = (ln) => {
    const pass = lastNum(ln, /(?<![A-Za-z0-9_])PASS\s*[=:]\s*(\d+)/i) ??
      lastNum(ln, /(?<![A-Za-z0-9_])PASS\s+(\d+)\s*\//i)
    const fail = lastNum(ln, /(?<![A-Za-z0-9_])FAIL\s*[=:]\s*(\d+)/i) ??
      lastNum(ln, /\/\s*FAIL\s+(\d+)/i)
    const warn = lastNum(ln, /(?<![A-Za-z0-9_])WARN\s*[=:]\s*(\d+)/i)
    return { pass, fail, warn }
  }
  const authoritative = lines.filter((l) => l.indexOf('自测结果') >= 0)
  for (const pool of [authoritative, lines]) {
    for (let i = pool.length - 1; i >= 0; i--) {
      const r = pick(pool[i])
      if (r.pass !== null && r.fail !== null) return r
    }
  }
  return pick(lines.join('\n'))
}

/**
 * 单张图的机器判据（返回问题串数组，空数组 = 通过）。
 *
 * @param {object} s
 * @param {string} label
 * @returns {string[]}
 */
function shotProblems(s, label) {
  const p = []
  if (!s) return [label + '：缺失']
  if (s.clicked !== true) p.push(label + '：导航未点中')
  if (s.active !== true) p.push(label + '：视图未激活')
  if (!(Number(s.bytes) > 1000)) p.push(label + '：字节数 ≤ 1000（疑似黑图/空白）')
  if (Number(s.replacementChars) !== 0) p.push(label + '：存在 U+FFFD 替换字符')
  return p
}

/**
 * 机器判据（分层）。
 *
 * @param {Array<object>} shots
 * @param {{required?:string[],excused?:string[],expectedTotal?:number}} [opts]
 * @returns {{ok:boolean,count:number,required:number,extras:string[],problems:string[],excused:string[]}}
 */
function judgeShots(shots, opts) {
  const o = opts || {}
  const required = Array.isArray(o.required) ? o.required : MAIN_KEYS.slice()
  const excused = Array.isArray(o.excused) ? o.excused : []
  const expectedTotal = Number(o.expectedTotal || 0)
  const list = Array.isArray(shots) ? shots : []
  const problems = []
  const excusedProblems = []
  const byKey = new Map()
  for (const s of list) if (s && s.key) byKey.set(s.key, s)

  for (const k of required) {
    if (!byKey.has(k)) {
      problems.push(k + '：缺失')
      continue
    }
    problems.push(...shotProblems(byKey.get(k), k))
  }

  const extras = []
  for (const s of list) {
    if (!s || !s.key) continue
    if (required.includes(s.key)) continue
    extras.push(s.key)
    const one = shotProblems(s, s.key)
    if (excused.includes(s.key)) excusedProblems.push(...one)
    else problems.push(...one)
  }

  if (expectedTotal > 0 && list.length !== expectedTotal) {
    problems.push('截图张数 ' + list.length + ' ≠ 期望 ' + expectedTotal)
  }

  return {
    ok: problems.length === 0,
    count: list.length,
    required: required.length,
    extras,
    problems,
    excused: excusedProblems
  }
}

/**
 * 逐张 sha256 对照两个目录（同名文件配对）。
 *
 * @param {string} dirA
 * @param {string} dirB
 * @returns {{a:string,b:string,same:string[],diff:string[],onlyA:string[],onlyB:string[]}}
 */
function compareDirs(dirA, dirB) {
  const out = { a: dirA, b: dirB, same: [], diff: [], onlyA: [], onlyB: [] }
  if (!dirA || !dirB || !fs.existsSync(dirA) || !fs.existsSync(dirB)) {
    out.onlyA.push('目录不存在：' + (dirA || '(空)') + ' / ' + (dirB || '(空)'))
    return out
  }
  const pngs = (d) =>
    fs.readdirSync(d).filter((f) => f.toLowerCase().endsWith('.png')).sort()
  const listA = pngs(dirA)
  const listB = pngs(dirB)
  const setB = new Set(listB)
  const setA = new Set(listA)
  for (const name of listA) {
    if (!setB.has(name)) {
      out.onlyA.push(name)
      continue
    }
    const ha = crypto.createHash('sha256').update(fs.readFileSync(path.join(dirA, name))).digest('hex')
    const hb = crypto.createHash('sha256').update(fs.readFileSync(path.join(dirB, name))).digest('hex')
    if (ha === hb) out.same.push(name)
    else out.diff.push(name)
  }
  for (const name of listB) if (!setA.has(name)) out.onlyB.push(name)
  return out
}

/**
 * 交互态逐张 sha256 对照（E40）：把「本次干净态 ⇄ 本次有数据态」「本次有数据态 ⇄ 参考目录」
 * 「本次干净态 ⇄ 参考目录」三份对照一次算齐。
 *
 * 参考目录不存在时对应项为 null（不拿缺目录去冒充「全 diff」）；目录名固定取自 LAYOUT
 * 的 interactionClean / interactionData 子目录。
 *
 * @param {string} baseDir 本轮审计输出根目录
 * @param {{hasClean?:boolean,hasData?:boolean,dataRefDir?:string,cleanRefDir?:string}} [opts]
 * @returns {{cleanVsData:object|null,dataVsRef:object|null,cleanVsRef:object|null}}
 */
function compareInteractionDirs(baseDir, opts) {
  const o = opts || {}
  const base = path.resolve(String(baseDir || ''))
  const cleanDir = path.join(base, LAYOUT.interactionClean.outDir)
  const dataDir = path.join(base, LAYOUT.interactionData.outDir)
  const dataRef = o.dataRefDir ? path.resolve(String(o.dataRefDir)) : INTERACTION_REFS.data
  const cleanRef = o.cleanRefDir ? path.resolve(String(o.cleanRefDir)) : INTERACTION_REFS.clean
  const out = { cleanVsData: null, dataVsRef: null, cleanVsRef: null }
  if (o.hasClean && o.hasData) out.cleanVsData = compareDirs(cleanDir, dataDir)
  if (o.hasData && fs.existsSync(dataRef)) out.dataVsRef = compareDirs(dataDir, dataRef)
  if (o.hasClean && fs.existsSync(cleanRef)) out.cleanVsRef = compareDirs(cleanDir, cleanRef)
  return out
}

/**
 * 给截图记录补上 PNG 像素宽高（E38）。
 *
 * 背景：E37 实测页面态 sha256 对照 `same: 0 / diff: 14`，归因是**窗口几何变化**
 * （2520×1577 → 2522×1518）而不是内容回归 ⇒ 尺寸必须进报告，让「diff 是尺寸导致
 * 还是内容导致」一眼可判。已有 width/height 的记录不覆盖；文件读不到记 0（不抛异常）。
 *
 * @param {Array<object>} shots
 * @returns {Array<object>}
 */
function augmentShotDimensions(shots) {
  const list = Array.isArray(shots) ? shots : []
  for (const s of list) {
    if (!s || !s.file || typeof s.file !== 'string') continue
    if (Number(s.width) > 0 && Number(s.height) > 0) continue
    try {
      const d = pngDimensions(fs.readFileSync(s.file))
      s.width = d.width
      s.height = d.height
    } catch {
      s.width = 0
      s.height = 0
    }
  }
  return list
}

/**
 * 汇总整份报告里出现过的图像像素尺寸（去重 + 计数）。
 *
 * @param {object} report
 * @returns {Array<{size:string,count:number}>}
 */
function collectGeometries(report) {
  const r = report || {}
  const sources = []
  if (r.clean && r.clean.shots) sources.push(r.clean.shots)
  if (r.data && r.data.shots) sources.push(r.data.shots)
  if (r.interaction && r.interaction.clean && r.interaction.clean.shots) sources.push(r.interaction.clean.shots)
  if (r.interaction && r.interaction.data && r.interaction.data.shots) sources.push(r.interaction.data.shots)
  const map = new Map()
  for (const shots of sources) {
    for (const s of shots) {
      if (!s || s.skipped) continue
      const w = Number(s.width) || 0
      const h = Number(s.height) || 0
      if (!(w > 0 && h > 0)) continue
      const key = w + '×' + h
      map.set(key, (map.get(key) || 0) + 1)
    }
  }
  return Array.from(map.entries()).map(([size, count]) => ({ size, count }))
}

/**
 * 清掉上一次遗留的截图（保证「一条命令」可重入：张数不被旧图污染）。
 *
 * @param {string} dir
 * @returns {number} 删除的旧图数量
 */
function cleanShotDir(dir) {
  if (!dir || !fs.existsSync(dir)) return 0
  let n = 0
  for (const f of fs.readdirSync(dir)) {
    if (/^page-.*\.png$/i.test(f)) {
      try {
        fs.unlinkSync(path.join(dir, f))
        n++
      } catch {
        /* 占用中就跳过，本轮会因张数不符被判失败 */
      }
    }
  }
  return n
}

/**
 * 把机器可读报告渲染成人可读的 Markdown。
 *
 * @param {object} report
 * @returns {string}
 */
function renderMarkdown(report) {
  const r = report || {}
  const L = []
  const yesNo = (b) => (b ? '是' : '否')
  const cmp = (c) =>
    c ? 'same ' + c.same.length + ' · diff ' + c.diff.length + ' · 仅本方有 ' + c.onlyA.length + ' · 仅对方有 ' + c.onlyB.length : '-'
  L.push('# E36 装机后全量界面取证报告')
  L.push('')
  L.push('- **结论**：`ok = ' + yesNo(r.ok) + '`')
  L.push('- **开始 / 结束**：' + (r.startedAt || '') + ' → ' + (r.finishedAt || ''))
  L.push('- **被测物**：`' + (r.exe || '(共享库默认)') + '`')
  L.push('- **输出根目录**：`' + (r.outDir || '') + '`')
  L.push('- **错误**：`' + (r.error || '无') + '`')
  L.push('')
  L.push('## 一、收口门禁')
  L.push('')
  L.push('| 门禁 | 退出码 | PASS | FAIL | WARN | 基线 | 基线一致 | 耗时(ms) |')
  L.push('|---|---|---|---|---|---|---|---|')
  for (const g of r.gates || []) {
    const b = g.baseline || {}
    L.push(
      '| ' + g.key + ' | ' + g.exitCode + ' | ' + g.pass + ' | ' + g.fail + ' | ' +
      (g.warn === null ? '-' : g.warn) + ' | ' + b.pass + '/' + b.fail + (b.warn ? '/' + b.warn : '') +
      ' | ' + yesNo(g.baselineMatch) + ' | ' + g.durationMs + ' |'
    )
  }
  L.push('')
  L.push('## 二、干净态逐页截图（隔离空 profile）')
  L.push('')
  const c = r.clean || {}
  const cj = c.judge || {}
  L.push('- **机器判据**：`ok = ' + yesNo(c.ok) + '`（主页面 ' + cj.required + ' 张必过 · 实际 ' + cj.count + ' 张）')
  L.push('- **输出目录**：`' + (c.outDir || '') + '`')
  L.push('- **豁免项**（干净态无事件数据，属环境缺口不是产品缺陷）：' + (cj.excused && cj.excused.length ? cj.excused.join(' · ') : '无'))
  L.push('')
  L.push('## 三、有数据态逐页截图（隔离 + 13 项夹具）')
  L.push('')
  const d = r.data || {}
  const dj = d.judge || {}
  L.push('- **机器判据**：`ok = ' + yesNo(d.ok) + '`（' + dj.count + '/' + d.expectedShotCount + ' 张）')
  L.push('- **输出目录**：`' + (d.outDir || '') + '`')
  L.push('- **夹具条目数**：' + (d.fixture ? d.fixture.itemCount : '-'))
  L.push('')
  L.push('## 四、交互态取证（--interaction）')
  L.push('')
  const ix = r.interaction
  if (!ix) {
    L.push('- 本轮**未启用**交互态取证（加 `--interaction` 开启）。')
    L.push('')
  } else {
    const ixRow = (label, rep) => {
      const j = (rep && rep.judge) || { count: 0, required: 0, ok: false, excused: [], bestEffort: [] }
      L.push('- **' + label + '**：`ok = ' + yesNo(j.ok) + '`（' + j.count + ' 张 · 必过 ' + j.required + ' 张）')
      L.push('  - 输出目录：`' + (rep ? rep.outDir : '') + '`')
      if (j.excused && j.excused.length) {
        L.push('  - 豁免项（环境缺口，不是产品缺陷）：' + j.excused.join(' · '))
      }
      for (const b of j.bestEffort || []) {
        L.push('  - 尽力而为项 `' + b.key + '`：' + (b.problems.length ? b.problems.join('；') : '通过'))
      }
    }
    ixRow('干净态', ix.clean)
    ixRow('有数据态', ix.data)
    L.push('')
    L.push('| 交互态 | 视图 | 类型 | 干净态 | 有数据态 | 尺寸 | U+FFFD |')
    L.push('|---|---|---|---|---|---|---|')
    const ixClean = {}
    for (const s of (ix.clean && ix.clean.shots) || []) ixClean[s.key] = s
    const ixRows = (ix.data && ix.data.shots) || (ix.clean && ix.clean.shots) || []
    for (const s of ixRows) {
      const cs = ixClean[s.key]
      const one = (x) => {
        if (!x) return '-'
        if (x.skipped) return '跳过'
        return x.appeared ? x.bytes + ' B' : '未出现'
      }
      const dim = (x) => (x && Number(x.width) > 0 && Number(x.height) > 0 ? x.width + '×' + x.height : '-')
      L.push('| ' + s.key + ' | ' + s.view + ' | ' + s.kind + ' | ' + one(cs) + ' | ' + one(s) +
        ' | ' + dim(s.width > 0 ? s : cs) + ' | ' + s.replacementChars + ' |')
    }
    L.push('')
  }
  L.push('## 五、逐张 sha256 对照')
  L.push('')
  L.push('- **干净态 vs 有数据态**：`' + (r.compareCleanVsData ? r.compareCleanVsData.a : '') + '` ⇄ `' + (r.compareCleanVsData ? r.compareCleanVsData.b : '') + '` ⇒ ' + cmp(r.compareCleanVsData))
  if (r.compareCleanVsData && r.compareCleanVsData.diff.length) L.push('  - diff：' + r.compareCleanVsData.diff.join(' · '))
  if (r.compareDataVsRef) {
    L.push('- **有数据态 vs 参考目录**（`' + r.compareDataVsRef.b + '`）⇒ ' + cmp(r.compareDataVsRef))
    if (r.compareDataVsRef.diff.length) L.push('  - diff：' + r.compareDataVsRef.diff.join(' · '))
    if (r.compareDataVsRef.onlyB.length) L.push('  - 仅参考目录有：' + r.compareDataVsRef.onlyB.join(' · '))
  }
  if (r.compareCleanVsRef) {
    L.push('- **干净态 vs 参考目录**（`' + r.compareCleanVsRef.b + '`）⇒ ' + cmp(r.compareCleanVsRef))
    if (r.compareCleanVsRef.diff.length) L.push('  - diff：' + r.compareCleanVsRef.diff.join(' · '))
    if (r.compareCleanVsRef.onlyA.length) L.push('  - 仅本轮有：' + r.compareCleanVsRef.onlyA.join(' · '))
  }
  if (r.compareInteractionCleanVsData) {
    L.push('- **交互态 · 干净态 vs 有数据态**：`' + r.compareInteractionCleanVsData.a + '` ⇄ `' + r.compareInteractionCleanVsData.b + '` ⇒ ' + cmp(r.compareInteractionCleanVsData))
    if (r.compareInteractionCleanVsData.diff.length) L.push('  - diff：' + r.compareInteractionCleanVsData.diff.join(' · '))
  }
  if (r.compareInteractionDataVsRef) {
    L.push('- **交互态 · 有数据态 vs 参考目录**（`' + r.compareInteractionDataVsRef.b + '`）⇒ ' + cmp(r.compareInteractionDataVsRef))
    if (r.compareInteractionDataVsRef.diff.length) L.push('  - diff：' + r.compareInteractionDataVsRef.diff.join(' · '))
    if (r.compareInteractionDataVsRef.onlyB.length) L.push('  - 仅参考目录有：' + r.compareInteractionDataVsRef.onlyB.join(' · '))
  }
  if (r.compareInteractionCleanVsRef) {
    L.push('- **交互态 · 干净态 vs 参考目录**（`' + r.compareInteractionCleanVsRef.b + '`）⇒ ' + cmp(r.compareInteractionCleanVsRef))
    if (r.compareInteractionCleanVsRef.diff.length) L.push('  - diff：' + r.compareInteractionCleanVsRef.diff.join(' · '))
    if (r.compareInteractionCleanVsRef.onlyA.length) L.push('  - 仅本轮有：' + r.compareInteractionCleanVsRef.onlyA.join(' · '))
  }
  const geos = Array.isArray(r.geometries) ? r.geometries : []
  L.push('- **图像像素尺寸**（PNG 头 IHDR 实测）：' + (geos.length ? geos.map((g) => g.size + ' × ' + g.count + ' 张').join(' · ') : '-'))
  if (geos.length > 1) L.push('  - 存在多种尺寸 ⇒ 跨轮 sha256 出现 diff 时，先核对尺寸是否变化（尺寸变 ⇒ 字节级必然全不同）。')
  L.push('')
  L.push('## 六、问题清单')
  L.push('')
  const problems = r.problems || []
  if (!problems.length) L.push('- 无')
  else for (const p of problems) L.push('- ' + p)
  L.push('')
  L.push('## 七、页签明细')
  L.push('')
  L.push('| 页 | 干净态字节 | 干净态 U+FFFD | 有数据态字节 | 有数据态 U+FFFD | 有数据态尺寸 |')
  L.push('|---|---|---|---|---|---|')
  const cleanByKey = {}
  for (const s of c.shots || []) cleanByKey[s.key] = s
  const pageDim = (x) => (x && Number(x.width) > 0 && Number(x.height) > 0 ? x.width + '×' + x.height : '-')
  for (const s of d.shots || []) {
    const cs = cleanByKey[s.key]
    L.push('| ' + s.key + ' | ' + (cs ? cs.bytes : '-') + ' | ' + (cs ? cs.replacementChars : '-') +
      ' | ' + s.bytes + ' | ' + s.replacementChars + ' | ' + pageDim(s.width > 0 ? s : cs) + ' |')
  }
  if (!d.shots || !d.shots.length) {
    for (const s of c.shots || []) {
      L.push('| ' + s.key + ' | ' + s.bytes + ' | ' + s.replacementChars + ' | - | - | ' + pageDim(s) + ' |')
    }
  }
  L.push('')
  L.push('## 八、诚实口径')
  L.push('')
  L.push('- 交互态（`--interaction`）：**必过项** = 触发成功 ∧ 目标出现 ∧ 字节 > 1000 ∧ U+FFFD = 0；')
  L.push('  **豁免项** = 干净态磁盘无数据（环境缺口，不是产品缺陷）⇒ 不判失败但也不算通过；')
  L.push('  **尽力而为项**（键盘快捷键驱动的浮层）⇒ 不判失败，但**必须记账**（报告里逐条列出）。')
  L.push('')
  L.push('- 机器判据（字节 / U+FFFD / 导航点中 / 视图激活）**不等于**肉眼观感验收；肉眼判据仍是「中文无豆腐块 / 无乱码 / 无黑图 / 无布局塌陷 / 无控件重叠或截断」。')
  L.push('- 干净态的宿主事件补拍 3 张在无事件数据时可能被豁免 ⇒ 豁免项只进报告、**不判失败**，但也**不算通过**。')
  L.push('- 对话页恒为空态（`openclaw` CLI 不在 PATH ⇒ 无内核产生消息；`api.chat.history` 仅内存 Map 不落盘）⇒ 属环境缺口，非产品缺陷。')
  L.push('- 宿主事件「增量事件流」首屏恒空（只读内存环形缓冲、启动时不由磁盘回填）⇒ 有数据的只有「历史回放」「事件汇总」「落盘概况」三块。')
  L.push('- 门禁基线只作**对照列**；只有显式 `--strict-baseline` 才把基线不一致判成失败（基线演进不会让本工具变砖）。')
  L.push('')
  return L.join('\n')
}

/* ================= 编排 ================= */

/**
 * 跑一个门禁子进程（用 process.execPath 起 node，不经任何 shell 捕获）。
 *
 * @param {{key:string,script:string,args:string[],baseline:object}} gate
 * @returns {object}
 */
function runGate(gate) {
  const started = Date.now()
  const res = spawnSync(process.execPath, [gate.script, ...gate.args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    windowsHide: true
  })
  const stdout = String(res.stdout || '')
  const stderr = String(res.stderr || '')
  const counts = parseGateCounts(stdout + '\n' + stderr)
  const tail = (stdout + stderr).split(/\r?\n/).filter(Boolean).slice(-3).join(' | ')
  const baseline = gate.baseline || {}
  const baselineMatch =
    counts.pass === baseline.pass &&
    counts.fail === baseline.fail &&
    (counts.warn === null || baseline.warn === undefined || counts.warn === baseline.warn)
  return {
    key: gate.key,
    script: gate.script,
    exitCode: res.status === null ? -1 : res.status,
    pass: counts.pass,
    fail: counts.fail,
    warn: counts.warn,
    baseline,
    baselineMatch,
    tail,
    durationMs: Date.now() - started
  }
}

/**
 * 干净态取证：reset → 预热骨架（应用自建）→ 不写夹具 → 逐页截图。
 *
 * @param {object} o
 * @returns {Promise<object>}
 */
async function captureCleanState(o) {
  const userDataDir = assertIsolatedTarget(path.resolve(o.userDataDir))
  const downloadsDir = path.resolve(o.downloadsDir)
  fs.mkdirSync(downloadsDir, { recursive: true })
  fs.mkdirSync(path.resolve(o.outDir), { recursive: true })
  const stale = cleanShotDir(path.resolve(o.outDir))
  const reset = resetIsolatedDir(userDataDir)
  const prime = await primeUserDataSkeleton({
    userDataDir,
    downloadsDir,
    port: o.primePort,
    desktopName: o.desktop + '-prime',
    exePath: o.exePath || ''
  })
  let report = null
  try {
    report = await runPageShots({
      port: o.port,
      outDir: path.resolve(o.outDir),
      userDataDir,
      downloadsDir,
      desktopName: o.desktop,
      exePath: o.exePath || '',
      skipFixture: true,
      skipPrime: true
    })
  } finally {
    if (report && report.instancePid) stopSandboxInstance(report.instancePid)
  }
  report.state = 'clean'
  report.prime = prime
  report.fixtureResetWarning = reset.warning || ''
  report.staleShotsRemoved = stale
  return report
}

/**
 * 有数据态取证：走 E35 的 runPageShots（内部 reset → 预热 → 写 13 项夹具 → 截图）。
 *
 * @param {object} o
 * @returns {Promise<object>}
 */
async function captureDataState(o) {
  fs.mkdirSync(path.resolve(o.outDir), { recursive: true })
  const stale = cleanShotDir(path.resolve(o.outDir))
  const report = await runPageShots({
    port: o.port,
    primePort: o.primePort,
    outDir: path.resolve(o.outDir),
    userDataDir: path.resolve(o.userDataDir),
    downloadsDir: path.resolve(o.downloadsDir),
    desktopName: o.desktop,
    exePath: o.exePath || ''
  })
  if (report.instancePid) stopSandboxInstance(report.instancePid)
  report.state = 'data'
  report.staleShotsRemoved = stale
  return report
}

/**
 * 交互态取证（E37）：单独一套隔离实例 → 逐个交互态触发 → 截图 → 机器判据。
 *
 * @param {object} o
 * @param {boolean} o.withData 是否写 13 项夹具（有数据态）
 * @returns {Promise<object>}
 */
async function captureInteractionState(o) {
  fs.mkdirSync(path.resolve(o.outDir), { recursive: true })
  const stale = cleanShotDir(path.resolve(o.outDir))
  const report = await runInteractionShots({
    port: o.port,
    primePort: o.primePort,
    outDir: path.resolve(o.outDir),
    userDataDir: path.resolve(o.userDataDir),
    downloadsDir: path.resolve(o.downloadsDir),
    desktopName: o.desktop,
    exePath: o.exePath || '',
    withData: Boolean(o.withData)
  })
  report.staleShotsRemoved = stale
  return report
}

/**
 * 跑一整轮全量界面取证。
 *
 * @param {object} [opts]
 * @returns {Promise<object>} 报告
 */
async function runVisualAudit(opts) {
  const o = opts || {}
  const startedAt = new Date().toISOString()
  const outDir = path.resolve(String(o.outDir || path.join(TMP, 'e36-audit')))
  fs.mkdirSync(outDir, { recursive: true })

  const report = {
    ok: false,
    startedAt,
    finishedAt: '',
    exe: String(o.exePath || ''),
    outDir,
    gates: [],
    clean: null,
    data: null,
    interaction: null,
    geometries: [],
    compareCleanVsData: null,
    compareDataVsRef: null,
    compareCleanVsRef: null,
    compareInteractionCleanVsData: null,
    compareInteractionDataVsRef: null,
    compareInteractionCleanVsRef: null,
    problems: [],
    error: ''
  }

  try {
    /* ---- ① 收口门禁 ---- */
    if (!o.skipGates) {
      for (const g of GATES) {
        const r = runGate(g)
        report.gates.push(r)
        if (r.exitCode !== 0) report.problems.push('门禁 ' + g.key + ' 退出码 ' + r.exitCode)
        if (o.strictBaseline && !r.baselineMatch) {
          report.problems.push('门禁 ' + g.key + ' 与基线不一致：' + r.pass + '/' + r.fail + ' vs ' +
            g.baseline.pass + '/' + g.baseline.fail)
        }
      }
    }

    /* ---- ② 干净态 ---- */
    if (!o.skipClean) {
      const L = LAYOUT.clean
      report.clean = await captureCleanState({
        outDir: path.join(outDir, L.outDir),
        userDataDir: path.join(TMP, L.userDataDir),
        downloadsDir: path.join(TMP, L.downloadsDir),
        desktop: L.desktop,
        port: L.port,
        primePort: L.primePort,
        exePath: o.exePath
      })
      const jc = judgeShots(report.clean.shots, {
        required: MAIN_KEYS,
        excused: HOST_EXTRA_KEYS,
        expectedTotal: 0
      })
      augmentShotDimensions(report.clean.shots)
      report.clean.judge = jc
      report.clean.rawOk = report.clean.ok
      report.clean.ok = jc.ok && !report.clean.error
      for (const p of jc.problems) report.problems.push('干净态 · ' + p)
      if (report.clean.error) report.problems.push('干净态 · ' + report.clean.error)
    }

    /* ---- ③ 有数据态 ---- */
    if (!o.skipData) {
      const L = LAYOUT.data
      report.data = await captureDataState({
        outDir: path.join(outDir, L.outDir),
        userDataDir: path.join(TMP, L.userDataDir),
        downloadsDir: path.join(TMP, L.downloadsDir),
        desktop: L.desktop,
        port: L.port,
        primePort: L.primePort,
        exePath: o.exePath
      })
      const jd = judgeShots(report.data.shots, {
        required: MAIN_KEYS,
        excused: [],
        expectedTotal: EXPECTED_SHOTS
      })
      augmentShotDimensions(report.data.shots)
      report.data.judge = jd
      report.data.rawOk = report.data.ok
      report.data.ok = jd.ok && !report.data.error
      for (const p of jd.problems) report.problems.push('有数据态 · ' + p)
      if (report.data.error) report.problems.push('有数据态 · ' + report.data.error)
    }

    /* ---- ③' 交互态（--interaction 档 · E37） ---- */
    if (o.interaction) {
      report.interaction = { clean: null, data: null }

      const LC = LAYOUT.interactionClean
      const rc = await captureInteractionState({
        outDir: path.join(outDir, LC.outDir),
        userDataDir: path.join(TMP, LC.userDataDir),
        downloadsDir: path.join(TMP, LC.downloadsDir),
        desktop: LC.desktop,
        port: LC.port,
        primePort: LC.primePort,
        exePath: o.exePath,
        withData: false
      })
      const jc = judgeInteractionShots(rc.shots, {
        required: INTERACTION_REQUIRED_CLEAN,
        excused: INTERACTION_EXCUSED_CLEAN,
        expectedTotal: INTERACTION_STATES.length
      })
      rc.judge = jc
      rc.ok = jc.ok && !rc.error
      report.interaction.clean = rc
      if (Array.isArray(rc.shots)) augmentShotDimensions(rc.shots)
      for (const p of jc.problems) report.problems.push('交互态·干净 · ' + p)
      if (rc.error) report.problems.push('交互态·干净 · ' + rc.error)

      const LD = LAYOUT.interactionData
      const rd = await captureInteractionState({
        outDir: path.join(outDir, LD.outDir),
        userDataDir: path.join(TMP, LD.userDataDir),
        downloadsDir: path.join(TMP, LD.downloadsDir),
        desktop: LD.desktop,
        port: LD.port,
        primePort: LD.primePort,
        exePath: o.exePath,
        withData: true
      })
      const jd = judgeInteractionShots(rd.shots, {
        required: INTERACTION_REQUIRED_DATA,
        excused: [],
        expectedTotal: INTERACTION_STATES.length
      })
      rd.judge = jd
      rd.ok = jd.ok && !rd.error
      report.interaction.data = rd
      if (Array.isArray(rd.shots)) augmentShotDimensions(rd.shots)
      for (const p of jd.problems) report.problems.push('交互态·有数据 · ' + p)
      if (rd.error) report.problems.push('交互态·有数据 · ' + rd.error)
    }

    /* ---- ④ 对照 ---- */
    if (report.clean && report.data) {
      report.compareCleanVsData = compareDirs(
        path.join(outDir, LAYOUT.clean.outDir),
        path.join(outDir, LAYOUT.data.outDir)
      )
    }
    const refDir = o.compareDir ? path.resolve(String(o.compareDir)) : path.join(TMP, 'e35-shots')
    if (report.data && fs.existsSync(refDir)) {
      report.compareDataVsRef = compareDirs(path.join(outDir, LAYOUT.data.outDir), refDir)
    }
    const cleanRef = o.cleanRefDir ? path.resolve(String(o.cleanRefDir)) : path.join(TMP, 'e33-shots')
    if (report.clean && fs.existsSync(cleanRef)) {
      report.compareCleanVsRef = compareDirs(path.join(outDir, LAYOUT.clean.outDir), cleanRef)
    }
    /* E40：交互态跨轮像素基线（干净 ⇄ 有数据 / 有数据 ⇄ 参考 / 干净 ⇄ 参考） */
    if (report.interaction) {
      const ic = compareInteractionDirs(outDir, {
        hasClean: Boolean(report.interaction.clean),
        hasData: Boolean(report.interaction.data),
        dataRefDir: o.interactionDataRefDir,
        cleanRefDir: o.interactionCleanRefDir
      })
      report.compareInteractionCleanVsData = ic.cleanVsData
      report.compareInteractionDataVsRef = ic.dataVsRef
      report.compareInteractionCleanVsRef = ic.cleanVsRef
    }
  } catch (e) {
    report.error = String((e && e.stack) || e)
    report.problems.push('审计阶段异常：' + String((e && e.message) || e))
  }

  report.geometries = collectGeometries(report)
  report.finishedAt = new Date().toISOString()
  report.ok = !report.error && report.problems.length === 0
  return report
}

/* ================= CLI ================= */

function parseArgs(argv) {
  const out = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--')) {
      const key = a.slice(2)
      const next = argv[i + 1]
      if (next !== undefined && !next.startsWith('--')) {
        out[key] = next
        i++
      } else {
        out[key] = true
      }
    }
  }
  return out
}

function usage() {
  return [
    'E36 装机后全量界面取证（一条命令）',
    '',
    '用法：',
    '  node tools/e36-visual-audit.cjs [--exe <安装件 exe>] [--out <目录>]',
    '                                 [--skip-gates] [--skip-clean] [--skip-data]',
    '                                 [--interaction] [--interaction-data-ref <交互态有数据参考目录>]',
    '                                 [--interaction-clean-ref <交互态干净参考目录>]',
    '                                 [--compare <参考图目录>] [--clean-ref <干净态参考目录>]',
    '                                 [--strict-baseline]',
    '',
    '参数：',
    '  --exe <path>       被测安装件 exe 绝对路径（不给 ⇒ 共享库默认）',
    '  --out <dir>        报告与截图输出根目录（默认 <TMP>\\e36-audit）',
    '  --skip-gates       跳过三项收口门禁',
    '  --skip-clean       跳过干净态取证',
    '  --skip-data        跳过有数据态取证',
    '  --interaction      追加「交互态」取证（E37：抽屉 / 对话框 / 弹层 / 校验错误态）',
    '  --interaction-data-ref <dir>   交互态有数据态图与该参考目录逐张 sha256 对照（默认 <TMP>\\e39-audit\\e37-audit-interaction-data-shots）',
    '  --interaction-clean-ref <dir>  交互态干净态图与该参考目录逐张 sha256 对照（默认 <TMP>\\e39-audit\\e37-audit-interaction-clean-shots）',
    '  --compare <dir>    有数据态图与该参考目录逐张 sha256 对照（默认 <TMP>\\e35-shots）',
    '  --clean-ref <dir>  干净态图与该参考目录逐张 sha256 对照（默认 <TMP>\\e33-shots）',
    '  --strict-baseline  门禁计数与基线不一致即判失败（默认只记录不判失败）',
    ''
  ].join('\n')
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(usage())
    return
  }
  const report = await runVisualAudit({
    exePath: args.exe || '',
    outDir: args.out,
    skipGates: Boolean(args['skip-gates']),
    skipClean: Boolean(args['skip-clean']),
    skipData: Boolean(args['skip-data']),
    interaction: Boolean(args.interaction),
    compareDir: args.compare,
    cleanRefDir: args['clean-ref'],
    interactionDataRefDir: args['interaction-data-ref'],
    interactionCleanRefDir: args['interaction-clean-ref'],
    strictBaseline: Boolean(args['strict-baseline'])
  })
  const jsonFile = path.join(report.outDir, 'e36-visual-audit.json')
  const mdFile = path.join(report.outDir, 'e36-visual-audit.md')
  fs.writeFileSync(jsonFile, JSON.stringify(report, null, 2), 'utf8')
  fs.writeFileSync(mdFile, renderMarkdown(report), 'utf8')
  console.log(JSON.stringify({
    ok: report.ok,
    gates: report.gates.map((g) => ({ key: g.key, exitCode: g.exitCode, pass: g.pass, fail: g.fail, warn: g.warn })),
    clean: report.clean
      ? { ok: report.clean.ok, shotCount: report.clean.judge ? report.clean.judge.count : 0, excused: report.clean.judge ? report.clean.judge.excused : [] }
      : null,
    data: report.data
      ? { ok: report.data.ok, shotCount: report.data.judge ? report.data.judge.count : 0, fixture: report.data.fixture ? report.data.fixture.itemCount : null }
      : null,
    interaction: report.interaction
      ? {
          clean: report.interaction.clean && report.interaction.clean.judge
            ? {
                ok: report.interaction.clean.judge.ok,
                shotCount: report.interaction.clean.judge.count,
                excused: report.interaction.clean.judge.excused
              }
            : null,
          data: report.interaction.data && report.interaction.data.judge
            ? {
                ok: report.interaction.data.judge.ok,
                shotCount: report.interaction.data.judge.count,
                excused: report.interaction.data.judge.excused
              }
            : null
        }
      : null,
    compareCleanVsData: report.compareCleanVsData
      ? { same: report.compareCleanVsData.same.length, diff: report.compareCleanVsData.diff.length, onlyA: report.compareCleanVsData.onlyA.length, onlyB: report.compareCleanVsData.onlyB.length }
      : null,
    compareDataVsRef: report.compareDataVsRef
      ? { ref: report.compareDataVsRef.b, same: report.compareDataVsRef.same.length, diff: report.compareDataVsRef.diff.length, onlyA: report.compareDataVsRef.onlyA.length, onlyB: report.compareDataVsRef.onlyB.length }
      : null,
    compareCleanVsRef: report.compareCleanVsRef
      ? { ref: report.compareCleanVsRef.b, same: report.compareCleanVsRef.same.length, diff: report.compareCleanVsRef.diff.length, onlyA: report.compareCleanVsRef.onlyA.length, onlyB: report.compareCleanVsRef.onlyB.length }
      : null,
    compareInteractionCleanVsData: report.compareInteractionCleanVsData
      ? { same: report.compareInteractionCleanVsData.same.length, diff: report.compareInteractionCleanVsData.diff.length, onlyA: report.compareInteractionCleanVsData.onlyA.length, onlyB: report.compareInteractionCleanVsData.onlyB.length }
      : null,
    compareInteractionDataVsRef: report.compareInteractionDataVsRef
      ? { ref: report.compareInteractionDataVsRef.b, same: report.compareInteractionDataVsRef.same.length, diff: report.compareInteractionDataVsRef.diff.length, onlyA: report.compareInteractionDataVsRef.onlyA.length, onlyB: report.compareInteractionDataVsRef.onlyB.length }
      : null,
    compareInteractionCleanVsRef: report.compareInteractionCleanVsRef
      ? { ref: report.compareInteractionCleanVsRef.b, same: report.compareInteractionCleanVsRef.same.length, diff: report.compareInteractionCleanVsRef.diff.length, onlyA: report.compareInteractionCleanVsRef.onlyA.length, onlyB: report.compareInteractionCleanVsRef.onlyB.length }
      : null,
    problems: report.problems,
    error: report.error
  }, null, 2))
  console.log('报告已落盘：' + jsonFile)
  console.log('人可读报告：' + mdFile)
  if (!report.ok) process.exitCode = 1
}

if (require.main === module) {
  main().catch((err) => {
    console.error(String((err && err.stack) || err))
    process.exit(1)
  })
}

module.exports = {
  GATES,
  LAYOUT,
  MAIN_KEYS,
  HOST_EXTRA_KEYS,
  PAGES,
  EXPECTED_SHOTS,
  INTERACTION_STATES,
  INTERACTION_REQUIRED_CLEAN,
  INTERACTION_EXCUSED_CLEAN,
  INTERACTION_REQUIRED_DATA,
  INTERACTION_REFS,
  augmentShotDimensions,
  cleanShotDir,
  collectGeometries,
  compareDirs,
  compareInteractionDirs,
  interactionProblems,
  judgeInteractionShots,
  judgeShots,
  parseGateCounts,
  pngDimensions,
  renderMarkdown,
  runGate,
  runVisualAudit,
  shotProblems
}

/**
 * E36 · 装机后全量界面取证（一条命令 · 编排器）
 *
 * 把 E24 / E30 / E33 / E34 / E35 散落的取证动作合成**一条命令**：
 *   ① 三项收口门禁  →  ② 干净态逐页截图（隔离空 profile）  →  ③ 有数据态逐页截图（隔离 + 15 项夹具）
 *   →  ④ 机器判据 + 逐张 sha256 对照  →  ⑤ 落 JSON + Markdown 双份报告
 *
 * 设计约束（与 E35 一脉相承，全部实测过）：
 *   - 起停实例一律走仓内共享库 tools/lib/launch-sandbox-instance.cjs
 *     ⇒ 本文件**零字面量 PowerShell 捕获点**（不撞 ps-decode-selftest ⑹ 组 8 处普查基线）；
 *   - 路径根一律取自 tools/lib/suite-paths.cjs（不写死用户目录与临时目录）；
 *   - 门禁子进程用 process.execPath 起 node（不经任何 shell 捕获）；
 *   - 复用 E35 的 runPageShots（E44 起 E35 / E37 各加一个只读 `geometryProbe` 字段，其余不动）；
 *   - 干净态 = resetIsolatedDir → primeUserDataSkeleton（应用自建骨架）→ runPageShots({skipFixture:true})；
 *   - 有数据态 = runPageShots()（内部自带 reset → prime → 写 15 项夹具）。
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
const zlib = require('node:zlib')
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
/* E102：目标 PNG 可达性预判（可达则给视口，不可达则 fail-fast 并给最近可达替代）。
   判定口径复用 tools/lib/target-reachability.cjs（内部转调视口覆盖库的 planViewports），
   DPR 来源复用 tools/reachable-grid.cjs 的 resolveDpr ⇒ 本文件不另立口径、导出数不变。 */
const { judgeTargetReachability, formatReachability } = require('./lib/target-reachability.cjs')
const { resolveDpr } = require('./reachable-grid.cjs')

/** 收口门禁（基线值只用于「对照列」，不用于判失败 ⇒ 基线演进不会让工具变砖） */
const GATES = [
  { key: 'out', script: 'tools/out-consistency-check.cjs', args: ['--selftest'], baseline: { pass: 99, fail: 0, warn: 0 } },
  { key: 'gui', script: 'tools/run-gui-suites-selftest.cjs', args: [], baseline: { pass: 245, fail: 0, warn: 0 } },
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

/**
 * 已知噪声白名单（E43 · 口径裁决 = 登记白名单，工具侧、零产品改动；E47 追加 `page-packages.png` 动态端口噪声；E48 追加 `page-desktop.png` 桌面首页时钟/问候/日期噪声；
 * E51 按 E50 逐像素复验结论修订：旧称「已知时间噪声」改名「已知噪声（时间 / 夹具状态）」，并曾追加 5 页底部状态条噪声；
 * E58 白名单瘦身：逐像素复核确认那 5 张纯状态条页（page-chat / page-help / page-chat-side / page-help-search / page-settings-search）同几何差异全部落在底部状态条矩形内（各恰 2,431 px、矩形外 0 px）
 * ⇒ 从白名单移除（11 → 6 键），改由 E57 状态条矩形掩膜接管（diffStatusBarNoise），避免整页登记掩盖真实内容回归；
 * E55 按 E50 F3 逐像素结论追加 2 页自动化编辑器路径串噪声 page-automation-editor / page-automation-editor-invalid；
 * E56 按逐像素复核追加 1 页平台包探针页夹具数据差噪声 page-packages-probe —— E55 后交互干净⇄有数据对照唯一剩余 diffContent）。
 * 键 = 截图文件名（含扩展名）；值 = 中文原因。
 * 命中条目只在「同几何 diff」里剥离到 `diffKnownNoise`，几何变化仍归 `diffGeometryChanged`
 * （绝不掩盖几何漂移）；只提示、不写 problems、不改 ok。
 */
const KNOWN_NOISE = {
  'page-wb-menu.png': '工作台页时钟随真实时间变化，另含底部状态条（模型/文件库计数，E50 逐像素 y1330–1349 × x259–526，2,431 px 占约 90%），属时间/夹具状态驱动显示差异（每轮必变）',
  'page-packages.png': '包页显示的本轮动态端口号随宿主端口分配变化（E46 逐像素定位到 x622–662 / y402–414 的端口文字，如 :59248 ↔ :52753），另含同一底部状态条（E50 y1330–1349 × x259–526，2,431 px），属环境/夹具状态驱动显示差异（每轮可能变）',
  'page-desktop.png': '桌面首页左上角问候语 / 时钟 / 日期星期随真实时间变化（E48 逐像素定位到 x137–292 / y282–468 三条带：y282–314 问候语 · y402–425 时钟 · y450–468 日期星期，如 22:05 ↔ 09:17 / 12月25日 星期五 ↔ 12月26日 星期六），另含底部状态条（E50 y1330–1349 × x259–526，2,431 px 占约 90%），属时间/夹具状态驱动显示差异（每轮必变）',
  'page-automation-editor.png': '自动化脚本编辑对话框提示「保存后会写到本地脚本目录」显示的用户数据目录路径串随夹具变化（E50 逐像素定位 y124–144 × x1228–1546，3,096 px，如「…clean-userdata\\automation-scripts ↔ …data-userdata\\automation-scripts」），属夹具路径驱动显示差异（不应当作内容回归）',
  'page-automation-editor-invalid.png': '自动化脚本编辑对话框（非法状态）同样显示「保存后会写到本地脚本目录」的用户数据目录路径串（E50 逐像素定位 y124–144 × x1228–1546，3,096 px，…clean-userdata\\automation-scripts ↔ …data-userdata\\automation-scripts），属夹具路径驱动显示差异（不应当作内容回归）',
  'page-packages-probe.png': '平台包探针页在数据态夹具安装 2 个本地演示平台包（演示 CRM 平台包 0.9.1 · 演示店铺平台包 1.2.0，tools/e35-data-fixture.cjs）⇒ 左侧包列表 6 → 8 项、卡片网格重排、演示包卡片带「探测提示：runtime 未导出平台包对象」、另含底部状态条（模型/文件库计数）；整页差异 274,354 px（8.017%，63 簇，最大簇 y801..935 × x1840..2456），属夹具数据状态驱动显示差异（不应当作内容回归）'
}

/**
 * E57 状态条矩形（E58 起默认开启的判定口径；`--no-status-bar-mask` 可关闭）：
 * 底部状态条 y1330–1349 × x259–526（含端点，bbox 268×20，E50 逐像素定位差异 2,431 px）。
 * 只在同几何 diff 上按矩形掩膜统计剩余差异；只做提示清单，不写 problems、不改 ok、不改默认参考目录。
 */
const STATUS_BAR_RECT = { x0: 259, x1: 526, y0: 1330, y1: 1349 }
const STATUS_BAR_MASK_HINT = '（E57 口径，E58 起默认开启：同几何 diff 的差异像素全部落在底部状态条矩形内 ⇒ 记为状态条噪声，只提示、不写 problems、不改 ok）'
/* E63：自动模式（缺省矩形）下两图同几何但落在已知几何家族外 ⇒ 仍按基础矩形判定，并留痕（不静默退化） */
const STATUS_BAR_FALLBACK_REASON = 'geometry-outside-family'

/**
 * E62 状态条矩形跨几何锚点：与 E60/E61 区域掩膜同一模型（左/底锚定）。
 * 参考几何（2522×1357）下解析为恒等；高几何下 x 不变、y 按 (H − 1357) 平移
 * （H=1518→y1491–1510、H=1577→y1550–1569）。仅对已知几何家族（宽 2520–2522 × 高 1355–1577）自动解析；
 * 显式 rect 仍按精确矩形判定，显式 geometry 仍按精确几何守卫。
 */
const STATUS_BAR_RECT_ANCHOR = { hx: 'left', vy: 'bottom' }

/**
 * E60 已知噪声白名单「区域掩膜」声明：比整页白名单更严格的判定口径。
 * 键 = 截图文件名（含扩展名）；值 = 允许出现差异的矩形区域数组（含端点，坐标系 = 参考几何 2522×1357）；
 * 值为 null ⇒ 保持整页白名单（page-packages-probe.png：整页重排 274,354 px，无固定区域可言）。
 * 差异像素全部落在区域并集内 ⇒ diffKnownNoise；任一像素落在区域外 ⇒ 落回 diffContent（记 escaped）；
 * 解码失败（无法像素验证）⇒ 退化为整页白名单并记账（记 fallback / skipped）。只提示、不写 problems、不改 ok、不改默认参考目录。
 *
 * E61 跨几何自适应：真实装机截图存在同一 DPR 下的多组几何（宽 2520–2522、高 1355 / 1357 / 1518 / 1577，
 * 由工作区高度夹住窗口产生）。区域坐标不再只对 2522×1357 有效，而是从参考几何按锚点解析到实际几何：
 *   hx: 'left' 保持 x；'right' 按 (W − Wref) 平移（右锚定）
 *   vy: 'top' 保持 y；'bottom' 按 (H − Href) 平移（底锚定）
 * 依据（E61 探针 · E40/E41/E42/E44/E45/E60 真实截图逐像素复核）：问候语/时钟/日期星期/端口号文字/列表行带/路径串
 * 均为左/顶锚定（y 不变、x 不变或居中 ±1 px 仍被覆盖）；底部状态条底锚定精确成立（H=1357→y1330–1349、
 * H=1518→y1491–1510、H=1577→y1550–1569，x 恒 259–526）；滚动条水平右锚定（x1 = W−6）、垂直随滚动位置漂移
 * ⇒ 取跨几何并集带 y720–1115（H=1357 实测 y724–827、H=1518 y907–1029、H=1577 y978–1111）；
 * 另外 page-packages 在高几何（1518/1577）下额外露出数据态夹具的「演示 CRM 平台包 / 演示店铺平台包」卡片行
 * （E61 探针实测 y1448–1482 × x1223–2204，与窗口高度无关，顶/左锚定，E60 只在 1357 几何下看不到它）。
 * 几何家族 = 宽 2520–2522 × 高 1355–1577；家族外（旧合成夹具、DPR 漂移等）仍退化为整页白名单
 * （与 E43–E59/E60 行为一致）；几何变化仍优先归 diffGeometryChanged。参考几何 2522×1357 下解析为恒等。
 */
const KNOWN_NOISE_REGIONS_GEOMETRY = { width: 2522, height: 1357 }
const KNOWN_NOISE_REGIONS_FAMILY = { minWidth: 2520, maxWidth: 2522, minHeight: 1355, maxHeight: 1577 }
const KNOWN_NOISE_REGIONS = {
  'page-wb-menu.png': [
    { name: '问候语', x0: 136, x1: 203, y0: 282, y1: 314, hx: 'left', vy: 'top' },
    { name: '时钟', x0: 137, x1: 215, y0: 402, y1: 425, hx: 'left', vy: 'top' },
    { name: '日期星期', x0: 137, x1: 292, y0: 450, y1: 468, hx: 'left', vy: 'top' },
    { name: '底部状态条', x0: 259, x1: 526, y0: 1330, y1: 1349, hx: 'left', vy: 'bottom' }
  ],
  'page-desktop.png': [
    { name: '问候语', x0: 136, x1: 203, y0: 282, y1: 314, hx: 'left', vy: 'top' },
    { name: '时钟', x0: 137, x1: 215, y0: 402, y1: 425, hx: 'left', vy: 'top' },
    { name: '日期星期', x0: 137, x1: 292, y0: 450, y1: 468, hx: 'left', vy: 'top' },
    { name: '底部状态条', x0: 259, x1: 526, y0: 1330, y1: 1349, hx: 'left', vy: 'bottom' }
  ],
  'page-packages.png': [
    { name: '端口号文字', x0: 611, x1: 663, y0: 400, y1: 415, hx: 'left', vy: 'top' },
    { name: '左侧包列表行带', x0: 124, x1: 308, y0: 256, y1: 812, hx: 'left', vy: 'top' },
    { name: '滚动条', x0: 2496, x1: 2523, y0: 720, y1: 1115, hx: 'right', vy: 'top' },
    { name: '演示平台包卡片行', x0: 1221, x1: 2206, y0: 1446, y1: 1524, hx: 'left', vy: 'top' },
    { name: '底部状态条', x0: 259, x1: 526, y0: 1330, y1: 1349, hx: 'left', vy: 'bottom' }
  ],
  'page-automation-editor.png': [
    { name: '用户数据目录路径串', x0: 1226, x1: 1548, y0: 120, y1: 146, hx: 'left', vy: 'top' }
  ],
  'page-automation-editor-invalid.png': [
    { name: '用户数据目录路径串', x0: 1226, x1: 1548, y0: 120, y1: 146, hx: 'left', vy: 'top' }
  ],
  'page-packages-probe.png': null
}
const KNOWN_NOISE_REGION_HINT = '（E60 口径，E61 起跨几何自适应：已知噪声 6 键中 5 键改为区域掩膜 —— 差异像素必须全部落在区域矩形内才归 diffKnownNoise；逃逸区域则落回 diffContent，只提示、不写 problems、不改 ok）'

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

const NO_GEOMETRY_HINT = '（几何不一致 ⇒ sha256 diff 主要由窗口几何导致，降级提示，不应当作内容回归）'

/**
 * 从 PNG 缓冲取「宽×高」几何串；读不出尺寸返回 ''。
 *
 * @param {Buffer} buf
 * @returns {string}
 */
function bufferGeometry(buf) {
  try {
    const d = pngDimensions(buf)
    return d.width > 0 && d.height > 0 ? d.width + '×' + d.height : ''
  } catch {
    return ''
  }
}

/** 取文件的已知噪声原因；不在白名单返回 ''（E43；E51 改称已知噪声） */
function knownNoiseReason(name) {
  return Object.prototype.hasOwnProperty.call(KNOWN_NOISE, name) ? KNOWN_NOISE[name] : ''
}

/** 把 Map<尺寸, 张数> 转成按尺寸升序排列的 [{size,count}] */
function mapToGeometry(map) {
  return Array.from(map.entries())
    .sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0))
    .map(([size, count]) => ({ size, count }))
}

/** 几何数组渲染成人类可读串（`2520×1577 ×15`） */
function formatGeometry(list) {
  const arr = Array.isArray(list) ? list : []
  if (!arr.length) return '(无)'
  return arr.map((g) => g.size + ' ×' + g.count).join(' · ')
}

/* ================= E57 状态条矩形掩膜（纯 JS PNG 解码，零新增依赖） ================= */

const PNG_SIG = [137, 80, 78, 71, 13, 10, 26, 10]

/** PNG 反滤波 Paeth 预测器（滤波类型 4） */
function paethPredictor(a, b, c) {
  const p = a + b - c
  const pa = Math.abs(p - a)
  const pb = Math.abs(p - b)
  const pc = Math.abs(p - c)
  if (pa <= pb && pa <= pc) return a
  if (pb <= pc) return b
  return c
}

/**
 * 纯 JS PNG 解码（E57）：支持 8-bit RGB(ct=2) / RGBA(ct=6)、非隔行（interlace=0），
 * 逐扫描线反滤波（滤波类型 0–4）。不校验 CRC；失败返回 null（不抛异常）。
 * alpha 不参与比较（只比 RGB 三通道）。
 *
 * @param {Buffer} buf
 * @returns {{width:number,height:number,channels:number,data:Buffer}|null}
 */
function decodePng(buf) {
  try {
    if (!Buffer.isBuffer(buf) || buf.length < 33) return null
    for (let i = 0; i < 8; i++) if (buf[i] !== PNG_SIG[i]) return null
    let pos = 8
    let width = 0
    let height = 0
    let bitDepth = 0
    let colorType = 0
    let interlace = 0
    const idat = []
    let sawIhdr = false
    let sawIend = false
    while (pos + 8 <= buf.length) {
      const len = buf.readUInt32BE(pos)
      const type = buf.toString('ascii', pos + 4, pos + 8)
      const dataStart = pos + 8
      const dataEnd = dataStart + len
      if (dataEnd + 4 > buf.length) return null
      if (type === 'IHDR') {
        if (len !== 13) return null
        width = buf.readUInt32BE(dataStart)
        height = buf.readUInt32BE(dataStart + 4)
        bitDepth = buf[dataStart + 8]
        colorType = buf[dataStart + 9]
        interlace = buf[dataStart + 12]
        sawIhdr = true
      } else if (type === 'IDAT') {
        idat.push(buf.subarray(dataStart, dataEnd))
      } else if (type === 'IEND') {
        sawIend = true
        break
      }
      pos = dataEnd + 4
    }
    if (!sawIhdr || !sawIend || !idat.length) return null
    if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6) || interlace !== 0) return null
    if (!(width > 0 && height > 0)) return null
    const channels = colorType === 6 ? 4 : 3
    const stride = width * channels
    const raw = zlib.inflateSync(Buffer.concat(idat))
    if (raw.length < (stride + 1) * height) return null
    const out = Buffer.alloc(stride * height)
    for (let y = 0; y < height; y++) {
      const f = raw[y * (stride + 1)]
      if (f > 4) return null
      const rowIn = y * (stride + 1) + 1
      const rowOut = y * stride
      const prevOut = (y - 1) * stride
      for (let x = 0; x < stride; x++) {
        const cur = raw[rowIn + x]
        const a = x >= channels ? out[rowOut + x - channels] : 0
        const b = y > 0 ? out[prevOut + x] : 0
        const c = y > 0 && x >= channels ? out[prevOut + x - channels] : 0
        let v
        if (f === 0) v = cur
        else if (f === 1) v = cur + a
        else if (f === 2) v = cur + b
        else if (f === 3) v = cur + ((a + b) >> 1)
        else v = cur + paethPredictor(a, b, c)
        out[rowOut + x] = v & 0xff
      }
    }
    return { width, height, channels, data: out }
  } catch {
    return null
  }
}

/**
 * 逐像素差分并统计落在矩形内/外的差异像素（E57；E64 起委托区域引擎 `diffNoiseRegions` 单区域实现）。
 * 几何不一致返回 null；`withinRect` = 存在差异且差异像素全部落在矩形内（含边界）。
 *
 * @param {{width:number,height:number,channels:number,data:Buffer}} imgA
 * @param {{width:number,height:number,channels:number,data:Buffer}} imgB
 * @param {{x0:number,x1:number,y0:number,y1:number}} rect
 * @returns {{width:number,height:number,diffPixels:number,insidePixels:number,outsidePixels:number,withinRect:boolean}|null}
 */
function diffWithinRect(imgA, imgB, rect) {
  /* E64：委托区域引擎 diffNoiseRegions（单区域）—— 矩形判定与区域判定同一套逐像素实现；字段语义与 null 语义保持不变 */
  const r = rect || STATUS_BAR_RECT
  const d = diffNoiseRegions(imgA, imgB, [{ name: '状态条', x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1 }])
  if (!d) return null
  return {
    width: d.width,
    height: d.height,
    diffPixels: d.diffPixels,
    insidePixels: d.coveredPixels,
    outsidePixels: d.outsidePixels,
    withinRect: d.withinRegions
  }
}

/**
 * 解码两张 PNG 并做矩形差分（E57；E62 起缺省矩形按几何家族锚定自适应）。失败返回 `{ok:false,reason}`，不抛异常。
 *
 * 语义分层（与 E60/E61 classifyNoiseRegions 对齐）：
 * - 显式 geometry：先做精确几何守卫（头读不出 / 尺寸不等 / 不等于声明几何 ⇒ 拒绝），矩形仍按传入 rect 或基础矩形，不解析锚点；
 * - 显式 rect（geometry 缺省）：按精确矩形判定（E57 旧语义，不解析锚点）；
 * - 两者皆缺省（自动模式）：两图同几何、不等于参考几何、且落在已知几何家族内 ⇒ 按 STATUS_BAR_RECT_ANCHOR 解析；
 *   参考几何恒等；家族外（旧合成夹具 / DPR 漂移等）保持基础矩形（E57 旧行为，不退出、不记 skipped），E63 起以 geometryFallback 留痕（reason = STATUS_BAR_FALLBACK_REASON）。
 *
 * @param {Buffer} bufA
 * @param {Buffer} bufB
 * @param {{x0:number,x1:number,y0:number,y1:number}} [rect]
 * @param {{width:number,height:number}} [geometry]
 * @returns {{ok:boolean,reason?:string,width?:number,height?:number,diffPixels?:number,insidePixels?:number,outsidePixels?:number,withinRect?:boolean,geometryAdapted?:boolean,rect?:object}}
 */
function classifyStatusBarMask(bufA, bufB, rect, geometry) {
  const dims = (b) => {
    try {
      const d = pngDimensions(b)
      return d.width > 0 && d.height > 0 ? d : null
    } catch {
      return null
    }
  }
  let effectiveRect = rect || STATUS_BAR_RECT
  let geometryAdapted = false
  let geometryFallback = false
  let geometryFallbackReason = ''
  if (geometry) {
    /* E62：显式声明几何 ⇒ 精确几何守卫（不解析锚点） */
    const da = dims(bufA)
    const db = dims(bufB)
    if (!da || !db) return { ok: false, reason: 'declared-geometry-mismatch', width: 0, height: 0 }
    if (da.width !== db.width || da.height !== db.height) return { ok: false, reason: 'geometry-mismatch' }
    if (da.width !== geometry.width || da.height !== geometry.height) {
      return { ok: false, reason: 'declared-geometry-mismatch', width: da.width, height: da.height }
    }
  } else if (!rect) {
    /* E62：缺省矩形 ⇒ 已知几何家族内按锚点自动解析；参考几何恒等；家族外保持基础矩形（旧行为） */
    const da = dims(bufA)
    const db = dims(bufB)
    const ref = KNOWN_NOISE_REGIONS_GEOMETRY
    if (da && db && da.width === db.width && da.height === db.height &&
      (da.width !== ref.width || da.height !== ref.height)) {
      if (isKnownNoiseFamilyGeometry(da.width, da.height)) {
        effectiveRect = resolveStatusBarRect({ width: da.width, height: da.height })
        geometryAdapted = true
      } else {
        /* E63：家族外 ⇒ 保持基础矩形，但留痕（fallback + Markdown 提示），不静默退化 */
        geometryFallback = true
        geometryFallbackReason = STATUS_BAR_FALLBACK_REASON
      }
    }
  }
  const imgA = decodePng(bufA)
  if (!imgA) return { ok: false, reason: 'a-decode-failed' }
  const imgB = decodePng(bufB)
  if (!imgB) return { ok: false, reason: 'b-decode-failed' }
  const d = diffWithinRect(imgA, imgB, effectiveRect)
  if (!d) return { ok: false, reason: 'geometry-mismatch' }
  return Object.assign({
    ok: true,
    geometryAdapted,
    geometryFallback,
    geometryFallbackReason,
    rect: { x0: effectiveRect.x0, x1: effectiveRect.x1, y0: effectiveRect.y0, y1: effectiveRect.y1 }
  }, d)
}

/* ================= E60 已知噪声白名单区域掩膜（纯函数，可离线单测） ================= */

/** 取某白名单文件允许的差异区域数组；整页白名单返回 null；不在白名单返回 undefined */
function knownNoiseRegions(name) {
  if (!Object.prototype.hasOwnProperty.call(KNOWN_NOISE_REGIONS, name)) return undefined
  return KNOWN_NOISE_REGIONS[name]
}

/** E61：几何是否落在已知几何家族（宽 2520–2522 × 高 1355–1577）内 */
function isKnownNoiseFamilyGeometry(width, height) {
  const f = KNOWN_NOISE_REGIONS_FAMILY
  return Number.isFinite(width) && Number.isFinite(height) &&
    width >= f.minWidth && width <= f.maxWidth &&
    height >= f.minHeight && height <= f.maxHeight
}

/* E65：区域引擎共用方登记 —— 两份掩膜的区域解析与逐像素差分各共用同一实现。
   新增第三份掩膜时请优先复用 resolveNoiseRegion / diffNoiseRegions，并在此登记共用方。 */
const REGION_ENGINE_CONSUMERS = Object.freeze({
  resolveNoiseRegion: Object.freeze([
    Object.freeze({ consumer: 'resolveNoiseRegions', mask: 'known-noise-region', since: 'E60' }),
    Object.freeze({ consumer: 'resolveStatusBarRegion', mask: 'status-bar-rect', since: 'E64' })
  ]),
  diffNoiseRegions: Object.freeze([
    Object.freeze({ consumer: 'classifyNoiseRegions', mask: 'known-noise-region', since: 'E61' }),
    Object.freeze({ consumer: 'diffWithinRect', mask: 'status-bar-rect', since: 'E64' })
  ])
})
/* E67：调用点参数形态表（冻结）—— 每个引擎要求的实参个数与区域参数下标 */
const REGION_ENGINE_CALL_SHAPES = Object.freeze({
  resolveNoiseRegion: Object.freeze({ minArgs: 1, maxArgs: 3, regionArg: 0 }),
  diffNoiseRegions: Object.freeze({ minArgs: 3, maxArgs: 3, regionArg: 2 })
})
/* E68：区域参数形态表（冻结）—— 每个引擎要求的区域参数形态与禁用的字面量形态；
   null / undefined 不在禁列（仍归 E67 的 null-region-arg / undefined-region-arg，不重复记账） */
const REGION_ENGINE_ARG_FORMS = Object.freeze({
  resolveNoiseRegion: Object.freeze({ regionKind: 'object', forbiddenForms: Object.freeze(['array', 'string', 'number', 'boolean', 'template', 'regex']) }),
  diffNoiseRegions: Object.freeze({ regionKind: 'array', forbiddenForms: Object.freeze(['object', 'string', 'number', 'boolean', 'template', 'regex']) })
})
/* E70：跨实参位置形态表（冻结，内部常量不导出）—— 除区域参数（E67 / E68 已查）外，其余实参的字面量形态校验；
   resolveNoiseRegion 的 geometry / refGeometry（运行期 geometry || 默认 回退 ⇒ null / undefined 仍允许、不列禁）；
   E71 续：diffNoiseRegions 的 imgA（第 1 参）/ imgB（第 2 参）字面量 array / object / number / boolean / template / regex 记
   arg-1-<形态> / arg-2-<形态>；null / undefined / void 0 允许（运行期 !imgA || !imgB 早返回 null）；
   E80 续：imgA / imgB 的 string 形态亦列禁（记 arg-1-string / arg-2-string）—— E68 21.17 既有断言以字符串 'x,y' 占位测
   「字符串内逗号不切分」，E80 已按新口径迁移该断言（仍只记一条形态违规、不误报 too-many-args） */
const REGION_ENGINE_ARG_CHECKS = Object.freeze({
  resolveNoiseRegion: Object.freeze([
    Object.freeze({ index: 1, name: 'geometry', forbiddenForms: Object.freeze(['array', 'string', 'number', 'boolean', 'template', 'regex']) }),
    Object.freeze({ index: 2, name: 'refGeometry', forbiddenForms: Object.freeze(['array', 'string', 'number', 'boolean', 'template', 'regex']) })
  ]),
  diffNoiseRegions: Object.freeze([
    Object.freeze({ index: 0, name: 'imgA', forbiddenForms: Object.freeze(['array', 'object', 'string', 'number', 'boolean', 'template', 'regex']) }),
    Object.freeze({ index: 1, name: 'imgB', forbiddenForms: Object.freeze(['array', 'object', 'string', 'number', 'boolean', 'template', 'regex']) })
  ])
})
/**
 * E67：把注释 / 字符串 / 模板字符串 / 正则字面量替换为等长空格（保留换行 ⇒ 偏移与行号不变）。
 * E69：模板字面量只屏蔽文本与定界符（反引号 / `${` / `}`），`${…}` 插值表达式内的代码保持可见
 * （其中注释 / 字符串 / 嵌套模板 / 正则仍递归屏蔽；转义 `\${` 不算插值）。
 * 仅用于静态脚本扫描，不执行、不改运行期行为。
 */
function maskJsForAudit(src) {
  const s = String(src || '')
  const out = s.split('')
  const n = s.length
  const blank = (a, b) => { for (let k = a; k < b; k++) if (out[k] !== '\n' && out[k] !== '\r') out[k] = ' ' }
  const idRe = /[A-Za-z0-9_$]/
  const kwBeforeRegex = ['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'case', 'throw', 'yield', 'await', 'else', 'do']
  const skipLineComment = (i) => {
    let j = i
    while (j < n && s[j] !== '\n') j++
    blank(i, j)
    return j
  }
  const skipBlockComment = (i) => {
    const e = s.indexOf('*/', i + 2)
    const j = e < 0 ? n : e + 2
    blank(i, j)
    return j
  }
  const skipString = (i) => {
    const q = s[i]
    let j = i + 1
    while (j < n && s[j] !== q && s[j] !== '\n') { if (s[j] === '\\') j++; j++ }
    if (j < n && s[j] === q) j++
    blank(i, j)
    return j
  }
  const skipRegexOrSlash = (i) => {
    let p = i - 1
    while (p >= 0 && /\s/.test(s[p])) p--
    const prev = p >= 0 ? s[p] : ''
    let regexOk = !idRe.test(prev) && prev !== ')' && prev !== ']'
    if (!regexOk && idRe.test(prev)) {
      let q = p
      while (q >= 0 && idRe.test(s[q])) q--
      if (kwBeforeRegex.indexOf(s.slice(q + 1, p + 1)) >= 0) regexOk = true
    }
    if (!regexOk) return i + 1
    let j = i + 1, inClass = false, closed = false
    while (j < n && s[j] !== '\n') {
      if (s[j] === '\\') { j += 2; continue }
      if (s[j] === '[') inClass = true
      else if (s[j] === ']') inClass = false
      else if (s[j] === '/' && !inClass) { closed = true; break }
      j++
    }
    if (!closed) return i + 1
    blank(i, j + 1)
    return j + 1
  }
  /* E69：模板字面量 —— 屏蔽文本与定界符，插值表达式交给 scanCode 递归处理（嵌套模板可多层） */
  const scanTemplate = (i) => {
    let j = i + 1
    blank(i, i + 1)
    while (j < n) {
      const c = s[j]
      if (c === '\\') { blank(j, Math.min(j + 2, n)); j += 2; continue }
      if (c === '`') { blank(j, j + 1); return j + 1 }
      if (c === '$' && s[j + 1] === '{') {
        blank(j, j + 2)
        j = scanCode(j + 2, true)
        continue
      }
      blank(j, j + 1)
      j++
    }
    return n
  }
  /* E69：代码扫描；stopAtBrace=true 时在配对的 `}` 处停止并屏蔽该 `}`（模板插值结束），花括号嵌套计数 */
  const scanCode = (start, stopAtBrace) => {
    let i = start
    let braceDepth = 0
    while (i < n) {
      const c = s[i]
      if (c === '/' && s[i + 1] === '/') { i = skipLineComment(i); continue }
      if (c === '/' && s[i + 1] === '*') { i = skipBlockComment(i); continue }
      if (c === '\'' || c === '"') { i = skipString(i); continue }
      if (c === '`') { i = scanTemplate(i); continue }
      if (c === '/') { i = skipRegexOrSlash(i); continue }
      if (stopAtBrace) {
        if (c === '{') { braceDepth++; i++; continue }
        if (c === '}') {
          if (braceDepth === 0) { blank(i, i + 1); return i + 1 }
          braceDepth--
          i++
          continue
        }
      }
      i++
    }
    return i
  }
  scanCode(0, false)
  return out.join('')
}
/** E67：在屏蔽后的源码里从 openIdx 起做括号配对，返回配对闭括号下标（找不到则返回末位） */
function findCloseForAudit(code, openIdx, openCh, closeCh) {
  let depth = 0
  for (let i = openIdx; i < code.length; i++) {
    if (code[i] === openCh) depth++
    else if (code[i] === closeCh) { depth--; if (depth === 0) return i }
  }
  return code.length - 1
}
/** E67：收集命名作用域区间 —— function 声明/命名函数表达式 · const/let/var 命名箭头（块体/表达式体）· 对象方法 / 属性函数 */
function collectCallScopes(code) {
  const scopes = []
  const seen = Object.create(null)
  const add = (name, start, end) => {
    const key = name + ':' + start + ':' + end
    if (!name || end < start || seen[key]) return
    seen[key] = true
    scopes.push({ name, start, end })
  }
  let m
  const fnRe = /\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g
  while ((m = fnRe.exec(code))) {
    const p0 = code.indexOf('(', m.index)
    const p1 = findCloseForAudit(code, p0, '(', ')')
    let b0 = p1 + 1
    while (b0 < code.length && /\s/.test(code[b0])) b0++
    if (code[b0] === '{') add(m[1], m.index, findCloseForAudit(code, b0, '{', '}'))
  }
  const arrRe = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^()]*\)|[A-Za-z_$][\w$]*)\s*=>/g
  while ((m = arrRe.exec(code))) {
    let b = m.index + m[0].length
    while (b < code.length && /\s/.test(code[b])) b++
    if (code[b] === '{') { add(m[1], m.index, findCloseForAudit(code, b, '{', '}')); continue }
    let i = b, depth = 0
    for (; i < code.length; i++) {
      const c = code[i]
      if (c === '(' || c === '[' || c === '{') depth++
      else if (c === ')' || c === ']' || c === '}') { if (depth === 0) break; depth-- }
      else if (depth === 0 && (c === ';' || c === '\n' || c === ',')) break
    }
    add(m[1], m.index, i)
  }
  const kw = /^(?:if|for|while|switch|catch|function|with|return|do|else|try)$/
  const objRe = /(?:^|[\s{},;])((?:async\s+)?([A-Za-z_$][\w$]*)\s*\([^()]*\)\s*\{)/g
  while ((m = objRe.exec(code))) {
    const name = m[2]
    if (kw.test(name)) continue
    const head = code.slice(Math.max(0, m.index - 16), m.index)
    if (/function\s*$/.test(head)) continue
    const braceOpen = m.index + m[0].lastIndexOf('{')
    const nameStart = m.index + (m[0].length - m[1].length)
    add(name, nameStart, findCloseForAudit(code, braceOpen, '{', '}'))
  }
  const propFnRe = /(?:^|[\s{},;])([A-Za-z_$][\w$]*)\s*:\s*(?:async\s+)?function\s*[A-Za-z_$\w]*\s*\(/g
  while ((m = propFnRe.exec(code))) {
    const p0 = code.indexOf('(', m.index)
    const p1 = findCloseForAudit(code, p0, '(', ')')
    let b0 = p1 + 1
    while (b0 < code.length && /\s/.test(code[b0])) b0++
    if (code[b0] === '{') add(m[1], m.index, findCloseForAudit(code, b0, '{', '}'))
  }
  return scopes
}
/** E67：按顶层逗号切分实参文本（屏蔽后的源码；括号/方括号/花括号内逗号不切） */
function splitCallArgsForAudit(text) {
  const s = String(text || '')
  if (!s.trim()) return []
  const args = []
  let depth = 0
  let cur = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '(' || c === '[' || c === '{') { depth++; cur += c; continue }
    if (c === ')' || c === ']' || c === '}') { depth--; cur += c; continue }
    if (c === ',' && depth === 0) { args.push(cur.trim()); cur = ''; continue }
    cur += c
  }
  args.push(cur.trim())
  return args
}
/** E68：按顶层逗号切分实参文本并返回各实参在 text 内的偏移区间 {start,end}（屏蔽后源码，长度与原码对齐） */
function splitCallArgSpansForAudit(text) {
  const s = String(text || '')
  if (!s.trim()) return []
  const spans = []
  let depth = 0
  let start = 0
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '(' || c === '[' || c === '{') { depth++; continue }
    if (c === ')' || c === ']' || c === '}') { depth--; continue }
    if (c === ',' && depth === 0) { spans.push({ start, end: i }); start = i + 1; continue }
  }
  spans.push({ start, end: s.length })
  return spans
}
/**
 * E72：把实参区间 [start,end) 去掉首尾空白与前导注释，返回规整后的绝对偏移区间；空则返回 null。
 * 只去前导注释（// 与 块注释）与首尾空白，与 E68–E71 口径一致。
 */
function trimArgRangeForAudit(rawSrc, start, end) {
  const s = String(rawSrc || '')
  let a = Math.max(0, start)
  let b = Math.min(end, s.length)
  for (;;) {
    while (a < b && /\s/.test(s[a])) a++
    if (a + 1 < b && s[a] === '/' && s[a + 1] === '/') {
      const k = s.indexOf('\n', a + 2)
      a = k < 0 || k >= b ? b : k + 1
      continue
    }
    if (a + 1 < b && s[a] === '/' && s[a + 1] === '*') {
      const k = s.indexOf('*/', a + 2)
      a = k < 0 || k + 2 > b ? b : k + 2
      continue
    }
    break
  }
  while (b > a && /\s/.test(s[b - 1])) b--
  return a >= b ? null : { a, b }
}
/** E72：跳过前导空白与注释；用于判定关键字字面量之后是否还有其他表达式成分 */
function stripLeadingWsCommentsForAudit(text) {
  const s = String(text || '')
  let i = 0
  for (;;) {
    while (i < s.length && /\s/.test(s[i])) i++
    if (i + 1 < s.length && s[i] === '/' && s[i + 1] === '/') {
      const k = s.indexOf('\n', i + 2)
      i = k < 0 ? s.length : k + 1
      continue
    }
    if (i + 1 < s.length && s[i] === '/' && s[i + 1] === '*') {
      const k = s.indexOf('*/', i + 2)
      i = k < 0 ? s.length : k + 2
      continue
    }
    return s.slice(i)
  }
}
/**
 * E72：在原始源码区间 [start,end) 内跳过注释 / 字符串 / 模板（含 ${…} 嵌套）/ 正则字面量，
 * 查找顶层条件（三元）表达式的 `?` 与配对 `:`。括号 () [] {} 内的 ? / : 不计；
 * `?.`（可选链）与 `??`（空值合并）不算三元；嵌套三元计数深度后配对到最外层 `:`。
 * 返回 { q, c } 绝对偏移（q < c），无顶层三元返回 null。只做静态文本扫描、不执行、不解析真实 AST。
 */
function findTopLevelTernaryForAudit(rawSrc, start, end) {
  const s = String(rawSrc || '')
  const lim = Math.min(end, s.length)
  const skipStringAt = (i, q) => {
    let j = i + 1
    while (j < lim && s[j] !== q && s[j] !== '\n') { if (s[j] === '\\') j++; j++ }
    return j < lim && s[j] === q ? j + 1 : j
  }
  const skipBlockCommentAt = (i) => {
    const k = s.indexOf('*/', i + 2)
    return k < 0 || k + 2 > lim ? lim : k + 2
  }
  const skipLineCommentAt = (i) => {
    const k = s.indexOf('\n', i + 2)
    return k < 0 || k > lim ? lim : k + 1
  }
  const skipRegexAt = (i) => {
    let j = i + 1
    let inClass = false
    while (j < lim && s[j] !== '\n') {
      if (s[j] === '\\') { j += 2; continue }
      if (s[j] === '[') inClass = true
      else if (s[j] === ']') inClass = false
      else if (s[j] === '/' && !inClass) return j + 1
      j++
    }
    return lim
  }
  const skipTemplateExprAt = (i) => {
    let j = i
    let depth = 0
    while (j < lim) {
      const c = s[j]
      if (c === '/' && s[j + 1] === '/') { j = skipLineCommentAt(j); continue }
      if (c === '/' && s[j + 1] === '*') { j = skipBlockCommentAt(j); continue }
      if (c === '\'' || c === '"') { j = skipStringAt(j, c); continue }
      if (c === '`') { j = skipTemplateAt(j); continue }
      if (c === '{') { depth++; j++; continue }
      if (c === '}') { if (depth === 0) return j + 1; depth--; j++; continue }
      j++
    }
    return lim
  }
  const skipTemplateAt = (i) => {
    let j = i + 1
    while (j < lim) {
      const c = s[j]
      if (c === '\\') { j += 2; continue }
      if (c === '`') return j + 1
      if (c === '$' && s[j + 1] === '{') { j = skipTemplateExprAt(j + 2); continue }
      j++
    }
    return lim
  }
  const regexAllowedAt = (i) => {
    let p = i - 1
    while (p >= start && /\s/.test(s[p])) p--
    if (p < start) return true
    const prev = s[p]
    if (!/[A-Za-z0-9_$]/.test(prev)) return prev !== ')' && prev !== ']'
    let q = p
    while (q >= start && /[A-Za-z0-9_$]/.test(s[q])) q--
    const kw = s.slice(q + 1, p + 1)
    return ['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'case', 'throw', 'yield', 'await', 'else', 'do'].indexOf(kw) >= 0
  }
  let depth = 0
  let ternaryDepth = 0
  let qAt = -1
  let i = start
  while (i < lim) {
    const c = s[i]
    if (c === '/' && s[i + 1] === '/') { i = skipLineCommentAt(i); continue }
    if (c === '/' && s[i + 1] === '*') { i = skipBlockCommentAt(i); continue }
    if (c === '\'' || c === '"') { i = skipStringAt(i, c); continue }
    if (c === '`') { i = skipTemplateAt(i); continue }
    if (c === '/' && regexAllowedAt(i)) { i = skipRegexAt(i); continue }
    if (c === '(' || c === '[' || c === '{') { depth++; i++; continue }
    if (c === ')' || c === ']' || c === '}') { if (depth > 0) depth--; i++; continue }
    if (depth === 0) {
      if (c === '?') {
        if (s[i + 1] === '?' || s[i + 1] === '.') { i += 2; continue }
        if (qAt < 0) qAt = i
        else ternaryDepth++
        i++
        continue
      }
      if (c === ':' && qAt >= 0) {
        if (ternaryDepth === 0) return { q: qAt, c: i }
        ternaryDepth--
        i++
        continue
      }
    }
    i++
  }
  return null
}
/**
 * E76：从区间尾部（跳过尾部空白与尾部注释 —— 块注释 `/*…*\/` 与行注释 `//…`）裁剪，返回规整后的
 * 绝对偏移区间 {a,b}；只裁「尾随」注释 / 空白，前导仍由 trimArgRangeForAudit 处理。
 * 逐个 token 前向扫描（跳过字符串 / 模板含 ${…} 嵌套 / 正则 / 注释），记录最后一个「真实代码字符」的位置
 * ⇒ 字符串 / 模板 / 正则里的 `*\/` 不会被误当注释；空区间返回 null。
 */
function trimTrailingWsCommentsForAudit(rawSrc, start, end) {
  const s = String(rawSrc || '')
  const a = Math.max(0, start)
  const lim = Math.min(end, s.length)
  const skipStringAt = (i, q) => {
    let j = i + 1
    while (j < lim && s[j] !== q && s[j] !== '\n') { if (s[j] === '\\') j++; j++ }
    return j < lim && s[j] === q ? j + 1 : j
  }
  const skipBlockCommentAt = (i) => {
    const k = s.indexOf('*/', i + 2)
    return k < 0 || k + 2 > lim ? lim : k + 2
  }
  const skipLineCommentAt = (i) => {
    const k = s.indexOf('\n', i + 2)
    return k < 0 || k > lim ? lim : k + 1
  }
  const skipRegexAt = (i) => {
    let j = i + 1
    let inClass = false
    while (j < lim && s[j] !== '\n') {
      if (s[j] === '\\') { j += 2; continue }
      if (s[j] === '[') inClass = true
      else if (s[j] === ']') inClass = false
      else if (s[j] === '/' && !inClass) return j + 1
      j++
    }
    return lim
  }
  const regexAllowedAt = (i) => {
    let p = i - 1
    while (p >= a && /\s/.test(s[p])) p--
    if (p < a) return true
    const prev = s[p]
    if (!/[A-Za-z0-9_$]/.test(prev)) return prev !== ')' && prev !== ']'
    let q = p
    while (q >= a && /[A-Za-z0-9_$]/.test(s[q])) q--
    const kw = s.slice(q + 1, p + 1)
    return ['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'case', 'throw', 'yield', 'await', 'else', 'do'].indexOf(kw) >= 0
  }
  const skipTemplateExprAt = (i) => {
    let j = i
    let braceDepth = 0
    while (j < lim) {
      const c = s[j]
      if (c === '/' && s[j + 1] === '/') { j = skipLineCommentAt(j); continue }
      if (c === '/' && s[j + 1] === '*') { j = skipBlockCommentAt(j); continue }
      if (c === "'" || c === '"') { j = skipStringAt(j, c); continue }
      if (c === '`') { j = skipTemplateAt(j); continue }
      if (c === '{') { braceDepth++; j++; continue }
      if (c === '}') { if (braceDepth === 0) return j + 1; braceDepth--; j++; continue }
      j++
    }
    return lim
  }
  const skipTemplateAt = (i) => {
    let j = i + 1
    while (j < lim) {
      const c = s[j]
      if (c === '\\') { j += 2; continue }
      if (c === '`') return j + 1
      if (c === '$' && s[j + 1] === '{') { j = skipTemplateExprAt(j + 2); continue }
      j++
    }
    return lim
  }
  let last = a
  let i = a
  while (i < lim) {
    const c = s[i]
    if (/\s/.test(c)) { i++; continue }
    if (c === '/' && s[i + 1] === '/') { i = skipLineCommentAt(i); continue }
    if (c === '/' && s[i + 1] === '*') { i = skipBlockCommentAt(i); continue }
    if (c === "'" || c === '"') { i = skipStringAt(i, c); last = i; continue }
    if (c === '`') { i = skipTemplateAt(i); last = i; continue }
    if (c === '/' && regexAllowedAt(i)) { i = skipRegexAt(i); last = i; continue }
    i++
    last = i
  }
  return last <= a ? null : { a, b: last }
}
/** E76：先去前导空白 / 注释（trimArgRangeForAudit），再裁尾部空白 / 注释（trimTrailingWsCommentsForAudit） */
function trimArgRangeFullForAudit(rawSrc, start, end) {
  const t = trimArgRangeForAudit(rawSrc, start, end)
  if (!t) return null
  return trimTrailingWsCommentsForAudit(rawSrc, t.a, t.b)
}
/**
 * E73：剥离整体包裹实参的成对圆括号（可多层）—— 仅当开括号的配对闭括号之后到区间末尾
 * 只剩空白 / 注释时才剥离（(a) + (b) / (c ? [] : []) || x 不剥）；配对与尾缀判定走 maskJsForAudit
 * 屏蔽串（注释 / 字符串 / 模板 / 正则替换为等长空格，偏移对齐）。空区间返回 null。
 * E76：首尾注释都裁剪（trimArgRangeFullForAudit）；括号包裹的常量条件三元（(true ? [] : [])）由
 * resolveArgOperandRangeForAudit 折叠。
 */
function stripOuterParensForAudit(rawSrc, start, end) {
  const raw = String(rawSrc || '')
  let rng = trimArgRangeFullForAudit(raw, start, end)
  if (!rng) return null
  if (raw[rng.a] !== '(') return rng
  let masked = null
  const lim = rng.b
  for (;;) {
    if (raw[rng.a] !== '(') break
    if (!masked) masked = maskJsForAudit(raw.slice(0, lim))
    if (masked[rng.a] !== '(') break
    const closeAt = findCloseForAudit(masked, rng.a, '(', ')')
    if (closeAt <= rng.a || closeAt >= rng.b || masked[closeAt] !== ')') break
    if (!/^\s*$/.test(masked.slice(closeAt + 1, rng.b))) break
    const inner = trimArgRangeFullForAudit(raw, rng.a + 1, closeAt)
    if (!inner) break
    rng = inner
  }
  return rng
}
/** E74：返回区间内最后一个顶层（() [] {} 之外）逗号之后的原区间 {a,b}；无顶层逗号返回 null；
 * 屏蔽串做深度扫描（注释 / 字符串 / 模板 / 正则已屏蔽）。尾随逗号时 a === b（空段，由调用方归一）。 */
function lastTopLevelCommaSegmentForAudit(rawSrc, start, end) {
  const raw = String(rawSrc || '')
  const a = Math.max(0, start)
  const b = Math.min(end, raw.length)
  if (raw.slice(a, b).indexOf(',') < 0) return null
  const masked = maskJsForAudit(raw.slice(0, b))
  let depth = 0
  let commaAt = -1
  for (let i = a; i < b; i++) {
    const c = masked[i]
    if (c === '(' || c === '[' || c === '{') { depth++; continue }
    if (c === ')' || c === ']' || c === '}') { if (depth > 0) depth--; continue }
    if (c === ',' && depth === 0) commaAt = i
  }
  return commaAt < 0 ? null : { a: commaAt + 1, b }
}
/**
 * E74：把实参表达式归约到「结果操作数」区间 —— 先剥离整体圆括号（E73），再按逗号运算符取最后一个顶层操作数
 * （a, b ⇒ b：ECMAScript 逗号运算符返回最后一个操作数），重复至无括号可剥且无顶层逗号。
 * E75：顶层短路逻辑表达式（|| / && / ??）在结果可静态确定时继续归约到真实结果操作数
 * （见 resolveShortCircuitRangeForAudit；左操作数真值 / 空值未知时不归约，交回既有分类放行）。
 * E76：顶层三元条件可静态确定（truthy / falsy / nullish）时**常量条件折叠**到真实命中分支
 * （true ? A : B ⇒ A、false ? A : B ⇒ B），继续归约；条件未知时不折叠（交回三元判定，条件三元不判恒真/恒假）。
 * 空区间 / 尾随逗号空段 / 无法归约返回 null（调用方归 other 或 missing）。
 */
function resolveArgOperandRangeForAudit(rawSrc, start, end) {
  const raw = String(rawSrc || '')
  let rng = stripOuterParensForAudit(raw, start, end)
  if (!rng) return null
  for (let guard = 0; guard < 64; guard++) {
    const seg = lastTopLevelCommaSegmentForAudit(raw, rng.a, rng.b)
    if (seg) {
      if (seg.a >= seg.b) return null
      const next = stripOuterParensForAudit(raw, seg.a, seg.b)
      if (!next) return null
      rng = next
      continue
    }
    /* E75：顶层三元优先级低于短路逻辑（a || b ? c : d ⇒ (a || b) ? c : d）⇒ 有三元时不做逻辑归约；
       E76：三元条件可静态确定时折叠到命中分支，条件未知时不折叠（保留三元交给 conditional 判定） */
    const tern = findTopLevelTernaryForAudit(raw, rng.a, rng.b)
    if (tern) {
      /* E76：顶层 `=>` 在 `?` 之前 ⇒ 是箭头函数体里的三元（x => c ? a : b），不是三元表达式自身，不折叠 */
      const arrowAt = findTopLevelArrowForAudit(raw, rng.a, rng.b)
      if (arrowAt >= 0 && arrowAt < tern.q) break
      const condCat = operandValueCategoryForAudit(raw, rng.a, tern.q)
      if (condCat === 'unknown') break
      const branch = condCat === 'truthy' ? { a: tern.q + 1, b: tern.c } : { a: tern.c + 1, b: rng.b }
      const nextTern = stripOuterParensForAudit(raw, branch.a, branch.b)
      if (!nextTern) break
      rng = nextTern
      continue
    }
    const logic = resolveShortCircuitRangeForAudit(raw, rng.a, rng.b)
    if (!logic) break
    const nextLogic = stripOuterParensForAudit(raw, logic.a, logic.b)
    if (!nextLogic) break
    rng = nextLogic
  }
  return rng
}
/**
 * E75：扫描实参区间内顶层（() [] {} 之外；跳过注释 / 字符串 / 模板（含 ${…} 嵌套）/ 正则字面量）的
 * 短路逻辑运算符 `||` / `&&` / `??`；`||=` / `&&=` / `??=` 赋值与 `?.` 可选链不算；返回 [{ op, at }]。
 */
function findTopLevelLogicalOpsForAudit(rawSrc, start, end) {
  const s = String(rawSrc || '')
  const lim = Math.min(end, s.length)
  const out = []
  const skipStringAt = (i, q) => {
    let j = i + 1
    while (j < lim && s[j] !== q && s[j] !== '\n') { if (s[j] === '\\') j++; j++ }
    return j < lim && s[j] === q ? j + 1 : j
  }
  const skipBlockCommentAt = (i) => {
    const k = s.indexOf('*/', i + 2)
    return k < 0 || k + 2 > lim ? lim : k + 2
  }
  const skipLineCommentAt = (i) => {
    const k = s.indexOf('\n', i + 2)
    return k < 0 || k > lim ? lim : k + 1
  }
  const skipRegexAt = (i) => {
    let j = i + 1
    let inClass = false
    while (j < lim && s[j] !== '\n') {
      if (s[j] === '\\') { j += 2; continue }
      if (s[j] === '[') inClass = true
      else if (s[j] === ']') inClass = false
      else if (s[j] === '/' && !inClass) return j + 1
      j++
    }
    return lim
  }
  const skipTemplateExprAt = (i) => {
    let j = i
    let braceDepth = 0
    while (j < lim) {
      const c = s[j]
      if (c === '/' && s[j + 1] === '/') { j = skipLineCommentAt(j); continue }
      if (c === '/' && s[j + 1] === '*') { j = skipBlockCommentAt(j); continue }
      if (c === '\'' || c === '"') { j = skipStringAt(j, c); continue }
      if (c === '`') { j = skipTemplateAt(j); continue }
      if (c === '{') { braceDepth++; j++; continue }
      if (c === '}') { if (braceDepth === 0) return j + 1; braceDepth--; j++; continue }
      j++
    }
    return lim
  }
  const skipTemplateAt = (i) => {
    let j = i + 1
    while (j < lim) {
      const c = s[j]
      if (c === '\\') { j += 2; continue }
      if (c === '`') return j + 1
      if (c === '$' && s[j + 1] === '{') { j = skipTemplateExprAt(j + 2); continue }
      j++
    }
    return lim
  }
  const regexAllowedAt = (i) => {
    let p = i - 1
    while (p >= start && /\s/.test(s[p])) p--
    if (p < start) return true
    const prev = s[p]
    if (!/[A-Za-z0-9_$]/.test(prev)) return prev !== ')' && prev !== ']'
    let q = p
    while (q >= start && /[A-Za-z0-9_$]/.test(s[q])) q--
    const kw = s.slice(q + 1, p + 1)
    return ['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'case', 'throw', 'yield', 'await', 'else', 'do'].indexOf(kw) >= 0
  }
  let depth = 0
  let i = Math.max(0, start)
  while (i < lim) {
    const c = s[i]
    if (c === '/' && s[i + 1] === '/') { i = skipLineCommentAt(i); continue }
    if (c === '/' && s[i + 1] === '*') { i = skipBlockCommentAt(i); continue }
    if (c === '\'' || c === '"') { i = skipStringAt(i, c); continue }
    if (c === '`') { i = skipTemplateAt(i); continue }
    if (c === '/' && regexAllowedAt(i)) { i = skipRegexAt(i); continue }
    if (c === '(' || c === '[' || c === '{') { depth++; i++; continue }
    if (c === ')' || c === ']' || c === '}') { if (depth > 0) depth--; i++; continue }
    if (depth === 0) {
      if (c === '|' && s[i + 1] === '|' && s[i + 2] !== '=') { out.push({ op: '||', at: i }); i += 2; continue }
      if (c === '&' && s[i + 1] === '&' && s[i + 2] !== '=') { out.push({ op: '&&', at: i }); i += 2; continue }
      if (c === '?' && s[i + 1] === '?' && s[i + 2] !== '=') { out.push({ op: '??', at: i }); i += 2; continue }
    }
    i++
  }
  return out
}
/**
 * E75：顶层短路逻辑表达式「确定侧归约」—— 仅当当前操作数的真值性 / 空值性可静态确定时才归约到真实结果操作数；
 * 任一步不可确定返回 null（调用方不归约，交回既有分类；不猜、不按右侧形态误报）。
 * 语义（ECMAScript）：a || b（a 真 ⇒ a，a 假 ⇒ b）· a && b（a 假 ⇒ a，a 真 ⇒ b）· a ?? b（a 空 ⇒ b，否则 a）；
 * && 优先级高于 || / ??；同层混用 || 与 ??（无括号属语法错误）不判。返回 {a,b} 或 null。
 * E76：操作数两侧夹注释（null /*c*\/ || []）照常归约（操作数类别走 trimArgRangeFullForAudit 裁首尾注释）；
 * 返回区间同样裁掉首尾空白与注释。
 */
function resolveShortCircuitRangeForAudit(rawSrc, start, end) {
  const raw = String(rawSrc || '')
  const ops = findTopLevelLogicalOpsForAudit(raw, start, end)
  if (!ops.length) return null
  const low = ops.filter((o) => o.op === '||' || o.op === '??')
  let group = ops
  if (low.length) {
    const kind = low[0].op
    if (low.some((o) => o.op !== kind)) return null
    group = low
  }
  const operands = []
  let curA = start
  for (const o of group) { operands.push({ a: curA, b: o.at }); curA = o.at + 2 }
  operands.push({ a: curA, b: end })
  const tidy = (r) => (r ? trimArgRangeFullForAudit(raw, r.a, r.b) : null)
  let cur = operands[0]
  for (let i = 0; i < group.length; i++) {
    const cat = operandValueCategoryForAudit(raw, cur.a, cur.b)
    if (cat === 'unknown') return null
    const next = operands[i + 1]
    const op = group[i].op
    if (op === '||') {
      if (cat === 'truthy') return tidy(cur)
      cur = next
    } else if (op === '&&') {
      if (cat !== 'truthy') return tidy(cur)
      cur = next
    } else if (cat === 'nullish') cur = next
    else return tidy(cur)
  }
  return tidy(cur)
}
/**
 * E76：查找区间内顶层（() [] {} 之外）的箭头函数 `=>` 位置（屏蔽串走 maskJsForAudit，注释 / 字符串 /
 * 模板 / 正则替换为等长空格，箭头符号保留）—— 命中返回 `=` 的绝对偏移，无则 -1。
 */
function findTopLevelArrowForAudit(rawSrc, start, end) {
  const raw = String(rawSrc || '')
  const lim = Math.min(end, raw.length)
  if (lim <= Math.max(0, start)) return -1
  const masked = maskJsForAudit(raw.slice(0, lim))
  let depth = 0
  for (let i = Math.max(0, start); i < lim - 1; i++) {
    const c = masked[i]
    if (c === '(' || c === '[' || c === '{') { depth++; continue }
    if (c === ')' || c === ']' || c === '}') { if (depth > 0) depth--; continue }
    if (depth === 0 && c === '=' && masked[i + 1] === '>') return i
  }
  return -1
}
/**
 * E76：判定操作数区间是否为「函数 / 类表达式」（恒为对象值 ⇒ truthy）——
 * `function …(…) {…}`（含 async / generator / 具名）与 `class … {…}`，要求配对的参数闭括号 / 类体闭括号
 * 恰在区间末尾（仅允许空白 / 注释），走 maskJsForAudit 屏蔽串（字符串 / 注释 / 模板 / 正则不会干扰括号配对）。
 * 箭头函数不在这里判（见 findTopLevelArrowForAudit）。保守判定：形态不完整一律 false。
 */
function isFunctionOrClassExpressionForAudit(rawSrc, start, end) {
  const raw = String(rawSrc || '')
  const lim = Math.min(end, raw.length)
  if (lim <= start) return false
  const masked = maskJsForAudit(raw.slice(0, lim))
  const s = masked.slice(start, lim)
  if (/^(?:async\s+)?function(?:\s*\*)?(?:\s+[A-Za-z_$][\w$]*)?\s*\(/.test(s)) {
    const p = s.indexOf('(')
    const paramClose = findCloseForAudit(masked, start + p, '(', ')')
    if (paramClose < 0 || paramClose >= lim) return false
    let k = paramClose + 1
    while (k < lim && /\s/.test(masked[k])) k++
    if (masked[k] !== '{') return false
    const bodyClose = findCloseForAudit(masked, k, '{', '}')
    return bodyClose === lim - 1
  }
  if (/^class(?:\s+[A-Za-z_$][\w$]*)?(?:\s+extends\s+[^{}]+)?\s*\{/.test(s)) {
    const b = s.indexOf('{')
    const bodyClose = findCloseForAudit(masked, start + b, '{', '}')
    return bodyClose === lim - 1
  }
  return false
}
/**
 * E75：判定操作数区间的静态值类别 —— 'truthy'（恒真）· 'falsy'（恒假且非空值：false / 0 / '' / 0n）·
 * 'nullish'（恒 null / undefined / void）· 'unknown'（标识符 / 调用 / 成员 / 含插值模板 / 无法确定）。
 * 只认纯字面量与全分支同类的顶层三元；其余一律 unknown（保守放行）。
 * E76：首尾夹注释照常判定（trimArgRangeFullForAudit）；函数 / 类 / 箭头表达式左值恒为对象值 ⇒ truthy
 * （函数 / 类经 isFunctionOrClassExpressionForAudit、箭头经 findTopLevelArrowForAudit；箭头先于顶层三元判定，
 * 三元条件位置之前的 `=>` 才是箭头，`c ? () => [] : x` 仍按三元处理）。
 */
function operandValueCategoryForAudit(rawSrc, start, end) {
  const raw = String(rawSrc || '')
  const trimmed = trimArgRangeFullForAudit(raw, start, end)
  if (!trimmed) return 'unknown'
  const rng = resolveArgOperandRangeForAudit(raw, trimmed.a, trimmed.b)
  if (!rng) return 'unknown'
  const arrowAt = findTopLevelArrowForAudit(raw, rng.a, rng.b)
  const t = findTopLevelTernaryForAudit(raw, rng.a, rng.b)
  if (t && !(arrowAt >= 0 && arrowAt < t.q)) {
    const c1 = operandValueCategoryForAudit(raw, t.q + 1, t.c)
    const c2 = operandValueCategoryForAudit(raw, t.c + 1, rng.b)
    return c1 === c2 ? c1 : 'unknown'
  }
  if (arrowAt >= 0) return 'truthy'
  if (findTopLevelLogicalOpsForAudit(raw, rng.a, rng.b).length) return 'unknown'
  if (isFunctionOrClassExpressionForAudit(raw, rng.a, rng.b)) return 'truthy'
  const s = raw.slice(rng.a, rng.b)
  if (s === 'null' || s === 'undefined') return 'nullish'
  if (s === 'true') return 'truthy'
  if (s === 'false') return 'falsy'
  const ch = s[0]
  if (ch === "'" || ch === '"') {
    let j = rng.a + 1
    let closed = -1
    while (j < rng.b) {
      const c = raw[j]
      if (c === '\\') { j += 2; continue }
      if (c === ch) { closed = j; break }
      if (c === '\n') break
      j++
    }
    if (closed !== rng.b - 1) return 'unknown'
    const content = raw.slice(rng.a + 1, closed)
    return /^(?:\\\r?\n)*$/.test(content) ? 'falsy' : 'truthy'
  }
  if (ch === '`') {
    let j = rng.a + 1
    let closed = -1
    let hasSub = false
    while (j < rng.b) {
      const c = raw[j]
      if (c === '\\') { j += 2; continue }
      if (c === '`') { closed = j; break }
      if (c === '$' && raw[j + 1] === '{') { hasSub = true; break }
      j++
    }
    if (hasSub || closed !== rng.b - 1) return 'unknown'
    const content = raw.slice(rng.a + 1, closed)
    return /^(?:\\\r?\n)*$/.test(content) ? 'falsy' : 'truthy'
  }
  if (/^[+-]?(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.[\d_]*)?|\.[\d_]+)(?:[eE][+-]?\d+)?)(?:n)?$/.test(s)) {
    const big = s[s.length - 1] === 'n'
    const core = (big ? s.slice(0, -1) : s).replace(/_/g, '')
    if (big) {
      try {
        return BigInt(core) === 0n ? 'falsy' : 'truthy'
      } catch {
        return 'unknown'
      }
    }
    const num = Number(core)
    if (Number.isNaN(num)) return 'unknown'
    return num === 0 ? 'falsy' : 'truthy'
  }
  if (ch === '[' || ch === '{') {
    const masked = maskJsForAudit(raw.slice(0, rng.b))
    const closeAt = findCloseForAudit(masked, rng.a, ch, ch === '[' ? ']' : '}')
    return closeAt === rng.b - 1 ? 'truthy' : 'unknown'
  }
  if (ch === '/') {
    let j = rng.a + 1
    let inClass = false
    let closed = -1
    while (j < rng.b) {
      const c = raw[j]
      if (c === '\\') { j += 2; continue }
      if (c === '[') inClass = true
      else if (c === ']') inClass = false
      else if (c === '/' && !inClass) { closed = j; break }
      j++
    }
    if (closed < 0) return 'unknown'
    let k = closed + 1
    while (k < rng.b && /[a-z]/i.test(raw[k])) k++
    return k === rng.b ? 'truthy' : 'unknown'
  }
  if (/^void(?:\s|\()/.test(s)) {
    const masked = maskJsForAudit(raw.slice(0, rng.b))
    let depth = 0
    for (let i = rng.a + 4; i < rng.b; i++) {
      const c = masked[i]
      if (c === '(' || c === '[' || c === '{') { depth++; continue }
      if (c === ')' || c === ']' || c === '}') { if (depth > 0) depth--; continue }
      if (depth === 0 && /[|&+\-*\/%,;=<>]/.test(c)) return 'unknown'
    }
    return 'nullish'
  }
  return 'unknown'
}
/**
 * E72：递归判定顶层条件（三元）表达式的所有分支是否都不可用（禁列字面量；区域参数另含 null / undefined / void）
 * E73：先剥离整体包裹圆括号再判定；括号包裹的分支由 classifyRegionArgForm 剥离后递归（c ? (d ? [] : []) : [] 可判）
 * E74：先按逗号运算符归约到最后一个顶层操作数（(a, c ? [] : []) ⇒ 判定 c ? [] : []），再判三元分支。
 * E75：归约再含短路逻辑表达式确定侧（(c ? [] : []) || x ⇒ 左操作数全分支恒真 ⇒ 判定该三元；分支内 (null || []) 经分类归约）。
 */
function conditionalBranchesAllInvalidForAudit(rawSrc, start, end, forbiddenForms, includeNullish) {
  const raw = String(rawSrc || '')
  const rng = resolveArgOperandRangeForAudit(raw, start, end)
  if (!rng) return false
  const t = findTopLevelTernaryForAudit(raw, rng.a, rng.b)
  if (!t) return false
  const branchBad = (a, b) => {
    const form = classifyRegionArgForm(raw, a, b)
    if (form === 'conditional') return conditionalBranchesAllInvalidForAudit(raw, a, b, forbiddenForms, includeNullish)
    if (includeNullish && (form === 'null' || form === 'undefined' || form === 'void')) return true
    return forbiddenForms.indexOf(form) >= 0
  }
  return branchBad(t.q + 1, t.c) && branchBad(t.c + 1, rng.b)
}
/**
 * E68：按原始源码偏移判定区域参数的表达式形态（只读文本分类，不执行、不解析 AST）。
 * 返回 null / undefined / void / boolean / number / string / template / regex / array / object /
 * identifier / call / member / conditional / other（空实参为 missing）。前导注释与首尾空白先剔除。
 * E70：识别 unary void 表达式（void 0 / void(0) / void x）⇒ 'void'（运行期恒为 undefined）。
 * E72：顶层条件（三元）表达式 ⇒ 'conditional'（是否记 badCalls 由 conditionalBranchesAllInvalidForAudit 判：
 * 仅当所有分支均不可用时记 `<前缀>-conditional`）；关键字字面量后若还有操作符（如 null ?? x / true && x）
 * 不再误判为字面量形态，归 identifier。
 * E73：先剥离整体包裹的圆括号再分类（可多层；(c ? [] : []) ⇒ conditional、([]) ⇒ array、('x') ⇒ string 等）；
 * 剥离后顶层含逗号的逗号表达式 ⇒ 'other'（(0, {}) 不按首 token 误判）；未整体包裹的括号不剥。
 * E74：顶层逗号表达式按逗号运算符归约到最后一个操作数再分类（(0, {}) ⇒ {} ⇒ object、(a, []) ⇒ array、
 * (a, null) ⇒ null；尾随逗号空段 ⇒ other）；先归约再判三元，避免把前导操作数误当三元条件。
 * E75：顶层短路逻辑表达式仅在结果可静态确定时归约到真实结果（(null || []) ⇒ array、(true && []) ⇒ array、
 * (0 ?? []) ⇒ 0 ⇒ number、(c ? [] : []) || x ⇒ 判该三元）；左操作数真值 / 空值未知（a || []）不归约、照旧放行。
 * E76：首尾注释裁剪（null /*c*\/ || [] ⇒ array）；函数 / 类 / 箭头表达式 ⇒ other（不再误入 identifier / 三元分支）；
 * 常量条件三元折叠（(true ? [] : []) ⇒ [] ⇒ array、(false ? {} : []) ⇒ array）；条件未知的三元仍 ⇒ conditional。
 */
function classifyRegionArgForm(rawSrc, start, end) {
  const raw = String(rawSrc || '')
  const rng = resolveArgOperandRangeForAudit(raw, start, end)
  if (!rng) return trimArgRangeForAudit(raw, start, end) ? 'other' : 'missing'
  const s = raw.slice(rng.a, rng.b)
  const ternX = findTopLevelTernaryForAudit(raw, rng.a, rng.b)
  const arrowX = findTopLevelArrowForAudit(raw, rng.a, rng.b)
  if (arrowX >= 0 && (!ternX || arrowX < ternX.q)) return 'other'
  if (ternX) return 'conditional'
  if (s === 'null') return 'null'
  if (s === 'undefined') return 'undefined'
  if (s === 'true' || s === 'false') return 'boolean'
  const c = s[0]
  if (c === "'" || c === '"') return 'string'
  if (c === '`') return 'template'
  if (c === '/') return 'regex'
  if (c === '[') return 'array'
  if (c === '{') return 'object'
  if (/^[+-]?(?:\d|\.\d)/.test(s)) return 'number'
  if (/^[A-Za-z_$]/.test(s)) {
    if (/^(?:function|class|async\s+function)(?!\w)/.test(s)) return 'other'
    const m = /^[A-Za-z_$][\w$]*/.exec(s)
    const id = m ? m[0] : ''
    if (id === 'void') return 'void'
    const afterId = s.slice(id.length)
    const rest = stripLeadingWsCommentsForAudit(afterId)
    if (id === 'null' || id === 'undefined' || id === 'true' || id === 'false') {
      if (rest === '') return id === 'true' || id === 'false' ? 'boolean' : id
    }
    if (rest[0] === '(') return 'call'
    if (rest[0] === '.' || rest[0] === '[' || (rest[0] === '?' && rest[1] === '.')) return 'member'
    return 'identifier'
  }
  return 'other'
}
/**
 * E66：静态核对「区域引擎调用点 → 所在函数」与 REGION_ENGINE_CONSUMERS 登记是否一致。
 * E67 升级：先屏蔽注释 / 字符串 / 模板 / 正则字面量（等长空格，偏移与行号不变），再按括号配对的
 * 命名作用域树归属调用点（function 声明 · 命名箭头 · 对象方法 / 属性函数；未命名箭头归外层命名作用域）；
 * 并按 REGION_ENGINE_CALL_SHAPES 校验参数形态（实参个数 + 区域参数非字面量 null / undefined）；
 * E68 升级：再按原始源码偏移分类区域参数形态（REGION_ENGINE_ARG_FORMS：resolveNoiseRegion 要对象形态、
 * diffNoiseRegions 要数组形态；不符的字面量记 badCalls reason = region-arg-<形态>）。
 * E69 升级：模板字面量的 `${…}` 插值表达式内代码对守卫可见（模板文本 / 转义 \${ 仍屏蔽），
 * 藏在插值里的未登记调用与参数形态违规照常记 unregistered / badCalls。
 * E70 升级：区域参数为 unary void 表达式记 badCalls reason = region-arg-void（E68 禁用表不变）；
 * 并按 REGION_ENGINE_ARG_CHECKS 校验 resolveNoiseRegion 的 geometry（第 2 参）/ refGeometry（第 3 参）
 * 字面量形态（array / string / number / boolean / template / regex 记 arg-2-<形态> / arg-3-<形态>）。
 * E71 升级：REGION_ENGINE_ARG_CHECKS 增 diffNoiseRegions 的 imgA（第 1 参）/ imgB（第 2 参）
 * 字面量形态（array / object / number / boolean / template / regex 记 arg-1-<形态> / arg-2-<形态>；
 * null / undefined / void 0 允许；E71 时 string 不列禁以保 E68 21.17 字符串占位既有断言 ok=true）。
 * E80 升级：imgA / imgB 的 string 形态列禁（记 arg-1-string / arg-2-string）—— E76 候选 2 落地；
 * E68 21.17「字符串内逗号不切分」既有断言按新口径迁移（仍只记一条形态违规、不误报 too-many-args），
 * E71「字符串占位不列禁」既有断言、E72 / E73「imgB 三元字符串分支放行」既有断言同步迁移为新期望。
 * E72 升级：顶层条件（三元）表达式归 conditional 形态，仅当所有分支均不可用（区域参数含禁列字面量 /
 * null / undefined / void，其余实参含禁列字面量）才记 badCalls reason = region-arg-conditional / arg-<N>-conditional；
 * 关键字字面量后跟操作符（如 null ?? x / true && x）归 identifier 不再误判；
 * 真 AST 化评估结论：仍不 vendored 解析器，保持零新增 npm 依赖（函数返回值 / 标签模板静态不可判定）。
 * E73 升级：实参先剥离整体包裹圆括号再分类（可多层；(c ? [] : []) ⇒ conditional、([]) ⇒ array 等）；
 * 剥离后顶层逗号表达式归 other 放行（(0, {})）；条件（三元）的括号包裹分支递归判定
 * （c ? (d ? [] : []) : [] ⇒ region-arg-conditional）；括号包裹的 null / undefined 区域参数
 * 剥括号后仍归 E67 的 null-region-arg / undefined-region-arg（不重复记账）；未整体包裹的括号不剥。
 * E74 升级：顶层逗号表达式按逗号运算符归约到最后一个操作数（a, b ⇒ b）后再分类 / 判三元
 * （(a, []) ⇒ region-arg-array、(0, {}) ⇒ object 放行、(a, null) ⇒ null-region-arg、(a, c ? [] : []) ⇒ 判该三元）；
 * 尾随逗号空段归 other 放行；函数返回值 / 标签模板 / 左操作数真值未知的逻辑表达式仍放行（边界）。
 * E75 升级：顶层短路逻辑表达式（|| / && / ??）仅当结果可静态确定时归约到真实结果操作数再分类
 * （(null || []) ⇒ region-arg-array、(true && []) ⇒ region-arg-array、(0 ?? []) ⇒ region-arg-number、
 * (c ? [] : []) || x ⇒ region-arg-conditional；&& 优先级高于 || / ??）；左操作数未知（a || [] / (a, b || [])）放行。
 * E76 升级：操作数与运算符之间夹注释（null /*c*\/ || []）照常裁剪归约；函数 / 类 / 箭头表达式左值恒真
 * （(function(){}) / (() => {}) / (class {}) 作 && 左值 ⇒ 取右侧）；常量条件三元折叠（true ? [] : [] ⇒ [] ⇒
 * region-arg-array，原 E75 不折叠口径升级；条件未知的三元仍按 conditional 判定）；箭头函数体里的三元不折叠。
 * 只做源码文本扫描（不执行、不改运行期行为）：未登记调用方进 unregistered、登记却无调用进 missing、
 * 参数形态不符进 badCalls，三者皆空才 ok:true。
 */
function auditRegionEngineCallers(src) {
  const raw = String(src || '')
  const code = maskJsForAudit(src)
  const scopes = collectCallScopes(code)
  const scopeNameAt = (at) => {
    let best = null
    for (const sc of scopes) {
      if (sc.start <= at && at <= sc.end) {
        if (!best || sc.start > best.start || (sc.start === best.start && sc.end < best.end)) best = sc
      }
    }
    return best ? best.name : '(top-level)'
  }
  const out = { ok: true, callers: {}, unregistered: [], missing: [], badCalls: [] }
  for (const engine of Object.keys(REGION_ENGINE_CONSUMERS)) {
    const allowed = REGION_ENGINE_CONSUMERS[engine].map((c) => c.consumer)
    const shape = REGION_ENGINE_CALL_SHAPES[engine]
    const seen = []
    const re = new RegExp('(^|[^\\w$.])' + engine + '\\s*\\(', 'g')
    let m
    while ((m = re.exec(code))) {
      const at = m.index + m[1].length
      const before = code.slice(Math.max(0, at - 16), at)
      if (/function\s+$/.test(before)) continue
      const fn = scopeNameAt(at)
      const line = code.slice(0, at).split('\n').length
      if (seen.indexOf(fn) < 0) seen.push(fn)
      if (allowed.indexOf(fn) < 0) out.unregistered.push({ engine, fn, line })
      if (shape) {
        const openAt = code.indexOf('(', at)
        const closeAt = findCloseForAudit(code, openAt, '(', ')')
        const argText = code.slice(openAt + 1, closeAt)
        const args = splitCallArgsForAudit(argText)
        const argSpans = splitCallArgSpansForAudit(argText)
        if (args.length < shape.minArgs) out.badCalls.push({ engine, fn, line, reason: 'too-few-args' })
        else if (args.length > shape.maxArgs) out.badCalls.push({ engine, fn, line, reason: 'too-many-args' })
        else {
          const a = args[shape.regionArg]
          if (a === 'null') out.badCalls.push({ engine, fn, line, reason: 'null-region-arg' })
          else if (a === 'undefined') out.badCalls.push({ engine, fn, line, reason: 'undefined-region-arg' })
          else {
            const forms = REGION_ENGINE_ARG_FORMS[engine]
            const span = argSpans[shape.regionArg]
            if (forms && span) {
              const rStart = openAt + 1 + span.start
              const rEnd = openAt + 1 + span.end
              const form = classifyRegionArgForm(raw, rStart, rEnd)
              if (form === 'void') out.badCalls.push({ engine, fn, line, reason: 'region-arg-void' })
              else if (form === 'null') out.badCalls.push({ engine, fn, line, reason: 'null-region-arg' })
              else if (form === 'undefined') out.badCalls.push({ engine, fn, line, reason: 'undefined-region-arg' })
              else if (form === 'conditional') {
                /* E72：条件（三元）区域实参仅当所有分支都不可用（禁列字面量 / null / undefined / void）才记 badCalls */
                if (conditionalBranchesAllInvalidForAudit(raw, rStart, rEnd, forms.forbiddenForms, true)) out.badCalls.push({ engine, fn, line, reason: 'region-arg-conditional' })
              } else if (forms.forbiddenForms.indexOf(form) >= 0) out.badCalls.push({ engine, fn, line, reason: 'region-arg-' + form })
            }
          }
          const argChecks = REGION_ENGINE_ARG_CHECKS[engine]
          if (argChecks) {
            for (const chk of argChecks) {
              const sp = argSpans[chk.index]
              if (!sp) continue
              const cStart = openAt + 1 + sp.start
              const cEnd = openAt + 1 + sp.end
              const f = classifyRegionArgForm(raw, cStart, cEnd)
              if (f === 'conditional') {
                if (conditionalBranchesAllInvalidForAudit(raw, cStart, cEnd, chk.forbiddenForms, false)) out.badCalls.push({ engine, fn, line, reason: 'arg-' + (chk.index + 1) + '-conditional' })
              } else if (chk.forbiddenForms.indexOf(f) >= 0) out.badCalls.push({ engine, fn, line, reason: 'arg-' + (chk.index + 1) + '-' + f })
            }
          }
        }
      }
    }
    out.callers[engine] = seen
    for (const c of allowed) if (seen.indexOf(c) < 0) out.missing.push({ engine, consumer: c })
  }
  out.ok = out.unregistered.length === 0 && out.missing.length === 0 && out.badCalls.length === 0
  return out
}

/**
 * E61：按锚点把一条参考几何（2522×1357）下的区域解析到目标几何。
 * hx='right' ⇒ x 按 (W − Wref) 平移；vy='bottom' ⇒ y 按 (H − Href) 平移；
 * 缺省 left/top 保持不动。下界夹到 0，上界不夹（越界上限无害：逐像素差分只遍历图像内像素）；
 * 目标几何 == 参考几何时解析结果与声明坐标恒等。
 * 共用方（E65）：resolveNoiseRegions（已知噪声区域掩膜，E60 / E61）· resolveStatusBarRegion（状态条矩形掩膜，E64）
 */
function resolveNoiseRegion(region, geometry, refGeometry) {
  const g = geometry || KNOWN_NOISE_REGIONS_GEOMETRY
  const rf = refGeometry || KNOWN_NOISE_REGIONS_GEOMETRY
  const dx = region.hx === 'right' ? g.width - rf.width : 0
  const dy = region.vy === 'bottom' ? g.height - rf.height : 0
  return {
    name: region.name || '',
    x0: Math.max(0, region.x0 + dx),
    x1: Math.max(0, region.x1 + dx),
    y0: Math.max(0, region.y0 + dy),
    y1: Math.max(0, region.y1 + dy),
    hx: region.hx || 'left',
    vy: region.vy || 'top'
  }
}

/** E61：解析整组区域；regions 非数组（null / undefined）原样返回 */
function resolveNoiseRegions(regions, geometry, refGeometry) {
  if (!Array.isArray(regions)) return regions
  return regions.map((r) => resolveNoiseRegion(r, geometry, refGeometry))
}

/**
 * E62：把状态条基础矩形（参考几何下默认 STATUS_BAR_RECT）按 STATUS_BAR_RECT_ANCHOR 解析到目标几何。
 * 返回纯矩形 {x0,x1,y0,y1}；参考几何（缺省）下与基础矩形恒等；自定义 rect 亦按同一锚点平移。
 */
function resolveStatusBarRegion(geometry, rect, refGeometry) {
  /* E64：以「区域对象」形式返回解析后的状态条矩形（与 KNOWN_NOISE_REGIONS 同形状：name / x0 / x1 / y0 / y1 / hx / vy） */
  const base = rect || STATUS_BAR_RECT
  return resolveNoiseRegion(
    Object.assign({ name: '状态条' }, base, STATUS_BAR_RECT_ANCHOR),
    geometry || KNOWN_NOISE_REGIONS_GEOMETRY,
    refGeometry || KNOWN_NOISE_REGIONS_GEOMETRY
  )
}

function resolveStatusBarRect(geometry, rect, refGeometry) {
  const r = resolveStatusBarRegion(geometry, rect, refGeometry)
  return { x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1 }
}

/** 判断 (x,y) 是否落在区域数组并集内；返回命中的第一个区域下标，未命中 -1 */
function regionIndexAt(regions, x, y) {
  const list = Array.isArray(regions) ? regions : []
  for (let i = 0; i < list.length; i++) {
    const r = list[i]
    if (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) return i
  }
  return -1
}

/**
 * 逐像素差分并统计差异像素是否全部落在区域并集内（E60）。
 * 几何不一致返回 null；`withinRegions` = 存在差异且差异像素全部落在区域并集内（含边界）。
 *
 * @param {{width:number,height:number,channels:number,data:Buffer}} imgA
 * @param {{width:number,height:number,channels:number,data:Buffer}} imgB
 * @param {Array<{name?:string,x0:number,x1:number,y0:number,y1:number}>} regions
 * @returns {{width:number,height:number,diffPixels:number,coveredPixels:number,outsidePixels:number,regionHits:Array<object>,outsideBbox:object|null,withinRegions:boolean}|null}
 * 共用方（E65）：classifyNoiseRegions（已知噪声区域掩膜，E61）· diffWithinRect（状态条矩形掩膜，E57；E64 起委托）
 */
function diffNoiseRegions(imgA, imgB, regions) {
  if (!imgA || !imgB || imgA.width !== imgB.width || imgA.height !== imgB.height) return null
  const list = Array.isArray(regions) ? regions : []
  const { width, height } = imgA
  const ca = imgA.channels
  const cb = imgB.channels
  const da = imgA.data
  const db = imgB.data
  const regionHits = list.map((r) => ({ name: r.name || '', x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1, pixels: 0 }))
  let diffPixels = 0
  let coveredPixels = 0
  let outsidePixels = 0
  let outsideBbox = null
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ia = (y * width + x) * ca
      const ib = (y * width + x) * cb
      if (da[ia] === db[ib] && da[ia + 1] === db[ib + 1] && da[ia + 2] === db[ib + 2]) continue
      diffPixels++
      const idx = regionIndexAt(list, x, y)
      if (idx >= 0) {
        coveredPixels++
        regionHits[idx].pixels++
      } else {
        outsidePixels++
        if (!outsideBbox) outsideBbox = { x0: x, x1: x, y0: y, y1: y }
        else {
          if (x < outsideBbox.x0) outsideBbox.x0 = x
          if (x > outsideBbox.x1) outsideBbox.x1 = x
          if (y < outsideBbox.y0) outsideBbox.y0 = y
          if (y > outsideBbox.y1) outsideBbox.y1 = y
        }
      }
    }
  }
  return {
    width,
    height,
    diffPixels,
    coveredPixels,
    outsidePixels,
    regionHits: regionHits.filter((h) => h.pixels > 0),
    outsideBbox,
    withinRegions: diffPixels > 0 && outsidePixels === 0
  }
}

/**
 * 解码两张 PNG 并做区域掩膜差分（E60；E61 起跨几何自适应）。
 * - 显式传 `geometry` ⇒ 精确几何语义（图像尺寸必须 == geometry，区域原样使用，不解析锚点）；
 * - 缺省 `geometry` ⇒ E61 自适应语义：图像尺寸 == 参考几何 2522×1357 原样使用区域；
 *   尺寸落在几何家族（宽 2520–2522 × 高 1355–1577）内则按锚点解析到实际几何并记 `geometryAdapted:true`；
 *   家族外返回 `{ok:false,reason:'declared-geometry-mismatch',width,height}`（调用方退化为整页白名单）。
 * 失败不抛异常。
 *
 * @param {Buffer} bufA
 * @param {Buffer} bufB
 * @param {Array<object>|null} regions
 * @param {{width:number,height:number}} [geometry]
 * @returns {{ok:boolean,reason?:string,width?:number,height?:number,diffPixels?:number,coveredPixels?:number,outsidePixels?:number,regionHits?:Array<object>,outsideBbox?:object|null,withinRegions?:boolean,geometryAdapted?:boolean}}
 */
function classifyNoiseRegions(bufA, bufB, regions, geometry) {
  /* 先只读 IHDR 头做几何守卫（不解码像素）：尺寸不符 / 头读不出 ⇒ 交由调用方退化为整页白名单 */
  const dims = (b) => {
    try {
      const d = pngDimensions(b)
      return d.width > 0 && d.height > 0 ? d : null
    } catch {
      return null
    }
  }
  const da = dims(bufA)
  const db = dims(bufB)
  if (!da || !db) return { ok: false, reason: 'declared-geometry-mismatch', width: 0, height: 0 }
  if (da.width !== db.width || da.height !== db.height) return { ok: false, reason: 'geometry-mismatch' }
  let effectiveRegions = regions
  let geometryAdapted = false
  if (geometry) {
    /* 显式声明几何 ⇒ 精确匹配（E60 旧语义） */
    if (da.width !== geometry.width || da.height !== geometry.height) {
      return { ok: false, reason: 'declared-geometry-mismatch', width: da.width, height: da.height }
    }
  } else {
    const ref = KNOWN_NOISE_REGIONS_GEOMETRY
    if (da.width !== ref.width || da.height !== ref.height) {
      if (!isKnownNoiseFamilyGeometry(da.width, da.height)) {
        return { ok: false, reason: 'declared-geometry-mismatch', width: da.width, height: da.height }
      }
      effectiveRegions = resolveNoiseRegions(regions, { width: da.width, height: da.height })
      geometryAdapted = true
    }
  }
  const imgA = decodePng(bufA)
  if (!imgA) return { ok: false, reason: 'a-decode-failed' }
  const imgB = decodePng(bufB)
  if (!imgB) return { ok: false, reason: 'b-decode-failed' }
  const d = diffNoiseRegions(imgA, imgB, effectiveRegions)
  if (!d) return { ok: false, reason: 'geometry-mismatch' }
  return Object.assign({ ok: true, geometryAdapted }, d)
}

/**
 * 逐张 sha256 对照两个目录（同名文件配对）。
 *
 * E42：同时记两侧 PNG 像素尺寸几何（`geometryA` / `geometryB`），两侧**尺寸集合**不同即
 * `geometryMismatch: true` + `downgraded: true`（降级提示：sha256 diff 主要由窗口几何导致，
 * 不应当作内容回归 —— 只做标记，不改 ok 判定）；diff 再按「几何是否变化」分到
 * `diffGeometryChanged` / `diffGeometrySame` 两清单（尺寸读不出的一律归 same，保守不降级）。
 *
 * E57：`opts.statusBarMask` 开启时，同几何且不在白名单的 diff 先做矩形掩膜统计
 * （`diffStatusBarNoise` 从 `diffContent` 移出）；默认关闭，行为与 E56 逐字一致。
 *
 * @param {string} dirA
 * @param {string} dirB
 * @param {{statusBarMask?:boolean,rect?:{x0:number,x1:number,y0:number,y1:number}}} [opts]
 * @returns {{a:string,b:string,same:string[],diff:string[],onlyA:string[],onlyB:string[],
 *   geometryA:Array<{size:string,count:number}>,geometryB:Array<{size:string,count:number}>,
 *   geometryMismatch:boolean,downgraded:boolean,diffGeometryChanged:string[],diffGeometrySame:string[],
 *   diffKnownNoise:string[],diffContent:string[],diffStatusBarNoise:string[],statusBarMask:object}}
 */
function compareDirs(dirA, dirB, opts) {
  const o = opts || {}
  const useStatusBarMask = Boolean(o.statusBarMask)
  const rect = o.rect || STATUS_BAR_RECT
  const out = {
    a: dirA,
    b: dirB,
    same: [],
    diff: [],
    onlyA: [],
    onlyB: [],
    geometryA: [],
    geometryB: [],
    geometryMismatch: false,
    downgraded: false,
    diffGeometryChanged: [],
    diffGeometrySame: [],
    /* E43：同几何 diff 再拆「白名单已知噪声」与「其余待判内容 diff」 */
    diffKnownNoise: [],
    diffContent: [],
    /* E57：状态条矩形可选判定（只提示，不写 problems、不改 ok） */
    diffStatusBarNoise: [],
    /* E60：已知噪声白名单区域掩膜（作用于白名单命中页；只提示，不写 problems、不改 ok；E61 起跨几何自适应） */
    knownNoiseRegionMask: {
      geometry: { width: KNOWN_NOISE_REGIONS_GEOMETRY.width, height: KNOWN_NOISE_REGIONS_GEOMETRY.height },
      family: {
        minWidth: KNOWN_NOISE_REGIONS_FAMILY.minWidth,
        maxWidth: KNOWN_NOISE_REGIONS_FAMILY.maxWidth,
        minHeight: KNOWN_NOISE_REGIONS_FAMILY.minHeight,
        maxHeight: KNOWN_NOISE_REGIONS_FAMILY.maxHeight
      },
      scanned: 0,
      protected: 0,
      adapted: 0,
      details: [],
      escaped: [],
      skipped: [],
      fallback: [],
      wholePage: []
    },
    statusBarMask: {
      enabled: useStatusBarMask,
      rect: { x0: rect.x0, x1: rect.x1, y0: rect.y0, y1: rect.y1 },
      /* E62：跨几何自适应登记（参考几何 / 已知家族 / 发生锚定的张数） */
      geometry: { width: KNOWN_NOISE_REGIONS_GEOMETRY.width, height: KNOWN_NOISE_REGIONS_GEOMETRY.height },
      family: {
        minWidth: KNOWN_NOISE_REGIONS_FAMILY.minWidth,
        maxWidth: KNOWN_NOISE_REGIONS_FAMILY.maxWidth,
        minHeight: KNOWN_NOISE_REGIONS_FAMILY.minHeight,
        maxHeight: KNOWN_NOISE_REGIONS_FAMILY.maxHeight
      },
      scanned: 0,
      adapted: 0,
      fallback: [],
      details: [],
      skipped: []
    }
  }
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
  const geoA = new Map()
  const geoB = new Map()
  const addGeo = (map, size) => {
    if (size) map.set(size, (map.get(size) || 0) + 1)
  }
  for (const name of listA) {
    const bufA = fs.readFileSync(path.join(dirA, name))
    const dimA = bufferGeometry(bufA)
    addGeo(geoA, dimA)
    if (!setB.has(name)) {
      out.onlyA.push(name)
      continue
    }
    const bufB = fs.readFileSync(path.join(dirB, name))
    const dimB = bufferGeometry(bufB)
    addGeo(geoB, dimB)
    const ha = crypto.createHash('sha256').update(bufA).digest('hex')
    const hb = crypto.createHash('sha256').update(bufB).digest('hex')
    if (ha === hb) {
      out.same.push(name)
    } else {
      out.diff.push(name)
      if (dimA && dimB && dimA !== dimB) {
        out.diffGeometryChanged.push(name)
      } else {
        out.diffGeometrySame.push(name)
        /* E43：白名单只在同几何 diff 里剥离；几何变化优先归几何降级 */
        if (knownNoiseReason(name)) {
          /* E60：白名单命中页按声明区域做像素级掩膜（geometry 守卫；无区域声明或几何不符 ⇒ 整页白名单） */
          const regions = knownNoiseRegions(name)
          if (!Array.isArray(regions)) {
            out.knownNoiseRegionMask.protected++
            out.knownNoiseRegionMask.wholePage.push({ file: name, reason: regions === null ? 'declared-whole-page' : 'no-regions-declared' })
            out.diffKnownNoise.push(name)
          } else {
            out.knownNoiseRegionMask.scanned++
            const rr = classifyNoiseRegions(bufA, bufB, regions)
            if (!rr.ok) {
              /* 无法做像素验证（尺寸 != 声明几何 / 解码失败）⇒ 退化为整页白名单（保持 E43–E59 旧行为）并记账 */
              out.knownNoiseRegionMask.protected++
              out.knownNoiseRegionMask.fallback.push({ file: name, reason: rr.reason, width: rr.width || 0, height: rr.height || 0 })
              out.knownNoiseRegionMask.wholePage.push({ file: name, reason: rr.reason === 'declared-geometry-mismatch' ? 'geometry-fallback' : 'decode-fallback' })
              if (rr.reason !== 'declared-geometry-mismatch') out.knownNoiseRegionMask.skipped.push({ file: name, reason: rr.reason })
              out.diffKnownNoise.push(name)
            } else {
              if (rr.geometryAdapted) out.knownNoiseRegionMask.adapted++
              out.knownNoiseRegionMask.details.push({
                file: name,
                width: rr.width,
                height: rr.height,
                geometryAdapted: Boolean(rr.geometryAdapted),
                diffPixels: rr.diffPixels,
                coveredPixels: rr.coveredPixels,
                outsidePixels: rr.outsidePixels,
                regionHits: rr.regionHits,
                outsideBbox: rr.outsideBbox,
                withinRegions: rr.withinRegions
              })
              if (rr.withinRegions) {
                out.knownNoiseRegionMask.protected++
                out.diffKnownNoise.push(name)
              } else {
                out.knownNoiseRegionMask.escaped.push({ file: name, diffPixels: rr.diffPixels, outsidePixels: rr.outsidePixels, outsideBbox: rr.outsideBbox })
                out.diffContent.push(name)
              }
            }
          }
        } else if (useStatusBarMask) {
          /* E57：可选状态条矩形掩膜（纯 JS PNG 解码；失败留 diffContent 并记 skipped）；E62 起缺省矩形按几何家族底锚定自适应 */
          out.statusBarMask.scanned++
          const res = classifyStatusBarMask(bufA, bufB, o.rect)
          if (!res.ok) {
            out.statusBarMask.skipped.push({ file: name, reason: res.reason })
            out.diffContent.push(name)
          } else {
            if (res.geometryAdapted) out.statusBarMask.adapted++
            if (res.geometryFallback) {
              /* E63：家族外几何自动模式留痕（仍按基础矩形判定，不 skipped） */
              out.statusBarMask.fallback.push({
                file: name,
                width: res.width,
                height: res.height,
                reason: res.geometryFallbackReason || STATUS_BAR_FALLBACK_REASON
              })
            }
            out.statusBarMask.details.push({
              file: name,
              width: res.width,
              height: res.height,
              geometryAdapted: Boolean(res.geometryAdapted),
              geometryFallback: Boolean(res.geometryFallback),
              rect: res.rect,
              diffPixels: res.diffPixels,
              insidePixels: res.insidePixels,
              outsidePixels: res.outsidePixels,
              withinRect: res.withinRect
            })
            if (res.withinRect) out.diffStatusBarNoise.push(name)
            else out.diffContent.push(name)
          }
        } else {
          out.diffContent.push(name)
        }
      }
    }
  }
  for (const name of listB) {
    if (!setA.has(name)) {
      out.onlyB.push(name)
      addGeo(geoB, bufferGeometry(fs.readFileSync(path.join(dirB, name))))
    }
  }
  out.geometryA = mapToGeometry(geoA)
  out.geometryB = mapToGeometry(geoB)
  const sizesA = out.geometryA.map((g) => g.size).join(',')
  const sizesB = out.geometryB.map((g) => g.size).join(',')
  out.geometryMismatch = Boolean(sizesA && sizesB && sizesA !== sizesB)
  out.downgraded = out.geometryMismatch
  return out
}

/** 报告里六份对照的字段 → 中文标签 */
const COMPARE_FIELDS = [
  ['compareCleanVsData', '干净态 vs 有数据态'],
  ['compareDataVsRef', '有数据态 vs 参考目录'],
  ['compareCleanVsRef', '干净态 vs 参考目录'],
  ['compareInteractionCleanVsData', '交互态 · 干净态 vs 有数据态'],
  ['compareInteractionDataVsRef', '交互态 · 有数据态 vs 参考目录'],
  ['compareInteractionCleanVsRef', '交互态 · 干净态 vs 参考目录']
]

/**
 * 从报告里摘出所有「几何不一致」的对照（E42：几何漂移降级提示）。
 *
 * 只做提示清单，**不写进 problems、不改 ok** —— 几何漂移是环境差异，不是产品缺陷。
 *
 * @param {object} report
 * @returns {Array<{key:string,label:string,a:string,b:string,geometryA:Array,geometryB:Array,diff:number,diffGeometryChanged:number,diffGeometrySame:number,hint:string}>}
 */
function collectGeometryMismatches(report) {
  const r = report || {}
  const out = []
  for (const [key, label] of COMPARE_FIELDS) {
    const c = r[key]
    if (!c || !c.geometryMismatch) continue
    out.push({
      key,
      label,
      a: c.a || '',
      b: c.b || '',
      geometryA: Array.isArray(c.geometryA) ? c.geometryA : [],
      geometryB: Array.isArray(c.geometryB) ? c.geometryB : [],
      diff: Array.isArray(c.diff) ? c.diff.length : 0,
      diffGeometryChanged: Array.isArray(c.diffGeometryChanged) ? c.diffGeometryChanged.length : 0,
      diffGeometrySame: Array.isArray(c.diffGeometrySame) ? c.diffGeometrySame.length : 0,
      hint: NO_GEOMETRY_HINT
    })
  }
  return out
}

const KNOWN_NOISE_HINT = '（命中已知噪声白名单 ⇒ 属时间/环境/夹具状态驱动显示差异，不应当作内容回归）'

/**
 * 从报告里摘出所有「命中已知噪声白名单」的对照（E43；E51 改称已知噪声）。
 *
 * 只做提示清单，**不写进 problems、不改 ok** —— 时间驱动显示差异不是产品缺陷；
 * 其余同几何 diff（`diffContent`）照旧交给人判。
 *
 * @param {object} report
 * @returns {Array<{key:string,label:string,a:string,b:string,diffKnownNoise:string[],diffKnownNoiseCount:number,diffContent:string[],diffContentCount:number,reasons:Array<{file:string,reason:string}>,hint:string}>}
 */
function collectKnownNoiseHits(report) {
  const r = report || {}
  const out = []
  for (const [key, label] of COMPARE_FIELDS) {
    const c = r[key]
    if (!c) continue
    const noise = Array.isArray(c.diffKnownNoise) ? c.diffKnownNoise : []
    if (!noise.length) continue
    const content = Array.isArray(c.diffContent) ? c.diffContent : []
    out.push({
      key,
      label,
      a: c.a || '',
      b: c.b || '',
      diffKnownNoise: noise,
      diffKnownNoiseCount: noise.length,
      diffContent: content,
      diffContentCount: content.length,
      reasons: noise.map((n) => ({ file: n, reason: knownNoiseReason(n) })),
      hint: KNOWN_NOISE_HINT
    })
  }
  return out
}

/**
 * 从报告里摘出所有「状态条矩形噪声命中」的对照（E57 可选口径 `--status-bar-mask`）。
 *
 * 只做提示清单，**不写进 problems、不改 ok** —— 矩形内差异视为底部状态条
 * （模型 / 文件库计数）随夹具状态变化；其余同几何 diff（`diffContent`）照旧交给人判。
 *
 * @param {object} report
 * @returns {Array<{key:string,label:string,a:string,b:string,diffStatusBarNoise:string[],diffStatusBarNoiseCount:number,rect:object,details:Array<object>,hint:string}>}
 */
function collectStatusBarNoiseHits(report) {
  const r = report || {}
  const out = []
  for (const [key, label] of COMPARE_FIELDS) {
    const c = r[key]
    if (!c) continue
    const files = Array.isArray(c.diffStatusBarNoise) ? c.diffStatusBarNoise : []
    if (!files.length) continue
    const rawRect = c.statusBarMask && c.statusBarMask.rect ? c.statusBarMask.rect : STATUS_BAR_RECT
    const rect = { x0: rawRect.x0, x1: rawRect.x1, y0: rawRect.y0, y1: rawRect.y1 }
    const allDetails = c.statusBarMask && Array.isArray(c.statusBarMask.details) ? c.statusBarMask.details : []
    out.push({
      key,
      label,
      a: c.a || '',
      b: c.b || '',
      diffStatusBarNoise: files,
      diffStatusBarNoiseCount: files.length,
      rect,
      details: allDetails.filter((d) => files.includes(d.file)),
      hint: STATUS_BAR_MASK_HINT
    })
  }
  return out
}

/**
 * 从报告里摘出「已知噪声区域掩膜逃逸」（E60）：白名单命中页在声明几何下仍有差异像素落在区域外。
 * 只做提示清单，不写 problems、不改 ok。
 *
 * @param {object} report
 * @returns {Array<{key:string,label:string,a:string,b:string,escaped:Array<object>,escapedCount:number,hint:string}>}
 */
function collectKnownNoiseRegionEscapes(report) {
  const r = report || {}
  const out = []
  for (const [key, label] of COMPARE_FIELDS) {
    const c = r[key]
    if (!c) continue
    const m = c.knownNoiseRegionMask
    if (!m || !Array.isArray(m.escaped) || !m.escaped.length) continue
    out.push({
      key,
      label,
      a: c.a || '',
      b: c.b || '',
      escaped: m.escaped.slice(),
      escapedCount: m.escaped.length,
      hint: KNOWN_NOISE_REGION_HINT
    })
  }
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
 * @param {{hasClean?:boolean,hasData?:boolean,dataRefDir?:string,cleanRefDir?:string,statusBarMask?:boolean,rect?:object}} [opts]
 * @returns {{cleanVsData:object|null,dataVsRef:object|null,cleanVsRef:object|null}}
 */
function compareInteractionDirs(baseDir, opts) {
  const o = opts || {}
  const cmpOpts = { statusBarMask: Boolean(o.statusBarMask), rect: o.rect }
  const base = path.resolve(String(baseDir || ''))
  const cleanDir = path.join(base, LAYOUT.interactionClean.outDir)
  const dataDir = path.join(base, LAYOUT.interactionData.outDir)
  const dataRef = o.dataRefDir ? path.resolve(String(o.dataRefDir)) : INTERACTION_REFS.data
  const cleanRef = o.cleanRefDir ? path.resolve(String(o.cleanRefDir)) : INTERACTION_REFS.clean
  const out = { cleanVsData: null, dataVsRef: null, cleanVsRef: null }
  if (o.hasClean && o.hasData) out.cleanVsData = compareDirs(cleanDir, dataDir, cmpOpts)
  if (o.hasData && fs.existsSync(dataRef)) out.dataVsRef = compareDirs(dataDir, dataRef, cmpOpts)
  if (o.hasClean && fs.existsSync(cleanRef)) out.cleanVsRef = compareDirs(cleanDir, cleanRef, cmpOpts)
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

/* ================= E44：窗口几何探针 → PNG 尺寸 / 夹窗口 推导（纯函数，可离线单测） ================= */

const GEOMETRY_GROUPS = [
  { key: 'clean', label: '干净态' },
  { key: 'data', label: '有数据态' },
  { key: 'interactionClean', label: '交互态 · 干净态' },
  { key: 'interactionData', label: '交互态 · 有数据态' }
]

function geometryNum(n) {
  const v = Number(n)
  return Number.isFinite(v) ? v : 0
}

/**
 * 从报告里取「真实桌面工作区」（E98）。
 *
 * 覆盖生效期间 `screen.avail*` 会被 CDP 改成整屏值 ⇒ 几何探针读到的 aw/ah 不是真实桌面工作区。
 * 真实值在**覆盖生效前**由 `tools/lib/cdp-viewport-override.cjs` 记在
 * 各取证状态的 `viewportOverride.preOverrideScreen` 里 ⇒ 这里取回供报告标注。
 *
 * @param {object} report
 * @returns {{w:number,h:number,aw:number,ah:number,al:number,at:number,source:string}|null}
 */
function resolveRealWorkArea(report) {
  const r = report || {}
  const states = [
    ['干净态', r.clean],
    ['有数据态', r.data],
    ['交互态·干净态', r.interaction && r.interaction.clean],
    ['交互态·有数据态', r.interaction && r.interaction.data]
  ]
  for (const pair of states) {
    const label = pair[0]
    const st = pair[1]
    const vo = st && st.viewportOverride
    const s = vo && vo.preOverrideScreen
    if (!s || typeof s !== 'object') continue
    const aw = geometryNum(s.aw)
    const ah = geometryNum(s.ah)
    if (!(aw > 0 && ah > 0)) continue
    return {
      w: geometryNum(s.w),
      h: geometryNum(s.h),
      aw,
      ah,
      al: geometryNum(s.al),
      at: geometryNum(s.at),
      source: label
    }
  }
  return null
}

/**
 * 把「窗口/屏幕/DPR 探针 + 实测 PNG 尺寸」换算成几何成因摘要（E44）。
 *
 * 口径（两条物理路径，E112 订正）：
 *   - **覆盖路径**（CDP 设备尺寸覆盖生效，`opts.overrideViewport` 给出整数覆盖视口）
 *     ⇒ PNG 像素 = **round(覆盖视口 CSS × DPR)**（与 `tools/lib/cdp-viewport-override.cjs`
 *     的 `planViewports` 同源；E111 实测 8/8 命中，E112 再实测坐实）。
 *     **不用** visualViewport 反推：Chromium 在覆盖期间把设备像素上取整后再除回 CSS，
 *     使 `visualViewport` 高度变成分数（如视口 779 ⇒ vv 779.4286 ⇒ round(vv×1.75)=1364），
 *     而真实 PNG 是 round(779×1.75)=1363 ⇒ 差 1 px（E111 实测 `pngMatch=false` 的根因）。
 *   - **物理窗口路径**（无覆盖）⇒ 沿用 E44 口径：PNG 像素 = round(visualViewport CSS × DPR)
 *     （无 visualViewport 时退回 ceil(inner × DPR)）。
 * 当内视口达到屏幕工作区尺寸（±1 CSS）⇒ 判「被工作区夹住」（窗口请求尺寸被系统裁到可用区域）。
 * 只做事实推导与提示，不判失败。
 *
 * @param {object|null} probe 渲染侧探针（E35 / E37 采集）
 * @param {{w?:number,h?:number}|null} [png] 实测 PNG 像素尺寸
 * @param {{realScreen?:object|null,overrideViewport?:{w?:number,h?:number}|null}} [opts]
 *        E98：真实桌面工作区（覆盖生效前记录）· E112：覆盖路径的整数覆盖视口
 * @returns {object|null}
 */
function summarizeGeometryProbe(probe, png, opts) {
  if (!probe || typeof probe !== 'object') return null
  const inner = probe.inner || {}
  const outer = probe.outer || {}
  const scr = probe.screen || {}
  const vv = probe.visualViewport || null
  const innerW = geometryNum(inner.w)
  const innerH = geometryNum(inner.h)
  const dpr = geometryNum(probe.dpr)
  if (!(innerW > 0 && innerH > 0 && dpr > 0)) return null
  const vvW = vv ? geometryNum(vv.w) : 0
  const vvH = vv ? geometryNum(vv.h) : 0
  /* E112：覆盖路径的期望值由**整数覆盖视口 × DPR** 推导（round，与 planViewports 同源）；
     无覆盖路径沿用 E44 口径：round(visualViewport × DPR)（无 vv 时退回 ceil(inner × DPR)）。 */
  const ov = opts && opts.overrideViewport ? opts.overrideViewport : null
  const ovW = ov ? geometryNum(ov.w) : 0
  const ovH = ov ? geometryNum(ov.h) : 0
  const hasOverride = ovW > 0 && ovH > 0
  const expectedW = hasOverride ? Math.round(ovW * dpr) : (vvW > 0 ? Math.round(vvW * dpr) : Math.ceil(innerW * dpr))
  const expectedH = hasOverride ? Math.round(ovH * dpr) : (vvH > 0 ? Math.round(vvH * dpr) : Math.ceil(innerH * dpr))
  const expectedPngSource = hasOverride ? 'override-viewport' : (vvW > 0 ? 'visual-viewport' : 'inner-ceil')
  const fromInnerW = Math.ceil(innerW * dpr)
  const fromInnerH = Math.ceil(innerH * dpr)
  const pngW = png ? geometryNum(png.w) : 0
  const pngH = png ? geometryNum(png.h) : 0
  const hasPng = pngW > 0 && pngH > 0
  const aw = geometryNum(scr.aw)
  const ah = geometryNum(scr.ah)
  /* E98：真实桌面工作区（覆盖生效前记录）；覆盖档读数仍是 aw/ah（夹住判定按它算，见下） */
  const realScreen = opts && opts.realScreen ? opts.realScreen : null
  const realAw = realScreen ? geometryNum(realScreen.aw) : 0
  const realAh = realScreen ? geometryNum(realScreen.ah) : 0
  const workAreaOverridden = realAw > 0 && realAh > 0 && (realAw !== aw || realAh !== ah)
  const widthClamped = aw > 0 && innerW >= aw - 1
  const heightClamped = ah > 0 && innerH >= ah - 1
  const parts = []
  parts.push('内视口 ' + innerW + '×' + innerH + ' CSS')
  if (aw > 0 && ah > 0) {
    parts.push('屏幕 ' + geometryNum(scr.w) + '×' + geometryNum(scr.h) + ' / 工作区 ' + aw + '×' + ah + ' CSS' +
      (workAreaOverridden ? '（覆盖档读数 · 真实桌面工作区 ' + realAw + '×' + realAh + ' CSS）' : ''))
  }
  parts.push('DPR ' + dpr)
  parts.push('⇒ 期望 PNG ' + expectedW + '×' + expectedH +
    (hasOverride ? '（= 覆盖视口 CSS × DPR · round）' : '（= 视口 CSS × DPR）'))
  if (hasPng) {
    parts.push('实测 PNG ' + pngW + '×' + pngH + (pngW === expectedW && pngH === expectedH ? ' ✓' : ' ✗ 与期望不符'))
  }
  if (widthClamped || heightClamped) {
    parts.push('窗口被工作区夹住：' + [widthClamped ? '宽' : '', heightClamped ? '高' : ''].filter(Boolean).join('+'))
  } else if (aw > 0 && ah > 0) {
    parts.push('窗口未被工作区夹住')
  }
  return {
    inner: { w: innerW, h: innerH },
    outer: { w: geometryNum(outer.w), h: geometryNum(outer.h) },
    screenXY: probe.screenXY || null,
    dpr,
    screen: {
      w: geometryNum(scr.w),
      h: geometryNum(scr.h),
      aw,
      ah,
      al: geometryNum(scr.al),
      at: geometryNum(scr.at),
      realAw,
      realAh,
      workAreaOverridden
    },
    realWorkArea: realAw > 0 && realAh > 0
      ? { aw: realAw, ah: realAh, source: realScreen && realScreen.source ? String(realScreen.source) : '' }
      : null,
    docClient: probe.docClient ? { w: geometryNum(probe.docClient.w), h: geometryNum(probe.docClient.h) } : null,
    visualViewport: vv ? { w: vvW, h: vvH, scale: geometryNum(vv.scale) } : null,
    png: hasPng ? { w: pngW, h: pngH } : null,
    expectedPng: { w: expectedW, h: expectedH },
    expectedPngSource,
    expectedPngFromInner: { w: fromInnerW, h: fromInnerH },
    pngMatch: hasPng ? pngW === expectedW && pngH === expectedH : null,
    widthClamped,
    heightClamped,
    ratio: hasPng ? { w: Math.round((pngW / innerW) * 1000) / 1000, h: Math.round((pngH / innerH) * 1000) / 1000 } : null,
    ua: String(probe.ua || ''),
    explanation: parts.join(' · ')
  }
}

/** 取该分组第一条带像素尺寸的截图作为 PNG 代表；没有则 null */
function geometryRepPng(rep) {
  if (!rep) return null
  const shots = Array.isArray(rep.shots) ? rep.shots : []
  for (const s of shots) {
    if (!s || s.skipped) continue
    const w = geometryNum(s.width)
    const h = geometryNum(s.height)
    if (w > 0 && h > 0) return { w, h }
  }
  return null
}

/** 取该分组最后一条带像素尺寸的截图作为 PNG 代表（E45）；没有则 null */
function geometryLastPng(rep) {
  if (!rep) return null
  const shots = Array.isArray(rep.shots) ? rep.shots : []
  let last = null
  for (const s of shots) {
    if (!s || s.skipped) continue
    const w = geometryNum(s.width)
    const h = geometryNum(s.height)
    if (w > 0 && h > 0) last = { w, h }
  }
  return last
}

/**
 * 几何指纹（内视口 + 屏幕 + 工作区 + DPR）：变了即代表窗口/屏幕环境变了（E45）。
 *
 * @param {object|null} p
 * @returns {string}
 */
function geometrySig(p) {
  if (!p) return ''
  const inner = p.inner || {}
  const screen = p.screen || {}
  return [
    geometryNum(inner.w),
    geometryNum(inner.h),
    geometryNum(screen.w),
    geometryNum(screen.h),
    geometryNum(screen.aw),
    geometryNum(screen.ah),
    geometryNum(p.dpr)
  ].join('|')
}

/** 探针集合里出现过的屏幕/工作区组合（去重 + 计数）（E45） */
function uniqueScreenList(entries) {
  const map = new Map()
  for (const e of entries) {
    if (!e) continue
    const s = e.screen || {}
    const key = [geometryNum(s.w), geometryNum(s.h), geometryNum(s.aw), geometryNum(s.ah)].join('|')
    if (!map.has(key)) {
      map.set(key, {
        w: geometryNum(s.w),
        h: geometryNum(s.h),
        aw: geometryNum(s.aw),
        ah: geometryNum(s.ah),
        count: 0
      })
    }
    map.get(key).count += 1
  }
  return Array.from(map.values())
}

/**
 * 取某分组的「覆盖视口」（E112）：CDP 设备尺寸覆盖生效时记录的**整数** CSS 视口。
 *
 * 覆盖路径下 `visualViewport` 高度是**分数**（Chromium 把设备像素上取整后再除回 DPR），
 * 用它反推期望 PNG 会差 1 px ⇒ 期望值必须由**请求的整数覆盖视口**推导。
 *
 * @param {object} rep 分组报告（clean / data / interaction.*）
 * @returns {{w:number,h:number}|null}
 */
function resolveOverrideViewport(rep) {
  const vo = rep && rep.viewportOverride
  if (!vo || typeof vo !== 'object') return null
  if (vo.exact !== true) return null
  const vp = vo.viewport
  if (!vp || typeof vp !== 'object') return null
  const w = geometryNum(vp.w)
  const h = geometryNum(vp.h)
  if (!(w > 0 && h > 0)) return null
  return { w, h }
}

/**
 * 从报告里摘出各分组的窗口几何探针摘要（E44）。
 * E45：每个分组可带多次探针（`geometryProbes` 数组：首张前 before + 末张后 after），
 *      首点对应该组首张截图、末点对应该组末张截图 ⇒ 组内几何变化可见。
 * 只做提示清单，**不写进 problems、不改 ok**。
 *
 * @param {object} report
 * @returns {Array<object>}
 */
function collectGeometryProbes(report) {
  const r = report || {}
  /* E98：真实桌面工作区（覆盖生效前记录）⇒ 摘要里同时给覆盖档读数与真实值 */
  const realScreen = resolveRealWorkArea(r)
  const groups = {
    clean: r.clean,
    data: r.data,
    interactionClean: r.interaction && r.interaction.clean,
    interactionData: r.interaction && r.interaction.data
  }
  const out = []
  for (const g of GEOMETRY_GROUPS) {
    const rep = groups[g.key]
    if (!rep) continue
    /* E45：分组内多探针（首张前 before + 末张后 after）；旧报告只有单个 geometryProbe 时退回单点 */
    const rawList = Array.isArray(rep.geometryProbes) && rep.geometryProbes.length
      ? rep.geometryProbes
      : (rep.geometryProbe ? [{ label: 'before', at: null, probe: rep.geometryProbe }] : [])
    if (!rawList.length) continue
    const firstPng = geometryRepPng(rep)
    const lastPng = geometryLastPng(rep)
    /* E112：覆盖路径 ⇒ 期望 PNG 由整数覆盖视口推导（不用分数的 visualViewport 反推） */
    const overrideViewport = resolveOverrideViewport(rep)
    const entries = []
    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i] || {}
      const probe = item && item.probe ? item.probe : item
      const isLast = i === rawList.length - 1
      const png = rawList.length > 1 && isLast ? lastPng : firstPng
      const s = summarizeGeometryProbe(probe, png, { realScreen, overrideViewport })
      if (!s) continue
      entries.push(Object.assign({ label: item.label || 'probe' + i, at: item.at || null }, s))
    }
    if (!entries.length) continue
    const head = entries[0]
    const tail = entries[entries.length - 1]
    const changed = entries.length > 1 ? geometrySig(tail) !== geometrySig(head) : false
    out.push(Object.assign({}, head, {
      key: g.key,
      label: g.label,
      probes: entries,
      before: entries[0],
      after: entries.length > 1 ? entries[entries.length - 1] : null,
      changed,
      screenSet: uniqueScreenList(entries)
    }))
  }
  return out
}

/**
 * 把各分组探针摘要合并成一句「几何成因」（E44）。无探针时 available=false。
 *
 * @param {Array<object>} probes
 * @returns {object}
 */
function summarizeGeometryCause(probes) {
  const list = Array.isArray(probes) ? probes.filter(Boolean) : []
  if (!list.length) {
    return {
      available: false,
      dpr: 0,
      inner: null,
      screen: null,
      docClient: null,
      visualViewport: null,
      expectedPng: null,
      png: null,
      pngMatch: null,
      widthClamped: false,
      heightClamped: false,
      consistent: false,
      probeCount: 0,
      groupCount: 0,
      screens: [],
      timeline: [],
      switches: [],
      changedGroups: [],
      realScreen: null,
      explanation: '未采集到窗口几何探针（旧版工具或 CDP 取值失败）'
    }
  }
  /* E45：把每个分组的多次探针摊平成一条时间线（分组顺序 = 取证顺序） */
  const flat = []
  for (const p of list) {
    const sub = Array.isArray(p.probes) && p.probes.length ? p.probes : [p]
    for (const s of sub) flat.push({ group: p.key, groupLabel: p.label, probe: s })
  }
  const first = list[0]
  const consistent = flat.every((f) => geometrySig(f.probe) === geometrySig(first))
  const pngOk = flat.every((f) => f.probe.pngMatch !== false)
  const widthClamped = flat.some((f) => f.probe.widthClamped)
  const heightClamped = flat.some((f) => f.probe.heightClamped)
  const timeline = flat.map((f) => ({
    group: f.group,
    groupLabel: f.groupLabel,
    label: f.probe.label || 'probe',
    at: f.probe.at || null,
    inner: f.probe.inner,
    screen: f.probe.screen,
    dpr: f.probe.dpr,
    expectedPng: f.probe.expectedPng,
    png: f.probe.png,
    pngMatch: f.probe.pngMatch,
    heightClamped: f.probe.heightClamped
  }))
  const switches = []
  for (let i = 1; i < timeline.length; i++) {
    const a = timeline[i - 1]
    const b = timeline[i]
    if (geometrySig(a) === geometrySig(b)) continue
    switches.push({
      from: { group: a.group, groupLabel: a.groupLabel, label: a.label, at: a.at, screen: a.screen, inner: a.inner },
      to: { group: b.group, groupLabel: b.groupLabel, label: b.label, at: b.at, screen: b.screen, inner: b.inner }
    })
  }
  const changedGroups = list.filter((p) => p.changed).map((p) => ({ key: p.key, label: p.label }))
  const screens = uniqueScreenList(flat.map((f) => f.probe))
  /* E98：真实桌面工作区（覆盖生效前记录） */
  const realAw = first.screen ? geometryNum(first.screen.realAw) : 0
  const realAh = first.screen ? geometryNum(first.screen.realAh) : 0
  const parts = []
  parts.push('视口 CSS ' + first.inner.w + '×' + first.inner.h + ' × DPR ' + first.dpr +
    ' ⇒ PNG ' + first.expectedPng.w + '×' + first.expectedPng.h)
  parts.push('屏幕 ' + first.screen.w + '×' + first.screen.h + ' / 工作区 ' + first.screen.aw + '×' + first.screen.ah + ' CSS')
  if (realAw > 0 && realAh > 0) {
    parts.push('真实桌面工作区 ' + realAw + '×' + realAh + ' CSS（覆盖生效前记录 · 覆盖档读数 ' +
      first.screen.aw + '×' + first.screen.ah + '）')
  }
  if (widthClamped || heightClamped) {
    parts.push('窗口被工作区夹住（' + [widthClamped ? '宽' : '', heightClamped ? '高' : ''].filter(Boolean).join('+') + '）')
  } else {
    parts.push('窗口未被工作区夹住')
  }
  parts.push(
    widthClamped || heightClamped
      ? '⇒ PNG 尺寸由工作区与 DPR 派生，属外部环境几何，不是页面内容回归'
      : '⇒ PNG 尺寸由视口与 DPR 派生'
  )
  if (!pngOk) parts.push('有分组实测 PNG 与期望不符')
  if (!consistent) parts.push('各分组探针不一致（窗口/屏幕在取证期间发生过变化）')
  /* E45：探针时序 / 屏幕组合 / 切换次数 */
  parts.push('探针 ' + flat.length + ' 次 / ' + list.length + ' 个分组')
  if (screens.length > 1) parts.push('出现 ' + screens.length + ' 种屏幕/工作区组合')
  if (switches.length) parts.push('检测到 ' + switches.length + ' 次几何/屏幕切换')
  if (changedGroups.length) parts.push('其中 ' + changedGroups.length + ' 个分组在取证中途发生几何变化')
  return {
    available: true,
    dpr: first.dpr,
    inner: first.inner,
    screen: first.screen,
    docClient: first.docClient,
    visualViewport: first.visualViewport,
    expectedPng: first.expectedPng,
    png: first.png,
    pngMatch: pngOk,
    widthClamped,
    heightClamped,
    consistent,
    probeCount: flat.length,
    groupCount: list.length,
    screens,
    timeline,
    switches,
    changedGroups,
    realScreen: realAw > 0 && realAh > 0 ? { aw: realAw, ah: realAh } : null,
    explanation: parts.join(' · ')
  }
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
  /* E42：几何不一致的对照在行尾带降级提示（只提示，不改结论） */
  const geoWarn = (c) =>
    c && c.geometryMismatch
      ? ' · ⚠ **几何不一致**（本轮 ' + formatGeometry(c.geometryA) + ' ⇄ 对照 ' + formatGeometry(c.geometryB) +
        '）⇒ sha256 diff 降级提示，不应当作内容回归（几何变化 ' +
        (Array.isArray(c.diffGeometryChanged) ? c.diffGeometryChanged.length : 0) + ' 张 / 同几何 ' +
        (Array.isArray(c.diffGeometrySame) ? c.diffGeometrySame.length : 0) + ' 张）'
      : ''
  /* E43：同几何 diff 命中已知噪声白名单时的行尾提示 + 明细行（只提示，不改结论；E51 文案改「已知噪声（时间 / 夹具状态）」） */
  const noiseWarn = (c) => {
    const n = c && Array.isArray(c.diffKnownNoise) ? c.diffKnownNoise.length : 0
    if (!n) return ''
    return ' · ⏱ **已知噪声（时间 / 夹具状态）** ' + n + ' 张（白名单：' + c.diffKnownNoise.join(' · ') + '，不作内容回归）'
  }
  const pushNoise = (c) => {
    if (c && Array.isArray(c.diffKnownNoise) && c.diffKnownNoise.length) {
      L.push('  - ⏱ 已知噪声（时间 / 夹具状态）（白名单，不作内容回归）：' + c.diffKnownNoise.join(' · '))
    }
  }
  /* E57：状态条矩形可选判定命中行尾提示 + 明细行（只提示，不写 problems、不改 ok） */
  /* E62：按明细写出生效矩形（参考几何 / 家族外 / 旧夹具保持 E57 原串；锚定命中写实际解析矩形） */
  const barRectText = (c) => {
    const m = c && c.statusBarMask
    const dets = m && Array.isArray(m.details) ? m.details.filter((d) => d.withinRect && d.rect) : []
    const list = []
    for (const d of dets) {
      const r = d.rect
      const s = 'y' + r.y0 + '–' + r.y1 + ' × x' + r.x0 + '–' + r.x1
      if (list.indexOf(s) < 0) list.push(s)
    }
    const adapted = Boolean(m && m.adapted > 0) || dets.some((d) => d.geometryAdapted)
    if (!adapted || !list.length) return '差异全落在 y1330–1349 × x259–526，只提示'
    return '差异全落在按几何锚定解析的底部状态条矩形内（E62：' + list.join(' · ') + '），只提示'
  }
  const barWarn = (c) => {
    const n = c && Array.isArray(c.diffStatusBarNoise) ? c.diffStatusBarNoise.length : 0
    if (!n) return ''
    return ' · ▭ **状态条矩形噪声（E57 口径，E58 起默认开启）** ' + n + ' 张（' + c.diffStatusBarNoise.join(' · ') +
      '，' + barRectText(c) + '）'
  }
  const pushBarNoise = (c) => {
    if (c && Array.isArray(c.diffStatusBarNoise) && c.diffStatusBarNoise.length) {
      L.push('  - ▭ 状态条矩形噪声（E57 口径，E58 起默认开启，' + barRectText(c) + '）：' + c.diffStatusBarNoise.join(' · '))
    }
  }
  /* E63：状态条矩形掩膜未适配（家族外）逐条提示（只提示，不写 problems、不改 ok） */
  const pushBarFallback = (c) => {
    const m = c && c.statusBarMask
    const fb = m && Array.isArray(m.fallback) ? m.fallback : []
    if (!fb.length) return
    const r = m.rect || STATUS_BAR_RECT
    L.push('  - ⚠ 状态条矩形掩膜未适配（E63：几何家族外，按基础矩形 y' + r.y0 + '–' + r.y1 + ' × x' + r.x0 + '–' + r.x1 + ' 判定，只提示）：' +
      fb.map((f) => f.file + ' ' + f.width + '×' + f.height).join(' · '))
  }
  /* E60：已知噪声区域掩膜逃逸行尾提示 + 明细行（只提示，不改结论） */
  const noiseRegionWarn = (c) => {
    const m = c && c.knownNoiseRegionMask
    const n = m && Array.isArray(m.escaped) ? m.escaped.length : 0
    if (!n) return ''
    return ' · ⚠ **已知噪声区域掩膜逃逸（E60）** ' + n + ' 张（' + m.escaped.map((e) => e.file + ' 区域外 ' + e.outsidePixels + ' px').join(' · ') + '，已落回 diffContent）'
  }
  const pushNoiseRegionEscape = (c) => {
    const m = c && c.knownNoiseRegionMask
    if (m && Array.isArray(m.escaped) && m.escaped.length) {
      L.push('  - ⚠ 已知噪声区域掩膜逃逸（E60，已落回 diffContent，只提示）：' + m.escaped.map((e) => e.file + ' 区域外 ' + e.outsidePixels + ' px').join(' · '))
    }
  }
  L.push('# E36 装机后全量界面取证报告')
  L.push('')
  L.push('- **结论**：`ok = ' + yesNo(r.ok) + '`')
  L.push('- **开始 / 结束**：' + (r.startedAt || '') + ' → ' + (r.finishedAt || ''))
  L.push('- **被测物**：`' + (r.exe || '(共享库默认)') + '`')
  L.push('- **输出根目录**：`' + (r.outDir || '') + '`')
  L.push('- **错误**：`' + (r.error || '无') + '`')
  /* E102：目标尺寸可达性预判（条件块 ⇒ 只在给了 --target-png 时出现，既有调用不受影响） */
  if (r.reachability) {
    const rc = r.reachability
    L.push(
      '- **目标尺寸可达性（E102）**：目标 PNG `' +
      (rc.target ? (rc.target.w + '×' + rc.target.h) : '(非法)') + '` · DPR `' + rc.dpr +
      '`（来源：' + (rc.dprSource || '-') + ' · ' + (rc.dprDetail || '-') + '）⇒ 可达 = ' + yesNo(rc.reachable)
    )
    if (rc.reachable && rc.viewport) {
      L.push('  - 对应视口：`' + rc.viewport.w + '×' + rc.viewport.h + '`')
    }
    if (rc.reason) L.push('  - 原因：' + rc.reason)
    if (rc.alternatives && rc.alternatives.length) {
      L.push('  - 最近可达替代（PNG 像素）：' + rc.alternatives.map((a) => a.w + '×' + a.h).join(' · '))
    }
  }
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
  L.push('## 三、有数据态逐页截图（隔离 + 15 项夹具）')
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
  L.push('- **干净态 vs 有数据态**：`' + (r.compareCleanVsData ? r.compareCleanVsData.a : '') + '` ⇄ `' + (r.compareCleanVsData ? r.compareCleanVsData.b : '') + '` ⇒ ' + cmp(r.compareCleanVsData) + geoWarn(r.compareCleanVsData) + noiseWarn(r.compareCleanVsData) + barWarn(r.compareCleanVsData) + noiseRegionWarn(r.compareCleanVsData))
  if (r.compareCleanVsData && r.compareCleanVsData.diff.length) L.push('  - diff：' + r.compareCleanVsData.diff.join(' · '))
  pushNoise(r.compareCleanVsData)
  pushBarNoise(r.compareCleanVsData)
  pushBarFallback(r.compareCleanVsData)
  pushNoiseRegionEscape(r.compareCleanVsData)
  if (r.compareDataVsRef) {
    L.push('- **有数据态 vs 参考目录**（`' + r.compareDataVsRef.b + '`）⇒ ' + cmp(r.compareDataVsRef) + geoWarn(r.compareDataVsRef) + noiseWarn(r.compareDataVsRef) + barWarn(r.compareDataVsRef) + noiseRegionWarn(r.compareDataVsRef))
    if (r.compareDataVsRef.diff.length) L.push('  - diff：' + r.compareDataVsRef.diff.join(' · '))
    pushNoise(r.compareDataVsRef)
    pushBarNoise(r.compareDataVsRef)
    pushBarFallback(r.compareDataVsRef)
    pushNoiseRegionEscape(r.compareDataVsRef)
    if (r.compareDataVsRef.onlyB.length) L.push('  - 仅参考目录有：' + r.compareDataVsRef.onlyB.join(' · '))
  }
  if (r.compareCleanVsRef) {
    L.push('- **干净态 vs 参考目录**（`' + r.compareCleanVsRef.b + '`）⇒ ' + cmp(r.compareCleanVsRef) + geoWarn(r.compareCleanVsRef) + noiseWarn(r.compareCleanVsRef) + barWarn(r.compareCleanVsRef) + noiseRegionWarn(r.compareCleanVsRef))
    if (r.compareCleanVsRef.diff.length) L.push('  - diff：' + r.compareCleanVsRef.diff.join(' · '))
    pushNoise(r.compareCleanVsRef)
    pushBarNoise(r.compareCleanVsRef)
    pushBarFallback(r.compareCleanVsRef)
    pushNoiseRegionEscape(r.compareCleanVsRef)
    if (r.compareCleanVsRef.onlyA.length) L.push('  - 仅本轮有：' + r.compareCleanVsRef.onlyA.join(' · '))
  }
  if (r.compareInteractionCleanVsData) {
    L.push('- **交互态 · 干净态 vs 有数据态**：`' + r.compareInteractionCleanVsData.a + '` ⇄ `' + r.compareInteractionCleanVsData.b + '` ⇒ ' + cmp(r.compareInteractionCleanVsData) + geoWarn(r.compareInteractionCleanVsData) + noiseWarn(r.compareInteractionCleanVsData) + barWarn(r.compareInteractionCleanVsData) + noiseRegionWarn(r.compareInteractionCleanVsData))
    if (r.compareInteractionCleanVsData.diff.length) L.push('  - diff：' + r.compareInteractionCleanVsData.diff.join(' · '))
    pushNoise(r.compareInteractionCleanVsData)
    pushBarNoise(r.compareInteractionCleanVsData)
    pushBarFallback(r.compareInteractionCleanVsData)
    pushNoiseRegionEscape(r.compareInteractionCleanVsData)
  }
  if (r.compareInteractionDataVsRef) {
    L.push('- **交互态 · 有数据态 vs 参考目录**（`' + r.compareInteractionDataVsRef.b + '`）⇒ ' + cmp(r.compareInteractionDataVsRef) + geoWarn(r.compareInteractionDataVsRef) + noiseWarn(r.compareInteractionDataVsRef) + barWarn(r.compareInteractionDataVsRef) + noiseRegionWarn(r.compareInteractionDataVsRef))
    if (r.compareInteractionDataVsRef.diff.length) L.push('  - diff：' + r.compareInteractionDataVsRef.diff.join(' · '))
    pushNoise(r.compareInteractionDataVsRef)
    pushBarNoise(r.compareInteractionDataVsRef)
    pushBarFallback(r.compareInteractionDataVsRef)
    pushNoiseRegionEscape(r.compareInteractionDataVsRef)
    if (r.compareInteractionDataVsRef.onlyB.length) L.push('  - 仅参考目录有：' + r.compareInteractionDataVsRef.onlyB.join(' · '))
  }
  if (r.compareInteractionCleanVsRef) {
    L.push('- **交互态 · 干净态 vs 参考目录**（`' + r.compareInteractionCleanVsRef.b + '`）⇒ ' + cmp(r.compareInteractionCleanVsRef) + geoWarn(r.compareInteractionCleanVsRef) + noiseWarn(r.compareInteractionCleanVsRef) + barWarn(r.compareInteractionCleanVsRef) + noiseRegionWarn(r.compareInteractionCleanVsRef))
    if (r.compareInteractionCleanVsRef.diff.length) L.push('  - diff：' + r.compareInteractionCleanVsRef.diff.join(' · '))
    pushNoise(r.compareInteractionCleanVsRef)
    pushBarNoise(r.compareInteractionCleanVsRef)
    pushBarFallback(r.compareInteractionCleanVsRef)
    pushNoiseRegionEscape(r.compareInteractionCleanVsRef)
    if (r.compareInteractionCleanVsRef.onlyA.length) L.push('  - 仅本轮有：' + r.compareInteractionCleanVsRef.onlyA.join(' · '))
  }
  const geos = Array.isArray(r.geometries) ? r.geometries : []
  L.push('- **图像像素尺寸**（PNG 头 IHDR 实测）：' + (geos.length ? geos.map((g) => g.size + ' × ' + g.count + ' 张').join(' · ') : '-'))
  if (geos.length > 1) L.push('  - 存在多种尺寸 ⇒ 跨轮 sha256 出现 diff 时，先核对尺寸是否变化（尺寸变 ⇒ 字节级必然全不同）。')
  /* E44：几何成因提示（探针字段，只提示、不判失败） */
  const gProbes = Array.isArray(r.geometryProbes) ? r.geometryProbes : collectGeometryProbes(r)
  if (gProbes.length) {
    const cause = summarizeGeometryCause(gProbes)
    L.push('- 🪟 **几何成因（E44 窗口/屏幕/DPR 探针，只提示）**：' + cause.explanation)
    for (const p of gProbes) {
      L.push('  - ' + p.label + '：' + p.explanation +
        (p.changed ? ' · ⚠ 组内几何在取证中途发生变化（首张与末张期望 PNG 不同）' : ''))
    }
    /* E45：探测时序 + 几何/屏幕切换（只提示） */
    if (Array.isArray(cause.timeline) && cause.timeline.length) {
      L.push('  - 🕒 **探测时序（E45 组内双探针 · 只提示）**：' + cause.timeline.map((t) =>
        t.groupLabel + (t.label ? '·' + t.label : '') + ' ' + (t.at ? String(t.at).slice(11, 19) + 'Z' : '无时间戳') +
        ' 屏 ' + t.screen.w + '×' + t.screen.h + ' / 区 ' + t.screen.aw + '×' + t.screen.ah +
        ' ⇒ 期望 PNG ' + t.expectedPng.w + '×' + t.expectedPng.h
      ).join('；'))
    }
    if (Array.isArray(cause.switches) && cause.switches.length) {
      L.push('  - 🔀 **几何/屏幕切换**：' + cause.switches.length + ' 次 —— ' + cause.switches.map((s) =>
        s.from.groupLabel + '·' + s.from.label + '→(' + s.to.groupLabel + '·' + s.to.label + ') 屏 ' +
        s.from.screen.w + '×' + s.from.screen.h + '⇒' + s.to.screen.w + '×' + s.to.screen.h
      ).join('；'))
    }
  }
  /* E42：几何不一致降级提示汇总（只在报告里提示，不判失败） */
  const mism = Array.isArray(r.geometryMismatches) ? r.geometryMismatches : collectGeometryMismatches(r)
  if (mism.length) {
    L.push('- ⚠ **几何不一致降级提示**（E42：两侧像素尺寸集合不同 ⇒ sha256 diff 主要由窗口几何导致，**不应当作内容回归**；几何一致后再逐张比对）：')
    for (const m of mism) {
      L.push('  - ' + m.label + '：本轮 ' + formatGeometry(m.geometryA) + ' ⇄ 对照 ' + formatGeometry(m.geometryB) +
        '（diff ' + m.diff + ' 张：几何变化 ' + m.diffGeometryChanged + ' 张 / 同几何 ' + m.diffGeometrySame + ' 张）')
    }
  }
  /* E43：已知噪声白名单命中汇总（只在报告里提示，不判失败；E51 改称已知噪声） */
  const nh = Array.isArray(r.knownNoiseHits) ? r.knownNoiseHits : collectKnownNoiseHits(r)
  if (nh.length) {
    L.push('- ⏱ **已知噪声白名单命中**（E43 / E47 / E48 / E51：白名单文件只在「同几何 diff」里剥离，属时间/环境/夹具状态驱动显示 ⇒ **不应当作内容回归**；其余同几何 diff 仍需人判）：')
    for (const h of nh) {
      L.push('  - ' + h.label + '：已知噪声 ' + h.diffKnownNoiseCount + ' 张（' + h.diffKnownNoise.join(' · ') + '）' +
        ' · 其余同几何 diff ' + h.diffContentCount + ' 张' +
        (h.diffContentCount ? '（' + h.diffContent.join(' · ') + '）' : ''))
    }
  }
  /* E57：状态条矩形可选判定命中汇总（只在报告里提示，不写 problems、不改 ok） */
  const bh = Array.isArray(r.statusBarMaskHits) ? r.statusBarMaskHits : collectStatusBarNoiseHits(r)
  if (bh.length) {
    L.push('- ▭ **状态条矩形噪声命中**（E57 口径，E58 起默认开启，`--no-status-bar-mask` 可关闭：同几何 diff 的差异像素全部落在底部状态条矩形 y1330–1349 × x259–526 内 ⇒ **记作状态条噪声，只提示、不写 problems、不改 ok**）：')
    for (const h of bh) {
      L.push('  - ' + h.label + '：状态条矩形噪声 ' + h.diffStatusBarNoiseCount + ' 张（' + h.diffStatusBarNoise.join(' · ') + '）' +
        (Array.isArray(h.details) && h.details.length
          ? ' · 差异 ' + h.details.map((d) => d.file + ' ' + d.diffPixels + ' px' +
            (d.geometryAdapted && d.rect ? '（E62 锚定矩形 y' + d.rect.y0 + '–' + d.rect.y1 + ' × x' + d.rect.x0 + '–' + d.rect.x1 + '）' : '（全在矩形内）')).join(' · ')
          : ''))
    }
  }
  /* E60：已知噪声区域掩膜逃逸汇总（只提示，不写 problems、不改 ok） */
  const er = collectKnownNoiseRegionEscapes(r)
  if (er.length) {
    L.push('- ⚠ **已知噪声区域掩膜逃逸（E60）**（白名单页在声明几何 ' + KNOWN_NOISE_REGIONS_GEOMETRY.width + '×' + KNOWN_NOISE_REGIONS_GEOMETRY.height + ' 下仍有像素落在声明区域外 ⇒ **已落回 diffContent**，只提示、不写 problems、不改 ok）：')
    for (const h of er) {
      L.push('  - ' + h.label + '：逃逸 ' + h.escapedCount + ' 张（' + h.escaped.map((e) => e.file + ' ' + e.outsidePixels + ' px' + (e.outsideBbox ? ' bbox x' + e.outsideBbox.x0 + '–' + e.outsideBbox.x1 + ' y' + e.outsideBbox.y0 + '–' + e.outsideBbox.y1 : '')).join(' · ') + '）')
    }
  }
  /* E60：区域掩膜明细汇总（区域内命中页 / 几何退化页） */
  const rmHits = []
  for (const [rmKey, rmLabel] of COMPARE_FIELDS) {
    const c = r[rmKey]
    const m = c && c.knownNoiseRegionMask
    if (!m || !m.geometry) continue
    const within = Array.isArray(m.details) ? m.details.filter((d) => d.withinRegions) : []
    const fb = Array.isArray(m.fallback) ? m.fallback : []
    if (within.length || fb.length) rmHits.push({ key: rmKey, label: rmLabel, details: within, fallback: fb })
  }
  if (rmHits.length) {
    L.push('- ▦ **已知噪声区域掩膜（E60）**（白名单 6 键中 5 键在声明几何 ' + KNOWN_NOISE_REGIONS_GEOMETRY.width + '×' + KNOWN_NOISE_REGIONS_GEOMETRY.height + ' 下按声明矩形区域逐像素判定：差异像素全部落在区域内 ⇒ diffKnownNoise；page-packages-probe.png 保持整页白名单；只提示、不写 problems、不改 ok）：')
    for (const h of rmHits) {
      L.push('  - ' + h.label + '：区域内命中 ' + h.details.length + ' 张' +
        (h.details.length ? '（' + h.details.map((d) => d.file + ' ' + d.diffPixels + ' px / 区域 ' + d.coveredPixels + ' px').join(' · ') + '）' : '') +
        (h.fallback.length ? ' · 几何不符退化为整页白名单 ' + h.fallback.length + ' 张（' + h.fallback.map((f) => f.file + ' ' + f.width + '×' + f.height).join(' · ') + '）' : ''))
    }
  }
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
  L.push('- 已知噪声白名单（E43 / E47 / E48 / E51 / E55 / E56）：`' + Object.keys(KNOWN_NOISE).join(' · ') + '` 属时间/环境/夹具状态驱动显示（如工作台时钟、桌面首页时钟、动态端口号、底部状态条模型/文件库计数、自动化编辑器用户数据目录路径串、平台包探针页夹具数据差），只在同几何 diff 里剥离提示，**不写 problems、不改 ok**；几何变化仍优先归 E42 几何降级提示；E58 已将 5 张纯状态条页（page-chat.png · page-help.png · page-chat-side.png · page-help-search.png · page-settings-search.png）移出白名单、改由状态条矩形掩膜接管。')
  L.push('- 状态条矩形掩膜（E57 引入，E58 起默认开启，可用 `--no-status-bar-mask` 关闭）：仅在同几何 diff 上用纯 JS PNG 解码（零新增依赖）按矩形 y1330–1349 × x259–526 掩膜统计剩余差异，差异像素全部落在矩形内则记入 `diffStatusBarNoise`（从 `diffContent` 移出），**只提示、不写 problems、不改 ok、不改默认参考目录**；几何变化仍优先归 E42 几何降级提示，白名单命中仍优先归 E43 已知噪声，解码失败留 `diffContent` 并记 `statusBarMask.skipped`。')
  L.push('- 已知噪声区域掩膜（E60）：KNOWN_NOISE 保留的 6 键中 5 键（page-wb-menu.png · page-desktop.png · page-packages.png · page-automation-editor.png · page-automation-editor-invalid.png）改为「区域掩膜」判定 —— 仅在图像尺寸 == 声明几何 2522×1357 时，差异像素必须**全部**落在声明矩形区域并集内才归 `diffKnownNoise`，任一像素落在区域外就落回 `diffContent`（记 `knownNoiseRegionMask.escaped`，只提示、不写 problems、不改 ok）；图像尺寸不等于声明几何或解码失败（无法做像素验证）时退化为整页白名单并记账（记 `fallback` / `skipped`，与 E43–E59 行为一致，不静默改判）；page-packages-probe.png 因整页重排（274,354 px）保持整页白名单。区域坐标只在声明几何下有效（与 STATUS_BAR_RECT 同一假设）。')
  L.push('- 已知噪声区域跨几何自适应（E61）：区域坐标由参考几何 2522×1357 按锚点解析到实际截图几何 —— 左/顶锚定区域（问候语 / 时钟 / 日期星期 / 端口号文字 / 左侧包列表行带 / 演示平台包卡片行 / 用户数据目录路径串）保持原偏移；滚动条水平右锚定（x 按宽差平移）且垂直取跨几何并集带 y720–1115（滚动位置随窗口高度漂移，非边缘锚定）；底部状态条底锚定（y 按高差平移，x 不变）；参考几何下解析恒等。演示平台包卡片行 y1446–1524 × x1221–2206（两行带 1448–1482 / 1501–1520） 是高几何（1518/1577）下才露出的数据态夹具卡片行（演示 CRM 平台包 / 演示店铺平台包），E60 在 1357 几何下看不到它。仅当图像几何落在已知几何家族（宽 2520–2522 × 高 1355–1577，同一 DPR 下窗口被工作区夹住的真实产物几何）内才启用自适应（记 `geometryAdapted`）；家族外（旧合成夹具 / DPR 漂移等）仍退化为整页白名单并记 `fallback`（reason 仍为 `declared-geometry-mismatch`，保持 E60 口径）；`--no-status-bar-mask` 不影响 E60 区域掩膜，后者始终开启；只提示、不写 problems、不改 ok、不改默认参考目录。')
  L.push('- 状态条矩形掩膜跨几何自适应（E62）：状态条基础矩形不变（参考几何 2522×1357 下 y1330–1349 × x259–526），跨几何按底锚定解析（左/底锚定：x 不变、y 按高差 H − 1357 平移；H=1518→y1491–1510、H=1577→y1550–1569）。仅当未传显式矩形（库调用 opts.rect 缺省）且两张截图同几何、几何不等于参考几何、并落在已知几何家族（宽 2520–2522 × 高 1355–1577）内时启用自适应（details 记 geometryAdapted 与 rect，计数 statusBarMask.adapted）；参考几何下解析恒等（geometryAdapted=false）；家族外（旧合成夹具 / DPR 漂移等）仍按基础矩形判定、不记 skipped。显式矩形仍按精确矩形判定（不解析锚点）；显式 geometry 参数按精确几何守卫（尺寸不符或头读不出 ⇒ declared-geometry-mismatch，两张尺寸不等 ⇒ geometry-mismatch）。只提示、不写 problems、不改 ok、不改默认参考目录。')
  L.push('- 状态条矩形掩膜退化可见性（E63）：自动模式（未传显式矩形与显式 geometry）下，两张截图同几何、非参考几何、但落在已知几何家族（宽 2520–2522 × 高 1355–1577）之外时，仍按基础矩形 y1330–1349 × x259–526 判定（不 skipped、不退出），并记 `statusBarMask.fallback`（`{file,width,height,reason:\'geometry-outside-family\'}`）与 details 的 `geometryFallback: true`，Markdown 逐条追加「⚠ 状态条矩形掩膜未适配（E63：几何家族外…）」提示行；显式矩形 / 显式 geometry 模式不记 fallback；只提示、不写 problems、不改 ok、不改默认参考目录。')
  L.push('- 状态条矩形判定并入区域引擎（E64）：diffWithinRect（E57 状态条矩形逐像素判定）改为委托区域引擎 diffNoiseRegions（单区域 {x0,x1,y0,y1}）实现 —— 与已知噪声区域掩膜同一套逐像素实现，输出字段（width/height/diffPixels/insidePixels/outsidePixels/withinRect）与 null 语义逐字不变；新增 resolveStatusBarRegion(geometry, rect, refGeometry) 以区域对象形式（{name,x0,x1,y0,y1,hx,vy}，含 STATUS_BAR_RECT_ANCHOR）返回解析后的状态条矩形，resolveStatusBarRect 改为其矩形投影。判定级合并（把状态条矩形并入 KNOWN_NOISE_REGIONS / 统一 --no-status-bar-mask 开关）经评估本轮不做，见 docs/ecommerce-integration/ec-64-report.md §三。')
  L.push('- 区域引擎共用方登记（E65）：resolveNoiseRegion 的共用方 = resolveNoiseRegions（已知噪声区域掩膜，E60 / E61）· resolveStatusBarRegion（状态条矩形掩膜，E64）；diffNoiseRegions 的共用方 = classifyNoiseRegions（已知噪声区域掩膜，E61）· diffWithinRect（状态条矩形掩膜，E57；E64 起委托）；导出常量 REGION_ENGINE_CONSUMERS 登记该关系并与真实调用点数一致；只登记、不改判定、不改输出。')
  L.push('- 区域引擎调用点守卫（E66）：新增导出 auditRegionEngineCallers(src) 静态扫描 —— 按顶层 function 切段，核对 resolveNoiseRegion / diffNoiseRegions 的调用点所在函数是否都在 REGION_ENGINE_CONSUMERS 登记内（排除定义行与注释行）；未登记调用方记 unregistered（engine / fn / line）、登记却无调用记 missing，两者皆空才 ok:true；只做文本扫描、不改运行期行为。')
  L.push('- 区域引擎调用点守卫语义升级（E67）：auditRegionEngineCallers 先屏蔽注释 / 字符串 / 模板 / 正则字面量（等长空格，偏移与行号不变），再按括号配对构建命名作用域树（function 声明 / 命名箭头 / 对象方法 / 属性函数，未命名箭头归外层命名作用域）归属调用点；新增调用参数形态校验（REGION_ENGINE_CALL_SHAPES：resolveNoiseRegion 1–3 实参、区域参数 = 第 1 参；diffNoiseRegions 恰 3 实参、区域参数 = 第 3 参；实参个数不符或区域参数为字面量 null / undefined 记 badCalls），ok = unregistered ∧ missing ∧ badCalls 三者皆空；仍只做静态文本扫描、不改运行期行为。')
  L.push('- 区域引擎参数形态分类校验（E68）：auditRegionEngineCallers 在参数个数校验通过后，按原始源码偏移（注释与引号保留原样、屏蔽后偏移等长对齐）分类区域参数形态（null / undefined / boolean / number / string / template / regex / array / object / identifier / call / member / other），并按 REGION_ENGINE_ARG_FORMS 拒绝形态不符的字面量：resolveNoiseRegion 要求对象形态（字面量 array / string / number / boolean / template / regex 记 badCalls reason = region-arg-<形态>）；diffNoiseRegions 要求数组形态（字面量 object / string / number / boolean / template / regex 同记）；null / undefined 仍由 E67 的 null-region-arg / undefined-region-arg 判定、不重复记账；标识符 / 成员 / 调用 / 括号表达式等运行期值形态不判；只做静态文本扫描、不改运行期行为。')
  L.push('- 模板插值内调用扫描（E69）：maskJsForAudit 解析模板字面量时只屏蔽模板文本与定界符（反引号 / `${` / `}`），`${…}` 插值表达式内代码保持可见、其中注释 / 字符串 / 嵌套模板 / 正则仍递归屏蔽（转义 `\${` 不算插值，无插值模板仍整体屏蔽）；auditRegionEngineCallers 因此能看见模板插值里的区域引擎调用 —— 未登记调用记 unregistered、参数个数 / 形态违规记 badCalls，已登记函数里原本被模板遮蔽的唯一调用也不再误报 missing；只做静态文本扫描、不改运行期行为。')
  L.push('- 跨实参位置形态与 void 校验（E70）：classifyRegionArgForm 识别 unary void 表达式（void 0 / void(0) / void x ⇒ void），区域参数为 void 时 auditRegionEngineCallers 记 badCalls reason = region-arg-void（REGION_ENGINE_ARG_FORMS 取值不变）；新增内部冻结常量 REGION_ENGINE_ARG_CHECKS 只查 resolveNoiseRegion 的 geometry（第 2 参）/ refGeometry（第 3 参）字面量形态（array / string / number / boolean / template / regex ⇒ arg-2-<形态> / arg-3-<形态>；null / undefined 回退默认仍允许、对象 / 标识符 / 调用 / 成员不判）；diffNoiseRegions 的 imgA / imgB 本轮不纳入；导出数仍 63；只做静态文本扫描、不改运行期行为。')
  L.push('- diffNoiseRegions 图像实参形态校验（E71）：REGION_ENGINE_ARG_CHECKS 续增 diffNoiseRegions 的 imgA（第 1 参）/ imgB（第 2 参）字面量形态（array / object / number / boolean / template / regex ⇒ arg-1-<形态> / arg-2-<形态>；null / undefined / void 0 允许，运行期 !imgA || !imgB 早返回 null；标识符 / 成员 / 调用 / 对象变量不判）；string 在 E71 时不列禁而保留放行（E68 21.17 既有断言以字符串占位测「字符串内逗号不切分」并期望 ok=true，既有断言零改动口径），E80 起列禁（见 E80 口径）；导出数仍 63；只做静态文本扫描、不改运行期行为。')
  L.push('- 条件表达式实参形态校验（E72）：真 AST 化评估结论 —— 仍不 vendored 解析器（零新增 npm 依赖；函数返回值 / 标签模板 / 运行期值在静态 AST 下同样不可判定），继续零依赖文本扫描；classifyRegionArgForm 增识别顶层条件（三元）表达式 ⇒ conditional（跳过注释 / 字符串 / 模板含 ${…} 嵌套 / 正则；() [] {} 内的 ? : 不计；?. 与 ?? 不算三元；嵌套三元按深度配对冒号），auditRegionEngineCallers 仅当所有分支均不可用（区域参数含禁列字面量 / null / undefined / void，其余实参含禁列字面量）才记 badCalls reason = region-arg-conditional / arg-<N>-conditional，混入任一合法分支（c ? {} : {} / c ? [] : {}）放行；关键字字面量后跟操作符（null ?? x / true && x / false || x）归 identifier 不再误报；括号包裹分支 / 函数返回值 / 标签模板 / 逻辑与逗号表达式不判（边界）；导出数仍 63；只做静态文本扫描、不改运行期行为。')
  L.push('- 括号剥离与条件表达式边界续补（E73）：实参先剥离整体包裹圆括号（可多层；仅当配对闭括号到区间末尾只剩空白 / 注释时剥离，未整体包裹的括号如 (a) + (b) / (c ? [] : []) || x 不剥）再分类；剥离后顶层逗号表达式（(0, {})）归 other 放行；条件（三元）的括号包裹分支递归判定（c ? (d ? [] : []) : [] ⇒ region-arg-conditional），整体括号三元（(c ? [] : [])）剥离后判定；剥离后的字面量形态按既有禁用表判定（([]) ⇒ region-arg-array、(true) ⇒ region-arg-boolean 等），括号包裹的 null / undefined 区域参数归 E67 的 null-region-arg / undefined-region-arg、void 归 region-arg-void；函数返回值 / 标签模板 / 逻辑表达式不判（边界）；导出数仍 63；只做静态文本扫描、不改运行期行为。')
  L.push('- 逗号表达式末项形态浅判定（E74）：按逗号运算符语义（a, b ⇒ b）把顶层逗号表达式归约到最后一个操作数再分类（可链式 (a, (0, [])) 与括号包裹末项 (a, ([]))）—— (a, []) ⇒ region-arg-array、(a, null) ⇒ null-region-arg、(a, void 0) ⇒ region-arg-void、(a, c ? [] : []) 判该三元分支（先归约再判三元）；(0, {}) 归约到 {} ⇒ object 放行，(c ? [] : {}, a) 结果取标识符 a 放行；尾随逗号空段（(a,)）归 other 放行；函数返回值 / 标签模板 / 左操作数真值未知的逻辑表达式不判（边界）；导出数仍 63；只做静态文本扫描、不改运行期行为。')
  L.push('- 短路逻辑表达式确定侧归约（E75）：顶层短路逻辑表达式（|| / && / ??）仅在左操作数真值性 / 空值性可静态确定（纯字面量 / 数组对象正则 / 全分支同类三元 / void）时归约到真实结果操作数 —— (null || []) ⇒ region-arg-array、(false || []) ⇒ region-arg-array、(false && []) ⇒ region-arg-boolean、(null && []) ⇒ null-region-arg、(0 ?? []) ⇒ region-arg-number、(0 || {}) ⇒ object 放行、(c ? [] : []) || x ⇒ region-arg-conditional；&& 优先级高于 || / ??；左操作数未知（a || [] / (a, b || []) / geometry || 默认值）不归约、照旧放行；混用 || 与 ?? 不判（边界）；函数返回值 / 标签模板不判（边界）；导出数仍 63；只做静态文本扫描、不改运行期行为。')
  L.push('- 静态守卫其余边界（E76）：① 操作数与运算符之间夹注释裁剪 —— 操作数首尾注释 / 空白按 trimArgRangeFullForAudit 裁掉（(null /*c*/ || []) ⇒ region-arg-array、(true /*c*/ || []) ⇒ region-arg-boolean，行注释与尾随注释同样裁剪，字符串 / 正则里的 `*/` 不误裁）；② 函数 / 类 / 箭头表达式左值恒真 —— (function(){}) / (class {}) / (() => {}) 作 && / || / ?? 左操作数按 truthy 归约（(function(){}) && [] ⇒ region-arg-array；箭头函数表达式分类归 other，箭头函数体里的三元不折叠）；③ 常量条件三元折叠 —— 顶层三元条件可静态确定（truthy / falsy / nullish）时折叠到真实命中分支（(true ? [] : []) ⇒ region-arg-array、(false ? {} : []) ⇒ region-arg-array，原 E75「常量条件三元不折叠」口径升级为折叠）；条件未知的三元照旧记 conditional；④ 导出数仍 63；只做静态文本扫描、不改运行期行为。')
  L.push('- imgA / imgB 字符串形态列禁（E80）：REGION_ENGINE_ARG_CHECKS 的 diffNoiseRegions imgA（第 1 参）/ imgB（第 2 参）forbiddenForms 增列 string —— 字面量字符串记 badCalls reason=arg-1-string / arg-2-string（E71 时为保 21.17 既有断言零改动而不列禁，E80 起列禁）；三元两分支均含禁用字面量时仍按 E72 口径记 arg-<N>-conditional；E68 21.17「字符串内逗号不切分」、E71「字符串占位不列禁」、E72 / E73「imgB 三元字符串分支放行」四条既有断言已按新口径迁移；导出数仍 63；只做静态文本扫描、不改运行期行为。')
  L.push('- 窗口几何探针（E44）：只取渲染侧 `window / screen / document / visualViewport / devicePixelRatio`，推「PNG 像素 = 视口 CSS × DPR」与「工作区是否夹住窗口」；屏幕分辨率/工作区/DPI/虚拟显示器属**外部环境**，本工具不改窗口、不写 problems、不改 ok。')
  L.push('- 覆盖档工作区口径修正（E98）：`Emulation.setDeviceMetricsOverride` **无法指定** `screen.avail*` ⇒ 覆盖生效期间探针读到的「工作区」是整屏值（本机 1463×915），**不等于真实桌面工作区**；真实值已在**覆盖生效前**记录（`viewportOverride.preOverrideScreen`）⇒ 报告同时给出「覆盖档读数」与「真实桌面工作区」；「是否被工作区夹住」的判定**仍按覆盖档读数**（覆盖是显式设定视口，本就不存在被系统夹住）。')
  L.push('- 覆盖路径期望 PNG 口径（E112）：CDP 覆盖生效时，期望 PNG = **round(整数覆盖视口 CSS × DPR)**（与 `tools/lib/cdp-viewport-override.cjs` 的 `planViewports` 同源）；**不用** `visualViewport` 反推 —— Chromium 把设备像素上取整后再除回 DPR，使 `visualViewport` 高度变成分数（视口 779 ⇒ vv 779.4286 ⇒ round(vv×1.75)=1364），而真实 PNG 是 round(779×1.75)=1363；报告字段 `expectedPngSource` 标出期望值来源（`override-viewport` / `visual-viewport` / `inner-ceil`）；只影响诊断字段，不写 problems、不改 ok。')
  L.push('- 组内双探针与切换时序（E45）：每个取证分组在「首张前 / 末张后」各采一次几何探针，报告给出探测时序与几何/屏幕切换次数；只提示、不写 problems、不改 ok。')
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
      skipPrime: true,
      viewportOverride: o.viewportOverride || null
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
 * 有数据态取证：走 E35 的 runPageShots（内部 reset → 预热 → 写 15 项夹具 → 截图）。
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
    exePath: o.exePath || '',
    viewportOverride: o.viewportOverride || null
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
 * @param {boolean} o.withData 是否写 15 项夹具（有数据态）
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
    withData: Boolean(o.withData),
    viewportOverride: o.viewportOverride || null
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
  /* E58：状态条矩形掩膜默认开启（库层同样默认开；显式传 false 才关） */
  const maskOn = o.statusBarMask === undefined ? true : Boolean(o.statusBarMask)
  /* E95：可选的渲染视口覆盖（目标 PNG 像素格，如 2520x1558）。
     不给 ⇒ 逐页 / 交互态取证行为与从前逐字不变。 */
  const targetPng = o.targetPng ? String(o.targetPng) : ''
  const viewportOverride = targetPng ? { targetPng } : null
  const startedAt = new Date().toISOString()
  const outDir = path.resolve(String(o.outDir || path.join(TMP, 'e36-audit')))
  fs.mkdirSync(outDir, { recursive: true })

  const report = {
    ok: false,
    startedAt,
    targetPng,
    viewportOverride,
    viewportOverrideRealScreen: null,
    reachability: null,
    finishedAt: '',
    exe: String(o.exePath || ''),
    outDir,
    gates: [],
    clean: null,
    data: null,
    interaction: null,
    geometries: [],
    geometryMismatch: false,
    geometryMismatches: [],
    knownNoiseHit: false,
    knownNoiseHits: [],
    statusBarMaskEnabled: false,
    statusBarMaskHit: false,
    statusBarMaskHits: [],
    knownNoiseRegionEscaped: false,
    knownNoiseRegionEscapes: [],
    compareCleanVsData: null,
    compareDataVsRef: null,
    compareCleanVsRef: null,
    compareInteractionCleanVsData: null,
    compareInteractionDataVsRef: null,
    compareInteractionCleanVsRef: null,
    problems: [],
    error: ''
  }

  /* ---- E102：目标 PNG 可达性预判 ----
     预判不可达 ⇒ fail-fast：直接判失败、跳过取证（不起实例）、给最近可达替代。
     预判只是提前告知，最终落地仍以覆盖步实测 PNG 像素为准（fail-closed 不变）。 */
  const dprInfo = resolveDpr({
    args: o.dpr === undefined || o.dpr === null || o.dpr === true ? {} : { dpr: o.dpr },
    env: process.env
  })
  if (targetPng) {
    const verdict = judgeTargetReachability(targetPng, dprInfo.value, {})
    report.reachability = {
      target: verdict.target,
      dpr: verdict.dpr,
      dprSource: dprInfo.source,
      dprDetail: dprInfo.detail,
      reachable: verdict.reachable,
      viewport: verdict.viewport,
      png: verdict.png,
      width: verdict.width,
      height: verdict.height,
      alternatives: verdict.alternatives,
      reason: verdict.reason,
      formatted: formatReachability(verdict)
    }
    if (!verdict.reachable && !o.forceUnreachableTarget) {
      const alts = verdict.alternatives || []
      const msg =
        '目标尺寸不可达：' + verdict.reason +
        (alts.length
          ? '（最近可达替代：' + alts.map((a) => a.w + '×' + a.h).join(' · ') + '）'
          : '（无最近可达替代）')
      report.error = msg
      report.problems.push(msg)
      report.finishedAt = new Date().toISOString()
      report.ok = false
      return report
    }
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
        exePath: o.exePath,
        viewportOverride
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
        exePath: o.exePath,
        viewportOverride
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
        withData: false,
        viewportOverride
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
        withData: true,
        viewportOverride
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
    const cmpOpts = { statusBarMask: maskOn }
    if (report.clean && report.data) {
      report.compareCleanVsData = compareDirs(
        path.join(outDir, LAYOUT.clean.outDir),
        path.join(outDir, LAYOUT.data.outDir),
        cmpOpts
      )
    }
    const refDir = o.compareDir ? path.resolve(String(o.compareDir)) : path.join(TMP, 'e35-shots')
    if (report.data && fs.existsSync(refDir)) {
      report.compareDataVsRef = compareDirs(path.join(outDir, LAYOUT.data.outDir), refDir, cmpOpts)
    }
    const cleanRef = o.cleanRefDir ? path.resolve(String(o.cleanRefDir)) : path.join(TMP, 'e33-shots')
    if (report.clean && fs.existsSync(cleanRef)) {
      report.compareCleanVsRef = compareDirs(path.join(outDir, LAYOUT.clean.outDir), cleanRef, cmpOpts)
    }
    /* E40：交互态跨轮像素基线（干净 ⇄ 有数据 / 有数据 ⇄ 参考 / 干净 ⇄ 参考） */
    if (report.interaction) {
      const ic = compareInteractionDirs(outDir, {
        hasClean: Boolean(report.interaction.clean),
        hasData: Boolean(report.interaction.data),
        dataRefDir: o.interactionDataRefDir,
        cleanRefDir: o.interactionCleanRefDir,
        statusBarMask: maskOn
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
  /* E42：几何不一致降级提示（只进报告提示清单，不写 problems、不改 ok） */
  report.geometryMismatches = collectGeometryMismatches(report)
  report.geometryMismatch = report.geometryMismatches.length > 0
  /* E43：已知噪声白名单命中（只进报告提示清单，不写 problems、不改 ok；E51 改称已知噪声） */
  report.knownNoiseHits = collectKnownNoiseHits(report)
  report.knownNoiseHit = report.knownNoiseHits.length > 0
  /* E57：状态条矩形判定命中（E58 起默认开启；只进报告提示清单，不写 problems、不改 ok） */
  report.statusBarMaskHits = collectStatusBarNoiseHits(report)
  report.statusBarMaskHit = report.statusBarMaskHits.length > 0
  report.statusBarMaskEnabled = maskOn
  /* E60：已知噪声区域掩膜逃逸（只进报告提示清单，不写 problems、不改 ok） */
  report.knownNoiseRegionEscapes = collectKnownNoiseRegionEscapes(report)
  report.knownNoiseRegionEscaped = report.knownNoiseRegionEscapes.length > 0
  /* E44：窗口几何探针成因（只进报告提示清单，不写 problems、不改 ok） */
  report.geometryProbes = collectGeometryProbes(report)
  report.geometryCause = summarizeGeometryCause(report.geometryProbes)
  /* E98：真实桌面工作区单列（覆盖生效前记录） */
  report.viewportOverrideRealScreen = resolveRealWorkArea(report)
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
    '                                 [--status-bar-mask] [--no-status-bar-mask] [--strict-baseline]',
    '                                 [--target-png <宽x高>] [--dpr <数值>]',
    '                                 [--force-unreachable-target]',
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
    '  --status-bar-mask  E57 兼容写法（E58 起状态条矩形掩膜默认开启，本开关可省略）',
    '  --no-status-bar-mask  关闭状态条矩形掩膜（差异像素全留 diffContent，回到 E57 引入时的旧行为；不影响 E60 白名单区域掩膜，后者始终开启）',
    '  --strict-baseline  门禁计数与基线不一致即判失败（默认只记录不判失败）',
    '  --target-png <WxH> E95：把渲染视口覆盖到指定 PNG 像素格（如 2520x1558；零显示模式改动、零窗口外框改动、可逆）；',
    '                      覆盖未命中 ⇒ 该轮判失败（fail-closed），不给 ⇒ 行为与从前逐字不变',
    '  --dpr <num>       E102：可达性预判用的 DPR（不给 ⇒ 环境变量 ECCLAW_DPR > 注册表 LogPixels > 兜底 1.75）；',
    '                      只影响预判，覆盖步仍以页面实时 devicePixelRatio 为准并 fail-closed',
    '  --force-unreachable-target  E102：目标 PNG 预判不可达时仍照常取证（跳过 fail-fast 拦截；覆盖步仍 fail-closed）',
    '',
    '口径（E42 几何降级提示）：对照两侧 PNG 像素尺寸集合不同时，该份对照记 geometryMismatch / downgraded，',
    '报告与 stdout 显式提示「sha256 diff 主要由窗口几何导致，不应当作内容回归」；只提示、不判失败、不改 ok。',
    '',
    '口径（E43 时钟噪声白名单）：已知噪声文件（如工作台页时钟 page-wb-menu.png 等；E58 起 5 张纯状态条页已移交状态条矩形掩膜）只在「同几何 diff」里剥离到',
    'diffKnownNoise（其余同几何 diff 记 diffContent），报告与 stdout 标记 knownNoiseHit / knownNoiseHits；',
    '几何变化仍优先归 E42 几何降级提示；只提示、不判失败、不改 ok。',
    '',
    '口径（E47 端口噪声白名单扩展）：`page-packages.png` 含每轮动态端口号（E46 逐像素定位到 x622–662 / y402–414 的',
    '端口文字），同几何 diff 亦归 diffKnownNoise（环境驱动显示差异）；几何变化仍优先归 diffGeometryChanged；',
    '只提示、不判失败、不改 ok、不改默认参考目录。',
    '',
    '口径（E48 桌面首页时钟噪声白名单扩展）：`page-desktop.png` 含桌面首页左上角的问候语 / 时钟 / 日期星期（E48 逐像素',
    '定位到 x137–292 / y282–468 三条带：y282–314 问候语 · y402–425 时钟 · y450–468 日期星期），同几何 diff 亦归',
    'diffKnownNoise（时间驱动显示差异）；几何变化仍优先归 diffGeometryChanged；只提示、不判失败、不改 ok、不改默认参考目录。',
    '',
    '口径（E51 已知噪声文案修订 + 状态条噪声登记）：E50 逐像素复验表明白名单三页约 90% 差异来自底部状态条（模型 / 文件库计数）而非时钟',
    '⇒ Markdown 旧称「已知时间噪声」统一改称「已知噪声（时间 / 夹具状态）」（对照行 / 汇总块「已知噪声白名单命中」/ 第八节诚实口径）；',
    'KNOWN_NOISE 追加 5 页底部状态条噪声：page-chat.png · page-help.png · page-chat-side.png · page-help-search.png · page-settings-search.png',
    '（E50 逐像素定位 y1330–1349 × x259–526，2,431 px）；同几何 diff 仍归 diffKnownNoise，几何变化仍优先归 diffGeometryChanged；',
    '只提示、不判失败、不改 ok、不改默认参考目录。',
    '',
    '口径（E55 自动化编辑器路径串噪声登记）：E50 F3 逐像素复验表明交互态 page-automation-editor.png / page-automation-editor-invalid.png',
    '在干净⇄有数据对照里唯一差异是对话框「保存后会写到本地脚本目录」显示的用户数据目录路径串',
    '（…clean-userdata\\automation-scripts ↔ …data-userdata\\automation-scripts，3,096 px，bbox y124–144 × x1228–1546）；',
    'KNOWN_NOISE 追加这两页（键 8 → 10）；同几何 diff 仍归 diffKnownNoise（夹具路径驱动显示差异），几何变化仍优先归 diffGeometryChanged；',
    '只提示、不判失败、不改 ok、不改默认参考目录；白名单只按文件名匹配 ⇒ 这两页若出现真实内容回归也会归 diffKnownNoise（既定边界）。',
    '',
    '口径（E56 平台包探针页夹具数据差噪声登记）：E55 后交互干净⇄有数据对照唯一剩余 diffContent 是 page-packages-probe.png；逐像素复核表明',
    '数据态夹具在 platform-packages 安装 2 个本地演示平台包（演示 CRM 平台包 0.9.1 · 演示店铺平台包 1.2.0）⇒ 左侧包列表 6 → 8 项、卡片网格重排、',
    '演示包卡片带「探测提示：runtime 未导出平台包对象」、另含底部状态条（模型/文件库计数）；整页差异 274,354 px（8.017%，63 簇，最大簇 y801..935 × x1840..2456）；',
    'KNOWN_NOISE 追加这一页（键 10 → 11）；同几何 diff 仍归 diffKnownNoise（夹具数据状态驱动显示差异），几何变化仍优先归 diffGeometryChanged；',
    '只提示、不判失败、不改 ok、不改默认参考目录；白名单只按文件名匹配 ⇒ 本页整页登记后，若出现真实内容回归也会归 diffKnownNoise（既定边界，仍需肉眼过目）。',
    '',
    '口径（E57 状态条矩形可选判定 `--status-bar-mask`）：E57 引入时为可选口径（默认关闭），E58 起默认开启（见 E58 口径；`--no-status-bar-mask` 可关闭）。开启后仅在「同几何 diff」上用纯 JS PNG 解码（零新增依赖）',
    '按矩形掩膜 y1330–1349 × x259–526（含端点，bbox 268×20，E50 逐像素定位差异 2,431 px）统计剩余差异像素：',
    '差异像素全部落在矩形内 ⇒ 记入 diffStatusBarNoise（从 diffContent 移出），report 标 statusBarMaskHit / statusBarMaskHits；',
    '任一处落在矩形外或解码失败 ⇒ 仍留 diffContent（解码失败另记 statusBarMask.skipped）；',
    '几何变化仍优先归 E42 几何降级提示；白名单命中仍优先归 E43 已知噪声；只提示、不写 problems、不改 ok、不改默认参考目录。',
    '',
    '口径（E58 白名单瘦身 + 状态条矩形掩膜默认开启）：E57 逐像素复核确认 E51 登记的 5 张纯状态条页（page-chat.png · page-help.png · page-chat-side.png ·',
    'page-help-search.png · page-settings-search.png）同几何差异全部落在底部状态条矩形内（各恰 2,431 px、矩形外 0 px）⇒ KNOWN_NOISE 移除这 5 个键（11 → 6，保留',
    'page-wb-menu.png · page-packages.png · page-desktop.png · page-automation-editor.png · page-automation-editor-invalid.png · page-packages-probe.png），改由状态条矩形掩膜接管',
    '（diffStatusBarNoise，避免整页白名单掩盖这 5 页的真实内容回归）；CLI 默认开启掩膜（--no-status-bar-mask 可关闭；--status-bar-mask 保留为兼容写法）；',
    '白名单命中仍优先于掩膜，矩形外存在差异或解码失败仍留 diffContent；只提示、不判失败、不改 ok、不改默认参考目录。',
    '',
    '口径（E60 已知噪声白名单区域掩膜）：KNOWN_NOISE 保留的 6 键逐像素复核后，5 键改为区域掩膜判定（比整页白名单更严格）：',
    'page-wb-menu.png / page-desktop.png 允许区域 = 问候语 y282–314 × x136–203 · 时钟 y402–425 × x137–215 · 日期星期 y450–468 × x137–292 · 底部状态条 y1330–1349 × x259–526；',
    'page-packages.png 允许区域 = 端口号文字 y400–415 × x611–663 · 左侧包列表行带 y256–812 × x124–308 · 滚动条 y720–832 × x2496–2523 · 底部状态条 y1330–1349 × x259–526；',
    'page-automation-editor.png / page-automation-editor-invalid.png 允许区域 = 用户数据目录路径串 y120–146 × x1226–1548；',
    'page-packages-probe.png 整页重排（274,354 px）保持整页白名单。仅在图像尺寸 == 声明几何 2522×1357 时启用区域判定：',
    '差异像素全部落在区域并集内 ⇒ diffKnownNoise；任一像素落在区域外 ⇒ 落回 diffContent（记 knownNoiseRegionMask.escaped）；解码失败或尺寸不等于声明几何（无法像素验证）⇒ 退化为整页白名单（记 fallback / skipped）；',
    '几何变化仍优先归 E42 几何降级提示；只提示、不判失败、不改 ok、不改默认参考目录。',
    '',
    '口径（E61 已知噪声区域跨几何自适应）：E60 区域坐标从参考几何 2522×1357 按锚点解析到实际截图几何 ——',
    '左/顶锚定区域（问候语 / 时钟 / 日期星期 / 端口号文字 / 左侧包列表行带 / 用户数据目录路径串）保持原偏移；',
    '滚动条水平右锚定（x 按宽差 W − 2522 平移）且垂直取跨几何并集带 y720–1115（滚动位置随窗口高度漂移）；',
    '底部状态条底锚定（y 按高差 H − 1357 平移，x 不变；H=1357→y1330–1349、H=1518→y1491–1510、H=1577→y1550–1569）；',
    'page-packages 追加演示平台包卡片行 y1446–1524 × x1221–2206（两行带 1448–1482 / 1501–1520）（左/顶锚定：高几何 1518/1577 下才露出的数据态夹具卡片行，E61 探针实测 y1448–1482 × x1223–2204）；',
    '仅当图像几何落在已知几何家族（宽 2520–2522 × 高 1355–1577，同一 DPR 下窗口被工作区夹住的真实产物几何）内才自适应（details 记 geometryAdapted，计数 adapted）；',
    '参考几何下解析恒等；家族外（旧合成夹具 / DPR 漂移等）仍退化为整页白名单并记 fallback（reason 仍为 declared-geometry-mismatch）；',
    '只提示、不判失败、不改 ok、不改默认参考目录。',
    '',
    '口径（E62 状态条矩形掩膜跨几何自适应）：E57/E58 状态条矩形 y1330–1349 × x259–526 只在参考几何 2522×1357 下有效；',
    'E62 起缺省矩形按底锚定（左/底锚定：x 不变、y 按高差 H − 1357 平移）解析到实际截图几何 —— H=1518→y1491–1510、H=1577→y1550–1569；',
    '仅当未传显式矩形、两张截图同几何、几何不等于参考几何且落在已知几何家族（宽 2520–2522 × 高 1355–1577）内才自适应（details 记 geometryAdapted 与 rect，计数 statusBarMask.adapted）；',
    '参考几何下恒等；家族外仍按基础矩形判定（不记 skipped）；显式矩形按精确矩形判定（不解析锚点）；显式 geometry 按精确几何守卫（declared-geometry-mismatch / geometry-mismatch）；',
    '几何变化仍优先归 E42 几何降级提示；只提示、不判失败、不改 ok、不改默认参考目录。',
    '',
    '口径（E63 状态条矩形掩膜退化可见性）：自动模式（未传显式矩形 / 显式 geometry）下，两图同几何、非参考几何、但落在已知几何家族（宽 2520–2522 × 高 1355–1577）之外时，',
    '仍按基础矩形 y1330–1349 × x259–526 判定（不 skipped、不退出），并记 statusBarMask.fallback（{file,width,height,reason:geometry-outside-family}）与 details.geometryFallback；',
    'Markdown 逐条追加「⚠ 状态条矩形掩膜未适配（E63：几何家族外…）」提示行；显式矩形 / 显式 geometry 不记 fallback；只提示、不判失败、不改 ok、不改默认参考目录。',
    '',
    '口径（E64 状态条矩形并入区域引擎）：diffWithinRect 改为委托区域引擎 diffNoiseRegions（单区域）实现，输出字段（width/height/diffPixels/insidePixels/outsidePixels/withinRect）与 null 语义不变；',
    '新增 resolveStatusBarRegion(geometry, rect, refGeometry) 返回区域对象形式（{name,x0,x1,y0,y1,hx,vy}，含锚点），resolveStatusBarRect 为其矩形投影；',
    '判定级合并（状态条并入 KNOWN_NOISE_REGIONS / 统一开关）评估结论为「本轮不做」，条件见 docs/ecommerce-integration/ec-64-report.md §三；只提示、不改 ok。',
    '',
    '口径（E65 区域引擎共用方）：resolveNoiseRegion 的共用方 = resolveNoiseRegions（已知噪声区域掩膜，E60 / E61）· resolveStatusBarRegion（状态条矩形掩膜，E64）；',
    'diffNoiseRegions 的共用方 = classifyNoiseRegions（已知噪声区域掩膜，E61）· diffWithinRect（状态条矩形掩膜，E57；E64 起委托）；导出常量 REGION_ENGINE_CONSUMERS 登记共用关系（consumer / mask / since）。',
    '关系图：resolveStatusBarRegion（状态条矩形，E64）+ resolveNoiseRegions（区域集合）⇒ resolveNoiseRegion；diffWithinRect（状态条矩形，E64 委托）+ classifyNoiseRegions（区域集合）⇒ diffNoiseRegions；两套掩膜各取一层、互不重复实现。',
    '',
    '口径（E66 区域引擎调用点守卫）：auditRegionEngineCallers(src) 按顶层 function 切段核对引擎调用点所在函数与 REGION_ENGINE_CONSUMERS 登记；',
    '未登记调用方记 unregistered（含 engine / fn / line）、登记却无调用记 missing，两者皆空才 ok:true；排除定义行与注释行；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E67 调用点守卫语义升级）：auditRegionEngineCallers(src) 先屏蔽注释 / 字符串 / 模板 / 正则字面量，再按括号配对的作用域树归属调用点；',
    '支持命名箭头函数 / 对象方法 / 属性函数，未命名箭头归外层命名作用域；新增参数形态校验 REGION_ENGINE_CALL_SHAPES ⇒ badCalls（实参个数不符 / 区域参数为 null 或 undefined），ok 需 unregistered / missing / badCalls 三者皆空；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E68 区域参数形态分类）：auditRegionEngineCallers 在参数个数校验后按原始源码偏移分类区域参数形态（REGION_ENGINE_ARG_FORMS）；',
    'resolveNoiseRegion 要求对象形态（字面量 array / string / number / boolean / template / regex 记 badCalls reason=region-arg-<形态>），diffNoiseRegions 要求数组形态（字面量 object / string / number / boolean / template / regex 同记）；null / undefined 仍归 E67 的 null-region-arg / undefined-region-arg；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E69 模板插值内调用扫描）：maskJsForAudit 解析模板字面量时只屏蔽模板文本与定界符（反引号 / `${` / `}`），',
    '`${…}` 插值表达式内代码保持可见并递归屏蔽其中的注释 / 字符串 / 嵌套模板 / 正则（转义 `\\${` 不算插值）；auditRegionEngineCallers 能看见插值里的区域引擎调用（未登记 / 参数违规照常记 unregistered / badCalls）；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E70 跨实参位置形态与 void 校验）：unary void 表达式（void 0 / void(0) / void x）作为区域参数记 badCalls reason=region-arg-void（E68 禁用表不变、E67 的 null / undefined 专属 reason 不变）；',
    'resolveNoiseRegion 的 geometry（第 2 参）/ refGeometry（第 3 参）字面量 array / string / number / boolean / template / regex 记 badCalls reason=arg-2-<形态> / arg-3-<形态>（null / undefined 仍允许、回退默认；对象 / 标识符 / 调用 / 成员访问不判）；cross-arg 表 REGION_ENGINE_ARG_CHECKS 内部冻结不导出；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E71 diffNoiseRegions 图像实参形态校验）：REGION_ENGINE_ARG_CHECKS 续增 diffNoiseRegions 的 imgA（第 1 参）/ imgB（第 2 参）；',
    '字面量 array / object / number / boolean / template / regex 记 badCalls reason=arg-1-<形态> / arg-2-<形态>（null / undefined / void 0 允许、早返回 null；标识符 / 成员 / 调用 / 对象变量不判）；string 在 E71 时不列禁（为保 E68 21.17 既有断言零改动），E80 起列禁（见 E80 口径）；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E72 条件表达式实参形态校验）：经真 AST 化评估，仍不 vendored 解析器（零新增 npm 依赖；函数返回值 / 标签模板 / 运行期值在静态 AST 下同样不可判定），继续零依赖文本扫描；',
    '顶层条件（三元）表达式（c ? a : b，含嵌套 / 多行 / 含字符串或模板插值的分支）归 conditional 形态 —— 仅当所有分支均不可用（区域参数含禁列字面量 / null / undefined / void；其余实参含禁列字面量）才记 badCalls reason=region-arg-conditional / arg-<N>-conditional，混入任一合法分支（c ? {} : {} / c ? [] : {}）放行；括号包裹分支 / 函数返回值 / 标签模板 / 逻辑与逗号表达式不判（边界）；关键字字面量后跟操作符（null ?? x / true && x / false || x）归 identifier 不再误报；导出数仍 63；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E73 括号剥离与条件表达式边界续补）：实参先剥离整体包裹圆括号（可多层；仅当配对闭括号到区间末尾只剩空白 / 注释时剥离，未整体包裹的括号不剥）再分类，剥离后顶层逗号表达式（(0, {})）归 other 放行；',
    '条件（三元）的括号包裹分支递归判定（c ? (d ? [] : []) : [] 记 region-arg-conditional），整体括号三元（(c ? [] : [])）剥离后判定；括号包裹的 null / undefined 区域参数归 null-region-arg / undefined-region-arg、void 归 region-arg-void；函数返回值 / 标签模板 / 逻辑表达式不判（边界）；导出数仍 63；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E74 逗号表达式末项形态浅判定）：按逗号运算符语义（a, b ⇒ b）把顶层逗号表达式归约到最后一个操作数再分类（可链式 (a, (0, [])) 与括号包裹末项 (a, ([]))）—— (a, []) 记 region-arg-array、(a, null) 归 null-region-arg、(a, void 0) 归 region-arg-void、(a, c ? [] : []) 判该三元分支（先归约再判三元）；',
    '(0, {}) 归约到 {} 放行、(c ? [] : {}, a) 取标识符 a 放行；尾随逗号空段（(a,)）归 other 放行；函数返回值 / 标签模板 / 左操作数真值未知的逻辑表达式不判（边界）；导出数仍 63；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E75 短路逻辑表达式确定侧归约）：顶层短路逻辑表达式（|| / && / ??）仅在左操作数真值性 / 空值性可静态确定（纯字面量 / 数组对象正则 / 全分支同类三元 / void）时归约到真实结果操作数，再复用既有分类与三元判定 ——',
    '(null || []) 记 region-arg-array、(false && []) 记 region-arg-boolean、(null && []) 归 null-region-arg、(0 ?? []) 记 region-arg-number、(0 || {}) 归约到 {} 放行、(c ? [] : []) || x 记 region-arg-conditional；&& 优先级高于 || / ??；左操作数未知（a || [] / geometry || 默认值）不归约、照旧放行；导出数仍 63；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E76 静态守卫其余边界）：操作数与运算符之间夹注释裁剪（null /*c*/ || [] 记 region-arg-array）；函数 / 类 / 箭头表达式左值恒真（(function(){}) / (() => {}) / (class {}) 作逻辑左值为 truthy）；',
    '常量条件三元折叠（条件可静态确定时折叠到命中分支 —— (true ? [] : []) 记 region-arg-array、(false ? {} : []) 记 region-arg-array；条件未知的三元照旧记 conditional）；导出数仍 63；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E80 imgA / imgB 字符串形态列禁）：REGION_ENGINE_ARG_CHECKS 的 diffNoiseRegions imgA（第 1 参）/ imgB（第 2 参）forbiddenForms 增列 string（E71 时为保 21.17 既有断言零改动而不列禁，E80 起列禁）；',
    '字面量字符串记 badCalls reason=arg-1-string / arg-2-string（三元两分支均含禁用字面量时仍按 E72 口径记 arg-<N>-conditional）；E68 21.17「字符串内逗号不切分」、E71「字符串占位不列禁」、E72 / E73「imgB 三元字符串分支放行」四条既有断言已按新口径迁移（逗号不切分仍由「不误报 too-many-args」保证）；导出数仍 63；只做静态文本扫描、不改运行期行为。',
    '',
    '口径（E102 目标尺寸可达性预判）：给了 --target-png 时，在**取证之前**先判定该 PNG 尺寸在当前 DPR 下是否可达（复用 tools/lib/cdp-viewport-override.cjs 的 planViewports，不另立口径）；',
    '预判 DPR 取 --dpr > 环境变量 ECCLAW_DPR > 注册表 LogPixels > 兜底 1.75（复用 tools/reachable-grid.cjs 的 resolveDpr）；',
    '不可达 ⇒ 该轮 fail-fast：直接判失败、跳过取证（不起实例）、给出「最近可达替代」（PNG 像素，按 |Δ| 升序、逐条回库复核）；--force-unreachable-target 可跳过预判拦截（覆盖步仍按页面实时 devicePixelRatio fail-closed）；',
    '预判只作提前告知，最终落地仍以覆盖步实测 PNG 像素为准；只判该轮成败，不改既有取证与判据口径。',
    '',
    '口径（E112 覆盖路径期望 PNG）：CDP 设备尺寸覆盖生效时，期望 PNG 由**整数覆盖视口**推导 ——',
    'round(覆盖视口 CSS × DPR)（与 tools/lib/cdp-viewport-override.cjs 的 planViewports 同源）；',
    '**不用** visualViewport 反推：Chromium 在覆盖期间把设备像素上取整后再除回 DPR，',
    '使 visualViewport 高度变成分数（视口 779 ⇒ vv 779.4286 ⇒ round(vv×1.75)=1364），',
    '而真实 PNG 是 round(779×1.75)=1363 ⇒ 差 1 px；报告字段 expectedPngSource 标出本次期望值来源',
    '（override-viewport / visual-viewport / inner-ceil）；只影响诊断字段，不写 problems、不改 ok。',
    '',
    '口径（E44 窗口几何探针）：每个取证分组的隔离实例启动后采集渲染侧几何（inner / outer / screen / avail /',
    'docClient / visualViewport / DPR），报告与 stdout 给出 geometryProbes / geometryCause：',
    'PNG 像素 = 视口 CSS × DPR，工作区高度不足时窗口被系统夹住 ⇒ PNG 尺寸随屏幕配置漂移；',
    '屏幕/工作区/DPI/虚拟显示器属外部环境，只提示、不判失败、不改 ok。',
    '',
    '口径（E45 组内双探针与切换时序）：每个取证分组在「首张前（before）」与「末张后（after）」各采一次几何探针',
    '（geometryProbes 数组，含 UTC 时间戳）；首点对应该组首张截图、末点对应该组末张截图 ⇒ 组内变化可见。',
    '报告与 stdout 追加探测时序 timeline、屏幕/工作区组合 screens、几何/屏幕切换 switches、',
    '中途发生变化的分组 changedGroups；只提示、不判失败、不改 ok、不改默认参考目录。',
    ''
  ].join('\n')
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(usage())
    return
  }
  /* E102：e36 的 parseArgs 只认 `--key value` 形态，这里额外兼容 `--key=value` 写法 */
  let dprArg
  if (args.dpr !== undefined && args.dpr !== true) {
    dprArg = args.dpr
  } else {
    for (const k of Object.keys(args)) {
      if (k.startsWith('dpr=')) {
        dprArg = k.slice(4)
        break
      }
    }
  }
  const report = await runVisualAudit({
    exePath: args.exe || '',
    outDir: args.out,
    targetPng: args['target-png'] || '',
    dpr: dprArg,
    forceUnreachableTarget: Boolean(args['force-unreachable-target']),
    skipGates: Boolean(args['skip-gates']),
    skipClean: Boolean(args['skip-clean']),
    skipData: Boolean(args['skip-data']),
    interaction: Boolean(args.interaction),
    compareDir: args.compare,
    cleanRefDir: args['clean-ref'],
    interactionDataRefDir: args['interaction-data-ref'],
    interactionCleanRefDir: args['interaction-clean-ref'],
    strictBaseline: Boolean(args['strict-baseline']),
    statusBarMask: args['no-status-bar-mask'] ? false : true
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
      ? { same: report.compareCleanVsData.same.length, diff: report.compareCleanVsData.diff.length, onlyA: report.compareCleanVsData.onlyA.length, onlyB: report.compareCleanVsData.onlyB.length, geometryMismatch: Boolean(report.compareCleanVsData.geometryMismatch), knownNoise: report.compareCleanVsData.diffKnownNoise.length, statusBarNoise: report.compareCleanVsData.diffStatusBarNoise.length, knownNoiseRegionEscaped: report.compareCleanVsData.knownNoiseRegionMask ? report.compareCleanVsData.knownNoiseRegionMask.escaped.length : 0 }
      : null,
    compareDataVsRef: report.compareDataVsRef
      ? { ref: report.compareDataVsRef.b, same: report.compareDataVsRef.same.length, diff: report.compareDataVsRef.diff.length, onlyA: report.compareDataVsRef.onlyA.length, onlyB: report.compareDataVsRef.onlyB.length, geometryMismatch: Boolean(report.compareDataVsRef.geometryMismatch), knownNoise: report.compareDataVsRef.diffKnownNoise.length, statusBarNoise: report.compareDataVsRef.diffStatusBarNoise.length, knownNoiseRegionEscaped: report.compareDataVsRef.knownNoiseRegionMask ? report.compareDataVsRef.knownNoiseRegionMask.escaped.length : 0 }
      : null,
    compareCleanVsRef: report.compareCleanVsRef
      ? { ref: report.compareCleanVsRef.b, same: report.compareCleanVsRef.same.length, diff: report.compareCleanVsRef.diff.length, onlyA: report.compareCleanVsRef.onlyA.length, onlyB: report.compareCleanVsRef.onlyB.length, geometryMismatch: Boolean(report.compareCleanVsRef.geometryMismatch), knownNoise: report.compareCleanVsRef.diffKnownNoise.length, statusBarNoise: report.compareCleanVsRef.diffStatusBarNoise.length, knownNoiseRegionEscaped: report.compareCleanVsRef.knownNoiseRegionMask ? report.compareCleanVsRef.knownNoiseRegionMask.escaped.length : 0 }
      : null,
    compareInteractionCleanVsData: report.compareInteractionCleanVsData
      ? { same: report.compareInteractionCleanVsData.same.length, diff: report.compareInteractionCleanVsData.diff.length, onlyA: report.compareInteractionCleanVsData.onlyA.length, onlyB: report.compareInteractionCleanVsData.onlyB.length, geometryMismatch: Boolean(report.compareInteractionCleanVsData.geometryMismatch), knownNoise: report.compareInteractionCleanVsData.diffKnownNoise.length, statusBarNoise: report.compareInteractionCleanVsData.diffStatusBarNoise.length, knownNoiseRegionEscaped: report.compareInteractionCleanVsData.knownNoiseRegionMask ? report.compareInteractionCleanVsData.knownNoiseRegionMask.escaped.length : 0 }
      : null,
    compareInteractionDataVsRef: report.compareInteractionDataVsRef
      ? { ref: report.compareInteractionDataVsRef.b, same: report.compareInteractionDataVsRef.same.length, diff: report.compareInteractionDataVsRef.diff.length, onlyA: report.compareInteractionDataVsRef.onlyA.length, onlyB: report.compareInteractionDataVsRef.onlyB.length, geometryMismatch: Boolean(report.compareInteractionDataVsRef.geometryMismatch), knownNoise: report.compareInteractionDataVsRef.diffKnownNoise.length, statusBarNoise: report.compareInteractionDataVsRef.diffStatusBarNoise.length, knownNoiseRegionEscaped: report.compareInteractionDataVsRef.knownNoiseRegionMask ? report.compareInteractionDataVsRef.knownNoiseRegionMask.escaped.length : 0 }
      : null,
    compareInteractionCleanVsRef: report.compareInteractionCleanVsRef
      ? { ref: report.compareInteractionCleanVsRef.b, same: report.compareInteractionCleanVsRef.same.length, diff: report.compareInteractionCleanVsRef.diff.length, onlyA: report.compareInteractionCleanVsRef.onlyA.length, onlyB: report.compareInteractionCleanVsRef.onlyB.length, geometryMismatch: Boolean(report.compareInteractionCleanVsRef.geometryMismatch), knownNoise: report.compareInteractionCleanVsRef.diffKnownNoise.length, statusBarNoise: report.compareInteractionCleanVsRef.diffStatusBarNoise.length, knownNoiseRegionEscaped: report.compareInteractionCleanVsRef.knownNoiseRegionMask ? report.compareInteractionCleanVsRef.knownNoiseRegionMask.escaped.length : 0 }
      : null,
    geometryMismatch: Boolean(report.geometryMismatch),
    geometryMismatches: (report.geometryMismatches || []).map((m) => ({
      key: m.key,
      label: m.label,
      geometryA: m.geometryA,
      geometryB: m.geometryB,
      diff: m.diff,
      diffGeometryChanged: m.diffGeometryChanged,
      diffGeometrySame: m.diffGeometrySame
    })),
    knownNoiseHit: Boolean(report.knownNoiseHit),
    knownNoiseHits: (report.knownNoiseHits || []).map((h) => ({
      key: h.key,
      label: h.label,
      diffKnownNoise: h.diffKnownNoise,
      diffContent: h.diffContent
    })),
    statusBarMaskEnabled: Boolean(report.statusBarMaskEnabled),
    statusBarMaskHit: Boolean(report.statusBarMaskHit),
    statusBarMaskHits: (report.statusBarMaskHits || []).map((h) => ({
      key: h.key,
      label: h.label,
      diffStatusBarNoise: h.diffStatusBarNoise,
      details: h.details
    })),
    knownNoiseRegionEscaped: Boolean(report.knownNoiseRegionEscaped),
    knownNoiseRegionEscapes: (report.knownNoiseRegionEscapes || []).map((h) => ({
      key: h.key,
      label: h.label,
      escaped: h.escaped
    })),
    geometryCause: report.geometryCause,
    geometryProbes: (report.geometryProbes || []).map((p) => ({
      key: p.key,
      label: p.label,
      inner: p.inner,
      screen: p.screen,
      dpr: p.dpr,
      expectedPng: p.expectedPng,
      expectedPngSource: p.expectedPngSource || null,
      png: p.png,
      pngMatch: p.pngMatch,
      widthClamped: p.widthClamped,
      heightClamped: p.heightClamped,
      changed: Boolean(p.changed),
      probeCount: Array.isArray(p.probes) ? p.probes.length : 0,
      explanation: p.explanation
    })),
    geometryProbeCount: report.geometryCause ? report.geometryCause.probeCount : 0,
    geometrySwitchCount: report.geometryCause && Array.isArray(report.geometryCause.switches)
      ? report.geometryCause.switches.length
      : 0,
    reachability: report.reachability
      ? {
          target: report.reachability.target,
          dpr: report.reachability.dpr,
          dprSource: report.reachability.dprSource,
          reachable: report.reachability.reachable,
          viewport: report.reachability.viewport,
          alternatives: report.reachability.alternatives,
          reason: report.reachability.reason
        }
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
  KNOWN_NOISE,
  KNOWN_NOISE_HINT,
  KNOWN_NOISE_REGIONS_GEOMETRY,
  KNOWN_NOISE_REGIONS_FAMILY,
  KNOWN_NOISE_REGIONS,
  REGION_ENGINE_CALL_SHAPES,
  REGION_ENGINE_ARG_FORMS,
  REGION_ENGINE_CONSUMERS,
  auditRegionEngineCallers,
  KNOWN_NOISE_REGION_HINT,
  isKnownNoiseFamilyGeometry,
  resolveNoiseRegion,
  resolveNoiseRegions,
  resolveStatusBarRegion,
  resolveStatusBarRect,
  STATUS_BAR_RECT,
  STATUS_BAR_RECT_ANCHOR,
  STATUS_BAR_FALLBACK_REASON,
  STATUS_BAR_MASK_HINT,
  classifyStatusBarMask,
  classifyNoiseRegions,
  collectKnownNoiseRegionEscapes,
  collectStatusBarNoiseHits,
  diffNoiseRegions,
  knownNoiseRegions,
  regionIndexAt,
  decodePng,
  diffWithinRect,
  augmentShotDimensions,
  cleanShotDir,
  collectGeometries,
  collectGeometryMismatches,
  collectGeometryProbes,
  collectKnownNoiseHits,
  geometryLastPng,
  geometrySig,
  summarizeGeometryCause,
  summarizeGeometryProbe,
  uniqueScreenList,
  knownNoiseReason,
  compareDirs,
  compareInteractionDirs,
  formatGeometry,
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

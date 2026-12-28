/**
 * GUI 回归跑批器（第一百三十阶段：旧套件全量迁入仓内 + profile 分流）。
 *
 * 跑法：
 *   node tools/run-gui-suites.cjs            → 跑全部
 *   node tools/run-gui-suites.cjs phase130   → 只跑名字里含 phase130 的套件
 *   node tools/run-gui-suites.cjs --list     → 只列四张表，不跑
 *
 *   node tools/run-gui-suites.cjs --l1-stage=E81 --l1-stage-ordinal=302
 *         → 与上面等价，另加：**跑完若是 L1 全量轮，自动追加一条实跑登记**
 *           （复用 tools/l1-record-run.cjs 的纯函数；只追加、不改历史条目；
 *             定向轮不登记；登记失败只告警，**不改变跑批退出码**）。
 *           可选：--l1-registry=<file> 覆盖登记表路径 · --l1-date=YYYY-MM-DD
 *                 --l1-dry-run 只校验不落盘。
 *
 * ---------------------------------------------------------------------------
 * 四张表（AGENTS.md 铁律 20：**套件该连哪种 profile**）
 *
 *   SELF      自带实例族 —— 套件自己起沙箱实例（独立虚拟桌面 + 隔离 profile + 独立端口）。
 *             直接跑，不吃 ECCLAW_CDP_PORT。
 *
 *   ISOLATED  隔离 profile 共享实例族 —— 套件只连 CDP、不自己起实例。
 *             跑批器给它起**一个**隔离 profile 沙箱实例（端口 9231），全族共用。
 *             只有「自己造夹具」的族能进这张表。
 *
 *   REAL      真实 profile 族 —— 依赖真实 profile 状态（文件库预置夹具、宿主事件库、
 *             灰度 rollout、APPDATA 下的 MCP 宿主服务端与桥接文件）。
 *             连**真实 profile** 实例：优先复用用户已开着的 9223；没有就自己起一个
 *             真实 profile 的虚拟桌面实例（端口 9238，避开用户的 9223），跑完必须停。
 *
 *   FIXTURE   声明式夹具实例族（C42 · F-01）—— 套件需要**产品启动期**的夹具钩子
 *             （主进程启动时读 env），REAL / ISOLATED 实例都不带这些变量 ⇒ 夹具不可达。
 *             每条声明 = 套件（按 suiteKey 前缀匹配）+ 该实例专属 env + 独立 CDP 端口
 *             + 独立 user-data ⇒ 只有该实例带夹具 env，不外溢到别的实例。
 *
 * 判读铁律：某套件 PASS 突然掉到 2~3 且 rc=2（日志 FATAL 在第 2~3 条断言）=
 * **环境缺夹具**，不是产品缺陷 → 先看日志首条 FATAL 的报错文案。
 * ---------------------------------------------------------------------------
 */
const { execFileSync, spawnSync } = require('node:child_process')
const fs = require('node:fs')
const net = require('node:net')
const path = require('node:path')

const SUITES_DIR = path.join(__dirname, 'suites')
const LIB_DIR = path.join(__dirname, 'lib')
// C19：PS 子进程输出统一走解码层（UTF-8 优先 + GBK 回退，判据见 tools/lib/ps-decode.cjs）
const { decodePsOutput, decodePsStderr } = require(path.join(LIB_DIR, 'ps-decode.cjs'))
// E81：L1 全量实跑登记的自动接线（复用登记工具的纯函数 · 只追加 · 失败只告警不崩）
const { parseSummary, parseScope, validateRound, appendRun, writeAtomic } = require('./l1-record-run.cjs')

/** PS 捕获缓冲上限（给足但有界） */
const PS_MAX_BUFFER = 8 * 1024 * 1024

/** 稳定根缺省值（C24：锁 / 世代清单 / 夹具 stderr 必须跨轮共享） */
const DEFAULT_LOG_ROOT = 'C:/Temp/ecclaw-verify'
const LOCK_BASENAME = 'gui-runner.lock'

/**
 * 目录布局解析（C24 · stage-1-inventory.md §2）。
 *
 *   ROOT    = ECCLAW_LOG_ROOT || 'C:/Temp/ecclaw-verify'
 *             （跨轮共享：gui-runner.lock / fixture-generation.json / fixture-<port>.err.log）
 *   RUN_DIR = ECCLAW_LOG_DIR 非空（显式覆盖 ⇒ 扁平旧语义，落这里）
 *             否则 ECCLAW_LOG_LAYOUT=flat ⇒ ROOT（旧版扁平行为）
 *             否则 ROOT/runs/<round_id>（每轮独立产物目录）
 *
 * 纯函数：不建目录、不读盘，供自测直接断言。
 */
function resolveLogDirs(env, opts) {
  const e = env || {}
  const o = opts || {}
  const pick = (v) => (v === undefined || v === null ? '' : String(v))
  const root = pick(e.ECCLAW_LOG_ROOT).trim() ? pick(e.ECCLAW_LOG_ROOT) : DEFAULT_LOG_ROOT
  const explicitDir = pick(e.ECCLAW_LOG_DIR)
  const layoutEnv = pick(e.ECCLAW_LOG_LAYOUT).trim().toLowerCase()
  const roundId = pick(o.roundId).trim() ? pick(o.roundId) : 'round'
  if (explicitDir.trim()) return { root, runDir: explicitDir, layout: 'explicit' }
  if (layoutEnv === 'flat') return { root, runDir: root, layout: 'flat' }
  return { root, runDir: path.join(root, 'runs', roundId), layout: 'per-round' }
}
const REAL_STATE = path.join(
  process.env.APPDATA || '',
  'ecclaw',
  'openclaw',
  '.openclaw'
)

/* ---------------- 四张表 ---------------- */

/** 自带实例族（套件自己起沙箱实例） */
const SELF = [
  'phase98', 'phase99', 'phase100', 'phase102', 'phase103', 'phase105', 'phase106',
  'phase127', 'phase128', 'phase130', 'phase132', 'phase133', 'phase135', 'phase189',
  'phase190', 'phase191-automation-ui', 'phase192-automation-editor', 'phase193-ecommerce-collect-ui',
    'phase194-ecommerce-linkplan-ui', 'phase195-ecommerce-creative-ui', 'phase196-ecommerce-videokb-ui',
    'phase197-ecommerce-searchpush-ui', 'phase198-ecommerce-searchpush-automation',
    'phase199-ecommerce-reports-ui', 'phase200-ecommerce-workflow-ui'
]

/** 隔离 profile 共享实例族（自己造夹具；跑批器起一个隔离实例给全族连） */
const ISOLATED = [
  'phase88', 'phase89', 'phase92-gui', 'phase93-gui', 'phase93-r2-gui', 'phase94-snap'
]

/**
 * 声明式夹具实例族（C42 · F-01）。
 *
 * **为什么必须有第四张表**：产品侧两个夹具钩子在**主进程启动时**读 env，默认关 ——
 *   - electron/main/browser-image-assistant.ts:76  `ECCLAW_IMAGE_ASSISTANT_FIXTURE !== '1'`
 *   - electron/main/browser-commerce-penalty.ts:71  `ECCLAW_COMMERCE_PENALTY_FIXTURE !== '1'`
 * REAL 族实例（9223 / 9238）**不注入**这两个变量 ⇒ phase182 / phase183 连的是普通实例
 * ⇒ 夹具页不可达 ⇒ 每轮全量稳定复现 21 条**环境性假红**（C41 / C42 环 1 取证）。
 *
 * 口径（覆盖不减 · 产品码零改动）：
 *   - 每条声明 = 一个专用实例：**专属 env + 独立 CDP 端口 + 独立 user-data**；
 *   - 只有该实例带夹具 env ⇒ REAL / ISOLATED 实例与用户真实 profile **一律不受影响**；
 *   - 夹具 env 只在**这个实例**里生效 ⇒ 产品侧钩子默认仍关（生产行为零变化）；
 *   - 急停开关：`ECCLAW_FIXTURE_INSTANCES=0` ⇒ 跳过本族（并显著告警「预期红」）。
 */
const FIXTURE_INSTANCES = [
  { key: 'phase182', env: { ECCLAW_IMAGE_ASSISTANT_FIXTURE: '1' }, port: 9245 },
  { key: 'phase183', env: { ECCLAW_COMMERCE_PENALTY_FIXTURE: '1' }, port: 9246 },
  // C48 · 第一百九十一阶段：phase3p 由 REAL 族迁入 —— **专用隔离 profile 实例**。
  // isolatedProfile 声明 = 该实例自带**自己的** user-data 与**自己的** MCP 宿主桥
  // （桥接文件落在 <userData>/openclaw/.openclaw/host-bridge.json）；
  // 套件连这一套桥 + 把 profile 根切到该目录 ⇒ 断言的落点 / partition / cookie 库
  // 全在本目录内 ⇒ **真实 profile 零污染**，也不与用户交互端实例争用默认 partition
  // 的 Chromium cookie 库（C47 基线里那条唯一红点的根因，见 l1-baseline-c47.md §四）。
  { key: 'phase3p', env: {}, port: 9247, isolatedProfile: true }
]

/**
 * REAL 族多阶段计划表（C13 计数口径修复）。
 *
 * **为什么需要**：这几个套件的签名带第三参（phase），而跑批器历史上只传两参
 * ⇒ `phase === undefined` ⇒ 断言分支整段不执行 ⇒ 套件「零断言」却报「整体通过」。
 * 只有跑批器把 phase 传进去，断言才真的跑。
 *
 * 段与段之间**要重启实例**（p2/p3 的语义依赖「宿主重启后」）：
 *   - 自起实例时（realReused === false）：按整条序列跑，段间重启实例。
 *   - 复用用户实例时：**绝不重启**（只连、绝不杀是硬约束）⇒ 只跑第一段，
 *     其余段标 `phases_skipped=…` 进缺段清单（不算红，但必须结案）。
 */
const REAL_PHASE_PLANS = {
  'scope-e2e.cjs': ['p1', 'p2', 'p3'],
  'login-state-e2e.cjs': ['set', 'check']
}

/** 仓内夹具根（ENV_MISS 豁免判据：ENOENT 的路径在它下面 ⇒ 不算环境缺夹具） */
const FIXTURES_DIR = path.join(__dirname, 'fixtures')

/**
 * 套件间状态隔离：写操作白名单（hostWriteGuardAllowlist）会跨套件泄漏。
 *
 * 为什么必须有（C13 实测）：`scope` 的 p2/p3 段会往**真实 profile** 的 settings 里
 * 落盘 `127.0.0.1` / `localhost` 的 persistent 白名单条目 ⇒ 排在它后面的
 * `two-stage` / `whitelist` 再点同一站点时**根本不再弹卡**，ecclaw_click 直接返回
 * `executed` ⇒ 它们的「pending 票据」断言全红 —— 这不是产品缺陷，是跑批器把
 * 上一个套件的状态带给了下一个套件。
 *
 * 处置：每个 REAL 套件跑前快照该键、跑完还原（只动这一个键，文件其余内容不动）。
 * 套件内部阶段之间不还原（`scope` 的 p2→p3 语义依赖 persistent 条目跨重启存活）。
 */
const SETTINGS_FILE = path.join(require(path.join(LIB_DIR, 'suite-paths.cjs')).USERDATA, 'ecclaw-settings.json')

function readAllowlistSnapshot() {
  try {
    const j = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'))
    return Object.prototype.hasOwnProperty.call(j, 'hostWriteGuardAllowlist')
      ? j.hostWriteGuardAllowlist
      : undefined
  } catch {
    return undefined
  }
}

function restoreAllowlist(snapshot) {
  if (snapshot === undefined) return false
  try {
    const raw = fs.readFileSync(SETTINGS_FILE, 'utf8')
    const j = JSON.parse(raw)
    if (JSON.stringify(j.hostWriteGuardAllowlist) === JSON.stringify(snapshot)) return false
    j.hostWriteGuardAllowlist = snapshot
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(j, null, 2), 'utf8')
    return true
  } catch {
    return false
  }
}

/** 端口 */
const USER_CDP_PORT = 9223 // 用户自己开着的实例（只连、绝不杀）
const ISOLATED_CDP_PORT = Number(process.env.ECCLAW_ISOLATED_CDP_PORT || 9231)
const REAL_CDP_PORT = Number(process.env.ECCLAW_REAL_CDP_PORT || 9238)

/* ---------------- 工具 ---------------- */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------------- 并发互斥（第一百三十阶段补） ---------------- */

/**
 * 跑批器互斥锁。
 *
 * **为什么必须有**：两个跑批器并发时，REAL 族抢同一个调试端口（9238）→
 * A 的收尾 `stopPort(9238)` 会把 B 正在用的实例杀掉 → B 剩下的 80+ 套全部
 * 「CDP 主应用目标未就绪」整族假红（2026-11-26 实测：run167 与 run168 并发，
 * run168 的 REAL 族 85 套全红，run167 的收尾就是凶手）。
 * → 同一台机器上**只允许一个跑批器**；第二个直接拒绝退出（码 3）。
 */
function acquireRunnerLock(lockFile) {
  const lockPath = lockFile || path.join(DEFAULT_LOG_ROOT, LOCK_BASENAME)
  try {
    const pid = Number(fs.readFileSync(lockPath, 'utf8').trim())
    if (pid && pid > 0 && pidAlive(pid)) {
      console.error(
        `!! 已有跑批器在跑（pid=${pid}，锁 ${lockPath}）→ 拒绝并发跑批。\n` +
        `   并发会互相杀 REAL 实例（同一个调试端口）→ 整族假红。先确认那个进程是否还活着。`
      )
      process.exit(3)
    }
  } catch {
    /* 没有锁文件或读不出来 → 直接抢 */
  }
  fs.writeFileSync(lockPath, String(process.pid), 'utf8')
  const release = () => {
    try {
      if (fs.readFileSync(lockPath, 'utf8').trim() === String(process.pid)) {
        fs.unlinkSync(lockPath)
      }
    } catch {
      /* 忽略 */
    }
  }
  process.on('exit', release)
  process.on('SIGINT', () => {
    release()
    process.exit(130)
  })
  process.on('SIGTERM', () => {
    release()
    process.exit(143)
  })
}

/** 进程还活着吗（Windows 上 process.kill(pid,0) 有效） */
function pidAlive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (e) {
    return e && e.code === 'EPERM'
  }
}

/** 探某个 CDP 端口有没有活着的实例 */
function cdpAlive(port) {
  try {
    const out = decodePsOutput(execFileSync(
      'powershell.exe',
      ['-NoProfile', '-Command', `$ErrorActionPreference='SilentlyContinue'; (Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 'http://127.0.0.1:${port}/json/version').Content`],
      {
        encoding: 'buffer',
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: 15000,
        windowsHide: true,
        maxBuffer: PS_MAX_BUFFER
      }
    ))
    return out.includes('webSocketDebuggerUrl')
  } catch {
    return false
  }
}

/** 起一个真实 profile 的沙箱实例（虚拟桌面 → 不抢前台；端口避开用户的 9223） */
function startRealProfileInstance(port) {
  const args = [
    '-ExecutionPolicy', 'Bypass', '-File',
    path.join(__dirname, 'start-sandbox-electron.ps1'),
    String(port), 'ecclaw-t' + port, process.env.ECCLAW_DOWNLOADS_DIR || ''
  ]
  // C19：Buffer 捕获 + 解码层（PS5.1 的中文 throw 是 GBK 字节 ⇒ utf8 捕获 ⇒ 乱码且不可恢复）
  let outBuf
  try {
    outBuf = execFileSync('powershell.exe', args, {
      encoding: 'buffer',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 180000,
      windowsHide: true,
      maxBuffer: PS_MAX_BUFFER
    })
  } catch (e) {
    // 失败路径：把**解码后的** stderr 输出一次（原始 GBK 字节不再直通控制台 ⇒ 不喷乱码），
    // 并前置到异常消息 ⇒ 崩溃横幅「跑批器崩溃：…」里是正确中文而不是乱码。
    const stderrText = decodePsStderr(e)
    if (stderrText) {
      try { process.stderr.write(stderrText) } catch { /* 忽略 */ }
    }
    const base = e && e.message ? String(e.message) : String(e)
    const err = new Error(stderrText ? stderrText + '\n' + base : base)
    if (e && e.code) err.code = e.code
    if (e && typeof e.status === 'number') err.status = e.status
    throw err
  }
  const out = decodePsOutput(outBuf)
  const m = /pid=(\d+)/.exec(out)
  return m ? Number(m[1]) : 0
}

/** 起一个隔离 profile 的沙箱实例 */
function startIsolatedInstance(port) {
  const { launchSandboxInstance, resetTempDir } = require(path.join(LIB_DIR, 'launch-sandbox-instance.cjs'))
  const userData = path.join(process.env.ECCLAW_TEMP_ROOT || 'C:/Temp/ecclaw-verify', 'l1-isolated-userdata')
  resetTempDir(userData)
  const inst = launchSandboxInstance({
    port,
    desktopName: 'ecclaw-t' + port,
    downloadsDir: process.env.ECCLAW_DOWNLOADS_DIR || '',
    userDataDir: userData,
    // C56 · 环 2：scope 标成 isolated ⇒ 跑批器的「自带实例回收」不碰它
    scope: 'isolated'
  })
  return inst.pid
}

/**
 * 停掉某端口的沙箱实例（只杀带这个调试端口的进程树）。
 *
 * **C17**：返回值改成结构化结果（此前整份丢弃 ⇒ 停机失败/超时对跑批器不可见，
 * 这是 C16-F6「端口残留静默」的另一半根因）。CLI 与副作用逐字不变，
 * `spawnSync` 的 timeout 仍 60000 ms（停机脚本改单遍扫描后约 19 s，~3× 余量）。
 */
function stopPort(port) {
  const started = Date.now()
  const r = spawnSync(
    'powershell.exe',
    ['-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'stop-sandbox-electron.ps1'), String(port)],
    {
      timeout: 60000,
      windowsHide: true,
      // C19：与其它 PS 捕获同一解码口径（输出纯 ASCII ⇒ 解码后逐字不变）
      encoding: 'buffer',
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: PS_MAX_BUFFER
    }
  )
  const elapsedMs = Date.now() - started
  const status = r.status === undefined || r.status === null ? null : r.status
  const error = r.error ? String(r.error.code || r.error.message || r.error) : null
  const timedOut = Boolean(r.signal) || Boolean(r.error && r.error.code === 'ETIMEDOUT')
  return {
    port,
    ok: status === 0 && !timedOut && !error,
    timedOut,
    status,
    error,
    stdout: decodePsOutput(r.stdout),
    elapsedMs
  }
}

/* ---------------- 端口释放核验（C17 · C16-F6） ---------------- */

/** 端口释放等待参数（Stage 1 §4.4：每轮 15 s / 轮询 500 ms / 恰好 1 轮兜底） */
const PORT_RELEASE_WAIT_MS = 15000
const PORT_RELEASE_POLL_MS = 500
const PORT_FALLBACK_ROUNDS = 1

/**
 * TCP connect 探针（默认实现）：**连得上 = 有人在 LISTENING**。
 *
 * 为什么不能用 cdpAlive：它探 /json/version，**陈旧实例也会答** ⇒ 测不出「端口被占」
 * （见本文件 cdpAlive 的注释与 C17 取证结论）。探针做成可注入的纯函数，
 * 自测因此不必起 Electron。
 */
function defaultPortProbe(port, opts) {
  const o = opts || {}
  const host = o.host || '127.0.0.1'
  const timeoutMs = o.timeoutMs === undefined ? 1500 : o.timeoutMs
  return new Promise((resolve) => {
    let socket
    try {
      socket = net.connect({ port: Number(port), host })
    } catch {
      resolve(false)
      return
    }
    let settled = false
    const done = (v) => {
      if (settled) return
      settled = true
      try {
        socket.destroy()
      } catch {
        /* 忽略 */
      }
      resolve(v)
    }
    socket.setTimeout(timeoutMs)
    socket.once('connect', () => done(true))
    socket.once('timeout', () => done(false))
    socket.once('error', () => done(false))
  })
}

/** 端口是否仍被占用（可注入探针 ⇒ 自测不起 Electron）；探针出错按「未占用」处理 */
function isPortListening(port, probe) {
  const p = probe || defaultPortProbe
  return Promise.resolve()
    .then(() => p(port))
    .then((v) => Boolean(v), () => false)
}

/**
 * 等端口释放（轮询 TCP 探针）。
 * 默认预算 15 s / 间隔 500 ms（Stage 1 §4.4：进程被杀到 socket 释放实测同秒级，
 * 15 s ≈ 5× 余量）。**先探一次再决定等不等** ⇒ 端口本来就空闲时零等待返回。
 */
async function waitPortReleased(port, opts) {
  const o = opts || {}
  const timeoutMs = o.timeoutMs === undefined ? PORT_RELEASE_WAIT_MS : o.timeoutMs
  const pollMs = o.pollMs === undefined ? PORT_RELEASE_POLL_MS : o.pollMs
  const probe = o.probe || defaultPortProbe
  const started = Date.now()
  let attempts = 0
  for (;;) {
    attempts++
    const busy = await isPortListening(port, probe)
    if (!busy) return { released: true, waitedMs: Date.now() - started, attempts }
    if (Date.now() - started >= timeoutMs) {
      return { released: false, waitedMs: Date.now() - started, attempts }
    }
    await sleep(pollMs)
  }
}

/** 取端口 LISTEN 态的占用进程 pid（取不到 ⇒ []；不抛） */
function findPortOwnerPids(port) {
  try {
    const out = decodePsOutput(execFileSync(
      'powershell.exe',
      ['-NoProfile', '-Command',
        `$ErrorActionPreference='SilentlyContinue'; (Get-NetTCPConnection -LocalPort ${Number(port)} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess) -join ','`],
      {
        encoding: 'buffer',
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: 20000,
        windowsHide: true,
        maxBuffer: PS_MAX_BUFFER
      }
    ))
    return String(out || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((n) => Number(n))
      .filter((n) => Number.isFinite(n) && n > 0)
  } catch {
    return []
  }
}

/**
 * 端口残留告警文案（stdout `!!` 行 + summary 条目）。
 * 必含：端口号 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次（Stage 1 §4.4）。
 */
function buildPortResidueWarning(port, stillListening, pids, rounds) {
  const pidText = Array.isArray(pids) && pids.length ? pids.join(',') : '(未取到)'
  const listening = stillListening ? 'LISTENING' : '未释放'
  // C19 · R6：**中文四项逐字保留**，行尾追加一段 ASCII 镜像。
  // 为什么：控制台代码页是环境态（仓内无法 chcp），ASCII 镜像保证
  // **任何代码页下**端口号 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次都可读。
  // summary 的 entry 字段**逐字不变**（差分器基线，红线）。
  const asciiStill = stillListening ? 'LISTENING' : 'NOT_LISTENING'
  const asciiPids = Array.isArray(pids) && pids.length ? pids.join(',') : 'NONE'
  return {
    stdout:
      `!! 端口残留：调试端口 ${port} 仍 ${listening} · 残留进程=${pidText} · 已尝试处置轮次=${rounds} ` +
      `[ascii port=${port} still=${asciiStill} pids=${asciiPids} rounds=${rounds}]`,
    entry: `端口 ${port}：仍 ${listening} · 残留进程=${pidText} · 已尝试处置轮次=${rounds}`
  }
}

/**
 * gui-summary.txt 的端口残留小节。
 * **不得**产出 `^(\S+): PASS=` 形态的行 ⇒ 差分器 tools/regress-diff.cjs 的
 * summary 解析逐字不变（Stage 1 §4.3）；标题行同 ZERO/缺段/豁免/SKIP_HEAVY 一样
 * 以 `===` 开头、条目缩进两格。
 */
function buildPortResidueSection(entries) {
  const list = Array.isArray(entries) ? entries.filter(Boolean) : []
  if (!list.length) return []
  return [
    `=== 端口残留: ${list.length} 个调试端口未释放 ===`,
    ...list.map((e) => `  - ${e}`)
  ]
}

/**
 * preflight 失败时的 ABORT-only 摘要（C58 · 环 3；写进 gui-summary.txt）。
 *
 * 契约：**只**含中止标记与夹具属主详情（全部缩进），**绝不**产出套件行
 * `^(\S+): PASS=` 形态（差分器 tools/regress-diff.cjs 的 summary 解析不受影响）。
 * 正常轮的 summary 生成路径不变。
 */
function buildAbortSummary(opts) {
  const o = opts || {}
  const fixtures = o.fixtures || {}
  const oneLine = (v) => String(v === undefined || v === null ? '' : v).replace(/\r?\n/g, ' ')
  const lines = [
    '=== RUN: aborted ===',
    '  === ABORT: preflight fail-closed ===',
    '  round_id: ' + oneLine(o.roundId),
    '  started_at: ' + oneLine(o.startedAt),
    '  reason: ' + oneLine(o.reason)
  ]
  for (const f of Object.values(fixtures)) {
    if (!f) continue
    lines.push(
      '  port=' + oneLine(f.port) +
      ' state=' + oneLine(f.state) +
      ' action=' + oneLine(f.action) +
      ' pid=' + oneLine(f.pid) +
      ' name=' + oneLine(f.name) +
      ' creationDate=' + oneLine(f.creationDate)
    )
    lines.push('    commandLine: ' + oneLine(f.commandLine))
    lines.push('    reason: ' + oneLine(f.reason))
    lines.push('    previousState: ' + oneLine(f.previousState))
  }
  return lines.join('\n') + '\n'
}

/**
 * 收尾核验（Stage 1 §4.1）：
 *   停机 → 等端口释放 → 未释放则**恰好 1 轮**二次停机兜底 → 仍未释放则告警。
 *
 * stop / wait / probe / findPids 全部可注入 ⇒ 自测不起 Electron、不起实例。
 * 返回值**不含**任何退出码/计数字段 ⇒ 端口残留不污染 bad / 退出码（Stage 1 §4.3）。
 */
async function releasePortWithFallback(port, opts) {
  const o = opts || {}
  const stop = o.stop || stopPort
  const wait = o.wait || waitPortReleased
  const probe = o.probe || defaultPortProbe
  const findPids = o.findPids || findPortOwnerPids
  const waitTimeoutMs = o.waitTimeoutMs === undefined ? PORT_RELEASE_WAIT_MS : o.waitTimeoutMs
  const pollMs = o.pollMs === undefined ? PORT_RELEASE_POLL_MS : o.pollMs
  const rounds = []
  for (let round = 1; round <= 1 + PORT_FALLBACK_ROUNDS; round++) {
    const stopped = stop(port)
    const w = await wait(port, { timeoutMs: waitTimeoutMs, pollMs, probe })
    rounds.push({ round, stop: stopped, wait: w })
    if (w && w.released) {
      return { port, released: true, rounds, pids: [], stillListening: false, warning: null }
    }
  }
  const stillListening = await isPortListening(port, probe)
  let pids = []
  try {
    pids = (await findPids(port)) || []
  } catch {
    pids = []
  }
  const warning = buildPortResidueWarning(port, stillListening, pids, rounds.length)
  return { port, released: false, rounds, pids, stillListening, warning }
}

/**
 * 开跑前端口占用预检（Stage 1 §4.5，堵「跑批器被强杀 ⇒ 实例泄漏」这条通道）。
 * 已被占 ⇒ 先清理 + 显著告警（记明「上一轮残留，先预清理」），再起新实例。
 * **绝不碰 9223**（用户实例，只连不杀是硬约束）—— 调用方只对本族端口调用。
 */
async function precleanPort(port, where, opts) {
  const o = opts || {}
  const probe = o.probe || defaultPortProbe
  const busy = await isPortListening(port, probe)
  if (!busy) return { port, occupied: false, cleaned: false, residue: null }
  console.log(`!! 端口 ${port} 已被占用（${where}）⇒ 上一轮残留，先预清理再起实例`)
  const rel = await releasePortWithFallback(port, o)
  if (rel.released) {
    console.log(`    已预清理：端口 ${port} 已释放（处置轮次=${rel.rounds.length}）`)
    return { port, occupied: true, cleaned: true, residue: null }
  }
  if (typeof o.record === 'function') o.record(rel, `${where}·预清理未释放`)
  return { port, occupied: true, cleaned: false, residue: rel }
}

/** 等真实 profile 里的 MCP 桥接文件出现（宿主服务端由运行中的实例写） */
async function waitBridgeFile(file, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs
  for (;;) {
    if (fs.existsSync(file)) {
      try {
        const ep = JSON.parse(fs.readFileSync(file, 'utf8'))
        if (ep && ep.port) return ep
      } catch {
        /* 还在写 */
      }
    }
    if (Date.now() > deadline) return null
    await sleep(500)
  }
}

/**
 * 等桥接文件被**新实例**重写（mtime 变新）—— 段间重启实例后用。
 *
 * 为什么不能直接用 waitBridgeFile：旧实例写的桥接文件还在那儿，内容也能解析出 port，
 * 等它「存在」会立刻返回 ⇒ 新实例还没起来就开始跑下一段 ⇒ 整族「CDP 目标未就绪」假红。
 */
async function waitBridgeRefreshed(file, prevMtime, timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs
  for (;;) {
    try {
      const st = fs.statSync(file)
      if (st.mtimeMs > prevMtime) {
        const ep = JSON.parse(fs.readFileSync(file, 'utf8'))
        if (ep && ep.port) return ep
      }
    } catch {
      /* 还没写 / 还在写 */
    }
    if (Date.now() > deadline) return null
    await sleep(500)
  }
}

/** 宿主服务端路径：优先真实 profile，其次仓内 resources */
function hostServerPath() {
  const real = path.join(REAL_STATE, 'mcp', 'host-server.mjs')
  if (fs.existsSync(real)) return real
  const repo = path.join(__dirname, '..', 'resources', 'mcp', 'host-server.mjs')
  if (fs.existsSync(repo)) return repo
  return real
}

/**
 * 套件是否需要 MCP 宿主桥（document 族）。
 *
 * **只作提示用**（日志里标注「带桥接参数」），**不用于决定要不要传参** ——
 * 第一百三十阶段实测：靠「文件里有没有 host-server.mjs 字面量」来判断会漏 35 套
 * （它们的 `process.argv[2]` 就是宿主服务端路径，但字面量写的是变量名）→
 * 漏传的套件 `script` 为 undefined → spawn `undefined` → 套件秒崩。
 * 口径：**REAL 族一律传两参**（宿主服务端路径 + 桥接文件路径），多传的套件会忽略。
 */
function needsBridge(file) {
  const t = fs.readFileSync(path.join(SUITES_DIR, file), 'utf8')
  return /host-server\.mjs|host-bridge\.json|process\.argv\[2\]|process\.argv\.slice\(2\)/.test(t)
}

/** 从套件名反推表（名字是 `phaseNN-xxx-e2e.cjs`） */
function suiteKey(file) {
  return file.replace(/-e2e\.cjs$/, '')
}

/**
 * 套件属于哪个夹具实例声明（C42 · F-01）。
 *
 * 匹配口径：suiteKey 与声明 key **逐字相等**，或 suiteKey 以 `key + '-'` 开头
 * （`phase182-image-assistant-e2e.cjs` → suiteKey `phase182-image-assistant`
 *  ⇒ 命中声明 key `phase182`）。
 *
 * @param {string} file 套件文件名
 * @returns {object|null} 命中的声明（未命中 = null）
 */
function fixtureEntryFor(file) {
  const key = suiteKey(file)
  for (const entry of FIXTURE_INSTANCES) {
    if (key === entry.key || key.startsWith(entry.key + '-')) return entry
  }
  return null
}

/* ---------------- 纯函数（C15：提升到模块顶层，供 tools/run-gui-suites-selftest.cjs require） ---------------- */

/**
 * 计数口径 K1（C13 裁定，C15 不扩大）：只认 `[*] PASS` / `[*] FAIL` / `[*] SKIP`
 * 三种标记。另类形态（如行首 `PASS:`）不计入 —— 那类套件会以 class=ZERO 显式
 * 可见，差分器 scanLog 的行首兼容是第二重保险，跑批器不放宽正则（防误数普通文本行）。
 */
function countMarks(out) {
  const pass = (out.match(/\[\*\]\s*PASS/g) || []).length
  const fail = (out.match(/\[\*\]\s*FAIL/g) || []).length
  const skip = (out.match(/\[\*\]\s*SKIP/g) || []).length
  return { pass, fail, skip }
}

/**
 * 跑一个子脚本并**双流捕获**（K2，C15）。
 *
 * 旧实现用 execFileSync：rc=0 路径的返回值只含 stdout，子进程 stderr 直通父控制台
 * ⇒ 套件若把 `[*]` 标记写到 stderr，既不被计数、也不落日志（stage 1 探针 A1 实证）。
 * 改 spawnSync 合并双流，语义逐条保持：
 *   - out = stdout 在前 + stderr 在后（与旧失败路径 `e.stdout + e.stderr` 拼接顺序一致，
 *     classifyRcFailure 按行找首条 Error/FATAL，不受拼接影响）；
 *   - rc = status ?? 1；
 *   - timedOut = signal 非空 或 error.code === 'ETIMEDOUT'；
 *   - timeout 默认单套 10 分钟（第一百三十阶段实测旧套件可能永久挂死，上限太大会把
 *     整批拖死；太短会误杀慢套件）、maxBuffer 64MB、windowsHide、env 透传全不变。
 */
function runChildScript(scriptPath, args, env, opts) {
  const o = opts || {}
  const r = spawnSync(process.execPath, [scriptPath, ...(args || [])], {
    encoding: 'utf8',
    timeout: o.timeout === undefined ? 10 * 60000 : o.timeout,
    maxBuffer: o.maxBuffer === undefined ? 64 * 1024 * 1024 : o.maxBuffer,
    env,
    windowsHide: true
  })
  const out = String(r.stdout || '') + String(r.stderr || '')
  const rc = r.status ?? 1
  const timedOut = Boolean(r.signal) || Boolean(r.error && r.error.code === 'ETIMEDOUT')
  return { ...countMarks(out), rc, out, timedOut }
}

/** 跑一个仓内套件（只跑不记账）：计数 + 原始输出（双流合并）+ 退出码 + 超时标记 */
function execSuite(file, env, extraArgs) {
  return runChildScript(path.join(SUITES_DIR, file), extraArgs || [], env)
}

/**
 * rc≠0 时读日志首条错误并归类（C13 §豁免口）。
 *
 * ENOENT + 仓外绝对路径 ⇒ ENV_MISS（环境缺夹具，不算红，但必须单列）
 * CDP 主应用目标未就绪      ⇒ MULTI_INSTANCE_FAKE_RED（整族假红，不算红，但必须单列）
 * 超时 / 其它               ⇒ 真红
 */
function classifyRcFailure(out, timedOut) {
  if (timedOut) return { cls: 'TIMEOUT', reason: '套件超时（单套 10 分钟上限）' }
  const line = out.split(/\r?\n/).find((l) => /Error:|FATAL|ENOENT/.test(l)) || ''
  if (!line) return { cls: 'TRUE_RED', reason: 'rc≠0 且日志里没有 Error/FATAL 行' }
  if (/CDP 主应用目标未就绪/.test(line)) {
    return { cls: 'MULTI_INSTANCE_FAKE_RED', reason: 'CDP 主应用目标未就绪（整族假红）' }
  }
  const m = /ENOENT[^\n]*?['"]([^'"]+)['"]/.exec(line)
  if (m && path.isAbsolute(m[1])) {
    const p = path.resolve(m[1])
    const fx = path.resolve(FIXTURES_DIR)
    if (!p.toLowerCase().startsWith(fx.toLowerCase() + path.sep)) {
      return { cls: 'ENV_MISS', reason: `夹具缺失（仓外路径）：${m[1]}` }
    }
  }
  return { cls: 'TRUE_RED', reason: line.trim().slice(0, 160) }
}

/**
 * 一个套件跑完后的记账（C13 §什么算红）：
 *   RED    = FAIL>0 或 rc≠0（未被豁免）—— 计入 bad
 *   EXEMPT = rc≠0 但属 ENV_MISS / 整族假红 —— 不计入 bad，但必须出现在 summary 里
 *   ZERO   = PASS=0 且 FAIL=0 且 rc=0 —— 零断言套件，单列，不绿也不红
 *            （K6，C15：全 SKIP 套件也落这里，reason 追加 SKIP=n 防人工误读）
 *   GREEN  = 其余
 */
function account(res) {
  if (res.fail > 0) {
    return { state: 'RED', cls: 'FAIL', reason: `${res.fail} 条断言失败` }
  }
  if (res.rc !== 0) {
    const c = classifyRcFailure(res.out, res.timedOut)
    if (c.cls === 'ENV_MISS' || c.cls === 'MULTI_INSTANCE_FAKE_RED') {
      return { state: 'EXEMPT', cls: c.cls, reason: c.reason }
    }
    return { state: 'RED', cls: c.cls, reason: c.reason }
  }
  if (res.pass === 0) {
    const skipNote = res.skip > 0 ? ` SKIP=${res.skip}` : ''
    return { state: 'ZERO', cls: 'ZERO', reason: `零断言套件（PASS=0 FAIL=0${skipNote} rc=0）` }
  }
  return { state: 'GREEN', cls: '', reason: '' }
}

/**
 * summary 行拼接（K3，C15）：每套恰一行，字段顺序不变 ——
 * `<file>: PASS= FAIL= SKIP= [rc=] [RC_FAIL=1] [class=] [phases=] [phases_skipped=]`。
 * `PASS=`/`FAIL=`/`SKIP=` 恒写（**SKIP=0 也写**，消除「字段缺席≠0」三态歧义，
 * 差分器 regress-diff.cjs:160 的可选组正则对新旧两形态都兼容，stage 1 D2/D3 实证）；
 * `rc=` 仅 rc≠0；`RC_FAIL=1` 仅 RED 且 FAIL=0；`class=` 非 GREEN 全写
 * ⇒ 裸的无标注 `PASS=0 FAIL=0` 行不可能出现。
 */
function buildSummaryLine(file, agg, rc, acc, opts) {
  const phases = opts && opts.phases ? opts.phases.join(',') : ''
  const skipped = opts && opts.skipped && opts.skipped.length ? opts.skipped.join(',') : ''
  let line = `${file}: PASS=${agg.pass} FAIL=${agg.fail} SKIP=${agg.skip}`
  if (rc) line += ` rc=${rc}`
  if (acc.state === 'RED' && agg.fail === 0) line += ' RC_FAIL=1'
  if (acc.cls && acc.state !== 'GREEN') line += ` class=${acc.cls}`
  if (phases) line += ` phases=${phases}`
  if (skipped) line += ` phases_skipped=${skipped} reason=reused_user_instance`
  return line
}

/**
 * 日志收尾行（K4，C15）：`断言合计：P PASS / F FAIL / S SKIP`，S 恒写（含 0）
 * ⇒ 差分器 scanLog「收尾行优先」读到的口径与 summary 恒一致。
 */
function buildTailLine(agg) {
  return `断言合计：${agg.pass} PASS / ${agg.fail} FAIL / ${agg.skip} SKIP`
}

/**
 * 自建日志目录（C16 · C15-F1）。
 *
 * **为什么必须有**：`LOCK_FILE` 就写在 `LOG_DIR` 里。目录不存在时
 * `acquireRunnerLock` 的 `fs.writeFileSync(LOCK_FILE)` 抛 ENOENT ⇒ 顶层 catch
 * 变成「跑批器崩溃：Error: ENOENT …」exit 2 —— 整轮一枪未发（stage 1 探针 A 实测）。
 * 目录自建后：**已存在 ⇒ mkdirSync 递归语义为 no-op ⇒ 行为逐字不变**。
 *
 * 失败（路径被一个文件占用等）**不静默吞掉**：返回 `{ok:false, reason}`，
 * 由调用方打印点名路径的清晰错误并以非 0 退出（无目录 ⇒ 无锁文件 ⇒ 互斥失效）。
 */
function ensureLogDir(dir) {
  try {
    const existed = fs.existsSync(dir)
    fs.mkdirSync(dir, { recursive: true })
    return { ok: true, created: !existed, dir }
  } catch (e) {
    const code = e && e.code ? String(e.code) : 'ERR'
    const msg = e && e.message ? String(e.message) : String(e)
    return { ok: false, created: false, dir, reason: `${code}: ${msg}` }
  }
}

/**
 * 本轮意图载荷（C16 · C15-F4 的数据源）。
 *
 * **为什么必须由跑批器落盘**：差分器只拿到两份 summary，它无从判断「本轮是全量
 * 还是定向重跑」—— 定向重跑时「本轮缺失 99 项」是必然噪声，但差分器分不出噪声与
 * 真漏跑。跑批器是唯一知道意图的一方，落盘后判定是**确定的**，不是靠 mtime/套件数
 * 之类的启发式猜。
 */
function buildRunScope(fields) {
  const f = fields || {}
  return {
    round_id: f.round_id || '',
    started_at: f.started_at || '',
    finished_at: f.finished_at || '',
    picked: Array.isArray(f.picked) ? f.picked.slice() : [],
    only: f.only || '',
    selected: Array.isArray(f.selected) ? f.selected.slice() : [],
    ran: Array.isArray(f.ran) ? f.ran.slice() : []
  }
}

/** 把本轮意图落盘（`LOG_DIR/gui-run-scope.json`）；写不下去只回 ok=false，不影响判定 */
function writeRunScope(logDir, scope) {
  const p = path.join(logDir, 'gui-run-scope.json')
  try {
    fs.writeFileSync(p, JSON.stringify(scope, null, 2) + '\n', 'utf8')
    return { ok: true, path: p }
  } catch (e) {
    return { ok: false, path: p, reason: e && e.message ? String(e.message) : String(e) }
  }
}

/* ---------------- E81 · L1 全量实跑登记自动接线 ---------------- */

/**
 * 登记自动化的**纯函数**部分（E81）：把「本轮产物 + 登记表」变成「要不要登记 / 登记成什么」。
 *
 * 为什么要自动化（AGENTS.md 行 18 的登记义务）：
 *   登记原本是**纯显式调用**（跑完再手敲一次 l1-record-run）⇒ 漏登记 ⇒ 探针基线偏旧
 *   ⇒ 阶段计数偏大 ⇒ 偏保守（多跑全量，而不是少跑）。接进跑批器 ⇒ 跑完即登记，缺口消失。
 *
 * 口径（**收紧**方向：一条都不放宽）：
 *   · 只有**全量轮**登记 —— 定向轮（scope.picked 非空 或 scope.only 非空）⇒ 主动跳过；
 *   · scope 缺失 / selected≠ran / ran≠套件数 ⇒ 校验不过 ⇒ 拒绝登记（照实报，不写盘）；
 *   · 只追加：历史条目逐字不动；stage_ordinal 必须大于现有最大；stage 不许重复登记；
 *   · **纯函数**：不读盘、不写盘 ⇒ 自测可在临时目录里全量覆盖（不起 Electron、不碰真表）。
 *
 * @param {object} input
 * @param {string} input.summaryText 本轮 gui-summary.txt 全文
 * @param {string|null} input.scopeText 本轮 gui-run-scope.json 全文（null = 没落盘）
 * @param {string} input.stage 阶段号（如 'E81'）
 * @param {number} input.stageOrdinal 阶段序（如 302）
 * @param {string} [input.date] 登记日期 YYYY-MM-DD（默认今天）
 * @param {object} input.registry 登记表对象（必须含 runs 数组）
 * @param {string} [input.summaryPath] 写进条目的 summary 路径（仅作留痕）
 * @returns {{status:string, reasons:string[], notes:string[], run:object|null, next:object|null, message:string}}
 *   status ∈ 'missing-args' | 'skipped' | 'rejected' | 'error' | 'recorded'
 */
function planL1AutoRecord (input) {
  const o = input || {}
  const notes = []
  const reasons = []
  const stage = typeof o.stage === 'string' ? o.stage.trim() : ''
  const stageOrdinal = Number(o.stageOrdinal)
  const skip = (status, reason, message) => ({
    status,
    reasons: [reason],
    notes,
    run: null,
    next: null,
    message: message || reason
  })
  if (!stage || !Number.isInteger(stageOrdinal) || stageOrdinal <= 0) {
    return skip(
      'missing-args',
      '未提供 --l1-stage 与 --l1-stage-ordinal（本轮不登记）',
      '    L1 登记：跳过（未提供 --l1-stage / --l1-stage-ordinal）'
    )
  }
  if (o.scopeText === null || o.scopeText === undefined) {
    return skip(
      'skipped',
      '本轮 scope 未落盘 ⇒ 无法判定是否全量轮',
      '    L1 登记：跳过（本轮 scope 未落盘 ⇒ 无法判定是否全量轮）'
    )
  }
  const summary = parseSummary(o.summaryText || '')
  let scope
  try {
    scope = parseScope(o.scopeText)
  } catch (e) {
    return skip(
      'rejected',
      'scope 不是合法 JSON：' + (e && e.message ? String(e.message) : String(e)),
      '    L1 登记：拒绝（scope 不是合法 JSON）'
    )
  }
  // 定向轮 ⇒ 主动跳过（不是 L1 全量，无需登记）
  if (scope.picked > 0 || scope.only !== '') {
    return skip(
      'skipped',
      '这是定向轮（picked=' + scope.picked + " only='" + scope.only + "'），不是 L1 全量",
      "    L1 登记：跳过（本轮是定向轮 picked=" + scope.picked + " only='" + scope.only + "' ⇒ 不是 L1 全量）"
    )
  }
  const verdict = validateRound({ summary, scope, allowTargeted: false, allowMismatch: false })
  for (const n of verdict.notes) notes.push(n)
  if (!verdict.ok) {
    for (const r of verdict.reasons) reasons.push(r)
    return {
      status: 'rejected',
      reasons,
      notes,
      run: null,
      next: null,
      message: '    L1 登记：拒绝（' + verdict.reasons.join('；') + '）'
    }
  }
  const run = {
    stage,
    stage_ordinal: stageOrdinal,
    date: o.date || new Date().toISOString().slice(0, 10),
    suites: summary.suites,
    pass: summary.pass,
    fail: summary.fail,
    skip: summary.skip,
    summary: o.summaryPath ? String(o.summaryPath).replace(/\\/g, '/') : ''
  }
  let next
  try {
    next = appendRun(o.registry, run)
  } catch (e) {
    const msg = e && e.message ? String(e.message) : String(e)
    reasons.push(msg)
    return {
      status: 'error',
      reasons,
      notes,
      run,
      next: null,
      message: '    L1 登记：失败（' + msg + '）'
    }
  }
  return {
    status: 'recorded',
    reasons,
    notes,
    run,
    next,
    message:
      '    L1 登记：已追加 ' + run.stage + '（序 ' + run.stage_ordinal + '）· ' +
      run.suites + ' 套 · PASS ' + run.pass + ' / FAIL ' + run.fail + ' / SKIP ' + run.skip
  }
}

/**
 * 登记自动化的**有盘**部分（E81）：读产物 → 纯函数判定 → 原子写登记表。
 *
 * **失败只告警不崩**：跑批器本身的成败由红套件数决定，不被登记拖累（退出码零变化）。
 *
 * @param {object} opts
 * @param {string} opts.summaryPath 本轮 gui-summary.txt 路径
 * @param {string|null} opts.scopePath 本轮 gui-run-scope.json 路径（null = 没落盘）
 * @param {string} opts.stage 阶段号
 * @param {number} opts.stageOrdinal 阶段序
 * @param {string} opts.registryPath 登记表路径
 * @param {string} [opts.date] 登记日期
 * @param {boolean} [opts.dryRun] 只校验不落盘
 */
function autoRecordL1Run (opts) {
  const o = opts || {}
  const fail = (status, message, reason) => ({
    status,
    reasons: [reason || message],
    notes: [],
    run: null,
    next: null,
    message
  })
  try {
    if (!o.summaryPath || !fs.existsSync(o.summaryPath)) {
      return fail('skipped', '    L1 登记：跳过（读不到本轮 summary）', '读不到 summary')
    }
    let scopeText = null
    if (o.scopePath && fs.existsSync(o.scopePath)) {
      scopeText = fs.readFileSync(o.scopePath, 'utf8')
    }
    if (!fs.existsSync(o.registryPath)) {
      return fail('error', '    L1 登记：失败（读不到登记表：' + o.registryPath + '）', '读不到登记表')
    }
    let registry
    try {
      registry = JSON.parse(fs.readFileSync(o.registryPath, 'utf8'))
    } catch (e) {
      return fail(
        'error',
        '    L1 登记：失败（登记表不是合法 JSON：' + o.registryPath + '）',
        String(e && e.message ? e.message : e)
      )
    }
    const plan = planL1AutoRecord({
      summaryText: fs.readFileSync(o.summaryPath, 'utf8'),
      scopeText,
      stage: o.stage,
      stageOrdinal: o.stageOrdinal,
      date: o.date,
      registry,
      summaryPath: o.summaryPath
    })
    if (plan.status !== 'recorded') return plan
    if (o.dryRun) {
      return {
        status: 'dry-run',
        reasons: plan.reasons,
        notes: plan.notes,
        run: plan.run,
        next: plan.next,
        message: plan.message + '（--l1-dry-run：不落盘）'
      }
    }
    writeAtomic(o.registryPath, JSON.stringify(plan.next, null, 2) + '\n')
    return plan
  } catch (e) {
    const msg = e && e.message ? String(e.message) : String(e)
    return fail('error', '    L1 登记：异常（' + msg + '）—— 不影响本轮跑批结果', msg)
  }
}

/* ---------------- 夹具世代 preflight（C18） ---------------- */

/**
 * 夹具端口口径（**写死**：Stage 1 §7.7）。
 * 9223 / 9231 / 9238 / 9239 **零触碰** —— 这四个是调试端口，不是夹具端口。
 */
const FIXTURE_PORT_PATTERNS = [
  { port: 8897, re: /(?:127\.0\.0\.1|localhost):8897\b/ },
  { port: 8898, re: /(?:127\.0\.0\.1|localhost):8898\b/ }
]

/**
 * 本轮选中的套件里，哪些夹具端口是**必须**的（扫源码里的 8897 / 8898 字面量）。
 *
 * 一个都不需要 ⇒ **整段 preflight 跳过**（零探测、零进程变更、零噪音）。
 * 只按「本轮选中的套件」判定 ⇒ 定向重跑不会去动本轮根本不碰的夹具。
 */
function detectFixturePorts(suiteFiles) {
  const ports = new Set()
  for (const f of suiteFiles || []) {
    let src = ''
    try {
      src = fs.readFileSync(path.join(SUITES_DIR, f), 'utf8')
    } catch {
      continue
    }
    for (const p of FIXTURE_PORT_PATTERNS) {
      if (p.re.test(src)) ports.add(p.port)
    }
  }
  return Array.from(ports).sort((a, b) => a - b)
}

/* ---------------- 主体 ---------------- */

/**
 * C54 · 目标③：跑批结束（**含 fail-closed 早退与异常**）必须回收**本轮自己起的**夹具子进程
 * ⇒ 下一轮不撞端口、不需要手工清理。
 *
 * 红线 11：只回收**自己起的**（action ∈ started/restarted），按 pid **且**命令行双证，
 * 别人起的一律不碰。
 *
 * 登记处放**模块级** ⇒ main() 崩了也能在 catch 里回收（process.exit 不展开栈 ⇒
 * 靠 try/finally 是抓不到的）。
 */
let ownedFixtureRun = null

/** 回收本轮自己起的夹具（幂等：已回收过就不再重复动） */
async function reclaimOwnFixtures(reason) {
  if (!ownedFixtureRun) return
  const { fg, pre } = ownedFixtureRun
  ownedFixtureRun = null
  let out = []
  try {
    out = await fg.reclaimStartedFixtures(pre.fixtures)
  } catch (e) {
    console.log('    提示：夹具回收异常（' + (e && e.message ? e.message : e) + '）')
    return
  }
  for (const r of out) {
    console.log(`    夹具回收 ${r.port}：action=${r.action} pid=${r.pid || '-'} · ${r.reason}`)
  }
  console.log(`    夹具回收完成（${reason}）`)
}

/**
 * C56 · 环 2：**自带实例族（SELF）的实例回收** —— 对称于 reclaimOwnFixtures。
 *
 * 为什么必须补这一段（C56 环 1 一手取证，docs/relay/stage-1-c56-inventory.md §2.2）：
 * 自带实例族的回收此前**只有一条路径** —— 套件自己尾部那行 killInstance；
 * 套件被跑批器的 spawnSync 超时那一刀（或人工 kill）掐死时，这条路径根本不存在
 * ⇒ electron 实例（孙进程）成为**孤儿**、继续占着调试端口、跨批次存活
 * （C55 环 4 实测：残留 6 个 electron.exe + 主进程仍 LISTEN 9233
 *   ⇒ phase106 的「恢复的 URL 与关闭前一致」连到**别人的实例** ⇒ 环境型假红）。
 *
 * 口径：只回收**本轮自己起的** SELF 族实例 ——
 *   - 轮次：登记表里的 roundId 必须等于本轮（别人的轮次不碰）；
 *   - 归属：scope=self（跑批器自己起的 isolated / fixture 实例不碰）；
 *   - 终止：按条目的 --user-data-dir 精确终止 electron（双证：登记表 + 命令行）。
 * 孤儿被回收后从登记表摘掉 ⇒ 表不会无限增长。
 */
let currentRoundId = ''
function reclaimSelfInstances(reason, roundId) {
  const rid = roundId === undefined ? currentRoundId : roundId
  let out = []
  try {
    const { reclaimSandboxInstances } = require(path.join(LIB_DIR, 'launch-sandbox-instance.cjs'))
    out = reclaimSandboxInstances({ scope: 'self', roundId: rid })
  } catch (e) {
    console.log('    提示：自带实例回收异常（' + (e && e.message ? e.message : e) + '）')
    return
  }
  for (const r of out) {
    console.log(
      `    自带实例回收 端口=${r.port}：pid=${r.pid} · 杀掉=${r.killed.length ? r.killed.join(',') : '无'}` +
      ` · 仍存活=${r.stillAlive ? '是' : '否'} · ${reason}`
    )
  }
}

async function main() {
  const all = fs
    .readdirSync(SUITES_DIR)
    .filter((f) => f.endsWith('-e2e.cjs'))
    .sort()

  const args = process.argv.slice(2)
  const roundStartedAt = new Date().toISOString()
  const roundId = `${roundStartedAt.replace(/[:.]/g, '-')}-${process.pid}`
  // C56 · 环 2：本轮轮次号（Catch 路径的回收也要用到 ⇒ 提到模块级）
  currentRoundId = roundId
  if (args.includes('--list')) {
    const self = all.filter((f) => SELF.includes(suiteKey(f)))
    const iso = all.filter((f) => ISOLATED.includes(suiteKey(f)))
    const fix = all.filter((f) => !!fixtureEntryFor(f))
    const real = all.filter(
      (f) =>
        !SELF.includes(suiteKey(f)) &&
        !ISOLATED.includes(suiteKey(f)) &&
        !fixtureEntryFor(f)
    )
    console.log(`SELF(${self.length}): ${self.map(suiteKey).join(', ')}`)
    console.log(`ISOLATED(${iso.length}): ${iso.map(suiteKey).join(', ')}`)
    console.log(`FIXTURE(${fix.length}): ${fix.map(suiteKey).join(', ')}`)
    console.log(`REAL(${real.length}): ${real.map(suiteKey).join(', ')}`)
    return
  }

  const picked = args.filter((a) => !a.startsWith('--'))
  const match = (f) => !picked.length || picked.some((p) => f.includes(p))

  // C24 目录布局：ROOT（跨轮共享）先建并取锁，再建 RUN_DIR（本轮产物）。
  // 锁恒在 ROOT ⇒ 即使用 ECCLAW_LOG_DIR 让每轮产物分目录，并发闸门仍然跨轮生效。
  // 失败一律点名路径并 exit 2（锁由 process.on('exit') 释放）。
  const dirs = resolveLogDirs(process.env, { roundId })
  const lockFile = path.join(dirs.root, LOCK_BASENAME)

  const rootDirState = ensureLogDir(dirs.root)
  if (!rootDirState.ok) {
    console.error(`!! 无法创建日志目录：${dirs.root}（稳定根：锁 / 世代清单 / 夹具 stderr）`)
    console.error(`   原因：${rootDirState.reason}`)
    console.error('   该目录用于放 gui-runner.lock / fixture-generation.json；请先修好这个路径再跑批。')
    process.exit(2)
  }

  // 互斥锁：同一台机器只允许一个跑批器（并发会互相杀 REAL 实例 → 整族假红）
  acquireRunnerLock(lockFile)

  const runDirState = ensureLogDir(dirs.runDir)
  if (!runDirState.ok) {
    console.error(`!! 无法创建日志目录：${dirs.runDir}`)
    console.error(`   原因：${runDirState.reason}`)
    console.error('   该目录用于放 gui-summary.txt / gui-<suite>.log / gui-run-scope.json / gui-run-abort.json；请先修好这个路径再跑批。')
    process.exit(2)
  }
  console.log(`LOG_ROOT=${dirs.root}`)
  console.log(`LOG_DIR=${dirs.runDir}`)
  console.log(
    `    差分器：node tools/regress-diff.cjs <prev>/gui-summary.txt ` +
    `${path.join(dirs.runDir, 'gui-summary.txt')} --logs=${dirs.runDir}`
  )

  // `--only=self|isolated|real|fixture` 只跑一张表（第一百三十阶段：分表补跑时省时间）
  const onlyArg = args.find((a) => a.startsWith('--only='))
  const onlyRaw = onlyArg ? onlyArg.slice('--only='.length) : ''
  // 未知取值按「不限表」处理（与从前一致：老用法只有三种合法值，别的值等于全跑）
  const only = ['self', 'isolated', 'real', 'fixture'].includes(onlyRaw) ? onlyRaw : ''

  // E81 · L1 全量实跑登记自动接线（**可选**参数）：不带 ⇒ 老用法零变化、本轮不登记。
  // `--l1-stage` / `--l1-stage-ordinal` 都给了才登记；只给一个 ⇒ 跳过并提示（不崩）。
  const l1Opt = (name) => {
    const hit = args.find((a) => a.startsWith('--' + name + '='))
    return hit ? hit.slice(name.length + 3) : ''
  }
  const l1Stage = l1Opt('l1-stage').trim()
  const l1StageOrdinalRaw = l1Opt('l1-stage-ordinal').trim()
  const l1RegistryArg = l1Opt('l1-registry').trim()
  const l1Date = l1Opt('l1-date').trim()
  const l1DryRun = args.includes('--l1-dry-run')
  const l1StageOrdinal = l1StageOrdinalRaw ? Number(l1StageOrdinalRaw) : NaN
  const l1RegistryPath = l1RegistryArg
    ? path.resolve(l1RegistryArg)
    : path.join(__dirname, '..', 'docs', 'relay', 'l1-full-runs.json')

  const selfSuites = only && only !== 'self'
    ? []
    : all.filter((f) => SELF.includes(suiteKey(f)) && match(f))
  const isoSuites = only && only !== 'isolated'
    ? []
    : all.filter((f) => ISOLATED.includes(suiteKey(f)) && match(f))
  // 夹具实例族（C42 · F-01）：从 REAL 族**移出**，改由专用实例承载
  // C48 · 第一百九十一阶段：隔离 profile 声明的套件（isolatedProfile）**被命令行点名时按本族跑**。
  // 为什么：这类套件必须连**自己的**专用实例（自有 user-data + 自有宿主桥），
  // 族过滤若把它藏起来 ⇒ `--only=real phase3p` 会「一个都选不中」⇒ 静默跳过（假绿）。
  // 只对 isolatedProfile 声明生效 ⇒ 其它套件的分流逐字不变。
  const namedIsolated = (f) => {
    const e = fixtureEntryFor(f)
    return Boolean(e && e.isolatedProfile) && picked.some((p) => f.includes(p))
  }
  const fixtureSuites = all.filter(
    (f) => !!fixtureEntryFor(f) && match(f) && (only === '' || only === 'fixture' || namedIsolated(f))
  )
  const realSuites = only && only !== 'real'
    ? []
    : all.filter(
        (f) =>
          !SELF.includes(suiteKey(f)) &&
          !ISOLATED.includes(suiteKey(f)) &&
          !fixtureEntryFor(f) &&
          match(f)
      )

  if (!selfSuites.length && !isoSuites.length && !fixtureSuites.length && !realSuites.length) {
    console.error('没有匹配的套件：' + picked.join(', '))
    process.exit(2)
  }

  // 本轮「计划跑」与「实际跑」（C16 · C15-F4 数据源）
  const selectedSuites = [...selfSuites, ...isoSuites, ...fixtureSuites, ...realSuites]
  const ranSuites = []

  /* ★ 夹具世代 preflight（C18 · Stage 1 §8.1）
   *
   * 落点（顺序写死）：ensureLogDir 之后 → acquireRunnerLock 之后 → 套件筛选之后。
   *   ① LOG_DIR 必须先自建（世代清单落在里面，锁文件也在里面）；
   *   ② 必须在互斥锁**之内** —— 两个跑批器并发时若在取锁前各起夹具会互相踩；
   *   ③ 必须知道本轮选了哪些套件 ⇒ 才知道哪些夹具端口是必须的。
   *
   * 失败 ⇒ 显著告警 + 写中止标记 + 写 ABORT-only 摘要（gui-summary.txt，
   * 只含中止标记与夹具属主详情，**不含任何套件 PASS 行** ⇒ 不会成为错误基线）
   * + **拒绝开跑**（exit 2）。
   * ⚠️ 这是与 C17「端口残留只告警、不改退出码」**不同的面**：那是调试端口的环境态，
   *    这是「跑批前提不具备」⇒ 必须 fail-closed。
   */
  const fixturePorts = detectFixturePorts(selectedSuites)
  if (fixturePorts.length) {
    const fg = require(path.join(__dirname, 'fixture-guard.cjs'))
    const pre = await fg.preflight({
      ports: fixturePorts,
      roundStartedAt,
      roundId,
      // 世代清单 / 夹具 stderr 必须跨轮共享 ⇒ 落稳定根，不落本轮目录
      logDir: dirs.root
    })
    // C54 · 目标③：登记「本轮自己起的夹具」⇒ 跑批结束（含 fail-closed 早退）时回收
    ownedFixtureRun = { fg, pre }
    for (const [port, f] of Object.entries(pre.fixtures)) {
      console.log(
        `    夹具 ${port}：state=${f.state} action=${f.action} pid=${f.pid || '-'} creationDate=${f.creationDate || '-'}`
      )
      if (f.drift) {
        console.log(
          `!! 夹具副本漂移：仓内 ${String(f.repoCopySha256).slice(0, 16)} vs Temp ${String(f.tempCopySha256).slice(0, 16)} · 以仓内为准（提示 ≠ 判红）`
        )
      }
    }
    console.log(`    世代清单：${pre.manifestWrite.ok ? pre.manifestWrite.path : '写失败 ' + pre.manifestWrite.reason}`)
    if (!pre.ok) {
      const reason = pre.reasons.join(' | ')
      console.log(`!! 夹具世代 preflight 失败 ⇒ 拒绝开跑（fail-closed）：${reason}`)
      const abortPayload = fg.buildAbortPayload(roundId, roundStartedAt, reason, pre.fixtures)
      const abortPath = path.join(dirs.runDir, 'gui-run-abort.json')
      try {
        fs.writeFileSync(abortPath, JSON.stringify(abortPayload, null, 2) + '\n', 'utf8')
        console.log(`    已写中止标记：${abortPath}`)
      } catch (e) {
        console.log(`    提示：中止标记写不下去（${e && e.message ? e.message : e}）`)
      }
      // C58 · 环 3：abort 分支也写 gui-summary.txt（ABORT-only 摘要：无任何套件 PASS 行
      // ⇒ 差分器不会把它当正常基线；失败诊断信息随 summary 一起留档）
      const sumAbortPath = path.join(dirs.runDir, 'gui-summary.txt')
      try {
        fs.writeFileSync(
          sumAbortPath,
          buildAbortSummary({ roundId, startedAt: roundStartedAt, reason, fixtures: pre.fixtures }),
          'utf8'
        )
        console.log(`    已写中止摘要（ABORT-only，不含套件 PASS 行）：${sumAbortPath}`)
      } catch (e) {
        console.log(`    提示：中止摘要写不下去（${e && e.message ? e.message : e}）`)
      }
      await reclaimOwnFixtures('preflight fail-closed')
      process.exit(2)
    }
  }

  const summary = []
  const zeroList = []        // 零断言套件（PASS=0 FAIL=0 rc=0）
  const exemptList = []      // rc≠0 但属环境缺夹具 / 整族假红（不计红，但不许消失）
  const skippedPhaseList = [] // 阶段没跑全的套件（复用用户实例）
  const skipHeavyList = []   // SKIP ≥ PASS 且 PASS ≥ 1（不判红，但进 Stage 3 复核清单）
  const portResidueList = [] // 调试端口残留（C17：环境态，不计红、不改退出码）
  let totalPass = 0
  let totalFail = 0
  let totalSkip = 0
  let totalRcFail = 0
  let bad = 0

  const baseEnv = {
    ...process.env,
    ECCLAW_SANDBOX: '1', // 抢前台动作按此跳过（铁律 15）
    // C56 · 环 2：轮次号随环境变量下发给套件 ⇒ 套件起的实例在登记表里带 roundId
    // ⇒ 跑批器只回收**本轮自己起的**实例（不碰别人的轮次）
    ECCLAW_RUN_ROUND_ID: roundId,
    ECCLAW_LOCAL_PACKAGES_DIR:
      process.env.ECCLAW_LOCAL_PACKAGES_DIR ||
      path.join(process.env.APPDATA || '', 'ecclaw', 'platform-packages')
  }
  // 跑批器自己起的实例（隔离族 / 夹具族）也要带同一个 roundId（否则表里认不出轮次）
  process.env.ECCLAW_RUN_ROUND_ID = roundId

  // execSuite / classifyRcFailure / account 已提升到模块顶层（C15 可测性改造，
  // 供 tools/run-gui-suites-selftest.cjs require；行为与原嵌套版逐字等价 + K2/K6 裁定）。

  /**
   * 端口残留告警台账（C17 · Stage 1 §4.3）。
   *
   * **不并入 bad / 不并入 totalRcFail / 不改变退出码** —— 端口残留是**环境态**
   * （他人占用 / 跑批器被强杀），不是套件断言红；计成套件红会污染 L1 基线计数口径。
   * 告警必须显著（stdout `!!` 行 + summary 独立小节双写），但只是「显著」，不是「判红」。
   */
  const recordPortResidue = (rel, where) => {
    if (!rel || rel.released || !rel.warning) return rel
    portResidueList.push(`${rel.warning.entry} · 场景=${where}`)
    console.log(rel.warning.stdout)
    console.log(`    场景：${where} · 端口残留属环境态 ⇒ 不计入套件红、不改变本轮退出码`)
    return rel
  }

  /**
   * 汇总一个套件（可能多段）的计数 → 一条 summary 行 + 日志落盘。
   *
   * summary 每套**只出一行**（多段计数合并相加，phase 标行尾）——
   * 差分器 `tools/regress-diff.cjs` 按名字索引 summary，出多行会把同名套件覆盖掉。
   */
  function finishSuite(file, results, opts) {
    const agg = results.reduce(
      (a, r) => ({ pass: a.pass + r.pass, fail: a.fail + r.fail, skip: a.skip + r.skip }),
      { pass: 0, fail: 0, skip: 0 }
    )
    const rc = results.some((r) => r.rc !== 0) ? results.find((r) => r.rc !== 0).rc : 0
    const timedOut = results.some((r) => r.timedOut)
    const merged = { ...agg, rc, out: results.map((r) => r.out).join('\n'), timedOut }

    const acc = account(merged)
    totalPass += agg.pass
    totalFail += agg.fail
    totalSkip += agg.skip
    if (acc.state === 'RED') {
      bad += 1
      if (agg.fail === 0) totalRcFail += 1
    }
    if (acc.state === 'ZERO') zeroList.push(`${file}: ${acc.reason}`)
    if (acc.state === 'EXEMPT') exemptList.push(`${file}: class=${acc.cls} · ${acc.reason}`)
    if (agg.skip >= agg.pass && agg.pass >= 1) {
      skipHeavyList.push(`${file}: SKIP=${agg.skip} PASS=${agg.pass}（条件跳过占多数，进 Stage 3 复核清单）`)
    }

    const skipped = opts && opts.skipped && opts.skipped.length ? opts.skipped.join(',') : ''
    const line = buildSummaryLine(file, agg, rc, acc, opts)
    summary.push(line)
    ranSuites.push(file)
    if (skipped) {
      skippedPhaseList.push(`${file}: phases_skipped=${skipped} · 复用用户实例，不重启（只连不杀是硬约束）`)
    }

    // 日志落盘：多段拼一份，末尾追加汇总行 —— 差分器的 scanLog 优先读收尾行，
    // 追加它可保证「日志口径 == summary 口径」，不会各算各的（K4：SKIP 恒写含 0）。
    const logFile = path.join(dirs.runDir, `gui-${file.replace(/\.cjs$/, '')}.log`)
    const tail = buildTailLine(agg)
    try {
      fs.writeFileSync(logFile, merged.out + '\n' + tail + '\n', 'utf8')
    } catch {
      /* 日志写不下去不影响判定 */
    }

    console.log(`>>> ${line}`)
    if (acc.state === 'RED') {
      console.log(`    判定：红（${acc.cls}）· ${acc.reason}`)
      console.log(
        merged.out.split('\n').filter((l) => l.includes('[*] FAIL')).join('\n')
      )
    } else if (acc.state === 'EXEMPT') {
      console.log(`    判定：豁免不计红（${acc.cls}）· ${acc.reason}`)
    } else if (acc.state === 'ZERO') {
      console.log(`    判定：零断言套件（单列，不绿不红）· ${acc.reason}`)
    }
    return acc
  }

  /* ---- ① 自带实例族：直接跑 ---- */
  for (const f of selfSuites) {
    console.log(`\n===== ${f}（自带实例） =====`)
    finishSuite(f, [execSuite(f, baseEnv, [])], null)
    // C56 · 环 2：每套跑完立即回收**本轮自己起的**自带实例（对称于 reclaimOwnFixtures）
    reclaimSelfInstances(`套件 ${f} 跑完`, roundId)
  }

  /* ---- ② 隔离 profile 共享实例族：跑批器起一个隔离实例 ---- */
  let isoPid = 0
  if (isoSuites.length) {
    console.log(`\n===== 隔离 profile 实例 @${ISOLATED_CDP_PORT} =====`)
    try {
      // 开跑前端口占用预检（C17 · Stage 1 §4.5）：上一轮残留的实例会静默抢走端口。
      await precleanPort(ISOLATED_CDP_PORT, '隔离实例自起前', { record: recordPortResidue })
      isoPid = startIsolatedInstance(ISOLATED_CDP_PORT)
      await sleep(3000)
      for (const f of isoSuites) {
        // 实例掉线就重启（套件自己重启 Electron 会误杀共享实例 → 后面整族假红）
        if (!cdpAlive(ISOLATED_CDP_PORT)) {
          console.log(`!! 隔离实例 @${ISOLATED_CDP_PORT} 已掉线 → 重启`)
          // 停 → 等端口释放 → 再起（C17：旧实现不等就起，新实例可能绑不上旧 socket）
          const rel = await releasePortWithFallback(ISOLATED_CDP_PORT)
          recordPortResidue(rel, '隔离实例掉线重启前')
          isoPid = startIsolatedInstance(ISOLATED_CDP_PORT)
          await sleep(3000)
        }
        const env = { ...baseEnv, ECCLAW_CDP_PORT: String(ISOLATED_CDP_PORT) }
        console.log(`\n===== ${f}（隔离实例） =====`)
        finishSuite(f, [execSuite(f, env, [])], null)
      }
    } finally {
      if (isoPid) {
        // 收尾核验：停 → 等释放 → 兜底二次停机 → 仍未释放则显著告警（C17）
        const rel = await releasePortWithFallback(ISOLATED_CDP_PORT)
        recordPortResidue(rel, '隔离族收尾')
      }
    }
  }

  /* ---- ②' 夹具实例族（C42 · F-01）：每个声明起一个专用实例 ----
   *
   * 契约（与 ISOLATED 族同构，差别只在「env 只给这一个实例」）：
   *   ① 端口预检（绝不碰 9223）→ 起实例（专属 env + 独立端口 + 独立 user-data）；
   *   ② 等 CDP 目标就绪（套件自带的 findTarget 只有 16 s 窗口 ⇒ 起完必须等）；
   *   ③ 套件环境 = baseEnv + 声明 env + ECCLAW_CDP_PORT=该实例端口；
   *   ④ 收尾：停进程 + 等端口释放 + 残留告警（环境态，不计红）；
   *   ⑤ 起实例失败 ⇒ **fail-closed**：该族套件记红（不得静默跳过，否则又是假绿）。
   */
  const fixtureDisabled = String(process.env.ECCLAW_FIXTURE_INSTANCES || '').trim() === '0'
  if (fixtureSuites.length && fixtureDisabled) {
    console.log(
      '!! 夹具实例族已关闭（ECCLAW_FIXTURE_INSTANCES=0）⇒ 跳过本族套件' +
      `（${fixtureSuites.map((f) => suiteKey(f)).join(', ')} 预期红：夹具钩子未启用）`
    )
  }
  for (const entry of FIXTURE_INSTANCES) {
    const suites = fixtureSuites.filter((f) => fixtureEntryFor(f) === entry)
    if (!suites.length) continue
    if (fixtureDisabled) continue
    const {
      launchSandboxInstance,
      stopSandboxInstance,
      resetTempDir,
      waitForCdpTarget
    } = require(path.join(LIB_DIR, 'launch-sandbox-instance.cjs'))
    const userData = path.join(
      process.env.ECCLAW_TEMP_ROOT || 'C:/Temp/ecclaw-verify',
      `l1-fixture-${entry.key}-userdata`
    )
    let pid = 0
    console.log(
      `\n===== 夹具实例族 ${entry.key} @${entry.port}` +
      `（env: ${Object.keys(entry.env).join(', ')} · 独立 user-data） =====`
    )
    try {
      // 开跑前端口占用预检（上一轮残留会静默抢走端口 → 夹具实例绑不上 → 假红）
      await precleanPort(entry.port, `夹具实例自起前 ${entry.key}`, { record: recordPortResidue })
      resetTempDir(userData)
      pid = launchSandboxInstance({
        port: entry.port,
        desktopName: 'ecclaw-t' + entry.port,
        downloadsDir: process.env.ECCLAW_DOWNLOADS_DIR || '',
        userDataDir: userData,
        // C56 · 环 2：scope 标成 fixture ⇒ 跑批器的「自带实例回收」不碰它
        scope: 'fixture',
        // 只给这一个实例的 env（不污染跑批器进程环境、不外溢到 REAL / ISOLATED 实例）
        env: {
          ...entry.env,
          ECCLAW_SANDBOX: '1',
          ECCLAW_LOCAL_PACKAGES_DIR: baseEnv.ECCLAW_LOCAL_PACKAGES_DIR
        }
      }).pid
      // 等渲染层就绪（套件自带的 CDP 目标等待只有 16 s ⇒ 起完必须等）
      await waitForCdpTarget(entry.port, 'out/renderer/index.html', { timeoutMs: 90000 })
      // C48 · 隔离 profile 声明 ⇒ 该实例自带**自己的** MCP 宿主桥（桥接文件写在它自己的
      // user-data 里）⇒ 套件必须连这一套桥 + 把 profile 根切到该目录 ⇒ 断言落点 /
      // partition / cookie 库全在本目录内（真实 profile 零污染）。
      let bridgeFile = ''
      let hostServer = ''
      if (entry.isolatedProfile) {
        bridgeFile = path.join(userData, 'openclaw', '.openclaw', 'host-bridge.json')
        hostServer = path.join(userData, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
        if (!fs.existsSync(hostServer)) {
          // 兜底：仓内 resources（应用启动时会把该脚本复制进状态目录，通常已存在）
          hostServer = path.join(__dirname, '..', 'resources', 'mcp', 'host-server.mjs')
        }
        const bridge = await waitBridgeFile(bridgeFile, 90000)
        if (!bridge) throw new Error(`隔离 profile 的宿主桥接文件未就绪：${bridgeFile}`)
        console.log(
          `    隔离 profile：user-data=${userData} · 桥接文件=${bridgeFile}（port=${bridge.port}）`
        )
      }
      for (const f of suites) {
        const env = { ...baseEnv, ...entry.env, ECCLAW_CDP_PORT: String(entry.port) }
        const suiteArgs = []
        if (entry.isolatedProfile) {
          env.ECCLAW_USERDATA_DIR = userData
          env.ECCLAW_HOST_BRIDGE_FILE = bridgeFile
          suiteArgs.push(hostServer, bridgeFile)
        }
        console.log(
          `\n===== ${f}（夹具实例 @${entry.port}${entry.isolatedProfile ? ' · 隔离 profile' : ''}） =====`
        )
        finishSuite(f, [execSuite(f, env, suiteArgs)], null)
      }
    } catch (e) {
      // fail-closed：实例起不来 ⇒ 该族套件记红并写明原因（不静默跳过）
      const msg = e && e.message ? String(e.message) : String(e)
      console.log(`!! 夹具实例 ${entry.key} @${entry.port} 不可用：${msg}`)
      for (const f of suites) {
        finishSuite(
          f,
          [
            {
              pass: 0,
              fail: 1,
              skip: 0,
              rc: 2,
              out: `[*] FAIL 夹具实例不可用（${entry.key} @${entry.port}）：${msg}\n`,
              timedOut: false
            }
          ],
          null
        )
      }
    } finally {
      if (pid) {
        stopSandboxInstance(pid)
        const rel = await releasePortWithFallback(entry.port)
        recordPortResidue(rel, `夹具族收尾 ${entry.key}`)
      }
    }
  }

  /* ---- ③ 真实 profile 族：连真实实例（优先复用用户的 9223） ---- */
  let realPid = 0
  let realPort = USER_CDP_PORT
  let realReused = false
  const bridgeFile = path.join(REAL_STATE, 'host-bridge.json')
  const hs = hostServerPath()
  if (realSuites.length) {
    if (cdpAlive(USER_CDP_PORT)) {
      realReused = true
      realPort = USER_CDP_PORT
      console.log(`\n===== 真实 profile：复用用户实例 @${USER_CDP_PORT} =====`)
    } else {
      console.log(`\n===== 真实 profile：自起沙箱实例 @${REAL_CDP_PORT}（真实 profile · 虚拟桌面） =====`)
      // 开跑前端口占用预检（C17 · Stage 1 §4.5）：上一轮残留会静默抢走 9238
      // ⇒ 新实例绑不上 ⇒ CDP 目标来自陈旧实例（假红）。**绝不碰 9223**（只连不杀）。
      await precleanPort(REAL_CDP_PORT, 'REAL 自起实例前', { record: recordPortResidue })
      realPid = startRealProfileInstance(REAL_CDP_PORT)
      realPort = REAL_CDP_PORT
      await sleep(6000)
    }
    try {
      let bridge = await waitBridgeFile(bridgeFile, 90000)
      if (!bridge) {
        console.log(`!! 桥接文件未就绪：${bridgeFile}（MCP 宿主桥相关套件会红）`)
      }
      /** 段间重启 REAL 实例（只对自起实例；复用用户实例时绝不动） */
      const restartReal = async () => {
        const prevMtime = fs.existsSync(bridgeFile) ? fs.statSync(bridgeFile).mtimeMs : 0
        // 停 → 等端口释放 → 再起（C17 · Stage 1 §4.5：旧实现不等就起，新实例可能绑不上旧 socket）
        const rel = await releasePortWithFallback(REAL_CDP_PORT)
        recordPortResidue(rel, 'REAL 段间重启前')
        realPid = startRealProfileInstance(REAL_CDP_PORT)
        realPort = REAL_CDP_PORT
        await sleep(6000)
        bridge = await waitBridgeRefreshed(bridgeFile, prevMtime, 90000)
        if (!bridge) bridge = await waitBridgeFile(bridgeFile, 30000)
      }

      for (const f of realSuites) {
        // 实例掉线 → 重启（掉线不重启，后面几十套会整族「CDP 目标未就绪」假红）
        if (!cdpAlive(realPort)) {
          if (realReused) {
            console.log(`!! 用户实例 @${realPort} 已掉线 → 跳过本族剩余套件（不接管用户实例）`)
            break
          }
          console.log(`!! REAL 实例 @${realPort} 已掉线 → 重启`)
          await restartReal()
        }
        const env = {
          ...baseEnv,
          ECCLAW_CDP_PORT: String(realPort),
          ECCLAW_HOST_BRIDGE_FILE: bridgeFile
        }
        console.log(`\n===== ${f}（真实 profile${realReused ? '·复用' : ''}${needsBridge(f) ? ' · 用宿主桥' : ''}） =====`)
        // 套件间状态隔离：跑前快照写操作白名单，跑完还原（防止上一个套件的
        // persistent 白名单让下一个套件「根本不弹卡」而假红）。见 SETTINGS_FILE 注释。
        const allowlistSnapshot = readAllowlistSnapshot()
        const plan = REAL_PHASE_PLANS[f]
        if (!plan) {
          // REAL 族一律带 MCP 宿主桥两参（第一百三十阶段：靠字面量判断会漏 35 套）
          finishSuite(f, [execSuite(f, env, [hs, bridgeFile])], null)
          if (restoreAllowlist(allowlistSnapshot)) {
            console.log('    隔离：已还原写操作白名单（防跨套件污染）')
          }
          continue
        }
        // 多阶段套件：按计划跑；段与段之间重启实例（仅自起实例时）。
        // 复用用户实例时只跑第一段（绝不重启用户实例），其余段进缺段清单。
        const phases = realReused ? [plan[0]] : plan
        const skipped = realReused ? plan.slice(1) : []
        const results = []
        for (let i = 0; i < phases.length; i++) {
          if (i > 0) {
            console.log(`!! ${f} 阶段切换（${phases[i]}）→ 重启 REAL 实例 @${realPort}`)
            await restartReal()
          }
          const res = execSuite(f, env, [hs, bridgeFile, phases[i]])
          results.push(res)
          console.log(
            `>>> ${f} [${phases[i]}]: PASS=${res.pass} FAIL=${res.fail}` +
            `${res.skip ? ` SKIP=${res.skip}` : ''}${res.rc ? ` rc=${res.rc}` : ''}`
          )
        }
        finishSuite(f, results, { phases: phases.slice(0, results.length), skipped })
        if (restoreAllowlist(allowlistSnapshot)) {
          console.log('    隔离：已还原写操作白名单（防跨套件污染）')
        }
      }
    } finally {
      if (realPid) {
        // 收尾核验：停 → 等释放 → 兜底二次停机 → 仍未释放则显著告警（C17）
        const rel = await releasePortWithFallback(REAL_CDP_PORT)
        recordPortResidue(rel, 'REAL 族收尾')
      }
    }
  }

  const sumFile = path.join(dirs.runDir, 'gui-summary.txt')
  // summary 文件 = 每套一行（机器口径）+ 三段单列统计（人看口径）。
  // 单列段的行都缩进两格 ⇒ 差分器按 `^(\S+): PASS=` 解析时不会把它们当成套件。
  const sections = [
    ...summary,
    `=== ZERO: ${zeroList.length} 个零断言套件 ===`,
    ...zeroList.map((z) => `  - ${z}`),
    `=== 缺段: ${skippedPhaseList.length} 个套件阶段未跑全 ===`,
    ...skippedPhaseList.map((z) => `  - ${z}`),
    `=== 豁免: ${exemptList.length} 个套件 rc≠0 但不计红 ===`,
    ...exemptList.map((z) => `  - ${z}`),
    `=== SKIP_HEAVY: ${skipHeavyList.length} 个套件 SKIP≥PASS ===`,
    ...skipHeavyList.map((z) => `  - ${z}`),
    // C17：端口残留独立小节（**不并入任何计数**，且不产出 ^(\S+): PASS= 形态的行 ⇒ 差分器不受影响）
    ...buildPortResidueSection(portResidueList)
  ]
  try {
    fs.writeFileSync(sumFile, sections.join('\n') + '\n', 'utf8')
  } catch {
    /* 忽略 */
  }

  // 本轮意图落盘（C16 · C15-F4）：差分器据此判「定向重跑 vs 全量」。
  // picked/only 为空 ⇒ 全量轮；非空 ⇒ 定向轮。写不下去不影响判定（差分器回落全量口径）。
  const scopePayload = buildRunScope({
    round_id: roundId,
    started_at: roundStartedAt,
    finished_at: new Date().toISOString(),
    picked,
    only,
    selected: selectedSuites,
    ran: ranSuites
  })
  const scopeWrite = writeRunScope(dirs.runDir, scopePayload)
  if (!scopeWrite.ok) {
    console.log(`    提示：本轮意图落盘失败（${scopeWrite.path}：${scopeWrite.reason}）⇒ 差分器将按全量口径判读`)
  }

  // E81 · L1 全量实跑登记自动接线（只追加 · 失败只告警不崩 · **不改跑批退出码**）。
  // 落点：summary 与 scope 都已落盘之后、任何 process.exit 之前 ⇒ 产物齐了才登记。
  // 退出码仍只由红套件数 `bad` 决定（见下方按 bad 判定退出的那行）—— 登记失败不拖累跑批。
  {
    const l1 = autoRecordL1Run({
      summaryPath: sumFile,
      scopePath: scopeWrite.ok ? path.join(dirs.runDir, 'gui-run-scope.json') : null,
      stage: l1Stage,
      stageOrdinal: l1StageOrdinal,
      date: l1Date || undefined,
      registryPath: l1RegistryPath,
      dryRun: l1DryRun
    })
    console.log(l1.message)
  }
  console.log(`\n=== ZERO: ${zeroList.length} 个零断言套件 ===`)
  zeroList.forEach((z) => console.log(`  - ${z}`))
  console.log(`=== 缺段: ${skippedPhaseList.length} 个套件阶段未跑全 ===`)
  skippedPhaseList.forEach((z) => console.log(`  - ${z}`))
  console.log(`=== 豁免: ${exemptList.length} 个套件 rc≠0 但不计红 ===`)
  exemptList.forEach((z) => console.log(`  - ${z}`))
  console.log(`=== SKIP_HEAVY: ${skipHeavyList.length} 个套件 SKIP≥PASS ===`)
  skipHeavyList.forEach((z) => console.log(`  - ${z}`))
  if (portResidueList.length) {
    console.log(`=== 端口残留: ${portResidueList.length} 个调试端口未释放 ===`)
    portResidueList.forEach((z) => console.log(`  - ${z}`))
  }
  console.log(
    `\n=== ALL: ${totalPass} PASS / ${totalFail} FAIL / ${totalSkip} SKIP` +
    `${totalRcFail ? ` / ${totalRcFail} RC_FAIL` : ''}（${bad} 个套件有红）===`
  )
  reclaimSelfInstances('跑批结束')
  await reclaimOwnFixtures('跑批结束')
  process.exit(bad ? 1 : 0)
}

/* ---------------- 导出与入口守卫（C15 可测性改造） ----------------
 * 自测（tools/run-gui-suites-selftest.cjs）require 本文件取纯函数做断言；
 * `require.main === module` 守卫保证 require 时不执行 main()（不抢跑批器锁、
 * 不起任何实例）。CLI 行为零变化：老用法 `node tools/run-gui-suites.cjs
 * [套件名…] / --list / --only=` 仍走 main()。
 */
module.exports = {
  countMarks,
  runChildScript,
  execSuite,
  classifyRcFailure,
  account,
  buildSummaryLine,
  buildTailLine,
  ensureLogDir,
  resolveLogDirs,
  DEFAULT_LOG_ROOT,
  buildRunScope,
  writeRunScope,
  // E81 · L1 全量实跑登记自动接线（纯函数 planL1AutoRecord + 有盘包装 autoRecordL1Run）
  planL1AutoRecord,
  autoRecordL1Run,
  // C42 · F-01：声明式夹具实例族（纯函数 / 可注入 ⇒ 自测不起 Electron）
  FIXTURE_INSTANCES,
  fixtureEntryFor,
  // C18 · 夹具世代 preflight 接入点（纯函数 / 可注入 ⇒ 自测不起 Electron）
  detectFixturePorts,
  // C17 · 端口释放核验（纯函数 / 可注入 ⇒ 自测不起 Electron）
  stopPort,
  defaultPortProbe,
  isPortListening,
  waitPortReleased,
  findPortOwnerPids,
  buildPortResidueWarning,
  buildPortResidueSection,
  buildAbortSummary,
  releasePortWithFallback,
  precleanPort
}

if (require.main === module) {
  main().catch(async (e) => {
    console.error('跑批器崩溃：' + (e && e.stack ? e.stack : e))
    reclaimSelfInstances('跑批器异常')
    await reclaimOwnFixtures('跑批器异常')
    process.exit(2)
  })
}

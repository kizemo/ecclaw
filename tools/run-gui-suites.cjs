/**
 * GUI 回归跑批器（第一百三十阶段：旧套件全量迁入仓内 + profile 分流）。
 *
 * 跑法：
 *   node tools/run-gui-suites.cjs            → 跑全部
 *   node tools/run-gui-suites.cjs phase130   → 只跑名字里含 phase130 的套件
 *   node tools/run-gui-suites.cjs --list     → 只列三张表，不跑
 *
 * ---------------------------------------------------------------------------
 * 三张表（AGENTS.md 铁律 20：**套件该连哪种 profile**）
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
 * 判读铁律：某套件 PASS 突然掉到 2~3 且 rc=2（日志 FATAL 在第 2~3 条断言）=
 * **环境缺夹具**，不是产品缺陷 → 先看日志首条 FATAL 的报错文案。
 * ---------------------------------------------------------------------------
 */
const { execFileSync, spawnSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const SUITES_DIR = path.join(__dirname, 'suites')
const LIB_DIR = path.join(__dirname, 'lib')
const LOG_DIR = process.env.ECCLAW_LOG_DIR || 'C:/Temp/ecclaw-verify'
const REAL_STATE = path.join(
  process.env.APPDATA || '',
  'ecclaw',
  'openclaw',
  '.openclaw'
)

/* ---------------- 三张表 ---------------- */

/** 自带实例族（套件自己起沙箱实例） */
const SELF = [
  'phase98', 'phase99', 'phase100', 'phase102', 'phase103', 'phase105', 'phase106',
  'phase127', 'phase128', 'phase130'
]

/** 隔离 profile 共享实例族（自己造夹具；跑批器起一个隔离实例给全族连） */
const ISOLATED = [
  'phase88', 'phase89', 'phase92-gui', 'phase93-gui', 'phase93-r2-gui', 'phase94-snap'
]

/** 端口 */
const USER_CDP_PORT = 9223 // 用户自己开着的实例（只连、绝不杀）
const ISOLATED_CDP_PORT = Number(process.env.ECCLAW_ISOLATED_CDP_PORT || 9231)
const REAL_CDP_PORT = Number(process.env.ECCLAW_REAL_CDP_PORT || 9238)

/* ---------------- 工具 ---------------- */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** 探某个 CDP 端口有没有活着的实例 */
function cdpAlive(port) {
  try {
    const out = execFileSync(
      'powershell.exe',
      ['-NoProfile', '-Command', `$ErrorActionPreference='SilentlyContinue'; (Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 'http://127.0.0.1:${port}/json/version').Content`],
      { encoding: 'utf8', timeout: 15000, windowsHide: true }
    )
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
  const out = execFileSync('powershell.exe', args, {
    encoding: 'utf8', timeout: 180000, windowsHide: true
  })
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
    userDataDir: userData
  })
  return inst.pid
}

/** 停掉某端口的沙箱实例（只杀带这个调试端口的进程树） */
function stopPort(port) {
  spawnSync(
    'powershell.exe',
    ['-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'stop-sandbox-electron.ps1'), String(port)],
    { timeout: 60000, windowsHide: true }
  )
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

/* ---------------- 主体 ---------------- */

async function main() {
  const all = fs
    .readdirSync(SUITES_DIR)
    .filter((f) => f.endsWith('-e2e.cjs'))
    .sort()

  const args = process.argv.slice(2)
  if (args.includes('--list')) {
    const self = all.filter((f) => SELF.includes(suiteKey(f)))
    const iso = all.filter((f) => ISOLATED.includes(suiteKey(f)))
    const real = all.filter((f) => !SELF.includes(suiteKey(f)) && !ISOLATED.includes(suiteKey(f)))
    console.log(`SELF(${self.length}): ${self.map(suiteKey).join(', ')}`)
    console.log(`ISOLATED(${iso.length}): ${iso.map(suiteKey).join(', ')}`)
    console.log(`REAL(${real.length}): ${real.map(suiteKey).join(', ')}`)
    return
  }

  const picked = args.filter((a) => !a.startsWith('--'))
  const match = (f) => !picked.length || picked.some((p) => f.includes(p))

  // `--only=self|isolated|real` 只跑一张表（第一百三十阶段：分表补跑时省时间）
  const onlyArg = args.find((a) => a.startsWith('--only='))
  const only = onlyArg ? onlyArg.slice('--only='.length) : ''

  const selfSuites = only === 'real' || only === 'isolated'
    ? []
    : all.filter((f) => SELF.includes(suiteKey(f)) && match(f))
  const isoSuites = only === 'self' || only === 'real'
    ? []
    : all.filter((f) => ISOLATED.includes(suiteKey(f)) && match(f))
  const realSuites = only === 'self' || only === 'isolated'
    ? []
    : all.filter(
        (f) => !SELF.includes(suiteKey(f)) && !ISOLATED.includes(suiteKey(f)) && match(f)
      )

  if (!selfSuites.length && !isoSuites.length && !realSuites.length) {
    console.error('没有匹配的套件：' + picked.join(', '))
    process.exit(2)
  }

  const summary = []
  let totalPass = 0
  let totalFail = 0
  let totalSkip = 0
  let bad = 0

  const baseEnv = {
    ...process.env,
    ECCLAW_SANDBOX: '1', // 抢前台动作按此跳过（铁律 15）
    ECCLAW_LOCAL_PACKAGES_DIR:
      process.env.ECCLAW_LOCAL_PACKAGES_DIR ||
      path.join(process.env.APPDATA || '', 'ecclaw', 'platform-packages')
  }

  /** 跑一个套件并记账 */
  function runOne(file, env, extraArgs) {
    const p = path.join(SUITES_DIR, file)
    const logFile = path.join(LOG_DIR, `gui-${file.replace(/\.cjs$/, '')}.log`)
    let out = ''
    let rc = 0
    try {
      out = execFileSync(process.execPath, [p, ...(extraArgs || [])], {
        encoding: 'utf8',
        // 单套上限 10 分钟：第一百三十阶段实测旧套件可能永久挂死（WebSocket 不关 → 事件循环不退出），
        // 上限太大会把整批拖死；太短会误杀慢套件。
        timeout: 10 * 60000,
        maxBuffer: 64 * 1024 * 1024,
        env,
        windowsHide: true
      })
    } catch (e) {
      out = String(e.stdout || '') + String(e.stderr || '')
      rc = e.status ?? 1
    }
    try {
      fs.writeFileSync(logFile, out, 'utf8')
    } catch {
      /* 日志写不下去不影响判定 */
    }
    const pass = (out.match(/\[\*\]\s*PASS/g) || []).length
    const fail = (out.match(/\[\*\]\s*FAIL/g) || []).length
    const skip = (out.match(/\[\*\]\s*SKIP/g) || []).length
    totalPass += pass
    totalFail += fail
    totalSkip += skip
    if (fail) bad += 1
    const line = `${file}: PASS=${pass} FAIL=${fail}${skip ? ` SKIP=${skip}` : ''}${rc ? ` rc=${rc}` : ''}`
    summary.push(line)
    console.log(`>>> ${line}`)
    if (fail) console.log(out.split('\n').filter((l) => l.includes('[*] FAIL')).join('\n'))
    return fail
  }

  /* ---- ① 自带实例族：直接跑 ---- */
  for (const f of selfSuites) {
    console.log(`\n===== ${f}（自带实例） =====`)
    runOne(f, baseEnv, [])
  }

  /* ---- ② 隔离 profile 共享实例族：跑批器起一个隔离实例 ---- */
  let isoPid = 0
  if (isoSuites.length) {
    console.log(`\n===== 隔离 profile 实例 @${ISOLATED_CDP_PORT} =====`)
    try {
      isoPid = startIsolatedInstance(ISOLATED_CDP_PORT)
      await sleep(3000)
      const env = { ...baseEnv, ECCLAW_CDP_PORT: String(ISOLATED_CDP_PORT) }
      for (const f of isoSuites) {
        console.log(`\n===== ${f}（隔离实例） =====`)
        runOne(f, env, [])
      }
    } finally {
      if (isoPid) stopPort(ISOLATED_CDP_PORT)
    }
  }

  /* ---- ③ 真实 profile 族：连真实实例（优先复用用户的 9223） ---- */
  let realPid = 0
  let realPort = USER_CDP_PORT
  if (realSuites.length) {
    let reused = false
    if (cdpAlive(USER_CDP_PORT)) {
      reused = true
      console.log(`\n===== 真实 profile：复用用户实例 @${USER_CDP_PORT} =====`)
    } else {
      console.log(`\n===== 真实 profile：自起沙箱实例 @${REAL_CDP_PORT}（真实 profile · 虚拟桌面） =====`)
      realPid = startRealProfileInstance(REAL_CDP_PORT)
      realPort = REAL_CDP_PORT
      await sleep(6000)
    }
    try {
      const bridgeFile = path.join(REAL_STATE, 'host-bridge.json')
      const hs = hostServerPath()
      const bridge = await waitBridgeFile(bridgeFile, 60000)
      if (!bridge) {
        console.log(`!! 桥接文件未就绪：${bridgeFile}（MCP 宿主桥相关套件会红）`)
      }
      const env = {
        ...baseEnv,
        ECCLAW_CDP_PORT: String(realPort),
        ECCLAW_HOST_BRIDGE_FILE: bridgeFile
      }
      for (const f of realSuites) {
        console.log(`\n===== ${f}（真实 profile${reused ? '·复用' : ''}${needsBridge(f) ? ' · 用宿主桥' : ''}） =====`)
        // REAL 族一律带 MCP 宿主桥两参（第一百三十阶段：靠字面量判断会漏 35 套）
        runOne(f, env, [hs, bridgeFile])
      }
    } finally {
      if (realPid) stopPort(REAL_CDP_PORT)
    }
  }

  const sumFile = path.join(LOG_DIR, 'gui-summary.txt')
  try {
    fs.writeFileSync(sumFile, summary.join('\n') + '\n', 'utf8')
  } catch {
    /* 忽略 */
  }
  console.log(
    `\n=== ALL: ${totalPass} PASS / ${totalFail} FAIL / ${totalSkip} SKIP（${bad} 个套件有红）===`
  )
  process.exit(bad ? 1 : 0)
}

main().catch((e) => {
  console.error('跑批器崩溃：' + (e && e.stack ? e.stack : e))
  process.exit(2)
})

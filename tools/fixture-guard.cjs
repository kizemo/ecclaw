#!/usr/bin/env node
/**
 * 夹具生命周期管理（C18 · stage 2 实施）
 *
 * 用途：把 8897 / 8898 两个验证夹具的「在不在位 / 是哪一代」变成**可机器判定**的事实，
 * 并在跑批器开跑前做**世代 preflight**（消除 C17 §7.1「陈旧夹具 ⇒ 假红」的根因）。
 *
 * ---------------------------------------------------------------------------
 * 为什么必须有（C17 §4 · 7.1 实锤）
 * ---------------------------------------------------------------------------
 *   跑批前要人工起 8897 / 8898 两个 HTTP 夹具。端口被上一代占住时，新夹具
 *   `EADDRINUSE` **立刻静默死掉**（exit code 1，没人查退出码就完全无感），
 *   而**端口仍由上一代进程服务** ⇒ 跑批连到上一代夹具 ⇒ 整族假红。
 *   「端口有应答」**不是**存活判据（陈旧实例照样应答）⇒ 判据必须是属主进程的
 *   `CreationDate` 与本轮起点的比较。
 *
 * ---------------------------------------------------------------------------
 * 世代判据（Stage 1 §6 写死，本文件逐条落地）
 * ---------------------------------------------------------------------------
 *   fresh  ⇔ 属主 CreationDate ≥ 本轮起点 − 2 s
 *   stale  ⇔ 属主命令行匹配夹具脚本名，但 CreationDate < 本轮起点 − 2 s
 *   foreign⇔ 属主命令行**不**匹配夹具脚本名（别人的进程）
 *   missing⇔ 端口没有属主
 *   （CreationDate 取不到 ⇒ 归 foreign ⇒ 不杀、fail-closed）
 *
 * ---------------------------------------------------------------------------
 * 杀进程的安全边界（Stage 1 §7 写死）
 * ---------------------------------------------------------------------------
 *   只杀「进程名 = node.exe」**且**「命令行包含夹具脚本 basename」的端口属主；
 *   kill 前二次确认属主；杀后等端口释放（15 s / 500 ms）。
 *   **禁按端口裸杀**（禁 precleanPort 语义）；foreign 属主一律不杀。
 *
 * ---------------------------------------------------------------------------
 * CLI
 * ---------------------------------------------------------------------------
 *   node tools/fixture-guard.cjs status [--port=8897,8898]
 *   node tools/fixture-guard.cjs ensure [--port=8897,8898]   # 缺失/陈旧 ⇒ 精确重起
 *   node tools/fixture-guard.cjs restart [--port=8897,8898]  # 无条件重起（仍不杀 foreign）
 *   node tools/fixture-guard.cjs --selftest                   # 六形态矩阵（不起 Electron）
 *
 *   退出码：0 = 正常；2 = fail-closed（foreign / 重起失败）；3 = 用法错误。
 *
 * 零新依赖：只用 node 内置 + `powershell.exe`（WMI 取属主）+ `taskkill`（精确停夹具）。
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const net = require('node:net')
const crypto = require('node:crypto')
const { execFileSync, spawn } = require('node:child_process')
// C27：PS 子进程输出统一走解码层（UTF-8 优先 + GBK 回退，判据见 tools/lib/ps-decode.cjs）。
// 捕获形态 = Buffer（原始字节可恢复）；解码语义由解码层单一真源决定，本文件不改其语义。
const { decodePsOutput } = require('./lib/ps-decode.cjs')

/** 仓内夹具目录（真源） */
const FIXTURES_DIR = path.join(__dirname, 'fixtures')
/** 仓外派生物目录（Temp 副本，只做漂移比对，不作真源） */
const TEMP_FIXTURE_DIR = 'C:/Temp/ecclaw-verify'
/** 默认日志目录（与跑批器同一套：ECCLAW_LOG_DIR 优先） */
const DEFAULT_LOG_DIR = process.env.ECCLAW_LOG_DIR || 'C:/Temp/ecclaw-verify'

/** 世代容差（CreationDate 是秒级 ⇒ 带 2 s 容差，Stage 1 §6.1） */
const FRESH_TOLERANCE_MS = 2000
/** 端口释放等待（15 s / 500 ms 轮询，Stage 1 §7.6） */
const PORT_RELEASE_WAIT_MS = 15000
const PORT_RELEASE_POLL_MS = 500
/**
 * 起夹具后等端口起来的预算。
 *
 * C54 · 目标③：旧值 20 s 之所以不够，**不是**夹具真的冷启动要 26~66 s
 * （C54 环 1 实测冷启动 322 ms）—— 是**每次属主探测要 5~7 s**
 * （旧口径 `Get-NetTCPConnection` + `Get-CimInstance`，见 detectPortOwner）
 * ⇒ 20 s 预算被探测吃光，探测再慢一点就只剩一句「等待端口超时」。
 * 现在探测换成 netstat（毫秒级）；但 C53 实测夹具就绪耗时最长到 66 s，
 * 60 s 预算余量不足 ⇒ C58 提到 120 s（相对 66 s 留 54 s 余量）。
 */
const FIXTURE_START_TIMEOUT_MS = 120000

/**
 * 夹具口径表（端口写死；Stage 1 §7.7：夹具端口集合 = {8897, 8898}，
 * 9223 / 9231 / 9238 / 9239 **零触碰**）。
 */
const FIXTURE_SPECS = [
  { port: 8897, script: 'fixture-writer.cjs', basename: 'fixture-writer.cjs' },
  { port: 8898, script: 'fixture-server.cjs', basename: 'fixture-server.cjs' }
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------------- 取数 ---------------- */

/** 文件 sha256（取不到 ⇒ null，不抛） */
function sha256File(p) {
  try {
    return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')
  } catch {
    return null
  }
}

/** 进程还活着吗（Windows 上 process.kill(pid,0) 有效） */
function pidAlive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (e) {
    return Boolean(e && e.code === 'EPERM')
  }
}

/**
 * TCP connect 探针（连得上 = 有人在 LISTENING）。
 *
 * **禁**用「端口有应答」当夹具存活判据（陈旧实例同样应答 ⇒ 假绿，Stage 1 §6.1）。
 */
function probePort(port, timeoutMs = 1500) {
  return new Promise((resolve) => {
    let socket
    try {
      socket = net.connect({ port: Number(port), host: '127.0.0.1' })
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

/**
 * 端口属主探测（三态：**found** / **none** / **unknown**）。
 *
 * C54 · 目标③：旧口径只有「拿到详情」与「拿不到」两态，而「拿不到」有两种完全不同的成因：
 *   - **none**    = 端口确实没人监听（正常态 ⇒ missing ⇒ 该起夹具）；
 *   - **unknown** = 探测本身失败（超时 / 脚本异常 / 输出不可解析）—— 这是**不可判定**态。
 * 旧口径把两者都返回 null ⇒ 调用方把 unknown 误判成 missing ⇒
 * 「端口已被别的进程占着 + 我起的实例 EADDRINUSE 静默死」这条路径
 * 只能报一句「等待端口超时」，**报不出真实属主**（Y4 的硬伤）。
 *
 * 探测口径也换了：旧口径 `Get-NetTCPConnection`（本机实测单次 5~7 s，
 * 两个端口的 preflight 就把 20 s 预算吃光）⇒ 现在用 **netstat -ano**（原生 exe，毫秒级）
 * 取属主 pid，**只有拿到 pid** 才发一条 `Get-CimInstance Win32_Process`（一次查询）
 * 取 Name / CreationDate / CommandLine ⇒ 单次探测落到 1~2 s 量级。
 * 输出格式（`pid|name|creationDate|commandLine`）与解析口径**逐字不变**。
 */
function detectPortOwner(port) {
  const script = [
    "$ErrorActionPreference='SilentlyContinue';",
    "$pids=@();",
    "$ns=@(netstat.exe -ano -p TCP 2>$null);",
    "foreach($l in $ns){ if($l -match '^\\s*TCP\\s+\\S+:" + Number(port) +
      "\\s+\\S+\\s+LISTENING\\s+(\\d+)\\s*$'){ $pids += $Matches[1] } };",
    "$pids=@($pids | Select-Object -Unique);",
    'foreach($p in $pids){',
    '$pr=Get-CimInstance Win32_Process -Filter ("ProcessId=" + $p) -ErrorAction SilentlyContinue;',
    'if($pr){',
    "$cd='';",
    "if($pr.CreationDate){$cd=$pr.CreationDate.ToString('yyyy-MM-ddTHH:mm:ss.fffzzz')};",
    "$pr.ProcessId.ToString() + '|' + $pr.Name + '|' + $cd + '|' + $pr.CommandLine",
    '}',
    '}'
  ].join(' ')
  let out = ''
  try {
    // C27：改 Buffer 捕获 + 既有解码层。
    //   旧形态（encoding:'utf8'）会把 PS5.1 的 cp936 字节按 UTF-8 硬解 ⇒ U+FFFD ⇒ 原始字节不可恢复；
    //   新形态先拿原始字节，再交给 tools/lib/ps-decode.cjs（utf8-first + gbk 回退）。
    //   捕获形态（Buffer）/ '|' 分隔符 / 字段顺序 / 默认 stdio 全部不变。
    out = decodePsOutput(
      execFileSync('powershell.exe', ['-NoProfile', '-Command', script], {
        encoding: 'buffer',
        // E140（2027-01-02）：探测超时上限 20000 → 60000。
        // 实测本机（E140 跑批 preflight 实证据）：`powershell.exe` 冷启动 **4183 ms** +
        // `Get-CimInstance Win32_Process` 单 pid 查询 **~9 s**（WmiPrvSE 累计 CPU 异常高）
        // ⇒ 探测单体 **13358 ms**，对 20 s 上限只剩 6.5 s 余量 ⇒ 机器一有并发负载就
        // ETIMEDOUT ⇒ 被判「属主不可判定」⇒ preflight fail-closed 整批中止
        // （本轮实证：端口 8897 的属主**就是本轮自己起的夹具** pid 939384，却因探测超时被误判）。
        // 只放宽**探测的耐心**，探测语义 / 输出格式 / 解析口径 / fail-closed 判定逐字不变。
        timeout: 60000,
        windowsHide: true
      })
    )
  } catch (e) {
    return {
      status: 'unknown',
      owner: null,
      reason: '探测失败（powershell 调用异常或超时）：' + String(e && e.message ? e.message : e)
    }
  }
  const lines = String(out || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  if (!lines.length) return { status: 'none', owner: null, reason: '端口无监听属主' }
  const line = lines[0]
  const i1 = line.indexOf('|')
  const i2 = line.indexOf('|', i1 + 1)
  const i3 = line.indexOf('|', i2 + 1)
  if (i1 < 0 || i2 < 0 || i3 < 0) {
    return { status: 'unknown', owner: null, reason: '探测输出不可解析：' + line.slice(0, 200) }
  }
  const pid = Number(line.slice(0, i1))
  if (!Number.isFinite(pid) || pid <= 0) {
    return { status: 'unknown', owner: null, reason: '探测输出的 pid 不可用：' + line.slice(0, 200) }
  }
  return {
    status: 'found',
    owner: {
      pid,
      name: line.slice(i1 + 1, i2),
      creationDate: line.slice(i2 + 1, i3),
      commandLine: line.slice(i3 + 1)
    },
    reason: ''
  }
}

/**
 * 端口属主详情（**旧口径的兼容外壳**：拿到详情返回 owner，拿不到返回 null）。
 * 新代码请用 detectPortOwner —— 只有它能区分「没人监听」与「探测失败」。
 */
function findPortOwnerDetail(port) {
  const d = detectPortOwner(port)
  return d.status === 'found' ? d.owner : null
}

/* ---------------- 判定 ---------------- */

/**
 * 「这个属主是我们的夹具吗」= 进程名 node.exe **且** 命令行包含夹具脚本 basename
 * （大小写不敏感；Stage 1 §7.1 两个条件**同时**成立）。
 */
function isFixtureOwner(owner, basename) {
  if (!owner) return false
  const name = String(owner.name || '').toLowerCase()
  if (name !== 'node.exe') return false
  const cmd = String(owner.commandLine || '').toLowerCase()
  return cmd.includes(String(basename).toLowerCase())
}

/** 解析 CreationDate（ISO 字符串 ⇒ 毫秒时间戳；取不到 ⇒ null） */
function parseCreationMs(s) {
  const t = Date.parse(String(s || ''))
  return Number.isFinite(t) ? t : null
}

/**
 * 形态判定（Stage 1 §6 + §8.2）。
 *
 * @param {object|null} owner   端口属主详情（null = 端口无属主）
 * @param {object} spec         夹具口径
 * @param {number} roundStartedAtMs 本轮起点（毫秒）
 * @returns {'missing'|'fresh'|'stale'|'foreign'}
 */
function classifyOwnerState(owner, spec, roundStartedAtMs) {
  if (!owner) return 'missing'
  if (!isFixtureOwner(owner, spec.basename)) return 'foreign'
  const created = parseCreationMs(owner.creationDate)
  // CreationDate 取不到 ⇒ 不可判定 ⇒ 归 foreign（不杀、fail-closed）
  if (created === null) return 'foreign'
  return created >= roundStartedAtMs - FRESH_TOLERANCE_MS ? 'fresh' : 'stale'
}

/* ---------------- 处置 ---------------- */

/**
 * 等端口释放（轮询 TCP 探针；15 s / 500 ms）。
 */
async function waitPortReleased(port, opts) {
  const o = opts || {}
  const timeoutMs = o.timeoutMs === undefined ? PORT_RELEASE_WAIT_MS : o.timeoutMs
  const pollMs = o.pollMs === undefined ? PORT_RELEASE_POLL_MS : o.pollMs
  const probe = o.probe || probePort
  const started = Date.now()
  let attempts = 0
  for (;;) {
    attempts++
    const busy = await probe(port)
    if (!busy) return { released: true, waitedMs: Date.now() - started, attempts }
    if (Date.now() - started >= timeoutMs) {
      return { released: false, waitedMs: Date.now() - started, attempts }
    }
    await sleep(pollMs)
  }
}

/**
 * 精确停掉夹具属主（**只杀命令行匹配的 node.exe 夹具属主**）。
 *
 * kill 前**二次确认**属主（pid + 命令行）⇒ 不一致就放弃并 fail-closed
 * （防「判定后进程换了」的竞态，Stage 1 §7.4）。只停属主本身（不按命令行批量杀）。
 */
function killFixtureOwner(spec, owner) {
  const cur = findPortOwnerDetail(spec.port)
  if (!cur) return { ok: true, pid: owner.pid, reason: '属主已消失（无需停）' }
  if (cur.pid !== owner.pid || !isFixtureOwner(cur, spec.basename)) {
    return {
      ok: false,
      pid: cur.pid,
      reason: '停机前二次确认失败（属主已变或命令行不再匹配夹具脚本名）⇒ 不杀'
    }
  }
  try {
    // C57 · 环 2：显式丢弃 taskkill 三路 stdio，避免 pid 已退出时的 stderr 噪音行；
    // 失败仍走 catch 的 e.status 结构化错误（返回 ok:false + rc）。
    execFileSync('taskkill', ['/PID', String(cur.pid), '/F'], {
      encoding: 'utf8',
      timeout: 20000,
      windowsHide: true,
      stdio: ['ignore', 'ignore', 'ignore']
    })
  } catch (e) {
    const rc = e && typeof e.status === 'number' ? e.status : '?'
    return { ok: false, pid: cur.pid, reason: 'taskkill /PID ' + cur.pid + ' /F 失败（rc=' + rc + '）' }
  }
  return { ok: true, pid: cur.pid, reason: '已精确终止匹配的夹具属主（pid=' + cur.pid + '）' }
}

/**
 * 起夹具（**一律用仓内副本** ⇒ 世代清单里的 scriptSha256 有单一真源）。
 *
 * 关键：**不只看「端口有应答」**，必须取实际属主 pid 与我起的 pid 比对
 * ⇒ 「应答来自别的进程」与「我起的那个 EADDRINUSE 静默死」都能被检出
 * （Stage 1 §8.2 最后一行）。stderr 落 `LOG_DIR/fixture-<port>.err.log`（可回看）。
 */
async function startFixture(spec, opts) {
  const o = opts || {}
  const logDir = o.logDir || DEFAULT_LOG_DIR
  const scriptPath = path.join(FIXTURES_DIR, spec.script)
  if (!fs.existsSync(scriptPath)) {
    return { ok: false, pid: 0, owner: null, reason: '仓内副本缺失：' + scriptPath }
  }
  let errFd = null
  const errLog = path.join(logDir, 'fixture-' + spec.port + '.err.log')
  try {
    fs.mkdirSync(logDir, { recursive: true })
    errFd = fs.openSync(errLog, 'a')
  } catch {
    errFd = null
  }
  let child
  try {
    child = spawn(process.execPath, [scriptPath], {
      detached: true,
      windowsHide: true,
      stdio: ['ignore', 'ignore', errFd === null ? 'ignore' : errFd]
    })
  } catch (e) {
    if (errFd !== null) {
      try {
        fs.closeSync(errFd)
      } catch {
        /* 忽略 */
      }
    }
    return { ok: false, pid: 0, owner: null, reason: 'spawn 失败：' + String(e && e.message ? e.message : e) }
  }
  if (errFd !== null) {
    try {
      fs.closeSync(errFd)
    } catch {
      /* 忽略 */
    }
  }
  const pid = child.pid
  child.unref()
  const timeoutMs = o.timeoutMs === undefined ? FIXTURE_START_TIMEOUT_MS : o.timeoutMs
  const deadline = Date.now() + timeoutMs
  for (;;) {
    // 三态探测：found = 拿到属主；none = 没人监听；unknown = 探测本身失败（不可判定）。
    const d = detectPortOwner(spec.port)
    if (d.status === 'found' && d.owner.pid === pid) {
      return { ok: true, pid, owner: d.owner, reason: '夹具已起来（属主 pid=' + pid + '）' }
    }
    if (d.status === 'found' && d.owner.pid !== pid) {
      return {
        ok: false,
        pid,
        owner: d.owner,
        ownerState: 'foreign',
        reason:
          '端口 ' + spec.port + ' 的属主是别的进程（pid=' + d.owner.pid +
          '，name=' + d.owner.name + '，cmd=' + d.owner.commandLine +
          '）⇒ 我起的实例 EADDRINUSE 静默死'
      }
    }
    const exitCode = child.exitCode
    const childGone = (exitCode !== null && exitCode !== undefined) || !pidAlive(pid)
    if (d.status === 'unknown') {
      // 探测失败 ⇒ 不可判定。**绝不能**降级成「没人监听 ⇒ 再等等」：
      // 旧口径就是这样把 EADDRINUSE 静默死降级成一句「等待端口超时」，报不出真实属主。
      const listening = await probePort(spec.port)
      if (listening) {
        return {
          ok: false,
          pid,
          owner: null,
          ownerState: 'unknown',
          reason:
            '端口 ' + spec.port + ' 已被占用但**属主不可判定**（探测失败：' + d.reason +
            '）⇒ 我起的实例极可能 EADDRINUSE 静默死（exit=' + exitCode +
            '）⇒ fail-closed（不杀任何进程）· stderr 见 ' + errLog
        }
      }
      if (childGone) {
        return {
          ok: false,
          pid,
          owner: null,
          ownerState: 'unknown',
          reason:
            '夹具进程已退出（exit=' + exitCode + '）· 端口 ' + spec.port +
            ' 的属主不可判定（探测失败：' + d.reason + '）⇒ fail-closed · stderr 见 ' + errLog
        }
      }
    }
    if (childGone) {
      // 退出了：最后再探一次属主 —— 有属主就**报出来**（EADDRINUSE 的真实属主）
      const fin = detectPortOwner(spec.port)
      if (fin.status === 'found') {
        return {
          ok: false,
          pid,
          owner: fin.owner,
          ownerState: 'foreign',
          reason:
            '夹具进程已退出（exit=' + exitCode + '）· 端口 ' + spec.port +
            ' 的属主是 pid=' + fin.owner.pid + '（name=' + fin.owner.name +
            '，cmd=' + fin.owner.commandLine + '）⇒ 我起的实例 EADDRINUSE 静默死 · stderr 见 ' + errLog
        }
      }
      return {
        ok: false,
        pid,
        owner: null,
        ownerState: fin.status === 'unknown' ? 'unknown' : 'none',
        reason: '夹具进程已退出（exit=' + exitCode + '）· stderr 见 ' + errLog
      }
    }
    if (Date.now() >= deadline) {
      const fin = detectPortOwner(spec.port)
      return {
        ok: false,
        pid,
        owner: fin.status === 'found' ? fin.owner : null,
        ownerState: fin.status === 'unknown' ? 'unknown' : 'none',
        reason:
          '等待端口 ' + spec.port + ' 超时（' + timeoutMs + 'ms）' +
          (fin.status === 'found'
            ? '· 端口属主 pid=' + fin.owner.pid + '（name=' + fin.owner.name +
              '，cmd=' + fin.owner.commandLine + '）'
            : fin.status === 'unknown' ? '· 属主不可判定（' + fin.reason + '）' : '') +
          ' · stderr 见 ' + errLog
      }
    }
    await sleep(300)
  }
}

/* ---------------- 世代清单 ---------------- */

/** 世代清单落盘（`LOG_DIR/fixture-generation.json`；独立文件，不进 gui-summary.txt） */
function writeGenerationManifest(logDir, manifest) {
  const p = path.join(logDir, 'fixture-generation.json')
  try {
    fs.mkdirSync(logDir, { recursive: true })
    fs.writeFileSync(p, JSON.stringify(manifest, null, 2) + '\n', 'utf8')
    return { ok: true, path: p }
  } catch (e) {
    return { ok: false, path: p, reason: String(e && e.message ? e.message : e) }
  }
}

/**
 * 回收**本轮自己起的**夹具子进程（C54 · 目标③：跑批结束不回收自身夹具子进程
 * ⇒ 下一轮撞端口 ⇒ 只剩一句「wait for port timed out」）。
 *
 * 只回收 action ∈ {started, restarted} 的那些（本轮起的那批）⇒
 * 别人起的 / 上一轮留下的，一律不碰（红线 11：按 pid + 命令行双证，不杀无关进程）。
 * 二次确认走 killFixtureOwner —— 它自己重新取属主，pid **且**命令行都匹配才停，
 * 对不上就放弃（fail-closed，绝不误杀）。
 */
async function reclaimStartedFixtures(fixtures) {
  const out = []
  for (const [port, f] of Object.entries(fixtures || {})) {
    const action = f && f.action
    if (action !== 'started' && action !== 'restarted') {
      out.push({
        port,
        action: 'kept',
        pid: (f && f.pid) || 0,
        reason: '非本轮新起（' + (action || '-') + '）⇒ 不回收'
      })
      continue
    }
    const spec = FIXTURE_SPECS.find((s) => String(s.port) === String(port))
    if (!spec) {
      out.push({ port, action: 'kept', pid: (f && f.pid) || 0, reason: '无夹具口径 ⇒ 不回收' })
      continue
    }
    const killed = killFixtureOwner(spec, {
      pid: f.pid,
      name: f.name || '',
      commandLine: f.commandLine || ''
    })
    let released = false
    if (killed.ok) released = await waitPortReleased(spec.port, {})
    out.push({
      port,
      action: killed.ok ? 'reclaimed' : 'failed',
      pid: f.pid,
      reason:
        killed.reason +
        (killed.ok ? (released ? '· 端口已释放' : '· 端口未释放（可能被别的进程占着）') : '')
    })
  }
  return out
}

/* ---------------- preflight ---------------- */

/**
 * 默认依赖（可注入 ⇒ 自测不起 Electron、不起真夹具、不杀任何进程）
 *
 * C58 · 环 3：生产默认走三态探测 detectOwner（unknown 必须 fail-closed）；
 * findOwner 默认置 null，只给旧自测注入的兼容路径用（findOwner 是函数时才走它）。
 */
const defaultDeps = {
  findOwner: null,
  detectOwner: detectPortOwner,
  killOwner: killFixtureOwner,
  startFixture,
  waitReleased: waitPortReleased,
  probe: probePort
}

/**
 * 单个夹具的世代处置（Stage 1 §8.2 动作矩阵）。
 *
 * missing → 起；fresh → 不动；stale → 精确重起；foreign → 不杀 + fail-closed；
 * 起失败 / 杀不掉 / 端口不释放 → failed + fail-closed。
 */
async function ensureFixture(spec, ctx) {
  const c = ctx
  const scriptPath = path.join(FIXTURES_DIR, spec.script)
  const repoCopySha256 = sha256File(scriptPath)
  const tempCopySha256 = sha256File(path.join(TEMP_FIXTURE_DIR, spec.script))
  const drift =
    tempCopySha256 !== null && repoCopySha256 !== null && tempCopySha256 !== repoCopySha256
  const base = {
    port: spec.port,
    scriptPath,
    scriptSha256: repoCopySha256,
    repoCopySha256,
    tempCopySha256,
    drift,
    pid: 0,
    name: '',
    commandLine: '',
    creationDate: '',
    startedAt: '',
    owner: null,
    previousState: 'unknown'
  }
  let owner
  if (typeof c.findOwner === 'function') {
    // 兼容旧注入口径（既有自测 ①–⑪ 注入 findOwner）
    owner = await c.findOwner(spec.port)
  } else {
    // C58 · 环 3：生产走三态探测（found / none / unknown）
    const d = await (typeof c.detectOwner === 'function'
      ? c.detectOwner(spec.port)
      : { status: 'unknown', owner: null, reason: 'detectOwner 未注入' })
    if (!d || d.status === 'unknown') {
      // unknown = 探测本身失败（不可判定）⇒ fail-closed：不起夹具、不杀进程
      return {
        ...base,
        state: 'failed',
        action: 'aborted',
        ownerState: 'unknown',
        previousState: 'unknown',
        reason:
          '端口 ' + spec.port + ' 属主探测失败（不可判定）⇒ fail-closed（不起夹具、不杀进程）：' +
          ((d && d.reason) || '')
      }
    }
    if (d.status !== 'found' && d.status !== 'none') {
      return {
        ...base,
        state: 'failed',
        action: 'aborted',
        ownerState: 'unknown',
        previousState: 'unknown',
        reason:
          '端口 ' + spec.port + ' 属主探测失败（不可判定）⇒ fail-closed（不起夹具、不杀进程）：' +
          '未知探测状态 ' + String(d.status)
      }
    }
    owner = d.status === 'found' ? d.owner : null
  }
  // C26：留住「分类判定那一刻」的原始分类（事实面）⇒ previousState。
  // force 降级只改处置分支（策略面），**不污染** previousState。
  const classified = classifyOwnerState(owner, spec, c.roundStartedAtMs)
  base.previousState = classified
  let state = classified
  if (c.force && (state === 'fresh' || state === 'stale')) state = 'stale'

  if (state === 'missing') {
    const started = await c.startFixture(spec, { logDir: c.logDir })
    if (!started.ok) {
      return { ...base, state: 'failed', action: 'aborted', reason: started.reason }
    }
    return {
      ...base,
      state: 'fresh',
      action: 'started',
      pid: started.pid,
      name: started.owner ? started.owner.name : '',
      commandLine: started.owner ? started.owner.commandLine : '',
      creationDate: started.owner ? started.owner.creationDate : '',
      startedAt: new Date().toISOString(),
      owner: started.owner || null,
      reason: started.reason
    }
  }

  if (state === 'fresh') {
    return {
      ...base,
      state: 'fresh',
      action: 'none',
      pid: owner.pid,
      name: owner.name,
      creationDate: owner.creationDate,
      startedAt: owner.creationDate,
      reason: '属主 CreationDate 晚于本轮起点 ⇒ 本轮新鲜，不重启'
    }
  }

  if (state === 'foreign') {
    return {
      ...base,
      state: 'foreign',
      action: 'aborted',
      ownerState: 'foreign',
      pid: owner.pid,
      name: owner.name,
      commandLine: owner.commandLine,
      creationDate: owner.creationDate,
      startedAt: owner.creationDate,
      owner: owner,
      reason:
        '端口属主不是夹具（pid=' + owner.pid + '，name=' + owner.name + '，cmd=' + owner.commandLine +
        '）⇒ 不杀、显著告警、拒绝开跑'
    }
  }

  // stale ⇒ 二次确认 → 精确停 → 等释放 → 起
  const killed = await c.killOwner(spec, owner)
  if (!killed.ok) {
    return {
      ...base,
      state: 'failed',
      action: 'aborted',
      pid: owner.pid,
      name: owner.name,
      creationDate: owner.creationDate,
      reason: killed.reason
    }
  }
  const waited = await c.waitReleased(spec.port)
  if (!waited || !waited.released) {
    return {
      ...base,
      state: 'failed',
      action: 'aborted',
      pid: owner.pid,
      name: owner.name,
      creationDate: owner.creationDate,
      reason: '停掉陈旧属主后端口未在预算内释放（waited=' + (waited ? waited.waitedMs : '?') + 'ms）'
    }
  }
  const started = await c.startFixture(spec, { logDir: c.logDir })
  if (!started.ok) {
    return { ...base, state: 'failed', action: 'aborted', pid: owner.pid, reason: started.reason }
  }
  return {
    ...base,
    state: 'fresh',
    action: 'restarted',
    pid: started.pid,
    name: started.owner ? started.owner.name : '',
    creationDate: started.owner ? started.owner.creationDate : '',
    startedAt: new Date().toISOString(),
    reason: killed.reason + '；' + started.reason
  }
}

/**
 * 夹具世代 preflight（跑批器开跑前调用）。
 *
 * @param {object} opts
 *   ports         本轮需要的夹具端口（不需要 ⇒ 整段跳过）
 *   roundStartedAt 本轮起点（ISO）
 *   roundId       本轮 id
 *   logDir        世代清单落盘目录
 *   force         true = 无条件重起（restart 动作用）
 *   deps          依赖注入（自测用）
 */
async function preflight(opts) {
  const o = opts || {}
  const logDir = o.logDir || DEFAULT_LOG_DIR
  const roundStartedAt = o.roundStartedAt || new Date().toISOString()
  const roundStartedAtMs = Date.parse(roundStartedAt)
  const roundId = o.roundId || roundStartedAt.replace(/[:.]/g, '-') + '-' + process.pid
  const ports = Array.isArray(o.ports) ? o.ports.map(Number) : []
  const deps = Object.assign({}, defaultDeps, o.deps || {})
  const fixtures = {}
  const reasons = []
  let aborted = false
  for (const spec of FIXTURE_SPECS) {
    if (!ports.includes(spec.port)) continue
    const r = await ensureFixture(spec, {
      ...deps,
      roundStartedAtMs,
      logDir,
      force: Boolean(o.force)
    })
    fixtures[String(spec.port)] = r
    if (r.state === 'failed' || r.state === 'foreign') {
      aborted = true
      reasons.push('端口 ' + spec.port + '：' + r.reason)
    }
  }
  const manifest = {
    generationId: roundStartedAt.replace(/[:.]/g, '-') + '-' + process.pid,
    roundId,
    roundStartedAt,
    checkedAt: new Date().toISOString(),
    logDir,
    fixtures,
    verdict: aborted ? 'aborted' : 'ok'
  }
  const w = writeGenerationManifest(logDir, manifest)
  return { ok: !aborted, aborted, reasons, manifest, manifestWrite: w, fixtures }
}

/** 中止标记载荷（`LOG_DIR/gui-run-abort.json`；C58 · 环 3 起增补 name/commandLine 属主身份） */
function buildAbortPayload(roundId, startedAt, reason, fixtures) {
  const list = Object.values(fixtures || {}).map((f) => ({
    port: f.port,
    state: f.state,
    action: f.action,
    pid: f.pid,
    // C58 · 环 3：属主身份（name / commandLine）进中止载荷 ⇒ 事后可核验异主是谁
    name: f.name || '',
    commandLine: f.commandLine || '',
    creationDate: f.creationDate,
    reason: f.reason,
    // C26：处置前的世代分类（原始分类，force 不污染）。
    // 不做 || null / ?? '' ⇒ 记录缺该字段时值为 undefined，JSON.stringify 自动省略该键。
    previousState: f.previousState
  }))
  return {
    round_id: roundId || '',
    started_at: startedAt || '',
    reason: reason || '',
    fixtures: list
  }
}

/* ---------------- 自测（六形态矩阵 · 不起 Electron、不起真夹具、不杀任何进程） ---------------- */

async function runSelftest() {
  let pass = 0
  const failures = []
  const check = (name, cond, detail) => {
    if (cond) {
      pass++
      console.log('  PASS ' + name)
    } else {
      failures.push(name)
      console.log('  FAIL ' + name + (detail ? ' :: ' + detail : ''))
    }
  }

  const ROUND_START = Date.parse('2026-12-03T00:30:00.000Z')
  const SELFTEST_LOG_DIR = 'C:/Temp/ecclaw-fixture-guard-selftest'

  const fixtureOwner = (pid, creationIso, basename) => ({
    pid,
    name: 'node.exe',
    creationDate: creationIso,
    commandLine: '"D:\\Program Files\\nodejs\\node.exe" F:\\soft\\00selfmade\\ecclaw\\tools\\fixtures\\' + basename
  })

  /** 假世界：属主 / 停机 / 起夹具 全部可注入 ⇒ 不碰真实进程 */
  const makeWorld = (opts) => {
    const o = opts || {}
    const w = {
      owner: o.owner || null,
      killed: [],
      started: [],
      findOwnerCalls: 0,
      killOk: o.killOk !== false,
      waitReleasedOk: o.waitReleasedOk !== false,
      startMode: o.startMode || 'ok'
    }
    const deps = {
      findOwner: async () => {
        w.findOwnerCalls++
        return w.owner
      },
      killOwner: async (spec, owner) => {
        w.killed.push(owner.pid)
        if (!w.killOk) return { ok: false, reason: 'fake kill refused' }
        w.owner = null
        return { ok: true, reason: 'fake kill' }
      },
      startFixture: async (spec) => {
        w.started.push(spec.port)
        if (w.startMode === 'fail') {
          return { ok: false, pid: 0, owner: null, reason: 'fake start failure（夹具起不来）' }
        }
        if (w.startMode === 'eaddrinuse') {
          const other = {
            pid: 424242,
            name: 'node.exe',
            creationDate: new Date().toISOString(),
            commandLine: '"node.exe" C:\\tmp\\someone-else.cjs'
          }
          w.owner = other
          return {
            ok: false,
            pid: 55555,
            owner: other,
            reason: '端口 ' + spec.port + ' 的属主是别的进程（pid=424242）⇒ 我起的实例 EADDRINUSE 静默死'
          }
        }
        const pid = 50000 + spec.port
        const owner = fixtureOwner(pid, new Date().toISOString(), spec.basename)
        w.owner = owner
        return { ok: true, pid, owner, reason: 'fake start' }
      },
      waitReleased: async () => (w.waitReleasedOk
        ? { released: true, waitedMs: 1, attempts: 1 }
        : { released: false, waitedMs: 999, attempts: 2 }),
      probe: async () => false
    }
    return { w, deps }
  }

  const runOne = async (opts) => {
    const { w, deps } = makeWorld(opts)
    const res = await preflight({
      ports: opts.ports || [opts.port || 8897],
      roundStartedAt: new Date(ROUND_START).toISOString(),
      roundId: 'selftest-round',
      logDir: SELFTEST_LOG_DIR,
      force: opts.force === true,
      deps
    })
    return { res, w }
  }

  console.log('fixture-guard 自测（六形态矩阵）· ' + SELFTEST_LOG_DIR)
  console.log('')

  // ① 缺失 ⇒ 起
  {
    const { res, w } = await runOne({ owner: null })
    const f = res.fixtures['8897']
    check('① 缺失 ⇒ 判定 fresh + action=started', f && f.state === 'fresh' && f.action === 'started',
      JSON.stringify(f))
    check('① 缺失 ⇒ 起了一次 8897', w.started.length === 1 && w.started[0] === 8897, JSON.stringify(w.started))
    check('① 缺失 ⇒ 没有停任何进程', w.killed.length === 0, JSON.stringify(w.killed))
    check('① 缺失 ⇒ 整体 verdict=ok', res.ok === true && res.manifest.verdict === 'ok', JSON.stringify(res.manifest.verdict))
  }

  // ② 新鲜 ⇒ 不重启
  {
    const owner = fixtureOwner(111, new Date(ROUND_START + 1000).toISOString(), 'fixture-writer.cjs')
    const { res, w } = await runOne({ owner })
    const f = res.fixtures['8897']
    check('② 新鲜 ⇒ state=fresh + action=none', f && f.state === 'fresh' && f.action === 'none', JSON.stringify(f))
    check('② 新鲜 ⇒ 不重启（零进程变更）', w.started.length === 0 && w.killed.length === 0,
      JSON.stringify({ started: w.started, killed: w.killed }))
    check('② 新鲜 ⇒ pid 原样保留', f.pid === 111, String(f.pid))
  }

  // ③ 陈旧 ⇒ 精确重起
  {
    const owner = fixtureOwner(222, new Date(ROUND_START - 60000).toISOString(), 'fixture-writer.cjs')
    const { res, w } = await runOne({ owner })
    const f = res.fixtures['8897']
    check('③ 陈旧 ⇒ 重起后 state=fresh + action=restarted',
      f && f.state === 'fresh' && f.action === 'restarted', JSON.stringify(f))
    check('③ 陈旧 ⇒ 只停了匹配的那个属主', w.killed.length === 1 && w.killed[0] === 222, JSON.stringify(w.killed))
    check('③ 陈旧 ⇒ 重起后 pid 变成新 pid（≠ 旧 pid）', f.pid !== 222, String(f.pid))
  }

  // ④ 属主非夹具 ⇒ 不杀 + fail-closed
  {
    const owner = {
      pid: 999,
      name: 'node.exe',
      creationDate: new Date(ROUND_START - 60000).toISOString(),
      commandLine: '"node.exe" C:\\tmp\\decoy-not-a-fixture.cjs'
    }
    const { res, w } = await runOne({ owner })
    const f = res.fixtures['8897']
    check('④ 异主 ⇒ state=foreign + action=aborted', f && f.state === 'foreign' && f.action === 'aborted',
      JSON.stringify(f))
    check('④ 异主 ⇒ 不杀（killed 为空）', w.killed.length === 0, JSON.stringify(w.killed))
    check('④ 异主 ⇒ 不起（started 为空）', w.started.length === 0, JSON.stringify(w.started))
    check('④ 异主 ⇒ 整体 fail-closed（ok=false · verdict=aborted）',
      res.ok === false && res.manifest.verdict === 'aborted', JSON.stringify({ ok: res.ok, verdict: res.manifest.verdict }))
  }

  // ⑤ 重起失败 ⇒ fail-closed
  {
    const owner = fixtureOwner(333, new Date(ROUND_START - 60000).toISOString(), 'fixture-writer.cjs')
    const { res } = await runOne({ owner, startMode: 'fail' })
    const f = res.fixtures['8897']
    check('⑤ 重起失败 ⇒ state=failed + action=aborted', f && f.state === 'failed' && f.action === 'aborted',
      JSON.stringify(f))
    check('⑤ 重起失败 ⇒ 整体 fail-closed', res.ok === false && res.manifest.verdict === 'aborted',
      JSON.stringify({ ok: res.ok }))
  }

  // ⑥ EADDRINUSE 静默死 ⇒ 必须检出（不能带着病开跑）
  {
    const { res, w } = await runOne({ owner: null, startMode: 'eaddrinuse' })
    const f = res.fixtures['8897']
    check('⑥ EADDRINUSE 静默死 ⇒ state=failed + action=aborted',
      f && f.state === 'failed' && f.action === 'aborted', JSON.stringify(f))
    check('⑥ EADDRINUSE 静默死 ⇒ 理由里点明 EADDRINUSE',
      f && /EADDRINUSE/.test(String(f.reason)), f && f.reason)
    check('⑥ EADDRINUSE 静默死 ⇒ 整体 fail-closed（不带着病开跑）', res.ok === false,
      JSON.stringify({ ok: res.ok }))
    check('⑥ EADDRINUSE 静默死 ⇒ 没有误杀任何进程', w.killed.length === 0, JSON.stringify(w.killed))
  }

  // ⑦ 判定边界（classifyOwnerState）
  {
    const spec = FIXTURE_SPECS[0]
    check('⑦ 无属主 ⇒ missing', classifyOwnerState(null, spec, ROUND_START) === 'missing')
    check('⑦ CreationDate 取不到 ⇒ foreign（不可判定 ⇒ 不杀）',
      classifyOwnerState({ pid: 1, name: 'node.exe', creationDate: 'not-a-date', commandLine: 'fixture-writer.cjs' },
        spec, ROUND_START) === 'foreign')
    check('⑦ 进程名不是 node.exe ⇒ foreign',
      classifyOwnerState({ pid: 1, name: 'python.exe', creationDate: new Date().toISOString(), commandLine: 'fixture-writer.cjs' },
        spec, ROUND_START) === 'foreign')
    check('⑦ 命令行不匹配 ⇒ foreign',
      classifyOwnerState({ pid: 1, name: 'node.exe', creationDate: new Date().toISOString(), commandLine: 'other.cjs' },
        spec, ROUND_START) === 'foreign')
    check('⑦ 2 s 容差内算 fresh',
      classifyOwnerState({ pid: 1, name: 'node.exe', creationDate: new Date(ROUND_START - 1500).toISOString(), commandLine: 'fixture-writer.cjs' },
        spec, ROUND_START) === 'fresh')
    check('⑦ 2 s 容差外算 stale',
      classifyOwnerState({ pid: 1, name: 'node.exe', creationDate: new Date(ROUND_START - 3000).toISOString(), commandLine: 'fixture-writer.cjs' },
        spec, ROUND_START) === 'stale')
  }

  // ⑧ 杀进程边界（isFixtureOwner）
  {
    check('⑧ node.exe + basename 命中 ⇒ 是夹具',
      isFixtureOwner({ name: 'node.exe', commandLine: '"node.exe" C:\\x\\fixture-writer.cjs' }, 'fixture-writer.cjs') === true)
    check('⑧ node.exe + 别的脚本 ⇒ 不是夹具',
      isFixtureOwner({ name: 'node.exe', commandLine: '"node.exe" C:\\x\\decoy.cjs' }, 'fixture-writer.cjs') === false)
    check('⑧ 非 node.exe + basename ⇒ 不是夹具',
      isFixtureOwner({ name: 'python.exe', commandLine: 'python fixture-writer.cjs' }, 'fixture-writer.cjs') === false)
  }

  // ⑨ 世代清单形态
  {
    const { res } = await runOne({ owner: null })
    const m = res.manifest
    check('⑨ 清单顶层字段齐全',
      ['generationId', 'roundId', 'roundStartedAt', 'checkedAt', 'logDir', 'fixtures', 'verdict'].every((k) => k in m),
      JSON.stringify(Object.keys(m)))
    const f = m.fixtures['8897']
    check('⑨ 单夹具字段齐全',
      ['port', 'scriptPath', 'scriptSha256', 'pid', 'name', 'creationDate', 'startedAt', 'state', 'action',
        'repoCopySha256', 'tempCopySha256', 'drift', 'previousState'].every((k) => k in f),
      JSON.stringify(Object.keys(f || {})))
    const raw = JSON.stringify(m, null, 2)
    check('⑨ 清单不含 ^(\\S+): PASS= 形态的行（差分器正则不受影响）',
      raw.split(/\r?\n/).every((l) => !/^(\S+):\s*PASS=/.test(l)))
    check('⑨ 清单已落盘（fixture-generation.json）',
      fs.existsSync(path.join(SELFTEST_LOG_DIR, 'fixture-generation.json')))
    check('⑨ 漂移判据与规则一致（drift ⇔ 两副本哈希不同且都存在）',
      f.drift === (f.tempCopySha256 !== null && f.tempCopySha256 !== f.repoCopySha256),
      JSON.stringify({ drift: f.drift, repo: f.repoCopySha256, temp: f.tempCopySha256 }))
    check('⑨ 仓内副本哈希是真源（64 hex）', /^[0-9a-f]{64}$/.test(String(f.repoCopySha256)), String(f.repoCopySha256))
  }

  // ⑩ 本轮不需要夹具 ⇒ 整段跳过（零探测、零噪音）
  {
    const { res, w } = await runOne({ owner: null, ports: [] })
    check('⑩ 空端口集合 ⇒ 不探测属主', w.findOwnerCalls === 0, String(w.findOwnerCalls))
    check('⑩ 空端口集合 ⇒ 清单里没有夹具条目', Object.keys(res.manifest.fixtures).length === 0,
      JSON.stringify(Object.keys(res.manifest.fixtures)))
    const { w: w2 } = await runOne({ owner: null, port: 8897 })
    check('⑩ 需要 8897 ⇒ 探测过一次属主', w2.findOwnerCalls === 1, String(w2.findOwnerCalls))
  }

  // ⑪ previousState（C26 · 处置前的世代分类 = 分类判定那一刻的原始分类）
  //    previousState 是**事实面**（属主在本轮起点时的世代归属）；
  //    state 是**处置后终态**；action 是**处置动作**。三者合起来才是完整叙事。
  {
    const DOMAIN = ['missing', 'fresh', 'stale', 'foreign']
    const staleOwner = () => fixtureOwner(222, new Date(ROUND_START - 60000).toISOString(), 'fixture-writer.cjs')
    const freshOwner = () => fixtureOwner(111, new Date(ROUND_START + 1000).toISOString(), 'fixture-writer.cjs')
    const foreignOwner = () => ({
      pid: 999,
      name: 'node.exe',
      creationDate: new Date(ROUND_START - 60000).toISOString(),
      commandLine: '"node.exe" C:\\tmp\\decoy-not-a-fixture.cjs'
    })

    const cases = []
    const push = async (tag, expected, opts) => {
      const { res } = await runOne(opts)
      cases.push({ tag, expected, f: res.fixtures['8897'], m: res.manifest })
    }
    await push('B1 缺失⇒起', 'missing', { owner: null })
    await push('B2 本轮新鲜⇒不动', 'fresh', { owner: freshOwner() })
    await push('B3 陈旧⇒重起', 'stale', { owner: staleOwner() })
    await push('B4 异主⇒fail-closed', 'foreign', { owner: foreignOwner() })
    await push('B5 陈旧⇒停不掉', 'stale', { owner: staleOwner(), killOk: false })
    await push('B6 陈旧⇒端口未释放', 'stale', { owner: staleOwner(), waitReleasedOk: false })
    await push('B7 缺失⇒起不来', 'missing', { owner: null, startMode: 'fail' })
    await push('B8 force+本轮新鲜⇒重起', 'fresh', { owner: freshOwner(), force: true })
    await push('B9 force+陈旧⇒重起', 'stale', { owner: staleOwner(), force: true })

    for (const c of cases) {
      check('⑪ ' + c.tag + ' ⇒ previousState=' + c.expected,
        c.f && c.f.previousState === c.expected, JSON.stringify(c.f))
    }
    check('⑪ previousState 取值域 ⊆ {missing,fresh,stale,foreign} 且 ≠ failed',
      cases.every((c) => DOMAIN.includes(c.f.previousState) && c.f.previousState !== 'failed'),
      JSON.stringify(cases.map((c) => c.f.previousState)))
    check('⑪ 世代清单里每条夹具记录都带 previousState',
      cases.every((c) => Object.keys(c.m.fixtures).every((p) => 'previousState' in c.m.fixtures[p])),
      JSON.stringify(cases.map((c) => Object.keys(c.m.fixtures))))

    const b3 = cases.find((c) => c.tag.indexOf('B3') === 0).f
    const b8 = cases.find((c) => c.tag.indexOf('B8') === 0).f
    check('⑪ B3 vs B8 可区分（previousState 不同，而 state/action 同形）',
      b3.previousState !== b8.previousState && b3.state === b8.state && b3.action === b8.action,
      JSON.stringify({ b3: { previousState: b3.previousState, state: b3.state, action: b3.action },
        b8: { previousState: b8.previousState, state: b8.state, action: b8.action } }))

    const b5 = cases.find((c) => c.tag.indexOf('B5') === 0).f
    const b6 = cases.find((c) => c.tag.indexOf('B6') === 0).f
    const b7 = cases.find((c) => c.tag.indexOf('B7') === 0).f
    check('⑪ B5/B6/B7 虽同为 failed，但 previousState 分别 stale/stale/missing ⇒ 可区分',
      b5.state === 'failed' && b6.state === 'failed' && b7.state === 'failed' &&
      b5.previousState === 'stale' && b6.previousState === 'stale' && b7.previousState === 'missing',
      JSON.stringify({ b5: b5.previousState, b6: b6.previousState, b7: b7.previousState }))

    // 落盘件也要带（世代清单是本链的产物载体）
    await runOne({ owner: null })
    const onDisk = JSON.parse(fs.readFileSync(path.join(SELFTEST_LOG_DIR, 'fixture-generation.json'), 'utf8'))
    check('⑪ 落盘的世代清单里带 previousState',
      onDisk && onDisk.fixtures && onDisk.fixtures['8897'] &&
      onDisk.fixtures['8897'].previousState === 'missing',
      JSON.stringify(onDisk && onDisk.fixtures && onDisk.fixtures['8897']))
  }

  // ⑫ C58 · 环 3：三态属主探测（unknown ⇒ fail-closed）+ 预算 + 中止载荷
  //    注入 detectOwner 覆盖 defaultDeps 的 detectPortOwner（findOwner: null 关掉旧兼容路径）
  //    ⇒ 全程不跑真实 powershell、不起夹具、不杀任何进程。
  {
    const runWithDetect = async (detectOwner) => {
      const { w, deps } = makeWorld({ owner: null })
      const res = await preflight({
        ports: [8897],
        roundStartedAt: new Date(ROUND_START).toISOString(),
        roundId: 'selftest-c58-r3',
        logDir: SELFTEST_LOG_DIR,
        deps: { ...deps, findOwner: null, detectOwner }
      })
      return { res, w }
    }

    // unknown ⇒ 不可判定 ⇒ fail-closed（不起夹具、不杀进程、previousState=unknown）
    {
      const { res, w } = await runWithDetect(async () => ({
        status: 'unknown',
        owner: null,
        reason: 'fake probe timeout'
      }))
      const f = res.fixtures['8897']
      check('⑫ unknown ⇒ state=failed + action=aborted',
        f && f.state === 'failed' && f.action === 'aborted', JSON.stringify(f))
      check('⑫ unknown ⇒ 不起夹具（started 为空）', w.started.length === 0, JSON.stringify(w.started))
      check('⑫ unknown ⇒ 不杀进程（killed 为空）', w.killed.length === 0, JSON.stringify(w.killed))
      check('⑫ unknown ⇒ reason 含探测原因',
        f && String(f.reason).includes('fake probe timeout'), f && f.reason)
      check('⑫ unknown ⇒ previousState=unknown',
        f && f.previousState === 'unknown', f && String(f.previousState))
    }

    // none ⇒ 按 missing 处置（起夹具）
    {
      const { res, w } = await runWithDetect(async () => ({ status: 'none', owner: null, reason: '' }))
      const f = res.fixtures['8897']
      check('⑫ none ⇒ 按缺失处置：state=fresh + action=started',
        f && f.state === 'fresh' && f.action === 'started', JSON.stringify(f))
      check('⑫ none ⇒ 起了一次夹具 8897',
        w.started.length === 1 && w.started[0] === 8897, JSON.stringify(w.started))
      check('⑫ none ⇒ previousState=missing',
        f && f.previousState === 'missing', f && String(f.previousState))
    }

    // found + 新鲜夹具属主 ⇒ 不动
    {
      const fresh = fixtureOwner(111, new Date(ROUND_START + 1000).toISOString(), 'fixture-writer.cjs')
      const { res, w } = await runWithDetect(async () => ({ status: 'found', owner: fresh, reason: '' }))
      const f = res.fixtures['8897']
      check('⑫ found 新鲜属主 ⇒ state=fresh + action=none',
        f && f.state === 'fresh' && f.action === 'none', JSON.stringify(f))
      check('⑫ found 新鲜属主 ⇒ 不重启（零进程变更）',
        w.started.length === 0 && w.killed.length === 0, JSON.stringify({ started: w.started, killed: w.killed }))
    }

    // 预算：120 s（≥90 s）且已导出
    check('⑫ FIXTURE_START_TIMEOUT_MS = 120000 且 >= 90000',
      FIXTURE_START_TIMEOUT_MS === 120000 && FIXTURE_START_TIMEOUT_MS >= 90000,
      String(FIXTURE_START_TIMEOUT_MS))

    // defaultDeps 接线（源码级：生产默认走 detectOwner 三态探测）
    const selfSrc = fs.readFileSync(__filename, 'utf8')
    check('⑫ defaultDeps 接线 detectOwner: detectPortOwner',
      /detectOwner:\s*detectPortOwner/.test(selfSrc))

    // buildAbortPayload 增补 name / commandLine 字段
    const ab = buildAbortPayload('r-ab', '2026-12-03T00:00:00.000Z', '理由', {
      8898: {
        port: 8898,
        state: 'foreign',
        action: 'aborted',
        pid: 9,
        name: 'node.exe',
        commandLine: '"node.exe" C:\\tmp\\decoy-not-a-fixture.cjs',
        creationDate: 'c',
        reason: '异主'
      }
    })
    check('⑫ buildAbortPayload 条目含 name/commandLine',
      ab.fixtures[0].name === 'node.exe' &&
      ab.fixtures[0].commandLine.includes('decoy-not-a-fixture'),
      JSON.stringify(ab.fixtures[0]))
    const abEmpty = buildAbortPayload('r-ab2', 't', 'r', { 8898: { port: 8898, state: 'foreign' } })
    check('⑫ buildAbortPayload 缺 name/commandLine 时补空串',
      abEmpty.fixtures[0].name === '' && abEmpty.fixtures[0].commandLine === '',
      JSON.stringify(abEmpty.fixtures[0]))
  }

  console.log('')
  console.log('=== 自测结果：PASS ' + pass + ' / FAIL ' + failures.length)
  if (failures.length) {
    for (const f of failures) console.log('  FAILED: ' + f)
    return { pass, failures }
  }
  console.log('=== 全部通过')
  return { pass, failures }
}

/* ---------------- 导出与入口守卫 ---------------- */

module.exports = {
  FIXTURE_SPECS,
  FIXTURE_START_TIMEOUT_MS,
  FRESH_TOLERANCE_MS,
  PORT_RELEASE_WAIT_MS,
  sha256File,
  pidAlive,
  probePort,
  findPortOwnerDetail,
  detectPortOwner,
  isFixtureOwner,
  parseCreationMs,
  classifyOwnerState,
  waitPortReleased,
  killFixtureOwner,
  startFixture,
  writeGenerationManifest,
  ensureFixture,
  preflight,
  reclaimStartedFixtures,
  buildAbortPayload,
  runSelftest
}

if (require.main === module) {
  const argv = process.argv.slice(2)
  if (argv.includes('--selftest')) {
    runSelftest().then(
      (r) => process.exit(r.failures.length ? 1 : 0),
      (e) => {
        console.error('fixture-guard 自测异常：' + (e && e.stack ? e.stack : e))
        process.exit(1)
      }
    )
  } else {
    const action = argv.find((a) => !a.startsWith('--'))
    if (!action || !['status', 'ensure', 'restart'].includes(action)) {
      console.error(
        '用法：node tools/fixture-guard.cjs status|ensure|restart [--port=8897,8898] [--log-dir=<dir>]\n' +
        '      node tools/fixture-guard.cjs --selftest'
      )
      process.exit(3)
    }
    const portArg = argv.find((a) => a.startsWith('--port='))
    const ports = portArg
      ? portArg.slice('--port='.length).split(',').map((s) => Number(s.trim())).filter((n) => Number.isFinite(n))
      : FIXTURE_SPECS.map((s) => s.port)
    const logArg = argv.find((a) => a.startsWith('--log-dir='))
    const logDir = logArg ? logArg.slice('--log-dir='.length) : DEFAULT_LOG_DIR
    ;(async () => {
      if (action === 'status') {
        const nowMs = Date.now()
        for (const spec of FIXTURE_SPECS) {
          if (!ports.includes(spec.port)) continue
          const owner = findPortOwnerDetail(spec.port)
          const state = classifyOwnerState(owner, spec, nowMs)
          const repo = sha256File(path.join(FIXTURES_DIR, spec.script))
          const temp = sha256File(path.join(TEMP_FIXTURE_DIR, spec.script))
          const drift = temp !== null && repo !== null && temp !== repo
          console.log(
            `port=${spec.port} state=${state} pid=${owner ? owner.pid : '-'} name=${owner ? owner.name : '-'}` +
            ` creationDate=${owner ? owner.creationDate : '-'}`
          )
          console.log(`    cmd=${owner ? owner.commandLine : '-'}`)
          console.log(`    script=${spec.script} repoSha256=${repo} tempSha256=${temp} drift=${drift}`)
          if (drift) {
            console.log(
              `!! 夹具副本漂移：仓内 ${String(repo).slice(0, 16)} vs Temp ${String(temp).slice(0, 16)} · 以仓内为准（提示 ≠ 判红）`
            )
          }
        }
        console.log('（status 的 fresh 口径 = 起于 2 s 内；已跑过的夹具会显示 stale —— 那正是「上一轮留下」）')
        process.exit(0)
      }
      const res = await preflight({
        ports,
        roundStartedAt: new Date().toISOString(),
        logDir,
        force: action === 'restart'
      })
      for (const [port, f] of Object.entries(res.fixtures)) {
        console.log(
          `port=${port} state=${f.state} action=${f.action} pid=${f.pid || '-'} creationDate=${f.creationDate || '-'}`
        )
        console.log(`    ${f.reason}`)
        if (f.drift) {
          console.log(
            `!! 夹具副本漂移：仓内 ${String(f.repoCopySha256).slice(0, 16)} vs Temp ${String(f.tempCopySha256).slice(0, 16)} · 以仓内为准（提示 ≠ 判红）`
          )
        }
      }
      console.log(
        '世代清单：' + (res.manifestWrite.ok ? res.manifestWrite.path : '写失败 ' + res.manifestWrite.reason)
      )
      if (!res.ok) {
        console.error('!! 夹具世代 preflight 失败（fail-closed）：' + res.reasons.join(' | '))
        process.exit(2)
      }
      process.exit(0)
    })().catch((e) => {
      console.error('fixture-guard 崩溃：' + (e && e.stack ? e.stack : e))
      process.exit(2)
    })
  }
}

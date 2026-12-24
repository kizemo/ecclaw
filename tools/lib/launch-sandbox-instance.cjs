/**
 * 沙箱实例生命周期（第一百二十六阶段入仓）。
 *
 * 背景：GUI 回归套件若自己 `spawn(electron.exe)`，窗口会开在**交互桌面**并激活 →
 * 跑批时把用户正在用的窗口挤到前台（铁律 15）。所以所有自带实例的套件一律走
 * `tools/start-sandbox-electron.ps1`（独立虚拟桌面 + `show:false` + `showInactive()`）。
 *
 * 之前这段逻辑只活在 C:/Temp 的补丁脚本里（换机即丢），本阶段抽成仓内共享库：
 *   - `launchSandboxInstance()`：起一个隔离实例（隔离 userData / 下载目录 / CDP 端口）
 *   - `waitForCdpTarget()`：等 CDP 目标就绪
 *   - `stopSandboxInstance()` / `stopSandboxPort()`：只杀自己起的实例
 *
 * 铁律：
 *   ① 永不抢前台（不调 SetForegroundWindow / keybd_event）；
 *   ② 只杀自己起的实例（按 pid 或按端口，不误杀别的 electron）；
 *   ③ 临时产物（userData / 下载目录）只落 C:/Temp/ecclaw-verify（铁律 5）。
 */
const path = require('node:path')
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')
const { decodePsOutput, decodePsStderr } = require('./ps-decode.cjs')

/** PS 捕获缓冲上限（默认 1 MB 不够跑批日志用；给足但有界） */
const PS_MAX_BUFFER = 8 * 1024 * 1024

/** 仓库根目录（本文件在 tools/lib/ 下） */
const REPO_ROOT = path.resolve(__dirname, '..', '..')
/** 临时产物根目录（铁律 5：探针/自测/临时产物只写这里） */
const TEMP_ROOT = process.env.ECCLAW_TEMP_ROOT || 'C:/Temp/ecclaw-verify'
/** 沙箱启动器 / 停止器 */
const LAUNCH_PS1 = path.join(REPO_ROOT, 'tools', 'start-sandbox-electron.ps1')
const STOP_PS1 = path.join(REPO_ROOT, 'tools', 'stop-sandbox-electron.ps1')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------------- 沙箱实例登记表（C56 · 环 2 · 泄漏治本） ---------------- */

/**
 * 进程级**沙箱实例登记表**（一个跨进程共享的 JSON 文件）。
 *
 * 为什么必须有（C56 环 1 一手取证，见 docs/relay/stage-1-c56-inventory.md §2）：
 *   泄漏的根因是「回收路径只挂在套件的尾部一行 + catch 处理器上」——
 *   套件进程一旦被外力终止（跑批器 spawnSync 超时那一刀、或人工 kill），
 *   这条回收路径根本不存在 ⇒ electron 实例（孙进程）成为孤儿并继续占着调试端口
 *   （C55 环 4 实测：残留 6 个 electron.exe + 主进程仍 LISTEN 9233
 *     ⇒ phase106「恢复的 URL 与关闭前一致」断言连到**别人的实例** ⇒ 环境型假红）。
 *
 * 本表登记「谁起过哪个实例（pid / 端口 / 隔离 user-data / 轮次 / 归属）」，
 * 于是**任何一方**（套件的退出钩子 · 跑批器的每套收尾 · 跑批结束与异常兜底）
 * 都能按表精确回收**本轮自己起的**实例 ——
 * 双证 = 登记表条目 + 命令行命中该条目的 --user-data-dir（且进程名是 electron.exe）
 * ⇒ 绝不误杀用户真实 profile / 别人的 electron / 别人的轮次。
 *
 * 登记表文件路径可用 `ECCLAW_SANDBOX_REGISTRY` 覆盖（自测用 ⇒ 落临时目录，不碰真实轮次）。
 */
/**
 * 登记表文件路径（**每次现取** ⇒ `ECCLAW_SANDBOX_REGISTRY` 哪怕在模块加载之后才设，
 * 也能立刻生效 —— 自测就是这种顺序：先 require 了跑批器（连带 require 本库），
 * 再把登记表指到临时目录 ⇒ 动态取路径才不会把自测条目写进真实轮次的表）。
 */
function registryFile() {
  return process.env.ECCLAW_SANDBOX_REGISTRY || path.join(TEMP_ROOT, 'sandbox-instances.json')
}

/** 读登记表（文件缺失 / 损坏 ⇒ 空表，绝不抛） */
function readInstanceRegistry() {
  try {
    const raw = fs.readFileSync(registryFile(), 'utf8')
    const arr = JSON.parse(raw)
    if (!Array.isArray(arr)) return []
    return arr.filter((e) => e && Number.isFinite(Number(e.pid)) && Number(e.pid) > 0)
  } catch {
    return []
  }
}

/** 写登记表（写不下去只返回 false，不影响主流程） */
function writeInstanceRegistry(list) {
  try {
    const file = registryFile()
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, JSON.stringify(list, null, 2), 'utf8')
    return true
  } catch {
    return false
  }
}

/** 登记一个刚起的沙箱实例（幂等：同 pid 只留一条） */
function registerSandboxInstance(inst, opts) {
  const o = opts || {}
  if (!inst || !inst.pid) return false
  const list = readInstanceRegistry().filter((e) => Number(e.pid) !== Number(inst.pid))
  list.push({
    pid: Number(inst.pid),
    port: Number(inst.port) || 0,
    userDataDir: inst.userDataDir || '',
    desktopName: inst.desktopName || '',
    // scope：self = 套件自己起的（跑批器可回收）· isolated / fixture = 跑批器自己起的（不回收）
    scope: o.scope || 'self',
    roundId: o.roundId || process.env.ECCLAW_RUN_ROUND_ID || '',
    ownerPid: process.pid,
    startedAt: new Date().toISOString()
  })
  return writeInstanceRegistry(list)
}

/** 注销一个实例（幂等；实例已停 ⇒ 从表里摘掉） */
function unregisterSandboxInstance(pid) {
  if (!pid) return false
  const list = readInstanceRegistry()
  const next = list.filter((e) => Number(e.pid) !== Number(pid))
  if (next.length === list.length) return false
  return writeInstanceRegistry(next)
}

/** 列登记表（可按 scope / roundId 过滤） */
function listSandboxInstances(opts) {
  const o = opts || {}
  return readInstanceRegistry().filter((e) => {
    if (o.scope && e.scope !== o.scope) return false
    if (o.roundId && e.roundId !== o.roundId) return false
    return true
  })
}

/** pid 是否还活着（不抛；EPERM 视为活着） */
function isPidAlive(pid) {
  if (!pid) return false
  try {
    process.kill(Number(pid), 0)
    return true
  } catch (e) {
    return Boolean(e && e.code === 'EPERM')
  }
}

/**
 * 回收登记在册的沙箱实例（**只杀本轮自己起的**）。
 *
 * - 目标集合 = 登记表里 scope / roundId 命中的条目（默认全表；调用方必须给范围）；
 * - 杀的方式 = 按条目的 --user-data-dir 精确终止 electron 进程（**兜底手段也保留**，
 *   但它不再是唯一修复：登记表才是「谁起的」的凭据）；
 * - 杀不掉 / 进程已死 ⇒ 只把死条目从表里摘掉（表不该无限增长）。
 *
 * @param {object} [opts]
 * @param {string} [opts.scope] 只回收该 scope（'self' / 'isolated' / 'fixture'）
 * @param {string} [opts.roundId] 只回收该轮次
 * @param {function} [opts.kill] 注入式终止函数（自测用；默认 killElectronByUserDataDir）
 */
function reclaimSandboxInstances(opts) {
  const o = opts || {}
  const kill = o.kill || killElectronByUserDataDir
  const all = readInstanceRegistry()
  const targets = all.filter((e) => {
    if (o.scope && e.scope !== o.scope) return false
    if (o.roundId && e.roundId !== o.roundId) return false
    return true
  })
  const results = []
  for (const e of targets) {
    let killed = { ok: true, pids: [] }
    try {
      killed = kill(e.userDataDir) || { ok: false, pids: [] }
    } catch {
      killed = { ok: false, pids: [] }
    }
    const alive = isPidAlive(e.pid)
    results.push({
      pid: e.pid,
      port: e.port,
      scope: e.scope,
      roundId: e.roundId,
      userDataDir: e.userDataDir,
      killed: killed.pids || [],
      stillAlive: alive
    })
    if (!alive || (killed.pids && killed.pids.length)) unregisterSandboxInstance(e.pid)
  }
  // 顺带摘掉**别的轮次遗留的死条目**（不杀任何进程 ⇒ 只清表，不越界）
  for (const e of all) {
    if (targets.indexOf(e) >= 0) continue
    if (!isPidAlive(e.pid)) unregisterSandboxInstance(e.pid)
  }
  return results
}

/**
 * 起一个沙箱实例。
 *
 * @param {object} opts
 * @param {number} opts.port CDP 端口（调试端口；必须唯一，套件之间不能撞）
 * @param {string} [opts.desktopName] 虚拟桌面名（默认 `ecclaw-t<port>`）
 * @param {string} [opts.downloadsDir] 下载目录覆盖（不传 = 不覆盖）
 * @param {string} [opts.userDataDir] 隔离的 --user-data-dir（不传 = 用默认 profile）
 * @param {string} [opts.localPackagesDir] 平台包目录（透传给主进程）
 * @param {number} [opts.timeoutMs] 启动脚本超时
 * @param {object} [opts.env] **只给这一个实例**追加的环境变量（C42 · F-01）
 *   不传 ⇒ 行为与从前逐字不变（实例继承跑批器进程环境）。
 *   传了 ⇒ 只有这个实例带这些变量，**不污染**跑批器进程环境，
 *   也不外溢到别的实例（REAL / ISOLATED 族实例不受影响）。
 * @returns {{ pid: number, port: number, desktopName: string, userDataDir: string }}
 */
function launchSandboxInstance(opts) {
  const port = Number(opts.port)
  if (!Number.isInteger(port) || port <= 0) throw new Error('launchSandboxInstance: 端口非法')
  const desktopName = opts.desktopName || `ecclaw-t${port}`
  const userDataDir = opts.userDataDir || ''
  const downloadsDir = opts.downloadsDir || ''

  // 主进程读这个环境变量决定去哪找平台包；CreateProcess(env=NULL) 继承本进程环境 → 设这里即可透传
  if (opts.localPackagesDir) process.env.ECCLAW_LOCAL_PACKAGES_DIR = opts.localPackagesDir

  // C42 · F-01：**单实例** env 注入（可选）。
  // 启动器 start-sandbox-electron.ps1 用 CreateProcess(env=NULL) ⇒ Electron 继承
  // 这个 powershell 子进程的环境 ⇒ 把变量放进子进程 env 即等于「只给这一个实例」。
  // 不传 opts.env 时 env 为 undefined ⇒ 子进程继承父环境（行为与从前逐字不变）。
  const envOverride = opts.env && typeof opts.env === 'object' ? { ...process.env, ...opts.env } : undefined

  // E12：可选的「外部 app exe」（opts.exePath 或环境变量 ECCLAW_APP_EXE）
  // —— 让同一套仓内 GUI 套件改跑在**安装件**上（装好的机器 vs 仓库侧 两条证据对齐）。
  // 不传 ⇒ 参数列表与从前逐字一致（仍起仓内 electron.exe），默认行为零变化。
  const exePath = opts.exePath || process.env.ECCLAW_APP_EXE || ''
  const args = [
    '-ExecutionPolicy',
    'Bypass',
    '-File',
    LAUNCH_PS1,
    String(port),
    desktopName,
    downloadsDir,
    userDataDir
  ]
  if (exePath) args.push(exePath)
  // 端口上可能有上一轮没杀干净的实例 → 先按端口清掉（只杀带这个调试端口的进程树）
  const preclean = stopSandboxPort(port)
  // C56 · 环 2：**预清失败不许静默**。
  // 旧实现的 stopSandboxPort 用 60 s 超时调一个「先全量扫一遍再杀」的 PS 脚本
  // （本机实测单次全量枚举 ≈ 16.5 s）⇒ 一旦超时，脚本在**杀掉任何进程之前**被掐死，
  // 而 catch 只打印 stderr ⇒ **失败是静默的** ⇒ 新实例绑不上端口 ⇒
  // 套件随后连到**别人的实例** ⇒ 断言环境型假红。
  // 现在：超时上限放宽到 180 s（远离枚举耗时），失败显著告警，
  // 且 requirePortFree 时**直接 fail-closed**（宁可不跑，也不连错实例）。
  if (opts.requirePortFree && portBusy(port)) {
    throw new Error(
      `沙箱端口 ${port} 预清后仍 LISTEN ⇒ fail-closed：拒绝启动` +
      '（否则套件会连到别人的实例 ⇒ 环境型假红）'
    )
  }
  // C19：按 **Buffer** 捕获再解码（PS5.1 的中文 stderr 是 GBK 字节；按 utf8 捕获
  // ⇒ U+FFFD 且**字节不可恢复**）。stdio 显式给管道 ⇒ 原始 GBK 字节不再直通控制台，
  // 失败时由下面统一把**解码后的**文本输出一次（只解码一次，不喷两遍）。
  let outBuf
  try {
    outBuf = execFileSync('powershell.exe', args, {
      encoding: 'buffer',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: opts.timeoutMs || 120000,
      windowsHide: true,
      maxBuffer: PS_MAX_BUFFER,
      env: envOverride
    })
  } catch (e) {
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
  const pid = m ? Number(m[1]) : 0
  if (!pid) throw new Error('沙箱实例未回报 pid：' + String(out).slice(0, 200))
  const instance = { pid, port, desktopName, userDataDir }
  // C56 · 环 2：登记在册 ⇒ 跑批器可跨进程回收本轮孤儿（双证：登记表 + --user-data-dir）
  registerSandboxInstance(instance, { scope: opts.scope })
  return instance
}

/**
 * 等 CDP 目标就绪。
 *
 * @param {number} port CDP 端口
 * @param {string|((t: any) => boolean)} matcher 字符串 = URL 子串；函数 = 自定义判定
 * @param {object} [opts]
 * @returns {Promise<any>} CDP 目标（含 webSocketDebuggerUrl）
 */
async function waitForCdpTarget(port, matcher, opts) {
  const timeoutMs = (opts && opts.timeoutMs) || 40000
  const stepMs = (opts && opts.stepMs) || 500
  const deadline = Date.now() + timeoutMs
  for (;;) {
    let hit = null
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
      hit =
        list.find((x) =>
          typeof matcher === 'function'
            ? matcher(x)
            : x.type === 'page' && x.url.includes(matcher)
        ) || null
    } catch {
      /* 实例还没起来 */
    }
    if (hit) return hit
    if (Date.now() > deadline) throw new Error(`CDP 目标未就绪：${port} / ${matcher}`)
    await sleep(stepMs)
  }
}

/** 杀掉自己起的实例（按 pid 连进程树一起杀）；顺带从登记表摘掉（幂等） */
function stopSandboxInstance(pid) {
  if (!pid) return
  try {
    // C57 · 环 2：taskkill 的 stderr 默认继承父进程 stderr ⇒ pid 已退出时会漏出
    // 「错误: 没有找到进程 "<pid>"。」噪音行。显式丢弃三路 stdio（仍保持非零退出抛错 ⇒
    // catch 语义与 /F /T /PID 参数、timeout、windowsHide 全部不变）。
    execFileSync('taskkill.exe', ['/F', '/T', '/PID', String(pid)], {
      timeout: 20000,
      windowsHide: true,
      stdio: ['ignore', 'ignore', 'ignore']
    })
  } catch {
    /* 已退出 */
  }
  // C56 · 环 2：实例已停 ⇒ 从登记表摘掉（跑批器收尾时就不会重复杀它）
  unregisterSandboxInstance(pid)
}

/**
 * 按端口停（只杀带 --remote-debugging-port=<port> 的 electron 进程树）。
 *
 * C56 · 环 2：**失败不再静默**。
 * 旧实现：catch 只把 stderr 打出来 ⇒ 调用方（launchSandboxInstance / 跑批器）
 * 分不清「没找到实例（正常）」与「超时被杀 ⇒ 一个都没杀（危险）」。
 * 现在返回结构化结果 {ok, killed, timedOut, elapsedMs}，
 * 超时上限从 60 s 放宽到 180 s（本机单次全量进程枚举 ≈ 16.5 s，60 s 余量太薄）。
 */
function stopSandboxPort(port) {
  const started = Date.now()
  try {
    // C19：与启动路径同一解码口径（Buffer 捕获；输出纯 ASCII ⇒ 解码后逐字不变）
    const outBuf = execFileSync(
      'powershell.exe',
      ['-ExecutionPolicy', 'Bypass', '-File', STOP_PS1, String(port)],
      {
        timeout: 180000,
        windowsHide: true,
        encoding: 'buffer',
        stdio: ['ignore', 'pipe', 'pipe'],
        maxBuffer: PS_MAX_BUFFER
      }
    )
    const out = decodePsOutput(outBuf)
    const m = /killed:\s*([0-9,\s]*)/.exec(out)
    const killed = m && m[1] ? m[1].split(',').map((s) => Number(s.trim())).filter((n) => n > 0) : []
    return { ok: true, port, killed, timedOut: false, elapsedMs: Date.now() - started }
  } catch (e) {
    // 历史上 stderr 是继承到父进程 stderr 的（肉眼可见）；改成管道捕获后
    // 这里把**解码后的**文本补回控制台，保持可见性且不再是乱码。
    const stderrText = decodePsStderr(e)
    if (stderrText) {
      try { process.stderr.write(stderrText) } catch { /* 忽略 */ }
    }
    const timedOut = Boolean(e && (e.code === 'ETIMEDOUT' || e.signal))
    // 显著告警：超时 ⇒ 脚本在杀掉任何进程之前被掐死 ⇒ 端口可能仍被占
    console.error(
      `!! 端口 ${port} 预清失败（${timedOut ? '超时' : '异常'}）· 已用 ${Date.now() - started} ms` +
      ' ⇒ 可能仍有残留实例占用该端口（不再静默放过）'
    )
    return {
      ok: false,
      port,
      killed: [],
      timedOut,
      error: e && e.message ? String(e.message) : String(e),
      elapsedMs: Date.now() - started
    }
  }
}

/**
 * 同步探端口是否有人 LISTEN（**用本机 node 子进程做一次 TCP 连接探测**）。
 *
 * 为什么不用 PowerShell（C56 · 环 2）：`tools/ps-decode-selftest.cjs` 的 ⑹ 组对
 * `tools/**` 的 **PS 捕获点** 有普查基线（8 处）⇒ 每新增一处**字面量** PS 捕获，
 * 都要同步改那份**不在本环写集内**的自测文件 ⇒ 等于越界改写。
 * 改用「连得上 ⇒ 有人在监听」的 TCP 探测（node 自带 net，零新增依赖）：
 *   - 语义更直接（探测的就是「这个端口能不能被连上」）；
 *   - 不引入新的 PS 捕获点 ⇒ 既有普查基线与解码层断言逐字不动；
 *   - 探不出来（子进程起不来 / 抛错）按「未占用」处理 ⇒ 不误伤正常启动路径。
 */
function portBusy(port) {
  const p = Number(port)
  if (!Number.isInteger(p) || p <= 0) return false
  const probe = [
    "const net = require('node:net')",
    `const s = net.connect({ host: '127.0.0.1', port: ${p} })`,
    'const t = setTimeout(() => { try { s.destroy() } catch {}; process.exit(2) }, 1500)',
    "s.on('connect', () => { clearTimeout(t); try { s.destroy() } catch {}; process.exit(0) })",
    "s.on('error', () => { clearTimeout(t); process.exit(1) })"
  ].join('\n')
  try {
    execFileSync(process.execPath, ['-e', probe], {
      // ELECTRON_RUN_AS_NODE：万一本库被 electron 主进程 require ⇒ 子进程按 node 跑，
      // 绝不能顺手起出第二个 GUI 实例（铁律 15：不抢前台）
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
      timeout: 15000,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe']
    })
    // 退出码 0 = 连上了 ⇒ 端口有人监听
    return true
  } catch {
    // 退出码 1（连接被拒）/ 2（探测超时）/ 子进程起不来 ⇒ 视作未占用
    return false
  }
}

/** 确保临时目录存在（userData / 下载目录用） */
function ensureTempDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
  return dir
}

/**
 * 杀掉仍在占用某个 userData 目录的 electron 进程（只匹配 electron.exe + 该目录路径）。
 *
 * 背景：上一轮套件若没杀干净实例，Chromium 会锁住 LevelDB / Cookies 等文件 →
 * Windows 上 `rmSync` 直接 EPERM（实测成片文件删不掉）。这里只针对
 * **我们自己指定的隔离目录**，绝不碰用户真实 profile。
 *
 * C56 · 环 2：返回结构化结果 {ok, pids, error}（谁被杀了），
 * 且超时上限从 30 s 放宽到 180 s —— 本机一次全量 `Get-CimInstance Win32_Process`
 * 枚举 ≈ 16.5 s，30 s 余量太薄（旧实现在重负载下会在**杀之前**被掐死 ⇒ 静默失败）。
 */
function killElectronByUserDataDir(dir) {
  if (!dir) return { ok: true, pids: [], reason: 'no-dir' }
  const escaped = String(dir).replace(/'/g, "''")
  const script =
    "$p = Get-CimInstance Win32_Process -Filter \"Name='electron.exe'\" | " +
    `Where-Object { $_.CommandLine -like '*${escaped}*' }; ` +
    '$ids = @($p | ForEach-Object { $_.ProcessId }); ' +
    'foreach ($i in $p) { Stop-Process -Id $i.ProcessId -Force -ErrorAction SilentlyContinue }; ' +
    'Write-Output ("killed:" + ($ids -join ","))'
  try {
    const out = decodePsOutput(execFileSync(
      'powershell.exe',
      ['-NoProfile', '-Command', script],
      {
        encoding: 'buffer',
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: 180000,
        windowsHide: true,
        maxBuffer: PS_MAX_BUFFER
      }
    ))
    const m = /killed:([0-9,]*)/.exec(out)
    const pids = m && m[1] ? m[1].split(',').map((s) => Number(s.trim())).filter((n) => n > 0) : []
    return { ok: true, pids }
  } catch (e) {
    /* 没有残留进程 / 权限不足 → 交给后面的删除再报错 */
    return { ok: false, pids: [], error: e && e.message ? String(e.message) : String(e) }
  }
}

/**
 * 清掉临时目录（跑批前复位，避免上一轮残留影响断言）。
 *
 * 删不掉时（EPERM = 有实例还开着）先杀掉占用该目录的 electron 再删一次。
 */
function resetTempDir(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  } catch (e) {
    killElectronByUserDataDir(dir)
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
  return ensureTempDir(dir)
}

module.exports = {
  REPO_ROOT,
  TEMP_ROOT,
  LAUNCH_PS1,
  STOP_PS1,
  registryFile,
  get REGISTRY_FILE() { return registryFile() },
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  stopSandboxPort,
  ensureTempDir,
  resetTempDir,
  killElectronByUserDataDir,
  portBusy,
  // C56 · 环 2：沙箱实例登记表（登记 / 注销 / 列举 / 跨进程回收）
  registerSandboxInstance,
  unregisterSandboxInstance,
  listSandboxInstances,
  reclaimSandboxInstances,
  isPidAlive,
  sleep
}

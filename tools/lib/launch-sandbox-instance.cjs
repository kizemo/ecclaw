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
  // 端口上可能有上一轮没杀干净的实例 → 先按端口清掉（只杀带这个调试端口的进程树）
  stopSandboxPort(port)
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
  return { pid, port, desktopName, userDataDir }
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

/** 杀掉自己起的实例（按 pid 连进程树一起杀） */
function stopSandboxInstance(pid) {
  if (!pid) return
  try {
    execFileSync('taskkill.exe', ['/F', '/T', '/PID', String(pid)], {
      timeout: 20000,
      windowsHide: true
    })
  } catch {
    /* 已退出 */
  }
}

/** 按端口停（只杀带 --remote-debugging-port=<port> 的 electron 进程树） */
function stopSandboxPort(port) {
  try {
    // C19：与启动路径同一解码口径（Buffer 捕获；输出纯 ASCII ⇒ 解码后逐字不变）
    execFileSync(
      'powershell.exe',
      ['-ExecutionPolicy', 'Bypass', '-File', STOP_PS1, String(port)],
      {
        timeout: 60000,
        windowsHide: true,
        encoding: 'buffer',
        stdio: ['ignore', 'pipe', 'pipe'],
        maxBuffer: PS_MAX_BUFFER
      }
    )
  } catch (e) {
    // 历史上 stderr 是继承到父进程 stderr 的（肉眼可见）；改成管道捕获后
    // 这里把**解码后的**文本补回控制台，保持可见性且不再是乱码。
    const stderrText = decodePsStderr(e)
    if (stderrText) {
      try { process.stderr.write(stderrText) } catch { /* 忽略 */ }
    }
    /* 没找到实例 */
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
 */
function killElectronByUserDataDir(dir) {
  if (!dir) return
  const escaped = String(dir).replace(/'/g, "''")
  const script =
    "$p = Get-CimInstance Win32_Process -Filter \"Name='electron.exe'\" | " +
    `Where-Object { $_.CommandLine -like '*${escaped}*' }; ` +
    'foreach ($i in $p) { Stop-Process -Id $i.ProcessId -Force -ErrorAction SilentlyContinue }'
  try {
    execFileSync('powershell.exe', ['-NoProfile', '-Command', script], {
      timeout: 30000,
      windowsHide: true
    })
  } catch {
    /* 没有残留进程 / 权限不足 → 交给后面的删除再报错 */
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
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  stopSandboxPort,
  ensureTempDir,
  resetTempDir,
  killElectronByUserDataDir,
  sleep
}

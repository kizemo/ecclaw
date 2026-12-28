# 沙箱启动器（第一百二十阶段起入仓）：把 ecclaw Electron 实例跑在**独立虚拟桌面**上
#
# 目的：GUI 回归全程不接触当前交互桌面
#   ① 不抢前台焦点（不调用 SetForegroundWindow / keybd_event）→ 不干扰用户手上的其它任务
#   ② 测试窗口不闪现在用户屏幕上
#   ③ 多个会话/多个回归批次可并行，互不抢焦点
#
# 用法：
#   powershell -ExecutionPolicy Bypass -File tools/start-sandbox-electron.ps1 [port] [desktopName]
#   例：powershell -ExecutionPolicy Bypass -File tools/start-sandbox-electron.ps1 9223
#
# 配套：
#   - 套件进程加环境变量 ECCLAW_SANDBOX=1（套件内禁止抢前台的动作据此跳过 / 记 SKIP）
#   - 停沙箱实例：tools/stop-sandbox-electron.ps1 [port]
#
# 注意：沙箱桌面上的窗口**拿不到 OS 级键盘输入**（keybd_event 只发给当前输入桌面），
#      依赖真实按键的断言在沙箱内应记 SKIP，不要当成回归红点。
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$port = if ($args.Count -ge 1) { $args[0] } else { '9223' }
$deskName = if ($args.Count -ge 2) { $args[1] } else { 'ecclaw-test' }
# 第一百二十二阶段：可选下载目录覆盖（第三参 > 现有环境变量）。CreateProcess 传 env=NULL
# → 子进程继承本会话环境，所以设在这里就能透传到 Electron 主进程（downloadRoot 读 ECCLAW_DOWNLOADS_DIR）。
$dlDir = if ($args.Count -ge 3) { $args[2] } else { $env:ECCLAW_DOWNLOADS_DIR }
if ($dlDir) { $env:ECCLAW_DOWNLOADS_DIR = $dlDir }
# sandbox child inherits ECCLAW_SANDBOX=1 -> app shows its window without activating it (never steals foreground).
# keep an explicit value from the parent env so A/B probes can run the legacy (activating) path with ECCLAW_SANDBOX=0.
$env:ECCLAW_SANDBOX = if ($env:ECCLAW_SANDBOX) { $env:ECCLAW_SANDBOX } else { '1' }
# optional 4th arg: isolated --user-data-dir (probe runs; avoids touching the real profile)
$userData = if ($args.Count -ge 4) { $args[3] } else { '' }
# E12: optional 5th arg = external app exe (e.g. the INSTALLED build under Program Files).
# When given, launch that exe instead of the repo electron; cwd = the exe's own folder.
# Purpose: run the repo GUI suites against the installed package, so the
# "installed machine" evidence and the "repo side" evidence can be compared.
# Not given => behaviour is byte-identical to before (repo electron.exe).
$exeOverride = if ($args.Count -ge 5) { $args[4] } else { '' }
$root = Split-Path -Parent $PSScriptRoot
$exe = Join-Path $root 'node_modules\electron\dist\electron.exe'
if ($exeOverride) {
  if (-not (Test-Path -LiteralPath $exeOverride)) { throw "exe override not found: $exeOverride" }
  $exe = $exeOverride
  $root = Split-Path -Parent $exeOverride
}
if (-not (Test-Path $exe)) { throw "找不到 electron.exe：$exe（先 npm install）" }

$src = @'
using System;
using System.Runtime.InteropServices;
public static class EcclawDesk {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  public struct STARTUPINFO {
    public int cb; public string lpReserved; public string lpDesktop; public string lpTitle;
    public int dwX; public int dwY; public int dwXSize; public int dwYSize; public int dwXCountChars;
    public int dwYCountChars; public int dwFillAttribute; public int dwFlags; public short wShowWindow;
    public short cbReserved2; public IntPtr lpReserved2; public IntPtr hStdInput; public IntPtr hStdOutput;
    public IntPtr hStdError;
  }
  [StructLayout(LayoutKind.Sequential)]
  public struct PROCESS_INFORMATION {
    public IntPtr hProcess; public IntPtr hThread; public int dwProcessId; public int dwThreadId;
  }
  [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern IntPtr CreateDesktop(string name, IntPtr dev, IntPtr devmode, int flags, uint access, IntPtr sec);
  [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern IntPtr OpenDesktop(string name, uint access, bool inherit, uint flags);
  [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool CreateProcess(string app, string cmd, IntPtr pa, IntPtr ta, bool inherit,
    uint flags, IntPtr env, string cur, ref STARTUPINFO si, out PROCESS_INFORMATION pi);
}
'@
if (-not ([System.Management.Automation.PSTypeName]'EcclawDesk').Type) { Add-Type -TypeDefinition $src }

# 桌面已存在就复用，否则新建
$h = [EcclawDesk]::CreateDesktop($deskName, [IntPtr]::Zero, [IntPtr]::Zero, 0, 0x10000000, [IntPtr]::Zero)
if ($h -eq [IntPtr]::Zero) { $h = [EcclawDesk]::OpenDesktop($deskName, 0x10000000, $false, 0) }
if ($h -eq [IntPtr]::Zero) { throw "无法创建/打开虚拟桌面 $deskName（win32 err=$([System.Runtime.InteropServices.Marshal]::GetLastWin32Error())）" }

$si = New-Object EcclawDesk+STARTUPINFO
$si.cb = [System.Runtime.InteropServices.Marshal]::SizeOf($si)
$si.lpDesktop = $deskName
$si.dwFlags = 0
$pi = New-Object EcclawDesk+PROCESS_INFORMATION

# 关掉后台节流：虚拟桌面上的窗口可能被判定为「被遮挡/后台」→ 定时器被节流，e2e 会假红
$cmd = '"' + $exe + '" . --remote-debugging-port=' + $port +
  ' --disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling'
if ($userData) { $cmd += ' --user-data-dir="' + $userData + '"' }
# E87：可选原样透传 Electron 命令行参数（如 --force-device-scale-factor=1 作假几何取证）。
# 未设该环境变量 ⇒ 命令行与从前往后逐字一致。
if ($env:ECCLAW_ELECTRON_EXTRA_ARGS) { $cmd += ' ' + $env:ECCLAW_ELECTRON_EXTRA_ARGS }
$ok = [EcclawDesk]::CreateProcess($exe, $cmd, [IntPtr]::Zero, [IntPtr]::Zero, $false, 0, [IntPtr]::Zero, $root, [ref]$si, [ref]$pi)
if (-not $ok) { throw "CreateProcess 失败（win32 err=$([System.Runtime.InteropServices.Marshal]::GetLastWin32Error())）" }
Write-Output ("sandbox electron started: pid=" + $pi.dwProcessId + " desktop=" + $deskName + " cdp=" + $port)
Start-Sleep -Seconds 8

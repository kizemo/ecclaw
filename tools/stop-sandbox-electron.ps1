# 停掉沙箱实例（第一百二十阶段起入仓）
# 只杀**带 --remote-debugging-port=<port> 的 electron 进程树**，不动别的 electron 实例
# 用法：powershell -ExecutionPolicy Bypass -File tools/stop-sandbox-electron.ps1 [port]
#
# C17（第一百六十二阶段 · C16-F6）：改为**单遍扫描**。
#   旧实现：1 + N 次全量 Get-CimInstance Win32_Process（N = 匹配进程数）。
#   Electron 会把 --remote-debugging-port 传给 renderer 子进程 ⇒ N ≈ 2 × 实例数。
#   本机实测单次全量枚举 16.5 s ⇒ 3 个实例 ≈ 7 次扫描 ≈ 63–112 s
#   ⇒ 越过跑批器 tools/run-gui-suites.cjs 的 spawnSync timeout=60000
#   ⇒ 脚本在杀掉任何进程**之前**被 SIGTERM 掐死 ⇒ 端口仍 LISTENING 且失败静默。
#   现在只扫 1 次 ⇒ 约 16.5 s + 2 s ≈ 19 s，稳稳落在 60 s 上限之内。
#
#   语义逐字不变：CLI 不变、杀进程集合不变（匹配进程的直接 electron 子进程 + 匹配进程本体）、
#   输出行 `killed: <ids>` 不变（ids = 匹配进程 pid，逗号分隔，顺序同枚举序）。
$ErrorActionPreference = 'SilentlyContinue'
$port = if ($args.Count -ge 1) { $args[0] } else { '9223' }

# 单遍扫描：一次拿全量 electron 进程，匹配集与直接子进程都在内存里算
$all = @(Get-CimInstance Win32_Process -Filter "Name='electron.exe'")

$matchIds = @()
$matchSet = @{}
foreach ($p in $all) {
  if ($p.CommandLine -like "*remote-debugging-port=$port*") {
    $matchIds += $p.ProcessId
    $matchSet[[int]$p.ProcessId] = $true
  }
}

# 匹配进程的直接子进程（与旧实现同口径：只看 Name='electron.exe' 的直接子进程）
$childIds = @()
foreach ($p in $all) {
  $ppid = [int]$p.ParentProcessId
  if ($matchSet.ContainsKey($ppid)) { $childIds += $p.ProcessId }
}

# 先杀子进程，再杀匹配进程本体（与旧实现顺序一致）
foreach ($id in $childIds) { Stop-Process -Id $id -Force }
foreach ($id in $matchIds) { Stop-Process -Id $id -Force }

Start-Sleep -Seconds 2
Write-Output ("killed: " + ($matchIds -join ','))

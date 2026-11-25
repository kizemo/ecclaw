# 停掉沙箱实例（第一百二十阶段起入仓）
# 只杀**带 --remote-debugging-port=<port> 的 electron 进程树**，不动别的 electron 实例
# 用法：powershell -ExecutionPolicy Bypass -File tools/stop-sandbox-electron.ps1 [port]
$ErrorActionPreference = 'SilentlyContinue'
$port = if ($args.Count -ge 1) { $args[0] } else { '9223' }
$procs = Get-CimInstance Win32_Process -Filter "Name='electron.exe'" | Where-Object { $_.CommandLine -like "*remote-debugging-port=$port*" }
$ids = @()
foreach ($p in $procs) { $ids += $p.ProcessId }
foreach ($p in $procs) {
  Get-CimInstance Win32_Process -Filter "Name='electron.exe'" | Where-Object { $_.ParentProcessId -eq $p.ProcessId } | ForEach-Object {
    Stop-Process -Id $_.ProcessId -Force
  }
}
foreach ($id in $ids) { Stop-Process -Id $id -Force }
Start-Sleep -Seconds 2
Write-Output ("killed: " + ($ids -join ','))

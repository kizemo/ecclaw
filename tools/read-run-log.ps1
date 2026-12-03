<#
  read-run-log.ps1 — 只读跑批日志工具（C20 · 方向 C 仓内可读性载体）。

  规程唯一真源：docs/PS-ENCODING-SOP.md（§3.3 判据 / §3.5 .NET 可移植性 / §5 用法）。
  解码判据与 tools/lib/ps-decode.cjs 同构：UTF-8 优先 ⇒ 无 U+FFFD 即采用 ⇒ 含则试
  codepage 936 回退（pwsh7 默认拿不到 ⇒ try/catch 退回 UTF-8）⇒ 双坏退回 UTF-8 ⇒ 永不抛。
  输出走 Write-Host（宿主 UI Unicode 通道，chcp 936 下也能正确显示中文）。
  零依赖、只读、不改任何产物格式。
#>
param(
  [string]$Path,
  [switch]$All
)

$LogDir = if ($env:ECCLAW_LOG_DIR) { $env:ECCLAW_LOG_DIR } else { 'C:/Temp/ecclaw-verify' }
if (-not $Path) { $Path = Join-Path $LogDir 'gui-summary.txt' }

# §3.3 判据的 .NET 版：输入字节数组 ⇒ 返回可读文本（永不抛由调用方 try/catch 兜底）
function Decode-RunLogBytes {
  param([byte[]]$Bytes)
  $utf8 = [Text.UTF8Encoding]::new($false, $false).GetString($Bytes)
  if (-not $utf8.Contains([string][char]0xFFFD)) { return $utf8 }   # 判据 3：纯 ASCII 与合法 UTF-8 中文都走这里
  try {
    $gbk = [Text.Encoding]::GetEncoding(936).GetString($Bytes)       # 判据 4：GBK 回退
    if (-not $gbk.Contains([string][char]0xFFFD)) { return $gbk }   # 判据 6
  } catch { }                                                       # 判据 7：pwsh 拿不到 936 ⇒ 降级纯 UTF-8，不抛
  return $utf8                                                       # 判据 5：双坏不制造二次伤害
}

function Show-RunLogFile {
  param([string]$File)
  if (-not (Test-Path -LiteralPath $File -PathType Leaf)) {
    Write-Host "[read-run-log] 文件不存在: $File"
    return
  }
  try {
    $bytes = [IO.File]::ReadAllBytes($File)
  } catch {
    Write-Host "[read-run-log] 读取失败: $File ($($_.Exception.Message))"
    return
  }
  Write-Host "--- $File  ($($bytes.Length) bytes) ---"
  try {
    Write-Host (Decode-RunLogBytes -Bytes $bytes)
  } catch {
    Write-Host "[read-run-log] 解码异常（不该发生，工具承诺永不抛）: $($_.Exception.Message)"
  }
}

# 清单模式：-All 或 -Path 指到目录 ⇒ 列 LOG_DIR 下 gui-*/fixture-* 产物及大小
if ($All -or (Test-Path -LiteralPath $Path -PathType Container)) {
  $dir = if (Test-Path -LiteralPath $Path -PathType Container) { (Resolve-Path -LiteralPath $Path).Path } else { $LogDir }
  if (-not (Test-Path -LiteralPath $dir -PathType Container)) {
    Write-Host "[read-run-log] 目录不存在: $dir"
    return
  }
  Write-Host "[read-run-log] $dir 下产物清单 (gui-*/fixture-*):"
  $files = @(Get-ChildItem -LiteralPath $dir -File |
    Where-Object { $_.Name -like 'gui-*' -or $_.Name -like 'fixture-*' } |
    Sort-Object Name)
  if ($files.Count -eq 0) { Write-Host '  (无)'; return }
  foreach ($f in $files) {
    Write-Host ('  {0,10:N0} B  {1}' -f $f.Length, $f.Name)
  }
  return
}

# 单文件模式：相对文件名自动在 LOG_DIR 下解析
if (-not (Test-Path -LiteralPath $Path -PathType Leaf) -and -not [IO.Path]::IsPathRooted($Path)) {
  $candidate = Join-Path $LogDir $Path
  if (Test-Path -LiteralPath $candidate -PathType Leaf) { $Path = $candidate }
}
Show-RunLogFile -File $Path

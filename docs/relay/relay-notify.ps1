<#
.SYNOPSIS
  接力链状态播报器：把「链在跑 / 跑完了 / 卡住了」变成主会话一读就知道的事实。

.DESCRIPTION
  背景（2026-12-18 C53 实测）：链树按 C52 铁律挂在一次性 Windows 计划任务上，与桌面会话脱钩；
  末环 13:22 收官后，台账已是 status=done，但主会话没有任何信号（桌面后台任务列表看不到这条链，
  spawn 输出只在 link 结束时才落盘），结果「链早已完成、人还在等」——效率损失的直接来源。

  本脚本解决三件事：
    1. 状态文件：每次读台账 + in-flight 记录，写一份极小的 docs/relay/chain-status.json
       （链状态 / 当前环 / 末次 attempt / 各环产物 / 人工项清单）⇒ 主会话一读即知，不用翻 58 KB 的
       .spawn-inflight.json、更不用去猜 transcript 有没有在长。
    2. 完成即回报：观察到状态迁移到 done / blocked 时，立刻
       - 追加一段「链状态自动更新」到 handoff（append-only，不动人工内容）
       - 写/更新 prompt 指针文件（已存在则追加，不存在则新建）
       - 写 docs/relay/CHAIN-RESULT.md（机器生成的收官摘要）
       - 用 msg.exe 弹一条桌面通知（best-effort，失败不报错）
    3. 判活而不猜：watch 模式按固定间隔轮询，状态迁移只处理一次（避免重复刷屏）。

.EXAMPLE
  pwsh -NoProfile -File docs/relay/relay-notify.ps1 -Action status
  pwsh -NoProfile -File docs/relay/relay-notify.ps1 -Action watch -IntervalSec 20 -MaxMinutes 240 `
      -HandoffPath handoff-ecclaw-relay-c53-start-2026-12-18.md -PromptPath prompt-ecclaw-relay-c53-next.md
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('status', 'watch', 'once')]
  [string]$Action,

  [string]$RepoRoot = '',
  [string]$LedgerPath = '',
  [string]$InflightPath = '',
  [string]$OutPath = '',
  [string]$HandoffPath = '',
  [string]$PromptPath = '',
  [int]$IntervalSec = 20,
  [int]$MaxMinutes = 240,
  [switch]$NoNotify
)

$ErrorActionPreference = 'Stop'

if ([string]::IsNullOrWhiteSpace($RepoRoot)) {
  $RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
}
if ([string]::IsNullOrWhiteSpace($LedgerPath))   { $LedgerPath   = Join-Path $RepoRoot 'docs\relay.json' }
if ([string]::IsNullOrWhiteSpace($InflightPath)) { $InflightPath = Join-Path $RepoRoot 'docs\relay\.spawn-inflight.json' }
if ([string]::IsNullOrWhiteSpace($OutPath))      { $OutPath      = Join-Path $RepoRoot 'docs\relay\chain-status.json' }
$relayDir = Split-Path -Parent $OutPath
$logPath  = Join-Path $relayDir 'relay-notify.log'

function Say([string]$m) {
  $line = ("[{0}] {1}" -f (Get-Date).ToString('yyyy-MM-dd HH:mm:ss'), $m)
  Add-Content -Path $logPath -Value $line -Encoding utf8
}

function Write-Atomic([string]$Path, [string]$Content) {
  $tmp = "$Path.tmp"
  [System.IO.File]::WriteAllText($tmp, $Content, (New-Object System.Text.UTF8Encoding($false)))
  if (Test-Path $Path) { Remove-Item $Path -Force }
  Move-Item -Path $tmp -Destination $Path -Force
}

function Read-JsonSafe([string]$Path) {
  if (-not (Test-Path $Path)) { return $null }
  try { return (Get-Content $Path -Raw | ConvertFrom-Json) } catch { return $null }
}

function Get-ChainState {
  $led = Read-JsonSafe $LedgerPath
  $state = [ordered]@{
    updated_at     = (Get-Date).ToString('yyyy-MM-ddTHH:mm:sszzz')
    chain_status   = 'unknown'
    current_stage  = 0
    max_stages     = 0
    next_session   = ''
    notes_count    = 0
    last_attempt   = $null
    artifacts      = @()
    human_next     = @(
      'git commit / push（禁 git add -A）',
      '额度窗后复跑全量 L1 以翻字面判词',
      '链前遗留 untracked 文件不提交不删'
    )
  }
  if ($null -ne $led) {
    $state.chain_status  = [string]$led.status
    $state.current_stage = [int]$led.current_stage
    $state.max_stages    = [int]$led.max_stages
    $state.next_session  = [string]$led.next_session_id
    if ($null -ne $led.notes) { $state.notes_count = @($led.notes).Count }
  }
  $inf = Read-JsonSafe $InflightPath
  if ($null -ne $inf -and $null -ne $inf.attempts -and @($inf.attempts).Count -gt 0) {
    $a = @($inf.attempts)[-1]
    $state.last_attempt = [ordered]@{
      attempt_id = [string]$a.attempt_id
      stage      = [int]$a.stage
      session_id = [string]$a.session_id
      model      = [string]$a.model
      runtime    = [string]$a.runtime
      state      = [string]$a.state
      started_at = [string]$a.started_at
      ended_at   = [string]$a.ended_at
    }
  }
  if (Test-Path $relayDir) {
    # 只带最近 12 份环产物（历史归档件动辄上百份，全列会把状态文件撑成噪音）
    $state.artifacts = @(Get-ChildItem $relayDir -Filter '*inventory.md' -File -ErrorAction SilentlyContinue |
      Sort-Object LastWriteTime | Select-Object -Last 12 | ForEach-Object { $_.Name })
  }
  return $state
}

function Send-DesktopNotify([string]$Title, [string]$Body) {
  if ($NoNotify) { return }
  try {
    # msg.exe 广播到交互会话；失败不阻塞流程（无消息队列服务时会失败）
    $null = & msg.exe '*' ("{0} - {1}" -f $Title, $Body) 2>&1
  } catch { }
}

function Write-CompletionArtifacts($state) {
  $done = ($state.chain_status -eq 'done') -or ($state.chain_status -eq 'blocked')
  if (-not $done) { return $false }

  $stamp = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
  $lines = @()
  $lines += ('# 链状态自动更新 · {0}' -f $stamp)
  $lines += ''
  $lines += ('- 链状态：**{0}** · 当前环 {1}/{2} · notes {3}' -f $state.chain_status, $state.current_stage, $state.max_stages, $state.notes_count)
  if ($null -ne $state.last_attempt) {
    $lines += ('- 末次 attempt：`{0}`（stage {1} · session `{2}` · model {3} · state {4} · ended {5}）' -f `
      $state.last_attempt.attempt_id, $state.last_attempt.stage, $state.last_attempt.session_id,
      $state.last_attempt.model, $state.last_attempt.state, $state.last_attempt.ended_at)
  }
  $lines += ('- 各环产物：{0}' -f (@($state.artifacts) -join ' · '))
  $lines += ''
  $lines += '**人工项**：'
  foreach ($h in @($state.human_next)) { $lines += ('- {0}' -f $h) }
  $block = ($lines -join "`n")

  # 1) handoff：append-only，绝不动人工写的内容
  if (-not [string]::IsNullOrWhiteSpace($HandoffPath)) {
    $hp = if ([System.IO.Path]::IsPathRooted($HandoffPath)) { $HandoffPath } else { Join-Path $RepoRoot $HandoffPath }
    Add-Content -Path $hp -Value ("`n`n" + $block) -Encoding utf8
    Say "handoff appended: $hp"
  }

  # 2) prompt：存在则追加状态段，不存在则新建指针文件
  if (-not [string]::IsNullOrWhiteSpace($PromptPath)) {
    $pp = if ([System.IO.Path]::IsPathRooted($PromptPath)) { $PromptPath } else { Join-Path $RepoRoot $PromptPath }
    $ptr = @(
      ('# prompt · 接力指针（自动更新 {0}）' -f $stamp),
      '',
      ('链状态：**{0}**（{1}/{2}）· 各环产物见 `docs/relay/*inventory.md` · 状态文件 `docs/relay/chain-status.json`' -f `
        $state.chain_status, $state.current_stage, $state.max_stages),
      '',
      '本链已收尾，下一步 = 人工项（见 handoff 末尾「链状态自动更新」段）：git commit/push · 额度窗后复跑 L1。'
    ) -join "`n"
    if (Test-Path $pp) {
      Add-Content -Path $pp -Value ("`n`n" + $block) -Encoding utf8
    } else {
      Write-Atomic $pp ($ptr + "`n")
    }
    Say "prompt updated: $pp"
  }

  # 3) 机器生成收官摘要
  $resultPath = Join-Path $relayDir 'CHAIN-RESULT.md'
  Write-Atomic $resultPath (($lines -join "`n") + "`n")
  Say "result written: $resultPath"

  # 4) 桌面通知
  Send-DesktopNotify '接力链完成' ("{0} · {1}/{2} 环 · 见 docs/relay/CHAIN-RESULT.md" -f $state.chain_status, $state.current_stage, $state.max_stages)
  return $true
}

# ---- main -----------------------------------------------------------------
$state = Get-ChainState
$json = $state | ConvertTo-Json -Depth 6
Write-Atomic $OutPath ($json + "`n")

if ($Action -eq 'status') {
  Write-Output ("CHAIN_STATUS status={0} stage={1}/{2} attempt={3} state={4}" -f `
    $state.chain_status, $state.current_stage, $state.max_stages,
    $(if ($null -ne $state.last_attempt) { $state.last_attempt.attempt_id } else { '-' }),
    $(if ($null -ne $state.last_attempt) { $state.last_attempt.state } else { '-' }))
  Write-Output ("CHAIN_STATUS_FILE {0}" -f $OutPath)
  exit 0
}

if ($Action -eq 'once') {
  $handled = Write-CompletionArtifacts $state
  Write-Output ("CHAIN_NOTIFY once status={0} completion_handled={1}" -f $state.chain_status, $handled)
  exit 0
}

# watch：状态迁移只处理一次
$prev = $state.chain_status
$deadline = (Get-Date).AddMinutes($MaxMinutes)
Say ("watch start prev={0} interval={1}s max={2}min" -f $prev, $IntervalSec, $MaxMinutes)
while ((Get-Date) -lt $deadline) {
  Start-Sleep -Seconds $IntervalSec
  $state = Get-ChainState
  Write-Atomic $OutPath (($state | ConvertTo-Json -Depth 6) + "`n")
  if ($state.chain_status -ne $prev) {
    Say ("status transition {0} -> {1}" -f $prev, $state.chain_status)
    $null = Write-CompletionArtifacts $state
    $prev = $state.chain_status
    if ($prev -eq 'done' -or $prev -eq 'blocked') { Say 'watch stop (terminal state)'; break }
  }
}
Say 'watch end'
exit 0

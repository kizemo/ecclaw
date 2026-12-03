<#
.SYNOPSIS
  Relay chain watchdog: surfaces a dead link within one poll interval and can
  relaunch it automatically (agentask-relay kit).

.DESCRIPTION
  A relay link can die silently: the sidecar process exits, the spawn driver
  exits with it, and the chain lock simply ages out. Without a watcher nobody
  notices until a human asks "is it done?", often hours later.

  This script polls the ledger, the chain lock and the process table and
  classifies the chain into one of these states:

    TERMINAL   ledger status is done/blocked; nothing to do (watch exits)
    RUNNING    the sidecar process that carries the current holder id is alive
               (a stale heartbeat is only a warning: one long L1 call can run
               past the lock ttl without any renew)
    STARTING   a relay-spawn.ps1 driver is in flight, or the current stage is
               already marked done and the next link has not adopted yet
    DEAD       no sidecar for the holder and the lock is free/stale for
               -GracePolls consecutive polls
    SUSPECT    no sidecar but the lock heartbeat is still fresh (first polls)

  Every poll writes one WATCH line to stdout and appends the same line to the
  log file, so a silent multi-hour wait is impossible while the watcher runs.

  With -AutoRespawn a DEAD chain is recovered the same way a human would do it
  (C17 recipe): fresh UUID -> ledger gate patch (next_session_id + note) ->
  prompt RELAY_SESSION_ID rewrite in both places -> lock acquire (taking over
  the stale lock) -> relay-spawn -Execute -AdoptLock in the background.
  Guards: never respawns while a spawn driver is in flight, at most MaxRespawn
  times, at most once per MinRespawnGapMinutes, and never for a done/blocked
  ledger. Leftover runner-owned Electron instances (user-data-dir under
  C:/Temp/ecclaw-verify) are stopped before the respawn because they hold the
  fixture ports; a user instance is never touched.

.EXAMPLE
  pwsh -NoProfile -File docs/relay/relay-watch.ps1 -Once

.EXAMPLE
  pwsh -NoProfile -File docs/relay/relay-watch.ps1 -IntervalSeconds 60 -AutoRespawn -MaxRespawn 3

.NOTES
  Exit codes: 0 = watched/terminal (with -Once: report only), 2 = bad setup,
  3 = auto-respawn failed (see log), 4 = watcher already running for this repo.
#>
param(
  [int]$IntervalSeconds = 60,
  [int]$GracePolls = 3,
  [switch]$Once,
  [switch]$AutoRespawn,
  [int]$MaxRespawn = 3,
  [int]$MinRespawnGapMinutes = 10,
  [int]$MaxSilenceMinutes = 0,
  [switch]$KeepRunnerLeftovers,
  [string]$LockPath = '',
  [string]$LedgerPath = '',
  [string]$PromptPath = '',
  [string]$SpawnScript = '',
  [string]$StatePath = '',
  [string]$LogPath = ''
)

$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$relayDir = Join-Path $repoRoot 'docs\relay'
if ([string]::IsNullOrWhiteSpace($LockPath)) { $LockPath = Join-Path $relayDir '.relay.lock' }
if ([string]::IsNullOrWhiteSpace($LedgerPath)) { $LedgerPath = Join-Path $repoRoot 'docs\relay.json' }
if ([string]::IsNullOrWhiteSpace($PromptPath)) { $PromptPath = Join-Path $relayDir 'next-relay-prompt.txt' }
if ([string]::IsNullOrWhiteSpace($SpawnScript)) { $SpawnScript = Join-Path $relayDir 'relay-spawn.ps1' }
if ([string]::IsNullOrWhiteSpace($StatePath)) { $StatePath = Join-Path $relayDir '.watch-state.json' }
if ([string]::IsNullOrWhiteSpace($LogPath)) { $LogPath = Join-Path $relayDir 'relay-watch.log' }
$ledgerScript = Join-Path $relayDir 'relay-ledger.ps1'
$lockScript = Join-Path $relayDir 'relay-lock.ps1'
$watchLockPath = Join-Path $relayDir '.relay-watch.lock'
$spawnOutputDir = Join-Path $relayDir 'relay-spawn-output'
$sidecarName = 'claude-sidecar-x86_64-pc-windows-msvc.exe'
$defaultTtlSeconds = 1800

function Write-WatchLine {
  param([string]$Line)
  $stamp = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
  $full = "$stamp $Line"
  Write-Host $full
  try { Add-Content -LiteralPath $LogPath -Value $full -Encoding utf8 } catch { }
}

function Read-Json {
  param([string]$Path)
  if (-not (Test-Path -LiteralPath $Path)) { return $null }
  try { return (Get-Content -LiteralPath $Path -Raw -Encoding UTF8 | ConvertFrom-Json) } catch { return $null }
}

function Write-JsonAtomic {
  param([string]$Path, $Record)
  $json = $Record | ConvertTo-Json -Depth 6
  $tmp = "$Path.tmp"
  [IO.File]::WriteAllText($tmp, $json, [Text.UTF8Encoding]::new($false))
  Move-Item -LiteralPath $tmp -Destination $Path -Force
}

function Get-SidecarPids {
  param([string]$SessionId)
  if ([string]::IsNullOrWhiteSpace($SessionId)) { return @() }
  $needle = '--session-id ' + $SessionId
  $pids = @()
  try {
    $procs = Get-CimInstance Win32_Process -Filter "Name='$sidecarName'" -ErrorAction SilentlyContinue
    foreach ($p in @($procs)) {
      if ($null -eq $p) { continue }
      if ([string]$p.CommandLine -like "*$needle*") { $pids += $p.ProcessId }
    }
  } catch { }
  return $pids
}

function Get-SpawnDriverPids {
  $pids = @()
  try {
    $procs = Get-CimInstance Win32_Process -Filter "Name='pwsh.exe'" -ErrorAction SilentlyContinue
    foreach ($p in @($procs)) {
      if ($null -eq $p) { continue }
      if ([string]$p.CommandLine -like '*relay-spawn.ps1*') { $pids += $p.ProcessId }
    }
  } catch { }
  return $pids
}

function Get-RunnerLeftoverPids {
  $pids = @()
  try {
    $procs = Get-CimInstance Win32_Process -Filter "Name='electron.exe'" -ErrorAction SilentlyContinue
    foreach ($p in @($procs)) {
      if ($null -eq $p) { continue }
      $cmd = [string]$p.CommandLine
      if ($cmd -like '*ecclaw-verify*' -and $cmd -like '*user-data-dir*') { $pids += $p.ProcessId }
    }
  } catch { }
  return $pids
}

function Get-LockInfo {
  $rec = Read-Json -Path $LockPath
  if ($null -eq $rec) {
    return @{ State = 'FREE'; Holder = ''; AgeSeconds = -1; TtlSeconds = $defaultTtlSeconds }
  }
  $ttl = 0
  try { $ttl = [int]$rec.ttl_seconds } catch { $ttl = 0 }
  if ($ttl -le 0) { $ttl = $defaultTtlSeconds }
  $hb = [DateTimeOffset]::MinValue
  $raw = [string]$rec.heartbeat_at
  $parsed = $false
  if (-not [string]::IsNullOrWhiteSpace($raw)) { $parsed = [DateTimeOffset]::TryParse($raw, [ref]$hb) }
  if (-not $parsed) { return @{ State = 'UNREADABLE'; Holder = [string]$rec.holder; AgeSeconds = -1; TtlSeconds = $ttl } }
  $age = ([DateTimeOffset]::Now - $hb).TotalSeconds
  $state = if ($age -lt 0 -or $age -gt $ttl) { 'STALE' } else { 'LIVE' }
  return @{ State = $state; Holder = [string]$rec.holder; AgeSeconds = [int]$age; TtlSeconds = $ttl }
}

function Get-LedgerSha256 {
  $out = & pwsh -NoProfile -ExecutionPolicy Bypass -File $ledgerScript -Action status 2>&1
  $line = @($out) | Where-Object { [string]$_ -like 'LEDGER_STATE*' } | Select-Object -First 1
  if ($null -eq $line) { return '' }
  if ([string]$line -match 'sha256=([0-9A-Fa-f]+)') { return $Matches[1].ToUpperInvariant() }
  return ''
}

function Get-CurrentStageEntry {
  param($Ledger)
  if ($null -eq $Ledger) { return $null }
  $id = [string]$Ledger.current_stage
  foreach ($s in @($Ledger.stages)) {
    if ($null -ne $s -and [string]$s.id -eq $id) { return $s }
  }
  return $null
}

function Invoke-AutoRespawn {
  param($Ledger, [string]$Reason, [int]$RespawnCount)
  $stageNo = [int]$Ledger.current_stage
  $oldId = [string]$Ledger.next_session_id
  $newId = [guid]::NewGuid().ToString()
  $stampMs = [DateTimeOffset]::Now.ToUnixTimeMilliseconds()

  if ([string]::IsNullOrWhiteSpace($oldId)) {
    Write-WatchLine "WATCH_RESPAWN_ABORT reason=ledger_next_session_id_empty stage=$stageNo"
    return $false
  }
  if (-not (Test-Path -LiteralPath $PromptPath)) {
    Write-WatchLine "WATCH_RESPAWN_ABORT reason=prompt_missing path=$PromptPath"
    return $false
  }
  $promptRaw = Get-Content -LiteralPath $PromptPath -Raw -Encoding UTF8
  $occurrences = ([regex]::Matches($promptRaw, [regex]::Escape($oldId))).Count
  if ($occurrences -lt 2) {
    Write-WatchLine "WATCH_RESPAWN_ABORT reason=prompt_id_occurrences old_id=$oldId count=$occurrences expected=2"
    return $false
  }

  # Stop runner-owned Electron leftovers: they hold the fixture ports and would
  # break the next L1 preflight. Only processes with a user-data-dir under
  # C:/Temp/ecclaw-verify are touched; a user instance never matches.
  if (-not $KeepRunnerLeftovers) {
    $leftovers = @(Get-RunnerLeftoverPids)
    foreach ($procId in $leftovers) {
      try { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue } catch { }
    }
    if ($leftovers.Count -gt 0) {
      Write-WatchLine "WATCH_LEFTROVERS_KILLED count=$($leftovers.Count) pids=$($leftovers -join ',')"
    }
  }

  $note = "Watchdog auto-respawn (relay-watch.ps1): stage $stageNo link $oldId was DEAD ($Reason); fresh UUID $newId, ledger patched via gate, prompt rewritten, lock re-acquired, spawn driver relaunched. Attempt $($RespawnCount + 1) of $MaxRespawn."
  $patchRel = "docs/relay/watch-respawn-stage$stageNo-$stampMs.json"
  $patchAbs = Join-Path $repoRoot ($patchRel -replace '/', '\')
  $patchObj = [ordered]@{ next_session_id = $newId; notes_append = @($note) }
  $patchJson = $patchObj | ConvertTo-Json -Depth 4
  [IO.File]::WriteAllText($patchAbs, $patchJson, [Text.ASCIIEncoding]::new())

  $sha = Get-LedgerSha256
  if ([string]::IsNullOrWhiteSpace($sha)) {
    Write-WatchLine "WATCH_RESPAWN_ABORT reason=ledger_sha_unreadable"
    return $false
  }
  $dry = & pwsh -NoProfile -ExecutionPolicy Bypass -File $ledgerScript -Action commit -ExpectSha256 $sha -Patch $patchRel -DryRun 2>&1
  $dryOk = (@($dry) | Where-Object { [string]$_ -like 'LEDGER_DRYRUN*' } | Select-Object -First 1) -ne $null
  if (-not $dryOk -or $LASTEXITCODE -ne 0) {
    Write-WatchLine "WATCH_RESPAWN_ABORT reason=ledger_dryrun_failed sha=$sha exit=$LASTEXITCODE detail=$((@($dry) -join ' | '))"
    return $false
  }
  $commit = & pwsh -NoProfile -ExecutionPolicy Bypass -File $ledgerScript -Action commit -ExpectSha256 $sha -Patch $patchRel 2>&1
  if ($LASTEXITCODE -ne 0) {
    Write-WatchLine "WATCH_RESPAWN_ABORT reason=ledger_commit_failed sha=$sha exit=$LASTEXITCODE detail=$((@($commit) -join ' | '))"
    return $false
  }

  $newPrompt = $promptRaw -replace [regex]::Escape($oldId), $newId
  [IO.File]::WriteAllText($PromptPath, $newPrompt, [Text.UTF8Encoding]::new($false))

  $title = "relay-watch auto-respawn stage $stageNo"
  $acquire = & pwsh -NoProfile -ExecutionPolicy Bypass -File $lockScript -Action acquire -SessionId $newId -Stage $stageNo -Title $title -TtlSeconds $defaultTtlSeconds 2>&1
  if ($LASTEXITCODE -ne 0) {
    Write-WatchLine "WATCH_RESPAWN_ABORT reason=lock_acquire_failed exit=$LASTEXITCODE detail=$((@($acquire) -join ' | '))"
    return $false
  }

  if (-not (Test-Path -LiteralPath $spawnOutputDir)) { New-Item -ItemType Directory -Path $spawnOutputDir -Force | Out-Null }
  $spawnOut = Join-Path $spawnOutputDir "watch-$newId.log"
  $spawnErr = Join-Path $spawnOutputDir "watch-$newId.err.log"
  $argv = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $SpawnScript,
    '-Runtime', 'cc-haha', '-PromptFile', $PromptPath, '-WorkspaceDir', $repoRoot,
    '-Execute', '-AdoptLock')
  $proc = Start-Process -FilePath 'pwsh' -ArgumentList $argv -WindowStyle Hidden -PassThru `
    -RedirectStandardOutput $spawnOut -RedirectStandardError $spawnErr
  Write-WatchLine "WATCH_RESPAWNED stage=$stageNo old_id=$oldId new_id=$newId driver_pid=$($proc.Id) spawn_out=$spawnOut reason=$Reason"
  return $true
}

# One watcher per repository: a second watcher would race the first one's respawn.
if (-not $Once) {
  try {
    $fs = [IO.File]::Open($watchLockPath, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
    $bytes = [Text.Encoding]::ASCII.GetBytes("pid=$PID started_at=$([DateTimeOffset]::Now.ToString('o'))")
    $fs.Write($bytes, 0, $bytes.Length)
    $fs.Dispose()
  } catch [System.IO.IOException] {
    $existing = ''
    try { $existing = Get-Content -LiteralPath $watchLockPath -Raw } catch { }
    Write-WatchLine "WATCH_ALREADY_RUNNING lock=$watchLockPath detail=$existing"
    exit 4
  }
}

$deadStreak = 0
$respawnCount = 0
$lastRespawnAt = [DateTimeOffset]::MinValue

try {
  while ($true) {
    $ledger = Read-Json -Path $LedgerPath
    $lock = Get-LockInfo
    $stageEntry = Get-CurrentStageEntry -Ledger $ledger
    $stageStatus = if ($null -eq $stageEntry) { 'unknown' } else { [string]$stageEntry.status }
    $stageNo = if ($null -eq $ledger) { 0 } else { [int]$ledger.current_stage }
    $maxStages = if ($null -eq $ledger) { 0 } else { [int]$ledger.max_stages }
    $ledgerStatus = if ($null -eq $ledger) { 'unreadable' } else { [string]$ledger.status }
    $holder = if ($lock.State -eq 'FREE') { [string]$ledger.next_session_id } else { $lock.Holder }
    $sidecarPids = @(Get-SidecarPids -SessionId $holder)
    $driverPids = @(Get-SpawnDriverPids)

    $state = 'UNKNOWN'
    $reason = ''
    if ($null -eq $ledger) {
      $state = 'UNKNOWN'; $reason = 'ledger_unreadable'
    } elseif ($ledgerStatus -ne 'running') {
      $state = 'TERMINAL'; $reason = "ledger_$ledgerStatus"
    } elseif ($sidecarPids.Count -gt 0) {
      $state = 'RUNNING'; $reason = "sidecar_live pids=$($sidecarPids -join ',')"
    } elseif ($driverPids.Count -gt 0) {
      $state = 'STARTING'; $reason = "spawn_driver_live pids=$($driverPids -join ',')"
    } elseif ($stageStatus -eq 'done') {
      $state = 'STARTING'; $reason = 'stage_done_awaiting_next_link'
    } elseif ($lock.State -eq 'FREE' -or $lock.State -eq 'STALE' -or $lock.State -eq 'UNREADABLE') {
      $deadStreak++
      if ($deadStreak -ge $GracePolls) { $state = 'DEAD'; $reason = "no_sidecar lock_$($lock.State)" }
      else { $state = 'SUSPECT'; $reason = "no_sidecar lock_$($lock.State) streak=$deadStreak/$GracePolls" }
    } else {
      $deadStreak++
      if ($deadStreak -ge $GracePolls) { $state = 'DEAD'; $reason = 'no_sidecar_heartbeat_fresh' }
      else { $state = 'SUSPECT'; $reason = "no_sidecar_heartbeat_fresh streak=$deadStreak/$GracePolls" }
    }
    if ($state -eq 'RUNNING' -and $lock.State -eq 'STALE') {
      $reason = $reason + " warning=heartbeat_stale age_s=$($lock.AgeSeconds) ttl_s=$($lock.TtlSeconds) possible_long_tool_call"
    }
    if ($state -ne 'DEAD' -and $state -ne 'SUSPECT') { $deadStreak = 0 }

    Write-WatchLine "WATCH state=$state chain_status=$ledgerStatus stage=$stageNo/$maxStages stage_state=$stageStatus holder=$holder lock=$($lock.State) lock_age_s=$($lock.AgeSeconds) ttl_s=$($lock.TtlSeconds) sidecar_pids=$($sidecarPids -join ',') driver_pids=$($driverPids -join ',') reason=$reason"

    Write-JsonAtomic -Path $StatePath -Record ([ordered]@{
      updated_at  = [DateTimeOffset]::Now.ToString('o')
      state       = $state
      reason      = $reason
      chain_status = $ledgerStatus
      stage       = $stageNo
      max_stages  = $maxStages
      stage_state = $stageStatus
      holder      = $holder
      lock_state  = $lock.State
      lock_age_s  = $lock.AgeSeconds
      ttl_s       = $lock.TtlSeconds
      sidecar_pids = @($sidecarPids)
      driver_pids  = @($driverPids)
      dead_streak  = $deadStreak
      respawn_count = $respawnCount
      watcher_pid  = $PID
    })

    if ($state -eq 'TERMINAL' -and $Once) { exit 0 }
    if ($state -eq 'TERMINAL' -and -not $Once) {
      Write-WatchLine "WATCH_STOP reason=ledger_terminal detail=chain finished or blocked, watcher exits"
      exit 0
    }

    if ($state -eq 'DEAD' -and $AutoRespawn) {
      $gapOk = (([DateTimeOffset]::Now - $lastRespawnAt).TotalMinutes -ge $MinRespawnGapMinutes)
      if ($respawnCount -ge $MaxRespawn) {
        Write-WatchLine "WATCH_RESPAWN_EXHAUSTED count=$respawnCount max=$MaxRespawn reason=$reason"
      } elseif (-not $gapOk) {
        Write-WatchLine "WATCH_RESPAWN_COOLDOWN remaining_min=$([Math]::Ceiling($MinRespawnGapMinutes - ([DateTimeOffset]::Now - $lastRespawnAt).TotalMinutes))"
      } else {
        if (Invoke-AutoRespawn -Ledger $ledger -Reason $reason -RespawnCount $respawnCount) {
          $respawnCount++
          $lastRespawnAt = [DateTimeOffset]::Now
          $deadStreak = 0
        }
      }
    }

    if ($Once) { exit 0 }
    Start-Sleep -Seconds $IntervalSeconds
  }
}
finally {
  if (-not $Once) {
    try { Remove-Item -LiteralPath $watchLockPath -Force -ErrorAction SilentlyContinue } catch { }
  }
}
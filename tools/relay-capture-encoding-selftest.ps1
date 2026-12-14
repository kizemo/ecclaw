<#
  relay-capture-encoding-selftest.ps1 - C28 only-add assertion file.

  What it proves (group - name):
    A1  the decode helper of the driver returns the original chinese for utf8 bytes
    A2  the same bytes read as codepage 936 are NOT the original chinese (A1 is not vacuous)
    B1  a child process that writes utf8 chinese is captured byte faithfully
    B2  the exit code of the child comes back out of the capture
    B3  a trailing carriage return is dropped, exactly like the old capture form
    C1  the old capture form is still mojibake under a cp936 parent (the fix changes something real)
    D1  the compat surface of the driver is unchanged (regexes, exit codes, echo, disk write)
    D2  the driver keeps its byte discipline (no BOM, no CRLF, ascii only)

  The helpers under test are read out of docs\relay\relay-spawn.ps1 (the block
  between the C28 markers) and evaluated here, so this file never carries a
  second copy of the logic under test.

  Run:  pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1
  Exit: 0 all passed / 1 something failed
  Side effects: writes C:/Temp/c28-stage2-selftest/ (never deleted)
#>
$ErrorActionPreference = 'Stop'

$script:pass = 0
$script:fail = 0

function Check {
  param([string]$Group, [string]$Name, [bool]$Cond, [string]$Detail = '')
  if ($Cond) {
    $script:pass = $script:pass + 1
    Write-Host ("PASS " + $Group + " - " + $Name)
  } else {
    $script:fail = $script:fail + 1
    $tail = ''
    if ($Detail -ne '') { $tail = " :: " + $Detail }
    Write-Host ("FAIL " + $Group + " - " + $Name + $tail)
  }
}

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$driverPath = Join-Path $repoRoot 'docs\relay\relay-spawn.ps1'
if (-not (Test-Path -LiteralPath $driverPath -PathType Leaf)) {
  Write-Host ('FAIL D0 - the driver is missing: ' + $driverPath)
  exit 1
}
$driverText = [IO.File]::ReadAllText($driverPath)

# --- the helpers under test come out of the driver itself ----------------------
$beginMark = '# --- C28 capture helpers (begin) ---'
$endMark = '# --- C28 capture helpers (end) ---'
$beginIdx = $driverText.IndexOf($beginMark)
$endIdx = $driverText.IndexOf($endMark)
if ($beginIdx -lt 0 -or $endIdx -lt 0 -or $endIdx -le $beginIdx) {
  Write-Host 'FAIL D0 - the C28 helper block is not in the driver'
  exit 1
}
Invoke-Expression $driverText.Substring($beginIdx, ($endIdx - $beginIdx))

# --- payload: chinese written as utf8 bytes ------------------------------------
$tmpDir = 'C:/Temp/c28-stage2-selftest'
if (-not (Test-Path -LiteralPath $tmpDir)) {
  New-Item -ItemType Directory -Path $tmpDir -Force | Out-Null
}
$payload = Join-Path $tmpDir 'zh-payload.txt'
# The chinese text is spelled with code points: this file stays ascii only.
$cn = [string]::Concat([char]0x4E2D, [char]0x6587, [char]0x6D4B, [char]0x8BD5, [char]0x5B57, [char]0x8282)
[IO.File]::WriteAllText($payload, ($cn + "`r`n"), [Text.UTF8Encoding]::new($false))
$payloadBytes = [IO.File]::ReadAllBytes($payload)

# --- A1 / A2: the decode caliber ------------------------------------------------
$decoded = Decode-CapturedBytes -Bytes $payloadBytes
Check 'A1' 'utf8 bytes decode back to the original chinese' ($decoded -eq ($cn + "`r`n")) $decoded
Check 'A1' 'the decoded text carries no replacement character' (-not $decoded.Contains([string][char]0xFFFD)) ''

$gbkText = ''
try { $gbkText = [Text.Encoding]::GetEncoding(936).GetString($payloadBytes) } catch { $gbkText = '' }
Check 'A2' 'the same bytes read as codepage 936 are not the original chinese' ($gbkText -ne ($cn + "`r`n")) $gbkText
Check 'A2' 'the codepage 936 reading is not empty (the control really bites)' ($gbkText.Length -gt 0) ''

# --- B1 / B2 / B3: the byte faithful capture of a real child --------------------
$cmdExe = [string]$env:ComSpec
if ([string]::IsNullOrWhiteSpace($cmdExe)) { $cmdExe = 'C:/Windows/System32/cmd.exe' }

$capture = Invoke-CapturedProcess -FilePath $cmdExe -Arguments @('/c', 'type', $payload)
Check 'B1' 'the byte route started the child' ($capture.Ok -eq $true) $capture.Error
if ($capture.Ok) {
  $joined = ($capture.Lines -join "`n")
  Check 'B1' 'the captured text holds the original chinese' ($joined.Contains($cn)) $joined
  Check 'B1' 'the captured text carries no replacement character' (-not $joined.Contains([string][char]0xFFFD)) ''
  Check 'B1' 'the captured text is not mojibake (the chinese survived byte for byte)' ($joined -eq $cn) $joined
  Check 'B3' 'the trailing carriage return is dropped' ((@($capture.Lines).Count -eq 1) -and (-not ([string]$capture.Lines[0]).EndsWith([string][char]13))) ''
}
$exitCapture = Invoke-CapturedProcess -FilePath $cmdExe -Arguments @('/c', 'exit', '7')
Check 'B2' 'the exit code of the child comes back out of the capture' (($exitCapture.Ok -and $exitCapture.ExitCode -eq 7)) ("ok=" + $exitCapture.Ok + " exit=" + $exitCapture.ExitCode + " error=" + $exitCapture.Error)

# --- C1: the old capture form is broken under a cp936 parent --------------------
# historical host caliber = console output encoding 936 => here we EXPLICITLY put the parent
# output encoding back to 936, so the old capture form is reproducible on any host.
$savedEnc = $null
try {
  $savedEnc = [Console]::OutputEncoding
  [Console]::OutputEncoding = [Text.Encoding]::GetEncoding(936)
  $legacy = @(& $cmdExe /c type $payload 2>&1 | ForEach-Object { [string]$_ })
  $legacyJoined = ($legacy -join "`n")
} catch {
  $legacyJoined = ''
} finally {
  if ($null -ne $savedEnc) { [Console]::OutputEncoding = $savedEnc }
}
Check 'C1' 'the old capture form under a cp936 parent is not the original chinese' (-not $legacyJoined.Contains($cn)) $legacyJoined
Check 'C1' 'the old capture form is silent (no replacement character) - so "contains U+FFFD" cannot be the judge' (-not $legacyJoined.Contains([string][char]0xFFFD)) $legacyJoined
Check 'C1' 'the old capture form really produced text (the control bites)' ($legacyJoined.Length -gt 0) $legacyJoined

# --- D1: the compat surface of the driver is unchanged --------------------------
$mustHave = @(
  '"session_id"\s*:\s*"([^"]+)"',
  '"thread_id"\s*:\s*"([^"]+)"',
  'SPAWN_PERMIT ok nonce=(\w+)',
  'SPAWN_OUTPUT ',
  'WriteAllText($outFile, $outText, [Text.UTF8Encoding]::new($false))',
  'FAIL reason=runtime_run_failed exe=',
  'FAIL reason=session_id_not_found runtime=',
  'FAIL reason=lock_prespawn_failed exit=',
  'FAIL reason=lock_adopt_failed exit=',
  'Invoke-CapturedProcess -FilePath $exeCmd.Source -Arguments $cmdArgs -WorkingDirectory $WorkspaceDir',
  '[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)',
  'exit 2',
  'exit 3',
  'exit 4'
)
foreach ($m in $mustHave) {
  Check 'D1' ('the driver keeps: ' + $m) ($driverText.Contains($m)) ''
}

# --- D2: byte discipline of the driver ------------------------------------------
$driverBytes = [IO.File]::ReadAllBytes($driverPath)
$crCount = 0
$nonAscii = 0
foreach ($x in $driverBytes) {
  if ($x -eq 13) { $crCount = $crCount + 1 }
  if ($x -gt 127) { $nonAscii = $nonAscii + 1 }
}
$hasBom = ($driverBytes.Length -ge 3 -and $driverBytes[0] -eq 239 -and $driverBytes[1] -eq 187 -and $driverBytes[2] -eq 191)
Check 'D2' 'the driver has no BOM' (-not $hasBom) ''
Check 'D2' 'the driver has no CRLF' ($crCount -eq 0) ([string]$crCount)
Check 'D2' 'the driver stays ascii only' ($nonAscii -eq 0) ([string]$nonAscii)

# --- F1: the exit code of the runtime must survive the byte capture -----------
# C28 stage 3 measured the real defect: the capture hands the exit code of the
# runtime back, but a trailing read of $LASTEXITCODE overwrote it. The byte
# route never sets $LASTEXITCODE, so a stale value decided the FAIL branch and
# a successful run was reported as a failed one.
$exitFromCapture = '$runExit = $runtimeCapture.ExitCode'
Check 'F1' 'the driver takes the exit code of the runtime from the byte capture' ($driverText.Contains($exitFromCapture)) ''
$legacyExitReads = ([regex]::Matches($driverText, [regex]::Escape('$runExit = $LASTEXITCODE'))).Count
Check 'F1' 'the driver reads $LASTEXITCODE exactly once (the fallback branch only)' ($legacyExitReads -eq 1) ([string]$legacyExitReads)
$captureIdx = $driverText.IndexOf('$runtimeCapture = Invoke-CapturedProcess')
$elseIdx = $driverText.IndexOf('} else {', $captureIdx)
$legacyIdx = $driverText.IndexOf('$runExit = $LASTEXITCODE')
Check 'F1' 'the $LASTEXITCODE read sits inside the fallback branch of the capture' (($captureIdx -ge 0) -and ($elseIdx -gt $captureIdx) -and ($legacyIdx -gt $elseIdx)) ('capture=' + $captureIdx + ' else=' + $elseIdx + ' legacy=' + $legacyIdx)

# --- F2: end to end: the driver runs a real program image and keeps its output ---
# The stand-in for the runtime CLI is a tiny console program compiled from C# by
# the .NET Framework compiler (csc.exe). It writes utf8 chinese plus a sentinel
# json line and exits with the code in ECCLAW_FAKE_EXIT. A copy of whoami.exe
# cannot stand in: the driver passes the runtime its own flags and whoami
# rejects them, so the run would fail for the wrong reason.
$fakeDir = 'C:/Temp/c28-stage3-selftest/bin'
if (-not (Test-Path -LiteralPath $fakeDir)) { New-Item -ItemType Directory -Path $fakeDir -Force | Out-Null }
$csFile = 'C:/Temp/c28-stage3-selftest/fake-runtime.cs'
$fakeExe = Join-Path $fakeDir 'claude.exe'

$fakeSrc = @'
using System;
using System.Text;
using System.IO;

public static class FakeRuntime
{
    private static void WriteRaw(string text)
    {
        byte[] bytes = new UTF8Encoding(false).GetBytes(text);
        Stream stdout = Console.OpenStandardOutput();
        stdout.Write(bytes, 0, bytes.Length);
        stdout.Flush();
    }

    public static int Main(string[] args)
    {
        string mode = Environment.GetEnvironmentVariable("ECCLAW_FAKE_MODE");
        if (mode == null || mode.Length == 0) { mode = "zh"; }
        if (mode == "zh")
        {
            WriteRaw("\u4E2D\u6587\u6458\u8981: \u7B2C 4 \u73AF (\u94FE\u7EC8\u73AF) \u5DF2\u5B8C\u6210, C28 \u94FE\u6536\u5B98.\n");
        }
        else
        {
            WriteRaw("plain ascii line one\n");
            WriteRaw("plain ascii line two\n");
        }
        WriteRaw("{\"session_id\":\"11111111-2222-3333-4444-555555555555\",\"result\":\"ok\"}\n");
        int code = 0;
        string raw = Environment.GetEnvironmentVariable("ECCLAW_FAKE_EXIT");
        if (!string.IsNullOrEmpty(raw)) { int.TryParse(raw, out code); }
        return code;
    }
}
'@
[IO.File]::WriteAllText($csFile, $fakeSrc, [Text.Encoding]::ASCII)

$csc = Join-Path $env:SystemRoot 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path -LiteralPath $csc)) { $csc = Join-Path $env:SystemRoot 'Microsoft.NET\Framework\v4.0.30319\csc.exe' }
$cscOut = @()
$cscExit = -1
$cscOk = (Test-Path -LiteralPath $csc)
if ($cscOk) {
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    # csc reads a forward slash as an option prefix => the paths go in as backslashes
    $cscOut = @(& $csc /nologo /target:exe ('/out:' + ($fakeExe -replace '/', '\')) ($csFile -replace '/', '\') 2>&1 | ForEach-Object { [string]$_ })
    $cscExit = $LASTEXITCODE
  } catch {
    $cscOut = @('exception=' + $_.Exception.Message)
  } finally {
    $ErrorActionPreference = $prevEap
  }
  if ($cscExit -ne 0) { $cscOk = $false }
}
Check 'F2' 'the stand-in runtime compiles into a real program image' (($cscOk) -and (Test-Path -LiteralPath $fakeExe)) ('cscExit=' + $cscExit + ' :: ' + ($cscOut -join ' | '))

function Invoke-DriverRun {
  param([string]$Ws, [string]$Sid, [string]$Mode, [string]$ExitCode)
  $promptFile = 'C:/Temp/c28-stage3-selftest/prompt.txt'
  [IO.File]::WriteAllText($promptFile, ('C28 stage 3 selftest prompt.' + [char]10), [Text.Encoding]::ASCII)
  if (-not (Test-Path -LiteralPath $Ws)) { New-Item -ItemType Directory -Path $Ws -Force | Out-Null }
  $savedPath = $env:PATH
  $savedMode = $env:ECCLAW_FAKE_MODE
  $savedExit = $env:ECCLAW_FAKE_EXIT
  $prevEap2 = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $out = @()
  $code = -1
  try {
    $env:PATH = $fakeDir + ';' + $savedPath
    $env:ECCLAW_FAKE_MODE = $Mode
    $env:ECCLAW_FAKE_EXIT = $ExitCode
    $out = @(& (Get-Process -Id $PID).Path -NoProfile -ExecutionPolicy Bypass -File $driverPath -Runtime claude-code -PromptFile $promptFile -WorkspaceDir $Ws -SessionId $Sid -Execute 2>&1 | ForEach-Object { [string]$_ })
    $code = $LASTEXITCODE
  } catch {
    $out = @('exception=' + $_.Exception.Message)
  } finally {
    $env:PATH = $savedPath
    $env:ECCLAW_FAKE_MODE = $savedMode
    $env:ECCLAW_FAKE_EXIT = $savedExit
    $ErrorActionPreference = $prevEap2
  }
  return @{ Output = $out; Exit = $code }
}

# The chinese the fake runtime writes, spelled with code points (this file stays ascii).
$cnZh = [string]::Concat(
  [char]0x4E2D, [char]0x6587, [char]0x6458, [char]0x8981, ': ',
  [char]0x7B2C, ' 4 ', [char]0x73AF, ' (', [char]0x94FE, [char]0x7EC8, [char]0x73AF, ') ',
  [char]0x5DF2, [char]0x5B8C, [char]0x6210, ', C28 ', [char]0x94FE, [char]0x6536, [char]0x5B98, '.')

# --- F2a: the successful run: the chinese survives the driver byte for byte ----
$wsZh = 'C:/Temp/c28-stage3-selftest/ws-zh'
$sidZh = [guid]::NewGuid().ToString()
$runZh = Invoke-DriverRun $wsZh $sidZh 'zh' '0'
[IO.File]::WriteAllLines('C:/Temp/c28-stage3-selftest/driver-run-zh.log', $runZh.Output, [Text.UTF8Encoding]::new($false))
Check 'F2' 'the driver run against a real program image exits 0 (the runtime exit code survives)' ($runZh.Exit -eq 0) ('exit=' + $runZh.Exit)
$outFileZh = Join-Path $wsZh ('docs\relay\relay-spawn-output\' + $sidZh + '.txt')
$outExistsZh = Test-Path -LiteralPath $outFileZh
Check 'F2' 'the driver run writes the output file' $outExistsZh $outFileZh
if ($outExistsZh) {
  $outTextZh = [IO.File]::ReadAllText($outFileZh, [Text.Encoding]::UTF8)
  Check 'F2' 'the captured output carries the original chinese (byte faithful)' ($outTextZh.Contains($cnZh)) $outTextZh
  Check 'F2' 'the captured output carries no replacement character' (-not $outTextZh.Contains([string][char]0xFFFD)) ''
  Check 'F2' 'the driver read the session id out of the child output (the sentinel really hit)' ($outTextZh.Contains('11111111-2222-3333-4444-555555555555')) ''
}
Check 'F2' 'the driver reports the session id of the run' (@($runZh.Output | Where-Object { $_ -like '*RELAY_SPAWN_OK*' }).Count -gt 0) ''

# --- F2b: the failing run: the runtime exit code reaches the failure line -------
$wsFail = 'C:/Temp/c28-stage3-selftest/ws-fail'
$sidFail = [guid]::NewGuid().ToString()
$runFail = Invoke-DriverRun $wsFail $sidFail 'ascii' '7'
[IO.File]::WriteAllLines('C:/Temp/c28-stage3-selftest/driver-run-fail.log', $runFail.Output, [Text.UTF8Encoding]::new($false))
Check 'F2' 'a failing runtime makes the driver fail with its own exit code 3' ($runFail.Exit -eq 3) ('exit=' + $runFail.Exit)
Check 'F2' 'the driver names the runtime exit code (7) in the failure line' (@($runFail.Output | Where-Object { $_ -like '*FAIL reason=runtime_run_failed exe=claude exit=7*' }).Count -gt 0) (($runFail.Output -join ' | '))

# --- G1: the re-run self healing of the driver (C29, static guards) -------------
# Pitfall A: the session id of the next link may come from the prompt file when
# the ledger has none. The order is fixed: parameter > ledger > prompt >
# generated. Pitfall B: the permit of the lock script needs the identity of the
# current lock holder, and never the id of the next link.
$idSrcParameter = $driverText.IndexOf('$sessionIdSource = ''parameter''')
$idSrcLedger = $driverText.IndexOf('$sessionIdSource = ''ledger''')
$idSrcPrompt = $driverText.IndexOf('$sessionIdSource = ''prompt''')
$idSrcGenerated = $driverText.IndexOf('$sessionIdSource = ''generated''')
Check 'G1' 'the driver resolves the session id in the order parameter > ledger > prompt > generated' (($idSrcParameter -ge 0) -and ($idSrcLedger -gt $idSrcParameter) -and ($idSrcPrompt -gt $idSrcLedger) -and ($idSrcGenerated -gt $idSrcPrompt)) ("parameter=" + $idSrcParameter + " ledger=" + $idSrcLedger + " prompt=" + $idSrcPrompt + " generated=" + $idSrcGenerated)
Check 'G1' 'the driver reads the session id out of the prompt file' ($driverText.Contains('RELAY_SESSION_ID=')) ''
Check 'G1' 'the driver hands the known lock holder to the prespawn of the lock script' ($driverText.Contains('$prespawnArgs += @(''-SessionId'', $chainLockHolder)')) ''
Check 'G1' 'the driver never hands the id of the next link to the prespawn' (-not $driverText.Contains('$prespawnArgs += @(''-SessionId'', $requestedSessionId)')) ''
Check 'G1' 'the driver prints one SPAWN_HINT line when no holder is known' ($driverText.Contains('SPAWN_HINT reason=chain_lock_absent')) ''
Check 'G1' 'the driver never takes the chain lock itself' (-not $driverText.Contains('''acquire''')) ''

# --- G2: the three session id scenarios of a re-run (C29, dry run only) ---------
# The dry run stops before the lock hand over: no chain is started and no lock
# is taken. Only the resolved session id is read out of the printed line.
$dryRoot = 'C:/Temp/c29-stage2-selftest'
if (-not (Test-Path -LiteralPath $dryRoot)) { New-Item -ItemType Directory -Path $dryRoot -Force | Out-Null }

function New-DryLedger {
  param([string]$Ws, [string]$NextId)
  $dir = Join-Path $Ws 'docs'
  if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  $ledger = '{"status":"running","current_stage":2,"max_stages":4,"next_session_id":"' + $NextId + '"}'
  [IO.File]::WriteAllText((Join-Path $dir 'relay.json'), $ledger, [Text.Encoding]::ASCII)
}

function New-DryPrompt {
  param([string]$Path, [string]$SessionId, [bool]$LfOnly)
  $eol = "`r`n"
  if ($LfOnly) { $eol = "`n" }
  [IO.File]::WriteAllText($Path, ('RELAY_SESSION_ID=' + $SessionId + $eol), [Text.Encoding]::ASCII)
}

function Invoke-DriverDryRun {
  param([string]$Ws, [string]$PromptFile, [string]$Sid)
  $driverArgs = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $driverPath, '-Runtime', 'claude-code', '-PromptFile', $PromptFile, '-WorkspaceDir', $Ws)
  if (-not [string]::IsNullOrWhiteSpace($Sid)) { $driverArgs += @('-SessionId', $Sid) }
  $prevEap3 = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $out = @()
  $code = -1
  try {
    $out = @(& (Get-Process -Id $PID).Path @driverArgs 2>&1 | ForEach-Object { [string]$_ })
    $code = $LASTEXITCODE
  } catch {
    $out = @('exception=' + $_.Exception.Message)
  } finally {
    $ErrorActionPreference = $prevEap3
  }
  return @{ Output = $out; Exit = $code }
}

$sidLedger = '11111111-1111-1111-1111-111111111111'
$sidPrompt = '22222222-2222-2222-2222-222222222222'
$sidParam = '33333333-3333-3333-3333-333333333333'
$sidOnlyPrompt = '44444444-4444-4444-4444-444444444444'

$wsA = Join-Path $dryRoot 'ws-ledger'
$promptA = Join-Path $dryRoot 'prompt-ledger.txt'
New-DryLedger -Ws $wsA -NextId $sidLedger
New-DryPrompt -Path $promptA -SessionId $sidPrompt -LfOnly $false
$runA = Invoke-DriverDryRun -Ws $wsA -PromptFile $promptA -Sid ''
$lineA = (@($runA.Output | Where-Object { $_ -like '*SPAWN_SESSION_ID*' }) -join ' ')
Check 'G2' 'a ledger session id wins over the one in the prompt (source=ledger)' (($lineA -like ('*id=' + $sidLedger + '*')) -and ($lineA -like '*source=ledger*')) $lineA

$wsB = Join-Path $dryRoot 'ws-parameter'
$promptB = Join-Path $dryRoot 'prompt-parameter.txt'
New-DryLedger -Ws $wsB -NextId $sidLedger
New-DryPrompt -Path $promptB -SessionId $sidPrompt -LfOnly $false
$runB = Invoke-DriverDryRun -Ws $wsB -PromptFile $promptB -Sid $sidParam
$lineB = (@($runB.Output | Where-Object { $_ -like '*SPAWN_SESSION_ID*' }) -join ' ')
Check 'G2' 'an explicit parameter wins over the ledger and over the prompt (source=parameter)' (($lineB -like ('*id=' + $sidParam + '*')) -and ($lineB -like '*source=parameter*')) $lineB

$wsC = Join-Path $dryRoot 'ws-prompt'
$promptC = Join-Path $dryRoot 'prompt-only.txt'
New-DryLedger -Ws $wsC -NextId ''
New-DryPrompt -Path $promptC -SessionId $sidOnlyPrompt -LfOnly $true
$runC = Invoke-DriverDryRun -Ws $wsC -PromptFile $promptC -Sid ''
$lineC = (@($runC.Output | Where-Object { $_ -like '*SPAWN_SESSION_ID*' }) -join ' ')
Check 'G2' 'an empty ledger falls back to the session id of the prompt (source=prompt)' (($lineC -like ('*id=' + $sidOnlyPrompt + '*')) -and ($lineC -like '*source=prompt*')) $lineC
Check 'G2' 'the dry run exits 0 and starts no chain' (($runC.Exit -eq 0) -and (-not (@($runC.Output | Where-Object { $_ -like '*RELAY_SPAWN_OK*' }).Count -gt 0))) ('exit=' + $runC.Exit + ' :: ' + ($runC.Output -join ' | '))
Check 'G2' 'the dry run never touches the chain lock (no permit, no adopt)' (-not (@($runC.Output | Where-Object { $_ -like '*SPAWN_LOCK*' }).Count -gt 0)) ($runC.Output -join ' | ')

# --- H1-H6: the cc-haha dry-run branch (C32 stage 2, only add) -----------------
# Until C32 the driver was only ever dry-run with -Runtime claude-code. The real
# chain runs cc-haha, whose launcher, prefix and config-dir hand-over were never
# exercised. These cases pin that branch with a controllable fixture: CC_HAHA_CLI
# points at a temporary claude-haha.cmd that declares a compiled stand-in sidecar,
# and the sidecar prints CONFIG_DIR / ARGS / a sentinel session id. The fixture
# lives under C:/Temp only; every case restores CC_HAHA_CLI.
$hRoot = 'C:/Temp/c32-stage2-selftest'
$hBin = Join-Path $hRoot 'bin'
$hLauncher = Join-Path $hRoot 'claude-haha.cmd'
$hSidecar = Join-Path $hBin 'claude-sidecar-fake.exe'
$hAppRoot = Join-Path $hRoot 'app-root'
$hConfig = Join-Path $hRoot 'config'
foreach ($hDir in @($hBin, $hAppRoot, $hConfig)) {
  if (-not (Test-Path -LiteralPath $hDir)) { New-Item -ItemType Directory -Path $hDir -Force | Out-Null }
}
$hSidecarWin = $hSidecar -replace '/', '\'
$hAppRootWin = $hAppRoot -replace '/', '\'
$hConfigWin = $hConfig -replace '/', '\'
$savedCcHahaCli = [string]$env:CC_HAHA_CLI
$savedClaudeConfigDir = [string]$env:CLAUDE_CONFIG_DIR

$hCsFile = Join-Path $hRoot 'fake-sidecar.cs'
$hCsSrc = @'
using System;
using System.Text;
using System.IO;

public static class FakeSidecar
{
    private static void WriteRaw(string text)
    {
        byte[] bytes = new UTF8Encoding(false).GetBytes(text);
        Stream stdout = Console.OpenStandardOutput();
        stdout.Write(bytes, 0, bytes.Length);
        stdout.Flush();
    }

    public static int Main(string[] args)
    {
        string cfg = Environment.GetEnvironmentVariable("CLAUDE_CONFIG_DIR");
        if (cfg == null) { cfg = ""; }
        WriteRaw("CONFIG_DIR=" + cfg + "\n");
        WriteRaw("ARGS=" + string.Join("|", args) + "\n");
        WriteRaw("{\"session_id\":\"66666666-6666-6666-6666-666666666666\",\"result\":\"ok\"}\n");
        return 0;
    }
}
'@
[IO.File]::WriteAllText($hCsFile, $hCsSrc, [Text.Encoding]::ASCII)

$hCsc = Join-Path $env:SystemRoot 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path -LiteralPath $hCsc)) { $hCsc = Join-Path $env:SystemRoot 'Microsoft.NET\Framework\v4.0.30319\csc.exe' }
$hCscOut = @()
$hCscExit = -1
$hCscOk = (Test-Path -LiteralPath $hCsc)
if ($hCscOk) {
  $prevEapH = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    $hCscOut = @(& $hCsc /nologo /target:exe ('/out:' + $hSidecarWin) ($hCsFile -replace '/', '\') 2>&1 | ForEach-Object { [string]$_ })
    $hCscExit = $LASTEXITCODE
  } catch {
    $hCscOut = @('exception=' + $_.Exception.Message)
  } finally {
    $ErrorActionPreference = $prevEapH
  }
  if ($hCscExit -ne 0) { $hCscOk = $false }
}
Check 'H1' 'the cc-haha stand-in sidecar compiles into a real program image' (($hCscOk) -and (Test-Path -LiteralPath $hSidecar)) ('cscExit=' + $hCscExit + ' :: ' + ($hCscOut -join ' | '))

$hLauncherText = (@(
  '@echo off',
  ('set "SIDECAR=' + $hSidecarWin + '"'),
  ('set "APP_ROOT=' + $hAppRootWin + '"'),
  ('set "CLAUDE_CONFIG_DIR=' + $hConfigWin + '"')
) -join "`r`n") + "`r`n"
[IO.File]::WriteAllText($hLauncher, $hLauncherText, [Text.Encoding]::ASCII)

$hSidPrompt = '55555555-5555-5555-5555-555555555555'
$hSidParam = '33333333-3333-3333-3333-333333333333'
$hSidLedger = '11111111-1111-1111-1111-111111111111'
$hPrompt = Join-Path $hRoot 'prompt-selftest.txt'
# One line, no trailing newline: the prompt becomes the last argv entry of the
# sidecar and an embedded newline would split the captured ARGS line in two.
[IO.File]::WriteAllText($hPrompt, ('RELAY_SESSION_ID=' + $hSidPrompt), [Text.Encoding]::ASCII)

function Invoke-DriverCcHaha {
  param([string]$Ws, [string]$PromptFile, [string]$Sid, [switch]$Execute)
  if (-not (Test-Path -LiteralPath $Ws)) { New-Item -ItemType Directory -Path $Ws -Force | Out-Null }
  $hArgs = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $driverPath, '-Runtime', 'cc-haha', '-PromptFile', $PromptFile, '-WorkspaceDir', $Ws)
  if (-not [string]::IsNullOrWhiteSpace($Sid)) { $hArgs += @('-SessionId', $Sid) }
  if ($Execute) { $hArgs += '-Execute' }
  $prevEapR = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $hCfgBefore = [string]$env:CLAUDE_CONFIG_DIR
  $hOut = @()
  $hCode = -1
  try {
    $env:CC_HAHA_CLI = $hLauncher
    $hOut = @(& (Get-Process -Id $PID).Path @hArgs 2>&1 | ForEach-Object { [string]$_ })
    $hCode = $LASTEXITCODE
  } catch {
    $hOut = @('exception=' + $_.Exception.Message)
  } finally {
    $hCfgAfter = [string]$env:CLAUDE_CONFIG_DIR
    $env:CC_HAHA_CLI = $savedCcHahaCli
    $ErrorActionPreference = $prevEapR
  }
  return @{ Output = $hOut; Exit = $hCode; ConfigBefore = $hCfgBefore; ConfigAfter = $hCfgAfter }
}

function Get-SpawnLine {
  param([string[]]$Lines, [string]$Tag)
  return (@($Lines | Where-Object { $_ -like ($Tag + ' *') }) -join "`n")
}

# --- H1: a fixture hit prints the exact cc-haha machine line, dry run only -----
$hWsDry = Join-Path $hRoot 'ws-dry'
$hRun1 = Invoke-DriverCcHaha -Ws $hWsDry -PromptFile $hPrompt -Sid ''
$hExpectCli = 'SPAWN_CC_HAHA_CLI exe=' + $hSidecarWin + ' prefix=cli --app-root ' + $hAppRootWin + ' config_dir=' + $hConfigWin + ' source=claude-haha.cmd'
$hCliLine = Get-SpawnLine -Lines $hRun1.Output -Tag 'SPAWN_CC_HAHA_CLI'
Check 'H1' 'the cc-haha dry run exits 0' ($hRun1.Exit -eq 0) ('exit=' + $hRun1.Exit + ' :: ' + ($hRun1.Output -join ' | '))
Check 'H1' 'the launcher hit prints the exact SPAWN_CC_HAHA_CLI line (exe/prefix/config_dir/source)' ($hCliLine -eq $hExpectCli) ('got=' + $hCliLine)
Check 'H1' 'the cc-haha runtime is named on the SPAWN_RUNTIME line' ((Get-SpawnLine -Lines $hRun1.Output -Tag 'SPAWN_RUNTIME') -eq 'SPAWN_RUNTIME runtime=cc-haha') ''
Check 'H1' 'the dry run prints SPAWN_EXECUTE=false' (@($hRun1.Output | Where-Object { $_ -eq 'SPAWN_EXECUTE=false (add -Execute to run the command above)' }).Count -gt 0) ($hRun1.Output -join ' | ')
Check 'H1' 'the dry run leaves the workspace empty (no settings, no output file)' (@(Get-ChildItem -LiteralPath $hWsDry -Force -Recurse).Count -eq 0) ([string]@(Get-ChildItem -LiteralPath $hWsDry -Force -Recurse).Count)
Check 'H1' 'the cc-haha dry run never touches the chain lock (no SPAWN_LOCK line)' (-not (@($hRun1.Output | Where-Object { $_ -like '*SPAWN_LOCK*' }).Count -gt 0)) ($hRun1.Output -join ' | ')
Check 'H1' 'the cc-haha dry run starts no chain (no RELAY_SPAWN_OK)' (-not (@($hRun1.Output | Where-Object { $_ -like '*RELAY_SPAWN_OK*' }).Count -gt 0)) ($hRun1.Output -join ' | ')

# --- H2: the command shape: prefix first, every flag before the prompt ----------
$hCmdLine = Get-SpawnLine -Lines $hRun1.Output -Tag 'SPAWN_COMMAND'
$hCmd = ''
if ($hCmdLine.StartsWith('SPAWN_COMMAND ')) { $hCmd = $hCmdLine.Substring('SPAWN_COMMAND '.Length) }
$iCli = $hCmd.IndexOf(' cli --app-root ')
$iOut = $hCmd.IndexOf(' --output-format json')
$iSid = $hCmd.IndexOf(' --session-id ')
$iAdd = $hCmd.IndexOf(' --add-dir ')
$iPerm = $hCmd.IndexOf(' --permission-mode ')
$iTools = $hCmd.IndexOf(' --allowedTools ')
$iSettings = $hCmd.IndexOf(' --settings ')
$iPrompt = $hCmd.IndexOf(' -p <prompt from file>')
Check 'H2' 'the printed command starts with the fixture sidecar and the cli --app-root prefix' ($hCmd.StartsWith($hSidecarWin + ' cli --app-root ' + $hAppRootWin)) $hCmd
Check 'H2' 'the cc-haha prefix sits before every Claude flag (--output-format)' (($iCli -ge 0) -and ($iOut -gt $iCli)) ('cli=' + $iCli + ' format=' + $iOut)
Check 'H2' 'the Claude flags keep their order: output-format, session-id, add-dir, permission-mode, allowedTools, settings' (($iOut -ge 0) -and ($iSid -gt $iOut) -and ($iAdd -gt $iSid) -and ($iPerm -gt $iAdd) -and ($iTools -gt $iPerm) -and ($iSettings -gt $iTools)) ('out=' + $iOut + ' sid=' + $iSid + ' add=' + $iAdd + ' perm=' + $iPerm + ' tools=' + $iTools + ' settings=' + $iSettings)
Check 'H2' 'the prompt is the last argument (-p <prompt from file> at the end, only once)' (($iPrompt -gt $iSettings) -and $hCmd.EndsWith(' -p <prompt from file>') -and ($hCmd.LastIndexOf(' -p ') -eq $iPrompt)) ('prompt=' + $iPrompt + ' lastP=' + $hCmd.LastIndexOf(' -p '))

# --- H3: the session id source is decidable for cc-haha too ---------------------
$hLineSid = Get-SpawnLine -Lines $hRun1.Output -Tag 'SPAWN_SESSION_ID'
Check 'H3' 'a cc-haha dry run reads the session id out of the prompt (source=prompt)' (($hLineSid -like ('*id=' + $hSidPrompt + '*')) -and ($hLineSid -like '*source=prompt*')) $hLineSid
$hWsParam = Join-Path $hRoot 'ws-param'
$hRunParam = Invoke-DriverCcHaha -Ws $hWsParam -PromptFile $hPrompt -Sid $hSidParam
$hLineParam = Get-SpawnLine -Lines $hRunParam.Output -Tag 'SPAWN_SESSION_ID'
Check 'H3' 'an explicit parameter wins for cc-haha (source=parameter)' (($hLineParam -like ('*id=' + $hSidParam + '*')) -and ($hLineParam -like '*source=parameter*')) $hLineParam
$hWsLedger = Join-Path $hRoot 'ws-ledger'
$hLedgerDir = Join-Path $hWsLedger 'docs'
if (-not (Test-Path -LiteralPath $hLedgerDir)) { New-Item -ItemType Directory -Path $hLedgerDir -Force | Out-Null }
[IO.File]::WriteAllText((Join-Path $hLedgerDir 'relay.json'), ('{"status":"running","current_stage":2,"max_stages":4,"next_session_id":"' + $hSidLedger + '"}'), [Text.Encoding]::ASCII)
$hRunLedger = Invoke-DriverCcHaha -Ws $hWsLedger -PromptFile $hPrompt -Sid ''
$hLineLedger = Get-SpawnLine -Lines $hRunLedger.Output -Tag 'SPAWN_SESSION_ID'
Check 'H3' 'a running ledger wins over the prompt for cc-haha (source=ledger)' (($hLineLedger -like ('*id=' + $hSidLedger + '*')) -and ($hLineLedger -like '*source=ledger*')) $hLineLedger

# --- H4: the config dir really reaches the sidecar (-Execute, fake image) -------
$hWsExec = Join-Path $hRoot 'ws-exec'
$hRunExec = Invoke-DriverCcHaha -Ws $hWsExec -PromptFile $hPrompt -Sid '' -Execute
$hOkLine = Get-SpawnLine -Lines $hRunExec.Output -Tag 'RELAY_SPAWN_OK'
Check 'H4' 'the cc-haha execute run against the fake sidecar exits 0 and reports RELAY_SPAWN_OK' (($hRunExec.Exit -eq 0) -and ($hOkLine -like '*runtime=cc-haha*') -and ($hOkLine -like '*session_id=66666666-6666-6666-6666-666666666666*')) ('exit=' + $hRunExec.Exit + ' :: ' + $hOkLine + ' :: ' + ($hRunExec.Output -join ' | '))
$hOutFile = Join-Path $hWsExec ('docs\relay\relay-spawn-output\' + $hSidPrompt + '.txt')
$hOutExists = Test-Path -LiteralPath $hOutFile
Check 'H4' 'the cc-haha execute run writes the runtime output file' $hOutExists $hOutFile
if ($hOutExists) {
  $hOutLines = @([IO.File]::ReadAllLines($hOutFile, [Text.Encoding]::UTF8))
  # C44: the upstream device writes the SPAWN_INFLIGHT and SPAWN_COMMAND header
  # lines into the evidence file BEFORE the child output, so the child lines are
  # no longer at index 0 and 1. Look them up by their prefix instead.
  $hCfgLines = @($hOutLines | Where-Object { $_ -like 'CONFIG_DIR=*' })
  $hArgLines = @($hOutLines | Where-Object { $_ -like 'ARGS=*' })
  Check 'H4' 'CLAUDE_CONFIG_DIR reaches the child process verbatim (the CONFIG_DIR line of the evidence file)' (($hCfgLines.Count -ge 1) -and ($hCfgLines[0] -eq ('CONFIG_DIR=' + $hConfigWin))) (@($hOutLines) -join ' | ')
  Check 'H4' 'the real argv keeps the prefix and the flags before the prompt' (($hArgLines.Count -ge 1) -and ($hArgLines[0].StartsWith(('ARGS=cli|--app-root|' + $hAppRootWin + '|--output-format|json|--session-id|' + $hSidPrompt + '|--add-dir|')))) (@($hOutLines) -join ' | ')
}
Check 'H4' 'the execute run does not leak CLAUDE_CONFIG_DIR into the calling process' ($hRunExec.ConfigAfter -eq $hRunExec.ConfigBefore) ('before=' + $hRunExec.ConfigBefore + ' after=' + $hRunExec.ConfigAfter)
Check 'H4' 'the cc-haha execute run without -AdoptLock takes no chain lock' (-not (@($hRunExec.Output | Where-Object { $_ -like '*SPAWN_LOCK*' }).Count -gt 0)) ($hRunExec.Output -join ' | ')

# --- H5: the negative cases stay red with their exact literals ------------------
$hWsNeg = Join-Path $hRoot 'ws-neg'
$hMissingPrompt = Join-Path $hRoot 'no-such-prompt.txt'
$hRunMissing = Invoke-DriverCcHaha -Ws $hWsNeg -PromptFile $hMissingPrompt -Sid ''
Check 'H5' 'a missing prompt file fails cc-haha with exit 2 and its literal' (($hRunMissing.Exit -eq 2) -and (@($hRunMissing.Output | Where-Object { $_ -like 'FAIL reason=prompt_file_missing path=*' }).Count -gt 0)) ('exit=' + $hRunMissing.Exit + ' :: ' + ($hRunMissing.Output -join ' | '))
$hLargePrompt = Join-Path $hRoot 'prompt-large.txt'
[IO.File]::WriteAllText($hLargePrompt, (('a' * 60001)), [Text.Encoding]::ASCII)
$hRunLarge = Invoke-DriverCcHaha -Ws $hWsNeg -PromptFile $hLargePrompt -Sid ''
Check 'H5' 'a 60001 char prompt fails cc-haha with exit 2 and its literal' (($hRunLarge.Exit -eq 2) -and (@($hRunLarge.Output | Where-Object { $_ -eq 'FAIL reason=prompt_too_large chars=60001 limit=60000' }).Count -gt 0)) ('exit=' + $hRunLarge.Exit + ' :: ' + ($hRunLarge.Output -join ' | '))
$hWsUuid = Join-Path $hRoot 'ws-bad-uuid'
$hRunUuid = Invoke-DriverCcHaha -Ws $hWsUuid -PromptFile $hPrompt -Sid 'not-a-uuid'
Check 'H5' 'a non UUID session id fails cc-haha with exit 2 and its literal' (($hRunUuid.Exit -eq 2) -and (@($hRunUuid.Output | Where-Object { $_ -eq 'FAIL reason=session_id_not_uuid value=not-a-uuid' }).Count -gt 0)) ('exit=' + $hRunUuid.Exit + ' :: ' + ($hRunUuid.Output -join ' | '))

# --- H6: fixture hygiene: the caller environment is restored --------------------
Check 'H6' 'CC_HAHA_CLI is restored to its pre-test value' ([string]$env:CC_HAHA_CLI -eq $savedCcHahaCli) ('before=' + $savedCcHahaCli + ' after=' + [string]$env:CC_HAHA_CLI)
Check 'H6' 'CLAUDE_CONFIG_DIR is left untouched by the fixture runs' ([string]$env:CLAUDE_CONFIG_DIR -eq $savedClaudeConfigDir) ('before=' + $savedClaudeConfigDir + ' after=' + [string]$env:CLAUDE_CONFIG_DIR)
$hAllowed = @('bin', 'config', 'app-root', 'claude-haha.cmd', 'fake-sidecar.cs', 'prompt-selftest.txt', 'prompt-large.txt', 'ws-dry', 'ws-param', 'ws-ledger', 'ws-exec', 'ws-neg', 'ws-bad-uuid')
$hExtra = @(Get-ChildItem -LiteralPath $hRoot -Force | Where-Object { $hAllowed -notcontains $_.Name })
Check 'H6' 'the fixture root holds only the expected entries' ($hExtra.Count -eq 0) (($hExtra | ForEach-Object { $_.Name }) -join ' | ')

# --- I1: the machine readable SPAWN_HINT_V1 line (C33 stage 2, only add) --------
# The lock FREE branch of the driver prints one human line. C33 adds a second
# line next to it that a script can decide on: a fixed prefix, exactly four
# keys in a fixed order, no space inside any value, the argv of the hint joined
# by a pipe. The existing line stays verbatim. The parser below is the contract
# both selftests implement; a malformed sample must come back RED with a
# non-empty code, never by "the text is not there".
$hintV1Canonical = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>'
$hintFreeText = 'SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>'

function Parse-SpawnHintV1 {
  param([string]$Line)
  $required = @('reason', 'holder', 'action', 'hint_argv')
  if ($null -eq $Line) { return @{ Ok = $false; Code = 'bad_prefix' } }
  $tokens = @($Line -split ' ')
  if ($tokens.Count -lt 1 -or $tokens[0] -ne 'SPAWN_HINT_V1') { return @{ Ok = $false; Code = 'bad_prefix' } }
  if ($tokens.Count -lt 2) { return @{ Ok = $false; Code = 'bad_token_count' } }
  $seen = @()
  $vals = @{}
  foreach ($t in $tokens[1..($tokens.Count - 1)]) {
    if ($t -notmatch '^[a-z_]+=[^ ]*$') { return @{ Ok = $false; Code = 'bad_token_shape' } }
    $eq = $t.IndexOf('=')
    $k = $t.Substring(0, $eq)
    $vals[$k] = $t.Substring($eq + 1)
    $seen += $k
  }
  $distinct = @($seen | Select-Object -Unique)
  if (($distinct.Count -ne $required.Count) -or (@($required | Where-Object { $distinct -notcontains $_ }).Count -gt 0)) {
    return @{ Ok = $false; Code = 'bad_key_set' }
  }
  for ($i = 0; $i -lt $required.Count; $i++) {
    if ($seen[$i] -ne $required[$i]) { return @{ Ok = $false; Code = 'bad_key_order' } }
  }
  $argv = @(([string]$vals['hint_argv']) -split '\|')
  if ($argv.Count -eq 0) { return @{ Ok = $false; Code = 'bad_hint_argv' } }
  foreach ($item in $argv) {
    if ($item -eq '') { return @{ Ok = $false; Code = 'bad_hint_argv' } }
    if ($item -match '\s') { return @{ Ok = $false; Code = 'bad_hint_argv' } }
  }
  if ($tokens.Count -ne ($required.Count + 1)) { return @{ Ok = $false; Code = 'bad_token_count' } }
  return @{ Ok = $true; Code = ''; Keys = $seen; Values = $vals }
}

$v1Hits = @([regex]::Matches($driverText, [regex]::Escape('SPAWN_HINT_V1 ')))
Check 'I1' 'the driver prints the SPAWN_HINT_V1 line exactly once' ($v1Hits.Count -eq 1) ('count=' + $v1Hits.Count)
$v1Line = ''
foreach ($dl in ($driverText -split "`n")) {
  if ($dl.Contains('SPAWN_HINT_V1 ')) {
    $m = [regex]::Match($dl, 'Say \("([^"]*)"\)')
    if ($m.Success) { $v1Line = $m.Groups[1].Value }
  }
}
Check 'I1' 'the SPAWN_HINT_V1 line is the canonical one, byte for byte' ($v1Line -eq $hintV1Canonical) $v1Line
Check 'I1' 'the free text SPAWN_HINT line is still there verbatim' ($driverText.Contains($hintFreeText)) ''
Check 'I1' 'the free text SPAWN_HINT line is still there exactly once' (([regex]::Matches($driverText, [regex]::Escape($hintFreeText))).Count -eq 1) ''
Check 'I1' 'the V1 line sits immediately after the free text line' ($driverText.Contains('Say ("' + $hintFreeText + '")' + "`n    Say (`"" + $hintV1Canonical + "`")")) ''
$parsedCanonical = Parse-SpawnHintV1 -Line $hintV1Canonical
Check 'I1' 'the canonical line parses green' ($parsedCanonical.Ok) ('code=' + $parsedCanonical.Code)
Check 'I1' 'the canonical line carries the four keys in the fixed order' (($parsedCanonical.Keys -join ',') -eq 'reason,holder,action,hint_argv') (($parsedCanonical.Keys -join ','))
Check 'I1' 'no value of the canonical line carries a space' (-not (@($parsedCanonical.Values.Keys) | Where-Object { ([string]$parsedCanonical.Values[$_]) -match '\s' })) ''

# --- I2: the malformed samples must come back RED with a code ------------------
$negatives = @(
  @{ Name = 'N1 a missing key'; Line = 'SPAWN_HINT_V1 holder= action=acquire_the_chain_lock_before_respawn hint_argv=a|b'; Code = 'bad_key_set' },
  @{ Name = 'N2 a value with a space'; Line = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1 -Action acquire'; Code = 'bad_token_shape' },
  @{ Name = 'N3 the wrong key order'; Line = 'SPAWN_HINT_V1 holder= reason=chain_lock_absent action=acquire_the_chain_lock_before_respawn hint_argv=a|b'; Code = 'bad_key_order' },
  @{ Name = 'N4 the wrong prefix'; Line = 'SPAWN_HINT_V2 reason=chain_lock_absent holder= action=x hint_argv=a|b'; Code = 'bad_prefix' },
  @{ Name = 'N5 one key too many'; Line = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=a|b extra=1'; Code = 'bad_key_set' }
)
foreach ($neg in $negatives) {
  $negVerdict = Parse-SpawnHintV1 -Line $neg.Line
  Check 'I2' ($neg.Name + ' is RED at the parser verdict level') ((-not $negVerdict.Ok) -and ($negVerdict.Code -ne '')) ('code=' + $negVerdict.Code)
  Check 'I2' ($neg.Name + ' reports the expected code') ($negVerdict.Code -eq $neg.Code) ('code=' + $negVerdict.Code + ' expected=' + $neg.Code)
}

# --- J1: the runtime shape of the V1 line (C33 stage 2, only add) --------------
# The driver runs against a FAKE repo: a copy of the driver and of the lock
# script under C:/Temp. The driver resolves the lock script and the lock file
# from $PSScriptRoot, so the copy takes the lock FREE branch on its own. The
# real driver is NEVER run with -AdoptLock: that would touch the real chain
# lock.
$jRoot = 'C:/Temp/c33-stage2-selftest'
# C44: the upstream lock script resolves the chain lock as
# <script dir>/../.. + docs\relay\.relay.lock, so the fake repo has to carry
# the docs/relay shape or the lock directory does not exist and the in flight
# gate of the driver never runs. The assertions are unchanged, only the path of
# the fake repo moved one level down.
$jFake = Join-Path $jRoot 'fake-repo\docs\relay'
$jWs = Join-Path $jRoot 'ws-run'
foreach ($jDir in @($jFake, $jWs)) {
  if (-not (Test-Path -LiteralPath $jDir)) { New-Item -ItemType Directory -Path $jDir -Force | Out-Null }
}
Copy-Item -LiteralPath $driverPath -Destination (Join-Path $jFake 'relay-spawn.ps1') -Force
Copy-Item -LiteralPath (Join-Path $repoRoot 'docs\relay\relay-lock.ps1') -Destination (Join-Path $jFake 'relay-lock.ps1') -Force
$jSid = '77777777-7777-7777-7777-777777777777'
$jPrompt = Join-Path $jRoot 'prompt.txt'
[IO.File]::WriteAllText($jPrompt, ('RELAY_SESSION_ID=' + $jSid + "`n"), [Text.Encoding]::ASCII)

$jArgs = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $jFake 'relay-spawn.ps1'),
  '-Runtime', 'claude-code', '-PromptFile', $jPrompt, '-WorkspaceDir', $jWs, '-Execute', '-AdoptLock')
$prevEapJ = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
$jOut = @()
$jCode = -1
try {
  $jOut = @(& (Get-Process -Id $PID).Path @jArgs 2>&1 | ForEach-Object { [string]$_ })
  $jCode = $LASTEXITCODE
} catch {
  $jOut = @('exception=' + $_.Exception.Message)
} finally {
  $ErrorActionPreference = $prevEapJ
}
[IO.File]::WriteAllLines((Join-Path $jRoot 'driver-run-lockfree.log'), $jOut, [Text.UTF8Encoding]::new($false))

$jFreeLines = @($jOut | Where-Object { $_ -like 'SPAWN_HINT *' })
$jV1Lines = @($jOut | Where-Object { $_ -like 'SPAWN_HINT_V1 *' })
Check 'J1' 'the fake repo run exits 3 (the lock hand over is refused)' ($jCode -eq 3) ('exit=' + $jCode + ' :: ' + ($jOut -join ' | '))
Check 'J1' 'the fake repo run prints exactly one free text SPAWN_HINT line' ($jFreeLines.Count -eq 1) ($jFreeLines -join ' | ')
Check 'J1' 'the free text SPAWN_HINT line is printed verbatim' (($jFreeLines.Count -eq 1) -and ($jFreeLines[0] -eq $hintFreeText)) ($jFreeLines -join ' | ')
Check 'J1' 'the fake repo run prints exactly one SPAWN_HINT_V1 line' ($jV1Lines.Count -eq 1) ($jOut -join ' | ')
Check 'J1' 'the runtime SPAWN_HINT_V1 line is the canonical one, byte for byte' (($jV1Lines.Count -eq 1) -and ($jV1Lines[0] -eq $hintV1Canonical)) ($jV1Lines -join ' | ')
$jParsed = Parse-SpawnHintV1 -Line (($jV1Lines | Select-Object -First 1))
Check 'J1' 'the runtime line parses green' ($jParsed.Ok) ('code=' + $jParsed.Code)
Check 'J1' 'the runtime line carries the four keys in the fixed order' (($jParsed.Keys -join ',') -eq 'reason,holder,action,hint_argv') (($jParsed.Keys -join ','))
Check 'J1' 'no value of the runtime line carries a space' (-not (@($jParsed.Values.Keys) | Where-Object { ([string]$jParsed.Values[$_]) -match '\s' })) ''
Check 'J1' 'the lock side refuses with missing_session and the driver reports exit 6' ((@($jOut | Where-Object { $_ -eq 'SPAWN_OUTPUT SPAWN_REFUSED reason=missing_session' }).Count -gt 0) -and (@($jOut | Where-Object { $_ -eq 'FAIL reason=lock_prespawn_failed exit=6' }).Count -gt 0)) ($jOut -join ' | ')
Check 'J1' 'the fake repo got no lock file (the driver never takes the chain lock)' (-not (Test-Path -LiteralPath (Join-Path $jFake '.relay.lock'))) $jFake
Check 'J1' 'the fake repo driver copy is byte identical to the shipped driver' ((Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $jFake 'relay-spawn.ps1')).Hash -eq (Get-FileHash -Algorithm SHA256 -LiteralPath $driverPath).Hash) ''

# --- K/L: the first real consumer of SPAWN_HINT_V1 (C34 stage 2, only add) ------
# The consumer is a leaf tool: this selftest runs the TOOL, never the .cjs
# selftest (the .cjs selftest already runs this file, so running it from here
# would close a cycle).
# Every case runs against a FAKE repo under C:/Temp: the copy of the lock
# script resolves its own lock file from its own location, so the real chain
# lock of this repository is never touched. The hash of the real lock file is
# taken before and after the group to prove it.
$kTool = Join-Path $repoRoot 'tools\relay-lock-recover.cjs'
$kLockSrc = Join-Path $repoRoot 'docs\relay\relay-lock.ps1'
$kRealLock = Join-Path $repoRoot 'docs\relay\.relay.lock'
$kRun = Join-Path 'C:/Temp/c34-stage2-selftest' ('run-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $kRun -Force | Out-Null

Check 'K1' 'the consumer tool exists' (Test-Path -LiteralPath $kTool -PathType Leaf) $kTool
$kToolBytes = @()
if (Test-Path -LiteralPath $kTool -PathType Leaf) { $kToolBytes = [IO.File]::ReadAllBytes($kTool) }
$kBom = ($kToolBytes.Length -ge 3 -and $kToolBytes[0] -eq 239 -and $kToolBytes[1] -eq 187 -and $kToolBytes[2] -eq 191)
$kCr = 0
$kNonAscii = 0
foreach ($x in $kToolBytes) {
  if ($x -eq 13) { $kCr = $kCr + 1 }
  if ($x -gt 127) { $kNonAscii = $kNonAscii + 1 }
}
Check 'K1' 'the consumer tool has no BOM' (-not $kBom) ''
Check 'K1' 'the consumer tool has no CR' ($kCr -eq 0) ([string]$kCr)
Check 'K1' 'the consumer tool stays ascii only' ($kNonAscii -eq 0) ([string]$kNonAscii)
$kToolSrc = [IO.File]::ReadAllText($kTool)
Check 'K1' 'the consumer tool resolves the ps executable at run time (no literal capture point)' (-not ($kToolSrc -match '(?im)\(\s*''powershell')) ''
Check 'K1' 'the consumer tool decodes the ps output through the in repo decoder' ($kToolSrc.Contains('ps-decode.cjs')) ''

$nodeExe = ''
try {
  $nodeCmd = Get-Command node -ErrorAction Stop
  $nodeExe = [string]$nodeCmd.Source
} catch {
  $nodeExe = ''
}
if ($nodeExe -eq '') { $nodeExe = 'node' }
Check 'K1' 'the node executable resolves' ($nodeExe -ne '') ''

function New-FakeRepo {
  param([string]$Root)
  $dir = Join-Path $Root 'docs\relay'
  if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  Copy-Item -LiteralPath $kLockSrc -Destination (Join-Path $dir 'relay-lock.ps1') -Force
  return (Join-Path $dir 'relay-lock.ps1')
}

function Write-HintFile {
  param([string]$Path, [string]$Content)
  [IO.File]::WriteAllText($Path, ($Content + "`n"), [Text.Encoding]::ASCII)
}

function Invoke-Recover {
  param([string[]]$ToolArgs)
  $errFile = Join-Path $kRun ('err-' + [guid]::NewGuid().ToString('N') + '.txt')
  $prevEapK = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $out = @()
  $code = -1
  try {
    $out = @(& $nodeExe $kTool @ToolArgs 2> $errFile | ForEach-Object { [string]$_ })
    $code = $LASTEXITCODE
  } catch {
    $out = @('exception=' + $_.Exception.Message)
  } finally {
    $ErrorActionPreference = $prevEapK
  }
  $json = $null
  $jsonLine = ''
  foreach ($l in $out) {
    $t = ([string]$l).Trim()
    if ($t.StartsWith('{')) {
      $jsonLine = $t
      try { $json = $t | ConvertFrom-Json } catch { $json = $null }
    }
  }
  return @{ Output = $out; Exit = $code; Json = $json; JsonLine = $jsonLine }
}

$kRealLockBefore = ''
if (Test-Path -LiteralPath $kRealLock -PathType Leaf) {
  $kRealLockBefore = (Get-FileHash -Algorithm SHA256 -LiteralPath $kRealLock).Hash
}

$kSid = '11111111-1111-1111-1111-111111111111'
$kLedgerSid = '22222222-2222-2222-2222-222222222222'
$kHintFile = Join-Path $kRun 'hint-canonical.txt'
Write-HintFile -Path $kHintFile -Content $hintV1Canonical

# --- K2 (P1): the canonical hint takes the lock of the fake repo ---------------
$kFakePos = Join-Path $kRun 'repo-pos'
$kLockPos = New-FakeRepo -Root $kFakePos
$kPosLockFile = Join-Path $kFakePos 'docs\relay\.relay.lock'
$pos = Invoke-Recover -ToolArgs @('--driver-output', $kHintFile, '--session-id', $kSid,
  '--stage', '2', '--title', 'c34-ring2', '--lock-script', $kLockPos)
Check 'K2' 'the canonical hint is accepted and the lock is really taken' (($pos.Exit -eq 0) -and ($null -ne $pos.Json) -and ($pos.Json.ok -eq $true) -and ($pos.Json.acquired -eq $true) -and ($pos.Json.exit -eq 0) -and ($pos.Json.detail -eq 'acquired')) ('exit=' + $pos.Exit + ' :: ' + $pos.JsonLine)
Check 'K2' 'the conclusion carries the resolved session id and stage' (($null -ne $pos.Json) -and ($pos.Json.session_id -eq $kSid) -and ($pos.Json.stage -eq 2)) $pos.JsonLine
Check 'K2' 'the conclusion carries the parsed reason and action' (($null -ne $pos.Json) -and ($pos.Json.reason -eq 'chain_lock_absent') -and ($pos.Json.action -eq 'acquire_the_chain_lock_before_respawn')) $pos.JsonLine
Check 'K2' 'the fake repo got the lock file' (Test-Path -LiteralPath $kPosLockFile -PathType Leaf) $kFakePos
if (Test-Path -LiteralPath $kPosLockFile -PathType Leaf) {
  $posLock = [IO.File]::ReadAllText($kPosLockFile) | ConvertFrom-Json
  Check 'K2' 'the lock of the fake repo is held by the resolved session id' ($posLock.holder -eq $kSid) ([string]$posLock.holder)
  Check 'K2' 'the lock of the fake repo carries the resolved stage and title' (($posLock.stage -eq 2) -and ($posLock.title -eq 'c34-ring2')) (([string]$posLock.stage) + '/' + ([string]$posLock.title))
}

# --- K3 (P2): the dry run validates without taking the lock -------------------
$kFakeDry = Join-Path $kRun 'repo-dry'
$kLockDry = New-FakeRepo -Root $kFakeDry
$dry = Invoke-Recover -ToolArgs @('--driver-output', $kHintFile, '--session-id', $kSid,
  '--stage', '2', '--title', 'c34-ring2', '--lock-script', $kLockDry, '--dry-run')
Check 'K3' 'the dry run validates and reports dry_run without acquiring' (($dry.Exit -eq 0) -and ($null -ne $dry.Json) -and ($dry.Json.ok -eq $true) -and ($dry.Json.acquired -eq $false) -and ($dry.Json.exit -eq -1) -and ($dry.Json.detail -eq 'dry_run')) ('exit=' + $dry.Exit + ' :: ' + $dry.JsonLine)
Check 'K3' 'the dry run left the fake repo without a lock file' (-not (Test-Path -LiteralPath (Join-Path $kFakeDry 'docs\relay\.relay.lock'))) $kFakeDry

# --- K4 (P3): the session id comes from the ledger when it is not given -------
$kFakeLedger = Join-Path $kRun 'repo-ledger'
$kLockLedger = New-FakeRepo -Root $kFakeLedger
$kLedgerFile = Join-Path $kFakeLedger 'docs\relay.json'
[IO.File]::WriteAllText($kLedgerFile, ('{"status":"running","current_stage":2,"max_stages":4,"next_session_id":"' + $kLedgerSid + '"}'), [Text.Encoding]::ASCII)
$led = Invoke-Recover -ToolArgs @('--driver-output', $kHintFile, '--stage', '2',
  '--title', 'c34-ring2', '--lock-script', $kLockLedger, '--ledger', $kLedgerFile)
Check 'K4' 'the session id is taken from the ledger when it is not given' (($led.Exit -eq 0) -and ($null -ne $led.Json) -and ($led.Json.session_id -eq $kLedgerSid) -and ($led.Json.acquired -eq $true)) ('exit=' + $led.Exit + ' :: ' + $led.JsonLine)
Check 'K4' 'the ledger driven run wrote the lock of the fake repo' (Test-Path -LiteralPath (Join-Path $kFakeLedger 'docs\relay\.relay.lock') -PathType Leaf) $kFakeLedger

# --- L1: the negative cases stay red with their exact codes -------------------
# Every negative case must be rejected, must report its own code and must not
# have executed any acquire (the fake repo stays without a lock file).
$kFakeNeg = Join-Path $kRun 'repo-neg'
$kLockNeg = New-FakeRepo -Root $kFakeNeg
$kNegLockFile = Join-Path $kFakeNeg 'docs\relay\.relay.lock'
$kEmptyLedger = Join-Path $kRun 'empty-ledger.json'
[IO.File]::WriteAllText($kEmptyLedger, '{"status":"running","next_session_id":""}', [Text.Encoding]::ASCII)

$kNegCases = @(
  @{ Id = 'N1'; Name = 'a missing key'; Code = 'bad_key_set'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = 'SPAWN_HINT_V1 holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>' },
  @{ Id = 'N2'; Name = 'a value with a space'; Code = 'bad_token_shape'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1 -Action acquire' },
  @{ Id = 'N3'; Name = 'the wrong key order'; Code = 'bad_key_order'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = 'SPAWN_HINT_V1 holder= reason=chain_lock_absent action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>' },
  @{ Id = 'N4'; Name = 'the wrong prefix'; Code = 'bad_prefix'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = 'SPAWN_HINT_V2 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>' },
  @{ Id = 'N5'; Name = 'one key too many'; Code = 'bad_key_set'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title> extra=1' },
  @{ Id = 'N6'; Name = 'a reason that is not the chain lock'; Code = 'reason_not_chain_lock_absent'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = 'SPAWN_HINT_V1 reason=other holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>' },
  @{ Id = 'N7'; Name = 'an action that is not the acquire'; Code = 'action_not_acquire_the_chain_lock_before_respawn'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=release_the_chain_lock hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>' },
  @{ Id = 'N8'; Name = 'an argv that does not match the shape'; Code = 'argv_shape_mismatch'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|release|-SessionId|<target-id>|-Stage|<n>|-Title|<title>' },
  @{ Id = 'N9'; Name = 'a placeholder that was not substituted'; Code = 'placeholder_not_substituted'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<sid>|-Stage|<n>|-Title|<title>' },
  @{ Id = 'N10'; Name = 'no hint line at all'; Code = 'no_hint_line'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = 'SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire' },
  @{ Id = 'N11'; Name = 'two hint lines'; Code = 'multiple_hint_lines'; Session = 'given'; Stage = '2'; Lock = 'real'; Line = ($hintV1Canonical + "`n" + $hintV1Canonical) },
  @{ Id = 'N12'; Name = 'no session id at all'; Code = 'session_id_missing'; Session = 'ledger-empty'; Stage = '2'; Lock = 'real'; Line = $hintV1Canonical },
  @{ Id = 'N13'; Name = 'a stage that is not an integer'; Code = 'stage_invalid'; Session = 'given'; Stage = 'two'; Lock = 'real'; Line = $hintV1Canonical },
  @{ Id = 'N14'; Name = 'a lock script that does not exist'; Code = 'lock_script_invalid'; Session = 'given'; Stage = '2'; Lock = 'missing'; Line = $hintV1Canonical }
)
foreach ($c in $kNegCases) {
  $caseFile = Join-Path $kRun ('neg-' + $c.Id + '.txt')
  Write-HintFile -Path $caseFile -Content $c.Line
  $caseArgs = @('--driver-output', $caseFile)
  if ($c.Session -eq 'given') { $caseArgs += @('--session-id', $kSid) }
  if ($c.Session -eq 'ledger-empty') { $caseArgs += @('--ledger', $kEmptyLedger) }
  $caseArgs += @('--stage', $c.Stage, '--title', 'c34-ring2')
  if ($c.Lock -eq 'missing') {
    $caseArgs += @('--lock-script', (Join-Path $kRun 'no-such-relay-lock.ps1'))
  } else {
    $caseArgs += @('--lock-script', $kLockNeg)
  }
  $caseRun = Invoke-Recover -ToolArgs $caseArgs
  Check 'L1' ($c.Id + ' ' + $c.Name + ' is rejected with the expected code') (($caseRun.Exit -eq 3) -and ($null -ne $caseRun.Json) -and ($caseRun.Json.ok -eq $false) -and ($caseRun.Json.detail -eq $c.Code)) ('exit=' + $caseRun.Exit + ' :: ' + $caseRun.JsonLine)
  Check 'L1' ($c.Id + ' ' + $c.Name + ' executed no acquire') (-not (Test-Path -LiteralPath $kNegLockFile)) $kNegLockFile
}

# --- L2: the usage errors are refused before anything else ---------------------
$usageNone = Invoke-Recover -ToolArgs @('--stage', '2', '--title', 'c34-ring2')
Check 'L2' 'no input source is a usage error (exit 2)' (($usageNone.Exit -eq 2) -and ($null -ne $usageNone.Json) -and ($usageNone.Json.ok -eq $false) -and ($usageNone.Json.detail -eq 'usage')) ('exit=' + $usageNone.Exit + ' :: ' + $usageNone.JsonLine)
$usageUnknown = Invoke-Recover -ToolArgs @('--driver-output', $kHintFile, '--bogus', 'x')
Check 'L2' 'an unknown argument is a usage error (exit 2)' (($usageUnknown.Exit -eq 2) -and ($null -ne $usageUnknown.Json) -and ($usageUnknown.Json.detail -eq 'usage')) ('exit=' + $usageUnknown.Exit + ' :: ' + $usageUnknown.JsonLine)
$usageBoth = Invoke-Recover -ToolArgs @('--driver-output', $kHintFile, '--stdin', '--stage', '2', '--title', 'c34-ring2')
Check 'L2' 'both input sources at once is a usage error (exit 2)' (($usageBoth.Exit -eq 2) -and ($null -ne $usageBoth.Json) -and ($usageBoth.Json.detail -eq 'usage')) ('exit=' + $usageBoth.Exit + ' :: ' + $usageBoth.JsonLine)

# --- K5: the real chain lock of this repository was never touched -------------
$kRealLockAfter = ''
if (Test-Path -LiteralPath $kRealLock -PathType Leaf) {
  $kRealLockAfter = (Get-FileHash -Algorithm SHA256 -LiteralPath $kRealLock).Hash
}
Check 'K5' 'the real chain lock of this repository is byte identical after the group' ($kRealLockBefore -eq $kRealLockAfter) ('before=' + $kRealLockBefore + ' after=' + $kRealLockAfter)

# --- M1: the spawn side supervisor (C35 stage 2, only add) ---------------------
# The supervisor wraps the driver: its default is the byte faithful passthrough
# and the only path that acts is "driver exit 3 and exactly one hint line and
# the consumer answered acquired true". Every case here runs against a FAKE
# driver and a FAKE repo under C:/Temp, so the real chain lock of this
# repository is never touched (the hash is checked again at the end of the
# group). The real driver is never run with -AdoptLock.
$supTool = Join-Path $repoRoot 'tools\relay-supervisor.cjs'
$mRoot = Join-Path 'C:/Temp/c35-stage2-selftest' ('run-' + [guid]::NewGuid().ToString('N'))
if (-not (Test-Path -LiteralPath $mRoot)) { New-Item -ItemType Directory -Path $mRoot -Force | Out-Null }

Check 'M1' 'the supervisor tool exists' (Test-Path -LiteralPath $supTool -PathType Leaf) $supTool
$supBytes = @()
if (Test-Path -LiteralPath $supTool -PathType Leaf) { $supBytes = [IO.File]::ReadAllBytes($supTool) }
$supBom = ($supBytes.Length -ge 3 -and $supBytes[0] -eq 239 -and $supBytes[1] -eq 187 -and $supBytes[2] -eq 191)
$supCr = 0
$supNonAscii = 0
foreach ($x in $supBytes) {
  if ($x -eq 13) { $supCr = $supCr + 1 }
  if ($x -gt 127) { $supNonAscii = $supNonAscii + 1 }
}
Check 'M1' 'the supervisor tool has no BOM' (-not $supBom) ''
Check 'M1' 'the supervisor tool has no CR' ($supCr -eq 0) ([string]$supCr)
Check 'M1' 'the supervisor tool stays ascii only' ($supNonAscii -eq 0) ([string]$supNonAscii)
$supSrc = ''
if (Test-Path -LiteralPath $supTool -PathType Leaf) { $supSrc = [IO.File]::ReadAllText($supTool) }
Check 'M1' 'the supervisor tool resolves the ps executable at run time (no literal capture point)' (-not ($supSrc -match '(?im)\(\s*''powershell')) ''
Check 'M1' 'the supervisor tool decodes the driver output through the in repo decoder' ($supSrc.Contains('ps-decode.cjs')) ''
Check 'M1' 'the supervisor tool calls the existing consumer with the stdin route' ($supSrc.Contains('relay-lock-recover.cjs') -and $supSrc.Contains('--stdin')) ''

# The fake driver: it counts its own runs, prints the canonical hint line when
# the mode asks for it and always exits 3 (the code of a refused hand over).
$mDriver = Join-Path $mRoot 'fake-driver.ps1'
$mDriverSrc = @'
$mode = [string]$env:ECCLAW_FAKE_DRIVER_MODE
$counterFile = [string]$env:ECCLAW_FAKE_DRIVER_COUNTER
$n = 0
if ($counterFile -ne '' -and (Test-Path -LiteralPath $counterFile)) {
  $n = [int]([IO.File]::ReadAllText($counterFile))
}
$n = $n + 1
if ($counterFile -ne '') { [IO.File]::WriteAllText($counterFile, [string]$n, [Text.Encoding]::ASCII) }
Write-Host ('RUN=' + $n)
if ($mode -eq 'ok') { Write-Host 'RELAY_SPAWN_OK session_id=abc'; exit 0 }
if ($mode -eq 'nohint') { exit 3 }
$canon = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>'
Write-Host $canon
if ($mode -eq 'twohints') { Write-Host $canon }
exit 3
'@
[IO.File]::WriteAllText($mDriver, $mDriverSrc, [Text.Encoding]::ASCII)

$pwshExe = [string](Get-Process -Id $PID).Path

function Invoke-Native {
  param([string]$Exe, [string[]]$NativeArgs, [string]$InputText = '')
  $psi = [Diagnostics.ProcessStartInfo]::new()
  $psi.FileName = $Exe
  foreach ($a in $NativeArgs) { $psi.ArgumentList.Add($a) }
  $psi.RedirectStandardOutput = $true
  $psi.RedirectStandardError = $true
  $psi.RedirectStandardInput = $true
  $psi.UseShellExecute = $false
  $proc = [Diagnostics.Process]::Start($psi)
  if ($InputText -ne '') { $proc.StandardInput.Write($InputText) }
  $proc.StandardInput.Close()
  $out = $proc.StandardOutput.ReadToEnd()
  $err = $proc.StandardError.ReadToEnd()
  $proc.WaitForExit()
  return @{ Out = $out; Err = $err; Exit = $proc.ExitCode }
}

$mSid = '11111111-1111-1111-1111-111111111111'
$mRealLock = Join-Path $repoRoot 'docs\relay\.relay.lock'
$mRealLockBefore = ''
if (Test-Path -LiteralPath $mRealLock -PathType Leaf) {
  $mRealLockBefore = (Get-FileHash -Algorithm SHA256 -LiteralPath $mRealLock).Hash
}

function Invoke-FakeDriver {
  param([string]$Mode, [string]$CounterFile)
  $savedMode = [string]$env:ECCLAW_FAKE_DRIVER_MODE
  $savedCounter = [string]$env:ECCLAW_FAKE_DRIVER_COUNTER
  try {
    $env:ECCLAW_FAKE_DRIVER_MODE = $Mode
    $env:ECCLAW_FAKE_DRIVER_COUNTER = $CounterFile
    return Invoke-Native -Exe $pwshExe -NativeArgs @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $mDriver)
  } finally {
    $env:ECCLAW_FAKE_DRIVER_MODE = $savedMode
    $env:ECCLAW_FAKE_DRIVER_COUNTER = $savedCounter
  }
}

function Invoke-Supervisor {
  param([string]$Mode, [string]$CounterFile, [string]$LockScript)
  $savedMode = [string]$env:ECCLAW_FAKE_DRIVER_MODE
  $savedCounter = [string]$env:ECCLAW_FAKE_DRIVER_COUNTER
  try {
    $env:ECCLAW_FAKE_DRIVER_MODE = $Mode
    $env:ECCLAW_FAKE_DRIVER_COUNTER = $CounterFile
    return Invoke-Native -Exe $nodeExe -NativeArgs @($supTool, '--spawn-script', $mDriver,
      '--session-id', $mSid, '--stage', '2', '--title', 'c35-ring2', '--lock-script', $LockScript, '--')
  } finally {
    $env:ECCLAW_FAKE_DRIVER_MODE = $savedMode
    $env:ECCLAW_FAKE_DRIVER_COUNTER = $savedCounter
  }
}

function Get-Counter {
  param([string]$CounterFile)
  if (-not (Test-Path -LiteralPath $CounterFile -PathType Leaf)) { return 0 }
  return [int]([IO.File]::ReadAllText($CounterFile))
}

function Get-Decision {
  param([string]$ErrText)
  $line = ''
  foreach ($l in ($ErrText -split "`r?`n")) {
    if (([string]$l).StartsWith('SUPERVISOR_DECISION ')) { $line = ([string]$l).Trim() }
  }
  return $line
}

# --- M1a: the passthrough of a driver that did not fail the hand over --------
$mLockA = New-FakeRepo -Root (Join-Path $mRoot 'repo-a')
$mLockFileA = Join-Path (Split-Path -Parent $mLockA) '.relay.lock'
$mCounterA = Join-Path $mRoot ('counter-a-' + [guid]::NewGuid().ToString('N') + '.txt')
$mCounterABase = Join-Path $mRoot ('counter-a-base-' + [guid]::NewGuid().ToString('N') + '.txt')
$mDirectA = Invoke-FakeDriver -Mode 'ok' -CounterFile $mCounterABase
$mSupA = Invoke-Supervisor -Mode 'ok' -CounterFile $mCounterA -LockScript $mLockA
Check 'M1' 'a driver that exits 0 is forwarded byte faithfully' ($mSupA.Out -eq $mDirectA.Out) ('sup=' + $mSupA.Out + ' :: direct=' + $mDirectA.Out)
Check 'M1' 'a driver that exits 0 keeps its exit code' ($mSupA.Exit -eq $mDirectA.Exit) ('sup=' + $mSupA.Exit + ' direct=' + $mDirectA.Exit)
Check 'M1' 'the conclusion of a driver that exits 0 is a passthrough' ((Get-Decision $mSupA.Err) -like '*action=passthrough*reason=driver_exit_not_3*') (Get-Decision $mSupA.Err)
Check 'M1' 'the driver ran exactly once in the passthrough case' ((Get-Counter $mCounterA) -eq 1) ('counter=' + (Get-Counter $mCounterA))
Check 'M1' 'the passthrough case acquired no lock' (-not (Test-Path -LiteralPath $mLockFileA)) $mLockFileA

# --- M1b: the passthrough of a driver without a hint line --------------------
$mLockB = New-FakeRepo -Root (Join-Path $mRoot 'repo-b')
$mLockFileB = Join-Path (Split-Path -Parent $mLockB) '.relay.lock'
$mCounterB = Join-Path $mRoot ('counter-b-' + [guid]::NewGuid().ToString('N') + '.txt')
$mCounterBBase = Join-Path $mRoot ('counter-b-base-' + [guid]::NewGuid().ToString('N') + '.txt')
$mDirectB = Invoke-FakeDriver -Mode 'nohint' -CounterFile $mCounterBBase
$mSupB = Invoke-Supervisor -Mode 'nohint' -CounterFile $mCounterB -LockScript $mLockB
Check 'M1' 'a driver without a hint line is forwarded byte faithfully' ($mSupB.Out -eq $mDirectB.Out) ('sup=' + $mSupB.Out + ' :: direct=' + $mDirectB.Out)
Check 'M1' 'a driver without a hint line keeps its exit code 3' ($mSupB.Exit -eq 3) ('exit=' + $mSupB.Exit)
Check 'M1' 'the conclusion without a hint line is a passthrough' ((Get-Decision $mSupB.Err) -like '*action=passthrough*reason=no_hint_line*') (Get-Decision $mSupB.Err)
Check 'M1' 'the driver ran exactly once in the no hint case' ((Get-Counter $mCounterB) -eq 1) ('counter=' + (Get-Counter $mCounterB))
Check 'M1' 'the no hint case acquired no lock' (-not (Test-Path -LiteralPath $mLockFileB)) $mLockFileB

# --- M1c: the refusal when the hint line is not unique ------------------------
$mLockC = New-FakeRepo -Root (Join-Path $mRoot 'repo-c')
$mLockFileC = Join-Path (Split-Path -Parent $mLockC) '.relay.lock'
$mCounterC = Join-Path $mRoot ('counter-c-' + [guid]::NewGuid().ToString('N') + '.txt')
$mSupC = Invoke-Supervisor -Mode 'twohints' -CounterFile $mCounterC -LockScript $mLockC
Check 'M1' 'two hint lines are refused' ((Get-Decision $mSupC.Err) -like '*action=refused*reason=multiple_hint_lines*') (Get-Decision $mSupC.Err)
Check 'M1' 'the two hint case keeps the exit code of the driver' ($mSupC.Exit -eq 3) ('exit=' + $mSupC.Exit)
Check 'M1' 'the driver ran exactly once in the two hint case' ((Get-Counter $mCounterC) -eq 1) ('counter=' + (Get-Counter $mCounterC))
Check 'M1' 'the two hint case acquired no lock' (-not (Test-Path -LiteralPath $mLockFileC)) $mLockFileC

# --- M1d: the recovery: the consumer takes the lock and the driver reruns ----
$mLockD = New-FakeRepo -Root (Join-Path $mRoot 'repo-d')
$mLockFileD = Join-Path (Split-Path -Parent $mLockD) '.relay.lock'
$mCounterD = Join-Path $mRoot ('counter-d-' + [guid]::NewGuid().ToString('N') + '.txt')
$mSupD = Invoke-Supervisor -Mode 'hint' -CounterFile $mCounterD -LockScript $mLockD
$mDecisionD = Get-Decision $mSupD.Err
Check 'M1' 'one hint line and a taken lock is a recovery' ($mDecisionD -like '*action=recovered*reason=consumer_acquired*') $mDecisionD
Check 'M1' 'the recovery reran the driver exactly once' ($mDecisionD -like '*reruns=1*consumer_acquired=true*consumer_exit=0*') $mDecisionD
Check 'M1' 'the driver ran exactly twice in the recovery case' ((Get-Counter $mCounterD) -eq 2) ('counter=' + (Get-Counter $mCounterD))
Check 'M1' 'the recovery forwards the stdout of the second run' ($mSupD.Out -like '*RUN=2*') $mSupD.Out
Check 'M1' 'the recovery forwards the exit code of the second run' ($mSupD.Exit -eq 3) ('exit=' + $mSupD.Exit)
Check 'M1' 'the fake repo got the lock file' (Test-Path -LiteralPath $mLockFileD -PathType Leaf) $mLockFileD
if (Test-Path -LiteralPath $mLockFileD -PathType Leaf) {
  $mLockObj = [IO.File]::ReadAllText($mLockFileD) | ConvertFrom-Json
  Check 'M1' 'the lock of the fake repo is held by the resolved session id' ($mLockObj.holder -eq $mSid) ([string]$mLockObj.holder)
  Check 'M1' 'the lock of the fake repo carries the resolved stage and title' (($mLockObj.stage -eq 2) -and ($mLockObj.title -eq 'c35-ring2')) (([string]$mLockObj.stage) + '/' + ([string]$mLockObj.title))
}

# --- M1e: the two input routes of the consumer agree --------------------------
$mRouteA = New-FakeRepo -Root (Join-Path $mRoot 'repo-routes-a')
$mRouteB = New-FakeRepo -Root (Join-Path $mRoot 'repo-routes-b')
$mRouteAFile = Join-Path (Split-Path -Parent $mRouteA) '.relay.lock'
$mRouteBFile = Join-Path (Split-Path -Parent $mRouteB) '.relay.lock'
$mHintFile = Join-Path $mRoot 'hint-canonical.txt'
Write-HintFile -Path $mHintFile -Content $hintV1Canonical
$mViaFile = Invoke-Recover -ToolArgs @('--driver-output', $mHintFile, '--session-id', $mSid,
  '--stage', '2', '--title', 'c35-ring2', '--lock-script', $mRouteA)
$mViaStdin = Invoke-Native -Exe $nodeExe -NativeArgs @($kTool, '--stdin', '--session-id', $mSid,
  '--stage', '2', '--title', 'c35-ring2', '--lock-script', $mRouteB) -InputText ($hintV1Canonical + "`n")
$mStdinJson = $null
foreach ($l in ($mViaStdin.Out -split "`r?`n")) {
  $t = ([string]$l).Trim()
  if ($t.StartsWith('{')) {
    try { $mStdinJson = $t | ConvertFrom-Json } catch { $mStdinJson = $null }
  }
}
Check 'M1' 'the file route of the consumer takes the lock of its fake repo' (($mViaFile.Exit -eq 0) -and ($null -ne $mViaFile.Json) -and ($mViaFile.Json.acquired -eq $true)) ('exit=' + $mViaFile.Exit + ' :: ' + $mViaFile.JsonLine)
Check 'M1' 'the stdin route of the consumer takes the lock of its fake repo' (($mViaStdin.Exit -eq 0) -and ($null -ne $mStdinJson) -and ($mStdinJson.acquired -eq $true)) ('exit=' + $mViaStdin.Exit + ' :: ' + $mViaStdin.Out)
Check 'M1' 'the file route wrote the lock file of its fake repo' (Test-Path -LiteralPath $mRouteAFile -PathType Leaf) $mRouteAFile
Check 'M1' 'the stdin route wrote the lock file of its fake repo' (Test-Path -LiteralPath $mRouteBFile -PathType Leaf) $mRouteBFile
Check 'M1' 'both input routes of the consumer reach the same verdict' (($null -ne $mViaFile.Json) -and ($null -ne $mStdinJson) -and ($mViaFile.Json.ok -eq $mStdinJson.ok) -and ($mViaFile.Json.reason -eq $mStdinJson.reason) -and ($mViaFile.Json.action -eq $mStdinJson.action) -and ($mViaFile.Json.acquired -eq $mStdinJson.acquired) -and ($mViaFile.Json.exit -eq $mStdinJson.exit) -and ($mViaFile.Json.detail -eq $mStdinJson.detail) -and ($mViaFile.Json.session_id -eq $mStdinJson.session_id) -and ($mViaFile.Json.stage -eq $mStdinJson.stage)) ($mViaFile.JsonLine + ' :: ' + $mViaStdin.Out)

# --- M1f: the real chain lock of this repository was never touched ------------
$mRealLockAfter = ''
if (Test-Path -LiteralPath $mRealLock -PathType Leaf) {
  $mRealLockAfter = (Get-FileHash -Algorithm SHA256 -LiteralPath $mRealLock).Hash
}
Check 'M1' 'the real chain lock of this repository is byte identical after the supervisor group' ($mRealLockBefore -eq $mRealLockAfter) ('before=' + $mRealLockBefore + ' after=' + $mRealLockAfter)

# --- M1g: the driver timeout of the supervisor (C36 stage 2, only add) ---------
# The driver waits for the WHOLE link (the measured links take 14 to 21.5
# minutes), so the supervisor must not carry an implicit ceiling: the default
# run has to let a slow driver finish, and an explicit override has to cut it
# short WITHOUT a rerun and WITHOUT taking the lock.
$mSlowDriver = Join-Path $mRoot 'slow-driver.ps1'
$mSlowSrc = @'
$counterFile = [string]$env:ECCLAW_FAKE_DRIVER_COUNTER
$n = 0
if ($counterFile -ne '' -and (Test-Path -LiteralPath $counterFile)) {
  $n = [int]([IO.File]::ReadAllText($counterFile))
}
$n = $n + 1
if ($counterFile -ne '') { [IO.File]::WriteAllText($counterFile, [string]$n, [Text.Encoding]::ASCII) }
Write-Host ('RUN=' + $n)
Start-Sleep -Seconds 3
Write-Host 'SLOW_DONE'
exit 7
'@
[IO.File]::WriteAllText($mSlowDriver, $mSlowSrc, [Text.Encoding]::ASCII)

function Invoke-SupervisorSlow {
  param([string]$CounterFile, [string]$LockScript, [string]$SpawnScript, [string[]]$ExtraArgs = @())
  $savedCounter = [string]$env:ECCLAW_FAKE_DRIVER_COUNTER
  try {
    $env:ECCLAW_FAKE_DRIVER_COUNTER = $CounterFile
    return Invoke-Native -Exe $nodeExe -NativeArgs (@($supTool, '--spawn-script', $SpawnScript,
      '--session-id', $mSid, '--stage', '2', '--title', 'c36-ring2', '--lock-script', $LockScript) + $ExtraArgs + @('--'))
  } finally {
    $env:ECCLAW_FAKE_DRIVER_COUNTER = $savedCounter
  }
}

$mLockG = New-FakeRepo -Root (Join-Path $mRoot 'repo-g')
$mLockFileG = Join-Path (Split-Path -Parent $mLockG) '.relay.lock'
$mCounterG = Join-Path $mRoot ('counter-g-' + [guid]::NewGuid().ToString('N') + '.txt')
$mWatchG = [Diagnostics.Stopwatch]::StartNew()
$mSupG = Invoke-SupervisorSlow -CounterFile $mCounterG -LockScript $mLockG -SpawnScript $mSlowDriver
$mWatchG.Stop()
Check 'M1' 'the default run lets the slow driver finish (no implicit ceiling)' (($mSupG.Exit -eq 7) -and ($mSupG.Out -like '*SLOW_DONE*')) ('exit=' + $mSupG.Exit + ' :: ' + $mSupG.Out)
Check 'M1' 'the default run really waited for the whole driver' ($mWatchG.ElapsedMilliseconds -ge 3000) ('ms=' + $mWatchG.ElapsedMilliseconds)
Check 'M1' 'the default run is a passthrough of the slow driver' ((Get-Decision $mSupG.Err) -like '*action=passthrough*reason=driver_exit_not_3*reruns=0*') (Get-Decision $mSupG.Err)
Check 'M1' 'the default run ran the driver exactly once' ((Get-Counter $mCounterG) -eq 1) ('counter=' + (Get-Counter $mCounterG))
Check 'M1' 'the default run acquired no lock' (-not (Test-Path -LiteralPath $mLockFileG)) $mLockFileG

$mLockH = New-FakeRepo -Root (Join-Path $mRoot 'repo-h')
$mLockFileH = Join-Path (Split-Path -Parent $mLockH) '.relay.lock'
$mCounterH = Join-Path $mRoot ('counter-h-' + [guid]::NewGuid().ToString('N') + '.txt')
$mWatchH = [Diagnostics.Stopwatch]::StartNew()
$mSupH = Invoke-SupervisorSlow -CounterFile $mCounterH -LockScript $mLockH -SpawnScript $mSlowDriver -ExtraArgs @('--driver-timeout-ms', '1000')
$mWatchH.Stop()
Check 'M1' 'the explicit driver timeout cuts the run short (the exit code is not zero)' ($mSupH.Exit -ne 0) ('exit=' + $mSupH.Exit)
Check 'M1' 'the timed out run really stopped before the driver finished' ($mWatchH.ElapsedMilliseconds -lt 3000) ('ms=' + $mWatchH.ElapsedMilliseconds)
Check 'M1' 'the timed out run is still a passthrough (no hint, no act)' ((Get-Decision $mSupH.Err) -like '*action=passthrough*reason=driver_exit_not_3*reruns=0*') (Get-Decision $mSupH.Err)
Check 'M1' 'the timed out run did not rerun the driver' ((Get-Counter $mCounterH) -le 1) ('counter=' + (Get-Counter $mCounterH))
Check 'M1' 'the timed out run acquired no lock' (-not (Test-Path -LiteralPath $mLockFileH)) $mLockFileH

# --- M1i: the wiring form of the run time command (C36 stage 2, only add) ------
# The descriptor is the authority of the run time start command; the launcher
# renders it into the completion rule of every link.
$mRuntimeJson = Join-Path $repoRoot 'docs\relay\relay-runtime.json'
$mRuntimeObj = $null
if (Test-Path -LiteralPath $mRuntimeJson -PathType Leaf) {
  try { $mRuntimeObj = [IO.File]::ReadAllText($mRuntimeJson) | ConvertFrom-Json } catch { $mRuntimeObj = $null }
}
Check 'M1' 'the run time descriptor is readable json' ($null -ne $mRuntimeObj) $mRuntimeJson
# F7 (C43 close-out): the model id lives in the descriptor only. The headless
# sidecar rejects `auto` (400 unknown model) and the value moves with the active
# provider, so a second hardcoded copy here is a second place to forget. Read
# the token from spawn_command and pin everything else byte for byte.
$mModel = ''
if ($null -ne $mRuntimeObj) {
  $mTokens = @(([string]$mRuntimeObj.spawn_command).Trim() -split '\s+')
  $mModelIdx = [Array]::IndexOf($mTokens, '-Model')
  if ($mModelIdx -ge 0 -and ($mModelIdx + 1) -lt $mTokens.Count) { $mModel = [string]$mTokens[$mModelIdx + 1] }
}
$mExpectSpawn = 'node {REPO}\tools\relay-supervisor.cjs -- -Runtime cc-haha -Model ' + $mModel + ' -PromptFile {REPO}\docs\relay\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock'
Check 'M1' 'the spawn command of the descriptor is the supervisor form, byte for byte' (($null -ne $mRuntimeObj) -and ([string]$mRuntimeObj.spawn_command -eq $mExpectSpawn)) ([string]$mRuntimeObj.spawn_command)
$mRepoWin = [string]$repoRoot
$mSlash = $mRepoWin.Replace('\', '/')
$mRendered = ([string]$mRuntimeObj.spawn_command).Replace('{REPO}', $mRepoWin).Replace('{RUNTIME}', 'cc-haha').Replace('\', '/')
$mExpectRendered = 'node ' + $mSlash + '/tools/relay-supervisor.cjs -- -Runtime cc-haha -Model ' + $mModel + ' -PromptFile ' + $mSlash + '/docs/relay/next-relay-prompt.txt -WorkspaceDir ' + $mSlash + ' -Execute -AdoptLock'
Check 'M1' 'the rendered run time command is the supervisor form' ($mRendered -eq $mExpectRendered) $mRendered
Check 'M1' 'the rendered command names a supervisor that exists' (Test-Path -LiteralPath (Join-Path $repoRoot 'tools\relay-supervisor.cjs') -PathType Leaf) ''
Check 'M1' 'the descriptor keeps every other field' (($null -ne $mRuntimeObj) -and ([string]$mRuntimeObj.runtime -eq 'cc-haha') -and ([string]$mRuntimeObj.next_link_mode -eq 'cli_driver') -and ([int]$mRuntimeObj.lock_ttl_seconds -eq 5400) -and (@($mRuntimeObj.rule_files).Count -eq 2)) ''

# --- N1: the wiring guard CLI over real and fake material (C37 stage 2) -------
# tools/relay-wiring-check.cjs is read only: it reads the descriptor, the
# prompt and the supervisor, then reports one WIRING_CHECK line and an exit
# code (0 ok / 1 red / 2 usage). Every fake lives under
# C:/Temp/c37-stage2-selftest/n1 and is copied, never deleted; the real repo
# files are only read. No new JS level capture point is introduced.
$n1Tool = Join-Path $repoRoot 'tools\relay-wiring-check.cjs'
$n1Root = 'C:/Temp/c37-stage2-selftest/n1'
if (-not (Test-Path -LiteralPath $n1Root)) { New-Item -ItemType Directory -Path $n1Root -Force | Out-Null }
$n1RealDesc = Join-Path $n1Root 'descriptor-real.json'
$n1RealPrompt = Join-Path $n1Root 'prompt-real.txt'
$n1SupReal = Join-Path $repoRoot 'tools\relay-supervisor.cjs'
Copy-Item -LiteralPath (Join-Path $repoRoot 'docs\relay\relay-runtime.json') -Destination $n1RealDesc -Force
Copy-Item -LiteralPath (Join-Path $repoRoot 'docs\relay\next-relay-prompt.txt') -Destination $n1RealPrompt -Force

function Invoke-Wiring {
  param([string[]]$WiringArgs)
  return Invoke-Native -Exe $nodeExe -NativeArgs (@($n1Tool) + $WiringArgs)
}

function Write-WiringDescriptor {
  param([string]$Path, [string]$SpawnCommand)
  $obj = [ordered]@{ spawn_command = $SpawnCommand }
  [IO.File]::WriteAllText($Path, ($obj | ConvertTo-Json -Depth 5), [Text.UTF8Encoding]::new($false))
}

function Get-WiringLine {
  param([string]$Text)
  $line = ''
  foreach ($l in ([string]$Text -split "`r?`n")) {
    if (([string]$l).StartsWith('WIRING_CHECK ')) { $line = ([string]$l).Trim() }
  }
  return $line
}

Check 'N1' 'the wiring tool exists' (Test-Path -LiteralPath $n1Tool -PathType Leaf) $n1Tool

# real repo: green
$n1Real = Invoke-Wiring @('--repo', $repoRoot, '--descriptor', $n1RealDesc,
  '--prompt', $n1RealPrompt, '--supervisor', $n1SupReal)
$n1RealLine = Get-WiringLine $n1Real.Out
Check 'N1' 'the real repo exits 0 and reports the ok action' (($n1Real.Exit -eq 0) -and ($n1RealLine -match '^WIRING_CHECK action=ok checks=\d+$')) ('exit=' + $n1Real.Exit + ' :: ' + $n1Real.Out)

# bare driver descriptor: red with spawn_command_not_supervisor
$n1BareDesc = Join-Path $n1Root 'descriptor-bare.json'
Write-WiringDescriptor -Path $n1BareDesc -SpawnCommand 'pwsh -NoProfile -ExecutionPolicy Bypass -File {REPO}\docs\relay\relay-spawn.ps1 -Runtime cc-haha -PromptFile {REPO}\docs\relay\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock'
$n1Bare = Invoke-Wiring @('--repo', $repoRoot, '--descriptor', $n1BareDesc,
  '--prompt', $n1RealPrompt, '--supervisor', $n1SupReal)
Check 'N1' 'a bare driver descriptor exits 1 with code=spawn_command_not_supervisor' (($n1Bare.Exit -eq 1) -and ($n1Bare.Out -match 'code=spawn_command_not_supervisor')) ('exit=' + $n1Bare.Exit + ' :: ' + $n1Bare.Out)

# prompt whose embedded command drifted: red with render_mismatch
$n1AltPrompt = Join-Path $n1Root 'prompt-altered.txt'
$n1PromptLines = @([IO.File]::ReadAllLines($n1RealPrompt))
for ($n1i = 0; $n1i -lt $n1PromptLines.Count; $n1i++) {
  if ($n1PromptLines[$n1i].Contains('then start the next link with: ')) {
    $n1PromptLines[$n1i] = $n1PromptLines[$n1i].Replace('relay-supervisor.cjs', 'relay-spawn.ps1')
  }
}
[IO.File]::WriteAllLines($n1AltPrompt, $n1PromptLines, [Text.UTF8Encoding]::new($false))
$n1Alt = Invoke-Wiring @('--repo', $repoRoot, '--descriptor', $n1RealDesc,
  '--prompt', $n1AltPrompt, '--supervisor', $n1SupReal)
Check 'N1' 'a drifted prompt exits 1 with code=render_mismatch' (($n1Alt.Exit -eq 1) -and ($n1Alt.Out -match 'code=render_mismatch')) ('exit=' + $n1Alt.Exit + ' :: ' + $n1Alt.Out)

# supervisor copy with an injected 600000: red with supervisor_timeout_regression
$n1FakeRoot = Join-Path $n1Root 'fake-sup'
$n1FakeTools = Join-Path $n1FakeRoot 'tools'
$n1FakeLib = Join-Path $n1FakeTools 'lib'
if (-not (Test-Path -LiteralPath $n1FakeLib)) { New-Item -ItemType Directory -Path $n1FakeLib -Force | Out-Null }
Copy-Item -LiteralPath (Join-Path $repoRoot 'tools\lib\ps-decode.cjs') -Destination (Join-Path $n1FakeLib 'ps-decode.cjs') -Force
$n1FakeSup = Join-Path $n1FakeTools 'relay-supervisor.cjs'
$n1SupSrc = [IO.File]::ReadAllText($n1SupReal)
$n1SupBad = $n1SupSrc.Replace("'use strict'", ("'use strict'" + "`n" + 'const C37_INJECTED_TIMEOUT_MS = 600000'))
[IO.File]::WriteAllText($n1FakeSup, $n1SupBad, [Text.UTF8Encoding]::new($false))
$n1Sup = Invoke-Wiring @('--repo', $repoRoot, '--descriptor', $n1RealDesc,
  '--prompt', $n1RealPrompt, '--supervisor', $n1FakeSup)
Check 'N1' 'a supervisor copy with 600000 exits 1 with code=supervisor_timeout_regression' (($n1Sup.Exit -eq 1) -and ($n1Sup.Out -match 'code=supervisor_timeout_regression')) ('exit=' + $n1Sup.Exit + ' :: ' + $n1Sup.Out)

# missing descriptor: red with descriptor_unreadable
$n1MissingDesc = Join-Path $n1Root 'no-such-descriptor.json'
$n1Missing = Invoke-Wiring @('--repo', $repoRoot, '--descriptor', $n1MissingDesc,
  '--prompt', $n1RealPrompt, '--supervisor', $n1SupReal)
Check 'N1' 'a missing descriptor exits 1 with code=descriptor_unreadable' (($n1Missing.Exit -eq 1) -and ($n1Missing.Out -match 'code=descriptor_unreadable')) ('exit=' + $n1Missing.Exit + ' :: ' + $n1Missing.Out)

# usage error: exit 2 with code=usage_error
$n1Bogus = Invoke-Wiring @('--bogus')
Check 'N1' 'an unknown flag exits 2 with code=usage_error' (($n1Bogus.Exit -eq 2) -and ($n1Bogus.Out -match 'code=usage_error')) ('exit=' + $n1Bogus.Exit + ' :: ' + $n1Bogus.Out)

Write-Host ''
Write-Host ('=== relay capture encoding selftest: PASS ' + $script:pass + ' / FAIL ' + $script:fail)
if ($script:fail -gt 0) { exit 1 }
exit 0

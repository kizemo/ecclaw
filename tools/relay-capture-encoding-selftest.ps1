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

Write-Host ''
Write-Host ('=== relay capture encoding selftest: PASS ' + $script:pass + ' / FAIL ' + $script:fail)
if ($script:fail -gt 0) { exit 1 }
exit 0

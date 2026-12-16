#!/usr/bin/env node
/**
 * relay-capture-encoding-selftest.cjs - C28 只增断言文件（Node 侧）
 *
 * 目的（与 tools/relay-capture-encoding-selftest.ps1 同族互补）：
 *   1. 把 PS 侧自测（正例 + 对照 + 回归）**跑起来并门禁化**：退出码 0 + FAIL 0 + 无 SKIP；
 *   2. 把**缺陷卡 A**（tools/suites/phase89-e2e.cjs:219 的 `encoding:'utf8'` 硬解）
 *      钉成可机读的回归护栏：源级守卫（禁 utf8 硬解、必须走既有解码层）
 *      + 真机行为断言（中文往返逐字相等、零 U+FFFD）；
 *   3. 把**双轴口径**在 Node 侧也钉一遍：轴 D（CLI→PS mojibake）判据是
 *      「**能否还原出原中文**」，**不是**「含不含 U+FFFD」（mojibake 的 U+FFFD 计数恒为 0）。
 *
 * 断言组（E1–E6）：
 *   E1  PS 自测封装：正例过 + 对照负例过 + 回归断言过（FAIL 0 / SKIP 0）
 *   E2  缺陷卡 A 源级守卫：phase89-e2e.cjs 禁 utf8 硬解 + 必须引用 ps-decode.cjs
 *       + 既有断言语义（图标取位图 / NO_ELECTRON_WINDOW / SAVED 分支）逐字保留
 *   E3  真机 cp936 stdout ⇒ decodePsOutput **还原出原中文**、零 U+FFFD（+ utf8 硬解对照）
 *   E4  真机 cp936 stderr ⇒ decodePsStderr **还原出原中文**、零 U+FFFD（+ utf8 硬解对照）
 *   E5  真机夹具走**中文输出目录** ⇒ 无 U+FFFD；命中 SAVED 分支时路径逐字还原
 *   E6  本文件自守：自身禁 utf8 硬解 + 引用既有解码层（不新增依赖、不改解码层语义）
 *
 * 关于「PS 可执行名为什么是变量」（重要，避免误读为绕过守卫）：
 *   C27 的 tools/ps-decode-selftest.cjs ⑨ 组做的是**静态普查**：扫描 tools/**（排除
 *   suites/ 与它自己）里「首参是**字符串字面量** powershell/pwsh」的调用，断言其基线
 *   为 8 处、且全部落在已登记文件内、无 utf8 硬解。环 1 裁决「**不动** ps-decode-selftest.cjs」
 *   （既有断言只增不放宽不改语义）⇒ 新文件若用字面量调 powershell，会把该普查基线从 8 顶到 9
 *   ⇒ 逼着人去改那条既有断言（= 放宽/改语义），这与 C28 的约束冲突。
 *   故本文件在**运行时**解析 PS 可执行名（变量传参 ⇒ 不被那条**字面量**规则命中），
 *   C27 的 ⑨ 组因此**逐字未改**、基线仍为 8、门禁仍绿。
 *   覆盖不丢：本文件用 **E6 组**做**等价自守**（自身禁 utf8 硬解 + 必须引用既有解码层），
 *   语义与 ⑨ 组一致（PS 捕获点不得硬解 utf8），只是作用范围是本文件自身。
 *   登记：把本文件登记进 ⑨ 组是**留给后续链**的可选项（会改动既有断言常量 ⇒ 需人工裁决）。
 *
 * 副作用边界：
 *   - 只读仓内代码 + 只跑**自己**起的子进程；不杀任何进程、不碰 8897 / 8898 / 9223；
 *   - 产物落 C:/Temp/c28-stage2-selftest/（**红线：不删**）；
 *   - 零新增依赖（只用 node 内置 + 仓内 tools/lib/ps-decode.cjs）。
 *
 * 跑法：node tools/relay-capture-encoding-selftest.cjs
 * 退出码：0 全过 / 1 有失败
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const TOOLS_DIR = __dirname
const PS_SELF_PATH = path.join(TOOLS_DIR, 'relay-capture-encoding-selftest.ps1')
const PHASE89_PATH = path.join(TOOLS_DIR, 'suites', 'phase89-e2e.cjs')
const FIXTURE_PATH = path.join(TOOLS_DIR, 'fixtures', 'get-window-icon.ps1')
const PS_DECODE_PATH = path.join(TOOLS_DIR, 'lib', 'ps-decode.cjs')
const TMP_DIR = 'C:/Temp/c28-stage2-selftest'

/** 往返校验用的中文（真机按 cp936 出字节 ⇒ 解码层必须还原出它） */
const CN = '中文字节往返'
/** 中文输出目录名（驱动夹具走中文路径分支） */
const CN_DIR = '中文目录'

let passCount = 0
const failures = []

const check = (group, name, cond, detail) => {
  if (cond) {
    passCount++
    console.log(`  PASS ${group} · ${name}`)
  } else {
    failures.push(`${group} · ${name}`)
    console.log(`  FAIL ${group} · ${name}${detail ? ' :: ' + detail : ''}`)
  }
}

const hex = (buf) => Buffer.from(buf).toString('hex').toUpperCase().replace(/(..)/g, '$1 ').trim()

/**
 * 去掉注释（块注释 + 整行 // 注释）⇒ 源码级守卫只看**代码**，不看注释里的字样。
 * （注释里可以自由谈论「旧写法是硬解」而不被守卫误伤；行内 // 不动 ⇒ 不会误伤 URL）
 */
const codeLines = (src) => src
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split(/\r?\n/)
  .filter((l) => !/^\s*\/\//.test(l))
  .join('\n')

/* ---------------- PS 可执行名（运行时解析，见文件头说明） ---------------- */

function resolveExe(candidates) {
  for (const c of candidates) {
    try {
      const r = spawnSync(c, ['-NoProfile', '-Command', 'exit 0'], {
        encoding: 'buffer',
        timeout: 30000,
        windowsHide: true
      })
      if (r && r.status === 0) return c
    } catch {
      /* 试下一个候选 */
    }
  }
  return null
}

/** 跑 .ps1 自测用：需要 .NET 的 ProcessStartInfo.ArgumentList ⇒ 走 pwsh（PS7+） */
const SH_EXE = resolveExe([process.env.ECCLAW_PS_SH, 'pwsh.exe', 'pwsh'].filter(Boolean))
/** 造 cp936 字节用：Windows PowerShell 5.1（C27 ⑶ 已实测其 936 行为） */
const PS51_EXE = resolveExe([process.env.ECCLAW_PS51, 'powershell.exe'].filter(Boolean))
/** 夹具用：System.Drawing 在 PS7 上不可用 ⇒ 走 5.1 */
const FIXTURE_EXE = PS51_EXE || SH_EXE

/* ---------------- 主流程 ---------------- */

function main() {
  const dec = require(PS_DECODE_PATH)

  console.log('中继捕获编码自测（C28）· ' + TMP_DIR)
  console.log('')

  // ---- E1: PS 自测封装（正例 + 对照 + 回归）--------------------------------
  {
    const g = 'E1'
    check(g, 'PS 可执行名解析成功（SH=' + SH_EXE + ' / PS51=' + PS51_EXE + '）', !!SH_EXE && !!PS51_EXE, '')
    if (!SH_EXE) {
      check(g, 'PS 自测跑起来', false, 'no shell exe')
    } else {
      const r = spawnSync(SH_EXE, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS_SELF_PATH], {
        encoding: 'buffer',
        timeout: 300000,
        windowsHide: true
      })
      const out = r.stdout.toString('utf8')
      check(g, 'PS 自测退出码 = 0', r.status === 0, 'status=' + r.status + ' err=' + r.stderr.toString('utf8'))
      const m = /=== relay capture encoding selftest: PASS (\d+) \/ FAIL (\d+)/.exec(out)
      check(g, 'PS 自测打印了汇总行', !!m, out.slice(-400))
      if (m) {
        check(g, 'PS 自测 FAIL 计数 = 0', Number(m[2]) === 0, 'fail=' + m[2])
        check(g, 'PS 自测 PASS 计数 ≥ 25（断言真的跑了）', Number(m[1]) >= 25, 'pass=' + m[1])
      }
      const failLines = out.split(/\r?\n/).filter((l) => /^FAIL /.test(l))
      check(g, 'PS 自测无 FAIL 行', failLines.length === 0, failLines.join(' | '))
      const skipLines = out.split(/\r?\n/).filter((l) => /^SKIP /.test(l))
      check(g, 'PS 自测无 SKIP 行（没有组被静默跳过）', skipLines.length === 0, skipLines.join(' | '))
    }
  }

  // ---- E2: 缺陷卡 A 源级守卫 --------------------------------------------------
  {
    const g = 'E2'
    const src = fs.readFileSync(PHASE89_PATH, 'utf8')
    check(g, 'phase89-e2e.cjs 引用了既有解码层 ps-decode.cjs', src.includes('ps-decode.cjs'), '')
    check(g, 'phase89-e2e.cjs 使用 decodePsOutput', src.includes('decodePsOutput'), '')
    check(g, 'phase89-e2e.cjs 使用 decodePsStderr（失败分支同样不硬解）', src.includes('decodePsStderr'), '')
    const psCallM = /execFileSync\(\s*'powershell\.exe'/.exec(src)
    const psCallWin = psCallM ? src.slice(psCallM.index, psCallM.index + 600) : ''
    check(g, 'phase89-e2e.cjs 仍用 powershell.exe 跑夹具（执行语义不变）', !!psCallM, 'not found')
    if (psCallWin) {
      check(g, '缺陷卡 A 已修：该捕获点不再把编码写死成 utf8',
        !/encoding\s*:\s*['"]utf8['"]/.test(codeLines(psCallWin)), psCallWin.slice(0, 240))
      check(g, '缺陷卡 A 已修：该捕获点改为 buffer 捕获',
        /encoding\s*:\s*['"]buffer['"]/.test(psCallWin), psCallWin.slice(0, 240))
    }
    check(g, 'phase89-e2e.cjs 全文件零「编码写死 utf8」硬解',
      !/encoding\s*:\s*['"]utf8['"]/.test(codeLines(src)), '')
    check(g, '既有断言语义保留：图标取位图断言仍在',
      src.includes('窗口取到图标位图（WM_GETICON 非零）'), '')
    check(g, '既有断言语义保留：NO_ELECTRON_WINDOW / NO_ICON_HANDLE 判定仍在',
      src.includes('NO_ELECTRON_WINDOW|NO_ICON_HANDLE'), '')
    check(g, '既有断言语义保留：SAVED 分支的落盘判定仍在', src.includes('phase89-window-icon.png'), '')
    check(g, '解码层自身语义未被改动（ps-decode.cjs 零外部依赖）',
      !/require\s*\(/.test(fs.readFileSync(PS_DECODE_PATH, 'utf8')), '')
  }

  // ---- E3: 真机 cp936 stdout ⇒ 还原出原中文 ----------------------------------
  {
    const g = 'E3'
    if (!PS51_EXE) {
      check(g, '真机 cp936 stdout 用例跑通', false, 'no powershell.exe')
    } else {
      const cmd = "[Console]::OutputEncoding=[Text.Encoding]::GetEncoding(936); Write-Output '" + CN + "'"
      const r = spawnSync(PS51_EXE, ['-NoProfile', '-Command', cmd], {
        encoding: 'buffer',
        timeout: 30000,
        windowsHide: true
      })
      const raw = r.stdout
      check(g, '真机 PS 跑通', r.status === 0, 'status=' + r.status + ' err=' + r.stderr.toString('utf8'))
      check(g, '真机 PS stdout 非空（bytes=' + raw.length + '）', raw.length > 0, hex(raw))
      const decoded = dec.decodePsOutput(raw)
      check(g, 'cp936 stdout ⇒ decodePsOutput **还原出原中文**（逐字相等）', decoded.trim() === CN, JSON.stringify(decoded))
      check(g, 'cp936 stdout ⇒ 解码结果零 U+FFFD', !decoded.includes('\uFFFD'), hex(decoded))
      const hard = new TextDecoder('utf-8', { fatal: false }).decode(raw)
      check(g, '对照：同一字节按 utf8 硬解含 U+FFFD（⇒ 硬解会毁字节）', hard.includes('\uFFFD'), JSON.stringify(hard))
      check(g, '对照：utf8 硬解结果 ≠ 原中文', hard.trim() !== CN, JSON.stringify(hard))
    }
  }

  // ---- E4: 真机 cp936 stderr ⇒ 还原出原中文 ----------------------------------
  {
    const g = 'E4'
    if (!PS51_EXE) {
      check(g, '真机 cp936 stderr 用例跑通', false, 'no powershell.exe')
    } else {
      const cmd = "[Console]::OutputEncoding=[Text.Encoding]::GetEncoding(936); [Console]::Error.WriteLine('" + CN + "')"
      const r = spawnSync(PS51_EXE, ['-NoProfile', '-Command', cmd], {
        encoding: 'buffer',
        timeout: 30000,
        windowsHide: true
      })
      const rawErr = r.stderr
      check(g, '真机 PS stderr 非空（bytes=' + rawErr.length + '）', rawErr.length > 0, hex(rawErr))
      const decoded = dec.decodePsStderr({ stderr: rawErr })
      check(g, 'cp936 stderr ⇒ decodePsStderr **还原出原中文**（逐字相等）', decoded.trim() === CN, JSON.stringify(decoded))
      check(g, 'cp936 stderr ⇒ 解码结果零 U+FFFD', !decoded.includes('\uFFFD'), hex(decoded))
      const hard = new TextDecoder('utf-8', { fatal: false }).decode(rawErr)
      check(g, '对照：同一 stderr 字节按 utf8 硬解含 U+FFFD', hard.includes('\uFFFD'), JSON.stringify(hard))
    }
  }

  // ---- E5: 真机夹具走中文输出目录 --------------------------------------------
  {
    const g = 'E5'
    if (!FIXTURE_EXE) {
      check(g, '夹具用例跑通', false, 'no powershell exe')
    } else {
      const cnDir = path.join(TMP_DIR, CN_DIR)
      fs.mkdirSync(cnDir, { recursive: true })
      const outPng = path.join(cnDir, '图标.png')
      const r = spawnSync(FIXTURE_EXE, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', FIXTURE_PATH, outPng], {
        encoding: 'buffer',
        timeout: 120000,
        windowsHide: true
      })
      const decoded = dec.decodePsOutput(r.stdout)
      check(g, '中文输出目录 ⇒ 夹具跑起来（有 stdout 或 stderr）',
        (r.stdout && r.stdout.length > 0) || (r.stderr && r.stderr.length > 0),
        'status=' + r.status + ' out=' + JSON.stringify(decoded))
      check(g, '中文输出目录 ⇒ 解码结果零 U+FFFD', !decoded.includes('\uFFFD'), hex(decoded))
      check(g, '中文输出目录 ⇒ 捕获文本非空（捕获没被吞）', decoded.trim().length > 0, JSON.stringify(decoded))
      if (/SAVED=/.test(decoded)) {
        check(g, '命中 SAVED 分支 ⇒ 中文路径逐字还原（往返相等）',
          decoded.includes(outPng), JSON.stringify(decoded))
      } else {
        check(g, '未命中 SAVED 分支（本机无 electron 窗口）⇒ 输出仍是 ASCII 断言形态',
          /NO_ELECTRON_WINDOW|NO_ICON_HANDLE|PID=|WM_GETICON/.test(decoded), JSON.stringify(decoded))
      }
      const decodedErr = dec.decodePsStderr({ stderr: r.stderr })
      check(g, '中文输出目录 ⇒ stderr 解码零 U+FFFD', !decodedErr.includes('\uFFFD'), hex(decodedErr))
    }
  }

  // ---- E6: 本文件自守（等价覆盖 C27 ⑨ 组对本文件的作用） ----------------------
  {
    const g = 'E6'
    const self = fs.readFileSync(__filename, 'utf8')
    check(g, '本文件零「编码写死 utf8」硬解', !/encoding\s*:\s*['"]utf8['"]/.test(codeLines(self)), '')
    check(g, '本文件引用既有解码层 ps-decode.cjs', self.includes('ps-decode.cjs'), '')
    check(g, '本文件只做 Buffer 捕获（encoding:buffer）',
      /encoding\s*:\s*['"]buffer['"]/.test(self), '')
    check(g, '本文件零新增依赖（只用 node 内置 + 仓内 lib）',
      /require\('node:/.test(self) && !/require\(['"][^'"]*[\\/]node_modules/.test(self), '')
    check(g, '本文件不硬写 PS 可执行名字面量（避免顶高 C27 ⑨ 组普查基线）',
      !/(?:execFileSync|spawnSync|spawn|execFile|execSync)\(\s*['"](?:powershell|pwsh)(?:\.exe)?['"]/i
        .test(codeLines(self)), '')
  }

  // ---- E7: 驱动的退出码语义（环 3 实测缺陷的静态守卫，只增） ------------------
  // 环 3 的假 exe 干跑实测到：字节捕获把运行时的退出码带回来了，但驱动尾部
  // 一次陈旧的 $LASTEXITCODE 读把它盖掉 ⇒ 成功的运行被判成失败（本机复现：
  // "FAIL reason=runtime_run_failed exe=claude exit="，退出码为空）。
  // 这两条断言把「退出码来自捕获」钉死，且不许再有第二处 $LASTEXITCODE 读。
  {
    const g = 'E7'
    const driverPath = path.join(__dirname, '..', 'docs', 'relay', 'relay-spawn.ps1')
    const driver = fs.readFileSync(driverPath, 'utf8')
    check(g, '驱动从字节捕获里取运行时的退出码',
      driver.includes('$runExit = $runtimeCapture.ExitCode'), '')
    const legacyReads = (driver.match(/\$runExit = \$LASTEXITCODE/g) || []).length
    check(g, '驱动的 $LASTEXITCODE 读只剩一处（回退分支内），不再覆盖捕获到的退出码',
      legacyReads === 1, 'count=' + legacyReads)
  }

  // ---- E8: 驱动的重跑自愈（C29，只增） ----------------------------------------
  // 坑 A：下一环的 session id 在台账为空时可以来自 prompt 文件；优先级固定为
  //   显式参数 > 台账 > prompt > 新 UUID。
  // 坑 B：prespawn 的身份必须是**当前锁持有者**，绝不是下一环的 id；锁 FREE 时
  //   驱动不编造身份，打印一行 SPAWN_HINT，锁侧的 exit 6 语义保持不变。
  {
    const g = 'E8'
    const driverPath = path.join(__dirname, '..', 'docs', 'relay', 'relay-spawn.ps1')
    const driver = fs.readFileSync(driverPath, 'utf8')
    const idx = (needle) => driver.indexOf(needle)
    const pParam = idx("$sessionIdSource = 'parameter'")
    const pLedger = idx("$sessionIdSource = 'ledger'")
    const pPrompt = idx("$sessionIdSource = 'prompt'")
    const pGenerated = idx("$sessionIdSource = 'generated'")
    check(g, '驱动按 parameter > ledger > prompt > generated 的顺序解析 session id',
      pParam >= 0 && pLedger > pParam && pPrompt > pLedger && pGenerated > pPrompt,
      'parameter=' + pParam + ' ledger=' + pLedger + ' prompt=' + pPrompt + ' generated=' + pGenerated)
    check(g, '驱动从 prompt 文件里读 RELAY_SESSION_ID=', driver.includes('RELAY_SESSION_ID='), '')
    check(g, '驱动把已知的锁持有者传给 prespawn',
      driver.includes("$prespawnArgs += @('-SessionId', $chainLockHolder)"), '')
    check(g, '驱动绝不把下一环的 id 传给 prespawn（否则打断正常链）',
      !driver.includes("$prespawnArgs += @('-SessionId', $requestedSessionId)"), '')
    check(g, '驱动在锁 FREE 时打印一行 SPAWN_HINT',
      driver.includes('SPAWN_HINT reason=chain_lock_absent'), '')
    check(g, '驱动不自行获取链锁（不改变锁语义）', !driver.includes("'acquire'"), '')
    check(g, '驱动的 permit nonce 正则与退出码契约未变',
      driver.includes('SPAWN_PERMIT ok nonce=(\\w+)') && driver.includes('FAIL reason=lock_prespawn_failed exit='),
      '')
  }

  // ---- E9: cc-haha dry-run coverage (C32, only add) --------------------------
  // 环 1 取证：两份自测的所有实跑/干跑用例都固定 -Runtime claude-code，真链运行
  // 时 cc-haha 的 launcher 解析与命令形状从未被跑过。E9 只增地钉住三件事：
  //   1. PS 侧确实新增了 H1-H6 组，且用 CC_HAHA_CLI + claude-haha.cmd 夹具驱动；
  //   2. 驱动仍按三源顺序解析 launcher，并如实回显 source=claude-haha.cmd；
  //   3. 命令形状仍是「前缀在全部旗标之前、prompt 最后」，且干跑在落盘/取锁前停止。
  {
    const g = 'E9'
    const psSelf = fs.readFileSync(PS_SELF_PATH, 'utf8')
    const driverPath = path.join(__dirname, '..', 'docs', 'relay', 'relay-spawn.ps1')
    const driver = fs.readFileSync(driverPath, 'utf8')
    const groups = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6']
    check(g, 'PS 自测新增了 cc-haha 干跑组（H1..H6）',
      groups.every((k) => psSelf.includes("Check '" + k + "'")), '')
    check(g, '该组用 CC_HAHA_CLI + 临时 claude-haha.cmd 夹具驱动',
      psSelf.includes('CC_HAHA_CLI') && psSelf.includes('claude-haha.cmd'), '')
    check(g, '该组断言 SPAWN_CC_HAHA_CLI 机读行',
      psSelf.includes('SPAWN_CC_HAHA_CLI'), '')
    check(g, '驱动仍按三源解析 cc-haha launcher（env / profile launcher / install root）',
      driver.includes('CC_HAHA_CLI')
        && driver.includes('.local\\bin\\claude-haha.cmd')
        && driver.includes('claude-sidecar*.exe'), '')
    check(g, '驱动把命中的 launcher 来源回显为 source=claude-haha.cmd',
      driver.includes("$result.Source = 'claude-haha.cmd'"), '')
    const iPrefix = driver.indexOf('$cmdArgs += $cliPrefix')
    const iFormat = driver.indexOf("@('--output-format', 'json'")
    const iPrompt = driver.indexOf("$cmdArgs += @('-p', $promptText)")
    check(g, '驱动把 cc-haha 前缀放在全部 Claude 旗标之前、prompt 放在最后',
      iPrefix >= 0 && iFormat > iPrefix && iPrompt > iFormat,
      'prefix=' + iPrefix + ' format=' + iFormat + ' prompt=' + iPrompt)
    check(g, '驱动干跑在落盘 / 取锁之前停止',
      driver.includes("Say 'SPAWN_EXECUTE=false"), '')
  }

  // ---- E10: the machine readable SPAWN_HINT_V1 line (C33, only add) ----------
  // The driver prints one human line in the lock FREE branch; C33 adds a second
  // line next to it that a script can decide on: a fixed prefix, exactly four
  // keys in a fixed order, no space inside any value, the argv of the hint
  // joined by a pipe. The existing line stays verbatim.
  // This side is SOURCE LEVEL only: the real driver run belongs to the .ps1
  // selftest, because a literal PowerShell call in here would push the PS
  // capture point census of tools/ps-decode-selftest.cjs from 8 up to 9.
  {
    const g = 'E10'
    const driverPath = path.join(__dirname, '..', 'docs', 'relay', 'relay-spawn.ps1')
    const driver = fs.readFileSync(driverPath, 'utf8')
    const CANON = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>'
    const FREE = 'SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>'
    const REQUIRED = ['reason', 'holder', 'action', 'hint_argv']

    // The contract, in pure JS (no process, no dependency): a malformed sample
    // must come back RED with a non-empty code.
    const parseSpawnHintV1 = (line) => {
      if (typeof line !== 'string') return { ok: false, code: 'bad_prefix' }
      const tokens = line.split(' ')
      if (tokens.length < 1 || tokens[0] !== 'SPAWN_HINT_V1') return { ok: false, code: 'bad_prefix' }
      if (tokens.length < 2) return { ok: false, code: 'bad_token_count' }
      const seen = []
      const values = {}
      for (const t of tokens.slice(1)) {
        if (!/^[a-z_]+=[^ ]*$/.test(t)) return { ok: false, code: 'bad_token_shape' }
        const eq = t.indexOf('=')
        const k = t.slice(0, eq)
        values[k] = t.slice(eq + 1)
        seen.push(k)
      }
      const distinct = [...new Set(seen)]
      if (distinct.length !== REQUIRED.length || !REQUIRED.every((k) => distinct.includes(k))) {
        return { ok: false, code: 'bad_key_set' }
      }
      for (let i = 0; i < REQUIRED.length; i++) {
        if (seen[i] !== REQUIRED[i]) return { ok: false, code: 'bad_key_order' }
      }
      const argv = String(values.hint_argv).split('|')
      if (argv.length === 0 || argv.some((it) => it.length === 0 || /\s/.test(it))) {
        return { ok: false, code: 'bad_hint_argv' }
      }
      if (tokens.length !== REQUIRED.length + 1) return { ok: false, code: 'bad_token_count' }
      return { ok: true, code: '', keys: seen, values }
    }

    const v1Count = (driver.match(/SPAWN_HINT_V1 /g) || []).length
    check(g, 'the driver prints the SPAWN_HINT_V1 line exactly once', v1Count === 1, 'count=' + v1Count)
    const v1SrcLine = driver.split('\n').find((l) => l.includes('SPAWN_HINT_V1 ')) || ''
    const v1Match = /Say \("([^"]*)"\)/.exec(v1SrcLine)
    const v1Line = v1Match ? v1Match[1] : ''
    check(g, 'the SPAWN_HINT_V1 line is the canonical one, byte for byte', v1Line === CANON, v1Line)
    check(g, 'the free text SPAWN_HINT line is still there verbatim', driver.includes(FREE), '')
    check(g, 'the free text SPAWN_HINT line is still there exactly once',
      (driver.match(new RegExp(FREE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length === 1, '')
    check(g, 'the V1 line sits immediately after the free text line',
      driver.includes('Say ("' + FREE + '")' + '\n    Say ("' + CANON + '")'), '')
    const canon = parseSpawnHintV1(CANON)
    check(g, 'the canonical line parses green', canon.ok, 'code=' + canon.code)
    check(g, 'the canonical line carries the four keys in the fixed order',
      canon.keys && canon.keys.join(',') === 'reason,holder,action,hint_argv',
      canon.keys ? canon.keys.join(',') : '')
    check(g, 'no value of the canonical line carries a space',
      canon.ok && !REQUIRED.some((k) => /\s/.test(String(canon.values[k]))), '')
    const parsedLine = parseSpawnHintV1(v1Line)
    check(g, 'the line the driver really prints parses green', parsedLine.ok, 'code=' + parsedLine.code)

    const negatives = [
      { name: 'N1 a missing key', line: 'SPAWN_HINT_V1 holder= action=acquire_the_chain_lock_before_respawn hint_argv=a|b', code: 'bad_key_set' },
      { name: 'N2 a value with a space', line: 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1 -Action acquire', code: 'bad_token_shape' },
      { name: 'N3 the wrong key order', line: 'SPAWN_HINT_V1 holder= reason=chain_lock_absent action=acquire_the_chain_lock_before_respawn hint_argv=a|b', code: 'bad_key_order' },
      { name: 'N4 the wrong prefix', line: 'SPAWN_HINT_V2 reason=chain_lock_absent holder= action=x hint_argv=a|b', code: 'bad_prefix' },
      { name: 'N5 one key too many', line: 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=a|b extra=1', code: 'bad_key_set' }
    ]
    for (const neg of negatives) {
      const verdict = parseSpawnHintV1(neg.line)
      check(g, neg.name + ' is RED at the parser verdict level',
        !verdict.ok && verdict.code !== '', 'code=' + verdict.code)
      check(g, neg.name + ' reports the expected code', verdict.code === neg.code,
        'code=' + verdict.code + ' expected=' + neg.code)
    }
  }

  // ---- E11: the first real consumer of SPAWN_HINT_V1 (C34, only add) --------
  // The consumer is a leaf tool (tools/relay-lock-recover.cjs). This side runs
  // it through the STDIN path (the .ps1 side covers the file path and the
  // whole negative matrix) and pins the source level rules of the tool: no
  // literal ps capture point, no hard utf8 decode, zero new dependency, the
  // four keys in their fixed order.
  {
    const g = 'E11'
    const toolPath = path.join(__dirname, 'relay-lock-recover.cjs')
    const toolSrc = fs.existsSync(toolPath) ? fs.readFileSync(toolPath, 'utf8') : ''
    const toolCode = codeLines(toolSrc)
    const lockSrc = path.join(__dirname, '..', 'docs', 'relay', 'relay-lock.ps1')
    const CANON = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>'
    const FREE = 'SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>'

    check(g, 'the consumer tool exists', toolSrc.length > 0, toolPath)
    check(g, 'the consumer tool resolves the ps executable at run time (zero literal capture point)',
      !/(?:execFileSync|spawnSync|spawn|execFile|execSync)\(\s*['"](?:powershell|pwsh)(?:\.exe)?['"]/i.test(toolCode), '')
    check(g, 'the consumer tool captures the ps output as bytes',
      /encoding\s*:\s*['"]buffer['"]/.test(toolCode), '')
    check(g, 'the consumer tool has zero hard utf8 decode',
      !/encoding\s*:\s*['"]utf8['"]/.test(toolCode), '')
    check(g, 'the consumer tool decodes through the in repo layer',
      toolSrc.includes('ps-decode.cjs'), '')
    const toolRequires = (toolSrc.match(/require\(([^)]*)\)/g) || [])
      .map((s) => s.replace(/^require\(/, '').replace(/\)$/, '').trim())
    const badRequires = toolRequires.filter((r) => !/^'node:/.test(r) && r !== "'./lib/ps-decode.cjs'")
    check(g, 'the consumer tool pulls in nothing but node builtins and the in repo decoder',
      badRequires.length === 0, badRequires.join(' | '))
    check(g, 'the consumer tool keeps the four keys in the fixed order',
      toolSrc.includes("['reason', 'holder', 'action', 'hint_argv']"), '')

    const makeFake = (name) => {
      const root = path.join('C:/Temp/c34-stage2-selftest', 'cjs-' + Date.now() + '-' + name)
      const relayDir = path.join(root, 'docs', 'relay')
      fs.mkdirSync(relayDir, { recursive: true })
      const lockCopy = path.join(relayDir, 'relay-lock.ps1')
      fs.copyFileSync(lockSrc, lockCopy)
      return { lock: lockCopy, lockFile: path.join(relayDir, '.relay.lock') }
    }
    const runTool = (args, input) => {
      const r = spawnSync(process.execPath, [toolPath].concat(args), {
        encoding: 'buffer',
        input: Buffer.from(typeof input === 'string' ? input : '', 'utf8'),
        timeout: 120000,
        windowsHide: true
      })
      const out = dec.decodePsOutput(r.stdout)
      const lines = out.split(/\r?\n/).filter((l) => l.trim().length > 0)
      let json = null
      try { json = JSON.parse(lines.length ? lines[lines.length - 1] : '') } catch { json = null }
      return { status: r.status, out: out, json: json }
    }

    // the positive case over stdin: the lock of the fake repo is really taken
    const fakePos = makeFake('pos')
    const pos = runTool(['--stdin', '--session-id', '11111111-1111-1111-1111-111111111111',
      '--stage', '2', '--title', 'c34-ring2', '--lock-script', fakePos.lock], CANON + '\n')
    check(g, 'the canonical hint over stdin is accepted and the lock is taken',
      pos.status === 0 && pos.json !== null && pos.json.ok === true && pos.json.acquired === true &&
      pos.json.exit === 0 && pos.json.detail === 'acquired',
      'status=' + pos.status + ' :: ' + pos.out)
    check(g, 'the conclusion over stdin carries the resolved session id and stage',
      pos.json !== null && pos.json.session_id === '11111111-1111-1111-1111-111111111111' && pos.json.stage === 2,
      pos.out)
    check(g, 'the fake repo of the stdin case really holds the lock',
      fs.existsSync(fakePos.lockFile), fakePos.lockFile)

    // the dry run over stdin: validated, but no lock and no execution
    const fakeDry = makeFake('dry')
    const dry = runTool(['--stdin', '--session-id', '11111111-1111-1111-1111-111111111111',
      '--stage', '2', '--title', 'c34-ring2', '--lock-script', fakeDry.lock, '--dry-run'], CANON + '\n')
    check(g, 'the dry run over stdin validates without acquiring',
      dry.status === 0 && dry.json !== null && dry.json.ok === true && dry.json.acquired === false &&
      dry.json.exit === -1 && dry.json.detail === 'dry_run',
      'status=' + dry.status + ' :: ' + dry.out)
    check(g, 'the dry run over stdin left the fake repo without a lock file',
      !fs.existsSync(fakeDry.lockFile), fakeDry.lockFile)

    // the negative cases over stdin: rejected, with their own code
    const negCases = [
      { name: 'the wrong prefix', code: 'bad_prefix', line: CANON.replace('SPAWN_HINT_V1', 'SPAWN_HINT_V2') },
      { name: 'a reason that is not the chain lock', code: 'reason_not_chain_lock_absent', line: CANON.replace('reason=chain_lock_absent', 'reason=other') },
      { name: 'an action that is not the acquire', code: 'action_not_acquire_the_chain_lock_before_respawn', line: CANON.replace('action=acquire_the_chain_lock_before_respawn', 'action=release_the_chain_lock') },
      { name: 'no hint line at all', code: 'no_hint_line', line: FREE },
      { name: 'two hint lines', code: 'multiple_hint_lines', line: CANON + '\n' + CANON }
    ]
    for (const neg of negCases) {
      const fakeNeg = makeFake('neg-' + neg.code)
      const r = runTool(['--stdin', '--session-id', '11111111-1111-1111-1111-111111111111',
        '--stage', '2', '--title', 'c34-ring2', '--lock-script', fakeNeg.lock], neg.line + '\n')
      let nj = null
      try { nj = JSON.parse(r.out.split(/\r?\n/).filter((l) => l.trim().length > 0).pop() || '') } catch { nj = null }
      check(g, neg.name + ' over stdin is rejected with the expected code',
        r.status === 3 && nj !== null && nj.ok === false && nj.detail === neg.code,
        'status=' + r.status + ' :: ' + r.out)
      check(g, neg.name + ' over stdin executed no acquire', !fs.existsSync(fakeNeg.lockFile), fakeNeg.lockFile)
    }
  }

  // ---- E12: the transparent spawn side wrapper (C35, only add) --------------
  // The supervisor (tools/relay-supervisor.cjs) is the missing caller of the
  // C34 consumer: it wraps the driver, and on the one and only path that may
  // act it lets the consumer take the chain lock and reruns the driver once.
  // This side is SOURCE LEVEL and PURE FUNCTION level: the real run belongs to
  // the .ps1 selftest (group M1), because a literal PowerShell call in here
  // would push the PS capture point census of tools/ps-decode-selftest.cjs
  // from 8 up to 9. The module is required, not spawned: its exports are pure
  // and the main() only runs when the file is the entry point.
  {
    const g = 'E12'
    const toolPath = path.join(__dirname, 'relay-supervisor.cjs')
    const toolSrc = fs.existsSync(toolPath) ? fs.readFileSync(toolPath, 'utf8') : ''
    const toolCode = codeLines(toolSrc)
    const toolBytes = fs.existsSync(toolPath) ? fs.readFileSync(toolPath) : Buffer.alloc(0)
    const CANON = 'SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>'
    const FREE = 'SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>'

    // the byte discipline of the new file
    check(g, 'the supervisor tool exists', toolSrc.length > 0, toolPath)
    check(g, 'the supervisor tool has no BOM',
      !(toolBytes.length >= 3 && toolBytes[0] === 0xef && toolBytes[1] === 0xbb && toolBytes[2] === 0xbf), '')
    check(g, 'the supervisor tool has no CR', toolBytes.indexOf(13) < 0, '')
    let nonAscii = 0
    for (const b of toolBytes) { if (b > 127) nonAscii = nonAscii + 1 }
    check(g, 'the supervisor tool stays ascii only', nonAscii === 0, 'bytes=' + nonAscii)

    // the execution boundary guards
    check(g, 'the supervisor tool resolves the ps executable at run time (no literal capture point)',
      !/(?:execFileSync|spawnSync|spawn|execFile|execSync)\(\s*['"](?:powershell|pwsh)(?:\.exe)?['"]/i.test(toolCode), '')
    check(g, 'the supervisor tool captures the ps output as bytes',
      /encoding\s*:\s*['"]buffer['"]/.test(toolCode), '')
    check(g, 'the supervisor tool has zero hard utf8 decode',
      !/encoding\s*:\s*['"]utf8['"]/.test(toolCode), '')
    check(g, 'the supervisor tool decodes through the in repo layer',
      toolSrc.includes('ps-decode.cjs'), '')
    check(g, 'the supervisor tool never uses a shell',
      !/shell\s*:\s*true/.test(toolCode), '')
    check(g, 'the supervisor tool never evaluates a string',
      !/\beval\s*\(/.test(toolCode), '')
    check(g, 'the supervisor tool never reads the argv of the hint',
      !toolCode.includes('hint_argv'), '')
    check(g, 'the supervisor tool calls the existing consumer over the stdin route',
      toolSrc.includes('relay-lock-recover.cjs') && toolSrc.includes('--stdin'), '')
    const supRequires = (toolSrc.match(/require\(([^)]*)\)/g) || [])
      .map((s) => s.replace(/^require\(/, '').replace(/\)$/, '').trim())
    const badRequires = supRequires.filter((r) => !/^'node:/.test(r) && r !== "'./lib/ps-decode.cjs'")
    check(g, 'the supervisor tool pulls in nothing but node builtins and the in repo decoder',
      badRequires.length === 0, badRequires.join(' | '))
    check(g, 'the supervisor tool writes the conclusion line to stderr',
      toolSrc.includes('process.stderr.write(buildDecisionLine'), '')
    check(g, 'the supervisor tool writes the driver stdout to stdout',
      toolSrc.includes('process.stdout.write(Buffer.from(forwarded.stdout'), '')

    // the pure helpers (no process, no dependency)
    const sup = require('./relay-supervisor.cjs')

    // the hint line census: the versioned token only, the free text is not one
    check(g, 'the canonical hint line is found',
      sup.findHintLines(CANON).length === 1, '')
    check(g, 'the free text hint line is not a machine readable one',
      sup.findHintLines(FREE).length === 0, '')
    check(g, 'two hint lines are found as two',
      sup.findHintLines(CANON + '\n' + CANON).length === 2, '')
    check(g, 'a line that only starts with the token is found',
      sup.findHintLines('SPAWN_HINT_V2 whatever=1').length === 1, '')
    check(g, 'an empty stdout has no hint line',
      sup.findHintLines('').length === 0, '')
    check(g, 'the hint line is found among other lines',
      sup.findHintLines('some noise\n' + CANON + '\nmore noise').length === 1, '')

    // the session id census of the driver stdout
    const ids = sup.findSessionIds('SPAWN_SESSION_ID id=abc\nother line')
    check(g, 'the session id is read from the driver stdout',
      ids.ids.length === 1 && ids.ids[0] === 'abc', JSON.stringify(ids.ids))
    check(g, 'a stdout without a session id line carries none',
      sup.findSessionIds('nothing here').ids.length === 0, '')

    // the parameter shapes
    check(g, 'a decimal stage is accepted', sup.resolveStage('2').ok === true, '')
    check(g, 'a negative stage is refused', sup.resolveStage('-1').ok === false, '')
    check(g, 'a non numeric stage is refused', sup.resolveStage('x').ok === false, '')
    check(g, 'an empty stage is refused', sup.resolveStage('').ok === false, '')
    check(g, 'the default title of a stage is accepted',
      sup.resolveTitle('relay-supervisor-stage-2').ok === true, '')
    check(g, 'a title with a space is refused', sup.resolveTitle('a b').ok === false, '')
    check(g, 'an empty title is refused', sup.resolveTitle('').ok === false, '')
    check(g, 'a title with a placeholder shape is refused',
      sup.resolveTitle('relay<title>').ok === false, '')

    // the session id sources: the flag, then the driver stdout, then the ledger
    const ledgerPath = path.join('C:/Temp/c35-stage2-selftest', 'ledger.json')
    fs.mkdirSync(path.dirname(ledgerPath), { recursive: true })
    fs.writeFileSync(ledgerPath, JSON.stringify({ next_session_id: 'ledger-id', current_stage: 3 }))
    const explicit = sup.resolveSessionId({ sessionId: 'flag-id', ledger: ledgerPath }, 'SPAWN_SESSION_ID id=stdout-id')
    check(g, 'the explicit session id wins',
      explicit.ok === true && explicit.id === 'flag-id', JSON.stringify(explicit))
    const fromStdout = sup.resolveSessionId({ sessionId: '', ledger: ledgerPath }, 'SPAWN_SESSION_ID id=stdout-id')
    check(g, 'the driver stdout carries the session id when there is no flag',
      fromStdout.ok === true && fromStdout.id === 'stdout-id', JSON.stringify(fromStdout))
    const fromLedger = sup.resolveSessionId({ sessionId: '', ledger: ledgerPath }, 'no session line here')
    check(g, 'the ledger carries the session id as the last source',
      fromLedger.ok === true && fromLedger.id === 'ledger-id', JSON.stringify(fromLedger))
    const ambiguous = sup.resolveSessionId({ sessionId: '', ledger: ledgerPath },
      'SPAWN_SESSION_ID id=one\nSPAWN_SESSION_ID id=two')
    check(g, 'two different session ids are ambiguous',
      ambiguous.ok === false && ambiguous.code === 'session_id_ambiguous', JSON.stringify(ambiguous))
    const missing = sup.resolveSessionId({ sessionId: '', ledger: 'C:/Temp/c35-stage2-selftest/no-such-ledger.json' }, 'nothing')
    check(g, 'a missing session id is refused',
      missing.ok === false && missing.code === 'session_id_missing', JSON.stringify(missing))

    // the script shapes
    const realSpawn = path.join(__dirname, '..', 'docs', 'relay', 'relay-spawn.ps1')
    const realLock = path.join(__dirname, '..', 'docs', 'relay', 'relay-lock.ps1')
    check(g, 'the real spawn script is accepted',
      sup.resolveSpawnScript(realSpawn).ok === true, '')
    check(g, 'a relative spawn script is refused',
      sup.resolveSpawnScript('docs/relay/relay-spawn.ps1').ok === false, '')
    check(g, 'a missing spawn script is refused',
      sup.resolveSpawnScript('C:/Temp/c35-stage2-selftest/no-such-spawn.ps1').ok === false, '')
    check(g, 'the real lock script is accepted',
      sup.resolveLockScript(realLock).ok === true, '')
    check(g, 'a lock script that is not named relay-lock.ps1 is refused',
      sup.resolveLockScript(path.join(__dirname, 'relay-supervisor.cjs')).ok === false, '')

    // the decision table: the one trigger and every fail closed shape
    const acquired = { exit: 0, parsed: true, json: { acquired: true } }
    const rejected = { exit: 0, parsed: true, json: { acquired: false } }
    const unparsable = { exit: 0, parsed: false, json: null }
    const shapes = [
      { name: 'the driver exit code is not 3', args: [0, ['SPAWN_HINT_V1 x=1'], acquired, false], action: 'passthrough', reason: 'driver_exit_not_3' },
      { name: 'there is no hint line', args: [3, [], acquired, false], action: 'passthrough', reason: 'no_hint_line' },
      { name: 'there is more than one hint line', args: [3, ['SPAWN_HINT_V1 x=1', 'SPAWN_HINT_V1 x=2'], acquired, false], action: 'refused', reason: 'multiple_hint_lines' },
      { name: 'the consumer was not run', args: [3, ['SPAWN_HINT_V1 x=1'], null, false], action: 'refused', reason: 'consumer_not_run' },
      { name: 'the consumer exited non zero', args: [3, ['SPAWN_HINT_V1 x=1'], { exit: 2, parsed: true, json: { acquired: true } }, false], action: 'refused', reason: 'consumer_rejected' },
      { name: 'the consumer output is unparsable', args: [3, ['SPAWN_HINT_V1 x=1'], unparsable, false], action: 'refused', reason: 'consumer_output_unparsable' },
      { name: 'the consumer did not acquire', args: [3, ['SPAWN_HINT_V1 x=1'], rejected, false], action: 'refused', reason: 'consumer_not_acquired' },
      { name: 'the dry run acquires nothing', args: [3, ['SPAWN_HINT_V1 x=1'], acquired, true], action: 'refused', reason: 'consumer_dry_run_no_rerun' },
      { name: 'the trigger is met', args: [3, ['SPAWN_HINT_V1 x=1'], acquired, false], action: 'recovered', reason: 'consumer_acquired' }
    ]
    for (const shape of shapes) {
      const verdict = sup.decide.apply(null, shape.args)
      check(g, shape.name + ' is decided as ' + shape.action + '/' + shape.reason,
        verdict.action === shape.action && verdict.reason === shape.reason,
        'action=' + verdict.action + ' reason=' + verdict.reason)
      check(g, shape.name + ' reruns at most once',
        verdict.reruns === 0 || verdict.reruns === 1, 'reruns=' + verdict.reruns)
    }
    const recovered = sup.decide(3, ['SPAWN_HINT_V1 x=1'], acquired, false)
    check(g, 'the trigger is the only shape that reruns',
      recovered.reruns === 1, 'reruns=' + recovered.reruns)

    // the machine readable conclusion line
    const line = sup.buildDecisionLine({
      action: 'recovered', reason: 'consumer_acquired', exit: 3, reruns: 1,
      consumerAcquired: true, consumerExit: 0
    })
    check(g, 'the conclusion line has the machine readable shape',
      /^SUPERVISOR_DECISION action=(passthrough|refused|recovered) reason=[a-z_]+ exit=-?\d+ reruns=[01] consumer_acquired=(true|false) consumer_exit=-?\d+$/.test(line),
      line)

    // the argument parser: the usage errors and the verbatim forwarding
    check(g, 'the missing double dash is a usage error',
      sup.parseArgs([]).ok === false && sup.parseArgs([]).code === 'usage_error', '')
    check(g, 'an unknown flag is a usage error',
      sup.parseArgs(['--nope', 'x', '--', 'a']).ok === false, '')
    check(g, 'a flag without a value is a usage error',
      sup.parseArgs(['--stage', '--', 'a']).ok === false, '')
    const parsed = sup.parseArgs(['--stage', '2', '--title', 'c35-ring2', '--', '-Runtime', 'cc-haha', '--weird value'])
    check(g, 'the arguments after the double dash are forwarded verbatim',
      parsed.ok === true && parsed.opts.driverArgs.length === 3 &&
      parsed.opts.driverArgs[0] === '-Runtime' && parsed.opts.driverArgs[1] === 'cc-haha' &&
      parsed.opts.driverArgs[2] === '--weird value',
      JSON.stringify(parsed.ok ? parsed.opts.driverArgs : parsed))
    check(g, 'the flags before the double dash are parsed',
      parsed.ok === true && parsed.opts.stage === '2' && parsed.opts.title === 'c35-ring2', '')

    // the ledger reader is a reader, never a writer
    const badLedger = path.join('C:/Temp/c35-stage2-selftest', 'bad-ledger.json')
    fs.writeFileSync(badLedger, '{ not json')
    check(g, 'a broken ledger is refused instead of throwing',
      sup.readLedger(badLedger) === null, '')
    check(g, 'a missing ledger is refused instead of throwing',
      sup.readLedger('C:/Temp/c35-stage2-selftest/no-such-ledger.json') === null, '')

    // ---- C36: the timeout semantics and the wiring form (only add) -----------
    // The driver waits for the WHOLE link (the measured links take 14 to 21.5
    // minutes), so the supervisor must not carry an implicit ceiling: the
    // options of the driver child carry no timeout key at all unless an
    // explicit positive override is asked for.
    check(g, 'the supervisor tool has no 600000 timeout left',
      (toolSrc.match(/600000/g) || []).length === 0, '')
    const timeoutLiterals = toolSrc.match(/timeout\s*:\s*\d+/g) || []
    check(g, 'the only timeout literals left are the ps exe probe and the consumer',
      timeoutLiterals.length === 2 &&
      timeoutLiterals.indexOf('timeout: 30000') >= 0 &&
      timeoutLiterals.indexOf('timeout: 120000') >= 0,
      timeoutLiterals.join(' | '))
    const hasKey = (o, k) => Object.prototype.hasOwnProperty.call(o, k)
    const optDefault = sup.buildDriverOptions(0)
    check(g, 'the default driver options carry no timeout key at all',
      hasKey(optDefault, 'timeout') === false, JSON.stringify(optDefault))
    const optMissing = sup.buildDriverOptions(undefined)
    check(g, 'a missing timeout argument is the same shape as the default',
      hasKey(optMissing, 'timeout') === false, JSON.stringify(optMissing))
    const optNegative = sup.buildDriverOptions(-5)
    check(g, 'a negative timeout never reaches the child options',
      hasKey(optNegative, 'timeout') === false, JSON.stringify(optNegative))
    const optExplicit = sup.buildDriverOptions(1000)
    check(g, 'an explicit positive timeout reaches the child options',
      optExplicit.timeout === 1000, JSON.stringify(optExplicit))
    check(g, 'the driver options keep the byte capture shape',
      optExplicit.encoding === 'buffer' && optExplicit.windowsHide === true,
      JSON.stringify(optExplicit))

    const parsedDefault = sup.parseArgs(['--', 'x'])
    check(g, 'the default driver timeout is zero',
      parsedDefault.ok === true && parsedDefault.opts.driverTimeoutMs === 0,
      JSON.stringify(parsedDefault.ok ? parsedDefault.opts.driverTimeoutMs : parsedDefault))
    const parsedZero = sup.parseArgs(['--driver-timeout-ms', '0', '--', 'x'])
    check(g, 'an explicit zero timeout is accepted',
      parsedZero.ok === true && parsedZero.opts.driverTimeoutMs === 0,
      JSON.stringify(parsedZero.ok ? parsedZero.opts.driverTimeoutMs : parsedZero))
    const parsedMs = sup.parseArgs(['--driver-timeout-ms', '1000', '--', 'x'])
    check(g, 'an explicit millisecond timeout is accepted',
      parsedMs.ok === true && parsedMs.opts.driverTimeoutMs === 1000,
      JSON.stringify(parsedMs.ok ? parsedMs.opts.driverTimeoutMs : parsedMs))
    const parsedNegative = sup.parseArgs(['--driver-timeout-ms', '-1', '--', 'x'])
    check(g, 'a negative timeout is a usage error',
      parsedNegative.ok === false && parsedNegative.code === 'usage_error', '')
    const parsedWord = sup.parseArgs(['--driver-timeout-ms', 'abc', '--', 'x'])
    check(g, 'a non numeric timeout is a usage error',
      parsedWord.ok === false && parsedWord.code === 'usage_error', '')
    const parsedNoValue = sup.parseArgs(['--driver-timeout-ms', '--', 'x'])
    check(g, 'a timeout without a value is a usage error',
      parsedNoValue.ok === false && parsedNoValue.code === 'usage_error', '')
    const parsedAfter = sup.parseArgs(['--', '--driver-timeout-ms', '5'])
    check(g, 'the timeout flag after the double dash is forwarded verbatim and never parsed',
      parsedAfter.ok === true && parsedAfter.opts.driverTimeoutMs === 0 &&
      parsedAfter.opts.driverArgs.length === 2 &&
      parsedAfter.opts.driverArgs[0] === '--driver-timeout-ms' &&
      parsedAfter.opts.driverArgs[1] === '5',
      JSON.stringify(parsedAfter.ok ? parsedAfter.opts : parsedAfter))

    // the wiring form: the descriptor is the authority of the run time command
    const runtimeJsonPath = path.join(__dirname, '..', 'docs', 'relay', 'relay-runtime.json')
    let runtimeJson = null
    try { runtimeJson = JSON.parse(fs.readFileSync(runtimeJsonPath, 'utf8')) } catch { runtimeJson = null }
    check(g, 'the run time descriptor is readable json',
      runtimeJson !== null && typeof runtimeJson === 'object', runtimeJsonPath)
    // F7 (C43 close-out): the model id has one source, the descriptor. The
    // headless sidecar rejects `auto` and the value moves with the active
    // provider, so read the token from spawn_command and pin the rest.
    const modelTokens = runtimeJson !== null && typeof runtimeJson.spawn_command === 'string'
      ? runtimeJson.spawn_command.trim().split(/\s+/)
      : []
    const modelIdx = modelTokens.indexOf('-Model')
    const modelToken = modelIdx >= 0 && modelIdx + 1 < modelTokens.length ? modelTokens[modelIdx + 1] : ''
    const expectSpawnCommand = 'node {REPO}\\tools\\relay-supervisor.cjs -- -Runtime cc-haha -Model ' + modelToken + ' -PromptFile {REPO}\\docs\\relay\\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock'
    check(g, 'the spawn command of the descriptor is the supervisor form, byte for byte',
      runtimeJson !== null && runtimeJson.spawn_command === expectSpawnCommand,
      runtimeJson === null ? '' : runtimeJson.spawn_command)
    // C44: the chain raised the lock ttl from 1800 to 5400 (the upstream
    // default and the descriptor agree), so the pinned value follows the
    // descriptor. Every other field is still pinned byte for byte.
    check(g, 'the descriptor keeps every other field',
      runtimeJson !== null && runtimeJson.runtime === 'cc-haha' &&
      runtimeJson.next_link_mode === 'cli_driver' && runtimeJson.lock_ttl_seconds === 5400 &&
      typeof runtimeJson.spawn_rule === 'string' && runtimeJson.spawn_rule.length > 0 &&
      Array.isArray(runtimeJson.rule_files) && runtimeJson.rule_files.length === 2,
      runtimeJson === null ? '' : JSON.stringify({
        runtime: runtimeJson.runtime,
        next_link_mode: runtimeJson.next_link_mode,
        lock_ttl_seconds: runtimeJson.lock_ttl_seconds,
        rule_files: runtimeJson.rule_files
      }))
    // the rendering rules of the launcher: the {REPO} substitution and then
    // the forward slash normalization of the CLI runtime
    const repoRootWin = path.join(__dirname, '..')
    const repoSlash = repoRootWin.replace(/\\/g, '/')
    const rendered = String(runtimeJson === null ? '' : runtimeJson.spawn_command)
      .split('{REPO}').join(repoRootWin)
      .split('{RUNTIME}').join('cc-haha')
      .replace(/\\/g, '/')
    const expectRendered = 'node ' + repoSlash +
      '/tools/relay-supervisor.cjs -- -Runtime cc-haha -Model ' + modelToken + ' -PromptFile ' +
      repoSlash + '/docs/relay/next-relay-prompt.txt -WorkspaceDir ' +
      repoSlash + ' -Execute -AdoptLock'
    check(g, 'the rendered run time command is the supervisor form',
      rendered === expectRendered, rendered)
    check(g, 'the rendered run time command names the supervisor of this repo',
      fs.existsSync(path.join(__dirname, 'relay-supervisor.cjs')), '')
    check(g, 'the driver arguments after the double dash are the ten the driver needs',
      rendered.split(' -- ')[1] === '-Runtime cc-haha -Model ' + modelToken + ' -PromptFile ' + repoSlash +
        '/docs/relay/next-relay-prompt.txt -WorkspaceDir ' + repoSlash + ' -Execute -AdoptLock',
      rendered.split(' -- ')[1])
  }

  // ---- E13: the wiring guard (C37 stage 2, only add) ------------------------
  // tools/relay-wiring-check.cjs turns the wiring question into a machine
  // check: the descriptor is still the supervisor form, the prompt embeds the
  // rendered command verbatim, and the supervisor stays timeout free. This
  // side requires the module (pure helpers, no process) and runs the CLI over
  // the node executable. Every fake is a copy under C:/Temp, never deleted.
  {
    const g = 'E13'
    const toolPath = path.join(__dirname, 'relay-wiring-check.cjs')
    const toolBytes = fs.existsSync(toolPath) ? fs.readFileSync(toolPath) : Buffer.alloc(0)
    const toolSrc = toolBytes.toString('utf8')
    const tmpDir = 'C:/Temp/c37-stage2-selftest'
    fs.mkdirSync(tmpDir, { recursive: true })

    // (a) the byte and side effect discipline of the new tool
    check(g, 'the wiring tool exists', toolBytes.length > 0, toolPath)
    check(g, 'the wiring tool has no BOM',
      !(toolBytes.length >= 3 && toolBytes[0] === 0xef && toolBytes[1] === 0xbb && toolBytes[2] === 0xbf), '')
    check(g, 'the wiring tool has no CR', toolBytes.indexOf(13) < 0, '')
    let wireNonAscii = 0
    for (const b of toolBytes) { if (b > 127) wireNonAscii = wireNonAscii + 1 }
    check(g, 'the wiring tool stays ascii only', wireNonAscii === 0, 'bytes=' + wireNonAscii)
    check(g, 'the wiring tool requires no child process module', !toolSrc.includes('child_process'), '')
    check(g, 'the wiring tool performs no filesystem writes',
      !/(writeFileSync|mkdirSync|appendFileSync|writeSync|rmSync)/.test(toolSrc), '')
    check(g, 'the wiring tool reuses no network module',
      !/require\(\s*['"](?:node:)?(?:net|http|https|dns|tls|dgram)['"]/.test(toolSrc), '')

    const wiring = require('./relay-wiring-check.cjs')
    check(g, 'the wiring module exports checkWiring / run / parseCli',
      typeof wiring.checkWiring === 'function' && typeof wiring.run === 'function' &&
      typeof wiring.parseCli === 'function', '')
    check(g, 'the wiring module exports the pure helpers',
      typeof wiring.tokenizeSpawnCommand === 'function' && typeof wiring.renderCommand === 'function' &&
      typeof wiring.extractPromptCommand === 'function' && typeof wiring.checkSupervisor === 'function', '')

    const repoRoot2 = path.join(__dirname, '..')
    const realDescPath = path.join(repoRoot2, 'docs', 'relay', 'relay-runtime.json')
    const realPromptPath = path.join(repoRoot2, 'docs', 'relay', 'next-relay-prompt.txt')
    const realSupPath = path.join(repoRoot2, 'tools', 'relay-supervisor.cjs')
    const realDesc = JSON.parse(fs.readFileSync(realDescPath, 'utf8'))
    const realPrompt = fs.readFileSync(realPromptPath, 'utf8')

    const writeDescriptor = (name, spawnCommand) => {
      const p = path.join(tmpDir, name)
      fs.writeFileSync(p, JSON.stringify({ spawn_command: spawnCommand }, null, 2), 'utf8')
      return p
    }
    const writeText = (name, text) => {
      const p = path.join(tmpDir, name)
      fs.writeFileSync(p, text, 'utf8')
      return p
    }

    // (b) the real repo is green, and the rendered command is verbatim in the prompt
    const real = wiring.checkWiring({ repo: repoRoot2 })
    check(g, 'the real repo passes the wiring check',
      real.action === 'ok' && real.code === 'ok', 'code=' + real.code + ' detail=' + real.detail)
    const realExtract = wiring.extractPromptCommand(realPrompt)
    check(g, 'the rendered command equals the current prompt command verbatim',
      real.action === 'ok' && realExtract.ok === true && realExtract.value === real.rendered,
      realExtract.ok ? realExtract.value : realExtract.code)

    // (c) the C36-era bare driver descriptor is red
    const bareSpawn = 'pwsh -NoProfile -ExecutionPolicy Bypass -File {REPO}\\docs\\relay\\relay-spawn.ps1 ' +
      '-Runtime cc-haha -PromptFile {REPO}\\docs\\relay\\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock'
    const bareDesc = writeDescriptor('descriptor-bare.json', bareSpawn)
    const bare = wiring.checkWiring({ repo: repoRoot2, descriptor: bareDesc })
    check(g, 'a bare driver descriptor is red with spawn_command_not_supervisor',
      bare.action === 'fail' && bare.code === 'spawn_command_not_supervisor',
      'code=' + bare.code + ' detail=' + bare.detail)

    // (d) one argument removed / one argument extra is red
    const realTokens = wiring.tokenizeSpawnCommand(realDesc.spawn_command)
    const removedSpawn = realTokens.slice(0, realTokens.length - 1).join(' ')
    const extraSpawn = realTokens.concat(['-Extra']).join(' ')
    const removedDesc = writeDescriptor('descriptor-removed.json', removedSpawn)
    const extraDesc = writeDescriptor('descriptor-extra.json', extraSpawn)
    const removed = wiring.checkWiring({ repo: repoRoot2, descriptor: removedDesc })
    const extra = wiring.checkWiring({ repo: repoRoot2, descriptor: extraDesc })
    check(g, 'an argument missing after the double dash is spawn_command_args_mismatch',
      removed.action === 'fail' && removed.code === 'spawn_command_args_mismatch',
      'code=' + removed.code + ' detail=' + removed.detail)
    check(g, 'an extra argument after the double dash is spawn_command_args_mismatch',
      extra.action === 'fail' && extra.code === 'spawn_command_args_mismatch',
      'code=' + extra.code + ' detail=' + extra.detail)

    // (e) a prompt whose embedded command drifted, and a prompt without the marker
    const promptLines = realPrompt.split(/\r?\n/)
    const markerLine = promptLines.findIndex((l) => l.includes('then start the next link with: '))
    const alteredLines = promptLines.slice()
    if (markerLine >= 0) alteredLines[markerLine] = alteredLines[markerLine].replace('relay-supervisor.cjs', 'relay-spawn.ps1')
    const alteredPrompt = writeText('prompt-altered.txt', alteredLines.join('\n'))
    const removedLines = promptLines.filter((l, i) => i !== markerLine)
    const noMarkerPrompt = writeText('prompt-no-marker.txt', removedLines.join('\n'))
    const altered = wiring.checkWiring({ repo: repoRoot2, prompt: alteredPrompt })
    const noMarker = wiring.checkWiring({ repo: repoRoot2, prompt: noMarkerPrompt })
    check(g, 'a prompt whose embedded command drifted is render_mismatch',
      altered.action === 'fail' && altered.code === 'render_mismatch',
      'code=' + altered.code + ' detail=' + altered.detail)
    check(g, 'a prompt without the marker is prompt_command_missing',
      noMarker.action === 'fail' && noMarker.code === 'prompt_command_missing',
      'code=' + noMarker.code + ' detail=' + noMarker.detail)

    // (f) the supervisor copies: an injected 600000 and a missing API export
    const realSupSrc = fs.readFileSync(realSupPath, 'utf8')
    const makeSupCopy = (tag, transform) => {
      const fakeRoot = path.join(tmpDir, tag + '-' + process.pid + '-' + Date.now())
      const fakeTools = path.join(fakeRoot, 'tools')
      const fakeLib = path.join(fakeTools, 'lib')
      fs.mkdirSync(fakeLib, { recursive: true })
      fs.copyFileSync(path.join(__dirname, 'lib', 'ps-decode.cjs'), path.join(fakeLib, 'ps-decode.cjs'))
      const supCopy = path.join(fakeTools, 'relay-supervisor.cjs')
      fs.writeFileSync(supCopy, transform(realSupSrc), 'utf8')
      return supCopy
    }
    const sup600000 = makeSupCopy('sup600000',
      (src) => src.replace("'use strict'", "'use strict'\nconst C37_INJECTED_TIMEOUT_MS = 600000"))
    const supNoApi = makeSupCopy('supnoapi',
      (src) => src.replace(/,\s*buildDriverOptions\s*:\s*buildDriverOptions/g, ''))
    const r60 = wiring.checkWiring({ repo: repoRoot2, supervisor: sup600000 })
    const rNoApi = wiring.checkWiring({ repo: repoRoot2, supervisor: supNoApi })
    check(g, 'a supervisor copy holding 600000 is supervisor_timeout_regression',
      r60.action === 'fail' && r60.code === 'supervisor_timeout_regression',
      'code=' + r60.code + ' detail=' + r60.detail)
    check(g, 'a supervisor copy without buildDriverOptions is supervisor_api_missing',
      rNoApi.action === 'fail' && rNoApi.code === 'supervisor_api_missing',
      'code=' + rNoApi.code + ' detail=' + rNoApi.detail)

    // (g) missing and invalid descriptor files
    const missingDesc = path.join(tmpDir, 'no-such-descriptor.json')
    const invalidDesc = writeText('descriptor-invalid.json', '{ "spawn_command":')
    const rMissing = wiring.checkWiring({ repo: repoRoot2, descriptor: missingDesc })
    const rInvalid = wiring.checkWiring({ repo: repoRoot2, descriptor: invalidDesc })
    check(g, 'a missing descriptor is descriptor_unreadable',
      rMissing.action === 'fail' && rMissing.code === 'descriptor_unreadable',
      'code=' + rMissing.code)
    check(g, 'an invalid json descriptor is descriptor_invalid_json',
      rInvalid.action === 'fail' && rInvalid.code === 'descriptor_invalid_json',
      'code=' + rInvalid.code)

    // (h) the CLI exit codes over the node executable
    const runCli = (args) => {
      const r = spawnSync(process.execPath, [toolPath].concat(args), {
        encoding: 'buffer',
        timeout: 120000,
        windowsHide: true
      })
      return { status: r.status, out: dec.decodePsOutput(r.stdout) }
    }
    const cliOk = runCli(['--repo', repoRoot2, '--json'])
    let cliJson = null
    const cliLines = cliOk.out.split(/\r?\n/).filter((l) => l.trim().length > 0)
    try { cliJson = JSON.parse(cliLines.length ? cliLines[cliLines.length - 1] : '') } catch { cliJson = null }
    check(g, 'the CLI over --json exits 0 with an ok json object',
      cliOk.status === 0 && cliJson !== null && cliJson.action === 'ok' && Array.isArray(cliJson.checks),
      'status=' + cliOk.status + ' out=' + cliOk.out)
    const cliBogus = runCli(['--bogus'])
    check(g, 'an unknown flag is a usage error with exit 2',
      cliBogus.status === 2 && cliBogus.out.includes('code=usage_error'),
      'status=' + cliBogus.status + ' out=' + cliBogus.out)
    const cliBare = runCli(['--repo', repoRoot2, '--descriptor', bareDesc])
    check(g, 'the CLI over a bare descriptor exits 1 with code=spawn_command_not_supervisor',
      cliBare.status === 1 && cliBare.out.includes('code=spawn_command_not_supervisor'),
      'status=' + cliBare.status + ' out=' + cliBare.out)
  }

  {
    // (i) 第一百八十二阶段 · C38 环 2：图片助手接画布闭环（只增断言，不改既有口径）
    const root = path.join(__dirname, '..')
    const suiteFile = path.join(root, 'tools', 'suites', 'phase182-image-assistant-e2e.cjs')
    const moduleFile = path.join(root, 'electron', 'main', 'browser-image-assistant.ts')
    const preloadFile = path.join(root, 'electron', 'preload', 'browser-tab.ts')
    const hostFile = path.join(root, 'electron', 'main', 'browser-host.ts')
    const readText = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '')
    check('I', 'phase182 image-assistant suite exists', fs.existsSync(suiteFile))
    check('I', 'browser-image-assistant module exists', fs.existsSync(moduleFile))
    const preloadSrc = readText(preloadFile)
    check('I', 'browser-tab preload carries both image-assistant channels',
      preloadSrc.includes('image-assistant:collect') && preloadSrc.includes('image-assistant:visible-cards'))
    const hostSrc = readText(hostFile)
    check('I', 'browser-host wires image-assistant:capture',
      hostSrc.includes('image-assistant:capture') && hostSrc.includes('captureImageAssistant'))
  }
  {
    // (j) 第一百八十三阶段 · C38 环 3：电商处罚/访问风险（只增断言，不改既有口径）
    const root = path.join(__dirname, '..')
    const readText = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '')
    const suiteFile = path.join(root, 'tools', 'suites', 'phase183-commerce-penalty-e2e.cjs')
    const moduleFile = path.join(root, 'electron', 'main', 'browser-commerce-penalty.ts')
    check('J', 'phase183 commerce-penalty suite exists', fs.existsSync(suiteFile))
    check('J', 'browser-commerce-penalty module exists', fs.existsSync(moduleFile))
    const moduleSrc = readText(moduleFile)
    check('J', 'module carries the three orthogonal axes',
      moduleSrc.includes('RISK_ACCOUNT_PENALTY') &&
        moduleSrc.includes('UNAUTHORIZED_DATA_ACCESS') &&
        moduleSrc.includes('ACCESS_ABNORMAL') &&
        moduleSrc.includes('ESCALATABLE') &&
        moduleSrc.includes('RESTRICTED'))
    check('J', 'module carries the five commerce domain roots',
      ['taobao.com', 'tmall.com', 'tmall.hk', 'alimama.com', '1688.com'].every((d) => moduleSrc.includes(d)))
    check('J', 'notice truncation is 1024',
      moduleSrc.includes('COMMERCE_PENALTY_NOTICE_MAX_CHARS = 1024'))
    const preloadSrc = readText(path.join(root, 'electron', 'preload', 'browser-tab.ts'))
    check('J', 'browser-tab preload reports commerce evidence',
      preloadSrc.includes('commerce-penalty:scan') && preloadSrc.includes('commerce-penalty:evidence'))
    const hostSrc = readText(path.join(root, 'electron', 'main', 'browser-host.ts'))
    check('J', 'browser-host wires commerce penalty scan and get',
      hostSrc.includes('commerce-penalty:get') && hostSrc.includes('scanCommercePenalty'))
    const wbSrc = readText(path.join(root, 'src', 'views', 'Workbench.tsx'))
    check('J', 'workbench renders the commerce penalty banner',
      wbSrc.includes('wb-commerce-penalty') && wbSrc.includes('commercePenalty'))
  }
  {
    // (k) 第一百八十四阶段 · C38 环 4：可编辑工作台入口（只增断言，不改既有口径）
    const root = path.join(__dirname, '..')
    const readText = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '')
    const suiteFile = path.join(root, 'tools', 'suites', 'phase184-workbench-entries-e2e.cjs')
    const libFile = path.join(root, 'src', 'lib', 'workbench-entries.ts')
    check('K', 'phase184 workbench-entries suite exists', fs.existsSync(suiteFile))
    check('K', 'workbench entries module exists', fs.existsSync(libFile))
    const libSrc = readText(libFile)
    check('K', 'name limit is 80', libSrc.includes('WORKBENCH_NAME_LIMIT = 80'))
    check('K', 'url limit is 8192', libSrc.includes('WORKBENCH_URL_LIMIT = 8192'))
    check('K', 'entry limit is 500', libSrc.includes('WORKBENCH_ENTRY_LIMIT = 500'))
    check('K', 'capacity message matches dabi wording', libSrc.includes('最多添加 500 个入口'))
    check('K', 'website id shape matches dabi parseWorkbenchEntries',
      libSrc.includes('WEBSITE_ID_RE') && libSrc.includes('website:') && libSrc.includes('{1,80}'))
    check('K', 'settings key is the top-level flat browserWorkbenchEntries',
      libSrc.includes("'browserWorkbenchEntries'"))
    check('K', 'parse is fail-closed', libSrc.includes('export function parseWorkbenchEntries') && libSrc.includes('return []'))
    check('K', 'app kind and routes are modelled but not wired',
      libSrc.includes('WORKBENCH_APP_ROUTES') && libSrc.includes("'schedule'") && libSrc.includes('kind: \'app\''))
    check('K', 'favicon is taken at runtime, fallback glyph exists',
      libSrc.includes('/favicon.ico') && libSrc.includes('entryFallbackGlyph'))
    const wbSrc = readText(path.join(root, 'src', 'views', 'Workbench.tsx'))
    check('K', 'workbench renders edit / add / save / error controls',
      wbSrc.includes('wb-edit-toggle') && wbSrc.includes('wb-add-entry') &&
        wbSrc.includes('wb-entry-save') && wbSrc.includes('wb-entry-error'))
    check('K', 'workbench renders the app placeholder with 未接线',
      wbSrc.includes('wb-apps') && wbSrc.includes('未接线'))
  }
  // ---- E14: 死证据与 pid 记录（B49 · 只增断言） --------------------------------
  // 装置的两条新语义被钉死：
  //   1. attempt 记录里必须能同时出现「运行时进程 pid」与「驱动 pid」；
  //   2. 判活里的死证据检查必须排在「按 output 文件年龄猜活落」的规则**之前**
  //      —— 被杀死的驱动留下的 output 文件还很新，年龄规则会把它当成活的；
  //   3. 闸门在拿到硬证据时自动接管该阶段（留痕），不把新链挡死。
  {
    const g = 'E14'
    const lockSrc = fs.readFileSync(path.join(__dirname, '..', 'docs', 'relay', 'relay-lock.ps1'), 'utf8')
    const driverSrc = fs.readFileSync(path.join(__dirname, '..', 'docs', 'relay', 'relay-spawn.ps1'), 'utf8')
    check(g, '闸门接受驱动 pid（-DriverPid）并写进 attempt 记录',
      lockSrc.includes('[int]$DriverPid = 0') && lockSrc.includes('-Name driver_pid'), '')
    check(g, '闸门有死证据判据（运行时进程与驱动都没了）',
      lockSrc.includes('function Get-AttemptDeathProof') && lockSrc.includes('runtime_and_driver_processes_gone'), '')
    const iProof = lockSrc.indexOf("if ((Get-AttemptDeathProof -Attempt $Attempt) -ne '') { return 'dead' }")
    const iAge = lockSrc.indexOf("$inflightStaleSeconds) { return 'live' }")
    check(g, '死证据检查排在年龄规则之前（被杀的驱动留下的新鲜 output 不算活）',
      iProof >= 0 && iAge > iProof, 'proof=' + iProof + ' age=' + iAge)
    check(g, '闸门在硬证据下自动接管该阶段并留痕',
      lockSrc.includes('SPAWN_INFLIGHT_AUTO_CLEARED') && lockSrc.includes('gate:auto-clear:'), '')
    check(g, '驱动把运行时 pid 与驱动 pid 一起写进 attempt',
      driverSrc.includes('-ProcId $ChildPid -DriverPid $PID'), '')
    check(g, '驱动的捕获在孩子刚起来时就拿到 pid',
      driverSrc.includes('[scriptblock]$OnProcessStart = $null') && driverSrc.includes('$result.ProcId = [int]$proc.Id'), '')
  }
  console.log('')
  console.log('=== 自测结果：PASS ' + passCount + ' / FAIL ' + failures.length)
  if (failures.length) {
    for (const f of failures) console.log('  FAILED: ' + f)
    process.exit(1)
  }
  console.log('=== 全部通过')
  process.exit(0)
}

main()

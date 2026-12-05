#!/usr/bin/env node
/**
 * PS 输出捕获/解码层自测（C27 · 只增断言文件）
 *
 * 目的：把「哪个捕获点会**毁字节**」这一判定**钉成可机读的回归护栏**。
 *
 * 背景（根因 · C20 方法论）：
 *   PS5.1 的中文输出按**控制台输出编码**出字节（本机 = gb2312/936 ⇒ GBK/cp936 字节）；
 *   Node 侧若用 `encoding: 'utf8'` 捕获 ⇒ 得到 U+FFFD 替换字符 ⇒ **原始字节不可恢复**
 *   （解码器已经把字节丢掉，只剩替换符）⇒ 属「毁字节」。
 *   修法：**Buffer 捕获**（原始字节可恢复）+ `tools/lib/ps-decode.cjs` 的既有解码口径
 *        （utf8-first + gbk 回退）；**不改**解码层的语义（改它会让既有消费者漂移）。
 *
 * 断言组（⑴–⑺ · 逐条给判据 · 依据 docs/relay/stage-1-inventory.md §3.3）：
 *   ⑴ 负例（解码层）：硬编码 cp936 字节 ⇒ 必须回解为**原中文**，且**无 U+FFFD**
 *   ⑵ 负例（对照）：同一字节按 utf8 硬解 ⇒ **必须**含 U+FFFD（⇒ ⑴ 不是恒真断言）
 *   ⑶ 正例（真机）：真机 PS 产出 cp936 字节 ⇒ decodePsOutput ⇒ 原中文、无 U+FFFD
 *   ⑷ 零回归对拍（字节级）：ASCII 字节 ⇒ decodePsOutput 与 utf8 硬解**逐字节相同**
 *   ⑸ 端到端（被修捕获点）：命令行含中文的 listener ⇒ findPortOwnerDetail ⇒ 原中文、无 U+FFFD
 *   ⑹ 静态源级守卫：`tools/**`（排除 `tools/suites/**` 与本文件）PS 捕获点 ⇒ 禁 utf8 硬解
 *   ⑺ 结构不变量：`pid|name|creationDate|commandLine` 分隔符与字段顺序不变
 *
 * 副作用边界：
 *   - **只读**：不杀任何仓内进程、不起真夹具、不碰 8897 / 8898 / 9223；
 *   - ⑸ 只起**自己**的子进程（命令行含中文），结束时**精确**停掉它（自有子进程，非无主进程）；
 *   - 产物落 `C:/Temp/c27-stage2-selftest/`（**红线：不删**）。
 *
 * 跑法：node tools/ps-decode-selftest.cjs
 * 退出码：0 全过 / 1 有失败
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const net = require('node:net')
const { execFileSync, spawn } = require('node:child_process')

const TOOLS_DIR = __dirname
const PS_DECODE_PATH = path.join(TOOLS_DIR, 'lib', 'ps-decode.cjs')
const FIXTURE_GUARD_PATH = path.join(TOOLS_DIR, 'fixture-guard.cjs')
const TMP_DIR = 'C:/Temp/c27-stage2-selftest'

/** 「中文路径测试」的 cp936 字节（本机代码页 936 真实字节，PS 实测取得） */
const GBK_CN_BYTES = Buffer.from([
  0xd6, 0xd0, 0xce, 0xc4, 0xc2, 0xb7, 0xbe, 0xb6, 0xb2, 0xe2, 0xca, 0xd4
])
const CN = '中文路径测试'

/** 端到端用例：含中文的子进程脚本名（⇒ 其命令行含中文） */
const CN_SCRIPT_NAME = '监听脚本-中文.cjs'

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

/* ---------------- 小工具 ---------------- */

/** 取一个当前空闲的端口（bind 0 ⇒ 立刻释放） */
function pickFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer()
    srv.once('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const p = srv.address().port
      srv.close(() => resolve(p))
    })
  })
}

/** 等端口可连接（最多 timeoutMs） */
function waitPortOpen(port, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  return new Promise((resolve) => {
    const attempt = () => {
      const s = net.connect({ port, host: '127.0.0.1' })
      const giveUp = () => {
        s.destroy()
        if (Date.now() >= deadline) resolve(false)
        else setTimeout(attempt, 200)
      }
      s.once('connect', () => {
        s.destroy()
        resolve(true)
      })
      s.once('error', giveUp)
      s.setTimeout(1000, giveUp)
    }
    attempt()
  })
}

/* ---------------- 源级扫描（⑹ 用） ---------------- */

/**
 * 扫出一个 JS 文件里所有「调用」的**实参跨度**（跳过字符串字面量 ⇒ 不被括号误伤）。
 * 嵌套调用**各自独立**登记（不跳过后层）⇒ 外层包装函数不会把内层真实调用点吃掉。
 * @returns {Array<{name:string,text:string}>}
 */
function scanCalls(src) {
  const calls = []
  const re = /([A-Za-z_$][\w$]*)\s*\(/g
  let m
  while ((m = re.exec(src)) !== null) {
    const name = m[1]
    const openIdx = m.index + m[0].length - 1
    let depth = 0
    let i = openIdx
    for (; i < src.length; i++) {
      const c = src[i]
      if (c === "'" || c === '"' || c === '`') {
        const quote = c
        i++
        while (i < src.length && src[i] !== quote) {
          if (src[i] === '\\') i++
          i++
        }
        continue
      }
      if (c === '(') depth++
      else if (c === ')') {
        depth--
        if (depth === 0) break
      }
    }
    calls.push({ name, text: src.slice(openIdx, i + 1) })
  }
  return calls
}

/** 递归列 tools/** 下的脚本文件（排除 suites/ 与本文件） */
function listToolScripts() {
  const out = []
  const walk = (dir) => {
    let entries = []
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of entries) {
      const p = path.join(dir, e.name)
      if (e.isDirectory()) {
        if (p === path.join(TOOLS_DIR, 'suites')) continue
        walk(p)
        continue
      }
      if (!/\.(cjs|mjs|js)$/.test(e.name)) continue
      if (p === __filename) continue // 本文件自排除：内置的 utf8 对照装置会被自身守卫命中
      out.push(p)
    }
  }
  walk(TOOLS_DIR)
  return out
}

const CHILD_PROCESS_NAMES = new Set([
  'execFileSync',
  'spawnSync',
  'execSync',
  'execFile',
  'spawn'
])

/* ---------------- 主流程 ---------------- */

async function main() {
  const dec = require(PS_DECODE_PATH)
  const guard = require(FIXTURE_GUARD_PATH)

  console.log('PS 输出捕获/解码层自测（C27）· ' + TMP_DIR)
  console.log('')

  // ---- ⑴ 负例（解码层）：cp936 字节 ⇒ 原中文、无 U+FFFD --------------------------
  {
    const g = '⑴'
    const out = dec.decodePsOutput(GBK_CN_BYTES)
    check(g, 'cp936 字节 ⇒ 回解为原中文', out === CN, JSON.stringify(out))
    check(g, 'cp936 字节 ⇒ 解码结果无 U+FFFD', !out.includes('\uFFFD'), hex(out))
    check(g, 'cp936 字节 ⇒ 原始字节未被改写（回编码仍等于原字节）',
      Buffer.from(out, 'utf8').equals(Buffer.from(CN, 'utf8')), hex(out))
  }

  // ---- ⑵ 负例（对照）：utf8 硬解必须毁字节（⇒ ⑴ 不是恒真断言）------------------
  {
    const g = '⑵'
    const asUtf8 = new TextDecoder('utf-8', { fatal: false }).decode(GBK_CN_BYTES)
    check(g, '前置：cp936 字节按 utf8 硬解 ⇒ 出现 U+FFFD', asUtf8.includes('\uFFFD'), JSON.stringify(asUtf8))
    check(g, '前置：utf8 硬解结果 ≠ 原中文', asUtf8 !== CN, JSON.stringify(asUtf8))
    check(g, '对照：utf8 硬解后再编码 ≠ 原始字节（不可恢复）',
      !Buffer.from(asUtf8, 'utf8').equals(GBK_CN_BYTES), hex(asUtf8))
  }

  // ---- ⑶ 正例（真机）：真机 PS 产出 cp936 字节 -----------------------------------
  {
    const g = '⑶'
    const psScript =
      "[Console]::OutputEncoding=[Text.Encoding]::GetEncoding(936); Write-Output '" + CN + "'"
    let raw = null
    try {
      raw = execFileSync('powershell.exe', ['-NoProfile', '-Command', psScript], {
        encoding: 'buffer',
        timeout: 20000,
        windowsHide: true
      })
    } catch (e) {
      check(g, '真机 PS 子进程跑通', false, String(e && e.message ? e.message : e))
    }
    if (raw) {
      check(g, '真机 PS 原始 stdout = 期望的 cp936 字节（14 B，含 CRLF）',
        hex(raw) === hex(Buffer.concat([GBK_CN_BYTES, Buffer.from([0x0d, 0x0a])])),
        hex(raw))
      const decoded = dec.decodePsOutput(raw)
      check(g, '真机 cp936 字节 ⇒ decodePsOutput 回解为原中文', decoded === CN + '\r\n',
        JSON.stringify(decoded))
      check(g, '真机 cp936 字节 ⇒ 解码结果无 U+FFFD', !decoded.includes('\uFFFD'), hex(decoded))
      const hard = new TextDecoder('utf-8', { fatal: false }).decode(raw)
      check(g, '真机 cp936 字节 ⇒ utf8 硬解含 U+FFFD（对照成立）',
        hard.includes('\uFFFD'), JSON.stringify(hard))
    }
  }

  // ---- ⑷ 零回归对拍（字节级）：ASCII ⇒ 逐字节相同 -------------------------------
  {
    const g = '⑷'
    const ascii = '1234|node.exe|2026-12-05T00:00:00.000+08:00|node.exe script.js\r\n'
    const raw = Buffer.from(ascii, 'ascii')
    const decoded = dec.decodePsOutput(raw)
    check(g, 'ASCII ⇒ decodePsOutput 逐字不变', decoded === ascii, JSON.stringify(decoded))
    check(g, 'ASCII ⇒ 解码结果无 U+FFFD', !decoded.includes('\uFFFD'), JSON.stringify(decoded))
    check(g, 'ASCII ⇒ 回编码字节与原字节完全一致',
      Buffer.from(decoded, 'utf8').equals(raw), hex(decoded))
    check(g, 'ASCII ⇒ 与 utf8 硬解逐字节相同',
      Buffer.from(decoded, 'utf8').equals(Buffer.from(raw.toString('utf8'), 'utf8')),
      hex(decoded))
  }

  // ---- ⑸ 端到端（被修捕获点 findPortOwnerDetail）-------------------------------
  let e2eOwner = null
  {
    const g = '⑸'
    let child = null
    try {
      fs.mkdirSync(TMP_DIR, { recursive: true })
      const scriptPath = path.join(TMP_DIR, CN_SCRIPT_NAME)
      fs.writeFileSync(
        scriptPath,
        [
          "'use strict'",
          "const http = require('node:http')",
          'const port = Number(process.argv[2])',
          "http.createServer((req, res) => { res.end('ok') }).listen(port, '127.0.0.1')",
          ''
        ].join('\n'),
        'utf8'
      )
      const port = await pickFreePort()
      child = spawn(process.execPath, [scriptPath, String(port)], {
        stdio: 'ignore',
        windowsHide: true
      })
      const up = await waitPortOpen(port, 10000)
      check(g, '含中文命令行的 listener 起来了（自有子进程，端口 ' + port + '）', up === true, String(up))

      const owner = guard.findPortOwnerDetail(port)
      e2eOwner = owner
      check(g, 'findPortOwnerDetail 取到属主', owner !== null && owner !== undefined, JSON.stringify(owner))
      if (owner) {
        check(g, '属主 pid 与子进程一致', owner.pid === child.pid,
          owner.pid + ' vs ' + child.pid)
        check(g, '属主进程名 = node.exe', String(owner.name).toLowerCase() === 'node.exe',
          String(owner.name))
        check(g, '命令行含原中文（文件名）', String(owner.commandLine).includes(CN_SCRIPT_NAME),
          JSON.stringify(owner.commandLine))
        check(g, '命令行无 U+FFFD（不毁字节）', !String(owner.commandLine).includes('\uFFFD'),
          hex(String(owner.commandLine)))
        check(g, '命令行无 utf8 硬解残留（U+FFFD 计数为 0）',
          (String(owner.commandLine).match(/\uFFFD/g) || []).length === 0,
          String((String(owner.commandLine).match(/\uFFFD/g) || []).length))
      }
    } catch (e) {
      check(g, '端到端用例跑通', false, String(e && e.stack ? e.stack : e))
    } finally {
      // 只停**自己**起的子进程（自有 pid ⇒ 非无主进程）
      if (child && child.pid) {
        try {
          child.kill()
        } catch {
          /* 忽略 */
        }
      }
    }
  }

  // ---- ⑹ 静态源级守卫：tools/** 的 PS 捕获点禁 utf8 硬解 -------------------------
  {
    const g = '⑹'
    const files = listToolScripts()
    const psCalls = []
    for (const f of files) {
      const src = fs.readFileSync(f, 'utf8')
      for (const call of scanCalls(src)) {
        if (!CHILD_PROCESS_NAMES.has(call.name)) continue
        // 判据：首个实参是 **字面量** 的 PowerShell 可执行名 ⇒ 真正的 PS 捕获点
        //（外层包装函数如 decodePsOutput(...) 不满足 ⇒ 不会重复计数、也不会吃掉内层点）
        if (!/^\(\s*['"](powershell(\.exe)?|pwsh(\.exe)?)['"]/i.test(call.text)) continue
        psCalls.push({ file: path.relative(TOOLS_DIR, f).split(path.sep).join('/'), call })
      }
    }
    check(g, 'tools/** 的 PS 捕获点已全部扫到（普查基线 = 8 处）', psCalls.length === 8,
      'psCalls=' + psCalls.length + ' :: ' + psCalls.map((c) => c.file).join(','))
    const registeredPsFiles = ['fixture-guard.cjs', 'lib/launch-sandbox-instance.cjs',
      'run-gui-suites.cjs', 'relay-capture-encoding-selftest.cjs']
    check(g, 'tools/** 的 PS 捕获点全部落在已登记文件内',
      psCalls.every((c) => registeredPsFiles.includes(c.file)),
      psCalls.map((c) => c.file).join(','))
    // C29: the relay capture selftest is registered in this group. It resolves
    // the ps executable at run time, so it contributes zero literal capture
    // points: the census baseline stays at 8 and no existing assertion of the
    // group had to be relaxed to make room for the registration.
    const relayCaptureSrc = fs.readFileSync(path.join(TOOLS_DIR, 'relay-capture-encoding-selftest.cjs'), 'utf8')
    const relayCaptureLiteralPs = scanCalls(relayCaptureSrc).filter((call) =>
      CHILD_PROCESS_NAMES.has(call.name) &&
      /^\(\s*['"](powershell(\.exe)?|pwsh(\.exe)?)['"]/i.test(call.text)).length
    check(g, '已登记文件 relay-capture-encoding-selftest.cjs 的字面量 PS 捕获点数 = 0（运行时解析可执行名 ⇒ 普查基线保持 8）',
      registeredPsFiles.includes('relay-capture-encoding-selftest.cjs') && relayCaptureLiteralPs === 0,
      'literal=' + relayCaptureLiteralPs)
    const hardUtf8 = psCalls.filter((c) => /encoding\s*:\s*['"]utf8['"]/.test(c.call.text))
    check(g, '无 PS 捕获点用 encoding:utf8 硬解（不毁字节）', hardUtf8.length === 0,
      hardUtf8.map((c) => c.file).join(','))
    const toStringHard = psCalls.filter((c) => /\.toString\s*\(/.test(c.call.text))
    check(g, '无 PS 捕获点用 Buffer.toString() 硬解（不毁字节）', toStringHard.length === 0,
      toStringHard.map((c) => c.file).join(','))
    const guardSrc = fs.readFileSync(FIXTURE_GUARD_PATH, 'utf8')
    check(g, '夹具守卫的 PS 捕获已改为 buffer + 解码层',
      /execFileSync\('powershell\.exe'[\s\S]{0,200}encoding:\s*'buffer'/.test(guardSrc),
      'buffer=' + (guardSrc.match(/encoding:\s*'buffer'/g) || []).length)
    check(g, '夹具守卫引用了解码层 ps-decode.cjs', guardSrc.includes('ps-decode.cjs'))
    check(g, '解码层自身零外部依赖（零新增依赖）',
      !/require\s*\(/.test(fs.readFileSync(PS_DECODE_PATH, 'utf8')))
  }

  // ---- ⑺ 结构不变量：分隔符与字段顺序 --------------------------------------------
  {
    const g = '⑺'
    const src = fs.readFileSync(FIXTURE_GUARD_PATH, 'utf8')
    check(g, "PS 字段拼接表达式逐字未变（pid|name|creationDate|commandLine）",
      src.includes("$pr.ProcessId.ToString() + '|' + $pr.Name + '|' + $cd + '|' + $pr.CommandLine"),
      'not found')
    check(g, "解析仍按 '|' 取三处分隔符", src.includes(".indexOf('|')"))
    const owner = e2eOwner
    const keys = owner === null || owner === undefined ? [] : Object.keys(owner)
    check(g, '返回字段顺序 = pid,name,creationDate,commandLine',
      keys.length === 4 && keys[0] === 'pid' && keys[1] === 'name' &&
        keys[2] === 'creationDate' && keys[3] === 'commandLine',
      JSON.stringify(keys))
    if (owner) {
      const rejoined = [owner.pid, owner.name, owner.creationDate, owner.commandLine].join('|')
      const parts = rejoined.split('|')
      check(g, '四字段按 | 重组后可原样切回（分隔符与顺序不变）',
        parts.length === 4 && Number(parts[0]) === owner.pid && parts[1] === owner.name &&
          parts[2] === owner.creationDate && parts[3] === owner.commandLine,
        JSON.stringify(parts))
      check(g, 'name / creationDate 字段不含 | （分隔符唯一）',
        !String(owner.name).includes('|') && !String(owner.creationDate).includes('|'),
        JSON.stringify({ name: owner.name, creationDate: owner.creationDate }))
    } else {
      check(g, '四字段按 | 重组后可原样切回（分隔符与顺序不变）', false, '端到端属主缺失')
    }
    check(g, '无属主时返回 null（失败语义不变）', guard.findPortOwnerDetail(1) === null,
      JSON.stringify(guard.findPortOwnerDetail(1)))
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

main().catch((e) => {
  console.error('ps-decode 自测异常：' + (e && e.stack ? e.stack : e))
  process.exit(1)
})

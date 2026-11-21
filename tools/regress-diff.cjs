#!/usr/bin/env node
/**
 * 回归差分判读器（第一百零四阶段起固化并修正，入仓）
 *
 * 用途：把「本轮 summary 与上一轮 summary 逐套差分」这一步标准化，直接产出
 *       「新增红点 + 待单跑复核清单 + 自愈项 + 计数口径漏计项」，
 *       免去每轮人工对拍数量、判断某个红点该不该单跑复核。
 *
 * 用法：
 *   node tools/regress-diff.cjs <prev-summary.txt> <cur-summary.txt> [选项]
 *
 * 选项：
 *   --related=phase81,phase88   本轮改动面相关族（这些族的新增红点一律必须单跑复核）
 *   --logs=<dir>                原始日志目录（给了才会自动复核「计数口径漏计」并校正）
 *   --prefix=run143             原始日志文件名前缀（默认从 cur-summary 文件名里取 runNN）
 *   --json=<file>               结果额外落盘 JSON
 *
 * 判读规则（对应 AGENTS.md「回归分级」的红点归属三档）：
 *   ① 本轮相关族                                  → 必须单跑复核
 *   ② 与本轮无关族且与上一轮【同名同数】            → 既有抖动/固有噪声，不必单跑
 *   ③ PASS=0 且 FAIL=0                            → 摘要前缀漏计，读原始日志确认
 *   ⚠ 与上一轮【数不同】（哪怕同名）→ 一律算新增红点，必须单跑复核。
 *     旧版工具在这里误判成「同名同数 → 不必单跑」，第一百零三阶段已实证该 bug。
 *
 * 只读：只读 summary/日志，不写业务目录。
 */
'use strict'
const fs = require('node:fs')
const path = require('node:path')

const argv = process.argv.slice(2)
const opt = (name) => {
  const hit = argv.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : ''
}
const positional = argv.filter((a) => !a.startsWith('--'))

if (positional.length < 2) {
  console.error('用法：node tools/regress-diff.cjs <prev-summary.txt> <cur-summary.txt> [--related=a,b] [--logs=dir] [--prefix=runNN] [--json=out.json]')
  process.exit(2)
}
const [prevPath, curPath] = positional
const related = new Set(opt('related').split(',').map((s) => s.trim()).filter(Boolean))
const logsDir = opt('logs')
const jsonOut = opt('json')
const prefix = opt('prefix') || (curPath.match(/run\d+/) || ['run'])[0]

/** 解析 summary：每行 `name: PASS=x FAIL=y ...` */
const parseSummary = (file) => {
  const out = new Map()
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^(\S+):\s*PASS=(\d+)\s+FAIL=(\d+)/)
    if (m) out.set(m[1], { pass: +m[2], fail: +m[3] })
  }
  return out
}

/**
 * 扫原始日志：重数 PASS/FAIL/SKIP（修正「摘要前缀漏计」并识别「条件断言跳过」）：
 * 1) 优先用套件自带的收尾行 `... N PASS / M FAIL`（可带 `/ K SKIP`）；
 * 2) 否则取两种行首约定的较大值：'[*] PASS' 与 'PASS:'；SKIP 单独计数。
 */
const scanLog = (file) => {
  if (!fs.existsSync(file)) return null
  const text = fs.readFileSync(file, 'utf8')
  const lines = text.split(/\r?\n/)
  let skip = 0
  for (const line of lines) {
    if (/^\s*(\[\*\]\s*)?SKIP\b/.test(line)) skip++
  }
  const tail = lines.filter((l) => l.trim()).slice(-5).join('\n')
  const m = tail.match(/(\d+)\s*PASS\s*\/\s*(\d+)\s*FAIL(?:\s*\/\s*(\d+)\s*SKIP)?/i)
  if (m) return { pass: +m[1], fail: +m[2], skip: m[3] ? +m[3] : skip, from: '收尾行' }
  let pass = 0
  let fail = 0
  for (const line of lines) {
    if (/^\s*\[\*\]\s*PASS\b/.test(line)) pass++
    else if (/^\s*\[\*\]\s*FAIL\b/.test(line)) fail++
    else if (/^\s*PASS[:：]/.test(line)) pass++
    else if (/^\s*FAIL[:：]/.test(line)) fail++
  }
  if (pass === 0 && fail === 0) return null
  return { pass, fail, skip, from: '行首计数' }
}

const prev = parseSummary(prevPath)
const cur = parseSummary(curPath)

const added = []      // 新增红点（FAIL 增加 → 数不同 → 必须单跑复核）
const lost = []       // 断言缺失（FAIL 未增但 PASS 掉了 → 套件中途挂/断言没跑）
const healed = []     // 红点自愈（FAIL 减少）
const sameNoise = []  // 同名同数且仍有红点 → 既有噪声，不必单跑
const misc = []       // 计数口径漏计（PASS=0 且 FAIL=0）
const newSuites = []
const missing = []    // 本轮缺失的套件（上一轮有、本轮 summary 里没有）

let p = 0
let f = 0
let pPrev = 0
let fPrev = 0

for (const [name, c] of cur) {
  p += c.pass
  f += c.fail
  const pv = prev.get(name)
  if (!pv) {
    newSuites.push(`${name}: PASS=${c.pass} FAIL=${c.fail}（本轮新增套件）`)
    continue
  }
  pPrev += pv.pass
  fPrev += pv.fail
  const df = c.fail - pv.fail
  const dp = c.pass - pv.pass

  if (c.pass === 0 && c.fail === 0) {
    // 三档之③：摘要前缀漏计 → 有原始日志就自动重数校正
    const rec = logsDir ? scanLog(path.join(logsDir, `${prefix}-${name}.log`)) : null
    misc.push({
      name,
      text: rec
        ? `${name}: 摘要记 PASS=0 FAIL=0，原始日志实为 ${rec.pass}/${rec.fail}（${rec.from}）→ 按原始日志校正`
        : `${name}: 摘要记 PASS=0 FAIL=0 → 计数口径漏计，读原始日志确认`,
      corrected: rec
    })
    continue
  }

  if (df > 0) {
    const sameNameSameCount = pv.pass === c.pass && pv.fail === c.fail
    const kind = related.has(name)
      ? '① 本轮相关族 → 必须单跑复核'
      : sameNameSameCount
        ? '② 与上一轮同名同数 → 既有抖动，不必单跑'
        : '②′ 与上一轮同名但【数不同】→ 仍算新增红点，必须单跑复核（旧版工具在此误判为「不必单跑」）'
    added.push({
      name,
      delta: df,
      mustRecheck: !sameNameSameCount || related.has(name),
      kind,
      line: `${name}: 上轮 ${pv.pass}/${pv.fail} → 本轮 ${c.pass}/${c.fail}（+${df} 红点 / ${dp >= 0 ? '+' : ''}${dp} PASS）`
    })
  } else if (df < 0) {
    healed.push(`${name}: ${pv.pass}/${pv.fail} → ${c.pass}/${c.fail}（${-df} 红点自愈）`)
  } else if (dp < 0) {
    // FAIL 未增但 PASS 掉了：两种可能 —— 条件断言被 SKIP（harness 变长变短）/ 真断言缺失或套件中途挂
    const rec = logsDir ? scanLog(path.join(logsDir, `${prefix}-${name}.log`)) : null
    if (rec && rec.skip > 0) {
      lost.push({
        name,
        mustRecheck: false,
        text: `${name}: ${pv.pass}/${pv.fail} → ${c.pass}/${c.fail}（FAIL 未增但 PASS 少 ${-dp} 条；原始日志有 ${rec.skip} 条 SKIP → 条件断言跳过，非回归）`
      })
    } else {
      lost.push({
        name,
        mustRecheck: true,
        text: `${name}: ${pv.pass}/${pv.fail} → ${c.pass}/${c.fail}（FAIL 未增但 PASS 少 ${-dp} 条，无 SKIP 记录 → 断言缺失/套件中途挂，必须单跑复核）`
      })
    }
  } else if (c.fail > 0) {
    sameNoise.push(`${name}: ${pv.pass}/${pv.fail} → ${c.pass}/${c.fail}（同名同数 → 既有噪声，不必单跑）`)
  }
}

for (const name of prev.keys()) {
  if (!cur.has(name)) missing.push(name)
}

const mustRecheck = [
  ...added.filter((a) => a.mustRecheck).map((a) => a.name),
  ...lost.filter((l) => l.mustRecheck).map((l) => l.name)
]
const addedTotal = added.reduce((s, a) => s + a.delta, 0)

const lines = []
const out = (s) => { lines.push(s); console.log(s) }

out(`=== 套件数 ${cur.size}（上轮 ${prev.size}）`)
out(`=== 原始 PASS=${p} FAIL=${f}（上轮 PASS=${pPrev} FAIL=${fPrev}）`)
out(`=== 新增红点 ${added.length} 项（其中必须单跑复核 ${mustRecheck.length} 项）`)
for (const a of added) {
  out(`  - ${a.line}`)
  out(`    判读：${a.kind}`)
}
out('=== 待单跑复核清单 ' + mustRecheck.length + ' 项')
if (mustRecheck.length) {
  for (const n of mustRecheck) out(`  - ${n}`)
  out('  单跑命令示例：node C:/Temp/ecclaw-verify/<suite>-e2e.cjs')
} else {
  out('  （无）')
}
out(`=== 红点自愈 ${healed.length} 项`)
for (const x of healed) out(`  - ${x}`)
if (lost.length) {
  out(`=== PASS 减少但 FAIL 未增 ${lost.length} 项（条件断言 SKIP / 断言缺失，需看原始日志）`)
  for (const x of lost) out(`  - ${x.text}`)
}
if (sameNoise.length) {
  out(`=== 同名同数的既有噪声 ${sameNoise.length} 项（不必单跑）`)
  for (const x of sameNoise) out(`  - ${x}`)
}
if (newSuites.length) {
  out(`=== 本轮新增套件 ${newSuites.length} 项`)
  for (const x of newSuites) out(`  - ${x}`)
}
if (missing.length) {
  out(`=== 本轮缺失套件 ${missing.length} 项（上一轮有、本轮 summary 没有 → 核是否漏跑）`)
  for (const x of missing) out(`  - ${x}`)
}
if (misc.length) {
  out(`=== 计数口径漏计 ${misc.length} 项（摘要 PASS=0 且 FAIL=0 → 读原始日志确认）`)
  for (const x of misc) out(`  - ${x.text}`)
}
out(`=== 扣除「新增红点」后 PASS=${p + addedTotal} FAIL=${f - addedTotal}`)

if (jsonOut) {
  fs.writeFileSync(
    jsonOut,
    JSON.stringify(
      {
        suites: cur.size,
        prevSuites: prev.size,
        pass: p,
        fail: f,
        prevPass: pPrev,
        prevFail: fPrev,
        added: added.map((a) => ({ ...a })),
        mustRecheck,
        healed,
        lost,
        sameNoise,
        misc,
        newSuites,
        missing
      },
      null,
      2
    ) + '\n'
  )
}

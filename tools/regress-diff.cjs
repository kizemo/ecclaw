#!/usr/bin/env node
/**
 * 回归差分判读器（第一百零四阶段起固化并修正，入仓；C14 修日志名约定与 SKIP 三态口径）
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
 *   --logs=<dir>                本轮原始日志目录（给了才会自动复核「计数口径漏计」并校正）
 *   --prev-logs=<dir>           上轮原始日志目录（可选；用来校正「上轮口径漏计」那一桶的基线）
 *   --prefix=run143             本轮原始日志文件名前缀（默认从 cur-summary 文件名里取 runNN，取不到回落 gui）
 *   --json=<file>               结果额外落盘 JSON
 *
 * C14 落地的口径裁定（依据 docs/relay/stage-1-inventory.md §4）：
 *   A 套件名归一只作用「文件名匹配」：摘要键逐字不动，另派生 base（去结尾 .cjs）；
 *     日志候选序 = 前缀 × 三种形态，先前缀后形态；全不命中时扫 `*<base>.log`，
 *     恰好一个才用，多个判「歧义」绝不猜。
 *   B 每个套件的日志来源都可见：命中路径 / 未找到（附候选清单）/ 歧义；--json 增 logSources。
 *   C SKIP 三态：摘要 SKIP 字段 > 日志 SKIP 计数 > 未知。
 *     只有「SKIP 已知为 0」才允许判「断言缺失/套件中途挂」并进必须单跑复核清单；
 *     「未知」判「无法判定」，进需人工确认分档，不进必须单跑复核清单。
 *   D 漏计两桶：cur 侧 0/0 有日志按日志校正、无日志单列「日志缺失」；
 *     prev 侧 0/0 且本轮有计数单列「上轮口径漏计（基线不可信）」，不再静默消失。
 *   E 红点归属三档（相关族 / 同名同数 / 同名不同数）判据一字不改；
 *     C14 只把「已证实的条件 SKIP」与「不可判定」移出必须单跑复核清单（改准，不是放宽）。
 *   F CLI 向后兼容：--logs / --prefix / --related / --json 语义不变，老用法不报错。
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
  console.error('用法：node tools/regress-diff.cjs <prev-summary.txt> <cur-summary.txt> [--related=a,b] [--logs=dir] [--prev-logs=dir] [--prefix=runNN] [--json=out.json]')
  process.exit(2)
}
const [prevPath, curPath] = positional
const related = new Set(opt('related').split(',').map((s) => s.trim()).filter(Boolean))
const logsDir = opt('logs')
const prevLogsDir = opt('prev-logs')
const jsonOut = opt('json')

// ---- 裁定 A：前缀集合（确定顺序）与候选文件名序 --------------------------------
// ① --prefix 显式值优先；② 未给出时从 cur 摘要文件名推导 /run\d+/，取不到回落 gui（不再回落 run）；
// ③ 追加 gui、run 保底；去重后保持顺序。
// 本轮日志按 cur 摘要名推导前缀；上轮日志按 prev 摘要名推导（run190 摘要 ⇒ run190-*.log）。
const derivePrefix = (p) => (p.match(/run\d+/) || ['gui'])[0]
const buildPrefixes = (base) => {
  const out = []
  for (const p of [base, 'gui', 'run']) if (p && !out.includes(p)) out.push(p)
  return out
}
const prefixes = buildPrefixes(opt('prefix') || derivePrefix(curPath))
const prevPrefixes = buildPrefixes(derivePrefix(prevPath))

/** 摘要键原文保持不动（跨轮对拍靠逐字相同配对）；base 只用于文件名匹配 */
const baseOf = (key) => key.replace(/\.cjs$/, '')

/** 候选文件名序列：先前缀、再形态，命中即用 */
const candidateNames = (key, prefixList) => {
  const base = baseOf(key)
  const out = []
  for (const p of prefixList) {
    for (const n of [`${p}-${base}.log`, `${p}-${key}.log`, `${p}-${base}.cjs.log`]) {
      if (!out.includes(n)) out.push(n)
    }
  }
  return out
}

// ---- 裁定 B：日志来源可见 -------------------------------------------------------
const dirCache = new Map()
const readDir = (dir) => {
  if (!dir) return []
  if (dirCache.has(dir)) return dirCache.get(dir)
  let entries = []
  try { entries = fs.readdirSync(dir) } catch { entries = [] }
  dirCache.set(dir, entries)
  return entries
}

const logCache = new Map()
const resolveLogIn = (key, dir, prefixList) => {
  const cacheKey = `${dir || ''}|${prefixList.join(',')}|${key}`
  if (logCache.has(cacheKey)) return logCache.get(cacheKey)
  const rec = { name: key, path: '', found: false, candidates: [], ambiguity: null, via: '' }
  if (!dir) {
    rec.via = '未启用（未给日志目录）'
    logCache.set(cacheKey, rec)
    return rec
  }
  rec.candidates = candidateNames(key, prefixList)
  for (const c of rec.candidates) {
    const fp = path.join(dir, c)
    if (fs.existsSync(fp)) {
      rec.path = fp
      rec.found = true
      rec.via = '候选序'
      break
    }
  }
  if (!rec.found) {
    // 兜底：扫 `*<base>.log`；恰好一个才用；多个 ⇒ 歧义，显式列出，不猜。
    const base = baseOf(key).toLowerCase()
    const hits = readDir(dir)
      .filter((e) => {
        const l = e.toLowerCase()
        return l.endsWith('-' + base + '.log') || l === base + '.log'
      })
      .sort()
    if (hits.length === 1) {
      rec.path = path.join(dir, hits[0])
      rec.found = true
      rec.via = '唯一后缀兜底'
    } else if (hits.length > 1) {
      rec.ambiguity = hits
    }
  }
  logCache.set(cacheKey, rec)
  return rec
}

/** 本轮日志：--logs 目录就是本轮的日志目录（跑批器每轮覆盖同名文件） */
const resolveCurLog = (key) => resolveLogIn(key, logsDir, prefixes)

/**
 * 上轮日志：只有显式给了 --prev-logs 才是上轮证据。
 * 理由：--logs 里的日志是**本轮**的（跑批器每轮覆盖同名文件），拿它当上轮基线
 * 会把本轮的数写成上轮的数 —— 实测踩过这个坑，故此处不猜。
 */
const resolvePrevLog = (key) => {
  if (prevLogsDir) return resolveLogIn(key, prevLogsDir, prevPrefixes)
  return {
    name: key,
    path: '',
    found: false,
    candidates: [],
    ambiguity: null,
    via: '未提供 --prev-logs（上轮日志未取）'
  }
}

/** 解析 summary：每行 `name: PASS=x FAIL=y [SKIP=z]` —— SKIP 字段缺席 ≠ 0（三态） */
const parseSummary = (file) => {
  const out = new Map()
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^(\S+):\s*PASS=(\d+)\s+FAIL=(\d+)(?:\s+SKIP=(\d+))?/)
    if (m) {
      out.set(m[1], {
        pass: +m[2],
        fail: +m[3],
        skip: m[4] === undefined ? null : +m[4],
        skipKnown: m[4] !== undefined
      })
    }
  }
  return out
}

/**
 * 扫原始日志：重数 PASS/FAIL/SKIP。
 * 1) 优先用套件自带的收尾行 `... N PASS / M FAIL`（可带 `/ K SKIP`）；
 * 2) 否则取两种行首约定的较大值：'[*] PASS' 与 'PASS:'；SKIP 单独计数。
 * hasCounts=false 表示「文件在、但数不出断言」（与「文件不在」是两回事，别混为一谈）。
 */
const scanLog = (file) => {
  if (!file || !fs.existsSync(file)) return null
  let text
  try { text = fs.readFileSync(file, 'utf8') } catch { return null }
  const lines = text.split(/\r?\n/)
  let skip = 0
  for (const line of lines) {
    if (/^\s*(\[\*\]\s*)?SKIP\b/.test(line)) skip++
  }
  const tail = lines.filter((l) => l.trim()).slice(-5).join('\n')
  const m = tail.match(/(\d+)\s*PASS\s*\/\s*(\d+)\s*FAIL(?:\s*\/\s*(\d+)\s*SKIP)?/i)
  if (m) {
    return {
      pass: +m[1],
      fail: +m[2],
      skip: m[3] !== undefined ? +m[3] : skip,
      skipKnown: true,
      hasCounts: true,
      from: '收尾行'
    }
  }
  let pass = 0
  let fail = 0
  for (const line of lines) {
    if (/^\s*\[\*\]\s*PASS\b/.test(line)) pass++
    else if (/^\s*\[\*\]\s*FAIL\b/.test(line)) fail++
    else if (/^\s*PASS[:：]/.test(line)) pass++
    else if (/^\s*FAIL[:：]/.test(line)) fail++
  }
  if (pass === 0 && fail === 0) {
    return {
      pass: 0,
      fail: 0,
      skip,
      skipKnown: skip > 0,
      hasCounts: false,
      from: skip > 0 ? '仅 SKIP 行' : '无可数断言'
    }
  }
  return { pass, fail, skip, skipKnown: true, hasCounts: true, from: '行首计数' }
}

// ---- 裁定 C：SKIP 三态（摘要字段 > 日志计数 > 未知）------------------------------
const resolveSkip = (summaryRec, logRec) => {
  if (summaryRec.skipKnown) {
    const note = (logRec && logRec.hasCounts && logRec.skip !== summaryRec.skip)
      ? `口径不一致：摘要 SKIP=${summaryRec.skip}，日志 SKIP=${logRec.skip}`
      : ''
    return { state: 'known', value: summaryRec.skip, source: '摘要 SKIP 字段', note }
  }
  if (logRec && logRec.hasCounts) {
    return {
      state: 'known',
      value: logRec.skip,
      source: '原始日志',
      note: logRec.skip > 0
        ? `口径不一致：摘要未记 SKIP，日志有 ${logRec.skip} 条`
        : '摘要未记 SKIP，日志收尾行未带 SKIP'
    }
  }
  if (logRec && !logRec.hasCounts && logRec.skip > 0) {
    return {
      state: 'known',
      value: logRec.skip,
      source: '原始日志（仅 SKIP 行）',
      note: `口径不一致：摘要未记 SKIP，日志有 ${logRec.skip} 条 SKIP 行`
    }
  }
  return {
    state: 'unknown',
    value: null,
    source: '',
    note: logRec ? '日志可读但未找到计数行' : '日志缺失（未找到日志）'
  }
}

const prev = parseSummary(prevPath)
const cur = parseSummary(curPath)

const added = []          // 新增红点（FAIL 增加 → 数不同 → 必须单跑复核）
const lost = []           // PASS 减少但 FAIL 未增（条件 SKIP / 断言缺失 / 无法判定）
const healed = []         // 红点自愈（FAIL 减少）
const sameNoise = []      // 同名同数且仍有红点 → 既有噪声，不必单跑
const misc = []           // cur 侧计数口径漏计（PASS=0 且 FAIL=0）
const prevUndercount = [] // prev 侧计数口径漏计（上轮基线不可信）
const needsHuman = []     // 无法判定 / 日志缺失（不进必须单跑复核清单）
const newSuites = []
const missing = []        // 本轮缺失的套件（上一轮有、本轮 summary 里没有）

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

  // ---- 裁定 D（上轮侧）：上轮记 0/0、本轮有计数 ⇒ 上轮基线不可信，不能静默消失 ----
  if (pv.pass === 0 && pv.fail === 0 && (c.pass > 0 || c.fail > 0)) {
    const prevLog = resolvePrevLog(name)
    const prevRec = prevLog.found ? scanLog(prevLog.path) : null
    if (prevRec && prevRec.hasCounts) {
      pPrev -= pv.pass
      pPrev += prevRec.pass
      fPrev -= pv.fail
      fPrev += prevRec.fail
      prevUndercount.push({
        name,
        corrected: true,
        prev: { pass: prevRec.pass, fail: prevRec.fail },
        text: `${name}: 上轮摘要记 PASS=0 FAIL=0，上轮日志实为 ${prevRec.pass}/${prevRec.fail}（${prevRec.from} · ${prevLog.path}）→ 上轮口径漏计（基线不可信，已按上轮日志校正上轮基线）`
      })
    } else {
      prevUndercount.push({
        name,
        corrected: false,
        text: `${name}: 上轮摘要记 PASS=0 FAIL=0，本轮 ${c.pass}/${c.fail} → 上轮口径漏计（基线不可信），${prevLog.found ? '上轮日志可读但无计数行' : '上轮日志未取到（可用 --prev-logs 指定上轮日志目录）'}，需人工确认`
      })
    }
  }

  if (c.pass === 0 && c.fail === 0) {
    // 三档之③：cur 侧摘要口径漏计 → 有原始日志就自动重数校正；没有就单列日志缺失
    const lg = resolveCurLog(name)
    const rec = lg.found ? scanLog(lg.path) : null
    if (rec && rec.hasCounts) {
      misc.push({
        name,
        text: `${name}: 摘要记 PASS=0 FAIL=0，原始日志实为 ${rec.pass}/${rec.fail}（${rec.from}）→ 按原始日志校正`,
        corrected: rec
      })
    } else {
      const why = lg.found ? '日志可读但未找到计数行' : '日志缺失（未找到日志）'
      const text = `${name}: 摘要记 PASS=0 FAIL=0 → ${why}，需人工确认`
      misc.push({ name, text, corrected: null })
      needsHuman.push({ name, reason: `计数口径漏计 + ${why}`, text })
    }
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
    // FAIL 未增但 PASS 掉了：条件断言被 SKIP / 真断言缺失或套件中途挂 / 无法判定
    const lg = resolveCurLog(name)
    const rec = lg.found ? scanLog(lg.path) : null
    const info = resolveSkip(c, rec)
    if (info.state === 'known' && info.value > 0) {
      let extra = ''
      if (pv.skipKnown) {
        const curTotal = c.pass + info.value
        const prevTotal = pv.pass + pv.skip
        extra = curTotal === prevTotal
          ? `；PASS+SKIP 恒定（${curTotal}）`
          : `；PASS+SKIP 不恒定（本轮 ${curTotal} vs 上轮 ${prevTotal}）`
      }
      lost.push({
        name,
        mustRecheck: false,
        undetermined: false,
        text: `${name}: ${pv.pass}/${pv.fail} → ${c.pass}/${c.fail}（FAIL 未增但 PASS 少 ${-dp} 条；SKIP=${info.value}（来源：${info.source}）→ 条件断言跳过，非回归）${extra}${info.note ? '；' + info.note : ''}`
      })
    } else if (info.state === 'known') {
      lost.push({
        name,
        mustRecheck: true,
        undetermined: false,
        text: `${name}: ${pv.pass}/${pv.fail} → ${c.pass}/${c.fail}（FAIL 未增但 PASS 少 ${-dp} 条，SKIP 已知为 0（来源：${info.source}）→ 断言缺失/套件中途挂，必须单跑复核）`
      })
    } else {
      const text = `${name}: ${pv.pass}/${pv.fail} → ${c.pass}/${c.fail}（FAIL 未增但 PASS 少 ${-dp} 条；SKIP 口径未知（${info.note}）→ 无法判定，需人工确认，单跑复核清单不含本项）`
      lost.push({ name, mustRecheck: false, undetermined: true, text })
      needsHuman.push({ name, reason: `SKIP 口径未知（${info.note}）`, text })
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
  out(`=== PASS 减少但 FAIL 未增 ${lost.length} 项（条件断言 SKIP / 断言缺失 / 无法判定，需看原始日志）`)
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
  out(`=== 计数口径漏计 ${misc.length} 项（摘要 PASS=0 且 FAIL=0 → 有日志按日志校正，无日志单列日志缺失）`)
  for (const x of misc) out(`  - ${x.text}`)
}
if (prevUndercount.length) {
  out(`=== 上轮口径漏计（基线不可信）${prevUndercount.length} 项（上轮摘要记 0/0，本轮有计数）`)
  for (const x of prevUndercount) out(`  - ${x.text}`)
}
if (needsHuman.length) {
  out(`=== 需人工确认 ${needsHuman.length} 项（无法判定 / 日志缺失 · 单跑复核清单不含本项）`)
  for (const x of needsHuman) out(`  - ${x.name}: ${x.reason}`)
}

// ---- 裁定 B：逐套打印日志来源 ---------------------------------------------------
const allNames = []
for (const name of cur.keys()) allNames.push(name)
for (const name of prev.keys()) if (!cur.has(name)) allNames.push(name)
out(`=== 日志来源 ${allNames.length} 项（前缀候选序：${prefixes.join(' → ')}）`)
if (!logsDir) {
  out('  （未给 --logs，本轮不做日志解析）')
} else {
  for (const name of allNames) {
    const lg = resolveCurLog(name)
    if (lg.found) {
      out(`  - ${name}: ${lg.path}（命中方式：${lg.via}）`)
    } else if (lg.ambiguity) {
      out(`  - ${name}: 日志来源：歧义（候选文件：${lg.ambiguity.join(', ')} · 未猜测）`)
    } else {
      out(`  - ${name}: 日志来源：未找到（候选全不命中：${lg.candidates.join(', ')}）`)
    }
  }
}

out(`=== 扣除「新增红点」后 PASS=${p + addedTotal} FAIL=${f - addedTotal}`)

if (jsonOut) {
  const logSources = allNames.map((name) => {
    const lg = resolveCurLog(name)
    return {
      name,
      path: lg.path,
      found: lg.found,
      via: lg.via,
      candidates: lg.candidates,
      ambiguity: lg.ambiguity
    }
  })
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
        prefixes,
        prevPrefixes,
        prevLogsDir: prevLogsDir || '',
        added: added.map((a) => ({ ...a })),
        mustRecheck,
        healed,
        lost,
        sameNoise,
        misc,
        prevUndercount,
        needsHuman,
        newSuites,
        missing,
        logSources
      },
      null,
      2
    ) + '\n'
  )
}

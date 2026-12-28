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
 *   --scope=<file>              本轮范围文件（跑批器落的 gui-run-scope.json）；
 *                                不给且给了 --logs 时自动探测 <logsDir>/gui-run-scope.json
 *
 * C16 落地的口径裁定（依据 docs/relay/stage-1-inventory.md §2/§3）：
 *   G 同轮校验三道（确定性数据：目录身份 / 文件名集合 / 日志收尾行，**不用 mtime 启发式**）：
 *     ① --logs 与 --prev-logs 解析到同一绝对目录 ⇒ 硬提示，并**拒绝**用该目录校正上轮基线；
 *     ② --logs 目录内存在本轮 summary 没有的 gui-*.log ⇒ 报「跨轮残留」数量 + 样例（只提示）；
 *     ③ 逐套比对摘要 PASS/FAIL 与该套日志**最后一行**收尾行 ⇒ 不一致 ⇒ 提示「疑似拿了别的轮的日志」。
 *   H 定向重跑模式：跑批器把本轮意图落成 gui-run-scope.json（round_id/started_at/finished_at/
 *     picked/only/selected/ran）；本工具在「scope.ran 集合 == 本轮摘要套件集合且非空」时采用它，
 *     否则判 scope 过期 → 提示 + 回落全量口径。定向轮里「上一轮有、本轮没有」分成两桶：
 *     计划外的 ⇒ 「本轮未跑（定向重跑范围外）」只报数 + 样例；计划内（scope.selected）的 ⇒ 「计划内漏跑」逐项报。
 *     全量轮里「缺失」的口径与逐项列法**逐字不变**。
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
 * C25 落地的口径裁定（依据 docs/relay/stage-1-inventory.md §4/§5，只补不松）：
 *   G scope 入口来源显式化：source = explicit | probed | empty | none。
 *     「没给 --scope」与「给了空的 --scope=」在取值层同形（都是 ''），故按 **flag 是否出现**区分：
 *       explicit = 显式给了非空路径；empty = 显式给了空值；none = 压根没给；probed = 自动探测命中。
 *   H 显式空值（--scope= 空）⇒ **不做自动探测** + 明确提示「[scope 为空]」：
 *     此前会把日志目录里**别的轮**的 scope 静默套到本轮（目标句点名的「静默忽略」）。
 *   I 合法 JSON 但顶层非对象（null/false/0/""/[]/123/"x"）⇒ 新增「[scope 不是对象]」提示：
 *     此前 falsy 类**一条提示都不打**、truthy 类被错误归因为「[scope 过期]」。
 *   J 相对路径口径**写死并可见**：一律按 process.cwd() 解析（= Node 默认语义，**不改解析行为、
 *     不拒绝相对路径**）；path 保留用户原值，resolved 给出 cwd 解析结果，relative 标出相对性。
 *   K 只补可见性、不改判定：所有负例仍 scopeUsable=false ⇒ 仍回落全量口径、退出码仍 0；
 *     scopeMatchesCur / scopeUsable / isTargetedRound / missingPlanned / missingOutside 一字未改。
 *   L 既有输出向后兼容：无 --scope 的老用法与自动探测路径 stdout **逐字不变**；
 *     「[scope 读不出] …」/「[scope 过期] …」两句文案逐字未动，只在其前面新增分支。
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
  console.error('用法：node tools/regress-diff.cjs <prev-summary.txt> <cur-summary.txt> [--related=a,b] [--logs=dir] [--prev-logs=dir] [--prefix=runNN] [--json=out.json] [--scope=gui-run-scope.json]')
  process.exit(2)
}
const [prevPath, curPath] = positional
const related = new Set(opt('related').split(',').map((s) => s.trim()).filter(Boolean))
const logsDir = opt('logs')
const prevLogsDir = opt('prev-logs')
const jsonOut = opt('json')

// ---- 裁定 F4：定向重跑模式（scope 文件）----------------------------------------
// scope = 跑批器落的「本轮意图」（gui-run-scope.json）：只有跑批器知道本轮是全量还是
// 定向重跑。未显式给 --scope 时，若给了 --logs 就自动探测 <logsDir>/gui-run-scope.json。
const scopeOpt = opt('scope')
// C25：判定「--scope= 是否**出现过**」（不是取值是否为空）——
// 「没给」与「给了空的 --scope=」在取值层同形（都是 ''），必须靠 flag 是否出现来区分。
const scopeFlagGiven = argv.some((a) => a.startsWith('--scope='))
let scopePath = scopeOpt
let scopeProbed = false
// 入口来源：explicit=显式给了非空 --scope=；empty=显式给了空的 --scope=；
//            none=压根没给；probed=压根没给但从 --logs 目录自动探测命中。
let scopeSource = scopeFlagGiven ? (scopeOpt === '' ? 'empty' : 'explicit') : 'none'
if (scopeSource === 'none' && logsDir) {
  const cand = path.join(logsDir, 'gui-run-scope.json')
  if (fs.existsSync(cand)) {
    scopePath = cand
    scopeProbed = true
    scopeSource = 'probed'
  }
}
let scope = null
let scopeReadError = ''
if (scopePath) {
  try {
    scope = JSON.parse(fs.readFileSync(scopePath, 'utf8'))
  } catch (e) {
    scopeReadError = e && e.message ? String(e.message) : String(e)
  }
}

// C25：顶层对象性校验 —— 合法 JSON 但顶层不是对象（null / false / 0 / "" / [] / 123 / "x"）
// ⇒ 不采用，且归因不再是「过期」。
// ⚠ **判定函数一字不改**：非对象天然满足 scopeUsable=false（scopeRan 取不到 ⇒ ran 为空 ⇒ 不匹配），
//    本处只补「可见性 + 归因」，不改任何判定结果。
const scopeAttempted = !!scopePath
const scopeIsObject =
  scopeAttempted && !scopeReadError && scope !== null && typeof scope === 'object' && !Array.isArray(scope)
const scopeNotObject = scopeAttempted && !scopeReadError && !scopeIsObject
/** JSON 顶层类型名（供提示文案用） */
const jsonTypeName = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v)
// C25：解析口径**可见化**（语义不变）：相对路径一律按 process.cwd() 解析（= Node 默认语义），
//      显式相对路径不被改写成绝对路径（path 保留用户原值），resolved 给出 cwd 解析结果。
const scopeRelative = !!scopePath && !path.isAbsolute(scopePath)
const scopeResolved = scopePath ? path.resolve(scopePath) : ''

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

/**
 * 解析 summary —— 与登记工具共用 tools/lib/gui-summary.cjs 的**唯一实现**（E82 口径合并）。
 *
 * 口径（对着真 summary 校准，证据 C:/Temp/ecclaw-verify/e82/parser-divergence.json）：
 *   套件行 = `名称: PASS=x FAIL=y [SKIP=z]`，尾部可能带额外字段；
 *   `PASS` / `FAIL` **必须**都解得出，缺任一 ⇒ 不成套件（登记工具据此拒登记这一轮）；
 *   `SKIP` 字段缺席 ⇒ **三态**（`skip = null` / `skipKnown = false`），**不等于 0**；
 *   `=== ... ===` 统计行不计入套件数。
 *
 * ⚠ 与旧版窄正则（`^(\S+):\s*PASS=(\d+)\s+FAIL=(\d+)`）的差别：旧版会**整行漏掉**
 *   前导空格 / 名称含空格 / PASS-FAIL 顺序颠倒 / 带 class=RC_FAIL= 的行
 *   ⇒ 与登记工具口径不一致（同一份 summary 两边解出的套件集合不同）。
 *   真实语料（E81 全量 122 套）两者逐字一致；变体形态上以本实现为准（更严，不漏套件/漏红点）。
 */
const { summarize } = require('./lib/gui-summary.cjs')

/** 解析一份 summary 文件 → 汇总对象（suites / byName / missingCounts …） */
const parseSummaryFull = (file) => summarize(fs.readFileSync(file, 'utf8'))

/** 解析一份 summary 文件 → Map（套件名 ⇒ { pass, fail, skip, skipKnown }），差分口径 */
const parseSummary = (file) => parseSummaryFull(file).byName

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

/**
 * 只读日志**最后一行非空行**的收尾行计数（C16 · C14-F1 校验③）。
 *
 * 为什么不用 scanLog：scanLog 在最后 5 行窗口里取**第一个**匹配的 `N PASS / M FAIL`，
 * 套件自己打印的旧合计行可能排在跑批器追加的收尾行前面 ⇒ 读到别的数 ⇒ 假不一致。
 * 这里只看最后一行，跑批器追加的收尾行恒在最后 ⇒ 口径确定。
 */
const scanLogTailLine = (file) => {
  if (!file || !fs.existsSync(file)) return null
  let text
  try { text = fs.readFileSync(file, 'utf8') } catch { return null }
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  if (!lines.length) return null
  const last = lines[lines.length - 1]
  const m = last.match(/(\d+)\s*PASS\s*\/\s*(\d+)\s*FAIL(?:\s*\/\s*(\d+)\s*SKIP)?/i)
  if (!m) return null
  return { pass: +m[1], fail: +m[2], line: last.trim() }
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

const prevSummary = parseSummaryFull(prevPath)
const curSummary = parseSummaryFull(curPath)
const prev = prevSummary.byName
const cur = curSummary.byName

// ---- 裁定 C14-F1 校验①：--logs 与 --prev-logs 是否同一目录 -------------------------
// 同目录 ⇒ 上轮日志必被本轮覆盖（上轮"日志"就是本轮日志）⇒ 上轮基线不可信。
// 只在**两个参数都给了**且解析到同一绝对目录时触发 ⇒ 不误伤「只给 --logs」的正常用法。
const sameLogsDir = (() => {
  if (!logsDir || !prevLogsDir) return false
  try {
    return path.resolve(logsDir).toLowerCase() === path.resolve(prevLogsDir).toLowerCase()
  } catch {
    return false
  }
})()

// ---- 裁定 C14-F1 校验②：日志目录里的跨轮残留 --------------------------------------
// 跑批器每轮覆盖同名 gui-<base>.log，但多轮产物常同处一个目录 ⇒ 目录里可能留着
// 本轮 summary 根本没有的套件日志（别的轮的）。只提示，不改判定。
const curBases = new Set([...cur.keys()].map((k) => baseOf(k).toLowerCase()))
const leftoverLogs = (() => {
  if (!logsDir) return []
  const out = []
  for (const e of readDir(logsDir)) {
    const m = /^gui-(.+)\.log$/i.exec(e)
    if (!m) continue
    let b = m[1]
    if (b.toLowerCase().endsWith('.cjs')) b = b.slice(0, -4)
    if (curBases.has(b.toLowerCase())) continue
    out.push(b)
  }
  return out.sort()
})()

// ---- 裁定 C14-F1 校验③：摘要口径 × 日志收尾行 ------------------------------------
// 逐套比对摘要的 PASS/FAIL 与该套日志**最后一行**的收尾行计数；不一致 ⇒ 该日志
// 很可能属于别的轮（两轮跑同一批套件时文件名集合相同，靠集合差发现不了）。
const logSummaryMismatch = []
for (const [name, c] of cur) {
  const lg = resolveCurLog(name)
  if (!lg.found) continue
  const rec = scanLogTailLine(lg.path)
  if (!rec) continue
  if (rec.pass !== c.pass || rec.fail !== c.fail) {
    logSummaryMismatch.push({
      name,
      summary: { pass: c.pass, fail: c.fail },
      log: { pass: rec.pass, fail: rec.fail },
      path: lg.path
    })
  }
}

// ---- 裁定 F4（续）：scope 适用性判定 ----------------------------------------------
// 只在「scope.ran 集合与本轮摘要套件集合逐字相等且非空」时才采用 —— 否则 scope 可能
// 是上一轮留下的旧文件，采用了就把别的轮的意图套到这轮。
const curSuiteSet = new Set(cur.keys())
const scopeRan = scope && Array.isArray(scope.ran) ? scope.ran : []
const scopeRanSet = new Set(scopeRan)
const scopeMatchesCur =
  scopeRan.length > 0 &&
  scopeRan.length === curSuiteSet.size &&
  [...scopeRanSet].every((n) => curSuiteSet.has(n))
const scopeUsable = !!scope && !scopeReadError && scopeMatchesCur
const scopePicked = scope && Array.isArray(scope.picked) ? scope.picked : []
const scopeOnly = scope && typeof scope.only === 'string' ? scope.only : ''
const isTargetedRound = scopeUsable && (scopePicked.length > 0 || scopeOnly !== '')
// C25：回落原因枚举 —— 让「读不出 / 非对象 / 过期 / 空值 / 没给」在 --json 上**可机读区分**
// （此前只有 usable=false，三种回落原因同形，负例钉不成断言）。
const scopeReason = scopeUsable
  ? 'usable'
  : scopeSource === 'empty'
    ? 'empty'
    : scopeReadError
      ? 'unreadable'
      : scopeNotObject
        ? 'not-object'
        : scopeAttempted
          ? 'stale'
          : 'none'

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
    if (sameLogsDir) {
      // C14-F1 校验①：同目录 ⇒ 那份「上轮日志」就是本轮日志，用它校正上轮基线
      // 等于把本轮的数写成上轮的数（stage 1 探针 B1 实测：prevPass 0 → 9）。
      // ⇒ 拒绝校正，标为需人工确认。
      prevUndercount.push({
        name,
        corrected: false,
        text: `${name}: 上轮摘要记 PASS=0 FAIL=0，本轮 ${c.pass}/${c.fail} → 上轮口径漏计（基线不可信）；--logs 与 --prev-logs 指向同一目录（${logsDir}）⇒ 上轮日志必被本轮覆盖，已拒绝用该目录校正上轮基线，需人工确认`
      })
    } else if (prevRec && prevRec.hasCounts) {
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

// ---- 裁定 F4（续）：定向重跑口径拆分 ----------------------------------------------
//   missingPlanned = scope.selected 里有、但本轮 summary 没有 ⇒ **真漏跑**，逐项报
//   missingOutside = prev 有、cur 没有、且不在本轮计划内 ⇒ 定向重跑范围外 ⇒ 只报数 + 样例
const scopeSelected = scopeUsable && scope && Array.isArray(scope.selected) ? scope.selected : []
const missingPlanned = isTargetedRound ? scopeSelected.filter((n) => !curSuiteSet.has(n)) : []
const missingOutside = isTargetedRound ? missing.filter((n) => !missingPlanned.includes(n)) : []

const mustRecheck = [
  ...added.filter((a) => a.mustRecheck).map((a) => a.name),
  ...lost.filter((l) => l.mustRecheck).map((l) => l.name)
]
const addedTotal = added.reduce((s, a) => s + a.delta, 0)

const lines = []
const out = (s) => { lines.push(s); console.log(s) }

out(`=== 套件数 ${cur.size}（上轮 ${prev.size}）`)
out(`=== 原始 PASS=${p} FAIL=${f}（上轮 PASS=${pPrev} FAIL=${fPrev}）`)

// ---- 裁定 C14-F1 三道同轮校验 + 裁定 F4 scope 时效（只提示，不改判定）-------------
{
  const warn = []
  if (sameLogsDir) {
    warn.push(`[同目录] --logs 与 --prev-logs 指向同一目录（${logsDir}）⇒ 上轮日志必被本轮覆盖，上轮基线不可信；已拒绝用该目录校正上轮基线`)
  }
  if (leftoverLogs.length) {
    const samples = leftoverLogs.slice(0, 8).join(', ')
    warn.push(`[跨轮残留] --logs 目录内有 ${leftoverLogs.length} 个本轮 summary 没有的 gui-*.log（跨轮残留 / 用错目录嫌疑）：${samples}${leftoverLogs.length > 8 ? ' …' : ''}`)
  }
  for (const m of logSummaryMismatch) {
    warn.push(`[口径不一致] ${m.name}：摘要 ${m.summary.pass}/${m.summary.fail} 与日志收尾行 ${m.log.pass}/${m.log.fail} 不一致（疑似拿了别的轮的日志 · ${m.path}）`)
  }
  if (scopeSource === 'empty') {
    // C25 新增分支：显式给了空的 --scope= ⇒ 不采用任何 scope，**也不自动探测**
    // （否则会把日志目录里别的轮的 scope 静默套到本轮 —— 目标句点名的「静默忽略」）。
    warn.push(`[scope 为空] --scope= 给了空值 ⇒ 不采用任何 scope（也不自动探测日志目录里的 gui-run-scope.json），回落到全量口径`)
  } else if (scopeReadError) {
    warn.push(`[scope 读不出] ${scopePath}：${scopeReadError} ⇒ 不采用，回落到全量口径`)
  } else if (scopeNotObject) {
    // C25 新增分支：合法 JSON 但顶层不是对象 ⇒ 归因从「过期」改准为「不是对象」。
    warn.push(`[scope 不是对象] ${scopePath}：顶层不是 JSON 对象（读到 ${jsonTypeName(scope)}），取不到 ran/picked/selected 字段 ⇒ 不采用，回落到全量口径`)
  } else if (scope && !scopeMatchesCur) {
    warn.push(`[scope 过期] ${scopePath} 的 ran 集合与本轮摘要对不上（scope 可能是旧轮的）⇒ 不采用，回落到全量口径`)
  }
  const missingCountRows = [...new Set([...(curSummary.missingCounts || []), ...(prevSummary.missingCounts || [])])]
  if (missingCountRows.length) {
    warn.push(`[摘要缺计数] 上轮/本轮摘要里共 ${missingCountRows.length} 个行名像套件行但解不出 PASS/FAIL（${missingCountRows.slice(0, 8).join(', ')}${missingCountRows.length > 8 ? ' …' : ''}）⇒ 登记工具会拒登记这一轮；这些行在差分口径下不算套件`)
  }
  if (warn.length) {
    out(`=== 同轮校验 ${warn.length} 项提示（目录身份 / 跨轮残留 / 摘要×日志口径 / scope 时效 · 只提示，不改判定）`)
    for (const w of warn) out(`  - ${w}`)
  }
  if (scopeUsable) {
    // C25：显式入口加「（显式指定）」标记（相对路径再加口径说明），
    // 让「显式路径」与「自动探测」两条入口在 stdout 上也可区分。
    // ⚠ **探测分支的输出串逐字不动**（仍是「（自动探测）」）。
    const scopeTag = scopeProbed
      ? '（自动探测）'
      : scopeRelative
        ? '（显式指定·相对路径按当前工作目录解析）'
        : '（显式指定）'
    out(`=== 本轮范围（scope）· ${isTargetedRound ? '定向重跑' : '全量'} · ${scopePath}${scopeTag}`)
    out(`  - picked=${JSON.stringify(scopePicked)} only=${JSON.stringify(scopeOnly)} selected=${scopeSelected.length} ran=${scopeRan.length}`)
  }
}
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
  if (isTargetedRound) {
    // 定向重跑轮：范围外的缺失是**必然噪声**（上轮 107 套 vs 本轮 8 套）⇒ 只报数 + 样例
    out(`=== 本轮未跑（定向重跑范围外）${missingOutside.length} 项（上一轮有、本轮 summary 没有；本轮是定向重跑，范围外不等于漏跑）`)
    for (const x of missingOutside.slice(0, 10)) out(`  - ${x}`)
    if (missingOutside.length > 10) out(`  ... 其余 ${missingOutside.length - 10} 项见 --json（missing 字段）`)
  } else {
    out(`=== 本轮缺失套件 ${missing.length} 项（上一轮有、本轮 summary 没有 → 核是否漏跑）`)
    for (const x of missing) out(`  - ${x}`)
  }
}
if (isTargetedRound && missingPlanned.length) {
  out(`=== 计划内漏跑 ${missingPlanned.length} 项（本轮计划要跑、summary 里没有 → 真漏跑）`)
  for (const x of missingPlanned) out(`  - ${x}`)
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
        missingPlanned,
        missingOutside,
        scope: {
          path: scopePath || '',
          probed: scopeProbed,
          usable: scopeUsable,
          matchedCur: scopeMatchesCur,
          targeted: isTargetedRound,
          picked: scopePicked,
          only: scopeOnly,
          selected: scopeSelected,
          ran: scopeRan,
          // —— C25 新增（既有 9 字段一字未改、语义未变）——
          source: scopeSource,        // explicit | probed | empty | none（入口来源，正向标记）
          resolved: scopeResolved,    // path.resolve 后的绝对路径；无 scope 时为 ''
          relative: scopeRelative,    // scopePath 是否为相对路径（相对路径按 process.cwd() 解析）
          reason: scopeReason,        // usable | empty | unreadable | not-object | stale | none
          readError: scopeReadError   // 读出错时的原始消息；无错 = ''
        },
        sameLogsDir,
        leftoverLogs,
        logSummaryMismatch,
        logSources
      },
      null,
      2
    ) + '\n'
  )
}

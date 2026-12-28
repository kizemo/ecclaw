#!/usr/bin/env node
/**
 * L1 全量实跑登记工具（E79 新增 · 只追加 · 显式调用 · 零依赖 · 不起 Electron）
 *
 * 用途：把「一次 L1 全量实跑」写进登记表 `docs/relay/l1-full-runs.json`，
 *       让 `tools/l1-stage-count.cjs` 的基线不会因为「忘了追加」而停在旧值
 *       （E78 交付的判定探针以登记表为基线，登记缺失 ⇒ 基线偏旧 ⇒ 计数偏大 ⇒ 偏保守）。
 *
 * 用法：
 *   node tools/l1-record-run.cjs --summary=<跑批 summary.txt> --stage=<E 号> --stage-ordinal=<阶段序> [选项]
 *   --repo=<dir>          仓库根（默认取本脚本上级目录）
 *   --registry=<file>     登记表（默认 `<repo>/docs/relay/l1-full-runs.json`）
 *   --scope=<file>        本轮 `gui-run-scope.json`（给了就校验「是不是全量轮」）
 *   --date=YYYY-MM-DD     登记日期（默认今天）
 *   --allow-targeted      允许登记定向轮（默认拒绝：定向轮不是 L1 全量）
 *   --allow-mismatch      允许 scope 的 ran 套件数与 summary 不一致
 *   --dry-run             只打印将写入的内容，不落盘
 *   --json=<file>         结果额外落盘 JSON
 *
 * 硬规则：
 *   · **只追加** —— 历史条目逐字不改；新条目只能追加到数组末尾。
 *   · **必须递增** —— `stage_ordinal` 必须大于现有最大阶段序，否则拒绝（防重复登记 / 防乱序）。
 *   · **不做自动登记** —— 本工具只在被**显式调用**时写文件；跑批器不会自动调用它。
 *   · **原子写** —— 先写临时文件再替换，避免半写状态。
 *
 * 退出码：0 = 登记成功（或 --dry-run 通过校验）/ 1 = 校验不过或写盘失败（不写盘）。
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')

/** 统计行前缀（`=== ZERO: ... ===` 之类），不当套件行解析（E77 坑 #1） */
const STAT_LINE_RE = /^\s*===/

/**
 * 解析跑批 summary → { suites, pass, fail, skip, redSuites, missingSkip, missingCounts, lines }
 * 口径（对着真 summary 校准，见 E79 证据路径）：
 *   套件行 = `名称: PASS=x FAIL=y SKIP=z`，尾部可能带额外字段（如 `phases=p1,p2,p3`）；
 *   `PASS` / `FAIL` **必须**能解出，缺任一 ⇒ 拒绝登记（计数不可信）；
 *   `SKIP` 可缺（历史 summary 有变体），缺则按 0 计并记 `missingSkip`；
 *   `=== ... ===` 统计行不计入套件数。
 */
function parseSummary (text) {
  const lines = String(text || '').split(/\r\n|\n/)
  let suites = 0
  let pass = 0
  let fail = 0
  let skip = 0
  let redSuites = 0
  let missingSkip = 0
  const missingCounts = []
  const suiteNames = []
  for (const raw of lines) {
    const line = raw.trim()
    if (!line || STAT_LINE_RE.test(line)) continue
    const m = line.match(/^([^:]+):\s*(.*)$/)
    if (!m) continue
    const body = m[2]
    if (!/PASS=|FAIL=|class=|RC_FAIL=/.test(body)) continue
    const name = m[1].trim()
    const pM = body.match(/\bPASS=(\d+)/)
    const fM = body.match(/\bFAIL=(\d+)/)
    const sM = body.match(/\bSKIP=(\d+)/)
    const classM = body.match(/\bclass=(\S+)/)
    if (!pM || !fM) {
      missingCounts.push(name)
      continue
    }
    suites++
    suiteNames.push(name)
    pass += Number(pM[1])
    fail += Number(fM[1])
    if (sM) skip += Number(sM[1])
    else missingSkip++
    const isRed = Number(fM[1]) > 0 || (classM && /TRUE_RED|FAIL/i.test(classM[1]))
    if (isRed) redSuites++
  }
  return { suites, pass, fail, skip, redSuites, missingSkip, missingCounts, suiteNames }
}

/** 解析 gui-run-scope.json → { picked, only, selected, ran } */
function parseScope (text) {
  const data = JSON.parse(String(text || ''))
  const arr = (v) => (Array.isArray(v) ? v.length : 0)
  return {
    picked: arr(data.picked),
    only: typeof data.only === 'string' ? data.only : '',
    selected: arr(data.selected),
    ran: arr(data.ran),
    raw: data
  }
}

/**
 * 登记前的全量性校验 → { ok, reasons[], notes[] }
 * @param {object} p
 * @param {object} p.summary  parseSummary 的结果
 * @param {object|null} p.scope parseScope 的结果（null = 未提供）
 */
function validateRound ({ summary, scope, allowTargeted, allowMismatch }) {
  const reasons = []
  const notes = []
  if (!summary.suites) reasons.push('summary 里解不出任何套件行')
  if (summary.missingCounts.length) {
    reasons.push(`${summary.missingCounts.length} 套缺 PASS/FAIL 计数（${summary.missingCounts.slice(0, 3).join(', ')}）`)
  }
  if (summary.missingSkip) notes.push(`${summary.missingSkip} 套未给 SKIP 字段（按 0 计）`)
  if (summary.redSuites) notes.push(`本轮有红套件 ${summary.redSuites} 套（登记仍照实写，判读以差分器为准）`)
  if (scope) {
    if ((scope.picked > 0 || scope.only !== '') && !allowTargeted) {
      reasons.push(`这是定向轮（picked=${scope.picked} only='${scope.only}'），不是 L1 全量`)
    }
    if (scope.selected !== scope.ran) {
      reasons.push(`scope 里 selected=${scope.selected} 与 ran=${scope.ran} 不一致（该轮没跑全）`)
    } else if (scope.ran !== summary.suites && !allowMismatch) {
      reasons.push(`scope 的 ran=${scope.ran} 与 summary 的 ${summary.suites} 套不一致`)
    }
    if (scope.picked === 0 && scope.only === '' && scope.selected === scope.ran) {
      notes.push(`scope 判定为全量轮（selected=${scope.selected} ran=${scope.ran}）`)
    }
  } else {
    notes.push('未提供 --scope，未能验证是否全量轮（请自行确认）')
  }
  return { ok: reasons.length === 0, reasons, notes }
}

/**
 * 追加一条登记（纯函数；不改历史条目）→ 新登记表对象
 * @throws 当 stage_ordinal 不是正整数，或不大于现有最大阶段序
 */
function appendRun (registry, run) {
  if (!registry || typeof registry !== 'object' || !Array.isArray(registry.runs)) {
    throw new Error('登记表结构不对（缺 runs 数组）')
  }
  if (!Number.isInteger(run.stage_ordinal) || run.stage_ordinal <= 0) {
    throw new Error(`stage_ordinal 必须是正整数（实得 ${run.stage_ordinal}）`)
  }
  if (typeof run.stage !== 'string' || !run.stage.trim()) {
    throw new Error('stage 必须是非空字符串')
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(run.date)) {
    throw new Error(`date 必须是 YYYY-MM-DD（实得 ${run.date}）`)
  }
  const maxExisting = registry.runs.reduce((m, r) => (Number.isInteger(r.stage_ordinal) && r.stage_ordinal > m ? r.stage_ordinal : m), 0)
  if (run.stage_ordinal <= maxExisting) {
    throw new Error(`stage_ordinal 必须大于现有最大阶段序 ${maxExisting}（实得 ${run.stage_ordinal}）—— 登记表只追加、不覆盖`)
  }
  if (registry.runs.some((r) => r.stage === run.stage)) {
    throw new Error(`stage「${run.stage}」已在登记表里 —— 拒绝重复登记`)
  }
  const next = {
    schema: registry.schema || 'ecclaw/l1-full-runs@1',
    note: registry.note || 'L1 全量实跑登记表（只追加，不改历史行）',
    runs: registry.runs.concat([{
      stage: run.stage.trim(),
      stage_ordinal: run.stage_ordinal,
      date: run.date,
      suites: run.suites,
      pass: run.pass,
      fail: run.fail,
      skip: run.skip,
      summary: run.summary || ''
    }])
  }
  return next
}

/** 原子写：先写临时文件再替换 */
function writeAtomic (file, text) {
  const tmp = `${file}.tmp`
  fs.writeFileSync(tmp, text, 'utf8')
  fs.renameSync(tmp, file)
}

function parseArgs (argv) {
  const opt = (name) => {
    const hit = argv.find((a) => a.startsWith(`--${name}=`))
    return hit ? hit.slice(name.length + 3) : null
  }
  const flag = (name) => argv.includes(`--${name}`)
  return {
    summary: opt('summary'),
    repo: opt('repo'),
    registry: opt('registry'),
    scope: opt('scope'),
    stage: opt('stage'),
    stageOrdinal: opt('stage-ordinal'),
    date: opt('date'),
    json: opt('json'),
    dryRun: flag('dry-run'),
    allowTargeted: flag('allow-targeted'),
    allowMismatch: flag('allow-mismatch')
  }
}

function main (argv) {
  const args = parseArgs(argv)
  const repo = path.resolve(args.repo || path.join(__dirname, '..'))
  const registryPath = path.resolve(args.registry || path.join(repo, 'docs', 'relay', 'l1-full-runs.json'))
  const problems = []
  if (!args.summary) problems.push('缺 --summary=<跑批 summary.txt>')
  if (!args.stage) problems.push('缺 --stage=<E 号>')
  if (!args.stageOrdinal) problems.push('缺 --stage-ordinal=<阶段序>')
  if (problems.length) {
    console.error(`参数不完整：${problems.join('；')}`)
    process.exitCode = 1
    return
  }
  const stageOrdinal = Number(args.stageOrdinal)
  if (!Number.isInteger(stageOrdinal) || stageOrdinal <= 0) {
    console.error(`--stage-ordinal 必须是正整数（实得 ${args.stageOrdinal}）`)
    process.exitCode = 1
    return
  }
  const summaryPath = path.resolve(args.summary)
  if (!fs.existsSync(summaryPath)) {
    console.error(`读不到 summary：${summaryPath}`)
    process.exitCode = 1
    return
  }
  const summary = parseSummary(fs.readFileSync(summaryPath, 'utf8'))
  let scope = null
  if (args.scope) {
    const scopePath = path.resolve(args.scope)
    if (!fs.existsSync(scopePath)) {
      console.error(`读不到 scope：${scopePath}`)
      process.exitCode = 1
      return
    }
    try {
      scope = parseScope(fs.readFileSync(scopePath, 'utf8'))
    } catch (err) {
      console.error(`scope 不是合法 JSON：${scopePath}（${err.message}）`)
      process.exitCode = 1
      return
    }
  }
  const verdict = validateRound({ summary, scope, allowTargeted: args.allowTargeted, allowMismatch: args.allowMismatch })
  const date = args.date || new Date().toISOString().slice(0, 10)
  const run = {
    stage: args.stage,
    stage_ordinal: stageOrdinal,
    date,
    suites: summary.suites,
    pass: summary.pass,
    fail: summary.fail,
    skip: summary.skip,
    summary: summaryPath.replace(/\\/g, '/')
  }
  console.log('L1 全量实跑登记（只追加 · 显式调用）')
  console.log(`  summary        ：${summaryPath}`)
  console.log(`  解析结果        ：${summary.suites} 套 · PASS ${summary.pass} / FAIL ${summary.fail} / SKIP ${summary.skip} · 有红套件 ${summary.redSuites}`)
  if (scope) console.log(`  scope          ：picked=${scope.picked} only='${scope.only}' selected=${scope.selected} ran=${scope.ran}`)
  for (const n of verdict.notes) console.log(`  备注            ：${n}`)
  for (const r of verdict.reasons) console.log(`  拒绝原因        ：${r}`)
  if (!verdict.ok) {
    console.error('校验未过 —— 未写任何文件。')
    process.exitCode = 1
    return
  }
  let registry
  try {
    registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'))
  } catch (err) {
    console.error(`读不到登记表或不是合法 JSON：${registryPath}（${err.message}）`)
    process.exitCode = 1
    return
  }
  let next
  try {
    next = appendRun(registry, run)
  } catch (err) {
    console.error(`拒绝登记：${err.message}`)
    process.exitCode = 1
    return
  }
  if (args.dryRun) {
    console.log(`  --dry-run       ：校验通过，不落盘。将追加：${JSON.stringify(next.runs[next.runs.length - 1])}`)
  } else {
    writeAtomic(registryPath, JSON.stringify(next, null, 2) + '\n')
    console.log(`  已追加          ：${registryPath}`)
    console.log(`  新条目          ：${JSON.stringify(next.runs[next.runs.length - 1])}`)
    console.log(`  现有条目数      ：${next.runs.length}`)
  }
  if (args.json) {
    fs.writeFileSync(path.resolve(args.json), JSON.stringify({
      tool: 'l1-record-run',
      recorded: !args.dryRun,
      run,
      summary: { suites: summary.suites, pass: summary.pass, fail: summary.fail, skip: summary.skip, redSuites: summary.redSuites },
      scope: scope ? { picked: scope.picked, only: scope.only, selected: scope.selected, ran: scope.ran } : null,
      notes: verdict.notes,
      reasons: verdict.reasons,
      registry: registryPath
    }, null, 2) + '\n', 'utf8')
    console.log(`  JSON 落盘       ：${path.resolve(args.json)}`)
  }
}

module.exports = {
  STAT_LINE_RE,
  parseSummary,
  parseScope,
  validateRound,
  appendRun,
  writeAtomic,
  parseArgs
}

if (require.main === module) {
  main(process.argv.slice(2))
}

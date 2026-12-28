#!/usr/bin/env node
/**
 * L1 全量触发判定探针（E78 新增 · 只读 · 零依赖 · 不起 Electron）
 *
 * 用途：把 `AGENTS.md` 行 15 的两条 L1 全量触发条件做成**机器判定**，替掉人工数阶段：
 *   条件① 改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`
 *   条件② 自上一次 L1 全量实跑起，累计 5 阶段未跑过全量
 *
 * 背景（E77 查实的隐患）：E32–E76 各阶段台账里的「零源码改动 ⇒ 未达 L1 触发条件」**只核了条件①**、
 *   漏核条件② ⇒ 连续 45 个阶段没跑全量（E77 已按条件②补跑并勘误）。本探针防的就是
 *   「下一次又靠人工数阶段、又错记归因」。
 *
 * 计数口径（唯一真源 = `docs/relay/l1-full-runs.json` + `task.md` 阶段台账）：
 *   · 一个阶段 = `task.md` 里一个「## 第N阶段」小节（**按阶段序**，不按 E 批次号 —— E 号只在 E20 之后连续）。
 *   · 上次 L1 全量实跑所在的阶段**本身不计入**（它跑了全量）；其后每个阶段计 1。
 *   · 当前在飞阶段（尚未写入 task.md）计 1，可用 `--stage` / `--stage-ordinal` 指定。
 *   · 条件②阈值 = 5（`AGENTS.md` 行 15），effective count >= 5 即触发。
 *
 * 用法：
 *   node tools/l1-stage-count.cjs [选项]
 *   --repo=<dir>          仓库根（默认取本脚本的上级目录）
 *   --registry=<file>     L1 实跑登记表（默认 `<repo>/docs/relay/l1-full-runs.json`）
 *   --stage=<label>       当前在飞阶段标签（如 E78）
 *   --stage-ordinal=<n>   当前在飞阶段的阶段序（不给则按「末阶段序 + 1」推）
 *   --no-current          不把在飞阶段计入（只算已闭合阶段）
 *   --json=<file>         结果额外落盘 JSON
 *   --no-git              跳过条件①的 git 取证（判「无法判定」而非「未触发」）
 *
 * 只读：本工具不写任何业务目录，只读 `task.md` / 登记表 / git 历史；`--json` 只写调用方给的文件。
 * 退出码：0 = 判定完成（无论是否触发）；1 = 输入不可用（台账/登记表缺失或不自洽）。
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

/** 条件②阈值（`AGENTS.md` 行 15：累计 5 阶段未跑过全量即触发） */
const THRESHOLD = 5

/** 条件①的三个共享契约文件（`AGENTS.md` 行 15） */
const CONTRACT_FILES = [
  'electron/shared/types.ts',
  'electron/preload/index.ts',
  'electron/main/index.ts'
]

const STAGE_HEADING_RE = /^(#{1,6})\s*第([一二三四五六七八九十百千零]+)阶段(.*)$/
const CN_DIGITS = { 零: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }

/**
 * 中文数字 → 阿拉伯数字（支持 一 / 十 / 十一 / 二十三 / 一百 / 二百五十二 / 二百九十八 / 一千）。
 * 只处理阶段序需要的量级（< 10000）；遇无法识别的字符返回 null（不当成 0）。
 */
function parseChineseNumeral (text) {
  if (typeof text !== 'string' || !text) return null
  if (/^\d+$/.test(text)) return Number(text)
  let total = 0
  let section = 0
  let number = 0
  for (const ch of text) {
    if (Object.prototype.hasOwnProperty.call(CN_DIGITS, ch)) {
      number = CN_DIGITS[ch]
    } else if (ch === '十') {
      section += (number || 1) * 10
      number = 0
    } else if (ch === '百') {
      section += (number || 1) * 100
      number = 0
    } else if (ch === '千') {
      section += (number || 1) * 1000
      number = 0
    } else if (ch === '万') {
      total += (section + number) * 10000
      section = 0
      number = 0
    } else {
      return null
    }
  }
  return total + section + number
}

/** 路径归一（统一正斜杠、去前导 ./ 与盘符大小写差异） */
function normalizePath (p) {
  return String(p || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^[A-Za-z]:/, (m) => m.toUpperCase())
}

/**
 * 解析 `task.md` 的阶段台账 → [{ ordinal, e, date, line, title }]
 * 只认「标题行里带『第N阶段』」的小节；正文里的「第N阶段」不算。
 */
function parseStageHeadings (markdown) {
  const lines = String(markdown || '').split(/\r\n|\n/)
  const stages = []
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(STAGE_HEADING_RE)
    if (!m) continue
    const ordinal = parseChineseNumeral(m[2])
    if (ordinal === null) continue
    const rest = m[3] || ''
    const eMatch = rest.match(/\bE(\d+)\b/)
    const dMatch = rest.match(/(\d{4}-\d{2}-\d{2})/)
    stages.push({
      ordinal,
      e: eMatch ? `E${eMatch[1]}` : '',
      date: dMatch ? dMatch[1] : '',
      line: i + 1,
      title: lines[i].trim()
    })
  }
  return stages
}

/** 阶段序最大值（台账可能存在序号空洞，故取 max 而非取最后一条） */
function maxOrdinal (stages) {
  let max = 0
  for (const s of stages) if (s.ordinal > max) max = s.ordinal
  return max
}

/**
 * 阶段台账体检（只诊断、不改判定）：
 *   · duplicateOrdinals —— 同一阶段序出现多次（历史早期有 `第三阶段必做 1/2`、`第九十三阶段第一轮/第二轮`）
 *   · descents          —— 文件顺序里阶段序回退的次数（台账不是严格按序追加的）
 *   · roundHeadings     —— 标题里带「第N轮」的轮次标题
 * E86 治理（2026-12-28）：原注释「这些异常全在阶段序 100 以下」与实测不符 —— 实测轮次标题最高到序 228
 * （早期区噪声量化见 C:/Temp/ecclaw-verify/e86/ledger-noise-audit.json：序号重复 2 组（序 3 / 序 93）·
 * 序回退 47 处（最大涉及序 99）· 轮次标题 10 条（最大序 228）· 噪声最大序 228 < E31 基线序 252）。
 * 原输出行「均在早期区，不影响计数」也是硬编码。现改为实测：每类噪声各取最大阶段序 → noiseMaxOrdinal，
 * 与「上次 L1 基线序」比对（assessLedgerNoise）：严格小于基线序 ⇒ 不影响计数；≥ 基线序 ⇒ 越界告警。
 * 计数只看阶段序 > 基线序的标题条数，回填的旧序标题因序更小被自动排除，故噪声只要低于基线即不影响计数。
 */
function analyzeStageLedger (stages) {
  const byOrd = new Map()
  for (const s of stages) {
    if (!byOrd.has(s.ordinal)) byOrd.set(s.ordinal, [])
    byOrd.get(s.ordinal).push(s)
  }
  const duplicateOrdinals = []
  for (const [ord, list] of byOrd) {
    if (list.length > 1) {
      duplicateOrdinals.push({ ordinal: ord, lines: list.map((x) => x.line), titles: list.map((x) => x.title) })
    }
  }
  let descents = 0
  let descentMaxOrdinal = 0
  for (let i = 1; i < stages.length; i++) {
    if (stages[i].ordinal < stages[i - 1].ordinal) {
      descents++
      descentMaxOrdinal = Math.max(descentMaxOrdinal, stages[i - 1].ordinal, stages[i].ordinal)
    }
  }
  const roundStages = stages.filter((s) => /第[一二三四五六七八九十百千零]+轮/.test(s.title))
  const roundHeadings = roundStages.length
  const duplicateMaxOrdinal = duplicateOrdinals.reduce((m, d) => Math.max(m, d.ordinal), 0)
  const roundMaxOrdinal = roundStages.reduce((m, s) => Math.max(m, s.ordinal), 0)
  const noiseMaxOrdinal = Math.max(duplicateMaxOrdinal, descentMaxOrdinal, roundMaxOrdinal)
  return { total: stages.length, duplicateOrdinals, descents, roundHeadings, duplicateMaxOrdinal, descentMaxOrdinal, roundMaxOrdinal, noiseMaxOrdinal }
}

/**
 * E86：台账噪声是否被「上次 L1 基线序」隔离（纯函数，便于夹具断言）。
 * 噪声最大阶段序 < 基线序 ⇒ confined=true（不影响计数）；≥ 基线序 ⇒ false（越界告警，须人工复核）。
 */
function assessLedgerNoise (audit, baselineOrdinal) {
  const noiseMaxOrdinal = Number(audit && audit.noiseMaxOrdinal) || 0
  const baseline = Number(baselineOrdinal) || 0
  const confined = noiseMaxOrdinal < baseline
  return { baselineOrdinal: baseline, noiseMaxOrdinal, confined, verdict: confined ? 'confined' : 'out_of_bounds' }
}

/** E86：台账体检输出行（实测结论，取代原硬编码「均在早期区，不影响计数」） */
function formatLedgerAuditLine (audit, baselineOrdinal) {
  const a = assessLedgerNoise(audit, baselineOrdinal)
  let tail
  if (a.noiseMaxOrdinal === 0) tail = '无噪声 ⇒ 不影响计数（实测）'
  else if (a.confined) tail = `噪声最大序 ${a.noiseMaxOrdinal} < 上次 L1 基线序 ${a.baselineOrdinal} ⇒ 不影响计数（实测）`
  else tail = `噪声最大序 ${a.noiseMaxOrdinal} ≥ 上次 L1 基线序 ${a.baselineOrdinal} ⇒ 越界告警，须人工复核`
  return `  台账体检          ：阶段标题 ${audit.total} 条 · 序号重复 ${audit.duplicateOrdinals.length} 组 · 轮次标题 ${audit.roundHeadings} 条 · 序回退 ${audit.descents} 处（${tail}）`
}

/** 登记表校验 + 取最后一次 L1 实跑 */
function loadRegistry (file) {
  let raw
  try {
    raw = fs.readFileSync(file, 'utf8')
  } catch (err) {
    throw new Error(`读不到 L1 实跑登记表：${file}（${err.message}）`)
  }
  let data
  try {
    data = JSON.parse(raw)
  } catch (err) {
    throw new Error(`登记表不是合法 JSON：${file}（${err.message}）`)
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`登记表根节点必须是对象：${file}`)
  }
  if (!Array.isArray(data.runs) || data.runs.length === 0) {
    throw new Error(`登记表缺 runs 数组或为空：${file}`)
  }
  const runs = data.runs.map((r, idx) => {
    if (!r || typeof r !== 'object') throw new Error(`登记表 runs[${idx}] 不是对象：${file}`)
    const ord = r.stage_ordinal
    if (!Number.isInteger(ord) || ord <= 0) {
      throw new Error(`登记表 runs[${idx}].stage_ordinal 必须是正整数：${file}`)
    }
    if (typeof r.stage !== 'string' || !r.stage.trim()) {
      throw new Error(`登记表 runs[${idx}].stage 必须是非空字符串：${file}`)
    }
    if (typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) {
      throw new Error(`登记表 runs[${idx}].date 必须是 YYYY-MM-DD：${file}`)
    }
    return {
      stage: r.stage.trim(),
      stage_ordinal: ord,
      date: r.date,
      suites: Number.isInteger(r.suites) ? r.suites : null,
      pass: Number.isInteger(r.pass) ? r.pass : null,
      fail: Number.isInteger(r.fail) ? r.fail : null,
      skip: Number.isInteger(r.skip) ? r.skip : null,
      summary: typeof r.summary === 'string' ? r.summary : ''
    }
  })
  const sorted = runs.slice().sort((a, b) => a.stage_ordinal - b.stage_ordinal)
  return { runs: sorted, lastRun: sorted[sorted.length - 1] }
}

/**
 * 条件①纯判定：给定「自上次 L1 起改动过的文件列表」，看是否命中三个共享契约文件。
 * 与 git 取证分离，便于用夹具做单元断言。
 */
function evaluateCondition1 (changedPaths) {
  const changed = []
  for (const p of changedPaths || []) {
    const n = normalizePath(p)
    if (CONTRACT_FILES.includes(n)) changed.push(n)
  }
  return { triggered: changed.length > 0, changed }
}

/**
 * 总判定（纯函数，可夹具化）。
 * @param {object} p
 * @param {Array} p.stages       parseStageHeadings 的结果
 * @param {object} p.lastRun      登记表里最后一次 L1 实跑
 * @param {object} p.inFlight     { label, ordinal } | null
 * @param {Array}  p.changedPaths 自上次 L1 起改动过的文件
 * @param {number} p.threshold    条件②阈值
 */
function evaluate ({ stages, lastRun, inFlight = null, changedPaths = [], threshold = THRESHOLD }) {
  const notes = []
  const lastOrdinal = lastRun.stage_ordinal
  const closedSince = stages.filter((s) => s.ordinal > lastOrdinal)
  const closedCount = closedSince.length

  let inFlightCount = 0
  let inFlightUsed = null
  if (inFlight && Number.isInteger(inFlight.ordinal)) {
    const maxClosed = maxOrdinal(stages)
    if (inFlight.ordinal > lastOrdinal && inFlight.ordinal > maxClosed) {
      inFlightCount = 1
      inFlightUsed = inFlight
    } else if (inFlight.ordinal > lastOrdinal) {
      notes.push(`在飞阶段序 ${inFlight.ordinal} 已在台账内，不重复计数`)
    } else {
      notes.push(`在飞阶段序 ${inFlight.ordinal} 不晚于上次 L1 阶段序 ${lastOrdinal}，不计入`)
    }
  } else {
    notes.push('未指定在飞阶段，只统计已闭合阶段')
  }

  const effective = closedCount + inFlightCount
  const condition2 = {
    count: effective,
    closed_count: closedCount,
    in_flight_count: inFlightCount,
    threshold,
    triggered: effective >= threshold
  }
  const condition1 = evaluateCondition1(changedPaths)
  const verdict = condition1.triggered || condition2.triggered ? 'TRIGGERED' : 'NOT_TRIGGERED'
  return {
    last_ordinal: lastOrdinal,
    closed_since: closedSince,
    condition1,
    condition2,
    verdict,
    in_flight: inFlightUsed,
    notes
  }
}

/**
 * 相邻两次 L1 实跑之间「没跑全量的阶段数」审计（用于校验历史台账的人工计数）。
 * @param {Array} runs      登记表里的 runs（按 stage_ordinal 升序）
 * @param {Array} stages    阶段台账
 */
function computeGaps (runs, stages) {
  const gaps = []
  const sorted = runs.slice().sort((a, b) => a.stage_ordinal - b.stage_ordinal)
  for (let i = 1; i < sorted.length; i++) {
    const from = sorted[i - 1]
    const to = sorted[i]
    const between = stages.filter((s) => s.ordinal > from.stage_ordinal && s.ordinal < to.stage_ordinal)
    gaps.push({
      from: from.stage,
      to: to.stage,
      from_ordinal: from.stage_ordinal,
      to_ordinal: to.stage_ordinal,
      stages_between: between.length,
      e_labels: between.filter((s) => s.e).map((s) => s.e).join(',')
    })
  }
  return gaps
}

/** 取「自上次 L1 起改动过的文件」；git 不可用时返回 { status:'unavailable' } */
function gitChangedSince (repo, sinceDate, files) {
  if (!fs.existsSync(path.join(repo, '.git'))) {
    return { status: 'unavailable', reason: '仓库根下没有 .git', files: [] }
  }
  try {
    const out = execFileSync(
      'git',
      ['-C', repo, 'log', `--since=${sinceDate}T00:00:00`, '--name-only', '--date=short', '--pretty=format:@@%h|%ad|%s', '--', ...files],
      { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }
    )
    const commits = []
    const changed = []
    for (const line of out.split(/\r\n|\n/)) {
      if (!line.trim()) continue
      if (line.startsWith('@@')) {
        const body = line.slice(2).split('|')
        commits.push({ hash: body[0], date: body[1], subject: (body[2] || '').trim() })
      } else {
        changed.push(line.trim())
      }
    }
    return { status: 'ok', commits, files: changed }
  } catch (err) {
    return { status: 'unavailable', reason: err.message, files: [] }
  }
}

/** CLI 参数解析（--name=value 形态，与 tools/regress-diff.cjs 同风格） */
function parseArgs (argv) {
  const opt = (name) => {
    const hit = argv.find((a) => a.startsWith(`--${name}=`))
    return hit ? hit.slice(name.length + 3) : null
  }
  const flag = (name) => argv.includes(`--${name}`)
  return {
    repo: opt('repo'),
    registry: opt('registry'),
    stage: opt('stage'),
    stageOrdinal: opt('stage-ordinal'),
    json: opt('json'),
    noGit: flag('no-git'),
    noCurrent: flag('no-current')
  }
}

function main (argv) {
  const args = parseArgs(argv)
  const repo = path.resolve(args.repo || path.join(__dirname, '..'))
  const registryPath = path.resolve(args.registry || path.join(repo, 'docs', 'relay', 'l1-full-runs.json'))
  const taskPath = path.join(repo, 'task.md')

  if (!fs.existsSync(taskPath)) {
    console.error(`读不到阶段台账：${taskPath}`)
    process.exitCode = 1
    return
  }
  const stages = parseStageHeadings(fs.readFileSync(taskPath, 'utf8'))

  let registry
  try {
    registry = loadRegistry(registryPath)
  } catch (err) {
    console.error(err.message)
    process.exitCode = 1
    return
  }
  const lastRun = registry.lastRun
  if (!stages.some((s) => s.ordinal === lastRun.stage_ordinal)) {
    console.error(`登记表最后一次 L1（${lastRun.stage} · 阶段序 ${lastRun.stage_ordinal}）在 task.md 阶段台账里找不到 —— 登记表与台账不自洽，请先修台账。`)
    process.exitCode = 1
    return
  }

  const maxClosed = maxOrdinal(stages)
  let inFlight = null
  if (!args.noCurrent) {
    const label = args.stage || ''
    let ordinal = args.stageOrdinal ? Number(args.stageOrdinal) : null
    if (ordinal === null && label) ordinal = maxClosed + 1
    if (ordinal !== null && Number.isInteger(ordinal)) inFlight = { label, ordinal }
  }

  let changedPaths = []
  let gitInfo = { status: 'skipped', commits: [], files: [] }
  if (args.noGit) {
    gitInfo = { status: 'skipped', reason: '--no-git', commits: [], files: [] }
  } else {
    gitInfo = gitChangedSince(repo, lastRun.date, CONTRACT_FILES)
    changedPaths = gitInfo.files
  }

  const result = evaluate({ stages, lastRun, inFlight, changedPaths })
  const gaps = computeGaps(registry.runs, stages)

  const c1 = result.condition1
  const c2 = result.condition2
  const lines = []
  lines.push('L1 全量触发判定（口径：AGENTS.md 行 15 · 只读探针）')
  lines.push(`  上次 L1 全量      ：${lastRun.stage} · ${lastRun.date} · 阶段序 ${lastRun.stage_ordinal} · ${lastRun.suites ?? '?'} 套 ${lastRun.pass ?? '?'}/${lastRun.fail ?? '?'}/${lastRun.skip ?? '?'}`)
  lines.push(`  阶段台账          ：${taskPath}（已闭合 ${stages.length} 个阶段，末阶段序 ${maxClosed}）`)
  lines.push(`  自上次 L1 起已过  ：已闭合 ${c2.closed_count} 个 + 在飞 ${c2.in_flight_count} 个 = ${c2.count} 个（阈值 ${c2.threshold}）`)
  if (result.closed_since.length) {
    lines.push(`    阶段清单        ：${result.closed_since.map((s) => `${s.e || '序' + s.ordinal}`).join(' · ')}`)
  }
  if (result.in_flight) {
    lines.push(`    在飞阶段        ：${result.in_flight.label || '(未命名)'} · 阶段序 ${result.in_flight.ordinal}`)
  }
  if (gitInfo.status === 'ok') {
    lines.push(`  条件① 共享契约    ：${c1.triggered ? '已触发' : '未触发'}（自 ${lastRun.date} 起改动：${c1.changed.length ? c1.changed.join(' · ') : '无'}）`)
  } else {
    lines.push(`  条件① 共享契约    ：无法判定（git 取证不可用：${gitInfo.reason || '未知'}）`)
  }
  lines.push(`  条件② 累计阶段    ：${c2.triggered ? '已触发' : '未触发'}（${c2.count} / ${c2.threshold}）`)
  lines.push(`  判定              ：${result.verdict === 'TRIGGERED' ? '已触发 ⇒ 本阶段必须跑 L1 全量' : '未触发 ⇒ 本阶段按 L0 受影响族即可'}`)
  for (const n of result.notes) lines.push(`  备注              ：${n}`)
  if (gaps.length) {
    for (const g of gaps) {
      lines.push(`  相邻 L1 间隔审计  ：${g.from}(序${g.from_ordinal}) → ${g.to}(序${g.to_ordinal}) 之间未跑全量的阶段 = ${g.stages_between} 个${g.e_labels ? `（${g.e_labels}）` : ''}`)
    }
  }
  const ledgerAudit = analyzeStageLedger(stages)
  const ledgerNoise = assessLedgerNoise(ledgerAudit, lastRun.stage_ordinal)
  lines.push(formatLedgerAuditLine(ledgerAudit, lastRun.stage_ordinal))
  console.log(lines.join('\n'))

  const payload = {
    tool: 'l1-stage-count',
    ledger_audit: ledgerAudit,
    ledger_noise: ledgerNoise,
    generated_at: new Date().toISOString(),
    repo,
    registry: registryPath,
    threshold: THRESHOLD,
    last_l1_run: lastRun,
    stages: { closed_total: stages.length, max_ordinal: maxClosed },
    count: {
      closed_since_last_l1: c2.closed_count,
      in_flight: c2.in_flight_count,
      effective: c2.count,
      stage_list: result.closed_since.map((s) => ({ ordinal: s.ordinal, e: s.e, date: s.date, line: s.line }))
    },
    condition1: {
      files: CONTRACT_FILES,
      changed: c1.changed,
      triggered: c1.triggered,
      git_status: gitInfo.status,
      git_reason: gitInfo.reason || '',
      commits: gitInfo.commits || []
    },
    condition2: c2,
    verdict: result.verdict,
    in_flight: result.in_flight,
    gaps,
    notes: result.notes
  }
  if (args.json) {
    fs.writeFileSync(path.resolve(args.json), JSON.stringify(payload, null, 2) + '\n', 'utf8')
    console.log(`  JSON 落盘         ：${path.resolve(args.json)}`)
  }
}

module.exports = {
  THRESHOLD,
  CONTRACT_FILES,
  parseChineseNumeral,
  parseStageHeadings,
  normalizePath,
  maxOrdinal,
  loadRegistry,
  analyzeStageLedger,
  assessLedgerNoise,
  formatLedgerAuditLine,
  evaluateCondition1,
  evaluate,
  computeGaps,
  gitChangedSince,
  parseArgs
}

if (require.main === module) {
  main(process.argv.slice(2))
}

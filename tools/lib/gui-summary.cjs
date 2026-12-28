#!/usr/bin/env node
/**
 * 跑批 summary 解析 —— **唯一实现**（E82 新增 · 登记工具与差分器共用）
 *
 * 为什么要有这一个文件：
 *   E82 实测（探针 C:/Temp/ecclaw-verify/e82/parser-divergence.json）发现，
 *   `tools/l1-record-run.cjs`（登记工具，写台账的数字来源）与 `tools/regress-diff.cjs`
 *   （差分器，判读红点的数字来源）**各写了一份 summary 解析**，口径不同：
 *     · 登记工具（宽）：`^([^:]+):` 取名 + `\bPASS=\d+` 任意位置 + 认 `class=` / `RC_FAIL=` 变体；
 *     · 差分器（窄）：`^(\S+):\s*PASS=(\d+)\s+FAIL=(\d+)` 必须 PASS 在前、FAIL 紧随、名字不含空格。
 *   ⇒ 同一份 summary，两边解出的**套件集合可能不同**（窄口径会整行漏掉前导空格 /
 *   名称含空格 / PASS-FAIL 顺序颠倒 / 带 class=RC_FAIL= 的行，连 `class=TRUE_RED` 的红点也漏）。
 *   真实语料（E81 全量 122 套 · 3970/0/4）两者逐字一致；分歧只在变体形态上。
 *
 * 本模块的口径 = 登记工具现行口径（它是窄口径的**超集**：窄口径认得出的，本模块全都认得出、
 * 数值逐字相同；探针已逐条核对「只窄 = 0」）。⇒ 差分器变严（不再漏套件/漏红点），
 * 登记工具逐字不变。
 *
 * —— 两侧**刻意保留**的两处记账差异（写在同一处，别再各写一份实现）——
 *   ① 套件数：登记口径按**套件行数**；差分口径按**唯一套件名数**（同名重复行差分侧只算一个）。
 *   ② SKIP 缺席：登记口径**按 0 计**并记 `missingSkip`；差分口径保持**三态未知**
 *      （`skip = null` / `skipKnown = false`，**不等于 0**，这是差分器 SKIP 判读的前提）。
 *   除这两条外，两侧对同一份 summary 的解读逐字一致。
 *
 * 套件行判定（对着真 summary 校准，见 E79 证据路径 + E82 探针）：
 *   · 行首是 `===` ⇒ 统计行，不算套件；
 *   · `名称: 剩余部分`，名称 = 第一个冒号之前的部分（去首尾空白）；
 *   · 剩余部分须含 `PASS=` / `FAIL=` / `class=` / `RC_FAIL=` 之一，否则整行忽略；
 *   · `PASS` / `FAIL` **必须**都解得出数字，缺任一 ⇒ 该行**不算套件**（登记工具据此拒登记）；
 *   · `SKIP` 可缺 ⇒ 三态未知（见上）；
 *   · `RC_FAIL=1` **不会**被当成 `FAIL=1`（`_` 是单词字符 ⇒ 无词边界）。
 *
 * 零依赖、纯函数、不起 Electron、不碰任何业务目录。
 */
'use strict'

/** 统计行前缀（`=== ZERO: ... ===` 之类），不当套件行解析（E77 坑 #1） */
const STAT_LINE_RE = /^\s*===/
/** 套件行：`名称: 剩余部分` */
const SUITE_LINE_RE = /^([^:]+):\s*(.*)$/
/** 「这行像不像套件行」的提示词 */
const COUNT_HINT_RE = /PASS=|FAIL=|class=|RC_FAIL=/
const PASS_RE = /\bPASS=(\d+)/
const FAIL_RE = /\bFAIL=(\d+)/
const SKIP_RE = /\bSKIP=(\d+)/
const CLASS_RE = /\bclass=(\S+)/

/**
 * 把 summary 拆成逐套件行 → { rows, missingCounts }
 *
 * rows 每项：{ name, pass, fail, skip, skipKnown, class, red }
 *   · `skip` 在字段缺席时是 `null`（**不是 0**），`skipKnown` 为 false；
 *   · `red` = FAIL > 0 或 class 含 TRUE_RED / FAIL（登记口径的有红判定）。
 * missingCounts：像套件行但解不出 PASS/FAIL 的**行名**（不算套件）。
 */
function parseSuiteRows (text) {
  const rows = []
  const missingCounts = []
  for (const raw of String(text || '').split(/\r\n|\n/)) {
    const line = raw.trim()
    if (!line || STAT_LINE_RE.test(line)) continue
    const m = line.match(SUITE_LINE_RE)
    if (!m) continue
    const body = m[2]
    if (!COUNT_HINT_RE.test(body)) continue
    const name = m[1].trim()
    const pM = body.match(PASS_RE)
    const fM = body.match(FAIL_RE)
    if (!pM || !fM) {
      missingCounts.push(name)
      continue
    }
    const sM = body.match(SKIP_RE)
    const classM = body.match(CLASS_RE)
    const pass = Number(pM[1])
    const fail = Number(fM[1])
    rows.push({
      name,
      pass,
      fail,
      skip: sM ? Number(sM[1]) : null,
      skipKnown: !!sM,
      class: classM ? classM[1] : '',
      red: fail > 0 || (!!classM && /TRUE_RED|FAIL/i.test(classM[1]))
    })
  }
  return { rows, missingCounts }
}

/**
 * 汇总 → { suites, pass, fail, skip, redSuites, missingSkip, missingCounts, suiteNames, rows, byName }
 *
 * `suites` = 套件**行**数（登记口径）；`byName` = Map（唯一套件名 ⇒ 差分口径），
 * 值为 { pass, fail, skip, skipKnown }，同名行以**最后一行**为准（与差分器旧 Map 语义一致）。
 * `skip` 合计只算**已知**的 SKIP（缺席的按 0 计，并记进 `missingSkip`）。
 */
function summarize (text) {
  const { rows, missingCounts } = parseSuiteRows(text)
  let pass = 0
  let fail = 0
  let skip = 0
  let redSuites = 0
  let missingSkip = 0
  const suiteNames = []
  const byName = new Map()
  for (const r of rows) {
    suiteNames.push(r.name)
    pass += r.pass
    fail += r.fail
    if (r.skipKnown) skip += r.skip
    else missingSkip++
    if (r.red) redSuites++
    byName.set(r.name, { pass: r.pass, fail: r.fail, skip: r.skip, skipKnown: r.skipKnown })
  }
  return {
    suites: rows.length,
    pass,
    fail,
    skip,
    redSuites,
    missingSkip,
    missingCounts,
    suiteNames,
    rows,
    byName
  }
}

module.exports = {
  STAT_LINE_RE,
  SUITE_LINE_RE,
  parseSuiteRows,
  summarize
}

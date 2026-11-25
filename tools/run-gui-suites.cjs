/**
 * 跑仓内自带实例的 GUI 套件（第一百二十六阶段入仓）。
 *
 * 跑法：node tools/run-gui-suites.cjs [套件名…]
 *   不带参数 → 跑全部（tools/suites/ 下全部 *-e2e.cjs）
 *
 * 顺序执行（端口有重叠：9234 两个套件、9233 两个套件）。
 * 每个套件自带独立沙箱实例（独立虚拟桌面 + 隔离 userData + 独立 CDP 端口）→ 不抢用户前台（铁律 15）。
 */
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const SUITES_DIR = path.join(__dirname, 'suites')
const LOG_DIR = 'C:/Temp/ecclaw-verify'

const all = fs
  .readdirSync(SUITES_DIR)
  .filter((f) => f.endsWith('-e2e.cjs'))
  .sort()

const picked = process.argv.slice(2)
const suites = picked.length
  ? all.filter((f) => picked.some((p) => f.includes(p)))
  : all

if (!suites.length) {
  console.error('没有匹配的套件：' + picked.join(', '))
  process.exit(2)
}

let totalPass = 0
let totalFail = 0
let bad = 0

for (const s of suites) {
  const p = path.join(SUITES_DIR, s)
  process.stdout.write(`\n===== ${s} =====\n`)
  let out = ''
  try {
    out = execFileSync('node', [p], { encoding: 'utf8', timeout: 600000, windowsHide: true })
  } catch (e) {
    out = (e.stdout || '') + (e.stderr || '')
  }
  process.stdout.write(out)
  try {
    fs.writeFileSync(path.join(LOG_DIR, `gui-${s.replace(/\.cjs$/, '')}.log`), out, 'utf8')
  } catch {
    /* 日志写不下去不影响判定 */
  }
  // 套件结尾格式有两种：`SUMMARY x PASS / y FAIL` 与 `[phaseNN] x PASS / y FAIL` → 取最后一个匹配
  const all2 = [...out.matchAll(/(\d+)\s+PASS\s*\/\s*(\d+)\s+FAIL/g)]
  const m = all2.length ? all2[all2.length - 1] : null
  if (m) {
    totalPass += Number(m[1])
    totalFail += Number(m[2])
    if (Number(m[2]) > 0) bad += 1
    console.log(`>>> ${s}: ${m[1]} PASS / ${m[2]} FAIL`)
  } else {
    totalFail += 1
    bad += 1
    console.log(`>>> ${s}: 无 PASS/FAIL 汇总（异常退出）`)
  }
}

console.log(`\n=== ALL: ${totalPass} PASS / ${totalFail} FAIL（${bad} 个套件有红）===`)
process.exit(bad ? 1 : 0)

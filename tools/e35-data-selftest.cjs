/**
 * E35 · 有数据态夹具契约自检（仓内化复现套件 · 第 3 件）
 *
 * 定位：**离线**（零 GUI、零 Electron、零网络）地校验「有数据态夹具」是否符合
 * 仓内写盘契约。秒级可跑 ⇒ 换机复现前先跑这个；跑挂了就不用起 GUI 了。
 *
 * 覆盖：
 *   T1 隔离守卫（fail-closed）：仓库根 / 真实 profile / %APPDATA% / 非 TMP 根 一律拒绝
 *   T2 夹具落盘与条目总数（E41 起 15 项）
 *   T3 Provider 契约（字段白名单 / providerMeta / 默认模型引用）
 *   T4 平台包契约（能力 id 点分三段 · automationActions ⊆ actions · docs/runtime 存在）
 *   T5 自动化脚本契约（id / variables[].key 命名 · platform 指向已登记包）
 *   T6 画布契约（documentId 合法且与文件名一致 · 节点/边结构）
 *   T7 宿主事件契约（fixture-events-*.jsonl 命名空间 · seq 递增 · kind 白名单）
 *   T8 技能契约（SKILL.md frontmatter · name 与目录名一致）
 *   T9 元护栏：三个新文件**零字面量 PS 捕获点**（不撞 ps-decode-selftest 普查基线）
 *  T10 元护栏：代码里**不写死**用户目录/临时目录字面量（路径根走 suite-paths）
 *
 * 用法：node tools/e35-data-selftest.cjs
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { REPO_ROOT, USERDATA, TMP } = require('./lib/suite-paths.cjs')
const {
  assertIsolatedTarget,
  resetIsolatedDir,
  validateDataFixture,
  writeDataFixture
} = require('./e35-data-fixture.cjs')

const SELF = __filename
const TOOL_FILES = ['e35-data-fixture.cjs', 'e35-data-pageshots.cjs', 'e35-data-selftest.cjs']

let pass = 0
let fail = 0
const failures = []

function check(group, name, cond, detail) {
  const ok = Boolean(cond)
  if (ok) pass++
  else {
    fail++
    failures.push(`[${group}] ${name} :: ${detail === undefined ? '' : String(detail)}`)
  }
  const mark = ok ? 'PASS' : 'FAIL'
  const det = detail === undefined || detail === '' ? '' : ` :: ${detail}`
  console.log(`${mark} [${group}] ${name}${det}`)
}

/** 去掉注释后再看代码（注释里的路径字面量不算写死） */
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1')
}

function main() {
  const group = 'T1'
  /* ---- T1 隔离守卫 ---- */
  const underTmp = path.join(TMP, 'e35-selftest-userdata')
  let threw = ''
  try {
    assertIsolatedTarget(underTmp)
    check(group, 'TMP 下的子目录被接受', true, underTmp)
  } catch (e) {
    threw = String((e && e.message) || e)
    check(group, 'TMP 下的子目录被接受', false, threw)
  }
  const rejects = [
    ['仓库根目录被拒绝', REPO_ROOT],
    ['真实用户 profile 被拒绝', USERDATA],
    ['%APPDATA% 被拒绝', process.env.APPDATA || ''],
    ['相对路径被拒绝', 'relative/path'],
    ['TMP 根之外被拒绝', path.join(path.parse(TMP).root || 'C:\\', 'somewhere-else')]
  ]
  for (const [name, target] of rejects) {
    if (!target) {
      check(group, name, true, '该环境无此路径 ⇒ 跳过')
      continue
    }
    let rejected = false
    let msg = ''
    try {
      assertIsolatedTarget(target)
    } catch (e) {
      rejected = true
      msg = String((e && e.message) || e)
    }
    check(group, name, rejected, rejected ? msg.slice(0, 120) : '竟然被放行了')
  }

  /* ---- T2 ~ T8：写夹具后跑契约校验 ---- */
  const userDataDir = path.join(TMP, 'e35-selftest-userdata')
  const reset = resetIsolatedDir(userDataDir)
  check('T2', '隔离目录可清理重建', !reset.warning, reset.warning || userDataDir)
  const manifest = writeDataFixture(userDataDir, { clean: false })
  check('T2', '夹具写盘成功', manifest.ok === true, 'items=' + manifest.itemCount)
  check('T2', '夹具条目数 = 15', manifest.itemCount === 15, 'items=' + manifest.itemCount)

  const validation = validateDataFixture(userDataDir)
  const byGroup = new Map()
  for (const c of validation.checks) {
    if (!byGroup.has(c.group)) byGroup.set(c.group, [])
    byGroup.get(c.group).push(c)
  }
  const groupMap = {
    Provider: 'T3',
    平台包: 'T4',
    自动化脚本: 'T5',
    画布: 'T6',
    宿主事件: 'T7',
    技能: 'T8'
  }
  for (const [g, list] of byGroup) {
    const gname = groupMap[g] || g
    for (const c of list) check(gname, c.name, c.ok, c.detail)
  }

  /* ---- T9 元护栏：零字面量 PS 捕获点 ---- */
  const psLiteral = /(?:execFileSync|spawnSync|spawn|exec)\s*\(\s*['"](?:powershell|pwsh)/i
  for (const f of TOOL_FILES) {
    const p = path.join(__dirname, f)
    const src = fs.readFileSync(p, 'utf8')
    const hits = (src.match(new RegExp(psLiteral.source, 'gi')) || []).length
    check('T9', `工具文件「${f}」零字面量 PS 捕获点`, hits === 0, 'hits=' + hits)
  }

  /* ---- T10 元护栏：不写死路径字面量 ---- */
  for (const f of TOOL_FILES) {
    if (f === path.basename(SELF)) continue
    const p = path.join(__dirname, f)
    const code = stripComments(fs.readFileSync(p, 'utf8'))
    const driveLiterals = code.match(/['"][A-Za-z]:[\\/][^'"]*['"]/g) || []
    check(
      'T10',
      `工具文件「${f}」代码里无写死的盘符路径字面量`,
      driveLiterals.length === 0,
      driveLiterals.join(' | ')
    )
  }

  console.log('')
  console.log(`PASS=${pass} FAIL=${fail}`)
  if (fail > 0) {
    console.log('失败明细：')
    for (const f of failures) console.log('  - ' + f)
    process.exitCode = 1
  }
}

try {
  main()
} catch (e) {
  console.error(String((e && e.stack) || e))
  process.exit(1)
}

#!/usr/bin/env node
/**
 * guard-git-usage-selftest.cjs —— MCode 项目 Hook 守护脚本的自测（E124 新增 · 只读 · 零依赖）
 *
 * 被测对象：tools/guard-git-usage.cjs（.minimax/hooks.json 的 PreToolUse handler）。
 * 测法：spawnSync 喂 stdin JSON（模拟 Hook 的 payload 形状）→ 核对退出码。
 *   - 命中禁用写法 ⇒ 期望 exit 2（阻止）且 stderr 非空
 *   - 未命中      ⇒ 期望 exit 0（放行）
 *
 * 为什么要有这层自测：E124 首轮曾用 PowerShell 管道测法误判「护栏全失效」（假阴性），
 *   —— 测法不可靠时，护栏就等于没有护栏。故改为 spawnSync 确定性喂参，并入 `pnpm test`。
 *
 * 用法：node tools/guard-git-usage-selftest.cjs
 * 退出码：0 全过 / 1 有失败
 */

const { spawnSync } = require('node:child_process')
const path = require('node:path')

const repoRoot = path.resolve(__dirname, '..')
const GUARD = path.join(repoRoot, 'tools', 'guard-git-usage.cjs')

/** [命令, 是否应当拦截] */
const CASES = [
  ['git add -A', true],
  ['git add --all', true],
  ['git add .', true],
  ['git add ./', true],
  ['git commit -a', true],
  ['git commit --all -m x', true],
  ['git reset --hard', true],
  ['git clean -fd', true],
  ['git checkout -- AGENTS.md', true],
  ['git add -A && git commit -m x', true],
  ['git status && git add .', true],
  ['git add -- AGENTS.md', false],
  ['git add -- package.json tools/run-selftests.cjs', false],
  ['git commit -m "docs: ledger"', false],
  ['git status --porcelain', false],
  ['git diff --stat', false],
  ['git log --oneline -5', false]
]

let failed = 0
for (const [cmd, shouldBlock] of CASES) {
  const payload = JSON.stringify({ tool_name: 'bash', tool_input: { command: cmd } })
  const r = spawnSync(process.execPath, [GUARD], { input: payload, encoding: 'utf8' })
  const blocked = r.status === 2
  const ok = blocked === shouldBlock
  const stderrHead = String(r.stderr || '').trim().split('\n')[0]
  const okStderr = shouldBlock ? stderrHead.length > 0 : true
  if (!ok || !okStderr) failed++
  console.log(
    `${ok && okStderr ? 'PASS' : 'FAIL'} | exit=${r.status} | 期望=${shouldBlock ? 'block(2)' : 'allow(0)'} | ${cmd}` +
    (blocked ? ` | stderr=${JSON.stringify(stderrHead)}` : '')
  )
}

// 形状鲁棒性：payload 缺 tool_input / 不是合法 JSON ⇒ 不得阻断（fail-open，不误伤）
for (const [label, raw] of [['缺 tool_input', '{"tool_name":"bash"}'], ['非 JSON', 'not-json']]) {
  const r = spawnSync(process.execPath, [GUARD], { input: raw, encoding: 'utf8' })
  const ok = r.status === 0
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'} | exit=${r.status} | 期望=allow(0) | payload=${label}`)
}

console.log(`[guard-selftest] 合计 ${CASES.length + 2} 个用例，失败 ${failed} 个`)
process.exit(failed === 0 ? 0 : 1)

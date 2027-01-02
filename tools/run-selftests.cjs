#!/usr/bin/env node
/**
 * run-selftests.cjs —— 本仓 `pnpm test` 的真实入口（E124 新增 · 只读 · 零新增依赖）
 *
 * 背景：本仓没有 vitest / jest，测试入口一直是 `tools/*-selftest.cjs` 系列；
 *       本文件把这些静态自测串成一条命令，补上 agents.md 标准里缺失的 `test` 入口。
 *
 * 本 runner 只做两件事：
 *   1. 设置 `NODE_PATH` 指向仓内 `node_modules`（家规铁律 5：跑自测的前置条件）；
 *   2. 逐个跑完并汇总退出码（任一失败 ⇒ 整体失败，退出码 1）。
 *
 * 重型门禁不在本 runner 内（耗时较长），另跑：
 *   pnpm run test:encoding   → tools/relay-capture-encoding-selftest.cjs
 *   pnpm run test:ecommerce  → tools/ecommerce-selftest.cjs
 *
 * 用法：node tools/run-selftests.cjs
 * 退出码：0 全过 / 1 有失败
 */

const { spawnSync } = require('node:child_process')
const path = require('node:path')

const repoRoot = path.resolve(__dirname, '..')
const nodeModules = path.join(repoRoot, 'node_modules')
const sep = process.platform === 'win32' ? ';' : ':'

const SUITES = [
  'l1-stage-count-selftest.cjs',
  'l1-record-run-selftest.cjs',
  'regress-diff-selftest.cjs',
  'e35-data-selftest.cjs',
  'e36-visual-audit-selftest.cjs',
  'reachable-grid-selftest.cjs',
  'target-reachability-selftest.cjs',
  'cdp-viewport-override-selftest.cjs',
  'ps-decode-selftest.cjs',
  'run-gui-suites-selftest.cjs',
  'guard-git-usage-selftest.cjs',
  // 可选包门控自测：.mjs（顶层 await + node:module registerHooks），且不在 tools/ 下 —— 走相对仓库根的路径
  'electron/main/platform-package/optional-packages.selftest.mjs'
]

const env = { ...process.env }
env.NODE_PATH = env.NODE_PATH ? `${env.NODE_PATH}${sep}${nodeModules}` : nodeModules

let failed = 0
for (const name of SUITES) {
  // 裸文件名 = tools/ 下的自测；带路径分隔符 = 相对仓库根（.mjs 自测不在 tools/ 下）
  const file = /[\\/]/.test(name) ? path.join(repoRoot, name) : path.join(repoRoot, 'tools', name)
  const t0 = Date.now()
  const r = spawnSync(process.execPath, [file], { cwd: repoRoot, env, stdio: 'inherit' })
  const ms = Date.now() - t0
  const code = r.status === null ? 'SPAWN-FAIL' : r.status
  if (code !== 0) failed++
  console.log(`[selftest] ${name} exit=${code} ${(ms / 1000).toFixed(1)}s`)
}

console.log(`[selftest] 合计 ${SUITES.length} 个自测，失败 ${failed} 个`)
process.exit(failed === 0 ? 0 : 1)

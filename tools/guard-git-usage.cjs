#!/usr/bin/env node
/**
 * guard-git-usage.cjs —— MCode 项目 Hook 守护脚本（E124 新增 · 只读 · 零依赖）
 *
 * 官方项目级 Hook 路径：`<project root>/.minimax/hooks.json`（MCode 官方文档「用户与项目 Hook」）。
 * 本脚本被该 Hook 以 `PreToolUse`（matcher = `bash`）调用：
 *   - stdin 收到一个 JSON 对象（含 `tool_input.command`）
 *   - 命中禁用的 git 写法 ⇒ stderr 写原因并 `exit 2`（阻止本次工具调用）
 *   - 未命中 ⇒ `exit 0`（放行）
 *
 * 判定依据（仓根 AGENTS.md 铁律 8 + 全局个人红线）：
 *   - 禁 `git add -A` / `git add --all` / `git add .` / `git add ./` ⇒ 只允许逐文件点名
 *   - 禁 `git commit -a` / `git commit --all`
 *   - 禁 `git reset --hard` / `git clean -f*` / `git checkout -- <path>`
 *
 * 边界：只读仓内文件、不删文件、不改工作树、不起子进程；不拦 `git add -- <path>` 这类点名写法。
 */

const FORBIDDEN_LABEL = [
  { label: 'git add -A / --all / . / ./（批量暂存）' },
  { label: 'git commit -a / --all' },
  { label: 'git reset --hard' },
  { label: 'git clean -f…' },
  { label: 'git checkout -- <path>' }
]

/** 把一条 shell 命令切成 token（按空白与常见 shell 分隔符切） */
function tokenize (cmd) {
  return String(cmd)
    .split(/[\s;|&()<>]+/)
    .filter(Boolean)
}

/** 在 token 流里找到所有 `git` 子命令的调用片段 */
function gitCalls (tokens) {
  const calls = []
  for (let i = 0; i < tokens.length; i++) {
    if (!/^git(\.exe)?$/i.test(tokens[i])) continue
    const sub = tokens[i + 1]
    if (!sub || sub.startsWith('-')) continue
    calls.push({ sub, args: tokens.slice(i + 2) })
  }
  return calls
}

/** 命中判据：返回被拦的写法标签数组（空数组 = 放行） */
function violations (cmd) {
  const hits = []
  for (const call of gitCalls(tokenize(cmd))) {
    const { sub, args } = call
    if (sub === 'add') {
      const dashIdx = args.indexOf('--')
      const afterDash = dashIdx >= 0 ? args.slice(dashIdx + 1) : []
      const bare = dashIdx >= 0 ? args.slice(0, dashIdx) : args
      const bulkFlag = bare.some((a) => a === '-A' || a === '--all' || a === '-a')
      const dotArg = bare.includes('.') || bare.includes('./')
      const dotAfterDash = afterDash.some((a) => a === '.' || a === './')
      if (bulkFlag || dotArg || dotAfterDash) hits.push(FORBIDDEN_LABEL[0].label)
    } else if (sub === 'commit') {
      if (args.some((a) => a === '-a' || a === '--all')) hits.push(FORBIDDEN_LABEL[1].label)
    } else if (sub === 'reset') {
      if (args.some((a) => a === '--hard')) hits.push(FORBIDDEN_LABEL[2].label)
    } else if (sub === 'clean') {
      if (args.some((a) => /^-[a-z]*f/.test(a))) hits.push(FORBIDDEN_LABEL[3].label)
    } else if (sub === 'checkout') {
      if (args.includes('--')) hits.push(FORBIDDEN_LABEL[4].label)
    }
  }
  return [...new Set(hits)]
}

let raw = ''
process.stdin.setEncoding('utf8')
process.stdin.on('data', (chunk) => { raw += chunk })
process.stdin.on('end', () => {
  let cmd = ''
  try {
    const payload = JSON.parse(raw)
    cmd = String((payload && payload.tool_input && payload.tool_input.command) || '')
  } catch {
    process.exit(0) // 读不到 payload ⇒ 不阻断
  }
  if (!cmd.trim()) process.exit(0)

  const hits = violations(cmd)
  if (hits.length === 0) process.exit(0)

  process.stderr.write(
    '[ecclaw-guard] 拦截：命中禁用写法 ' + hits.join(' / ') + '\n' +
    '家规铁律 8：禁 `git add -A` / `git add .`，只逐文件点名 `git add -- <path>`。\n' +
    '破坏性 git 操作（reset --hard / clean -f / checkout --）需用户点名具体文件清单并二次确认。\n'
  )
  process.exit(2)
})

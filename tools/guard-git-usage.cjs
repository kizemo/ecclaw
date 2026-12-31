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
 *   - 禁 `git add -A` / `git add --all` / `git add .` / `git add ./` / 通配 pathspec ⇒ 只允许逐文件点名
 *   - 禁 `git commit -a` / `git commit --all` / `git commit -am`
 *   - 禁 `git reset --hard` / `git clean -f*` / `git checkout -- <path>`
 *   - 禁 `git restore`（丢弃工作树改动）/ `git switch --discard-changes`
 *
 * E124 收尾后补丁（2026-12-31）：补 5 处盲区 + 1 处误伤
 *   ① `git -C <dir> add -A`、`git --git-dir=… add --all`：git 全局选项前缀不再绕过判定
 *   ② `git commit -am "msg"`：合并短参不再漏判
 *   ③ `git add '*'`：通配 pathspec 交给 git 展开 ⇒ 视为批量暂存
 *   ④ `git restore <path>`：等价于 `git checkout -- <path>`，一并拦
 *   ⑤ `git switch --discard-changes` / `-f`：同样丢弃改动，一并拦
 *   ⑥ 引号内容按「是否会被执行」区分：`sh -c "git add -A"` 仍拦；
 *      `git commit -m "记录 git add -A 规则"` 这类引号内是数据 ⇒ 不误伤
 *
 * 边界：只读仓内文件、不删文件、不改工作树、不起子进程；不拦 `git add -- <path>` 这类点名写法。
 */

const FORBIDDEN_LABEL = [
  { label: 'git add -A / --all / . / ./ / 通配 pathspec（批量暂存）' },
  { label: 'git commit -a / --all / -am' },
  { label: 'git reset --hard' },
  { label: 'git clean -f…' },
  { label: 'git checkout -- <path>' },
  { label: 'git restore（丢弃工作树改动）' },
  { label: 'git switch --discard-changes / -f' }
]

/** git 全局选项：出现在子命令之前；带值型要把值一起跳过 */
const GIT_GLOBAL_WITH_VALUE = new Set([
  '-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path', '--super-prefix'
])
const GIT_GLOBAL_EQ_PREFIX = ['--git-dir=', '--work-tree=', '--exec-path=', '--super-prefix=']

/**
 * 把一条 shell 命令切成 token；引号内容单独标记（q=true），
 * 供「引号内容是否会被执行」判定（可执行 ⇒ 展开再判定；仅是数据 ⇒ 忽略）。
 */
function tokenize (cmd) {
  const out = []
  let cur = ''
  let quoted = false
  let inQuote = null
  const flush = () => {
    if (cur) {
      out.push({ v: cur, q: quoted })
      cur = ''
      quoted = false
    }
  }
  for (const ch of String(cmd)) {
    if (inQuote) {
      if (ch === inQuote) {
        inQuote = null
        flush()
      } else {
        cur += ch
      }
      continue
    }
    if (ch === '"' || ch === "'") {
      flush()
      inQuote = ch
      quoted = true
      continue
    }
    if (/[\s;|&()<>]/.test(ch)) {
      flush()
      continue
    }
    cur += ch
  }
  flush()
  return out
}

/** 引号前的参数是否意味着「这段引号内容会被执行」（sh -c / bash -lc / powershell -Command / cmd /c） */
function isExecContext (prevValue) {
  if (!prevValue) return false
  const v = prevValue.toLowerCase()
  return /^-[a-z]*c$/.test(v) || v === '-command' || v === '/c' || v === '-encodedcommand'
}

/** 把「会被执行的引号内容」重新展开成 token，一并纳入判定 */
function expandExecQuoted (tokens) {
  const extra = []
  for (let i = 0; i < tokens.length; i++) {
    if (!tokens[i].q) continue
    const prev = i > 0 ? tokens[i - 1] : null
    if (prev && !prev.q && isExecContext(prev.v)) extra.push(...tokenize(tokens[i].v))
  }
  return extra
}

/** 跳过 git 全局选项，定位真正的子命令位置 */
function skipGlobalOptions (tokens, from) {
  let j = from
  while (j < tokens.length) {
    const t = tokens[j]
    if (t.q) break
    const v = t.v
    if (GIT_GLOBAL_EQ_PREFIX.some((p) => v.startsWith(p))) { j += 1; continue }
    if (GIT_GLOBAL_WITH_VALUE.has(v)) { j += 2; continue }
    if (v.startsWith('-')) { j += 1; continue }
    break
  }
  return j
}

/** 在 token 流里找到所有 `git` 子命令的调用片段 */
function gitCalls (tokens) {
  const calls = []
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    if (t.q || !/^git(\.exe)?$/i.test(t.v)) continue
    const j = skipGlobalOptions(tokens, i + 1)
    const sub = tokens[j]
    if (!sub || sub.q || sub.v.startsWith('-')) continue
    calls.push({ sub: sub.v, args: tokens.slice(j + 1) })
    i = j
  }
  return calls
}

/** 命中判据：返回被拦的写法标签数组（空数组 = 放行） */
function violations (cmd) {
  const hits = []
  const tokens = tokenize(cmd)
  const all = tokens.concat(expandExecQuoted(tokens))
  for (const call of gitCalls(all)) {
    const { sub, args } = call
    const flags = args.filter((a) => !a.q).map((a) => a.v) // 未加引号的参数 = 真实参数
    const paths = args.map((a) => a.v)
    if (sub === 'add') {
      const dashIdx = flags.indexOf('--')
      const bare = dashIdx >= 0 ? flags.slice(0, dashIdx) : flags
      const afterDash = dashIdx >= 0 ? flags.slice(dashIdx + 1) : []
      const bulkFlag = bare.some((a) => a === '-A' || a === '--all' || (/^-[A-Za-z]+$/.test(a) && a.includes('A')))
      const dotArg = bare.includes('.') || bare.includes('./')
      const dotAfterDash = afterDash.some((a) => a === '.' || a === './')
      const globArg = paths.some((a) => /[*?]/.test(a))
      if (bulkFlag || dotArg || dotAfterDash || globArg) hits.push(FORBIDDEN_LABEL[0].label)
    } else if (sub === 'commit') {
      const allFlag = flags.some((a) => a === '-a' || a === '--all' || (/^-[A-Za-z]+$/.test(a) && a.includes('a')))
      if (allFlag) hits.push(FORBIDDEN_LABEL[1].label)
    } else if (sub === 'reset') {
      if (flags.some((a) => a === '--hard' || a.startsWith('--hard='))) hits.push(FORBIDDEN_LABEL[2].label)
    } else if (sub === 'clean') {
      if (flags.some((a) => /^-[a-z]*f/.test(a))) hits.push(FORBIDDEN_LABEL[3].label)
    } else if (sub === 'checkout') {
      if (flags.includes('--')) hits.push(FORBIDDEN_LABEL[4].label)
    } else if (sub === 'restore') {
      const stagedOnly = flags.includes('--staged') && !flags.includes('--worktree')
      if (!stagedOnly) hits.push(FORBIDDEN_LABEL[5].label)
    } else if (sub === 'switch') {
      if (flags.some((a) => a === '--discard-changes' || a === '--force' || a === '-f')) hits.push(FORBIDDEN_LABEL[6].label)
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
    '破坏性 git 操作（reset --hard / clean -f / checkout -- / restore / switch --discard-changes）需用户点名具体文件清单并二次确认。\n'
  )
  process.exit(2)
})

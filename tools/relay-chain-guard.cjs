#!/usr/bin/env node
/**
 * relay-chain-guard.cjs — C30 · 接力链只读机检装置（写集白名单 + 链产物字符级校验）
 *
 * 口径真源：docs/relay/stage-1-inventory.md §3（输入面 / 输出协议 / 退出码）与 §4（正负例库）。
 * 本工具**只读**：不改工作树、不写锁、不起会话、不联网、零新增依赖。
 *
 * CLI
 * ---------------------------------------------------------------------------
 *   node tools/relay-chain-guard.cjs writeset [--ledger=docs/relay.json] [--stage=<id>]
 *       [--mode=cumulative|current] [--root=<dir>] [--paths-from=<file>]
 *       [--baseline-manifest=<file>] [--exempt=<path>]... [--exempt-file=<file>]...
 *   node tools/relay-chain-guard.cjs charcheck [--rules=utf8,fffd,bom,cr,control,group_label]
 *       [--allow-fffd] [--max-fffd=<n>] <file>...
 *   node tools/relay-chain-guard.cjs --selftest        # 固定条数正负例，不碰真仓库
 *
 * 输出（机器可读，每行一条；路径一律仓库相对正斜杠）
 * ---------------------------------------------------------------------------
 *   writeset: WRITESET_OK mode=<m> stage=<id> checked=<n> exempt=<n> ignored=0
 *             WRITESET_OUT_OF_SET path=<p> git=<M|A|D|R|??> source=<tracked|untracked|listed>
 *             WRITESET_LEDGER_ERROR reason=<r> [detail=<d>]
 *             WRITESET_INPUT_ERROR reason=<r>
 *   charcheck: CHAR_OK file=<p> bytes=<n> rules=<csv>
 *              CHAR_VIOLATION file=<p> rule=<r> line=<n> col=<n> detail=<d>
 *              CHAR_INPUT_ERROR file=<p> reason=<r>
 *
 * 退出码：writeset / charcheck 都是 0 全绿；1 有违规/越界；2 输入或台账不可用。
 *
 * 判据纪律（环 1 裁定）
 * ---------------------------------------------------------------------------
 *   - ⑨（U+2468）与 ⑹（U+2479）都是合法字符，**永不**按码点判红；
 *     group_label 只把「其他圈号 + 组」判为 CHAR_GROUP_LABEL_UNKNOWN。
 *   - U+FFFD 规则按文件施加（task.md 有 4 个历史取证 FFFD，默认目标不含它）。
 */
'use strict'

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync, spawnSync } = require('node:child_process')

const EXIT_OK = 0
const EXIT_HIT = 1
const EXIT_ERR = 2
const CHAR_RULES = ['utf8', 'fffd', 'bom', 'cr', 'control', 'group_label']

/* ---------------- 通用工具 ---------------- */

function toPosix(p) {
  return String(p).replace(/\\/g, '/')
}

function stripBom(s) {
  return s.charCodeAt(0) === 0xfeff ? s.slice(1) : s
}

function readJsonText(p) {
  return JSON.parse(stripBom(fs.readFileSync(p, 'utf8')))
}

function fmtLine(fields) {
  return fields.join(' ')
}

function lineColAt(text, idx) {
  let line = 1
  let col = 1
  for (let i = 0; i < idx && i < text.length; i++) {
    if (text[i] === '\n') {
      line += 1
      col = 1
    } else {
      col += 1
    }
  }
  return { line, col }
}

function resolveInput(file, root) {
  return path.isAbsolute(file) ? file : path.resolve(root, file)
}

/* ---------------- 参数解析 ---------------- */

function parseArgs(argv) {
  const opts = { exempt: [], exemptFile: [] }
  const positional = []
  let cmd = ''
  const valueFlags = new Set([
    'ledger', 'stage', 'mode', 'baseline-manifest', 'paths-from',
    'root', 'exempt', 'exempt-file', 'rules', 'max-fffd'
  ])
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (!arg.startsWith('-')) {
      if (!cmd && (arg === 'writeset' || arg === 'charcheck')) cmd = arg
      else positional.push(arg)
      continue
    }
    if (arg === '--selftest') { cmd = 'selftest'; continue }
    if (arg === '--help' || arg === '-h') { cmd = 'help'; continue }
    let key = arg.replace(/^--/, '')
    let val = null
    const eq = key.indexOf('=')
    if (eq >= 0) {
      val = key.slice(eq + 1)
      key = key.slice(0, eq)
    }
    if (key === 'allow-fffd') { opts.allowFffd = true; continue }
    if (!valueFlags.has(key)) throw new Error('unknown_flag=' + key)
    if (val === null) {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) {
        throw new Error('missing_value=' + key)
      }
      val = argv[++i]
    }
    if (key === 'exempt') opts.exempt.push(val)
    else if (key === 'exempt-file') opts.exemptFile.push(val)
    else if (key === 'baseline-manifest') opts.baselineManifest = val
    else if (key === 'paths-from') opts.pathsFrom = val
    else if (key === 'max-fffd') opts.maxFffd = val
    else opts[key.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = val
  }
  return { cmd, opts, positional }
}

/* ---------------- 豁免与白名单匹配 ---------------- */

function makeExempt(entries) {
  const exact = new Set()
  const dirs = []
  const recs = []
  for (const raw of entries) {
    const e = toPosix(String(raw).trim())
    if (!e) continue
    if (e.endsWith('/**')) recs.push(e.slice(0, -3))
    else if (e.endsWith('/')) dirs.push(e)
    else exact.add(e)
  }
  return { exact, dirs, recs }
}

function isAutoExemptPath(p) {
  const rel = toPosix(p)
  const base = rel.slice(rel.lastIndexOf('/') + 1)
  if (rel.startsWith('docs/relay/relay-spawn-output/')) return true
  if (/^docs\/relay\/next-relay-prompt[^/]*\.txt$/.test(rel)) return true
  if (/^docs\/relay\/p[^/]*\.json$/.test(rel)) return true
  if (base === '.relay.lock' || base.startsWith('.relay.lock.')) return true
  if (base === '.ledger.lock' || base === '.spawn-permit.json' || base === '.jobs.json') return true
  return false
}

function isExemptPath(rel, ex, autoEntries) {
  const p = toPosix(rel)
  if (isAutoExemptPath(p)) return true
  if (ex.exact.has(p)) return true
  for (const d of ex.dirs) if (p.startsWith(d)) return true
  for (const r of ex.recs) if (p === r || p.startsWith(r + '/')) return true
  for (const e of autoEntries) {
    if (p === e) return true
    if (e.endsWith('/') && p.startsWith(e)) return true
    if (e.endsWith('/**') && (p === e.slice(0, -3) || p.startsWith(e.slice(0, -3) + '/'))) return true
  }
  return false
}

function inWhitelist(rel, whitelist) {
  const p = toPosix(rel)
  for (const raw of whitelist) {
    const e = toPosix(raw)
    if (!e) continue
    if (e.endsWith('/**')) {
      const pre = e.slice(0, -3)
      if (p === pre || p.startsWith(pre + '/')) return true
    } else if (e.endsWith('/')) {
      if (p.startsWith(e)) return true
    } else if (p === e) {
      return true
    }
  }
  return false
}

function readLineList(file, root) {
  const abs = resolveInput(file, root)
  const text = fs.readFileSync(abs, 'utf8')
  return text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith('#'))
}

/* ---------------- 台账（只读） ---------------- */

function stageNumber(stage) {
  if (!stage || typeof stage !== 'object') return null
  const raw = String(stage.id !== undefined && stage.id !== null ? stage.id : stage.stage).trim()
  if (!raw) return null
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) ? n : null
}

function loadLedger(absPath) {
  let doc
  try {
    doc = readJsonText(absPath)
  } catch (e) {
    return { error: 'ledger_unreadable', detail: e && e.message ? e.message : String(e) }
  }
  if (!doc || typeof doc !== 'object') return { error: 'ledger_not_an_object' }
  if (!Array.isArray(doc.stages)) return { error: 'stages_not_an_array' }
  return { doc }
}

function selectStages(doc, target, mode) {
  const numbered = doc.stages.map((stage) => ({ stage, num: stageNumber(stage) }))
  const targetHits = numbered.filter((x) => x.num === target)
  if (targetHits.length === 0) return { error: 'stage_not_found', detail: 'stage=' + target }
  const selected = mode === 'current'
    ? targetHits
    : numbered.filter((x) => x.num !== null && x.num <= target)
  const whitelist = []
  for (const item of selected) {
    if (!Array.isArray(item.stage.write_set)) {
      return { error: 'write_set_not_an_array', detail: 'stage=' + item.num }
    }
    for (const entry of item.stage.write_set) {
      if (typeof entry !== 'string') {
        return { error: 'write_set_entry_not_a_string', detail: 'stage=' + item.num }
      }
      const norm = toPosix(entry.trim())
      if (norm) whitelist.push(norm)
    }
  }
  return { whitelist: [...new Set(whitelist)] }
}

/* ---------------- 工作树改动来源 ---------------- */

function gitChanges(root) {
  const out = execFileSync(
    'git',
    ['-C', root, 'status', '--porcelain=v1', '-z', '--untracked-files=all'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
  )
  const chunks = out.split('\0')
  const changes = []
  for (let i = 0; i < chunks.length; i++) {
    const rec = chunks[i]
    if (!rec || rec.length < 4) continue
    const x = rec[0]
    const y = rec[1]
    const file = rec.slice(3)
    const untracked = x === '?'
    const code = untracked ? '??' : (x !== ' ' ? x : y)
    changes.push({ path: file, git: code, source: untracked ? 'untracked' : 'tracked' })
    if (x === 'R' || y === 'R' || x === 'C' || y === 'C') {
      const oldPath = chunks[i + 1]
      if (oldPath) {
        changes.push({ path: oldPath, git: 'R', source: 'tracked' })
        i += 1
      }
    }
  }
  return changes
}

/* ---------------- writeset 子命令 ---------------- */

function runWriteset(opts) {
  let root
  try {
    root = opts.root
      ? path.resolve(opts.root)
      : execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim()
  } catch (e) {
    console.log('WRITESET_INPUT_ERROR reason=root_unresolvable')
    return EXIT_ERR
  }

  const mode = opts.mode ? String(opts.mode).trim() : 'cumulative'
  if (mode !== 'cumulative' && mode !== 'current') {
    console.log('WRITESET_INPUT_ERROR reason=bad_mode value=' + mode)
    return EXIT_ERR
  }

  const ledgerAbs = resolveInput(opts.ledger || 'docs/relay.json', root)
  let ledgerRel = toPosix(path.relative(root, ledgerAbs))
  if (ledgerRel.startsWith('..')) ledgerRel = ''

  const loaded = loadLedger(ledgerAbs)
  if (loaded.error) {
    console.log(fmtLine(['WRITESET_LEDGER_ERROR', 'reason=' + loaded.error,
      loaded.detail ? 'detail=' + loaded.detail : '']))
    return EXIT_ERR
  }
  const doc = loaded.doc

  let target
  if (opts.stage !== undefined) {
    target = Number.parseInt(String(opts.stage).trim(), 10)
  } else {
    target = Number.parseInt(String(doc.current_stage).trim(), 10)
  }
  if (!Number.isFinite(target)) {
    console.log('WRITESET_LEDGER_ERROR reason=stage_not_an_integer')
    return EXIT_ERR
  }

  const selected = selectStages(doc, target, mode)
  if (selected.error) {
    console.log(fmtLine(['WRITESET_LEDGER_ERROR', 'reason=' + selected.error,
      selected.detail ? 'detail=' + selected.detail : '']))
    return EXIT_ERR
  }

  let changes
  if (opts.pathsFrom) {
    try {
      changes = readLineList(opts.pathsFrom, root).map((p) => ({
        path: toPosix(p), git: '??', source: 'listed'
      }))
    } catch (e) {
      console.log('WRITESET_INPUT_ERROR reason=paths_from_unreadable')
      return EXIT_ERR
    }
  } else {
    try {
      changes = gitChanges(root)
    } catch (e) {
      console.log('WRITESET_INPUT_ERROR reason=git_status_failed')
      return EXIT_ERR
    }
  }

  const extraEntries = [...opts.exempt]
  try {
    for (const f of opts.exemptFile) extraEntries.push(...readLineList(f, root))
    if (opts.baselineManifest) extraEntries.push(...readLineList(opts.baselineManifest, root))
  } catch (e) {
    console.log('WRITESET_INPUT_ERROR reason=exempt_file_unreadable')
    return EXIT_ERR
  }
  const autoEntries = [ledgerRel, toPosix(String(doc.plan_doc || '').trim())].filter(Boolean)
  const ex = makeExempt(extraEntries)

  let checked = 0
  let exemptCount = 0
  const outOfSet = []
  for (const change of changes) {
    const rel = toPosix(change.path)
    if (ledgerRel && rel === ledgerRel) { exemptCount += 1; continue }
    if (isExemptPath(rel, ex, autoEntries)) { exemptCount += 1; continue }
    checked += 1
    if (!inWhitelist(rel, selected.whitelist)) outOfSet.push(change)
  }

  if (outOfSet.length === 0) {
    console.log(fmtLine(['WRITESET_OK', 'mode=' + mode, 'stage=' + target,
      'checked=' + checked, 'exempt=' + exemptCount, 'ignored=0']))
    return EXIT_OK
  }
  for (const hit of outOfSet) {
    console.log(fmtLine(['WRITESET_OUT_OF_SET', 'path=' + toPosix(hit.path),
      'git=' + hit.git, 'source=' + hit.source]))
  }
  return EXIT_HIT
}

/* ---------------- charcheck 子命令 ---------------- */

function firstInvalidUtf8(buf) {
  let i = 0
  while (i < buf.length) {
    const b = buf[i]
    if (b < 0x80) { i += 1; continue }
    let need
    if (b >= 0xc2 && b <= 0xdf) need = 1
    else if (b >= 0xe0 && b <= 0xef) need = 2
    else if (b >= 0xf0 && b <= 0xf4) need = 3
    else return i
    if (i + need >= buf.length) return i
    for (let k = 1; k <= need; k++) {
      if ((buf[i + k] & 0xc0) !== 0x80) return i
    }
    i += need + 1
  }
  return -1
}

function runCharcheck(opts, files) {
  if (files.length === 0) {
    console.log('CHAR_INPUT_ERROR file= reason=no_files')
    return EXIT_ERR
  }
  const requested = String(opts.rules || CHAR_RULES.join(',')).split(',')
    .map((s) => s.trim()).filter(Boolean)
  for (const r of requested) {
    if (!CHAR_RULES.includes(r)) {
      console.log('CHAR_INPUT_ERROR file= reason=unknown_rule value=' + r)
      return EXIT_ERR
    }
  }
  const active = opts.allowFffd ? requested.filter((r) => r !== 'fffd') : requested
  let maxFffd = 0
  if (opts.maxFffd !== undefined) {
    maxFffd = Number.parseInt(String(opts.maxFffd).trim(), 10)
    if (!Number.isFinite(maxFffd) || maxFffd < 0) {
      console.log('CHAR_INPUT_ERROR file= reason=bad_max_fffd')
      return EXIT_ERR
    }
  }
  const activeCsv = active.join(',')
  let sawViolation = false
  let sawInputError = false

  for (const file of files) {
    let buf
    try {
      buf = fs.readFileSync(file)
    } catch (e) {
      console.log(fmtLine(['CHAR_INPUT_ERROR', 'file=' + toPosix(file),
        'reason=unreadable']))
      sawInputError = true
      continue
    }
    const violations = []
    let text = ''
    let utf8Ok = true
    try {
      text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(buf)
    } catch (e) {
      utf8Ok = false
      const at = firstInvalidUtf8(buf)
      const line = at < 0 ? 0 : 1
      violations.push({ rule: 'utf8', line, col: at < 0 ? 0 : at + 1, detail: 'invalid_utf8' })
    }
    if (utf8Ok && active.includes('utf8')) {
      if (!Buffer.from(text, 'utf8').equals(buf)) {
        violations.push({ rule: 'utf8', line: 0, col: 0, detail: 'roundtrip_mismatch' })
      }
    }
    if (active.includes('bom') && buf.length >= 3 &&
        buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
      violations.push({ rule: 'bom', line: 1, col: 1, detail: 'utf8_bom' })
    }
    if (utf8Ok) {
      if (active.includes('fffd')) {
        const idx = text.indexOf('\uFFFD')
        let count = 0
        for (let i = idx; i >= 0; i = text.indexOf('\uFFFD', i + 1)) count += 1
        if (count > maxFffd) {
          const pos = lineColAt(text, idx)
          violations.push({ rule: 'fffd', line: pos.line, col: pos.col, detail: 'count=' + count })
        }
      }
      if (active.includes('cr')) {
        const idx = text.indexOf('\r')
        if (idx >= 0) {
          const pos = lineColAt(text, idx)
          violations.push({ rule: 'cr', line: pos.line, col: pos.col, detail: 'carriage_return' })
        }
      }
      if (active.includes('control')) {
        for (let i = 0; i < text.length; i++) {
          const code = text.charCodeAt(i)
          const isC0 = code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d
          if (isC0) {
            const pos = lineColAt(text, i)
            violations.push({ rule: 'control', line: pos.line, col: pos.col,
              detail: 'cp=U+' + code.toString(16).toUpperCase().padStart(4, '0') })
            break
          }
        }
      }
      if (active.includes('group_label')) {
        const re = /([\u2460-\u2473\u2474-\u2487])\s*组/g
        let m
        while ((m = re.exec(text)) !== null) {
          const cp = m[1].codePointAt(0)
          if (cp === 0x2468 || cp === 0x2479) continue
          const pos = lineColAt(text, m.index)
          violations.push({ rule: 'group_label', line: pos.line, col: pos.col,
            detail: 'CHAR_GROUP_LABEL_UNKNOWN cp=U+' +
              cp.toString(16).toUpperCase().padStart(4, '0') })
        }
      }
    }
    if (violations.length === 0) {
      console.log(fmtLine(['CHAR_OK', 'file=' + toPosix(file),
        'bytes=' + buf.length, 'rules=' + activeCsv]))
    } else {
      sawViolation = true
      for (const v of violations) {
        console.log(fmtLine(['CHAR_VIOLATION', 'file=' + toPosix(file),
          'rule=' + v.rule, 'line=' + v.line, 'col=' + v.col, 'detail=' + v.detail]))
      }
    }
  }

  if (sawInputError) return EXIT_ERR
  if (sawViolation) return EXIT_HIT
  return EXIT_OK
}

/* ---------------- 自测（固定条数，正负例齐全） ---------------- */

const SELFTEST_EXPECTED_CHECKS = 46

function runSelftest() {
  let pass = 0
  let total = 0
  const failures = []
  const check = (name, ok, detail) => {
    total += 1
    if (ok) {
      pass += 1
      console.log('  PASS ' + name)
    } else {
      const line = name + (detail ? ' :: ' + detail : '')
      failures.push(line)
      console.log('  FAIL ' + line)
    }
  }

  const base = fs.existsSync('C:/Temp') ? 'C:/Temp' : os.tmpdir()
  const workDir = path.join(base, 'c30-relay-guard-selftest-' + process.pid)
  fs.mkdirSync(workDir, { recursive: true })

  const git = (dir, args) => execFileSync(
    'git', ['-C', dir, '-c', 'commit.gpgsign=false', ...args],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
  )
  const writeFile = (dir, rel, body) => {
    const abs = path.join(dir, rel)
    fs.mkdirSync(path.dirname(abs), { recursive: true })
    fs.writeFileSync(abs, body)
  }
  const makeRepo = (name, files, ignoreLines) => {
    const dir = fs.mkdtempSync(path.join(workDir, 'repo-' + name + '-'))
    git(dir, ['init', '-q'])
    git(dir, ['config', 'user.email', 'selftest@example.invalid'])
    git(dir, ['config', 'user.name', 'c30-selftest'])
    for (const [rel, body] of Object.entries(files)) writeFile(dir, rel, body)
    if (ignoreLines && ignoreLines.length) {
      writeFile(dir, '.gitignore', ignoreLines.join('\n') + '\n')
    }
    git(dir, ['add', '-A'])
    git(dir, ['commit', '-q', '-m', 'init'])
    return dir
  }
  const run = (args) => spawnSync(process.execPath, [__filename, ...args], { encoding: 'utf8' })
  const both = (r) => (r.stdout || '') + (r.stderr || '')

  const baseLedger = {
    plan_doc: 'plan.md',
    current_stage: 2,
    stages: [
      { id: '1', title: 't1', write_set: ['a.txt', 'docs/', 'next-relay-prompt.txt'] },
      { id: '2', title: 't2', write_set: ['b.txt', 'new.txt'] }
    ]
  }
  const ledgerFor = (dir) => {
    const p = path.join(dir, 'c30-fake-ledger.json')
    fs.writeFileSync(p, JSON.stringify(baseLedger, null, 2) + '\n')
    return p
  }
  const tracked = { 'a.txt': 'a\n', 'b.txt': 'b\n', 'c.txt': 'c\n' }
  let r

  /* P1: 写集内已跟踪文件改动，当前环 1 模式 */
  const p1 = makeRepo('p1', tracked)
  writeFile(p1, 'a.txt', 'a changed\n')
  r = run(['writeset', '--root', p1, '--ledger', ledgerFor(p1), '--stage', '1'])
  check('P1 exit 0', r.status === 0, 'status=' + r.status + ' out=' + both(r).trim())
  check('P1 WRITESET_OK', both(r).includes('WRITESET_OK'))

  /* P2: 写集内新增未跟踪文件 */
  const p2 = makeRepo('p2', tracked)
  writeFile(p2, 'new.txt', 'new\n')
  r = run(['writeset', '--root', p2, '--ledger', ledgerFor(p2), '--stage', '2'])
  check('P2 untracked in set exit 0', r.status === 0, 'status=' + r.status)
  check('P2 WRITESET_OK', both(r).includes('WRITESET_OK'))

  /* P3: 累积模式，前序环写集内文件改动不误报 */
  const p3 = makeRepo('p3', tracked)
  writeFile(p3, 'a.txt', 'a changed\n')
  r = run(['writeset', '--root', p3, '--ledger', ledgerFor(p3), '--stage', '2'])
  check('P3 cumulative prior ring exit 0', r.status === 0,
    'status=' + r.status + ' out=' + both(r).trim())

  /* P4: 目录前缀写集条目 */
  const p4 = makeRepo('p4', tracked)
  writeFile(p4, 'docs/x.md', 'x\n')
  r = run(['writeset', '--root', p4, '--ledger', ledgerFor(p4), '--stage', '2'])
  check('P4 dir prefix exit 0', r.status === 0, 'status=' + r.status)
  check('P4 WRITESET_OK', both(r).includes('WRITESET_OK'))

  /* N1: 写集外已跟踪文件改动 */
  const n1 = makeRepo('n1', tracked)
  writeFile(n1, 'c.txt', 'c changed\n')
  r = run(['writeset', '--root', n1, '--ledger', ledgerFor(n1), '--stage', '2'])
  check('N1 tracked out of set exit 1', r.status === 1, 'status=' + r.status)
  check('N1 reports c.txt', both(r).includes('WRITESET_OUT_OF_SET path=c.txt'))

  /* N2: 写集外未跟踪新文件 */
  const n2 = makeRepo('n2', tracked)
  writeFile(n2, 'd.txt', 'd\n')
  r = run(['writeset', '--root', n2, '--ledger', ledgerFor(n2), '--stage', '2'])
  check('N2 untracked out of set exit 1', r.status === 1, 'status=' + r.status)
  check('N2 reports d.txt untracked',
    both(r).includes('path=d.txt') && both(r).includes('source=untracked'))

  /* N3: .gitignore 命中项天然排除 */
  const n3 = makeRepo('n3', tracked, ['*.log'])
  writeFile(n3, 'e.log', 'log\n')
  r = run(['writeset', '--root', n3, '--ledger', ledgerFor(n3), '--stage', '2'])
  check('N3 ignored file exit 0', r.status === 0, 'status=' + r.status)
  check('N3 no e.log report', !both(r).includes('e.log'))

  /* N4: 显式 --exempt */
  const n4 = makeRepo('n4', tracked)
  writeFile(n4, 'd.txt', 'd\n')
  r = run(['writeset', '--root', n4, '--ledger', ledgerFor(n4), '--stage', '2', '--exempt', 'd.txt'])
  check('N4 exempt exit 0', r.status === 0, 'status=' + r.status + ' out=' + both(r).trim())

  /* N5: current 模式 + 前序改动 => 报告（文档化行为） */
  const n5 = makeRepo('n5', tracked)
  writeFile(n5, 'a.txt', 'a changed\n')
  r = run(['writeset', '--root', n5, '--ledger', ledgerFor(n5), '--stage', '2', '--mode', 'current'])
  check('N5 current mode exit 1', r.status === 1, 'status=' + r.status)
  check('N5 current mode reports a.txt', both(r).includes('path=a.txt'))

  /* 台账：阶段不存在 */
  const l1 = makeRepo('l1', tracked)
  r = run(['writeset', '--root', l1, '--ledger', ledgerFor(l1), '--stage', '9'])
  check('ledger missing stage exit 2', r.status === 2, 'status=' + r.status)
  check('ledger missing stage error line', both(r).includes('WRITESET_LEDGER_ERROR'))

  /* 输入：路径清单不可读 */
  r = run(['writeset', '--root', l1, '--ledger', ledgerFor(l1), '--stage', '2',
    '--paths-from', path.join(l1, 'missing-paths.txt')])
  check('input missing paths exit 2', r.status === 2, 'status=' + r.status)
  check('input missing paths error line', both(r).includes('WRITESET_INPUT_ERROR'))

  /* 重命名：新旧两路径都检查 */
  const ren = makeRepo('ren', { 'old.txt': 'old\n' })
  const renLedger = {
    plan_doc: 'plan.md',
    current_stage: 1,
    stages: [{ id: '1', title: 'r', write_set: ['renamed.txt'] }]
  }
  const renLedgerPath = path.join(ren, 'ren-ledger.json')
  fs.writeFileSync(renLedgerPath, JSON.stringify(renLedger, null, 2) + '\n')
  git(ren, ['mv', 'old.txt', 'renamed.txt'])
  r = run(['writeset', '--root', ren, '--ledger', renLedgerPath, '--stage', '1'])
  check('rename exit 1 (old path outside set)', r.status === 1, 'status=' + r.status)
  check('rename reports old path', both(r).includes('path=old.txt'))

  /* 字符校验 */
  const charDir = path.join(workDir, 'chars')
  fs.mkdirSync(charDir, { recursive: true })
  const cf = (name, data) => {
    const p = path.join(charDir, name)
    fs.writeFileSync(p, data)
    return p
  }

  const c1 = cf('c1-ok.md', Buffer.from('hello 世界\n', 'utf8'))
  r = run(['charcheck', c1])
  check('C1 normal utf8 exit 0', r.status === 0, 'status=' + r.status)
  check('C1 CHAR_OK', both(r).includes('CHAR_OK'))

  const c2 = cf('c2-label.md', Buffer.from('plan ⑨ 组 vs code ⑹ 组\n', 'utf8'))
  r = run(['charcheck', c2])
  check('C2 legal ⑨/⑹ mixed exit 0', r.status === 0,
    'status=' + r.status + ' out=' + both(r).trim())

  // Built from a code point on purpose: a literal circled digit in this file
  // would make the tool fail its own charcheck.
  const c3 = cf('c3-unknown.md',
    Buffer.from('bad ' + String.fromCodePoint(0x2467) + ' 组\n', 'utf8'))
  r = run(['charcheck', c3])
  check('C3 unknown label exit 1', r.status === 1, 'status=' + r.status)
  check('C3 CHAR_GROUP_LABEL_UNKNOWN', both(r).includes('CHAR_GROUP_LABEL_UNKNOWN'))

  const c4 = cf('c4-fffd.md', Buffer.from('bad \uFFFD char\n', 'utf8'))
  r = run(['charcheck', c4])
  check('C4 FFFD exit 1', r.status === 1, 'status=' + r.status)
  check('C4 rule=fffd', both(r).includes('rule=fffd'))

  const c5a = cf('c5a-bom.md', Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('x\n')]))
  r = run(['charcheck', c5a])
  check('C5 BOM exit 1', r.status === 1, 'status=' + r.status)
  check('C5 rule=bom', both(r).includes('rule=bom'))

  const c5b = cf('c5b-cr.md', Buffer.from('a\r\nb\n', 'utf8'))
  r = run(['charcheck', c5b])
  check('C5 CR exit 1', r.status === 1, 'status=' + r.status)
  check('C5 rule=cr', both(r).includes('rule=cr'))

  const c5c = cf('c5c-nul.md', Buffer.from('a\x00b\n', 'utf8'))
  r = run(['charcheck', c5c])
  check('C5 NUL exit 1', r.status === 1, 'status=' + r.status)
  check('C5 rule=control', both(r).includes('rule=control'))

  const c6 = cf('c6-badutf8.bin', Buffer.from([0xc3, 0x28]))
  r = run(['charcheck', c6])
  check('C6 invalid utf8 exit 1', r.status === 1, 'status=' + r.status)
  check('C6 rule=utf8', both(r).includes('rule=utf8'))

  const c7 = cf('c7-task-like.md', Buffer.from('a \uFFFD b \uFFFD c \uFFFD d \uFFFD\n', 'utf8'))
  r = run(['charcheck', c7])
  check('C7 4x FFFD default exit 1', r.status === 1, 'status=' + r.status)
  check('C7 count=4', both(r).includes('rule=fffd') && both(r).includes('count=4'))
  r = run(['charcheck', '--allow-fffd', c7])
  check('C7 allow-fffd exit 0', r.status === 0, 'status=' + r.status)
  r = run(['charcheck', '--max-fffd', '4', c7])
  check('C8 max-fffd 4 exit 0', r.status === 0, 'status=' + r.status)

  r = run(['charcheck', path.join(charDir, 'does-not-exist.md')])
  check('charcheck missing file exit 2', r.status === 2, 'status=' + r.status)
  check('charcheck missing file error line', both(r).includes('CHAR_INPUT_ERROR'))

  /* H1: C29 历史复算 —— 四环并集 + 链环改动清单，仅 task.md 越界 */
  const replayDir = path.join(workDir, 'replay')
  fs.mkdirSync(replayDir, { recursive: true })
  const c29Ledger = {
    plan_doc: 'docs/plan-relay-next26.md',
    current_stage: 4,
    stages: [
      { id: '1', title: 'c29 ring1', write_set: [
        'docs/relay/stage-1-inventory.md', 'docs/relay/stage-1-c28-inventory.md',
        'docs/relay/c29-stage1-append.json', 'docs/relay/c29-stage1-done.json',
        'docs/relay/next-relay-prompt.txt'] },
      { id: '2', title: 'c29 ring2', write_set: [
        'docs/relay/relay-spawn.ps1', 'docs/relay/stage-2-inventory.md',
        'docs/relay/stage-2-c28-inventory.md', 'docs/relay/c29-stage2-append.json',
        'docs/relay/c29-stage2-done.json', 'docs/relay/next-relay-prompt.txt',
        'docs/PS-ENCODING-SOP.md', 'tools/ps-decode-selftest.cjs',
        'tools/relay-capture-encoding-selftest.ps1',
        'tools/relay-capture-encoding-selftest.cjs'] },
      { id: '3', title: 'c29 ring3', write_set: [
        'docs/relay/stage-3-inventory.md', 'docs/relay/stage-3-c28-inventory.md',
        'docs/relay/c29-stage3-append.json', 'docs/relay/c29-stage3-done.json',
        'docs/relay/next-relay-prompt.txt', 'docs/PS-ENCODING-SOP.md'] },
      { id: '4', title: 'c29 ring4', write_set: [
        'docs/relay/stage-4-inventory.md', 'docs/relay/stage-4-c28-inventory.md',
        'docs/relay/c29-stage4-append.json', 'docs/relay/c29-stage4-done.json'] }
    ]
  }
  const c29LedgerPath = path.join(replayDir, 'c29-ledger.json')
  fs.writeFileSync(c29LedgerPath, JSON.stringify(c29Ledger, null, 2) + '\n')
  const replayPaths = [
    'task.md',
    'docs/PS-ENCODING-SOP.md',
    'docs/relay/stage-1-inventory.md',
    'docs/relay/stage-4-c28-inventory.md',
    'docs/relay/c29-stage2-append.json',
    'tools/ps-decode-selftest.cjs'
  ]
  const replayPathsFile = path.join(replayDir, 'c29-paths.txt')
  fs.writeFileSync(replayPathsFile, replayPaths.join('\n') + '\n')
  r = run(['writeset', '--root', replayDir, '--ledger', c29LedgerPath,
    '--stage', '4', '--paths-from', replayPathsFile])
  const replayOut = both(r).split(/\r?\n/).filter((l) => l.startsWith('WRITESET_OUT_OF_SET'))
  check('H1 replay exit 1', r.status === 1, 'status=' + r.status)
  check('H1 replay flags task.md', replayOut.some((l) => l.includes('path=task.md')))
  check('H1 replay flags exactly one path', replayOut.length === 1,
    'out=' + JSON.stringify(replayOut))

  console.log('=== relay-chain-guard selftest: PASS ' + pass + ' / ' + total)
  if (total !== SELFTEST_EXPECTED_CHECKS) {
    console.log('SELFTEST_COUNT_MISMATCH expected=' + SELFTEST_EXPECTED_CHECKS + ' actual=' + total)
    return EXIT_HIT
  }
  if (failures.length > 0) {
    for (const f of failures) console.log('  FAILED: ' + f)
    return EXIT_HIT
  }
  return EXIT_OK
}

/* ---------------- CLI ---------------- */

function usage() {
  console.log('usage: node tools/relay-chain-guard.cjs {writeset|charcheck|--selftest} [options]')
  console.log('  writeset  --ledger=docs/relay.json --stage=<id> --mode=cumulative|current')
  console.log('            --root=<dir> --paths-from=<file> --baseline-manifest=<file>')
  console.log('            --exempt=<path> --exempt-file=<file>')
  console.log('  charcheck --rules=utf8,fffd,bom,cr,control,group_label --allow-fffd --max-fffd=<n> <file>...')
}

function main(argv) {
  let parsed
  try {
    parsed = parseArgs(argv)
  } catch (e) {
    console.log('INPUT_ERROR reason=' + (e && e.message ? e.message : String(e)))
    return EXIT_ERR
  }
  const { cmd, opts, positional } = parsed
  if (cmd === 'writeset') {
    try {
      return runWriteset(opts)
    } catch (e) {
      console.log('WRITESET_INPUT_ERROR reason=unhandled detail=' + (e && e.message ? e.message : ''))
      return EXIT_ERR
    }
  }
  if (cmd === 'charcheck') {
    try {
      return runCharcheck(opts, positional)
    } catch (e) {
      console.log('CHAR_INPUT_ERROR file= reason=unhandled')
      return EXIT_ERR
    }
  }
  if (cmd === 'selftest') return runSelftest()
  usage()
  return cmd === '' ? EXIT_ERR : EXIT_OK
}

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2))
}

module.exports = {
  parseArgs,
  stageNumber,
  selectStages,
  inWhitelist,
  makeExempt,
  isExemptPath,
  gitChanges,
  runWriteset,
  runCharcheck,
  runSelftest,
  main
}
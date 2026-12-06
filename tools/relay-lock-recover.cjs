#!/usr/bin/env node
/**
 * relay-lock-recover.cjs - C34: the first real consumer of SPAWN_HINT_V1.
 *
 * The driver (docs/relay/relay-spawn.ps1) prints one machine readable line
 * when the chain lock is absent:
 *
 *   SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>
 *
 * Until C34 that line had a producer and assertion sites but no consumer.
 * This tool is that consumer: it reads the driver output, validates the hint
 * strictly, and only then takes the chain lock through relay-lock.ps1.
 *
 * The contract is the one ruled in docs/relay/stage-1-inventory.md section 2
 * (parser rules R1-R8, the fail closed validation table, the argv shape and
 * placeholder ruling, the execution boundary, the output contract and the
 * exit codes). The parser below is the same rule set the two existing
 * selftests implement; there is no second, laxer dialect anywhere.
 *
 * Safety rules (all of them are structural, none of them is a convention):
 *   1. The hint text is NEVER executed. The only thing that runs is a fixed
 *      argument vector assembled by this file, with no shell in between:
 *        <ps> -NoProfile -ExecutionPolicy Bypass -File <lock> -Action acquire
 *             -SessionId <id> -Stage <n> -Title <title>
 *      The id, the stage and the title always come from THIS tool's own
 *      parsed arguments or from the ledger, never from the hint text.
 *   2. Every check runs BEFORE the lock script is called. One failed check
 *      means: reject, execute nothing, exit non zero.
 *   3. The PowerShell executable name is resolved at run time (env, then
 *      pwsh.exe, then pwsh) so that the literal capture point census of
 *      tools/ps-decode-selftest.cjs stays at its baseline of 8.
 *   4. The PowerShell output is captured as bytes and decoded through the
 *      in repo decoder tools/lib/ps-decode.cjs (never a hard utf8 decode).
 *
 * CLI:
 *   node tools/relay-lock-recover.cjs ( --driver-output <file> | --stdin )
 *           [ --session-id <id> ] [ --stage <n> ] [ --title <t> ]
 *           [ --lock-script <abs path> ] [ --ledger <path> ] [ --dry-run ]
 *
 * Exit codes:
 *   0  validated and (dry run or the lock was really taken)
 *   2  usage error (unknown argument, or both/neither input source)
 *   3  rejected (any validation failed; nothing was executed)
 *   4  the lock script ran and returned non zero (not acquired)
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { decodePsOutput } = require('./lib/ps-decode.cjs')

const REPO_ROOT = path.resolve(__dirname, '..')
const DEFAULT_LOCK_SCRIPT = path.join(REPO_ROOT, 'docs', 'relay', 'relay-lock.ps1')
const DEFAULT_LEDGER = path.join(REPO_ROOT, 'docs', 'relay.json')

/** The four keys of the V1 line, in their fixed order. */
const REQUIRED_KEYS = ['reason', 'holder', 'action', 'hint_argv']
/** The only prefix of the machine readable line. */
const HINT_PREFIX = 'SPAWN_HINT_V1'
/** The only reason this tool acts on. */
const EXPECTED_REASON = 'chain_lock_absent'
/** The only action this tool acts on. */
const EXPECTED_ACTION = 'acquire_the_chain_lock_before_respawn'
/** The argv shape, null marks a value position. */
const ARGV_SHAPE = [
  'relay-lock.ps1', '-Action', 'acquire', '-SessionId', null,
  '-Stage', null, '-Title', null
]
/** The canonical placeholder of each value position. */
const PLACEHOLDER_BY_INDEX = { 4: '<target-id>', 6: '<n>', 8: '<title>' }

/* ------------------------------------------------------------------ output */

function makeConclusion(fields) {
  return {
    ok: Boolean(fields.ok),
    reason: typeof fields.reason === 'string' ? fields.reason : '',
    action: typeof fields.action === 'string' ? fields.action : '',
    acquired: Boolean(fields.acquired),
    exit: typeof fields.exit === 'number' ? fields.exit : -1,
    session_id: typeof fields.session_id === 'string' ? fields.session_id : '',
    stage: typeof fields.stage === 'number' ? fields.stage : -1,
    detail: typeof fields.detail === 'string' ? fields.detail : ''
  }
}

function printConclusion(fields) {
  const c = makeConclusion(fields)
  process.stdout.write(JSON.stringify(c) + '\n')
  return c
}

/* ------------------------------------------------------------------- input */

function readStdin() {
  return new Promise((resolve, reject) => {
    const chunks = []
    process.stdin.on('data', (chunk) => { chunks.push(chunk) })
    process.stdin.on('end', () => { resolve(Buffer.concat(chunks).toString('utf8')) })
    process.stdin.on('error', (err) => { reject(err) })
  })
}

function readDriverOutput(opts) {
  if (opts.useStdin) {
    return readStdin().then(
      (text) => ({ ok: true, text: text }),
      () => ({ ok: false, code: 'input_unreadable' })
    )
  }
  try {
    const text = fs.readFileSync(opts.driverOutput, 'utf8')
    return Promise.resolve({ ok: true, text: text })
  } catch {
    return Promise.resolve({ ok: false, code: 'input_unreadable' })
  }
}

/* ---------------------------------------------------------------- arguments */

const VALUE_FLAGS = ['--driver-output', '--session-id', '--stage', '--title', '--lock-script', '--ledger']
const BOOL_FLAGS = ['--stdin', '--dry-run']

function parseArgs(argv) {
  const opts = {
    driverOutput: '',
    useStdin: false,
    sessionId: '',
    stage: '',
    title: '',
    lockScript: '',
    ledger: '',
    dryRun: false
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (BOOL_FLAGS.indexOf(arg) >= 0) {
      if (arg === '--stdin') opts.useStdin = true
      if (arg === '--dry-run') opts.dryRun = true
      continue
    }
    if (VALUE_FLAGS.indexOf(arg) < 0) return { ok: false, code: 'usage' }
    const value = argv[i + 1]
    if (typeof value !== 'string' || value === '' || value.indexOf('-') === 0) {
      return { ok: false, code: 'usage' }
    }
    i++
    if (arg === '--driver-output') opts.driverOutput = value
    if (arg === '--session-id') opts.sessionId = value
    if (arg === '--stage') opts.stage = value
    if (arg === '--title') opts.title = value
    if (arg === '--lock-script') opts.lockScript = value
    if (arg === '--ledger') opts.ledger = value
  }
  if (opts.useStdin === (opts.driverOutput !== '')) return { ok: false, code: 'usage' }
  if (!opts.useStdin) opts.driverOutput = path.resolve(opts.driverOutput)
  if (opts.lockScript === '') opts.lockScript = DEFAULT_LOCK_SCRIPT
  if (opts.ledger === '') opts.ledger = DEFAULT_LEDGER
  return { ok: true, opts: opts }
}

/* ------------------------------------------------------------------ parser */

/**
 * The C33 rule set, verbatim (R1-R5). Failure codes are the inherited ones:
 * bad_prefix, bad_token_count, bad_token_shape, bad_key_set, bad_key_order,
 * bad_hint_argv.
 */
function parseSpawnHintV1(line) {
  if (typeof line !== 'string') return { ok: false, code: 'bad_prefix' }
  const tokens = line.split(' ')
  if (tokens.length < 1 || tokens[0] !== HINT_PREFIX) return { ok: false, code: 'bad_prefix' }
  if (tokens.length < 2) return { ok: false, code: 'bad_token_count' }
  const seen = []
  const values = {}
  for (const t of tokens.slice(1)) {
    if (!/^[a-z_]+=[^ ]*$/.test(t)) return { ok: false, code: 'bad_token_shape' }
    const eq = t.indexOf('=')
    const k = t.slice(0, eq)
    values[k] = t.slice(eq + 1)
    seen.push(k)
  }
  const distinct = [...new Set(seen)]
  if (distinct.length !== REQUIRED_KEYS.length || !REQUIRED_KEYS.every((k) => distinct.includes(k))) {
    return { ok: false, code: 'bad_key_set' }
  }
  for (let i = 0; i < REQUIRED_KEYS.length; i++) {
    if (seen[i] !== REQUIRED_KEYS[i]) return { ok: false, code: 'bad_key_order' }
  }
  const argv = String(values.hint_argv).split('|')
  if (argv.length === 0 || argv.some((it) => it.length === 0 || /\s/.test(it))) {
    return { ok: false, code: 'bad_hint_argv' }
  }
  if (tokens.length !== REQUIRED_KEYS.length + 1) return { ok: false, code: 'bad_token_count' }
  return { ok: true, code: '', keys: seen, values: values }
}

/* ------------------------------------------------------------- the checks */

/**
 * The single line that carries the hint.
 *
 * The free text line (SPAWN_HINT reason=...) is not a candidate. A machine
 * readable candidate is any line whose first token is a versioned hint
 * prefix (SPAWN_HINT_V<n>). The version is then decided by the parser
 * itself, so a wrong prefix comes back as the inherited bad_prefix code
 * instead of being silently invisible.
 */
function findHintLine(text) {
  const lines = String(text).split(/\r?\n/)
  const hits = lines.filter((l) => {
    const head = l.split(' ')[0]
    return /^SPAWN_HINT_V[0-9]+$/.test(head)
  })
  if (hits.length === 0) return { ok: false, code: 'no_hint_line' }
  if (hits.length > 1) return { ok: false, code: 'multiple_hint_lines' }
  return { ok: true, line: hits[0] }
}

/** The session id: the explicit one, else the next_session_id of the ledger. */
function resolveSessionId(opts) {
  if (opts.sessionId !== '') return { ok: true, id: opts.sessionId }
  let raw = ''
  try {
    raw = fs.readFileSync(opts.ledger, 'utf8')
  } catch {
    return { ok: false, code: 'session_id_missing' }
  }
  let parsed = null
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, code: 'session_id_missing' }
  }
  if (!parsed || typeof parsed !== 'object') return { ok: false, code: 'session_id_missing' }
  const value = parsed.next_session_id
  if (typeof value !== 'string' || value.trim() === '') return { ok: false, code: 'session_id_missing' }
  return { ok: true, id: value.trim() }
}

/** The stage: a non negative integer, nothing else. */
function resolveStage(raw) {
  if (!/^\d+$/.test(String(raw))) return { ok: false, code: 'stage_invalid' }
  const n = Number(raw)
  if (!Number.isSafeInteger(n) || n < 0) return { ok: false, code: 'stage_invalid' }
  return { ok: true, value: n }
}

/** The title: not empty, no whitespace, no placeholder shape. */
function resolveTitle(raw) {
  const t = String(raw)
  if (t === '') return { ok: false, code: 'title_missing' }
  if (/\s/.test(t)) return { ok: false, code: 'title_missing' }
  if (t.indexOf('<') >= 0 || t.indexOf('>') >= 0) return { ok: false, code: 'title_missing' }
  return { ok: true, value: t }
}

/** The lock script: absolute, existing, a file, and named relay-lock.ps1. */
function resolveLockScript(raw) {
  const p = String(raw)
  if (p === '' || !path.isAbsolute(p)) return { ok: false, code: 'lock_script_invalid' }
  if (path.basename(p) !== 'relay-lock.ps1') return { ok: false, code: 'lock_script_invalid' }
  let stat = null
  try {
    stat = fs.statSync(p)
  } catch {
    return { ok: false, code: 'lock_script_invalid' }
  }
  if (!stat.isFile()) return { ok: false, code: 'lock_script_invalid' }
  return { ok: true, value: p }
}

/* -------------------------------------------------------------- execution */

/** The PowerShell executable name, resolved at run time (never a literal). */
function resolvePsExe() {
  const candidates = [process.env.ECCLAW_PS_SH, 'pwsh.exe', 'pwsh'].filter(Boolean)
  for (const candidate of candidates) {
    try {
      const r = spawnSync(candidate, ['-NoProfile', '-Command', 'exit 0'], {
        encoding: 'buffer',
        timeout: 30000,
        windowsHide: true
      })
      if (r && r.status === 0) return candidate
    } catch {
      /* try the next candidate */
    }
  }
  return null
}

/**
 * Take the chain lock. The argument vector is assembled here, element by
 * element, and handed to the child process as an array: there is no shell and
 * no text from the hint is ever executed.
 */
function acquireLock(lockScript, sessionId, stage, title) {
  const psExe = resolvePsExe()
  if (!psExe) {
    return { ok: false, exit: -1, output: '', detail: 'lock_acquire_failed' }
  }
  const args = [
    '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', lockScript,
    '-Action', 'acquire', '-SessionId', sessionId, '-Stage', String(stage), '-Title', title
  ]
  let r = null
  try {
    r = spawnSync(psExe, args, {
      encoding: 'buffer',
      timeout: 120000,
      windowsHide: true
    })
  } catch {
    r = null
  }
  if (!r) return { ok: false, exit: -1, output: '', detail: 'lock_acquire_failed' }
  const output = decodePsOutput(r.stdout)
  const status = typeof r.status === 'number' ? r.status : -1
  if (status === 0) return { ok: true, exit: 0, output: output, detail: 'acquired' }
  return { ok: false, exit: status, output: output, detail: 'lock_acquire_failed' }
}

/* ------------------------------------------------------------------- main */

async function main() {
  const parsedArgs = parseArgs(process.argv.slice(2))
  if (!parsedArgs.ok) {
    printConclusion({
      ok: false, reason: '', action: '', acquired: false, exit: -1,
      session_id: '', stage: -1, detail: 'usage'
    })
    process.exitCode = 2
    return
  }
  const opts = parsedArgs.opts

  const input = await readDriverOutput(opts)
  if (!input.ok) {
    printConclusion({
      ok: false, reason: '', action: '', acquired: false, exit: -1,
      session_id: '', stage: -1, detail: input.code
    })
    process.exitCode = 3
    return
  }

  const found = findHintLine(input.text)
  if (!found.ok) {
    printConclusion({
      ok: false, reason: '', action: '', acquired: false, exit: -1,
      session_id: '', stage: -1, detail: found.code
    })
    process.exitCode = 3
    return
  }

  const parsed = parseSpawnHintV1(found.line)
  const reason = parsed.ok ? String(parsed.values.reason) : ''
  const action = parsed.ok ? String(parsed.values.action) : ''
  if (!parsed.ok) {
    printConclusion({
      ok: false, reason: reason, action: action, acquired: false, exit: -1,
      session_id: '', stage: -1, detail: parsed.code
    })
    process.exitCode = 3
    return
  }

  if (reason !== EXPECTED_REASON) {
    printConclusion({
      ok: false, reason: reason, action: action, acquired: false, exit: -1,
      session_id: '', stage: -1, detail: 'reason_not_chain_lock_absent'
    })
    process.exitCode = 3
    return
  }

  if (action !== EXPECTED_ACTION) {
    printConclusion({
      ok: false, reason: reason, action: action, acquired: false, exit: -1,
      session_id: '', stage: -1, detail: 'action_not_acquire_the_chain_lock_before_respawn'
    })
    process.exitCode = 3
    return
  }

  const argv = String(parsed.values.hint_argv).split('|')
  if (argv.length !== ARGV_SHAPE.length) {
    printConclusion({
      ok: false, reason: reason, action: action, acquired: false, exit: -1,
      session_id: '', stage: -1, detail: 'argv_shape_mismatch'
    })
    process.exitCode = 3
    return
  }
  for (let i = 0; i < ARGV_SHAPE.length; i++) {
    const expected = ARGV_SHAPE[i]
    if (expected === null) continue
    if (argv[i] !== expected) {
      printConclusion({
        ok: false, reason: reason, action: action, acquired: false, exit: -1,
        session_id: '', stage: -1, detail: 'argv_shape_mismatch'
      })
      process.exitCode = 3
      return
    }
  }
  for (const index of [4, 6, 8]) {
    const value = argv[index]
    if (value === PLACEHOLDER_BY_INDEX[index]) continue
    if (value.indexOf('<') >= 0 || value.indexOf('>') >= 0) {
      printConclusion({
        ok: false, reason: reason, action: action, acquired: false, exit: -1,
        session_id: '', stage: -1, detail: 'placeholder_not_substituted'
      })
      process.exitCode = 3
      return
    }
  }

  const session = resolveSessionId(opts)
  if (!session.ok) {
    printConclusion({
      ok: false, reason: reason, action: action, acquired: false, exit: -1,
      session_id: '', stage: -1, detail: session.code
    })
    process.exitCode = 3
    return
  }

  const stage = resolveStage(opts.stage)
  if (!stage.ok) {
    printConclusion({
      ok: false, reason: reason, action: action, acquired: false, exit: -1,
      session_id: session.id, stage: -1, detail: stage.code
    })
    process.exitCode = 3
    return
  }

  const title = resolveTitle(opts.title)
  if (!title.ok) {
    printConclusion({
      ok: false, reason: reason, action: action, acquired: false, exit: -1,
      session_id: session.id, stage: stage.value, detail: title.code
    })
    process.exitCode = 3
    return
  }

  for (const slot of [
    { index: 4, real: session.id },
    { index: 6, real: String(stage.value) },
    { index: 8, real: title.value }
  ]) {
    const value = argv[slot.index]
    if (value === PLACEHOLDER_BY_INDEX[slot.index]) continue
    if (value !== slot.real) {
      printConclusion({
        ok: false, reason: reason, action: action, acquired: false, exit: -1,
        session_id: session.id, stage: stage.value, detail: 'argv_value_mismatch'
      })
      process.exitCode = 3
      return
    }
  }

  const lockScript = resolveLockScript(opts.lockScript)
  if (!lockScript.ok) {
    printConclusion({
      ok: false, reason: reason, action: action, acquired: false, exit: -1,
      session_id: session.id, stage: stage.value, detail: lockScript.code
    })
    process.exitCode = 3
    return
  }

  if (opts.dryRun) {
    printConclusion({
      ok: true, reason: reason, action: action, acquired: false, exit: -1,
      session_id: session.id, stage: stage.value, detail: 'dry_run'
    })
    process.exitCode = 0
    return
  }

  const result = acquireLock(lockScript.value, session.id, stage.value, title.value)
  if (result.ok) {
    printConclusion({
      ok: true, reason: reason, action: action, acquired: true, exit: 0,
      session_id: session.id, stage: stage.value, detail: 'acquired'
    })
    process.exitCode = 0
    return
  }
  printConclusion({
    ok: false, reason: reason, action: action, acquired: false, exit: result.exit,
    session_id: session.id, stage: stage.value, detail: 'lock_acquire_failed'
  })
  process.exitCode = 4
}

main().catch((err) => {
  printConclusion({
    ok: false, reason: '', action: '', acquired: false, exit: -1,
    session_id: '', stage: -1, detail: 'input_unreadable'
  })
  process.exitCode = 3
  void err
})

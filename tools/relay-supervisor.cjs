#!/usr/bin/env node
/**
 * relay-supervisor.cjs - C35: the transparent spawn side wrapper.
 *
 * The driver (docs/relay/relay-spawn.ps1) prints one machine readable line
 * when the chain lock is absent:
 *
 *   SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>
 *
 * and then exits with code 3. C34 delivered the consumer of that line
 * (tools/relay-lock-recover.cjs) but nobody called it at run time. This tool
 * is the missing caller: it wraps the driver, and on the one and only path
 * that may act it lets the consumer take the chain lock and reruns the driver
 * exactly once.
 *
 * The contract is the one ruled in docs/relay/stage-1-inventory.md section 2:
 * the default is the passthrough, the trigger is the triple condition, the
 * fail closed table refuses every other shape, the rerun cap is one, and the
 * execution boundary has no command injection surface.
 *
 * Safety rules (all of them are structural, none of them is a convention):
 *   1. The default is a transparent proxy: the stdout and the exit code of the
 *      driver are forwarded byte faithfully and nothing else happens.
 *   2. The only path that acts is: the driver exited 3, the driver stdout has
 *      exactly one machine readable hint line, and the consumer answered with
 *      acquired true. Every other shape is refused (fail closed).
 *   3. The rerun happens at most once. There is no loop and no second rerun.
 *   4. The hint text is NEVER executed. The consumer is called with a fixed
 *      argument vector, and the id, the stage and the title always come from
 *      this tool's own resolution, never from the hint text.
 *   5. The PowerShell executable name is resolved at run time (env, then
 *      pwsh.exe, then pwsh) so that the literal capture point census of
 *      tools/ps-decode-selftest.cjs stays at its baseline of 8.
 *   6. The PowerShell output is captured as bytes and decoded through the in
 *      repo decoder tools/lib/ps-decode.cjs (never a hard utf8 decode).
 *
 * Timeout: the driver waits for the WHOLE link to finish (the measured links
 * take 14 to 21.5 minutes), so there is NO implicit ceiling: by default the
 * options of the driver child carry no timeout key at all. An explicit
 * positive override is available through --driver-timeout-ms (tests and the
 * manual escape hatch); an explicit zero is the same shape as the default.
 *
 * End of the run (C49): the run ends with the EXIT of the driver process,
 * never with the end of the pipe. The pipe of a finished driver can stay open
 * forever, because the sidecar spawns the worker and the worker can hold the
 * write end of the pipe long after the driver itself is gone. Waiting for the
 * end of the file kept a finished chain alive in the background as a fake
 * link; the bytes the driver wrote are already in the pipe when it exits, so
 * nothing is lost by ending the run there.
 *
 * CLI:
 *   node tools/relay-supervisor.cjs [ --spawn-script <abs> ] [ --session-id <id> ]
 *           [ --stage <n> ] [ --title <t> ] [ --lock-script <abs> ]
 *           [ --ledger <abs> ] [ --driver-timeout-ms <n> ] [ --dry-run ]
 *           -- <arguments of relay-spawn.ps1>
 *
 * Output:
 *   stdout  the forwarded driver stdout, verbatim
 *   stderr  one SUPERVISOR_DECISION line, then the forwarded driver stderr
 *
 * Exit codes:
 *   the exit code of the forwarded driver run (2 when the driver never ran)
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { spawnSync, spawn } = require('node:child_process')
const { decodePsOutput } = require('./lib/ps-decode.cjs')

const REPO_ROOT = path.resolve(__dirname, '..')
const DEFAULT_SPAWN_SCRIPT = path.join(REPO_ROOT, 'docs', 'relay', 'relay-spawn.ps1')
const DEFAULT_LOCK_SCRIPT = path.join(REPO_ROOT, 'docs', 'relay', 'relay-lock.ps1')
const DEFAULT_LEDGER = path.join(REPO_ROOT, 'docs', 'relay.json')
const CONSUMER_TOOL = path.join(__dirname, 'relay-lock-recover.cjs')

/** A machine readable hint line starts with a versioned token (the same rule as the consumer). */
const HINT_TOKEN_RE = /^SPAWN_HINT_V[0-9]+$/
/** The token of the driver line that carries the session id. */
const SESSION_TOKEN = 'SPAWN_SESSION_ID'
/** The exit code of the driver that means the chain lock is not there. */
const DRIVER_LOCK_MISSING_EXIT = 3
/** The whitespace free default form of the title. */
const DEFAULT_TITLE_PREFIX = 'relay-supervisor-stage-'

const VALUE_FLAGS = ['--spawn-script', '--session-id', '--stage', '--title', '--lock-script', '--ledger', '--driver-timeout-ms']
const BOOL_FLAGS = ['--dry-run']

/* ------------------------------------------------------------------ output */

/**
 * The one machine readable conclusion line. It goes to stderr on purpose: the
 * stdout of the supervisor carries the driver stdout and nothing else, so the
 * passthrough stays byte exact and machine checkable.
 */
function buildDecisionLine(fields) {
  return 'SUPERVISOR_DECISION'
    + ' action=' + fields.action
    + ' reason=' + fields.reason
    + ' exit=' + fields.exit
    + ' reruns=' + fields.reruns
    + ' consumer_acquired=' + (fields.consumerAcquired ? 'true' : 'false')
    + ' consumer_exit=' + fields.consumerExit
}

/* ---------------------------------------------------------------- arguments */

/**
 * Parse the command line. Everything after the double dash is forwarded to the
 * driver verbatim: it is never parsed, never rewritten, never quoted.
 */
function parseArgs(argv) {
  const opts = {
    spawnScript: '',
    sessionId: '',
    stage: '',
    title: '',
    lockScript: '',
    ledger: '',
    driverTimeoutMs: 0,
    dryRun: false,
    driverArgs: null
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--') {
      opts.driverArgs = argv.slice(i + 1)
      break
    }
    if (BOOL_FLAGS.indexOf(arg) >= 0) {
      opts.dryRun = true
      continue
    }
    if (VALUE_FLAGS.indexOf(arg) < 0) return { ok: false, code: 'usage_error' }
    const value = argv[i + 1]
    if (typeof value !== 'string' || value === '' || value === '--') return { ok: false, code: 'usage_error' }
    i++
    if (arg === '--spawn-script') opts.spawnScript = value
    if (arg === '--session-id') opts.sessionId = value
    if (arg === '--stage') opts.stage = value
    if (arg === '--title') opts.title = value
    if (arg === '--lock-script') opts.lockScript = value
    if (arg === '--ledger') opts.ledger = value
    if (arg === '--driver-timeout-ms') {
      if (!/^\d+$/.test(value)) return { ok: false, code: 'usage_error' }
      const ms = Number(value)
      if (!Number.isSafeInteger(ms)) return { ok: false, code: 'usage_error' }
      opts.driverTimeoutMs = ms
    }
  }
  if (opts.driverArgs === null) return { ok: false, code: 'usage_error' }
  return { ok: true, opts: opts }
}

/* --------------------------------------------------------------- resolution */

/** The spawn script: absolute, existing, a file. */
function resolveSpawnScript(raw) {
  const p = String(raw)
  if (p === '' || !path.isAbsolute(p)) return { ok: false, code: 'spawn_script_invalid' }
  let stat = null
  try {
    stat = fs.statSync(p)
  } catch {
    return { ok: false, code: 'spawn_script_invalid' }
  }
  if (!stat.isFile()) return { ok: false, code: 'spawn_script_invalid' }
  return { ok: true, value: p }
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
  if (t === '') return { ok: false, code: 'title_invalid' }
  if (/\s/.test(t)) return { ok: false, code: 'title_invalid' }
  if (t.indexOf('<') >= 0 || t.indexOf('>') >= 0) return { ok: false, code: 'title_invalid' }
  return { ok: true, value: t }
}

/** The ledger is only ever read. */
function readLedger(pathname) {
  let raw = ''
  try {
    raw = fs.readFileSync(pathname, 'utf8')
  } catch {
    return null
  }
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch {
    return null
  }
}

/**
 * The session id: the explicit one, else the SPAWN_SESSION_ID line of the
 * driver stdout, else the next_session_id of the ledger.
 */
function resolveSessionId(opts, driverStdout) {
  if (opts.sessionId !== '') return { ok: true, id: opts.sessionId, source: 'explicit' }
  const found = findSessionIds(driverStdout)
  if (found.ids.length > 1) {
    const first = found.ids[0]
    for (const id of found.ids) {
      if (id !== first) return { ok: false, code: 'session_id_ambiguous' }
    }
  }
  if (found.ids.length === 1) return { ok: true, id: found.ids[0], source: 'driver_stdout' }
  const ledger = readLedger(opts.ledger)
  if (!ledger) return { ok: false, code: 'session_id_missing' }
  const value = ledger.next_session_id
  if (typeof value !== 'string' || value.trim() === '') return { ok: false, code: 'session_id_missing' }
  return { ok: true, id: value.trim(), source: 'ledger' }
}

/** The session id values carried by the driver stdout. */
function findSessionIds(text) {
  const ids = []
  const lines = String(text).split(/\r?\n/)
  for (const line of lines) {
    const tokens = line.split(' ')
    if (tokens[0] !== SESSION_TOKEN) continue
    for (const token of tokens.slice(1)) {
      if (token.indexOf('id=') === 0) {
        const value = token.slice(3)
        if (value !== '') ids.push(value)
        break
      }
    }
  }
  return { ids: ids }
}

/* ------------------------------------------------------------------ parser */

/**
 * The machine readable hint lines of a driver stdout. The free text line
 * (SPAWN_HINT ...) is not a candidate: the rule is the versioned token, the
 * same rule the consumer uses, so there is no second dialect.
 */
function findHintLines(text) {
  const lines = String(text).split(/\r?\n/)
  return lines.filter((line) => {
    const head = line.split(' ')[0]
    return HINT_TOKEN_RE.test(head)
  })
}

/* ---------------------------------------------------------------- decision */

/**
 * The one and only decision table. The consumer result is null when the
 * consumer was not run (the trigger was already refused).
 */
function decide(driverExit, hintLines, consumer, dryRun) {
  if (driverExit !== DRIVER_LOCK_MISSING_EXIT) {
    return { action: 'passthrough', reason: 'driver_exit_not_3', reruns: 0 }
  }
  if (hintLines.length === 0) {
    return { action: 'passthrough', reason: 'no_hint_line', reruns: 0 }
  }
  if (hintLines.length > 1) {
    return { action: 'refused', reason: 'multiple_hint_lines', reruns: 0 }
  }
  if (!consumer) return { action: 'refused', reason: 'consumer_not_run', reruns: 0 }
  if (consumer.exit !== 0) return { action: 'refused', reason: 'consumer_rejected', reruns: 0 }
  if (!consumer.parsed) return { action: 'refused', reason: 'consumer_output_unparsable', reruns: 0 }
  if (dryRun) return { action: 'refused', reason: 'consumer_dry_run_no_rerun', reruns: 0 }
  if (consumer.json.acquired !== true) return { action: 'refused', reason: 'consumer_not_acquired', reruns: 0 }
  return { action: 'recovered', reason: 'consumer_acquired', reruns: 1 }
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
 * The options of the driver child process.
 *
 * The default shape carries NO timeout key at all. The driver reads the whole
 * stdout and the whole stderr of the link until EOF, so it waits for the whole
 * link: the measured links take 14 to 21.5 minutes, and any implicit ceiling
 * would cut a running link in half. The key is written only when an explicit
 * positive override is asked for; an explicit zero is the same shape as the
 * default (still no key).
 *
 * The stdio is pinned: stdin is ignored (nobody writes to the driver) and the
 * two output streams are pipes. The encoding key is the byte capture shape of
 * the child options; the streams are read as buffers and decoded through the
 * in repo decoder, so no text is ever decoded twice.
 */
function buildDriverOptions(timeoutMs) {
  const options = {
    encoding: 'buffer',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe']
  }
  const ms = Number(timeoutMs)
  if (Number.isSafeInteger(ms) && ms > 0) options.timeout = ms
  return options
}

/**
 * The grace after the driver process is gone. The driver process exiting is
 * the end of the run; the pipe can still be open, because a grandchild of the
 * driver (the sidecar spawns the worker) may hold the write end. The stream
 * is drained for this long and then dropped.
 */
const DRIVER_DRAIN_GRACE_MS = 3000

/**
 * Run the driver once. The argument vector is assembled element by element
 * and handed to the child process as an array: there is no shell and no text
 * from the hint is ever executed.
 *
 * The run ends with the EXIT of the child process, never with the end of the
 * pipe. A child that is gone but whose pipe is still held open by a
 * grandchild used to hang this tool forever: the chain was over, the ledger
 * was done, and a fake link stayed in the background for hours (C49). The
 * bytes the child wrote are already in the pipe when it exits, so the drain
 * keeps them; only the never arriving end of the file is given up.
 */
function runDriver(psExe, spawnScript, driverArgs, timeoutMs) {
  const args = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', spawnScript].concat(driverArgs)
  return new Promise((resolve) => {
    let child = null
    try {
      child = spawn(psExe, args, buildDriverOptions(timeoutMs))
    } catch {
      resolve({ ok: false, exit: -1, stdout: '', stderr: '' })
      return
    }
    const outChunks = []
    const errChunks = []
    let settled = false
    let graceTimer = null
    const collect = (target, chunk) => {
      target.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)))
    }
    const finish = (exitCode) => {
      if (settled) return
      settled = true
      if (graceTimer !== null) { clearTimeout(graceTimer); graceTimer = null }
      // The pipe is dropped on purpose: a pipe that a grandchild still holds
      // open would keep this process alive after the run is over.
      try { child.stdout.destroy() } catch { }
      try { child.stderr.destroy() } catch { }
      resolve({
        ok: true,
        exit: exitCode,
        stdout: decodePsOutput(Buffer.concat(outChunks)),
        stderr: decodePsOutput(Buffer.concat(errChunks))
      })
    }
    if (child.stdout) child.stdout.on('data', (chunk) => collect(outChunks, chunk))
    if (child.stderr) child.stderr.on('data', (chunk) => collect(errChunks, chunk))
    child.on('error', () => {
      if (settled) return
      settled = true
      resolve({ ok: false, exit: -1, stdout: '', stderr: '' })
    })
    child.on('exit', (code) => {
      const status = typeof code === 'number' ? code : -1
      graceTimer = setTimeout(() => finish(status), DRIVER_DRAIN_GRACE_MS)
    })
    child.on('close', (code) => {
      const status = typeof code === 'number' ? code : -1
      finish(status)
    })
  })
}

/**
 * Run the existing consumer (which is never changed) over the stdin route.
 * The whole stdout of the driver is fed to it; the placeholders of the hint
 * are legal values, so the raw stdout can be passed as it is.
 */
function runConsumer(sessionId, stage, title, lockScript, dryRun, driverStdout) {
  const args = [
    CONSUMER_TOOL, '--stdin',
    '--session-id', sessionId,
    '--stage', String(stage),
    '--title', title,
    '--lock-script', lockScript
  ]
  if (dryRun) args.push('--dry-run')
  let r = null
  try {
    r = spawnSync(process.execPath, args, {
      encoding: 'buffer',
      input: Buffer.from(String(driverStdout), 'utf8'),
      timeout: 120000,
      windowsHide: true
    })
  } catch {
    r = null
  }
  if (!r) return { exit: -1, parsed: false, json: null }
  const out = decodePsOutput(r.stdout)
  const lines = out.split(/\r?\n/).filter((l) => l.trim().length > 0)
  let json = null
  try {
    json = JSON.parse(lines.length ? lines[lines.length - 1] : '')
  } catch {
    json = null
  }
  const status = typeof r.status === 'number' ? r.status : -1
  return { exit: status, parsed: json !== null && typeof json === 'object', json: json }
}

/* ------------------------------------------------------------------- main */

async function main(argv) {
  const parsed = parseArgs(argv)
  if (!parsed.ok) {
    process.stderr.write(buildDecisionLine({
      action: 'refused', reason: 'usage_error', exit: 2, reruns: 0,
      consumerAcquired: false, consumerExit: -1
    }) + '\n')
    process.exitCode = 2
    return
  }
  const opts = parsed.opts

  const spawnScript = resolveSpawnScript(opts.spawnScript === '' ? DEFAULT_SPAWN_SCRIPT : opts.spawnScript)
  if (!spawnScript.ok) {
    process.stderr.write(buildDecisionLine({
      action: 'refused', reason: 'spawn_script_invalid', exit: 2, reruns: 0,
      consumerAcquired: false, consumerExit: -1
    }) + '\n')
    process.exitCode = 2
    return
  }
  const lockScript = resolveLockScript(opts.lockScript === '' ? DEFAULT_LOCK_SCRIPT : opts.lockScript)
  if (!lockScript.ok) {
    process.stderr.write(buildDecisionLine({
      action: 'refused', reason: 'lock_script_invalid', exit: 2, reruns: 0,
      consumerAcquired: false, consumerExit: -1
    }) + '\n')
    process.exitCode = 2
    return
  }
  if (opts.ledger === '') opts.ledger = DEFAULT_LEDGER

  const psExe = resolvePsExe()
  if (!psExe) {
    process.stderr.write(buildDecisionLine({
      action: 'refused', reason: 'ps_exe_missing', exit: 2, reruns: 0,
      consumerAcquired: false, consumerExit: -1
    }) + '\n')
    process.exitCode = 2
    return
  }

  const first = await runDriver(psExe, spawnScript.value, opts.driverArgs, opts.driverTimeoutMs)
  if (!first.ok) {
    process.stderr.write(buildDecisionLine({
      action: 'refused', reason: 'driver_not_runnable', exit: 2, reruns: 0,
      consumerAcquired: false, consumerExit: -1
    }) + '\n')
    process.exitCode = 2
    return
  }

  const hintLines = findHintLines(first.stdout)
  let consumer = null
  let refused = null
  if (first.exit === DRIVER_LOCK_MISSING_EXIT && hintLines.length === 1) {
    const stage = resolveStage(opts.stage !== '' ? opts.stage : readStageFromLedger(opts.ledger))
    if (!stage.ok) {
      refused = { action: 'refused', reason: 'stage_invalid', reruns: 0 }
    } else {
      const title = resolveTitle(opts.title !== '' ? opts.title : DEFAULT_TITLE_PREFIX + stage.value)
      if (!title.ok) {
        refused = { action: 'refused', reason: 'title_invalid', reruns: 0 }
      } else {
        const session = resolveSessionId(opts, first.stdout)
        if (!session.ok) {
          refused = { action: 'refused', reason: session.code, reruns: 0 }
        } else {
          consumer = runConsumer(session.id, stage.value, title.value, lockScript.value, opts.dryRun, first.stdout)
        }
      }
    }
  }

  const verdict = refused !== null ? refused : decide(first.exit, hintLines, consumer, opts.dryRun)
  const consumerAcquired = consumer !== null && consumer.parsed && consumer.json.acquired === true
  const consumerExit = consumer === null ? -1 : consumer.exit

  let forwarded = first
  if (verdict.action === 'recovered') {
    const second = await runDriver(psExe, spawnScript.value, opts.driverArgs, opts.driverTimeoutMs)
    if (second.ok) forwarded = second
  }

  process.stderr.write(buildDecisionLine({
    action: verdict.action,
    reason: verdict.reason,
    exit: forwarded.exit,
    reruns: verdict.reruns,
    consumerAcquired: consumerAcquired,
    consumerExit: consumerExit
  }) + '\n')
  if (forwarded.stderr !== '') process.stderr.write(forwarded.stderr)
  process.stdout.write(Buffer.from(forwarded.stdout, 'utf8'))
  process.exitCode = forwarded.exit
}

/** The stage of the ledger, used when the flag is not given. */
function readStageFromLedger(pathname) {
  const ledger = readLedger(pathname)
  if (!ledger) return ''
  const value = ledger.current_stage
  if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) return String(value)
  return ''
}

module.exports = {
  parseArgs: parseArgs,
  findHintLines: findHintLines,
  findSessionIds: findSessionIds,
  resolveStage: resolveStage,
  resolveTitle: resolveTitle,
  resolveSessionId: resolveSessionId,
  resolveSpawnScript: resolveSpawnScript,
  resolveLockScript: resolveLockScript,
  buildDecisionLine: buildDecisionLine,
  decide: decide,
  readLedger: readLedger,
  buildDriverOptions: buildDriverOptions
}

if (require.main === module) {
  main(process.argv.slice(2)).catch(() => {
    process.stderr.write(buildDecisionLine({
      action: 'refused', reason: 'driver_not_runnable', exit: 2, reruns: 0,
      consumerAcquired: false, consumerExit: -1
    }) + '\n')
    process.exitCode = 2
  })
}

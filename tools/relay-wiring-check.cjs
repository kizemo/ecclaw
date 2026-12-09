#!/usr/bin/env node
/**
 * relay-wiring-check.cjs - C37 stage 2: the read-only wiring guard.
 *
 * This tool answers one question with no side effects: is the run time start
 * command still the supervisor form, does the current next-link prompt embed
 * exactly that rendered command, and is the supervisor still timeout free?
 *
 * What it guards:
 *   1. The installer generates docs/relay/relay-runtime.json and a reinstall or
 *      a runtime switch overwrites its spawn_command. A silent regression to
 *      the bare driver would break the lock recovery loop and the long link
 *      support without any visible error. This guard turns that regression
 *      into one red line and a non zero exit code.
 *   2. The supervisor default must stay timeout free: the driver waits for the
 *      whole link (measured links take 14 to 21.5 minutes), so an implicit
 *      ceiling would cut a running link in half.
 *
 * Discipline (structural, not a convention):
 *   - read only: it reads files and requires the supervisor, nothing else;
 *   - zero new dependencies: only the node builtin modules fs and path;
 *   - no process is started: this tool never spawns anything;
 *   - no filesystem writes: it never writes a file or creates a directory;
 *   - pure ASCII source, no BOM, LF only.
 *
 * Exit codes:
 *   0  every check passed (action=ok)
 *   1  a check failed (action=fail, the code names the first failure)
 *   2  usage error (unknown flag, missing flag value, empty value)
 *
 * CLI:
 *   node tools/relay-wiring-check.cjs [--repo <path>] [--descriptor <path>]
 *        [--prompt <path>] [--supervisor <path>] [--json] [--quiet]
 *
 * Defaults: repo = the parent of this tool's directory; descriptor =
 * <repo>/docs/relay/relay-runtime.json; prompt =
 * <repo>/docs/relay/next-relay-prompt.txt; supervisor =
 * <repo>/tools/relay-supervisor.cjs.
 *
 * Output: one stdout line on success (WIRING_CHECK action=ok checks=<n>) or on
 * failure (WIRING_CHECK action=fail code=<code> detail=<detail>), all ASCII.
 * --quiet suppresses that human line; --json prints one JSON object instead
 * and wins over --quiet.
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')

const PROMPT_MARKER = 'then start the next link with: '
const PROMPT_MARKER_END = ' (the driver reads'
const SUPERVISOR_TAIL = 'tools/relay-supervisor.cjs'
const SUPERVISOR_API = ['buildDriverOptions', 'decide', 'buildDecisionLine']
const DEFAULT_RUNTIME = 'cc-haha'
const DEFAULT_PROMPT_REL = 'docs/relay/next-relay-prompt.txt'
const DEFAULT_DESCRIPTOR_REL = 'docs/relay/relay-runtime.json'
const DEFAULT_SUPERVISOR_REL = 'tools/relay-supervisor.cjs'

const CODES = {
  ok: 'ok',
  descriptor_unreadable: 'descriptor_unreadable',
  descriptor_invalid_json: 'descriptor_invalid_json',
  spawn_command_missing: 'spawn_command_missing',
  spawn_command_not_supervisor: 'spawn_command_not_supervisor',
  spawn_command_args_mismatch: 'spawn_command_args_mismatch',
  render_mismatch: 'render_mismatch',
  prompt_unreadable: 'prompt_unreadable',
  prompt_command_missing: 'prompt_command_missing',
  supervisor_unreadable: 'supervisor_unreadable',
  supervisor_timeout_regression: 'supervisor_timeout_regression',
  supervisor_api_missing: 'supervisor_api_missing',
  usage_error: 'usage_error'
}

const VALUE_FLAGS = ['--repo', '--descriptor', '--prompt', '--supervisor']
const BOOL_FLAGS = ['--json', '--quiet']

/* ------------------------------------------------------------------ helpers */

/** Whitespace tokenize a command string, dropping empty tokens. */
function tokenizeSpawnCommand(command) {
  return String(command == null ? '' : command).trim().split(/\s+/).filter((t) => t !== '')
}

/** Replace the {REPO} placeholder with the repo root, literally. */
function substituteRepo(token, repoRoot) {
  return String(token).split('{REPO}').join(String(repoRoot))
}

/** Backslashes to forward slashes, nothing else. */
function normalizeSlashes(value) {
  return String(value).replace(/\\/g, '/')
}

/**
 * Reproduce the launcher rendering exactly: {REPO} then {RUNTIME}, then every
 * backslash becomes a forward slash. repoRoot is used as given so the result
 * behaves like start-relay.ps1 with the same -Repo value.
 */
function renderCommand(spawnCommand, repoRoot) {
  return String(spawnCommand == null ? '' : spawnCommand)
    .split('{REPO}').join(String(repoRoot))
    .split('{RUNTIME}').join(DEFAULT_RUNTIME)
    .replace(/\\/g, '/')
}

/**
 * Extract the command embedded in the prompt completion rule. The marker is
 * followed by the rest of that line; a trailing parenthetical explanation (the
 * driver reads ...) is cut, then trailing whitespace is trimmed.
 */
function extractPromptCommand(text) {
  const source = String(text == null ? '' : text)
  const idx = source.indexOf(PROMPT_MARKER)
  if (idx < 0) return { ok: false, code: CODES.prompt_command_missing, value: '' }
  const after = source.slice(idx + PROMPT_MARKER.length)
  const nl = after.indexOf('\n')
  let line = nl >= 0 ? after.slice(0, nl) : after
  const end = line.indexOf(PROMPT_MARKER_END)
  if (end >= 0) line = line.slice(0, end)
  line = line.replace(/\s+$/, '')
  if (line === '') return { ok: false, code: CODES.prompt_command_missing, value: '' }
  return { ok: true, code: CODES.ok, value: line }
}

/** Sanitize free text for the one line human output: ASCII, whitespace -> _. */
function sanitizeDetail(value) {
  return String(value == null ? '' : value)
    .replace(/\s+/g, '_')
    .replace(/[^\x20-\x7e]/g, '_')
}

function pushCheck(checks, name, ok, code, detail) {
  const entry = { name: name, ok: ok }
  if (!ok) entry.code = code
  entry.detail = detail == null ? '' : String(detail)
  checks.push(entry)
}

/* --------------------------------------------------------------- supervisor */

/**
 * The supervisor sub-check: readable, loadable, carries the public API, and
 * stays timeout free both in source and in behaviour.
 */
function checkSupervisor(supervisorPath) {
  const checks = []
  let source = null
  try {
    source = fs.readFileSync(supervisorPath, 'utf8')
  } catch {
    pushCheck(checks, 'supervisor_readable', false, CODES.supervisor_unreadable, supervisorPath)
    return { ok: false, code: CODES.supervisor_unreadable, detail: String(supervisorPath), checks: checks }
  }
  pushCheck(checks, 'supervisor_readable', true)

  let mod = null
  try {
    mod = require(supervisorPath)
  } catch (err) {
    const detail = err && err.message ? err.message : String(err)
    pushCheck(checks, 'supervisor_loadable', false, CODES.supervisor_unreadable, detail)
    return { ok: false, code: CODES.supervisor_unreadable, detail: detail, checks: checks }
  }
  pushCheck(checks, 'supervisor_loadable', true)

  const missing = SUPERVISOR_API.filter((name) => typeof mod[name] !== 'function')
  if (missing.length > 0) {
    const detail = 'missing:' + missing.join(',')
    pushCheck(checks, 'supervisor_api', false, CODES.supervisor_api_missing, detail)
    return { ok: false, code: CODES.supervisor_api_missing, detail: detail, checks: checks }
  }
  pushCheck(checks, 'supervisor_api', true)

  const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key)
  const problems = []
  try {
    if (hasOwn(mod.buildDriverOptions(undefined), 'timeout')) problems.push('undefined_has_timeout')
    if (hasOwn(mod.buildDriverOptions(0), 'timeout')) problems.push('zero_has_timeout')
    if (hasOwn(mod.buildDriverOptions(-5), 'timeout')) problems.push('negative_has_timeout')
    const thousand = mod.buildDriverOptions(1000)
    if (!thousand || thousand.timeout !== 1000) problems.push('thousand_not_1000')
    const fourThousand = mod.buildDriverOptions(4000)
    if (!fourThousand || fourThousand.timeout !== 4000) problems.push('four_thousand_not_4000')
  } catch {
    problems.push('build_options_threw')
  }
  if (source.indexOf('600000') >= 0) problems.push('source_600000')
  if (problems.length > 0) {
    const detail = problems.join(',')
    pushCheck(checks, 'supervisor_timeout', false, CODES.supervisor_timeout_regression, detail)
    return { ok: false, code: CODES.supervisor_timeout_regression, detail: detail, checks: checks }
  }
  pushCheck(checks, 'supervisor_timeout', true)
  return { ok: true, code: CODES.ok, detail: '', checks: checks }
}

/* ------------------------------------------------------------------- wiring */

/**
 * Run every check in order. The first failure decides the code; the checks
 * array holds every check attempted so far, in order.
 */
function checkWiring(options) {
  const opts = options || {}
  const repo = opts.repo ? String(opts.repo) : path.resolve(__dirname, '..')
  const descriptor = opts.descriptor
    ? String(opts.descriptor)
    : path.join(repo, 'docs', 'relay', 'relay-runtime.json')
  const prompt = opts.prompt
    ? String(opts.prompt)
    : path.join(repo, 'docs', 'relay', 'next-relay-prompt.txt')
  const supervisor = opts.supervisor
    ? String(opts.supervisor)
    : path.join(repo, 'tools', 'relay-supervisor.cjs')
  const checks = []
  const fail = (code, detail, rendered) => ({
    action: 'fail',
    code: code,
    checks: checks,
    rendered: rendered == null ? '' : rendered,
    detail: detail == null ? '' : String(detail)
  })

  let raw = ''
  try {
    raw = fs.readFileSync(descriptor, 'utf8')
  } catch {
    pushCheck(checks, 'descriptor_readable', false, CODES.descriptor_unreadable, descriptor)
    return fail(CODES.descriptor_unreadable, descriptor)
  }
  pushCheck(checks, 'descriptor_readable', true)

  let parsed = null
  try {
    parsed = JSON.parse(raw)
  } catch (err) {
    const detail = err && err.message ? err.message : String(err)
    pushCheck(checks, 'descriptor_json', false, CODES.descriptor_invalid_json, detail)
    return fail(CODES.descriptor_invalid_json, detail)
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    pushCheck(checks, 'descriptor_json', false, CODES.descriptor_invalid_json, 'not_object')
    return fail(CODES.descriptor_invalid_json, 'not_object')
  }
  pushCheck(checks, 'descriptor_json', true)

  const spawnCommand = parsed.spawn_command
  if (typeof spawnCommand !== 'string' || spawnCommand.trim() === '') {
    pushCheck(checks, 'spawn_command', false, CODES.spawn_command_missing, '')
    return fail(CODES.spawn_command_missing, '')
  }
  pushCheck(checks, 'spawn_command', true)

  const tokens = tokenizeSpawnCommand(spawnCommand)
  const dashIndex = tokens.indexOf('--')
  let shapeDetail = ''
  let shapeOk = false
  if (dashIndex < 0) {
    shapeDetail = 'no_double_dash'
  } else {
    const head = tokens.slice(0, dashIndex)
    if (head.length !== 2) shapeDetail = 'head_len_' + head.length
    else if (head[0] !== 'node') shapeDetail = 'head_not_node'
    else if (!normalizeSlashes(head[1]).endsWith(SUPERVISOR_TAIL)) shapeDetail = 'head_not_supervisor'
    else shapeOk = true
  }
  if (!shapeOk) {
    pushCheck(checks, 'spawn_command_shape', false, CODES.spawn_command_not_supervisor, shapeDetail)
    return fail(CODES.spawn_command_not_supervisor, shapeDetail)
  }
  pushCheck(checks, 'spawn_command_shape', true)

  const repoSlash = normalizeSlashes(repo).replace(/\/+$/, '')
  // 2026-12-08 user model ruling: the authoritative spawn_command carries a
  // "-Model <id>" pair after the runtime flag, so the driver needs ten tokens.
  // The model id is NOT hardcoded here: it moves with the desktop provider
  // (`auto` was rejected by the MiniMax sidecar with 400 unknown model), and a
  // second copy of it inside this checker is a second place to forget. The
  // template's own model token is the expected one; the prompt is compared
  // against the template by the render check further down, so a drift between
  // the two is still caught.
  const modelIdx = tokens.indexOf('-Model', dashIndex + 1)
  const templateModel = modelIdx >= 0 && modelIdx + 1 < tokens.length ? tokens[modelIdx + 1] : ''
  if (!templateModel) {
    pushCheck(checks, 'spawn_command_shape', false, CODES.spawn_command_args_mismatch, 'model_token_missing')
    return fail(CODES.spawn_command_args_mismatch, 'model_token_missing')
  }
  const expectedArgs = [
    '-Runtime', DEFAULT_RUNTIME,
    '-Model', templateModel,
    '-PromptFile', repoSlash + '/' + DEFAULT_PROMPT_REL,
    '-WorkspaceDir', repoSlash,
    '-Execute', '-AdoptLock'
  ]
  const gotArgs = tokens.slice(dashIndex + 1).map((t) => normalizeSlashes(substituteRepo(t, repo)))
  let argsDetail = ''
  let argsOk = gotArgs.length === expectedArgs.length
  if (!argsOk) {
    argsDetail = 'len_' + gotArgs.length + '_expected_' + expectedArgs.length
  } else {
    for (let i = 0; i < expectedArgs.length; i++) {
      if (gotArgs[i] !== expectedArgs[i]) {
        argsOk = false
        argsDetail = 'at_' + i + '_got_' + gotArgs[i] + '_expected_' + expectedArgs[i]
        break
      }
    }
  }
  if (!argsOk) {
    pushCheck(checks, 'spawn_command_args', false, CODES.spawn_command_args_mismatch, argsDetail)
    return fail(CODES.spawn_command_args_mismatch, argsDetail)
  }
  pushCheck(checks, 'spawn_command_args', true)

  const rendered = renderCommand(spawnCommand, repo)

  let promptText = ''
  try {
    promptText = fs.readFileSync(prompt, 'utf8')
  } catch {
    pushCheck(checks, 'prompt_readable', false, CODES.prompt_unreadable, prompt)
    return fail(CODES.prompt_unreadable, prompt, rendered)
  }
  pushCheck(checks, 'prompt_readable', true)

  const extracted = extractPromptCommand(promptText)
  if (!extracted.ok) {
    pushCheck(checks, 'prompt_command', false, CODES.prompt_command_missing, extracted.value)
    return fail(CODES.prompt_command_missing, extracted.value, rendered)
  }
  pushCheck(checks, 'prompt_command', true)

  if (extracted.value !== rendered) {
    const detail = 'in_prompt=' + extracted.value + ' rendered=' + rendered
    pushCheck(checks, 'render_match', false, CODES.render_mismatch, detail)
    return fail(CODES.render_mismatch, detail, rendered)
  }
  pushCheck(checks, 'render_match', true)

  const supervisorResult = checkSupervisor(supervisor)
  for (const entry of supervisorResult.checks) checks.push(entry)
  if (!supervisorResult.ok) {
    return fail(supervisorResult.code, supervisorResult.detail, rendered)
  }

  return { action: 'ok', code: CODES.ok, checks: checks, rendered: rendered, detail: '' }
}

/* ---------------------------------------------------------------------- cli */

function parseCli(argv) {
  const options = {
    repo: '',
    descriptor: '',
    prompt: '',
    supervisor: '',
    json: false,
    quiet: false
  }
  const args = Array.isArray(argv) ? argv : []
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (BOOL_FLAGS.indexOf(arg) >= 0) {
      if (arg === '--json') options.json = true
      else options.quiet = true
      continue
    }
    if (VALUE_FLAGS.indexOf(arg) < 0) return { ok: false, code: CODES.usage_error, options: options }
    const value = args[i + 1]
    if (typeof value !== 'string' || value === '' ||
        BOOL_FLAGS.indexOf(value) >= 0 || VALUE_FLAGS.indexOf(value) >= 0) {
      return { ok: false, code: CODES.usage_error, options: options }
    }
    i++
    if (arg === '--repo') options.repo = value
    else if (arg === '--descriptor') options.descriptor = value
    else if (arg === '--prompt') options.prompt = value
    else if (arg === '--supervisor') options.supervisor = value
  }
  return { ok: true, code: CODES.ok, options: options }
}

/**
 * Run the CLI. write is the line sink; when omitted the line goes to stdout.
 * Returns the process exit code (0 ok, 1 red, 2 usage).
 */
function run(argv, write) {
  const emit = typeof write === 'function'
    ? write
    : (line) => { process.stdout.write(String(line) + '\n') }
  const args = Array.isArray(argv) ? argv : []
  const wantsJson = args.indexOf('--json') >= 0
  const wantsQuiet = args.indexOf('--quiet') >= 0

  const parsed = parseCli(args)
  if (!parsed.ok) {
    if (wantsJson) {
      emit(JSON.stringify({
        action: 'fail', code: CODES.usage_error, checks: [], rendered: '',
        repo: '', descriptor: '', prompt: '', supervisor: ''
      }))
    } else if (!wantsQuiet) {
      emit('WIRING_CHECK action=fail code=' + CODES.usage_error + ' detail=' + CODES.usage_error)
    }
    return 2
  }

  const options = parsed.options
  const repo = options.repo ? options.repo : path.resolve(__dirname, '..')
  const descriptor = options.descriptor ? options.descriptor : path.join(repo, DEFAULT_DESCRIPTOR_REL)
  const prompt = options.prompt ? options.prompt : path.join(repo, DEFAULT_PROMPT_REL)
  const supervisor = options.supervisor ? options.supervisor : path.join(repo, DEFAULT_SUPERVISOR_REL)

  const result = checkWiring({ repo: repo, descriptor: descriptor, prompt: prompt, supervisor: supervisor })

  if (wantsJson) {
    emit(JSON.stringify({
      action: result.action,
      code: result.code,
      checks: result.checks,
      rendered: result.rendered,
      repo: repo,
      descriptor: descriptor,
      prompt: prompt,
      supervisor: supervisor
    }))
  } else if (!wantsQuiet) {
    if (result.action === 'ok') {
      emit('WIRING_CHECK action=ok checks=' + result.checks.length)
    } else {
      emit('WIRING_CHECK action=fail code=' + result.code + ' detail=' + sanitizeDetail(result.detail))
    }
  }
  return result.action === 'ok' ? 0 : 1
}

module.exports = {
  checkWiring: checkWiring,
  run: run,
  parseCli: parseCli,
  tokenizeSpawnCommand: tokenizeSpawnCommand,
  renderCommand: renderCommand,
  extractPromptCommand: extractPromptCommand,
  checkSupervisor: checkSupervisor,
  CODES: CODES
}

if (require.main === module) {
  process.exitCode = run(process.argv.slice(2))
}
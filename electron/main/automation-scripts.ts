import fs from 'node:fs'
import path from 'node:path'
import type { WriteSource } from './write-guard'

/**
 * 自动化脚本引擎（C62）：对齐达笔 `resources/automation-scripts/*.json` 的步骤 DSL。
 *
 * 设计要点：
 * - 本文件**纯 Node**（不 import electron）—— 被纯 Node 自测直接 import；
 *   落盘（library）与 Markdown 组装（browser-markdown）在函数内动态 import。
 * - 加载器：目录递归扫描 JSON，非法脚本跳过并把原因记入 issues（不拖垮其余脚本）。
 * - 步骤白名单：wait / click / scroll / waitForNavigation / execute / assertPageState / saveMarkdown；
 *   未支持的动作用 `AUTOMATION_ACTION_UNSUPPORTED` 明确报错（不静默跳过）。
 * - waitForNavigation 用**轮询式**落地判定（C63）：宿主那个 `wait-for-navigation` op 语义是
 *   「等*下一次*导航事件」，必须提前 armed；而 DSL 里 click 与 waitForNavigation 是前后两步，
 *   走到这一步时导航往往已经发生完了 ⇒ 那个 op 只会干等到超时。故改成轮询当前 URL。
 * - execute 的 fn 是**页面上下文函数源码**，经宿主 eval 以 `(fn)(__ctx)` 调用；
 *   fnFile 只允许脚本目录内 `.js`（防穿越）。
 * - saveMarkdown 永远落 ecclaw 文件库（不写任意路径）；destDir/defaultDir 只作为
 *   requestedDir 记录在结果里，供调用方追溯达笔脚本的目录意图。
 */

export interface AutomationVariableSpec {
  key: string
  label?: string
  type?: string
  required?: boolean
  placeholder?: string
  default?: unknown
}

export interface AutomationStep {
  action: string
  description?: string
  duration?: number | number[]
  timeout?: number
  postWait?: number
  params?: Record<string, unknown>
}

export interface AutomationScript {
  id: string
  platform?: string
  name: string
  description?: string
  startUrl?: string
  variables: AutomationVariableSpec[]
  steps: AutomationStep[]
}

export interface LoadedAutomationScript {
  script: AutomationScript
  /** 脚本 JSON 的绝对路径 */
  file: string
  /** 脚本所在根目录（fnFile 的安全边界） */
  rootDir: string
}

export interface AutomationScriptIssue {
  file: string
  error: string
}

export interface AutomationLoadResult {
  scripts: LoadedAutomationScript[]
  issues: AutomationScriptIssue[]
}

/** 执行器只需要宿主的最小能力面（BrowserHost 结构性满足；单测可注入 stub） */
export interface AutomationHost {
  open?: (url: string) => Promise<unknown>
  info?: () => { url?: string; title?: string }
  eval?: (source: string, options?: { timeoutMs?: number }) => Promise<unknown>
  runOp?: (
    op: string,
    params: Record<string, unknown>,
    options?: { timeoutMs?: number; source?: WriteSource; mode?: 'blocking' | 'deferred' }
  ) => Promise<unknown>
}

export interface AutomationDeps {
  sleep?: (ms: number) => Promise<void>
  saveMarkdown?: (fileName: string, markdown: string) => Promise<unknown> | unknown
  pickDelay?: (duration: number | number[] | undefined) => number
  now?: () => number
  savedAt?: () => string
}

export interface AutomationStepRecord {
  index: number
  action: string
  description?: string
  durationMs: number
  value?: unknown
}

export interface AutomationRunResult {
  scriptId: string
  name: string
  startedAt: string
  durationMs: number
  steps: AutomationStepRecord[]
  outputs: Record<string, unknown>
  contextKeys: string[]
}

export interface AutomationExecuteOptions {
  deps?: AutomationDeps
  source?: WriteSource
  initialUrl?: string
  skipStartUrl?: boolean
}

export const AUTOMATION_STEP_ACTIONS = [
  'wait',
  'click',
  'scroll',
  'waitForNavigation',
  'execute',
  'assertPageState',
  'saveMarkdown'
] as const

const SCRIPT_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/
const VARIABLE_KEY_RE = /^[A-Za-z0-9_.-]+$/
const TEMPLATE_RE = /\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}/g
const MAX_FN_FILE_BYTES = 512 * 1024
const ASSERT_CONDITION_TYPES = ['text', 'selector', 'url', 'title'] as const

function automationError(code: string, message: string): Error & { code: string } {
  return Object.assign(new Error(message), { code })
}

function errorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = (err as { message?: unknown }).message
    return String(msg ?? err)
  }
  return String(err)
}

function errorCode(err: unknown): string {
  if (err && typeof err === 'object' && typeof (err as { code?: unknown }).code === 'string') {
    return String((err as { code: string }).code)
  }
  return ''
}

function positiveNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

function numberOrUndefined(value: unknown): number | undefined {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) && n > 0 ? n : undefined
}

function pickText(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  return ''
}

/* ---------------- 校验与加载 ---------------- */

export function validateAutomationScript(raw: unknown, label = 'script'): AutomationScript {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：脚本必须是 JSON 对象`)
  }
  const obj = raw as Record<string, unknown>
  const id = typeof obj.id === 'string' ? obj.id.trim() : ''
  if (!SCRIPT_ID_RE.test(id)) {
    throw automationError(
      'AUTOMATION_SCRIPT_INVALID',
      `${label}：id 缺失或不合法（需字母数字开头，仅含字母数字 . _ -，最长 64）`
    )
  }
  const name = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : id
  const description = typeof obj.description === 'string' ? obj.description.trim() : undefined
  const platform = typeof obj.platform === 'string' ? obj.platform.trim() : undefined
  const startUrl = typeof obj.startUrl === 'string' ? obj.startUrl.trim() : undefined

  const variables: AutomationVariableSpec[] = []
  if (obj.variables !== undefined) {
    if (!Array.isArray(obj.variables)) {
      throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：variables 必须是数组`)
    }
    const seenKeys = new Set<string>()
    for (let i = 0; i < obj.variables.length; i++) {
      const item = obj.variables[i]
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：variables[${i}] 必须是对象`)
      }
      const v = item as Record<string, unknown>
      const key = typeof v.key === 'string' ? v.key.trim() : ''
      if (!key || !VARIABLE_KEY_RE.test(key)) {
        throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：variables[${i}].key 缺失或不合法`)
      }
      if (seenKeys.has(key)) {
        throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：variables 存在重复 key：${key}`)
      }
      seenKeys.add(key)
      const spec: AutomationVariableSpec = { key }
      if (typeof v.label === 'string' && v.label.trim()) spec.label = v.label.trim()
      if (typeof v.type === 'string' && v.type.trim()) spec.type = v.type.trim()
      if (v.required === true) spec.required = true
      if (typeof v.placeholder === 'string' && v.placeholder) spec.placeholder = v.placeholder
      if (v.default !== undefined) spec.default = v.default
      variables.push(spec)
    }
  }

  if (!Array.isArray(obj.steps) || obj.steps.length === 0) {
    throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：steps 必须是非空数组`)
  }
  const steps: AutomationStep[] = []
  for (let i = 0; i < obj.steps.length; i++) {
    const item = obj.steps[i]
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：steps[${i}] 必须是对象`)
    }
    const s = item as Record<string, unknown>
    const action = typeof s.action === 'string' ? s.action.trim() : ''
    if (!action) throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：steps[${i}].action 缺失`)
    const step: AutomationStep = { action }
    if (typeof s.description === 'string' && s.description.trim()) step.description = s.description.trim()
    if (s.duration !== undefined) {
      const dur = s.duration
      const okNumber = typeof dur === 'number' && Number.isFinite(dur) && dur >= 0
      const okArray =
        Array.isArray(dur) &&
        dur.length >= 1 &&
        dur.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)
      if (!okNumber && !okArray) {
        throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：steps[${i}].duration 必须是非负数或数字数组`)
      }
      step.duration = dur as number | number[]
    }
    if (s.timeout !== undefined) {
      if (typeof s.timeout !== 'number' || !Number.isFinite(s.timeout) || s.timeout < 0) {
        throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：steps[${i}].timeout 必须是非负数`)
      }
      step.timeout = s.timeout
    }
    if (s.postWait !== undefined) {
      if (typeof s.postWait !== 'number' || !Number.isFinite(s.postWait) || s.postWait < 0) {
        throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：steps[${i}].postWait 必须是非负数`)
      }
      step.postWait = s.postWait
    }
    if (s.params !== undefined) {
      if (!s.params || typeof s.params !== 'object' || Array.isArray(s.params)) {
        throw automationError('AUTOMATION_SCRIPT_INVALID', `${label}：steps[${i}].params 必须是对象`)
      }
      step.params = s.params as Record<string, unknown>
    }
    steps.push(step)
  }

  const script: AutomationScript = { id, name, variables, steps }
  if (description) script.description = description
  if (platform) script.platform = platform
  if (startUrl) script.startUrl = startUrl
  return script
}

/* ---------------- C65：草稿校验与落盘（界面里新建 / 编辑脚本） ---------------- */

/** fn 源码长度上限（只编译不执行，防病态输入拖慢主进程） */
const MAX_FN_SOURCE_CHARS = 64 * 1024

/** 草稿校验结果（错误面向普通用户，不抛异常） */
export interface AutomationDraftCheck {
  ok: boolean
  errors: string[]
  warnings: string[]
  /** 校验通过时的规范化脚本 */
  script?: AutomationScript
}

/**
 * 检查 execute 步骤的 fn 源码语法。
 *
 * 只**编译**不执行：用 `new Function` 把源码包成 `return (源码);` ——
 * 编译即语法检查，同时强制「单表达式」写法（与运行时 `(fn)(ctx)` 的包法一致）。
 */
export function checkAutomationFnSource(source: unknown): string | null {
  const src = typeof source === 'string' ? source.trim() : ''
  if (!src) return 'fn 不能为空'
  if (src.length > MAX_FN_SOURCE_CHARS) return `fn 太长（上限 ${MAX_FN_SOURCE_CHARS} 字符）`
  try {
    // 只编译，不调用 ⇒ 用户代码不会在主进程里跑起来
    new Function(`"use strict"; return (${src});`)
  } catch (err) {
    return `${errorMessage(err)}（fn 必须是一个表达式，例如 (ctx) => ({ ... })）`
  }
  return null
}

/** 收集一段文本里用到的模板变量名 */
function templateKeys(text: string): string[] {
  const out: string[] = []
  const re = new RegExp(TEMPLATE_RE.source, 'g')
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) out.push(m[1])
  return out
}

/** 递归收集对象里的所有字符串（用于模板变量扫描；fn 源码不做模板替换，跳过） */
function collectStrings(value: unknown, out: string[]): void {
  if (typeof value === 'string') {
    out.push(value)
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out)
    return
  }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      if (key === 'fn') continue
      collectStrings(item, out)
    }
  }
}

/**
 * 校验一份脚本草稿（界面保存前用）：结构 + 动作白名单 + 模板变量 + fn 语法。
 * 与运行时校验同源（结构校验复用 validateAutomationScript），但**收集全部问题**再一次性报给用户。
 */
export function checkAutomationScriptDraft(raw: unknown): AutomationDraftCheck {
  const errors: string[] = []
  const warnings: string[] = []
  let script: AutomationScript
  try {
    script = validateAutomationScript(raw, '脚本')
  } catch (err) {
    return { ok: false, errors: [errorMessage(err)], warnings }
  }

  const declared = new Set(script.variables.map((v) => v.key))
  const texts: string[] = []
  if (script.startUrl) texts.push(script.startUrl)

  for (let i = 0; i < script.steps.length; i++) {
    const step = script.steps[i]
    const params = step.params ?? {}
    if (!(AUTOMATION_STEP_ACTIONS as readonly string[]).includes(step.action)) {
      errors.push(
        `第 ${i + 1} 步的动作「${step.action}」不在白名单里（可用：${AUTOMATION_STEP_ACTIONS.join('、')}）`
      )
    }
    const fn = typeof params.fn === 'string' ? params.fn.trim() : ''
    const fnFile = typeof params.fnFile === 'string' ? params.fnFile.trim() : ''
    if (fn && fnFile) errors.push(`第 ${i + 1} 步：fn 与 fnFile 只能给一个`)
    if (fn) {
      const fnError = checkAutomationFnSource(fn)
      if (fnError) errors.push(`第 ${i + 1} 步的 fn 语法有误：${fnError}`)
    }
    collectStrings(params, texts)
  }

  for (const text of texts) {
    for (const key of templateKeys(text)) {
      if (!declared.has(key)) errors.push(`引用了未声明的变量「${key}」（请在「变量」里补上它）`)
    }
  }

  if (!script.startUrl) warnings.push('没有填起始地址：运行时需要宿主已经打开目标页面')
  if (!script.variables.length) warnings.push('这个脚本没有变量：调用方无法传参')

  return { ok: errors.length === 0, errors, warnings, script }
}

/**
 * 把脚本草稿落盘到目录（界面里「保存脚本」用）。
 * - 文件名由 id 拼成（id 已过白名单 ⇒ 不会越出目录）；
 * - 先写临时文件再改名 ⇒ 不会留下半个文件；
 * - 校验不过直接抛错（错误码 AUTOMATION_SCRIPT_INVALID）。
 */
export function saveAutomationScriptFile(
  dir: string,
  raw: unknown,
  targetFile?: string
): { file: string; id: string } {
  const check = checkAutomationScriptDraft(raw)
  if (!check.ok || !check.script) {
    throw automationError('AUTOMATION_SCRIPT_INVALID', check.errors.join('；') || '脚本校验未通过')
  }
  const root = path.resolve(dir)
  let file = path.join(root, `${check.script.id}.json`)
  if (path.dirname(file) !== root) {
    throw automationError('AUTOMATION_SCRIPT_INVALID', `脚本 id 非法：${check.script.id}`)
  }
  // 编辑已有脚本：写回**同一个文件**（文件名未必等于 id，避免留下两份同 id 的脚本）
  if (typeof targetFile === 'string' && targetFile.trim()) {
    const resolved = path.resolve(targetFile.trim())
    if (resolved !== root && !resolved.startsWith(root + path.sep)) {
      throw automationError('AUTOMATION_SCRIPT_INVALID', `目标文件越出本地脚本目录：${targetFile}`)
    }
    if (path.extname(resolved).toLowerCase() !== '.json') {
      throw automationError('AUTOMATION_SCRIPT_INVALID', `目标文件必须是 .json：${targetFile}`)
    }
    file = resolved
  }
  try {
    fs.mkdirSync(root, { recursive: true })
  } catch (err) {
    throw automationError('AUTOMATION_SCRIPT_INVALID', `建不出脚本目录：${errorMessage(err)}`)
  }
  const text = `${JSON.stringify(raw, null, 2)}\n`
  const tmp = `${file}.tmp`
  try {
    fs.writeFileSync(tmp, text, 'utf8')
    fs.renameSync(tmp, file)
  } catch (err) {
    try {
      fs.rmSync(tmp, { force: true })
    } catch {
      /* ignore */
    }
    throw automationError('AUTOMATION_SCRIPT_INVALID', `写脚本文件失败：${errorMessage(err)}`)
  }
  return { file, id: check.script.id }
}

/**
 * C67：删除本地脚本目录里的一个脚本文件（界面「删除脚本」用）。
 * - 只允许删本地目录内的 .json 普通文件（内置目录 / 越界路径 / 非 .json 一律拒绝）；
 * - 不读内容 ⇒ 写坏的 JSON 也能删掉；
 * - 文件不存在 ⇒ AUTOMATION_SCRIPT_NOT_FOUND。
 */
export function deleteAutomationScriptFile(rootDir: string, file: string): { file: string } {
  const root = path.resolve(rootDir)
  const raw = typeof file === 'string' ? file.trim() : ''
  if (!raw) {
    throw automationError('AUTOMATION_SCRIPT_DELETE_REJECTED', '要删除的脚本文件不能为空')
  }
  const resolved = path.resolve(raw)
  if (resolved === root || !resolved.startsWith(root + path.sep)) {
    throw automationError('AUTOMATION_SCRIPT_DELETE_REJECTED', `只能删除本地脚本目录里的脚本：${raw}`)
  }
  if (path.extname(resolved).toLowerCase() !== '.json') {
    throw automationError('AUTOMATION_SCRIPT_DELETE_REJECTED', `只能删除 .json 脚本文件：${raw}`)
  }
  let stat: fs.Stats
  try {
    stat = fs.lstatSync(resolved)
  } catch {
    throw automationError('AUTOMATION_SCRIPT_NOT_FOUND', `脚本文件不存在：${raw}`)
  }
  if (!stat.isFile()) {
    throw automationError('AUTOMATION_SCRIPT_DELETE_REJECTED', `不是普通文件，拒绝删除：${raw}`)
  }
  try {
    fs.unlinkSync(resolved)
  } catch (err) {
    throw automationError('AUTOMATION_SCRIPT_DELETE_REJECTED', `删除脚本文件失败：${errorMessage(err)}`)
  }
  return { file: resolved }
}

/** 读脚本文件原文（编辑器回填用；只允许脚本目录内的 .json） */
export function readAutomationScriptDraft(rootDir: string, file: string): Record<string, unknown> {
  const root = path.resolve(rootDir)
  const resolved = path.resolve(file)
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    throw automationError('AUTOMATION_FN_PATH_REJECTED', `脚本文件越出脚本目录：${file}`)
  }
  if (path.extname(resolved).toLowerCase() !== '.json') {
    throw automationError('AUTOMATION_SCRIPT_INVALID', `脚本文件必须是 .json：${file}`)
  }
  const raw = JSON.parse(fs.readFileSync(resolved, 'utf8')) as unknown
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw automationError('AUTOMATION_SCRIPT_INVALID', '脚本文件不是 JSON 对象')
  }
  return raw as Record<string, unknown>
}

/** 读脚本目录内的 fnFile（只允许根内 `.js`，防路径穿越与任意读） */
export function readAutomationFnFile(rootDir: string, fnFile: string): string {
  const root = path.resolve(rootDir)
  const rel = typeof fnFile === 'string' ? fnFile.trim() : ''
  if (!rel) throw automationError('AUTOMATION_FN_PATH_REJECTED', 'fnFile 不能为空')
  const resolved = path.resolve(root, rel)
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    throw automationError('AUTOMATION_FN_PATH_REJECTED', `fnFile 越出脚本目录：${rel}`)
  }
  if (path.extname(resolved).toLowerCase() !== '.js') {
    throw automationError('AUTOMATION_FN_PATH_REJECTED', `fnFile 只允许 .js 文件：${rel}`)
  }
  let stat: fs.Stats
  try {
    stat = fs.statSync(resolved)
  } catch {
    throw automationError('AUTOMATION_FN_NOT_FOUND', `fnFile 不存在：${rel}`)
  }
  if (!stat.isFile()) throw automationError('AUTOMATION_FN_NOT_FOUND', `fnFile 不是文件：${rel}`)
  if (stat.size > MAX_FN_FILE_BYTES) {
    throw automationError('AUTOMATION_FN_TOO_LARGE', `fnFile 过大（上限 ${MAX_FN_FILE_BYTES} B）：${rel}`)
  }
  return fs.readFileSync(resolved, 'utf8')
}

function assertStepFnFiles(script: AutomationScript, rootDir: string): void {
  for (const step of script.steps) {
    const fnFile = step.params && typeof step.params.fnFile === 'string' ? step.params.fnFile.trim() : ''
    if (fnFile) readAutomationFnFile(rootDir, fnFile)
  }
}

function walkJsonFiles(dir: string, out: string[]): void {
  let entries: fs.Dirent[]
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }
  entries.sort((a, b) => a.name.localeCompare(b.name))
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkJsonFiles(full, out)
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.json')) out.push(full)
  }
}

/**
 * 按目录顺序加载自动化脚本（先出现的目录优先；同 id 后者忽略）。
 * 非法脚本不抛错，原因记入 issues。
 */
export function loadAutomationScripts(dirs: string[]): AutomationLoadResult {
  const scripts: LoadedAutomationScript[] = []
  const issues: AutomationScriptIssue[] = []
  const seenIds = new Set<string>()
  for (const dir of dirs) {
    if (!dir || typeof dir !== 'string') continue
    const files: string[] = []
    if (fs.existsSync(dir)) walkJsonFiles(dir, files)
    for (const file of files) {
      try {
        const raw = JSON.parse(fs.readFileSync(file, 'utf8')) as unknown
        const script = validateAutomationScript(raw, path.basename(file))
        assertStepFnFiles(script, dir)
        if (seenIds.has(script.id)) continue
        seenIds.add(script.id)
        scripts.push({ script, file, rootDir: dir })
      } catch (err) {
        issues.push({ file, error: errorMessage(err) })
      }
    }
  }
  return { scripts, issues }
}

export function findAutomationScript(dirs: string[], scriptId: string): LoadedAutomationScript {
  const id = typeof scriptId === 'string' ? scriptId.trim() : ''
  const { scripts } = loadAutomationScripts(dirs)
  const found = scripts.find((item) => item.script.id === id)
  if (!found) throw automationError('AUTOMATION_SCRIPT_NOT_FOUND', `未找到自动化脚本：${id || '(空)'}`)
  return found
}

/* ---------------- 变量与模板 ---------------- */

export function renderTemplate(text: string, variables: Record<string, string>): string {
  return String(text ?? '').replace(TEMPLATE_RE, (_match, key: string) => {
    if (!Object.prototype.hasOwnProperty.call(variables, key)) {
      throw automationError('AUTOMATION_VARIABLE_MISSING', `模板变量未声明：${key}`)
    }
    return variables[key]
  })
}

export function resolveAutomationVariables(script: AutomationScript, provided: unknown): Record<string, string> {
  const source =
    provided && typeof provided === 'object' && !Array.isArray(provided)
      ? (provided as Record<string, unknown>)
      : {}
  const out: Record<string, string> = {}
  for (const spec of script.variables) {
    let raw = source[spec.key]
    if (raw === undefined || raw === null || raw === '') raw = spec.default
    let text = ''
    if (typeof raw === 'string') text = raw
    else if (typeof raw === 'number' && Number.isFinite(raw)) text = String(raw)
    else if (typeof raw === 'boolean') text = raw ? 'true' : 'false'
    if (spec.required && !text.trim()) {
      throw automationError('AUTOMATION_VARIABLE_MISSING', `脚本 ${script.id} 缺少必填变量：${spec.key}`)
    }
    out[spec.key] = text
  }
  return out
}

export function pickAutomationDelay(
  duration: number | number[] | undefined,
  rng: () => number = Math.random
): number {
  if (typeof duration === 'number' && Number.isFinite(duration) && duration > 0) return Math.round(duration)
  if (Array.isArray(duration)) {
    const nums = duration.filter((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)
    if (nums.length === 0) return 0
    const min = Math.min(...nums)
    const max = Math.max(...nums)
    if (max <= min) return Math.round(min)
    return Math.round(min + rng() * (max - min))
  }
  return 0
}

export function automationLocalStamp(date: Date = new Date()): string {
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}`
}

/* ---------------- 断言条件 ---------------- */

export interface AutomationAssertCondition {
  type: string
  value: string
}

export function normalizeAssertConditions(raw: unknown): AutomationAssertCondition[] {
  if (!Array.isArray(raw)) return []
  const out: AutomationAssertCondition[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const obj = item as Record<string, unknown>
    const type = typeof obj.type === 'string' ? obj.type.trim() : ''
    const value =
      typeof obj.value === 'string' ? obj.value : obj.value === undefined || obj.value === null ? '' : String(obj.value)
    if (!type || !value) continue
    if (!(ASSERT_CONDITION_TYPES as readonly string[]).includes(type)) {
      throw automationError(
        'AUTOMATION_ASSERT_INVALID',
        `assertPageState 不支持的条件类型：${type}（支持：${ASSERT_CONDITION_TYPES.join(', ')}）`
      )
    }
    out.push({ type, value })
  }
  return out
}

/** 页面内探针：返回命中的 failWhen 条件（空数组 = 断言通过） */
export function buildAssertProbeSource(conditions: AutomationAssertCondition[]): string {
  return `(() => {
  const conditions = ${JSON.stringify(conditions)}
  const doc = typeof document !== 'undefined' ? document : null
  const text = doc && doc.body ? String(doc.body.innerText || doc.body.textContent || '') : ''
  const url = typeof location !== 'undefined' ? String(location.href || '') : ''
  const title = doc ? String(doc.title || '') : ''
  const hits = []
  for (const c of conditions) {
    if (!c || typeof c !== 'object') continue
    const value = String(c.value == null ? '' : c.value)
    let hit = false
    if (c.type === 'text') hit = text.includes(value)
    else if (c.type === 'selector') { try { hit = !!(doc && doc.querySelector(value)) } catch { hit = false } }
    else if (c.type === 'url') hit = url.includes(value)
    else if (c.type === 'title') hit = title.includes(value)
    if (hit) hits.push(c)
  }
  return { hits, url, title }
})()`
}

export function htmlToPlainText(html: string): string {
  return String(html ?? '')
    .replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/(p|div|section|article|li|h[1-6]|tr|blockquote|pre)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/* ---------------- 步骤执行器 ---------------- */

interface StepRunContext {
  host: AutomationHost
  vars: Record<string, string>
  loaded: LoadedAutomationScript
  source: WriteSource
  deps: AutomationDeps
  sleep: (ms: number) => Promise<void>
  now: () => number
  savedAt: () => string
  context: Record<string, unknown>
  outputs: Record<string, unknown>
}

async function defaultSaveMarkdown(fileName: string, markdown: string): Promise<unknown> {
  const lib = await import('./library')
  return lib.saveMarkdownFile(fileName, markdown)
}

async function runAssertPageState(run: StepRunContext, step: AutomationStep): Promise<unknown> {
  const params = step.params ?? {}
  const conditions = normalizeAssertConditions(params.failWhen)
  const errorText =
    typeof params.errorMessage === 'string' && params.errorMessage.trim()
      ? params.errorMessage.trim()
      : '页面状态断言失败'
  const timeoutMs = positiveNumber(params.timeoutMs, positiveNumber(step.timeout, 3000))
  if (conditions.length === 0) return { passed: true, attempts: 0, waitedMs: 0, conditions: 0 }
  const hostEval = typeof run.host.eval === 'function' ? run.host.eval.bind(run.host) : undefined
  if (!hostEval) throw automationError('AUTOMATION_HOST_MISSING', 'assertPageState 步骤需要宿主 eval')
  const probe = buildAssertProbeSource(conditions)
  const started = run.now()
  const deadline = started + timeoutMs
  let attempts = 0
  for (;;) {
    attempts += 1
    const res = await hostEval(probe, { timeoutMs: Math.max(1000, timeoutMs) })
    const rawHits =
      res && typeof res === 'object' && Array.isArray((res as { hits?: unknown[] }).hits)
        ? ((res as { hits: unknown[] }).hits as unknown[])
        : []
    if (rawHits.length === 0) {
      return { passed: true, attempts, waitedMs: Math.max(0, run.now() - started) }
    }
    const remaining = deadline - run.now()
    if (remaining <= 0) {
      const detail = rawHits
        .map((h) => {
          const obj = h && typeof h === 'object' ? (h as Record<string, unknown>) : {}
          return `${String(obj.type ?? '?')}:${String(obj.value ?? '')}`
        })
        .join('、')
      throw automationError('AUTOMATION_ASSERT_FAILED', `${errorText}（命中：${detail}）`)
    }
    await run.sleep(Math.min(150, Math.max(1, remaining)))
  }
}

async function runExecuteStep(run: StepRunContext, step: AutomationStep): Promise<unknown> {
  const params = step.params ?? {}
  const saveAs = pickText(params.saveAs) || 'result'
  let fn = typeof params.fn === 'string' ? params.fn.trim() : ''
  if (!fn) {
    const fnFile = typeof params.fnFile === 'string' ? params.fnFile.trim() : ''
    if (fnFile) fn = readAutomationFnFile(run.loaded.rootDir, fnFile).trim()
    else throw automationError('AUTOMATION_FN_MISSING', 'execute 步骤缺少 fn 或 fnFile')
  }
  const hostEval = typeof run.host.eval === 'function' ? run.host.eval.bind(run.host) : undefined
  if (!hostEval) throw automationError('AUTOMATION_HOST_MISSING', 'execute 步骤需要宿主 eval')
  const info = typeof run.host.info === 'function' ? run.host.info() : { url: '', title: '' }
  const pageCtx = {
    variables: { ...run.vars },
    page: { url: String(info?.url ?? ''), title: String(info?.title ?? '') }
  }
  const source = `(${fn})(${JSON.stringify(pageCtx)})`
  const timeoutMs = positiveNumber(params.timeoutMs, positiveNumber(step.timeout, 30000))
  const value = await hostEval(source, { timeoutMs })
  run.context[saveAs] = value === undefined ? null : value
  const stored = run.context[saveAs]
  const keys =
    stored && typeof stored === 'object' && !Array.isArray(stored)
      ? Object.keys(stored as Record<string, unknown>)
      : []
  return { saveAs, keys }
}

async function runSaveMarkdownStep(run: StepRunContext, step: AutomationStep): Promise<unknown> {
  const params = step.params ?? {}
  const inputFrom = pickText(params.inputFrom) || 'article'
  if (!Object.prototype.hasOwnProperty.call(run.context, inputFrom)) {
    throw automationError('AUTOMATION_INPUT_MISSING', `saveMarkdown 找不到输入：${inputFrom}`)
  }
  const raw = run.context[inputFrom]
  const article = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
  const info = typeof run.host.info === 'function' ? run.host.info() : { url: '', title: '' }
  const title = pickText(article.title, info?.title) || '无标题'
  const url = pickText(article.url, info?.url)
  const body =
    pickText(article.contentText, article.markdown, typeof raw === 'string' ? raw : '') ||
    htmlToPlainText(typeof article.contentHtml === 'string' ? article.contentHtml : '')
  if (!body) throw automationError('AUTOMATION_INPUT_EMPTY', 'saveMarkdown 输入没有正文内容')
  const destDir = renderTemplate(pickText(params.destDir), run.vars)
  const defaultDir = renderTemplate(pickText(params.defaultDir), run.vars)
  const requestedDir = destDir || defaultDir
  const markdownMod = await import('./browser-markdown')
  const markdown = markdownMod.buildSavedMarkdown({ title, url, body, savedAt: run.savedAt() })
  const saveMarkdown = run.deps.saveMarkdown ?? defaultSaveMarkdown
  const saved = await saveMarkdown(title, markdown)
  const result = { title, url, requestedDir, format: 'markdown', file: saved }
  const saveAs = pickText(params.saveAs) || 'savedMarkdown'
  run.context[saveAs] = result
  run.outputs[saveAs] = result
  return result
}

async function runOpStep(
  run: StepRunContext,
  step: AutomationStep,
  op: 'click' | 'scroll'
): Promise<unknown> {
  const runOp = typeof run.host.runOp === 'function' ? run.host.runOp.bind(run.host) : undefined
  if (!runOp) throw automationError('AUTOMATION_HOST_MISSING', `${step.action} 步骤需要宿主 runOp`)
  const params = step.params ?? {}
  const options: Record<string, unknown> =
    params.options && typeof params.options === 'object' && !Array.isArray(params.options)
      ? { ...(params.options as Record<string, unknown>) }
      : {}
  if (options.timeoutMs === undefined) {
    const timeout = positiveNumber(params.timeoutMs, positiveNumber(step.timeout, 0))
    if (timeout > 0) options.timeoutMs = timeout
  }
  const opTimeout = numberOrUndefined(options.timeoutMs)
  if (op === 'click') {
    const rawTarget =
      params.target && typeof params.target === 'object' && !Array.isArray(params.target)
        ? (params.target as Record<string, unknown>)
        : params
    const target: Record<string, unknown> = {}
    for (const key of ['selector', 'text', 'frame']) {
      const value = rawTarget[key]
      if (typeof value === 'string' && value !== '') target[key] = renderTemplate(value, run.vars)
    }
    if (Object.keys(target).length === 0) {
      throw automationError('AUTOMATION_STEP_INVALID', 'click 步骤缺少 target.selector 或 target.text')
    }
    return runOp('click', { target, options }, { source: run.source, timeoutMs: opTimeout })
  }
  if (op === 'scroll') {
    let target: Record<string, unknown>
    if (params.target && typeof params.target === 'object' && !Array.isArray(params.target)) {
      target = { ...(params.target as Record<string, unknown>) }
      if (typeof target.selector === 'string') target.selector = renderTemplate(target.selector, run.vars)
      if (typeof target.frame === 'string') target.frame = renderTemplate(target.frame, run.vars)
      const inner = target.target
      if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
        const innerObj = { ...(inner as Record<string, unknown>) }
        if (typeof innerObj.selector === 'string') innerObj.selector = renderTemplate(innerObj.selector, run.vars)
        if (typeof innerObj.frame === 'string') innerObj.frame = renderTemplate(innerObj.frame, run.vars)
        target.target = innerObj
      }
    } else {
      target = {}
      if (params.deltaY !== undefined) target.deltaY = params.deltaY
      const selector = typeof params.selector === 'string' ? renderTemplate(params.selector, run.vars) : ''
      const frame = typeof params.frame === 'string' ? renderTemplate(params.frame, run.vars) : ''
      if (selector || frame) {
        target.target = {
          ...(selector ? { selector } : {}),
          ...(frame ? { frame } : {})
        }
      }
    }
    return runOp('scroll', { target, options }, { source: run.source, timeoutMs: opTimeout })
  }
  throw automationError('AUTOMATION_ACTION_UNSUPPORTED', `不支持的宿主写操作：${op}`)
}

/**
 * C63：waitForNavigation 步骤 —— 轮询式落地判定。
 *
 * 判据：
 * - `params.urlIncludes`：落地页 URL 必须包含的片段（给了才算命中）；
 * - `params.settleMs`：URL 需连续稳定这么久才算到位（默认 300ms，挡住「先命中又跳走」）；
 * - `params.timeoutMs`：总超时（默认 10000ms）。
 * 没给 urlIncludes 时，只要 URL 稳定达到 settleMs 就算到位。
 */
async function runWaitForNavigationStep(run: StepRunContext, step: AutomationStep): Promise<unknown> {
  const params = step.params ?? {}
  const urlIncludes = pickText(params.urlIncludes) || pickText(params.url)
  const timeoutMs = positiveNumber(params.timeoutMs, positiveNumber(step.timeout, 10000))
  const settleRaw = typeof params.settleMs === 'number' ? params.settleMs : Number.NaN
  const settleMs = Number.isFinite(settleRaw) && settleRaw >= 0 ? Math.round(settleRaw) : 300
  const info = typeof run.host.info === 'function' ? run.host.info.bind(run.host) : undefined
  if (!info) throw automationError('AUTOMATION_HOST_MISSING', 'waitForNavigation 步骤需要宿主 info')
  const started = run.now()
  const deadline = started + timeoutMs
  let lastUrl = ''
  let stableSince = started
  for (;;) {
    const url = String(info()?.url ?? '')
    if (url !== lastUrl) {
      lastUrl = url
      stableSince = run.now()
    }
    const matched = urlIncludes ? url.includes(urlIncludes) : true
    const stableFor = Math.max(0, run.now() - stableSince)
    if (matched && stableFor >= settleMs) {
      return { url, matched, settledMs: stableFor, waitedMs: Math.max(0, run.now() - started) }
    }
    const remaining = deadline - run.now()
    if (remaining <= 0) {
      throw automationError(
        'AUTOMATION_NAVIGATION_TIMEOUT',
        `等待页面跳转超时（${timeoutMs}ms）${urlIncludes ? `：URL 未包含「${urlIncludes}」` : ''}` +
          `（当前 URL：${lastUrl || '(空)'}）`
      )
    }
    await run.sleep(Math.min(200, Math.max(20, remaining)))
  }
}

export async function executeAutomationScript(
  loaded: LoadedAutomationScript,
  providedVariables: unknown,
  host: AutomationHost,
  options: AutomationExecuteOptions = {}
): Promise<AutomationRunResult> {
  const script = loaded.script
  const vars = resolveAutomationVariables(script, providedVariables)
  const deps: AutomationDeps = options.deps ?? {}
  const sleep: (ms: number) => Promise<void> =
    deps.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)))
  const now = deps.now ?? (() => Date.now())
  const pickDelay = deps.pickDelay ?? pickAutomationDelay
  const savedAt = deps.savedAt ?? (() => automationLocalStamp(new Date()))
  const startedAt = automationLocalStamp(new Date())
  const startedMs = Date.now()
  const context: Record<string, unknown> = {}
  const outputs: Record<string, unknown> = {}
  const records: AutomationStepRecord[] = []
  const run: StepRunContext = {
    host,
    vars,
    loaded,
    source: options.source ?? 'ui',
    deps,
    sleep,
    now,
    savedAt,
    context,
    outputs
  }

  const startUrl = script.startUrl ? renderTemplate(script.startUrl, vars).trim() : ''
  const initialUrl = startUrl || (options.initialUrl ?? '').trim()
  if (initialUrl && options.skipStartUrl !== true) {
    if (typeof host.open !== 'function') {
      throw automationError('AUTOMATION_HOST_MISSING', '脚本需要打开页面但宿主缺少 open')
    }
    await host.open(initialUrl)
  }

  for (let i = 0; i < script.steps.length; i++) {
    const step = script.steps[i]
    const stepStart = Date.now()
    try {
      let value: unknown
      switch (step.action) {
        case 'wait': {
          const ms = pickDelay(step.duration)
          if (ms > 0) await sleep(ms)
          value = { waitedMs: ms }
          break
        }
        case 'click':
          value = await runOpStep(run, step, 'click')
          break
        case 'scroll':
          value = await runOpStep(run, step, 'scroll')
          break
        case 'waitForNavigation':
          value = await runWaitForNavigationStep(run, step)
          break
        case 'execute':
          value = await runExecuteStep(run, step)
          break
        case 'assertPageState':
          value = await runAssertPageState(run, step)
          break
        case 'saveMarkdown':
          value = await runSaveMarkdownStep(run, step)
          break
        default:
          throw automationError(
            'AUTOMATION_ACTION_UNSUPPORTED',
            `不支持的自动化步骤动作：${step.action}（支持：${AUTOMATION_STEP_ACTIONS.join(', ')}）`
          )
      }
      const postWait =
        typeof step.postWait === 'number' && Number.isFinite(step.postWait) && step.postWait > 0
          ? Math.round(step.postWait)
          : 0
      if (postWait > 0) await sleep(postWait)
      const record: AutomationStepRecord = {
        index: i + 1,
        action: step.action,
        durationMs: Math.max(0, Date.now() - stepStart)
      }
      if (step.description) record.description = step.description
      if (value !== undefined) record.value = value
      records.push(record)
    } catch (err) {
      const code = errorCode(err) || 'AUTOMATION_STEP_FAILED'
      throw automationError(
        code,
        `自动化脚本 ${script.id} 第 ${i + 1} 步（${step.action}）失败：${errorMessage(err)}`
      )
    }
  }

  return {
    scriptId: script.id,
    name: script.name,
    startedAt,
    durationMs: Math.max(0, Date.now() - startedMs),
    steps: records,
    outputs,
    contextKeys: Object.keys(context)
  }
}

/* ---------------- C66：运行历史（落用户数据目录；纯 Node ⇒ 可被自测直接 import） ---------------- */

export const AUTOMATION_RUN_HISTORY_LIMIT = 50
export const AUTOMATION_RUN_TEXT_MAX = 1000
export const AUTOMATION_RUN_ERROR_MAX = 2000

/** 一次脚本运行的历史条目（落 <userData>/openclaw/.openclaw/automation-runs.json） */
export interface AutomationRunHistoryEntry {
  id: string
  scriptId: string
  name: string
  ok: boolean
  error?: string
  /** 本地时间戳（与 AutomationRunResult.startedAt 同格式） */
  startedAt: string
  /** ISO 时刻（记录落盘的时间） */
  finishedAt: string
  durationMs: number
  source: string
  variables: Record<string, string>
  steps: AutomationStepRecord[]
  outputs: Record<string, unknown>
}

function truncateHistoryText(text: string, max: number): string {
  if (text.length <= max) return text
  return `${text.slice(0, max)}…（已截断，原长 ${text.length} 字符）`
}

/** 把值裁到可落盘大小：长文本截断、数组/对象限条数（历史文件不会无限膨胀） */
export function sanitizeAutomationHistoryValue(
  value: unknown,
  maxText = AUTOMATION_RUN_TEXT_MAX
): unknown {
  if (value === null || value === undefined) return value
  if (typeof value === 'string') return truncateHistoryText(value, maxText)
  if (typeof value === 'number' || typeof value === 'boolean') return value
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeAutomationHistoryValue(item, maxText))
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>).slice(0, 30)) {
      out[k] = sanitizeAutomationHistoryValue(v, maxText)
    }
    return out
  }
  return truncateHistoryText(String(value), maxText)
}

export function buildAutomationRunHistoryEntry(input: {
  scriptId: string
  name?: string
  ok: boolean
  error?: string
  durationMs: number
  source?: string
  variables?: Record<string, unknown>
  result?: AutomationRunResult | null
  now?: Date
}): AutomationRunHistoryEntry {
  const now = input.now ?? new Date()
  const result = input.result ?? null
  const vars: Record<string, string> = {}
  for (const [k, v] of Object.entries(input.variables ?? {})) {
    const text = v === undefined || v === null ? '' : String(v)
    vars[k] = truncateHistoryText(text, AUTOMATION_RUN_TEXT_MAX)
  }
  const steps: AutomationStepRecord[] = (result?.steps ?? []).map((step) => {
    const rec: AutomationStepRecord = {
      index: step.index,
      action: step.action,
      durationMs: step.durationMs
    }
    if (step.description) rec.description = step.description
    if (step.value !== undefined) rec.value = sanitizeAutomationHistoryValue(step.value)
    return rec
  })
  const outputs: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(result?.outputs ?? {})) {
    outputs[k] = sanitizeAutomationHistoryValue(v)
  }
  const entry: AutomationRunHistoryEntry = {
    id: `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    scriptId: input.scriptId,
    name: input.name || result?.name || input.scriptId,
    ok: input.ok === true,
    startedAt: result?.startedAt || automationLocalStamp(now),
    finishedAt: now.toISOString(),
    durationMs: Math.max(0, Math.round(input.durationMs || 0)),
    source: input.source || 'ui',
    variables: vars,
    steps,
    outputs
  }
  if (!entry.ok && input.error) {
    entry.error = truncateHistoryText(String(input.error), AUTOMATION_RUN_ERROR_MAX)
  }
  return entry
}

/** 读运行历史（文件不存在 / 内容损坏 ⇒ 返回空数组，不抛错） */
export function loadAutomationRunHistory(file: string): AutomationRunHistoryEntry[] {
  try {
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.runs) ? raw.runs : []
    return list.filter(
      (item: unknown) =>
        item &&
        typeof item === 'object' &&
        typeof (item as AutomationRunHistoryEntry).scriptId === 'string'
    ) as AutomationRunHistoryEntry[]
  } catch {
    return []
  }
}

/** 追加一条运行历史（最新在前，保留上限条；临时文件 + rename 原子落盘） */
export function appendAutomationRunHistory(
  file: string,
  entry: AutomationRunHistoryEntry,
  limit = AUTOMATION_RUN_HISTORY_LIMIT
): AutomationRunHistoryEntry[] {
  const max = Math.max(1, Math.floor(limit))
  const next = [entry, ...loadAutomationRunHistory(file)].slice(0, max)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.tmp`
  try {
    fs.writeFileSync(tmp, JSON.stringify(next, null, 2) + '\n', 'utf8')
    fs.renameSync(tmp, file)
  } catch (err) {
    try {
      fs.rmSync(tmp, { force: true })
    } catch {
      /* 临时文件清不掉不掩盖原错误 */
    }
    throw err
  }
  return next
}

/* ---------------- C68：运行历史删除 / 清空（只动 automation-runs.json 本身） ---------------- */

/** 原子写回运行历史（临时文件 + rename；失败清临时文件） */
function writeAutomationRunHistoryAtomic(file: string, list: AutomationRunHistoryEntry[]): void {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.tmp`
  try {
    fs.writeFileSync(tmp, JSON.stringify(list, null, 2) + '\n', 'utf8')
    fs.renameSync(tmp, file)
  } catch (err) {
    try {
      fs.rmSync(tmp, { force: true })
    } catch {
      /* 临时文件清不掉不掩盖原错误 */
    }
    throw err
  }
}

/**
 * C68：删除运行历史里的一条记录（按条目 id）。
 * - 只改 automation-runs.json，不动脚本文件与已生成的产物文件；
 * - id 为空 ⇒ AUTOMATION_RUN_DELETE_REJECTED；找不到 ⇒ AUTOMATION_RUN_NOT_FOUND（文件不变）；
 * - 删掉最后一条后文件写回 []（保持合法 JSON）。
 */
export function deleteAutomationRunHistoryEntry(
  file: string,
  id: string
): { removed: number; remaining: number } {
  const raw = typeof id === 'string' ? id.trim() : ''
  if (!raw) {
    throw automationError('AUTOMATION_RUN_DELETE_REJECTED', '要删除的运行记录 id 不能为空')
  }
  const list = loadAutomationRunHistory(file)
  const next = list.filter((entry) => entry.id !== raw)
  if (next.length === list.length) {
    throw automationError('AUTOMATION_RUN_NOT_FOUND', `运行记录不存在：${raw}`)
  }
  writeAutomationRunHistoryAtomic(file, next)
  return { removed: list.length - next.length, remaining: next.length }
}

/**
 * C68：清空全部运行历史（所有脚本的本机运行记录）。
 * - 文件不存在 ⇒ 不创建文件，返回 removed=0；
 * - 内容损坏 ⇒ 写回合法 []，removed=0；
 * - 只改 automation-runs.json，不动脚本文件与已生成的产物文件。
 */
export function clearAutomationRunHistory(file: string): { removed: number } {
  let exists = false
  try {
    exists = fs.existsSync(file)
  } catch {
    exists = false
  }
  if (!exists) return { removed: 0 }
  const removed = loadAutomationRunHistory(file).length
  writeAutomationRunHistoryAtomic(file, [])
  return { removed }
}

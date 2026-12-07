/**
 * 第一百八十四阶段 · C38 环 4：可编辑工作台入口模型（对齐达笔 3.0.28 workbench entries）
 *
 * 达笔铁证（stage-1-inventory §1.3）：
 *   - 上限：WORKBENCH_NAME_LIMIT = 80 · WORKBENCH_URL_LIMIT = 8192 · WORKBENCH_ENTRY_LIMIT = 500
 *   - 容量文案：WORKBENCH_CAPACITY_MESSAGE = "最多添加 500 个入口"
 *   - 用户可保存条目只有 website 类，id 必须匹配 /^website:[a-z\d-]{1,80}$/i
 *   - 网址只允许 http:/https:；拒绝空白 / 反斜杠 / 控制字符 / 用户名密码；
 *     编码后 url.href.length <= 8192
 *   - 图标色 /^#[a-f\d]{6}$/i（小写归一）
 *
 * 本模块是**纯函数**（无 DOM / Electron / React 依赖）→ 可在 node 里直接自测。
 * 持久化口径：主进程 settings 的顶层扁平键 browserWorkbenchEntries（铁律 12）。
 */

/** 名称长度上限（达笔 workbenchName） */
export const WORKBENCH_NAME_LIMIT = 80

/** 网址编码后长度上限（达笔 workbenchWebsiteUrl） */
export const WORKBENCH_URL_LIMIT = 8192

/** 条目总数上限（达笔 WORKBENCH_ENTRY_LIMIT） */
export const WORKBENCH_ENTRY_LIMIT = 500

/** 容量文案（达笔 WORKBENCH_CAPACITY_MESSAGE，逐字） */
export const WORKBENCH_CAPACITY_MESSAGE = '最多添加 500 个入口'

/** settings 顶层扁平键（新键必须顶层扁平，见铁律 12） */
export const WORKBENCH_ENTRIES_KEY = 'browserWorkbenchEntries'

/** 用户可编辑条目的 id 形状（达笔 parseWorkbenchEntries 逐字同形） */
export const WEBSITE_ID_RE = /^website:[a-z\d-]{1,80}$/i

/** 远程插件应用路由（达笔 BROWSER_NEWTAB_APP_ROUTES；本阶段只留位，不接数据源） */
export const WORKBENCH_APP_ROUTES = ['chat', 'files', 'schedule', 'skills'] as const

export type WorkbenchAppRoute = (typeof WORKBENCH_APP_ROUTES)[number]

/** 条目目标：website 可编辑；app 仅作为模型留位（远程来源未接线） */
export type WorkbenchEntryTarget =
  | { kind: 'website'; url: string }
  | { kind: 'app'; route: WorkbenchAppRoute }

/** 一个工作台条目（内置条目仍由 Workbench.tsx 常量渲染，本模型只承载用户可编辑部分） */
export interface WorkbenchEntry {
  id: string
  name: string
  description?: string
  icon?: string
  color?: string
  target: WorkbenchEntryTarget
}

/** 表单输入（未经校验） */
export interface WorkbenchEntryInput {
  name: unknown
  url: unknown
  color?: unknown
}

/** 单条校验结果 */
export interface WorkbenchEntryValidation {
  ok: boolean
  message?: string
  entry?: WorkbenchEntry
}

/** 条目列表变更结果（失败时 entries 原样返回） */
export interface WorkbenchEntriesMutation {
  ok: boolean
  message?: string
  entries: WorkbenchEntry[]
}

/** 是否是合法的用户 website 条目 id */
export function isWebsiteEntryId(value: unknown): value is string {
  return typeof value === 'string' && WEBSITE_ID_RE.test(value)
}

/**
 * 由名称派生稳定 id（website:<slug>，冲突时追加 -2 / -3 ...）。
 * 中文等非 ASCII 名称会退化为 website:entry 形态，仍满足达笔 id 形状。
 */
export function buildWebsiteEntryId(name: string, existing: WorkbenchEntry[]): string {
  const prefix = 'website:'
  const base = name
    .toLowerCase()
    .replace(/[^a-z\d-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  const stem = (base || 'entry').slice(0, 72)
  const used = new Set(existing.map((e) => e.id.toLowerCase()))
  let candidate = prefix + stem
  let n = 2
  while (used.has(candidate.toLowerCase())) {
    const suffix = '-' + n
    candidate = prefix + stem.slice(0, 72 - suffix.length) + suffix
    n += 1
  }
  return candidate
}

/**
 * 校验一条用户输入的 website 条目。
 *
 * @param input 表单输入
 * @param existing 当前已保存条目（用于容量与 id 冲突判定）
 * @param editingId 编辑态的原 id；null / undefined = 新增
 */
export function validateWebsiteEntry(
  input: WorkbenchEntryInput,
  existing: WorkbenchEntry[],
  editingId?: string | null
): WorkbenchEntryValidation {
  const rawName = typeof input.name === 'string' ? input.name.trim() : ''
  if (!rawName) return { ok: false, message: '请填写入口名称' }
  if (rawName.length > WORKBENCH_NAME_LIMIT) {
    return { ok: false, message: `名称最多 ${WORKBENCH_NAME_LIMIT} 个字符` }
  }

  const rawUrl = typeof input.url === 'string' ? input.url.trim() : ''
  if (!rawUrl) return { ok: false, message: '请填写入口网址' }
  if (/\s/.test(rawUrl)) return { ok: false, message: '网址不能包含空白字符' }
  if (rawUrl.includes('\\')) return { ok: false, message: '网址不能包含反斜杠' }
  if (/[\u0000-\u001f\u007f]/.test(rawUrl)) return { ok: false, message: '网址不能包含控制字符' }

  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return { ok: false, message: '网址格式不正确' }
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, message: '只支持 http / https 网址' }
  }
  if (parsed.username || parsed.password) {
    return { ok: false, message: '网址不能包含用户名或密码' }
  }
  const href = parsed.href
  if (href.length > WORKBENCH_URL_LIMIT) {
    return { ok: false, message: `网址编码后最多 ${WORKBENCH_URL_LIMIT} 个字符` }
  }

  let color: string | undefined
  const rawColor = input.color
  if (rawColor !== undefined && rawColor !== null && rawColor !== '') {
    if (typeof rawColor !== 'string' || !/^#[a-f\d]{6}$/i.test(rawColor)) {
      return { ok: false, message: '图标颜色格式不正确' }
    }
    color = rawColor.toLowerCase()
  }

  const others = existing.filter((e) => e.id !== editingId)
  if (others.length >= WORKBENCH_ENTRY_LIMIT) {
    return { ok: false, message: WORKBENCH_CAPACITY_MESSAGE }
  }

  let id: string
  if (editingId !== undefined && editingId !== null) {
    if (!isWebsiteEntryId(editingId)) {
      return { ok: false, message: '内置入口不可编辑' }
    }
    id = editingId
  } else {
    id = buildWebsiteEntryId(rawName, others)
  }

  const entry: WorkbenchEntry = { id, name: rawName, target: { kind: 'website', url: href } }
  if (color) entry.color = color
  return { ok: true, entry }
}

/** 新增或编辑一条 website 条目；失败时返回原列表与原因 */
export function upsertWorkbenchEntry(
  entries: WorkbenchEntry[],
  input: WorkbenchEntryInput,
  editingId?: string | null
): WorkbenchEntriesMutation {
  const result = validateWebsiteEntry(input, entries, editingId ?? null)
  if (!result.ok || !result.entry) {
    return { ok: false, message: result.message, entries }
  }
  const next =
    editingId !== undefined && editingId !== null
      ? entries.map((e) => (e.id === editingId ? result.entry as WorkbenchEntry : e))
      : entries.concat(result.entry)
  return { ok: true, entries: next }
}

/** 删除一条条目（不存在时原样返回） */
export function removeWorkbenchEntry(entries: WorkbenchEntry[], id: string): WorkbenchEntry[] {
  return entries.filter((e) => e.id !== id)
}

/** 上移 / 下移（delta = -1 上移，+1 下移）；越界时原样返回 */
export function moveWorkbenchEntry(
  entries: WorkbenchEntry[],
  id: string,
  delta: number
): WorkbenchEntry[] {
  const i = entries.findIndex((e) => e.id === id)
  if (i < 0) return entries
  const j = i + delta
  if (j < 0 || j >= entries.length) return entries
  const next = entries.slice()
  const tmp = next[i]
  next[i] = next[j]
  next[j] = tmp
  return next
}

/**
 * 解析落盘数据。
 *
 * fail-closed：非数组、超过上限、任何一条条目非法（含重复 id）⇒ 返回空列表
 * （界面回落内置磁贴，不半加载、不抛给用户）。
 */
export function parseWorkbenchEntries(raw: unknown): WorkbenchEntry[] {
  if (!Array.isArray(raw) || raw.length > WORKBENCH_ENTRY_LIMIT) return []
  const out: WorkbenchEntry[] = []
  const seen = new Set<string>()
  for (const item of raw) {
    if (!item || typeof item !== 'object') return []
    const o = item as {
      id?: unknown
      name?: unknown
      color?: unknown
      target?: { kind?: unknown; url?: unknown }
    }
    if (typeof o.id !== 'string' || !isWebsiteEntryId(o.id)) return []
    if (seen.has(o.id.toLowerCase())) return []
    if (!o.target || o.target.kind !== 'website') return []
    const result = validateWebsiteEntry(
      { name: o.name, url: o.target.url, color: o.color },
      out,
      null
    )
    if (!result.ok || !result.entry) return []
    seen.add(o.id.toLowerCase())
    out.push({ ...result.entry, id: o.id })
  }
  return out
}

/** 落盘形态（只保留 website 条目；上限内；顺序即数组序） */
export function serializeWorkbenchEntries(entries: WorkbenchEntry[]): Array<Record<string, unknown>> {
  const out: Array<Record<string, unknown>> = []
  for (const e of entries) {
    if (e.target.kind !== 'website') continue
    if (!isWebsiteEntryId(e.id)) continue
    out.push({ id: e.id, name: e.name, target: { kind: 'website', url: e.target.url } })
    if (out.length >= WORKBENCH_ENTRY_LIMIT) break
  }
  return out
}

/**
 * 用户 website 条目运行时 favicon 地址（https?://<host>/favicon.ico）。
 * 不打包任何第三方商标素材；取不到由界面回落首字字形。
 */
export function entryFaviconUrl(entry: WorkbenchEntry): string | null {
  if (entry.target.kind !== 'website') return null
  try {
    return new URL('/favicon.ico', entry.target.url).href
  } catch {
    return null
  }
}

/** favicon 取不到时的首字字形（代理对安全） */
export function entryFallbackGlyph(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return '?'
  return Array.from(trimmed)[0]
}
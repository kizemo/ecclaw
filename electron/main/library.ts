import fs from 'node:fs'
import path from 'node:path'
import { paths } from './paths'
import { markdownBaseName } from './browser-markdown'
import { readSettings, writeSettings } from './openclaw-config'
import type { FileEntry, LibraryDirInfo, SkillInfo } from '../shared/types'

/** 停用技能名单（ecclaw-settings.json 顶层键，按名记录、不删文件） */
const SKILLS_DISABLED_KEY = 'skillsDisabled'

function readDisabledSkillNames(): Set<string> {
  const raw = readSettings()[SKILLS_DISABLED_KEY]
  return new Set(Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [])
}

/**
 * 技能与文件库。
 * 技能目录语义与 openclaw 对齐：
 *   <state>/skills      托管技能（技能目录安装）
 *   <state>/user-skills 用户自建技能
 * 每个技能是一个包含 SKILL.md 的目录。
 */

function readSkillMeta(
  dir: string,
  origin: SkillInfo['origin'],
  disabled: Set<string>
): SkillInfo | null {
  const skillFile = path.join(dir, 'SKILL.md')
  if (!fs.existsSync(skillFile)) return null
  let description = ''
  try {
    const head = fs.readFileSync(skillFile, 'utf8').slice(0, 2000)
    const m = head.match(/^---\n([\s\S]*?)\n---/)
    if (m) {
      const dm = m[1].match(/^description:\s*(.+)$/m)
      if (dm) description = dm[1].trim()
    }
  } catch {
    /* ignore */
  }
  const name = path.basename(dir)
  return { name, description, path: dir, origin, enabled: !disabled.has(name) }
}

export function listSkills(): SkillInfo[] {
  const out: SkillInfo[] = []
  const disabled = readDisabledSkillNames()
  for (const [dir, origin] of [
    [paths.managedSkillsDir(), 'managed'],
    [paths.userSkillsDir(), 'user']
  ] as const) {
    if (!fs.existsSync(dir)) continue
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const info = readSkillMeta(path.join(dir, entry.name), origin, disabled)
      if (info) out.push(info)
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name))
}

export function setSkillEnabled(name: string, enabled: boolean): SkillInfo[] {
  if (!listSkills().some((s) => s.name === name)) throw new Error('技能不存在')
  const disabled = readDisabledSkillNames()
  if (enabled) disabled.delete(name)
  else disabled.add(name)
  writeSettings({ [SKILLS_DISABLED_KEY]: [...disabled].sort() })
  return listSkills()
}

export function readSkill(name: string): string | null {
  const skill = listSkills().find((s) => s.name === name)
  if (!skill) return null
  try {
    return fs.readFileSync(path.join(skill.path, 'SKILL.md'), 'utf8')
  } catch {
    return null
  }
}

export function saveSkill(name: string, content: string): SkillInfo[] {
  const safe = name.replace(/[^a-zA-Z0-9_-]/g, '')
  if (!safe) throw new Error('技能名非法')
  const dir = path.join(paths.userSkillsDir(), safe)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'SKILL.md'), content, 'utf8')
  return listSkills()
}

export function deleteSkill(name: string): SkillInfo[] {
  const skill = listSkills().find((s) => s.name === name)
  if (!skill) return listSkills()
  if (skill.origin !== 'user') throw new Error('只允许删除用户自建技能')
  fs.rmSync(skill.path, { recursive: true, force: true })
  return listSkills()
}

/** 文件库目录（只读）：根目录 + 实际放文件的子目录 */
export function libraryDir(): LibraryDirInfo {
  const dir = paths.fileLibraryDir()
  return { dir, filesDir: path.join(dir, 'files') }
}

/** 文件库：<state>/file-library/files 下的平铺文件 */
export function listFiles(): FileEntry[] {
  const dir = path.join(paths.fileLibraryDir(), 'files')
  if (!fs.existsSync(dir)) return []
  const out: FileEntry[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile()) continue
    const stat = fs.statSync(path.join(dir, entry.name))
    out.push({
      name: entry.name,
      path: path.join(dir, entry.name),
      size: stat.size,
      modifiedAt: stat.mtime.toISOString()
    })
  }
  return out.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt))
}

export function readFile(filePath: string): string | null {
  const root = path.join(paths.fileLibraryDir(), 'files')
  const resolved = path.resolve(filePath)
  if (!resolved.startsWith(path.resolve(root))) throw new Error('路径越界')
  try {
    return fs.readFileSync(resolved, 'utf8')
  } catch {
    return null
  }
}

/** 把路径解析到文件库内并确认是现存文件（防越界）；越界抛「路径越界」，不存在抛 code FILE_NOT_FOUND */
export function resolveLibraryFile(filePath: string): string {
  const root = path.resolve(path.join(paths.fileLibraryDir(), 'files'))
  const resolved = path.resolve(typeof filePath === 'string' ? filePath : '')
  if (resolved !== root && !resolved.startsWith(root + path.sep)) throw new Error('路径越界')
  let stat: fs.Stats
  try {
    stat = fs.statSync(resolved)
  } catch {
    throw Object.assign(new Error('文件不存在'), { code: 'FILE_NOT_FOUND' })
  }
  if (!stat.isFile()) throw new Error('不是文件')
  return resolved
}

function fileEntryOf(target: string): FileEntry {
  const stat = fs.statSync(target)
  return {
    name: path.basename(target),
    path: target,
    size: stat.size,
    modifiedAt: stat.mtime.toISOString()
  }
}

/**
 * 文件库右键重命名：只改基名、保留原扩展名；基名走 assertSafeFileBase 校验。
 * 目标已存在时拒绝覆盖（code `FILE_EXISTS`）。
 */
export function renameLibraryFile(filePath: string, newBase: string): FileEntry {
  const from = resolveLibraryFile(filePath)
  const safeBase = assertSafeFileBase(newBase)
  const ext = path.extname(from)
  const to = path.join(path.dirname(from), `${safeBase}${ext}`)
  if (to !== from && fs.existsSync(to)) {
    throw Object.assign(new Error('同名文件已存在'), { code: 'FILE_EXISTS' })
  }
  if (to !== from) fs.renameSync(from, to)
  return fileEntryOf(to)
}

/** 文件库右键复制副本：`base-副本.ext`、`base-副本-2.ext`… 递增，不覆盖已有文件 */
export function duplicateLibraryFile(filePath: string): FileEntry {
  const from = resolveLibraryFile(filePath)
  const ext = path.extname(from)
  const base = path.basename(from, ext)
  const dir = path.dirname(from)
  let name = `${base}-副本${ext}`
  for (let i = 2; i < 1000; i++) {
    if (!fs.existsSync(path.join(dir, name))) break
    name = `${base}-副本-${i}${ext}`
  }
  const target = path.join(dir, name)
  fs.copyFileSync(from, target)
  return fileEntryOf(target)
}

/** 文件名非法（C61 · Y3）：路径穿越/非法字符/Windows 保留名 */
const INVALID_FILE_BASE_CHARS = /[\\/:*?"<>|\u0000-\u001f]/
const WINDOWS_RESERVED_BASE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i

function invalidFileName(message: string): Error {
  return Object.assign(new Error(message), { code: 'FILENAME_INVALID' })
}

/** 校验并返回安全的文件基名（不含扩展名）；不合法抛 FILENAME_INVALID */
export function assertSafeFileBase(base: string): string {
  const name = typeof base === 'string' ? base.trim() : ''
  if (!name) throw invalidFileName('文件名非法：不能为空')
  if (INVALID_FILE_BASE_CHARS.test(name) || name.includes('..')) throw invalidFileName('文件名非法：含非法字符或路径穿越')
  if (/[. ]$/.test(name) || name.startsWith('.')) throw invalidFileName('文件名非法：不能以点或空格开头/结尾')
  if (WINDOWS_RESERVED_BASE.test(name)) throw invalidFileName('文件名非法：系统保留名')
  return name
}

/**
 * 通用文件库落盘（C61 · Y3）：`<state>/file-library/files/<base>.<ext>`，
 * 同名递增 `base-1.ext`、`base-2.ext`（不覆盖、不删除已有文件，与 saveMarkdownFile 同口径）。
 * 基名经 assertSafeFileBase 校验，非法抛 code `FILENAME_INVALID`。
 */
export function saveLibraryFile(base: string, ext: string, content: string | Buffer): FileEntry {
  const safeBase = assertSafeFileBase(base)
  const safeExt = (typeof ext === 'string' ? ext : '').replace(/^\.+/, '').trim()
  if (!/^[a-z0-9]+$/i.test(safeExt)) throw invalidFileName('文件名非法：扩展名非法')
  const dir = path.join(paths.fileLibraryDir(), 'files')
  fs.mkdirSync(dir, { recursive: true })
  let name = `${safeBase}.${safeExt}`
  for (let i = 1; i < 1000; i++) {
    if (!fs.existsSync(path.join(dir, name))) break
    name = `${safeBase}-${i}.${safeExt}`
  }
  const target = path.join(dir, name)
  if (typeof content === 'string') fs.writeFileSync(target, content, 'utf8')
  else fs.writeFileSync(target, content)
  const stat = fs.statSync(target)
  return {
    name,
    path: target,
    size: stat.size,
    modifiedAt: stat.mtime.toISOString()
  }
}

/**
 * 达笔式 saveMarkdown：把 Markdown 正文落进文件库（第九十八阶段）。
 *
 * 文件名按达笔 `markdownFileName` 的净化语义（见 `browser-markdown.ts`）。
 *
 * **与达笔的一处有意差异**：达笔 `writeGeneratedFile` 同名直接覆盖；
 * ecclaw 的文件库是**用户也会手动放文件进去**的目录，覆盖会毁掉用户文件，
 * 所以同名改成 `名字-1.md`、`名字-2.md` 递增（不覆盖、不删除任何已有文件）。
 */
export function saveMarkdownFile(fileName: string, content: string): FileEntry {
  const dir = path.join(paths.fileLibraryDir(), 'files')
  fs.mkdirSync(dir, { recursive: true })
  const base = markdownBaseName(fileName)
  let name = `${base}.md`
  for (let i = 1; i < 1000; i++) {
    if (!fs.existsSync(path.join(dir, name))) break
    name = `${base}-${i}.md`
  }
  const target = path.join(dir, name)
  fs.writeFileSync(target, content, 'utf8')
  const stat = fs.statSync(target)
  return {
    name,
    path: target,
    size: stat.size,
    modifiedAt: stat.mtime.toISOString()
  }
}

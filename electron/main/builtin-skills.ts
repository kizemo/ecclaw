import fs from 'node:fs'
import path from 'node:path'
import { paths } from './paths'

/**
 * 内置技能安装器（E2 · 电商工具箱内置技能）。
 *
 * 形态与画布内置技能（canvas/skill.ts）一致：
 *   - 模板随包分发在 `resources/skills/<name>/SKILL.md`；
 *   - 启动时把模板渲染并落地到 openclaw 的托管技能目录（`paths.managedSkillsDir()`），
 *     由既有的 `listSkills()`（electron/main/library.ts）发现并列出；
 *   - **不注册 MCP 服务器、不动 MCP 工具面**。
 *
 * 与画布的区别：
 *   - 画布技能有专用占位符与命令行入口，由 canvas/skill.ts 独占渲染，本模块跳过 `canvas`；
 *   - 其余技能模板只使用 `{{ECCLAW_RESOURCES_DIR}}` 占位符（指向 `<appPath>/resources`），
 *     让渲染后的技能正文能用绝对路径引用 E1 的合同 / 纯逻辑 / 提示词。
 *
 * 幂等：内容与磁盘一致不重写；单个技能失败不抛异常，记进结果由调用方写日志。
 */

export interface BuiltinSkillInstallEntry {
  /** 技能名（= 模板目录名 = 托管目录名） */
  name: string
  /** 包内模板路径 */
  templatePath: string
  /** 落地后的技能文件路径 */
  skillPath: string
  /** 本次是否重写（幂等：内容相同不重写） */
  rewritten: boolean
  error?: string
}

export interface BuiltinSkillsInstallResult {
  /** 是否全部技能安装成功 */
  installed: boolean
  skills: BuiltinSkillInstallEntry[]
  error?: string
}

/** 由 canvas/skill.ts 专用渲染的模板目录，本模块不处理 */
const EXCLUDED_DIRS = new Set(['canvas'])

/** 模板里唯一允许的占位符 */
const RESOURCES_PLACEHOLDER = '{{ECCLAW_RESOURCES_DIR}}'

/** 未替换占位符检测（渲染后仍残留 `{{...}}` 视为模板错误） */
const UNRESOLVED_PLACEHOLDER = /\{\{[A-Z0-9_]+\}\}/

/** 资源根目录：`<appPath>/resources`，统一用正斜杠以便正文里拼路径 */
export function builtinResourcesDir(): string {
  return path.dirname(paths.bundledSkillsDir()).replace(/\\/g, '/')
}

/** 渲染内置技能模板：只替换资源根占位符，不动其他内容 */
export function renderBuiltinSkillTemplate(template: string): string {
  return template.split(RESOURCES_PLACEHOLDER).join(builtinResourcesDir())
}

/**
 * 安装全部内置技能（`resources/skills/*`，跳过画布）。
 * 幂等；失败不抛异常。
 */
export function installBuiltinSkills(): BuiltinSkillsInstallResult {
  const result: BuiltinSkillsInstallResult = { installed: false, skills: [] }
  try {
    const templatesDir = paths.bundledSkillsDir()
    if (!fs.existsSync(templatesDir)) {
      result.error = `未找到内置技能目录：${templatesDir}`
      return result
    }
    const dirs = fs
      .readdirSync(templatesDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !EXCLUDED_DIRS.has(d.name))
      .map((d) => d.name)
      .sort()
    for (const name of dirs) {
      const templatePath = path.join(templatesDir, name, 'SKILL.md')
      if (!fs.existsSync(templatePath)) continue
      const skillDir = path.join(paths.managedSkillsDir(), name)
      const skillPath = path.join(skillDir, 'SKILL.md')
      const entry: BuiltinSkillInstallEntry = {
        name,
        templatePath,
        skillPath,
        rewritten: false
      }
      try {
        const template = fs.readFileSync(templatePath, 'utf8')
        const rendered = renderBuiltinSkillTemplate(template)
        if (UNRESOLVED_PLACEHOLDER.test(rendered)) {
          entry.error = '模板含未支持的占位符'
          result.skills.push(entry)
          continue
        }
        fs.mkdirSync(skillDir, { recursive: true })
        const exists = fs.existsSync(skillPath)
        const same = exists ? fs.readFileSync(skillPath, 'utf8') === rendered : false
        if (!same) {
          fs.writeFileSync(skillPath, rendered, 'utf8')
          entry.rewritten = true
        }
        result.skills.push(entry)
      } catch (err) {
        entry.error = err instanceof Error ? err.message : String(err)
        result.skills.push(entry)
      }
    }
    const failed = result.skills.filter((s) => s.error)
    result.installed = result.skills.length > 0 && failed.length === 0
    if (failed.length > 0) {
      result.error = failed.map((s) => `${s.name}: ${s.error}`).join('; ')
    }
    return result
  } catch (err) {
    result.error = err instanceof Error ? err.message : String(err)
    return result
  }
}

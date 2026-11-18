import fs from 'node:fs'
import path from 'node:path'
import { app } from 'electron'
import { paths } from '../paths'

/**
 * 内置画布 Agent 能力的**安装器**（第九十一阶段）。
 *
 * 形态（用户口径：能力直接内置，不用可下载独立插件，不使用 MCP）：
 *   - 一份随包分发的技能模板 `resources/skills/canvas/SKILL.md`；
 *   - 一个随包分发的命令行入口 `resources/canvas/canvas-tool.mjs`；
 *   - 启动时把它们**渲染并落地**到 openclaw 的托管技能目录，agent 才看得见。
 *
 * 为什么落地而不是直接读包内文件：
 *   - 技能正文里有**绝对路径**（命令行入口、宿主桥端点文件），这些随安装位置变；
 *   - 托管技能目录是 openclaw 真正扫描的目录（与平台包技能同一处，见 package-skills.ts）。
 *
 * 为什么命令行入口要复制到状态目录：
 *   - 打包后应用资源在 asar 里，**外部 shell 进程读不了 asar**；
 *   - 复制到状态目录后是普通文件，agent 的 exec 能直接执行。
 *
 * 依赖纪律：只用 paths / electron，不 import mcp-bridge / host-bridge（避免循环依赖）。
 */

export interface CanvasSkillInstallResult {
  /** 是否装成功 */
  installed: boolean
  /** 落地后的技能文件路径 */
  skillPath: string
  /** 落地后的命令行入口路径 */
  toolPath: string
  /** agent 该执行的命令（包装脚本绝对路径） */
  command: string
  /** 技能正文是否本次重写（幂等：内容相同不重写） */
  rewritten: boolean
  error?: string
}

/** 随包分发的命令行入口 */
export function canvasToolSourcePath(): string {
  return path.join(app.getAppPath(), 'resources', 'canvas', 'canvas-tool.mjs')
}

/** 随包分发的技能模板 */
export function canvasSkillTemplatePath(): string {
  return path.join(app.getAppPath(), 'resources', 'skills', 'canvas', 'SKILL.md')
}

/** 技能目录名（与 openclaw 自带的 plugin-skills/canvas 区分开，避免同名撞车） */
const SKILL_DIR_NAME = 'ecclaw-canvas'

/**
 * 生成包装脚本。
 *
 * 为什么要有包装脚本：agent 的 exec 跑的是 shell 命令，而「用 node 跑一个 .mjs」要求 PATH 里有 node。
 * 应用自己的可执行文件（electron）配合 ELECTRON_RUN_AS_NODE=1 就是 node —— 包装脚本把这件事固定下来，
 * 让技能里的命令在任何安装形态下都能跑。
 */
function wrapperScript(toolPath: string): { file: string; content: string } {
  const exec = process.execPath
  if (process.platform === 'win32') {
    return {
      file: 'canvas-tool.cmd',
      content: [
        '@echo off',
        'rem ecclaw 内置画布命令行入口（勿手工编辑，随应用生成）',
        'set "ELECTRON_RUN_AS_NODE=1"',
        `"${exec}" "${toolPath}" %*`,
        ''
      ].join('\r\n')
    }
  }
  return {
    file: 'canvas-tool',
    content: [
      '#!/bin/sh',
      '# ecclaw 内置画布命令行入口（勿手工编辑，随应用生成）',
      'export ELECTRON_RUN_AS_NODE=1',
      `exec "${exec}" "${toolPath}" "$@"`,
      ''
    ].join('\n')
  }
}

/**
 * 安装内置画布能力（技能 + 命令行入口）。
 *
 * 幂等：内容与磁盘上相同就不重写（避免每次启动都改文件时间戳）。
 * 失败不抛异常 —— 内置能力装不上不该让应用起不来，返回 error 让调用方记日志。
 */
export function installCanvasSkill(): CanvasSkillInstallResult {
  const skillDir = path.join(paths.managedSkillsDir(), SKILL_DIR_NAME)
  const skillPath = path.join(skillDir, 'SKILL.md')
  const toolPath = path.join(paths.canvasToolDir(), 'canvas-tool.mjs')
  const result: CanvasSkillInstallResult = {
    installed: false,
    skillPath,
    toolPath,
    command: '',
    rewritten: false
  }
  try {
    const templatePath = canvasSkillTemplatePath()
    const toolSource = canvasToolSourcePath()
    if (!fs.existsSync(templatePath)) {
      result.error = `未找到内置画布技能模板：${templatePath}`
      return result
    }
    if (!fs.existsSync(toolSource)) {
      result.error = `未找到内置画布命令行入口：${toolSource}`
      return result
    }

    // 1) 命令行入口：复制到状态目录（asar 里的文件外部进程读不了）
    fs.mkdirSync(paths.canvasToolDir(), { recursive: true })
    fs.copyFileSync(toolSource, toolPath)

    // 2) 包装脚本：固定「用 node 语义跑这个 .mjs」
    const wrapper = wrapperScript(toolPath)
    const wrapperPath = path.join(paths.canvasToolDir(), wrapper.file)
    fs.writeFileSync(wrapperPath, wrapper.content, 'utf8')
    if (process.platform !== 'win32') {
      try {
        fs.chmodSync(wrapperPath, 0o755)
      } catch {
        /* 权限改不了就靠 sh 直接调用 */
      }
    }
    result.command = wrapperPath

    // 3) 技能正文：渲染占位符后写入托管技能目录
    const template = fs.readFileSync(templatePath, 'utf8')
    const rendered = template
      .split('{{CANVAS_TOOL_CMD}}')
      .join(wrapperPath)
      .split('{{HOST_BRIDGE_FILE}}')
      .join(paths.hostBridgeFile())

    fs.mkdirSync(skillDir, { recursive: true })
    const exists = fs.existsSync(skillPath)
    const same = exists ? fs.readFileSync(skillPath, 'utf8') === rendered : false
    if (!same) {
      fs.writeFileSync(skillPath, rendered, 'utf8')
      result.rewritten = true
    }
    result.installed = true
    return result
  } catch (err) {
    result.error = err instanceof Error ? err.message : String(err)
    return result
  }
}

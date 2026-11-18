import fs from 'node:fs'
import path from 'node:path'
import { paths } from '../paths'

/**
 * 画布 Agent 能力的**开关与闸门**（第九十一阶段）。
 *
 * 形态（用户口径：能力直接内置，不用可下载独立插件，不使用 MCP）：
 *   - 能力本体在 ecclaw 主进程（canvas/service.ts + host-bridge 的 5 个 canvas 分支）；
 *   - agent 侧的入口是**随包分发的内置命令行**（canvas/skill.ts 安装）+ openclaw 自带 exec 工具；
 *   - **不注册任何 MCP 服务器** —— 宿主 MCP 工具面恒为 27 个（铁律）。
 *
 * 开关存在哪：
 *   - 单独一个 `<stateDir>/canvas-agent.json` = `{ "enabled": boolean }`；
 *   - 刻意**不写进 openclaw.json** —— openclaw 配置有 schema 约束，顶层乱加键有风险；
 *   - 默认**关**（用户显式打开才允许 agent 操作画布）。
 *
 * 依赖纪律：这里只依赖 paths / node 内置模块；
 * 刻意**不** import host-bridge（host-bridge 依赖本文件的闸门 → 反向依赖会成环）。
 */

interface CanvasAgentConfig {
  enabled: boolean
}

function configFile(): string {
  return paths.canvasAgentConfigFile()
}

/** 读开关文件（损坏 / 不存在都按「关」处理，不让脏数据把应用带崩） */
function readConfigFile(): CanvasAgentConfig {
  try {
    const file = configFile()
    if (!fs.existsSync(file)) return { enabled: false }
    const raw = fs.readFileSync(file, 'utf8')
    const data = JSON.parse(raw) as { enabled?: unknown }
    return { enabled: data?.enabled === true }
  } catch {
    return { enabled: false }
  }
}

/** 写开关文件（只写 enabled 一个键，用户其它内容原样保留） */
function writeConfigFile(next: boolean): boolean {
  const file = configFile()
  let existing: Record<string, unknown> = {}
  try {
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) as unknown
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        existing = parsed as Record<string, unknown>
      }
    }
  } catch {
    existing = {}
  }
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, `${JSON.stringify({ ...existing, enabled: next }, null, 2)}\n`, 'utf8')
  return next
}

/** 当前是否启用画布 Agent 能力（默认 false） */
export function canvasAgentCapabilityEnabled(): boolean {
  return readConfigFile().enabled
}

/** 设置画布 Agent 能力开关 */
export function setCanvasAgentCapabilityEnabled(enabled: boolean): boolean {
  return writeConfigFile(Boolean(enabled))
}

/**
 * 画布 Agent 能力的闸门。
 *
 * 关着时 agent 侧的画布调用一律拒（UI 照常能用画布）。
 * 抛错文案要能直接被 agent 读到并转述给用户。
 */
export function assertCanvasAgentCapabilityEnabled(): void {
  if (!canvasAgentCapabilityEnabled()) {
    throw new Error(
      '画布 Agent 能力未启用：请在画布视图打开「Agent 画布能力（内置）」开关后再试。'
    )
  }
}

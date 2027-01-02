import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'

/**
 * ecclaw 路径约定 —— 对齐 dabi 的接缝设计：
 * openclaw 的状态根直接复用 openclaw 自己的目录语义（openclaw.json / skills / user-skills）。
 */
export const paths = {
  userData: () => app.getPath('userData'),

  /** openclaw 配置目录（openclaw 自身的 HOME 语义） */
  openclawConfigDir: () => path.join(app.getPath('userData'), 'openclaw'),
  /** openclaw 状态目录 */
  openclawStateDir: () => path.join(app.getPath('userData'), 'openclaw', '.openclaw'),
  /** openclaw 主配置文件 */
  openclawConfigFile: () => path.join(paths.openclawStateDir(), 'openclaw.json'),

  /** 内置技能（随包） */
  bundledSkillsDir: () => path.join(app.getAppPath(), 'resources', 'skills'),
  /** 托管技能（由技能目录安装；可用 ECCLAW_SKILLS_DIR 覆盖，便于开发期/验证脚手架重定向） */
  managedSkillsDir: () =>
    process.env.ECCLAW_SKILLS_DIR || path.join(paths.openclawStateDir(), 'skills'),
  /** 用户自建技能 */
  userSkillsDir: () => path.join(paths.openclawStateDir(), 'user-skills'),

  /** 内置平台包 */
  bundledPackagesDir: () =>
    process.env.ECCLAW_PACKAGES_DIR || path.join(app.getAppPath(), 'resources', 'platform-packages'),
  /** 用户本地平台包目录（可用 ECCLAW_LOCAL_PACKAGES_DIR 覆盖，便于验证与隔离） */
  localPackagesDir: () =>
    process.env.ECCLAW_LOCAL_PACKAGES_DIR ||
    path.join(app.getPath('userData'), 'platform-packages'),
  /**
   * 可选平台包（随包分发、默认不启用；可用 ECCLAW_OPTIONAL_PACKAGES_DIR 覆盖）。
   * 启用状态在 ecclaw-settings.json 的 optionalPackages.enabled，见 platform-package/optional-packages.ts。
   */
  optionalPackagesDir: () =>
    process.env.ECCLAW_OPTIONAL_PACKAGES_DIR ||
    path.join(app.getAppPath(), 'resources', 'platform-packages-optional'),
  /**
   * 可选业务包（达比业务包格式，随包分发、默认不启用；可用 ECCLAW_OPTIONAL_BUSINESS_PACKAGES_DIR 覆盖）。
   * 与平台包**分开放**：业务包无 schemaVersion / pages，不能喂给平台包 loader。
   */
  optionalBusinessPackagesDir: () =>
    process.env.ECCLAW_OPTIONAL_BUSINESS_PACKAGES_DIR ||
    path.join(app.getAppPath(), 'resources', 'taobao-launch-packages'),

  /** 内置自动化脚本（C62，随包；可用 ECCLAW_AUTOMATION_SCRIPTS_DIR 覆盖） */
  bundledAutomationScriptsDir: () =>
    process.env.ECCLAW_AUTOMATION_SCRIPTS_DIR ||
    path.join(app.getAppPath(), 'resources', 'automation-scripts'),
  /**
   * 用户本地自动化脚本目录（可用 ECCLAW_LOCAL_AUTOMATION_SCRIPTS_DIR 覆盖）。
   * C63：访问时顺手把目录建出来 —— 用户要往里丢脚本，得先有个地方可丢，
   * 且不能要求他先手动建目录（本地目录优先于内置目录，见 host-service 的 automationScriptDirs）。
   */
  localAutomationScriptsDir: () => {
    const dir =
      process.env.ECCLAW_LOCAL_AUTOMATION_SCRIPTS_DIR ||
      path.join(app.getPath('userData'), 'automation-scripts')
    try {
      fs.mkdirSync(dir, { recursive: true })
    } catch {
      /* 建不出来也不该拖垮读脚本（目录不存在时加载器只是少几个脚本） */
    }
    return dir
  },
  /**
   * C66：自动化脚本运行历史（最新在前，上限 50 条；可用 ECCLAW_AUTOMATION_RUNS_FILE 覆盖便于测试）。
   * 只存脚本 id/名称、变量、步骤摘要与产物摘要（长文本截断），不存 cookie / 页面原文。
   */
  automationRunsFile: () =>
    process.env.ECCLAW_AUTOMATION_RUNS_FILE ||
    path.join(paths.openclawStateDir(), 'automation-runs.json'),

  /** 聊天/工作区目录 */
  workspaceDir: () => path.join(paths.openclawStateDir(), 'workspace'),
  /** 文件库 */
  fileLibraryDir: () => path.join(paths.openclawStateDir(), 'file-library'),
  /**
   * 画布目录（第八十八阶段）。
   * 文档落 <canvasDir>/<documentId>.json；媒体落 <canvasDir>/<documentId>/media/。
   */
  canvasDir: () => path.join(paths.openclawStateDir(), 'canvas'),

  /**
   * 宿主桥端点文件（agent 侧读它拿 port + token）。
   * 放在这里是为了让画布能力（canvas/skill.ts）不用反向依赖 host-bridge.ts。
   */
  hostBridgeFile: () => path.join(paths.openclawStateDir(), 'host-bridge.json'),

  /**
   * 内置命令行工具目录（第九十一阶段）。
   * 随包分发的 canvas-tool.mjs 会被复制到这里 —— 打包后应用资源在 asar 里，
   * 外部 shell 进程读不了 asar，复制成普通文件后 agent 的 exec 才能直接跑。
   */
  canvasToolDir: () => path.join(paths.openclawStateDir(), 'tools'),

  /**
   * 画布 Agent 能力开关文件（第九十一阶段）。
   * 刻意**不写进 openclaw.json** —— openclaw 配置有 schema 约束，
   * 顶层乱加键有风险；这里单独一个 { enabled: boolean } 文件。
   */
  canvasAgentConfigFile: () => path.join(paths.openclawStateDir(), 'canvas-agent.json'),

  /** 系统下载目录（第一百二十二阶段：工作台下载内容页的落盘根，可被 ECCLAW_DOWNLOADS_DIR 覆盖） */
  downloadsDir: () => app.getPath('downloads'),

  /** 日志 */
  logsDir: () => app.getPath('logs')
}

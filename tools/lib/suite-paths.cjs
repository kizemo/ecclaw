/**
 * GUI 套件的路径口径（第一百三十阶段入仓）。
 *
 * 三类路径，各有各的规矩，**别混**：
 *
 * 1. `USERDATA` —— **真实用户数据目录**（`%APPDATA%/ecclaw`）。
 *    依赖真实 profile 状态的旧套件（文件库预置夹具、宿主事件库、灰度 rollout、
 *    `openclaw/.openclaw/{mcp/host-server.mjs, host-bridge.json}`）必须连真实实例、
 *    读真实目录 —— 给它们一个隔离 profile 会整族假红（铁律 20）。
 *    可用 `ECCLAW_USERDATA_DIR` 覆盖（跑批器起隔离实例时用）。
 *
 * 2. `FIXTURES` —— **仓内只读夹具**（`tools/fixtures/`）。
 *    跟代码同仓 → 换机不丢；套件只读它，不许往里写。
 *
 * 3. `TMP` —— **运行期产物根目录**（默认 `C:/Temp/ecclaw-verify`，铁律 5）。
 *    合成夹具、截图、日志、隔离 profile 都在这儿。
 *
 * 三个根都由环境变量可覆盖 → 跑批器可以给不同族套件喂不同 profile。
 */
const path = require('node:path')

/** 仓库根目录（本文件在 tools/lib/ 下） */
const REPO_ROOT = path.resolve(__dirname, '..', '..')

/** 真实用户数据目录（`%APPDATA%/ecclaw`） */
const USERDATA =
  process.env.ECCLAW_USERDATA_DIR || path.join(process.env.APPDATA || '', 'ecclaw')

/** 仓内只读夹具目录 */
const FIXTURES = path.join(REPO_ROOT, 'tools', 'fixtures')

/** 运行期产物根目录 */
const TMP = process.env.ECCLAW_VERIFY_DIR || 'C:/Temp/ecclaw-verify'

module.exports = { REPO_ROOT, USERDATA, FIXTURES, TMP }

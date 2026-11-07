# prompt — ecclaw 第五十三阶段（下一轮接力指针）

承接：`handoff-ecclaw-phase53-probe-2026-11-07.md`（先读它；探针 + 选题已完成）。
基线：仓库 main@`48dd2bc`；`electron/main/document-preview.ts` 仍是 phase52 状态，**未开始改码**。

本轮变化：

- **选题已拿到用户显式勾选**（不是超时自动选中）：四项候选全做 + 补充三轴 + PDF 显示偏好；
  输出粒度 = 每条独立一行。
- 上一轮因额度块 100% 停手，**不要再问选题**，直接按 handoff §3 的八条口径推进。
- 产品改动只允许落在 `electron/main/document-preview.ts`；MCP 工具数恒 27；无新增依赖。
- 新夹具必须先造（`phase53/hdrtypes.docx` 等，见 handoff §5）—— 既有夹具里 DOCX 页眉类型 0 命中。
- `[定义名称]` 行会因隐藏名降噪而改旧输出 → 老套件逐字断言**只改脚本，不改产品**。
- 回归前必须 `pnpm build` + 重启 Electron；9222 只留一个实例；8898 + 8897 都起；
  拉起 Electron 与跑回归都带 `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`。

禁区：不跑真站套件 phase3s / phase3q；`openclaw.json` / `host-bridge.json` / `C:\Temp\*` 不得提交；禁 `git add -A`。
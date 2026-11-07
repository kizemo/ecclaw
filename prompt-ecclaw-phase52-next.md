# prompt — ecclaw 第五十三阶段（下一轮接力指针）

承接：`handoff-ecclaw-phase52-final-2026-11-07.md`（本阶段唯一交接，先读它）。
基线：仓库 main@`3125d30`（docs）+ `505987c`（feat）；phase52 已收口。

本轮变化：

- **候选清单已过期 15 次** → 必须**先探针实测复验再选题**，并扫新轴。
  handoff §4 列了四条扫到但没做的新轴（DOCX 页眉页脚类型 / XLSX 定义名称语义 / sheetView 缩放与选中区域 / PPTX notesSz）。
- **选题必须拿到用户显式勾选**：phase52 的四问全是「超时自动选中推荐项」，本轮别再默认沿用。
- 产品改动仍只允许落在 `electron/main/document-preview.ts`；MCP 工具数恒 27；无新增依赖。
- 老套件逐字字面量会随新口径过期 → 只改脚本断言，不改产品。
- 回归前必须 `pnpm build` + 重启 Electron；9222 只留一个实例；8898 + 8897 都起；
  拉起 Electron 与跑回归**都**带 `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`
  （否则 phase3u A4 假红）。

禁区：不跑真站套件 phase3s / phase3q；`openclaw.json` / `host-bridge.json` / `C:\Temp\*` 不得提交；禁 `git add -A`。

# prompt — ecclaw 第五十四阶段（接力指针）

承接：`handoff-ecclaw-phase53-final-2026-11-07.md`（先读它）。
基线：仓库 main@phase53 docs 提交；`electron/main/document-preview.ts` 已含 Phase53 八条口径。

本轮变化：

- 第五十三阶段已收口（自测 21/21 · e2e 17/17 · run88 四十套，唯 phase3r B3/C3 既有环境红）。
- 新阶段**先探针实测再选题**：phase53 候选清单已消费完，禁止直接沿用旧候选。
- 产品改动只允许落在 `electron/main/document-preview.ts`；MCP 工具数恒 27；无新增依赖。
- 新轴若在既有夹具 0 命中 → 先造 `phase54/` 新夹具（脚本放 `C:\Temp\ecclaw-verify`，不提交）。
- 回归前必须 `pnpm build` + 重启 Electron；9222 单实例；8898 + 8897 都起；
  拉起 Electron 与跑回归都带 `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`。

禁区：不跑真站套件 phase3s / phase3q；`openclaw.json` / `host-bridge.json` / `C:\Temp\*` 不得提交；禁 `git add -A`。
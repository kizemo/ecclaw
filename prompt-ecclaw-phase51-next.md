# prompt · ecclaw 第五十二阶段（2026-11-07）

承接：`handoff-ecclaw-phase51-final-2026-11-07.md`（**本阶段唯一交接**，先读它）。
基线：仓库 main@`f14dd0e`（phase50 docs）+ `de628eb`（phase50 feat）；phase51 已收口（feat 见 task.md 状态段）。

本轮任务：**第五十二阶段选题** —— 按八步法推进，**必须先探针实测复验候选清单再选题**
（候选清单已过期 14 次），并**扫新轴**；phase51 十二条口径**不要重做**。

变化点：
- 选题用 `AskUserQuestion` 时，**超时自动选中 ≠ 用户批准**，必须在最终 handoff 里标注。
- 产品改动仍只允许落在 `electron/main/document-preview.ts`；MCP 工具数恒 27；无新增依赖。
- 老套件的**逐字字面量**会随新口径过期 → 只改脚本断言，不改产品（沿用 phase49/phase50/phase51 先例）。
- 回归前必须**先重启 Electron**（主进程改了必须重启），9222 只占一个实例；8898 + 8897 两个 fixture server 都要起。

禁区：不跑真站套件 phase3s / phase3q；`openclaw.json` / `host-bridge.json` / `C:\Temp\*` 不得提交；禁 `git add -A`。

已知环境红（非产品 bug，别追）：phase3r B3/C3（`host-events.ts:409` 回放 limit 2000）；
phase4v 机器计数 0/0、实际 17/17。

详细步骤 / 验证装置 / 踩坑清单见 handoff 与项目记忆
`~/.claude/projects/F--soft-00selfmade-ecclaw/memory/ecclaw_phase51_struct_evidence.md`。

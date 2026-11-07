# prompt · ecclaw 第五十一阶段（2026-11-07）

承接：`handoff-ecclaw-phase50-final-2026-11-07.md`（**本阶段唯一交接**，先读它）。
基线：仓库 main@`b7b6bb2` + `a9d9a5c`；phase50 已收口（feat `de628eb` + docs 两条提交）。

本轮任务：**第五十一阶段选题** —— 按八步法推进，**必须先探针实测复验候选清单再选题**
（候选清单已过期 13 次），并**扫新轴**；八条 phase50 口径**不要重做**。

变化点：
- 选题用 `AskUserQuestion` 时，**超时自动选中 ≠ 用户批准**，必须在最终 handoff 里标注。
- 产品改动仍只允许落在 `electron/main/document-preview.ts`；MCP 工具数恒 27；无新增依赖。
- 老套件的**逐字字面量**会随新口径过期 → 只改脚本断言，不改产品（沿用 phase49/phase50 先例）。

禁区：不跑真站套件 phase3s / phase3q；`openclaw.json` / `host-bridge.json` / `C:\Temp\*` 不得提交；禁 `git add -A`。

详细步骤 / 验证装置 / 踩坑清单见 handoff 与项目记忆
`~/.claude/projects/F--soft-00selfmade-ecclaw/memory/ecclaw_phase50_struct_evidence.md`。

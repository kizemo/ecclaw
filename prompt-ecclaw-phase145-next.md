# prompt · ecclaw 下一环（桌面会话名：**phase145**）

承接：`F:\soft\00selfmade\ecclaw\handoff-ecclaw-phase143-final-2026-11-27.md`

- 项目：`F:\soft\00selfmade\ecclaw`（分支 main）。会话名按 phase 依序 → 本会话 **phase145**（上一会话 phase144 已交付第一百四十三阶段）。
- 本轮目标：**第一百四十四阶段 = 工作台分组跨重启持久化**（探针已确认达笔成立：主进程 `tab.groupId` 序列化）。
- 接力链：新链 stage 2（台账 `docs/relay.json`，只经 `docs\relay\relay-ledger.ps1` 写回；计划 `docs/plan-relay.md`）。
- 基线：L1 = run180 = 3002 PASS / 4 FAIL / 3 SKIP（本轮未改契约，未跑全量）。

必读顺序：handoff §四（口径坑）→ §七（下一步必交付 + 待决策）→ §八（避坑）。
硬约束：探针先行 / 不跑真站 phase3s phase3q / 禁 `git add -A` / 上下文闸门触发后 Read 被阻断 → 文档与代码改写走 PowerShell。

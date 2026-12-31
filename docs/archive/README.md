# archive —— 历史文档归档区（E124 新建）

本目录只放**已被台账取代、但内容仍需留存**的历史文档。

## `handoffs/` —— 历史交接卡

- E124 之前，**全部** `handoff-*.md` 交接卡堆在仓根（E124 清理前：578 份 = 546 份有内容 + 32 份 384 B 空壳）。
- E124 起：**当前轮**交接卡仍落仓根（家规：`handoff-<topic>-<date>.md`，多会话串行不覆盖）；**历史**份搬进本目录。
- 本目录内容 **gitignored**（仓根 `.gitignore` 的 `handoff-*.md` 规则按 basename 匹配任何层级）⇒ **不入库**、不进 git 历史。
- 本目录的 `handoff-wt-*-<日期>.md` = E124 清理 13 个陈旧 git worktree 前，从各 worktree 留底下来的**未跟踪**交接卡（与仓根同名副本**并非逐字节相同**，故留底而非直接删）。

## 索引

- 逐轮交付记录（权威）：`README.md` §5.x
- 逐轮报告：`docs/ecommerce-integration/ec-NN-report.md`
- 门禁台账：`docs/relay/c46-gate-baseline.md`

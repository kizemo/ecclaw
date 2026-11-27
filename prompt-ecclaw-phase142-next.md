# prompt — ecclaw 第一百四十二阶段（承接）

承接：`F:\soft\00selfmade\ecclaw\handoff-ecclaw-phase141-final-2026-11-27.md`
（细节一律以那份 handoff 为准，勿在此重复。）

基线：main @ 接力链收官提交；**L1 = 3002 PASS / 4 FAIL / 3 SKIP（107 套，run180 已采纳）**
红套件 phase89 19/1、phase3r 29/2、phase4s 37/1；login-state / poll-subscribe / whitelist 仍 rc=1 且 0 FAIL。
（最新 hash 与逐套差分见 handoff §3 / `docs/relay/stage-5-l1-diff.md`。）

本轮选题：按 handoff §4 候选清单自选（头号 = 浏览器标签分组 browser-group-panel，
达笔口径参照；其余 = 画布导出剩余格式 / 多图批量操作）。**必须先探针后落码**，
候选清单已多次过期，动前先复核。

环境前置（跑全量 L1 前必查）：8897 = `C:/Temp/ecclaw-verify/fixture-writer.cjs`、
8898 = `C:/Temp/ecclaw-verify/fixture-server.cjs` 手动起；`C:/Temp/ecclaw-verify/gui-runner.lock` 不存在；
跑批在主检出执行（worktree 只读）；日志落 `C:\Temp\ecclaw-verify\`。

红线：不跑真站 phase3s/phase3q；禁 `git add -A` / `git add .`；禁 push/tag/stash/checkout/reset/clean；
README/task.md 用 Edit 改（CRLF/LF 混排）；中间产物只落 `C:\Temp\`；删文件须逐个点名再删。

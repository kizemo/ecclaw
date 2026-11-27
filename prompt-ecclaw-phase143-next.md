# prompt — ecclaw 第一百四十三阶段（承接）

承接：`F:\soft\00selfmade\ecclaw\handoff-ecclaw-phase142-final-2026-11-27.md`
（细节一律以那份 handoff 为准，勿在此重复。）

基线：main @ `0053173`（产品 `3e79685`）；**L1 = 3002 PASS / 4 FAIL / 3 SKIP（107 套，run180 已采纳，本轮未改契约未重跑）**
红套件 phase89 19/1、phase3r 29/2、phase4s 37/1；login-state / poll-subscribe / whitelist 仍 rc=1 且 0 FAIL。

本轮选题：按 handoff §6 候选清单自选（头号 = 标签分组的跨重启持久化 / 拖拽标签入组；其余见该节）。
**必须先探针后落码**，候选清单已多次过期，动前先复核达笔渲染层 chunk 原文。

已知口径坑（handoff §5）：右键菜单项数 8→9 只改断言；「添加到分组」按钮 textContent 带箭头只能 startsWith 判；
颜色容器与按钮前缀相近须带尾随连字符；折叠态组内标签是不渲染而非隐藏。

环境前置（跑全量 L1 前必查）：8897 = `C:/Temp/ecclaw-verify/fixture-writer.cjs`、
8898 = `C:/Temp/ecclaw-verify/fixture-server.cjs` 手动起；`C:/Temp/ecclaw-verify/gui-runner.lock` 不存在；
跑批在主检出执行（worktree 只读）；日志落 `C:\Temp\ecclaw-verify\`。

红线：不跑真站 phase3s/phase3q；禁 `git add -A` / `git add .`；禁 push/tag/stash/checkout/reset/clean；
README/task.md 用 Edit 改（CRLF/LF 混排）；中间产物只落 `C:\Temp\`；删文件须逐个点名再删。

# prompt · ecclaw 下一环（第一百四十八阶段 · 新链 stage 1 = 标签拖拽排序）

承接：`handoff-ecclaw-phase146-final-2026-11-27.md`（基线、门禁、踩坑、下一链方案全在里面，本文件不重复）。

- 本轮做：**新链 stage 1 = 工作台标签拖拽排序**（达笔同族：`gs()` / `sT()` / `Us()`）。
  方案见 `docs/relay/stage-3-l1-diff.md` §四 + 新链计划 `docs/plan-relay-next.md`。
- 变化点：
  - 顺序权威在**主进程** → 加 `tabOrder` 顺序状态 + `host:tabs-reorder` IPC
    （`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）；
  - 纯函数 `resolveOrderDrop` / `moveTabInOrder` / `moveGroupInOrder` 放 `src/lib/tab-groups.ts`（可 node 秒级自测）；
  - 渲染侧落点分三路：落徽标 = 入组 / 落他组标签 = 入组 / **落同组标签 = 排序**；
  - `beforeId` 是 **after-anchor 语义**（落位后紧跟在自己后面的那个标签 id），不是「插到谁前面」。
- 门禁：改 IPC 契约 ⇒ **实施后必须跑全量 L1（run182）并与 run181 = 3065/4/2 对拍**。
- 禁止：真站套件 phase3s / phase3q；`git add -A`；删文件；push / tag / stash / reset / clean；
  改 `docs/relay/*.ps1`；**手改 `docs/relay.json`**（只经 `docs\relay\relay-ledger.ps1` 两段式写回 + CAS）。
- 起链前先看 `docs/relay/stage-4-closeout.md` §7（本链已 `status=done`，新链由人起）。

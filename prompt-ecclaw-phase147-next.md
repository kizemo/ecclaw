# prompt · ecclaw 下一环（stage 4 / 第一百四十七阶段 · 收尾交接）

承接：`handoff-ecclaw-phase145-final-2026-11-27.md`（基线、门禁、踩坑全在里面，本文件不重复）。

- 本轮做（stage 4 = 收尾交接）：
  1. 汇总本链四阶段证据（stage1 phase143 / stage2 phase144 / stage3 phase145 / 本环收官）；
  2. 终版交接两件套：`handoff-ecclaw-phase146-final-2026-11-27.md` + `prompt-ecclaw-phase148-next.md`（<30 行）；
  3. 台账 `status=done`（只经 `docs\relay\relay-ledger.ps1` 两段式写回 + CAS）。
- 变化点：
  - 下一链 stage 1 = **拖拽排序实施**（方案见 `docs/relay/stage-3-l1-diff.md` §四：主进程 `tabOrder` +
    `host:tabs-reorder` IPC + 纯函数 `resolveOrderDrop` / `moveTabInOrder` / `moveGroupInOrder` +
    渲染侧落点分三路：落徽标=入组 / 落他组标签=入组 / 落同组标签=排序）。
  - 拖拽排序会改 IPC 契约 → **实施后必须再跑全量 L1（run182）并与 run181 对拍**。
- 禁止：真站套件 phase3s / phase3q；`git add -A`；删文件；push / tag / stash / reset / clean；
  改 `docs/relay/*.ps1`。
- 收尾写集：`docs/relay/stage-4-closeout.md` + README 下一节号（§5.152 起）+ `task.md` 状态段与阶段节
  + `handoff-ecclaw-phase146-final-2026-11-27.md` + `prompt-ecclaw-phase148-next.md`。

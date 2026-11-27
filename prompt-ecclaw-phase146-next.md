# prompt · ecclaw 下一环（stage 3 / 第一百四十五~一百四十六阶段）

承接：`handoff-ecclaw-phase144-final-2026-11-27.md`（基线、必交付、避坑全在里面，本文件不重复）。

- 本轮做（stage 3，两件事并行）：
  1. **L1 全量对拍 run181** —— 与基线 `3002 PASS / 4 FAIL / 3 SKIP` 对拍；
     长期红先核是否仍是断言过期（phase89 / phase3r / phase4s），只改断言不回退产品。
  2. **拖拽排序候选** —— 达笔渲染层 `gs()` / `sT(e)` 同族：标签排序 / 整组拖动 / 组内插入位置
     （phase144 有意未做）。选题仍按八步法自选并**先探针后落码**，用户未显式勾选。
- 变化点（与上一环不同）：
  - 若动 `electron/shared/types.ts` / preload / `main/index.ts` → **触发全量 L1**（本轮已排 L1，仍需对拍）。
  - 台账 stage 3 → `stage_done`，只经 `docs\relay\relay-ledger.ps1` 两段式写回。
- 禁止：真站套件 phase3s / phase3q；`git add -A`；删文件；push / tag / stash / reset / clean；
  改 `docs/relay/*.ps1`。
- 收尾写集：`docs/relay/stage-3-*.md` + README 下一节号（§5.151 起）+ `task.md` 状态段与阶段节
  + `handoff-ecclaw-phase*-final-2026-11-27.md` + `prompt-ecclaw-phase*-next.md`（<30 行）。

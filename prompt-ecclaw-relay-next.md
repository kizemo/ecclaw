# 接力 prompt（ecclaw・2026-11-27）

承接 `handoff-ecclaw-relay-bootstrap-2026-11-27.md`；stage 2 结果见 `docs/relay/stage-2-export-progress.md`。
基线 HEAD = `3d1a192`（docs 台账回写）；feat 139 = `60c97d1`（画布批量导出完成态汇总卡）。
当前接力台账 `docs/relay.json`：`status=running`、`current_stage=3`、stage 1/2 已 done。

必交付：`docs/plan-relay.md` Stage 3 —— 画布线 PSD / 视频导出**立项探针**（纯文档，产品代码零改动）。
产出 `docs/relay/stage-3-*.md`：ecclaw 有无 PSD/视频节点类型（grep 类型定义 + UI 插入入口）、达笔 `CanvasPanel-BUNuSzgr.js` 对 psd/videos 范围的处理、引入成本评估、明确 立项/证伪 裁决。

约束：不跑全量 L1（Stage 5 才跑）；不 push；允许精确 `git add` + commit；不放宽 MCP 恒 27 / 零新依赖。

注意：桌面里若出现 `relay-01of06-stage1-l1-diff` / `relay-02of06` 的会话分配卡，**不要批准**（已完成）；当前在跑的是 `relay-03of06-stage3-psd-video-probe`（session `7d20641c-3298-49ce-83eb-86437e6d0c48`）。

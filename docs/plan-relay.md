# Relay plan: 第一百三十九阶段起（run179 对拍回填 → 画布/浏览器线候选）

- installed: 2026-11-27
- repo: F:\soft\00selfmade\ecclaw
- runtime: mcode（本 harness 的等价起环工具见 `docs/RELAY-ADAPTATION.md` §9）
- max_stages: 6
- protocol: docs/AGENT-RELAY.md
- adjudication: docs/RELAY-ADAPTATION.md
- base HEAD: `13209e6`（第一百三十八阶段 feat）；上轮 L1 run178 = 2966 PASS / 4 FAIL / 3 SKIP

## 全局纪律（每阶段都适用）

1. **探针先行**：改任何产品代码前，先用 asar / CDP / 真机证据确认达笔口径与 ecclaw 现状；结论写进阶段记录。
2. **写集**：只改 `src\` `electron\` `tools\` `docs\` `resources\mcp\` `README.md` `task.md` `package.json` `handoff-*.md` `prompt-*.md`；禁碰 §3 的 deny 清单。
3. **L0 门禁**：`pnpm typecheck && pnpm build` 退出 0（两套 tsconfig 0 错）。
4. **套件纪律**：新断言并入已有相关 `tools/suites/phase*.cjs`，不另起套件；只跑本阶段相关套件，不重复全量 L1（除非阶段明确要求）。
5. **提交纪律**：允许本机 `git add <精确文件>` + `git commit`（Conventional Commits，禁 `-A`）；push/tag/stash/checkout/reset 属人工验收点。
6. **不删除用户文件**：禁 rm / git clean -f / reset --hard；临时产物写 `C:\Temp\`。
7. **不抢跑**：起下一环前先 `relay-lock.ps1 -Action status`；锁被占或台账 blocked 即停。
8. 每阶段落盘 `docs\relay\stage-<N>-<短名>.md`（证据 + 改动 + 门禁数字 + 下一阶段指针），并按 §8 用 `relay-ledger.ps1` 追加回写。

## Stages

### Stage 1 — run179 全量 L1 对拍回填

- **背景**：第一百三十八阶段已提交 feat `13209e6`；全量 L1 run179 在会话外后台跑批，日志 `C:/Temp/ecclaw-verify/run179-full.log`，摘要 `C:/Temp/ecclaw-verify/gui-summary.txt`。
- **动作**：
  1. 等 run179 结束（摘要文件出现 106 套 SUMMARY + 末尾汇总；或进程退出）；若仍在跑，先做只读准备（读 run178 摘要存档、准备 diff 命令），不得重复起同名 runner。
  2. 与 run178 逐套差分（`tools/regress-diff.cjs` 可辅助，但红点归属有 bug；**数不同必须按新增红点单跑复核**）。
  3. 预期 2976 PASS / 4 FAIL / 3 SKIP，红点同名同数（phase89 19/1、phase3r 29/2、phase4s 37/1、whitelist rc=1、poll-subscribe rc=1 等按 run178 口径）。
  4. 若符合：采纳为新基线，回填 `README.md` §5.142、`task.md` 状态行/阶段节、`handoff-ecclaw-phase138-final-2026-11-27.md` §一.5 与 §二；提交 docs（回填 feat hash）。
  5. 若不符：单跑相关族（phase88–94 / phase132 / phase133 / phase135）复核；只在证据充分时改产品，否则记录 flake 判读。
- **Acceptance**：run179 完整摘要落盘；对拍结论（数字 + 红点集合）写进 `docs/relay/stage-1-*.md`；README/task/handoff 回填实际数字并提交；无新增红点被当作基线。
- **禁止**：为了变绿改产品断言；重复起全量 runner。

### Stage 2 — 画布批量导出「进度与失败清单」UI

- **背景**：`exportImages` 已返回 `files` / `skipped`（138 阶段）。达笔有「成功 N / 失败 M / 跳过 K」进度卡与取消。
- **动作**：
  1. 探针达笔渲染层 chunk（`CanvasPanel-*.js`）确认进度卡字段、取消语义、完成后 UI 形态；结论记录。
  2. 设计最小实现：导出完成后在画布工具条/面板显示成功·跳过清单（缺媒体节点列进失败/跳过），格式与范围沿用现有契约；是否需要流式进度按探针结论决定（能只做完成态汇总就只做汇总）。
  3. 契约如需扩展（`CanvasImagesExportResult` 增加字段）同步 `electron/shared/types.ts` / preload / 主进程 / `src/views/Canvas.tsx`。
  4. 断言并入 `tools/suites/phase132-e2e.cjs`（磁盘改 canvas JSON + CDP 直调；UI 断言走可稳定触发的路径）。
- **Acceptance**：L0 绿；phase132 套件 **0 FAIL** 且新增断言 ≥3；有「跳过/失败」可见证据；不改 MCP 工具数（恒 27）；零新增依赖。

### Stage 3 — 画布线 PSD / 视频导出立项探针

- **背景**：138 handoff 候选「导出全部 PSD / 全部视频」；ecclaw 节点类型目前只有 text/image/group。
- **动作**：
  1. 探针 ecclaw 是否存在 PSD/视频节点类型（grep 类型定义 + UI 插入入口）；确认无 → 记录「不立项」证据。
  2. 探针达笔批量导出对 PSD/视频的文件处理（asar chunk `collectItems` 的 psd/videos 范围），评估引入节点类型的成本（渲染预览、媒体存储、导出编码依赖）。
  3. 产出立项/证伪结论：若证伪，写清「为什么不引入」；若立项，给出最小可行范围与依赖评估，不擅自加依赖。
- **Acceptance**：`docs/relay/stage-3-*.md` 有铁证（文件/行号/原文片段）与明确裁决；产品代码零改动（除非裁决为「立项」，则只落方案不实现）。

### Stage 4 — 浏览器线候选探针与实施

- **背景**：候选池见记忆 `dabi_browser_line_reference`（会过期，先探针）。
- **动作**：
  1. 从候选池选 1 条，先做 asar 渲染层 chunk 探针 + ecclaw 现状核对，证伪则记录并换下一条（最多探 3 条）。
  2. 证实的候选按现有浏览器线模式实现（electron/main/browser/* + preload + src/views/Workbench*），新断言并入已有 phase95/phase96 等套件。
  3. 涉及写操作/登录态时遵守现有护栏（票据、白名单、fail-closed）。
- **Acceptance**：有探针铁证；L0 绿；相关套件 0 FAIL；若全证伪，阶段结论=候选清单更新并记录证伪理由。

### Stage 5 — 全量 L1 对拍（run18x）

- **动作**：
  1. 本轮改动完成后起一次全量 L1（`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs`，先确认 8897/8898 mock 在监听且无同名 runner）。
  2. 等跑完，与 Stage 1 采纳的基线逐套差分；新红点单跑复核。
  3. 采纳新基线，回填 README/task/handoff。
- **Acceptance**：摘要与差分结论落盘；基线数字更新；无未解释的新红点。

### Stage 6 — 收尾与接力

- **动作**：
  1. 写 `handoff-ecclaw-phase139+-final-2026-MM-DD.md`（完成摘要、改动清单、测试证据、下一步必交付、环境基线、避坑、必读顺序）。
  2. 写 `prompt-ecclaw-phase140-next.md`（<30 行，只留指针）。
  3. 更新 `task.md` / `README.md`；提交 docs。
  4. 台账 `status=done` 或按需 blocked；结束接力链。
- **Acceptance**：handoff/prompt/task/README 一致；docs 提交完成；台账终态正确。

## Acceptance（全局收口）

- 每阶段记录：`docs/relay/stage-<N>-<短名>.md`，含探针证据、改动文件、L0/套件数字、下一步。
- 台账只经 `docs\relay\relay-ledger.ps1` 追加回写；不手改 `docs\relay.json`。
- 不在无人值守链里执行 push / 发布 / 删除用户数据 / 改门禁阈值。
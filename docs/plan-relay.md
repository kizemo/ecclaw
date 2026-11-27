# ecclaw 接力链计划（2026-11-27 起 · 新链 stage 1-4）

> 承接：旧链（2026-11-27 已 status=done，current_stage=6/max_stages=6）→ 台账归档至
> `docs/relay/ledger-archive-2026-11-27-phase142chain.json`，本链重新起 `docs/relay.json`。
> 基线：L1 = run180 = **3002 PASS / 4 FAIL / 3 SKIP**（107 套）。
> 上一环收官：`handoff-ecclaw-phase143-final-2026-11-27.md`。

## 全局纪律（本链全程适用）

1. **探针先行**：任何选题先在达笔 asar 快照（`C:/Temp/ecclaw-verify/asar/`）里取证，探针脚本落 `C:/Temp/ecclaw-verify/`，
   结论写进 `docs/relay/stage-<N>-<短名>.md`；无铁证不开工。
2. **不跑真站套件**：phase3s / phase3q 属真站写操作，本链全程不跑。
3. **回归分级**：L0 = 受影响族套件；L1 = 全量（仅在改了 `electron/shared/types.ts` / preload / `electron/main/index.ts`
   即 IPC 契约变更时才必须跑）。契约未变 → 不跑 L1，沿用上一环基线并在 handoff 写明。
4. **计数坑**：断言计数按套件脚本输出 PASS/FAIL/SKIP 三元组读，不靠肉眼数；新增断言**并入已有相关套件**，不新建套件文件
   （除非确有必要）；旧套件只在「本轮改过它」或「属受影响族」时才跑。
5. **禁 `git add -A` / `git add .`**：一律逐个点名 `git add <file>`；禁 push / tag / stash / checkout / reset / clean。
6. **删文件须逐个点名**，且先复述影响清单等用户 yes。
7. **中间产物只落 `C:\Temp\`**（`C:/Temp/ecclaw-verify/`），不落仓库。
8. **写文档/代码统一走 PowerShell `[System.IO.File]::ReadAllText` / `WriteAllText`（UTF-8 无 BOM）**：
   README.md / task.md / `docs/plan-relay.md` / `docs/relay/stage-*.md` = LF；`tools/suites/phase95-e2e.cjs` = CRLF；
   行尾要自适应，不要写死。
9. **交接件**：里程碑完成即写 `handoff-<topic>-<date>.md`（全量细节）+ `prompt-<topic>-next.md`（<30 行、只留指针）；
   接力链台账只经 `docs/relay/relay-ledger.ps1` 写回（CAS + 只追加）。

---

## Stage 1 · 第一百四十三阶段 = 工作台「标签拖拽入组」（✅ 已交付）

**背景**：达笔渲染层 chunk `mermaid-GHXKKRXX-BVo0TXde.js` 的 `gs()` 落点判定 —— 拖标签落到别的分组徽标 / 该组成员标签 → 入组；
落到自己组内 → 保持原组；落到空白 → `groupId = null`（移出分组）；徽标边缘有容差常量 `rT`。
载荷 `{kind:'tab', tabId, beforeId, groupId}`（`beforeId` 对应排序，本轮不做）。

**交付**：`src/lib/tab-groups.ts`（落点纯函数 `rectHit` / `unionRects` / `resolveGroupDrop`）、`src/views/Workbench.tsx`
（pointer 拖拽基建 + DOM 实测落点）、`src/styles.css`、`tools/suites/phase95-e2e.cjs`（+10 断言）、
README §5.149、task.md、`docs/relay/stage-1-tab-drag-group.md`、`handoff-ecclaw-phase143-final-2026-11-27.md`。

**门禁**：typecheck 0 / build 0；纯函数自测 16 PASS；phase95-e2e 334/0/1；受影响族 187 PASS。L1 未跑（契约未变）。

**已记踩坑（产品侧已修）**：① Chromium 原生文本拖拽 → `dragstart` + `pointercancel` 掐断指针序列 → 落点判定根本没执行
（修法 `user-select:none` + `draggable={false}` + `onDragStart` preventDefault）；② 「添加到新分组」菜单项只在**无任何分组**时出现，
有分组时是「添加到分组 ›」两级；③ 取徽标 id 用新建前后差集，不能 `querySelector('[data-group-chip]')`；
④ 拖拽起点不能取标签几何中心（可能被关闭按钮盖住）；⑤ 落点几何必须 DOM 现取。

---

## Stage 2 · 第一百四十四阶段 = 工作台分组跨重启持久化（本环主任务）

**背景（探针已确认达笔成立）**：达笔主进程 `asar/dist-electron/electron/browser/session/serialization/utility.js`
有 `tab.groupId` 序列化 → 分组归属随会话跨重启恢复。

**ecclaw 现状缺口**：`src/views/Workbench.tsx` 的分组状态只在渲染侧 `useState`（`groups` / `tabGroupOf`）→ 重启即失。

**待决策（开工先定，写进阶段记录）**：
1. 落盘位置：主进程侧（跟 phase118→119 的 `browser-clear-data-prefs.json` 同款落盘口径）vs 渲染侧 `localStorage`。
2. 键要能跨重启对上标签 —— **phase142 handoff 已记：标签 id 由主进程分配、跨重启不稳定** → 不能直接拿 `tabId` 当键；
   用 URL/标题派生键，或让主进程分配稳定 id。
3. 是否改 IPC 契约（改 `electron/shared/types.ts` / preload / `electron/main/index.ts` → **触发全量 L1**）；
   渲染侧 `localStorage` 方案可避免触发。

**动作**：探针补齐（达笔 `utility.js` 序列化字段全貌 + ecclaw 标签 id 生命周期）→ 定方案 → 实现 → 断言并入
`tools/suites/phase95-e2e.cjs`（跨重启恢复用「重启实例 + 断言分组仍在」路径，注意与 phase105 的启动恢复铁律 11
「启动恢复会干扰跑批」协调，必要时用隔离 profile）。

**交付**：`src/lib/tab-groups.ts`（持久化键派生纯函数，可 node 自测）、实现文件、`tools/suites/phase95-e2e.cjs` 断言段、
README §5.150、task.md 第一百四十四阶段节、`docs/relay/stage-2-group-persist.md`、
`handoff-ecclaw-phase144-final-2026-11-27.md`、`prompt-ecclaw-phase146-next.md`。

**门禁**：typecheck 0 / build 0；新增纯函数自测 PASS；phase95-e2e 与受影响族绿；若改 IPC 契约 → 必须跑全量 L1（run181）。

---

## Stage 3 · 全量 L1 对拍（run181）+ 达笔拖拽排序候选评估

**动作**：
1. 若 Stage 2 改了 IPC 契约 → 跑全量 L1（`node tools/run-gui-suites.cjs` 全套），产出 run181 计数，与基线
   run180 = 3002/4/3 对拍；红套件逐个定性（假红 vs 真回归），只改断言不回退产品。
2. 达笔拖拽排序候选评估：达笔载荷 `{kind:'tab', tabId, beforeId, groupId}` 含 `beforeId` → 排序 / 整组拖动 / 组内插入位置
   仍是候选。先探针取证（达笔排序拖拽是否真的存在、落点规则如何判 `beforeId`），再决定是否立项下一环。

**交付**：`docs/relay/stage-3-l1-diff.md`（run181 计数 + 红套件定性 + 候选结论）、README/task.md 对应段。

**门禁**：L1 跑完且红套件有定性结论；跑批前置：8897 fixture-writer / 8898 fixture-server 在跑，
`C:/Temp/ecclaw-verify/gui-runner.lock` 不存在，跑批在主检出执行（worktree 只读）。

---

## Stage 4 · 收尾与交接

**动作**：汇总本链四阶段证据 → 更新 README 阶段索引 / task.md 状态段 → 写 `handoff-ecclaw-phase144-final-<date>.md`
（含基线、门禁、踩坑、下一环候选清单）→ 写 `prompt-ecclaw-phase146-next.md`（<30 行、只留指针）
→ 台账 `set_status: "done"`（须走 `relay-ledger.ps1`，写锁 + CAS + 只追加）。

**门禁**：台账 `LEDGER_COMMITED` 且 `status=done`、`all_done=true`；交接两件套齐。
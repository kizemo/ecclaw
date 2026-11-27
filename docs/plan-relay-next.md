# ecclaw 接力链计划（下一链 · 2026-11-27 起）

> 承接：上一链（`docs/plan-relay.md`，4 环）已于 2026-11-27 收官 `status=done`
> （stage1 phase143 拖拽入组 → stage2 phase144 分组跨重启持久化 → stage3 phase145 L1 run181 对拍 + 排序候选立项
> → stage4 收尾交接）。收官记录：`docs/relay/stage-4-closeout.md`；
> 终版交接：`handoff-ecclaw-phase146-final-2026-11-27.md`；指针：`prompt-ecclaw-phase148-next.md`。
> 基线：L1 = run181 = **3065 PASS / 4 FAIL / 2 SKIP**（107 套；对拍 run180 3002/4/3 → 零新红零回归）。
> 起链：先归档旧台账（`docs\relay\ledger-archive-2026-11-27-phase145chain.json`），
> 再由**人**执行 `pwsh -NoProfile -File docs\relay\start-relay.ps1 -Target "工作台标签拖拽排序" -MaxStages 4 -PlanDoc docs\plan-relay-next.md`
> （`status=running` 只接受人起）。

## 全局纪律（沿用上一链，未变）

1. **探针先行**：选题先在达笔 asar 快照取证，结论写进 `docs/relay/stage-<N>-<短名>.md`；无铁证不开工。
2. **不跑真站套件**：phase3s / phase3q 全程不跑。
3. **回归分级**：L0 = 受影响族套件；L1 = 全量（**改了 IPC 契约就必须跑**）。契约未变 → 不跑 L1，沿用基线并在 handoff 写明。
4. **计数坑**：断言计数按套件脚本输出的 PASS/FAIL/SKIP 三元组读；新增断言**并入已有相关套件**，不新建套件文件。
5. **禁 `git add -A` / `git add .`**：逐个点名 `git add <file>`；禁 push / tag / stash / checkout / reset / clean。
6. **删文件须逐个点名**，先复述影响清单等用户 yes。
7. **中间产物只落 `C:\Temp\`**（`C:/Temp/ecclaw-verify/`）。
8. **写文档/代码走 PowerShell `[System.IO.File]::ReadAllText` / `WriteAllText`（UTF-8 无 BOM）**：
   README.md / task.md / docs/*.md = LF；`tools/suites/phase95-e2e.cjs` = CRLF。
9. **交接件**：里程碑完成即写 `handoff-<topic>-<date>.md` + `prompt-<topic>-next.md`（<30 行、只留指针）。
10. **台账**：只经 `docs/relay/relay-ledger.ps1` 两段式写回（CAS + 只追加），**严禁手改**。

---

## Stage 1 · 第一百四十八阶段 = 工作台「标签拖拽排序」（本链首环）

**背景（铁证已在上一链取齐）**：`docs/relay/stage-3-l1-diff.md` §三/§四 —— 达笔渲染层 chunk
`mermaid-GHXKKRXX-BVo0TXde.js` 的 `gs()`（落点判定）/ `sT()`（组内连续重排）/ `Us()`（整组挪位）三段语义全部落到具体函数与常量：

- `beforeId` = **after-anchor 语义**：落位后紧跟在自己后面的那个标签 id（**不是**「插到谁前面」）。
- 垂直命中本组段（容差常量 `rT`）→ `groupId` 不变、目标下标夹到本组区间；否则遍历顶层槽位 `k.top` 判落组。
- 提交载荷 `{kind:'tab'|'group', tabId, beforeId, groupId}`。

**ecclaw 现状缺口**：

| 事项 | 现状 | 缺口 |
|---|---|---|
| 标签顺序 | 主进程 `electron/main/browser-host.ts` `tabs()` 按 `tabId` 升序 | 主进程**没有 order 数组** → 真排序必须主进程持顺序状态 + 新 IPC |
| 分组归属 | 渲染侧 `src/views/Workbench.tsx`（settings 顶层键 `browserTabGroups`） | 顺序（主进程）与分组（渲染侧）**双源** → 落码前先定权威 |
| 拖拽基建 | phase143 已有 pointer 拖拽（`collectDropZones` / `resolveDrop` / 4px 阈值 / `draggable={false}`） | 落点只有「落哪个组」语义，**没有 beforeId 概念** |

**动作**：

1. **纯函数**（放 `src/lib/tab-groups.ts`，可 node 秒级自测）：
   `resolveOrderDrop(rects, x)`（落点 → `beforeId`，after-anchor 口径）、`moveTabInOrder(order, tabId, beforeId)`、
   `moveGroupInOrder(order, members, beforeId)`。
2. **主进程 + IPC（契约变更）**：`browser-host.ts` 加 `tabOrder: number[]`（createTab 追加 / destroyTab 摘除）、
   `tabs()` 改按 `tabOrder` 排序（**默认空序 = 现状 tabId 升序 → 老断言全绿**）、新增 `reorderTabs(order)`；
   `electron/shared/types.ts` 加 `reorderTabs(order: number[]): Promise<HostTabInfo[]>`；preload 暴露；
   `electron/main/index.ts` 加 `ipcMain.handle('host:tabs-reorder', ...)`。
3. **渲染侧**：复用 phase143 pointer 基建，落点分三路 —— **落徽标 = 入组** / **落他组标签 = 入组** /
   **落同组标签 = 排序**；提交 = 渲染侧算目标扁平序 → 一次 IPC → 主进程 `emitTabs()` → 标签条重排。
   组内连续由 `buildSegments` 现有能力兜住（phase142 起「强制组内连续」）。
4. **定权威**：顺序以主进程 `tabOrder` 为准；分组归属仍落 settings 顶层键 `browserTabGroups`（**不动键**）。

**交付**：`src/lib/tab-groups.ts`（新增纯函数）+ `electron/main/browser-host.ts` / `electron/shared/types.ts` /
`electron/preload/index.ts` / `electron/main/index.ts` / `src/views/Workbench.tsx` +
`tools/suites/phase95-e2e.cjs`（新增断言**并入**该套件，不新建套件文件）、
README 下一节号、task.md 阶段节、`docs/relay/stage-1-tab-drag-sort.md`、
`handoff-ecclaw-phase148-final-2026-11-27.md`、`prompt-ecclaw-phase149-next.md`。

**门禁**：`pnpm typecheck` 退出 0 / `pnpm build` 退出 0 / 新增纯函数自测 PASS / `phase95-e2e` 绿 /
受影响族绿 / **全量 L1 run182**（本链改了 IPC 契约 → 必须跑）与 **run181 = 3065/4/2** 对拍
（逐套差分，红套件定性，只改断言不回退产品）。

---

## Stage 2 · 断言刷新轮（不占阶段号，待定）

上一链遗留：4 条长期红（phase89 / phase3r / phase4s 共 4 条失败断言，断言文本过期、计数随会话时长漂移）。
是否在排序实施后统一刷新，由起链人决定；**混进排序实施轮会让「是否引入回归」这条判据失去可比性**。

## Stage 3 · 收尾与交接

汇总证据 → 交接两件套 → README / task.md → 台账 `status=done`（只经 `relay-ledger.ps1`）。

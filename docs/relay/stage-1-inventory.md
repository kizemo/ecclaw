# Stage 1 · 范围盘点（第一百四十八阶段 · 工作台「标签拖拽排序」）

> 台账 artifact（`docs/relay.json` → `ledger_docs[0]`）· 详细证据见 `docs/relay/stage-1-tab-drag-sort.md`
> 计划来源：`docs/plan-relay-next.md` Stage 1 · 铁证：`docs/relay/stage-3-l1-diff.md` §三/§四

## 一、这一阶段要解决什么

工作台标签条**只能改分组、不能改顺序**（第一百四十三阶段只做了「落哪个组」）。
本阶段补上**排序**：落点在「同组标签 / 同为未分组的标签」上 → 改顺序；其余落点语义不变。

## 二、写集（唯一允许改动的文件）

| # | 文件 | 改动性质 |
|---|---|---|
| 1 | `src/lib/tab-groups.ts` | 新增纯函数（`resolveOrderDrop` / `moveTabInOrder` / `moveGroupInOrder` / `reorderWithinBucket` + `OrderRect` 扩字段） |
| 2 | `electron/main/browser-host.ts` | 新增 `tabOrder` 状态 + `reorderTabs()`；`tabs()` 改按 `tabOrder` 排序（空序 = 原 tabId 升序） |
| 3 | `electron/shared/types.ts` | `host` 块加 `reorderTabs`（**IPC 契约变更**） |
| 4 | `electron/preload/index.ts` | 暴露 `reorderTabs` |
| 5 | `electron/main/host-service.ts` | 加 `hostReorderTabs` |
| 6 | `electron/main/index.ts` | 加 `ipcMain.handle('host:tabs-reorder', ...)` |
| 7 | `src/views/Workbench.tsx` | 渲染侧落点三路（新增排序一路）+ `collectOrderRects` / `tabIdAtPoint` / `reorderTab` |
| 8 | `tools/suites/phase95-e2e.cjs` | 新增 8 条排序断言（**并入已有套件，不新建套件文件**） |
| 9 | 文档 | `README.md` §5.153 / `task.md` 阶段节 + 状态段 / 本链两件交接件 / `docs/relay/stage-1-tab-drag-sort.md` |

**零新增依赖**；**不动** `browserTabGroups` 键；**不跑**真站套件 `phase3s` / `phase3q`。

## 三、验收判据

| # | 判据 | 证据装置 |
|---|---|---|
| A1 | `pnpm typecheck` 退出 0 | 主检出实跑 |
| A2 | `pnpm build` 退出 0 | 主检出实跑（产物 `out/`） |
| A3 | 纯函数自测全绿 | `C:/Temp/ecclaw-verify/phase148-selftest.cjs`（16 条） |
| A4 | `phase95-e2e` 全绿且新增排序断言真跑 | `C:/Temp/ecclaw-verify/gui-phase95-e2e.log` |
| A5 | **全量 L1 run182** 与基线 run181（3065 PASS / 4 FAIL / 2 SKIP / 107 套）逐套对拍，**零新红** | `C:/Temp/ecclaw-verify/run182-full.log` + `gui-*.log` |
| A6 | 台账回写只经 `docs/relay/relay-ledger.ps1`（CAS + 只追加） | `LEDGER_COMMITED` 回显 |

## 四、跑前先查的坑（已处置）

- 标签条 `overflow-x: auto` → 末尾标签被裁 → e2e 先把标签条滚到最右再取坐标；
- 窄标签中心可能是关闭按钮 `.wb-tab-x` → 取点显式跳过；
- 落点判定必须**先判同桶**，否则被第一百四十三阶段的 `zone:'self'` 吞掉。

## 五、本阶段产出（交接给下一环）

- `docs/relay/stage-1-tab-drag-sort.md` —— 详细证据 + 语义口径 + 踩坑 + 边界；
- `docs/relay/stage-1-inventory.md` —— 本文件（范围盘点 / 写集 / 验收判据）；
- `handoff-ecclaw-phase148-final-2026-11-27.md` —— 交接；
- `prompt-ecclaw-phase149-next.md` —— 下一环指针；
- README §5.153 / task.md 阶段节 + 状态段。

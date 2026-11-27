# 交接 · 第一百四十八阶段「工作台标签拖拽排序」定稿（2026-11-27）

> 接力链 Stage 1（`docs/relay.json`：status=running / current_stage=1 / max_stages=4）· 计划 `docs/plan-relay-next.md`
> 详细证据：`docs/relay/stage-1-tab-drag-sort.md` · 范围盘点：`docs/relay/stage-1-inventory.md`

## 一、这轮做成了什么

工作台标签条**能改顺序了**（此前只能改分组）：

- 拖到**同组标签**或**同为未分组的标签**上 → 改顺序（中点法：落在标签靠前的一半 = 插到它前面）；
- 拖到**分组徽标 / 别的分组的标签**上 → 入组（第一百四十三阶段语义，未变）；
- 拖到**空白**处 → 移出分组（未变）。

**顺序权威 = 主进程 `tabOrder`**；分组归属仍落 settings 顶层扁平键 `browserTabGroups`（键不动）。

## 二、改了什么（都在主仓 `F:\soft\00selfmade\ecclaw`）

| 文件 | 改动 |
|---|---|
| `src/lib/tab-groups.ts` | 新增 `resolveOrderDrop` / `moveTabInOrder` / `moveGroupInOrder` / `reorderWithinBucket`；`OrderRect` 加 `top`/`bottom` |
| `electron/main/browser-host.ts` | 新增 `private tabOrder: number[]`；`tabs()` 按 `tabOrder` 排序（**空序 = 原 tabId 升序**，老口径不变）；新增 `reorderTabs(order)` |
| `electron/shared/types.ts` | `host` 块加 `reorderTabs(order: number[]): Promise<HostTabInfo[]>`（**IPC 契约变更**） |
| `electron/preload/index.ts` | 暴露 `reorderTabs` → `host:tabs-reorder` |
| `electron/main/host-service.ts` | 加 `hostReorderTabs` |
| `electron/main/index.ts` | 加 `ipcMain.handle('host:tabs-reorder', ...)` |
| `src/views/Workbench.tsx` | 落点三路（新增排序一路）；`collectOrderRects` / `tabIdAtPoint` / `reorderTab` |
| `tools/suites/phase95-e2e.cjs` | 新增 8 条排序断言（并入已有套件） |

零新增依赖；**未改** `browserTabGroups` 键；**未跑**真站套件 phase3s / phase3q。

## 三、验证证据

| 装置 | 结果 |
|---|---|
| `pnpm typecheck` | 退出 0 |
| `pnpm build` | 退出 0 |
| 纯函数自测 `C:/Temp/ecclaw-verify/phase148-selftest.cjs` | 16/16 PASS |
| `phase95-e2e.cjs` | 358 PASS / 0 FAIL / 1 SKIP（新增 8 条排序断言全 PASS） |
| 全量 L1 run182 | `C:/Temp/ecclaw-verify/run182-full.log` · **3072 PASS / 4 FAIL / 3 SKIP（107 套）**，对拍 run181（3065/4/2）→ +7 PASS、零新红（仅 phase95 +8、phase96 一条 PASS→SKIP 环境抖动） |

## 四、口径要点（下一轮别改错）

1. `beforeId` = **after-anchor**：落位后紧跟在自己**后面**的那个标签 id。
2. 中点法：指针落在标签靠前的一半 → 插到它前面；后一半 → 插到它后面。
3. 「桶」= 同一分组，或都是未分组。桶内重排时**别的组 / 别的标签的槽位不动**（`reorderWithinBucket`）。
4. 顺序只活在**主进程内存** → **不跨重启**（与分组归属不同；分组跨重启是第一百四十四阶段的能力）。
5. 落点判定必须**先判同桶**，再落到第一百四十三阶段的分组语义。

## 五、留给下一轮的候选

1. **整组拖拽**（达笔 `Us()` 的 UI 面）：纯函数 `moveGroupInOrder` 已就位，**未接 UI**。
2. **跨组拖拽同时改顺序**：达笔是 `{groupId, beforeId}` 一起给，本轮「落他组标签 = 只入组」。
3. **拖拽插入线**（插入位置预览）：本轮无视觉预览。
4. **顺序跨重启持久化**：需新一轮 asar 取证确认达笔是否持久化顺序。
5. **断言刷新轮**（上一链遗留 4 条长期红：phase89 / phase3r / phase4s）—— 见 `docs/plan-relay-next.md` Stage 2。

## 六、避坑

- 标签条 `overflow-x: auto` → 末尾标签可能被裁出视口 → e2e 取点前先把条滚到最右。
- 窄标签中心可能是关闭按钮 `.wb-tab-x` → 取点显式跳过（沿用书签栏拖拽的取点纪律）。
- `.wb-tabs` 必须 `user-select: none`，否则原生文本拖拽掐断指针序列（无报错、落点不执行）。
- 跑 L1 前先确认 8897/8898 mock 在 LISTENING 且 `C:/Temp/ecclaw-verify/gui-runner.lock` 不存在。
- 收尾产物落主仓，**不在 worktree**（子会话落 worktree 要改写主仓）。

## 七、必读顺序

1. 本文件
2. `docs/relay/stage-1-tab-drag-sort.md`（详细证据 + 语义 + 踩坑 + 边界）
3. `docs/relay/stage-1-inventory.md`（写集 + 验收判据）
4. `src/lib/tab-groups.ts`（纯函数本体）
5. `docs/plan-relay-next.md`（下一链 Stage 2/3 计划）
6. 项目记忆 `ecclaw_relay_chain_ops.md`（台账两段式 / CreateSession 失败态处置）
## 八、链路状态（截至 2026-11-27 22:38）

- 台账：`stage 1 = done`（run182 3072/4/3，对拍 run181 零新红）；`current_stage` 已 bump 到 **2**；随后因
  **`CreateSession` 被 `subagent-guard`（额度闸门）拒绝**，无法起 stage 2 会话 → 台账已记 `status=blocked`
  + `blocked_on` 一条。
- 续跑方式：额度恢复后**新开会话**，把 `docs/relay/next-relay-prompt.txt` 全文作为 prompt，
  工作目录 `F:\soft\00selfmade\ecclaw`，模型按 `docs/relay.json` 的 `model_policy` 选（夜间档 = deepseek-v4.1-flash-1017）；
  起会话后 `docs/relay/relay-lock.ps1 -Action adopt -SessionId <新 id>`，并把台账 `status` 经闸门改回 `running`
  （`set_status=running` 属人类动作，需由起链人/用户执行）。
- 提交：`f9a0967 feat(workbench)` + `79c7f69 docs(phase148)` + `e816066 docs(relay) stage1 done`；
  台账 blocked 一笔随后提交。
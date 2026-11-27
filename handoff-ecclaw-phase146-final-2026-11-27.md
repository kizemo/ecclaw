# handoff · ecclaw 第一百四十六阶段（2026-11-27 · 接力链收官）

> 阶段：**第一百四十六阶段** —— **接力链收尾与交接**（纯收尾轮：产品代码零改动、零新增依赖、零套件运行）
> 接力链：**stage 4**（stage1=phase143 拖拽入组 → stage2=phase144 分组跨重启持久化 → stage3=phase145 L1 对拍+排序候选 → **本环**）

## 一、基线与环境

- 仓库：`F:\soft\00selfmade\ecclaw`（主仓；会话在 worktree 内作业，**改动落在主仓**）。
- 本链基线 commit：`8a51681`（stage 3 已交付：L1 run181 + 拖拽排序候选立项）。
- **L1 采纳基线：run181 = 3065 PASS / 4 FAIL / 2 SKIP（107 套）**（对拍 run180 = 3002/4/3 → +63 PASS、零新红零回归）。
- 跑批前置（下一链跑 L1 时必查）：8897 fixture-writer / 8898 fixture-server **在跑**、
  同名跑批器 `C:/Temp/ecclaw-verify/gui-runner.lock` **不存在**、跑批在**主检出**执行（worktree 只读）。
- 台账：`docs/relay.json`；写回**只经** `docs\relay\relay-ledger.ps1`（status → patch → DryRun → commit + CAS）。
- 端口占用：用户实例 9223 / 跑批器 REAL 9238 / 隔离共享 9231；自选端口避开（stage 2 用过 9244）。

## 二、本链四阶段证据（汇总）

| 环 | 阶段号 | 主题 | 关键交付 | 门禁 |
|---|---|---|---|---|
| 1 | phase143 | 标签拖拽入组 | `src/lib/tab-groups.ts` 落点纯函数 + `Workbench.tsx` pointer 拖拽 + phase95 +10 断言 | typecheck 0 / build 0 / 自测 16 / phase95 334/0/1 / 受影响族 187/0；L1 未跑 |
| 2 | phase144 | 分组跨重启持久化 | settings 顶层键 `browserTabGroups`（键 = partition+NUL+url） | typecheck 0 / build 0 / 自测 26 / phase95 350/0/1 / 受影响族 187/0/2；L1 未跑 |
| 3 | phase145 | L1 run181 对拍 + 排序候选 | `docs/relay/stage-3-l1-diff.md`（对拍 + 铁证 + 方案）；产品码零改动 | **run181 3065/4/2** vs 3002/4/3 → 零新红零回归 |
| 4 | **phase146（本环）** | 收尾与交接 | 本交接件 + `prompt-ecclaw-phase148-next.md` + `docs/relay/stage-4-closeout.md` + README §5.152 + task.md 段 + `docs/plan-relay-next.md` | typecheck 0 / build 0（复跑）；零套件 |

**红套件定性（stage 3 已定，本环不动）**：`phase89-e2e` 19/1、`phase3r-e2e` 29/2、`phase4s-e2e` 37/1 ——
断言文本与 run180 逐字一致，仅事件计数随会话时长漂移 → **历史长期红（断言过期）**，留给专门的断言刷新轮
（按「只改断言不回退产品」，**不在收尾轮动**）。

## 三、本环改动清单（write set）

| 文件 | 改动 |
|---|---|
| `docs/relay/stage-4-closeout.md` | 新增：本环记录（四阶段证据表 + 台账收官 + 下一链立项） |
| `handoff-ecclaw-phase146-final-2026-11-27.md` | 本交接件（终版） |
| `prompt-ecclaw-phase148-next.md` | 下一轮指针（<30 行、只留指针） |
| `docs/plan-relay-next.md` | **下一链立项**（新链 stage 1 = 拖拽排序：范围 + 门禁 + 交付清单） |
| `README.md` | 新增 §5.152 |
| `task.md` | 状态段追加一条 + 新增「第一百四十六阶段」节 |
| `docs/relay/next-relay-prompt.txt` | 下一轮提示词（指向新链 stage 1） |
| `docs/relay/p-n145-s3a.json` / `p-n145-s3b.json` / `p-s4a.json` / `p-s4b.json` | 台账四段 patch（只经闸门写回） |
| `docs/relay.json` | 台账（只经 `docs\relay\relay-ledger.ps1` 写回） |

**产品代码零改动**（`src\` / `electron\` / `tools\` 全未动）→ IPC 契约未变 → 本环不触发 L1。

## 四、台账收官（两段式 + CAS）

四段 patch，段与段之间重取 sha256（CAS）：A 登记 stage 3 → B `stage_done=3` + `current_stage` 3→4 →
C 登记 stage 4 → D `stage_done=4` + `set_status=done` + `current_stage` 4→5。
终态：`status=done`、`current_stage=5 > max_stages=4`、`stages` 1–4 全 done、`all_done=true`。
`next_session_id` 保留本会话 id（闸门只在 patch 给非空值时写该键，无法清空）。

## 五、门禁（实测）

- `pnpm typecheck` → **退出 0**；`pnpm build` → **退出 0**（主检出实跑，产物 `C:/Temp/ecclaw-verify/stage4-gates.log`）。
- 全量 L1 本环未重跑 → 采纳 **run181 = 3065 PASS / 4 FAIL / 2 SKIP**。
- 本环无新增纯函数、无新增依赖、无套件运行。

## 六、下一链必交付（人工起新链后 stage 1）

1. **新链 stage 1 = 工作台「标签拖拽排序」** —— 方案见 `docs/relay/stage-3-l1-diff.md` §四 + `docs/plan-relay-next.md`：
   - 纯函数 `resolveOrderDrop` / `moveTabInOrder` / `moveGroupInOrder`（放 `src/lib/tab-groups.ts`，node 秒级自测）；
   - 主进程 `tabOrder` 顺序状态（createTab 追加 / destroyTab 摘除）+ `tabs()` 按 `tabOrder` 排序
     （**默认空序 = 现状 tabId 升序 → 老断言全绿**）+ `reorderTabs(order)`；
   - IPC：`electron/shared/types.ts` 加 `reorderTabs(order: number[]): Promise<HostTabInfo[]>`、preload 暴露、
     `electron/main/index.ts` 加 `ipcMain.handle('host:tabs-reorder', ...)`；
   - 渲染侧落点分三路：**落徽标 = 入组 / 落他组标签 = 入组 / 落同组标签 = 排序**；
   - `beforeId` = **after-anchor 语义**（落位后紧跟在自己后面的那个标签 id），**不是**「插到谁前面」。
2. **改 IPC 契约 ⇒ 必须跑全量 L1（run182）并与 run181（3065/4/2）逐套对拍**（红套件定性，只改断言不回退产品）。
3. 起链命令见 `docs/relay/stage-4-closeout.md` §7（**先归档旧台账，再由人起**）。

## 七、避坑（下一环直接照抄）

- **台账两段式**：`stage_done` 要求目标阶段**已在 `stages[]` 里** → 新阶段必须先 `append_stage` 再 `stage_done`；
  段间重取 sha（CAS）；`cas_conflict` ⇒ 重读重建再试；**禁手改台账**。
- `set_status` 只接受 `idle` / `awaiting_user` / `blocked` / `done`；**`running` 是人类专属**。
- 跑批器**同一台机器只允许一个**（`C:/Temp/ecclaw-verify/gui-runner.lock`，并发会互杀 REAL 实例 → 整族假红）。
- 跑批前必查 **8897 / 8898 fixture 在监听**（缺 mock → 大面积假红）；**不要杀这两个进程**。
- 沙箱实例用 `launchSandboxInstance`（虚拟桌面，不抢前台；铁律 15）；GUI 断言走 CDP，**不要用 computer-use**（Electron 截屏全黑）。
- 断言写死位置/文案易过期 → **只改断言不回退产品**；新增断言**并入已有相关套件**，不新建套件文件。
- `git add` 逐个点名，**禁 `git add -A`**；禁 push / tag / stash / checkout / reset / clean；禁删文件。
- 文档写回走 `.NET ReadAllText/WriteAllText`（UTF-8 无 BOM）；README / task.md / docs / handoff / prompt = **LF**，
  `tools/suites/phase95-e2e.cjs` = **CRLF**。
- **桌面 `CreateSession` 只产出待审批卡**（`state=review`）→ 独立环会话建不出来时，**收尾环由上一环吸收**
  （本链 stage 4 即如此；上一条链 stage 6 同款）。

## 八、必读顺序（下一环 / 下一链）

1. `handoff-ecclaw-phase146-final-2026-11-27.md`（本文件）
2. `docs/relay/stage-4-closeout.md`（四阶段证据 + 台账收官 + 起链命令）
3. `docs/relay/stage-3-l1-diff.md` §四（**拖拽排序落地方案** —— 下一链 stage 1 的唯一真源）
4. `docs/plan-relay-next.md`（新链计划）
5. `prompt-ecclaw-phase148-next.md`（指针）
6. `docs/relay.json`（台账）+ `docs/AGENT-RELAY.md`（协议）

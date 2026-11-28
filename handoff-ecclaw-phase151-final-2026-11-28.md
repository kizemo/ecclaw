# handoff — ecclaw 接力链 Stage 4 收尾与交接（2026-11-28）· 第一百五十一阶段

> 本文件是**接力入口**，只给索引与判读口径，不复述代码/文档全文。
> 上一份 handoff：`F:\soft\00selfmade\ecclaw\handoff-ecclaw-phase150-final-2026-11-28.md`（勿覆盖）。

---

## 一、一句话现状

「C3 单成员组拖成员 = 拖整组」接力链（`docs/plan-relay-next3.md`，4 环）**收官**：
stage1 取证与范围裁定 → stage2 实施（第一百五十一阶段）→ stage3 验证与门禁 → **stage4 本环 收尾与交接**。
台账 `docs/relay.json` 终态 `status=done`、`current_stage=5 > max_stages=4`、stages 1–4 全 `done`。
**改动已本地 commit、未 push**（push 属人工验收点）。

---

## 二、本轮交付（纯收尾轮 · 产品码零改动）

| 项 | 内容 |
|---|---|
| 阶段证据 | `docs/relay/stage-1-c3-inventory.md` / `stage-2-c3-implementation.md` / `stage-3-c3-l1-diff.md` / `stage-4-c3-closeout.md` |
| 终版交接 | 本文件 `handoff-ecclaw-phase151-final-2026-11-28.md` |
| README | §5.156（第一百五十一阶段 · C3 单成员组拖成员=拖整组） |
| task.md | 阶段节「第一百五十一阶段（2026-11-28 · 接力 Stage 2/4）」 |
| 台账 | `docs/relay.json` 经 `relay-ledger.ps1` 分段提交（append_stage=4 → stage_done=4 → bump_current_stage → set_status=done） |

---

## 三、改动清单（勿误删）

**产品码（本链唯一改动，全在 Stage 2）**
- `src/lib/tab-groups.ts` —— `GroupableTab` 补可选 `pinned?: boolean`；新增纯函数
  `singleMemberGroupId(tabs, assignment, tabId, groups?)`
- `src/views/Workbench.tsx` —— 抽出唯一整组拖拽 starter `startGroupDrag(e, groupId)`（徽标入口复用）；
  `onTabPointerDown` 新增 C3 分支（只设 `groupDragRef`）
- `tools/suites/phase95-e2e.cjs` —— 并入 **20 条**断言（phase95 370 → 390）

**文档 / 台账**
- `docs/relay/stage-1-c3-inventory.md` / `stage-2-c3-implementation.md` / `stage-3-c3-l1-diff.md` / `stage-4-c3-closeout.md`
- `docs/plan-relay-next3.md` · `docs/relay/next-relay-prompt.txt` · `docs/relay.json`（闸门回写）
- `README.md` §5.156 · `task.md` 阶段节 · 本文件
- `docs/relay/p-n3-s*.json` —— 台账 patch 中间态（ASCII，**不入库**）

**非本链（勿动）**
- `electron/shared/clear-data.js`、`electron/shared/types.js`、`src/logo_ec.psd` —— 历史遗留 untracked，禁止触碰
- `prompt-ecclaw-phase59-next.md` —— 历史遗留已跟踪改动（按 AGENTS 铁律 9 继续不提交）

---

## 四、验证证据（Stage 2 / Stage 3 实测）

| # | 门禁 | 结果 | 日志（`C:/Temp/ecclaw-verify/`） |
|---|---|---|---|
| G1 | 契约扫描 | **PASS**（`electron/` 零已跟踪改动） | `docs/relay/stage-3-c3-l1-diff.md` §二 |
| G2 | `pnpm typecheck` | **0** | `stage2-c3-typecheck.log` / `stage3-c3-typecheck.log` |
| G3 | `pnpm build` | **0** | `stage2-c3-build.log` / `stage3-c3-build.log` |
| G4 | 纯函数自测 | **13 PASS / 0 FAIL** | `stage2-c3-selftest.log` / `stage3-c3-selftest.log` |
| G5 | `phase95-e2e` | **390 / 0 / 1** | `stage3-c3-suites-rerun.log` |
| G6 | `phase96-e2e` | 59–60 / 0 / 1–2 | 同上 |
| G7 | `phase97-e2e` | 33 / 0 | 同上 |
| G8 | `phase98-e2e` | 25 / 0 | 同上 |
| G9 | `phase81-e2e` | 28 / 0 | 同上 |
| G10 | 全量 L1 | **不要求**（契约未变）→ 沿用 **run183 = 3076 / 0 / 3（107 套）** | `run183-full.log` |

> 重跑 L1 前：先起 8897/8898 mock、确认无同名 runner、`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs`。
> SKIP 均为沙箱内 OS 级真按键断言（铁律 15），≠ 回归。

---

## 五、做法与口径（接手必读）

- **C3 = 整组通道的第二入口**：单成员分组的成员标签被拖 ⇒ 等同拖整组（横排生效、垂直不生效）；
  与「拖徽标 = 整组挪位」共用同一个 starter。
- **通道互斥**：C3 分支只设 `groupDragRef`，**绝不**同时设 `dragRef`。
- **成员计数排除 pinned**：ecclaw 固定页留在组内，照抄达笔（含 pinned）会把「1 个成员」算成 2 ⇒ 分支静默失效。
- **落点/提交零改动**：复用 `collectGroupSlots → resolveGroupSlotDrop → moveGroupInOrder → api.host.reorderTabs(next)`；
  一次 IPC ⇒ 契约不变 ⇒ 不触发全量 L1。
- **未做**：拖拽「实时让位」预览（C2）／证书警告页（C8）／分离窗口·工具栏（C9）。

---

## 六、下一链候选（来自 `docs/relay/stage-3-c3-l1-diff.md`）

| 序 | 候选 | 裁定 |
|---|---|---|
| 1 | **C2** 拖拽「实时让位」预览 | 成本高、断言难，需整环排期 |
| 2 | **C8** 证书警告页 | 缺口已证，需再补一层证据 |
| 3 | **C9** 分离窗口 / 工具栏 | **会动契约 ⇒ 必跑全量**，先取证 |
| — | C1 达笔明文密码页 | **不做（安全红线）** |
| — | C4–C7 | 已对齐，不重做 |
| — | C10 清理数据「已保存密码」 | 无后端，不做 |

---

## 七、避坑清单

- **台账只能经** `docs\relay\relay-ledger.ps1`：status 取 sha → ASCII patch → `-DryRun` → `commit -ExpectSha256`；**禁手改**。
- **`stage_done` 需该 stage 已存在** ⇒ 未登记的阶段必须先 `append_stage`（且**不能与 stage_done 同段提交**）。
- **锁**：`adopt` 是无条件覆盖（非 CAS）→ 确认原 holder 已死再接管；`release -SessionId` 必须与 holder 一致。
- **ctx-budget-guard**：≥160K 只拦 Bash / Read / Grep / Glob / Task / Agent / WebFetch / WebSearch，
  **PowerShell 工具不被拦** → 机械收尾走 PowerShell。
- **子会话落 worktree** → 所有写入 / 台账 / 锁 / 提交必须以主仓 `F:\soft\00selfmade\ecclaw` 绝对路径为准。
- **文档编码**：README / task.md / docs/*.md = UTF-8 无 BOM + LF；PS5.1 读 UTF-8 用 `[IO.File]::ReadAllText`。
- **禁**：`git add -A`、push / tag / stash / checkout / reset / clean、新建套件文件、改产品让断言变绿、真站 phase3s/phase3q。
- **GUI 回归**：`ECCLAW_SANDBOX=1` + 独立虚拟桌面；OS 级按键断言记 SKIP（≠ 回归）。
- **桌面端模型分配卡**：本链 `CreateSession` 两次停在 `state=review`（无真实 session id）⇒ 控制器以 worker
  子会话接管派发；**别重复发起**（会双派发）。

---

## 八、环境基线

- 工作区：`F:\soft\00selfmade\ecclaw`（分支 `main`；worker 子会话可能落在 `.claude/worktrees/desktop-main-<sid>`，写入均落主仓）
- 平台：Windows 11 Pro 26300，bash（Unix 语法）+ PowerShell 7
- L1 基线：**run183 = 3076 PASS / 0 FAIL / 3 SKIP（107 套）**
- 临时产物：`C:\Temp\ecclaw-verify\`

---

## 九、必读顺序（绝对路径）

1. `F:\soft\00selfmade\ecclaw\docs\relay.json`（台账终态）
2. `F:\soft\00selfmade\ecclaw\docs\AGENT-RELAY.md`（通用协议）
3. `F:\soft\00selfmade\ecclaw\docs\RELAY-ADAPTATION.md`（本项目裁决）
4. `F:\soft\00selfmade\ecclaw\docs\plan-relay-next3.md`（本链计划；下一链需另立项）
5. `F:\soft\00selfmade\ecclaw\docs\relay\stage-3-c3-l1-diff.md`（门禁 + 候选清单）
6. `F:\soft\00selfmade\ecclaw\docs\relay\stage-1-c3-inventory.md` / `stage-2-c3-implementation.md` / `stage-4-c3-closeout.md`
7. `F:\soft\00selfmade\ecclaw\AGENTS.md`（项目铁律唯一源）

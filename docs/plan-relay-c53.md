# 计划（C53 · 目标已确认见 §7）· 三红套件归因与归零 + 启动器修复端到端验证 + 门禁/L1 不退化

> **状态**：目标已确认（B33 见 §7）。运行时 = `cc-haha`；`MaxStages = 4`（取证归因 → 修复归零 → 门禁与 L1 → 收尾）。
> 编制依据：`handoff-ecclaw-relay-c52-stage3-recovery-2026-12-18.md`（C52 收官）· `docs/relay/stage-3-c52-inventory.md` + `docs/relay/stage-4-c52-inventory.md`（C52 链内产物）· `docs/relay/ledger-moved-2026-12-18-phase195c52chain.json`（C52 归档台账）。
> **链外已完成（2026-12-18 激活会话）**：① **启动器 `docs/relay/start-relay.ps1:874` 缺前导空格已修**（`+ $spawnCommandPrompt + '(the driver reads` → `+ ' (the driver reads`；改动 **1 行**）⇒ 起链 prompt 由修好的启动器渲染；`node tools/relay-wiring-check.cjs` 仍 **`action=ok checks=12`**。② C52 活台账已 **move 归档**（`docs/relay/ledger-moved-2026-12-18-phase195c52chain.json`）⇒ 起链位已腾空。③ C52 收官裁决 = **X6 维持 `blocked`**（不翻 done）。

## 0. 为什么有 C53（C52 留下的缺口）

- C52 判据 **X6 只「部分成立」**：三项等值 ✅（112 套 / 断言 3512 / SKIP 5），但「FAIL 只允许 provider 月度额度型红」❌ —— 26 条 FAIL 里 **15 条非额度型**，分布在 **3 个 C51 收尾轮还是绿的套件**：`phase3m-e2e`（6）· `phase3o-e2e`（8）· `phase3t-e2e`（1）⇒ **新增红套件** ⇒ 终态 `blocked`，不判绿。
- 这 3 个套件的**红点机制从未取证**（C52 只登记假设：phase3m 夹具自播种固定日期 + 界面按相对时间窗取数 ⇒ 今日落到窗口外；phase3o / phase3t 的红**连假设都没有**）。
- C52 另留一条**链外裁决项**：`docs/relay/start-relay.ps1:874` 缺前导空格 ⇒ **任何由启动器起链的 CLI 链，prompt 必渲染坏**。C52 的绿只来自**每环手工改 prompt**（C52 记为「wiring 绿 ≠ 启动器已修」）。C52 后继 prompt 是**上一环复制**出来的 ⇒ 坏字会**逐环遗传** ⇒ 该缺陷必须在**下一次起链前**修，不能留给链内。
- C52 已把 X6 的额度部分锁死在 `aliyun-maas/qwen3.8-max` 月度额度窗（**2026-12-27 00:00 +08:00** 重置）⇒ 本链**不重复消耗额度**去追 provider 红，只保证「**非额度型红 = 0**」。

## 1. C53 主目标

1. **Y1 · 启动器修复的端到端证明**：起链 prompt 由**已修的启动器**渲染 ⇒ 全链各环的 completionRule 标记完整（`' (the driver reads`）⇒ **零手改 prompt**（与 C52 的「每环手改」形成对照）⇒ wiring **每环** `action=ok checks=12`。
2. **Y2 · 三红套件逐条归因**：三个套件的每一条红断言都要有**可引的归因**（夹具日期 / 界面相对时间窗 / 断言脆弱 / 产品缺陷），并写成表（套件 · 断言 · 现象 · 归因 · 证据路径）。
3. **Y3 · 红点归零**：三个套件各自 **FAIL = 0**；**断言总数守恒 3512**（只许改夹具与断言文本，不许增删断言；真要增删必须逐条登记并改基线）。
4. **Y4 · 门禁四表不退化**：guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `action=ok checks=12`。
5. **Y5 · L1 三项等值 + 非额度红归零**：112 套 / 断言总数 3512 / SKIP 5；**非额度型红 = 0**（provider 月度额度型红允许存在，登记为链外待 12-27 复跑项）。
6. **Y6 · 写集与副作用纪律**：改动只落 §2.5 声明的写集 · 链内零 git 写 · 链树挂一次性 Windows 计划任务（**不随桌面会话退出**）。

## 2. 阶段划分（4 环）

| 环 | 任务 | 主要交付 |
|---|---|---|
| 1 | **取证归因**：三个套件逐条红点定位（单跑 + 断言文本 + 日志路径）· 写归因表 · 验证 Y1（起链 prompt 零手改） | `docs/relay/stage-1-c53-inventory.md` |
| 2 | **修复归零**：按归因表修夹具/断言（必要时最小产品码改动）· 三个套件单跑全绿 | `docs/relay/stage-2-c53-inventory.md` |
| 3 | **门禁四表 + 全量 L1**：guard / capture / ps-decode / wiring + 全量 L1 与起链快照对拍（三项等值 + 非额度红归零） | `docs/relay/stage-3-c53-inventory.md` |
| 4 | **收尾**：判据总表 · 台账三笔 patch（`append_stage` → `stage_session_id` → `stage_done`）· 开放项登记 · handoff | `docs/relay/stage-4-c53-inventory.md` |

### 2.5 写集（**本链唯一允许写的路径**）

- `tools/suites/phase3m-e2e.cjs` · `tools/suites/phase3o-e2e.cjs` · `tools/suites/phase3t-e2e.cjs`
- `tools/lib/p3m-fixture.cjs` · `tools/fixtures/p3m-fixture-meta.json`
- `docs/relay/start-relay.ps1`（**仅当**归因坐实为启动器/驱动缺陷）
- `electron/main/host-events.ts` 及其**直接依赖**（**仅当**归因坐实为产品缺陷；须最小改动 + 在归因表逐条登记）
- 链专属产物 `docs/relay/stage-N-c53-inventory.md` · 台账 patch `docs/relay/c53-*.json`

**禁写**：`src/` · `resources/` · `tools/run-gui-suites.cjs` · `electron/` 其余部分 · `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · 历史归档件 · 上游 `agentask-relay` 仓。

## 3. 红线

1. **不改上游 `agentask-relay` 仓**（零文件写、零 git 写）。
2. **链内零 git 写**；commit / push 属人工验收点。
3. **链上各环禁止提问**；遇新歧义写 `blocked` 停下等人。
4. **不删任何仓内文件**；产物一律用链专属名 `stage-N-c53-inventory.md`。
5. **不动历史归档件** `docs/relay/stage-{1,2,3,4}-inventory.md`、`stage-*-c50-inventory.md`、`stage-*-c51-inventory.md`、`stage-*-c52-inventory.md`（字节必须不变）。
6. **断言总数守恒 3512**：只改夹具与断言文本；真要增删断言必须逐条登记并同步改基线口径。
7. **不重复跑旧套件**：只有环 3 跑全量 L1；环 1/2 只跑目标三套件 + 门禁四表。
8. **链树必须挂一次性 Windows 计划任务**（**不得**从桌面会话的 background task 起 ⇒ 桌面退出会连坐整棵树，症状「driver 无 `SPAWN_EXIT`」）。
9. 链前遗留三件 untracked（`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交不删**。
10. **跑批前必须 `mains=0`**（无残留 electron 主进程），否则多实例假红。

## 4. 验收判据（起链前定稿 · 以 §7 目标句为准）

| # | 判据 | 判据式 | 取样点 | 环 |
|---|---|---|---|---|
| Y1 | **启动器修复端到端** | 起链 prompt 的 completionRule 含 `' (the driver reads` 完整标记；**全链 4 环零手改**（每环只改 stage/artifact/uuid 三类内容）；每环 wiring `action=ok checks=12` | 环 1（首环 prompt）+ 环 2–4（推进后逐环） | 1–4 |
| Y2 | **三红套件逐条归因** | `phase3m-e2e` / `phase3o-e2e` / `phase3t-e2e` 的**每一条**红断言都有可引归因（断言文本 + 现象 + 证据文件路径 + 归因类别） | 环 1 | 1 |
| Y3 | **红点归零 + 断言守恒** | 三套件单跑各自 **FAIL = 0**；全量 L1 **断言总数 = 3512**（与起链快照等值） | 环 2（单跑）+ 环 3（总数） | 2–3 |
| Y4 | **门禁四表** | guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `action=ok checks=12` | 环 3 | 3 |
| Y5 | **L1 三项等值 + 非额度红归零** | 112 套 / 断言总数 3512 / SKIP 5；**非额度型红 = 0**（provider 月度额度型红允许，须逐条附 429 文本） | 环 3 | 3 |
| Y6 | **写集纪律 + 零 git 写** | `git diff --numstat` 的改动路径**全部落在 §2.5 写集内**；链内零 commit/push；产物为纯新增 | 环 4 | 4 |
| Y7 | **收尾完备** | 台账三笔 patch 落地 + `current_stage=5` > `max_stages=4` + 四份产物齐 + 锁释放 + `blocked_on`/`notes` 如实登记 | 环 4 | 4 |

> **取样铁律**（`feedback_relay_verdict_sampling`）：链是嵌套的、逐层回卷 ⇒ 「链相关进程 0」「四阶段在飞全 `none`」必须在**整链收尾之后**取样；**链内 blocked ≠ 判据不成立**。
> **额度口径**（`feedback_relay_429_recover`）：provider 月度额度 2026-12-27 00:00 +08:00 重置 ⇒ 本链 Y5 取「三项等值 + 非额度型红 = 0」，并把「12-27 之后复跑全量 L1 才能翻字面判词」登记为链外人工项。
> **判绿取样点**：Y1 的「零手改」与 Y3/Y5 的红点归零都**只能在链内环里取**（链外复采只能取装置态，不能取断言结果）。

## 5. 起链前置（激活会话执行 · 2026-12-18 实测）

| 项 | 实测值 |
|---|---|
| 锁 | `LOCK_FREE`（`docs/relay/.relay.lock` 不存在） |
| 在飞 | `.spawn-inflight.json` 100 条 attempt **非终态 = 0** ⇒ 不卡新链同阶段 |
| 活台账 | `docs/relay.json` **不存在**（C52 已 move 归档 ⇒ `start-relay.ps1` 不会 exit 3） |
| 门禁基线 | wiring **`action=ok checks=12`**（启动器 874 修后仍绿） |
| model 四处同步 | `docs/relay/relay-runtime.json` 的 `spawn_command` = `-Model MiniMax-M3.1-Flash` = 当前会话模型 ✔ |
| L1 基线 | 112 套 / 断言总数 **3512** / SKIP 5；C52 期非额度红 = phase3m 6 · phase3o 8 · phase3t 1 |
| 起链拓扑 | **一次性 Windows 计划任务**（见 §5.4）—— C52 铁律 |

### 5.2 起链命令（**只有 exit 0 才继续**）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File "F:\soft\00selfmade\ecclaw\docs\relay\start-relay.ps1" -Target "<§7 确认后目标句>" -PlanDoc "docs/plan-relay-c53.md" -MaxStages 4
```

退出码：`0` 可起链 · `2` 工作区非法 · `3` 已有链在跑 / 台账耗尽或 blocked · `4` 锁拿不到。

### 5.3 起链后第一件事（激活会话 · 三处同改）

1. `docs/relay/next-relay-prompt.txt` 的 `RELAY_ARTIFACT=` 头 → `docs/relay/stage-1-c53-inventory.md`；
2. 同一文件里 completionRule 那句的 `RELAY_ARTIFACT=… to …` 两处 → 链专属名；
3. 换新 session uuid 三处同改：prompt 头 `RELAY_SESSION_ID=` · 台账 `next_session_id`（**走闸门**：先 `-DryRun` 再 `-Action commit -ExpectSha256`）· `docs/relay/c53-next-session.json`；
   并把台账 `ledger_docs` 指向本链产物名（该字段无替换键 ⇒ 先手改再取 sha 走闸门，否则 CAS 撞）。

### 5.4 起第一环（**必须脱离桌面会话**）

`.cmd` 包装 → `schtasks /create /sc once /st <soon> /tr C:\Temp\c53-spawn.cmd` → `/run` → **立刻** `/delete`（`/st` 会二次触发）⇒ 链树挂 Task Scheduler，桌面退出不受影响。
`schtasks` 的 `/tr` **不能写裸 exe 名**（PATH 受限 ⇒ `0x80070002`）⇒ 用 `.cmd` 包装最稳。

## 6. 与 C52 / C51 / C50 的关系

- **C50 = 修复链** · **C51 = 验收链** · **C52 = 跨链在飞态实证链** · **C53 = 红点归零修复链 + 启动器修复的端到端验证链**。
- C52 开放项在本链的归属：
  - ① 启动器 874 前导空格 ⇒ **已实施（链外，2026-12-18）**，本链只**验证效果**（Y1）。
  - ② 三个新增非额度红套件 ⇒ **本链核心**（Y2/Y3）。
  - ③ X6 额度窗（12-27）⇒ 本链不追 provider 红，只保证非额度红归零（Y5）。
  - ④ commit / push / 台账归档 ⇒ 人工验收点。
- **本链不改协议文**（`docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` 只读）。

## 7. 目标确认（B33）

- **时间**：2026-12-18（本项目会话内）。
- **用户裁决原文（逐字）**：

> 直接写 C53 计划文并起链

- **上一轮候选与本轮对应的确认**：激活会话在上一轮收官后给出的默认目标为「**X6 三红套件机制取证 + `start-relay.ps1` 修复落地 + 额度窗复跑**」，用户以「直接写 C53 计划文并起链」直接采纳 ⇒ **目标唯一、范围明确、验收判据可验证（Y1–Y7）** ⇒ 未额外开追问轮（按 CLAUDE.md §A.1「一轮确认」已在上一轮完成）。
- **裁决对 §4 表格的覆盖**：无。Y1–Y7 原义生效；**唯一口径替换** = Y5 由「字面 0 FAIL」改为「三项等值 + 非额度型红 = 0」（provider 月度额度所致，非降标）。
- **确认后目标句（逐字，用作 `-Target`）**：

> 坐实并消除 C52 遗留的三个新增非额度红套件（phase3m-e2e / phase3o-e2e / phase3t-e2e）：逐条归因（夹具日期、界面相对时间窗、断言脆弱或产品缺陷）并使三个套件各自 FAIL=0 且断言总数守恒 3512；验证启动器缺陷修复生效——起链 prompt 由修好的启动器渲染，全链各环 completionRule 标记完整且零手改，wiring 每环 action=ok checks=12；门禁四表（guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring checks=12）不退化；全量 L1 三项等值（112 套 / 断言总数 3512 / SKIP 5）且非额度型红为零（provider 月度额度型红允许，2026-12-27 00:00 +08:00 后复跑翻字面判词）；改动只落声明写集、链内零 git 写、链树挂一次性 Windows 计划任务不随桌面会话退出。

## 8. 产物名权威表（C53）

| 环 | 产物（**唯一允许写**） |
|---|---|
| 1 | `docs/relay/stage-1-c53-inventory.md` |
| 2 | `docs/relay/stage-2-c53-inventory.md` |
| 3 | `docs/relay/stage-3-c53-inventory.md` |
| 4 | `docs/relay/stage-4-c53-inventory.md` |

- `docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）与 `stage-*-c50/c51/c52-inventory.md` 是更早链条的已跟踪归档件 —— **一个字都不许碰**（红线 5）。
- 推进到下一环时，**以本表为准**；各环只改 prompt 里的 stage 号、产物名、session uuid 三类内容（Y1 的「零手改」即指此）。

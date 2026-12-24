# 计划（C52 · 目标已确认见 §7）· 跨链在飞态实证 + B2 端到端 + 门禁/L1 不退化

> **状态**：目标已确认（B33 见 §7）。运行时 = `cc-haha`；`MaxStages = 4`（跨链在飞态取证 → B2 端到端 → 门禁与 L1 → 收尾）。
> 编制依据：`handoff-ecclaw-relay-c51-closeout-2026-12-17.md`（C51 收官）· `docs/relay/stage-{1,2,3,4}-c51-inventory.md`（C51 链内产物）· `docs/relay/ledger-moved-2026-12-17-phase194c51chain.json`（C51 归档台账）。
> 链前已完成（链外，2026-12-17 本会话）：**C50 开放项①已实施**（启动器三分支 `$completionRule` 补 B2 自闭合句 · `0f315e1`）· **开放项②已实施**（`docs/AGENT-RELAY.md` §2 补新建阶段行三笔 patch 配方 · `01b521d`）· **四笔已 push**（`origin/main = 0f315e1`）。

## 0. 为什么有 C52（C51 留下的跨链开放项）

- C51 判据 **C1 只证明了「上一链已回卷」**：C50 四阶段 attempt 在 C51 起链前全 `finished`，即「在飞态下起新链」从未被验过。
- 装置侧已读码确认（`docs/relay/relay-lock.ps1:387-400` `Find-BlockingAttempt`）：在飞闸门是 **stage 作用域 + session 作用域**的**或**关系 —— 活 attempt 只挡**同 stage**或**同 session**，跨 session 的活 attempt 挡不住别链的首环 claim。**C52 要把这个推断变成实测证据**。
- C51 判据 **C7 仍红**：`aliyun-maas/qwen3.8-max` 月度额度 429（重置 2026-12-27 00:00 +08:00）⇒ 本链 L1 取「**三项等值**」口径（套件数 / 断言总数 / SKIP 数），10 红归因 provider 额度，**不虚报绿**。
- 本轮新增了一个**可端到端验证**的对象：开放项① 刚给启动器补了 B2 自闭合句 ⇒ C52 顺带验证「这句真进了 prompt、真被环遵守」。

## 1. C52 主目标

1. **X1 · 跨链在飞态的正面判据**：新链首环 claim **stage 1** 时，装置里存在**另一 session 的活 attempt**（占 stage 2，等价于「上一链仍在飞」）⇒ 首环 claim 仍须 **exit 0**、字样 `SPAWN_INFLIGHT_CLAIMED`、无 `stage_already_spawned` / `SPAWN_REFUSED`。
2. **X2 · 反面互证**：同一条活 attempt 对**它自己的 stage（stage 2）**必须被拒 ⇒ `inflight-check -Stage 2` 输出 `SPAWN_REFUSED reason=stage_already_spawned` 且 exit 5 ⇒ 证明闸门是 stage 作用域（不是「跨 session 一律放行」）。
3. **X3 · B2 端到端**：① 新增的 B2 句**逐字**出现在渲染后的 `docs/relay/next-relay-prompt.txt` 里；② 各环 attempt 记双 pid（`pid>0` 且 `driver_pid>0`）；③ 每环**在自己 link 仍存活时** `inflight-check` 已显示该 stage `none`（释放 ≠ 退出 ⇒ 有提前量）。
4. **门禁与基线不退化**：门禁四表绿 + L1 **三项等值**（`112 套 / 断言总数 3512 / SKIP 5`），FAIL 只能落在 provider 额度型红。
5. **零副作用**：零产品码改动 · 链内零 git 写 · **探针零残留**（链尾四阶段在飞全 `none`）。

## 2. 阶段划分（4 环）

| 环 | 任务 | 主要交付 |
|---|---|---|
| 1 | **跨链在飞态取证**：复核首环 claim 的 attempt id / 双 pid / claim 字样（X1）· 取 X2 反面样本 · **收尾前清探针**（否则环 2 的 stage-2 claim 会被自己的探针挡住）· 记 B2 句逐字入 prompt 的证据 | `docs/relay/stage-1-c52-inventory.md` |
| 2 | **B2 端到端**：本环 attempt 的双 pid 与「link 存活时已释放」时序表（X3）· 环 1 释放提前量复核 | `docs/relay/stage-2-c52-inventory.md` |
| 3 | **门禁四表 + L1 基线**：guard / capture / ps-decode / wiring + 全量 L1 与起链快照对拍（三项等值口径） | `docs/relay/stage-3-c52-inventory.md` |
| 4 | **收尾**：判据总表 · 台账三笔 patch 收尾 · 开放项登记 · handoff | `docs/relay/stage-4-c52-inventory.md` |

## 3. 红线

1. **不改上游 `agentask-relay` 仓**（零文件写、零 git 写）。
2. **链内零产品码改动**：`electron/` `src/` `tools/` `resources/` 一律不碰；`docs/relay/*.ps1` 与 `docs/AGENT-RELAY.md` 在本链**只读**（开放项①②已在链外落地并 commit，本链只验证效果，不改字节）。
3. **链内零 git 写**；commit / push 属人工验收点。
4. **链上各环禁止提问**；遇新歧义写 `blocked` 停下等人。
5. **不删任何仓内文件**；产物一律用链专属名 `stage-N-c52-inventory.md`。
6. **不动历史归档件** `docs/relay/stage-{1,2,3,4}-inventory.md` 与 `docs/relay/stage-*-c50-inventory.md`、`docs/relay/stage-*-c51-inventory.md`（字节必须不变）。
7. **探针纪律**：链前造的活 attempt 必须在**环 1 收尾前**闭合并复核（`inflight-check -Stage 2` → `none`），否则环 2 claim stage 2 会被自己的探针挡（exit 5）。
8. 链前遗留三件 untracked（`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交不删**。
9. **不重复跑旧套件**：只有环 3 跑全量 L1；其余环只跑门禁四表。

## 4. 验收判据（起链前定稿 · 以 §7 目标句为准）

| # | 判据 | 判据式 | 取样点 | 环 |
|---|---|---|---|---|
| X1 | **跨链在飞态 · 首环 claim 正面** | 链前探针（另一 session 的活 attempt，占 stage 2）存在时，首环 claim stage 1 成功：`SPAWN_INFLIGHT_CLAIMED` + exit 0；无 `stage_already_spawned` / `SPAWN_REFUSED` | 环 1（链内）+ 环 4 复核 | 1–2 |
| X2 | **同 stage 必拒（反面互证）** | `inflight-check -Stage 2` 输出 `SPAWN_REFUSED reason=stage_already_spawned` + exit 5 ⇒ 闸门是 stage 作用域 | 环 1 | 1 |
| X3a | **B2 句入 prompt** | 渲染后的 `docs/relay/next-relay-prompt.txt` 含 `inflight-record -SessionId` + `inflight-check -Stage` 的 B2 句（逐字可引） | 环 1 | 1 |
| X3b | **B2 端到端自闭合** | 每环 attempt `pid>0` 且 `driver_pid>0`；且在**自己 link 仍存活**时 `inflight-check -Stage N` 已为 `none`（有提前量） | 环 1–4（逐环点取样） | 1–4 |
| X4 | **探针零残留** | 环 1 收尾前探针闭合；链尾四阶段在飞全 `none` + 链相关进程 0（**整链回卷后取样**） | 环 1（清理）+ 链收尾后（复核） | 1–4 |
| X5 | **门禁四表** | guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `action=ok checks=12` | 环 3 | 3 |
| X6 | **L1 三项等值** | 112 套 / 断言总数 3512 / SKIP 5；FAIL 全部可归因 provider 月度额度（429，重置 2026-12-27 00:00 +08:00），**不得有非额度型红** | 环 3 | 3 |
| X7 | **零产品码改动 + 链内零 git 写** | `git diff --numstat` 的 tracked 改动全为**纯新增**（产物 md + 台账 patch + 计划文）；`electron/` `src/` `tools/` `resources/` 无改动；链内零 commit/push | 环 4 | 4 |

> **取样铁律**（`feedback_relay_verdict_sampling`）：sidecar 不随自己回合退出 ⇒ 链是嵌套的、逐层回卷（约 4.5 min）⇒ **X4 的链尾项必须在整链收尾之后再取样**；**链内 blocked ≠ 判据不成立**。
> **额度口径**（`feedback_relay_429_recover`）：`aliyun-maas/qwen3.8-max` 月度额度 2026-12-27 00:00 +08:00 重置 ⇒ 本链 X6 取「三项等值」而非字面 `3507 PASS / 0 FAIL`，并把「12-27 之后复跑全量 L1 才能翻字面判词」登记为链外人工项。

## 5. 起链前置（激活会话执行 · 已实测）

| 项 | 实测值（2026-12-17 · +08:00） |
|---|---|
| 锁 | `LOCK_FREE`（`docs/relay/.relay.lock`） |
| 在飞 | `relay-lock.ps1 -Action inflight-check -Stage 1/2/3/4` → 四次全 `SPAWN_INFLIGHT none` |
| 活台账 | `docs/relay.json` **不存在**（C51 已 move 归档 ⇒ `start-relay.ps1` 不会 exit 3） |
| 门禁基线 | guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `checks=12` |
| model 四处同步 | `docs/relay/relay-runtime.json` 的 `spawn_command` = `-Model MiniMax-M3.1-Flash` = 当前会话模型 ✔ |
| L1 基线 | 112 套 / 3507 PASS / 0 FAIL / 5 SKIP（断言总数 3512） |

### 5.1 跨链在飞态探针（链外建立 · 激活会话执行）

「上一链仍在飞」的装置态 = 一条**非终态**、**pid 仍活**的 attempt 记录（`docs/relay/.spawn-inflight.json`）。本链用**真 gate**建立它，不手改 JSON：

```
# 1) 起一个真活进程当探针的 runtime/driver（detached，链外活着）
$probe = Start-Process pwsh -ArgumentList '-NoProfile','-Command','Start-Sleep -Seconds 7200' -WindowStyle Hidden -PassThru
# 2) 用真 gate 在 stage 2 占位（另一个 session id）
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action inflight-claim -Stage 2 -SessionId <probe-session-uuid> -Runtime cc-haha -Model MiniMax-M3.1-Flash -OutputFile C:\Temp\c52-probe\probe.output
# 3) 把 pid 绑上去（真 driver 会做的同一件事）⇒ liveness=live
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action inflight-record -AttemptId <attempt-id> -ProcId <probe.pid> -DriverPid <probe.pid> -SessionId <probe-session-uuid>
```

**约束**：探针占 **stage 2**（不是 stage 1）⇒ 首环 claim stage 1 不受影响（X1），同时它自己挡 stage 2（X2 可取样）。**环 1 收尾前必须闭合**（红线 7）。

### 5.2 起链命令（**只有 exit 0 才继续**）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File "F:\soft\00selfmade\ecclaw\docs\relay\start-relay.ps1" -Target "<§7 确认后目标句>" -PlanDoc "docs/plan-relay-c52.md" -MaxStages 4
```

退出码：`0` 可起链 · `2` 工作区非法 · `3` 已有链在跑 / 台账耗尽或 blocked · `4` 锁拿不到。

### 5.3 起链后第一件事（激活会话 · 三处同改）

1. `docs/relay/next-relay-prompt.txt` 的 `RELAY_ARTIFACT=` 头 → `docs/relay/stage-1-c52-inventory.md`；
2. 同一文件里 completionRule 那句的 `RELAY_ARTIFACT=… to …` 两处 → 链专属名；
3. 换新 session uuid 三处同改：prompt 头 `RELAY_SESSION_ID=` · 台账 `next_session_id`（**走闸门**：先 `-DryRun` 再 `-Action commit -ExpectSha256`）· `docs/relay/c52-next-session.json`；
   并把台账 `ledger_docs` 指向本链产物名（该字段无替换键 ⇒ 先手改再取 sha 走闸门，否则 CAS 撞）。

## 6. 与 C51 / C50 的关系

- **C50 = 修复链**（B2 语义落地）· **C51 = 验收链**（零装置改动）· **C52 = 跨链在飞态验收链 + 开放项①②的端到端验证链**。
- C50/C51 开放项在本链的归属：
  - ① 启动器补 B2 句 ⇒ **已实施（链外 `0f315e1`）**，本链只验证效果（X3a/X3b），不再改字节。
  - ② 协议补三笔 patch 配方 ⇒ **已实施（链外 `01b521d`）**，本链环 4 收尾**照此配方执行**（`append_stage` → `stage_session_id` → `stage_done`）。
  - ③ phase3m 夹具日期炸弹 ⇒ 已处置（`e8feb44` / `ba4d0e9`）。
  - ④ 跨链形态复核 ⇒ 本链核心（X1/X2）。
  - ⑤ push ⇒ 已做（`origin/main = 0f315e1`）。
  - ⑥ 装置观察 F1/F2 ⇒ 登记不改。
- C51 的 C7（外部额度型红）⇒ 本链 X6 换口径，**不重复消耗额度去跑同一批红**。

## 7. 目标确认（B33）

- **时间**：2026-12-17（本项目会话内）。
- **用户裁决原文（逐字）**：

> 本轮候选（按优先级，等用户在本项目内明令再动）：起 C52（真·跨链 B2 实测）：必须在上一链仍活着时起新链（C51 只证明了「上一链已回卷」）；先写计划文 + B33 节，再 start-relay.ps1 -PlanDoc … -MaxStages 4（只有 exit 0 才继续）；起链后第一件事 = 改 prompt 产物名 + 换新 session uuid（三处同改）。push 两笔：e26cf37（C51 产物归档）+ 83a6a28（README/task.md）—— push 需人工明令。额度窗口复跑全量 L1（……重置）⇒ 期望 112/3507/0/5，才能翻 C7 判词。C50 开放项 1/2 裁决：① 启动器 CLI completion rule 补 B2 句（需写集豁免）；② 协议补两笔/三笔 patch 配方文案（只需放行）—— 方案在 docs/relay/stage-4-c51-inventory.md §6.1 / §6.2。

- **追问轮（方法裁决）**：用户对「C52 的『真·跨链 B2 实测』用哪种做法？」**实时答复**：「装置语义实证（真 gate + 真活 pid 探针 · 推荐）」⇒ 采用 §5.1 的探针法（真 gate + 真活 pid，等价于「上一链仍在飞」的装置态），**不做两条真链物理重叠**（理由：两条链共用 `docs/relay.json` 唯一台账真源，物理重叠会让上一链的收尾提交写进本链台账 ⇒ 直接污染本链；该风险登记为开放项，不在本链验证）。
- **确认轮经过**：**已执行一轮 ask_user 并获实时答复**（方法裁决如上；范围候选轮为超时默认选中，已如实记录）⇒ 目的唯一、验收判据可验证（X1–X7）、方法已定 ⇒ 按 CLAUDE.md §A.1 进第 2 步。
- **裁决对 §4 表格的覆盖**：无。§4 X1–X7 原义生效；**唯一口径替换** = X6 由字面「3507 PASS / 0 FAIL」改为「三项等值 + 非额度型红为零」（外部额度所致，非降标）。
- **确认后目标句（逐字，用作 `-Target`）**：

> 在「上一链仍有活 attempt 在飞」的装置态下实证跨链 claim：新链首环 claim stage 1 exit 0（字样 SPAWN_INFLIGHT_CLAIMED，无 stage_already_spawned），同时同 stage 的活 attempt 必被拒（exit 5 stage_already_spawned）以互证闸门为 stage 作用域；本链各环 attempt 记双 pid 且在自己 link 存活时即已释放 stage（B2 端到端，含新增 B2 句逐字入 prompt）；环 1 收尾前探针清零；门禁四表（guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring checks=12）与 L1 三项等值（112 套 / 断言总数 3512 / SKIP 5）不退化，FAIL 只允许是 provider 月度额度型红；本链零产品码改动、零 git 写、探针零残留。

## 8. 产物名权威表（C52）

| 环 | 产物（**唯一允许写**） |
|---|---|
| 1 | `docs/relay/stage-1-c52-inventory.md` |
| 2 | `docs/relay/stage-2-c52-inventory.md` |
| 3 | `docs/relay/stage-3-c52-inventory.md` |
| 4 | `docs/relay/stage-4-c52-inventory.md` |

- **`docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）与 `stage-*-c50-inventory.md`、`stage-*-c51-inventory.md` 是更早链条的已跟踪归档件 —— 一个字都不许碰**（红线 6）。启动器硬编码的默认 `RELAY_ARTIFACT` 指向无链号那份，激活会话已在起链后改成本表（`next-relay-prompt.txt` 的 `RELAY_ARTIFACT=` 头 + completionRule 的 from/to 两处），台账 `ledger_docs` 同步指向本表。
- 推进到下一环时，**以本表为准**（completionRule 那句「change RELAY_ARTIFACT=… to …」在推进时可能退化成恒等替换）。

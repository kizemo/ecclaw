# 计划（C51 · 目标已确认见 §7）· 跨链形态复核：C50 的 B2「回合结束即闭合」在跨链时是否成立

> **状态**：目标已确认（B33 见 §7，用户在本项目会话内明令）。运行时 = `cc-haha`；`MaxStages = 4`（探针取证 → 跨链复核 → 门禁与 L1 → 收尾）。
> 编制依据：`handoff-ecclaw-relay-c50-closeout-2026-12-17.md`（C50 收官）· `docs/relay/stage-{1,2,3,4}-c50-inventory.md`（链内产物）· `docs/relay/ledger-moved-2026-12-17-phase193c50chain.json`（C50 归档台账）。
> 链前已完成（链外，2026-12-17 收尾会话）：**phase3m 夹具日期炸弹已处置**（`e8feb44` / `ba4d0e9`，L1 回到 `112/3507/0/5`）· **C50 的四笔 commit 已 push**（`origin/main = ba4d0e9`）。

## 0. 为什么有 C51（C50 留下的跨链开放项）

- C50 链 = **修复链**，把「一环结束」变成可判定信号：模型侧自闭合（B2）—— 驱动收尾时闭合 attempt（`state=finished`）并释放 stage 占用。
- C50 的判据 **C2（下一环 claim exit 0）只在链内形态验过**（环 3 成功 claim `a-20261217-152625-b1f2b764`）。
- **跨链形态尚未验证**：C49 时代的真根因是「上一链的 attempt 在下一链起第一环之前仍占着 stage ⇒ `SPAWN_REFUSED reason=stage_already_spawned` exit 5」。B2 若真的在**回合结束**释放 stage，则**下一链首环应当能直接 claim**。
- C50 的实测旁证（跨链前置条件已成立）：`.spawn-inflight.json` 中 C50 四个阶段的 attempt（`st=1/2/3/4`）**全部 `state=finished`**，最后一条闭合于 `2026-12-17 16:15:03`（stage 1 的回卷收尾）⇒ C51 起链前**无 stage 占用**。
- ⇒ **C51 = 验收链**：不新增装置能力，只把「跨链 C2」这块拼图补上，并把 C50 留下的两条文案缺口（开放项 1/2）写成**可实施方案**（本链不改装置字节）。

## 1. C51 主目标

1. **跨链 C2 首次真链验证**：C51 首环（stage 1）的 `inflight-claim` **exit 0** ⇒ `SPAWN_INFLIGHT_CLAIMED`，且**不出现** `stage_already_spawned` / `SPAWN_REFUSED`。
2. **B2 语义在链内逐环复核**：每一环「回合结束即闭合」—— 本环 link 仍存活时，`inflight-check` 已显示该 stage 为 `none`（**释放 ≠ 退出**，C50 的提前量来源）。
3. **不动装置**：C50 开放项 1（启动器 CLI completion rule 未带 B2 自闭合句）与开放项 2（协议缺「新建阶段行分两笔 patch / `stage_session_id` 绑 session_id 需三笔」的配方文案）在本链**只出方案**，**不改 `docs/relay/*.ps1` 与 `docs/AGENT-RELAY.md` 的字节**。
4. **门禁与基线不退化**：门禁四表绿 + L1 与起链快照等值（`112 套 / 3507 PASS / 0 FAIL / 5 SKIP`，断言总数 3512）。

## 2. 阶段划分（4 环）

| 环 | 任务 | 主要交付 |
|---|---|---|
| 1 | **跨链探针取证**：读 C50 归档台账 + `.spawn-inflight.json`（四阶段 attempt 全 `finished`）· 记录本次首环 claim 的 attempt id / 双 pid / claim 时刻 · 确认无跨链残留 | `docs/relay/stage-1-c51-inventory.md` |
| 2 | **跨链 C2 复核**：本环 claim exit 0 链内复核 + B2 闭合时序（每环「link 存活时已释放」的时刻表）· 「释放 ≠ 退出」实测 | `docs/relay/stage-2-c51-inventory.md` |
| 3 | **门禁四表 + L1 基线**：guard / capture / ps-decode / wiring + 全量 L1 与起链快照对拍 | `docs/relay/stage-3-c51-inventory.md` |
| 4 | **收尾**：台账写回（两笔 patch 配方）· 判据总表 · C50 开放项 1/2 的**实施方案草案** · handoff | `docs/relay/stage-4-c51-inventory.md` |

## 3. 红线

1. **不改上游 `agentask-relay` 仓**（零文件写、零 git 写）。
2. **本链零装置字节改动**：`docs/relay/*.ps1` 与 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` **一个字节都不许碰**（本链是验收链；开放项 1/2 归下链实施）。
3. **链内零 git 写**；commit / push 属人工验收点。
4. **链上各环禁止提问**；遇新歧义写 `blocked` 停下等人。
5. **不删任何仓内文件**；产物一律用链专属名 `stage-N-c51-inventory.md`。
6. **不动历史归档件** `docs/relay/stage-{1,2,3,4}-inventory.md`（更早链条）与 `docs/relay/stage-*-c50-inventory.md`（字节必须不变）。
7. 链前遗留三件 untracked（`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交不删**。

## 4. 验收判据（起链前定稿 · 以 §7 目标句为准）

| # | 判据 | 判据式 | 取样点 | 环 |
|---|---|---|---|---|
| C1 | **跨链 claim exit 0** | 本链首环 claim 成功：`SPAWN_INFLIGHT_CLAIMED` 且 exit 0；无 `stage_already_spawned` / `SPAWN_REFUSED` | 环 1（链内）+ 链收尾后复核 | 1–2 |
| C2 | **跨链无残留** | 起链前实测：C50 四阶段 attempt 全 `state=finished`；本链 claim 未触发 `stage_already_spawned_stale` | 环 1 | 1 |
| C3 | **attempt 记双 pid** | 本链每阶段 attempt `pid>0` 且 `driver_pid>0`，指向活进程 | 环内 | 2 |
| C4 | **回合结束即闭合（B2）** | 每阶段在**自己 link 仍存活时** `inflight-check` 已显示该 stage `none` | 环内（时刻表） | 2 |
| C5 | **链尾无残留** | 整链收尾后四阶段在飞全 `none` + 链相关进程 0 | 链收尾后（**回卷完之后**取样） | 4 |
| C6 | **门禁四表** | guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `action=ok checks=12` | 环 3 | 3 |
| C7 | **L1 与起链快照等值** | 112 套 / 3507 PASS / 0 FAIL / 5 SKIP（断言总数 3512） | 环 3 | 3 |
| C8 | **零装置改动 + 链内零 git 写** | `docs/relay/*.ps1` 与协议文件字节不变；tracked 改动全为**纯新增**（产物 md + 台账 + 计划文） | 环 4 | 4 |

> **取样铁律**（`feedback_relay_verdict_sampling`）：sidecar 不随自己回合退出 ⇒ 链是嵌套的、逐层回卷（约 4.5 min）⇒ **C5 必须在整链收尾之后再取样**；**链内 blocked ≠ 判据不成立**。

## 5. 起链前置（激活会话执行 · 已实测）

| 项 | 实测值（2026-12-17 18:1x +08:00） |
|---|---|
| 锁 | `LOCK_FREE`（`docs/relay/.relay.lock`） |
| 在飞 | `.spawn-inflight.json` 中 C50 的 `st=1/2/3/4` 四条 attempt 全 `state=finished`（末条闭合 16:15:03） |
| 活台账 | `docs/relay.json` **不存在**（C50 已 move 归档 ⇒ `start-relay.ps1` 不会 exit 3） |
| 门禁基线 | wiring `checks=12` · capture 237/0 · ps-decode 35/0（guard 自测 46/46） |
| model 四处同步 | `docs/relay/relay-runtime.json` 的 `spawn_command` = `-Model MiniMax-M3.1-Flash` = 当前会话模型 ✔ |
| L1 基线 | 112 套 / 3507 PASS / 0 FAIL / 5 SKIP（断言总数 3512） |

起链命令（**只有 exit 0 才继续**）：

```
pwsh -NoProfile -ExecutionPolicy Bypass -File "F:\soft\00selfmade\ecclaw\docs\relay\start-relay.ps1" -Target "<§7 确认后目标句>" -PlanDoc "docs/plan-relay-c51.md" -MaxStages 4
```

退出码：`0` 可起链 · `2` 工作区非法 · `3` 已有链在跑 / 台账耗尽或 blocked · `4` 锁拿不到。

## 6. 与 C50 的关系

- **C50 = 修复链**（装置/语义可改）· **C51 = 验收链**（零装置改动），基线 = C50 的 B2 自闭合（已落地，见 `docs/AGENT-RELAY.md` §15 · `docs/RELAY-ADAPTATION.md` §14）。
- C50 开放项在本链的归属：
  - ① 启动器 CLI completion rule 未带 B2 句 ⇒ **本链只出方案**（环 4），实施归下链（改装置需另起修复链）。
  - ② 协议缺「新建阶段行两笔 patch / `stage_session_id` 三笔」配方文案 ⇒ **本链只出方案**（环 4）；链内实际按现有配方执行即可（环 4 收尾会用两笔）。
  - ③ phase3m 夹具日期炸弹 ⇒ **已处置**（链外，`e8feb44` / `ba4d0e9`）。
  - ④ 跨链形态复核 ⇒ **本链核心**（C1/C2/C4）。
  - ⑤ push ⇒ **已做**（`origin/main = ba4d0e9`，四笔已推）。
  - ⑥ 装置观察（`relay-spawn.ps1` 输出文件头写 `$Stage` 而非 `$resolvedStage`）⇒ **登记不改**。

## 7. 目标确认（B33）

- **时间**：2026-12-17 18:14 +08:00（激活会话 = 本项目内人工指令）。
- **用户指令原文（逐字）**：

> 本轮候选：① 起 C51 链（先定稿目标句并写进计划文档的 B33 节，再跑 start-relay.ps1 -PlanDoc … -MaxStages 4，只有 exit 0 才继续；起链后第一件事 = 改 prompt 产物名 stage-N-c51-inventory.md + 换新 session uuid）；② 处置 phase3m 夹具日期炸弹；③ 把 8c0d9f3 push 到 origin/main。
> 变化：活台账已归档 ⇒ start-relay 不再 exit 3；C50 的 B2 自闭合已落地（跨链形态待 C51 首环复核 claim 是否 exit 0）。
> 禁止：禁 git add -A/.；禁改上游 agentask-relay 仓；禁动 docs/relay/stage-{1,2,3,4}-inventory.md；禁删用户文件；起链须用户在本项目内明令。

- **确认轮经过**：**无需 ask_user** —— 目的唯一（跨链 C2 复核）、验收判据可验证（C1–C8）、范围无多解（§3 红线已把「改装置」排除在外）⇒ 目标明确，按 CLAUDE.md §A.1 直接进第 2 步。
- **裁决对 §4 表格的覆盖**：无。§4 C1–C8 原义生效。
- **确认后目标句（逐字，用作 `-Target`）**：

> 复核 C50 的 B2「回合结束即闭合」在跨链形态下成立：起链前 C50 四阶段在飞全 none、C51 首环 claim exit 0（`SPAWN_INFLIGHT_CLAIMED`，无 stage_already_spawned），各环 attempt 记双 pid 且在自己 link 存活时即已释放 stage；链收尾后四阶段在飞全 none、链进程 0；门禁四表（guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring checks=12）与 L1 基线（112 套 / 3507 PASS / 0 FAIL / 5 SKIP，断言总数 3512 与起链快照等值）不退化；本链零装置字节改动、零 git 写，C50 开放项 1/2 只出方案不改装置。

## 8. 产物名权威表（C51）

| 环 | 产物（**唯一允许写**） |
|---|---|
| 1 | `docs/relay/stage-1-c51-inventory.md` |
| 2 | `docs/relay/stage-2-c51-inventory.md` |
| 3 | `docs/relay/stage-3-c51-inventory.md` |
| 4 | `docs/relay/stage-4-c51-inventory.md` |

- **`docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）是更早链条的已跟踪归档件 —— 一个字都不许碰**（红线 6）。启动器硬编码的默认 `RELAY_ARTIFACT` 指向它，激活会话已在起链后改成本表（`next-relay-prompt.txt` 的 `RELAY_ARTIFACT=` 头 + completionRule 的 from/to 两处），台账 `ledger_docs` 同步指向本表。
- 推进到下一环时，**以本表为准**（completionRule 那句「change RELAY_ARTIFACT=… to …」在推进时可能退化成恒等替换）。

# 计划（草案 · 待 B33 目标确认 · C50）· 起环装置的「回合结束」信号与 attempt 即时闭合

> **草案状态**：本文由 2026-12-17 C49 收尾会话起草，**尚未起链**。起链是人的动作（CLAUDE.md §A.1：须用户在本项目会话内明确下令 + 启动器 exit 0 + 拿到锁）。
> 运行时 = `cc-haha`；建议 `MaxStages = 4`（探针 → 实现 → 真链验收 → 收尾）。
> 编制依据：`handoff-ecclaw-relay-c49-verdict-2026-12-17.md`（C49 终判）+ `docs/relay/stage-3-c49-inventory.md`。

## 0. 为什么有 C50（C49 终判给出的真根因）

- C49 环 3 判 A5/A6/A7 **FAIL**；人工在**链完全收尾之后**复测，三条判据**实际全部成立** ⇒ 环 3 是**取样过早**，不是装置缺陷。
- **真根因（比环 3 记的深一层）**：cc-haha 的 sidecar cli 在**自己这一环的回合结束时不会退出**——它在等自己 spawn 出去的下一环 supervisor 收工 ⇒ 链是**嵌套**的，只能**从最后一环往前逐层回卷**。
  - C49 实测回卷时刻：stage3 attempt `finished` @00:21:33 → stage2 @00:23:10 → stage1 @00:24:35（全程约 3 分钟）。
- 由此派生两个后果：
  1. **验收判据只能在「链收尾」取样**，环内量不到 attempt 闭合（这条已写进 C49 避坑条）；
  2. 上一链的 attempt 在**下一链起第一环之前**仍占着 stage ⇒ `SPAWN_REFUSED reason=stage_already_spawned` exit 5。
- **C49 的装置修复本身没坏**（`8c88bc7` · `2facba9`：进程退出即收工 + attempt 写 pid 与死证据分支）——link3 正常退出（`SPAWN_EXIT code=0`）并闭合了自己的 attempt，证明「进程退出即收工」这条路径在工作。缺的是**回合结束信号**。

## 1. C50 主目标（草案）

让「一环结束」有**可判定的信号**，不再只能靠 sidecar 进程退出：

1. 驱动（`docs/relay/relay-spawn.ps1`）在**回合结束**时闭合 attempt（`state=finished`）并释放 stage 占用；
2. 因此下一链第一环的 `inflight-claim` 能 **exit 0**（不必等整条链回卷完）；
3. **不回退** C49 已验证的三条：attempt 记 `pid` 与 `driver_pid` · 死证据自动接管 · 链内零 git 写。

## 2. 候选设计（环 1 逐条探针取证 → 环 2 选型实现）

现状事实（已核字节）：

- 驱动的收工判据**只有一条**：子进程 EOF + `WaitForExit` 后返回（`docs/relay/relay-spawn.ps1:227-270` 的 `Invoke-CapturedProcess`）；此后才有机会闭合 attempt。
- prompt 的 completion rule（CLI 运行时分支，`docs/relay/start-relay.ps1:874`）**没有任何「回合结束」标记**——link 做完产物/台账/prompt 就去起下一环，driver 无从得知「这一环的活干完了」。

| 方案 | 机制 | 代价 / 风险 |
|---|---|---|
| **A · stdout 哨兵行** | completion rule 末尾要求 link 在**起下一环之前**打印唯一标记（如 `RELAY_TURN_END stage=N session=<uuid>`）；驱动在字节流里扫到该行即闭合 attempt | 依赖模型多打一行；标记必须唯一且不被 prompt 内容伪造（可用随机 nonce） |
| **B · 哨兵文件** | link 起下一环前写 `docs/relay/.turn-end/<session>.json`；驱动轮询该文件 | 落盘件需清理与失效判据；多一次 IO |
| **C · 驱动外带起环** | 协议级改动：由驱动（而非 link）负责起下一环 | 改动面最大，链语义变化多，本轮不建议 |

选型判据（环 1 逐条打分）：① 是否需要模型额外行为 · ② 与 CLI 运行时 stdout 语义是否冲突 · ③ 断链/被 kill 时会不会**误闭合**（必须 fail-closed）· ④ 改动是否局限在 ecclaw 侧（见红线 1）。

## 3. 红线

1. **不改上游 `agentask-relay` 仓**（零文件写、零 git 写）。ecclaw 侧装置改动的同步方式由人工裁决（比照 C44：「整件复制上游 device/ 五件」，**禁** `install-relay.ps1 -Force`）。
2. 链内**零 git 写**；commit / push 属人工验收点。
3. 链上各环**禁止提问**；遇新歧义写 `blocked` 停下等人。
4. **不删任何仓内文件**；产物一律用链专属名 `stage-N-c50-inventory.md`。
5. **不动历史归档件** `docs/relay/stage-{1,2,3,4}-inventory.md`（字节必须不变）。
6. 不回退 C49 的两笔装置修复（`8c88bc7` · `2facba9`）。

## 4. 验收判据（草案 · 起链前定稿）

| # | 判据 | 判据式 | 取样点 | 环 |
|---|---|---|---|---|
| C1 | attempt 在**回合结束**时闭合 | 该阶段 attempt `state=finished` 且 `ended_at` 已落盘 | **环内**（本链就是要证它） | 2 |
| C2 | 下一环 claim exit 0 | `SPAWN_INFLIGHT_CLAIMED` 且 exit 0 | 环内 | 2 |
| C3 | attempt 仍记双 pid | `pid>0` 且 `driver_pid>0`，且指向活进程 | 环内 | 2 |
| C4 | 死证据分支未回退 | 双 pid 皆亡 ⇒ 判 stale + 可 `inflight-clear` | 环内 | 2 |
| C5 | 链尾无残留 | 链收官后四阶段在飞全 `none`、链进程 0 | 链收尾 | 3 |
| C6 | 门禁四表一致 | guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `checks=12` | 环 3 | 3 |
| C7 | L1 基线不变 | 112 套 / 3507 PASS / 0 FAIL / 5 SKIP（C48 基线） | 环 3 | 3 |
| C8 | 链内零 git 写 | `git status` 相对起链快照无新增 tracked 改动 | 环 4 | 4 |

## 5. 起链前置（激活会话执行）

1. **目标确认（B33）**：确认后目标句逐字写入本文件「目标确认」节，再以它作 `-Target`；不明确 ⇒ 只走**一轮** `ask_user`。
2. **model 四处同步**：`docs/relay/relay-runtime.json` 的 `spawn_command` + 起链命令 + prompt 头 + 台账 session id（当前 provider = MiniMax / `MiniMax-M3.1-Flash`）。
3. **槽位**：`docs/relay.json` 必须是**已归档**状态（C49 台账已 move 到 `docs/relay/ledger-moved-2026-12-17-phase192c49chain.json`）⇒ `start-relay.ps1` 不会 exit 3。
4. **锁 / 在飞**：`relay-lock.ps1 -Action status` 期望 `LOCK_FREE`；`-Action inflight-check` 期望四阶段全 `none`。
5. 起链命令：

```
pwsh -NoProfile -ExecutionPolicy Bypass -File "F:\soft\00selfmade\ecclaw\docs\relay\start-relay.ps1" -Target "<确认后目标句>" -PlanDoc "docs/plan-relay-c50.md" -MaxStages 4
```

退出码：`0` 可起链 · `2` 工作区非法 · `3` 已有链在跑 / 台账耗尽或 blocked · `4` 锁拿不到。**只有 0 才继续**。

## 6. 与 C49 的关系

- C49 = **验收链**（红线禁改装置字节）⇒ 它的 blocked 是**装置能力边界**的诚实登记，不是链失败。
- C50 = **修复链**（装置可改），基线 = C49 的两笔修复（`8c88bc7` · `2facba9`）。
- C49 遗留开放项：① A9 全量 L1 已由 C49 收尾会话补跑（证据见 `docs/relay/l1-c49-a9-evidence.md`，如已落盘）；② C49 的 verdict 文档 `handoff-ecclaw-relay-c49-verdict-2026-12-17.md`（gitignored）不在仓内 ⇒ 以本文件 §0 与 `docs/relay/stage-3-c49-inventory.md` 为仓内权威。

## 7. 目标确认（B33）

- **时间**：2026-12-17 15:05:02 +08:00（激活会话 = 本项目内人工指令「C50起链」）。
- **用户指令原文**：`C50起链`。
- **确认轮经过**：就**唯一**一处与现状有冲突的点（C7 的 L1 基线口径）走**一轮** `ask_user`；该轮**超时自动选中**、**非用户直答** ⇒ 按**保守侧**执行（选「与起链快照等值」），并在此如实登记。
- **用户裁决原文（超时自动选中，非直答）**：问题 =「C50 判据 C7（L1 基线）怎么定？计划文写的是 C48 基线 112/3507/0/5，但 A9 实测已是 112/3484/23/5（红套件 phase3m = 夹具日期炸弹，非产品回归）。」 ⇒ 选中 = **「改为与起链快照等值」**（其余两选项：并入 phase3m 修复 / 保持 3507/0/5 原样，均未采纳）。
- **裁决对 §4 表格的覆盖**：**§4 表格 C7 行（`112 套 / 3507 PASS / 0 FAIL / 5 SKIP`）作废**，以本节为准 —— C7 = 「断言总数与起链快照**等值**（**3512**）且**无新增红套件**；唯一红套件 `phase3m-e2e.cjs`（23 条）登记为**链外既有红**（夹具日期炸弹，非产品回归），其处置**不在 C50 实施**，留作链外开放项」。C1–C6、C8 维持 §4 原义不变。
- **确认后目标句（逐字，用作 `-Target`）**：

> 让「一环结束」有可判定的信号：驱动在回合结束时闭合 attempt（`state=finished`）并释放 stage 占用，使下一链第一环 `inflight-claim` 能 exit 0；候选 A/B/C 由环 1 探针取证后选型、环 2 实施；不回退 C49 已验证的三条（attempt 记 `pid` 与 `driver_pid`、死证据自动接管、链内零 git 写）；C7 判据改为「与起链快照等值」（断言总数 3512 等值、无新增红套件，唯一红套件 phase3m 记为链外既有红）。

- **起链前置实测（2026-12-17 15:05）**：`relay-lock.ps1 -Action status` ⇒ `LOCK_FREE` · `inflight-check` stage 1–4 ⇒ 全 `SPAWN_INFLIGHT none` · 活台账 `docs/relay.json` **不存在**（C49 已归档 ⇒ 不会 exit 3）· `docs/relay/relay-runtime.json` 的 `spawn_command` = `-Model MiniMax-M3.1-Flash`（四处同步本处已对）。

## 8. 产物名权威表（C50）

| 环 | 产物（**唯一允许写**） |
|---|---|
| 1 | `docs/relay/stage-1-c50-inventory.md` |
| 2 | `docs/relay/stage-2-c50-inventory.md` |
| 3 | `docs/relay/stage-3-c50-inventory.md` |
| 4 | `docs/relay/stage-4-c50-inventory.md` |

- **`docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）是更早链条的已跟踪归档件 —— 一个字都不许碰**（红线 5）。启动器硬编码的默认 `RELAY_ARTIFACT` 指向它，激活会话已在起链后改成本表（`next-relay-prompt.txt` 的 `RELAY_ARTIFACT=` 头 + completionRule 的 from/to 两处），台账 `ledger_docs` 同步指向本表。
- 推进到下一环时，**以本表为准**（completionRule 那句「change RELAY_ARTIFACT=… to …」在推进时可能退化成恒等替换）。



# 阶段 2 产物（C51 链）· 跨链 C2 复核 + B2 闭合时序

- 链：`relay-chain-20261217-181454` · 环：`relay-02of04` · stage id = 2 · session `1ffa368a-b65c-449d-bea2-feacc7c37144`
- 唯一写集：`docs/relay/stage-2-c51-inventory.md`（本文件）+ 台账走 `docs/relay/relay-ledger.ps1` 闸门 + `docs/relay/next-relay-prompt.txt`（链内传播件）+ 闸门 patch 文件（`docs/relay/c51-stage2-*.json`）。**零装置字节改动、零 git 写、零产品码改动**。
- 计划源：`docs/plan-relay-c51.md` §2（环 2 = 跨链 C2 复核 + B2 闭合时序）· §4 判据 C1/C3/C4（环 2 取样），C5（环 4 整链收尾后取样）。
- 取样铁律（`feedback_relay_verdict_sampling`）：链是嵌套的、逐层回卷 ⇒ **C5 必须在整链收尾之后再取样**；链内 `blocked` ≠ 判据不成立。

## 0. 台账前置校验（起手第一件事）

`docs/relay.json` 实读 + 闸门 `status` 输出（2026-12-17 18:2x +08:00）：

| 项 | 要求 | 实测 | 结论 |
|---|---|---|---|
| `status` | `running` | `running` | ✔ |
| `current_stage` | = 本环 stage（2） | `2` | ✔ |
| `current_stage` vs `max_stages` | 不得超过 | `2 ≤ 4` | ✔ |
| 台账 sha256（闸门回读） | — | `E75EA4294F2D15A01ED9BB8DBACA261E9FDB7484034B0F3E5FCDA90D2E9A8691` | ✔ |
| `stages` | — | 1 行（id=1 · done）⇒ 本环需先 `append_stage` 建 id=2 行 | 记录（§7 三笔配方） |
| 链锁 `.relay.lock` | holder = 本环 | `holder=1ffa368a-…`（18:27:22 renew 成功，`LOCK_RENEWED`） | ✔ 本环独占 |

## 1. 本环 claim 取证（C1 链内复核 · C3）

`.spawn-inflight.json` 本环 attempt：

| 字段 | 值 |
|---|---|
| `attempt_id` | `a-20261217-182347-4796ff0b` |
| `stage` | **2**（= 本环；输出文件头仍写 `stage=0` ⇒ 开放项 ⑥ 复现，见 §5.4） |
| `session_id` | `1ffa368a-b65c-449d-bea2-feacc7c37144`（= 本环 `RELAY_SESSION_ID`） |
| `started_at` | **2026-12-17T18:23:47.8485962+08:00**（claim 时刻） |
| `pid` / `driver_pid` | **141324** / **582580** |
| `state` | `starting`（本环回合未结束 ⇒ 尚未闭合，符合 B2 定义） |
| `runtime` / `model` | `cc-haha` / `MiniMax-M3.1-Flash`（与 `docs/relay/relay-runtime.json` 的 `spawn_command` 一致） |

**双 pid 存活实测**（`Get-Process`，18:26 前后）：

| pid | 进程名 | 启动时刻 | 结论 |
|---|---|---|---|
| 141324 | `claude-sidecar-x86_64-pc-windows-msvc` | 2026/12/17 18:23:49 | 活 ✔（本环 sidecar） |
| 582580 | `pwsh` | 2026/12/17 18:23:46 | 活 ✔（起本环的驱动） |

⇒ **C3 对 stage 2 成立**：两个 pid 均 > 0 且指向活进程。

**C1 链内复核（沿用环 1 固化的结构性口径）**：claim 走成功路径 ⇒ exit 0。依据不变（`docs/relay/relay-lock.ps1` 的 claim 分支：拒绝分支 815–823 行只追加 `claimLines` 并 `exit`，**从不写 attempt 记录**；attempt 记录只在 `claimCode=0` 时追加，825–844 行）。本环 stage 2 上存在由**本环 session** 建立、`started_at=18:23:47.848` 的 attempt ⇒ claim 成功；sidecar 141324 实际在跑 ⇒ 不可能发生过 `stage_already_spawned` 拒绝；18:2x 窗口内**无** `SPAWN_INFLIGHT_AUTO_CLEARED` 产生的 `cleared` 条目（stage 1/2 全部 attempt 已逐条列出，最近的 `cleared` 是 00:26 的旧探针 `a-…8da238cb`）⇒ **本环 claim 未走抢占死证据路径**。

输出文件（`docs/relay/relay-spawn-output/1ffa368a-….txt`）实测只有两行 header，无 FAIL 行：

```
SPAWN_INFLIGHT attempt=a-20261217-182347-4796ff0b stage=0 sid=1ffa368a-… runtime=cc-haha started_at=2026-12-17T18:23:49.6718804+08:00
SPAWN_COMMAND …claude-sidecar-x86_64-pc-windows-msvc.exe cli --app-root … --session-id 1ffa368a-… --model MiniMax-M3.1-Flash …
```

⇒ 字面 `SPAWN_INFLIGHT_CLAIMED` 仍不可取（`relay-spawn.ps1:588` 的 `Say()`= `Write-Host` 不落盘），沿用环 1 §3.1 的结构性口径。

## 2. C4 核心：B2「回合结束即闭合」闭合时序表（本链首次直接实测）

**取样法**：B2 是否成立，只能在**时间点**上看 `inflight-check` 的输出 + 该时刻的 pid 存活性（理由见 §4.1：`ended_at` 会被驱动覆盖、`ended_by` 不可区分来源）。stage 1 自身的回合里已经完成了这一取样，本环只做链内复核与登记。

### 2.1 stage 1 闭合时序（`91e371dc` / attempt `a-20261217-181731-5335096c`）

| 时刻 | 事件 | 证据 |
|---|---|---|
| 18:17:30 | 驱动 `pwsh` 873028 起 | 进程表 |
| **18:17:31.528** | claim stage 1 ⇒ attempt 记录生成（`state=starting`） | `.spawn-inflight.json` |
| 18:17:33 | sidecar 882916 起 | 进程表 |
| 18:21:37 | stage 1 台账 `stage_done=1` 落盘 | `relay.json` `updated_at` |
| **18:23:47.849** | **stage 2 claim**（交棒发生在闭合之**前** ⇒ 顺序偏差，见 §4.3） | `.spawn-inflight.json` |
| **18:24:50.74** | **模型侧 B2 自闭合**：`SPAWN_INFLIGHT_RECORDED attempt=a-20261217-181731-5335096c stage=1 state=finished pid=882916` | stage 1 transcript `tool_result`（命令 `relay-lock.ps1 -Action inflight-record -SessionId 91e371dc-… -State finished`） |
| 18:24:53–18:24:56 | stage 1 自查：该 attempt `state=finished / ended_at=18:24:50 / ended_by=91e371dc` | stage 1 transcript |
| **18:25:04–18:25:05** | **pid 882916（sidecar）+ 873028（驱动）仍在跑** ⇒ `inflight-check -Stage 1` 返回 **`SPAWN_INFLIGHT none stage=1`（exit 0）** | stage 1 transcript（两条 tool_result 逐字） |
| 18:25:30 | stage 1 回合结束（`end_turn`） | 驱动输出文件内的 result JSON |
| 18:25:31.34 | sidecar 退出（`SPAWN_EXIT code=0`） | 驱动输出文件末行 |
| 18:25:31.96 | 驱动 `Close-Attempt` 二次闭合 ⇒ `ended_at` 被覆盖成回卷时刻 | `.spawn-inflight.json` 当前值 |

### 2.2 C4 判定（stage 1）

判据式：**该阶段在自己 link 仍存活时，`inflight-check` 已显示该 stage 为 `none`**。

- 释放时刻 = **18:24:50.74**（模型侧自闭合）；
- link 存活到 **18:25:31.34**（sidecar 退出）⇒ **释放早于退出 ≈ 40.6 秒**；
- 释放后 14 秒的取样（18:25:05）显示 `none`，而当时 **两个 pid 都在跑**。

⇒ **C4 对 stage 1 判绿：「释放 ≠ 退出」在链内首次被直接实测到**（此前 C50 只有回卷时刻的证据）。

### 2.3 本环（stage 2）取样点

- **18:27:31**（本环回合进行中）：`inflight-check -Stage 1` ⇒ **`SPAWN_INFLIGHT none stage=1`** ⇒ 上一环的 stage 占用确实已释放，且此时上一环的 attempt 记录为 `finished`（`ended_at 18:25:31.96`）。
- **stage 2 自身的 C4 取样点 = 环 3 开工时**：本环将在**交棒之前**执行自己的 B2 自闭合（§7 第 4 步），并留下 `ended_at` + `ended_by`；环 3 应在**本环 sidecar/驱动仍存活**时跑 `inflight-check -Stage 2` 复核 `none`。

## 3. 链内逐环 attempt 台账（环 2 汇总，供环 3/4 沿用）

| stage | attempt_id | sid | pid / driver_pid | 双 pid 活 | claim 时刻 | 模型侧自闭合 | 记录上的 ended_at |
|---|---|---|---|---|---|---|---|
| 1 | `a-20261217-181731-5335096c` | `91e371dc` | 882916 / 873028 | ✔（18:26 实测；18:25:04 亦活） | 18:17:31.528 | **✔ 18:24:50.74** | 18:25:31.96（驱动覆盖，R3） |
| 2 | `a-20261217-182347-4796ff0b` | `1ffa368a` | 141324 / 582580 | ✔（18:26 实测） | 18:23:47.848 | 由本环在交棒前执行 | 待环 3 复核 |

**C50 链的同口径复核（历史件，只读）**：按会话 transcript 扫描「实际执行过的 `inflight-record -SessionId <uuid>` 命令」：

| C50 环 | session | 是否执行过模型侧自闭合 | 记录上的 ended_at |
|---|---|---|---|
| 1 | `9c603678` | **否** | 16:15:03（回卷时刻） |
| 2 | `e6b41b45` | **否** | 16:13:26（回卷时刻） |
| 3 | `97d984e5` | 是 | 16:11:53（回卷时刻，模型侧闭合一被覆盖） |
| 4 | `01a282ec` | 是 | 16:11:36（回卷时刻，模型侧闭合一被覆盖） |

⇒ **C50 四条 attempt 的 `ended_at` 全是回卷时刻**，没有任何一条能证明「交棒前释放」。C50 的 stage 1/2 **根本没跑**自闭合（`docs/AGENT-RELAY.md` §15 是 C50 期间才追加的，C50 的前两环拿到 prompt 时还没有这条规则）。

## 4. 本环的三条实质发现（链的核心价值）

### 4.1 `ended_by` 不能用来判定「模型侧自闭合」

`relay-lock.ps1` 的 `inflight-record` 分支在写终态时统一写 `ended_by = $SessionId`（第 882 行），而**模型侧自闭合与驱动侧 `Close-Attempt` 传的是同一个 session id**（驱动的 `Close-Attempt` 用 `-AttemptId … -SessionId $inflightSessionId`，`relay-spawn.ps1:608`）⇒ **两种来源写出的 `ended_by` 逐字相同**。

⇒ C50 报告里「`ended_by=9c603678…` ⇒ session 侧自闭合」的判读**不成立**（本环在环 1 产物里读到的即此说法，此处更正）。同时 `ended_at` 会被驱动在子进程退出后再闭合一次时覆盖成回卷时刻（`RELAY-ADAPTATION.md` §14.3 R3，已知并接受）。

⇒ **唯一可靠的判据**：链内**某个时间点**上的 `inflight-check` 输出 + 同一时刻的 pid 存活性（本环 §2 采用的口径）。B2 的「提前量」只能这样证，不能从终态字段倒推。

### 4.2 C51 的跨链 C1 成功存在混淆因子（C1 结论须加限定）

C51 首环 claim（18:17:31）能成功，**不能**单独归因于 B2 的跨链提前量：

- 上一链（C50）的 stage 1 attempt 在 **16:15:03** 就已闭合（回卷时刻），距 C51 起链（18:14:54.998）有 **≈ 2 小时空窗**；
- ⇒ 跨链首环 claim 成功，只需「上一链已完全回卷」这一条件即可成立，与 B2 是否在交棒时释放无关。

**真正能证跨链 B2 的实验是**：**上一链尚未回卷**（其 stage 1 的 attempt 仍占位）时起新链，新链首环 claim 仍应 exit 0。C51 **没有覆盖**这个形态（上一链早已回卷）。⇒ 登记为 **C52 必测项**（§6）。

### 4.3 顺序偏差：先交棒、后自闭合（§15.1 要求相反）

stage 1 的实际次序是 **18:23:47 起下一环 → 18:24:50 才自闭合**，而 `docs/AGENT-RELAY.md` §15.1 要求「**在起下一环之前**」闭合。

- **链内无影响**：各环占用的 stage 号不同，环 2 claim stage 2 不看 stage 1 的占用 ⇒ 链照常推进。
- **跨链有影响**：若新链在旧链回卷前起链，旧链 stage 1 的 attempt 仍占位 ⇒ 新链首环 claim 会撞 `SPAWN_REFUSED reason=stage_already_spawned`（exit 5）——**正是 C49 时代的真根因**。

⇒ **「跨链 B2 成立」这个结论必须建立在「交棒前自闭合」这个次序上**；本链的 stage 1 恰好没遵守该次序，因此本链不能证明跨链 B2 成立。**本环（stage 2）将严格遵守：产物 → 台账 → prompt → 自闭合 → 起下一环。**

### 4.4 载体脆弱性仍在（C50 开放项 1 复现）

本链的 `docs/relay/next-relay-prompt.txt`（环 2 版，实读全文）**通篇没有** `inflight-record` / B2 句 —— 链内逐环传播的载体仍是旧文案。stage 1 之所以执行了自闭合，是因为它读了 `docs/AGENT-RELAY.md`（必读清单第 2 项），§15 在那里。⇒ **载体仍靠「协议文档兜底」而非「prompt 兜底」**；哪一环没读协议（或读了但漏执行），跨链提前量就没了。C50 开放项 1 仍然成立，本链只出方案（归环 4），不改装置字节。

## 5. 装置观察（登记不改）

| 观察 | 位置 | 事实 | 处置 |
|---|---|---|---|
| 输出文件头写请求 stage | `relay-spawn.ps1:956` | 头行 `stage=0`（`$Stage`），attempt 记录 `stage=2`（`$resolvedStage`） | 登记不改（C50 开放项 ⑥ 复现） |
| claim 证据不落盘 | `relay-spawn.ps1:588` + `:956` | `SPAWN_GATE …` 走 stdout，输出文件只有两行 header | 登记不改；沿用 §1 的结构性口径 |
| `ended_by` 不可区分闭合来源 | `relay-lock.ps1:882` + `relay-spawn.ps1:608` | 模型侧与驱动侧写入同一 session id | 登记不改；**判读口径已按 §4.1 更正**（影响 C50 历史结论的表述） |
| 驱动二次闭合覆盖 `ended_at` | `relay-spawn.ps1:605-612` | 回卷时刻覆盖交棒时刻 | 已知并接受（`RELAY-ADAPTATION.md` §14.3 R3） |

本环未改 `docs/relay/*.ps1` 与协议文件任何字节。

## 6. 判据小结（C1–C8 · 环 2 时点）

| 判据 | 环 2 时点结论 | 证据 |
|---|---|---|
| C1 跨链 claim exit 0 | **判绿但加限定**（§4.2：存在 2 小时空窗混淆因子，跨链 B2 本身未被本链证明） | §1 + §4.2 |
| C2 跨链无残留 | **判绿**（起链前 C50 四阶段全 `finished`；本环 claim 无 stale/auto-clear） | 环 1 §2 + §1 |
| C3 attempt 记双 pid | **判绿（stage 1 + stage 2）** | §1 + §3 |
| C4 回合结束即闭合（B2） | **判绿（stage 1）**：18:25:05 `inflight-check` = `none`，而双 pid 仍活 ⇒ 释放 ≠ 退出（提前量 ≈ 40.6 s） | §2 |
| C5 链尾无残留 | 环 4（整链回卷完之后） | — |
| C6 门禁四表 | 环 3 | — |
| C7 L1 与起链快照等值 | 环 3 | — |
| C8 零装置改动 + 零 git 写 | 环 4 汇总；本环至本文件写完时为**零装置字节改动、零 git 写** | §9 |

## 7. 交给环 3 的取样点（下一环必须做的事）

1. **C4 取样（核心）**：环 3 开工时对 **stage 2** 跑 `relay-lock.ps1 -Action inflight-check -Stage 2` ⇒ 期望 **`SPAWN_INFLIGHT none`（exit 0）**；同时确认 **本环（stage 2）的 sidecar 141324 与驱动 582580 当时是否仍存活** —— 「link 存活时已释放」才是 C4 的完整判据（只看到 `none` 不够）。
2. **判读口径**：不要用 `ended_by` 判「模型侧自闭合」（§4.1）；用「时间点上的 inflight-check + 同时刻 pid 存活性」。
3. **本环自闭合的证据**：`docs/relay/.spawn-inflight.json` 中 stage 2 的 attempt 在本环交棒前会被写成 `finished`（`ended_at` = 交棒时刻，随后可能被驱动回卷时刻覆盖 ⇒ 以 inflight-check 时刻为准）。
4. **零改动纪律**：C50 开放项 1/2 本链只出方案（环 4 汇总），**不改 `docs/relay/*.ps1`、`docs/AGENT-RELAY.md`、`docs/RELAY-ADAPTATION.md` 任何字节**；链内**零 git 写**。
5. **不得提前取 C5**：须在整链回卷完之后（环 4）取。
6. **门禁与 L1（环 3 自己的活）**：guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `action=ok checks=12`；L1 112 套 / 3507 PASS / 0 FAIL / 5 SKIP（断言总数 3512 与起链快照等值）。

## 8. 下环 prompt 的改写裁决（本环执行记录）

按完成规则把 `docs/relay/next-relay-prompt.txt` 覆盖为环 3 的版本，逐处裁决（沿用环 1 §9 的判例）：

| 处 | 改法 | 依据 |
|---|---|---|
| `RELAY_STAGE=2` | → `3` | 完成规则明列 |
| `RELAY_LINK=relay-02of04` | → `relay-03of04` | 完成规则明列 |
| `RELAY_SESSION_ID=1ffa368a-…` | → 环 3 的新 uuid（与台账 `next_session_id` 同值） | 完成规则明列 |
| `RELAY_ARTIFACT=docs/relay/stage-2-c51-inventory.md` | → **`docs/relay/stage-3-c51-inventory.md`** | **偏离完成规则字面（它写 `stage-3-inventory.md`），以计划文档 §8「产物名权威表」为准**；红线 6 规定 `docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）是更早链条的已跟踪归档件，一个字都不许碰 |
| `You are relay stage 2…` | → `relay stage 3` | 完成规则明列 |
| 头部 `\| link relay-02of04 \|` | → `link relay-03of04` | 链身份镜像，不改则与新头字段矛盾 |
| 会话命名句 `this link is relay-02of04, the next one is relay-03of04-…` | → `this link is relay-03of04, the next one is relay-04of04-…` | 链序铁律（侧边栏可读性） |
| 完成规则句内的阶段专属值 | 整体推进到「stage 3 → stage 4」一档（五处） | 完成规则是逐环传播件，不推进则退化成恒等替换 |
| `STAGE PLAN: 1. stage 1 scope inventory` | **不动** | 启动器硬编码默认行（`start-relay.ps1:770`），C50 全链四环同样未动；任务由计划文档 §2 + 上一环产物交接节判定 |
| `then start the next link with:` 及其命令、LAST STAGE 句 | **逐字不动** | 删掉会挂 wiring check（`tools/relay-wiring-check.cjs` 的 `prompt_command_missing`） |

**未做的一处追加（登记裁决）**：本环**没有**在 prompt 里追加 B2 自闭合提示句，理由：完成规则明列「change nothing else」，而 `docs/relay/next-relay-prompt.txt` 是 `tools/relay-wiring-check.cjs` 的校验对象（marker 级 12 项检查），链内传播件的额外改动会抬高环 3 的门禁风险；B2 规则已有**跨链持久**的载体（`docs/AGENT-RELAY.md` §15，在每环的必读清单里）—— 本链 stage 1 正是读到 §15 才执行的自闭合（C50 的 stage 1/2 漏执行，是因为当时 §15 还不存在，不是载体失效）。

⇒ **载体缺口的正解仍是改启动器文案**（C50 开放项 1，属人工写集豁免 / 下一修复链），本链不改装置字节。§4.3 的顺序要求由**每环自觉**保证（§7 第 1 条把取样点交给环 3，环 3 应复核本环是否在交棒前闭合）。

## 9. 本环零改动与自闭合执行记录

- 装置字节：`docs/relay/*.ps1`、`docs/AGENT-RELAY.md`、`docs/RELAY-ADAPTATION.md` —— **零改动**。
- git：**零写**（无 add / commit / push）。
- 仓内文件删除：**零**。
- 本环写集：`docs/relay/stage-2-c51-inventory.md`（本文件）· `docs/relay/c51-stage2-{a,b,c}.json`（闸门 patch）· `docs/relay/next-relay-prompt.txt`（链内传播件）。
- 本环自闭合（B2）：在写完本文件、台账三笔与 prompt 之后、**起环 3 之前**执行，见 §7 第 3 条。

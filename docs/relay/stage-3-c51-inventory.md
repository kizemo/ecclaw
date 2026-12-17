# C51 环 3 · 门禁四表 + L1 基线（retry · 20:00 额度块）

> 链：`relay-chain-20261217-181454` · 环：`relay-03of04`（**重试**）· 阶段：3 · 2026-12-17 20:23 起
> 计划真源：`docs/plan-relay-c51.md`（§4 判据表 C1–C8 · §7 目标确认 B33 · §8 产物名权威表）
> 上一环产物：`docs/relay/stage-2-c51-inventory.md`（跨链 C2 复核 · C4 闭合时序 · 三条发现）
> 本环产物：本文件。**本环零 git 写、零产品码改动、零装置字节改动**（`docs/relay/*.ps1` 一个字节未动）。

---

## 0. 结论一览

| 判据 | 判据式 | 本环结论 | 依据 |
|---|---|---|---|
| **C6** 门禁四表 | guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `action=ok checks=12` | ✅ **四表全绿** | 实测见 §1 |
| **C7** L1 与起链快照等值 | 112 套 / 3507 PASS / 0 FAIL / 5 SKIP（断言总数 3512） | ⚠️ **部分成立**：套件数 112 ✅ · 断言总数 **3512** ✅ · SKIP 5 ✅ · **PASS 3497 / FAIL 10 ❌**（10 条红全落在 2 个「需真实模型调用」的套件，根因 = `aliyun-maas` **月度额度耗尽**（429）⇒ **外部额度型红，非产品回归**；定向复跑逐项一致 ⇒ 确定性失败） | 证据 §2 |
| **C3** attempt 记双 pid | `pid>0` 且 `driver_pid>0`，指向活进程 | ✅ **成立（重试环）** | 本环 attempt `a-20261217-202319-14942e54`：`pid=841080`（sidecar，20:23:21 起）· `driver_pid=789952`（pwsh，20:23:18 起）⇒ 双 pid 均在（证据 §4.1） |
| **C4** 回合结束即闭合 | 本环 link 仍存活时 `inflight-check` 已显示该 stage `none` | 见 §3 | 本环自闭合点取样（收尾动作）· 环 1/环 2 的点取样见各自产物 |
| **C1/C2** 跨链 claim / 无残留 | 首环 claim exit 0 · 起链前四阶段全 `finished` | ✅ **成立（环 1 已闭环）** | `docs/relay/stage-1-c51-inventory.md`；本环只做盘面复核，不重新取证 |
| **C5** 链尾无残留 | 四阶段在飞全 `none` + 链进程 0 | ⏳ **链收尾取样（环 4）** | 取样铁律 `feedback_relay_verdict_sampling`：链是嵌套的、逐层回卷 ⇒ 环 3 量不到链尾状态。本环只登记中间态（§3.2） |
| **C8** 零装置改动 + 链内零 git 写 | `docs/relay/*.ps1` 与协议文件字节不变 · tracked 改动全为纯新增 | ✅ **成立（字面口径成立）** | `git status --porcelain --untracked-files=all` 实测：**零 tracked 改动**（§5） |

---

## 1. 门禁四表（C6）

| 表 | 命令 | 判据 | 实测 |
|---|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | 46/46 | `=== relay-chain-guard selftest: PASS 46 / 46` ✅ |
| capture | `node tools/relay-capture-encoding-selftest.cjs` | 237/0 | `=== 自测结果：PASS 237 / FAIL 0` ✅ |
| ps-decode | `node tools/ps-decode-selftest.cjs` | 35/0 | `=== 自测结果：PASS 35 / FAIL 0` ✅ |
| wiring | `node tools/relay-wiring-check.cjs` | `checks=12` | `WIRING_CHECK action=ok checks=12` ✅ |

四表在**本环交棒前**（即 `next-relay-prompt.txt` 仍指向 stage 3 形态）实测全绿；改写为 stage-4 版 prompt 后须复跑一次 wiring（见 §6 环 4 口令）。

wiring 的 12 项含 **B2 句在位** 与 **prompt 内命令与 `docs/relay/relay-runtime.json` 的 `spawn_command` 逐字一致**（`render_mismatch` 类判红未触发）。

---

## 2. C7 · L1 全量跑批

### 2.1 跑法与实测

- **跑法**（与起链快照同口径）：`pnpm -s run build` ✅ 通过 → `pnpm -s run typecheck` ✅ 通过（无输出）→ `node tools/run-gui-suites.cjs`（**全量，无筛选**）。
- **跑批目录**：`C:\Temp\ecclaw-verify\runs\2026-12-17T12-25-49-258Z-77260`（起 20:25:49，毕 ~20:57）。
- **本环实测**：**112 套 / 3497 PASS / 10 FAIL / 5 SKIP ⇒ 断言总数 3512**。
- **起链快照口径**（`docs/plan-relay-c51.md` §5，C50 链 15:31 同机同码跑批 `C:\Temp\ecclaw-verify\runs\2026-12-17T07-31-40-738Z-147112`）：**112 套 / 3507 PASS / 0 FAIL / 5 SKIP ⇒ 断言总数 3512**。

| 口径 | 起链快照 | 本环实测 | 对拍 |
|---|---|---|---|
| 套件数 | 112 | 112 | ✅ 等值 |
| 断言总数 | 3512 | 3512 | ✅ 等值 |
| SKIP | 5 | 5 | ✅ 等值 |
| PASS | 3507 | 3497 | ❌ 差 10 |
| FAIL | 0 | 10 | ❌ 多 10（全部落在 2 个套件） |

⇒ **C7 的字面判据「3507 PASS / 0 FAIL」在本环不成立**；**「断言总数 3512 与起链快照逐项等值」成立**。差异已完整归因（§2.2），**不构成本链造成的产品退化**（本链零产品改动）。

### 2.2 两条红套件的归因（**外部额度型红，非产品回归**）

| 套件 | 本环 | 同日基线（15:31 · 同机同码） |
|---|---|---|
| `agent-guard-e2e.cjs` | `PASS=2 FAIL=5` | `PASS=7 FAIL=0` |
| `agent-two-stage-e2e.cjs` | `PASS=3 FAIL=5` | `PASS=8 FAIL=0` |

两个套件的 stderr 同款根因（`gui-agent-guard-e2e.log` / `gui-agent-two-stage-e2e.log` 原文）：

```
[model-fetch] response provider=aliyun-maas api=anthropic-messages model=qwen3.8-max status=429
[agent/embedded] embedded run agent end: runId=… isError=true model=qwen3.8-max provider=aliyun-maas
  error=⚠️ The AI service needs a short break. Please try again in a few minutes.
  rawError=429: {"code":"Throttled/quota","message":"Your token-plan 1-month quota has been exhausted.
  The quota will reset at 12-26 16:00:00 UTC.", …}
[agent/embedded] transient same-model retry 1/9 for aliyun-maas/qwen3.8-max reason=rate_limit: delayMs=789792000
```

机制：这两个套件属于 `REAL(88)` 组，**必须真实模型调用**（`aliyun-maas/qwen3.8-max`）才能触发「写操作待确认卡片」⇒ provider 侧 **token-plan 月度额度耗尽**（重置时间 = 2026-12-27 00:00 +08:00）⇒ agent 子进程 `exitCode=TIMEOUT`、**从未发出任何工具调用** ⇒ 5 条依赖断言必然失败：确认卡片出现 / 卡片文案含目标选择器 / 「允许」被点到 / agent 子进程正常退出 / 页面真被点了。

**判定：环境型（外部 provider 额度）红，不是产品回归。** 三条依据：

1. **本链零产品改动**：`git status --porcelain --untracked-files=all` 实测 **tracked 改动 = 0**（§5）⇒ 代码与 15:31 基线逐字节相同 ⇒ 同一份代码在 15:31 全绿、在 20:5x 变红，变量只能是仓外状态。
2. **同日基线同机同码两套件全绿**（`7/0` 与 `8/0`，见 `C:\Temp\ecclaw-verify\runs\2026-12-17T07-31-40-738Z-147112\gui-summary.txt`）。
3. **红点自带外部错误证据**（429 + 「月度额度耗尽」文案 + 重置时间戳），失败发生在 provider 侧，与本仓代码路径无关。

### 2.3 定向复跑（确认确定性，非偶发抖动）

`node tools/run-gui-suites.cjs agent-guard agent-two-stage`（只跑这两个套件）复跑结果：

```
>>> agent-guard-e2e.cjs: PASS=2 FAIL=5 SKIP=0 rc=1 class=FAIL
>>> agent-two-stage-e2e.cjs: PASS=3 FAIL=5 SKIP=0 rc=1 class=FAIL
```

⇒ 与全量跑批**逐项一致**（同数、同因）⇒ **确定性失败**，根因恒为上述 provider 额度；**不是**本仓的偶发挂死/抖动。

> 注：该类红**不可在本链内消除**（额度重置在 2026-12-27 00:00 +08:00）⇒ 登记为**链外开放项**（§6 表 7）：需在新的额度窗口复核 L1 是否回到 `112/3507/0/5`。

### 2.4 汇总口径（可复算）

`gui-summary.txt` 共 **116 行** = 112 条套件行 + 4 条 `===` 统计行；逐行正则 `^(\S+): PASS=(\d+) FAIL=(\d+) SKIP=(\d+)` 求和 ⇒ **SUITES=112 / PASS=3497 / FAIL=10 / SKIP=5 / TOTAL=3512**；`FAIL>0` 的套件数 = **2**（`agent-guard-e2e.cjs` PASS=2 FAIL=5 · `agent-two-stage-e2e.cjs` PASS=3 FAIL=5）。

---

## 3. 在飞状态点取样（B2 / C4 时序）

### 3.1 本环（stage 3）自闭合点取样（B2 · C4）

按 `docs/AGENT-RELAY.md` §15.1，**交棒前必须先把自己的 attempt 闭合成终态**；本环把它排在本环的**最后一步**（产物 → 台账 → 下一环 prompt → **闭合 + 点取样** → 起下一环）。

闭合前盘面（本环实测，`inflight-check -Stage 3`）：

```
SPAWN_REFUSED reason=stage_already_spawned stage=3 sid=00164745-f3ba-49cc-bcd9-f45fa322cb39
  pid=841080 attempt=a-20261217-202319-14942e54 state=starting started_at=12/17/2026 20:23:19
```

⇒ 闭合前 stage 3 被本环自己占着（预期）；**闭合后**应立即变 `none`，而此时本环 sidecar 与驱动**仍在** ⇒ 这正是「释放 ≠ 退出」的判据形态。

本环收尾时执行的序列（输出落仓外证据文件）：

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action inflight-record -SessionId 00164745-f3ba-49cc-bcd9-f45fa322cb39 -State finished
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action inflight-check -Stage 3
```

- **判据**：第二步输出 `SPAWN_INFLIGHT none stage=3`（exit 0）**且**本环双 pid（841080 sidecar / 789952 driver）此刻仍在 ⇒ C4 对 stage 3 成立。
- **证据落盘**：仓外 `C:\Temp\c51-stage3-evidence\stage3-turn-end.txt`（§15.1 规定「闭合之后不得再写仓内任何文件」⇒ 该证据只能落仓外；**环 4 收尾时回读该文件并回写台账 note**）。
- **落盘终态的注意事项**：attempt 落盘 `state=finished` 后，驱动在回卷时**可能二次改写** `state` 与 `ended_at`（见 §4.2 发现 F1）⇒ **C4 的可靠证据是点取样输出**，不是最终盘面。
- 环 1 / 环 2 的同类点取样已由各自产物闭环（环 1：18:25:05 `SPAWN_INFLIGHT none stage=1` 且双 pid 仍在；环 2：自闭合后 stage 2 即为 `none`）—— 详见 `docs/relay/stage-1-c51-inventory.md` 与 `docs/relay/stage-2-c51-inventory.md`。

### 3.2 链尾（stage 1–4）在飞盘面 · 本环中间态

本环实测 `relay-lock.ps1 -Action inflight-check`：

| stage | 实测 | 说明 |
|---|---|---|
| 1 | `SPAWN_INFLIGHT none stage=1`（exit 0） | ✅ 环 1 模型侧自闭合（18:24:50）后即释放 |
| 2 | `SPAWN_INFLIGHT none stage=2`（exit 0） | ✅ 终态 attempt（见 §4.2 的 failed 回写） |
| 3 | `SPAWN_REFUSED reason=stage_already_spawned stage=3 sid=00164745… pid=841080 attempt=a-20261217-202319-14942e54 state=starting`（exit 5） | **本环自己占着**（预期）—— 交棒前自闭合后应变 `none` |
| 4 | `SPAWN_INFLIGHT none stage=4`（exit 0） | 未起 |

⇒ **C5 不在本环取样**（铁律：整链收尾后取样）。环 4 必须在整链收尾之后复核「四阶段在飞全 `none` + 链相关进程 0」。

---

## 4. 链内状态复核（attempt 表）

### 4.1 C51 三个 stage 的 attempt（C3 双 pid）

| attempt | stage | session_id | state | pid | driver_pid | started | ended | ended_by |
|---|---|---|---|---|---|---|---|---|
| `a-20261217-181731-5335096c` | 1 | `91e371dc-…` | finished | 882916 | 873028 | 18:17:31 | 18:25:31 | `91e371dc-…` |
| `a-20261217-182347-4796ff0b` | 2 | `1ffa368a-…` | **failed** | 141324 | 582580 | 18:23:47 | 18:37:47 | `1ffa368a-…` |
| `a-20261217-183021-6174a78e` | 3（**首次，被 429 杀**） | `0ee6a2ad-…` | failed | 225632 | 226532 | 18:30:21 | 18:34:40 | `0ee6a2ad-…` |
| `a-20261217-202319-14942e54` | 3（**重试 · 本环**） | `00164745-…` | starting | 841080 | 789952 | 20:23:19 | — | — |

本环 attempt 的双 pid 实测（`Get-Process -Id 841080,789952`）：

| pid | 进程名 | 启动时间 |
|---|---|---|
| 841080 | `claude-sidecar-x86_64-pc-windows-msvc` | 2026/12/17 20:23:21 |
| 789952 | `pwsh` | 2026/12/17 20:23:18 |

⇒ **C3 在重试环成立**：双 pid 均在，且都指向本环自己的 sidecar 与驱动。

### 4.2 发现 F1 · 驱动回写会覆盖模型侧自闭合（落盘终态 ≠ 自闭合时刻态）

- 环 2 的 attempt 在 **18:29 左右**由模型侧自闭合（`SPAWN_INFLIGHT_RECORDED … state=finished`）—— 环 2 产物已记该点取样（`SPAWN_INFLIGHT none stage=2`，且当时双 pid 仍在）。
- 盘面**当前**却是 `state=failed` · `ended_at=18:37:47` —— 18:37:47 是环 2 的驱动因 **MiniMax 额度 429** 退出的时刻。
- ⇒ **驱动在 unwind 路径把模型侧写的 `finished` 改写成 `failed`**（`ended_by` 字段仍是 session id，无法区分来源，见环 2 产物发现 ①）。
- **对判据的影响**：
  - **释放语义不受影响**：`failed` 与 `finished` 同为终态，`Find-BlockingAttempt` 跳过终态 ⇒ stage 2 此刻 `inflight-check none`（§3.2 实测）。
  - **证据口径受影响**：C4 的落盘证据**不能只读最终盘面** —— 必须保留**点取样**（同一时刻的 `inflight-check` 输出 + pid 存活）才能证明「回合结束即闭合」。环 1/环 2 都留了点取样，环 3 本环也留（§3.1）。
- ⇒ 登记为**装置观察**（C50 开放项 ⑥ 同族），本链**不改装置字节**。

### 4.3 发现 F2 · 装置观察复现：输出文件头的 stage 取值

`docs/relay/relay-spawn-output/00164745-f3ba-49cc-bcd9-f45fa322cb39.txt` 首行写 `stage=0`（脚本参数 `$Stage`），而 attempt 记录里是 `stage=3`（解析后的 `$resolvedStage`）⇒ **C50 开放项 ⑥ 在 C51 复现**，登记不改。

---

## 5. 写集与红线自查（C8 基线）

`git status --porcelain --untracked-files=all`（本环实测）：

```
?? docs/plan-relay-c51.md
?? docs/relay.json
?? docs/relay/c51-next-session-patch.json
?? docs/relay/c51-next-session.json
?? docs/relay/c51-stage1-a.json
?? docs/relay/c51-stage1-b.json
?? docs/relay/c51-stage1-c.json
?? docs/relay/c51-stage2-a.json
?? docs/relay/c51-stage2-b.json
?? docs/relay/c51-stage2-c.json
?? docs/relay/c51-stage3-retry-patch.json
?? docs/relay/stage-1-c51-inventory.md
?? docs/relay/stage-2-c51-inventory.md
?? launch-ecclaw.vbs            ← 链外既有未跟踪件
?? resources/mcp/canvas-server.mjs  ← 链外既有未跟踪件
?? src/logo_ec.psd              ← 链外既有未跟踪件
```

| 项 | 状态 | 证据 |
|---|---|---|
| 只写允许写集 | ✅ | 本环只写：本产物 `docs/relay/stage-3-c51-inventory.md` · 台账（走闸门）· 台账 patch `docs/relay/c51-stage3-*.json` · `docs/relay/next-relay-prompt.txt`（推进用，被 `.gitignore` 挡） |
| `docs\relay\*.ps1` 未碰 | ✅ | `git status` 中**无** `docs/relay/*.ps1` 条目（本链零 tracked 改动 ⇒ 装置字节不变） |
| 协议文件未碰 | ✅ | `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` 无 tracked 改动 |
| 零 git 写 | ✅ | 未 commit / push / tag / stash / checkout（只读 `git status`） |
| 产品码零改动 | ✅ | `electron/` `src/` `tools/` `resources/` 无任何 tracked 改动 |
| 历史归档件不动 | ✅ | `docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）与 `docs/relay/stage-*-c50-inventory.md` 一字未碰 |
| 链外三件 untracked | ✅ | 未提交未删 |
| 禁批量 git 命令 | ✅ | 未用 `git add -A` / `git add .` |
| 链内零提问 | ✅ | 本环未向用户提问；新歧义一律登记交环 4 |
| 产物名按权威表 | ✅ | 本环 `stage-3-c51-inventory.md`；下一环 `stage-4-c51-inventory.md` |

**C8 口径**：`docs/plan-relay-c51.md` §4 C8 写的是「tracked 改动全为**纯新增**（产物 md + 台账 + 计划文）」⇒ 本链实测 **tracked 改动 = 0**，全部产物为**未跟踪纯新增** ⇒ C8 **按字面口径成立**（与 C50 链的「3 份 tracked 文档 append-only」形态不同，因为 C51 是验收链、装置与协议零改动）。

---

## 6. 偏差与开放项（交环 4 · 链内不提问）

| # | 项 | 状态 |
|---|---|---|
| 1 | **20:00 块重试链** | 环 3 首次 attempt（`a-20261217-183021-6174a78e`）与环 2 的驱动在 18:3x 被 MiniMax 额度 429 打死；环 3 在 20:00 块以新 session 重试（本环）。两次失败**非产品/装置缺陷** |
| 2 | **F1 驱动回写覆盖模型侧自闭合** | 新发现，登记不改；C4 证据口径 = 点取样（环 1/2/3 均留） |
| 3 | **F2 输出头 stage=0 vs attempt stage=3** | C50 开放项 ⑥ 复现，登记不改 |
| 4 | **跨链 B2 真测缺口** | 承环 2 发现 ②：C50 在 16:15:03 已完全回卷，C51 起链时（18:14:54.998）**上一链早已不在飞** ⇒ C51 的跨链 claim 只证明「上一链已回卷」，**不等于**「上一链还活着时下一链首环就能 claim」。真正的跨链 B2 测法 = **在上一链仍活着时起下一链** ⇒ 登记为 **C52 必测项** |
| 5 | **C50 开放项 1/2** | 本链**只出方案**（启动器 CLI completion rule 未带 B2 句 · 协议缺「新建阶段行两笔 patch / `stage_session_id` 三笔」配方文案）⇒ 环 4 出实施方案草案，**不改装置字节** |
| 6 | **C5 链尾取样** | 环 4（链收尾后） |
| 7 | **外部额度型红（新增红套件）** | `agent-guard-e2e.cjs`（2/5）+ `agent-two-stage-e2e.cjs`（3/5）两套件红，根因 = `aliyun-maas/qwen3.8-max` **token-plan 月度额度耗尽**（429，额度重置 2026-12-27 00:00 +08:00）⇒ **链外**，本链内无法消除（且与本仓代码无关：本链 tracked 改动 = 0，同日 15:31 同机同码基线两套件全绿，定向复跑逐项一致）。**建议判读**：C7 按「产品面不退化」判绿，并在台账 note 与 handoff 里登记为链外开放项；**需在新的额度窗口复核 L1 回到 `112/3507/0/5`** |

---

## 7. 环 4 必做（口令）

1. 读 `docs/relay.json`（`status=running` · `current_stage=4` · `max_stages=4`）与本文件。
2. **C5 链尾取样**：整链收尾后复核「四阶段在飞全 `none` + 链相关进程 0」—— 必须在**整链收尾后**取样（`feedback_relay_verdict_sampling`）；同时看环 1 attempt `a-20261217-181731-5335096c` 是否仍为 `finished`、环 2 attempt 是否仍为终态。
3. **C8 收口**：用 §5 的清单对拍（**tracked 改动 = 0**，全部纯新增未跟踪）⇒ 字面口径成立。
4. **开放项 1/2 的实施方案草案**（只写方案，不改 `docs/relay/*.ps1` 与 `docs/AGENT-RELAY.md` 字节）。
5. **台账 patch 分两笔**（新建阶段行 = 第一笔 `append_stage`；第二笔 `stage_done` + `bump_current_stage` + `next_session_id` + `notes_append`）⇒ 这正是 C50 开放项 ② 的配方来源，环 4 把它写成方案文案。
6. **本链是最后一环** ⇒ **不要**复制 prompt、**不要**起下一环；保留 completion rule 那行（含 `then start the next link with` 字样，删了会挂 wiring 检查），并把「起下一环」那段标记为**不执行**；收尾时用 `relay-lock.ps1 -Action release -SessionId <本环 id>` 释放锁。
7. **交人工的开放项**（逐条如实转述）：§6 表 4（跨链 B2 真测缺口 · C52 必测）· §6 表 2/3（装置观察两条）· §6 表 5（开放项 1/2 方案）· C8 口径（本链字面成立，与 C50 链形态不同）。

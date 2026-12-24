# C52 · 环 1 产物 · 跨链在飞态取证（X1/X2）+ B2 句入 prompt（X3a）+ 探针清零（X4）

> 链 `relay-chain-20261217-230548`（tag `1217-2305`）· 环 `relay-01of04` · 会话 `0362e049-90a5-4306-81f7-916cb6ed2fae`
> 运行时 `cc-haha` · 模型 `MiniMax-M3.1-Flash` · 时间窗 2026-12-17 23:07 → 23:2x (+08:00)
> 唯一写集：`docs/relay/stage-1-c52-inventory.md`（本文件）+ 台账 patch 文件 + `docs/relay/next-relay-prompt.txt` 副本
> 判据取样点：X1 · X2 · X3a · X3b（本环部分）· X4（探针侧）；X5/X6 环 3 取样，X7 环 4 取样

## 0. 一句话结论

跨链在飞态下的首环 claim **成立**：另一 session 的活 attempt（占 stage 2）在飞时，本链首环 claim stage 1 **仍成功落盘**，而同一活 attempt 对**它自己的 stage 2** 被拒（exit 5 `stage_already_spawned`）⇒ 闸门是 **stage 作用域**，不是「跨 session 一律放行」。B2 自闭合句**逐字**在渲染后的 prompt 里。探针已在本环收尾前闭合、进程已停。

## 1. 装置态：上一链仍在飞（探针，链外建立 · 真 gate + 真活 pid）

计划文 §5.1 的探针法：不用手改 JSON，走**真** `relay-lock.ps1 -Action inflight-claim` 占位，再用真活 pid 绑上去。

| 项 | 实测值 |
|---|---|
| 探针 attempt | `a-20261217-230528-9cee1357` |
| stage | **2**（故意不占 stage 1 ⇒ 不挡首环） |
| session_id | `7a6cc984-3e9e-4aa9-9323-84fe21c4c19a`（**另一个** session） |
| pid / driver_pid | `39376` / `39376`（真活 `pwsh -Command Start-Sleep -Seconds 7200`） |
| state / started_at | `starting` / `2026-12-17 23:05:28` |

## 2. X1 · 跨链在飞态 · 首环 claim 正面判据 ⇒ **成立**

事实（取自 `docs/relay/.spawn-inflight.json` 与 `docs/relay/relay-spawn-output/0362e049-90a5-4306-81f7-916cb6ed2fae.txt`）：

| 项 | 实测值 |
|---|---|
| 本环 attempt | `a-20261217-230801-30d3d31c` |
| stage / session_id | `1` / `0362e049-90a5-4306-81f7-916cb6ed2fae` |
| pid / driver_pid | `246952`（`claude-sidecar-x86_64-pc-windows-msvc.exe`）/ `249028`（`relay-spawn.ps1`） |
| state / started_at | `starting` / `2026-12-17 23:08:00` |
| claim 时刻的在飞态 | 探针 attempt 仍 `starting`（23:05:28 起 ⇒ 早于本环 claim 2.5 分钟） |

- 本环 claim **成功落盘**（attempt 记录存在、state=starting、无 `failed`/`cleared` 前史），且 `.spawn-inflight.json` 内**没有**任何指向本环 attempt 的 `SPAWN_REFUSED` / `stage_already_spawned` / `AUTO_CLEARED` 条目 ⇒ 首环 claim 未被在飞态挡住。
- **取样口径说明（如实登记）**：字面 `SPAWN_INFLIGHT_CLAIMED` **不落在仓内任何文件** —— claim 的字样只在驱动 stdout 上，由 supervisor 捕获；落盘的 spawn 输出文件只有两行头（`SPAWN_INFLIGHT …` / `SPAWN_COMMAND …`）。这与 C51 已坐实的三条取证铁律同因 ⇒ X1 按**结构性形态**取样（attempt 落盘 + 无拒绝记录），不谎称抓到了字面行。

## 3. X2 · 反面互证 · 同 stage 必拒 ⇒ **成立**（exit 5）

命令：

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action inflight-check -Stage 2
```

输出（逐字）：

```
SPAWN_REFUSED reason=stage_already_spawned stage=2 sid=7a6cc984-3e9e-4aa9-9323-84fe21c4c19a pid=39376 attempt=a-20261217-230528-9cee1357 state=starting started_at=12/17/2026 23:05:28
```

exit code = **5**。

⇒ 同一条活 attempt：**挡 stage 2（自己的 stage）**、**不挡 stage 1（别的 session 的别 stage）** ⇒ 闸门为 **stage 作用域 + session 作用域的或关系**（`relay-lock.ps1` `Find-BlockingAttempt` / `Get-BlockingReason`），X1 与 X2 互证闭合。

## 4. X3a · B2 自闭合句逐字入 prompt ⇒ **成立**

渲染后的 `docs/relay/next-relay-prompt.txt`（第 37 行，completion rule 内）逐字含：

> `…before you start the next link, close your own attempt first: run relay-lock.ps1 -Action inflight-record -SessionId <the RELAY_SESSION_ID value above> -State finished, then run relay-lock.ps1 -Action inflight-check -Stage <your stage id> and keep that output as the point-in-time proof that the stage was released before your link exited (if the gate answers SPAWN_INFLIGHT_NOT_FOUND then this link has no attempt to close and you skip those two commands); then start the next link with: …`

- 来源：`docs/relay/start-relay.ps1:874`（CLI 分支，cc-haha 走此分支）· 链外 commit `0f315e1` 落地。
- 该句与「then start the next link with: …」句**同时**在位 ⇒ 下一环拿到的 prompt 自带 B2 口径。

## 5. X3b · 双 pid 与「link 存活时已释放」（本环部分）

| 项 | 实测值（收尾前取样） |
|---|---|
| runtime pid | `246952` · `claude-sidecar-x86_64-pc-windows-msvc.exe` · 23:08:05 起活 |
| driver pid | `249028` · `pwsh … relay-spawn.ps1 … -Execute -AdoptLock` · 23:07:57 起活 |
| 双 pid 合证 | 两者**同时活**（`Get-CimInstance Win32_Process` 实测）⇒ attempt 记的是真双 pid |

**释放 ≠ 退出（提前量）**：AGENT-RELAY §15.1 规定「闭合之后不得再写仓内任何文件」，故本环顺序为 **产物 → 台账 → 下一环 prompt → 闭合 → 复核**。闭合后立即 `inflight-check -Stage 1` 的输出即为「**本环 link 仍存活、stage 1 已释放**」的时点证据（此时 pid 246952 / 249028 均仍在）。该输出按 §15.1 **不进仓内文件**，以本环最终回复 + 环 4 链尾复核（整链回卷后 stage 1–4 全 `none`）为准。

## 6. X4 · 探针清零（环 1 收尾前）⇒ **成立**

| 步骤 | 实测输出 |
|---|---|
| 闭合探针 attempt | `SPAWN_INFLIGHT_RECORDED attempt=a-20261217-230528-9cee1357 stage=2 state=finished pid=39376`（exit 0） |
| 复核 stage 2 | `SPAWN_INFLIGHT none stage=2 sid= path=…\.spawn-inflight.json`（exit 0） |
| 探针进程 | pid `39376`（`pwsh -Command Start-Sleep -Seconds 7200`）已 `Stop-Process` ⇒ 已死 |

⇒ 环 2 claim stage 2 **不会**被本链自己的探针挡住（红线 7 达成）。探针辅助脚本落在**链外**目录 `C:\Temp\c52-probe\`，不在仓内 ⇒ 不计入仓内残留。

## 7. 环内发现的红（只登记 · 不修）· `wiring render_mismatch`

现象（环内实测，非取自往轮）：

```
node tools/relay-wiring-check.cjs
WIRING_CHECK action=fail code=render_mismatch
  in_prompt=…-Execute -AdoptLock(the driver reads next_session_id …). LAST STAGE: … never delete it.
  rendered=…-Execute -AdoptLock
```

**根因（已定位到字节）**：

- `docs/relay/start-relay.ps1:874` 的 CLI 分支 completion rule 把尾段拼成 `… + $spawnCommandPrompt + '(the driver reads …'`（**无空格**）；
- 而 `tools/relay-wiring-check.cjs:51` 的 `PROMPT_MARKER_END = ' (the driver reads'`（**带前导空格**）⇒ 截断标记匹配不上 ⇒ `extractPromptCommand` 一路吞到行尾（连 `LAST STAGE:` 段一起）⇒ 与 `rendered` 不等 ⇒ `render_mismatch`。
- 引入者：**链外 commit `0f315e1`**（"启动器三分支 completion rule 补 B2 自闭合句"）—— 该 commit 把 CLI 分支原来的 `' (the driver reads …'`（有空格）改成了 `'(the driver reads …'`（无空格）。改动前后的 diff 已逐字核对。

**影响面（供环 3 判读 X5 用）**：任何 **CLI 运行时**新起的链都会红；本链的 prompt 是 23:05 起链时渲染的产物，**即使链外事后修好 `start-relay.ps1`，本链在跑的 prompt 仍是坏文本** ⇒ 环 3 取样 `wiring` 预计仍红（除非链外同时修好装置并在链重启后重渲染）。

**修法候选（链外人工裁决，本链不改字节）**：① `docs/relay/start-relay.ps1:874` 恢复那个空格；或 ② `tools/relay-wiring-check.cjs:51` 的 `PROMPT_MARKER_END` 去掉前导空格（更抗后续措辞漂移）。

**为何本链不动**：计划文红线 2/3 —— `docs/relay/*.ps1` 本链**只读**，`tools/` 属产品码（链内零产品码改动）。故只登记为开放项。

## 8. 观察项（不修）

- **O-1 · stage 号在两处不一致**：spawn 输出文件头行写 `SPAWN_INFLIGHT attempt=a-20261217-230801-30d3d31c stage=0`，而 `.spawn-inflight.json` 记录 `stage=1`。判据取样以 `.spawn-inflight.json` 为准（闸门认它）。属装置侧观察项，未修。
- **O-2 · `SPAWN_INFLIGHT_CLAIMED` 字面不落盘**（见 §2），已如实标注取证口径。

## 9. 纪律自证（本环）

| 项 | 状态 |
|---|---|
| 产品码改动 | **零**（`electron/` `src/` `tools/` `resources/` 未碰） |
| 装置改动 | **零**（`docs/relay/*.ps1` 只读） |
| git 写 | **零**（无 commit / push / tag / stash / checkout） |
| 文件删除 | **零** |
| L1 全量 | **未跑**（红线 9：只有环 3 跑全量 L1） |
| 台账写 | 走闸门三笔：① `append_stage`(id=1,pending) ② `stage_session_id=0362e049-…` ③ `stage_done=1 + bump_current_stage + next_session_id`（各自 `-DryRun` → `-Action commit -ExpectSha256`，CAS 全部 `LEDGER_CAS_OK`） |
| 历史归档件 | `docs/relay/stage-{1,2,3,4}-inventory.md`、`stage-*-c50/c51-*.md` 字节未动 |
| 链前遗留三件 untracked | `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` 不提交不删 |

## 10. 交棒（环 2）

### 10.1 台账三笔（全部走闸门 · 各自 DryRun → commit · CAS 全绿）

| 笔 | 意图 | 结果 |
|---|---|---|
| ① | `append_stage`（id=1, pending） | `LEDGER_COMMITED stages=0->1` sha `827E2BDF…` |
| ② | `stage_session_id=0362e049-90a5-4306-81f7-916cb6ed2fae` | `LEDGER_STAGE_SESSION_REBOUND stage=1` + `LEDGER_SESSION_REGISTERED` sha `0D9D8A61…` |
| ③ | `stage_done=1` + `bump_current_stage` + `next_session_id=62702c27-074f-4600-891b-a183a2dffc9f` + `notes_append` | `LEDGER_COMMITED current_stage=1->2` sha `892723C0…` |

台账回读确认：`stages[0].status=done`、`finished_at=2026-12-17T23:17:29.6493629+08:00`、`sessions=["0362e049-…"]`、`notes[0]` 为本环结论、`current_stage=2`、`next_session_id=62702c27-074f-4600-891b-a183a2dffc9f`。

### 10.2 下一环 prompt 副本的实际改动（**八处，如实登记**）

启动器的 completion rule 只列了五处「change …」；但按 **C9 链实测先例**（`git show 42527fa:docs/relay/next-relay-prompt.txt` 的环 3 形态），每条 clause 的**两端都要跟着推进**，且 **chain 头行与 session 命名句也带当前 link**。因此本环实际改了八处（比规则多三处，多出的三处均为「把当前环号推进到下一环」，不删任何内容）：

| # | 位置 | 改动 |
|---|---|---|
| 1 | 头 `RELAY_STAGE=` | `1 → 2` |
| 2 | 头 `RELAY_ARTIFACT=` | `stage-1-c52-inventory.md → stage-2-c52-inventory.md` |
| 3 | 头 `RELAY_SESSION_ID=` | `0362e049-… → 62702c27-074f-4600-891b-a183a2dffc9f`（= 台账 `next_session_id`） |
| 4 | 头 `RELAY_LINK=` | `relay-01of04 → relay-02of04` |
| 5 | CHAIN 头行 `\| link … \|` | `relay-01of04 → relay-02of04`（C9 先例同样带当前 link） |
| 6 | 阶段句 | `You are relay stage 1 … → You are relay stage 2 …` |
| 7 | session 命名句 | `this link is relay-01of04, the next one is relay-02of04- → this link is relay-02of04, the next one is relay-03of04-`（C9 先例同样两端推进） |
| 8 | completion rule 的五个 clause | `RELAY_STAGE=1→2 / 2→3` · `"relay stage 1→2 / 2→3"` · `RELAY_ARTIFACT=stage-1→stage-2 / stage-2→stage-3` · `RELAY_SESSION_ID=0362e049→62702c27` · `RELAY_LINK=relay-01of04→relay-02of04 / relay-02of04→relay-03of04` |

- 改动方式：**字节保真**（读 bytes → UTF-8 解码 → 逐条 `Replace` → UTF-8 编码写回，BOM/换行不动），每条替换前先断言命中次数 = 1，任一条不符即 abort 且不写盘；写后回读逐项校验（12 项必须存在 + 4 项必须消失，`bad=0`）。起链前的 stage-1 prompt 副本留在链外 `C:\Temp\c52-stage1\prompt-stage1.txt`（取证用，不在仓内）。
- **未动**：`then start the next link with: …` 命令段、B2 句（`inflight-record -SessionId` + `inflight-check -Stage`）、`LAST STAGE:` 段、工具白名单、目标句、READ FIRST 清单 —— 逐项校验在位。

### 10.3 一处**有意的越界**（登记，不隐藏）

`STAGE PLAN:` 那行原为 `1. stage 1 scope inventory`。这是**启动器**的硬编码兜底（`start-relay.ps1:616-618` 自述：`it always wrote one hard coded line, so every link of a multi-stage chain was told "1. stage 1 scope inventory" no matter which stage it ran`；本链台账 `stage_titles=null` ⇒ 走了兜底）。若照抄不改，环 2 会读到「stage 1 scope inventory」而不知道自己该做环 2 的 B2 端到端。⇒ 本环把它改成 `2. stage 2 B2 端到端（双 pid 与 link 存活时已释放的时序表 · 环 1 提前量复核）`（口径取自计划文 §2 环 2 行）。**这是本环唯一的语义性改动**，其余七处都是环号推进。环 2/环 3 的 prompt 建议沿用同一口径（`stage_titles` 为 null 时启动器永远给这一行硬编码）。

- 起下一环（由 spawn 驱动执行，驱动从台账读 `next_session_id` 并转交锁）：
  `node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -Model MiniMax-M3.1-Flash -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`
- 环 2 任务（计划文 §2）：B2 端到端 —— 本环 attempt 的双 pid 与「link 存活时已释放」时序表；环 1 释放提前量复核；并对 §7 的 wiring 红取样一次（判它是链外既有红还是本链引入）。

## 11. 未结开放项（登记给人工 / 环 4 汇总）

1. `wiring render_mismatch`（§7）—— 链外 `0f315e1` 引入的一空格回归，链内不可修 ⇒ **X5 在环 3 预计红**，需人工裁决修哪一侧。
2. `SPAWN_INFLIGHT_CLAIMED` 字面不落盘（§2 O-2）—— 取证口径问题，非缺陷判定；建议链外登记为「取证铁律」第 4 条。
3. `SPAWN_INFLIGHT … stage=0` vs 记录 `stage=1`（§8 O-1）—— 装置侧观察项。

# 计划（待起链 · C49）· 起环装置修复的真链验收（第一百九十二阶段）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。
> 编制时点：2026-12-17（激活会话 · 承接 `handoff-ecclaw-relay-attempt-pid-2026-12-16.md`）。

## 目标确认（B33）

**2026-12-17 激活会话 —— 用户在本项目会话内明确下达「起真链验收」指令（CLAUDE.md §A.1 激活条件成立），目标明确 ⇒ 不再走 ask_user 确认轮。** 用户同轮另批准：commit + push（已做：`8c88bc7` / `2facba9` 已推 origin/main）与「死证据分支」裁决（已落地并门禁全绿）。

| 问 | 采用值 | 依据 |
|---|---|---|
| C49 主目标 | **验收 C49 起环装置修复**：在真链上坐实「子进程退出即收工」「attempt 记 pid 与 driver_pid」「死证据自动接管」三条 | 承接 `handoff-ecclaw-relay-attempt-pid-2026-12-16.md` §6 下一步候选① |
| 链内 git 写 | **零 git 写** | C42–C48 惯例；commit/push 属人工验收点 |
| 环数 MaxStages | **4 环**（取证 → 链内观测 → 判据核对 → 收尾） | 与 C43–C48 一致 |
| 本链不做 | 链接级墙钟上限（值与归属待裁决）· 上游仓任何写 | 裁决未下，不塞进无人值守的链 |

**确认后目标句（逐字单行，起链 `-Target` 用；无 ASCII 分号）**：

> C49 = ecclaw 起环装置修复的真链验收：环 1 只读取证逐条核对盘上装置字节与死证据分支的语义并产出验收判据表零改动，环 2 在真链运行中观测本链 attempt 记录的 pid 与 driver_pid 是否真实落盘且闸门判活为 live，环 3 核对链收官时 supervisor 是否在判据时间内退出、当前阶段 attempt 状态是否不再是 starting、新链第一环 inflight-claim 是否 exit 0 并复跑门禁四表登记差异来源，环 4 落 README 5.199 与 task.md 第一百九十二阶段、台账两笔 patch 收官 status=done 并释放锁，链内零 git 写。

## 1. 基线（2026-12-17 实测）

1. **git**：`HEAD == origin/main == 2facba9`（C49 装置修复已推）；工作树只剩 3 个链前遗留 untracked（未提交未删）：`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。
2. **活台账**：`docs/relay.json` **不存在**（C48 收官时已 move 归档）⇒ 本链可 bootstrap，`start-relay.ps1` 不会因台账残留 exit 3。
3. **门禁基线**：guard **46/46** · capture **237/0**（E14 组 6 条新断言已在其中）· ps-decode **35/0** · wiring `action=ok checks=12`。
4. **L1 回归基线**：**C48 = 112 套 / 3507 PASS / 0 FAIL / 5 SKIP**（`docs/relay/l1-baseline-c48.md`）；本链**不改产品逻辑** ⇒ L1 基线**不应变化**，任何变化必须登记来源。
5. **model 四处同步**：provider = **MiniMax / MiniMax-M3.1-Flash**；`docs/relay/relay-runtime.json` 的 `spawn_command` 与起链命令须同值（起链前激活会话核一次）。
6. **链锁 / 在飞记录**：起链前须实测 `relay-lock.ps1 -Action status`（期望 LOCK_FREE）与 `-Action inflight-check`（期望 `SPAWN_INFLIGHT none`）；有残留则**如实汇报并停下**，不得擅自 clear。

## 2. 四环设计

### 环 1 · 只读取证（零改动）
逐条核对盘上字节并出判据表：`relay-supervisor.cjs`（异步 spawn / 静默宽限 3 s / 收工 destroy 两条流）· `relay-spawn.ps1`（`$proc.HasExited` + 静默宽限 + `OnProcessStart` + `inflight-record -ProcId/-DriverPid`）· `relay-lock.ps1`（`Get-AttemptDeathProof` 排在年龄规则之前 · `SPAWN_INFLIGHT_AUTO_CLEARED`）。产物：`docs/relay/stage-1-c49-inventory.md`（含写集清单与 sha256）。

### 环 2 · 链内观测（本链自己的 attempt 记录就是证据）
读本链**自己在飞**的 attempt 记录（`docs/relay/.spawn-inflight.json`）：`pid>0` · `driver_pid>0` · 状态机从 `starting` 走到 `running/finished`。若 `pid` 仍为 0 ⇒ 记为缺陷并写 `blocked`（不得自行改装置）。

### 环 3 · 判据核对 + 门禁复跑
三条判据逐条给证据：① 链 `status=done` 后 supervisor 在判据时间内退出；② 收官时当前阶段 attempt 状态**不再是** `starting`；③ 新链第一环 `inflight-claim` **exit 0**。门禁四表复跑并逐项登记差异来源。产物：`docs/relay/stage-3-c49-inventory.md`。

### 环 4 · 收尾
README 目录行加 5.199 与 task.md 第一百九十二阶段；台账两笔 patch 收官 `status=done`；释放链锁。

## 3. 红线

1. 链内**零 git 写**；不 commit、不 push、不改计划内容。
2. 链上各环**禁止提问**；遇新歧义写 `blocked` 停下等人。
3. **不改装置字节**（本链是验收链，不是修复链）—— 任何需要改装置的发现一律写 `blocked` + 证据。
4. 不动 `agentask-relay` 上游仓（零文件写、零 git 写）。
5. 不删任何仓内文件；产物一律用**链专属名**（`stage-N-c49-inventory.md`），不碰既有 `stage-N-inventory.md`。

## 4. 起链命令（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File "F:\soft\00selfmade\ecclaw\docs\relay\start-relay.ps1" -Target "<§目标确认的确认后目标句>" -PlanDoc "docs/plan-relay-c49.md" -MaxStages 4
```

启动器退出码：`0` 可起链 · `2` 工作区非法 · `3` 已有链在跑/台账耗尽/blocked · `4` 锁拿不到。**只有 0 才继续**。

## 5. 起链后修正（2026-12-17 · append-only · 激活会话）

### 5.1 产物名裁决（**权威表**，各环一律以此为准）

启动器硬编码产物名 `docs/relay/stage-N-inventory.md`（`docs/relay/start-relay.ps1:853`），而这四个文件名是**历史归档件、已被 git 跟踪**（C43 时代，字节必须不变）⇒ 不改的话第 1 环会覆盖历史归档。处置：起链后第 1 环**尚在取证、还没写产物**时终止首个 link，把 `docs/relay/next-relay-prompt.txt` 的产物名逐处改成链专属名，并把台账 bootstrap 字段 `ledger_docs` 同步改成 `docs\relay\stage-1-c49-inventory.md`（闸门只有追加键、无替换键 ⇒ 只手改这一个 bootstrap 字段，未动任何阶段记录）。

**各环产物名（权威，不得写 `stage-N-inventory.md`）**：

| 环 | 产物 |
|---|---|
| 1 | `docs/relay/stage-1-c49-inventory.md` |
| 2 | `docs/relay/stage-2-c49-inventory.md` |
| 3 | `docs/relay/stage-3-c49-inventory.md` |
| 4 | `docs/relay/stage-4-c49-inventory.md` |

历史归档件 `docs/relay/stage-{1,2,3,4}-inventory.md` **字节必须不变**（`git status docs/relay/` 干净可证）。

### 5.2 首个 link 的处置与重起

1. **终止首个 link 的理由**：产物名未修正（第 1 环保留证据阶段，产物尚未落盘）；终止进程树 = sidecar `603200` + 驱动 `636960` + supervisor `630688`，已逐个确认不存在；锁已 `-Action release`（`LOCK_RELEASED holder=bf25317f-…` ⇒ 复核 `LOCK_FREE`）。
2. **会话 id 轮换**：Claude Code Haha 侧车服务端会把用过的 id 登记为「在用」⇒ 换全新 uuid `09d548f9-f6ac-4a95-bc53-26bada2e128a`；台账 `next_session_id` **经闸门**写入（patch `docs/relay/c49-next-session.json` → CAS sha `232BAEEE…` → commit，回显 `LEDGER_NEXT_SESSION_SET`），prompt 的 `RELAY_SESSION_ID` 与 completionRule 的 from 子句同步替换。
3. **台账状态**：终止首个 link 时台账仍是 bootstrap 态（`stages=[]`、`current_stage=1`、`status=running`）⇒ 直接**重起第 1 环**，**无需**重建台账、**无需**重跑启动器。

### 5.3 死证据分支的**真链实证**（判据一之三，提前坐实）

首个 attempt：`a-20261217-000134-3652181e` · stage=1 · session=`bf25317f-…` · **pid=603200（sidecar 子进程）** · **driver_pid=636960（驱动）** · state=`starting` ⇒ **C49 的「attempt 记 pid 与 driver_pid」在真链上落盘了**（不是探针，是真链）。

两进程被终止后实测 `relay-lock.ps1 -Action inflight-check -Stage 1`：

```
SPAWN_INFLIGHT stale stage=1 sid=bf25317f-… pid=603200 driver_pid=636960
attempt=a-20261217-000134-3652181e state=starting
reason=runtime_and_driver_processes_gone
hint=the_previous_attempt_is_provably_dead_a_new_claim_takes_the_stage_over
```

⇒ **「死证据自动接管」分支在真链上触发**：判定用双 pid 皆亡，排在 output 文件年龄规则之前 ⇒ 被杀死的驱动留下的新 output 不再被误判为活。

### 5.4 环 2 / 环 3 的追加登记要求

1. 重起第 1 环的 claim 应打出 `SPAWN_INFLIGHT_AUTO_CLEARED …`，且旧 attempt 在台账里应为 `state=cleared` / `ended_by=gate:auto-clear:…`，新 attempt 带 **pid>0 与 driver_pid>0** ⇒ 环 2 一并登记这两条。
2. 环 3 判据②「当前阶段 attempt 状态不再是 `starting`」的证据链因此有 **两个** attempt：#1（被终止、`state=cleared`）与 #2（在跑的 `starting→running/finished`）⇒ 两个都要登记，不得只报其一。

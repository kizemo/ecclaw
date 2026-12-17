# 阶段 3 · C49 起环装置修复 · 判据核对 + 门禁复跑（relay-03of04）

> 链：`relay-chain-20261217-000111` · 链标 `[1217-0001]` · 会话 `3417d66c-494a-44ec-bb7a-f5ff84332e6a`
> 本环写集：**仅本文件**（`docs/relay/stage-3-c49-inventory.md`）+ 台账闸门 patch 文件（`docs/relay/c49-stage3-*.json`）。**零 git 写 · 零装置字节改动 · 零产品码改动**。
> 编制时点：2026-12-17 00:19（Asia/Shanghai）。
>
> **本环结论（一句话）**：门禁四表逐项恒等全绿，但**验收判据 A5 / A6 不成立、A7（下一链首环）被现存的活 attempt 直接挡住** ⇒ 依计划文档 §3 红线 3「任何需要改装置的发现一律写 blocked + 证据」，**本链停链写 `blocked`**，不起第 4 环。

## 0. 台账校验（闸门前置）

| 判据 | 值 | 结论 |
|---|---|---|
| `status` | `running` | ✅ |
| `current_stage` | `3` | ✅ 等于本环 `RELAY_STAGE=3` |
| `max_stages` | `4` | ✅ `3 ≤ 4`，未触顶 |
| 台账 sha256（提交前读盘） | `5AF9D23ADDD1DBF7587DEA5ACADAACD67084A8995A984F563EA1458A38D67A20` | — |
| 链锁 | `LOCK_RENEWED holder=3417d66c-… heartbeat_at=2026-12-17T00:14:43 ttl_s=5400` | ✅ 本环持有 |

## 1. 写集清单（本环实际写入的文件）

| 文件 | 动作 | 说明 |
|---|---|---|
| `docs/relay/stage-3-c49-inventory.md` | **新建** | 本文件（链专属名，不碰 `docs/relay/stage-3-inventory.md` 历史归档件） |
| `docs/relay/c49-stage3-append.json` | **新建** | 台账闸门 patch（声明第 3 环） |
| `docs/relay/c49-stage3-blocked.json` | **新建** | 台账闸门 patch（`blocked_on_append` + `set_status=blocked` + 空 `next_session_id`） |

其余文件（装置三件、台账本体、prompt、计划文档、产品码、`task.md`、`README.md`）**本环一个字节未改**。

## 2. A5 · 链收官后 supervisor 是否在判据时间内退出 ⇒ ❌ **不成立**

### 2.1 观测方法

A5 的原始口径是「链 `status=done` 之后 ≤ 60 s 内 supervisor 消失」。链的 `status=done` 由**环 4** 写入，而**本环（环 3）尚未到收官时刻** ⇒ 严格意义的 A5 在本环无法直接观测。
本环采用**同机制的等价前推观测**：每个 link 的 supervisor 在**该 link 的工作交棒给下一 link 之后**必须收工退出（否则 supervisor 会无限累积、attempt 永不闭合）。
⇒ 若「交棒后 supervisor 不退出」成立，则「收官后 supervisor 在 60 s 内退出」在同一条代码路径上**必然不成立**。

### 2.2 实测（两次独立进程探针 · 只读）

链上三个 link 的 **supervisor / 驱动 / sidecar 三元组**全部**同时存活**：

| link | 会话 | supervisor（node） | 驱动（pwsh） | sidecar 子进程 | 交棒时刻（下一 link 的 supervisor 启动时刻） |
|---|---|---|---|---|---|
| link 1 | `09d548f9-…` | **767472**（起 00:05:42） | **773380**（起 00:05:46） | **776116**（起 00:05:49 · `claude-sidecar-… cli --app-root …`） | **00:09:00**（link 2 的 supervisor 858372 启动） |
| link 2 | `83aabb3c-…` | **858372**（起 00:09:00） | **775452**（起 00:09:01） | **861252**（起 00:09:05） | **00:12:57**（link 3 的 supervisor 964404 启动） |
| link 3 | `3417d66c-…`（本环） | 964404（起 00:12:57） | 973740（起 00:12:57） | 951344（起 00:13:00） | — |

探针 1（**00:16:48**）：九个进程**全部存活**。
探针 2（**00:19:10**）：link 1 与 link 2 的**六个进程仍全部存活**。

⇒ link 1 的三元组在交棒后已存活 **10 分 10 秒**（远超 60 s 判据窗口 **9.7 倍**）；link 2 的存活 **6 分 13 秒**。

### 2.3 机制定位（依据盘上代码，未改任何字节）

- 驱动 `docs/relay/relay-spawn.ps1:231-257`：收工判据是 **`$proc.HasExited`**（子进程退出）+ 3 s 静默宽限；管道 EOF 不再作为判据。
- 驱动 `:199-202`：`OnProcessStart` 把**直接子进程 pid** 交给调用方记录（attempt 的 `pid` 字段）。
- supervisor `tools/relay-supervisor.cjs:369`：异步 spawn 驱动；`:405` `child.on('exit')` ⇒ 3 s 后收工；`:386-388` 收工时 destroy 两条流。

**实测结论**：驱动的直接子进程 = **cc-haha sidecar 的 `cli` 进程**（attempt 的 `pid` 字段 = 776116 / 861252 / 951344，进程名与命令行均已核对）。该子进程在**其所属 link 的回合结束、交棒给下一 link 之后仍不退出** ⇒
- `$proc.HasExited` 恒为 false ⇒ 驱动永远走不到 3 s 静默宽限的 `break` ⇒ **驱动不收工**；
- supervisor 等的是驱动退出（`child.on('exit')`）⇒ **supervisor 不收工**；
- 驱动不收工 ⇒ `Close-Attempt`（`:605-612` / `:1062`）永远不执行 ⇒ **attempt 永远停在 `state=starting`**。

**旁证（输出文件）**：三个 link 的 `docs/relay/relay-spawn-output/<sid>.txt` **全部是 701 字节**，`LastWriteTime` 分别停在 **00:05:49 / 00:09:05 / 00:13:00**（= sidecar 启动时刻），此后**零增长** ⇒ sidecar 自启动横幅后再无任何输出。

**根因判定（待人工裁决，本环不实施）**：C49 装置修复（`2facba9`）把收工判据从「管道 EOF」换成「**子进程退出**」，解决的是「子进程已退但 worker 握住管道写端 ⇒ 驱动永久挂死」这一类；但在 **cc-haha 运行时里 sidecar 的 `cli` 子进程本身在回合结束后不退出** ⇒ 新判据的触发条件**从不满足**，挂死形态**未被消除**，只是从「管道挂死」变成「子进程不退出挂死」。
⇒ **这是需要改装置的发现**（收工判据需再加一条「子进程不退出」时的兜底条件）⇒ 依红线 3 走 `blocked`。

## 3. A6 · 收官时当前阶段 attempt 状态不再是 `starting` ⇒ ❌ **不成立**

按环 2 §4.1 的双证据口径（**state + 双 pid 存活**）取证：

| attempt_id | stage | 会话 | pid | driver_pid | state | ended_at | ended_by | 双 pid 进程实测（00:19:10） |
|---|---|---|---|---|---|---|---|---|
| `a-20261217-000548-a739e0fe` | 1 | `09d548f9-…`（link 1） | 776116 | 773380 | **`starting`** | `""` | `""` | **两个都活着** |
| `a-20261217-000902-82b05b61` | 2 | `83aabb3c-…`（link 2） | 861252 | 775452 | **`starting`** | `""` | `""` | **两个都活着** |
| `a-20261217-001259-56b9fba1` | 3 | `3417d66c-…`（link 3 · 本环） | 951344 | 973740 | `starting` | `""` | `""` | 活着（本环在飞，正常） |

闸门复核（只读路径，`inflight-check` 在 live 分支不改文件）：

```
pwsh -File docs/relay/relay-lock.ps1 -Action inflight-check -Stage 1
→ exit 5
  SPAWN_REFUSED reason=stage_already_spawned stage=1 sid=09d548f9-… pid=776116
  attempt=a-20261217-000548-a739e0fe state=starting started_at=12/17/2026 00:05:48

pwsh -File docs/relay/relay-lock.ps1 -Action inflight-check -Stage 2
→ exit 5
  SPAWN_REFUSED reason=stage_already_spawned stage=2 sid=83aabb3c-… pid=861252
  attempt=a-20261217-000902-82b05b61 state=starting started_at=12/17/2026 00:09:02
```

⇒ **link 1 的回合早已结束（00:09:00 交棒），但它的 attempt 至今仍停在 `starting`**；link 2 同理。
⇒ 推论：**链收官时（环 4 之后）当前阶段的 attempt 必然仍是 `starting`** ⇒ **A6 不成立**。

> 注：`state=starting` 覆盖整个在飞期（环 2 §4.2 已坐实：装置**没有** `running` 中间态），终态仅由 `Close-Attempt` 一次性写入 ⇒ 本环三张 `starting` 记录与「link 已结束但没人收工」完全吻合，**不是**观察时点太早。

## 4. A7 · 新链第一环 `inflight-claim` exit 0 ⇒ ⚠️ **本链首环 ✅ / 下一链首环 ❌（被现存活 attempt 直接挡住）**

按环 2 §4.3 的口径（`SPAWN_INFLIGHT_CLAIMED` 不落盘 ⇒ 用**持久证据**：claim 分支新建的 attempt 记录）取证：

| 场景 | 证据 | 判定 |
|---|---|---|
| **本链首环（link 1）** | attempt `a-20261217-000134-3652181e`（stage=1 · sid=`bf25317f-…` · **pid=603200** · **driver_pid=636960**）被创建 ⇒ claim 分支执行过；该 link 随后真的跑起来并完成取证 | ✅ claim 走过 CLAIMED 分支并放行 |
| **本链首环（重起后的 link 1）** | 第一次 claim `a-20261217-000544-f6743f1b`（**pid=0 / driver_pid=0 / state=failed**）⇒ **子进程没起来 ⇒ 这次 claim 未成功**；紧接着第二次 claim `a-20261217-000548-a739e0fe` 成功（pid>0 / driver_pid>0） | ✅ 最终 exit 0（期间有一次失败重试，见 §7.3） |
| **本链 link 2 / link 3** | `a-20261217-000902-82b05b61`（stage=2 · pid>0 · driver_pid>0）、`a-20261217-001259-56b9fba1`（stage=3 · pid>0 · driver_pid>0） | ✅ 每环 claim 均 exit 0 |
| **下一链第一环（stage=1）** | **stage 1 仍被本链的活 attempt `a-20261217-000548-a739e0fe` 占用**（pid 776116 活着）⇒ 任何新链对 stage 1 的 claim 都会走 `stage_already_spawned` 拒绝分支。**本环已实测该拒绝形态**：`inflight-check -Stage 1` ⇒ `SPAWN_REFUSED reason=stage_already_spawned …` + **exit 5** | ❌ **exit ≠ 0** |

⇒ **A7 在「下一链」语义下不成立**，且不是预测而是**可复现的实测形态**（同一分支、同一 stage、同一拒绝码）。

## 5. A8 · 门禁四表复跑并逐项登记差异来源 ⇒ ✅ **逐项恒等**

| # | 门禁 | 命令 | 基线（计划 §1.3 / C48 收官） | 本环实测 | 判定 | 差异来源 |
|---|---|---|---|---|---|---|
| 1 | 接力链闸门自测 | `node tools/relay-chain-guard.cjs --selftest` | 46 / 46 | **46 / 46** | 恒等 ✅ | 无 |
| 2 | capture 编码自测（CJS） | `node tools/relay-capture-encoding-selftest.cjs` | 237 / 0 | **237 / 0**（含 E14 组 6 条） | 恒等 ✅ | 无 |
| 3 | capture 编码自测（PS） | `pwsh -NoProfile -File tools/relay-capture-encoding-selftest.ps1` | 215 / 0 | **215 / 0** | 恒等 ✅ | 无 |
| 4 | PS 解码自测 | `node tools/ps-decode-selftest.cjs` | 35 / 0 | **35 / 0** | 恒等 ✅ | 无 |
| 5 | 接线核查 | `node tools/relay-wiring-check.cjs --json` | `action=ok checks=12` | **`action=ok` · `checks` 12 项**逐项 `"ok":true` | 恒等 ✅ | 无 |

**判定：5 / 5 逐项恒等，零差异 ⇒ 无差异来源需登记。**
补充：本次 wiring 渲染出的命令与本链 prompt 内嵌命令逐字一致（`node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -Model MiniMax-M3.1-Flash -PromptFile … -Execute -AdoptLock`），`render_match` 通过。

## 6. A9 · L1 基线不变 ⇒ ⚠️ **未跑**（理由与开放项如实登记）

| 项 | 内容 |
|---|---|
| 权威基线 | `docs/relay/l1-baseline-c48.md` = **112 套 / 3507 PASS / 0 FAIL / 5 SKIP**（C48 收官实测） |
| 本环是否跑全量 | **没跑** |
| 理由 1（变更面为空） | 本链**零产品码改动**：`git status --porcelain --untracked-files=all` 中**没有任何 `src/` `electron/` `resources/mcp/` 下的 tracked 文件**；唯一的 tracked 改动是 ` M task.md`（见 §7.2，人工激活会话 00:10 写入的 C49 增量记录，**非链环写**）。⇒ L1 的被测对象与 C48 基线**逐字节相同**，不存在回归面 |
| 理由 2（结论已定） | A5/A6 已判不成立 ⇒ 链的结论是 `blocked`，L1 结果**不改变**链的裁决；且全量 L1 单跑约 **39 分钟**（C48 实测），在本环 ctx 已用 74% 的情况下跑完再写结论，有**触发 ctx 硬闸、把收尾一起拖垮**的风险 |
| 开放项 | **A9 未验** ⇒ 登记为交人工的开放项：若后续链要「以 L1 全绿为收官前提」，须在**收官链**独占跑一次并核对 112/3507/0/5；本环**不宣称** L1 绿 |

## 7. 其他取证

### 7.1 A10 · 链内零 git 写

`git status --porcelain --untracked-files=all`（本环只读执行）：

```
 M task.md
?? docs/plan-relay-c49.md
?? docs/relay.json
?? docs/relay/c49-next-session.json
?? docs/relay/c49-stage1-append.json
?? docs/relay/c49-stage1-done.json
?? docs/relay/c49-stage2-append.json
?? docs/relay/c49-stage2-done.json
?? docs/relay/stage-1-c49-inventory.md
?? docs/relay/stage-2-c49-inventory.md
?? launch-ecclaw.vbs
?? resources/mcp/canvas-server.mjs
?? src/logo_ec.psd
```

⇒ 链环产物**全部 untracked**；**无一条链环产生的 tracked 改动** ⇒ 链内零 git 写成立。

### 7.2 ` M task.md` 的来源判定（防止误读为链环写）

`git diff task.md` 实测 = **+24 行**，内容是 **2026-12-17 00:10 · C49 增量**（死证据分支落地 + commit/push 记录 + C49 链已起的起链记录），落款与起链记录的时点（00:01 起链 / 00:10 写 task.md）**晚于环 1 的取证时点（00:06）**。
环 1 §2 的工作树快照（00:06）**不含** `task.md` ⇒ 该改动发生在环 1 之后、且内容是**人工激活会话**的动作（起链后补记），**不是任何链环写的**。
⇒ 归类：**人工会话的 tracked 改动**，非链环写；本环只如实登记，**不改、不提交、不回退**（提交属人工验收点）。

### 7.3 本链 attempt 全表（含两个必须登记的 attempt）

| attempt_id | stage | pid | driver_pid | state | ended_by | 登记要点 |
|---|---|---|---|---|---|---|
| `a-20261217-000134-3652181e` | 1 | 603200 | 636960 | `cleared` | `gate:auto-clear:runtime_and_driver_processes_gone` | **死证据自动接管签名**（A4 的持久证据） |
| `a-20261217-000544-f6743f1b` | 1 | 0 | 0 | `failed` | `09d548f9-…` | **一次 claim 失败**（子进程没起来 ⇒ 无 pid 可记 ⇒ 记 0 是正确的）；**不是**「记 pid 失效」 |
| `a-20261217-000548-a739e0fe` | 1 | 776116 | 773380 | **`starting`** | `""` | link 1 已交棒（00:09:00）仍 `starting` ⇒ A6 反证 |
| `a-20261217-000902-82b05b61` | 2 | 861252 | 775452 | **`starting`** | `""` | link 2 已交棒（00:12:57）仍 `starting` ⇒ A6 反证（第二个） |
| `a-20261217-001259-56b9fba1` | 3 | 951344 | 973740 | `starting` | `""` | 本环在飞 |

（计划文档 §5.4 要求「两个 attempt 都要登记」：这里按要求登记了 **link 1 与 link 2 的在飞 attempt**，并额外登记了 claim 失败那次。）

## 8. 结论与处置

| 判据 | 判定 | 依据 |
|---|---|---|
| A1 attempt 记 pid > 0 | ✅（环 2 坐实） | — |
| A2 attempt 记 driver_pid > 0 | ✅（环 2 坐实） | — |
| A3 闸门判活 live | ✅（环 2 坐实） | — |
| A4 死证据自动接管分支已触发 | ✅ | `ended_by=gate:auto-clear:runtime_and_driver_processes_gone` |
| **A5 supervisor 在判据时间内退出** | ❌ **不成立** | §2：link 1 交棒后 10m10s，supervisor/驱动/sidecar 六进程仍在 |
| **A6 收官时 attempt ≠ starting** | ❌ **不成立** | §3：link 1 / link 2 的 attempt 交棒后仍 `starting` |
| **A7 新链首环 claim exit 0** | ❌ **不成立**（下一链语义） | §4：stage 1 被活 attempt 占用，实测拒绝分支 exit 5 |
| A8 门禁四表逐项恒等 | ✅ | §5：5/5 恒等，零差异 |
| A9 L1 基线不变 | ⚠️ **未跑**（开放项） | §6：零产品改动 + 链结论已定 |
| A10 链内零 git 写 | ✅ | §7.1 |

### 8.1 处置（依计划文档 §3 红线 3 + 环 2 §7 交底）

> 计划 §3 红线 3：**「不改装置字节（本链是验收链，不是修复链）—— 任何需要改装置的发现一律写 `blocked` + 证据。」**
> 环 2 §7 交底：**「环 3 须额外留意 §4.1 的风险：若 A6 因『sidecar 未退 ⇒ attempt 停在 starting』而不成立，写 blocked 并附证据，不得自行改装置（红线 3）。」**

⇒ 本环命中该条预登记的停链条件 ⇒ **台账写 `status=blocked` + `blocked_on_append` + 空 `next_session_id`，释放链锁，不起第 4 环**。

### 8.2 交人工的裁决项（**本环不实施、不改装置字节**）

1. **收工判据的兜底条件**：当「子进程（cc-haha sidecar `cli`）不退出」时，驱动以什么条件收工？候选（**均属装置语义变更，待人工裁决**）：
   - 以「输出流静默 ≥ N 秒」为第二判据（当前驱动只在**子进程已退**后才用 3 s 静默宽限）；
   - 以「会话在 cc-haha 侧的回合完成信号」为收工信号（需 cc-haha 运行时提供可判定的退出语义）；
   - 由驱动在回合结束（prompt 已交付）后主动**结束子进程**（收工即终止子树）——与「孤儿回收只结束进程树不碰文件与 git」的既有纪律一致。
2. **stage 1 的活 attempt 处置**：在装置修好前，`a-20261217-000548-a739e0fe`（pid 776116 / driver 773380）与 `a-20261217-000902-82b05b61`（pid 861252 / driver 775452）**会持续挡住 stage 1 / stage 2 的 claim** ⇒ **下一链起链前必须人工处置**（`relay-lock.ps1 -Action inflight-clear`，或先终止这两个残留三元组再 clear）。**本环未执行任何 clear**（纪律：先证明死、再清；此处它们**活着**，人工决定何时收工）。
3. **README 5.199 / task.md 第一百九十二阶段 / 台账收官 `status=done` / 释放锁**：属**环 4** 的写集与动作，本链**未执行**（链已 blocked）。是否由人工补记、或由后续链（C50）承接，请人工裁决。
4. **A9（L1 全量）**：未验 ⇒ 后续收官链若以 L1 绿为前提，须独占跑一次。

## 9. 红线自检

- ✅ 零 git 写（本环未执行任何 git 写命令；`git status` / `git diff` 为只读）。
- ✅ 零装置字节改动（`tools/relay-supervisor.cjs` / `docs/relay/relay-spawn.ps1` / `docs/relay/relay-lock.ps1` 本环一个字节未碰；sha256 见环 1 §2）。
- ✅ 零产品码改动。
- ✅ 产物用链专属名 `stage-3-c49-inventory.md`；历史归档件 `docs/relay/stage-3-inventory.md` 未触碰。
- ✅ 未删任何仓内文件；未改计划文档内容；未提问。
- ✅ 未调用 `session_create` / `CreateSession`。
- ✅ 未执行 `inflight-clear`（活 attempt 处置属人工裁决项，本环只取证）。
- ✅ 观测全部只读（`inflight-check` 在 live 分支不改文件；`Get-Process` 只读；门禁自测只写 `C:\Temp\`）。

## 10. 交接

- 本环结论：**A5 / A6 / A7 不成立 ⇒ 链停链 `blocked`**；门禁四表全绿、零产品改动、链内零 git 写。
- 台账动作：`append_stage`（第 3 环）+ `blocked_on_append` + `set_status=blocked` + 空 `next_session_id`（**两笔 patch**）。
- 链锁：`relay-lock.ps1 -Action release -SessionId 3417d66c-494a-44ec-bb7a-f5ff84332e6a`。
- **不起第 4 环**（`relay-04of04` 不启动；`docs/relay/next-relay-prompt.txt` 本环不改写）。

# 阶段 2 · C49 起环装置修复 · 链内观测（relay-02of04）

> 链：`relay-chain-20261217-000111` · 链标 `[1217-0001]` · 会话 `83aabb3c-afce-4af0-9160-91d6bfec67f3`
> 本环写集：**仅本文件**（`docs/relay/stage-2-c49-inventory.md`）。**零 git 写 · 零装置字节改动 · 零产品码改动**。
> 编制时点：2026-12-17 00:10（Asia/Shanghai）。

## 0. 台账校验（闸门前置）

| 判据 | 值 | 结论 |
|---|---|---|
| `status` | `running` | ✅ |
| `current_stage` | `2` | ✅ 等于本环 `RELAY_STAGE=2` |
| `max_stages` | `4` | ✅ `2 ≤ 4`，未触顶 |
| 台账 sha256（提交前读盘） | `D0D4E820692A9FE7784395ECF20F2B7F890F37CE77B838916EE9655E37909A3B` | 与环 1 提交后一致（期间无他人写） |
| 链锁 | `LOCK_RENEWED holder=83aabb3c-… heartbeat_at=2026-12-17T00:10:37 ttl_s=5400` / 复核 `LOCK_STATE state=LIVE holder=83aabb3c-… prev_holder=09d548f9-…` | ✅ 本环持有 |

## 1. 写集清单（本环实际写入的文件）

| 文件 | 动作 | 说明 |
|---|---|---|
| `docs/relay/stage-2-c49-inventory.md` | **新建** | 本文件（链专属名，不碰 `docs/relay/stage-2-inventory.md` 历史归档件） |
| `docs/relay/c49-stage2-done.json` | **新建** | 台账闸门 patch（一次性中间产物，随环 3 起清理） |

其余文件（装置三件、台账、prompt、计划文档、产品码）**本环一个字节未改**。

## 2. 链内在飞 attempt（本环观测主体）

读 `docs/relay/.spawn-inflight.json`（读取于 2026-12-17 00:09:05 之后）+ 进程探针（`Get-Process`）+ 闸门 `inflight-check`。

本链（`chain_id=relay-chain-20261217-000111`）相关的四个 attempt：

| attempt_id | stage | session | pid | driver_pid | state | ended_by | 进程实测 |
|---|---|---|---|---|---|---|---|
| `a-20261217-000134-3652181e` | 1 | `bf25317f-…`（**首个被终止的 link**） | `603200` | `636960` | `cleared` | `gate:auto-clear:runtime_and_driver_processes_gone` | 均已不存在（环 1 已实测） |
| `a-20261217-000544-f6743f1b` | 1 | `09d548f9-…`（环 1 首次 claim） | `0` | `0` | `failed` | `09d548f9-…` | — |
| `a-20261217-000548-a739e0fe` | 1 | `09d548f9-…`（环 1 在飞） | `776116` | `773380` | **`starting`**（至今） | `""` | **两进程均仍存活**（见 §4.1） |
| `a-20261217-000902-82b05b61` | **2** | `83aabb3c-…`（**本环**） | **`861252`** | **`775452`** | **`starting`**（在飞） | `""` | **两进程均存活** |

## 3. 判据逐条取证（环 1 §4 判据表 A1–A4）

### A1 · 本链 attempt 记录 `pid > 0` ⇒ ✅ 坐实

本环 attempt `a-20261217-000902-82b05b61` 的 `pid=861252`。
进程探针实测该 pid **是一个活进程**：

```
Id ProcessName                           StartTime
-- -----------                           ---------
861252 claude-sidecar-x86_64-pc-windows-msvc 2026/12/17 0:09:05
```

⇒ 不只是「字段有数字」，而是**该 pid 确实指向本链的 cc-haha sidecar 进程**（进程名与本运行时一致，起始时刻 00:09:05 与 attempt `started_at=00:09:02` 吻合）。

### A2 · 本链 attempt 记录 `driver_pid > 0` ⇒ ✅ 坐实

`driver_pid=775452`。进程探针实测：

```
775452 pwsh   2026/12/17 0:09:01
```

⇒ 该 pid 是**驱动进程本体**（`relay-spawn.ps1` 的 pwsh 宿主），起于 00:09:01（早于 sidecar 3~4 秒，符合「驱动先起、子进程后起」次序）。

⇒ **A1 + A2 合起来坐实「attempt 记 pid 与 driver_pid」在真链上真实落盘，且两个 pid 都指向活的真实进程**（B49 双 pid 判活的前提成立）。

### A3 · 闸门判活为 `live` ⇒ ✅ 坐实

```
pwsh -File docs/relay/relay-lock.ps1 -Action inflight-check -Stage 2
→ exit 5
  SPAWN_REFUSED reason=stage_already_spawned stage=2 sid=83aabb3c-afce-4af0-9160-91d6bfec67f3
    pid=861252 attempt=a-20261217-000902-82b05b61 state=starting started_at=12/17/2026 00:09:02
```

**口径澄清（环 1 判据表写的是「输出为 live」）**：盘上装置里 `live` 分支**不打印字面量 `live`**，而是打印 `SPAWN_REFUSED reason=stage_already_spawned` 并 `exit 5`（`docs/relay/relay-lock.ps1:749-752`）。三态的**判别特征**是：

| 判活态 | 装置输出 | 退出码 | 本环实测 |
|---|---|---|---|
| `live` | `SPAWN_REFUSED reason=stage_already_spawned …` | 5 | ✅ **本环即是此支** |
| `suspect` | `SPAWN_INFLIGHT suspect … hint=the_attempt_is_quiet_but_not_proven_dead…` | 5 | 未出现 |
| `dead`（死证据） | `SPAWN_INFLIGHT stale … reason=runtime_and_driver_processes_gone` | 3 | 未出现 |
| `dead`（无死证据） | `SPAWN_INFLIGHT stale … hint=…clear_it_with_-Action_inflight-clear` | 3 | 未出现 |

⇒ **本环判活 = `live`，A3 达成**。且该判定走的是**强证据支**（`pid=861252` 进程存在 ⇒ `:339` 直接 `return 'live'`），不是「output 文件年龄 ≤ 阈值」的弱支。

### A4 · 死证据分支在真链上已触发 ⇒ ✅ 坐实（沿用环 1 的盘上证据）

`a-20261217-000134-3652181e`：`state='cleared'`、`ended_by='gate:auto-clear:runtime_and_driver_processes_gone'`。
这就是自动接管分支的签名（`relay-lock.ps1:805-812` 写 `ended_by='gate:auto-clear:' + $proof`）。

**环 2 的补充观测**：同一分支对**环 1 自己的在飞 attempt** 目前**尚未触发**——因为它的双 pid 都还活着（§4.1）。

## 4. 链内观测的额外发现（如实登记 · 不替环 3 下结论）

### 4.1 【对判据 A6 有直接影响】环 1 的 attempt 在环 1 结束后仍停在 `starting`

观测时刻 00:09:05 之后（本环 claim 时刻）：

```
attempt a-20261217-000548-a739e0fe  stage=1  state=starting  ended_at=""  ended_by=""
进程实测：776116 claude-sidecar-…（起 00:05:49）**仍存活**
          773380 pwsh               （起 00:05:46）**仍存活**
```

而环 1 已在 **00:07:44** 正常收尾（台账 `stages[0].status=done` · `finished_at=00:07:44`），并已成功起出本环。
⇒ 即：**环 1 的 link 结束了，但它自己的 attempt 既没被 `Close-Attempt` 闭合（`relay-spawn.ps1:605-612` / `:1062`），其 sidecar 与驱动进程也还没退出。**

机制推断（依据盘上代码，未改任何字节）：驱动以「子进程 exit」为终止判据（`:233` `$proc.HasExited`），sidecar 不退出 ⇒ 驱动不收工 ⇒ attempt 停在 `starting`。这与 `docs/relay/relay-spawn-output/09d548f9-…txt` 只有 **701 字节**、且 `LastWriteTime` 停在 **00:05:49**（启动时刻，此后未再增长）互相印证：输出文件早已不再移动。

**对判据 A6 的风险提示**（环 3 须重点核对，勿当已达成）：
判据 A6 = 「收官时当前阶段 attempt 状态**不再是** `starting`」。若收官时仍存在「link 已结束但 sidecar 未退 ⇒ attempt 停在 `starting`」的情形，A6 可能**不成立**。
⇒ 环 3 取证时必须**同时看两个东西**：① 收官时刻当前阶段 attempt 的 `state`；② 该 attempt 的双 pid 是否仍存活。两者合起来才能判定「真的闭合了」还是「只是没人收工」。

### 4.2 判据口径修正：设备**没有** `running` 中间态

计划文档 §2 环 2 写「状态机从 `starting` 走到 `running/finished`」。盘上实测：attempt 的 `state` 只会取 `starting` / `finished` / `failed` / `cleared` 四值；**没有 `running`**。
`state='starting'` 覆盖整个在飞期，终态在收工那一刻由 `Close-Attempt` 一次性写入。
⇒ 环 2 / 环 3 的「状态机」判据应按 **`starting` → 终态**（`finished`/`failed`/`cleared`）理解，不要找 `running`。

### 4.3 判据 A7 的**持久证据**在哪（供环 3 用）

`SPAWN_INFLIGHT_CLAIMED` / `SPAWN_INFLIGHT_AUTO_CLEARED` 这两句由 `relay-lock.ps1:845` / `:805-812` 打印，经驱动的 `Say()`（`relay-spawn.ps1:588`）只进**控制台 stdout**，**不落盘**（`docs/relay/relay-spawn-output/*.txt` 全库 grep 无此串；这些文件只存 sidecar 启动横幅，实测均 701 字节）。
⇒ 环 3 取 A7 证据时**不要指望 stdout 文件**，应改用**持久证据**：
**新 attempt 记录本身被创建出来**（`.spawn-inflight.json` 里出现 `stage=N` + 新 `session_id` + 新 `attempt_id`）即等价于 claim 走过 `SPAWN_INFLIGHT_CLAIMED` 分支并 exit 0 —— 因为该 attempt 记录正是在该分支里写下的（`relay-lock.ps1:845` 同处新建 attempt）。
本链已有该持久证据：`a-20261217-000902-82b05b61`（stage=2 · sid=`83aabb3c-…` · `pid=861252` · `driver_pid=775452`）。
A4 的持久证据同理 = `ended_by='gate:auto-clear:runtime_and_driver_processes_gone'` 字段。

### 4.4 `a-20261217-000544-f6743f1b` 的 `pid=0` 不是缺陷

`pid=0 / driver_pid=0 / state=failed`：该 attempt 是环 1 的**首次 claim**，子进程**根本没起来** ⇒ 无 pid 可记 ⇒ 记 0 是正确的（无进程 ⇒ 无 pid）。
⇒ 这是「一次尝试失败」，**不是**「记 pid 失效」。判读 A1/A2 时不可混为一谈（环 1 §5 已提示，此处由本环的进程探针再次坐实：`a-20261217-000548-a739e0fe` 与 `a-20261217-000902-82b05b61` 两个真起来了的 attempt 都带活 pid）。

## 5. 本环未做 / 留给后环的事（如实登记）

1. **未跑门禁四表**（guard / capture / ps-decode / wiring）⇒ A8 留给环 3。
2. **未跑 L1 回归** ⇒ A9 留给环 3。
3. **未观测 supervisor 退出时刻** ⇒ A5 留给环 3（判据时间 = 链 `status=done` 之后 ≤ 60 s）。
4. **未验证 A7 的「新链」场景** ⇒ A7 留给环 3（新链首环 claim；本环只是本链第二环的 claim）。
5. **A6 未判** ⇒ 留给环 3，且须按 §4.1 的两点（state + 双 pid 存活）合并取证。
6. **会话标题**：本运行时（cc-haha CLI 驱动）**无 `--title` 通道** ⇒ 下一环标题无法由链内设定；链序由台账 `current_stage` + `sessions[]` + `RELAY_LINK` 保证。（与环 1 §6.5 同因，如实登记，不假装已命名。）

## 6. 红线自检

- ✅ 零 git 写（本环未执行任何 git 写命令；`git status` 为只读）。
- ✅ 零装置字节改动（三件 sha256 见环 1 §2，本环未触碰）。
- ✅ 零产品码改动。
- ✅ 产物用链专属名 `stage-2-c49-inventory.md`；历史归档件 `docs/relay/stage-2-inventory.md` 未触碰。
- ✅ 未删任何仓内文件；未改计划文档内容；未提问。
- ✅ 未调用 `session_create` / `CreateSession`。
- ✅ 观测全部用**只读**命令（`inflight-check` 在 stale 路径亦不改文件；`Get-Process` 只读）。

## 7. 下一环交接

- 下一环：`relay-03of04` · 会话 id `3417d66c-494a-44ec-bb7a-f5ff84332e6a`（经闸门写入台账 `next_session_id`）。
- 下一环产物：`docs/relay/stage-3-c49-inventory.md`。
- 下一环任务（判据核对 + 门禁复跑）：**A5**（supervisor 在 `status=done` 后 ≤60 s 退出）· **A6**（收官时当前阶段 attempt ≠ `starting`，须按 §4.1 双证据取）· **A7**（新链首环 claim，证据按 §4.3 取持久版）· **A8**（门禁四表复跑并登记差异来源）· **A9**（L1 基线 = 112/3507/0/5）。
- ⚠️ 环 3 须额外留意 §4.1 的风险：若 A6 因「sidecar 未退 ⇒ attempt 停在 starting」而不成立，**写 blocked 并附证据**，不得自行改装置（红线 3）。

## 8. 交接完成后的收尾观测（写本节时实测 · 2026-12-17 00:13）

### 8.1 下一环已正常起动（交接完成）

| 判据 | 实测 |
|---|---|
| 下一环 attempt 已 claim | `session_id=3417d66c-494a-44ec-bb7a-f5ff84332e6a` · `stage=3` · `state=starting` · `started_at=00:12:59` · `pid=951344` · `driver_pid=973740` |
| 链锁已交出 | `LOCK_STATE state=LIVE holder=3417d66c-… prev_holder=83aabb3c-… age_s=9 ttl_s=5400` |
| 下一环 prompt 已接线 | `WIRING_CHECK action=ok checks=12`（与基线一致，见 §8.3） |

### 8.2 【新发现 · 影响 A1/A2 的判读口径】attempt 的 pid 存在「瞬态 0 窗口」

实测时间线（stage=3 的 attempt）：

- `00:12:59` claim 落盘瞬间：`pid=0`、`driver_pid=0`（**子进程此刻尚未起来**，无 pid 可记）
- 随后数秒：`pid=951344`、`driver_pid=973740`（已补写）

⇒ **判读 A1/A2 必须等子进程起来之后再取**；**一次读到 `pid=0` 不能直接判「记 pid 失效」**。
⇒ 这同时解释了 §4.4 的 `a-20261217-000544-f6743f1b`（`pid=0`）：它停在那个瞬态窗口里之后子进程**再没起来**，于是终态 `failed` 且 `pid=0` 合理。
⇒ 并且这是**第三次**在真链上坐实 A1/A2（前两次：本环 attempt `861252`/`775452`；环 1 attempt `776116`/`773380`）。

### 8.3 门禁四表中的 **wiring 一表已在本环复跑**

- `node tools/relay-wiring-check.cjs` → `WIRING_CHECK action=ok checks=12` ⇒ 与基线（计划文档 §1.3：`wiring action=ok checks=12`）**一致，无差异来源需登记**。
- 复跑动机（如实说明）：本环刚改写了 `docs/relay/next-relay-prompt.txt`（属本环写集的相邻动作，见 §8.4），**该检查即是对本环自己写出的下一环 prompt 的自检**，不属 A8 的正式四表复跑。
- **A8 的其余三表（guard 46/46 · capture 237/0 · ps-decode 35/0）本环未跑，仍全部留给环 3。**

### 8.4 本环对 `docs/relay/next-relay-prompt.txt` 的改写（属于交接动作，非装置改动）

- 依据：环 1 产物 §9.2 的先例（C38：改 7 处 + 交接段整体前推，`TARGET` / `STAGE PLAN` / `RULES` 正文不动）。
- 实改处：`RELAY_STAGE=2→3` · `RELAY_LINK=relay-02of04→relay-03of04` · `RELAY_ARTIFACT=stage-2→stage-3-c49-inventory.md` · `RELAY_SESSION_ID=83aabb3c-…→3417d66c-…` · CHAIN 头行 `link relay-02of04→relay-03of04` · 正文「You are relay stage 2→3」· 命名句「this link is relay-02of04→relay-03of04, the next one is relay-03of04→relay-04of04-…」· On-completion 段整体前推一步（`RELAY_STAGE=3→4` · `RELAY_LINK=relay-03of04→relay-04of04` · `stage-3→stage-4` · `3417d66c-…→<fresh uuid>` · 引号短语「relay stage 3→4」）。
- 改写后自检：12 项新增标记全部 `OK`；6 项旧标记（`RELAY_STAGE=2` / `relay-02of04` / `stage-2-c49-inventory.md` / `83aabb3c-…` / `relay stage 2` / 旧的 `to RELAY_LINK=relay-03of04,`）全部 `ok-gone`；`then start the next link with:` 与 `LAST STAGE:` 两句**保留在文件里**（删掉即 wiring check 失败）。
- ⚠️ 交接段原文在 `to` 一侧重复写了一次 `RELAY_LINK=`（`change RELAY_LINK=relay-02of04 to RELAY_LINK=relay-03of04`），按字面整体位移会得到 `to RELAY_LINK=relay-03of04`（自指、语义错）⇒ 本环按语义修正为 `change RELAY_LINK=relay-03of04 to RELAY_LINK=relay-04of04`。**环 3 前推时须注意同一处。**

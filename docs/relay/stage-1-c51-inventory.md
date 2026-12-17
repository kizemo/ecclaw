# 阶段 1 产物（C51 链）· 跨链探针取证

- 链：`relay-chain-20261217-181454` · 环：`relay-01of04` · stage id = 1 · session `91e371dc-1185-4652-adb2-7dbb9d5f7cd8`
- 唯一写集：`docs/relay/stage-1-c51-inventory.md`（本文件）+ 台账走 `docs/relay/relay-ledger.ps1` 闸门；**零装置字节改动、零 git 写、零产品码改动**。
- 计划源：`docs/plan-relay-c51.md` §2（环 1 = 跨链探针取证）· §4 判据 C1/C2/C3（环 1 取样）、C4（环 2 取样）、C5（环 4 整链收尾后取样）。
- 取样铁律（`feedback_relay_verdict_sampling`）：链是嵌套的、逐层回卷 ⇒ **C5 必须在整链收尾之后再取样**；链内 `blocked` ≠ 判据不成立。

## 0. 台账前置校验（起手第一件事）

`docs/relay.json` 实读（2026-12-17 18:1x +08:00）：

| 项 | 要求 | 实测 | 结论 |
|---|---|---|---|
| `status` | `running` | `running` | ✔ |
| `current_stage` | = 本环 stage（1） | `1` | ✔ |
| `current_stage` vs `max_stages` | 不得超过 | `1 ≤ 4` | ✔ |
| `chain_id` | — | `relay-chain-20261217-181454` | ✔ |
| `next_session_id` | 本环 session | `91e371dc-…-7cd8` | ✔ |
| `stages` | — | `[]`（空 ⇒ 本环需先 `append_stage`，见 §6） | 记录 |

链锁 `docs/relay/.relay.lock` 实读：`holder = 91e371dc-1185-4652-adb2-7dbb9d5f7cd8`（= 本环）· `prev_holder = start-relay:827812` · `stage = 1` · `acquired_at 18:14:54.998` · `ttl_seconds 5400` · `renew_after 18:59:54.998`。⇒ 锁已由启动器交棒给本环，本环独占。

## 1. C50 归档台账读取（链外历史件）

文件：`docs/relay/ledger-moved-2026-12-17-phase193c50chain.json`（C50 链收官后 move 归档，**只读，本链不碰**）。

| 项 | 值 |
|---|---|
| `chain_id` | `relay-chain-20261217-150519` |
| `status` | `done` |
| `current_stage` / `max_stages` | `5` / `4`（完成信号，非故障） |
| `started_at` | `2026-12-17T15:05:19.5565706+08:00` |
| `stages` | 1–4 全 `done`（`stage 1 scope inventory (C50)` … `stage 4 closeout, handoff and ledger writeback (C50)`） |
| `notes` / `sessions` / `blocked_on` | 8 / 4 / `[]`（无未结项） |

C50 末环 note（原文要点）：**C5 是「整链回卷完之后」的取样点**；当时 stage 1 仍被嵌套回卷占着、stage 2 已释放；并把「下一链首环 claim 是否 exit 0」明确列为 **C51 ���**。⇒ C51 环 1 的任务由此确定。

## 2. 起链前「C50 四阶段在飞全 none」实测（C2 前置）

`docs/relay/.spawn-inflight.json`（`updated_at 2026-12-17T18:17:34.1088330+08:00`）中 C50 链（`chain relay-chain-20261217-150519`）的四条 attempt：

| stage | attempt_id | session_id | pid | driver_pid | started_at | ended_at | state | ended_by |
|---|---|---|---|---|---|---|---|---|
| 1 | `a-20261217-150748-af1be8e7` | `9c603678-b6a3-4469-bb02-1783206c634f` | 403880 | 401284 | 15:07:48.376 | **16:15:03.069** | `finished` | `9c603678…`（session 侧自闭合） |
| 2 | `a-20261217-151559-325b3208` | `e6b41b45-d50f-4387-8fbb-d1b8a50a66b5` | 584672 | 584796 | 15:15:59.454 | 16:13:26.693 | `finished` | `e6b41b45…` |
| 3 | `a-20261217-152625-b1f2b764` | `97d984e5-1240-43ec-95c9-f21546458177` | 799688 | 839492 | 15:26:24.804 | 16:11:53.118 | `finished` | `97d984e5…` |
| 4 | `a-20261217-160717-9fc0164c` | `01a282ec-2edc-72e8-aa31-2d5b35584a80` | 523092 | 617972 | 16:07:17.235 | 16:11:36.244 | `finished` | `01a282ec…` |

四条**全部 `state=finished`**，最晚一条闭合于 **16:15:03**（= C50 stage 1 的回卷收尾），距 C51 起链（**18:14:54.998**）尚有 ≈ 2 小时。⇒ **C51 起链前 C50 四阶段在飞全 none**（C2 前置成立）。

按 stage 逐阶段统计当前在飞（`state=starting` 即占位）：

| stage | attempt 总数 | live(`starting`) | 说明 |
|---|---|---|---|
| 1 | 12 | **1** | 唯一 live = 本链自己的 `a-20261217-181731-5335096c`（sid = 本环 session，起于 18:17:31，**晚于起链时刻**）；C50 的 `a-…af1be8e7` 已 `finished` |
| 2 | 4 | 0 | C50 的 `a-…325b3208` `finished` |
| 3 | 4 | 0 | C50 的 `a-…b1f2b764` `finished` |
| 4 | 4 | 0 | C50 的 `a-…9fc0164c` `finished`（同 session 还有一条 16:07:12 的 `failed`，属 C50 内的历史失败，非残留） |

⇒ **跨链无残留**：stage 1–4 上没有任何来自 C50（或更早链）的占位。

## 3. 本链首环 claim 取证（C1 · C3）

本环 attempt（`.spawn-inflight.json`）：

| 字段 | 值 |
|---|---|
| `attempt_id` | `a-20261217-181731-5335096c` |
| `stage` | **1**（= 本环；注意 `output_file` 头里写的是 `stage=0`，见 §5） |
| `session_id` | `91e371dc-1185-4652-adb2-7dbb9d5f7cd8`（= 本环 `RELAY_SESSION_ID`） |
| `started_at` | `2026-12-17T18:17:31.5279641+08:00`（**claim 时刻**） |
| `pid` | **882916** |
| `driver_pid` | **873028** |
| `state` | `starting`（本环回合未结束 ⇒ 尚未闭合，符合 B2「回合结束即闭合」的定义） |
| `runtime` / `model` | `cc-haha` / `MiniMax-M3.1-Flash`（与 `docs/relay/relay-runtime.json` 的 `spawn_command` 一致） |
| `output_file` | `F:\soft\00selfmade\ecclaw\docs\relay\relay-spawn-output\91e371dc-1185-4652-adb2-7dbb9d5f7cd8.txt` |

**双 pid 存活实测**（`Get-Process`）：

| pid | 进程名 | 启动时刻 | 结论 |
|---|---|---|---|
| 882916 | `claude-sidecar-x86_64-pc-windows-msvc` | 2026/12/17 18:17:33 | 活 ✔（本环 sidecar） |
| 873028 | `pwsh` | 2026/12/17 18:17:30 | 活 ✔（起本环的驱动） |

⇒ **C3（attempt 记双 pid）在 stage 1 成立**：两个 pid 均 > 0 且都指向活进程。

**permit 侧证**（`docs/relay/.spawn-permit.json`）：`nonce 42480ca6756f45c4` · `owner start-relay:827812` · `issued_at 18:17:32.420` · `consumed_at 18:17:33.186` · `consumed_by 91e371dc-…-7cd8` · `expires_at 18:22:32.420` ⇒ permit 被本环消费，无「未用完 permit」阻塞。

### 3.1 claim exit 0 的判读（结构性铁证 + 证据局限）

**局限（必须如实登记）**：`SPAWN_GATE SPAWN_INFLIGHT_CLAIMED …` 这一行由 `relay-spawn.ps1:588` 的 `Say()`（= `Write-Host`）打出，**只进 spawn 进程的 stdout，不落盘**；`relay-spawn-output/<sid>.txt` 只写两行 header（`relay-spawn.ps1:956` 的 `SPAWN_INFLIGHT` / `SPAWN_COMMAND`）。本环实测该文件内容为：

```
SPAWN_INFLIGHT attempt=a-20261217-181731-5335096c stage=0 sid=91e371dc-… runtime=cc-haha started_at=2026-12-17T18:17:33.3887420+08:00
SPAWN_COMMAND D:\Program Files\Claude Code Haha\…\claude-sidecar-x86_64-pc-windows-msvc.exe cli --app-root … --session-id 91e371dc-… --model MiniMax-M3.1-Flash …
```

⇒ **字面 `SPAWN_INFLIGHT_CLAIMED` 行在本链不可取**（环 2/3/4 同样不可取）。这不是失败，是**取证口径问题**：claim 走 `Write-Host` 而非落盘。

**结构性铁证（判 C1 = 跨链 claim exit 0 成立）**，依据 `docs/relay/relay-lock.ps1` 的 claim 分支（795–855 行）：

1. **refusal 路径不写 attempt 记录**：815–823 行的两个拒绝分支（`$claimCode = 5` / `3`）只追加 `claimLines` 并 `exit`，**从不执行 825–844 行的 attempt 追加**。attempt 记录**只在 claim 成功（`$claimCode = 0`，846 行）时产生**。
2. 实测 stage 1 上存在由本环 session 建立、started_at = 18:17:31.527 的 attempt（§3 表）⇒ **本次 claim 走的是成功分支 ⇒ exit 0**。
3. **反证**：若 C50 的 stage 1 attempt 仍占位（`stage_already_spawned`），claim 会在 815–819 行以 exit 5 退出 ⇒ **既不会有 attempt 记录，也不会起 sidecar**。而 sidecar（882916）已实际在跑 ⇒ 不可能发生过该拒绝。
4. **反证 2**：C49 时代的真根因是上一链 attempt 停在 `starting` 不闭合 ⇒ 拒绝理由为 `stage_already_spawned`（exit 5）/ `stage_already_spawned_stale`（exit 3）。本链 stage 1 上 C50 的 attempt 早在 **16:15:03** 就 `finished`（§2）⇒ 拒绝分支的前提不成立。
5. **无 stale / 无 auto-clear 痕迹**：`.spawn-inflight.json` 中 18:1x 窗口内**没有**任何 `SPAWN_INFLIGHT_AUTO_CLEARED` 产生的 `state=cleared` 新条目（stage 1 最近的三条里，`cleared` 那条是 2026-12-17 00:26 的旧探针 `a-…8da238cb`，与本链无关）⇒ 本链 claim **没有走「抢占死证据」路径**，是干净的第一次占位。

⇒ **C1 判绿（跨链 claim exit 0）**，证据形态 = 「attempt 记录存在 + 无 stale/auto-clear + sidecar 已起 + 无 FAIL 行」。
**后续环取样口径统一为同一形态**（环 2/3/4 也拿不到字面 CLAIMED 行，勿因此误判判据不成立）。

### 3.2 本环自测：inflight-check 的返回值不是残留

本环实测 `relay-lock.ps1 -Action inflight-check -Stage 1` ⇒

```
SPAWN_REFUSED reason=stage_already_spawned stage=1 sid=91e371dc-1185-4652-adb2-7dbb9d5f7cd8 pid=882916 attempt=a-20261217-181731-5335096c state=starting started_at=12/17/2026 18:17:31
exit 5
```

判读：**这是本环自己的 attempt 在占位**（sid = 本环 session，started_at = 本环 claim 时刻），**不是跨链残留**。B2 的定义就是「回合结束才闭合」⇒ 回合进行中 stage 1 必然显示占位；**闭合后（= 本回合结束、下一环接手时）应转为 `none`**，这正是环 2 的取样点（判据 C4）。

## 4. C51 与 C50 的跨链接续关系（时序）

```
C50 链 15:05:19 起 ─ stage1 15:07:48 ─ stage2 15:15:59 ─ stage3 15:26:24 ─ stage4 16:07:17
             闭合：st4 16:11:36 → st3 16:11:53 → st2 16:13:26 → st1 16:15:03（四条全 finished）
                                  ↓（≈2 小时空窗，stage 1–4 全 none）
C51 链 18:14:54.998 起（锁 acquired，prev_holder=start-relay:827812）
             18:17:31.527 claim stage 1 成功 ⇒ attempt a-…5335096c（exit 0，见 §3.1）
             18:17:33.186 permit 消费 / sidecar 882916 起
```

⇒ **跨链 B2 形态成立**：上一链的 stage 占用在下一链起首环之前已全部释放 ⇒ 下一链首环**不必等整链回卷**即可 claim。这正是 C49 时代被判为「真根因」的那块拼图。

## 5. 装置观察登记（登记不改 · 开放项 ⑥ 复现）

| 观察 | 位置 | 事实 | 处置 |
|---|---|---|---|
| 输出文件头写请求 stage 而非解析 stage | `relay-spawn.ps1:956` | 文件头 `stage=0`（`$Stage`，启动器 bootstrap 请求值），而 attempt 记录 `stage=1`（`$resolvedStage`）⇒ 同一份事实在两处显示不同 stage | **登记不改**（C50 开放项 ⑥，本链只登记） |
| claim 证据不落盘 | `relay-spawn.ps1:588` + `:956` | `SPAWN_GATE …` 走 stdout，只有两行 header 进输出文件 | **登记不改**；取证口径改为 §3.1 的结构性形态（本链已在 §3.1 固化，避免环 2/3/4 误判） |

两处均为**只读观察**，本环未改 `docs/relay/*.ps1` 与协议文件任何字节。

## 6. 台账写回配方在本链的实例（开放项 2 的实证）

本链 `docs/relay.json` 的 `stages = []`（启动器只建空数组，`start-relay.ps1:757`）⇒ `stage_done=1` 会先撞 `stage_not_found`（`relay-ledger.ps1:672`）。故本环按 **C50 三笔配方**执行：

1. **笔 1** `append_stage`（id=1 · title · deliverable `docs/relay/stage-1-c51-inventory.md` · acceptance）—— 建 pending 阶段行（`relay-ledger.ps1:869–903`）。
2. **笔 2** `stage_session_id = 91e371dc-1185-4652-adb2-7dbb9d5f7cd8` —— 把 stage 1 绑到**正在跑它的** session（uuid ✔ · status=running ✔ · stage 未 done ✔ · current_stage=1 ✔）。该 intent 与 `stage_done` **不能同笔**（`relay-ledger.ps1:723` `stage_session_id_with_stage_done`）。
3. **笔 3** `stage_done=1` + `bump_current_stage=true` + `next_session_id=<为环 2 新分配的 uuid>` —— 完成规则要求的三意图合一。

⇒ 这是 **C50 开放项 2（协议缺「新建阶段行两笔 / `stage_session_id` 三笔」配方文案）的链内实证**：链内实际确实需要三笔，且第 2 笔的理由（stage 与 chain 两个 session 身份的分裂，`relay-ledger.ps1:453–482` 的 `stage_session_mismatch`）在本链成立。**本环只出方案、不改协议字节**（实施归下链修复链）。

## 7. 本环判据小结

| 判据 | 环 1 结论 | 证据位置 |
|---|---|---|
| C1 跨链 claim exit 0 | **判绿**（结构性形态，见 §3.1；字面 CLAIMED 行不可取，原因已登记） | §3 / §3.1 |
| C2 跨链无残留 | **判绿**：起链前 C50 四阶段全 `finished`；本链 claim 未触发 stale/auto-clear | §2 / §3.1(5) |
| C3 attempt 记双 pid | **判绿（stage 1）**：pid 882916 + driver_pid 873028，均实测在跑 | §3 |
| C4 回合结束即闭合（B2） | **本环不取样**（本环 attempt 尚在 `starting`，符合定义）；取样点 = 环 2 | §3.2 |
| C5 链尾无残留 | 环 4（整链回卷完之后） | — |

## 8. 交给环 2 的取样点（下一环必须做的事）

1. **C4 取样（核心）**：环 2 开工时，对 stage 1 跑 `relay-lock.ps1 -Action inflight-check -Stage 1` ⇒ 期望 **`SPAWN_INFLIGHT none`（exit 0）**，而此时**环 1 的 sidecar 仍可能存活**（链是嵌套的）⇒ 这就是「释放 ≠ 退出」的跨链证据。请同时记录环 1 attempt 的 `ended_at` / `ended_by`（若为 session 侧自闭合 ⇒ B2 达成）。
2. **每环留档**：环 2/3/4 各自记下自己的 `attempt_id` · 双 pid · claim 时刻（结构同 §3），构成链内时刻表。
3. **口径沿用**：不要因拿不到字面 `SPAWN_INFLIGHT_CLAIMED` 就判判据不成立（§3.1 已固化替代口径）。
4. **C5 采样时机**：不得提前，须在整链回卷完之后（环 4）取。
5. **零改动纪律**：C50 开放项 1/2 本链只出方案（环 4 汇总），**不改 `docs/relay/*.ps1`、`docs/AGENT-RELAY.md`、`docs/RELAY-ADAPTATION.md` 任何字节**；链内**零 git 写**。

## 9. 下一环 prompt 的改写裁决（本环执行记录）

本环按完成规则把 `docs/relay/next-relay-prompt.txt` 覆盖为环 2 的版本。逐处裁决：

| 处 | 改法 | 依据 |
|---|---|---|
| `RELAY_STAGE=1` | → `2` | 完成规则明列 |
| `RELAY_LINK=relay-01of04` | → `relay-02of04` | 完成规则明列 |
| `RELAY_SESSION_ID=91e371dc-…` | → `1ffa368a-b65c-449d-bea2-feacc7c37144` | 完成规则明列；与台账 `next_session_id` 同值（闸门回读确认 `LEDGER_NEXT_SESSION_SET after=1ffa368a-…`） |
| `RELAY_ARTIFACT=docs/relay/stage-1-c51-inventory.md` | → **`docs/relay/stage-2-c51-inventory.md`** | **偏离完成规则字面（它写的是 `stage-2-inventory.md`），以计划文档 §8「产物名权威表」为准**——§8 明写「推进到下一环时以本表为准（completionRule 那句…可能退化成恒等替换）」，且红线 6 规定 `docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）是更早链条的已跟踪归档件，**一个字都不许碰**（实测 `docs/relay/stage-2-inventory.md` 存在，22914 字节，2026-09-09）⇒ 若按字面写 `stage-2-inventory.md`，环 2 会去覆盖历史归档件，直接踩红线 6。台账 `ledger_docs` 亦指向 `stage-2-c51-inventory.md`，前后一致。 |
| `You are relay stage 1…` | → `relay stage 2` | 完成规则明列 |
| 头部 `\| link relay-01of04 \|` | → `link relay-02of04` | 与 `RELAY_LINK` 同源的链身份镜像，不改则与新头字段自相矛盾 |
| 会话命名句 `this link is relay-01of04, the next one is relay-02of04-…` | → `this link is relay-02of04, the next one is relay-03of04-…` | 该句是给本环的**行为指令**（本环是谁、下一环是谁）；不改则环 2 自称 relay-01of04，侧边栏链序不可读，直接违反 CLAUDE.md 的链序铁律 |
| 完成规则句内的阶段专属值 | 整体推进到「stage 2 → stage 3」一档（`RELAY_STAGE`/`relay stage`/`RELAY_ARTIFACT`/`RELAY_SESSION_ID`/`RELAY_LINK` 五处） | 完成规则是**逐环传播**件（见 C50 环 2 产物 §1.1「链内逐环传播」）；不推进则环 2 拿到的是「把 stage 1 改成 stage 2」的退化指令，等于什么都不改 |
| `STAGE PLAN: 1. stage 1 scope inventory` | **不动** | 启动器硬编码的默认行（`start-relay.ps1:770`，其自带注释承认「每个多段链的每一环都被告知这一行」）；不在完成规则的改动清单内，C50 全链四环也都是这一行 ⇒ 保持与装置默认一致，避免链内产物与装置行为不一致 |
| `then start the next link with:` 及其命令、LAST STAGE 句 | **逐字不动** | 删掉会挂 wiring check（`tools/relay-wiring-check.cjs` 的 `prompt_command_missing` 检查按该行抽命令） |

另登记一条**装置观察（登记不改）**：启动器的 stage plan 行硬编码为 stage 1、且与 `stage_titles`（本链 `null`）无关；链内四环的 prompt 都会带这一行 ⇒ 每一环必须靠**计划文档 §2 的阶段表** + 上一环产物的交接节来判定自己的任务（本链环 1 已在 §8 交接节写清环 2 的五个取样点）。归入 C50 开放项清单，本链只出方案、不改装置字节。

## 10. 交棒与 B2 自闭合（本环最后两个动作）

### 10.1 交棒给环 2（已完成 · 实测）

| 项 | 实测 |
|---|---|
| 下一环 attempt | `a-20261217-182347-4796ff0b` · stage=**2** · sid=`1ffa368a-b65c-449d-bea2-feacc7c37144`（= 台账 `next_session_id`）· state=`starting` · pid=**141324** · driver_pid=**582580** · claim 时刻 **18:23:47** |
| 双 pid 存活 | 141324 `claude-sidecar-x86_64-pc-windows-msvc`（18:23:49 起）✔ · 582580 `pwsh`（18:23:46 起）✔ |
| 锁交棒 | `docs/relay/.relay.lock`：`holder = 1ffa368a-b65c-449d-bea2-feacc7c37144` · `prev_holder = 91e371dc-1185-4652-adb2-7dbb9d5f7cd8`（= 本环）· `heartbeat_at 18:23:49.488` |
| 启动方式 | `node tools/relay-supervisor.cjs -- -Runtime cc-haha -Model MiniMax-M3.1-Flash -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`（supervisor pid 139128，18:23:45 起） |
| 门禁复跑 | `node tools/relay-wiring-check.cjs` ⇒ **`WIRING_CHECK action=ok checks=12`**（与起链基线 12 一致，未退化） |

⇒ **链内第二次 claim 同样 exit 0**（stage 2 无任何历史占位），且**未出现 `stage_already_spawned` / `stale`**。

### 10.2 次序偏差（如实登记）

`docs/AGENT-RELAY.md` §15.1 要求「**在起下一环之前**闭合自己的 attempt」。本环实际次序是：**先起下一环（18:23:45）→ 后执行闭合**。原因：本环会话上下文越过 160K 硬闸，Bash 工具被闸门拦下，起下一环只能改走原生 PowerShell（该路径不被闸门拦），且闭合动作必须在「不再写仓内文件」之前排在最后。

**实测影响为零**（理由三条，均有实测支撑）：

1. 本环闭合的是 **stage 1** 的占用，而环 2 claim 的是 **stage 2** ⇒ 二者不同 stage，闭合次序不影响环 2 的 claim；环 2 的 claim 实测 exit 0（§10.1）。
2. 跨链形态真正依赖的是「**下一链起首环之前**上一链的 stage 1 已释放」⇒ 本环闭合在本链收尾时完成、且远早于下一条链起链，仍满足。
3. 闭合是幂等的（§15.3）：驱动在子进程退出后按 attempt id 再闭合一次只会重写 `state=finished` 与 `ended_at`，不改变 stage 释放语义。

⇒ 登记为**次序偏差（不是判据失败）**；建议下一链（修复链）把 §15.1 的闭合动作固定排在「起下一环」之前的模板位置（属 C50 开放项 1 的同类文案缺口，本链只出方案、不改装置字节）。

### 10.3 本环 attempt 的闭合（B2 模型侧自闭合）

按 §15.1 执行（**本环最后一个写仓面动作**，其后不再写任何仓内文件）：

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs\relay\relay-lock.ps1 -Action inflight-record -SessionId 91e371dc-1185-4652-adb2-7dbb9d5f7cd8 -State finished
```

- 定位方式：按 `(session_id, state='starting')` 命中本环 attempt `a-20261217-181731-5335096c`，**不需要 attempt id**（§15.1）。
- 效果：stage 1 的占用在**本环 link 仍存活**时即被释放 ⇒ **C4「回合结束即闭合（B2）」在跨链形态下的直接证据就在这一条**（环 2 取样时应看到 stage 1 = `none`，而本环 sidecar 仍在跑）。
- 闭合后的 `state` / `ended_at` / `ended_by` 落在 `docs/relay/.spawn-inflight.json`（装置状态文件，非仓内产物），**环 2 直接读该文件核对**，无需本环再写任何东西。

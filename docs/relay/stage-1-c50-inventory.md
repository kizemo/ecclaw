# C50 环 1 · 阶段范围盘点与选型（scope inventory）

> 链：`relay-chain-20261217-150519` · 环：`relay-01of04` · 阶段：1 · 时间：2026-12-17 15:05 起
> 计划真源：`docs/plan-relay-c50.md`（§2 候选表 · §4 判据表 · §7 目标确认 B33 · §8 产物名权威表）
> 本环产物：本文件。**本环零 git 写、零产品码改动、零装置字节改动。**

---

## 0. 结论（选型）

**选中 B2 · 模型侧自闭合 attempt**：每环模型在**交棒（起下一环）之前**，用**既有**的
`relay-lock.ps1 -Action inflight-record -SessionId <自己会话 id> -State finished`
把自己的 attempt 闭合成终态 ⇒ 该 stage 的占用在**内链回卷之前**就被释放。

**后备 B1 · 驱动侧哨兵文件轮询**：link 交棒前写 `docs/relay/.turn-end/<session>.json`，驱动在捕获循环里轮询。
需要人工写集豁免（`docs\relay\*.ps1` 在禁止触碰清单内）。

**否决 A（A' 回合结束 JSON）/ C（驱动外带起环）**，理由见 §3。

一句话机理：**链是嵌套的 ⇒ "子进程退出 / 回合结束" 这类信号的发生时刻 ≈ 内链回卷完成时刻，与现状等价、拿不到提前量；
唯一能提前拿到"本环活干完了"信号的时机是本环交棒的那一刻。**

---

## 1. 已验证事实（代码级，逐条带出处）

| # | 事实 | 出处 |
|---|---|---|
| F1 | attempt 三段生命周期：`inflight-claim` 建记录（`state=starting`）→ 记录 pid/driver_pid → `Close-Attempt` 置终态 | `docs/relay/relay-spawn.ps1:579-612, 625-639, 1062`；`docs/relay/relay-lock.ps1:767-856, 858-887` |
| F2 | **闭合 attempt = 释放 stage 占用**：终态（finished/failed/cleared）的 attempt 永不阻塞 | `relay-lock.ps1:387-400`（Find-BlockingAttempt 跳过终态）、`333-374`（Get-AttemptLiveness） |
| F3 | 驱动收工判据**只有一条**：子进程 `WaitForExit` 之后才 `Close-Attempt 'finished'` | `relay-spawn.ps1:267`（WaitForExit）+ `1062`（Close-Attempt）；捕获循环 `231-258` |
| F4 | attempt 有**第二把键 = session id**：`inflight-record` 省略 `-AttemptId` 时，按 `(session_id, state='starting')` 定位记录 | `relay-lock.ps1:865-867` |
| F5 | 活着的判据：`pid` 或 `driver_pid` 活着 ⇒ live；双 pid 皆亡且有死证据 ⇒ 自动接管（写 `cleared`） | `relay-lock.ps1:338-347, 352, 805-813` |
| F6 | 写集：`docs\`/`tools\`/`src\`/`electron\`/`resources\` 可写；**`docs\relay\*.ps1` 禁止触碰** | `docs/RELAY-ADAPTATION.md` §3 |
| F7 | C49 实测回卷时刻：stage3 attempt finished @00:21:33 → stage2 @00:23:10 → stage1 @00:24:35 | `docs/plan-relay-c50.md` §0 + `docs/relay/stage-3-c49-inventory.md` §8.2 |
| F8 | C49 链 link1 的 sidecar 在其工作产出之后仍存活约 15 分钟（`SPAWN_INFLIGHT started_at=00:05:49`，内嵌结果 JSON，最终 `SPAWN_EXIT … 00:24:35`） | `docs/relay/relay-spawn-output/09d548f9-f6ac-4a95-bc53-26bada2e128a.txt` |
| F9 | 链是**嵌套**的：每一环用**前台** Bash 跑 supervisor（驱动同步等整环跑完，无超时）⇒ 本环 worker 在内链收完前不退出 ⇒ sidecar 不退出 ⇒ 驱动不收工 ⇒ attempt 停在 `starting` | `docs/relay/start-relay.ps1:874`（completionRule 明文"then start the next link with: node … relay-supervisor.cjs …"）；`docs/AGENT-RELAY.md` §10.9（supervisor 默认无超时，驱动同步等整环） |
| F10 | 目标 JSON 由 CLI 在**工作收尾时**写出（写在 SessionEnd hook 之前），而非回合一开始 | `docs/relay/relay-spawn-output/3417d66c-…txt` 第 3 行（结果 JSON）在第 4–5 行（SessionEnd hook 报错）之前 |

## 2. 关键机理（为什么 A 无效、B 有效）

```
模型交棒(前台 supervisor) ──► 内链 link2 ──► link3 … 全部收完
     │                                                  │
     └── 本环 worker 一直阻塞在这里 ◄──────────────────┘
                    ⇒ worker 不退出 ⇒ sidecar 不退出 ⇒ 驱动不收工 ⇒ attempt 停在 starting
```

- 于是任何以「子进程退出 / 回合结束」为触发点的方案，其触发时刻 = 内链回卷完成时刻 = **与现状等价**（A、A' 否决）。
- 能拿到**提前量**的唯一时机 = **本环模型交棒之前**（那一刻「本环的活已经干完」成立，且后续内链与本环 stage 无关）。
  - B2：模型**自己**把 attempt 闭合（不需要驱动参与）。
  - B1：模型写哨兵文件，驱动轮询到后闭合。

## 3. 候选逐条取证与打分

判据（计划 §2）：① 是否需要模型额外行为 ② 与 CLI 运行时 stdout 语义是否冲突
③ 断链/被 kill 时会不会**误闭合**（必须 fail-closed）④ 改动是否局限在 ecclaw 侧。

| 候选 | 机制 | ① 模型额外行为 | ② stdout 冲突 | ③ 误闭合风险（须 fail-closed） | ④ 改动面 | 判定 |
|---|---|---|---|---|---|---|
| **A** stdout 哨兵行 | 模型在 stdout 打唯一标记，驱动扫字节流 | **高，且做不到**：模型输出被 CLI 收进结果 JSON，不是 stdout 行；stdout 只有 CLI 自己写的行 | 高（驱动把 stdout+stderr 合并捕获，`relay-spawn.ps1:160-278`） | 低（标记唯一即可） | 中（驱动 + prompt 两处） | **否决** |
| **A'** 回合结束 JSON | 驱动扫 CLI 的 `{"type":"result"}` | 无 | 中 | 中 | 中 | **否决**：由 F9/F10，该 JSON 出现在内链收完之后 ⇒ 与现状等价、无提前量 |
| **B1** 哨兵文件（驱动轮询） | 交棒前写 `docs/relay/.turn-end/<sid>.json`，驱动在捕获循环里轮询 | 中（一次 Write） | 无 | 需 session/stage/时间戳三重校验 + 清理 + 失效判据 | **否**：要改 `docs\relay\relay-spawn.ps1` ⇒ **人工写集豁免** | **后备** |
| **B2** 模型侧自闭合 | 交棒前跑既有 `inflight-record -SessionId <sid> -State finished` | 一次命令（既有动作，无新接口） | 无 | **高**：幂等；错 session/stage 不命中即 no-op（fail-closed：不做即退化为现状） | **是**：只改 prompt 文本（落在允许写集 `docs\` 内，非 `*.ps1`） | **选中** |
| **C** 驱动外带起环 | 由驱动（而非模型）起下一环 | 无 | — | — | **否**：改面最大，链语义变化多 | **否决**（计划 §2 亦不建议） |

## 4. 探针证据（本环实测 · 隔离件 · 零仓内改动）

探针脚本 `C:\Temp\relay-b2-probe\probe.ps1`：把 `docs\relay\*.ps1` **复制**到 `C:\Temp\relay-b2-probe\repo\docs\relay\`，
在副本目录里造一条 `state=starting` 的 attempt（stage=3, session=1111…5555），逐条跑既有动作：

| 步 | 命令 | 结果 |
|---|---|---|
| 1 | `relay-lock.ps1 -Action inflight-check -Stage 3` | `SPAWN_INFLIGHT suspect … state=starting` · **exit 5**（挡路，符合预期） |
| 2 | `relay-lock.ps1 -Action inflight-record -SessionId 1111…5555 -State finished`（**不传 attempt id**） | `SPAWN_INFLIGHT_RECORDED attempt=a-probe-1 stage=3 state=finished pid=0` · **exit 0** |
| 3 | `relay-lock.ps1 -Action inflight-check -Stage 3` | `SPAWN_INFLIGHT none stage=3` · **exit 0** ⇒ **stage 占用已释放** |
| 4 | 回读 `.spawn-inflight.json` | `state=finished` · `ended_at`/`ended_by` 已落盘 |
| 5 | `-Action inflight-check -Stage 9`（别的 stage） | `SPAWN_INFLIGHT none` · exit 0 ⇒ 不误伤其它 stage |

⇒ **B2 的机制成立，且零装置字节改动。**

## 5. 环 2 实施配方（B2 最小改动）

**落点**：`docs/relay/next-relay-prompt.txt` 的 completionRule 内、**「then start the next link with:」之前**插入一句：

> before you start the next link, close your own attempt so that this stage is released:
> run `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action inflight-record -SessionId <your RELAY_SESSION_ID> -State finished`
> (it needs no attempt id: the gate finds the attempt by session id + state=starting).
> If that command exits non-zero, say so in the final reply and do NOT start the next link.

- **为什么放在交棒命令之前**：交棒是阻塞调用 ⇒ 放在它之后就永远轮不到执行（模型正卡在 Bash 里）。
- **传播**：后续每一环都按配方「逐字复制本文件 + 改 6 处」⇒ 新句随文件一路传下去 ✓。
- **写集**：`docs\relay\next-relay-prompt.txt` 属允许写集 `docs\`，**不匹配**禁止触碰清单 `docs\relay\*.ps1` ⇒ **零豁免**。
- ⚠️ **持久化缺口（如实登记）**：这句不来自 `start-relay.ps1` 的渲染 ⇒ **下一条链起链时 prompt 会被重新渲染、这句会丢**。
  要持久化必须改 `start-relay.ps1` 的 completionRule ⇒ 命中禁止触碰清单 ⇒ **需人工写集豁免**（比照 C33 §10 的追加式豁免写法）。
  本链只落地 prompt 级版本；持久化列为**链外开放项**，交人工裁决。

## 6. 风险与 fail-closed 复核

| # | 风险 | 处置 | 状态 |
|---|---|---|---|
| R1 | 模型漏跑闭合命令 | 不闭合 ⇒ 退化为现状（**不误闭合**） | ✅ fail-closed |
| R2 | 闭合后本环仍写仓内文件 ⇒ stage 已有第二个写者窗口 | 闭合命令排在交棒之前、其后不再写文件；**项目级单写者由链锁保证**（下一环 adopt 前锁仍在本环手上） | ⚠️ 需环 2 在 prompt 里点明"闭合后不再写文件" |
| R3 | 驱动收尾会再跑一次 `Close-Attempt 'finished'`（`relay-spawn.ps1:1062`）⇒ `ended_at` 被二次覆盖成回卷时刻 | 可选 O1：驱动侧加"已闭合则跳过"守卫（**要改 `relay-spawn.ps1` ⇒ 写集豁免**）；不豁免则接受时间戳被覆盖（**不影响 stage 释放**，只影响证据时间戳） | ⏳ 环 2 决策 |
| R4 | C3 双 pid / C4 死证据分支 | 本环未改任何装置字节 ⇒ 天然不回退 | ✅ |
| R5 | 旧 attempt 闭合后是否还挡下一环 claim | 终态永不阻塞（F2）；第二把键 session id 同理 | ✅ |

## 7. 判据映射（环 2 / 3 / 4 的执行口径）

| 判据 | 取样点 | 本环给出的口径 |
|---|---|---|
| C1 attempt 回合结束闭合 | 环 2 | 交棒后立刻 `relay-lock.ps1 -Action inflight-check -Stage N` ⇒ 期望 `SPAWN_INFLIGHT none`（机制已由 §4 探针坐实） |
| C2 下一环 claim exit 0 | 环 2/3 | 下一链第一环 `inflight-claim` ⇒ `SPAWN_INFLIGHT_CLAIMED` + exit 0 |
| C3 双 pid 仍在 | 环 2 | attempt 记录里 `pid>0` 且 `driver_pid>0`（本链未动该路径） |
| C4 死证据分支 | 环 2 | 双 pid 皆亡 ⇒ 判 stale + 可 `inflight-clear`（未动该路径） |
| C5–C7 | 环 3 | 门禁四表 / L1 与起链快照等值（按 B33 裁决口径） |
| C8 链内零 git 写 | 环 4 | `git status` 与起链快照比对 |

## 8. 三档标注（已验证 / 推断 / 未验证）

- **已验证**：F1–F10（代码与仓内产物级）、§4 探针五步、候选打分中的全部代码级事实。
- **推断（未在真链端到端验）**：B2 在真链上的实际效果（环 2 验）；prompt 句在链内逐环传播的实际保真度（环 2/3 验）。
- **未验证（且本链不取证）**：`--output-format stream-json` 是否被 sidecar 支持（既不采用 A'，故不取证）；
  R3 的驱动侧守卫（未实施）；下一链 prompt 重渲染导致句子丢失的确认（可由人工读 `start-relay.ps1:874` 直接判定）。

## 9. 本环自律与偏差登记

- **零 git 写**：未 commit / push / tag / stash / checkout。
- **零产品码 / 零装置字节改动**：本环只写了本文件、`docs/relay/next-relay-prompt.txt`（推进下一环用）、台账（走闸门）。
- **历史归档件未碰**：`docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）一个字节未动。
- **产物名**：按计划 §8 权威表，本环 `docs/relay/stage-1-c50-inventory.md`，下一环 `docs/relay/stage-2-c50-inventory.md`。
- **探针产物**：`C:\Temp\relay-b2-probe\`（仓外；未删除任何仓内文件）。
- **偏差登记**：推进下一环时，除指令列出的 6 处替换外，另同步了 completionRule 内**下一环自身该替换什么**的措辞
  （计划 §8 明示「以本表为准」，否则该句会退化成恒等替换），并同步了 prompt 首行 CHAIN 行的 `link relay-0Xof04`。

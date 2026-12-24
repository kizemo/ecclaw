# 计划（C54 · 目标已确认见 §7）· 三链外缺陷消除（宿主汇总扫描 / 夹具命名隔离 / 跑批装置）+ 门禁与 L1 不退化

> **状态**：目标已确认（B33 见 §7）。运行时 = `cc-haha`；`MaxStages = 5`（取证 → 修① → 修②③ → 全量验证 → 收尾）。
> 编制依据：`handoff-ecclaw-relay-c53-closeout-2026-12-18.md`（C53 收官）· `docs/relay/stage-4-c53-inventory.md`（C53 判据总表）· `docs/relay.json`（C53 终态台账，status=done）。
> **C53 链结论**：四环全 done · Y1–Y7 全成立 ⇒ C52 遗留 15 条非额度红归零 · **非额度型红 = 0**（余 10 条为 provider 月度额度型红，2026-12-27 00:00 +08:00 重置）。

## 0. 为什么有 C54（C53 留下的三个链外开放项）

C53 收官登记了三个**链外**缺陷（C53 阶段 4 产物 §10 + 收官侧 notes），都不在 C53 写集内，故未修：

- **①（产品码）** `electron/main/host-events.ts` 的 `scanDiskEvents()`（`:297-333`）**逐文件全量 `readLog`（gunzip → toString → split）后**才按 `packageId` 过滤 ⇒ **汇总成本 = 全盘扫描**。C53 实测 **3116 ms / 45 文件 / 13228 行 / 12751 事件 / 33 数据日**，且**随事件总量线性增长** ⇒ 这正是 C52 三红套件的机制 A（C53 只能放宽断言等待窗口来绕开，属治标）。
- **②（夹具副作用）** `tools/lib/p3m-fixture.cjs:73` 播种写 `events-<d0>.jsonl.gz`，与宿主 `compressOldLogs()` 的日归档同名（`host-events.ts:171` `target = f.file + '.gz'`）⇒ **双向覆盖**：宿主压缩会覆盖夹具数据（phase3m 红）／夹具会覆盖宿主当天归档（用户数据丢失）。
- **③（跑批装置）** 三条叠加缺陷：跑批结束**不回收自己起的夹具子进程**（⇒ 下一轮撞端口）· 端口等待预算 20 s **小于**夹具真实冷启动（实测 26–66 s）⇒ 自家夹具被误判「起失败」· 子进程 `EADDRINUSE` 静默死时只报「等待端口超时」，**报不出真实属主 pid**（`tools/fixture-guard.cjs` 的 `foreign` 分支只在 `findOwner` 命中时才走，`:456/:543`）。C53 当日四轮 abort 全因此。

## 1. C54 主目标（Y1–Y8）

1. **Y1 · 三目标取证完备**：每个目标一份「机制 + 现状量化 + 可修方案 + 判据草案」表；环 1 **零产品码改动**。
2. **Y2 · ①宿主汇总扫描优化**：**等值**（同 filter 前后事件集合逐条相同 + 汇总输出逐字节相同 + 覆盖面不缩）+ **性能**（同一数据集 packageId 汇总耗时 ≤ 基线 50%；4 倍数据集增长 ≤ 2 倍）。
3. **Y3 · ②夹具与宿主日归档命名隔离**：播种前后宿主同名日归档 **sha256 双向不变**（先播后起 / 先起后播各测一次）+ 夹具数据仍被宿主汇总识别（day 桶 3 / 峰值 / +66.7%）+ 相关套件全绿。
4. **Y4 · ③跑批装置修复**：连跑两轮零手工清理**不互相阻塞**（第二轮无 `wait for port timed out`；跑批后 8897/8898 无监听 + 夹具子进程 0）；人为放外来属主 ⇒ **≤15 s** fail-closed、**报出该 pid 与命令行、不杀它**、写 `gui-run-abort.json`。
5. **Y5 · 门禁四表不退化**：guard / capture / ps-decode / wiring **旧断言全 PASS**（允许新增断言，但须逐条登记新总数基线）。
6. **Y6 · L1 三项等值 + 非额度红归零**：112 套 / 断言总数 3512 / SKIP 5；**非额度型红 = 0**（provider 月度额度型红允许，须逐条附 429 文本）。
7. **Y7 · 写集与副作用纪律**：改动只落 §2.5 写集 · 链内零 git 写 · 链树挂一次性 Windows 计划任务（不随桌面会话退出）。
8. **Y8 · 收官完备**：台账四笔 patch 落地 + `current_stage = 6 > max_stages = 5` + 五份产物齐 + 锁释放 + 开放项如实登记。

## 2. 阶段划分（5 环）

| 环 | 任务 | 主要交付 |
|---|---|---|
| 1 | **取证**：三目标逐一定位机制 / 现状量化 / 方案比选 / 判据草案（**零产品码改动**） | `docs/relay/stage-1-c54-inventory.md` |
| 2 | **修 ①**：宿主 `scanDiskEvents` 汇总扫描优化（等值 + 性能双判据） | `docs/relay/stage-2-c54-inventory.md` |
| 3 | **修 ②③**：夹具命名隔离 + 跑批器 preflight 快速失败 + 跑批结束回收自身夹具子进程 | `docs/relay/stage-3-c54-inventory.md` |
| 4 | **全量验证**：typecheck / build + 全量 L1 + **连跑两轮** + 门禁四表新基线 | `docs/relay/stage-4-c54-inventory.md` |
| 5 | **收官**：判据总表 + 台账四笔 patch + `set_status=done` + 链尾取样 + 开放项登记 | `docs/relay/stage-5-c54-inventory.md` |

### 2.5 写集（**本链唯一允许写的路径**）

- `electron/main/host-events.ts` 及其**直接依赖**（**仅当**环 1 坐实为产品缺陷；须最小改动 + 逐条登记）
- `tools/lib/p3m-fixture.cjs` · `tools/fixtures/p3m-fixture-meta.json`
- `tools/fixture-guard.cjs` · `tools/run-gui-suites.cjs` · `tools/run-gui-suites-selftest.cjs`（**§7 用户显式放行**，见 B33）
- 链专属产物 `docs/relay/stage-N-c54-inventory.md` · 台账 patch `docs/relay/c54-*.json` · `docs/relay/next-relay-prompt.txt`

**禁写**：`src/` · `resources/` · `electron/` 其余部分 · `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay.json`（只能经台账闸门 `relay-ledger.ps1` 写）· 历史归档件（`docs/relay/stage-{1,2,3,4}-inventory.md`、`stage-*-c5{0,1,2,3}-inventory.md`）· `README.md` / `task.md`（链内禁写；仅激活会话可写）· 上游 `agentask-relay` 仓。

## 3. 红线

1. **不改上游 `agentask-relay` 仓**（零文件写、零 git 写）。
2. **链内零 git 写**；commit / push 属人工验收点。
3. **链上各环禁止提问**；遇新歧义写 `blocked` 停下等人。
4. **不删任何仓内文件**；产物一律用链专属名 `stage-N-c54-inventory.md`。
5. **不动历史归档件**（字节必须不变）。
6. **断言总数守恒 3512**：只改断言文本；真要增删断言必须逐条登记并同步改基线口径。门禁自测（guard / capture / ps-decode）断言数**允许增加**，但旧断言一个不许删，且须登记新总数基线。
7. **宿主事件语义不得变**：`scanDiskEvents` 的**覆盖面不得缩小**（第十四阶段起「必须扫完整个目录」——seq 存在多空间历史遗留，截断会漏事件）；回放 / 导出 / 汇总口径、seq 续号、导出命名一律不变。
8. **不重复跑旧套件**：环 1 只跑探针与目标套件；环 2 只跑事件族套件；环 3 只跑夹具/装置族套件；**只有环 4 跑全量 L1**。
9. **链树必须挂一次性 Windows 计划任务**（不得从桌面会话的 background task 起 ⇒ 桌面退出会连坐整棵树）。
10. **跑批前必须清 8897/8898 + `electron main = 0`**，否则多实例假红；跑批期间禁手工起夹具。
11. **不杀无关进程**：preflight 遇外来属主只报告、不杀；跑批结束只回收**自己起的**夹具子进程（按 pid + 命令行双证）。
12. **额度纪律**：链与主会话共用 M-Plan 周额度池（`providers.json` activeId = `dbe517a4…`）；遇 429 按 `feedback_relay_429_recover` 配方恢复（判 failed → prompt 头改回本阶段 → 显式 `--session-id` → 先 acquire 再 spawn）。

## 4. 验收判据（起链前定稿 · 以 §7 目标句为准）

| # | 判据 | 判据式 | 取样点 | 环 |
|---|---|---|---|---|
| Y1 | **三目标取证完备** | 每个目标一份机制 + 现状量化（可复现数字 + 证据路径）+ 方案比选 + 判据草案；**环 1 零产品码改动** | 环 1 | 1 |
| Y2 | **①扫描优化** | **等值**：同一 filter（≥3 组：目标 packageId / kind=page / sinceSeq 游标）改造前后**事件集合逐条相同** + `summarizeHostEvents` 输出**逐字节相同**；**性能**：同一数据集 packageId 汇总耗时 **≤ 基线 3116 ms 的 50%**，4 倍数据集 **增长 ≤ 2 倍** | 环 2 | 2 |
| Y3 | **②命名隔离** | 播种前后宿主同名日归档 **sha256 + 字节数双向不变**（先播后起 / 先起后播各一次）；夹具数据仍被宿主汇总识别（day 桶 = 3 · 峰值 · 末桶 +66.7%）；`phase3m` / `phase3o` / `phase3r` / `phase3t` / `event-summary` / `event-replay` 全绿 | 环 3 | 3 |
| Y4 | **③跑批装置** | **连跑两轮**（同一命令，零手工清理）⇒ 第二轮**无** `wait for port timed out`，跑批结束后 **8897/8898 无监听 + 夹具子进程 0**；**外来属主**场景 ⇒ **≤15 s** fail-closed，报出该属主 **pid + 命令行**、**不杀它**、写 `gui-run-abort.json` | 环 3（功能）+ 环 4（连跑两轮） | 3–4 |
| Y5 | **门禁四表** | guard / capture / ps-decode / wiring **旧断言全 PASS**；新增断言全 PASS 且新总数**逐表登记** | 环 4 | 4 |
| Y6 | **L1 三项等值 + 非额度红归零** | 112 套 / 断言总数 3512 / SKIP 5；**非额度型红 = 0**（provider 月度额度型红允许，须附 429 原文） | 环 4 | 4 |
| Y7 | **写集纪律 + 零 git 写** | `git diff --numstat` 全部落在 §2.5 写集内；链内零 commit / push；产物为纯新增 | 环 5 | 5 |
| Y8 | **收官完备** | 台账**四笔** patch 落地 + `current_stage = 6 > max_stages = 5` + 五份产物齐 + 锁释放 + `notes` / `blocked_on` 如实登记 | 环 5 | 5 |

> **取样铁律**（`feedback_relay_verdict_sampling`）：链是嵌套的、逐层回卷 ⇒ 「链相关进程 0」「五阶段在飞全 `none`」必须在**整链收尾之后**取样；**链内 blocked ≠ 判据不成立**。
> **额度口径**（`feedback_relay_429_recover`）：provider 月度额度 2026-12-27 00:00 +08:00 重置 ⇒ 本链 Y6 取「三项等值 + 非额度型红 = 0」，把「12-27 之后复跑全量 L1 才能翻字面判词」登记为链外人工项。
> **判绿取样点**：Y2 的等值与性能、Y3/Y4 的功能判据、Y6 的红点归零都**只能在链内环里取**；链外复采只能取装置态。
> **基线可动处**：Y5 的门禁总数可动（登记新基线）；Y6 的 3512 不可动（改了就判不通过，除非逐条登记并同步改基线口径）。

## 5. 起链前置（激活会话执行 · 2026-12-18 实测）

| 项 | 实测值 |
|---|---|
| 锁 | `LOCK_FREE`（`docs/relay/.relay.lock` 不存在） |
| 在飞 | 环 1/2/3/4 `inflight-check` 全 `none` |
| 端口 / 进程 | 8897/8898 无监听 · electron main = 0 |
| wiring | `WIRING_CHECK action=ok checks=12` |
| 活台账 | C53 终态台账 `docs/relay.json`（status=done）**必须 move 归档**（`docs/relay/ledger-moved-2026-12-18-phase195c53chain.json`，**move 不是 copy**）⇒ 否则启动器 `chain_exhausted` exit 3 |
| model 四处同步 | `docs/relay/relay-runtime.json` 的 `spawn_command` = `-Model MiniMax-M3.1-Flash` = 当前会话模型 ✔；provider activeId = **M-Plan**（周额度，`dbe517a4…`） |
| L1 基线 | 112 套 / 断言总数 **3512** / SKIP 5；非额度红 = 0；额度红 10（`agent-guard-e2e` 5 + `agent-two-stage-e2e` 5） |
| 汇总扫描基线 | `scanDiskEvents` 全盘 **3116 ms** / 45 文件 / 13228 行 / 12751 事件 / 33 数据日 |
| 起链拓扑 | **一次性 Windows 计划任务**（见 §5.4）—— C52 铁律 |

### 5.2 起链命令（**只有 exit 0 才继续**）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File "F:\soft\00selfmade\ecclaw\docs\relay\start-relay.ps1" -Target "<§7 确认后目标句>" -PlanDoc "docs/plan-relay-c54.md" -MaxStages 5
```

退出码：`0` 可起链 · `2` 工作区非法 · `3` 已有链在跑 / 台账耗尽或 blocked · `4` 锁拿不到。

### 5.3 起链后第一件事（激活会话 · 三处同改）

1. `docs/relay/next-relay-prompt.txt` 的 `RELAY_ARTIFACT=` 头 → `docs/relay/stage-1-c54-inventory.md`；
2. 同一文件里 completionRule 那句的 `RELAY_ARTIFACT=… to …` 两处 → 链专属名；
3. 换新 session uuid 三处同改：prompt 头 `RELAY_SESSION_ID=` · 台账 `next_session_id`（**走闸门**：先 `-DryRun` 再 `-Action commit -ExpectSha256`）· `docs/relay/c54-next-session.json`；
   并把台账 `ledger_docs` 指向本链产物名（该字段无替换键 ⇒ 先手改再取 sha 走闸门，否则 CAS 撞）。

### 5.4 起第一环（**必须脱离桌面会话**）

`.cmd` 包装 → `schtasks /create /sc once /st <soon> /tr C:\Temp\c54-spawn.cmd` → `/run` → **立刻** `/delete`（`/st` 会二次触发）⇒ 链树挂 Task Scheduler，桌面退出不受影响。
`schtasks` 的 `/tr` **不能写裸 exe 名**（PATH 受限 ⇒ `0x80070002`）⇒ 用 `.cmd` 包装最稳。

## 6. 与 C53 / C52 的关系

- **C50 = 修复链** · **C51 = 验收链** · **C52 = 跨链在飞态实证链** · **C53 = 红点归零修复链** · **C54 = 装置与夹具治理链**（把 C53 用「放宽等待窗口」绕开的根因，真正修在产品码与跑批装置上）。
- C52 / C53 开放项在本链的归属：
  - ① 宿主汇总扫描 ⇒ **本链核心**（Y2）。
  - ② 夹具与宿主日归档同名副作用 ⇒ **本链核心**（Y3）。
  - ③ 跑批器 preflight 端口归属缺陷 ⇒ **本链核心**（Y4）。
  - ④ 额度窗（12-27）复跑全量 L1 ⇒ 链外人工项，本链只保证「非额度型红 = 0」。
  - ⑤ commit / push / 台账归档 ⇒ 人工验收点。
- **本链不改协议文**（`docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` 只读）。

## 7. 目标确认（B33）

- **时间**：2026-12-18（本项目会话内）。
- **用户裁决原文（逐字）**：

> 起 C54 链（我现在给明令）

> 宿主 scanDiskEvents 全盘扫描优化 · 夹具与宿主日归档同名副作用修复 · 跑批器 preflight 端口归属缺陷

> 照此设计，落计划文并起链

- **上一轮候选与本轮对应的确认**：C53 收官给出的候选为「① 人工 commit ② 终态台账 move 归档 ③ 12-27 额度窗后复跑全量 L1 ④（可选）起下一条链」；用户在候选轮选择 **④ 起 C54 链（明令）** 并**三目标全选** ⇒ 目标唯一、范围明确、验收判据可验证（Y1–Y8）⇒ 未额外开追问轮（CLAUDE.md §A.1「一轮确认」已完成）。
- **设计审批的取样口径（如实登记）**：设计稿呈出后的确认项在**超时后被自动选中**为「照此设计，落计划文并起链」，**非用户直接输入的 yes**；本链的启动授权来自上条**逐字明令「起 C54 链（我现在给明令）」**（用户明确下达「启动接力链」类指令 ⇒ 满足 CLAUDE.md §A.1 激活触发条件），据此执行并如实登记本条。
- **裁决对 §4 表格的覆盖**：无。Y1–Y8 原义生效。
- **用户显式放行（原禁写 → 本链可写）**：`tools/run-gui-suites.cjs` · `tools/fixture-guard.cjs`（目标③必须改这两个文件；用户在候选轮显式选中「跑批器 preflight 端口归属缺陷」一项，选项文本已注明「起新链时需你放行」⇒ 视为放行）。
- **确认后目标句（逐字，用作 `-Target`）**：

> 消除 C53 链外登记的三个缺陷并逐个坐实可验证判据：①宿主 electron/main/host-events.ts 的 scanDiskEvents 汇总成本等于全盘扫描（基线 3116ms/45 文件/13228 行/12751 事件）⇒ 优化后同一数据集 packageId 汇总耗时不超过基线 50% 且 4 倍数据集增长不超过 2 倍，同时事件集合逐条等值、汇总输出逐字节相同、覆盖面不缩（第十四阶段起必须扫完整个目录）；②tools/lib/p3m-fixture.cjs 播种的 events-DAY.jsonl.gz 与宿主 compressOldLogs 日归档同名 ⇒ 改为宿主已支持的分片名隔离，使播种前后宿主同名日归档 sha256 双向不变，夹具数据仍被宿主汇总识别（day 桶 3/峰值/末桶 +66.7%），phase3m/3o/3r/3t/event-summary/event-replay 全绿；③跑批装置缺陷（跑批结束不回收自身夹具子进程、端口等待预算 20s 小于夹具冷启动 26 到 66s、子进程 EADDRINUSE 静默死时只报等待端口超时而报不出真实属主）⇒ 连跑两轮零手工清理不互相阻塞（第二轮无 wait for port timed out，跑批后 8897/8898 无监听且夹具子进程 0），人为放外来属主时 15 秒内 fail-closed 并报出该 pid 与命令行且不杀它、写 gui-run-abort.json；门禁四表旧断言全 PASS（允许新增并登记新基线）；全量 L1 三项等值（112 套/断言总数 3512/SKIP 5）且非额度型红为零（provider 月度额度型红允许，2026-12-27 00:00 +08:00 后复跑翻字面判词）；改动只落声明写集、链内零 git 写、链树挂一次性 Windows 计划任务不随桌面会话退出。

## 8. 产物名权威表（C54）

| 环 | 产物（**唯一允许写**） |
|---|---|
| 1 | `docs/relay/stage-1-c54-inventory.md` |
| 2 | `docs/relay/stage-2-c54-inventory.md` |
| 3 | `docs/relay/stage-3-c54-inventory.md` |
| 4 | `docs/relay/stage-4-c54-inventory.md` |
| 5 | `docs/relay/stage-5-c54-inventory.md` |

- `docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）与 `stage-*-c5{0,1,2,3}-inventory.md` 是更早链条的归档件 —— **一个字都不许碰**（红线 5）。
- 推进到下一环时，**以本表为准**；各环只改 prompt 里的 stage 号、产物名、session uuid 三类内容（Y1 的「零手改」即指此）。

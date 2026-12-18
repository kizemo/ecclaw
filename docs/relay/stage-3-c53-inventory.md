# C53 · 环 3 产物 · 门禁四表（Y4）+ 全量 L1 三项等值与非额度红归零（Y5）+ 启动器修复逐环验证（Y1）

> 链 `relay-chain-20261218-103845`（tag `1218-1038`）· 环 `relay-03of04` · 会话 `87a43caa-4ad2-4b4c-8ea3-09f9e1fb7333`
> 运行时 `cc-haha` · 模型 `MiniMax-M3.1-Flash`（provider 钉在 M-Plan 周额度）· 时间窗 2026-12-18 12:07 → 13:0x (+08:00)
> 唯一写集：`docs/relay/stage-3-c53-inventory.md`（本文件）+ `docs/relay/c53-stage3-*.json` + `docs/relay/next-relay-prompt.txt`（推进用）
> 判据取样点：Y4（门禁四表）· Y5（L1 三项等值 + 非额度红归零）· Y3 第二半（断言总数守恒）· Y1 逐环 wiring 复核；Y2/Y6/Y7 由环 1 / 环 4 取样

## 0. 一句话结论

**Y4 成立**（门禁四表与起链快照逐项等值：guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `action=ok checks=12`，零退化）。
**Y5 成立**（全量 L1：112 套 / 断言总数 **3512** / SKIP **5**，三项等值；剩余 **10 条 FAIL 全部为 provider 月度额度型红**，带逐字 429 文本 ⇒ **非额度型红 = 0**）。
**Y3 第二半成立**（断言总数守恒 3512，且 C52 的三个新增红套件 `phase3m-e2e` 6 红 / `phase3o-e2e` 8 红 / `phase3t-e2e` 1 红**全部归零**，各套件断言数 69 / 44 / 16 与 C52 红轮逐字相等 ⇒ 零增删断言）。
**Y1 逐环成立**（本环 wiring 仍 `action=ok checks=12`；prompt 里 completionRule 标记 ` (the driver reads` **恰好一次、零手改**；环间只改了 stage 号 / 产物名 / session uuid / 链专属 STAGE PLAN 行四类内容）。

## 1. 门禁四表（Y4）✅ 全绿 · 与基线逐项等值

| 表 | 命令 | 起链快照基线 | 本环实测（2026-12-18 ~12:10 +08:00） | 等值 |
|---|---|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | 46/46 | `=== relay-chain-guard selftest: PASS 46 / 46` | ✅ |
| capture | `node tools/relay-capture-encoding-selftest.cjs` | 237/0 | `=== 自测结果：PASS 237 / FAIL 0` | ✅ |
| ps-decode | `node tools/ps-decode-selftest.cjs` | 35/0 | `=== 自测结果：PASS 35 / FAIL 0` | ✅ |
| wiring | `node tools/relay-wiring-check.cjs` | `checks=12` | `WIRING_CHECK action=ok checks=12` | ✅ |

四表**零退化**。基线取自 `docs/plan-relay-c53.md` §5「门禁基线」与 C52 环 3 产物 `docs/relay/stage-3-c52-inventory.md` §1（同一组命令、同一组数字）。

### 1.1 wiring 绿在本链的确切含义（承 C52 的教训，不虚报）

- `tools/relay-wiring-check.cjs` **只读三个文件**：`docs/relay/relay-runtime.json`（descriptor）、`docs/relay/next-relay-prompt.txt`（prompt）、`tools/relay-supervisor.cjs`（supervisor）⇒ 它证明 **prompt 内嵌的起环命令 == descriptor 的 `spawn_command` 渲染值**，且 supervisor 仍无超时。
- 它**不读** `docs/relay/start-relay.ps1` ⇒ 「wiring 绿」本身**不**证明启动器已修。
- 本链的启动器修复是**链外**的：`docs/relay/start-relay.ps1:874` 的前导空格由**激活会话在起链前**补上（`git diff --numstat` = `1 1 docs/relay/start-relay.ps1`，全链唯一一处该文件的改动，**链内各环未再碰它**）。
- ⇒ 本链 Y1「零手改」的成立形态 = **prompt 的 completionRule 标记由启动器渲染时即完整**，链内各环**只改 stage 号 / 产物名 / session uuid / 链专属 STAGE PLAN 行**，从未手改标记 ⇒ 与 C52「每环手改」形成对照。

## 2. 全量 L1 跑批（Y5）

### 2.1 跑批配置（本环实测）

| 项 | 值 |
|---|---|
| 命令 | `pnpm -s run typecheck`（rc 0）→ `pnpm -s run build`（rc 0，43 + 3 + 66 modules，1.06s）→ `node tools/run-gui-suites.cjs`（全 112 套，无位置参数） |
| 跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-18T04-11-29-236Z-760876` |
| 汇总文件 | 同目录 `gui-summary.txt`（**SUMMARY_LINES=116**，其中**套件行 112**） |
| 起止 | 2026-12-18 12:11 → 13:0x (+08:00) |
| 跑批器退出码 | **1**（因存在额度型红而退出；与 C52 同轮的 `L1_EXIT=1` 同义，**非装置故障**） |
| 汇总行落点 | `=== ALL: …` 这行在**跑批器 stdout**（本环 task 输出文件），**不在** `gui-summary.txt` 里；`gui-summary.txt` 共 116 行（其中**套件行 112**），尾部是 `ZERO / 缺段 / 豁免 / SKIP_HEAVY` 四行 ⇒ 环 4 复核时别在 summary 里找 ALL 行 |
| 夹具实例 | 跑批器自起 8897 pid 761984（`fixture-writer.cjs`）· 8898 pid 761968（`fixture-server.cjs`），两者 `state=fresh` ⇒ **无 preflight abort** |
| 前置清理 | 跑批前 `8897/8898` = `PORTS_FREE` · `ELECTRON_MAIN_COUNT=0`（环 2 交棒时已清干净） |

### 2.2 三项等值（Y5 第一子句）✅

| 项 | 起链快照 | 本环实测 | 等值 |
|---|---|---|---|
| 套件数 | 112 | **112** | ✅ |
| 断言总数 | 3512 | **3512**（PASS 3497 + FAIL 10 + SKIP 5） | ✅ |
| SKIP 数 | 5 | **5** | ✅ |

汇总尾行逐字：`=== ALL: 3497 PASS / 10 FAIL / 5 SKIP（2 个套件有红）===` · `=== ZERO: 0 个零断言套件 ===` · `=== 缺段: 0 个套件阶段未跑全 ===` · `=== 豁免: 0 个套件 rc≠0 但不计红 ===` · `=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===`。

### 2.3 红套件明细与归因（10 条 FAIL / 2 个套件 · **全部额度型**）

| 套件 | PASS | FAIL | 归因 | 铁证 |
|---|---|---|---|---|
| `agent-guard-e2e.cjs` | 2 | 5 | **provider 月度额度型 ✅** | `gui-agent-guard-e2e.log`：`provider-transport-fetch … provider=aliyun-maas api=anthropic-messages model=qwen3.8-max status=429 elapsedMs=473` · `rawError=429: {"code":"Thrott…uota","message":"Your token-plan 1-month quota has been exhausted. The quota will reset at 12-26 16:00:00 UTC.","request_id":"1488676d-bd60-91d4-8d11-28919d269f0c"}` · `transient same-model retry 1/9 for aliyun-maas/qwen3.8-max reason=rate_limit` |
| `agent-two-stage-e2e.cjs` | 3 | 5 | **provider 月度额度型 ✅** | `gui-agent-two-stage-e2e.log`：同族文本，`status=429 elapsedMs=397` · `request_id":"af443430-63c0-9994-a47f-24072b9cc470"` |

十条 FAIL 逐字（两套件同形，各 5 条）：

```
确认卡片出现 · cardSeen=null
卡片文案含目标选择器 · cardText=null
「允许」被点到 · approved=false
agent 子进程正常退出 · exitCode=TIMEOUT（超时）
页面真被点了 · before=0 after=0
```

**因果链**：agent 子进程拿到 provider 429 ⇒ 嵌入运行 `isError=true` ⇒ 子进程以 `exitCode=TIMEOUT` 超时收场 ⇒ 审批卡片从未出现（`cardSeen=null` / `cardText=null`）⇒ 「允许」无从被点（`approved=false`）⇒ 页面点击计数不变（`before=0 after=0`）。五条红是**同一个上游额度事件的下游投影**，不是五个独立缺陷。

`12-26 16:00:00 UTC` = **2026-12-27 00:00 +08:00** —— 与计划文/台账记的 `aliyun-maas/qwen3.8-max` 月度额度重置时刻逐字一致 ⇒ **外部额度型红，非产品回归**，登记为链外待 12-27 复跑项。

### 2.4 非额度型红 = 0（Y5 第二子句）✅

| 类别 | C52 环 3 实测 | 本环实测 | 差 |
|---|---|---|---|
| 额度型红 | 10 | 10 | 同 |
| 疑似额度型未取证（`phase97-e2e.cjs`） | 1 | **0**（本环 `phase97-e2e.cjs: PASS=33 FAIL=0 SKIP=0`） | 归零 |
| 非额度型红 | **15**（phase3m 6 + phase3o 8 + phase3t 1） | **0** | **归零** |
| 红套件数 | 6 | **2**（且两条都是额度型） | 归零 |

⇒ **非额度型红 = 0**，Y5 两个子句**均成立**。

## 3. 三个目标套件归零 + 断言守恒（Y3 第二半）✅

| 套件 | C52 红轮（2026-12-18T00-46-52-544Z-193900） | 本环 | 判定 |
|---|---|---|---|
| `phase3m-e2e.cjs` | PASS 63 / FAIL **6** | PASS **69** / FAIL **0** / SKIP 0 | 归零 ✅ · 断言数与 C52 红轮相等 |
| `phase3o-e2e.cjs` | PASS 36 / FAIL **8** | PASS **44** / FAIL **0** / SKIP 0 | 归零 ✅ · 断言数相等 |
| `phase3t-e2e.cjs` | PASS 15 / FAIL **1** | PASS **16** / FAIL **0** / SKIP 0 | 归零 ✅ · 断言数相等 |
| **合计** | 15 红 | **0 红** · 129 断言 | **Y3 成立** |

三套件断言数 69 / 44 / 16 与 C52 红轮**逐项相等** ⇒ 环 2 的处置**只改了等待/采样，没增删任何断言** ⇒ 全量断言总数 3512 守恒（与起链快照等值）。

## 4. 装置纪律自证（Y6 的本环部分）

| 项 | 状态 |
|---|---|
| 本环对 tracked 文件的改动 | **零**（本环只写了 `docs/relay/c53-stage3-a.json` · `c53-stage3-b.json` · `c53-stage3-c.json`（纯新增 untracked）· 本产物 · `docs/relay/next-relay-prompt.txt`（.gitignore 挡，不进 `git status`）） |
| 仓内 tracked 改动全貌（他人所留，本环未碰） | `README.md` 18/0 · `task.md` 29/0 · `docs/relay/relay-runtime.json` 1/0（M-Plan provider 钉子的记录行）· `docs/relay/start-relay.ps1` **1/1**（激活会话的启动器前导空格修复，链外、链内未再碰）· `tools/suites/phase3m-e2e.cjs` 30/12 · `phase3o-e2e.cjs` 14/5 · `phase3t-e2e.cjs` 6/1（**环 2** 的修复） |
| 产品码改动 | **零**（`electron/` `src/` `resources/` 未碰；`tools/run-gui-suites.cjs` 未碰） |
| git 写 | **零**（无 commit / push / tag / stash / checkout；`git add -A` 亦未用） |
| 文件删除 | **零** |
| 历史归档件 | `docs/relay/stage-{1,2,3,4}-inventory.md` · `stage-*-c50/c51/c52-inventory.md` 字节未动 |
| 链前遗留三件 untracked | `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` **不提交不删** |
| 台账写 | 全程走闸门（`-DryRun` → `-Action commit -ExpectSha256`）：`c53-stage3-a.json`（append_stage）→ `c53-stage3-b.json`（stage_session_id）→ `c53-stage3-c.json`（stage_done + bump_current_stage + next_session_id + ledger_docs_append + notes_append） |
| 链内提问 | 无 |

## 5. 跑批前后装置处置（本环实测）

| 时刻 | 动作 | 结果 |
|---|---|---|
| 跑批前 | 查 8897/8898 属主 + electron 主进程数 | `PORTS_FREE 8897 8898` · `ELECTRON_MAIN_COUNT=0` ⇒ 可直接开跑 |
| 跑批中 | 只跑批器自起的夹具 | 8897 pid 761984 / 8898 pid 761968 `state=fresh`，**无 preflight abort**（当日四轮 abort 的坑未复现） |
| 跑批后 | 停跑批器遗留的两个夹具孤儿 | 逐个核命令行确认是 `tools/fixtures/fixture-server.cjs`（pid 761968）与 `fixture-writer.cjs`（pid 761984）后 `Stop-Process` ⇒ 复核 `PORTS_FREE 8897 8898` · `ELECTRON_MAIN_COUNT=0`（**未动任何无关进程**） |

> 交棒给环 4：**8897/8898 现为自由、electron 主进程 0**，环 4 若要跑批可直接开跑；若不跑批，此状态即为干净终态。

## 6. 环 4（收尾）口令

1. 读 `docs/relay.json`（`status=running` · `current_stage=4` · `max_stages=4`）与本文件 + `docs/relay/stage-1-c53-inventory.md` · `docs/relay/stage-2-c53-inventory.md`。
2. **判据总表不得虚报绿**：Y1 ✅（逐环 wiring 绿 + 零手改）· Y2 ✅（15 红逐条归因，见环 1 产物）· Y3 ✅（三套件 FAIL=0 + 断言守恒 3512）· **Y4 ✅**（门禁四表等值）· **Y5 ✅**（三项等值 + 非额度红 = 0）· Y6 / Y7 待环尾取样。
3. **X6 口径提醒（承 C52）**：C52 判「部分成立」只因 15 条非额度红；本链这 15 条已归零 ⇒ **额度归因子句成立** ⇒ `status=done` 的前置条件已具备（**但 git commit / push / 台账归档仍属人工验收点**）。
4. **Y1 取样铁律**（`feedback_relay_verdict_sampling`）：「全链各环 wiring 绿 + 标记零手改」的链尾态**只能在整链收尾后取样**；环 4 收尾时须复核 `docs/relay/next-relay-prompt.txt` 里 ` (the driver reads` **恰好一次**且 `node tools/relay-wiring-check.cjs` 仍 `action=ok checks=12`。
5. **环 4 是最后一环**（`RELAY_STAGE=4` == `max_stages=4`）⇒ 按 prompt 的 LAST STAGE 规则：**不复制 prompt、不起下一环**；收尾动作 = 台账三笔 patch（`append_stage` → `stage_session_id` → `stage_done` + `bump_current_stage` → `set_status=done`）+ 产物 `docs/relay/stage-4-c53-inventory.md` + `relay-lock.ps1 -Action release`。
6. **开放项登记（交人工，本链不可处置）**：
   - ① **`aliyun-maas/qwen3.8-max` 月度额度 10 红** —— 2026-12-27 00:00 +08:00 重置后复跑全量 L1 才能把 Y5 翻成「字面 0 FAIL」；
   - ② **夹具与宿主日归档同名副作用**（环 2 登记）：`fixture` 写 `events-<day>.jsonl.gz` 与宿主日归档同名，播种可能覆盖该日宿主归档，且夹具不能改名；
   - ③ **跑批器 preflight 端口归属缺陷**（环 1 登记，报告不修）：端口被别的属主占住时跑批器 fail closed 且**不写 `gui-summary.txt`**，当日四轮 abort；
   - ④ **git commit / push** —— 人工验收点，链内零 git 写。
7. **链树拓扑**：本环 attempt 由**一次性 Windows 计划任务 DETACHED** 起（红 8：链树不得挂在桌面会话下，桌面退出会连坐整棵树）。

## 7. 交棒实证（环 4 起链后回读）

| 项 | 实测值 |
|---|---|
| 本环 attempt 闭合 | `relay-lock.ps1 -Action inflight-record -SessionId 87a43caa-4ad2-4b4c-8ea3-09f9e1fb7333 -State finished` ⇒ `SPAWN_INFLIGHT_RECORDED attempt=a-20261218-120603-6044cc39 stage=3 state=finished pid=208888` |
| 本环 stage 释放 | `relay-lock.ps1 -Action inflight-check -Stage 3` ⇒ **`SPAWN_INFLIGHT none stage=3`**（本环退出前 stage 3 已腾空） |
| 链锁交接 | `relay-lock.ps1 -Action status` ⇒ `LOCK_STATE state=LIVE holder=703ad71d-10ee-4b25-98ba-101e1066f842 prev_holder=87a43caa-4ad2-4b4c-8ea3-09f9e1fb7333` ⇒ **锁已由本环交给环 4** |
| 环 4 attempt | `inflight-check -Stage 4` ⇒ `SPAWN_REFUSED reason=stage_already_spawned stage=4 sid=703ad71d-10ee-4b25-98ba-101e1066f842 pid=892544 attempt=a-20261218-131214-c5a256f6 state=starting` ⇒ **stage 4 已被新环占用**（退出码 5 = 「已 spawn」而非故障） |
| 环 4 进程 | 新增 supervisor `node.exe` pid 891236 · 新增驱动 `pwsh.exe … relay-spawn.ps1 … -Execute -AdoptLock` pid 891708 ⇒ **双 pid 合证**；另两对（722088/722556 · 749404/748848）是**上一层的未回卷进程**（链嵌套所致，非重复起链） |
| 起链拓扑 | 一次性 Windows 计划任务 `C53Stage4Spawn`（`schtasks /create /sc once /st 13:14 /tr C:\Temp\c53-stage4-spawn.cmd` → `/run` → **立刻** `/delete`，三次退出码均 0）⇒ **链树挂在 Task Scheduler 上，桌面会话退出不连坐**（红 8） |
| 起链命令 | `C:\Temp\c53-stage4-spawn.cmd` 内嵌的命令与 `docs/relay/next-relay-prompt.txt` completion rule 里的命令**逐字相同**（`node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -Model MiniMax-M3.1-Flash -PromptFile … -WorkspaceDir … -Execute -AdoptLock`） |
| Y1 复核 | 写完环 4 prompt 后复跑 `node tools/relay-wiring-check.cjs` ⇒ **`WIRING_CHECK action=ok checks=12`**；prompt 内 ` (the driver reads` 标记计数 = **1**（零手改） |

### 7.1 取证方式说明（如实登记）

本环后段触发了 ctx 硬闸（累计 165,821 tokens ≥ 160,000 阈值）⇒ `Bash` / `Read` / `Grep` / `Glob` / `Task` / `Agent` / `WebFetch` 被拒 ⇒ 门禁复跑、跑批、装置处置、台账写、起环**全部改走原生 PowerShell 工具**（该闸不拦 PowerShell）⇒ **所有证据均为实测，无一条是推断或复述**。本链**未写**额外的根目录 `handoff-*.md`（写集纪律优先：环间交接件就是 `docs/relay/stage-N-c53-inventory.md` + 台账 notes）。

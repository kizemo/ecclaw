# 计划（待起链 · C35）· SPAWN_HINT_V1 消费方上岗（起环侧统一入口 supervisor）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`MaxStages = 4`；主线 = C34 handoff §4.2 **明确候选**（「新工具 `tools/relay-lock-recover.cjs` 只被自测断言，尚未被链内任何运行时组件调用 ⇒ 让消费方真正上岗」）。
> 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **确认轮时间**：2026-12-06（激活会话内）。
- **激活指令原文（逐字）**：
  > 接续 ecclaw 接力链 C35 —— 先读 F:\soft\00selfmade\ecclaw\handoff-ecclaw-c34-spawn-hint-consumer-2026-12-06.md（真源），按其 §4「C35 开工清单」先取证再定主线 → 写 docs\plan-relay-next31.md → 起 4 环；基线本地 HEAD == a64ab54（origin/main 仍 d93eb37，push 待授权），台账已腾位，禁 git add -A，9223 不碰。
- **目标明确性判定**：验收判据可机检（supervisor 透传/恢复/拒绝三态断言 + 假仓端到端闭环 + 既有门禁计数）、范围单一（**唯一新文件 `tools/relay-supervisor.cjs`** + 既有消费方**零改动** + 既有两份自测只增断言 + 两份已跟踪协议文档接线）、关键输入齐备（驱动提示行形状、消费方 CLI 与校验表、驱动落盘路径、台账字段均在本仓已实测）⇒ **无需额外确认轮**，直接进入起链。
- **候选选择理由（激活会话裁决）**：
  - C34 handoff §4.2 只列**一条**明确候选（「让消费方真正上岗」），且该缺口**已由本会话实测复现**（见 §0 事实 1）⇒ 满足 handoff「须先复现再立项」的前置。
  - handoff 同条列出的另一项「L1 全量基线刷新（3202/0/4，跨 10 链未刷新）」**不选**：L1 = 107 套 GUI 回归，需 REAL 族真实 profile + 8897/8898 mock + 独占实例，跑批期会写用户 profile 数据（铁律 11/12/13）⇒ 假红与真红难分，**留作人工批次**，不塞进无人值守链（与 C34 的同一判断一致）。
  - 「让消费方上岗」的实现路径本会话在激活轮问过（自动选中，**按代裁决记录**，非人工明示）：在「新增 `tools/relay-supervisor.cjs` 起环侧包裹」与「改 `docs/relay/relay-watch.ps1` 消费提示」之间选前者。理由：**前者不碰 `docs/relay/*.ps1`**（§3 禁止触碰清单 ⇒ **本链无写集豁免**，比 C33 少一道人工授权），**不改看门狗状态机**（watcher 现有 acquire 路径已自带恢复语义，重构风险面大），**不推翻 C29 铁律**（驱动依旧不编造身份、不自行 acquire），且消费方 `tools/relay-lock-recover.cjs` **一个字节都不改**。
  - ⇒ **主线 = C35「SPAWN_HINT_V1 消费方上岗（起环侧统一入口 supervisor）」**。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行）**：
  > C35 = SPAWN_HINT_V1 消费方上岗（起环侧统一入口 tools/relay-supervisor.cjs）：① 取证复核「tools/relay-lock-recover.cjs 零运行时调用方、只被既有两份自测断言」现状并裁定 supervisor 契约（默认透传 + 唯一触发条件 + 一次性重跑上限 + fail-closed 判定表 + session-id/stage/title 来源 + title 必须无空白）；② 新增唯一新文件 tools/relay-supervisor.cjs（零新增依赖、纯 ASCII、无 BOM、CR=0）：包裹 docs/relay/relay-spawn.ps1，捕获驱动 stdout（经 tools/lib/ps-decode.cjs 解码）与退出码；仅当驱动退出码 == 3 且 stdout 中恰好一行以 SPAWN_HINT_V1 开头时，把整份 stdout 喂给既有消费方 tools/relay-lock-recover.cjs（--stdin，消费方零改动），消费方输出 JSON 且 acquired==true 才用同一参数重跑驱动恰好一次并透传第二次结果；其余一切情形（无提示行 / 提示行不唯一 / 消费方非零退出或 acquired 不为 true / 驱动退出码不是 3）一律原样透传原始 stdout 与退出码、不重跑、不 acquire；supervisor 自己只 spawn 两个固定程序（pwsh 驱动、node 消费方），参数逐个拼装、无 shell、绝不执行提示文本里的任何字符串；③ 协议接线（只改已跟踪文档）：docs/AGENT-RELAY.md 的 cc-haha 起环方式行改为经 supervisor 起环，docs/RELAY-ADAPTATION.md 以 append-only 新增一节记录该口径（§3/§4/§5 一字不改），docs/relay/ACTIVATION-PROMPT.txt 被 .gitignore 挡且由安装器生成故不改；④ 既有 tools/relay-capture-encoding-selftest.ps1 与同名 .cjs 只增断言（透传正例、消费方拒绝时不重跑负例、提示行不唯一时拒绝负例、stdin 与 --driver-output 两路输入一致），不新建重叠套件、不放宽既有断言、不改 tools/relay-lock-recover.cjs 一个字节；⑤ 环 3 门禁全绿（ps-decode 35/0、relay-capture .ps1 ≥158/0、.cjs ≥95/0、fixture-guard 52/0、run-gui-suites-selftest 162/0、regress-diff-selftest 185/0、relay-chain-guard --selftest 46/46、pnpm typecheck 与 pnpm build RC0、MCP 工具数 27、9223 listeners=0），并在 C:/Temp 假仓做端到端实证（驱动 exit 3 + 一行 SPAWN_HINT_V1 + 假仓未生成 .relay.lock → 经 supervisor 跑一次：消费方 acquire 成功、假仓 .relay.lock 已生成、驱动第二次运行不再 lock_prespawn_failed；负例：无提示行时 supervisor 原样透传退出码，真仓链锁全程只读）；⑥ 环 4 收尾交接（台账两笔 patch + 放锁 + 交人工 commit/push + README §5.184/§8/目录行 + task.md 第一百七十九阶段），不跑全量 L1（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）。
- **push 裁决（如实记录）**：激活轮就「C34 四笔 commit 是否现在 push」问过一次，**自动选中「现在 push」但属超时自动选择，按 `feedback_delegate_decisions.md` 规则（push 不在代裁决授权内）视作未获明示授权** ⇒ 本轮**不 push**，`origin/main` 仍为 `d93eb37`；push 留在**人工验收点**（C35 环 4 交人工清单里一并列出）。
- **前置实测（2026-12-06，激活会话亲核）**：
  - `git rev-parse HEAD origin/main` ⇒ `a64ab547ddb642d439216d9de081f5347db95d7f` / `d93eb37797510de2409a2d986355e6d64ff5e094`（**两端不一致**：本地领先 4 笔，见上条裁决）；
  - `docs/relay.json` **不存在** ⇒ 起链不会被 exit 3 挡；
  - 工作树**干净**，仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`），**不提交也不删**；
  - `docs/relay/ACTIVATION-PROMPT.txt` 被 `.gitignore` 第 25 行挡住（安装器生成）⇒ **本链不改它**；
  - `docs/relay/relay-spawn-output/` 被 `.gitignore` 第 35 行挡住 ⇒ 驱动落盘产物不进写集。

## 0. 背景与已知事实（实测，可直接复核）

### 事实 1 · 「消费方零运行时调用方」已复现（C34 handoff §4.2 要求的前置）

全仓 `relay-lock-recover` 命中逐条归类（激活会话实测）：

| 角色 | 位置 |
|---|---|
| **消费方本体** | `tools/relay-lock-recover.cjs`（512 行，C34 唯一新文件，sha256 `AB62BBB7…`，18210 字节） |
| **调用方（仅自测）** | `tools/relay-capture-encoding-selftest.ps1:709`（`$kTool = Join-Path $repoRoot 'tools\relay-lock-recover.cjs'`）· `tools/relay-capture-encoding-selftest.cjs:437`（`path.join(__dirname, 'relay-lock-recover.cjs')`） |
| **文档/台账副本** | `docs/relay/c34-stage2-append.json` · `docs/relay/ledger-moved-2026-12-06-phase178c34chain.json` · `docs/relay/stage-{1,2,3,4}-inventory.md` · `docs/plan-relay-next30.md` · `README.md` §5.183 · `task.md` |
| **运行时调用方** | **零** —— `docs/relay/relay-spawn.ps1` / `relay-watch.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1` **均无一行引用它** |

⇒ 「消费方已经存在，但链上没有任何运行时组件会调用它」这个缺口**客观存在**；C34 交付的是**能力**，C35 补的是**上岗**。

### 事实 2 · 触发面：驱动在链锁缺失时必现该提示

`docs/relay/relay-spawn.ps1` 的 `-AdoptLock` 分支（`:632` 起）：

| 行 | 行为 |
|---|---|
| `:649-658` | 读 `docs/relay/.relay.lock` 的 `holder`；**读不到或为空** ⇒ `$chainLockHolder = ''` |
| `:660-668` | holder 为空 ⇒ 打印**一行** `SPAWN_HINT …`（自由文本）+ **一行** `SPAWN_HINT_V1 …`（机器可读，C33 加的）；**驱动不编造身份、不自行 acquire**（C29 铁律） |
| `:672-687` | 仍以**无 `-SessionId`** 的参数调 `relay-lock.ps1 -Action prespawn` ⇒ 锁脚本答 `missing_session` / **exit 6** ⇒ 驱动打印 `FAIL reason=lock_prespawn_failed exit=6` 并 **exit 3** |
| `:815-823` | **失败路径不写** `docs/relay/relay-spawn-output/<session-id>.txt`（该落盘在起环成功路径末尾）⇒ 失败时的提示**只在 stdout** |

⇒ 失败时驱动以 **exit 3** 退出，提示行只在 stdout —— 这决定了 supervisor 必须**自己捕获 stdout**（不能靠驱动落盘文件）。

### 事实 3 · 消费方的既有契约（消费方**零改动**，只复用）

`tools/relay-lock-recover.cjs` 头部契约（`:35-44`）：

```
node tools/relay-lock-recover.cjs ( --driver-output <file> | --stdin )
        [ --session-id <id> ] [ --stage <n> ] [ --title <t> ]
        [ --lock-script <abs path> ] [ --ledger <path> ] [ --dry-run ]
退出码：0 = 校验通过（dry run 或真的拿到锁） / 2 = 用法错 / 3 = 拒绝（校验失败，未执行任何东西） / 4 = 锁脚本跑了但非零
```

关键校验（**supervisor 必须尊重，不得绕过**）：

| 校验点 | 代码位置 | 口径 |
|---|---|---|
| `session_id` 来源 | `:221-240` | 显式 `--session-id` 优先，否则读台账 `next_session_id` |
| `stage` | `:242-248` | **必须**是十进制非负整数（`stage_invalid`） |
| `title` | `:250-257` | 非空、**不含任何空白**（`/\s/`）、不含 `<` `>`（`title_missing`） |
| `hint_argv` 形状 | `:66-71` | 必须逐字等于 `relay-lock.ps1\|-Action\|acquire\|-SessionId\|<v>\|-Stage\|<v>\|-Title\|<v>` |
| 占位符替换 | `:416` | 三个占位符必须**全部**被实参替换，否则 `placeholder_not_substituted` |
| 执行方式 | `:299-306` | **固定逐参数拼装** `pwsh -NoProfile -ExecutionPolicy Bypass -File <lock> -Action acquire -SessionId <id> -Stage <n> -Title <t>`，**无 shell**、**不 exec 提示文本** |

⇒ **title 不能取台账 `stage_titles` 原文**（含空格/中文括号，必被消费方拒）⇒ 缺省用无空白形态（如 `relay-<stage>`）；**stage** 缺省取台账 `current_stage`；**session-id** 缺省取驱动 stdout 的 `SPAWN_SESSION_ID id=…`（`relay-spawn.ps1:593`）或台账 `next_session_id`。**具体取值口径由环 1 裁定并落成可判定规则**。

### 事实 4 · 现有起环路径（协议接线点）

| 位置 | 内容 | 本链处置 |
|---|---|---|
| `docs/AGENT-RELAY.md:375` | `cc-haha` 起环方式 = `docs\relay\relay-spawn.ps1 -Runtime cc-haha -Execute -AdoptLock` | **改这一行**（已跟踪）⇒ 改为经 supervisor 起环 |
| `docs/relay/ACTIVATION-PROMPT.txt` STEP 2（`:92`） | 同上命令 | **不改**（`.gitignore` 第 25 行挡住，安装器生成） |
| `docs/RELAY-ADAPTATION.md` §9 | 运行时与起环方式（安装器自动填） | **不改 §9**；改以 **append-only 新增一节**（沿用 C33 的 §10 追加范式）记录本链口径，**§3 / §4 / §5 一字不改** |
| `docs/relay/relay-watch.ps1:242` | 看门狗 `-AutoRespawn` 自带 `-Action acquire`（人工配方） | **一字不改**；与 supervisor 是两条独立恢复路径，supervisor 只处理「驱动 exit 3 且吐提示」这一种 |

### 事实 5 · 缺口补法为什么落在 `tools\`（不改驱动、不推翻 C29）

- C29 铁律：**驱动不编造身份、不自行 acquire** ⇒ 让驱动自己执行提示 = 推翻 C29，不做（激活轮已把该选项排除）。
- `docs\relay\*.ps1` 落在 `docs/RELAY-ADAPTATION.md` §3 **禁止触碰清单** ⇒ 改驱动 / 改看门狗都要 **§10 式写集豁免**（C33 走过一次，需用户书面授权）。**本链不碰该目录任何 `.ps1`** ⇒ **C35 无需写集豁免**（相对 C33/C34 再少一道人工授权）。
- supervisor 因此作为**独立新工具**落在 `tools\`（§3 允许写集内），只**调用** `relay-spawn.ps1` 与既有消费方，**不改**二者。

## 1. 基线（供本链起点核对，**勿沿用旧数**）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套）** | C23；C24–C34 未跑全量，沿用 |
| `relay-capture-encoding-selftest.ps1` | **158 / 0** | C34 收官 |
| `relay-capture-encoding-selftest.cjs` | **95 / 0** | C34 收官 |
| `ps-decode-selftest` | **35 / 0** | C30 环 3/4 |
| 夹具守卫 / 跑批器 / 差分器 / 链环守卫 | **52/0 · 162/0 · 185/0 · 46/46** | C30 |
| typecheck / build | RC0 | C34 环 3 |
| MCP 工具数 | **27** | 红线，不得增减 |
| 新增依赖 | **0** | — |
| git 基线 | 本地 `HEAD == a64ab54`；`origin/main == d93eb37`（**未 push**，见裁决） | 2026-12-06 激活会话实测 |
| 链锁 / 台账 | `LOCK_FREE` / `docs\relay.json` 不存在 | 同上 |

## 2. C35 四环设计

### 环 1 · 取证与口径裁定（**零产品码改动**）

1. **「零运行时调用方」复核**：环 1 **独立复现** §0 事实 1（逐条归类），结论写进 `docs/relay/stage-1-inventory.md`。若复核结论与计划文**不一致**（例如发现真有运行时调用方）⇒ 写 `blocked`，停下等人，**不擅自改主线**。
2. **supervisor 契约裁定**（本环唯一设计决策，必须落成可判定规则）：
   - **接口**：`node tools/relay-supervisor.cjs [--spawn-script <abs>] [--session-id <id>] [--stage <n>] [--title <t>] [--lock-script <abs>] [--ledger <abs>] [--dry-run] -- <传给 relay-spawn.ps1 的参数…>`；`--` 之后**原样**转交驱动。
   - **默认行为 = 透传**：驱动 stdout（字节保真）与退出码**原样**转发给 supervisor 的调用者；supervisor **不改变**退出码语义（除「恢复成功」这一种情形，见下）。
   - **唯一触发条件**（三者同时成立才动作）：① 驱动退出码 **== 3**；② 驱动 stdout 中**恰好一行**以 `SPAWN_HINT_V1` 开头（0 行 ⇒ 不动作；≥2 行 ⇒ **判红拒绝**，不动作）；③ 消费方对整份 stdout 校验通过并返回 `acquired == true`。
   - **动作**：用**同一参数**重跑驱动**恰好一次**（硬上限 1 次，禁止循环），并透传**第二次**的 stdout 与退出码。
   - **fail-closed 判定表**（任一不成立 ⇒ 不重跑、不 acquire、原样透传 + 打印一行机器可读结论）：驱动退出码 ≠ 3 / 提示行 0 行 / 提示行 ≥2 行 / 消费方退出码 ≠ 0 / 消费方 JSON 的 `acquired` 不为 `true` / 消费方 JSON 不可解析 / `--dry-run` 时消费方返回 `acquired=false`（**不得**据此重跑）。
   - **参数来源优先级**（不得从提示文本取值）：`session-id` = 显式 `--session-id` > 驱动 stdout 的 `SPAWN_SESSION_ID id=…` > 台账 `next_session_id`；`stage` = 显式 `--stage` > 台账 `current_stage`；`title` = 显式 `--title` > 无空白缺省形态（由环 1 定名并落成规则，**不得**用台账 `stage_titles` 原文，因其含空白必被消费方拒）。
   - **执行边界**：supervisor 只 spawn **两个固定程序** —— `pwsh … -File <spawn-script> <参数…>` 与 `node tools/relay-lock-recover.cjs --stdin …`；参数**逐个拼装**、**无 shell**、**绝不执行提示文本里的任何字符串**；`<spawn-script>` / `<lock-script>` 必须为**绝对路径且存在**，否则拒绝（不 spawn 任何东西）。
   - **输出**：supervisor 自己打印**一行**机器可读结论（如 `SUPERVISOR_DECISION action=passthrough|recovered|refused reason=…`）+ 驱动 stdout 原样转发。
3. **写集登记**：环 1 **append-only** 登记本链写集（**不得**改 `docs/RELAY-ADAPTATION.md` §3/§4/§5/§9；**本链无豁免**，不需要新节）。
4. 产出 `docs/relay/stage-1-inventory.md`（⚠ 先把 C34 同名产物复制为 `stage-1-c34-inventory.md`，**复制不删原件**）。

### 环 2 · 实施（**一个新文件 + 既有自测只增断言 + 两份已跟踪协议文档接线**）

- **新增** `tools/relay-supervisor.cjs`：按环 1 裁定的契约实现（纯 ASCII、无 BOM、CR=0；**零新增依赖**；不联网；不写工作树；不写台账；**不写真仓链锁**，除非操作员显式指定 `--lock-script`）。
- `tools/relay-capture-encoding-selftest.ps1`：**只增断言** —— 透传正例（驱动非 3 退出 ⇒ stdout 与退出码逐字不变、无重跑）/ 恢复正例（驱动 exit 3 + 恰好一行合法提示 ⇒ 消费方被调用、驱动**恰好重跑一次**）/ 拒绝负例（提示行 0 行、提示行 2 行、消费方拒绝 ⇒ **不重跑**、退出码原样）/ 两路输入一致（`--stdin` 与 `--driver-output` 喂同一份 stdout 结论一致）。
- `tools/relay-capture-encoding-selftest.cjs`：同步**只增断言**（**不 spawn** 的纯解析/判定级断言，与既有 `.cjs` 侧口径一致；PS 捕获点普查基线恒为 **8**，**不得顶高**）。
- **协议接线（只改已跟踪文档）**：`docs/AGENT-RELAY.md` 的 `cc-haha` 起环方式行（`:375` 附近）改为经 supervisor 起环（保留原命令原文以便对照）；`docs/RELAY-ADAPTATION.md` **append-only 追加**一节（沿用 §10 范式）记录「supervisor 为标准起环包装」这一口径与「§3 禁止触碰清单未变、本链无豁免」。
- **不动**：`docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-watch.ps1` / `relay-ledger.ps1` / `start-relay.ps1` / `docs/relay/ACTIVATION-PROMPT.txt`（gitignore 挡、安装器生成）**一个字节都不改**；**`tools/relay-lock-recover.cjs` 一个字节都不改**；**产品码零改动**；MCP 恒 27。

### 环 3 · 实测对拍 + 门禁全绿

- **假仓端到端**（临时产物只落 `C:/Temp/`，用完保留不删；沿用 C34 假仓做法：假仓内放 `relay-spawn.ps1` + `relay-lock.ps1` **副本**，驱动从 `PSScriptRoot` 解析锁脚本与 `.relay.lock`）：
  1. **直跑真驱动（假仓副本）** ⇒ 断言 **exit 3** + **一行** `SPAWN_HINT` + **一行** `SPAWN_HINT_V1`（逐字）+ 假仓**未**生成 `.relay.lock`；
  2. **跑 supervisor**（`--spawn-script` 与 `--lock-script` 均指向**假仓副本**）⇒ 断言：supervisor 判定 `recovered`、消费方 acquire 成功、假仓 `.relay.lock` **已生成**、驱动**第二次**运行**不再**出现 `FAIL reason=lock_prespawn_failed`、重跑次数**恰好 1**；
  3. **负例**：把驱动输出换成**不含提示行** ⇒ supervisor **原样透传**退出码且**不重跑**；提示行出现**两行** ⇒ supervisor **拒绝**、不重跑、不 acquire；
  4. **真仓链锁全程只读**（`LOCK_FREE` 不得被本链改动）—— 收尾复核 `relay-lock.ps1 -Action status` 逐字相同。
- **门禁全绿**：`ps-decode-selftest` 35/0 · `relay-capture-encoding-selftest.ps1`（**≥158 + 新增**）/0 · `.cjs`（**≥95 + 新增**）/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` 162/0 · `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27** · 9223 listeners = 0。
- **不得真起第二条链、不得占真锁**；9223 全程不碰；8898 在位夹具不得无主静默 kill。
- 不跑全量 L1 ⇒ 基线沿用 **3202 / 0 / 4**。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C34 四份同名产物为 `stage-{1,2,3,4}-c34-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：git commit + push（**禁 `git add -A` / `git add .`**；**C34 的 4 笔 commit 尚未 push，一并列进清单**）；活台账 move 腾位；README 目录行 + 新 `## 5.184` + §8「当前状态（2026-12-06 · C35）」；`task.md` 第一百七十九阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得**起不存在的第 5 环。

## 3. 红线（本链专用）

- **写集（逐条列全）**：
  - `tools/relay-supervisor.cjs` —— **本链唯一新文件**（零新增依赖、纯 ASCII、无 BOM、CR=0）。
  - `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` —— **只增断言**，不放宽、不删改既有断言。
  - `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md`（**append-only 新增节**）—— 协议接线。
  - `docs/relay/stage-*-inventory.md` + `docs/relay/stage-*-c34-inventory.md` + `docs/relay/c35-stage{1,2,3,4}-{append,done}.json` + `docs/relay/next-relay-prompt.txt`。
  - `docs/plan-relay-next31.md`（本文件）。
  - 台账 patch（只经 `docs/relay/relay-ledger.ps1` 闸门）。
  - **产品码零改动**；MCP 恒 **27**；零新增依赖。
- **不改驱动与锁脚本**：`docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `relay-watch.ps1` / `start-relay.ps1` **一个字节都不改** ⇒ **本链无写集豁免**（C33 的 §10 豁免**不适用于本链**）。
- **不改消费方**：`tools/relay-lock-recover.cjs` **一个字节都不改**（只被调用）。
- **不动 `docs/RELAY-ADAPTATION.md` 的 §3 / §4 / §5 / §9**（只允许 append-only 新增一节）。
- **不改 `docs/relay/ACTIVATION-PROMPT.txt`**（`.gitignore` 挡 + 安装器生成）。
- **只读**：自测不得联网、不得写工作树、不得写台账、不得写**真仓**链锁、不得起会话；临时产物只落 `C:/Temp/`。
- **绝不执行提示文本里的任意字符串**：supervisor 只按固定参数表 spawn `pwsh … -File <spawn-script> …` 与 `node …/relay-lock-recover.cjs --stdin …`；脚本路径必须绝对且存在。
- **默认透传**：supervisor 的**默认**是透明代理；只有「驱动 exit 3 + 恰好一行合法提示 + 消费方 acquired==true」这一条路径才允许重跑，**重跑上限 1 次**。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**9223 全程不碰**；禁止无主静默 kill 进程。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字保留，随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
- 5 个链前遗留 untracked **不提交也不删**；`C:\Temp\c34-*` 与既有 `c27-*`~`c34-*` 证据目录一律不删。

## 4. 起链（激活会话执行，B33 裁决后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 -PlanDoc docs/plan-relay-next31.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零运行时调用方复核 + supervisor 契约裁定 + 写集登记）; 2. 实施（新工具 tools/relay-supervisor.cjs + 既有自测只增断言 + 两份已跟踪协议文档接线）; 3. 实测对拍（假仓端到端 + 门禁全绿）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传**仓库相对路径**；**不传** `-ExpectedHostProject`（本仓无 `host-project.txt`，沿用 C32/C33/C34 做法）。
起链后按 `docs/relay/ACTIVATION-PROMPT.txt` STEP 2 用
`relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`
（建议 detached `Start-Process`，输出重定向到 `C:\Temp\`）。

## 5. 铁律提醒（沿用 C21–C34）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写；末环按 C28/C29 配方改为「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」须三证核对（台账该环 `done` + `c35-stageN-done.json` + 产物无占位残留标记）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`（+`bump_current_stage`/`next_session_id`）一笔；末环 `set_status=done` 与 `stage_done` 同笔。
- **本链不加第二套门禁阈值**；新工具只进既有两份自测，是否另接其它门禁留给环 1 裁定。

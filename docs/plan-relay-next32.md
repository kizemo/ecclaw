# 计划（待起链 · C36）· 让 supervisor 真正上岗（运行时唯一起环包装器）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`MaxStages = 4`；主线 = C35 handoff §4.2 **线索 A**（「`tools/relay-supervisor.cjs` 自己也没有被任何运行时组件调用」）。
> 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **确认轮时间**：2026-12-06（激活会话内）。
- **激活指令原文（逐字）**：
  > 先读 F:\soft\00selfmade\ecclaw\handoff-ecclaw-c35-supervisor-on-duty-2026-12-06.md，按其 §4 线索 A（supervisor 自身仍零运行时调用方）先取证再定主线。先commit  push，提交到github。
- **确认轮问答（用户逐字选定，3 问合并成一轮）**：
  - Q1「C36 主线选哪个」→ **A：让 supervisor 真正上岗（推荐）**
  - Q2「AGENTS.md / CLAUDE.md 的家规『起环方式』散文口径要不要同步改成 supervisor 形式」→ **不改家规，只改 docs（推荐，免豁免）**
  - Q3「supervisor 的驱动超时怎么修」→ **默认无超时 + 可选覆盖（推荐）**
- **目标明确性判定**：验收判据可机检（零运行时调用方复核 + 超时源码级/行为级断言 + 假仓端到端 + 接线形态断言 + 既有门禁计数）、范围单一（`tools/relay-supervisor.cjs` 超时语义 + 既有两份自测只增断言 + `docs/relay/relay-runtime.json` 接线 + 两份已跟踪协议文档）、关键输入齐备（驱动的三条调用方路径、每环实测耗时、supervisor 源码行号、descriptor 字段优先级均在本仓已实测）⇒ **无需额外确认轮**，直接进入起链。
- **候选选择理由（激活会话裁决，逐条对应 handoff §4.2）**：
  - **线索 A 选**：本会话已**独立复现**该缺口（全仓引用逐条归类，见 §0 事实 1）⇒ 满足 handoff「须先复现再立项」的前置。
  - **线索 B 不选**：L1 全量基线仍停在 C23 = 3202/0/4，跨 11 链未刷新；但需 REAL 族真实 profile + 8897/8898 mock + 抢 profile 数据（铁律 11/12/13），**不适合无人值守链**，留人工批次（与 C34/C35 同一判断）。
  - **线索 C 不选**：`run-gui-suites-selftest` 的 160/2 是 CIM 间歇不可见造成的环境性假红，修法要改门禁行为（§4/§6 人工验收点），宜人工单独立项。
  - **线索 D 不选**：`relay-spawn-output/<id>.txt` 失败路径不落盘属**改驱动**（`docs\relay\*.ps1` ⇒ 必须写集豁免），且与线索 A 的接线点同源，不宜同轮并行。
  - ⇒ **主线 = C36「让 supervisor 真正上岗（运行时唯一起环包装器）」**。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行）**：
  > C36 = 让 tools/relay-supervisor.cjs 真正上岗（运行时唯一起环包装器）：① 取证复核「supervisor 零运行时调用方」并普查 docs/relay/relay-spawn.ps1 的全部调用方（relay-watch.ps1 看门狗、docs/relay/relay-runtime.json 的 spawn_command 经 start-relay.ps1 嵌入 next-relay-prompt.txt、AGENTS.md/CLAUDE.md/RELAY-ADAPTATION.md 散文口径）；② 修掉硬地雷：tools/relay-supervisor.cjs 的 runDriver 现用 spawnSync timeout 600000（10 分钟），而驱动是同步等整环跑完（relay-spawn.ps1:781 Invoke-CapturedProcess 读到 EOF、驱动自身零超时），C35 实测每环 14 至 21.5 分钟（链起 15:13:06、环1 完 15:29:32、环2 完 15:49:09、环3 完 16:03:09、环4 完 16:24:38）⇒ 照现状接线会在第 10 分钟腰斩正在跑的那一环；改为默认无超时（timeout 缺省或 0）+ 新增可选 --driver-timeout-ms 显式覆盖（测试与人工兜底用），零新增依赖、纯 ASCII、无 BOM、CR=0；③ 接线（只改已跟踪文件）：docs/relay/relay-runtime.json 的 spawn_command 改为「node <repo>/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile <repo>/docs/relay/next-relay-prompt.txt -WorkspaceDir <repo> -Execute -AdoptLock」（该文件是 git 已跟踪的 .json，落在允许写集 docs 内，且不在 RELAY-ADAPTATION.md §3 禁止触碰清单 docs\relay\*.ps1 内 ⇒ 本链无写集豁免）；docs/AGENT-RELAY.md 第 10.1 与 10.9 节、docs/RELAY-ADAPTATION.md（append-only 新增第 12 节）同步口径；AGENTS.md 与 CLAUDE.md 的家规散文按用户裁决不改 ⇒ 须在第 12 节写明「运行时起环命令以 relay-runtime.json 的 spawn_command 与 prompt 内嵌命令为准，家规散文为兼容表述」；④ 既有 tools/relay-capture-encoding-selftest.ps1 与同名 .cjs 只增断言（默认无超时的源码级与行为级断言、--driver-timeout-ms 覆盖生效且不重跑、假仓端到端闭环不回归、relay-runtime.json 的 spawn_command 形态断言与 start-relay.ps1 渲染规则复现），不放宽既有断言、不新建重叠套件、不改 tools/relay-lock-recover.cjs 一个字节；⑤ 环 3 门禁全绿（ps-decode 35/0、relay-capture .ps1 至少 193/0、.cjs 至少 163/0、fixture-guard 52/0、run-gui-suites-selftest 至少 160 且假红须如实标注、regress-diff-selftest 185/0、relay-chain-guard --selftest 46/46、pnpm typecheck 与 pnpm build RC0、MCP 工具数 27、9223 listeners 为 0），并在 C:/Temp 假仓做端到端实证（假驱动 sleep 3 秒：默认无超时则正常完成且不重跑、--driver-timeout-ms 1000 则被打断退出码非 0 且不重跑；继承 C35 的锁缺失闭环：驱动 exit 3 加一行 SPAWN_HINT_V1、消费方 acquire 成功、驱动恰好重跑一次；真仓链锁全程只读）；⑥ 环 4 收尾交接（台账两笔 patch + 放锁 + 交人工 commit 与 push + README 第 5.185 节与第 8 节与目录行 179 改 180 + task.md 第一百八十阶段），不跑全量 L1（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）；⑦ 如实记录接线生效边界：C36 链自身的起环命令在起链时已固化于 next-relay-prompt.txt（家规散文与 prompt 内均为裸驱动），故新接线自 C37 链起生效。
- **push 裁决（如实记录）**：激活轮用户**明示**「先commit push，提交到github」⇒ 本轮 push **已获授权且已执行**：`git push origin main` rc=0，`d93eb37..047e19f`（C34 四笔 + C35 两笔，共 6 笔），推完核对 `git rev-parse HEAD` 与 `git rev-parse origin/main` **逐字相同**（`047e19fda5c547f322b552362bce982b9531dbdd`）。代理探测：直连 github.com 200、127.0.0.1:7897 200、127.0.0.1:49358 000 ⇒ 走 git 全局配置的 7897 一次成功，无需 Git Data API 兜底。**C36 链内的 commit/push 仍属人工验收点**（链环零 git 写）。
- **前置实测（2026-12-06，激活会话亲核）**：
  - `git rev-parse HEAD origin/main` ⇒ 两端均为 `047e19fda5c547f322b552362bce982b9531dbdd`（push 后已一致）；工作树仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`），**不提交也不删**；
  - `docs/relay.json` **不存在**（C35 收官时已 move 到 `docs/relay/ledger-moved-2026-12-06-phase179c35chain.json`）⇒ 起链不会被 exit 3 挡；
  - `docs/relay/relay-lock.ps1 -Action status` ⇒ `LOCK_FREE`；`docs/relay/.relay-watch.lock` 不存在 ⇒ 无看门狗在跑；
  - `docs/relay/relay-runtime.json` 是 **git 已跟踪**的 `.json`（`git ls-files` 命中）⇒ 改动进版本控制，且**不匹配** §3 禁止触碰清单 `docs\relay\*.ps1`；
  - `node` 在 PATH 上（v26.13.0，`/d/Program Files/nodejs/node`）⇒ supervisor 可由 `node <path>` 直接起；
  - `docs/relay/ACTIVATION-PROMPT.txt` 被 `.gitignore` 挡（安装器生成）⇒ **本链不改它**。

## 0. 背景与已知事实（实测，可直接复核）

### 事实 1 · 「supervisor 零运行时调用方」已复现（线索 A 的前置）

全仓 `relay-supervisor` 命中逐条归类（激活会话实测）：

| 角色 | 位置 |
|---|---|
| **supervisor 本体** | `tools/relay-supervisor.cjs`（C35 唯一新文件，17668 字节，sha256 `82EFECEA…`） |
| **调用方（仅自测）** | `tools/relay-capture-encoding-selftest.ps1:890` · `tools/relay-capture-encoding-selftest.cjs:530,540,584,613,652` |
| **文档口径** | `docs/AGENT-RELAY.md:375,429,433,443,449` · `docs/RELAY-ADAPTATION.md:137-161` · `README.md:6620-6661` · `task.md:4805-4814` |
| **链内产物/台账副本** | `docs/plan-relay-next31.md` · `docs/relay/stage-{1,2,3,4}-inventory.md` · `docs/relay/c35-stage{1,2,3,4}-*.json` · `docs/relay/ledger-moved-2026-12-06-phase179c35chain.json` |
| **运行时调用方** | **零** —— `docs/relay/relay-spawn.ps1` · `relay-watch.ps1` · `relay-lock.ps1` · `relay-ledger.ps1` · `start-relay.ps1` **均无一行引用它** |

⇒ 「supervisor 已存在且能力完整，但链上没有任何运行时组件会调用它」这个缺口**客观存在**；C35 交付的是**能力**，C36 补的是**上岗**。

### 事实 2 · 驱动的全部调用方（接线点普查）

| 调用方 | 位置 | 性质 |
|---|---|---|
| **看门狗自动重生** | `docs/relay/relay-watch.ps1:71`（默认 `$SpawnScript`）· `:251-255`（`Start-Process pwsh -File $SpawnScript … -Execute -AdoptLock`） | **唯一程序化**调用驱动的代码；`.ps1` ⇒ §3 禁止触碰，**本链不改** |
| **descriptor 命令 → prompt** | `docs/relay/relay-runtime.json` 的 `spawn_command` → `docs/relay/start-relay.ps1:806-812` 取值 → `:823-824` 转正斜杠 → `:874` 写进 `completionRule`（「then start the next link with: …」）→ **每一环都照它起下一环**；同一串也进激活包（`:876`） | **本链的接线点**（`.json`，免写集豁免） |
| **启动器默认串（死代码）** | `docs/relay/start-relay.ps1:810` | 仅当 descriptor 的 `spawn_command` 为空才用 ⇒ **当前不走**，本链不改（`.ps1`） |
| **家规散文口径** | `AGENTS.md:110` · `CLAUDE.md:19` · `docs/RELAY-ADAPTATION.md` §9（`:108`） | 人手敲的同一条命令；**按用户裁决不改**（不在允许写集内） |
| **`spawn_rule` 字段** | `docs/relay/relay-runtime.json:6` | **未被** `start-relay.ps1` 使用（只有 `spawn_command` 进 prompt）⇒ 本链不改它 |

⇒ 运行时起环命令的**唯一权威源**是 `docs/relay/relay-runtime.json` 的 `spawn_command`。

### 事实 3 · 硬地雷：supervisor 的 600 秒超时会腰斩在跑的环（**决定本链主线**）

| 项 | 实测 |
|---|---|
| supervisor 的驱动超时 | `tools/relay-supervisor.cjs:305-310`：`spawnSync(psExe, args, { …, timeout: 600000 … })` ⇒ **10 分钟** |
| 驱动的运行语义 | `docs/relay/relay-spawn.ps1:781` `Invoke-CapturedProcess` → `:192-210` 读 stdout/stderr **直到 EOF** ⇒ **同步等整环跑完**；驱动自身**零 timeout**（全文件 grep `timeout` 无命中） |
| C35 实测每环耗时 | 链起 `15:13:06`；环1 完 `15:29:32`（≈16.4 分）· 环2 完 `15:49:09`（≈19.6 分）· 环3 完 `16:03:09`（≈14.0 分）· 环4 完 `16:24:38`（≈21.5 分） |
| 结论 | **四环全部超过 600 秒** ⇒ 照现状把 supervisor 接到起环命令上，`spawnSync` 会在第 10 分钟**掐死驱动**，正在跑的那一环当场被腰斩 |
| 为什么 C35 自测没发现 | C35 的假仓端到端用的是**秒退的假驱动**（`tools/relay-capture-encoding-selftest.ps1` 的 `M1` 组）⇒ 600 秒这条路径**从未被覆盖** |

⇒ C36 的**第一件事**是把这条超时改掉；不改成「默认无超时 + 可选覆盖」，接线只会制造一条新的死法。

### 事实 4 · 接线点免写集豁免（比 C33/C35 少一道人工授权）

- §3 允许写集：`docs\` · `electron\` · `resources\` · `src\` · `tools\`；禁止触碰：`.github\workflows\` · `**\.env*` · `**\*.key` · `**\*.pem` · `**\*.pfx` · `scripts\publish-*` · `scripts\release-*` · `scripts\deploy-*` · `scripts\sign-*` · `**\gate*.ps1` · `docs\relay\*.ps1`。
- `docs/relay/relay-runtime.json` 是 `.json`（非 `.ps1`）且落在 `docs\` ⇒ **允许写、零豁免**。
- `AGENTS.md` / `CLAUDE.md` 在仓库根，**不在**允许写集内 ⇒ 按用户裁决**不改**（改则须写集豁免）。
- **维护性代价（如实记录）**：`relay-runtime.json` 由安装器生成（`installed_at=2026-11-29`），**重装/换运行时会覆盖 `spawn_command`** ⇒ 须在 `docs/RELAY-ADAPTATION.md` 第 12 节写明「重装后须复核 spawn_command」。

### 事实 5 · 接线生效的边界（诚实的前置声明）

- 起链时 `start-relay.ps1` 把 `spawn_command` **固化**进 `docs/relay/next-relay-prompt.txt`；链上每环只对 prompt 做四处替换（`RELAY_STAGE` / `RELAY_ARTIFACT` / `RELAY_SESSION_ID` / `RELAY_LINK`），**命令部分不动**。
- ⇒ **C36 链自身仍走裸驱动**（起链时 `relay-runtime.json` 还是旧值）⇒ **无自伤风险**；新接线**自 C37 链起生效**。C36 负责「接完 + 实证新命令形态可用」，C37 负责「链真的经 supervisor 跑起来」。
- 家规散文（`AGENTS.md:110` / `CLAUDE.md:19`）按裁决仍写裸驱动 ⇒ 与 prompt 内嵌命令存在**文字差异**；实际执行依据是 prompt 的 `completionRule`（逐环即时指令）+ `docs/RELAY-ADAPTATION.md` 第 12 节（本项目裁决）。**该差异必须如实写进第 12 节**，不得假装一致。

### 事实 6 · supervisor 既有契约（只读复用，本链**不改**判定表）

`tools/relay-supervisor.cjs` 头部契约六条铁律（`:21-35`）：默认逐字节透传 · 唯一触发（三条件）· 重跑上限 1 · 提示文本永不被执行 · PowerShell 可执行名运行时解析（保住 `tools\ps-decode-selftest.cjs` ⑹ 组捕获点普查基线 **8**）· 输出经 `tools\lib\ps-decode.cjs` 解码（禁硬 utf8）。
参数来源（`:202-217`）：`session-id` = 显式 > 驱动 stdout 的 `SPAWN_SESSION_ID` > 台账 `next_session_id`；`stage` = 显式 > 台账 `current_stage`；`title` = 显式 > 缺省 `relay-supervisor-stage-<n>`（**无空白**，台账 `stage_titles` 原文含空白必被消费方拒）。
执行边界（`:302`）：`runDriver` 拼装 `['-NoProfile','-ExecutionPolicy','Bypass','-File', spawnScript].concat(driverArgs)` ⇒ **`--` 之后的参数是驱动的参数，不含 `-File <driver>`**；驱动路径由 `--spawn-script`（缺省 = 仓内 `docs/relay/relay-spawn.ps1`）决定。

## 1. 基线（供本链起点核对，**勿沿用旧数**）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套）** | C23；C24–C35 未跑全量，沿用 |
| `relay-capture-encoding-selftest.ps1` | **193 / 0** | C35 收官 |
| `relay-capture-encoding-selftest.cjs` | **163 / 0** | C35 收官 |
| `ps-decode-selftest` | **35 / 0** | C30 环 3/4 |
| 夹具守卫 / 跑批器 / 差分器 / 链环守卫 | **52/0 · 160/2（环境性假红，见下）· 185/0 · 46/46** | C30 / C35 环 4 |
| typecheck / build | RC0 | C35 环 3 |
| MCP 工具数 | **27** | 红线，不得增减 |
| 新增依赖 | **0** | — |
| git 基线 | 本地 `HEAD == origin/main == 047e19f`（push 已完成） | 2026-12-06 激活会话实测 |
| 链锁 / 台账 / 看门狗 | `LOCK_FREE` / `docs\relay.json` 不存在 / 无 `.relay-watch.lock` | 同上 |

⚠ `run-gui-suites-selftest` 的 **160/2** 是 CIM 视图间歇不可见造成的**环境性假红**（`tools/fixture-guard.cjs` 的 `findPortOwnerDetail` 对刚起的进程间歇返空 ⇒ 端口判 `missing` ⇒ 误起在位夹具 ⇒ `EADDRINUSE`）；本链该文件与 `tools/fixture-guard.cjs` **一字未动** ⇒ 若复跑仍是 160/2，**按假红如实标注**，不得改门禁行为、不得把红说成绿。

## 2. C36 四环设计

### 环 1 · 取证与口径裁定（**零产品码改动**）

1. **线索 A 复核**：独立复现 §0 事实 1（逐条归类）与事实 2（驱动调用方普查），结论写进 `docs/relay/stage-1-inventory.md`。若复核结论与计划文**不一致**（例如发现真有运行时调用方、或 descriptor 字段优先级不同）⇒ 写 `blocked`，停下等人，**不擅自改主线**。
2. **超时地雷复算**：核实 §0 事实 3 的四行（源码行号、驱动语义、每环实测耗时、C35 自测盲区），并**裁定修复形态**：`runDriver` 的 `timeout` 缺省或 0（node 语义：`> 0` 才生效）⇒ **默认无超时**；新增可选 `--driver-timeout-ms <n>`（`> 0` 时才传给 `spawnSync`）供自测与人工兜底。**裁定须落成可判定规则**：① 源码中 `600000` **零命中**；② 默认路径不传 `timeout`；③ 显式传 `--driver-timeout-ms` 时**确实**传给 `spawnSync`。
3. **接线形态裁定**：裁定 `docs/relay/relay-runtime.json` 的 `spawn_command` **逐字**形态（含 `node <repo>/tools/relay-supervisor.cjs -- ` 前缀与 ` -- ` 之后的驱动参数集合），并裁定 `start-relay.ps1` 的渲染规则（`:812` 的 `{REPO}` 替换 + `:824` 的正斜杠化）在该形态下的**逐字输出**（供自测复现断言）。同时裁定 `docs/AGENT-RELAY.md` 与 `docs/RELAY-ADAPTATION.md` 的**逐字**改法（append-only 新增第 12 节，§3/§4/§5/§9 一字不改）。
4. **写集登记**：环 1 append-only 登记本链写集（**本链无豁免**：不碰 `docs\relay\*.ps1`、不碰 `AGENTS.md` / `CLAUDE.md`、不碰门禁阈值）。
5. 产出 `docs/relay/stage-1-inventory.md`（⚠ 先把 C35 同名产物复制为 `stage-1-c35-inventory.md`，**复制不删原件**）。

### 环 2 · 实施（**改一个工具 + 一份 descriptor + 两份协议文档 + 两份自测只增断言**）

- **改** `tools/relay-supervisor.cjs`（**只改超时语义**，判定表/透传/重跑上限/执行边界/解码路径**一字不改**）：`runDriver` 默认**无超时**；新增 `--driver-timeout-ms <n>`（`> 0` 才生效）；新增该 flag 到 `VALUE_FLAGS` 与解析、透传到 `runDriver`；**零新增依赖**、纯 ASCII、无 BOM、CR=0。
- **改** `docs/relay/relay-runtime.json`（**只改 `spawn_command` 一个字段**，逐字形态由环 1 裁定；`spawn_rule` / `runtime` / `next_link_mode` / `lock_ttl_seconds` / `stage_titles` / `rule_files` **一字不改**）。
- **改** `docs/AGENT-RELAY.md`（第 10.1 节运行时对照表的 `cc-haha` 行 + 第 10.9 节）：把「也可以用 supervisor 包一层」改为**标准起环方式经 supervisor**，并注明 `relay-runtime.json` 是权威源。
- **改** `docs/RELAY-ADAPTATION.md`：**append-only 新增第 12 节**（沿用 §10/§11 范式）—— 记录「运行时起环命令以 `relay-runtime.json` 的 `spawn_command` 与 prompt 内嵌命令为准」「家规散文为兼容表述」「重装后须复核 `spawn_command`」「§3/§4/§5/§9 一字未改」「本链无写集豁免」。
- **只增断言** `tools/relay-capture-encoding-selftest.ps1` 与同名 `.cjs`：默认无超时的源码级断言（`600000` 零命中 + 默认不透传 `timeout`）· `--driver-timeout-ms` 覆盖生效且**不重跑** · 假仓端到端闭环**不回归** · `relay-runtime.json` 的 `spawn_command` 形态断言与 `start-relay.ps1` 渲染规则复现断言。**不放宽、不删改既有断言；不新建重叠套件；PS 捕获点普查基线恒为 8。**
- **不动**：`docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-watch.ps1` / `relay-ledger.ps1` / `start-relay.ps1` / `docs/relay/ACTIVATION-PROMPT.txt`（gitignore 挡、安装器生成）**一个字节都不改**；**`tools/relay-lock-recover.cjs` 一个字节都不改**；**`AGENTS.md` / `CLAUDE.md` 一个字节都不改**；**产品码零改动**；MCP 恒 27。

### 环 3 · 实测对拍 + 门禁全绿

- **超时行为实证（假仓，`C:/Temp/`，用完保留不删）**：假驱动 `sleep 3` 秒 ⇒ ① **默认**（不带 `--driver-timeout-ms`）⇒ supervisor 正常完成（退出码 = 假驱动退出码、`reruns=0`、**不被掐断**）；② 带 `--driver-timeout-ms 1000` ⇒ **被打断**（退出码非 0、`reruns=0`、**不重跑**、不 acquire）。
- **锁缺失闭环实证（继承 C35 做法）**：假仓内放 `relay-spawn.ps1` + `relay-lock.ps1` **副本** ⇒ ① 直跑假驱动 ⇒ **exit 3** + 一行 `SPAWN_HINT` + 一行 `SPAWN_HINT_V1`（逐字）+ 假仓**未**生成 `.relay.lock`；② 跑 supervisor ⇒ 判定 `recovered`、消费方 acquire 成功、假仓 `.relay.lock` **已生成**、驱动**第二次**运行**不再** `lock_prespawn_failed`、重跑**恰好 1** 次；③ 负例：提示行 0 行 ⇒ 原样透传且不重跑；提示行 2 行 ⇒ **拒绝**、不重跑、不 acquire。
- **接线形态实证**：断言 `docs/relay/relay-runtime.json` 的 `spawn_command` 逐字形态正确；复现 `start-relay.ps1` 的渲染规则（`{REPO}` 替换 + 正斜杠化）并断言渲染结果含 supervisor 前缀、且 `--` 之后的参数集合与驱动所需**完全一致**（`-Runtime cc-haha` / `-PromptFile …` / `-WorkspaceDir …` / `-Execute` / `-AdoptLock`）。**如实记录**：C36 链自身的 `next-relay-prompt.txt` 仍含**裸驱动**命令（起链时已固化）⇒ 接线自 C37 起生效。
- **门禁全绿**：`ps-decode-selftest` 35/0 · `relay-capture-encoding-selftest.ps1`（**≥193 + 新增**）/0 · `.cjs`（**≥163 + 新增**）/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` ≥160（**160/2 按环境性假红如实标注**，不改门禁）· `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27** · 9223 listeners = 0。
- **不得真起第二条链、不得占真锁**；9223 全程不碰；8898 在位夹具不得无主静默 kill；不跑全量 L1 ⇒ 基线沿用 **3202 / 0 / 4**。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C35 四份同名产物为 `stage-{1,2,3,4}-c35-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：git commit + push（**禁 `git add -A` / `git add .`**）；活台账 move 腾位；README 目录行（179→180）+ 新 `## 5.185` + §8「当前状态（2026-12-06 · C36）」；`task.md` 第一百八十阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得**起不存在的第 5 环。

## 3. 红线（本链专用）

- **写集（逐条列全）**：
  - `tools/relay-supervisor.cjs` —— **只改超时语义 + 新增 `--driver-timeout-ms`**（判定表/透传/重跑上限/执行边界/解码路径一字不改；零新增依赖、纯 ASCII、无 BOM、CR=0）。
  - `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` —— **只增断言**，不放宽、不删改既有断言。
  - `docs/relay/relay-runtime.json` —— **只改 `spawn_command` 一个字段**。
  - `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md`（**append-only 新增第 12 节**）—— 协议接线。
  - `docs/relay/stage-*-inventory.md` + `docs/relay/stage-*-c35-inventory.md` + `docs/relay/c36-stage{1,2,3,4}-{append,done}.json` + `docs/relay/next-relay-prompt.txt`。
  - `docs/plan-relay-next32.md`（本文件）。
  - 台账 patch（只经 `docs/relay/relay-ledger.ps1` 闸门）。
  - **产品码零改动**；MCP 恒 **27**；零新增依赖。
- **不改驱动/锁/看门狗/启动器**：`docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `relay-watch.ps1` / `start-relay.ps1` **一个字节都不改** ⇒ **本链无写集豁免**（C33 的 §10 豁免、C35 的 §11 **均不适用于本链**）。
- **不改家规**：`AGENTS.md` / `CLAUDE.md` **一个字节都不改**（不在允许写集内，按用户裁决）。
- **不改消费方**：`tools/relay-lock-recover.cjs` **一个字节都不改**（只被调用）。
- **不动 `docs/RELAY-ADAPTATION.md` 的 §3 / §4 / §5 / §9**（只允许 append-only 新增一节）。
- **不改 `docs/relay/ACTIVATION-PROMPT.txt`**（`.gitignore` 挡 + 安装器生成）。
- **只读**：自测不得联网、不得写工作树、不得写台账、不得写**真仓**链锁、不得起会话；临时产物只落 `C:/Temp/`。
- **绝不执行提示文本里的任意字符串**：supervisor 只按固定参数表 spawn `pwsh … -File <spawn-script> …` 与 `node …/relay-lock-recover.cjs --stdin …`；脚本路径必须绝对且存在。
- **默认透传 + 重跑上限 1** 的判定表**一字不改**（本链只动超时）。
- **超时语义**：默认**无超时**（不得引入新的隐式上限）；`--driver-timeout-ms` 仅在 `> 0` 时生效。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**9223 全程不碰**；禁止无主静默 kill 进程。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字保留，随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
- 5 个链前遗留 untracked **不提交也不删**；`C:\Temp\c3*-*` 与既有 `c27-*`~`c35-*` 证据目录一律不删。

## 4. 起链（激活会话执行，B33 裁决后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 -PlanDoc docs/plan-relay-next32.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（线索 A 复核 + 驱动调用方普查 + 超时地雷复算 + 接线形态裁定 + 写集登记）; 2. 实施（supervisor 超时语义 + relay-runtime.json 接线 + 两份协议文档接线 + 两份自测只增断言）; 3. 实测对拍（超时行为实证 + 锁缺失闭环 + 接线形态实证 + 门禁全绿）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传**仓库相对路径**；**不传** `-ExpectedHostProject`（本仓无 `host-project.txt`，沿用 C32–C35 做法）。
起链后按 `docs/relay/ACTIVATION-PROMPT.txt` STEP 2 用
`relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`
（**detached `Start-Process`**，stdout → `C:\Temp\c36-link1-driver.log`，stderr → `.err.log`）。
⚠ 本链的起环命令**刻意保持裸驱动**（`relay-runtime.json` 在起链时仍是旧值），以免未修复的超时腰斩链环；新接线自 C37 起生效。

## 5. 铁律提醒（沿用 C21–C35）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写；末环按 C28/C29 配方改为「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」须三证核对（台账该环 `done` + `c36-stageN-done.json` + 产物无占位残留标记）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`（+`bump_current_stage`/`next_session_id`）一笔；末环 `set_status=done` 与 `stage_done` 同笔。
- **本链不加第二套门禁阈值**；新断言并入既有两份自测（不新建套件）。

# C36 · 环 1 取证与口径裁定（零产品码改动）

> 链 `relay-chain-20261206-173244` · 环 1 / 4 · 计划 `docs/plan-relay-next32.md` · tag `[1206-1732]`
> 本环零产品码、零工具码、零驱动码、零锁脚本、零自测改动、零 git 写、零起链、零真锁竞争。
> 唯一改动面：`docs/relay/stage-1-inventory.md`（本文件）、`docs/relay/stage-1-c35-inventory.md`（C35 同名产物归档副本）、
> `docs/relay/c36-stage1-append.json`、`docs/relay/c36-stage1-done.json`、`docs/relay/next-relay-prompt.txt`。
> 本环的唯一设计决策 = §2（四条裁定：R1 超时语义 · R2 接线形态逐字 · R3 协议文档逐字改法 · R4 写集登记）；环 2 照此实现，**不得另立口径**。

---

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=1` · `max_stages=4` · `stages=0` · `sessions=0` · `notes=0` · `next_session_id=2f57301c-6afd-4efd-976a-33fa603c700a` |
| 台账 sha256 | `99A46347750555E30BC8C1532AAC7A8D78F1E74C8720C60EB3FC764823341631`（台账 patch 前基线） |
| 链锁 | `LOCK_RENEWED holder=2f57301c-6afd-4efd-976a-33fa603c700a heartbeat_at=2026-12-06T17:35:34.7115419+08:00 ttl_s=1800 ttl_source=recorded`（本环持有并续了一次心跳） |
| git HEAD | `047e19fda5c547f322b552362bce982b9531dbdd`（= 计划文基线；**本环零 git 写**） |
| 工作树 | 仅 untracked：`docs/plan-relay-next32.md` · `docs/relay.json`（活台账）+ 5 个链前遗留（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）⇒ **不提交也不删** |
| 关键文件 sha256（只读核验） | `tools/relay-supervisor.cjs` = `82efeceaac73da6b359c3869f77ee10daaeed783797deba3ba3e964fd6d3fbca`（**17668 B**，与计划文事实 1 逐字一致）· `tools/relay-lock-recover.cjs` = `ab62bbb7317157a311464f278603c1aabc94c851c8d16dc6032f6636985d3fe3` · `docs/relay/relay-spawn.ps1` = `eba96a80882b23f5703a2d8dd339bd3a3781e4225dfbd6487f31b21225523507`（与 C35 环 1 基线一致）· `docs/relay/relay-lock.ps1` = `e6720164d93e2027e96a6441466547f330986d8d9c7e815f51f0ec0318ee77f4` · `docs/relay/relay-runtime.json` = `ed6563c8dc7fdf4e8dd42f8906344c6dfa3e17399342ef731d2dec1bad1245b2` |

---

## 1. 取证复核（独立复现计划文 §0 的六条事实）

### 1.1 事实 1 复核 · 「supervisor 零运行时调用方」——**成立**

全仓 `relay-supervisor` 命中 **19 个文件**，逐条归类（本环实测）：

| 角色 | 位置 |
|---|---|
| supervisor 本体 | `tools/relay-supervisor.cjs`（唯一实现文件） |
| 调用方（**仅自测**） | `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` |
| 文档口径 | `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `README.md` · `task.md` |
| 链内产物 / 台账副本 | `docs/plan-relay-next31.md` · `docs/plan-relay-next32.md`（目标句）· `docs/relay/stage-{1,2,3,4}-inventory.md` · `docs/relay/c35-stage{1,2,3,4}-append.json` · `docs/relay/ledger-moved-2026-12-06-phase179c35chain.json` · `docs/relay.json`（目标句） |

补测一条比计划文更强的判据：**`grep -rn -i supervisor docs/relay/*.ps1` 零命中**
⇒ `relay-spawn.ps1` / `relay-watch.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1` **连 "supervisor" 这个词都不出现**，
不只是一行 `relay-supervisor` 零命中。

⇒ 结论与计划文一致：**「能力已交付、上岗未接线」的缺口客观存在**，不触发 `blocked`（复核结论与计划文无冲突）。

### 1.2 事实 2 复核 · 驱动 `docs/relay/relay-spawn.ps1` 的全部调用方

| # | 调用方 | 位置（实测） | 性质 |
|---|---|---|---|
| 1 | **看门狗自动重生** | `docs/relay/relay-watch.ps1:59`（`-SpawnScript` 参数声明）· `:71`（缺省 = `docs\relay\relay-spawn.ps1`）· `:251-254`（`$argv = @('-NoProfile','-ExecutionPolicy','Bypass','-File',$SpawnScript, '-Runtime','cc-haha','-PromptFile',$PromptPath,'-WorkspaceDir',$repoRoot,'-Execute','-AdoptLock')`）· `:254` `Start-Process pwsh -ArgumentList $argv -Execute -AdoptLock` | **唯一程序化调用驱动的代码**；`.ps1` ⇒ §3 禁止触碰 ⇒ **本链不改** |
| 2 | **descriptor → prompt（接线点）** | `docs/relay/relay-runtime.json` 的 `spawn_command` → `start-relay.ps1:806-808`（取值）→ `:812`（`{REPO}`/`{RUNTIME}` 替换）→ `:824`（CLI runtime 正斜杠化）→ `:874`（写进 `completionRule` 的 "then start the next link with: …"）⇒ **每一环都照这一串起下一环** | **本链的接线点**（`.json` ⇒ 允许写集内，零豁免） |
| 3 | 启动器默认串（死代码） | `start-relay.ps1:810` | 仅当 descriptor 的 `spawn_command` 为空/空白才用 ⇒ **当前不走**，本链不改（`.ps1`） |
| 4 | 激活包 | `start-relay.ps1:876`（`'NEXT run this command to start the first link: ' + $spawnCommand`，**未**正斜杠化） | 与 #2 同源，自动跟随 |
| 5 | 家规散文口径 | `AGENTS.md:110` · `CLAUDE.md:19` · `docs/RELAY-ADAPTATION.md` §9（`:108`） | 人手敲的同一条命令；**按用户裁决不改**（不在允许写集内） |
| 6 | `spawn_rule` 字段 | `docs/relay/relay-runtime.json:6` | **未被** `start-relay.ps1` 消费（只有 `spawn_command` 进 prompt）⇒ 本链不改它 |

⇒ 运行时起环命令的**唯一权威源 = `docs/relay/relay-runtime.json` 的 `spawn_command`**（与计划文一致）。
⚠ 补记：**看门狗 `relay-watch.ps1` 是唯一程序化调用驱动的代码，它走的是裸驱动**（#1）⇒ 接线 supervisor 后，
**看门狗路径不会经 supervisor**。这不影响本链主线（看门狗 `.ps1` 禁改），但必须在第 12 节如实写明，避免读者误以为 supervisor 覆盖了看门狗。

### 1.3 事实 3 复核 · 超时地雷——**成立，且是决定本链主线的硬事实**

| 项 | 本环实测 |
|---|---|
| supervisor 的驱动超时 | `tools/relay-supervisor.cjs:305-309`：`spawnSync(psExe, args, { encoding:'buffer', timeout: 600000, windowsHide:true })` ⇒ **10 分钟** |
| 驱动的运行语义 | `docs/relay/relay-spawn.ps1:781` `Invoke-CapturedProcess -FilePath $exeCmd.Source -Arguments $cmdArgs` ⇒ 读 stdout/stderr **直到 EOF** ⇒ **同步等整环跑完** |
| 驱动自身超时 | `grep -c -i timeout docs/relay/relay-spawn.ps1` = **0** ⇒ **驱动零 timeout** |
| C35 实测每环耗时 | 台账 `docs/relay/ledger-moved-2026-12-06-phase179c35chain.json`（链 `relay-chain-20261206-151306`，`started_at=15:13:06.772`）逐阶段 `finished_at`：环1 `15:29:32.105`（**16.4 分**）· 环2 `15:49:09.137`（**19.6 分**）· 环3 `16:03:09.446`（**14.0 分**）· 环4 `16:24:38.266`（**21.5 分**）—— **四环全部 > 600 秒** |
| C35 自测盲区 | C35 的假仓端到端（`M1` 组）用的是**秒退的假驱动** ⇒ 600 秒这条路径**从未被覆盖** |

⇒ 照现状接线，`spawnSync` 会在第 10 分钟**掐死正在跑的那一环**。**裁定：不改成「默认无超时」就接线 = 制造一条新的死法。**

### 1.4 事实 4 复核 · 接线点免写集豁免——**成立，本链零豁免**

- §3 允许写集：`docs\` · `electron\` · `resources\` · `src\` · `tools\`；禁止触碰含 `docs\relay\*.ps1`。
- `docs/relay/relay-runtime.json` 是 **`.json`**（不是 `.ps1`）且落在 `docs\` ⇒ **允许写、零豁免**（`git ls-files docs/relay/relay-runtime.json` 命中 ⇒ **git 已跟踪**，改动进版本控制）。
- `AGENTS.md` / `CLAUDE.md` 在仓库根，**不在**允许写集内 ⇒ 按用户裁决**不改**。
- ⇒ **本链无写集豁免**（C33 的 §10 豁免、C35 的 §11 **均不适用于本链**）。

### 1.5 事实 5 复核 · 接线生效边界——**成立**

- `docs/relay/next-relay-prompt.txt:37`（本环实读）里嵌的仍是**裸驱动**命令：
  `pwsh -NoProfile -ExecutionPolicy Bypass -File F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1 -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`
  ⇒ 起链时已固化，链上每环只替换 4 处（`RELAY_STAGE` / `RELAY_ARTIFACT` / `RELAY_SESSION_ID` / `RELAY_LINK`），**命令部分不动**。
- ⇒ **C36 链自身仍走裸驱动**（无自伤风险）；**新接线自 C37 链起生效**。C36 负责「接完 + 实证新命令形态可用」，C37 负责「链真的经 supervisor 跑起来」。

### 1.6 事实 6 复核 · supervisor 既有契约（只读复用，本链**不改**判定表）

本环逐条读过 `tools/relay-supervisor.cjs` 全文（486 行）：六条铁律（`:21-35`）、CLI（`:37-40`）、
`VALUE_FLAGS`/`BOOL_FLAGS`（`:71-72`）、`parseArgs`（`:97-131`，`--` 之后**原样转交、不解析不重写**）、
`decide` 判定表（`:258-274`，唯一 `recovered` 路径 = 退出码 3 + **恰好一行** `SPAWN_HINT_VN` + 消费方 `acquired===true`）、
`runDriver`（`:301-321`，**本链唯一要动的地方**）、`runConsumer`（`:328-359`，固定参数向量，提示文本永不执行）、
`resolvePsExe`（`:279-294`，运行时解析可执行名 ⇒ 保住 `ps-decode-selftest.cjs` ⑹ 组捕获点普查基线 **8**）、
`resolveSessionId`（`:202-217`，explicit → 驱动 stdout `SPAWN_SESSION_ID` → 台账 `next_session_id`）、
`resolveTitle`（`:173-179`，**无空白**，台账 `stage_titles` 原文含空白必被消费方拒 ⇒ 默认形 `relay-supervisor-stage-<n>`）。
⇒ 与计划文事实 6 **逐字一致**，本链**只动超时语义**，其余一字不改。

---

## 2. 口径裁定（本链唯一的四条设计决策 · 环 2 照此实现）

### R1 · 超时语义（默认无超时 + 可选覆盖）

**裁定**：`runDriver` **默认无超时**（`spawnSync` 的 options **不含 `timeout` 键**）；新增可选 `--driver-timeout-ms <n>`，
**仅在 `n > 0` 时**把 `timeout: n` 传给 `spawnSync`。**判定表（`decide`）一字不改**，重跑上限仍是 1，透传仍是逐字节。

**可机检规则（环 2/环 3 的断言依据）**：

| # | 规则 | 判据 |
|---|---|---|
| R1.1 | `tools/relay-supervisor.cjs` 中 `600000` **零命中** | 源码级全文检索 |
| R1.2 | 默认路径**不传** `timeout` | `runDriver` 内 `spawnSync` 的 options 字面量默认**无** `timeout` 键；`timeoutMs` 缺省为 0 ⇒ 构造 options 时**不写入**该键（不是写 `timeout: 0`） |
| R1.3 | `--driver-timeout-ms <n>`：`n` 必须是**非负整数**（`/^\d+$/`）；`n > 0` ⇒ 传给 `spawnSync` 的 `timeout`；`n = 0` ⇒ **等价于无超时**（不写该键）；非法/负数 ⇒ `usage_error`、**退出码 2**、**不 spawn 任何东西** | 源码级 + 行为级 |
| R1.4 | 该 flag 只能出现在 `--` **之前**（supervisor 侧）；`--` 之后原样转交驱动 ⇒ **驱动永不看见它** | 解析层 + 透传断言 |
| R1.5 | 超时覆盖**每一次**驱动调用（首次与那唯一一次重跑），因为重跑路径复用同一个 `runDriver` | 源码级 |
| R1.6 | 超时运行落在**既有** `driver_exit_not_3` 分支（`spawnSync` 超时 ⇒ `status` 为 null ⇒ 退出码 `-1` ≠ 3）⇒ 结论行 `action=passthrough reason=driver_exit_not_3 exit=-1 reruns=0`，**不取锁、不重跑**；进程退出码 `-1` 在 Windows 上表现为 **255**（**非 0**，断言只判「非 0」，不判具体值） | 行为级 |
| R1.7 | 标志名与位置：`--driver-timeout-ms` 进 `VALUE_FLAGS`；解析进 `opts.driverTimeoutMs`；`runDriver(psExe, spawnScript, driverArgs, timeoutMs)` | 源码级 |

**为什么不用 `timeout: 0` 表达「无超时」**：node 语义是 `options.timeout > 0` 才生效（`0` 与缺省等价），
但**写 `timeout: 0` 会让「默认无超时」与「显式传 0」在源码层无法区分**，自测也就无法断言「默认路径**根本没有**这个键」。
⇒ 裁定：**默认路径连键都不写**；`--driver-timeout-ms 0` 也走同一条「不写键」分支。

### R2 · 接线形态逐字裁定（`docs/relay/relay-runtime.json` 的 `spawn_command`）

**R2.1 源串（写进 JSON 的逐字值，单行，ASCII，反斜杠形态）**：

```
node {REPO}\tools\relay-supervisor.cjs -- -Runtime cc-haha -PromptFile {REPO}\docs\relay\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock
```

**R2.2 渲染规则复现（`start-relay.ps1`，环 2/环 3 的自测按此复现）**：

| 步 | 源码位置 | 规则 |
|---|---|---|
| 1 | `:111` | `$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path` ⇒ 本仓 = `F:\soft\00selfmade\ecclaw`（**反斜杠**） |
| 2 | `:806-808` | 取 `$descriptor.spawn_command`（`docs\relay\relay-runtime.json`，`:179-183` 读、`ConvertFrom-Json`） |
| 3 | `:812` | `$spawnCommand = $raw.Replace('{REPO}', $repoRoot).Replace('{RUNTIME}', $Runtime)` —— 本串**不含** `{RUNTIME}`（写死 `cc-haha`）⇒ 第二段替换无效果 |
| 4 | `:824` | CLI runtime ⇒ `$spawnCommandPrompt = $spawnCommand.Replace('\','/')`（**全部**反斜杠，含 `{REPO}` 展开带来的那些） |
| 5 | `:874` | `completionRule` 的 "then start the next link with: " 之后拼上 `$spawnCommandPrompt` ⇒ **这就是每一环实际执行的命令** |

**R2.3 逐字输出（prompt 形态，CLI runtime）**：

```
node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock
```

**R2.4 逐字输出（激活包形态，`:876` 用**未**正斜杠化的 `$spawnCommand`）**：

```
node F:\soft\00selfmade\ecclaw\tools\relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:\soft\00selfmade\ecclaw\docs\relay\next-relay-prompt.txt -WorkspaceDir F:\soft\00selfmade\ecclaw -Execute -AdoptLock
```

**R2.5 `--` 之后的驱动参数集合（逐元素，8 个）**：
`-Runtime` · `cc-haha` · `-PromptFile` · `<repo>/docs/relay/next-relay-prompt.txt` · `-WorkspaceDir` · `<repo>` · `-Execute` · `-AdoptLock`
⇒ 与当前裸驱动命令的**驱动参数集合完全一致**；少的只有 `pwsh -NoProfile -ExecutionPolicy Bypass -File <driver>` 这段前缀，
而那段前缀由 supervisor 自己拼装（`runDriver`：`['-NoProfile','-ExecutionPolicy','Bypass','-File', spawnScript].concat(driverArgs)`）。
⇒ **supervisor 的默认驱动路径 = 仓内 `docs/relay/relay-spawn.ps1`**（`REPO_ROOT` 推导），与 `<repo>` 参数指向同一个仓库，**自洽**。

**R2.6 为什么源串用反斜杠**（而不是计划文句子里的正斜杠）：① 与该 JSON 现有 `spawn_command` 的写法同风格，改动最小；
② 激活包（`:876`）**不做**正斜杠化，反斜杠形态在那里与同文件其它 Windows 路径一致，可读；
③ prompt 形态由 `:824` 归一，**两种源串渲染出的 prompt 逐字相同** ⇒ 源串选型不影响运行，只影响文件风格。

**R2.7 `spawn_command` 之外一律不改**：`runtime` · `next_link_mode` · `lock_ttl_seconds` · `stage_titles` · `spawn_rule` · `rule_files` · `installed_at` **一字不改**。

### R3 · 协议文档逐字改法裁定

**R3.1 `docs/AGENT-RELAY.md` §10.1 运行时对照表的 `cc-haha` 行** —— 「下一环怎么起」列改为：

> `node tools\relay-supervisor.cjs -- -Runtime cc-haha -PromptFile <repo>\docs\relay\next-relay-prompt.txt -WorkspaceDir <repo> -Execute -AdoptLock`（无头 `claude -p` 子进程，经 cc-haha CLI 启动，由 supervisor 包住驱动；**权威源 = `docs\relay\relay-runtime.json` 的 `spawn_command`**，见 §10.9）

并把原句尾「**也可以用** `node tools\relay-supervisor.cjs -- <同样的参数>` 包一层」删去（那是"可选"口径，与新常态冲突）。

**R3.2 `docs/AGENT-RELAY.md` §10.9** —— 把「可选的一层」口径改成**标准形态**，并补两条：
① **默认无驱动超时**：驱动同步等整环跑完，supervisor 默认**不设上限**（`--driver-timeout-ms` 仅供测试与人工兜底）；
② 权威源声明：`docs\relay\relay-runtime.json` 的 `spawn_command` 是运行时起环命令的**唯一权威源**。

**R3.3 `docs/RELAY-ADAPTATION.md`** —— **append-only 新增第 12 节**（沿用 §10/§11 范式），必含 6 点：

1. **权威源**：运行时起环命令以 `docs/relay/relay-runtime.json` 的 `spawn_command` 与 prompt 内嵌命令为准；
   家规散文（`AGENTS.md:110` / `CLAUDE.md:19`）为**兼容表述**，两者存在文字差异，**不假装一致**。
2. **重装后须复核 `spawn_command`**（该文件由安装器生成，`installed_at=2026-11-29`；重装/换运行时会覆盖它）。
3. **§3 / §4 / §5 / §9 一字未改**；本链**无写集豁免**。
4. **接线生效边界**：C36 链自身仍是裸驱动（起链时已固化）⇒ 新接线**自 C37 链起生效**。
5. **超时语义**：默认无超时 + 可选 `--driver-timeout-ms`（`n>0` 才生效）。
6. **看门狗路径不经 supervisor**（`relay-watch.ps1` 走裸驱动；`.ps1` 禁改）—— 如实写明，避免误读覆盖面。

**R3.4 `AGENTS.md` / `CLAUDE.md`** —— **一字不改**（用户裁决 + 不在允许写集内）。

### R4 · 写集登记（append-only · 本链零豁免）

| 环 | 写集 |
|---|---|
| 1（本环） | `docs/relay/stage-1-inventory.md` · `docs/relay/stage-1-c35-inventory.md` · `docs/relay/c36-stage1-append.json` · `docs/relay/c36-stage1-done.json` · `docs/relay/next-relay-prompt.txt` |
| 2 | `tools/relay-supervisor.cjs`（**只改超时语义**）· `docs/relay/relay-runtime.json`（**只改 `spawn_command`**）· `docs/AGENT-RELAY.md`（§10.1 + §10.9）· `docs/RELAY-ADAPTATION.md`（**append-only 第 12 节**）· `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs`（**只增断言**）· `docs/relay/c36-stage2-*.json` · `docs/relay/next-relay-prompt.txt` |
| 3 | `docs/relay/stage-3-inventory.md` · `docs/relay/c36-stage3-*.json` · `docs/relay/next-relay-prompt.txt` |
| 4 | `docs/relay/stage-4-inventory.md` · `docs/relay/stage-{1,2,3,4}-c36-inventory.md` · `docs/relay/c36-stage4-*.json` · `docs/relay/next-relay-prompt.txt` · `README.md`（§5.185 + §8 + 目录行 179→180）· `task.md`（第一百八十阶段）· `docs/plan-relay-next32.md` |

⚠ **诚实标注**：安装器 §3 的允许写集按**目录**列举（`docs\` · `electron\` · `resources\` · `src\` · `tools\`），
**不含仓库根的 `README.md` / `task.md`**；但计划文 §2 环 4 **逐字授权**环 4 写这两个文件（C21–C35 链一贯如此：C35 写了 README §5.184 + task.md 第一百七十九阶段）。
⇒ 登记口径：**环 4 的 `README.md` / `task.md` 依据计划文 §2 环 4 的逐字授权**，不是 §3 目录清单的延伸；其余任何根级文件仍禁改。
台账 patch 只经 `docs/relay/relay-ledger.ps1` 闸门；`status=running` 只属于人。

---

## 3. 门禁基线与本环实测

| 套件 | 基线 | 本环实测 | 产物 |
|---|---|---|---|
| `tools/ps-decode-selftest.cjs` | 35 / 0 | **26 PASS / 3 FAIL** | `C:/Temp/c36-s1-psdecode.txt`、`C:/Temp/c36-s1-psdecode-rerun.txt` |
| `tools/relay-capture-encoding-selftest.cjs` | 163 / 0 | **163 / 0** ✅ | `C:/Temp/c36-s1-capture-cjs.txt` |
| `tools/relay-capture-encoding-selftest.ps1` | 193 / 0 | **193 / 0** ✅ | `C:/Temp/c36-s1-capture-ps1.txt` |

---

## 4. 环境红如实标注（ps-decode 3 红 · **非本链回归**）

- 红的 3 条全部落在同一根因上：`tools/fixture-guard.cjs` 的 `findPortOwnerDetail` 对**刚起的** listener 返回 `null`
  ⇒ ⑸「findPortOwnerDetail 取到属主」· ⑺「返回字段顺序 = pid,name,creationDate,commandLine」· ⑺「四字段按 | 重组后可原样切回」。
- **本环零代码改动**（本环唯一写入面是本文件 + 归档副本 + 台账 patch + prompt）⇒ 这 3 红**不是 C36 引入的回归**。
- 与计划文 §1 记载的 `run-gui-suites-selftest` **160/2 是同一族**（CIM 视图对刚起进程不可见 ⇒ 端口判 `missing`）⇒ 同一环境性假红家族。
- 本环补做的两项探针（证明模块通路本身是好的，不是 CIM 整体不可用）：
  `powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | Measure-Object"` = **441**；
  `powershell.exe -NoProfile -Command "Get-NetTCPConnection -State Listen | Measure-Object"` = **83** ⇒
  CIM 枚举与 TCP 枚举**都正常**，失败点收窄到**按端口/按 pid 的即时快照**（刚起进程的时序竞态）。
- 处置口径（**不得**改门禁行为、**不得**把红说成绿）：
  ① 环 2 只改 `tools/relay-supervisor.cjs` + 两份自测**只增断言**，**不碰** `tools/fixture-guard.cjs` 与 `ps-decode-selftest.cjs`；
  ② 环 3 复跑 ps-decode 并**如实标注**（若仍红，按环境性假红族如实记，**不擅自改阈值/白名单**——那是人工验收点）；
  ③ 若环 3 仍红且无法归因，环 3 写 `blocked` 交人工，**不隐瞒、不硬改**。

---

## 5. 交给环 2 的实施简报

1. **只改** `tools/relay-supervisor.cjs` 的**超时语义**，按 R1 落地：`VALUE_FLAGS` 加 `--driver-timeout-ms`；`parseArgs` 解析为**非负整数**（非法 ⇒ `usage_error` 退出码 2，**不 spawn**）；`runDriver` 增 `timeoutMs` 形参，**默认 0 ⇒ options 不写 `timeout` 键**；`n>0` 才写 `timeout: n`。
   判定表 / 透传 / 重跑上限 1 / 执行边界 / 解码路径 / `resolvePsExe` **一字不改**。零新增依赖、纯 ASCII、无 BOM、CR=0。
2. **只改** `docs/relay/relay-runtime.json` 的 `spawn_command` 一个字段，逐字用 R2.1 的串（其余键一字不改）。
3. **改** `docs/AGENT-RELAY.md` §10.1（cc-haha 行）与 §10.9，按 R3.1 / R3.2。
4. **改** `docs/RELAY-ADAPTATION.md`：**append-only 新增第 12 节**，按 R3.3 的 6 点（§3/§4/§5/§9 一字不动）。
5. **只增断言** `tools/relay-capture-encoding-selftest.ps1` 与同名 `.cjs`：
   ① 默认无超时（源码级：`600000` 零命中 + 默认路径无 `timeout` 键）；
   ② `--driver-timeout-ms` 覆盖生效（行为级：假驱动 sleep 3 秒 ⇒ 1000 被打断、退出码**非 0**、`reruns=0`、**不重跑**、不取锁）与**默认**不被打断（正常完成、`reruns=0`）；
   ③ 假仓端到端闭环**不回归**（既有 M1 / E12 组全绿）；
   ④ `relay-runtime.json` 的 `spawn_command` 形态断言 + `start-relay.ps1` 渲染规则**复现**断言（按 R2.3 逐字）。
   **不放宽、不删改既有断言；不新建重叠套件；PS 捕获点普查基线恒为 8；`tools/relay-lock-recover.cjs` 一个字节都不改。**
6. **不动**：`docs/relay/*.ps1`（驱动/锁/看门狗/台账/启动器）· `docs/relay/ACTIVATION-PROMPT.txt`（`.gitignore` 挡 + 安装器生成）· `AGENTS.md` · `CLAUDE.md` · 产品码 · 门禁阈值与白名单 · MCP 工具数（恒 27）· 9223。

---

## 6. 诚实清单

- 本环**只做取证与裁定**：零产品码、零工具码、零驱动码、零锁脚本码、零自测改动、零 git 写、零起链、零真锁竞争（链锁只 `renew`，未 `acquire`/`release`）。
- **未跑全量 L1**（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）；未跑 typecheck / build / MCP 计数（属环 3）。
- **ps-decode 3 红是既有环境性红**（§4），本环如实标注，**未改门禁、未改 `fixture-guard.cjs`**。
- R1 / R2 / R3 是**纸面裁定**：环 3 必须用 `C:/Temp` 假仓**实证**（超时行为 + 锁缺失闭环 + 接线形态），未实证前不得当已验证。
- C35 同名产物已先复制为 `docs/relay/stage-1-c35-inventory.md`（sha256 `4e8da3fc07f16a0aec3ba09051eb56ca754e6ca07a8426a02ba077f1b672e36e`、
  `git hash-object` `91a04be552205ac825cb81dbd980cbc861dd50d0`，两值与原件**逐字相同**），**原件被覆盖但副本留存**。
- 5 个链前遗留 untracked **不提交也不删**；`C:\Temp\c3*-*` 证据目录**不删**。

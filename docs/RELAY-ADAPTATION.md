# RELAY-ADAPTATION.md —— 本项目接力裁决

> 通用协议见 `docs/AGENT-RELAY.md`（自包含、全部仓库相对路径）。
> 本文件是**本项目专属裁决**：优先级高于通用协议，低于 `AGENTS.md` 其余家规。
> 由 agentask-relay 安装器生成：§3/§4/§5 的取值由安装器**首次运行即自动探测**，或在托管 agent 提问后按
> `-AnswersFile` 直接落盘，本文件**不保留待填占位**。来源标成 `defaults` 时，起链前必须与用户确认。

## 1. 项目身份

- 项目名：ecclaw
- 运行时：cc-haha
- 仓库根（绝对路径，反斜杠）：F:\soft\00selfmade\ecclaw；起环用的 `session_create.workspace_dir` 必须等于 `project_list` 某一行的 workspace_dir 原文（默认即仓库根，大小写逐字相等，**禁传 `project`**）
- 计划文档（仓库相对）：docs\plan-relay.md
- 本轮目标：relay batch
- 计划阶段数：6
- 安装日期：2026-11-29

## 2. 阶段拆分

1. scope inventory and acceptance criteria
2. implementation against the declared write set
3. verification, evidence and gate run
4. closeout, handoff and ledger writeback

> 每阶段的 acceptance 判据写进计划文档（`docs\plan-relay.md`）；接力链每一环都把计划文档当真源读。

## 3. 写集与并发检测（source: defaults）

- 允许被 agent 修改的目录 / 文件（逐条列全，写死）：
  - `"docs\`
  - `docs\`
  - `electron\`
  - `resources\`
  - `src\`
  - `tools\`
- 禁止触碰（发布脚本、CI、签名、密钥、用户数据、门禁阈值）：
  - `.github\workflows\`
  - `**\.env*`
  - `**\*.key`
  - `**\*.pem`
  - `**\*.pfx`
  - `scripts\publish-*`
  - `scripts\release-*`
  - `scripts\deploy-*`
  - `scripts\sign-*`
  - `**\gate*.ps1`
  - `docs\relay\*.ps1`
- 并发检测口径（先跑什么命令，看到什么就停）：
  - `pwsh -NoProfile -ExecutionPolicy Bypass -File docs\relay\relay-lock.ps1 -Action status`
  - 退出码 4 或输出含 `LOCK_HELD` ⇒ 立刻停链回写 `blocked`，**不要抢锁**。

> `source=defaults` 表示本节取值是安装器的**探测值**，不是用户确认值：起链前必须按
> `docs/relay/adaptation-questions.md` 向用户逐项发问，拿到答案后用 `-AnswersFile` 重跑安装器。

## 4. 验收门禁（source: defaults）

- 门禁命令：`none`
- 判绿口径：**只认产物文件里的结论字段，不认管道末端的 `$LASTEXITCODE`**。当前口径：`none`
- 核数口径：`git status --porcelain` 一律带 `--untracked-files=all`。
- 门禁脚本的阈值与白名单属**人工验收点**，agent 不得自行修改。

> `source=defaults` 表示本节取值是安装器的**探测值**，不是用户确认值：起链前必须按
> `docs/relay/adaptation-questions.md` 向用户逐项发问，拿到答案后用 `-AnswersFile` 重跑安装器。

## 5. 模型与额度策略（source: user ruling 2026-12-08）

- **用户裁决（2026-12-08）**：链环模型与交互会话一致 ⇒ 起环命令带 `-Model auto`（阿里云百炼 `auto`），
  权威落点 = `docs/relay/relay-runtime.json` 的 `spawn_command`。原首选 `minimax/MiniMax-M3` 对 C42+ 链作废。
- 首选：`auto`（与当前会话同模型，经 `relay-spawn.ps1 -Model auto` 透传 sidecar `--model auto`）
- ~~日间回退~~ / ~~夜间回退~~：不再按 provider-aa5659 分档；如 auto 不可用，停下写 blocked 交人工，不得自选 minimax。
- 上面两条 `custom_provider:provider-*` 是**本机 provider 注册 id**，属 device-specific, refill 项：换机器或换
  profile 必须重填，否则回退那一环会指向不存在的 provider，白烧一轮才暴露。`tool\scripts\install-relay.ps1`
  不会替你校验它（静态审计见 `tool\references\portability-audit-2026-11-25.md`）。
- `session_create` **没有** `effort` 字段，任何情况下都不传；同样禁传 `defer_first_turn` / `parent_session_id`。
- 建环即开跑（`turn.mode=activated`）：建环后立刻 `session get` 回读 `workspace_dir` / `effective_model` / `status` 三要素再登记。
- 判活看 `session messages` 末条 timestamp，**不看** `session get.updatedAt`。

> `source=defaults` 表示本节取值是安装器的**探测值**，不是用户确认值：起链前必须按
> `docs/relay/adaptation-questions.md` 向用户逐项发问，拿到答案后用 `-AnswersFile` 重跑安装器。

## 6. 人工验收点（命中即停链写 blocked）

- git commit / push / tag / stash / checkout
- 发布 / 部署 / 分发产物
- 删除或覆盖用户数据
- 付费、配额、账号、权限
- 改用户级 hook / provider 配置
- 改门禁脚本阈值与白名单
- 与其它会话的写集冲突

## 7. 停链条件

- 全部验收判据成立且门禁绿 → `status=done`
- 命中人工验收点 → `status=blocked`（写明缺什么）
- `current_stage >= max_stages` → `status=blocked`
- 同一验收连续两次失败 → `status=blocked`
- 连续两阶段超出工具调用预算（单环 >40 次）→ `status=blocked`

## 8. 起链与交接

- 起链只能由**用户在本项目会话内**明确指令触发；启动器：`docs\relay\start-relay.ps1`。
- 激活包：`docs\relay\ACTIVATION-PROMPT.txt`（用户一句话即可起链）。
- 每环落盘：`docs\relay\stage-<N>-<短名>.md`，编号逐字续编，不新建跨项目指针。
- 台账：`docs\relay.json`，回写只许追加，回写前必须重读盘。

## 9. 运行时与起环方式（安装器自动填，装完核对）

- 运行时：`cc-haha`。**换运行时必须重装**（`-Force`）或手工改本节，否则家规块与本文件会各说各话。
- 起环方式：Claude Code Haha has no `session_create` tool, and its own `CreateSession` tool must never be used to advance the chain: that tool exists only in the main session, it always answers with state "review", and it waits for a human to confirm there. A chain that needs a human in the middle is not unattended. Start the next link with `docs\relay\relay-spawn.ps1 -Runtime cc-haha -PromptFile docs\relay\next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock` (the next link is a headless Claude Code process started through the cc-haha CLI).
- 家规落点：`AGENTS.md, CLAUDE.md`
  - `AGENTS.md`：Codex CLI / OpenClaw / MCode 原生读取。
  - `CLAUDE.md`：Claude Code 只在没有 `CLAUDE.md` 时才回退读 `AGENTS.md`；装了 `CLAUDE.md` 就会遮蔽 `AGENTS.md`，所以两种运行时都要写。
- 运行时约束（人工核对）：
  - `mcode`：起环用内置 `session_create` 工具；`workspace_dir` 必须是反斜杠绝对路径，且与 `project_list` 某行的 workspace_dir 逐字相等；**禁传 `project`**（宿主会小写化该值并新插项目行）。
  - `claude-code`：下一环是无头 `claude -p` 进程，子进程跑完即结束，靠 `relay-spawn.ps1` 再起下一环。
  - `codex`：下一环是无头 `codex exec` 进程，退出码即成败。
  - `openclaw`：下一环用 `sessions_spawn` 工具；**OpenClaw 只注入它 workspace 根目录的 `AGENTS.md`**，仓库不是 workspace 时必须先把家规块复制过去。







## 10. C33 写集豁免（append-only · 2026-12-06）

> 本节为**追加**，不改写 §3 / §4 / §5；§3 的禁止触碰清单（含 `docs\relay\*.ps1`）**一字未改**。

- **授权来源**：用户在**本项目会话内**下达的激活指令（逐字原文见 `docs/plan-relay-next29.md` 的「目标确认（B33）」节）。
- **唯一豁免项**：`docs/relay/relay-spawn.ps1` —— 范围**严格限定**为「在锁 FREE 分支（`:666` 之后）**追加一行** `SPAWN_HINT_V1 ...` 机器可读输出」：
  - 既有 `SPAWN_HINT reason=chain_lock_absent ...` 自由文本行**逐字保留**（内容与相对行序都不动）；
  - **除这一行外该文件零改动**；锁 / permit / 台账 / 起环语义**一字不改**；驱动退出码契约（2/3/4/0）不变；
  - **越界即 `blocked`**：任何超出「追加一行输出」的驱动改动 ⇒ 本链停链写 `blocked`，停下等人。
- **配套只增项**：`tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` —— **只增断言**（正例真绿 + 负例真红），不放宽、不删改、不改既有断言语义。
- **机器化执行**：环 2 的台账 `write_set` 必须**显式列入**上述三个文件，由 `tools/relay-chain-guard.cjs writeset` 逐环核验（越界自动判红）。
- **其余铁律不变**：零新增依赖 · MCP 恒 27 · 产品码零改动 · 禁 `git add -A` / `git add .` · 9223 不碰 · 链环不做 git 写 · 门禁阈值与白名单不动。

## 11. C35 起环透明包装器 `tools\relay-supervisor.cjs`（append-only · 2026-12-06）

> 本节为**追加**，不改写 §3 / §4 / §5 / §9。既有驱动 `docs\relay\relay-spawn.ps1`、锁
> `docs\relay\relay-lock.ps1`、C34 的消费方 `tools\relay-lock-recover.cjs` **一个字节未改**。

- **背景**：驱动在链锁缺失时打印一行机器可读的 `SPAWN_HINT_V1` 并以退出码 3 收手。C33 交付了这行
  出口，C34 交付了它的消费方，但**没有任何东西在运行时调用那个消费方**。C35 补上这个调用方。
- **新工具**：`tools\relay-supervisor.cjs`（纯 ASCII · 无 BOM · 无 CR · 零新增依赖 · 只用 node 内置 +
  仓内 `tools\lib\ps-decode.cjs`）。它把驱动包一层，**默认是逐字节透传**。

### 11.1 契约

| 项 | 口径 |
|---|---|
| 默认行为 | 驱动的 stdout 原样转发、退出码原样转发；结论行 `SUPERVISOR_DECISION action=… reason=… exit=… reruns=… consumer_acquired=… consumer_exit=…` 走 **stderr**（stdout 一个字节不多） |
| 唯一触发 | 驱动退出码 **= 3** **且** stdout 里**恰好一行** `SPAWN_HINT_VN`（token 规则与消费方同源）**且** 消费方退出码 0 且 `acquired === true` |
| 动作 | 让消费方取链锁（`--stdin` 路线），然后**只重跑一次**驱动，转发**第二次**的结果；**没有循环，没有第二次重跑** |
| fail closed | 其余形状一律**不动手、不取锁、原样透传**：`driver_exit_not_3` · `no_hint_line` · `multiple_hint_lines` · `consumer_rejected` · `consumer_output_unparsable` · `consumer_not_acquired` · `consumer_dry_run_no_rerun` · `session_id_missing` · `session_id_ambiguous` · `stage_invalid` · `title_invalid` · `spawn_script_invalid` / `lock_script_invalid`（退出码 2）· `usage_error`（退出码 2） |
| 参数来源 | **绝不取自提示文本**。会话 id：`--session-id` → 驱动 stdout 的 `SPAWN_SESSION_ID id=` → 台账 `next_session_id`；阶段：`--stage` → 台账 `current_stage`；标题：`--title` → 默认 `relay-supervisor-stage-<n>` |
| 执行边界 | 只起**两个固定程序**（PowerShell 驱动 + node 消费方），argv **逐元素**装配、无 shell；**提示文本永不被执行**；PowerShell 可执行名**运行时解析**（env → `pwsh.exe` → `pwsh`），以免顶高 `tools\ps-decode-selftest.cjs` ⑹ 组的捕获点普查基线 8 |

### 11.2 用法与门禁

```
node tools\relay-supervisor.cjs [--session-id <id>] [--stage <n>] [--title <t>] [--dry-run] -- <relay-spawn.ps1 的参数>
```

- 它是**可选**的一层：不包也完全照旧，驱动的行为一个字没变。
- 自测只增：新组 `M1`（`tools\relay-capture-encoding-selftest.ps1`，假驱动 + 假仓闭环）与新组 `E12`
  （`tools\relay-capture-encoding-selftest.cjs`，源码级 + 纯函数级，**不新增 PowerShell 捕获点**）。
- **门禁基线**：ps-decode 35/0 · capture .ps1 **193/0** · capture .cjs **163/0** · fixture-guard 52/0 ·
  run-gui-suites-selftest 162/0 · regress-diff-selftest 185/0 · `relay-chain-guard --selftest` 46/46 ·
  typecheck / build RC0 · MCP 恒 27 · 9223 监听 0。L1 基线仍是 **C23 3202 PASS / 0 FAIL / 4 SKIP**（本链未跑）。

## 12. C36 运行时起环接线：supervisor 上岗（append-only · 2026-12-06）

> 本节为**追加**，不改写 §3 / §4 / §5 / §9。§3 的禁止触碰清单（含 `docs\relay\*.ps1`）**一字未改**，
> 本链**无写集豁免**（C33 的 §10 豁免、C35 的 §11 **均不适用于本链**）。
> `AGENTS.md` / `CLAUDE.md` 按用户裁决**一字未改**；既有驱动 / 锁 / 看门狗 / 台账 / 启动器
> （`docs\relay\*.ps1`）**一个字节未改**；`tools\relay-lock-recover.cjs` **一个字节未改**。

- **接线点**：`docs/relay/relay-runtime.json` 的 `spawn_command` 改为
  `node {REPO}\tools\relay-supervisor.cjs -- -Runtime cc-haha -PromptFile {REPO}\docs\relay\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock`。
  该文件是**安装器生成**的 `.json`（`installed_at=2026-11-29`），落在 §3 允许写集 `docs\` 内，
  且不匹配禁止触碰清单的 `docs\relay\*.ps1` ⇒ **允许写、零豁免**。
  除 `spawn_command` **一个字段**外，`runtime` / `next_link_mode` / `lock_ttl_seconds` / `stage_titles` /
  `spawn_rule` / `rule_files` / `installed_at` **一字未改**。
- **权威源**：运行时起环命令以 `docs/relay/relay-runtime.json` 的 `spawn_command` 与
  **prompt 内嵌命令**为准（启动器 `start-relay.ps1` 从它渲染每一环的 `completionRule`）。
  家规散文（`AGENTS.md:110` / `CLAUDE.md:19`）写的仍是**裸驱动**，按用户裁决**不改** ——
  它是**兼容表述**，与实际执行依据存在**文字差异**，此处**不假装一致**。
- **超时语义**：supervisor 起驱动时**默认无超时**（子进程 options 里**根本没有** `timeout` 键）；
  `--driver-timeout-ms <n>` 只在 `n > 0` 时生效，仅供自测与人工兜底。
  驱动同步等整环跑完（实测每环 14 至 21.5 分钟），任何隐式上限都会**腰斩正在跑的那一环**。
- **看门狗路径不经 supervisor**：`docs/relay/relay-watch.ps1` 是唯一程序化调用驱动的代码，它走**裸驱动**
  （`.ps1` 属 §3 禁止触碰，本链不改）⇒ **supervisor 不覆盖看门狗路径**，此处如实写明以免误读覆盖面。
- **重装后须复核 `spawn_command`**：该文件由安装器生成，**重装 / 换运行时会覆盖它** ⇒
  装完必须核对 `spawn_command` 是否仍是 supervisor 形态（否则退回裸驱动，链锁缺失那条闭环又断了）。
- **接线生效边界**：C36 链自身的起环命令在**起链时**已固化进 `docs/relay/next-relay-prompt.txt`
  （家规散文与 prompt 内均为**裸驱动**）⇒ **新接线自 C37 链起生效**。
  C36 负责「接完 + 实证新命令形态可用」，C37 负责「链真的经 supervisor 跑起来」。
- **协议同步**：`docs/AGENT-RELAY.md` §10.1（`cc-haha` 行）与 §10.9 已改成 supervisor 的**标准形态**
  并写明权威源与默认无超时；其余章节未改。
- **其余铁律不变**：零新增依赖 · MCP 恒 27 · 产品码零改动 · 禁 `git add -A` / `git add .` · 9223 不碰 ·
  链环不做 git 写 · 门禁阈值与白名单不动。

## 13. C37 接线首验与固化（append-only · 2026-12-06）

> 本节为**追加**，不改写 §3 / §4 / §5 / §9（`docs\relay\*.ps1` 禁止触碰清单一字未改）。
> 本链**零写集豁免**（§10 / §11 / §12 的豁免均不适用）：`docs/relay/relay-runtime.json` 只验证不写，
> `tools/relay-supervisor.cjs`、`tools/relay-lock-recover.cjs`、`docs/relay/*.ps1` 一个字节未改。

- **首验口径**（环 1）：真实 claude CLI 经 supervisor 拉起，以**进程祖先链**（`claude-sidecar` ← `pwsh relay-spawn.ps1` ← `node relay-supervisor.cjs`）**加链锁 holder = 该会话 id** 双证；两者任一不成立只能写「未证明」，不得用替代叙述冒充。
- **guard 工具**：新增只读 `tools/relay-wiring-check.cjs`（零新增依赖 · 纯 ASCII · 无 BOM · CR=0 · 无网络 · 无 spawn · 无写盘）。校验 descriptor 的 `spawn_command` 为 supervisor 形态（`--` 前 `node` + `tools/relay-supervisor.cjs`，`--` 后 8 元组逐元素相等）、复现启动器渲染规则、prompt 内嵌命令逐字一致、supervisor 默认无超时（缺省 / `0` / 负数无 `timeout` 键、`>0` 才写、源码无 `600000`）。判定码：`ok` / `descriptor_unreadable` / `descriptor_invalid_json` / `spawn_command_missing` / `spawn_command_not_supervisor` / `spawn_command_args_mismatch` / `render_mismatch` / `prompt_unreadable` / `prompt_command_missing` / `supervisor_unreadable` / `supervisor_timeout_regression` / `supervisor_api_missing` / `usage_error`；退出码 `0` 通过 / `1` 判红 / `2` 用法错误；`--json` 供机器消费，`--quiet` 只留退出码。
- **重装回归**：安装器重装 / 换运行时会**覆盖** `spawn_command`。假仓实证：旧**裸驱动**串 ⇒ 工具判红 `spawn_command_not_supervisor`；恢复 supervisor 形态 ⇒ 判绿。装完或每链开工前跑一次 `node tools\relay-wiring-check.cjs`。
- **默认无超时的证据**：只认真实环的 `finished_at − started_at > 600 s` **且链继续**（下一环照常启动）；**不得**用模拟驱动冒充。全部环 `<600 s` 时如实写「本链未覆盖 10 分钟边界」。
- **未跑全量 L1**：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**；本链不宣称无回归。
- **看门狗路径仍不经 supervisor**：`docs/relay/relay-watch.ps1` 走裸驱动（`.ps1` 不改）⇒ supervisor 不覆盖看门狗，覆盖面如实写明。

## 14. C50 回合结束信号：模型侧自闭合 attempt（append-only · 2026-12-17）

> 本节为**追加**，不改写 §3 / §4 / §5 / §9–§13。§3 的禁止触碰清单（含 `docs\relay\*.ps1`）**一字未改**，本链**零写集豁免**。

### 14.1 裁决

- **信号形态**：**B2 · 模型侧自闭合 attempt** —— 每一环在**交棒（起下一环）之前**跑既有动作
  `relay-lock.ps1 -Action inflight-record -SessionId <本环会话 id> -State finished`，
  把自己的 attempt 闭合成终态 ⇒ 本 stage 占用当场释放（终态 attempt 永不阻塞）。
- **否决**：A（stdout 哨兵行）—— 模型输出被 CLI 收进结果 JSON，不是 stdout 行，且与 CLI 捕获语义冲突；
  A'（回合结束 JSON）—— 该 JSON 出现在内链收完之后 ⇒ 与现状等价、拿不到提前量；
  C（驱动外带起环）—— 改动面最大，链语义变化多。
- **机理**：CLI 运行时的链是**嵌套**的 ⇒ 「子进程退出 / 回合结束」的发生时刻 ≈ 内链回卷完成时刻；
  **唯一能提前拿到「本环活已干完」信号的时机是交棒那一刻**。

### 14.2 载体与写集

| 载体 | 作用 | 写集 |
|---|---|---|
| `docs/AGENT-RELAY.md` §15 | **跨链持久**：每一环 prompt 的必读清单里都有它 ⇒ 任何链的**首环**也拿得到规则 | §3 允许写集 `docs\` ⇒ **零豁免** |
| `docs/relay/next-relay-prompt.txt` 的 completion rule | **链内逐环传播**：随 prompt 复制一路传下去 | §3 允许写集 `docs\` ⇒ **零豁免** |
| `docs/relay/start-relay.ps1` 的 completion rule 文案 | 启动器渲染 prompt 时的文案 | **禁止触碰清单 `docs\relay\*.ps1` ⇒ 不改** |

- 启动器文案对齐 = **链外开放项**（需人工写集豁免，比照 C33 §10 的追加式豁免写法）；本链用 §15 兜底，**不假装已解决**。

### 14.3 R3 裁决（证据时间戳被驱动二次覆盖）

驱动在子进程退出后按 **attempt id** 再闭合一次（`relay-spawn.ps1` 的 `Close-Attempt`）⇒ `ended_at` 被覆盖成回卷时刻。
**接受该覆盖**：它只影响证据时间戳，**不影响 stage 释放**（终态才是释放的关键）。
若日后要保留「交棒时刻」这个时间戳，需在驱动侧加「已闭合则跳过」守卫 ⇒ 改 `docs\relay\relay-spawn.ps1` ⇒ 命中禁止触碰清单 ⇒ **不在链内实施**。

### 14.4 C7 判据口径（承 B33 裁决）

C7 = **断言总数与起链快照等值（3512）且无新增红套件**；唯一红套件 `phase3m-e2e.cjs`（23 条）登记为**链外既有红**（夹具日期炸弹，非产品回归），处置**不在 C50 实施**。§4 表格原 C7 行作废，以 `docs/plan-relay-c50.md` §7 为准。

### 14.5 其余铁律不变

零新增依赖 · MCP 恒 27 · 产品码零改动 · 禁 `git add -A` / `git add .` · 9223 不碰 · 链环不做 git 写 · 门禁阈值与白名单不动 · 不删任何仓内文件 · 产物一律用链专属名 `stage-N-c50-inventory.md`。

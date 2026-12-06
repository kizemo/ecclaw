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

## 5. 模型与额度策略（source: defaults）

- 首选：`minimax/MiniMax-M3`
- 日间回退：`custom_provider:provider-aa5659/auto`（08:00-19:00 Asia/Shanghai）
- 夜间回退：`custom_provider:provider-aa5659/deepseek-v4.1-flash-1017`（19:01-08:00 Asia/Shanghai）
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

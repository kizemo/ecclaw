# 计划（待起链 · C37）· 接线首验与固化（supervisor 真正跑起来的第一链）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`MaxStages = 4`；主线 = C36 handoff §4.1 **线索 A**（接线自 C37 链起生效，真实 claude CLI 经 supervisor 首验），
> 并以 **线索 C**（descriptor 由安装器生成、重装会覆盖 `spawn_command`）作为「首验固化」的加固面 —— 不是另立主线。
> 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **确认轮时间**：2026-12-06（激活会话内）。
- **激活指令原文（逐字）**：
  > 下一轮从 F:\soft\00selfmade\ecclaw\handoff-ecclaw-c36-supervisor-on-duty-2026-12-06.md 起步，读完后写 docs/plan-relay-next33.md 起 C37 链（线索 A 最热：接线自 C37 链起由真实 claude CLI 首验）。
- **目标明确性判定**：用户已**直接点名线索 A**（C36 handoff §4.1 A：接线自 C37 链起生效、真实 CLI 经 supervisor 首验）⇒ 主线无歧义，**无需 ask_user 确认轮**。
  验收判据可机检（进程祖先链 + prompt 逐字渲染 + 环时长 >600s + 新工具正反例 + 既有门禁计数）、范围单一、关键输入齐备。
- **激活会话代裁决（依据常驻授权「需要我裁决的事情，你来替我决策」）**：
  1. **首环也经 supervisor 起**：不只「下一环」——激活会话按渲染后的 `spawn_command` 起第 1 环，使**环 1 本身**即是「真实 claude CLI 经 supervisor 被拉起」的第一份证据；环 2–4 由每环 `completionRule` 内嵌的同一命令接续。
  2. **加固面取线索 C 的可做部分**：新增**只读** `tools/relay-wiring-check.cjs`，把「descriptor 必须是 supervisor 形态 + prompt 必须逐字一致 + supervisor 默认无超时」固化为可重复机检，用来接住「安装器重装覆写 `spawn_command` 退回裸驱动」这一类回归。线索 B/D/E/F 均需改 `.ps1` / 跑真实 profile / 改门禁，属人工或另立项，**本链不做**。
  3. **不改 `docs/relay/relay-runtime.json`**：C36 已把 `spawn_command` 接好，本链只**验证**它；发现不一致 ⇒ `blocked`，不擅自改。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行）**：
  > C37 = 接线首验与固化（supervisor 真正上岗后的第一链）：① 环 1 实证真实 claude CLI 经 tools/relay-supervisor.cjs 拉起（本环进程祖先链含 node tools/relay-supervisor.cjs 与 pwsh docs/relay/relay-spawn.ps1；激活侧 supervisor stdout 留有 RELAY_SPAWN_OK runtime=cc-haha session_id=<id>），并逐字核对 docs/relay/relay-runtime.json 的 spawn_command 经 start-relay.ps1 渲染进 docs/relay/next-relay-prompt.txt 的 completionRule（形如 node <repo>/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile <repo>/docs/relay/next-relay-prompt.txt -WorkspaceDir <repo> -Execute -AdoptLock），确认本链每环起环命令均经 supervisor；② 以真实环时长作为默认无超时的行为证据：环 1 至环 3 中任一环实际耗时超过 600 秒而链仍继续（下一环照常启动），即证明 10 分钟腰斩地雷已拆；不得以模拟驱动替代该证据；③ 新增只读工具 tools/relay-wiring-check.cjs（零新增依赖、纯 ASCII、无 BOM、CR=0、无网络、无 spawn、无写盘）：校验 descriptor 的 spawn_command 为 supervisor 形态（-- 之前 node + <repo>/tools/relay-supervisor.cjs、-- 之后 8 个驱动参数逐元素一致）、复现启动器渲染规则（{REPO} 替换 + CLI runtime 正斜杠化）、校验当前 prompt 的 completionRule 内嵌该渲染结果、校验 supervisor 源码默认无超时（buildDriverOptions 对缺省/0/负数不写 timeout 键、>0 才写、源码无 600000）；支持 --json；退出码 0 通过 / 1 判红（stdout 打印 WIRING_CHECK action=fail code=<code>）/ 2 用法错误；④ 既有 tools/relay-capture-encoding-selftest.ps1 与同名 .cjs 只增断言（新工具的正例与反例：裸驱动 descriptor、prompt 不匹配、supervisor 含 600000、缺失文件；不放宽既有断言、不新建重叠套件、PS 捕获点普查基线恒为 8）；⑤ 环 3 在 C:/Temp 假仓做重装回归实证（用旧裸驱动 spawn_command 模拟安装器覆写 ⇒ 工具判红；恢复 supervisor 形态 ⇒ 判绿），并跑门禁（ps-decode 35/0、capture .ps1 至少 208/0、.cjs 至少 183/0、fixture-guard 52/0、run-gui-suites-selftest 至少 161 且 CIM 环境性假红如实标注、regress-diff-selftest 185/0、relay-chain-guard --selftest 46/46、pnpm typecheck 与 pnpm build RC0、MCP 工具数 27、9223 listeners 0）；⑥ 环 4 收尾交接（台账两笔 patch + 放锁 + 交人工 commit/push/台账 move + README 第 5.186 节与第 8 节与目录行 180 改 181 + task.md 第一百八十一阶段），不跑全量 L1（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）；⑦ 不改 docs/relay/*.ps1、AGENTS.md、CLAUDE.md、tools/relay-supervisor.cjs、tools/relay-lock-recover.cjs、docs/relay/relay-runtime.json 一个字节（本链零写集豁免）。
- **push 裁决（如实记录）**：本轮用户**未**下达 push 指令 ⇒ **链内与激活会话均不做 git 写**；C37 的 commit / push / 活台账 move 全部列为环 4 交人工项，等用户明示。
- **前置实测（2026-12-06，激活会话亲核）**：
  - `git rev-parse HEAD origin/main` ⇒ 均为 `98dccec384a24a7d3309c420572c92d516eb54f5`（C36 两笔已 push）；
  - 工作树仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`），**不提交也不删**；
  - `docs/relay.json` **不存在**（C36 收官已 move 为 `docs/relay/ledger-moved-2026-12-06-phase180c36chain.json`）⇒ 起链不会被 exit 3 挡；
  - `docs/relay/relay-lock.ps1 -Action status` ⇒ `LOCK_FREE`；`docs/relay/.relay-watch.lock` 不存在 ⇒ 无看门狗在跑；
  - `docs/relay/relay-runtime.json` 的 `spawn_command` = `node {REPO}\tools\relay-supervisor.cjs -- -Runtime cc-haha -PromptFile {REPO}\docs\relay\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock`（C36 值，`git ls-files` 命中 ⇒ 已跟踪）；
  - `tools/relay-supervisor.cjs` = **19147 B**，`600000` 零命中，`module.exports` 暴露 `buildDriverOptions` / `decide` / `buildDecisionLine` 等（可被新工具与自测直接 require）；
  - `node` 在 PATH（v26.13.0）。

## 0. 背景与已知事实（实测，可直接复核）

### 事实 1 · C37 是「接线后第一链」，且本链首环就经 supervisor

- `start-relay.ps1` 在起链时读取 `docs/relay/relay-runtime.json` 的 `spawn_command`（`:806-808`）→ `{REPO}` 替换（`:812`）→ CLI runtime 正斜杠化（`:824`）→ 写进每环 `completionRule`（`:874`）与激活包 `NEXT` 行（`:876`）。
- C36 链起链时 descriptor 还是旧值 ⇒ C36 自身走裸驱动；C37 起链时 descriptor 已是 supervisor 形态 ⇒ **prompt 内嵌命令自本链起改为 supervisor**。
- 激活会话**刻意用渲染后的 supervisor 命令起第 1 环**（见 §4），所以「真实 claude CLI 经 supervisor 被拉起」从环 1 开始即可取证，而不必等到环 2。

### 事实 2 · 进程祖先链是可取证的（首验第一证据）

- supervisor 用 `spawnSync(psExe, ['-NoProfile','-ExecutionPolicy','Bypass','-File', spawnScript].concat(driverArgs))` 起驱动（`tools/relay-supervisor.cjs:335-351`，`runDriver`）；
- 驱动 `relay-spawn.ps1` 同步等待整个链环进程退出（`:781` `Invoke-CapturedProcess` 读到 EOF）；
- ⇒ 在任一链环运行期间，**supervisor 与驱动进程都活着**，链环 agent 可从自己的 PowerShell `$PID` 向上走 `Win32_Process.ParentProcessId`，期望命中：
  1. `pwsh ... -File <repo>\docs\relay\relay-spawn.ps1 ...`；
  2. `node <repo>\tools\relay-supervisor.cjs -- ...`。
- 若 cc-haha CLI 中间再包一层/重挂父进程导致祖先链断开，**接受替代证据**：`Get-CimInstance Win32_Process` 中在位的 `relay-supervisor.cjs` 命令行 + 激活侧 `C:\Temp\c37-link1-supervisor.log` 的 `RELAY_SPAWN_OK ... session_id=<本环 id>` + 台账 `sessions[]` 的 `next_session_id` 指向。**证据不足就如实写「未证明」，不得编造。**

### 事实 3 · 默认无超时的行为证据只能来自真实环时长

- supervisor 超时已改为默认不写 `timeout` 键（`buildDriverOptions:320-328`：仅 `Number.isSafeInteger(ms) && ms > 0` 才写）；源码 `600000` 零命中。
- 但「不腰斩」的行为证据**必须**是真实环：C35 实测每环 14–21.5 分钟，C36 每环亦同量级。若 10 分钟上限仍在，环会在第 10 分钟被杀、下一环不会出现。
- ⇒ 判据：环路实际耗时 `finished_at - started_at > 600s` 且**下一环照常启动 / 链继续**。环 1 记录起点，环 2/3 回查前一环耗时，环 4 汇总。
- **不得**用模拟驱动（秒退/短 sleep）冒充该证据；模拟只用于工具单测。

### 事实 4 · descriptor 会被安装器覆盖（线索 C 的真实风险）

- `docs/relay/relay-runtime.json` 由安装器生成（`installed_at=2026-11-29`），重装 / 换运行时会**覆盖** `spawn_command`；一旦退回裸驱动，`SPAWN_HINT_V1` 闭环与默认无超时都会静默失效。
- 当前没有**机检**手段能回答「现在这份 descriptor 还是不是 supervisor 形态」——C36 的断言只在自测里，跑不跑靠人记。
- ⇒ 本链把这条判据做成 `tools/relay-wiring-check.cjs`（只读、零依赖），供重装后与每链开工时一键复核。

### 事实 5 · 写集与豁免（本链零豁免）

- §3 允许写集：`docs\` · `electron\` · `resources\` · `src\` · `tools\`；禁止触碰：`.github\workflows\` · `**\.env*` · `**\*.key` · `**\*.pem` · `**\*.pfx` · `scripts\publish-*` / `release-*` / `deploy-*` / `sign-*` · `**\gate*.ps1` · `docs\relay\*.ps1`。
- 本链新工具在 `tools\`、文档在 `docs\` ⇒ **零写集豁免**；`README.md` / `task.md` 在仓库根，按计划文 §2 环 4 的逐字授权（C21–C36 一贯）。

### 事实 6 · 既有门禁基线（本链起点）

- `relay-capture-encoding-selftest.ps1` = **208 / 0**；同名 `.cjs` = **183 / 0**；`ps-decode-selftest` = **35 / 0**；
  `fixture-guard` = **52 / 0**；`run-gui-suites-selftest` = **161 / 1**（CIM 环境性假红，非回归）；`regress-diff-selftest` = **185 / 0**；
  `relay-chain-guard --selftest` = **46 / 46**；MCP = **27**；9223 listeners = **0**。
- 全量 L1 基线仍为 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，本链**不跑**，**不得**宣称无回归。

## 1. 基线（供本链起点核对，**勿沿用旧数**）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套）** | C23；C24–C36 未跑全量，沿用 |
| `relay-capture-encoding-selftest.ps1` | **208 / 0** | C36 收官 |
| `relay-capture-encoding-selftest.cjs` | **183 / 0** | C36 收官 |
| `ps-decode-selftest` | **35 / 0** | C30 / C36 复跑 |
| 夹具守卫 / 跑批器 / 差分器 / 链环守卫 | **52/0 · 161/1（环境性假红）· 185/0 · 46/46** | C36 |
| typecheck / build | RC0 | C36 |
| MCP 工具数 | **27** | 红线，不得增减 |
| 新增依赖 | **0** | — |
| git 基线 | `HEAD == origin/main == 98dccec`（已 push） | 2026-12-06 激活会话实测 |
| 链锁 / 台账 / 看门狗 | `LOCK_FREE` / `docs\relay.json` 不存在 / 无 `.relay-watch.lock` | 同上 |
| descriptor `spawn_command` | supervisor 形态（C36 值，逐字见 §0 事实 1） | 同上 |
| supervisor 基线 | **19147 B** · 默认无超时 · `--driver-timeout-ms` 仅 `n>0` 生效 | C36 |

⚠ `run-gui-suites-selftest` 的 **161/1** 是 CIM 视图间歇不可见造成的**环境性假红族**（`tools/fixture-guard.cjs` 的 `findPortOwnerDetail` 对刚起进程间歇返空）。本链该文件与 `fixture-guard.cjs` **一字未动** ⇒ 复跑若仍红，**按假红如实标注**，不得改门禁行为、不得把红说成绿。

## 2. C37 四环设计

### 环 1 · 首验取证与口径裁定（**零产品码 / 零工具码改动**）

1. **本环经 supervisor 自证**：从 PowerShell `$PID` 沿 `Win32_Process.ParentProcessId` 向上枚举祖先，逐级记录 `pid/name/commandLine`；断言命中 `relay-spawn.ps1` 与 `relay-supervisor.cjs` 两层（命中即 `ANCESTRY_OK`）。同时枚举全部 `relay-supervisor` 进程并记录。祖先链断开时按 §0 事实 2 的替代证据取证，**证据不足如实写「未证明」**。
2. **渲染逐字核对**：读 `docs/relay/next-relay-prompt.txt`（起链时已由 `start-relay.ps1` 重算），提取 `completionRule` 的 `then start the next link with: …` 段，断言其逐字等于 §0 事实 1 的 R2.3 形态（`node <repo>/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile <repo>/docs/relay/next-relay-prompt.txt -WorkspaceDir <repo> -Execute -AdoptLock`，全正斜杠）；记录行号与完整串。
3. **descriptor 复核**：`git ls-files docs/relay/relay-runtime.json` 命中；只读解析，断言 `spawn_command` 与其余 7 字段未被 C37 改动（sha256 与 C36 收官值对拍，允许的唯一差异是安装器重写的 `installed_at` —— 若发现任何差异且非本链写集 ⇒ 记录并交环 2 判断是否 `blocked`）。
4. **无超时证据起点**：记录本环 `started_at`（台账）与本环开工墙钟；为环 2/3 回查「前一环耗时 >600s 且链继续」留下可机检锚点。
5. **口径裁定**（供环 2 照做，不得另立）：
   - **R1 新工具 CLI**：`node tools/relay-wiring-check.cjs [--repo <path>] [--descriptor <path>] [--prompt <path>] [--supervisor <path>] [--json] [--quiet]`；默认路径 = 仓根下的 `docs/relay/relay-runtime.json`、`docs/relay/next-relay-prompt.txt`、`tools/relay-supervisor.cjs`。
   - **R2 判定码**：`ok` · `descriptor_unreadable` · `descriptor_invalid_json` · `spawn_command_missing` · `spawn_command_not_supervisor` · `spawn_command_args_mismatch` · `render_mismatch` · `prompt_unreadable` · `prompt_command_missing` · `supervisor_unreadable` · `supervisor_timeout_regression` · `supervisor_api_missing` · `usage_error`。退出码：0 / 1 / 2。
   - **R3 输出**：stdout 固定一行 `WIRING_CHECK action=ok checks=<n>` 或 `WIRING_CHECK action=fail code=<code> detail=<detail>`；`--json` 时输出单个 JSON 对象（含 `action`/`code`/`checks[]`/`rendered`）；全部纯 ASCII。
   - **R4 文档改法**：`docs/AGENT-RELAY.md` **只在 §10.9 末尾追加一段**（重装后复核命令 + 退出码语义），其余章节不动；`docs/RELAY-ADAPTATION.md` **append-only 新增 §13**（首验证据口径 + guard 用法 + 本链零豁免 + §3/§4/§5/§9 一字未改）。
6. **写集登记**：append-only 登记四环写集（见 §3）。本链**零豁免**。
7. 产出 `docs/relay/stage-1-inventory.md`（⚠ 先把 C36 同名产物复制为 `stage-1-c36-inventory.md`，**复制不删原件**）。

### 环 2 · 实施（**新增一个只读工具 + 两份自测只增断言 + 两处文档**）

- **新增** `tools/relay-wiring-check.cjs`（零新增依赖 · 纯 ASCII · 无 BOM · CR=0 · 无网络 · 无 spawn · 无写盘）：
  1. 解析 descriptor（JSON）；`spawn_command` 非空。
  2. **形态校验**（容忍反斜杠/正斜杠写法，不容忍语义变化）：按空白切词后，`--` 之前必须是 `node` + 路径尾 `tools/relay-supervisor.cjs`；`--` 之后逐元素等于 8 元组 `-Runtime cc-haha -PromptFile <repo>/docs/relay/next-relay-prompt.txt -WorkspaceDir <repo> -Execute -AdoptLock`（`{REPO}` 归一后比较）。
  3. **渲染复现**：`{REPO}`→`--repo`（默认仓根）、`{RUNTIME}`→`cc-haha`、`\`→`/` 后，与期望 prompt 命令逐字相等。
  4. **prompt 校验**：prompt 文件存在，且 `completionRule` 的 `then start the next link with: ` 之后逐字等于渲染结果。
  5. **supervisor 不变量**：文件可读；`require` 其 `buildDriverOptions`（无副作用），断言 `buildDriverOptions(undefined)` / `(0)` / `(-5)` **无** `timeout` 键、`(1000).timeout === 1000`、`(4000).timeout === 4000`；源码全文 `600000` 零命中；`decide`/`buildDecisionLine` 存在。
  6. `--json` 输出结构化结果；任何失败沿 R2 判红，**不修改任何输入**。
- **只增断言** `tools/relay-capture-encoding-selftest.cjs`：新增一组（建议 `E13`）直接 `require` 新工具，覆盖：正例、裸驱动 descriptor、`--` 后参数缺失/多余、prompt 不匹配、`buildDriverOptions` 无超时不变量、`--json` 形状。**不删改既有断言。**
- **只增断言** `tools/relay-capture-encoding-selftest.ps1`：新增一组调用新工具 CLI 的假仓/临时副本用例（用 `C:\Temp` 下的 descriptor/prompt/supervisor 副本，**不写工作树**）：裸驱动 ⇒ `action=fail code=spawn_command_not_supervisor`；prompt 不符 ⇒ `prompt_command_missing`/`render_mismatch`；supervisor 副本注入 `600000` ⇒ `supervisor_timeout_regression`；真实仓 ⇒ `action=ok`。**不新增 PowerShell 捕获点（普查基线恒为 8）。**
- **改** `docs/AGENT-RELAY.md`：仅 §10.9 末尾追加一段「重装 / 换运行时后，跑 `node tools\relay-wiring-check.cjs`；退出码 0 = 仍经 supervisor，1 = 判红（按 code 修 descriptor），2 = 用法错误」。
- **改** `docs/RELAY-ADAPTATION.md`：**append-only 新增 §13**（C37 口径：首验证据、guard 用法与判据、重装复核、本链零豁免、未跑 L1、看门狗仍不经 supervisor）。
- **不动**：`docs/relay/relay-runtime.json`（只验证）· `tools/relay-supervisor.cjs` · `tools/relay-lock-recover.cjs` · `docs/relay/*.ps1` · `AGENTS.md` · `CLAUDE.md` · 产品码 · 门禁阈值；MCP 恒 27。

### 环 3 · 实测对拍 + 门禁全绿

- **真实仓判绿**：`node tools/relay-wiring-check.cjs` ⇒ `WIRING_CHECK action=ok`，退出码 0；`--json` 输出可解析。把当前 prompt 的渲染串与工具 `rendered` 字段对拍。
- **无超时行为证据（真实环）**：从台账回查环 1/环 2 的 `started_at`/`finished_at`，断言**至少一环实际耗时 > 600 秒且链已进入下一环**；记录逐环分钟数。若所有环都 <600s（异常快）⇒ 如实标注「本链未覆盖 10 分钟边界」，**不得**改用模拟数据补。
- **重装回归实证（C:/Temp 假仓，保留不删）**：
  ① 复制真实 descriptor，把 `spawn_command` 改成 C36 前的**裸驱动**串（模拟安装器覆写）⇒ 工具退出码 1、`code=spawn_command_not_supervisor`；
  ② 恢复 supervisor 形态 ⇒ 退出码 0（判绿）；
  ③ 复制 supervisor 源码注入 `600000` ⇒ `supervisor_timeout_regression`；
  ④ prompt 副本删去 supervisor 命令 ⇒ `prompt_command_missing` 或 `render_mismatch`；
  ⑤ 缺失 descriptor / 非法 JSON ⇒ 对应 `code`，退出码 1；用法错误 ⇒ 退出码 2。
- **门禁全绿**：`ps-decode-selftest` 35/0 · `relay-capture-encoding-selftest.ps1`（**≥208 + 新增**）/0 · `.cjs`（**≥183 + 新增**）/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` ≥161（**161/1 按环境性假红如实标注**，不改门禁）· `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27** · 9223 listeners = 0。
- **不得真起第二条链、不得占真锁**；9223 全程不碰；8898 在位夹具不得无主静默 kill；不跑全量 L1。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C36 四份同名产物为 `stage-{1,2,3,4}-c36-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：git commit + push（**禁 `git add -A` / `git add .`**）；活台账 move 腾位；README 目录行（180→181）+ 新 `## 5.186` + §8「当前状态（2026-12-06 · C37）」；`task.md` 第一百八十一阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得**起不存在的第 5 环。

## 3. 红线（本链专用）

- **写集（逐条列全）**：
  - `tools/relay-wiring-check.cjs` —— **新增**（只读 · 零新增依赖 · 纯 ASCII · 无 BOM · CR=0 · 无网络 · 无 spawn · 无写盘）。
  - `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` —— **只增断言**，不放宽、不删改既有断言，PS 捕获点普查基线恒为 **8**。
  - `docs/AGENT-RELAY.md` —— **只在 §10.9 末尾追加一段**（重装复核命令），其余章节不动。
  - `docs/RELAY-ADAPTATION.md` —— **append-only 新增 §13**；§3 / §4 / §5 / §9 **一字不改**。
  - `docs/relay/stage-*-inventory.md` + `docs/relay/stage-*-c36-inventory.md` + `docs/relay/c37-stage{1,2,3,4}-{append,done}.json` + `docs/relay/next-relay-prompt.txt`。
  - `README.md`（§5.186 + §8 + 目录行 180→181）· `task.md`（第一百八十一阶段）—— **仅环 4**，依据本节逐字授权；其余根级文件禁改。
  - `docs/plan-relay-next33.md`（本文件）。
  - 台账 patch（只经 `docs/relay/relay-ledger.ps1` 闸门）。
  - **产品码零改动**；MCP 恒 **27**；零新增依赖。
- **不改**：`docs/relay/relay-runtime.json`（只验证，发现不一致 ⇒ `blocked`）· `docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `relay-watch.ps1` / `start-relay.ps1` **一个字节都不改** · `tools/relay-supervisor.cjs` · `tools/relay-lock-recover.cjs` · `AGENTS.md` · `CLAUDE.md` · `docs/relay/ACTIVATION-PROMPT.txt`（gitignore + 安装器生成）· 门禁阈值与白名单 ⇒ **本链无写集豁免**（C33 §10、C35 §11、C36 §12 的豁免均不适用）。
- **只读**：新工具与自测不得联网、不得写工作树、不得写台账、不得写**真仓**链锁、不得起会话；临时产物只落 `C:/Temp/`。
- **首验诚实口径**：进程祖先链 / 替代证据任一成立才可写「经 supervisor 起环」；缺证据就写「未证明」。无超时证据只认真实环耗时 >600s，**不得**用模拟驱动冒充。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**9223 全程不碰**；禁止无主静默 kill 进程。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字保留，随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
- 5 个链前遗留 untracked **不提交也不删**；`C:\Temp\c3*-*` 与既有 `c27-*`~`c36-*` 证据目录一律不删。

## 4. 起链（激活会话执行，B33 判定后）

**第 1 步 · 启动器**（不钉 `-Model`；`-PlanDoc` 传仓库相对路径；**不传** `-ExpectedHostProject`）：

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 -PlanDoc docs/plan-relay-next33.md -Runtime cc-haha -StageTitles "1. 首验取证与口径裁定（真实 CLI 经 supervisor + 渲染逐字核对 + descriptor 复核 + 环时长锚点 + 写集登记）; 2. 实施（新增 relay-wiring-check + 两份自测只增断言 + AGENT-RELAY §10.9 追加 + RELAY-ADAPTATION §13）; 3. 实测对拍（真实仓判绿 + 假仓反例 + 重装模拟 + 长环证据 + 门禁全绿）; 4. 收尾交接"
```

**第 2 步 · 起第 1 环（本链的刻意选择：经 supervisor，不是裸驱动）**

`start-relay.ps1` 退出码 0 后，从 `docs\relay\next-relay-prompt.txt` 的 `completionRule` 取出渲染后的命令（预期形如）：

```
node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock
```

以 **detached `Start-Process`** 起 supervisor（stdout → `C:\Temp\c37-link1-supervisor.log`，stderr → `.err.log`）：

```
Start-Process -FilePath node -ArgumentList @(
  'F:\soft\00selfmade\ecclaw\tools\relay-supervisor.cjs','--',
  '-Runtime','cc-haha',
  '-PromptFile','F:\soft\00selfmade\ecclaw\docs\relay\next-relay-prompt.txt',
  '-WorkspaceDir','F:\soft\00selfmade\ecclaw',
  '-Execute','-AdoptLock'
) -RedirectStandardOutput 'C:\Temp\c37-link1-supervisor.log' -RedirectStandardError 'C:\Temp\c37-link1-supervisor.err.log' -WindowStyle Hidden
```

随后**有界等待**（≤90s）核对：log 出现 `RELAY_SPAWN_OK runtime=cc-haha session_id=<uuid>` 且 `relay-lock.ps1 -Action status` 的 holder = 该 uuid。**确认后立即结束本轮回复**，不要轮询链进度。
若 supervisor 起环失败（无 `RELAY_SPAWN_OK`、退出码非 0、或锁未 adopt）⇒ **不重试起环**，`relay-lock.ps1 -Action release` 后如实汇报，交人工。

**激活侧实测补记（2026-12-06 20:02 · 非目标变更，供环 1 取证参考）**：supervisor 用 `spawnSync` 捕获驱动 stdout，**只在驱动返回后**才转发（`runDriver` 返回时），因此 `RELAY_SPAWN_OK` **不会在链环运行期间出现在 supervisor stdout 日志里** —— 上面的「≤90s 等 marker」不成立，环 1 不得把「日志为空」当失败。激活会话已用进程树与锁状态直接取证：
`C:\Temp\c37-activation-ancestry.txt` 记录 `claude-sidecar(PID 1560500, session 2586f14b) ← pwsh relay-spawn.ps1(PID 1576764) ← node relay-supervisor.cjs(PID 1562884)`；链锁 holder = `2586f14b-33d5-4a9b-a2f6-cfacec628d45`（= 环 1 的 `RELAY_SESSION_ID`）⇒ 环 1 已经由 supervisor 拉起，这是本链第一份真实证据。

## 5. 铁律提醒（沿用 C21–C36）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写；末环按 C28/C29 配方改为「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」须三证核对（台账该环 `done` + `c37-stageN-done.json` + 产物无占位残留标记）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`（+`bump_current_stage`/`next_session_id`）一笔；末环 `set_status=done` 与 `stage_done` 同笔。
- **本链不加第二套门禁阈值**；新断言并入既有两份自测（不新建套件）。
- **push 未授权**：链内不做 git 写，环 4 交人工 commit/push/台账 move。
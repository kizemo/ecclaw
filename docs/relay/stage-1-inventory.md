# C37 环 1 · 首验取证与口径裁定

> 链 `relay-chain-20261206-200108` · tag `1206-2001` · 环 `relay-01of04` · 会话 `2586f14b-33d5-4a9b-a2f6-cfacec628d45`
> 本环零产品码 / 零工具码改动；只写 `docs/relay/` 下的本文件、C36 同名归档副本、两笔台账 patch 与 `next-relay-prompt.txt`。
> 计划真源：`docs/plan-relay-next33.md`。台账真源：`docs/relay.json`（`status=running` · `current_stage=1` · `max_stages=4`，开工前已核）。

## 0. 结论（一句话）

**ANCESTRY_OK**：本环进程祖先链逐级命中 `claude-sidecar(session 2586f14b)` ← `pwsh relay-spawn.ps1` ← `node relay-supervisor.cjs`，链锁 holder 亦为该会话 id ⇒「真实 claude CLI 经 supervisor 拉起」**已证明**，不是替代证据。渲染逐字核对 **MATCH=True**；descriptor 与 C36 收官值**逐字节一致**（sha256 `7004EFBA…`，`git status` 无改动）。默认无超时的**行为证据**（真实环耗时 >600s 且链继续）留待环 2/3 回查，本环只记锚点，**不作结论**。

## 1. 首验证据（本环亲自跑出）

### 1.1 进程祖先链（第一证据）

本环从 PowerShell 工具进程 `$PID` 沿 `Win32_Process.ParentProcessId` 向上枚举，逐级如下：

| 层级 | PID | 进程 | 命令行（关键段） |
|---|---|---|---|
| 0 | 1573020 | `pwsh.exe` | 本工具进程（`-NoProfile -NonInteractive -Command …`） |
| 1 | 1560500 | `claude-sidecar-x86_64-pc-windows-msvc.exe` | `cli --app-root … --output-format json --session-id 2586f14b-33d5-4a9b-a2f6-cfacec628d45 --add-dir F:\soft\00selfmade\ecclaw … -p "RELAY_STAGE=1 …"` |
| 2 | 1576764 | `pwsh.exe` | `-NoProfile -ExecutionPolicy Bypass -File F:\soft\00selfmade\ecclaw\docs\relay\relay-spawn.ps1 -Runtime cc-haha -PromptFile …\docs\relay\next-relay-prompt.txt -WorkspaceDir F:\soft\00selfmade\ecclaw -Execute -AdoptLock` |
| 3 | 1562884 | `node.exe` | `D:\Program Files\nodejs\node.exe F:\soft\00selfmade\ecclaw\tools\relay-supervisor.cjs -- -Runtime cc-haha -PromptFile … -WorkspaceDir … -Execute -AdoptLock` |
| 4 | 1568820 | `backgroundTaskHost.exe` | 宿主外壳（再上溯到 OS，属正常） |

判定：`ANCESTRY_OK` —— 层级 2 与 3 分别是驱动与 supervisor，且层级 1 的 `--session-id` = 本环 `RELAY_SESSION_ID`。
激活侧同时留证 `C:\Temp\c37-activation-ancestry.txt`（PID / PPID / 命令行逐字），内容与上面一致。

### 1.2 在位 supervisor 枚举

`Get-CimInstance Win32_Process -Filter "Name='node.exe'"` 过滤 `relay-supervisor.cjs` ⇒ **恰好 1 个**：PID 1562884（PPID 1568820）。其子进程列表 = `{ conhost.exe 1575772, pwsh.exe 1576764 }`，即驱动，驱动之下的 claude 会话即本环。**无第二个 supervisor、无第二条链在跑**。

### 1.3 supervisor stdout 日志为空 ≠ 失败（口径更正）

`C:\Temp\c37-link1-supervisor.log` 与 `.err.log` 均为 **0 字节**（20:01:15）。原因已由激活侧实测补记进计划文（`docs/plan-relay-next33.md` §4 末）：

- supervisor 用 `spawnSync` 捕获驱动 stdout，**只在驱动返回后**才转发（`runDriver` 返回时）；驱动同步等整环跑完 ⇒ 链路运行期间 supervisor stdout **必然为空**，`RELAY_SPAWN_OK` 不会提前出现。
- 因此「日志为空」**不得**判为起环失败；本环改用 §1.1 祖先链 + §1.4 锁 holder 作为直接证据。若将来需要 `RELAY_SPAWN_OK` 落盘，只能在**驱动返回后**读到（即下一环启动前的收尾时刻），或由驱动内部另行落盘 —— 本链不改驱动（红线）。

### 1.4 锁状态

`relay-lock.ps1 -Action status` ⇒
`LOCK_STATE state=LIVE holder=2586f14b-33d5-4a9b-a2f6-cfacec628d45 prev_holder=start-relay:1564980 stage=1 age_s=140 ttl_s=1800 path=F:\soft\00selfmade\ecclaw\docs\relay\.relay.lock`
holder = 本环会话 id ⇒ 锁已由驱动 `-AdoptLock` 转交本环，与 §1.1 一致。

## 2. 渲染逐字核对（第二证据）

- descriptor `spawn_command`（`docs/relay/relay-runtime.json:7`）：
  `node {REPO}\tools\relay-supervisor.cjs -- -Runtime cc-haha -PromptFile {REPO}\docs\relay\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock`
- 复现启动器渲染规则：`{REPO}` → 仓根（`F:/soft/00selfmade/ecclaw`），`\` → `/`，得 `RENDERED`：
  `node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`
- 当前 prompt（`docs/relay/next-relay-prompt.txt:37`，`completionRule` 的 `then start the next link with: ` 之后）取出的 `IN_PROMPT` 与 `RENDERED` **逐字相等**：
  `MATCH=True`（`-ceq`，区分大小写），`MARKER_COUNT=1`（全 prompt 仅一处 marker）。
- 结论：本链每环 `completionRule` 内嵌的起环命令**均经 supervisor**（环 1 已实际按该命令拉起，见 §1）。

## 3. descriptor 复核（只读，零改动）

| 项 | 值 / 判据 |
|---|---|
| 跟踪状态 | `git ls-files docs/relay/relay-runtime.json` 命中 ⇒ 已跟踪 |
| 与 HEAD 差异 | `git status --porcelain` 无该文件条目 ⇒ 与 HEAD（`98dccec`，含 C36 接线）**逐字节一致** |
| sha256 | `7004EFBAC50691D0CCB18AB56A6B29B2558BC7D1682B9B5E9F6F9F9E65346612` |
| 字段 | `runtime=cc-haha` · `next_link_mode=cli_driver` · `lock_ttl_seconds=1800` · `stage_titles=""` · `spawn_rule`（散文，未消费）· `spawn_command`（supervisor 形态，逐字见 §2）· `rule_files=["AGENTS.md","CLAUDE.md"]` · `installed_at=2026-11-29T09:43:37.9069922+08:00` |
| 与 C36 收官值比对 | C36 handoff 明载「只改 `spawn_command`，其余 7 字段一字未改」，且本文件的 `spawn_command` 串与 handoff 逐字一致；文件相对 HEAD 无改动 ⇒ **无差异**（`installed_at` 亦未变） |

未发现不一致 ⇒ 不触发 `blocked`。本链对 `docs/relay/relay-runtime.json` **零写入**。

## 4. 默认无超时的证据锚点（本环只记起点）

- 台账链起点 `started_at = 2026-12-06T20:01:09.2035004+08:00`；环 1 会话/驱动启动墙钟 ≈ `20:01:15`（supervisor 日志 mtime）。
- 环 1 开工墙钟（首个工具轮）≈ `20:02`；本产物落盘墙钟见文末。
- **行为判据（留给环 2/3）**：从台账回查环 1、环 2 的 `finished_at − started_at`，**至少一环 > 600 秒且链已进入下一环**，才算「10 分钟腰斩地雷已拆」。若全部 <600s ⇒ 如实写「本链未覆盖 10 分钟边界」，**不得**用模拟驱动补证。
- 源码侧（纸面证据，环 3 可复验）：`tools/relay-supervisor.cjs` 的 `buildDriverOptions` 只在 `Number.isSafeInteger(ms) && ms > 0` 时写 `timeout` 键；缺省 / `0` / 负数均不写；源码 `600000` 零命中。纸面不等于行为，**不替代**真实环时长。

## 5. 口径裁定（环 2 照做，不得另立）

- **R1 新工具 CLI**：`node tools/relay-wiring-check.cjs [--repo <path>] [--descriptor <path>] [--prompt <path>] [--supervisor <path>] [--json] [--quiet]`。默认 = 仓根下 `docs/relay/relay-runtime.json`、`docs/relay/next-relay-prompt.txt`、`tools/relay-supervisor.cjs`。
- **R2 判定码**：`ok` · `descriptor_unreadable` · `descriptor_invalid_json` · `spawn_command_missing` · `spawn_command_not_supervisor` · `spawn_command_args_mismatch` · `render_mismatch` · `prompt_unreadable` · `prompt_command_missing` · `supervisor_unreadable` · `supervisor_timeout_regression` · `supervisor_api_missing` · `usage_error`。退出码：`0` 通过 / `1` 判红 / `2` 用法错误。
- **R3 输出**：stdout 固定一行 `WIRING_CHECK action=ok checks=<n>` 或 `WIRING_CHECK action=fail code=<code> detail=<detail>`；`--json` 输出单个 JSON 对象（含 `action`/`code`/`checks[]`/`rendered`）；全部纯 ASCII。
- **R4 文档改法**：`docs/AGENT-RELAY.md` **只在 §10.9 末尾追加一段**（重装后复核命令 + 退出码语义），其余章节不动；`docs/RELAY-ADAPTATION.md` **append-only 新增 §13**（首验口径 + guard 用法 + 本链零豁免），§3/§4/§5/§9 一字未改。
- **形态校验口径**：按空白切词后，`--` 之前必须是 `node` + 路径尾 `tools/relay-supervisor.cjs`；`--` 之后逐元素等于 8 元组 `-Runtime cc-haha -PromptFile <repo>/docs/relay/next-relay-prompt.txt -WorkspaceDir <repo> -Execute -AdoptLock`（`{REPO}` 归一后比较，容忍 `\`/`/` 写法差异，不容忍语义变化）。

## 6. 写集登记（append-only，本链零豁免）

| 环 | 允许写入（逐条） |
|---|---|
| 1 | `docs/relay/stage-1-inventory.md` · `docs/relay/stage-1-c36-inventory.md`（归档副本）· `docs/relay/c37-stage1-append.json` · `docs/relay/c37-stage1-done.json` · `docs/relay/next-relay-prompt.txt` |
| 2 | **新增** `tools/relay-wiring-check.cjs` · **只增断言** `tools/relay-capture-encoding-selftest.ps1` / `.cjs` · **§10.9 末尾追加** `docs/AGENT-RELAY.md` · **append-only §13** `docs/RELAY-ADAPTATION.md` · `docs/relay/stage-2-inventory.md` · `docs/relay/stage-2-c36-inventory.md` · `docs/relay/c37-stage2-append.json` · `docs/relay/c37-stage2-done.json` · `docs/relay/next-relay-prompt.txt` |
| 3 | `docs/relay/stage-3-inventory.md` · `docs/relay/stage-3-c36-inventory.md` · `docs/relay/c37-stage3-append.json` · `docs/relay/c37-stage3-done.json` · `docs/relay/next-relay-prompt.txt` · 临时产物只在 `C:/Temp/` |
| 4 | `docs/relay/stage-4-inventory.md` · `docs/relay/stage-4-c36-inventory.md` · `docs/relay/c37-stage4-append.json` · `docs/relay/c37-stage4-done.json` · `docs/relay/next-relay-prompt.txt` · `README.md`（§5.186 + §8 + 目录行 180→181）· `task.md`（第一百八十一阶段） |

不改：`docs/relay/relay-runtime.json`（只验证）· `docs/relay/*.ps1` 一个字节 · `tools/relay-supervisor.cjs` · `tools/relay-lock-recover.cjs` · `AGENTS.md` · `CLAUDE.md` · `docs/relay/ACTIVATION-PROMPT.txt` · 产品码 · 门禁阈值与白名单 · 零新增依赖 · MCP 恒 27。
5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交也不删**。

## 7. 门禁基线（沿用 C36，环 3 复跑）

`ps-decode 35/0` · `capture .ps1 208/0` · `capture .cjs 183/0` · `fixture-guard 52/0` · `run-gui-suites-selftest 161/1（CIM 环境性假红，如实标注，不改门禁）` · `regress-diff-selftest 185/0` · `relay-chain-guard --selftest 46/46` · `typecheck` / `build` RC0 · MCP 27 · 9223 listeners 0。
全量 L1 基线仍是 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，本链**不跑**，**不得**宣称无回归。

## 8. 本环未做 / 未验证（诚实清单）

- 未证明默认无超时的**行为**（需真实环 >600s，留环 2/3）。
- 未跑任何门禁复跑（留环 3）；未跑 typecheck / build；未重数 MCP（留环 3）。
- 未做 git 写（commit/push/tag 均为人工验收点）。
- 未起第二条链、未碰 9223、未动 8898 夹具。
- 未新增工具、未改任何既有断言。

## 9. 移交环 2 的实施 brief（照 §5 执行）

1. 新增 `tools/relay-wiring-check.cjs`：零新增依赖、纯 ASCII、无 BOM、`CR=0`、无网络、无 spawn、无写盘；实现 §5 R1–R3 与形态校验；`require` supervisor 时用其导出（`buildDriverOptions` / `decide` / `buildDecisionLine`），断言无超时不变量。
2. `tools/relay-capture-encoding-selftest.cjs` 只增一组（建议 `E13`）：正例 / 裸驱动 descriptor / `--` 后参数缺失或多余 / prompt 不匹配 / `buildDriverOptions` 不变量 / `--json` 形状；**不删改既有断言**。
3. `tools/relay-capture-encoding-selftest.ps1` 只增一组：用 `C:\Temp` 副本跑 CLI 正反例（裸驱动 ⇒ `spawn_command_not_supervisor`；prompt 不符 ⇒ `prompt_command_missing`/`render_mismatch`；supervisor 副本注入 `600000` ⇒ `supervisor_timeout_regression`；真实仓 ⇒ `ok`）；**PS 捕获点普查基线恒为 8**，不新增捕获点。
4. `docs/AGENT-RELAY.md` 仅 §10.9 末尾追加；`docs/RELAY-ADAPTATION.md` append-only 新增 §13。
5. 不动：descriptor / supervisor / lock-recover / `docs/relay/*.ps1` / 家规 / 产品码 / 门禁阈值；MCP 恒 27。

## 10. QUOTA RULING（逐字，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

---

产物落盘墙钟：2026-12-06T20:0x+08:00（见本文件 mtime）。C36 同名原产物已复制为 `docs/relay/stage-1-c36-inventory.md`（copy 在覆盖之前），两份当时 sha256 均为 `44B818A509B095A2B9928E718E11C60594AAB92BD2406AC5F4DE0D9A9C156438` / 24170 B。
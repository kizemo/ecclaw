# C35 · 环 1 取证与口径裁定（零产品码改动）

> 链 `relay-chain-20261206-151306` · 环 1 / 4 · 计划 `docs/plan-relay-next31.md` · tag `[1206-1513]`
> 本环零产品码、零工具码、零驱动码、零锁脚本改动、零 git 写、零起链、零真锁竞争。
> 唯一改动面：`docs/relay/stage-1-inventory.md`（本文件）、`docs/relay/stage-1-c34-inventory.md`（归档副本）、
> `docs/relay/c35-stage1-append.json`、`docs/relay/c35-stage1-done.json`、`docs/relay/next-relay-prompt.txt`。
> 本环的唯一设计决策 = §2（supervisor 契约裁定）；环 2 照此实现，**不得另立口径**。

---

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=1` · `max_stages=4` · `stages=0` · `sessions=0` · `next_session_id=73e3f97a-596d-44f4-afcb-5b1b6ab8d528` |
| 台账 sha256 | `9F66946810B424130AECF5911425C65418DB393BF2243ED748CA09E0C3606082`（台账 patch 前基线） |
| 链锁 | `LOCK_STATE state=LIVE holder=73e3f97a-596d-44f4-afcb-5b1b6ab8d528 prev_holder=start-relay:1350912 stage=1 ttl_s=1800`（本环持有）；本环已 `-Action renew` 一次 ⇒ `LOCK_RENEWED … ttl_source=recorded` |
| git HEAD | `a64ab547ddb642d439216d9de081f5347db95d7f`（= 计划文基线；`origin/main` 仍 `d93eb37`，**未 push**，属人工验收点） |
| `tools/ps-decode-selftest.cjs` | **35 PASS / 0 FAIL**（本环实跑，输出 `C:/Temp/c35-s1-psdecode.txt`） |
| `tools/relay-capture-encoding-selftest.ps1` | **158 PASS / 0 FAIL**（本环实跑，输出 `C:/Temp/c35-s1-capture-ps1.txt`） |
| `tools/relay-capture-encoding-selftest.cjs` | **95 PASS / 0 FAIL**（本环实跑，输出 `C:/Temp/c35-s1-capture-cjs.txt`） |
| 驱动 `docs/relay/relay-spawn.ps1` | sha256 `EBA96A80882B23F5703A2D8DD339BD3A3781E4225DFBD6487F31B21225523507`（41231 B，本环**只读**） |
| 锁脚本 `docs/relay/relay-lock.ps1` | sha256 `E6720164D93E2027E96A6441466547F330986D8D9C7E815F51F0EC0318EE77F4`（本环**只读**） |
| 消费方 `tools/relay-lock-recover.cjs` | sha256 `AB62BBB7…`（18210 B / 512 行，本环**只读**，C35 全链**一字节不改**） |
| 自测 `.ps1` / `.cjs` | sha256 `D1DADDD4…` / `BFD27D40…`（本环只读；环 2 起才允许**只增断言**） |
| 写集守卫（本环自查） | `node tools/relay-chain-guard.cjs writeset --ledger=docs/relay.json --stage=1 --mode=cumulative` ⇒ **`WRITESET_OK mode=cumulative stage=1 checked=4 exempt=7 ignored=0`**（exempt = 台账 + 计划文 + 5 个链前遗留 untracked） |

**C34 同名产物归档（先复制后覆盖，本环已做）**

| 文件 | sha256 | `git hash-object` |
|---|---|---|
| `docs/relay/stage-1-inventory.md`（覆盖前 = C34 版） | `5DF5F0C5D160D5659B7FBEEE0067E722A266F8FD49D860318B47D0413118FB1F` | `95ce468490026b9727360663289989624c310088` |
| `docs/relay/stage-1-c34-inventory.md`（归档副本） | `5DF5F0C5D160D5659B7FBEEE0067E722A266F8FD49D860318B47D0413118FB1F` | `95ce468490026b9727360663289989624c310088` |

⇒ 两份**逐字节相同**；**复制不删原件**（原件已被本文件按「先复制后覆盖」规则覆盖，C34 内容完整保留在归档副本里）。

**归档规则（逐环沿用，计划文 §2 环 4 那句的顺序修正）**：C34 的 `stage-1/2/3/4-inventory.md` 是四个**同名**文件，C35 逐环覆盖同名文件 ⇒
**每一环必须在覆盖自己的同名产物之前，先复制成 `stage-<n>-c34-inventory.md`**（环 1 已做 ⇒ 环 2/3/4 各自在**本环开工第一步**复制 `stage-2/3/4-c34-inventory.md`）。
计划文把这条写在环 4 是**顺序错位**（到环 4 时 C34 的 2/3/4 号产物已被 C35 覆盖），**以本条裁定为准**，与计划文不冲突（写集条款 `docs/relay/stage-*-c34-inventory.md` 不变）。

---

## 1. 「零运行时调用方」复核（本环**独立复现**，不沿用 C34 结论）

全仓 `relay-lock-recover` 命中**逐条归类**（本环亲跑 grep）：

| 位置 | 类别 | 是否**运行时**消费驱动输出 |
|---|---|---|
| `tools/relay-lock-recover.cjs`（512 行 / 18210 B） | **消费方本体**（C34 唯一新文件） | — |
| `tools/relay-capture-encoding-selftest.ps1:709`（`$kTool = Join-Path $repoRoot 'tools\relay-lock-recover.cjs'`） | **调用方 = 自测断言**（只读源码 + 只喂自造夹具） | **否** |
| `tools/relay-capture-encoding-selftest.cjs:437`（`path.join(__dirname, 'relay-lock-recover.cjs')`） | **调用方 = 自测断言** | **否** |
| `docs/relay/relay-spawn.ps1` · `relay-watch.ps1` · `relay-lock.ps1` · `relay-ledger.ps1` · `start-relay.ps1` · `tools/relay-chain-guard.cjs` | **零命中**（grep exit=1） | **否** |
| `docs/relay.json`（goal / next_stage_target）· `docs/relay/next-relay-prompt.txt` · `docs/relay/c3*-stage*.json` · `docs/relay/ledger-moved-*.json` | 台账留证 / 生成物副本 | **否** |
| `README.md` · `task.md` · `docs/plan-relay-next30.md` · `docs/plan-relay-next31.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/stage-*-inventory.md` | 散文 / 历史计划 / 归档产物 | **否** |

⇒ **运行时调用方 = 零**，与计划文 §0 事实 1 **一致** ⇒ **不写 `blocked`**，按计划文继续。

**驱动侧触发面复核（供环 2/3 用，本环逐字核对源码）**

| 行 | 行为 | 对 supervisor 的含义 |
|---|---|---|
| `:666` | 打印**自由文本**行 `SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=…` | 首 token = `SPAWN_HINT` ⇒ **不匹配** `^SPAWN_HINT_V[0-9]+$` ⇒ 不算提示行 |
| `:667` | 打印**机器可读**行 `SPAWN_HINT_V1 reason=… holder= action=… hint_argv=relay-lock.ps1\|-Action\|acquire\|-SessionId\|<target-id>\|-Stage\|<n>\|-Title\|<title>` | **唯一**提示行候选 |
| `:593` | 打印 `SPAWN_SESSION_ID id=<id> source=<src>`（在提示行**之前**，故 stdout 里必有） | supervisor 的 session-id 二级来源 |
| `:659-687` | holder 为空 ⇒ 仍以**无 `-SessionId`** 调 `relay-lock.ps1 -Action prespawn` ⇒ 锁脚本 `missing_session` / exit 6 ⇒ 打印 `FAIL reason=lock_prespawn_failed exit=6` ⇒ **exit 3** | 驱动的失败退出码 = **3** |
| 失败路径 | **不写** `docs/relay/relay-spawn-output/<sid>.txt`（该落盘只在成功路径末尾） | 提示**只在 stdout** ⇒ supervisor **必须自己捕获 stdout**，不能靠落盘文件 |

⇒ 驱动退出码契约 0/2/3/4 **不变**；C29 铁律（驱动不编造身份、不自行 acquire）**不变**。

---

## 2. supervisor 契约裁定（本环唯一设计决策 · 环 2 照此实现）

### 2.1 定位与命名

- **文件**：`tools/relay-supervisor.cjs`（本链**唯一新文件**）。
- **角色**：起环侧**透明代理**。默认行为 = **透传**；只在**唯一**一条路径上动作（见 §2.4）。
- **不做什么**：不编造身份、不改驱动、不改消费方、不改锁脚本、不写台账、不写工作树、不联网、不起会话。

### 2.2 CLI 接口（参数表）

```
node tools/relay-supervisor.cjs [--spawn-script <abs>] [--session-id <id>] [--stage <n>]
                                 [--title <t>] [--lock-script <abs>] [--ledger <abs>]
                                 [--dry-run] -- <传给 relay-spawn.ps1 的参数…>
```

| 参数 | 必填 | 缺省 | 说明 |
|---|---|---|---|
| `--spawn-script <abs>` | 否 | `<repo>\docs\relay\relay-spawn.ps1` | **必须绝对路径 + 存在 + 是文件**；否则 **拒绝且不 spawn 任何东西** |
| `--session-id <id>` | 否 | 见 §2.6 三级优先 | 非空 |
| `--stage <n>` | 否 | 台账 `current_stage` | 非负整数；非法 ⇒ 拒绝 |
| `--title <t>` | 否 | 见 §2.6 | **非空 + 无空白 + 无 `<`/`>`** |
| `--lock-script <abs>` | 否 | `<repo>\docs\relay\relay-lock.ps1` | **必须绝对路径 + 存在 + 是文件 + basename `relay-lock.ps1`**；否则拒绝 |
| `--ledger <abs>` | 否 | `<repo>\docs\relay.json` | **只读**（仅取 `next_session_id` / `current_stage`） |
| `--dry-run` | 否 | 关 | 消费方也走 dry-run ⇒ **不得**重跑（§2.5） |
| `--` 之后 | — | — | **原样**转交驱动的参数（逐个拼进 argv，**不解析、不改写**） |

- **用法错误**（缺 `--`、未知参数、两个输入源…）⇒ supervisor **退出码 2**，不 spawn 任何东西。
- **supervisor 没有 `--driver-output`**：它自己捕获驱动 stdout。

### 2.3 输入 / 输出契约

| 项 | 契约 |
|---|---|
| 驱动 stdout | **按字节捕获**（Buffer），经仓内 `tools/lib/ps-decode.cjs` 的 `decodePsOutput` 解码（utf8-first + GBK 回退）⇒ **不得** `encoding:'utf8'` 硬解 |
| 驱动 stderr | 同样按字节捕获 + 同一解码层；**转发到 supervisor 的 stderr**（不污染 stdout） |
| 消费方 stdin | **整份**驱动 stdout（第一次运行的解码文本，UTF-8 字节）喂给 `tools/relay-lock-recover.cjs --stdin` |
| 消费方 stdout | **一行 JSON**（键 `ok/reason/action/acquired/exit/session_id/stage/detail`）；**被 supervisor 捕获解析，不转发到 supervisor 的 stdout** |
| supervisor stdout | **只承载被转发的那一次驱动 stdout 原样文本**（不掺任何 supervisor 自己的字） |
| supervisor stderr | **一行**机器可读结论 `SUPERVISOR_DECISION action=<passthrough\|recovered\|refused> reason=<code> exit=<n> reruns=<0\|1> consumer_acquired=<true\|false> consumer_exit=<n>`，随后（若有）驱动 stderr 原样 |
| supervisor 退出码 | = **被转发那一次**驱动运行的退出码（透传/拒绝 = 第一次驱动退出码；恢复 = 第二次驱动退出码）；**驱动没跑起来**（用法错误 / 路径非法）= `2` |

**裁定 A（决策行走 stderr）**：为了「默认透传 ⇒ stdout **字节保真**」这条判据可机检，supervisor 自己的结论行**必须**走 stderr（stdout 只装驱动 stdout）。若结论行走 stdout，则「透传正例」只能断言成「stdout 以驱动 stdout 结尾」，判据变软。⇒ **结论行 = stderr**。

### 2.4 唯一触发条件与动作（三者**同时**成立才动作）

| # | 条件 | 判据（supervisor 侧） |
|---|---|---|
| C1 | 驱动退出码 **== 3** | 第一次驱动运行退出码逐位等于 3 |
| C2 | 驱动 stdout 中**恰好一行**提示行 | 行首 token 匹配 `^SPAWN_HINT_V[0-9]+$`（**与消费方 R6 逐字同一判据**）的候选行**恰好 1** 条；0 条 ⇒ 不动作；≥2 条 ⇒ **拒绝**（不动作） |
| C3 | 消费方**校验通过**且 `acquired == true` | 消费方退出码 0 **且** 其 stdout 的 JSON `acquired === true` |

⇒ **动作**：用**同一参数**（同一 spawn-script、同一 `--` 后参数、同一 argv 顺序）**重跑驱动恰好一次**（硬上限 1 次，**禁止循环 / 禁止二次重跑**），并**透传第二次**的 stdout 与退出码。

**裁定 B（提示行计数用版本泛化前缀）**：计划文写「恰好一行以 `SPAWN_HINT_V1` 开头」，而消费方 R6 的实现是「首 token 匹配 `^SPAWN_HINT_V[0-9]+$` 的行恰好 1 条」。为**不出现第二套口径**，supervisor 的计数**采用消费方 R6 的同一判据**（版本泛化）；**V1 内容规则（R1–R8）仍然只由消费方一份实现**，supervisor **不复制**任何内容解析逻辑。两种写法在驱动只产出 V1 行时**结论完全一致**（都 fail-closed 到「不重跑」），差别只在「V2 行出现时是否先 spawn 消费方」—— 泛化写法会 spawn 一次并由消费方以 `bad_prefix` 拒绝（同样不重跑、不 acquire）。**以泛化写法为准**。

### 2.5 fail-closed 判定表（任一不成立 ⇒ **不重跑、不 acquire、原样透传 + 打印结论行**）

| # | 不成立情形 | `action` | `reason` | 退出码 |
|---|---|---|---|---|
| F1 | 驱动退出码 ≠ 3 | `passthrough` | `driver_exit_not_3` | 驱动退出码（原样） |
| F2 | 提示行 **0** 条 | `passthrough` | `no_hint_line` | 驱动退出码（原样） |
| F3 | 提示行 **≥2** 条 | `refused` | `multiple_hint_lines` | 驱动退出码（原样） |
| F4 | 消费方退出码 ≠ 0 | `refused` | `consumer_rejected` | 驱动退出码（原样，= 3） |
| F5 | 消费方 stdout **不可解析** / 非 JSON | `refused` | `consumer_output_unparsable` | 驱动退出码（原样） |
| F6 | 消费方 JSON `acquired` 不为 `true` | `refused` | `consumer_not_acquired` | 驱动退出码（原样） |
| F7 | `--dry-run` ⇒ 消费方 `acquired=false`（`detail=dry_run`） | `refused` | `consumer_dry_run_no_rerun` | 驱动退出码（原样） |
| F8 | session-id 三级来源全部落空 | `refused` | `session_id_missing` | 驱动退出码（原样） |
| F9 | 驱动 stdout 里 `SPAWN_SESSION_ID` **≥2 条且取值不一致** | `refused` | `session_id_ambiguous` | 驱动退出码（原样） |
| F10 | `--stage` 非法（缺省取台账 `current_stage` 时也不是非负整数） | `refused` | `stage_invalid` | 驱动退出码（原样） |
| F11 | `--title` 非法（空 / 含空白 / 含 `<`/`>`） | `refused` | `title_invalid` | 驱动退出码（原样） |
| F12 | `--spawn-script` / `--lock-script` 非绝对路径、不存在、不是文件、basename 不对 | `refused` | `spawn_script_invalid` / `lock_script_invalid` | **2**（驱动没跑） |
| F13 | 参数用法错误（未知参数、缺 `--`） | `refused` | `usage_error` | **2**（驱动没跑） |

⇒ **只有 F1–F13 全部不成立（即 C1∧C2∧C3 成立）才会重跑**；重跑**恰好 1 次**，无第二次机会。

### 2.6 参数来源优先级（**不得**从提示文本取值）

| 参数 | 优先级 | 说明 |
|---|---|---|
| `session-id` | ① 显式 `--session-id` ② 驱动 stdout 的 `SPAWN_SESSION_ID id=<id>`（**首 token 逐字等于 `SPAWN_SESSION_ID`** 的行，取 `id=` 的值；0 条 ⇒ 回落 ③；≥2 条且不一致 ⇒ F9） ③ 台账 `next_session_id`（**只读**） | supervisor **总是**把解析出的 id **显式**传给消费方（`--session-id`），不依赖消费方自己的台账回落 |
| `stage` | ① 显式 `--stage` ② 台账 `current_stage`（**只读**） | 消费方的 `--stage` 是**必填**，故 supervisor 必须解析出并显式传 |
| `title` | ① 显式 `--title` ② **缺省形态 `relay-supervisor-stage-<n>`**（`<n>` = 已解析的 stage） | **裁定 C（title 缺省形态）**：台账 `stage_titles` 原文**含空白**（且含中文）⇒ 必被消费方 `title_missing` 拒；故**不得**用台账原文。缺省形态取 `relay-supervisor-stage-<n>`：非空、**无空白**、无 `<`/`>`、可追溯到阶段号 |

### 2.7 执行边界（**无命令注入面**）

1. supervisor **只 spawn 两个固定程序**：
   - `pwsh`（**运行时解析**的可执行名）· argv = `['-NoProfile','-ExecutionPolicy','Bypass','-File', <spawn-script>, ...<`--` 之后的参数>]`；
   - `node`（用 `process.execPath`）· argv = `[<repo>\tools\relay-lock-recover.cjs, '--stdin', '--session-id', <id>, '--stage', <n>, '--title', <t>, '--lock-script', <abs>]`，stdin = 整份驱动 stdout。
2. **参数逐个拼装成 argv 数组，`shell: false`，无 shell、无字符串拼接命令**。
3. **绝不执行提示文本里的任何字符串**：提示行的 `hint_argv` **只**被消费方按形状/占位符规则校验；supervisor **不**用它拼任何命令，acquire 的实参全部来自 supervisor 自己解析出的值。
4. **PS 可执行名必须运行时解析**（照抄消费方 `resolvePsExe` 的做法：`ECCLAW_PS_SH` → `pwsh.exe` → `pwsh`，逐个探活）。**理由（硬约束）**：`tools/ps-decode-selftest.cjs` ⑹ 组做**静态普查**，规则是「`execFileSync/spawnSync/execSync/execFile/spawn` 的**首参是字符串字面量** `powershell|powershell.exe|pwsh|pwsh.exe`」，**基线恒为 8**，且命中文件必须在登记名单 `['fixture-guard.cjs','lib/launch-sandbox-instance.cjs','run-gui-suites.cjs','relay-capture-encoding-selftest.cjs']` 内。若 supervisor 写字面量 ⇒ 普查变 9 ⇒ 必须改既有断言（= 放宽/改语义）⇒ **本链禁止**。⇒ supervisor **贡献 0 个字面量 PS 捕获点**，⑹ 组基线仍 8。
5. **零新增依赖**：只用 node 内置 + 仓内 `tools/lib/ps-decode.cjs`。
6. **不写**工作树、**不写**台账、**不写**真仓链锁（除非操作员显式给 `--lock-script` 指向它 —— 默认指向仓内锁脚本即真仓锁，**环 3 的假仓实证必须把 `--lock-script` 指向假仓副本**，真仓链锁全程只读）。
7. 文件编码：**纯 ASCII、无 BOM、CR=0**（仓内既有 tools 惯例）。
8. **不联网、不起会话、不 kill 任何进程**。

### 2.8 与既有消费方的对接要点（消费方**零改动**）

- 消费方 CLI：`( --driver-output <file> | --stdin ) [--session-id] [--stage] [--title] [--lock-script] [--ledger] [--dry-run]`；两个输入源**互斥**；退出码 `0` 成功 / `2` 用法错 / `3` 拒绝 / `4` acquire 失败；stdout **一行 JSON**。
- **占位符是合法值**（关键）：驱动的提示行里 `hint_argv` 的三个值位**就是**规范占位符 `<target-id>` / `<n>` / `<title>`；消费方 `PLACEHOLDER_BY_INDEX = {4:'<target-id>', 6:'<n>', 8:'<title>'}`，命中占位符 ⇒ **放行**（不比对实参）；若某值位是**别的**占位符形状 ⇒ `placeholder_not_substituted`；若是**实参** ⇒ 必须与消费方解析值**逐字相等**，否则 `argv_value_mismatch`。
  ⇒ **推论**：supervisor 可以把驱动的**原始 stdout 整份**喂给消费方，**不需要**替换占位符；acquire 的实参由 supervisor 自己的 `--session-id/--stage/--title` 决定。
- 消费方对 stage 的要求：非负整数（`/^\d+$/`）；对 title：非空 + 无空白 + 无 `<`/`>`；对 lock-script：绝对路径 + 存在 + 是文件 + basename `relay-lock.ps1`。
- 消费方的 `resolveSessionId`：显式 `--session-id` 优先于台账 `next_session_id` ⇒ supervisor 显式传 ⇒ 行为确定。

### 2.9 输出契约小结

- supervisor **恰好打印一行**结论到 stderr：`SUPERVISOR_DECISION action=<...> reason=<...> exit=<n> reruns=<0|1> consumer_acquired=<true|false> consumer_exit=<n>`（全部 `key=value`、无空白）。
- stdout = 被转发那一次驱动的 stdout **原样**；stderr = 结论行 + 驱动 stderr 原样。
- 退出码见 §2.3。

---

## 3. 写集登记（逐环列全 · 本链**无豁免**）

`tools/relay-chain-guard.cjs writeset` 的匹配口径：条目为**仓库相对 POSIX 路径**；`dir/` 前缀匹配子树，`dir/**` 同义，精确路径逐字匹配；**未跟踪文件也算越界**。
⇒ 本链**逐环** append 自己的写集（与 C34 同做法），环 1 只登记环 1 的面：

**环 1（本环）**

- `docs/relay/stage-1-inventory.md`
- `docs/relay/stage-1-c34-inventory.md`
- `docs/relay/c35-stage1-append.json`
- `docs/relay/c35-stage1-done.json`
- `docs/relay/next-relay-prompt.txt`

**环 2（实施）**

- `tools/relay-supervisor.cjs`
- `tools/relay-capture-encoding-selftest.ps1`
- `tools/relay-capture-encoding-selftest.cjs`
- `docs/AGENT-RELAY.md`
- `docs/RELAY-ADAPTATION.md`（**append-only 新增一节**）
- `docs/relay/stage-2-inventory.md`
- `docs/relay/stage-2-c34-inventory.md`
- `docs/relay/c35-stage2-append.json`
- `docs/relay/c35-stage2-done.json`
- `docs/relay/next-relay-prompt.txt`

**环 3（实测对拍 + 门禁）**

- `docs/relay/stage-3-inventory.md`
- `docs/relay/stage-3-c34-inventory.md`
- `docs/relay/c35-stage3-append.json`
- `docs/relay/c35-stage3-done.json`
- `docs/relay/next-relay-prompt.txt`
- （假仓产物**只落 `C:/Temp/`**，不进写集）

**环 4（收尾交接）**

- `docs/relay/stage-4-inventory.md`
- `docs/relay/stage-4-c34-inventory.md`
- `docs/relay/c35-stage4-append.json`
- `docs/relay/c35-stage4-done.json`
- `docs/relay/next-relay-prompt.txt`
- `README.md`（目录行 + 新 `## 5.184` + §8）
- `task.md`（第一百七十九阶段）

**台账写**只经 `docs/relay/relay-ledger.ps1 -Action commit -Patch <file> -ExpectSha256 <sha>`（台账本身与 `plan_doc` 由守卫**自动豁免**）。

**本链无写集豁免**：不碰 `docs/relay/*.ps1`（`docs/RELAY-ADAPTATION.md` §3 禁止触碰清单）⇒ 不需要 §10 式豁免、不需要用户书面授权（C33 那一道授权**不适用于本链**）。

**链前遗留 untracked（不提交也不删）**：`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` —— **不写进任何写集**，跑 `relay-chain-guard writeset` 时按 C34 惯例**显式豁免**（`--exempt`），不得为它们改既有断言。

---

## 4. 门禁与普查约束（环 3 执行，环 2 必须满足）

| 门禁 | 基线 | 备注 |
|---|---|---|
| `tools/ps-decode-selftest.cjs` | **35 / 0** | ⑹ 组普查基线 **恒 8**（见 §2.7-4） |
| `tools/relay-capture-encoding-selftest.ps1` | **158 / 0**（+新增） | 环 2 只增断言 |
| `tools/relay-capture-encoding-selftest.cjs` | **95 / 0**（+新增） | 环 2 只增断言；**不 spawn** 的纯解析级断言 |
| `tools/fixture-guard` 自测 | **52 / 0** | |
| `tools/run-gui-suites-selftest` | **162 / 0** | |
| `tools/regress-diff-selftest` | **185 / 0** | |
| `tools/relay-chain-guard.cjs --selftest` | **46 / 46** | |
| `pnpm typecheck` / `pnpm build` | RC0 | |
| MCP 工具数 | **27** | 红线 |
| 9223 listeners | **0** | 全程不碰 |
| L1 全量 | **不跑** | 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP |

**本链不加第二套门禁阈值**；新工具只进既有两份自测（是否另接其它门禁 = 改既有基线 = 人工验收点 ⇒ **不接**）。

**环 2 的硬约束（新增断言时必须守住）**

1. `.ps1` 自测**不得**跑 `.cjs` 自测（否则 `.cjs` 里的 spawn 会被 `.ps1` 拉起 ⇒ 递归）。
2. `.ps1` 自测若要 spawn supervisor，**不得**在 `tools/**` 产生**字面量** PS 捕获点（否则 ⑹ 组 8 → 9）。
3. 新断言**只增不放宽**：既有 158 / 95 断言**一条不改语义**；新增组用**新组号**（`.ps1` 现到 `L2`，`.cjs` 现到 `E10` 段 ⇒ 新组号在既有最大值之后接续，环 2 自定并记录）。
4. `.cjs` 侧新增断言**不 spawn**（与既有 `.cjs` 口径一致）；需要真 spawn 的正负例放 `.ps1` 侧。
5. 两路输入一致断言：`--stdin` 与 `--driver-output` 喂**同一份** stdout ⇒ 结论**逐字相同**（消费方既有能力，supervisor 侧只复用）。

---

## 5. 环 2 实施交底（照此做，**不得另立口径**）

1. **先复制归档**：把 `docs/relay/stage-2-inventory.md`（C34 版）复制为 `docs/relay/stage-2-c34-inventory.md`（sha256 + `git hash-object` 双核，**复制不删原件**），**然后**才覆盖写 C35 的环 2 产物。
2. **新文件** `tools/relay-supervisor.cjs`：按 §2 实现。骨架顺序建议：
   `解析 argv` → `校验 spawn/lock 路径（绝对 + 存在 + 是文件 + basename）` → `解析 stage/title/session-id` → `spawn 驱动 #1（字节捕获 + ps-decode）` → `判 F1/F2/F3` → `spawn 消费方（--stdin，整份 stdout）` → `判 F4–F11` → `（条件满足）spawn 驱动 #2（同参数）` → `输出：stderr 结论行 + stdout 转发 + 退出码`。
3. **PS 可执行名运行时解析**（§2.7-4），**不要**写 `spawnSync('pwsh', …)`。
4. **stdout / stderr 分流**（裁定 A）：stdout 只装驱动 stdout；结论行走 stderr。
5. **自测只增断言**：`.ps1` 侧加「透传正例 / 恢复正例 / 拒绝负例（0 行、2 行、消费方拒绝）/ 两路输入一致」；`.cjs` 侧加同口径的**纯解析级**断言（不 spawn）。**不放宽**任何既有断言，**不新建**重叠套件。
6. **协议接线**：`docs/AGENT-RELAY.md` 的 `cc-haha` 起环方式行（`:375` 附近）改为**经 supervisor 起环**（**保留原命令原文**以便对照）；`docs/RELAY-ADAPTATION.md` **append-only 追加一节**（沿用 §10 范式）记录「supervisor 为标准起环包装」+「§3 禁止触碰清单未变、本链无豁免」；**§3/§4/§5/§9 一字不改**。
7. **零改动**：`docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-watch.ps1` / `relay-ledger.ps1` / `start-relay.ps1` / `docs/relay/ACTIVATION-PROMPT.txt` / `tools/relay-lock-recover.cjs` / 产品码 —— **各一个字节都不改**。
8. **收尾**：环 2 产物 `docs/relay/stage-2-inventory.md` + 台账两笔 patch（`c35-stage2-append.json` / `c35-stage2-done.json`）+ 起环 3。

**台账两笔 patch 的格式铁律（C34 踩坑）**

- patch 文件是**纯 JSON**，且**字符串值内不得出现裸双引号**（否则 `relay-ledger.ps1` exit 5 `patch_unparsable`）—— 需要引号时用 `『』` 或转义外的替代写法。
- 第一笔：`{"append_stage": {"id":"2","title":"…","session_id":"<本环 id>","artifact":"docs/relay/stage-2-inventory.md","write_set":[…],"acceptance":"…"}}`（`append_stage` 只接受 `status=pending`）。
- 第二笔：`{"stage_done": 2, "bump_current_stage": true, "next_session_id": "<新环 id>"}`（`bump_current_stage` 必须是 JSON **布尔**；`stage_done` 会自动登记本环会话 id）。
- 提交：`relay-ledger.ps1 -Action status` 取 sha256 → `-Action commit -Patch <file> -DryRun` 验 → `-Action commit -Patch <file> -ExpectSha256 <sha>` 真写。

---

## 6. 诚实清单（本环**未做**的事）

- **未跑**全量 L1（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）。
- **未跑** `pnpm typecheck` / `pnpm build`（属环 3 门禁）；**未**重数 MCP 工具数（环 3）。
- **未**改任何代码：零产品码、零工具码、零驱动码、零锁脚本、零台账脚本、零起环器；`tools/relay-lock-recover.cjs` **一字节未改**。
- **未**做 git 写（无 add / commit / push）；**未**起第二条链；**未**碰真仓链锁（只 `-Action renew` 续本环自己的心跳）；9223 **全程不碰**。
- **未**产生假仓夹具（属环 3）；本环只落了 3 份只读输出到 `C:/Temp/c35-s1-*.txt`（**不删**）。
- **已**跑写集守卫自查（`writeset --stage=1 --mode=cumulative` ⇒ `WRITESET_OK checked=4 exempt=7`），但**未**跑 `relay-chain-guard --selftest`（属环 3 门禁）。
- **未**验证 supervisor 的任何运行时行为（工具尚未存在）—— §2 是**纸面裁定**，环 3 的假仓端到端才是它的**实证**；若实证与 §2 冲突，**以实测为准并如实回写**，不得回头改既有断言来迁就。

---

## 7. 交接段（环 1 → 环 2）

**本环状态**：stage 1 完成 ⇒ 台账 `append_stage`（id=1）+ `stage_done`（`bump_current_stage=true`）+ `next_session_id` = 环 2 的会话 id（**由起环驱动返回后回填**）。

**环 2 身份**：`RELAY_LINK=relay-02of04` · `RELAY_ARTIFACT=docs/relay/stage-2-inventory.md` · `RELAY_STAGE=2` · 链 `relay-chain-20261206-151306` · tag `[1206-1513]`。

**环 2 开工第一步（照抄）**

1. 读 `docs/relay.json` ⇒ 确认 `status=running` · `current_stage=2` · `1<=max_stages`；不符 ⇒ 不接力，正常收尾并如实汇报。
2. `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action status` ⇒ 确认锁 holder = 环 2 会话 id；`-Action renew` 续心跳。
3. **先复制归档**：`docs/relay/stage-2-inventory.md` → `docs/relay/stage-2-c34-inventory.md`（双核 sha256 + `git hash-object`；**不删原件**）。
4. 读本文件 **§2（supervisor 契约裁定）** + **§3（环 2 写集）** + **§4（硬约束）** + **§5（实施交底）**。
5. 按 §5 实施；**不得**改 `tools/relay-lock-recover.cjs`、**不得**碰 `docs/relay/*.ps1`、**不得**写字面量 PS 捕获点、**不得**放宽既有断言。

**环 2 → 环 3 交接**：台账两笔 patch（`c35-stage2-append.json` / `c35-stage2-done.json`）+ 起环 3 + 把本节「额度裁决四行」**逐字**带到环 3 的 hand-off。

**额度裁决四行（逐字随 hand-off 传递）**

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

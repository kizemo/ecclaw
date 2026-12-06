# C34 · 环 1 取证与口径裁定（零产品码改动）

> 链 `relay-chain-20261206-133009` · 环 1 / 4 · 计划 `docs/plan-relay-next30.md` · tag `[1206-1330]`
> 本环零产品码、零工具码、零驱动码、零锁脚本改动、零 git 写、零起链、零真锁竞争。
> 唯一改动面：`docs/relay/stage-1-inventory.md`（本文件）、`docs/relay/stage-1-c33-inventory.md`（归档副本）、
> `docs/relay/c34-stage1-append.json`、`docs/relay/c34-stage1-done.json`、两份台账 patch。
> C33 同名产物已**先复制**为 `docs/relay/stage-1-c33-inventory.md`（复制不删原件；两份 sha256 均 =
> `1F347B4DF886BFC054592C88ED8BEAB5F57BD6A53287B03A44264DDC5E3E224F`，`git hash-object` =
> `ea92f3815c7b8a1115c94a8e1bde1af14c83a9d0`）。

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=1` · `max_stages=4` · `stages=0` · `next_session_id=35b9accc-1339-4e8d-a649-1cde4721dc35` |
| 链锁 | `LOCK_STATE state=LIVE holder=35b9accc-1339-4e8d-a649-1cde4721dc35 prev_holder=start-relay:1212692 stage=1 age_s=29 ttl_s=1800`（本环持有）；本环已 `-Action renew` 一次 ⇒ `LOCK_RENEWED … ttl_source=recorded` |
| `tools/relay-capture-encoding-selftest.ps1` | **109 / 0**（本环实跑，与计划基线一致） |
| `tools/relay-capture-encoding-selftest.cjs` | **73 / 0**（本环实跑，与计划基线一致） |
| 驱动 `docs/relay/relay-spawn.ps1` | sha256 `EBA96A80882B23F5703A2D8DD339BD3A3781E4225DFBD6487F31B21225523507`（本环只读，零改动） |
| 锁脚本 `docs/relay/relay-lock.ps1` | sha256 `E6720164D93E2027E96A6441466547F330986D8D9C7E815F51F0EC0318EE77F4`（本环只读，零改动） |
| 计划文档 | `docs/plan-relay-next30.md` 存在且可解析（只读） |

## 1. 零消费方复核（本环独立复现，不沿用 C33 结论）

全仓检索 `SPAWN_HINT`（首轮）与 `chain_lock_absent|hint_argv`（第二轮，glob `*.ps1,*.cjs,*.mjs,*.js,*.ts,*.txt,*.json`），命中逐条归类：

| 位置 | 类别 | 是否消费驱动运行输出 |
|---|---|---|
| `docs/relay/relay-spawn.ps1:666` | **产生点（自由文本，唯一）** | — |
| `docs/relay/relay-spawn.ps1:667` | **产生点（V1 机器可读行，唯一）** | — |
| `tools/relay-capture-encoding-selftest.ps1:305`（组 `G1`） | 断言：源码文本 `Contains('SPAWN_HINT reason=chain_lock_absent')` | **否** |
| `tools/relay-capture-encoding-selftest.ps1:577-650`（组 `I1`/`I2`） | 断言：源码里取 V1 行 + **自建解析器**正负例 | **否**（读源码，不读驱动 stdout） |
| `tools/relay-capture-encoding-selftest.ps1:652-699`（组 `J1`） | 断言：假仓真跑驱动，只**比对行文本** | **否**（只比对，不解析、不据以动作） |
| `tools/relay-capture-encoding-selftest.cjs:303-304`（组 `E8`） | 断言：源码文本包含 | **否** |
| `tools/relay-capture-encoding-selftest.cjs:345-427`（组 `E10`） | 断言：源码级 + 自建解析器正负例 | **否** |
| `docs/relay/start-relay.ps1` · `docs/relay/relay-watch.ps1` · `docs/relay/relay-ledger.ps1` · `docs/relay/relay-lock.ps1` · `tools/relay-chain-guard.cjs` | **零命中** | **否** |
| `docs/relay.json`（goal / next_stage_target）· `docs/relay/next-relay-prompt.txt` · `docs/relay/c2*-stage*.json` · `docs/relay/ledger-moved-*.json` | 散文 / 台账留证 / 生成物副本 | **否** |
| `README.md` · `task.md` · `docs/PS-ENCODING-SOP.md` · `docs/plan-relay-next2*.md` · `docs/RELAY-ADAPTATION.md` | 散文 / 历史计划 | **否** |

**结论（复核）**：`SPAWN_HINT_V1` **仍然零消费方**——全仓没有任何一行**读取驱动 stdout 里的这行并据此动作**。
⇒ 与计划文 §0 事实 2 **一致**，前置条件成立，**不触发 `blocked`**；
⇒ 且因为没有消费方，本链新增消费方**不会破坏任何既有消费方**；
⇒ C29 铁律（驱动不编造身份、不自行 acquire）**保持不变**：本链**不改驱动**，消费方是**独立新工具**。

## 2. 消费方契约裁定（本环唯一设计决策，环 2 照此实现）

### 2.1 定位与命名

- 新文件（**本链唯一新文件**）：`tools/relay-lock-recover.cjs`（零新增依赖、纯 ASCII、无 BOM、CR=0）。
- 角色：`SPAWN_HINT_V1` 的**第一个真实消费方** = **链锁缺失恢复器**。
- 它**只调用** `relay-lock.ps1`，**不改**它；**只读**台账，**绝不写**台账；**不写**工作树；**不起**会话；**不联网**。

### 2.2 CLI 接口（参数表）

```
node tools/relay-lock-recover.cjs ( --driver-output <file> | --stdin )
        [ --session-id <id> ] [ --stage <n> ] [ --title <t> ]
        [ --lock-script <abs path> ] [ --ledger <path> ] [ --dry-run ]
```

| 参数 | 必填 | 缺省 | 说明 |
|---|---|---|---|
| `--driver-output <file>` | 二选一 | — | 读驱动 stdout 落盘文件；与 `--stdin` **互斥**（都给或都不给 ⇒ 用法错误） |
| `--stdin` | 二选一 | — | 从 stdin 读驱动 stdout |
| `--session-id <id>` | 否 | 台账 `next_session_id` | 显式优先于台账；台账只读 |
| `--stage <n>` | **是** | — | 非负整数；缺省或非整数 ⇒ 拒绝 |
| `--title <t>` | **是** | — | 非空、**不得含空白符**（它是拼进 argv 的实参） |
| `--lock-script <path>` | 否 | `<repo>\docs\relay\relay-lock.ps1` | **必须是绝对路径**、必须存在、必须是文件、**basename 必须是 `relay-lock.ps1`** |
| `--ledger <path>` | 否 | `<repo>\docs\relay.json` | 只读（仅用于取 `next_session_id`） |
| `--dry-run` | 否 | 关 | 只解析 + 校验，**不执行**锁脚本 |

**台账取 id 的口径**：仅当未给 `--session-id` 时读台账 `next_session_id`；台账不存在 / 不可解析 / 该字段为空 ⇒ 拒绝（`session_id_missing`）。台账**只读**。

### 2.3 解析规则（逐字沿用 C33 裁定，**不得出现第二套宽松口径**）

工具内实现的解析器与既有两份自测里的 `parseSpawnHintV1` **同一套规则**（C33 §3.2 的 R1–R8 + 失败码）：

| 规则 | 内容 |
|---|---|
| R1 前缀 | 首 token 必须逐字等于 `SPAWN_HINT_V1`（其后以**单空格**分隔若干 `key=value`） |
| R2 键集 | 必须**恰好**含 `reason`/`holder`/`action`/`hint_argv`，各**恰好一次**，无多余键 |
| R3 键序 | 固定 `reason` → `holder` → `action` → `hint_argv`（逐位比对，**不靠位置猜**） |
| R4 值内禁空格 | 每 token 整匹配 `^[a-z_]+=[^ ]*$`（**值可为空串**，如 `holder=`） |
| R5 argv 分隔 | `hint_argv` 的值按 `|` 切分；每项**非空**且**不含空格** |
| R6 定位 | 输入中**恰好一行**以 `SPAWN_HINT_V1 ` 开头（自由文本 `SPAWN_HINT …` 行**不算**）；0 行 ⇒ `no_hint_line`，≥2 行 ⇒ `multiple_hint_lines` |
| R7 语义零增量 | 工具**不改**锁行为 / permit / 台账 / 退出码语义；驱动仍 exit 3、锁侧 `missing_session` + exit 6 原样 |
| R8 字段映射 | `reason`/`action`/`hint_argv` 与驱动打印的那行**逐字对应**，工具**不新增语义** |

解析器失败码（**继承 C33，不改名**）：`bad_prefix` · `bad_token_count` · `bad_token_shape` · `bad_key_set` · `bad_key_order` · `bad_hint_argv`。

### 2.4 fail-closed 校验表（**任一不满足 ⇒ 拒绝 + 绝不执行 + 非零退出**）

| 序 | 检查 | 失败码 |
|---|---|---|
| 1 | 输入源可读（文件存在可读 / stdin 有内容） | `input_unreadable` |
| 2 | 恰好 1 行 `SPAWN_HINT_V1 ` 前缀 | `no_hint_line` / `multiple_hint_lines` |
| 3 | C33 解析器判绿（R1–R5） | `bad_prefix` / `bad_token_count` / `bad_token_shape` / `bad_key_set` / `bad_key_order` / `bad_hint_argv` |
| 4 | `reason` === `chain_lock_absent` | `reason_not_chain_lock_absent` |
| 5 | `action` === `acquire_the_chain_lock_before_respawn` | `action_not_acquire_the_chain_lock_before_respawn` |
| 6 | `hint_argv` 的 argv 形状**逐字**符合（见 §2.5） | `argv_shape_mismatch` |
| 7 | argv 值位：占位符/实参判定 + 实参逐字相等 | `placeholder_not_substituted` / `argv_value_mismatch` |
| 8 | session id 可解析（显式 > 台账 `next_session_id`） | `session_id_missing` |
| 9 | stage 为非负整数 | `stage_invalid` |
| 10 | title 非空且不含空白符 | `title_missing` |
| 11 | lock-script：绝对路径 + 存在 + 是文件 + basename `relay-lock.ps1` | `lock_script_invalid` |
| 12 | （**执行阶段**）锁脚本 `acquire` 返回 0 | `lock_acquire_failed`（此时 `acquired=false`，工具退出码 4） |

**排序纪律**：1→11 全部**在执行之前**判完；**任一失败 ⇒ 一律不执行锁脚本**（假仓 `.relay.lock` 不得出现）。

### 2.5 argv 形状与「占位符必须全部替换为实参」的裁定（**关键**）

`hint_argv` 切分后必须**恰好 9 项**，逐位如下：

| 位 | 期望 | 说明 |
|---|---|---|
| 0 | `relay-lock.ps1` | **逐字相等**；脚本名必须是它（与 `--lock-script` 的 basename 一致） |
| 1 | `-Action` | 逐字 |
| 2 | `acquire` | 逐字（**动作必须是 acquire**，不是 release/renew/verify…） |
| 3 | `-SessionId` | 逐字 |
| 4 | 值位（id） | 见下 |
| 5 | `-Stage` | 逐字 |
| 6 | 值位（n） | 见下 |
| 7 | `-Title` | 逐字 |
| 8 | 值位（title） | 见下 |

**值位规则（三个值位各自）**：只能是两种形态之一 ——
① **对应占位符**：位 4 = `<target-id>`、位 6 = `<n>`、位 8 = `<title>`（驱动的 canonical 行就是这形态）；
② **实参**：一个**不含** `<` `>` 的非空串。

- 形态 ① ⇒ 消费方用**自己解析出的实参**替换该位（这是「占位符 → 实参」的替换动作本身）；
- 形态 ② ⇒ 该实参必须与消费方解析出的对应值**逐字相等**，否则 `argv_value_mismatch`；
- 出现**别的**占位符形态（值里含 `<` 或 `>`，但不是上表那个对应占位符）⇒ `placeholder_not_substituted`。

**裁定要点**：驱动打印的 canonical 行**本来就带占位符**，若「见到占位符就拒绝」，消费方将永远无法工作 ⇒
**「占位符必须全部替换为实参」= 替换后进入执行 argv 的值里不得残留任何 `<...>` 占位符**，而不是「提示里不许有占位符」。
执行 argv 由消费方**恒定拼装**，见 §2.6 ⇒ 该不变量由构造保证，并由断言反查（`--stage`/`--title` 自身若含 `<`/`>` 形态 ⇒ 直接拒绝）。

### 2.6 执行边界（**无命令注入面**）

- **绝不**把提示文本里的任何字符串当命令执行；**绝不** `exec` 一整串命令。
- 唯一执行形态：**参数数组**、**无 shell**：

```
<ps> -NoProfile -ExecutionPolicy Bypass -File <lock-script 绝对路径> -Action acquire -SessionId <id> -Stage <n> -Title <title>
```

  其中 `<ps>` 是**运行时解析**出来的 PowerShell 可执行名（`$env:ECCLAW_PS_SH` → `pwsh.exe` → `pwsh`），
  `<id>`/`<n>`/`<title>` 一律取自**消费方自己解析出的实参**（**绝不取自提示文本**）。
- **PS 可执行名必须运行时解析、禁止字面量** ⇒ 新工具对 `tools/ps-decode-selftest.cjs` ⑹ 组的**字面量 PS 捕获点普查基线 8 处零增量**（既有断言一字不改、基线不顶高）。
- PS 输出**字节捕获**（`encoding:'buffer'`）+ 既有解码层 `tools/lib/ps-decode.cjs` 的 `decodePsOutput`（**禁** utf8 硬解、**禁** `Buffer.toString()` 硬解）。
- `--dry-run` ⇒ 只解析 + 校验，**绝不**调锁脚本。
- 工具**零新增依赖**（只用 node 内置 + 仓内 `tools/lib/ps-decode.cjs`）；**不写**工作树、**不写**台账、**不写**真仓链锁（只经锁脚本写它指定的锁目录）。

### 2.7 输出契约（一行 JSON）+ 退出码

**stdout 只输出一行 JSON**（键序固定，诊断走 stderr）：

```json
{"ok":true,"reason":"chain_lock_absent","action":"acquire_the_chain_lock_before_respawn","acquired":true,"exit":0,"session_id":"<id>","stage":1,"detail":"acquired"}
```

| 字段 | 含义 |
|---|---|
| `ok` | 校验通过**且**（dry-run 或 acquire 成功） |
| `reason` | 解析出的 `reason` 值；解析失败时为空串 |
| `action` | 解析出的 `action` 值；解析失败时为空串 |
| `acquired` | 锁脚本**真的取到锁**才为 true（dry-run 与拒绝一律 false） |
| `exit` | 锁脚本退出码；**未执行时 `-1`** |
| `session_id` | 解析出的 session id；未解析为空串 |
| `stage` | 解析出的 stage；未解析为 `-1` |
| `detail` | 拒绝时 = 失败码；成功路径 = `dry_run` / `acquired` / `lock_acquire_failed` |

**工具自身退出码**：`0` = 校验通过且（dry-run 或 acquire 成功）；`2` = 用法错误（未知参数 / 输入源二选一违规）；
`3` = **拒绝**（任一校验失败，**绝不执行**）；`4` = 已执行但锁脚本返回非零（`acquired=false`）。
⇒ **除 0 外一律非零** ⇒ 调用方不会把「拒绝」误当「成功」。

### 2.8 正例 / 负例库（环 2 实现、环 3 断言的判据）

**正例（真绿）**

| 编号 | 用例 | 期望 |
|---|---|---|
| P1 | canonical 行 + 完整实参（假仓 lock-script）⇒ 真执行 | `ok=true` `acquired=true` `exit=0` `detail=acquired`；假仓 `.relay.lock` **已生成** |
| P2 | 同上 + `--dry-run` | `ok=true` `acquired=false` `exit=-1` `detail=dry_run`；假仓 `.relay.lock` **未生成** |
| P3 | 省略 `--session-id` ⇒ 从**假仓台账**的 `next_session_id` 取 | `ok=true`，`session_id` == 台账值 |

**负例（断言级真红；且每条都必须证明「**没有任何 acquire 被执行**」）**

| 编号 | 用例 | 期望失败码 |
|---|---|---|
| N1 | 缺键 | `bad_key_set` |
| N2 | 值内含空格 | `bad_token_shape` |
| N3 | 键序错 | `bad_key_order` |
| N4 | 前缀错（`SPAWN_HINT_V2`） | `bad_prefix` |
| N5 | 多键 | `bad_key_set` |
| N6 | `reason` 非 `chain_lock_absent` | `reason_not_chain_lock_absent` |
| N7 | `action` 非 `acquire_the_chain_lock_before_respawn` | `action_not_acquire_the_chain_lock_before_respawn` |
| N8 | argv 形状不符（脚本名错 / 动作非 acquire / 少一位） | `argv_shape_mismatch` |
| N9 | 占位符未替换（值位是别的占位符形态，如 `<sid>`） | `placeholder_not_substituted` |
| N10 | 输入里没有 `SPAWN_HINT_V1` 行 | `no_hint_line` |
| N11 | 输入里有两行 `SPAWN_HINT_V1` | `multiple_hint_lines` |
| N12 | 缺 `--session-id` 且台账 `next_session_id` 为空 | `session_id_missing` |
| N13 | `--stage` 非整数 | `stage_invalid` |
| N14 | `--lock-script` 指向不存在的文件 | `lock_script_invalid` |

**断言形态纪律（承 C33）**：负例必须**把畸形样本喂进工具**并断言它**返回非零退出 + `ok=false` + `detail` == 期望失败码**；
「源码里没有某串文本」**不算**负例（空判）。**且**负例跑完后必须断言**假仓 `.relay.lock` 不存在**（证明没执行）。

## 3. 写集登记（本链，逐条列全；**本链无写集豁免**）

`docs/RELAY-ADAPTATION.md` **一字不改**（§3 禁止触碰清单含 `docs\relay\*.ps1`；§4 门禁阈值；§5 模型策略）——
本链**不碰** `docs/relay/` 下任何 `.ps1`，故**无需**用户书面授权的写集豁免（C33 的 §10 豁免**不适用于本链**）。

| 环 | 写集（台账 `append_stage` 的 `write_set` 逐条登记） |
|---|---|
| 1 | `docs/relay/stage-1-inventory.md` · `docs/relay/stage-1-c33-inventory.md` · `docs/relay/c34-stage1-append.json` · `docs/relay/c34-stage1-done.json` · `docs/relay/next-relay-prompt.txt` |
| 2 | `tools/relay-lock-recover.cjs` · `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` · `docs/relay/stage-2-inventory.md` · `docs/relay/stage-2-c33-inventory.md` · `docs/relay/c34-stage2-append.json` · `docs/relay/c34-stage2-done.json` · `docs/relay/next-relay-prompt.txt` |
| 3 | `docs/relay/stage-3-inventory.md` · `docs/relay/stage-3-c33-inventory.md` · `docs/relay/c34-stage3-append.json` · `docs/relay/c34-stage3-done.json` · `docs/relay/next-relay-prompt.txt`（临时产物只落 `C:/Temp/`，不在仓内） |
| 4 | `docs/relay/stage-4-inventory.md` · `docs/relay/stage-4-c33-inventory.md` · `docs/relay/c34-stage4-append.json` · `docs/relay/c34-stage4-done.json` · `docs/relay/next-relay-prompt.txt` |

**禁止触碰（本链全程）**：`docs/relay/*.ps1`（驱动 / 锁 / 台账 / 启动器 / 看门狗）· `docs/RELAY-ADAPTATION.md` ·
产品码（`electron/` `src/` `resources/`）· 门禁阈值与白名单 · 真实链锁（只读）· 9223。

**交人工（环 4，链环不写）**：`README.md`（目录行 + 新 `## 5.183` + §8「当前状态」）、`task.md`（第一百七十八阶段）、
git commit / push（禁 `git add -A` / `git add .`）、活台账 move 腾位。

## 4. 门禁与普查约束的裁定

1. **⑹ 组普查基线 8 处**：新工具**零字面量 PS 捕获点**（PS 可执行名运行时解析，见 §2.6）⇒ 基线**不顶高**，
   `tools/ps-decode-selftest.cjs` **一字不改**（改它 = 改既有断言 = 人工验收点）。
2. **新组不接入其它门禁**（承 C33 §7）：新断言只落进**既有两个自测**（其入口本就在环 3 门禁清单里 ⇒ 自动被跑到）；
   接入 `run-gui-suites` / `regress-diff` / `fixture-guard` 会**改它们的基线数字** ⇒ 属人工验收点，**本链无权擅改**。
   （计划文 §5 末句把该决定留给环 1 —— **本环裁定：不接入**。）
3. **计数纪律**：`relay-capture-encoding-selftest.ps1` ≥ **109 + 新增** / 0；`.cjs` ≥ **73 + 新增** / 0；既有断言**不放宽、不删改、不改语义**。
4. **环 3 门禁清单（沿用计划文）**：ps-decode 35/0 · relay-capture `.ps1` ≥109/0 · `.cjs` ≥73/0 · fixture-guard 52/0 ·
   run-gui-suites-selftest 162/0 · regress-diff-selftest 185/0 · relay-chain-guard `--selftest` 46/46 ·
   `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP 工具数 **27** · 9223 listeners = 0。
5. **字符纪律**：新工具纯 ASCII、无 BOM、CR=0（`relay-chain-guard charcheck` 规则 `utf8,fffd,bom,cr,control,group_label`）。

## 5. 环 2 实施交底（本环裁定，环 2 照此做）

| 项 | 裁定 |
|---|---|
| 新文件 | `tools/relay-lock-recover.cjs`：**零新增依赖**、纯 ASCII、无 BOM、CR=0；只用 node 内置 + `tools/lib/ps-decode.cjs` |
| 解析器 | 逐字复制 C33 的 `parseSpawnHintV1` 规则与失败码（**不得**新增宽松分支、**不得**改名） |
| 参数拼装 | 恒定数组、无 shell；`<id>`/`<n>`/`<title>` 一律取自**消费方解析值**，**绝不取自提示文本** |
| PS 可执行名 | **运行时解析**（`ECCLAW_PS_SH` → `pwsh.exe` → `pwsh`）⇒ ⑹ 普查基线 8 保持 |
| 输出捕获 | `encoding:'buffer'` + `decodePsOutput`（禁 utf8 硬解、禁 `Buffer.toString()` 硬解） |
| 只增断言落点 | `.ps1` 自测：**只增** P1–P3 + N1–N14 组（跑真工具 ⇒ **假仓**）；`.cjs` 自测：**只增**同口径断言（跑真工具，`spawnSync(process.execPath, …)` ⇒ **不是** PS 捕获点，普查不受影响） |
| 递归禁忌 | `.ps1` 自测**不得**跑 `.cjs` 自测（`.cjs` 已跑 `.ps1` ⇒ 会成环）；`.ps1` 只跑**叶子**工具 `tools/relay-lock-recover.cjs` |
| 假仓纪律 | 一切执行类用例**只在** `C:/Temp/c34-stage3-selftest/fake-repo/`（或 `C:/Temp/c34-stage2-selftest/`）里跑；**真仓链锁全程只读** |
| 计数纪律 | `.ps1` ≥ 109+新增 / 0；`.cjs` ≥ 73+新增 / 0；既有断言**不放宽、不删改** |
| 其它 | **不改**驱动 / 锁 / 台账 / 启动器 / 看门狗（**一个字节都不改**）；产品码零改动；MCP 恒 27 |

## 6. 诚实清单（未验证 / 未做）

- **未验证（环 2 未做）**：新工具的真实运行行为（P1–P3 与 N1–N14 的实跑红绿留给环 2/环 3）；
  「⑹ 普查基线仍为 8」在新增文件落地后的实测留给环 3。
- **未做**：产品码改动（零）、工具码改动（零）、驱动/锁/台账改动（零）、git 写（零）、起链（零）、真锁竞争（零）。
- **未做**：`pnpm typecheck` / `pnpm build` / MCP 工具数复核 / 全量门禁跑批（留环 3）；
  **未跑全量 L1**（基线沿用 C23 = **3202 PASS / 0 FAIL / 4 SKIP**，未动）。
- **未做**：本环**未写** `C:/Temp/` 任何临时产物（本环只读 + 归档复制）。
- **链前遗留 5 个 untracked**（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` ·
  `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交也不删**。
- 额度裁决四行随 hand-off 逐字传递：**不得因额度提醒停链**；只有真 HTTP 429 或真挂死才算停链条件。

## 7. 交接（本环 → 环 2）

> 落盘位置按**项目裁决** `docs/RELAY-ADAPTATION.md` §8 ⇒ 本环不另建仓根 `handoff-*.md`（会落在写集外被写集守卫判成越界假红）；本节即本环交接段。

| 项 | 实测 |
|---|---|
| 环 1 入口 | 先读本文件 §2（消费方契约：§2.2 接口 · §2.3 解析规则 · §2.4 校验表 · §2.5 占位符裁定 · §2.6 执行边界 · §2.7 输出与退出码）· §2.8 正负例库 · §5 实施交底 |
| 环 2 写集 | 见 §3 第 2 行（**唯一新文件** `tools/relay-lock-recover.cjs` + 两份既有自测**只增断言**） |
| 环 2 必须复核 | 环 1 的契约**逐条**落进实现；**不得**新增第二套解析口径；**不得**改驱动/锁/台账 |
| 台账 | 环 1 走**两笔 patch**：① `c34-stage1-append.json`（`append_stage`，含环 1 的 `write_set`）② `c34-stage1-done.json`（`stage_done` + `bump_current_stage` + `next_session_id`）；均先 `-DryRun` 后 `-Action commit`，回显 `LEDGER_COMMITED` |
| 锁 | 环 1 的锁由 `relay-spawn.ps1 -AdoptLock` 转交给环 2（`LOCK_ADOPTED`）；**环 1 不 release**（release 会打断链） |

### 7.1 环 1 收尾实测（起环后回填，取代任何「预期」表述）

**台账两笔 patch**（均先 `-DryRun` 后 `-Action commit`），补丁文件留档于仓内：

| 补丁文件 | 动作 | 回显 |
|---|---|---|
| `docs/relay/c34-stage1-append.json` | `append_stage`（环 1 的 `write_set` 5 条 + `acceptance`） | `LEDGER_COMMITED` |
| `docs/relay/c34-stage1-done.json` | `stage_done` + `bump_current_stage` + `next_session_id` | `LEDGER_COMMITED … current_stage=1->2 sessions=0->1` |

> 踩坑留证：首次 append patch 提交 **exit 5 `patch_unparsable`** —— `acceptance` 字符串内出现未转义的英文双引号，PS5.1 `ConvertFrom-Json` 直接报错；改为无引号措辞后通过。**后续环写 patch 时，字符串内不得出现裸双引号。**

**起环实测**（`relay-spawn.ps1 -Runtime cc-haha -Execute -AdoptLock`；stdout 落 `C:\Temp\c34-link2.out.txt`，stderr 为空）：

```
SPAWN_SESSION_ID id=01a249d8-5ee4-7cea-8537-c2f7d4a13e7a source=ledger
LOCK_ADOPTED holder=01a249d8-5ee4-7cea-8537-c2f7d4a13e7a prev_holder=35b9accc-1339-4e8d-a649-1cde4721dc35 stage=1
```

**起环后盘上复核**（本节回填时的实测值）：

- 台账 `docs/relay.json`：`status=running`、`current_stage=2`、`max_stages=4`、`stages=1`、`sessions=1`、`next_session_id=01a249d8-5ee4-7cea-8537-c2f7d4a13e7a`；台账 sha256 `5E6F006AFBBC9B797A55521AB9FCFBFFCD577950DCF2ADA547B59B568310A183`
- 链锁：`LOCK_STATE state=LIVE holder=01a249d8-5ee4-7cea-8537-c2f7d4a13e7a prev_holder=35b9accc-1339-4e8d-a649-1cde4721dc35 stage=1 ttl_s=1800`

⇒ 环 1 职责（取证 + 裁定 + 落盘 + 两笔台账 patch + 起环 + 转交锁）全部闭合并有盘上证据；环 2 以 `current_stage=2` 与 `01a249d8-…` 会话身份接手。

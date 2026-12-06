# C35 环 2 产物：实施（新增唯一新文件 tools/relay-supervisor.cjs + 既有两套自测只增断言 + 两份协议文档接线）

> 链 `relay-chain-20261206-151306` · 环 2 / 4 · session `ca933506-e02a-4546-a151-1ae16e74e06e` · tag `[1206-1513]`
> 承接 `docs/relay/stage-1-inventory.md`（环 1 裁定，authoritative）。本环只做环 1 §2 已裁定的实施动作，**不新增裁定**。
> C34 同名产物已先复制为 `docs/relay/stage-2-c34-inventory.md`（复制不删原件；两份 sha256 逐字相同 `ff9a106c…99583e`，git hash-object `dc97f955f99c150d0aa6bdec6579446217527d2e`），原件随后才被本文件覆盖。

---

## 0. 开工校验（本环开工时实测）

| 项 | 实测值 |
|---|---|
| `docs/relay.json` status | `running`，`current_stage=2`，`max_stages=4` |
| 台账 sha256（append_stage 提交后） | `C822E74D7EB1556DB899035290A0E6F20530E6B5B175A0EE554381DF07514260`（stages=2，current_stage=2） |
| 链锁 | `docs/relay/.relay.lock` LIVE，持有者 = 本环 session `ca933506-…`；开工后 renew 一次（`LOCK_RENEWED … ttl_s=1800`） |
| 自测基线（开工时） | `relay-capture-encoding-selftest.ps1` = **158 PASS / 0 FAIL**；同名 `.cjs` = **95 PASS / 0 FAIL** |
| ps-decode 基线 | `tools/ps-decode-selftest.cjs` = **35 / 0**（⑹ 捕获点普查 = 8） |

本环写集（台账 `append_stage` id=2 登记，10 项）：

```
tools/relay-supervisor.cjs
tools/relay-capture-encoding-selftest.ps1
tools/relay-capture-encoding-selftest.cjs
docs/AGENT-RELAY.md
docs/RELAY-ADAPTATION.md
docs/relay/stage-2-inventory.md
docs/relay/stage-2-c34-inventory.md
docs/relay/c35-stage2-append.json
docs/relay/c35-stage2-done.json
docs/relay/next-relay-prompt.txt
```

本环写集里**唯一新增的产品外文件**是 `tools/relay-supervisor.cjs`；两套自测**只增断言**（新组 `M1` / `E12`），
既有断言一行未改、一条未放宽；两份协议文档**只接线**（`docs/AGENT-RELAY.md` 的 cc-haha 行 + 新 §10.9，
`docs/RELAY-ADAPTATION.md` 追加 §11），§3 / §4 / §5 / §9 **一字未改**。

**未列入写集因而未改（一个字节都没动）**：`docs/relay/relay-spawn.ps1`、`docs/relay/relay-lock.ps1`、
`docs/relay/relay-watch.ps1`、`docs/relay/relay-ledger.ps1`、`docs/relay/start-relay.ps1`、
`docs/relay/ACTIVATION-PROMPT.txt`、`tools/relay-lock-recover.cjs`（C34 的消费方）。

---

## 1. 新增 `tools/relay-supervisor.cjs`（透明起环包装器 · C35 承环 1 §2）

### 1.1 定位

C33 给驱动留了机器可读出口 `SPAWN_HINT_V1 …`，C34 写了它的消费方 `tools/relay-lock-recover.cjs`，
但**没有任何东西在运行时调用那个消费方** —— 出口是死的。本工具是那个**调用方**：它把驱动包一层，
在唯一允许动手的那条路上让消费方把链锁补上，然后**只重跑一次**驱动。

### 1.2 默认行为 = 逐字节透传

- stdout：驱动的 stdout **原样**转发。
- 退出码：驱动的退出码 **原样**转发。
- 机器可读结论行走 **stderr**，所以 stdout 仍然只有驱动自己的内容：

  ```
  SUPERVISOR_DECISION action=<passthrough|refused|recovered> reason=<…> exit=<n> reruns=<0|1> consumer_acquired=<true|false> consumer_exit=<n>
  ```

  驱动自己的 stderr 也**原样**转发（在结论行之后）。

### 1.3 唯一会动手的路径（承环 1 §2.2）

| 条件 | 不满足时的 `reason` |
|---|---|
| 驱动退出码 **= 3** | `driver_exit_not_3`（action = `passthrough`） |
| stdout 里**恰好一行** `SPAWN_HINT_VN`（token 规则 `^SPAWN_HINT_V[0-9]+$`，与消费方同源；自由文本 `SPAWN_HINT …` **不算**） | 零行 `no_hint_line` / 多行 `multiple_hint_lines` |
| 消费方退出码 = 0 | `consumer_rejected` |
| 消费方 stdout 末行能解析成 JSON | `consumer_output_unparsable` |
| 该 JSON 的 `acquired === true` | `consumer_not_acquired` |
| 不是 `--dry-run` | `consumer_dry_run_no_rerun` |

全部满足 ⇒ `action=recovered reason=consumer_acquired reruns=1`：让消费方取链锁 → **重跑一次驱动** → 转发**第二次**的结果。
**没有循环，没有第二次重跑。**

### 1.4 其余 fail-closed 形状（承环 1 §2.3）

`session_id_missing` · `session_id_ambiguous` · `stage_invalid` · `title_invalid` ·
`spawn_script_invalid` / `lock_script_invalid`（退出码 2）· `usage_error`（退出码 2）——
以及上表全部：**一律不动手、不取锁、原样透传**。

### 1.5 参数来源（**绝不取自提示文本**，承环 1 §2.4）

| 参数 | 解析顺序 |
|---|---|
| 会话 id | `--session-id` → 驱动 stdout 的 `SPAWN_SESSION_ID id=` 行（多于一个不同值 ⇒ `session_id_ambiguous`）→ 台账 `next_session_id`（**只读**） |
| 阶段 | `--stage`（纯数字非负整数）→ 台账 `current_stage` |
| 标题 | `--title`（非空、无空白、无占位符形状）→ 默认 `relay-supervisor-stage-<n>` |

提示里的 `hint_argv` **从头到尾没有被读过一次**（源码的代码段里连 `hint_argv` 这个词都不出现），
会话 id / 阶段 / 标题**永远**来自上表 ⇒ 提示文本既不会被执行，也不会影响取哪个锁。

### 1.6 执行边界（承环 1 §2.5）

- 只起**两个固定程序**：PowerShell 驱动（`-NoProfile -ExecutionPolicy Bypass -File <spawn-script>` + 原样 argv）
  与 node 消费方（`tools/relay-lock-recover.cjs --stdin …`）。
- argv **逐元素**装配、`shell` **关闭** ⇒ 没有命令注入面；`--` 之后的参数**原样**转交，一个字符都不改。
- PowerShell 可执行名**运行时解析**（`ECCLAW_PS_SH` → `pwsh.exe` → `pwsh`）⇒ 源码里不出现字面量，
  `tools/ps-decode-selftest.cjs` ⑹ 组「字面捕获点普查」仍是 **8**，基线未抬。
- PowerShell 输出按**字节**捕获，经仓内唯一真源 `tools/lib/ps-decode.cjs` 解码 ⇒ 沿用 C28 起的编码纪律。
- **零新增依赖**：只用 node 内置（`node:fs` / `node:path` / `node:child_process`）+ 仓内解码器。
- 模块同时导出纯函数（`parseArgs` / `findHintLines` / `findSessionIds` / `resolveStage` / `resolveTitle` /
  `resolveSessionId` / `resolveSpawnScript` / `resolveLockScript` / `buildDecisionLine` / `decide` / `readLedger`），
  `main()` 只在 `require.main === module` 时运行 ⇒ 可被自测直接 require，不起进程。

### 1.7 CLI

```
node tools/relay-supervisor.cjs [--spawn-script <abs>] [--session-id <id>] [--stage <n>] [--title <t>]
                                 [--lock-script <abs>] [--ledger <abs>] [--dry-run] -- <relay-spawn.ps1 的参数>
```

它是**可选**的一层：不包也完全照旧，驱动的行为一个字没变。

---

## 2. 既有两套自测只增断言（不新建重叠套件、不放宽既有断言）

### 2.1 `tools/relay-capture-encoding-selftest.ps1`（158 → **193 PASS / 0 FAIL**，+35）

新增组 **`M1`**（假驱动 + 假仓，真仓链锁只读）：

- 源码级守卫：新文件存在、无 BOM、CR=0、纯 ASCII、**无字面 PowerShell 捕获点**、用仓内解码器、
  以 `--stdin` 调既有消费方。
- `M1a` 驱动退出 0 ⇒ stdout **逐字节相同**、退出码相同、结论 `passthrough/driver_exit_not_3`、驱动只跑了 1 次、**未取锁**。
- `M1b` 驱动退出 3 但**无 hint 行** ⇒ 透传、退出码 3、`passthrough/no_hint_line`、只跑 1 次、**未取锁**。
- `M1c` **两行 hint** ⇒ `refused/multiple_hint_lines`、退出码仍为 3、只跑 1 次、**未取锁**。
- `M1d` **一行 hint** ⇒ `recovered/consumer_acquired`、`reruns=1 consumer_acquired=true consumer_exit=0`、
  驱动**恰好跑了 2 次**、转发的是第二次的 stdout（`RUN=2`）与退出码、假仓 `.relay.lock` 真的生成、
  且 holder / stage / title 与解析出的值**逐字相符**。
- `M1e` 消费方的**两条输入路线**（`--driver-output` 文件路线 vs `--stdin`）**判决逐字相同**，且两条路线都真的取到了假仓锁。
- `M1f` 真仓链锁 sha256 在整组前后**逐字不变**。

假驱动（`fake-driver.ps1`）自己数自己的运行次数，假仓建在 `C:/Temp/c35-stage2-selftest/run-<guid>/`（**每轮独立目录**）。

> 补记（本环实测到的一个真缺陷）：首版假仓目录是**固定**路径 ⇒ 第二轮跑时上一轮留下的 `.relay.lock`
> 仍在 TTL 内 ⇒ 消费方被 `LOCK_HELD` 拒绝（exit 2 ⇒ `lock_acquire_failed`），自测**第二轮起必红**。
> 已把假仓根改成**每轮唯一**的 `run-<guid>` 目录（**不删除任何既有文件**），复跑两轮皆绿。

### 2.2 `tools/relay-capture-encoding-selftest.cjs`（95 → **163 PASS / 0 FAIL**，+68）

新增组 **`E12`**（源码级 + 纯函数级，**不新增 PowerShell 捕获点**）：

- 字节纪律：存在、无 BOM、无 CR、纯 ASCII。
- 执行边界守卫：无字面 PowerShell 捕获点、`encoding:'buffer'`、无硬编码 utf8 解码、用仓内解码层、
  **不用 shell**、**不 eval**、**代码段里根本不出现 `hint_argv`**、只依赖 node 内置 + 仓内解码器（零新增依赖）、
  结论行走 stderr、驱动 stdout 走 stdout。
- 纯函数：`findHintLines`（canonical=1 / 自由文本=0 / 两行=2 / V2 家族=1 / 空=0 / 混在噪声里=1）、
  `findSessionIds`、`resolveStage` / `resolveTitle`（含默认标题 `relay-supervisor-stage-2`）、
  `resolveSessionId`（flag > 驱动 stdout > 台账；歧义 / 缺失各一条）、
  `resolveSpawnScript` / `resolveLockScript`（basename 必须是 `relay-lock.ps1`）、
  `decide()`（9 种形状：唯一 trigger + 8 条 fail closed，逐条断言 action/reason 且 `reruns ≤ 1`）、
  `buildDecisionLine` 的机读正则、`parseArgs`（用法错 3 条 + `--` 之后**逐字**转发）、`readLedger`（坏 / 缺台账）。

---

## 3. 两份协议文档接线

| 文档 | 改动 | 形态 |
|---|---|---|
| `docs/AGENT-RELAY.md` | 10.1 运行时对照表的 **cc-haha 行**追加「也可以用 `node tools\relay-supervisor.cjs -- <同样的参数>` 包一层（见 §10.9）」；**新增 §10.9** 说明默认透传 / 唯一触发 / fail closed / 参数来源 / 用法 | 原行文字**逐字保留**，只追加；§10.9 是新增节 |
| `docs/RELAY-ADAPTATION.md` | **追加 §11**「C35 起环透明包装器」：背景、11.1 契约表、11.2 用法与门禁基线 | **append-only 新节**；§3 / §4 / §5 / §9 **一字未改** |

---

## 4. 本环实测证据

| 项 | 结果 |
|---|---|
| `tools/relay-capture-encoding-selftest.ps1` | **PASS 193 / FAIL 0** |
| `tools/relay-capture-encoding-selftest.cjs` | **PASS 163 / FAIL 0** |
| `node tools/ps-decode-selftest.cjs` | **PASS 35 / FAIL 0**（⑹ 捕获点普查仍为 **8**，基线未抬） |
| `node tools/relay-chain-guard.cjs charcheck --rules=utf8,fffd,bom,cr,control,group_label` | `CHAR_OK tools/relay-supervisor.cjs bytes=17668`；`CHAR_OK tools/relay-capture-encoding-selftest.ps1 bytes=71005`；`CHAR_OK tools/relay-capture-encoding-selftest.cjs bytes=44281` |
| sha256 | `tools/relay-supervisor.cjs` = `82efeceaac73da6b359c3869f77ee10daaeed783797deba3ba3e964fd6d3fbca`；`.ps1` = `0be218b2e0520416a3f1ce4fdc73deb61ce838c570a652b8d36005909e391b8a`；`.cjs` = `4ddf1e93dff1f40af3783983c4140ef2e2177e931299a0e74a48da449373ecc9` |
| 假驱动手工冒烟（真仓库外） | 无 hint ⇒ `action=passthrough reason=no_hint_line exit=3 reruns=0`；一行 hint ⇒ `action=recovered reason=consumer_acquired exit=3 reruns=1 consumer_acquired=true consumer_exit=0`，假仓 `.relay.lock` 生成且 holder/stage/title 精确；两行 hint ⇒ `action=refused reason=multiple_hint_lines reruns=0` |
| `node --check tools/relay-supervisor.cjs` | 通过 |

---

## 5. 诚实清单（本环没做的事）

- **未跑全量 L1**（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）。
- **零 git 写**（commit / push / tag / stash / checkout 一律未做）。
- 本环**未跑** `pnpm typecheck` / `pnpm build`、**未复核** MCP 工具数、**未复核** 9223 监听数（属环 3 门禁）。
- **未起链**（环 3 才起）。
- **未删除**任何文件：`C:\Temp` 下的假仓目录全部保留；链内 `stage-2-inventory.md` 的旧内容（C34 版）被**覆盖**为 C35 版，
  C34 版原文另有 `docs/relay/stage-2-c34-inventory.md` 副本留存（两份 sha256 逐字相同）。
- 真仓链锁全程**只读**（`M1f` 只断言 sha256 不变）；真驱动**从未带 `-AdoptLock` 跑过**。
- 链开工前就存在的 5 个未跟踪文件既未提交也未删除。

---

## 6. 交环 3 的必交付

1. **假仓端到端**（环 1 §2 的验收点）：用**真驱动**在假仓里跑出 `SPAWN_HINT_V1` + 退出码 3 ⇒
   包装器让消费方取锁 ⇒ 驱动重跑**不再出现** `lock_prespawn_failed`；假仓链锁全程独立，真仓链锁只读。
2. **门禁全绿**：ps-decode 35/0、relay-capture `.ps1` ≥193/0、`.cjs` ≥163/0、fixture-guard 52/0、
   run-gui-suites-selftest 162/0、regress-diff-selftest 185/0、relay-chain-guard `--selftest` 46/46、
   `pnpm typecheck` 与 `pnpm build` RC0、MCP 工具数 27、9223 不碰。
3. **写集机检**：本环 10 项写集 + 环 1/环 3 写集的越界检查（`tools/relay-chain-guard.cjs writeset`）。
4. 环 4 收尾：台账两笔 patch + 放锁 + 交人工 commit/push + README/task.md。

---

## 7. 交接 prompt 的偏离登记（链接标识自洽）

`docs/relay/next-relay-prompt.txt` 按模板改写为环 3 版本。模板列明的 5 处全部照改
（`RELAY_STAGE=2→3` · `RELAY_LINK=relay-02of04→relay-03of04` ·
`RELAY_ARTIFACT=docs/relay/stage-2-inventory.md→docs/relay/stage-3-inventory.md` ·
`RELAY_SESSION_ID=ca933506-…→8bb2ec6b-8418-4827-8e1c-4664c71988f4` · 短语「relay stage 2」→「relay stage 3」），
另有 **2 处按链接标识自洽改动**（与 C28 链环 3 的同一约定，见 `docs/relay/stage-3-c28-inventory.md` §9）：

| # | 位置 | 改动 | 理由 |
|---|---|---|---|
| 1 | 头部 CHAIN 行 | `link relay-02of04` ⇒ `link relay-03of04` | 同一链接标识必须自洽，否则环 3 会在侧栏与环 2 撞名 |
| 2 | 命名规则行 | 「this link is relay-02of04, the next one is relay-03of04-\<short stage name\>」⇒「this link is relay-03of04, the next one is relay-04of04-\<short stage name\>」 | 同上；环 3 才是 relay-03of04，下一环是 relay-04of04 |

其余各行（TARGET / STAGE PLAN / RULES / 台账配方 / git 红线 / C35 链注记 / **QUOTA RULING 四行**）
**逐字未改**。改写用脚本做**逐处锚点计数校验**（每个锚点必须恰好命中 1 次，否则中止），文件前后同为 10101 字节。

# C34 环 2 产物：实施（新增唯一新文件 tools/relay-lock-recover.cjs + 既有两套自测只增断言）

> 链 `relay-chain-20261206-133009` · 环 2 / 4 · session `01a249d8-5ee4-7cea-8537-c2f7d4a13e7a` · tag `[1206-1330]`
> 承接 `docs/relay/stage-1-inventory.md`（环 1 裁定，authoritative）。本环只做环 1 §5 交底里已裁定的实施动作，不新增裁定；两处与环 1 文字口径的冲突按环 1 §3 已记的两条裁定执行（见 §3）。
> C33 同名产物已先复制为 `docs/relay/stage-2-c33-inventory.md`（复制不删原件；sha256 与原件逐字相同）。

---

## 0. 开工校验（本环开工时实测）

| 项 | 实测值 |
|---|---|
| `docs/relay.json` status | `running`，`current_stage=2`，`max_stages=4` |
| 台账 sha256（append_stage 提交前） | `5E6F006AFBBC9B797A55521AB9FCFBFFCD577950DCF2ADA547B59B568310A183` |
| 链锁 | `docs/relay/.relay.lock` LIVE，持有者 = 本环 session；起环后已 renew 一次（`LOCK_RENEWED … ttl_s=1800`） |
| 自测基线（环 1 取证） | `relay-capture-encoding-selftest.ps1` = **109 PASS / 0 FAIL**；同名 `.cjs` = **73 PASS / 0 FAIL** |
| 驱动 sha256（环 1 取证，只读） | `EBA96A80882B23F5703A2D8DD339BD3A3781E4225DFBD6487F31B21225523507` |
| 锁脚本 sha256（环 1 取证，只读） | `E6720164D93E2027E96A6441466547F330986D8D9C7E815F51F0EC0318EE77F4` |

本环写集（环 1 §3 登记行 2）：

```
tools/relay-lock-recover.cjs
tools/relay-capture-encoding-selftest.ps1
tools/relay-capture-encoding-selftest.cjs
docs/relay/stage-2-inventory.md
docs/relay/stage-2-c33-inventory.md
docs/relay/c34-stage2-append.json
docs/relay/c34-stage2-done.json
docs/relay/next-relay-prompt.txt
```

`ledger_docs_append` = `docs\relay\stage-2-inventory.md`。

本环写集里**唯一新增的产品外文件**是 `tools/relay-lock-recover.cjs`；其余两套自测**只增断言**，既有断言一行未改、一条未放宽。

---

## 1. 新增 `tools/relay-lock-recover.cjs`（链锁缺失恢复器 · 消费方）

### 1.1 定位

C33 在 `docs/relay/relay-spawn.ps1` 留了一行机器可读出口 `SPAWN_HINT_V1 …`（环 1 取证：截至 C33 收官，**零消费方**）。本工具是它的**第一个真实消费方**：把驱动在「链锁缺失导致起环失败」时打印的那行 hint，解析、严格校验，然后**替人把链锁补上**，让驱动重跑不再撞 `lock_prespawn_failed`。

### 1.2 CLI（承环 1 §2.2）

| 参数 | 语义 |
|---|---|
| `--driver-output <path>` | 从驱动 stdout 文件读 hint 行 |
| `--stdin` | 从 stdin 读 hint 行（与 `--driver-output` **互斥**，同给即 usage 错） |
| `--session-id <id>` | 缺省取台账 `next_session_id`（**只读**台账，不写） |
| `--stage <n>` | 必填，必须是纯数字整数 |
| `--title <title>` | 必填 |
| `--lock-script <path>` | 缺省取仓库内 `docs/relay/relay-lock.ps1`；必须是**绝对路径、存在、是文件、basename 恰为 `relay-lock.ps1`** |
| `--ledger <path>` | 台账路径（只读） |
| `--dry-run` | 只解析 + 校验，**不执行 acquire** |

### 1.3 解析规则（承环 1 §2.3，逐条继承 C33 R1–R8）

- 输入里**恰好一行**以 `SPAWN_HINT_V1 ` 开头的行；零行 → `no_hint_line`，两行及以上 → `multiple_hint_lines`。
- 行内按**空格**切 token；前缀 token 必须是 `SPAWN_HINT_V1`（否则 `bad_prefix`）。
- token 总数必须恰为 5（否则 `bad_token_count`）。
- 4 个 `key=value` token 必须**逐字匹配**固定键序 `reason`、`holder`、`action`、`hint_argv`（否则 `bad_key_set` / `bad_key_order`）。
- 每个 value 内**禁止再出现空格**（否则 `bad_token_shape`）。
- `hint_argv` 的值用 `|` 分隔成 argv 数组。

失败码沿用 C33 原样，不新增第二种方言：`bad_prefix` / `bad_token_count` / `bad_token_shape` / `bad_key_set` / `bad_key_order` / `bad_hint_argv`。

### 1.4 fail-closed 校验表（承环 1 §2.4）

执行前 12 步有序校验，**任何一步不过就只输出拒绝结论、绝不执行 acquire**。核心几条：

| 检查 | 不过时的 `detail` |
|---|---|
| `reason` 必须是 `chain_lock_absent` | `bad_reason` |
| `action` 必须是 `acquire_the_chain_lock_before_respawn` | `bad_action` |
| `hint_argv` 解析出的 argv 必须**逐字**符合 `relay-lock.ps1\|-Action\|acquire\|-SessionId\|<id>\|-Stage\|<n>\|-Title\|<title>` 形状 | `bad_hint_argv` |
| argv 里若仍残留 `<target-id>` / `<n>` / `<title>` 之类占位符 | `placeholder_not_substituted` |
| hint 里若是**真值**而非占位符，则必须与消费方解析出的 `<id>` / `<n>` / `<title>` **逐字相等** | `value_mismatch` |
| lock-script 必须绝对、存在、是文件、basename 为 `relay-lock.ps1` | `bad_lock_script` |
| 真正 acquire 失败 | `lock_acquire_failed` |

### 1.5 执行边界（承环 1 §2.6）

- **绝不 exec hint 文本本身**——hint 里的任何字符都不会被当成命令。
- argv 以**参数数组**拼装，**不过 shell** ⇒ 无命令注入面。
- PowerShell 可执行名**运行时解析**（`ECCLAW_PS_SH` → `pwsh.exe` → `pwsh`），源码里**不出现字面量** ⇒ `ps-decode-selftest` 第 ⑹ 组「字面捕获点普查」仍是 **8**，基线不动。
- PowerShell 输出按**字节**捕获，经仓库内唯一真源 `tools/lib/ps-decode.cjs` 解码 ⇒ 沿用 C28 起的编码纪律（反演逐字相等，U+FFFD 恒 0 无鉴别力）。
- 调用的固定形态：`pwsh -NoProfile -ExecutionPolicy Bypass -File <lock-script> -Action acquire -SessionId <id> -Stage <n> -Title <title>`。

### 1.6 输出契约（承环 1 §2.7）

单行 JSON，键**固定顺序**：`ok` / `reason` / `action` / `acquired` / `exit` / `session_id` / `stage` / `detail`。

工具退出码：`0` = 已 acquire；`2` = 用法错；`3` = 校验拒绝（未执行任何 acquire）；`4` = acquire 执行失败。

---

## 2. 既有自测只增断言（不新建重叠套件、不放宽既有断言）

### 2.1 `tools/relay-capture-encoding-selftest.ps1`（109 → **158 PASS / 0 FAIL**，+49）

新增组：`K1`–`K5`、`L1`、`L2`。

- `K1` 正例 P1：把驱动 canonical 行喂进去 ⇒ 工具**真的 acquire** 成功，假仓 `.relay.lock` 被创建，holder / stage / title 与输入逐字相符。
- `K2` 正例 P2：`--dry-run` ⇒ 结论 `ok=true` 但**不产生锁文件**。
- `K3` 正例 P3：不给 `--session-id` ⇒ 从台账 `next_session_id` 取到。
- `K4` 负例 N1–N14：逐条喂坏形状（缺键 / 值含空格 / 键序错 / 前缀错 / 多键 / reason 非链锁缺失 / action 非 acquire / argv 形状不符 / 占位符未替换 / 无 hint 行 / 两行 hint / 缺 session id / stage 非整数 / 缺 lock script），每条都断言：**退出码 3** + `ok=false` + `detail` 精确等于预期失败码 + **没有执行 acquire**（假仓锁文件不存在）。
- `K5` 真仓只读断言：真仓链锁 sha256 与环 1 取证值**逐字不变**。
- `L1`/`L2`：用法类错误（U1–U3）断言退出码 2。

假仓建在 `C:/Temp/c34-stage2-selftest/run-<guid>/`，每轮独立目录，**不删除任何既有文件**。

### 2.2 `tools/relay-capture-encoding-selftest.cjs`（73 → **95 PASS / 0 FAIL**，+22）

新增组 `E11`：

- 源码级守卫：文件存在；**零字面 PowerShell 捕获点**；使用 `encoding:'buffer'`；无硬编码 utf8 解码；确实引用 `ps-decode.cjs`；只依赖 node 内置 + 仓库内解码器（**零新增依赖**）；输出四个键序固定。
- 运行时（走 **stdin** 路径）：canonical ⇒ 真 acquire；`--dry-run`；以及 5 条负例（`bad_prefix` / reason 错 / action 错 / 无 hint 行 / 多 hint 行）。
- 修掉一个 Node 26 实测崩溃：`spawnSync` 在 `encoding:'buffer'` 下 `input` 必须是 **Buffer**，传字符串会崩 ⇒ 已改为 Buffer。

---

## 3. 环 1 §3 已记的两条裁定（本环执行口径）

1. **hint 行定位用版本族前缀 `^SPAWN_HINT_V[0-9]+`**：环 1 §2.3 的 R6 字面写的是 `SPAWN_HINT_V1`，而 §2.8 的 N4（错前缀）要求 `bad_prefix` **可达**；两者字面冲突。取版本族前缀 ⇒ `SPAWN_HINT_V2` 之类仍能被认出并以 `bad_prefix` 拒绝，同时不引入第二种方言。
2. **校验顺序 = 7a 占位符 → 8/9/10 → 7b 值不一致 → 11 lock-script**：保证「占位符未替换」先于「值不一致」被报出，与环 1 §2.8 的 N9/N10 语义不打架。

---

## 4. 本环实测证据

| 项 | 结果 |
|---|---|
| `tools/relay-capture-encoding-selftest.ps1` | **PASS 158 / FAIL 0** |
| `tools/relay-capture-encoding-selftest.cjs` | **PASS 95 / FAIL 0** |
| `node tools/relay-chain-guard.cjs charcheck --rules=utf8,fffd,bom,cr,control,group_label` | `CHAR_OK tools/relay-lock-recover.cjs bytes=18210`；`CHAR_OK tools/relay-capture-encoding-selftest.cjs bytes=31630`（纯 ASCII、无 BOM、CR=0） |
| 假仓手动端到端 | 输出 `{"ok":true,…,"acquired":true,"exit":0,…,"detail":"acquired"}`，假 `.relay.lock` 生成且 holder/stage/title 精确 |
| `node tools/ps-decode-selftest.cjs` | **PASS 26 / FAIL 3** —— 3 条红全在 ⑸/⑺ 组（`findPortOwnerDetail` 返回 null → 端口归属断言），**环境相关且先于本环存在**，与本环改动无关；本环相关组 ⑹（唯一扫 `tools/**` 的字面捕获点普查）**8/8 全绿**，基线未抬 |

> ps-decode-selftest 的 3 条红属**既有断言**，按环 1 §4「改动其它门禁基线＝人工验收点」，本环**未改**该文件，留给环 3 如实复核 / 重定基线。

---

## 5. 诚实清单（本环没做的事）

- **未跑全量 L1**（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）。
- **零 git 写**（commit / push / tag / stash / checkout 一律未做）。
- 本环**未跑** `pnpm typecheck` / `pnpm build`、**未复核** MCP 工具数（环 3 门禁项）。
- **9223 端口未碰**。
- 真仓链锁全程**只读**（`K5` 只断言 sha256 不变）。
- **未删除**任何文件：`C:\Temp` 下的假仓目录全部保留；链内 `stage-2-inventory.md` 的旧内容（C33 版）被**覆盖**为 C34 版，C33 版原文另有 `docs/relay/stage-2-c33-inventory.md` 副本留存。
- 链开工前就存在的 5 个未跟踪文件既未提交也未删除。

---

## 6. 交环 3 的必交付

1. `C:/Temp` 假仓端到端实证：驱动 exit 3 并打印 hint → 消费方解析并 acquire → 驱动重跑**不再出现** `lock_prespawn_failed`；假仓链锁全程独立，真仓链锁只读。
2. 门禁全绿：ps-decode 35/0、relay-capture `.ps1` ≥158/0、`.cjs` ≥95/0、fixture-guard 52/0、run-gui-suites-selftest 162/0、regress-diff-selftest 185/0、relay-chain-guard `--selftest` 46/46、`pnpm typecheck` 与 `pnpm build` RC0、MCP 工具数 27、9223 不碰。
3. ps-decode-selftest 3 条环境相关红的**如实复核**，不得靠改既有断言消红。
4. 环 4 收尾：台账两笔 patch + 放锁 + 交人工 commit/push + README/task.md。

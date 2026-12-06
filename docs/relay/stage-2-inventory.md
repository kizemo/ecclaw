# C33 环 2 产物：实施（驱动追加一行 SPAWN_HINT_V1 + 既有自测只增断言）

> 链 `relay-chain-20261206-002206` · 环 2 / 4 · session `71e9d39e-f4f2-46cc-88e2-6d3a3a8665ab` · tag `[1206-0022]`
> 承接 `docs/relay/stage-1-inventory.md`（环 1 裁定，authoritative）。本环只做环 1 §5 交底里已裁定的实施动作，不新增裁定。
> C32 同名产物已先复制为 `docs/relay/stage-2-c32-inventory.md`（复制不删原件）。

---

## 0. 开工校验（本环开工时实测）

| 项 | 实测值 |
|---|---|
| `docs/relay.json` status | `running`，`current_stage=2`，`max_stages=4` |
| 台账 sha256（append_stage 提交前） | `5304198D…`（截断显示） |
| 台账 sha256（append_stage 提交后） | `F1A189B302407B27502453711D94B87D7CDB162BD9D9DC1FE267068B9AE7E842` |
| append_stage 提交回执 | `LEDGER_COMMITED before=5304198D… after=F1A189B3… stages=1->2` |
| 链锁 | `docs/relay/.relay.lock` LIVE，持有者 = 本环 session；起环时已 renew 一次 |
| 自测基线（本环开工时） | `relay-capture-encoding-selftest.ps1` = **80 PASS / 0 FAIL**；同名 `.cjs` = **54 PASS / 0 FAIL** |
| 驱动基线（环 1 取证） | `relay-spawn.ps1` sha256 `c9d5be314a4dd9901723c56f9116c867e9e3ec4c609f90531ec54eab8ba54e76`，ASCII text（无 BOM、无 CR、LF） |

本环写集（已通过 `relay-ledger.ps1 -Action append_stage` 登记进台账 stage 2）：

```
docs/relay/relay-spawn.ps1
tools/relay-capture-encoding-selftest.ps1
tools/relay-capture-encoding-selftest.cjs
docs/relay/stage-2-inventory.md
docs/relay/stage-2-c32-inventory.md
docs/relay/c33-stage2-append.json
docs/relay/c33-stage2-done.json
docs/relay/next-relay-prompt.txt
```

`ledger_docs_append` = `docs\relay\stage-2-inventory.md`。

---

## 1. 驱动改动（唯一豁免文件，只加一行）

`docs/relay/relay-spawn.ps1` 在 `:666` 既有自由文本行**之后**追加**恰好一行**：

```
    Say ("SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>")
```

`git diff` 实测（收尾时复读）：

```
diff --git a/docs/relay/relay-spawn.ps1 b/docs/relay/relay-spawn.ps1
@@ -664,6 +664,7 @@ if ($AdoptLock) {
     Say ("SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>")
+    Say ("SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>")
   }
```

- 既有自由文本行**逐字保留未改**（diff 只显示 1 行插入，无删除、无修改）。
- 文件改动后 sha256 = `EBA96A80882B23F5703A2D8DD339BD3A3781E4225DFBD6487F31B21225523507`，仍为 ASCII text（无 BOM、无 CR、LF）。
- 落点仍在 `AdoptLock` 的**锁 FREE 分支**（`chainLockHolder` 为空的 else 分支），锁 / permit / 台账 / 退出码语义零改动。
- 豁免依据：`docs/RELAY-ADAPTATION.md` §10（环 1 登记：唯一豁免文件、唯一允许动作 = 追加一行 `SPAWN_HINT_V1`）。**未越界**：除该行外驱动零改动。

---

## 2. canonical 行与环 1 R1–R8 的落实对照

canonical（环 1 §3.1 裁定，本环逐字落地）：

```
SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>
```

| 规则 | 内容 | 本环落实 |
|---|---|---|
| R1 前缀 | 首 token 逐字等于 `SPAWN_HINT_V1`，其后 `key=value` 以单空格分隔 | 驱动行逐字满足；解析器首 token 精确比对，不匹配 → `bad_prefix` |
| R2 键集 | 恰好 `reason`/`holder`/`action`/`hint_argv`，各一次，无多余键 | 解析器取键集合 + 重复计数比对，不符 → `bad_key_set` |
| R3 键序 | 固定 `reason`→`holder`→`action`→`hint_argv` | 解析器按序比对位置，不符 → `bad_key_order`（不靠位置猜键名） |
| R4 值内禁空格 | 每 token 整匹配 `^[a-z_]+=[^ ]*$`，值可空（`holder=`），键不得缺 | 逐 token 正则整串匹配，不符 → `bad_token_shape` |
| R5 argv 分隔 | `hint_argv` 值按 `|` 切分，每项内无空格、项内不再含 `|` | 切分后逐项判，违规 → `bad_hint_argv` |
| R6 位置 | 紧跟既有 `SPAWN_HINT reason=chain_lock_absent` 行之后，分支内恰好一次 | 驱动源码内 `SPAWN_HINT_V1 ` 出现次数 = 1；I1 组断言「V1 行紧跟自由文本行」 |
| R7 语义零增量 | 只描述既有局面，锁/permit/台账/退出码不变 | 假仓实跑：驱动仍 exit 3，锁侧仍 `missing_session` + exit 6 |
| R8 信息映射 | `reason`/`holder`/`action`/`hint_argv` 与既有行逐项对应 | `hint_argv` = 既有行 `hint=` 值按空格切分后用 `|` 连接（项序不变）；`holder` 恒空串 |

---

## 3. 解析器契约（两份自测各自实现，同规则）

### 3.1 失败码（环 1 §3.4 裁定，两份自测一致）

| 码 | 触发 |
|---|---|
| `bad_prefix` | 首 token 不是 `SPAWN_HINT_V1` |
| `bad_token_count` | token 数 ≠ 5（1 前缀 + 4 键值） |
| `bad_token_shape` | 任一 token 不匹配 `^[a-z_]+=[^ ]*$`（含值内空格） |
| `bad_key_set` | 键集不符 / 键重复 / 多余键 |
| `bad_key_order` | 键序不符 |
| `bad_hint_argv` | `hint_argv` 为空，或切分后任一项内含空格 |

判定顺序（两份实现同序，便于对拍）：`prefix → shape → key-set(去重+多余) → key-order → hint_argv → token-count`。

> 说明：把「键集」放在「键序」之前，是让**缺键**样本（N1）稳定落到 `bad_key_set` 而不是被误判成顺序问题；token 数放最后兜底，因为前缀不符时 token 数也可能同时不符。

### 3.2 两份实现的分工

| | `.ps1` 自测 | `.cjs` 自测 |
|---|---|---|
| 解析器 | `Parse-SpawnHintV1`（PowerShell 函数） | 纯 JS 解析器（E10 组内联） |
| 源码不变量（P1/P2、位置、自由文本保留） | I1 组 | E10 组 |
| 负例 N1–N5（判定级红） | I2 组 | E10 组 |
| 运行时真跑驱动（P3） | J1 组（假仓真跑） | **不做**（见下） |

**为什么 `.cjs` 不 spawn PS**：`tools/ps-decode-selftest.cjs` ⑨ 组对 PS 捕获点的字面量普查基线**恒为 8**；在 `.cjs` 里起子进程跑 PowerShell 会顶高该基线、打破别的门禁。因此运行时验证（P3）只落在 `.ps1` 自测，`.cjs` 做源码级 + 解析器级断言。此为环 1 §7 裁定的延续，非本环新增。

---

## 4. 正负例落点（环 1 §4 全部落地）

正例：

| 编号 | 落点 | 断言 |
|---|---|---|
| P1 | I1（.ps1）/ E10（.cjs） | 驱动源码里 `SPAWN_HINT_V1 ` 恰好出现 **1** 次 |
| P2 | I1 / E10 | 该行（用 `Say \("([^"]*)"\)` 取出打印文本）**逐字等于** canonical |
| P3 | J1（仅 .ps1） | 假仓 + `-Execute -AdoptLock` 真跑 ⇒ 输出里恰好一行 `SPAWN_HINT_V1`，解析器判绿，四键齐全、值内无空格 |

另加断言（只增，不改既有断言语义）：
- I1/E10：既有自由文本 `SPAWN_HINT ` 行仍存在且**仅 1 次**；V1 行**紧跟其后**；四键顺序固定；各值内无空格。
- E10：额外断言驱动**实印**的那一行（源码里 `Say ("...")` 的实参）经解析器判绿。

负例（判定级红绿，非「文本里没有」式空判）：

| 编号 | 畸形样本 | 期望码 | .ps1 | .cjs |
|---|---|---|---|---|
| N1 | 缺键 | `bad_key_set` | ✅ | ✅ |
| N2 | 值内含空格 | `bad_token_shape` | ✅ | ✅ |
| N3 | 错序 | `bad_key_order` | ✅ | ✅ |
| N4 | 前缀错（V2） | `bad_prefix` | ✅ | ✅ |
| N5 | 多余键 `extra=1` | `bad_key_set` | ✅ | ✅ |

每条负例都断言「解析器返回红 **且** 错误码非空」，并额外断言错误码等于期望码。

---

## 5. 本环实测数字

| 项 | 基线 | 本环 | 结果 |
|---|---|---|---|
| `tools/relay-capture-encoding-selftest.ps1` | 80 / 0 | **109 / 0** | +29，exit 0 |
| `tools/relay-capture-encoding-selftest.cjs` | 54 / 0 | **73 / 0** | +19，exit 0，末行 `=== 全部通过` |
| `tools/ps-decode-selftest.cjs` | 35 / 0 | **35 / 0** | 普查基线仍为 8，未被顶高 |
| `tools/relay-chain-guard.cjs charcheck`（3 个改动文件） | — | 3 × `CHAR_OK` | utf8 / U+FFFD / BOM / CR / control / group_label 全过 |
| `tools/relay-chain-guard.cjs writeset --stage=2` | — | `WRITESET_OK mode=cumulative stage=2 checked=9 exempt=7 ignored=0` | 本环改动文件全在写集内 |

新增 29 / 19 条断言的分布：`.ps1` = I1（源码不变量）+ I2（5 条负例）+ J1（运行时假仓，含多段断言）；`.cjs` = E10（源码不变量 + 解析器 + 5 条负例）。**既有断言一条未删、一条未放宽**（两组自测首轮运行即全绿，计数变化全部来自新组）。

---

## 6. 假仓 P3 运行时实证（`.ps1` 自测 J1 组）

装置：`C:/Temp/c33-stage2-selftest/fake-repo/`（**假仓**，只放 `relay-spawn.ps1` + `relay-lock.ps1` 两个副本）+ `prompt.txt` + `ws/`。

命令：

```
pwsh -NoProfile -ExecutionPolicy Bypass -File C:/Temp/c33-stage2-selftest/fake-repo/relay-spawn.ps1 \
  -Runtime claude-code -PromptFile C:/Temp/c33-stage2-selftest/prompt.txt \
  -WorkspaceDir C:/Temp/c33-stage2-selftest/ws -Execute -AdoptLock
```

实测输出（顺序逐字）：

```
SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>
SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>
SPAWN_OUTPUT SPAWN_REFUSED reason=missing_session
FAIL reason=lock_prespawn_failed exit=6
```

实测判定：
- 自由文本行 **1** 行，逐字等于既有行；V1 行 **1** 行，逐字等于 canonical，紧跟其后。
- 驱动 **exit 3**；锁侧 `missing_session` + **exit 6** 原样 ⇒ R7 语义零增量成立。
- 假仓内**未生成 `.relay.lock`** ⇒ 真仓锁位未被占用。
- 假仓 driver 与仓内 driver sha256 相同 ⇒ 跑的就是仓内这一份改动。
- 日志落 `C:/Temp/c33-stage2-selftest/driver-run-lockfree.log`（临时目录，不入库）。

---

## 7. C32 同名产物归档

`docs/relay/stage-2-inventory.md`（C32 版本）**先复制**再被本环内容覆盖：

| 文件 | sha256 | `git hash-object` |
|---|---|---|
| `docs/relay/stage-2-inventory.md`（覆盖前 / 覆盖后同源） | `0FE2BCBF6856E08022824B7FD54639866742386A7315154E1A191C699DDECFB8` | `b93448e74ecc8806704d1f793beaa12cb8479949` |
| `docs/relay/stage-2-c32-inventory.md`（副本，保留） | 同上 | 同上 |

原件保留未删（符合「先 copy 再覆盖 + sha256 / git blob 双核」口径）。

---

## 8. 诚实清单（本环**没做**的事，逐条列明）

1. **未跑全量 L1**（L0+L1 全套）：基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP，本环**未刷新**该基线，也未跑任何 GUI 套件。
2. **未做任何 git 写**（commit / push / tag 一概没做）：属人工验收点，交人工收尾环。
3. **未复核 MCP 工具数 27**：留给环 3。
4. **未跑 `pnpm typecheck` / `pnpm build`**：留给环 3。
5. **未跑** `fixture-guard 52/0`、`run-gui-suites-selftest 162/0`、`regress-diff-selftest 185/0`、`relay-chain-guard --selftest 46/46`：留给环 3。
6. **9223 端口全程未碰**。
7. 链前遗留的 5 个 untracked 文件（`electron/shared/clear-data.js`、`electron/shared/types.js`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`）**既不提交也不删除**（writeset 机检已按环 1 登记的豁免放行 7 项）。
8. 环 1 已登记的未结项本环**未触碰**。
9. 额度四行裁决按 hand-off **逐字传递**到下一环；本环未因额度提醒停链。

---

## 9. 交给环 3 的必做

1. 跑完整门禁并逐项记录数字：
   `ps-decode-selftest.cjs` 35/0 · `relay-capture-encoding-selftest.ps1` ≥80/0（现 109/0）· 同名 `.cjs` ≥54/0（现 73/0）· `fixture-guard` 52/0 · `run-gui-suites-selftest` 162/0 · `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` 与 `pnpm build` RC0 · MCP 工具数 27 · 9223 不碰。
2. 复核驱动改动仍是**恰好 1 行插入**（豁免范围核对），确认无越界。
3. 环 4 收尾：台账两笔 patch（stage_done=3 + bump + next_session_id）+ 放锁 + 交人工 commit/push + README / task.md 更新；**不跑全量 L1**。

---

## 10. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

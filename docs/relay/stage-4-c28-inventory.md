# C28 · 环 4 —— 收尾交接（归档齐备 + 门禁复跑 + SOP append-only 核验 + 两笔台账 + 放锁）

> 链：`relay-chain-20261205-090159` · 标签 `[1205-0901]` · 环 4/4（`relay-04of04`，**末环**）· 会话 `a6880446-7f52-4cea-9055-eccca1edbfd0` · 2026-12-05
> 计划文档：`docs/plan-relay-next25.md` §环 4 · 上一环产物：`docs/relay/stage-3-inventory.md`（环 3「实测对拍 + 退出码回归修复 + 门禁全绿」）
> 本环写集：`docs/relay/stage-4-inventory.md`（本文件）+ `docs/relay/c28-stage4-append.json` / `c28-stage4-done.json`（台账 patch）
> **产品码零改动**：本环未改任何 `.ps1` / `.cjs` / `docs/PS-ENCODING-SOP.md`，只做**核验 + 归档核对 + 台账 + 放锁**；未 dispatch 子会话（写集内无代码改动）
> **本环是替补末环**：原环 4 会话 `136ef431-4d82-44f9-ab47-b7e2393e1c5f` 在完成归档副本后被一次**真 HTTP 429**（Token Plan 限额）打死，由激活会话补起本环接力

---

## 0. 归档先行（链内四份 C27 同名副本齐备，逐份 sha256 + git hash-object 双核）

| 环 | 归档副本 | bytes | sha256 | git hash-object |
|---|---|---|---|---|
| 1 | `docs/relay/stage-1-c27-inventory.md` | 22541 | `32EA7AF6653ABC61F398015047B8D3F96A3ADC9761118773932A53F44232F0AE` | `69b69e0ce6a14f1b84d7839f7317236c827738a9` |
| 2 | `docs/relay/stage-2-c27-inventory.md` | 13509 | `CD73ECE254B9325DD4E28F23F7085F7907FD9BEC842E832898A7A30158E18E96` | `3781abe256cb3ce275b919fac2f575bee69507f0` |
| 3 | `docs/relay/stage-3-c27-inventory.md` | 15546 | `758020742DB5C643D4C6A7FB5A4CA3D1A7DB95DD4A0194E80F7ADC3281F2931F` | `032a92b0a4b82c20b00695dfba374f45b20909e0` |
| 4 | `docs/relay/stage-4-c27-inventory.md` | 26457 | `7D7B565DA9C22A8E806FD322346675F2408411F6D29A7F74796DD2D560F4BD28` | `51496fa36aadd4b570e3c811fce8704a52927ac6` |

**未盲目重做归档**：按激活会话的 RERUN NOTE，本环**先核后定**。核法：

- `git rev-parse HEAD:docs/relay/stage-4-inventory.md` ⇒ `51496fa36aadd4b570e3c811fce8704a52927ac6`（`git cat-file -s` ⇒ blob 大小 `26457`）
- `git hash-object docs/relay/stage-4-c27-inventory.md` ⇒ `51496fa36aadd4b570e3c811fce8704a52927ac6`
- 二者**逐字相等** ⇒ 被杀环留下的归档副本就是 HEAD 上的 C27 同名产物本身 ⇒ **不再复制**（重复复制只会造出第二份同内容文件）。
- 原件 `docs/relay/stage-4-inventory.md` 在本文件写入前仍是 26457 bytes 的 C27 产物（未被改动）；写入后原件内容由归档副本 `stage-4-c27-inventory.md` 承载，**未删除**。

---

## 1. 门禁复跑（与环 3 记录**逐项对拍**）

证据目录：`C:/Temp/c28-stage4-gate/`（`*.log`，**红线：不删**）。

| 门禁 | 环 3 记录 | 本环实测 | 判定 |
|---|---|---|---|
| `pwsh -File tools/relay-capture-encoding-selftest.ps1` | PASS 42 / FAIL 0 | **PASS 42 / FAIL 0**（rc=0） | ✅ 一致 |
| `node tools/relay-capture-encoding-selftest.cjs` | PASS 40 / FAIL 0 | **PASS 40 / FAIL 0**（rc=0） | ✅ 一致 |
| `node tools/ps-decode-selftest.cjs` | PASS 34 / FAIL 0 | **PASS 34 / FAIL 0**（rc=0） | ✅ 一致 |
| `node tools/fixture-guard.cjs --selftest` | PASS 52 / FAIL 0 | **PASS 52 / FAIL 0**（rc=0） | ✅ 一致 |
| `node tools/regress-diff-selftest.cjs` | PASS 185 / FAIL 0 | **PASS 185 / FAIL 0**（rc=0） | ✅ 一致 |
| `node tools/run-gui-suites-selftest.cjs` | PASS 162 / FAIL 0 | **PASS 162 / FAIL 0**（rc=0） | ✅ 一致 |
| `pnpm typecheck` | RC0 | **RC0** | ✅ 一致 |
| `pnpm build` | RC0 | **RC0**（`✓ built in 501ms`） | ✅ 一致 |
| MCP 运行时工具数 | 27 | **27**（`resources/mcp/host-server.mjs` 工具定义逐条计数，27 条 `ecclaw_*`） | ✅ 未变 |
| 端口 8898 | listeners = 0 | **listeners = 0** | ✅ 一致 |
| 端口 9223 | listeners = 0（全程不碰） | **listeners = 0**（全程不碰） | ✅ 一致 |
| 全量 L1 | **不跑** | **未跑** ⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 ≈3272/0/4 | ✅ 按计划执行 |

> 六项自测数字（42/0 · 40/0 · 34/0 · 52/0 · 185/0 · 162/0）与 `docs/relay/stage-3-inventory.md` §门禁表**逐项相同**，无一回落、无一抬高。
> `ps-decode-selftest.cjs` 仍报 **C27 普查基线 8 个 PowerShell 捕获点未增**（新增 `.cjs` 在运行时解析 PS 可执行名，故不抬基线）。

---

## 2. `docs/PS-ENCODING-SOP.md` append-only 核验（**纯追加**）

| 判据 | 实测 |
|---|---|
| `git diff --numstat -- docs/PS-ENCODING-SOP.md` | `63	0	docs/PS-ENCODING-SOP.md` ⇒ **新增 63 行、删除 0 行** |
| diff hunk 头 | 仅一个：`@@ -177,0 +178,63 @@` ⇒ 全部追加在**文件末尾**（第 177 行之后） |
| 删除行计数（`^-[^-]`） | **0** |
| 文件现况 | **240 行 / 17833 字节**（环 2 记录的 177 行 → 240 行、12805 → 17833 字节，逐字吻合） |
| §1–§6 | 未出现在任何 diff hunk 内 ⇒ **既有行一字未改** |

> 结论：本链对 SOP 的唯一写入是环 2 追加的 §7，**append-only 成立**。

---

## 3. 写集越界核验（全量 `git diff --numstat`）

| 文件 | +/− | 是否在授权写集内 |
|---|---|---|
| `docs/PS-ENCODING-SOP.md` | 63 / 0 | ✅ 授权（append-only） |
| `docs/relay/relay-spawn.ps1` | 200 / 5 | ✅ 授权（`docs/relay/*.ps1`，环 2 捕获点 + 环 3 退出码回归修复） |
| `docs/relay/stage-1-inventory.md` | 163 / 206 | ✅ 链产物 |
| `docs/relay/stage-2-inventory.md` | 131 / 150 | ✅ 链产物 |
| `docs/relay/stage-3-inventory.md` | 153 / 149 | ✅ 链产物 |
| `tools/suites/phase89-e2e.cjs` | 7 / 3 | ✅ 授权（缺陷卡 A，B33 显式授权） |

- **产品码（`electron/` · `src/` · `resources/` · `scripts/`）改动 = 0**。
- **新增依赖 = 0**（新 `.cjs` 只 `require` 仓内 `tools/lib/ps-decode.cjs`）。
- 5 个**链前遗留 untracked**（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**未提交、未删、未改**，保持原状。

---

## 4. 台账两笔 patch（只经 `docs/relay/relay-ledger.ps1` 闸门，**分次提交**）

| 笔 | patch 文件 | 意图 |
|---|---|---|
| 1 | `docs/relay/c28-stage4-append.json` | `append_stage`：`id=4` · `session_id=a6880446-7f52-4cea-9055-eccca1edbfd0` · `artifact=docs/relay/stage-4-inventory.md` · `write_set` · `acceptance` |
| 2 | `docs/relay/c28-stage4-done.json` | `{"stage_done":4, "bump_current_stage":true, "set_status":"done", "next_session_id":""}` ⇒ `current_stage` 变 5（**高于 `max_stages=4`，是完成信号不是故障**），`next_session_id` 清空 |

| 项 | 值 |
|---|---|
| 提交前 `-Action status` sha256 | `E6FE4171FC0ECD132B344938286D1CF41133FF2E2058534887F1E6E1447F74AB`（`status=running current_stage=4 max_stages=4 stages=3 sessions=3 notes=0`） |
| 第一笔 `-DryRun` | `LEDGER_CAS_OK` · `LEDGER_RULES_OK stages=3->4 sessions=3->3 notes=0->0` · `LEDGER_DRYRUN verified=true would_be_stages=4` |
| 第一笔 `-Action commit` | `LEDGER_COMMITED before=E6FE4171… after=A2ADB016517012764C7692AA9083D629BF39F82C8FD743E24B9FAF020EF996BF stages=3->4 current_stage=4->4` |
| 第二笔前重读 `-Action status` sha256 | `A2ADB016517012764C7692AA9083D629BF39F82C8FD743E24B9FAF020EF996BF`（`stages=4`，`4:pending`）⇒ **这就是第二笔的 `-ExpectSha256`** |
| 第二笔 `-DryRun` | `LEDGER_SESSION_REGISTERED session=a6880446-… source=stage_field` · `LEDGER_NEXT_SESSION_CLEARED before=136ef431-4d82-44f9-ab47-b7e2393e1c5f after=(empty)` · `LEDGER_RULES_OK stages=4->4 sessions=3->4` |
| 第二笔 `-Action commit` | `LEDGER_COMMITED before=A2ADB016… after=AAD9787E93AFD7EB34A0B65D1BAE31A28F29A92A1D997FAE5BC73524B120DACB sessions=3->4 current_stage=4->5` |
| 收尾后 `-Action status` | `sha256=AAD9787E…DACB` · **`status=done`** · `current_stage=5` · `max_stages=4` · `stages=4 sessions=4` · `LEDGER_CHAIN … stages=1:done,2:done,3:done,4:done all_done=true open_stages=0` |
| 放锁 | `relay-lock.ps1 -Action release -SessionId a6880446-7f52-4cea-9055-eccca1edbfd0` ⇒ `LOCK_RELEASED holder=a6880446-7f52-4cea-9055-eccca1edbfd0` |
| 末环后**不做**的事 | **不起下一环、不写 `next-relay-prompt.txt`、不加长 `max_stages`、不做任何 git 写** |

---

## 5. 交人工清单（本环**不执行**，命中即人工验收点）

1. `git add <逐个点名>` —— **禁 `git add -A`**；再 `git commit`（Conventional Commits）。
2. `git push`（本机 push 端口时变，push 前先探；遇 schannel 握手失败加 `-c http.sslBackend=openssl`）。
3. **活台账腾位**：`docs/relay.json` move（不是 copy）走，否则下一链 `start-relay` 会 `exit 3`。
4. `README` 目录行 + 新增 `## 5.178` + `§8 当前状态（2026-12-05 · C28）`。
5. `task.md` 第一百七十三阶段。

---

## 6. 链裁定与如实清单

**链裁定**：环 1 / 2 / 3 均 `done`（台账 `stages=1:done,2:done,3:done all_done=true open_stages=0`），本环完成后四环全 done 且 `blocked_on` 无未结项 ⇒ **`status=done`**。

**如实清单（未做 / 不成立 / 需人介入）**：

- 本环**未做**任何 git 写（commit / push / tag / stash / checkout 均为人工验收点）。
- 本环**未跑**全量 L1（写集只落在 `docs/relay/**` + `tools/**` + SOP，非产品码）⇒ 基线沿用 3202/0/4，**未声称复验**。
- **历史 `docs/relay/relay-spawn-output/*.txt` 未被修复、也不声称已修复**（环 1 裁定：其字节已丢，GBK 重编仍留 49 / 48 个问号，判据只能**向前看**新产物）。
- 缺陷卡 A 的 U+FFFD **未被复现**（环 1 裁定夹具稳态 stdout 为纯 ASCII）⇒ 由**真中文往返 + 源码守卫**钉住，**未伪造复现**。
- 本环**未起第二条链、未占锁**（只 `renew` 一次 + 末环 `release`）；**未**用 `CreateSession`（该工具恒返回 `review` 且需人确认）。
- 本环**未 dispatch 子会话**：写集内只有文档与台账 patch，无代码改动 ⇒ 无需代码写者。
- 本环**未改**任何 `.ps1` / `.cjs` / SOP；§1–§3 的核验全部是**只读命令**。
- 原环 4 会话 `136ef431-4d82-44f9-ab47-b7e2393e1c5f` **永久不可复用**；本环是**补起的末环**，其 `session_id` 全程用 `a6880446-7f52-4cea-9055-eccca1edbfd0`。
- `C:/Temp/c28-*` 全部证据目录（`c28-stage1-probe/` · `c28-stage2-rollback/` · `c28-stage3-probe/` · `c28-stage3-rollback/` · `c28-stage4-gate/`）**一律不删**。
- 被杀环留下的 `next_session_id=136ef431-…` 由本环第二笔 patch 的 `next_session_id=""` **清空**（闸门回显 `LEDGER_NEXT_SESSION_CLEARED`）。

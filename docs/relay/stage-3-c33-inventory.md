# C33 环 3 产物：实测对拍（正负例 + 门禁全绿）

> 链 `relay-chain-20261206-002206` · 环 3 / 4 · session `8b9c7cd8-512e-4804-b8fb-3099f52cb66a` · tag `[1206-0022]`
> 承接 `docs/relay/stage-2-inventory.md`（环 2 实施，authoritative）。本环**只测量**，不改驱动、不改自测。
> C32 同名产物已先复制为 `docs/relay/stage-3-c32-inventory.md`（复制不删原件）。

---

## 0. 开工校验（本环开工时实测）

| 项 | 实测值 |
|---|---|
| `docs/relay.json` status | `running`，`current_stage=3`，`max_stages=4`（本环 = `current_stage`，未超 `max_stages`） |
| 台账 sha256（append_stage 提交前） | `3E5F89933D6C4D8545A5B9190149E3F4BCD9508B3DE77665919B3085F38BFE30` |
| append_stage DryRun 回执 | `LEDGER_CAS_OK` + `LEDGER_RULES_OK stages=2->3` + `LEDGER_DRYRUN verified=true would_be_stages=3` |
| 台账 sha256（append_stage 提交后） | `D3F4DAD00D2FDD5395858FF85073B3A56705CC6AC3AE4F8115759346381B12A2` |
| append_stage 提交回执 | `LEDGER_COMMITED before=3E5F8993… after=D3F4DAD0… stages=2->3 sessions=2->2 notes=0->0 current_stage=3->3` |
| 链锁 | `LOCK_STATE state=LIVE holder=8b9c7cd8-…`（持有者 = 本环 session）；本环 `renew` 一次，`LOCK_RENEWED … heartbeat_at=2026-12-06T00:38:45 ttl_s=1800` |

本环写集（已通过 `relay-ledger.ps1 -Action commit` 的 `append_stage` 登记进台账 stage 3）：

```
docs/relay/stage-3-inventory.md
docs/relay/stage-3-c32-inventory.md
docs/relay/c33-stage3-append.json
docs/relay/c33-stage3-done.json
docs/relay/next-relay-prompt.txt
```

`ledger_docs_append` = `docs\relay\stage-3-inventory.md`。

**本环驱动与两份自测为 READ-ONLY**：写集里**不含** `docs/relay/relay-spawn.ps1` 与两个自测文件；若门禁翻红需要改代码，那是人工验收点（写 `blocked` 停下），本轮实测未触发。

---

## 1. 豁免范围复核（驱动仍是「恰好 1 行插入」）

| 判据 | 实测 |
|---|---|
| `git diff --stat -- docs/relay/relay-spawn.ps1` | `1 file changed, 1 insertion(+)`，**0 deletions** |
| 驱动 sha256 | `eba96a80882b23f5703a2d8dd339bd3a3781e4225dfbd6487f31b21225523507`（与环 2 交付值**逐字相同** ⇒ 本环未动驱动） |
| 驱动源码内 `SPAWN_HINT_V1 ` 出现次数 | **1** |
| `charcheck`（3 个链内改动文件） | 3 × `CHAR_OK`（utf8 / fffd / bom / cr / control / group_label 全过，rc=0） |

⇒ 豁免（`docs/RELAY-ADAPTATION.md` §10）**未越界**：除那一行外驱动零改动；锁 / permit / 台账 / 起环 / 退出码语义零改动。

---

## 2. 正负例实测对拍（复用既有自测新组，本环零改动）

### 2.1 正例

| 编号 | 落点 | 实测 |
|---|---|---|
| P1 | I1（.ps1）/ E10（.cjs） | 驱动源码里 `SPAWN_HINT_V1 ` 恰好 **1** 次 ✅ |
| P2 | I1 / E10 | `Say ("…")` 取出的打印文本**逐字等于** canonical ✅ |
| P3 | J1（仅 .ps1，假仓真跑） | 假仓真跑驱动 ⇒ 输出**恰好一行** `SPAWN_HINT_V1`，解析器判绿，四键齐全、值内无空格 ✅ |

P3 运行时实测输出（`C:/Temp/c33-stage2-selftest/driver-run-lockfree.log`，逐字）：

```
SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>
SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>
FAIL reason=lock_prespawn_failed exit=6
SPAWN_OUTPUT SPAWN_REFUSED reason=missing_session
```

- 自由文本行 **1** 行**逐字未变**，V1 行 **1** 行**逐字等于** canonical 且**紧跟其后**。
- 锁侧 `missing_session` + **exit 6**、驱动 **exit 3** 原样 ⇒ R7 语义零增量成立。
- 假仓内**未生成 `.relay.lock`** ⇒ 真仓锁位未被占用（真链锁仍在本环 session 手里，`renew` 成功）。

### 2.2 负例（**判定级红**，非「文本里没有」式空判）

| 编号 | 畸形样本 | 期望码 | .ps1（I2） | .cjs（E10） |
|---|---|---|---|---|
| N1 | 缺键 | `bad_key_set` | ✅ 红 + 码相符 | ✅ 红 + 码相符 |
| N2 | 值内含空格 | `bad_token_shape` | ✅ | ✅ |
| N3 | 错序 | `bad_key_order` | ✅ | ✅ |
| N4 | 前缀错（V2） | `bad_prefix` | ✅ | ✅ |
| N5 | 多余键 `extra=1` | `bad_key_set` | ✅ | ✅ |

本环 `.cjs` 实测末段逐字：

```
PASS E10 · N3 the wrong key order reports the expected code
PASS E10 · N4 the wrong prefix is RED at the parser verdict level
PASS E10 · N4 the wrong prefix reports the expected code
PASS E10 · N5 one key too many is RED at the parser verdict level
PASS E10 · N5 one key too many reports the expected code
```

`.ps1` J1 实测末段逐字：

```
PASS J1 - the fake repo run prints exactly one SPAWN_HINT_V1 line
PASS J1 - the runtime SPAWN_HINT_V1 line is the canonical one, byte for byte
PASS J1 - the runtime line parses green
PASS J1 - the runtime line carries the four keys in the fixed order
PASS J1 - no value of the runtime line carries a space
PASS J1 - the lock side refuses with missing_session and the driver reports exit 6
PASS J1 - the fake repo got no lock file (the driver never takes the chain lock)
PASS J1 - the fake repo driver copy is byte identical to the shipped driver
```

---

## 3. 门禁全绿（本环逐项实测，一个数字一项）

| 门禁 | 基线 | 本环实测 | 结果 |
|---|---|---|---|
| `node tools/ps-decode-selftest.cjs` | 35 / 0 | **35 / 0** | ✅ 捕获点普查仍为 8，未被顶高 |
| `pwsh -File tools/relay-capture-encoding-selftest.ps1` | ≥80 / 0（现 109/0） | **109 / 0** | ✅ 与环 2 **逐字相同**（零改动 ⇒ 零漂移） |
| `node tools/relay-capture-encoding-selftest.cjs` | ≥54 / 0（现 73/0） | **73 / 0** | ✅ 与环 2 **逐字相同**，末行 `=== 全部通过` |
| `node tools/fixture-guard.cjs --selftest` | 52 / 0 | **52 / 0** | ✅ |
| `node tools/run-gui-suites-selftest.cjs` | 162 / 0 | **162 / 0** | ✅ |
| `node tools/regress-diff-selftest.cjs` | 185 / 0 | **185 / 0** | ✅ |
| `node tools/relay-chain-guard.cjs --selftest` | 46 / 46 | **46 / 46** | ✅ |
| `pnpm typecheck` | RC0 | **RC0** | ✅ |
| `pnpm build` | RC0 | **RC0**（built in 205ms） | ✅ |
| MCP 运行时工具数（`resources/mcp/host-server.mjs` 的 `ecclaw_*` 去重） | **27** | **27** | ✅ 恒定 |
| 端口 9223 / 8898 / 8897 listeners | 0 | **0 / 0 / 0** | ✅ 9223 全程未碰 |

**写集机检（cumulative · stage=3）**：

```
node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 3 --exempt-file C:/Temp/c33-stage3-exempt.txt
WRITESET_OK mode=cumulative stage=3 checked=14 exempt=7 ignored=0     (rc=0)
```

`C:/Temp/c33-stage3-exempt.txt` = 5 个**链前遗留** untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）——**不提交也不删**。台账文件、`plan_doc`、`next-relay-prompt*.txt` 由工具自动豁免。链内 14 条改动全部落在环 1/2/3 声明的 write_set 并集内，**零越界**。

**门禁脚本与夹具**：`C:/Temp/c33-stage3-gate.ps1`（门禁汇总）、`C:/Temp/c33-stage3-exempt.txt`（豁免清单）、`C:/Temp/c33-stage3-uuid.txt`（下一环 UUID）——**一律不删**（沿用「`C:\Temp\c33-*` 不删」口径）。

**工作树实测**（`git status --porcelain --untracked-files=all`）：仅链内 6 个已跟踪改动（`docs/RELAY-ADAPTATION.md` · `docs/relay/relay-spawn.ps1` · `docs/relay/stage-1-inventory.md` · `docs/relay/stage-2-inventory.md` · 两个自测）+ 链内 untracked 产物 + 5 个链前遗留 untracked。**无意外产物**。

---

## 4. 本环验收判据（逐条已成立）

| 判据 | 证据 |
|---|---|
| 驱动仍是**恰好 1 行插入**，未越界豁免 | §1（diff 1+/0-，sha256 与环 2 逐字相同，V1 出现 1 次） |
| 正例 P1/P2/P3 真绿 | §2.1（I1/E10/J1 全 PASS，含假仓真跑） |
| 负例 N1–N5 **判定级真红**且错误码相符 | §2.2（两份自测各 5 条全 PASS） |
| 门禁全绿（逐项数字） | §3（35/0 · 109/0 · 73/0 · 52/0 · 162/0 · 185/0 · 46/46 · typecheck RC0 · build RC0 · MCP 27 · 端口 0） |
| 写集机检不越界 | §3（`WRITESET_OK checked=14 exempt=7`） |
| 产品码零改动 · 零新增依赖 · MCP 恒 27 · 9223 不碰 | §3 + `git status` 实测 |

---

## 5. C32 同名产物归档

`docs/relay/stage-3-inventory.md`（C32 版本）**先复制**再被本环内容覆盖：

| 文件 | sha256 | `git hash-object` |
|---|---|---|
| `docs/relay/stage-3-inventory.md`（覆盖前 / 覆盖后同源） | `a63cecc068b7b38820c6e63a32b1876786bb00af5de04f16ab5b9faf97c5c8d3` | `3355bcb917c9fbb5296f9b5f37b25df48a8e4405` |
| `docs/relay/stage-3-c32-inventory.md`（副本，保留） | 同上 | 同上 |

原件保留未删（符合「先 copy 再覆盖 + sha256 / git blob 双核」口径）。

---

## 6. 诚实清单（本环**没做**的事，逐条列明）

1. **未跑全量 L1**（L0+L1 全套）：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，本环**未刷新**该基线，也未跑任何 GUI 套件。
2. **未做任何 git 写**（commit / add / push / tag / stash / checkout 一概没做）：属人工验收点，交人工收尾环（环 4 交人工）。
3. **本环未改任何驱动码或自测码**：环 3 写集里不含它们；实测驱动 sha256 与环 2 交付值逐字相同。
4. **未起第二条链、未额外占锁**（链锁本环 `renew` 一次）；**9223 全程未碰**；8897/8898 亦为 0 listeners，无在位夹具被误杀。
5. **未删**任何文件：`C:\Temp\c33-*`、`C:\Temp\c32-*`~`C:\Temp\c27-*` 证据目录一律保留；链前 5 个 untracked 不提交也不删。
6. 环 1/环 2 已登记的未结项本环**未触碰**。
7. 额度四行裁决按 hand-off **逐字传递**到下一环；本环未因额度提醒停链。

---

## 7. 交给环 4 的必做

1. **收官总账** `docs/relay/stage-4-inventory.md`；复制归档 C32 四份同名产物为 `stage-{1,2,3,4}-c32-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核）。注意：`stage-3-c32-inventory.md` 本环已复制，环 4 仍应按口径复核。
2. **台账两笔 patch**：先 `append_stage`（环 4 记录），再 `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`；**释放锁**。
3. **交人工**：git commit + push（**禁 `git add -A` / `git add .`**）；活台账 move 腾位；README 目录行 + 新 `## 5.182` + §8「当前状态（2026-12-06 · C33）」；`task.md` 第一百七十七阶段。
4. **不跑全量 L1**（基线沿用 C23 = 3202 / 0 / 4）。
5. 末环 hand-off 段必须重写为「**两笔台账 patch + 放锁 + 停止**」，**不得**起不存在的第 5 环。

---

## 8. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

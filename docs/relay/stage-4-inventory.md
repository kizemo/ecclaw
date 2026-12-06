# C33 环 4 产物：收尾交接（台账终笔 + 放锁 + 交人工）

> 链 `relay-chain-20261206-002206` · 环 4 / 4（**末环**）· session `72a528ce-f7c8-49f7-825d-eaa1f31f622e` · tag `[1206-0022]`
> 承接 `docs/relay/stage-3-inventory.md`（环 3 实测对拍，authoritative）。本环**只写收官产物**（4 个文件），驱动 / 两个自测 / 产品码全部**零改动**。
> C32 同名产物已先复制为 `docs/relay/stage-4-c32-inventory.md`（复制不删原件）。

---

## 0. 开工校验（本环开工时实测）

| 项 | 实测值 |
|---|---|
| `docs/relay.json` status | `running`（闸门拒绝手改，`running` 只属于人），`current_stage=4`，`max_stages=4`（本环 = `current_stage`，**未超** `max_stages`） |
| 台账 sha256（append_stage 提交前） | `8BB80A095C08AC2B9CBE54CB69C7B7780900B197A4F9538E1AD5B239475C2E99` |
| append_stage DryRun 回执 | `LEDGER_CAS_OK` + `LEDGER_RULES_OK stages=3->4` + `LEDGER_DRYRUN verified=true would_be_stages=4` |
| append_stage 提交回执 | `LEDGER_COMMITED before=8BB80A09… after=5051F5F1… stages=3->4 sessions=3->3 notes=0->0 current_stage=4->4` |
| 链锁 | `LOCK_RENEWED holder=72a528ce-… heartbeat_at=2026-12-06T00:45:26 ttl_s=1800`（持有者 = 本环 session） |

本环写集（已通过 `relay-ledger.ps1 -Action commit` 的 `append_stage` 登记进台账 stage 4）：

```
docs/relay/stage-4-inventory.md
docs/relay/stage-4-c32-inventory.md
docs/relay/c33-stage4-append.json
docs/relay/c33-stage4-done.json
```

`ledger_docs_append` = `docs\relay\stage-4-inventory.md`。

**本环写集里没有** `docs/relay/relay-spawn.ps1` 与两个自测文件 —— 环 4 是收尾环，**不碰代码**；若门禁翻红需要改代码，那是人工验收点（写 `blocked` 停下），本环实测未触发。

**本环是末环**：没有 `relay-05of04`，**不写** `next-relay-prompt.txt`，**不起**下一会话。

---

## 1. C32 同名产物归档（先 copy 再覆盖 · 双核）

`docs/relay/stage-4-inventory.md`（C32 版本）**先复制**再被本环内容覆盖：

| 文件 | sha256 | `git hash-object` |
|---|---|---|
| `docs/relay/stage-4-inventory.md`（覆盖前 / 覆盖后同源） | `1f445cb97a8def38bf6b06f33b327d95848f9a139cff6a002347e6530b1b14e0` | `d33966c8823bd355eeeb79589af8add393fd12ec` |
| `docs/relay/stage-4-c32-inventory.md`（副本，保留） | 同上（`SHA256_MATCH=True`） | 同上（`GITBLOB_MATCH=True`） |

`SRC_STILL_EXISTS=True` / `DST_EXISTS=True` ⇒ 原件保留未删（符合「先 copy 再覆盖 + sha256 / git blob 双核」口径）。
环 1 / 环 2 / 环 3 的同名副本 `stage-1-c32-inventory.md` / `stage-2-c32-inventory.md` / `stage-3-c32-inventory.md` 已在各环内复制并双核（环 3 §5 已载）。

---

## 2. 豁免范围复核（驱动仍是「恰好 1 行插入」）

| 判据 | 实测 |
|---|---|
| `git diff --stat -- docs/relay/relay-spawn.ps1` | `1 file changed, 1 insertion(+)`，**0 deletions** |
| 驱动 sha256 | `eba96a80882b23f5703a2d8dd339bd3a3781e4225dfbd6487f31b21225523507`（与环 2 / 环 3 交付值**逐字相同** ⇒ 环 3 之后无人再动） |
| 驱动源码内 `SPAWN_HINT_V1 ` 出现次数 | **1** |
| `charcheck`（5 个链内文件） | 5 × `CHAR_OK`（utf8 / fffd / bom / cr / control / group_label 全过） |

⇒ 豁免（`docs/RELAY-ADAPTATION.md` §10）**未越界**：除那一行外驱动零改动；锁 / permit / 台账 / 起环 / 退出码语义零改动。

---

## 3. 门禁复核（环 4 复跑 · 逐项一个数字）

本环**未改任何代码**，故复跑门禁应与环 3 逐字一致；实测：

| 门禁 | 环 3 基线 | 环 4 复跑 | 结果 |
|---|---|---|---|
| `node tools/ps-decode-selftest.cjs` | 35 / 0 | **35 / 0** | ✅ 捕获点普查仍为 8，未被顶高 |
| `pwsh -File tools/relay-capture-encoding-selftest.ps1` | ≥80 / 0（现 109/0） | **109 / 0**（rc=0） | ✅ 与环 2 / 环 3 逐字相同 |
| `node tools/relay-capture-encoding-selftest.cjs` | ≥54 / 0（现 73/0） | **73 / 0**（rc=0，末行 `=== 全部通过`） | ✅ 与环 2 / 环 3 逐字相同 |
| `node tools/fixture-guard.cjs --selftest` | 52 / 0 | **52 / 0** | ✅ |
| `node tools/run-gui-suites-selftest.cjs` | 162 / 0 | **162 / 0** | ✅ |
| `node tools/regress-diff-selftest.cjs` | 185 / 0 | **185 / 0** | ✅ |
| `node tools/relay-chain-guard.cjs --selftest` | 46 / 46 | **46 / 46** | ✅ |
| `pnpm typecheck` | RC0 | **RC0** | ✅ |
| `pnpm build` | RC0 | **RC0** | ✅ |
| MCP 运行时工具数（`resources/mcp/host-server.mjs` 的 `ecclaw_*` 去重） | **27** | **27** | ✅ 恒定 |
| 端口 9223 / 8898 / 8897 listeners | 0 / 0 / 0 | **0 / 0 / 0** | ✅ 9223 全程未碰 |

**写集机检（cumulative · stage=4）**：

```
node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 4 --exempt-file C:/Temp/c33-stage4-exempt.txt
WRITESET_OK mode=cumulative stage=4 checked=18 exempt=7 ignored=0     (rc=0)
```

7 项豁免 = 台账文件 · `plan_doc` · `next-relay-prompt*.txt`（工具自动）+ 5 个**链前遗留** untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）——**不提交也不删**。链内 18 条改动全部落在环 1 / 2 / 3 / 4 声明的 write_set 并集内，**零越界**。

---

## 4. 台账两笔 patch（口径）

| 笔 | patch 文件 | intents | 回执 |
|---|---|---|---|
| 1 | `docs/relay/c33-stage4-append.json` | `append_stage`（id=4 + write_set）+ `ledger_docs_append` | `LEDGER_COMMITED before=8BB80A09… after=5051F5F1… stages=3->4` |
| 2 | `docs/relay/c33-stage4-done.json` | `stage_done=4` + `stage_fields.acceptance` + `bump_current_stage` + `set_status=done` + `next_session_id=""` | 见 §6 回执 |

**末环口径**：`current_stage > max_stages`（即 5 > 4）是**完成信号，不是故障**；`status=done`；`next_session_id` 置空（没有第 5 环）；**不得**自行加长 `max_stages`。

---

## 5. 交人工：还剩什么（**本环不做，只列清单**）

### 5.1 git commit（逐文件点名，**禁 `git add -A` / `git add .`**）

```bash
git add docs/RELAY-ADAPTATION.md
git add docs/plan-relay-next29.md
git add docs/relay/relay-spawn.ps1
git add tools/relay-capture-encoding-selftest.ps1
git add tools/relay-capture-encoding-selftest.cjs
git add docs/relay/stage-1-inventory.md
git add docs/relay/stage-2-inventory.md
git add docs/relay/stage-3-inventory.md
git add docs/relay/stage-4-inventory.md
git add docs/relay/stage-1-c32-inventory.md
git add docs/relay/stage-2-c32-inventory.md
git add docs/relay/stage-3-c32-inventory.md
git add docs/relay/stage-4-c32-inventory.md
git add docs/relay/c33-stage1-append.json
git add docs/relay/c33-stage1-done.json
git add docs/relay/c33-stage2-append.json
git add docs/relay/c33-stage2-done.json
git add docs/relay/c33-stage3-append.json
git add docs/relay/c33-stage3-done.json
git add docs/relay/c33-stage4-append.json
git add docs/relay/c33-stage4-done.json
git add README.md
git add task.md
```

**绝对不提交**（链前遗留 untracked，5 个）：`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。
`docs/relay/next-relay-prompt.txt` 被 `.gitignore` 挡（`docs/relay/next-relay-prompt*.txt`），末环**未**重写它，**不用**处理。

commit 消息建议（Conventional Commits，沿用仓内口径）：

```
feat(relay): 接力驱动 SPAWN_HINT 机器可读出口（第一百七十七阶段 · 接力 C33 链 Stage 1–4）

- docs/relay/relay-spawn.ps1: 锁 FREE 分支追加一行 SPAWN_HINT_V1（既有自由文本行逐字保留）
- tools/relay-capture-encoding-selftest.{ps1,cjs}: 只增断言（.ps1 80/0→109/0，.cjs 54/0→73/0）
- docs/RELAY-ADAPTATION.md: append-only §10 写集豁免登记
- docs/relay/stage-{1,2,3,4}-inventory.md + stage-{1,2,3,4}-c32-inventory.md: 四环产物与 C32 归档
- docs/relay/c33-stage{1,2,3,4}-{append,done}.json: 8 笔台账 patch
- docs/plan-relay-next29.md: 计划文档
```

push：**属人工验收点**（用户明示授权后才做）。已知坑（来自记忆 `ecclaw_release_packaging.md` / `ecclaw_c29_chain_state.md`）：
- **push 前先探代理端口**（时变）；
- 遇 schannel 握手失败加 `-c http.sslBackend=openssl`；
- `github.com` 不通时走 `gh` Git Data API，**SHA 须逐字对齐**；
- 推完核对 `git rev-parse HEAD origin/main` 两值**逐字相同**。

### 5.2 活台账 move 腾位（下一链起链前必须做）

`docs/relay.json` 现在是**终态活台账**（`status=done`）。**live 台账必须移走**，否则 `start-relay.ps1` 会 exit 3 挡掉下一链。**是 move 不是 copy**：

```bash
# docs/relay.json 目前是未跟踪文件 ⇒ 用普通移动，不要 git mv
mv docs/relay.json docs/relay/ledger-moved-2026-12-06-phase177c33chain.json
git add docs/relay/ledger-moved-2026-12-06-phase177c33chain.json
```

（命名沿用仓内既有口径：`ledger-moved-2026-12-05-phase176c32chain.json` 等。）

### 5.3 README

1. **目录行**：阶段数 **176 → 177**（沿用 §5.181 的「个阶段」计数口径）。
2. **新 `## 5.182`**：标题口径 `## 5.182 接力驱动 SPAWN_HINT 机器可读出口（第一百七十七阶段 · 接力 C33 链 Stage 1–4）`，正文沿用 §5.181 的五段式（目标 / 取证·实施 / 实测 / 诚实清单 / 交付），关键数字：驱动 **1 行插入**（sha256 `eba96a80…`）· `.ps1` **109/0** · `.cjs` **73/0** · 门禁 **35/0 · 52/0 · 162/0 · 185/0 · 46/46** · typecheck / build RC0 · MCP **27** · 9223 listeners **0** · 写集机检 `WRITESET_OK stage=4 checked=18 exempt=7`。
3. **§8「当前状态（2026-12-06 · C33）」**：置于 §8 现有 C32 条目**之上**（§8 是倒序：当前状态最新在最前）。

### 5.4 task.md

追加 **`## 第一百七十七阶段（2026-12-06 · 接力 C33 链 Stage 1–4 收官）：接力驱动 SPAWN_HINT 机器可读出口 ✅`**，沿用第一百七十六阶段的条目结构：性质 / 环 1 / 环 2 / 写集 / 实测 / 诚实清单 / 台账 / 交付 / 状态。

---

## 6. 诚实清单（本环**没做**的事，逐条列明）

1. **未跑全量 L1**（L0+L1 全套）：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，本环**未刷新**该基线，也未跑任何 GUI 套件。
2. **未做任何 git 写**（commit / add / push / tag / stash / checkout 一概没做）：属人工验收点，§5 已列精确清单与命令，**等人工执行**。
3. **未 move 活台账** `docs/relay.json`：腾位动作属人工交办项（§5.2），本环**只写终态**。
4. **未改 README.md / task.md**：两者是人工交办项（§5.3 / §5.4），本环**只写**本产物。
5. **本环未改任何驱动码、自测码、产品码**：实测驱动 sha256 与环 2 / 环 3 交付值逐字相同。
6. **未起第 5 环**：末环**未**重写 `next-relay-prompt.txt`、**未**调起环驱动、**未**新建会话。
7. **未起第二条链、未额外占锁**（链锁本环 `renew` 一次）；**9223 全程未碰**；8897/8898 亦为 0 listeners，无在位夹具被误杀。
8. **未删**任何文件：`C:\Temp\c33-*`、`C:\Temp\c32-*`~`C:\Temp\c27-*` 证据目录一律保留；链前 5 个 untracked 不提交也不删。
9. 环 1 / 环 2 / 环 3 已登记的未结项本环**未触碰**。
10. 额度四行裁决按 hand-off **逐字传递**；本环未因额度提醒停链。

> 口径补记（不构成新结论）：环 4 复跑 `run-gui-suites-selftest.cjs` 时，经 bash 管道捕获的 stdout 末段在控制台渲染为乱码（`鈶?` 一类），这是 **bash 管道 + 控制台代码页的显示层现象**，不是文件损坏 —— 同轮 `charcheck` 对全部链内文件 `utf8 / fffd / bom / cr / control / group_label` 全过（5 × `CHAR_OK`），且该自测自身汇总行为 `=== 自测结果：PASS 162 / FAIL 0` + `=== 全部通过`，rc=0。

---

## 7. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

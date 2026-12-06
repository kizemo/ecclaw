# C34 环 4 产物：收尾交接（台账终笔 + 放锁 + 交人工）

> 链 `relay-chain-20261206-133009` · 环 4 / 4（**末环**）· session `c350b53b-3181-4c16-b6b1-377fbb15af74` · tag `[1206-1330]`
> 承接 `docs/relay/stage-3-inventory.md`（环 3 实测对拍，authoritative）。本环**只写收官产物**（4 个文件），驱动 / 锁脚本 / 启动器 / 两个自测 / 新工具 / 产品码全部**零改动**。
> C33 同名产物已先复制为 `docs/relay/stage-4-c33-inventory.md`（**复制不删原件**）。

---

## 0. 开工校验（本环开工时实测）

| 项 | 实测值 |
|---|---|
| `docs/relay.json` status | `running`（`running` 只属于人，闸门拒绝 agent 手改），`current_stage=4`，`max_stages=4`（本环 = `current_stage`，**未超** `max_stages`），`stages=1:done,2:done,3:done`，`open_stages=0` |
| `docs/relay.json` `next_session_id` | `c350b53b-3181-4c16-b6b1-377fbb15af74` = 本环 `RELAY_SESSION_ID`，**逐字一致** |
| 台账 sha256（环 4 append_stage 提交前） | `8F4A8895FB7769684A31F4B278A85F862D0FE7BC0A38784FF2195778224E65CC` |
| 链锁 | `LOCK_STATE state=LIVE holder=c350b53b-… prev_holder=9c00fa59-… ttl_s=1800`；本环开工后 `LOCK_RENEWED holder=c350b53b-… heartbeat_at=2026-12-06T14:00:26 ttl_s=1800 ttl_source=recorded` |
| 活台账位置 | `docs/relay.json`（未跟踪文件），与 C33 链同形态 |

本环写集（已通过 `relay-ledger.ps1 -Action commit` 的 `append_stage` 登记进台账 stage 4）：

```
docs/relay/stage-4-inventory.md
docs/relay/stage-4-c33-inventory.md
docs/relay/c34-stage4-append.json
docs/relay/c34-stage4-done.json
```

`ledger_docs_append` = `docs\relay\stage-4-inventory.md`。

**本环写集里没有** `tools/relay-lock-recover.cjs` 与两个自测文件 —— 环 4 是收尾环，**不碰代码**；若门禁翻红需要改代码，那是人工验收点（写 `blocked` 停下），本环实测未触发。

**本环是末环**：没有 `relay-05of04`，**不写** `next-relay-prompt.txt`，**不起**下一会话。

---

## 1. C33 同名产物归档（先 copy 再覆盖 · 双核）

`docs/relay/stage-4-inventory.md`（C33 版本）**先复制**再被本环内容覆盖：

| 文件 | sha256 | `git hash-object` | 字节 |
|---|---|---|---|
| `docs/relay/stage-4-inventory.md`（覆盖前 / 覆盖后同源） | `C02628AF28E589EDE0917AAB97C4C16F58463A049574292ED9854863A0C40BC3` | `0fceb1d5bf012194e3a738838fdcb48f23988a6f` | 12606 |
| `docs/relay/stage-4-c33-inventory.md`（副本，保留） | 同上（`SHA256_MATCH=True`） | 同上（`GITBLOB_MATCH=True`） | 12606 |

`SRC_EXISTS=True` / `DST_EXISTS=True` ⇒ 原件保留未删（符合「先 copy 再覆盖 + sha256 / git blob 双核」口径）。
环 1 / 环 2 / 环 3 的同名副本 `stage-1-c33-inventory.md` / `stage-2-c33-inventory.md` / `stage-3-c33-inventory.md` 已在各环内复制并双核（环 3 §5 已载）。

⇒ C34 四环的 C33 同名归档**四份齐备**（1/2/3/4）。

---

## 2. 交付面复核（链内唯一新文件 + 只增断言）

| 判据 | 实测 |
|---|---|
| 链内**唯一新文件** | `tools/relay-lock-recover.cjs`，sha256 `AB62BBB7317157A311464F278603C1AABC94C851C8D16DC6032F6636985D3FE3`，18210 字节（与环 2 交付值**逐字相同** ⇒ 环 2 之后无人再动） |
| `charcheck`（两个 `.cjs` 链内文件） | 2 × `CHAR_OK`（`utf8,fffd,bom,cr,control,group_label` 全过；新工具 bytes=18210，`.cjs` 自测 bytes=31630） |
| 两个自测的改动形态 | `git diff --stat` = **282 insertions(+)，0 deletions(-)**（`.cjs` +100 行 · `.ps1` +182 行）⇒ **纯「只增断言」，既有断言一字未改、无一条被放宽** |
| 驱动 / 锁脚本 / 启动器 / 台账脚本 | `git status` 显示 `docs/relay/*.ps1` **零改动** ⇒ 环 1–4 全程未碰「禁止触碰清单」里的任何 `.ps1` |
| `docs/RELAY-ADAPTATION.md` | **零改动**（C33 的 §10 豁免**不适用于本链**；本链**无写集豁免**） |
| 产品码 / MCP 工具数 | 产品码零改动；MCP 恒 **27**（§3 实测） |

---

## 3. 门禁复核（环 4 复跑 · 逐项一个数字）

本环**未改任何代码**，故复跑门禁应与环 3 逐字一致；实测：

| 门禁 | 环 3 基线 | 环 4 复跑 | 结果 |
|---|---|---|---|
| `node tools/ps-decode-selftest.cjs` | 35 / 0 | **35 / 0** | ✅ 捕获点普查仍为 8，未被顶高 |
| `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | ≥158 / 0 | **158 / 0** | ✅（含新增 K1–K5 / L1 / L2 组） |
| `node tools/relay-capture-encoding-selftest.cjs` | ≥95 / 0 | **95 / 0** | ✅（含新增 E11 组） |
| `node tools/fixture-guard.cjs --selftest` | 52 / 0 | **52 / 0** | ✅ |
| `node tools/run-gui-suites-selftest.cjs` | 162 / 0 | **162 / 0** | ✅ |
| `node tools/regress-diff-selftest.cjs` | 185 / 0 | **185 / 0** | ✅ |
| `node tools/relay-chain-guard.cjs --selftest` | 46 / 46 | **46 / 46** | ✅ |
| `pnpm typecheck` | RC0 | **RC0** | ✅ |
| `pnpm build` | RC0 | **RC0**（63 modules transformed） | ✅ |
| MCP 运行时工具数（`resources/mcp/host-server.mjs` 的 `ecclaw_*` 定义去重） | **27** | **27** | ✅ 恒定 |
| 端口 9223 listeners | 0 | **0** | ✅ 9223 全程未碰 |

**未跑全量 L1**：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，本链（C24–C34 口径）**未刷新**该基线，也未跑任何 GUI 套件。

---

## 4. 写集机检（relay-chain-guard）

```
node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 4 \
     --exempt-file C:/Temp/c34-stage4-selftest/exempt.txt
```

实测结果：

```
WRITESET_OK mode=cumulative stage=4 checked=19 exempt=7 ignored=0   (rc=0)
```

⇒ 链内 19 条改动全部落在环 1 / 2 / 3 / 4 声明的 write_set 并集内，**零越界**。

豁免清单 = 5 个**链前遗留** untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）：**既不提交也不删**，与 C32 / C33 口径一致。工具自动豁免项 = 台账文件 · `plan_doc` · `next-relay-prompt*.txt`。

---

## 5. 台账两笔 patch（口径）

| 笔 | patch 文件 | intents | 回执 |
|---|---|---|---|
| 1 | `docs/relay/c34-stage4-append.json` | `append_stage`（id=4 + write_set + acceptance）+ `ledger_docs_append` | DryRun：`LEDGER_CAS_OK` + `LEDGER_RULES_OK stages=3->4 sessions=3->3 notes=0->0` + `LEDGER_DRYRUN verified=true before=8F4A8895… would_be_stages=4`；提交：`LEDGER_COMMITED before=8F4A8895… after=3F4421DB… stages=3->4 sessions=3->3 notes=0->0 current_stage=4->4` |
| 2 | `docs/relay/c34-stage4-done.json` | `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""` | 见 §5.1 |

**末环口径**：`current_stage > max_stages`（即 5 > 4）是**完成信号，不是故障**；`status=done`；`next_session_id` 置空（没有第 5 环）；**不得**自行加长 `max_stages`。

### 5.1 第二笔与放锁的回执

| 动作 | 回执 |
|---|---|
| 第二笔 patch DryRun | `LEDGER_CAS_OK sha256=3F4421DB…` + `LEDGER_SESSION_REGISTERED session=c350b53b-3181-4c16-b6b1-377fbb15af74 stage=4 source=stage_field` + `LEDGER_NEXT_SESSION_CLEARED before=c350b53b-… after=(empty)` + `LEDGER_RULES_OK stages=4->4 sessions=3->4 notes=0->0` + `LEDGER_DRYRUN verified=true before=3F4421DB… would_be_stages=4` |
| 第二笔 patch 提交 | `LEDGER_COMMITED before=3F4421DB2907A1A349DA7898A9403A9111501078BC292D37E9B6F53F583C4474 after=0A1E0C36B6CEB9C2834DDCDB014636DFCC3CBC5EC096B342A55F3AC7F406A92C stages=4->4 sessions=3->4 notes=0->0 current_stage=4->5` |
| 终态字段 | `status=done` · `current_stage=5`（> `max_stages=4` ⇒ 完成信号）· `next_session_id` 已清空 · `sessions[]` 四环四 id 齐备 |
| 链锁释放 | `relay-lock.ps1 -Action release -SessionId c350b53b-3181-4c16-b6b1-377fbb15af74` ⇒ `LOCK_RELEASED holder=c350b53b-3181-4c16-b6b1-377fbb15af74` |
| 第 5 环 | **未起**（无 `relay-05of04`；未改写 `docs/relay/next-relay-prompt.txt`；未调起环驱动；未新建会话） |

---

## 6. 交人工：还剩什么（**本环不做，只列清单**）

### 6.1 git commit（逐文件点名，**禁 `git add -A` / `git add .`**）

```bash
git add docs/plan-relay-next30.md
git add tools/relay-lock-recover.cjs
git add tools/relay-capture-encoding-selftest.ps1
git add tools/relay-capture-encoding-selftest.cjs
git add docs/relay/stage-1-inventory.md
git add docs/relay/stage-2-inventory.md
git add docs/relay/stage-3-inventory.md
git add docs/relay/stage-4-inventory.md
git add docs/relay/stage-1-c33-inventory.md
git add docs/relay/stage-2-c33-inventory.md
git add docs/relay/stage-3-c33-inventory.md
git add docs/relay/stage-4-c33-inventory.md
git add docs/relay/c34-stage1-append.json
git add docs/relay/c34-stage1-done.json
git add docs/relay/c34-stage2-append.json
git add docs/relay/c34-stage2-done.json
git add docs/relay/c34-stage3-append.json
git add docs/relay/c34-stage3-done.json
git add docs/relay/c34-stage4-append.json
git add docs/relay/c34-stage4-done.json
git add README.md
git add task.md
```

**绝对不提交**（链前遗留 untracked，5 个）：`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。
`docs/relay.json` 是**终态活台账**，按 §6.2 先 move 再 add（move 后的副本才进版本库）。
`docs/relay/next-relay-prompt.txt` 被 `.gitignore` 挡（`docs/relay/next-relay-prompt*.txt`），末环**未**重写它，**不用**处理。

commit 消息建议（Conventional Commits，沿用仓内口径）：

```
feat(relay): SPAWN_HINT_V1 的第一个真实消费方（第一百七十八阶段 · 接力 C34 链 Stage 1–4）

- tools/relay-lock-recover.cjs: 新增唯一新文件（零新增依赖，纯 ASCII，无 BOM，CR=0）
  —— 从驱动 stdout 读 SPAWN_HINT_V1，strict 校验后 fail-closed 地 acquire 链锁
- tools/relay-capture-encoding-selftest.{ps1,cjs}: 只增断言（.ps1 109/0→158/0，.cjs 73/0→95/0；+282 行 0 删除）
- docs/relay/stage-{1,2,3,4}-inventory.md + stage-{1,2,3,4}-c33-inventory.md: 四环产物与 C33 归档
- docs/relay/c34-stage{1,2,3,4}-{append,done}.json: 8 笔台账 patch
- docs/plan-relay-next30.md: 计划文档
```

push：**属人工验收点**（用户明示授权后才做）。已知坑（来自记忆 `ecclaw_release_packaging.md` / `ecclaw_c29_chain_state.md`）：
- **push 前先探代理端口**（时变）；
- 遇 schannel 握手失败加 `-c http.sslBackend=openssl`；
- `github.com` 不通时走 `gh` Git Data API，**SHA 须逐字对齐**；
- 推完核对 `git rev-parse HEAD origin/main` 两值**逐字相同**。

### 6.2 活台账 move 腾位（下一链起链前必须做）

`docs/relay.json` 现在是**终态活台账**（`status=done`）。**live 台账必须移走**，否则 `start-relay.ps1` 会 exit 3 挡掉下一链。**是 move 不是 copy**：

```bash
# docs/relay.json 目前是未跟踪文件 ⇒ 用普通移动，不要 git mv
mv docs/relay.json docs/relay/ledger-moved-2026-12-06-phase178c34chain.json
git add docs/relay/ledger-moved-2026-12-06-phase178c34chain.json
```

（命名沿用仓内既有口径：`ledger-moved-2026-12-06-phase177c33chain.json` 等。）

### 6.3 README

1. **目录行**：阶段数 **177 → 178**（沿用 §5.182 的「个阶段」计数口径）。
2. **新 `## 5.183`**：标题口径 `## 5.183 SPAWN_HINT_V1 的第一个真实消费方（第一百七十八阶段 · 接力 C34 链 Stage 1–4）`，正文沿用 §5.182 的五段式（目标 / 取证·实施 / 实测 / 诚实清单 / 交付），关键数字：新工具 **18210 字节** sha256 `AB62BBB7…` · `.ps1` **158/0** · `.cjs` **95/0** · 门禁 **35/0 · 52/0 · 162/0 · 185/0 · 46/46** · typecheck / build RC0 · MCP **27** · 9223 listeners **0** · 假仓端到端闭环（驱动 exit 3 + hint → 消费方 acquire → 驱动重跑不再 `lock_prespawn_failed`）。
3. **§8「当前状态（2026-12-06 · C34）」**：置于 §8 现有 C33 条目**之上**（§8 是倒序：当前状态最新在最前）。

### 6.4 task.md

追加 **`## 第一百七十八阶段（2026-12-06 · 接力 C34 链 Stage 1–4 收官）：SPAWN_HINT_V1 的第一个真实消费方 ✅`**，沿用第一百七十七阶段的条目结构：性质 / 环 1 / 环 2 / 环 3 / 写集 / 实测 / 诚实清单 / 台账 / 交付 / 状态。

### 6.5 记忆（本链留档，建议人工或下一环补）

- 新增 `ecclaw_c34_chain_state.md`（C34 链状态：四环全 done · 新工具 sha256 · 两套自测新基线 158/0 与 95/0 · 假仓端到端闭环口径 · **未跑全量 L1** · 台账待 move）。
- 更新 `ecclaw_relay_chain_cc_haha.md` 的链台账表（追加 C34 一行）。

---

## 7. 诚实清单（本环**没做**的事，逐条列明）

1. **未跑全量 L1**（L0+L1 全套）：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，本环**未刷新**该基线，也未跑任何 GUI 套件。
2. **未做任何 git 写**（commit / add / push / tag / stash / checkout 一概没做）：属人工验收点，§6.1 已列精确清单与命令，**等人工执行**。
3. **未 move 活台账** `docs/relay.json`：腾位动作属人工交办项（§6.2），本环**只写终态**。
4. **未改 README.md / task.md**：两者是人工交办项（§6.3 / §6.4），本环**只写**本产物。
5. **本环未改任何驱动码、自测码、工具码、产品码**：实测新工具 sha256 与环 2 交付值逐字相同；两个自测 `git diff --stat` 为 282 插入 0 删除。
6. **未起第 5 环**：末环**未**重写 `next-relay-prompt.txt`、**未**调起环驱动、**未**新建会话。
7. **未起第二条链、未额外占锁**（链锁本环 `renew` 一次，环末 `release`）；**9223 全程未碰**（环末复核 `LISTENERS_9223=0`）。
8. **未删**任何文件：`C:\Temp\c34-stage3-selftest\`、`C:\Temp\c34-stage4-selftest\`、`C:\Temp\c27-*`~`C:\Temp\c33-*` 证据目录一律保留；链前 5 个 untracked 不提交也不删。
9. 环 1 / 环 2 / 环 3 已登记的未结项本环**未触碰**。
10. **本环没有重做假仓端到端**：环 3 已给出完整闭环证据（驱动 exit 3 + 一行 hint → 消费方 acquire → 驱动重跑不再 `lock_prespawn_failed`，真仓链锁 sha256 不变）。本环**未重跑**该场景，只复跑了门禁表；环 3 的假仓证据目录仍在 `C:/Temp/c34-stage3-selftest/`。
11. **本环对真仓链锁执行了 `renew` 与 `release`**（收尾必需动作）⇒ 与环 3 的「测量期只读」口径不同：**环末锁文件字节被本环改写并删除**。这是设计中的收尾动作，不是本环对锁的越权写入；如实记录。
12. 额度四行裁决按 hand-off **逐字传递**；本环未因额度提醒停链。

---

## 8. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

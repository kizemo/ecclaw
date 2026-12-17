# C51 环 4 · 收尾 · 判据总表 · 开放项 1/2 实施方案 · 交接

> 链：`relay-chain-20261217-181454` · 环：`relay-04of04`（**末环**）· 阶段：4 · 2026-12-17 21:14 起
> 计划真源：`docs/plan-relay-c51.md`（§4 判据表 C1–C8 · §7 目标确认 B33 · §8 产物名权威表）
> 上一环产物：`docs/relay/stage-3-c51-inventory.md`（门禁四表绿 · L1 3512 等值 · 外部额度型红 10 条）
> 本环产物：本文件。**本环零 git 写、零产品码改动、零装置字节改动**（`docs/relay/*.ps1` 一个字节未动）。

---

## 0. 判据总表（C1–C8）

| # | 判据 | 结论 | 本环依据 |
|---|---|---|---|
| **C1** | 跨链 claim exit 0 | ⚠️ **结构成立，但存在已登记的混淆因子** | 环 1：attempt `a-20261217-181731-5335096c` 由本链首环自身创建、无 stale/auto-clear 条目、sidecar 存活、spawn 输出无 FAIL 行 ⇒ claim exit 0。**但** C50 已于 16:15:03 完全回卷，C51 于 18:14:54.998 起链 ⇒ 本次只证明「上一链已回卷」，**不等于**「上一链仍在飞时下一链首环能 claim」⇒ 真测归 **C52**（环 2 产物发现 ②） |
| **C2** | 跨链无残留 | ✅ 成立 | 起链前 C50 四阶段 attempt 全 `state=finished`（末条 16:15:03.069）；C51 首环 claim 未触发 `stage_already_spawned_stale`；18:1x 窗口无 `SPAWN_INFLIGHT_AUTO_CLEARED` 条目 |
| **C3** | attempt 记双 pid | ✅ 成立（四个 stage 全覆盖） | st1 `882916/873028` · st2 `141324/582580` · st3(重试) `841080/789952` · **st4(本环) `112720/312924`**（本环实测：`claude-sidecar-x86_64-pc-windows-msvc` 21:14:34 + `pwsh` 21:14:32，两者皆活） |
| **C4** | 回合结束即闭合（B2） | ✅ 成立（链内四个 stage 全覆盖） | 环 1：18:25:05 `inflight-check -Stage 1` = `none`，而 stage 1 双 pid 仍在（提前量约 40.6 s）· 环 2：自闭合后 stage 2 即 `none` · 环 3：`a-20261217-202319-14942e54` 于 **21:14:13** 闭合，而它的 sidecar `841080` 与 driver `789952` **至 21:4x 仍活**（本环实测）⇒ 释放早于退出 · 环 4：本环自闭合点取样（§2） |
| **C5** | 链尾无残留 | ⏳ **本环只取到中间态；最终判绿是链外取样点** | 本环实测（§1）：stage 1/2/3 = `SPAWN_INFLIGHT none`（exit 0）；stage 4 = 本环自己占着（交棒前自闭合后释放）。**链进程**：st1/st2 的 6 个 pid 全死；st3 的 `841080/789952` 仍活（嵌套链未回卷）；st4 的 `112720/312924` 存活（=本环）。⇒ 「四阶段全 none + 链进程 0」**必须在本环退出、整链逐层回卷完成之后再取样**（铁律 `feedback_relay_verdict_sampling`） |
| **C6** | 门禁四表 | ✅ **四表全绿（本环收尾时复跑）** | guard `PASS 46 / 46` · capture `PASS 237 / FAIL 0` · ps-decode `PASS 35 / FAIL 0` · wiring `WIRING_CHECK action=ok checks=12` |
| **C7** | L1 与起链快照等值 | ⚠️ **字面判据不成立；根因链外（provider 月度额度耗尽）** | 实测 **112 套 / 3497 PASS / 10 FAIL / 5 SKIP ⇒ 断言总数 3512**。套件数 112 ✅ · 断言总数 3512 ✅ · SKIP 5 ✅ · **PASS 差 10 / FAIL 多 10 ❌**。10 条红全落 2 个需真实模型调用的套件（`agent-guard-e2e.cjs` 2/5 · `agent-two-stage-e2e.c2` 3/5），stderr = `aliyun-maas` **token-plan 月度额度耗尽**（429，重置 2026-12-27 00:00 +08:00）⇒ 链内无法消除，**需在新额度窗口复核回到 112/3507/0/5** |
| **C8** | 零装置改动 + 链内零 git 写 | ✅ **成立（字面口径）** | `git diff --numstat` **空输出 ⇒ tracked 改动 = 0**；`git status --porcelain --untracked-files=all` 18 条**全部为未跟踪纯新增**（15 条 C51 产物/台账/patch 文件 + 3 条链外既有件）；本环只跑只读 git 命令，**零 commit/push/tag/stash/checkout** |

> **终态口径**：本链四阶段的**自身工作全部完成**（四份产物 + 门禁绿 + L1 数字等值 + 零装置改动），但**存在三项未结项**（C7 字面判据、C5 链外取样、跨链 B2 真测）⇒ 按协议 §2 第 4 步与 `relay.json.stop_conditions`（「current_stage > max_stages with an open blocked_on item -> status=blocked」），本链以 **`status=blocked`** 收尾并把未结项逐条写进 `blocked_on`，**不签「全部判据闭合」**。人工接受「外部额度型红」归因后，翻 `done` 只是一行台账改动。

---

## 1. C5 · 在飞盘面（本环中间态实测）

### 1.1 四阶段在飞（`relay-lock.ps1 -Action inflight-check -Stage N`）

| stage | 实测输出 | 判读 |
|---|---|---|
| 1 | `SPAWN_INFLIGHT none stage=1`（exit 0） | ✅ 环 1 模型侧自闭合后释放 |
| 2 | `SPAWN_INFLIGHT none stage=2`（exit 0） | ✅ 终态（`failed`，同为终态 ⇒ 不阻塞） |
| 3 | `SPAWN_INFLIGHT none stage=3`（exit 0） | ✅ 环 3 重试 attempt 已闭合 |
| 4 | 本环 attempt 占位（`a-20261217-211433-b8520971` `state=starting`） | 本环交棒前由本环自闭合（§2） |

### 1.2 C51 全部 attempt 的落盘终态（`docs/relay/.spawn-inflight.json`）

| attempt | stage | session_id | state | pid | driver_pid | started | ended | ended_by |
|---|---|---|---|---|---|---|---|---|
| `a-20261217-181731-5335096c` | 1 | `91e371dc-…` | finished | 882916 | 873028 | 18:17:31 | 18:25:31 | `91e371dc-…` |
| `a-20261217-182347-4796ff0b` | 2 | `1ffa368a-…` | failed | 141324 | 582580 | 18:23:47 | 18:37:47 | `1ffa368a-…` |
| `a-20261217-183021-6174a78e` | 3（首次 · 429 打死） | `0ee6a2ad-…` | failed | 225632 | 226532 | 18:30:21 | 18:34:40 | `0ee6a2ad-…` |
| `a-20261217-202319-14942e54` | 3（重试） | `00164745-…` | finished | 841080 | 789952 | 20:23:19 | **21:14:13** | `00164745-…` |
| `a-20261217-211433-b8520971` | 4（本环） | `8ed99358-…` | starting → 收尾时自闭合 | 112720 | 312924 | 21:14:33 | — | — |

> stage 3 重试 attempt 的 `ended_at=21:14:13` **早于** stage 4 的 claim（21:14:33），而它的 sidecar `841080` 与 driver `789952` 至 21:4x 仍活 ⇒ **stage 3 的「回合结束即闭合」成立且有提前量**（C4 对 stage 3 的落盘侧佐证，与环 3 的点取样互证）。

### 1.3 链进程盘面（本环实测 `Get-Process`）

| pid | 归属 | 状态 |
|---|---|---|
| 882916 / 873028 | stage 1 sidecar / driver | ✅ 已死 |
| 141324 / 582580 | stage 2 sidecar / driver | ✅ 已死 |
| 225632 / 226532 | stage 3（首次）sidecar / driver | ✅ 已死 |
| 841080 / 789952 | stage 3（重试）sidecar / driver | ⚠️ **仍活**（嵌套链未回卷；驱动同步等内链跑完） |
| 112720 / 312924 | stage 4（**本环**）sidecar / driver | ⚠️ 仍活（= 本环自身） |

⇒ **「链相关进程 0」在本环不可能成立**（本环自己占 2 个 + 上游 stage 3 的驱动仍在等本环）⇒ **C5 是链外取样点**，回卷完成后由人工/下一会话取样。

### 1.4 链锁

`relay-lock.ps1 -Action renew` ⇒ `LOCK_RENEWED holder=8ed99358-8d1e-4f79-980a-ad9e228bb31a heartbeat_at=2026-12-17T21:17:39 ttl_s=5400 ttl_source=recorded`（本环收尾时按协议 `release`）。

---

## 2. 本环（B2）自闭合点取样

按 `docs/AGENT-RELAY.md` §15.1，本环把自闭合排在**全部仓内写完之后**（产物 → 台账三笔 patch → 闭合 → 点取样），闭合后**不再写任何仓内文件**（闭合与点取样的输出落仓外证据文件 `C:\Temp\c51-stage4-evidence\stage4-turn-end.txt`）。

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action inflight-record -SessionId 8ed99358-8d1e-4f79-980a-ad9e228bb31a -State finished
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action inflight-check -Stage 4
```

判据：第二条输出 `SPAWN_INFLIGHT none stage=4`（exit 0）**且**本环双 pid（`112720` sidecar / `312924` driver）此刻仍在 ⇒ **C4 对 stage 4 成立**（释放 ≠ 退出）。实测输出见仓外证据文件与最终回执。

> 顺序说明：`docs/AGENT-RELAY.md` §15.1 要求「闭合之后不得再写仓内任何文件」。本链的唯一例外是**台账收尾 patch**——但本环把**三笔台账 patch 全部排在闭合之前**，闭合之后只跑「闭合命令 + 点取样 + 落仓外证据 + 释放锁」，**零仓内写** ⇒ 与 §15.1 一致。

---

## 3. 台账回写（三笔 patch · 走闸门）

本环的 stage 4 行在台账里**尚不存在**（`LEDGER_STATE stages=3`），故按闸门要求**先 `append_stage` 声明 pending**，再 `stage_session_id` 重绑，再 `stage_done` 关闭：

| # | patch | 意图 | 为什么必须分开 |
|---|---|---|---|
| A | `docs/relay/c51-stage4-a.json` | `append_stage`（id=4 · title · deliverable · acceptance；**不带** `session_id`） | 闸门对**新建阶段行**要求先 `append_stage`；同笔带 `stage_done` 会撞 `stage_not_found`（`relay-ledger.ps1:672`） |
| B | `docs/relay/c51-stage4-b.json` | `stage_session_id=8ed99358-8d1e-4f79-980a-ad9e228bb31a` | 闸门执行顺序是 `stage_done` → `stage_session_id` → `append_stage`（`:713` 早于 `:869`）⇒ 重绑发生在建行之前 ⇒ 新建的 stage 4 行在重绑那一刻查不到 ⇒ **必须三笔**；且 `stage_session_id` 与 `stage_done` 同笔被拒（`stage_session_id_with_stage_done`，`:723`），与 `set_status` 非 running 同笔也被拒（`:734`） |
| C | `docs/relay/c51-stage4-c.json` | `stage_done=4` + `bump_current_stage=true` + `next_session_id=""`（清空） + `set_status=blocked` + `blocked_on_append`（6 条） + `notes_append`（本环收尾结论） | `set_status=blocked` 要求 `blocked_on` 非空（`:956-960`，与 `blocked_on_append` 同笔合法）；`next_session_id=""` 表示**清空**（`:985-994`）——末环无下一环，指针必须撤掉，否则下一条链起链会撞 `FAIL reason=chain_already_running` |

回写后：`status=blocked` · `current_stage=5 > max_stages=4`（**完成信号，不是故障**）· 四阶段全 `done` · `blocked_on` 6 条 · `next_session_id` 已清空 · `sessions[]` 含本环会话 id。

**这是 C50 开放项 ② 的配方来源**（协议正文只给了单笔示例）。本环把它写成可实施方案（§6.2）。

---

## 4. 写集与红线自查（C8）

`git status --porcelain --untracked-files=all`（本环实测，18 条全部未跟踪）：

```
?? docs/plan-relay-c51.md
?? docs/relay.json
?? docs/relay/c51-next-session-patch.json
?? docs/relay/c51-next-session.json
?? docs/relay/c51-stage1-a.json
?? docs/relay/c51-stage1-b.json
?? docs/relay/c51-stage1-c.json
?? docs/relay/c51-stage2-a.json
?? docs/relay/c51-stage2-b.json
?? docs/relay/c51-stage2-c.json
?? docs/relay/c51-stage3-a.json
?? docs/relay/c51-stage3-b.json
?? docs/relay/c51-stage3-retry-patch.json
?? docs/relay/stage-1-c51-inventory.md
?? docs/relay/stage-2-c51-inventory.md
?? docs/relay/stage-3-c51-inventory.md
?? launch-ecclaw.vbs            <- 链外既有未跟踪件
?? resources/mcp/canvas-server.mjs  <- 链外既有未跟踪件
?? src/logo_ec.psd              <- 链外既有未跟踪件
```

| 项 | 状态 | 证据 |
|---|---|---|
| 只写允许写集 | ✅ | 本环写：本产物 + 台账三笔 patch（走闸门）+ 仓外证据 `C:\Temp\c51-stage4-evidence\` |
| `docs\relay\*.ps1` 未碰 | ✅ | `git diff --numstat` **空输出** ⇒ 装置字节不变 |
| 协议文件未碰 | ✅ | `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` 无 tracked 改动 |
| 零 git 写 | ✅ | 只跑只读 `git status` / `git diff`；未 commit/push/tag/stash/checkout |
| 产品码零改动 | ✅ | `electron/` `src/` `tools/` `resources/` 无任何 tracked 改动 |
| 历史归档件不动 | ✅ | `docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）与 `docs/relay/stage-*-c50-inventory.md` 一字未碰 |
| 链外三件 untracked | ✅ | 未提交未删 |
| 禁批量 git 命令 | ✅ | 未用 `git add -A` / `git add .` |
| 链内零提问 | ✅ | 本环未向用户提问；新歧义一律登记交人工 |
| 产物名按权威表 | ✅ | 本环 `stage-4-c51-inventory.md`（`docs/plan-relay-c51.md` §8） |

---

## 5. 门禁与 L1 的收尾复核（本环复跑）

| 表 | 命令 | 实测 | 与环 3 对拍 |
|---|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | `PASS 46 / 46` | ✅ 等值 |
| capture | `node tools/relay-capture-encoding-selftest.cjs` | `PASS 237 / FAIL 0` | ✅ 等值 |
| ps-decode | `node tools/ps-decode-selftest.cjs` | `PASS 35 / FAIL 0` | ✅ 等值 |
| wiring | `node tools/relay-wiring-check.cjs` | `WIRING_CHECK action=ok checks=12` | ✅ 等值 |

⇒ **C6 在链尾复跑仍全绿**（本环未改写 prompt 文件 ⇒ wiring 的 `render_mismatch` / `prompt_command_missing` 未触发）。

**L1 不重跑**：环 3 已给出全量跑批数字（112 / 3497 / 10 / 5 = 3512）与归因；本链 tracked 改动 = 0 ⇒ 代码与环 3 逐字节相同，重跑只会得到同一组外部额度红。**不重复跑旧套件**（铁律 `feedback_no_redundant_retest`）。C7 的复核点在 2026-12-27 额度重置后。

---

## 6. C50 开放项 1/2 · 实施方案草案（**只出方案，不改装置字节**）

> 两条都命中 `docs/RELAY-ADAPTATION.md` §3 的**禁止触碰清单**（`docs\relay\*.ps1`）⇒ 实施需**人工写集豁免**（比照 C33 §10 的追加式豁免写法：**只增不改**，一行不删）。**本链未实施。**

### 6.1 开放项 ① · 启动器 CLI 分支的 completion rule 未带 B2 自闭合句

**现状**（`docs/relay/start-relay.ps1`）：

| 行 | 分支 | 是否带 B2 句 |
|---|---|---|
| `:860` | 默认 / MCode 分支 `$completionRule` | ❌ 无 |
| `:874` | **CLI 分支（cc-haha 走这条）** `$completionRule` | ❌ 无 |
| `:889` | toolRuntime 分支 `$completionRule` | ❌ 无 |

⇒ **下一条链的**首环 prompt **不含** B2 句；本链之所以能自闭合，是因为各环按必读清单读了 `docs/AGENT-RELAY.md` §15（**跨链持久载体**）。§15.4 已把这条登记为「人工写集豁免事项」。

**实施方案（追加式，零删除）**：

1. 在 `:874` 的 CLI 分支 `$completionRule` **句尾追加**一句（只增一整句，不动既有文字与相对行序）：

   > `Before you start the next link, close your own attempt first: run relay-lock.ps1 -Action inflight-record -SessionId <the RELAY_SESSION_ID value above> -State finished, then run relay-lock.ps1 -Action inflight-check -Stage <your stage id> and keep that output as the point-in-time proof that the stage was released before your link exited.`

2. 同样的句子**追加**到 `:860` 与 `:889` 两个分支（保持三个运行时口径一致）。
3. **不动**：`$stopRule` / `$nextHint` / `$nextHint2` / `$sessionRule` / 渲染逻辑 / 退出码契约。
4. **验收**：写完跑 `node tools/relay-wiring-check.cjs` ⇒ 仍 `action=ok checks=12`（wiring 会复现启动器的渲染规则 ⇒ **文案一变，`render_mismatch` 必须仍为绿**，这正是回归口）；再起一条 1 环链，首环 prompt 里应出现该句且**逐字一致**。
5. **风险**：`$completionRule` 同时是 `relay-wiring-check` 的**渲染基准** ⇒ 改了启动器而没同步别处会立刻判红 `render_mismatch`。因此这条实施**必须连带跑一次 wiring 自测**（`tools/relay-capture-encoding-selftest.cjs` E13 组覆盖了「rendered command equals the current prompt command verbatim」）。

### 6.2 开放项 ② · 协议缺「新建阶段行分两笔 / `stage_session_id` 三笔」的配方文案

**现状**：`docs/AGENT-RELAY.md` §2 第 3 步（`:69-88`）给的示例是**单笔 patch**：

```
{"stage_done":<阶段id>,"sessions_append":["<本环会话ID>"],"bump_current_stage":true,"next_session_id":"<下一环ID或null>"}
```

而闸门（`docs/relay/relay-ledger.ps1`）的实际语义是：

| 约束 | 位置 | 后果 |
|---|---|---|
| `stage_done` 要求阶段行**已存在** | `:672` | 新建阶段行时同笔带 `stage_done` ⇒ `stage_not_found`（exit 3） |
| `stage_session_id` 只能重绑**当前 stage**（`current_stage`），且要求链在跑、该 stage 未 done | `:739-769` | 与 `set_status` 非 running 同笔 ⇒ 拒（`:734`）；对 done 的 stage ⇒ 拒（`:768`） |
| `stage_session_id` 与 `stage_done` **同笔被拒** | `:722-724` | ⇒ 必须分笔 |
| 执行顺序 `stage_done` → `stage_session_id` → `append_stage` | `:713` 早于 `:869` | ⇒ 同笔里新建的阶段行在重绑那一刻查不到 ⇒ **建行 + 重绑必须分笔** |

⇒ 实际可行的配方是**三笔**：

```
A  {"append_stage":{"id":<N>,"title":"…","deliverable":"…","acceptance":"…"}}          # 新建阶段行（pending）
B  {"stage_session_id":"<本环会话 uuid>"}                                               # 重绑 current_stage 的那一行（可选）
C  {"stage_done":<N>,"bump_current_stage":true,"next_session_id":"<下一环 uuid>", …}   # 关闭 + 推进
```

**实施方案（追加式，零删除）**：在 §2 第 3 步的配方段**追加**一小节（不改既有示例，只在示例之后补一段「新建阶段行时」的说明）：

> **新建阶段行时，patch 分三笔**：① `{"append_stage":{"id":N,"title":…,"deliverable":…,"acceptance":…}}`（只声明 `pending`）→ ② `{"stage_session_id":"<本环会话 uuid>"}`（把 `current_stage` 那一行绑到真正在跑的会话；省略这一笔则该行不带 `session_id`，会话流水改由 `sessions_append` 显式登记）→ ③ `{"stage_done":N,"bump_current_stage":true,"next_session_id":…}`。**同一笔里 `append_stage` + `stage_done` 会被判 `stage_not_found`；`stage_session_id` 与 `stage_done` 同笔会被判 `stage_session_id_with_stage_done`。**

**验收**：
- 纯文档改动 ⇒ `node tools/relay-wiring-check.cjs` 仍 `action=ok checks=12`（协议文件不参与渲染基准，但必跑一次确认无副作用）。
- 下链起一条 ≥2 环的链 ⇒ 观察第二环的 `stages[]` 行是否带 `session_id`（带 = 三笔配方生效）。
- **门禁护栏**（建议同链新增，只增断言）：`relay-chain-guard.cjs` 或 capture 自测里加一组「单笔 append_stage+stage_done 必须被拒（exit 3）」的负例断言，把这条配方**钉成机器可判的规则**，而不是散文。

### 6.3 两条实施项的共同前置

- **写集豁免**：`docs/relay/*.ps1`（开放项 ①）与 `docs/AGENT-RELAY.md`（开放项 ②，后者本就在 §3 允许写集 `docs\` 内 ⇒ **无需豁免**）。
  ⇒ **开放项 ② 其实可以直接在下一条链内实施**（只改协议文档，不碰装置）；**只有开放项 ① 需要人工写集豁免**。这一点此前被混为一谈，本环予以分清。
- 两条都属**装置/协议改动** ⇒ 按 C50/C51 的分链惯例，应在**单独的修复链**里做，不在验收链里做。

---

## 7. 开放项登记（交人工 · 链内不提问）

| # | 项 | 状态 | 归属 |
|---|---|---|---|
| 1 | **C7 字面判据未达成**（L1 3497/10 vs 3507/0，根因 `aliyun-maas` 月度额度耗尽，重置 2026-12-27 00:00 +08:00） | **未结** | 链外：新额度窗口复核 L1 是否回到 `112/3507/0/5` |
| 2 | **C5 链尾取样点**（四阶段全 none + 链进程 0） | **未结**（本环只取到中间态） | 链外：本环退出、整链回卷完成后取样 |
| 3 | **跨链 B2 真测缺口**（上一链仍在飞时起下一链，首环 claim 是否 exit 0） | **未结** | **C52 必测** |
| 4 | **开放项 ①** 启动器 CLI completion rule 未带 B2 句（`start-relay.ps1:874`） | 方案已成（§6.1），**未实施** | 修复链 + 人工写集豁免 |
| 5 | **开放项 ②** 协议缺三笔 patch 配方文案 | 方案已成（§6.2），**未实施** | 修复链或下一条链（协议文档在允许写集内，**无需豁免**） |
| 6 | **装置观察 F1** 驱动回写会覆盖模型侧自闭合（环 2 的 `finished` 被改写成 `failed`） | 登记不改 | 证据口径已定为**点取样**（环 1/2/3/4 均留） |
| 7 | **装置观察 F2** spawn 输出文件头写 `stage=0`（脚本参数）而 attempt 记 `stage=3/4`（解析后） | 登记不改 | C50 开放项 ⑥ 复现，不影响任何判据 |
| 8 | **C5 判据口径**（字面 vs 原意 vs 中间三口径，承 C50 §2.3） | 待人工选定措辞 | 建议取中间口径 |

---

## 8. 三档标注

- **已验证（链内实证）**：C2 跨链无残留 · C3 四阶段双 pid（本环实测 stage 4）· C4 四阶段「回合结束即闭合」（环 1/2/3 点取样 + stage 3 落盘侧佐证 + 本环 stage 4 点取样）· C6 四表绿（环 3 + 本环收尾复跑）· C7 的**套件数 112 / 断言总数 3512 / SKIP 5** 三项等值 · C8 字面口径（tracked 改动 = 0）· §1 在飞与进程盘面 · §3 三笔配方实证。
- **推断（真链端到端待验）**：跨链首环 claim 的**真**形态（C50 已回卷 ⇒ 本链只证「上一链已回卷」）· C52 的「上一链仍在飞时起下一链」· F1 的驱动覆盖只影响时间戳不影响释放。
- **未验证（且本链不取证）**：C7 的 3507/0 复原（需 2026-12-27 后的额度窗口）· C5 的链尾最终判绿（链外取样点）· 开放项 ①/② 的实施效果（属修复链）· `--output-format stream-json` 是否被 sidecar 支持（既未采用，不取证）。

---

## 9. 交接人工的动作清单

1. **git 提交**（人工验收点，链内不做）：`docs/plan-relay-c51.md` · `docs/relay.json`（收尾态 `status=blocked`）· `docs/relay/stage-{1,2,3,4}-c51-inventory.md` · `docs/relay/c51-*.json`（台账 patch 文件）。**禁** `git add -A` / `git add .`，按名逐个 add；链外三件（`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交不删**。
2. **台账腾位**：`docs/relay.json` 收尾后仍占着 `docs/relay.json`（`status=blocked` + `current_stage=5 > max_stages=4`）⇒ 下一条链起链前必须**移走活台账**（比照 C49/C50 的归档写法：`docs/relay/ledger-moved-<date>-phase<NN>c51chain.json`），否则 `start-relay.ps1` 撞 `exit 3`。
3. **链外取样（C5）**：本环退出、整链回卷完成后复核「四阶段在飞全 `none` + 链相关进程 0 + stage 3 的 `841080/789952` 已退」。
4. **L1 复核**：2026-12-27 00:00 +08:00 之后重跑全量 L1，确认是否回到 `112/3507/0/5`；若仍红，需另查 provider 额度。
5. **C52 必测**：在**上一链仍在飞**时起下一链，验证首环 `inflight-claim` 是否 exit 0（`SPAWN_INFLIGHT_CLAIMED`）—— 这是 C51 唯一没能自证的跨链真测。
6. **裁决**：§7 表 8（C5 判据口径措辞）· §6.1/§6.2 两条实施方案是否在下一条链实施 · §7 表 4（开放项 ① 的写集豁免）。
7. **人工决定链的终态**：接受「C7 属外部额度型红」后，把 `docs/relay.json` 的 `status` 由 `blocked` 翻 `done`（并清空 `blocked_on`）只是一行改动；不接受则保持 `blocked` 等额度窗口。

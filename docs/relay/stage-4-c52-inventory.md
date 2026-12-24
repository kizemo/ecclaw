# C52 · 环 4 产物 · 判据总表 · 台账三笔 patch 收尾 · 开放项登记 · handoff

> 链 `relay-chain-20261217-230548`（tag `1217-2305`）· 环 `relay-04of04` · 会话 `15842f1a-70c1-4092-b20d-39b5f5552762`
> 运行时 `cc-haha` · 模型 `MiniMax-M3.1-Flash` · 时间窗 2026-12-18 09:51 → 09:5x (+08:00)
> 唯一写集：`docs/relay/stage-4-c52-inventory.md`（本文件）+ 台账 patch 文件（`docs/relay/c52-stage4-*.json`）+ 根目录 handoff 文件
> 判据取样点：X1/X2/X3a（环 1）· X3b（环 1/2/3 分段）· X4/X7（环 4 链尾取样）· X5/X6（环 3）

## 0. 一句话结论

**C52 的核心目标（跨链在飞态实证 + B2 端到端）成立**：X1 / X2 / X3a / X3b / X4 / X5 / X7 **全部成立**，闸门的 **stage 作用域**被正面 + 反面互证坐实，B2「释放先于退出」在环 1/环 2/环 3 三段都被活进程实证。
**唯一未闭合的是 X6 的第二子句**：全量 L1 的**三项等值成立**（112 套 / 断言总数 3512 / SKIP 5，与起链快照逐项相等），但 26 条 FAIL 里 **15 条不是 provider 月度额度型红**（落在 `phase3m`6 / `phase3o`8 / `phase3t`1 三个**新增红套件**，机制未坐实）。本链**零产品码改动** ⇒ 这 15 条**不是本链引入**，但它们使「FAIL 只允许是 provider 月度额度型红」这一句**字面不成立** ⇒ **本链不判绿、不写 `status=done`**，按 `docs/RELAY-ADAPTATION.md` §7 与 `docs/AGENT-RELAY.md` §2 第 4 步收尾为 **`status=blocked` + `blocked_on` 三条**，交人工裁决。

## 1. 判据总表（X1–X7）

| # | 判据 | 计划文判据式 | 实测 | 判定 | 取样环 |
|---|---|---|---|---|---|
| X1 | 跨链在飞态 · 首环 claim 正面 | 链前探针（别 session 的活 attempt，占 stage 2）在飞时，首环 claim stage 1 成功（`SPAWN_INFLIGHT_CLAIMED` + exit 0；无 `stage_already_spawned` / `SPAWN_REFUSED`） | 探针 `a-20261217-230528-9cee1357`（session `7a6cc984`，stage 2，pid 39376，23:05:28 起 `starting`）在飞时，首环 attempt `a-20261217-230801-30d3d31c`（session `0362e049`，stage 1）**claim 成功落盘**（23:08:00.93），`.spawn-inflight.json` 内**无任何**指向该 attempt 的拒绝记录 | ✅ **成立**（取证口径：字面 `SPAWN_INFLIGHT_CLAIMED` 只在驱动 stdout、不落盘 ⇒ 按结构性形态取样，见环 1 §2 O-2） | 环 1（环 4 复核） |
| X2 | 同 stage 必拒（反面互证） | `inflight-check -Stage 2` ⇒ `SPAWN_REFUSED reason=stage_already_spawned` + exit 5 | 环 1 实测逐字：`SPAWN_REFUSED reason=stage_already_spawned stage=2 sid=7a6cc984-… pid=39376 attempt=a-20261217-230528-9cee1357 state=starting started_at=12/17/2026 23:05:28`，**exit 5** | ✅ **成立** ⇒ 闸门 = **stage 作用域 + session 作用域的或关系**（X1/X2 互证闭合） | 环 1 |
| X3a | B2 句入 prompt | 渲染后的 `next-relay-prompt.txt` 含 `inflight-record -SessionId` + `inflight-check -Stage` 的 B2 句（逐字可引） | 本环复核：`docs/relay/next-relay-prompt.txt` 中该句**命中 1 次**（逐字在位，含 `-State finished, then run relay-lock.ps1 -Action inflight-check -Stage`）；来源 `docs/relay/start-relay.ps1:874`（链外 commit `0f315e1`） | ✅ **成立** | 环 1（环 4 复核） |
| X3b | B2 端到端自闭合 | 每环 attempt `pid>0` 且 `driver_pid>0`；且在**自己 link 仍存活**时 `inflight-check -Stage N` 已为 `none` | 见 §2.1 双 pid 表 + §2.2 时序表：环 1（246952/249028，23:19:44 释放时 link 仍活）· 环 2（401296/383532，23:19:55 claim 在环 1 释放后 11 s）· 环 3（134328/134140，09:50:50 自闭合时 link 仍活，本环 09:53 实测两个 pid **仍在运行**）· 环 4（516696/501192） | ✅ **成立**（四环双 pid 齐备；三段「释放先于退出」有活进程实证） | 环 1/2/3 + 环 4 |
| X4 | 探针零残留 | 环 1 收尾前探针闭合；链尾四阶段在飞全 `none` + 链相关进程 0（**整链回卷后取样**） | 探针侧：23:14:12 闭合（`state=finished`）、pid 39376 已停、stage 2 = `none`（环 1）。链尾侧：本环 09:51 取样 stage 1/2/3 = `SPAWN_INFLIGHT none`；本环 attempt 闭合后 stage 4 亦为 `none`（见 §2.3）。链相关进程 0 这一项**只能在整链回卷后取样**，本环**不可得**（见 §2.4 诚实标注） | ⚠️ **主体成立**（在飞态零残留 · 探针零残留）；「链相关进程 0」子项**本环不可取样**，如实测 | 环 1（探针）+ 环 4（在飞态） |
| X5 | 门禁四表 | guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `action=ok checks=12` | 环 3 实测四表全绿（`=== relay-chain-guard selftest: PASS 46 / 46` · `PASS 237 / FAIL 0` · `PASS 35 / FAIL 0` · `WIRING_CHECK action=ok checks=12`） | ✅ **成立**（注：wiring 绿只证明 **prompt 文件 ↔ `relay-runtime.json` 逐字一致**，不等于启动器已修 ⇒ 开放项 ②） | 环 3 |
| X6 | L1 三项等值 | 112 套 / 断言总数 3512 / SKIP 5；FAIL 全部可归因 provider 月度额度（429，重置 2026-12-27 00:00 +08:00），**不得有非额度型红** | 三项等值 ✅（112 / 3512 / 5，与起链快照逐项相等）；归因子句 ❌（26 FAIL = 10 条 429 铁证 + 1 条疑似未取证 + **15 条非额度型**，落在 3 个新增红套件） | ⚠️ **部分成立**（等值 ✅ / 归因子句 ❌）⇒ **不判绿** | 环 3 |
| X7 | 零产品码改动 + 链内零 git 写 | tracked 改动全为纯新增；`electron/` `src/` `tools/` `resources/` 无改动；链内零 commit/push | 本环 `git status --porcelain --untracked-files=all` **零 tracked 改动**（全部为 `??` 未跟踪新增：计划文 / 台账 / patch / 三份本链产物 + 链前遗留三件）；链内**零 git 写** —— `git log` 在链起点之后只有链外两笔 `0f315e1`(2026-12-17 22:30:28) / `01b521d`(22:30:27)，**均早于起链时刻 23:05:49** | ✅ **成立** | 环 4 |

**总表判定**：6 项成立（X1/X2/X3a/X3b/X5/X7）+ 2 项部分成立（X4 主体成立 · X6 等值成立）⇒ **链的主目标达成**，但**验收判据未全部闭合** ⇒ 终态按 §5 裁决。

## 2. 链尾取样（X3b / X4 / X7）

### 2.1 四环 attempt 双 pid 表（X3b）

| 环 | attempt id | stage | session_id | runtime pid | driver pid | 自闭合时刻 | state |
|---|---|---|---|---|---|---|---|
| 1 | `a-20261217-230801-30d3d31c` | 1 | `0362e049-…` | 246952 | 249028 | 23:19:44.35（`ended_by=0362e049`） | finished |
| 2 | `a-20261217-231955-6607507e` | 2 | `62702c27-…` | 401296 | 383532 | 23:2x（环 1 交棒前自闭合） | finished |
| 3 | `a-20261218-084201-8400bcf8` | 3 | `53b06793-…` | 134328 | 134140 | 09:50:50（`ended_by=53b06793`） | finished |
| 4 | `a-20261218-095103-102c2b2b` | 4 | `15842f1a-…`（= 本环 `RELAY_SESSION_ID`） | 516696 | 501192 | 本环收尾时闭合 | starting→finished |

- 四环全部 `pid>0` **且** `driver_pid>0` ⇒ **X3b 的「双 pid」子句四环齐备**。
- 探针 attempt `a-20261217-230528-9cee1357`（stage 2）亦记双 pid（39376/39376），23:14:12 闭合 ⇒ 探针零残留。

### 2.2 「释放先于退出」的活进程实证（本环新取样的一段）

| 环 | 释放时刻（attempt 转终态） | 释放时 link 是否仍活 | 证据 |
|---|---|---|---|
| 1 | 23:19:44.35（自闭合，`ended_by=0362e049`） | **是** —— 23:2x 实测 driver 249028 与 sidecar 246952 均在运行；环 2 于 23:19:55 claim stage 2（**释放后 11 s**） | 环 1 §5 / 环 2 §2–§3 |
| 2 | 23:2x 自闭合 | **是** —— 环 3 起链后实测 pid 401296 / 383532 仍活（环 2 产物 §3） | 环 2 §3 |
| 3 | **09:50:50**（自闭合，`ended_by=53b06793`） | **是** —— **本环 09:53 实测**：driver 134140（`relay-spawn.ps1 … -Execute -AdoptLock`）与 sidecar 134328（`claude-sidecar … cli`）**仍在运行**，supervisor 133184 亦在 | **本环实测（新增）** |
| 4 | 本环收尾时闭合 | 见 §2.3 | 本环 |

> **口径更正（承环 2 的更正说明）**：环 2 产物 §3 里「提前量 ≫ 11 分钟 / 活到整链回卷」一句已被证伪（环 1 的 driver/sidecar 在 00:06 前已死）。**本环只用分钟级口径**：环 1 的提前量下界 = 「23:19:44 释放」→「23:2x link 仍活」⇒ **分钟级**；环 3 的提前量下界 = 「09:50:50 释放」→「09:53 link 仍活」⇒ **分钟级**。**不重复整链回卷级的表述**。

### 2.3 在飞态链尾取样（X4）

本环开工时实测（`relay-lock.ps1 -Action inflight-check -Stage N`）：

```
SPAWN_INFLIGHT none stage=1 …
SPAWN_INFLIGHT none stage=2 …
SPAWN_INFLIGHT none stage=3 …
SPAWN_REFUSED reason=stage_already_spawned stage=4 sid=15842f1a-70c1-4092-b20d-39b5f5552762 pid=516696 attempt=a-20261218-095103-102c2b2b state=starting started_at=12/18/2026 09:51:03
```

⇒ stage 1/2/3 已释放；stage 4 被**本环自己的 attempt**占着（符合预期，且再次印证「活 attempt 挡同 stage」的闸门口径）。本环收尾时先闭合自己的 attempt，再复核 stage 4 ⇒ 应为 `none`（复核输出不进仓内文件，AGENT-RELAY §15.1；落点是本环最终回复 + §2.1 表）。

### 2.4 「链相关进程 0」子项的诚实标注

- 取样时刻（09:53）仓内/链相关活进程：**环 3 的树（supervisor 133184 · driver 134140 · sidecar 134328）+ 环 4 的树（supervisor 444344 · driver 501192 · sidecar 516696）**，共 2 棵树。
- 这两棵树是**嵌套链**的形态：环 3 的驱动同步等环 4 跑完才退出 ⇒ **环 3 的 link 在环 4 收尾时必然仍活**。
- 「链相关进程 0」只在**整链回卷之后**成立，而回卷发生在**本环 link 退出之后** ⇒ **本环无法取样**（取样铁律 `feedback_relay_verdict_sampling`：链是嵌套的、逐层回卷 ⇒ 链尾态只能由回卷后的观察者取）。
- **本环不谎称已满足该子项**：处置 = ① 本环 attempt 以 B2 自闭合（终态 attempt 永不阻塞）⇒ 阶段占用当场归零；② 两棵树的进程退出由驱动语义保证（环 3 的 attempt 已于 09:50:50 闭合，环 4 闭合后 driver 随即退出）；③ 人工可在回卷后用 `Get-CimInstance Win32_Process` 复核。

## 3. 台账三笔 patch（收尾）

按 `docs/AGENT-RELAY.md` §2 的**新建阶段行三笔配方**（`append_stage` → `stage_session_id` → `stage_done`）逐笔走闸门，各笔独立「取 sha → 写 patch → `-DryRun` → `-Action commit -ExpectSha256`」：

| 笔 | patch 文件 | 意图 |
|---|---|---|
| ① | `docs/relay/c52-stage4-a.json` | `append_stage`（id=4，**只声明 pending**，交付物 = 本文件，acceptance = 判据总表 + 台账收尾 + 开放项登记 + handoff） |
| ② | `docs/relay/c52-stage4-b.json` | `stage_session_id=15842f1a-70c1-4092-b20d-39b5f5552762`（把 current_stage 那一行绑到真正在跑的会话；此刻链仍 running） |
| ③ | `docs/relay/c52-stage4-c.json` | `stage_done=4` + `bump_current_stage=true` + `next_session_id=""`（清空）+ `notes_append` + `ledger_docs_append` + `blocked_on_append`（三条）+ `set_status=blocked` |

- 每笔提交后**重取一次 sha** 再提交下一笔；CAS 全程走闸门，**零裸写**。
- `next_session_id` 清空而非留值：链在末阶段停链（见 §5），不留悬空会话 id。
- `stage_session_id` 与 `set_status` **不在同一笔**（否则闸门判 `stage_session_rebind_not_running` exit 2）—— 三笔分离正是该约束的解法。

## 4. 开放项登记（交人工 · 本链不可处置）

| # | 开放项 | 证据 | 处置面 |
|---|---|---|---|
| ① | **3 个新增非额度红套件**：`phase3m-e2e.cjs`(6) · `phase3o-e2e.cjs`(8) · `phase3t-e2e.cjs`(1) | 环 3 §2.3：phase3m/3o = 趋势面板类（`hasH3=false` / `NO_SVG` / `界面=undefined` 而 MCP 侧有 47 个桶）⇒ **非 provider 现象**；phase3t = 载荷形状不符（期望 `{action,url,tabId,title}`，实测 `{kind,value}`）。相对链前快照（C51 收尾轮）这 3 个套件**当时为绿** ⇒ 属**新增红套件** ⇒ C50 已裁决口径（「等值 **且无新增红套件**」）不满足 ⇒ **X6 不判绿** | 机制**未坐实**（线索：夹具自播种日期 + 界面按相对时间窗取数，**假设未取证**）。处置需改测试/夹具或宿主窗口逻辑 ⇒ **链外写集**，本链零产品码改动目标禁止链内处置 |
| ② | **启动器 `docs/relay/start-relay.ps1:874` 缺前导空格** | 环 1 §7 / 环 2 §5：链外 commit `0f315e1` 把 CLI 分支的 `' (the driver reads …'`（有空格）改成 `'(the driver reads …'`（无空格），而 `tools/relay-wiring-check.cjs:51` 的 `PROMPT_MARKER_END` 带前导空格 ⇒ 启动器新渲染的 prompt 切不掉尾注 ⇒ **下一条 CLI 链的 wiring 必红** | `docs/relay/*.ps1` 属**禁止触碰清单** ⇒ 链内不可修。**注意**：本链环 3 的 wiring **绿**只证明「prompt 文件 ↔ `relay-runtime.json` 逐字一致」（00:07:02 那次恢复期重写 prompt 时把空格补回去了），**不代表启动器已修** ⇒ 不得据绿宣称已解决 |
| ③ | **`phase97-e2e.cjs` 1 条红疑似额度型但未取证** + **额度窗复跑** | 环 3 §2.3：失败断言「发送有明确结果…· bot=""」，形态与额度耗尽一致，但该套件日志**未出现 429/配额文本** ⇒ 不谎称已取证 | `aliyun-maas/qwen3.8-max` 月度额度 **2026-12-27 00:00 +08:00** 重置 ⇒ 该窗口后复跑全量 L1，才能把 X6 的额度归因子句翻成字面判词（并顺带看 ①是否随时间自愈） |

## 5. 终态裁决（`blocked`，不是 `done`）

| 依据 | 条款 |
|---|---|
| `docs/RELAY-ADAPTATION.md` §7 | 「`current_stage >= max_stages` → `status=blocked`」；「全部验收判据成立且门禁绿 → `status=done`」—— **判据未全部成立**（X6 归因子句不成立）⇒ 不满足 `done` |
| `docs/AGENT-RELAY.md` §2 第 4 步 | 全部阶段完成**且 `blocked_on` 无未结项** ⇒ `done`；**其余停链原因 ⇒ `blocked` + `blocked_on_append`** —— 本链有未结项（§4 三条）⇒ `blocked` |
| `docs/relay.json` `stop_conditions` | 「`current_stage > max_stages` with an open `blocked_on` item → `status=blocked`」 |
| 环 3 交棒口令 §6 | 「X6 第二子句未闭合 ⇒ **不得写 `status=done`**；建议 `blocked_on_append` 记 ①②③ + `set_status=blocked` 等人工裁决」 |

⇒ **终态 = `blocked`**，`blocked_on` = §4 的三条开放项；**不写 `done`**（不虚报绿、不冒充全闭合）。
**本链未起下一环**（末阶段 + 停链）：`docs/relay/next-relay-prompt.txt` **保持原样不覆盖**（其 completion rule 里「then start the next link with: …」一行**逐字保留**，wiring 口径不破）；`next_session_id` 由闸门清空；链锁在收尾后释放。

## 6. 纪律自证（本环）

| 项 | 状态 |
|---|---|
| 产品码改动 | **零**（`git status --porcelain --untracked-files=all` 无 ` M`；`electron/` `src/` `tools/` `resources/` 未碰） |
| 装置改动 | **零**（`docs/relay/*.ps1` 只读；台账只经闸门写） |
| git 写 | **零**（无 commit / push / tag / stash / checkout；未用 `git add -A`；链后 `git log` 只有链外两笔 22:30 的 commit） |
| 文件删除 | **零**（未执行任何 rm / Remove-Item；探针辅助目录在链外 `C:\Temp\c52-probe\`，未删也未动） |
| 历史归档件 | `docs/relay/stage-{1,2,3,4}-inventory.md`、`stage-*-c50/c51-*.md` 字节未动；本链产物用链专属名 `stage-N-c52-inventory.md` |
| 链前遗留三件 untracked | `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` **不提交不删**（仍在 `git status` 里） |
| 探针残留 | **零**（探针 attempt 23:14:12 闭合、pid 39376 已停、stage 2 = `none`） |
| L1 全量 | **本环未跑**（红线 9：只有环 3 跑全量 L1；不重复跑旧套件） |
| 台账写 | 走闸门三笔（`-DryRun` → `-Action commit -ExpectSha256`），**零裸写** |
| 链内提问 | 无（新歧义一律登记交人工，见 §4） |

## 7. 交接（人工 · 下一轮做什么）

1. **判据总表**：见 §1（6 成立 + 2 部分成立）；**X6 不得判绿**。
2. **必须由人裁决的一件事**：C50 先例（§`docs/RELAY-ADAPTATION.md` §14.4「C7 = 断言总数与起链快照等值（3512）**且无新增红套件**；唯一红套件 `phase3m-e2e.cjs` 登记为链外既有红」）是否适用于本链的 `phase3m`(6)+`phase3o`(8)+`phase3t`(1) 三个新增红套件 ⇒ 若人按该先例判「等值 + 登记链外既有红」即可翻 `done`，**须在台账 notes 里逐字记下裁决来源与时间**（本链无此裁决 ⇒ 本链只能 `blocked`）。
3. **额度窗复跑**：2026-12-27 00:00 +08:00 之后复跑全量 L1 ⇒ 才能把 X6 的额度归因子句翻成字面判词（顺带看 ①是否随时间自愈）。
4. **开放项 ②**：`docs/relay/start-relay.ps1:874` 的前导空格属**禁止触碰清单** ⇒ 需人工写集豁免；或改 `tools/relay-wiring-check.cjs:51` 的 `PROMPT_MARKER_END`（更抗措辞漂移）。
5. **链台账归档**：本链终态 `blocked` ⇒ `docs/relay.json` 仍是**活台账**，会挡住下一条链的 `start-relay.ps1`（exit 3 `chain_at_stage_cap` / `chain_blocked`）⇒ 人工裁决后需**先归档本台账**（move 到 `docs/relay/ledger-moved-<date>-<batch>.json`，照 C51 收官的做法），再起下一条链。
6. **本链唯一未取样的子项**：「链相关进程 0」—— 整链回卷后人工可复核（§2.4）。

## 8. handoff 指针

- 本链四环产物：`docs/relay/stage-{1,2,3,4}-c52-inventory.md`
- 计划文（真源）：`docs/plan-relay-c52.md`（§4 判据表 · §7 目标确认）
- 台账：`docs/relay.json`（本环三笔 patch 后终态 = `blocked`）
- 链外 handoff：`handoff-ecclaw-relay-c52-closeout-2026-12-18.md`（根目录）

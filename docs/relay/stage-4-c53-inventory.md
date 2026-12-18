# C53 · 环 4 产物 · 收尾判据总表（Y1–Y7）+ 台账回写 + 链尾取样 + 开放项登记

> 链 `relay-chain-20261218-103845`（tag `1218-1038`）· 环 `relay-04of04` · 会话 `703ad71d-10ee-4b25-98ba-101e1066f842`
> 运行时 `cc-haha` · 模型 `MiniMax-M3.1-Flash`（provider 钉 M-Plan 周额度）· 时间窗 2026-12-18 13:12 → 13:2x (+08:00)
> 唯一写集：`docs/relay/stage-4-c53-inventory.md`（本文件）+ `docs/relay/c53-stage4-a/b/c/d.json` + `docs/relay/next-relay-prompt.txt`（**本环未改**，见 §9）
> 证据基座：`docs/relay/stage-1-c53-inventory.md` · `docs/relay/stage-2-c53-inventory.md` · `docs/relay/stage-3-c53-inventory.md`

## 0. 一句话结论

**Y1–Y7 全部成立**（Y1 逐环 wiring 绿 + 标记零手改 · Y2 15 红逐条归因 · Y3 三套件 FAIL=0 且断言守恒 3512 · Y4 门禁四表零退化 · Y5 三项等值且非额度型红 = 0 · Y6 写集纪律 + 零 git 写 · Y7 收尾完备）⇒
**C52 遗留的 X6 缺口（15 条非额度红）已归零，额度归因子句成立** ⇒ 终态 `status=done`；
**但 git commit / push / 台账归档仍是人工验收点**，本链全程零 git 写。

---

## 1. 判据总表（Y1–Y7）

| # | 判据 | 结论 | 关键证据 |
|---|---|---|---|
| **Y1** | 启动器修复端到端 + 逐环 wiring | ✅ | 起链 prompt 的 completionRule 标记 `(the driver reads` 在 `docs/relay/next-relay-prompt.txt` 中**恰好 1 次、零手改**；本环 `node tools/relay-wiring-check.cjs` ⇒ `WIRING_CHECK action=ok checks=12`；启动器修复 `docs/relay/start-relay.ps1:874` 补前导空格是**链外**激活会话所留（`git diff --numstat` = `1 1`，全链唯一一次该文件改动，链内四环均未再碰） |
| **Y2** | 三红套件逐条归因 | ✅ | 环 1 产物 §2：phase3m-e2e 6 红 + phase3o-e2e 8 红 + phase3t-e2e 1 红 = **15/15 断言脆弱**；产品缺陷 0 · 夹具缺陷 0 · 额度型红 0；C52 两个旧假设（夹具日期炸弹 / 界面相对时间窗）双双**证伪**并附证据路径 |
| **Y3** | 红点归零 + 断言守恒 3512 | ✅ | 三套件单跑与全量 L1 均 **FAIL=0**（69 / 44 / 16），断言条数与 C52 红轮**逐项相等** ⇒ 零增删；全量 **112 套 / 断言总数 3512 / SKIP 5** 与起链快照等值 |
| **Y4** | 门禁四表 | ✅ | guard **46/46** · capture **237/0** · ps-decode **35/0** · wiring **checks=12**，与 `docs/plan-relay-c53.md` §5 基线逐项等值，零退化（环 3 实测，本环复核 wiring 仍绿） |
| **Y5** | L1 三项等值 + 非额度型红 = 0 | ✅ | 112 套 / 3512 断言 / SKIP 5 三项等值；剩余 **10 条 FAIL 全为 provider 月度额度型**（`aliyun-maas/qwen3.8-max`，`status=429`，`"Your token-plan 1-month quota has been exhausted. The quota will reset at 12-26 16:00:00 UTC."` = **2026-12-27 00:00 +08:00**）⇒ **非额度型红 = 0**（字面「0 FAIL」待 12-27 后复跑翻判，登记为链外人工项） |
| **Y6** | 写集纪律 + 零 git 写 | ✅ | `git diff --numstat` 仅 7 个 tracked 路径；**产品码零改动**（`electron/` `src/` `resources/` 无一命中）；**零 commit/push/tag/stash/checkout**、零 `git add -A`；**零文件删除**；产物一律链专属名，历史归档件一字未碰（详见 §8） |
| **Y7** | 收尾完备 | ✅ | 台账三笔 patch 落地（`append_stage` → `stage_session_id` → `stage_done`+`bump_current_stage` ⇒ `current_stage=5 > max_stages=4`）+ `set_status=done`（`next_session_id` 清空，无下一环）；四份产物齐；attempt 已闭合、锁已释放；开放项已登记（§10） |

---

## 2. Y1 逐环复核（承 C52 的教训，不虚报）

| 环 | prompt 标记 `(the driver reads` | 手改标记 | wiring | 证据 |
|---|---|---|---|---|
| 1 | 1 次 | 无 | `action=ok checks=12` | 环 1 产物 §7 |
| 2 | 1 次 | 无 | `action=ok checks=12` | 环 2 产物 §3.4 |
| 3 | 1 次 | 无 | `action=ok checks=12` | 环 3 产物 §0 / §4 |
| 4（本环） | **1 次**（Grep 计数 = 1） | **无** | **`WIRING_CHECK action=ok checks=12`**（本环实测） | 本文件 §2 / §9 |

- 环间**只改四类内容**：stage 号 · 产物名 · session uuid · 链专属 STAGE PLAN 行；
  标记本身由**修好的启动器**渲染（`docs/relay/start-relay.ps1:874` 的前导空格）⇒ **C53 是第一条「起链 prompt 零手改标记」的链**，与 C52「每环手改」形成对照。
- 口径提醒（沿用环 1 的诚实标注）：`tools/relay-wiring-check.cjs` **不读** `start-relay.ps1` ⇒ wiring 绿只证明 prompt ↔ descriptor 接线一致；「启动器渲染正确」由**标记恰好一次 + 启动器单点改动 + 链内零触碰**三条独立证据补上。

## 3. Y2 · 三红套件逐条归因（承环 1，摘要）

| 套件 | C52 红 | 归因 | 机制（单根因） |
|---|---|---|---|
| `phase3m-e2e` | 6 | 断言脆弱 6/6 | 宿主 `scanDiskEvents` 先扫全盘再按 `packageId` 过滤（实测 3,116 ms / 45 文件 / 13,228 行 / 12,751 事件 / 33 数据日），套件固定等 1,800 ms ⇒ 必红 |
| `phase3o-e2e` | 8 | 断言脆弱 8/8 | 同上（固定等 2,200 ms）⇒ 同一根因的第二个观测面 |
| `phase3t-e2e` | 1 | 断言脆弱 1/1 | `ecclaw_event_replay(kinds=[page], limit=2000)` 被 3,607 条 page 事件饱和且取 seq **最小**的前 N ⇒ 末条是旧事件（url `8897/sess` 而本轮开的是 `8898/demo`） |

**C52 两个旧假设的证伪**：① 夹具自播种（锚点 = 今天 − 30 天），MCP 侧 day 桶 / 峰值 / +66.7% 断言全 PASS ⇒ **不是夹具日期炸弹**；② 代码里**没有任何相对时间窗**（`scanDiskEvents` 只按 `sinceSeq/untilSeq/sinceAt/untilAt/packageId/pageId/kind` 过滤）⇒ **不是界面相对时间窗**。

## 4. Y3 · 归零与断言守恒

| 套件 | C52 红轮 | 环 2 单跑 | 环 3 全量 L1 | 判定 |
|---|---|---|---|---|
| `phase3m-e2e` | 63 PASS / 6 FAIL | **69 / 0** | **69 / 0** | 归零 · 断言数相等 |
| `phase3o-e2e` | 36 / 8 | **44 / 0** | **44 / 0** | 归零 · 断言数相等 |
| `phase3t-e2e` | 15 / 1 | **16 / 0** | **16 / 0** | 归零 · 断言数相等 |
| 全量 L1 | 112 / 3512 / SKIP 5 | — | **112 / 3512 / SKIP 5** | **守恒 3512** |

修法（环 2，仅套件内）：固定等待改**轮询**（≤30 s，步进 250 ms，等本次汇总结果真渲染；phase3m 的按小时切换额外等「按小时」hint，避免读到上一次的按天 hint）；phase3t B2 改用 B1 已取的 `ecclaw_events_since` **seq 增量**取最高 seq 事件。**零产品码改动、零增删断言**。

## 5. Y4 · 门禁四表（环 3 实测，基线 = 计划文 §5）

| 表 | 命令 | 基线 | 实测 |
|---|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | 46/46 | `=== relay-chain-guard selftest: PASS 46 / 46` |
| capture | `node tools/relay-capture-encoding-selftest.cjs` | 237/0 | `=== 自测结果：PASS 237 / FAIL 0` |
| ps-decode | `node tools/ps-decode-selftest.cjs` | 35/0 | `=== 自测结果：PASS 35 / FAIL 0` |
| wiring | `node tools/relay-wiring-check.cjs` | checks=12 | `WIRING_CHECK action=ok checks=12`（**本环复测仍绿**） |

## 6. Y5 · L1 三项等值 + 红分类

- 跑批：`C:\Temp\ecclaw-verify\runs\2026-12-18T04-11-29-236Z-760876`（`pnpm typecheck` rc 0 · `pnpm build` rc 0 · `node tools/run-gui-suites.cjs` 全 112 套）。
- 尾行逐字：`=== ALL: 3497 PASS / 10 FAIL / 5 SKIP（2 个套件有红）===` · `ZERO: 0` · `缺段: 0` · `豁免: 0` · `SKIP_HEAVY: 0`。
- **10 条 FAIL = 2 个套件**（`agent-guard-e2e` 2/5 · `agent-two-stage-e2e` 3/5），逐条同形：`cardSeen=null` / `cardText=null` / `approved=false` / `exitCode=TIMEOUT` / `before=0 after=0` ⇒ **同一个上游额度事件的下游投影**，铁证：`provider=aliyun-maas api=anthropic-messages model=qwen3.8-max status=429` + `rawError=429: {"code":"Thrott…quota","message":"Your token-plan 1-month quota has been exhausted. The quota will reset at 12-26 16:00:00 UTC."}`。
- **非额度型红 = 0**（C52 同口径为 15 ⇒ 归零）；`phase97-e2e.cjs` 疑似红本环 `PASS=33 FAIL=0`（绿）。

## 7. Y6 · 写集与纪律（本环实测）

`git diff --numstat`（只读）：

```
18	0	README.md                      ← 链外激活会话
29	0	task.md                        ← 链外激活会话
1	0	docs/relay/relay-runtime.json  ← 链外激活会话（M-Plan provider 钉子记录）
1	1	docs/relay/start-relay.ps1     ← 链外激活会话（启动器前导空格修复，全链唯一一次）
30	12	tools/suites/phase3m-e2e.cjs  ← 环 2
14	5	tools/suites/phase3o-e2e.cjs  ← 环 2
6	1	tools/suites/phase3t-e2e.cjs  ← 环 2
```

- **本环对 tracked 文件的改动 = 0**：只写 `docs/relay/c53-stage4-*.json`（纯新增 untracked）· 本产物 · 台账经闸门回写。
- `README.md` / `task.md` / `relay-runtime.json` / `start-relay.ps1` 四处**不在**计划文 §2.5 写集内，但**不是链内任何一环写的** —— 它们由**起链前的激活会话**留下（环 1/环 3 产物已逐项认定）；链内四环的改动**全部**落在声明写集内。
- **零产品码改动**：`electron/` `src/` `resources/` 未出现在 diff 中；`tools/run-gui-suites.cjs` 未碰（其 preflight 缺陷只报告不修，见 §10）。
- **零 git 写**：无 commit / push / tag / stash / checkout，未用 `git add -A` / `git add .`。
- **零文件删除**；历史归档件（`docs/relay/stage-{1,2,3,4}-inventory.md` · `stage-*-c50/c51/c52-inventory.md`）字节未动；链前遗留三件 untracked（`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交不删**。

## 8. Y7 · 收尾完备（台账 + 产物 + 锁）

- 台账（**全程走闸门**，未手改 `docs/relay.json`）：`c53-stage4-a.json`（`append_stage` id=4）→ `c53-stage4-b.json`（`stage_session_id`）→ `c53-stage4-c.json`（`stage_done` + `bump_current_stage` + `ledger_docs_append` + `notes_append`）→ `c53-stage4-d.json`（`set_status=done` + 清空 `next_session_id`）。每笔均 **①取 sha → ②写 patch → ③`-DryRun` → ④`-Action commit -ExpectSha256`**，每提交完一笔重取 sha。
  - 收尾凭据（`LEDGER_COMMITED before=… after=…`）：A `3D7E337B…` → `65E93B0B…`（stages 3→4）· B `65E93B0B…` → `BEE8671D…`（`LEDGER_STAGE_SESSION_REBOUND stage=4 before= after=703ad71d…` + `LEDGER_SESSION_REGISTERED`）· C `BEE8671D…` → `92244C5D…`（`current_stage 4->5`，notes 8→9，`LEDGER_SESSION_ALREADY_REGISTERED`）· D `92244C5D…` → `3FEDC175…`（`LEDGER_NEXT_SESSION_CLEARED before=703ad71d… after=(empty)`，`status=done`）。终态台账 sha256 = **`3FEDC175C9FB2C403BE0B7E5FDDC5AD9BCF5A5FA62262D5C141014C7E9B6C21A`**。
  - `current_stage` 4 → **5**（> `max_stages=4` ⇒ 完成信号，非故障）；`status=done`（闸门校验：四个 stage 全 `done`）。
- 产物四份齐：`stage-1-c53-inventory.md` · `stage-2-c53-inventory.md` · `stage-3-c53-inventory.md` · **本文件**；`ledger_docs` 已追加本文件路径。
- attempt 闭合与锁释放：见 §9。
- **本环不写根目录 handoff 文件**：链内环间交棒件 = 各环 `docs/relay/stage-N-c53-inventory.md` + 台账 note（与环 3 同一口径）；**整链对外的 handoff / commit / push / 台账归档属人工验收点**。

## 9. 链尾取样（按取样铁律：整链收尾后才取）

- 方法：先 `relay-lock.ps1 -Action inflight-record -SessionId 703ad71d-10ee-4b25-98ba-101e1066f842 -State finished` 闭合本环 attempt，再对 **stage 1/2/3/4** 逐个 `inflight-check`，最后枚举链相关进程（`node.exe` / `pwsh.exe` 中命令行含 `relay` 者）。
- 结果：**见 §9.1（本节由本环在取样后追加）**。
- 口径：`tools/run-gui-suites.cjs` 自起的 8897/8898 夹具实例**不算**链相关进程；本链接自身的 supervisor / driver 属「本环的在飞链」，随本链接退出而消失。

### 9.1 取样结果（2026-12-18 13:2x +08:00 实测）

| 取样点 | 命令 | 结果 |
|---|---|---|
| 本环 attempt 闭合 | `relay-lock.ps1 -Action inflight-record -SessionId 703ad71d-10ee-4b25-98ba-101e1066f842 -State finished` | `SPAWN_INFLIGHT_RECORDED attempt=a-20261218-131214-c5a256f6 stage=4 state=finished pid=892544` |
| 环 1 在飞 | `relay-lock.ps1 -Action inflight-check -Stage 1` | `SPAWN_INFLIGHT none stage=1` |
| 环 2 在飞 | `relay-lock.ps1 -Action inflight-check -Stage 2` | `SPAWN_INFLIGHT none stage=2` |
| 环 3 在飞 | `relay-lock.ps1 -Action inflight-check -Stage 3` | `SPAWN_INFLIGHT none stage=3` |
| 环 4 在飞 | `relay-lock.ps1 -Action inflight-check -Stage 4` | `SPAWN_INFLIGHT none stage=4` |
| 链相关进程 | 枚举 `node.exe` / `pwsh.exe` 中命令行含 `relay` 者 | **仅 2 个，且都是本链接自身**：`node.exe` pid **891236** = `tools/relay-supervisor.cjs` · `pwsh.exe` pid **891708** = `docs/relay/relay-spawn.ps1`（两者随本链接退出而消失）。环 3 交棒时记录的上一对（722088/722556）与再上一对（749404/748848）**已不在进程表** ⇒ 上层链树已回卷。`pid 43772` = `mcode-browser\host\relay.mjs`，与本链**无关**（非本仓 relay 装置） |

⇒ **四环在飞全部 `none`**；**链相关进程只剩本链接自己的 supervisor + driver（无孤儿）**；8897/8898 夹具实例属跑批器、不计链相关进程（环 3 已清干净，本环未起跑批）。

## 10. 开放项（交人工，本链不可处置）

| # | 开放项 | 性质 | 交办建议 |
|---|---|---|---|
| 1 | `aliyun-maas/qwen3.8-max` **月度额度**导致全量 L1 的 10 条 FAIL（`agent-guard-e2e` 5 · `agent-two-stage-e2e` 5） | 外部额度，非产品回归 | **2026-12-27 00:00 +08:00**（`12-26 16:00:00 UTC`）重置后复跑全量 L1，才能把 Y5 翻成字面「0 FAIL」 |
| 2 | **夹具与宿主日归档同名副作用**：夹具写 `events-<day>.jsonl.gz`，与宿主 `compressOldLogs` / `sweepDisk` 的按日归档同名（宿主 `listLogFiles()` 只认该命名）⇒ 播种可能覆盖该日宿主归档；夹具又不能改名 | 已知副作用（环 1 登记 / 环 2 转交） | 需产品侧口径（宿主归档命名或夹具目录隔离）⇒ 属链外设计项 |
| 3 | **跑批器 preflight 端口归属缺陷**：`tools/run-gui-suites.cjs` 在 8897/8898 被别的属主占住时 fail-closed 且**不写 `gui-summary.txt`**（2026-12-18 当日四轮 abort） | 报告不修（`tools/run-gui-suites.cjs` 不在写集） | 建议修：preflight 先查属主、端口超时预算 ≥ 60 s（实测夹具就绪需 26 s / 66 s） |
| 4 | **git commit / push / 台账归档** | 人工验收点 | 链内零 git 写；终态台账 `docs/relay.json` 待人工 move 归档（起链腾位） |
| 5 | 链外提醒：启动器 `start-relay.ps1:874` 的修复**尚未 commit** | 人工验收点 | 与 4 同批处理 |

## 11. 本环纪律自证

| 纪律 | 自证 |
|---|---|
| 只落声明写集 | 本环只写 `docs/relay/stage-4-c53-inventory.md` + `docs/relay/c53-stage4-{a,b,c,d}.json`；`docs/relay/next-relay-prompt.txt` **未改**（LAST STAGE：保留含 `then start the next link with` 的 completionRule 行，wiring 复测仍绿） |
| 不重复跑旧套件 | 本环**未重跑**全量 L1、**未重跑**任何旧套件（计划红线 7：只有环 3 跑全量 L1）；全链唯一跑批 = 环 3 一次 |
| 零 git 写 | 未执行任何 `git commit/push/tag/stash/checkout` |
| 零删除 | 未执行任何 `rm` / `Remove-Item`（只做了只读进程枚举） |
| 台账走闸门 | 四笔 patch 全部经 `docs/relay/relay-ledger.ps1`（`-DryRun` 后 `-Action commit -ExpectSha256`），未手改 `docs/relay.json`；一次 CAS 冲突（sha 过期，环 3 在 13:14:53 追加了交棒 note）按配方重取 sha 重试一次成功 |
| 不编造证据 | 本文件每个数字都指到来源（环 1/2/3 产物或本环实测命令输出）；链尾取样为**实测**，未推测 |
| 链内提问 | 无 |

## 12. 交棒指针

- 本环产物（本文件）⇒ 链级收尾；**无下一环**（`RELAY_STAGE=4 == max_stages=4` ⇒ LAST STAGE：不复制 prompt、不起下一环）。
- 下一个动作在**人**手里：① 12-27 额度重置后复跑全量 L1 翻字面判词；② `git commit` / `push`；③ 终态台账 move 归档腾起链位。

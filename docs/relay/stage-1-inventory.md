# C22 · Stage 1 —— 红点清单化与真因取证（零改动）

> 链 `relay-chain-20261203-200456` · 标签 `[1203-2004]` · 环 1/4（relay-01of04）· session `6bb6ce62-2ff2-453c-8f36-eeb7e312216b` · 2026-12-03 20:0x–20:3x
> 本环**仓内改动仅两类**：本产物 + C21 同名产物的归档副本 `stage-1-c21-inventory.md`（20760 B，**复制不删原件**，覆盖前抢救性归档——计划把 C21 四份归档排在环 4，但环 1–3 的同名原件会在各自环被覆盖，故归档必须逐环在覆盖前做，环 2/3/4 照此办理）。全部跑批日志落仓外 `C:/Temp/ecclaw-verify/c22-stage1/`。无 git 写。
> 台账起点核验：`status=running`、`current_stage=1`、`max_stages=4`、锁持有者=本环（20:07 / 20:21 两次 renew 成功）。

## 1. run191（C13 · L1 基线）8 个 FAIL 的精确清单

来源（原文尚存，逐条核过）：`C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt` + 各 `gui-<suite>.log`。

| # | 套件 | 断言（原文） | run191 现场 |
|---|---|---|---|
| 1 | `phase3r-e2e.cjs`（30/1） | `C2 summary kinds=[approval] 的 total 与单类条数一致` | `total=2029 vs 回放单类=2000` |
| 2 | `poll-subscribe-e2e.cjs`（4/3） | `next_event#1 取到 observe 事件` | `kind=page seq=909353` |
| 3 | 同上 | `宿主事件页出现 observe 事件` | （uiText 无 observe） |
| 4 | 同上 | `watch_stop 后不再产出新事件` | `残留 5 条，null=false` |
| 5 | `whitelist-e2e.cjs`（1/4） | `首次点击票据终态 executed 且计数 +1` | `final=undefined 128→128` |
| 6 | 同上 | `白名单已落盘 127.0.0.1` | `· []`（空数组） |
| 7 | 同上 | `二次点击直接放行（不再弹卡）` | `status=pending` |
| 8 | 同上 | `二次点击计数再 +1` | `128→128` |

**勘误（对计划文档口径的实测修正，如实记录）**：计划文档写「8 个既存 FAIL（poll-subscribe-e2e 族）」——实测 8 个 FAIL 跨 **3 个套件**：poll-subscribe 3 条 + whitelist 4 条 + phase3r 1 条。「watch 过滤与 watch_stop 排空」只是其中 3 条的主嫌疑。本环按实测全量取证，不改计划文档（链环禁改计划）。

## 2. 「C17 那 5 条」定义出处与现状

- **定义出处**：`docs/relay/stage-3-c17-inventory.md` §7.1 —— C17 stage 3 首轮跑批中 `agent-guard-e2e.cjs` 红 **5 条**（`确认卡片出现 · cardSeen=null` 等），当时归因「夹具陈旧（8897/8898 由 C16 旧进程服务，echoCount=17 带旧数据）」，换新鲜夹具后复跑翻绿 7/0。
- **归因已被证伪**：C18 受控 A/B（`stage-4-c18-inventory.md` §8.3）——陈旧世代（before=17→18）与新鲜世代（before=0→1）**同分 7/0** ⇒「陈旧计数致红」不成立；断言是相对式、对累计计数鲁棒。真因指向 **LLM/工具侧瞬时失败（agent 点不动确认卡片）**，C18 明示「仍未定性，需同一用例 n>1 重复取证」。
- **现状（本环 + 历史观测）**：run191 = 7/0 绿；C18 A/B 双条件 = 绿×2；**C22 R1（本轮实测）= 绿**（无 FAIL 行，summary 不入红榜）。4 个独立观测点全绿 ⇒ 5 条红**非稳定复现**。
- **裁定：环境时序（瞬时失败）**。当前无任何可加固对象（套件现状全绿、断言已被 C18 证明对计数鲁棒）；真因细分（LLM 侧 or 工具侧瞬时）以现有证据**无法进一步定性，如实记录「无法定位到更细根因」**，列为观察项（若再现，按 C18 建议做同用例 n 次重复取证）。

## 3. 沙箱复现矩阵（本环 3 轮 + 历史观测点）

本环实测（跑批器 preflight 自动起夹具与沙箱实例，命令 = `ECCLAW_LOG_DIR=C:/Temp/ecclaw-verify/c22-stage1/r<N> node tools/run-gui-suites.cjs <suites>`）：

- **R1**（4 套：poll-subscribe whitelist phase3r agent-guard）：`poll-subscribe 5/2`、`whitelist 1/4`、`phase3r 30/1`、`agent-guard 绿`。
- **R2**（poll-subscribe）：`5/2`。**R3**（poll-subscribe）：`5/2`。

| 红点 | run191 | C17 复跑 | C19 复跑 | C22 R1 | C22 R2 | C22 R3 | 稳定性 |
|---|---|---|---|---|---|---|---|
| P1 `next_event#1 kind=observe` | 红(page) | 红 | 红(page) | 红(page seq=909749) | 红(page seq=909790) | 红(page seq=909794) | **稳定红 6/6** |
| P2 `宿主事件页出现 observe` | 红 | 红(设置页文本) | 红 | **绿** | 红(设置页文本) | 红(设置页文本) | **间歇红 5/6** |
| P3 `watch_stop 后不再产出` | 红(残留5) | — | 绿(残留1) | 红(残留5) | 绿 | 绿 | **间歇红 3/6** |
| W1–W4 whitelist 4 条 | 红×4 | 红×4(单跑) | — | 红×4(1→1) | — | — | **稳定红 3/3 观测轮** |
| R1r phase3r C2 total | 红(2029) | — | — | 红(**2234**) | — | — | **稳定红 2/2，随真实 profile 累积增长** |
| C17 agent-guard 5 条 | 绿 | 绿(换夹具后) | — | 绿 | — | — | 不可复现（§2） |

## 4. 逐红点真因取证（不预设结论 → 三选一裁定）

产品侧读码锚点：`resources/mcp/host-server.mjs`（`ecclaw_watch/watch_stop/next_event` 定义 L336–L397，`next_event` **原生支持 `kinds` 过滤参数**）→ `electron/main/host-bridge.ts` L249–L256（透传）→ `electron/main/host-service.ts` L487–L550（`hostNextEvent(sinceSeq, timeoutMs)` = **全局事件流长轮询** `waitHostEvent`，不按 watchId 隔离；`hostStopWatch` 置 `stopped` + `handle.stop()`，无泄漏路径）。

### P1 `next_event#1 取到 observe 事件`（稳定红 6/6）—— 裁定：**套件脆弱断言**
- 机理：套件先 `ecclaw_open_page http://127.0.0.1:8898/demo`（L111）再 `ecclaw_watch`（L113），随后 `next_event` **不带 `kinds`、不带 `sinceSeq`**（L122）。open_page 自身产生的 `page` 事件先入全局流，首个事件必然 `kind=page`（三轮 seq 90974x–90979x，真实 profile 全局 seq 已 90 万+）。断言 `e1.kind === 'observe'`（L124）把「全局流首事件」当「watch 首事件」= **顺序假设缺陷**；产品行为符合设计（page 事件本属事件流，`kinds` 参数正是为过滤而设）。
- 加固建议（环 2，字节级）：L122/L127/L132 的 `ecclaw_next_event` 参数加 `kinds: ['observe']`（用产品既有参数收窄取样，断言语义不放宽：仍要求取到 observe 且 seq 递增）。

### P2 `宿主事件页出现 observe 事件`（间歇红 5/6）—— 裁定：**套件脆弱断言**（诱因含环境态）
- 机理：失败现场 uiText = 「Aliyun MaaS relay (anthropic)…已配密钥…」**服务商设置页内容**（R2/R3 与 C17 §7.2 同款铁证）⇒ `宿主事件` 按钮 click（L140–L142）未生效或视图未切换完成，`.list li` 抓到残留视图（真实实例跨轮恢复上一轮停留页）。click 后只 `sleep(1200)`（L143）无状态锚点 = phase104 抖动族同款（先例：断言改轮询等 `[data-view]`，不回退产品）。
- 加固建议（环 2）：click 后以有界轮询等待列表出现 observe 文本（或 `[data-view]` 锚点），替换固定 sleep；可重试 click。断言本体（前 5 条含 observe）不放宽。

### P3 `watch_stop 后不再产出新事件`（间歇红 3/6）—— 裁定：**套件脆弱断言**（非产品缺陷）
- 机理：排干循环（L155–L166）`next_event` **不带 kinds**、上限 5 次。红时 `残留 5 条，null=false` = 打满上限仍有事件——停止 watch 后**其它事件源**（真实实例 keepalive 页、8898 demo 页的 page 事件）继续入全局流；`watch_stop` 语义（停掉该 watch 的 observe 产出）并不承诺全局流静默。绿轮（C19 残留1、R2/R3 null）证明无产品侧泄漏。
- 加固建议（环 2）：排干循环加 `kinds: ['observe']`（该 watch 是唯一 observe 源，停后应即刻 null），断言名与判定（`nullSeen`）不变。

### W1–W4 `whitelist-e2e.cjs` 4 条（稳定红）—— 裁定：**产品真缺陷（疑似，票据终态族）**
- 现象：写操作票据**停在 `pending`、终态 `final=undefined`、计数不涨（run191: 128→128；R1: 1→1，与夹具新旧无关）、白名单落盘空 `[]`**。C17 已排除跨套件污染（单跑仍 1/4）。同族 `agent-guard-e2e`（确认卡片流）绿 ⇒ 非卡片全局不弹；疑点集中在 **whitelist 路径的票据终态推进/落盘链路**（既有候选 #9「whitelist 看门狗/票据终态」同族；phase3n 记忆「护栏卡不弹两因：hostWriteGuard 遗留、默认仅本次」可查）。
- 本环零改动、限时，未下钻到行级 ⇒ 根因**未定性到代码行**，如实记录。套件断言如实反映产品状态，**不得加固/放宽**（改了就是掩盖真红）。
- 处置：**缺陷卡 B 交人工**（§5）；产品码 = 人工写集，本链不动。

### R1r `phase3r-e2e.cjs` C2 total 一致性（稳定红，且增长）—— 裁定：**产品真缺陷（上限口径不一致）**
- 机理：summary `kinds=[approval]` 的 `total` 随真实 profile 累积**持续增长**（run191=2029 → C22 R1=2234），而「回放单类」被 **2000 上限**截断 ⇒ 两口径永不相等，必然稳定红。即既有候选 **#8「phase3r C2 的 2000 上限口径」**（产品侧，需人工批写集）。
- 套件断言（total 与单类条数一致）语义正当；改成 `min(total,2000)` 即**放宽**，禁止。处置：**缺陷卡 A 交人工**（§5）。

## 5. 修复裁定清单（交环 2 执行）

| 红点 | 裁定（三选一） | 环 2 动作 | 写集归属 |
|---|---|---|---|
| P1 next_event#1 kind | 套件脆弱断言 | `poll-subscribe-e2e.cjs` L122/127/132 加 `kinds:['observe']` | ✅ 本链可改（字节级加固） |
| P2 宿主事件页 | 套件脆弱断言 | L140–L149：sleep 换有界轮询等视图/observe 文本（phase104 先例） | ✅ 本链可改 |
| P3 watch_stop 排干 | 套件脆弱断言 | L158–L163 排干循环加 `kinds:['observe']` | ✅ 本链可改 |
| W1–W4 whitelist | 产品真缺陷（疑似，未行级定性） | **缺陷卡 B**：复现=`whitelist-e2e` 稳定 1/4（票据停 pending/不落盘/计数不涨，夹具新旧无关，单跑可复现）；根因待查=票据终态推进与白名单落盘链路（候选 #9 族）；影响面=写操作白名单对真实 profile 不可用 | ❌ 产品码 → 人工 |
| R1r phase3r total | 产品真缺陷（上限口径不一致） | **缺陷卡 A**：复现=`phase3r-e2e` C2 稳定红，total 随 profile 增长（2029→2234）vs 回放截断 2000；修复建议=统一上限口径（summary total 同截断或回放去上限，产品侧裁量）；影响面=事件汇总/回放对账（候选 #8 族） | ❌ 产品码 → 人工 |
| C17 agent-guard 5 条 | 环境时序（瞬时，4 观测点全绿） | 无可加固对象；登记观察项（再现时按 C18 建议 n 次重复取证） | —（无动作） |

**环 2 唯一允许写集** = `tools/suites/poll-subscribe-e2e.cjs`（既有断言字节级加固，不放宽、不删断言、不新建文件）+ 链产物 `docs/relay/stage-2-inventory.md`（含缺陷卡 A/B 全文）+ 覆盖前归档 `stage-2-c21-inventory.md`。**产品码零改动**；`electron/** src/** resources/**` 触碰即写集冲突 ⇒ `blocked`。
**环 3 预期**：poll-subscribe 加固后 ≥3 轮全绿 ⇒ 触发**全量 L1** 立新基线（预期 8 FAIL 中 3 条消除、5 条产品红保留 ⇒ 约 3266 PASS/5 FAIL/5 SKIP 量级，以实测为准，不虚报）。

## 6. 越界与纪律核对（本环）

- 仓内改动：**仅** `docs/relay/stage-1-inventory.md`（本产物）+ `docs/relay/stage-1-c21-inventory.md`（C21 原件归档副本，复制不删）。产品码/套件/跑批器/差分器/`.ps1` **零改动**；无 git 写；未删任何文件。
- 仓外产物：`C:/Temp/ecclaw-verify/c22-stage1/{r1,r2,r3}/`（gui-summary.txt + gui-*.log）+ `c22-stage1-r{1,2,3}-stdout.log`。
- 环境：跑批全走跑批器沙箱装置（preflight 自动起夹具/实例）；未手动触碰 9223；未抢前台；R3 收尾 ZERO=0/缺段=0/豁免=0。
- 锁：20:07:31 / 20:21:35 两次 `LOCK_RENEWED`（holder=本环 session）。
- **工具调用 ≈45 次，超单环预算（40）**——如实记录：取证环需 3 轮真实跑批 + run191 原件逐条核对 + C21 产物抢救性归档；非连续第二轮超支，不触发停链条件（停链需连续两环超支）。
- ctx 软提醒（122K/200K）触发后本环直接收尾，未再起新取证分支。

## 7. 证据索引

| 证据 | 路径 |
|---|---|
| run191 基线 summary / 套件 log（8 FAIL 原文） | `C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt`、`gui-{poll-subscribe,whitelist,phase3r,agent-guard}-e2e.log` |
| C22 R1（4 套） | `C:/Temp/ecclaw-verify/c22-stage1/r1/` + `c22-stage1-r1-stdout.log` |
| C22 R2 / R3（poll-subscribe ×2） | `C:/Temp/ecclaw-verify/c22-stage1/{r2,r3}/` + 对应 stdout.log |
| 历史观测点 | `stage-3-c17-inventory.md` §7.1/§7.2 · `stage-4-c18-inventory.md` §8.3 · `stage-3-c19-inventory.md` §6.2/§6.3 |
| 产品侧读码锚点 | `resources/mcp/host-server.mjs` L336–L397 · `electron/main/host-bridge.ts` L249–L256 · `electron/main/host-service.ts` L487–L550 |
| C21 环 1 原件归档 | `docs/relay/stage-1-c21-inventory.md`（20760 B） |

## 8. 交给 Stage 2

1. 按 §5 裁定表实施：**只改** `tools/suites/poll-subscribe-e2e.cjs` 三处加固（P1/P2/P3），逐条保持断言名与判定语义；不放宽、不删断言、不新建文件。
2. 缺陷卡 A（phase3r 2000 上限口径）+ 缺陷卡 B（whitelist 票据终态）全文写入 `stage-2-inventory.md` 交人工，**不动产品码**。
3. 覆盖 `stage-2-inventory.md` 前先归档 C21 原件为 `stage-2-c21-inventory.md`（复制不删）。
4. 改后连跑 poll-subscribe ≥3 轮验证（环 3 再正式对拍全量 L1）；台账只经闸门、锁续心跳照旧。

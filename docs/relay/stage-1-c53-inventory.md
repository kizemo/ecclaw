# C53 环 1 · stage 1 取证归因产物

- 链：`relay-chain-20261218-103845`（chain_tag `1218-1038`）
- 本环：link `relay-01of04` · stage `1` · session `61ecb8a2-43c6-452e-9d6b-813db5e7c748`
- 产物：`docs/relay/stage-1-c53-inventory.md`（链专属名，未覆盖任何历史归档件）
- 产物时间：2026-12-18 10:38 → 11:05 (+08:00)
- 写集：本环只写本文件 + 台账 patch（`docs/relay/c53-*.json`）+ `docs/relay/next-relay-prompt.txt`（交棒用）；**零产品码改动、零 git 写、零删除**

---

## §1 一句话结论

三个红套件的 15 条红**全部是断言脆弱**（14 条界面侧「等汇总返回」的固定等待窗口短于磁盘汇总耗时，1 条 phase3t B2 的事件回放被 `limit=2000` 截断后取到了旧事件），
**没有一条是产品缺陷、没有一条是夹具缺陷、没有一条是额度型红**；C52 留下的「夹具日期炸弹」与「界面相对时间窗」两个旧假设在本环**双双证伪**；
修复只需**放宽等待窗口 / 改取样口径**，**不增不删任何断言** ⇒ 断言总数守恒 3512 可达成。

---

## §2 Y2 逐条归因表

红点原文出处：C52 收官轮全量 L1 日志
`C:\Temp\ecclaw-verify\runs\2026-12-18T00-46-52-544Z-193900\`
（`gui-phase3m-e2e.log` / `gui-phase3o-e2e.log` / `gui-phase3t-e2e.log`）。

### 2.1 phase3m-e2e（PASS 63 / FAIL 6）

| # | 断言文本 | 现象（FAIL detail 原文） | 归因类别 | 证据 |
|---|---|---|---|---|
| m1 | 汇总后界面出现「时间序列趋势」面板 | `hasH3=false` | 断言脆弱（等待窗口不足） | §3.1 + §3.3 |
| m2 | 界面趋势显示「按天 · 3 个点」 | `NO_HINT` | 断言脆弱（同上） | §3.1 + §3.3 |
| m3 | 界面趋势显示峰值 | `NO_HINT` | 断言脆弱（同上） | §3.1 + §3.3 |
| m4 | 界面趋势显示末桶较首桶变化 | `NO_HINT` | 断言脆弱（同上） | §3.1 + §3.3 |
| m5 | 界面趋势列出 3 个点且首个桶标注「首个桶，无环比」 | `n=0 last=` | 断言脆弱（同上） | §3.1 + §3.3 |
| m6 | 界面切到按小时后趋势随之切换 | 读到「粒度：按天 · 3 个点 · 峰值 2026/11/20 08:00:00（5 条） · 末桶较首桶 +66.7%」 | 断言脆弱（**决定性反证**：数据与渲染最终都正确，只是晚于断言读取时刻） | §3.1 + §3.3 |

### 2.2 phase3o-e2e（PASS 36 / FAIL 8）

| # | 断言文本 | 现象 | 归因类别 | 证据 |
|---|---|---|---|---|
| o1 | 汇总后出现趋势柱状图 `<svg class="trend-chart">` | `NO_SVG` | 断言脆弱（等待窗口不足） | §3.1 + §3.3 |
| o2 | 趋势图有 aria-label（可访问） | `undefined` | 断言脆弱（同上） | §3.1 + §3.3 |
| o3 | 柱子数量 = 趋势点数 | 柱子=`undefined` 提示=`-1` | 断言脆弱（同上） | §3.1 + §3.3 |
| o4 | 峰值柱高亮（peak class ≥ 1） | `peak=undefined` | 断言脆弱（同上） | §3.1 + §3.3 |
| o5 | 每根柱子都有 hover 提示 `<title>` | `undefined` | 断言脆弱（同上） | §3.1 + §3.3 |
| o6 | 柱子数量与 MCP 汇总点数一致 | 界面=`undefined` MCP=`47` | 断言脆弱（同上） | §3.1 + §3.3 |
| o7 | 柱子 data-count 与汇总计数一致 | 界面=`[]` MCP=`[230,790,210,590,654,612,457,521,346,550,116,59,0,0,0,3,3,5,505,190,234,116,0,407,851,416,0,510,722,82,241,648,0,0,0,0,550,600,0,0,0,0,0,420,125,842,48]` | 断言脆弱（同上；MCP 侧同批数据完全正确） | §3.1 + §3.3 |
| o8 | 柱子 data-start 与汇总桶键一致 | 界面首桶=`undefined` MCP首桶=`2026-11-02T00:00:00.000Z` | 断言脆弱（同上） | §3.1 + §3.3 |

> m1–m6 与 o1–o8 = **同一个根因**（14 条），不是 14 个独立问题。

### 2.3 phase3t-e2e（PASS 15 / FAIL 1）

| # | 断言文本 | 现象 | 归因类别 | 证据 |
|---|---|---|---|---|
| t1 | B2 page 事件载荷是 `{action:open,url,tabId,title}` | 实际 `{"kind":"page","value":{"action":"open","url":"http://127.0.0.1:8897/sess","tabId":15,"title":"ECCLAW 写操作验证页"}}` | 断言脆弱（**截断取样取到旧事件**）：载荷形状全对，但 url 是 phase3m 开过的 `8897/sess`，而本轮 phase3t 开的是 `8898/demo` | §5 |

**分类汇总**：断言脆弱 15/15；产品缺陷 0；夹具缺陷 0；额度型红 0。

---

## §3 机制坐实（界面侧 14 条）

### 3.1 机制

1. 渲染侧点「汇总」⇒ IPC 调 `scanDiskEvents()`。
2. `electron/main/host-events.ts:297` `scanDiskEvents()` **先把整个事件目录的每个文件读完，再逐条按 packageId 过滤** ⇒
   即使带了 `packageId` 过滤，**汇总成本仍等于全盘扫描**（过滤不省 IO）。
3. 磁盘上的事件量随「宿主运行天数」线性增长 ⇒ 汇总耗时也随天数线性增长 ⇒
   断言里写死的固定等待窗口迟早不够。

### 3.2 本环只读探针实测（`C:/Temp/c53-probe-disk.cjs`，只读不写）

扫描目录：`%APPDATA%\ecclaw\host-events`

| 指标 | 实测值 |
|---|---|
| 文件数 | 45（其中 `.gz` 43） |
| 行数 | 13,228 |
| 可解析事件数 | 12,751 |
| 有数据日数 | 33（`2026-11-02` → `2026-12-18`） |
| **整盘扫描耗时** | **3,116 ms** |
| kind 分布 | `observe` 5,723 · `approval` 3,421 · `page` 3,607 |

探针脚本在 `C:\Temp\c53-probe-disk.cjs` / `C:\Temp\c53-probe-fixture.cjs`（链外临时目录，本会话创建，可复跑）。

### 3.3 等待窗口 vs 汇总耗时（硬对照）

| 套件 | 等待窗口 | 代码位置 | 汇总实测耗时 | 判定 |
|---|---|---|---|---|
| phase3m-e2e | `await sleep(1800)` | `tools/suites/phase3m-e2e.cjs` 约 439–466、469–484 行 | 3,116 ms | **1.8 s < 3.1 s ⇒ 必红** |
| phase3o-e2e | `await new Promise(r=>setTimeout(r,2200))` | `tools/suites/phase3o-e2e.cjs` 约 331–353 行 | 3,116 ms | **2.2 s < 3.1 s ⇒ 必红** |
| phase3m/3o 的 MCP 侧同一汇总 | 超时 90,000 ms | `tools/suites/phase3m-e2e.cjs` 的 `send()` | — | **MCP 全绿、界面全红 ⇒ 不是数据问题** |

### 3.4 反证（决定性）

phase3m 第 6 条 FAIL 的 detail 里，界面**最终渲染出的是完全正确的数据**：
「按天 · 3 个点 · 峰值 2026/11/20 08:00:00（5 条） · 末桶较首桶 +66.7%」。
即：数据通、渲染通，只是**晚于断言读取时刻**（第 6 条读到的是上一轮的按天 hint，说明 hour 那次汇总尚未返回）。
⇒ 归因锁定「读取时机」，不是「取数逻辑」，更不是「数据缺失」。

### 3.5 排除「点错按钮」

`src/views/HostEvents.tsx:654` 是全仓**唯一**一个「汇总」按钮（`grep 汇总 src/**/*.tsx` 证实；`Canvas.tsx` 里的「汇总」只在注释里）
⇒ phase3o 用全局 `querySelectorAll('button')` 取首个「汇总」**不会点错**。

---

## §4 证伪记录（C52 两个旧假设双双证伪）

| C52 旧假设 | 证伪证据 |
|---|---|
| **夹具日期炸弹**（播种日随天数老化，掉出 UI 相对时间窗） | 夹具为自播种（`tools/lib/p3m-fixture.cjs` + `tools/fixtures/p3m-fixture-meta.json`，`anchorOffsetDays=30`），本轮 d0=`2026-11-18`、d2=`2026-11-20`；**MCP 侧 day 桶 3 点 / 峰值 / +66.7% 断言全 PASS** ⇒ 夹具供的数据是对的。附证：盘上 `__p3m_trend__` 分属 `events-2026-11-17.jsonl.gz`（昨日轮）与 `events-2026-11-18.jsonl.gz`（本轮），packageId `__p3m_trend__@2026-11-17` / `@2026-11-18` 各 8 条 ⇒ 自播种与跨天不互相干扰的设计成立。 |
| **界面按相对时间窗取数** | 代码里**没有任何相对时间窗**：`scanDiskEvents` 的过滤维度只有 `sinceSeq/untilSeq/sinceAt/untilAt/packageId/pageId/kind`；`summarizeHostEvents`（`host-events.ts:427`）不加窗口；IPC 侧 `electron/main/index.ts:702` 只透传 filter；渲染侧 `src/views/HostEvents.tsx:442 doSummary()` 只传 `{packageId}` + `{bucket}`。 |

---

## §5 phase3t B2 截断取样坐实

- 取样代码：`tools/suites/phase3t-e2e.cjs` 216–222 行
  `after = ecclaw_event_replay({kinds:['page'], limit:2000})` → `latest = after[after.length-1]`。
- `replayHostEvents` 用 `SeqSelector` 保留的是 **seq 最小的前 N 条**（`electron/main/host-events.ts:343` 起）
  ⇒ page 事件累计已 **3,607 条 > 2,000** ⇒ 返回的是**最旧 2,000 条**，`after` 的末条根本不是本轮新事件。
- 铁证：FAIL detail 的 url = `http://127.0.0.1:8897/sess`（**phase3m 开过的页面**），而 phase3t 本轮开的是 `http://127.0.0.1:8898/demo`
  ⇒ 拿到的是历史事件；`action` / `tabId` / `title` 形状全部正确 ⇒ **载荷形状本身没问题，产品无缺陷**。
- 旁证：**同文件 201–204 行已为 B1 做过同样的修正**（改用 `ecclaw_events_since` 的 seq 增量），**B2 漏改**
  ⇒ 修法可直接照抄 B1 的写法，**不增删断言**。

---

## §6 夹具副作用登记（交环 2 处理）

- 夹具写入的文件名 `events-<d0>.jsonl.gz` 与宿主**自己的按日归档文件同名**
  （宿主 `compressOldLogs` / `sweepDisk` 也用 `events-DAY.jsonl.gz`；宿主 `listLogFiles()` 只认 `events-<day>.jsonl(.gz)` 命名）
  ⇒ 播种会**无条件覆盖宿主该日的归档**，可能抹掉该日真实事件的归档。
- 约束：夹具不能随意改名（会破坏宿主归档识别）⇒ 环 2 若要改夹具，必须同时保证宿主侧归档可恢复。
- 本环**未改夹具**（归因不需要），此项作为已知副作用登记，不在本环判定范围内。

---

## §7 Y1 验证：起链 prompt 零手改 + wiring checks=12

| 检查项 | 结果 | 证据 |
|---|---|---|
| `node tools/relay-wiring-check.cjs` | **`WIRING_CHECK action=ok checks=12`**（exit 0） | prompt 文件 ↔ `docs/relay/relay-runtime.json` 的 `spawn_command` 逐字一致 |
| 启动器修复 | 已实施 | `docs/relay/start-relay.ps1:874` 补了 `' (the driver reads'` 的**前导空格**（`git status` 显示 ` M docs/relay/start-relay.ps1`，属链外激活会话留下的改动） |
| 本环 prompt 标记完整性 | `(the driver reads` 出现 **1** 次，未被手改 | `docs/relay/next-relay-prompt.txt` |
| 本环 prompt 头四项 | `RELAY_STAGE=1` / `RELAY_LINK=relay-01of04` / `RELAY_ARTIFACT=docs/relay/stage-1-c53-inventory.md` / `RELAY_SESSION_ID=61ecb8a2-43c6-452e-9d6b-813db5e7c748` | 同上（1–4 行） |
| 链横幅 / 环号 | `| link relay-01of04 |`、`You are relay stage 1 of an unattended relay chain`、命名规则 `this link is relay-01of04, the next one is relay-02of04-<short stage name> [1218-1038]` | 同上（6、7、29 行） |

⇒ **C53 是第一条起链 prompt 不需要任何手改标记的链**：启动器修复已生效，标记由启动器正确渲染。
（链外修复的判定口径：wiring 绿只证明 prompt ↔ runtime 接线一致，**不证明**启动器渲染正确；
本环用 prompt 头 + 标记 + 横幅三处逐项核对补上这一缺口。）

---

## §8 本环纪律自证

| 纪律 | 自证 |
|---|---|
| 零产品码改动 | 本环只读 `tools/`、`electron/`、`src/`、`docs/`；**未写**任何产品文件（`git status` 的 tracked 改动 `README.md` / `docs/relay/start-relay.ps1` / `task.md` 全为**链外激活会话**遗留，非本环） |
| 零 git 写 | 未执行任何 `git commit/push/tag/stash/checkout` |
| 零删除 | 未执行任何 `rm` / `Remove-Item`；临时探针只写 `C:\Temp\`（本会话创建物） |
| 链内产物命名 | 唯一仓内新文件 `docs/relay/stage-1-c53-inventory.md`（链专属名）；历史归档件一字未碰 |
| 台账闸门 | 全部经 `docs/relay/relay-ledger.ps1` 提交，未手改 `docs/relay.json` |
| 证据出处 | 不编造验收证据；本环单跑受阻的事实见 §10，如实登记 |

---

## §9 给环 2 的修复建议（只改等待/取样口径 ⇒ 断言总数守恒 3512）

**允许的写集**（环 2 沿用环 1 的声明写集）：
`tools/suites/phase3m-e2e.cjs` · `tools/suites/phase3o-e2e.cjs` · `tools/suites/phase3t-e2e.cjs` ·
`tools/lib/p3m-fixture.cjs` · `tools/fixtures/p3m-fixture-meta.json` ·
`docs/relay/start-relay.ps1`（仅当坐实启动器缺陷）· `electron/main/host-events.ts` 及直接依赖（仅当坐实产品缺陷）

**建议 1（phase3m，6 条红）**：把 `await sleep(1800)`（约 439–466、469–484 行）改为**轮询式等待**——按「面板出现且 hint 文本非空」判定，
而不是固定睡眠；或至少放宽到 ≥ 6 s（当前整盘汇总实测 3.1 s 且随天数增长）。
**建议 2（phase3o，8 条红）**：把 `await new Promise(r=>setTimeout(r,2200))`（约 331–353 行）改为同一套**轮询式等待**（或 ≥ 6 s）。
**建议 3（phase3t B2，1 条红）**：照抄同文件 201–204 行 B1 的写法，改用 `ecclaw_events_since` 的 seq 增量取本轮新事件，不再用 `limit=2000` 的截断回放取末条。

**约束**：
- **只放宽等待 / 改取样口径，不得增删任何断言** ⇒ 三套件断言条数与总数 3512 必须保持不变。
- 建议环 2 抽一个**共用轮询 helper**（如 `tools/lib/` 下），避免三个套件各写一套不同的等待口径。
- 若环 2 选择动 `electron/main/host-events.ts`（例如让 `packageId` 过滤真正省 IO），须先坐实「过滤前置」不改变返回语义；
  **不建议在环 2 做**，会触碰产品码且风险高于收益——放宽等待即可让 14 条红清零。
- 环 3 跑全量 L1 时须先做**跑批前置清理**（见 §10）。

---

## §10 本环单跑受阻记录（环境性，如实登记）

本环尝试单跑三个套件两次（用于取同链一手证据），**两次都被跑批器的夹具世代 preflight fail-closed 拒绝开跑**，未产出 `gui-summary.txt`：

| 次 | runId | preflight 报错 |
|---|---|---|
| 1 | `2026-12-18T02-46-18-634Z-638444` | 8897「等待端口 8897 超时（20000ms）」+ 8898「端口属主是别的进程（pid=618316）」⇒ 我起的实例 EADDRINUSE 静默死 |
| 2 | `2026-12-18T02-59-23-237Z-645864` | 8897「等待端口 8897 超时（20000ms）」+ 8898「等待端口 8898 超时（20000ms）」；`C:\Temp\ecclaw-verify\fixture-8898.err.log` 留有 `Error: listen EADDRINUSE: address already in use 127.0.0.1:8898` |

**机制**：跑批器 spawn 的夹具实例（`tools/fixtures/fixture-server.cjs` / `fixture-writer.cjs`）**在 preflight 的 20 s 预算内没能就绪**，
而上一轮的夹具进程仍占着 8897/8898 ⇒ 新实例 EADDRINUSE 静默死 ⇒ preflight 拒绝开跑（fail-closed，不写错误基线，这是**正确行为**）。

**处置**：本环已按链内既有操作规则（激活会话 10:53 的先例）停掉自己这两轮遗留的夹具孤儿进程
（pid 650876 `fixture-server.cjs` / 653588 `fixture-writer.cjs`），复查 8897/8898 无监听、electron 主进程数 0，再重试一轮。

**对环 2/环 3 的操作要求（硬）**：
1. 每轮跑批**前**必须确认 8897/8898 空闲：先用 `Get-NetTCPConnection -LocalPort 8897,8898 -State Listen` 找属主，
   若是 `fixture-server.cjs` / `fixture-writer.cjs` 残留则 `Stop-Process -Id <pid> -Force`；**不得**杀无关进程。
2. 跑批后确认 electron 主进程数归零。
3. 跑批器 fail-closed 时**不得**把旧 summary 喂差分器。
4. 环 3 全量 L1 前重复上述清理，否则会整轮作废。

**本环归因证据的出处（不依赖上面两次受阻的单跑）**：
C52 收官轮全量 L1 日志（红点逐条原文）+ 本环只读磁盘探针（3,116 ms 实测）+ 代码级机制坐实（§3、§5 逐行引用）
⇒ 三类证据互相独立且互相印证，归因结论成立。

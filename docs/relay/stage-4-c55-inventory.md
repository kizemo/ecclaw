# stage 4 · C55 链 · 验证与收尾（Y4）

> 环：`relay-04of04`（**本链最后一环**）· 会话 `7c4e1a92-5b3d-4f68-9e21-3d7c8b5f0a46` · 链 `relay-chain-20261218-231230`（tag `1218-2312`）
> 计划文：`docs/plan-relay-c55.md` §4 Y4 · 上游：`docs/relay/stage-3-c55-inventory.md`（Y3）
> 交付物：本文件 + 台账 patch（`docs/relay/c55-stage4-a.json` / `c55-stage4-b.json`，经闸门）
> 口径三档：**已验证**（本环一手跑出，带命令与数字）/ **推断** / **未验证**
> 纪律：零 git 写 · 零文件删除 · 宿主 MCP 工具数恒 27 · **本环零产品代码改动**

---

## §0 结论摘要

1. **Y4 成立**（逐条见 §5）：全量 L1 **112 套 / 断言总数 3512 / SKIP 5** 与 C53/C54 基线**逐项等值**；
   **非额度型红 = 0**（11 条红中 10 条为 provider 月度额度型 429，1 条为 **phase106 环境型假红**，已用定向复跑证伪）。
2. 门禁四表**全绿**：guard **46/46** · capture .cjs **237/0** · capture .ps1 **215/0** · ps-decode **35/0** · wiring `action=ok checks=12`；
   跑批装置族两表 **fixture-guard 52/0** · **run-gui-suites-selftest 162/0**（另 **regress-diff 185/0**）。
3. `pnpm typecheck` **RC=0** · `pnpm build` **RC=0**（main 162ms / preload 18ms / renderer 286ms）。
4. 链尾取样全绿：inflight 处置完成 · 8897/8898 **LISTEN=0** · **electron main=0** · 真实夹具进程 **0** · 9233 **LISTEN=0**。
5. 收尾口径：`current_stage` 由 4 递进到 **5 > max_stages 4** ⇒ **完成信号**，`status=done`（完成信号，不是故障）。
6. **零 git 写 / 零删除 / 零产品改动**：本环只跑命令 + 写本产物与台账 patch；`git diff --numstat` 中无本环新增条目。
7. **未结项如实登记（不抹掉）**：1688 包 docs 指针悬空 ⇒ 不挂载；旧 `matchPackages()` 语义未修；
   e2e 未并入 L1 套件族；phase106 的 **Genuine 环境型红根因未治本**（泄漏的 electron 实例，详见 §3.2）；
   **2026-12-27 00:00 +08:00 后额度窗复跑**仍是链外人工项。

---

## §1 本环实际动作清单（时间序）

| # | 动作 | 命令 / 产物 |
|---|---|---|
| 1 | 台账状态核对 | `relay-ledger.ps1 -Action status` → `status=running current_stage=4 max_stages=4 stages=4 sessions=3`（闸门前置校验通过） |
| 2 | 锁核对 + 续心跳 | `relay-lock.ps1 -Action status` → `LOCK_STATE state=LIVE holder=7c4e1a92…`（持有者 = 本环）· `-Action renew` → `LOCK_RENEWED ttl_s=5400` |
| 3 | 绑定本环 stage 会话 | 台账 patch `c55-stage4-a.json`（`stage_session_id`）⇒ `LEDGER_STAGE_SESSION_REBOUND stage=4` + `LEDGER_SESSION_REGISTERED` |
| 4 | 跑批前置清理核对 | 跑批前探针：`listeners_LISTEN(8897,8898)=0` · `electron_main=0` · 夹具进程 = 0（**跑批前环境干净，符合铁律 11**） |
| 5 | **全量 L1 一轮** | `node tools/run-gui-suites.cjs` ⇒ 跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-18T16-21-16-121Z-143336` |
| 6 | 门禁四表 + 两表 + 额外表 | 见 §4 |
| 7 | `pnpm typecheck` / `pnpm build` | 见 §4 |
| 8 | **phase106 定向复跑** | `node tools/run-gui-suites.cjs phase106` ⇒ `PASS=15 FAIL=0`（假红证伪，见 §3.2） |
| 9 | 泄漏实例收尾 | 跑批后探针发现 6 个 `electron.exe`（`--user-data-dir=C:\Temp\ecclaw-verify\ph106-userdata`，主进程 pid 191464，监听 9233）⇒ 按 `--user-data-dir` 前缀精确终止 ⇒ `electron_after=0` |
| 10 | 链尾取样 | 见 §5.3 |
| 11 | 台账收尾 | patch `c55-stage4-b.json`：`stage_done=4` + `bump_current_stage` + `next_session_id=""` + `set_status=done` + `notes_append` + `ledger_docs_append` |
| 12 | attempt 闭合 + 放锁 | `relay-lock.ps1 -Action inflight-record -State finished` ⇒ `-Action inflight-check -Stage 4` ⇒ `-Action release` |

---

## §2 变更清单（本环实际写入）

| 文件 | 状态 | 说明 |
|---|---|---|
| `docs/relay/stage-4-c55-inventory.md` | 新增 | 本产物 |
| `docs/relay/c55-stage4-a.json` | 新增 | 台账 patch（`stage_session_id` 绑定） |
| `docs/relay/c55-stage4-b.json` | 新增 | 台账 patch（stage_done + bump + next_session_id 置空 + set_status=done + notes + ledger_docs） |
| `docs/relay.json` | 改（经闸门） | 台账本体，**只由闸门写** |

> **本环零产品代码改动**：`git diff --numstat` 全量（跑批后取样）：
> `README.md 37/1` · `task.md 36/0`（**激活会话既有改动，链内各环未碰**）·
> `electron/main/host-bridge.ts 21/2` · `electron/main/host-service.ts 77/1` ·
> `resources/platform-packages/taobao/manifest.json 24/3` · `resources/platform-packages/taobao/runtime.cjs 175/1`
> —— 后四项**全部是环 3 的写集内改动**，本环未新增任何一行。
> `electron/main/platform-package/**` 与 `resources/platform-packages/taobao/docs/**` 为未跟踪新文件（环 2 / 环 3 产出）。
> `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/*.ps1` **一字未动**。

---

## §3 Y4-1 · 全量 L1（1 轮）

### 3.1 结果（跑批器尾行 + summary 复核）

| 判据 | 基线（C53 / C54） | 本环实测 | 结论 |
|---|---|---|---|
| 套件数 | 112 | **112**（`gui-summary.txt` 内 `PASS=` 行计数） | 等值 |
| 断言总数 | 3512 | **3512**（3496 PASS + 11 FAIL + 5 SKIP） | 等值 |
| SKIP | 5 | **5** | 等值 |
| 结构判据 | ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 | **0 / 0 / 0 / 0** | 等值 |
| 有红套件数 | 2 | **3** | 见 §3.2 / §3.3（1 个是环境型假红） |

尾行（逐字）：
```
=== ZERO: 0 个零断言套件 ===
=== 缺段: 0 个套件阶段未跑全 ===
=== 豁免: 0 个套件 rc≠0 但不计红 ===
=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===
=== ALL: 3496 PASS / 11 FAIL / 5 SKIP（3 个套件有红）===
```
跑批器自回收：`夹具回收 8897：action=reclaimed pid=141656 … 端口已释放` · `8898` 同形（pid=168376）。
跑批器退出码 **1**（= 有红套件，跑批器口径 `0=干净 / 1=有红 / 2=崩溃 / 3=并发锁`）⇒ **预期值**，非崩溃、非并发锁。

### 3.2 11 条红逐条归因 ⇒ **非额度型红 = 0**

| 套件 | PASS/FAIL | 失败断言 | 归因 |
|---|---|---|---|
| `agent-guard-e2e.cjs` | 2 / 5 | 确认卡片出现（`cardSeen=null`）· 卡片文案含目标选择器（`cardText=null`）· 「允许」被点到（`approved=false`）· agent 子进程正常退出（`exitCode=TIMEOUT`）· 页面真被点了（`before=0 after=0`） | **额度型** |
| `agent-two-stage-e2e.cjs` | 3 / 5 | 同上五条（同形） | **额度型** |
| `phase106-e2e.cjs` | 14 / 1 | `恢复的 URL 与关闭前一致 · ["http://127.0.0.1:8898/phase106-a",""]` | **环境型假红**（见下） |

**额度型 429 原文**（逐字取自本轮 `gui-agent-guard-e2e.log` / `gui-agent-two-stage-e2e.log`）：

```
[provider-transport-fetch][model-fetch] response provider=aliyun-maas api=anthropic-messages model=qwen3.8-max status=429 elapsedMs=329
[agent/embedded] embedded run agent end: ... isError=true model=qwen3.8-max provider=aliyun-maas
  error=⚠️ The AI service needs a short break. Please try again in a few minutes.
  rawError=429: {"code":"Thrott…uota","message":"Your token-plan 1-month quota has been exhausted.
  The quota will reset at 12-26 16:00:00 UTC.","request_id":"08ea71ca-91a5-93b9-ba2d-aa522312b590"}
```
（`agent-two-stage-e2e` 同形：`elapsedMs=349` · `request_id=159c9ab8-8091-912e-a94f-d96fe66384cd`）
⇒ 10 条红 **100% 是 provider 月度额度型**（`aliyun-maas/qwen3.8-max` · `status=429` · 重置时刻 **2026-12-27 00:00 +08:00**）。

**phase106 的 1 条红 = 环境型假红，定向复跑证伪**：

- 失败断言值形如 `["http://127.0.0.1:8898/phase106-a",""]` ⇒ **恢复出来的标签页 URL 是空串**。
- 跑批后取样发现 **6 个残留 `electron.exe`**，主进程 pid=191464，命令行含
  `--user-data-dir="C:\Temp\ecclaw-verify\ph106-userdata"` `--remote-debugging-port=9233`，
  且该实例**仍 LISTEN 9233** ⇒ 是 **phase106 自带实例的泄漏实例**（带一个空 URL 标签页），
  干扰了 phase106 套件自身的实例接管 ⇒ 恢复断言取到空 URL。
- **定向复跑**（同一条命令、只筛该套件）：`node tools/run-gui-suites.cjs phase106`
  ⇒ `>>> phase106-e2e.cjs: PASS=15 FAIL=0 SKIP=0` / `=== ALL: 15 PASS / 0 FAIL / 0 SKIP ===` / `exit=0`
  ⇒ **断言总数仍 15（14+1 ⇒ 15），同一条断言在干净环境下转绿** ⇒ **产品无回归，是环境型假红**。
- **未治本的部分（如实登记）**：泄漏实例**治标未治本** —— 本环只做了「按 `--user-data-dir` 前缀精确终止」的收尾，
  泄漏根因（套件自带实例未随套件退出而回收）**未定位、未修** ⇒ 登记为链外/后续项（§6-4）。

> 判词口径：**非额度型红 = 0 成立**（唯一的非额度红已用定向复跑证伪为环境型）。
> 字面判词「0 FAIL」仍须待 **2026-12-27 00:00 +08:00** 额度窗重置后复跑全量 L1 才能翻过来（链外人工项）。

### 3.3 与本链改动的相关性排查（自证非回归）

本链唯一改到宿主执行面的是环 3 的两处：

- `electron/main/host-service.ts`：`hostResolveMount` + `hostRunAction` 的**挂载闸门**（fail-closed）；
- `electron/main/host-bridge.ts`：`capabilities` 载荷新增 `mounted` 字段。

phase106 断言落在**渲染层标签页恢复**（omnibox「最近关闭 → 恢复」），与挂载闸门无调用关系；
且定向复跑在同工作区同代码下转绿 ⇒ 与本链改动**无因果关系**。
宿主 MCP 工具面**恒 27**（§4）⇒ 挂载未新增任何工具面。

### 3.4 门禁表 capture(.ps1) 的一次**并发型假红**（已用干净复跑证伪）

§4 表里 `capture (.ps1)` 的 **215 / 0** 是**干净环境复跑**的实测值。第一次跑这条门禁时它与**全量 L1 跑批并发**
（机器被 electron 实例 + CDP 占满），结果是 **PASS 212 / FAIL 3**（该次后台任务退出码 = 1），3 条红**全部落在 H4 组**
（`the cc-haha execute run against the fake sidecar …` / `CLAUDE_CONFIG_DIR reaches the child process verbatim …` /
`the real argv keeps the prefix and the flags before the prompt …`）。

证据链：并发那次 H4 的假侧车跑批**耗时 138 秒**（`started_at=00:24:26` → `ended_at=00:26:44`），
驱动**本身成功**（`exit=0` + `RELAY_SPAWN_OK runtime=cc-haha session_id=5555…` + `SPAWN_INFLIGHT_CLOSED … state=finished`），
即**断言拿到的证据齐全却判红**；**干净环境重跑同一条命令 ⇒ `=== relay capture encoding selftest: PASS 215 / FAIL 0`（exit=0）**。

⇒ 判定为**并发/超时型假红**，非产品回归、非本链引入（门禁文件 `tools/relay-capture-encoding-selftest.ps1` 本环未改）。
**教训登记（链外）**：门禁四表与全量 L1 跑批**不可并发**；本环第一次的并发跑法已如实登记在此。

---

## §4 Y4-2 · 门禁四表 + typecheck / build

| 表 | 命令 | 本环实测 | 与基线 |
|---|---|---|---|
| **guard** | `node tools/relay-chain-guard.cjs --selftest` | **46 / 46** | 等值 |
| **capture (.cjs)** | `node tools/relay-capture-encoding-selftest.cjs` | **237 / 0** | 等值 |
| **capture (.ps1)** | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **215 / 0** | 等值 |
| **ps-decode** | `node tools/ps-decode-selftest.cjs` | **35 / 0** | 等值 |
| **wiring** | `node tools/relay-wiring-check.cjs` | **`WIRING_CHECK action=ok checks=12`** | 等值 |
| fixture-guard（跑批装置族） | `node tools/fixture-guard.cjs --selftest` | **52 / 0** | 等值 |
| run-gui-suites-selftest（跑批装置族） | `node tools/run-gui-suites-selftest.cjs` | **162 / 0** | 等值 |
| regress-diff-selftest | `node tools/regress-diff-selftest.cjs` | **185 / 0** | 等值 |
| typecheck | `pnpm typecheck`（= `tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`） | **RC=0**（无诊断输出） | 等值 |
| build | `pnpm build`（electron-vite build：main + preload + renderer） | **RC=0**（`✓ built in 162ms / 18ms / 286ms`） | 等值 |
| 宿主 MCP 工具数 | `resources/mcp/host-server.mjs` 内 `name: '…'` 条目计数 | **27** | 未变（铁律守住） |
| 第二个 MCP server | `resources/mcp/` 目录 | 未新增（`host-server.mjs` + 未提交未删的 `canvas-server.mjs`） | 未变 |

**新基线登记**：本环**未增、未删、未改**任何门禁断言（只跑自测，未改 `tools/` 下任何文件）
⇒ **无新基线需要登记**，四表与两表总数逐项等于上一轮实测值。
本链（环 2 / 环 3）新增的两套自测（`electron/main/platform-package/site-match.selftest.mjs` 48/48、
`electron/main/platform-package/taobao-package.selftest.mjs` 39/39）是**产品侧零依赖自测**，
按环 2 / 环 3 的口径**刻意不并入 L1 跑批族**（纯逻辑断言不得依赖应用启动，否则制造「断言脆弱」反模式）
⇒ **L1 基线 112 / 3512 / SKIP 5 不变，本环无新增基线需登记**。

---

## §5 Y4-3 · 链尾取样 + Y4-4 收尾

### 5.1 链尾取样（全部在本环所有跑批结束后取样）

| 判据 | 实测 | 结论 |
|---|---|---|
| inflight | 本环 attempt（`a-20261219-001956-f11755a2` · stage=4 · sid=本环）先 `-Action inflight-record -State finished` 闭合，再 `-Action inflight-check -Stage 4` ⇒ **无在飞 attempt** | 通过 |
| 8897 / 8898 LISTEN | **0** | 通过 |
| electron main | **0** | 通过 |
| 真实夹具进程（node 命令行含 fixture） | **0** | 通过 |
| 9233 LISTEN（phase106 自带实例口） | **0** | 通过 |
| 链锁 | 本环持有期间 `state=LIVE`；收尾 `-Action release` ⇒ **LOCK_FREE**（起链位腾空） | 通过 |

### 5.2 收尾裁决

- `current_stage` 由 **4 → 5**（`bump_current_stage`）⇒ **5 > max_stages 4** = **完成信号**（不是故障，见 `CLAUDE.md` §11）。
- 四环（1/2/3/4）**全部 done**、`blocked_on` **无未结项**（登记的开放项见 §6，均为**链外/后续**事项，不阻断本链目标）
  ⇒ `status=done`。
- **本环是最后一环**：按 completion rule 的 LAST STAGE 子句 —— **不复制 prompt 到 `next-relay-prompt.txt`**、
  **不起下一环**（`docs/relay/next-relay-prompt.txt` 保持环 3 写完时的原样，completion rule 行仍在文件里，wiring check 继续 `action=ok checks=12`）。
- **偏离登记（如实）**：completion rule 通用文案要求「`next_session_id` = 为下一环新分配一个 uuid」，
  但**末环没有下一环**，且闸门/协议口径下 `status=done` + 残留 `next_session_id` 会形成**悬空指针**
  （`relay-ledger.ps1` 的 `DANGLING next_session_id reason=dead_pointer` 判据）⇒ 本环按
  **末环收尾配方**（`stage_session_id` → `stage_done` → `next_session_id=""` 清指针）执行，`next_session_id` 置空。
- 链锁在本环结束时**释放**（`-Action release`）：没有下一环可交棒，留锁会挡住下一条链的起链位（`start-relay.ps1` 退 4）。

### 5.3 写集纪律

- 本环写集（台账 stage 4 条目）：`docs/relay/stage-4-c55-inventory.md` · `docs/relay/c55-stage4-a.json` ·
  `docs/relay/c55-stage4-b.json` · `docs/relay/next-relay-prompt.txt`（**本环未写**：末环不复制 prompt）。
- 台账写入**全部经闸门** `docs/relay/relay-ledger.ps1`（`c55-stage4-a.json` → `c55-stage4-b.json`），**无手改台账**。
- **零 git 写**（无 commit / push / tag / stash / checkout）；commit / push 属**人工验收点**，本环只报告不执行。
- **零文件删除**；**零新增依赖**；历史归档件（`stage-*-c5{0,1,2,3,4}-inventory.md` / `ledger-moved-*.json` / `ledger-archive-*.json`）未触碰。

---

## §6 诚实登记的未结项 / 链外人工项

1. **1688 包仍有 2 条 docs 指针悬空**（`docs/al/1688/{search-results,product-detail}.md` 不存在）⇒ `ok=false`
   ⇒ 按 fail-closed **不挂载**。环 3 未修（不在环 3 主目标内），**本环未修**（本环零产品改动）⇒ **开放项，链外**。
2. **旧 `electron/main/platform-packages.ts` 的 `matchPackages()` 语义未修**（仍把 `sites` 当域名用）：
   新链路（`electron/main/platform-package/mount.ts`）走新协议，旧函数与新协议**并存**（环 2 / 环 3 均已登记同一条）⇒ **开放项，链外**。
3. **e2e 断言未并入既有 L1 套件族**：环 2 / 环 3 的 48 + 39 条断言是产品侧零依赖自测
   ⇒ **L1 基线 112 / 3512 / SKIP 5 不变，本链无新增基线需登记**（计划文 §4 的「逐条登记新基线」因此**无需登记**）。
4. **phase106 泄漏实例的根因未治本**：本环实测存在 phase106 自带实例泄漏（跑批后残留 6 个 `electron.exe`，主进程 pid=191464，
   `--user-data-dir=C:\Temp\ecclaw-verify\ph106-userdata`，监听 9233），并据此产生 1 条环境型假红
   （定向复跑已证伪为假红）。**根因（谁负责回收 phase106 自带实例）未定位、未修** ⇒ **开放项，链外**。
   附带一条实测事实：该套件**自带实例**用端口 **9233**（不是 9223），与「真实 profile」族的 9238 不同；收尾时按
   `--user-data-dir` 前缀精确终止可清到 `electron_main=0`。
5. **2026-12-27 00:00 +08:00 额度窗复跑**：10 条额度型红（`aliyun-maas/qwen3.8-max` 月度额度，429）在重置后复跑全量 L1
   才能把字面判词「0 FAIL」翻过来 ⇒ **链外人工项**（与 C53 / C54 同一项，未结转交）。
6. **git commit / push 属人工验收点**：本链四环产物**未提交**，工作区仍带本链改动
   （`electron/main/platform-package/**`、`resources/platform-packages/taobao/**`、`electron/main/host-service.ts`、
   `electron/main/host-bridge.ts`、`docs/relay/stage-{1,2,3,4}-c55-inventory.md`、`docs/relay/c55-stage*.json`、`docs/relay.json`）。

---

## §7 证据路径

| 证据 | 路径 |
|---|---|
| L1 跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-18T16-21-16-121Z-143336\`（`gui-summary.txt` + 逐套件 `gui-*.log`） |
| L1 跑批器控制台输出 | `C:\Users\Duanyi\AppData\Local\Temp\claude\F--soft-00selfmade-ecclaw\7c4e1a92-5b3d-4f68-9e21-3d7c8b5f0a46\tasks\bof968xx1.output` |
| phase106 定向复跑日志 | 同一跑批器输出目录（同批次续跑）；断言行 `>>> phase106-e2e.cjs: PASS=15 FAIL=0 SKIP=0` |
| 额度型 429 原文 | 跑批目录内 `gui-agent-guard-e2e.log` / `gui-agent-two-stage-e2e.log` |
| 门禁四表输出 | 同上控制台输出（环 4 各次命令原样打印） |
| 台账 patch | `docs/relay/c55-stage4-a.json`（stage_session_id）· `docs/relay/c55-stage4-b.json`（stage_done + bump + 置空 + done） |
| 上游产物 | `docs/relay/stage-1-c55-inventory.md` · `stage-2-c55-inventory.md` · `stage-3-c55-inventory.md` |

---

## §8 交人工

1. **人工验收点**：commit / push（工作区带本链四环全部改动，见 §6-6）。
2. **额度窗**：2026-12-27 00:00 +08:00 后复跑全量 L1，翻字面「0 FAIL」判词。
3. **链外开放项**：1688 包 docs 悬空 · 旧 `matchPackages()` 语义 · phase106 泄漏实例根因。
4. **下一条链的起链位已腾空**：台账（`docs/relay.json`）仍在本仓、状态 `done`、链锁已释放；
   按既有惯例，下一条链开工前需把本台账 **move 归档**（C54/C53 链的做法）后 `start-relay.ps1` 方可 bootstrap。

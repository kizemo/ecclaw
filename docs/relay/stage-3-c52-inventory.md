# C52 · 环 3 产物 · 门禁四表（X5） + L1 三项等值（X6）

> 链 `relay-chain-20261217-230548`（tag `1217-2305`）· 环 `relay-03of04`（**stage 3 的第 3 次 attempt**）· 会话 `53b06793-14e7-4070-b972-fdc58c00ec99`
> 运行时 `cc-haha` · 模型 `MiniMax-M3.1-Flash` · 时间窗 2026-12-18 08:41 → 09:5x (+08:00)
> 唯一写集：`docs/relay/stage-3-c52-inventory.md`（本文件）+ 台账 patch 文件 + `docs/relay/next-relay-prompt.txt`（推进用）
> 判据取样点：X5（门禁四表）· X6（全量 L1 三项等值）；X1/X2/X3a 由环 1 取样、X3b 由环 1/2/3 分段取样、X4/X7 由环 4 收尾取样

## 0. 一句话结论

**X5 成立**（门禁四表全绿：guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `action=ok checks=12`）。
**X6 部分成立**：**三项等值成立**（112 套 / 断言总数 **3512** / SKIP **5**，与起链快照逐项相等）；但 **X6 第二子句「FAIL 只允许是 provider 月度额度型红」不成立** —— 26 条 FAIL 中 **10 条有 429 铁证**（额度型）、**1 条疑似额度型但日志无 429 文本**（phase97）、**15 条非额度型**（`phase3m` 6 + `phase3o` 8 + `phase3t` 1）。本链 **零产品码改动** ⇒ 这 15 条不是本链引入的回归，但它们相对链前快照（phase3m/3o/3t 当时为绿）属 **新增红套件**，故按 C50 已裁决口径（「断言总数与起链快照等值 **且无新增红套件**」）**也不判绿**。⇒ **本环不虚报绿**：X6 记「等值成立 / 额度归因子句不成立」，3 个新增非额度红套件登记为链外开放项交人工裁决。

## 1. 门禁四表（X5）✅ 全绿

| 表 | 命令 | 判据 | 本环实测（2026-12-18 08:4x） |
|---|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | 46/46 | `=== relay-chain-guard selftest: PASS 46 / 46` ✅ |
| capture | `node tools/relay-capture-encoding-selftest.cjs` | 237/0 | `=== 自测结果：PASS 237 / FAIL 0` ✅ |
| ps-decode | `node tools/ps-decode-selftest.cjs` | 35/0 | `=== 自测结果：PASS 35 / FAIL 0` ✅ |
| wiring | `node tools/relay-wiring-check.cjs` | `checks=12` | `WIRING_CHECK action=ok checks=12` ✅ |

四项与起链快照（计划文 §5「门禁基线 · guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `checks=12`」）**逐项等值**。

### 1.1 wiring 由红转绿：成因（承前一 attempt §1.1，本环复核成立）

- 环 1（23:1x）/ 环 2（23:2x）取样 wiring = **红** `WIRING_CHECK action=fail code=render_mismatch`；原因不在本链：`docs/relay/start-relay.ps1:874` 把 `$spawnCommandPrompt` 与 `'(the driver reads …'` **直接相连（缺前导空格）**，而 `tools/relay-wiring-check.cjs:51` 的 `PROMPT_MARKER_END = ' (the driver reads'`（带前导空格）⇒ 起链渲染的 prompt 命令行切不掉尾注 ⇒ `extractPromptCommand` 返回整行 ⇒ 与 `docs/relay/relay-runtime.json` 的渲染值不等 ⇒ `render_mismatch`。
- 变的是 **prompt 文件**（`.gitignore` 挡，不进 `git status`）：2026-12-18 00:07:02 那次 429 恢复期重写 prompt 时把空格补回去了 ⇒ **同一份仓内代码、同一台机器，prompt 形态在 23:20 与 00:08 之间变了**（前一 attempt 的两条 sidecar 命令行逐字对比已坐实）。
- **「wiring 绿」的准确含义**：它证明 **prompt 文件 ↔ `relay-runtime.json` 的 `spawn_command` 逐字一致**；该检查**只读这两个文件，从不读 `start-relay.ps1`** ⇒ **绿 ≠ 启动器已修**。

### 1.2 链外开放项（本环新增登记 · 未修）

`docs/relay/start-relay.ps1:874` 仍缺那个前导空格（`git status` 零 tracked 改动 ⇒ 字节未动）⇒ **下一条由启动器起链的 CLI 链，其 prompt 仍会渲染成无空格形态 ⇒ 该链的 wiring 必红**。修哪一侧属链外裁决（`docs/relay/*.ps1` 与 `tools/` 本链只读）。本环**不把「wiring 绿」升级成「启动器已修」**。

## 2. 全量 L1 跑批（X6）

### 2.1 跑批配置（本环实测）

| 项 | 值 |
|---|---|
| 命令 | `pnpm -s run typecheck`（rc 0）→ `pnpm -s run build`（rc 0，1.04s）→ `node tools/run-gui-suites.cjs` |
| 跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-18T00-46-52-544Z-193900` |
| 汇总文件 | 同目录 `gui-summary.txt`（逐套件 PASS/FAIL/SKIP） |
| 起止 | 2026-12-18 08:46 → 09:52（+08:00），L1_EXIT=1（因红退出） |
| 夹具实例 | 跑批器自起 8897 pid 197616 / 8898 pid 200004（**跑批器自有夹具装置，非本链进程**，X4 链尾取样时不计入链相关进程） |

### 2.2 三项等值（X6 第一子句）✅

| 项 | 起链快照 | 本环实测 | 等值 |
|---|---|---|---|
| 套件数 | 112 | **112** | ✅ |
| 断言总数 | 3512 | **3512**（PASS 3481 + FAIL 26 + SKIP 5） | ✅ |
| SKIP 数 | 5 | **5** | ✅ |

### 2.3 红套件明细与归因（26 条 FAIL / 6 个套件）

| 套件 | PASS | FAIL | 归因 | 证据 |
|---|---|---|---|---|
| `agent-guard-e2e.cjs` | 2 | 5 | **额度型 ✅** | 套件日志内 `status=429` · `429: {"code":"Thrott…uota","message":"Your token-plan 1-month quota has been exhausted. The quota will reset at 12-26 16:00:00 UTC"}` · `transient same-model retry 1/9` → agent 子进程 TIMEOUT ⇒ 卡片不出现（cardSeen=null / cardText=null / approved=false / 页面未被点） |
| `agent-two-stage-e2e.cjs` | 3 | 5 | **额度型 ✅** | 同日志族 `429` + `throttle` 文本 |
| `phase97-e2e.cjs` | 32 | 1 | **疑似额度型（未取证）** | 失败断言「发送有明确结果（真实回复或显式失败，不静默吞掉）· bot=""」⇒ 形态与额度耗尽（无回复）一致，但该套件日志**未出现 429/配额文本** ⇒ **不谎称已取证**，登记为「未取证疑似」 |
| `phase3m-e2e.cjs` | 63 | 6 | **非额度型 ❌** | 趋势面板类：`hasH3=false` / `NO_HINT` / `NO_SVG` / `界面=undefined MCP=47`；MCP 侧**有** 47 个桶（键自 `2026-11-02T00:00:00.000Z` 起）⇒ 界面取不到趋势 ⇒ **非 provider 现象**（数据在、界面不渲染） |
| `phase3o-e2e.cjs` | 36 | 8 | **非额度型 ❌** | 同族：趋势柱状图 `NO_SVG` / `peak=undefined` / `柱子=undefined` / `界面=undefined MCP=47` / `界面首桶=undefined MCP首桶=2026-11-02T00:00:00.000Z` ⇒ 与 phase3m **同一趋势渲染族** |
| `phase3t-e2e.cjs` | 15 | 1 | **非额度型 ❌** | 「B2 page 事件载荷是 `{action:open,url,tabId,title}`」vs 实测 `{"kind":"page","value":{"action":"open","url":…,"tabId":15,…}}` ⇒ **载荷形状不符**，与额度无关 |

### 2.4 额度型铁证（逐字）

```
[provider-transport-fetch] [model-fetch] response provider=aliyun-maas api=anthropic-messages
  model=qwen3.8-max status=429 elapsedMs=360
429: {"code":"Thrott…uota","message":"Your token-plan 1-month quota has been exhausted.
      The quota will reset at 12-26 16:00:00 UTC.","request_id":"8149c313-…"}; Retry-After: …
```

`12-26 16:00:00 UTC` = **2026-12-27 00:00 +08:00** —— 与计划文/台账记的 **`aliyun-maas/qwen3.8-max` 月度额度重置时刻**逐字一致 ⇒ 这 10 条红属**外部额度型红**，非产品回归。

### 2.5 非额度型 15 红的归因边界（如实登记）

- **能坐实的**：它们**不是** provider 额度现象（phase3m/phase3o 的 MCP 数据在场、数据键自 2026-11-02 起；phase3t 是载荷形状不符）；**也不是本链引入**（本链零产品码改动 ⇒ 字节层面不可能引入）。
- **不能坐实的**：**具体机制未定位**。最接近的线索是「链外的 phase3m 夹具日期炸弹处置（`e8feb44` / `ba4d0e9`，夹具自播种）」与「界面趋势面板按**相对时间窗**取数」这一形态组合 —— 若自播种把事件日期写成 **2026-11-02 … 2026-11-20** 的固定值，则随墙钟推进（今日 2026-12-18）该数据落到窗口之外 ⇒ 界面空 ⇒ 红。**这是假设，未取证**，故本环**只登记现象与线索**，不下结论。
- **相对链前快照的定位**：链前最近一次全量实测（C51 收尾轮）= 10 红且**全部额度型**，phase3m / phase3o / phase3t **当时为绿** ⇒ 这 3 个套件属**新增红套件**，与 C50 已裁决口径（「等值 **且无新增红套件**」）冲突 ⇒ **X6 第二子句不成立**。

### 2.6 判定

| 子句 | 判定 |
|---|---|
| 三项等值（112 套 / 断言 3512 / SKIP 5） | ✅ **成立** |
| FAIL 全部可归因 provider 月度额度、不得有非额度型红 | ❌ **不成立**（15 条非额度型，落在 3 个新增红套件） |

⇒ **X6 = 部分成立**，本环**不判绿**，3 个新增非额度红套件登记为**链外开放项**（处置需改测试/夹具或宿主窗口逻辑 ⇒ 属链外写集，本链零产品码改动目标禁止链内处置）。

## 3. 本环 attempt 与双 pid（X3b · 环 3 部分）

| 项 | 实测值 |
|---|---|
| attempt id | `a-20261218-084201-8400bcf8` |
| stage / session_id | `3` / `53b06793-14e7-4070-b972-fdc58c00ec99`（= 本环 `RELAY_SESSION_ID`） |
| runtime pid | `134328` · `claude-sidecar-x86_64-pc-windows-msvc.exe` · **活** |
| driver pid | `134140` · `pwsh.exe … relay-spawn.ps1 … -Execute -AdoptLock` · **活** |
| 双 pid 合证 | `pid>0` 且 `driver_pid>0`，两 pid 同时存活 ⇒ 真双 pid |
| state / started_at | `starting` / `2026-12-18T08:42:00+08:00`（取样时刻） |
| stage 3 占用实证 | `relay-lock.ps1 -Action inflight-check -Stage 3` ⇒ `SPAWN_REFUSED reason=stage_already_spawned`（exit 5）⇒ 本环 attempt 确实占着 stage 3 |

## 4. 环 2 交棒复核：重启后不可再取证（如实登记）

- 环 2 交棒要求环 3 立刻复核「**环 2 的 link 活着而 stage 2 已释放**」（`inflight-check -Stage 2` ⇒ `none` + pid `401296`/`383532` 仍活）。
- 本环实测：`inflight-check -Stage 2` ⇒ **`SPAWN_INFLIGHT none stage=2`（exit 0）** ✅（环 2 已闭合、stage 2 已释放）。
- 但 **pid `401296`（环 2 sidecar）/ `383532`（环 2 driver）现已死亡** —— 机器于 **2026-12-18 08:15:53 重启**把整棵树带走（同一原因也打死了 stage 3 的第 2 次 attempt `a-20261218-000805-98d5b20f`）。
- ⇒ **「环 2 link 存活时 stage 2 已释放」的活进程复核在本环已不可再取证**；该形态的**原始证据**在环 2 自己的产物（§3 表）与环 1 的对称复核（环 2 §3）里成立，**不因本环不可再取样而失效**，但**本环不谎称复核成功**。

## 5. 纪律自证（本环）

| 项 | 状态 |
|---|---|
| 产品码改动 | **零**（`git status --porcelain --untracked-files=all` 无 ` M`；`electron/` `src/` `tools/` `resources/` 未碰） |
| 装置改动 | **零**（`docs/relay/*.ps1` 只读；台账只经闸门写） |
| git 写 | **零**（无 commit / push / tag / stash / checkout；禁 `git add -A` 亦未用） |
| 文件删除 | **零** |
| 历史归档件 | `docs/relay/stage-{1,2,3,4}-inventory.md`、`stage-*-c50/c51-*.md` 字节未动 |
| 链前遗留三件 untracked | `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` 不提交不删 |
| 探针残留 | **零**（链 1 的探针 attempt `a-20261217-230528-9cee1357` 早于 23:14:12 闭合、pid 39376 已停） |
| L1 全量 | **本环跑完**（112 套 / 3512 断言 / 5 SKIP / 26 FAIL，见 §2） |
| 台账写 | 走闸门（`-DryRun` → `-Action commit -ExpectSha256`），本环三笔意图并为一笔 |
| 链内提问 | 无（新歧义一律登记交环 4 / 人工） |

## 6. 交棒（环 4）口令

1. 读 `docs/relay.json`（`status=running` · `current_stage=4` · `max_stages=4`）与本文件 + `docs/relay/stage-2-c52-inventory.md`（含已被证伪的「提前量≫11 分钟」更正：**提前量只用分钟级**，释放 23:19:44 / link 23:2x 仍活）。
2. **判据总表不得虚报绿**：X1/X2/X3a（环 1）✅ · X3b ✅ · X4（待环尾取样）· X5 ✅ · **X6 = 部分成立**（等值 ✅ / 额度归因子句 ❌）· X7（待环尾取样）。
3. **X4 链尾取样**：整链收尾、逐层回卷之后复核「四阶段在飞全 `none` + 链相关进程 0」（铁律 `feedback_relay_verdict_sampling`：链嵌套 ⇒ 环内取不到链尾态）。跑批器自起的夹具实例（8897/8898）**不算链相关进程**。
4. **X7 收口**：`git status --porcelain --untracked-files=all` 对拍（tracked 改动 = 0 · 全为未跟踪纯新增）。
5. **开放项登记（交人工，本链不可处置）**：
   - ① **启动器 `start-relay.ps1:874` 缺前导空格** ⇒ 下一条 CLI 链起链渲染必坏 prompt ⇒ 该链 wiring 必红（本链的绿只来自 prompt 文件被手改，不代表装置已修）；
   - ② **3 个新增非额度红套件**：`phase3m-e2e.cjs`(6) · `phase3o-e2e.cjs`(8) · `phase3t-e2e.cjs`(1) —— 机制未坐实，线索指向「夹具自播种日期 + 界面趋势相对时间窗」；处置需改测试/夹具或宿主窗口逻辑 ⇒ **链外写集**；
   - ③ `phase97-e2e.cjs`(1) 疑似额度型但**未取证**，额度窗复跑时可一并翻案。
6. **终态建议（重要）**：X6 第二子句未闭合 ⇒ **不得写 `status=done`**；建议 `blocked_on_append` 记上述 ①②③ + `set_status=blocked` 等人工裁决（除非人工按 C50 先例另行裁决）。**若人工选择按 C50 §7 先例（等值 + 登记链外既有红）复判**，须在台账 notes 里逐字记下裁决来源与时间。
7. **起环拓扑**：本环 attempt 由**一次性 Windows 计划任务 DETACHED** 起（因上一环的树挂在桌面会话下，桌面会话/应用一消失整树被杀，2026-12-18 08:15:53 重启即死）。环 4 建议同法起，且**不要**把它挂在会退出的父进程下。
8. **L1 额度窗口复跑**：`aliyun-maas/qwen3.8-max` 月度额度 **2026-12-27 00:00 +08:00** 重置 ⇒ 该窗口后复跑全量 L1，才能把 X6 的额度归因子句翻成字面判词（并顺带看 ①②是否随时间自愈）。

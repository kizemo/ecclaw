# C40 环 1 · 取证裁定 —— 宿主写操作 click 三终态与事件落盘闭环

> 链 relay-chain-20261208-110121 · 环 1（会话 551fb2ce-6652-4ca2-9638-5468f698c167）· 2026-12-08
> 基线 HEAD f2e6fc4（C39 收官后）。环 1 零产品码改动、零 git 写。
> 同名 C39 遗留文件已按裁定复制归档为 `stage-1-c39-inventory.md`（原件未删）。
> 夹具与实测产物全部在 `C:/Temp/ecclaw-c40/`（不进仓库）。

## 0. 结论先行

工具面 / 护栏面 / 事件面对 click **代码层完整**（无伪造缺口必要）；缺口实证在**断言面**：
click 的 **failed / timeout 终态**与**逐 stage 事件落盘**在任何既有套件中零断言，且 scroll 三终态族
（phase3s/phase3q）是真站套件本链禁跑。⇒ **不停链**；环 2 改动集合 = 空（如实记录），
实施价值收口在环 3 断言族。实测四终态证据见 §5（`C:/Temp/ecclaw-c40/evidence.json`）。

## 1. 工具面（MCP 恒 27）—— click 已暴露

- `resources/mcp/host-server.mjs:567` 定义 `ecclaw_click`；同文件工具名声明恰 27 个（含
  `ecclaw_scroll:588`、`ecclaw_approval_status:606`）；运行时 `tools/list` 计数见 §5 实测。
- 参数形状（:574-585）：`{selector 必填, text?, frame?, timeoutMs?（默认 15000）, humanize?}`，
  `additionalProperties:false`；描述逐字写明两段式 pending→轮询、rejected/timeout 不重试。
- 与 scroll 差异：scroll 无必填参数（`deltaY` 默认 400）。
- 调用链：MCP → loopback 桥 `host-bridge.ts:210 case 'click'` → `host-service.ts:204 hostWriteOp`
  （mode 固定 `deferred`）→ `browser-host.ts:2046 case 'click'` → `requestWriteApproval('click',…)`。
  执行器 `browser-host.ts:2133 click()`：CDP 真实鼠标事件，宿主页隐藏/零尺寸退化 DOM click（:2142）；
  元素定位失败在 timeoutMs 后 throw（:2134/2144，→ failed 通道）。

## 2. 护栏面（write-guard.ts）—— click 全量生效

- `:66` `MUTATING_OPS = {'click','scroll'}`；非集合 op 直接放行（:641）。
- 白名单四维 `match × ops × ttl × path`（:129-186）：`ops:'scroll'` 规则**只放行滚动，
  click 仍弹卡**（`isSiteAllowed` :324-334 判 `rule.ops === op`）；`persistent-scroll` scope→`ops:'scroll'`（:172）。
- 三档策略 ask/allow/deny；`deny` → failed 事件 + throw（:663-666）；`summarize()` click 专属文案（:821）。

## 3. 事件面（host-events.ts）—— click 五 stage 齐备且落盘

- `write-guard.ts:472 emitApprovalEvent` → `host-events.ts:798 pushHostEvent({kind:'approval'})`
  → `:209 appendToDisk`（JSONL 按天分片）。事件管道对 op 无特判，click 与 scroll 同路。
- deferred（MCP 实际路径）五产生点：requested `:673` · rejected `:568` · executed `:593` ·
  failed `:608` · timeout `:679`（`PENDING_TIMEOUT_MS`=10min `:80`，fail-closed：runner 永不执行）。
- 阻塞路径（平台包 IPC `platform-actions.ts:330`，40s `:73`）同五 stage（:737/:765/:779/:797）。

## 4. 既有覆盖（tools/suites/）—— 断言面缺口

| 套件 | click 断言 | 缺口 |
|---|---|---|
| `two-stage-e2e.cjs`（:107-149，真用 ecclaw_click + 8897 mock 计数） | pending 票据；allow→executed（echoCount+1）；deny→rejected（count 不变） | 无 failed、无 timeout、无事件落盘断言 |
| `scope-e2e.cjs`（c1-c11） | 五档信任范围 × click/scroll | 只测白名单维度 |
| `whitelist-e2e.cjs` | 一次授权一批 | 同上 |
| `export-guard-e2e.cjs` / `phase3m-e2e.cjs` | click 驱动导出/趋势 | 不逐终态断言 |
| `agent-guard-e2e / agent-two-stage-e2e` | 真 agent 经 MCP click | 只测放行路径 |
| `phase3s / phase3q` | scroll 三终态 · **真站 · 本链禁跑**（铁律 3） | click 无本地族 |

⇒ 环 3 插入点定名：**`tools/suites/two-stage-e2e.cjs`**（唯一以 click 为主角的既有本地套件，只增断言）。

## 5. 受控页四终态实测（本地页 127.0.0.1:8899，非淘宝非真站）

装置：`C:/Temp/ecclaw-c40/fixture-server.mjs`（`#btn-increment` 服务端计数）+
`C:/Temp/ecclaw-c40/probe.cjs`（隔离 profile 沙箱实例 CDP@9261；直跑仓内
`resources/mcp/host-server.mjs` 经宿主桥；复用仓内 `tools/suites/approval-watcher.cjs` 点卡；
timeout 场景故意无人应答，实等 10min）。9223 全程未碰。

（实测数据源 `evidence.json` / `evidence2.json`，不得伪造。run1 = probe.cjs 11:09:49–11:14:57；
run2 = probe2.cjs 串行隔离 executed/timeout 两态，修 run1 探针缺陷后复测。）

**run1 实测（evidence.json）**：

- tools/list 实测计数 = **27**；`ecclaw_click` inputSchema 实测与 §1 静态形状一致
  （selector 必填 + text/frame/timeoutMs/humanize，additionalProperties:false）。
- A executed ✅（票据 `w-mxe4g5go-2`）：approval_status 终态 `executed`，result
  `{ok:true, mode:"dom-click"}`；事件 `requested(seq3)+executed(seq5)` 齐；fixture 计数增加。
- B rejected ✅（票据 `w-mxe4i3ct-3`，判据 `rejected:true`）：终态 `rejected`，
  error「用户拒绝了本次写操作」；事件 `requested(6)+rejected(7)`；计数不变。
- C failed ✅（票据 `w-mxe4k1i2-4`，判据 `failed:true`）：批准不存在的 `#ghost-does-not-exist`，
  终态 `failed`，error「点击失败：未找到元素」；事件 `requested(8)+failed(9)`；计数不变。
- 事件落盘 JSONL ✅：`userdata/host-events/events-2026-12-08.jsonl` 内 op=click 分 stage：
  `requested×4, executed×2, rejected×1, failed×1`（approvalTotal=8，全为 click，与四票据逐一对应）。
- D timeout ❌ **run1 未取到**（探针缺陷，如实记录，非产品缺陷）：
  ① `approval-watcher.cjs` 按按钮文本匹配、**应答当时可见的全部审批卡**，run1 故意让 D 卡挂起
  与 A 卡并发 → A 的 watcher 把 D 卡也点了「允许」，D 提前 executed（seq4 即 D 票据的 executed 事件）；
  ② 探针 D 等待段引用未声明变量（probe.cjs:235 `ReferenceError: d is not defined`），主流程提前收尾。
  ⇒ 产品代码零改动结论不受影响；timeout 终态由 run2 隔离复测补证（见下）。

**run2 实测（evidence2.json，串行：E1 干净 executed → E2 单卡无应答实等 10min）**：

- E1 executed ✅（票据 `w-mxe4ooaq-1`，判据 `executed:true`）：单卡应答，终态 `executed`，
  result `{ok:true, mode:"dom-click"}`，计数增量恰 +1；事件 `requested(seq2)+executed(seq3)`。
- E2 timeout ✅ **实等 10min 终态闭环**（票据 `w-mxe4qn2c-2`，判据 `timedOut:true, failClosed:true`）：
  无任何 watcher 应答，createdAt `03:18:35Z` → updatedAt `03:28:35Z`（恰 600s），
  终态 `timeout`，error「用户未在 10 分钟内确认本次写操作（click）」；计数 1→1 不变
  （runner 从未执行 = fail-closed 实证）；事件 `requested(4)+timeout(5)`，无 executed 事件。
- tools/list 复测 = 27；replayClicks 逐票据与内存事件一致（seq 2–5）。
- 事件落盘 JSONL ✅（run2 独立 userdata）：op=click 分 stage `requested×2, executed×1, timeout×1`
  （approvalTotal=4），timeout 事件同样落盘。

⇒ **四终态全部实锤**：executed（run1 A + run2 E1）、rejected（run1 B）、failed（run1 C）、
timeout+fail-closed（run2 E2）；每态均有 `requested + 终态` 双事件且落盘 JSONL。
附带发现（供环 3 参考，属探针/夹具使用口径而非产品缺陷）：`approval-watcher.cjs` 应答可见的
**全部**审批卡（不按 approvalId 过滤）⇒ 套件内并发挂起多卡会互答，断言须串行单卡。

## 6. 裁定 · 最小可行边界 · 环 2/环 3 写集

- **环 2 写集 = 空**：主进程 write-guard / host-bridge / host-events 对 click 无证实缺口
  （§1-3 静态 + §5 实测）。零新增依赖、MCP 恒 27、不改工具名与签名 —— 全部天然满足。
- **环 3 确切写集**：`tools/suites/two-stage-e2e.cjs`（只增断言，不放宽、不删改既有断言，不改阈值）。
  新增断言（全部对既有 mock/本地夹具）：
  1. executed 场景：`ecclaw_event_replay({kinds:['approval']})` 中存在 approvalId 匹配的
     op=click `requested`+`executed` 两事件；
  2. rejected 场景：存在 op=click `requested`+`rejected` 事件；
  3. failed 场景（批准但 selector 不存在）：approval_status=failed、mock 计数不变、
     存在 op=click `requested`+`failed` 事件；
  4. timeout 口径：**不实等 10min**（PENDING_TIMEOUT_MS 硬编码，改它=产品码越界）——
     套件断言「无应答时票据恒 pending 且计数不变（fail-closed 半程）」；10min→timeout 终态
     由 §5 环 1 实测证据背书；
  5. 白名单口径：ops=scroll 规则放行 scroll 不放行 click 的既有断言已由 scope-e2e 覆盖 ⇒ 不重复；
     two-stage 内加「executed/rejected 事件在落盘 JSONL 中可回放（replay 与内存一致）」一条。
- **可机检验收判据（环 3）**：two-stage-e2e PASS 只增不减、FAIL=0；allow/deny 两模式均跑。
- **非目标**：真站 click、套件内实等 10min、改 write-guard/host-events 产品码（无缺口）、
  新建重叠套件。

## 7. 交接

- 环 2：按 §6 写集为空 ⇒ 只需复核 §1-3 结论并如实记录（或按 prompt 直接空改动收尾）。
- 环 3：实施 §6 断言。环 4：门禁全绿 + 收尾（阈值不变）。
- 额度裁决四行随链传递（计划 §3）：reminder ≠ stop；只认真实 429 或真挂死；继续干活并在末环回复报告。

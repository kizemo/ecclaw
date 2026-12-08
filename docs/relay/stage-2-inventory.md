# C40 环 2 · 实施（复核裁定）—— click 主进程面零缺口确认

> 链 relay-chain-20261208-110121 · 环 2（会话 f2cb3a80-d273-4b94-8bae-e3d0f63173c1）· 2026-12-08
> 基线 HEAD f2e6fc4（与环 1 相同，环间无提交）。
> 同名旧产物（C39 环 2）已按先例**复制归档**为 `docs/relay/stage-2-c39-inventory.md`（原件未删）。
> 环 1 裁定（stage-1-inventory.md §6）：**环 2 写集 = 空**——write-guard / host-bridge / host-events
> 对 click 无证实缺口，缺口在断言面（归环 3）。本环职责 = 独立复核该裁定并如实记录。

## 0. 结论先行

**复核通过，产品码零改动。** 环 1 §1-3 的静态结论逐条独立对拍全中（行号级一致）；
四终态实测证据文件在盘且与环 1 §5 登记一致（run1 executed/rejected/failed，run2 timeout 600s
fail-closed，JSONL 落盘计数吻合）。不停链（环 1 §0 裁定成立：缺口在断言面，链目标未闭合）。

## 1. 独立复核对拍（本环 grep/read 实测，非转抄）

| 环 1 声明 | 本环复核位置 | 结果 |
|---|---|---|
| `ecclaw_click` 工具定义 | `resources/mcp/host-server.mjs:567` | ✅ 一致 |
| 工具名声明恰 27 | 同文件 `name: '` 计数 = **27** | ✅ 一致 |
| click 参数形状 selector 必填 + text/frame/timeoutMs/humanize + `additionalProperties:false` | `host-server.mjs:574-585` | ✅ 逐字段一致（timeoutMs 默认 15000 在描述中） |
| `MUTATING_OPS = {'click','scroll'}` | `electron/main/write-guard.ts:66` | ✅ |
| 非集合 op 直接放行 | `write-guard.ts:641`（另 :705 阻塞路径同构） | ✅ |
| 白名单 ops 逐字判 `rule.ops === op` | `write-guard.ts:332` | ✅（ops=scroll 规则不放行 click 成立） |
| `PENDING_TIMEOUT_MS = 10min` | `write-guard.ts:80`；:677 文案 / :690 定时器 | ✅ |
| deferred 五产生点 requested/rejected/executed/failed/timeout | `write-guard.ts:673 / :568 / :593 / :608 / :679` | ✅ 行号级一致 |
| 阻塞路径五 stage | `write-guard.ts:737 / :745 / :779 / :797` | ✅（环 1 另记 :765 rejected，与本环口径不冲突） |
| `emitApprovalEvent → pushHostEvent({kind:'approval'})` | `write-guard.ts:472-474` | ✅ |
| 事件落盘 JSONL | `electron/main/host-events.ts:209 appendToDisk`，:818 调用点 | ✅ |
| loopback 桥 click 分发 | `electron/main/host-bridge.ts:210 case 'click'` | ✅ |

## 2. 实测证据在盘复核（C:/Temp/ecclaw-c40/，不进仓库）

- 目录清单完整：`fixture-server.mjs`、`probe.cjs`/`probe2.cjs`、`evidence.json`(8961B)、
  `evidence2.json`(3439B)、`userdata/`。
- `evidence.json`（run1）：A executed（requested+executed 事件 seq3/5）、B rejected（`"rejected": true`，
  seq6/7）、C failed（`"failed": true`，seq8/9）——本环 grep 逐态命中。
- `evidence2.json`（run2）：`toolListCount=27`；E1 干净 executed（计数 +1）；E2 timeout：
  createdAt `03:18:35Z` → updatedAt `03:28:35Z`（恰 600s），`timedOut:true`，`failClosed:true`，
  计数 1→1 不变，错误文案「用户未在 10 分钟内确认本次写操作（click）」；
  `diskScan.clickByStage = {requested:2, executed:1, timeout:1}`，`replayClicks` 与票据逐一对应。
- 与环 1 §5 登记内容零出入。

## 3. 裁定与交接

- **环 2 产品码改动 = 0 文件**（无证实缺口可补；伪造缺口为计划文禁止项）。
  硬约束天然满足：零新增依赖、MCP 恒 27（§1 复核）、工具名与签名未动、未碰真实站点、9223 未碰、无 git 写。
- **不停链依据**：计划文 §②「环 1 证伪缺口 ⇒ blocked」指**整链缺口**被证伪；环 1 实证断言面缺口存在
  （§4 表：既有套件无 click failed/timeout/事件落盘断言），链目标未闭合 ⇒ 链继续；
  本环按环 1 §7 交接指示「写集为空 ⇒ 复核并如实记录」执行。
- **环 3 写集**（沿环 1 §6，不变）：`tools/suites/two-stage-e2e.cjs` 只增断言——
  ① executed 场景 `ecclaw_event_replay({kinds:['approval']})` 存在 approvalId 匹配的 op=click
  requested+executed 两事件；② rejected 场景 requested+rejected；③ failed 场景
  （批准但不存在 selector）approval_status=failed + mock 计数不变 + requested+failed；
  ④ 无应答时票据恒 pending 且计数不变的 fail-closed 半程断言（**不实等 10min**，
  10min→timeout 终态由环 1 §5 run2 证据背书）；⑤ 落盘回放与内存一致一条。
  **串行单卡**（approval-watcher 应答全部可见卡片，并发挂多卡会互答）。不放宽、不删改既有断言。
- **环 3 可机检判据**：two-stage-e2e PASS 只增不减、FAIL=0；allow/deny 两模式均跑。
- **环 4 门禁**（沿用计划，不新增）：capture .ps1 ≥215/0 · .cjs ≥231/0 · fixture-guard 52/0 ·
  GUI 自测 ≥162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check 12 · typecheck/build RC0 ·
  MCP 27 · 9223 listeners 0；不跑全量 L1。

## QUOTA RULING（逐字随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

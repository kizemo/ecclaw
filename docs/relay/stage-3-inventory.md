# C40 环 3 · 断言与回归 —— two-stage-e2e 四终态断言落地（只增不改）

> 链 relay-chain-20261208-110121 · 环 3（会话 354ab147-4f88-4a06-a041-35fbf1a1bcc0）· 2026-12-08
> 基线 HEAD f2e6fc4（环间零提交）。写集 = `tools/suites/two-stage-e2e.cjs`（git status 实证仅此一改，
> 环 1 §6 / 环 2 §3 定名，无越界）。同名旧产物（C39）已**复制归档**为 `docs/relay/stage-3-c39-inventory.md`
> （原件未删）。受控页夹具：沿既有 8897 mock（`tools/fixtures/fixture-writer.cjs`），零新增夹具；
> 环 1 探针产物留在 `C:/Temp/ecclaw-c40/` 未入仓。

## 0. 结论先行

**两模式均 10 PASS / 0 FAIL，PASS 只增不减（2→10），FAIL=0** —— 环 1 §6 裁定的五组断言全部落地并实绿：
① executed / ② rejected（主场景按模式 + 反向场景补齐，每轮四终态全覆盖）③ failed
④ timeout 半程（不实等 10min，终态由环 1 run2 实测背书）⑤ 落盘回放与内存事件流一致。
既有 2 条断言原样保留、原样绿（不放宽、不删改、不改阈值）。

## 1. 新增断言清单（8 条/轮，`record()` 逐条可机检）

| # | 断言 | 判据 |
|---|---|---|
| 1 | 主场景落盘回放 · op=click requested+{executed\|rejected} | `ecclaw_event_replay({kinds:['approval'],sinceAt:tStart,limit:500})` 按 approvalId 过滤，恰两条且 stage 匹配、op 恒 click |
| 2 | 主场景 approval 事件落盘与内存 seq 一致 | replay（盘）与 `ecclaw_events_since`（内存环）同票据 seq 集合逐字相等 |
| 3 | 反向场景 {rejected 计数不变\|executed 计数 +1} | allow 轮跑拒绝看门狗、deny 轮跑允许看门狗（串行单卡，环 1 §5 坑规避） |
| 4 | 反向场景落盘回放 requested+{rejected\|executed} | 同 1 口径 |
| 5 | failed 场景票据终态 failed 且 fixture 计数不变 | 批准 + `#ghost-c40-not-exist` → 执行器 timeoutMs 后 throw → failed |
| 6 | failed 场景落盘回放 requested+failed | 同 1 口径 |
| 7 | 无应答票据恒 pending 且计数不变（fail-closed 半程） | 6×2s 轮询全程 pending；无看门狗存活 |
| 8 | 无应答票据落盘仅 requested 无终态事件 | 回放该票据只有 requested，无 executed/rejected/failed/timeout |

超时口径：`PENDING_TIMEOUT_MS=10min` 为产品码硬编码，**套件不实等**（改它=越界，环 1 §6 裁定）；
10min→timeout 终态由环 1 §5 run2（evidence2.json 恰 600s + timeout 事件落盘 + fail-closed）背书。
白名单 ops 维度断言 scope-e2e 已覆盖 ⇒ 按裁定不重复。

## 2. 实测证据

- **allow 模式**（跑批器自起 REAL 实例 @9238，9223 全程未碰）：
  `node tools/run-gui-suites.cjs two-stage` → `two-stage-e2e.cjs: PASS=10 FAIL=0 SKIP=0`，
  日志 `C:/Temp/c40-r3-batch-allow.log`。
- **deny 模式**（临时实例 @9247 手跑，跑毕即停，9247 listen=False 实证）：
  `node tools/suites/two-stage-e2e.cjs resources/mcp/host-server.mjs <桥接> deny` →
  **10 PASS / 0 FAIL · RC=0**，日志 `C:/Temp/c40-r3-deny.log`。
  关键行：主场景 rejected（w-mxe6kdvv-1，计数 1→1）；落盘/内存 seq 一致（disk=mem=`910403,910404`）；
  反向 executed 计数 +1；failed 计数 2→2；timeout 半程 pendingKept=true 计数 2→2；
  无应答票据回放仅 requested。
- 跑批连带说明：`two-stage` 位置参数子串匹配顺带跑了 `agent-two-stage`（5 红：真 agent 子进程
  TIMEOUT、卡片未出现）——**非本轮引入**：该套件先于 two-stage 段执行（日志时序）、与本环写集零交集、
  红因在模型/agent 上游链路。归环 4 门禁判读时按环境红处理（本链禁改其判据）。

## 3. 硬约束自查

- 零产品码改动（仅套件文件）；零新增依赖；MCP 恒 27 未触工具面；preload/画布/docs/relay ps1 未动。
- 无 git 写；未跑 phase3s/phase3q 真站套件；9223 未碰（起环前实测无监听，跑批走 9238 自起路径）。
- 既有断言零删改：`ecclaw_click 返回 pending 票据`、`票据终态 executed/rejected` 两条原样保留且绿。

## 4. 环 4 交接

- 门禁沿用计划（阈值不变）：capture .ps1 ≥215/0 · .cjs ≥231/0 · fixture-guard 52/0 ·
  GUI 自测 ≥162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check 12 ·
  pnpm typecheck/build RC0 · MCP 27 · 9223 listeners 0；**不跑全量 L1**。
- 定向复验（可选）：`node tools/run-gui-suites.cjs two-stage` 应恒见 two-stage 段 10/0。
- 收尾三件套（交人工）：commit（点名 `tools/suites/two-stage-e2e.cjs` + `docs/relay/stage-1/2/3-inventory.md`
  + 台账，禁 add -A）/ push / 活台账 move；README 5.189 + 第 8 节 + 目录行 183→184 +
  task.md 第一百八十四阶段。
- 环境残留登记：8897 mock（pid 941464）跑批残留仍在听 —— 环 4 复跑 two-stage 可直接复用，勿误判。

## QUOTA RULING（逐字随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

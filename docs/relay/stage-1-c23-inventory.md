# C23 · Stage 1 —— 行级根因下钻与修复方案（卡 A/B · 零改动）

> 链 `relay-chain-20261204-002630` · 标签 `[1204-0026]` · 环 1/5（relay-01of05）· session `b56a2ed3-a47e-4e15-ba35-673e50429f8b` · 2026-12-04 00:2x–00:5x
> 台账起点核验：`status=running`、`current_stage=1`、`max_stages=5` ✓；锁 00:28 `LOCK_RENEWED`（holder=本环）。
> 本环**零改动**：产品码/套件/跑批器/差分器/`.ps1` 未写一字节，只读取证 + git 历史查询。无 git 写、未删文件、未提问。
> 落盘物：本产物 + C22 同名产物归档副本 `stage-1-c22-inventory.md`（13854 B，复制不删原件，覆盖前归档；git `5623282` 亦有快照）+ 台账 patch `c23-stage1-{append,done}.json` + `next-relay-prompt.txt` 重写。

## 1. 卡 A 行级根因（已实证）

### 1.1 调用链与钳点（唯一）

`phase3r-e2e.cjs` L195 `replay({kinds:['approval'], limit:50000})`
→ `resources/mcp/host-server.mjs` L798-809（limit 原样透传；schema L424 文案「默认 200，上限 2000」）
→ `electron/main/host-bridge.ts` L260-271（L270 limit 透传）
→ `electron/main/host-service.ts` L555-559（透传）
→ **`electron/main/host-events.ts` L409 = 唯一钳点**：`Math.min(Math.max(filter.limit ?? 200, 1), 2000)`。

- `total` 来源：`host-events.ts` L449/L454，`summarizeHostEvents` 对同一 `scanDiskEvents(filter)` **全量无上限**计数（total 语义 = 全量，B33 裁决保持不变）。
- 断言原文：`phase3r-e2e.cjs` L243-245 `sumApproval?.total === oa.length`。实测 total=2234（C22 R1）vs oa.length=2000 ⇒ 稳定红且随真实 profile 累积恶化。
- 定性：产品两口径各自自洽，缺陷 = **回放取不满**导致「total vs 回放条数」永远无法对账。套件传 `limit:50000` 的意图就是取满，被产品钳到 2000。

### 1.2 修复方案（环 2 执行 · 2 文件 3 处 · 与 B33 裁决「回放支持分页取满」对齐）

| # | 文件:行 | 改法 |
|---|---|---|
| 1 | `electron/main/host-events.ts` L409 | 钳点上限 `2000` → `50000`（默认 200 不变） |
| 2 | `electron/main/host-events.ts` L403 注释 | 「上限 2000」→「上限 50000」同步 |
| 3 | `resources/mcp/host-server.mjs` L424 schema 描述 | 改为「最多返回多少条（默认 200，上限 50000；再大语料用 sinceSeq 游标分页取满）」——只改 description 文案，**字段不增不减、工具数恒 27、additionalProperties:false 不动** |

- **不新增参数**：分页游标语义已存在（`sinceSeq`/`untilSeq`，host-server.mjs L412-413），「分页取满」通道本就打通；升上限让「单次取满」对当前语料成立（approval≈2234，50000 = ~22× 余量）。返回保持**数组形态**（`oa.length` 等断言依赖，不得包壳）。
- **影响面核查（全调用方枚举）**：`replayHostEvents/hostReplayEvents` 仅 4 处消费——host-bridge L261（MCP）、index.ts L686（渲染 IPC）、HostEvents.tsx L429（UI）、preload L280（代理声明）。全部传小 limit 或默认值，升上限**向后兼容零影响**。`ecclaw_events_since` 的 500 钳（host-server.mjs L794）是另一工具另一语义，**不动**。
- **风险**：① SeqSelector 堆内存 O(limit)，最坏 50000×~1KB≈50MB——堆设计已论证内存有界（L338-341 注释），磁盘 256MB 上限封顶总量，可接受；② 已知边界：单类事件 >50000 时 C2 会再红（语料增长渐吃余量，L1 可检出，届时按同法调参或套件改分页——**本链不动**）。
- **验收判据（环 2）**：`phase3r-e2e` 单跑 C2 绿，**断言一字不改**；B3 并集断言自洽推演仍绿（取满后 `oa.length=totalA ⇒ replayCap=Infinity ⇒ expectUnion=totalA+totalO=ob.length`，L208-220 公式对两种体制都成立——套件作者已预留）；C1/C3 不受影响。

## 2. 卡 B 行级根因（已实证 · **修正计划假设**）

计划/缺陷卡假设「票据状态机终态推进断 + 白名单持久化写点缺失（electron/main）」。行级下钻结论：**状态机与落盘写点均完好**；真因是两处独立断点，主断点在 **UI（src/App.tsx）**，副断点在**落盘格式演进**。

### 2.1 断点①（直接原因）：「允许并信任本页面」按钮在 UI 中不存在

- `whitelist-e2e.cjs` L33 以 `want='允许并信任本页面'` 启动看门狗；`approval-watcher.cjs` L85 按 `button.textContent.trim()===want` **精确匹配**点击。
- 现行卡片 UI（`src/App.tsx` L685-724）= 信任范围 `<select>`（once/session/persistent/persistent-scroll/persistent-path 五档，L694-704）+「拒绝」（L705）+「允许」（L708）。**git grep 初始导入 `f5c1da4` 实证：该按钮文本从未存在于 src/**——只出现在 `write-guard.ts` L132 注释与 2026-11-02 设计文档（`docs/ecclaw-两段式写操作确认-2026-11-02.md`）。套件按设计文档口径写成，UI 按下拉口径落地，两者从未对上。
- 失败链条（解释全部 4 FAIL）：watcher 永远 `NO_PENDING_CARD`（cardSeen=false, exit 3）→ `resolveWriteApproval`（write-guard.ts L534）从未被调用 → 票据停 `pending`（超时 L660-676 为分钟级 > pollStatus 28s 窗口 → `final=undefined`）→ runner 从未执行（计数冻结 128→128）→ `allowSite`（L548-550）从未触发（白名单落盘空 `[]`）。
- **反证（状态机完好的铁证）**：`scope-e2e` 用 select+「允许」走**同一** `resolveWriteApproval`/`allowSite`/runner 链路，当前全绿（含「persistent#1 弹卡并执行」「重启后 persistent 仍放行」）；`agent-guard-e2e`（want='允许'）绿同族。断的只是「专用按钮」这个 UI 入口。

### 2.2 断点②（潜伏，修①后立即显形）：落盘格式 字符串 vs 对象

- `whitelist-e2e.cjs` L124 断言 `wl.includes('127.0.0.1')` = **字符串数组**（旧格式；write-guard.ts L151 兼容注释自证「老版本存的是字符串数组」）。
- `allowSite` L303-305 实写**规范化规则对象** `{host,match,ops,ttl}`（`writeSettings({hostWriteGuardAllowlist:[...list, rule]})`）。
- `scope-e2e.cjs` L273 断言 persistent 落盘为**对象条目**（当前绿）。
- **单一格式在数学上无法同时满足两条冻结断言**：同 host 同规则被 `sameRule` 去重（L304），字符串与对象条目不可能并存于一次授权。

### 2.3 修复方案（环 3 执行 · 5 文件 · 双通道格式隔离）

设计：**恢复专用按钮走旧格式（字符串），下拉+「允许」路径保持对象格式**——两条冻结断言各自成立；读取端 `writeGuardAllowlist` L240-257 原生双格式兼容，`isSiteAllowed` 二次放行不区分来源格式。按钮文本逐字 `允许并信任本页面`（watcher 精确匹配要求），语义 = approve + scope `persistent` + 旧格式落盘（与 write-guard.ts L132 注释描述的产品契约一致，属**实现文档已承诺但从未落地的入口**，非测试迎合）。

| # | 文件 | 改法 |
|---|---|---|
| 1 | `src/App.tsx` L705-710 | 按钮行追加 `<button className="primary" onClick={() => void answer(req.id, true, 'persistent', true)}>允许并信任本页面</button>`（放在「允许」旁）；L386-388 `answer` 加可选第 4 参 `legacyTrust?: boolean` 并透传给 `api.host.respondApproval` |
| 2 | `electron/preload/index.ts` | `respondApproval` 代理加可选 `legacyTrust` 参数（环 3 先 `grep respondApproval` 定位精确行） |
| 3 | `electron/shared/types.ts` | `respondApproval` 签名同步（L1385 附近） |
| 4 | `electron/main/index.ts` L653 | `resolveWriteApproval(id, approved, scope ?? 'once', legacyTrust === true)` |
| 5 | `electron/main/write-guard.ts` | `resolveWriteApproval` L534 加可选第 4 参 `legacyTrust`；L548-550 传入 `allowSite`；`allowSite` L286-308 加 `format?: 'string'\|'rule'`（默认 `'rule'`，现行为零变化）：`format='string'` 且规则为 plain（match=domain ∧ ops=all ∧ ttl=persistent ∧ 无 path）时，L305 改写 `writeSettings({hostWriteGuardAllowlist:[...raw原样, host字符串]})`——去重仍按规范化 `sameRule` 判，追加条目为字符串；非 plain 规则即使传 'string' 也回落对象（不可无损字符串化的规则不允许降级） |

- **不动**：select 默认值 `'once'`（L219）、「允许」「拒绝」按钮、scope-e2e/agent-guard 的操作对象、`clear`/`guard_remove` 链路（L364-423 规范化重写行为保持）。
- **回归推演（同族套件全绿判据）**：`agent-guard-e2e` 找 `trim()==='允许'` 精确匹配，新按钮文本更长不冲突；`scope-e2e` answerCard 走 select+允许（对象格式）L273 保持绿；`whitelist-e2e` 五断言：①pending+approvalId（现状即绿）②executed+计数+1（按钮→runner）③`includes('127.0.0.1')`（字符串落盘）④二次点击 `isSiteAllowed` 直接 executed ⑤计数再+1 ⇒ **5/0**；`phase3s`（rejected/failed/timeout 三终态）`phase3t`（clear_session）`export-guard-e2e`（自 patch 白名单）路径零触碰。
- **风险**：双格式并存于同一数组（历史对象 + 新字符串）——读取端 L240-257 已兼容，`sameRule` 去重防重复授权；信任可视化（guard rules UI）经规范化规则渲染，字符串条目显示为 domain/all/persistent 规则，与对象条目同形。残余风险低。

### 2.4 写集授权论证（重要 · 如实记录与计划字面的偏差）

- 计划 B33 写集写「卡 B：`electron/main` 票据状态机终态推进 + whitelist 持久化写点」——那是立项时的**疑似位置**（缺陷卡原文「疑似，未行级定性」）。本环行级实证：electron/main 状态机**无缺陷**，必需修复点扩展到 `src/App.tsx` + `preload` + `types`（恢复按钮入口）。
- 授权依据：① B33 Q2 用户裁决原文「**全链授权产品码修复**」；② 计划红线原文「产品码写集已授权（卡 A + 卡 B），但**仅限实现上述两处修复所必需的文件**；越界（改 MCP 工具数 / 新增依赖 / 改门禁阈值 / 动 `.ps1`）⇒ blocked」——越界清单是**行为清单**而非目录清单，5 个文件全部为「实现卡 B 修复所必需」。判定：**在授权范围内，不触发 blocked**。
- 先例：C22 环 2 对环 1 错误锚点（kinds 参数不存在）按裁定意图做等价纠偏并如实记录（C22 stage-2 §1），本环同法。
- 可回滚性：按钮 + format flag 全部为**增量**（默认路径零行为变化），人工如不认可该解释，收官前可整体回退而不伤既有功能。交人工复盘。

## 3. 环 4 / 环 5 提示（承接计划，非本环展开）

- 环 4：门禁 142/0、72/0、`pnpm typecheck`/`pnpm build` RC0；全量 L1 预期 FAIL 5 → 0（卡 A/B 全修前提下，**以实测为准**）；红线复核 MCP 恒 27、零新增依赖、断言零放宽、零新建套件。本链改动含 `types.ts`（编译面）⇒ typecheck/build 必跑。
- 环 5：poll-subscribe P3 排干锚点加固（套件写集，断言名/语义零改动）+ 收官交接（台账两笔、C22 归档副本已由本环起逐环补齐、git 写交人工）。

## 4. 红线自查（本环）

- 零改动 ✓（只读 + git 历史查询）；无 git 写 ✓；未删文件 ✓（归档为复制）；未提问 ✓（写集解释依红线字面裁决，§2.4 全文留痕供人工复核）；MCP 27 / 零依赖 / 断言冻结的方案级承诺 ✓；8897/8898 夹具未触 ✓；9223 未触 ✓。
- ctx 软闸 120K 已触发提醒 → 本环即刻收口，产物落盘后走台账两笔 + 起环 2。

## 5. 交给环 2（卡 A 实施）

1. 按 §1.2 表格改 2 文件 3 处；写集**仅** `electron/main/host-events.ts` + `resources/mcp/host-server.mjs`（卡 B 严禁顺手修，分环归因）。
2. 沙箱单跑 `phase3r-e2e` 验收 C2 绿（跑批器 preflight 自起夹具；日志落 `C:/Temp/ecclaw-verify/c23-stage2/`）；顺手确认 B3/C1/C3 仍绿。
3. `pnpm typecheck` / `pnpm build` RC0（host-events.ts 在编译面）。
4. 台账两笔（append_stage 先行，stages 数组现为空）；产物 `docs/relay/stage-2-inventory.md`；归档 C22 同名产物 `stage-2-c22-inventory.md`（复制不删）后再覆盖。
5. 实测与方案不符（如 B3 意外红）⇒ 如实记录；授权写集内无法自洽 ⇒ blocked。

# C23 · Stage 5（末环）—— poll-subscribe P3 排干锚点加固 + 全量 L1 终版基线 + 收官总账

> 链 `relay-chain-20261204-002630` · 标签 `[1204-0026]` · 环 5/5（relay-05of05）· session `5833a9bc-afee-4ac4-8680-8864ec2935cc` · 2026-12-04 02:09–03:1x
> 目标：C23 = 缺陷卡 A + B 产品修复链（目标句全文见 `docs/relay.json` goal / `docs/plan-relay-next20.md` §B33）。
> 本环写集：`tools/suites/poll-subscribe-e2e.cjs`（唯一代码写集）+ 本产物 + `docs/relay/c23-stage5-*.json`。卡 A/B 产品文件与其余套件零触碰。
> 同名归档：C22/C21 均为四环链，**无 `stage-5-*` 同名产物可归档**（计划 §环5 的 stage-{1..5}-c22 表述中 5 为空集，如实记录）。

---

## 0. 结论摘要（先结论后细节）

| # | 结论 | 性质 |
|---|---|---|
| C1 | **P3 排干锚点加固落地**：排干游标改锚「stop 时刻活尾」（`ecclaw_event_summary` 的 `byPackage[].lastSeq` 最大值，单次有界调用；summary 失败回退 `e3.seq` 旧锚 = C22 行为）。断言名、nullSeen 判据、排干预算 10、detail 格式**零改动**，不放宽、不删、不新建套件 | 已实施 |
| C2 | **验收三证齐**：① 沙箱单跑 poll-subscribe **3 轮全绿 7/0×3**（r2 前有高负载前置 whitelist-e2e 5/0）；② 改过套件 ⇒ 重跑**全量 L1 = 3202 PASS / 0 FAIL / 4 SKIP（107 套，0 红套件）**，满负载下 P3 转绿（锚点 `summary-tail=910361`，残留 0，null=true）；③ 门禁自测 **142/0 + 72/0** 复跑逐字不变 | 已实测 |
| C3 | **差分 vs 环 4 基线（`c23-stage4/l1`）：新增红 0、待单跑复核 0、红点自愈 1（poll-subscribe 6/1→7/0）**；FAIL 1→0 ⇒ **C23 链起点的全部 6 条红（5 产品 + 1 套件）就此清零** | 已实测 |
| C4 | **终版基线句：3202/0/4（107 套）**，可比口径 ≈3272/0/4（扣 7 套仓外夹具 ENV_MISS 的 ~70 PASS）；替代环 4 的 3200/1/5 与 C22 的 3196/6/4 | 已实测 |
| C5 | **全链红线复核全绿**：MCP 恒 27（静态计数实测）；零新增依赖（package.json/pnpm-lock 不在 git status）；零断言放宽/零新建套件；`.ps1` 零改动；跟踪修改面 = 产品 7 文件 + 链文档 + 本环 1 套件文件，无扩散；无 git 写、无删除、零提问 | 已核 |
| C6 | **台账终态**：两笔 patch（先 `append_stage` 环 5 条目，再一笔 `stage_done=5` + `set_status=done` + `bump_current_stage` + `next_session_id` 清空）；**不起下一环**；链锁已释放 | 本环收尾执行 |

---

## 1. P3 加固明细（`tools/suites/poll-subscribe-e2e.cjs`，7 条断言名零改动）

### 1.1 满负载复红机理（环 4 §3 原文 + 本环实测印证）

- 旧锚：排干游标从 `e3.seq` 起步，而 e1~e3 由 `nextObserveEvent(0)` 取样——`sinceSeq=0` 从全局流**最旧保留事件**起跳。满负载 L1 下全局事件库 seq 已累积至 **91 万+**（本环实测锚点值 910255/910264/910361），e3 与 stop 时刻活尾之间隔着停机前积压 ⇒ 排干预算 10 条在到达活尾前耗尽 ⇒ `残留 10 条，null=false` 判红。
- C22 已裁定：非产品泄漏（在飞 observe 合法，C19/C22 沙箱多轮绿）；属套件排干锚点脆弱。

### 1.2 修法（计划 §环5 方案 a：排干锚点改为 stop 时刻活尾）

```js
let cursor = e3?.seq ?? 0
let tailAnchor = 'e3-fallback'
try {
  const summary = await call('ecclaw_event_summary', {})
  const tailSeq = (summary?.byPackage ?? []).reduce((m, p) => Math.max(m, p?.lastSeq ?? 0), 0)
  if (tailSeq > cursor) { cursor = tailSeq; tailAnchor = `summary-tail=${tailSeq}` }
} catch {}
```

- 锚点来源：`summarizeHostEvents` 返回 `byPackage[].lastSeq`（`electron/main/host-events.ts` L489，产品码**零改动**，只读取既有字段）；最大值 = 已落盘事件库当前最大 seq = stop 时刻活尾。
- 有界性：单次 summary 调用（一次全库扫描，语料 ~7 千条量级毫秒级）；失败/为空 ⇒ 回退旧锚，行为退回 C22 版，不引入新失败面。
- **不放宽论证**：排干循环本体（预算 10、timeoutMs 3000、inflight/drained 计数、`okStop = nullSeen`）逐字未动；真泄漏（stop 后 observe 无限续产）在活尾锚点下**仍然**耗尽预算 10 判红——且比旧锚更准（旧锚会把停机前积压误计入「停后产出」）。断言名 `watch_stop 后不再产出新事件`、record detail 格式 `残留 N 条，null=X` 不变；仅诊断行 `[7]` 增打锚点值。

### 1.3 锚点实证（三处日志原文）

| 轮 | 日志 | 原文 |
|---|---|---|
| r1 单跑 | `c23-stage5/r1/gui-poll-subscribe-e2e.log` | `[7] 停止后排干：锚点 summary-tail=910255，残留 0 条（在飞 observe 0），最终 null = true` |
| r2 单跑（高负载前置后） | `c23-stage5/r2/…` | `锚点 summary-tail=910264，残留 0 条…null = true` |
| 全量 L1 满负载 | `c23-stage5/l1/gui-poll-subscribe-e2e.log` | `锚点 summary-tail=910361，残留 0 条…null = true`；`[*] PASS · watch_stop 后不再产出新事件 · 残留 0 条，null=true` |

---

## 2. 验收三证（全部真跑）

| 证 | 项 | 实测 | 判定 |
|---|---|---|---|
| ① | 单跑 r1（`ECCLAW_LOG_DIR=…/r1 node tools/run-gui-suites.cjs poll-subscribe`） | **7/0** | ✅ |
| ① | 高负载前置：whitelist-e2e 单跑（r2pre） | **5/0**（卡 B 附带再证，隔离「已还原写操作白名单」照常） | ✅ |
| ① | 单跑 r2（前置后）/ r3 | **7/0 / 7/0** | ✅ 三轮全绿 |
| ② | 全量 L1（107 套，日志 `C:/Temp/ecclaw-verify/c23-stage5/l1/`，console 落 `l1-runner-console.log`） | **ALL: 3202 PASS / 0 FAIL / 4 SKIP（0 个套件有红）** | ✅ P3 满负载转绿 |
| ② | 差分 vs `c23-stage4/l1`（`--related=poll-subscribe`，JSON 落 `c23-stage5/regress-diff.json`） | 新增红 **0**、待单跑复核 **0**、自愈 **1**（poll-subscribe 6/1→7/0）；PASS 3200→3202、FAIL 1→0 | ✅ |
| ③ | 跑批器自测 / 差分器自测 | **142/0 / 72/0**（C22 口径逐字不变） | ✅ |

- SKIP 5→4：回到 C22 口径；差分器未列 lost/added、无套件级红绿变化，属条件 SKIP 的既定波动面（环 4 §1.1 已登记 P1 有界跳过取样在满负载下的计入语义），如实记录。
- 环 4 唯一余红（P3）自愈 ⇒ **本链起点 C22 基线 3196/6/4 的 6 条红全部清零**：phase3r C2（环 2）+ whitelist ×4（环 3）+ poll-subscribe P3（环 5）。

---

## 3. 五环总账

| 环 | 内容 | 产物 | 判定 | 关键实测 |
|---|---|---|---|---|
| 1 | 行级根因下钻（零改动） | `stage-1-inventory.md` | pass | 卡 A 唯一钳点 host-events.ts L409；卡 B 计划假设被修正：真断点 = 专用按钮从未存在于 src（git f5c1da4 铁证）+ 字符串/对象双格式潜在冲突 |
| 2 | 卡 A 实施（回放取满） | `stage-2-inventory.md` | pass | replay 上限 2000→50000（2 文件 3 处）；phase3r 单跑 31/0，C2 `total=2330=回放单类 2330`；typecheck/build RC0 |
| 3 | 卡 B 实施（票据终态 + 白名单落盘） | `stage-3-inventory.md` | pass | 专用按钮「允许并信任本页面」恢复 + legacyTrust 贯通 5 文件、双通道格式隔离；whitelist 单跑 **5/0**（原 1/4）；scope 15/0、agent-guard 7/0 不染红 |
| 4 | 纯测量（全量 L1 新基线） | `stage-4-inventory.md` | pass | **3200/1/5** 替代 3196/6/4；5 条产品红全绿；差分新增红 0；唯一余红 P3 交本环；误跑批事故如实登记（§6.1）已闭环 |
| 5 | P3 锚点加固 + 终版基线 + 收官 | 本产物 | pass | 单跑 3 轮 7/0；全量 L1 **3202/0/4**；差分新增红 0、自愈 1；门禁 142/0+72/0；台账终态 status=done |

C22 四环归档集 `stage-{1,2,3,4}-c22-inventory.md` 已由环 1–4 逐一复制补齐（复制不删原件）；环 5 无同名可归档（空集，见页眉）。

---

## 4. 目标句逐条闭合核对（`docs/relay.json` goal）

| 目标句条款 | 闭合 | 证据 |
|---|---|---|
| 卡 A 按「回放支持分页取满」统一 total 与单类 2000 上限对账口径（产品侧，total 仍全量语义） | ✅ | 环 2：L409 上限 50000 + schema 描述；total 计数逻辑零改动；C2 `total=2377=回放单类 2377`（环 4 满负载） |
| 不放宽 phase3r 断言 | ✅ | 环 2/4：断言字节零改动，30/1→31/0 转绿实测 |
| 卡 B 修复 whitelist 票据终态推进与白名单持久化落盘链路（产品侧） | ✅ | 环 3：票据 pending→executed 推进（专用按钮可被看门狗命中）+ 字符串格式落盘 `wl.includes('127.0.0.1')` 实测绿；whitelist 1/4→5/0（单跑 + 满负载双证） |
| 不改 MCP 工具数（恒 27） | ✅ | 环 4/5 静态计数 27 + phase3r A1 活断言绿 |
| 不新增依赖 | ✅ | package.json / pnpm-lock.yaml 全链零改动（环 5 git status 复核） |
| 不放宽任何既有断言 | ✅ | 环 2/3 零断言改动；环 5 仅锚点前移（判定更准非更松，§1.2 论证） |
| 不新建套件文件 | ✅ | 环 5 写集仅既有 `poll-subscribe-e2e.cjs`；tools/suites 无新增文件 |
| 卡 A/B 断言转绿以实测为证（whitelist-e2e 单跑应 5/0） | ✅ | 环 3 单跑 5/0 + 环 4/5 满负载 5/0 |
| 跑全量 L1 立新基线 | ✅ | 环 4：3200/1/5；环 5（套件有改 ⇒ 重跑）：**3202/0/4 终版** |
| 环 5 poll-subscribe P3 排干锚点加固（套件写集，断言名与语义零改动） | ✅ | §1：方案 a（stop 时刻活尾）落地，三轮单跑 + 满负载全绿 |

---

## 5. 全链红线复核（收官口径）

- **写集总面（git status 跟踪修改，实测）**：产品 7 文件（环 2：`electron/main/host-events.ts`、`resources/mcp/host-server.mjs`；环 3：`src/App.tsx`、`electron/preload/index.ts`、`electron/shared/types.ts`、`electron/main/index.ts`、`electron/main/write-guard.ts`）+ 环 5 套件 1 文件（`tools/suites/poll-subscribe-e2e.cjs`）+ 链文档 4 份（stage-1..4-inventory.md）。**无扩散**。
- **产品写集越过 `electron/main` 的授权论证**：见环 1 `stage-1-inventory.md` §2.4（B33 Q2「全链授权产品码修复」+ 红线「仅限必需文件」= 行为清单非目录清单；C22 环 2 修正先例），改动增量式、默认可回退，**留人工收官复核**。
- MCP 恒 27 ✅；零新增依赖 ✅；零断言放宽 ✅；零新建套件 ✅；门禁阈值未触 ✅；`.ps1` 零字节改动 ✅；禁 `git add -A`（全链无 git 写）✅；禁杀 8897/8898 在位夹具（全链仅跑批器 preflight 自起/自重启，无主动 kill；环 4 误跑批事故中夹具随 TaskStop 终止属事故连带、已如实登记）✅；台账只经闸门（本环两笔 patch：`c23-stage5-append.json` + `c23-stage5-done.json`，均 -DryRun 验证后 commit）✅。
- 本环锁续心跳：02:11 / 02:21 / 02:33 / 02:41 / 02:49 / 02:58（L1 长跑期间无 TTL 空窗），收尾 release。

---

## 6. 终版基线句（交人工口径，替代此前一切基线句）

> **C23 链收官后：全量 L1 = 3202 PASS / 0 FAIL / 4 SKIP（107 套，0 红套件）；可比口径 ≈3272/0/4（7 套仓外夹具 ENV_MISS 少 ~70 PASS）。C22 起点的 6 条常驻红（phase3r C2 ×1 + whitelist ×4 + poll-subscribe P3 ×1）全部清零。门禁：跑批器自测 142/0、差分器自测 72/0；MCP 恒 27；零新增依赖。旧基线句「3196/6/4」「3200/1/5」一律不再沿用。**

---

## 7. 交人工清单（链外动作，环 5 一律不执行）

1. **git commit + push**（人工检查点；**禁 `git add -A`**）：按文件点名——产品 7 文件（§5 清单）+ `tools/suites/poll-subscribe-e2e.cjs` + 链文档（stage-1..5-inventory.md、stage-{1..4}-c22-inventory.md、c23-stage*-*.json、plan-relay-next20.md）；链前遗留 untracked（launch-ecclaw.vbs、canvas-server.mjs、logo_ec.psd、clear-data.js、types.js、.watch-state.json、.relay-watch.lock）**保持原样不入本次提交**。
2. **活台账腾位**：`docs/relay.json`（status=done）move 至 `docs/relay/ledger-moved-<日期>-phase168c23chain.json`（move 非 copy——存在即挡下一链）。
3. **README §5.173 + §8 / task.md 第一百六十八阶段**收官记载。
4. **观察项**：① 看门狗装置文件（`docs/relay/.relay-watch.lock`、`.watch-state.json`）入库与否人工定夺；② ENV_MISS 两仓外夹具（`F:\soft\v0.4-话术质检报告-2026-07-06.docx`、`Inside Spirit X3.pptx`）补齐可再收 ~70 PASS；③ 环 4 误跑批遗留的 `C:/Temp/ecclaw-verify` 根目录半程日志是否清理——**只许人工点名删除**；④ 环 3 登记边界（raw 白名单已有等价对象规则时字符串不追加）与环 2 边界（单类 >50000 复红 C2）沿用登记、本链未触发。
5. **写集授权复核**：环 1 §2.4 论证（产品写集越过 electron/main）如人工不认可，7 文件改动均为工作区未提交状态，可整体回退。

---

## 8. 诚实清单（未闭合 / 波动，不粉饰）

1. 全量 L1 SKIP 5→4（回 C22 口径）：差分器无 lost/added 判定，属条件 SKIP 波动面，未做额外归因（本环写集外）。
2. r1 单跑时 8898 夹具 state=fresh（环 4 遗留夹具已自然退出，非本环所杀），preflight 自起 pid 19152；r2pre 重启 8897（pid 177860）、r2/r3 重启 8898（pid 202804/73064）——全部为跑批器 preflight 自身逻辑，本环零主动 kill。
3. P1 有界跳过取样（C22 环 2 加固语义）未在本环触碰；P3 加固后 7 条断言全绿，无跳过面扩大。
4. 本环 ctx 于差分步骤后触及 120K 软提醒——收官产物、台账终态、放锁在软提醒后一次收齐，无跨会话拖尾。

# C22 · Stage 2 —— 按裁定实施（仅加固脆弱断言 · 缺陷卡交人工 · 产品码零改动）

> 链 `relay-chain-20261203-200456` · 标签 `[1203-2004]` · 环 2/4（relay-02of04）· session `24e50a32-3e6a-4717-ab12-4e9f73132d63` · 2026-12-03 20:5x–21:1x
> 本环仓内改动仅三类：`tools/suites/poll-subscribe-e2e.cjs`（环 1 裁定的三处加固）+ 本产物 + C21 同名产物归档副本 `stage-2-c21-inventory.md`（17697 B，复制不删原件，覆盖前归档）。跑批日志落仓外 `C:/Temp/ecclaw-verify/c22-stage2/`。无 git 写。
> 台账起点核验：`status=running`、`current_stage=2`、`max_stages=4`、锁持有者=本环（20:54 / 20:59 / 21:06 三次 renew 成功）。
> 注：本环为环 2 重启件——首个 link2 尝试（`9b4e7c2a`）被操作者 TaskStop 误杀（零半截写入），恢复配方见台账 notes。

## 1. 对环 1 裁定的一处实测纠偏（如实记录，不掩盖）

环 1 裁定的加固手段「`next_event` 加 `kinds:['observe']`」**在产品侧不存在**：`ecclaw_next_event` 的 schema 仅 `sinceSeq`/`timeoutMs`（`host-server.mjs` L362-375，`additionalProperties:false`），处理函数只透传这两项（L760-764），桥/服务侧同样无过滤（环 1 自证 `hostNextEvent(sinceSeq,timeoutMs)` = 全局流长轮询）。`kinds` 参数属 `ecclaw_events_since`/`event_replay`/`event_summary`/`event_export`（L376-403 等）——环 1 的锚点「L362-397」横跨了两个工具定义，误读了归属。

**字面照传 `kinds` 会被静默忽略（假加固，套件照红）**，故按裁定意图（把取样收窄到 observe、断言语义不放宽）与计划文档环 2 的加固手段口径（「显式等待 / 轮询 / 顺序锚点」）在**套件内等价实现**：有界跳过取样 + 状态锚点轮询。写集不变（仅套件文件）、断言名与判定语义不变、不触发 blocked（非验收歧义/非写集冲突）。环 1 的真因分析本身全部成立，仅手段锚点有误。

## 2. 三处加固实施明细（`tools/suites/poll-subscribe-e2e.cjs`，7 条断言名零改动）

### P1 `next_event#1 取到 observe 事件`（稳定红 6/6 → 绿 3/3）
- 新增 `nextObserveEvent(sinceSeq, tries=8)` 助手：循环 `next_event`，非 observe 事件推进游标续取，observe 即返回；预算耗尽/流空返回 null 如实判红（不吞失败）。
- e1/e2/e3 三处取样改用该助手（e1 起始游标 0，与原「不传 sinceSeq = 默认 0」语义一致）；断言 `kind==='observe' && seq>0`、`seq 递增` 逐字未动。
- 实证：R2/R3/R4 三轮 `[2] next_event#1 → kind:"observe"`（seq 909806/909811/909816），open_page 的 page 事件被正确跳过。

### P2 `宿主事件页出现 observe 事件`（间歇红 5/6 → 绿 3/3）
- **真因代码级定位（本环新增铁证，环 1 只到「blind click + 固定 sleep」层）**：「宿主事件」导航真身 = 活动栏图标按钮（`src/App.tsx` L537-549）：`title='宿主事件'` + `data-testid="act-host"`，按钮内容仅 Icon svg + 可选徽标数字——**textContent 永不含「宿主事件」四字**。旧表达式 `find(b=>b.textContent.trim()==='宿主事件')` 恒 `NO_BUTTON`；历史绿轮全靠视图恢复恰好停在宿主事件页（`data-view` 机制，phase104），红轮 = 恢复到设置页（uiText=服务商设置内容，与 C17 §7.2 / 环 1 R2/R3 铁证吻合）。间歇性的根源是**视图恢复的落点随机**，不是 click 时序。
- 加固：click 改 `document.querySelector('[data-testid="act-host"]')` 精确命中；固定 `sleep(1200)` 换有界轮询（10×300ms）等 `data-view="host"` 状态锚点（phase104 先例），锚点到位后再读 `.list li`，i=4 时未切换则重试一次 click；新增 `[5a]` 诊断行（click 结果 + data-view）。断言本体（前 5 条含 observe）不放宽。
- 实证：R2/R3/R4 三轮 `[5a] click=clicked data-view=host`。

### P3 `watch_stop 后不再产出新事件`（间歇红 3/6 → 绿 3/3）
- **语义修正（R1 实测教训）**：本环第一版把「排干中见到 observe」立即判泄漏 → R1 红（`残留 0，observe 泄漏`）。实证 e3 取样到 stop 生效之间（UI 轮询段 ~1-3s + sleep 1500ms，poll intervalMs=800）watch 仍合法产出**在飞 observe**（R2/R3/R4 每轮恰好 1 条）——在飞残留不是泄漏，立即判红会误杀（若保留该判据，三轮全红）。
- 终版：排干循环有界耗尽（上限 5→10，只补预算）直至流静默返回 null；在飞 observe 与其它事件一律消费计数；真泄漏（stop 后 observe 无限续产）由预算耗尽 `nullSeen=false` 判红。**nullSeen 判据不变**（环 1 裁定原样保留），断言名与 detail 格式不变（残留条数 = 在飞 observe + 其它）。
- 实证：R2/R3/R4 三轮 `[7] 残留 1 条（在飞 observe 1），最终 null = true`。

## 3. 沙箱验证（最终字节口径 ≥3 轮全绿判据达成）

命令 = `ECCLAW_LOG_DIR=C:/Temp/ecclaw-verify/c22-stage2/r<N> node tools/run-gui-suites.cjs poll-subscribe`（跑批器 preflight 自起 8898 夹具与 @9238 沙箱实例，真实 profile）。

| 轮 | 字节口径 | 结果 | 备注 |
|---|---|---|---|
| R1 | 中间版（P1 已加固；P2 仍旧 click 表达式；P3 误判在飞泄漏） | 5/2 红 | P1 翻绿实证；P2/P3 暴露本环两处新铁证（§2） |
| R2 | **终版** | **7/0 绿** | |
| R3 | **终版** | **7/0 绿** | |
| R4 | **终版** | **7/0 绿** | 三轮全绿，ZERO=0/缺段=0/豁免=0 |

环 1 的 3 条套件红（P1/P2/P3）全部消除，未新增红。**触发环 3 全量 L1 条件成立**（环 2 有套件改动且红点消除 ⇒ 跑全量 L1 立新基线；预期 8 FAIL → 5 FAIL 产品红保留，约 3266/5/5 量级，以环 3 实测为准，不虚报）。

## 4. 缺陷卡 A —— phase3r-e2e C2「summary total vs 回放单类 2000 上限」口径不一致（产品真缺陷 · 交人工）

- **现象/复现**：`phase3r-e2e.cjs` 断言「C2 summary kinds=[approval] 的 total 与单类条数一致」**稳定红**：run191 `total=2029 vs 回放单类=2000`；C22 R1 `total=2234`（随真实 profile 事件累积持续增长）。复现步骤：真实 profile（approval 事件总量 > 2000）单跑 `phase3r-e2e` 即红，与夹具新旧无关。
- **根因（定性）**：`ecclaw_event_summary` 的 `total` = 不设上限的全量计数，而 `ecclaw_event_replay` 的 `limit` 上限 2000（`host-server.mjs` schema「最多返回多少条（默认 200，上限 2000）」）⇒ total > 2000 后两口径**永不相等**，必然稳定红。既有候选 #8「phase3r C2 的 2000 上限口径」同族。未下钻到行级修复点（本链产品码零改动授权边界）。
- **修复建议（产品侧裁量，人工批写集）**：统一对账口径——summary 在「与回放对账」语境同施 2000 截断、或回放支持分页取满、或产品明确 total 语义后由人工改断言对齐产品语义。**禁止**链内把断言改成 `min(total,2000)`（= 放宽，掩盖真红）。
- **影响面**：事件汇总/回放对账在所有 >2000 事件的 profile 上永久红；L1 基线 1 条常驻红（run191 起）。

## 5. 缺陷卡 B —— whitelist-e2e 写操作票据终态推进/白名单落盘链路断（产品真缺陷疑似 · 交人工）

- **现象/复现**：`whitelist-e2e.cjs` **稳定 1/4**（run191、C17 单跑、C22 R1 新夹具复现一致，与夹具新旧无关）：①「首次点击票据终态 executed 且计数 +1」→ `final=undefined`、计数 128→128（run191）/ 1→1（R1）冻结；②「白名单已落盘 127.0.0.1」→ 落盘文件空 `[]`；③④二次点击仍 `status=pending`、计数不涨。复现步骤：真实 profile 沙箱跑 `whitelist-e2e`，票据停 pending、无终态、白名单不落盘。
- **根因（疑似，未行级定性——环 1 零改动授权 + 本环写集仅 poll-subscribe）**：同族 `agent-guard-e2e`（确认卡片流）绿 ⇒ 非卡片全局不弹；疑点集中在 **whitelist 路径的票据终态推进（requested→executed/rejected/timeout）与白名单落盘链路**。既有候选 #9「whitelist 看门狗/票据终态」同族；phase3n 记忆「护栏卡不弹两因（hostWriteGuard 遗留、默认仅本次）」可查。
- **修复建议**：人工下钻 `electron/main` 票据状态机终态推进与 whitelist 持久化写点；修复后单跑 `whitelist-e2e` 应 5/0。
- **影响面**：写操作白名单对真实 profile 不可用（放行不生效、审计断链）；L1 基线 4 条常驻红。
- **纪律**：套件断言如实反映产品状态，**未做任何加固/放宽**（改了就是掩盖真红）。

## 6. C17 那 5 条（agent-guard cardSeen 族）—— 本环无动作（照环 1 裁定）

裁定 = 环境时序瞬时（4 个独立观测点全绿；C18 已证伪陈旧夹具归因；断言对计数鲁棒）。无可加固对象，未动一字。登记观察项：再现时按 C18 建议做同用例 n 次重复取证。

## 7. 越界与纪律核对（本环）

- 仓内改动：**仅** `tools/suites/poll-subscribe-e2e.cjs`（三处加固 + 诊断行，7 条断言名/判定语义零改动、零删除、零放宽、零新建套件文件）+ `docs/relay/stage-2-inventory.md`（本产物）+ `docs/relay/stage-2-c21-inventory.md`（C21 原件归档副本，复制不删）+ 台账 patch 文件 `docs/relay/c22-stage2-{append,done}.json`。
- **产品码零改动**：`electron/** src/** resources/**` 未触一字节（§1/§2 的产品侧读码均为只读取证）。跑批器/差分器/`.ps1` 零改动。无 git 写。未删任何文件。
- 锁：20:54 / 20:59 / 21:06 三次 `LOCK_RENEWED`（holder=本环 session）。
- 仓外产物：`C:/Temp/ecclaw-verify/c22-stage2/{r1,r2,r3,r4}/` + `c22-stage2-r{1,2,3,4}-stdout.log`。
- 环境：全程跑批器沙箱装置（preflight 自起夹具/实例）；未触 9223；未抢前台。

## 8. 交给 Stage 3（实测对拍）

1. **全量 L1**（触发条件已成立：套件有改动且 3 条红消除）：立新基线句，预期 5 FAIL（whitelist 4 + phase3r 1，产品红保留）、PASS ≈3266、SKIP 5，**以实测为准**。
2. 门禁：跑批器自测 **142/0**、差分器自测 **72/0**（本链未触碰两者，应逐字不变）；`pnpm typecheck` / `pnpm build`（套件是 `.cjs` 不入编译面，预期不受影响，跑一遍作数）。
3. 红线复核：产品码零改动（git status 应只有本链声明写集）、MCP 恒 27、零新增依赖。
4. 跑批纪律：先跑自测再补夹具（自测 T17④ 会杀在位 8898 夹具）；GUI 回归一律沙箱；9223 不碰；端口判定用 TCP connect。
5. 缺陷卡 A/B（§4/§5）随收官总账交人工，**链内不动产品码**。

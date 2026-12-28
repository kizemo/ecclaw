# E77 报告：L1 全量回归补跑与新增红点清单（家规触发条件②补跑 · 零源码改动）

## 一、背景与目标

- **承接**：E76 收口交接卡 `handoff-ecclaw-ecommerce-e76-closeout-2026-12-28.md` §六 候选 1「L1 全量回归补跑（家规触发条件已达成时必跑）」。
- **家规依据**：`AGENTS.md` 行 15 —— L1 全量触发条件**二选一**：① 改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`；② **累计 5 阶段未跑过全量**。
- **本轮目标**：核实触发条件并补跑 L1 全量，产出**与上一轮逐套差分后的「新增红点清单」**（家规行 13：L1 产出不是 PASS 数，是新增红点清单）。
- **同时订正**：E32–E76 各阶段台账里「零源码改动 ⇒ 未达 L1 触发条件」的归因**只核对了条件①**，漏核条件②。

## 二、改码前现状（盘上实测）

- L1 全量**最后一次实跑** = §五十五（E31 · 2026-12-25 · 122 套 · 3935 PASS / 5 FAIL / 5 SKIP / 2 RC_FAIL）；其后 E32→E76 **累计 43 个阶段**未再跑过全量 ⇒ **触发条件②自 E36 起即已成立**（E35 台账自述「累计 4 阶段」，是最后一次正确计数）。
- 四表套件数与基线恒等：SELF 25 + ISOLATED 6 + FIXTURE 3 + REAL 88 = **122 套**（`node tools/run-gui-suites.cjs --list` 实测）⇒ 零新增 / 零下线 GUI 套件。
- **零产品代码改动**：自 E31 基线后 `src/**` / `electron/**` / `resources/**` 最后一次改动在 2026-12-24（E0–E11 入库批）⇒ `release\dist\win-unpacked`（2026-12-25 09:03）仍是当前产品代码的构建产物 ⇒ L1 无需重建即可代表现状。
- 工作区开工前干净（HEAD `40b252f`，`main...origin/main` ahead 0 / behind 0）。

## 三、方案对比与裁决

| 候选 | 内容 | 裁决 |
|---|---|---|
| 候选 1 | L1 全量回归补跑 + 新增红点清单 | **本轮采用** —— 家规触发条件②已成立，是候选清单第 1 项；且不需要用户额外授权（触发条件达成即必跑） |
| 候选 2 | `string` 在 imgA/imgB 禁用 + 迁移 E68 21.17 `commaInStr` 断言 | 本轮不做 —— 需改既有断言，需单独授权 |
| 候选 3 | 跨几何端到端 | 本轮不做 —— 需改环境 |
| 候选 4 / 5 | 设计题 | 本轮不做 |

- **裁决理由**：本轮**零源码改动**（条件①不成立），但条件②成立 ⇒ 按家规必须补跑；跑批窗口内只做只读工作与文档收官（家规行 22）。

## 四、改动明细

- **零产品代码改动**（`src/**` / `electron/**` / `resources/**` / `tools/**` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · 零新增 GUI 套件。
- **新增**：`docs/ecommerce-integration/ec-77-report.md`（本文件）· `handoff-ecclaw-ecommerce-e77-2026-12-28.md`（仓库根，gitignored 不入库）。
- **台账收官（5 处台账 + 1 处家规 = 6 个文件）**：`docs/ecommerce-integration/ec-77-report.md`（新增）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md` 增 §三十八 · `docs/relay/c46-gate-baseline.md` 增 §九十九 + 顶部勘误条 · `README.md` 增 §5.290 + 索引行改截至 §5.290 · `task.md` 增第二百九十八阶段 · `AGENTS.md` 行 15 下补触发条件②计数口径注。
- **家规补注**：`AGENTS.md` 行 15 下增触发条件②的计数口径补注（自上一次全量实跑起，每阶段未跑全量计 1，达到 5 即触发，与是否改源码无关）—— 只补口径，不改规则。

## 五、自测（已跑）

- 五项自测**本轮全部重跑**（跑批结束后串行执行，`NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`）：`node tools/e36-visual-audit-selftest.cjs` → **973 / 0**（EXIT=0）· `node tools/e35-data-selftest.cjs` → **102 / 0**（EXIT=0）· `node tools/out-consistency-check.cjs --selftest` → **99 / 0**（EXIT=0）· `node tools/run-gui-suites-selftest.cjs` → **219 / 0**（EXIT=0）· `node tools/ecommerce-selftest.cjs` → **1574 / 0 / WARN 3**（EXIT=0）。
- 与 E76 基线**逐项恒等**；零断言变更 ⇒ 按铁律 23 **门禁基线不加节**；`ecommerce-selftest` 的 3 条 WARN 是已登记的 prompts 重组长度差（`image-fact-identification` 575 vs 568 · `image-style-refresh-qc` 1244 vs 1237 · `ecommerce-video-director` 786 vs 790），非本轮新增。

## 六、离线复核（差分判读，已核验）

- 差分器：`node tools/regress-diff.cjs`（上一轮 summary = E31 权威轮 `runs\2026-12-25T03-14-57-529Z-419572\gui-summary.txt`，本轮 summary = `runs\2026-12-28T02-41-13-909Z-56844\gui-summary.txt`，带 `--logs=<本轮原始日志目录>`）。
- 套件数：基线 122 → 本轮 122（增量 0）。
- 原始计数：PASS 3935 → **3969**（Δ 34）· FAIL 5 → **0**（Δ -5）· SKIP 5 → **5**（Δ 0）。
- **新增红点清单**（本轮有红套件逐套归类）：

- 本轮 **零红点**（无任何套件 FAIL>0）。

- **PASS 减少但 FAIL 未增**：

- 无「PASS 减少但 FAIL 未增」的套件。

- 零断言 / 缺段套件：无；上轮有本轮无：无。
- 判读结论：**全绿**：本轮 122 套零红点，与 E31 基线逐套差分后**无新增红点**。

## 七、L1 全量实跑（本轮已跑）

- 跑批器：`node tools/run-gui-suites.cjs`（全量四表）⇒ 轮次目录 `C:\Temp\ecclaw-verify\runs\2026-12-28T02-41-13-909Z-56844`（`gui-summary.txt` + 122 份 `gui-*.log` + `gui-run-scope.json`）；起跑时间 2026-12-28 10:41:13（+08:00）。
- 终值：**122 套 · 3969 PASS / 0 FAIL / 5 SKIP**；有红套件 **0** 套；新增红点 **0** 项。
- 差分器 / 单跑复核 / 复核补充：

- 差分器判读（`node tools/regress-diff.cjs`，基线 = E31 权威轮 `runs\2026-12-25T03-14-57-529Z-419572\gui-summary.txt`，本轮 = `runs\2026-12-28T02-41-13-909Z-56844\gui-summary.txt`，带 `--logs=<本轮原始日志目录>`）：**DIFF_EXIT=0**；套件数 **122**（上轮 122）· 原始 **PASS=3969 FAIL=0**（上轮 PASS=3935 FAIL=5）· 本轮 scope 判定为**全量**（`picked=[] only="" selected=122 ran=122`，自动探测 `gui-run-scope.json`）· **新增红点 0 项**（其中必须单跑复核 0 项）· 待单跑复核清单 **0 项** · 红点自愈 **1 项**（`agent-guard-e2e.cjs: 2/5 → 7/0`）· 日志来源 **122 项全部命中**（前缀候选序 gui → run，无歧义、无跨轮残留、无漏计校正项）· 扣除新增红点后 **PASS=3969 FAIL=0**。
- 跑批器自检口径（跑批日志尾部，逐项盘上回读）：`=== ZERO: 0 个零断言套件 ===` · `=== 缺段: 0 个套件阶段未跑全 ===` · `=== 豁免: 0 个套件 rc≠0 但不计红 ===` · `=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===` · `=== ALL: 3969 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===`。
- 跑批时长：2026-12-28 10:41:13 → 11:17:09（+08:00），约 36 分钟（E31 权威轮约 67 分钟）。
- E31 轮的 3 套有红在本轮**全部自愈**：`agent-guard` 2/5 → **7/0**；`phase4u` 27/0（E31 断言未跑完）→ 本轮阶段跑全；`phase58` 6/0（E31 断言未跑完）→ 本轮阶段跑全（跑批器「缺段 0 个」独立佐证）。

- 定向单跑复核：**本轮无需执行** —— L1 全量终值 **3969 PASS / 0 FAIL / 5 SKIP（0 个套件有红）**，差分器「新增红点 0 项 / 待单跑复核清单 0 项 / 必须单跑复核 0 项」⇒ 按 `AGENTS.md` 行 18 三档判读，本轮无「必须单跑复核」对象，故不另起定向复核轮（家规行 21「不重复跑旧套件」）。
- 诚实边界：E31 轮的三套有红在本轮是**自愈**（`agent-guard` 2/5 → 7/0；`phase4u` / `phase58` 断言跑全），即**本轮零红点**这一结论来自「本轮全量实测 + 与基线逐套差分 + 跑批器零断言/零缺段自检」三重交叉，不是靠与基线数字相等推断出来的。

## 八、边界与诚实清单

1. **本轮零产品代码改动** —— L1 的作用是**证伪「长期未跑全量期间积累了静默回归」**，不是产出新功能；本轮不新增断言、不新增套件、不改任何产品文件。
2. **归属边界**：若本轮红点与 E31 基线同名同数，按家规行 18 判为既有跑批期抖动（需定向单跑复核转绿才可下此结论，单靠数字相等不构成证明）；本报告只登记**实测数字与判据**，不把「数字相等」直接写成「无回归」。
3. **未跑真站套件** `phase3s` / `phase3q`（铁律 3，会操作真实淘宝 / 生意参谋登录态）。
4. **未出包**：本轮无产品代码改动 ⇒ 不需要 `npx electron-vite build` / `pnpm dist`；`release\dist` 仍是 2026-12-25 的 E26 产物。
5. **历史归因勘误**：E32–E76 台账「未达 L1 触发条件」的归因不成立（漏核条件②），已在 c46 顶部加勘误条并在 §九十九 记明细；**历史行本身不作批量改写**（保持各阶段原始记录可追溯），只补权威勘误与正确口径。
6. **未起接力链**：用户本轮未下达「启动接力链 / 继续接力 / 自动推进」指令，按 `AGENTS.md` 行 108 不得由本会话代起。
7. **已入库并 push**：本轮 6 个文件已按用户逐文件点名授权入库并 push（`54af751` E77 内容 6 文件 + 本回执 hash 与入库状态回填 5 文件）；`origin/main` 推送前 ahead 1 / behind 0，本回执提交后 push 同步。
8. **运行期产物**全部落 `C:\Temp\ecclaw-verify\`；未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`。

## 九、证据路径

- 本轮跑批目录：`C:\Temp\ecclaw-verify\runs\2026-12-28T02-41-13-909Z-56844`（`gui-summary.txt` / 122 份 `gui-*.log` / `gui-run-scope.json`）
- 本轮跑批总日志：`C:\Temp\ecclaw-verify\l1-e77.log`
- 上一轮基线 summary：`C:\Temp\ecclaw-verify\runs\2026-12-25T03-14-57-529Z-419572\gui-summary.txt`
- 差分器输出：`C:\Temp\ecclaw-verify\e77\regress-diff-e77.json`
- 结构元素频次普查（家规行 81 选题前必跑项，已完成）：`C:\Temp\ecclaw-verify\axe-census-124.json`（14396 B · 2026-12-28 10:43:27 落盘 · 计数维度：根目录 / 语料 / docx / xlsx / pptx）。
- 台账落点：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §三十八 · `docs/relay/c46-gate-baseline.md` §九十九（+ 顶部勘误条）· `README.md` §5.290 · `task.md` 第二百九十八阶段
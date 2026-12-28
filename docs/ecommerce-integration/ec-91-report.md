# E91 报告：条件② 5/5 触发的 L1 全量回归轮（122 套 · 3969 PASS / 0 FAIL / 5 SKIP · 与 E86 差分四栏全零）（E90 交接卡 §三 推荐候选落地）

- 日期：2026-12-29（运行目录时间戳为 UTC `2026-12-28T16-38-32Z` 路径，本地已跨日）· 批次：E91 顺延批次 · 性质：**零代码改动验证轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e90-2026-12-29.md` §三 推荐候选「E91 = 条件② 5/5 触发的 L1 全量回归轮」（L1 协议强制触发）
- 选题口径：用户本轮指令「继续推进 E89 并**至少完成三个阶段**，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 采用推荐候选；**用户未显式勾选**（按铁律 10 在 README §5.304 / task.md 第三百一十二阶段状态行 / 交接卡 三处标注）。

## 一、背景与目标

- E86（序 307）跑完上次 L1 全量后，已依次闭合 E87（308）· E88（309）· E89（310）· E90（311）四个阶段；按 L1 协议，自上次全量起累计闭合 / 在飞达到 5 个阶段（条件② 5/5）必须重跑一次 L1 全量并做与上轮的差分。
- 本轮目标：跑一次 L1 全量（`node tools/run-gui-suites.cjs --l1-stage=E91 --l1-stage-ordinal=312`），确认 122 套全绿且跑批器自动登记 `docs/relay/l1-full-runs.json`；再用 `tools/regress-diff.cjs` 与 E86 的 `gui-summary.txt` 做四栏差分（新增套件 / 新增红点 / 消失或不一致 / 计数变化），确认无新增红点、无计数漂移。

## 二、开工第一步

- **L1 探针**：`node tools/l1-stage-count.cjs --stage=E91 --stage-ordinal=312 --json=C:/Temp/ecclaw-verify/e91/l1-stage-count-e91.json` ⇒ **EXIT 0**（JSON **3,307 B** · sha16 `1D9D42FE01B8E236`）：
  - 上次 L1 全量 = **E86**（序 307 · 122 套 · 3969 PASS / 0 FAIL / 5 SKIP）· 已闭合 **309**（末阶段序 311）
  - 自上次 L1 起已过：已闭合 **4**（序 308 E87 · 309 E88 · 310 E89 · 311 E90）+ 在飞 **1**（E91 · 序 312）= **5 / 5**（阈值 5）
  - 条件①（契约 / 主进程 / preload 三文件 `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` 自上次 L1 以来有改动）**未触发**（`changed:[]` · `triggered:false`）
  - 条件②（累计阶段数达阈值）**已触发（`count:5` · `triggered:true`）** ⇒ 判定 **TRIGGERED ⇒ 本阶段必须跑 L1 全量**
  - 台账体检：阶段标题 **309** 条 · 序号重复 **2** 组（序 93 / 序 3）· 轮次标题 **10** 条 · 序回退 **47** 处 · 噪声最大序 **228** < 上次 L1 基线序 307 ⇒ `confined`（不影响计数）；历史缺口 3 段（E31→E77 45 · E77→E81 3 · E81→E86 4，既有、非本轮引入）。

## 三、改动

- **零代码改动**：`tools/**` / `src/**` / `electron/**` / `resources/**` 全部未动 ⇒ 无需 `electron-vite build`。
- 本轮唯一的纳入入库的非台账文件改动：L1 跑批器在跑完后**自动追加**的 `docs/relay/l1-full-runs.json` 登记条目（+10 行，尾部新增 E91 条目：stage E91 · stage_ordinal 312 · date 2026-12-28 · suites 122 · pass 3969 · fail 0 · skip 5 · summary 指向本轮运行目录）。
- 否决备选：① 跳过本轮全量等条件①触发（违反 L1 协议强制条件②）；② 只跑受影响族（条件② 触发时协议要求全量）；③ 真站套件（家规禁用，需单独授权）。

## 四、验证

- **e36 自测**（本轮实跑）：`node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=985 FAIL=0**（EXIT 0）。
- **L1 全量**（后台任务 · `ECCLAW_SANDBOX=1` · `node tools/run-gui-suites.cjs --l1-stage=E91 --l1-stage-ordinal=312`）⇒ **EXIT 0**；日志 `C:/Temp/ecclaw-verify/e91/l1-full-run-e91.txt`（**16,121 B** · sha16 `65B4D324A6CFA892`）：
  - 终行：`=== ALL: 3969 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===`；`ZERO: 0 个零断言套件` · `缺段: 0` · `豁免: 0` · `SKIP_HEAVY: 0`
  - SKIP 5 明细：`phase89-e2e.cjs` 1 · `phase95-e2e.cjs` 2 · `phase96-e2e.cjs` 2（与上轮 E86 同源，非新增）
  - 自动登记：日志尾部明确 `L1 登记：已追加 E91（序 312）· 122 套 · PASS 3969 / FAIL 0 / SKIP 5`；`docs/relay/l1-full-runs.json` 现 **5** 条（尾部为 E91 条目），**无需另跑** `tools/l1-record-run.cjs`
  - 运行目录 `C:/Temp/ecclaw-verify/runs/2026-12-28T16-38-32-409Z-53712/`：`gui-summary.txt`（5,327 B · `DB210548D7DEBBA8`）· `gui-run-scope.json`（6,559 B · `5BD5BAA2A4E43A6B`；`probed:true` · `usable:true` · `matchedCur:true` · `targeted:false` · `selected` 122 套 = 全量）
- **差分（E86 → E91）**：`node tools/regress-diff.cjs C:/Temp/ecclaw-verify/runs/2026-12-28T12-38-27-214Z-112312/gui-summary.txt C:/Temp/ecclaw-verify/runs/2026-12-28T16-38-32-409Z-53712/gui-summary.txt --logs=C:/Temp/ecclaw-verify/runs/2026-12-28T16-38-32-409Z-53712 --json=C:/Temp/ecclaw-verify/e91/diff-e86-e91.json` ⇒ **EXIT 0**；JSON **56,316 B** · sha16 `CE614C02E0F30E27`；文本 `rt-regress.txt` **17,116 B** · sha16 `D9678919E10847C4`：
  - 套件数 **122 = 122**（上轮 122）· PASS **3969 = 3969** · FAIL **0 = 0** · 文本结论行「**扣除「新增红点」后 PASS=3969 FAIL=0**」
  - 四栏逐项：新增套件 `newSuites []` = 0 · 新增红点 `added []` = 0（必须单跑 `mustRecheck []` = 0 · 待单跑 0）· 消失套件 `missing []` / 红点自愈 `healed []` / 同名同数噪声 `sameNoise []` / `misc []` 全 0 · 计数变化 0 套（122 套逐项恒等）· 日志与 summary 不一致 `logSummaryMismatch []` = 0 · `logSources` 122 · scope 全量 `matchedCur:true`
  - 红点归属：**无新增红点（全绿）**；无必须单跑项。

## 五、门禁与基线

- 铁律 23：本轮**零代码改动、零断言变更** ⇒ 全部基线逐项恒等：e36 985 / 0（本轮实跑）· e35 102 / 0 · out 99 / 0 · gui 245 / 0 · ecommerce 1574 / 0 / WARN 3 · L1 探针 110 / 0 · 登记工具 56 / 0 · 差分器 198 / 0；e36 内嵌 gui 对照基线保持 245（E89 已登记于 c46 §一百一十一）。
- L1 登记变动：`docs/relay/l1-full-runs.json` 新增 E91 条目（跑批器自动追加）——属登记而非基线变更 ⇒ c46 本节只做验证登记。
- 本轮之后 L1 计数归零重新起算（下次全量基线 = E91 序 312 · 122 套 3969/0/5）。

## 六、边界与诚实清单

- 本轮零代码改动，未跑 L0 GUI 受影响族单跑（无受影响族）；未跑真站套件；未出包；未起接力链；运行期产物全部落 `C:\Temp\ecclaw-verify\e91` 与运行目录 `C:\Temp\ecclaw-verify\runs\2026-12-28T16-38-32-409Z-53712`。
- 探针报告的历史缺口 3 段（E31→E77 等）为台账既有缺口，本轮未处理。
- 运行目录名与 `l1-full-runs.json` 条目 date 字段为 UTC 日期 2026-12-28，本地按 2026-12-29 记。
- **用户未显式勾选选题**（铁律 10 三处标注）；台账数字全部盘上回读。

## 七、证据路径

- 探针 JSON：`C:/Temp/ecclaw-verify/e91/l1-stage-count-e91.json`（3,307 B · `1D9D42FE01B8E236`）
- L1 全量日志：`C:/Temp/ecclaw-verify/e91/l1-full-run-e91.txt`（16,121 B · `65B4D324A6CFA892`）
- 运行目录：`C:/Temp/ecclaw-verify/runs/2026-12-28T16-38-32-409Z-53712/`（`gui-summary.txt` 5,327 B · `DB210548D7DEBBA8` · `gui-run-scope.json` 6,559 B · `5BD5BAA2A4E43A6B`）
- 差分：`C:/Temp/ecclaw-verify/e91/diff-e86-e91.json`（56,316 B · `CE614C02E0F30E27`）· `rt-regress.txt`（17,116 B · `D9678919E10847C4`）
- 脚本：`C:/Temp/ecclaw-verify/e91/apply-e91.cjs` · `backfill-e91.cjs`
- 台账：本报告 · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §五十二 · `docs/relay/c46-gate-baseline.md` §一百一十三 · `README.md` §5.304 · `task.md` 第三百一十二阶段 · `docs/relay/l1-full-runs.json`（E91 条目）· 交接卡 `handoff-ecclaw-ecommerce-e91-2026-12-29.md`（仓库根，gitignored）

## 八、入库回执（2026-12-29）

- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) `af50235`（2 文件：`docs/ecommerce-integration/ec-91-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `02b0d3b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（6 文件：上述 5 文件 + L1 跑批器自动登记的 `docs/relay/l1-full-runs.json` E91 条目）；`handoff-ecclaw-ecommerce-e91-2026-12-29.md` 按家规**不入库**。

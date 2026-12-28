# E86 报告：台账早期区噪声治理 —— 「均在早期区」从硬编码改为实测护栏 + 自测 T15（E85 交接卡 §三 推荐候选 1 落地）

## 一、背景与目标

- **上一棒**：E85（`handoff-ecclaw-ecommerce-e85-2026-12-28.md`，仓库根，不入库），收官态 `origin/main = 3fa4feb`。
- **选题来源**：E85 交接卡 §三 **推荐候选 1** = **台账早期区噪声治理**。
- **选题口径**：用户本轮指令为「继续推进 E86；开工先跑探针，选题取 handoff §三 推荐候选 1，用户未显式勾选」—— **未逐项点名候选** ⇒ 按 `AGENTS.md` 铁律 10 取 E85 交接卡 §三 的**推荐项**，在 README §5.299 / task.md 第三百零七阶段的状态行 / handoff **三处标注「用户未显式勾选」**。
- **问题实测（`C:/Temp/ecclaw-verify/e86/ledger-noise-audit.json`，只读量化）**：阶段标题 **304** 条 · 末阶段序 **306** · 序号重复 **2** 组（序 **93**：`task.md` 行 2254「第九十三阶段第二轮」/ 行 2273「第一轮」；序 **3**：行 3379「第三阶段必做 2」/ 行 3460「必做 1」）· 序回退 **47** 处（最大涉及序 **99**）· 轮次标题 **10** 条（最大序 **228**）⇒ `noiseMaxOrdinal = 228` · 低于 E31 基线序 252（`confinedBelowE31Baseline=true`）与上次 L1 基线序 302（`confinedBelowLastL1=true`）。
- **发现的口径缺陷**：探针 `tools/l1-stage-count.cjs` 注释写「这些异常全在阶段序 100 以下的早期区」，**与实测不符**（轮次标题最高到序 **228**）；输出行「（均在早期区，不影响计数）」是**硬编码字符串**，不是从数据算出来的 ⇒ 台账日后若在序 > 基线处出现新噪声，探针照样打印「不影响计数」。
- **目标**：① 把「噪声被上次 L1 基线序隔离」从硬编码改成**实测护栏**（`assessLedgerNoise` / `formatLedgerAuditLine`：噪声最大序 < 基线序 ⇒ 不影响计数；≥ 基线序 ⇒ **越界告警，须人工复核**）；② 修正不准确注释；③ 在既有探针自测文件 `tools/l1-stage-count-selftest.cjs` 并入 **T15** 组 **10** 条（含越界 / 判别性翻转 / 无噪声夹具）⇒ **100 → 110 / 0**；④ 按铁律 23 在 `docs/relay/c46-gate-baseline.md` §一百零八 登记基线变更；⑤ 按家规行 24 出 **E81 → E86 四栏正式判读**。

## 二、开工第一步：L1 阶段计数探针 + axe-census 普查

`node tools/l1-stage-count.cjs --stage=E86 --stage-ordinal=307` ⇒ **EXIT 0**：

- 上次 L1 全量 = **E81** · 2026-12-28 · 阶段序 **302** · 122 套 **3970 / 0 / 4**。
- 阶段台账：`task.md`（已闭合 **304** 个阶段，末阶段序 **306**）。
- 自上次 L1 起已过：已闭合 **4**（E82 · E83 · E84 · E85）+ 在飞 **1**（E86 · 序 307）= **5 / 5**（阈值 5）。
- **条件① 未触发** —— 共享契约零改动（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）。
- **条件② 已触发（5 / 5）** ⇒ **判定：已触发 ⇒ 必须跑 L1 全量并登记**。
- 台账体检：阶段标题 **304** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（打码前输出仍是硬编码的「均在早期区，不影响计数」）；相邻 L1 间隔审计 = **45**（E31 序 252 → E77 序 298）+ **3**（E77 → E81）+ **5**（E81 → E86）。

`node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/e86/axe-census-133.json` ⇒ **EXIT 0**，**14,396 B** · sha256 前 16 `CDD345EF4DDA2455`（与 E85 的 `axe-census-132.json` 逐字节同；语料：docx 88 / xlsx 84 / pptx 42 / pdf 151）。

### 2.1 L1 全量（条件② 5 / 5 触发，后台 + 沙箱）

- 命令：`ECCLAW_SANDBOX=1` · `NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules` · `node tools/run-gui-suites.cjs --l1-stage=E86 --l1-stage-ordinal=307 --l1-date=2026-12-28`（跑批日志 `C:\Temp\ecclaw-verify\e86\l1-full-run-e86.txt`、运行目录 `C:/Temp/ecclaw-verify/runs/2026-12-28T12-38-27-214Z-112312`）。
- 结果：**122 套 · PASS 3969 / FAIL 0 / SKIP 5**，红点套件 **0**；登记表 `docs/relay/l1-full-runs.json` 已由跑批器追加 **E86（序 307）** 条目（`summary` 指向 `C:/Temp/ecclaw-verify/runs/2026-12-28T12-38-27-214Z-112312/gui-summary.txt`）。
- **未跑真站套件** `phase3s` / `phase3q`（铁律 3）；未出包（零产品代码改动）。

## 三、方案对比与裁决

| 方案 | 做什么 | 取舍 |
|---|---|---|
| A | 改写 `task.md` 历史早期区标题，消除重复序号 / 轮次标题 / 序回退 | **否决**：改标题会改阶段标题计数（304 会变），破坏旧文档对行号的引用，且对「自上次 L1 起过了几个阶段」的计数**零收益**（旧序标题本就因序 ≤ 基线被排除） |
| **B（采纳）** | 探针把「早期区隔离」从硬编码改为**实测护栏**：`analyzeStageLedger` 增返每类噪声最大序 + `noiseMaxOrdinal` → `assessLedgerNoise(audit, baselineOrdinal)` 判 `confined`；`formatLedgerAuditLine` 输出「噪声最大序 N < 上次 L1 基线序 M ⇒ 不影响计数（实测）」或「越界告警，须人工复核」；修正注释；自测并入 **T15** 组 10 条 | 不动历史台账 ⇒ 计数不变；把「结论正确但依据靠猜」变成「依据可复核」；越界时机器会喊；复用既有自测文件（家规行 25「不重复起套件」）；零产品代码改动 |
| C | 只改注释 / 只改输出文字，不加实测 | **否**：输出行仍是写死的字，台账日后在序 > 基线处出新噪声照样「不影响计数」 |

**裁决**：取 B。

## 四、改动明细

### 4.1 探针改为实测护栏（`tools/l1-stage-count.cjs` · **20,873 B** · 501 行 · sha256 前 16 `83E6970E864530B5` · 纯 LF · 无 BOM · numstat **+43/-7**）

- 注释改写（写明 E86 实测数字：重复 2 组（序 3 / 序 93）· 序回退 47 处最及序 99 · 轮次标题 10 条最大序 228 · 噪声最大序 228 < E31 基线序 252；并写明原「全在阶段序 100 以下」与实测不符、原输出行是硬编码）。
- `analyzeStageLedger` 增返 `duplicateMaxOrdinal` / `descentMaxOrdinal` / `roundMaxOrdinal` / `noiseMaxOrdinal`（= 三类最大序的 max）。
- 新增纯函数 `assessLedgerNoise(audit, baselineOrdinal)` ⇒ `{ baselineOrdinal, noiseMaxOrdinal, confined, verdict }`（`noiseMaxOrdinal < baselineOrdinal` ⇒ `confined:true / verdict:'confined'`，否则 `'out_of_bounds'`）。
- 新增 `formatLedgerAuditLine(audit, baselineOrdinal)`：无噪声 ⇒「无噪声 ⇒ 不影响计数（实测）」；被隔离 ⇒「噪声最大序 N < 上次 L1 基线序 M ⇒ 不影响计数（实测）」；越界 ⇒「噪声最大序 N ≥ 上次 L1 基线序 M ⇒ 越界告警，须人工复核」。
- main 输出的台账体检行改用该函数（基线序取 `lastRun.stage_ordinal`）；JSON payload 增 `ledger_noise` 字段；模块导出补 `assessLedgerNoise` / `formatLedgerAuditLine`。

### 4.2 探针自测新增 T15（`tools/l1-stage-count-selftest.cjs` · **29,283 B** · 441 行 · sha256 前 16 `C73B0D87CCA6C9F9` · 纯 LF · 无 BOM · numstat **+40/-1**）

- 文件头组表改 `组表（T1-T15）` 并补 T15 说明行。
- **T15 组 10 条**（真仓侧 6 + 夹具侧 4）：四类噪声最大序均为整数 · `noiseMaxOrdinal` = 三类最大序的 max · 重复序号与轮次标题最大序**独立重算一致** · 真仓噪声被隔离在最后 L1 基线序之下（**实测**）· 真仓体检行含「噪声最大序」与「实测」且不含「越界告警」· 真仓 CLI 输出含实测体检行（不再含硬编码「均在早期区」）；越界夹具（序 400 轮次标题，基线 302）⇒ `confined=false` 且 `noiseMaxOrdinal=400` · 越界夹具体检行出现「越界告警」且不写「不影响计数」· **判别性**：同一越界夹具把基线序抬到 500 ⇒ `confined` 翻转为 `true`（判定随基线走）· 无噪声夹具 ⇒ `noiseMaxOrdinal=0` / `confined=true` / 行写「无噪声」。
- **并入既有文件**（家规行 25），**未另起套件**。
- **基线**：`l1-stage-count-selftest` **100 → 110**（**+10**，来源 **T15**）—— **基线变更项**，已在 `docs/relay/c46-gate-baseline.md` §一百零八 登记「基线值 + 变更来源」（铁律 23）。

### 4.3 台账收官（5 份）

- `docs/ecommerce-integration/ec-86-report.md`（新增，本文件）
- `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十七
- `docs/relay/c46-gate-baseline.md` §一百零八（含铁律 23 基线登记 + 四栏判读）
- `README.md` §5.299 + 索引行改截至 §5.299
- `task.md` 第三百零七阶段（含状态行与「用户未显式勾选」标注）

**零产品代码改动**（不改产品源码；只改探针工具实现 + 既有探针自测）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** 恒等 · GUI 套件数 **122** 恒等 · **本轮已跑 L1 全量**（条件② 5 / 5 触发）· **未出包**（`release\dist` 仍是 2026-12-25 的 E26 产物）· 未跑真站套件。

## 五、E81 → E86 四栏正式判读（家规行 24）

- **新增**：套件 **0**（122 → 122）· 新增红点 **0** 项（其中必须单跑复核 0 项 · 待单跑复核清单 0 项）。
- **消失**：套件 **0** · 红点自愈 **0** 项 · 同名同数噪声 0 项。
- **计数变化**：**1 套** `phase96-e2e.cjs` —— PASS **60 → 59** · FAIL **0 → 0** · SKIP **1 → 2**（PASS+SKIP 恒定 **61**）；合计 PASS **3970 → 3969**（-1）· FAIL **0 → 0** · SKIP **4 → 5**（+1）；其余 121 套逐项恒等。**读原始日志确认**：本轮 SKIP 的断言 = 「发送有明确结果（内核在跑但 60s 内没回 —— 文案由纯函数断言兜底）· botBefore=0」（E81 那轮该条 PASS；本轮内核在跑但 60s 内没回 ⇒ 条件断言跳过，**非回归**）；该套件另一条 SKIP「CDP 打桩拦 payload（window.ecclaw 被 contextBridge 冻结）」两轮一致。
- **红点归属**：新增红点 **0** —— 必须单跑复核 0 · 红点自愈 0 · 同名同数噪声 0 · PASS 减少但 FAIL 未增 1（`phase96-e2e.cjs` 条件断言 SKIP，差分器判「条件断言跳过，非回归」）⇒ 结论 = **无新增红点（全绿）**，无需单跑复核。
- 差分器 `node tools/regress-diff.cjs <E81>/gui-summary.txt <E86>/gui-summary.txt --logs=<E86 运行目录>` ⇒ **EXIT 0**；`--json=` 产物 **56,730 B** · sha256 前 16 `53E17ED8A1B02C6E`；口径：上轮 **E81**（2026-12-28 · 序 302 · 122 套 3970 / 0 / 4）→ 本轮 **E86**（2026-12-28 · 序 307 · 122 套 3969 / 0 / 5）。

## 六、自测（门禁，全部串行 EXIT 0，`NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`）

| 自测 | 本轮 | E85 基线 | 增量 |
|---|---|---|---|
| `tools/e36-visual-audit-selftest.cjs` | 985 / 0 | 985 / 0 | 0 |
| `tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 |
| `tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 |
| `tools/run-gui-suites-selftest.cjs` | 245 / 0 | 245 / 0 | 0 |
| `tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0（3 条 WARN 是已登记的 prompts 重组长度差） |
| `tools/l1-stage-count-selftest.cjs` | **110 / 0** | 100 / 0 | **+10**（T15） |
| `tools/l1-record-run-selftest.cjs` | 56 / 0 | 56 / 0 | 0 |
| `tools/regress-diff-selftest.cjs` | 198 / 0 | 198 / 0 | 0 |

- **铁律 23**：一项门禁计数基线变更已在 `docs/relay/c46-gate-baseline.md` §一百零八 登记「基线值 + 变更来源」（`l1-stage-count-selftest` **100 → 110**，来源 **T15**）；其余七项与 E85 基线**逐项恒等**。

## 七、诚实清单

1. **本轮已跑 L1 全量**（探针判定已触发 · 条件② **5 / 5**），结果见 §二.1；**未出包**（零产品代码改动 ⇒ 无需 build）、**未跑真站套件** `phase3s` / `phase3q`（铁律 3）、**未起接力链**（用户未下达「启动接力链 / 继续接力 / 自动推进」指令）。
2. 未改 `task.md` 历史早期区（重复 2 组 / 序回退 47 处 / 轮次标题 10 条原样保留）—— 取**护栏**不改写历史：护栏只在噪声最大序越界时告警，**不会替人修台账**。
3. `assessLedgerNoise` 的判据只有一条：「噪声最大序 < 上次 L1 基线序 ⇒ 不影响计数」；它**不验证**噪声是否真的是「早期」语义，也**不检查**噪声条目是否落在 `task.md` 的行号引用上。
4. 台账数字（304 / 306 / 2 / 47 / 10 / 228 / 99 / 93 / 3 / 100 / 110 / 122 / 3970 / 3970 / 4 / 0 / 14,396 / 2,787 类）全部来自本轮**盘上回读**与工具输出，**不从压缩摘要抄**。
5. 「用户未显式勾选」三处标注（README §5.299 / task.md 第三百零七阶段状态行 / handoff-ecclaw-ecommerce-e86-2026-12-28.md）已确认在册。

## 八、本轮踩到的坑

1. **探针注释「全在阶段序 100 以下」与实测不符**：实测轮次标题最高到序 **228** —— 结论（低于 E31 基线 252）仍成立，但依据必须改成跑出来的数（本轮 `ledger-noise-audit.json` 量化 + `noiseMaxOrdinal` 实测）。
2. **硬编码文字骗人**：「（均在早期区，不影响计数）」是写死的字符串，不是算出来的 ⇒ 自测 T15 专门加「真仓 CLI 输出不再含『均在早期区』」与「越界夹具出现『越界告警』」两条判别断言。
3. **PowerShell 内联 `node -e` 含反引号会被当转义符吞掉**（E84 / E85 坑仍有效）⇒ 含反引号的改码一律写脚本文件（`patch-e86.cjs`）。
4. **台账四文件纯 LF、无 BOM**；README 新小节挂载点仍在 §5.298 末尾与历史伪锚行 ``## 6. 技能与文件库` 之前。`` 之间，索引行替换「（截至 §5.298）」与「§5.x 各小节，§5.298 为最新（E85：」两处并各断言一次。
5. **T15 的「真仓」断言依赖登记表状态**：`realBaseline15 = realReg.lastRun.stage_ordinal` 取登记表最大序；本轮 L1 登记（E86 序 307）到位后跑自测，隔离判定才基于最新基线。基线序越大 ⇒ 越容易 `confined=true`（噪声最大序 228 不变）。

## 九、入库文件清单（7 个 + 1 个不入库）

| # | 文件 | 动作 | 入库 |
|---|---|---|---|
| 1 | `tools/l1-stage-count.cjs` | 改：实测护栏（`analyzeStageLedger` 增返最大序 + `assessLedgerNoise` + `formatLedgerAuditLine` + 注释更正 + `ledger_noise`）（+43/-7） | 已入库（`bf2b4a1`） |
| 2 | `tools/l1-stage-count-selftest.cjs` | 改：新增 T15 组 10 条（100 → 110）（+40/-1） | 已入库（`bf2b4a1`） |
| 3 | `docs/ecommerce-integration/ec-86-report.md` | 新增（本文件） | 已入库（`bf2b4a1`） |
| 4 | `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改：新增 §四十七 | 已入库（`bf2b4a1`） |
| 5 | `docs/relay/c46-gate-baseline.md` | 改：新增 §一百零八 | 已入库（`320ec14`） |
| 6 | `README.md` | 改：新增 §5.299 + 索引行改截至 §5.299 | 已入库（`320ec14`） |
| 7 | `task.md` | 改：新增第三百零七阶段 | 已入库（`320ec14`） |
| — | `handoff-ecclaw-ecommerce-e86-2026-12-28.md` | 交接卡（仓库根，`.gitignore` 第 25 行 `handoff-*.md`） | **不入库** |

## 九·五、入库回执（2026-12-28）

- **授权**：用户「继续推进 E86」授权按八步法推进推荐候选并入库推送；逐文件 `git add --`（**禁 `git add -A` / `git add .`**）。
- **提交序列**（**不 amend**）：
  1. `bf2b4a1` feat(verify) —— 5 文件：`tools/l1-stage-count.cjs` · `tools/l1-stage-count-selftest.cjs` · `docs/ecommerce-integration/ec-86-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` · `docs/relay/l1-full-runs.json`（E86 全量登记）
  2. `320ec14` docs(ledger) —— 3 文件：`docs/relay/c46-gate-baseline.md` · `README.md` · `task.md`
  3. 回填本回执的第三个 commit docs(ledger) —— 5 文件
- **推送**：**未完成** —— 2026-12-28 本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败（`schannel: failed to receive handshake`，exit=128；openssl 后端报 `unexpected eof while reading`；curl 经代理亦 `000`），多次重试仍失败；本地领先 3 个 commit（`rev-list --left-right --count origin/main...HEAD` = `0 3`），网络恢复后执行 `git push origin main` 补推。
- **不入库**：`handoff-ecclaw-ecommerce-e86-2026-12-28.md`。

## 十、证据路径

- 判定输出（改后复探针 `--stage=E87 --stage-ordinal=308`）：`C:\Temp\ecclaw-verify\e86\l1-stage-count-e87.json`（**2,860 B** · `F5A8E9AC6A58AFE`）
- 选题普查：`C:\Temp\ecclaw-verify\e86\axe-census-133.json`（**14,396 B** · `CDD345EF4DDA2455`）
- 噪声量化：`C:\Temp\ecclaw-verify\e86\ledger-noise-audit.json`（`analyze-noise.cjs` 产出）
- L1 全量：日志 `C:\Temp\ecclaw-verify\e86\l1-full-run-e86.txt` · 运行目录 `C:/Temp/ecclaw-verify/runs/2026-12-28T12-38-27-214Z-112312`（`gui-summary.txt`）· 登记表 `docs/relay/l1-full-runs.json`
- 差分判读：`C:\Temp\ecclaw-verify\e86\diff-e81-e86.json`（`tools/regress-diff.cjs` 产出）
- 补丁 / 插入脚本：`C:\Temp\ecclaw-verify\e86\patch-e86.cjs` · `insert-e86.cjs` · 台账正文源：`sec-e86.txt` · 报告源 `report-e86.md` · 门禁脚本 `run-gates.ps1`
- 门禁输出（8 份）：`C:\Temp\ecclaw-verify\e86\rt-e36.txt` · `rt-e35.txt` · `rt-out.txt` · `rt-gui.txt` · `rt-ecommerce.txt` · `rt-stagecount.txt` · `rt-l1record.txt` · `rt-regress.txt`
- 台账落点：`docs/ecommerce-integration/ec-86-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十七 · `docs/relay/c46-gate-baseline.md` §一百零八 · `README.md` §5.299 · `task.md` 第三百零七阶段

# E84 报告：E77 → E81 逐套件差分判读正式成文 + 判读结论成文要求写进家规（E83 交接卡 §三 推荐候选 1 落地）

## 一、背景与目标

- **上一棒**：E83（`handoff-ecclaw-ecommerce-e83-2026-12-28.md`，仓库根，不入库），收官态 `origin/main = a135c21`。
- **选题来源**：E83 交接卡 §三 **推荐候选 1** = 「用新差分器把 E77 → E81 的逐套件差分判读成文并入台账」（= E82 卡 §三 候选 2）。E81 相对 E77「无新增红点」此前只有结论、**没有成文的逐套件判读**；E83 只把「解析口径」写进家规，**没写「判读结论的正式成文要求」**。
- **选题口径**：用户本轮指令为「继续推进 E84 —— 开工先跑探针，选题取 handoff §三 推荐候选 1，用户未显式勾选 ⇒ 按铁律 10 在 README / task.md 状态行 / handoff 三处标注」—— **未逐项点名候选** ⇒ 按 `AGENTS.md` 铁律 10 取 E83 交接卡 §三 的**推荐项**，在 README §5.297 / task.md 第三百零五阶段的状态行 / handoff **三处标注「用户未显式勾选」**。
- **目标**：① 用新差分器 `tools/regress-diff.cjs` 对真实 **E77 → E81** 语料出正式**逐套件判读**（新增 / 消失 / 计数变化 / 红点归属 四栏）；② 把「**差分判读结论必须正式成文**」补进家规（补 E83 留下的空缺）。

## 二、开工第一步：L1 阶段计数探针 + axe-census 普查

`node tools/l1-stage-count.cjs --stage=E84 --stage-ordinal=305 --json=C:/Temp/ecclaw-verify/e84/l1-stage-count-e84.json` ⇒ **EXIT 0**（JSON **2,675 B** · sha256 前 16 `1AFE6F1D45B4A8CC`）：

- 上次 L1 全量 = **E81** · 2026-12-28 · 阶段序 **302** · 122 套 **3970 / 0 / 4**。
- **条件① 未触发** —— 自 2026-12-28 起 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` **零改动**。
- **条件② 未触发** —— 已闭合 **2**（E82 · E83）+ 在飞 **1**（E84 · 序 305）= **3 / 5**（阈值 5）。
- **判定：未触发** ⇒ 本阶段按 L0 受影响族即可；台账照探针输出写，不写「未达触发条件」。
- 台账体检：阶段标题 **302** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（均在早期区）；相邻 L1 间隔审计 = **45**（E31 序 252 → E77 序 298）+ **3**（E77 → E81）。

`node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/e84/axe-census-131.json` ⇒ **EXIT 0**，**14,396 B**（语料：docx 88 / xlsx 84 / pptx 42 / pdf 151）。

## 三、方案对比与裁决

| 方案 | 做什么 | 取舍 |
|---|---|---|
| **A（采纳）** | 差分器出正式判读 + 家规补一条「判读结论必须正式成文」+ 台账五份成文 | **零产品代码改动**；补 E83 留下的家规空缺；真实 E77→E81 语料与产物已在盘上 |
| B | 只出报告、不改家规 | 下一棒仍可只在 handoff 写一句「无新增红点」，空缺仍在 ⇒ 否 |
| C | 给「成文要求」加机器断言（仿 T13） | 推荐候选明确「可零源码改动完成」；「成文」属语义判断难以机器判 ⇒ 否，留作后续候选 |

**裁决**：取 A。

## 四、逐套件差分判读（本轮核心产出）

### 4.1 输入与命令

- 上一轮（E77）summary：`C:/Temp/ecclaw-verify/runs/2026-12-28T02-41-13-909Z-56844/gui-summary.txt`（**5,327 B** · 127 行）
- 本轮（E81）summary：`C:/Temp/ecclaw-verify/runs/2026-12-28T08-22-16-511Z-132408/gui-summary.txt`（**5,327 B** · 127 行）
- 命令：`node tools/regress-diff.cjs <E77 summary> <E81 summary> [--json=C:/Temp/ecclaw-verify/e84/diff-e77-e81.json]` ⇒ **EXIT 0**
- stdout 产物：`C:/Temp/ecclaw-verify/e84/diff-e77-e81.txt`（**384 B**，PowerShell 捕获为 CRLF；**换行归一后 375 B 与 E82 黄金 `golden-diff-stdout.txt` 逐字一致**）；`--json=` 产物 **23,658 B** · sha256 前 16 `F3154BC31A2556AA`（**与 E82 黄金 `golden-diff.json` sha256 逐字一致**）⇒ 差分器老用法输出零变化。

### 4.2 差分器 stdout（九行原文）

```text
=== 套件数 122（上轮 122）
=== 原始 PASS=3970 FAIL=0（上轮 PASS=3969 FAIL=0）
=== 新增红点 0 项（其中必须单跑复核 0 项）
=== 待单跑复核清单 0 项
  （无）
=== 红点自愈 0 项
=== 日志来源 122 项（前缀候选序：gui → run）
  （未给 --logs，本轮不做日志解析）
=== 扣除「新增红点」后 PASS=3970 FAIL=0
```

JSON 逐桶为空：`added` / `lost` / `sameNoise` / `misc` / `prevUndercount` / `needsHuman` / `newSuites` / `missing` / `missingPlanned` / `missingOutside` / `leftoverLogs` / `logSummaryMismatch` 全为 **0 项**；`logSources` **122** 项；`suites` 122（上轮 122）· `pass` 3970（上轮 3969）· `fail` 0（上轮 0）。

### 4.3 逐套件差分表（四栏；口径 = 唯一真源 `tools/lib/gui-summary.cjs` 的 `summarize()` 复算，产物 `suite-diff-e77-e81.json` **1,109 B** · sha256 前 16 `4891253EE7600C8D`）

| 维度 | E77 | E81 | 差分 |
|---|---|---|---|
| 套件数 | 122 | 122 | 0（新增 0 / 消失 0） |
| PASS | 3969 | 3970 | **+1** |
| FAIL | 0 | 0 | 0 |
| SKIP | 5 | 4 | **-1** |
| 有红套件 | 0 | 0 | 0 |
| `missingSkip` / 摘要缺计数 | 0 / 0 | 0 / 0 | 0 |

**四栏判读**：

1. **新增套件**：0 —— 无。
2. **消失套件**：0 —— 无。
3. **计数变化**：**1 套** —— `phase96-e2e.cjs`：PASS **59 → 60**（+1）· FAIL **0 → 0** · SKIP **2 → 1**（-1）。
4. **红点归属**：新增红点 **0**（相关族 0 · 同名同数噪声 0 · 同名数不同 0）· 红点自愈 0 · 待单跑复核 0 · PASS 减少但 FAIL 未增 0 —— 三档全空，**本轮无需单跑复核**。

SKIP 非零套件分布：E77 = `phase89-e2e.cjs` 1 · `phase95-e2e.cjs` 2 · `phase96-e2e.cjs` 2（合计 5）；E81 = `phase89-e2e.cjs` 1 · `phase95-e2e.cjs` 2 · `phase96-e2e.cjs` 1（合计 4）。

### 4.4 计数变化套件的原始日志复核（读原始日志确认，不静默放过）

- E77：`C:/Temp/ecclaw-verify/runs/2026-12-28T02-41-13-909Z-56844/gui-phase96-e2e.log`（**4,922 B**）两行 SKIP —— ① `CDP 打桩拦 payload（window.ecclaw 被 contextBridge 冻结：writable=false/configurable=false） · patched=frozen`；② `发送有明确结果（内核在跑但 60s 内没回 —— 文案由纯函数断言兜底） · botBefore=0`；收尾 `RESULT: 59 PASS / 0 FAIL / 2 SKIP`。
- E81：`C:/Temp/ecclaw-verify/runs/2026-12-28T08-22-16-511Z-132408/gui-phase96-e2e.log`（**5,010 B**）只剩 ①；收尾 `RESULT: 60 PASS / 0 FAIL / 1 SKIP`。
- 判读：PASS +1 与 SKIP -1 是**同一个条件断言** ②「发送有明确结果（内核在跑但 60s 内没回…）」—— E77 轮内核 60s 内未回被条件跳过，E81 轮内核实际回复并执行通过（`skipCheck` 条件分支 `tools/suites/phase96-e2e.cjs` 行 380）。FAIL 两轮均 0 ⇒ **不是回归**。剩余 SKIP ① 是环境约束（`contextBridge` 冻结 `window.ecclaw` ⇒ 无法打桩），两轮一致。

### 4.5 判读结论（成文）

**E81 相对 E77（均为 122 套全量轮）：无新增套件、无消失套件；唯一计数变化 = `phase96-e2e.cjs` PASS 59 → 60 / SKIP 2 → 1 / FAIL 0（条件断言由跳过转为实际执行并 PASS，读原始日志确认）；新增红点 0（必须单跑复核 0）· 红点自愈 0 · PASS 减少但 FAIL 未增 0；结论 = 无新增红点（全绿），无需单跑复核。**

## 五、改动明细

### 5.1 家规新增一条（`AGENTS.md` · **28,690 B** · 133 行 · sha256 前 16 `DBD6450F409F4864` · 纯 LF · 无 BOM · numstat **+1/-0**）

在「回归分级」的「**SKIP 语义**」条之后、「跑批期抖动族处理 SOP」之前新增「**判读结论必须正式成文（E84 · 2026-12-28 补注）**」：用 `tools/regress-diff.cjs` 做完差分后，**判读结论必须成文并入台账**（`docs/relay/c46-gate-baseline.md` 对应节 + `docs/ecommerce-integration/ec-NN-report.md`），四栏缺一不可 —— **新增 / 消失 / 计数变化 / 红点归属**；只写一句「无新增红点」不算成文；**PASS 与 SKIP 的此消彼长**要写明是哪套件、哪个条件断言（读原始日志确认，条件断言转为实际执行并 PASS ≠ 回归）；判读样例见 `docs/relay/c46-gate-baseline.md` §一百零六（E84 · E77→E81）。

### 5.2 台账收官（5 份）

- `docs/ecommerce-integration/ec-84-report.md`（新增，本文件）
- `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十五
- `docs/relay/c46-gate-baseline.md` §一百零六
- `README.md` §5.297 + 索引行改截至 §5.297
- `task.md` 第三百零五阶段（含状态行与「用户未显式勾选」标注）

**零产品代码改动**（不改产品源码、工具实现与自测文件）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** 恒等 · GUI 套件数 **122** 恒等 · **未跑 L1 全量、未跑任何 GUI 套件**（探针未触发 + 零产品代码改动 ⇒ 无受影响族）· **未出包**（`release\dist` 仍是 2026-12-25 的 E26 产物）· 未跑真站套件。

## 六、自测（门禁，全部串行 EXIT 0，`NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`）

| 自测 | 本轮 | E83 基线 | 增量 |
|---|---|---|---|
| `tools/e36-visual-audit-selftest.cjs` | 985 / 0 | 985 / 0 | 0 |
| `tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 |
| `tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 |
| `tools/run-gui-suites-selftest.cjs` | 245 / 0 | 245 / 0 | 0 |
| `tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0（3 条 WARN 是已登记的 prompts 重组长度差） |
| `tools/l1-stage-count-selftest.cjs` | 91 / 0 | 91 / 0 | 0（家规侧 T12 / T13 互锁在 AGENTS.md +1 行后仍全绿） |
| `tools/l1-record-run-selftest.cjs` | 56 / 0 | 56 / 0 | 0 |
| `tools/regress-diff-selftest.cjs` | 198 / 0 | 198 / 0 | 0 |

- **铁律 23**：本轮**零新增断言** ⇒ 八项门禁计数与 E83 基线**逐项恒等**，**无基线变更登记**（c46 §一百零六 仍列出本表以便追溯）。
- 差分器黄金输出比对：真实 E77 → E81 语料，`--json=` 产物 sha256 与 E82 黄金**逐字一致**（23,658 B · `F3154BC31A2556AA`）；stdout 换行归一后与黄金 `golden-diff-stdout.txt` **逐字一致**（375 B）。

## 七、诚实清单

1. **本轮未跑 L1 全量、未跑任何 GUI 套件**：探针判定未触发（条件② **3 / 5**）且零产品代码改动 ⇒ 无受影响族，故无 build、无 exe 出包、无真机验收。
2. 「判读结论必须正式成文」只写进家规（约定层面），**未加机器互锁断言**（方案 C 明确不做）；下一棒若仍只在 handoff 写一句结论，暂时没有机器断言拦着。
3. 「计数变化」一栏不是差分器 stdout 直接输出（它只打印红点相关桶）；由**唯一真源** `tools/lib/gui-summary.cjs` 的 `summarize()` 独立复算（产物 `suite-diff-e77-e81.json`），再回原始日志确认 SKIP→PASS ⇒ 与 E83 家规「解析口径唯一真源」一致。
4. stdout「逐字一致」是**换行归一后**的结论（黄金纯 LF 375 B vs 本轮捕获 CRLF 384 B），`--json=` 产物才是 sha256 完全一致。
5. 未跑真站套件 `phase3s` / `phase3q`（铁律 3）；未起接力链（用户未下达「启动接力链 / 继续接力 / 自动推进」指令）；跨机复现未验（全部结论仅在本机成立）。
6. 「用户未显式勾选」三处标注（README §5.297 / task.md 第三百零五阶段状态行 / handoff-ecclaw-ecommerce-e84-2026-12-28.md）已确认在册。

## 八、本轮踩到的坑

1. **PowerShell 双引号内嵌 `node -e` 脚本时，反引号会被当转义符吞掉**：AGENTS.md 插入行第一版被写成 `用 	ools/regress-diff.cjs` 且所有反引号丢失 ⇒ 立即 `git checkout -- AGENTS.md` 还原，改写成**补丁脚本文件**（`patch-agents.cjs`）重做，复核 `git diff --numstat` = **+1/-0**、字节数 / 行数 / sha256、纯 LF 无 BOM。**规则**：含反引号的文本不走 shell 内联 `node -e`，一律写脚本文件。
2. **README 的插入锚点**：§5.296 之后存在历史伪锚行 ``## 6. 技能与文件库` 之前。``（E83 坑 14）⇒ 新小节 §5.297 必须插在 §5.296 末尾（「入库回执」条之后的空行）与该伪锚行之间；索引行只改「逐阶段交付流水（截至 §5.296）」这一行。
3. **差分器 stdout 不打印逐套件计数变化**（只打印红点相关桶）⇒ 「计数变化」四栏之一须用唯一真源 `summarize()` 独立复算，再回原始日志确认（不要手写解析正则，守 E83 家规行 19）。
4. 台账四文件实测纯 LF、无 BOM（README 亦然），README 索引行是超长单行 ⇒ 用 Node 行级锚点插入并按原 EOL 还原，不用 `Add-Content`。

## 九、入库文件清单（6 个 + 1 个不入库）

| # | 文件 | 动作 | 入库 |
|---|---|---|---|
| 1 | `AGENTS.md` | 改：家规新增「判读结论必须正式成文」条（+1/-0） | 已入库（`待回填-feat`） |
| 2 | `docs/ecommerce-integration/ec-84-report.md` | 新增（本文件） | 已入库（`待回填-feat`） |
| 3 | `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改：新增 §四十五 | 已入库（`待回填-feat`） |
| 4 | `docs/relay/c46-gate-baseline.md` | 改：新增 §一百零六 | 已入库（`待回填-docs`） |
| 5 | `README.md` | 改：新增 §5.297 + 索引行改截至 §5.297 | 已入库（`待回填-docs`） |
| 6 | `task.md` | 改：新增第三百零五阶段 | 已入库（`待回填-docs`） |
| — | `handoff-ecclaw-ecommerce-e84-2026-12-28.md` | 交接卡（仓库根，`.gitignore` 第 25 行 `handoff-*.md`） | **不入库** |

## 九·五、入库回执（2026-12-28）

- **授权**：用户「按 feat → docs → docs 回填 三段序列逐文件点名 git add（禁 -A / .）后 push」授权；逐文件 `git add --`（**禁 `git add -A` / `git add .`**）。
- **提交序列**（**不 amend**）：
  1. `待回填-feat` feat(ledger) —— 3 文件：`AGENTS.md` · `docs/ecommerce-integration/ec-84-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md`
  2. `待回填-docs` docs(ledger) —— 3 文件：`docs/relay/c46-gate-baseline.md` · `README.md` · `task.md`
  3. 回填本回执的第三个 commit docs(ledger) —— 5 文件
- **推送**：`origin/main` 与本地 `HEAD` 同步（`rev-list --left-right --count origin/main...HEAD` = `0 0`），工作区干净。
- **不入库**：`handoff-ecclaw-ecommerce-e84-2026-12-28.md`。

## 十、证据路径

- 判定输出：`C:\Temp\ecclaw-verify\e84\l1-stage-count-e84.json`（**2,675 B**）
- 选题普查：`C:\Temp\ecclaw-verify\e84\axe-census-131.json`（**14,396 B**）
- 差分器输出：`C:\Temp\ecclaw-verify\e84\diff-e77-e81.txt`（**384 B**）· `diff-e77-e81.json`（**23,658 B** · `F3154BC31A2556AA`）
- 逐套件复算：`C:\Temp\ecclaw-verify\e84\suite-diff-e77-e81.json`（**1,109 B** · `4891253EE7600C8D`）
- 补丁 / 插入脚本：`C:\Temp\ecclaw-verify\e84\patch-agents.cjs` · `insert-e84.cjs`
- 门禁输出（8 份）：`C:\Temp\ecclaw-verify\e84\rt-e36.txt` · `rt-e35.txt` · `rt-out.txt` · `rt-gui.txt` · `rt-ecommerce.txt` · `rt-stagecount.txt` · `rt-l1record.txt` · `rt-regress.txt`
- 台账落点：`docs/ecommerce-integration/ec-84-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十五 · `docs/relay/c46-gate-baseline.md` §一百零六 · `README.md` §5.297 · `task.md` 第三百零五阶段

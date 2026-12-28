# E83 报告：summary 解析口径的唯一真源写进家规 + 探针自测互锁（E82 交接卡 §三 推荐候选 1 落地）

## 一、背景与目标

- **上一棒**：E82（`handoff-ecclaw-ecommerce-e82-2026-12-28.md`，仓库根，不入库），收官态 `origin/main = 784ae97`。
- **选题来源**：E82 交接卡 §三 **推荐候选 1** = 「把『口径唯一真源』写进家规行 17 + 探针自测互锁」。E82 已把跑批 summary 的解析合并成唯一实现 `tools/lib/gui-summary.cjs`，但**真源只存在于代码文件头的注释里**，家规仍只写「差分判读用工具」⇒ 下一棒若只改一侧就会重新漂移，且**没有任何机器断言拦着**。
- **选题口径**：用户本轮指令是「请启动 ecclaw E83，按八步法推进交接卡推荐候选并完成入库推送」—— **未逐项点名候选** ⇒ 按 `AGENTS.md` 铁律 10（选题自选）取 E82 交接卡 §三 的**推荐项**，在 README §5.296 / task.md 第三百零四阶段的状态行 / handoff **三处标注「用户未显式勾选」**。
- **目标**：① 家规写明「跑批 summary 解析口径的**唯一真源** = `tools/lib/gui-summary.cjs`」+ 两侧刻意保留的两处记账差异 + `[摘要缺计数]` 只提示不改判定；② 加一条**机器互锁断言**（家规被改漏 / 消费者各自另写一份解析 ⇒ 变红）。

## 二、开工第一步：L1 阶段计数探针 + axe-census 普查

`node tools/l1-stage-count.cjs --stage=E83 --stage-ordinal=304 --json=C:/Temp/ecclaw-verify/e83/l1-stage-count-e83.json` ⇒ **EXIT 0**（JSON **2,563 B**）：

- 上次 L1 全量 = **E81** · 2026-12-28 · 阶段序 **302** · 122 套 **3970 / 0 / 4**。
- **条件① 未触发** —— 自 2026-12-28 起 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` **零改动**（`changed: []`）。
- **条件② 未触发** —— 已闭合 **1**（E82）+ 在飞 **1**（E83 · 序 304）= **2 / 5**（阈值 5）。
- **判定 `NOT_TRIGGERED`** ⇒ 本阶段**并非必须**跑 L1 全量；按家规行 17，本节**改写探针输出**（不写「未达触发条件」）。
- 台账体检：阶段标题 **301** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（均在早期区）；相邻 L1 间隔审计 = **45**（E31 序 252 → E77 序 298）+ **3**（E77 → E81）。

`node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/e83/axe-census-130.json` ⇒ **EXIT 0**，**14,396 B**（语料：docx 88 / xlsx 84 / pptx 42 / pdf 151）。

## 三、方案对比与裁决

| 方案 | 做什么 | 取舍 |
|---|---|---|
| **A（采纳）** | 家规补一条「唯一真源」+ 探针自测 T13 互锁断言 | 只动家规与一条自测；**不碰产品代码、不碰判定口径**；家规被改漏即变红 |
| B | 只改家规不加以断言 | 口头约定无强制力，下一棒仍可能改漏 ⇒ 否 |
| C | 再改工具实现，把口径「收紧」一层 | 本轮无实测分歧需要收紧，动判定口径风险高 ⇒ 否（留给真出现分歧时） |

**裁决**：取 A —— 与 E79 的 T12（家规 ↔ 探针一致性）同量级、同样式，但互锁断言覆盖**家规侧 + 代码侧**两侧，并含**判别性负例**。

## 四、改动明细

### 4.1 家规新增一条（`AGENTS.md` · **28,060 B** · 132 行 · sha256 前 16 `1CFB2CDF979956D7` · 纯 LF · 无 BOM · numstat **+1/-0**）

在「登记义务」条之后新增「**summary 解析口径的唯一真源（E83 · 2026-12-28 补注）**」，写明：唯一解析实现 = `tools/lib/gui-summary.cjs`；登记工具与差分器**必须共用**、**不得各自再写一份解析**；两侧**刻意保留**的两处**记账差异**（① 套件数：登记按行数 / 差分按唯一套件名；② SKIP 缺席：登记按 0 计 / 差分保持三态未知）**只写在该文件头**；差分器 `[摘要缺计数]` **只提示、不改判定**；改了唯一真源必须跑三份自测；家规指向被改漏 ⇒ T13 变红。

### 4.2 探针自测新增 T13（`tools/l1-stage-count-selftest.cjs` · **23,079 B** · 373 行 · sha256 前 16 `AE1AD1AF7FE3EE4A` · numstat **+40/-1**）

- **家规侧 5 条**：家规指向唯一真源模块 / 家规写明「唯一真源」语义 / 家规写明两处记账差异 / 家规写明 `[摘要缺计数]` 只提示不改判定 / **判别性负例**（把家规里的唯一真源路径**全量**抽掉后，指针判定必须变红 ⇒ 断言本身有效，不是摆设）。
- **代码侧 6 条**：唯一真源模块存在 / 导出 4 个符号（`STAT_LINE_RE` / `SUITE_LINE_RE` / `parseSuiteRows` / `summarize`）/ 模块文件头写明两处记账差异 / 登记工具与差分器**都** require 共享模块 / 两个消费者**不再自带**套件行正则（无本地 `SUITE_LINE_RE` / `STAT_LINE_RE` 定义）/ 两个消费者**不再自带** `PASS=` / `FAIL=` 解析正则。
- **并入既有文件**（家规行 24），**未另起套件**；文件头组表同步补 T11 / T12 / T13 三行（`组表（T1-T13）`）。

### 4.3 台账收官（5 份）

- `docs/ecommerce-integration/ec-83-report.md`（新增，§一–§九 + §八·五入库回执）
- `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十四
- `docs/relay/c46-gate-baseline.md` §一百零五（含铁律 23 基线登记）
- `README.md` §5.296 + 索引行改截至 §5.296
- `task.md` 第三百零四阶段（含状态行与「用户未显式勾选」标注）

零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** 恒等 · GUI 套件数 **122** 恒等 · **未跑 L1 全量、未跑任何 GUI 套件**（探针 `NOT_TRIGGERED` + 零产品代码改动 ⇒ 无受影响族）· **未出包**（`release\dist` 仍是 2026-12-25 的 E26 产物）· 未跑真站套件。

## 五、自测（已跑，全部串行，`NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`）

| 自测 | 本轮 | E82 基线 | 增量 |
|---|---|---|---|
| `tools/e36-visual-audit-selftest.cjs` | 985 / 0 | 985 / 0 | 0 |
| `tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 |
| `tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 |
| `tools/run-gui-suites-selftest.cjs` | 245 / 0 | 245 / 0 | 0 |
| `tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0（3 条 WARN 是已登记的 prompts 重组长度差） |
| `tools/l1-stage-count-selftest.cjs` | **91 / 0** | 80 / 0 | **+11**（T13） |
| `tools/l1-record-run-selftest.cjs` | 56 / 0 | 56 / 0 | 0 |
| `tools/regress-diff-selftest.cjs` | 198 / 0 | 198 / 0 | 0 |

- 全部 **EXIT 0**。
- **铁律 23**：一项基线变更已在 `docs/relay/c46-gate-baseline.md` §一百零五 登记「基线值 + 变更来源」（`l1-stage-count-selftest` 80 → 91，来源 **T13**）；其余七项**逐项恒等**。

### 5.1 黄金输出比对（本轮不碰差分器 ⇒ 老用法零变化）

真实 **E77 → E81** 语料（`C:/Temp/ecclaw-verify/runs/2026-12-28T02-41-13-909Z-56844/gui-summary.txt` → `C:/Temp/ecclaw-verify/runs/2026-12-28T08-22-16-511Z-132408/gui-summary.txt`）：

- plain stdout：与 E82 抓的黄金**逐字一致**（黄金纯 LF **375 B**；本轮经 PowerShell 捕获为 CRLF **384 B**，**换行归一后逐字相同**）。
- `--related=phase81,phase88` 变体 stdout：**逐字一致**（同上口径）。
- `--json=` 产物：**逐字一致**（**23,658 B**，sha256 相同）。

## 六、诚实清单

1. **本轮未跑 L1 全量、未跑任何 GUI 套件**：探针 `NOT_TRIGGERED`（条件① 未触发 · 条件② **2/5**）且零产品代码改动 ⇒ 无受影响族，故无 build、无 exe 出包、无真机验收。
2. stdout「逐字一致」是**换行归一后**的结论（黄金纯 LF vs 本轮捕获 CRLF），`--json=` 产物才是 sha256 完全一致。
3. README / task.md 中「用户未显式勾选」字样历史累计多处命中，**不代表本轮新增数量**；本轮新增的三处标注已单独确认在册。
4. T13 的「消费者不再自带 `PASS=`/`FAIL=` 解析正则」一条判定的是**正则字面量**（`PASS=(`）且先剥块注释 —— 消费者源码里的 `PASS=` 多为**输出模板**（`${name}: PASS=${c.pass}`），不是解析实现。
5. 互锁断言只覆盖**已知的两个消费者**（登记工具 / 差分器）；若将来新增第三个 summary 消费者，需把 T13 的消费者清单一并扩充（未做自动发现）。
6. 未跑真站套件 `phase3s` / `phase3q`（铁律 3）；未起接力链（用户未下达「启动接力链 / 继续接力 / 自动推进」指令，按家规行 111 / 行 127 不得由本会话代起）。

## 七、本轮踩到的坑

1. **PowerShell 里匹配结果若有多行，`$t` 是数组**，`.Trim()` 直接抛 `InvalidOperation`（第一次跑门禁脚本就踩了）⇒ 先 `[string]$hits[-1]` 再格式化。
2. **消费者源码里的 `PASS=` 多为输出模板**，不是解析正则 ⇒ 互锁断言不能判「源码里不得出现 PASS=」，必须判**不得出现 `PASS=(` 这类正则字面量**，且**先剥块注释**（差分器那条旧窄正则就写在注释里）。
3. **判别性负例必须全量替换**：家规里唯一真源路径出现多次时，`String.replace` 只换第一处 ⇒ 负例会假绿；正确写法 `split(a).join(b)`。
4. **台账脚本的 `gate()` 只认 `PASS=x FAIL=y`**：自测文件里是 `PASS x / FAIL y` 与 `x PASS / y FAIL` 两种 ⇒ E83 的脚本加 `gateAny()`（倒序找第一行命中行）三形态兜底。
5. **read 工具长行折行 / `edit` 并行失败**（E82 坑 1、2，仍有效）⇒ 继续用行级补丁脚本一次改完同一文件的多处。
6. **前台 bash 超 60 s 必被 yield** ⇒ 八项门禁 + 黄金比对整体放后台跑并轮询；收尾前确认后台任务终态。

## 八、入库文件清单（7 个 + 1 个不入库）

| # | 文件 | 动作 | 入库 |
|---|---|---|---|
| 1 | `AGENTS.md` | 改：家规新增「summary 解析口径的唯一真源」条（+1/-0） | 已入库（待回填-feat） |
| 2 | `tools/l1-stage-count-selftest.cjs` | 改：新增 T13 互锁断言（80 → 91）（+40/-1） | 已入库（待回填-feat） |
| 3 | `docs/ecommerce-integration/ec-83-report.md` | 新增（本文件） | 已入库（待回填-feat） |
| 4 | `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改：新增 §四十四 | 已入库（待回填-feat） |
| 5 | `docs/relay/c46-gate-baseline.md` | 改：新增 §一百零五 | 已入库（待回填-docs） |
| 6 | `README.md` | 改：新增 §5.296 + 索引行改截至 §5.296 | 已入库（待回填-docs） |
| 7 | `task.md` | 改：新增第三百零四阶段 | 已入库（待回填-docs） |
| — | `handoff-ecclaw-ecommerce-e83-2026-12-28.md` | 交接卡（仓库根，`.gitignore` 第 25 行 `handoff-*.md`） | **不入库** |

## 八·五、入库回执（2026-12-28）

- **授权**：用户「按八步法推进交接卡推荐候选并完成入库推送」授权；逐文件 `git add --`（**禁 `git add -A` / `git add .`**）。
- **提交序列**（**不 amend**）：
  1. `待回填-feat` feat(verify) —— 4 文件：`AGENTS.md` · `tools/l1-stage-count-selftest.cjs` · `docs/ecommerce-integration/ec-83-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md`
  2. `待回填-docs` docs(ledger) —— 3 文件：`docs/relay/c46-gate-baseline.md` · `README.md` · `task.md`
  3. 回填本回执的第三个 commit docs(ledger) —— 5 文件
- **推送**：`origin/main` = 第三个 commit（实测 `rev-list --left-right --count origin/main...HEAD` = `0 0`，工作区干净）。
- **不入库**：`handoff-ecclaw-ecommerce-e83-2026-12-28.md`。

## 九、证据路径

- 判定输出：`C:\Temp\ecclaw-verify\e83\l1-stage-count-e83.json`（**2,563 B**）
- 选题普查：`C:\Temp\ecclaw-verify\e83\axe-census-130.json`（**14,396 B**）
- 补丁脚本：`C:\Temp\ecclaw-verify\e83\patch-e83.cjs` · 台账回填脚本 `C:\Temp\ecclaw-verify\e83\insert-e83.cjs` · 台账正文源 `C:\Temp\ecclaw-verify\e83\sec-e83.txt`
- 自测输出（8 份，均在 `C:\Temp\ecclaw-verify\e83\`）：`rt-e36.txt`（**985 / 0**）· `rt-e35.txt`（**102 / 0**）· `rt-out.txt`（**99 / 0**）· `rt-ecommerce.txt`（**1574 / 0 / WARN 3**）· `rt-gui.txt`（**245 / 0**）· `rt-stagecount.txt`（**91 / 0**）· `rt-l1record.txt`（**56 / 0**）· `rt-regress.txt`（**198 / 0**）
- 黄金输出比对（本轮）：`e83-diff-stdout.txt` · `e83-diff2-stdout.txt` · `e83-diff.json`（**23,658 B**）；对照黄金在 `C:\Temp\ecclaw-verify\e82\golden-diff-stdout.txt` / `golden-diff2-stdout.txt` / `golden-diff.json`
- 台账落点：`F:\soft\00selfmade\ecclaw\docs\ecommerce-integration\ec-83-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十四 · `docs/relay/c46-gate-baseline.md` §一百零五 · `README.md` §5.296 · `task.md` 第三百零四阶段

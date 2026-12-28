# E82 报告：L1 差分器与探针合并口径（E79 候选 4 落地）

## 一、背景与目标

- **承接**：E81 交接卡 `handoff-ecclaw-ecommerce-e81-2026-12-28.md` §三 **推荐候选 1** = E79 候选 4「L1 差分器与探针合并口径」—— E81 卡的明确推荐。
- **家规依据**：`AGENTS.md` 行 14（L0 受影响族映射）· 行 15（L1 全量触发条件二选一）· 行 16（判定入口 + 登记义务）· 行 17（差分判读工具）· 行 19（红点归属三档 + SKIP 语义）· 行 24（不重复起套件 / 新增断言并入既有套件）· 行 32–33（探针与自测产物只写 `C:\Temp\ecclaw-verify\`）· 行 43（非技术简述）· 行 78（铁律 23 门禁计数基线登记）· 行 82（八步法 + 选题前必跑普查）· 行 84（必跑 `axe-census`）。
- **本轮目标**：
  1. 把 **L1 登记工具**（`tools/l1-record-run.cjs`）与 **L1 差分器**（`tools/regress-diff.cjs`）两套**各写一份**的 summary 解析实现**合并成唯一实现**（新模块 `tools/lib/gui-summary.cjs`），杜绝「同一份 summary、两个口径」的长期漂移。
  2. 把差分器从**窄口径**（整行匹配 `^(\S+):\s*PASS=(\d+)\s+FAIL=(\d+)`）**放宽到与登记工具一致**，使差分器不再整行漏掉 5 类变体形态——其中一类是「`class=TRUE_RED` 但 FAIL=0」，即**漏红点**。
  3. 让两侧**刻意保留**的两处记账差异**显式写在同一处**（共享模块文件头），而不是各写一份实现后靠默契保持。
- **选题口径**：用户本轮指令是「请启动 ecclaw E82，先运行 L1 阶段计数与 axe-census 探针，再按八步法推进推荐候选」—— **未逐项点名候选** ⇒ 按 `AGENTS.md` 铁律 10（选题自选）取 E81 交接卡 §三 的**推荐项**，在 README §5.295 / task.md 第三百零三阶段的状态行 / handoff **三处标注「用户未显式勾选」**。
- **授权说明**：本轮改动**只动 `tools/` 下的工具与自测**（新增 1 个共享模块 + 改 2 个工具 + 改 2 份自测），**产品代码一字未动** ⇒ 无需出包、无需改契约、宿主 MCP 工具数恒 **27**、GUI 套件数 **122** 恒等。

## 二、开工第一步（用户指定）：L1 阶段计数探针 + axe-census 普查

`node tools/l1-stage-count.cjs --stage=E82 --stage-ordinal=303 --json=C:/Temp/ecclaw-verify/e82/l1-stage-count-e82.json` ⇒ **EXIT 0**（JSON **2,447 B**，盘上回读）：

- 上次 L1 全量 = **E81** · 2026-12-28 · 阶段序 **302** · 122 套 **3970 / 0 / 4**。
- **条件① 未触发** —— 自 2026-12-28 起 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` **零改动**（`changed: []`）。
- **条件② 未触发** —— 已闭合 **0**（E81 刚跑完全量，探针基线已切到 E81）+ 在飞 **1**（E82 · 序 303）= **1 / 5**（阈值 5）。
- **判定：`NOT_TRIGGERED`** ⇒ 按家规行 15，**本阶段并非必须**跑 L1 全量；按家规行 17，本节**改写探针输出**（不写「未达触发条件」）。
- 台账体检：阶段标题 **300** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（均在早期区，不影响计数）；相邻 L1 间隔审计 = **45**（E31 序 252 → E77 序 298）+ **3**（E77 序 298 → E81 序 302）。

**选题普查（家规行 84 必跑项）**：`node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/e82/axe-census-129.json` ⇒ **EXIT 0**，**14,396 B**（语料：docx **88** / xlsx **84** / pptx **42** / pdf **151**）。

### 2.1 口径分歧探针（改码前，先用真实语料量化分歧）

`C:\Temp\ecclaw-verify\e82\compare-parsers.cjs`（**6,819 B** · EXIT 0 · 产物 `parser-divergence.json`）⇒ **决定性结论**：

- **真实 E81 全量 summary 上两套口径逐字一致**：122 套 · **3970 / 0 / 4** · 只宽 **0** 套 · 只窄 **0** 套 · 计数不符 **0** 套 · SKIP 语义不符 **0** 套 ⇒ **换口径不改变今天的结论**，风险可控。
- 分歧只出现在 **5 种变体形态**上，且**窄口径（差分器）每次都整行漏掉**：前导空格（宽 2 套 vs 窄 1 套）· `class=` 形态（1 vs 0）· 名称含空格（1 vs 0）· PASS/FAIL 顺序颠倒（1 vs 0）· **`class=TRUE_RED` 但 FAIL=0（1 vs 0 ⇒ 红点也漏）**。
- SKIP 缺席、统计行、尾部附加字段三种形态两侧一致。

## 三、方案对比与裁决

| 候选 | 内容 | 裁决 |
|---|---|---|
| E81 候选 1 = **E79 候选 4**（**推荐**） | L1 差分器与探针合并口径 | **本轮采用** —— E81 卡 §三 的明确推荐；两套解析实现各写一份，且**已实测出 5 类分歧**（其中一类会**漏红点**）⇒ 不合并就会继续漂移 |
| E79 候选 3 | 登记工具接进跑批器 | 已于 **E81** 落地 |
| E76 候选 2 | 静态守卫 imgA / imgB 字符串形态列禁 | 已于 **E80** 落地 |
| 候选：只改差分器、**不抽共享模块** | 单点修补 | 不做 —— 登记工具与差分器会**继续各写一份实现**，下次改动仍要同步两处，正是本轮要消除的漂移源 |
| 候选：把登记工具口径**收紧**成差分器口径 | 反向对齐 | 不做 —— 登记侧宽口径是窄口径的**超集**（探针实测「只窄 = 0」）⇒ 收紧会让登记工具**漏掉**今天能认出的套件，登记数字变少，方向错误 |
| 候选：直接**删掉**差分器，只留登记工具 | 工具减一 | 不做 —— 家规行 17 已把差分器定为**红点归属判读**的指定工具，删工具等于改家规契约，超出本轮授权 |

**裁决口径 = 共享实现 + 两侧保留显式记账差异。** 共享口径取**宽口径**（登记工具现行口径），因为它是窄口径的**超集**；**两侧刻意保留**的两处差异——① 套件数：登记按**行数**计 / 差分按**唯一套件名**计；② SKIP 缺席：登记按 **0** 计并记 `missingSkip` / 差分保持**三态未知**（`null`）——**写在共享模块文件头一处**，杜绝再各写一份实现。

## 四、改动明细

### 4.1 新增共享模块（`tools/lib/gui-summary.cjs` · **5,531 B** · 135 行 · sha256 前 16 = `96C1C3378CAA1257` · 纯 LF · 无 BOM）

- **唯一实现**：导出 `STAT_LINE_RE` / `SUITE_LINE_RE` / `parseSuiteRows(text)` / `summarize(text)`。
- `parseSuiteRows(text)` ⇒ `{ rows, missingCounts }`，每个 row = `{ name, pass, fail, skip, skipKnown, class, red }`；**SKIP 缺席 ⇒ `skip = null`（三态未知），不是 0**。
- `summarize(text)` ⇒ `{ suites, pass, fail, skip, redSuites, missingSkip, missingCounts, suiteNames, rows, byName }`，其中 `byName` 是 **Map**（唯一套件名，值 `{ pass, fail, skip, skipKnown }`，同名以**最后一行为准**）。
- **文件头注释**写明两侧**刻意保留**的两处记账差异，以及「窄口径 ⊂ 宽口径」的包含关系。

### 4.2 登记工具改为复用共享实现（`tools/l1-record-run.cjs` · **11,919 B** · 295 行 · sha256 前 16 = `30B787BDC15DF027` · E79 为 12,415 B · `git diff --numstat` = **+18 / -37**）

- 第 34 行改为 `const { STAT_LINE_RE, summarize } = require('./lib/gui-summary.cjs')`。
- `parseSummary(text)` 改为对 `summarize(text)` 做 **8 字段老形状投影** ⇒ **字段名 / 字段个数 / 字段语义逐字不变**；`module.exports` 的 **7 个键不变** ⇒ 登记工具对外行为**零变化**。

### 4.3 差分器改为复用共享实现（`tools/regress-diff.cjs` · **37,106 B** · 776 行 · sha256 前 16 = `B29E1DB3E2ECECFE` · E81 为 35,663 B · `git diff --numstat` = **+29 / -18**）

- 第 243 行 `const { summarize } = require('./lib/gui-summary.cjs')`。
- 新增 `parseSummaryFull(file)`（返回汇总对象）与 `parseSummary(file)`（返回 `byName` Map）。
- 调用点 352–354 改为 `prevSummary` / `curSummary` / `prev = prevSummary.byName` / `cur = curSummary.byName`。
- 第 615–618 行新增 **`[摘要缺计数]`** 提示：对 `cur` / `prev` 的 `missingCounts` 去重后汇总打印，**只提示、不改判定**。

### 4.4 自测（并入既有文件，守家规行 24）

- `tools/regress-diff-selftest.cjs`（**45,509 B** · 733 行 · sha256 前 16 = `63D0F402FBA382BF` · E81 为 42,462 B · `git diff --numstat` = **+49 / -0**）：新增 **T28**（5 种变体形态上两侧解出**同一批**套件：登记侧 5 套 / 差分侧 5 套 / 套件名逐字一致 / PASS 合计一致 / FAIL 合计一致 / 变体行不再被当成「本轮新增套件」/ 退出码 0）与 **T29**（解不出 PASS/FAIL 的行两侧都不算套件 + 差分器 `[摘要缺计数]` 提示并点名该行）⇒ **185 → 198 / 0**。
- `tools/l1-record-run-selftest.cjs`（**16,017 B** · 257 行 · sha256 前 16 = `E743593180EB9117` · E79 为 13,938 B · `git diff --numstat` = **+16 / -0**）：新增 **T7**（共享模块 **10 条**：导出齐全 / 套件数·PASS·SKIP 合计与登记侧一致 / 登记侧 `parseSummary` 仍返回 8 字段 / 共享 rows 与登记侧逐套计数一致 / 缺 PASS-FAIL 进 `missingCounts` / SKIP 缺席在共享 rows 里三态未知 / SKIP 缺席在登记侧按 0 计并记 `missingSkip` / `byName` 是 Map）⇒ **46 → 56 / 0**。

### 4.5 台账收官（5 份）

`docs/ecommerce-integration/ec-82-report.md`（本文件）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md` 增 §四十三 · `docs/relay/c46-gate-baseline.md` 增 §一百零四 · `README.md` 增 §5.295 + 索引行改截至 §5.295 · `task.md` 增第三百零三阶段（含状态行与选题标注）。

- **零产品代码改动**（`src/**` / `electron/**` / `resources/**` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** 恒等 · GUI 套件数 **122** 恒等。

## 五、自测（已跑，全部串行，`NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`）

| 自测 | 本轮 | E81 基线 | 增量 | EXIT |
|---|---|---|---|---|
| `tools/e36-visual-audit-selftest.cjs` | 985 / 0 | 985 / 0 | 0 | 0 |
| `tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 | 0 |
| `tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 | 0 |
| `tools/run-gui-suites-selftest.cjs` | **245 / 0** | 245 / 0 | 0 | 0 |
| `tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0 | 0 |
| `tools/l1-stage-count-selftest.cjs` | **80 / 0** | 80 / 0 | 0 | 0 |
| `tools/l1-record-run-selftest.cjs` | **56 / 0** | 46 / 0 | **+10**（T7） | 0 |
| `tools/regress-diff-selftest.cjs` | **198 / 0** | 185 / 0 | **+13**（T28 + T29） | 0 |

- **两项基线变更**（铁律 23 ⇒ 已在 `docs/relay/c46-gate-baseline.md` §一百零四 登记「基线值 + 变更来源」）：`regress-diff-selftest` **185 → 198**（来源：**T28** 变体形态同解 + **T29** 缺计数提示）· `l1-record-run-selftest` **46 → 56**（来源：**T7** 共享模块 10 条）；其余六项与 E81 基线**逐项恒等** ⇒ 只登记这两项。
- **黄金输出比对（改码前先抓、改码后再比）**：真实 **E77 → E81** 语料，`node tools/regress-diff.cjs <E77 summary> <E81 summary>` ⇒ stdout **逐字相等**（plain **375 B**）· `--related=phase81,phase88` 变体 stdout **逐字相等**（**375 B**）· `--json=` 产物**逐字相等** ⇒ **老用法输出零变化**。
- 差分器与登记工具在**真实 E81 summary** 上的解出结果逐字一致（122 套 · 3970 / 0 / 4）。

### 5.1 改码后的口径复核

改码后，**同一组 5 种变体形态**由新增断言 **T28** 覆盖：登记侧解出 **5** 套、差分侧解出 **5** 套、**套件名逐字一致**、PASS 合计一致、FAIL 合计一致 ⇒ 差分器不再整行漏掉这 5 类形态，其中「`class=TRUE_RED` 但 FAIL=0」这一类**红点不再漏判**。

## 六、诚实清单

1. 本轮把差分器从**窄口径**放宽到**宽口径** —— 在**今天**的真实语料上**逐字不变**（黄金 stdout 与 JSON 逐字相等），但对**历史变体形态**会**多认出**套件 ⇒ 若某轮历史 summary 含这类形态，该轮差分结论与当年不同（当年是**漏掉**）。台账如实标注：这是**修正漏判**，不是判据弱化。
2. 共享口径取宽口径 ⇒ **登记工具输出逐字不变**（8 字段投影）、**差分器变严**（不再漏套件 / 漏红点）⇒ 失效方向是「更早报红」，不是「漏报」。
3. 两侧**刻意保留**两处记账差异（套件数按行数 vs 按唯一名 · SKIP 缺席按 0 计 vs 三态未知）⇒ **两侧数字不必相等**（同一份 summary，登记侧套件数可能比差分侧多）；这是**刻意**的，已写在共享模块文件头**一处**。
4. `[摘要缺计数]` 是**提示**，**不改判定** —— 不影响退出码与红点归属。
5. 本轮**未跑 L1 全量**、**未跑任何 GUI 套件**：探针判定 `NOT_TRIGGERED`（条件① 未触发 · 条件② **1/5**）且本轮零产品代码改动 ⇒ 无受影响族（家规行 14 / 行 24）。
6. **未跑真站套件** `phase3s` / `phase3q`（铁律 3，会操作真实淘宝 / 生意参谋登录态）。
7. **未出包**：零产品代码改动 ⇒ 不需要 `npx electron-vite build` / `pnpm dist`；`release\dist` 仍是 2026-12-25 的 E26 产物。
8. **未起接力链**：用户本轮未下达「启动接力链 / 继续接力 / 自动推进」指令，按 `AGENTS.md` 行 108 / 行 127 不得由本会话代起。
9. 运行期产物全部落 `C:\Temp\ecclaw-verify\`；**未读别的项目交接卡**（宿主本轮注入的跨项目卡讲「P2 暗色主题」，属别的项目，已忽略），结论只写本仓库 `docs/` / `task.md` / `README.md` / 仓库根 handoff。
10. 自测期望值一律以**盘上实测**为准：`l1-record-run-selftest` 实际 **56**（计划稿估 57，实际实现 **10** 条 ⇒ +10），已按实测回填台账，不按计划稿写数。

## 七、本轮踩到的坑

1. **read 工具会把长行折行显示并重排行号** —— `tools/regress-diff.cjs` 的注释实际是**单行**，但 read 显示成三行 ⇒ 用 read 的行号做 `edit` 锚点会「找不到原文」⇒ 改用**行级补丁脚本**（按 EOL 切行 → `findIndex` 找锚点 → splice → 以原 EOL / BOM 写回）。
2. `edit` 工具对同一文件并行两次会失败（文件已变）⇒ 同一文件的多处改动必须放进**一个行级补丁脚本**一次完成。
3. 补丁脚本锚点不要假设注释块是 3 行 ⇒ 改为「从目标行向上找最近的 `/**` 起始行」。
4. `require` 相对路径只在仓内 `tools/` 下成立 ⇒ 共享模块放仓内 `tools/lib/`，用 `require('./lib/gui-summary.cjs')`。
5. **家规坑 1**：自测组号枚举要**同时扫** `check('T\d+'` 与 `const g = 'T\d+'`（T21 已被既有「回收进程树 taskkill 噪音组」占用）。
6. **家规坑 6**：台账四份实测 **纯 LF + 无 BOM**（README 例外为 **CRLF**）⇒ 回填脚本**禁用** `Add-Content`（会写 CRLF），用 Node 按行级锚点插入并**按各文件自身 EOL 还原**。
7. **家规坑 7**：中文长段落写进 shell 命令易踩转义 / 编码坑 ⇒ 用 `write` 落纯文本源文件 + Node 脚本按行级锚点插入。
8. **家规坑 8**：宿主前台 bash 超过 60 s 必被 yield ⇒ 长等待只能后台 + 轮询。
9. **家规坑 9**：push 报 443 / SSL 握手失败 ⇒ 需先拉起 Clash 再推。
10. **宿主硬安全策略**：`Set-Location` 之后再做写 / 删目标会被拦（改工作目录后无法安全核验目标）；PowerShell 删除不走回收站 ⇒ 改用 `git -C` 与 `git cat-file -s` 取 HEAD 旧尺寸，**不落临时文件、不做删除**。

## 八、入库文件清单（10 个 + 1 个不入库）

| # | 文件 | 动作 | 入库 |
|---|---|---|---|
| 1 | `tools/lib/gui-summary.cjs` | 新增：唯一 summary 解析实现（5,531 B） | 已入库（待回填-feat） |
| 2 | `tools/l1-record-run.cjs` | 改：`parseSummary` 改为共享实现 8 字段投影（+18 / -37） | 已入库（待回填-feat） |
| 3 | `tools/regress-diff.cjs` | 改：改用共享实现 + 新增 `[摘要缺计数]` 提示（+29 / -18） | 已入库（待回填-feat） |
| 4 | `tools/regress-diff-selftest.cjs` | 改：新增 T28 / T29（185 → 198）（+49 / -0） | 已入库（待回填-feat） |
| 5 | `tools/l1-record-run-selftest.cjs` | 改：新增 T7（46 → 56）（+16 / -0） | 已入库（待回填-feat） |
| 6 | `docs/ecommerce-integration/ec-82-report.md` | 新增（本文件） | 已入库（待回填-feat） |
| 7 | `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改：新增 §四十三 | 已入库（待回填-feat） |
| 8 | `docs/relay/c46-gate-baseline.md` | 改：新增 §一百零四 | 已入库（待回填-docs） |
| 9 | `README.md` | 改：§5.295 + 索引行改截至 §5.295 | 已入库（待回填-docs） |
| 10 | `task.md` | 改：第三百零三阶段（含状态行与选题标注） | 已入库（待回填-docs） |
| — | `handoff-ecclaw-ecommerce-e82-2026-12-28.md` | 新增（仓库根） | **不入库**（`.gitignore` 已含 `handoff-*.md`） |

## 八·五、入库回执（2026-12-28）

- **授权**：按用户「按八步法推进推荐候选」授权，本轮逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）。
- **提交序列**（**不 amend**）：
  1. `待回填-feat` feat(verify) —— 7 文件：`tools/lib/gui-summary.cjs` · `tools/l1-record-run.cjs` · `tools/regress-diff.cjs` · `tools/regress-diff-selftest.cjs` · `tools/l1-record-run-selftest.cjs` · `docs/ecommerce-integration/ec-82-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md`
  2. `待回填-docs` docs(ledger) —— 3 文件：`docs/relay/c46-gate-baseline.md` · `README.md` · `task.md`
  3. docs(ledger) 回填本回执 —— 5 文件：`README.md` · `task.md` · `docs/relay/c46-gate-baseline.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` · `docs/ecommerce-integration/ec-82-report.md`
- **不入库**：`handoff-ecclaw-ecommerce-e82-2026-12-28.md`（仓库根，`.gitignore` 已含 `handoff-*.md`）。
- **推送**：三个 commit 推送至 `origin/main`（实测 `rev-list --left-right --count origin/main...HEAD` = `0 0`）。

## 九、证据路径

- 判定输出：`C:\Temp\ecclaw-verify\e82\l1-stage-count-e82.json`（**2,447 B**）· `C:\Temp\ecclaw-verify\e82\axe-census-129.json`（**14,396 B**）
- 口径分歧探针：`C:\Temp\ecclaw-verify\e82\compare-parsers.cjs`（**6,819 B**）· `C:\Temp\ecclaw-verify\e82\parser-divergence.json`
- 黄金输出（改码前）：`C:\Temp\ecclaw-verify\e82\golden-diff-stdout.txt` / `golden-diff2-stdout.txt`（各 **375 B**）· `golden-diff.json` / `golden-diff2.json`
- 黄金输出（改码后）：`C:\Temp\ecclaw-verify\e82\after-diff-stdout.txt` / `after-diff2-stdout.txt` · `after-diff.json` / `after-diff2.json`
- 自测输出（8 份，全部落 `C:\Temp\ecclaw-verify\e82\`）：`rt-regress-diff.txt`（**198 / 0**）· `rt-l1-record-run.txt`（**56 / 0**）· `rt-run-gui-suites.txt`（**245 / 0**）· `rt-l1-stage-count.txt`（**80 / 0**）· `rt-e36.txt` · `rt-e35.txt` · `rt-out.txt` · `rt-ecommerce.txt`
- 台账落点：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十三 · `docs/relay/c46-gate-baseline.md` §一百零四 · `README.md` §5.295 · `task.md` 第三百零三阶段

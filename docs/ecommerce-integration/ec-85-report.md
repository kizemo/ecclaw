# E85 报告：给「判读结论必须正式成文」加机器互锁断言（E84 交接卡 §三 推荐候选 1 落地）

## 一、背景与目标

- **上一棒**：E84（`handoff-ecclaw-ecommerce-e84-2026-12-28.md`，仓库根，不入库），收官态 `origin/main = 1d6ba39`。
- **选题来源**：E84 交接卡 §三 **推荐候选 1** = 给「判读结论必须正式成文」加**机器互锁断言**（仿 E83 的 T13 做法）。E84 只把要求写进家规第 24 行，**没有机器断言拦着** —— 下一棒若仍只在 handoff 写一句「无新增红点」、不落四栏判读，当轮门禁照样全绿。
- **选题口径**：用户本轮指令为「开始 E85：先读 e84 交接卡，跑 l1-stage-count 与 axe-census 探针」—— **未逐项点名候选** ⇒ 按 `AGENTS.md` 铁律 10 取 E84 交接卡 §三 的**推荐项**，在 README §5.298 / task.md 第三百零六阶段的状态行 / handoff **三处标注「用户未显式勾选」**。
- **目标**：① 在既有自测文件 `tools/l1-stage-count-selftest.cjs` 并入 **T14** 家规 ↔ 判读结论正式成文互锁断言（**9 条**，含 **2 条判别性负例**）；② 家规第 24 行补上互锁指向（被改漏 ⇒ T14 变红）；③ 按铁律 23 在 `docs/relay/c46-gate-baseline.md` §一百零七 登记基线变更（`l1-stage-count-selftest` **91 → 100**，来源 **T14**）。

## 二、开工第一步：L1 阶段计数探针 + axe-census 普查

`node tools/l1-stage-count.cjs --stage=E85 --stage-ordinal=306 --json=C:/Temp/ecclaw-verify/e85/l1-stage-count-e85.json` ⇒ **EXIT 0**（JSON **2,787 B** · sha256 前 16 `4CAC512311DB49D6`）：

- 上次 L1 全量 = **E81** · 2026-12-28 · 阶段序 **302** · 122 套 **3970 / 0 / 4**。
- 阶段台账：`task.md`（已闭合 **303** 个阶段，末阶段序 **305**）。
- 自上次 L1 起已过：已闭合 **3**（E82 · E83 · E84）+ 在飞 **1**（E85 · 序 306）= **4 / 5**（阈值 5）。
- **条件① 未触发** —— 自 2026-12-28 起 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` **零改动**。
- **条件② 未触发（4 / 5）** —— 距阈值 1 个阶段（**E86 将达 5 / 5 触发 L1 全量**）。
- **判定：未触发** ⇒ 本阶段按 L0 受影响族即可；台账照探针输出写，不写「未达触发条件」。
- 台账体检：阶段标题 **303** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（均在早期区，不影响计数）；相邻 L1 间隔审计 = **45**（E31 序 252 → E77 序 298）+ **3**（E77 → E81）。

`node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/e85/axe-census-132.json` ⇒ **EXIT 0**，**14,396 B** · sha256 前 16 `CDD345EF4DDA2455`（语料：docx 88 / xlsx 84 / pptx 42 / pdf 151）。

## 三、方案对比与裁决

| 方案 | 做什么 | 取舍 |
|---|---|---|
| **A（采纳）** | 在 `tools/l1-stage-count-selftest.cjs` 并入 **T14**（9 条：家规侧 5 + 样例侧 2 + 判别性负例 2）+ 家规第 24 行补 T14 指向 | 复用 T13 互锁模式；只改家规与自测；**不另起套件**（家规行 25「不重复起套件」）；不碰产品代码 |
| B | 只加断言、不动家规 | 家规上看不出这条要求被机器守着 ⇒ 否 |
| C | 新起一份独立自测文件 | 违反家规行 25「新增断言并入已有相关套件」⇒ 否 |

**裁决**：取 A。

## 四、改动明细

### 4.1 家规第 24 行补互锁指向（`AGENTS.md` · **28,846 B** · 133 行【E83 同口径】· sha256 前 16 `28138289AE1610EA` · 纯 LF · 无 BOM · numstat **+1/-1**）

在 E84「判读结论必须正式成文」条末句「判读样例见 `docs/relay/c46-gate-baseline.md` §一百零六（E84 · E77→E81）。」之后追加：「；家规该条被改漏（四栏 / 「不算成文」/ 差分器指向）⇒ 探针自测 **T14** 变红（家规 ↔ 判读成文要求**互锁断言**）。」其余家规文字一字未动。

### 4.2 探针自测新增 T14（`tools/l1-stage-count-selftest.cjs` · **25,745 B** · 403 行 · sha256 前 16 `60ECE437FD013125` · 纯 LF · 无 BOM · numstat **+31/-1**）

- **家规侧 5 条**：家规有「判读结论必须正式成文」条 · 该条写明**四栏**（新增 / 消失 / 计数变化 / 红点归属）· 该条写明「只写一句『无新增红点』不算成文」· 该条指向差分器 `tools/regress-diff.cjs` · 该条写明 PASS 与 SKIP 的此消彼长须读原始日志确认。
- **样例侧 2 条**：判读样例节存在（c46 **§一百零六 · E84 · E77 → E81**）· 样例节含四栏字样（切片限 §一百零六 至下一 `## ` 节，不串入后节）。
- **判别性负例 2 条**：抽掉家规该条「红点归属」后四栏判定必须变红 · 抽掉家规该条差分器指向后指针判定必须变红。
- **并入既有文件**（家规行 25），**未另起套件**；文件头组表同步改 `组表（T1-T14）` 并补 T14 说明行。
- **基线**：`l1-stage-count-selftest` **91 → 100**（**+9**，来源 **T14**）—— **基线变更项**，已在 `docs/relay/c46-gate-baseline.md` §一百零七 登记「基线值 + 变更来源」（铁律 23）。

### 4.3 台账收官（5 份）

- `docs/ecommerce-integration/ec-85-report.md`（新增，本文件）
- `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十六
- `docs/relay/c46-gate-baseline.md` §一百零七（含铁律 23 基线登记）
- `README.md` §5.298 + 索引行改截至 §5.298
- `task.md` 第三百零六阶段（含状态行与「用户未显式勾选」标注）

**零产品代码改动**（不改产品源码与工具实现；只改家规一条 + 既有自测文件）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** 恒等 · GUI 套件数 **122** 恒等 · **未跑 L1 全量、未跑任何 GUI 套件**（探针未触发 4/5 + 零产品代码改动 ⇒ 无受影响族）· **未出包**（`release\dist` 仍是 2026-12-25 的 E26 产物）· 未跑真站套件。

## 五、自测（门禁，全部串行 EXIT 0，`NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`）

| 自测 | 本轮 | E84 基线 | 增量 |
|---|---|---|---|
| `tools/e36-visual-audit-selftest.cjs` | 985 / 0 | 985 / 0 | 0 |
| `tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 |
| `tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 |
| `tools/run-gui-suites-selftest.cjs` | 245 / 0 | 245 / 0 | 0 |
| `tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0（3 条 WARN 是已登记的 prompts 重组长度差） |
| `tools/l1-stage-count-selftest.cjs` | **100 / 0** | 91 / 0 | **+9**（T14） |
| `tools/l1-record-run-selftest.cjs` | 56 / 0 | 56 / 0 | 0 |
| `tools/regress-diff-selftest.cjs` | 198 / 0 | 198 / 0 | 0 |

- **铁律 23**：一项门禁计数基线变更已在 `docs/relay/c46-gate-baseline.md` §一百零七 登记「基线值 + 变更来源」（`l1-stage-count-selftest` **91 → 100**，来源 **T14**）；其余七项与 E84 基线**逐项恒等**。

## 六、诚实清单

1. **本轮未跑 L1 全量、未跑任何 GUI 套件**：探针判定未触发（条件② **4 / 5**）且零产品代码改动 ⇒ 无受影响族，故无 build、无 exe 出包、无真机验收。
2. T14 锁住的是「家规该条文字（四栏 / 不算成文 / 差分器指向 / 原始日志确认）+ 判读样例 §一百零六 含四栏」；它**不自动发现**后续每轮是否真的落了一篇含四栏判读的报告（没有遍历每轮报告的机制）—— 判读纪律仍靠流程 + 本轮已把要求文字锁进机器断言。
3. 「样例节含四栏」的切片限定在 c46 §一百零六 至下一 `## ` 节之间；若未来改该节标题或迁移该节，T14 会变红（预期行为 ⇒ 提示同步家规指向）。
4. 未跑真站套件 `phase3s` / `phase3q`（铁律 3）；未起接力链（用户未下达「启动接力链 / 继续接力 / 自动推进」指令）；跨机复现未验（全部结论仅在本机成立）。
5. 「用户未显式勾选」三处标注（README §5.298 / task.md 第三百零六阶段状态行 / handoff-ecclaw-ecommerce-e85-2026-12-28.md）已确认在册。

## 七、本轮踩到的坑

1. **PowerShell 内联 `node -e` 含反引号会被当转义符吞掉**（E84 坑 1 仍有效）⇒ 含反引号的改码一律写脚本文件（`patch-e85.cjs`）。
2. **T14 样例切片必须截到下一 `## ` 节**：否则以后在 c46 尾部追加新节时，§一百零六 缺四栏也可能被后节字样假绿。
3. 台账四文件纯 LF、无 BOM；README 新小节挂载点仍在 §5.297 末尾与历史伪锚行 ``## 6. 技能与文件库` 之前。`` 之间，索引行替换「（截至 §5.297）」与「§5.x 各小节，§5.297 为最新（E84：」两处并各断言一次。

## 八、入库文件清单（7 个 + 1 个不入库）

| # | 文件 | 动作 | 入库 |
|---|---|---|---|
| 1 | `AGENTS.md` | 改：第 24 行补 T14 互锁指向（+1/-1） | 已入库（`待回填-feat`） |
| 2 | `tools/l1-stage-count-selftest.cjs` | 改：新增 T14 组 9 条（91 → 100）（+31/-1） | 已入库（`待回填-feat`） |
| 3 | `docs/ecommerce-integration/ec-85-report.md` | 新增（本文件） | 已入库（`待回填-feat`） |
| 4 | `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改：新增 §四十六 | 已入库（`待回填-feat`） |
| 5 | `docs/relay/c46-gate-baseline.md` | 改：新增 §一百零七 | 已入库（`待回填-docs`） |
| 6 | `README.md` | 改：新增 §5.298 + 索引行改截至 §5.298 | 已入库（`待回填-docs`） |
| 7 | `task.md` | 改：新增第三百零六阶段 | 已入库（`待回填-docs`） |
| — | `handoff-ecclaw-ecommerce-e85-2026-12-28.md` | 交接卡（仓库根，`.gitignore` 第 25 行 `handoff-*.md`） | **不入库** |

## 八·五、入库回执（2026-12-28）

- **授权**：用户「开始 E85」授权按八步法推进推荐候选并入库推送；逐文件 `git add --`（**禁 `git add -A` / `git add .`**）。
- **提交序列**（**不 amend**）：
  1. `待回填-feat` feat(verify) —— 4 文件：`AGENTS.md` · `tools/l1-stage-count-selftest.cjs` · `docs/ecommerce-integration/ec-85-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md`
  2. `待回填-docs` docs(ledger) —— 3 文件：`docs/relay/c46-gate-baseline.md` · `README.md` · `task.md`
  3. 回填本回执的第三个 commit docs(ledger) —— 5 文件
- **推送**：`origin/main` 与本地 `HEAD` 同步（`rev-list --left-right --count origin/main...HEAD` = `0 0`），工作区干净。
- **不入库**：`handoff-ecclaw-ecommerce-e85-2026-12-28.md`。

## 九、证据路径

- 判定输出：`C:\Temp\ecclaw-verify\e85\l1-stage-count-e85.json`（**2,787 B** · `4CAC512311DB49D6`）
- 选题普查：`C:\Temp\ecclaw-verify\e85\axe-census-132.json`（**14,396 B** · `CDD345EF4DDA2455`）
- 补丁 / 插入脚本：`C:\Temp\ecclaw-verify\e85\patch-e85.cjs` · `insert-e85.cjs` · 台账正文源：`sec-e85.txt` · 报告源 `report-e85.md` · 门禁脚本 `run-gates.ps1`
- 门禁输出（8 份）：`C:\Temp\ecclaw-verify\e85\rt-e36.txt` · `rt-e35.txt` · `rt-out.txt` · `rt-gui.txt` · `rt-ecommerce.txt` · `rt-stagecount.txt` · `rt-l1record.txt` · `rt-regress.txt`
- 台账落点：`docs/ecommerce-integration/ec-85-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十六 · `docs/relay/c46-gate-baseline.md` §一百零七 · `README.md` §5.298 · `task.md` 第三百零六阶段

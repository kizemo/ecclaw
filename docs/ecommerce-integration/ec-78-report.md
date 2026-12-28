# E78 报告：L1 全量触发判定自动化（把「距上次全量已 N 阶段」从人工数改成机器判定）

## 一、背景与目标

- **承接**：E77 交接卡 `handoff-ecclaw-ecommerce-e77-2026-12-28.md` §三 候选 4（E77 卡 §七 明确建议「候选 4」）· §六 候选 5 已被 E77 的勘误条覆盖，本轮不重复做。
- **家规依据**：`AGENTS.md` 行 15 —— L1 全量触发条件**二选一**：① 改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`；② **累计 5 阶段未跑过全量**。行 13 补充：L1 的产出不是 PASS 数，是新增红点清单。
- **本轮目标**：把「距上次 L1 全量已 N 阶段」做成**机器判定**，让下次不必再靠人工数阶段、不必再靠人记得核条件② —— 直接堵住 E77 查实的那条隐患（E32–E76 连续漏跑）。
- **选题口径**：E77 卡 §三 要求「需用户逐项点名或明确『委托自选』」。本轮用户指令未点名候选、亦未写「委托自选」⇒ 按 `AGENTS.md` 铁律 10「选题自选」的精神，取 E77 卡明确建议的**候选 4**执行，并在本报告 / README §5.291 / task.md 第二百九十九阶段的状态行 / handoff **四处标注「用户未显式勾选」**。

## 二、改码前现状（盘上实测）

- 开工前 `git -C F:\soft\00selfmade\ecclaw status -sb -uall` = `## main...origin/main`（**ahead 0 / behind 0，工作区干净**），HEAD `d1401df`（E77 收官）。
- **零产品代码改动**（`src/**` / `electron/**` / `resources/**` 一字未动）⇒ 无需 `npx electron-vite build`；`release\dist` 仍是 2026-12-25 的 E26 产物。
- 选题普查（家规行 82 必跑项）：`node tools/axe-census.cjs F:/soft --json C:\Temp\ecclaw-verify\axe-census-125.json` ⇒ **EXIT 0**，`axe-census-125.json` **14,396 B · 2026-12-28 12:01:12**；语料（同名副本已去重）docx 88 · xlsx 84 · pptx 42 · pdf 151。
- 阶段台账实测（`task.md`）：**296** 个「## 第N阶段」小节，末阶段序 **298**（E77）——即 E77 之后尚无新阶段。
- 既有探针盘点：`tools/` 下 23 个 `*.cjs`，**无任何**做「阶段计数 / L1 触发判定」的探针 ⇒ 候选 4 确为新增，不重复造。

## 三、方案对比与裁决

| 候选 | 内容 | 裁决 |
|---|---|---|
| E77 候选 4 | 把「距上次 L1 全量已 N 阶段」自动化（只读计数探针） | **本轮采用** —— E77 卡 §七 的明确建议；直接消除「归因靠人工数阶段」这一隐患；只读、零产品风险 |
| E77 候选 5 | 台账口径体检探针（扫全部台账「未达 L1 触发条件」类备注） | 本轮不做 —— E77 已在 c46 顶部加勘误条 + §九十九 记明细，候选 5 的剩余价值仅是一次性清单，与候选 4 的「常态化机制」重复 |
| E76 候选 2 | `string` 在 imgA/imgB 禁用 + 迁移 E68 21.17 `commaInStr` 断言 | 本轮不做 —— 需改既有断言，须单独授权 |
| E76 候选 3 | 跨几何端到端 | 本轮不做 —— 需改环境 |

- **裁决理由**：本轮零源码改动、条件②未触发 ⇒ 无需跑 L1 全量（家规行 21「不重复跑旧套件」）；与其空过一轮，不如把「下次怎么正确判定」这个真缺口补上。

## 四、改动明细

**新增 3 个文件（全部只读性质 / 零产品代码）**

| 文件 | 作用 |
|---|---|
| `tools/l1-stage-count.cjs` | L1 触发判定探针：读 `task.md` 阶段台账 + `docs/relay/l1-full-runs.json` 登记表 + git 历史，输出条件①/条件②判定、阶段计数、相邻 L1 间隔审计、台账体检诊断 |
| `tools/l1-stage-count-selftest.cjs` | 探针自测：**76 PASS / 0 FAIL**（T1–T11，全用自造夹具：合成台账 / 合成登记表 / 合成临时 git 仓库） |
| `docs/relay/l1-full-runs.json` | L1 全量实跑登记表（**只追加，不改历史行**）：E31（序 252 · 2026-12-25 · 122 套 3935/5/5）+ E77（序 298 · 2026-12-28 · 122 套 3969/0/5） |

**台账收官 5 份**：`docs/ecommerce-integration/ec-78-report.md`（本文件）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md` 增 §三十九 · `docs/relay/c46-gate-baseline.md` 增 §一百 + 顶部新增 E78 勘误条 · `README.md` 增 §5.291 + 索引行改截至 §5.291 · `task.md` 增第二百九十九阶段 + 状态段补行。

- **零产品代码改动** · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** 恒等 · 零新增 GUI 套件（**122** 恒等）· 零新增断言于既有套件。

## 五、自测（已跑）

| 自测 | 本轮 | E77 基线 | EXIT |
|---|---|---|---|
| `tools/l1-stage-count-selftest.cjs`（新增） | **76 / 0** | — | 0 |
| `tools/e36-visual-audit-selftest.cjs` | 973 / 0 | 973 / 0 | 0 |
| `tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 |
| `tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 |
| `tools/run-gui-suites-selftest.cjs` | 219 / 0 | 219 / 0 | 0 |
| `tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0 |

- 五项既有门禁**逐项恒等** ⇒ 零断言变更 ⇒ 按**铁律 23** 门禁基线**不加节**（新探针的断言基线在 c46 §一百 单独登记）。
- 3 条 WARN 仍是**已登记**的 prompts 重组长度差（`image-fact-identification` 575 vs 568 · `image-style-refresh-qc` 1244 vs 1237 · `ecommerce-video-director` 786 vs 790），非本轮新增。

## 六、判定与实测数字（本阶段核心产出）

`node tools/l1-stage-count.cjs --stage=E78 --stage-ordinal=299 --json=C:\Temp\ecclaw-verify\e78\l1-stage-count-e78.json` ⇒ **EXIT 0**：

- **上次 L1 全量**：E77 · 2026-12-28 · 阶段序 298 · 122 套 **3969/0/5**。
- **条件①**（共享契约）：**未触发** —— 自 2026-12-28 起 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` **零改动**（git 取证，commits 空）。
- **条件②**（累计阶段）：**未触发** —— 已闭合 **0** + 在飞 **1**（E78 · 序 299）= **1 / 5**。
- **判定**：**未触发 ⇒ 本阶段按 L0 受影响族即可**（本轮零产品改动 ⇒ 无受影响族 ⇒ 无需跑 GUI 套件，且不重复跑旧套件，家规行 21）。
- **相邻 L1 间隔审计**：E31（序 252）→ E77（序 298）之间**未跑全量的阶段 = 45 个**（E32 … E76，逐个列出）。
- **台账体检**：阶段标题 **296** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（全部在早期区，序 ≤ 100，远低于任何 L1 基线 **E31 = 序 252**，不影响计数）。
- **收官后复跑**（台账已含本阶段第二百九十九阶段 ⇒ `C:\Temp\ecclaw-verify\e78\l1-stage-count-e78-final.json`）：已闭合 **1** + 在飞 **0** = **1 / 5**，判定**仍未触发**；探针备注「在飞阶段序 299 已在台账内，不重复计数」⇒ 计数口径的「不重复计数」分支已被实跑验证（不依赖在飞阶段参数也能得到同一结论）。

### 6.1 计数口径（唯一真源，写进工具头部）

1. 一个阶段 = `task.md` 里一个「## 第N阶段」小节，**按阶段序**计（**不按 E 批次号** —— E 号只在 E20 之后连续，早期有断层）。
2. 上次 L1 全量所在的阶段**本身不计入**（它跑了全量）；其后每个阶段计 1。
3. 当前在飞阶段（尚未写入台账）计 1，可用 `--stage` / `--stage-ordinal` 指定；若该阶段序已在台账内，则**不重复计数**。
4. 条件②阈值 = **5**（`AGENTS.md` 行 15），effective count **≥ 5** 即触发。
5. 计数按「阶段序 > 基线序的标题条数」算 ⇒ 事后回填的旧序标题因序更小被**自动排除**，不影响计数。

### 6.2 顺带查实的一处台账数字错误（**已勘误，不改历史行**）

E77 各台账写的「E32→E76 累计 **43** 阶段未再跑全量」**实为 45 个阶段**：按 `task.md` 阶段台账逐段数，E32 = 序 253 … E76 = 序 297，**共 45 个阶段**（探针间隔审计独立复算 = 45，E 标签逐个列出 E32…E76）。E35 台账自述的「累计 4 阶段」是**最后一次正确计数**（E32=1 · E33=2 · E34=3 · E35=4 ✓，与本口径自洽）。

- **差 2 的来源**：人工数阶段时的漏数（早期台账存在序号重复与轮次标题，人工逐个数容易数漏）。
- **结论不因此改变**：45 ≥ 5 ⇒ 条件②**自 E36 起即已成立**（E36 = 第 5 个阶段），E77 补跑 L1 全量的决定**仍然正确**；变的只是那个数字本身。
- **处理方式**（沿用 E77 定的纪律「历史行不作批量改写，保持各阶段原始记录可追溯」）：只在 **c46 顶部加 E78 勘误条** + **§一百 记明细**，并同步 usage §三十九 / 本报告 / README §5.291 / task 第二百九十九阶段的正确口径。

## 七、边界与诚实清单

1. **本轮零产品代码改动** —— 产出是**判定机制**（工具 + 登记表），不是新功能；不新增断言于既有套件、不新增 GUI 套件。
2. **登记表的维护约定**：`docs/relay/l1-full-runs.json` **只追加** —— 今后每个实跑 L1 全量的阶段追加一条（stage / stage_ordinal / date / suites / pass / fail / skip / summary）；探针以「阶段序最大者」为基线。**若某阶段跑了 L1 却忘记追加登记，探针会继续按旧基线计数**（偏保守：多算阶段 ⇒ 更早触发全量），但「登记表与台账不自洽」会在探针与自测里报错（lastRun 的阶段序不在台账 ⇒ 退出码 1）。
3. **条件①的日期粒度**：git 取证用 `--since=<上次 L1 日期>T00:00:00`（**按日粒度**，当天任何提交都计入）⇒ 偏保守，可能略早触发，不会漏。
4. **未跑 L1 全量**：条件①/②均未触发 ⇒ 本轮无需跑；**也未跑任何 GUI 套件**（零产品改动 ⇒ 无受影响族；家规行 21 不重复跑旧套件）。本轮的回归证据 = 新探针自测 76/0 + 五项既有门禁逐项恒等。
5. **未跑真站套件** `phase3s` / `phase3q`（铁律 3，会操作真实淘宝 / 生意参谋登录态）。
6. **未出包**：零产品代码改动 ⇒ 不需要 `npx electron-vite build` / `pnpm dist`；`release\dist` 仍是 2026-12-25 的 E26 产物。
7. **已入库并 push**：本轮按用户逐文件点名授权（「8 个文件入库并推送」）执行，**逐文件点名 `git add --`**，**未执行** `git add -A` / `git add .`；**入库回执**：3 个 commit（按用户逐文件点名授权「8 个文件入库并推送」，并 push）—— `519faec`（feat(verify)：工具 + L1 实跑登记表 + 阶段报告 + usage，5 文件：`tools/l1-stage-count.cjs` + `tools/l1-stage-count-selftest.cjs` + `docs/relay/l1-full-runs.json` + `docs/ecommerce-integration/ec-78-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· `df344a0`（docs(ledger)：台账，3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· 本回执（hash 与入库状态回填，5 文件：`README.md` + `task.md` + `docs/relay/c46-gate-baseline.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/ecommerce-integration/ec-78-report.md`）；`origin/main` 推送前 ahead 2 / behind 0，本回执提交后 push 同步。
8. **未起接力链**：用户本轮未下达「启动接力链 / 继续接力 / 自动推进」指令，按 `AGENTS.md` 行 108 不得由本会话代起。
9. **`AGENTS.md` 本轮未改**：行 15 的触发条件口径只由 E77 补注过；本轮**没有**再动家规文件（是否在行 15 下补一行「判定用 `tools/l1-stage-count.cjs`」留给用户拍板，见 handoff §七）。
10. **运行期产物**全部落 `C:\Temp\ecclaw-verify\`；未读别的项目交接卡，结论只写本仓库 `docs/` / `task.md` / `README.md` / 仓库根 handoff。

## 八、入库文件清单（8 个 + 1 个不入库）

| # | 文件 | 动作 | 入库 |
|---|---|---|---|
| 1 | `tools/l1-stage-count.cjs` | 新增 | 已入库（`519faec`） |
| 2 | `tools/l1-stage-count-selftest.cjs` | 新增 | 已入库（`519faec`） |
| 3 | `docs/relay/l1-full-runs.json` | 新增 | 已入库（`519faec`） |
| 4 | `docs/ecommerce-integration/ec-78-report.md` | 新增（本文件） | 已入库（`519faec`，本回执再回填） |
| 5 | `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改：新增 §三十九 | 已入库（`519faec`，本回执再回填） |
| 6 | `docs/relay/c46-gate-baseline.md` | 改：顶部 E78 勘误条 + 新增 §一百 | 已入库（`df344a0`，本回执再回填） |
| 7 | `README.md` | 改：§5.291 + 索引行 | 已入库（`df344a0`，本回执再回填） |
| 8 | `task.md` | 改：第二百九十九阶段（含状态行与选题标注） | 已入库（`df344a0`，本回执再回填） |
| — | `handoff-ecclaw-ecommerce-e78-2026-12-28.md` | 新增（仓库根） | **不入库**（`.gitignore` 已含 `handoff-*.md`） |

## 九、证据路径

- 选题普查：`C:\Temp\ecclaw-verify\axe-census-125.json`（14,396 B · 2026-12-28 12:01:12）
- 新探针自测输出：`C:\Temp\ecclaw-verify\e78\selftest-l1-stage-count.txt`（**76 PASS / 0 FAIL**）
- 判定输出：`C:\Temp\ecclaw-verify\e78\l1-stage-count-e78.txt` + `C:\Temp\ecclaw-verify\e78\l1-stage-count-e78.json`
- 五项既有门禁输出：`C:\Temp\ecclaw-verify\e78\selftest-e36.txt` · `selftest-e35.txt` · `selftest-out-consistency.txt` · `selftest-run-gui-suites.txt` · `selftest-ecommerce.txt`
- 台账落点：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §三十九 · `docs/relay/c46-gate-baseline.md` §一百（+ 顶部 E78 勘误条）· `README.md` §5.291 · `task.md` 第二百九十九阶段
- 工具落点：`tools/l1-stage-count.cjs` · `tools/l1-stage-count-selftest.cjs` · `docs/relay/l1-full-runs.json`

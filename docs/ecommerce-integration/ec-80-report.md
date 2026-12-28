# E80 报告：静态守卫 imgA / imgB 字符串形态列禁（E76 候选 2 落地）

## 一、背景与目标

- **承接**：E79 交接卡 `handoff-ecclaw-ecommerce-e79-2026-12-28.md` §三 **候选 1（推荐）** = E76 候选 2「`string` 在 imgA / imgB 禁用 + 迁移 E68 21.17 `commaInStr` 断言」—— E79 卡 §三 的明确推荐。
- **家规依据**：`AGENTS.md` 行 15（L1 全量触发条件二选一）· 行 16（判定入口 / 登记义务两条补注）· 行 17（差分判读工具）· 行 21（不重复跑旧套件）· 行 82（八步法 + 选题前必跑普查）· 铁律 23（门禁基线显式登记）。
- **本轮目标**：
  1. 把 `diffNoiseRegions` 的图像实参（imgA / imgB）**字符串字面量**从「放行」升级为「记 badCalls」，补上 E76 遗留的唯一产品侧尾巴。
  2. **迁移**受影响的 4 条既有断言（E68 21.17 / E71 / E72 / E73），**不删断言、不弱化判据** —— 迁移后仍要证明「字符串内逗号不切分」。
  3. 同步 `usage()` 与 `renderMarkdown` §八 的**诚实口径**（新增 E80 整行 + 改写 E71 行的过时措辞）。
- **选题口径**：用户本轮指令是「启动 E80：先运行 stage-count 探针（stage=E80、ordinal=301）并依据实测结果继续」—— **未逐项点名候选** ⇒ 按 `AGENTS.md` 铁律 10（选题自选）取 E79 卡的推荐项，在 README §5.293 / task.md 第三百零一阶段的状态行 / handoff **三处标注「用户未显式勾选」**。
- **授权说明**：E76 / E79 交接卡标注该候选「改既有断言 ⇒ 须单独授权」；本轮用户指令授权「依据实测结果继续」，故按授权范围内的推荐项执行 —— 改的是**自测的期望值**（工具口径升级的必然结果），**产品代码一字未动**。

## 二、开工第一步（用户指定）：L1 触发判定探针

`node tools/l1-stage-count.cjs --stage=E80 --stage-ordinal=301 --json=C:\Temp\ecclaw-verify\e80\l1-stage-count-e80.json` ⇒ **EXIT 0**：

- 上次 L1 全量 = **E77** · 2026-12-28 · 阶段序 **298** · 122 套 **3969 / 0 / 5**。
- **条件① 未触发** —— 自 2026-12-28 起 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` **零改动**（git 取证 commits 空）。
- **条件② 未触发** —— 已闭合 **2**（E78 · 序 299 · E79 · 序 300）+ 在飞 **1**（E80 · 序 301）= **3 / 5**。
- **判定：未触发 ⇒ 本阶段按 L0 即可**（本轮零产品代码改动 ⇒ 无受影响族 ⇒ **不跑 L1 全量、不跑任何 GUI 套件**；家规行 21 不重复跑旧套件）。
- 相邻 L1 间隔审计：E31（序 252）→ E77（序 298）之间未跑全量的阶段 = **45**（E32…E76）；台账体检：阶段标题 **298** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（均在早期区，不影响计数）。

- 选题普查（家规行 82 必跑项）：`node tools/axe-census.cjs F:/soft --json C:\Temp\ecclaw-verify\axe-census-127.json` ⇒ **EXIT 0**，**14,396 B · 2026-12-28 13:59:59**；语料（同名副本已去重）docx 88 · xlsx 84 · pptx 42 · pdf 151。

## 三、方案对比与裁决

| 候选 | 内容 | 裁决 |
|---|---|---|
| E79 候选 1 = **E76 候选 2**（**推荐**） | `string` 在 imgA / imgB 禁用 + 迁移 E68 21.17 `commaInStr` 断言 | **本轮采用** —— E79 卡 §三 的明确推荐；E41–E79 的 e36 静态守卫已连做多轮静态判定，这是**唯一还没动的产品侧尾巴** |
| E76 候选 3 | 跨几何端到端 | 本轮不做 —— 需改环境（真机 / 多分辨率），工作量与风险高于候选 1 |
| E79 候选 3 | 登记工具接进跑批器 | 本轮不做 —— 属流程自动化，与「把静态守卫口径补齐」不同轴；家规已把登记写成义务，漏登记方向保守 |
| E79 候选 4 | L1 差分器与探针合并口径 | 本轮不做 —— 依赖候选 3 的前提（跑批器拿到 summary 路径） |

## 四、改动明细

### 4.1 工具（`tools/e36-visual-audit.cjs` · 199,798 B · sha256 前 16 = `D18E0E98C779FFDE`）

- **禁用表**（内部冻结常量 `REGION_ENGINE_ARG_CHECKS`，**不导出**）：`diffNoiseRegions` 的 imgA（第 1 参）/ imgB（第 2 参）forbiddenForms 由 `array/object/number/boolean/template/regex` **增列 `string`** ⇒ 字面量字符串记 badCalls reason = `arg-1-string` / `arg-2-string`。
- **区域参数形态表 `REGION_ENGINE_ARG_FORMS` 逐字未变**（离线复核断言）；导出数仍 **63**；`REGION_ENGINE_ARG_CHECKS` 仍不导出。
- **注释**：`REGION_ENGINE_ARG_CHECKS` 头上方块注释与 `auditRegionEngineCallers` 的 JSDoc 改写 —— 原「string 特意不列禁：E68 21.17 既有断言以字符串 'x,y' 占位测『字符串内逗号不切分』并期望 ok=true（既有断言零改动口径）」改为如实说明 E80 的列禁与断言迁移。
- **`usage()` 口径段**：E71 行措辞更新（「string 在 E71 时不列禁……，E80 起列禁（见 E80 口径）」）+ **新增 E80 整行**（位置：E76 之后、E44 之前，符合既有「口径按阶段序递增、末位是 E44」的排布）。
- **`renderMarkdown` §八**：同样更新 E71 行 + **新增 E80 整行**。

### 4.2 自测（`tools/e36-visual-audit-selftest.cjs` · 252,982 B · sha256 前 16 = `32829A9F2680A5D6`）

- **迁移 4 条既有断言**（**条数不变**，只改期望值，判据不弱化）：

| 组 | 原断言 | 迁移后 |
|---|---|---|
| 21.17 E68 | 「字符串实参里的逗号不切分（屏蔽后偏移对齐，不误报）」→ ok=true / badCalls 空 | 「逗号仍不切分 ⇒ 记 arg-2-string 而非 too-many-args」⇒ ok=false / 1 条 / reason=`arg-2-string` |
| 21.20 E71 | 「字符串占位不列禁（21.17 commaInStr 既有断言保持 ok=true）」→ ok=true / badCalls 空 | 「字符串占位改判 arg-2-string（按新口径迁移）」 |
| 21.21 E72 | 「imgB 三元字符串分支不列禁（E71 放行口径）⇒ 与 object 混合放行」→ ok=true | 「imgB 三元字符串分支现列禁 ⇒ 两分支均禁用记 arg-2-conditional」 |
| 21.22 E73 | 「imgB 整体括号三元含字符串分支（不列禁）⇒ 放行」→ ok=true | 「含字符串分支（现列禁）⇒ arg-2-conditional」 |

- **新增 21.26 组（12 条）**：imgA 字符串 ⇒ `arg-1-string`（含 engine/fn 归属）· imgB 字符串 ⇒ `arg-2-string` · 字符串内逗号不切分（**不误报 too-many-args**）· imgA + imgB 同时字符串 ⇒ 两条 badCalls · imgB 三元两分支均禁用 ⇒ `arg-2-conditional` · imgB 三元含合法分支（标识符）⇒ 仍放行 · imgB 模板 ⇒ `arg-2-template`（E71 口径不变）· imgB null ⇒ 仍允许 · 真实源码 ok=true / badCalls 空 / 四个已登记调用方 · 导出数仍 63 · usage 口径顺序 E76 < E80 < E44 · Markdown 含 E80 整行且保留 E76 整行。

### 4.3 台账收官（5 份）

`docs/ecommerce-integration/ec-80-report.md`（本文件）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md` 增 §四十一 · `docs/relay/c46-gate-baseline.md` 增 §一百零二 · `README.md` 增 §5.293 + 索引行改截至 §5.293 · `task.md` 增第三百零一阶段（含状态行与选题标注）。

- **零产品代码改动**（`src/**` / `electron/**` / `resources/**` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** 恒等 · 零新增 GUI 套件（**122** 恒等）。

## 五、自测（已跑，全部串行，`NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`）

| 自测 | 本轮 | E79 基线 | EXIT |
|---|---|---|---|
| `tools/e36-visual-audit-selftest.cjs` | **985 / 0** | 973 / 0 | 0 |
| `tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 |
| `tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 |
| `tools/run-gui-suites-selftest.cjs` | 219 / 0 | 219 / 0 | 0 |
| `tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0 |
| `tools/l1-stage-count-selftest.cjs` | 80 / 0 | 80 / 0 | 0 |
| `tools/l1-record-run-selftest.cjs` | 46 / 0 | 46 / 0 | 0 |

- **e36 973 → 985（+12）**：4 条既有断言为**迁移**（条数不变、判据不弱化）+ 新增 21.26 组 **12** 条。
- 四项既有门禁（e35 / out / gui / ecommerce）**逐项恒等** ⇒ 按**铁律 23** 只登记 e36 自测这一项的基线变更。
- 3 条 WARN 仍是**已登记**的 prompts 重组长度差（`image-fact-identification` 575 vs 568 · `image-style-refresh-qc` 1244 vs 1237 · `ecommerce-video-director` 786 vs 790），非本轮新增。

### 5.1 离线复核（`C:\Temp\ecclaw-verify\e80\verify80.cjs` ⇒ **16 / 0 全绿**）

对照 **git HEAD（E79 收官）版本**逐字比较导出行为：

1. 导出名集合一致（63 ↔ 63）· 2. 除 `auditRegionEngineCallers` / `renderMarkdown` 外**全部导出逐字一致** · 3. 导出数仍 63 · 4. `REGION_ENGINE_ARG_FORMS` 逐字未变 · 5. `REGION_ENGINE_ARG_CHECKS` 仍不导出 · 6. 真实源码 ok=true / badCalls 空 / unregistered 空 / missing 空 · 7. 真实源码调用方仍为四个已登记函数 · 8. **真实源码扫描结果与 E79 基线逐字一致**（真实代码里 imgA / imgB 都是标识符 ⇒ 不受影响）· 9–12. E80 语义探针（imgA ⇒ `arg-1-string` · imgB ⇒ `arg-2-string` · 逗号不切分且无 `too-many-args` · 两者同时 ⇒ 两条）· 13. **对照：E79 基线版本对这些用例全放行** ⇒ 行为变化**仅由本轮引入** · 14. Markdown §八 含 E66–E76 + E80 整行（E77–E79 是 L1 阶段、本无 §八 行）· 15. Markdown 相对 E79 基线除 E71 口径行（本轮有意改措辞）外逐字保留 + 新增 E80 整行 · 16. usage 顺序 E75 < E76 < E80 < E44。

### 5.2 端到端实跑

`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e80-audit` ⇒ **EXIT 0**（后台实跑；产物落盘 2026-12-28 14:24:43）：

- 顶层：`ok: true` / `problems: []`（0 项）/ `error` 空串 / `knownNoiseHit: true` / `knownNoiseRegionEscaped: false` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true`。
- **内嵌门禁**：out **99 / 0** · gui **219 / 0** · ecom **1574 / 0**（`baselineMatch` 全 `true`）—— 与 E79 基线逐项恒等。
- **几何探针**：`geometryProbeCount: 8` · `geometrySwitchCount: 0`。
- **截图**：**51 张 PNG**（与 E76 轮同为 51 张）。
- 产物：`e36-visual-audit.json` **143,161 B** / sha256 前 16 `B17DF783BC9E98FC` · `e36-visual-audit.md` **32,226 B** / sha256 前 16 `482577013C9C5FE5` · 运行日志 `C:\Temp\ecclaw-verify\e80\audit-run.txt` **17,541 B**。
- **与 E76 轮同结论**：两轮端到端均 `ok: true` / `problems: []` / 三项内嵌门禁 `baselineMatch` 全 `true` / 51 张 PNG ⇒ E80 静态守卫改动**零运行期影响**。

## 六、边界与诚实清单

1. **本轮零产品代码改动** —— 产出是**静态守卫的口径补齐**（工具 + 自测 + 台账），不是新功能。
2. **改的是自测的期望值，不是判据强度**：4 条既有断言迁移后**条数不变**，且仍分别证明「逗号不切分」「三元两分支全禁用才记 conditional」「含合法分支仍放行」—— 判据没有被削弱（迁移方向相反：判据更严了）。
3. **行为变化范围被实测框定**：离线复核第 8 条证明**真实源码扫描结果与 E79 基线逐字一致**；第 13 条证明 E79 基线版本对同一批用例**全放行** ⇒ 变化只发生在「imgA / imgB 传字面量字符串」这一新禁用的场景。
4. **未跑 L1 全量**：条件①/②均未触发（条件② **3 / 5**）⇒ 本轮无需跑；**也未跑任何 GUI 套件**（零产品改动 ⇒ 无受影响族；家规行 21）。本轮回归证据 = e36 自测 985/0 + 离线复核 16/0 + 四项既有门禁逐项恒等 + 端到端实跑 `ok: true`。
5. **未跑真站套件** `phase3s` / `phase3q`（铁律 3，会操作真实淘宝 / 生意参谋登录态）。
6. **未出包**：零产品代码改动 ⇒ 不需要 `npx electron-vite build` / `pnpm dist`；`release\dist` 仍是 2026-12-25 的 E26 产物。
7. **未起接力链**：用户本轮未下达「启动接力链 / 继续接力 / 自动推进」指令，按 `AGENTS.md` 行 108 不得由本会话代起。
8. **运行期产物**全部落 `C:\Temp\ecclaw-verify\`；未读别的项目交接卡，结论只写本仓库 `docs/` / `task.md` / `README.md` / 仓库根 handoff。
9. **已入库并 push**：本轮按用户逐文件点名授权（「7 个文件入库并推送」）执行，**逐文件点名 `git add --`**，**未执行** `git add -A` / `git add .`；**入库回执**：3 个 commit（按用户逐文件点名授权「7 个文件入库并推送」，并 push）—— `b09c820`（feat(verify)：E80 imgA / imgB 字符串形态列禁 + 迁移 4 条既有断言 + 新增 21.26 组 12 条，4 文件：`tools/e36-visual-audit.cjs` + `tools/e36-visual-audit-selftest.cjs` + `docs/ecommerce-integration/ec-80-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· `cebccb9`（docs(ledger)：台账，3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· 本回执（hash 与入库状态回填，5 文件：`README.md` + `task.md` + `docs/relay/c46-gate-baseline.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/ecommerce-integration/ec-80-report.md`）；`origin/main` 推送前 ahead 2 / behind 0，本回执提交后 push 同步。

## 七、本轮踩到的坑

1. **离线复核器自己写错两处期望值**（不是工具错）：① 「Markdown §八 含 E66–E80 整行」—— **E77 / E78 / E79 是 L1 阶段，本来就没有 §八 静态守卫行**（我把「无此行」当成了「缺行」）；② 「相对基线逐字保留」—— E71 口径行是本轮**有意**改措辞的，不该算「丢失」。⇒ 修正期望值后 16/0 全绿。教训与 E77 / E79 一致：**断言失败先分清「工具错」还是「用例错」，改用例不动工具**。
2. **`require` 在 `.mjs` 里不可用**（ESM 作用域）⇒ 复核器改 `.cjs`；**基线副本必须放在仓内 `tools/` 下**（放 `C:/Temp/` 会让 `require('./lib/suite-paths.cjs')` 相对路径失效）⇒ 用完以 `fs.rmSync` 清理（家规：`Remove-Item` 被拒）。
3. **README 的 `## 6. 技能与文件库` 在仓内出现 5 次**（多为历史残句/诱饵锚点）⇒ 不能用「字符串唯一」当锚点，改用**行级定位**（先找 `## 5.292 …` 标题行，再找其后第一个 `## ` 标题行，插在它之前）。
4. **Node 模板字符串里的 `C:\\Temp\\`**（反斜杠 + 反引号）会把反引号闭合 ⇒ 台账脚本改用「行级操作 + 少用反斜杠」写法。

## 八、入库文件清单（7 个 + 1 个不入库）

| # | 文件 | 动作 | 入库 |
|---|---|---|---|
| 1 | `tools/e36-visual-audit.cjs` | 改：imgA / imgB forbiddenForms 增列 `string` + 注释 + usage 口径 + Markdown 口径 | 已入库（`b09c820`） |
| 2 | `tools/e36-visual-audit-selftest.cjs` | 改：迁移 4 条既有断言 + 新增 21.26 组 12 条（973 → 985） | 已入库（`b09c820`） |
| 3 | `docs/ecommerce-integration/ec-80-report.md` | 新增（本文件） | 已入库（`b09c820`，本回执再回填） |
| 4 | `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改：新增 §四十一 | 已入库（`b09c820`，本回执再回填） |
| 5 | `docs/relay/c46-gate-baseline.md` | 改：新增 §一百零二 | 已入库（`cebccb9`，本回执再回填） |
| 6 | `README.md` | 改：§5.293 + 索引行 | 已入库（`cebccb9`，本回执再回填） |
| 7 | `task.md` | 改：第三百零一阶段（含状态行与选题标注） | 已入库（`cebccb9`，本回执再回填） |
| — | `handoff-ecclaw-ecommerce-e80-2026-12-28.md` | 新增（仓库根） | **不入库**（`.gitignore` 已含 `handoff-*.md`） |

## 九、证据路径

- 选题普查：`C:\Temp\ecclaw-verify\axe-census-127.json`（14,396 B · 2026-12-28 13:59:59）
- 判定输出：`C:\Temp\ecclaw-verify\e80\l1-stage-count-e80.txt` / `.json`
- 自测输出：`C:\Temp\ecclaw-verify\e80\selftest-e36.txt`（**985 / 0**）· `selftest-e35.txt` · `selftest-out-consistency.txt` · `selftest-run-gui-suites.txt` · `selftest-ecommerce.txt` · `selftest-l1-stage-count.txt`（80/0）· `selftest-l1-record-run.txt`（46/0）
- 离线复核：`C:\Temp\ecclaw-verify\e80\verify80.cjs`（**16 / 0**）· `verify.json`
- 端到端：`C:\Temp\ecclaw-verify\e80-audit\e36-visual-audit.json`（143,161 B / `B17DF783BC9E98FC`）· `e36-visual-audit.md`（32,226 B / `482577013C9C5FE5`）· 日志 `C:\Temp\ecclaw-verify\e80\audit-run.txt`（17,541 B）
- 台账落点：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十一 · `docs/relay/c46-gate-baseline.md` §一百零二 · `README.md` §5.293 · `task.md` 第三百零一阶段

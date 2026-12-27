# E73 报告：整体括号剥离 + 条件（三元）分支递归判定 + 逗号表达式保护

- 日期：2026-12-27 · 批次：E73 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e72-2026-12-27.md` §六 候选 5「条件表达式边界续补（设计题，零依赖）」· `docs/ecommerce-integration/ec-72-report.md`
- 工具：`tools/e36-visual-audit.cjs` 172283 B / `849CC29DD9F369BE`（3148 行）· `tools/e36-visual-audit-selftest.cjs` 219704 B / `4F353C9398258FB6`（2602 行）

## 一、背景与目标

E72 交接卡 §六 候选 5 是「条件表达式边界续补（设计题，零依赖）」：E72 报告 §八 列明两条已知边界 —— ① 括号包裹的分支不递归（`c ? (d ? [] : []) : []` 放行）；② 整体括号三元不计顶层三元（`(c ? [] : [])` 放行）。本轮零依赖补齐这两条边界：

- **整体括号剥离**：实参先剥离整体包裹的圆括号（可多层；仅当配对闭括号之后到区间末尾只剩空白 / 注释才剥，未整体包裹的括号如 `(a) + (b)` / `(c ? [] : []) || x` 不剥）再分类。
- **括号包裹分支递归判定**：条件（三元）的分支若括号包裹，经剥离后按既有 `conditionalBranchesAllInvalidForAudit` 递归判定（所有分支均不可用才记 `-conditional`，混入合法分支放行）。
- **逗号表达式保护**：剥离后顶层含逗号的逗号表达式（`(0, {})` / `(a, [])`）归 `other` 放行，不再按首 token 误分类。
- **括号包裹字面量按既有禁用表判定**：`([])` ⇒ `region-arg-array`、`(true)` ⇒ `region-arg-boolean`、`('x')` ⇒ `region-arg-string` 等；括号包裹的 `null` / `undefined` 区域参数归 E67 同名 reason `null-region-arg` / `undefined-region-arg`（不重复记账），`(void 0)` 归 `region-arg-void`。
- 不变项：判定 / 开关 / 分桶 / `ok` / 既有输出字段 / `REGION_ENGINE_ARG_FORMS` 与 `REGION_ENGINE_ARG_CHECKS` 取值 / 导出数 63 / E66–E72 既有 reason 与文案（E73 只新增 `reason` 归属的既有名称，无新 reason 名）。

## 二、改码前现状

改码前探针 `C:\Temp\ecclaw-verify\e73\probe73-pre.cjs`（5745 B / AEC2F9757C0D72E6）对备份旧版（`bak/e36-visual-audit.cjs` 167681 B / `6293FF3DD54E7721` / `exportCount=63`）与改后工具跑同一组 42 例（`probe-pre.txt` 2760 B / 4D5FF1AB95DCE9B3 · `probe.txt` 3752 B / 4F2D03D32C1BEBA9）：

| 用例 | 说明 | 改前 ok / badCalls | 改后 ok / badCalls |
|---|---|---|---|
| A1 | 括号包裹的嵌套三元分支 `c ? (d ? [] : []) : []` | true / `(none)` | false / `region-arg-conditional` |
| A2 | 整体括号三元 `(c ? [] : [])` | true / `(none)` | false / `region-arg-conditional` |
| A3 | 整体括号数组 `([])` | true / `(none)` | false / `region-arg-array` |
| A4 | 整体括号 `(null)` 区域参数 | true / `(none)` | false / `null-region-arg` |
| A5 | 整体括号 `(undefined)` 区域参数 | true / `(none)` | false / `undefined-region-arg` |
| A6 | 整体括号 `(void 0)` 区域参数 | true / `(none)` | false / `region-arg-void` |
| A7 | 整体括号 `(true)` 区域参数 | true / `(none)` | false / `region-arg-boolean` |
| A8 | 整体括号 `({})` 区域参数（合法形态） | true / `(none)` | true / `(none)` |
| A9 | 三元分支 `([])` `c ? ([]) : []` | true / `(none)` | false / `region-arg-conditional` |
| A10 | `c ? ({}) : []`（混合合法分支） | true / `(none)` | true / `(none)` |
| A11 | `c ? (d ? [] : {}) : []`（混合合法分支） | true / `(none)` | true / `(none)` |
| A12 | 括号分支内含前导注释 `c ? (/* x */ d ? [] : []) : []` | true / `(none)` | false / `region-arg-conditional` |
| A13 | 双层整体括号 `((c ? [] : []))` | true / `(none)` | false / `region-arg-conditional` |
| A14 | 整体括号三元 + 尾注释 `(c ? [] : []) /* t */` | true / `(none)` | false / `region-arg-conditional` |
| A15 | 前导注释 + 整体括号三元 `/* l */ (c ? [] : [])` | true / `(none)` | false / `region-arg-conditional` |
| A16 | 未整体包裹 `(c ? [] : []) || x`（边界） | true / `(none)` | true / `(none)` |
| A17 | `(a) + (b)`（边界） | true / `(none)` | true / `(none)` |
| A18 | 括号逗号表达式 `(0, {})` | true / `(none)` | true / `(none)` |
| A19 | 括号逗号表达式 `(a, [])` | true / `(none)` | true / `(none)` |
| A20 | 整体括号调用 `(getDefault())` | true / `(none)` | true / `(none)` |
| A21 | `(null ?? {})` 关键字前缀 | true / `(none)` | true / `(none)` |
| A22 | 整体括号标识符 `(c)` | true / `(none)` | true / `(none)` |
| A23 | `(c ? (d ? [] : null) : [])` | true / `(none)` | false / `region-arg-conditional` |
| A24 | geometry `(c ? 'a' : 'b')` | true / `(none)` | false / `arg-2-conditional` |
| A25 | geometry `([])` | true / `(none)` | false / `arg-2-array` |
| A26 | geometry `(null)`（允许值） | true / `(none)` | true / `(none)` |
| A27 | imgA `(c ? [] : [])` | true / `(none)` | false / `arg-1-conditional`（两处调用点） |
| A28 | imgB `(1)` | true / `(none)` | false / `arg-2-number`（两处调用点） |
| A29 | diff 区域参数 `(c ? {} : {})` | true / `(none)` | false / `region-arg-conditional`（两处调用点） |
| A30 | diff 区域参数 `([])`（允许形态） | true / `(none)` | true / `(none)` |
| A31 | imgB `c ? 'x' : {}`（string 不列禁） | true / `(none)` | true / `(none)` |
| A32 | `c ? null : (undefined)` | true / `(none)` | false / `region-arg-conditional` |
| A33 | `([] )` 括号内尾空格 | true / `(none)` | false / `region-arg-array` |
| A34 | 整体括号模板 `` (`x`) `` | true / `(none)` | false / `region-arg-template` |
| A35 | 整体括号正则 `(/x/)` | true / `(none)` | false / `region-arg-regex` |
| A36 | 整体括号字符串 `('x')` | true / `(none)` | false / `region-arg-string` |
| A37 | 整体括号数字 `(0)` | true / `(none)` | false / `region-arg-number` |
| A38 | `false ? [] : (d ? [] : [])` | true / `(none)` | false / `region-arg-conditional` |
| A39 | `true ? {} : {}`（回归） | true / `(none)` | true / `(none)` |
| A40 | `null ?? {}`（回归） | true / `(none)` | true / `(none)` |
| A41 | `(a?.region)`（回归） | true / `(none)` | true / `(none)` |
| A42 | `(c ? [] : [])` 区域 + `(d ? 'a' : 'b')` geometry | true / `(none)` | false / `region-arg-conditional` + `arg-2-conditional` |

实际有行为差异的用例 26 条：A1–A7 · A9 · A12–A15 · A23–A25 · A27–A29 · A32–A38 · A42；放行/边界对照 16 条零变化：A8 · A10 · A11 · A16–A22 · A26 · A30 · A31 · A39–A41。

## 三、方案对比与裁决

| 方案 | 做法 | 结论 |
|---|---|---|
| A 引入真 AST 解析器 | 沿用 E72 评估补括号语义 | 不采纳：E72 已定论（零新增 npm 依赖红线；解析器属 transitive 不可 vendoring） |
| B 维持边界只登记 | 继续放行括号包裹形态 | 不采纳：括号包裹字面量 / 三元是真实缺口且完全可零依赖判定 |
| **C 整体括号剥离 + 括号分支递归 + 逗号保护（本轮落地）** | `stripOuterParensForAudit` 用 `maskJsForAudit` 屏蔽串做配对与尾缀判定（可多层剥离）再分类；`hasTopLevelCommaForAudit` 顶层逗号归 `other`；`conditionalBranchesAllInvalidForAudit` 先剥离整体括号；分支经 `classifyRegionArgForm` 剥离后递归；区域参数括号剥离后的 `null` / `undefined` 归 E67 同名 reason | **采纳**：补齐两条登记边界；零新增依赖；零运行期改动；导出仍 63；边界明确写入文档 |

**范围裁决**：① 整体括号剥离只在「配对闭括号之后到区间末尾只剩空白 / 注释」时生效（`(a) + (b)` / `(c ? [] : []) || x` / `(c ? [] : [])` 带运算尾随均不剥，仍归 `other` 放行）；② 剥离多层（`((c ? [] : []))`）；③ 剥离后顶层逗号表达式归 `other` 放行（`(0, {})` 不按首 token `0` 误判 number）；④ 分支递归只在括号剥离后识别三元，仍只当**所有分支均不可用**才记 `-conditional`；⑤ 括号包裹的 `null` / `undefined` 区域参数归 E67 的 `null-region-arg` / `undefined-region-arg`（其余实参位置 null/undefined 仍允许）；⑥ 既有 E66–E72 控制项（裸 `null` / 数组 / void / 三元等）reason 与行为零改动；⑦ 未整体包裹的括号、函数返回值、标签模板、逻辑表达式不判（边界）。

## 四、改动明细

`tools/e36-visual-audit.cjs`（167681 B / `6293FF3DD54E7721` → 172283 B / `849CC29DD9F369BE`，3148 行）：

- 新增内部助手（不导出）：`stripOuterParensForAudit`（`trimArgRangeForAudit` 后若以 `(` 开头，用 `maskJsForAudit` 等长屏蔽串 + `findCloseForAudit` 求配对闭括号，尾缀（屏蔽后）仅空白才剥离；可多层循环；空区间返回 null）、`hasTopLevelCommaForAudit`（区间含逗号才构造屏蔽串，`() [] {}` 外交深层扫描逗号）。
- `conditionalBranchesAllInvalidForAudit`：起始区间改走 `stripOuterParensForAudit`（整体括号三元可判、分支括号包裹经 `classifyRegionArgForm` 剥离后递归）。
- `classifyRegionArgForm`：改走 `stripOuterParensForAudit` 后再分类；剥离后 `hasTopLevelCommaForAudit` 为真 ⇒ 返回 `other`；`s` 取剥离后区间。
- `auditRegionEngineCallers`：区域参数形态分支在 `void` 后新增 `form === 'null'` ⇒ `null-region-arg`、`form === 'undefined'` ⇒ `undefined-region-arg`（E73 括号包裹 null / undefined 归 E67 同名 reason，不重复记账）；既有 reason / 判定不变。
- `auditRegionEngineCallers` JSDoc 追加 E73 段；§八 在 E72 整行后新增「括号剥离与条件表达式边界续补（E73）」整行；`usage()` 在 E72 段与 E44 段之间新增「口径（E73 括号剥离与条件表达式边界续补）」2 行 + 空行；`module.exports` 不变（导出仍 **63**）。

`tools/e36-visual-audit-selftest.cjs`（210396 B / `F947D18FDC5A3B39` → 219704 B / `4F353C9398258FB6`，2602 行）：

- 21.21 组 2 条 E72 边界断言升级为 E73 判定：`c ? (d ? [] : []) : []` 与 `(c ? [] : []), g` 的期望从放行改为 `region-arg-conditional`（**唯一既有断言改动，共 2 条**，对应本轮补齐的两条登记边界）。
- 在 21.21 组之后新增第 **21.22** 组（自包含块，**41 条**断言）：整体括号剥离（数组 / null / undefined / void / 布尔 / 对象放行 / 字符串 / 数字 / 模板 / 正则 / 双层括号 / 尾注释 / 前导注释 / 括号内尾空格 / 三元两分支合法放行 / 含合法分支放行）；括号分支递归（嵌套合法分支放行 / 前导注释 / else 分支 / null / undefined 分支 / 嵌套 null）；逗号表达式保护（`(0, {})` / `(a, [])`）；未整体包裹边界（`|| x` / `(a) + (b)`）；`getDefault()` 调用 / `null ?? {}` / 标识符 / 可选链成员；geometry 三元 / 数组 / null；imgA 三元 / imgB 数字 / imgB 三元含 string 分支；diff 区域三元 / diff 区域数组；真实源码 ok 且四调用方、导出仍 63、usage 顺序 E72 < E73 < E44、§八 E73 整行。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=811 FAIL=0**（E72 基线 770 / 0：2 条旧边界断言升级不计增减 + 21.22 组 41 条 = 811）日志 `C:\Temp\ecclaw-verify\e73\selftest.txt`（17 B / 95E251BC7CA2DC29）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动；日志 `C:\Temp\ecclaw-verify\e73\e35.txt`（8919 B / B37D1B351E1787D0））。

## 六、离线复核（已核验）

复核 `C:\Temp\ecclaw-verify\e73\verify73.cjs`（44613 B / 4CD36AE460BFDA8B，由 `mkverify73.cjs` 7514 B / 976A09096FB0D19D 从 verify72.cjs 派生）→ `verify.json`（76120 B / 29297E3E1513B817）· `verify.txt`（4744 B / E4C827AC34D2A8CE）：

**A. 引擎等价（8 例：7 合成 + 1 真实）**：8 / 8 逐字段相等（`engineEqual=true`、`engineUnequal=[]`）。

**B. 区域对象投影（4 例）**：全 `proj=true`（`regionProjectionAll=true`）。

**C. 8 对真实历史截图**：`realSameAsE72=8` —— e60 · e60i、e42 · e42i、e41 · e41i、e45 · e45i 与 E72 verify **逐项相等**。

**D. 调用点守卫检查（156 / 156、`allOk=true`）**：E66–E72 旧项 134 原样回归（其中 E72 的 `condParenBranch` / `condWholeParen` 两条边界检查按 E73 升级期待 `region-arg-conditional`，更名 `condParenBranchCaught` / `condWholeParenCaught`）+ E73 新检查 22 项全 true（`p73RegionArrCaught` / `p73RegionNullCaught` / `p73RegionUndefCaught` / `p73RegionVoidCaught` / `p73RegionBoolCaught` / `p73RegionObjOkOk` / `p73RegionStrCaught` / `p73NestOkOk` / `p73NestNullCaught` / `p73ElseParenCaught` / `p73DoubleParenCaught` / `p73TailCmtCaught` / `p73LeadCmtCaught` / `p73LogicBoundaryOk` / `p73PlusBoundaryOk` / `p73CommaOkOk` / `p73GeoParenCondCaught` / `p73GeoParenArrCaught` / `p73ImgAParenCaught` / `p73ImgBParenNumCaught` / `p73DiffRegParenCaught` / `p73DiffRegParenOkOk`）；`exportCount=63`；真实源码 `realBadCalls=[]`、`callers` 与 E72 一致。

## 七、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e73-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e73-audit`；`2026-12-27T13:54:44.617Z → 2026-12-27T14:01:17.892Z` 约 6 分 33 秒（393.3 秒），退出码 0。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何：51 张 2522x1357（参考几何）⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`；干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`；交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`；内嵌门禁：out 99 / 0（baselineMatch true） · gui 219 / 0（baselineMatch true） · ecom 1574 / 0 / WARN 3（baselineMatch true）；产物：磁盘 Markdown == `renderMarkdown(report)`（18357 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 · E73 整行（true × 8）；`e36-visual-audit.json` 143156 B / 40EEB6CB77B90E46、`e36-visual-audit.md` 29066 B / 3694961C59E76EC1、`e2e-stdout.txt` 17541 B / 53AD8382FE0A76C0、`e2e-meta.txt` 67 B / BD38380DB9AAFD73；与 E72 端到端基线（`e72-audit`）对照：顶层 `ok` / `problems`、干净态与交互态分桶（known / bar / content）逐项相等（干净 2 / 2 / 10，交互 4 / 3 / 0）。
- 含义：E73 只改静态守卫（括号剥离 / 分支递归 / 逗号保护 / 括号包裹 null·undefined reason 归属），真实界面态输出与 E72 基线逐项一致（51 张 2522x1357）；零回归另由 §六 A / B / C 组覆盖。跑后查 node 进程仅见 2026-12-25 起始的既有进程，未见本轮残留。

## 八、边界与诚实清单

- 本轮只改**静态守卫**：判定、开关、分桶、`ok`、既有输出字段、`REGION_ENGINE_ARG_FORMS` / `REGION_ENGINE_ARG_CHECKS` 取值、导出数 63 均不变；`auditRegionEngineCallers` 不参与运行期判定。
- 新增判定口径：① 整体括号剥离（可多层；仅当配对闭括号之后到区间末尾仅空白 / 注释；未整体包裹不剥）；② 剥离后顶层逗号表达式归 `other` 放行；③ 条件（三元）括号包裹分支递归判定（所有分支均不可用才记 `-conditional`）；④ 剥离后字面量形态按既有禁用表判定；⑤ 括号包裹的 `null` / `undefined` 区域参数归 E67 同名 reason（`null-region-arg` / `undefined-region-arg`），`(void 0)` 归 `region-arg-void`（既有 reason 名，零新增 reason）。
- 仍不判的边界：函数返回值、标签模板、逻辑表达式（`a || []`）、逗号表达式整体语义（归 `other` 放行）、未整体包裹的括号（`(a) + (b)` / `(c ? [] : []) || x`）；分支形态仍只看字面量前缀（标识符 / 成员 / 调用 / 对象变量不判）；三元扫描器跳过注释 / 字符串 / 模板（含 `${…}` 嵌套）/ 正则、`?.` 与 `??` 不算三元、`()` `[]` `{}` 内 `? :` 不计、嵌套三元按深度配对冒号；区域参数分支的 `null` / `undefined` / `void` 视作不可用，其余实参分支的 `null` / `undefined` / `void` 仍允许；imgA / imgB 的 `string` 仍不列禁（E68 21.17 `commaInStr` 既有断言固定）。
- 行为变化点：真实源码若向引擎传「整体括号包裹的字面量 / 括号包裹三元的全禁用分支」，现在会记 badCalls（实测真实源码 0 新增问题、`ok=true` 且 `realBadCalls=[]`）；两条 E72 边界断言按新口径升级。
- 矩形内 2431 px 盲区照旧；`page-packages-probe.png` 整页白名单照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E73 未提交改动 + 33 份未跟踪报告（ec-41…ec-73）；HEAD `c6440b2`；② 零回归由 verify73（8 例等价 + 4 投影 + 8 对真实截图同 E72 + 156/156 检查）与 21.22 组覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e73\` 与 `C:\Temp\ecclaw-verify\e73-audit\`；⑦ 未引入解析器（沿用 E72 真 AST 化评估结论）。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（172283 B / `849CC29DD9F369BE`）· `tools/e36-visual-audit-selftest.cjs`（219704 B / `4F353C9398258FB6`）· `tools/e35-data-selftest.cjs`（未动）
- 探针：`C:\Temp\ecclaw-verify\e73\probe73-pre.cjs`（5745 B / AEC2F9757C0D72E6）· `probe-pre.txt`（2760 B / 4D5FF1AB95DCE9B3）· `probe.txt`（3752 B / 4F2D03D32C1BEBA9）· 改前备份 `bak/e36-visual-audit.cjs`（167681 B / `6293FF3DD54E7721`）· `bak/e36-visual-audit-selftest.cjs`（210396 B / `F947D18FDC5A3B39`）
- 离线复核：`C:\Temp\ecclaw-verify\e73\verify73.cjs`（44613 B / 4CD36AE460BFDA8B）· `verify.json`（76120 B / 29297E3E1513B817）· `verify.txt`（4744 B / E4C827AC34D2A8CE）· 自测日志 `selftest.txt`（17 B / 95E251BC7CA2DC29）· `e35.txt`（8919 B / B37D1B351E1787D0）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §三十四 · `docs/relay/c46-gate-baseline.md` §九十五 · `task.md` 第二百九十四阶段 · `README.md` §5.286 · `handoff-ecclaw-ecommerce-e73-2026-12-27.md`（仓库根，gitignored）

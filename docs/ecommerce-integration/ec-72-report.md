# E72 报告：真 AST 化评估结论 + 零依赖条件（三元）表达式实参形态校验

- 日期：2026-12-27 · 批次：E72 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e71-2026-12-27.md` §六 候选 6「真 AST 化评估（设计题）」· `docs/ecommerce-integration/ec-71-report.md`
- 工具：`tools/e36-visual-audit.cjs` 167681 B / `6293FF3DD54E7721`（3091 行）· `tools/e36-visual-audit-selftest.cjs` 210396 B / `F947D18FDC5A3B39`（2512 行）

## 一、背景与目标

E71 交接卡 §六 候选 6 是「真 AST 化评估（设计题）」：`auditRegionEngineCallers` 至今靠零依赖文本扫描，E71 报告 §八 明确列了「条件表达式 / 函数返回值 / 标签模板不判」等边界。本轮先做评估、再按评估结论落地。

**评估结论：不引入 vendored 解析器，保持零新增 npm 依赖红线。** 依据：① 仓库 `package.json` 无 parser 直接依赖（`typescript` 5.9.3 / `vite` 8.3.5 属既有 dev/transitive）；虽然 `node_modules/.pnpm/acorn@8.18.0`（dist/acorn.js 245232 B、acorn.mjs 233301 B、MIT，13 文件 558.2 KB）与 `@babel/parser@7.29.12` / `@babel/parser@8.0.6` 在 pnpm 存储里可达，但把第三方解析器加为依赖或拷贝源码入仓都违背零新增依赖；Node 本身不内置 JS parser。② 即便上了真 AST，E71 遗留的三大边界**仍不能静态判定**：函数返回值、标签模板、运行期值本质是运行期语义，AST 只能给出「是 CallExpression / TaggedTemplateExpression」，不能替代值分类。③ 真正可零依赖补齐的是**条件（三元）表达式**：`c ? a : b` 的静态形态完全可由文本扫描判定分支形态。

E72 落地：`classifyRegionArgForm` 增识别顶层条件（三元）表达式 ⇒ `conditional`；`auditRegionEngineCallers` 仅当所有分支均不可用才记 `badCalls` reason `region-arg-conditional` / `arg-<N>-conditional`（混入任一合法分支放行）；顺带加固关键字字面量前缀（`null ?? x` / `true && x` / `false || x` 不再误判为字面量形态，归 `identifier`）。仍零新增 npm 依赖、导出数仍 63。

## 二、改码前现状

改码前探针 `C:\Temp\ecclaw-verify\e72\probe72-pre.cjs`（4452 B / D2E2D746D7E03095）对备份旧版（`bak/e36-visual-audit.cjs` 158102 B / `9F95FA5B428FB169` / 2912 行，`exportCount=63`）与改后工具跑同一组 33 例（`probe-pre.txt` 2482 B / 692BAA5B5662174F · `probe.txt` 2711 B / 3647AF4F1E70EB3B）：

| 用例 | 说明 | 改前 ok / badCalls | 改后 ok / badCalls |
|---|---|---|---|
| A1 | resolve region c ? [] : [] | true / `(none)` | false / `region-arg-conditional` |
| A2 | resolve region c ? {} : {} | true / `(none)` | true / `(none)` |
| A3 | resolve region c ? [] : 3 | true / `(none)` | false / `region-arg-conditional` |
| A4 | resolve region c ? [] : {} | true / `(none)` | true / `(none)` |
| A5 | resolve region c ? [] : null | true / `(none)` | false / `region-arg-conditional` |
| A6 | resolve region c ? void 0 : [] | true / `(none)` | false / `region-arg-conditional` |
| A7 | nested ternary | true / `(none)` | false / `region-arg-conditional` |
| A8 | multiline ternary | true / `(none)` | false / `region-arg-conditional` |
| A9 | leading comment ternary | true / `(none)` | false / `region-arg-conditional` |
| A10 | string branch with ? : | true / `(none)` | false / `region-arg-conditional` |
| A11 | template branch with ? : | true / `(none)` | false / `region-arg-conditional` |
| A12 | paren-wrapped branch | true / `(none)` | true / `(none)` |
| A13 | whole-paren ternary | true / `(none)` | true / `(none)` |
| A14 | diff region c ? {} : {} | true / `(none)` | false / `region-arg-conditional` |
| A15 | diff region c ? [] : [] | true / `(none)` | true / `(none)` |
| A16 | geometry c ? a : b strings | true / `(none)` | false / `arg-2-conditional` |
| A17 | geometry c ? null : 0 | true / `(none)` | true / `(none)` |
| A18 | geometry c ? getG() : {} | true / `(none)` | true / `(none)` |
| A19 | imgA c ? [] : [] | true / `(none)` | false / `arg-1-conditional` |
| A20 | imgB c ? 1 : 2 | true / `(none)` | false / `arg-2-conditional` |
| A21 | imgB c ? x : {} | true / `(none)` | true / `(none)` |
| A22 | imgB c ? null : a | true / `(none)` | true / `(none)` |
| A23 | true ? {} : {} | false / `region-arg-boolean` | true / `(none)` |
| A24 | null ?? {} | true / `(none)` | true / `(none)` |
| A25 | true && {} | false / `region-arg-boolean` | true / `(none)` |
| A26 | false || {} | false / `region-arg-boolean` | true / `(none)` |
| A27 | bare null region | false / `null-region-arg` | false / `null-region-arg` |
| A28 | bare array region | false / `region-arg-array` | false / `region-arg-array` |
| A29 | optional chain a?.region | true / `(none)` | true / `(none)` |
| A30 | call getDefault() | true / `(none)` | true / `(none)` |
| A31 | tagged template | true / `(none)` | true / `(none)` |
| A32 | comma expr (0, {}) | true / `(none)` | true / `(none)` |
| A33 | logic expr a || [] | true / `(none)` | true / `(none)` |

改前实测：三元表达式全部静默放行（A1–A22 改前 `ok=true` / `badCalls=[]`，0 检出）；反向误报坐实 A23 `true ? {} : {}`、A25 `true && {}`、A26 `false || {}` 三例被误判 `region-arg-boolean`。改后：A1/A3/A5/A6/A7/A8/A9/A10/A11/A14 ⇒ `region-arg-conditional`；A16 ⇒ `arg-2-conditional`；A19 ⇒ `arg-1-conditional`；A20 ⇒ `arg-2-conditional`（A21 `c ? 'x' : {}` 因 string 不列禁仍放行 ok=true）；A23/A25/A26 误报消失；A2/A4/A12/A13/A15/A17/A18/A22/A24/A27–A33 为应放行/回归对照。实际有行为差异的用例：A1 · A3 · A5 · A6 · A7 · A8 · A9 · A10 · A11 · A14 · A16 · A19 · A20 · A23 · A25 · A26。

## 三、方案对比与裁决

| 方案 | 做法 | 结论 |
|---|---|---|
| A 引入 acorn（vendor 到仓库或加依赖） | 真 AST 解析调用表达式 | 不采纳：零新增 npm 依赖红线；acorn 在 pnpm 存储属 transitive，不保证跨机可得；且 AST 对函数返回值 / 标签模板 / 运行期值仍不可判定 |
| B 引入 @babel/parser | 同上 | 不采纳：同上，体积更大 |
| C 不评估、维持现状 | 登记为长期边界 | 不采纳：评估题必须落结论，且条件表达式是可零依赖补齐的真实缺口 |
| **D 不引入解析器 + 零依赖条件（三元）形态校验（本轮落地）** | 自写扫描器识别顶层三元（跳过注释 / 字符串 / 模板 / 正则；`()` `[]` `{}` 内不计；`?.` / `??` 不算三元；嵌套三元深度配对冒号），仅当所有分支不可用才记 badCalls；关键字字面量后跟操作符归 identifier | **采纳**：补齐真实缺口；零新增依赖；零运行期改动；导出仍 63；误报修复坐实；边界明确写入文档 |

**范围裁决**：① 区域参数分支不可用集合 = 禁列字面量 + `null` / `undefined` / `void`（与 E68/E70 一致）；其余实参（geometry / refGeometry / imgA / imgB）分支不可用集合 = 该位置禁列字面量（`null` / `undefined` / `void` 仍允许，与 E70/E71 一致；`string` 在 imgA/imgB 仍不列禁以保 E68 21.17 `commaInStr` 断言）。② 混入任一合法分支即放行（三元静态上可能走合法分支，不判违规）。③ 括号包裹的分支（`c ? (d ? [] : []) : []`）与整体括号（`(c ? [] : [])`）不递归（已知边界）。④ 函数返回值 / 标签模板 / 逻辑表达式 / 逗号表达式不判（边界）。⑤ 既有控制项（裸 `null` / 数组 / void 等）reason 与行为零改动。

## 四、改动明细

`tools/e36-visual-audit.cjs`（158102 B / `9F95FA5B428FB169` → 167681 B / `6293FF3DD54E7721`，3091 行）：

- 新增内部助手（不导出）：`trimArgRangeForAudit`（去首尾空白与前导注释）、`stripLeadingWsCommentsForAudit`（关键字字面量后判剩余成分）、`findTopLevelTernaryForAudit`（顶层三元扫描器：跳过注释 / 字符串 / 模板含 `${…}` 嵌套 / 正则；`() [] {}` 内不计；`?.` 与 `??` 不算三元；嵌套三元按深度配对冒号）、`conditionalBranchesAllInvalidForAudit`（递归判所有分支是否均不可用）。
- `classifyRegionArgForm`：前导注释与首尾空白剔除改走 `trimArgRangeForAudit`；先判顶层三元 ⇒ `conditional`；关键字字面量（null / undefined / true / false）后若还有操作符（如 `null ?? x` / `true && x`）归 `identifier` 不再误报；`?.` 才算 member（裸 `?` 不再当 member）；`void` 语义不变。
- `auditRegionEngineCallers`：区域参数分类为 `conditional` 时走 `conditionalBranchesAllInvalidForAudit(..., true)`，全部不可用记 `region-arg-conditional`；argChecks 分类为 `conditional` 时走 `conditionalBranchesAllInvalidForAudit(..., false)`，全部不可用记 `arg-<N>-conditional`；其余 reason 与既有逻辑不变。
- `auditRegionEngineCallers` JSDoc 追加 E72 段；§八 在 E71 整行之后新增「条件表达式实参形态校验（E72）」整行；`usage()` 在 E71 口径段与 E44 段之间新增「口径（E72 条件表达式实参形态校验）」2 行 + 空行；`module.exports` 不变（导出仍 **63**）。

`tools/e36-visual-audit-selftest.cjs`（201984 B / `DF6370911F2BB4F3` → 210396 B / `F947D18FDC5A3B39`，2512 行）：

- 在 21.20 组之后新增第 **21.21** 组（自包含块，**35 条**断言）：区域参数三元两禁用分支 / 合法两分支 / 混合禁用 / 混合含合法 / 含 null / 含 void / 嵌套无括号 / 多行 / 前导注释 / 字符串含 `? :` / 模板插值含 `? :`；括号包裹分支与整体括号边界放行；geometry 三元禁列 / 含 null 放行 / 混合放行；imgA 三元禁列；imgB 三元禁列（array+object）/ string 分支放行；imgB 含允许值放行；`null ?? {}` / `true && {}` / `false || {}` 不再误报；裸 null / 裸数组回归；可选链 `a?.region`；函数调用 / 标签模板 / 逗号表达式 / 逻辑表达式边界；真实源码 ok 且调用方四个已登记函数；导出仍 63；usage 顺序 E71 < E72 < E44；§八 E72 整行含 `region-arg-conditional`。
- 既有断言零改动（E57–E71 全部断言串保持）。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=770 FAIL=0**（E71 基线 735 / 0，+35 = 21.21 组）日志 `C:\Temp\ecclaw-verify\e72\selftest.txt`（19 B / C8D5FED955F27206）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动；日志 `C:\Temp\ecclaw-verify\e72\e35.txt`（9023 B / BF748BF494C0176D））。

## 六、离线复核（已核验）

复核 `C:\Temp\ecclaw-verify\e72\verify72.cjs`（40194 B / 9CA9717EB646F739，由 `mkverify72.cjs` 9258 B / 166B29C9E85863E2 从 verify71.cjs 派生）→ `verify.json`（64360 B / DDAF38DFC7F10F53）· `verify.txt`（4166 B / EC1DBC4F17E7E60F）：

**A. 引擎等价（8 例：7 合成 + 1 真实）**：8 / 8 逐字段相等（`engineEqual=true`、`engineUnequal=[]`）。

**B. 区域对象投影（4 例）**：全 `proj=true`（`regionProjectionAll=true`）。

**C. 8 对真实历史截图**：`realSameAsE71=8` —— e60 · e60i、e42 · e42i、e41 · e41i、e45 · e45i 与 E71 verify **逐项相等**。

**D. 调用点守卫检查（134 / 134、`allOk=true`）**：E66–E71 旧项（102）原样回归 + E72 新检查 32 项全 true（`condRegionBadCaught` / `condRegionOkOk` / `condRegionMixOkOk` / `condRegionErrCaught` / `condRegionNullCaught` / `condRegionVoidCaught` / `condNestedCaught` / `condMultiCaught` / `condCommentCaught` / `condStrBranchCaught` / `condTplBranchCaught` / `condParenBranchOk` / `condWholeParenOk` / `condGeoStrCaught` / `condGeoNullOk` / `condGeoMixOk` / `condImgACaught` / `condImgBCaught` / `condImgBBadCaught` / `condImgBStrAllowOk` / `condImgBAllowOk` / `condDiffRegionBadCaught` / `condDiffRegionOkOk` / `kwNullishOkOk` / `kwTrueAndOkOk` / `kwFalseOrOkOk` / `condTrueTernaryOkOk` / `condOptionalChainOkOk` / `condCallOkOk` / `condTagTplOkOk` / `condCommaOkOk` / `condLogicOkOk`）；`exportCount=63`；真实源码 `realBadCalls=[]`、`callers` 与 E71 一致。

## 七、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e72-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e72-audit`；`2026-12-27T12:47:00.729Z → 2026-12-27T12:52:37.943Z` 约 5 分 37 秒（337.2 秒），退出码 0。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何：51 张 2522x1357（参考几何）⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`；干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`；交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`；内嵌门禁：out 99 / 0（baselineMatch true） · gui 219 / 0（baselineMatch true） · ecom 1574 / 0 / WARN 3（baselineMatch true）；产物：磁盘 Markdown == `renderMarkdown(report)`（17898 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 整行（true / true / true / true / true / true / true）；`e36-visual-audit.json` 143157 B / DFEC0DD5937634B3、`e36-visual-audit.md` 28199 B / FE8B673CC0DB0C37、`e2e-stdout.txt` 18303 B / 04C38EF06AD81DA7、`e2e-meta.txt` 68 B / C2FD56417F64F1D7。
- 含义：E72 只改静态守卫（新增条件表达式形态判定 + 关键字前缀加固），真实界面态输出与 E71 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0，51 张 2522x1357）；零回归另由 §六 A / B / C 组覆盖。

## 八、边界与诚实清单

- 本轮只改**静态守卫**：判定、开关、分桶、`ok`、既有输出字段、E66–E71 全部 reason 与既有 Markdown 文案、`REGION_ENGINE_CALL_SHAPES` / `REGION_ENGINE_ARG_FORMS` 取值、导出数 63 均不变；`auditRegionEngineCallers` 不参与运行期判定。
- 仍是**零依赖文本启发式**（非 AST，评估结论已写明理由）：① 括号包裹的分支不递归（`c ? (d ? [] : []) : []` 放行），整体括号三元不计顶层三元（`(c ? [] : [])` 放行）；② 函数返回值、标签模板、逻辑表达式（`a || []`）、逗号表达式不判；③ 分支形态由 `classifyRegionArgForm` 自身判定，仍只看字面量前缀（标识符 / 成员 / 调用 / 对象变量不判）；④ 三元扫描器跳过注释 / 字符串 / 模板（含 `${…}` 嵌套）/ 正则，`?.` 与 `??` 不算三元，`()` `[]` `{}` 内 `? :` 不计，嵌套三元按深度配对冒号；⑤ 区域参数分支的 `null` / `undefined` / `void` 视作不可用；其余实参分支的 `null` / `undefined` / `void` 仍允许（与 E70/E71 一致）；imgA / imgB 的 `string` 仍不列禁（E68 21.17 `commaInStr` 既有断言固定）。
- 行为变化点：真实源码若向引擎传「所有分支均不可用」的三元表达式，现在会记 badCalls（实测真实源码 0 新增问题、`ok=true` 且 `realBadCalls=[]`）；`true ? {} : {}` / `true && {}` / `false || {}` 不再误报 `region-arg-boolean`。
- 矩形内 2431 px 盲区照旧；`page-packages-probe.png` 整页白名单照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E72 未提交改动 + 32 份未跟踪报告（ec-41…ec-72），本轮再新增 `ec-72-report.md`；HEAD `c6440b2`；② 零回归由 verify72（8 例等价 + 4 投影 + 8 对真实截图同 E71 + 134/134 检查）与 21.21 组、端到端分桶同基线覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e72\` 与 `C:\Temp\ecclaw-verify\e72-audit\`；⑦ 真 AST 化评估为设计题结论（未引入解析器），不是「实现 AST」。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（167681 B / `6293FF3DD54E7721`）· `tools/e36-visual-audit-selftest.cjs`（210396 B / `F947D18FDC5A3B39`）· `tools/e35-data-selftest.cjs`（未动）
- 探针：`C:\Temp\ecclaw-verify\e72\probe72-pre.cjs`（4452 B / D2E2D746D7E03095）· `probe-pre.txt`（2482 B / 692BAA5B5662174F）· `probe.txt`（2711 B / 3647AF4F1E70EB3B）· 改前备份 `bak/e36-visual-audit.cjs`（158102 B / `9F95FA5B428FB169`）· `bak/e36-visual-audit-selftest.cjs`（201984 B / `DF6370911F2BB4F3`）
- 离线复核：`C:\Temp\ecclaw-verify\e72\verify72.cjs`（40194 B / 9CA9717EB646F739）· `verify.json`（64360 B / DDAF38DFC7F10F53）· `verify.txt`（4166 B / EC1DBC4F17E7E60F）· 自测日志 `selftest.txt`（19 B / C8D5FED955F27206）· `e35.txt`（9023 B / BF748BF494C0176D）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §三十三 · `docs/relay/c46-gate-baseline.md` §九十四 · `task.md` 第二百九十三阶段 · `README.md` §5.285 · `handoff-ecclaw-ecommerce-e72-2026-12-27.md`（仓库根，gitignored）
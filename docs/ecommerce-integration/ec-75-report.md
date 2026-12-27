# E75 报告：短路逻辑表达式确定侧归约（|| / && / ?? 仅左值可静态确定时归约到真实结果）

- 日期：2026-12-27 · 批次：E75 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e74-2026-12-27.md` §六 候选 6「静态守卫其余边界（设计题，零依赖）：把 `stripOuterParensForAudit` 扩展到未整体包裹的 `||` 尾随（需先改语义定义）」· `docs/ecommerce-integration/ec-74-report.md`
- 工具：`tools/e36-visual-audit.cjs` 187554 B / `17A7ECE218EEF2C5`（3428 行）· `tools/e36-visual-audit-selftest.cjs` 239196 B / `3EDFF3D19BED7D38`（2765 行）

## 一、背景与目标

E74 交接卡 §六 候选 6 是「静态守卫其余边界（设计题，零依赖）」，列了两条子方向：① 把 `stripOuterParensForAudit` 扩展到「未整体包裹的 `||` 尾随」（需先改语义定义）；② 对末项为调用 / 成员链的已知禁用形态做白名单式校验（会引入误报风险，需先定口径）。本轮做设计题评估并落地：

- **评估结论**：② 不采纳——按方法名猜返回形态（如 `[].slice()` / `'x'.split(',')`）是白名单启发式，误报风险高，且与 E72「文本启发式非 AST」结论冲突；① 的核心是先改语义定义——E74 曾以「`a || b` 结果取决于左操作数真值性」否决「末项浅判定」（取右侧形态）。本轮把语义定义为**确定侧归约**：仅当短路运算的结果可静态确定时归约到真实结果操作数（左操作数为纯字面量 / 数组对象正则 / 全分支同类三元 / `void`）；左操作数真值 / 空值未知时一律不归约，交回既有分类放行（`a || []` / `geometry || 默认值` 仍放行，不误报）。
- **落地**：新增内部助手（不导出）：`findTopLevelLogicalOpsForAudit`（顶层 `||` / `&&` / `??` 扫描，跳过注释 / 字符串 / 模板 / 正则）、`resolveShortCircuitRangeForAudit`（短路链确定侧归约）、`operandValueCategoryForAudit`（操作数静态值类别）；`resolveArgOperandRangeForAudit` 在逗号归约之后、三元判定之前接入短路逻辑归约，归约结果再剥整体括号并继续循环。
- 行为变化样例：`(null || [])` ⇒ `region-arg-array`；`(false || [])` ⇒ `region-arg-array`；`(0 || [])` ⇒ 归约到 `[]` ⇒ `region-arg-array`（E74 前误按首 token 记 number）；`(true || [])` ⇒ `region-arg-boolean`；`(true && [])` ⇒ `region-arg-array`；`(false && [])` ⇒ `region-arg-boolean`；`(null && [])` ⇒ `null-region-arg`；`(0 ?? [])` ⇒ `region-arg-number`；`(false ?? [])` ⇒ `region-arg-boolean`；`(c ? [] : []) || x` ⇒ `region-arg-conditional`（E73 边界升级）；`(0 || {})` ⇒ 归约到 `{}` ⇒ 放行；`(0 || 5 || [])` ⇒ `5` 恒真 ⇒ `region-arg-number`；`(true && [] || {})` ⇒ `[]` ⇒ `region-arg-array`；`(null || false || [])` ⇒ `[]` ⇒ `region-arg-array`；`(void 0 || [])` ⇒ `[]` ⇒ `region-arg-array`。
- 不变项：判定 / 开关 / 分桶 / `ok` / 既有输出字段 / `REGION_ENGINE_ARG_FORMS` 与 `REGION_ENGINE_ARG_CHECKS` 取值 / 导出数 63 / E66–E74 既有 reason 与文案（无新 reason 名）。

## 二、改码前现状

改码前探针 `C:\Temp\ecclaw-verify\e75\probe75-pre.cjs`（7388 B / `7BAD88831657517A`）对备份旧版（`bak/e36-visual-audit.cjs` 175446 B / `E6B0ABA606375C3E` / `exportCount=63`）与改后工具跑同一组 60 例（`probe-pre.txt` 4312 B / `A6324540264DE687` · `probe.txt` 5089 B / `7916ACA1C8BACFE0`）：

| 用例 | 说明 | 改前 ok / badCalls | 改后 ok / badCalls |
|---|---|---|---|
| C1 | `(null \|\| [])` | true / `(none)` | false / `region-arg-array` |
| C2 | `(undefined \|\| [])` | true / `(none)` | false / `region-arg-array` |
| C3 | `(false \|\| [])` | true / `(none)` | false / `region-arg-array` |
| C4 | `(0 \|\| [])` | false / `region-arg-number` | false / `region-arg-array` |
| C5 | `('' \|\| [])` | false / `region-arg-string` | false / `region-arg-array` |
| C6 | `(`` \|\| [])` | false / `region-arg-template` | false / `region-arg-array` |
| C13 | `(true \|\| [])` | true / `(none)` | false / `region-arg-boolean` |
| C14 | `(true && [])` | true / `(none)` | false / `region-arg-array` |
| C16 | `(false && [])` | true / `(none)` | false / `region-arg-boolean` |
| C17 | `(null && [])` | true / `(none)` | false / `null-region-arg` |
| C18 | `(undefined && [])` | true / `(none)` | false / `undefined-region-arg` |
| C21 | `(null ?? [])` | true / `(none)` | false / `region-arg-array` |
| C22 | `(undefined ?? [])` | true / `(none)` | false / `region-arg-array` |
| C24 | `(false ?? [])` | true / `(none)` | false / `region-arg-boolean` |
| C27 | `(c ? [] : []) \|\| x` | true / `(none)` | false / `region-arg-conditional` |
| C30 | `(null \|\| false \|\| [])` | true / `(none)` | false / `region-arg-array` |
| C32 | `(true && [] \|\| {})` | true / `(none)` | false / `region-arg-array` |
| C34 | `(null \|\| true && [])` | true / `(none)` | false / `region-arg-array` |
| C35 | `(null ?? undefined ?? [])` | true / `(none)` | false / `region-arg-array` |
| C36 | `(void 0 \|\| [])` | false / `region-arg-void` | false / `region-arg-array` |
| C39 | geometry `(null \|\| [])` | true / `(none)` | false / `arg-2-array` |
| C40 | geometry `(undefined ?? 'g')` | true / `(none)` | false / `arg-2-string` |
| C41 | diff 区域 `(false \|\| {})` | true / `(none)` | false / `region-arg-object` |
| C42 | imgA `(null \|\| [])` | true / `(none)` | false / `arg-1-array` |
| C43 | imgB `(true && 3)` | true / `(none)` | false / `arg-2-number` |
| C44 | 三元分支 `c ? (null \|\| []) : []` | true / `(none)` | false / `region-arg-conditional` |
| C46 | `(a, null \|\| [])` | true / `(none)` | false / `region-arg-array` |
| C52 | diff 区域 `(true && {})` | true / `(none)` | false / `region-arg-object` |
| C53 | `(0 \|\| {})` | false / `region-arg-number` | true / `(none)` |
| C56 | `(null \|\| undefined)` | true / `(none)` | false / `undefined-region-arg` |
| C57 | `(false && undefined)` | true / `(none)` | false / `region-arg-boolean` |
| C58 | `(true && null)` | true / `(none)` | false / `null-region-arg` |

实际有行为差异的用例 32 条：C1–C6 · C13 · C14 · C16–C18 · C21 · C22 · C24 · C27 · C30 · C32 · C34–C36 · C39–C44 · C46 · C52 · C53 · C56–C58；放行 / 边界 / 回归 28 条零变化：C7–C12 · C15 · C19 · C20 · C23 · C25 · C26 · C28 · C29 · C31 · C33 · C37 · C38 · C45 · C47–C51 · C54 · C55 · C59 · C60。

## 三、方案对比与裁决

| 方案 | 做法 | 结论 |
|---|---|---|
| A 逻辑表达式「末项浅判定」 | 取 `\|\|` / `&&` 右侧操作数分类 | 不采纳（沿用 E74）：`a \|\| b` 结果是 a（真时）或 b，静态判任一侧都会误报 |
| B 只把 `stripOuterParensForAudit` 扩展到 `\|\|` 尾随 | 仅在括号组后跟 `\|\|` 时剥括号 | 不采纳：治标不治本——`&&` / `??`、字面量左值（`null \|\| []`）与语义定义仍缺 |
| **C 短路逻辑表达式确定侧归约 + 显式语义定义（本轮落地）** | `findTopLevelLogicalOpsForAudit` + `resolveShortCircuitRangeForAudit` + `operandValueCategoryForAudit`，接入 `resolveArgOperandRangeForAudit` | **采纳**：语义正确（ECMAScript 短路语义）；仅左值可静态确定时归约，未知一律放行；零新增依赖；零运行期改动；导出仍 63；边界写入文档 |

**范围裁决**：① 只归约**顶层**短路运算符 `||` / `&&` / `??`（`() [] {}` 之外；跳过注释 / 字符串 / 模板含 `${…}` 嵌套 / 正则字面量）；`||=` / `&&=` / `??=` 与 `?.` 不算；② 语义：`a || b`（a 真 ⇒ a，a 假 ⇒ b）· `a && b`（a 假 ⇒ a，a 真 ⇒ b）· `a ?? b`（a 空 ⇒ b，否则 a）；③ 类别只认纯字面量（`true` / `false` / `null` / `undefined` / 数字含 0n 与进制 / 空与非空字符串 / 无插值模板 / 数组字面量 / 对象字面量 / 正则 / `void`）与**全分支同类**的顶层三元；标识符 / 调用 / 成员 / 含插值模板 / 二元表达式 / 混合真值三元一律 `unknown`（不归约）；④ `&&` 优先级高于 `||` / `??`（先按最低优先级分组再链式求值）；同层混用 `||` 与 `??`（无括号属语法错误）不判；⑤ 顶层三元优先级低于短路逻辑（`a || b ? c : d` ⇒ `(a || b) ? c : d`），有三元时不做逻辑归约（常量条件三元 `true ? [] : []` 仍不折叠）；⑥ 归约结果再剥整体括号（E73）并循环回既有逗号归约 / 三元判定；⑦ 既有 E66–E74 控制项仅 1 条边界按新口径升级（`p73LogicBoundary` / `rLogicP73`）。

## 四、改动明细

`tools/e36-visual-audit.cjs`（175446 B / `E6B0ABA606375C3E` → 187554 B / `17A7ECE218EEF2C5`，3428 行）：

- 新增内部助手（不导出）：
  - `findTopLevelLogicalOpsForAudit`：扫描区间内顶层（`() [] {}` 之外、跳过注释 / 字符串 / 模板（含 `${…}` 嵌套）/ 正则）的 `||` / `&&` / `??`，返回 `{ op, at }` 列表；`||=` / `&&=` / `??=` 与 `?.` 不算。
  - `resolveShortCircuitRangeForAudit`：按最低优先级运算符分组（有 `||` / `??` 用它们，否则用 `&&`；同层混用 `||` 与 `??` 返回 null），逐个操作数判类别并按短路语义求值，返回真实结果操作数区间；任一步 `unknown` 返回 null（不归约）。
  - `operandValueCategoryForAudit`：判定操作数类别 —— `truthy`（恒真）/ `falsy`（恒假且非空值：`false` / `0` / `''` / `0n`）/ `nullish`（`null` / `undefined` / `void`）/ `unknown`；只认纯字面量、纯数组对象正则、`void`（无顶层二元运算符）与全分支同类顶层三元。
- `resolveArgOperandRangeForAudit`：逗号归约分支保持；逗号归约后若存在顶层三元则停止（避免按 `||` 错拆三元）；否则做短路逻辑归约，结果再经 `stripOuterParensForAudit` 剥整体括号后继续循环。
- JSDoc 追加 E75（`resolveArgOperandRangeForAudit` / `conditionalBranchesAllInvalidForAudit` / `classifyRegionArgForm` / `auditRegionEngineCallers`）；§八 在 E74 整行后新增「短路逻辑表达式确定侧归约（E75）」整行；`usage()` 在 E74 段与 E44 段之间新增「口径（E75 短路逻辑表达式确定侧归约）」2 行 + 空行；`module.exports` 不变（导出仍 **63**）。
- 既有 reason / 判定行为不变（除确定侧归约带来的新检出与 `(0 || {})` 这类真结果修正，真实源码 `realBadCalls=[]`）。

`tools/e36-visual-audit-selftest.cjs`（228005 B / `F114CCF311B24D33` → 239196 B / `3EDFF3D19BED7D38`，2765 行）：

- 21.22（E73）组 1 条既有边界断言升级（**唯一既有期望改动**）：`rLogicP73`（`(c ? [] : []) || x`）期望由放行升级为 `region-arg-conditional`，文案标「e75 升级（原 e73 边界）」。
- 在 21.23（E74）组之后新增第 **21.24** 组（自包含块，**64 条**断言）：`||` 左值 null / undefined / false / 0 / 空字符串 / 空模板 ⇒ 取右侧数组；`||` 左值真数字 1 / 真字符串 / 非空模板 / 正则 / 数组字面量 / true；`||` 左值对象字面量放行；`&&` 左值 true 取右侧数组 / 对象放行、false / null / undefined / 0 取左值、左值未知放行；`??` 左值 null / undefined 取右侧数组、0 / false / 空字符串取左值、左值未知放行；括号三元全分支恒真 + `||` 尾随 ⇒ conditional；混合三元恒真放行；三元分支真值不确定放行（边界）；`||` 链、`??` 链、优先级 `true && [] || {}` / `false && [] || {}` / `null || true && []`；`void 0 || []`；逗号末项 `null || []`；字符串 / 模板 / 正则内 `||` 不切分；geometry / diff 区域 / imgA / imgB 各位置；三元分支内 `(null || [])`；回归 `(a || [])` / `(a, b || [])` / `(null ?? {})` / 常量条件三元不折叠 / `(0 || {})` 放行；真实源码 ok 且四调用方；导出仍 63；usage 顺序 E74 < E75 < E44；§八 E75 整行。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=913 FAIL=0**（E74 基线 849 / 0：21.22 组 1 条期望升级不计增减 + 新增 21.24 组 64 条 = 913）日志 `C:\Temp\ecclaw-verify\e75\selftest.txt`（19 B / `1F07B9A7C1C87C23`）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动；日志 `C:\Temp\ecclaw-verify\e75\e35.txt`（9023 B / `BF748BF494C0176D`））。

## 六、离线复核（已核验）

复核 `C:\Temp\ecclaw-verify\e75\verify75.cjs`（56535 B / `F84827228B159791`，由 `mkverify75.cjs` 9694 B / `6D2FD6BDEF457BE2` 从 verify74.cjs 派生）→ `verify.json`（108944 B / `3091FB8B70E73AA2`）· `verify.txt`（6307 B / `E162020F642464A7`）：

**A. 引擎等价（8 例：7 合成 + 1 真实）**：8 / 8 逐字段相等（`engineEqual=true`、`engineUnequal=[]`）。

**B. 区域对象投影（4 例）**：全 `proj=true`（`regionProjectionAll=true`）。

**C. 8 对真实历史截图**：`realSameAsE74=8` —— e60 · e60i、e42 · e42i、e41 · e41i、e45 · e45i 与 E74 verify **逐项相等**。

**D. 调用点守卫检查（219 / 219、`allOk=true`）**：E66–E74 旧项 184 原样回归（其中 E73 的 `p73LogicBoundaryOk`（`(c ? [] : []) || x`）按 E75 升级期待 `region-arg-conditional`，更名 `p73LogicCaught`）+ E75 新检查 35 项全 true（`c75OrNullCaught` / `c75OrUndefCaught` / `c75OrFalseCaught` / `c75OrZeroCaught` / `c75OrEmptyStrCaught` / `c75OrEmptyTplCaught` / `c75OrOneCaught` / `c75OrTrueCaught` / `c75AndTrueArrCaught` / `c75AndTrueObjOkOk` / `c75AndFalseCaught` / `c75AndNullCaught` / `c75AndZeroCaught` / `c75NullishNullCaught` / `c75NullishUndefCaught` / `c75NullishZeroCaught` / `c75NullishFalseCaught` / `c75OrParenCondCaught` / `c75OrParenCondMixOkOk` / `c75OrParenCondUnknownOkOk` / `c75OrChainCaught` / `c75PrecAndOrCaught` / `c75PrecUnknownOkOk` / `c75NullishChainCaught` / `c75VoidOrCaught` / `c75OrUnknownOkOk` / `c75CommaLogicUnknownOkOk` / `c75GeoOrArrCaught` / `c75GeoNullishStrCaught` / `c75DiffOrObjCaught` / `c75ImgAOrArrCaught` / `c75BranchLogicCaught` / `c75ZeroOrObjOkOk` / `c75StrLogicNotSplitCaught` / `c75ConstTernaryCaught`）；`exportCount=63`；真实源码 `realBadCalls=[]`、`callers` 与 E74 一致。

## 七、端到端实跑

`C:\Temp\ecclaw-verify\e75-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e75-audit`；`2026-12-27T14:51:15.951Z → 2026-12-27T14:57:07.599Z` 约 5 分 52 秒（351.6 秒），退出码 0。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []（0 项）` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何：51 张 2522x1357（参考几何）⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`；干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`；交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`；内嵌门禁：out 99 / 0（baselineMatch true） · gui 219 / 0（baselineMatch true） · ecom 1574 / 0 / WARN 3（baselineMatch true）；产物：磁盘 Markdown == `renderMarkdown(report)`（19188 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 · E73 · E74 · E75 整行（true × 10）；`e36-visual-audit.json` 143159 B / 85A27BF6DC5B1B1C、`e36-visual-audit.md` 30553 B / 867F6F3FEFC2B9EC、`e2e-stdout.txt` 18303 B / 16CF52FBBA177032、`e2e-meta.txt` 75 B / EA9D404EA65C1DDD；与 E74 端到端基线（`e74-audit`）对照：顶层 `ok` / `problems`、干净态与交互态分桶（known / bar / content）逐项相等（干净 2 / 2 / 10，交互 4 / 3 / 0）。
- 含义：E75 只改静态守卫（短路逻辑表达式确定侧归约），真实界面态输出与 E74 基线逐项一致（51 张 2522x1357）；零回归另由 §六 A / B / C 组覆盖。

## 八、边界与诚实清单

- 本轮只改**静态守卫**：判定、开关、分桶、`ok`、既有输出字段、`REGION_ENGINE_ARG_FORMS` / `REGION_ENGINE_ARG_CHECKS` 取值、导出数 63 均不变；`auditRegionEngineCallers` 不参与运行期判定。
- 新增判定口径：① 顶层短路逻辑表达式（`||` / `&&` / `??`）仅在左操作数真值性 / 空值性可静态确定（纯字面量 / 纯数组对象正则 / `void` / 全分支同类三元）时归约到真实结果操作数；② 未知左值（`a || []`、`geometry || 默认值`、`a + b || []`、`a?.b || []`）一律不归约、照旧放行；③ `&&` 优先级高于 `||` / `??`；同层混用 `||` 与 `??` 不判；④ 顶层三元优先于短路逻辑、常量条件三元不折叠；⑤ 归约结果复用既有分类与三元分支判定（`(c ? [] : []) || x` ⇒ 判该三元）。
- 仍不判的边界：左操作数未知的短路表达式、含插值模板（`` `${x || []}` `` 这类）、函数 / 类 / 箭头表达式左值、操作数与运算符之间夹注释（不剥尾注释，偏保守不判）、函数返回值 / 标签模板、未整体包裹的括号 `(a) + (b)`；分支形态仍只看字面量前缀；imgA / imgB 的 `string` 仍不列禁（E68 21.17 `commaInStr` 既有断言固定）。
- 行为变化点：真实源码若向引擎传「左值可静态确定的短路表达式且真实结果为禁用字面量 / null / undefined / 全禁用三元」，现在会记 badCalls（实测真实源码 0 新增问题、`ok=true` 且 `realBadCalls=[]`）；21.22 组 1 条期望按新口径升级。
- 矩形内 2431 px 盲区照旧；`page-packages-probe.png` 整页白名单照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E75 未提交改动 + 35 份未跟踪报告（ec-41…ec-75）；HEAD `c6440b2`；② 零回归由 verify75（8 例等价 + 4 投影 + 8 对真实截图同 E74 + 219/219 检查）与 21.24 组覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e75\` 与 `C:\Temp\ecclaw-verify\e75-audit\`；⑦ 未引入解析器（沿用 E72 真 AST 化评估结论）。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（187554 B / `17A7ECE218EEF2C5`）· `tools/e36-visual-audit-selftest.cjs`（239196 B / `3EDFF3D19BED7D38`）· `tools/e35-data-selftest.cjs`（未动）
- 探针：`C:\Temp\ecclaw-verify\e75\probe75-pre.cjs`（7388 B / 7BAD88831657517A）· `probe-pre.txt`（4312 B / A6324540264DE687）· `probe.txt`（5089 B / 7916ACA1C8BACFE0）· 改前备份 `bak/e36-visual-audit.cjs`（175446 B / `E6B0ABA606375C3E`）· `bak/e36-visual-audit-selftest.cjs`（228005 B / `F114CCF311B24D33`）
- 离线复核：`C:\Temp\ecclaw-verify\e75\verify75.cjs`（56535 B / F84827228B159791）· `mkverify75.cjs`（9694 B / 6D2FD6BDEF457BE2）· `verify.json`（108944 B / 3091FB8B70E73AA2）· `verify.txt`（6307 B / E162020F642464A7）· 自测日志 `selftest.txt`（19 B / 1F07B9A7C1C87C23）· `e35.txt`（9023 B / BF748BF494C0176D）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §三十六 · `docs/relay/c46-gate-baseline.md` §九十七 · `task.md` 第二百九十六阶段 · `README.md` §5.288 · `handoff-ecclaw-ecommerce-e75-2026-12-27.md`（仓库根，gitignored）

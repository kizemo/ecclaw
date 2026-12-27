# E74 报告：逗号表达式末项形态浅判定（a, b ⇒ b 归约到最后一个操作数）

- 日期：2026-12-27 · 批次：E74 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e73-2026-12-27.md` §六 候选 6「静态守卫其余边界（设计题，零依赖）：逗号表达式末项形态浅判定」· `docs/ecommerce-integration/ec-73-report.md`
- 工具：`tools/e36-visual-audit.cjs` 175446 B / `E6B0ABA606375C3E`（3178 行）· `tools/e36-visual-audit-selftest.cjs` 228005 B / `F114CCF311B24D33`（2687 行）

## 一、背景与目标

E73 交接卡 §六 候选 6 是「静态守卫其余边界（设计题，零依赖）」：E73 报告 §八 列明「逗号表达式整体语义归 `other` 放行」这一边界（`(0, {})` / `(a, [])` 均归 `other`）。本轮做设计题评估并落地可零依赖补齐的部分：

- **评估结论**：逻辑表达式（`a || []`）、函数返回值、标签模板仍属运行期语义，静态不可判定，维持放行边界（`a || b` 结果取决于 a 真值性，两侧形态都不确定）；**逗号运算符语义确定**（ECMAScript：`a, b` 求值所有操作数并返回**最后一个**操作数）⇒ 可零依赖把顶层逗号表达式归约到最后一个操作数，再复用既有形态分类 / 三元判定。
- **落地**：新增内部助手 `lastTopLevelCommaSegmentForAudit`（找最后一个顶层逗号的位置）与 `resolveArgOperandRangeForAudit`（先剥整体圆括号 E73、再按逗号运算符取最后一个顶层操作数、循环到无括号可剥且无顶层逗号）；`classifyRegionArgForm` 与 `conditionalBranchesAllInvalidForAudit` 均改走该归约后再分类 / 判三元。
- 行为变化样例：`(a, [])` ⇒ `region-arg-array`；`(a, 3)` ⇒ `region-arg-number`；`(a, 'x')` ⇒ `region-arg-string`；`(a, true)` ⇒ `region-arg-boolean`；`(a, null)` ⇒ `null-region-arg`；`(a, undefined)` ⇒ `undefined-region-arg`；`(a, void 0)` ⇒ `region-arg-void`；`(a, c ? [] : [])` ⇒ `region-arg-conditional`；`(0, {})` ⇒ 归约到 `{}` ⇒ `object` 放行（`rComma72` / `rComma73` 既有用例沿用）；`(c ? [] : {}, a)` ⇒ 结果为标识符 `a` 放行；`(c ? [] : {}, d ? [] : [])` ⇒ 归约到最后一个三元再判 ⇒ `region-arg-conditional`（先归约再判三元的正确性由 B36 坐实）。
- 不变项：判定 / 开关 / 分桶 / `ok` / 既有输出字段 / `REGION_ENGINE_ARG_FORMS` 与 `REGION_ENGINE_ARG_CHECKS` 取值 / 导出数 63 / E66–E73 既有 reason 与文案（无新 reason 名）。

## 二、改码前现状

改码前探针 `C:\Temp\ecclaw-verify\e74\probe74-pre.cjs`（5907 B / B2E9A307D6A59CA4）对备份旧版（`bak/e36-visual-audit.cjs` 172283 B / `849CC29DD9F369BE` / `exportCount=63`）与改后工具跑同一组 42 例（`probe-pre.txt` 3051 B / A23F6FFCFA209143 · `probe.txt` 3849 B / 52320BC3DA7D166B）：

| 用例 | 说明 | 改前 ok / badCalls | 改后 ok / badCalls |
|---|---|---|---|
| B1 | `(0, {})` 末项对象 | true / `(none)` | true / `(none)` |
| B2 | `(a, [])` 末项数组 | true / `(none)` | false / `region-arg-array` |
| B3 | `(a, 3)` 末项数字 | true / `(none)` | false / `region-arg-number` |
| B4 | `(a, 'x')` 末项字符串 | true / `(none)` | false / `region-arg-string` |
| B5 | `(a, true)` 末项布尔 | true / `(none)` | false / `region-arg-boolean` |
| B6 | `(a, null)` 末项 null | true / `(none)` | false / `null-region-arg` |
| B7 | `(a, undefined)` 末项 undefined | true / `(none)` | false / `undefined-region-arg` |
| B8 | `(a, void 0)` 末项 void | true / `(none)` | false / `region-arg-void` |
| B9 | `(a, c ? [] : [])` 末项三元全禁用 | true / `(none)` | false / `region-arg-conditional` |
| B10 | `(a, c ? [] : {})` 末项三元混合法 | true / `(none)` | true / `(none)` |
| B11 | `(0, [])` 末项数组 | true / `(none)` | false / `region-arg-array` |
| B12 | `(a, ([]))` 末项括号数组 | true / `(none)` | false / `region-arg-array` |
| B13 | `(a, (0, []))` 链式逗号括号数组 | true / `(none)` | false / `region-arg-array` |
| B14 | `(a, {x: 1, y: 2})` 末项对象内部逗号 | true / `(none)` | true / `(none)` |
| B15 | `(a, b)` 末项标识符 | true / `(none)` | true / `(none)` |
| B16 | `(c ? [] : {}, a)` 结果取标识符 a | true / `(none)` | true / `(none)` |
| B17 | `(a, c ? 1 : 2)` 末项三元数字 | true / `(none)` | false / `region-arg-conditional` |
| B18 | `(a,)` 尾随逗号空段 | true / `(none)` | true / `(none)` |
| B19 | `(a, /* c */ [])` 末项前注释 | true / `(none)` | false / `region-arg-array` |
| B20 | `(a, [] /* t */)` 末项尾注释 | true / `(none)` | false / `region-arg-array` |
| B21 | `(a, 'x,y')` 字符串内逗号 | true / `(none)` | false / `region-arg-string` |
| B22 | `(a, [1, 2])` 数组内部逗号 | true / `(none)` | false / `region-arg-array` |
| B23 | `` (a, `x`) `` 末项模板 | true / `(none)` | false / `region-arg-template` |
| B24 | `(a, /x/)` 末项正则 | true / `(none)` | false / `region-arg-regex` |
| B25 | geometry `(a, 'g')` | true / `(none)` | false / `arg-2-string` |
| B26 | geometry `(a, 0)` | true / `(none)` | false / `arg-2-number` |
| B27 | geometry `(a, getG())` | true / `(none)` | true / `(none)` |
| B28 | diff 区域参数 `(0, {})` 对象禁用 | true / `(none)` | false / `region-arg-object` |
| B29 | diff 区域参数 `(0, [])` 数组合法 | true / `(none)` | true / `(none)` |
| B30 | imgA `(0, [])` | true / `(none)` | false / `arg-1-array` |
| B31 | imgB `(0, 3)` | true / `(none)` | false / `arg-2-number` |
| B32 | diff 区域参数 `(a, c ? {} : {})` | true / `(none)` | false / `region-arg-conditional` |
| B33 | 三元分支 `c ? (0, []) : []` | true / `(none)` | false / `region-arg-conditional` |
| B34 | 三元分支 `c ? (0, {}) : []` 混合法 | true / `(none)` | true / `(none)` |
| B35 | `(0, c ? [] : {})` 混合法 | true / `(none)` | true / `(none)` |
| B36 | `(c ? [] : {}, d ? [] : [])` 最后三元全禁用 | true / `(none)` | false / `region-arg-conditional` |
| B37 | `a || []` 逻辑表达式边界 | true / `(none)` | true / `(none)` |
| B38 | `(a, b || [])` 末项逻辑表达式 | true / `(none)` | true / `(none)` |
| B39 | `null ?? {}` 回归 | true / `(none)` | true / `(none)` |
| B40 | `(null)` 回归 | false / `null-region-arg` | false / `null-region-arg` |
| B41 | `(c ? [] : [])` 回归 | false / `region-arg-conditional` | false / `region-arg-conditional` |
| B42 | `(c ? (d ? [] : []) : [])` 回归 | false / `region-arg-conditional` | false / `region-arg-conditional` |

实际有行为差异的用例 26 条：B2–B9 · B11–B13 · B17 · B19–B26 · B28 · B30–B33 · B36；放行/边界/回归 16 条零变化：B1 · B10 · B14–B16 · B18 · B27 · B29 · B34 · B35 · B37–B42。

## 三、方案对比与裁决

| 方案 | 做法 | 结论 |
|---|---|---|
| A 逻辑表达式（`a \|\| b`）末项浅判定 | 取 `\|\|` 右侧操作数分类 | 不采纳：`a \|\| b` 结果是 a（真时）或 b，两侧都可能成为结果，静态判任一侧都会误报；登记为边界 |
| B 维持逗号表达式一律归 `other` | 不改 | 不采纳：逗号运算符语义确定（返回最后一个操作数），归约末项可零依赖补齐真实缺口 |
| **C 逗号运算符归约到最后一个操作数 + 复用既有分类 / 三元判定（本轮落地）** | `lastTopLevelCommaSegmentForAudit` + `resolveArgOperandRangeForAudit`（剥整体括号 E73 + 取最后顶层操作数直到稳定）；`classifyRegionArgForm` / `conditionalBranchesAllInvalidForAudit` 改用该归约 | **采纳**：语义正确（ECMAScript 逗号运算符）；零新增依赖；零运行期改动；导出仍 63；边界明确写入文档 |

**范围裁决**：① 只归约**顶层**逗号（`() [] {}` 之外；屏蔽串深度扫描，字符串 / 模板 / 正则 / 注释内逗号不算）；② 末项仍走既有 `classifyRegionArgForm`（含 E73 整体括号剥离）与 `conditionalBranchesAllInvalidForAudit`（先归约再判三元，避免把前导操作数误当三元条件）；③ 链式可达（`(a, (0, []))`）；④ 尾随逗号空段（`(a,)`）归 `other` 放行；⑤ 括号包裹 `null` / `undefined` / `void` 仍归 E67 同名 reason / `region-arg-void`；⑥ 既有 E66–E73 控制项 reason 与行为零改动；⑦ 逻辑表达式 / 函数返回值 / 标签模板不判（边界）。

## 四、改动明细

`tools/e36-visual-audit.cjs`（172283 B / `849CC29DD9F369BE` → 175446 B / `E6B0ABA606375C3E`，3178 行）：

- 移除 E73 内部助手 `hasTopLevelCommaForAudit`；新增内部助手（不导出）：`lastTopLevelCommaSegmentForAudit`（区间含逗号才构造 `maskJsForAudit` 等长屏蔽串，深度扫描记录最后一个顶层逗号位置，无返回 null）、`resolveArgOperandRangeForAudit`（循环：剥整体括号 → 取最后顶层操作数 → 稳定；空 / 空段 / 无法归约返回 null）。
- `conditionalBranchesAllInvalidForAudit`：起始区间改走 `resolveArgOperandRangeForAudit`（先归约到最后一个操作数再判三元）。
- `classifyRegionArgForm`：改走 `resolveArgOperandRangeForAudit`；归约失败时区分 `missing`（原区间为空）与 `other`（尾随逗号空段 / 非空不可归约）。
- `auditRegionEngineCallers` JSDoc 追加 E74 段；§八 在 E73 整行后新增「逗号表达式末项形态浅判定（E74）」整行；`usage()` 在 E73 段与 E44 段之间新增「口径（E74 逗号表达式末项形态浅判定）」2 行 + 空行；`module.exports` 不变（导出仍 **63**）。
- 既有 reason / 判定行为不变（除逗号末项归约带来的新检出，真实源码 `realBadCalls=[]`）。

`tools/e36-visual-audit-selftest.cjs`（219704 B / `4F353C9398258FB6` → 228005 B / `F114CCF311B24D33`，2687 行）：

- 21.22 组既有断言改动 2 条：`rCommaArr73`（`(a, [])`）期望由放行升级为 `region-arg-array`；`rComma73`（`(0, {})`）仅文案改为 E74 口径，期望仍放行（因末项 `{}` 归约后为 object 合法）。
- 在 21.22 组之后新增第 **21.23** 组（自包含块，**38 条**断言）：末项数字 / 字符串 / 布尔 / null / undefined / void 0 / 三元全禁用 / 三元混合放行；括号末项数组、链式逗号括号末项数组；对象内部逗号放行；末项标识符放行；前导禁用三元取末项标识符放行；最后三元全禁用（先归约再判三元）；末项三元数字；尾随逗号空段放行；末项前注释 / 尾注释；字符串内逗号不切分；数组内部逗号不切分；末项模板 / 正则；geometry 末项字符串 / 数字 / 调用放行；diff 区域参数末项对象禁用 / 末项数组合法；imgA 末项数组 / imgB 末项数字；diff 区域参数末项三元；三元分支括号逗号末项数组 / 末项对象混合放行；逗号末项三元混合放行；末项逻辑表达式边界放行；真实源码 ok 且四调用方；导出仍 63；usage 顺序 E73 < E74 < E44；§八 E74 整行。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=849 FAIL=0**（E73 基线 811 / 0：21.22 组 1 条期望升级不计增减 + 新增 21.23 组 38 条 = 849）日志 `C:\Temp\ecclaw-verify\e74\selftest.txt`（17 B / 25A3AC5B2304FB45）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动；日志 `C:\Temp\ecclaw-verify\e74\e35.txt`（8919 B / B37D1B351E1787D0））。

## 六、离线复核（已核验）

复核 `C:\Temp\ecclaw-verify\e74\verify74.cjs`（49847 B / 23E3D964953347C1，由 `mkverify74.cjs` 8333 B / FF6AAFF0113E8A9E 从 verify73.cjs 派生）→ `verify.json`（90195 B / D0CEFEDE708B953F）· `verify.txt`（5384 B / 7E90A8DD6A33C0B8）：

**A. 引擎等价（8 例：7 合成 + 1 真实）**：8 / 8 逐字段相等（`engineEqual=true`、`engineUnequal=[]`）。

**B. 区域对象投影（4 例）**：全 `proj=true`（`regionProjectionAll=true`）。

**C. 8 对真实历史截图**：`realSameAsE73=8` —— e60 · e60i、e42 · e42i、e41 · e41i、e45 · e45i 与 E73 verify **逐项相等**。

**D. 调用点守卫检查（184 / 184、`allOk=true`）**：E66–E73 旧项 156 原样回归（其中 E73 的 `p73CommaOk`（`(a, [])`）按 E74 升级期待 `region-arg-array`，更名 `p73CommaCaught`）+ E74 新检查 28 项全 true（`c74NumCaught` / `c74StrCaught` / `c74BoolCaught` / `c74NullCaught` / `c74UndefCaught` / `c74VoidCaught` / `c74CondBadCaught` / `c74CondMixOkOk` / `c74ObjOkOk` / `c74ParenArrCaught` / `c74ChainCaught` / `c74ObjInnerOkOk` / `c74IdOkOk` / `c74FirstIgnoredOkOk` / `c74FirstInvalidCaught` / `c74TrailOkOk` / `c74CmtCaught` / `c74StrCommaCaught` / `c74GeoStrCaught` / `c74DiffObjCaught` / `c74DiffArrOkOk` / `c74ImgACaught` / `c74ImgBCaught` / `c74DiffCondCaught` / `c74BranchCommaCaught` / `c74BranchCommaOkOk` / `c74CommaCondMixOkOk` / `c74LogicLastOkOk`）；`exportCount=63`；真实源码 `realBadCalls=[]`、`callers` 与 E73 一致。

## 七、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e74-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e74-audit`；`2026-12-27T14:23:09.884Z → 2026-12-27T14:29:56.865Z` 约 6 分 47 秒（407.0 秒），退出码 0。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何：51 张 2522x1357（参考几何）⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`；干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`；交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`；内嵌门禁：out 99 / 0（baselineMatch true） · gui 219 / 0（baselineMatch true） · ecom 1574 / 0 / WARN 3（baselineMatch true）；产物：磁盘 Markdown == `renderMarkdown(report)`（18713 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 · E73 · E74 整行（true × 9）；`e36-visual-audit.json` 143156 B / E04691C3423B8381、`e36-visual-audit.md` 29734 B / 2C84F1578EB270D8、`e2e-stdout.txt` 17541 B / 4A4616D1EFDF8EA2、`e2e-meta.txt` 67 B / C5119E7AE5B64E4D；与 E73 端到端基线（`e73-audit`）对照：顶层 `ok` / `problems`、干净态与交互态分桶（known / bar / content）逐项相等（干净 2 / 2 / 10，交互 4 / 3 / 0）。
- 含义：E74 只改静态守卫（逗号表达式归约末项），真实界面态输出与 E73 基线逐项一致（51 张 2522x1357）；零回归另由 §六 A / B / C 组覆盖。

## 八、边界与诚实清单

- 本轮只改**静态守卫**：判定、开关、分桶、`ok`、既有输出字段、`REGION_ENGINE_ARG_FORMS` / `REGION_ENGINE_ARG_CHECKS` 取值、导出数 63 均不变；`auditRegionEngineCallers` 不参与运行期判定。
- 新增判定口径：① 顶层逗号表达式按逗号运算符语义归约到最后一个操作数（仅 `() [] {}` 之外的顶层逗号；屏蔽串深度扫描，字符串 / 模板 / 正则 / 注释内逗号不算）；② 归约可链式、可穿过括号（`(a, (0, []))`）；③ 归约结果复用既有 `classifyRegionArgForm`（含 E73 剥括号）与 `conditionalBranchesAllInvalidForAudit`（先归约再判三元）；④ 尾随逗号空段归 `other` 放行；⑤ 括号 / 归约末项为 `null` / `undefined` / `void` 的区域参数归 E67 同名 reason / `region-arg-void`。
- 仍不判的边界：逻辑表达式（`a || []`、`(a, b || [])`）、函数返回值、标签模板、未整体包裹的括号（`(a) + (b)` / `(c ? [] : []) || x`）；分支形态仍只看字面量前缀；三元扫描器跳过注释 / 字符串 / 模板 / 正则、`?.` 与 `??` 不算三元、`()` `[]` `{}` 内 `? :` 不计、嵌套三元按深度配对冒号；区域参数分支的 `null` / `undefined` / `void` 视作不可用，其余实参分支的 `null` / `undefined` / `void` 仍允许；imgA / imgB 的 `string` 仍不列禁（E68 21.17 `commaInStr` 既有断言固定）。
- 行为变化点：真实源码若向引擎传「末项为禁用字面量 / 全禁用三元」的顶层逗号表达式，现在会记 badCalls（实测真实源码 0 新增问题、`ok=true` 且 `realBadCalls=[]`）；21.22 组 1 条期望按新口径升级。
- 矩形内 2431 px 盲区照旧；`page-packages-probe.png` 整页白名单照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E74 未提交改动 + 34 份未跟踪报告（ec-41…ec-74）；HEAD `c6440b2`；② 零回归由 verify74（8 例等价 + 4 投影 + 8 对真实截图同 E73 + 184/184 检查）与 21.23 组覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e74\` 与 `C:\Temp\ecclaw-verify\e74-audit\`；⑦ 未引入解析器（沿用 E72 真 AST 化评估结论）。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（175446 B / `E6B0ABA606375C3E`）· `tools/e36-visual-audit-selftest.cjs`（228005 B / `F114CCF311B24D33`）· `tools/e35-data-selftest.cjs`（未动）
- 探针：`C:\Temp\ecclaw-verify\e74\probe74-pre.cjs`（5907 B / B2E9A307D6A59CA4）· `probe-pre.txt`（3051 B / A23F6FFCFA209143）· `probe.txt`（3849 B / 52320BC3DA7D166B）· 改前备份 `bak/e36-visual-audit.cjs`（172283 B / `849CC29DD9F369BE`）· `bak/e36-visual-audit-selftest.cjs`（219704 B / `4F353C9398258FB6`）
- 离线复核：`C:\Temp\ecclaw-verify\e74\verify74.cjs`（49847 B / 23E3D964953347C1）· `verify.json`（90195 B / D0CEFEDE708B953F）· `verify.txt`（5384 B / 7E90A8DD6A33C0B8）· 自测日志 `selftest.txt`（17 B / 25A3AC5B2304FB45）· `e35.txt`（8919 B / B37D1B351E1787D0）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §三十五 · `docs/relay/c46-gate-baseline.md` §九十六 · `task.md` 第二百九十五阶段 · `README.md` §5.287 · `handoff-ecclaw-ecommerce-e74-2026-12-27.md`（仓库根，gitignored）

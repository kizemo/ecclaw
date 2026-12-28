# E76 报告：静态守卫其余边界（注释裁剪 / 函数·类·箭头恒真左值 / 常量条件三元折叠）

- 日期：2026-12-28 · 批次：E76 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e75-2026-12-27.md` §六 候选 6「静态守卫其余边界（设计题，零依赖）：① 操作数与运算符之间夹注释的尾注释裁剪；② 函数 / 类 / 箭头表达式左值恒真识别；③ 常量条件三元折叠（需先改既定口径）」· `docs/ecommerce-integration/ec-75-report.md`
- 工具：`tools/e36-visual-audit.cjs` 197846 B / `1BE0AA382CC28A7EA55FF31CB5CA669CB9CC439E9750732835E2FBA42AFDC687`（3605 行）· `tools/e36-visual-audit-selftest.cjs` 248929 B / `BACADE6E4CA0C7102F1725EE3E68ADCD9A1C4EE6CD2A93C6FEF60107D7954319`（2845 行）

## 一、背景与目标

承接 E75 交接卡 §六 候选 6（三项均属静态守卫，零依赖、无需授权改环境）：① 操作数与运算符之间夹注释的尾注释裁剪；② 函数 / 类 / 箭头表达式左值恒真识别；③ 常量条件三元折叠（E75 原口径「常量条件三元不折叠」，本轮按候选说明改为折叠并同步升级口径）。其余需真 AST 或运行期语义的边界维持不判（E72 评估结论）。

- **落地**：
  - ① 新增内部助手 `trimTrailingWsCommentsForAudit`（前向 token 扫描，记录最后一个真实代码字符位置，裁掉尾随空白 / 块注释 / 行注释，字符串 / 模板 / 正则里的 `*/` 不误裁）与 `trimArgRangeFullForAudit`（`trimArgRangeForAudit` 前导裁剪 + 尾随裁剪）；`stripOuterParensForAudit`、`operandValueCategoryForAudit`、`resolveShortCircuitRangeForAudit` 返回区间统一走全裁剪。
  - ② 新增内部助手 `findTopLevelArrowForAudit`（屏蔽串走 `maskJsForAudit` 找顶层 `=>`）与 `isFunctionOrClassExpressionForAudit`（`function …(…) {…}` / `async function` / generator / 具名；`class … {…}` / `extends`，要求配对闭括号恰在区间末尾）；`operandValueCategoryForAudit` 在顶层三元判定前处理箭头（仅 `=>` 位于 `?` 之前才算箭头表达式），函数 / 类 / 箭头恒为 truthy；`classifyRegionArgForm` 对箭头表达式归 `other`（防箭头函数体三元被误当 conditional）；`resolveArgOperandRangeForAudit` 遇到「箭头在 `?` 之前」不折叠三元。
  - ③ `resolveArgOperandRangeForAudit`：顶层三元存在时先判条件类别（`operandValueCategoryForAudit`），`truthy` ⇒ 折叠到 then 分支、`falsy` / `nullish` ⇒ 折叠到 else 分支，再剥整体括号继续循环；条件 `unknown` 照旧不折叠，交回 conditional 判定。
- **行为变化样例**：`(null /*c*/ || [])` / `(/*a*/ null /*b*/ || [] /*c*/)` / `(null /*c*/ || [] /*t*/)` / `(true // line\n || [])` 等现在照常裁剪并归约 ⇒ `region-arg-array` / `region-arg-boolean`；`(function(){}) && []` / `(function f(){}) && []` / `(async function(){}) && []` / `(class {}) && []` / `(class A extends B { m(){} }) && []` / `(() => {}) && []` / `(x => {}) && []` / `(async () => {}) && []` / `((a, b) => a) && []` ⇒ `region-arg-array`；`(function(){}) || []` / `(() => {}) || []` 归约到左值 ⇒ `other` 放行；`(true ? [] : [])` ⇒ `region-arg-array`（原 `region-arg-conditional`）、`(true ? [] : {})` ⇒ `region-arg-array`、`(false ? {} : [])` / `(0 ? {} : [])` / `(1 ? [] : {})` ⇒ `region-arg-array`、`(false ? [] : {})` / `(true ? {} : [])` / `('' ? [] : {})` / `(null ? [] : {})` / `(undefined ? [] : {})` / `(void 0 ? [] : {})` 放行；嵌套 `(true ? (false ? {} : []) : {})` ⇒ `region-arg-array`；`(c ? (true ? [] : {}) : [])` ⇒ `region-arg-conditional`；geometry / diff 区域 / imgA 位置同样受益（`arg-2-array` / `region-arg-object` / `arg-1-array`）。
- **不变项**：判定 / 开关 / 分桶 / `ok` / 既有输出字段 / `REGION_ENGINE_ARG_FORMS` 与 `REGION_ENGINE_ARG_CHECKS` 取值 / 导出数 63 / E66–E75 既有 reason 与文案（无新 reason 名）；条件未知三元仍不折叠（`c ? [] : []` 仍 `region-arg-conditional`）。

## 二、改码前现状

改码前备份 `C:\Temp\ecclaw-verify\e76\bak\e36-visual-audit.cjs`（187554 B / `17A7ECE218EEF2C5` / `exportCount=63`，E75 版本）与改后工具对同一组 61 例（`probe76.cjs`）跑改前 / 改后快照（`probe-pre.json` · `probe-post.json`）：

- 行为差异 29 例：C01 · C03 · C04 · C06 · C11 · C12（注释裁剪）、F01–F09 · F12 · F15（函数 / 类 / 箭头左值）、T01 · T02 · T04 · T05 · T06 · T10 · T11 · T12 · T13 · T14 · T15 · R15（常量条件三元折叠）。
- 零变化 32 例（放行 / 边界 / 回归）：C02 · C05 · C07–C10 · C13 · C14 · F10 · F11 · F13 · F14 · F16 · F17 · T03 · T07 · T08 · T09 · R01–R14。
- 真实源码改前 / 改后均 `ok=true`、`realBadCalls=0`、`unregistered=0`、`missing=0`，四调用方一致。

## 三、方案对比与裁决

| 子方向 | 方案 | 结论 |
|---|---|---|
| ① 注释裁剪 | 在 `trimArgRangeForAudit` 全局加尾注释裁剪 vs 新增 `trimTrailingWsCommentsForAudit` + `trimArgRangeFullForAudit` 并在归约路径接入 | **采纳后者的归约路径接入**：不改变既有「前导裁剪」助手原语义，前后向 token 扫描避免字符串 / 正则 `*/` 误裁 |
| ② 函数 / 类 / 箭头左值 | 仅正则匹配开头关键字 vs 屏蔽串括号配对 + 顶层 `=>` 位置比较 | **采纳后者**：要求配对闭括号恰在区间末尾，避免 `function(){} + x` 误判；箭头先于三元判定，且 `c ? () => [] : x` 仍按三元、`x => c ? a : b` 仍按箭头 |
| ③ 常量条件三元 | 不折叠（E75 原口径）vs 折叠到命中分支 | **采纳折叠**（候选 6 ③ 明确）；条件未知三元不折叠，保留 conditional 判定；同步升级 E75 1 条既有断言期望 |
| ④ 其余边界 | 真 AST / 运行期语义 | 维持不判（沿用 E72 真 AST 化评估结论，零新增 npm 依赖红线） |

**范围裁决**：① 仅裁首尾注释 / 空白（操作数与运算符之间、表达式首尾），不做注释语义变换；② 函数 / 类 / 箭头仅识别表达式形态（`function` / `async function` / `function*` / `class` / `extends`、顶层 `=>`），不判函数返回值；`instanceof` / 调用 / 成员 / 二元表达式左值维持 unknown；③ 常量条件折叠仅当条件为 `truthy` / `falsy` / `nullish` 可静态确定；折叠可在嵌套三元、三元分支、短路链中递归发生；箭头函数体里的三元不折叠。

## 四、改动明细

`tools/e36-visual-audit.cjs`（187554 B / `17A7ECE218EEF2C5` → 197846 B / `1BE0AA382CC28A7EA55FF31CB5CA669CB9CC439E9750732835E2FBA42AFDC687`，3605 行）：

- 新增内部助手（不导出）：`trimTrailingWsCommentsForAudit`、`trimArgRangeFullForAudit`、`findTopLevelArrowForAudit`、`isFunctionOrClassExpressionForAudit`。
- 改动函数：`stripOuterParensForAudit`（改用 `trimArgRangeFullForAudit`）、`resolveArgOperandRangeForAudit`（常量条件三元折叠 + 箭头优先不折叠）、`resolveShortCircuitRangeForAudit`（返回区间走全裁剪）、`operandValueCategoryForAudit`（首尾注释裁剪 + 箭头/函数/类 truthy + `=>` 先于三元）、`classifyRegionArgForm`（箭头表达式归 `other`）。
- JSDoc 追加 E76（`resolveArgOperandRangeForAudit` / `resolveShortCircuitRangeForAudit` / `operandValueCategoryForAudit` / `classifyRegionArgForm` / `auditRegionEngineCallers`）；§八 在 E75 整行后新增「静态守卫其余边界（E76）」整行；`usage()` 在 E75 段与 E44 段之间新增「口径（E76 静态守卫其余边界）」2 行 + 空行；`module.exports` 不变（导出仍 **63**）。

`tools/e36-visual-audit-selftest.cjs`（239196 B / `3EDFF3D19BED7D38` → 248929 B / `BACADE6E4CA0C7102F1725EE3E68ADCD9A1C4EE6CD2A93C6FEF60107D7954319`，2845 行）：

- 21.24（E75）组 1 条既有断言期望升级（**唯一既有期望改动**）：`e75:常量条件三元不折叠（true ? [] : [] 仍 region-arg-conditional）` 改为 `e76 升级（原 e75 常量条件三元不折叠）：true ? [] : [] 折叠到 [] ⇒ region-arg-array`。
- 新增第 **21.25** 组（自包含块，**60 条**断言）：注释裁剪（块注释 / 行注释 / 首尾 / 右操作数 / 字符串 `*/` 不误裁 / 二元左值未知仍放行）；函数 / 类 / 箭头左值（`function` / 具名 / async / class / extends / 箭头 / async 箭头 / 多参箭头 / `||` 取左值放行 / 逻辑链 / 三元分支箭头 / 箭头函数体三元不折叠 / 函数体内三元 / `??` / 全分支箭头 truthy / 逻辑右操作数函数）；常量条件三元折叠（true / false / 0 / 1 / `''` / null / undefined / void 0、嵌套、分支内、折叠后再短路、geometry / diff 区域 / imgA）；回归（`a || []` / `c ? [] : {}` / `c ? [] : null || []` / 零注释 `[1] /*c*/` / `null /*c*/` / `a?.b || []`）；真实源码 `ok=true` 四调用方；导出 63；usage 顺序 E75 < E76 < E44；Markdown §八 E76 整行 + E75 整行保留。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=973 FAIL=0**（E75 基线 913 / 0：21.24 组 1 条期望升级不计增减 + 新增 21.25 组 60 条 = 973）日志 `C:\Temp\ecclaw-verify\e76\selftest.txt`。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（日志 `C:\Temp\ecclaw-verify\e76\e35.txt`；本轮零 e35 改动）。

## 六、离线复核（已核验）

`C:\Temp\ecclaw-verify\e76\verify76.cjs` → `verify.json`：**9 / 9 全 true**（`allOk=true`）：

1. `exportsSame63`：导出数 63 且导出名集合与 E75 备份一致；
2. `runtimeExportsSameExceptAuditUsage`：除 `auditRegionEngineCallers` 与 `renderMarkdown`（§八 新增 E76 文档行）外，其余所有导出函数 `toString()` 与常量取值与 E75 逐字一致 ⇒ 运行期引擎零改动；
3. `realSourceCurOk` / `realSourcePreOk` / `realCallersSame` / `realCallersFour`：真实源码改前改后均 `ok=true`、`badCalls=0`，调用方仍四函数；
4. `markdownLinesE66toE76`：§八 含 E66–E76 整行（11 项）；
5. `usageOrderE75E76E44` / `usageMentionsCommentsAndFold`：usage 顺序与 E76 口径关键词齐备。

探针对照：`probe76.cjs` · `probe-pre.json` · `probe-post.json`：改前 / 改后 61 例，29 例行为差异（逐项见 §二）、32 例零变化；`exportCount` 63 → 63；真实源码 `realOk=true` / `realBad=0`（改前改后）。

## 七、端到端实跑（本轮已跑 · `ok: true`）

命令：`node tools/e36-visual-audit.cjs --exe "<用户级安装件 ecclaw.exe>" --interaction --out C:\Temp\ecclaw-verify\e76-audit`（退出码 0，墙钟 371 秒，2026-12-28T01:16:28.229Z → 2026-12-28T01:22:39.386Z）。顶层：`ok: true` / `problems: []`（0 项）/ `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2；内嵌门禁：out 99 / 0 · gui 219 / 0 · ecom 1574 / 0 / WARN 3（`baselineMatch` 全 true）；干净态对照（vs 有数据态）known 2 / bar 2 / content 10 / geometry 0、交互态对照（vs 有数据态）known 4 / bar 3 / content 0 / geometry 0（与 E75 端到端判定一致（分类分桶逐项相等 + 顶层一致 = true；已知噪声白名单区域内差异像素计数有渲染级抖动 9 处，最大 Δ77 像素 / 2522×1357，不改变任何判定结论）⇒ E76 静态守卫改动零运行期影响）；51 张 PNG（e36-audit-clean-shots 14 · e36-audit-data-shots 14 · e37-audit-interaction-clean-shots 8 · e37-audit-interaction-data-shots 15）全部 2522x1357；磁盘 Markdown == `renderMarkdown(report)`（true）；§八 同时含 11 个 E66–E76 整行（E66 · E67 · E68 · E69 · E70 · E71 · E72 · E73 · E74 · E75 · E76）。产物：`e36-visual-audit.json` 143157 B / `AABC3DAC8CAF9198` · `e36-visual-audit.md` 31551 B / `54B5ED4412472EA6` · 端到端日志 `C:\Temp\ecclaw-verify\e76\audit-run.txt` 18303 B / `0827E5B575F543DE`。**关于工作区 4 个非本轮既有改动**：本轮开工前工作区含 `tools/e35-data-fixture.cjs` · `tools/e35-data-pageshots.cjs` · `tools/e35-data-selftest.cjs` · `tools/e37-interaction-shots.cjs` 四个非本轮未提交改动（E41 / E45 期遗留）。盘上复核：四者当前内容的 sha256 **已全部登记**在已入库的门禁基线 `docs/relay/c46-gate-baseline.md`（sha8 `EA172A72` / `AF3DAB3C` / `5CB15836` / `66C00AE0` ⇒ 行 1788 / 行 1997 / 行 1788 / 行 1862）⇒ 工作区当前状态 = 门禁基线已登记状态，不是未知态，端到端实跑结果因此有效。

## 八、边界与诚实清单

- 本轮只改**静态守卫**：判定、开关、分桶、`ok`、既有输出字段、`REGION_ENGINE_ARG_FORMS` / `REGION_ENGINE_ARG_CHECKS` 取值、导出数 63 均不变；`auditRegionEngineCallers` 不参与运行期判定。
- 新增判定口径：① 操作数 / 表达式首尾的空白与注释裁剪（块注释 / 行注释，字符串 / 模板 / 正则内符号不误裁）；② 函数 / 类 / 箭头表达式形态在逻辑归约中为 truthy（`&&` 取右侧、`||` / `??` 取左值归 `other` 放行）；箭头函数体里的三元不折叠，箭头表达式分类归 `other`；③ 常量条件三元折叠到命中分支（原 E75 不折叠口径升级；条件未知三元仍 conditional）。
- 仍不判的边界：左操作数未知的短路表达式、含插值模板、函数返回值 / 标签模板、调用 / 成员 / 二元表达式左值、未整体包裹的括号 `(a) + (b)`；imgA / imgB 的 `string` 仍不列禁（E68 21.17 `commaInStr` 既有断言固定）。
- 行为变化点：真实源码 `badCalls=0`；21.24 组 1 条既有期望按新口径升级。
- 诚实清单：① 本轮 11 个文件已按用户逐文件点名授权入库并 push（`f15e8ac` 8 文件 + `4a29496` 3 文件 + 入库回执 5 文件）；开工前工作区另含 4 个非本轮既有未提交改动（e35/e37 四文件，E41 / E45 期遗留），已随同一次授权一并入库；② 零回归由 verify76（除静态守卫与文档渲染外全部导出逐字相等 + 真实源码 ok）+ 21.25 组覆盖；③ 端到端本轮已实跑（`C:\Temp\ecclaw-verify\e76-audit\`，`ok: true` / `problems: []`，内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3，与 E75 端到端判定一致（分类分桶逐项相等 + 顶层一致 = true，已知噪声白名单区域像素计数为渲染级抖动），详见 §七）；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e76\`；⑦ 未引入解析器（沿用 E72 真 AST 化评估结论）。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（197846 B / `1BE0AA382CC28A7EA55FF31CB5CA669CB9CC439E9750732835E2FBA42AFDC687`）· `tools/e36-visual-audit-selftest.cjs`（248929 B / `BACADE6E4CA0C7102F1725EE3E68ADCD9A1C4EE6CD2A93C6FEF60107D7954319`）
- 改前备份：`C:\Temp\ecclaw-verify\e76\bak\e36-visual-audit.cjs`（187554 B / `17A7ECE218EEF2C5`）· `bak\e36-visual-audit-selftest.cjs`（239196 B / `3EDFF3D19BED7D38`）
- 探针：`C:\Temp\ecclaw-verify\e76\probe76.cjs` · `probe-pre.json` · `probe-post.json`
- 离线复核：`C:\Temp\ecclaw-verify\e76\verify76.cjs` · `verify.json` · `verify.txt`
- 自测日志：`C:\Temp\ecclaw-verify\e76\selftest-pre.txt` · `selftest.txt` · `e35-pre.txt` · `e35.txt`
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §三十七（156176 B / `db2924e7b9cf28b0251ff12b10320586d783a423b3fe7b0619eb49db35c6328a`）· `docs/relay/c46-gate-baseline.md` §九十八（445946 B / `5775d08166d4533912e88f5d86b261e037eb0c4a962134d704a0ab475ed5b078`）· `task.md` 第二百九十七阶段（1747432 B / `710ab4f6aacfa33639a8c06849a40db9c9e600ab7336241fe04e2270cfbde219`）· `README.md` §5.289（1395083 B / `ba6a7f499ce7beaa44e8edb34d144b3b0f4eb47cc60e710406859ed146216ce6`）· `handoff-ecclaw-ecommerce-e76-2026-12-28.md`（仓库根，gitignored，上一棒）· `handoff-ecclaw-ecommerce-e76-closeout-2026-12-28.md`（仓库根，gitignored，本轮收口卡）
- 端到端产物：`C:\Temp\ecclaw-verify\e76-audit\`（`e36-visual-audit.json` 143157 B / `AABC3DAC8CAF9198` · `e36-visual-audit.md` 31551 B / `54B5ED4412472EA6` · e36-audit-clean-shots 14 · e36-audit-data-shots 14 · e37-audit-interaction-clean-shots 8 · e37-audit-interaction-data-shots 15）· 端到端日志 `C:\Temp\ecclaw-verify\e76\audit-run.txt`（18303 B / `0827E5B575F543DE`）

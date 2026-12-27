# E71 报告：diffNoiseRegions 图像实参形态校验（imgA 第 1 参 / imgB 第 2 参）

- 日期：2026-12-27 · 批次：E71 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e70-2026-12-27.md` §六 候选 3「`diffNoiseRegions` 的 imgA / imgB 位置形态校验」· `docs/ecommerce-integration/ec-70-report.md`
- 工具：`tools/e36-visual-audit.cjs` 158102 B / `9F95FA5B428FB169`（2912 行）· `tools/e36-visual-audit-selftest.cjs` 201984 B / `DF6370911F2BB4F3`（2434 行）

## 一、背景与目标

E70 的 `REGION_ENGINE_ARG_CHECKS` 只覆盖 `resolveNoiseRegion` 的 geometry（第 2 参）/ refGeometry（第 3 参）。`diffNoiseRegions(imgA, imgB, regions)` 的 imgA（第 1 参）/ imgB（第 2 参）传字面量时静态守卫仍放行：运行期 `!imgA || !imgB || imgA.width !== imgB.width || imgA.height !== imgB.height` 对非对象字面量直接 `return null`（差分静默失效，调用方误当「无差异」）。改码前探针 `probe71-pre.cjs` 坐实 14 个漏检（A–M 与 T；N–S 为应保持放行的对照）。

E71（E70 交接卡 §六 候选 3）：在 `REGION_ENGINE_ARG_CHECKS` 续增 `diffNoiseRegions` 两条 —— imgA（index 0）/ imgB（index 1），禁 array / object / number / boolean / template / regex，命中记 `badCalls` reason `arg-1-<形态>` / `arg-2-<形态>`；null / undefined / void 0 允许（运行期早返回 null）；标识符 / 成员访问 / 函数调用 / 对象变量不判；`string` 特意不列禁（E68 21.17 既有断言 `commaInStr` 以字符串 `'x,y'` 占位测「字符串内逗号不切分」并期望 `ok=true`，沿用既有断言零改动口径）。零新增 npm 依赖，仍不做真 AST。

## 二、改码前现状

改码前探针 `C:\Temp\ecclaw-verify\e71\probe71-pre.cjs`（5531 B / 8412C8304D23DFA8）→ `probe71-pre.json`（4003 B / A555E072E822E100）· `probe71-pre.txt`（1633 B / EC73595A85E57A02）实测（`gapConfirmed=false`；旧版工具 156013 B / `305FC6EAFD59B3C1` / 2899 行、`exportCount=63`、`hasDiffCheckKey=false`）：

| 用例 | 说明 | 改码前 `ok` / `badCalls` | 改码后预期 |
|---|---|---|---|
| A | imgA 传数组 [] | ok=true / `[]` | arg-1-array |
| B | imgA 传对象 {} | ok=true / `[]` | arg-1-object |
| C | imgA 传数字 0 | ok=true / `[]` | arg-1-number |
| D | imgA 传布尔 true | ok=true / `[]` | arg-1-boolean |
| E | imgA 传模板 `x` | ok=true / `[]` | arg-1-template |
| F | imgA 传正则 /x/ | ok=true / `[]` | arg-1-regex |
| G | imgB 传数组 [] | ok=true / `[]` | arg-2-array |
| H | imgB 传对象 { x: 1 } | ok=true / `[]` | arg-2-object |
| I | imgB 传数字 3 | ok=true / `[]` | arg-2-number |
| J | imgB 传布尔 false | ok=true / `[]` | arg-2-boolean |
| K | imgB 传模板 `x` | ok=true / `[]` | arg-2-template |
| L | imgB 传正则 /x/ | ok=true / `[]` | arg-2-regex |
| M | imgA 与 imgB 同时违规（[] / 3） | ok=true / `[]` | arg-1-array,arg-2-number |
| N | imgB 传字符串 'x,y'（21.17 既有断言占位，改码后应保持 ok） | ok=true / `[]` | (allow-string) |
| O | imgB 传 null（允许，运行期早返回 null） | ok=true / `[]` | (allow) |
| P | imgB 传 undefined（允许） | ok=true / `[]` | (allow) |
| Q | imgB 传 void 0（允许，等价 undefined） | ok=true / `[]` | (allow) |
| R | imgA / imgB 传成员访问（允许） | ok=true / `[]` | (allow) |
| S | imgA / imgB 传函数调用（允许） | ok=true / `[]` | (allow) |
| T | 多行 imgB 传数字仍应命中 | ok=true / `[]` | arg-2-number |

## 三、方案对比与裁决

| 方案 | 做法 | 结论 |
|---|---|---|
| A 不纳入，登记为已知边界 | imgA / imgB 不查 | 不采纳：14 个漏检已坐实且修复代价可逆（内部冻结表加两条，零运行期改动） |
| **B 续增 diffNoiseRegions 两条（本轮落地）** | `REGION_ENGINE_ARG_CHECKS.diffNoiseRegions` = imgA（index 0）/ imgB（index 1），禁 array / object / number / boolean / template / regex；string 特意不列禁 | **采纳**：14 个漏检一次补齐；零运行期改动；不动导出数 63；不改任何既有断言（21.17 `commaInStr` 保持 `ok=true`）；正反例在自测 21.20 组与离线复核 verify71 各跑一遍 |
| C 连 string 一起禁（改 21.17 断言） | 把 `commaInStr` 的期望由 `ok=true` 改成 `arg-2-string` | 不采纳：违反既有断言零改动口径；该断言本意是测「字符串内逗号不切分」，改期望会改变其判据语义（列为下一棒候选，待用户点名授权后再评估） |
| D 引入真 AST 解析器（acorn 等） | 语法树级精确解析 | 不采纳：零新增 npm 依赖红线；Node 无内置 JS parser（列下一棒候选） |

**范围裁决**：① `string` 不列禁 —— 既有 21.17 断言 `diffNoiseRegions(a, 'x,y', [])` 期望 `ok=true` / `badCalls=0`；若把 string 列入 imgA / imgB 禁列，该断言必红，违反「既有断言零改动」。② `null` / `undefined` / `void 0` 允许 —— 运行期 `!imgA || !imgB` 早返回 null，与被登记的「早返回」语义一致（与 region 参数禁 void 不同）。③ 标识符 / 成员访问 / 函数调用 / 对象变量不判 —— 运行期值形态无法静态判定。④ 只在参数个数校验通过（else 分支）且该位置实参存在时检查；`resolveNoiseRegion` 的既有两条未动。

## 四、改动明细

`tools/e36-visual-audit.cjs`（156013 B / `305FC6EAFD59B3C1` → 158102 B / `9F95FA5B428FB169`，2912 行）：

- `REGION_ENGINE_ARG_CHECKS` 续增 `diffNoiseRegions` 两条条目：`{ index: 0, name: 'imgA', forbiddenForms: ['array', 'object', 'number', 'boolean', 'template', 'regex'] }` 与 `{ index: 1, name: 'imgB', ... }`（外层 / 条目 / forbiddenForms 数组均 `Object.freeze`）；注释写明 string 不列禁的原因（21.17 `commaInStr`）与 null / undefined / void 0 允许。
- `auditRegionEngineCallers` JSDoc 追加 E71 说明（判定逻辑零改动：既有 `argChecks` 循环按表遍历即可，命中记 `arg-1-<形态>` / `arg-2-<形态>`）。
- §八 在 E70 整行之后新增「diffNoiseRegions 图像实参形态校验（E71）」整行；`usage()` 在 E70 口径段与 E44 段之间新增「口径（E71 diffNoiseRegions 图像实参形态校验）」2 行 + 空行；`module.exports` 不变（导出仍 **63**）。

`tools/e36-visual-audit-selftest.cjs`（196018 B / `F52AFBB2A7AB9A8E` → 201984 B / `DF6370911F2BB4F3`，2434 行）：

- 在 21.19 组之后新增第 **21.20** 组（自包含块，**26 条**断言）：imgA 六型字面量（array / object / number / boolean / template / regex）⇒ `arg-1-<形态>`；imgB 六型字面量 ⇒ `arg-2-<形态>`；imgA + imgB 同时违规 ⇒ 两条 badCalls（`arg-1-array` + `arg-2-number`）；字符串占位 `'x,y'` 保持 `ok=true`；null / undefined / void 0 允许；成员访问 / 函数调用允许；多行 imgB 数字 ⇒ `arg-2-number`；resolve geometry / refGeometry 回归（`arg-2-string` / `arg-3-number`）；真实源码 ok 且调用方四个已登记函数；导出仍 63 且 `REGION_ENGINE_ARG_CHECKS` 不导出；usage 顺序 E70 < E71 < E44；§八 E71 整行含 `arg-1-<形态>`。
- 既有断言零改动（E57–E70 全部断言串保持）。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=735 FAIL=0**（E70 基线 709 / 0，+26 = 21.20 组）日志 `C:\Temp\ecclaw-verify\e71\selftest.txt`（19 B / 5EEEEC6C110871AD）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动；日志 `C:\Temp\ecclaw-verify\e71\e35.txt`（9023 B / BF748BF494C0176D））。

## 六、离线复核（已核验）

复核 `C:\Temp\ecclaw-verify\e71\verify71.cjs`（33790 B / 29A310AD608D8B34）→ `verify.json`（49430 B / B63A3A89BB992672）· `verify.txt`（3391 B / E7F1611DA791EA7B）：

**A. 引擎等价（8 例：7 合成 + 1 真实）**：8 / 8 逐字段相等（`engineEqual=true`、`engineUnequal=[]`）。

**B. 区域对象投影（4 例）**：全 `proj=true`（`regionProjectionAll=true`）。

**C. 8 对真实历史截图**：`realSameAsE70=8` —— e60 · e60i、e42 · e42i、e41 · e41i、e45 · e45i 与 E70 verify **逐项相等**。

**D. 调用点守卫检查（102 / 102、`allOk=true`）**：E66–E70 旧项（83）原样回归 + E71 新检查 19 项全 true（`imgAArrCaught` / `imgAObjCaught` / `imgANumCaught` / `imgABoolCaught` / `imgATplCaught` / `imgAReCaught` / `imgBArrCaught` / `imgBObjCaught` / `imgBNumCaught` / `imgBBoolCaught` / `imgBTplCaught` / `imgBReCaught` / `imgBothBadCaught` / `imgBNullOk` / `imgBUndefOk` / `imgBVoidOk` / `imgMemberOk` / `imgCallOk` / `imgMultiBCaught`；`commaInStrOk` 旧项仍 true）；`exportCount=63`；真实源码 `realBadCalls=[]`、`callers` 与 E70 一致。

## 七、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e71-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e71-audit`；`2026-12-27T18:33:28.6372440+08:00 → 2026-12-27T18:40:04.2651377+08:00` 约 6 分 36 秒（395.6 秒），退出码 0。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何：51 张 2522x1357（参考几何）⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`；干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`；交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`；内嵌门禁：out 99 / 0（baselineMatch true） · gui 219 / 0（baselineMatch true） · ecom 1574 / 0 / WARN 3（baselineMatch true）；产物：磁盘 Markdown == `renderMarkdown(report)`（17347 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 整行（true / true / true / true / true / true）；`e36-visual-audit.json` 143159 B / 204E1514428C55B7、`e36-visual-audit.md` 27158 B / DCB493D7515A64BC、`e2e-stdout.txt` 18303 B / 687B4B29F0ADAF65、`e2e-meta.txt` 86 B / 077EBC895A58F8E8。
- 含义：E71 只改静态守卫（内部冻结表加两条），真实界面态输出与 E70 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0，51 张 2522x1357）；零回归另由 §六 A / B / C 组覆盖。

## 八、边界与诚实清单

- 本轮只改**静态守卫**（`REGION_ENGINE_ARG_CHECKS` 续增 `diffNoiseRegions` 两条 + JSDoc / `usage()` / §八 文案）：判定、开关、分桶、`ok`、既有输出字段、E66–E70 全部 reason 与 Markdown 文案、`REGION_ENGINE_CALL_SHAPES` / `REGION_ENGINE_ARG_FORMS` 取值、导出数 63 均不变；`auditRegionEngineCallers` 不参与运行期判定。
- 仍是**零依赖文本启发式**（非 AST）：① imgA / imgB 只查字面量形态（array / object / number / boolean / template / regex），identifier / member / call 不判；② `string` 在 imgA / imgB 位置**仍放行**（被 E68 21.17 `commaInStr` 断言固定，既有断言不可改）；③ `null` / `undefined` / `void 0` 允许（早返回 null 语义）；④ 条件表达式 / 函数返回值 / 标签模板等复杂表达式不判；⑤ `resolveNoiseRegion` 的 geometry / refGeometry 与区域参数逻辑未动。
- 行为变化点：真实源码若把字面量 array / object / number / boolean / template / regex 传给 `diffNoiseRegions` 的 imgA / imgB，现在会记 badCalls（实测真实源码 0 新增问题、`ok=true` 且 `realBadCalls=[]`）。
- 矩形内 2431 px 盲区照旧；`page-packages-probe.png` 整页白名单照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E70 未提交改动 + 30 份未跟踪报告（ec-41…ec-70），本轮再新增 `ec-71-report.md`；HEAD `c6440b2`；② 零回归由 verify71（8 例等价 + 4 投影 + 8 对真实截图同 E70 + 102/102 检查）与 21.20 组、端到端分桶同基线覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e71\` 与 `C:\Temp\ecclaw-verify\e71-audit\`。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（158102 B / `9F95FA5B428FB169`）· `tools/e36-visual-audit-selftest.cjs`（201984 B / `DF6370911F2BB4F3`）· `tools/e35-data-selftest.cjs`（未动）
- 探针（改码前）：`C:\Temp\ecclaw-verify\e71\probe71-pre.cjs`（5531 B / 8412C8304D23DFA8）· `probe71-pre.json`（4003 B / A555E072E822E100）· `probe71-pre.txt`（1633 B / EC73595A85E57A02）· 改码后复跑 `probe71.cjs`（5482 B / 23BCB854BC5ADB43）· `probe71.json`（6637 B / 8101C7A0A9D5701B）· `probe71.txt`（1744 B / 181B9F8AA9AC337D）
- 离线复核：`C:\Temp\ecclaw-verify\e71\verify71.cjs`（33790 B / 29A310AD608D8B34）· `verify.json`（49430 B / B63A3A89BB992672）· `verify.txt`（3391 B / E7F1611DA791EA7B）· 自测日志 `selftest.txt`（19 B / 5EEEEC6C110871AD）· `e35.txt`（9023 B / BF748BF494C0176D）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §三十二 · `docs/relay/c46-gate-baseline.md` §九十三 · `task.md` 第二百九十二阶段 · `README.md` §5.284 · `handoff-ecclaw-ecommerce-e71-2026-12-27.md`（仓库根，gitignored）
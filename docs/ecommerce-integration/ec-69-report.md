# E69 报告：模板字面量插值内区域引擎调用扫描（maskJsForAudit 递归解析模板 + 插值表达式代码可见）

- 日期：2026-12-27 · 批次：E69 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e68-2026-12-27.md` §六 候选 5「真 AST 化评估」中可零依赖落地的一块「模板插值内调用扫描」· `docs/ecommerce-integration/ec-68-report.md`
- 工具：`tools/e36-visual-audit.cjs` 152662 B / `FD5481B359DD3DF5` · `tools/e36-visual-audit-selftest.cjs` 189580 B / `DAEE7C9F3E134DF7`

## 一、背景与目标

E67 的 `maskJsForAudit` 处理模板字面量时从反引号扫到下一个反引号、整段涂成空格，**不解析 `\${…}` 插值** —— 插值里的真实代码（含区域引擎调用）对 `auditRegionEngineCallers` 完全不可见：藏在模板插值里的未登记调用、参数个数 / 形态违规全被漏掉；已登记函数里若唯一调用点藏在插值里，还会被误报 `missing`（消费者「登记却无调用」）。改码前探针 `C:\Temp\ecclaw-verify\e69\probe69.cjs` 坐实 3 个漏检 + 1 个误报（A 未登记调用 `ok=true`、B 少参 `ok=true`、C 形态违规 `ok=true`、H 唯一调用误报 `missing`）。

E69（候选 5 中无需新增依赖的一块）把 `maskJsForAudit` 改成**递归扫描模板字面量**：只屏蔽模板文本与定界符（反引号 / `\${` / `}`），`\${…}` 插值表达式内的代码保持可见、其中注释 / 字符串 / 嵌套模板 / 正则再递归屏蔽（转义 `\${` 不算插值，无插值模板仍整体屏蔽）。`auditRegionEngineCallers` 判定逻辑零改动，自动看得见插值里的调用。不做真 AST（零新增 npm 依赖红线）。

## 二、改码前现状

改码前探针 `C:\Temp\ecclaw-verify\e69\probe69.cjs`（4375 B / 9941D2EC0F1E4822）→ `probe69.json`（2159 B / BF64E75604680CE6）· `probe69.txt`（1234 B / 65558B2441EB4D64）实测（`gapConfirmed=true`）：

| 项 | 值 |
|---|---|
| A 模板插值内未登记调用（sneaky 返回含插值的模板，插值里调用 resolveNoiseRegion） | `ok=true`、`unregistered=[]`（**漏检**） |
| B 模板插值内少参（同函数已有合法调用） | `ok=true`、`badCalls=[]`（**漏检**） |
| C 模板插值内形态违规（同函数已有合法调用） | `ok=true`、`badCalls=[]`（**漏检**） |
| H 已登记函数唯一调用点在模板插值里 | `ok=false`、`missing=["resolveNoiseRegion:resolveStatusBarRegion"]`（**误报**） |
| D 嵌套模板插值内调用 | `ok=false`、`unregistered=["sneaky2:resolveNoiseRegion"]`（旧实现因提前遇到内层反引号而**偶然**暴露） |
| E / F / G 无插值模板、转义 `\${`、插值内注释 / 字符串假调用 | 全部 `ok=true`（应保持屏蔽） |
| 真实源码 | `ok=true`、`badCalls=0`、`unregistered=0`、`missing=0`，调用方四个已登记函数 |
| 元信息 | `exportCount=63`、`hasArgForms=true`、`toolHash=149916 B / D0CC3D44C60353FF`、`toolLines=2826` |

## 三、方案对比与裁决

| 方案 | 做法 | 结论 |
|---|---|---|
| A 保持现状，登记为已知边界 | 模板字面量整段屏蔽 | 不采纳：守卫可被模板插值绕过，漏检已坐实且修复代价可逆（纯静态屏蔽器 + 已有判定逻辑复用） |
| **B 模板字面量递归解析（本轮落地）** | `maskJsForAudit` 拆成 `skipLineComment` / `skipBlockComment` / `skipString` / `skipRegexOrSlash` / `scanTemplate` / `scanCode`：模板内文本与定界符涂空；`\${` 处进入 `scanCode(start, true)`（花括号深度计数，配对的 `}` 涂空）⇒ 表达式代码保持可见、其中注释 / 字符串 / 嵌套模板 / 正则仍递归屏蔽；转义 `\${` 跳过两字符不算插值；`auditRegionEngineCallers` 零改动 | **采纳**：4 个案例一次补齐；零运行期行为改动（屏蔽器只服务静态扫描）；正反例在自测 21.18 组与离线复核 verify69 各跑一遍 |
| C 引入真 AST 解析器（acorn 等） | 语法树级精确解析模板插值 | 不采纳：零新增 npm 依赖红线；Node 无内置 JS parser，vendored parser 体积大，不是最小闭环（仍列下一棒候选 5） |
| D 仅文档 | 把模板插值盲区登记为已知边界 | 不采纳：漏检已坐实且修复代价可逆 |

## 四、改动明细

`tools/e36-visual-audit.cjs`（149916 B / `D0CC3D44C60353FF` → 152662 B / `FD5481B359DD3DF5`，2871 行）：

- 重写 `maskJsForAudit(src)`：新增内部辅助 `skipLineComment` / `skipBlockComment` / `skipString` / `skipRegexOrSlash` / `scanTemplate` / `scanCode`（均不导出）；`scanCode(start, stopAtBrace)` 顺序跳过注释 / 字符串 / 模板 / 正则（正则 vs 除法沿用「前一个非空白字符 + `kwBeforeRegex` 关键字」启发式），`stopAtBrace=true` 时维护 `braceDepth`、在配对的 `}` 处涂空并返回；`scanTemplate(i)` 涂空起始反引号，遇 `\` 跳过两字符（转义 `\${` 不算插值），遇 `\${` 涂空 `\${` 两字符后转 `scanCode(j + 2, true)`，遇反引号涂空并返回；无插值模板整段涂空（同旧行为）；嵌套模板递归处理（修掉旧实现「模板里出现内层反引号就提前结束模板」的边界）。
- `auditRegionEngineCallers(src)` 判定逻辑零改动（仅 JSDoc 追加 E69 说明行）；`module.exports` 不变（导出仍 **63**）。
- §八 诚实口径在 E68 整行之后（E44 行之前）新增 E69 整行；`usage()` 在 E68 段与 E44 段之间新增「口径（E69 模板插值内调用扫描）」2 行 + 空行。

`tools/e36-visual-audit-selftest.cjs`（183796 B / `7B7CBA3817B4F563` → 189580 B / `DAEE7C9F3E134DF7`，2319 行）：

- 在 21.17 组之后新增第 **21.18** 组（自包含块，**16 条**断言）：模板插值内未登记调用 ⇒ `unregistered` 指认 sneaky；插值内少参 ⇒ `too-few-args`；插值内形态违规 ⇒ `region-arg-string`；嵌套模板插值内调用 ⇒ sneaky2；插值内箭头函数块体（嵌套花括号）⇒ sneaky3；已登记函数唯一调用点在插值里 ⇒ 不再误报 `missing`；无插值模板假调用仍屏蔽；转义 `\${` 仍屏蔽；插值内字符串 / 注释假调用仍屏蔽；插值内嵌套花括号（数组 + 对象字面量）合法调用不误报；插值内嵌套模板文本假调用被屏蔽；正则中反引号不被当模板起点（正则 / 除法屏蔽不受影响）；真实源码 `ok=true` 且调用方仍为四个已登记函数；`usage()` 顺序 E68 < E69 < E44；§八 E69 整行含 `maskJsForAudit`；导出数仍为 63。
- 既有断言零改动（E57–E68 全部断言串保持）。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=684 FAIL=0**（E68 基线 668 / 0，+16 = 21.18 组）日志 `C:\Temp\ecclaw-verify\e69\selftest.txt`（19 B / B884142C7EC4AAC4）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动；日志 `C:\Temp\ecclaw-verify\e69\e35.txt`（9023 B / BF748BF494C0176D））。

## 六、离线复核（已核验）

复核 `C:\Temp\ecclaw-verify\e69\verify69.cjs`（26706 B / 0009711B5C5B7042）→ `verify.json`（29630 B / A019B4F6596BE7CB）· `verify.txt`（2610 B / AE933EA3461B182C）：

**A. 引擎等价（8 例：7 合成 + 1 真实）**：8 / 8 逐字段相等（`engineEqual=true`、`engineUnequal=[]`；真实 e60 `page-chat.png`）。

**B. 区域对象投影（4 例）**：全 `proj=true`（参考 / 缺参、2522×1518、2520×1577、自定义 `{1,2,10,20}@2520×1577`）。

**C. 8 对真实历史截图**：`realSameAsE68=8` —— e60 · e60i（2522×1357）、e42 · e42i（2522×1518，sbAdapted 12/12 · 3/3）、e41 · e41i 与 e45 · e45i（2520×1577，sbAdapted 12/12 · 3/3）与 E68 verify **逐项相等**（known 2/4、bar 2/3、content 10/0）。

**D. 模板插值内调用扫描校验（63 / 63、`allOk=true`）**：E66 / E67 / E68 旧项原样回归 + E69 新检查 12 项全 true（`tplUnregCaught` / `tplFewCaught` / `tplBadFormCaught` / `tplNestedCaught` / `tplBraceCaught` / `tplOnlyOk` / `tplPlainMasked` / `tplEscapedMasked` / `tplCommentMasked` / `tplObjBraceOk` / `tplInnerTplMasked` / `tplRegexOk`）；`exportCount=63`；真实源码 `realBadCalls=[]`、`callers` 与 E68 一致（`resolveNoiseRegion: ["resolveNoiseRegions","resolveStatusBarRegion"]`、`diffNoiseRegions: ["classifyNoiseRegions","diffWithinRect"]`）。

## 七、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e69-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e69-audit`；`2026-12-27T08:48:58.557Z → 2026-12-27T08:54:46.512Z` 约 5 分 48 秒（JSON 内 348 秒；进程墙钟 `2026-12-27T16:48:58.4342135+08:00 → 2026-12-27T16:55:01.7290277+08:00`，363.3 秒），退出码 0。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 当轮几何：51 张 PNG 全为 **2522x1357×51（参考几何）** ⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`（干净 12 张 details `geometryFallback: false`、交互 3 张 `geometryFallback: false`，`undefined` 字段 0 处）。
- 干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`。
- 交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`。
- 内嵌门禁：out 99 / 0 · gui 219 / 0 · ecom 1574 / 0 / WARN 3，三者 `baselineMatch: true` ×3、退出码 0。
- 产物：磁盘 Markdown == `renderMarkdown(report)`（16494 字符，true）；Markdown 实际未适配提示行 0 行；§八 同时含 E66 · E67 · E68 · E69 整行（true / true / true / true）；`e36-visual-audit.json` 143164 B / 9663564C6616F0E2、`e36-visual-audit.md` 25813 B / 8C09BA0D35B6A4C3、`e2e-stdout.txt` 18303 B / 8714BD6705469AF3、`e2e-meta.txt` 96 B / D0E4F19C636DCD55。
- 含义：E69 只改静态屏蔽器，真实界面态输出与 E68 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0，51 张 2522×1357）；零回归另由 §六 A / B / C 组覆盖。

## 八、边界与诚实清单

- 本轮只改**静态屏蔽器**（`maskJsForAudit` 模板分支递归化）+ 口径 / JSDoc；`auditRegionEngineCallers` 的判定、开关、分桶、`ok`、既有输出字段、既有 Markdown 文案、`REGION_ENGINE_CALL_SHAPES` / `REGION_ENGINE_ARG_FORMS` 取值、导出数（63）均不变；`auditRegionEngineCallers` 不参与运行期判定（离线复核 C 组 8 对与 E68 逐项相等、端到端分桶与 E68 基线一致即证）。
- 屏蔽器仍是**零依赖文本启发式**（非 AST）：① 模板插值内的表达式按代码扫描，其中注释 / 字符串 / 嵌套模板 / 正则被屏蔽，标点与标识符保留；② 正则 vs 除法仍是「前一个非空白字符 + `kwBeforeRegex` 关键字」启发式（`}` / `)` 之后的 `/` 沿用 E67 边界）；③ 标签模板（tagged template）不特殊处理，按普通模板解析；④ 未插值的模板整体屏蔽、转义 `\${` 不算插值；⑤ 跨实参位置形态校验与复杂表达式形态（条件表达式 / `void 0` / 函数返回值）仍不判（真 AST 化仍为候选 5）。
- 行为变化点：真实源码若在模板插值里调用区域引擎，现在会被计入 `callers` / `badCalls` / `unregistered`（实测真实源码 0 新增问题、`ok=true`）；旧实现「模板里嵌套反引号会提前结束模板」的误判一并消除。
- 矩形内 2431 px 盲区照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E68 未提交改动 + 28 份未跟踪报告（ec-41…ec-68），本轮再新增 `ec-69-report.md`；HEAD `c6440b2`；② 零回归由 verify69（8 例等价 + 4 投影 + 8 对真实截图同 E68 + 63/63 检查）与 21.18 组、端到端分桶同基线覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e69\` 与 `C:\Temp\ecclaw-verify\e69-audit\`。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（152662 B / `FD5481B359DD3DF5`）· `tools/e36-visual-audit-selftest.cjs`（189580 B / `DAEE7C9F3E134DF7`）· `tools/e35-data-selftest.cjs`（未动）
- 探针（改码前）：`C:\Temp\ecclaw-verify\e69\probe69.cjs`（4375 B / 9941D2EC0F1E4822）· `probe69.json`（2159 B / BF64E75604680CE6）· `probe69.txt`（1234 B / 65558B2441EB4D64）
- 离线复核：`C:\Temp\ecclaw-verify\e69\verify69.cjs`（26706 B / 0009711B5C5B7042）· `verify.json`（29630 B / A019B4F6596BE7CB）· `verify.txt`（2610 B / AE933EA3461B182C）· 自测日志 `selftest.txt`（19 B / B884142C7EC4AAC4）· `e35.txt`（9023 B / BF748BF494C0176D）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §三十 · `docs/relay/c46-gate-baseline.md` §九十一 · `task.md` 第二百九十阶段 · `README.md` §5.282 · `handoff-ecclaw-ecommerce-e69-2026-12-27.md`（仓库根，gitignored）

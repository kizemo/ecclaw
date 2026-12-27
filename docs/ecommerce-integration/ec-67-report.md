# E67 报告：区域引擎调用点守卫语义升级（字面量屏蔽 + 括号配对作用域树 + 参数形态校验 badCalls）

- 日期：2026-12-27 · 批次：E67 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e66-2026-12-27.md` §六 候选 5「调用点守卫的语义升级」· `docs/ecommerce-integration/ec-66-report.md`
- 工具：`tools/e36-visual-audit.cjs` 144692 B / `C47F98506479DAA7` · `tools/e36-visual-audit-selftest.cjs` 176185 B / `9C7A94D13CBA15C4`

## 一、背景与目标

E66 的 `auditRegionEngineCallers(src)` 是纯文本按行切段：以顶格 `function name(` 为函数段边界。它有三类已知短板，改码前探针 `C:\Temp\ecclaw-verify\e67\probe67.cjs` 全部坐实：① **字面量误报** —— 字符串 / 模板字面量里出现的 `diffNoiseRegions(` 文本会被当成真实调用（`stringLiteralTopLevel` 返回 `ok:false`，误报 `(top-level)` L5）；② **新语法形态漏检** —— 已登记函数内的命名箭头函数或对象方法里偷调引擎时，调用被归到外层已登记顶层函数 ⇒ `ok:true` 不报警（`namedArrowInRegistered` 应指认 `inner`、`objMethodInRegistered` 应指认 `sneaky`，均漏检）；③ **不看参数形态** —— 少传区域参数（`diffNoiseRegions(a, b)`）或区域参数为 `null` 字面量时仍 `ok:true`。

E67（候选 5）把守卫升级为：**先屏蔽字面量**（注释 / 字符串 / 模板 / 正则 ⇒ 等长空格，偏移与行号不变）→ **括号配对的命名作用域树**（function 声明 / `const·let·var` 命名箭头块体与表达式体 / 对象方法简写 / 对象属性函数 `name: function(...)`；未命名箭头归外层命名作用域）→ **调用点归最内层命名作用域**并与 `REGION_ENGINE_CONSUMERS` 登记比对 → 新增冻结常量 `REGION_ENGINE_CALL_SHAPES` 做**参数形态校验**（`badCalls`）。既有判定、开关、分桶、`ok`、输出字段、E66 既有 Markdown 文案全部保留。

## 二、改码前现状

改码前探针 `C:\Temp\ecclaw-verify\e67\probe67.cjs`（2929 B / `E35D5C9A44F6628E`）→ `probe67.json`（2284 B / `AB7682DF38E3E2B2`）· `probe67.txt`（504 B / `CD6777D1BC466D20`）实测：

| 项 | 值 |
|---|---|
| 已登记函数内命名箭头块体调用 | `ok=true`、`unreg=[]`（**漏检**；应指认 `inner`） |
| 已登记函数内对象方法调用 | `ok=true`、`unreg=[]`（**漏检**；应指认 `sneaky`） |
| 顶层字符串字面量里的 `diffNoiseRegions(` 文本 | `ok=false`、`unreg=[{"engine":"diffNoiseRegions","fn":"(top-level)","line":5}]`（**误报**） |
| `diffNoiseRegions(a, b)` 少传区域参数 | `ok=true`、`unreg=[]`（未校验） |
| `resolveNoiseRegion(null, g)` 区域参数为 `null` 字面量 | `ok=true`、`unreg=[]`（未校验） |
| 真实源码 | `ok=true`、`unreg=[]`、`badCallsField=false`（无 `badCalls` 字段） |
| 元信息 | `hasAuditFn=true`、`hasShapeTable=false`、`exportCount=61`、`toolHash=3E5051550FEBA6D4`、`toolBytes=136297` |

## 三、方案对比与裁决（推荐 B，本轮落地）

| 方案 | 做法 | 结论 |
|---|---|---|
| A 只补参数形态校验 | 保留 E66 按行切段，仅加实参个数 / 区域参数检查 | 不采纳：字面量误报与箭头 / 对象方法漏检仍在 |
| **B 字面量等长屏蔽 + 括号配对作用域树 + 形态表 badCalls（本轮落地）** | 零依赖纯文本词法屏蔽（等长空格、保留换行）→ `findCloseForAudit` 括号配对 → `collectCallScopes` 收集命名作用域区间 → `splitCallArgsForAudit` 顶层逗号切实参 → 新冻结常量 `REGION_ENGINE_CALL_SHAPES` 校验并记 `badCalls`；`ok = unregistered ∧ missing ∧ badCalls 三者皆空` | **采纳**：三类短板一次补齐；零运行期行为改动（不参与判定）；正反例可同时在自测 21.16 组与离线复核 verify67 各跑一遍 |
| C 引入真 AST 解析器（acorn 等） | 语法树级精确归属 | 不采纳：零新增 npm 依赖红线；工具为自研单文件，且文本启发式 + 真实源码扫描兜底已满足守卫目标 |
| D 仅屏蔽字面量，不做作用域树 | 把注释 / 字符串 / 模板替换空格后沿用 E66 切段 | 不采纳：命名箭头 / 对象方法 / 属性函数仍归外层函数，漏检仍在 |

## 四、改动明细

`tools/e36-visual-audit.cjs`（136297 B / `3E5051550FEBA6D4` → 144692 B / `C47F98506479DAA7`）：

- 新增冻结常量 `REGION_ENGINE_CALL_SHAPES`（紧跟 `REGION_ENGINE_CONSUMERS` 之后、`resolveNoiseRegion` 之前）：`resolveNoiseRegion: { minArgs: 1, maxArgs: 3, regionArg: 0 }`（区域参数 = 第 1 参）、`diffNoiseRegions: { minArgs: 3, maxArgs: 3, regionArg: 2 }`（恰 3 实参、区域参数 = 第 3 参）；外层对象与两条目均 `Object.freeze`。
- 新增 `maskJsForAudit(src)`：把 `//` 行注释、`/* */` 块注释、单 / 双引号字符串、模板字面量（含 `${}` 整体）与正则字面量替换为**等长空格**（保留换行 ⇒ 偏移与行号不变）。
- 新增 `findCloseForAudit(masked, openIdx)`：在屏蔽后的源码里从 `openIdx` 起做括号配对，返回配对闭括号下标（找不到则返回末位）。
- 新增 `collectCallScopes(masked)`：收集命名作用域区间 —— `function` 声明 / 命名函数表达式、`const/let/var` 命名箭头（块体与表达式体）、对象方法简写 `name(a, b) { ... }`、对象属性函数 `name: function(...) { ... }`；未命名箭头（如 `.map((r) => ...)`）不单独成作用域、归外层命名作用域。
- 新增 `splitCallArgsForAudit(masked, openIdx, closeIdx)`：按顶层逗号切分实参文本（小括号 / 方括号 / 花括号内逗号不切），支持多行调用与嵌套字面量实参。
- 重写 `auditRegionEngineCallers(src)`：先屏蔽 → 定位 `engine + '('` 调用点（跳过定义行）→ 归属**最内层**命名作用域（否则 `(top-level)`）→ 与 `REGION_ENGINE_CONSUMERS` 比对得 `unregistered` / `missing`（E66 语义保留）；再对每个调用点按 `REGION_ENGINE_CALL_SHAPES` 校验：实参个数 `< minArgs` ⇒ `too-few-args`、`> maxArgs` ⇒ `too-many-args`、区域参数为字面量 `null` ⇒ `null-region-arg`、字面量 `undefined` ⇒ `undefined-region-arg`，记入 `badCalls: [{engine, fn, line, reason}]`；返回 `{ ok, callers, unregistered, missing, badCalls }`，`ok = unregistered.length === 0 && missing.length === 0 && badCalls.length === 0`。
- §八 诚实口径在 E66 行后新增 E67 整行；`usage()` 在 E66 段与 E44 之间新增「口径（E67 调用点守卫语义升级）」2 行 + 空行；`module.exports` 新增 `REGION_ENGINE_CALL_SHAPES`（导出 61 → 62）。

`tools/e36-visual-audit-selftest.cjs`（167988 B / `1AB8259621A7DC80` → 176185 B / `9C7A94D13CBA15C4`）：

- 新增第 **21.16** 组（自包含块，**18 条**断言）：形态表导出且外层与条目均冻结；形态表取值（resolveNoiseRegion 1–3 实参 / regionArg 0；diffNoiseRegions 恰 3 实参 / regionArg 2）；真实源码 `ok=true`、`badCalls` 空、四个已登记调用方不变；基线合成 `ok=true`；已登记函数内命名箭头块体 ⇒ `unregistered` 指认 `inner`；未命名箭头回调归外层 ⇒ `ok=true`；顶层命名箭头表达式体 ⇒ 指认 `sneakyExpr`；对象方法 ⇒ 指认 `sneaky`；属性函数 `sneakyFn: function(...)` ⇒ 指认 `sneakyFn`；字符串 / 模板字面量假调用被屏蔽 ⇒ `ok=true`；花括号配对（嵌套块后仍归 `sneakyOuter`；函数结束后顶层调用归 `(top-level)`）；`diffNoiseRegions` 2 实参 ⇒ `too-few-args`；`resolveNoiseRegion(null, g)` ⇒ `null-region-arg`；`resolveNoiseRegion` 4 实参 ⇒ `too-many-args`；`diffNoiseRegions(a, b, undefined)` ⇒ `undefined-region-arg`；多行调用 + 嵌套花括号实参正确切分 ⇒ 不误判 `badCalls`；`usage()` 顺序 E66 < E67 < E44；Markdown 诚实口径含 E67 整行（`badCalls`）。
- 既有断言零改动（E57–E66 全部断言串保持）。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=645 FAIL=0**（E66 基线 627 / 0，+18 = 21.16 组）日志 `C:\Temp\ecclaw-verify\e67\selftest.txt`（19 B / `48ED7115A23BD35F`）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动，`e35-data-selftest.cjs` 5642 B / `5CB15836ABCA48EF`；日志 `e35selftest.txt` 9023 B / `BF748BF494C0176D`）。

## 六、离线复核（已核验）

复核 `C:\Temp\ecclaw-verify\e67\verify67.cjs`（17117 B / `7AB5098EC5333063`）→ `verify.json`（14158 B / `A5C7F951CE7C4C0F`）· `verify.txt`（1804 B / `B643889DD86AD760`）：

**A. 引擎等价（8 例：7 合成 + 1 真实）**：8 / 8 逐字段相等（`engineEqual=true`、`engineUnequal=[]`；真实 e60 `page-chat.png` 2431 / 2431 / 0 / true）。

**B. 区域对象投影（4 例）**：全 `proj=true`（参考 / 缺参、2522×1518、2520×1577、自定义 `{1,2,10,20}@2520×1577`）。

**C. 8 对真实历史截图**：`realSameAsE66=8` —— e60 · e60i（2522×1357）、e42 · e42i（2522×1518，sbAdapted 12/12 · 3/3）、e41 · e41i 与 e45 · e45i（2520×1577，sbAdapted 12/12 · 3/3）与 E66 verify **逐项相等**（known 2/4、bar 2/3、content 10/0）。

**D. 调用点守卫（`e67.checksCount=26`、`allOk=true`）**：E66 回归 7 项全 true（`cleanOk / sneakyCaught / missingCaught / defOnlyOk / commentOk / topLevelCaught / nilSafe`）+ E67 升级 19 项全 true（`shapesFrozen / shapesValues / realOk / realCallers / arrowCaught / anonArrowOk / exprArrowCaught / methodCaught / propFnCaught / strMaskedOk / blockScopes / badFew / badNull / badMany / badUndef / multiLineOk / usageOk / caveatOk / exportOk`）；真实源码 `realCallers = {"resolveNoiseRegion":["resolveNoiseRegions","resolveStatusBarRegion"],"diffNoiseRegions":["diffWithinRect","classifyNoiseRegions"]}`、`realBadCalls=[]`。

## 七、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e67-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e67-audit`；`2026-12-27T07:59:11.618Z → 2026-12-27T08:05:12.679Z` 约 6 分 1 秒（361 秒；进程墙钟 `2026-12-27 15:59:11 → 2026-12-27 16:05:29`，378 秒），退出码 0；跑后 `Get-Process ecclaw` 0、端口 9415 无孤儿连接。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 当轮几何：51 张 PNG 全为 **2522×1357（参考几何）** ⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback` 0（干净 12 张 details `geometryFallback: false`、交互 3 张 `geometryFallback: false`，无 `undefined` 字段）。
- 干净态（vs 有数据态）：known 2（`page-desktop.png` · `page-packages.png`）/ bar 2（`page-chat.png` · `page-help.png`）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`。
- 交互态（vs 有数据态）：known 4（`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`）/ bar 3（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`。
- 内嵌门禁：out **99 / 0** · gui **219 / 0** · ecom **1574 / 0 / WARN 3**，三者 `baselineMatch: true`、退出码 0。
- 产物：磁盘 Markdown == `renderMarkdown(report)`（15634 字符，true）；Markdown 无「未适配」提示行（`fallback 0`）；§八 同时含 E66 与 E67 整行；`e36-visual-audit.json` 143162 B / `6B304DAABD23CF71`、`e36-visual-audit.md` 24305 B / `F21711EE351547DB`、`e2e.txt` 18303 B / `2E131D1E27FD5161`。
- 含义：E67 只升级静态守卫函数并新增只读常量，真实界面态输出与 E66 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0，51 张 2522×1357）；零回归另由 §六 A/B/C 组覆盖。

## 八、边界与诚实清单

- 本轮只改**静态守卫**（`auditRegionEngineCallers` + `REGION_ENGINE_CALL_SHAPES`）：判定、开关、分桶、`ok`、输出字段、既有 Markdown 文案不变；`auditRegionEngineCallers` 不参与运行期判定（离线复核 C 组 8 对与 E66 逐项相等、端到端分桶与 E66 基线一致即证）。
- 守卫仍是**零依赖文本启发式**（非 AST）：① 正则字面量按前导字符判别，为启发式；② 模板字面量整体屏蔽（含 `${}` 内插值中的真实调用不扫描）；③ 表达式体箭头的作用域结尾以行尾 / 顶层 `;` `,` `)` 截断；④ 对象属性函数 `name: function(...)` 为启发式匹配；⑤ 未命名箭头不单独成作用域、归外层命名作用域；⑥ 参数形态只查实参个数与区域参数是否**字面量** `null` / `undefined`（传字符串、空对象或变量仍放行）。
- 矩形内 2431 px 盲区照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E66 未提交改动 + 26 份未跟踪报告（ec-41…ec-66），本轮再新增 `ec-67-report.md`；HEAD `c6440b2`；② 零回归由 verify67（8 例等价 + 4 投影 + 8 对真实截图同 E66）与 21.16 组、端到端分桶同基线覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e67\` 与 `C:\Temp\ecclaw-verify\e67-audit\`。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（144692 B / `C47F98506479DAA7`）· `tools/e36-visual-audit-selftest.cjs`（176185 B / `9C7A94D13CBA15C4`）· `tools/e35-data-selftest.cjs`（5642 B / `5CB15836ABCA48EF`，未动）
- 探针（改码前）：`C:\Temp\ecclaw-verify\e67\probe67.cjs`（2929 B / `E35D5C9A44F6628E`）· `probe67.json`（2284 B / `AB7682DF38E3E2B2`）· `probe67.txt`（504 B / `CD6777D1BC466D20`）
- 离线复核：`C:\Temp\ecclaw-verify\e67\verify67.cjs`（17117 B / `7AB5098EC5333063`）· `verify.json`（14158 B / `A5C7F951CE7C4C0F`）· `verify.txt`（1804 B / `B643889DD86AD760`）· 自测日志 `selftest.txt`（19 B / `48ED7115A23BD35F`）· `e35selftest.txt`（9023 B / `BF748BF494C0176D`）· 补丁脚本 `patch67.cjs`（13118 B / `EFD1CB6527AFAE06`）· `patch67b.cjs`（10480 B / `5DC546F09D63F11D`）· 端到端摘要 `final-digest.cjs`（4656 B / `2C6FA7FCDB96F097`）→ `digest.txt`（1174 B / `456B574BFFF4BAFB`）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §二十八 · `docs/relay/c46-gate-baseline.md` §八十九 · `task.md` 第二百八十八阶段 · `README.md` §5.280 · `handoff-ecclaw-ecommerce-e67-2026-12-27.md`（仓库根，gitignored）

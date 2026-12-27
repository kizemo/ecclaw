# E70 报告：区域引擎调用点实参形态校验扩展（unary void 表达式 + resolveNoiseRegion 的 geometry / refGeometry 位置）

- 日期：2026-12-27 · 批次：E70 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e69-2026-12-27.md` §六 候选 5「真 AST 化评估」可零依赖落地部分「跨实参位置形态校验 / 复杂表达式形态 void 0」· `docs/ecommerce-integration/ec-69-report.md`
- 工具：`tools/e36-visual-audit.cjs` 156013 B / `305FC6EAFD59B3C1` · `tools/e36-visual-audit-selftest.cjs` 196018 B / `F52AFBB2A7AB9A8E`

## 一、背景与目标

E68 的参数形态校验只看**区域参数**（resolveNoiseRegion 第 1 参 / diffNoiseRegions 第 3 参）。两处缺口：① `resolveNoiseRegion` 的 geometry（第 2 参）/ refGeometry（第 3 参）传字符串 / 数字 / 布尔 / 数组 / 模板 / 正则时，运行期经 `geometry || 默认` 进入运算后 `g.width` 为 `undefined` ⇒ 坐标算出 `NaN` 而静默失效，静态守卫却放行；② 区域参数传 unary `void` 表达式（`void 0` 等，恒为 undefined）被 `classifyRegionArgForm` 归为 identifier，绕过 E68 禁用表。改码前探针 `C:\\Temp\\ecclaw-verify\\e70\\probe70-pre.cjs` 坐实 10 个漏检（A–J：geometry / refGeometry 六型字面量 8 例 + 两处 void 0）。

E70（候选 5 中无需新增依赖的一块）补两块：`classifyRegionArgForm` 识别 unary void ⇒ 新形态 `void`，区域参数为 void 时 `auditRegionEngineCallers` 记 `badCalls` reason `region-arg-void`（`REGION_ENGINE_ARG_FORMS` 取值不变）；新增内部冻结常量 `REGION_ENGINE_ARG_CHECKS`（不导出），只查 `resolveNoiseRegion` 的 geometry（第 2 参）/ refGeometry（第 3 参）字面量形态，命中记 `arg-2-<形态>` / `arg-3-<形态>`。`null` / `undefined` 允许（运行期 `||` 回退默认）；对象 / 标识符 / 调用 / 成员访问不判。不做真 AST（零新增 npm 依赖红线）。

## 二、改码前现状

改码前探针 `C:\\Temp\\ecclaw-verify\\e70\\probe70-pre.cjs`（4720 B / 610B9564B18F1779）→ `probe70-pre.json`（2587 B / BB2B96D1397CB7ED）· `probe70-pre.txt`（1250 B / 94D486C4F8732872）实测（`gapConfirmed=true`；旧版工具 152662 B / FD5481B359DD3DF5 / 2871 行、`exportCount=63`、`hasArgChecks=false`）：

| 项 | 值 |
|---|---|
| A geometry 传字符串 `'g'` | `ok=true`、`badCalls=[]`（**漏检**） |
| B geometry 传数字 `0` | `ok=true`、`badCalls=[]`（**漏检**） |
| C refGeometry 传字符串 `'r'` | `ok=true`、`badCalls=[]`（**漏检**） |
| D 区域参数传 `void 0`（resolve） | `ok=true`、`badCalls=[]`（**漏检**） |
| E 区域参数传 `void 0`（diff） | `ok=true`、`badCalls=[]`（**漏检**） |
| F geometry 传数组 `[]` | `ok=true`、`badCalls=[]`（**漏检**） |
| G geometry 传布尔 `true` | `ok=true`、`badCalls=[]`（**漏检**） |
| H geometry 传模板 | `ok=true`、`badCalls=[]`（**漏检**） |
| I geometry 传正则 `/g/` | `ok=true`、`badCalls=[]`（**漏检**） |
| J refGeometry 传数字 `2522` | `ok=true`、`badCalls=[]`（**漏检**） |
| K geometry 传 `null`（回退默认） | `ok=true`（应保持允许） |
| L geometry 传对象字面量 | `ok=true`（应保持允许） |
| M 标识符 `voidx` | `ok=true`（不应误判 void） |
| N 注释后 `void 0` | `ok=true`（**漏检**，改码后应识别为 void） |
| 真实源码 | `ok=true`、`badCalls=0`、`unregistered=0`、`missing=0`，调用方四个已登记函数 |

## 三、方案对比与裁决

| 方案 | 做法 | 结论 |
|---|---|---|
| A 保持现状，登记为已知边界 | 只查区域参数 | 不采纳：10 个漏检已坐实且修复代价可逆（纯静态形态表 + 分类器加一个关键字分支） |
| **B 分类器增 void + 内部冻结表查 geometry / refGeometry（本轮落地）** | `classifyRegionArgForm` 标识符分支识别 `void` ⇒ `void`（void 0 / void(0) / void x / 注释后 void 0；`voidx` 不误判）；audit 在区域参数 `form === 'void'` 时记 `region-arg-void`；新增内部冻结常量 `REGION_ENGINE_ARG_CHECKS`（`resolveNoiseRegion` 两条：`index 1 geometry` / `index 2 refGeometry`，禁 array / string / number / boolean / template / regex），命中记 `arg-2-<形态>` / `arg-3-<形态>` | **采纳**：10 个漏检一次补齐；零运行期行为改动；不动 `REGION_ENGINE_ARG_FORMS` 取值（保 21.17 断言）与导出数 63；正反例在自测 21.19 组与离线复核 verify70 各跑一遍 |
| C 引入真 AST 解析器（acorn 等） | 语法树级精确解析 | 不采纳：零新增 npm 依赖红线；Node 无内置 JS parser，vendored parser 体积大，不是最小闭环（列下一棒候选 5） |
| D 仅文档 | 登记为已知边界 | 不采纳：漏检已坐实且修复代价可逆 |

**范围裁决（为何 diffNoiseRegions 的 imgA / imgB 本轮不纳入）**：① 运行期 `diffNoiseRegions` 开头 `if (!imgA || !imgB || ...) return null` 早返回，传 `null` / `undefined` 是合法语义；② E68 的 21.17 组 `commaInStr` 断言用字符串 `'x,y'` 占位测「字符串内逗号不切分」并期望 `ok=true` / `badCalls=0` —— 若把 imgB 的 string 形态纳入禁用表，该既有断言会失败，违反「既有断言零改动」；③ 所以本轮只查 `resolveNoiseRegion` 的 geometry / refGeometry 两个位置，`diffNoiseRegions` 的 img 位置与其余实参位置列为下一棒候选。

## 四、改动明细

`tools/e36-visual-audit.cjs`（152662 B / `FD5481B359DD3DF5` → 156013 B / `305FC6EAFD59B3C1`，2899 行）：

- 紧跟 `REGION_ENGINE_ARG_FORMS` 之后新增内部冻结常量 `REGION_ENGINE_ARG_CHECKS`（不导出）：`resolveNoiseRegion: [ { index:1, name:'geometry', forbiddenForms:['array','string','number','boolean','template','regex'] }, { index:2, name:'refGeometry', forbiddenForms:[...] } ]`；外层、条目、forbiddenForms 数组均 `Object.freeze`；注释写明 `null` / `undefined` 允许（回退默认）与 `diffNoiseRegions` 的 img 位置本轮不纳入。
- `classifyRegionArgForm` 标识符分支新增 `if (id === 'void') return 'void'`（`void 0` / `void(0)` / `void someVar` / 注释后 `void 0` 均归 void；`voidx` 等标识符不受影响）；JSDoc 形态列表补 `void`。
- `auditRegionEngineCallers(src)`：区域参数形态判定改为 `if (form === 'void')` 先记 `badCalls` `{engine, fn, line, reason:'region-arg-void'}`，否则沿用 `REGION_ENGINE_ARG_FORMS` 禁用表判 `region-arg-<形态>`；else 分支末尾新增按 `REGION_ENGINE_ARG_CHECKS[engine]` 遍历 —— 取 `argSpans[chk.index]`（实参存在才查）→ `classifyRegionArgForm` → 命中 `chk.forbiddenForms` 记 `badCalls` `{..., reason:'arg-' + (chk.index + 1) + '-' + f}`；只在参数个数校验通过（else 分支）时检查；`ok` 公式不变；JSDoc 追加 E70 说明。
- `usage()` 在 E69 段与 E44 段之间新增「口径（E70 跨实参位置形态与 void 校验）」2 行 + 空行；§八 在 E69 整行之后（E44 行之前）新增 E70 整行；`module.exports` 不变（导出仍 **63**）。

`tools/e36-visual-audit-selftest.cjs`（189580 B / `DAEE7C9F3E134DF7` → 196018 B / `F52AFBB2A7AB9A8E`，2375 行）：

- 在 21.18 组之后新增第 **21.19** 组（自包含块，**25 条**断言）：区域参数 `void 0`（resolve / diff）⇒ `region-arg-void`；`void(0)` / `void someVar` / 注释后 `void 0` 同归 void；`voidx` 不误判；geometry 六型字面量（string / number / boolean / array / template / regex）⇒ `arg-2-<形态>`；refGeometry 传字符串 / 数字 ⇒ `arg-3-string` / `arg-3-number`；geometry 传 null / undefined / 对象字面量 / 函数调用 / void 0 均允许；多行 geometry 字符串仍 ⇒ `arg-2-string`；geometry 与 refGeometry 同时违规 ⇒ 两条 badCalls（`arg-2-string` + `arg-3-number`）；真实源码 ok 且调用方四个已登记函数；导出仍 63 且 `REGION_ENGINE_ARG_CHECKS` 不导出；usage 顺序 E69 < E70 < E44；§八 E70 整行含 `REGION_ENGINE_ARG_CHECKS`。
- 既有断言零改动（E57–E69 全部断言串保持）。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=709 FAIL=0**（E69 基线 684 / 0，+25 = 21.19 组）日志 `C:\\Temp\\ecclaw-verify\\e70\\selftest.txt`（19 B / 3F0485A99280135C）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动；日志 `C:\\Temp\\ecclaw-verify\\e70\\e35.txt`（9023 B / BF748BF494C0176D））。

## 六、离线复核（已核验）

复核 `C:\\Temp\\ecclaw-verify\\e70\\verify70.cjs`（30321 B / 8D68003C21A9EC75）→ `verify.json`（39734 B / B2DDA8282EA07F87）· `verify.txt`（2999 B / CE1EDFC40A80C042）：

**A. 引擎等价（8 例：7 合成 + 1 真实）**：8 / 8 逐字段相等（`engineEqual=true`、`engineUnequal=[]`）。

**B. 区域对象投影（4 例）**：全 `proj=true`。

**C. 8 对真实历史截图**：`realSameAsE69=8` —— e60 · e60i、e42 · e42i、e41 · e41i、e45 · e45i 与 E69 verify **逐项相等**（known 2/4、bar 2/3、content 10/0）。

**D. 实参形态校验（83 / 83、`allOk=true`）**：E66 / E67 / E68 / E69 旧项原样回归 + E70 新检查 20 项全 true（`voidResCaught` / `voidDiffCaught` / `voidCallCaught` / `voidIdOk` / `voidCmtCaught` / `geoStrCaught` / `geoNumCaught` / `geoBoolCaught` / `geoArrCaught` / `geoTplCaught` / `geoReCaught` / `refStrCaught` / `refNumCaught` / `geoNullOk` / `geoUndefOk` / `geoObjOk` / `geoCallOk` / `geoVoidOk` / `geoMultiCaught` / `geoTwoCaught`）；`exportCount=63`；真实源码 `realBadCalls=[]`、`callers` 与 E69 一致。

## 七、端到端实跑（已核验）

`C:\\Temp\\ecclaw-verify\\e70-audit\\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\\Temp\\ecclaw-verify\\e70-audit`；`2026-12-27T09:03:51.087Z → 2026-12-27T09:09:31.173Z` 约 5 分 40 秒（JSON 内 340 秒；进程墙钟 `2026-12-27T17:03:50.9751516+08:00 → 2026-12-27T17:09:47.2787347+08:00`，356.3 秒），退出码 0。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 当轮几何：51 张 PNG 全为 **2522x1357×51（参考几何）** ⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`（干净 12 张 details `geometryFallback: false`、交互 3 张 `geometryFallback: false`，`undefined` 字段 0 处）。
- 干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`。
- 交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`。
- 内嵌门禁：out 99 / 0 · gui 219 / 0 · ecom 1574 / 0 / WARN 3，三者 `baselineMatch: true` ×3、退出码 0。
- 产物：磁盘 Markdown == `renderMarkdown(report)`（16984 字符，true）；Markdown 实际未适配提示行 0 行；§八 同时含 E66 · E67 · E68 · E69 · E70 整行（true / true / true / true / true）；`e36-visual-audit.json` 143165 B / F5FB5976D57917B4、`e36-visual-audit.md` 26537 B / A8AC450AA7E3996D、`e2e-stdout.txt` 18303 B / 40852C248A61DBF8、`e2e-meta.txt` 96 B / 56A9003E9911556E。
- 含义：E70 只改静态守卫并新增内部只读常量，真实界面态输出与 E69 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0，51 张 2522×1357）；零回归另由 §六 A / B / C 组覆盖。

## 八、边界与诚实清单

- 本轮只改**静态守卫**（`classifyRegionArgForm` 加 void 分支 + 新增内部常量 `REGION_ENGINE_ARG_CHECKS` + `auditRegionEngineCallers` 的 badCalls 扩展）：判定、开关、分桶、`ok`、既有输出字段、E66–E69 全部 reason（`too-few-args` / `too-many-args` / `null-region-arg` / `undefined-region-arg` / `region-arg-<形态>`）与 Markdown 文案、`REGION_ENGINE_CALL_SHAPES` / `REGION_ENGINE_ARG_FORMS` 取值、导出数 63 均不变；`auditRegionEngineCallers` 不参与运行期判定。
- 仍是**零依赖文本启发式**（非 AST）：① void 只按关键字开头识别（`void` 后操作数任意；`voidx` 不误判）；② geometry / refGeometry 只查字面量形态，identifier / call / member / object 不判；③ `null` / `undefined` 允许（运行期 `||` 回退默认），geometry 位置传 `void 0` 也允许（同为 falsy 回退），只有**区域参数**的 void 记 `region-arg-void`；④ `diffNoiseRegions` 的 imgA / imgB 未纳入（运行期早返回 null + 保 21.17 `commaInStr` 断言零改动）；⑤ 条件表达式 / 函数返回值 / 标签模板等复杂表达式仍不判。
- 行为变化点：真实源码若把字面量传给 geometry / refGeometry 或把 void 0 传给区域参数，现在会记 badCalls（实测真实源码 0 新增问题、`ok=true`）。
- 矩形内 2431 px 盲区照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E69 未提交改动 + 29 份未跟踪报告（ec-41…ec-69），本轮再新增 `ec-70-report.md`；HEAD `c6440b2`；② 零回归由 verify70（8 例等价 + 4 投影 + 8 对真实截图同 E69 + 83/83 检查）与 21.19 组、端到端分桶同基线覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\\Temp\\ecclaw-verify\\e70\\` 与 `C:\\Temp\\ecclaw-verify\\e70-audit\\`。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（156013 B / `305FC6EAFD59B3C1`）· `tools/e36-visual-audit-selftest.cjs`（196018 B / `F52AFBB2A7AB9A8E`）· `tools/e35-data-selftest.cjs`（未动）
- 探针（改码前）：`C:\\Temp\\ecclaw-verify\\e70\\probe70-pre.cjs`（4720 B / 610B9564B18F1779）· `probe70-pre.json`（2587 B / BB2B96D1397CB7ED）· `probe70-pre.txt`（1250 B / 94D486C4F8732872）· 改码后复跑 `probe70.cjs`（4688 B / 8CAA1F2B5A09F788）· `probe70.json`（3200 B / 4F1C9D6AC88DD7C7）· `probe70.txt`（1677 B / DED983F5B2B676AF）
- 离线复核：`C:\\Temp\\ecclaw-verify\\e70\\verify70.cjs`（30321 B / 8D68003C21A9EC75）· `verify.json`（39734 B / B2DDA8282EA07F87）· `verify.txt`（2999 B / CE1EDFC40A80C042）· 自测日志 `selftest.txt`（19 B / 3F0485A99280135C）· `e35.txt`（9023 B / BF748BF494C0176D）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §三十一 · `docs/relay/c46-gate-baseline.md` §九十二 · `task.md` 第二百九十一阶段 · `README.md` §5.283 · `handoff-ecclaw-ecommerce-e70-2026-12-27.md`（仓库根，gitignored）

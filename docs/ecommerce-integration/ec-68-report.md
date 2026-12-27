# E68 报告：区域引擎调用点参数形态分类（冻结常量 REGION_ENGINE_ARG_FORMS + 原始源码偏移分类器 + badCalls reason region-arg-<形态>）

- 日期：2026-12-27 · 批次：E68 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e67-2026-12-27.md` §六 候选 5 剩余部分「参数形态字面量分类」· `docs/ecommerce-integration/ec-67-report.md`
- 工具：`tools/e36-visual-audit.cjs` 149916 B / `D0CC3D44C60353FF` · `tools/e36-visual-audit-selftest.cjs` 183796 B / `7B7CBA3817B4F563`

## 一、背景与目标

E67 的 `auditRegionEngineCallers(src)` 已完成字面量屏蔽 + 命名作用域树 + 参数形态校验（实参个数 + 区域参数是否字面量 `null` / `undefined`）。它的已知边界是：**只查 `null` / `undefined` 两种字面量** —— 给区域参数传数组 / 对象之外的字面量（字符串、数字、布尔、模板字面量、正则）或传数组给 `resolveNoiseRegion`、传对象给 `diffNoiseRegions` 时仍放行。改码前探针 `C:\Temp\ecclaw-verify\e68\probe68.cjs` 坐实 9 个漏检案例（`resolveNoiseRegion` 收数组 / 字符串 / 数字 / 布尔 / 模板 / 正则 6 例；`diffNoiseRegions` 收对象 / 字符串 / 数字 3 例），全部 `ok=true`、`badCalls=0`。

E68（候选 5 剩余部分）把 `badCalls` 从「个数 + 字面量 `null` / `undefined`」扩到**区域参数的字面量形态分类**：新增冻结常量 `REGION_ENGINE_ARG_FORMS` 给出每个引擎禁止的实参形态，新增 `splitCallArgSpansForAudit` / `classifyRegionArgForm` 从**原始源码偏移**分类区域参数形态，命中即记 `badCalls` reason `region-arg-<形态>`。不实现真 AST（零新增 npm 依赖红线）；`null` / `undefined` 仍归 E67 专属 reason（`null-region-arg` / `undefined-region-arg`），不重复记账；E67 全部字段与文案保留。

## 二、改码前现状

改码前探针 `C:\Temp\ecclaw-verify\e68\probe68.cjs`（3685 B / 9593D302046ADA8E）→ `probe68.json`（1650 B / 65E39474EA148F68）· `probe68.txt`（811 B / A3CB8769A8C49D89）实测：

| 项 | 值 |
|---|---|
| `resolveNoiseRegion` 收数组 / 字符串 / 数字 / 布尔 / 模板 / 正则（6 例） | 全部 `ok=true`、`badCalls=0`（**漏检**，`gapConfirmed=true`） |
| `diffNoiseRegions` 收对象 / 字符串 / 数字（3 例） | 全部 `ok=true`、`badCalls=0`（**漏检**，`gapConfirmed=true`） |
| 9 个漏检案例合计 | 9 / 9 `gapConfirmed=true` |
| 真实源码 | `ok=true`、`badCalls=0` |
| 元信息 | `hasArgForms=false`、`exportCount=62`、`exportCountAssertion=0`（自测无导出数断言）、`toolHash=144692 B / C47F98506479DAA7`、`toolLines=2747` |

## 三、方案对比与裁决

| 方案 | 做法 | 结论 |
|---|---|---|
| A 在 masked 文本上做前缀正则判断 | 沿用 E67 屏蔽后的代码做字面量形态判断 | 不采纳：字符串 / 模板 / 正则已被替换为等长空格，形态信息丢失（`'x'` 会退化成空白），必须回看原始源码 |
| **B 原始源码偏移分类器 + 冻结形态表（本轮落地）** | `splitCallArgSpansForAudit(argText)` 返回每个实参在 argText 内的 `{start,end}` 偏移 → 映射回 raw 源码偏移 `openAt + 1 + span.start`（masked 与 raw 等长对齐）→ `classifyRegionArgForm(raw, s, e)` 先剥前导节点注释与首尾空白，再按首字符 / 关键字分类为 missing / null / undefined / boolean / string / template / regex / array / object / number / identifier / call / member / other；新增冻结常量 `REGION_ENGINE_ARG_FORMS` 的 `forbiddenForms` 命中即记 `badCalls` `region-arg-<form>` | **采纳**：9 个漏检一次补齐；零运行期行为改动（不参与判定）；正反例可在自测 21.17 组与离线复核 verify68 各跑一遍 |
| C 引入真 AST 解析器（acorn 等） | 语法树级精确识别实参形态 | 不采纳：零新增 npm 依赖红线；Node 无内置 JS parser，vendored parser 体积大，不是最小闭环（列入下一棒候选 5） |
| D 不动 / 仅文档 | 把 9 个漏检登记为已知边界 | 不采纳：漏检已坐实且修复代价可逆（纯静态守卫函数 + 只读常量） |

## 四、改动明细

`tools/e36-visual-audit.cjs`（144692 B / `C47F98506479DAA7` → 149916 B / `D0CC3D44C60353FF`，2826 行）：

- 紧跟 `REGION_ENGINE_CALL_SHAPES` 之后新增冻结常量 `REGION_ENGINE_ARG_FORMS`（外层对象、两条目、`forbiddenForms` 数组均 `Object.freeze`）：`resolveNoiseRegion: { regionKind: 'object', forbiddenForms: ['array','string','number','boolean','template','regex'] }`、`diffNoiseRegions: { regionKind: 'array', forbiddenForms: ['object','string','number','boolean','template','regex'] }`；注释块注明 `null` / `undefined` 不在禁用列表（仍由 E67 的 `null-region-arg` / `undefined-region-arg` 判定，不重复记账）。
- 在 `splitCallArgsForAudit` 之后新增 `splitCallArgSpansForAudit(text)`：按顶层逗号切分实参并返回 `{start,end}` 偏移区间数组（空实参区间退化为 `{start:end}` ⇒ 分类为 missing）。
- 新增 `classifyRegionArgForm(rawSrc, start, end)`：先剥前导 `//` 行注释、`/* */` 块注释与首尾空白（避免 `/*c*/ {}` 被误判 regex）；随后分类：空 ⇒ missing；`null` / `undefined`；`true` / `false` ⇒ boolean；引号 ⇒ string；反引号 ⇒ template；`/` ⇒ regex；`[` ⇒ array；`{` ⇒ object；`+` / `-` / 数字 / `.` 数字 ⇒ number；`function` / `class` / `async function` ⇒ other；标识符后跟 `(` ⇒ call，后跟 `.` / `[` / `?` ⇒ member，纯标识符 ⇒ identifier；其余 ⇒ other。
- 改 `auditRegionEngineCallers(src)`：新增 `const raw = String(src || '')`；把 `argText = code.slice(openAt + 1, closeAt)` 抽出，`args = splitCallArgsForAudit(argText)`、`argSpans = splitCallArgSpansForAudit(argText)`；在 E67 的参数形态 else 分支内取 `forms = REGION_ENGINE_ARG_FORMS[engine]`、`span = argSpans[shape.regionArg]`、`form = classifyRegionArgForm(raw, openAt + 1 + span.start, openAt + 1 + span.end)`，命中 `forms.forbiddenForms` 即入 `badCalls`（reason `'region-arg-' + form`）；`ok` 公式不变；JSDoc 追加 E68 说明行。
- §八 诚实口径在 E67 整行之后（E44 行之前）新增 E68 整行；`usage()` 在 E67 段与 E44 段之间新增「口径（E68 区域参数形态分类）」2 行 + 空行；`module.exports` 新增 `REGION_ENGINE_ARG_FORMS`（导出 62 → **63**）。

`tools/e36-visual-audit-selftest.cjs`（176185 B / `9C7A94D13CBA15C4` → 183796 B / `7B7CBA3817B4F563`，2282 行）：

- 在 21.16 组之后新增第 **21.17** 组（自包含块，**23 条**断言）：forms 两层冻结（外层 / 两条目 / forbiddenForms）；`regionKind` 取值（object / array）；两条 `forbiddenForms` 排序串；`null` / `undefined` 不在禁用列表；真实源码 `ok=true`；`resolveNoiseRegion` 六型字面量（array / string / number / boolean / template / regex）→ `region-arg-<形态>`；`diffNoiseRegions` 三型（object / string / number）→ `region-arg-<形态>`；合法形态（identifier / call / 对象字面量 / 数组字面量）不误报；多行成员访问 `hat.region` 不误报；`null` / `undefined` 仍归 E67 单一 reason（不重复记 `region-arg-null` / `region-arg-undefined`）；字符串 `'null'` 判 string；字符串内逗号 `diffNoiseRegions(a, 'x,y', [])` 不误切；`usage()` 顺序 E66 < E67 < E68 < E44；§八 E68 整行含 `REGION_ENGINE_ARG_FORMS`。
- 既有断言零改动（E57–E67 全部断言串保持）。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=668 FAIL=0**（E67 基线 645 / 0，+23 = 21.17 组）日志 `C:\Temp\ecclaw-verify\e68\selftest.txt`（19 B / D00655007DFB52E3）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动；日志 `C:\Temp\ecclaw-verify\e68\e35.txt`（9023 B / BF748BF494C0176D））。

## 六、离线复核（已核验）

复核 `C:\Temp\ecclaw-verify\e68\verify68.cjs`（22839 B / 9F313A92A6AF4D35）→ `verify.json`（24245 B / 88A460366FB25131）· `verify.txt`（2240 B / 06FC50D111A6395A）：

**A. 引擎等价（8 例：7 合成 + 1 真实）**：8 / 8 逐字段相等（`engineEqual=true`、`engineUnequal=[]`；真实 e60 `page-chat.png`）。

**B. 区域对象投影（4 例）**：全 `proj=true`（参考 / 缺参、2522×1518、2520×1577、自定义 `{1,2,10,20}@2520×1577`）。

**C. 8 对真实历史截图**：`realSameAsE67=8` —— e60 · e60i（2522×1357）、e42 · e42i（2522×1518，sbAdapted 12/12 · 3/3）、e41 · e41i 与 e45 · e45i（2520×1577，sbAdapted 12/12 · 3/3）与 E67 verify **逐项相等**（known 2/4、bar 2/3、content 10/0）。

**D. 形态分类校验（51 / 51、`allOk=true`）**：E67 旧项原样回归 + E68 新检查全 true；`exportCount=63`；真实源码 `realBadCalls=[]`、`callers` 与 E67 一致（`resolveNoiseRegion: ["resolveNoiseRegions","resolveStatusBarRegion"]`、`diffNoiseRegions: ["diffWithinRect","classifyNoiseRegions"]`）。

## 七、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e68-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e68-audit`；`2026-12-27T08:32:03.806Z → 2026-12-27T08:37:44.387Z` 约 5 分 41 秒（JSON 内 341 秒；进程墙钟 `2026-12-27T16:32:03.6844050+08:00 → 2026-12-27T16:38:00.5154566+08:00`，356.9 秒），退出码 0。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 当轮几何：51 张 PNG 全为 **2522x1357×51（参考几何）** ⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`（干净 12 张 details `geometryFallback: false`、交互 3 张 `geometryFallback: false`，`undefined` 字段 0 处）。
- 干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`。
- 交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`。
- 内嵌门禁：out 99 / 0 · gui 219 / 0 · ecom 1574 / 0 / WARN 3，三者 `baselineMatch: true` ×3、退出码 0。
- 产物：磁盘 Markdown == `renderMarkdown(report)`（16213 字符，true）；Markdown 实际 ⚠ 未适配提示行 0 行（`^\s*-\s*⚠\s*状态条矩形掩膜未适配` 命中 0；正文「未适配」字样 1 处为 §八 E63 口径说明行，非提示行；statusBarMask.fallback 均 0）；§八 同时含 E66 · E67 · E68 整行（true / true / true）；`e36-visual-audit.json` 143163 B / 19D2087F848C69FD、`e36-visual-audit.md` 25200 B / A9222D902288904C、`e2e-stdout.txt` 18303 B / CEE4E147004A275B、`e2e-meta.txt` 96 B / 2C1F4FA30421E69F。
- 含义：E68 只改静态守卫并新增只读常量，真实界面态输出与 E67 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0，51 张 2522×1357）；零回归另由 §六 A/B/C 组覆盖。

## 八、边界与诚实清单

- 本轮只改**静态守卫**（`auditRegionEngineCallers` + `REGION_ENGINE_ARG_FORMS` + 两个内部辅助函数）：判定、开关、分桶、`ok`、既有输出字段、既有 Markdown 文案不变；`auditRegionEngineCallers` 不参与运行期判定（离线复核 C 组 8 对与 E67 逐项相等、端到端分桶与 E67 基线一致即证）。
- 分类器仍是**零依赖文本启发式**（非 AST）：① 按首个有效字符 / 关键字判别，`+` / `-` 与数字开头归 number（`+x` 一元加也归 number）；② 标识符后仅按紧随字符 `(` / `.` / `[` / `?` 区分 call / member，其余归 identifier；③ 模板字面量按首字符反引号判定（以表达式拼接的实参归 other / string）；④ `function` / `class` / `async function` 归 other；⑤ 只检查区域参数所在实参，不检查其他位置实参的形态；⑥ 对象 / 数组只看首字符；⑦ 跨行实参只按偏移区间取子串。
- `null` / `undefined` 不在 `forbiddenForms`（仍由 E67 专属 reason 判定、不重复记账）。
- 矩形内 2431 px 盲区照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E67 未提交改动 + 27 份未跟踪报告（ec-41…ec-67），本轮再新增 `ec-68-report.md`；HEAD `c6440b2`；② 零回归由 verify68（8 例等价 + 4 投影 + 8 对真实截图同 E67）与 21.17 组、端到端分桶同基线覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e68\` 与 `C:\Temp\ecclaw-verify\e68-audit\`。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（149916 B / `D0CC3D44C60353FF`）· `tools/e36-visual-audit-selftest.cjs`（183796 B / `7B7CBA3817B4F563`）· `tools/e35-data-selftest.cjs`（未动）
- 探针（改码前）：`C:\Temp\ecclaw-verify\e68\probe68.cjs`（3685 B / 9593D302046ADA8E）· `probe68.json`（1650 B / 65E39474EA148F68）· `probe68.txt`（811 B / A3CB8769A8C49D89）
- 离线复核：`C:\Temp\ecclaw-verify\e68\verify68.cjs`（22839 B / 9F313A92A6AF4D35）· `verify.json`（24245 B / 88A460366FB25131）· `verify.txt`（2240 B / 06FC50D111A6395A）· 自测日志 `selftest.txt`（19 B / D00655007DFB52E3）· `e35.txt`（9023 B / BF748BF494C0176D）· 补丁脚本 `patch68.cjs`（18304 B / 6EFC51DF1BB73ECD）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §二十九 · `docs/relay/c46-gate-baseline.md` §九十 · `task.md` 第二百八十九阶段 · `README.md` §5.281 · `handoff-ecclaw-ecommerce-e68-2026-12-27.md`（仓库根，gitignored）

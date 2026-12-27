# E66 报告：区域引擎调用点守卫（`auditRegionEngineCallers` 静态扫描 + 未登记/漏调双检）

- 日期：2026-12-27 · 批次：E66 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e65-2026-12-27.md` §六 候选 5「登记一致性扩展到「未登记第三调用方」守卫（小设计题）」· `docs/ecommerce-integration/ec-65-report.md`
- 工具：`tools/e36-visual-audit.cjs` 136297 B / `3E5051550FEBA6D4` · `tools/e36-visual-audit-selftest.cjs` 167988 B / `1AB8259621A7DC80`

## 一、背景与目标

E65 把两份掩膜共用 `resolveNoiseRegion` / `diffNoiseRegions` 的关系登记进冻结常量 `REGION_ENGINE_CONSUMERS`，并用 21.14 组断言「登记共用方数 == 调用点总数（2 · 2）」。但那个断言**只数数量**：① 如果新增的第三个调用方出现在某个未登记函数里、同时又删掉一个旧调用，数量仍可能是 2 ⇒ 漏检；② 它不检查调用点是否真的落在登记的 consumer 函数体内；③ 校验逻辑内嵌在自测里，不能对任意源码复用。

E66（候选 5）把这条守卫做成工具里可复用的**纯函数** `auditRegionEngineCallers(src)`：按顶层 `function name(` 切段，找出每个引擎的调用行并归属到所在顶层函数（排除定义行与注释行），与该引擎的登记共用方逐一对照 —— 未登记调用方记 `unregistered`（`{engine, fn, line}`），登记了却在源内没有任何调用记 `missing`（`{engine, consumer}`），两者皆空才 `ok:true`。自测 21.15 组用真实源码 + 六个合成反例锁定；离线复核再加一枚独立合成矩阵。

## 二、改码前现状

改码前探针 `C:\Temp\ecclaw-verify\e66\probe66.cjs`（1784 B / `8F05D396FFB230B1`）→ `probe66.json`（1285 B / `1DBFADC1D61380A3`）· `probe66.txt`（403 B / `549B90A3C5A41C8B`）实测：

| 项 | 值 |
|---|---|
| `auditRegionEngineCallers` 导出 | 无（`hasAuditFn=false`）；导出 60 项 |
| `resolveNoiseRegion(` 命中 | 定义 L584；调用 L603（`resolveNoiseRegions`）· L613（`resolveStatusBarRegion`） |
| `diffNoiseRegions(` 命中 | 调用 L467（`diffWithinRect`）；定义 L645；调用 L741（`classifyNoiseRegions`） |
| 现有守卫强度 | 21.14 组只比「`split('name(')` 计数 − 1 == 登记数」，不看调用点归属函数；校验逻辑不导出、不可复用 |

## 三、方案对比与裁决（推荐 B，本轮落地）

| 方案 | 做法 | 结论 |
|---|---|---|
| A 仅在 21.14 组里加两条更强断言 | 内嵌 `slice` 找函数体再判位置 | 不采纳：校验逻辑不可复用，对「第三个调用方」这类反例没法脱离真实源码验证 |
| **B 导出纯函数 `auditRegionEngineCallers(src)` + 21.15 组正反例（本轮落地）** | 工具内静态扫描（按顶层 `function name(` 切段、顶格非 `function` 行复位 `(top-level)`、排除定义行与 `//` `*` `/*` 注释行）；返回 `{ok, callers, unregistered, missing}`；`usage()` 新增 E66 口径段、§八 新增 E66 整行、导出函数；自测 21.15 组 13 条；verify66 独立合成矩阵 | **采纳**：零运行期行为改动（不参与判定）；正反例可在自测与离线复核各跑一遍；将来任一引擎新增调用方未登记即 `ok:false` |
| C 用 AST 解析（acorn / 自写 tokenizer） | 精确语法树 | 不采纳：零新增 npm 依赖红线；源码是自研单文件、顶层函数全部以 `function name(` 顶格声明，文本扫描足够且更易审阅 |

## 四、改动明细

`tools/e36-visual-audit.cjs`（133678 B / `81658962C65B8191` → 136297 B / `3E5051550FEBA6D4`）：

- 新增纯函数 `auditRegionEngineCallers(src)`（紧跟 `REGION_ENGINE_CONSUMERS` 之后、`resolveNoiseRegion` 之前）：
  - 按行扫描，`/^function\s+(\w+)\s*\(/` 记当前顶层函数名；空行不改变归属；遇到**顶格**（首字符非空白）且非 `function` 声明的行复位为 `(top-level)`（修版：首版仅靠函数声明推进，导致函数后的顶层调用被误归到上一个函数，自测第 10 条转红后补上复位分支）。
  - 对 `REGION_ENGINE_CONSUMERS` 的每个引擎：命中 `engine + '('` 的行中跳过定义行（`function <engine>(` 开头）与注释行（trim 后以 `//`、`*`、`/*` 开头），取所在顶层函数名；不在登记列表 ⇒ `unregistered.push({ engine, fn, line })`；登记了但源内无此函数调用 ⇒ `missing.push({ engine, consumer })`。
  - `out.ok = unregistered.length === 0 && missing.length === 0`；`callers[engine]` 为实际归属函数名数组（按出现顺序去重）。
- §八 诚实口径在 E65 行后新增 E66 整行；`usage()` 在 E65 口径块与 E44 之间新增「口径（E66 区域引擎调用点守卫）」2 行 + 空行；`module.exports` 新增 `auditRegionEngineCallers`。

`tools/e36-visual-audit-selftest.cjs`（163296 B / `A5883308D19FD50D` → 167988 B / `1AB8259621A7DC80`）：

- 新增第 **21.15** 组（自包含块，**13 条**断言）：导出且为函数；真实源码 `ok=true`、`unregistered`/`missing` 皆空；真实源码两引擎调用方分别为 `resolveNoiseRegions` + `resolveStatusBarRegion` 与 `classifyNoiseRegions` + `diffWithinRect`；合成源码（四个已登记调用方）`ok=true`；+ 未登记 `sneakyCaller` ⇒ `ok=false` 且 `unregistered[0]` 指认（含 line）；缺 `diffWithinRect` 调用 ⇒ `missing[0]` 指认；自身定义行不计入；`//` 与 `/*` 注释行不计入；顶层（函数外）调用归 `(top-level)`；`null` 源码安全（全部登记项记 missing、长度 4）；`usage()` 含 E66 口径且顺序 E65 < E66 < E44；Markdown §八 含 E66 整行。
- 既有断言零改动（E57–E65 全部断言串保持）。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=627 FAIL=0**（E65 基线 614 / 0，+13 = 21.15 组）日志 `C:\Temp\ecclaw-verify\e66\selftest.txt`（19 B / `8B16079115D7C861`）。（首版 626 / 1：顶层调用归属失败 → 补顶格复位分支后 627 / 0。）
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动，`e35-data-selftest.cjs` 5642 B / `5CB15836ABCA48EF`；日志 `e35selftest.txt` 9023 B / `BF748BF494C0176D`）。

## 六、离线复核（已核验）

复核 `C:\Temp\ecclaw-verify\e66\verify66.cjs`（13263 B / `3371CDE3C5F8EB3E`）→ `verify.json`（7650 B / `BBCA77FA26255973`）· `verify.txt`（1520 B / `D46DAF7D47EF20C9`）：

**A. 引擎等价（8 例：7 合成 + 1 真实）**：8 / 8 逐字段相等（纯矩形内 10 点 9/9/0 true；混合 4/3/1 false；矩形外 5/1/4 false；零差异 0/0/0 false；边界 8 点 8/4/4 false；自定义 `{1,2,10,20}` 5/3/2 false；RGBA 1/1/0 true；真实 e60 `page-chat.png` 2431/2431/0 true）。

**B. 区域对象投影（4 例）**：全 `proj=true`。

**C. 8 对真实历史截图**：`realSameAsE65=8` —— 每对分桶与 `sbAdapted / sbScanned` 与 E65 verify **逐项相等**（e60 0/12、0/3；e42 · e41 · e45 12/12、3/3；known 2/4、bar 2/3、content 10/0；`regAdapted` 0 · 2 · 3、`regFallback 0`、`regEscaped 0`）。

**D. E66 调用点守卫**：`hasFn=true`；真实源码 `realOk=true`、`callers = {"resolveNoiseRegion":["resolveNoiseRegions","resolveStatusBarRegion"],"diffNoiseRegions":["diffWithinRect","classifyNoiseRegions"]}`；合成反例 `synthOk=true`：`cleanOk` / `sneakyCaught`（`sneakyCaller`，带 line）/ `missingCaught`（`diffWithinRect`）/ `defOnlyOk` / `commentOk` / `topLevelCaught`（`(top-level)`）/ `nilSafe`（missing 4）全部为 true；`usageOk=true`（E65 < E66 < E44）、`caveatOk=true`（§八 含 E66 整行）、`exportOk=true`。

## 七、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e66-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e66-audit`；`2026-12-27T05:45:31.067Z → 2026-12-27T05:51:12.474Z` 约 5 分 41 秒（进程墙钟 `2026-12-27 13:45:30 → 2026-12-27 13:51:28`，358 秒），退出码 0；跑后 `Get-Process ecclaw` 0、端口 9415 无孤儿连接。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 当轮几何：51 张 PNG 全为 **2522×1357（参考几何）** ⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback` 0（干净 12 张 details `geometryFallback: false`、交互 3 张 `geometryFallback: false`，无 `undefined` 字段）。
- 干净态（vs 有数据态）：known 2（`page-desktop.png` · `page-packages.png`）/ bar 2（`page-chat.png` · `page-help.png`）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`。
- 交互态（vs 有数据态）：known 4（`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`）/ bar 3（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`。
- 内嵌门禁：out **99 / 0** · gui **219 / 0** · ecom **1574 / 0 / WARN 3**，三者 `baselineMatch: true`、退出码 0。
- 产物：磁盘 Markdown == `renderMarkdown(report)`（15254 字符，true）；Markdown 无「未适配」提示行（`fallback 0`，符合预期），§八 含 E66 整行；`e36-visual-audit.json` 143159 B / `7C6B8701BDCBA71F`、`e36-visual-audit.md` 23579 B / `8A2243C9D39ED20F`、`e2e.txt` 18303 B / `172AE3F7B94BF05B`。
- 含义：参考几何下分桶与 E65 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0）；E66 只增静态守卫与注记，真实界面态输出无变化；引擎等价与 8 对真实截图零回归由 §六 离线复核与 21.15 组覆盖。

## 八、边界与诚实清单

- 本轮只增**静态守卫**：判定、开关、分桶、`ok`、输出字段、既有 Markdown 文案不变；`auditRegionEngineCallers` 不参与运行期判定（离线复核 C 组 8 对与 E65 逐项相等即证）。
- 守卫是**文本启发式**：以「顶格 `function name(`」为函数段边界，顶格非 `function` 行复位 `(top-level)`；嵌套函数归属最外层顶层函数；不解析对象方法 / 箭头函数 / 模板字符串里的假调用（若源码里出现顶格多行模板内写 `diffNoiseRegions(` 会被误判，目前工具源码无此形态，由真实源码扫描 `ok=true` 兜底）。
- `missing` 检查只看「登记名在源内是否有调用归属」，不校验调用参数形态（如是否真的传区域数组）。
- 矩形内 2431 px 盲区照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E65 未提交改动 + 25 份未跟踪报告（ec-41…ec-65），本轮再新增 `ec-66-report.md`；HEAD `c6440b2`；② 零回归由 verify66（8 例等价 + 8 对真实截图同 E65）与 21.15 组覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e66\` 与 `C:\Temp\ecclaw-verify\e66-audit\`。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（136297 B / `3E5051550FEBA6D4`）· `tools/e36-visual-audit-selftest.cjs`（167988 B / `1AB8259621A7DC80`）· `tools/e35-data-selftest.cjs`（5642 B / `5CB15836ABCA48EF`，未动）
- 探针（改码前）：`C:\Temp\ecclaw-verify\e66\probe66.cjs`（1784 B / `8F05D396FFB230B1`）· `probe66.json`（1285 B / `1DBFADC1D61380A3`）· `probe66.txt`（403 B / `549B90A3C5A41C8B`）
- 离线复核：`C:\Temp\ecclaw-verify\e66\verify66.cjs`（13263 B / `3371CDE3C5F8EB3E`）· `verify.json`（7650 B / `BBCA77FA26255973`）· `verify.txt`（1520 B / `D46DAF7D47EF20C9`）· 自测日志 `selftest.txt`（19 B / `8B16079115D7C861`）· `e35selftest.txt`（9023 B / `BF748BF494C0176D`）· 补丁脚本 `patch66.cjs`（10246 B / `00632E29BB04352A`）· `patch66b.cjs`（839 B / `0199A00137144F0D`）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §二十七 · `docs/relay/c46-gate-baseline.md` §八十八 · `task.md` 第二百八十七阶段 · `README.md` §5.279 · `handoff-ecclaw-ecommerce-e66-2026-12-27.md`（仓库根，gitignored）

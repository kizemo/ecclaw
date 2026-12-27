# E63 报告：状态条矩形掩膜退化可见性（家族外几何留痕 + Markdown 只提示）

- 日期：2026-12-27 · 批次：E63 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e62-2026-12-27.md` §六 候选 3「家族外几何降级路径验证（设计题 / 环境实验）」· `docs/ecommerce-integration/ec-62-report.md`
- 工具：`tools/e36-visual-audit.cjs` 129927 B / `66612ABC953B9DA8` · `tools/e36-visual-audit-selftest.cjs` 153641 B / `3B3AECE238E7E056`

## 一、背景与目标

E62 让状态条矩形掩膜在**已知几何家族**（宽 2520–2522 × 高 1355–1577）内跨几何自适应；家族外（旧合成夹具 540×1360 / DPR 漂移 / 阈值外尺寸）自动模式仍按基础矩形 y1330–1349 × x259–526 判定 —— 但**不记任何痕迹**：`classifyStatusBarMask` 只返回 `geometryAdapted:false`，`statusBarMask` 没有 `fallback` 字段，details 没有 `geometryFallback`，Markdown 也没有任何提示。于是「参考几何无需适配」与「几何在家族外、掩膜其实不适用」在输出里完全无法区分。

E63 先跑改码前探针（`C:\Temp\ecclaw-verify\e63\probe.cjs`）：对 5 个家族外几何（540×1360 · 2522×1354 · 2522×1578 · 2519×1357 · 2523×1357）与 4 个家族内/参考几何各造一对合成 PNG 跑 `classifyStatusBarMask` / `compareDirs` / `renderMarkdown`：家族外全部 `adapted=false`、`geometryFallback` 字段为 `<undefined>`、`statusBarMask` 键集里没有 `fallback`、details 无 `geometryFallback`、`mdNote=false` —— 确认是静默退化。

E63 落地：把家族外这一档**显式记账**（`statusBarMask.fallback` + details `geometryFallback` + Markdown 逐条提示行），判定语义与分桶**不变**（仍按基础矩形，不 skipped、不退出、不写 problems、不改 ok）。

## 二、口径

| 项 | 值 |
|---|---|
| 新增常量 | `STATUS_BAR_FALLBACK_REASON = 'geometry-outside-family'`（已导出） |
| 触发条件（自动模式） | 未传显式 `rect` 且未传显式 `geometry`；两图同几何；几何 ≠ 参考几何 2522×1357；且不在 `KNOWN_NOISE_REGIONS_FAMILY`（宽 2520–2522 × 高 1355–1577）内 |
| 触发后行为 | 仍用基础矩形 `STATUS_BAR_RECT`（x259–526 × y1330–1349）判定；`classifyStatusBarMask` 返回 `geometryAdapted:false` / `geometryFallback:true` / `geometryFallbackReason:'geometry-outside-family'`；**不** skipped、**不**退出 |
| 不触发的场景 | 家族内同几何（E62 自适应，`geometryAdapted:true`）；参考几何（恒等）；显式 `rect`（E57 精确矩形语义）；显式 `geometry`（精确几何守卫，不匹配走 ok:false reason）；两图尺寸不等 / 坏头（走既有 `geometry-mismatch` / 解码失败 skipped） |
| 输出面 | `statusBarMask.fallback: []`（每条 `{file,width,height,reason}`）；`statusBarMask.details[*].geometryFallback: boolean`（沿用既有 `geometryAdapted` / `rect` 字段） |
| Markdown | 新增 `pushBarFallback(c)`：`fallback` 非空时逐条追加 `  - ⚠ 状态条矩形掩膜未适配（E63：几何家族外，按基础矩形 y1330–1349 × x259–526 判定，只提示）：<file> <w>×<h> · …`（6 个对照处均接；`fallback` 为空时**不输出**，既有文案逐字不变） |
| 诚实口径 | §八 新增 E63 整行（E62 行保留）；`usage()` 在 E62 与 E44 之间新增「口径（E63 状态条矩形掩膜退化可见性）」段 |

只提示、不改 `ok`、不写 `problems`、不改默认参考目录。

## 三、改动明细

`tools/e36-visual-audit.cjs`（126539 B / `18ED4451ED681956` → 129927 B / `66612ABC953B9DA8`）：

- 新增 `const STATUS_BAR_FALLBACK_REASON = 'geometry-outside-family'`（紧跟 `STATUS_BAR_MASK_HINT`）。
- `classifyStatusBarMask(bufA, bufB, rect, geometry)`：自动模式分支拆成「家族内 ⇒ 锚定解析（`geometryAdapted:true`）/ 家族外 ⇒ 保持基础矩形 + `geometryFallback:true` + `geometryFallbackReason`」；返回值新增 `geometryFallback` / `geometryFallbackReason`；jSDoc 同步。
- `compareDirs`：`statusBarMask` 初始对象增 `fallback: []`；`res.ok` 分支在 `res.geometryFallback` 时 `out.statusBarMask.fallback.push({ file, width, height, reason })`；details 增 `geometryFallback: Boolean(res.geometryFallback)`。
- Markdown：新增 `pushBarFallback(c)`（紧跟 `pushBarNoise`），六个对照处（干净/数据、数据/参考、干净/参考、交互三对）各追加调用；仅 `fallback` 非空时输出。
- Markdown §八 诚实口径新增 E63 整行；`usage()` 新增「口径（E63 状态条矩形掩膜退化可见性）」3 行 + 空行（E62 之后、E44 之前）。
- `module.exports` 新增 `STATUS_BAR_FALLBACK_REASON`。

`tools/e36-visual-audit-selftest.cjs`（145592 B / `8B0DBC04AB2E36B9` → 153641 B / `3B3AECE238E7E056`）：

- 新增第 **21.12** 组（自包含块，**20 条**断言）：540×1360 家族外 `geometryFallback=true`；2523×1357（宽超上限）/ 2519×1357（宽低于下限）/ 2522×1354（高低于下限）/ 2522×1578（高过上限）四个边界外均 fallback；2520×1355（家族左下角）与 2522×1577（右上角）`geometryAdapted=true` / `geometryFallback=false`（y1328–1347、y1550–1569）；参考几何 2522×1357 无 fallback；显式 rect / 显式 geometry 不记 fallback；家族外目录 `fallback` 1 条（file/宽高/reason）且 `adapted=0`、仍命中 bar、details `geometryFallback=true`、不 skipped；家族内目录 `fallback` 为空、`adapted=1`、details `geometryFallback=false`；Markdown 家族外提示行逐字串、家族内 / 无 fallback 报告不出现该提示行；§八 含 E63 整行；`usage()` 顺序（E62 < E63 < E44）；导出常量。
- 既有断言零改动（E57 / E58 / E60 / E61 / E62 全部断言串保持）。

## 四、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=586 FAIL=0**（E62 基线 566 / 0，+20 = 21.12 组）日志 `C:\Temp\ecclaw-verify\e63\selftest.txt`（19 B / `4F251AC3489B7E4E`）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动，`e35-data-selftest.cjs` 5642 B / `5CB15836ABCA48EF`；日志 `e35selftest.txt` 9023 B / `BF748BF494C0176D`）。

## 五、离线复核（已核验）

`C:\Temp\ecclaw-verify\e63\verify.cjs`（8382 B / `06B65F0C74E9F48F`）→ `verify.json`（17482 B / `E707292A89E15FCB`）· `verify.txt`（3668 B / `455BE9421C3E85C1`）。

**A. 合成几何矩阵**（每格一对 PNG：`page-chat.png` 差异点落在基础矩形行 `y1330 / 1340 / 1349`，`compareDirs` 取 `statusBarMask: true`）：

| 几何 | 类别 | classify adapted | classify fallback | `statusBarMask.fallback` | bar | Markdown 未适配行 |
|---|---|---|---|---|---|---|
| 540×1360 | 家族外 | false | **true** | 1 | 1 | **Y** |
| 2522×1354 | 家族外（高低） | false | **true** | 1 | 1 | **Y** |
| 2522×1578 | 家族外（高高） | false | **true** | 1 | 1 | **Y** |
| 2519×1357 | 家族外（宽低） | false | **true** | 1 | 1 | **Y** |
| 2523×1357 | 家族外（宽高） | false | **true** | 1 | 1 | **Y** |
| 2520×1355 | 家族内（左下角） | true | false | 0 | 0 | N |
| 2522×1518 | 家族内（E42） | true | false | 0 | 0 | N |
| 2520×1577 | 家族内（E41 / E45） | true | false | 0 | 0 | N |
| 2522×1357 | 参考几何 | false | false | 0 | 1 | N |

说明：家族内/参考行的 `bar=0` 是因为合成差异点刻意落在基础矩形行（`y1330/1340/1349`），高几何下锚定矩形在 `y1491–1510` / `y1550–1569` ⇒ 差异点落在锚定矩形外（`content=1`），属预期；家族外行 `bar=1` 证明仍按基础矩形命中、分桶未被 E63 改动。

**B. 8 对真实历史截图（与 E62 verify 同源）**：

| 轮次（几何） | 对 | `adapted` / scanned | `fallback` | known | bar | content |
|---|---|---|---|---|---|---|
| e60（2522×1357） | 干净 | 0 / 12 | 0 | 2 | 2 | 10 |
| e60（2522×1357） | 交互 | 0 / 3 | 0 | 4 | 3 | 0 |
| e42（2522×1518） | 干净 | 12 / 12 | 0 | 2 | 2 | 10 |
| e42（2522×1518） | 交互 | 3 / 3 | 0 | 4 | 3 | 0 |
| e41（2520×1577） | 干净 | 12 / 12 | 0 | 2 | 2 | 10 |
| e41（2520×1577） | 交互 | 3 / 3 | 0 | 4 | 3 | 0 |
| e45（2520×1577） | 干净 | 12 / 12 | 0 | 2 | 2 | 10 |
| e45（2520×1577） | 交互 | 3 / 3 | 0 | 4 | 3 | 0 |

逐对核对：`statusBarMask.fallback` 全为 0；8 对 details 的 `geometryFallback` 全为 `false`；分桶与 E62 基线逐项一致（零回归）；`knownNoiseRegionMask` 的 `adapted` / `fallback` / `escaped` 不变。

## 六、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e63-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e63-audit`；`2026-12-27T03:33:56.394Z → 03:39:34.237Z` 约 5 分 38 秒（进程墙钟 `11:33:56 → 11:39:50`，355 秒），退出码 0；跑后 `Get-Process ecclaw` 0、端口 9415 无孤儿连接。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 当轮几何：51 张 PNG 全为 **2522×1357（参考几何）** ⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback` 0（干净 12 张 details `geometryFallback: false`、交互 3 张 `geometryFallback: false`，无 `undefined` 字段）。
- 干净态（vs 有数据态）：known 2（`page-desktop.png` · `page-packages.png`）/ bar 2（`page-chat.png` · `page-help.png`）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`。
- 交互态（vs 有数据态）：known 4（`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`）/ bar 3（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`。
- 内嵌门禁：out **99 / 0** · gui **219 / 0** · ecom **1574 / 0 / WARN 3**，三者 `baselineMatch: true`、退出码 0。
- 产物：磁盘 Markdown == `renderMarkdown(report)`（14247 字符，true）；Markdown 无「未适配」提示行（`fallback 0`，符合预期），§八 含 E63 整行；`e36-visual-audit.json` 143159 B / `0661283761682AE4`、`e36-visual-audit.md` 21893 B / `4A49E6AA4AD899B3`、`e2e.txt` 18303 B / `0583E8A0D401ECB2`。
- 含义：参考几何下分桶与 E62 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0），E63 的新字段（`fallback` / details `geometryFallback`）在正常路径为零值、未改变任何既有输出；家族外路径（非空 `fallback` + Markdown 提示行）由 §五 离线复核与 21.12 组覆盖。

## 七、边界与诚实清单

- 家族外几何的判定结果**不变**（仍基础矩形、不 skipped、不退出）；E63 只加可见性（JSON `fallback` + Markdown 提示行）。跨几何自适应仍限家族内。
- 显式 `rect` / 显式 `geometry` 不记 fallback（调用方已自行指定矩形或声明了几何，语义上不存在「自动模式退化」）。
- 矩形内 2431 px 仍是盲区（E57 既有边界），E63 不改。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E62 未提交改动 + 23 份未跟踪报告（ec-41…ec-63）；HEAD `c6440b2`；② 家族外路径由合成矩阵（10 几何）+ 21.12 组覆盖，无真实家族外界面态截图（`E35_LOCKED` 夹具与真实屏幕几何都在家族内/参考）；③ 未跑 L1 全量 / 未跑真站套件 / 未出包；④ 端到端为一次真实实跑，不参与门禁计数；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e63\` 与 `C:\Temp\ecclaw-verify\e63-audit\`。

## 八、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（129927 B / `66612ABC953B9DA8`）· `tools/e36-visual-audit-selftest.cjs`（153641 B / `3B3AECE238E7E056`）· `tools/e35-data-selftest.cjs`（5642 B / `5CB15836ABCA48EF`，未动）
- 探针（改码前）：`C:\Temp\ecclaw-verify\e63\probe.cjs`（5186 B / `27265778A338A672`）· `probe.json`（9232 B / `A8B699B410F29A5D`）· `probe.txt`（3291 B / `1C423BEFC7A3802D`）
- 离线复核：`C:\Temp\ecclaw-verify\e63\verify.cjs`（8382 B / `06B65F0C74E9F48F`）· `verify.json`（17482 B / `E707292A89E15FCB`）· `verify.txt`（3668 B / `455BE9421C3E85C1`）· 自测日志 `selftest.txt`（19 B / `4F251AC3489B7E4E`）· `e35selftest.txt`（9023 B / `BF748BF494C0176D`）· 补丁脚本 `patch63.cjs`（18241 B / `54C98BF847E91377`）
- 端到端：见 §六
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §二十四 · `docs/relay/c46-gate-baseline.md` §八十五 · `task.md` 第二百八十四阶段 · `README.md` §5.276 · `handoff-ecclaw-ecommerce-e63-2026-12-27.md`（仓库根，gitignored）

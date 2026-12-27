# E64 报告：状态条矩形并入区域引擎（`diffWithinRect` 委托 `diffNoiseRegions` + `resolveStatusBarRegion` 区域对象投影）

- 日期：2026-12-27 · 批次：E64 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e63-2026-12-27.md` §六 候选 4「把 `STATUS_BAR_RECT` / 状态条矩形并入区域集合（设计题）」· `docs/ecommerce-integration/ec-63-report.md`
- 工具：`tools/e36-visual-audit.cjs` 131362 B / `69C7C45DBB6A23AF` · `tools/e36-visual-audit-selftest.cjs` 159630 B / `FA8A672EB236CDCC`

## 一、背景与目标

E57 引入状态条矩形掩膜（`STATUS_BAR_RECT` = x259–526 × y1330–1349，`diffWithinRect` + `classifyStatusBarMask` + `--no-status-bar-mask` 开关）；E60 / E61 引入已知噪声区域掩膜（`KNOWN_NOISE_REGIONS` + `diffNoiseRegions` + `resolveNoiseRegions` + `classifyNoiseRegions`，恒开）；E62 / E63 又给状态条矩形加上锚点自适应（`STATUS_BAR_RECT_ANCHOR` / `resolveStatusBarRect`）与家族外退化可见性（`fallback` + Markdown 提示行）。两套掩膜**并行至今**：逐像素实现两份、几何解析两份、判定两份、开关两份。

E64 的目标（候选 4）：评估「把状态条矩形并入区域集合」的可行路径，在**不改判定语义、不改输出字段、不改分桶**的前提下，把状态条矩形的逐像素判定与几何解析并入区域引擎，使两者共用同一套实现。

## 二、现状盘点（改码前）

| 维度 | 状态条矩形掩膜（E57 / E62 / E63） | 已知噪声区域掩膜（E60 / E61） |
|---|---|---|
| 逐像素引擎 | `diffWithinRect(imgA, imgB, rect)`（自有逐像素循环） | `diffNoiseRegions(imgA, imgB, regions)` → `{diffPixels, coveredPixels, outsidePixels, withinRegions, perRegion}` |
| 几何解析 | `resolveStatusBarRect(geometry, rect, refGeometry)`（返回 `{x0,x1,y0,y1}`，E62 锚点自适应） | `resolveNoiseRegions(geometry, refGeometry)` → `resolveNoiseRegion(region, geometry, refGeometry)`（区域对象带 `hx`/`vy`） |
| 判定 | `classifyStatusBarMask(bufA, bufB, rect, geometry)`（PNG Buffer 入参；三层：显式 geometry 精确守卫 / 家族内锚定 / 家族外 fallback） | `classifyNoiseRegions(...)`（区域集合，含 `adapted` / `protected` / `fallback` / `escaped`） |
| 开关 | `--no-status-bar-mask`（可关；关后 `statusBarMaskEnabled:false`） | **恒开**（无开关） |
| 退化可见性 | `statusBarMask.fallback: []` + details `geometryFallback`（E63） | `knownNoiseRegionMask.fallback` + `escaped`（E61） |
| 输出字段 | `{width, height, diffPixels, insidePixels, outsidePixels, withinRect}` | `{width, height, diffPixels, coveredPixels, outsidePixels, withinRegions, perRegion}` |
| 分桶 | `diffStatusBarNoise`（bar） | `diffKnownNoise`（known） |

结论：两套引擎**算法同构**（逐像素比 RGB/RGBA、计区域内外差异点），只是字段命名不同（`insidePixels` ↔ `coveredPixels`、`withinRect` ↔ `withinRegions`）且几何形态不同（单矩形 ↔ 区域对象）。

## 三、方案对比与裁决（推荐 B，本轮落地）

| 方案 | 做法 | 结论 |
|---|---|---|
| A 保持独立 | 两套引擎继续并存，只加注释互指 | 不采纳：重复实现已产生两次各自演进（E62 锚点 / E63 fallback 只在状态条侧；区域侧早在 E60 / E61 有同构能力），继续分叉成本上升 |
| **B 引擎层统一（本轮落地）** | `diffWithinRect` 委托 `diffNoiseRegions`（单区域）；新增 `resolveStatusBarRegion` 区域对象投影；**判定、开关、分桶、输出字段、Markdown 全不动** | **采纳**：改码前 11 例探针（10 合成 + 1 真实）逐字段证明 `diffWithinRect` 与 `diffNoiseRegions` 单区域**全等**（`allEqual=true`）⇒ 属保值重构；既有断言零改动 |
| C 判定级合并（不做） | 把状态条矩形直接并入 `KNOWN_NOISE_REGIONS`（或合并 `KNOWN_NOISE` 白名单），并把开关统一为「可关区域掩膜」 | **本轮不做**，理由见下 |

C 不做的三条理由：

1. **语义相反**：区域掩膜是**对白名单的收紧** —— E57 的语义是「已知噪声点只有在状态条矩形内」才归 `bar`（矩形内 2431 px 是判定域，矩形外仍走 known 白名单）；把状态条矩形并入 `KNOWN_NOISE_REGIONS` 等于把整片状态条扩成白名单、释放矩形外判定面，与 E57「把收窄部分留痕」的方向相反。
2. **断言与分桶破坏**：`KNOWN_NOISE` 有长度 6 的断言与 `buckets` 语义（known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0）；合并后 `diffKnownNoise` / `diffStatusBarNoise` 必须重定义，E57–E63 既有断言串需要迁移 —— 冲突于 AGENTS.md「既有断言零改动」在本轮的口径。
3. **开关语义没有合理替代**：`--no-status-bar-mask` 是「用户主动关闭收紧」；合并后若新增 `--no-known-noise-region-mask`，会让白名单/判定域都可关，默认行为与历史报告不可比。

若将来要做 C：前提是出现**需求侧**（如对矩形内 2431 px 盲区或统一开关有真实诉求）+ 断言串迁移计划，届时另开批次。

## 四、改动明细

`tools/e36-visual-audit.cjs`（129927 B / `66612ABC953B9DA8` → 131362 B / `69C7C45DBB6A23AF`）：

- `diffWithinRect(imgA, imgB, rect)`：改为委托 `diffNoiseRegions(imgA, imgB, [{ name: '状态条', x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1 }])`（`r = rect || STATUS_BAR_RECT`），并把 `coveredPixels → insidePixels`、`withinRegions → withinRect` 投影回原字段；`d` 为 null 时返回 null（既有 `null` 语义不变：尺寸不等 / 解码失败 / 空区域等由 `diffNoiseRegions` 判）；jSDoc 一行补注（E57；E64 起委托）。
- 新增 `resolveStatusBarRegion(geometry, rect, refGeometry)`：`resolveNoiseRegion(Object.assign({ name: '状态条' }, rect || STATUS_BAR_RECT, STATUS_BAR_RECT_ANCHOR), geometry || KNOWN_NOISE_REGIONS_GEOMETRY, refGeometry || KNOWN_NOISE_REGIONS_GEOMETRY)`，返回 `{name, x0, x1, y0, y1, hx, vy}`（与 `KNOWN_NOISE_REGIONS` 同形状）。
- `resolveStatusBarRect(geometry, rect, refGeometry)`：改为 `resolveStatusBarRegion(...)` 的 `{x0, x1, y0, y1}` 投影（缺省参数语义不变）。
- `module.exports` 新增 `resolveStatusBarRegion`。
- §八 诚实口径在 E63 行后新增 E64 整行；`usage()` 在 E63 口径块与 E44 之间新增「口径（E64 状态条矩形并入区域引擎）」3 行 + 空行。

`tools/e36-visual-audit-selftest.cjs`（153641 B / `3B3AECE238E7E056` → 159630 B / `FA8A672EB236CDCC`）：

- 新增第 **21.13** 组（自包含块，**14 条**断言）：导出 `resolveStatusBarRegion`；区域对象 4 例（参考 / 缺参、2522×1518、2520×1577、自定义矩形 `{1,2,10,20}`@2520×1577）；`resolveStatusBarRect` 投影一致；纯矩形内 / 混合 / 矩形外 / 边界 8 点 / 零差异 / 尺寸不等 null / 自定义矩形 / RGBA 源；源约束（`diffWithinRect` 源码含对 `diffNoiseRegions` 的委托调用）；`usage()` 顺序（E63 < E64 < E44）；§八 含 E64 整行。
- 既有断言零改动（E57 / E58 / E60 / E61 / E62 / E63 断言串全部保持）。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=600 FAIL=0**（E63 基线 586 / 0，+14 = 21.13 组）日志 `C:\Temp\ecclaw-verify\e64\selftest.txt`（19 B / `2A1BC745C41B7C05`）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动，`e35-data-selftest.cjs` 5642 B / `5CB15836ABCA48EF`；日志 `e35selftest.txt` 9023 B / `BF748BF494C0176D`）。

## 六、离线复核（已核验）

改码前探针 `C:\Temp\ecclaw-verify\e64\probe64.cjs`（7951 B / `A4167900525F255B`）→ `probe.json`（4643 B / `E561095BE38D9332`）· `probe.txt`（836 B / `1B95A560AB9F2C31`）：11 例（10 合成 + 真实 e60 `page-chat.png`，`decodePng` 后传入）比对 `diffWithinRect` 与 `diffNoiseRegions` 单区域 —— 逐字段**全等** `allEqual=true` / `total=11` / `unequal=[]`；真实对 `d=2431 / i=2431 / o=0 / within=true`；改码前 `hasResolveStatusBarRegion=false`，既有导出含 `STATUS_BAR_FALLBACK_REASON · STATUS_BAR_MASK_HINT · STATUS_BAR_RECT · STATUS_BAR_RECT_ANCHOR · diffNoiseRegions · diffWithinRect · resolveNoiseRegions · resolveStatusBarRect`。

复核 `C:\Temp\ecclaw-verify\e64\verify64.cjs`（9141 B / `107EBF161A1FCEB5`）→ `verify.json`（6282 B / `8F85154A7F99CE85`）· `verify.txt`（2024 B / `13946D1B43EBF23D`）：`engineEqual=true`（8 / 8）、`regionProjAll=true`。

**A. 引擎等价（8 例，7 合成 + 1 真实；`diffWithinRect` vs `diffNoiseRegions` 逐字段）**：

| 用例 | `diffPixels` | `insidePixels` | `outsidePixels` | `withinRect` |
|---|---|---|---|---|
| 纯矩形内 10 点 | 9 | 9 | 0 | true |
| 混合（3 内 1 外） | 4 | 3 | 1 | false |
| 矩形外 5 点 | 5 | 1 | 4 | false |
| 零差异 | 0 | 0 | 0 | false |
| 边界 8 点（4 内 4 外） | 8 | 4 | 4 | false |
| 自定义矩形 `{1,2,10,20}` 5 点（3 内 2 外） | 5 | 3 | 2 | false |
| RGBA 64×48 单点 | 1 | 1 | 0 | true |
| 真实 e60 `page-chat.png` | 2431 | 2431 | 0 | true |

**B. `resolveStatusBarRegion` 投影一致（4 例）**：

| 入参 | 区域对象（`x0–x1 × y0–y1` · `hx/vy`） | `resolveStatusBarRect` 投影一致 |
|---|---|---|
| 参考 / 缺参 | 259–526 × 1330–1349 · `left/bottom` | true |
| geometry 2522×1518 | 259–526 × 1491–1510 · `left/bottom` | true |
| geometry 2520×1577 | 259–526 × 1550–1569 · `left/bottom` | true |
| 自定义 `{1,2,10,20}` @2520×1577 | 1–2 × 230–240 · `left/bottom` | true |

**C. 8 对真实历史截图（与 E63 verify 同源）**：

| 轮次（几何） | 对 | `statusBarMask.adapted` / scanned | `fallback` | known | bar | content | 区域 `adapted` | 区域 `fallback` | 区域 `escaped` |
|---|---|---|---|---|---|---|---|---|---|
| e60（2522×1357） | 干净 | 0 / 12 | 0 | 2 | 2 | 10 | 0 | 0 | 0 |
| e60（2522×1357） | 交互 | 0 / 3 | 0 | 4 | 3 | 0 | 0 | 0 | 0 |
| e42（2522×1518） | 干净 | 12 / 12 | 0 | 2 | 2 | 10 | 2 | 0 | 0 |
| e42（2522×1518） | 交互 | 3 / 3 | 0 | 4 | 3 | 0 | 3 | 0 | 0 |
| e41（2520×1577） | 干净 | 12 / 12 | 0 | 2 | 2 | 10 | 2 | 0 | 0 |
| e41（2520×1577） | 交互 | 3 / 3 | 0 | 4 | 3 | 0 | 3 | 0 | 0 |
| e45（2520×1577） | 干净 | 12 / 12 | 0 | 2 | 2 | 10 | 2 | 0 | 0 |
| e45（2520×1577） | 交互 | 3 / 3 | 0 | 4 | 3 | 0 | 3 | 0 | 0 |

逐对核对：分桶（known 2/4、bar 2/3、content 10/0）、`statusBarMask.adapted`（0/12 与 12/12 · 3/3）、`fallback`（全 0）、区域 `adapted` / `fallback` / `escaped` —— 与 E63 基线逐项一致（零回归）。

## 七、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e64-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e64-audit`；`2026-12-27T03:55:02.818Z → 2026-12-27T04:00:33.983Z` 约 5 分 31 秒（进程墙钟 `2026-12-27 11:55:02 → 2026-12-27 12:00:50`，348 秒），退出码 0；跑后 `Get-Process ecclaw` 0、端口 9415 无孤儿连接。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 当轮几何：51 张 PNG 全为 **2522×1357（参考几何）** ⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback` 0（干净 12 张 details `geometryFallback: false`、交互 3 张 `geometryFallback: false`，无 `undefined` 字段）。
- 干净态（vs 有数据态）：known 2（`page-desktop.png` · `page-packages.png`）/ bar 2（`page-chat.png` · `page-help.png`）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`。
- 交互态（vs 有数据态）：known 4（`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`）/ bar 3（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`。
- 内嵌门禁：out **99 / 0** · gui **219 / 0** · ecom **1574 / 0 / WARN 3**，三者 `baselineMatch: true`、退出码 0。
- 产物：磁盘 Markdown == `renderMarkdown(report)`（14722 字符，true）；Markdown 无「未适配」提示行（`fallback 0`，符合预期），§八 含 E64 整行；`e36-visual-audit.json` 143158 B / `8BB890A7C725762E`、`e36-visual-audit.md` 22649 B / `1336F9591FBB9D25`、`e2e.txt` 18303 B / `878A1BCFA12F3C59`。
- 含义：参考几何下分桶与 E63 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0）；E64 的引擎委托（`diffWithinRect` ⇒ `diffNoiseRegions`）在真实界面态上未改变任何既有输出（`statusBarMask.adapted 0` / `fallback 0`）；引擎等价性由 §六 离线复核与 21.13 组覆盖。

## 八、边界与诚实清单

- 本轮只做**引擎层统一**：判定函数 `classifyStatusBarMask`、开关 `--no-status-bar-mask`、分桶键（`diffKnownNoise` / `diffStatusBarNoise`）、Markdown 文案、`statusBarMask` 输出字段全部不变。
- 判定级合并（状态条并入 `KNOWN_NOISE_REGIONS` / 新增「关闭区域掩膜」开关）**本轮不做**（§三）。`resolveStatusBarRegion` 返回的区域对象目前只被 `resolveStatusBarRect` 消费（投影），未接入 `diffNoiseRegions` 的 `perRegion` 输出。
- 矩形内 2431 px 盲区照旧（E57 既有边界）。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E63 未提交改动 + 23 份未跟踪报告（ec-41…ec-63），本轮再新增 `ec-64-report.md`；HEAD `c6440b2`；② 等价性由 11 例探针 + 21.13 组 + 8 对真实截图覆盖，未做全量历史报告重放（历史 json 不齐）；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e64\` 与 `C:\Temp\ecclaw-verify\e64-audit\`。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（131362 B / `69C7C45DBB6A23AF`）· `tools/e36-visual-audit-selftest.cjs`（159630 B / `FA8A672EB236CDCC`）· `tools/e35-data-selftest.cjs`（5642 B / `5CB15836ABCA48EF`，未动）
- 探针（改码前）：`C:\Temp\ecclaw-verify\e64\probe64.cjs`（7951 B / `A4167900525F255B`）· `probe.json`（4643 B / `E561095BE38D9332`）· `probe.txt`（836 B / `1B95A560AB9F2C31`）
- 离线复核：`C:\Temp\ecclaw-verify\e64\verify64.cjs`（9141 B / `107EBF161A1FCEB5`）· `verify.json`（6282 B / `8F85154A7F99CE85`）· `verify.txt`（2024 B / `13946D1B43EBF23D`）· 自测日志 `selftest.txt`（19 B / `2A1BC745C41B7C05`）· `e35selftest.txt`（9023 B / `BF748BF494C0176D`）· 补丁脚本 `patch64.cjs`（11821 B / `31733603C3CAA756`）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §二十五 · `docs/relay/c46-gate-baseline.md` §八十六 · `task.md` 第二百八十五阶段 · `README.md` §5.277 · `handoff-ecclaw-ecommerce-e64-2026-12-27.md`（仓库根，gitignored）

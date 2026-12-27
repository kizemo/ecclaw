# E61 报告：已知噪声区域跨几何自适应（锚定相对坐标）

- 日期：2026-12-27 · 批次：E61 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e60-2026-12-27.md` §六 候选 2「区域坐标跨几何自适应（设计题）」
- 工具：`tools/e36-visual-audit.cjs` 119558 B / `FBF3BC0FDE97B54A` · `tools/e36-visual-audit-selftest.cjs` 136704 B / `8C7425B318190D65`

## 一、背景与目标

E60 把 `KNOWN_NOISE` 保留 6 键中 5 键改为区域掩膜，但区域坐标硬编码在参考几何 2522×1357（`KNOWN_NOISE_REGIONS_GEOMETRY`）。而历史真实截图的几何不止一种（同一 DPR 1.75 下窗口被工作区夹住的真实产物）：2522×1357（E60 / E59）、2522×1518（E42）、2520×1577（E41 / E45）。E60 口径下后两种几何的 known 页会退化为整页白名单（`fallback`），区域掩膜在高几何下形同虚设。

E61 目标：给区域坐标加边缘锚点，从参考几何解析到实际截图几何；引入**几何家族守卫**，仅家族内启用自适应，家族外仍按 E60 退化；补自测 + 三种真实几何 8 对截图离线复核 + 端到端实跑。

## 二、口径

- **参考几何不变**：2522×1357（`KNOWN_NOISE_REGIONS_GEOMETRY`）。
- **几何家族**：`KNOWN_NOISE_REGIONS_FAMILY = { minWidth: 2520, maxWidth: 2522, minHeight: 1355, maxHeight: 1577 }`——同一 DPR 下工作区夹住窗口产生的真实几何区间。
- **锚点模型**：每区域带 `hx`（`'left'` / `'right'`）与 `vy`（`'top'` / `'bottom'`）。`hx='left'` ⇒ x 不变；`hx='right'` ⇒ dx = 实际宽 − 2522；`vy='top'` ⇒ y 不变；`vy='bottom'` ⇒ dy = 实际高 − 1357；平移后下限夹 0、上限不夹；**参考几何下解析恒等**（E60 断言零改动）。
- **区域锚点表**：

| 键 | 区域（参考几何 2522×1357，含端点） | 锚点 |
|---|---|---|
| `page-wb-menu.png` / `page-desktop.png` | 问候语 y282–314 × x136–203 · 时钟 y402–425 × x137–215 · 日期星期 y450–468 × x137–292 | 左 + 顶 |
| 同上 | 底部状态条 y1330–1349 × x259–526 | 左 + 底（H−1357） |
| `page-packages.png` | 端口号文字 y400–415 × x611–663 · 左侧包列表行带 y256–812 × x124–308 | 左 + 顶 |
| 同上 | 滚动条 y720–1115 × x2496–2523 | 右（W−2522）+ 顶（垂直并集带，覆盖实测 y724–829 / 907–1029 / 978–1111） |
| 同上 | **演示平台包卡片行 y1446–1524 × x1221–2206**（新增区域；高几何 1518/1577 下才露出的数据态夹具两行带 y1448–1482 / y1501–1520） | 左 + 顶 |
| 同上 | 底部状态条 y1330–1349 × x259–526 | 左 + 底 |
| `page-automation-editor.png` / `page-automation-editor-invalid.png` | 用户数据目录路径串 y120–146 × x1226–1548 | 左 + 顶 |
| `page-packages-probe.png` | `null`（保持整页白名单） | — |

- **判定（`classifyNoiseRegions(bufA, bufB, regions, geometry?)`）**：
  - 显式传 `geometry` ⇒ 保持 E60 精确语义（不解析锚点，尺寸不等即 `declared-geometry-mismatch`）；
  - 缺省 ⇒ 尺寸 == 参考几何 2522×1357 ⇒ 原样使用区域（`geometryAdapted: false`）；
  - 缺省且尺寸在家族内、非参考几何 ⇒ `resolveNoiseRegions` 解析后判定（`geometryAdapted: true`）；
  - 缺省且尺寸在家族外 ⇒ `{ ok: false, reason: 'declared-geometry-mismatch', width, height }`（沿用 E60 退化口径：整页白名单 + `fallback`）。
- 同 E60：只提示、不写 `problems`、不改 `ok`、不改默认参考目录；`--no-status-bar-mask` 不影响区域掩膜；`page-packages-probe.png` 保持整页白名单。

## 三、改动明细

- `tools/e36-visual-audit.cjs`（119558 B / `FBF3BC0FDE97B54A`，E60 基线 112078 B / `B825A250024B9556`）：新增常量 `KNOWN_NOISE_REGIONS_FAMILY`；`KNOWN_NOISE_REGIONS` 每区域加 `hx` / `vy` 锚点，滚动条 y 扩为跨几何并集带 y720–1115，新增区域「演示平台包卡片行」x1221–2206 × y1446–1524；新增纯函数 `isKnownNoiseFamilyGeometry` / `resolveNoiseRegion` / `resolveNoiseRegions`；重写 `classifyNoiseRegions`（显式 geometry 精确语义 / 缺省按尺寸自动解析或退化）并返回 `geometryAdapted`；`compareDirs` 的 `knownNoiseRegionMask` 初始对象增 `family` 与 `adapted` 计数，details 每项增 `geometryAdapted`；Markdown §八诚实口径新增 E61 整行（E60 旧逐字串保留）；`usage()` 在 E60 与 E44 之间新增「口径（E61 已知噪声区域跨几何自适应）」段；`KNOWN_NOISE_REGION_HINT` 改为 E61 说明；`module.exports` 新增导出 `KNOWN_NOISE_REGIONS_FAMILY` / `isKnownNoiseFamilyGeometry` / `resolveNoiseRegion` / `resolveNoiseRegions`。
- `tools/e36-visual-audit-selftest.cjs`（136704 B / `8C7425B318190D65`，E60 基线 125272 B / `CCC14618DA8983D4`）：新增第 21.10 组 **25 条**断言（家族常量与内外判定、参考几何恒等、1518 状态条底锚定、1577 滚动条右锚定与并集带、1577 卡片行两行带、`classifyNoiseRegions` 命中/逃逸/家族外/显式 geometry、2522×1518 与 2520×1577 合成 PNG 夹具的 `compareDirs` adapted/protected/escaped/fallback、Markdown E61 句、usage 顺序、导出）⇒ 自测 516 → **541 / 0**。
- 产品代码零改动（`src/**` / `electron/**` / `resources/**` / `package.json` / `electron-builder.yml` 未触碰）。

## 四、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` → **PASS=541 FAIL=0**（E60 基线 516 / 0，+25；退出码 0）。
- `node tools/e35-data-selftest.cjs` → **PASS=102 FAIL=0**（零改动，`E35_LOCKED` 未动）。
- 工具源哈希：`tools/e36-visual-audit.cjs` 119558 B / `FBF3BC0FDE97B54A`；`tools/e36-visual-audit-selftest.cjs` 136704 B / `8C7425B318190D65`。

## 五、离线复核（已核验）

探针 / 复核脚本只落 `C:\Temp\ecclaw-verify\e61\`：`probe.cjs`（4931 B / `886EA2BDA6CF1691`）→ `probe.json`（21279 B / `E10CDD4246B0C3DD`）；`verify.cjs`（3604 B / `6932FB5E0C3D02E1`）→ `verify.json`（15716 B / `8E835872AC60D429`）· `verify.txt`（8070 B / `CCEFEF25BAE33A34`）。`verify.cjs` 对 E60 / E42 / E41 / E45 四轮真实截图的 8 对目录循环调用 `audit.compareDirs(dirA, dirB, { statusBarMask: true })`，逐项对照**现行工具口径**重算。

| 对照 | 几何 | known 张数 | adapted | bar | content | escaped | fallback |
|---|---|---|---|---|---|---|---|
| e60 干净 | 2522×1357 | 2（desktop · packages） | 0（参考几何恒等） | 2（chat · help） | 10 | 0 | 0 |
| e60 交互 | 2522×1357 | 4（editor-invalid · editor · probe · wb-menu） | 0 | 3 | 0 | 0 | 0 |
| e42 干净 | 2522×1518 | 2（desktop · packages） | 2 | 0 | 12 | 0 | 0 |
| e42 交互 | 2522×1518 | 4 | 3 | 0 | 3（chat-side · help-search · settings-search） | 0 | 0 |
| e41 干净 | 2520×1577 | 2（desktop · packages） | 2 | 0 | 12 | 0 | 0 |
| e41 交互 | 2520×1577 | 4 | 3 | 0 | 3 | 0 | 0 |
| e45 干净 | 2520×1577 | 2（desktop · packages） | 2 | 0 | 12 | 0 | 0 |
| e45 交互 | 2520×1577 | 4 | 3 | 0 | 3 | 0 | 0 |

明细（`withinRegions: true` / `outsidePixels: 0` 全部成立）：

- e42 干净：page-desktop.png diff 2693（时钟 262、底部状态条 2431）；page-packages.png diff 26889（端口号文字 306、左侧包列表行带 13967、滚动条 1862、演示平台包卡片行 8323、底部状态条 2431）。
- e42 交互：两张编辑器各 3096（用户数据目录路径串）；page-wb-menu.png diff 2722（时钟 291、底部状态条 2431）。
- e41 干净：page-desktop.png diff 2691（时钟 260、底部状态条 2431）；page-packages.png diff 29922（端口号文字 325、左侧包列表行带 13967、滚动条 2038、演示平台包卡片行 11161、底部状态条 2431）。
- e41 交互：两张编辑器各 3096；page-wb-menu.png diff 2715（时钟 284、底部状态条 2431）。
- e45 干净：page-desktop.png diff 2726（时钟 295、底部状态条 2431）；page-packages.png diff 29860（端口号文字 263、左侧包列表行带 13967、滚动条 2038、演示平台包卡片行 11161、底部状态条 2431）。
- e45 交互：两张编辑器各 3096；page-wb-menu.png diff 2904（时钟 473、底部状态条 2431）。

过程记录：初版「演示平台包卡片行」只声明 y1446–1484（覆盖 1518 几何的 y1448–1479 带）；对 2520×1577 复核时 page-packages.png 仍有 2308 px 逃逸（bbox y1501–1520 × x1236–2104）⇒ 裁剪图 `crop-1448.png`（24680 B / `598F14034B5DEAD3`）与 `crop-1501.png`（6602 B / `A90E324E9CCF886B`）确认是数据态夹具第二行演示包（`douyin` / `ecclaw-observer-demo`、`demo-crm` / `demo-shop`）⇒ 区域 y1 扩到 1524 后清零，3 种几何 8 对全部零逃逸。

## 六、端到端实跑（已核验）

- 命令：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e61-audit`（默认开状态条掩膜；E60/E61 区域掩膜始终开启）。
- 窗口：`2026-12-27T02:31:27.367Z → 2026-12-27T02:37:35.091Z`（约 6 分 08 秒，退出码 0）。
- 结论：`ok: true` / `problems: []` / `error: ""` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []`；`statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 干净态 vs 有数据态：same 0 / diff 14 / onlyA 0 / onlyB 0；`diffKnownNoise` = page-desktop.png · page-packages.png；`diffStatusBarNoise` = page-chat.png · page-help.png；`diffContent` 10 张；区域掩膜 geometry 2522×1357 / scanned 2 / protected 2 / adapted 0 / escaped 0 / skipped 0 / fallback 0 / wholePage []。明细：page-desktop.png diff 2716 px / 区域 2716 px / 区域外 0 px（命中 时钟 285、底部状态条 2431）；page-packages.png diff 18297 px / 区域 18297 px / 区域外 0 px（命中 端口号文字 437、左侧包列表行带 13967、滚动条 1462、底部状态条 2431）。
- 交互态 · 干净态 vs 有数据态：same 1 / diff 7 / onlyA 0 / onlyB 7；`diffKnownNoise` = page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png；`diffStatusBarNoise` = page-chat-side.png · page-help-search.png · page-settings-search.png；`diffContent` 0 张；区域掩膜 scanned 3 / protected 4 / adapted 0 / escaped 0 / fallback 0 / wholePage [{"file":"page-packages-probe.png","reason":"declared-whole-page"}]。明细：page-automation-editor-invalid.png diff 3096 px / 区域 3096 px / 区域外 0 px（用户数据目录路径串 3096）；page-automation-editor.png diff 3096 px / 区域 3096 px / 区域外 0 px（用户数据目录路径串 3096）；page-wb-menu.png diff 2657 px / 区域 2657 px / 区域外 0 px（命中 时钟 226、底部状态条 2431）。
- 其余四条对照：compareDataVsRef diff 14（几何不一致） · compareCleanVsRef diff 11（几何不一致） · compareInteractionDataVsRef diff 13（几何不一致） · compareInteractionCleanVsRef diff 8（几何不一致）。
- 内嵌门禁：out 99/0 · gui 219/0 · ecom 1574/0/3（`baselineMatch: true` ×3；耗时 out 2769 ms · gui 17866 ms · ecom 22586 ms）；几何：2522×1357 ×51；`geometryMismatch: true` / 4 条对照；视口 CSS 1441×775 × DPR 1.75 ⇒ 期望/实测 PNG 2522×1357（`pngMatch: true`）。
- 磁盘 Markdown == `renderMarkdown(report)` 成立（13363 字符）；Markdown 20226 B / `B2A7C8A5C62FC5E4`。
- 说明：本轮当轮几何为参考几何 2522×1357 ⇒ 区域掩膜 `adapted: 0`（恒等路径），分桶与 E60 端到端基线一致；跨几何自适应路径由离线复核（§五）与自测 21.10 组覆盖。

## 七、边界与诚实清单

- 家族外（宽 <2520 或 >2522、高 <1355 或 >1577，如旧合成夹具 540×1360、DPR 漂移、2522×1578）仍退化为整页白名单并记 `fallback`（reason 仍为 `declared-geometry-mismatch`），与 E60 行为一致。
- 显式传 `geometry` 的 `classifyNoiseRegions` 保持精确语义（不解析锚点），兼容旧调用与旧测试 `cRegOk`。
- 锚点模型假设：左 / 顶锚定区域不随宽高平移（实测 1518 / 1577 几何的问候语 / 时钟 / 列表行带 / 路径串 / 卡片行坐标与参考几何一致）；滚动条水平右锚定、垂直位置随窗口高度漂移 ⇒ 用并集带 y720–1115 而非锚定；底部状态条底锚定（实测 H−1357 平移：1357→y1330–1349、1518→y1491–1510、1577→y1550–1569）。
- 区域掩膜**不能**识别「变化恰落在允许区域内」的真实内容回归；`page-packages-probe.png` 仍整页白名单。
- 本轮**未 commit / 未 push**（未获逐文件点名授权）；HEAD `c6440b2`；工作区含 E41–E60 未提交改动 + 21 份未跟踪报告（ec-41…ec-61）；未跑 L1 全量 / 未跑真站套件 / 未出包（零源码改动，未达 L1 触发条件）。
- 端到端为一次真实实跑，不参与门禁计数；本轮当轮几何 2522×1357 取决当轮外部屏幕；离线复核用的是历史真实截图（e60 / e42 / e41 / e45 目录），非本轮新截。
- 既有 E43–E60 组自测夹具（2520×1577 假 PNG 头 / 540×1360 / 显式 geometry）全部零改动零回归；E60 断言只在参考几何恒等路径上运行，与 E61 兼容。

## 八、证据路径

- 端到端报告：`C:\Temp\ecclaw-verify\e61-audit\e36-visual-audit.json`（137685 B / `1EBF6517AC97DC9D`）· `e36-visual-audit.md`（20226 B / `B2A7C8A5C62FC5E4`）· 运行日志 `C:\Temp\ecclaw-verify\e61\e2e.txt`（17268 B / `F91FA35F0C20F2BC`）
- 探针与复核脚本（只落 `C:\Temp\ecclaw-verify\e61\`）：`probe.cjs` · `probe.json` · `probe.txt` · `pkg-bands.txt` · `verify.cjs` · `verify.json` · `verify.txt` · `verify-run.txt` · `crop.cjs` · `crop2.cjs` · `crop-1448.png` · `crop-1501.png` · `selftest.txt` · `e35-selftest.txt`
- 上游报告：`docs/ecommerce-integration/ec-60-report.md` · 基线：`docs/relay/c46-gate-baseline.md` §八十二 / §八十三 · 口径：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §二十一 / §二十二

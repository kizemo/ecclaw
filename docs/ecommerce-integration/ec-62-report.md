# E62 报告：状态条矩形掩膜跨几何自适应（底锚定 + 家族守卫）

- 日期：2026-12-27 · 批次：E62 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e61-2026-12-27.md` §五 未验证「`STATUS_BAR_RECT` 掩膜（E57 / E58）未动」· `docs/ecommerce-integration/ec-61-report.md`
- 工具：`tools/e36-visual-audit.cjs` 126539 B / `18ED4451ED681956` · `tools/e36-visual-audit-selftest.cjs` 145592 B / `8B0DBC04AB2E36B9`

## 一、背景与目标

E61 让**已知噪声区域**（`KNOWN_NOISE` 6 键 + 区域集合）跨几何自适应（锚定相对坐标 + 几何家族守卫），但 E57 / E58 引入的**底部状态条矩形掩膜**（`STATUS_BAR_RECT = x259–526 × y1330–1349`，默认接管、可 `--no-status-bar-mask` 关）仍硬编码在参考几何 2522×1357。

后果：在真实高几何（同一 DPR 1.75 下窗口被工作区夹住的历史轮次：E42 2522×1518、E41 / E45 2520×1577）下，纯状态条差异页（干净态 `page-chat.png` / `page-help.png`，交互态 `page-chat-side.png` / `page-help-search.png` / `page-settings-search.png`）的差异簇落在 `y1491–1510`（1518）与 `y1550–1569`（1577），**落在旧矩形之外** ⇒ 不进 `diffStatusBarNoise`，掉进 `diffContent`（E61 复核记录：e42 / e41 / e45 干净 content 12、交互 content 3）。

E62 目标：状态条矩形掩膜与 E61 同风格跨几何自适应 —— 锚点 `STATUS_BAR_RECT_ANCHOR = { hx: 'left', vy: 'bottom' }`（底边随高度平移）+ 沿用 E61 几何家族守卫；参考几何下恒等、零回归。

## 二、口径

| 项 | 值 |
|---|---|
| 参考矩形（保留原值） | `STATUS_BAR_RECT = { x0: 259, x1: 526, y0: 1330, y1: 1349 }`（参考几何 2522×1357，含端点） |
| 锚点 | `STATUS_BAR_RECT_ANCHOR = { hx: 'left', vy: 'bottom' }`：`hx:'left'` ⇒ x 偏移不随宽平移（不解析）；`vy:'bottom'` ⇒ `dy = 实际高 − 1357`，下限夹 0、上限不夹 |
| 参考几何 | 复用 `KNOWN_NOISE_REGIONS_GEOMETRY`（2522×1357），不新建重复常量 |
| 几何家族 | 复用 `KNOWN_NOISE_REGIONS_FAMILY = { minWidth: 2520, maxWidth: 2522, minHeight: 1355, maxHeight: 1577 }`，不新建重复常量 |
| 解析函数 | `resolveStatusBarRect(geometry, rect, refGeometry)` → `{ x0, x1, y0, y1 }`；参考几何（或无 geometry）恒等返回；1518 ⇒ y1491–1510；1577 ⇒ y1550–1569；自定义 `{1,2,10,20}` @2520×1577 ⇒ `{1,2,230,240}` |

**判定分层**（`classifyStatusBarMask(bufA, bufB, rect, geometry)`，与 E61 `classifyNoiseRegions` 同构）：

| 入参 | 行为 |
|---|---|
| 显式 `geometry` | 精确语义：pngDimensions 守卫（缺 PNG 头 ⇒ `{ ok:false, reason:'declared-geometry-mismatch' }` w0/h0；两图尺寸不等 ⇒ `geometry-mismatch`；与声明几何不等 ⇒ `declared-geometry-mismatch` 带实际宽高）；**不解析锚点** |
| 显式 `rect`（无 `geometry`） | 精确矩形（E57 / E58 语义不变） |
| 两者缺省（自动模式） | 两图同几何且为参考几何 ⇒ 基础矩形（`geometryAdapted: false`）；同几何且家族内非参考 ⇒ `resolveStatusBarRect` 解析后判定（`geometryAdapted: true`）；尺寸不等 / PNG 头坏 / 家族外 ⇒ 保持基础矩形（**不 skipped、不退出**） |

**输出面**：`statusBarMask` 新增 `geometry`（`{ width: 2522, height: 1357 }` 参考几何）、`family`（min/max）、`adapted` 计数（被锚定解析的张数，含「整张差异都在矩形内」与「矩形内 2431 但矩形外仍有差异」两类）；`details` 每项新增 `geometryAdapted` 与 `rect`（生效矩形）；`statusBarMask.rect` 仍登记基础矩形（E57 既有断言依赖）。

**Markdown**：非 adapted 路径文案**逐字不变**（`差异全落在 y1330–1349 × x259–526，只提示`；汇总块 `（全在矩形内）`）；adapted 路径经 `barRectText(c)` 改写为 `差异全落在按几何锚定解析的底部状态条矩形内（E62：y1491–1510 × x259–526），只提示`，汇总块逐条追加 `（E62 锚定矩形 y…–… × x…–…）`。

只提示、不改 `ok`、不写 `problems`、不改默认参考目录、`--no-status-bar-mask` 语义不变。

## 三、改动明细

`tools/e36-visual-audit.cjs`（119558 B / `FBF3BC0FDE97B54A` → 126539 B / `18ED4451ED681956`）：

- 新增常量 `STATUS_BAR_RECT_ANCHOR = { hx: 'left', vy: 'bottom' }`（含 E62 注释块）。
- 新增纯函数 `resolveStatusBarRect(geometry, rect, refGeometry)`（位于 `resolveNoiseRegions` 之后，内部复用 `resolveNoiseRegion`）。
- 重写 `classifyStatusBarMask(bufA, bufB, rect, geometry)`：按上表三层判定，返回 `Object.assign({ ok: true, geometryAdapted, rect }, d)`。
- `compareDirs`：`statusBarMask` 初始对象增 `geometry` / `family` / `adapted: 0`；调用改 `classifyStatusBarMask(bufA, bufB, o.rect)`；成功且 `res.geometryAdapted` ⇒ `adapted++`；details 增 `geometryAdapted` / `rect`。
- Markdown：新增 `barRectText(c)`，`barWarn` / `pushBarNoise` 改用它；汇总块 adapted 行追加锚定矩形。
- Markdown §八「诚实口径」在 E61 行后新增 E62 整行；`usage()` 在 E61 与 E44 之间新增「口径（E62 状态条矩形掩膜跨几何自适应）」5 行。
- `module.exports` 新增 `STATUS_BAR_RECT_ANCHOR`、`resolveStatusBarRect`。

`tools/e36-visual-audit-selftest.cjs`（136704 B / `8C7425B318190D65` → 145592 B / `8B0DBC04AB2E36B9`）：

- 新增第 **21.11** 组（自包含嵌套块，**25 条**断言）：锚点常量、`resolveStatusBarRect` 恒等 / 1518 / 1577 / 自定义 / 缺参、自动模式 1518 命中与旧位置逃逸、参考几何 `adapted:false`、显式 rect 精确、显式 geometry 匹配 / 不匹配 / 尺寸不等、家族外 540×1360 旧行为、`compareDirs` 1518 与 1577 目录、details `rect` / `geometryAdapted`、`masked` / `slimOn` 路径 `adapted:0`、Markdown 三断言、`usage()` 顺序、导出。
- 既有断言零改动（E57 / E58 / E60 / E61 全部断言串保持）。

## 四、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=566 FAIL=0**（E61 基线 541 / 0，+25 = 21.11 组）日志 `C:\Temp\ecclaw-verify\e62\selftest.txt`（19 B / `4E827981FE7E0CBD`）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动：`e35-data-selftest.cjs` 5642 B / `5CB15836ABCA48EF`）。

## 五、离线复核（已核验）

`C:\Temp\ecclaw-verify\e62\verify.cjs`（4340 B / `EC6D92B1B7214808`）→ `verify.json`（43262 B / `DE9B5A7A236B6B3B`）· `verify.txt`（15826 B / `658196700B775CE0`）：对四轮真实截图 8 对目录重算（每对含干净态 14 张、交互态 8 张）。

| 轮次（几何） | 对 | 状态条 `adapted` | known | bar | content | 桶结论 |
|---|---|---|---|---|---|---|
| e60（2522×1357 参考） | 干净 | 0 / 12 | 2 | 2 | 10 | 与 E61 基线逐项一致 |
| e60（2522×1357 参考） | 交互 | 0 / 3 | 4 | 3 | 0 | 与 E61 基线逐项一致 |
| e42（2522×1518） | 干净 | **12 / 12** | 2 | 2 | 10 | 锚定矩形 y1491–1510 × x259–526 |
| e42（2522×1518） | 交互 | **3 / 3** | 4 | 3 | 0 | 同上 |
| e41（2520×1577） | 干净 | **12 / 12** | 2 | 2 | 10 | 锚定矩形 y1550–1569 × x259–526 |
| e41（2520×1577） | 交互 | **3 / 3** | 4 | 3 | 0 | 同上 |
| e45（2520×1577） | 干净 | **12 / 12** | 2 | 2 | 10 | 锚定矩形 y1550–1569 × x259–526 |
| e45（2520×1577） | 交互 | **3 / 3** | 4 | 3 | 0 | 同上 |

明细：高几何下 `page-chat.png` / `page-help.png`（以及交互态 `page-chat-side.png` / `page-help-search.png` / `page-settings-search.png`）的 `diffPixels` 恰为 **2431**、`insidePixels 2431`、`outsidePixels 0`、`withinRect: true`，`rect` 为锚定矩形、`geometryAdapted: true`；`page-automation.png` 等其余各页 `insidePixels 2431`、`outsidePixels > 0`（`withinRect: false`，仍按原逻辑进 `diffContent`）。即：3 张纯状态条页由 `diffContent` 归位到 `diffStatusBarNoise`（干净 content 12 → 10、bar 0 → 2；交互 content 3 → 0、bar 0 → 3），分桶与参考几何完全对齐。

对 e60（参考几何）逐项：`adapted 0`、`rect y1330–1349 × x259–526`、`geometryAdapted false`，与 E61 基线零差异。

## 六、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e62-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e62-audit`；`2026-12-27T03:10:54.670Z → 03:16:31.198Z` 约 5 分 37 秒（进程墙钟 `11:10:54 → 11:16:47`，353 秒），退出码 0；跑后 `Get-Process ecclaw` 0、端口 9415 无孤儿连接。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 当轮几何 **2522×1357（参考几何）**（geometryProbeCount 8、geometrySwitchCount 0）：`statusBarMask` 登记 `geometry { width: 2522, height: 1357 }` / `family { minWidth: 2520, maxWidth: 2522, minHeight: 1355, maxHeight: 1577 }` / `rect x259–526 × y1330–1349` / `adapted: 0`。
- 干净态（vs 有数据态）：known 2（`page-desktop.png` · `page-packages.png`）/ **bar 2**（`page-chat.png` · `page-help.png`，`diffPixels 2431` · `insidePixels 2431` · `outsidePixels 0` · `withinRect: true` · `geometryAdapted: false` · `rect y1330–1349 × x259–526`）/ content 10；状态条掩膜 `scanned 12` / `adapted 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `escaped 0`。
- 交互态（vs 有数据态）：known 4（`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`）/ **bar 3**（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`，各 2431 px 全在矩形内）/ content 0；状态条掩膜 `scanned 3` / `adapted 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `escaped 0`。
- 内嵌门禁：out **99 / 0** · gui **219 / 0** · ecom **1574 / 0 / WARN 3**，三者 `baselineMatch: true`、退出码 0。
- 产物：51 张 PNG 全部 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（13872 字符，true）；`e36-visual-audit.json` 142285 B / `7AF29914D842F3FB`、`e36-visual-audit.md` 21216 B / `B1B071A607CFC26E`、`e2e.txt` 18113 B / `64BCC5DD4F987FDF`。
- 含义：参考几何下自动模式恒等（`adapted 0`），Markdown 未触发 E62 锚定文案（既有文案零变动），分桶与 E61 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0）；跨几何路径（2522×1518 / 2520×1577）由 §五 离线复核与 21.11 组覆盖。

## 七、边界与诚实清单

- 家族外几何（宽 <2520 或 >2522、高 <1355 或 >1577，如 540×1360 / 2522×1578 / DPR 漂移）在自动模式下保持**基础矩形**（与 E58 旧行为一致，不 skipped、不退出）；显式 `geometry` 保持精确语义；显式 `rect` 保持精确矩形。
- 锚点只假设 `hx:'left'`（状态条 x 偏移不随宽平移）与 `vy:'bottom'`（贴底）；若未来状态条变宽 / 换位，需要改 `STATUS_BAR_RECT` 与锚点。
- 矩形掩膜仍**不能**识别落在允许矩形内的内容回归（矩形内 2431 px 是盲区，属 E57 既有边界）。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E61 未提交改动 + 22 份未跟踪报告（ec-41…ec-62）；HEAD `c6440b2`；② 跨几何自适应路径由离线复核（e42 / e41 / e45 真实截图 8 对）与 21.11 组覆盖，当轮端到端几何取决外部屏（若为参考几何则 `adapted 0`）；③ 未跑 L1 全量 / 未跑真站套件 / 未出包；④ 端到端为一次真实实跑，不参与门禁计数；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e62\` 与 `C:\Temp\ecclaw-verify\e62-audit\`。

## 八、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（126539 B / `18ED4451ED681956`）· `tools/e36-visual-audit-selftest.cjs`（145592 B / `8B0DBC04AB2E36B9`）· `tools/e35-data-selftest.cjs`（5642 B / `5CB15836ABCA48EF`，未动）
- 离线复核：`C:\Temp\ecclaw-verify\e62\verify.cjs`（4340 B / `EC6D92B1B7214808`）· `verify.json`（43262 B / `DE9B5A7A236B6B3B`）· `verify.txt`（15826 B / `658196700B775CE0`）· 自测日志 `selftest.txt`（19 B / `4E827981FE7E0CBD`）
- 端到端：`C:\Temp\ecclaw-verify\e62-audit\e36-visual-audit.json`（142285 B / `7AF29914D842F3FB`）· `e36-visual-audit.md`（21216 B / `B1B071A607CFC26E`）· `C:\Temp\ecclaw-verify\e62\e2e.txt`（18113 B / `64BCC5DD4F987FDF`）· `e2e-meta.txt`（`EXIT=0 START=2026-12-27 11:10:54 END=2026-12-27 11:16:47 SEC=353`）
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §二十三 · `docs/relay/c46-gate-baseline.md` §八十四 · `task.md` 第二百八十三阶段 · `README.md` §5.275 · `handoff-ecclaw-ecommerce-e62-2026-12-27.md`（仓库根，gitignored）

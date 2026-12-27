# E47 报告：`page-packages.png` 动态端口噪声登记进 `KNOWN_NOISE`

- 批次：E47（顺延批次，2026-12-26）
- 承接：`handoff-ecclaw-ecommerce-e46-2026-12-26.md` §七 **第 1 条**「`page-packages.png` 动态端口噪声登记进 `KNOWN_NOISE`」
- 性质：**工具改动**（`tools/e36-visual-audit.cjs` 的 `KNOWN_NOISE` 增一项）+ 自测扩展（+23 条）+ 文档；**零产品代码改动 / 零新增 npm 依赖 / 宿主 MCP 工具数 27 / 零新增 GUI 套件（122 恒等）**；运行期产物只写 `C:\Temp\ecclaw-verify\e47\`
- 状态：未 commit / 未 push（未获逐文件点名授权）

---

## 一、背景与目标

E46 附带发现：E39 vs E42 同几何（2522×1518）页面态 14 张中 11 张逐字节相同，3 张不同；其中 `page-packages.png`（266,701 → 266,525 B）仅 **314 px** 差异，bbox **x622–662 / y402–414**，3× 裁剪读出为**端口号文字变化**（如 `:59248` 对 `:52753`）；跨轮 e39↔e40（275 px）、e40↔e42（290 px）、e44↔e45（364 px）差异全部落在同一小块 ⇒ 属**每轮动态端口号**驱动的显示差异，当时**未登记进 `KNOWN_NOISE`**（原白名单只有 `page-wb-menu.png`）。

本轮目标：按 E43 时钟噪声白名单的既有口径，把 `page-packages.png` 登记进 `KNOWN_NOISE`，让同几何 diff 里的这一项归入 `diffKnownNoise`（不再混在待判的 `diffContent` 里）；**只提示、不写 `problems`、不改 `ok`、几何变化优先归 `diffGeometryChanged`、不改默认参考目录**。

## 二、改动清单

| 文件 | 改动 |
|---|---|
| `tools/e36-visual-audit.cjs` | ① `KNOWN_NOISE` 新增 `'page-packages.png': '包页显示的本轮动态端口号随宿主端口分配变化（E46 逐像素定位到 x622–662 / y402–414 的端口文字，如 :59248 ↔ :52753），属环境驱动显示差异（每轮可能变）'`；② 注释标注 E47 追加；③ Markdown 白名单命中汇总块与诚实口径措辞改为「时间/环境驱动显示（如工作台时钟、动态端口号）」；④ `usage()` 新增「口径（E47 端口噪声白名单扩展）」段（保留 E43 段原文） |
| `tools/e36-visual-audit-selftest.cjs` | 新增第 16 组「E47 端口噪声白名单扩展」**+23 条**：白名单键恰好两项 / 原因写明端口与 E46 坐标证据 / `knownNoiseReason` 命中与未命中 / `compareDirs` 同几何两张白名单都进 `diffKnownNoise` 而其余仍进 `diffContent` / `diff`·`diffGeometrySame`·`same` 原清单不变 / 几何变化仍归 `diffGeometryChanged` 且不进噪声 / 完全相同归 `same` 不算噪声 / `collectKnownNoiseHits` 计数 2 与原因清单 / Markdown 对照行与汇总块列出两项 / 诚实口径含两项与「时间/环境驱动」且不写 `problems` 不改 `ok` / `usage` E47 与 E43 段 / 默认参考目录未改 |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 头部版本行补 E47；E43 白名单段更新为两项并写 E47 证据；新增「十一、端口噪声白名单扩展（E47）」；跨机复现自检期望计数更新为 `PASS=331 FAIL=0` |
| `docs/ecommerce-integration/ec-47-report.md` | 本报告（§一–§七） |
| `docs/relay/c46-gate-baseline.md` | 新增 §六十九（铁律 23 基线登记 + 本轮写集） |
| `README.md` | 新增 §5.260 + L269 索引行 |
| `task.md` | 新增第二百六十八阶段 |

**未改**：`tools/e35-data-fixture.cjs` / `tools/e35-data-pageshots.cjs` / `tools/e35-data-selftest.cjs`（`E35_LOCKED` 锁值未动，仍 `AF3DAB3C…`）；`tools/e37-interaction-shots.cjs`；`src/**` / `electron/**` / `resources/**`。

## 三、离线门禁实测

| 门禁 | 本轮 | 上轮（E46） | 变化 |
|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **PASS=331 FAIL=0** | 308 / 0 | **+23**（第 16 组 E47） |
| `node tools/e35-data-selftest.cjs` | **PASS=102 FAIL=0** | 102 / 0 | 0（E35 三文件未动） |
| `node tools/out-consistency-check.cjs --selftest` | **PASS=99 FAIL=0** | 99 / 0 | 0 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0** | 219 / 0 | 0 |
| `node tools/ecommerce-selftest.cjs` | **PASS=1574 FAIL=0 WARN=3** | 1574 / 0 / 3 | 0（WARN 3 = 既有 `prompts:*reconstructed_diff`） |

## 四、既有真实截图目录离线复核

用更新后的 `compareDirs` 直接跑 `C:\Temp\ecclaw-verify\` 下既有真实页面态目录（脚本 `e47\verify-classification.cjs`，结果 `e47\classification.json`）：

| 对（A ⇄ B） | 几何 | same | diff | `diffGeometryChanged` | `diffKnownNoise` | `diffContent` |
|---|---|---|---|---|---|---|
| e39 ⇄ e42 页面态干净 | 2522×1518 同几何 | 12 | 2 | [] | **`page-packages.png`** | `page-desktop.png` |
| e39 ⇄ e42 页面态有数据 | 2522×1518 同几何 | 11 | 3 | [] | **`page-packages.png`** | `page-automation.png` · `page-desktop.png` |
| e40 ⇄ e42 页面态有数据 | 2522×1518 同几何 | 11 | 3 | [] | **`page-packages.png`** | `page-automation.png` · `page-desktop.png` |
| e41 ⇄ e45 页面态有数据 | 2520×1577 同几何 | 12 | 2 | [] | **`page-packages.png`** | `page-desktop.png` |
| e44 ⇄ e45 页面态干净 | 2522×1357 ⇄ 2520×1577 **异几何** | 0 | 14 | 14 张全部（含 `page-packages.png`） | [] | [] |
| e44 ⇄ e45 页面态有数据 | 2520×1355×9+2520×1577×5 ⇄ 2520×1577 **异几何** | 3 | 11 | 9 张 | `page-packages.png`（同尺寸那张） | `page-desktop.png` |

结论：① 同几何对照里 `page-packages.png` 从 `diffContent` 移入 `diffKnownNoise`（4 对全部命中）；② 异几何对照里 `page-packages.png` 仍归 `diffGeometryChanged`（白名单不遮蔽几何漂移，e44 干净组 `diffKnownNoise` 为空）；③ 其余内容差异（`page-automation.png` / `page-desktop.png`）仍留在 `diffContent` 待判。

**附带观察（未改白名单、留作下一棒候选）**：`page-desktop.png` 在**全部**同几何对照里都 diff（e39/e40 ⇄ e42、e41 ⇄ e45、e44 ⇄ e45 有数据组），E46 报告称其为「已知 wb-menu 时钟噪声」，但白名单键是 `page-wb-menu.png` 而非 `page-desktop.png` ⇒ `page-desktop.png` 仍未登记，每轮同几何对照都会挂在 `diffContent` 里。是否应登记（或先逐像素确认其差异亦为时钟类）留待下一棒。

## 五、口径与边界

- 沿用 E43：白名单**只按文件名匹配**、只提示、不写 `problems`、不改 `ok`、不改默认参考目录（E39 交互 13 态 2522×1518 · `e35-shots` / `e33-shots` 2520×1577）。
- 白名单只在同几何分桶里剥离；几何变化仍优先归 `diffGeometryChanged`。
- 白名单只按文件名 ⇒ 若 `page-packages.png` 出现非端口类内容回归（布局塌陷 / 控件截断 / 乱码），机械对照仍会把它归 `diffKnownNoise`，仍需逐张肉眼过目（与 E43 同风险，已在用例文档写明）。

## 六、诚实清单

1. 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区仍含 E41–E45 未提交改动；HEAD `c6440b2`。
2. 本轮改动是**纯分类白名单**（每个文件名多一条提示归类），**未跑端到端真实取证**（`e36-visual-audit.cjs --interaction` 约 5 分半，需 GUI 沙箱）——用既有真实截图目录离线复核已覆盖分类变化；端到端报告形式未在本轮重新生成。
3. 未跑 L1 全量（零源码 / 零套件改动 ⇒ 未达触发条件）/ 未跑真站套件（`phase3s` / `phase3q`）/ 未出包。
4. `page-packages.png` 动态端口噪声的观测样本 = E46 的 4 对跨轮差分 + 本轮 5 对同几何目录分类复核（e39/e40/e41/e42/e45 五轮）；未做更长期统计。
5. 机器判据 ≠ 肉眼观感；白名单按文件名匹配，非像素级判定。
6. 运行期产物全部落 `C:\Temp\ecclaw-verify\e47\`（铁律 5），不入库；未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`。

## 七、证据路径与复现

- 离线复核脚本：`C:\Temp\ecclaw-verify\e47\verify-classification.cjs`
- 离线复核结果：`C:\Temp\ecclaw-verify\e47\classification.json`
- 对比源：`C:\Temp\ecclaw-verify\e{39,40,41,42,44,45}-audit\e36-audit-{clean,data}-shots\`
- E46 像素证据沿用：`C:\Temp\ecclaw-verify\e46\out\pagepkg-e39-vs-e42.json` 等（见 `ec-46-report.md` §八）
- 复现：

```powershell
$env:NODE_PATH='F:/soft/00selfmade/ecclaw/node_modules'
node F:\soft\00selfmade\ecclaw\tools\e36-visual-audit-selftest.cjs       # PASS=331 FAIL=0
node C:\Temp\ecclaw-verify\e47\verify-classification.cjs               # 输出 classification.json
```

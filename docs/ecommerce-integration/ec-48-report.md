# E48 报告：`page-desktop.png` 同几何字节差逐像素核验 + 登记进 `KNOWN_NOISE`

- 批次：E48（顺延批次，2026-12-26）
- 承接：`handoff-ecclaw-ecommerce-e47-2026-12-26.md` §七 **第 1 条**「核验并（如有依据）登记 `page-desktop.png` 同几何每轮 diff」
- 性质：**取证 + 工具改动**（`tools/e36-visual-audit.cjs` 的 `KNOWN_NOISE` 增一项）+ 自测扩展（新增第 17 组 +23 条，并同步放宽 E47 组「恰好两项」断言）+ 文档；**零产品代码改动 / 零新增 npm 依赖 / 宿主 MCP 工具数 27 / 零新增 GUI 套件（122 恒等）**；运行期产物只写 `C:\Temp\ecclaw-verify\e48\`
- 状态：未 commit / 未 push（未获逐文件点名授权）

---

## 一、背景与目标

E47 附带观察：`page-desktop.png`（桌面首页）在**全部**同几何对照里都与对照不同（E46 报告称其「已知 wb-menu 时钟噪声」，但白名单键是 `page-wb-menu.png`，并不覆盖 `page-desktop.png`）⇒ 每轮同几何对照都会把它挂在 `diffContent` 里等人判。

本轮先**逐像素定位**其差异区与内容，确认是否为时间类驱动显示；只有坐实才登记进 `KNOWN_NOISE`（沿用 E43 / E47 口径：只提示、不写 `problems`、不改 `ok`、不改默认参考目录、几何变化仍优先归 `diffGeometryChanged`）。

## 二、逐像素核验（既有真实截图目录）

用 E46 的 `pixel-diff.cjs` 对 8 组**同几何** `page-desktop.png` 做逐像素比对（输出 `C:\Temp\ecclaw-verify\e48\out\*.json` 与 diff-map / 裁剪对照）：

| 对（A ⇄ B） | 几何 | diffPx（%） | strongPx | maxΔ | bbox | 带数 | 带明细（y 范围 / x 范围 / px） |
|---|---|---|---|---|---|---|---|
| e39 干净 ⇄ e42 干净 | 2522×1518 | 2,657（0.0694%） | 2,635 | 204 | (137,282)-(292,468) | 3 | y282–314 / x137–202 / 1,343 · y402–425 / x137–214 / 1,017 · y450–468 / x192–292 / 297 |
| e39 有数据 ⇄ e42 有数据 | 2522×1518 | 2,699（0.0705%） | 2,673 | 204 | (137,282)-(292,468) | 3 | 1,343 · 1,059 · 297 |
| e40 干净 ⇄ e42 干净 | 2522×1518 | 2,435（0.0636%） | 2,411 | 204 | (137,282)-(292,468) | 3 | 1,343 · 795 · 297 |
| e40 有数据 ⇄ e42 有数据 | 2522×1518 | 2,140（0.0559%） | 2,118 | 204 | (137,282)-(292,468) | 3 | 1,343 · 500 · 297 |
| e39 有数据 ⇄ e40 有数据（同日） | 2522×1518 | 559（0.0146%） | 555 | 204 | (180,402)-(214,425) | 1 | y402–425 / x180–214 / 559 |
| e41 干净 ⇄ e45 干净（同日） | 2520×1577 | 2,429（0.0611%） | 2,381 | 204 | (136,282)-(214,425) | 2 | y282–314 / x136–202 / 1,467 · y402–425 / x137–214 / 962 |
| e41 有数据 ⇄ e45 有数据（同日） | 2520×1577 | 2,511（0.0632%） | 2,463 | 204 | (136,282)-(214,425) | 2 | 1,467 · 1,044 |
| e44 有数据 ⇄ e45 有数据（同日） | 2520×1577 | 1,811（0.0456%） | 1,782 | 204 | (137,282)-(214,425) | 2 | 1,343 · 468 |

**肉眼读图（e39 干净 vs e42 干净三张带裁剪，2× ~ 原尺寸）**：
- 带 0（y282–314）：**「晚上好」↔「上午好」**（问候语随时间段变）
- 带 1（y402–425）：**「22:05」↔「09:17」**（时钟）
- 带 2（y450–468）：**「12月25日 星期五」↔「12月26日 星期六」**（日期 + 星期）

diff-map 整图只在左上角这一小块（桌面首页正文的问候区）呈红色，其余全部逐像素相同。跨日对出现 3 条带（问候 + 时钟 + 日期）；同日对只剩时钟带（或问候 + 时钟，取决于是否跨了上午/晚上）；e39 22:06 ⇄ e40 22:19 只有时钟带 559 px。
⇒ **差异 100% 为时间驱动显示**（问候语、时钟、日期星期），非产品缺陷、非布局/抗锯齿差异。

## 三、登记（工具改动）

`tools/e36-visual-audit.cjs`：
- `KNOWN_NOISE` 新增第三项：
  `'page-desktop.png': '桌面首页左上角问候语 / 时钟 / 日期星期随真实时间变化（E48 逐像素定位到 x137–292 / y282–468 三条带：y282–314 问候语 · y402–425 时钟 · y450–468 日期星期，如 22:05 ↔ 09:17 / 12月25日 星期五 ↔ 12月26日 星期六），属时间驱动显示差异（每轮必变）'`
- 头部注释标注 E48；§八诚实口径行改为「已知时间噪声白名单（E43 / E47 / E48）…（如工作台时钟、桌面首页时钟、动态端口号）」；`usage()` 新增「口径（E48 桌面首页时钟噪声白名单扩展）」段（E43 / E47 段原文保留）。
- 未改 `KNOWN_NOISE_HINT` 文本、未改分流逻辑（`compareDirs` / `collectKnownNoiseHits` 本来就按白名单表驱动）。

`tools/e36-visual-audit-selftest.cjs`：
- E47 组同步三处断言到三项状态（「键恰好两项」→「含三项（E48 追加 page-desktop.png）」· Markdown 对照行标签「列出两项」（该夹具 `page-desktop.png` 是 same，行内仍列两项）· 诚实口径期望串含三项与「桌面首页时钟」）。
- 新增第 17 组「E48 桌面首页时钟噪声白名单扩展」**+23 条**（基线 331 → **354**）：三项键 / 原因含问候·时钟·日期 / 原因带 E48 坐标证据（x137–292 · y282–468 · y282–314 · y402–425 · y450–468）/ `knownNoiseReason` 命中与未命中 / `compareDirs` 同几何三张白名单全进 `diffKnownNoise` 而其余仍进 `diffContent` / `diff`·`same` 原清单不变 / 几何变化仍归 `diffGeometryChanged` 且不进噪声 / 完全相同归 `same` / `collectKnownNoiseHits` 计数 3 与原因清单 / Markdown 对照行与汇总块列三项 / 诚实口径含 `page-desktop.png` 与「桌面首页时钟」且不写 `problems` 不改 `ok` / `usage` E48 与 E43·E47 段 / 不写 `problems` / 默认参考目录未改。

## 四、真实目录离线复核（更新后的工具）

`C:\Temp\ecclaw-verify\e48\verify-classification.cjs` → `classification.json`：

| 对（A ⇄ B） | 几何 | same | diff | `diffGeometryChanged` | `diffKnownNoise` | `diffContent` |
|---|---|---|---|---|---|---|
| e39 干净 ⇄ e42 干净 | 同几何 | 12 | 2 | [] | `page-desktop.png` · `page-packages.png` | [] |
| e39 有数据 ⇄ e42 有数据 | 同几何 | 11 | 3 | [] | `page-desktop.png` · `page-packages.png` | `page-automation.png` |
| e40 干净 ⇄ e42 干净 | 同几何 | 12 | 2 | [] | `page-desktop.png` · `page-packages.png` | [] |
| e40 有数据 ⇄ e42 有数据 | 同几何 | 11 | 3 | [] | `page-desktop.png` · `page-packages.png` | `page-automation.png` |
| e39 干净 ⇄ e40 干净 | 同几何 | 12 | 2 | [] | `page-desktop.png` · `page-packages.png` | [] |
| e39 有数据 ⇄ e40 有数据 | 同几何 | 12 | 2 | [] | `page-desktop.png` · `page-packages.png` | [] |
| e41 干净 ⇄ e45 干净 | 同几何 | 12 | 2 | [] | `page-desktop.png` · `page-packages.png` | [] |
| e41 有数据 ⇄ e45 有数据 | 同几何 | 12 | 2 | [] | `page-desktop.png` · `page-packages.png` | [] |
| e44 有数据 ⇄ e45 有数据 | 异几何 | 3 | 11 | 9 张 | `page-desktop.png` · `page-packages.png` | [] |
| e44 干净 ⇄ e45 干净 | 异几何 | 0 | 14 | 14 张全部 | [] | [] |

结论：同几何 8 对 `page-desktop.png` 全部移入 `diffKnownNoise`；异几何 e44 干净组 `diffKnownNoise` 为空（白名单不遮蔽几何漂移）；残留 `diffContent` 仅 `page-automation.png`（E41 夹具补项导致的横幅/排布变化，已在 E46 归因）。

## 五、离线门禁实测

| 门禁 | 本轮 | 上轮（E47） | 变化 |
|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **PASS=354 FAIL=0** | 331 / 0 | **+23**（第 17 组 E48） |
| `node tools/e35-data-selftest.cjs` | **PASS=102 FAIL=0** | 102 / 0 | 0（E35 三文件未动） |
| `node tools/out-consistency-check.cjs --selftest` | **PASS=99 FAIL=0** | 99 / 0 | 0 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0** | 219 / 0 | 0 |
| `node tools/ecommerce-selftest.cjs` | **PASS=1574 FAIL=0 WARN=3** | 1574 / 0 / 3 | 0（WARN 3 = 既有 `prompts:*reconstructed_diff`） |

## 六、口径与边界

- 沿用 E43 / E47：白名单**只按文件名匹配**、只提示、不写 `problems`、不改 `ok`、不改默认参考目录（E39 交互 13 态 2522×1518 · `e35-shots` / `e33-shots` 2520×1577）；只在同几何 diff 里剥离；几何变化仍优先归 `diffGeometryChanged`。
- 白名单只按文件名 ⇒ 若 `page-desktop.png` 出现非时间类内容回归（布局塌陷 / 控件截断 / 乱码），机械对照仍会归 `diffKnownNoise`，仍需逐张肉眼过目。
- 本轮差异定位坐标基于 2522×1518 与 2520×1577 两种同几何窗口；其它几何下位置可能随布局缩放偏移（白名单按文件名，不依赖坐标）。

## 七、诚实清单

1. 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区仍含 E41–E48 未提交改动；HEAD `c6440b2`。
2. 单纯分类白名单改动，**未跑端到端真实取证**（`e36-visual-audit.cjs --interaction` 约 5 分半），用既有真实截图目录离线复核覆盖分类变化；端到端报告形式未在本轮重新生成。
3. 未跑 L1 全量（零源码 / 零套件改动 ⇒ 未达触发条件）/ 未跑真站套件（`phase3s` / `phase3q`）/ 未出包。
4. 像素核验覆盖 8 组同几何对（e39/e40/e41/e42/e44/e45）；e36/e37/e38 轮次（2522×1518/2520×1577 同几何）未纳入本轮差分（同一页面同一时间区，结论一致推断）。
5. 肉眼读图只看了 e39 干净 vs e42 干净三张带裁剪 + 整图 diff-map（其余 7 对仅看 bbox / 带统计，位置与 e39⇄e42 一致）；机器判据 ≠ 逐张肉眼观感。
6. 运行期产物全部落 `C:\Temp\ecclaw-verify\e48\`（铁律 5），不入库。
7. 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`。

## 八、证据路径与复现

- 逐像素脚本：`C:\Temp\ecclaw-verify\e46\pixel-diff.cjs`（沿用）
- 逐像素产物：`C:\Temp\ecclaw-verify\e48\out\{8 对}.json` + `-diff-map.png` + `-band{0..2}-{A,B}.png`
- 分类复核脚本 / 结果：`C:\Temp\ecclaw-verify\e48\verify-classification.cjs` / `classification.json`
- 复现：

```powershell
$env:NODE_PATH='F:/soft/00selfmade/ecclaw/node_modules'
node F:\soft\00selfmade\ecclaw\tools\e36-visual-audit-selftest.cjs       # PASS=354 FAIL=0
node C:\Temp\ecclaw-verify\e48\verify-classification.cjs               # 输出 classification.json
node C:\Temp\ecclaw-verify\e46\pixel-diff.cjs <A.png> <B.png> C:\Temp\ecclaw-verify\e48\out <prefix>
```

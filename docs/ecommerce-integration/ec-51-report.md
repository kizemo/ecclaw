# EC 工具箱 E51：已知噪声文案修订 + 底部状态条噪声登记（F1 / F2）

> 承接 `handoff-ecclaw-ecommerce-e50-2026-12-26.md` §六 **候选 1**（推荐方案）「修 F1 白名单文案 + 处理 F2 同簇噪声」。**工具 + 自测改动**：`tools/e36-visual-audit.cjs` 与 `tools/e36-visual-audit-selftest.cjs`；零产品代码改动 / 零新增 npm 依赖 / 宿主 MCP 工具数恒 **27** / 零新增 GUI 套件（122 恒等）；运行期产物只写 `C:\Temp\ecclaw-verify\e51\`。

## 一、背景与目标

E50 对 E49 端到端实跑的 51 张 PNG 逐张复验后留下两条发现（`docs/ecommerce-integration/ec-50-report.md` §六）：

- **F1**：三条白名单在 Markdown 里渲染为「已知时间噪声」，但逐像素实情是 —— `page-desktop` / `page-wb-menu` 约 90% 差异来自底部状态条（`y1330..1349 × x259..526`，2,431 px：「模型 未设置 ↔ demo-chat-8b」「文件库 0 项 ↔ 2 项」），时钟仅 8.5% / 9.7%；`page-packages` 9 簇**无时钟簇**（8 段包列表 + 1 段状态条）。白名单归属是 E43 / E47 / E48 既有裁决，**不回退**，只改文案。
- **F2**：5 个仍归 `diffContent` 的条目（`page-chat` · `page-help` · `page-chat-side` · `page-help-search` · `page-settings-search`）唯一差异 = 与白名单**逐像素同 bbox** 的底部状态条簇（2,431 px）。

本轮目标：① 把工具 Markdown 文案由「已知时间噪声」改称「已知噪声（时间 / 夹具状态）」；② 按文件名白名单既有口径把 5 页状态条噪声补登记进 `KNOWN_NOISE`；③ 同步自测断言并新增 E51 组；④ 登记门禁基线。

## 二、改动清单

### 2.1 `tools/e36-visual-audit.cjs`

- `KNOWN_NOISE` 注释与原因补充：三页原因为「时间 / 环境 / 夹具状态驱动显示」，并写明 E50 逐像素定位的底部状态条（`y1330–1349 × x259–526`，2,431 px 占约 90%）；E47 / E48 既有的端口 / 问候语 / 时钟 / 日期坐标证据保留。
- 新增共用常量 `STATUS_BAR_NOISE_REASON`，`KNOWN_NOISE` 追加 5 项：`page-chat.png` · `page-help.png` · `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`（原因：「底部状态条显示模型 / 文件库计数、跨页常驻，随夹具状态变化（E50 逐像素定位 y1330–1349 × x259–526，2,431 px，如「模型 未设置 ↔ demo-chat-8b」「文件库 0 项 ↔ 2 项」），属夹具状态驱动显示差异（不应当作内容回归）」）。白名单键 3 → **8**。
- Markdown 文案：对照行 `⏱ **已知噪声（时间 / 夹具状态）** N 张（白名单：…，不作内容回归）`；明细行 `⏱ 已知噪声（时间 / 夹具状态）（白名单，不作内容回归）`；汇总块标题 `⏱ **已知噪声白名单命中**`（说明加 E51）；第八节诚实口径「已知噪声白名单（E43 / E47 / E48 / E51）…属时间/环境/夹具状态驱动显示（如工作台时钟、桌面首页时钟、动态端口号、底部状态条模型/文件库计数）」。
- `KNOWN_NOISE_HINT` 改「（命中已知噪声白名单 ⇒ 属时间/环境/夹具状态驱动显示差异，不应当作内容回归）」。
- `usage()` 新增「口径（E51 已知噪声文案修订 + 状态条噪声登记）」段；E43 段措辞同步；E43 / E47 / E48 段标题原文保留。
- **判据边界一个未松**：白名单只在同几何 diff 里剥离；几何变化仍优先归 `diffGeometryChanged`；只提示、不写 `problems`、不改 `ok`、不改默认参考目录（E39 交互 13 态 / 2522×1518 与 `e35-shots` / `e33-shots` 2520×1577）。

### 2.2 `tools/e36-visual-audit-selftest.cjs`

- 第 13 / 16 / 17 组断言同步新文案与八项白名单键（组内断言条数不变）。
- 新增第 18 组「E51 已知噪声文案修订 + 底部状态条噪声登记」**+26 条**：五页登记与原因（底部状态条 / 2,431 px / bbox）· `KNOWN_NOISE` 键恰好八项 · `knownNoiseReason` · `KNOWN_NOISE_HINT` 改称 · 原三项原因补充状态条 · `compareDirs` 同几何八张都进 `diffKnownNoise` 而普通内容仍进 `diffContent`、相同文件仍归 `same`、不降级 · 新白名单页几何变化仍归 `diffGeometryChanged` 且不进噪声 / 内容 · 完全相同归 `same` 不算噪声 · `collectKnownNoiseHits` 计数 8 / 原因清单 / hint · Markdown 对照行改称、旧文案模板不再出现、汇总块列出八张、诚实口径列八项并写明夹具状态与底部状态条、仍不写 `problems` 不改 `ok`、无命中不出现汇总块 · `usage` E51 段 · 状态条噪声不写进 `problems` · 默认参考目录未改。
- 自测断言总数 **354 → 380（+26）**。

## 三、实测

- 改前基线：`node tools/e36-visual-audit-selftest.cjs` → `PASS=354 FAIL=0`；`node tools/e35-data-selftest.cjs` → `PASS=102 FAIL=0`。
- 改后：`node tools/e36-visual-audit-selftest.cjs` → **`PASS=380 FAIL=0`**（退出码 0）；`node tools/e35-data-selftest.cjs` → **`PASS=102 FAIL=0`**（`E35_LOCKED` 未动）。
- 真实目录离线复核（`C:\Temp\ecclaw-verify\e51\verify-classification.cjs` → `classification.json`，14 对）：
  - `e49-clean_vs_e49-data`（2522×1357，同几何）：same 0 / diff 14 / `diffKnownNoise` = [`page-chat.png`, `page-desktop.png`, `page-help.png`, `page-packages.png`]（**2 → 4**）/ `diffContent` = 10 张（**12 → 10**：`page-chat.png` 与 `page-help.png` 移入噪声）。
  - `e49-iclean_vs_e49-idata`（同几何）：same 1 / diff 7 / `diffKnownNoise` = [`page-chat-side.png`, `page-help-search.png`, `page-settings-search.png`, `page-wb-menu.png`]（**1 → 4**）/ `diffContent` = 3 张（**6 → 3**：`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png`）。
  - 跨轮同几何 8 对（e39/e40/e42 交叉 clean·data、e41⇄e45 clean·data）分类与 E48 登记一致（`diffKnownNoise` 仍为 `page-desktop.png` + `page-packages.png`，`diffContent` 仅 e39/e40 data⇄e42 data 剩 `page-automation.png`）；异几何 4 对（e44⇄e45 clean·data、e39⇄e49 交互 clean·data）diff 全归 `diffGeometryChanged`、known 0 ⇒ 白名单不遮蔽几何漂移。

## 四、门禁基线

仅 `e36` 自测基线 **354 → 380（+26）**，其余基线（e35 102 / out 99 / GUI 219 / ecom 1574 / MCP 27 / GUI 套件 122）一个未改；详见 `docs/relay/c46-gate-baseline.md` §七十三。

## 五、诚实清单

1. 纯分类白名单 + 文案改动，**未跑端到端真实取证**（`e36-visual-audit.cjs --interaction` 约 5 分半）；新文案在真实报告里的渲染留待 E52 端到端复跑确认。离线真实目录复核已覆盖分类变化。
2. 白名单仍只按**文件名**匹配、非像素级判定 ⇒ 这 8 页若出现非状态条 / 非时钟 / 非端口类的内容回归，机械对照仍会归 `diffKnownNoise`，仍需逐张肉眼过目；机器判据 ≠ 肉眼观感。
3. F3（`page-automation-editor` / `-invalid` 路径串噪声）与 F4（状态条作为跨状态自动判定噪声矩形）本轮**未处理**，仍留候选。
4. 未跑 L1 全量（零源码 / 零套件改动 ⇒ 未达触发条件）/ 未跑真站套件（`phase3s` / `phase3q`）/ 未出包。
5. **未 commit / 未 push**（未获逐文件点名授权）；工作区仍含 E41–E50 未提交改动；HEAD `c6440b2`。
6. 运行期产物全部落 `C:\Temp\ecclaw-verify\e51\`（铁律 5）；未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`。

## 六、证据路径与复现

- 改动文件：`tools/e36-visual-audit.cjs`（**74,768 B** / `BFB1F5933CFD9645`）· `tools/e36-visual-audit-selftest.cjs`（**82,011 B** / `29A3BFD92BFD8A9B`）
- 复现：`node tools/e36-visual-audit-selftest.cjs`（期望 `PASS=380 FAIL=0`）· `node tools/e35-data-selftest.cjs`（期望 `PASS=102 FAIL=0`）· `node C:\Temp\ecclaw-verify\e51\verify-classification.cjs`
- 产物：`C:\Temp\ecclaw-verify\e51\classification.json` · `patch.cjs` · `verify-classification.cjs`
- 上游：`docs/ecommerce-integration/ec-50-report.md`（F1–F4）· `handoff-ecclaw-ecommerce-e50-2026-12-26.md` §六 候选 1

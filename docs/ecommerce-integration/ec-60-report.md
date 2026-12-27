# E60 报告：已知噪声白名单区域掩膜（保留 6 键进一步拆口径）

- 日期：2026-12-27 · 批次：E60 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e59-2026-12-27.md` §六 候选 2「保留 6 键进一步拆口径（设计题）」
- 工具：`tools/e36-visual-audit.cjs` 112078 B / `B825A250024B9556` · `tools/e36-visual-audit-selftest.cjs` 125272 B / `CCC14618DA8983D4`

## 一、背景与目标

E58 把 `KNOWN_NOISE` 由 11 键瘦身到 6 键、让状态条矩形掩膜接管 5 张纯状态条页；E59 复核了 `--no-status-bar-mask` 关掩膜路径。E59 交接卡 §六 把「保留 6 键进一步拆口径」列为候选 2（设计题）：这 6 键仍是**按文件名整页白名单**——一旦命中，同几何 diff 整页都归 `diffKnownNoise`，若页面别处出现真实内容回归也会被白名单掩盖。

E60 目标：对这 6 键逐个做逐像素差异足迹复核，在**不改变键集合（仍 6 键）**的前提下，把可定位的 5 键改为**区域掩膜**——只有差异像素全部落在声明矩形区域并集内才归 `diffKnownNoise`，任一像素落在区域外就落回 `diffContent`（比整页白名单更严格）；`page-packages-probe.png` 因整页重排无固定区域可声明，保持整页白名单。

## 二、口径

- **声明几何守卫**：区域坐标只对 `2522×1357` 有效（与 `STATUS_BAR_RECT` 同一假设）。仅在图像 PNG 尺寸 == 声明几何 2522×1357 时才做区域像素判定；尺寸不符（旧合成夹具 2520×1577 / 540×1360，或窗口几何漂移）⇒ 退化为整页白名单并记 `knownNoiseRegionMask.fallback`（与 E43–E59 行为一致，零回归）。
- **区域声明（`KNOWN_NOISE_REGIONS`，含端点）**：

| 键 | 允许差异区域（坐标系 2522×1357） |
|---|---|
| `page-wb-menu.png` | 问候语 y282–314 × x136–203 · 时钟 y402–425 × x137–215 · 日期星期 y450–468 × x137–292 · 底部状态条 y1330–1349 × x259–526 |
| `page-desktop.png` | 同上（问候语 / 时钟 / 日期星期 / 底部状态条） |
| `page-packages.png` | 端口号文字 y400–415 × x611–663 · 左侧包列表行带 y256–812 × x124–308 · 滚动条 y720–832 × x2496–2523 · 底部状态条 y1330–1349 × x259–526 |
| `page-automation-editor.png` | 用户数据目录路径串 y120–146 × x1226–1548 |
| `page-automation-editor-invalid.png` | 用户数据目录路径串 y120–146 × x1226–1548 |
| `page-packages-probe.png` | `null` ⇒ 保持整页白名单（整页重排 274,354 px / 8.017%） |

- **判定顺序（不变）**：几何变化 → `diffGeometryChanged`；同几何 → 白名单命中页先做区域像素验证（E60）→ 差异全在区域内记 `diffKnownNoise`、逃逸记 `escaped` 落回 `diffContent`；非白名单页 → 状态条矩形掩膜（E58 默认开启）→ 其余 `diffContent`。
- **无法像素验证**（尺寸 != 声明几何 / 解码失败）⇒ 退化为整页白名单并记账（`fallback` / `skipped`），不静默改判、不改变 E43–E59 既有行为。
- **只提示**：不写 `problems`、不改 `ok`、不改默认参考目录；`--no-status-bar-mask` 不影响 E60 区域掩膜（后者始终开启、无开关）。

## 三、改动明细

- `tools/e36-visual-audit.cjs`：新增常量 `KNOWN_NOISE_REGIONS_GEOMETRY`（2522×1357）· `KNOWN_NOISE_REGIONS`（5 键区域数组 + probe `null`）· `KNOWN_NOISE_REGION_HINT`；新增纯函数 `knownNoiseRegions` / `regionIndexAt` / `diffNoiseRegions` / `classifyNoiseRegions`（先只读 IHDR 头做声明几何守卫，再解码逐像素差分，零新增依赖）与 `collectKnownNoiseRegionEscapes`；`compareDirs` 白名单分支接入区域掩膜，每份对照新增 `knownNoiseRegionMask = {geometry, scanned, protected, details[], escaped[], skipped[], fallback[], wholePage[]}`；报告顶层新增 `knownNoiseRegionEscaped` / `knownNoiseRegionEscapes`；stdout 六个 compare 各加 `knownNoiseRegionEscaped` 计数 + 顶层清单；Markdown 六条对照行尾/明细行/汇总块新增「已知噪声区域掩膜（E60）」与「已知噪声区域掩膜逃逸（E60）」，§八诚实口径新增 E60 段；`usage()` 新增「口径（E60 已知噪声白名单区域掩膜）」段与 `--no-status-bar-mask` 说明。
- `tools/e36-visual-audit-selftest.cjs`：新增第 21.9 组 **36 条**断言（常量与区域表、纯函数差分/几何守卫/解码失败、真实几何 2522×1357 合成夹具的 compareDirs 区域内命中与区域外逃逸、几何不符退化整页白名单、collector、Markdown 文案、usage/导出/源约束）⇒ 自测 480 → **516 / 0**。
- 产品代码零改动（`src/**` / `electron/**` / `resources/**` / `package.json` / `electron-builder.yml` 未触碰）。

## 四、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` → **PASS=516 FAIL=0**（E59 基线 480 / 0，+36 条）；耗时约 10 秒。
- `node tools/e35-data-selftest.cjs` → **PASS=102 FAIL=0**（零改动，哈希 `5CB15836ABCA48EF` 不变）。
- 工具源哈希：`tools/e36-visual-audit.cjs` 112078 B / `B825A250024B9556`；`tools/e36-visual-audit-selftest.cjs` 125272 B / `CCC14618DA8983D4`。

## 五、离线复核（已核验）

E60 探针（`C:\Temp\ecclaw-verify\e60\probe.cjs` / `footprint.cjs`，只读取证）对 E57–E59 截图逐像素复算 6 键差异：

- `page-desktop.png`（干净⇄有数据）：diff 2,657 = 状态条矩形内 2,431 + 矩形外 226（时钟带 y400–427 × x196–215）；跨轮足迹：问候语 y282–314 × x136–202 ~1,765 px · 时钟 y402–425 × x137–214 · 日期星期 y450–468 × x137–292（两小簇）。
- `page-wb-menu.png`（交互干净⇄有数据）：diff 2,691 = 状态条矩形内 2,431 + 矩形外 260（时钟带）。
- `page-packages.png`（干净⇄有数据）：diff 18,278 = 状态条矩形内 2,431 + 矩形外 15,847（7 条列表行带 + 本轮新增行带 y794–806 × x130–168 215 px、滚动条 x2500–2519 y724–827、端口文字 x612–663 y400–415）。
- `page-automation-editor.png` / `page-automation-editor-invalid.png`（交互干净⇄有数据）：diff 恰 3,096 px，单簇 y124–144 × x1228–1546。
- `page-packages-probe.png`（交互干净⇄有数据）：diff 274,354 px / 8.017% / 63 簇，整页重排 ⇒ 保持整页白名单。

区域坐标按上述足迹并留少量边距声明；初版 `page-packages.png` 列表行带区域上界写到 y788 时，对 e57/e58/e59 三轮真实截图离线重算发现当前截图在 y794–806 × x130–168 有 215 px 逃逸 ⇒ 把列表行带区域上界放宽到 **y812**（覆盖新增行/按钮带），再对 e57 / e58 / e59 三轮全部同几何白名单对离线重扫：5 键全部 `withinRegions: true`、区域外 0 px（零逃逸）。

## 六、端到端实跑（已核验）

- 命令：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e60-audit`（默认开状态条掩膜；E60 区域掩膜始终开启）。
- 窗口：`2026-12-27T01:54:55.671Z → 2026-12-27T02:00:38.754Z`（约 5 分 43 秒，退出码 0）。
- 结论：`ok: true` / `problems: []` / `error: ""` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []`；`statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 干净态 vs 有数据态：same 0 / diff 14 / onlyA 0 / onlyB 0；`diffKnownNoise` = page-desktop.png · page-packages.png；`diffStatusBarNoise` = page-chat.png · page-help.png；`diffContent` 10 张；区域掩膜 scanned 2 / protected 2 / details 2 / escaped 0 / skipped 0 / fallback 0。明细：page-desktop.png diff 2715 px / 区域 2715 px / 区域外 0 px（命中 时钟 284、底部状态条 2431）；page-packages.png diff 18201 px / 区域 18201 px / 区域外 0 px（命中 端口号文字 341、左侧包列表行带 13967、滚动条 1462、底部状态条 2431）。
- 交互态 · 干净态 vs 有数据态：same 1 / diff 7 / onlyA 0 / onlyB 7；`diffKnownNoise` = page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png；`diffStatusBarNoise` = page-chat-side.png · page-help-search.png · page-settings-search.png；`diffContent` 0 张；区域掩膜 scanned 3 / protected 4 / details 3 / escaped 0 / fallback 0 / wholePage [{"file":"page-packages-probe.png","reason":"declared-whole-page"}]。明细：page-automation-editor-invalid.png diff 3096 px / 区域 3096 px / 区域外 0 px（命中 用户数据目录路径串 3096）；page-automation-editor.png diff 3096 px / 区域 3096 px / 区域外 0 px（命中 用户数据目录路径串 3096）；page-wb-menu.png diff 3429 px / 区域 3429 px / 区域外 0 px（命中 时钟 998、底部状态条 2431）。
- 其余四条对照：compareDataVsRef diff 14（几何不一致） · compareCleanVsRef diff 11（几何不一致） · compareInteractionDataVsRef diff 13（几何不一致） · compareInteractionCleanVsRef diff 8（几何不一致）。
- 内嵌门禁：out 99/0 · gui 219/0 · ecom 1574/0/3（`baselineMatch: true` ×3；耗时 out 2042 ms · gui 14239 ms · ecom 16148 ms）；几何：2522×1357 ×51。
- 磁盘 Markdown == `renderMarkdown(report)`（18928 B / `DC8CBE8E6C7EDA28`）；Markdown 含「已知噪声区域掩膜（E60）」汇总块与「区域内命中 2 张」明细，逃逸块/逃逸行尾 0 出现。

## 七、边界与诚实清单

- `page-packages-probe.png` 保持整页白名单（整页重排，固定区域无意义）⇒ 该页任何同几何变化仍归 `diffKnownNoise`，仍需逐张肉眼过目。
- 区域掩膜只在声明几何 2522×1357 下生效：屏幕 / DPR / 窗口几何变了 ⇒ 退化为整页白名单（记 fallback），此时回到 E59 行为；要收紧需按新几何重核区域。
- 区域掩膜**不能**识别「变化恰好落在允许区域内」的真实内容回归（区域内仍是盲区）；它比整页白名单严格，但不是肉眼验收替代。
- 既有 E43–E58 组自测夹具多为 2520×1577 / 540×1360 的假 PNG 头 ⇒ 尺寸 != 声明几何 ⇒ 走退化分支，因此 12 条历史断言零改动零回归（不需要改旧测试）；E60 新增 21.9 组用真实 2522×1357 合成 PNG 覆盖区域内命中 / 区域外逃逸 / 解码失败 / 几何守卫。
- 本轮**未 commit / 未 push**（未获逐文件点名授权）；HEAD `c6440b2`；工作区含 E41–E59 未提交改动 + 20 份未跟踪报告（ec-41…ec-60）；未跑 L1 全量 / 未跑真站套件 / 未出包（零源码改动未达 L1 触发条件）。
- 端到端为一次真实实跑，不参与门禁计数；几何 2522×1357 取决于当轮外部屏幕。
- **本轮工具坑（记入后续排障）**：首次实跑因区域边界问题被手动中止，留下孤儿 `ecclaw.exe`（`--remote-debugging-port=9415`，PID 167760）继续 LISTEN ⇒ 下一次实跑的有数据态启动 fail-closed（`沙箱端口 9415 预清后仍 LISTEN`，有数据态截图 0 张、clean⇄data 对照为空，报告 `ok: false`）⇒ 用 `Get-NetTCPConnection -LocalPort 9415` 定位并结束该测试实例后重跑；本报告数值全部取自最终一次完整实跑（有数据态截图齐全）。

## 八、证据路径

- 端到端报告：`C:\Temp\ecclaw-verify\e60-audit\e36-visual-audit.json`（136593 B / `F58D4C16DFAA18CD`）· `e36-visual-audit.md`（18928 B / `DC8CBE8E6C7EDA28`）· 运行日志 `C:\Temp\ecclaw-verify\e60-run.log`（17268 B / `719A3E684241FCB0`）
- 探针与生成脚本（只落 `C:\Temp\ecclaw-verify\e60\`）：`probe.cjs` / `probe-result.json` / `footprint.cjs` / `footprint.json` / `patch-tool.cjs` / `patch-wording.cjs` / `patch-region.cjs` / `patch-selftest.cjs` / `gen-docs.cjs` / `verify.cjs`（独立回读复核 19 / 0）→ `verify-result.txt`
- 自测夹具运行期目录：`C:\Temp\ecclaw-verify\e57-selftest-statusbar\`（测试结束自删）；节流日志 `C:\Temp\ecclaw-verify\e60\gen-docs.log`
- 工具源：`tools/e36-visual-audit.cjs`（112078 B / `B825A250024B9556`）· `tools/e36-visual-audit-selftest.cjs`（125272 B / `CCC14618DA8983D4`）

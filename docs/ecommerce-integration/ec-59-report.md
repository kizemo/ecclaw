# E59 报告：`--no-status-bar-mask` 端到端实跑复核（关掩膜路径）

> 会话：E59 顺延批次 · 2026-12-27 · 仓库 `F:\soft\00selfmade\ecclaw` · HEAD `c6440b2` · 未 commit / 未 push
> 上游：`docs/ecommerce-integration/ec-58-report.md` §七.3 · `handoff-ecclaw-ecommerce-e58-2026-12-27.md` §六 候选 2 · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §十九 · `docs/relay/c46-gate-baseline.md` §八十
> 性质：**纯验证轮**（零工具改动 / 零产品代码改动 / 零自测断言改动 / 零新增 npm 依赖）· 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 运行期产物只写 `C:\Temp\ecclaw-verify\e59\` 与 `C:\Temp\ecclaw-verify\e59-audit\`

## 一、背景与目标

E58 把状态条矩形掩膜改为默认开启（`--no-status-bar-mask` 可关闭），并把 5 张纯状态条页移出 `KNOWN_NOISE`（键 11 → 6）。E58 端到端实跑只走了默认开路径（`statusBarMaskHit: true`），关掩膜路径仅由离线 74 条断言覆盖；E58 报告 §七.3 与交接卡 §六 候选 2 给出的预测是：干净 known 2 / content 12 / bar 0、交互 known 4 / content 3 / bar 0、`statusBarMaskEnabled: false`。

E59 目标（本批唯一可执行候选，**纯验证轮**）：

- 用 `--interaction --no-status-bar-mask` 跑一次端到端实况，验证关掩膜路径的 CLI 开关、报告字段、分桶结果与 Markdown 文案；
- 对产物做离线复核（重算开 / 关掩膜、与 E58 同截图对交叉），断言全部落盘；
- 重跑自测确认零回归；
- 不改任何工具代码 / 自测断言 / 产品代码。

## 二、口径

| 项 | 决定 |
|---|---|
| 轮次性质 | 纯验证轮：`tools/e36-visual-audit.cjs`（93,992 B / `6C02DF3D1DA31AF4`）与 `tools/e36-visual-audit-selftest.cjs`（113,166 B / `8B2CDA4FB4E7FD9C`）零改动，哈希与 E58 一致 |
| 实跑命令 | `node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --no-status-bar-mask --out C:\Temp\ecclaw-verify\e59-audit` |
| 输出目录 | 新目录 `C:\Temp\ecclaw-verify\e59-audit\`（不覆盖 E58 产物）；日志 `C:\Temp\ecclaw-verify\e59-run.log` |
| 验证判据 | ① 顶层 `ok: true` / `problems: []` / `statusBarMaskEnabled: false` / `statusBarMaskHit: false` / `statusBarMaskHits: []`；② 干净 known 2 / content 12 / bar 0，交互 same 1 / known 4 / content 3 / bar 0 / 仅对方有 7；③ 与 E58 同截图对交叉：known / same 逐条一致，E59 content = E58(content ∪ bar)，5 张已移交页从 bar 落回 content；④ 离线对 e59 目录重算开掩膜应复得 E58 分桶（干净 known 2 / bar 2 / content 10；交互 known 4 / bar 3 / content 0） |
| 失败处置 | 任一判据不符或断言失败 ⇒ 如实记录，不修改工具迁就结果 |

## 三、改动明细

- **代码**：零改动（`tools/e36-visual-audit.cjs` · `tools/e36-visual-audit-selftest.cjs` · 产品源码 · 依赖清单均未触碰）。
- **文档（本轮新增 / 修改）**：
  - `docs/ecommerce-integration/ec-59-report.md`（本报告，新增）
  - `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（头部阶段列表与日期列表追 E59 + 新增 §二十）
  - `docs/relay/c46-gate-baseline.md`（新增 §八十一）
  - `README.md`（§5.272 + L269 索引行）
  - `task.md`（第二百八十阶段）
  - `handoff-ecclaw-ecommerce-e59-2026-12-27.md`（仓库根，gitignored 不入库）

## 四、自测（已跑）

| 命令 | 结果 |
|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **PASS=480 FAIL=0**（与 E58 同数，零改动零回归） |
| `node tools/e35-data-selftest.cjs` | **PASS=102 FAIL=0** |

## 五、离线复核（已核验）

脚本 `C:\Temp\ecclaw-verify\e59\verify.cjs`（14,350 B / `C59BE4A3E8461D62`）→ `verify-result.json`（44,772 B / `667FEA6D3E1D7F28`），断言 **119 / FAIL 0**（退出码 0，`ASSERTIONS=119 FAIL=0 VERIFY_EXIT=0`）。

- **顶层**：`ok: true` · `problems: []` · `error: ""` · `knownNoiseHit: true` · `knownNoiseHits` 2 条（key 与 E58 一致：`compareCleanVsData` / `compareInteractionCleanVsData`）· `statusBarMaskEnabled: false` · `statusBarMaskHit: false` · `statusBarMaskHits: []` · 几何 `{size: '2522×1357', count: 51}`（`geometryMismatch: true`）· 每条对照 `statusBarMask = {enabled:false, rect:{x0:259,x1:526,y0:1330,y1:1349}, scanned:0, details:[], skipped:[]}` · `diffKnownNoise` 全属现行六键白名单 · 内嵌门禁 out 99/0/0 · gui 219/0/0 · ecom 1574/0/3（`baselineMatch: true` ×3，`exitCode: 0`）。
- **六条对照自洽 + 期望分桶**：分桶计数与条目长度自洽；分桶条目均属六键白名单 / 对应集合；指定期望（干净 known 2 / content 12 / bar 0；交互 same 1 / known 4 / content 3 / bar 0 / 仅对方有 7；四条几何对照 14 / 11 / 13 / 8）全部命中。
- **与 E58 交叉（同截图对）**：干净 known 2（`page-desktop.png` · `page-packages.png`）与 E58 逐条一致，E59 content 12 = E58(content 10 ∪ bar 2)，新增进 content 的正是已移交的 `page-chat.png` · `page-help.png`；交互 same 1（`page-history-clear-data.png`）与 E58 一致、known 4 逐条一致，E59 content 3 = E58(content 0 ∪ bar 3)，新增进 content 的正是已移交的 `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`；`diffStatusBarNoise` 全部 0；E59 content = E58(content ∪ bar) 六条不等式全部成立。
- **离线重算（对 e59 目录）**：关掩膜重算结果与磁盘报告一致（干净 known 2 / content 12 / bar 0 / scanned 12；交互 known 4 / content 3 / bar 0 / scanned 3）；开掩膜重算复得 E58 分桶 —— 干净 known 2 / bar 2 / content 10 / scanned 12（bar：`page-chat.png` · `page-help.png`），交互 known 4 / bar 3 / content 0 / scanned 3（bar：`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`），各 `withinRect` / `outsidePixels` 0 / 2,431 px。
- **Markdown 诚实口径**：磁盘 `.md` == `renderMarkdown(rep59)`（10,952 字符）；掩膜行「E57 引入，E58 起默认开启，可用 `--no-status-bar-mask` 关闭」+ 六键串 + 「5 页移交」句仍在；掩膜命中文案 `▭ **状态条矩形噪声` 与 `状态条矩形噪声命中**（` 均 0 次出现（掩膜关闭且无 bar 命中）；known 噪声提示与汇总块仍在。

## 六、端到端实跑（已核验）

命令：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --no-status-bar-mask --out C:\Temp\ecclaw-verify\e59-audit`（日志 `C:\Temp\ecclaw-verify\e59-run.log`，退出码 **0**）。

- 起止：`2026-12-26T23:59:49.717Z → 2026-12-27T00:05:20.979Z`（约 **5 分 31 秒**）；产物 `e36-visual-audit.json`（125,236 B / `566379FA91387E7C`）· `.md`（15,968 B / `D96B843C14F95C5C`，10,952 字符）· 51 张 PNG 全 `2522×1357`（14 + 14 + 8 + 15）。
- 顶层：`ok: true` / `problems: []` / `error: ""` · `knownNoiseHit: true` / `knownNoiseHits: 2` · `statusBarMaskEnabled: false` / `statusBarMaskHit: false` / `statusBarMaskHits: []` · `geometries: [{size:'2522×1357',count:51}]` · `geometryMismatch: true`。
- 六条对照：

| 对照 | 同几何 | 几何变化 | known | bar | content | 仅对方有 | scanned |
|---|---|---|---|---|---|---|---|
| 干净⇄有数据 | 14（same 0） | 0 | 2 | 0 | 12 | 0 | 12 |
| 交互干净⇄有数据 | 7（same 1） | 0 | 4 | 0 | 3 | 7 | 3 |
| 有数据⇄参考 | 0 | 14 | 0 | 0 | 0 | 0 | 0 |
| 干净⇄参考 | 0 | 11 | 0 | 0 | 0 | 0 | 0 |
| 交互有数据⇄参考 | 0 | 13 | 0 | 0 | 0 | 0 | 0 |
| 交互干净⇄参考 | 0 | 8 | 0 | 0 | 0 | 0 | 0 |

- `diffKnownNoise`：干净 `page-desktop.png` · `page-packages.png`；交互 `page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`（与 E58 逐条一致）。
- `diffContent`：干净 12 张 = `page-automation.png` · `page-canvas.png` · `page-chat.png` · `page-files.png` · `page-help.png` · `page-host-replay.png` · `page-host-summary-block.png` · `page-host-summary.png` · `page-host.png` · `page-models.png` · `page-settings.png` · `page-skills.png`；交互 3 张 = `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`（即 E58 的 content ∪ bar）。
- 内嵌门禁：out 99/0/0 · gui 219/0/0 · ecom 1574/0/3（`baselineMatch: true` ×3，`exitCode: 0`）。
- 每条对照 `statusBarMask`：`{enabled:false, rect:{x0:259,x1:526,y0:1330,y1:1349}, scanned:0, details:[], skipped:[]}`，`diffStatusBarNoise` 全 0。

## 七、边界与诚实清单

- 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区仍含 E41–E58 未提交改动 + 本轮新增 1 份未跟踪报告（ec-59，累计 19 份 ec-41…ec-59）；HEAD `c6440b2`。
- 端到端为一次真实实跑，不参与门禁计数；几何 `2522×1357` 取决当轮外部屏幕。
- 关掩膜下 5 张已移交页落 `diffContent` 是 E58 设计的预期行为（白名单已不含它们，**非 E56 逐字行为**）。
- 本轮只实跑了关掩膜路径；默认开掩膜路径的界面实跑仍以 E58 产物为准（本轮离线重算已对 e59 目录复得同分桶）。
- 未跑 L1 全量 / 未跑真站套件 / 未出包（零源码改动，未达 L1 触发条件）。
- 运行期产物全部落 `C:\Temp\ecclaw-verify\e59\` 与 `C:\Temp\ecclaw-verify\e59-audit\`，未写入仓库。

## 八、证据路径

- 离线复核：`C:\Temp\ecclaw-verify\e59\verify.cjs`（14,350 B / `C59BE4A3E8461D62`）→ `verify-result.json`（44,772 B / `667FEA6D3E1D7F28`）
- 端到端产物：`C:\Temp\ecclaw-verify\e59-audit\`（`e36-visual-audit.json` 125,236 B / `566379FA91387E7C` · `e36-visual-audit.md` 15,968 B / `D96B843C14F95C5C` · 51 张 PNG 2522×1357）+ 日志 `C:\Temp\ecclaw-verify\e59-run.log`（15,433 B / `773FF78BFF16A920`）
- 上游对照：`C:\Temp\ecclaw-verify\e58-audit\`（E58 默认开掩膜实跑产物）
- 工具（零改动，哈希同 E58）：`tools/e36-visual-audit.cjs`（93,992 B / `6C02DF3D1DA31AF4`）· `tools/e36-visual-audit-selftest.cjs`（113,166 B / `8B2CDA4FB4E7FD9C`）
- 登记：`README.md`（§5.272 + L269 索引行）· `task.md`（第二百八十阶段）· `docs/relay/c46-gate-baseline.md`（§八十一）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（§二十）· `handoff-ecclaw-ecommerce-e59-2026-12-27.md`（仓库根，gitignored 不入库）

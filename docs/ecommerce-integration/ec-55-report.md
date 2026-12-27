# E55 报告：自动化编辑器路径串噪声登记（F3）

> 会话：E55 顺延批次 · 2026-12-26 · 仓库 `F:\soft\00selfmade\ecclaw` · HEAD `c6440b2` · 未 commit / 未 push
> 上游：`docs/ecommerce-integration/ec-50-report.md` §六 F3 · `docs/ecommerce-integration/ec-54-report.md` · `handoff-ecclaw-ecommerce-e54-2026-12-26.md` §六 候选 1
> 性质：**工具 + 自测改动**（无产品代码改动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 运行期产物只写 `C:\Temp\ecclaw-verify\e55\` 与 `C:\Temp\ecclaw-verify\e55-audit\`

## 一、背景与目标

E50 对 E49 的 51 张 PNG 逐张复验时发现 F3：交互态 `page-automation-editor.png` / `page-automation-editor-invalid.png` 在「交互干净⇄有数据」对照里唯一差异是自动化脚本编辑对话框提示「保存后会写到本地脚本目录」显示的用户数据目录路径串：

- `…clean-userdata\automation-scripts` ↔ `…data-userdata\automation-scripts`
- 差异 3,096 px（占 0.090%），单簇 bbox `y124..144 × x1228..1546`（E50 逐像素定位）
- 属**夹具路径驱动显示差异**，不应当作内容回归。

E54 交接卡 §六 候选 1（推荐方案，用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」）：按 E43 / E47 / E48 / E51 既有**文件名白名单**口径，把这两页补登记进 `KNOWN_NOISE`，并同步自测、离线复核与端到端实跑验证。

## 二、改动明细

### 2.1 `tools/e36-visual-audit.cjs`

- `KNOWN_NOISE` 追加两条（键 8 → **10**），原因写明：
  - `page-automation-editor.png`：『自动化脚本编辑对话框提示「保存后会写到本地脚本目录」显示的用户数据目录路径串随夹具变化（E50 逐像素定位 y124–144 × x1228–1546，3,096 px，如「…clean-userdata\\automation-scripts ↔ …data-userdata\\automation-scripts」），属夹具路径驱动显示差异（不应当作内容回归）』
  - `page-automation-editor-invalid.png`：『自动化脚本编辑对话框（非法状态）同样显示「保存后会写到本地脚本目录」的用户数据目录路径串（E50 逐像素定位 y124–144 × x1228–1546，3,096 px，…clean-userdata\\automation-scripts ↔ …data-userdata\\automation-scripts），属夹具路径驱动显示差异（不应当作内容回归）』
- 头注释追加 E55 说明；第八节诚实口径白名单前缀改为「（E43 / E47 / E48 / E51 / E55）」，示例补「自动化编辑器用户数据目录路径串」。
- `usage()` 新增「口径（E55 自动化编辑器路径串噪声登记）」段（E43 / E47 / E48 / E51 段原文保留）。
- **未改**：任何判据 / 阈值 / 参考目录 / Markdown 文案模板（仍为「已知噪声（时间 / 夹具状态）」）。

### 2.2 `tools/e36-visual-audit-selftest.cjs`

- 第 16 组（e47）与第 17 组（e48）：`KNOWN_NOISE` 键期望 8 → 10 项，并更新这两组引用诚实口径逐字串的断言（十项键 + 路径串示例）。
- 第 18 组（e51）：新增 `WHITE_10`（夹具用 `WHITE` 8 页 + 新两键排序）；键断言用 `WHITE_10`；诚实口径断言同步十项 + 路径串示例。**夹具仍只造 8 页**，故「8 张」计数断言不变。
- 新增第 19 组（e55）**21 条断言**：
  - 两页均已登记 / 键恰好 10 项 / 原因含「路径串 · 保存后会写到本地脚本目录 · 3,096 px · y124–144 · x1228–1546」/ 原因含「clean-userdata · data-userdata · automation-scripts」/ `knownNoiseReason` 命中两页且未知文件名仍空串；
  - 同几何 diff 进 `diffKnownNoise`、普通内容仍在 `diffContent`、相同归 `same`、不降级；
  - 几何变化仍归 `diffGeometryChanged` 且不进噪声 / 内容；完全相同归 `same` 不算噪声；
  - `collectKnownNoiseHits` 命中 2 张且内容 1 张、原因清单含路径串原因；
  - Markdown 交互对照行把两张列为白名单、诚实口径十项 + 路径串、前缀含 E55；
  - `usage()` 写明 E55 口径且保留 E51 口径；路径串噪声命中不写 `problems`；默认参考目录未改。

### 2.3 未改

- `tools/e35-data-fixture.cjs` / `e35-data-pageshots.cjs` / `e35-data-selftest.cjs` · `tools/e37-interaction-shots.cjs` · `tools/out-consistency-check.cjs` · `tools/run-gui-suites-selftest.cjs` · `tools/ecommerce-selftest.cjs`
- 产品源码（`src/**` / `electron/**` / `resources/**`）零改动

## 三、测试与离线复核（已核验）

| 命令 | 结果 | 说明 |
|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **PASS=401 FAIL=0** | E51 态 380 → +21（新第 19 组） |
| `node tools/e35-data-selftest.cjs` | **PASS=102 FAIL=0** | `E35_LOCKED` 未动 |

**离线真实目录复核**（`C:\Temp\ecclaw-verify\e55\verify.cjs` → `classification.json`）：用更新后的 `compareDirs` 重跑 E52 端到端产物两对目录：

| 对 | 改前 known / content | 改后 known / content | 改后清单 |
|---|---|---|---|
| `e52-iclean_vs_e52-idata`（交互干净⇄有数据） | 4 / 3 | **6 / 1** | known = `page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png` · `page-wb-menu.png`；content = `page-packages-probe.png` |
| `e52-clean_vs_e52-data`（页面干净⇄有数据） | 4 / 10 | 4 / 10 | 不变（两页属交互组） |

两对 `geometryMismatch: false`。

## 四、端到端实跑（e55-audit）

- **运行**：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e55-audit`（约 6 分钟，退出码 0）。
- **报告**：`e36-visual-audit.json` 124,944 B / `EF24E0AF7FF816D2` · `e36-visual-audit.md` 15,412 B / `FD376F51460CF30D`。
- **结果**：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2`。
- **内嵌门禁**：out **99/0/0** · gui **219/0/0** · ecom **1574/0/3**（`baselineMatch: true`，WARN 3 = E1 既有）。
- **分类**：
  - `compareCleanVsData`（同几何）：known **4**（`page-chat.png` · `page-desktop.png` · `page-help.png` · `page-packages.png`）· content **10**（与 E52 一致）；
  - `compareInteractionCleanVsData`（同几何）：known **6**（含新两页）· content **1**（仅 `page-packages-probe.png`，E52 为 3）；
  - 其余四条几何不一致对照仍全归 `diffGeometryChanged`。
- **截图**：51 张 PNG（页面干净 14 · 页面有数据 14 · 交互干净 8 · 交互有数据 15），几何 `inner 1441×775 · screen 1463×823 · 工作区 1463×775 · dpr 1.75` ⇒ PNG 2522×1357。

## 五、判据边界与口径

- 白名单**只按文件名匹配**（非像素级判定）：登记后这两页若出现真实内容回归（布局塌陷 / 控件截断 / 乱码），机械对照也会归入 `diffKnownNoise` —— 沿用既有边界声明，仍需逐张肉眼过目。
- 仅在**同几何** diff 里剥离到 `diffKnownNoise`；几何变化仍优先归 `diffGeometryChanged`（第 19 组已断言）。
- 只提示、不写 `problems`、不改 `ok`、不改默认参考目录。

## 六、诚实清单

1. 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区仍含 E41–E54 未提交改动；HEAD `c6440b2`。
2. 端到端为一次真实实跑，不参与门禁计数；几何 2522×1357 取决于当轮外部屏幕（1463×823 · DPR 1.75）。
3. 离线复核用的是 E52 截图目录；本轮 e55-audit 是第二次独立实跑，两次结论一致（known 6 / content 1）。
4. F4（状态条矩形自动判定）未处理；未跑 L1 全量 / 未跑真站套件（`phase3s` / `phase3q`）/ 未出包。
5. 运行期产物全部落 `C:\Temp\ecclaw-verify\e55\` 与 `C:\Temp\ecclaw-verify\e55-audit\`（铁律 5）。
6. 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`。

## 七、证据路径与写集

- 工具改动：`tools/e36-visual-audit.cjs`（76,553 B / `7635B40B60A5C7EA`）· `tools/e36-visual-audit-selftest.cjs`（89,201 B / `49B0A5830A1ECA46`）
- 用法文档：`docs/ecommerce-integration/ec-36-visual-audit-usage.md`（新增 §十六 + 白名单计数同步 8→10）
- 离线复核：`C:\Temp\ecclaw-verify\e55\verify.cjs`（1,823 B / `41BFCAAB0BBBAE7B`）→ `classification.json`（2,149 B / `667AF0231BE0413B`）
- 端到端产物：`C:\Temp\ecclaw-verify\e55-audit\e36-visual-audit.json`（124,944 B / `EF24E0AF7FF816D2`）· `e36-visual-audit.md`（15,412 B / `FD376F51460CF30D`）· 51 张 PNG；运行日志 `C:\Temp\ecclaw-verify\e55-run.log`
- 登记：`README.md`（§5.268 + L269 索引行）· `task.md`（第二百七十六阶段）· `docs/relay/c46-gate-baseline.md`（§七十七）· `handoff-ecclaw-ecommerce-e55-2026-12-26.md`（仓库根，gitignored 不入库）

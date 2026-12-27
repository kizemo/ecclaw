# E56 报告：平台包探针页夹具数据差噪声登记（E55 后交互对照唯一剩余 diffContent）

> 会话：E56 顺延批次 · 2026-12-26 · 仓库 `F:\soft\00selfmade\ecclaw` · HEAD `c6440b2` · 未 commit / 未 push
> 上游：`docs/ecommerce-integration/ec-55-report.md` · `handoff-ecclaw-ecommerce-e55-2026-12-26.md` §六 候选 1 · `docs/ecommerce-integration/ec-50-report.md`
> 性质：**工具 + 自测改动**（无产品代码改动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 运行期产物只写 `C:\Temp\ecclaw-verify\e56\` 与 `C:\Temp\ecclaw-verify\e56-audit\`

## 一、背景与目标

E55 把两张自动化编辑器路径串噪声登记进 `KNOWN_NOISE` 后，「交互干净⇄有数据」对照的 `diffContent` 只剩 **1 张**：`page-packages-probe.png`（E49 时 6 张 → E51 后 3 张 → E55 后 1 张）。

E56 目标（E55 交接卡 §六 候选 1，推荐方案）：对 `page-packages-probe.png` 做逐像素归因，确认它是夹具 / 环境驱动显示差（⇒ 按 E55 口径登记进 `KNOWN_NOISE`，键 10 → 11，端到端复核 known 6 → 7、content 1 → 0），还是真实内容差异（⇒ 写缺陷条目）。

## 二、逐像素归因（已核验）

**输入**：`C:\Temp\ecclaw-verify\e55-audit\e37-audit-interaction-clean-shots\page-packages-probe.png`（299,128 B）⇄ `...\e37-audit-interaction-data-shots\page-packages-probe.png`（288,203 B），均 `2522×1357` RGB（E52 同名两文件字节数相同）。

**脚本** `C:\Temp\ecclaw-verify\e56\probe-diff.cjs`：逐像素精确比较 → **274,354 px 差异（8.017%）**，最大通道差 167；4 连通分量 1,049 个；间距 ≤ 12 px 合并 → **63 簇**（`diff.json`）。

| 区域 | 簇数 | 差异像素 | 占比 | 成因 |
|---|---|---|---|---|
| 右侧卡片网格（平台包卡） | 49 | 255,288 | 93.05% | 数据态多 2 个本地演示包 ⇒ 卡片 6 → 8 张、网格重排；演示包卡片带「探测提示：runtime 未导出平台包对象」 |
| 左侧栏（筛选框 + 本地包列表） | 11 | 13,967 | 5.09% | 列表新增「演示 CRM 平台包 0.9.1（本地）」「演示店铺平台包 1.2.0（本地）」（6 → 8 项） |
| 右缘滚动条 | 2 | 2,668 | 0.97% | 列表变长，滑块高度 / 位置变化（x2501..2516，y854..1023 与 y420..525） |
| 底部状态条 | 1 | 2,431 | 0.89% | 与既有状态条噪声**同 bbox**（`y1330–1349 × x259–526`）：模型 未设置 ↔ demo-chat-8b、文件库 0 项 ↔ 2 项 |
| **合计** | **63** | **274,354** | **100%** | |

- **最大 5 簇**：#1 39,521 px（`y801..935 × x1840..2456`，数据态「演示店铺平台包」卡片）· #2 21,184 px（`y1128..1317 × x1866..2398`）· #3 20,889 px（`y861..935 × x1198..1815`，演示 CRM 卡片提示行）· #4 18,820 px（`y861..935 × x557..1173`）· #5 16,212 px（`y801..844 × x1198..1815`）。
- **目视对照**（`overview-probe.png` 半尺寸竖排：上 clean 下 data；`crop-1..63.png` 每簇 clean 上 / data 下，窄簇 2× 最近邻）：
  - clean：左侧列表 6 项（1688 / 抖音 / 观察者示例包 / 写操作示例包 / 千牛搜推 / 淘宝/天猫），网格 2 行 × 3 列 = 6 卡，无「本地」分组；
  - data：左侧列表多出「本地」两项（演示 CRM 平台包 0.9.1 · 演示店铺平台包 1.2.0）；网格第 1 行 = 1688 / 演示 CRM 平台包 0.9.1 本地 / 演示店铺平台包 1.2.0 本地，两演示卡均为「能力 0 项 · 页面 0 个 · 探测提示：runtime 未导出平台包对象」；原 6 张内置卡整体后移重排。
- **夹具核对**（`tools/e35-data-fixture.cjs`）：`pkgDemoShop`（`demo-shop` · 演示店铺平台包 · 1.2.0，L235–279）与 `pkgDemoCrm`（`demo-crm` · 演示 CRM 平台包 · 0.9.1，L281–313）写入 `<state>/platform-packages/{demo-shop,demo-crm}`；两者 `runtime.cjs` 仅导出 `{ packageId, pages }`（无能力/工具对象）⇒ 界面显示「探测提示：runtime 未导出平台包对象」。
- **交互态定义**（`tools/e37-interaction-shots.cjs` L239–249）：`packages-probe` 的 `requiresData: false`，动作 `clickExactTextJs('packages', '探测能力')`；同一页面 / 同一动作在干净组（无数据夹具）与有数据组（装了 demo 包夹具）各拍一张 ⇒ 差异 **100% 来自夹具数据状态**。
- **判定**：属**夹具数据状态驱动显示差异**，非产品内容回归 ⇒ 按 E55 交接卡 §六 候选 1 预案登记进 `KNOWN_NOISE`（键 10 → 11）。

## 三、改动明细

### 3.1 `tools/e36-visual-audit.cjs`

- `KNOWN_NOISE` 追加一条（键 10 → **11**）：`page-packages-probe.png` —— 原因写明夹具安装 2 个本地演示平台包（演示 CRM 平台包 0.9.1 · 演示店铺平台包 1.2.0，`tools/e35-data-fixture.cjs`）⇒ 左侧包列表 6 → 8 项、卡片网格重排、演示包卡片带「探测提示：runtime 未导出平台包对象」、另含底部状态条（模型/文件库计数）；整页差异 274,354 px（8.017%，63 簇，最大簇 y801..935 × x1840..2456），属夹具数据状态驱动显示差异（不应当作内容回归）。
- 头注释追加 E56 说明；第八节诚实口径白名单前缀改「（E43 / E47 / E48 / E51 / E55 / E56）」，示例补「平台包探针页夹具数据差」。
- `usage()` 新增「口径（E56 平台包探针页夹具数据差噪声登记）」段（E43 / E47 / E48 / E51 / E55 段原文保留）。
- **未改**：任何判据 / 阈值 / 参考目录 / Markdown 文案模板（仍为「已知噪声（时间 / 夹具状态）」）。

### 3.2 `tools/e36-visual-audit-selftest.cjs`

- 第 16 组（e47）· 17 组（e48）· 18 组（e51，`WHITE_10` → `WHITE_11`）· 19 组（e55，`ALL10` → `ALL11`）：键期望 10 → 11，4 处诚实口径逐字串同步（`· page-packages-probe.png` + 「平台包探针页夹具数据差」），第 19 组前缀断言改为 `（E43 / E47 / E48 / E51 / E55 / E56）`；夹具仍只造各组的原页，计数断言不变。
- 新增第 20 组（e56）**22 条断言**：探针页已登记 / 键恰好 11 / 原因写明夹具数据差与两个演示包（含 `6 → 8`）· 网格重排 + 探测提示 + 底部状态条 · 逐像素证据（274,354 px · 8.017% · 63 簇 · y801..935 · x1840..2456）/ `knownNoiseReason` 命中与未命中 / 同几何 diff 进 `diffKnownNoise`、普通内容仍在 `diffContent`、相同归 `same`、不降级 / 几何变化仍归 `diffGeometryChanged` 且不进噪声与内容 / 完全相同归 `same` 不算噪声 / `collectKnownNoiseHits` 命中 1 张且内容 1 张、原因清单含夹具数据 / Markdown 交互对照行白名单 / 诚实口径 11 项 + 示例 / 前缀含 E56 / `usage()` 写明 E56 且保留 E55 / 探针页噪声不写 `problems` / 默认参考目录未改。

### 3.3 `docs/ecommerce-integration/ec-36-visual-audit-usage.md`

- 新增 §十七（E56）；白名单计数 10 → 11 同步 3 处（头部摘要、§五 判据口径、§七 已知边界）。

### 3.4 未改

- `tools/e35-*` · `tools/e37-interaction-shots.cjs` · `tools/out-consistency-check.cjs` · `tools/run-gui-suites-selftest.cjs` · `tools/ecommerce-selftest.cjs`
- 产品源码（`src/**` / `electron/**` / `resources/**`）零改动

## 四、测试与离线复核（已核验）

| 命令 | 结果 | 说明 |
|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **PASS=423 FAIL=0** | E55 态 401 → +22（新第 20 组） |
| `node tools/e35-data-selftest.cjs` | **PASS=102 FAIL=0** | `E35_LOCKED` 未动 |

**离线真实目录复核**（`C:\Temp\ecclaw-verify\e56\verify.cjs` → `classification.json`）：用更新后的 `compareDirs` 重跑 E55 实跑截图目录：

| 对 | 改前 known / content | 改后 known / content | 改后清单 |
|---|---|---|---|
| `e55-iclean_vs_e55-idata`（交互干净⇄有数据） | 6 / 1 | **7 / 0** | known = `page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-chat-side.png` · `page-help-search.png` · `page-packages-probe.png` · `page-settings-search.png` · `page-wb-menu.png`；content = （空） |
| `e55-clean_vs_e55-data`（页面干净⇄有数据） | 4 / 10 | 4 / 10 | 不变（探针页属交互组） |

两对 `geometryMismatch: false`。

## 五、端到端实跑（e56-audit）

- **运行**：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e56-audit`（`15:16:05Z → 15:21:36Z`，约 5 分 31 秒，退出码 0）。
- **报告**：`e36-visual-audit.json` 125,519 B / `DDDFE6835BD4CCA0` · `e36-visual-audit.md` 15,533 B / `2D3C72C7850F00D5`。
- **结果**：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2`。
- **内嵌门禁**：out **99/0/0** · gui **219/0/0** · ecom **1574/0/3**（三组 `exitCode: 0`、`baselineMatch: true`，WARN 3 = E1 既有）。
- **分类**：
  - `compareInteractionCleanVsData`（同几何）：known **7**（含 `page-packages-probe.png`）· content **0**（E55 为 1，现清零）· same 1；
  - `compareCleanVsData`（同几何）：known **4** · content **10**（与 E55 一致）；
  - 其余四条几何不一致对照仍全归 `diffGeometryChanged`（changed 14 / 11 / 13 / 8；known 0 / content 0）。
- **截图**：51 张 PNG（页面干净 14 · 页面有数据 14 · 交互干净 8 · 交互有数据 15），几何 `inner 1441×775 · screen 1463×823 · 工作区 1463×775 · dpr 1.75` ⇒ PNG 2522×1357。

## 六、判据边界与口径

- **整页登记是本白名单覆盖面最大的一页**：`page-packages-probe.png` 的整页差异（274,354 px / 8.017%）都归 `diffKnownNoise` ⇒ 该页此后任何同几何变化（包括真实内容回归）都会被机械对照列为已知噪声；白名单只按文件名匹配（既定边界），该页仍需逐张肉眼过目。
- 仅在**同几何** diff 里剥离；几何变化仍优先归 `diffGeometryChanged`（第 20 组已断言）。
- 只提示、不写 `problems`、不改 `ok`、不改默认参考目录。

## 七、诚实清单

1. 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区仍含 E41–E55 未提交改动；HEAD `c6440b2`。
2. 端到端为一次真实实跑，不参与门禁计数；几何 2522×1357 取决于当轮外部屏幕（1463×823 · DPR 1.75）。
3. 归因基于 E55 实跑截图对（E52 同名文件字节数一致：299,128 / 288,203 B），未对 E52 与 E55 全部截图做逐字节对拍。
4. F4（状态条矩形自动判定）仍未处理；`compareCleanVsData` 的 10 张 content 不变（E50 / E53 已归因为夹具状态差）；未跑 L1 全量 / 未跑真站套件（`phase3s` / `phase3q`）/ 未出包。
5. 运行期产物全部落 `C:\Temp\ecclaw-verify\e56\` 与 `C:\Temp\ecclaw-verify\e56-audit\`（铁律 5）。
6. 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`。

## 八、证据路径与写集

- 归因脚本与对照：`C:\Temp\ecclaw-verify\e56\probe-diff.cjs` · `diff.json` · `overview.cjs` → `overview-probe.png` · `crop-1..63.png` · `summarize.cjs`
- 离线复核：`C:\Temp\ecclaw-verify\e56\verify.cjs` → `classification.json`
- 端到端产物：`C:\Temp\ecclaw-verify\e56-audit\`（`e36-visual-audit.json` / `e36-visual-audit.md` · 51 张 PNG）；日志 `C:\Temp\ecclaw-verify\e56-run.log`
- 工具改动：`tools/e36-visual-audit.cjs` · `tools/e36-visual-audit-selftest.cjs` · 用法文档 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §十七
- 登记：`README.md`（§5.269 + L269 索引行）· `task.md`（第二百七十七阶段）· `docs/relay/c46-gate-baseline.md`（§七十八）· `handoff-ecclaw-ecommerce-e56-2026-12-26.md`（仓库根，gitignored 不入库）

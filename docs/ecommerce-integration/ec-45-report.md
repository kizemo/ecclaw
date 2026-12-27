# E45 报告：组内双探针与几何/屏幕切换时序（2026-12-26）

> **选题**：E44 交接卡 §七 **第 3 条**「工具侧增强」（用户在问卷中选定：每分组多探针一次（首张前 + 末张后）+ `geometryCause` 输出各分组屏幕集合与切换时序；其余候选 §七-1 停 ToDesk 复跑 / §七-4 delete-confirm 字节差 / §七-2 几何口径裁决未选）。
> **红线**：工具侧增强 + **零产品代码改动**（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · 零新增 GUI 套件（122 恒等）· 零字面量 PowerShell 捕获 · 运行期产物只写 `C:\Temp\ecclaw-verify\` · GUI 走私有虚拟桌面（铁律 15）· 未获逐文件点名不 commit / push · `handoff-*.md` 不入库 · 接力 prompt 会话内直出不落盘。

## 一、问题（E44 遗留盲区）

E44 已证明「PNG 像素 = 视口 CSS × DPR，工作区高度不足时窗口被夹住」，并在同轮实跑中直接观测到屏幕 2560×1440 ⇄ 3840×2160 切换（有数据组前 5 张 2520×1577、后 9 张 2520×1355）。但**每分组只在就绪时采一次探针**，所以：

- 组内屏幕/工作区中途变化时，探针只能代表「首张前」那一刻，报告里看不到组内的变化；
- `geometryCause.consistent` 只能比较四个分组的单点值，无法说明「变化发生在哪两组之间、什么时间、由什么屏幕切到什么屏幕」。

## 二、本轮工具改动（零产品改动）

1. **`tools/e35-data-pageshots.cjs`**（改）：把探针抽成 `probeGeometry(label)`（返回 `{ label, at, raw }`，`at` 为 UTC ISO 时间戳），在**首张前**（`before`）与**末张后**（`after`，逐页循环结束后）各采一次；报告新增 `geometryProbes: [{label,at,probe},{label,at,probe}]`；**`geometryProbe` 旧字段保留**（= before 的探针，旧消费方不受影响）。
2. **`tools/e37-interaction-shots.cjs`**（改）：同一 `probeGeometry` + 双探针口径，写入 `geometryProbes`（交互态干净 / 有数据各一份），`geometryProbe` 旧字段保留。
3. **`tools/e36-visual-audit.cjs`**（改）：
   - 新增纯函数 `geometrySig(probe)`（几何指纹 `inner.w|inner.h|screen.w|screen.h|screen.aw|screen.ah|dpr`）、`geometryLastPng(rep)`（末张带尺寸截图）、`uniqueScreenList(entries)`（屏幕×工作区去重 + 计数）；
   - `collectGeometryProbes(report)`：每组读取 `geometryProbes` 多探针（**旧报告只有单个 `geometryProbe` 时自动退回单点**），首点对**首张** PNG、末点对**末张** PNG；分组记录新增 `probes` / `before` / `after`（单探针为 `null`）/ `changed`（组内指纹是否变）/ `screenSet`；
   - `summarizeGeometryCause(probes)`：新增 `probeCount` / `groupCount` / `screens` / `timeline`（全部探针按分组顺序摊平：分组·标签·时间·屏幕·工作区·视口·期望 PNG·实测·`pngMatch`·`heightClamped`）/ `switches`（相邻探针指纹变化处：`from` → `to` 的分组·标签·时间·屏幕·视口）/ `changedGroups`；`consistent` 改为按**全部探针**比较；`explanation` 追加「探针 N 次 / M 个分组 · 出现 K 种屏幕/工作区组合 · 检测到 S 次几何/屏幕切换 · 其中 C 个分组在取证中途发生几何变化」；
   - Markdown 第五节「🪟 几何成因」：组内变化的分组行尾追加 `· ⚠ 组内几何在取证中途发生变化（首张与末张期望 PNG 不同）`；新增 `🕒 **探测时序（E45 组内双探针 · 只提示）**` 行与 `🔀 **几何/屏幕切换**` 行（无切换则无此行）；第八节诚实口径补 E45 一行；
   - stdout 摘要：每分组带 `changed` / `probeCount`，顶层带 `geometryProbeCount` / `geometrySwitchCount`；`usage()` 补 E45 口径；`module.exports` 增加 `geometrySig` / `geometryLastPng` / `uniqueScreenList`。
   - **仍然只提示：不写 `problems`、不改 `ok`、不改默认参考目录**。
4. **`tools/e36-visual-audit-selftest.cjs`**（改）：新增第 15 组「E45 组内双探针 + 屏幕/几何切换时序」**+39 条**（辅助函数、双探针解析、首张/末张 PNG 对应、`changed`、`screenSet` 去重计数、旧报告单点兼容、`cause` 时序/切换（去程 + 回程 2 次）/屏幕集合/变化分组/explanation/空探针默认字段、Markdown 时序块·切换块·中途变化标记·无切换无块、源码层导出·stdout·usage·E35/E37 双探针·不进 problems·默认参考未改）；按铁律 23 同步 `E35_LOCKED` 中 `e35-data-pageshots.cjs` 锁值（`EEC3A4CE…` → `AF3DAB3C…`），变更来源登记 `docs/relay/c46-gate-baseline.md` §六十七。
5. **文档同步**：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` 新增「十、组内双探针与屏幕切换时序（E45）」；新增本报告；`c46-gate-baseline.md` §六十七；`README.md` §5.258 + L269 索引行；`task.md` 第二百六十六阶段。

## 三、离线自检与端到端实测

- **离线自检**：`node tools/e35-data-selftest.cjs` ⇒ **PASS=102 / FAIL=0**（未变）；`node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=308 / FAIL=0**（E44 269 → 308，**+39**，新增第 15 组「E45 组内双探针 + 屏幕/几何切换时序」）。
- **端到端实跑**：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e45-audit` ⇒ **`ok: true`** / **`problems: []`** / `error: ""`；窗口 `2026-12-26T10:26:07.265Z → 10:31:38.535Z`（约 **5 分 31 秒**）；门禁 out **99/0** · GUI **219/0** · ecom **1574/0/3**（`baselineMatch` 全 `true`）；页面态干净 **14/14** · 有数据 **14/14**；交互态干净 **15 条记录**（7 豁免 ⇒ 落图 **8 张**）· 有数据 **15 条记录**（15 张）；合计 **51 张**；报告 JSON **118,423 B** / `.md` **12,910 B**。
- **本轮几何与探针（E45 实测）**：

| 分组 | before（UTC） | after（UTC） | 探针屏幕 / 工作区 | 探针视口 | 期望 = 实测 PNG | `changed` |
|---|---|---|---|---|---|---|
| 干净态 | 10:27:16.949Z | 10:27:43.097Z | 2195×1235 / 2195×1187 CSS | 1440×901 | 2520×1577 ✓ | false |
| 有数据态 | 10:28:24.149Z | 10:28:50.534Z | 2195×1235 / 2195×1187 | 1440×901 | 2520×1577 ✓ | false |
| 交互态 · 干净态 | 10:29:31.189Z | 10:30:00.873Z | 2195×1235 / 2195×1187 | 1440×901 | 2520×1577 ✓ | false |
| 交互态 · 有数据态 | 10:30:41.879Z | 10:31:38.095Z | 2195×1235 / 2195×1187 | 1440×901 | 2520×1577 ✓ | false |

- `geometries` = `2520×1577` × **51**（本轮单一几何，全程未夹窗口）。
- `geometryProbes` 4 分组：均 `probeCount: 2` / `pngMatch: true` / `changed: false` / `heightClamped: false`（`widthClamped: false`）。
- `geometryCause`：`available: true` / `probeCount: 8` / `groupCount: 4` / `consistent: true` / `screens` = 唯一组合 `2195×1235 / 工作区 2195×1187`（count 8）/ `switches: []` / `changedGroups: []`；`explanation` = `视口 CSS 1440×901 × DPR 1.75 ⇒ PNG 2520×1577 · 屏幕 2195×1235 / 工作区 2195×1187 CSS · 窗口未被工作区夹住 · ⇒ PNG 尺寸由视口与 DPR 派生 · 探针 8 次 / 4 个分组`。
- **既有 E42/E43 字段对照（未回归）**：`geometryMismatch: true` / `geometryMismatches` **2 条**（`compareInteractionDataVsRef` 本轮 2520×1577 ×15 ⇄ E39 参考 2522×1518 ×13，diff 13 全 `diffGeometryChanged`；`compareInteractionCleanVsRef` 本轮 2520×1577 ×8 ⇄ E39 参考 2522×1518 ×8，diff 8 全 `diffGeometryChanged`）；页面态 vs `e35-shots` / `e33-shots`（均 2520×1577）同几何 ⇒ 不命中。`knownNoiseHit: true` / 1 条（`compareInteractionCleanVsData`：`diffKnownNoise` 1 张 `page-wb-menu.png`、`diffContent` 6 张）。

## 四、环境观察（与 E44 对照）

- E44 实跑（10:24–10:28 本地）：起始屏幕 2560×1440（CSS 1463×823 / 工作区高 775），中途切到 3840×2160（CSS 2195×1235 / 工作区高 1187）再切回。
- **E45 实跑（18:26–18:31 本地）：8 次探针全程屏幕 2195×1235（= 3840×2160 ÷ 1.75）、工作区高 1187、内视口 1440×901（未夹）⇒ 51 张全 2520×1577**；跨轮起点已不同（E44 起点 2560×1440，E45 起点 3840×2160），再次印证 PNG 几何随外部屏幕/工作区状态派生。
- 两次探针之间被采样的「均等」不代表组内从未切换；本工具只在首/末两次采样。**ToDesk 进程在 E45 启动前与结束后都在运行**（未停、未禁用虚拟显示适配器）⇒ 「谁是切换触发者」仍未经因果实验确认。

## 五、对既有口径的影响

- **默认参考目录不变**：仍 `C:\Temp\ecclaw-verify\e39-audit\e37-audit-interaction-{clean,data}-shots\`（2522×1518）与 `e35-shots` / `e33-shots`（2520×1577）；E45 不换基线。
- **E42 / E43 / E44 口径原样保留**：E45 是**附加**字段（`probes`/`before`/`after`/`changed`/`screenSet` + `cause` 的 `probeCount`/`groupCount`/`screens`/`timeline`/`switches`/`changedGroups`），旧报告只有 `geometryProbe` 时自动退回单点；不写 `problems`、不改 `ok`。
- **以旧字段为先**：`geometryProbes[].inner/screen/dpr/expectedPng/png/pngMatch/widthClamped/heightClamped/explanation` 与 E44 同名同义（取首点）；`p.png` 仍只代表该组**首张**截图，末张尺寸见 `p.after.png`。

## 六、诚实清单

1. 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区另含 E41 未提交文件；HEAD `c6440b2`。
2. 本轮端到端 8 次探针全部相同（屏幕 3840×2160 / 工作区 1187 / 未夹），**没有在真实运行中观测到「组内变化」被捕获**——`changed: true`、`switches`、`screens` 多组合只在离线自测夹具中验证；本轮实际是完全稳定（`consistent: true`、`switches: []`）。
3. 两次探针之间（组内中段）若发生瞬时切换又切回，before/after 相同则**不报告**切换（本工具只有首末两个采样点）。
4. ToDesk / GameViewer 虚拟显示适配器是否为切换触发者**仍未做因果实验**（未停 ToDesk、未禁用虚拟显示）；本轮交替屏幕状态只作外部环境证据。
5. `geometryMismatch` 2 条（交互态 vs E39 参考 2522×1518）属预期；引擎判据仍全过（机器判据 ≠ 肉眼观感，未逐张看图）。
6. 未跑 L1 全量（零源码 / 零套件改动 ⇒ 未达触发条件）；未跑真站套件（`phase3s` / `phase3q`，铁律 3）；未出包（复用既有安装件）。
7. 全部运行期产物在 `C:\Temp\ecclaw-verify\e45-audit\`（不入库）；未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`。

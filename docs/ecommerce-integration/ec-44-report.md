# E44 报告：窗口几何跨轮漂移根因取证（2026-12-26）

> **选题**：用户在问卷中选定 E43 交接卡 §七 **第 2 条**「窗口几何跨轮漂移根因取证」（其余候选：§七-1 换基线 / §七-8 入库 / §七-7 delete-confirm 字节差核验均未选）。
> **红线**：工具侧取证 + **零产品代码改动**（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · 零新增 GUI 套件（122 恒等）· 零字面量 PowerShell 捕获 · 运行期产物只写 `C:\Temp\ecclaw-verify\` · GUI 走私有虚拟桌面（铁律 15）· 未获逐文件点名不 commit / push · `handoff-*.md` 不入库 · 接力 prompt 会话内直出不落盘。

## 一、问题

E40 → E41 → E42 → E43 四轮端到端实跑（同一安装件 exe，同一机器）的 PNG 截图尺寸在三种值之间漂移：

| 轮次 | 报告 PNG 尺寸 | 证据位置 |
|---|---|---|
| E39 / E40 | 2522×1518 | `C:\Temp\ecclaw-verify\e39-audit\` 与 E40 产物 |
| E41 | 2520×1577 | E41 端到端产物（`e35-shots` / `e33-shots` 亦此值） |
| E42 | 2522×1518 | E42 端到端产物 |
| E43 | 2522×1357 | `C:\Temp\ecclaw-verify\e43-audit\` |

E42 起只能提示「几何不一致 ⇒ sha256 diff 降级」，**说不清尺寸为什么变**；E43 交接卡把它列为未验证项。

## 二、本轮探针实测（ground truth）

探针脚本 `C:\Temp\ecclaw-verify\e44-probe.cjs`（仓外产物，走仓内 `tools/lib/launch-sandbox-instance.cjs` + `tools/lib/cdp-client.cjs`，用安装件 `C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe` 起两个隔离实例：端口 9441 / 9442、私有桌面 `ecclaw-e44-probe`、隔离 userData `C:/Temp/ecclaw-verify/e44-probe/userdata`）。两次结果完全一致：

| 项 | 实测值 |
|---|---|
| `window.innerWidth × innerHeight` | **1441 × 775** CSS |
| `window.outerWidth × outerHeight` | 1454 × 782 CSS |
| `window.screenX / screenY` | 5 / 0 |
| `window.devicePixelRatio` | **1.75** |
| `screen.width × height` | **1463 × 823** CSS |
| `screen.availWidth × availHeight` | **1463 × 775** CSS（`availLeft 0 / availTop 0`） |
| `document.documentElement.clientWidth × clientHeight` | 1441 × 775 CSS |
| `window.visualViewport` | 1441.1428 × 775.4286，`scale = 1` |
| `Page.getLayoutMetrics` | `cssLayoutViewport 1441×775`，`cssVisualViewport 1441.1429×775.4286`，`scale 1 / zoom 1` |
| `Page.captureScreenshot {format:'png'}` | **2522 × 1357**（68,623 B） |
| UA | `ecclaw/0.2.0 Chrome/156.0.8078.75 Electron/45.2.1` |
| `Browser.getWindowForTarget` | **不可用**：`-32601 'Browser.getWindowForTarget' wasn't found` ⇒ 窗口外框只能由渲染侧 `outerWidth/outerHeight/screenX/screenY` 推算 |

产物：`C:\Temp\ecclaw-verify\e44-probe\e44-probe.json`、`r1-probe.png`、`r2-probe.png`。

## 三、机制验证：PNG 尺寸 = 视口 CSS × DPR，工作区夹住窗口高度

1. **PNG 像素 = round(visualViewport CSS × DPR)**：
   - 宽：1441.1428 × 1.75 = 2522.0 ⇒ **2522**
   - 高：775.4286 × 1.75 = 1357.0 ⇒ **1357**
   - 与 `Page.captureScreenshot` 实测 PNG 头 IHDR **2522×1357** 完全一致；退回 `ceil(inner × DPR)` 也得 2522×1357（2521.75↑ / 1356.25↑）。
2. **屏幕与工作区**（本机当前）：物理显示 `NVIDIA GeForce RTX 3090` 当前 2560×1440，系统缩放 175%（`AppliedDPI 168`，168/96 = 1.75）⇒ CSS 屏幕 2560/1.75=1462.86→**1463**、1440/1.75=822.86→**823**；任务栏 48 CSS ⇒ 工作区高度 **775 CSS**。
3. **夹窗口**：主进程窗口请求 `width:1440, height:900`（`electron/main/index.ts:351-391`，本轮零改动）。工作区高仅 775 CSS < 900 ⇒ 系统把窗口高度裁到 **775**（内视口高度 == `screen.availHeight`，`heightClamped: true`）；宽度 1441 ≈ 1440 请求 + 约 1 CSS 取整/边框补偿，未达工作区 1463（`widthClamped: false`）。⇒ **短高 PNG 2522×1357 是「工作区高度 775 × DPR 1.75」的派生结果**。
4. **历史四轮几何的机制性解释（尺寸 ÷ 1.75 反推）**：

| 历史尺寸 | 反推视口 CSS（÷1.75） | 与「工作区夹窗口」的吻合 |
|---|---|---|
| 2522×1357（E43） | 1441.14 × 775.43 | 本机当前工作区高 775 CSS，**被夹住**（已探针实测） |
| 2522×1518（E40 / E42） | 1441.14 × 867.43 | 内视口高 867 < 900 ⇒ 被某套工作区高 867 CSS 夹住（如另一显示器/虚拟显示拓扑） |
| 2520×1577（E41） | 1440 × 901.14 | 内视口高 901 ≥ 900 ⇒ **未被夹住**（工作区高度足够，如更大分辨率屏幕@175%） |
| 2520×1355（E44 实跑中段，见 §四） | 1440 × 774.29 | 屏幕从 3840×2160 切回 2560×1440 后重新被工作区夹住（内视口 1440×约 774，未在第二阶段再采探针，属推断） |

> 宽度恒在 1440–1441 CSS（请求宽 1440 + 取整）；高度只有 775 / 867 / 901 三种，都等于「该轮屏幕工作区高度与请求 900 取小」⇒ 漂移不是应用代码随机，而是**外部显示环境（工作区高度 / 缩放）变化 × DPR 1.75 的派生结果**。

## 四、外部环境取证（本机）

| 证据 | 实测 |
|---|---|
| .NET Screen | 只有一块屏：`\\.\DISPLAY1 bounds {0,0,1463,823} work {0,0,1463,775} primary=True` |
| 注册表 `HKCU:\Control Panel\Desktop` | `LogPixels=168`、`Win8DpiScaling=1`；`WindowMetrics\AppliedDPI=168`（= 175%） |
| WMI `Win32_VideoController` | `NVIDIA GeForce RTX 3090`（当前 2560×1440）+ **`Todesk Virtual Display Adapter`** + **`GameViewer Virtual Display Adapter`**（当前分辨率空） |
| WMI 显示器 | `WmiMonitorBasicDisplayParams.maxArea ≈ 70×39 cm` |
| 进程 | **ToDesk 正在运行**（pid 4680 / 5064 / 165220） |
| 注册表 `HKLM:\SYSTEM\CurrentControlSet\Control\GraphicsDrivers\Configuration` 历史配置 | 多套历史分辨率：1920×1080、**3840×2160**、1024×768；含 ToDesk 虚拟显示器（`TOD443244322000_20_07E6_83`）的多套组合（如 3840×2160 + 1920×1080、1024×768 + 1920×1080）；未见 2560×1600 记录 |

**本轮实跑期间的直接观测（E44 端到端，强相关证据）**：同一次 `--interaction` 实跑（2026-12-26T02:23:04.592Z → 02:28:56.394Z）里，四个图组的 `geometryProbe` 与 PNG 尺寸如下：

| 分组 | 本地时刻 | 探针屏幕（CSS） | 探针工作区（CSS） | 探针内视口（CSS） | 该组 PNG 实测 |
|---|---|---|---|---|---|
| 页面态 · 干净 | 10:24:36–10:25:01 | **1463×823**（= 2560×1440 ÷ 1.75） | 1463×775 | 1441×775 | 14 张全 **2522×1357** |
| 页面态 · 有数据 | 10:25:43–10:26:08 | **2195×1235**（= 3840×2160 ÷ 1.75） | 2195×1187 | 1440×901 | 前 5 张 **2520×1577**（10:25:43–51）· 后 9 张 **2520×1355**（10:25:53–10:26:08） |
| 交互态 · 干净 | 10:26:52–10:27:18 | 1463×823 | 1463×775 | 1441×775 | 8 张全 **2522×1357** |
| 交互态 · 有数据 | 10:28:02–10:28:55 | 1463×823 | 1463×775 | 1441×775 | 15 张全 **2522×1357** |

即：**同一轮取证里屏幕本身在 2560×1440（CSS 1463×823）与 3840×2160（CSS 2195×1235）之间切过一次往返**（切到 4K 发生在 10:25:01–10:25:43 之间，切回发生在 10:25:51–10:25:53 之间）；屏幕为 4K 时工作区高 1187 CSS ≥ 900 ⇒ 窗口不被夹、PNG 为 2520×1577；屏幕切回 2560×1440 后工作区高 775 CSS < 900 ⇒ 窗口被夹、PNG 落回 2520×1355（约 1440×774.3 CSS × 1.75，第二阶段未再采探针）。3840×2160 正是 §四 注册表历史配置里出现过的分辨率 ⇒ **「屏幕/显示拓扑切换 ⇒ 工作区高度变 ⇒ 窗口被夹与否 ⇒ PNG 尺寸变」在本轮单次实跑内直接观测到闭环**。

**推断（未验证）**：本机装有 ToDesk / GameViewer 虚拟显示适配器且历史配置里存在多套分辨率/多显示器拓扑 ⇒ 不同轮次实跑之间显示拓扑、工作区高度或缩放可能被改变（例如远程会话建立/断开、虚拟显示器增删、分辨率切换），从而把窗口高度裁到 775 / 867 或允许到 901。**这是相关性证据，不是因果证明**——历史轮次的屏幕状态已无法回溯复现；本轮只能在当前屏幕（775）下验证机制与公式。

## 五、工具改动（工具侧、零产品改动）

1. **`tools/e35-data-pageshots.cjs`**（改）：主页面就绪后追加一次只读 `geometryProbe` 采集（渲染侧 CDP evaluate：`inner/outer/screenXY/dpr/screen/avail/docClient/visualViewport/ua`），写入 `report.geometryProbe`；不参与判据。按铁律 23 同步更新 `E35_LOCKED` 台账（`86F4C931…` → `EEC3A4CE…`，来源登记 c46 §六十六）。
2. **`tools/e37-interaction-shots.cjs`**（改）：同一探针，写入 `report.geometryProbe`（交互态干净 / 有数据各一份）；不参与判据。
3. **`tools/e36-visual-audit.cjs`**（改）：
   - 新增纯函数 `summarizeGeometryProbe(probe, png)`（期望 PNG、`pngMatch`、夹窗口判据、换算比、中文 explanation）、`collectGeometryProbes(report)`（四分组探针摘要，只摘有探针的分组，不写 `problems`）、`summarizeGeometryCause(probes)`（合并说明，含 `consistent` 与 `available`）；
   - 报告顶层新增 `geometryProbes` / `geometryCause`；Markdown 第五节新增「🪟 **几何成因（E44 窗口/屏幕/DPR 探针，只提示）**」汇总行 + 每分组明细行，第八节诚实口径补 E44 一行；stdout 摘要新增 `geometryCause` / `geometryProbes`；`usage()` 补 E44 口径；`module.exports` 增加三个符号；
   - 只提示：**不写 `problems`、不改 `ok`**、不改默认参考目录。
4. **`tools/e36-visual-audit-selftest.cjs`**（改）：新增第 14 组「E44 窗口几何探针」**+32 条**（真实探针数值公式、未夹窗口 2520×1577 场景、实测不符 `pngMatch=false`、无 visualViewport 回退、分组收集 / 标签 / 空清单、`cause` 合并与 `consistent=false`、Markdown 几何成因块 / 明细 / 诚实口径 / 无探针无块、源码层导出·写入·stdout·usage·不进 problems·E35/E37 采集）；并同步 `E35_LOCKED` 的 `e35-data-pageshots.cjs` 哈希。

### 离线自检与端到端实测

- **离线自检**：`node tools/e35-data-selftest.cjs` ⇒ **PASS=102 / FAIL=0**（未变）；`node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=269 / FAIL=0**（E43 237 → 269，**+32**，新增第 14 组「E44 窗口几何探针」）。
- **端到端实跑**：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e44-audit` ⇒ **`ok: true`** / **`problems: []`** / `error: ""`；窗口 `2026-12-26T02:23:04.592Z → 02:28:56.394Z`（约 **5 分 52 秒**）；门禁 out **99/0** · GUI **219/0** · ecom **1574/0/3**（全部恒等）；页面态干净 **14/14** · 有数据 **14/14**；交互态干净 **15 条记录**（7 豁免 + 1 尽力而为 ⇒ 落图 **8 张**）· 有数据 **15 条记录**（15 张）；合计 **51 张**；报告 JSON **82,983 B** / `.md` **13,497 B**。
- **端到端几何结果**：`geometries` = `2522×1357` ×37 · `2520×1577` ×5 · `2520×1355` ×9（同轮三值，见 §四 表）。
- **端到端 `geometryProbes`（4 分组）**：干净态 1441×775 @ 屏 1463×823 / 区 1463×775 · DPR 1.75 ⇒ 期望 PNG 2522×1357 = 实测 ✓ · `heightClamped: true`；有数据态 1440×901 @ 屏 **2195×1235** / 区 **2195×1187** · DPR 1.75 ⇒ 期望 2520×1577 = 实测 ✓ · 未夹；交互态干净/有数据均 1441×775 @ 1463×823 / 775 ⇒ 2522×1357 ✓ · `heightClamped: true`；四个 `pngMatch` 均 `true`。
- **端到端 `geometryCause`**：`available: true` / `dpr: 1.75` / `inner 1441×775`（取第一组）/ `screen 1463×823` / `expectedPng 2522×1357` = `png 2522×1357` / `pngMatch: true` / `widthClamped: false` / `heightClamped: true` / **`consistent: false`**（因为「有数据态」探针屏幕为 2195×1235，与其余三组不同）· 中文 explanation 已含「各分组探针不一致（窗口/屏幕在取证期间发生过变化）」。注意：每分组的 `png` 字段取该组**第一张**截图的尺寸（`geometryRepPng`），所以「有数据态」显示 2520×1577，而该组后 9 张已变为 2520×1355。
- **既有 E42/E43 字段对照**（未回归）：`geometryMismatch: true` / `geometryMismatches` **5 条**（`compareCleanVsData` 14 张全变 · `compareDataVsRef` vs `e35-shots` diff 11（几何变 9 / 同几何 2）· `compareCleanVsRef` 11 张全变 · `compareInteractionDataVsRef` 13 张全变 · `compareInteractionCleanVsRef` 8 张全变）；`knownNoiseHit: true` / 1 条（`compareInteractionCleanVsData` 的 `page-wb-menu.png`，`diffContent` 6 张）。这些旧字段与 `ok`/`problems` 均与 E43 口径一致（E44 新字段未进 `problems`）。

## 六、对既有口径的影响

- **默认参考目录不变**：仍 `C:\Temp\ecclaw-verify\e39-audit\e37-audit-interaction-{clean,data}-shots\`（2522×1518）与 `e35-shots` / `e33-shots`（2520×1577）；E44 不换基线，`geometryMismatch` 仍会按实际尺寸出现（只降级提示）。
- **E42 / E43 口径不变**：几何不一致降级提示、已知时间噪声白名单均原样保留；本轮的几何成因提示是**附加字段**，不改写已有字段与判据。
- **后续可选动作（未做）**：① 在关闭 ToDesk / 虚拟显示器后再跑一轮端到端，若尺寸仍随工作区高度派生即可闭环因果；② 若要跨轮固定尺寸，需口径裁决（固定窗口到工作区可容纳尺寸属产品改动；或换参考基线）；③ 增加 `screen` 变化前后双探针（本轮只有每分组一次探针）。

## 七、诚实清单

1. 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区另含 E41 未提交的 10 个文件；HEAD `c6440b2`。
2. **历史四轮屏幕状态不可回溯**：E40/E42 的 867 CSS 工作区高度与 E41 的未夹窗口只能由 PNG 尺寸÷1.75 反推 + 机制吻合解释，属**推断**，未在当年屏幕状态下复现。本轮实跑中直接观测到 2560×1440 ⇄ 3840×2160 的屏幕切换与 PNG 2520×1577 ⇄ 2522×1357/2520×1355 的同步变化（§四），是强直接证据，但**切换的触发者仍未确认**。
3. **ToDesk / GameViewer 虚拟显示适配器与历史多分辨率配置只是相关性证据**，未做「关闭 ToDesk 复跑」的因果实验；本轮实跑期间屏幕被切换，推断触发者为 ToDesk / 远程会话或虚拟显示拓扑，但无操作系统事件日志佐证。
4. **探针每分组只采一次**（就绪时），窗口在组内变化（有数据态后 9 张 2520×1355）与 `geometryCause.consistent: false` 只能事后从 PNG 尺寸看出；未做组内二次采样。
5. `Browser.getWindowForTarget` 在该 Electron 的页面 CDP 上不可用（`-32601`），窗口外框来自渲染侧 `outerWidth/outerHeight`，不是 OS 窗口矩形。
6. 工具探针只取渲染侧值（不引 PowerShell 字面量捕获，避免撞 ps-decode-selftest 组 8 基线）；屏幕/DPI/虚拟显示器信息来自本轮仓外取证命令，未接入工具。
7. E35 文件的 sha256 锁定台账已按铁律 23 更新（`e35-data-pageshots.cjs` 由 `86F4C931…` → `EEC3A4CE…`），变更来源登记 c46 §六十六；E35 自检 102/0 未增未减。
8. 机器判据 ≠ 肉眼观感验收；几何成因提示不替代逐张看图。
9. 未跑 L1 全量（零源码 / 零套件改动 ⇒ 未达触发条件）；未跑真站套件；未出包（复用既有安装件）。
10. 运行期产物全部落 `C:\Temp\ecclaw-verify\`（铁律 5）⇒ 不入库；未读别的项目交接卡，结论只写本仓库 `docs\` 与 `task.md`。

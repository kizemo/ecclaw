# E94 报告：零代码只读复核轮 —— 显示模式副作用处置 SOP 成文 + 几何家族可达性推演（结论：枚举模式下家族内未测格**不可达**）

- 日期：2026-12-29（探针 `generated_at` 为 `2026-12-29T02:36:25.207Z`，UTC 与本地同日）· 批次：E94 顺延批次 · 性质：**零代码改动只读复核轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e93-2026-12-29.md` §五 候选 1（**【推荐 · 零风险】零代码只读复核轮**）+ §四 遗留（**显示模式未还原**）
- 选题口径：候选 1 按推荐**已落地**；候选 3（家族内另一格非参考几何端到端）经本轮预研**降级为「按原法不可达」**（见 §四）；候选 2（显示模式还原闭环）需用户动手，本轮只把兜底路径**书面化**（见 `ec-94-display-mode-sop.md`）；候选 4（真站套件 `phase3s` / `phase3q`）家规禁用 ⇒ 未选未自启；候选 5（L1 全量）等触发；候选 6（副作用固化成探针）属代码轮。
- 本轮**未做任何写入用户显示设置的操作**（全程只读枚举 + 读注册表）。

## 一、背景与目标

- E93（序 314）用「改显示模式」把窗口推到家族内非参考几何 2522×1518，实测 `adapted 23` / `fallback 0`，补齐了 E90 未覆盖的那一格；但**副作用未能还原**（`ChangeDisplaySettings` 全变体 rc=-1、`SetDisplayConfig` 第二版 0xC0000005 崩溃、UIA 打不进设置窗口、`computer_*` 在独立桌面看不到用户会话），E93 交接卡把该事实与兜底路径写进了台账，并留了两个候选给下一棒：**① 零代码只读复核轮**（把还原失败路径沉淀成书面处置 SOP + 家族区间补测方案预研）、**③ 家族内另一格非参考几何端到端**（如 2520×1577，需再改一次显示模式）。
- 本轮目标：① 跑探针确认 L1 判定（预期条件② 3/5，仍不触发）；② **只读**复核当前显示模式与驱动持久化值的真实状态，确认 E93 的兜底推断是否仍然成立；③ 把 E93 的还原失败矩阵沉淀成**可执行的书面 SOP**；④ 对「家族内另一格」做**可达性预研** —— 判定 2520×1577 到底能不能按 E93 的方法拿到，并给出更安全的替代路径。
- 本轮性质决定：零代码改动 ⇒ 无需 build、无受影响族 ⇒ 不跑 GUI 回归套件、不跑 L1 全量。

## 二、开工第一步

- **L1 探针**：`node tools/l1-stage-count.cjs --stage=E94 --stage-ordinal=315 --json=C:/Temp/ecclaw-verify/e94/l1-stage-count-e94.json` ⇒ **EXIT 0**（JSON **3,255 B** · sha16 `D3C268D48E78167E` · generated_at `2026-12-29T02:36:25.207Z`）：
  - `last_l1_run`：**E91**（序 312 · date 2026-12-28 · 122 套 · pass 3969 / fail 0 / skip 5）
  - `stages`：`closed_total` **312** · `max_ordinal` **314**
  - `count`：`closed_since_last_l1` **2**（E92 序 313 · task.md 行 6482；E93 序 314 · 行 6494）+ `in_flight` **1**（E94 序 315）= `effective` **3 / 5**（阈值 5）
  - 条件①（`electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts`）**未触发**（`changed:[]` · `triggered:false` · `git_status:"ok"`）
  - 条件②（累计阶段数达阈值）**未触发**（`count:3` · `closed_count:2` · `in_flight_count:1` · `triggered:false`）
  - 判定 **`NOT_TRIGGERED`** ⇒ 按 L0 受影响族即可；本轮零代码改动 ⇒ 无受影响族 ⇒ **不跑 GUI 回归套件、不跑 L1 全量**
  - `ledger_audit`：`total` **312** 条 · `duplicateOrdinals` **2** 组（序 93：行 **2254**「第九十三阶段第二轮（2026-11-20）：画布平移/框选双模式（H / V）✅」/ 行 **2273**「第九十三阶段第一轮（2026-11-20）：画布控件条（自绘缩放 + fit-to-selection + 视图三态）✅」· 序 3：行 **3379**「第三阶段必做 2（2026-11-01 深夜）已完成」/ 行 **3460**「第三阶段必做 1（2026-11-01 夜）已完成 —— 能力目录喂给 Agent（路线 A）」）· `descents` **47** 处（`descentMaxOrdinal` 99）· `roundHeadings` **10** 条（`roundMaxOrdinal` 228）· `duplicateMaxOrdinal` 93 · `noiseMaxOrdinal` **228**
  - `ledger_noise`：`baselineOrdinal` **312** · `noiseMaxOrdinal` 228 · `confined:true` · `verdict:"confined"` ⇒ 噪声最大序 228 < 上次 L1 基线序 312，不影响计数
  - `gaps` 4 段：E31→E77 **45**（ord 252→298）· E77→E81 **3**（298→302）· E81→E86 **4**（302→307）· E86→E91 **4**（307→312）
  - **与 E93 交接卡预测一致**：E93 §七 写「预计 E94（序 315）探针条件② 为 3 / 5」⇒ 实测 3/5，预测兑现。

## 三、显示模式现状复核（只读）

| 复核项 | 实测值 | 来源 |
| --- | --- | --- |
| 当前主显示分辨率 / 刷新率 | **2560 × 1600 @ 60** | `Get-CimInstance Win32_VideoController`（NVIDIA GeForce RTX 3090） |
| `EnumDisplaySettings` 当前模式 | `dmPelsWidth=2560` · `dmPelsHeight=1600` · `dmDisplayFrequency=60` · `dmBitsPerPel=32` · `dmFields=0x207C00A0` | 本轮只读枚举脚本 |
| 驱动持久化推荐模式 `NV_R&T` | 含 `R&T0000=2560,1440,*,144,*,BNQ7F45,OEM,54082,2592,4,16,1449,1,1,++`，**不含 2560×1600** | `HKLM\SYSTEM\CurrentControlSet\Control\Video\{5E327794-…}\0000` |
| 其它显示器 | Todesk / GameViewer 虚拟显示适配器（无分辨率），`\\.\DISPLAY2`–`\\.\DISPLAY8` 无 2560 宽模式 | 本轮只读枚举脚本 |

- **结论 1（§四 遗留状态）**：E93 的「显示模式未还原」**至今仍未闭环** —— 用户主显示当前仍是 **2560×1600@60**（原始 **2560×1440@59**）。本轮**只读复核、未做任何切换尝试**。
- **结论 2（兜底推断仍成立）**：驱动持久化推荐模式**依然**是 2560×1440、`NV_R&T` **依然不含** 2560×1600 ⇒ 「重启 / 重新登录后自动回落」的兜底路径**未被破坏**，前提不变。
- **结论 3（本轮不重复踩坑）**：E93 的失败矩阵（详见 `ec-94-display-mode-sop.md` §四）**已完整书面化** ⇒ 本轮与后续轮次**不再重试** `SetDisplayConfig`（E93 第二版 0xC0000005 崩溃，有实际崩溃风险）。

## 四、几何家族可达性推演（本轮核心成文）

### 4.1 判据与常量（全部抄自仓内源码，零改动）

- 家族常量：`tools/e36-visual-audit.cjs` 行 **167–168** —— 参考几何 `KNOWN_NOISE_REGIONS_GEOMETRY = { width: 2522, height: 1357 }`；家族 `KNOWN_NOISE_REGIONS_FAMILY = { minWidth: 2520, maxWidth: 2522, minHeight: 1355, maxHeight: 1577 }`；家族判定函数 `isKnownNoiseFamilyGeometry`（行 556–558）。
- PNG 尺寸口径：`tools/e36-visual-audit.cjs` 行 **2190–2211** —— `PNG 像素 = ceil(视口 CSS × DPR)`（有 visualViewport 时按 `round(vv × DPR)`，否则 `ceil(inner × DPR)`）；窗口被工作区夹住时 `heightClamped:true`。
- DPR 口径：显示缩放 **175% 保持不动** ⇒ DPR 恒 **1.75**（E93 实测，E88 的 DPR=1 属家族外另一分支）。

### 4.2 驱动枚举实测（本轮只读）

- 枚举脚本：`C:\Temp\ecclaw-verify\e94\enum-display-e94.ps1`（5,982 B · `FD13A600288C7F56`）⇒ **EXIT 0**；产物 `display-enum-e94.txt`（**5,455 B** / 200 行 · `B73D5BD459DFC278`）。
- 主显示器枚举到 **132 个模式**、**30 组**不同 `(宽,高)`；其中 **2560 宽的模式只有两个高度**：
  - `2560×1440` @ 59 / 60（idx **109 / 110**）
  - `2560×1600` @ 29 / 30 / 50 / 59 / 60（idx **111–125**，共 15 条）
  - 其余高度全部 ≤ 2048 宽或 3840×2160 宽。
- **交叉校验**：本轮枚举的 idx 映射与 E93 独立枚举产物 `C:\Temp\ecclaw-verify\e93\display-devices.txt` **逐项一致**（109 = 2560×1440@59 · 110 = @60 · 111–113 = 2560×1600@60 · 114–116 = @59 · 117–119 = @30 · 120–122 = @29 · 123–125 = @50）；当前模式又与 CIM 独立一致 ⇒ 三方互证，枚举结果可信。

### 4.3 推导：家族内未测格在枚举模式下**不可达**

1. 家族要求 **PNG 宽 ∈ [2520, 2522]** ⇒ 物理宽 ∈ [2558, 2560]（PNG 宽 = 物理宽 − 38，单一实测锚点：2560 → 2522）⇒ **只有 2560 宽的模式可能入选**（2558 / 2559 未被枚举）。
2. 2560 宽下**只有 1440 与 1600 两个物理高度**。
3. 高度映射（两个实测锚点线性插值，斜率 1.00625）：`pngH ≈ 1357 + 1.00625 × (physH − 1440)`
   - physH **1440** ⇒ PNG 高 **1357** ⇒ PNG **2522×1357** = **参考几何**（E90 已覆盖：`adapted 0` / `fallback 0`）
   - physH **1600** ⇒ PNG 高 **1518** ⇒ PNG **2522×1518** = **家族内非参考几何**（E93 已覆盖：`adapted 23` / `fallback 0`）
4. ⇒ **枚举模式集合 ∩ 家族 = {2522×1357, 2522×1518}**，两者**均已被覆盖** ⇒ **没有任何「切显示模式」的做法能落到家族内尚未测的格子**。

### 4.4 反解：未测格需要什么物理高度

| 目标 PNG 高 | 需要物理高（反解） | 枚举集合里有吗 |
| --- | --- | --- |
| 1355（家族下沿） | ≈ **1438** | ❌ 无 |
| 1577（家族上沿） | ≈ **1658.6** | ❌ 无 |

- ⇒ 家族未测格**必须靠「自定义分辨率」（NVIDIA 控制面板）**才能拿到，而自定义分辨率属**用户级驱动操作**，`ChangeDisplaySettings` 无法创建（与 E93 对未枚举模式 rc=-1 的现象一致）。
- ⇒ **E93 交接卡 §五 候选 3「家族内另一格非参考几何端到端（如 2520×1577）」按原法（改显示模式）不可达**，本轮据此把它降级，并把可行替代路径列为 E95 首选（见 4.5）。

### 4.5 替代路径（**推断 · 待代码轮验证**）：改**窗口**而不是改**显示模式**

- 事实（仓内源码）：`electron/main/index.ts` 行 **358–363** 主窗口创建参数 `width: 1440` · `height: 900` · `minWidth: 1080` · `minHeight: 680` · 行 **310** `setTitleBarOverlay({ height: 35 })` + 行 **376** `titleBarStyle:'hidden'`；行 **1191–1195** 有 `browser:cmd:window-toggle-maximize` ⇒ `win.isMaximized() ? win.unmaximize() : win.maximize()`。
- 事实（E90 / E93 审计实测）：审计时实例视口 **1441×867** = 工作区（1463×867）减边框 ⇒ 窗口**处于最大化**、`heightClamped:true` ⇒ PNG 高度被工作区高度锁死。
- 推断：取消最大化 ⇒ 窗口回落到创建尺寸 **1440×900 CSS** ⇒ 视口 ≈ 1440×(900−35) = **1440×865** ⇒ PNG = ceil(1440×1.75) × ceil(865×1.75) = **2520×1514** ⇒ 宽落在家族**下沿 2520**、高 1514 ∉ {1357, 1518} ⇒ **一个从未测过的家族内新格**，且**零显示模式改动**。窗口高度若可显式指定，还能精确对到 1355–1577 区间内任一格。
- **未验证**：CDP `Browser.setWindowBounds` 或应用自身 IPC 能否在审计沙箱里驱动该窗口；审计工具当前**明确不改窗口**（`tools/e36-visual-audit.cjs` 行 2886：「本工具不改窗口、不写 problems、不改 ok」）⇒ 该路径属**工具代码轮**（E95 候选 1），本轮只做桌面推演、不动手。

### 4.6 已有几何覆盖矩阵（本轮成文的全景）

| 几何 | 分类 | 覆盖轮次 | 掩膜结果 |
| --- | --- | --- | --- |
| 2522×1357 | 家族内 · **参考** | E90 | `adapted 0` / `fallback 0` · 交互态 bar 3 · 未适配提示行 0 |
| 2522×1518 | 家族内 · 非参考 | **E93** | `adapted 23` / `fallback 0` / `escaped 0` · 状态条 y1330–1349 → y1491–1510 |
| 1440×900 | 家族外（DPR=1） | E88 | `fallback 12`（主）/ `3`（交互）· 出现「未适配」提示行 |
| 2520×1514 | 家族内 · 非参考（**未覆盖 · 可达**） | — | **E95 候选**（窗口路径，非显示模式路径） |
| 家族其余格（高 1355–1577 去掉 1357 / 1518） | 家族内 · 非参考（未覆盖） | — | 按 4.4 需自定义分辨率 ⇒ 需用户级操作 |

## 五、改动

- **零代码改动**：`tools/**` / `src/**` / `electron/**` / `resources/**` 全部未动 ⇒ 无需 `electron-vite build`；**未改显示模式**（只读）· **未改显示缩放**（175% 保持）· 未改产品逻辑 · 未改工具逻辑。
- 入库改动仅 6 份文档台账：新增 `docs/ecommerce-integration/ec-94-report.md`（本件）· 新增 `docs/ecommerce-integration/ec-94-display-mode-sop.md`（处置 SOP）· 追加 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §五十五 · 追加 `docs/relay/c46-gate-baseline.md` §一百一十六 · `README.md` §5.307 + 索引行改截至 §5.307 · `task.md` 第三百一十五阶段。
- `docs/relay/l1-full-runs.json` **未变**（本轮未跑 L1，无跑批器自动登记）。
- 否决备选：① 真站套件 `phase3s` / `phase3q`（家规禁用，需单独授权）；② 本轮直接做候选 3 的显示模式改动（预研已证明按原法不可达，且 E93 的副作用尚未还原 ⇒ 不叠加第二次显示模式改动）；③ 直接改 `AGENTS.md` 加家规条（属家规修订，应由用户拍板，本轮只把 SOP 落进 `docs/` 并在各台账互相指向）。

## 六、验证

- **e36 自测**（本轮实跑）：`node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=985 FAIL=0**（EXIT 0 · 日志 `C:/Temp/ecclaw-verify/e94/e36-selftest.txt` 19 B · sha16 `59C650A6187F5F85`）。
- **L1 探针**（本轮实跑）：EXIT 0（JSON 3,255 B · `D3C268D48E78167E`），判定 `NOT_TRIGGERED`（条件② **3 / 5**）。
- **只读枚举脚本**（本轮实跑）：EXIT 0 ⇒ 132 个模式 / 30 组 `(w,h)`；2560 宽集合 = {1440@59/60, 1600@29/30/50/59/60}；当前模式 2560×1600@60。
- **axe-census**（家规「选题前必跑」）：`node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-94.json` ⇒ EXIT 0（JSON **14,396 B** · sha16 `CDD345EF4DDA2455`）；本轮为文档轮，不改结构，故不据此作任何「同值」断言。
- **交叉校验**：本轮枚举 idx 映射 ↔ E93 独立枚举产物 ↔ CIM 当前模式，三方一致。
- 本轮未跑 GUI 套件 / 未跑 L1 全量（判定 NOT_TRIGGERED 且无受影响族）/ 未跑端到端审计（本轮只读，无需端到端）。

## 七、门禁与基线

- 铁律 23：本轮**零代码改动、零断言变更、零常量变更** ⇒ 全部基线逐项恒等：e36 **985 / 0**（本轮实跑）· e35 102 / 0 · out **99 / 0**（E93 端到端内嵌实跑值，本轮未跑端到端）· gui **245 / 0**（同上）· ecommerce **1574 / 0 / WARN 3**（同上）· L1 探针 110 / 0 · 登记工具 56 / 0 · 差分器 198 / 0。
- `docs/relay/l1-full-runs.json` 未变（仍 **5 条**，尾条 **E91** · 序 312 · 122 套 3969/0/5）⇒ 下次 L1 基线不变 = E91；条件② 计数推演：E94 = **3 / 5**（实测）· E95 = 4 / 5 · **E96（序 316）预计 5 / 5 触发 L1 全量**（推演，未实测）。
- c46 §一百一十六 登记本轮验证与可达性结论。

## 八、边界与诚实清单

- **显示模式仍未还原**：当前主显示 **2560×1600@60**（原始 **2560×1440@59**），来自 E93 用户显式授权的测试。本轮只读复核，**未做任何切换尝试**；兜底路径见 `ec-94-display-mode-sop.md` §四（① 重启 / 重新登录自动回落 · ② 用户手动在「设置 → 系统 → 显示 → 显示分辨率」选 2560×1440 · ③ 接受现状）。
- **「重启自动回落」仍属推断**：依据是 `NV_R&T` 不含 2560×1600（E94 只读复核再次确认该事实成立），但**未实际重启验证**。
- **枚举结构体的已知伪影**：本轮脚本读回的 `dmDeviceName` 为 `CDD`（DEVMODE 字符串字段偏移伪影），**不参与任何判定**；判定只用 `dmPelsWidth` / `dmPelsHeight` / `dmDisplayFrequency` / `dmBitsPerPel`，并已与 E93 独立枚举 + CIM 双重交叉一致。
- **pngH 线性模型只有 2 个锚点**（1440→1357、1600→1518），插值处有 ±1 px 不确定度；PNG 宽 − 38 偏移只有 1 个锚点。对 4.4 的反解（≈1658.6 / ≈1438）结论方向稳健（与枚举集合相差 19 px / 2 px 以上），但**不是精确值**。
- **「取消最大化 ⇒ PNG 2520×1514」是推断，未实测**：基于 `electron/main/index.ts` 的窗口创建参数与最大化 IPC；能否在审计沙箱里驱动窗口、还原后视口是否恰为 1440×865，**均未验证** ⇒ 落 E95 代码轮验证，本轮不动手。
- 未跑 L0 受影响族（零代码改动 ⇒ 无受影响族）；未跑 L1 全量（未触发）；未跑真站套件（家规禁用）；未出包；未起接力链（`docs/relay.json` 不存在 ⇒ 无链在跑）；运行期产物全部落 `C:\Temp\ecclaw-verify\e94`；未改历史台账条目（只追加）；未改 `AGENTS.md`；未改产品 / 工具代码；未改显示模式与显示缩放。
- 与参考目录的两组对比沿用 E93 结论（几何不一致 ⇒ `downgraded:true` ⇒ 不作内容回归判定），本轮未重跑端到端。

## 九、证据路径

- 探针 JSON：`C:/Temp/ecclaw-verify/e94/l1-stage-count-e94.json`（**3,255 B** / 138 行 · sha16 `D3C268D48E78167E`）
- e36 自测日志：`C:/Temp/ecclaw-verify/e94/e36-selftest.txt`（19 B · `59C650A6187F5F85`）
- 只读枚举脚本：`C:/Temp/ecclaw-verify/e94/enum-display-e94.ps1`（5,982 B / 113 行 · `FD13A600288C7F56`）
- 枚举 + 可达性产物：`C:/Temp/ecclaw-verify/e94/display-enum-e94.txt`（**5,455 B** / 200 行 · `B73D5BD459DFC278`）
- axe-census：`C:/Temp/ecclaw-verify/axe-census-94.json`（14,396 B · `CDD345EF4DDA2455`）
- E93 侧交叉校验源：`C:/Temp/ecclaw-verify/e93/display-devices.txt`（2,628 B）· `C:/Temp/ecclaw-verify/e93/display-mode-e93.txt`（767 B）· `C:/Temp/ecclaw-verify/e93/display-restore-log.txt` · `display-restore-log2.txt` · `display-restore-log3.txt` · `restore-display2-log.txt`
- 源码常量出处：`tools/e36-visual-audit.cjs` 行 167–168（家族常量）· 行 2190–2211（PNG 尺寸口径）· 行 556–558（家族判定）· 行 2886（不改窗口）；`electron/main/index.ts` 行 310 · 358–363 · 376 · 1191–1195
- 台账：本报告 · `docs/ecommerce-integration/ec-94-display-mode-sop.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §五十五 · `docs/relay/c46-gate-baseline.md` §一百一十六 · `README.md` §5.307 · `task.md` 第三百一十五阶段 · 交接卡 `handoff-ecclaw-ecommerce-e94-2026-12-29.md`（仓库根，gitignored）

## 十、入库回执（2026-12-29）


- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `e242bee246497e7e08c92f67d91732011fad5865`（3 文件：`docs/ecommerce-integration/ec-94-report.md` + `docs/ecommerce-integration/ec-94-display-mode-sop.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `040b02e64ac99b65c127d397426d7eef6fe4676f`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（6 文件：上述 6 文件）
  - `docs/relay/l1-full-runs.json` 本轮未变（未跑 L1 全量，条件② 3/5 未触发）；`handoff-ecclaw-ecommerce-e94-2026-12-29.md` 按家规**不入库**（gitignored）。

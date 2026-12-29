# E95 · 渲染视口覆盖：几何家族内新格（PNG 2520×1558）的零显示模式改动路径

> 日期：2026-12-29 · 批次：E95 顺延批次 · 性质：**工具代码轮**（零产品代码改动 `src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · `docs/relay/l1-full-runs.json` 未变）
> 登记：`docs/relay/c46-gate-baseline.md` §一百一十七 · usage `ec-36-visual-audit-usage.md` §五十六 · README §5.308 · task 第三百一十六阶段

---

## §零 一句话结论

E93 留下的「几何家族（PNG 宽 2520–2522 × 高 1355–1577）内未测格按显示模式**不可达**」这条死路，本轮用**探针实测证伪**后另开了一条路：**不改显示模式、不改 OS 窗口外框**，只覆盖页面的**渲染视口**（CDP `Emulation.setDeviceMetricsOverride`），实测把本仓 Electron 45.2.1 的截图从 **2522×1518** 推到家族内新格 **2520×1558**（宽落在家族下沿、高 ∉ {1357, 1518}），且 `Emulation.clearDeviceMetricsOverride` 可**完全复原**。

---

## §一 背景与选题

**上一轮（E94）留下的三件事**：

1. E93 为了够「家族内非参考几何」把主显示从 2560×1440@59 切到 **2560×1600@60**，副作用**至今未还原**（E93 的失败矩阵见 `docs/ecommerce-integration/ec-94-display-mode-sop.md` §四）。
2. E94 只读枚举 **132** 个显示模式 ⇒ 2560 宽**只有 1440 与 1600 两个高度** ⇒ 家族内可得 PNG 只有 **2522×1357**（E90 已覆盖）与 **2522×1518**（E93 已覆盖）⇒ **按显示模式这条路，家族内没有未测格可达**。
3. E94 给出替代路径推演：「取消最大化 / 指定窗口高度 ⇒ PNG ≈ 2520×1514，**零显示模式改动**」，并判定属**工具代码轮**，落 E95。

**本轮选题**：E94 交接卡 §五 **候选 1【推荐】—— 窗口路径覆盖家族新格（工具代码轮）**。
用户指令为「如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 未发问卷，直接按推荐候选推进。

**关键前提修正**：E94 的推演是「改窗口高度」（需要产品代码或 IPC 改窗口）。本轮开工前先探针，结果是**改窗口外框这条路在本仓根本走不通**（§二、§三）⇒ 路径从「改窗口外框」降级为「**覆盖渲染视口**」，反而更干净：**零产品代码、零窗口外框、零显示模式**。

---

## §二 探针铁证

### 探针 #1 · 页面级 CDP 会话能不能改窗口外框

脚本：`C:/Temp/ecclaw-verify/e95/probe-window-bounds.cjs` · EXIT 0 · 产物 `probe-window-bounds.txt`（**882 B** / 11 行 / sha16 `462947A684A3162D`）

- 基线几何：`inner 1441×867` / `outer 1454×874` / `dpr 1.75` / `screen 1463×915` / `workArea 1463×867` / `visualViewport 1441.1428×867.4286`
- **`Browser.getWindowForTarget` ⇒ `-32601 'Browser.getWindowForTarget' wasn't found`** ⇒ 页面级 CDP 会话**根本没有 `Browser` 域**。

### 探针 #2 · 浏览器级会话能不能改窗口外框 + 渲染视口覆盖能不能落地

脚本：`C:/Temp/ecclaw-verify/e95/probe-window-bounds-2.cjs` · EXIT 0 · 产物 `probe-window-bounds-2.txt`（**1,635 B** / 16 行 / sha16 `77A8EEDD8C523FE0`）

- `/json/version` ⇒ Browser **Chrome/156.0.8078.75** · **Electron/45.2.1** · ws `ws://127.0.0.1:9466/devtools/browser/<uuid>`
- 浏览器级会话 `Browser.getWindowForTarget` ⇒ **同样 `-32601`** ⇒ **本仓 Electron 45.2.1 / Chrome 156 两个层级都没实现该方法**。
- `Emulation.setDeviceMetricsOverride({width:1440,height:890,deviceScaleFactor:1.75,mobile:false})` ⇒ **成功**
  - ⇒ `inner 1440×890` · **`outer 1454×874`（未变）** · `dpr 1.75` · `screen 1463×915`
  - ⇒ **实测截图 PNG 像素 = 2520×1558**（`probe2-emulation-shot.png` · **70,368 B** · sha16 `3E4A2ECEAA61550A`）
- `Emulation.clearDeviceMetricsOverride` ⇒ 复原 `inner 1441×867` · PNG 回到 **2522×1518** ⇒ **可逆**

**结论（已验证）**：真改 OS 窗口外框这条路**走不通**（两层级均无 `Browser.getWindowForTarget`）；覆盖渲染视口**可行且可逆**，且**不动窗口外框**。

---

## §三 为什么最终不选「改窗口外框 / 取消最大化」

| 方案 | 判定 | 依据 |
| --- | --- | --- |
| 改显示模式（E93 原法） | **已否** | 枚举 132 模式后家族内无未测格可达（E94 §四）；且副作用不可逆 |
| 取消最大化 / 指定窗口高度（E94 推演） | **本轮未选** | 要改产品代码或走 IPC 改窗口 ⇒ 破「零产品代码改动」；而覆盖渲染视口**已达同一目标且更可逆** |
| 覆盖渲染视口（E95 采用） | **采用** | 页面级 CDP 即可；只改渲染尺寸；`clear` 可完全复原；**OS 窗口外框零改动** |

---

## §四 方案设计

**核心口径**

1. PNG 像素 = `ceil(视口 CSS × DPR)`（与 e36 的 E44 几何探针同一口径）。目标 PNG `T` 在给定 DPR 下**可达** ⟺ 存在整数视口 `v` 满足 `(T−1)/d < v ≤ T/d` ⇒ `v ∈ {⌊(T−1)/d⌋+1 … ⌊T/d⌋}`；区间为空 ⇒ **如实报不可达，不硬凑**。
2. 落地与否**以真实截图的 PNG IHDR 宽高为准**（不靠公式自证）。
3. `dontSetVisibleSize` **先 true 后 false 各试一遍**（true 不动可见尺寸、false 让 Chromium 同步可见尺寸）⇒ 哪一档出图符合目标就用哪一档。
4. 视口夹在 **320×240 ~ 6000×4000**（防呆）。

**目标格选取**：PNG **2520×1558** —— 宽 2520 落在家族**下沿**（2520–2522），高 1558 ∈ [1355, 1577] 且 ∉ {1357（E90）, 1518（E93）} ⇒ 家族内**新格**；DPR 1.75 下宽高**均可达**（宽候选 1440、高候选 890，各唯一一个整数解）。

---

## §五 改了什么（代码）

| 文件 | 动作 | 盘上回读 |
| --- | --- | --- |
| `tools/lib/cdp-viewport-override.cjs` | **新增** · 独立库（9 个导出：`parseTargetPng` / `planViewports` / `combineCandidates` / `pngSize` / `measureViewport` / `applyViewportOverride` / `clearViewportOverride` / `MIN_VIEWPORT` / `MAX_VIEWPORT`） | 10,145 B / 288 行 / sha16 `A0E566FAE17719F1` |
| `tools/e35-data-pageshots.cjs` | **改** · 逐页取证：在 `ready` + `sleep(2000)` 之后、几何探针之前加可选覆盖块；末张后 `clear` | 17,654 B / 456 行 / sha16 `1DC98744A7555510` |
| `tools/e37-interaction-shots.cjs` | **改** · 交互态取证：同构接入（注入点在 `ready` + `sleep(2000)` 之后、几何探针之前；`clear` 在 after 探针之后） | 30,610 B / 752 行 / sha16 `295E515963F3B99D` |
| `tools/e36-visual-audit.cjs` | **改** · 审计编排器：新增 `--target-png <WxH>`；三层取证（干净 / 有数据 / 交互态×2）各转交 `viewportOverride`；报告登记 `targetPng` / `viewportOverride` | 200,755 B / 3,631 行 / sha16 `A78CF76FF9E7A881` |
| `tools/cdp-viewport-override-selftest.cjs` | **新增** · 离线自检（**63 / 0**）：T1 解析 · T2 可达区间 · T3 候选组合 · T4 PNG IHDR · T5 视口夹取 · T6 假 CDP 命中 / fail-closed · T7 清除四路径 · T8 三处接线契约 | 10,990 B / 254 行 / sha16 `903C6E4BA8EB2877` |
| `tools/e36-visual-audit-selftest.cjs` | **改** · **只同步 E35 锁值**（E95 改了 `e35-data-pageshots.cjs` ⇒ 锁值失配 ⇒ 按 E44/E45 既有先例同步，**断言条数不变**）：`AF3DAB3C9D4D140A…` ⇒ `1DC98744A7555510…` | 253,166 B / 2,878 行 / sha16 `4B0821BD7DF8B922` |

**口径与不变式**

- **不给 `--target-png` ⇒ 行为与从前逐字不变**（覆盖块整体由 `o.viewportOverride && o.viewportOverride.targetPng` 把守）。
- **fail-closed**：覆盖未命中目标 PNG ⇒ 该轮 `report.error` 非空（`'视口覆盖未命中目标 PNG：…'`）⇒ e36 `problems` 非空、`ok:false` ⇒ **不产出「假覆盖」结论**。
- 新能力全部落在**独立库** ⇒ e36 的**导出数恒 63**、e36 自测断言数恒 **985**、GUI 套件数恒 **122**、`tools/**` 的 PS 捕获点普查基线恒 **8 处**（新文件加 0 处）、**不向 `tools/suites/` 加文件**。
- 零产品代码改动 ⇒ **无需 build**。


---

## §六 端到端实测（2026-12-29）

`node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e95-audit --target-png 2520x1558` ⇒ **EXIT 0**（`2026-12-29T03:23:50.599Z` → `2026-12-29T03:29:47.126Z` · 约 5 分 57 秒）

| 项 | 实测值（盘上回读） |
| --- | --- |
| 审计结论 | `ok=true` · `problems=[]` · `error=""` |
| 内嵌门禁三项 | `out 99/0` · `gui 245/0` · `ecom 1574/0` —— `baselineMatch` **全 true** |
| 截图 | **51 张**（干净 14 · 有数据 14 · 交互干净 8 · 交互有数据 15），**全部 2520×1558**（逐张读 PNG IHDR 复核） |
| 视口覆盖 | 四个取证状态**全部** `ok=true` / `exact=true`：视口 1440×890 · DPR 1.75 · 实测 PNG 2520×1558 · `attempts=1` · `dontSetVisibleSize=true` |
| 窗口外框 | `outer 1454×874` —— 8 次探针（4 组 × before/after）**全部未变** ⇒ **零窗口外框副作用** |
| 几何自检 | `pngMatch=true` · `widthClamped=false` · `heightClamped=false` · `consistent=true` · `probeCount=8` · `groupCount=4` · `changedGroups=[]` · `switches=[]` |
| 掩膜适配 | adapted **20**（已知噪声区 5 + 状态条 15）· fallback **0** · escaped **0** |
| 已知噪声 / 状态条命中 | `knownNoiseHits=2` · `statusBarMaskHits=2`（只提示、不判失败、不改 ok） |
| 几何降级提示 | `geometryMismatches=4` —— 四个**参考目录**对照（参考图在旧几何 2522×1518）⇒ `downgraded=true` ⇒ 掩膜不参与 ⇒ 这是 adapted **20** 而非 E93 的 **23** 的原因 |

**口径提醒**：覆盖期间 `screen.availHeight` 由真实工作区 867 变成 **915**（`avail*` 无法通过 `Emulation.setDeviceMetricsOverride` 指定）⇒ 本轮报告里的**「工作区」一列不等于真实桌面工作区**；「PNG 尺寸由视口与 DPR 派生」这条成因判定依然成立（`widthClamped=false` / `heightClamped=false`）。

---

## §七 验证与门禁基线（铁律 23）

| 项 | 结果 |
| --- | --- |
| 新增自测 `node tools/cdp-viewport-override-selftest.cjs` | **63 / 0**（EXIT 0）· 本轮**新增登记**的基线 |
| `node tools/e36-visual-audit-selftest.cjs` | **985 / 0**（EXIT 0）—— 断言数**恒等** |
| `node tools/e35-data-selftest.cjs` | **102 / 0**（EXIT 0）—— 恒等 |
| `node tools/ps-decode-selftest.cjs` | **35 / 0**（EXIT 0）—— 恒等（`tools/**` 的 PS 捕获点普查基线 **8 处**，新文件加 0 处） |
| 端到端内嵌门禁 | out **99 / 0** · gui **245 / 0** · ecom **1574 / 0 / WARN 3** —— 全 `baselineMatch=true` |
| L1 探针 | EXIT 0 · **NOT_TRIGGERED** · 条件② **4 / 5** ⇒ 未触发 L1 全量 |
| axe-census | EXIT 0（JSON 14,396 B · `CDD345EF4DDA2455`） |
| GUI 套件数 | **122** 恒等（未向 `tools/suites/` 加文件）· 宿主 MCP 工具数恒 **27** · e36 导出数恒 **63** |
| `docs/relay/l1-full-runs.json` | 未变（本轮未跑 L1 全量） |

**E35 锁值同步（铁律 23 的既有先例）**：E95 改了 `tools/e35-data-pageshots.cjs` ⇒ e36 自测里的 E35 三文件 sha256 锁值失配 ⇒ 按 E41 / E44 / E45 的既有先例**同步更新锁值**（`AF3DAB3C9D4D140A…` ⇒ `1DC98744A7555510…`），**断言条数不变 ⇒ 985/0 恒等**。

---

## §八 诚实清单

### 已验证（本轮实跑，有盘上产物）

1. `Browser.getWindowForTarget` 在本仓 **Electron 45.2.1 / Chrome 156** 的**页面级与浏览器级会话均未实现**（`-32601`）⇒ 不改产品代码就无法真改 OS 窗口外框。
2. `Emulation.setDeviceMetricsOverride` 可把视口覆盖到 **1440×890**（DPR 1.75），实测截图 **PNG 2520×1558**；`clear` 后复原 **2522×1518** ⇒ **可逆**。
3. 覆盖期间 `outerWidth/outerHeight` **保持 1454×874 不变** ⇒ **零窗口外框副作用**。
4. 新增自测 **63 / 0**、e36 自测 **985 / 0**、e35 自测 **102 / 0**、ps-decode 自测 **35 / 0** —— 全部 **EXIT 0**，既有基线**逐项恒等**。

### 推断（已标注，未实测）

1. 「覆盖期间 `screen.availHeight` 由 867 变 915」⇒ 覆盖档下报告里的**「工作区」一列不等于真实桌面工作区**（`avail*` 无法通过该接口指定）。该副作用来自探针 #2 的读数。
2. 「E96（序 317）预计触发 L1 全量」（条件② E95 = 4/5 ⇒ E96 = 5/5）—— **推演，未实测**。

### 未验证 / 本轮明确没做

- **未改显示模式**（仍是 2560×1600@60 / 原始 2560×1440@59）—— E93 副作用**仍未还原**；E93 已试尽的失败路径**不再重试**；兜底仍为「重启 / 重新登录自动回落」或用户手动「设置 → 系统 → 显示 → 显示分辨率」选 2560×1440。
- 未跑真站套件 `phase3s` / `phase3q`（家规禁用）；未跑 L1 全量（条件② 4/5 未触发）；未跑 GUI 套件全量；未出包；未起接力链（`docs/relay.json` 不存在）。
- **「覆盖任意家族内格」只在本机本 DPR 下验证过 2520×1558 一格**；其余格的可达性由 `planViewports` 纯函数给出候选，**未逐格实测**。
- 未改 `AGENTS.md`（家规未改）；未改历史台账条目（只追加）。

---

## §九 入库回执

- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) `05b02e12ae489c61613fadc89ed601828dab58d3`（6 文件：`tools/lib/cdp-viewport-override.cjs` + `tools/cdp-viewport-override-selftest.cjs` + `tools/e35-data-pageshots.cjs` + `tools/e36-visual-audit.cjs` + `tools/e37-interaction-shots.cjs` + `tools/e36-visual-audit-selftest.cjs`）
  - docs(verify) `914e06abcffcb476bcb0cccc3229b1edf37d8f20`（2 文件：`docs/ecommerce-integration/ec-95-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `b173a293b6e3207b00085aba904089d7fafd7490`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `docs/relay/l1-full-runs.json` 本轮未变（未跑 L1 全量，条件② 4/5 未触发）；`handoff-ecclaw-ecommerce-e95-2026-12-29.md` 按家规**不入库**（gitignored）。

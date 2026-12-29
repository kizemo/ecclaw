# ecclaw 电商工具箱 E102 报告：把「可达格清单」接到 e36 的覆盖路线上（目标 PNG 可达性预判 + 最近可达替代）

> 日期：2026-12-29 · 批次：E102 顺延批次 · 阶段序：323 · 性质：**工具代码轮**（新增 `tools/lib/target-reachability.cjs` + `tools/target-reachability-selftest.cjs`；改 `tools/e36-visual-audit.cjs`；`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63**）· 报告：`ec-102-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十四 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §六十三

---

## 一、背景与选题

E100 把「几何家族」还原成**可达格集合**（DPR 1.75 下 256 格），E101 把那份清单收成常驻只读子命令 `tools/reachable-grid.cjs`（一条命令复算清单 + 判定任意尺寸可达否）。

但 E101 与 e36 的覆盖路线**仍是两条平行线**：

- 跑 e36 之前，人得自己先手算「这个尺寸在当前 DPR 下可达吗、对应哪个视口」；
- 算错的代价是**等整套取证跑完**（十几分钟、51 张截图）才由覆盖步 fail-closed 报「覆盖未命中目标 PNG」；
- E101 只**枚举可达家族**，不回答「打不出来时我该改用哪个尺寸」。

E101 交接卡 §七 **候选 1【推荐】把「可达格清单」接到 e36 的覆盖路线上** —— 让 `tools/e36-visual-audit.cjs` 直接回答「这个尺寸在当前 DPR 下可达吗、对应哪个视口」，把 E101 的判定能力并入既有工具（仍不改产品代码）。

用户指令明确「需选方向时不反问，自动采用推荐方案」⇒ **未发问卷**，直接按推荐候选推进。

本轮选题性质：**工具代码轮**（改 `tools/**`，`src/**` / `electron/**` / `resources/**` 全未动）。

---

## 二、开工判定

探针 `node tools/l1-stage-count.cjs --stage=E102 --stage-ordinal=323 --json=C:/Temp/ecclaw-verify/e102/l1-stage-count-e102.json` ⇒ **EXIT 0**（JSON **3,368 B** / 142 行 / sha16 `5FD22862E676DA5D` · generated_at `2026-12-29T08:17:22.746Z`）：

| 条件 | 内容 | 判定 |
| --- | --- | --- |
| 条件①（共享契约改动） | `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` 三文件 `changed: []` · `git_status: ok` | **未触发** |
| 条件②（距上次 L1 的阶段数） | 上次 L1 = **E101**（序 322 · 122 套 3969/0/5）· `closed_since_last_l1 = 0` · `in_flight = 1`（E102 序 323）· `effective = 1` < 阈值 **5** | **未触发** |

⇒ 判定 **NOT_TRIGGERED** ⇒ **本阶段不跑 L1 全量回归**，按 **L0 受影响族**处理即可。

台账体检（同一探针）：阶段标题 **320** 条 · 序号重复 **2** 组（序 93 · 序 3）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（最大序 228）· 噪声最大序 **228** < 基线 **322** ⇒ **confined**；`gaps` **6 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4）。

另按家规跑了普查 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-102.json` ⇒ **EXIT 0**（JSON **14,396 B** / 824 行 / sha16 `CDD345EF4DDA2455`）。

`docs/relay.json` **不存在** ⇒ 非接力链上下文，按常规阶段收尾。

---

## 三、设计

### 3.1 为什么新能力放**独立库**而不是加进 e36 的导出

`tools/e36-visual-audit-selftest.cjs` 里有 **≥8 条** `Object.keys(audit).length === 63` 断言 ⇒ 任何新增导出都会让既有断言变红。因此：

- 新能力放**新库文件** `tools/lib/target-reachability.cjs`（导出 **5** 项）；
- e36 只 `require` 调用，**自身导出数恒 63**；
- 视口覆盖库 `tools/lib/cdp-viewport-override.cjs` 导出数恒 **9**；
- GUI 套件数恒 **122**。

### 3.2 可达性口径**不另立**

判定直接调用 `tools/lib/cdp-viewport-override.cjs` 的 `planViewports` / `parseTargetPng`（与 e36 覆盖路线同源）：

- PNG 像素 = `ceil(视口 CSS × DPR)`；
- 目标 `T` 在 DPR `d` 下**可达** ⟺ 存在整数视口 `v` 满足 `(T−1)/d < v ≤ T/d`。

DPR 来源复用 E101 的 `tools/reachable-grid.cjs` 的 `resolveDpr`（`--dpr` > 环境变量 `ECCLAW_DPR` > 注册表 `LogPixels` > 兜底 1.75），**回报来源、不静默**。

### 3.3 本轮核心增量：「最近可达替代」

E101 只枚举可达家族，**不给替代建议**。新库的 `nearestReachableSizes`：

1. 在 `floor(T / DPR)` 附近取候选视口 `v ∈ [floor(T/d) − 3, floor(T/d) + 3]`；
2. 换算 PNG 尺寸 = `ceil(v × d)`；
3. **每个候选回 `planViewports` 复核**（越库视口边界的剔除）⇒ 不给假替代；
4. 排序 `(|Δ| 升序, PNG 尺寸升序)`，取前 N 条（默认 **4**）。

目标级替代 = 宽、高两维的候选**交叉网格**（该维可达则用原值），按 `|Δw| + |Δh|` 升序取前 N 条。

### 3.4 预判不可达 ⇒ fail-fast（并留逃生开关）

`runVisualAudit` 在 **`try {` 之前**做预判（不动既有取证与判据）：

- **可达** ⇒ 报告里给出「对应视口」，**行为与从前逐字不变**；
- **不可达** ⇒ 报告 `error` / `problems` 写明原因 + 最近可达替代，`ok=false`，**直接 return**（跳过门禁与全部取证分组，**不起实例、不截图**）；
- `--force-unreachable-target` 可跳过预判拦截（**覆盖步仍按页面实时 `devicePixelRatio` fail-closed**，既有 fail-closed 保留不变）。

### 3.5 CLI 与呈现

- 新增 `--dpr <num>`（只影响**预判**；覆盖步仍以页面实时 DPR 为准）与 `--force-unreachable-target`；
- `parseArgs` 额外兼容 `--dpr=1.75` 写法（e36 原本只认 `--key value`）；
- `renderMarkdown` 里用**条件 bullet 块**呈现可达性（**不加 `##` 标题**，避免破坏既有节序断言；无 `--target-png` 时该块完全不出现 ⇒ 既有调用输出不变）；
- `usage()` 增 **E102 口径行**，插在 **E80 之后、E44 之前**（保既有口径相对顺序断言）；
- stdout JSON 摘要增 `reachability` 字段。

---

## 四、端到端实测

### 4.1 RUN A · 不可达目标 ⇒ fail-fast（核心新能力）

`node tools/e36-visual-audit.cjs --target-png 2521x1558 --out C:/Temp/ecclaw-verify/e102/failfast-2521` ⇒ **EXIT 1**：

- `ok = false` · `gates = []` · `geometryProbeCount = 0` · **零截图**（产物目录只有 `e36-visual-audit.json` **2,772 B** 与 `e36-visual-audit.md` **19,725 B**）；
- `reachability`：`target {w:2521,h:1558}` · `dpr 1.75` · `dprSource "registry"` · `reachable false` · `viewport null`；
- `reason` = **「宽 2521 在 DPR 1.75 下无整数视口可达」**；
- `alternatives` = **2520×1558 · 2522×1558 · 2519×1558 · 2524×1558**（`|Δ|` 升序、逐条回库复核）；
- `problems` / `error` = 「目标尺寸不可达：宽 2521 在 DPR 1.75 下无整数视口可达（最近可达替代：2520×1558 · 2522×1558 · 2519×1558 · 2524×1558）」。

⇒ **在取证之前**就把「这个尺寸打不出来」和「该改用哪个尺寸」讲清楚了；对照 E101 之前的 e36：同样输入要等整套取证跑完才报「覆盖未命中目标 PNG」。

### 4.2 RUN B · 可达目标 ⇒ 既有行为逐字不变

`node tools/e36-visual-audit.cjs --target-png 2520x1558 --out C:/Temp/ecclaw-verify/e102/audit-2520x1558` ⇒ **EXIT 0** · `ok=true` · `error=""` · `problems=[]` · 截图 **28 张全部 2520×1558**（干净态 14 + 有数据态 14）· 视口 **1440×890**（与 E101 家族口径一致）· DPR **1.75**（来源 `registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· `outer 1454×874` 全程未变（**零窗口外框副作用**）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=4` / `groupCount=2` · `knownNoiseRegionEscaped=0` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** 全部照常输出 · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**，`workAreaOverridden=true`）· `reachability` 块：`reachable=true` · `viewport {w:1440,h:890}` · `width.viewports=[1440]` · `height.viewports=[890]` · `alternatives=[]` ⇒ **可达路径不产生任何替代建议、行为与从前逐字不变** · 产物 JSON **76,517 B** + MD **26,059 B**。注：本轮 `geometryMismatch=true` **只来自参考目录比对**（参考目录为 2520×1577、本轮目标为 2520×1558 ⇒ 几何不同，工具自带 hint 明写「几何不一致 ⇒ sha256 diff 主要由窗口几何导致，降级提示，不应当作内容回归」）⇒ 非内容回归

---

## 五、缺陷修正

本轮**未发现需要修正的产品缺陷**；新能力是纯增量。

唯一需要在实现中主动规避的坑（已在实现里处理，不留作缺陷）：

- **e36 的 `parseArgs` 只认 `--key value`** ⇒ `--dpr=1.75` 会被当成未知键；实现里额外兼容 `dpr=` 前缀键（并有断言覆盖）。
- **既有口径顺序断言**要求新口径行排在 E44 之前 ⇒ E102 口径行插在 E80 与 E44 之间。
- **既有 Markdown 节序断言**均为 `indexOf(...) >= 0` ⇒ 可达性用**条件 bullet 块**呈现，**不加 `##` 标题**。

---

## 六、门禁基线（铁律 23）

**新增断言组**（来源：E102 新增 `tools/lib/target-reachability.cjs` + `tools/target-reachability-selftest.cjs`，断言组 **T1–T15**）⇒ **新登记基线值：`tools/target-reachability-selftest.cjs` = PASS 90 / FAIL 0**（实测值）。

原有十项**逐项恒等**（本轮实跑复核）：

| 门禁 | 实测 | 与 E101 基线 |
| --- | --- | --- |
| e36 自测 | 993 / 0 | 恒等 |
| 视口覆盖库自测 | 68 / 0 | 恒等 |
| e35 数据自测 | 102 / 0 | 恒等 |
| out 一致性 | 99 / 0 | 恒等 |
| gui 跑批器自测 | 245 / 0 | 恒等 |
| ecommerce 自测 | 1574 / 0（WARN 3） | 恒等 |
| ps-decode | 35 / 0 | 恒等 |
| L1 探针自测 | 110 / 0 | 恒等 |
| 登记工具自测 | 56 / 0 | 恒等 |
| 差分器自测 | 198 / 0 | 恒等 |

另两项既有自测（非十项口径）：`tools/reachable-grid-selftest.cjs` = **48 / 0**（恒等）· `tools/relay-capture-encoding-selftest.cjs` = **237 / 0**（恒等）。

**本轮受影响族判定**：L0 受影响族 = **工具自测族**（`grep tools/suites/ 'e36-visual-audit|visual-audit|reachable-grid'` ⇒ **零命中** ⇒ 无 GUI 套件依赖 e36 / 可达格清单 ⇒ GUI 套件数恒 **122**），上表已逐项跑完。

**导出数复核**：e36 **63** · 视口覆盖库 **9** · 新库 **5** · GUI 套件 **122** · 宿主 MCP 工具数 **27**。

---

## 七、L1 全量回归

**未跑**（条件② `effective = 1 / 5` **未触发** ⇒ 判定 NOT_TRIGGERED）。

- 上次 L1 全量沿用 **E101**（序 322 · 122 套 · PASS 3969 / FAIL 0 / SKIP 5 · 摘要 `C:/Temp/ecclaw-verify/runs/2026-12-29T07-25-36-960Z-272168/gui-summary.txt`）；
- `docs/relay/l1-full-runs.json` **本轮未变**（未跑全量 ⇒ 不追加登记）。

---

## 八、诚实清单

- 本轮是**工具代码轮**：`src/**` / `electron/**` / `resources/**` **零改动** ⇒ 无需 build、无需出包；
- **未跑 L1 全量**（条件② 1/5 未触发）—— 判定依据是探针 JSON，非推断；
- **未跑真站套件**（`phase3s` / `phase3q` 家规禁用）；
- **未起接力链**（`docs/relay.json` 不存在）；
- **未改 `AGENTS.md`**（家规未改）· **未改历史台账条目**（只追加）；
- **未改窗口** · **未改显示模式**（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；
- 预判**只是提前告知**：最终落地仍以覆盖步实测 PNG 像素为准，覆盖步的 fail-closed 保留不变；
- 「最近可达替代」只按 **|Δ| 升序**给最近的几格，**不等于**「视觉上最接近」或「最该选的那一格」——选格仍是人的判断；
- 替代候选的搜索半径固定为 **±3 档视口**、条数默认 **4**（`DEFAULT_ALT_LIMIT`）——在极端 DPR 下可能给不出替代（此时报「无最近可达替代」）；
- T16 类的注册表依赖（本机 `LogPixels` 存在）换机/改缩放需重核；
- 家族其余 **249** 个可达格仍未实测 ⇒ 「覆盖能力覆盖整个可达家族」仍是**推断**。

---

## 九、入库回执

逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push；4 个 commit（**不 amend**）：

- feat(tools) `9eedf203123571d6a71b2e75433360528b705c49`（3 文件：`tools/lib/target-reachability.cjs` + `tools/target-reachability-selftest.cjs` + `tools/e36-visual-audit.cjs`）
- docs(verify) `c2ed1ad248e065551b319169fd1e49bb48af16fb`（2 文件：`docs/ecommerce-integration/ec-102-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
- docs(ledger) `7cf028b2ef77f30652cdf7cacab9b6f9bfa9952b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
- docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
- `handoff-ecclaw-ecommerce-e102-2026-12-29.md` 按家规**不入库**（gitignored）。

**push 口径**：本机 Clash Verge 节点已死（`git config http.proxy/https.proxy` 指向死代理 `127.0.0.1:7897`）⇒ push 走**单次直连覆盖**（`git -c http.proxy= -c https.proxy= push origin main`），**未改全局 git config、未关 TLS 校验**（详见 E101 交接卡工具坑 #15）。

# E98 · 覆盖档「工作区」口径修正（真实桌面工作区在覆盖生效前记录）· 工具代码轮

> 日期：2026-12-29 · 批次：E98 顺延批次 · 性质：**工具代码轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · `docs/relay/l1-full-runs.json` 未变）
> 登记：`docs/relay/c46-gate-baseline.md` §一百二十 · usage `ec-36-visual-audit-usage.md` §五十九 · README §5.311 · task 第三百一十九阶段

---

## §零 一句话结论

E95 建立「只覆盖渲染视口」之后，连续三轮（E95/E96/E97）的报告都带着**同一句口径提醒**：覆盖档下的「工作区」一列**不等于真实桌面工作区** —— 因为 `Emulation.setDeviceMetricsOverride` **无法指定** `screen.avail*`，覆盖期间探针读到的永远是**整屏值**（本机 1463×915），而真实桌面工作区是 **1463×867**。本轮把这条遗留**修掉**：真实值在**覆盖生效前**采一次写进报告 ⇒ 报告从今往后**同时**给出「覆盖档读数」与「真实桌面工作区」两个值，而**「是否被工作区夹住」的判定仍按覆盖档读数**（覆盖是显式设定视口，本就不存在被系统夹住）。

---

## §一 背景与选题

**E97 交接卡 §六 候选 1【推荐 · 工具代码轮】**（本轮所选）：「覆盖档『工作区』口径修正 —— 把 E95 起挂了三轮的口径提醒闭环，让报告里的『工作区』同时给出覆盖档读数与真实桌面工作区。」

用户指令为「需选方向时不反问，直接采用推荐方案」⇒ 未发问卷，直接按推荐候选推进。

**为什么是这个**：E95/E96/E97 三轮报告都写着「覆盖档 `screen.avail*` ≠ 真实桌面工作区」，读者每次都要自己记住一个**没有写进报告**的真实值（1463×867）。口径提醒只解决「不误读」，没解决「能查证」—— 数字没进产物 ⇒ 无法被任何门禁断言 ⇒ 下一次改动仍可能悄悄破坏它。本轮把它从「口头提醒」升级为「**产物里的字段**」。

---

## §二 开工判定（探针铁证）

`node tools/l1-stage-count.cjs --stage=E98 --stage-ordinal=319 --json=C:/Temp/ecclaw-verify/e98/l1-stage-count-e98.json` ⇒ **EXIT 0**

| 项 | 实测值（盘上回读） |
| --- | --- |
| JSON 产物 | **3,311 B** / 141 行 / sha16 `76A381A617DA7FAE` · `generated_at 2026-12-29T05:31:26.697Z` |
| 判定 | **NOT_TRIGGERED** |
| 条件① 共享契约 | **未触发**（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` 三文件 `changed []` · `git_status ok`） |
| 条件② 累计阶段 | **未触发（2 / 5）**：已闭合 1（E97 序 318）· 在飞 1（E98 序 319）· 上次 L1 = E96 序 317（122 套 3968/2/4） |
| 台账体检 | 阶段标题 **316** 条 · 序号重复 **2** 组 · 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（最大序 228）· 噪声最大序 **228** < 基线 317 ⇒ **confined** |
| 相邻 L1 间隔审计 | `gaps` 4 段：E31→E77 **45** · E77→E81 **3** · E81→E86 **4** · E86→E91 **4** · E91→E96 **4** |

另按家规跑了 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-98.json` ⇒ **EXIT 0**（JSON **14,396 B** / 824 行 / sha16 `CDD345EF4DDA2455` · 与 E95/E96/E97 同值）。

⇒ **不跑 L1 全量**（条件② 2/5）；本轮零产品代码改动 ⇒ 也**无 L0 受影响族**。

---

## §三 根因：为什么覆盖档读不到真实工作区

CDP 的 `Emulation.setDeviceMetricsOverride` 能指定 `width` / `height` / `deviceScaleFactor` / `mobile`，但**不能指定** `screen.availWidth` / `availHeight` / `availLeft` / `availTop`。于是：

| 时刻 | 探针读到的 `screen.avail*` | 含义 |
| --- | --- | --- |
| 覆盖**生效前**（正常桌面） | **1463×867** | **真实桌面工作区**（任务栏以上可用区） |
| 覆盖**生效后** | **1463×915** | **整屏值**（`avail*` 被落到屏幕全高） |

⇒ E95/E96/E97 三轮报告里的「工作区」一列，写的是**整屏值**，而**真实值 1463×867 从未被任何产物采到过**（只在 E95 的一次探针里手测过，没进报告）。

---

## §四 修法：三层改动（零产品代码）

| 层 | 文件 | 改动 |
| --- | --- | --- |
| **库层** | `tools/lib/cdp-viewport-override.cjs` | **新增内部函数 `measureScreen(c)`**（读 `screen.width/height/availWidth/availHeight/availLeft/availTop`）· 在**覆盖生效前**调用一次 ⇒ 结果存进 `applyViewportOverride` 返回值的 **`preOverrideScreen`** · 库头补口径说明。**该函数不外露** ⇒ **库导出集合恒 9 项** |
| **报告层** | `tools/e36-visual-audit.cjs` | **新增 `resolveRealWorkArea(report)`**（从四个取证状态的 `viewportOverride.preOverrideScreen` 取回真实值）· `summarizeGeometryProbe(probe, png, opts)` 增加第三参 `opts.realScreen` · 探针摘要与几何成因文案**同时**给出「覆盖档读数」与「真实桌面工作区」· 新增返回字段 `screen.realAw` / `screen.realAh` / `screen.workAreaOverridden` / `realWorkArea` / `geometryCause.realScreen` · 报告新增字段 **`viewportOverrideRealScreen`** · md 说明条新增 E98 条目。**导出数仍 63** |
| **自测层** | `tools/cdp-viewport-override-selftest.cjs` | **新增 T9**「覆盖生效前记录真实桌面工作区」**5 条断言** ⇒ **63 → 68** |
| | `tools/e36-visual-audit-selftest.cjs` | **新增 e98**「覆盖档工作区口径修正」**8 条断言** ⇒ **985 → 993** |

改动规模（`git diff --stat`）：**4 文件 · +197 / −5**。

---

## §五 端到端实测

`node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e98-audit --target-png 2520x1577` ⇒ **EXIT 0**（`AUDIT_EXIT=0`）

| 项 | 实测值（盘上回读） |
| --- | --- |
| 审计结论 | `ok=true` · `problems=[]` · `error=""` |
| 截图 | **51 张全部 2520×1577** —— 磁盘 PNG 逐张读 IHDR 复核，尺寸分布 = 单一档 `2520×1577 × 51` |
| 视口覆盖 | 四组取证状态**全部**命中：视口 **1440×901** · DPR 1.75 · 实测 PNG **2520×1577** |
| 窗口外框 | `outer 1454×874` —— 四组探针（各 before/after，共 **8 次**）**全部未变** ⇒ **零窗口外框副作用** |
| **覆盖档读数**（`screen.aw` / `screen.ah`，语义未改） | 屏幕 `1463×915` · 工作区 `aw 1463 × ah 915`（覆盖生效后 ⇒ 整屏值） |
| **真实桌面工作区**（本轮新增） | **`aw 1463 × ah 867`** —— 取自各状态 `viewportOverride.preOverrideScreen`（覆盖生效**前**记录）；`screen.workAreaOverridden = true`（两值确实不同 ⇒ 该标志有判别力） |
| 报告顶层字段 | `viewportOverrideRealScreen = {w:1463, h:915, aw:1463, ah:867, al:0, at:0, source:"干净态"}` |
| 成因文案 | 「内视口 1440×901 CSS · 屏幕 1463×915 / 工作区 1463×915 CSS（**覆盖档读数 · 真实桌面工作区 1463×867 CSS**） · DPR 1.75 · ⇒ 期望 PNG 2520×1577（= 视口 CSS × DPR） · 实测 PNG 2520×1577 ✓ · **窗口未被工作区夹住**」 |
| 几何自检 | `pngMatch=true` · `widthClamped=false` · `heightClamped=false` · `consistent=true` · `probeCount=8` · `groupCount=4` · `screens=[{w:1463, h:915, aw:1463, ah:915, count:8}]` |
| 内嵌门禁三项 | out **99 / 0** · gui **245 / 0** · ecom **1574 / 0 / WARN 3** ⇒ `baselineMatch` **全 true** |
| 产物 | `e36-visual-audit.json` **160,180 B** / 5,284 行 / sha16 `7B44F9A578DF3BF0` · `e36-visual-audit.md` **33,571 B** / 159 行 / sha16 `73601437D7B59F2D` |

**本轮最关键的一行**：报告里**同时**出现了两个工作区 —— 覆盖档 **1463×915** 与真实桌面工作区 **1463×867**，差值 **48 px**（本机任务栏高度量级）。这条数据在 E95/E96/E97 三轮里**只以一句提醒的形式存在**，本轮起它是**产物里的字段**（`viewportOverrideRealScreen` + 每条探针的 `screen.realAw` / `screen.realAh` / `realWorkArea`）⇒ 可被后续任何门禁断言。

**夹住判定未受影响**：`widthClamped=false` · `heightClamped=false` · 成因文案仍是「窗口未被工作区夹住」⇒ 用真实值 867 反判会把 901 的视口误判成「被夹住」这一风险**未发生**（判定仍按覆盖档读数 915）。

---

## §六 语义边界：为什么「夹住判定」仍按覆盖档读数

「视口是否被桌面工作区夹住」这个判定，本质问的是「**显式设定的视口有没有被系统压小**」。覆盖是**我们主动**设定的视口 ⇒ 覆盖档下**根本不存在**「被系统夹住」这回事 —— 覆盖档读到的 1463×915 是整屏值，拿它判夹住只会得到「永远没被夹住」的平凡结论；反之若改用**真实值 867** 去反判，则本轮 901 高的视口会被误判成「比工作区高 34px ⇒ 被夹住」⇒ **假阳性**。

⇒ 本轮的分工是明确的：**真实值只用于「让人看得见」，不参与任何判定**。旧的 `screen.aw` / `screen.ah` 字段语义**未改**（仍是被探测到的覆盖档读数）⇒ 既有的夹住判定与几何指纹**零影响**（这是「不破坏既有不变式」的必要条件）。

---

## §七 验证与门禁基线（铁律 23）

| 门禁 | 本轮结果 | 上一轮（E97） | 增量 |
|---|---|---|---|
| `node tools/cdp-viewport-override-selftest.cjs` | **68 / 0** | 63 / 0 | **+5** |
| `node tools/e36-visual-audit-selftest.cjs` | **993 / 0** | 985 / 0 | **+8** |
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0 | 0 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 |
| `node tools/run-gui-suites-selftest.cjs` | **245 / 0** | 245 / 0 | 0 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / WARN 3 | 0 |
| `node tools/ps-decode-selftest.cjs` | **35 / 0** | 35 / 0 | 0 |
| `node tools/l1-stage-count-selftest.cjs` | **110 / 0** | 110 / 0 | 0 |
| `node tools/l1-record-run-selftest.cjs` | **56 / 0** | 56 / 0 | 0 |
| `node tools/regress-diff-selftest.cjs` | **198 / 0** | 198 / 0 | 0 |
| 宿主 MCP 工具数 | **27** | 27 | 0 |
| GUI 套件数 | **122** | 122 | 0 |
| e36 导出数 | **63** | 63 | 0 |
| 视口覆盖库导出数 | **9** | 9 | 0 |
| `tools/**` 的 PS 捕获点普查基线 | **8 处** | 8 处 | 0 |

**基线登记（铁律 23）**：本轮**两项基线变更**，均已登记新基线值 + 变更来源：

| 门禁 | 旧值 | 新值 | 增量 | 变更来源 |
|---|---|---|---|---|
| `cdp-viewport-override-selftest` | 63 / 0 | **68 / 0** | **+5** | 新增 **T9「覆盖生效前记录真实桌面工作区」**：覆盖前记录真实工作区宽/高（2 条）· 覆盖生效动作已发出（1 条）· 库头写明 E98 口径（1 条）· 库导出集合仍 9 项（1 条） |
| `e36-visual-audit-selftest` | 985 / 0 | **993 / 0** | **+8** | 新增 **e98「覆盖档工作区口径修正」**：摘要带真实工作区 · 文案点明真实工作区 · 覆盖档读数仍单列 · 夹住判定仍按覆盖档读数 · 不给真实值时口径与从前一致 · `collectGeometryProbes` 带上真实工作区 · 成因文案带真实工作区 · 编排器写入 `viewportOverrideRealScreen` |

其余门禁**逐项恒等**（零断言 / 零常量变更）；`docs/relay/l1-full-runs.json` **未变**（本轮未跑 L1 全量，尾条仍 E96 序 317）。

---

## §八 诚实清单

### 已验证（本轮实跑 + 盘上回读）

1. 探针 **NOT_TRIGGERED · 条件② 2/5**（本轮不跑全量），JSON 3,311 B / 141 行 / sha16 `76A381A617DA7FAE` **盘上回读**。
2. axe-census **EXIT 0**，JSON 14,396 B / 824 行 / sha16 `CDD345EF4DDA2455` **盘上回读**。
3. 十项自测**实跑**（见 §七 表），两项基线变更已登记。
4. 导出数**实跑复核**：e36 **63** · 视口覆盖库 **9**（`measureScreen` 不外露 ⇒ 库导出集合不变）。
5. 端到端审计**实跑**（见 §五）。

### 推断（已标注，未实测）

1. 「覆盖档读数与真实桌面工作区的差值 = 任务栏高度（本机 48px）」—— 本轮两者同时被采到并成对写入报告，差值可由报告直接读出，但**未单独核对任务栏像素高度**。
2. 「不给 `--target-png`（不进入覆盖）时，报告口径与从前逐字一致」—— 由 `preOverrideScreen` 为空 ⇒ `realScreen` 为 null 的分支保证，**由自测断言覆盖，未由端到端实跑覆盖**。

### 未验证 / 本轮明确没做

- 未跑 L1 全量（条件② 2/5 未触发）；未跑 L0 受影响族单跑（零产品代码改动 ⇒ 无受影响族）。
- 未跑真站套件 `phase3s` / `phase3q`（家规禁用）；未出包（零产品代码改动 ⇒ 无需 build）；未起接力链（`docs/relay.json` 不存在）。
- **显示模式仍未还原**（当前 2560×1600@60 / 原始 2560×1440@59）—— E93 副作用未闭环；本轮**未做任何显示模式切换尝试**。
- 「真实桌面工作区 1463×867」取自**覆盖生效前**的读数 —— 本轮首次被**采进产物**（此前只在 E95 手测过）。
- 未改 `AGENTS.md`（家规未改）；未改历史台账条目（只追加）；未改任何既有断言。

---

## §九 入库回执

- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) 987452b3cffd91df54d6863f4fc731e443753b78（4 文件：`tools/lib/cdp-viewport-override.cjs` + `tools/e36-visual-audit.cjs` + `tools/cdp-viewport-override-selftest.cjs` + `tools/e36-visual-audit-selftest.cjs`）
  - docs(verify) dcf0923e5dcc0a3acd1a1d5925016262a6d08b27（2 文件：`docs/ecommerce-integration/ec-98-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) 3017926df73d6d14668dfd5b7bbaf48ee6970ae8（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e98-2026-12-29.md` 按家规**不入库**（gitignored）。

---

## §十 下一棒

候选（按推荐度）：① **家族内再验一格**（如 2522×1355 / 2520×1514，零代码轮，直接把「已验证格数」往上加）② **显示模式还原闭环**（需用户手动「设置 → 系统 → 显示 → 显示分辨率」选 2560×1440，或重启/重新登录回落 —— **未实测**，需用户配合）③ **家规互锁**：`AGENTS.md` 是否新增指向 `docs/ecommerce-integration/ec-94-display-mode-sop.md` 的条目（需用户拍板）④ 真站套件 `phase3s` / `phase3q`（家规禁用，需单独授权）。

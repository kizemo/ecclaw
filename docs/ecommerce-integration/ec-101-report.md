# E101 报告 · 几何家族「可达格清单」收进 `tools/` 做成常驻只读子命令（阶段序 322 · 2026-12-29）

> 性质：**工具代码轮**（新增 `tools/reachable-grid.cjs` + `tools/reachable-grid-selftest.cjs`；`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数恒 **122** · 库导出数恒 **9** · e36 导出数恒 **63** ⇒ **无需 build、无需出包、无 L0 受影响族**）· 报告：`ec-101-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十三 · usage `§六十二` · `README.md` §5.314 · `task.md` 第三百二十二阶段

## 一、背景与本轮选题

E100 把「几何家族」（宽 2520–2522 × 高 1355–1577）从**连续矩形**还原成**可达格集合**：DPR 1.75 下宽 **2521 整列不可达**、223 个高度里**仅 128 个可达** ⇒ 可达格 **2 × 128 = 256**（台账已实测 7 / 未实测 249）。但那份清单当时是**一次性留档脚本**算出来的（`C:/Temp/ecclaw-verify/e100/reachable-grid.cjs`，未入仓），任何人想复算都得重写一遍脚本 —— 而 E100 报告 §八 已把「清单随 DPR 变化」列为**推断**。

本轮选题 = **E100 交接卡 §四 推荐候选①：把可达格清单收进 `tools/` 做成常驻只读子命令**（用户指令「需选方向时不反问，直接采用推荐候选①」⇒ 未发问卷，直接按推荐候选推进）。

## 二、开工判定（L1 全量触发）

`node tools/l1-stage-count.cjs --stage=E101 --stage-ordinal=322 --json=C:/Temp/ecclaw-verify/e101/l1-stage-count-e101.json` ⇒ **EXIT 0**（JSON **3,644 B** / 158 行 / sha16 `530A6C99B1D7043D` · generated_at `2026-12-29T07:16:01.563Z`）：

- 上次 L1 = **E96**（阶段序 317 · 122 套 3968/2/4）· 已闭合 **319**（末阶段序 321）
- 自上次 L1 已过：已闭合 **4**（E97 序 318 · E98 序 319 · E99 序 320 · E100 序 321）+ 在飞 **1**（E101 序 322）= **5 / 5** ⇒ **条件② 触发**
- 条件①（共享契约变更）**未触发**（changed [] · git_status ok）
- 判定 **TRIGGERED** ⇒ **本阶段必须跑 L1 全量回归**
- 台账体检：阶段标题 **319** 条 · 序号重复 **2** 组 · 序回退 **47** 处 · 轮次标题 **10** 条 · 噪声最大序 **228** < 基线 317 ⇒ **confined** · `gaps` **5 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4）

另按家规跑了 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-101.json` ⇒ **EXIT 0**（JSON **14,396 B** / 824 行 / sha16 `CDD345EF4DDA2455` · 与 E95–E100 同值）。

## 三、工具设计（`tools/reachable-grid.cjs`）

- **只读**：只写 `--json=` 显式指定的路径，不给 `--json` 时**不落任何文件**（T13 断言）；不读业务目录、不起 Electron、不连夹具。
- **可达性判定不另立口径**：直接复用 `tools/lib/cdp-viewport-override.cjs` 的 `planViewports` / `parseTargetPng`（与 e36 覆盖路线**同源**），T7 用 12 个抽样尺寸与库口径逐项对拍。
- **两种模式**：
  - **家族模式**（默认范围 2520–2522 × 1355–1577）⇒ 可达宽/高清单、可达格总数、已测/未测余额；
  - **目标模式** `--target-png WxH` ⇒ 该尺寸能否命中 + 命中的视口候选。
- **DPR 四级来源**（回报来源，不静默）：`--dpr` > 环境变量 `ECCLAW_DPR` > 注册表 > 兜底 1.75。
- **退出码**：`0` = 枚举完成 / 目标可达 · `2` = 参数非法 · `4` = 目标在当前 DPR 下不可达。
- 文件：**16,918 B** / 498 行 / sha16 `79F421EAA04C720F`；自测 `tools/reachable-grid-selftest.cjs`：**14,334 B** / 312 行 / sha16 `88D746A6C28878CF`。

## 四、端到端实测（家族模式 · 命令行实跑）

`node tools/reachable-grid.cjs --measured=2520x1355,2520x1514,2520x1558,2520x1577,2522x1357,2522x1514,2522x1518 --json=C:/Temp/ecclaw-verify/e101/grid-e101.json` ⇒ **EXIT 0**：

- **DPR = 1.75**（来源 registry · `HKCU\Control Panel\Desktop\LogPixels=168` ⇒ 168/96）
- **宽度 3 个**：**2520 → v1440** ✅ · **2521 → 不可达** ❌ · **2522 → v1441** ✅ ⇒ **可达宽度 2**
- **高度 223 个**：**可达 128 / 不可达 95**；可达高度边界 = 最小 **1355**（v774）· 最大 **1577**（v901）
- **可达格总数 = 2 × 128 = 256**
- **余额**：已实测 **7** 格命中 ⇒ **仍可达但未实测 249** 格 · 不在可达集合内的输入 **0** 项
- 产物 JSON：`C:/Temp/ecclaw-verify/e101/grid-e101.json`（**61,127 B** / sha16 `304E2C7A8F7187EF`）· CLI 输出留档 `grid-cli-output.txt`（**1,583 B**）

**与 E100 清单的逐项交叉验证**：脚本对拍 `tools/reachable-grid.cjs` CLI 实际打印的 **128 个可达高度** vs `ec-100-report.md` §三 的 128 项清单 ⇒ **工具独有 0 项 / 报告独有 0 项 ⇒ 完全一致** ⇒ E100 的「256 格」结论**由本工具独立复算坐实**（不再是只有一次性脚本的孤证）。

**目标模式实测**：`--target-png 2522x1577` ⇒ EXIT 0 · 命中视口 **1441×901**（与 E100 实测一致）；`--target-png 2521x1355` ⇒ EXIT 4 · 给出「宽度 2521 在 DPR 1.75 下不可达」的原因（区间 (1440, 1440.571] 无整数视口）。

## 五、本轮发现并修正的缺陷（工具侧 · 追加式订正）

**第一版实现读错了 Windows 缩放源**：原实现读 `HKCU\Control Panel\Desktop\WindowMetrics\AppliedDPI`，本机该键是**陈旧默认值 96** ⇒ 推出 DPR **1.0** ⇒ 可达集被算成 **3 宽 × 223 高 = 669 格**、**2521 被误判为可达**，与 E100 实测矛盾。

盘上真值（`reg query`）：`WindowMetrics\AppliedDPI` = **0x60 = 96**（陈旧）· `Control Panel\Desktop\LogPixels` = **0xa8 = 168**（**用户真实缩放 175%** ⇒ DPR 1.75，与 E100「本机 DPR = 1.75 / 显示缩放 175%」一致）。

**修正**：注册表源改为**候选优先级** —— `LogPixels` **优先**、`WindowMetrics\AppliedDPI` 次选，并在报告里**回报实际命中的键名**（`detail` 字段），避免再出现「静默取错源」；新增纯函数 `pickDpiSource` 便于断言优先级。修正后实跑 **DPR 1.75 / 2 × 128 = 256 格**，与 E100 **完全一致**。

**另一处缺陷（自测侧 · 字节级才发现）**：自测文件里环境变量键名**手写少了一个 C**（工具侧读的是双 C 名）⇒ `env` 分支永远不命中、断言 T9 红。PowerShell `ReadAllText` 与 Node 字节级读数一度互相矛盾，最终以 **Node 字节级**（码点逐个打印）为准；修正方式 = **键名改用码点构造**（`String.fromCharCode`）+ T9 新增「键名长度 10 且两个 C 码点正确」自证断言。

## 六、门禁基线（铁律 23）

- **新增断言组**（来源：E101 新增工具 `tools/reachable-grid.cjs` + 自测 `tools/reachable-grid-selftest.cjs`，断言组 **T1–T16**）⇒ **新登记基线值：`tools/reachable-grid-selftest.cjs` = PASS 48 / FAIL 0**（自测**实测**结果，非预估）。
- **原有十项逐项恒等**：e36 993/0 · 视口覆盖库 68/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0 · 可达格清单(新增) 48/0
- **不变式复核**：库导出数恒 **9** · e36 导出数恒 **63** · GUI 套件数恒 **122** · 宿主 MCP 工具数恒 **27**（T14 / T15 断言 + 实跑复核）。

## 七、L1 全量回归（本轮触发）

**实跑**：`node tools/run-gui-suites.cjs --l1-stage=E101 --stage-ordinal=322` ⇒ **EXIT 0** · **122 套** · PASS **3969** · FAIL **0** · SKIP **5** · 有红 **0** 套 · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T07-25-36-960Z-272168`。

**差分判读（四栏 · 家规要求正式成文）**（对比上一轮 L1 = **E96** · 阶段序 317 · 122 套 3968/2/4，摘要 `C:/Temp/ecclaw-verify/runs/2026-12-29T04-18-24-818Z-54180/gui-summary.txt`；工具 `tools/regress-diff.cjs` 产出 `C:/Temp/ecclaw-verify/e101/l1-diff-e101.json`）：

1. **新增套件**：**0**（无）
2. **消失套件**：**0**（无）
3. **计数变化**：**2**（phase196-ecommerce-videokb-ui-e2e.cjs: PASS 55→57 / FAIL 2→0 / SKIP 0→0 · phase96-e2e.cjs: PASS 60→59 / FAIL 0→0 / SKIP 1→2）；整体 PASS 3968 → 3969 · FAIL 2 → 0 · SKIP 4 → 5
4. **红点归属**：本轮红 0 套 · 自愈 1 套（phase196-ecommerce-videokb-ui-e2e.cjs: FAIL 2→0（自愈）） · 加重 0 套 ⇒ **无新增红点**（上一轮红点 1 套：phase196-ecommerce-videokb-ui-e2e.cjs FAIL=2）

**差分器附带判读**（同一份 `l1-diff-e101.json`）：`healed`（红点自愈）**1**（phase196-ecommerce-videokb-ui-e2e.cjs: 55/2 → 57/0（2 红点自愈）） · `lost`（PASS 少但 FAIL 未增 ⇒ 条件断言跳过 · 非回归）**1**（phase96-e2e.cjs: 60/0 → 59/0（FAIL 未增但 PASS 少 1 条；SKIP=2（来源：摘要 SKIP 字段）→ 条件断言跳过，非回归）；PASS+SKIP 恒定（61）） · `mustRecheck` **0** · `needsHuman` **0** · `sameNoise` **0** · `logSummaryMismatch` **0** · `leftoverLogs` **0** · `prevUndercount` **0**。

**登记**：`node tools/l1-record-run.cjs --summary=... --stage=E101 --stage-ordinal=322` ⇒ `docs/relay/l1-full-runs.json` **只追加**一条 E101 / 阶段序 322（历史 6 条逐字未变）。

## 八、诚实清单

- **未实测其余 249 个可达格** ⇒ 「覆盖能力覆盖整个可达家族」仍是**推断**（本轮只把清单变成**可复算**）。
- **未跑真站套件**（`phase3s` / `phase3q` 家规禁用）· **未出包** · **未起接力链**（`docs/relay.json` 不存在）· **未改 `AGENTS.md`**（家规未改）· **未改历史台账条目**（只追加）· **未改窗口**（未起 Electron）· **未改显示模式**（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）。
- **T16 的「LogPixels 优先」断言依赖本机注册表存在 `LogPixels`** ⇒ 换机器或改缩放后需重核（本机 LogPixels=168、AppliedDPI=96 的组合是本轮前提）。
- 可达格清单**随 DPR 变**：DPR 1.75 ⇒ 256 格；DPR 1 ⇒ 669 格（2521 变可达）—— 本轮已由 T15 断言**实测**（不再只是 E100 的推断）。
- 本轮**未修改任何既有行为**：`tools/e36-visual-audit.cjs` 与 `tools/lib/cdp-viewport-override.cjs` **零改动**。

## 九、入库回执

- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) `4848451ac5f606fe7d9a14b95714a664ba26707c`（2 文件：`tools/reachable-grid.cjs` + `tools/reachable-grid-selftest.cjs`）
  - docs(verify) `c6d84acc760da867dd1bfc09605b9fbb375178d2`（2 文件：`docs/ecommerce-integration/ec-101-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `b6fe5ac8ec9be572772e3929f0bf211a1b7f4d7e`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）
  - docs(ledger) 回填本回执（5 文件：`docs/ecommerce-integration/ec-101-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - `handoff-ecclaw-ecommerce-e101-2026-12-29.md` 按家规**不入库**（gitignored）。

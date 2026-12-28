# E89 报告：同步 e36 内嵌门禁 gui 基线 219 → 245（端到端 baselineMatch 全 true）（E88 交接卡 §三 推荐候选 1 落地）

- 日期：2026-12-29 · 批次：E89 顺延批次 · 性质：**工具侧小修 + 端到端复核**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e88-2026-12-28.md` §三 推荐候选 1「同步 e36 内嵌门禁 gui 基线 219 → 245」
- 选题口径：用户本轮指令「继续推进 E89 … 如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 采用 E88 交接卡 §三 推荐候选 1；**用户未显式勾选**（按铁律 10 在 README §5.302 / task.md 第三百一十阶段状态行 / 交接卡 三处标注）。

## 一、背景与目标

- E81 把 `run-gui-suites-selftest` 自测条数从 219 增至 245 后，`tools/e36-visual-audit.cjs` 内嵌 `GATES` 的 gui 基线仍写 219 ⇒ E87/E88 每次端到端都在 Markdown 与 JSON 里出现 `baselineMatch:false`（fail=0 不计 problems，但属报告噪声/失真）。
- 本轮把该基线同步为真实收盘值 **245**，按铁律 23 在 c46 登记「基线值 + 变更来源」，再以默认几何端到端复核三项内嵌门禁全部 `baselineMatch:true`。

## 二、开工第一步

- **push 已完成（E86–E88 积压清零）**：`git -c http.proxy= -c https.proxy= -C <repo> push origin main` ⇒ `3fa4feb..dadcbd7  main -> main`（EXIT 0），把 E86 4 + E87 3 + E88 3 = **10 个本地 commit** 全部补推；`git rev-list --left-right --count origin/main...HEAD` = **`0 0`**。
- **L1 探针**：`node tools/l1-stage-count.cjs --stage=E89 --stage-ordinal=310 --json=C:/Temp/ecclaw-verify/e89/l1-stage-count-e89.json` ⇒ **EXIT 0**（JSON **3,088 B** · sha16 `F02EB24C7F440129`）：
  - 上次 L1 全量 = E86（序 307 · 122 套 3969/0/5）· 已闭合 **307** 个阶段（末阶段序 309）
  - 自上次 L1 起已过：已闭合 2（E87 · E88）+ 在飞 1（E89 · 序 310）= **3 / 5**
  - 条件① **未触发**（自 2026-12-28 起共享契约无改动）· 条件② **未触发（3 / 5）** ⇒ **判定：未触发 ⇒ 本阶段按 L0 受影响族即可**
  - 台账体检：阶段标题 **307** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 上次 L1 基线序 307 ⇒ 不影响计数（实测））
  - 本轮无产品代码改动、无受影响族 ⇒ 未跑 GUI 回归套件、未跑 L1 全量。

## 三、改动

- `tools/e36-visual-audit.cjs`（**199,798 B** · **3,614** 行 · sha16 `79F7EF1867E33C83` · numstat **+1/-1**）第 59 行：`GATES` 的 `gui` 项 `baseline.pass` **219 → 245**（其余 out 99 / ecom 1574/0/3 未动；`baseline` 只用于对照列，不用于判失败）。
- 零产品代码改动（`src/**` / `electron/**` / `resources/**` 零改动）⇒ 无需 `electron-vite build`。
- 否决备选：① 让 GATES 基线改从文档解析（过度设计，只值一行的常量）；② 家族内非参考几何 `adapted > 0` 端到端（默认几何 2522×1357 与参考几何恒等 ⇒ `geometryAdapted:false`，需更高屏幕工作区，留作后续）；③ 真站套件（家规禁用，需单独授权）。

## 四、验证

- **e36 自测**（改后实跑）：`node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=985 FAIL=0**（EXIT 0）—— 自测里 `219` 只出现在 parse 样例字符串（`PASS 219 / FAIL 0`），未断言 GATES 常量 ⇒ 不改自测、基线恒等 985/0。
- **端到端复核**（`ECCLAW_SANDBOX=1` · 默认几何，无 `ECCLAW_ELECTRON_EXTRA_ARGS` · `node tools/e36-visual-audit.cjs --out C:/Temp/ecclaw-verify/e89-audit`，EXIT 0）；日志 `C:/Temp/ecclaw-verify/e89/audit-run-e89.txt`（**9,668 B** · `CD0FD1BA98BCD040`）：
  - 几何：**2522×1357**（默认 DPR · **28 张 PNG** = 干净 14 + 有数据 14 · geometryProbes 2）· 与参考几何恒等
  - 顶层：**ok true** / problems [] / error ""
  - `compareCleanVsData`：known **2** · content **10** · bar **2**（`page-chat.png` · `page-help.png`）；`statusBarMask` enabled true · scanned 12 · adapted 0 · **fallback 0** · skipped 0（与参考几何恒等 ⇒ 既不需要适配也不退化为家族外）
  - **内嵌门禁（关键证据）**：out **99/0** `baselineMatch:true` · gui **245/0** `baselineMatch:true`（修复前为 false）· ecom **1574/0/WARN 3** `baselineMatch:true`；三项 exitCode 全 0
  - 产物：`C:/Temp/ecclaw-verify/e89-audit/e36-visual-audit.json`（**69,585 B** · `0AB78E06D6C70DCE`）· `e36-visual-audit.md`（**24,945 B** · `29B3B5D2100821F5`）

## 五、门禁与基线

- 铁律 23：本轮**改了内嵌 GATES 的对照基线值**（不是自测断言数）—— 自测条数无变化 ⇒ 其余基线逐项恒等：e36 985 / 0 · e35 102 / 0 · out 99 / 0 · gui 245 / 0 · ecommerce 1574 / 0 / WARN 3 · L1 探针 110 / 0 · 登记工具 56 / 0 · 差分器 198 / 0（本轮实跑 e36 自测 985/0 + 端到端内嵌三项门禁）。e36 内嵌 gui 基线 **219 → 245** 已在 c46 §一百一十一 登记「基线值 + 变更来源」。
- 其余自测项沿用 E88 同一代码树收盘值（本轮只改了 `e36-visual-audit.cjs` 一行常量，未触碰其它工具）。

## 六、边界与诚实清单

- 改的是**对照列常量**，不改变任何判定逻辑（`strictBaseline` 语义未动）；仅修复报告失真。
- 未跑 L1 全量（条件② 3/5 未触发）；未跑 L0 GUI 回归套件（零产品代码改动、无受影响族）；未跑真站套件；未出包；未起接力链；运行期产物全部落 `C:\Temp\ecclaw-verify\e89\` 与 `e89-audit\`。
- 家族内非参考几何 `adapted > 0` 仍未验（默认几何等同参考几何 ⇒ adapted 0；需 2522×1518 / 2520×1577 等更高屏幕工作区）；**用户未显式勾选选题**（铁律 10 三处标注）；台账数字全部盘上回读。

## 七、证据路径

- 探针 JSON：`C:/Temp/ecclaw-verify/e89/l1-stage-count-e89.json`（3,088 B · `F02EB24C7F440129`）
- 端到端：`C:/Temp/ecclaw-verify/e89-audit/e36-visual-audit.json`（69,585 B · `0AB78E06D6C70DCE`）· `e36-visual-audit.md`（24,945 B · `29B3B5D2100821F5`）· 日志 `C:/Temp/ecclaw-verify/e89/audit-run-e89.txt`（9,668 B · `CD0FD1BA98BCD040`）
- 脚本：`C:/Temp/ecclaw-verify/e89/apply-e89.cjs` · `backfill-e89.cjs`
- 台账：本报告 · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §五十 · `docs/relay/c46-gate-baseline.md` §一百一十一 · `README.md` §5.302 · `task.md` 第三百一十阶段 · 交接卡 `handoff-ecclaw-ecommerce-e89-2026-12-29.md`（仓库根，gitignored）

## 八、入库回执（2026-12-29）

- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：feat(verify) `8f13364`（3 文件：`tools/e36-visual-audit.cjs` + `docs/ecommerce-integration/ec-89-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `4eaf7c6`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e89-2026-12-29.md` 按家规**不入库**。

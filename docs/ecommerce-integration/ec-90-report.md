# E90 报告：家族内参考几何（默认 2522×1357）带 `--interaction` 端到端复核（交互态对照 bar 3 / 未适配提示行 0）（E89 交接卡 §三 推荐候选 1 落地）

- 日期：2026-12-29 · 批次：E90 顺延批次 · 性质：**零代码改动验证轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e88-2026-12-28.md` §三 推荐候选 1「家族内参考几何（默认 2522×1357）带 `--interaction` 端到端」（E89 交接卡沿用）
- 选题口径：用户本轮指令「继续推进 E90 … 如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 采用推荐候选 1；**用户未显式勾选**（按铁律 10 在 README §5.303 / task.md 第三百一十一阶段状态行 / 交接卡 三处标注）。

## 一、背景与目标

- `--interaction` 交互态通道此前只在 E87/E88 的**家族外**几何（DPR=1 · 1440×900）跑过，那两次交互态都出现 `statusBarMask.fallback` 3 条 + `content` 3 条 + Markdown 两处「未适配」提示行（整页降级噪声）；**家族内参考几何 + `--interaction`** 一直没端到端跑过。
- 本轮在默认几何（2522×1357 · 参考几何）带 `--interaction` 跑一次全量端到端，预期：`adapted 0` / `fallback 0`（几何在家族内且等同参考）、交互态 3 处差异应归入「状态条噪声（bar）」而非整页内容差异、Markdown 无逐条「未适配」提示行。

## 二、开工第一步

- **L1 探针**：`node tools/l1-stage-count.cjs --stage=E90 --stage-ordinal=311 --json=C:/Temp/ecclaw-verify/e90/l1-stage-count-e90.json` ⇒ **EXIT 0**（JSON **3,200 B** · sha16 `725F0AB45CEEC485`）：
  - 上次 L1 全量 = E86（序 307 · 122 套 3969/0/5）· 已闭合 **308**（末阶段序 310）
  - 自上次 L1 起已过：已闭合 3（E87 · E88 · E89）+ 在飞 1（E90 · 序 311）= **4 / 5**
  - 条件① **未触发** · 条件② **未触发（4 / 5）** ⇒ **判定：NOT_TRIGGERED ⇒ 本阶段按 L0 受影响族即可**
  - 台账体检：阶段标题 **308** 条 · 序号重复 **2** 组（序 3 / 序 93）· 轮次标题 **10** 条 · 序回退 **47** 处 · 噪声最大序 **228** < 上次 L1 基线序 307 ⇒ `confined`（不影响计数）
  - 本轮零代码改动、无受影响族 ⇒ 未跑 GUI 回归套件、未跑 L1 全量。

## 三、改动

- **零代码改动**：`tools/**` / `src/**` / `electron/**` / `resources/**` 全部未动（`git status --porcelain` 只有本阶段新增的文档）⇒ 无需 `electron-vite build`。
- 否决备选：① 家族内非参考几何 `adapted > 0`（需 2522×1518 / 2520×1577 等更高屏幕工作区，本机屏幕 1463×823 夹住高度，留作后续）；② 真站套件（家规禁用，需单独授权）；③ 改代码让参考目录按几何自适应（过度设计，非缺陷）。

## 四、验证

- **e36 自测**（本轮实跑）：`node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=985 FAIL=0**（EXIT 0）。
- **端到端**（`ECCLAW_SANDBOX=1` · `NODE_PATH=.../node_modules` · 默认几何，无 `ECCLAW_ELECTRON_EXTRA_ARGS` · `node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e90-audit`）⇒ **EXIT 0**；日志 `C:/Temp/ecclaw-verify/e90/audit-run-e90.txt`（**18,311 B** · `620007E113C112BB`）：
  - 几何：**2522×1357**（DPR 1.75 · 屏幕 1463×823 / 工作区 1463×775 · 高度被工作区夹住 `heightClamped:true` · 宽度未夹）· **51 张 PNG** = 主态干净 14 + 主态有数据 14 + 交互态干净 **8**（声明 15 · 7 张因「干净态磁盘无数据」环境豁免）+ 交互态有数据 **15**
  - 几何探针：**4 个分组 / 8 次**（clean · data · interactionClean · interactionData，各 before/after），`pngMatch` 全 true · `consistent:true` · `switches:[]` · `changedGroups:[]`
  - 顶层：**ok true** / problems [] / error ""
  - **主态对照 `compareCleanVsData`**：same 0 · diff 14 · known 噪声 **2**（`page-desktop.png` · `page-packages.png`）· content **10** · statusBar 噪声 **2**（`page-chat.png` · `page-help.png`，差异像素 2431 全落在状态条矩形 `x259–526 × y1330–1349` 内，`outsidePixels:0`）；`statusBarMask` enabled true · scanned **12** · **adapted 0** · **fallback 0** · skipped 0
  - **交互态对照 `compareInteractionCleanVsData`**（本轮核心证据）：same **1**（`page-history-clear-data.png`）· diff **7** · onlyA 0 · onlyB **7**（确认类对话框仅在有数据态出现：auto-history-clear-confirm / auto-issue-delete-confirm / automation-delete-confirm / canvas-export-panel / canvas-export-svg-panel / files-doc-preview / host-replay-detail）· known 噪声 **4**（`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`）· **content 0** · **statusBar 噪声 3**（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`，差异像素 2431 全在矩形内 `outsidePixels:0`）；`statusBarMask` enabled true · scanned **3** · **adapted 0** · **fallback 0** · skipped 0
  - **与 E88 同通道对照（家族外 DPR=1）**：E88 主态 fallback **12** / content 12 / bar 0，交互态 fallback **3** / content 3 / bar 0 + Markdown 两处「未适配」提示行；E90 家族内 fallback 全 **0** / `adapted 0`，同样的 3 张交互态差异被正确归为 bar 噪声、`content` 归 **0** ⇒ 「家族内掩膜直接生效、不退化」得到正面实证
  - Markdown「未适配」提示行：**0 条**（`e36-visual-audit.md` 全文只 L136 图例说明句含该词）
  - 与参考目录对照（`compareDataVsRef` / `compareCleanVsRef` / 交互态两项）：`geometryMismatch:true` ⇒ 降级提示（参考目录为 2520×1577 / 2522×1518，本轮 2522×1357 属外部环境几何差异，不判内容回归）
  - **内嵌门禁**：out **99/0** · gui **245/0** · ecom **1574/0/WARN 3**，三项 **`baselineMatch:true`** 且 exitCode 全 0
  - 产物：`C:/Temp/ecclaw-verify/e90-audit/e36-visual-audit.json`（**143,094 B** · `B7163C27AA32EACF`）· `e36-visual-audit.md`（**32,187 B** · `0C53FE1D2D69BD41`）

## 五、门禁与基线

- 铁律 23：本轮**零代码改动、零断言变更** ⇒ 全部基线逐项恒等：e36 985 / 0（本轮实跑）· e35 102 / 0 · out 99 / 0 · gui 245 / 0 · ecommerce 1574 / 0 / WARN 3 · L1 探针 110 / 0 · 登记工具 56 / 0 · 差分器 198 / 0；e36 内嵌 gui 对照基线保持 245（E89 已登记于 c46 §一百一十一）。
- 未产生任何新的基线变更 ⇒ c46 本节只做验证登记。

## 六、边界与诚实清单

- 未验家族内非参考几何 `adapted > 0`（默认几何等同参考几何 ⇒ adapted 0；需 2522×1518 / 2520×1577 等更高屏幕工作区，本机屏幕 1463×823 高度被夹）。
- 未跑 L1 全量（条件② 4/5 未触发；E91 将达 5/5 触发）；未跑 L0 GUI 回归套件（零代码改动、无受影响族）；未跑真站套件；未出包；未起接力链；运行期产物全部落 `C:\Temp\ecclaw-verify\e90\` 与 `e90-audit\`。
- 交互态干净态 15 张声明中 7 张按工具内置口径豁免（干净态磁盘无数据），非产品缺陷；`onlyB 7` 同为有数据态专属对话框，非回归。
- **用户未显式勾选选题**（铁律 10 三处标注）；台账数字全部盘上回读。

## 七、证据路径

- 探针 JSON：`C:/Temp/ecclaw-verify/e90/l1-stage-count-e90.json`（3,200 B · `725F0AB45CEEC485`）
- 端到端：`C:/Temp/ecclaw-verify/e90-audit/e36-visual-audit.json`（143,094 B · `B7163C27AA32EACF`）· `e36-visual-audit.md`（32,187 B · `0C53FE1D2D69BD41`）· 日志 `C:/Temp/ecclaw-verify/e90/audit-run-e90.txt`（18,311 B · `620007E113C112BB`）
- 脚本：`C:/Temp/ecclaw-verify/e90/apply-e90.cjs` · `backfill-e90.cjs` · `read-e90.cjs` / `read-e90b.cjs` / `read-e90c.cjs`
- 台账：本报告 · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §五十一 · `docs/relay/c46-gate-baseline.md` §一百一十二 · `README.md` §5.303 · `task.md` 第三百一十一阶段 · 交接卡 `handoff-ecclaw-ecommerce-e90-2026-12-29.md`（仓库根，gitignored）

## 八、入库回执（2026-12-29）

- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) f368168（2 文件：`docs/ecommerce-integration/ec-90-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) 7603abc（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e90-2026-12-29.md` 按家规**不入库**。

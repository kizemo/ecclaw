# E88 报告：跨几何交互态端到端（DPR=1 家族外通道，带 `--interaction`）—— 交互态对照同样 `statusBarMask.fallback` 3 条 + Markdown 未适配提示行（E87 交接卡 §三 推荐候选 1 落地）

- 日期：2026-12-28 · 批次：E88 顺延批次 · 性质：**验证 + 台账轮**（零代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e87-2026-12-28.md` §三 推荐候选 1「跨几何交互态端到端」
- 选题口径：用户本轮指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 采用 E87 交接卡 §三 推荐候选 1；**用户未显式勾选**（按铁律 10 在 README §5.301 / task.md 第三百零九阶段状态行 / 交接卡 三处标注）。

## 一、背景与目标

- E87 已用沙箱启动器 `ECCLAW_ELECTRON_EXTRA_ARGS=--force-device-scale-factor=1` 在真实 Electron 上完成跨几何（家族外 1440×900）**主态**端到端，但未带 `--interaction`，交互态对照为空。
- 本轮复用同一透传开关补跑 `--interaction`，验证**交互态对照**在家族外同样 `statusBarMask.fallback` 非空 + Markdown 两个对照段都出现「未适配」提示行，且 `ok` / `problems` 不被改写；落五份台账并三段序列入库。

## 二、开工第一步

- **push 仍未完成**：`git push origin main` ⇒ `schannel: failed to receive handshake`（exit 128）；`git rev-list --left-right --count origin/main...HEAD` = `0 7`（E86 4 个 + E87 3 个本地 commit 待补推）。
- **L1 探针**：`node tools/l1-stage-count.cjs --stage=E88 --stage-ordinal=309` ⇒ **EXIT 0**（JSON **2,976 B** · sha16 `9AF5B0266470F9B2` · `C:/Temp/ecclaw-verify/e88/l1-stage-count-e88.json`）：
  - 上次 L1 全量 = **E86**（序 307 · 122 套 3969/0/5）· 已闭合 **306** 个阶段（末阶段序 308）
  - 自上次 L1 起已过：已闭合 1（E87）+ 在飞 1（E88 · 序 309）= **2 / 5**
  - 条件① **未触发** · 条件② **未触发（2 / 5）** ⇒ **判定：未触发 ⇒ 本阶段按 L0 受影响族即可**
  - 台账体检：阶段标题 **306** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 上次 L1 基线序 307 ⇒ 不影响计数（实测））
  - 本轮零代码改动（仅新增报告 + 台账）⇒ 无受影响族，未跑 GUI 回归套件、未跑 L1 全量。

## 三、方案与改动

- **改动明细**：**零代码改动**（无产品代码、无工具代码变更）；仅新增本报告 + 五份台账。架构/参数沿用 E87 的 `tools/start-sandbox-electron.ps1`（`ECCLAW_ELECTRON_EXTRA_ARGS` 原样透传，未设时命令行逐字不变）。
- 否决备选：① 家族内 `adapted > 0`（需更高屏幕工作区 / 改显示设置 ⇒ 需用户授权，不在本轮）；② 真站套件（需用户单独授权，家规禁用）；③ 只改文档空过（放弃可本地验证的交互态补验）。

## 四、真实跨几何交互态端到端取证（本轮已跑）

- 命令：`ECCLAW_SANDBOX=1` · `ECCLAW_ELECTRON_EXTRA_ARGS=--force-device-scale-factor=1` · `NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules` · `node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e88-audit`（默认仓内 electron）；日志 `C:\Temp\ecclaw-verify\e88\audit-run-e88.txt`（**15,572 B** · `B7B1A0120E2D8A48`）。
- 几何（真机回读）：DPR **1** · 屏幕 2560×1440 / 工作区 2560×1356 CSS · 内视口 **1440×900** · **51 张 PNG**（干净 14 + 有数据 14 + 交互干净 8 + 交互有数据 15）全部 **1440×900** · geometryProbes **4**（干净态 / 有数据态 / 交互干净态 / 交互有数据态 各 before/after 汇总）· 参考几何 2522×1357 与家族（宽 2520–2522 × 高 1355–1577）之外。
- 顶层：**ok true** / problems [] / error "" / knownNoiseHit true / statusBarMaskEnabled true / statusBarMaskHit false。
- **主态对照**（`compareCleanVsData`）：known 2 · content 12 · bar 0 · 几何变化 0；`statusBarMask` enabled true · scanned 12 · adapted 0 · **fallback 12**（reason 全 `geometry-outside-family`，1440×900）· skipped 0。
- **交互态对照**（`compareInteractionCleanVsData`）：known **4** · content **3** · bar 0 · 几何变化 0；`statusBarMask` enabled true · scanned **3** · adapted 0 · **fallback 3**（reason 全 `geometry-outside-family`，1440×900）：`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png` · skipped 0。⇒ 三张纯状态条页在家族外从「适配命中」退化为「fallback + 按基础矩形判定」，落回 content（与 E63 口径一致：只提示、不改 ok、不写 problems）。
- Markdown（`e36-visual-audit.md` **31,372 B** · `165C55577DE2A4DF`）：**两处**「⚠ 状态条矩形掩膜未适配（E63…）」提示行 —— 第 **62** 行（主态 12 页）与第 **71** 行（交互态 3 页）；`ok` / `problems` 未被改写。
- 内嵌门禁（本次运行 exit 0）：out **99/0**（baselineMatch true）· gui **245/0**（e36 内嵌基线仍写 219 ⇒ baselineMatch false，fail 0，既有工具侧基线陈旧，非本轮引入）· ecom **1574/0/WARN 3**（baselineMatch true）。

## 五、门禁与基线

- 本轮零代码改动 ⇒ 无新增/修改断言 ⇒ **门禁计数基线无变更**；未重跑其余自测（e36 985/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0/WARN 3 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0 与 E87 同一代码树收盘值）。本次端到端内嵌门禁已实跑 out 99/0 · gui 245/0 · ecom 1574/0/WARN 3 全部 exit 0。

## 六、边界与诚实清单

- 只验「家族外 fallback」分支；**未验**家族内 `adapted > 0`（2522×1518 / 2520×1577，需更高屏幕工作区或改显示设置，需用户授权）。
- 未跑 L1 全量（探针条件② 2/5 未触发）；未跑 L0 GUI 回归套件（零代码改动、无受影响族）；未跑真站套件；未出包；未起接力链；运行期产物全部落 `C:\Temp\ecclaw-verify\e88\` 与 `C:\Temp\ecclaw-verify\e88-audit\`。
- **push 未完成**（代理下 SSL 握手失败 exit 128）：E86 4 + E87 3 + 本轮 commit 待网络恢复后 `git push origin main`。
- 用户未显式勾选选题（铁律 10 三处标注）；台账数字全部盘上回读；e36 内嵌 gui 基线 219 陈旧为既有问题（未修，本轮不改代码）。

## 七、证据路径

- 探针 JSON：`C:/Temp/ecclaw-verify/e88/l1-stage-count-e88.json`（2,976 B · `9AF5B0266470F9B2`）
- 端到端：`C:/Temp/ecclaw-verify/e88-audit/e36-visual-audit.json`（**138,296 B** · `5D620086FB854EE6`）· `e36-visual-audit.md`（**31,372 B** · `165C55577DE2A4DF`）· 日志 `C:/Temp/ecclaw-verify/e88/audit-run-e88.txt`（**15,572 B** · `B7B1A0120E2D8A48`）
- 脚本：`C:/Temp/ecclaw-verify/e88/apply-e88.cjs` · `backfill-e88.cjs`
- 台账：本报告 · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十九 · `docs/relay/c46-gate-baseline.md` §一百一十 · `README.md` §5.301 · `task.md` 第三百零九阶段 · 交接卡 `handoff-ecclaw-ecommerce-e88-2026-12-28.md`（仓库根，gitignored）

## 八、入库回执（2026-12-28）

- **入库回执（2026-12-28）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败 exit 128；E86 4 + E87 3 + E88 3 commit 待网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：docs(verify) `c08b956`（2 文件：`docs/ecommerce-integration/ec-88-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `334100e`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e88-2026-12-28.md` 按家规**不入库**。

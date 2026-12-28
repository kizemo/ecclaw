# E87 报告：跨几何端到端实跑 —— 沙箱启动器透传 Electron 参数 + DPR=1 家族外几何验证 statusBarMask.fallback 与 Markdown 未适配提示行（E86 交接卡 §三 推荐候选 1 落地）

- 日期：2026-12-28 · 批次：E87 顺延批次 · 性质：**工具侧改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e86-2026-12-28.md` §三 推荐候选 1（= E76 候选 3「跨几何端到端」）
- 选题口径：用户本轮指令「继续推进 E87…选题取 handoff §三 推荐候选 1，用户未显式勾选」⇒ 按 `AGENTS.md` 铁律 10 在 README §5.300 / task.md 第三百零八阶段状态行 / 交接卡 **三处**标注「用户未显式勾选」。

## 一、背景与目标

- E76 候选 3 自 E77 起被连续多轮以「需改环境（真机 / 多分辨率）」搁置；其验收判据（E70–E74 交接卡候选口径）：「把窗口 / 屏幕几何切到 2522×1518 或 2520×1577 验证 `statusBarMask.adapted > 0`；或切到家族外（如 DPR 变化）验证 `statusBarMask.fallback` 非空 + Markdown 未适配提示行」。
- 本机屏幕工作区 1463×775 CSS、DPR 1.75 ⇒ 窗口被工作区夹成 1441×775 CSS → PNG 2522×1357（参考几何）；不扰动用户显示设置的前提下无法切到 2522×1518 / 2520×1577。故采用「或」分支：**DPR 变化**（Electron `--force-device-scale-factor=1`）让真实窗口以 1440×900 渲染（几何家族外）。
- 阻碍：沙箱启动器 `tools/start-sandbox-electron.ps1` 的 Electron 命令行固定，不接受额外 Chromium 开关 ⇒ 加一个**可选**环境变量 `ECCLAW_ELECTRON_EXTRA_ARGS` 原样透传（未设时命令行逐字不变）。
- 目标：真实 Electron 实例上以 DPR=1 跑 `e36-visual-audit` 端到端；核对 `statusBarMask.fallback` 非空且 reason = `geometry-outside-family`、Markdown 出现「未适配」提示行、`ok` / `problems` 不被改写；落五份台账并三段序列入库。

## 二、开工第一步

- **push 仍未完成**：`git push origin main` ⇒ `fatal: unable to access ... schannel: failed to receive handshake, SSL/TLS connection failed`（exit 128）；`git rev-list --left-right --count origin/main...HEAD` = `0 4`（E86 的 4 个本地 commit 仍待补推）。
- **L1 探针**：`node tools/l1-stage-count.cjs --stage=E87 --stage-ordinal=308` ⇒ **EXIT 0**（JSON **2,860 B** · sha256 前 16 `8DF853D1FA1D97E1` · `C:/Temp/ecclaw-verify/e87/l1-stage-count-e87.json`）：
  - 上次 L1 全量 = **E86**（序 307 · 122 套 3969/0/5）· 已闭合 **305** 个阶段（末阶段序 307）
  - 条件① **未触发**（共享契约零改动）· 条件② **未触发（1 / 5）** ⇒ **判定：未触发 ⇒ 本阶段按 L0 受影响族即可**
  - 台账体检：阶段标题 **305** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 上次 L1 基线序 307 ⇒ 不影响计数（实测））
  - 本轮零产品代码改动、仅改沙箱启动器（`tools/`）⇒ 无受影响族，未跑 GUI 回归套件、未跑 L1 全量。

## 三、方案对比与裁决

| 方案 | 做什么 | 取舍 |
|---|---|---|
| A | 改系统显示分辨率 / DPI，或改产品窗口尺寸（`electron/main/index.ts`） | **否决**：扰动用户桌面环境；且改 `electron/main/index.ts` 触发条件① 要求跑 L1 全量 |
| **B（采纳）** | 启动器加可选 `ECCLAW_ELECTRON_EXTRA_ARGS` 透传；真实 Electron 以 `--force-device-scale-factor=1` 起沙箱实例跑 e36-visual-audit | 不碰产品代码、不碰显示设置；真实渲染管线端到端走家族外分支；未设环境变量时行为逐字不变 |
| C | 仅用离线夹具 / 合成 PNG 复核 | **否决**：E61/E62/E63 已有该类离线覆盖，不是「端到端」 |

**裁决**：取 B。

## 四、改动明细

`tools/start-sandbox-electron.ps1`（**6,125 B** · 94 行 · sha256 前 16 `0B4A2CACE2956D7A` · 纯 LF 无 BOM 保持原状）：在 `--user-data-dir` 拼接之后、`CreateProcess` 之前新增 3 行（2 行注释 + 1 行判断；numstat +3/-0）：

```powershell
if ($env:ECCLAW_ELECTRON_EXTRA_ARGS) { $cmd += ' ' + $env:ECCLAW_ELECTRON_EXTRA_ARGS }
```

未设该环境变量 ⇒ Electron 命令行与从前往后逐字一致。零产品代码改动、零新增 npm 依赖。

## 五、真实跨几何端到端取证（本轮已跑）

- 命令：`ECCLAW_SANDBOX=1` · `ECCLAW_ELECTRON_EXTRA_ARGS=--force-device-scale-factor=1` · `NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules` · `node tools/e36-visual-audit.cjs --out C:/Temp/ecclaw-verify/e87-audit`（默认仓内 electron；未带 `--interaction`）；端到端日志 `C:\Temp\ecclaw-verify\e87\audit-run-e87.txt`（8,499 B · `D843B9BB93F2E54E`）。
- 几何探针（真机回读）：DPR **1** · 屏幕 2560×1440 / 工作区 2560×1356 CSS · 内视口 **1440×900** · PNG **1440×900**（pngMatch true · 窗口未被工作区夹住）· 28 张 PNG（干净态 14 + 有数据态 14）全部 1440×900 · geometryProbeCount **4** · geometrySwitchCount **0**。与参考几何 2522×1357 及已知几何家族（宽 2520–2522 × 高 1355–1577）均不相交 ⇒ **家族外**。
- 顶层：**ok true** / problems [] / error "" / knownNoiseHit true / statusBarMaskEnabled true / statusBarMaskHit false。
- 干净态 vs 有数据态（`compareCleanVsData`）：known 2 · content 12 · bar 0 · 几何变化 0；`statusBarMask`：enabled true · scanned 12 · adapted 0 · **fallback 12**（reason 全为 `geometry-outside-family`，width 1440 / height 900）· skipped 0。
- Markdown（`e36-visual-audit.md` **24,579 B** · `9AE61B88798D2779`）第 38 行出现「⚠ 状态条矩形掩膜未适配（E63：几何家族外，按基础矩形 y1330–1349 × x259–526 判定，只提示）：page-automation.png …」逐条列出 12 页；`ok` / `problems` 未被改写。
- 内嵌门禁（本次运行）：out 99/0（baselineMatch true）· gui 245/0 · ecom 1574/0/WARN 3（baselineMatch true）。注：e36 工具内嵌 gui 基线写 219 而实际 245（E81 把 gui 自测 219 → 245 后内嵌基线未同步）⇒ baselineMatch false，但 fail=0 且不计 problems —— 既有工具侧基线陈旧，非本轮引入，本轮未改。

## 六、自测与门禁（全部 exit 0，与 E86 基线逐项恒等）

e36 **985 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 / WARN 3** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** —— 本轮无新增断言 ⇒ 门禁计数基线无变更。

## 七、边界与诚实清单

- 只验「或」分支（家族外 fallback + Markdown 未适配提示行）；**未验**「家族内 adapted > 0」（2522×1518 / 2520×1577）—— 需更高屏幕工作区，本机工作区高 775 CSS，未改显示设置。
- 本轮端到端未带 `--interaction`（交互态对照为空），只验干净态 vs 有数据态 12 对。
- 探针判定未触发 ⇒ 未跑 L1 全量；未跑 L0 GUI 回归套件（零产品代码改动、无受影响族）；未跑真站套件（`phase3s` / `phase3q`）；未出包；未起接力链；运行期产物全部落 `C:\Temp\ecclaw-verify\e87\` 与 `C:\Temp\ecclaw-verify\e87-audit\`。
- **push 未完成**（代理下 SSL 握手失败 exit 128）：E86 的 4 个 commit + 本轮的 commit 均待网络恢复后 `git push origin main`。
- 用户未显式勾选选题（铁律 10 三处标注）；台账数字全部盘上回读。

## 八、证据路径

- 探针 JSON：`C:/Temp/ecclaw-verify/e87/l1-stage-count-e87.json`（2,860 B · `8DF853D1FA1D97E1`）· stdout `C:/Temp/ecclaw-verify/e87/probe-e87.txt`
- 端到端产物：`C:/Temp/ecclaw-verify/e87-audit/e36-visual-audit.json`（67,890 B · `0AA80968C30D438A`）· `e36-visual-audit.md`（24,579 B · `9AE61B88798D2779`）· 日志 `C:/Temp/ecclaw-verify/e87/audit-run-e87.txt`（8,499 B · `D843B9BB93F2E54E`）
- 脚本：`C:/Temp/ecclaw-verify/e87/apply-e87.cjs` · 改前 ps1 见 git 历史
- 台账：本报告 · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十八 · `docs/relay/c46-gate-baseline.md` §一百零九 · `README.md` §5.300 · `task.md` 第三百零八阶段 · 交接卡 `handoff-ecclaw-ecommerce-e87-2026-12-28.md`（仓库根，gitignored）

## 九、入库回执（2026-12-28）

- **入库回执（2026-12-28）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败 exit 128；E86 4 commit + E87 3 commit 待网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) `25c0ddb`（3 文件：`tools/start-sandbox-electron.ps1` + `docs/ecommerce-integration/ec-87-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `203c463`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e87-2026-12-28.md` 按家规**不入库**。

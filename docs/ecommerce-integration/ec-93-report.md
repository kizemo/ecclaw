# E93 报告：家族内非参考几何（2522×1518）下 e36 视觉审计掩膜适配通道端到端实测 —— `adapted > 0` 且 `fallback = 0` 的首次成文（E92 交接卡 §三 候选 1 落地）

- 日期：2026-12-29（探针 `generated_at` 为 `2026-12-29T01:16:20.118Z`，UTC 与本地同日）· 批次：E93 顺延批次 · 性质：**零代码改动验证轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e92-2026-12-29.md` §三 候选 1「家族内非参考几何 `adapted > 0` 端到端（2522×1518 / 2520×1577，需更高屏幕工作区）」
- 选题口径：用户本轮指令「继续推进 E93：授权在更高屏幕几何下做适配端到端实测，按家规八步法走完并推送」⇒ 候选项 1 **已获用户显式授权**（本轮在更高屏幕几何下做家族内非参考几何的适配端到端实测）；候选项 2（真站套件 `phase3s` / `phase3q`，家规禁用）**未选、未自启**。

## 一、背景与目标

- E92（序 313）判定探针 NOT_TRIGGERED（1/5）后计数器继续累加；E93 在飞为第 2 个阶段 ⇒ 探针条件② = 2/5，仍不触发 L1 全量。
- 已有两条端到端证据链互补但**中间缺一格**：E88 已在**家族外**几何（DPR=1 / 1440×900）跑通端到端，留下 `statusBarMask.fallback` 12（主态）/ 3（交互态）；E90 已在**家族内参考几何**（2522×1357）跑通端到端，`adapted` 0 / `fallback` 0（参考几何无需适配）。**E90 未覆盖的分支** = 家族内但**非参考**的几何（高度落在家族区间 1355–1577 内、但与参考 2522×1357 不同）⇒ 该分支按设计应走**适配**（`geometryAdapted: true`）而不是**退化**（`geometryFallback: true` / `geometry-outside-family`）。
- 本轮目标：① 跑探针确认 L1 判定；② 在**用户显式授权**的更高屏幕几何下，把显示模式临时切到 2560×1600@60（**保持 175% 显示缩放** ⇒ DPR 恒 1.75），使工作区高度 775 → 867 CSS px、窗口 PNG 变为 2522×1518（家族内、非参考几何）；③ 跑 e36 视觉审计 `--interaction` 端到端，取证「掩膜 `adapted > 0` 且 `fallback = 0`」；④ 零代码改动、不改历史台账。

## 二、开工第一步

- **L1 探针**：`node tools/l1-stage-count.cjs --stage=E93 --stage-ordinal=314 --json=C:/Temp/ecclaw-verify/e93/l1-stage-count-e93.json` ⇒ **EXIT 0**（JSON **3,143 B** · sha16 `5CAEF3BB7B727527` · generated_at `2026-12-29T01:16:20.118Z`）：
  - `last_l1_run`：**E91**（序 312 · date 2026-12-28 · 122 套 · pass 3969 / fail 0 / skip 5）
  - `stages`：`closed_total` **311** · `max_ordinal` **313**
  - `count`：`closed_since_last_l1` **1**（E92 已闭合，序 313 · task.md 行 6482）+ `in_flight` **1**（E93 序 314）= `effective` **2 / 5**（阈值 5）
  - 条件①（契约 / 主进程 / preload 三文件 `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` 自上次 L1 以来有改动）**未触发**（`changed:[]` · `triggered:false` · `git_status:"ok"`）
  - 条件②（累计阶段数达阈值）**未触发**（`count:2` · `closed_count:1` · `in_flight_count:1` · `triggered:false`）
  - 判定 **`NOT_TRIGGERED`** ⇒ 按 L0 受影响族即可；本轮零代码改动 ⇒ 无受影响族 ⇒ 不跑 GUI 回归套件、不跑 L1 全量
  - `ledger_audit`：`total` **311** 条 · `duplicateOrdinals` **2** 组（序 93：行 **2254**「第九十三阶段第二轮（2026-11-20）：画布平移/框选双模式（H / V）✅」/ 行 **2273**「第九十三阶段第一轮（2026-11-20）：画布控件条（自绘缩放 + fit-to-selection + 视图三态）✅」· 序 3：行 **3379**「第三阶段必做 2（2026-11-01 深夜）已完成」/ 行 **3460**「第三阶段必做 1（2026-11-01 夜）已完成 —— 能力目录喂给 Agent（路线 A）」）· `descents` **47** 处（`descentMaxOrdinal` 99）· `roundHeadings` **10** 条（`roundMaxOrdinal` 228）· `duplicateMaxOrdinal` 93 · `noiseMaxOrdinal` **228**
  - `ledger_noise`：`baselineOrdinal` **312** · `noiseMaxOrdinal` 228 · `confined:true` · `verdict:"confined"` ⇒ 噪声最大序 228 < 上次 L1 基线序 312，不影响计数
  - `gaps` 4 段：E31→E77 **45**（ord 252→298）· E77→E81 **3**（298→302）· E81→E86 **4**（302→307）· E86→E91 **4**（307→312）

## 三、端到端实测（本轮核心动作）

1. **显示模式切换（用户已授权的运行期副作用）**：`ChangeDisplaySettings`（flags=1 `CDS_UPDATEREGISTRY|CDS_GLOBAL` 持久化）把主显示由 **2560×1440@59** 切到 **2560×1600@60** ⇒ **rc=0**（`before-mode=2560x1440@59` → `set rc=0` → `after-set=2560x1600@60`）。
   - **显示缩放保持 175% 不动** ⇒ DPR 恒 **1.75**（只改物理分辨率，不改缩放 ⇒ 不影响既有几何口径的 DPR 因子）。
   - 运行期每 **15 s** 采样一次 `mid-mode`，共 **29** 次采样**全部**为 `2560x1600@60`（全程无漂移）⇒ 审计窗口内显示模式稳定。
   - 几何效果：CSS 宽 **1463**（不变）· 工作区高 **775 → 867** CSS px（+92）⇒ 窗口 PNG 由参考几何 2522×1357 变为 **2522×1518**（**家族内、非参考几何**：宽 2522 ∈ [2520,2522]、高 1518 ∈ [1355,1577]）。
2. **审计运行**：`ECCLAW_SANDBOX=1` · `NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules` · `node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e93-audit`
   - `startedAt` **2026-12-29T01:49:05.509Z** · `finishedAt` **2026-12-29T01:56:06.122Z**（耗时约 7 分 1 秒）
   - 判定 **`ok=true` · `problems:[]` · `error:""`**
   - **内嵌门禁三项 `baselineMatch` 全 `true`**：`out` 99 / 0 / WARN 0（3,100 ms）· `gui` 245 / 0 / WARN 0（20,889 ms）· `ecom` 1574 / 0 / **WARN 3**（70,967 ms）
   - 几何自检：内视口 **1441×867** CSS · 外框 1454×874 · 屏幕 1463×915 / 工作区 1463×867 · DPR **1.75** ⇒ 期望 PNG **2522×1518** · 实测 PNG **2522×1518** ⇒ `pngMatch:true` · `widthClamped:false` · `heightClamped:true`（窗口仍被工作区夹住，符合预期）· 探针 **8** 次 / **4** 组（干净 / 有数据 / 交互干净 / 交互有数据），4 组 `changed` 全 `false`（几何无漂移）
   - 截图 **51 张**（全部 2522×1518）：干净 14 · 有数据 14 · 交互干净 8 · 交互有数据 15
   - 与参考目录对比因几何不一致 ⇒ 降级提示（`downgraded:true`）：`compareDataVsRef` diff 14 / `diffGeometryChanged` 14 · `compareCleanVsRef` diff 11 / `diffGeometryChanged` 11（`onlyA` 3 张：`page-host-replay` · `page-host-summary-block` · `page-host-summary`）⇒ 按工具口径**只作降级提示，不作内容回归判定**

## 四、掩膜适配计数（核心证据：`adapted > 0` 且 `fallback = 0`）

六个对照口径逐项（数值盘上回读）：

| 对照口径 | knownNoiseRegionMask scanned / protected / **adapted** | statusBarMask scanned / **adapted** / fallback |
| --- | --- | --- |
| `compareCleanVsData`（干净态 vs 有数据态） | 2 / 2 / **2** | 12 / **12** / **0** |
| `compareDataVsRef`（有数据态 vs 参考目录） | 0 / 0 / 0 | 0 / 0 |
| `compareCleanVsRef`（干净态 vs 参考目录） | 0 / 0 / 0 | 0 / 0 |
| `compareInteractionCleanVsData`（交互态 · 干净 vs 有数据） | 3 / 4 / **3** | 3 / **3** / **0** |
| `compareInteractionDataVsRef`（交互态 · 有数据 vs 参考） | 1 / 1 / **1** | 1 / **1** / **0** |
| `compareInteractionCleanVsRef`（交互态 · 干净 vs 参考） | 1 / 1 / **1** | 0 / 0 |

- **adapted 条目合计 23**；**fallback 全口径 0** · **escaped 0** · **skipped 0**（`knownNoiseRegionEscaped:false`）。
- 状态条矩形在非参考几何下自动由基础矩形 **y1330–1349 × x259–526** 适配为 **y1491–1510 × x259–526**（每条 detail 均 `geometryAdapted:true` · `geometryFallback:false`）⇒ 家族判定按设计生效（`tools/e36-visual-audit.cjs` 行 167 参考几何 2522×1357 · 行 168 家族 宽 2520–2522 × 高 1355–1577 · 行 494 `classifyStatusBarMask`）。
- **knownNoiseRegionMask adapted 逐条样本**（`outsidePixels:0` · `withinRegions:true` ⇒ 差异全部落在已知噪声区内）：
  - `compareCleanVsData`：`page-desktop.png`（diff **2,657** px · covered 2,657 · 命中「时钟」x137–215×y402–425 = 226 px + 「底部状态条」x259–526×y1491–1510 = 2,431 px）· `page-packages.png`（diff **27,005** px · covered 27,005 · 命中「端口号文字」422 + 「左侧包列表行带」13,967 + 「滚动条」1,862 + 「演示平台包卡片行」8,323 + 「底部状态条」2,431）
  - `compareInteractionCleanVsData`：`page-automation-editor-invalid.png` 与 `page-automation-editor.png`（各 **3,096** px · 命中「用户数据目录路径串」x1226–1548×y120–146）· `page-wb-menu.png`（**2,713** px · 命中「时钟」282 + 「底部状态条」2,431）；另有 `page-packages-probe.png` 走 `wholePage`（reason `declared-whole-page`）
  - `compareInteractionDataVsRef`：`page-wb-menu.png`（**2,587** px · 命中「问候语」1,343 + 「时钟」974 + 「日期星期」270）
  - `compareInteractionCleanVsRef`：`page-wb-menu.png`（**2,632** px · 同上三区）
- **statusBarMask adapted 逐条要点**：
  - `compareCleanVsData` 12 项全部 `geometryAdapted:true`（几何 2522×1518 · 矩形 y1491–1510）：其中 `page-chat.png` 与 `page-help.png` 差异像素 **全部落在矩形内**（diff 2,431 = inside 2,431 · outside 0 · `withinRect:true`）⇒ 记为状态条噪声（`diffStatusBarNoise` 2 张）；其余 10 张含页面内容差异（outside > 0）⇒ 仍计入 `diffContent`（内容回归提示），未被误判成状态条噪声
  - `compareInteractionCleanVsData` 3 项（`page-chat-side` · `page-help-search` · `page-settings-search`）：diff 2,431 = inside 2,431 · outside 0 · `withinRect:true` ⇒ 状态条噪声
  - `compareInteractionDataVsRef` 1 项（`page-automation-delete-confirm.png`）：diff **423,105** · inside **0** · outside 423,105 · `withinRect:false` ⇒ 矩形适配生效但差异不在状态条 ⇒ 同时落入 `diffContent`（判为内容差异，非误报为状态条噪声）
- **与历史分支对照（补齐 E90 未覆盖格）**：E88（家族外 1440×900）`statusBarMask.fallback` 12 / 3 且 Markdown 出现「未适配」提示行；E90（家族内**参考** 2522×1357）`adapted` 0 / `fallback` 0；**本轮（家族内**非参考** 2522×1518）`adapted` 23 / `fallback` 0** ⇒ 家族内非参考几何走**适配**通道的设计得到实测确认。
- Markdown 报告 `C:/Temp/ecclaw-verify/e93-audit/e36-visual-audit.md`（**32,312 B** / 157 行 · sha16 `CEB5495551470FDE`）中「未适配」提示行仅 **1** 条（L140），系 **E63 的说明性条目**（描述家族外退化可见性），**非本轮 fallback 告警**（本轮 fallback = 0）。

## 五、改动

- **零代码改动**：`tools/**` / `src/**` / `electron/**` / `resources/**` 全部未动 ⇒ 无需 `electron-vite build`；**不改显示缩放**（175% 保持）· 不改产品逻辑 · 不改工具逻辑。
- 运行期副作用：显示模式由 2560×1440@59 临时切至 2560×1600@60（**程序化还原失败，当前仍为 2560×1600@60**，详见 §八）。
- 入库改动仅 5 份文档台账：新增 `docs/ecommerce-integration/ec-93-report.md`；追加 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §五十四；追加 `docs/relay/c46-gate-baseline.md` §一百一十五；`README.md` §5.306 + 索引行改截至 §5.306；`task.md` 第三百一十四阶段。`docs/relay/l1-full-runs.json` **未变**（本轮未跑 L1，无跑批器自动登记）。
- 否决备选：① 真站套件 `phase3s` / `phase3q`（家规禁用，需单独授权）；② 改显示缩放以制造几何（会改 DPR 口径且影响用户日常观感）；③ 改工具代码硬编码 1518 高度或放宽家族区间（属掩盖缺陷，且本轮零代码口径）。

## 六、验证

- **e36 自测**（本轮实跑）：`node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=985 FAIL=0**（EXIT 0 · 日志 `C:/Temp/ecclaw-verify/e93/e36-selftest.txt` 19 B · sha16 `59C650A6187F5F85`）。
- **端到端审计**（本轮实跑）：EXIT 0 · `ok=true` · `problems:[]` · `error:""` · 内嵌门禁三项 `baselineMatch` 全 `true`（out 99/0 · gui 245/0 · ecom 1574/0/WARN 3）。
- **探针**：EXIT 0（JSON 3,143 B · `5CAEF3BB7B727527`），判定 `NOT_TRIGGERED`（2/5）。
- 本轮未跑 GUI 套件 / 未跑 L1 全量（判定 NOT_TRIGGERED 且无受影响族）。

## 七、门禁与基线

- 铁律 23：本轮**零代码改动、零断言变更** ⇒ 全部基线逐项恒等：e36 **985 / 0**（本轮实跑）· e35 102 / 0 · out **99 / 0**（端到端内嵌实跑）· gui **245 / 0**（端到端内嵌实跑）· ecommerce **1574 / 0 / WARN 3**（端到端内嵌实跑）· L1 探针 110 / 0 · 登记工具 56 / 0 · 差分器 198 / 0。
- `docs/relay/l1-full-runs.json` 未变（仍 5 条，尾条 E91 · 序 312 · 122 套 3969/0/5）⇒ 下次 L1 基线不变 = E91；预计 E94（序 315）探针条件② 为 **3 / 5**。
- c46 §一百一十五 只做本轮验证登记与掩膜适配计数成文。

## 八、边界与诚实清单

- **显示模式未还原（须如实交代）**：当前主显示仍为 **2560×1600@60**（原始 **2560×1440@59**）。程序化还原已尝试并全部失败：① `ChangeDisplaySettings` / `ChangeDisplaySettingsEx` 全变体（flags 0 与 1 · 枚举模式 109/110（2560×1440@59/@60）· 当前模式 · `CDS_TEST` · 1920×1080 · `Ex` 版）一律 rc=**-1**（`DISP_CHANGE_FAILED`）；② `SetDisplayConfig` 两版（第一版标志位有误、第二版修正标志位后仍以 **0xC0000005** 崩溃，已停止重试，避免崩溃风险）；③ UI Automation（设置窗口在用户会话可见但仅暴露 **7** 个后代、combos=0，分辨率下拉框未暴露）；④ `computer_*` 桌面控制（运行于独立后台桌面，看不到用户会话里的设置窗口）。**缓解事实**：NVIDIA 驱动持久化推荐模式仍写 **2560×1440**（`HKLM\SYSTEM\CurrentControlSet\Control\Video\{5E327794-615B-11F1-9D3C-806E6F6E6963}\0000` 的 `NV_R&T` = `R&T0000=2560,1440,*,144,*,BNQ7F45,OEM,...`，**不含 2560×1600**）⇒ **重启或重新登录后自动回落**；或可在已打开的「设置 → 系统 → 显示 → 显示分辨率」手动选 2560×1440。**该副作用由用户本轮显式授权产生，不自行扩大范围**。
- 未跑 L0 受影响族（零代码改动 ⇒ 无受影响族）；未跑 L1 全量（未触发）；未跑真站套件 `phase3s` / `phase3q`（家规禁用）；未出包；未起接力链；运行期产物全部落 `C:\Temp\ecclaw-verify\e93` 与 `C:\Temp\ecclaw-verify\e93-audit`。
- 与参考目录的两组对比因几何不一致而**降级**（`compareDataVsRef` / `compareCleanVsRef` 的 `downgraded:true`）⇒ 其 `diffContent` 不作内容回归判定；本轮内容侧结论只取同几何对照（`compareCleanVsData` · `compareInteractionCleanVsData` · `compareInteractionDataVsRef` · `compareInteractionCleanVsRef`）。
- 未改产品代码 / 工具代码 / 显示缩放；未改历史台账条目（只追加）。
- 台账数字全部盘上回读（探针 JSON、审计 JSON / Markdown、截图目录计数、显示模式记录文件）。

## 九、证据路径

- 探针 JSON：`C:/Temp/ecclaw-verify/e93/l1-stage-count-e93.json`（3,143 B · `5CAEF3BB7B727527`）
- e36 自测日志：`C:/Temp/ecclaw-verify/e93/e36-selftest.txt`（19 B · `59C650A6187F5F85`）
- 显示模式记录：`C:/Temp/ecclaw-verify/e93/display-mode-e93.txt`（before 2560x1440@59 · set rc=0 · after-set 2560x1600@60 · mid-mode 采样 29 次恒 2560x1600@60 · restore rc=-1 · final 2560x1600@60）
- 审计 JSON：`C:/Temp/ecclaw-verify/e93-audit/e36-visual-audit.json`（145,522 B / 4,725 行 · `649D131C71E8371F`）
- 审计 Markdown：`C:/Temp/ecclaw-verify/e93-audit/e36-visual-audit.md`（32,312 B / 157 行 · `CEB5495551470FDE`）
- 截图 51 张（全部 2522×1518）：`C:/Temp/ecclaw-verify/e93-audit/e36-audit-clean-shots`（14）· `e36-audit-data-shots`（14）· `e37-audit-interaction-clean-shots`（8）· `e37-audit-interaction-data-shots`（15）
- 脚本：`C:/Temp/ecclaw-verify/e93/run-e93-audit2.ps1`（4,788 B · `A07860464898328B`）· `collect-e93-final.cjs` · `extract-e93.cjs`（3,371 B · `7AC8B7850CBFCB8C`）· `apply-e93.cjs` · `blocks.txt` · 事实汇总 `final-facts.txt`
- 台账：本报告 · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §五十四 · `docs/relay/c46-gate-baseline.md` §一百一十五 · `README.md` §5.306 · `task.md` 第三百一十四阶段 · 交接卡 `handoff-ecclaw-ecommerce-e93-2026-12-29.md`（仓库根，gitignored）

## 十、入库回执（2026-12-29）

- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) `1b9d6fbef9122fe913e69ba9c19450a4a3edd2b1`（2 文件：`docs/ecommerce-integration/ec-93-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `cc241d8f4cc1c7cec022ef9b297045a325e474dd`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件：上述 5 文件）；`docs/relay/l1-full-runs.json` 本轮未变（未跑 L1）；`handoff-ecclaw-ecommerce-e93-2026-12-29.md` 按家规**不入库**。

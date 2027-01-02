# ecclaw 电商工具箱 E141 报告

> 日期：2027-01-02 · 批次：E141（阶段序 362）· 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-dabi-optional-pkg-e140-2027-01-02.md`（E140）· 登记：`docs/relay/c46-gate-baseline.md` §一百六十四 · 使用说明：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §一百零一 · 台账：`README.md` §5.354 · `task.md` 第三百六十二阶段

## 一、背景与选题

- E140（达比可选包应用内勾选界面 + L1 全量 + 出包）已收口并推送（产品代码提交 `525c7ee`，台账提交 `2f55f66`），本阶段不重做。
- 达比主线挂起等外部输入 ⇒ 按交接卡推荐方向回电商视觉审计：**全新高度第二十四批六格**，并按探针判定补齐 L1 全量实跑与登记。
- 本轮零产品代码改动（`src/**` / `electron/**` / `resources/**` 全未动），只产出：六格实测审计 JSON / MD、余额更新、14 项门禁读数、L1 全量登记、五份文档。

## 二、开工判定（探针）

- 命令：`node tools/l1-stage-count.cjs --stage=E141 --stage-ordinal=362 --json=C:/Temp/ecclaw-verify/e141/l1-stage-count-e141.json` ⇒ **EXIT 0**（**5,032 B** / 216 行 / sha16 `BAF22459CCDA2420` · `generated_at = 2027-01-02T09:20:03.929Z`）。
- 判定：**`verdict = TRIGGERED`**。
  - 条件①（共享契约三文件自上次 L1 日期起有改动）：**触发** —— `changed = 3`（`electron/main/index.ts` · `electron/preload/index.ts` · `electron/shared/types.ts` · `triggered = true` · `git_status = ok`），命中提交 `525c7ee`（2027-01-02 · `feat(optional-pkg): 达比可选包应用内勾选界面 + L1 全量 + 出包`）。
  - 条件②（距上次 L1 的已闭环 / 在飞批次数）：未触发 —— **`count = 1 / 5`**（`closed_count = 0` + `in_flight_count = 1`〔E141〕· `threshold = 5`）。
  - 台账读数：`last_l1_run = E140 / 序 361 / 2027-01-02 / 122 套 / 3976-5-5`（summary `C:/Temp/ecclaw-verify/runs/2027-01-02T06-55-54-593Z-951732/gui-summary.txt`）· `stages.closed_total = 359` · `stages.max_ordinal = 361` · `in_flight = E141 / 362`。
- **假阳根因（如实登记）**：E140 的契约三文件改动在 E140 自己的 L1 全量（`2027-01-02 06:55:54Z` = 14:55:54 +08）**之前**已落进工作树并被实跑覆盖；E140 于同日 **16:43:08 +08** 才提交 `525c7ee`。探针条件①用 `git log --since=<上次 L1 日期>T00:00:00` **只按日期切分** ⇒ 同日稍晚的提交被计入 ⇒ 判为「自上次 L1 以来契约三文件有改动」。
- **处理口径**：家规「L1 触发判定一律走探针、以探针输出为准」⇒ 照探针执行 L1 全量并登记（见 §五）；**不改探针工具**（本轮零源码改动）。
- **下一棒注意**：若 E142 仍在 2027-01-02 开工，`--since=2027-01-02` 仍会计入 `525c7ee` ⇒ 探针仍报 `TRIGGERED` ⇒ 须按探针再跑 L1 并登记（跨日后自然消解，或等下次 L1 日期前移）。

## 三、六格选题（全新高度第二十四批）

- 余额源（盘上）：`C:/Temp/ecclaw-verify/e139/reachable-grid-e139-final.json`（51,786 B · sha16 `F849C940794BE8E3` · generatedAt `2027-01-02T02:58:07.366Z`）反推 ⇒ 可达格总数 256 · 已测 180 · 未测 76 · 可达高度 128 · 已测高度 90 · 未测高度 38（midIndex 19）· 单侧缺口 0。
- 选题规则（`pick141.cjs` → `candidates141.json`）：最低未测高度 **1409**（视口 805）· 未测中位 **1491**（视口 852）· 最高未测 **1526**（视口 872），× 两宽 2520 / 2522。

| 格 | PNG | 视口（CSS） | expectedPngFromInner | 锚定矩形（E62） |
|---|---|---|---|---|
| A | 2520×1409 | 1440×805 | 2520×1409 | y1382–1401 × x259–526 |
| B | 2522×1409 | 1441×805 | 2522×1409 | y1382–1401 × x259–526 |
| C | 2520×1491 | 1440×852 | 2520×1491 | y1464–1483 × x259–526 |
| D | 2522×1491 | 1441×852 | 2522×1491 | y1464–1483 × x259–526 |
| E | 2520×1526 | 1440×872 | 2520×1526 | y1499–1518 × x259–526 |
| F | 2522×1526 | 1441×872 | 2522×1526 | y1499–1518 × x259–526 |

- 六格同高度双宽对完整，不新增单侧缺口；`expectedPngFromInner` 与期望 PNG **逐格相等**（1 px 差格数 **0**）；x 恒 259–526（不随宽度漂移），y 按 E62 公式 `y = 1330 + (H − 1357)` 随高度平移。

## 四、端到端实测

### 4.1 总表

| 格 | PNG | 视口 | 包装器墙钟 s | JSON 墙钟 s | pngMatch | 截图 | mask（adapted/scanned/fallback/escaped） | noiseMask（scanned/adapted/escaped） | diffContent | diffStatusBarNoise | JSON B / 行 / sha16 | MD B / 行 / sha16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520×1409 | 1440×805 | 223.7 | 207.253 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,739 / 2636 / D573DEAEDA066F4E | 27,171 / 122 / 988400ED2301C222 |
| B | 2522×1409 | 1441×805 | 199.3 | 182.259 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,960 / 2636 / B18970B3BB98194A | 27,171 / 122 / 5F11C05A429A61C8 |
| C | 2520×1491 | 1440×852 | 198.0 | 181.920 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,717 / 2644 / 445F871AE883C22F | 27,172 / 122 / 0EFFC29C6C9CA8DA |
| D | 2522×1491 | 1441×852 | 208.3 | 192.413 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,938 / 2644 / E82C3DD1FEADC1BB | 27,172 / 122 / D42784C07088F6AA |
| E | 2520×1526 | 1440×872 | 210.1 | 192.960 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,720 / 2644 / 5D3F4B4E30211BF0 | 27,172 / 122 / 094A607928CC83FD |
| F | 2522×1526 | 1441×872 | 194.3 | 177.224 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,941 / 2644 / 0E3806669A6A3ABA | 27,172 / 122 / 48E814E37C7A1082 |

### 4.2 执行异常与恢复

- 六格审计**一次通过**：A–F 全部 `attempt=1` · `exit=0` · `leftoverKilled=0`，**无超时、无重试**（`resume141.log`：RUN A/B/C/D/E/F 各 1 行，墙钟 223.7 / 199.3 / 198.0 / 208.3 / 210.1 / 194.3 s）。
- 跑法：顺序执行 · 不与门禁 / 跑批并发 · 每格清 `e36-audit-*userdata` 残留 · **900 s 硬超时**；窗口 17:23:25 → 17:43:48（+08）。
- 未改项：`tools/fixture-guard.cjs` 未改 · `tools/l1-stage-count.cjs` 未改 · `src/**` / `electron/**` / `resources/**` 未动。

### 4.3 判读

- 六格全部 `ok=true` · `problems=[]` · `error=""`；`pngMatch=true` · `widthClamped=false` · `heightClamped=false` · `consistent=true` · `probeCount=4` · `groupCount=2`；截图各 28 张（14 干净态 + 14 有数据态）`allMatchTarget=true`；DPR 1.75；真实桌面工作区 2195×1187 CSS（覆盖档读数 2195×1235）。
- 主掩膜（`mask`）：每格 adapted 12 / scanned 12 / fallback 0 / **escaped 0**。
- `noiseMask`：每格 scanned 2 / adapted 2 / fallback 0 / **escaped 1**；六格各 1 条逃逸（对照组 `compareCleanVsData`，文件 `page-packages.png`，位置恒在内容区**右缘** x≈2498–2516）：

| 格 | diffPixels | outsidePixels | bbox x | bbox y |
|---|---|---|---|---|
| A | 16891 | 278 | 2499–2514 | 375–398 |
| B | 16819 | 278 | 2501–2516 | 375–398 |
| C | 17718 | 299 | 2498–2514 | 414–438 |
| D | 17553 | 299 | 2500–2516 | 414–438 |
| E | 25886 | 310 | 2499–2514 | 431–456 |
| F | 25661 | 310 | 2501–2516 | 431–456 |

- `cleanVsData`：`diffGeometrySame=14` · `diffContent=11` · `diffStatusBarNoise=2` · `geometryMismatch=false` · `downgraded=false`（每格）。
- `dataVsRef`：`geometryMismatch=true` · `downgraded=true` · `diffContent=0` · `diffGeometryChanged=14`（每格）。
- 内嵌门禁（每格）：`out 99/0` · `gui 245/0` · `ecom 1574/0` · `baselineMatch=true`。
- 观测（非缺陷）：`expectedPngFromInner` 1 px 差格数 **0**；主掩膜逃逸 **0**；`noiseMask` 逃逸合计 **6** 条（每格 1 条，`page-packages.png` 右缘）。

### 4.4 余额更新（实跑复核）

- `node tools/reachable-grid.cjs --measured=… --json=C:/Temp/ecclaw-verify/e141/reachable-grid-e141-final.json` ⇒ **EXIT 0**（**51,462 B** / 3106 行 / sha16 `D3F6B2A60103A9BD` · generatedAt `2027-01-02T09:44:14.472Z`）。
- 可达格总数 **256** · matched **186** · remainingCount **70** · `unmatched []` · `invalid []` ⇒ 已测 **180 → 186**、未测 **76 → 70**。
- 已测高度 **90 → 93**（新增 **1409 · 1491 · 1526**）；全新高度未测 **38 → 35**（1411 · 1412 · 1414 · 1416 · 1419 · 1421 · 1423 · 1425 · 1426 · 1428 · 1430 · 1432 · 1433 · 1439 · 1440 · 1442 · 1444 · 1446 · 1493 · 1495 · 1496 · 1498 · 1502 · 1503 · 1505 · 1507 · 1509 · 1510 · 1512 · 1516 · 1517 · 1519 · 1521 · 1523 · 1524）；同高度双宽对 93 个 · 单侧缺口 0。

### 4.5 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、无基线变更登记（铁律 23）。
- **十四项门禁**全 exit=0 且 FAIL=0（`C:/Temp/ecclaw-verify/e141/gates-stage.out.log` + `gate-<key>.log` 14 份）：
  - e36 视觉审计自测 PASS=1011 FAIL=0（44.8 s）· 视口覆盖库 PASS=76 FAIL=0（0.2 s）· 可达格清单 === 全部通过（1.1 s）· 新增可达性 === 全部通过（0.4 s）· e35 数据 PASS=102 FAIL=0（0.9 s）· out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）（0.9 s）· GUI 套件 PASS=245 FAIL=0（16.9 s）· ecommerce 门禁 PASS=1574 FAIL=0 WARN=3（17.8 s）· ps-decode === 全部通过（2.6 s）· L1 探针自测 ALL GREEN（1.3 s）· 登记工具 === 全部通过（0.7 s；末行「参数不完整：缺 --stage-ordinal=<阶段序>」为自测负例形态，退出码 0，同 E139）· 差分器 === 全部通过（4.6 s）· relay-capture-encoding === 全部通过（50.6 s）· 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个（3.4 s）。
- 导出数不变：e36 恒 63 · 覆盖库恒 9 · 新增可达性库恒 5 · GUI 套件 122 · 宿主 MCP 工具 27。

### 4.6 边界与未做

- 未跑真站套件（`phase3s` / `phase3q` · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改探针工具 · 未改窗口 / 显示设置 · 未改历史台账条目（只追加）。
- 家族其余 **70** 格仍未实测；全新高度未测 35 个。
- 本轮 L1 全量为**同一工作树内容的重复验证**（假阳根因见 §二），不掩盖探针口径缺陷，但按家规照跑照登记。

## 五、L1 全量实跑与登记（E141 · 序 362）

- 命令：`node tools/run-gui-suites.cjs --l1-stage=E141 --l1-stage-ordinal=362`（cwd 仓库根；窗口 17:46:59 → 18:25:05 +08，**约 38 分 06 秒**；日志 `C:/Temp/ecclaw-verify/e141/l1-full-stage.out.log` 409 行）。
- 结果：**122 套 · PASS 3981 / FAIL 0 / SKIP 5**；`=== ZERO: 0 个零断言套件 ===` · `=== 缺段: 0 个套件阶段未跑全 ===` · `=== 豁免: 0 个套件 rc≠0 但不计红 ===` · `=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===` · `=== ALL: 3981 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===`。
- 自动登记：跑批器已追加 `docs/relay/l1-full-runs.json`（**15 → 16 条**），末条 = `{ stage: "E141", stage_ordinal: 362, date: "2027-01-02", suites: 122, pass: 3981, fail: 0, skip: 5, summary: "C:/Temp/ecclaw-verify/runs/2027-01-02T09-46-59-249Z-713788/gui-summary.txt" }`；summary 文件存在。
- 跑批收尾：夹具 8897 / 8898 已回收（reclaimed）· 自带实例端口 9238 回收（无残留存活进程）。
- **差分判读四栏（铁律 83）**：`node tools/regress-diff.cjs <E140 summary> <E141 summary> --logs=C:/Temp/ecclaw-verify/runs/2027-01-02T09-46-59-249Z-713788 --json=C:/Temp/ecclaw-verify/e141/regress-diff-e141.json`：
  - **新增**：`0 项`（其中必须单跑复核 `0 项`；待单跑复核清单 0 项）。
  - **消失 / 自愈**：`1 项` —— `agent-guard-e2e.cjs` 2/5 → 7/0（**5 红点自愈**）。
  - **计数变化**：套件数 122（上轮 122）· 原始 PASS 3976 → **3981**（+5 = agent-guard 2→7）· FAIL 5 → **0**。
  - **红点归属**：上轮（E140）5 个红点全部落在 `agent-guard-e2e.cjs`（E140 已单跑复核 7/0 全绿，判为跑批期抖动）；本轮全量一次通过 7/0 ⇒ 复现结论一致：**非产品缺陷、非本轮改动引入**；本轮无需单跑复核。
  - 扣除新增红点后 PASS=3981 FAIL=0（全绿）。

## 六、产物与提交

- 文档五件（均带且仅带 1 个回执占位符，提交后由 `fill-receipt-141.cjs` 回填）：
  - `docs/ecommerce-integration/ec-141-report.md`（本报告，新建）
  - `docs/ecommerce-integration/ec-36-visual-audit-usage.md` 新增 §一百零一
  - `docs/relay/c46-gate-baseline.md` 新增 §一百六十四
  - `README.md` 新增 §5.354 + 索引行更新（截至 §5.354）
  - `task.md` 第三百六十二阶段
- 台账：`docs/relay/l1-full-runs.json`（15 → 16 条，末条 E141 / 序 362）。
- 提交（逐文件点名 `git add --`，三段不 amend）：
  - ① docs(verify)（2 文件：报告 + usage）
  - ② docs(ledger)（4 文件：c46 + README + task.md + `docs/relay/l1-full-runs.json`）
  - ③ docs(ledger) 回填回执（5 文件）
- `handoff-ecclaw-ecommerce-e141-2027-01-02.md` 按家规不入库（gitignored）。
- 临时产物：`C:/Temp/ecclaw-verify/e141/`（candidates141.json · facts-e141.json · reachable-grid-e141-final.json · l1-stage-count-e141.json · gate-*.log · gates-stage.out.log · resume141.log · l1-full-stage.out.log · regress-diff-e141.json）。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `5d52788`（2 文件：`docs/ecommerce-integration/ec-141-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `dc8983e`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——本轮探针 **TRIGGERED**（条件① 共享契约三文件自 2027-01-02 起改动（E140 同日提交 `525c7ee` 被计入）· 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 16 条，末条 E141 · 序 362 · 2027-01-02 · 122 套 3981/0/5）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件；`docs/relay/l1-full-runs.json` 无占位符）
  - `handoff-ecclaw-ecommerce-e141-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E142 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E142 --stage-ordinal=363`（E141 已实跑 L1 全量并登记 ⇒ 条件② 自 E141 起重新起算；注意条件① 同日口径 —— 若 E142 仍在 2027-01-02 开工，`--since=2027-01-02` 会继续把 E140 的契约提交 `525c7ee` 计入 ⇒ 探针仍报 TRIGGERED，须按探针跑 L1 并登记，或跨日后自然消解）；视觉审计可继续**全新高度第二十五批六格**（从 `C:/Temp/ecclaw-verify/e141/reachable-grid-e141-final.json` 盘上反推）。

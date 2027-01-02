# ecclaw 电商工具箱 E143 报告

> 日期：2027-01-02 · 批次：E143（阶段序 364）· 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e142-2027-01-02.md`（E142）· 登记：`docs/relay/c46-gate-baseline.md` §一百六十六 · 使用说明：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §一百零三 · 台账：`README.md` §5.356 · `task.md` 第三百六十四阶段

## 一、背景与选题

- E142（全新高度第二十五批六格 + L1 全量实跑登记）已收口并推送（三段提交 `8b507fe` → `4502108` → `eb95b7e`），本阶段不重做。
- 达比主线挂起等外部输入 ⇒ 按交接卡推荐方向回电商视觉审计：**全新高度第二十六批六格**，并按探针判定补齐 L1 全量实跑与登记。
- 本轮零产品代码改动（`src/**` / `electron/**` / `resources/**` 全未动），只产出：六格实测审计 JSON / MD、余额更新、14 项门禁读数、L1 全量登记、五份文档。

## 二、开工判定（探针）

- 命令：`node tools/l1-stage-count.cjs --stage=E143 --stage-ordinal=364 --json=C:/Temp/ecclaw-verify/e143/l1-stage-count-e143.json` ⇒ **EXIT 0**（**5,342 B** / 232 行 / sha16 `BE9728B1E4CF8E75` · `generated_at = 2027-01-02T12:55:37.970Z`）。
- 判定：**`verdict = TRIGGERED`**。
  - 条件①（共享契约三文件自上次 L1 日期起有改动）：**触发** —— `changed = 3`（`electron/main/index.ts` · `electron/preload/index.ts` · `electron/shared/types.ts` · `triggered = true` · `git_status = ok`），命中提交 `525c7ee`（2027-01-02 · `feat(optional-pkg): 达比可选包应用内勾选界面 + L1 全量 + 出包`）。
  - 条件②（距上次 L1 的已闭环 / 在飞批次数）：未触发 —— **`count = 1 / 5`**（`closed_count = 0` + `in_flight_count = 1`〔E143〕· `threshold = 5`）。
  - 台账读数：`last_l1_run = E142 / 序 363 / 2027-01-02 / 122 套 / 3981-0-5`（summary `C:/Temp/ecclaw-verify/runs/2027-01-02T11-57-03-554Z-754496/gui-summary.txt`）· `stages.closed_total = 361` · `stages.max_ordinal = 363` · `in_flight = E143 / 364`。
- **假阳根因（如实登记）**：与 E141、E142 同因 —— 探针条件①用 `git log --since=<上次 L1 日期>T00:00:00` 只按日期切分，E140 同日稍晚提交的 `525c7ee`（契约三文件）在 2027-01-02 窗口内仍被计入；E142 的 L1 全量（summary 时间戳 `2027-01-02T11-57-03-554Z` = 19:57:03 +08）已覆盖同一工作树内容，E143 未改任何产品代码 ⇒ 本次 `TRIGGERED` 属同日程粒度假阳。
- **处理口径**：家规「L1 触发判定一律走探针、以探针输出为准」⇒ 照探针执行 L1 全量并登记（见 §五）；**不改探针工具**（本轮零源码改动）。
- **下一棒注意**：若 E144 仍在 2027-01-02 开工，`--since=2027-01-02` 仍会计入 `525c7ee` ⇒ 探针仍报 `TRIGGERED` ⇒ 须按探针再跑 L1 并登记（跨日后自然消解，或等下次 L1 日期前移）。

## 三、六格选题（全新高度第二十六批）

- 余额源（盘上）：`C:/Temp/ecclaw-verify/e142/reachable-grid-e142-final.json`（51,138 B · sha16 `316A5FB4FE1C5BC5` · generatedAt `2027-01-02T11:56:57.244Z`）反推 ⇒ 可达格总数 256 · 已测 192 · 未测 64 · 可达高度 128 · 已测高度 96 · 未测高度 32（midIndex 16）· 单侧缺口 0。
- 选题规则（`pick143.cjs` → `candidates143.json`）：最低未测高度 **1412**（视口 807）· 未测中位 **1493**（视口 853）· 最高未测 **1523**（视口 870），× 两宽 2520 / 2522。

| 格 | PNG | 视口（CSS） | expectedPngFromInner | 锚定矩形（E62） |
|---|---|---|---|---|
| A | 2520×1412 | 1440×807 | 2520×1413 | y1385–1404 × x259–526 |
| B | 2522×1412 | 1441×807 | 2522×1413 | y1385–1404 × x259–526 |
| C | 2520×1493 | 1440×853 | 2520×1493 | y1466–1485 × x259–526 |
| D | 2522×1493 | 1441×853 | 2522×1493 | y1466–1485 × x259–526 |
| E | 2520×1523 | 1440×870 | 2520×1523 | y1496–1515 × x259–526 |
| F | 2522×1523 | 1441×870 | 2522×1523 | y1496–1515 × x259–526 |

- 六格同高度双宽对完整，不新增单侧缺口；`expectedPngFromInner` 与期望 PNG 逐格相等的格数 **4**（C–F），**1 px 差格数 2**（A、B：视口高 807.4286 × DPR 1.75 = 1413.0 ⇒ 内高口径 1413，覆盖视口口径期望 PNG 为 1412；`expectedPngSource = override-viewport` 生效 · `pngMatch = true`）；x 恒 259–526（不随宽度漂移），y 按 E62 公式 `y = 1330 + (H − 1357)` 随高度平移（H=1412 ⇒ 1385 · H=1493 ⇒ 1466 · H=1523 ⇒ 1496）。

## 四、端到端实测

### 4.1 总表

| 格 | PNG | 视口 | 包装器墙钟 s | JSON 墙钟 s | pngMatch | 截图 | mask（adapted/scanned/fallback/escaped） | noiseMask（scanned/adapted/escaped） | diffContent | diffStatusBarNoise | JSON B / 行 / sha16 | MD B / 行 / sha16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520×1412 | 1440×807 | 203.9 | 186.774 | true | 28 | 12/12/0/0 | 2/2/2 | 14 | 0 | 75,387 / 2574 / 42C452E3C651A8FB | 25,137 / 114 / 1EA2A890A76145DD |
| B | 2522×1412 | 1441×807 | 200.7 | 184.126 | true | 28 | 12/12/0/0 | 2/2/2 | 14 | 0 | 75,608 / 2574 / 0E13EC6F7BFFDB06 | 25,137 / 114 / A2EA10EB39DB2882 |
| C | 2520×1493 | 1440×853 | 205.3 | 188.011 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,957 / 2644 / 155C12F9C2DFB544 | 27,172 / 122 / 239A9D85CFC53346 |
| D | 2522×1493 | 1441×853 | 193.7 | 179.758 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 78,178 / 2644 / 0338334FC810F8E4 | 27,172 / 122 / 61757E417DDA90F2 |
| E | 2520×1523 | 1440×870 | 204.6 | 188.893 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,968 / 2644 / 3378D2E760269D48 | 27,172 / 122 / 716B18692ADD49E4 |
| F | 2522×1523 | 1441×870 | 207.3 | 190.406 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 78,189 / 2644 / 909604BD25AA243A | 27,172 / 122 / 46071085EE98A5A0 |

### 4.2 执行异常与恢复

- 六格审计**一次通过**：A–F 全部 `attempt=1` · `exit=0` · `leftoverKilled=0`，**无超时、无重试**（`resume143.log`：RUN A/B/C/D/E/F 各 1 行，墙钟 203.9 / 200.7 / 205.3 / 193.7 / 204.6 / 207.3 s）。
- 跑法：顺序执行 · 不与门禁 / 跑批并发 · 每格清 `e36-audit-*userdata` 残留 · **900 s 硬超时**；窗口 20:56:18 → 21:16:25（+08，约 20 分 7 秒）。
- 未改项：`tools/fixture-guard.cjs` 未改 · `tools/l1-stage-count.cjs` 未改 · `src/**` / `electron/**` / `resources/**` 未动。

### 4.3 判读

- 六格全部 `ok=true` · `problems=[]` · `error=""`；`pngMatch=true` · `widthClamped=false` · `heightClamped=false` · `consistent=true` · `probeCount=4` · `groupCount=2`；截图各 28 张（14 干净态 + 14 有数据态）`allMatchTarget=true`；DPR 1.75；真实桌面工作区 2195×1187 CSS（覆盖档读数 2195×1235）。
- 主掩膜（`mask`）：每格 adapted 12 / scanned 12 / fallback 0 / **escaped 0**。
- `noiseMask`：A、B 每格 scanned 2 / adapted 2 / fallback 0 / **escaped 2**；C–F 每格 scanned 2 / adapted 2 / fallback 0 / **escaped 1**；六格逃逸合计 **8** 条：

| 格 | 文件 | diffPixels | outsidePixels | bbox x | bbox y |
|---|---|---|---|---|---|
| A | page-desktop.png | 2726 | 11 | 268–299 | 1405–1405 |
| A | page-packages.png | 16966 | 297 | 268–2514 | 377–1405 |
| B | page-desktop.png | 2657 | 11 | 268–299 | 1405–1405 |
| B | page-packages.png | 17136 | 297 | 268–2516 | 377–1405 |
| C | page-packages.png | 17660 | 294 | 2499–2514 | 415–439 |
| D | page-packages.png | 17828 | 294 | 2501–2516 | 415–439 |
| E | page-packages.png | 25967 | 326 | 2499–2514 | 429–455 |
| F | page-packages.png | 25878 | 326 | 2501–2516 | 429–455 |

- `cleanVsData`：A、B `diffGeometrySame=14` · `diffContent=14` · `diffStatusBarNoise=0`；C–F `diffGeometrySame=14` · `diffContent=11` · `diffStatusBarNoise=2`；`geometryMismatch=false` · `downgraded=false`（每格）。
- `dataVsRef`：`geometryMismatch=true` · `downgraded=true` · `diffContent=0` · `diffGeometryChanged=14`（每格）。
- 内嵌门禁（每格）：`out 99/0` · `gui 245/0` · `ecom 1574/0` · `baselineMatch=true`。
- 观测（非缺陷）：`expectedPngFromInner` 1 px 差格数 **2**（A、B：内高 1413 vs 期望 PNG 1412）· 主掩膜逃逸 **0**；`noiseMask` 逃逸合计 **8** 条（A、B 各 2 条 —— `page-desktop.png` 下缘 1 行 y1405 × x268–299 共 11 px + `page-packages.png` 内容区右缘延伸至下缘 x268–2514/2516 · y377–1405；C–F 各 1 条 `page-packages.png` 内容区右缘 x≈2499–2516 · y415–439 / y429–455）。属已知噪声区域观测，非缺陷。

### 4.4 余额更新（实跑复核）

- `node tools/reachable-grid.cjs --measured=… --json=C:/Temp/ecclaw-verify/e143/reachable-grid-e143-final.json` ⇒ **EXIT 0**（**50,814 B** / 3058 行 / sha16 `819A8C605D3C8F02` · generatedAt `2027-01-02T13:19:19.508Z`）。
- 可达格总数 **256** · matched **198** · remainingCount **58** · `unmatched []` · `invalid []` ⇒ 已测 **192 → 198**、未测 **64 → 58**。
- 已测高度 **96 → 99**（新增 **1412 · 1493 · 1523**）；全新高度未测 **32 → 29**（1414 · 1416 · 1419 · 1421 · 1423 · 1425 · 1426 · 1428 · 1430 · 1432 · 1433 · 1439 · 1440 · 1442 · 1444 · 1495 · 1496 · 1498 · 1502 · 1503 · 1505 · 1507 · 1509 · 1510 · 1512 · 1516 · 1517 · 1519 · 1521）；同高度双宽对 99 个 · 单侧缺口 0。

### 4.5 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、无基线变更登记（铁律 23）。
- **十四项门禁**全 exit=0 且 FAIL=0（`C:/Temp/ecclaw-verify/e143/gates-stage.out.log` + `gate-<key>.log` 14 份）：
  - e36 视觉审计自测 PASS=1011 FAIL=0（39.8 s）· 视口覆盖库 PASS=76 FAIL=0（0.2 s）· 可达格清单 === 全部通过（1.1 s）· 新增可达性 === 全部通过（0.4 s）· e35 数据 PASS=102 FAIL=0（0.8 s）· out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）（0.6 s）· GUI 套件 PASS=245 FAIL=0（14.5 s）· ecommerce 门禁 PASS=1574 FAIL=0 WARN=3（16.3 s）· ps-decode === 全部通过（2.9 s）· L1 探针自测 ALL GREEN（1.5 s）· 登记工具 === 全部通过（0.7 s；末行「参数不完整：缺 --stage-ordinal=<阶段序>」为自测负例形态，退出码 0，同 E139）· 差分器 === 全部通过（4.3 s）· relay-capture-encoding === 全部通过（50.6 s）· 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个（4.0 s）。
- 导出数不变：e36 恒 63 · 覆盖库恒 9 · 新增可达性库恒 5 · GUI 套件 122 · 宿主 MCP 工具 27。

### 4.6 边界与未做

- 未跑真站套件（`phase3s` / `phase3q` · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改探针工具 · 未改窗口 / 显示设置 · 未改历史台账条目（只追加）。
- 家族其余 **58** 格仍未实测；全新高度未测 29 个。
- 本轮 L1 全量为**同一工作树内容的重复验证**（假阳根因见 §二），不掩盖探针口径缺陷，但按家规照跑照登记。

## 五、L1 全量实跑与登记（E143 · 序 364）

- 命令：`node tools/run-gui-suites.cjs --l1-stage=E143 --l1-stage-ordinal=364`（cwd 仓库根；窗口 21:19:37 → 21:56:20 +08，**约 36 分 43 秒**；日志 `C:/Temp/ecclaw-verify/e143/l1-full-stage.out.log` 404 行 / 15,640 B）。
- 结果：**122 套 · PASS 3981 / FAIL 0 / SKIP 5**；`=== ZERO: 0 个零断言套件 ===` · `=== 缺段: 0 个套件阶段未跑全 ===` · `=== 豁免: 0 个套件 rc≠0 但不计红 ===` · `=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===` · `=== ALL: 3981 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===`。
- 自动登记：跑批器已追加 `docs/relay/l1-full-runs.json`（**17 → 18 条**），末条 = `{ stage: "E143", stage_ordinal: 364, date: "2027-01-02", suites: 122, pass: 3981, fail: 0, skip: 5, summary: "C:/Temp/ecclaw-verify/runs/2027-01-02T13-19-36-965Z-645140/gui-summary.txt" }`；summary 文件存在（5,327 B / 127 行）。
- 跑批收尾：夹具 8897（pid 658092）/ 8898（pid 650928）已回收（reclaimed，端口已释放）· 自带实例端口 9238 回收（pid 774844 / 822528 均 `仍存活=否`）· 端口 9249 亦回收（pid 635204）。
- **差分判读四栏（铁律 83）**：`node tools/regress-diff.cjs <E142 summary> <E143 summary> --logs=C:/Temp/ecclaw-verify/runs/2027-01-02T13-19-36-965Z-645140 --json=C:/Temp/ecclaw-verify/e143/regress-diff-e143.json`（EXIT 0）：
  - **新增**：`0 项`（`added = []` · 其中必须单跑复核 `0 项`；`mustRecheck = []` · `newSuites = []`）。
  - **消失 / 自愈**：`0 项`（`healed = []` · `lost = []` · `sameNoise = []` · `misc = []`）。
  - **计数变化**：套件数 122（上轮 122）· PASS 3981 → **3981**（±0）· FAIL 0 → **0** · `missing / missingPlanned / missingOutside / leftoverLogs / logSummaryMismatch` 均为 `[]`。
  - **红点归属**：上轮（E142）与本轮均 0 红点；扣除新增红点后 PASS=3981 FAIL=0（全绿，输出末行「=== 扣除「新增红点」后 PASS=3981 FAIL=0」）。

## 六、产物与提交

- 文档五件（均带且仅带 1 个回执占位符，提交后由 `fill-receipt-143.cjs` 回填）：
  - `docs/ecommerce-integration/ec-143-report.md`（本报告，新建）
  - `docs/ecommerce-integration/ec-36-visual-audit-usage.md` 新增 §一百零三
  - `docs/relay/c46-gate-baseline.md` 新增 §一百六十六
  - `README.md` 新增 §5.356 + 索引行更新（截至 §5.356）
  - `task.md` 第三百六十四阶段
- 台账：`docs/relay/l1-full-runs.json`（17 → 18 条，末条 E143 / 序 364）。
- 提交（逐文件点名 `git add --`，三段不 amend）：
  - ① docs(verify)（2 文件：报告 + usage）
  - ② docs(ledger)（4 文件：c46 + README + task.md + `docs/relay/l1-full-runs.json`）
  - ③ docs(ledger) 回填回执（5 文件）
- `handoff-ecclaw-ecommerce-e143-2027-01-02.md` 按家规不入库（gitignored）。
- 临时产物：`C:/Temp/ecclaw-verify/e143/`（candidates143.json · facts-e143.json · reachable-grid-e143-final.json · l1-stage-count-e143.json · gate-*.log · gates-stage.out.log · resume143.log · l1-full-stage.out.log · regress-diff-e143.json）。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `1a1180c`（2 文件：`docs/ecommerce-integration/ec-143-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `dea43c7`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——本轮探针 **TRIGGERED**（条件① 共享契约三文件自 2027-01-02 起改动（E140 同日提交 `525c7ee` 被计入）· 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 18 条，末条 E143 · 序 364 · 2027-01-02 · 122 套 3981/0/5）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件；`docs/relay/l1-full-runs.json` 无占位符）
  - `handoff-ecclaw-ecommerce-e143-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E144 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E144 --stage-ordinal=365`（E143 已实跑 L1 全量并登记 ⇒ 条件② 自 E143 起重新起算；注意条件① 同日口径 —— 若 E144 仍在 2027-01-02 开工，`--since=2027-01-02` 会继续把 E140 的契约提交 `525c7ee` 计入 ⇒ 探针仍报 TRIGGERED，须按探针跑 L1 并登记，或跨日后自然消解）；视觉审计可继续**全新高度第二十七批六格**（从 `C:/Temp/ecclaw-verify/e143/reachable-grid-e143-final.json` 盘上反推）。

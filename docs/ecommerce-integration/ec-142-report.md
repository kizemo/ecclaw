# ecclaw 电商工具箱 E142 报告

> 日期：2027-01-02 · 批次：E142（阶段序 363）· 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e141-2027-01-02.md`（E141）· 登记：`docs/relay/c46-gate-baseline.md` §一百六十五 · 使用说明：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §一百零二 · 台账：`README.md` §5.355 · `task.md` 第三百六十三阶段

## 一、背景与选题

- E141（全新高度第二十四批六格 + L1 全量实跑登记）已收口并推送（三段提交 `5d52788` → `dc8983e` → `120e603`），本阶段不重做。
- 达比主线挂起等外部输入 ⇒ 按交接卡推荐方向回电商视觉审计：**全新高度第二十五批六格**，并按探针判定补齐 L1 全量实跑与登记。
- 本轮零产品代码改动（`src/**` / `electron/**` / `resources/**` 全未动），只产出：六格实测审计 JSON / MD、余额更新、14 项门禁读数、L1 全量登记、五份文档。

## 二、开工判定（探针）

- 命令：`node tools/l1-stage-count.cjs --stage=E142 --stage-ordinal=363 --json=C:/Temp/ecclaw-verify/e142/l1-stage-count-e142.json` ⇒ **EXIT 0**（**5,187 B** / 224 行 / sha16 `5E3D2CAC294DBCB6` · `generated_at = 2027-01-02T11:33:13.398Z`）。
- 判定：**`verdict = TRIGGERED`**。
  - 条件①（共享契约三文件自上次 L1 日期起有改动）：**触发** —— `changed = 3`（`electron/main/index.ts` · `electron/preload/index.ts` · `electron/shared/types.ts` · `triggered = true` · `git_status = ok`），命中提交 `525c7ee`（2027-01-02 · `feat(optional-pkg): 达比可选包应用内勾选界面 + L1 全量 + 出包`）。
  - 条件②（距上次 L1 的已闭环 / 在飞批次数）：未触发 —— **`count = 1 / 5`**（`closed_count = 0` + `in_flight_count = 1`〔E142〕· `threshold = 5`）。
  - 台账读数：`last_l1_run = E141 / 序 362 / 2027-01-02 / 122 套 / 3981-0-5`（summary `C:/Temp/ecclaw-verify/runs/2027-01-02T09-46-59-249Z-713788/gui-summary.txt`）· `stages.closed_total = 360` · `stages.max_ordinal = 362` · `in_flight = E142 / 363`。
- **假阳根因（如实登记）**：与 E141 同因 —— 探针条件①用 `git log --since=<上次 L1 日期>T00:00:00` 只按日期切分，E140 同日稍晚提交的 `525c7ee`（契约三文件）在 2027-01-02 窗口内仍被计入；而 E141 的 L1 全量（summary 时间戳 `2027-01-02T09-46-59-249Z` = 17:46:59 +08）已覆盖同一工作树内容，E142 未改任何产品代码 ⇒ 本次 `TRIGGERED` 属同日程粒度假阳。
- **处理口径**：家规「L1 触发判定一律走探针、以探针输出为准」⇒ 照探针执行 L1 全量并登记（见 §五）；**不改探针工具**（本轮零源码改动）。
- **下一棒注意**：若 E143 仍在 2027-01-02 开工，`--since=2027-01-02` 仍会计入 `525c7ee` ⇒ 探针仍报 `TRIGGERED` ⇒ 须按探针再跑 L1 并登记（跨日后自然消解，或等下次 L1 日期前移）。

## 三、六格选题（全新高度第二十五批）

- 余额源（盘上）：`C:/Temp/ecclaw-verify/e141/reachable-grid-e141-final.json`（51,462 B · sha16 `D3F6B2A60103A9BD` · generatedAt `2027-01-02T09:44:14.472Z`）反推 ⇒ 可达格总数 256 · 已测 186 · 未测 70 · 可达高度 128 · 已测高度 93 · 未测高度 35（midIndex 17）· 单侧缺口 0。
- 选题规则（`pick142.cjs` → `candidates142.json`）：最低未测高度 **1411**（视口 806）· 未测中位 **1446**（视口 826）· 最高未测 **1524**（视口 871），× 两宽 2520 / 2522。

| 格 | PNG | 视口（CSS） | expectedPngFromInner | 锚定矩形（E62） |
|---|---|---|---|---|
| A | 2520×1411 | 1440×806 | 2520×1411 | y1384–1403 × x259–526 |
| B | 2522×1411 | 1441×806 | 2522×1411 | y1384–1403 × x259–526 |
| C | 2520×1446 | 1440×826 | 2520×1446 | y1419–1438 × x259–526 |
| D | 2522×1446 | 1441×826 | 2522×1446 | y1419–1438 × x259–526 |
| E | 2520×1524 | 1440×871 | 2520×1525 | y1497–1516 × x259–526 |
| F | 2522×1524 | 1441×871 | 2522×1525 | y1497–1516 × x259–526 |

- 六格同高度双宽对完整，不新增单侧缺口；`expectedPngFromInner` 与期望 PNG 逐格相等的格数 **4**（A–D），**1 px 差格数 2**（E、F：视口高 871.4286 × DPR 1.75 = 1525.0 ⇒ 内高口径 1525，覆盖视口口径期望 PNG 为 1524；`expectedPngSource = override-viewport` 生效 · `pngMatch = true`）；x 恒 259–526（不随宽度漂移），y 按 E62 公式 `y = 1330 + (H − 1357)` 随高度平移。

## 四、端到端实测

### 4.1 总表

| 格 | PNG | 视口 | 包装器墙钟 s | JSON 墙钟 s | pngMatch | 截图 | mask（adapted/scanned/fallback/escaped） | noiseMask（scanned/adapted/escaped） | diffContent | diffStatusBarNoise | JSON B / 行 / sha16 | MD B / 行 / sha16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520×1411 | 1440×806 | 202.5 | 185.473 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,749 / 2636 / 22EC2D12F9F2C9AC | 27,171 / 122 / C68D190A8FD49A6A |
| B | 2522×1411 | 1441×806 | 196.1 | 178.777 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,970 / 2636 / E6E4B75DFE30235B | 27,171 / 122 / 6BB3957421FB3DC1 |
| C | 2520×1446 | 1440×826 | 192.4 | 174.894 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,750 / 2636 / C74FA4F171E06004 | 27,172 / 122 / 9069DA3AC3CDAE1C |
| D | 2522×1446 | 1441×826 | 190.6 | 174.045 | true | 28 | 12/12/0/0 | 2/2/1 | 11 | 2 | 77,971 / 2636 / DDF29CDCD4D51C46 | 27,172 / 122 / 660E33B9F10BC3C6 |
| E | 2520×1524 | 1440×871 | 201.1 | 183.787 | true | 28 | 12/12/0/0 | 2/2/2 | 14 | 0 | 75,606 / 2582 / 4B870FABDBBBC688 | 25,138 / 114 / BC9E044883806AC9 |
| F | 2522×1524 | 1441×871 | 195.9 | 178.671 | true | 28 | 12/12/0/0 | 2/2/2 | 14 | 0 | 75,827 / 2582 / FE3A9A84FFD778F5 | 25,138 / 114 / CDBD7532737CB6A1 |

### 4.2 执行异常与恢复

- 六格审计**一次通过**：A–F 全部 `attempt=1` · `exit=0` · `leftoverKilled=0`，**无超时、无重试**（`resume142.log`：RUN A/B/C/D/E/F 各 1 行，墙钟 202.5 / 196.1 / 192.4 / 190.6 / 201.1 / 195.9 s）。
- 跑法：顺序执行 · 不与门禁 / 跑批并发 · 每格清 `e36-audit-*userdata` 残留 · **900 s 硬超时**；窗口 19:34:09 → 19:53:36（+08，约 19 分 27 秒）。
- 未改项：`tools/fixture-guard.cjs` 未改 · `tools/l1-stage-count.cjs` 未改 · `src/**` / `electron/**` / `resources/**` 未动。

### 4.3 判读

- 六格全部 `ok=true` · `problems=[]` · `error=""`；`pngMatch=true` · `widthClamped=false` · `heightClamped=false` · `consistent=true` · `probeCount=4` · `groupCount=2`；截图各 28 张（14 干净态 + 14 有数据态）`allMatchTarget=true`；DPR 1.75；真实桌面工作区 2195×1187 CSS（覆盖档读数 2195×1235）。
- 主掩膜（`mask`）：每格 adapted 12 / scanned 12 / fallback 0 / **escaped 0**。
- `noiseMask`：A–D 每格 scanned 2 / adapted 2 / fallback 0 / **escaped 1**；E、F 每格 scanned 2 / adapted 2 / fallback 0 / **escaped 2**；六格逃逸合计 **8** 条：

| 格 | 文件 | diffPixels | outsidePixels | bbox x | bbox y |
|---|---|---|---|---|---|
| A | page-packages.png | 17036 | 278 | 2499–2514 | 376–399 |
| B | page-packages.png | 17020 | 278 | 2501–2516 | 376–399 |
| C | page-packages.png | 17152 | 294 | 2499–2514 | 392–416 |
| D | page-packages.png | 17006 | 294 | 2501–2516 | 392–416 |
| E | page-desktop.png | 2691 | 11 | 268–299 | 1517–1517 |
| E | page-packages.png | 25970 | 337 | 268–2514 | 430–1517 |
| F | page-desktop.png | 2652 | 11 | 268–299 | 1517–1517 |
| F | page-packages.png | 25942 | 337 | 268–2516 | 430–1517 |

- `cleanVsData`：A–D `diffGeometrySame=14` · `diffContent=11` · `diffStatusBarNoise=2`；E、F `diffGeometrySame=14` · `diffContent=14` · `diffStatusBarNoise=0`；`geometryMismatch=false` · `downgraded=false`（每格）。
- `dataVsRef`：`geometryMismatch=true` · `downgraded=true` · `diffContent=0` · `diffGeometryChanged=14`（每格）。
- 内嵌门禁（每格）：`out 99/0` · `gui 245/0` · `ecom 1574/0` · `baselineMatch=true`。
- 观测（非缺陷）：`expectedPngFromInner` 1 px 差格数 **2**（E、F）· 主掩膜逃逸 **0**；`noiseMask` 逃逸合计 **8** 条（A–D 各 1 条 `page-packages.png` 内容区右缘 x≈2499–2516；E、F 各 2 条 —— `page-packages.png` 内容区右缘延伸至下缘 y1517，另加 `page-desktop.png` 下缘 1 行 y1517 × x268–299 共 11 px）。

### 4.4 余额更新（实跑复核）

- `node tools/reachable-grid.cjs --measured=… --json=C:/Temp/ecclaw-verify/e142/reachable-grid-e142-final.json` ⇒ **EXIT 0**（**51,138 B** / 3082 行 / sha16 `316A5FB4FE1C5BC5` · generatedAt `2027-01-02T11:56:57.244Z`）。
- 可达格总数 **256** · matched **192** · remainingCount **64** · `unmatched []` · `invalid []` ⇒ 已测 **186 → 192**、未测 **70 → 64**。
- 已测高度 **93 → 96**（新增 **1411 · 1446 · 1524**）；全新高度未测 **35 → 32**（1412 · 1414 · 1416 · 1419 · 1421 · 1423 · 1425 · 1426 · 1428 · 1430 · 1432 · 1433 · 1439 · 1440 · 1442 · 1444 · 1493 · 1495 · 1496 · 1498 · 1502 · 1503 · 1505 · 1507 · 1509 · 1510 · 1512 · 1516 · 1517 · 1519 · 1521 · 1523）；同高度双宽对 96 个 · 单侧缺口 0。

### 4.5 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、无基线变更登记（铁律 23）。
- **十四项门禁**全 exit=0 且 FAIL=0（`C:/Temp/ecclaw-verify/e142/gates-stage.out.log` + `gate-<key>.log` 14 份）：
  - e36 视觉审计自测 PASS=1011 FAIL=0（44.3 s）· 视口覆盖库 PASS=76 FAIL=0（0.2 s）· 可达格清单 === 全部通过（1.3 s）· 新增可达性 === 全部通过（0.4 s）· e35 数据 PASS=102 FAIL=0（0.9 s）· out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）（0.6 s）· GUI 套件 PASS=245 FAIL=0（17.1 s）· ecommerce 门禁 PASS=1574 FAIL=0 WARN=3（17.9 s）· ps-decode === 全部通过（3.1 s）· L1 探针自测 ALL GREEN（2.1 s）· 登记工具 === 全部通过（0.9 s；末行「参数不完整：缺 --stage-ordinal=<阶段序>」为自测负例形态，退出码 0，同 E139）· 差分器 === 全部通过（4.4 s）· relay-capture-encoding === 全部通过（49.0 s）· 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个（3.5 s）。
- 导出数不变：e36 恒 63 · 覆盖库恒 9 · 新增可达性库恒 5 · GUI 套件 122 · 宿主 MCP 工具 27。

### 4.6 边界与未做

- 未跑真站套件（`phase3s` / `phase3q` · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改探针工具 · 未改窗口 / 显示设置 · 未改历史台账条目（只追加）。
- 家族其余 **64** 格仍未实测；全新高度未测 32 个。
- 本轮 L1 全量为**同一工作树内容的重复验证**（假阳根因见 §二），不掩盖探针口径缺陷，但按家规照跑照登记。

## 五、L1 全量实跑与登记（E142 · 序 363）

- 命令：`node tools/run-gui-suites.cjs --l1-stage=E142 --l1-stage-ordinal=363`（cwd 仓库根；窗口 19:57:03 → 20:34:34 +08，**约 37 分 31 秒**；日志 `C:/Temp/ecclaw-verify/e142/l1-full-stage.out.log` 409 行 / 16,128 B）。
- 结果：**122 套 · PASS 3981 / FAIL 0 / SKIP 5**；`=== ZERO: 0 个零断言套件 ===` · `=== 缺段: 0 个套件阶段未跑全 ===` · `=== 豁免: 0 个套件 rc≠0 但不计红 ===` · `=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===` · `=== ALL: 3981 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===`。
- 自动登记：跑批器已追加 `docs/relay/l1-full-runs.json`（**16 → 17 条**），末条 = `{ stage: "E142", stage_ordinal: 363, date: "2027-01-02", suites: 122, pass: 3981, fail: 0, skip: 5, summary: "C:/Temp/ecclaw-verify/runs/2027-01-02T11-57-03-554Z-754496/gui-summary.txt" }`；summary 文件存在（5,327 B）。
- 跑批收尾：夹具 8897（pid 710768）/ 8898（pid 757528）已回收（reclaimed）· 自带实例端口 9238 回收（pid 866400 / 880120 均无残留存活进程）。
- **差分判读四栏（铁律 83）**：`node tools/regress-diff.cjs <E141 summary> <E142 summary> --logs=C:/Temp/ecclaw-verify/runs/2027-01-02T11-57-03-554Z-754496 --json=C:/Temp/ecclaw-verify/e142/regress-diff-e142.json`：
  - **新增**：`0 项`（其中必须单跑复核 `0 项`；待单跑复核清单 0 项）。
  - **消失 / 自愈**：`0 项`（healed 0 · lost 0）。
  - **计数变化**：套件数 122（上轮 122）· PASS 3981 → **3981**（±0）· FAIL 0 → **0**。
  - **红点归属**：上轮（E141）与本轮均 0 红点；扣除新增红点后 PASS=3981 FAIL=0（全绿）。

## 六、产物与提交

- 文档五件（均带且仅带 1 个回执占位符，提交后由 `fill-receipt-142.cjs` 回填）：
  - `docs/ecommerce-integration/ec-142-report.md`（本报告，新建）
  - `docs/ecommerce-integration/ec-36-visual-audit-usage.md` 新增 §一百零二
  - `docs/relay/c46-gate-baseline.md` 新增 §一百六十五
  - `README.md` 新增 §5.355 + 索引行更新（截至 §5.355）
  - `task.md` 第三百六十三阶段
- 台账：`docs/relay/l1-full-runs.json`（16 → 17 条，末条 E142 / 序 363）。
- 提交（逐文件点名 `git add --`，三段不 amend）：
  - ① docs(verify)（2 文件：报告 + usage）
  - ② docs(ledger)（4 文件：c46 + README + task.md + `docs/relay/l1-full-runs.json`）
  - ③ docs(ledger) 回填回执（5 文件）
- `handoff-ecclaw-ecommerce-e142-2027-01-02.md` 按家规不入库（gitignored）。
- 临时产物：`C:/Temp/ecclaw-verify/e142/`（candidates142.json · facts-e142.json · reachable-grid-e142-final.json · l1-stage-count-e142.json · gate-*.log · gates-stage.out.log · resume142.log · l1-full-stage.out.log · regress-diff-e142.json）。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `8b507fe`（2 文件：`docs/ecommerce-integration/ec-142-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `4502108`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——本轮探针 **TRIGGERED**（条件① 共享契约三文件自 2027-01-02 起改动（E140 同日提交 `525c7ee` 被计入）· 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 17 条，末条 E142 · 序 363 · 2027-01-02 · 122 套 3981/0/5）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件；`docs/relay/l1-full-runs.json` 无占位符）
  - `handoff-ecclaw-ecommerce-e142-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E143 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E143 --stage-ordinal=364`（E142 已实跑 L1 全量并登记 ⇒ 条件② 自 E142 起重新起算；注意条件① 同日口径 —— 若 E143 仍在 2027-01-02 开工，`--since=2027-01-02` 会继续把 E140 的契约提交 `525c7ee` 计入 ⇒ 探针仍报 TRIGGERED，须按探针跑 L1 并登记，或跨日后自然消解）；视觉审计可继续**全新高度第二十六批六格**（从 `C:/Temp/ecclaw-verify/e142/reachable-grid-e142-final.json` 盘上反推）。

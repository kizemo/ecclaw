# ecclaw 电商工具箱 E137 报告：全新高度第二十一批六格（2520/2522 × 1404 / 1449 / 1531）+ 余额 162 → 168 · 零产品代码改动验证轮（L1 探针未触发）

> 日期：2027-01-01 · 阶段序：**358** · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e136-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十九 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十八

## 一、背景与选题

- **选题**：E136 交接卡 §十「下一棒 E137（阶段序 358）」—— 从 `C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json` 反推**全新高度第二十一批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1404 / 1449 / 1531**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E136 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **162** · 未测 **94**；已测高度 **81**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）。

---

## 二、开工判定（探针）· 未触发

```
node tools/l1-stage-count.cjs --stage=E137 --stage-ordinal=358 --json=C:/Temp/ecclaw-verify/e137/l1-stage-count-e137.json
```

⇒ **EXIT 0**（**4,587 B** / 198 行 / sha16 `778DAE6E71271440` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T11:08:18.541Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 1`（`closed_count=0`+ `in_flight_count=1`〔E137〕· `threshold = 5`） | **否** |
| **判定** | `NOT_TRIGGERED` | **未触发 ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不登记** |

- **上次 L1 参照**：`last_l1_run` = **E136** · 序 **357** · 2027-01-01 · **122 套 3949/1/5**（summary `C:/Temp/ecclaw-verify/runs/2027-01-01T08-42-29-685Z-1221732/gui-summary.txt`）。
- **台账体检（探针内建）**：`ledger_audit.total` = **355** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=357` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=355` · `max_ordinal=357`。
- **结论**：探针判定 **NOT_TRIGGERED**（条件① 未触发 · 条件② 1 / 5（`closed_count=0` + `in_flight_count=1`〔E137〕））⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍为 E136 那条 · 序 357 · 122 套 3949 / 1 / 5）。

---

## 三、六格选题（全新高度第二十一批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json`（**52,758 B** / sha16 `33DE2E88390A966D` · generatedAt 2027-01-01T10:05:11.147Z）→ `C:/Temp/ecclaw-verify/e137/pick137.cjs` → `candidates137.json`（generatedAt 2027-01-01T11:08:42.931Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **162** · remaining **94** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 81** ⇒ **未测高度 47**（`midIndex = 23`）· 最低未测 **1404** · 未测中位 **1449** · 最高未测 **1531** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1404 | 1440×802 | y1377–1396 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1404 | 1441×802 | y1377–1396 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1449 | 1440×828 | y1422–1441 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1449 | 1441×828 | y1422–1441 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1531 | 1440×875 | y1504–1523 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1531 | 1441×875 | y1504–1523 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 4.1 六格总表（盘上回读 · `facts-e137.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1404 | 1440x802 | 370.3 s | 364.533 s | true | true | 2520×1404 | 否 | false | 28 | 10 | 2 | 0 |
| B | 2522x1404 | 1441x802 | 789.6 s | 784.472 s | true | true | 2522×1404 | 否 | false | 28 | 10 | 2 | 0 |
| C | 2520x1449 | 1440x828 | 476.0 s | 437.084 s | true | true | 2520×1449 | 否 | false | 28 | 10 | 2 | 0 |
| D | 2522x1449 | 1441x828 | 396.8 s | 388.396 s | true | true | 2522×1449 | 否 | false | 28 | 10 | 2 | 0 |
| E | 2520x1531 | 1440x875 | 403.1 s | 399.607 s | true | true | 2520×1532 | **是** | false | 28 | 14 | 0 | 2 |
| F | 2522x1531 | 1441x875 | 457.2 s | 453.848 s | true | true | 2522×1532 | **是** | false | 28 | 14 | 0 | 2 |

- 六格最终均 **EXIT 0**（包装器 `attempt` A=a3 / B=a6 / C=a1 / D=a3 / E=a1 / F=a1（A 格 第 1 次 600 s 硬超时、第 2 次 600 s 硬超时、第 3 次 exit=0；B 格 第 1 次 600 s 硬超时、第 2 次 600 s 硬超时、第 3 次 900 s 硬超时、第 4 次 900 s 硬超时、第 5 次 900 s 硬超时、第 6 次 exit=0；D 格 第 1 次 exit=1、第 2 次 exit=1、第 3 次 exit=0） · `leftoverKilled` 0/0/0/0/0/0） · A 格 第 1 次 600 s 硬超时、第 2 次 600 s 硬超时、第 3 次 exit=0，产物取第 3 次；B 格 第 1 次 600 s 硬超时、第 2 次 600 s 硬超时、第 3 次 900 s 硬超时、第 4 次 900 s 硬超时、第 5 次 900 s 硬超时、第 6 次 exit=0，产物取第 6 次；D 格 第 1 次 exit=1、第 2 次 exit=1、第 3 次 exit=0，产物取第 3 次；硬超时上限 600 / 900 s（首轮 600 s 跑批期间机器 CPU 99% 负载 ⇒ WMI 查询 17–29 s ⇒ A/B 各两次 600 s 超时，续跑放宽至 900 s；B 另经三次 900 s 超时后第 6 次 exit=0） · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 77,134 / 2609 / `B1891DF604221A0C` | 26,709 / 119 / `96166062BD5C1690` | 0 / 0 |
| B | 77,359 / 2609 / `8E6F8BCE696BADA9` | 26,711 / 119 / `D1753C6AF38444F7` | 0 / 0 |
| C | 76,888 / 2609 / `D583ADFEDF933A7C` | 26,710 / 119 / `EA31AD155DBFA543` | 0 / 0 |
| D | 77,108 / 2609 / `F0DEE78F30D2B8E5` | 26,710 / 119 / `78BEDE7ECE7DFD7A` | 0 / 0 |
| E | 75,803 / 2590 / `2EC36184911EE8FA` | 25,135 / 114 / `39C1289112C7B706` | 0 / 0 |
| F | 76,025 / 2590 / `9F9FB66E4CD7C44A` | 25,136 / 114 / `FE7BC4D4D6A2A7AE` | 0 / 0 |

### 4.2 本轮执行异常与恢复（如实记录）

- 本轮六格审计并非一次跑通，异常与恢复如实记录如下：① **首轮跑批**（`pipeline137.cjs audit` · 后台任务 `bg_5899b14d` · 约 19:00–20:39）期间宿主机器 CPU 96–99%（verysync / hipsdaemon / wmiprvse / weixin / 其他会话的 fluxlog、flutter_tester 等），`Get-CimInstance Win32_Process` 单次 **17–29 s**（E136 健康基线 11–15 s · `fixture-guard` 探测硬超时 20 s）⇒ A、B 各两次 600 s 超时（空产物）；D 两次 `exit=1`（内嵌 gui 自检 FAIL=2；根因＝A 格超时遗留的孤儿诱饵进程 PID 1325268 占 8898 端口 + WMI 慢）；E 在飞（约 20:30 起）被宿主终止、无 `runE.log`；原 `pipeline.log` 随任务被终止丢失（0 字节）。② **日志重建**：首轮 7 行按盘上目录 / 日志文件时间戳重建为 `pipeline-first.log`（头部注释注明「重建版 · 非进程直出」），并与 `resume137.log` 合并为 `pipeline.log`（15 行）。③ **恢复跑法**：`wait-resume137.cjs` 每 60 s 采样 CIM，连续 2 次 < 16000 ms 才启动（约等 17 min）；`resume137.cjs` 将单格硬超时放宽至 **900 s**（工具本身 `tools/fixture-guard.cjs` 的 20 s 探测超时**未改**），每格先清 `*e36-audit-*userdata*` 与 `*ecclaw-runner-selftest*` 残留 ⇒ A 第 3 次 exit=0（370.3 s）、D 第 3 次 exit=0（396.8 s）、E attempt 1 exit=0（403.1 s）、F attempt 1 exit=0（457.2 s）。④ **B 格**：`wait-runB137.cjs` 阈值达标后以 `resume137.cjs B --force` 启动，第 3 / 4 / 5 次仍 900 s 超时，第 6 次 exit=0（789.6 s · 22:57:18 → 23:10:22）；第 3 次曾在 21:46:25 产出 `ok=true` 报告并另存 `audit-2522x1404.good-2146`（30 文件）作旁证，但包装器该次仍记 TIMEOUT(900s)，**未**采用为取值产物——`facts-e137.json` 取值全部来自 `exit=0` 的末次 attempt。⑤ **门禁 gui 首跑异常与重跑**：23:13:04–23:20:15（431.1 s · exit=1）同样受高负载影响——`T17④` 4 条 FAIL（`spawnSync powershell.exe ETIMEDOUT` · 属主探测 fail-closed）⇒ CPU 回落至 57% 后重跑 `tools/run-gui-suites-selftest.cjs` ⇒ **PASS 245 / FAIL 0**（exit=0 · 101.0 s；首跑日志备份 `gate-gui.run1.log`，重跑记录追加进 `gates-stage.out.log`）。⑥ **未改项**：`tools/fixture-guard.cjs` 未改 · `docs/relay/l1-full-runs.json` 未改（仍 14 条，末条 E136）· `src/**` / `electron/**` / `resources/**` 未动。

### 4.3 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **2195×1187**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1404 ⇒ **y1377–1396 × x259–526** · H=1449 ⇒ **y1422–1441 × x259–526** · H=1531 ⇒ **y1504–1523 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1531） · 掩膜逃逸合计 **4** 条。

### 4.4 余额更新（实跑复核）

- 168 格名单（162 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json` **EXIT 0**（**52,434 B** / 3178 行 / sha16 `CF409E2AABE8B92E` · generatedAt 2027-01-01T15:23:02.019Z）· 可达格总数 **256** · matched **168** · **remainingCount 88** · `unmatched []` · `invalid []` ⇒ 已测 **162 → 168**、未测 **94 → 88**；已测高度 **81 → 84**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1404·1418·1435·1437·1449·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1500·1514·1531·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **84** · **单侧缺口 0**；全新高度未测 **47 → 44**。

### 4.5 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 4.6 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **88** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 1 / 5）。

---

## 五、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-137-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十八 · 改 `docs/relay/c46-gate-baseline.md` §一百五十九 · 改 `README.md` §5.350 + 索引行改截至 §5.350 · 改 `task.md` 第三百五十八阶段 · `docs/relay/l1-full-runs.json` **未改**（探针未触发 ⇒ 无 L1 登记）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e137-2027-01-01.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E138 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E138 --stage-ordinal=359`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E137 闭合后条件② 预期 2 / 5，以探针实跑输出为准）；视觉审计可继续**全新高度第二十二批六格**（从 `C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json` 盘上反推）。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `e576d11`（2 文件：`docs/ecommerce-integration/ec-137-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `37d56d3`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 1 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`（仍 14 条，末条 E136）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e137-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E138 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E138 --stage-ordinal=359`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E137 闭合后条件② 预期 2 / 5，以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十二批六格**（从 `C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json` 盘上反推）。

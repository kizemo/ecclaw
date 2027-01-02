# ecclaw 电商工具箱 E139 报告：全新高度第二十三批六格（2520/2522 × 1407 / 1447 / 1528）+ 余额 174 → 180 · 零产品代码改动验证轮（L1 探针未触发）

> 日期：2027-01-02 · 阶段序：**360** · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e138-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百六十一 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §一百

## 一、背景与选题

- **选题**：E138 交接卡 §十「下一棒 E139（阶段序 360）」—— 从 `C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json` 反推**全新高度第二十三批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1407 / 1447 / 1528**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E138 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **174** · 未测 **82**；已测高度 **87**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）。

---

## 二、开工判定（探针）· 未触发

```
node tools/l1-stage-count.cjs --stage=E139 --stage-ordinal=360 --json=C:/Temp/ecclaw-verify/e139/l1-stage-count-e139.json
```

⇒ **EXIT 0**（**4,817 B** / 211 行 / sha16 `13703153902B7965` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-02T02:34:03.880Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 3`（`closed_count=2`+ `in_flight_count=1`〔E139〕· `threshold = 5`） | **否** |
| **判定** | `NOT_TRIGGERED` | **未触发 ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不登记** |

- **上次 L1 参照**：`last_l1_run` = **E136** · 序 **357** · 2027-01-01 · **122 套 3949/1/5**（summary `C:/Temp/ecclaw-verify/runs/2027-01-01T08-42-29-685Z-1221732/gui-summary.txt`）。
- **台账体检（探针内建）**：`ledger_audit.total` = **357** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=357` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=357` · `max_ordinal=359`。
- **结论**：探针判定 **NOT_TRIGGERED**（条件① 未触发 · 条件② 3 / 5（`closed_count=2` + `in_flight_count=1`〔E139〕））⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍为 E136 那条 · 序 357 · 122 套 3949 / 1 / 5）。

---

## 三、六格选题（全新高度第二十三批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json`（**52,110 B** / sha16 `92B28AB27F5CD2D7` · generatedAt 2027-01-02T02:28:23.379Z）→ `C:/Temp/ecclaw-verify/e139/pick139.cjs` → `candidates139.json`（generatedAt 2027-01-02T02:34:42.601Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **174** · remaining **82** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 87** ⇒ **未测高度 41**（`midIndex = 20`）· 最低未测 **1407** · 未测中位 **1447** · 最高未测 **1528** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1407 | 1440×804 | y1380–1399 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1407 | 1441×804 | y1380–1399 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1447 | 1440×827 | y1420–1439 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1447 | 1441×827 | y1420–1439 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1528 | 1440×873 | y1501–1520 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1528 | 1441×873 | y1501–1520 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 4.1 六格总表（盘上回读 · `facts-e139.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1407 | 1440x804 | 194.5 s | 177.504 s | true | true | 2520×1407 | 否 | false | 28 | 10 | 2 | 0 |
| B | 2522x1407 | 1441x804 | 194.7 s | 177.147 s | true | true | 2522×1407 | 否 | false | 28 | 10 | 2 | 0 |
| C | 2520x1447 | 1440x827 | 186.8 s | 169.246 s | true | true | 2520×1448 | **是** | false | 28 | 14 | 0 | 2 |
| D | 2522x1447 | 1441x827 | 186.4 s | 169.320 s | true | true | 2522×1448 | **是** | false | 28 | 14 | 0 | 2 |
| E | 2520x1528 | 1440x873 | 193.0 s | 176.504 s | true | true | 2520×1528 | 否 | false | 28 | 10 | 2 | 0 |
| F | 2522x1528 | 1441x873 | 203.4 s | 188.261 s | true | true | 2522×1528 | 否 | false | 28 | 10 | 2 | 0 |

- 六格最终均 **EXIT 0**（包装器 `attempt=1` × 6 · `leftoverKilled` 0/0/0/0/0/0） · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 76,882 / 2609 / `66DBE78B72653385` | 26,709 / 119 / `6B5B72B98B8A238F` | 0 / 0 |
| B | 77,101 / 2609 / `A0D409141524FCB6` | 26,709 / 119 / `3265D40AE570C851` | 0 / 0 |
| C | 75,578 / 2582 / `44714626BED5B1BD` | 25,135 / 114 / `7F8DDF8B8E9CC24F` | 0 / 0 |
| D | 75,800 / 2582 / `269BB1BF984C31E3` | 25,135 / 114 / `943F02DC76C80AF1` | 0 / 0 |
| E | 77,338 / 2617 / `B847B0434B9CBCC5` | 26,710 / 119 / `745F430FDB631AA7` | 0 / 0 |
| F | 77,557 / 2617 / `DA81E7E7CEFDE69F` | 26,710 / 119 / `D01E3D1612E22B1D` | 0 / 0 |

### 4.2 本轮执行异常与恢复（如实记录）

- 本轮六格审计**一次通过**（A–F 全部 `attempt=1` · `exit=0` · `leftoverKilled=0`，无超时、无重试；详见 `resume139.log` / `pipeline.log`）。开工前负载三判据全过：`os.cpus()` 3 s 空闲率 **76.4%**（>30%）· `Get-CimInstance Win32_Process -Filter "ProcessId=4"` **320 ms**（<5,000 ms）· `probe-owner.cjs` **400 ms**（<3 s）。未改项：`tools/fixture-guard.cjs` 未改 · `docs/relay/l1-full-runs.json` 未改（仍 14 条，末条 E136）· `src/**` / `electron/**` / `resources/**` 未动。

### 4.3 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **2195×1187**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1407 ⇒ **y1380–1399 × x259–526** · H=1447 ⇒ **y1420–1439 × x259–526** · H=1528 ⇒ **y1501–1520 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1447） · 掩膜逃逸合计 **4** 条。

### 4.4 余额更新（实跑复核）

- 180 格名单（174 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e139/reachable-grid-e139-final.json` **EXIT 0**（**51,786 B** / 3130 行 / sha16 `F849C940794BE8E3` · generatedAt 2027-01-02T02:58:07.366Z）· 可达格总数 **256** · matched **180** · **remainingCount 76** · `unmatched []` · `invalid []` ⇒ 已测 **174 → 180**、未测 **82 → 76**；已测高度 **87 → 90**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1404·1405·1407·1418·1435·1437·1447·1449·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1489·1500·1514·1528·1530·1531·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **90** · **单侧缺口 0**；全新高度未测 **41 → 38**。

### 4.5 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 自测结果:PASS 53 / FAIL 0 · 新增可达性 === 自测结果:PASS 99 / FAIL 0 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 === 自测结果：PASS 245 / FAIL 0 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 自测结果：PASS 35 / FAIL 0 · L1 探针自测 === 110 PASS / 0 FAIL === · 登记工具 === 56 PASS / 0 FAIL === · 差分器 === 自测结果：PASS 198 / FAIL 0 · relay-capture-encoding === 自测结果：PASS 237 / FAIL 0 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 4.6 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **76** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 3 / 5）。

---

## 五、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-139-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §一百 · 改 `docs/relay/c46-gate-baseline.md` §一百六十一 · 改 `README.md` §5.352 + 索引行改截至 §5.352 · 改 `task.md` 第三百六十阶段 · `docs/relay/l1-full-runs.json` **未改**（探针未触发 ⇒ 无 L1 登记）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e139-2027-01-02.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E140 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E140 --stage-ordinal=361`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E139 闭合后条件② 预期 4 / 5，以探针实跑输出为准）；视觉审计可继续**全新高度第二十四批六格**（从 `C:/Temp/ecclaw-verify/e139/reachable-grid-e139-final.json` 盘上反推）。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `8036261`（2 文件：`docs/ecommerce-integration/ec-139-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `8b03027`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 3 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`（仍 14 条，末条 E136）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e139-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E140 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E140 --stage-ordinal=361`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E139 闭合后条件② 预期 4 / 5，以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十四批六格**（从 `C:/Temp/ecclaw-verify/e139/reachable-grid-e139-final.json` 盘上反推）。

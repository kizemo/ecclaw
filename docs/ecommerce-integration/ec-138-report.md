# ecclaw 电商工具箱 E138 报告：全新高度第二十二批六格（2520/2522 × 1405 / 1489 / 1530）+ 余额 168 → 174 · 零产品代码改动验证轮（L1 探针未触发）

> 日期：2027-01-01 · 阶段序：**359** · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e137-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百六十 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十九

## 一、背景与选题

- **选题**：E137 交接卡 §十「下一棒 E138（阶段序 359）」—— 从 `C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json` 反推**全新高度第二十二批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1405 / 1489 / 1530**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E137 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **168** · 未测 **88**；已测高度 **84**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）。

---

## 二、开工判定（探针）· 未触发

```
node tools/l1-stage-count.cjs --stage=E138 --stage-ordinal=359 --json=C:/Temp/ecclaw-verify/e138/l1-stage-count-e138.json
```

⇒ **EXIT 0**（**4,704 B** / 205 行 / sha16 `CD0FA8A933EBA946` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T15:36:36.235Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 2`（`closed_count=1`+ `in_flight_count=1`〔E138〕· `threshold = 5`） | **否** |
| **判定** | `NOT_TRIGGERED` | **未触发 ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不登记** |

- **上次 L1 参照**：`last_l1_run` = **E136** · 序 **357** · 2027-01-01 · **122 套 3949/1/5**（summary `C:/Temp/ecclaw-verify/runs/2027-01-01T08-42-29-685Z-1221732/gui-summary.txt`）。
- **台账体检（探针内建）**：`ledger_audit.total` = **356** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=357` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=356` · `max_ordinal=358`。
- **结论**：探针判定 **NOT_TRIGGERED**（条件① 未触发 · 条件② 2 / 5（`closed_count=1` + `in_flight_count=1`〔E138〕））⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍为 E136 那条 · 序 357 · 122 套 3949 / 1 / 5）。

---

## 三、六格选题（全新高度第二十二批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json`（**52,434 B** / sha16 `CF409E2AABE8B92E` · generatedAt 2027-01-01T15:23:02.019Z）→ `C:/Temp/ecclaw-verify/e138/pick138.cjs` → `candidates138.json`（generatedAt 2027-01-01T15:37:35.805Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **168** · remaining **88** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 84** ⇒ **未测高度 44**（`midIndex = 22`）· 最低未测 **1405** · 未测中位 **1489** · 最高未测 **1530** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1405 | 1440×803 | y1378–1397 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1405 | 1441×803 | y1378–1397 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1489 | 1440×851 | y1462–1481 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1489 | 1441×851 | y1462–1481 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1530 | 1440×874 | y1503–1522 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1530 | 1441×874 | y1503–1522 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 4.1 六格总表（盘上回读 · `facts-e138.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1405 | 1440x803 | 189.3 s | 171.773 s | true | true | 2520×1406 | **是** | false | 28 | 14 | 0 | 2 |
| B | 2522x1405 | 1441x803 | 185.5 s | 167.869 s | true | true | 2522×1406 | **是** | false | 28 | 14 | 0 | 2 |
| C | 2520x1489 | 1440x851 | 186.1 s | 168.807 s | true | true | 2520×1490 | **是** | false | 28 | 14 | 0 | 2 |
| D | 2522x1489 | 1441x851 | 184.9 s | 167.342 s | true | true | 2522×1490 | **是** | false | 28 | 14 | 0 | 2 |
| E | 2520x1530 | 1440x874 | 188.1 s | 170.677 s | true | true | 2520×1530 | 否 | false | 28 | 10 | 2 | 0 |
| F | 2522x1530 | 1441x874 | 185.4 s | 168.819 s | true | true | 2522×1530 | 否 | false | 28 | 10 | 2 | 0 |

- 六格最终均 **EXIT 0**（包装器 `attempt` A=a2 / B=a1 / C=a1 / D=a1 / E=a1 / F=a1（A 格 第 1 次 900 s 硬超时、第 2 次 exit=0） · `leftoverKilled` 0/0/0/0/0/0） · A 格 第 1 次 900 s 硬超时、第 2 次 exit=0，产物取第 2 次；硬超时上限 900 s（A 格 第 1 次 900 s 硬超时、第 2 次 exit=0） · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 75,579 / 2582 / `C75AB218FF754D0E` | 25,134 / 114 / `8AB089DEF9976D4F` | 0 / 0 |
| B | 75,797 / 2582 / `C379DD3011AC8E13` | 25,134 / 114 / `A01D0BADD637F75A` | 0 / 0 |
| C | 75,792 / 2590 / `1745A6196060E79E` | 25,135 / 114 / `95C5590A7EA61D86` | 0 / 0 |
| D | 76,015 / 2590 / `FB7F06D67B3C582A` | 25,135 / 114 / `508D7A2500918C7F` | 0 / 0 |
| E | 77,349 / 2617 / `BBCE3505F3CF29A5` | 26,710 / 119 / `E05CF3020B1D8273` | 0 / 0 |
| F | 77,565 / 2617 / `2976741D5F207E80` | 26,710 / 119 / `3A6AF580774B0DBE` | 0 / 0 |

### 4.2 本轮执行异常与恢复（如实记录）

- 本轮六格审计如实记录如下：① **首轮阻断（2027-01-01 23:36 起 · 前一会话）**：宿主机 `WmiPrvSE` 持续空转、CPU 空闲率 0–10%，任意 WMI 查询 23.8–36.8 s ⇒ 超过 `tools/fixture-guard.cjs` 硬编码的 20 s 探测超时；A 格 attempt1 900 s 硬超时、attempt2 exit=1（内嵌 gui 242 PASS / 3 FAIL · `baselineMatch=false`，失败产物保留 `audit-2520x1405.attempt2/` · 前次 attempt2 因 driver 被强杀未写入 `resume138.log`），重启 Winmgmt 无效 ⇒ 按家规写阻断交接卡停下，未伪造任何读数。② **恢复复测（2027-01-02）**：机器于 2027-01-02 08:03:22 重启；本会话按续跑判据复测：`os.cpus()` 3 s 空闲率 **84.5%**（>30%）· `Get-CimInstance Win32_Process -Filter "ProcessId=4"` **288.7 ms**（<5,000 ms）· `probe-owner.cjs` **483 ms**（<3 s）⇒ 判据全过（取证 `recovery-check.log`）⇒ 归档失败目录后以 `resume138.cjs A B C D E F`（单格 900 s 硬超时、每格先清残留）顺序重跑（`resume138.cjs` 按已落盘日志把 A 格续跑记为 attempt=2），六格结果见 §4.1 与 `pipeline.log`。③ **未改项**：`tools/fixture-guard.cjs` 未改 · `docs/relay/l1-full-runs.json` 未改（仍 14 条，末条 E136）· `src/**` / `electron/**` / `resources/**` 未动。

### 4.3 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **2195×1187**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1405 ⇒ **y1378–1397 × x259–526** · H=1489 ⇒ **y1462–1481 × x259–526** · H=1530 ⇒ **y1503–1522 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **4**（高度 1405 / 1489） · 掩膜逃逸合计 **8** 条。

### 4.4 余额更新（实跑复核）

- 174 格名单（168 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json` **EXIT 0**（**52,110 B** / 3154 行 / sha16 `92B28AB27F5CD2D7` · generatedAt 2027-01-02T02:28:23.379Z）· 可达格总数 **256** · matched **174** · **remainingCount 82** · `unmatched []` · `invalid []` ⇒ 已测 **168 → 174**、未测 **88 → 82**；已测高度 **84 → 87**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1404·1405·1418·1435·1437·1449·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1489·1500·1514·1530·1531·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **87** · **单侧缺口 0**；全新高度未测 **44 → 41**。

### 4.5 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 自测结果:PASS 53 / FAIL 0 · 新增可达性 === 自测结果:PASS 99 / FAIL 0 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 === 自测结果：PASS 245 / FAIL 0 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 自测结果：PASS 35 / FAIL 0 · L1 探针自测 === 110 PASS / 0 FAIL === · 登记工具 === 56 PASS / 0 FAIL === · 差分器 === 自测结果：PASS 198 / FAIL 0 · relay-capture-encoding === 自测结果：PASS 237 / FAIL 0 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 4.6 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **82** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 2 / 5）。

---

## 五、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-138-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十九 · 改 `docs/relay/c46-gate-baseline.md` §一百六十 · 改 `README.md` §5.351 + 索引行改截至 §5.351 · 改 `task.md` 第三百五十九阶段 · `docs/relay/l1-full-runs.json` **未改**（探针未触发 ⇒ 无 L1 登记）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e138-2027-01-01.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E139 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E139 --stage-ordinal=360`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E138 闭合后条件② 预期 3 / 5，以探针实跑输出为准）；视觉审计可继续**全新高度第二十三批六格**（从 `C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json` 盘上反推）。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `ffd1866`（2 文件：`docs/ecommerce-integration/ec-138-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c426ba9`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 2 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`（仍 14 条，末条 E136）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e138-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E139 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E139 --stage-ordinal=360`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E138 闭合后条件② 预期 3 / 5，以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十三批六格**（从 `C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json` 盘上反推）。

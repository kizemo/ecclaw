# ecclaw 电商工具箱 E136 报告：全新高度第二十批六格（2520/2522 × 1402 / 1488 / 1533）+ 余额 156 → 162 + L1 全量实跑登记

> 日期：2027-01-01 · 阶段序：**357** · 性质：**零产品代码改动验证轮 + L1 全量实跑轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e135-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十八 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十七

## 一、背景与选题

- **选题**：E135 交接卡 §九「下一棒 E136（阶段序 357）」—— 从 `C:/Temp/ecclaw-verify/e135/reachable-grid-e135-final.json` 反推**全新高度第二十批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1402 / 1488 / 1533**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E135 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **156** · 未测 **100**；已测高度 **78**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）。

---

## 二、开工判定（探针）· 条件② 实测触发

```
node tools/l1-stage-count.cjs --stage=E136 --stage-ordinal=357 --json=C:/Temp/ecclaw-verify/e136/l1-stage-count-e136.json
```

⇒ **EXIT 0**（**4,863 B** / 215 行 / sha16 `D114B6B7E271303F` · `verdict = TRIGGERED` · generated_at 2027-01-01T07:11:56.289Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 5`（`closed_count=4`〔E132 + E133 + E134 + E135〕+ `in_flight_count=1`〔E136〕· `threshold = 5`） | **是** |
| **判定** | `TRIGGERED` | **必跑 L1 全量 + 必登记** |

- **上次 L1 参照**：`last_l1_run` = **E131** · 序 **352** · 2026-12-31 · **122 套 3968/1/5**（summary `C:/Temp/ecclaw-verify/runs/2026-12-31T15-48-54-376Z-778852/gui-summary.txt`）。
- **E135 交接卡 §九 第 1 步**：该卡已预告 E135 闭合后条件② 预期 5 / 5 ⇒ 本轮**必须真跑 L1 全量 + 必须登记**，不是「跑完探针就算」。
- **台账体检（探针内建）**：`ledger_audit.total` = **354** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=352` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=354` · `max_ordinal=356`。
- **结论**：探针判定 **TRIGGERED**（条件① 未触发 · 条件② 5 / 5（`closed_count=4` + `in_flight_count=1`〔E136〕））⇒ **必跑 L1 全量 + 必登记** `docs/relay/l1-full-runs.json`（13 条 → 14 条）。

---
## 三、L1 全量实跑（122 套）+ 登记

- **实跑**：`node tools/run-gui-suites.cjs` ⇒ ****122 套 · PASS=3949 / FAIL=1 / SKIP=5****（EXIT 1 · 墙钟 4861 s · 跑批目录 `C:/Temp/ecclaw-verify/runs/2027-01-01T08-42-29-685Z-1221732` · summary `C:/Temp/ecclaw-verify/runs/2027-01-01T08-42-29-685Z-1221732/gui-summary.txt`）。
- **起跑插曲**：第 1 次起跑在夹具世代 preflight 阶段 fail-closed（`fixture-guard` 属主探测 `powershell.exe` 单 PID `Get-CimInstance Win32_Process` 超时 20 s ⇒ 端口 8897 属主不可判定 ⇒ **未跑任何套件**，写 ABORT-only summary 到 `C:/Temp/ecclaw-verify/runs/2027-01-01T08-33-44-798Z-1199584`）；清掉本轮自家 `fixture-writer.cjs` 残留进程后重试 ⇒ 第 2 次成功起跑（即上列跑批目录）。ABORT-only 目录不作基线、不进登记、不进差分。
- **登记**：`node tools/l1-record-run.cjs --summary=<summary> --stage=E136 --stage-ordinal=357 --scope=<gui-run-scope.json>` ⇒ `docs/relay/l1-full-runs.json` 由 **13 条 → 14 条**（追加式，历史条目逐字未改）· 盘上回读 **4,012 B** / 147 行 / sha256 `7C39603B4E2BB6161B9E7AE5A343A6C50FA0154407728F2540B7C67EA6094649`。
- **新条目**：`stage=E136` · `stage_ordinal=357` · `date=2027-01-01` · `suites=122` · `pass=3949` · `fail=1` · `skip=5`。
- **差分判读（`tools/regress-diff.cjs` · 四栏成文 · 家规「判读结论必须正式成文」）**：
  - **新增红点**：新增红点 **0** 项（必须单跑复核 **1** 项）
  - **消失**：本次相对 E131 的消失项见差分器输出（同名同数族按既有噪声处理）。
  - **计数变化**：PASS 3968 → 3949 · FAIL 1 → 1 · SKIP 5 → 5。
  - **红点归属**：新增红点 **0** 项（差分器另列「必须单跑复核 **1** 项」）：`phase124-gui-e2e.cjs` 在 L1 跑批中记 `1/0 rc=1`（class=TRUE_RED · 相对 E131 基线 `20/0` 少 19 条 PASS · 失败断言未留存；跑批日志紧邻其后出现「!! REAL 实例 @9238 已掉线 → 重启」）→ 经跑批器单跑 `node tools/run-gui-suites.cjs phase124` 复核 ⇒ **20/0/0 rc=0 复现不能**（单跑目录 `C:/Temp/ecclaw-verify/runs/2027-01-01T10-07-46-248Z-1279372`）⇒ 判**间歇性跑批红点、非本轮引入**（本轮零产品代码改动 `src/**` / `electron/**` / `resources/**` 全未动）；FAIL=1 为既有噪声 `phase95-e2e.cjs` `560/1`（与 E131 基线同名同数 · 不必单跑）；SKIP 5 条与 E131 同口径（**SKIP ≠ 回归**）。

---

## 四、六格选题（全新高度第二十批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e135/reachable-grid-e135-final.json`（**53,083 B** / sha16 `F6FE647F566A4C16` · generatedAt 2027-01-01T06:47:17.794Z）→ `C:/Temp/ecclaw-verify/e136/pick136.cjs` → `candidates136.json`（generatedAt 2027-01-01T07:17:29.207Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **156** · remaining **100** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 78** ⇒ **未测高度 50**（`midIndex = 25`）· 最低未测 **1402** · 未测中位 **1488** · 最高未测 **1533** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1402 | 1440×801 | y1375–1394 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1402 | 1441×801 | y1375–1394 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1488 | 1440×850 | y1461–1480 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1488 | 1441×850 | y1461–1480 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1533 | 1440×876 | y1506–1525 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1533 | 1441×876 | y1506–1525 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 五、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 5.1 六格总表（盘上回读 · `facts-e136.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1402 | 1440x801 | 459.9 s | 453.461 s | true | true | 2520×1402 | 否 | false | 28 | 10 | 2 | 0 |
| B | 2522x1402 | 1441x801 | 448.3 s | 442.438 s | true | true | 2522×1402 | 否 | false | 28 | 10 | 2 | 0 |
| C | 2520x1488 | 1440x850 | 367.2 s | 363.703 s | true | true | 2520×1488 | 否 | false | 28 | 10 | 2 | 0 |
| D | 2522x1488 | 1441x850 | 411.9 s | 407.154 s | true | true | 2522×1488 | 否 | false | 28 | 10 | 2 | 0 |
| E | 2520x1533 | 1440x876 | 368.9 s | 360.228 s | true | true | 2520×1533 | 否 | false | 28 | 10 | 2 | 0 |
| F | 2522x1533 | 1441x876 | 384.1 s | 379.547 s | true | true | 2522×1533 | 否 | false | 28 | 10 | 2 | 0 |

- 六格最终均 **EXIT 0**（包装器 `attempt` A=a3 / B=a1 / C=a1 / D=a1 / E=a1 / F=a1（A 格 第 1 次 exit=1、第 2 次 exit=1、第 3 次 exit=0） · `leftoverKilled` 0/0/0/0/0/0） · A 格 第 1 次 exit=1、第 2 次 exit=1、第 3 次 exit=0，产物取第 3 次；A 格前两次 exit=1 系内嵌 `gui` 门禁 243/2（非超时 · `tail` 未保留失败断言名 · 空闲单跑 `run-gui-suites-selftest.cjs` 245/0 · 第 3 次 A 格重跑 `gui` 245/0）⇒ 判为跑批负载下的时序抖动（推断） · 六格硬超时统一 **600 s**（沿 E135 口径由 420 s 放宽）· `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 77,125 / 2609 / `AF02403821552BFE` | 26,710 / 119 / `BBA2972A6543B1C1` | 0 / 0 |
| B | 77,346 / 2609 / `9C5AFBC79C6A1047` | 26,710 / 119 / `6F337F21E725F703` | 0 / 0 |
| C | 77,350 / 2617 / `44F33513071FAF36` | 26,710 / 119 / `2202A24ED862302A` | 0 / 0 |
| D | 77,572 / 2617 / `ECA03F1B984FFD0B` | 26,711 / 119 / `A1ED058CFDD50BA4` | 0 / 0 |
| E | 77,105 / 2617 / `EDDF18F95947DFE7` | 26,710 / 119 / `0C9711EC688DA603` | 0 / 0 |
| F | 77,327 / 2617 / `0E2F9EE2B7F18EA9` | 26,711 / 119 / `599743FE12A16E58` | 0 / 0 |

### 5.2 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **2195×1187**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1402 ⇒ **y1375–1394 × x259–526** · H=1488 ⇒ **y1461–1480 × x259–526** · H=1533 ⇒ **y1506–1525 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。

### 5.3 余额更新（实跑复核）

- 162 格名单（156 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json` **EXIT 0**（**52,758 B** / 3202 行 / sha16 `33DE2E88390A966D` · generatedAt 2027-01-01T10:05:11.147Z）· 可达格总数 **256** · matched **162** · **remainingCount 94** · `unmatched []` · `invalid []` ⇒ 已测 **156 → 162**、未测 **100 → 94**；已测高度 **78 → 81**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1418·1435·1437·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1500·1514·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **81** · **单侧缺口 0**；全新高度未测 **50 → 47**。

### 5.4 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 5.5 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **94** 格仍未实测 · 本轮已跑 L1 全量并登记（`docs/relay/l1-full-runs.json` 13 条 → 14 条）。

---

## 六、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-136-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十七 · 改 `docs/relay/c46-gate-baseline.md` §一百五十八 · 改 `README.md` §5.349 + 索引行改截至 §5.349 · 改 `task.md` 第三百五十七阶段 · 改 `docs/relay/l1-full-runs.json`（**L1 登记追加**，13 → 14 条）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e136-2027-01-01.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E137 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E137 --stage-ordinal=358`（E136 已实跑 L1 全量并登记 ⇒ 条件② 计数重新起算，以 E136 闭合后探针实跑输出为准）；视觉审计可继续**全新高度第二十一批六格**（从 `C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json` 盘上反推）。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `477f5ab`（2 文件：`docs/ecommerce-integration/ec-136-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `7013035`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（L1 登记追加 13 → 14 条））——本轮探针 **TRIGGERED**（条件② 5/5），已实跑 L1 全量（122 套 · 3949/1/5）并用 `tools/l1-record-run.cjs` 登记；差分无新增红点，另列「必须单跑复核 1 项」`phase124-gui-e2e.cjs`（跑批中记 1/0 rc=1）经跑批器单跑 ⇒ 20/0/0 rc=0 复现不能 ⇒ 判间歇性跑批红点、非本轮引入；FAIL=1 为既有噪声 `phase95-e2e.cjs` 560/1
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e136-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E137 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E137 --stage-ordinal=358`（E136 已实跑 L1 全量并登记 ⇒ 条件② 计数重新起算，以 E136 闭合后探针实跑输出为准）；视觉审计可继续**全新高度第二十一批六格**（从 `C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json` 盘上反推）。

# ecclaw 电商工具箱 E133 报告：全新高度第十七批六格（2520/2522 × 1395 / 1453 / 1538）+ 余额 138 → 144 · 零产品代码改动验证轮（L1 探针未触发）

> 日期：2027-01-01 · 阶段序：**354** · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e132-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十五 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十四

## 一、背景与选题

- **选题**：E132 交接卡 §十一「下一棒 E133（阶段序 354）」—— 从 `C:/Temp/ecclaw-verify/e132/reachable-grid-e132-final.json` 反推**全新高度第十七批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1395 / 1453 / 1538**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E132 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **138** · 未测 **118**；已测高度 **69**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）。

---

## 二、开工判定（探针）· 未触发

```
node tools/l1-stage-count.cjs --stage=E133 --stage-ordinal=354 --json=C:/Temp/ecclaw-verify/e133/l1-stage-count-e133.json
```

⇒ **EXIT 0**（**4,529 B** / 197 行 / sha16 `2110C8AFDC8AC8EF` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T01:22:05.667Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 2`（`closed_count=1`〔无新增闭合〕+ `in_flight_count=1`〔E133〕· `threshold = 5`） | **否** |
| **判定** | `NOT_TRIGGERED` | **未触发 ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不登记** |

- **上次 L1 参照**：`last_l1_run` = **E131** · 序 **352** · 2026-12-31 · **122 套 3968/1/5**（summary `C:/Temp/ecclaw-verify/runs/2026-12-31T15-48-54-376Z-778852/gui-summary.txt`）。
- **台账体检（探针内建）**：`ledger_audit.total` = **351** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=352` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=351` · `max_ordinal=353`。
- **结论**：探针判定 **NOT_TRIGGERED**（条件① 未触发 · 条件② 2 / 5（`closed_count=1` + `in_flight_count=1`〔E133〕））⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍为 E131 那条）。

---

## 三、六格选题（全新高度第十七批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e132/reachable-grid-e132-final.json`（**54,055 B** / sha16 `060CE774C678AC4E` · generatedAt 2027-01-01T01:00:06.133Z）→ `C:/Temp/ecclaw-verify/e133/pick133.cjs` → `candidates133.json`（generatedAt 2027-01-01T01:22:43.281Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **138** · remaining **118** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 69** ⇒ **未测高度 59**（`midIndex = 29`）· 最低未测 **1395** · 未测中位 **1453** · 最高未测 **1538** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1395 | 1440×797 | y1368–1387 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1395 | 1441×797 | y1368–1387 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1453 | 1440×830 | y1426–1445 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1453 | 1441×830 | y1426–1445 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1538 | 1440×879 | y1511–1530 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1538 | 1441×879 | y1511–1530 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 4.1 六格总表（盘上回读 · `facts-e133.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1395 | 1440x797 | 231.5 s | 216.499 s | true | true | 2520×1395 | 否 | false | 28 | 10 | 2 | 0 |
| B | 2522x1395 | 1441x797 | 233.8 s | 220.069 s | true | true | 2522×1395 | 否 | false | 28 | 10 | 2 | 0 |
| C | 2520x1453 | 1440x830 | 262.0 s | 254.470 s | true | true | 2520×1453 | 否 | false | 28 | 10 | 2 | 0 |
| D | 2522x1453 | 1441x830 | 265.5 s | 252.458 s | true | true | 2522×1453 | 否 | false | 28 | 10 | 2 | 0 |
| E | 2520x1538 | 1440x879 | 252.3 s | 238.712 s | true | true | 2520×1539 | **是** | false | 28 | 14 | 0 | 2 |
| F | 2522x1538 | 1441x879 | 250.2 s | 235.971 s | true | true | 2522×1539 | **是** | false | 28 | 14 | 0 | 2 |

- 六格均 `attempt=1`、`leftoverKilled=0`、**EXIT 0** · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 77,120 / 2609 / `5DF8259213DC5829` | 26,709 / 119 / `0594AFD3253ADE0B` | 0 / 0 |
| B | 77,341 / 2609 / `454517C8B4FB45BA` | 26,709 / 119 / `662B0DF221CB67E0` | 0 / 0 |
| C | 77,131 / 2609 / `B65423D14BDCF5BE` | 26,710 / 119 / `228A199FF7154489` | 0 / 0 |
| D | 77,352 / 2609 / `B5EB7C1C8A019EDC` | 26,710 / 119 / `1537E4D55B4DD1EB` | 0 / 0 |
| E | 75,799 / 2590 / `3B529D9447C1E677` | 25,135 / 114 / `0043F05834BE1164` | 0 / 0 |
| F | 76,020 / 2590 / `19AA7CAC5EC1E132` | 25,135 / 114 / `EAB8651C15057831` | 0 / 0 |

### 4.2 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **2195×1187**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1395 ⇒ **y1368–1387 × x259–526** · H=1453 ⇒ **y1426–1445 × x259–526** · H=1538 ⇒ **y1511–1530 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1538） · 掩膜逃逸合计 **4** 条。

### 4.3 余额更新（实跑复核）

- 144 格名单（138 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e133/reachable-grid-e133-final.json` **EXIT 0**（**53,731 B** / 3274 行 / sha16 `1969A535B0637A44` · generatedAt 2027-01-01T01:52:00.236Z）· 可达格总数 **256** · matched **144** · **remainingCount 112** · `unmatched []` · `invalid []` ⇒ 已测 **138 → 144**、未测 **118 → 112**；已测高度 **69 → 72**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1400·1418·1435·1437·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1500·1514·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **72** · **单侧缺口 0**；全新高度未测 **59 → 56**。

### 4.4 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 4.5 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **112** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 2 / 5）。

---

## 五、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-133-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十四 · 改 `docs/relay/c46-gate-baseline.md` §一百五十五 · 改 `README.md` §5.346 + 索引行改截至 §5.346 · 改 `task.md` 第三百五十四阶段 · `docs/relay/l1-full-runs.json` **未改**（探针未触发 ⇒ 无 L1 登记）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e133-2027-01-01.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E134 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E134 --stage-ordinal=355`（E133 闭合后条件② 预期 3 / 5 ⇒ 未达阈值，仍以探针实跑输出为准；若达阈值则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第十八批六格**（从 `C:/Temp/ecclaw-verify/e133/reachable-grid-e133-final.json` 盘上反推）。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `9390324`（2 文件：`docs/ecommerce-integration/ec-133-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c6bd2a4`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 2/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e133-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E134 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E134 --stage-ordinal=355`（E133 闭合后条件② 预期 3 / 5 ⇒ 未达阈值，仍以探针实跑输出为准）；视觉审计可继续**全新高度第十八批六格**（从 `C:/Temp/ecclaw-verify/e133/reachable-grid-e133-final.json` 盘上反推）。

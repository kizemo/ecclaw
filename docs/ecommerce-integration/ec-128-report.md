# ecclaw 电商工具箱 E128 报告：全新高度第十二批六格（2520/2522 × 1386 / 1479 / 1549）+ 余额 108 → 114 · 零产品代码改动验证轮（L1 探针未触发）

> 日期：2026-12-31 · 阶段序：**349** · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e127-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十九

## 一、背景与选题

- **选题**：E127 交接卡 §四「视觉审计续批（E128 主候选 · 方向已定 · 不用再问）」—— 从 `C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json` 反推**全新高度第十二批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1386 / 1479 / 1549**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E127 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **108** · 未测 **148**；已测高度 **54**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）。

---

## 二、开工判定（探针）· 未触发

```
node tools/l1-stage-count.cjs --stage=E128 --stage-ordinal=349 --json=C:/Temp/ecclaw-verify/e128/l1-stage-count-e128.json
```

⇒ **EXIT 0**（**4,355 B** / 189 行 / sha16 `10C3F2ADCDD298CF` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T11:59:58.834Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 2`（`closed_count=1`〔无新增闭合〕+ `in_flight_count=1`〔E128〕· `threshold = 5`） | **否** |
| **判定** | `NOT_TRIGGERED` | **未触发 ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不登记** |

- **上次 L1 参照**：`last_l1_run` = **E126** · 序 **347** · 2026-12-31 · **122 套 3969/0/5**（summary `C:/Temp/ecclaw-verify/runs/2026-12-31T04-17-08-140Z-781272/gui-summary.txt`）。
- **台账体检（探针内建）**：`ledger_audit.total` = **346** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=347` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=346` · `max_ordinal=348`。
- **结论**：探针判定 **NOT_TRIGGERED**（条件① 未触发 · 条件② 2 / 5（`closed_count=1` + `in_flight_count=1`〔E128〕））⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍为 E126 那条）。

---

## 三、六格选题（全新高度第十二批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json`（**55,675 B** / sha16 `923E812E5A96F0EA` · generatedAt 2026-12-31T11:28:35.349Z）→ `C:/Temp/ecclaw-verify/e128/pick128.cjs` → `candidates128.json`（generatedAt 2026-12-31T12:00:12.602Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **108** · remaining **148** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 54** ⇒ **未测高度 74**（`midIndex = 37`）· 最低未测 **1386** · 未测中位 **1479** · 最高未测 **1549** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1386 | 1440×792 | y1359–1378 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1386 | 1441×792 | y1359–1378 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1479 | 1440×845 | y1452–1471 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1479 | 1441×845 | y1452–1471 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1549 | 1440×885 | y1522–1541 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1549 | 1441×885 | y1522–1541 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 4.1 六格总表（盘上回读 · `facts-e128.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1386 | 1440x792 | 261.0 s | 247.026 s | true | true | 2520×1386 | 否 | false | 28 | 10 | 2 | 0 |
| B | 2522x1386 | 1441x792 | 221.7 s | 207.638 s | true | true | 2522×1386 | 否 | false | 28 | 10 | 2 | 0 |
| C | 2520x1479 | 1440x845 | 228.6 s | 211.778 s | true | true | 2520×1479 | 否 | false | 28 | 10 | 2 | 0 |
| D | 2522x1479 | 1441x845 | 211.1 s | 199.720 s | true | true | 2522×1479 | 否 | false | 28 | 10 | 2 | 0 |
| E | 2520x1549 | 1440x885 | 291.8 s | 276.500 s | true | true | 2520×1549 | 否 | false | 28 | 10 | 2 | 0 |
| F | 2522x1549 | 1441x885 | 246.3 s | 239.357 s | true | true | 2522×1549 | 否 | false | 28 | 10 | 2 | 0 |

- 六格均 `attempt=1`、`leftoverKilled=0`、**EXIT 0** · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 76,880 / 2609 / `F60551ED9B93F35E` | 26,709 / 119 / `EA7B04C7938DDBB0` | 0 / 0 |
| B | 77,100 / 2609 / `73749ABAD3C2BCC5` | 26,709 / 119 / `CB550900C4048141` | 0 / 0 |
| C | 77,125 / 2609 / `98AB8EC630C5D974` | 26,710 / 119 / `26523F07FB60C9FD` | 0 / 0 |
| D | 77,346 / 2609 / `D0DAA900060E6951` | 26,710 / 119 / `FD3B5D7168D36B74` | 0 / 0 |
| E | 77,338 / 2617 / `ACE0519C7D54C01D` | 26,710 / 119 / `97F8B5C02625F3E1` | 0 / 0 |
| F | 77,560 / 2617 / `30FF9F7B7F519E7E` | 26,710 / 119 / `3F0F312066AF05E9` | 0 / 0 |

### 4.2 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **2195×1187**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1386 ⇒ **y1359–1378 × x259–526** · H=1479 ⇒ **y1452–1471 × x259–526** · H=1549 ⇒ **y1522–1541 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。

### 4.3 余额更新（实跑复核）

- 114 格名单（108 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json` **EXIT 0**（**55,351 B** / 3394 行 / sha16 `8A5A73A69565DF80` · generatedAt 2026-12-31T12:32:49.739Z）· 可达格总数 **256** · matched **114** · **remainingCount 142** · `unmatched []` · `invalid []` ⇒ 已测 **108 → 114**、未测 **148 → 142**；已测高度 **54 → 57**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1400·1418·1435·1437·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1484·1500·1514·1540·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **57** · **单侧缺口 0**；全新高度未测 **74 → 71**。

### 4.4 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 4.5 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **142** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 2 / 5）。

---

## 五、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-128-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十九 · 改 `docs/relay/c46-gate-baseline.md` §一百五十 · 改 `README.md` §5.341 + 索引行改截至 §5.341 · 改 `task.md` 第三百四十九阶段 · `docs/relay/l1-full-runs.json` **未改**（探针未触发 ⇒ 无 L1 登记）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e128-2026-12-31.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E129 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E129 --stage-ordinal=350`（E128 闭合后条件② 预期 3 / 5）；视觉审计可继续**全新高度第十三批六格**（从 `C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json` 盘上反推）。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `b19aabf4c9dfe02a838dec2129eae54bea95f224`（2 文件：`docs/ecommerce-integration/ec-128-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `272af00e9924d1e805dbd2ae43a65c46a3371f7f`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 2/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e128-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E129 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E129 --stage-ordinal=350`；视觉审计可继续**全新高度第十三批六格**（从 `C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json` 盘上反推）。

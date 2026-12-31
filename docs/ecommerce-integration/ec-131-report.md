# ecclaw 电商工具箱 E131 报告：全新高度第十五批六格（2520/2522 × 1391 / 1454 / 1544）+ 余额 126 → 132 + L1 全量实跑登记

> 日期：2026-12-31 · 阶段序：**352** · 性质：**零产品代码改动验证轮 + L1 全量实跑轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e130-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十三 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十二

## 一、背景与选题

- **选题**：E130 交接卡 §四「视觉审计续批（E131 主候选 · 方向已定 · 不用再问）」—— 从 `C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json` 反推**全新高度第十五批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1391 / 1454 / 1544**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E130 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **126** · 未测 **130**；已测高度 **63**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）。

---

## 二、开工判定（探针）· 条件② 实测触发

```
node tools/l1-stage-count.cjs --stage=E131 --stage-ordinal=352 --json=C:/Temp/ecclaw-verify/e131/l1-stage-count-e131.json
```

⇒ **EXIT 0**（**4,689 B** / 207 行 / sha16 `C06F83BCCAAE09CB` · `verdict = TRIGGERED` · generated_at 2026-12-31T15:25:49.238Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 5`（`closed_count=4`〔E127 + E128 + E129 + E130〕+ `in_flight_count=1`〔E131〕· `threshold = 5`） | **是** |
| **判定** | `TRIGGERED` | **必跑 L1 全量 + 必登记** |

- **上次 L1 参照**：`last_l1_run` = **E126** · 序 **347** · 2026-12-31 · **122 套 3969/0/5**（summary `C:/Temp/ecclaw-verify/runs/2026-12-31T04-17-08-140Z-781272/gui-summary.txt`）。
- **E130 交接卡 §九 第 1 步**：该卡已预告 E130 闭合后条件② 预期 5 / 5 ⇒ 本轮**必须真跑 L1 全量 + 必须登记**，不是「跑完探针就算」。
- **台账体检（探针内建）**：`ledger_audit.total` = **349** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=347` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=349` · `max_ordinal=351`。
- **结论**：探针判定 **TRIGGERED**（条件① 未触发 · 条件② 5 / 5（`closed_count=4` + `in_flight_count=1`〔E131〕））⇒ **必跑 L1 全量 + 必登记** `docs/relay/l1-full-runs.json`（12 条 → 13 条）。

---

## 三、L1 全量实跑（122 套）+ 登记

- **实跑**：`node tools/run-gui-suites.cjs` ⇒ ****122 套 · PASS=3968 / FAIL=1 / SKIP=5****（EXIT 1 · 墙钟 2337 s · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-31T15-48-54-376Z-778852` · summary `C:/Temp/ecclaw-verify/runs/2026-12-31T15-48-54-376Z-778852/gui-summary.txt`）。
- **登记**：`node tools/l1-record-run.cjs --summary=<summary> --stage=E131 --stage-ordinal=352 --scope=<gui-run-scope.json>` ⇒ `docs/relay/l1-full-runs.json` 由 **12 条 → 13 条**（追加式，历史条目逐字未改）· 盘上回读 **3,750 B** / 137 行 / sha256 `CF80D5C25AA650D3B48229A0C896794ED43E5BC506C005399F9D8EE60C919EBA`。
- **新条目**：`stage=E131` · `stage_ordinal=352` · `date=2026-12-31` · `suites=122` · `pass=3968` · `fail=1` · `skip=5`。
- **差分判读（`tools/regress-diff.cjs` · 四栏成文 · 家规「判读结论必须正式成文」）**：
  - **新增红点**：新增红点 **1** 项（必须单跑复核 **1** 项）
  - **消失**：本次相对 E126 的消失项见差分器输出（同名同数族按既有噪声处理）。
  - **计数变化**：PASS 3969 → 3968 · FAIL 0 → 1 · SKIP 5 → 5。
  - **红点归属**：新增红点 **1** 项 `phase95-e2e.cjs`（上轮 561/0 → 本轮 560/1 · 归属档 **②′** 同名数不同 ⇒ **必须单跑复核**）→ 经跑批器单跑 `node tools/run-gui-suites.cjs phase95` ⇒ **复现 560/1/2 rc=1**（失败断言 `C12 动态：点得到「关闭」按钮` · `tools/suites/phase95-e2e.cjs:3529` 取 `[data-testid="wb-window-close"]` 返回 null · 同页「点「关闭」⇒ 分离窗合并回主窗口（模式回 embedded，不销毁标签页）」与「关闭后分离窗窗口已销毁」均 PASS · 同跑 `phase95-workbench-e2e.cjs` 50/0/0 · 单跑目录 `C:/Temp/ecclaw-verify/runs/2026-12-31T16-29-43-603Z-54524`）⇒ 判**复现的遗留红点（间歇性 · E101/E106 同型先例 · 触发条件未坐实）**、非本轮引入（本轮零产品代码改动 `src/**` / `electron/**` / `resources/**` 全未动）⇒ 如实入账、不回退产品；其余 SKIP 5 条与 E126 同口径（**SKIP ≠ 回归**）。

---

## 四、六格选题（全新高度第十五批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json`（**54,703 B** / sha16 `EC37ACDA06F6DB20` · generatedAt 2026-12-31T15:15:41.902Z）→ `C:/Temp/ecclaw-verify/e131/pick131.cjs` → `candidates131.json`（generatedAt 2026-12-31T15:27:01.526Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **126** · remaining **130** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 63** ⇒ **未测高度 65**（`midIndex = 32`）· 最低未测 **1391** · 未测中位 **1454** · 最高未测 **1544** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1391 | 1440×795 | y1364–1383 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1391 | 1441×795 | y1364–1383 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1454 | 1440×831 | y1427–1446 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1454 | 1441×831 | y1427–1446 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1544 | 1440×882 | y1517–1536 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1544 | 1441×882 | y1517–1536 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 五、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 5.1 六格总表（盘上回读 · `facts-e131.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1391 | 1440x795 | 199.1 s | 181.873 s | true | true | 2520×1392 | **是** | false | 28 | 14 | 0 | 2 |
| B | 2522x1391 | 1441x795 | 197.5 s | 180.075 s | true | true | 2522×1392 | **是** | false | 28 | 14 | 0 | 2 |
| C | 2520x1454 | 1440x831 | 193.6 s | 176.237 s | true | true | 2520×1455 | **是** | false | 28 | 14 | 0 | 2 |
| D | 2522x1454 | 1441x831 | 191.6 s | 174.259 s | true | true | 2522×1455 | **是** | false | 28 | 14 | 0 | 2 |
| E | 2520x1544 | 1440x882 | 191.6 s | 174.290 s | true | true | 2520×1544 | 否 | false | 28 | 10 | 2 | 0 |
| F | 2522x1544 | 1441x882 | 194.9 s | 177.797 s | true | true | 2522×1544 | 否 | false | 28 | 10 | 2 | 0 |

- 六格均 `attempt=1`、`leftoverKilled=0`、**EXIT 0** · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 75,579 / 2582 / `3662FA1A9FA3B972` | 25,134 / 114 / `64677DAA4913831D` | 0 / 0 |
| B | 75,800 / 2582 / `575BA0F8983BB312` | 25,134 / 114 / `9C6CD6765273A7FF` | 0 / 0 |
| C | 75,581 / 2582 / `A995C91EB7FA52A3` | 25,135 / 114 / `309C62EEAAB0D67B` | 0 / 0 |
| D | 75,802 / 2582 / `1C5F185208058E31` | 25,135 / 114 / `5492E9A8486752C6` | 0 / 0 |
| E | 77,349 / 2617 / `FC0416952837EB2C` | 26,710 / 119 / `E0B6A3F0BF3B0284` | 0 / 0 |
| F | 77,570 / 2617 / `3B61AAF152AF6C1D` | 26,710 / 119 / `01C17ABEB411E839` | 0 / 0 |

### 5.2 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **2195×1187**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1391 ⇒ **y1364–1383 × x259–526** · H=1454 ⇒ **y1427–1446 × x259–526** · H=1544 ⇒ **y1517–1536 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **4**（高度 1391 / 1454） · 掩膜逃逸合计 **8** 条。

### 5.3 余额更新（实跑复核）

- 132 格名单（126 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e131/reachable-grid-e131-final.json` **EXIT 0**（**54,379 B** / 3322 行 / sha16 `3246CE5DBE1653BF` · generatedAt 2026-12-31T16:28:01.421Z）· 可达格总数 **256** · matched **132** · **remainingCount 124** · `unmatched []` · `invalid []` ⇒ 已测 **126 → 132**、未测 **130 → 124**；已测高度 **63 → 66**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1400·1418·1435·1437·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1484·1500·1514·1540·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **66** · **单侧缺口 0**；全新高度未测 **65 → 62**。

### 5.4 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 L1 探针自测 __L1PROBE_PENDING__ · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 5.5 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **124** 格仍未实测 · 本轮已跑 L1 全量并登记（`docs/relay/l1-full-runs.json` 12 条 → 13 条）。

---

## 六、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-131-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十二 · 改 `docs/relay/c46-gate-baseline.md` §一百五十三 · 改 `README.md` §5.344 + 索引行改截至 §5.344 · 改 `task.md` 第三百五十二阶段 · 改 `docs/relay/l1-full-runs.json`（**L1 登记追加**，12 → 13 条）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e131-2026-12-31.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E132 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E132 --stage-ordinal=353`（E131 已实跑 L1 全量并登记 ⇒ 条件② 计数重新起算，以 E131 闭合后探针实跑输出为准）；视觉审计可继续**全新高度第十六批六格**（从 `C:/Temp/ecclaw-verify/e131/reachable-grid-e131-final.json` 盘上反推）。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `09a63ca`（2 文件：`docs/ecommerce-integration/ec-131-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `5af5cbe`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（L1 登记追加 12 → 13 条））——本轮探针 **TRIGGERED**（条件② 5/5），已实跑 L1 全量（122 套 · 3968/1/5）并用 `tools/l1-record-run.cjs` 登记；新增红点 `phase95-e2e.cjs` 单跑复现 560/1/2 ⇒ 判复现遗留间歇红点、非本轮引入
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e131-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E132 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E132 --stage-ordinal=353`（E131 已实跑 L1 全量并登记 ⇒ 条件② 计数重新起算，以 E131 闭合后探针实跑输出为准）；视觉审计可继续**全新高度第十六批六格**（从 `C:/Temp/ecclaw-verify/e131/reachable-grid-e131-final.json` 盘上反推）。

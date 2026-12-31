# ecclaw 电商工具箱 E125 报告：全新高度第九批六格（2520/2522 × 1381 / 1461 / 1554）+ 余额 90 → 96 + 48 高度双宽全配

> 日期：2026-12-31 · 阶段序：**346** · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e124-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十七 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十六

## 一、背景与选题

- **选题**：E124 交接卡 §五 候选 1（**建议** · 主候选）——「**E125 = 全新高度第九批六格**（不跑 L1 全量，探针预期 `NOT_TRIGGERED`）」。按规则取**最低未测 · 未测中位 · 最高未测**三个高度 × 两宽 2520 / 2522 ⇒ **1381 / 1461 / 1554**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E123 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **90** · 未测 **166**；已测高度 **45**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树遗留（诚实记录）**：本轮开工时工作树含 3 个 **E124 收尾后未入库**的护栏加固补丁文件（`.minimax/README.md` · `tools/guard-git-usage-selftest.cjs` · `tools/guard-git-usage.cjs`，mtime 2026-12-31 11:20–11:21）⇒ 本轮**开工前归位入库**（单独 `fix(tools)` 提交，逐文件点名），不计入 E125 写集；E125 自身仍为**零产品代码改动轮**。

---

## 二、开工判定（探针）

```
node tools/l1-stage-count.cjs --stage=E125 --stage-ordinal=346 --json=C:/Temp/ecclaw-verify/e125/l1-stage-count-e125.json
```

⇒ **EXIT 0**（**4,407 B** / 193 行 / sha16 `6D53BAD94505E5B8` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T03:23:00.593Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 4`（`closed_count=3`〔E122 + E123 + E124〕+ `in_flight_count=1`〔E125〕· `threshold = 5`） | **否** |
| **判定** | `NOT_TRIGGERED` | **不跑 L1 全量** |

- **上次 L1 参照**：`last_l1_run` = **E121** · 序 **342** · 2026-12-30 · **122 套 3969/0/5**（summary `C:/Temp/ecclaw-verify/runs/2026-12-30T16-03-41-455Z-588716/gui-summary.txt`）。
- **登记**：`docs/relay/l1-full-runs.json` **未动** —— 仍 **11 条** / **3,228 B** / 117 行 / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`（与 HEAD 逐字节一致）。
- **家规校验**：本轮为**零产品代码改动轮**（条件① 未触发）；条件② 独立判定 = **4 / 5 < 5** ⇒ **不跑 L1 全量**成立。
- **台账体检（探针内建）**：`ledger_audit.total` = **343** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=342` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=343` · `max_ordinal=345`。

---

## 三、六格选题（全新高度第九批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e123/reachable-grid-e123-final.json`（**56,646 B** / sha16 `5D1E9F8C9BA7CE4A` · generatedAt 2026-12-31T01:12:58.851Z）→ `C:/Temp/ecclaw-verify/e125/pick125.cjs` → `candidates125.json`（generatedAt 2026-12-31T03:26:25.090Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **90** · remaining **166** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 45** ⇒ **未测高度 83**（`midIndex = 41`）· 最低未测 **1381** · 未测中位 **1461** · 最高未测 **1554** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1381 | 1440×789 | y1354–1373 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1381 | 1441×789 | y1354–1373 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1461 | 1440×835 | y1434–1453 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1461 | 1441×835 | y1434–1453 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1554 | 1440×888 | y1527–1546 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1554 | 1441×888 | y1527–1546 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 4.1 六格总表（盘上回读 · `facts-e125.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1381 | 1440x789 | 191.6 s | 174.143 s | true | true | 2520×1381 | 否 | false | 28 | 10 | 2 | 0 |
| B | 2522x1381 | 1441x789 | 191.8 s | 174.261 s | true | true | 2522×1381 | 否 | false | 28 | 10 | 2 | 0 |
| C | 2520x1461 | 1440x835 | 196.8 s | 179.366 s | true | true | 2520×1462 | **是** | false | 28 | 14 | 0 | 2 |
| D | 2522x1461 | 1441x835 | 194.7 s | 177.387 s | true | true | 2522×1462 | **是** | false | 28 | 14 | 0 | 2 |
| E | 2520x1554 | 1440x888 | 200.8 s | 183.714 s | true | true | 2520×1554 | 否 | false | 28 | 10 | 2 | 0 |
| F | 2522x1554 | 1441x888 | 226.4 s | 212.410 s | true | true | 2522×1554 | 否 | false | 28 | 10 | 2 | 0 |

- 六格均 `attempt=1`、`leftoverKilled=0`（无 `e36-audit-*userdata` 残留需清理）、**EXIT 0** · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 77,116 / 2609 / `649F96A97DFEFE43` | 26,709 / 119 / `952541CED0E1FBBD` | 0 / 0 |
| B | 77,339 / 2609 / `9C5D9F2D56679425` | 26,709 / 119 / `2C8BD1938BDD669C` | 0 / 0 |
| C | 75,580 / 2582 / `5363C25E1CEDC242` | 25,135 / 114 / `B35E7ABC13154328` | 0 / 0 |
| D | 75,800 / 2582 / `16D1732A55FFC672` | 25,135 / 114 / `151DAD32B32C3216` | 0 / 0 |
| E | 77,102 / 2617 / `0621F606B8B24C1C` | 26,710 / 119 / `731872D3654E6D3C` | 0 / 0 |
| F | 77,322 / 2617 / `3CF1358A317FF9F0` | 26,710 / 119 / `257785A2713CE2AA` | 0 / 0 |

### 4.2 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **undefined×undefined**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1381 ⇒ **y1354–1373 × x259–526** · H=1461 ⇒ **y1434–1453 × x259–526** · H=1554 ⇒ **y1527–1546 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes`=0 / 0 / 2 / 2 / 0 / 0（合计 4 条）· `diffStatusBarNoise`=2 / 2 / 0 / 0 / 2 / 2 · `diffContent`=10 / 10 / 14 / 14 / 10 / 10，`expectedPngFromInner` 在高度 **1461** 与期望存在 1 px 差（2520x1461 fromInner=2520×1462 · 2522x1461 fromInner=2522×1462）⇒ 与 E118 / E122 / E123 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察**同现**⇒ 仍为**推断**（未验证），不改 `ok`/`problems`，非内容回归。详见 docs/ecommerce-integration/ec-125-report.md。

### 4.3 余额更新（实跑复核）

- 96 格名单（90 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e125/reachable-grid-e125-final.json` **EXIT 0**（**56,322 B** / 3466 行 / sha16 `A2B3933E64178840` · generatedAt 2026-12-31T03:51:00.706Z）· 可达格总数 **256** · matched **96** · **remainingCount 160** · `unmatched []` · `invalid []` ⇒ 已测 **90 → 96**、未测 **166 → 160**；已测高度 **45 → 48**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1400·1418·1435·1437·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1484·1500·1514·1540·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **48** · **单侧缺口 0**；全新高度未测 **83 → 80**。

### 4.4 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（较 E123 的十三项新增第 14 项 **护栏自测** · 基线值 = E124 登记的 **19 个用例** → 本轮 **37 个用例**（新增 18 个：5 组盲区拦截 + 1 组误伤修复）· 变更来源 = E124 新建 `tools/guard-git-usage-selftest.cjs` 并并入 `pnpm test`）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 === 全部通过 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 ALL GREEN · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测（E124 新增 · E124 收尾后加固补丁） [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 4.5 边界与未做

- 零产品代码改动（`src/**` / `electron/**` / `resources/**` 全未动）⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 160 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（96 / 256 ≈ 37.5%）；全新高度仍有 80 个未测；`expectedPngFromInner` 1 px 差格数 2；掩膜逃逸合计 4 条。

---

## 五、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-125-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十六 · 改 `docs/relay/c46-gate-baseline.md` §一百四十七 · 改 `README.md` §5.338 + 索引行改截至 §5.338 · 改 `task.md` 第三百四十六阶段。
- **提交序列**：`fix(tools)`（E124 遗留护栏加固补丁归位）→ `docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `docs/relay/l1-full-runs.json` **未动**（本轮未跑 L1，仍 11 条）。`handoff-ecclaw-ecommerce-e125-2026-12-31.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：**E126 条件② 达 5 / 5**（E125 闭合后 closed 4 + E126 在飞 1）⇒ **必跑 L1 全量**并用 `node tools/l1-record-run.cjs --summary=<跑批 summary> --stage=E126 --stage-ordinal=<E126 序> [--scope=<gui-run-scope.json>]` **登记**到 `docs/relay/l1-full-runs.json`。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；4 个 commit（**不 amend**）：
  - fix(tools) `9f97fd540bb0cc4cb0c88d2983fe08c0c07607ed`（3 文件：`.minimax/README.md` + `tools/guard-git-usage-selftest.cjs` + `tools/guard-git-usage.cjs`；**E124 收尾后遗留的护栏加固补丁**，本轮开工前归位，非 E125 写集）
  - docs(verify) `8510dd9a17062beeb03276b9426b0b0c73ac9ae1`（2 文件：`docs/ecommerce-integration/ec-125-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `8e84ea2b5c2a7b6d4df901387f96e31e483876a1`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e125-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：**E126 条件② 达 5 / 5 ⇒ 必跑 L1 全量**并用 `node tools/l1-record-run.cjs --summary=<跑批 summary> --stage=E126 --stage-ordinal=<E126 阶段序> [--scope=<gui-run-scope.json>]` 登记到 `docs/relay/l1-full-runs.json`。

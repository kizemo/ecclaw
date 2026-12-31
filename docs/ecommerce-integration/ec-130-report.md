# ecclaw 电商工具箱 E130 报告：全新高度第十四批六格（2520/2522 × 1390 / 1481 / 1545）+ 余额 120 → 126 · 零产品代码改动验证轮（L1 探针未触发）

> 日期：2026-12-31 · 阶段序：**351** · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e129-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十二 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十一

## 一、背景与选题

- **选题**：E129 交接卡 §四「视觉审计续批（E130 主候选 · 方向已定 · 不用再问）」—— 从 `C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json` 反推**全新高度第十四批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1390 / 1481 / 1545**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E129 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **120** · 未测 **136**；已测高度 **60**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）。

---

## 二、开工判定（探针）· 未触发

```
node tools/l1-stage-count.cjs --stage=E130 --stage-ordinal=351 --json=C:/Temp/ecclaw-verify/e130/l1-stage-count-e130.json
```

⇒ **EXIT 0**（**4,581 B** / 201 行 / sha16 `2179C82A0A901CF4` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T14:52:23.736Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 4`（`closed_count=3`〔无新增闭合〕+ `in_flight_count=1`〔E130〕· `threshold = 5`） | **否** |
| **判定** | `NOT_TRIGGERED` | **未触发 ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不登记** |

- **上次 L1 参照**：`last_l1_run` = **E126** · 序 **347** · 2026-12-31 · **122 套 3969/0/5**（summary `C:/Temp/ecclaw-verify/runs/2026-12-31T04-17-08-140Z-781272/gui-summary.txt`）。
- **台账体检（探针内建）**：`ledger_audit.total` = **348** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=347` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=348` · `max_ordinal=350`。
- **结论**：探针判定 **NOT_TRIGGERED**（条件① 未触发 · 条件② 4 / 5（`closed_count=3` + `in_flight_count=1`〔E130〕））⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍为 E126 那条）。

---

## 三、六格选题（全新高度第十四批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json`（**55,027 B** / sha16 `075DB0F25FDC4523` · generatedAt 2026-12-31T13:16:15.522Z）→ `C:/Temp/ecclaw-verify/e130/pick130.cjs` → `candidates130.json`（generatedAt 2026-12-31T14:53:21.042Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **120** · remaining **136** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 60** ⇒ **未测高度 68**（`midIndex = 34`）· 最低未测 **1390** · 未测中位 **1481** · 最高未测 **1545** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1390 | 1440×794 | y1363–1382 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1390 | 1441×794 | y1363–1382 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1481 | 1440×846 | y1454–1473 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1481 | 1441×846 | y1454–1473 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1545 | 1440×883 | y1518–1537 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1545 | 1441×883 | y1518–1537 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 4.1 六格总表（盘上回读 · `facts-e130.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1390 | 1440x794 | 201.2 s | 184.021 s | true | true | 2520×1390 | 否 | false | 28 | 10 | 2 | 0 |
| B | 2522x1390 | 1441x794 | 199.5 s | 182.585 s | true | true | 2522×1390 | 否 | false | 28 | 10 | 2 | 0 |
| C | 2520x1481 | 1440x846 | 198.7 s | 181.988 s | true | true | 2520×1481 | 否 | false | 28 | 10 | 2 | 0 |
| D | 2522x1481 | 1441x846 | 198.1 s | 180.889 s | true | true | 2522×1481 | 否 | false | 28 | 10 | 2 | 0 |
| E | 2520x1545 | 1440x883 | 192.4 s | 175.152 s | true | true | 2520×1546 | **是** | false | 28 | 14 | 0 | 2 |
| F | 2522x1545 | 1441x883 | 192.7 s | 175.454 s | true | true | 2522×1546 | **是** | false | 28 | 14 | 0 | 2 |

- 六格均 `attempt=1`、`leftoverKilled=0`、**EXIT 0** · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 77,126 / 2609 / `3848DA3AD138E78E` | 26,709 / 119 / `E375990E5388B1FC` | 0 / 0 |
| B | 77,349 / 2609 / `4EAEF26450098076` | 26,709 / 119 / `F284CA8C6441C7A8` | 0 / 0 |
| C | 77,135 / 2609 / `36FF3AA0AC394160` | 26,710 / 119 / `23FFF57C33020AD2` | 0 / 0 |
| D | 77,356 / 2609 / `4AE2814ADE6E6C35` | 26,710 / 119 / `73A9C5AA88EDCDAB` | 0 / 0 |
| E | 75,799 / 2590 / `4563645B7F817086` | 25,135 / 114 / `3DE5D234A6F52410` | 0 / 0 |
| F | 76,019 / 2590 / `18BF604CF54A64F3` | 25,135 / 114 / `D036CBC3FF27DC29` | 0 / 0 |

### 4.2 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **2195×1187**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1390 ⇒ **y1363–1382 × x259–526** · H=1481 ⇒ **y1454–1473 × x259–526** · H=1545 ⇒ **y1518–1537 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1545） · 掩膜逃逸合计 **4** 条。

### 4.3 余额更新（实跑复核）

- 126 格名单（120 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json` **EXIT 0**（**54,703 B** / 3346 行 / sha16 `EC37ACDA06F6DB20` · generatedAt 2026-12-31T15:15:41.902Z）· 可达格总数 **256** · matched **126** · **remainingCount 130** · `unmatched []` · `invalid []` ⇒ 已测 **120 → 126**、未测 **136 → 130**；已测高度 **60 → 63**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1400·1418·1435·1437·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1484·1500·1514·1540·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **63** · **单侧缺口 0**；全新高度未测 **68 → 65**。

### 4.4 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 4.5 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **130** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 4 / 5）。

---

## 五、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-130-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十一 · 改 `docs/relay/c46-gate-baseline.md` §一百五十二 · 改 `README.md` §5.343 + 索引行改截至 §5.343 · 改 `task.md` 第三百五十一阶段 · `docs/relay/l1-full-runs.json` **未改**（探针未触发 ⇒ 无 L1 登记）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e130-2026-12-31.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E131 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E131 --stage-ordinal=352`（E130 闭合后条件② 预期 5 / 5 ⇒ 达阈值必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第十五批六格**（从 `C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json` 盘上反推）。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `3e57dc6`（2 文件：`docs/ecommerce-integration/ec-130-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `db44624`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 4/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e130-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E131 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E131 --stage-ordinal=352`（E130 闭合后条件② 预期 5 / 5 ⇒ 达阈值必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第十五批六格**（从 `C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json` 盘上反推）。

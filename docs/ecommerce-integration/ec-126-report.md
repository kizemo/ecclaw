# ecclaw 电商工具箱 E126 报告：全新高度第十批六格（2520/2522 × 1383 / 1477 / 1552）+ 余额 96 → 102 + L1 全量实跑登记

> 日期：2026-12-31 · 阶段序：**347** · 性质：**零产品代码改动验证轮 + L1 全量实跑轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e125-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十八 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十七

## 一、背景与选题

- **选题**：E125 交接卡 §四「视觉审计续批（E126 主候选 · 方向已定 · 不用再问）」—— 从 `C:/Temp/ecclaw-verify/e125/reachable-grid-e125-final.json` 反推**全新高度第十批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1383 / 1477 / 1552**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E125 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **96** · 未测 **160**；已测高度 **48**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）—— E125 已把遗留补丁全部归位入库，本轮无开工前遗留。

---

## 二、开工判定（探针）· 条件② 实测触发

```
node tools/l1-stage-count.cjs --stage=E126 --stage-ordinal=347 --json=C:/Temp/ecclaw-verify/e126/l1-stage-count-e126.json
```

⇒ **EXIT 0**（**4,515 B** / 199 行 / sha16 `9F66074F878FF3C7` · `verdict = TRIGGERED` · generated_at 2026-12-31T04:08:18.545Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 5`（`closed_count=4`〔E122 + E123 + E124 + E125〕+ `in_flight_count=1`〔E126〕· `threshold = 5`） | **是** |
| **判定** | `TRIGGERED` | **必跑 L1 全量 + 必登记** |

- **上次 L1 参照**：`last_l1_run` = **E121** · 序 **342** · 2026-12-30 · **122 套 3969/0/5**（summary `C:/Temp/ecclaw-verify/runs/2026-12-30T16-03-41-455Z-588716/gui-summary.txt`）。
- **E125 交接卡 §四 第 0 步**：该卡在收尾时已**实测**探针输出 `verdict = TRIGGERED`（条件② 5 / 5）⇒ 本轮**必须真跑 L1 全量 + 必须登记**，不是「跑完探针就算」。
- **台账体检（探针内建）**：`ledger_audit.total` = **344** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=342` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=344` · `max_ordinal=346`。

---

## 三、L1 全量实跑（122 套）+ 登记

- **实跑**：`node tools/run-gui-suites.cjs` ⇒ ****122 套 · PASS=3969 / FAIL=0 / SKIP=5****（EXIT 0 · 墙钟 2125 s · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-31T04-17-08-140Z-781272` · summary `C:/Temp/ecclaw-verify/runs/2026-12-31T04-17-08-140Z-781272/gui-summary.txt`）。
- **登记**：`node tools/l1-record-run.cjs --summary=<summary> --stage=E126 --stage-ordinal=347 --scope=<gui-run-scope.json>` ⇒ `docs/relay/l1-full-runs.json` 由 **11 条 → 12 条**（追加式，历史条目逐字未改）· 盘上回读 **3,489 B** / 127 行 / sha256 `AB641A21FECE5EBD29CE6B7FEAACBB72BAB0C930B5AEDAAFBAE20749D50F4587`。
- **新条目**：`stage=E126` · `stage_ordinal=347` · `date=2026-12-31` · `suites=122` · `pass=3969` · `fail=0` · `skip=5`。
- **差分判读（`tools/regress-diff.cjs` · 四栏成文 · 家规「判读结论必须正式成文」）**：
  - **新增红点**：新增红点 **0** 项（必须单跑复核 **0** 项）
  - **消失**：本次相对 E121 的消失项见差分器输出（同名同数族按既有噪声处理）。
  - **计数变化**：PASS 3969 → 3969 · FAIL 0 → 0 · SKIP 5 → 5。
  - **红点归属**：FAIL=0 ⇒ **无新增红点**，无需单跑复核；SKIP 5 条与 E121 同口径（沙箱内 OS 级真按键断言被跳过，**SKIP ≠ 回归**）。

---

## 四、六格选题（全新高度第十批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e125/reachable-grid-e125-final.json`（**56,322 B** / sha16 `A2B3933E64178840` · generatedAt 2026-12-31T03:51:00.706Z）→ `C:/Temp/ecclaw-verify/e126/pick126.cjs` → `candidates126.json`（generatedAt 2026-12-31T04:10:11.867Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **96** · remaining **160** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 48** ⇒ **未测高度 80**（`midIndex = 40`）· 最低未测 **1383** · 未测中位 **1477** · 最高未测 **1552** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1383 | 1440×790 | y1356–1375 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1383 | 1441×790 | y1356–1375 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1477 | 1440×844 | y1450–1469 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1477 | 1441×844 | y1450–1469 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1552 | 1440×887 | y1525–1544 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1552 | 1441×887 | y1525–1544 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 五、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 5.1 六格总表（盘上回读 · `facts-e126.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1383 | 1440x790 | 190.0 s | 172.484 s | true | true | 2520×1383 | 否 | false | 28 | 10 | 2 | 0 |
| B | 2522x1383 | 1441x790 | 192.3 s | 174.841 s | true | true | 2522×1383 | 否 | false | 28 | 10 | 2 | 0 |
| C | 2520x1477 | 1440x844 | 193.2 s | 176.209 s | true | true | 2520×1477 | 否 | false | 28 | 10 | 2 | 0 |
| D | 2522x1477 | 1441x844 | 189.7 s | 172.247 s | true | true | 2522×1477 | 否 | false | 28 | 10 | 2 | 0 |
| E | 2520x1552 | 1440x887 | 191.5 s | 174.120 s | true | true | 2520×1553 | **是** | false | 28 | 14 | 0 | 2 |
| F | 2522x1552 | 1441x887 | 192.3 s | 178.790 s | true | true | 2522×1553 | **是** | false | 28 | 14 | 0 | 2 |

- 六格均 `attempt=1`、`leftoverKilled=0`（无 `e36-audit-*userdata` 残留需清理）、**EXIT 0** · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 77,128 / 2609 / `C8D4F9D929A1553F` | 26,709 / 119 / `6DDAFD332C7EC222` | 0 / 0 |
| B | 77,349 / 2609 / `C98064C30B48F2B1` | 26,709 / 119 / `E715F7132748581D` | 0 / 0 |
| C | 76,887 / 2609 / `C64085A513EBD1F1` | 26,710 / 119 / `7198E8A6C77C5051` | 0 / 0 |
| D | 77,108 / 2609 / `F06AE4E74807F5E3` | 26,710 / 119 / `129D9ADEC0501879` | 0 / 0 |
| E | 75,800 / 2590 / `DEB2BDE9377B31E3` | 25,135 / 114 / `C3D27E40B167FB53` | 0 / 0 |
| F | 76,021 / 2590 / `04F87F5334CFF6DB` | 25,135 / 114 / `8F569930D91B3DF0` | 0 / 0 |

### 5.2 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **undefined×undefined**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1383 ⇒ **y1356–1375 × x259–526** · H=1477 ⇒ **y1450–1469 × x259–526** · H=1552 ⇒ **y1525–1544 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1552） · 掩膜逃逸合计 **4** 条。详见 docs/ecommerce-integration/ec-126-report.md。

### 5.3 余额更新（实跑复核）

- 102 格名单（96 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e126/reachable-grid-e126-final.json` **EXIT 0**（**55,999 B** / 3442 行 / sha16 `C36AAEA6C1B19905` · generatedAt 2026-12-31T07:24:02.748Z）· 可达格总数 **256** · matched **102** · **remainingCount 154** · `unmatched []` · `invalid []` ⇒ 已测 **96 → 102**、未测 **160 → 154**；已测高度 **48 → 51**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1400·1418·1435·1437·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1484·1500·1514·1540·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **51** · **单侧缺口 0**；全新高度未测 **80 → 77**。

### 5.4 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（较 E123 的十三项新增第 14 项 **护栏自测** · 基线值 = E124 登记的 **19 个用例** → 本轮 **37 个用例**（新增 18 个：5 组盲区拦截 + 1 组误伤修复）· 变更来源 = E124 新建 `tools/guard-git-usage-selftest.cjs` 并并入 `pnpm test`）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 L1 探针自测 PASS=110 FAIL=0 · ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 5.5 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **154** 格仍未实测。

---

## 六、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-126-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十七 · 改 `docs/relay/c46-gate-baseline.md` §一百四十八 · 改 `README.md` §5.339 + 索引行改截至 §5.339 · 改 `task.md` 第三百四十七阶段 · 改 `docs/relay/l1-full-runs.json`（**L1 登记追加**，11 → 12 条）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e126-2026-12-31.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E127 探针条件② 计数在 E126 闭合后重新实测（预期 `count = 5 / 5`），以探针输出为准；视觉审计可继续**全新高度第十一批六格**。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `27a7949`（2 文件：`docs/ecommerce-integration/ec-126-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c89bd96`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（L1 登记追加 11 → 12 条））
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e126-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E127 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E127 --stage-ordinal=348`（E126 闭合后条件② 重新计数）；视觉审计可继续**全新高度第十一批六格**（从 `C:/Temp/ecclaw-verify/e126/reachable-grid-e126-final.json` 盘上反推）。

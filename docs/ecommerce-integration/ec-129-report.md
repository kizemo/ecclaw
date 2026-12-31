# ecclaw 电商工具箱 E129 报告：全新高度第十三批六格（2520/2522 × 1388 / 1456 / 1547）+ 余额 114 → 120 · 零产品代码改动验证轮（L1 探针未触发）

> 日期：2026-12-31 · 阶段序：**350** · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e128-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十一 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十

## 一、背景与选题

- **选题**：E128 交接卡 §四「视觉审计续批（E129 主候选 · 方向已定 · 不用再问）」—— 从 `C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json` 反推**全新高度第十三批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1388 / 1456 / 1547**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E128 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **114** · 未测 **142**；已测高度 **57**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）。

---

## 二、开工判定（探针）· 未触发

```
node tools/l1-stage-count.cjs --stage=E129 --stage-ordinal=350 --json=C:/Temp/ecclaw-verify/e129/l1-stage-count-e129.json
```

⇒ **EXIT 0**（**4,468 B** / 195 行 / sha16 `ADAC7F1BAC4430DE` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T12:48:04.001Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 3`（`closed_count=2`〔无新增闭合〕+ `in_flight_count=1`〔E129〕· `threshold = 5`） | **否** |
| **判定** | `NOT_TRIGGERED` | **未触发 ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不登记** |

- **上次 L1 参照**：`last_l1_run` = **E126** · 序 **347** · 2026-12-31 · **122 套 3969/0/5**（summary `C:/Temp/ecclaw-verify/runs/2026-12-31T04-17-08-140Z-781272/gui-summary.txt`）。
- **台账体检（探针内建）**：`ledger_audit.total` = **347** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=347` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=347` · `max_ordinal=349`。
- **结论**：探针判定 **NOT_TRIGGERED**（条件① 未触发 · 条件② 3 / 5（`closed_count=2` + `in_flight_count=1`〔E129〕））⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍为 E126 那条）。

---

## 三、六格选题（全新高度第十三批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json`（**55,351 B** / sha16 `8A5A73A69565DF80` · generatedAt 2026-12-31T12:32:49.739Z）→ `C:/Temp/ecclaw-verify/e129/pick129.cjs` → `candidates129.json`（generatedAt 2026-12-31T12:48:49.570Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **114** · remaining **142** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 57** ⇒ **未测高度 71**（`midIndex = 35`）· 最低未测 **1388** · 未测中位 **1456** · 最高未测 **1547** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1388 | 1440×793 | y1361–1380 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1388 | 1441×793 | y1361–1380 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1456 | 1440×832 | y1429–1448 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1456 | 1441×832 | y1429–1448 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1547 | 1440×884 | y1520–1539 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1547 | 1441×884 | y1520–1539 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 4.1 六格总表（盘上回读 · `facts-e129.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1388 | 1440x793 | 224.8 s | 209.143 s | true | true | 2520×1388 | 否 | false | 28 | 10 | 2 | 0 |
| B | 2522x1388 | 1441x793 | 218.6 s | 204.349 s | true | true | 2522×1388 | 否 | false | 28 | 10 | 2 | 0 |
| C | 2520x1456 | 1440x832 | 217.5 s | 201.598 s | true | true | 2520×1456 | 否 | false | 28 | 10 | 2 | 0 |
| D | 2522x1456 | 1441x832 | 241.6 s | 227.632 s | true | true | 2522×1456 | 否 | false | 28 | 10 | 2 | 0 |
| E | 2520x1547 | 1440x884 | 226.2 s | 211.393 s | true | true | 2520×1547 | 否 | false | 28 | 10 | 2 | 0 |
| F | 2522x1547 | 1441x884 | 222.5 s | 209.285 s | true | true | 2522×1547 | 否 | false | 28 | 10 | 2 | 0 |

- 六格均 `attempt=1`、`leftoverKilled=0`、**EXIT 0** · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 77,117 / 2609 / `D3243C92F1688627` | 26,709 / 119 / `5511130E92F3A449` | 0 / 0 |
| B | 77,338 / 2609 / `93C3A52BA5291ADE` | 26,709 / 119 / `2D55FE9CF56B890D` | 0 / 0 |
| C | 76,882 / 2609 / `63E85128924FE04E` | 26,710 / 119 / `49A1898F8ED2116F` | 0 / 0 |
| D | 77,104 / 2609 / `15A9CE5F85F919AB` | 26,710 / 119 / `C4225579290D060D` | 0 / 0 |
| E | 77,101 / 2617 / `9B02AB153E332FFC` | 26,710 / 119 / `AC97A62168B55B5F` | 0 / 0 |
| F | 77,322 / 2617 / `EC2300F1123E7B8D` | 26,710 / 119 / `AE431E6809DBDD19` | 0 / 0 |

### 4.2 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **2195×1187**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1388 ⇒ **y1361–1380 × x259–526** · H=1456 ⇒ **y1429–1448 × x259–526** · H=1547 ⇒ **y1520–1539 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。

### 4.3 余额更新（实跑复核）

- 120 格名单（114 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json` **EXIT 0**（**55,027 B** / 3370 行 / sha16 `075DB0F25FDC4523` · generatedAt 2026-12-31T13:16:15.522Z）· 可达格总数 **256** · matched **120** · **remainingCount 136** · `unmatched []` · `invalid []` ⇒ 已测 **114 → 120**、未测 **142 → 136**；已测高度 **57 → 60**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1400·1418·1435·1437·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1484·1500·1514·1540·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **60** · **单侧缺口 0**；全新高度未测 **71 → 68**。

### 4.4 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 4.5 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **136** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 3 / 5）。

---

## 五、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-129-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §九十 · 改 `docs/relay/c46-gate-baseline.md` §一百五十一 · 改 `README.md` §5.342 + 索引行改截至 §5.342 · 改 `task.md` 第三百五十阶段 · `docs/relay/l1-full-runs.json` **未改**（探针未触发 ⇒ 无 L1 登记）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e129-2026-12-31.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E130 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E130 --stage-ordinal=351`（E129 闭合后条件② 预期 4 / 5）；视觉审计可继续**全新高度第十四批六格**（从 `C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json` 盘上反推）。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `74ce4d1`（2 文件：`docs/ecommerce-integration/ec-129-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `af18d0f`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 3/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e129-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E130 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E130 --stage-ordinal=351`；视觉审计可继续**全新高度第十四批六格**（从 `C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json` 盘上反推）。

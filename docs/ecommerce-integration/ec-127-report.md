# ecclaw 电商工具箱 E127 报告：全新高度第十一批六格（2520/2522 × 1384 / 1458 / 1551）+ 余额 102 → 108 · 零产品代码改动验证轮（L1 探针未触发）

> 日期：2026-12-31 · 阶段序：**348** · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e126-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十九 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十八

## 一、背景与选题

- **选题**：E126 交接卡 §四「视觉审计续批（E127 主候选 · 方向已定 · 不用再问）」—— 从 `C:/Temp/ecclaw-verify/e126/reachable-grid-e126-final.json` 反推**全新高度第十一批六格**（最低未测 · 未测中位 · 最高未测 × 两宽 2520 / 2522）⇒ **1384 / 1458 / 1551**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E126 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **102** · 未测 **154**；已测高度 **51**（两宽都测过 · 单侧缺口 **0**）。
- **开工工作树**：**干净**（`git status --porcelain` 空）。

---

## 二、开工判定（探针）· 未触发

```
node tools/l1-stage-count.cjs --stage=E127 --stage-ordinal=348 --json=C:/Temp/ecclaw-verify/e127/l1-stage-count-e127.json
```

⇒ **EXIT 0**（**4,238 B** / 182 行 / sha16 `E5AE66272BAC4872` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T11:01:14.660Z）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 1`（`closed_count=0`〔无新增闭合〕+ `in_flight_count=1`〔E127〕· `threshold = 5`） | **否** |
| **判定** | `NOT_TRIGGERED` | **未触发 ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不登记** |

- **上次 L1 参照**：`last_l1_run` = **E126** · 序 **347** · 2026-12-31 · **122 套 3969/0/5**（summary `C:/Temp/ecclaw-verify/runs/2026-12-31T04-17-08-140Z-781272/gui-summary.txt`）。
- **台账体检（探针内建）**：`ledger_audit.total` = **345** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=347` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=345` · `max_ordinal=347`。
- **结论**：探针判定 **NOT_TRIGGERED**（条件① 未触发 · 条件② 1 / 5（`closed_count=0` + `in_flight_count=1`〔E127〕））⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍为 E126 那条）。

---

## 三、六格选题（全新高度第十一批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e126/reachable-grid-e126-final.json`（**55,999 B** / sha16 `C36AAEA6C1B19905` · generatedAt 2026-12-31T07:24:02.748Z）→ `C:/Temp/ecclaw-verify/e127/pick127.cjs` → `candidates127.json`（generatedAt 2026-12-31T11:01:31.243Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **102** · remaining **154** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 51** ⇒ **未测高度 77**（`midIndex = 38`）· 最低未测 **1384** · 未测中位 **1458** · 最高未测 **1551** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1384 | 1440×791 | y1357–1376 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1384 | 1441×791 | y1357–1376 × x259–526 | 相等（`expectedPngDiffers=false`） |
| C | 2520x1458 | 1440×833 | y1431–1450 × x259–526 | 相等（`expectedPngDiffers=false`） |
| D | 2522x1458 | 1441×833 | y1431–1450 × x259–526 | 相等（`expectedPngDiffers=false`） |
| E | 2520x1551 | 1440×886 | y1524–1543 × x259–526 | 相等（`expectedPngDiffers=false`） |
| F | 2522x1551 | 1441×886 | y1524–1543 × x259–526 | 相等（`expectedPngDiffers=false`） |

⇒ 三个高度均为**全新高度**（从未测过），双宽成对，未引入单侧缺口。

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 4.1 六格总表（盘上回读 · `facts-e127.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1384 | 1440x791 | 200.8 s | 183.968 s | true | true | 2520×1385 | **是** | false | 28 | 14 | 0 | 2 |
| B | 2522x1384 | 1441x791 | 207.9 s | 191.184 s | true | true | 2522×1385 | **是** | false | 28 | 14 | 0 | 2 |
| C | 2520x1458 | 1440x833 | 206.0 s | 189.024 s | true | true | 2520×1458 | 否 | false | 28 | 10 | 2 | 0 |
| D | 2522x1458 | 1441x833 | 204.4 s | 187.428 s | true | true | 2522×1458 | 否 | false | 28 | 10 | 2 | 0 |
| E | 2520x1551 | 1440x886 | 204.2 s | 187.791 s | true | true | 2520×1551 | 否 | false | 28 | 10 | 2 | 0 |
| F | 2522x1551 | 1441x886 | 221.8 s | 208.382 s | true | true | 2522×1551 | 否 | false | 28 | 10 | 2 | 0 |

- 六格均 `attempt=1`、`leftoverKilled=0`、**EXIT 0** · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 75,578 / 2582 / `243ED673573E3E9A` | 25,134 / 114 / `A3A3D891FDBE63C0` | 0 / 0 |
| B | 75,799 / 2582 / `5EED82B2944BB477` | 25,134 / 114 / `22CFBBE68BEF5FE0` | 0 / 0 |
| C | 77,121 / 2609 / `0C92E564B13FFFCC` | 26,710 / 119 / `61E57048F67E0C01` | 0 / 0 |
| D | 77,342 / 2609 / `ACE37F822B81188F` | 26,710 / 119 / `79211E812A4E6EFB` | 0 / 0 |
| E | 77,350 / 2617 / `C757A28FB90A1362` | 26,710 / 119 / `2F4949329F1419FD` | 0 / 0 |
| F | 77,571 / 2617 / `898D88A1582A5C69` | 26,710 / 119 / `804309916527F410` | 0 / 0 |

### 4.2 判读

- **DPR 1.75**（来源 `registry`）· 屏幕 **2195×1235** / 真实桌面工作区 **undefined×undefined**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false/false/false/false/false/false` / `heightClamped=false/false/false/false/false/false`（窗口未被工作区夹住）· `consistent=true/true/true/true/true/true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1384 ⇒ **y1357–1376 × x259–526** · H=1458 ⇒ **y1431–1450 × x259–526** · H=1551 ⇒ **y1524–1543 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12 / 12 / 12 / 12 / 12 / 12` · 噪声掩膜 `scanned=2 / 2 / 2 / 2 / 2 / 2` · `adapted=2 / 2 / 2 / 2 / 2 / 2` · `detailsCount=2 / 2 / 2 / 2 / 2 / 2` · `fallback=0 / 0 / 0 / 0 / 0 / 0`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1384） · 掩膜逃逸合计 **4** 条。

### 4.3 余额更新（实跑复核）

- 108 格名单（102 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json` **EXIT 0**（**55,675 B** / 3418 行 / sha16 `923E812E5A96F0EA` · generatedAt 2026-12-31T11:28:35.349Z）· 可达格总数 **256** · matched **108** · **remainingCount 148** · `unmatched []` · `invalid []` ⇒ 已测 **102 → 108**、未测 **154 → 148**；已测高度 **51 → 54**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1400·1418·1435·1437·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1484·1500·1514·1540·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **54** · **单侧缺口 0**；全新高度未测 **77 → 74**。

### 4.4 门禁基线（铁律 23）

- **零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。
- 导出数 e36 恒 **63** · 覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具恒 **27**。

### 4.5 边界与未做

- 未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **148** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 1 / 5）。

---

## 五、产物与提交

- **五段文档**：新增 `docs/ecommerce-integration/ec-127-report.md`（本文件）· 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十八 · 改 `docs/relay/c46-gate-baseline.md` §一百四十九 · 改 `README.md` §5.340 + 索引行改截至 §5.340 · 改 `task.md` 第三百四十八阶段 · `docs/relay/l1-full-runs.json` **未改**（探针未触发 ⇒ 无 L1 登记）。
- **提交序列**：`docs(verify)` → `docs(ledger)` → `docs(ledger)` 回填 hash（**不 amend**，逐文件点名 `git add --`）。
- `handoff-ecclaw-ecommerce-e127-2026-12-31.md` 按家规**不入库**（gitignored）。
- **下一棒提醒**：E128 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E128 --stage-ordinal=349`（E127 闭合后条件② 预期 2 / 5）；视觉审计可继续**全新高度第十二批六格**（从 `C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json` 盘上反推）。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `f2e8ec6`（2 文件：`docs/ecommerce-integration/ec-127-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `07bf188`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 1/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e127-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E128 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E128 --stage-ordinal=349`；视觉审计可继续**全新高度第十二批六格**（从 `C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json` 盘上反推）。

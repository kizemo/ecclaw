# ecclaw 电商工具箱 E123 报告：全新高度第八批六格（2520/2522 × 1379 / 1475 / 1556）+ 余额 84 → 90 + 45 高度双宽全配

> 日期：2026-12-31 · 阶段序：**344** · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e122-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十五 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十四

## 一、背景与选题

- **选题**：E122 交接卡 §五 候选 1（**建议** · 主候选）——「**E123 = 全新高度第八批六格**（不跑 L1 全量，探针预期 `NOT_TRIGGERED`：上次 L1 = E121 序 342 ⇒ 条件② = **2 / 5**）」。按规则取**最低未测 · 未测中位 · 最高未测**三个高度 × 两宽 2520 / 2522 ⇒ **1379 / 1475 / 1556**。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，**未发问卷**。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，**不豁免条件②**；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E122 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **84** · 未测 **172**；已测高度 **42**（两宽都测过 · 单侧缺口 **0**）。

---

## 二、开工判定（探针）

```
node tools/l1-stage-count.cjs --stage=E123 --stage-ordinal=344 --json=C:/Temp/ecclaw-verify/e123/l1-stage-count-e123.json
```

⇒ **EXIT 0**（**4,181 B** / **181 行** / sha16 `8DD9C77869D25D3B` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T00:49:51.873Z）。

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` · `git_status=ok` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | `count = 2`（`closed_count=1`〔E122 序 343〕 + `in_flight_count=1`〔E123 序 344〕）· `threshold = 5` | **否** |
| **判定** | `NOT_TRIGGERED` | **不跑 L1 全量** |

- **上次 L1 参照**：`last_l1_run` = **E121** · 序 **342** · 2026-12-30 · **122 套 3969/0/5**（summary `C:/Temp/ecclaw-verify/runs/2026-12-30T16-03-41-455Z-588716/gui-summary.txt`）。
- **登记**：`docs/relay/l1-full-runs.json` **未动** —— 仍 **11 条** / **3,228 B** / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`（与 HEAD 逐字节一致）。
- **家规校验**：本轮为**零代码改动轮**，按铁律只影响条件①；条件② 独立判定仍为 **2 / 5 < 5**，故**不跑 L1 全量**成立。
- **台账体检（探针内建）**：`ledger_audit.total` = **341** 条阶段标题 · `duplicateOrdinals` **2 组**（序 93、序 3）· `roundHeadings` **10** 条 · `descents` **47** 处 · `duplicateMaxOrdinal=93` · `descentMaxOrdinal=99` · `roundMaxOrdinal=228` · `noiseMaxOrdinal=228`；`ledger_noise`：`baselineOrdinal=342` > `noiseMaxOrdinal=228` ⇒ `confined = true`（噪声全部落在基线序以下，未污染台账）。`stages`：`closed_total=341` · `max_ordinal=343`。

---

## 三、六格选题（全新高度第八批）

**选题源（盘上反推 · 不硬编码高度）**：`C:/Temp/ecclaw-verify/e122/reachable-grid-e122-final.json`（**56,970 B** / 3,514 行 / sha16 `736F531980DAD8F6` · generatedAt 2026-12-31T00:38:10.188Z）→ `C:/Temp/ecclaw-verify/e123/pick123.cjs` → `candidates123.json`（**4,407 B** · generatedAt 2026-12-31T00:50:54.976Z）。

- **枚举口径**：可达格总数 **256**（= 2 可达宽 × 128 可达高）· matched **84** · remaining **172** · 可达高度 **128** · 可达宽度 **2**（2520 ⇒ v1440 · 2522 ⇒ v1441；2521 不可达）。
- **已测高度 42** ⇒ **未测高度 86**（`midIndex = 43`）· 最低未测 **1379** · 未测中位 **1475** · 最高未测 **1556** · **单侧缺口 0**（无需补齐配对）。

| 格 | PNG | 视口 | 锚定期望（E62 公式） | `expectedPng` 关系 |
|---|---|---|---|---|
| A | 2520x1379 | 1440x788 | y1352–1371 × x259–526 | 相等（`expectedPngDiffers=false`） |
| B | 2522x1379 | 1441x788 | y1352–1371 × x259–526 | 相等 |
| C | 2520x1475 | 1440x843 | y1448–1467 × x259–526 | 相等 |
| D | 2522x1475 | 1441x843 | y1448–1467 × x259–526 | 相等 |
| E | 2520x1556 | 1440x889 | y1529–1548 × x259–526 | 相等 |
| F | 2522x1556 | 1441x889 | y1529–1548 × x259–526 | 相等 |

⇒ 选题与 **E122 交接卡 §五 预测完全一致**（1379 / 1475 / 1556 × 两宽）。

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

### 4.1 六格总表（盘上回读 · `facts-e123.json` 权威值）

| 格 | PNG | 视口 | 包装器墙钟 | JSON 墙钟 | `ok` | `pngMatch` | `expectedPngFromInner` | 1 px 差 | `heightClamped` | 截图 | `diffContent` | `diffStatusBarNoise` | 掩膜逃逸 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 2520x1379 | 1440x788 | 191.8 s | 174.242 s | true | true | 2520x1379 | 否 | false | 28 | 10 | 2 | 0 |
| B | 2522x1379 | 1441x788 | 193.6 s | 176.352 s | true | true | 2522x1379 | 否 | false | 28 | 10 | 2 | 0 |
| C | 2520x1475 | 1440x843 | 190.4 s | 172.865 s | true | true | **2520x1476** | **是** | false | 28 | 14 | 0 | **2** |
| D | 2522x1475 | 1441x843 | 189.9 s | 172.316 s | true | true | **2522x1476** | **是** | false | 28 | 14 | 0 | **2** |
| E | 2520x1556 | 1440x889 | 192.0 s | 175.139 s | true | true | 2520x1556 | 否 | false | 28 | 10 | 2 | 0 |
| F | 2522x1556 | 1441x889 | 192.8 s | 175.254 s | true | true | 2522x1556 | 否 | false | 28 | 10 | 2 | 0 |

- 六格均 `attempt=1`、`leftoverKilled=0`（无 `e36-audit-*userdata` 残留需清理）、**EXIT 0** · `ok=true` · `problems=[]` · `error=""`。
- **产物指纹**：

| 格 | JSON 字节 / 行 / sha16 | MD 字节 / 行 / sha16 | U+FFFD |
|---|---|---|---|
| A | 76,880 / 2,609 / `DD8ECDFBA16E34AC` | 26,709 / 119 / `75E85556F34A24C7` | 0 / 0 |
| B | 77,101 / 2,609 / `12994FEBDFDEEFF2` | 26,709 / 119 / `9FC5307EF42ADFD0` | 0 / 0 |
| C | 75,585 / 2,582 / `8EC547BDF39DDAF5` | 25,135 / 114 / `EDD182468A991B7F` | 0 / 0 |
| D | 75,806 / 2,582 / `99D8B9ED6B0871B6` | 25,135 / 114 / `E102E0DAD179FC3D` | 0 / 0 |
| E | 77,340 / 2,617 / `00E3B349CDFEBF0A` | 26,710 / 119 / `6AB08E38065DD021` | 0 / 0 |
| F | 77,561 / 2,617 / `9BD5DB6E93615A8F` | 26,710 / 119 / `3B2D19639A7339EF` | 0 / 0 |

### 4.2 判读

- **DPR 1.75**（来源 `registry` · HKCU `LogPixels=168` ⇒ 168/96）· 屏幕 **2195×1235** / 真实桌面工作区 **2195×1187**（`workAreaOverridden=true`）· `outer 1455 × 909` · `inner` = 视口。
- **期望 PNG 逐格命中**：`expectedPngSource=override-viewport` · `pngMatch=true` 六格 · `widthClamped=false` / `heightClamped=false`（窗口未被工作区夹住）· `consistent=true`（探针 4 次 / 分组 2）。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1379 ⇒ **y1352–1371**（1330 + 22）· H=1475 ⇒ **y1448–1467**（1330 + 118）· H=1556 ⇒ **y1529–1548**（1330 + 199）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **掩膜**：`adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `detailsCount=12`（`det0` 逐格命中上表锚定矩形）· 噪声掩膜 `scanned=2 / adapted=2 / detailsCount=2 / fallback=0`。
- **截图**：每格 **28 张**（干净态 14 + 有数据态 14）**全中**且尺寸与目标一致（`allMatchTarget=true`）。
- **差分**：`diffGeometrySame=14 / 14 / 14 / 14 / 14 / 14` · `compareDataVsRef.geometryMismatch=true`（**降级 · 非内容回归** · `diffGeometryChanged=14` · `diffContent=0`）· 与 E122 同口径。
- **内嵌门禁（每格）**：out **99/0** · gui **245/0** · ecom **1574/0**，三者 `baselineMatch=true`。

### 4.3 观测记录（非缺陷 · 不改 `ok` / `problems`）

- **掩膜逃逸**：按高度 **1379 ⇒ 0 / 0 · 1475 ⇒ 2 / 2 · 1556 ⇒ 0 / 0**（共 4 条）。逃逸明细（`compareCleanVsData`）：`page-desktop.png`（diffPixels **3166** / **2642** · outsidePixels **11** · bbox **x268–299 × y1468–1468**）与 `page-packages.png`（diffPixels **18436** / **18476** · outsidePixels **11** · 同 bbox）。
- **`expectedPngFromInner` 1 px 差**：仅高度 **1475** 两格（fromInner = **2520×1476** / **2522×1476**，期望 = …×**1475**）；高度 **1379** 与 **1556** 四格 fromInner **等于**期望。
- **规律复现（第四例 · 推断强度提升）**：本轮高度 **1475** 同时命中「fromInner ≠ 期望（+1 px）」与「每格掩膜逃逸 2 条」，且**逃逸行恰为锚定下沿 + 1 px**（y1468 = 锚定 y1 1467 + 1）——与 E122 轮高度 1559 的形态**完全同构**（fromInner = 1560 = 1559 + 1 · 逃逸行 y1552 = 锚定 y1 1551 + 1）。连同此前记录的 1468 / 1566 高度，**该共现已在 4 个不同高度上重复出现** ⇒ 推断：内视口换算在该类高度上会多出 1 px，内容差行随之落在锚定矩形下沿外 1 行、逃出噪声掩膜 ⇒ **仍为推断（未验证）**，不改 `ok`/`problems`，非内容回归。
- **本轮首例出现在中位高度**：此前三例（1468 / 1566 / 1559）分布在高区，本轮 1475 为**中位高度**首次复现 ⇒ 该现象**不限于边界高度**。

---

## 五、余额更新

- **90 格名单**（84 格 + 本轮 6 格，`MEASURED_CELLS=90`）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e123/reachable-grid-e123-final.json` **EXIT 0**（**56,646 B** / **3,490 行** / sha16 `5D1E9F8C9BA7CE4A` · generatedAt 2026-12-31T01:12:58.851Z）。
- 可达格总数 **256** · matched **90** · **remainingCount 166** · `unmatched []` · `invalid []` ⇒ **已测 84 → 90**、**未测 172 → 166**。
- **已测高度 42 → 45** · **同高度双宽对 42 → 45** · **单侧缺口 0 → 0**。
- **已测高度 45 名单**（盘上反推 + 本轮 6 格去重排序）：1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·**1379**·1400·1418·1435·1437·1460·1463·1465·1467·1468·1470·1472·1474·**1475**·1484·1500·1514·1540·**1556**·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577。
- **全新高度未测 86 → 83**（本轮新测 1379 / 1475 / 1556 三个高度）。

---

## 六、验证与门禁基线（铁律 23）

**零代码改动轮 ⇒ 无新增断言组、无基线变更登记。** 十三项门禁逐项顺序执行、全部 EXIT 0：

| # | 门禁 | 退出码 | 墙钟 | 结果 |
|---|---|---|---|---|
| 1 | e36 视觉审计自测 | 0 | 38.2 s | **PASS=1011 FAIL=0** |
| 2 | 视口覆盖库自测（cdp） | 0 | 0.2 s | **PASS=76 FAIL=0** |
| 3 | 可达格清单自测 | 0 | 1.1 s | **全部通过** |
| 4 | 新增可达性自测（target） | 0 | 0.3 s | **全部通过** |
| 5 | e35 数据自测 | 0 | 0.7 s | **PASS=102 FAIL=0** |
| 6 | out 一致性 | 0 | 0.3 s | **OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。** |
| 7 | GUI 套件自测 | 0 | 13.3 s | **全部通过** |
| 8 | ecommerce 自测 | 0 | 16.4 s | **PASS=1574 FAIL=0 WARN=3** |
| 9 | ps-decode 自测 | 0 | 3.1 s | **全部通过** |
| 10 | L1 探针自测 | 0 | 1.7 s | **ALL GREEN** |
| 11 | L1 登记工具自测 | 0 | 0.8 s | **ALL GREEN** |
| 12 | 差分器自测 | 0 | 5.4 s | **全部通过** |
| 13 | relay-capture-encoding 自测 | 0 | 62.0 s | **全部通过** |

- **导出数恒等**：e36 恒 **63** · 视口覆盖库恒 **9** · 新增可达性库恒 **5** · GUI 套件恒 **122** · 宿主 MCP 工具数恒 **27**。
- **ecom 的 WARN=3 属既有基线噪声、非本轮新增**：三条分别为 `prompts:image-fact-identification.reconstructed_diff`（575 vs 568）、`prompts:image-style-refresh-qc.reconstructed_diff`（1244 vs 1237）、`prompts:ecommerce-video-director.reconstructed_diff`（786 vs 790）——与 E122 轮 `gate-ecom.log` **逐条文本一致**，且门禁退出码 0。

---

## 七、诚实清单 / 边界

- **零代码改动** ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 · 未改显示设置 · 跑批期未碰应用数据。
- **未验证 / 仍为推断**：
  1. 「覆盖能力覆盖整个可达家族」**仍是推断** —— 已测 **90 / 256 ≈ 35.2%**，**家族其余 166 格仍未实测**；全新高度仍有 **83** 个未测。
  2. 「1 px 差 ⇒ 逃逸行落在锚定下沿 + 1 px」**仍是推断**（4 个高度重复出现，未做机理验证）。
  3. `compareDataVsRef.geometryMismatch=true` 为**既有降级**（非内容回归），未追查根因。
  4. ecom 的 3 条 `reconstructed_diff` WARN **未逐条人工核**（沿用既有基线噪声判定）。
- **本轮未做**：未改任何产品源码 / 资源 / 工具脚本；未登记 `docs/relay/l1-full-runs.json`。

---

## 八、交付与入库

- **本轮产物**：
  - 新增 `docs/ecommerce-integration/ec-123-report.md`（本文件）
  - 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十四
  - 改 `docs/relay/c46-gate-baseline.md` §一百四十五
  - 改 `README.md` §5.336 + 索引行改「截至 §5.336」
  - 改 `task.md` 第三百四十四阶段
  - `docs/relay/l1-full-runs.json` **未动**（本轮未跑 L1，仍 11 条）
  - `handoff-ecclaw-ecommerce-e123-2026-12-31.md` 按家规**不入库**（gitignored）
- **提交序列**（三段 · 逐文件点名 `git add --` · 不 amend）：docs(verify) → docs(ledger) → docs(ledger 回填 hash)。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `cddb295382dd755828ce2349ba41569c2c14d1f9`（2 文件：`docs/ecommerce-integration/ec-123-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `38b12b3df6243b733aeec70071e33d3fd8e12c72`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e123-2026-12-31.md` 按家规**不入库**（gitignored）。

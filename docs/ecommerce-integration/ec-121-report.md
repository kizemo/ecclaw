# ecclaw 电商工具箱 E121 报告：L1 全量回归（122 套 3969/0/5）+ 全新高度第六批六格（2520/2522 × 1374 / 1474 / 1561）+ 余额 72 → 78 + 39 高度双宽全配

> 日期：2026-12-31 · 阶段序：**342** · 性质：**L1 全量轮 + 零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e120-2026-12-30.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十三 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十二

## 一、背景与选题

- **选题**：E120 交接卡 §四 候选 1（**建议**）——「**E121 = L1 全量轮 + 全新高度第六批**：条件② = 5/5 ⇒ 必跑 L1 全量（122 套）+ 跑批器自动登记 `docs/relay/l1-full-runs.json`（10 条 → 11 条）+ `tools/regress-diff.cjs` 四栏差分成文；L1 完成后按规则继续打六格（最低未测 1374 / 未测中位 1474 / 最高未测 1561 × 两宽）」。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，未发问卷。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；跑完必须登记；差分判读**四栏成文**（新增 / 消失 / 计数变化 / 红点归属）；零源码改动只影响条件①，不豁免条件②；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E120 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **72** · 未测 **184**；已测高度 **36**（两宽都测过 · 单侧缺口 0）。

---

## 二、开工判定（探针）

| 条件 | 内容 | 判定 |
| --- | --- | --- |
| 条件①（共享契约改动） | `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` 三文件 `changed: []` · `git_status: ok` | **未触发** |
| 条件②（距上次 L1 的阶段数） | 上次 L1 = **E116**（序 337 · 122 套 3969/0/5）· 已闭合 **4**（E117 序 338 + E118 序 339 + E119 序 340 + E120 序 341）+ 在飞 **1**（E121 序 342）= **5 / 5** ≥ 阈值 5 | **已触发** |

- **探针**：`node tools/l1-stage-count.cjs --stage=E121 --stage-ordinal=342 --json=C:/Temp/ecclaw-verify/e121/l1-stage-count-e121.json` ⇒ **EXIT 0**（JSON **4,341 B** / **191 行** / sha16 `D11FE4978CD94D1D` · `verdict = TRIGGERED` · generated_at 2026-12-30T16:02:07.567Z）。
- **判定结论**：**TRIGGERED** ⇒ 本轮**必须跑 L1 全量**并登记 `docs/relay/l1-full-runs.json`（已由跑批器自动追加；见 §三）。
- **台账体检**：阶段标题 **339** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 **228** < 上次 L1 基线序 **337** ⇒ confined）· `docs/relay.json` 不存在 ⇒ 非接力链会话。

---

## 三、L1 全量回归（本轮触发 · 122 套）

- **跑批**：`node tools/run-gui-suites.cjs --l1-stage=E121 --l1-stage-ordinal=342`（`ECCLAW_SANDBOX=1`）⇒ 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-30T16-03-41-455Z-588716`（本地 **00:03:41 → 00:38:52**（2026-12-31）· 约 **35 分 11 秒**；UTC 2026-12-30T16:03:41.455Z → 2026-12-30T16:38:52.397Z）。
- **结果**：**122 套 · PASS 3969 · FAIL 0 · SKIP 5** · 有红 **0** 套 · 零断言 **0** · 缺段 **0** · 豁免 **0** · SKIP_HEAVY **0**。
- **summary**：`gui-summary.txt` **5,267 B** / **126 行** / sha16 `DB210548D7DEBBA8`。
- **收尾**：自带实例（含 REAL @9238 数次重启）· 隔离实例 @9231 · 夹具实例（8897 pid 583172 / 8898 pid 585768）全部精确回收，端口已释放。
- **登记（跑批器自动追加 ⇒ 事后不再手工调 `l1-record-run.cjs`，防重复登记）**：`docs/relay/l1-full-runs.json` 由 **10 条 / 2,967 B** ⇒ **11 条 / 3,228 B / 117 行 / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`**；新增条目 `{"stage":"E121","stage_ordinal":342,"date":"2026-12-30","suites":122,"pass":3969,"fail":0,"skip":5,"summary":"C:/Temp/ecclaw-verify/runs/2026-12-30T16-03-41-455Z-588716/gui-summary.txt"}`。
- **历史条目**：盘上回读 `runs` 长度 11，倒数第 2 条仍为 E116（337 · 122 套 3969/0/5）⇒ 历史 10 条未被改写（登记只追加由工具保证）。

---

## 四、差分判读（对比上一轮 L1 = E116 序 337 · 122 套 3969/0/5）

`node tools/regress-diff.cjs <E116>/gui-summary.txt <E121>/gui-summary.txt --logs=<E121 目录> --prev-logs=<E116 目录> --json=C:/Temp/ecclaw-verify/e121/l1-diff-e121.json` ⇒ **EXIT 0**（JSON **56,498 B** / **1883 行** / sha16 `DA6F60DC771116D7`）：

| 栏 | 结论 |
| --- | --- |
| **新增** | **新增红点 0 项**（其中必须单跑复核 **0 项**）· **待单跑复核清单 0 项** · 本轮范围 = 全量（`picked=[] only="" selected=122 ran=122`） |
| **消失** | **红点自愈 0 项**（`healed=[]`） |
| **计数变化** | 套件数 **122**（上轮 122）· PASS **3969 → 3969** · FAIL **0 → 0** · SKIP **5**（不变）· 逐套件对比 122 套 **changed=0**（PASS/FAIL/SKIP 与 E116 全同） |
| **红点归属** | 本轮**零新增红点且零自愈** ⇒ 无必须单跑复核项、无归属判定项；套件集合与上一轮 L1（E116 序 337）完全一致（新增套件 0 · 消失套件 0 · 丢日志 0 · 日志缺段/失配 0）⇒ 与 E116 基线一致、无待归属红点 |

---

## 五、六格选题（全新高度第六批）

候选面由 `node tools/reachable-grid.cjs --measured=<72 格名单> --json=C:/Temp/ecclaw-verify/e121/reachable-grid-e121-initial.json` 的**盘上输出**确定（**EXIT 0** · matched **72** / remaining **184** / total **256** · 57,618 B · sha16 `8E0AFBF0A25C4A2F`）：剩余 184 格里配对补齐候选 **0** 个、「两宽都未测过」的**全新高度 92 个**（128 可达高度 − 36 已测高度；first 1374/1376/1379/1381/1383 · last 1552/1554/1556/1559/1561）。

- **选题规则**（盘上 `candidates121.json` · `pick121.cjs`）：最低未测高度 **1374**（v785）· 未测高度中位 **1474**（v842）· 最高未测高度 **1561**（v892），**每个高度打两宽**（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 保持「同高度双宽对」完整、**不新增单侧缺口**。
- 锚定矩形期望沿用 E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526：H=1374 ⇒ y1347–1366（+17）· H=1474 ⇒ y1447–1466（+117）· H=1561 ⇒ y1534–1553（+204）。

| 格 | 角色 | 覆盖视口（宽×高） | 期望 PNG | 锚定期望 |
| --- | --- | --- | --- | --- |
| A · 2520×1374 | 最低未测高度 · 2520 宽 | 1440 × 785（785×1.75=1373.75 ⇒ round 1374） | 2520×1374 | y1347–1366 × x259–526 |
| B · 2522×1374 | 同高另一宽 | 1441 × 785 | 2522×1374 | y1347–1366 × x259–526 |
| C · 2520×1474 | 未测中位高度 · 2520 宽 | 1440 × 842（842×1.75=1473.5 ⇒ round 1474） | 2520×1474 | y1447–1466 × x259–526 |
| D · 2522×1474 | 同高另一宽 | 1441 × 842 | 2522×1474 | y1447–1466 × x259–526 |
| E · 2520×1561 | 最高未测高度 · 2520 宽 | 1440 × 892（892×1.75=1561 ⇒ round 1561） | 2520×1561 | y1534–1553 × x259–526 |
| F · 2522×1561 | 同高另一宽 | 1441 × 892 | 2522×1561 | y1534–1553 × x259–526 |

---

## 六、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

命令：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e121/audit-<WxH>`；跑法用本轮带「每格清 `e36-audit-*userdata` 残留 + 预置目录侧移 + 420 s 硬超时（超时重试一次）」的脚本 `run-e121.ps1`（E116–E120 工具坑的固化处置）；沙箱起停走仓内 `tools/lib/launch-sandbox-instance.cjs`（铁律 15/18 合规）。L1 全量先跑完（§三）再跑六格，**不并发**。

### 6.1 六格总表（盘上回读 · `facts-e121.json` 权威值）

| 项 | A 2520×1374 | B 2522×1374 | C 2520×1474 | D 2522×1474 | E 2520×1561 | F 2522×1561 |
| --- | --- | --- | --- | --- | --- | --- |
| 退出码 / `ok` / `problems` / `error` | **EXIT 0 / true / [] / ""** | 同左 | 同左 | 同左 | 同左 | 同左 |
| 实测视口 `inner` | 1440 × 785 | 1441 × 785 | 1440 × 842 | 1441 × 842 | 1440 × 892 | 1441 × 892 |
| `visualViewport` | 1440 × 785.1428833007812 | 1441.142822265625 × 785.1428833007812 | 1440 × 842.2857055664062 | 1441.142822265625 × 842.2857055664062 | 1440 × 892 | 1441.142822265625 × 892 |
| DPR（来源） | 1.75（registry） | 1.75 | 1.75 | 1.75 | 1.75 | 1.75 |
| 期望 PNG（`expectedPngSource=override-viewport`） | 2520 × 1374 | 2522 × 1374 | 2520 × 1474 | 2522 × 1474 | 2520 × 1561 | 2522 × 1561 |
| 实测 PNG | 2520 × 1374 | 2522 × 1374 | 2520 × 1474 | 2522 × 1474 | 2520 × 1561 | 2522 × 1561 |
| **`pngMatch`** | **true** | true | true | true | true | true |
| `expectedPngFromInner`（未改 · ceil） | 2520 × 1374（= 期望） | 2522 × 1374（= 期望） | 2520 × 1474（= 期望） | 2522 × 1474（= 期望） | 2520 × 1561（= 期望） | 2522 × 1561（= 期望） |
| `widthClamped` / `heightClamped` | false / **false** | false / **false** | false / **false** | false / **false** | false / **false** | false / **false** |
| `consistent` · 探针 / 分组 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 |
| 外框 `outer` | 1455 × 909 | 1455 × 909 | 1455 × 909 | 1455 × 909 | 1455 × 909 | 1455 × 909 |
| 屏幕 / 真实工作区（覆盖档） | 2195×1235 · 真实 2195×1187（`workAreaOverridden=true`） | 同左 | 同左 | 同左 | 同左 | 同左 |
| 截图 | clean 14 + data 14 = **28 张全中** | 28 张全中 | 28 张全中 | 28 张全中 | 28 张全中 | 28 张全中 |
| 锚定矩形（`statusBarMask.details[0].rect`） | **y1347–1366 × x259–526** | y1347–1366 × x259–526 | **y1447–1466 × x259–526** | y1447–1466 × x259–526 | **y1534–1553 × x259–526** | y1534–1553 × x259–526 |
| 掩膜 `adapted / scanned / fallback` | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 |
| `diffGeometrySame` | 14 | 14 | 14 | 14 | 14 | 14 |
| `diffContent` | **10** | **10** | **10** | **10** | **10** | **10** |
| `diffStatusBarNoise` | **2** | **2** | **2** | **2** | **2** | **2** |
| `knownNoiseRegionEscapes` | **0** | **0** | **0** | **0** | **0** | **0** |
| `knownNoiseRegionMask` scanned / adapted / escaped | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / 0 |
| 参考目录比对 `compareDataVsRef` | geometryMismatch=true（downgraded） | 同左 | 同左 | 同左 | 同左 | 同左 |
| 内嵌门禁 | out 99/0 · gui 245/0 · ecom 1574/0 | 同左 | 同左 | 同左 | 同左 | 同左 |
| JSON 体积 / 行数 / sha16 | 77,118 B / 2609 / `83E372B964FF7AC4` | 77,339 B / 2609 / `8A4073F391EDCCD1` | 77,133 B / 2609 / `89F68F1A652DAD9A` | 77,356 B / 2609 / `0AFE1BD2E1A643FF` | 77,100 B / 2617 / `D5D63CAAC93C0782` | 77,321 B / 2617 / `3276AAF4F01B09A1` |
| MD 体积 / 行数 / sha16 | 26,709 B / 119 / `E04BF3BB34675832` | 26,709 B / 119 / `D4CFE4065CCAA9CE` | 26,710 B / 119 / `4B0D46690CE17F45` | 26,710 B / 119 / `6C07A5CE1048205A` | 26,710 B / 119 / `3A45965417AAF9A0` | 26,710 B / 119 / `A7202D0040E00433` |
| JSON 耗时（startedAt→finishedAt） | 175.4 s | 182.6 s | 175.4 s | 169.9 s | 169.8 s | 170.1 s |
| 包装器墙钟 | 192.4 s | 199.2 s | 192.9 s | 187.5 s | 187.4 s | 187.7 s |
| U+FFFD | 0 | 0 | 0 | 0 | 0 | 0 |

- **产物路径**：`C:/Temp/ecclaw-verify/e121/audit-{2520x1374,2522x1374,2520x1474,2522x1474,2520x1561,2522x1561}/`（各含 `e36-visual-audit.json` + `.md` + 两个截图目录）。

### 6.2 判读

1. **六格全部 EXIT 0 / `ok=true` / `problems=[]` / `error=""`** ⇒ 可达预判与运行时逐格命中；六格全部 `attempt=1`（未触发 420 s 硬超时）。
2. **E112 口径继续坐实**：六格 `expectedPng=round(覆盖视口×DPR)` 与实测 PNG 一致（`pngMatch=true` · `expectedPngSource=override-viewport`）；2522 宽三格 `visualViewport` 为分数（1441.142822265625），2520 宽 `visualViewport` 为整数。
3. **锚定矩形与 E62 公式逐格一致**：H=1374 ⇒ y1347–1366（1330 + 17）· H=1474 ⇒ y1447–1466（1330 + 117）· H=1561 ⇒ y1534–1553（1330 + 204）· x 恒 259–526。
4. **`heightClamped` 与几何**：A / B 视口高 **785**、C / D **842**、E / F **892** 均 < 真实工作区高 1187 − 1（= 1186）⇒ 六格 `heightClamped` 均 **false**（未被工作区夹住）；`consistent=true` / `pngMatch=true` / PNG 精确命中 / 28 张全中 / `ok=true`；参考目录 `compareDataVsRef.geometryMismatch=true`（降级项）为外部环境几何差异，**不是页面内容回归**。
5. **`expectedPngFromInner` 与 `expectedPng`**：六格全部相等（无 1 px 差）。E111 §3.4 的两种口径在本轮三种高度上同值（`inner.h×1.75` 分别为 1373.75 / 1473.5 / 1561，ceil 后为 1374 / 1474 / 1561 = 期望）。
6. **本轮六格 `knownNoiseRegionEscapes=0 / 0 / 0 / 0 / 0 / 0`**、`diffStatusBarNoise=2 / 2 / 2 / 2 / 2 / 2`、`diffContent=10 / 10 / 10 / 10 / 10 / 10`。

### 6.3 观测记录（非缺陷）

- **逃逸归类观察的延续**（E118 已把「逃逸」从 E116 的 1 个高度扩到 2 个高度：1468、1566）：
  - 逃逸两例（历史）：E116 的 **1468**（C/D · `escapes=2` · bbox y1461 × x268–299 · outside 11 px）与 E118 的 **1566**（E/F · bbox y1559 · 同型）——两者 `expectedPngFromInner ≠ expectedPng`（差 1 px）。
  - 本轮三种高度 **1374 / 1474 / 1561** 的 `expectedPngFromInner` 与期望相等 ⇒ `escapes=0 / 0 / 0 / 0 / 0 / 0` + `diffStatusBarNoise=2 / 2 / 2 / 2 / 2 / 2`、`diffContent=10 / 10 / 10 / 10 / 10 / 10`（六格）⇒ 与 E118 的「逃逸与该 1 px 差同现」观察**一致**（累计：fromInner 等于期望的已测高度均 `escapes=0`；fromInner 差 1 px 的 1468、1566 两高度均 `escapes=2`）⇒ 仍为**推断**（未做因果验证）；**不改 `ok`/`problems`，非内容回归**。

---

## 七、余额更新

- **开工复核（72 格名单）**：`reachable-grid-e121-initial.json` ⇒ EXIT 0 · 57,618 B · sha16 `8E0AFBF0A25C4A2F` · matched **72** / remaining **184** / total **256**。
- **收尾复核（78 格名单 = 72 格 + 本轮 6 格）**：`node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e121/reachable-grid-e121-final.json` ⇒ **EXIT 0**（**57,294 B** / **3538 行** / sha16 `B02093F7C08287F0` · `generatedAt 2026-12-30T17:00:22.402Z`）· 可达格总数 **256** · matched **78** · **remainingCount 178** · `unmatched []` · `invalid []` ⇒ 已测 **72 → 78**、未测 **184 → 178**。
- **已测高度 36 → 39** · **同高度双宽对 36 → 39** · **单侧缺口 0 → 0**（39 个已测高度全部两宽都测过）。
- **39 个已测高度**：1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·**1374**·1377·1400·1418·1435·1437·1460·1465·1467·1468·1470·1472·**1474**·1484·1500·1514·1540·1558·**1561**·1563·1565·1566·1568·1570·1572·1573·1575·1577。

---

## 八、验证与门禁基线（铁律 23）

**零代码改动轮** ⇒ ① **无新增断言组** ⇒ **无基线变更登记**；② 十三项既有门禁逐项通过（日志 `C:/Temp/ecclaw-verify/e121/gate-<key>.log`；L1 探针自测见 §九 时序自洽说明与 §十）；③ 无需 build / 无需出包 / 无 L0 受影响族；④ 导出数不变：e36 **63** · 视口覆盖库 **9** · 新增可达性库 **5** · GUI 套件 **122** · 宿主 MCP 工具数 **27**。

| 门禁 | 结果 | 备注 |
| --- | --- | --- |
| e36 视觉审计自测 | **1011/0** | 恒等 |
| 视口覆盖库自测 | **76/0** | 恒等 |
| 可达格清单自测 | **EXIT 0** | 恒等（`=== 全部通过`） |
| 新增可达性自测 | **EXIT 0** | 恒等 |
| e35 数据自测 | **102/0** | 恒等 |
| out 门禁 | **EXIT 0** | 「OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）」 |
| gui 门禁 | **EXIT 0** | 恒等 |
| ecommerce 门禁 | **1574/0** WARN 3 | 恒等（WARN 数与历史一致） |
| ps-decode 自测 | **EXIT 0** | 恒等 |
| L1 探针自测 | **首轮 EXIT 1 → 台账落盘后复跑 110 / 0** | 首轮失败原因：登记表最后一条 E121（序 342）在 `task.md` 阶段台账里找不到 ⇒ 探针自洽校验拦截；本轮 `task.md` 第三百四十二阶段落盘后复跑通过（`gate-l1probe2.log`，110 / 0 ALL GREEN；见 §十） |
| 登记工具自测 | **ALL GREEN** | 恒等 |
| 差分器自测 | **EXIT 0** | 恒等 |
| relay-capture-encoding 自测 | **EXIT 0** | 恒等 |

---

## 九、诚实清单 / 边界

- **零代码改动** ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮未改窗口（`outer 1455×909` 六格一致）· 本轮未改显示设置（屏幕 2195×1235 同 E120）。
- **L1 全量 122 套 0 红**（PASS 3969 / FAIL 0 / SKIP 5）⇒ 与上一轮 L1（E116 3969/0/5）差分：新增红点 0 · 自愈 0 · 逐套件 122 套 changed=0。
- **家族其余 178 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 78 / 256 ≈ **30.5%**）。
- **全新高度仍有 89 个未测**（92 − 本轮 3）⇒ 后续轮次继续打。
- **掩膜逃逸**：本轮六格 `knownNoiseRegionEscapes=0 / 0 / 0 / 0 / 0 / 0`；历史两例（E116 的 1468、E118 的 1566）均为 `expectedPngFromInner ≠ expectedPng` 的 1 px 差高度（非内容回归）；归类成因为**推断**、未做专项验证（§6.3）。
- **`expectedPngFromInner` 与 `expectedPng`**：本轮六格全部相等；E116 的 1468、E118 的 1566 仍差 1 px（E111 §3.4 已裁决不改）。
- **跑法**：本轮沿用 E116–E120 的工具坑处置脚本（每格清残留 + 420 s 硬超时）⇒ 六格全部 `attempt=1 exit=0`。
- **L1 探针自测首轮 EXIT 1** 属**时序自洽**问题（登记表已加 E121、task.md 尚未落盘第三百四十二阶段）⇒ 台账落盘后复跑通过；不是产品缺陷。
- **未做的取舍**：全新高度仍有 89 个、其余 178 格本轮未打（分批推进）。

---

## 十、交付与入库

- **新增**：`docs/ecommerce-integration/ec-121-report.md`（本文）
- **改**：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十二 · `docs/relay/c46-gate-baseline.md` §一百四十三 · `README.md` §5.334 + 索引行改截至 §5.334 · `task.md` 第三百四十二阶段
- **机器改（登记）**：`docs/relay/l1-full-runs.json`（跑批器自动追加第 11 条 E121 序 342）
- **不入库**：`handoff-ecclaw-ecommerce-e121-2026-12-31.md`（`.gitignore` handoff-*.md）

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `3d2885b720bc1dd36de28d9c67f59551708d3b30`（2 文件：`docs/ecommerce-integration/ec-121-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `9e3a3b32581c0a20f2fa25ab86be0ed714d2e29a`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`；本轮已跑 L1 全量并由跑批器自动追加登记 E121 序 342）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e121-2026-12-31.md` 按家规**不入库**（gitignored）。

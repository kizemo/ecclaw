# ecclaw 电商工具箱 E118 报告：全新高度第三批六格（2520/2522 × 1367 / 1467 / 1566）+ 余额 54 → 60 + 30 高度双宽全配

> 日期：2026-12-30 · 阶段序：**339** · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e117-2026-12-30.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §七十九

## 一、背景与选题

- **选题**：E117 交接卡 §四 候选 1（**建议**）——「**E118 = 全新高度第三批**：`reachable-grid.cjs --measured=<54 格名单>` 列出 202 格（101 高度 × 2 宽）；沿用规则（最低未测 · 未测中位 · 最高未测 × 两宽 ⇒ 再 +3 高度 27 → 30 / 54 → 60 格）。条件②：上次 L1 = E116 ⇒ E118 条件② = 2/5 ⇒ 不跑 L1 全量」。用户指令「方向选择不必发问卷，按交接卡建议的推荐方案自行推进」⇒ 直接按推荐候选推进，未发问卷。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，不豁免条件②；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E117 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **54** · 未测 **202**；已测高度 **27**（两宽都测过 · 单侧缺口 0）。

---

## 二、开工判定（探针）

| 条件 | 内容 | 判定 |
| --- | --- | --- |
| 条件①（共享契约改动） | `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` 三文件 `changed: []` · `git_status: ok` | **未触发** |
| 条件②（距上次 L1 的阶段数） | 上次 L1 = **E116**（序 337 · 122 套 3969/0/5）· 已闭合 **1**（E117）+ 在飞 **1**（E118 序 339）= **2 / 5** < 阈值 5 | **未触发** |

- **探针**：`node tools/l1-stage-count.cjs --stage=E118 --stage-ordinal=339 --json=C:/Temp/ecclaw-verify/e118/l1-stage-count-e118.json` ⇒ **EXIT 0**（JSON **4,007 B** / **173 行** / sha16 `65A71E2C8438B828` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-30T12:51:31.037Z）。
- **判定结论**：**NOT_TRIGGERED** ⇒ 本轮**不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 **10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`**，最后一条仍为 E116 序 337）。
- **台账体检**：阶段标题 **336** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 **228** < 上次 L1 基线序 **337** ⇒ confined）· `docs/relay.json` 不存在 ⇒ 非接力链会话。

---

## 三、六格选题（全新高度第三批）

候选面由 `node tools/reachable-grid.cjs --measured=<54 格名单> --json=C:/Temp/ecclaw-verify/e118/reachable-grid-e118-initial.json` 的**盘上输出**确定（**EXIT 0** · matched **54** / remaining **202** / total **256** · 58,590 B · sha16 `6D53CE75BE478601`）：剩余 202 格里配对补齐候选 **0** 个、「两宽都未测过」的**全新高度 101 个**（128 可达高度 − 27 已测高度；first 1367/1369/1372/1374/1376 · last 1559/1561/1563/1565/1566）。

- **选题规则**（盘上 `candidates118.json` · `pick118.cjs`）：最低未测高度 **1367**（v781）· 未测高度中位 **1467**（v838）· 最高未测高度 **1566**（v895），**每个高度打两宽**（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 保持「同高度双宽对」完整、**不新增单侧缺口**。
- 锚定矩形期望沿用 E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526：H=1367 ⇒ y1340–1359 · H=1467 ⇒ y1440–1459 · H=1566 ⇒ y1539–1558。

| 格 | 角色 | 覆盖视口（宽×高） | 期望 PNG | 锚定期望 |
| --- | --- | --- | --- | --- |
| A · 2520×1367 | 最低未测高度 · 2520 宽 | 1440 × 781（781×1.75=1366.75 ⇒ round 1367） | 2520×1367 | y1340–1359 × x259–526 |
| B · 2522×1367 | 同高另一宽 | 1441 × 781 | 2522×1367 | y1340–1359 × x259–526 |
| C · 2520×1467 | 未测中位高度 · 2520 宽 | 1440 × 838（838×1.75=1466.5 ⇒ round 1467） | 2520×1467 | y1440–1459 × x259–526 |
| D · 2522×1467 | 同高另一宽 | 1441 × 838 | 2522×1467 | y1440–1459 × x259–526 |
| E · 2520×1566 | 最高未测高度 · 2520 宽 | 1440 × 895（895×1.75=1566.25 ⇒ round 1566） | 2520×1566 | y1539–1558 × x259–526 |
| F · 2522×1566 | 同高另一宽 | 1441 × 895 | 2522×1566 | y1539–1558 × x259–526 |

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

命令：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e118/audit-<WxH>`；跑法用本轮带「每格清 `e36-audit-*userdata` 残留 + 预置目录侧移 + 420 s 硬超时（超时重试一次）」的脚本 `run-e118.ps1`（E116/E117 工具坑的固化处置）；沙箱起停走仓内 `tools/lib/launch-sandbox-instance.cjs`（铁律 15/18 合规）。

### 4.1 六格总表（盘上回读 · `facts-e118.json` 权威值）

| 项 | A 2520×1367 | B 2522×1367 | C 2520×1467 | D 2522×1467 | E 2520×1566 | F 2522×1566 |
| --- | --- | --- | --- | --- | --- | --- |
| 退出码 / `ok` / `problems` / `error` | **EXIT 0 / true / [] / ""** | 同左 | 同左 | 同左 | 同左 | 同左 |
| 实测视口 `inner` | 1440 × 781 | 1441 × 781 | 1440 × 838 | 1441 × 838 | 1440 × 895 | 1441 × 895 |
| `visualViewport` | 1440 × 781.1428833007812 | 1441.142822265625 × 781.1428833007812 | 1440 × 838.2857055664062 | 1441.142822265625 × 838.2857055664062 | 1440 × 895.4285888671875 | 1441.142822265625 × 895.4285888671875 |
| DPR（来源） | 1.75（registry） | 1.75 | 1.75 | 1.75 | 1.75 | 1.75 |
| 期望 PNG（`expectedPngSource=override-viewport`） | 2520 × 1367 | 2522 × 1367 | 2520 × 1467 | 2522 × 1467 | 2520 × 1566 | 2522 × 1566 |
| 实测 PNG | 2520 × 1367 | 2522 × 1367 | 2520 × 1467 | 2522 × 1467 | 2520 × 1566 | 2522 × 1566 |
| **`pngMatch`** | **true** | true | true | true | true | true |
| `expectedPngFromInner`（未改 · ceil） | 2520 × 1367（= 期望） | 2522 × 1367（=） | 2520 × 1467（=） | 2522 × 1467（=） | **2520 × 1567（差 1 px）** | **2522 × 1567（差 1 px）** |
| `widthClamped` / `heightClamped` | false / **false** | false / **false** | false / **true** | false / **true** | false / **true** | false / **true** |
| `consistent` · 探针 / 分组 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 |
| 外框 `outer` | 1454 × 782 | 1454 × 782 | 1454 × 782 | 1454 × 782 | 1454 × 782 | 1454 × 782 |
| 屏幕 / 真实工作区（覆盖档） | 1463×823 · 真实 1463×775（`workAreaOverridden=true`） | 同左 | 同左 | 同左 | 同左 | 同左 |
| 截图 | clean 14 + data 14 = **28 张全中** | 28 张全中 | 28 张全中 | 28 张全中 | 28 张全中 | 28 张全中 |
| 锚定矩形（`statusBarMask.details[0].rect`） | **y1340–1359 × x259–526** | y1340–1359 × x259–526 | **y1440–1459 × x259–526** | y1440–1459 × x259–526 | **y1539–1558 × x259–526** | y1539–1558 × x259–526 |
| 掩膜 `adapted / scanned / fallback` | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 |
| `diffGeometrySame` | 14 | 14 | 14 | 14 | 14 | 14 |
| `diffContent` | **10** | **10** | **10** | **10** | **14** | **14** |
| `diffStatusBarNoise` | **2** | **2** | **2** | **2** | **0** | **0** |
| `knownNoiseRegionEscapes` | **0** | **0** | **0** | **0** | **2** | **2** |
| `knownNoiseRegionMask` scanned / adapted / escaped | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / **2** | 2 / 2 / **2** |
| 参考目录比对 `compareDataVsRef` | geometryMismatch=true（downgraded） | 同左 | 同左 | 同左 | 同左 | 同左 |
| 内嵌门禁 | out 99/0 · gui 245/0 · ecom 1574/0 WARN 3 | 同左 | 同左 | 同左 | 同左 | 同左 |
| JSON 体积 / 行数 / sha16 | 76,939 B / 2,609 / `4968D42AF7E9571D` | 77,158 B / 2,609 / `6F1A0E5A678E8C50` | 77,026 B / 2,609 / `80E3F515F443994F` | 77,248 B / 2,609 / `6537BD543B71C23C` | 75,696 B / 2,590 / `EBE6D0F0245C0EF9` | 75,918 B / 2,590 / `DAC44EE6601F7735` |
| MD 体积 / 行数 / sha16 | 26,691 B / 119 / `C7C2951A8CD09172` | 26,691 B / 119 / `7BFB99034F662675` | 26,758 B / 119 / `772BAC98142935D7` | 26,758 B / 119 / `D95DC9F8CE05019F` | 25,183 B / 114 / `0B3D91A468E29B45` | 25,183 B / 114 / `9121DDC10E2AA579` |
| JSON 耗时（startedAt→finishedAt） | 189.0 s | 176.5 s | 176.2 s | 194.4 s | 174.7 s | 174.7 s |
| 包装器墙钟 | 206.6 s | 194.1 s | 193.6 s | 211.4 s | 192.0 s | 192.0 s |
| U+FFFD | 0 | 0 | 0 | 0 | 0 | 0 |

- **产物路径**：`C:/Temp/ecclaw-verify/e118/audit-{2520x1367,2522x1367,2520x1467,2522x1467,2520x1566,2522x1566}/`（各含 `e36-visual-audit.json` + `.md` + 两个截图目录）。
- **逃逸明细（E/F 两格各 2 条）**：
  - E 2520×1566：`page-desktop.png` diff=2661 · outside=11 · bbox x268–299 × y1559–1559；`page-packages.png` diff=29876 · outside=11 · bbox x268–299 × y1559–1559。
  - F 2522×1566：`page-desktop.png` diff=2722 · outside=11 · bbox x268–299 × y1559–1559；`page-packages.png` diff=29971 · outside=11 · bbox x268–299 × y1559–1559。

### 4.2 判读

1. **六格全部 EXIT 0 / `ok=true` / `problems=[]` / `error=""`** ⇒ 可达预判与运行时逐格命中；六格全部 `attempt=1`（未复现 E116 挂死，未触发 420 s 硬超时）。
2. **E112 口径继续坐实**：A–D 四格 `expectedPng=round(覆盖视口×DPR)` 与实测 PNG 一致（`pngMatch=true` · `expectedPngSource=override-viewport`）；2522 宽三格 `visualViewport` 仍为分数（1441.142822265625），2520 宽 `visualViewport` 仍为整数。
3. **锚定矩形与 E62 公式逐格一致**：H=1367 ⇒ y1340–1359（1330 + 10）· H=1467 ⇒ y1440–1459（1330 + 110）· H=1566 ⇒ y1539–1558（1330 + 209）· x 恒 259–526。
4. **`heightClamped` 与几何**：A / B 视口高 **781 < 823** ⇒ `heightClamped=false`；C / D（838）与 E / F（895）**超过 823** ⇒ `heightClamped=true`（说明文案「窗口被工作区夹住：高」），但 `consistent=true` / `pngMatch=true` / PNG 精确命中 / 28 张全中 / `ok=true` ⇒ 与 E115 / E116 / E117 同型：**外部环境几何，不是页面内容回归**。
5. **`expectedPngFromInner` 与 `expectedPng`**：A–D 四格相等；**E / F 两格为 2520/2522×1567 而期望 1566（差 1 px）**——与 E116 的 1468 两格（差 1 px）同型 ⇒ **E111 §3.4 裁决继续成立**（两种口径各自成立、不改；`ok=true` / `pngMatch=true` 不受影响）。
6. **掩膜逃逸本轮出现 2 格**：E / F（1566）`knownNoiseRegionEscapes=2`（`diffStatusBarNoise=0` · `diffContent=14`），A–D（1367 / 1467）`escaped=0` + `diffStatusBarNoise=2`。

### 4.3 观测记录（非缺陷）

- **逃逸归类的新观察**（本轮新增 E/F 两格，把「逃逸」从 E116 的 1 个高度扩到 2 个高度）：
  - 逃逸两例：E116 的 **1468**（C/D · `escapes=2` · bbox y1461 × x268–299 · outside 11 px · `diffContent=14` · `diffStatusBarNoise=0`）与本轮 **1566**（E/F · 同型）。
  - 非逃逸（`diffStatusBarNoise=2` + `escaped=0`）：E116 的 1362 / 1570、E117 的 1365 / 1470 / 1568、本轮的 1367 / 1467。
  - 归类观察：**两例逃逸高度都是 `expectedPngFromInner ≠ expectedPng`（差 1 px）的高度**（1468：fromInner 1469 对期望 1468；1566：fromInner 1567 对期望 1566，因 839/895 的 `×1.75` 分别带 .25），其余已测高度的 fromInner 与期望相等 ⇒ **推断**（未验证）：逃逸与该 1 px 差（或同一来源的几何相位）同现，而非单纯由「高度」分类。**不改 `ok`/`problems`，非内容回归**。
- **`diffContent` / `diffStatusBarNoise` 分档**：`diffContent=10` + `diffStatusBarNoise=2`（A–D 四格 · 同 E116 的 1362/1570、E117 六格）；`diffContent=14` + `diffStatusBarNoise=0` + `escapes=2`（E/F 两格 · 同 E116 的 1468 两格）⇒ 同一现象的两面。

---

## 五、余额更新

- **开工复核（54 格名单）**：`reachable-grid-e118-initial.json` ⇒ EXIT 0 · 58,590 B · sha16 `6D53CE75BE478601` · matched **54** / remaining **202** / total **256**。
- **收尾复核（60 格名单 = 54 格 + 本轮 6 格）**：`node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e118/reachable-grid-e118-final.json` ⇒ **EXIT 0**（**58,266 B** / **3,610 行** / sha16 `55C9305642055877` · `generatedAt 2026-12-30T13:14:12.587Z`）· 可达格总数 **256** · matched **60** · **remainingCount 196** · `unmatched []` · `invalid []` ⇒ 已测 **54 → 60**、未测 **202 → 196**。
- **已测高度 27 → 30** · **同高度双宽对 27 → 30** · **单侧缺口 0 → 0**（30 个已测高度全部两宽都测过）。
- **30 个已测高度**：1355·1356·1358·1360·1362·1363·1365·**1367**·1370·1377·1400·1418·1435·1437·1460·**1467**·1468·1470·1484·1500·1514·1540·1558·**1566**·1568·1570·1572·1573·1575·1577。

---

## 六、验证与门禁基线（铁律 23）

**零代码改动轮** ⇒ ① **无新增断言组** ⇒ **无基线变更登记**；② 十三项既有门禁逐项通过（日志 `C:/Temp/ecclaw-verify/e118/gate-<key>.log`）；③ 无需 build / 无需出包 / 无 L0 受影响族；④ 导出数不变：e36 **63** · 视口覆盖库 **9** · 新增可达性库 **5** · GUI 套件 **122** · 宿主 MCP 工具数 **27**。

| 门禁 | 结果 | 备注 |
| --- | --- | --- |
| e36 视觉审计自测 | **1011 / 0** | 恒等 |
| 视口覆盖库自测 | **76 / 0** | 恒等 |
| 可达格清单自测 | **53 / 0** | 恒等（`=== 全部通过`） |
| 新增可达性自测 | **99 / 0** | 恒等 |
| e35 数据自测 | **102 / 0** | 恒等 |
| out 门禁 | **EXIT 0** | 「OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）」 |
| gui 门禁 | **245 / 0** | 恒等 |
| ecommerce 门禁 | **1574 / 0 WARN 3** | 恒等（WARN 数与历史一致） |
| ps-decode 自测 | **35 / 0** | 恒等 |
| L1 探针自测 | **110 / 0**（`ALL GREEN`） | 本轮登记表未变（仍 10 条，最后一条 E116 在 task.md 有对应阶段）⇒ 自洽校验通过 |
| 登记工具自测 | **56 / 0**（`ALL GREEN`） | 恒等 |
| 差分器自测 | **198 / 0** | 恒等 |
| relay-capture-encoding 自测 | **237 / 0** | 恒等 |

---

## 七、诚实清单 / 边界

- **零代码改动** ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮未改窗口（`outer 1454×782` 六格一致）· 本轮未改显示设置（屏幕 1463×823 同 E116/E117）。
- **未跑 L1 全量**（探针 `NOT_TRIGGERED` · 条件② 2/5）⇒ 未登记 `docs/relay/l1-full-runs.json`（仍 10 条）。
- **家族其余 196 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 60 / 256 ≈ **23.4%**）。
- **全新高度仍有 98 个未测**（101 − 本轮 3）⇒ 后续轮次继续打。
- **掩膜逃逸**：本轮 E/F 两格各 2 条（bbox y1559 × x268–299 · outside 11 px · `diffContent=14`）；与 E116 的 1468 两格同型（非内容回归）；归类成因为**推断**、未做专项验证（§4.3）。
- **`expectedPngFromInner` 与 `expectedPng`**：E/F 两格差 1 px（1567 对 1566）· A–D 四格相等；E111 §3.4 已裁决不改。
- **跑法**：本轮沿用 E116/E117 的工具坑处置脚本（每格清残留 + 420 s 硬超时）⇒ 六格全部 `attempt=1 exit=0`，未复现挂死。
- **未做的取舍**：全新高度仍有 98 个、其余 196 格本轮未打（分批推进）。

---

## 八、交付与入库

- **新增**：`docs/ecommerce-integration/ec-118-report.md`（本文）
- **改**：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §七十九 · `docs/relay/c46-gate-baseline.md` §一百四十 · `README.md` §5.331 + 索引行改截至 §5.331 · `task.md` 第三百三十九阶段
- **不入库**：`handoff-ecclaw-ecommerce-e118-2026-12-30.md`（`.gitignore` handoff-*.md）

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `744e0dce6f5bddb7bf7aafc73871c9cdc1f4d13d`（2 文件：`docs/ecommerce-integration/ec-118-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `7f4474e4073d48d62c0a04f66184aa3fee733f59`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 10 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e118-2026-12-30.md` 按家规**不入库**（gitignored）。

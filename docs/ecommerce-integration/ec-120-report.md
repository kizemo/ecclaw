# ecclaw 电商工具箱 E120 报告：全新高度第五批六格（2520/2522 × 1372 / 1465 / 1563）+ 余额 66 → 72 + 36 高度双宽全配

> 日期：2026-12-30 · 阶段序：**341** · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e119-2026-12-30.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十二 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十一

## 一、背景与选题

- **选题**：E119 交接卡 §四 候选 1（**建议**）——「**E120 = 全新高度第五批**：`reachable-grid.cjs --measured=<66 格名单>` 列出 190 格（95 高度 × 2 宽）；沿用规则（最低未测 · 未测中位 · 最高未测 × 两宽 ⇒ 再 +3 高度 33 → 36 / 66 → 72 格）。条件②：上次 L1 = E116 ⇒ E120 条件② = 4/5 ⇒ 不跑 L1 全量（以探针为准；到 **E121 序 342 必跑** L1 全量，届时需登记 `l1-full-runs.json`）」。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，未发问卷。
- **家规（`AGENTS.md`）要点**：L1 全量触发判定**一律走探针** `tools/l1-stage-count.cjs`；零源码改动只影响条件①，不豁免条件②；MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**；每轮收尾必须附「非技术语言简述」。
- **开工余额（E119 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **66** · 未测 **190**；已测高度 **33**（两宽都测过 · 单侧缺口 0）。

---

## 二、开工判定（探针）

| 条件 | 内容 | 判定 |
| --- | --- | --- |
| 条件①（共享契约改动） | `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` 三文件 `changed: []` · `git_status: ok` | **未触发** |
| 条件②（距上次 L1 的阶段数） | 上次 L1 = **E116**（序 337 · 122 套 3969/0/5）· 已闭合 **3**（E117、E118、E119）+ 在飞 **1**（E120 序 341）= **4 / 5** < 阈值 5 | **未触发** |

- **探针**：`node tools/l1-stage-count.cjs --stage=E120 --stage-ordinal=341 --json=C:/Temp/ecclaw-verify/e120/l1-stage-count-e120.json` ⇒ **EXIT 0**（JSON **4,233 B** / **185 行** / sha16 `C4B17B04C2BC37F0` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-30T14:19:26.104Z）。
- **判定结论**：**NOT_TRIGGERED** ⇒ 本轮**不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 **10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`**，最后一条仍为 E116 序 337）。
- **台账体检**：阶段标题 **338** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 **228** < 上次 L1 基线序 **337** ⇒ confined）· `docs/relay.json` 不存在 ⇒ 非接力链会话。

---

## 三、六格选题（全新高度第五批）

候选面由 `node tools/reachable-grid.cjs --measured=<66 格名单> --json=C:/Temp/ecclaw-verify/e120/reachable-grid-e120-initial.json` 的**盘上输出**确定（**EXIT 0** · matched **66** / remaining **190** / total **256** · 57,940 B · sha16 `248F9AEDEF1C686B`）：剩余 190 格里配对补齐候选 **0** 个、「两宽都未测过」的**全新高度 95 个**（128 可达高度 − 33 已测高度；first 1372/1374/1376/1379/1381 · last 1554/1556/1559/1561/1563）。

- **选题规则**（盘上 `candidates120.json` · `pick120.cjs`）：最低未测高度 **1372**（v784）· 未测高度中位 **1465**（v837）· 最高未测高度 **1563**（v893），**每个高度打两宽**（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 保持「同高度双宽对」完整、**不新增单侧缺口**。
- 锚定矩形期望沿用 E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526：H=1372 ⇒ y1345–1364 · H=1465 ⇒ y1438–1457 · H=1563 ⇒ y1536–1555。

| 格 | 角色 | 覆盖视口（宽×高） | 期望 PNG | 锚定期望 |
| --- | --- | --- | --- | --- |
| A · 2520×1372 | 最低未测高度 · 2520 宽 | 1440 × 784（784×1.75=1372 ⇒ round 1372） | 2520×1372 | y1345–1364 × x259–526 |
| B · 2522×1372 | 同高另一宽 | 1441 × 784 | 2522×1372 | y1345–1364 × x259–526 |
| C · 2520×1465 | 未测中位高度 · 2520 宽 | 1440 × 837（837×1.75=1464.75 ⇒ round 1465） | 2520×1465 | y1438–1457 × x259–526 |
| D · 2522×1465 | 同高另一宽 | 1441 × 837 | 2522×1465 | y1438–1457 × x259–526 |
| E · 2520×1563 | 最高未测高度 · 2520 宽 | 1440 × 893（893×1.75=1562.75 ⇒ round 1563） | 2520×1563 | y1536–1555 × x259–526 |
| F · 2522×1563 | 同高另一宽 | 1441 × 893 | 2522×1563 | y1536–1555 × x259–526 |

---

## 四、端到端实测（六格 · 顺序执行 · 不与门禁/跑批并发）

命令：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e120/audit-<WxH>`；跑法用本轮带「每格清 `e36-audit-*userdata` 残留 + 预置目录侧移 + 420 s 硬超时（超时重试一次）」的脚本 `run-e120.ps1`（E116–E119 工具坑的固化处置）；沙箱起停走仓内 `tools/lib/launch-sandbox-instance.cjs`（铁律 15/18 合规）。

### 4.1 六格总表（盘上回读 · `facts-e120.json` 权威值）

| 项 | A 2520×1372 | B 2522×1372 | C 2520×1465 | D 2522×1465 | E 2520×1563 | F 2522×1563 |
| --- | --- | --- | --- | --- | --- | --- |
| 退出码 / `ok` / `problems` / `error` | **EXIT 0 / true / [] / ""** | 同左 | 同左 | 同左 | 同左 | 同左 |
| 实测视口 `inner` | 1440 × 784 | 1441 × 784 | 1440 × 837 | 1441 × 837 | 1440 × 893 | 1441 × 893 |
| `visualViewport` | 1440 × 784 | 1441.142822265625 × 784 | 1440 × 837.1428833007812 | 1441.142822265625 × 837.1428833007812 | 1440 × 893.1428833007812 | 1441.142822265625 × 893.1428833007812 |
| DPR（来源） | 1.75（registry） | 1.75 | 1.75 | 1.75 | 1.75 | 1.75 |
| 期望 PNG（`expectedPngSource=override-viewport`） | 2520 × 1372 | 2522 × 1372 | 2520 × 1465 | 2522 × 1465 | 2520 × 1563 | 2522 × 1563 |
| 实测 PNG | 2520 × 1372 | 2522 × 1372 | 2520 × 1465 | 2522 × 1465 | 2520 × 1563 | 2522 × 1563 |
| **`pngMatch`** | **true** | true | true | true | true | true |
| `expectedPngFromInner`（未改 · ceil） | 2520 × 1372（= 期望） | 2522 × 1372（= 期望） | 2520 × 1465（= 期望） | 2522 × 1465（= 期望） | 2520 × 1563（= 期望） | 2522 × 1563（= 期望） |
| `widthClamped` / `heightClamped` | false / **false** | false / **false** | false / **true** | false / **true** | false / **true** | false / **true** |
| `consistent` · 探针 / 分组 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 | true · 4 / 2 |
| 外框 `outer` | 1454 × 782 | 1454 × 782 | 1454 × 782 | 1454 × 782 | 1454 × 782 | 1454 × 782 |
| 屏幕 / 真实工作区（覆盖档） | 1463×823 · 真实 1463×775（`workAreaOverridden=true`） | 同左 | 同左 | 同左 | 同左 | 同左 |
| 截图 | clean 14 + data 14 = **28 张全中** | 28 张全中 | 28 张全中 | 28 张全中 | 28 张全中 | 28 张全中 |
| 锚定矩形（`statusBarMask.details[0].rect`） | **y1345–1364 × x259–526** | y1345–1364 × x259–526 | **y1438–1457 × x259–526** | y1438–1457 × x259–526 | **y1536–1555 × x259–526** | y1536–1555 × x259–526 |
| 掩膜 `adapted / scanned / fallback` | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 | 12 / 12 / 0 |
| `diffGeometrySame` | 14 | 14 | 14 | 14 | 14 | 14 |
| `diffContent` | **10** | **10** | **10** | **10** | **10** | **10** |
| `diffStatusBarNoise` | **2** | **2** | **2** | **2** | **2** | **2** |
| `knownNoiseRegionEscapes` | **0** | **0** | **0** | **0** | **0** | **0** |
| `knownNoiseRegionMask` scanned / adapted / escaped | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / 0 | 2 / 2 / 0 |
| 参考目录比对 `compareDataVsRef` | geometryMismatch=true（downgraded） | 同左 | 同左 | 同左 | 同左 | 同左 |
| 内嵌门禁 | out 99/0 · gui 245/0 · ecom 1574/0 | 同左 | 同左 | 同左 | 同左 | 同左 |
| JSON 体积 / 行数 / sha16 | 76,702 B / 2609 / `68AC262B6FAAD2B2` | 76,923 B / 2609 / `3D7D941AC1301052` | 77,018 B / 2609 / `07AF4B9A02A9ADAC` | 77,237 B / 2609 / `AEED2D442ADBC320` | 77,237 B / 2617 / `D29078429FF58B7B` | 77,457 B / 2617 / `B9D210C88C7D86BA` |
| MD 体积 / 行数 / sha16 | 26,691 B / 119 / `D57F97052992FB55` | 26,691 B / 119 / `1AFEF71F9C1CEB99` | 26,758 B / 119 / `3C44166F4AC1A4F1` | 26,758 B / 119 / `BECA4AB45AB0C9F3` | 26,758 B / 119 / `9326CDD238026DFA` | 26,758 B / 119 / `1090C6611EA9493D` |
| JSON 耗时（startedAt→finishedAt） | 181.0 s | 182.6 s | 185.8 s | 176.8 s | 175.6 s | 177.1 s |
| 包装器墙钟 | 198.0 s | 200.1 s | 203.1 s | 193.5 s | 192.9 s | 193.9 s |
| U+FFFD | 0 | 0 | 0 | 0 | 0 | 0 |

- **产物路径**：`C:/Temp/ecclaw-verify/e120/audit-{2520x1372,2522x1372,2520x1465,2522x1465,2520x1563,2522x1563}/`（各含 `e36-visual-audit.json` + `.md` + 两个截图目录）。

### 4.2 判读

1. **六格全部 EXIT 0 / `ok=true` / `problems=[]` / `error=""`** ⇒ 可达预判与运行时逐格命中；六格全部 `attempt=1`（未触发 420 s 硬超时）。
2. **E112 口径继续坐实**：六格 `expectedPng=round(覆盖视口×DPR)` 与实测 PNG 一致（`pngMatch=true` · `expectedPngSource=override-viewport`）；2522 宽三格 `visualViewport` 为分数（1441.142822265625），2520 宽 `visualViewport` 为整数。
3. **锚定矩形与 E62 公式逐格一致**：H=1372 ⇒ y1345–1364（1330 + 15）· H=1465 ⇒ y1438–1457（1330 + 108）· H=1563 ⇒ y1536–1555（1330 + 206）· x 恒 259–526。
4. **`heightClamped` 与几何**：A / B 视口高 **784 < 823** ⇒ `heightClamped=false`；C / D（837）与 E / F（893）**超过 823** ⇒ `heightClamped=true`（说明文案「窗口被工作区夹住：高」），但 `consistent=true` / `pngMatch=true` / PNG 精确命中 / 2 张全中 / `ok=true` ⇒ 与 E115–E119 同型：**外部环境几何，不是页面内容回归**。
5. **`expectedPngFromInner` 与 `expectedPng`**：六格全部相等（无 1 px 差） ⇒ E111 §3.4 的两种口径在本轮三种高度上同值（`inner.h×1.75` 分别为 1372.0 / 1464.75 / 1562.75，ceil 后为 1372 / 1465 / 1563 = 期望）。
6. **本轮六格 `knownNoiseRegionEscapes=0 / 0 / 0 / 0 / 0 / 0`**、`diffStatusBarNoise=2 / 2 / 2 / 2 / 2 / 2`、`diffContent=10 / 10 / 10 / 10 / 10 / 10`。

### 4.3 观测记录（非缺陷）

- **逃逸归类观察的延续**（E118 已把「逃逸」从 E116 的 1 个高度扩到 2 个高度：1468、1566）：
  - 逃逸两例（历史）：E116 的 **1468**（C/D · `escapes=2` · bbox y1461 × x268–299 · outside 11 px）与 E118 的 **1566**（E/F · bbox y1559 · 同型）——两者 `expectedPngFromInner ≠ expectedPng`（差 1 px）。
  - 本轮三种高度 **1372 / 1465 / 1563** 的 `expectedPngFromInner` 与期望相等 ⇒ `escapes=0` + `diffStatusBarNoise=2`（六格全中）⇒ 与 E118 的「逃逸与该 1 px 差同现」观察**一致**（累计：fromInner 等于期望的已测高度 10 个全部 `escapes=0`；fromInner 差 1 px 的两个高度均 `escapes=2`）⇒ 仍为**推断**（未做因果验证）；**不改 `ok`/`problems`，非内容回归**。

---

## 五、余额更新

- **开工复核（66 格名单）**：`reachable-grid-e120-initial.json` ⇒ EXIT 0 · 57,940 B · sha16 `248F9AEDEF1C686B` · matched **66** / remaining **190** / total **256**。
- **收尾复核（72 格名单 = 66 格 + 本轮 6 格）**：`node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e120/reachable-grid-e120-final.json` ⇒ **EXIT 0**（**57,618 B** / **3562 行** / sha16 `CC87CD3BD3D2F0E4` · `generatedAt 2026-12-30T14:42:09.674Z`）· 可达格总数 **256** · matched **72** · **remainingCount 184** · `unmatched []` · `invalid []` ⇒ 已测 **66 → 72**、未测 **190 → 184**。
- **已测高度 33 → 36** · **同高度双宽对 33 → 36** · **单侧缺口 0 → 0**（36 个已测高度全部两宽都测过）。
- **36 个已测高度**：1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·**1372**·1377·1400·1418·1435·1437·1460·**1465**·1467·1468·1470·1472·1484·1500·1514·1540·1558·**1563**·1565·1566·1568·1570·1572·1573·1575·1577。

---

## 六、验证与门禁基线（铁律 23）

**零代码改动轮** ⇒ ① **无新增断言组** ⇒ **无基线变更登记**；② 十三项既有门禁逐项通过（日志 `C:/Temp/ecclaw-verify/e120/gate-<key>.log`）；③ 无需 build / 无需出包 / 无 L0 受影响族；④ 导出数不变：e36 **63** · 视口覆盖库 **9** · 新增可达性库 **5** · GUI 套件 **122** · 宿主 MCP 工具数 **27**。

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
| L1 探针自测 | **ALL GREEN** | 本轮登记表未变（仍 10 条，最后一条 E116 在 task.md 有对应阶段）⇒ 自洽校验通过 |
| 登记工具自测 | **ALL GREEN** | 恒等 |
| 差分器自测 | **EXIT 0** | 恒等 |
| relay-capture-encoding 自测 | **EXIT 0** | 恒等 |

---

## 七、诚实清单 / 边界

- **零代码改动** ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮未改窗口 · 本轮未改显示设置。
- **未跑 L1 全量**（探针 `NOT_TRIGGERED` · 条件② 4/5）⇒ 未登记 `docs/relay/l1-full-runs.json`（仍 10 条）。**下一棒 E121（序 342）条件② 将达 5/5 ⇒ 必跑 L1 全量并登记**。
- **家族其余 184 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 72 / 256 ≈ **28.1%**）。
- **全新高度仍有 92 个未测**（95 − 本轮 3）⇒ 后续轮次继续打。
- **掩膜逃逸**：本轮六格 `knownNoiseRegionEscapes=0 / 0 / 0 / 0 / 0 / 0`；历史两例（E116 的 1468、E118 的 1566）均为 `expectedPngFromInner ≠ expectedPng` 的 1 px 差高度（非内容回归）；归类成因为**推断**、未做专项验证（§4.3）。
- **`expectedPngFromInner` 与 `expectedPng`**：本轮六格全部相等；E116 的 1468、E118 的 1566 仍差 1 px（E111 §3.4 已裁决不改）。
- **跑法**：本轮沿用 E116–E119 的工具坑处置脚本（每格清残留 + 420 s 硬超时）⇒ 六格全部 `attempt=1 exit=0`。
- **未做的取舍**：全新高度仍有 92 个、其余 184 格本轮未打（分批推进）。

---

## 八、交付与入库

- **新增**：`docs/ecommerce-integration/ec-120-report.md`（本文）
- **改**：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十一 · `docs/relay/c46-gate-baseline.md` §一百四十二 · `README.md` §5.333 + 索引行改截至 §5.333 · `task.md` 第三百四十一阶段
- **不入库**：`handoff-ecclaw-ecommerce-e120-2026-12-30.md`（`.gitignore` handoff-*.md）

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `b5dee44d7a914051e71d4b5daab8d53057fc6423`（2 文件：`docs/ecommerce-integration/ec-120-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c360fc811b3b3036c66cfeb0e880af92204eeb44`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 10 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e120-2026-12-30.md` 按家规**不入库**（gitignored）。

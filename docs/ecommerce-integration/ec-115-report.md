# ecclaw 电商工具箱 E115 报告：未实测可达格配对补齐三格（2522×1377 / 2520×1572 / 2522×1573）+ 双宽对 18 → 21 + 单侧缺口清零 + 余额 39 → 42

> 日期：2026-12-30 · 阶段序：**336** · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e114-2026-12-30.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百三十七 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §七十六

## 一、背景与选题

- **选题**：E114 交接卡 §四 候选 1（**建议**）——「**继续批量打未实测可达格**：用 `tools/reachable-grid.cjs` 列剩余格再跑 e36 端到端（零代码改动轮，改余额与台账）」。用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」⇒ 直接按推荐候选推进，未发问卷。
- **家规（`AGENTS.md`）要点**：MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` / `prompt-*.md` 不提交；接力 prompt **会话内直出**（只写指针、不复述本卡正文）；每轮收尾必须附「非技术语言简述」。
- **开工余额（E114 收尾口径）**：真值口径（`round`）可达 **256** 格 · 已测 **39** · 未测 **217**。
- **本轮目标**：实跑三格**未实测可达格**（A 2522×1377 · B 2520×1572 · C 2522×1573），把已测 **39 → 42**，并**一次性清零「同高度只测了一侧」的全部 3 个缺口** ⇒ 同高度双宽对 **18 → 21**、单侧高度 **3 → 0**。

---

## 二、开工判定（探针）

| 条件 | 内容 | 判定 |
| --- | --- | --- |
| 条件①（共享契约改动） | `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` 三文件 `changed: []` · `git_status: ok` | **未触发** |
| 条件②（距上次 L1 的阶段数） | 上次 L1 = **E111**（序 332 · 122 套 3959/7/5）· 已闭合 **3**（E112 序 333 + E113 序 334 + E114 序 335）+ 在飞 **1**（E115 序 336）= **4 / 5** < 阈值 5 | **未触发** |

- **探针**：`node tools/l1-stage-count.cjs --stage=E115 --stage-ordinal=336 --json=C:/Temp/ecclaw-verify/e115/l1-stage-count-e115.json` ⇒ **EXIT 0**（JSON **4,059 B** / 177 行 / sha16 `A5E40F038C0C601C` · `verdict = NOT_TRIGGERED`）。
- **判定结论**：**NOT_TRIGGERED** ⇒ 本轮**不跑 L1 全量、不做 `docs/relay/l1-full-runs.json` 登记**（仍 9 条 / 2,706 B / sha256 `EB2BD809…`）。
- **台账体检**：阶段标题 **333** 条 · 序号重复 **2** 组 · 序回退 **47** 处（噪声最大序 **228** < 上次 L1 基线序 **332** ⇒ confined）· `docs/relay.json` **不存在** ⇒ 非接力链会话。
- **L1 时点提醒**：**E116 条件② = 5/5 ⇒ 必跑 L1 全量**（本轮不跑，判定以探针输出为准）。

---

## 三、三格选题

候选面由 `node tools/reachable-grid.cjs --measured=<39 格名单> --json=…` 的**盘上输出**确定（`reachable-grid-e115-initial.json`，EXIT 0 · matched **39** / remaining **217**）：剩余 217 格中，「单侧已测、待补另一侧」的**配对补齐候选恰好 3 个**（1377 / 1572 / 1573），「两个宽度都未测过的全新高度」共 **107** 个。

> **候选面修正（须记录）**：E114 交接卡 §四 写「剩余配对补齐候选只剩 **2** 个（1572@2520 · 1573@2522）」，**漏算了 1377@2522** —— 因为 2520×1377 是 E114 本轮新测的，自然造出一个新的单侧缺口。盘上重算后为 **3** 个，本轮即按 3 个全打。

| 格 | 角色 | 期望视口（DPR 1.75 · `round(v×1.75)`） | 为什么选它 |
| --- | --- | --- | --- |
| **2522×1377** | 高度 1377 的**配对补齐**（2520×1377 已于 E114 实测） | 1441×787（787×1.75=1377.25 ⇒ round 1377） | 补齐 1377 的另一侧；1377 是 round-only 高度（1377/1.75=786.857），补齐后再验一次 round 规则 |
| **2520×1572** | 高度 1572 的**配对补齐**（2522×1572 已于 E111 实测） | 1440×898（898×1.75=1571.5 ⇒ round 1572） | 补齐 1572 的另一侧；**高度首次进入 898**（E114 最高 787）⇒ 触及新的视口高区间 |
| **2522×1573** | 高度 1573 的**配对补齐**（2520×1573 已于 E111 实测） | 1441×899（899×1.75=1573.25 ⇒ round 1573） | 补齐 1573 的另一侧；与 B 相邻高度，构成 **1572/1573 连续双高**覆盖 |

- **选题取舍**：三格全打配对补齐 ⇒ **单侧缺口一次性清零**（3 → 0），「同高度双宽对」达到 **21/21 全部完整**（21 个已测高度两宽都测过）。全新高度（107 个）留给后续轮次继续。
- **锚定矩形期望**（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）：H=1377 ⇒ `y1350–1369 × x259–526`（A）· H=1572 ⇒ `y1545–1564 × x259–526`（B）· H=1573 ⇒ `y1546–1565 × x259–526`（C）。

---

## 四、端到端实测

命令：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e115/audit-<WxH>`。
三格**顺序**执行（审计对时序敏感，**不与自测并发**），沙箱起停走仓内 `tools/lib/launch-sandbox-instance.cjs`（铁律 15/18 合规）。

### 4.1 三格总表（盘上回读）

| 项 | RUN A · 2522×1377 | RUN B · 2520×1572 | RUN C · 2522×1573 |
| --- | --- | --- | --- |
| 退出码 / `ok` / `problems` / `error` | **EXIT 0 / `true` / `[]` / `""`** | **EXIT 0 / `true` / `[]` / `""`** | **EXIT 0 / `true` / `[]` / `""`** |
| 实测视口 `inner` | **1441 × 787** | **1440 × 898** | **1441 × 899** |
| `visualViewport`（分数） | **1441.142822265625** × **787.4285888671875** | 1440 × **898.2857055664062** | 1441.142822265625 × **899.4285888671875** |
| DPR（来源） | 1.75（registry） | 1.75（registry） | 1.75（registry） |
| 期望 PNG（新口径） | **2522 × 1377**（`expectedPngSource=override-viewport`） | **2520 × 1572**（`expectedPngSource=override-viewport`） | **2522 × 1573**（`expectedPngSource=override-viewport`） |
| 实测 PNG | **2522 × 1377** | **2520 × 1572** | **2522 × 1573** |
| **`pngMatch`** | **true** | **true** | **true** |
| `expectedPngFromInner`（未改 · ceil） | 2522 × 1378 | **2520 × 1572**（= 期望，无 1 px 差） | 2522 × 1574 |
| 几何自检 | `widthClamped=false` · `heightClamped=false` · `consistent=true` · probeCount 4 / groupCount 2 | `widthClamped=false` · **`heightClamped=true`** · `consistent=true` · probeCount 4 / groupCount 2 | `widthClamped=false` · **`heightClamped=true`** · `consistent=true` · probeCount 4 / groupCount 2 |
| 窗口外框 `outer` | 1454 × 782 | 1454 × 782 | 1454 × 782 |
| 屏幕 / 真实工作区（覆盖档读数） | 1463×823 · 真实工作区 1463×775（`workAreaOverridden=true`） | 同左 | 同左 |
| 截图 | clean 14 + data 14 共 **28 张全部 2522×1377** | 共 **28 张全部 2520×1572** | 共 **28 张全部 2522×1573** |
| 锚定矩形（`statusBarMask.details[0].rect`） | **y1350–1369 × x259–526** | **y1545–1564 × x259–526** | **y1546–1565 × x259–526** |
| 掩膜 | `adapted=12` · `fallback=[]` · `scanned=12` | `adapted=12` · `fallback=[]` · `scanned=12` | `adapted=12` · `fallback=[]` · `scanned=12` |
| 同几何比对 `compareCleanVsData` | `diffGeometrySame=14` · `diffContent=14` · `diffStatusBarNoise=0` | `diffGeometrySame=14` · `diffContent=10` · **`diffStatusBarNoise=2`** | `diffGeometrySame=14` · `diffContent=14` · `diffStatusBarNoise=0` |
| `knownNoiseRegionEscapes` | 2 条（page-desktop 2657 px / page-packages 18359 px，各 outside 11 px · bbox **y1370**） | **0 条** | 2 条（page-desktop 2726 px / page-packages 29883 px，各 outside 11 px · bbox **y1566**） |
| 参考目录比对 `compareDataVsRef` | `geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ `downgraded=true`、非内容回归） | 同左 | 同左 |
| 内嵌门禁 | out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** | out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** | out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** |
| JSON / MD 体积 · sha16 | **75,621 B** `3ECE126298782FE9` / **25,116 B** `6E7B4F91DED0036D` | **77,247 B** `2A8EB7E78F37A32A` / **26,758 B** `AD8A9596B5F77B33` | **75,918 B** `9CF03329926890BA` / **25,183 B** `18CEF12111DA9102` |
| 耗时（JSON startedAt→finishedAt · 包装器墙钟） | 175.1 s · **192.5 s** | 174.4 s · **191.4 s** | 176.9 s · **194.0 s** |
| 产物 JSON 行数 · U+FFFD | 2,582 行 · **0** | 2,617 行 · **0** | 2,590 行 · **0** |

- **explanation 实测文案**：A = `内视口 1441×787 CSS · 屏幕 1463×823 / 工作区 1463×823 CSS（覆盖档读数 · 真实桌面工作区 1463×775 CSS） · DPR 1.75 · ⇒ 期望 PNG 2522×1377（= 覆盖视口 CSS × DPR · round） · 实测 PNG 2522×1377 ✓`；B = 同型（1440×898 ⇒ 2520×1572）；C = 同型（1441×899 ⇒ 2522×1573）。
- **产物路径**：`C:/Temp/ecclaw-verify/e115/audit-2522x1377/` · `audit-2520x1572/` · `audit-2522x1573/`（各含 `e36-visual-audit.json` + `.md` + 截图目录）。

### 4.2 判读

1. **三格全部 EXIT 0 / `ok=true` / `problems=[]`** ⇒ 可达预判（`reachability.reachable=true` · 视口 1441×787 / 1440×898 / 1441×899 · `alternatives=[]`）与运行时**逐格命中**。
2. **E112 口径继续坐实**：三格 `visualViewport` 都是**分数**（787.4285… / 898.2857… / 899.4285…）⇒ 旧口径 `round(vv×DPR)` 会报 1378 / 1572 / 1574；E112 新口径 `round(整数覆盖视口 × DPR)` 期望 = 实测 ⇒ `pngMatch=true`、`expectedPngSource=override-viewport`。
3. **锚定矩形与 E62 公式逐格一致**：H=1377 ⇒ y1350–1369（1330 + 20）· H=1572 ⇒ y1545–1564（1330 + 215）· H=1573 ⇒ y1546–1565（1330 + 216）⇒ y 只随高度平移，x 恒 259–526 不随宽度漂移。**B/C 的 y 值首次进入 1500+ 区间**，公式在更高区间同样成立。
4. **双宽对补齐成功、缺口清零**：1377（2520×1377 于 E114 实测）、1572（2522×1572 于 E111 实测）、1573（2520×1573 于 E111 实测）本轮各补上另一侧 ⇒ 同高度双宽对 **18 → 21**，**单侧高度 3 → 0**（21 个已测高度全部两宽都测过）。
5. **全新高度首测不在本轮**：本轮三格都是**配对补齐**，全新高度（107 个）本轮未打（取舍，非遗漏）。

### 4.3 新观测：视口高首次超过覆盖档工作区 ⇒ `heightClamped=true`（本轮首次出现）

- **事实**：RUN B / RUN C 的视口高 **898 / 899** **超过了覆盖档工作区高 823**（E114 最高 787 < 823）⇒ 工具判 **`heightClamped=true`**，说明文案写作「窗口被工作区夹住：高」。RUN A（787）仍 `heightClamped=false`。
- **但结果依然成立**：两格 `consistent=true`、`pngMatch=true`、实测 PNG **精确命中 2520×1572 / 2522×1573**、28 张截图全部命中目标尺寸、`ok=true / problems=[]` ⇒ 工具自身判定为「PNG 尺寸由工作区与 DPR 派生，属外部环境几何，**不是页面内容回归**」。
- **结论**：E114 已记录的「视口高 > 真实工作区高（775）时覆盖路径依然成立」这一情形，在**跨过覆盖档工作区（823）**的更强情形下**继续成立** —— 覆盖路径不依赖视口高度能否塞进物理窗口，截图取的是页面内容而非屏幕画面。
- **口径归属**：这是**环境几何层面的新观测**，不是新口径缺陷（E111 `ceil`⇒`round` 与 E112 覆盖路径期望 PNG 口径均已闭环）。

### 4.4 RUN B 的 `diffStatusBarNoise=2`（首次出现，须记录）

- **事实**：RUN B（2520×1572）同几何比对为 `diffGeometrySame=14` / `diffContent=10` / **`diffStatusBarNoise=2`**（命中文件 `page-chat.png`、`page-help.png`）⇒ 与 E114 三格全为 `diffStatusBarNoise=0` 不同。
- **性质**：这 2 条被**状态条掩膜**吸收（`knownNoiseRegionMask.scanned=2 / adapted=2 / escaped=[] / fallback=[]`）⇒ 属**已登记的噪声类别**，工具判 `ok=true`、`problems=[]`，**非内容回归**。
- **成因推测（未验证）**：视口高 898 时页面布局高度变化 ⇒ 状态条位置与掩膜几何的贴合关系在更高视口下更敏感；RUN B 同时是本轮**唯一 `knownNoiseRegionEscapes=0`** 的一格（A/C 各 2 条掩膜下沿 +1 行 11 px），说明状态条掩膜在更高视口下**贴合更好**、把差异归到了噪声区而非逃逸区。此为**推断**，未做专项验证。

---

## 五、余额更新

- **最终复核（42 格名单 · 实跑）**：39 格 E114 收尾名单 + `2522x1377,2520x1572,2522x1573` 交给 `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e115/reachable-grid-e115-final.json` ⇒ **EXIT 0**（JSON **59,238 B** / **3,682 行** / sha16 `AAC53C2FF98EBE9D` · `generatedAt 2026-12-30T10:02:32.945Z`）：可达格总数 **256** · matched **42** · **remainingCount 214** · `unmatched []` · `invalid []` ⇒ 已测 **39 → 42**、未测 **217 → 214**。
- **开工复核（39 格名单）**：`reachable-grid-e115-initial.json` ⇒ **EXIT 0**（59,562 B · sha16 `DC4698433760FDBB`）：matched **39** · remainingCount **217** · total **256**。
- **口径**：E111 修正后库规划器（`round`）与运行时真值一致 ⇒ 真值口径 = 库口径：**可达 256 / 已测 42 / 未测 214**。
- **已测高度 21（不变）** · **同高度双宽对 18 → 21（21 个高度全部两宽都测过，单侧 0）**：21 个高度 = 1355·1356·1358·1360·1363·1370·1377·1400·1418·1435·1437·1460·1484·1500·1514·1540·1558·1572·1573·1575·1577。
- **已测名单（本轮之后 · 42 格）**：`2520×1355 · 2520×1356 · 2520×1358 · 2520×1360 · 2520×1363 · 2520×1370 · 2520×1377 · 2520×1400 · 2520×1418 · 2520×1435 · 2520×1437 · 2520×1460 · 2520×1484 · 2520×1500 · 2520×1514 · 2520×1540 · 2520×1558 · 2520×1572 · 2520×1573 · 2520×1575 · 2520×1577`（21 格）+ `2522×1355 · 2522×1356 · 2522×1358 · 2522×1360 · 2522×1363 · 2522×1370 · 2522×1377 · 2522×1400 · 2522×1418 · 2522×1435 · 2522×1437 · 2522×1460 · 2522×1484 · 2522×1500 · 2522×1514 · 2522×1540 · 2522×1558 · 2522×1572 · 2522×1573 · 2522×1575 · 2522×1577`（21 格）。

---

## 六、验证与门禁基线（铁律 23）

**零代码改动轮** ⇒ ① **无新增断言组** ⇒ **无基线变更登记**；② 十三项既有门禁**逐项恒等复核**（日志 `C:/Temp/ecclaw-verify/e115/gate-<key>.log`）；③ 无需 build / 无需出包 / 无 L0 受影响族；④ 导出数不变：e36 **63** · 视口覆盖库 **9** · 新增可达性库 **5** · GUI 套件 **122** · 宿主 MCP 工具数 **27**。

| 门禁 | 结果 | 备注 |
| --- | --- | --- |
| e36 视觉审计自测 | **1011 / 0** | 恒等（E114 后基线） |
| 视口覆盖库自测 | **76 / 0** | 恒等 |
| 可达格清单自测 | **53 / 0** | 恒等（自测汇总行「PASS 53 / FAIL 0」） |
| 新增可达性自测 | **99 / 0** | 恒等（自测汇总行「PASS 99 / FAIL 0」） |
| e35 数据自测 | **102 / 0** | 恒等 |
| out 门禁 | **EXIT 0** | 单独跑 `tools/out-consistency-check.cjs` 输出「OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）」；内嵌门禁三格均 **99/0** |
| gui 门禁 | **245 / 0** | 恒等（内嵌三格亦 245/0） |
| ecommerce 门禁 | **1574 / 0 WARN 3** | 恒等（WARN 数与历史一致） |
| ps-decode 自测 | **35 / 0** | 恒等 |
| L1 探针自测 | **110 / 0** | 恒等 |
| 登记工具自测 | **56 / 0** | 恒等 |
| 差分器自测 | **198 / 0** | 恒等 |
| relay-capture-encoding 自测 | **237 / 0** | 恒等（非十二项口径） |

---

## 七、诚实清单 / 边界

- **零代码改动** ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮未改窗口（`outer 1454×782` 三格一致）· 本轮未改显示设置（屏幕读数 1463×823 与 E114 一致）。
- **家族其余 214 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 42 / 256 ≈ **16.4%**）。
- **噪声掩膜 1 行逃逸仍在**：A/C 各 2 条 escaped（掩膜下沿 +1 行的 11 px），只提示、不改 `ok`/`problems`；属 E111 已登记的新高度掩膜边界贴合问题，**非内容回归**。本轮 **B 的逃逸为 0**。
- **`expectedPngFromInner` 与 `expectedPng` 在覆盖路径下仍差 1 px**（1377→1378 / 1573→1574；**1572 恰好相等**）：E111 §3.4 已裁决三条物理路径各自口径、不改；本轮再次实证，且新观察到 1572 这一格因 `898×1.75=1571.5` 恰好落在整半，ceil 与 round 同值。
- **本轮未新发现口径缺陷**：E111（`ceil` ⇒ `round`）与 E112（覆盖路径期望 PNG 口径）均已闭环；本轮新增的是**环境几何层面的新观测**（跨过覆盖档工作区后 `heightClamped=true` 仍成立）与**噪声归类层面的新观测**（RUN B 状态条噪声 2 条）。
- **未做的取舍**：全新高度（107 个）本轮未打，属候选面取舍，非遗漏。
- **未验证项**：RUN B `diffStatusBarNoise=2` 的成因（视口高 898 下布局高度变化）属**推断**，未做专项验证。

---

## 八、交付与入库

- **新增**：`docs/ecommerce-integration/ec-115-report.md`（本文）
- **改**：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §七十六 · `docs/relay/c46-gate-baseline.md` §一百三十七 · `README.md` §5.328 + 索引行改截至 §5.328 · `task.md` 第三百三十六阶段
- **不入库**：`handoff-ecclaw-ecommerce-e115-2026-12-30.md`（本卡 · `.gitignore:25 handoff-*.md`）

### 8.1 入库回执（2026-12-30）

逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `a154bba3b3531d9c3d932b25967e8106b054b7de`（2 文件：`docs/ecommerce-integration/ec-115-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `915397690f847fc35fe93103ad0d2c2733f34287`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e115-2026-12-30.md` 按家规**不入库**（gitignored）。

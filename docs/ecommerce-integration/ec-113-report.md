# ecclaw 电商工具箱 E113 报告：未实测可达格批量覆盖三格（2520×1356 / 2522×1356 / 2522×1370）+ 新高度 1356 双宽对 + 余额 33 → 36

> 日期：2026-12-30 · 阶段序：**334** · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e112-2026-12-30.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百三十五 · usage：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §七十四

## 一、背景与选题

- **选题**：E112 交接卡 §四 候选 1（**建议**）——「**批量打未实测可达格**：沿用 E99–E105 路线，用 `tools/reachable-grid.cjs` 列剩余格再跑 e36 端到端（零代码改动轮，改余额与台账）」。用户指令「接续下一阶段并推进收尾」⇒ 直接按推荐候选推进，未发问卷。
- **家规（`AGENTS.md`）要点**：MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` / `prompt-*.md` 不提交；接力 prompt **会话内直出**（只写指针、不复述本卡正文）；每轮收尾必须附「非技术语言简述」。
- **开工余额（E111 订正 / E112 保持）**：真值口径（`round`）可达 **256** 格 · 已测 **33** · 未测 **223**。
- **本轮目标**：实跑三格**未实测可达格**（A 2520×1356 · B 2522×1356 · C 2522×1370），把已测 **33 → 36**，并补齐「新高度 1356 的同高度双宽对（2520 + 2522）」与「2522 侧另一个 round-only 新高度 1370」。

---

## 二、开工判定（探针）

| 条件 | 内容 | 判定 |
| --- | --- | --- |
| 条件①（共享契约改动） | `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` 三文件 `changed: []` · `git_status: ok` | **未触发** |
| 条件②（距上次 L1 的阶段数） | 上次 L1 = **E111**（序 332 · 122 套 3959/7/5）· 已闭合 **1**（E112 序 333）+ 在飞 **1**（E113 序 334）= **2 / 5** < 阈值 5 | **未触发** |

- **探针**：`node tools/l1-stage-count.cjs --stage=E113 --stage-ordinal=334 --json=C:/Temp/ecclaw-verify/e113/l1-stage-count-e113.json` ⇒ **EXIT 0**（JSON **3,833 B** / 164 行 / sha16 `F7C84A7A0F1969B2` · `verdict = NOT_TRIGGERED`）。
- **判定结论**：**NOT_TRIGGERED** ⇒ 本轮**不跑 L1 全量、不做 `docs/relay/l1-full-runs.json` 登记**（仍 9 条 / 2,706 B / sha256 `EB2BD809…`）。
- **台账体检**：阶段标题 **331** 条 · 序号重复 **2** 组 · 序回退 **47** 处（噪声最大序 **228** < 上次 L1 基线序 **332** ⇒ confined）· `docs/relay.json` **不存在** ⇒ 非接力链会话。

---

## 三、三格选题

| 格 | 角色 | 期望视口（DPR 1.75 · `round(v×1.75)`） | 为什么选它 |
| --- | --- | --- | --- |
| **2520×1356** | 宽 2520 · **新高度 1356**（round-only 最低新高度） | 1440×775（775×1.75=1356.25 ⇒ round 1356） | E111 已实测的 round-only 新高度 1363 / 1573 之外**第三个 round-only 新高度**；此前从未实测；是「旧库 `ceil` 判不可达（幻影 1357 的邻格）、运行时 `round` 真能打」的最下沿样本 |
| **2522×1356** | 宽 2522 · **与 RUN A 同高度** | 1441×775（1441×1.75=2521.75 ⇒ round 2522；775×1.75=1356.25 ⇒ round 1356） | 与 A 组成「**同高度 1356 双宽对**」（2520 + 2522 一次打齐）⇒ 验证「x 不随宽度漂移、y 只随高度平移」 |
| **2522×1370** | 宽 2522 · **新高度 1370**（round-only） | 1441×783（783×1.75=1370.25 ⇒ round 1370） | 2522 侧另一个 round-only 新高度（1356 + 7 递增族）⇒ 再验一个新高度、且是 2522 宽 |

- **锚定矩形期望**（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）：H=1356 ⇒ `y1329–1348 × x259–526`（A / B）· H=1370 ⇒ `y1343–1362 × x259–526`（C）。

---

## 四、端到端实测

命令：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e113/audit-<WxH>`。
三格**顺序**执行（审计对时序敏感，**不与自测并发**），沙箱起停走仓内 `tools/lib/launch-sandbox-instance.cjs`（铁律 15/18 合规）。

### 4.1 三格总表（盘上回读）

| 项 | RUN A · 2520×1356 | RUN B · 2522×1356 | RUN C · 2522×1370 |
| --- | --- | --- | --- |
| 退出码 / `ok` / `problems` / `error` | **EXIT 0 / `true` / `[]` / `""`** | **EXIT 0 / `true` / `[]` / `""`** | **EXIT 0 / `true` / `[]` / `""`** |
| 实测视口 `inner` | **1440 × 775** | **1441 × 775** | **1441 × 783** |
| `visualViewport`（分数） | 1440 × **775.4285888671875** | **1441.142822265625** × **775.4285888671875** | **1441.142822265625** × **783.4285888671875** |
| DPR（来源） | 1.75（registry） | 1.75（registry） | 1.75（registry） |
| 期望 PNG（新口径） | **2520 × 1356**（`expectedPngSource=override-viewport`） | **2522 × 1356**（`expectedPngSource=override-viewport`） | **2522 × 1370**（`expectedPngSource=override-viewport`） |
| 实测 PNG | **2520 × 1356** | **2522 × 1356** | **2522 × 1370** |
| **`pngMatch`** | **true** | **true** | **true** |
| `expectedPngFromInner`（未改 · ceil） | 2520 × 1357 | 2522 × 1357 | 2522 × 1371 |
| 几何自检 | `widthClamped=false` · `heightClamped=false` · `consistent=true` · probeCount 4 / groupCount 2 | 同左 | 同左 |
| 窗口外框 `outer` | 1455 × 909 | 1455 × 909 | 1455 × 909 |
| 屏幕 / 工作区（覆盖档读数 · 真实工作区） | 2195×1235 · 2195×1187（`workAreaOverridden=true`） | 同左 | 同左 |
| 截图 | clean 14 + data 14 共 **28 张全部 2520×1356** | 共 **28 张全部 2522×1356** | 共 **28 张全部 2522×1370** |
| 锚定矩形（`statusBarMask.details[0].rect`） | **y1329–1348 × x259–526** | **y1329–1348 × x259–526** | **y1343–1362 × x259–526** |
| 掩膜 | `adapted=12` · `fallback=[]` · scanned 12 | 同左 | 同左 |
| 同几何比对 `compareCleanVsData` | `diffGeometrySame=14` · `diffContent=14` · `diffStatusBarNoise=0` | 同左 | 同左 |
| `knownNoiseRegionEscapes` | 2 条（page-desktop 2722 px / page-packages 18176 px，各 escaped 11 px · bbox x268–299 **y1349**） | 2 条（2661 / 18220 px，各 11 px · **y1349**） | 2 条（2657 / 18309 px，各 11 px · **y1363**） |
| 参考目录比对 `compareDataVsRef` | `geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ `downgraded=true`、非内容回归） | 同左 | 同左 |
| 内嵌门禁 | out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** | out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** | out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** |
| JSON / MD 体积 · sha16 | **75,578 B** `5E9FBFDB18FF61AA` / **25,134 B** `4EEA893C20580478` | **75,799 B** `0334F769B13DC9BA` / **25,134 B** `5A6ED9F6E8A83409` | **75,799 B** `607400664E35AA98` / **25,134 B** `8B1DF97B6FCE1724` |
| 耗时（JSON startedAt→finishedAt · 包装器墙钟） | 260.0 s · **270.2 s** | 300.3 s · **314.7 s** | 259.2 s · **272.6 s** |
| 产物 JSON 行数 · U+FFFD | 2,581 行 · **0** | 2,581 行 · **0** | 2,581 行 · **0** |

- **explanation 实测文案（三格同型）**：`视口 CSS 1440×775 × DPR 1.75 ⇒ PNG 2520×1356 · 屏幕 2195×1235 / 工作区 2195×1235 CSS · 真实桌面工作区 2195×1187 CSS（覆盖生效前记录 · 覆盖档读数 2195×1235） · 窗口未被工作区夹住 · ⇒ PNG 尺寸由视口与 DPR 派生 · 探针 4 次 / 2 个分组`（B / C 的视口分别为 1441×775 / 1441×783、PNG 分别为 2522×1356 / 2522×1370）。
- **产物路径**：`C:/Temp/ecclaw-verify/e113/audit-2520x1356/` · `audit-2522x1356/` · `audit-2522x1370/`（各含 `e36-visual-audit.json` + `.md` + 截图目录）。

### 4.2 判读

1. **三格全部 EXIT 0 / `ok=true` / `problems=[]`** ⇒ 可达预判（`reachability.reachable=true` · 视口 1440×775 / 1441×775 / 1441×783 · `alternatives=[]`）与运行时**逐格命中**。
2. **E112 口径在更多高度上再次坐实**：三格 `visualViewport` 都是**分数**（775.4285… / 783.4285…；B / C 宽度也是分数 1441.1428…）⇒ 旧口径 `round(vv×DPR)` 会报 1357 / 1357 / 1371（大 1 px）且 `pngMatch` 翻 false；E112 新口径 `round(整数覆盖视口 × DPR)` 期望 = 实测 ⇒ `pngMatch=true`、`expectedPngSource=override-viewport`。`expectedPngFromInner` 仍按 `ceil` 输出（1357 / 1357 / 1371，与 `expectedPng` 差 1 px 属三条物理路径各自口径 · 已成文）。
3. **锚定矩形与 E62 公式逐格一致**：H=1356 ⇒ y1329–1348（1330 + (1356−1357) = 1329）；A 与 B **同高度得同一矩形** ⇒ x 恒 259–526 不随宽度漂移；H=1370 ⇒ y1343–1362（1330 + 13 = 1343）⇒ y 只随高度平移。
4. **新高度 1356 双宽对打齐**：2520×1356 与 2522×1356 都命中 ⇒ 同高度双宽对 15 → **16**。
5. **`knownNoiseRegionEscapes` 2 条/格**（page-desktop 与 page-packages 各 11 px，落在 maskRect 下沿 +1 行：A/B 为 y1349、C 为 y1363）⇒ 与 E111/E112 已登记的「新高度上的掩膜边界贴合问题（差 1 行）」**同型**，只提示、不改 `ok` / `problems`，**非内容回归**。
6. **`compareDataVsRef.geometryMismatch=true` 只来自参考目录**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带降级提示）⇒ **非内容回归**。

---

## 五、余额更新

- **最终复核（36 格名单 · 实跑）**：33 格 E111/E112 旧名单 + `2520x1356,2522x1356,2522x1370` 交给 `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e113/reachable-grid-e113-final.json` ⇒ **EXIT 0**（JSON **59,562 B** / **3,705 行** / sha16 `29714A1C70682950` · `generatedAt 2026-12-30T06:23:41.305Z`）：可达格总数 **256** · matched **36** · **remainingCount 220** · `unmatched []` · `invalid []` ⇒ 已测 **33 → 36**、未测 **223 → 220**。
- **开工复核（33 格名单）**：`reachable-grid-e113-initial.json` ⇒ **EXIT 0**（JSON 59,724 B / sha16 `43CC48B91800A108` · `generatedAt 2026-12-30T06:07:41.174Z`）：matched **33** · remainingCount **223** · total **256**。
- **口径**：E111 修正后库规划器（`round`）与运行时真值一致 ⇒ 真值口径 = 库口径：**可达 256 / 已测 36 / 未测 220**。
- **已测高度 18 → 20** · **同高度双宽对 15 → 16**（按盘上 36 格名单重算）。
- **已测名单（本轮之后 · 36 格）**：`2520×1355 · 2520×1356 · 2520×1358 · 2520×1360 · 2520×1363 · 2520×1400 · 2520×1418 · 2520×1435 · 2520×1437 · 2520×1460 · 2520×1484 · 2520×1500 · 2520×1514 · 2520×1540 · 2520×1558 · 2520×1573 · 2520×1575 · 2520×1577 · 2522×1355 · 2522×1356 · 2522×1358 · 2522×1360 · 2522×1370 · 2522×1400 · 2522×1418 · 2522×1435 · 2522×1437 · 2522×1460 · 2522×1484 · 2522×1500 · 2522×1514 · 2522×1540 · 2522×1558 · 2522×1572 · 2522×1575 · 2522×1577`。

---

## 六、验证与门禁基线（铁律 23）

**零代码改动轮** ⇒ ① **无新增断言组** ⇒ **无基线变更登记**；② 十二项既有门禁**逐项恒等复核**；③ 无需 build / 无需出包 / 无 L0 受影响族；④ 导出数不变：e36 **63** · 视口覆盖库 **9** · 新增可达性库 **5** · GUI 套件 **122** · 宿主 MCP 工具数 **27**。

| 门禁 | 结果 | 备注 |
| --- | --- | --- |
| e36 视觉审计自测 | **1011 / 0** | 恒等（E112 后基线） |
| 视口覆盖库自测 | **76 / 0** | 恒等 |
| 可达格清单自测 | **53 / 0** | 恒等 |
| 新增可达性自测 | **99 / 0** | 恒等 |
| e35 数据自测 | **102 / 0** | 恒等 |
| out 门禁 | **99 / 0** | 内嵌门禁（三格实跑输出一致）；单独跑 `tools/out-consistency-check.cjs` 亦 **EXIT 0**（输出「OK：out/ 与当前工作树一致」· 资源指纹 342 文件） |
| gui 门禁 | **245 / 0** | 内嵌门禁（三格一致） |
| ecommerce 门禁 | **1574 / 0 WARN 3** | 内嵌门禁（WARN 数与历史一致） |
| ps-decode 自测 | **35 / 0** | 恒等 |
| L1 探针自测 | **110 / 0** | 恒等（文档落盘后复跑确认） |
| 登记工具自测 | **56 / 0** | 恒等 |
| 差分器自测 | **198 / 0** | 恒等 |

（另 `tools/relay-capture-encoding-selftest.cjs` **237 / 0**，非十二项口径。）

---

## 七、诚实清单 / 边界

- **零代码改动** ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮内未改窗口（`outer 1455×909` 三格一致）· 本轮未改显示设置。
- **家族其余 220 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 36 / 256 ≈ 14.1%）。
- **噪声掩膜 1 行逃逸仍在**：三格各有 2 条 escaped（页面下沿 +1 行的 11 px），只提示、不改 `ok`/`problems`；属 E111 已登记的新高度掩膜边界贴合问题，**非内容回归**。
- **`expectedPngFromInner` 与 `expectedPng` 在覆盖路径下仍差 1 px**（1356→1357 / 1370→1371）：E111 §3.4 已裁决三条物理路径各自口径、不改；本轮再次实证。
- **本轮未新发现口径缺陷**：E111（`ceil` ⇒ `round`）与 E112（覆盖路径期望 PNG 口径）均已闭环。

---

## 八、交付与入库

- **新增**：`docs/ecommerce-integration/ec-113-report.md`（本文）
- **改**：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §七十四 · `docs/relay/c46-gate-baseline.md` §一百三十五 · `README.md` §5.326 + 索引行改截至 §5.326 · `task.md` 第三百三十四阶段
- **不入库**：`handoff-ecclaw-ecommerce-e113-2026-12-30.md`（本卡 · `.gitignore:25 handoff-*.md`）

### 8.1 入库回执（2026-12-30）

逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：

- docs(verify) `17db7b97e1bb9c48e9e96ce3c4b6a77e0ecd7319`（2 文件：`docs/ecommerce-integration/ec-113-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
- docs(ledger) `d710e37f28fd514b8e47f5a1e762496e24ea16b2`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
- docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
- `handoff-ecclaw-ecommerce-e113-2026-12-30.md` 按家规**不入库**（gitignored）。

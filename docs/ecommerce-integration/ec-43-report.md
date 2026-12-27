# E43 执行报告 · 时钟噪声登记白名单（同几何 diff 里剥离已知时间噪声 + 只提示不改 `ok`）

- 日期：2026-12-26
- 承接：`handoff-ecclaw-ecommerce-e42-2026-12-26.md` §七 第 1 条「时钟噪声口径裁决」——用户在问卷中选定 **(a) 登记白名单（工具侧、零产品改动）**
- 红线：零产品代码改动（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · 零新增 GUI 套件（122 恒等）· 零字面量 PS 捕获 · 运行期产物只写 `C:\Temp\ecclaw-verify\` · GUI 走私有虚拟桌面（铁律 15）· 未获逐文件点名不 commit / push · `handoff-*.md` 不入库 · 接力 prompt 会话内直出不落盘。

---

## 一、目标

E42 实测里同几何 diff 只剩两项已知噪声：`page-wb-menu.png`（工作台页时钟随真实时间变化、每轮必 diff）与
`page-automation-delete-confirm.png`（推断 E41 夹具补项所致）。E42 交接卡 §七 第 1 条给出三个候选：
(a) 登记白名单 / (b) 测试环境冻结时钟（产品侧 hook）/ (c) 给 `wb-menu` 增加内容判据（需产品侧 testid 或文本判据）。
用户选定 **(a) 时钟噪声登记白名单**（工具侧、零产品改动）。

本轮（E43）按该裁决做：

1. `KNOWN_NOISE` 登记表先把「已知时间噪声」的**文件名 → 原因**写下来（目前只有 `page-wb-menu.png` 一项）；
2. 六条逐张 sha256 对照里，**同几何 diff** 再分两桶：`diffKnownNoise`（命中白名单）/ `diffContent`（其余同几何 diff）；
   **几何变化仍优先归 `diffGeometryChanged`**（白名单不遮蔽几何漂移）；
3. 报告 Markdown 六条对照行尾与汇总块给「⏱ **已知时间噪声** N 张」提示，JSON 加 `knownNoiseHit` / `knownNoiseHits`；
   stdout 摘要同步；`usage()` 补口径；
4. **只提示、不写 `problems`、不改 `ok`、不改默认参考目录**；
5. 离线自检新增第 13 组；端到端实跑复验；文档 / 基线 / README / task 同步。

---

## 二、改了什么（盘上回读）

| 文件 | 动作 | 盘上回读 | 要点 |
|---|---|---|---|
| `tools/e36-visual-audit.cjs` | 改 | **54,595 B** / sha256 `0c1d2b65…`（全量 `0c1d2b65ea3fcd8d4294559f779b9677134285e19f8187235617010d09281f22`） | 新增 `KNOWN_NOISE`（`page-wb-menu.png` → 原因）与 `knownNoiseReason(name)`；新增 `KNOWN_NOISE_HINT` 与 `collectKnownNoiseHits(report)`（按 `COMPARE_FIELDS` 遍历，只返回有 `diffKnownNoise` 的对照）；`compareDirs` 返回对象新增 `diffKnownNoise` / `diffContent`，同几何分桶后再按白名单分流；`renderMarkdown` 新增 `noiseWarn(c)` / `pushNoise(c)` 接到六条对照行尾与明细行、几何汇总块后新增「⏱ **已知时间噪声白名单命中**」汇总块（含「其余同几何 diff N 张」）、诚实口径节新增 E43 一行；`runVisualAudit` 顶层新增 `knownNoiseHit` / `knownNoiseHits`；stdout 摘要六个 compare 各带 `knownNoise` 计数、顶层带 `knownNoiseHit` / `knownNoiseHits`；`usage()` 补口径两行；`module.exports` 新增 `KNOWN_NOISE` / `KNOWN_NOISE_HINT` / `collectKnownNoiseHits` / `knownNoiseReason` |
| `tools/e36-visual-audit-selftest.cjs` | 改 | **43,629 B** / `e8fc48c2…` | 新增第 13 组「E43 时钟噪声登记白名单」**+29 条**（临时目录 `TMP/e43-selftest-noise`；覆盖白名单内容、`knownNoiseReason` 命中 / 未命中、`compareDirs` 同几何再分 `diffKnownNoise` / `diffContent`、几何变化不被白名单遮蔽、`collectKnownNoiseHits` 过滤 / 计数 / 原因 / hint / 空清单、Markdown 行尾提示 + 汇总块 + 无命中无块 + 诚实口径、源码层导出 / 写入 / stdout / usage / 未写进 `problems`；末尾 `fs.rmSync` 清理） |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改 | **24,819 B** / `204e68a2…` | 标题 / 阶段 / 上游补 E43；§一新增 E43 段；§5.3 补 `diffKnownNoise` / `diffContent` / `knownNoiseHit` / `knownNoiseHits` 字段与白名单口径 + 本轮实测；§六 期望 PASS 208 → **237**；§七补「时钟噪声白名单是提示不是结论」并更新「默认参考仍 E39」条 |
| `docs/ecommerce-integration/ec-43-report.md` | **新增** | 本文件（§一–§七） | |
| `docs/relay/c46-gate-baseline.md` | 改（新增 §六十五） | **312,605 B** / `ea6ca31f…`；既有基线数值一个未改 | 登记 e36 selftest 208 → 237（+29，E43 新第 13 组）· e35 102 → 102（0）· 端到端实测 |
| `README.md` | 改（§5.256 + L269 索引行） | **1,249,619 B** / `6c15991a…`；截至 §5.256 | |
| `task.md` | 改（第二百六十四阶段） | **1,560,188 B** / `0d4786a8…` | 本阶段 |

---

## 三、时钟噪声白名单实测（端到端）

本轮端到端窗口 `2026-12-26T01:36:56.967Z → 2026-12-26T01:42:34.990Z`（约 **5 分 38 秒**），**`ok: true` / `problems: []` / `error: ""`**：

- 门禁 out **99/0**（2,162 ms）· GUI **219/0**（15,482 ms）· ecom **1574/0/3**（16,445 ms），`baselineMatch` 全 `true`；
- 页面态：干净 14 / 有数据 14；交互态：干净 **15 条记录**（7 豁免 + 1 尽力而为 ⇒ 落图 **8 张**）· 有数据 **15 条记录** ⇒ **15 张**；
- 合计 **51 张 PNG**，全部 **2522×1357**（`geometries = 2522×1357 ×51`）；报告 JSON **73,052 B** / `.md` **11,402 B**。

### 3.1 六条对照结果（报告 JSON 盘上回读）

| 字段 | same | diff | onlyA | onlyB | mismatch / downgraded | 几何 A（本轮） | 几何 B（对照） | diff 分类 |
|---|---|---|---|---|---|---|---|---|
| `compareCleanVsData` | 0 | 14 | 0 | 0 | false / false | 2522×1357 ×14 | 2522×1357 ×14 | 同几何 14（白名单 0 / 内容 14） |
| `compareDataVsRef`（`e35-shots`） | 0 | 14 | 0 | 0 | **true / true** | 2522×1357 ×14 | 2520×1577 ×14 | 几何变化 14 / 同几何 0 |
| `compareCleanVsRef`（`e33-shots`） | 0 | 11 | 3 | 0 | **true / true** | 2522×1357 ×14 | 2520×1577 ×11 | 几何变化 11 / 同几何 0 |
| `compareInteractionCleanVsData` | 1 | 7 | 0 | 7 | false / false | 2522×1357 ×8 | 2522×1357 ×15 | 同几何 7（白名单 1 / 内容 6） |
| `compareInteractionDataVsRef`（E39） | 0 | 13 | 2 | 0 | **true / true** | 2522×1357 ×15 | 2522×1518 ×13 | 几何变化 13 / 同几何 0 |
| `compareInteractionCleanVsRef`（E39） | 0 | 8 | 0 | 0 | **true / true** | 2522×1357 ×8 | 2522×1518 ×8 | 几何变化 8 / 同几何 0 |

顶层 `knownNoiseHit: true` / `knownNoiseHits` 恰 **1 条**（E43 新字段）：

- `compareInteractionCleanVsData`（标签「交互态 · 干净态 vs 有数据态」）：`diffKnownNoise` = [`page-wb-menu.png`]（1 张，原因「工作台页时钟随真实时间变化，属时间驱动显示差异（每轮必变）」；干净 177,625 B / 有数据 179,513 B）·
  `diffContent` **6 张**（`page-automation-editor-invalid.png` / `page-automation-editor.png` / `page-chat-side.png` / `page-help-search.png` / `page-packages-probe.png` / `page-settings-search.png`）· 带 `hint`。

顶层 `geometryMismatch: true` / `geometryMismatches` 恰 **4 条**：`compareDataVsRef` · `compareCleanVsRef` · `compareInteractionDataVsRef` · `compareInteractionCleanVsRef`；
这四条 `diffKnownNoise` 均为 0（diff 全归 `diffGeometryChanged` ⇒ **白名单不遮蔽几何漂移**）。`compareCleanVsData` 虽同几何但页面态无白名单文件 ⇒ `diffKnownNoise: []`、14 张全归 `diffContent`。

### 3.2 Markdown 实际渲染（回读）

- 对照行尾（`L66`）：
  `- **交互态 · 干净态 vs 有数据态**：… ⇒ same 1 · diff 7 · 仅本方有 0 · 仅对方有 7 · ⏱ **已知时间噪声** 1 张（白名单：page-wb-menu.png，不作内容回归）`
- 明细行（`L68`）：`  - ⏱ 已知时间噪声（白名单，不作内容回归）：page-wb-menu.png`
- 汇总块（`L79–L80`）：
  `- ⏱ **已知时间噪声白名单命中**（E43：白名单文件只在「同几何 diff」里剥离，属时间驱动显示 ⇒ **不应当作内容回归**；其余同几何 diff 仍需人判）：`
  `  - 交互态 · 干净态 vs 有数据态：已知噪声 1 张（page-wb-menu.png） · 其余同几何 diff 6 张（…）`
- 诚实口径（`L115`）：`- 已知时间噪声白名单（E43）：\`page-wb-menu.png\` 属时间驱动显示（如工作台时钟），只在同几何 diff 里剥离提示，**不写 problems、不改 ok**；几何变化仍优先归 E42 几何降级提示。`

### 3.3 窗口几何又出新值（如实记）

E40 **2522×1518** → E41 **2520×1577** → E42 **2522×1518** → **E43 2522×1357**（高度首次到 1357）⇒ 本轮与 E39 交互参考（2522×1518）几何不同、与页面参考（2520×1577）也不同 ⇒ 四条对照命中几何降级提示。
交互态两条因几何变化降级、其 diff 全归 `diffGeometryChanged`，因此 `page-wb-menu.png` 只在**同几何**的「交互态 · 干净态 vs 有数据态」里被白名单剥离；下一棒的文档里别把任何一轮的几何当固定值，一律回读报告 JSON。

---

## 四、实测（台账数字一律盘上回读）

### 4.1 离线自检

| 套件 | 本轮（E43） | 上轮（E42） | 增量 | 说明 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **PASS=102 FAIL=0** | 102 / 0 | 0 | 本轮未改 E35 夹具 / 自检 |
| `node tools/e36-visual-audit-selftest.cjs` | **PASS=237 FAIL=0** | 208 / 0 | **+29** | 新增第 13 组「E43 时钟噪声登记白名单」 |

第 13 组 +29 条明细：白名单内容、`knownNoiseReason` 命中 / 未命中、`compareDirs` 同几何再分 `diffKnownNoise` / `diffContent`、几何变化不被白名单遮蔽、`collectKnownNoiseHits` 过滤 / 计数 / 原因 / hint / 空清单、Markdown 行尾提示 + 汇总块 + 无命中无块 + 诚实口径、源码层导出 / 写入 / stdout / usage / 未写进 `problems`；临时目录 `TMP/e43-selftest-noise` 末尾清理。

### 4.2 收口门禁（三项恒等 ⇒ 零断言变更）

| 门禁 | 本轮 | 基线 | 判定 | 耗时 |
|---|---|---|---|---|
| `out-consistency-check --selftest` | **99 / 0** | 99 / 0 | `baselineMatch: true` | 2,162 ms |
| `run-gui-suites-selftest` | **219 / 0** | 219 / 0 | `baselineMatch: true` | 15,482 ms |
| `ecommerce-selftest` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | `baselineMatch: true` | 16,445 ms |

### 4.3 端到端

`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e43-audit`：

- 报告 JSON `e36-visual-audit.json` **73,052 B**；人读 `.md` **11,402 B**；
- `ok: true` / `problems: []` / `error: ""`；
- 页面态 28/28（干净 14 + 有数据 14）；交互态干净 15 条记录（落图 8）、有数据 15 条记录（落图 15）；合计 **51 张**，`geometries = 2522×1357 ×51`；
- 数据夹具 `fixture: 15`。

### 4.4 恒等项

- 宿主 MCP 工具数 **27**（`resources/mcp/host-server.mjs` 一字未动）；
- L1 全量套件数 **122**（零套件改动，本轮未跑 L1）；
- 零产品代码改动（E43 只改 2 个 `tools/*.cjs` + 文档；工作区另含 E41 遗留 10 个未提交文件）；
- 零新增 npm 依赖。

---

## 五、诚实清单

① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41 未提交的 10 个文件 + E43 改动 / 新增；HEAD `c6440b2`，`origin/main` **ahead 87 / behind 0**；
② 白名单只按**文件名**匹配（目前仅 `page-wb-menu.png`）、不做像素级判定 ⇒ 该页若出现非时钟类内容回归（布局塌陷 / 控件截断 / 乱码），机械对照仍会把它归进 `diffKnownNoise`，仍需逐张肉眼过目；
③ 白名单不覆盖几何变化（几何变了仍归 `diffGeometryChanged`）；四条几何变化的对照里 `diffKnownNoise` 均为 0，`page-wb-menu.png` 的时钟噪声只在同几何对照里被剥离；
④ 窗口几何又漂到 **2522×1357**（E40 2522×1518 → E41 2520×1577 → E42 2522×1518 → E43 2522×1357），**根因未验证**；
⑤ **未改默认交互参考目录**（仍 E39 产物 13 态 / 2522×1518）；
⑥ 机器判据 ≠ 肉眼观感（本轮无新图过目，差异图未逐张打开）；
⑦ 未跑 L1 全量（零源码 / 零套件改动 ⇒ 未达触发条件）；未跑真站套件（`phase3s` / `phase3q`，铁律 3）；未出包（复用既有安装件）；
⑧ 运行期产物全部落 `C:\Temp\ecclaw-verify\`（铁律 5 ⇒ 不入库）；
⑨ 未读别的项目交接卡，全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## 六、证据路径

### 6.1 仓内（工作区现状 · 未提交）

| 文件 | 动作 | 盘上回读 |
|---|---|---|
| `tools/e36-visual-audit.cjs` | 改 | 54,595 B / `0c1d2b65…` |
| `tools/e36-visual-audit-selftest.cjs` | 改 | 43,629 B / `e8fc48c2…` |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改 | 24,819 B / `204e68a2…` |
| `docs/ecommerce-integration/ec-43-report.md` | **新增** | 本文件 |
| `docs/relay/c46-gate-baseline.md` | 改（新增 §六十五） | 312,605 B / `ea6ca31f…`；既有数值未改 |
| `README.md` | 改（§5.256 + L269） | 1,249,619 B / `6c15991a…` |
| `task.md` | 改（第二百六十四阶段） | 1,560,188 B / `0d4786a8…` |

### 6.2 仓外（`C:\Temp\ecclaw-verify\`，铁律 5 ⇒ 不入库）

```
e43-audit\e36-visual-audit.json                 ← 73,052 B（含六份对照 + geometryMismatch/geometryMismatches + knownNoiseHit/knownNoiseHits）
e43-audit\e36-visual-audit.md                   ← 11,402 B（含行尾 ⏱ 提示 + 汇总块 + 诚实口径）
e43-audit\e36-audit-clean-shots\page-*.png      ← 14 张（2522×1357）
e43-audit\e36-audit-data-shots\page-*.png       ← 14 张（2522×1357）
e43-audit\e37-audit-interaction-clean-shots\    ← 8 张（15 条记录 = 7 必过 + 7 豁免 + 1 尽力而为）
e43-audit\e37-audit-interaction-data-shots\     ← 15 张（含 page-auto-history-clear-confirm.png 285,994 B / page-auto-issue-delete-confirm.png 266,855 B）
e39-audit\e37-audit-interaction-{clean,data}-shots\  ← 默认交互参考（E39 产物，2522×1518）
e35-shots\                                      ← 默认页面数据参考（2520×1577）
e33-shots\                                      ← 默认页面干净参考（2520×1577）
```

### 6.3 复现命令

```powershell
Set-Location F:\soft\00selfmade\ecclaw
node tools/e35-data-selftest.cjs
node tools/e36-visual-audit-selftest.cjs
node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e43-audit
```

---

## 七、下一棒候选

1. **默认交互参考换基线**（口径裁决，仍挂）：默认仍 E39 13 态 / 2522×1518；是否改指某轮产物（E41 15 态 / 2520×1577、E42 15 态 / 2522×1518 或 E43 15 态 / 2522×1357）需人拍板 —— 窗口几何已连续出现四个不同值（1518 / 1577 / 1518 / 1357），换默认只是一次性坐标。
2. **窗口几何跨轮漂移根因取证**：同 exe 版本下高度在 1357 / 1518 / 1577 之间变（工具侧零产品改动前提下的取证 / 记录，若要改窗口尺寸则属产品改动需裁决）。
3. **加载态取证**：需要产品侧加可测试 hook 或人为节流（属产品代码改动，需裁决）。
4. **宿主事件「增量事件流」磁盘回填**：属产品行为变更，需裁决。
5. **权限类实测**：需用户授权准备环境后再做。
6. **既有排版缺陷**：平台包页右栏栅格崩坏、host 家族「回放 / 汇总」竖排、画布缩放条压节点 —— 属产品代码改动，需产品侧裁决。
7. **`page-automation-delete-confirm.png` 同几何字节差确认**：本轮它与 E39 参考因几何不同已降级提示，未逐像素比对（推断 E41 夹具补项所致）；低优先。
8. **E41 / E42 / E43 未提交文件入库**：需逐文件点名授权（commit / push 一律先获授权）。

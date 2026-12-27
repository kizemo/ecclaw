# E57 报告：F4 状态条矩形噪声治理（可选判定口径 `--status-bar-mask`）

> 会话：E57 顺延批次 · 2026-12-27 · 仓库 `F:\soft\00selfmade\ecclaw` · HEAD `c6440b2` · 未 commit / 未 push
> 上游：`docs/ecommerce-integration/ec-56-report.md` · `handoff-ecclaw-ecommerce-e56-2026-12-26.md` §二 裁决 与 §七 候选 1 · `docs/ecommerce-integration/ec-50-report.md` §六 F4 与 §七 · `docs/relay/c46-gate-baseline.md` §七十八
> 性质：**工具 + 自测改动**（无产品代码改动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 运行期产物只写 `C:\Temp\ecclaw-verify\e57\` 与 `C:\Temp\ecclaw-verify\e57-audit\`

## 一、背景与目标

E50 §六 / §七 把「底部状态条差异」列为 F4 遗留项：干净⇄有数据对照里若某页**唯一**差异是底部状态条（模型 / 文件库等计数随夹具数据变化，bbox 固定 `y1330–1349 × x259–526`，**2,431 px**），按 E56 口径只能整页登记进 `KNOWN_NOISE`（按文件名匹配），而白名单是「一刀切整页」——页内任何真实内容回归也会被归 `diffKnownNoise`。

E57 目标（E56 交接卡 §七 候选 1，推荐方案）：把 F4 状态条矩形做成**可选判定口径**——

- 仅在**同几何 diff** 页上用**纯 JS PNG 解码**（零新增依赖）按矩形掩膜统计剩余差异；
- 像素差异**全部落在矩形内**（`outsidePixels === 0`）⇒ 记入新分桶 `diffStatusBarNoise`（从 `diffContent` 移出），报告只提示；
- **不写 `problems`、不改 `ok`、不改默认参考目录**；
- 默认关闭（不带 `--status-bar-mask` 时行为与 E56 逐字一致）。

## 二、口径设计（关键取舍）

| 取舍 | 决定 | 理由 |
|---|---|---|
| 优先顺序 | 几何变化 → `diffGeometryChanged`；同几何 → **白名单优先**（`diffKnownNoise`）；否则 → 若开掩膜则解码判定 | 保证开 / 关 `--status-bar-mask` 都不改动 E56 既有分桶（干净 4 / 10、交互 7 / 0）与 `ok` / `problems` / 默认参考目录；零回归 |
| 矩形坐标 | `STATUS_BAR_RECT = { x0: 259, x1: 526, y0: 1330, y1: 1349 }`（**闭区间**，四角算内） | 与 E50 / E51 / E56 逐像素归因的 bbox 一致（2,431 px） |
| 解码范围 | 8-bit RGB（ct=2）/ RGBA（ct=6）、非隔行、反滤波 0–4；alpha 不比较 | 审计截图全部为该形态；够用且实现最小 |
| 解码失败 | **不抛异常**：记 `statusBarMask.skipped`（`{file, reason}`），该页仍留 `diffContent` | 假 PNG 头 / 截断文件不得让审计崩；不得把未判定页静默算成噪声 |
| `withinRect` 判据 | `diffPixels > 0 && outsidePixels === 0` | 零差异页早在同名分桶；仅「有差且全在矩形内」才算状态条噪声 |
| 输出面 | 报告 JSON `statusBarMaskEnabled / statusBarMaskHit / statusBarMaskHits`、六条对照各加 `diffStatusBarNoise` 与 `statusBarMask{enabled,rect,scanned,details,skipped}`；Markdown 命中行尾 + 明细行 + 汇总块 + §八诚实口径一行；stdout 摘要同步 | 只提示不改判：`problems` 生成路径与 `ok` 判定零改动 |

## 三、改动明细

### 3.1 `tools/e36-visual-audit.cjs`（92,610 B / `91099666944B4AD2`）

- 头注释新增 E57 段（`--status-bar-mask` 口径说明）。
- `require` 新增 `node:zlib`（内置模块，零新增依赖）。
- 新增常量：`STATUS_BAR_RECT`、`STATUS_BAR_MASK_HINT`。
- 新增「E57 状态条矩形掩膜（纯 JS PNG 解码）」区：`PNG_SIG`、`paethPredictor`、`decodePng`、`diffWithinRect`、`classifyStatusBarMask`。
- `compareDirs(dirA, dirB, opts)`：新增 `diffStatusBarNoise: []` 与 `statusBarMask: { enabled, rect, scanned, details: [{file,width,height,diffPixels,insidePixels,outsidePixels,withinRect}], skipped: [{file,reason}] }`；分桶顺序 几何变化 → 白名单 → 掩膜 → `diffContent`；`scanned` 只计进入掩膜判定的页。
- `compareInteractionDirs`：透传 `{ statusBarMask, rect }`。
- 新增 `collectStatusBarNoiseHits(report)`：返回 `{key,label,a,b,diffStatusBarNoise,diffStatusBarNoiseCount,rect,details,hint}`。
- `renderMarkdown`：对照行尾标识、明细行、汇总块（`状态条矩形噪声命中**（E57 可选口径` + `file N px（全在矩形内）`）、§八诚实口径新增 E57 一行。
- `runVisualAudit`：报告顶层新增 `statusBarMaskEnabled: false`、`statusBarMaskHit: false`、`statusBarMaskHits: []`；六条对照传 `{ statusBarMask: Boolean(o.statusBarMask) }`；结尾按 `collectStatusBarNoiseHits` 汇总。
- `main()`：新增 `--status-bar-mask` 开关；stdout 摘要各对照加 `statusBarNoise`、顶层加三字段。
- `usage()`：用法行 + 参数说明 + 「口径（E57 状态条矩形可选判定 `--status-bar-mask`）」5 行。
- `module.exports` 追加：`STATUS_BAR_RECT, STATUS_BAR_MASK_HINT, classifyStatusBarMask, collectStatusBarNoiseHits, decodePng, diffWithinRect`。
- **未改**：`KNOWN_NOISE` 11 键、任何判据 / 阈值 / 参考目录 / `problems` 生成 / `ok` 判定 / 既有 Markdown 文案模板。

### 3.2 `tools/e36-visual-audit-selftest.cjs`（111,680 B / `76AAF3F576F37064`）

- 末尾新增第 21 组（`e57`）**+45 条断言**（423 → **468**）：纯 JS PNG 编码器夹具（CRC32 + deflate + 滤波 0–4）+ `fakePng`；断言覆盖常量 / 解码 round-trip（RGB + RGBA + 坏输入）/ `classifyStatusBarMask` 五类 / `diffWithinRect` / `compareDirs` 开掩膜 12 项 + 关掩膜 3 项 / interaction 透传 3 项 / `collectStatusBarNoiseHits` + Markdown 5 项 / 源约束 7 项。

## 四、自测（已跑）

| 命令 | 结果 |
|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **PASS=468 FAIL=0**（E56 态 423 → +45） |
| `node tools/e35-data-selftest.cjs` | **PASS=102 FAIL=0**（`E35_LOCKED` 未动） |

## 五、离线复核（真实截图，已核验）

脚本 `C:\Temp\ecclaw-verify\e57\verify.cjs`（8,913 B）→ `verify-result.json`（44,852 B），断言 **99 / FAIL 0**。

### 5.1 既有分桶零回归（E55 / E56 旧产物重算）

- E56 产物开 / 关掩膜逐项一致：`compareCleanVsData` known 4 / content 10 / bar 0 / scanned 10（关 0）；`compareInteractionCleanVsData` known 7 / content 0 / bar 0 / scanned 0；其余四条几何变化对照 `scanned 0`。
- E55 旧产物：交互 clean⇄data 旧 JSON 为 known 6 / content 1，现行 11 项白名单重算为 known 7 / content 0（`page-packages-probe.png` 为 E56 追加），属既有白名单演进，非本轮回归；几何 / 同名分桶一致。

### 5.2 纯矩形掩膜独立分类（绕过白名单，直接 `classifyStatusBarMask`）

E56 产物同几何 diff 共 **21 张**，其中 **5 张**「差异全部落在矩形内」（全部恰为 2,431 px）：

| 对照 | 页 | diffPixels | inside | outside | withinRect |
|---|---|---|---|---|---|
| 干净⇄有数据 | `page-chat.png` | 2,431 | 2,431 | 0 | ✅ |
| 干净⇄有数据 | `page-help.png` | 2,431 | 2,431 | 0 | ✅ |
| 交互干净⇄有数据 | `page-chat-side.png` | 2,431 | 2,431 | 0 | ✅ |
| 交互干净⇄有数据 | `page-help-search.png` | 2,431 | 2,431 | 0 | ✅ |
| 交互干净⇄有数据 | `page-settings-search.png` | 2,431 | 2,431 | 0 | ✅ |

非 within 的 16 张（含 `page-desktop` 2,726 = 矩形内 2,431 + 时钟 295、`page-packages` 18,101 = 矩形内 2,431 + 端口 15,670、`page-wb-menu` 2,919 = 矩形内 2,431 + 时钟 488、`page-automation-editor` 3,096 全在矩形外、`page-packages-probe` 274,354 = 矩形内 2,431 + 夹具数据差 271,923 等）⇒ 无一张误判。

> **诊断价值**：矩形掩膜在真实截图上准确命中 5 张纯状态条页、零误判——口径本身有效。

### 5.3 真实数据开掩膜（白名单优先）的结果

- E56 `compareCleanVsData`：known 4 / content 10 / **diffStatusBarNoise 0** / scanned 10 / skipped []；`compareInteractionCleanVsData`：known 7 / content 0 / bar 0 / scanned 0。
- **原因**：5 张纯状态条页已全部在 11 键白名单里 ⇒ 白名单优先命中 `diffKnownNoise`，掩膜不参与 ⇒ 真实数据下当前命中 0、既有分桶零变化。
- **价值仍在**：未来新增的「非白名单、同几何、差异全在状态条矩形内」页会直接归 `diffStatusBarNoise` 并提示，无需再往 `KNOWN_NOISE` 添键（避免白名单一刀切整页）；且该口径不改变任何判据。

## 六、端到端实跑（已核验）

命令：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --status-bar-mask --out C:\Temp\ecclaw-verify\e57-audit`（日志 `C:\Temp\ecclaw-verify\e57-run.log`，退出码 **0**）。

- 起止：`2026-12-26T16:18:46.003Z → 2026-12-26T16:24:33.252Z`（约 **5 分 47 秒**）；产物 `e36-visual-audit.json`（129,489 B / `44170112A3983809`）· `.md`（16,125 B / `47F5F0AE34B5327E`）· 51 张 PNG 全 `2522×1357`。
- 顶层：`ok: true` / `problems: []`（0）· `knownNoiseHit: true` / `knownNoiseHits: 2` · `statusBarMaskEnabled: true` / `statusBarMaskHit: false` / `statusBarMaskHits: []`。
- 六条对照（与 E56 基线逐项一致）：

| 对照 | 同几何 | 几何变化 | known | content | bar | scanned | skipped |
|---|---|---|---|---|---|---|---|
| 干净⇄有数据 | 14 | 0 | 4 | 10 | 0 | 10 | 0 |
| 交互干净⇄有数据 | 7（same 1） | 0 | 7 | 0 | 0 | 0 | 0 |
| 有数据⇄参考 | 0 | 14（几何不一致） | 0 | 0 | 0 | 0 | 0 |
| 干净⇄参考 | 0 | 11（几何不一致） | 0 | 0 | 0 | 0 | 0 |
| 交互有数据⇄参考 | 0 | 13（几何不一致） | 0 | 0 | 0 | 0 | 0 |
| 交互干净⇄参考 | 0 | 8（几何不一致） | 0 | 0 | 0 | 0 | 0 |

- 内嵌门禁：out **99 / 0 / 0** · gui **219 / 0 / 0** · ecom **1574 / 0 / 3**（`baselineMatch: true` ×3）。
- Markdown：§五对照行保留「⏱ **已知噪声（时间 / 夹具状态）** 4 张 / 7 张」；§八诚实口径出现 E57 行（`状态条矩形掩膜（E57 可选口径 \`--status-bar-mask\`，默认关闭）`）；因 `statusBarMaskHit: false`，**「状态条矩形噪声命中」汇总块与行尾提示本次未出现**（如实：掩膜开了、扫了 10 张、命中 0）。
- 几何：`2522×1357 ×51`；`geometryMismatch: true`（参考目录对照全为外部环境几何差：视口 CSS 1441×775 × DPR 1.75 ⇒ PNG 2522×1357；屏幕 1463×823 / 工作区 1463×775 CSS，窗口被工作区夹住（高））。

## 七、边界与诚实清单

1. **本轮未 commit / 未 push**（未获逐文件点名授权）；工作区仍含 E41–E55 未提交改动；HEAD `c6440b2`。
2. 状态条掩膜**默认关闭**；开启后也只对「非白名单、同几何 diff」页生效 ⇒ 当前数据下 `statusBarMaskHit=false`、`statusBarMaskHits=[]`（如实记录，不夸大为「已消除噪声」）。
3. 白名单优先是**有意**设计（零回归），代价是已登记页不会走掩膜；若要改白名单页走掩膜，属另一次裁决，本轮不动。
4. 解码仅支持 8-bit RGB/RGBA 非隔行 PNG；其它形态记 `skipped` 并留 `diffContent`，不静默吞掉。
5. 矩形坐标为闭区间（四角算内）；若未来屏幕 / DPR 改变导致状态条位移，需重新核定矩形（几何 2522×1357 取决于外部屏幕 1463×823 · DPR 1.75）。
6. 未跑 L1 全量 / 未跑真站套件 / 未出包（零源码改动 ⇒ 未达 L1 触发条件）。
7. 运行期产物全部落 `C:\Temp\ecclaw-verify\e57\` 与 `e57-audit\`（铁律 5），不入库。
8. 干净对照 10 张 `diffContent`（E50 / E53 已归因）不变；F4 只做「可选判定口径」，不改默认参考目录。

## 八、证据路径

- 离线复核：`C:\Temp\ecclaw-verify\e57\verify.cjs` → `verify-result.json`
- 端到端产物：`C:\Temp\ecclaw-verify\e57-audit\`（`e36-visual-audit.json` / `e36-visual-audit.md` · 51 张 PNG）；日志 `C:\Temp\ecclaw-verify\e57-run.log`
- 工具改动：`tools/e36-visual-audit.cjs` · `tools/e36-visual-audit-selftest.cjs` · 用法文档 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §十八
- 登记：`README.md`（§5.270 + L269 索引行）· `task.md`（第二百七十八阶段）· `docs/relay/c46-gate-baseline.md`（§七十九）· `handoff-ecclaw-ecommerce-e57-2026-12-27.md`（仓库根，gitignored 不入库）

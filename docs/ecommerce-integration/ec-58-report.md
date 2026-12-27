# E58 报告：F4 后续 · 白名单瘦身 + 状态条矩形掩膜默认接管

> 会话：E58 顺延批次 · 2026-12-27 · 仓库 `F:\soft\00selfmade\ecclaw` · HEAD `c6440b2` · 未 commit / 未 push
> 上游：`docs/ecommerce-integration/ec-57-report.md` · `handoff-ecclaw-ecommerce-e57-2026-12-27.md` §六 候选 2 · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §十八 · `docs/relay/c46-gate-baseline.md` §七十九
> 性质：**工具 + 自测改动**（无产品代码改动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 运行期产物只写 `C:\Temp\ecclaw-verify\e58\` 与 `C:\Temp\ecclaw-verify\e58-audit\`

## 一、背景与目标

E57 引入可选口径 `--status-bar-mask`（默认关闭）后，5 张纯状态条页（`page-chat.png` · `page-help.png` · `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）仍登记在 `KNOWN_NOISE` 里；因分桶顺序「白名单优先」，掩膜在真实数据下命中 0，白名单「按文件名一刀切整页」的代价对它们依旧存在。E57 报告 §七.3 与交接卡 §六 候选 2 明确：白名单瘦身（把 5 张移出、让掩膜接管）属另一次裁决。

E58 目标（本批唯一可执行候选）：

- `KNOWN_NOISE` 删除 5 张纯状态条页（键 **11 → 6**），保留仍含非状态条差异的 6 页；
- 状态条矩形掩膜**默认开启**（CLI 与库层均默认开），新增 `--no-status-bar-mask` 关闭，`--status-bar-mask` 保留为兼容写法；
- 分桶顺序不变（几何变化 → 白名单 → 掩膜 → `diffContent`，白名单仍优先）；
- **只提示、不写 `problems`、不改 `ok`、不改默认参考目录**。

## 二、口径设计（关键取舍）

| 取舍 | 决定 | 理由 |
|---|---|---|
| 白名单瘦身 | `KNOWN_NOISE` 删除 5 张纯状态条页（`page-chat.png` · `page-help.png` · `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`），键 11 → **6** | 5 页同几何 diff 差异 100% 落在状态条矩形内（E57 离线已逐张证实各恰 2,431 px、outside 0），不再需要整页白名单兜底 |
| 保留 6 键 | `page-wb-menu.png` · `page-packages.png` · `page-desktop.png` · `page-automation-editor.png` · `page-automation-editor-invalid.png` · `page-packages-probe.png` | 这 6 页仍含矩形外差异（时钟 / 动态端口 / 问候语 / 路径串 / 夹具数据差），白名单优先剥离；掩膜不接管它们 |
| 掩膜默认开 | CLI：`statusBarMask: args['no-status-bar-mask'] ? false : true`；库层：`const maskOn = o.statusBarMask === undefined ? true : Boolean(o.statusBarMask)` | 5 页移出白名单后必须由掩膜接管，否则同几何 diff 会全部落 `diffContent`；默认开使不带开关的实跑即得新口径 |
| 兼容开关 | `--status-bar-mask` 保留为兼容写法（可省略）；新增 `--no-status-bar-mask` 关闭 | 旧脚本/文档传 `--status-bar-mask` 不报错；需要对照 E56 前行为时用 `--no-status-bar-mask`（5 页落回 `diffContent`） |
| 分桶顺序 | 几何变化 → 白名单 → 掩膜 → `diffContent`（不变） | 白名单仍优先；对移出的 5 页而言，矩形外任一像素差异都会落 `diffContent`，比整页白名单**更严格** |
| 清理未用常量 | 删除 `STATUS_BAR_NOISE_REASON` | 5 键移出后不再有任何引用，留着属死代码 |
| 诚实口径 | 白名单行前缀保留 `（E43 / E47 / E48 / E51 / E55 / E56）` + 动态 6 键 + 行尾追加「E58 已将 5 张纯状态条页（…）移出白名单、改由状态条矩形掩膜接管」；掩膜行改「状态条矩形掩膜（E57 引入，E58 起默认开启，可用 `--no-status-bar-mask` 关闭）」 | 前缀不追加 E58（E58 的故事写在行尾与掩膜行），减少既有历史断言改动面 |
| Markdown 文案 | 行尾 `▭ **状态条矩形噪声（E57 口径，E58 起默认开启）** N 张…`、明细行 `（…E58 起默认开启，差异全落在…`、汇总块 `▭ **状态条矩形噪声命中**（E57 口径，E58 起默认开启，`--no-status-bar-mask` 可关闭：…）` | 明确「默认开启」与关闭开关 |
| 解码与失败 | 不变：8-bit RGB/RGBA 非隔行、反滤波 0–4；失败记 `statusBarMask.skipped` 并留 `diffContent` | E57 口径原样保留，不静默吞异常 |

## 三、改动明细

### 3.1 `tools/e36-visual-audit.cjs`（93,992 B / `6C02DF3D1DA31AF4`）

- 头注释 `KNOWN_NOISE` 说明重写为 E58 口径；删除 `STATUS_BAR_NOISE_REASON` 常量与 5 个纯状态条页键（键 11 → **6**）。
- `STATUS_BAR_RECT` 注释改「E58 起默认开启…`--no-status-bar-mask` 可关闭」；`STATUS_BAR_MASK_HINT` 改「（E57 口径，E58 起默认开启：…）」。
- Markdown 文案：行尾 `状态条矩形噪声（E57 口径，E58 起默认开启）** N 张…`、明细行 `状态条矩形噪声（E57 口径，E58 起默认开启，差异全落在…`、汇总块 `状态条矩形噪声命中**（E57 口径，E58 起默认开启，\`--no-status-bar-mask\` 可关闭：…`。
- §八诚实口径：白名单行改为动态 6 键 + 追加「E58 已将 5 张纯状态条页（…）移出白名单、改由状态条矩形掩膜接管」；掩膜行前缀改「状态条矩形掩膜（E57 引入，E58 起默认开启，可用 `--no-status-bar-mask` 关闭）」。
- `usage()`：参数行加 `[--no-status-bar-mask]`；`--status-bar-mask` 说明改「E57 兼容写法（E58 起默认开启，本开关可省略）」；新增 `--no-status-bar-mask` 说明；E43 口径说明改「E58 起 5 张纯状态条页已移交状态条矩形掩膜」；E57 口径段注明「E57 引入时为可选口径（默认关闭），E58 起默认开启（`--no-status-bar-mask` 可关闭）」；在 E44 口径前插入 5 行「口径（E58 白名单瘦身 + 状态条矩形掩膜默认开启）」段落。
- `main()`：`statusBarMask: args['no-status-bar-mask'] ? false : true`。
- `runVisualAudit`：新增 `const maskOn = o.statusBarMask === undefined ? true : Boolean(o.statusBarMask)`；`cmpOpts`、`compareInteractionDirs`、`report.statusBarMaskEnabled` 均改用 `maskOn`。

### 3.2 `tools/e36-visual-audit-selftest.cjs`（113,166 B / `8B2CDA4FB4E7FD9C`）

- 历史组（16 / 17 / 19 / 20 等）诚实口径 11 键串与键清单 / 计数同步为六项。
- 第 18 组（e51）**整体重写**：验证 5 页已移出 `KNOWN_NOISE`、`knownNoiseReason` 空串、六项键、3 张仍登记白名单进 `diffKnownNoise`、5 张已移交页默认关掩膜落回 `diffContent`、几何变化 / same 分桶、`collectKnownNoiseHits` 命中 3 / 内容 6、Markdown 文案与诚实口径 6 键串。
- 第 21 组（e57）适配：白名单夹具 `page-chat.png` → `page-wb-menu.png`；Markdown 文案断言更新；诚实口径断言改新前缀；`KNOWN_NOISE` 已瘦身为六项；CLI 断言改 `statusBarMask: args['no-status-bar-mask'] ? false : true`。
- 新增 **21.8 E58 真实 PNG 夹具**：5 张已移交页关掩膜落 `diffContent`、开掩膜进 `diffStatusBarNoise`；`page-wb-menu.png` 白名单优先；矩形外页留 `diffContent`；details 6 条矩形内 10 px / outside 0；usage / 库层默认 / 诚实口径断言。
- 断言总数 468 → **480**（净增 12）。

### 3.3 文档

- `docs/ecommerce-integration/ec-36-visual-audit-usage.md`：头部阶段列表追 E58（含日期列表 E57 / E58）；白名单计数与清单两处改六项；§十八头部加 E58 追补注；新增 **§十九 E58**。
- 本报告 `docs/ecommerce-integration/ec-58-report.md`（新增）。

## 四、自测（已跑）

| 命令 | 结果 |
|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **PASS=480 FAIL=0**（E57 态 468 → +12） |
| `node tools/e35-data-selftest.cjs` | **PASS=102 FAIL=0**（`E35_LOCKED` 未动） |

## 五、离线复核（真实截图，已核验）

脚本 `C:\Temp\ecclaw-verify\e58\verify.cjs`（8,105 B / `A9632BD1A89A7AED`）→ `verify-result.json`（29,232 B / `134A97073E29EDBE`），断言 **74 / FAIL 0**。

- **E58 实跑重算（开 / 关掩膜）**：`compareCleanVsData` 开 ⇒ known 2 / bar 2 / content 10 / scanned 12（关 ⇒ known 2 / content 12 / bar 0）；`compareInteractionCleanVsData` 开 ⇒ known 4 / bar 3 / content 0 / scanned 3（关 ⇒ known 4 / content 3 / bar 0）；其余四条几何变化对照 scanned 0。
- **E57 旧产物交叉（同截图对）**：干净 old known 4（`page-chat` / `page-desktop` / `page-help` / `page-packages`）→ 新 known 2（`page-desktop` / `page-packages`）+ new bar 2（`page-chat` / `page-help`），content 10 不变；交互 old known 7 → 新 known 4（`page-automation-editor-invalid` / `page-automation-editor` / `page-packages-probe` / `page-wb-menu`）+ new bar 3（`page-chat-side` / `page-help-search` / `page-settings-search`），content 0 不变。
- **报告自洽**：`diffKnownNoise` 全属现行 6 键；`diffStatusBarNoise` 全部 `withinRect`、`outsidePixels` 0、各 2,431 px；`diffContent` 带 `details` 者均非 within 或 skipped；离线重算（开 / 关）与报告一致；关掩膜时 5 页不在 known；`statusBarMaskHits` 与 `collectStatusBarNoiseHits` 一致；Markdown 诚实口径含默认开启句 / 六键串 / 5 页移交句 / 命中汇总块 E58 口径。

## 六、端到端实跑（已核验）

命令：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e58-audit`（**故意不带 `--status-bar-mask`**，实证 CLI 默认开掩膜；日志 `C:\Temp\ecclaw-verify\e58-run.log`，退出码 **0**）。

- 起止：`2026-12-26T23:42:53.128Z → 23:48:27.842Z`（约 **5 分 35 秒**）；产物 `e36-visual-audit.json`（131,273 B / `39F32D386D2AE386`）· `.md`（17,389 B / `0C1DC6B0DF92C43B`）· 51 张 PNG 全 `2522×1357`。
- 顶层：`ok: true` / `problems: []`（0）· `knownNoiseHit: true` / `knownNoiseHits: 2`（干净 2 张 + 交互 4 张）· `statusBarMaskEnabled: true` / **`statusBarMaskHit: true`** / `statusBarMaskHits: 2` 条（干净 2 张 + 交互 3 张，共 5 张，各 2,431 px 全在矩形内）。
- 六条对照：

| 对照 | 同几何 | 几何变化 | known | bar | content | scanned | skipped |
|---|---|---|---|---|---|---|---|
| 干净⇄有数据 | 14（same 0） | 0 | 2 | 2 | 10 | 12 | 0 |
| 交互干净⇄有数据 | 7（same 1 · 仅对方有 7） | 0 | 4 | 3 | 0 | 3 | 0 |
| 有数据⇄参考 | 0 | 14（几何不一致） | 0 | 0 | 0 | 0 | 0 |
| 干净⇄参考 | 0 | 11（几何不一致） | 0 | 0 | 0 | 0 | 0 |
| 交互有数据⇄参考 | 0 | 13（几何不一致） | 0 | 0 | 0 | 0 | 0 |
| 交互干净⇄参考 | 0 | 8（几何不一致） | 0 | 0 | 0 | 0 | 0 |

- `diffStatusBarNoise`：干净 `page-chat.png` · `page-help.png`；交互 `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`（各 `diffPixels` 2,431 / `insidePixels` 2,431 / `outsidePixels` 0 / `withinRect: true`）。
- `diffKnownNoise`：干净 `page-desktop.png` · `page-packages.png`；交互 `page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`。
- 内嵌门禁：out **99 / 0 / 0** · gui **219 / 0 / 0** · ecom **1574 / 0 / 3**（`baselineMatch: true` ×3）。
- Markdown：§五对照行尾出现 `▭ **状态条矩形噪声（E57 口径，E58 起默认开启）** 2 张` / `3 张`；汇总块出现 `▭ **状态条矩形噪声命中**（E57 口径，E58 起默认开启，\`--no-status-bar-mask\` 可关闭：…）`；§八诚实口径为 6 键 + 「E58 已将 5 张纯状态条页（…）移出白名单、改由状态条矩形掩膜接管」+ 掩膜行「（E57 引入，E58 起默认开启，可用 \`--no-status-bar-mask\` 关闭）」。
- 几何：`2522×1357 ×51`；`geometryMismatch: true`（参考目录 4 条对照全为外部环境几何差）。

## 七、边界与诚实清单

1. **本轮未 commit / 未 push**（未获逐文件点名授权）；工作区仍含 E41–E57 未提交改动 + 17 份未跟踪报告，HEAD `c6440b2`。
2. 移出的 5 页现由掩膜接管：同几何 diff 差异**全在矩形内** ⇒ `diffStatusBarNoise`；矩形内若发生真实内容回归同样会被判为状态条噪声（矩形是固定 bbox）；矩形外任一像素差异则落 `diffContent`（比整页白名单严格）。
3. `--no-status-bar-mask` 关闭后 5 页落回 `diffContent`（干净 known 2 / content 12；交互 known 4 / content 3）——白名单已不含它们，不是 E56 逐字行为；要恢复整页白名单需改代码。
4. 保留的 6 键仍为整页白名单（含时钟 / 端口 / 路径串 / 夹具数据差），其「整页一刀切」边界不变；进一步拆分属另一次裁决。
5. 解码仅支持 8-bit RGB/RGBA 非隔行 PNG；矩形闭区间；屏幕 / DPR 改变致状态条位移时需重核矩形。
6. 未跑 L1 全量 / 未跑真站套件 / 未出包（零源码改动 ⇒ 未达 L1 触发条件）。
7. 运行期产物全部落 `C:\Temp\ecclaw-verify\e58\` 与 `e58-audit\`（铁律 5），不入库。
8. 干净对照 10 张 `diffContent`（E50 / E53 已归因）不变；未用 `--no-status-bar-mask` 做界面实跑（仅离线 74 条断言覆盖关掩膜路径）。

## 八、证据路径

- 离线复核：`C:\Temp\ecclaw-verify\e58\verify.cjs`（8,105 B / `A9632BD1A89A7AED`）→ `verify-result.json`（29,232 B / `134A97073E29EDBE`）
- 端到端产物：`C:\Temp\ecclaw-verify\e58-audit\`（`e36-visual-audit.json` 131,273 B / `39F32D386D2AE386` · `e36-visual-audit.md` 17,389 B / `0C1DC6B0DF92C43B` · 51 张 PNG 2522×1357）；日志 `C:\Temp\ecclaw-verify\e58-run.log`（16,987 B / `C739EACC1C5A6DBC`）
- 工具改动：`tools/e36-visual-audit.cjs`（93,992 B / `6C02DF3D1DA31AF4`）· `tools/e36-visual-audit-selftest.cjs`（113,166 B / `8B2CDA4FB4E7FD9C`）· 用法文档 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §十九
- 登记：`README.md`（§5.271 + L269 索引行）· `task.md`（第二百七十九阶段）· `docs/relay/c46-gate-baseline.md`（§八十）· `handoff-ecclaw-ecommerce-e58-2026-12-27.md`（仓库根，gitignored 不入库）

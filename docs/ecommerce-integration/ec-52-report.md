# E52 报告：端到端重跑验证 E51 新文案与命中数变化

- 批次：E52（顺延批次，2026-12-26）
- 承接：`handoff-ecclaw-ecommerce-e51-2026-12-26.md` §六 **候选 1**（推荐方案）「端到端重跑确认 E51 新文案与命中数变化」
- 性质：**零源码 / 零工具 / 零断言改动**（只跑一次真实取证并核对报告），零新增 npm 依赖，宿主 MCP 工具数恒 27，GUI 套件数 122 恒等
- 产物目录：`C:\Temp\ecclaw-verify\e52-audit\`（铁律 5，不入库）

## 一、背景与目标

E51 把 `KNOWN_NOISE` 由三项扩到八项（新增 5 页底部状态条噪声），并把 Markdown 旧称「已知时间噪声」统一改为「已知噪声（时间 / 夹具状态）」。E51 只做了离线自测（e36 380/0）与既有真实截图目录离线复核，**新文案与八项白名单从未在真实端到端报告里渲染过**。E52 用已安装的 `ecclaw.exe` 跑一遍完整 `--interaction` 取证，核对：

1. 工具在真实机器上仍 `ok: true`，内嵌门禁与基线一致；
2. JSON 顶层 `knownNoiseHit` / `knownNoiseHits` 与两类同几何对照的 `diffKnownNoise` / `diffContent` 符合 E51 离线复核预期（known 2→4 / 1→4，content 12→10 / 6→3）；
3. Markdown 对照行、明细行、汇总块、第八节诚实口径全部渲染新文案，旧文案「已知时间噪声」零出现。

## 二、运行命令与参数

```powershell
$env:NODE_PATH='F:/soft/00selfmade/ecclaw/node_modules'
node F:\soft\00selfmade\ecclaw\tools\e36-visual-audit.cjs `
  --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" `
  --interaction --out C:\Temp\ecclaw-verify\e52-audit
```

- 起止：`2026-12-26T13:53:50Z` → `13:59:39.440Z`（约 **5 分 49 秒**），退出码 0。
- 报告：`e36-visual-audit.json`（**124,064 B** / sha256 前 16 `33AE3DA06C9080FC`）· `e36-visual-audit.md`（**15,154 B** / `43FA0A808794324B`）。
- 截图：干净态 14 张 · 有数据态 14 张 · 交互态干净 8 张 · 交互态有数据 15 张 ⇒ 合计 **51 张**，全部 `2522×1357`。

## 三、机器字段核对（JSON）

| 项 | 实测 | 判定 |
|---|---|---|
| `ok` / `problems` / `error` | `true` / `[]` / `""` | 通过 |
| 内嵌门禁 | out **99/0/0** · gui **219/0/0** · ecom **1574/0/WARN 3**，三项 `exitCode: 0`、`baselineMatch: true` | 与既有基线一致 |
| 几何 | `inner 1441×775` · `screen 1463×823` · 工作区 `1463×775` · `dpr 1.75` ⇒ 期望/实测 PNG **2522×1357**（`pngMatch: true`，`heightClamped: true`，`widthClamped: false`） | 与 E49 同尺寸 |
| 探针 | `geometryProbeCount: 8`（4 分组 × 首末双探针）· `geometrySwitchCount: 0` · `changedGroups` 0 | 取证期间无屏幕 / 几何切换 |
| 几何不一致对照 | 4 条：`compareDataVsRef` 14/14 · `compareCleanVsRef` 11/11 · `compareInteractionDataVsRef` 13/13 · `compareInteractionCleanVsRef` 8/8，diff 全归 `diffGeometryChanged`，known 0 / content 0 | 默认参考目录未改，白名单不遮蔽几何漂移 |
| `knownNoiseHit` / `knownNoiseHits` | `true` / **2 条** | 通过 |
| `compareCleanVsData`（同几何） | same 0 · diff 14 · `diffKnownNoise` 4 张 [`page-chat.png`, `page-desktop.png`, `page-help.png`, `page-packages.png`] · `diffContent` 10 张 | **known 2→4 / content 12→10**，与 E51 离线复核一致 |
| `compareInteractionCleanVsData`（同几何） | same 1 · diff 7 · `diffKnownNoise` 4 张 [`page-chat-side.png`, `page-help-search.png`, `page-settings-search.png`, `page-wb-menu.png`] · `diffContent` 3 张 | **known 1→4 / content 6→3**，与 E51 离线复核一致 |

`diffContent` 明细（仍需人判，E50 已逐张归因）：
- `compareCleanVsData` 10 张：page-automation · page-canvas · page-files · page-host-replay · page-host-summary-block · page-host-summary · page-host · page-models · page-settings · page-skills（`page-chat` / `page-help` 已移入已知噪声）；
- `compareInteractionCleanVsData` 3 张：page-automation-editor-invalid · page-automation-editor（路径串，F3）· page-packages-probe（探针包列表）（`page-chat-side` / `page-help-search` / `page-settings-search` 已移入已知噪声）。

## 四、Markdown 渲染核对（实测原文行）

1. 对照行尾提示：
   - `干净态 vs 有数据态 … ⇒ same 0 · diff 14 · 仅本方有 0 · 仅对方有 0 · ⏱ **已知噪声（时间 / 夹具状态）** 4 张（白名单：page-chat.png · page-desktop.png · page-help.png · page-packages.png，不作内容回归）`
   - `交互态 · 干净态 vs 有数据态 … ⇒ same 1 · diff 7 · 仅本方有 0 · 仅对方有 7 · ⏱ **已知噪声（时间 / 夹具状态）** 4 张（白名单：page-chat-side.png · page-help-search.png · page-settings-search.png · page-wb-menu.png，不作内容回归）`
2. 明细行：`⏱ 已知噪声（时间 / 夹具状态）（白名单，不作内容回归）：…` 两条。
3. 汇总块：`- ⏱ **已知噪声白名单命中**（E43 / E47 / E48 / E51：白名单文件只在「同几何 diff」里剥离，属时间/环境/夹具状态驱动显示 ⇒ **不应当作内容回归**；其余同几何 diff 仍需人判）：` + 两条命中（已知噪声 4 张 / 其余同几何 diff 10 张；已知噪声 4 张 / 其余同几何 diff 3 张）。
4. 第八节诚实口径：`已知噪声白名单（E43 / E47 / E48 / E51）：`page-wb-menu.png · page-packages.png · page-desktop.png · page-chat.png · page-help.png · page-chat-side.png · page-help-search.png · page-settings-search.png` 属时间/环境/夹具状态驱动显示（如工作台时钟、桌面首页时钟、动态端口号、底部状态条模型/文件库计数）…**不写 problems、不改 ok**…`。
5. 全文出现「已知时间噪声」次数：**0**（旧文案在该报告中完全消失；代码注释 / usage 里的历史说明不影响报告渲染）。

## 五、结论

- E51 的新文案与八项白名单在**真实端到端报告**里全部按口径生效：两类同几何对照的已知噪声命中数与离线复核预期逐项一致（4 / 4），`diffContent` 缩为 10 / 3，几何变化仍全归 `diffGeometryChanged`，`ok` 仍为 `true`、`problems` 为空。
- 本轮**零断言变更**（e36 380/0、e35 102/0、out 99/0、GUI 219/0、ecom 1574/0/3；out/gui/ecom 由本轮端到端内嵌门禁复跑确认）。

## 六、诚实清单

1. 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E51 未提交改动；HEAD `c6440b2`。
2. 端到端只是一次真实实跑，**不参与门禁计数**；几何 2522×1357 是本轮外部屏幕状态（屏幕 1463×823），不代表跨轮固定。
3. `diffContent` 10 + 3 张仍是需人工判读的内容差异清单（E50 已逐簇归因）；本轮只核对分类与渲染，**未重新逐张肉眼复验** 51 张 PNG（E52 截图目录是本次新产物，未重跑体检 / 拼图）。
4. F3（路径串噪声）与 F4（状态条矩形）仍未处理。
5. 未跑 L1 全量（零源码 / 零套件改动）/ 未跑真站套件 / 未出包。
6. 机器判据 ≠ 肉眼观感；白名单只按文件名匹配。
7. 运行期产物全部落 `C:\Temp\ecclaw-verify\e52-audit\` 与 `C:\Temp\ecclaw-verify\e52\`（铁律 5）；未读别的项目交接卡。

## 七、证据路径与复现

- 报告：`C:\Temp\ecclaw-verify\e52-audit\e36-visual-audit.json`（124,064 B / `33AE3DA06C9080FC`）· `e36-visual-audit.md`（15,154 B / `43FA0A808794324B`）
- 核对脚本与摘要：`C:\Temp\ecclaw-verify\e52\inspect.cjs` · `e52-summary.json`；运行日志 `C:\Temp\ecclaw-verify\e52-run.log`
- 截图目录：`e36-audit-clean-shots`（14）· `e36-audit-data-shots`（14）· `e37-audit-interaction-clean-shots`（8）· `e37-audit-interaction-data-shots`（15）
- 复现：见 §二 命令（同一个已安装 `ecclaw.exe`）；离线门禁见 `docs/relay/c46-gate-baseline.md` §七十三、§七十四

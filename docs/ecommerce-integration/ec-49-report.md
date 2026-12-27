# E49 报告：端到端复跑验证（三项白名单在真实报告命中）

- 批次：E49（顺延批次，2026-12-26）
- 承接：`handoff-ecclaw-ecommerce-e48-2026-12-26.md` §六 **第 2 条**「端到端重跑 `e36-visual-audit.cjs --interaction` 确认报告渲染」
- 性质：**零源码 / 零工具 / 零断言改动**（只跑一次真实取证并核对报告），零新增 npm 依赖，宿主 MCP 工具数恒 27，GUI 套件数 122 恒等
- 产物目录：`C:\Temp\ecclaw-verify\e49-audit\`（铁律 5，不入库）

## 一、背景与目标

E43 / E47 / E48 先后把 `page-wb-menu.png`（工作台时钟）· `page-packages.png`（包页动态端口）· `page-desktop.png`（桌面首页问候语 / 时钟 / 日期星期）登记进 `KNOWN_NOISE` 白名单，但三轮回都是**离线**验证（自测夹具 + 既有真实截图目录离线复核），**白名单扩到三项后从未端到端实跑**。E49 用已安装的 `ecclaw.exe` 跑一遍完整 `--interaction` 取证，核对：

1. 工具在真实机器上仍 `ok: true`，几何 / 探针 / 六条对照正常生成；
2. JSON 顶层 `knownNoiseHit` / `knownNoiseHits` 与 JSON 内 `diffKnownNoise` / `diffContent` 分类符合 E48 口径；
3. Markdown 报告里对照行尾提示、汇总块、第八节诚实口径三处渲染正确。

## 二、运行命令与参数

```powershell
$env:NODE_PATH='F:/soft/00selfmade/ecclaw/node_modules'
node F:\soft\00selfmade\ecclaw\tools\e36-visual-audit.cjs `
  --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" `
  --interaction --out C:\Temp\ecclaw-verify\e49-audit
```

- 起止：`2026-12-26T12:54:49Z` → `13:00:19Z`（约 **5 分 30 秒**），退出码 0。
- 报告：`e36-visual-audit.json`（**121,859 B** / sha256 前 16 `45F8F2820BDB8396`）· `e36-visual-audit.md`（**14,668 B** / `5EA233B4D148BAD7`）。
- 截图：干净态 14 张 · 有数据态 14 张 · 交互态干净 15 条记录（7 豁免 ⇒ 落图 8 张）· 交互态有数据 15 张 ⇒ 合计 **51 张**，全部 `2522×1357`。

## 三、机器字段核对（JSON）

| 项 | 实测 | 判定 |
|---|---|---|
| `ok` / `problems` / `error` | `true` / `[]` / `""` | 通过 |
| 内嵌门禁 | out **99/0** · gui **219/0** · ecom **1574/0/WARN 3** | 与既有基线一致 |
| 几何 | `inner 1441×775` · `screen 1463×823` · 工作区 `1463×775` · `dpr 1.75` ⇒ 期望/实测 PNG **2522×1357**（`pngMatch: true`，`heightClamped: true`，`widthClamped: false`） | 与 E43 同尺寸 |
| 探针 | `probeCount: 8` · `groupCount: 4` · `consistent: true` · `switches: []` · `changedGroups: []` · 8 点全部同一屏幕组合（工作区夹住高度） | 取证期间无屏幕/几何切换 |
| 几何不一致对照 | 4 条（`compareDataVsRef` 14/14 · `compareCleanVsRef` 11/11 · `compareInteractionDataVsRef` 13/13 · `compareInteractionCleanVsRef` 8/8，diff 全归 `diffGeometryChanged`） | 默认参考目录未改，符合预期 |
| `knownNoiseHit` / `knownNoiseHits` | `true` / **2 条** | 通过 |
| `compareCleanVsData` | `diffKnownNoise` = [`page-desktop.png`, `page-packages.png`]（2 张）· `diffContent` 12 张 | **E48 新登记 `page-desktop.png` 首次在真实报告命中** |
| `compareInteractionCleanVsData` | `diffKnownNoise` = [`page-wb-menu.png`]（1 张）· `diffContent` 6 张 | 与 E43 口径一致 |
| 其余四条对照 | `knownNoise` = 0 | 白名单不遮蔽几何漂移 |

`diffContent` 明细（未变，仍需人判）：
- `compareCleanVsData` 12 张：page-automation · page-canvas · page-chat · page-files · page-help · page-host-replay · page-host-summary-block · page-host-summary · page-host · page-models · page-settings · page-skills；
- `compareInteractionCleanVsData` 6 张：page-automation-editor-invalid · page-automation-editor · page-chat-side · page-help-search · page-packages-probe · page-settings-search。

## 四、Markdown 渲染核对（实测原文行）

1. 对照行尾提示：
   - `干净态 vs 有数据态 … ⇒ same 0 · diff 14 · … ⏱ **已知时间噪声** 2 张（白名单：page-desktop.png · page-packages.png，不作内容回归）`
   - `交互态 · 干净态 vs 有数据态 … ⇒ same 1 · diff 7 · … ⏱ **已知时间噪声** 1 张（白名单：page-wb-menu.png，不作内容回归）`
2. 汇总块「⏱ 已知时间噪声白名单命中（E43…）」两条命中 + 各自已知噪声与其余同几何 diff 计数。
3. 第八节诚实口径：`已知时间噪声白名单（E43 / E47 / E48）：`page-wb-menu.png · page-packages.png · page-desktop.png` 属时间/环境驱动显示（如工作台时钟、桌面首页时钟、动态端口号）…不写 problems、不改 ok…`。

## 五、结论

- 三项白名单在**真实端到端报告**里全部按口径生效：同几何 diff 剥离进 `diffKnownNoise`，`diffContent` 保留原清单，几何变化仍归 `diffGeometryChanged`，`ok` 仍为 `true`、`problems` 为空。
- E47 / E48 的离线复核预期（`page-packages.png` 与 `page-desktop.png` 同几何归噪声）与本轮真实报告一致；E43 的 `page-wb-menu.png` 行为未回退。
- 本轮**零断言变更**（e36 354/0、e35 102/0、out 99/0、GUI 219/0、ecom 1574/0/3 由本轮端到端内嵌门禁复跑确认 out/gui/ecom）。

## 六、诚实清单

1. 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E48 未提交改动；HEAD `c6440b2`。
2. 端到端只是一次真实实跑，**不参与门禁计数**；几何 2522×1357 是本轮外部屏幕状态（屏幕 1463×823），不代表跨轮固定，ToDesk / 虚拟显示因果实验仍未做（需用户同意停 ToDesk）。
3. `diffContent` 的 12 + 6 张仍是需人工判读的内容差异清单；本轮只核对分类与渲染，**未逐张肉眼复验** 51 张 PNG。
4. 未跑 L1 全量（零源码/零套件改动）/ 未跑真站套件 / 未出包。
5. 机器判据 ≠ 肉眼观感；白名单只按文件名匹配。
6. 运行期产物全部落 `C:\Temp\ecclaw-verify\e49-audit\`（铁律 5）；未读别的项目交接卡。

## 七、证据路径与复现

- 报告：`C:\Temp\ecclaw-verify\e49-audit\e36-visual-audit.json`（121,859 B / `45F8F2820BDB8396`）· `e36-visual-audit.md`（14,668 B / `5EA233B4D148BAD7`）
- 截图目录：`e36-audit-clean-shots`（14）· `e36-audit-data-shots`（14）· `e37-audit-interaction-clean-shots`（8）· `e37-audit-interaction-data-shots`（15）
- 复现：见 §二 命令（同一个已安装 `ecclaw.exe`）；离线门禁见 `docs/relay/c46-gate-baseline.md` §七十 与 §七十一。

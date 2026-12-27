# E65 报告：区域引擎共用方登记与关系图（JSDoc 注记 + `REGION_ENGINE_CONSUMERS` 冻结常量 + usage 关系图）

- 日期：2026-12-27 · 批次：E65 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）
- 上游：`handoff-ecclaw-ecommerce-e64-2026-12-27.md` §六 候选 5「区域引擎关系图 / usage 小节补注（小设计题）」· `docs/ecommerce-integration/ec-64-report.md`
- 工具：`tools/e36-visual-audit.cjs` 133678 B / `81658962C65B8191` · `tools/e36-visual-audit-selftest.cjs` 163296 B / `A5883308D19FD50D`

## 一、背景与目标

E64 把状态条矩形的逐像素判定委托给 `diffNoiseRegions`，并新增 `resolveStatusBarRegion`（委托 `resolveNoiseRegion`），两份掩膜从此共用同一套区域解析与逐像素差分引擎。但**共用关系只散落在报告与委托代码里**：两个引擎函数的 JSDoc 没写谁是共用方，没有可查的登记表，`usage()` 与 Markdown §八 也没有关系说明 —— 将来新增第三份掩膜时，无法一眼看出应复用哪一层、也不能防止「重写一份」的回退。

E65（候选 5）把共用关系登记化：① `resolveNoiseRegion` / `diffNoiseRegions` 的 JSDoc 标明共用方；② 导出冻结常量 `REGION_ENGINE_CONSUMERS`（机器可读的 `{engine → [{consumer, mask, since}]}`）；③ `usage()` 新增「口径（E65 区域引擎共用方）」段与关系图，Markdown §八 新增 E65 整行；④ 离线复核与 21.14 组断言把「登记共用方数 == 真实调用点数（2 / 2）」锁死。顺手订正 E64 报告与 usage §二十五 里把 `classifyNoiseRegions` 误写成 `classifyKnownNoiseRegionMask` 的 3 处符号笔误（工具侧从未出现该错名）。

## 二、共用关系（改码前现状）

| 层 | 实现（注册几何锚点解析 / 逐像素差分） | 共用方 | 改码前注记 |
|---|---|---|---|
| 区域解析 | `resolveNoiseRegion(region, geometry, refGeometry)`（E61，锚点 `hx` / `vy`） | `resolveNoiseRegions`（已知噪声区域掩膜，E60 / E61）· `resolveStatusBarRegion`（状态条矩形掩膜，E64） | JSDoc 无共用方注记 |
| 逐像素差分 | `diffNoiseRegions(imgA, imgB, regions)`（E60，闭区间、区域并集） | `classifyNoiseRegions`（已知噪声区域掩膜，E61）· `diffWithinRect`（状态条矩形掩膜，E57；E64 起委托） | JSDoc 无共用方注记 |

改码前探针（`C:\Temp\ecclaw-verify\e65\probe65.cjs` → `probe65.json` / `probe65.txt`）实测：`hasRegistry=false`、`hasE65Comment=false`、`hasE65Usage=false`、`hasE65Caveat=false`；`resolveNoiseRegion(` 调用点 2 处（除定义）、`diffNoiseRegions(` 调用点 2 处（除定义）；导出 59 项；工具源码无 `classifyKnownNoiseRegionMask`（正确名 `classifyNoiseRegions` 在 L691）。

## 三、方案对比与裁决（推荐 B，本轮落地）

| 方案 | 做法 | 结论 |
|---|---|---|
| A 只写注释 | 仅给两个引擎函数补 JSDoc 共用方 | 不采纳：注释不可断言、没有单一登记，usage / §八 与测试都看不到 |
| **B 注记 + 冻结登记常量 + usage 关系图 + 断言锁定（本轮落地）** | JSDoc 共用方注记；导出 `REGION_ENGINE_CONSUMERS`（两层 `Object.freeze`）；`usage()` 新增 E65 口径段与单行关系图；§八 新增 E65 整行；自测 21.14 组 14 条（含「真实调用点数 == 登记共用方数」与源内位序断言） | **采纳**：零行为改动（E64 离线复核 8 / 8 等价、8 对真实截图与 E64 逐项相等），登记成为可读可测的一等数据 |
| C 运行期收集共用方 | 包装引擎函数，在运行时记录调用方 | 不采纳：为「小设计题」引入运行期开销 / 包装层不确定性；调用点一致性静态核对已足够 |

## 四、改动明细

`tools/e36-visual-audit.cjs`（131362 B / `69C7C45DBB6A23AF` → 133678 B / `81658962C65B8191`）：

- 新增常量（位于 `resolveNoiseRegion` 之前）：
  ```js
  const REGION_ENGINE_CONSUMERS = Object.freeze({
    resolveNoiseRegion: Object.freeze([
      Object.freeze({ consumer: 'resolveNoiseRegions', mask: 'known-noise-region', since: 'E60' }),
      Object.freeze({ consumer: 'resolveStatusBarRegion', mask: 'status-bar-rect', since: 'E64' })
    ]),
    diffNoiseRegions: Object.freeze([
      Object.freeze({ consumer: 'classifyNoiseRegions', mask: 'known-noise-region', since: 'E61' }),
      Object.freeze({ consumer: 'diffWithinRect', mask: 'status-bar-rect', since: 'E64' })
    ])
  })
  ```
- `resolveNoiseRegion` / `diffNoiseRegions` 的 JSDoc 各增「共用方（E65）：…」一行。
- §八 诚实口径在 E64 行后新增 E65 整行；`usage()` 在 E64 口径块与 E44 之间新增「口径（E65 区域引擎共用方）」3 行（口径 + 登记常量名 + 单行关系图）+ 空行。
- `module.exports` 新增 `REGION_ENGINE_CONSUMERS`。

`tools/e36-visual-audit-selftest.cjs`（159630 B / `FA8A672EB236CDCC` → 163296 B / `A5883308D19FD50D`）：

- 新增第 **21.14** 组（自包含块，**14 条**断言）：导出 `REGION_ENGINE_CONSUMERS` 且冻结；顶层引擎键恰为 `resolveNoiseRegion` / `diffNoiseRegions`；两引擎共用方条目（consumer / mask / since）逐条核对；条目冻结；登记块位序在 `resolveNoiseRegion` 之前；两处 JSDoc 注记存在且行内列齐两个共用方；`resolveNoiseRegion(` 真实调用点数 == 登记数（2）且 == 2；`diffNoiseRegions(` 同上；登记共用方名均在源内出现 `consumer(`；`usage()` 含 E65 口径且顺序 E64 < E65 < E44；`usage()` 含关系图与登记常量名；Markdown 诚实口径含 E65 整行与 `REGION_ENGINE_CONSUMERS`。
- 既有断言零改动（E57 / E58 / E60 / E61 / E62 / E63 / E64 全部断言串保持）。

文档订正（E64 遗留笔误，共 3 处）：`docs/ecommerce-integration/ec-64-report.md`（2 处）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §二十五（1 处）—— `classifyKnownNoiseRegionMask` → `classifyNoiseRegions`。

## 五、自测（已跑）

- `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=614 FAIL=0**（E64 基线 600 / 0，+14 = 21.14 组）日志 `C:\Temp\ecclaw-verify\e65\selftest.txt`（19 B / `484BD9EB80B2D787`）。
- `node tools/e35-data-selftest.cjs` ⇒ **PASS=102 FAIL=0**（`E35_LOCKED` 三文件未动，`e35-data-selftest.cjs` 5642 B / `5CB15836ABCA48EF`；日志 `e35selftest.txt` 9023 B / `BF748BF494C0176D`）。

## 六、离线复核（已核验）

改码前探针 `C:\Temp\ecclaw-verify\e65\probe65.cjs`（1704 B / `85B77A1035796ACF`）→ `probe65.json`（1911 B / `58676D897E8E3B36`）· `probe65.txt`（238 B / `C2F0E97B7D937EEF`）：`hasRegistry=false` / `hasE65Comment=false` / `hasE65Usage=false` / `hasE65Caveat=false`；调用点 `resolveNoiseRegion 2 / diffNoiseRegions 2`；导出 59 项。

复核 `C:\Temp\ecclaw-verify\e65\verify65.cjs`（11964 B / `6745C8F9B5141019`）→ `verify.json`（5240 B / `88D8C8B442C68717`）· `verify.txt`（1679 B / `89E451A37D0B1BE5`）：

**A. 引擎等价（8 例：7 合成 + 1 真实；`diffWithinRect` vs `diffNoiseRegions` 单区域）**：`engineEqual=true`、`engineTotal=8`、`engineUnequal=[]` —— 纯矩形内 10 点 d=9 i=9 o=0 within=true；混合 3 内 1 外 4/3/1 false；矩形外 5 点 5/1/4 false；零差异 0/0/0 false；边界 8 点 8/4/4 false；自定义 `{1,2,10,20}` 5/3/2 false；RGBA 64×48 1/1/0 true；真实 e60 `page-chat.png` 2431/2431/0 true。

**B. 区域对象投影（4 例）**：`regionProjectionAll=true`（参考 / 缺参 1330–1349；2522×1518 → 1491–1510；2520×1577 → 1550–1569；自定义 `{1,2,10,20}`@2520×1577 → 230–240）。

**C. 8 对真实历史截图（与 E64 verify 基线逐项相等）**：`realPairs=8`、`realSameAsE64=8` —— 每对 `sbAdapted / sbScanned`（e60 0/12、0/3；e42 · e41 · e45 12/12、3/3）、`sbFallback 0`、known 2/4、bar 2/3、content 10/0、`regAdapted`（0 · 2 · 3）、`regFallback 0`、`regEscaped 0` 全等。

**D. E65 登记与注记**：`registryShape=true`、`callsMatch=true`（`resolveNoiseRegion 2`、`diffNoiseRegions 2`）、`notesOk=true`、`usageOk=true`（E64 < E65 < E44）、`caveatOk=true`、`typosOk=true`（两份 E64 文档残留错名 0 处）。

## 七、端到端实跑（已核验）

`C:\Temp\ecclaw-verify\e65-audit\`，命令 `node tools/e36-visual-audit.cjs --exe <安装路径> --interaction --out C:\Temp\ecclaw-verify\e65-audit`；`2026-12-27T05:34:23.559Z → 2026-12-27T05:40:01.275Z` 约 5 分 38 秒（进程墙钟 `2026-12-27 13:34:23 → 2026-12-27 13:40:17`，354 秒），退出码 0；跑后 `Get-Process ecclaw` 0、端口 9415 无孤儿连接。

- 顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`。
- 当轮几何：51 张 PNG 全为 **2522×1357（参考几何）** ⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback` 0（干净 12 张 details `geometryFallback: false`、交互 3 张 `geometryFallback: false`，无 `undefined` 字段）。
- 干净态（vs 有数据态）：known 2（`page-desktop.png` · `page-packages.png`）/ bar 2（`page-chat.png` · `page-help.png`）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`。
- 交互态（vs 有数据态）：known 4（`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`）/ bar 3（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`。
- 内嵌门禁：out **99 / 0** · gui **219 / 0** · ecom **1574 / 0 / WARN 3**，三者 `baselineMatch: true`、退出码 0。
- 产物：磁盘 Markdown == `renderMarkdown(report)`（14998 字符，true）；Markdown 无「未适配」提示行（`fallback 0`，符合预期），§八 含 E65 整行；`e36-visual-audit.json` 143161 B / `9A74A7CBB1FB3D2B`、`e36-visual-audit.md` 23131 B / `F0CE94C378BE9B5B`、`e2e.txt` 18303 B / `35722201E2A0F3AE`。
- 含义：参考几何下分桶与 E64 基线逐项一致（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0）；E65 只增登记与注记，真实界面态输出无变化；引擎等价与 8 对真实截图零回归由 §六 离线复核与 21.14 组覆盖。

## 八、边界与诚实清单

- 本轮只做**登记与注记**：判定、开关、分桶、`ok`、输出字段、既有 Markdown 文案全部不变（离线复核 C 组 8 对与 E64 逐项相等即证）。
- `REGION_ENGINE_CONSUMERS` 是静态登记表，不参与运行期判定；「调用点数 == 登记数」是**静态源码计数**断言（`split('name(')` 计数减 1 个定义），新增调用方而未更新登记时 21.14 组会转红。
- 文档订正只改 3 处 `classifyKnownNoiseRegionMask` → `classifyNoiseRegions`（E64 报告 2 处 + usage §二十五 1 处）；E60 / E61 历史报告与交接卡用的是正确名，未动。
- 矩形内 2431 px 盲区照旧。
- 诚实清单：① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E64 未提交改动 + 24 份未跟踪报告（ec-41…ec-64），本轮再新增 `ec-65-report.md`；HEAD `c6440b2`；② 等价与零回归由 verify65（8 例等价 + 8 对真实截图同 E64）与 21.14 组覆盖；③ 端到端为一次真实实跑，不参与门禁计数；④ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑤ 未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`；⑥ 运行期产物只落 `C:\Temp\ecclaw-verify\e65\` 与 `C:\Temp\ecclaw-verify\e65-audit\`。

## 九、证据路径

- 工具与自测：`tools/e36-visual-audit.cjs`（133678 B / `81658962C65B8191`）· `tools/e36-visual-audit-selftest.cjs`（163296 B / `A5883308D19FD50D`）· `tools/e35-data-selftest.cjs`（5642 B / `5CB15836ABCA48EF`，未动）
- 探针（改码前）：`C:\Temp\ecclaw-verify\e65\probe65.cjs`（1704 B / `85B77A1035796ACF`）· `probe65.json`（1911 B / `58676D897E8E3B36`）· `probe65.txt`（238 B / `C2F0E97B7D937EEF`）
- 离线复核：`C:\Temp\ecclaw-verify\e65\verify65.cjs`（11964 B / `6745C8F9B5141019`）· `verify.json`（5240 B / `88D8C8B442C68717`）· `verify.txt`（1679 B / `89E451A37D0B1BE5`）· 自测日志 `selftest.txt`（19 B / `484BD9EB80B2D787`）· `e35selftest.txt`（9023 B / `BF748BF494C0176D`）· 补丁脚本 `patch65.cjs`（9452 B / `3ED9963CB627D3F3`）· `patch65b.cjs`（5392 B / `09B1F3AFED1F8A48`）
- 端到端：见 §七
- 口径与台账：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §二十六 · `docs/relay/c46-gate-baseline.md` §八十七 · `task.md` 第二百八十六阶段 · `README.md` §5.278 · `handoff-ecclaw-ecommerce-e65-2026-12-27.md`（仓库根，gitignored）

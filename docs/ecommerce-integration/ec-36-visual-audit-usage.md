# E36 / E37 / E38 / E39 / E40 / E41 / E42 / E43 · 装机后全量界面取证 —— 一条命令用法与跨机复现说明

> 适用仓库：`ecclaw`（Electron 桌面端） · 阶段：E36（一条命令）/ E37（`--interaction` 交互态档）/ E38（交互态第二批 7→11 态 + 像素尺寸记账）/ E39（交互态第三批 11→13 态 + 文本判据）/ E40（交互态跨轮像素基线：干净 ⇄ 有数据、有数据 ⇄ 参考目录、干净 ⇄ 参考目录）/ E41（自动化确认框补态：E35 夹具补运行历史 + 损坏脚本，交互态 13→15 态）/ E42（几何漂移降级提示：对照里显式记两侧几何，几何不一致标 `geometryMismatch` 并降级提示，只提示不改 `ok`）/ E43（时钟噪声登记白名单：同几何 diff 里 `page-wb-menu.png` 命中已知时间噪声白名单记 `diffKnownNoise`，只提示不改 `ok`）/ E47（端口噪声白名单扩展：`page-packages.png` 追加登记进 `KNOWN_NOISE`，同几何 diff 归 `diffKnownNoise`，几何变化仍归 `diffGeometryChanged`，只提示不改 `ok`）/ E48（桌面首页时钟噪声登记：`page-desktop.png` 追加登记进 `KNOWN_NOISE`，E47 逐像素核验定位问候语 / 时钟 / 日期星期三条带，同几何 diff 归 `diffKnownNoise`，几何变化仍归 `diffGeometryChanged`，只提示不改 `ok`） / E49（端到端复跑验证：三项白名单在真实报告命中 `page-desktop.png` + `page-packages.png`（干净⇄有数据）与 `page-wb-menu.png`（交互干净⇄有数据），`knownNoiseHit: true` / `knownNoiseHits: 2`，`ok: true` / `problems: []`） / E51（已知噪声文案修订 + 底部状态条噪声登记：F1 Markdown 文案由「已知时间噪声」改称「已知噪声（时间 / 夹具状态）」；F2 追加 5 页底部状态条噪声进 `KNOWN_NOISE`（键 3 → 8），自测 354 → 380） / E52（端到端重跑验证 E51 新文案与命中数变化：`ok: true`，`knownNoiseHit: true` / `knownNoiseHits: 2`，`compareCleanVsData` known 4 / content 10，`compareInteractionCleanVsData` known 4 / content 3，Markdown 新文案生效、旧文案零出现，51 张 2522×1357） / E55（自动化编辑器路径串噪声登记：F3 追加 `page-automation-editor.png` / `page-automation-editor-invalid.png` 进 `KNOWN_NOISE`（键 8 → 10），自测 380 → 401，端到端 `ok: true` / `knownNoiseHit: true` / `knownNoiseHits: 2`，交互对照 known 6 / content 1，干净对照 known 4 / content 10） / E56（平台包探针页夹具数据差噪声登记：追加 `page-packages-probe.png` 进 `KNOWN_NOISE`（键 10 → 11），自测 401 → 423，端到端 `ok: true` / `knownNoiseHit: true` / `knownNoiseHits: 2`，交互对照 known 7 / content 0，干净对照 known 4 / content 10） / E57（状态条矩形可选判定口径 `--status-bar-mask`：仅在同几何 diff 页用纯 JS PNG 解码按矩形 `y1330–1349 × x259–526`（2,431 px，闭区间）掩膜统计，差异全在矩形内记 `diffStatusBarNoise` 只提示，默认关闭；白名单优先 ⇒ 既有分桶零回归；自测 423 → 468；离线复核 99 / 0：真实截图 21 张同几何 diff 中 5 张纯状态条页 100% 识别、零误判） / E58（白名单瘦身 + 状态条矩形掩膜默认接管：`KNOWN_NOISE` 键 11 → 6（移出 5 张纯状态条页 `page-chat.png` · `page-help.png` · `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`，改由状态条矩形掩膜接管）；掩膜改为默认开启（`--no-status-bar-mask` 可关闭，`--status-bar-mask` 保留为兼容写法）；分桶顺序不变 几何 → 白名单 → 掩膜 → 内容；自测 468 → 480；端到端不带开关实跑 `ok: true` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`（5 张各 2,431 px 全在矩形内），干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0） / E59（关掩膜路径端到端实跑复核：`--no-status-bar-mask`；`ok: true` / `problems: []` / `statusBarMaskEnabled: false` / `statusBarMaskHit: false` / `statusBarMaskHits: []`，干净 known 2 / content 12 / bar 0（`page-chat.png` · `page-help.png` 落回 `diffContent`），交互 same 1 / known 4 / content 3 / bar 0，与 E58 `content ∪ bar` 逐条交叉一致；离线复核 119 / 0；自测 480 / 0 · 102 / 0；零工具改动） / E60（已知噪声白名单区域掩膜：KNOWN_NOISE 保留 6 键中 5 键改为区域掩膜——在声明几何 2522×1357 下差异像素必须全部落在声明矩形区域并集内才归 `diffKnownNoise`，任一像素逃逸即落回 `diffContent`（记 escaped）；`page-packages-probe.png` 保持整页白名单；尺寸不符 / 解码失败退化为整页白名单并记 fallback / skipped；新增纯函数 `diffNoiseRegions` / `classifyNoiseRegions`；自测 480 → 516；端到端实跑 `ok: true` / `knownNoiseRegionEscaped: false` / 干净 known 2 / bar 2 / content 10 / 交互 known 4 / bar 3 / content 0） / E61（已知噪声区域跨几何自适应：区域坐标按锚点 `hx`(left/right) × `vy`(top/bottom) 从参考几何 2522×1357 解析到实际截图几何，仅家族宽 2520–2522 × 高 1355–1577 内启用（记 `geometryAdapted`），家族外仍退化为整页白名单并记 fallback；滚动条右锚定 + 垂直并集带 y720–1115、底部状态条底锚定、新增高几何数据态「演示平台包卡片行」y1446–1524 × x1221–2206；参考几何下解析恒等保 E60 断言零改动；显式 geometry 保持精确语义；自测 516 → 541；离线复核 8 对真实截图 2522×1357 / 2522×1518 / 2520×1577 全部 escaped 0 / fallback 0） / E62（状态条矩形掩膜跨几何自适应：`STATUS_BAR_RECT` 保留原值 x259–526 × y1330–1349，新增锚点 `STATUS_BAR_RECT_ANCHOR = { hx:'left', vy:'bottom' }` 与纯函数 `resolveStatusBarRect(geometry, rect, refGeometry)`（`hx:'left'` ⇒ x 不平移、`vy:'bottom'` ⇒ dy = 实际高 − 1357，下限夹 0、上限不夹，参考几何恒等），复用 E61 几何家族 2520–2522 × 1355–1577；`classifyStatusBarMask` 三层判定（显式 geometry 精确 + pngDimensions 守卫 / 显式 rect 精确矩形 / 自动模式：参考几何恒等、家族内同几何非参考解析并记 `geometryAdapted:true`、尺寸不等·坏头·家族外保持基础矩形）；自测 541 → 566；离线复核 8 对真实截图 e42 / e41 / e45 状态条 adapted 干净 12/12、交互 3/3，content 12 → 10 / 3 → 0） / E63（状态条矩形掩膜退化可见性：家族外几何（宽 <2520 或 >2522、高 <1355 或 >1577、非参考几何）自动模式仍按基础矩形判定但显式留痕 —— 新增 `STATUS_BAR_FALLBACK_REASON = 'geometry-outside-family'`、`statusBarMask.fallback: []`（{file,width,height,reason}）与 details `geometryFallback`；Markdown 新增「⚠ 状态条矩形掩膜未适配（E63：几何家族外…）」提示行（fallback 非空才输出）；显式 rect / 显式 geometry 不记 fallback；自测 566 → 586；离线复核合成矩阵 10 几何 + 8 对真实截图 fallback 0、零回归） / E64（状态条矩形并入区域引擎：diffWithinRect 委托 diffNoiseRegions（单区域），输出字段与 null 语义不变；新增 resolveStatusBarRegion 区域对象投影，resolveStatusBarRect 为其矩形投影；判定级合并评估为「本轮不做」；自测 586 → 600；离线复核 11 例等价 + 8 对真实截图零回归） / E65（区域引擎共用方登记：resolveNoiseRegion / diffNoiseRegions 的 JSDoc 共用方注记 + 导出冻结常量 REGION_ENGINE_CONSUMERS，usage 增关系图与口径段；自测 600 → 614；离线复核 8/8 等价、8 对真实截图与 E64 逐项相等；订正 E64 文档 3 处符号笔误） / E66（区域引擎调用点守卫：新增导出 auditRegionEngineCallers(src) 静态扫描，按顶格 function 切段核对引擎调用点所在函数与 REGION_ENGINE_CONSUMERS 登记（排除定义行 / 注释行；未登记与漏调登记分别记 unregistered / missing）；只做文本扫描、不改运行期行为、不参与运行期判定；自测 614 → 627；离线复核 8/8 等价 + 8 对真实截图与 E65 逐项相等） / E67（调用点守卫语义升级：屏蔽注释/字符串/模板字面量/正则字面量（等长空格、偏移不变）+ 括号配对命名作用域树（function 声明 / const·let·var 命名箭头（块体与表达式体）/ 对象方法简写 / 对象属性函数 name: function(...)；未命名箭头归外层命名作用域）+ 新增冻结常量 REGION_ENGINE_CALL_SHAPES 与 badCalls 参数形态校验（resolveNoiseRegion 1–3 实参·区域参数第 1 参；diffNoiseRegions 恰 3 实参·区域参数第 3 参；实参个数不符 too-few-args / too-many-args，区域参数为字面量 null/undefined 记 null-region-arg / undefined-region-arg）；ok = unregistered 空 ∧ missing 空 ∧ badCalls 空；保留 E66 字段与全部文案；导出 61 → 62；自测 627 → 645（21.16 组 18 条）；离线复核 26/26 全 true + 8 对真实截图与 E66 逐项相等 + realBadCalls 空） / E68：区域参数形态分类校验 —— 新增冻结常量 `REGION_ENGINE_ARG_FORMS`（`resolveNoiseRegion` 禁 array / string / number / boolean / template / regex；`diffNoiseRegions` 禁 object / string / number / boolean / template / regex；`null` / `undefined` 仍归 E67 不重复）+ 原始源码偏移分类器 `splitCallArgSpansForAudit` / `classifyRegionArgForm`（missing / null / undefined / boolean / string / template / regex / array / object / number / identifier / call / member / other）+ `badCalls` reason `region-arg-<形态>`（resolveNoiseRegion 禁 array/string/number/boolean/template/regex；diffNoiseRegions 禁 object/string/number/boolean/template/regex；null/undefined 仍归 E67 不重复）；导出 62 → 63；`usage()` 增 E68 口径段、§八 增 E68 整行；自测 645 → 668（21.17 组 23 条）；离线复核 51/51 全 true、8 对真实截图与 E67 逐项相等、`realBadCalls` 空；端到端 `ok: true` / E69：模板字面量插值内调用扫描 —— `maskJsForAudit` 解析模板只屏蔽文本与定界符（反引号 / `\${` / `}`），`\${…}` 插值表达式内代码保持可见并递归屏蔽其中的注释 / 字符串 / 嵌套模板 / 正则（转义 `\${` 不算插值、无插值模板仍整体屏蔽）；`auditRegionEngineCallers` 能看见模板插值里的区域引擎调用（未登记 / 参数个数 / 形态违规照常记 `unregistered` / `badCalls`，已登记函数里原被模板遮蔽的唯一调用不再误报 `missing`）；导出不变（仍 63）；`usage()` 增 E69 口径段、§八 增 E69 整行；自测 668 → 684（21.18 组 16 条）；离线复核 63/63 全 true、8 对真实截图与 E68 逐项相等、`realBadCalls` 空；端到端 `ok: true` / E70：跨实参位置形态与 void 校验 —— `classifyRegionArgForm` 识别 unary `void` 表达式（void 0 / void(0) / void x ⇒ void），区域参数为 void 记 `badCalls` reason `region-arg-void`（`REGION_ENGINE_ARG_FORMS` 取值不变、`null` / `undefined` 仍归 E67）；新增内部冻结常量 `REGION_ENGINE_ARG_CHECKS`（不导出），校验 `resolveNoiseRegion` 的 geometry（第 2 参）/ refGeometry（第 3 参）字面量 array / string / number / boolean / template / regex ⇒ `arg-2-<形态>` / `arg-3-<形态>`（null / undefined 回退默认仍允许；对象 / 标识符 / 调用 / 成员不判）；`diffNoiseRegions` 的 imgA / imgB 本轮不纳入；导出仍 63；`usage()` 增 E70 口径段、§八 增 E70 整行；自测 684 → 709（21.19 组 25 条）；离线复核 83/83 全 true、8 对真实截图与 E69 逐项相等、`realBadCalls` 空；端到端 `ok: true` / E71（diffNoiseRegions 图像实参形态校验：`REGION_ENGINE_ARG_CHECKS` 续增 `diffNoiseRegions` 的 imgA（第 1 参）/ imgB（第 2 参），字面量 array / object / number / boolean / template / regex ⇒ badCalls `arg-1-<形态>` / `arg-2-<形态>`；null / undefined / void 0 允许（早返回 null）；string 特意不列禁以保 E68 21.17 `commaInStr` 既有断言 ok=true；导出仍 63；`usage()` 增 E71 口径段、§八 增 E71 整行；自测 709 → 735（21.20 组 26 条）；离线复核 102/102 全 true、8 对真实截图与 E70 逐项相等、`realBadCalls` 空；端到端 `ok: true` / E72（真 AST 化评估结论：不引入 vendored 解析器，保持零新增 npm 依赖（acorn / @babel/parser 仅在 pnpm 存储可达，不入直接依赖、不拷贝源码入仓；函数返回值 / 标签模板 / 运行期值静态 AST 下同样不可判定） + 落地零依赖顶层条件（三元）表达式形态校验：classifyRegionArgForm 增 conditional 形态（跳过注释 / 字符串 / 模板插值 / 正则、() [] {} 内 ? : 不计、?. 与 ?? 不算三元、嵌套三元按深度配对冒号），仅当所有分支均不可用才记 badCalls region-arg-conditional / arg-<N>-conditional（混入任一合法分支放行；区域参数分支含 null / undefined / void 不可用，其余实参分支含该位置禁列字面量不可用）；关键字字面量后跟操作符（null ?? x / true && x / false || x）归 identifier 不再误报 region-arg-boolean；括号包裹分支 / 整体括号 / 函数返回值 / 标签模板 / 逻辑与逗号表达式不判（边界）；导出仍 63；`usage()` 增 E72 口径段、§八 增 E72 整行；自测 735 → 770（21.21 组 35 条）；离线复核 134/134 全 true、8 对真实截图与 E71 逐项相等、`realBadCalls` 空；端到端 `ok: true`） · 日期：2026-12-25（E41 / E42 / E43 / E47 / E48 / E49 / E51 / E52 / E55 / E56 2026-12-26 / E57 / E58 / E59 / E60 / E61 / E62 / E63 / E64 / E65 / E66 / E67 / E68 / E69 / E70 / E71 / E72 / E73 / E74 / E75 2026-12-27） / E76（静态守卫其余边界：操作数/运算符间夹注释裁剪 + 函数·类·箭头左值恒真 + 常量条件三元折叠；自测 913 → 973）
> 上游：[ec-35-report.md](./ec-35-report.md) · [ec-35-data-fixture-repro.md](./ec-35-data-fixture-repro.md) · [ec-37-report.md](./ec-37-report.md) · [ec-38-report.md](./ec-38-report.md) · [ec-39-report.md](./ec-39-report.md) · [ec-40-report.md](./ec-40-report.md) · [ec-41-report.md](./ec-41-report.md) · [ec-42-report.md](./ec-42-report.md) · [ec-43-report.md](./ec-43-report.md) · [ec-47-report.md](./ec-47-report.md) · [ec-48-report.md](./ec-48-report.md) · [ec-49-report.md](./ec-49-report.md) · [ec-60-report.md](./ec-60-report.md) · [ec-61-report.md](./ec-61-report.md) · [ec-62-report.md](./ec-62-report.md) · [ec-63-report.md](./ec-63-report.md) · [ec-64-report.md](./ec-64-report.md) · [ec-65-report.md](./ec-65-report.md) · [ec-66-report.md](./ec-66-report.md) · [ec-67-report.md](./ec-67-report.md) · [ec-68-report.md](./ec-68-report.md) · [ec-69-report.md](./ec-69-report.md) · [ec-70-report.md](./ec-70-report.md) · [ec-71-report.md](./ec-71-report.md) · [ec-72-report.md](./ec-72-report.md) · [ec-73-report.md](./ec-73-report.md) · [ec-74-report.md](./ec-74-report.md) · [ec-75-report.md](./ec-75-report.md) · [ec-76-report.md](./ec-76-report.md)

---

## 一、这东西解决什么问题

E24 / E30 / E33 / E34 / E35 各自造了一台取证机器：有人跑空态截图、有人跑有数据态截图、有人只跑门禁。
每台机器的入口、目录、端口、判据都不一样，换一台机器复现就得重新读代码。

E36 把它们合成**一条命令**：

```
门禁 → 干净态截图 → 有数据态截图 → 机器判据 → 逐张 sha256 对照 → JSON + Markdown 双份报告
```

E37 在同一条命令上**追加一档「交互态」**（显式开关 `--interaction`）：在页面里真的点开抽屉 / 对话框 / 弹层 /
表单校验错误态，每态追加一张截图 + 一条机器判据（**零产品代码改动**）：

```
… → 交互态截图（干净态 15 态 + 有数据态 15 态）→ 交互态机器判据 → 同一份 JSON + Markdown 报告
```

E38 在同一档上把交互态清单从 **7 态扩到 11 态**（新增帮助页搜索命中 · 设置搜索命中 · 工作台更多菜单 · 画布导出 SVG 选项），
并补两处取证记账：① 截图前把目标元素 `scrollIntoView`（E37 发现校验错误文案可能落在模态滚动区之外）；
② 每张图记录 PNG 像素尺寸（`width` / `height` + 报告「图像像素尺寸」汇总行），让「sha256 diff 是尺寸导致还是内容导致」一眼可判。

E39 再把交互态清单从 **11 态扩到 13 态**（新增平台包「探测能力」后的能力明细展开 · 宿主事件「回放」后的历史明细清单），
并给交互态判据补一条**文本判据**（`expectText`：产品侧没有 testid 的纯文本明细，按「可见元素文本包含 needle」判目标出现，仍零产品代码改动）。

E40 给交互态补上**跨轮像素基线**（此前只有页面态有）：编排器在报告里新增三份交互态逐张 sha256 对照 ——
「干净态 ⇄ 有数据态」「有数据态 ⇄ 参考目录」「干净态 ⇄ 参考目录」；参考目录默认取 E39 实跑产物
`<TMP>\e39-audit\e37-audit-interaction-{clean,data}-shots`（可用 `--interaction-clean-ref` /
`--interaction-data-ref` 覆盖）；参考目录不存在时对应项为 `null`（不拿缺目录冒充「全 diff」）。

E41 把交互态清单从 **13 态扩到 15 态**：先给 E35 夹具补两项 —— 运行历史 `automation-runs.json`（两条：`demo-crm-lead-export` 成功 / `demo-shop-sales-top` 失败）与损坏脚本
`automation-scripts/_broken/演示损坏脚本.json`（故意缺逗号+截断，JSON.parse 必败）—— 夹具 13 项 → **15 项**；
再把「清空全部运行历史确认框（`auto-history-clear-confirm`）」与「删除损坏脚本文件确认框（`auto-issue-delete-confirm`）」纳入交互态清单
（只点开确认框 + 只点「取消」，不真清不真删）。按铁律 23，自检里 E35 三文件 sha256 登记同步更新（`E35_LOCKED`），
新增新两态的离线断言组（第 11 组）。

E42 给全部六条 sha256 对照（页面态 3 + 交互态 3）补上**几何漂移降级提示**：对照结果新增
`geometryA` / `geometryB`（两侧 PNG 尺寸清单 `[{size,count}]`，按尺寸升序）· `geometryMismatch` / `downgraded`
（两侧尺寸集合串不等且都非空）· `diffGeometryChanged` / `diffGeometrySame`（diff 按「几何变了 / 同几何」分类，读不出尺寸的非 PNG 保守归 `diffGeometrySame`、不降级）；
报告 JSON 顶层新增 `geometryMismatch` / `geometryMismatches`，Markdown 六条对照行尾与「图像像素尺寸」行后追加「⚠ 几何不一致降级提示」块，stdout 摘要同步。
**只提示、不写 `problems`、不改 `ok`**（环境差异不是产品缺陷）。（2026-12-26）

E43 给同几何 diff 补上**时钟噪声登记白名单**：工作台页 `page-wb-menu.png` 的时钟随真实时间变化、每轮必 diff ⇒
同几何的 diff 命中白名单时归 `diffKnownNoise`、其余归 `diffContent`；报告 JSON 顶层新增 `knownNoiseHit` / `knownNoiseHits`，
Markdown 行尾标注「⏱ 已知噪声（时间 / 夹具状态）」（E51 前旧称「已知时间噪声」）、汇总块「⏱ 已知噪声白名单命中」，stdout 摘要同步；几何变化仍优先归 `diffGeometryChanged`（白名单不遮蔽几何漂移）。
**只提示、不写 `problems`、不改 `ok`、不改默认参考目录**。（2026-12-26）

命令跑完，产物里既有「机器能判的结论」，也有「机器判不了的诚实口径」。

---

## 二、前置条件

| 项 | 要求 | 说明 |
|---|---|---|
| Node | ≥ 18（本机实测 22.x） | 仓库已有依赖即可，**零新增 npm 依赖** |
| 被测物 | 已安装的 `ecclaw.exe`（用户级安装目录） | 不给 `--exe` 时走共享库默认（仓内 electron 或 `ECCLAW_APP_EXE`） |
| 端口 | 9424 / 9425（干净态）、9414 / 9415（有数据态） | 四个端口互不相同；被占用时脚本报「端口被占」并退出 |
| 端口（`--interaction`） | 9434 / 9435（交互干净态）、9404 / 9405（交互有数据态） | 与上面四个**再加四个**，八个互不相同 |
| 桌面 | Windows + 私有虚拟桌面能力 | 脚本会自建私有桌面，**不抢用户前台** |
| 真站凭据 | **不需要** | 本套件不碰 `phase3s` / `phase3q` 真站套件 |

**不需要管理员权限**；不写真实用户 profile；不写 `%APPDATA%`；不写仓库目录。

---

## 三、一条命令

```powershell
cd <仓库根>
node tools/e36-visual-audit.cjs --exe "C:\Users\<用户名>\AppData\Local\Programs\ecclaw\ecclaw.exe"
```

加上交互态（E37）：

```powershell
node tools/e36-visual-audit.cjs --exe "C:\Users\<用户名>\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction
```

第一次建议先跑离线自检（秒级、零 GUI）：

```powershell
node tools/e36-visual-audit-selftest.cjs
```

### 参数

| 参数 | 默认 | 说明 |
|---|---|---|
| `--exe <path>` | 共享库默认 | 被测安装件 exe 绝对路径 |
| `--out <dir>` | `<TMP>\e36-audit` | 报告与截图输出根目录 |
| `--skip-gates` | 否 | 跳过三项收口门禁（只想重拍截图时用） |
| `--skip-clean` | 否 | 跳过干净态取证 |
| `--skip-data` | 否 | 跳过有数据态取证 |
| `--interaction` | **否（默认不跑）** | 追加「交互态」取证档（E37：抽屉 / 对话框 / 弹层 / 校验错误态） |
| `--compare <dir>` | `<TMP>\e35-shots` | 有数据态图与该目录逐张 sha256 对照 |
| `--clean-ref <dir>` | `<TMP>\e33-shots` | 干净态图与该目录逐张 sha256 对照 |
| `--interaction-data-ref <dir>` | `<TMP>\e39-audit\e37-audit-interaction-data-shots` | 交互态有数据态图与该目录逐张 sha256 对照（E40） |
| `--interaction-clean-ref <dir>` | `<TMP>\e39-audit\e37-audit-interaction-clean-shots` | 交互态干净态图与该目录逐张 sha256 对照（E40） |
| `--strict-baseline` | 否 | 门禁计数与基线不一致**也**判失败（默认只记录不判失败） |

### 子命令式组合（常见场景）

```powershell
# 只重拍两组截图，不重跑门禁
node tools/e36-visual-audit.cjs --exe "<exe>" --skip-gates

# 只跑门禁，零 GUI
node tools/e36-visual-audit.cjs --skip-clean --skip-data

# 只跑交互态（门禁 + 干净/有数据两档都跳过）
node tools/e36-visual-audit.cjs --exe "<exe>" --interaction --skip-clean --skip-data --skip-gates

# 与别的机器的产物对拍
node tools/e36-visual-audit.cjs --exe "<exe>" --compare "D:\某目录\e35-shots" --clean-ref "D:\某目录\e33-shots"
```

---

## 四、产物清单

`<TMP>` = `C:\Temp\ecclaw-verify`（可用环境变量 `ECCLAW_VERIFY_DIR` 覆盖）。

```
<TMP>\e36-audit\
├─ e36-visual-audit.json          ← 机器可读全量报告（含 interaction 段）
├─ e36-visual-audit.md            ← 人可读报告（八节，含「四、交互态取证」）
├─ e36-audit-clean-shots\         ← 干净态截图（page-*.png）
├─ e36-audit-data-shots\          ← 有数据态截图（page-*.png）
├─ e37-audit-interaction-clean-shots\  ← 交互态（干净态）截图，15 条记录 = 7 必过 + 7 豁免 + 1 尽力而为 ⇒ 落图 8 张（豁免态无图）
└─ e37-audit-interaction-data-shots\   ← 交互态（有数据态）截图，15 张（14 必过 + 1 尽力而为）
```

隔离目录（每次重跑自动重建，不污染真实 profile）：

```
<TMP>\e36-audit-clean-userdata\        <TMP>\e36-audit-clean-downloads\
<TMP>\e36-audit-data-userdata\         <TMP>\e36-audit-data-downloads\
<TMP>\e37-audit-interaction-clean-userdata\   <TMP>\e37-audit-interaction-clean-downloads\
<TMP>\e37-audit-interaction-data-userdata\    <TMP>\e37-audit-interaction-data-downloads\
```

私有虚拟桌面名：`ecclaw-e36-audit-clean` / `ecclaw-e36-audit-data` /
`ecclaw-e37-audit-interaction-clean` / `ecclaw-e37-audit-interaction-data`（预热用 `-prime` 后缀）。

---

## 五、判据口径（分层，别混淆）

### 5.1 页面级（E36）

| 图组 | 张数 | 干净态 | 有数据态 | 判据 |
|---|---|---|---|---|
| 主应用页面 | 11 | 必过 | 必过 | 导航点中 ∧ 视图激活 ∧ 字节 > 1000 ∧ U+FFFD = 0 |
| 宿主事件补拍 | 3 | **豁免** | 必过 | 同上 |

11 个主页面：`desktop` `chat` `models` `skills` `packages` `automation` `files` `host` `canvas` `help` `settings`。

3 张补拍：`host-replay` `host-summary` `host-summary-block`。

**为什么干净态豁免补拍**：干净态磁盘上没有事件数据，「回放 / 汇总」可能点不中、汇总区块可能根本不存在。
这是**环境缺口**，不是产品缺陷 ⇒ 豁免项只进报告的 `excused` 清单，**不判失败**，但也**不算通过**。

### 5.2 交互态（E37 起 `--interaction`，E41 扩到 15 态）

15 个交互态，分三档：

| 态 key | 形态 | 判据档 | 干净态 | 有数据态 |
|---|---|---|---|---|
| `automation-editor` | 弹层 · 模态脚本编辑器 | required | 必过 | 必过 |
| `automation-editor-invalid` | 错误态 · 表单实时校验 | required | 必过 | 必过 |
| `automation-delete-confirm` | 对话框 · 内联删除确认 | required | **豁免**（无脚本可删） | 必过 |
| `chat-side` | 二级抽屉 · 内嵌浏览器侧栏 | required | 必过 | 必过 |
| `files-doc-preview` | 二级面板 · 文档预览 | required | **豁免**（无文件） | 必过 |
| `canvas-export-panel` | 二级抽屉 · 导出面板 | required | **豁免**（无文档） | 必过 |
| `history-clear-data` | 对话框 · 删除浏览数据 | **best-effort** | 尽力而为 | 尽力而为 |
| `help-search` | 二级结果 · 帮助页搜索命中 | required | 必过 | 必过 |
| `settings-search` | 二级结果 · 设置搜索命中 | required | 必过 | 必过 |
| `wb-menu` | 弹出菜单 · 浏览器更多菜单 | required | 必过 | 必过 |
| `canvas-export-svg-panel` | 二级抽屉 · 导出 SVG 选项 | required | **豁免**（无文档） | 必过 |
| `packages-probe` | 详情展开 · 平台包能力明细（点「探测能力」→ 卡片出现「能力 N 项 · 页面 M 个」） | required | 必过 | 必过 |
| `host-replay-detail` | 明细展开 · 宿主事件历史回放（点「回放」→ `replay-kind-count` 命中 N 条） | required | **豁免**（无事件） | 必过 |
| `auto-history-clear-confirm` | 确认框 · 清空全部运行历史（点 `auto-history-clear` → `auto-history-clear-box`） | required | **豁免**（无运行历史） | 必过 |
| `auto-issue-delete-confirm` | 确认框 · 删除损坏脚本文件（点 `auto-issue-delete` → `auto-issue-delete-confirm`） | required | **豁免**（无损坏脚本） | 必过 |

- **必过（required）**：触发成功 ∧ 目标元素出现（可见且有文本）∧ 字节 > 1000 ∧ U+FFFD = 0。任一不满足即计入 `problems`。
  *目标判据两种*：`expect`（testid，可见且 textContent 非空）或 `expectText`（E39 起；可见元素的文本包含该串，用于产品侧没有 testid 的纯文本明细）。
- **豁免（excused）**：干净态磁盘上根本没有触发前提（无脚本 / 无文件 / 无文档）⇒ **环境缺口，不是产品缺陷**；
  只进报告的 `excused` 清单，**不判失败**，但也**不算通过**。
- **尽力而为（best-effort）**：`history-clear-data` 靠 CDP 键盘（Ctrl+H）打开历史面板，键盘投递在某些桌面环境下不稳
  ⇒ **不判失败**，但**必须记账**（进报告 `bestEffort` 段，记触发成功与否、失败原因）。

### 5.3 交互态跨轮像素基线（E40）

报告第五节「逐张 sha256 对照」在原有页面态三行之外，新增交互态三行（JSON 字段）：

| 报告行 | JSON 字段 | 对照对象 |
|---|---|---|
| 交互态 · 干净态 vs 有数据态 | `compareInteractionCleanVsData` | 本次干净态目录 ⇄ 本次有数据态目录 |
| 交互态 · 有数据态 vs 参考目录 | `compareInteractionDataVsRef` | 本次有数据态目录 ⇄ `--interaction-data-ref`（默认 E39 产物） |
| 交互态 · 干净态 vs 参考目录 | `compareInteractionCleanVsRef` | 本次干净态目录 ⇄ `--interaction-clean-ref`（默认 E39 产物） |

- 同名 PNG 配对比对 sha256（与页面态同一套 `compareDirs`）；`same` / `diff` / `onlyA` / `onlyB` 四个清单进 JSON 与 Markdown。
- **参考目录不存在 ⇒ 对应字段为 `null`**（不是空对照、不是「全 diff」）；缺干净态时干净侧两项为 `null`。
- **E41 起默认参考仍是 E39 产物（13 态）**：本次实跑为 15 态 ⇒ 新增两态（`page-auto-history-clear-confirm.png` / `page-auto-issue-delete-confirm.png`）必然落在 `onlyA`，属参考目录滞后、不是回归；把 E41 产物另存后可用 `--interaction-data-ref` / `--interaction-clean-ref` 指向它做下一轮基线。
- diff 的判读口径不变：先看报告第五节「图像像素尺寸」行 —— 尺寸变了 ⇒ 字节级必然全不同，属几何变化而非内容回归。
- **E42 起几何不一致自动降级提示**：六条对照每条的 JSON 结果都带 `geometryA` / `geometryB`（两侧 PNG 尺寸清单 `[{size,count}]`，按尺寸升序）、
  `geometryMismatch` / `downgraded`（两侧尺寸集合串不等且都非空）、`diffGeometryChanged`（两侧尺寸都读出且不同）/ `diffGeometrySame`（其余，含读不出尺寸的非 PNG 内容，保守不降级）。
  报告 JSON 顶层另有两个汇总字段 `geometryMismatch`（布尔）与 `geometryMismatches`（只列不一致项的
  `{key,label,a,b,geometryA,geometryB,diff,diffGeometryChanged,diffGeometrySame,hint}` 清单）；Markdown 在六条对照行尾与「图像像素尺寸」行后追加
  「⚠ 几何不一致降级提示」块（逐条记「本轮 … ⇄ 对照 … ⇒ sha256 diff 降级提示，不应当作内容回归（几何变化 N 张 / 同几何 M 张）」）；
  stdout 摘要的六个 compare 对象各带 `geometryMismatch`，顶层带 `geometryMismatch` / `geometryMismatches`。
- **降级提示只提示、不写 `problems`、不改 `ok`**：窗口几何属于环境差异（非产品缺陷），与 `--strict-baseline` 等既有口径一致 ⇒ 报告照常 `ok: true`，由读报告的人按提示判读。
- **几何一致判据**：两侧 PNG 尺寸集合（去重排序串）相等即 `geometryMismatch: false`（与文件张数无关）；任一侧没有可读尺寸时也判一致（没法证明不一致，保守不降级）。
  本轮（E42）实测：本轮几何回到 **2522×1518**（51 张）⇒ 页面态两条 vs 参考目录（`e35-shots` / `e33-shots` 为 2520×1577）命中 `geometryMismatch: true`、diff 全部归 `diffGeometryChanged`（14 张 / 11 张）；
  交互态三条与 E39 参考同几何（2522×1518）⇒ `geometryMismatch: false`，diff 归 `diffGeometrySame`。注意窗口几何跨轮会漂移（E40 2522×1518 → E41 2520×1577 → E42 2522×1518），别把某一轮的几何当固定值。
- **E43 起同几何 diff 区分「已知噪声（时间 / 夹具状态）」（E51 前旧称「已知时间噪声」）与「内容差异」**：`KNOWN_NOISE` 白名单目前有**六项** —— 时间 / 环境类三项：`page-wb-menu.png`（工作台页时钟随真实时间变化，另含底部状态条；E50 逐像素约 90% 差异实为状态条）· `page-packages.png`（E47 追加：包页动态端口号，E46 逐像素定位 x622–662 / y402–414，如 `:59248` ↔ `:52753`；另含底部状态条）· `page-desktop.png`（E48 追加：桌面首页问候语 / 时钟 / 日期星期，E48 逐像素定位 x137–292 / y282–468 三条带：y282–314 问候语 · y402–425 时钟 · y450–468 日期星期，如 `22:05` ↔ `09:17` / `12月25日 星期五` ↔ `12月26日 星期六`；另含底部状态条）；**夹具路径类两项（E55 追加：自动化脚本编辑对话框「保存后会写到本地脚本目录」显示的用户数据目录路径串，E50 逐像素定位 y124–144 × x1228–1546，3,096 px）**：`page-automation-editor.png` · `page-automation-editor-invalid.png`；**夹具数据类一项（E56 追加：数据态夹具安装 2 个本地演示平台包（演示 CRM 平台包 0.9.1 · 演示店铺平台包 1.2.0）⇒ 包列表 6 → 8 项、卡片网格重排、演示包探测提示「runtime 未导出平台包对象」+ 底部状态条，整页差异 274,354 px / 8.017% / 63 簇，最大簇 y801..935 × x1840..2456）**：`page-packages-probe.png`。E58 起原夹具状态类五项（底部状态条 5 页：`page-chat.png` · `page-help.png` · `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）已移出白名单、改由状态条矩形掩膜默认接管（见 §十九）。
  六条对照的 JSON 结果新增 `diffKnownNoise` / `diffContent` 两个清单（**只在同几何分桶里再分**：两侧尺寸都读出且不同 ⇒ 仍进 `diffGeometryChanged`，白名单不遮蔽几何漂移；
  非 PNG 读不出尺寸 ⇒ 保守归 `diffGeometrySame` 后按文件名查白名单）。
  报告 JSON 顶层新增 `knownNoiseHit`（布尔）与 `knownNoiseHits`（只列命中项的 `{key,label,a,b,diffKnownNoise,diffKnownNoiseCount,diffContent,diffContentCount,reasons[{file,reason}],hint}` 清单）；
  Markdown 六条对照行尾追加 `· ⏱ **已知噪声（时间 / 夹具状态）** N 张（白名单：…，不作内容回归）`，并在几何不一致汇总块后给出「⏱ **已知噪声白名单命中**」汇总块（E51 前旧称「已知时间噪声」）；
  stdout 摘要六个 compare 对象各带 `knownNoise` 计数，顶层带 `knownNoiseHit` / `knownNoiseHits`（精简字段 `key,label,diffKnownNoise,diffContent`）。
- **白名单只提示、不写 `problems`、不改 `ok`、不改默认参考目录**：命中只说明「这个文件的差异是已知噪声（时间 / 环境 / 夹具状态驱动）」，不是产品缺陷；
  `diffContent` 仍是需要人照常判读 / 逐张肉眼过目的内容差异清单（不要因为 `knownNoiseHit: true` 就忽略整条对照）。
- **本轮（E43）实测**：窗口几何 **2522×1357**（51 张；新值：E40 2522×1518 → E41 2520×1577 → E42 2522×1518 → E43 2522×1357）⇒ 四条对照命中 `geometryMismatch: true`（页面两条 vs `e35-shots` / `e33-shots` 2520×1577；交互两条 vs E39 参考 2522×1518），diff 全归 `diffGeometryChanged`；
  同几何两条：`compareCleanVsData` diff 14 全归 `diffContent`（页面态无白名单命中）、`compareInteractionCleanVsData` same 1 / diff 7 ⇒ `diffKnownNoise` **1 张**（`page-wb-menu.png`，干净 177,625 B / 有数据 179,513 B）/ `diffContent` **6 张**；顶层 `knownNoiseHit: true` / `knownNoiseHits` **1 条**。

**门禁基线只是对照列**：`out` / `gui` / `ecom` 三项的基线值写在报告里供人比对；
除非显式加 `--strict-baseline`，否则基线演进**不会**让本工具变砖。

---

## 六、跨机复现

1. **装同版本**。被测 exe 必须是同一版本；界面像素级差异会体现在 sha256 对照的 `diff` 列表里。
2. **装 Node ≥ 18**，把仓库拉到同一分支。
3. **跑离线自检**（秒级）：
   ```powershell
   node tools/e36-visual-audit-selftest.cjs     # 期望 PASS=380 FAIL=0（E51 基线），退出码 0
   ```
4. **跑一条命令**：
   ```powershell
   node tools/e36-visual-audit.cjs --exe "<本机安装件 ecclaw.exe 绝对路径>" --interaction
   ```
5. **对拍**：把本机 `<TMP>\e36-audit\` 整目录拷到另一台机，用 `--compare` / `--clean-ref` 指过去重跑，
   或直接用 `Get-FileHash` 逐张比：
   ```powershell
   Get-ChildItem <TMP>\e36-audit\e36-audit-data-shots\*.png | ForEach-Object {
     $n = $_.Name
     $p = "<对方目录>\$n"
     $a = (Get-FileHash $_.FullName -Algorithm SHA256).Hash
     if (Test-Path $p) {
       $b = (Get-FileHash $p -Algorithm SHA256).Hash
       if ($a -eq $b) { "SAME $n" } else { "DIFF $n" }
     } else { "ONLY-LOCAL $n" }
   }
   ```
6. **异机差异的正常来源**（不是缺陷）：字体渲染、窗口尺寸、系统主题、时钟（汇总区块里带时间戳）。

---

## 七、已知边界（如实记账）

- **肉眼判据不能被机器替代**。脚本只判「字节 / U+FFFD / 导航点中 / 视图激活 / 目标元素出现」；
  「中文无豆腐块 / 无乱码 / 无黑图 / 无布局塌陷 / 无控件重叠或截断」仍然要**逐张打开 PNG 用眼睛过**。
- **对话页恒为空态**：`openclaw` CLI 不在 PATH ⇒ 无内核产生消息；`api.chat.history` 仅内存 Map 不落盘 ⇒ 属环境缺口。
- **宿主事件「增量事件流」首屏恒空**：只读内存环形缓冲、启动时不由磁盘回填 ⇒ 有数据的只有「历史回放」「事件汇总」「落盘概况」三块。
- **不跑真站套件**：`phase3s` / `phase3q` 需要真实店铺凭据，本套件不涉及。
- **E35 夹具文件按铁律 23 守护**：E36 / E37 时期 E35 三文件一字未动；E41 起为补自动化确认框前置数据
  （运行历史 + 损坏脚本，夹具 13 → 15 项）按需改动 E35 夹具，并**同步更新**自检里 `E35_LOCKED` 的三文件 sha256
  登记（改夹具前先改这个值会直接自检失败；反过来绕过登记改夹具也失败）。
- **交互态只覆盖「能安全触发」的面**：凡是需要真实账号、真站点、真删除的交互不在本套件内；
  `automation-delete-confirm` 只点开确认框并**点「取消」**，不真删；`history-clear-data` 只打开弹窗并**点「取消」**，不真清数据；
  E41 的 `auto-history-clear-confirm` 只点开清空历史确认框并**点「取消」**（`auto-history-clear-cancel`），
  `auto-issue-delete-confirm` 只点开删除损坏脚本确认框并**点「取消」**（`auto-issue-delete-cancel`），都不落真删除。
- **交互态的 best-effort 一档不参与成败判定**：键盘投递不稳时它只记账、不判失败；
  读报告时要看 `interaction.bestEffort` 段，别把它当成「测过了」。
- **截图前滚入视野 ≠ 肉眼可见**：E38 起每态截图前会把目标元素 `scrollIntoView`，但排版遮挡 / 控件溢出仍只能逐张肉眼看。
- **像素尺寸是字节级对照的前提**：每张图记录 `width` / `height`，报告第五节有「图像像素尺寸」汇总行；
  跨轮 sha256 `same: 0` 时先比对这一行（窗口几何变 ⇒ 全部字节必然不同），别直接当内容回归。
- **几何降级提示是提示、不是结论（E42）**：`geometryMismatch: true` 只说明「本轮与参考的 PNG 尺寸集合不同，sha256 diff 主要由几何导致」；
  它既不写进 `problems`、也不改 `ok`，同几何下的内容差异（`diffGeometrySame`）仍需照常判读 / 逐张肉眼过目。
  「几何一致」仅按尺寸集合相等判，不检查布局；非 PNG 内容读不出尺寸时保守归 `diffGeometrySame`。
- **默认交互参考仍为 E39 产物（13 态 / 2522×1518）**：E42 / E43 都没有改默认参考目录（跨轮窗口几何不稳定，改默认属口径裁决）；
  要跟 E41 产物（15 态 / 2520×1577）或 E42 产物（15 态 / 2522×1518）对拍，显式传 `--interaction-data-ref` / `--interaction-clean-ref`。
- **已知噪声白名单是提示、不是结论（E43 · E51 改称）**：`knownNoiseHit: true` 只说明「命中的同几何 diff 文件登记为已知噪声」，它既不写进 `problems`、也不改 `ok`；
  白名单只按**文件名**匹配（目前**六项**：`page-wb-menu.png` 工作台时钟 · `page-packages.png` 包页动态端口号，E47 追加 · `page-desktop.png` 桌面首页问候语/时钟/日期星期，E48 追加 · `page-automation-editor.png` · `page-automation-editor-invalid.png` 自动化编辑器用户数据目录路径串，E55 追加 · `page-packages-probe.png` 平台包探针页夹具数据差，E56 追加；E58 起 5 张纯状态条页已移出白名单，由状态条矩形掩膜默认接管），不做像素级判定 ⇒ 若该页出现非时钟/非端口/非状态条/非路径串/非夹具数据类的内容回归（布局塌陷 / 控件截断 / 乱码），
  机械对照会照样把它归进 `diffKnownNoise`，仍需逐张肉眼过目；白名单不覆盖几何变化（几何变了仍归 `diffGeometryChanged`）。
- **E60 追补（区域掩膜）**：KNOWN_NOISE 保留 6 键中 5 键不再「按文件名整页一刀切」—— 在声明几何 2522×1357 下要求差异像素**全部**落在声明矩形区域并集内才归 `diffKnownNoise`，任一像素落在区域外即落回 `diffContent`（记 `knownNoiseRegionMask.escaped`）；`page-packages-probe.png` 保持整页白名单；尺寸不符 / 解码失败（无法像素验证）退化为整页白名单并记账（`fallback` / `skipped`）；详见 §二十一。

---

## 八、退出码

| 退出码 | 含义 |
|---|---|
| 0 | 全部通过（`ok: true`） |
| 1 | 有问题（`problems` 非空）—— 看报告**第六节「问题清单」** |
| 2 | 起步失败（例如 exe 不存在） |

报告第三节以后是给人看的；机器请直接读 `e36-visual-audit.json`。

---

## 九、窗口几何探针与尺寸成因（E44）

**为什么有这一节**：E40 → E41 → E42 → E43 四轮端到端实跑的截图尺寸在 `2522×1518` / `2520×1577` / `2522×1357` 之间漂移（同一 exe），E42 只能提示「几何不一致 ⇒ sha256 diff 降级」，说不清尺寸为什么变。E44 起每个取证分组的隔离实例启动后**采集一次渲染侧几何**，把尺寸成因写进报告。

**采集字段（只读 · 渲染侧 CDP evaluate，不碰 OS、不写 PowerShell 字面量捕获）**：
`inner` / `outer`（innerWidth/Height · outerWidth/Height）· `screenXY` · `dpr`（devicePixelRatio）·
`screen`（width/height/availWidth/availHeight/availLeft/availTop）· `docClient`（documentElement.clientWidth/Height）·
`visualViewport`（width/height/scale）· `ua`。
挂在两组取证报告上：`clean.geometryProbe` / `data.geometryProbe`（E35 `tools/e35-data-pageshots.cjs`）与 `interaction.clean.geometryProbe` / `interaction.data.geometryProbe`（E37 `tools/e37-interaction-shots.cjs`）。

**换算口径**（`summarizeGeometryProbe` / `collectGeometryProbes` / `summarizeGeometryCause`）：

- **PNG 像素 = round(visualViewport CSS × DPR)**；无 `visualViewport` 时退回 `ceil(inner × DPR)`。同时给出 `expectedPngFromInner` 作交叉校验。
- 例（本机 2026-12-26 实测）：内视口 `1441×775 CSS`、`visualViewport 1441.1428×775.4286`、`DPR 1.75` ⇒ 期望 PNG **2522×1357**；实测 **2522×1357** ⇒ `pngMatch: true`。
- **夹窗口判据**：内视口宽/高 ≥ 屏幕工作区 `availWidth/availHeight`（±1 CSS）⇒ 记 `widthClamped` / `heightClamped`。工作区高度不足时，系统把窗口裁到可用区域，视口高度 = 工作区高度，PNG 高度随之缩小（本轮：工作区 `1463×775` ⇒ 高被夹住；宽 `1463` 未夹）。
- 只认「屏幕工作区 / DPR / 视口」这些**外部环境事实**，不硬编码产品窗口请求尺寸。

**报告与 stdout 字段**：

| 字段 | 位置 | 含义 |
|---|---|---|
| `geometryProbes` | 报告顶层（数组） | 每个有探针的分组一条：`key` / `label` / `inner` / `screen` / `dpr` / `expectedPng` / `png` / `pngMatch` / `widthClamped` / `heightClamped` / `explanation` |
| `geometryCause` | 报告顶层（对象） | 合并说明：`available` / `dpr` / `inner` / `screen` / `expectedPng` / `pngMatch` / `widthClamped` / `heightClamped` / `consistent`（各分组探针是否一致）/ `explanation` |
| Markdown 第五节 | 「🪟 **几何成因（E44 窗口/屏幕/DPR 探针，只提示）**」 | 一行汇总 + 每分组一行明细（内视口 / 屏幕 / 工作区 / DPR / 期望与实测 PNG / 夹住与否） |
| stdout 摘要 | `geometryCause` / `geometryProbes` | 同上（机器可直接读） |

**判据边界**：

- 只提示：**不写 `problems`、不改 `ok`**，不判失败；屏幕分辨率/工作区/DPI 缩放/虚拟显示器（如 ToDesk 虚拟显示适配器）属外部环境，本工具**不改窗口、不禁用虚拟显示器**。
- 探针缺失（旧版工具或 CDP 取值失败）⇒ `geometryCause.available: false`，不报错、不失败；Markdown 不输出几何成因块。
- `consistent: false` 表示取证期间窗口/屏幕状态发生过变化（同一轮不同分组探针不一致），需人工排查外部显示变化。
- 「PNG 尺寸 = 视口 × DPR」是**派生关系**，不是跨轮尺寸稳定性的保证；跨轮尺寸仍可能随屏幕工作区/DPI/虚拟显示器变化。
- 机器判据 ≠ 肉眼观感验收，几何成因提示不替代逐张看图。

---

## 十、组内双探针与屏幕切换时序（E45）

**为什么有这一节**：E44 每个取证分组只在就绪时采**一次**探针，所以「有数据态」那一组组内屏幕从 3840×2160 切回 2560×1440 时（前 5 张 2520×1577 → 后 9 张 2520×1355）只能事后从 PNG 尺寸反推，报告里看不到组内中间发生了什么。E45 起每个分组在**首张前（before）**与**末张后（after）**各采一次几何探针，记录 UTC 时间戳，并在报告里给出探测时序与切换次数。

**采集（E35 / E37 同口径）**：
- `clean.geometryProbes` / `data.geometryProbes`（`tools/e35-data-pageshots.cjs`）与 `interaction.clean.geometryProbes` / `interaction.data.geometryProbes`（`tools/e37-interaction-shots.cjs`）：`[{ label:'before', at:<ISO>, probe:<同 E44 字段> }, { label:'after', at:<ISO>, probe:<...> }]`。
- 字段与 E44 的 `geometryProbe` 完全一致（只读渲染侧 evaluate）；**`geometryProbe` 旧字段保留**（= before 的那次），旧消费方不受影响。

**推导（`tools/e36-visual-audit.cjs` 新增纯函数）**：
- `geometrySig(probe)`：几何指纹 `inner.w|inner.h|screen.w|screen.h|screen.aw|screen.ah|dpr`，两探针指纹不同即视为「几何/屏幕变化」。
- `geometryLastPng(rep)`：取该分组**最后一条**带尺寸的截图作为末张 PNG 代表（首张仍由 `geometryRepPng` 取）。
- `uniqueScreenList(entries)`：把探针里出现过的「屏幕×工作区」组合去重并计数。
- `collectGeometryProbes(report)`：每组首点（before）对应该组**首张** PNG、末点（after）对应该组**末张** PNG；每条分组记录新增 `probes`（每次探针明细）· `before` · `after`（单探针旧报告为 `null`）· `changed`（组内指纹是否变）· `screenSet`（屏幕组合）。**旧报告只有单个 `geometryProbe` 时自动退回单点**（`probes` 长度 1、`changed: false`）。
- `summarizeGeometryCause(probes)`：`geometryCause` 新增 `probeCount` / `groupCount` / `screens`（去重屏幕组合与次数）· `timeline`（所有探针按分组顺序摊平，含 `group`/`label`/`at`/`screen`/`expectedPng`/`pngMatch`/`heightClamped`）· `switches`（相邻探针指纹变化处，记 `from` → `to` 的分组·标签·时间·屏幕·视口）· `changedGroups`（组内发生变化的分组）；`explanation` 追加「探针 N 次 / M 个分组 · 出现 K 种屏幕/工作区组合 · 检测到 S 次几何/屏幕切换 · 其中 C 个分组在取证中途发生几何变化」。`consistent` 改为按**全部探针**（包括组内两次）比较。

**报告与 stdout 新增**：
- Markdown 第五节「🪟 几何成因」明细行：组内发生变化的分组在行尾追加 `· ⚠ 组内几何在取证中途发生变化（首张与末张期望 PNG 不同）`；其下新增 `🕒 **探测时序（E45 组内双探针 · 只提示）**：分组·标签 HH:MM:SSZ 屏 … / 区 … ⇒ 期望 PNG …`（多条用「；」分隔）与 `🔀 **几何/屏幕切换**：S 次 —— 分组·标签→(分组·标签) 屏 A⇒B`（无切换则无此行）；第八节诚实口径补 E45 一行。
- stdout 摘要：每组 `changed` / `probeCount`；顶层 `geometryProbeCount` / `geometrySwitchCount`；`geometryCause` 内含 `timeline` / `switches` / `screens` / `changedGroups`。

**判据边界**：
- 仍然**只提示**：不写 `problems`、不改 `ok`、不改默认参考目录（仍 E39 13 态 / 2522×1518 与 `e35-shots` / `e33-shots` 2520×1577）。
- 组内「变化」只比几何指纹（视口 / 屏幕 / 工作区 / DPR），不比像素内容；`changed: true` 仅说明该组取证期间窗口/屏幕环境变过，不判失败。
- 两次探针之间（组内截图中段）发生的短暂切换若无 PNG 尺寸变化，时序上只能看到 before/after 两点相等，不会报告切换。
- 运行期产物仍只写 `C:\Temp\ecclaw-verify\`。

---

## 十一、端口噪声白名单扩展（E47）

**为什么有这一节**：E46 逐像素核验附带发现，`page-packages.png` 在同几何对照里的差异只有 **314 px**，bbox **x622–662 / y402–414**，3× 裁剪读出是**端口号文字变化**（如 `:59248` ↔ `:52753`），跨轮 e39↔e40（275 px）/ e40↔e42（290 px）/ e44↔e45（364 px）全部落在同一小块 ⇒ 属每轮动态端口号驱动的显示差异，当时未登记进 `KNOWN_NOISE`。E47 按 E43 时钟噪声白名单的既有口径把它补登记。

**改动（`tools/e36-visual-audit.cjs`）**：
- `KNOWN_NOISE` 新增 `'page-packages.png'`，原因写明「包页显示的本轮动态端口号随宿主端口分配变化（E46 逐像素定位到 x622–662 / y402–414 的端口文字，如 :59248 ↔ :52753），属环境驱动显示差异（每轮可能变）」。
- Markdown 白名单命中汇总块与第八节诚实口径措辞改为「时间/环境驱动显示（如工作台时钟、动态端口号）」；`usage()` 新增「口径（E47 端口噪声白名单扩展）」段（保留 E43 段原文）。
- 自测（`tools/e36-visual-audit-selftest.cjs`）新增第 16 组「E47 端口噪声白名单扩展」**+23 条**（基线 308 → **331**）：白名单两项 / 原因含端口与坐标 / `knownNoiseReason` / `compareDirs` 同几何两项都进 `diffKnownNoise` 而其余仍进 `diffContent` / 几何变化仍归 `diffGeometryChanged` 且不进噪声 / 完全相同归 `same` / `collectKnownNoiseHits` 计数 2 / Markdown 对照行与汇总块 / 诚实口径不写 `problems` 不改 `ok` / `usage` / 默认参考目录未改。

**判据边界（沿用 E43，一个未松）**：
- 仍然**只提示**：不写 `problems`、不改 `ok`、不改默认参考目录（E39 交互 13 态 / 2522×1518 与 `e35-shots` / `e33-shots` 2520×1577）。
- 白名单只在**同几何**分桶里剥离：两侧尺寸都读出且不同 ⇒ 仍归 `diffGeometryChanged`，白名单不遮蔽几何漂移。
- 白名单只按**文件名**匹配，不做像素级判定 ⇒ 若 `page-packages.png` 出现非端口类内容回归（布局塌陷 / 控件截断 / 乱码），机械对照仍会把它归 `diffKnownNoise`，仍需逐张肉眼过目。

**既有真实目录离线复核（`C:\Temp\ecclaw-verify\e47\classification.json`）**：同几何 4 对（e39⇄e42 干净 / e39⇄e42 有数据 / e40⇄e42 有数据 / e41⇄e45 有数据）`page-packages.png` 全部从 `diffContent` 移入 `diffKnownNoise`；异几何对 e44⇄e45 干净组 `diffKnownNoise` 为空、`page-packages.png` 仍归 `diffGeometryChanged`；其余内容差异（`page-automation.png` / `page-desktop.png`）仍留 `diffContent` 待判。
**附带观察（未改白名单）**：`page-desktop.png` 在全部同几何对照里都 diff（E48 已核验并登记，见 §十二）。
- 运行期产物仍只写 `C:\Temp\ecclaw-verify\`。

---

## 十二、桌面首页时钟噪声扩展（E48）

**为什么有这一节**：E47 附带观察指出 `page-desktop.png` 在全部同几何对照里都 diff 但未登记。E48 用 E46 的逐像素差分脚本（`C:\Temp\ecclaw-verify\e46\pixel-diff.cjs`）对 8 组同几何对做实，差异点 100% 落在三条固定带：**y282–314 问候语**（`晚上好` ↔ `上午好`）· **y402–425 时钟**（`22:05` ↔ `09:17`）· **y450–468 日期星期**（`12月25日 星期五` ↔ `12月26日 星期六`），bbox 最大 x137–292 / y282–468，整图除此区无红点 ⇒ 属时间驱动显示差异、每轮必变，按 E43 / E47 既有口径补登记进 `KNOWN_NOISE`。

**逐像素实测（8 组同几何对，`C:\Temp\ecclaw-verify\e48\out\`）**：
- 2522×1518 窗口：e39clean⇄e42clean diffPx **2,657**（0.0694%，3 带 1343·1017·297）· e39data⇄e42data **2,699**（3 带 1343·1059·297）· e40clean⇄e42clean **2,435**（3 带 1343·795·297）· e40data⇄e42data **2,140**（3 带 1343·500·297）· 同日的 e39data⇄e40data **559**（1 带，只时钟分钟段 y402–425）。
- 2520×1577 窗口：e41clean⇄e45clean **2,429**（2 带 1467·962）· e41data⇄e45data **2,511**（2 带 1467·1044）· e44data⇄e45data **1,811**（2 带 1343·468）。
- 肉眼读图（e39clean ⇄ e42clean 三张带裁剪 + diff-map）：只此三条带变化，无布局塌陷 / 控件偏移。

**改动（`tools/e36-visual-audit.cjs`）**：
- `KNOWN_NOISE` 新增 `'page-desktop.png'`，原因写明三条带坐标与示例值。
- 诚实口径措辞改为「已知时间噪声白名单（E43 / E47 / E48）…（如工作台时钟、桌面首页时钟、动态端口号）」；`usage()` 新增「口径（E48 桌面首页时钟噪声白名单扩展）」段（E43 / E47 段原文保留）。
- 自测（`tools/e36-visual-audit-selftest.cjs`）新增第 17 组「E48 桌面首页时钟噪声白名单扩展」**+23 条**（基线 331 → **354**）；E47 组「白名单恰好两项」期望同步放宽为三项（追加 `page-desktop.png`）。

**真实目录离线复核（`C:\Temp\ecclaw-verify\e48\classification.json`）**：
- 同几何 8 对（e39 / e40 / e42 交叉、e41 ⇄ e45）：`diffKnownNoise` 全部含 `page-desktop.png` 与 `page-packages.png`；`diffContent` 只剩 e39 / e40 有数据态 ⇄ e42 有数据态的 `page-automation.png`。
- e44data ⇄ e45data 异几何：`diffKnownNoise` 2 张，`diffContent` 空；e44clean ⇄ e45clean 异几何：diff 14 全归 `diffGeometryChanged`，`diffKnownNoise` 空、`diffContent` 空。

**判据边界（沿用 E43 / E47，一个未松）**：
- 仍然**只提示**：不写 `problems`、不改 `ok`、不改默认参考目录（E39 交互 13 态 / 2522×1518 与 `e35-shots` / `e33-shots` 2520×1577）。
- 白名单只在**同几何**分桶里剥离：两侧尺寸都读出且不同 ⇒ 仍归 `diffGeometryChanged`，白名单不遮蔽几何漂移。
- 白名单只按**文件名**匹配，不做像素级判定 ⇒ 若 `page-desktop.png` 出现非时间类内容回归（布局塌陷 / 控件截断 / 乱码），机械对照仍会把它归 `diffKnownNoise`，仍需逐张肉眼过目。
- 端到端 `--interaction` 本轮未重跑（纯白名单登记，离线真实目录复核已覆盖）；如需确认报告渲染，下一棒可选择性重跑。
- 运行期产物仍只写 `C:\Temp\ecclaw-verify\`。

---

## 十三、端到端复跑验证（E49）

**为什么有这一节**：E43 / E47 / E48 三次白名单扩展都只做了离线验证（自测夹具 + 既有真实截图目录离线复核），三项白名单从未在真实端到端报告里一起跑过。E49 用已安装的 `ecclaw.exe` 跑了一遍完整 `--interaction`，核对真实报告。

- **运行**：`node tools/e36-visual-audit.cjs --exe "<已安装 ecclaw.exe>" --interaction --out C:\Temp\ecclaw-verify\e49-audit`，`2026-12-26T12:54:49Z → 13:00:19Z`（约 5 分 30 秒），退出码 0，产物 JSON 121,859 B / `.md` 14,668 B，51 张 PNG 全部 `2522×1357`。
- **结果**：`ok: true` / `problems: []` / `error: ""`；内嵌门禁 out **99/0** · gui **219/0** · ecom **1574/0/3**；几何 `inner 1441×775 · screen 1463×823 · 工作区 1463×775 · dpr 1.75` ⇒ 期望/实测 PNG 2522×1357（`pngMatch: true`，`heightClamped: true`）；8 次探针 `consistent: true`、`switches: []`。
- **`knownNoiseHit: true` / `knownNoiseHits: 2`**：
  - `compareCleanVsData`：`diffKnownNoise` = [`page-desktop.png`, `page-packages.png`]（E48 新登记文件首次在真实报告命中）· `diffContent` 12 张；
  - `compareInteractionCleanVsData`：`diffKnownNoise` = [`page-wb-menu.png`] · `diffContent` 6 张；
  - 其余四条（含四条几何不一致对照）`knownNoise` 全 0，几何变化全归 `diffGeometryChanged`。
- **Markdown 渲染**：对照行尾 `⏱ **已知时间噪声** 2 张（白名单：page-desktop.png · page-packages.png，不作内容回归）` / `1 张（…页面…）`；汇总块两条命中；第八节诚实口径列出三项（`page-wb-menu.png · page-packages.png · page-desktop.png`）并声明不写 `problems`、不改 `ok`。
- **判据边界**：同 E43 / E47 / E48（只提示、不改 `ok`、不改默认参考目录、几何变化优先归 `diffGeometryChanged`）；端到端实跑不参与门禁计数；`diffContent` 12 + 6 张仍待人工判读。
- 运行期产物仍只写 `C:\Temp\ecclaw-verify\`。

---

## 十四、已知噪声文案修订 + 底部状态条噪声登记（E51）

**为什么有这一节**：E50 对 E49 的 51 张 PNG 逐张复验后，在像素层面证出两件事 ——（F1）白名单三页在 Markdown 里称「已知时间噪声」，但 `page-desktop` / `page-wb-menu` 约 90% 差异其实是底部状态条（`y1330..1349 × x259..526`，2,431 px：「模型 未设置 ↔ demo-chat-8b」「文件库 0 项 ↔ 2 项」），时钟只占 8.5% / 9.7%；`page-packages` 9 簇无时钟簇；（F2）仍归 `diffContent` 的 5 页（`page-chat` / `page-help` / `page-chat-side` / `page-help-search` / `page-settings-search`）唯一差异就是与白名单同 bbox 的状态条。E51 按推荐方案修文案 + 补登记。

- **改动**：`tools/e36-visual-audit.cjs` —— 文案统一「已知噪声（时间 / 夹具状态）」/ 汇总块「已知噪声白名单命中」/ 诚实口径「已知噪声白名单（E43 / E47 / E48 / E51）」并写明底部状态条；`KNOWN_NOISE` 追加 5 页状态条噪声（原因含 E50 坐标与 2,431 px），键 3 → **8**；`usage()` 新增「口径（E51 已知噪声文案修订 + 状态条噪声登记）」段（E43 / E47 / E48 段标题原文保留）。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 18 组 **+26 条**（基线 354 → **380**）；第 13 / 16 / 17 组断言同步新文案与八项键（条数不变）。
- **离线真实目录复核**（`C:\Temp\ecclaw-verify\e51\verify-classification.cjs` → `classification.json`）：`e49-clean_vs_e49-data` known 2 → **4**（+`page-chat.png` / `page-help.png`）、content 12 → 10；`e49-iclean_vs_e49-idata` known 1 → **4**（+`page-chat-side.png` / `page-help-search.png` / `page-settings-search.png`）、content 6 → 3；跨轮同几何 8 对与 E48 分类一致；异几何 4 对仍全归 `diffGeometryChanged`、known 0。
- **判据边界（沿用 E43 / E47 / E48，一个未松）**：只提示、不写 `problems`、不改 `ok`、不改默认参考目录；几何变化仍优先归 `diffGeometryChanged`；白名单只按文件名匹配，非像素级判定，机器判据 ≠ 肉眼观感。
- **未做**：端到端 `--interaction` 未重跑（新文案真实渲染待 E52 复跑确认）；F3 路径串噪声 / F4 状态条矩形未处理；未 commit / 未 push。


---

## 十五、端到端重跑验证 E51 新文案（E52）

**为什么有这一节**：E51 改了 Markdown 文案（「已知噪声（时间 / 夹具状态）」）并把 `KNOWN_NOISE` 扩到八项，但只做了离线自测（380/0）与既有真实截图目录离线复核；新文案与八项白名单从未在真实端到端报告里渲染过。E52 用已安装的 `ecclaw.exe` 跑了一遍完整 `--interaction` 取证，核对真实报告。

- **运行**：`node tools/e36-visual-audit.cjs --exe "<已安装 ecclaw.exe>" --interaction --out C:\Temp\ecclaw-verify\e52-audit`，`2026-12-26T13:53:50Z → 13:59:39Z`（约 5 分 49 秒），退出码 0；产物 JSON 124,064 B / `.md` 15,154 B，51 张 PNG 全部 `2522×1357`。
- **结果**：`ok: true` / `problems: []` / `error: ""`；内嵌门禁 out **99/0/0** · gui **219/0/0** · ecom **1574/0/3**（`exitCode: 0`、`baselineMatch: true`）；几何 `inner 1441×775 · screen 1463×823 · 工作区 1463×775 · dpr 1.75` ⇒ 期望/实测 PNG 2522×1357（`pngMatch: true`，`heightClamped: true`）；8 探针、`geometrySwitchCount: 0`。
- **`knownNoiseHit: true` / `knownNoiseHits: 2`**：
  - `compareCleanVsData`（同几何）：same 0 · diff 14 · `diffKnownNoise` = [`page-chat.png`, `page-desktop.png`, `page-help.png`, `page-packages.png`]（**4 张**，E51 前为 2）· `diffContent` **10 张**（E51 前为 12）；
  - `compareInteractionCleanVsData`（同几何）：same 1 · diff 7 · `diffKnownNoise` = [`page-chat-side.png`, `page-help-search.png`, `page-settings-search.png`, `page-wb-menu.png`]（**4 张**，E51 前为 1）· `diffContent` **3 张**（E51 前为 6）；
  - 其余四条（均为几何不一致对照）diff 全归 `diffGeometryChanged`、known 0 / content 0。
- **Markdown 渲染**：对照行尾 `⏱ **已知噪声（时间 / 夹具状态）** 4 张（白名单：…，不作内容回归）`（两条）；明细行 `⏱ 已知噪声（时间 / 夹具状态）（白名单，不作内容回归）`；汇总块 `⏱ **已知噪声白名单命中**（E43 / E47 / E48 / E51…）` 两条；第八节诚实口径列出八项并声明不写 `problems`、不改 `ok`；全文「已知时间噪声」出现 **0 次**。
- **判据边界**：同 E43 / E47 / E48 / E51（只提示、不改 `ok`、不改默认参考目录、几何变化优先归 `diffGeometryChanged`）；端到端实跑不参与门禁计数；`diffContent` 10 + 3 张仍待人工判读。

---

## 十六、自动化编辑器路径串噪声登记（E55）

**为什么有这一节**：E50 逐张复验时发现（F3）交互态 `page-automation-editor.png` / `page-automation-editor-invalid.png` 在干净⇄有数据对照里唯一差异是对话框「保存后会写到本地脚本目录」显示的用户数据目录路径串（`…clean-userdata\automation-scripts` ↔ `…data-userdata\automation-scripts`，3,096 px，bbox `y124..144 × x1228..1546`，E50 逐像素定位）。E55 按 E43 / E47 / E48 / E51 既有文件名白名单口径补登记。

- **改动**：`tools/e36-visual-audit.cjs` —— `KNOWN_NOISE` 追加两页（原因含 E50 坐标与 3,096 px），键 8 → **10**；诚实口径前缀改「（E43 / E47 / E48 / E51 / E55）」并补「自动化编辑器用户数据目录路径串」示例；`usage()` 新增「口径（E55 自动化编辑器路径串噪声登记）」段（E43 / E47 / E48 / E51 段原文保留）；判据 / 文案模板 / 参考目录零改动。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 19 组 **+21 条**（380 → **401 / 0**）；第 16 / 17 / 18 组键期望 8 → 10，三组诚实口径逐字串同步为十项 + 路径串示例（第 18 组夹具仍 8 页，故 8 张计数断言不变）。
- **离线真实目录复核**（`C:\Temp\ecclaw-verify\e55\verify.cjs` → `classification.json`）：`e52-iclean_vs_e52-idata` known 4 → **6**（+`page-automation-editor-invalid.png` / `page-automation-editor.png`）、content 3 → **1**（仅 `page-packages-probe.png`）；`e52-clean_vs_e52-data` known 4 / content 10 不变。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e55-audit\`）：`ok: true` / `knownNoiseHit: true` / `knownNoiseHits: 2`；`compareCleanVsData` known 4 / content 10；`compareInteractionCleanVsData` known 6 / content 1（仅 `page-packages-probe.png`）；内嵌门禁 out 99/0/0 · gui 219/0/0 · ecom 1574/0/3（`baselineMatch: true`）；51 张 PNG 2522×1357。
- **判据边界（沿用 E43 / E47 / E48 / E51，一个未松）**：只提示、不写 `problems`、不改 `ok`、不改默认参考目录；几何变化仍优先归 `diffGeometryChanged`；白名单只按文件名匹配，这两页若出现真实内容回归也会归 `diffKnownNoise`，仍需逐张肉眼过目。
- **未做**：F4 状态条矩形；未 commit / 未 push。

---

## 十七、平台包探针页夹具数据差噪声登记（E56 · 追补节）

> 本节为 E56 追补：E56 当轮更新了头部阶段列表与白名单计数（键 10 → 11），未落本节原文；完整内容见 [`ec-56-report.md`](./ec-56-report.md)。

- **改动**：`tools/e36-visual-audit.cjs` —— `KNOWN_NOISE` 追加 `page-packages-probe.png`（夹具安装 2 个本地演示平台包 ⇒ 列表 6 → 8、卡片网格重排、探测提示「runtime 未导出平台包对象」、另含底部状态条；整页差异 274,354 px / 8.017% / 63 簇），键 10 → **11**；诚实口径前缀补 E56、示例补「平台包探针页夹具数据差」；`usage()` 新增 E56 段。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 20 组 22 条（401 → **423 / 0**）；`e35` **102 / 0**。
- **端到端**（`C:\Temp\ecclaw-verify\e56-audit\`）：`ok: true` / `knownNoiseHit: true` / `knownNoiseHits: 2`；交互 known **7** / content **0**；干净 known 4 / content 10。
- **边界**：整页登记（8.017%）为本白名单覆盖面最大一页 ⇒ 该页未来任何同几何变化仍会归 `diffKnownNoise`，仍需逐张肉眼过目；只提示、不写 `problems`、不改 `ok`、不改默认参考目录。

---

## 十八、状态条矩形可选判定口径（E57）

> **E58 追补**：自 E58 起掩膜默认开启（`--no-status-bar-mask` 关闭），5 张纯状态条页已移出 `KNOWN_NOISE`、由掩膜接管；见 §十九。

**为什么有这一节**：E50 §六 / §七 把底部状态条差异列为 F4 遗留——状态条 bbox 固定 `y1330–1349 × x259–526`（**2,431 px**），若某页**唯一**差异就在这里，按 E56 口径只能整页登记进 `KNOWN_NOISE`（按文件名一刀切）。E57 把 F4 做成**可选判定口径**：`--status-bar-mask`（**默认关闭**）。

- **开关**：`node tools/e36-visual-audit.cjs --exe <安装件> --interaction --status-bar-mask --out C:\Temp\ecclaw-verify\e57-audit`。不带开关时行为与 E56 逐字一致。
- **判定口径**：仅在**同几何 diff**页上用**纯 JS PNG 解码**（`node:zlib` 内置 + 反滤波 0–4，零新增依赖）按矩形 `y1330–1349 × x259–526`（闭区间，四角算内）掩膜统计；`diffPixels > 0 && outsidePixels === 0` ⇒ 记入新分桶 `diffStatusBarNoise`（从 `diffContent` 移出），报告只提示。
- **优先顺序（零回归）**：几何变化 → `diffGeometryChanged`；同几何 → **白名单优先**（`diffKnownNoise`）；否则 → 开掩膜时解码判定；解码失败（非 8-bit RGB/RGBA 非隔行 / 截断 / 假 PNG 头）⇒ 记 `statusBarMask.skipped` 且仍留 `diffContent`，不抛异常、不静默算噪声。
- **输出面**：报告 JSON 顶层 `statusBarMaskEnabled / statusBarMaskHit / statusBarMaskHits`，六条对照各加 `diffStatusBarNoise` 与 `statusBarMask{enabled,rect,scanned,details,skipped}`；Markdown 对照行尾 `▭ **状态条矩形噪声（E57 可选口径）** N 张`、明细行、汇总块 `▭ **状态条矩形噪声命中**（E57 可选口径 …）`、§八诚实口径新增一行；stdout 摘要同步。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21 组 **+45 条**（423 → **468 / 0**）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e57\verify.cjs` → `verify-result.json`，断言 99 / 0）：
  - 既有分桶零回归：E56 产物开 / 关掩膜逐项一致（干净 known 4 / content 10 / bar 0 / scanned 10；交互 known 7 / content 0 / bar 0 / scanned 0；其余四条几何变化对照 scanned 0）。
  - 纯矩形掩膜独立分类（绕过白名单）：同几何 diff **21 张** → **5 张**差异全在矩形内（`page-chat.png` · `page-help.png` · `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`，各恰 2,431 px、outside 0），其余 16 张均在矩形外另有时钟 / 端口 / 路径串 / 夹具数据差 ⇒ 零误判。
  - 真实数据开掩膜（白名单优先）：因这 5 张已全在白名单 ⇒ `diffStatusBarNoise` 0、`scanned` 10（干净对照）/ 0（交互对照），既有分桶不变。
- **价值**：口径本身在真实截图上有效（5 张纯状态条页 100% 识别、零误判）；当前数据下命中 0 是因白名单先行覆盖，未来新增的「非白名单、同几何、差异全在状态条矩形内」页会直接归 `diffStatusBarNoise` 提示，不必再往 `KNOWN_NOISE` 添键。
- **判据边界（一个未松）**：只提示、不写 `problems`、不改 `ok`、不改默认参考目录；几何变化仍优先归 `diffGeometryChanged`；矩形坐标为闭区间，屏幕 / DPR 改变致状态条位移时需重核矩形；未跑 L1 全量 / 未跑真站套件 / 未出包；未 commit / 未 push。

---

## 十九、白名单瘦身 + 状态条矩形掩膜默认接管（E58）

**为什么有这一节**：E57 把 F4 做成可选口径（`--status-bar-mask`，默认关闭）后，5 张纯状态条页仍在 `KNOWN_NOISE` 里 ⇒ 掩膜不参与（白名单优先）、命中 0，且白名单「按文件名一刀切整页」的代价对它们仍在。E58 按 E57 报告 §七.3 的裁决：把这 5 张移出白名单，掩膜改为默认开启。

- **白名单瘦身（键 11 → 6）**：`KNOWN_NOISE` 删除 5 张纯状态条页（`page-chat.png` · `page-help.png` · `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`），现保留六项：`page-wb-menu.png` · `page-packages.png` · `page-desktop.png` · `page-automation-editor.png` · `page-automation-editor-invalid.png` · `page-packages-probe.png`（均仍含非状态条差异：时钟 / 动态端口 / 问候语 / 路径串 / 夹具数据差）。
- **掩膜默认开启**：CLI 不带开关即开启（`--no-status-bar-mask` 关闭）；库层 `runVisualAudit` 亦默认开启（`o.statusBarMask === undefined ? true : Boolean(o.statusBarMask)`）；`--status-bar-mask` 保留为兼容写法（可省略）。
- **分桶顺序不变**：几何变化 → 白名单 → 掩膜 → `diffContent`（白名单仍优先）；5 张移出白名单后在同几何 diff 中由掩膜判定，差异全在矩形 `y1330–1349 × x259–526`（闭区间，2,431 px）内 ⇒ 归 `diffStatusBarNoise`；矩形外有任一像素 ⇒ 仍留 `diffContent`（对这 5 页比整页白名单更严格）。
- **输出面**：Markdown 对照行尾 `▭ **状态条矩形噪声（E57 口径，E58 起默认开启）** N 张`、明细行、汇总块 `▭ **状态条矩形噪声命中**（E57 口径，E58 起默认开启，`--no-status-bar-mask` 可关闭：…）`、§八诚实口径白名单行尾追加「E58 已将 5 张纯状态条页（…）移出白名单、改由状态条矩形掩膜接管」+ 掩膜行改「（E57 引入，E58 起默认开启，可用 `--no-status-bar-mask` 关闭）」；`usage()` 新增 E58 段。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 第 18 组按新事实整体重写、第 21 组夹具换成 `page-wb-menu.png` 并追加 21.8 真实 PNG 夹具（5 张已移交页关掩膜落 `diffContent` / 开掩膜进 `diffStatusBarNoise` / 白名单优先 / 矩形外仍留 `diffContent` / details 6 条各 2,431 px 全在内），自测 468 → **480 / 0**；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e58\verify.cjs` → `verify-result.json`，断言 **74 / 0**）：E58 实跑重算开 / 关掩膜（干净 开 known 2 / bar 2 / content 10 / scanned 12；关 known 2 / content 12 / bar 0；交互 开 known 4 / bar 3 / content 0 / scanned 3；关 known 4 / content 3 / bar 0）；E57 旧产物交叉（同截图对）：干净 known 4 → 2 + bar 2、content 10 不变；交互 known 7 → 4 + bar 3、content 0 不变；`diffStatusBarNoise` 全部 withinRect、outside 0；`diffKnownNoise` 全属现行 6 键。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e58-audit\`，不带 `--status-bar-mask`）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`（覆盖 5 张：干净 `page-chat.png` · `page-help.png`；交互 `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`，各 2,431 px 全在矩形内）；干净 known 2 / bar 2 / content 10；交互 same 1 / known 4 / bar 3 / content 0；其余四条几何不一致对照全归 `diffGeometryChanged`（14 / 11 / 13 / 8）；内嵌门禁 out 99/0/0 · gui 219/0/0 · ecom 1574/0/3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357。
- **判据边界（一个未松）**：只提示、不写 `problems`、不改 `ok`、不改默认参考目录；解码失败仍记 skipped 留 `diffContent`；矩形闭区间，屏幕 / DPR 改变致状态条位移时需重核矩形；保留的 6 键仍是整页白名单；未跑 L1 全量 / 未跑真站套件 / 未出包；未 commit / 未 push。

## 二十、`--no-status-bar-mask` 端到端实跑复核（E59）

> 日期：2026-12-27 · 批次：E59 顺延批次 · 性质：**纯验证轮**（零工具改动 / 零自测断言改动 / 零产品代码改动 / 零新增 npm 依赖）· 报告：`ec-59-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §八十一

- **目标**：补齐 E58 新增关闭开关 `--no-status-bar-mask` 的界面实跑证据；E58 报告 §七.3 预测关掩膜后干净 known 2 / content 12 / bar 0、交互 known 4 / content 3 / bar 0、`statusBarMaskEnabled: false`。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e59-audit\`，命令 `--interaction --no-status-bar-mask`；`2026-12-26T23:59:49.717Z → 2026-12-27T00:05:20.979Z` 约 5 分 31 秒，退出码 0）：`ok: true` / `problems: []` / `error: ""` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `statusBarMaskEnabled: false` / `statusBarMaskHit: false` / `statusBarMaskHits: []`；干净 known 2 / content 12 / bar 0（`diffContent` 新增 `page-chat.png` · `page-help.png`）；交互 same 1 / known 4 / content 3 / bar 0 / 仅对方有 7（`diffContent` 新增 `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）；每条对照 `statusBarMask = {enabled:false, rect:{x0:259,x1:526,y0:1330,y1:1349}, scanned:0, details:[], skipped:[]}`，`diffStatusBarNoise` 全 0；其余四条几何不一致对照 14 / 11 / 13 / 8；内嵌门禁 out 99/0/0 · gui 219/0/0 · ecom 1574/0/3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357。
- **离线复核**（`C:\Temp\ecclaw-verify\e59\verify.cjs` 14,350 B / `C59BE4A3E8461D62` → `verify-result.json` 44,772 B / `667FEA6D3E1D7F28`，断言 **119 / 0**）：六条对照分桶自洽 + 指定期望；与 E58 同截图对交叉 —— 干净 known 2 一致、内容 12 = E58(content 10 ∪ bar 2)；交互 same 1 / known 4 一致、内容 3 = E58(content 0 ∪ bar 3)；新增进 content 的 5 页全属 E58 已移交页；对 e59 目录离线重算开掩膜复得 E58 分桶（干净 known 2 / bar 2 / content 10 / scanned 12；交互 known 4 / bar 3 / content 0 / scanned 3，各 withinRect / outside 0 / 2,431 px）；磁盘 Markdown == `renderMarkdown`（10,952 字符），掩膜命中文案 0 出现，诚实口径三句仍在。
- **判据边界**：关掩膜时 5 张已移交页落 `diffContent` 属设计预期（白名单已不含它们，非 E56 逐字行为）；本轮只实跑关掩膜路径，默认开掩膜界面证据仍以 E58 为准；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 二十一、已知噪声白名单区域掩膜（E60）

> 日期：2026-12-27 · 批次：E60 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：`ec-60-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §八十二

- **为什么有这一节**：E58 把白名单瘦身到 6 键后，这 6 键仍是「按文件名整页白名单」——命中即整页归 `diffKnownNoise`，页面别处若有真实内容回归也会被掩盖。E60 逐像素复核 6 键差异足迹，把可定位的 5 键改为**区域掩膜**（不改变键集合）。
- **区域声明（`KNOWN_NOISE_REGIONS`，含端点，坐标系 2522×1357）**：`page-wb-menu.png` / `page-desktop.png` = 问候语 y282–314 × x136–203 · 时钟 y402–425 × x137–215 · 日期星期 y450–468 × x137–292 · 底部状态条 y1330–1349 × x259–526；`page-packages.png` = 端口号文字 y400–415 × x611–663 · 左侧包列表行带 y256–812 × x124–308 · 滚动条 y720–832 × x2496–2523 · 底部状态条；`page-automation-editor.png` / `page-automation-editor-invalid.png` = 用户数据目录路径串 y120–146 × x1226–1548；`page-packages-probe.png` = `null`（保持整页白名单，整页重排 274,354 px）。
- **判定口径**：仅在图像尺寸 == 声明几何 2522×1357 时做区域像素判定（先读 IHDR 头守卫，再纯 JS PNG 解码逐像素差分，零新增依赖）；差异像素全部落在区域并集内 ⇒ `diffKnownNoise`；任一像素落在区域外 ⇒ 落回 `diffContent` 并记 `knownNoiseRegionMask.escaped`（含 outsidePixels / outsideBbox）；尺寸不符或解码失败（无法像素验证）⇒ 退化为整页白名单并记 `fallback` / `skipped`（保持 E43–E59 旧行为，零回归）；分桶顺序不变：几何 → 白名单（区域掩膜）→ 状态条掩膜 → 内容。
- **输出面**：`compareDirs` 每份对照新增 `knownNoiseRegionMask = {geometry, scanned, protected, details[], escaped[], skipped[], fallback[], wholePage[]}`；报告顶层新增 `knownNoiseRegionEscaped` / `knownNoiseRegionEscapes`；stdout 六个 compare 各加 `knownNoiseRegionEscaped` 计数 + 顶层清单；Markdown 对照行尾/明细行/汇总块新增「已知噪声区域掩膜（E60）」与「已知噪声区域掩膜逃逸（E60）」；§八诚实口径新增 E60 段；`usage()` 新增「口径（E60 已知噪声白名单区域掩膜）」。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增 21.9 组 36 条（480 → **516 / 0**）；`e35` **102 / 0**。
- **离线复核**：E57–E59 三轮真实截图离线重扫 5 键全部 `withinRegions: true` / 区域外 0 px；过程中发现 `page-packages.png` 当前截图在 y794–806 × x130–168 有 215 px 逃逸 ⇒ 列表行带区域上界由 y788 放宽到 y812 后清零。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e60-audit\`，`2026-12-27T01:54:55.671Z → 2026-12-27T02:00:38.754Z` 约 5 分 43 秒，退出码 0）：`ok: true` / `problems: []` / `error: ""` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []`；干净态 known 2（page-desktop.png · page-packages.png，区域掩膜 2 张全 within、escaped 0）/ bar 2（page-chat.png · page-help.png）/ content 10；交互态 known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png 整页 · page-wb-menu.png，区域掩膜 3 张全 within）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357。
- **判据边界**：`page-packages-probe.png` 仍整页白名单；区域坐标只在声明几何 2522×1357 下有效（屏幕 / DPR / 窗口几何变化 ⇒ 退化为整页白名单，需重核区域）；区域掩膜不能识别「变化恰落在允许区域内」的内容回归；`--no-status-bar-mask` 不影响 E60 区域掩膜；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 二十二、已知噪声区域跨几何自适应（E61）

> 日期：2026-12-27 · 批次：E61 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：`ec-61-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §八十三

- **为什么有这一节**：E60 区域坐标硬编码在参考几何 2522×1357；而真实历史截图几何不止一种（同一 DPR 1.75 下窗口被工作区夹住）：2522×1357（E60 / E59）、2522×1518（E42）、2520×1577（E41 / E45）。高几何下 E60 的 known 页会退化为整页白名单（`fallback`），区域掩膜形同虚设。
- **锚点口径**：参考几何仍 2522×1357；新增几何家族 `KNOWN_NOISE_REGIONS_FAMILY = { minWidth: 2520, maxWidth: 2522, minHeight: 1355, maxHeight: 1577 }`；每区域带 `hx`（`'left'` / `'right'`）与 `vy`（`'top'` / `'bottom'`）——左 / 顶锚定保持原偏移，右锚定 `dx = 实际宽 − 2522`，底锚定 `dy = 实际高 − 1357`，下限夹 0、上限不夹，**参考几何下解析恒等**。滚动条改右锚定 + 垂直并集带 y720–1115（滚动位置随窗口高度漂移，非边缘锚定）；底部状态条底锚定；新增区域「演示平台包卡片行」x1221–2206 × y1446–1524（高几何 1518/1577 下才露出的数据态夹具两行带 y1448–1482 / y1501–1520，E60 在 1357 几何下看不到它）。
- **判定口径（`classifyNoiseRegions(bufA, bufB, regions, geometry?)`）**：显式传 `geometry` ⇒ 保持 E60 精确语义（不解析锚点）；缺省 ⇒ 尺寸 == 参考几何原样使用（`geometryAdapted: false`）、家族内非参考几何 ⇒ `resolveNoiseRegions` 解析后判定（`geometryAdapted: true`）、家族外 ⇒ `{ ok: false, reason: 'declared-geometry-mismatch' }`（沿用 E60 退化：整页白名单 + `fallback`）。分桶顺序、只提示不改 `ok`、不写 `problems`、不改默认参考目录、`--no-status-bar-mask` 不影响区域掩膜、`page-packages-probe.png` 整页白名单均不变。
- **输出面**：`knownNoiseRegionMask` 增 `family`（min/max）与 `adapted` 计数，details 每项增 `geometryAdapted`；`module.exports` 新增导出 `KNOWN_NOISE_REGIONS_FAMILY` / `isKnownNoiseFamilyGeometry` / `resolveNoiseRegion` / `resolveNoiseRegions`；Markdown §八诚实口径新增 E61 整行（E60 旧逐字串保留）；`usage()` 在 E60 与 E44 之间新增「口径（E61 已知噪声区域跨几何自适应）」段。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.10 组 **25 条**（516 → **541 / 0**）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e61\verify.cjs` → `verify.json`）：对 e60 / e42 / e41 / e45 四轮真实截图 8 对目录重算（2522×1357 / 2522×1518 / 2520×1577 三种几何）：e60（参考几何）adapted 0，known 2 / 4、bar 2 / 3、content 10 / 0 与 E60 基线一致；e42 与 e41 / e45 全部 `geometryAdapted: true`、escaped 0 / fallback 0 / skipped 0，known 2 / 4、content 12 / 3；过程中发现 2520×1577 下 page-packages.png 第二条差异带 y1501–1520 × x1236–2104（2308 px，数据态夹具第二行演示包）⇒「演示平台包卡片行」y1 由 1484 扩到 1524 后清零。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e61-audit\`，命令 `--interaction`；`2026-12-27T02:31:27.367Z → 02:37:35.091Z` 约 6 分 08 秒，退出码 0）：`ok: true` / `problems: []` / `error: ""` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；干净态 known 2（page-desktop.png diff 2716 = 时钟 285 + 底部状态条 2431；page-packages.png diff 18297 = 端口号 437 + 列表行带 13967 + 滚动条 1462 + 状态条 2431）/ bar 2 / content 10（掩膜 scanned 2 / protected 2 / adapted 0 / escaped 0）；交互态 known 4（两张编辑器各 3096、page-packages-probe.png 整页、page-wb-menu.png diff 2657 = 时钟 226 + 状态条 2431）/ bar 3 / content 0（掩膜 scanned 3 / protected 4 / adapted 0 / escaped 0）；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（13363 字符）。当轮几何为参考几何 ⇒ `adapted: 0`，跨几何路径由离线复核与自测覆盖。
- **判据边界**：家族外（宽 <2520 或 >2522、高 <1355 或 >1577，如 540×1360 / 2522×1578 / DPR 漂移）仍退化整页白名单并记 fallback；显式 geometry 保持精确语义；区域掩膜仍不能识别落在允许区域内的内容回归；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 二十三、状态条矩形掩膜跨几何自适应（E62）

> 日期：2026-12-27 · 批次：E62 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：`ec-62-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §八十四

- **为什么有这一节**：E61 让 `KNOWN_NOISE` 已知噪声区域跨几何自适应，但 E57 / E58 的底部状态条矩形掩膜（`STATUS_BAR_RECT = x259–526 × y1330–1349`）仍硬编码在参考几何 2522×1357；真实高几何（E42 2522×1518、E41 / E45 2520×1577）下纯状态条页的差异簇落在 y1491–1510 / y1550–1569，落在旧矩形之外 ⇒ 掩膜不命中，3 张纯状态条页（干净 `page-chat.png` / `page-help.png`，交互 `page-chat-side.png` / `page-help-search.png` / `page-settings-search.png`）掉进 `diffContent`（干净 content 12、交互 content 3，bar 0）。
- **锚点口径**：`STATUS_BAR_RECT_ANCHOR = { hx: 'left', vy: 'bottom' }`；`resolveStatusBarRect(geometry, rect, refGeometry)` 把基础矩形映射到实际几何：`hx:'left'` ⇒ x 不平移，`vy:'bottom'` ⇒ `dy = 实际高 − 1357`（下限夹 0、上限不夹），参考几何恒等；几何家族与参考几何复用 E61 的 `KNOWN_NOISE_REGIONS_FAMILY = {minWidth:2520,maxWidth:2522,minHeight:1355,maxHeight:1577}` / `KNOWN_NOISE_REGIONS_GEOMETRY`（2522×1357）。故 1518 ⇒ y1491–1510、1577 ⇒ y1550–1569（x 恒为 259–526）。
- **判定口径（`classifyStatusBarMask(bufA, bufB, rect, geometry)`）**：显式 `geometry` ⇒ 精确语义 + pngDimensions 守卫（缺 PNG 头 ⇒ `declared-geometry-mismatch` w0/h0；两图尺寸不等 ⇒ `geometry-mismatch`；与声明几何不等 ⇒ `declared-geometry-mismatch` 带实际宽高），不解析锚点；显式 `rect` ⇒ 精确矩形（E57 语义）；两者缺省（自动模式）⇒ 参考几何恒等（`geometryAdapted:false`）、家族内同几何非参考 ⇒ 解析后判定并记 `geometryAdapted:true`、尺寸不等 / 坏头 / 家族外 ⇒ 保持基础矩形（不 skipped、不退出）。只提示、不改 `ok`、不写 `problems`、不改默认参考目录、`--no-status-bar-mask` 语义不变。
- **输出面**：`statusBarMask` 增 `geometry` / `family` / `adapted` 计数，details 每项增 `geometryAdapted` 与 `rect`（生效矩形），`statusBarMask.rect` 仍登记基础矩形；`module.exports` 新增导出 `STATUS_BAR_RECT_ANCHOR` / `resolveStatusBarRect`；Markdown 非 adapted 文案**逐字不变**，adapted 时由 `barRectText` 写 `差异全落在按几何锚定解析的底部状态条矩形内（E62：y…–… × x…–…），只提示`，汇总块 adapted 行追加 `（E62 锚定矩形 y…–… × x…–…）`；§八 诚实口径新增 E62 整行（与 E61 行并列），`usage()` 在 E61 与 E44 之间新增「口径（E62 状态条矩形掩膜跨几何自适应）」段。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.11 组 **25 条**（541 → **566 / 0**）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e62\verify.cjs` → `verify.json`）：对 e60 / e42 / e41 / e45 四轮真实截图 8 对目录重算（2522×1357 / 2522×1518 / 2520×1577）：e60 `adapted 0`（known 2/4、bar 2/3、content 10/0，与 E61 基线逐项一致）；e42 / e41 / e45 `adapted` 干净 12/12、交互 3/3，`rect` y1491–1510 / y1550–1569 × x259–526，known 2/4、bar 2/3、content 10/0 —— 3 张纯状态条页全部归位 `diffStatusBarNoise`。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e62-audit\`，命令 `--interaction`；`2026-12-27T03:10:54.670Z → 03:16:31.198Z` 约 5 分 37 秒，墙钟 11:10:54 → 11:16:47 共 353 秒，退出码 0）：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；干净态 known 2（`page-desktop.png` · `page-packages.png`）/ bar 2（`page-chat.png` · `page-help.png`，各 2431 px 全在矩形内）/ content 10，掩膜 `scanned 12` / `adapted 0`；交互态 known 4（`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`）/ bar 3（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`，各 2431 px）/ content 0，掩膜 `scanned 3` / `adapted 0`；`statusBarMask` 登记 `geometry {width:2522,height:1357}` / `family {minWidth:2520,maxWidth:2522,minHeight:1355,maxHeight:1577}` / `adapted 0`、details 2 + 3 项 `geometryAdapted: false`；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3，三者 `baselineMatch: true`；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（13872 字符）；当轮几何为参考几何 ⇒ `adapted 0`、未触发 E62 锚定文案；跑后无 ecclaw 残留进程、9415 无孤儿连接。
- **判据边界**：家族外几何（宽 <2520 或 >2522、高 <1355 或 >1577，如 540×1360 / 2522×1578 / DPR 漂移）自动模式保持基础矩形；显式 geometry / rect 保持精确语义；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 二十四、状态条矩形掩膜退化可见性（E63）

> 日期：2026-12-27 · 批次：E63 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：`ec-63-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §八十五

- **为什么有这一节**：E62 让状态条矩形掩膜在已知几何家族（宽 2520–2522 × 高 1355–1577）内自适应；家族外（540×1360 旧合成夹具 / DPR 漂移 / 阈值外尺寸）自动模式仍按基础矩形判定，却**不留任何痕迹** —— 探针实测（`C:\Temp\ecclaw-verify\e63\probe.cjs`）5 个家族外几何全部 `geometryAdapted:false`、无 `fallback` 字段、Markdown 无提示，「参考几何无需适配」与「家族外掩膜其实不适用」在输出里无法区分。
- **记账口径**：新增 `STATUS_BAR_FALLBACK_REASON = 'geometry-outside-family'`；自动模式（未传显式 `rect` 且未传显式 `geometry`）下两图同几何、非参考几何、且不在 `KNOWN_NOISE_REGIONS_FAMILY` 内 ⇒ 仍按基础矩形 `STATUS_BAR_RECT` 判定，`classifyStatusBarMask` 返回 `geometryAdapted:false` / `geometryFallback:true` / `geometryFallbackReason:'geometry-outside-family'`；**不** skipped、**不**退出；分桶与 `ok` 不变。
- **输出面**：`statusBarMask` 增 `fallback: []`（每条 `{file,width,height,reason}`）；details 每项增 `geometryFallback: boolean`（沿用 `geometryAdapted` / `rect`）；`module.exports` 新增导出 `STATUS_BAR_FALLBACK_REASON`；Markdown 新增 `pushBarFallback`，`fallback` 非空时逐条追加 `  - ⚠ 状态条矩形掩膜未适配（E63：几何家族外，按基础矩形 y1330–1349 × x259–526 判定，只提示）：<file> <w>×<h> · …`（6 个对照处均接；`fallback` 为空时不输出，既有文案逐字不变）；§八 诚实口径新增 E63 整行，`usage()` 在 E62 与 E44 之间新增「口径（E63 状态条矩形掩膜退化可见性）」段。
- **不触发的场景**：家族内同几何（`geometryAdapted:true`）、参考几何（恒等）、显式 `rect`（E57 精确矩形）、显式 `geometry`（精确守卫）、尺寸不等 / 坏头（既有 `geometry-mismatch` / 解码失败 skipped）。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.12 组 **20 条**（566 → **586 / 0**）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e63\verify.cjs` → `verify.json`）：合成矩阵 10 几何 —— 5 个家族外（540×1360 · 2522×1354 · 2522×1578 · 2519×1357 · 2523×1357）`adapted=false` / `fallback=true` / `statusBarMask.fallback=1` / `bar=1` / Markdown 提示行 Y；家族内 2520×1355 · 2522×1518 · 2520×1577 与参考 2522×1357 `fallback=false`；8 对真实历史截图（e60 / e42 / e41 / e45）`fallback` 全 0，`adapted` 0/12（e60）与 12/12 · 3/3（e42 / e41 / e45），分桶与 E62 基线逐项一致。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e63-audit\`，命令 `--interaction`；`2026-12-27T03:33:56.394Z → 03:39:34.237Z` 约 5 分 38 秒，墙钟 11:33:56 → 11:39:50 共 355 秒，退出码 0）：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何 2522×1357（参考几何）⇒ `statusBarMask.adapted 0`、`fallback` 0、details `geometryFallback: false` ×12（干净）/ ×3（交互）；干净态 known 2 / bar 2（`page-chat.png` · `page-help.png`）/ content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（三者 `baselineMatch: true`）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（14247 字符），无未适配提示行（fallback 0），§八 含 E63 整行；跑后无 ecclaw 残留进程、9415 无孤儿连接。
- **判据边界**：家族外判定结果不变（仍基础矩形），只加可见性；显式 rect / 显式 geometry 不记 fallback；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 二十五、状态条矩形并入区域引擎（E64）

> 日期：2026-12-27 · 批次：E64 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：`ec-64-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §八十六

- **为什么有这一节**：E57 的状态条矩形掩膜（`STATUS_BAR_RECT` + `diffWithinRect` + `classifyStatusBarMask`）与 E60 / E61 的已知噪声区域掩膜（`KNOWN_NOISE_REGIONS` + `diffNoiseRegions` + `resolveNoiseRegions` + `classifyNoiseRegions`）两套并行至今：逐像素实现两份、几何解析两份、判定两份、开关两份（`--no-status-bar-mask` 可关、区域掩膜恒开）。E64 承接 E63 交接卡 §六 候选 4「把 `STATUS_BAR_RECT` / 状态条矩形并入区域集合」，评估三条路径并落「引擎层统一」。
- **裁决（引擎层统一，保值重构）**：`diffWithinRect(imgA, imgB, rect)` 改为委托区域引擎 `diffNoiseRegions(imgA, imgB, [{ name: '状态条', x0, x1, y0, y1 }])`（单区域），并把 `coveredPixels → insidePixels`、`withinRegions → withinRect` 投影回原字段；新增 `resolveStatusBarRegion(geometry, rect, refGeometry)` 以区域对象形式（`{name, x0, x1, y0, y1, hx, vy}`，含 `STATUS_BAR_RECT_ANCHOR`）返回解析后的状态条矩形，`resolveStatusBarRect` 改为它的 `{x0,x1,y0,y1}` 投影。改码前 11 例探针（10 合成 + 真实 e60 `page-chat.png`）证明两引擎单区域逐字段全等（`allEqual=true`），字段与 `null` 语义逐字不变。
- **不做的部分（判定级合并）**：不并入 `KNOWN_NOISE_REGIONS`、不改 `KNOWN_NOISE` 白名单、不新增「关闭区域掩膜」开关；`--no-status-bar-mask` 语义照旧、判定 `classifyStatusBarMask` / 分桶 / `ok` / Markdown 全部不变。理由见 `ec-64-report.md` §三（区域掩膜是对白名单的收紧而非可关噪声；合并会破坏 `KNOWN_NOISE` 长度断言与 known / bar 分桶语义）。
- **输出面**：`module.exports` 新增导出 `resolveStatusBarRegion`；§八 诚实口径新增 E64 整行，`usage()` 在 E63 口径块与 E44 之间新增「口径（E64 状态条矩形并入区域引擎）」3 行 + 空行。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.13 组 **14 条**（586 → **600 / 0**）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e64\verify64.cjs` → `verify.json`）：引擎等价 `engineEqual=true`（8 / 8，7 合成 + 1 真实）；`resolveStatusBarRegion` 区域对象 4 例（参考 / 缺参 1330–1349、2522×1518 → 1491–1510、2520×1577 → 1550–1569、自定义 `{1,2,10,20}`@2520×1577 → 230–240）与 `resolveStatusBarRect` 投影一致 `regionProjAll=true`；8 对真实历史截图（e60 / e42 / e41 / e45）`statusBarMask.adapted` 0/12 · 12/12 · 3/3、`fallback` 全 0、分桶 known 2/4、bar 2/3、content 10/0、区域 `fallback` / `escaped` 全 0，与 E63 基线逐项一致。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e64-audit\`，命令 `--interaction`；`2026-12-27T03:55:02.818Z → 2026-12-27T04:00:33.983Z` 约 5 分 31 秒，墙钟 2026-12-27 11:55:02 → 2026-12-27 12:00:50 共 348 秒，退出码 0）：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何 2522×1357（参考几何） ⇒ `statusBarMask.adapted 0`、`fallback` 0、details `geometryFallback: false` ×12（干净）/ ×3（交互）；干净态 known 2 / bar 2（`page-chat.png` · `page-help.png`）/ content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（14722 字符），无未适配提示行（fallback 0），§八 含 E64 整行；跑后无 ecclaw 残留进程、9415 无孤儿连接。
- **判据边界**：只统一引擎与几何解析，判定 / 开关 / 分桶 / Markdown 不变；判定级合并本轮不做；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 二十六、区域引擎共用方登记与关系图（E65）

> 日期：2026-12-27 · 批次：E65 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：`ec-65-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §八十七

- **为什么有这一节**：E64 把状态条矩形判定并入区域引擎后，两份掩膜共用同一套区域解析与逐像素差分；但共用关系只散落在报告与委托代码里 —— JSDoc 无共用方注记、没有可查登记表、usage 无关系说明，新增第三份掩膜时看不出该复用哪一层。E65（E64 交接卡 §六 候选 5）把共用关系登记化：注记 + 导出常量 + usage 关系图 + 自测断言。
- **共用关系（机器可读：`REGION_ENGINE_CONSUMERS`，两层冻结，条目 `{consumer, mask, since}`）**：
  - `resolveNoiseRegion`（锚点区域解析，E61）← `resolveNoiseRegions`（已知噪声区域掩膜，E60 / E61）· `resolveStatusBarRegion`（状态条矩形掩膜，E64）
  - `diffNoiseRegions`（逐像素差分，E60）← `classifyNoiseRegions`（已知噪声区域掩膜，E61）· `diffWithinRect`（状态条矩形掩膜，E57；E64 起委托）
- **关系图**：

  ```text
  KNOWN_NOISE_REGIONS ──resolveNoiseRegions────┐
                                               ├─→ resolveNoiseRegion（锚点解析）
  STATUS_BAR_RECT ────resolveStatusBarRegion───┘

  KNOWN_NOISE_REGIONS ──classifyNoiseRegions───┐
                                               ├─→ diffNoiseRegions（逐像素差分）
  STATUS_BAR_RECT ────diffWithinRect（委托）───┘
  ```

- **不改的部分**：判定、开关、分桶、`ok`、输出字段、Markdown 既有文案全部不变；E65 只登记共用关系。
- **输出面**：`module.exports` 新增导出 `REGION_ENGINE_CONSUMERS`；§八 诚实口径新增 E65 整行；`usage()` 在 E64 段与 E44 之间新增「口径（E65 区域引擎共用方）」3 行（口径 + 登记常量名 + 单行关系图）+ 空行。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.14 组 **14 条**（600 → **614 / 0**）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e65\verify65.cjs` → `verify.json`）：引擎等价 `engineEqual=true`（8 / 8）；区域投影 `regionProjectionAll=true`（4 / 4）；8 对真实历史截图与 E64 verify 基线**逐项相等** `realSameAsE64=8`（`sbAdapted` 0/12 与 12/12 · 3/3、`fallback` 全 0、known 2/4、bar 2/3、content 10/0）；E65 登记 `registryShape=true` / `callsMatch=true`（调用点 2 · 2）/ `notesOk=true` / `usageOk=true` / `caveatOk=true` / `typosOk=true`。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e65-audit\`，命令 `--interaction`；`2026-12-27T05:34:23.559Z → 2026-12-27T05:40:01.275Z` 约 5 分 38 秒，墙钟 2026-12-27 13:34:23 → 2026-12-27 13:40:17 共 354 秒，退出码 0）：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何 2522×1357（参考几何） ⇒ `statusBarMask.adapted 0`、`fallback` 0、details `geometryFallback: false` ×12（干净）/ ×3（交互）；干净态 known 2 / bar 2（`page-chat.png` · `page-help.png`）/ content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（14998 字符），无未适配提示行（fallback 0），§八 含 E65 整行；跑后无 ecclaw 残留进程、9415 无孤儿连接。
- **订正**：E64 报告与 §二十五 把 `classifyNoiseRegions` 误写成 `classifyKnownNoiseRegionMask` 共 3 处，本轮已改为 `classifyNoiseRegions`（工具侧从未有该错名）。
- **判据边界**：只登记共用关系，不改行为；「调用点数 == 登记数（2 · 2）」为静态源码计数断言，新增调用方未更新登记时 21.14 组转红；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 二十七、区域引擎调用点守卫（E66）

> 日期：2026-12-27 · 批次：E66 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：`ec-66-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §八十八

- **为什么有这一节**：E65 的 21.14 组只比「登记共用方数 == 调用点总数（2 · 2）」，不看调用点落在哪个函数 —— 新增第三个调用方同时又删掉旧调用时数量仍是 2 会漏检；且校验逻辑内嵌在自测里，不能对任意源码复用。E66（E65 交接卡 §六 候选 5）把这条守卫做成工具内可复用的纯函数。
- **`auditRegionEngineCallers(src)`（E66 新增导出）**：静态扫描源码文本 —— 按顶格 `function name(` 切段（顶格非 `function` 行复位 `(top-level)`），对 `REGION_ENGINE_CONSUMERS` 的每个引擎找 `engine + '('` 的调用行（排除定义行与 `//` `*` `/*` 注释行），归属到所在顶层函数；返回 `{ ok, callers, unregistered, missing }`：未登记调用方进 `unregistered`（`{engine, fn, line}`）、登记了却无调用进 `missing`（`{engine, consumer}`），两者皆空才 `ok:true`。**不参与运行期判定**。
- **输出面**：`module.exports` 新增导出 `auditRegionEngineCallers`；§八 诚实口径新增 E66 整行；`usage()` 在 E65 段与 E44 之间新增「口径（E66 区域引擎调用点守卫）」2 行 + 空行。
- **不改的部分**：判定、开关、分桶、`ok`、输出字段、既有 Markdown 文案不变。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.15 组 **13 条**（614 → **627 / 0**，含真实源码 `ok=true` 与六个合成反例：未登记 `sneakyCaller` / 缺 `diffWithinRect` 调用 / 定义行 / 注释行 / 顶层调用 `(top-level)` / `null` 安全）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e66\verify66.cjs` → `verify.json`）：引擎等价 8 / 8；区域投影 4 / 4；8 对真实历史截图与 E65 verify **逐项相等** `realSameAsE65=8`；`hasFn=true`、`realOk=true`、`synthOk=true`（7 项子检查全 true）、`usageOk=true`、`caveatOk=true`、`exportOk=true`；真实 `callers = {"resolveNoiseRegion":["resolveNoiseRegions","resolveStatusBarRegion"],"diffNoiseRegions":["diffWithinRect","classifyNoiseRegions"]}`。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e66-audit\`，命令 `--interaction`；`2026-12-27T05:45:31.067Z → 2026-12-27T05:51:12.474Z` 约 5 分 41 秒，墙钟 2026-12-27 13:45:30 → 2026-12-27 13:51:28 共 358 秒，退出码 0）：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何 2522×1357（参考几何） ⇒ `statusBarMask.adapted 0`、`fallback` 0、details `geometryFallback: false` ×12（干净）/ ×3（交互）；干净态 known 2 / bar 2（`page-chat.png` · `page-help.png`）/ content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（15254 字符），无未适配提示行（fallback 0），§八 含 E66 整行；跑后无 ecclaw 残留进程、9415 无孤儿连接。
- **判据边界**：文本启发式（顶格 `function name(` 切段、顶格行复位、嵌套函数归最外层）；不解析对象方法 / 箭头函数 / 模板字符串内的假调用；`missing` 只核「登记名有调用归属」不核参数形态；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 二十八、调用点守卫语义升级（E67）

> 日期：2026-12-27 · 批次：E67 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：`ec-67-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §八十九

- **为什么有这一节**：E66 的 `auditRegionEngineCallers` 只按顶格 `function name(` 切段，会把注释 / 字符串 / 模板字面量里的文本当成调用（顶层误报），又漏掉对象方法、命名箭头函数、对象属性函数里真正的调用（漏检）；也不看实参形态。E67（E66 交接卡 §六 候选 5）把守卫从「行级文本扫描」升级为「屏蔽字面量 + 作用域树归属 + 参数形态校验」。
- **屏蔽层 `maskJsForAudit(src)`**：把 `//` 行注释、`/* */` 块注释、单 / 双引号字符串、模板字面量、正则字面量的内容替换为等长空格，**字符偏移不变** ⇒ 行号与位置照旧可指认；模板字面量整体屏蔽（`${}` 内插值不扫描）。
- **作用域树 `collectCallScopes(src)`**：按括号配对找命名作用域 —— `function` 声明、`const/let/var` 命名箭头函数（块体与表达式体）、对象方法简写、对象属性函数 `name: function(...)`；未命名箭头（如 `.map((r) => …)` 回调）归外层命名作用域；调用归属最内层命名作用域，否则 `(top-level)`。
- **参数形态校验 `REGION_ENGINE_CALL_SHAPES`（新导出冻结常量）**：`resolveNoiseRegion` 允许 1–3 个实参、区域参数为第 1 参；`diffNoiseRegions` 恰 3 个实参、区域参数为第 3 参；实参个数不符记 `too-few-args` / `too-many-args`，区域参数为字面量 `null` / `undefined` 记 `null-region-arg` / `undefined-region-arg`；多行调用与嵌套 `{…}` / `[…]` 实参按括号深度切分。输出在 E66 字段（`ok/callers/unregistered/missing`）之外新增 `badCalls`；`ok = unregistered 空 ∧ missing 空 ∧ badCalls 空`。**不参与运行期判定**。
- **输出面**：`module.exports` 新增导出 `REGION_ENGINE_CALL_SHAPES`（导出 61 → **62**）；§八 诚实口径新增 E67 整行（E66 整行保留）；`usage()` 在 E66 段与 E44 之间新增「口径（E67 调用点守卫语义升级）」2 行 + 空行。
- **不改的部分**：判定、开关、分桶、`ok`、既有输出字段语义、E66 既有 Markdown 文案全部保留。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.16 组 **18 条**（627 → **645 / 0**：shape 表冻结与取值、真实源码 `ok=true`、基线合成、命名箭头块体 → `inner`、未命名箭头回调归外层、顶层表达式体箭头 → `sneakyExpr`、对象方法 → `sneaky`、属性函数 → `sneakyFn`、字符串 / 模板屏蔽、花括号配对（`sneakyOuter` + `(top-level)`）、`too-few-args`、`null-region-arg`、`too-many-args`、`undefined-region-arg`、多行嵌套实参 ok、usage 顺序 E66 < E67 < E44、§八 E67 整行）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e67\verify67.cjs` 17117 B / `7AB5098EC5333063` → `verify.json` 14158 B / `A5C7F951CE7C4C0F`）：引擎等价 8 / 8（真实 `e60` 2431 / 2431 / 0 `true`）；区域投影 4 / 4；8 对真实历史截图与 E66 verify **逐项相等** `realSameAsE66=8`（`e60` 2522×1357、`e42` 2522×1518、`e41`/`e45` 2520×1577；`sbAdapted` 12/12 · 3/3；known 2/4 · bar 2/3 · content 10/0）；`e67.checksCount=26`、`allOk=true`（E66 回归 7 项 + E67 19 项全 true）；真实 `callers` 与 E66 一致、`realBadCalls=[]`。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e67-audit\`，命令 `--interaction`；`2026-12-27T07:59:11.618Z → 2026-12-27T08:05:12.679Z`（JSON 内 361 秒），墙钟 2026-12-27 15:59:11 → 16:05:29 共 378 秒，退出码 0）：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；几何 2522×1357 ⇒ `statusBarMask.adapted 0`、`fallback` 0；干净态 known 2（`page-desktop.png` · `page-packages.png`）/ bar 2（`page-chat.png` · `page-help.png`）/ content 10；交互态 known 4（`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`）/ bar 3（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）/ content 0；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（15634 字符）、无未适配提示行、§八 含 E66 与 E67 两整行；跑后 ecclaw 进程 0、9415 连接 0。
- **判据边界**：仍是文本启发式 —— 正则字面量检测为启发式、箭头表达式体以行尾 / 顶层 `;` `,` `)` 截断、模板字面量整体屏蔽（`${}` 内插值不扫描）、`name: function(...)` 检测启发式、参数形态只查实参个数与区域参数是否为字面量 `null` / `undefined`（不查数组 / 对象等字面量，不解析真实 AST）；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 二十九、区域参数形态分类校验（E68）

> 日期：2026-12-27 · 批次：E68 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：ec-68-report.md · 登记：docs/relay/c46-gate-baseline.md §九十

- **为什么有这一节**：E67 的 `auditRegionEngineCallers` 对 `badCalls` 只查实参个数与区域参数是否字面量 `null` / `undefined`；改码前探针坐实 9 个漏检 —— `resolveNoiseRegion` 收数组 / 字符串 / 数字 / 布尔 / 模板 / 正则（6 例）与 `diffNoiseRegions` 收对象 / 字符串 / 数字（3 例）均 `ok=true`、`badCalls=0`。E68 补上「区域参数的字面量形态分类」。
- **新常量与分类器**：新增冻结常量 `REGION_ENGINE_ARG_FORMS`（外层 / 两条目 / `forbiddenForms` 数组均 `Object.freeze`）—— `resolveNoiseRegion: { regionKind:'object', forbiddenForms:['array','string','number','boolean','template','regex'] }`、`diffNoiseRegions: { regionKind:'array', forbiddenForms:['object','string','number','boolean','template','regex'] }`；新增 `splitCallArgSpansForAudit(text)`（返回实参 `{start,end}` 偏移区间）与 `classifyRegionArgForm(rawSrc,start,end)`（先剥前导行注释与块注释以及首尾空白，按首字符 / 关键字返回 missing · null · undefined · boolean · string · template · regex · array · object · number · identifier · call · member · other）。分类基于**原始源码偏移**（masked 代码等长对齐，字符串 / 模板 / 正则形态须回看 raw）。
- **输出面**：`badCalls` 新增 reason `region-arg-<形态>`；`null` / `undefined` 不在 `forbiddenForms`（仍归 E67 专属 `null-region-arg` / `undefined-region-arg`，不重复记账）；`ok` 公式不变；`module.exports` 新增导出 `REGION_ENGINE_ARG_FORMS`（导出 62 → **63**）；§八 诚实口径新增 E68 整行；`usage()` 在 E67 段与 E44 段之间新增「口径（E68 区域参数形态分类）」2 行 + 空行。
- **不改的部分**：判定、开关、分桶、`ok`、既有字段语义、E67 既有 `badCalls` reason 与文案、`REGION_ENGINE_CALL_SHAPES` 取值（21.16 组断言零改动）全部保留。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.17 组 **23 条**（645 → **668 / 0**：forms 两层冻结与取值、两条 forbiddenForms 排序串、null / undefined 不在禁用列表、真实源码 ok、resolve 六型与 diff 三型 → `region-arg-<形态>`、合法形态不误报、多行成员访问不误报、null / undefined 仍归 E67 单一 reason、`'null'` 判 string、字符串内逗号不误切、usage 顺序 E66 < E67 < E68 < E44、§八 E68 整行含 `REGION_ENGINE_ARG_FORMS`）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e68\verify68.cjs` 22839 B / `9F313A92A6AF4D35` → `verify.json` 24245 B / `88A460366FB25131`）：51 / 51 全 true（E67 旧项原样回归 + E68 新检查）、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、8 对真实历史截图与 E67 verify **逐项相等** `realSameAsE67=8`、真实 `realBadCalls=[]`。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e68-audit\`，命令 `--interaction`；`2026-12-27T08:32:03.806Z → 2026-12-27T08:37:44.387Z` 约 5 分 41 秒（JSON 内 341 秒；进程墙钟 `2026-12-27T16:32:03.6844050+08:00 → 2026-12-27T16:38:00.5154566+08:00`，356.9 秒），退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；几何 2522x1357×51 ⇒ 干净态 known 2（page-desktop.png · page-packages.png）/ bar 2 / content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99 / 0 · gui 219 / 0 · ecom 1574 / 0 / WARN 3；51 张 PNG 2522x1357×51；磁盘 Markdown == `renderMarkdown(report)`（16213 字符），§八 含 E66 · E67 · E68 三整行（true / true / true）；跑后未另查进程 / 端口残留。
- **判据边界**：仍是零依赖文本启发式（非 AST）—— 分类器按首个有效字符 / 关键字判别：模板按首字符反引号（以表达式拼接的实参归 other / string）、`+` / `-` / 数字开头归 number、标识符后跟 `(` 判 call、跟 `.` / `[` / `?` 判 member（多行成员访问不误报）、对象 / 数组只看首字符、`function` / `class` / `async function` 归 other；只检查区域参数所在实参，不检查其他位置实参；`null` / `undefined` 保持 E67 专属；不参与运行期判定；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 三十、模板插值内调用扫描（E69）

> 日期：2026-12-27 · 批次：E69 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：ec-69-report.md · 登记：docs/relay/c46-gate-baseline.md §九十一

- **为什么有这一节**：E67 的 `maskJsForAudit` 处理模板字面量时从反引号扫到下一个反引号、整段涂空，不解析 `\${…}` 插值 —— 藏在模板插值里的区域引擎调用对 `auditRegionEngineCallers` 完全不可见（未登记调用 / 参数个数违规 / 形态违规全漏；已登记函数唯一调用点在插值里还会误报 `missing`）。改码前探针 `probe69.cjs` 坐实 3 个漏检（A / B / C `ok=true`）+ 1 个误报（H `missing`）。
- **递归屏蔽器**：`maskJsForAudit` 改为 `scanCode` / `scanTemplate` 递归（辅助 `skipLineComment` / `skipBlockComment` / `skipString` / `skipRegexOrSlash` 内部不导出）—— 模板文本与定界符（反引号 / `\${` / `}`）涂空；`\${…}` 插值表达式内代码保持可见（花括号深度配对 `braceDepth`，配对的 `}` 涂空），其中注释 / 字符串 / 嵌套模板 / 正则仍递归屏蔽；转义 `\${` 跳过两字符不算插值；无插值模板整段涂空（同旧行为）；嵌套模板递归处理；正则 vs 除法沿用「前一个非空白字符 + `kwBeforeRegex` 关键字」启发式。
- **输出面**：`auditRegionEngineCallers` 判定逻辑零改动（未登记 ⇒ `unregistered`、少 / 多参 ⇒ `too-few-args` / `too-many-args`、形态违规 ⇒ `region-arg-<形态>`、登记却无调用 ⇒ `missing`；`ok` 公式不变）；导出数仍 **63**；§八 诚实口径在 E68 整行之后（E44 行之前）新增 E69 整行；`usage()` 在 E68 段与 E44 段之间新增「口径（E69 模板插值内调用扫描）」2 行 + 空行；JSDoc 追加 E69 说明。
- **不改的部分**：判定、开关、分桶、`ok`、既有字段语义、`REGION_ENGINE_CALL_SHAPES` / `REGION_ENGINE_ARG_FORMS` 取值、E66–E68 全部 reason 与文案保留（21.15–21.17 组断言零改动）。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.18 组 **16 条**（668 → **684 / 0**：插值内未登记 / 少参 / 形态违规 / 嵌套模板 / 块体花括号 / 唯一调用不再 missing / 无插值模板与转义 `\${` 与插值内注释字符串与嵌套模板文本仍屏蔽 / 插值内嵌套花括号合法调用不误报 / 正则反引号不受影响 / 真实源码 ok 且调用方四个 / usage 顺序 E68 < E69 < E44 / §八 E69 整行 / 导出数 63）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e69\verify69.cjs` 26706 B / 0009711B5C5B7042 → `verify.json` 29630 B / A019B4F6596BE7CB）：63 / 63 全 true（E66 / E67 / E68 旧项原样回归 + E69 新检查 12 项）、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、8 对真实历史截图与 E68 verify **逐项相等** `realSameAsE68=8`、真实 `realBadCalls=[]`。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e69-audit\`，命令 `--interaction`；`2026-12-27T08:48:58.557Z → 2026-12-27T08:54:46.512Z` 约 5 分 48 秒（JSON 内 348 秒；进程墙钟 `2026-12-27T16:48:58.4342135+08:00 → 2026-12-27T16:55:01.7290277+08:00`，363.3 秒），退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；几何 2522x1357×51 ⇒ 干净态 known 2（page-desktop.png · page-packages.png）/ bar 2 / content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99 / 0 · gui 219 / 0 · ecom 1574 / 0 / WARN 3；51 张 PNG 2522x1357×51；磁盘 Markdown == `renderMarkdown(report)`（16494 字符），§八 含 E66 · E67 · E68 · E69 四整行（true / true / true / true）；跑后未另查进程 / 端口残留。
- **判据边界**：仍是零依赖文本启发式（非 AST）—— 模板插值内表达式按代码扫描（注释 / 字符串 / 嵌套模板 / 正则被屏蔽，标点与标识符保留）；正则 vs 除法仍是 prev 字符 + 关键字启发式；标签模板不特殊处理；跨实参位置形态与复杂表达式形态（条件表达式 / `void 0` / 函数返回值）仍不判；`auditRegionEngineCallers` 不参与运行期判定；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 三十一、跨实参位置形态与 void 校验（E70）

> 日期：2026-12-27 · 批次：E70 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：ec-70-report.md · 登记：docs/relay/c46-gate-baseline.md §九十二

- **为什么有这一节**：E68 的形态校验只看区域参数。`resolveNoiseRegion` 的 geometry（第 2 参）/ refGeometry（第 3 参）传字符串 / 数字 / 布尔 / 数组 / 模板 / 正则时，运行期经 `geometry || 默认` 后 `g.width` 为 `undefined` ⇒ 坐标算 `NaN` 静默失效，但静态守卫放行；区域参数传 unary `void` 表达式（`void 0` 等，恒 undefined）被判 identifier 绕过禁用表。改码前探针 `probe70-pre.cjs` 坐实 10 个漏检。
- **分类器与内部冻结表**：`classifyRegionArgForm` 标识符分支新增 `id === 'void'` ⇒ `void`（void 0 / void(0) / void someVar / 注释后 void 0；`voidx` 不误判）；新增内部冻结常量 `REGION_ENGINE_ARG_CHECKS`（不导出）：`resolveNoiseRegion` 两条 —— `{ index:1, name:'geometry', forbiddenForms:['array','string','number','boolean','template','regex'] }` 与 `{ index:2, name:'refGeometry', ... }`（外层 / 条目 / forbiddenForms 数组均冻结）。
- **输出面**：区域参数 `form === 'void'` ⇒ `badCalls` `{reason:'region-arg-void'}`；geometry / refGeometry 命中禁列 ⇒ reason `arg-2-<形态>` / `arg-3-<形态>`；`null` / `undefined` 允许（运行期 `||` 回退默认）；只在实参存在且参数个数校验通过时检查；`ok` 公式不变；导出仍 **63**；§八 新增 E70 整行；`usage()` 在 E69 段与 E44 段之间新增「口径（E70 跨实参位置形态与 void 校验）」2 行 + 空行；JSDoc 追加 E70 说明。
- **不改的部分**：`REGION_ENGINE_CALL_SHAPES` / `REGION_ENGINE_ARG_FORMS` 取值、E66–E68 全部 reason 与文案、`diffNoiseRegions` 的 img 位置（本轮不纳入）保留（21.15–21.17 组断言零改动）；21.19 组新增 25 条。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.19 组 **25 条**（684 → **709 / 0**）；`e35` **102 / 0**。
- **离线复核**（`C:\\Temp\\ecclaw-verify\\e70\\verify70.cjs` 30321 B / 8D68003C21A9EC75 → `verify.json` 39734 B / B2DDA8282EA07F87）：83 / 83 全 true（E66–E69 旧项原样回归 + E70 新检查 20 项）、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、8 对真实历史截图与 E69 verify **逐项相等** `realSameAsE69=8`、真实 `realBadCalls=[]`。
- **端到端实跑**（`C:\\Temp\\ecclaw-verify\\e70-audit\\`，命令 `--interaction`；`2026-12-27T09:03:51.087Z → 2026-12-27T09:09:31.173Z` 约 5 分 40 秒（JSON 内 340 秒；进程墙钟 `2026-12-27T17:03:50.9751516+08:00 → 2026-12-27T17:09:47.2787347+08:00`，356.3 秒），退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；几何 2522x1357×51 ⇒ 干净态 known 2（page-desktop.png · page-packages.png）/ bar 2 / content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99 / 0 · gui 219 / 0 · ecom 1574 / 0 / WARN 3；51 张 PNG 2522x1357×51；磁盘 Markdown == `renderMarkdown(report)`（16984 字符），§八 含 E66 · E67 · E68 · E69 · E70 五整行（true / true / true / true / true）；跑后未另查进程 / 端口残留。
- **判据边界**：仍是零依赖文本启发式（非 AST）—— void 只按关键字开头识别；geometry / refGeometry 只查字面量形态（identifier / call / member / object 不判）；geometry 位置传 ``void 0` 也允许（falsy 回退默认），只有区域参数的 void 记 `region-arg-void`；`diffNoiseRegions` 的 img 位置未纳入（运行期早返回 null + 保 21.17 `commaInStr` 断言）；条件表达式 / 函数返回值 / 标签模板仍不判；`auditRegionEngineCallers` 不参与运行期判定；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 三十二、diffNoiseRegions 图像实参形态校验（E71）

> 日期：2026-12-27 · 批次：E71 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：ec-71-report.md · 登记：docs/relay/c46-gate-baseline.md §九十三

- **为什么有这一节**：E70 的 `REGION_ENGINE_ARG_CHECKS` 只查 `resolveNoiseRegion` 的 geometry / refGeometry。`diffNoiseRegions` 的 imgA（第 1 参）/ imgB（第 2 参）传字面量时静态守卫放行；运行期 `!imgA || !imgB || imgA.width !== imgB.width || ...` 对非对象字面量直接 `return null` ⇒ 差分静默失效。改码前探针 `probe71-pre.cjs` 坐实 14 个漏检（A–M 与 T）。
- **内部冻结表续增**：`REGION_ENGINE_ARG_CHECKS` 增 `diffNoiseRegions` 两条 —— `{ index: 0, name: 'imgA', forbiddenForms: ['array', 'object', 'number', 'boolean', 'template', 'regex'] }` 与 `{ index: 1, name: 'imgB', ... }`（外层 / 条目 / forbiddenForms 数组均冻结）。
- **输出面**：命中禁列 ⇒ `badCalls` reason `arg-1-<形态>` / `arg-2-<形态>`；`null` / `undefined` / `void 0` 允许（早返回 null）；标识符 / 成员 / 调用 / 对象变量不判；`string` 特意不列禁（保 E68 21.17 `commaInStr` 既有断言 `ok=true`、既有断言零改动口径）；`ok` 公式不变；导出仍 **63**；§八 新增 E71 整行；`usage()` 在 E70 段与 E44 段之间新增「口径（E71 diffNoiseRegions 图像实参形态校验）」2 行 + 空行；JSDoc 追加 E71 说明。
- **不改的部分**：`REGION_ENGINE_CALL_SHAPES` / `REGION_ENGINE_ARG_FORMS` 取值、E66–E70 全部 reason 与文案、`resolveNoiseRegion` 的几何 / 区域参数检查全部保留（21.15–21.19 组断言零改动）；21.20 组新增 26 条。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.20 组 **26 条**（709 → **735 / 0**）；`e35` **102 / 0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e71\verify71.cjs` 33790 B / D948C3F2D049CB37 → `verify.json` 49430 B / 6153D9C9C0742624）：102 / 102 全 true（E66–E70 旧项 83 原样回归 + E71 新检查 19 项）、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、8 对真实历史截图与 E70 verify **逐项相等** `realSameAsE70=8`、真实 `realBadCalls=[]`。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e71-audit\`，命令 `--interaction`；`2026-12-27T18:33:28.6372440+08:00 → 2026-12-27T18:40:04.2651377+08:00` 约 6 分 36 秒（395.6 秒），退出码 0）：顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何：51 张 2522x1357（参考几何）⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`；干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`；交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`；内嵌门禁：out 99 / 0（baselineMatch true） · gui 219 / 0（baselineMatch true） · ecom 1574 / 0 / WARN 3（baselineMatch true）；产物：磁盘 Markdown == `renderMarkdown(report)`（17347 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 整行（true / true / true / true / true / true）；`e36-visual-audit.json` 143159 B / 204E1514428C55B7、`e36-visual-audit.md` 27158 B / DCB493D7515A64BC、`e2e-stdout.txt` 18303 B / 687B4B29F0ADAF65、`e2e-meta.txt` 86 B / 077EBC895A58F8E8。跑后未另查进程 / 端口残留。
- **判据边界**：仍是零依赖文本启发式（非 AST）—— imgA / imgB 只查字面量形态；`string` 在 imgA / imgB 位置仍放行（被 21.17 断言固定）；`null` / `undefined` / `void 0` 允许（早返回 null）；条件表达式 / 函数返回值 / 标签模板仍不判；`auditRegionEngineCallers` 不参与运行期判定；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 三十三、真 AST 化评估与条件（三元）表达式实参形态校验（E72）

> 日期：2026-12-27 · 批次：E72 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：ec-72-report.md · 登记：docs/relay/c46-gate-baseline.md §九十四

- **为什么有这一节**：E71 交接卡 §六 候选 6 为「真 AST 化评估（设计题）」，且 E71 报告列明「条件表达式 / 函数返回值 / 标签模板不判」。本轮评估是否引入真 AST 解析器，并按结论落地零依赖条件表达式形态校验。
- **评估结论（不引入解析器）**：`package.json` 无 parser 直接依赖；`node_modules/.pnpm/acorn@8.18.0`（dist/acorn.js 245232 B、acorn.mjs 233301 B、MIT，13 文件 558.2 KB）与 `@babel/parser@7.29.12` / `@babel/parser@8.0.6` 仅在 pnpm 存储可达；加依赖或拷贝源码入仓均违背零新增 npm 依赖红线；且函数返回值 / 标签模板 / 运行期值在静态 AST 下同样不可判定。可零依赖补齐的是顶层条件（三元）表达式。
- **工具变化**：新增内部助手 `trimArgRangeForAudit` / `stripLeadingWsCommentsForAudit` / `findTopLevelTernaryForAudit` / `conditionalBranchesAllInvalidForAudit`；`classifyRegionArgForm` 先识别顶层三元 ⇒ `conditional`，关键字字面量后跟操作符（`null ?? x` / `true && x` / `false || x`）归 `identifier` 不再误报，`?.` 才算 member；`auditRegionEngineCallers` 仅当所有分支均不可用才记 `badCalls` reason `region-arg-conditional` / `arg-<N>-conditional`（混入合法分支放行；区域参数分支含 `null` / `undefined` / `void` 不可用，其余实参分支含该位置禁列字面量不可用；imgA / imgB 的 `string` 仍不列禁）。
- **输出面**：导出仍 **63**；§八 新增 E72 整行；`usage()` 在 E71 段与 E44 段之间新增「口径（E72 条件表达式实参形态校验）」2 行 + 空行；JSDoc 追加 E72 说明；既有 E66–E71 reason 与文案零改动。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 新增第 21.21 组 **35 条**（735 → **770 FAIL=0**）；`e35` **102 FAIL=0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e72\verify72.cjs` 40194 B / 9CA9717EB646F739 → `verify.json` 64360 B / DDAF38DFC7F10F53）：134 / 134 全 true（E66–E71 旧项 102 原样回归 + E72 新检查 32 项）、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、8 对真实历史截图与 E71 verify **逐项相等** `realSameAsE71=8`、真实 `realBadCalls=[]`。
- **探针对照**（改前备份 `bak/e36-visual-audit.cjs` 158102 B / `9F95FA5B428FB169` vs 改后 167681 B / `6293FF3DD54E7721`）：改前 A1–A22 三元全部静默放行（0 检出）且 A23 `true ? {} : {}` / A25 `true && {}` / A26 `false || {}` 误报 `region-arg-boolean`；改后 A1/A3/A5/A6/A7/A8/A9/A10/A11/A14 ⇒ `region-arg-conditional`、A16 ⇒ `arg-2-conditional`、A19 ⇒ `arg-1-conditional`、A20 ⇒ `arg-2-conditional`（A21 `c ? 'x' : {}` 因 string 不列禁仍放行 ok=true）、A23/A25/A26 误报消失（A21 口径已在自测 21.21 以正例固定）。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e72-audit\`，命令 `--interaction`；`2026-12-27T12:47:00.729Z → 2026-12-27T12:52:37.943Z` 约 5 分 37 秒（337.2 秒），退出码 0）：顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何：51 张 2522x1357（参考几何）⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`；干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`；交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`；内嵌门禁：out 99 / 0（baselineMatch true） · gui 219 / 0（baselineMatch true） · ecom 1574 / 0 / WARN 3（baselineMatch true）；产物：磁盘 Markdown == `renderMarkdown(report)`（17898 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 整行（true / true / true / true / true / true / true）；`e36-visual-audit.json` 143157 B / DFEC0DD5937634B3、`e36-visual-audit.md` 28199 B / FE8B673CC0DB0C37、`e2e-stdout.txt` 18303 B / 04C38EF06AD81DA7、`e2e-meta.txt` 68 B / C2FD56417F64F1D7。跑后未另查进程 / 端口残留。
- **判据边界**：仍是零依赖文本启发式（非 AST）—— 括号包裹分支 / 整体括号 / 函数返回值 / 标签模板 / 逻辑与逗号表达式不判；单层三元顶层识别 + 嵌套三元深度配对；`auditRegionEngineCallers` 不参与运行期判定；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 三十四、整体括号剥离与条件（三元）分支递归判定（E73）

> 日期：2026-12-27 · 批次：E73 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：ec-73-report.md · 登记：docs/relay/c46-gate-baseline.md §九十五

- **为什么有这一节**：E72 交接卡 §六 候选 5「条件表达式边界续补（设计题，零依赖）」，补齐 E72 报告 §八 登记的两条边界 —— 括号包裹分支不递归（`c ? (d ? [] : []) : []`）与整体括号三元不计顶层三元（`(c ? [] : [])`）。
- **工具变化**：新增内部助手 `stripOuterParensForAudit`（整体包裹圆括号剥离，可多层；仅当配对闭括号之后到区间末尾只剩空白 / 注释才剥，走 `maskJsForAudit` 等长屏蔽串配对）与 `hasTopLevelCommaForAudit`（剥离后顶层逗号表达式归 `other` 放行）；`conditionalBranchesAllInvalidForAudit` 先剥离整体括号再判定（分支括号包裹经 `classifyRegionArgForm` 剥离后递归）；`classifyRegionArgForm` 先剥离整体括号再分类；`auditRegionEngineCallers` 区域参数括号包裹的 `null` / `undefined` 归 E67 同名 reason `null-region-arg` / `undefined-region-arg`（`(void 0)` 归 `region-arg-void`）；未整体包裹的括号（`(a) + (b)` / `(c ? [] : []) || x`）不剥。
- **输出面**：导出仍 **63**；§八 新增 E73 整行；`usage()` 在 E72 段与 E44 段之间新增「口径（E73 括号剥离与条件表达式边界续补）」2 行 + 空行；JSDoc 追加 E73 说明；既有 E66–E72 reason 名与文案零改动（无新 reason 名）。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 21.21 组 2 条 E72 边界断言升级（唯一既有断言改动，共 2 条）+ 新增第 21.22 组 **41 条**（770 → **811 FAIL=0**）；`e35` **102 FAIL=0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e73\verify73.cjs` 44613 B / 4CD36AE460BFDA8B → `verify.json` 76120 B / 29297E3E1513B817）：156 / 156 全 true（E66–E72 旧项 134，其中 2 条边界检查按 E73 升级期待 `region-arg-conditional` + E73 新检查 22 项）、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、8 对真实历史截图与 E72 verify **逐项相等** `realSameAsE72=8`、真实 `realBadCalls=[]`。
- **探针对照**（改前备份 `bak/e36-visual-audit.cjs` 167681 B / `6293FF3DD54E7721` vs 改后 172283 B / `849CC29DD9F369BE`，42 例）：改前 42 例全部 `ok=true`（括号态 0 检出）；改后 26 例转 badCalls（A1–A7 · A9 · A12–A15 · A23–A25 · A27–A29 · A32–A38 · A42 ⇒ 对应形态 reason / `region-arg-conditional` / `arg-<N>-conditional` / `null-region-arg` / `undefined-region-arg` / `region-arg-void`），放行/边界 16 例零变化（`({})` / 混合合法分支 / `(c ? [] : []) || x` / `(a) + (b)` / `(0, {})` / `(a, [])` / `(getDefault())` / `(null ?? {})` / `(c)` / `(null)` geometry / `([])` diff / `c ? 'x' : {}` / `true ? {} : {}` / `null ?? {}` / `a?.region` 等）。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e73-audit\`，命令 `--interaction`；`2026-12-27T13:54:44.617Z → 2026-12-27T14:01:17.892Z` 约 6 分 33 秒（393.3 秒），退出码 0）：顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何：51 张 2522x1357（参考几何）⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`；干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`；交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`；内嵌门禁：out 99 / 0（baselineMatch true） · gui 219 / 0（baselineMatch true） · ecom 1574 / 0 / WARN 3（baselineMatch true）；产物：磁盘 Markdown == `renderMarkdown(report)`（18357 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 · E73 整行（true × 8）；`e36-visual-audit.json` 143156 B / 40EEB6CB77B90E46、`e36-visual-audit.md` 29066 B / 3694961C59E76EC1、`e2e-stdout.txt` 17541 B / 53AD8382FE0A76C0、`e2e-meta.txt` 67 B / BD38380DB9AAFD73；与 E72 端到端分桶逐项相等（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0）。跑后未查见本轮残留 node 进程。
- **判据边界**：仍是零依赖文本启发式（非 AST）—— 整体括号剥离只认「配对闭括号之后到区间末尾仅空白 / 注释」；剥离后顶层逗号表达式归 `other` 放行；函数返回值 / 标签模板 / 逻辑表达式不判；未整体包裹的括号不剥；`auditRegionEngineCallers` 不参与运行期判定；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 三十五、逗号表达式末项形态浅判定（E74）

> 日期：2026-12-27 · 批次：E74 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：ec-74-report.md · 登记：docs/relay/c46-gate-baseline.md §九十六

- **为什么有这一节**：E73 交接卡 §六 候选 6「静态守卫其余边界（设计题，零依赖）」，补齐 E73 报告 §八 登记「逗号表达式整体语义归 `other` 放行」边界。
- **评估结论**：逻辑表达式（`a || []`）/ 函数返回值 / 标签模板仍属运行期语义、静态不可判定（维持放行边界）；逗号运算符语义确定（ECMAScript 返回最后一个操作数）⇒ 可零依赖把顶层逗号表达式归约到最后一个操作数再复用既有分类 / 三元判定。
- **工具变化**：移除 `hasTopLevelCommaForAudit`；新增内部助手 `lastTopLevelCommaSegmentForAudit`（最后一个顶层逗号位置，屏蔽串深度扫描）与 `resolveArgOperandRangeForAudit`（剥整体括号 E73 + 取最后顶层操作数直到稳定）；`classifyRegionArgForm` 与 `conditionalBranchesAllInvalidForAudit` 改走该归约 —— `(a, [])` ⇒ `region-arg-array`、`(a, 3)` ⇒ `region-arg-number`、`(a, 'x')` ⇒ `region-arg-string`、`(a, true)` ⇒ `region-arg-boolean`、`(a, null)` ⇒ `null-region-arg`、`(a, undefined)` ⇒ `undefined-region-arg`、`(a, void 0)` ⇒ `region-arg-void`、`(a, c ? [] : [])` ⇒ `region-arg-conditional`；`(0, {})` 归约到 `{}` 放行、`(c ? [] : {}, a)` 取 `a` 放行、`(c ? [] : {}, d ? [] : [])` 取最后三元再判 ⇒ `region-arg-conditional`；尾随逗号空段（`(a,)`）归 `other` 放行。
- **输出面**：导出仍 **63**；§八 新增 E74 整行；`usage()` 在 E73 段与 E44 段之间新增「口径（E74 逗号表达式末项形态浅判定）」2 行 + 空行；JSDoc 追加 E74 说明；无新 reason 名；既有 E66–E73 reason 名与文案零改动。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 21.22 组既有断言改动 2 条（`rCommaArr73` 期望升级为 `region-arg-array`；`rComma73` 仅文案订正）+ 新增第 21.23 组 **38 条**（811 → **849 FAIL=0**）；`e35` **102 FAIL=0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e74\verify74.cjs` 49847 B / 23E3D964953347C1 → `verify.json` 90195 B / D0CEFEDE708B953F）：184 / 184 全 true（E66–E73 旧项 156，其中 `p73CommaOk`（`(a, [])`）按 E74 升级期待 `region-arg-array` 更名 `p73CommaCaught` + E74 新检查 28 项）、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、8 对真实历史截图与 E73 verify **逐项相等** `realSameAsE73=8`、真实 `realBadCalls=[]`。
- **探针对照**（改前备份 `bak/e36-visual-audit.cjs` 172283 B / `849CC29DD9F369BE` vs 改后 175446 B / `E6B0ABA606375C3E`，42 例）：改前除 B40–B42 三条既有回归外全部 `ok=true`（逗号末项态 0 新检出）；改后 26 例转 badCalls（B2–B9 · B11–B13 · B17 · B19–B26 · B28 · B30–B33 · B36），放行/边界/回归 16 例零变化（B1 · B10 · B14–B16 · B18 · B27 · B29 · B34 · B35 · B37–B42）。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e74-audit\`，命令 `--interaction`；`2026-12-27T14:23:09.884Z → 2026-12-27T14:29:56.865Z` 约 6 分 47 秒（407.0 秒），退出码 0）：顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: 0` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；当轮几何：51 张 2522x1357（参考几何）⇒ 自动模式恒等：`statusBarMask.adapted 0`、`fallback 0`；干净态（vs 有数据态）：known 2（page-desktop.png · page-packages.png）/ bar 2（page-chat.png · page-help.png）/ content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`；交互态（vs 有数据态）：known 4（page-automation-editor-invalid.png · page-automation-editor.png · page-packages-probe.png · page-wb-menu.png）/ bar 3（page-chat-side.png · page-help-search.png · page-settings-search.png）/ content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`；内嵌门禁：out 99 / 0（baselineMatch true） · gui 219 / 0（baselineMatch true） · ecom 1574 / 0 / WARN 3（baselineMatch true）；产物：磁盘 Markdown == `renderMarkdown(report)`（18713 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 · E73 · E74 整行（true × 9）；`e36-visual-audit.json` 143156 B / E04691C3423B8381、`e36-visual-audit.md` 29734 B / 2C84F1578EB270D8、`e2e-stdout.txt` 17541 B / 4A4616D1EFDF8EA2、`e2e-meta.txt` 67 B / C5119E7AE5B64E4D；与 E73 端到端分桶逐项相等（干净 known 2 / bar 2 / content 10，交互 known 4 / bar 3 / content 0）。
- **判据边界**：仍是零依赖文本启发式（非 AST）—— 顶层逗号按逗号运算符归约到最后一个操作数（链式 / 穿过括号）；逻辑表达式 / 函数返回值 / 标签模板 / 未整体包裹的括号不判；尾随逗号空段归 `other` 放行；`auditRegionEngineCallers` 不参与运行期判定；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 三十六、短路逻辑表达式确定侧归约（E75）

> 日期：2026-12-27 · 批次：E75 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：ec-75-report.md · 登记：docs/relay/c46-gate-baseline.md §九十七

- **为什么有这一节**：E74 交接卡 §六 候选 6「静态守卫其余边界（设计题，零依赖）」，按「先改语义定义」方向补上未整体包裹的 `||` 尾随（`(c ? [] : []) || x`）与逻辑表达式边界。
- **语义定义**：顶层短路逻辑表达式（`||` / `&&` / `??`）仅在左操作数真值性 / 空值性可静态确定（纯字面量 / 数组对象正则 / 全分支同类三元 / `void`）时归约到真实结果操作数；左值未知（`a || []` / `geometry || 默认值`）一律不归约、照旧放行。`&&` 优先级高于 `||` / `??`；同层混用 `||` 与 `??` 不判；顶层三元优先于短路逻辑（常量条件三元不折叠）。
- **工具变化**：新增内部助手 `findTopLevelLogicalOpsForAudit`（顶层 `||` / `&&` / `??` 扫描，跳过注释 / 字符串 / 模板 / 正则）、`resolveShortCircuitRangeForAudit`（短路链确定侧归约）、`operandValueCategoryForAudit`（`truthy` / `falsy` / `nullish` / `unknown`）；`resolveArgOperandRangeForAudit` 在逗号归约之后、三元判定之前接入逻辑归约，结果再剥整体括号继续循环。
- **输出面**：导出仍 **63**；§八 新增 E75 整行；`usage()` 在 E74 段与 E44 段之间新增「口径（E75 短路逻辑表达式确定侧归约）」2 行 + 空行；JSDoc 追加 E75 说明；无新 reason 名；既有 E66–E74 reason 名与文案零改动。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 21.22 组 1 条既有边界断言升级（`rLogicP73` 期望放行 → `region-arg-conditional`，唯一既有期望改动）+ 新增第 21.24 组 **64 条**（849 → **913 FAIL=0**）；`e35` **102 FAIL=0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e75\verify75.cjs` 56535 B / F84827228B159791 → `verify.json` 108944 B / 3091FB8B70E73AA2）：219 / 219 全 true（E66–E74 旧项 184，其中 `p73LogicBoundaryOk` 按 E75 升级期待 `region-arg-conditional` 更名 `p73LogicCaught` + E75 新检查 35 项）、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、`realSameAsE74=8`、`realBadCalls=[]`。
- **探针对照**（改前备份 `bak/e36-visual-audit.cjs` 175446 B / `E6B0ABA606375C3E` vs 改后 187554 B / `17A7ECE218EEF2C5`，60 例）：改后 32 例有行为差异（C1–C6 · C13 · C14 · C16–C18 · C21 · C22 · C24 · C27 · C30 · C32 · C34–C36 · C39–C44 · C46 · C52 · C53 · C56–C58），放行 / 边界 / 回归 28 例零变化（C7–C12 · C15 · C19 · C20 · C23 · C25 · C26 · C28 · C29 · C31 · C33 · C37 · C38 · C45 · C47–C51 · C54 · C55 · C59 · C60）。
- **端到端实跑**（`C:\Temp\ecclaw-verify\e75-audit\`，命令 `--interaction`；`2026-12-27T14:51:15.951Z → 2026-12-27T14:57:07.599Z` 约 5 分 52 秒（351.6 秒），退出码 0）：顶层：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []（0 项）` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；干净态（vs 有数据态）：known 2 / bar 2 / content 10；状态条掩膜 `scanned 12` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 2` / `adapted 0` / `protected 2` / `fallback 0` / `escaped 0`；交互态（vs 有数据态）：known 4 / bar 3 / content 0；状态条掩膜 `scanned 3` / `adapted 0` / `fallback 0`；区域掩膜 `scanned 3` / `adapted 0` / `protected 4` / `fallback 0` / `escaped 0`；内嵌门禁：out 99 / 0 · gui 219 / 0 · ecom 1574 / 0 / WARN 3（baselineMatch 全 true）；产物：磁盘 Markdown == `renderMarkdown(report)`（19188 字符，true）；Markdown 实际未适配提示行 1 行；§八 含 E66–E75 整行（true × 10）；与 E74 端到端分桶逐项相等；`e36-visual-audit.json` 143159 B / 85A27BF6DC5B1B1C、`e36-visual-audit.md` 30553 B / 867F6F3FEFC2B9EC、`e2e-stdout.txt` 18303 B / 16CF52FBBA177032、`e2e-meta.txt` 75 B / EA9D404EA65C1DDD。
- **判据边界**：仍是零依赖文本启发式（非 AST）—— 左值未知的短路表达式不判、含插值模板不判、函数 / 类 / 箭头左值不判、操作数与运算符间夹注释偏保守不判、函数返回值 / 标签模板不判、未整体包裹的括号 `(a) + (b)` 不判；`auditRegionEngineCallers` 不参与运行期判定；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；未 commit / 未 push。

## 三十七、静态守卫其余边界（E76）

> 日期：2026-12-28 · 批次：E76 顺延批次 · 性质：**工具 + 自测改动**（零产品代码改动 / 零新增 npm 依赖）· 报告：ec-76-report.md · 登记：docs/relay/c46-gate-baseline.md §九十八

- **为什么有这一节**：E75 交接卡 §六 候选 6「静态守卫其余边界（设计题，零依赖）」，把 E75 §三十六登记的「操作数与运算符间夹注释不判 / 函数·类·箭头左值不判 / 常量条件三元不折叠」三条边界补齐。
- **工具变化**：新增内部助手 `trimTrailingWsCommentsForAudit`（前向 token 扫描裁尾随空白与注释，字符串 / 模板 / 正则内 `*/` 不误裁）与 `trimArgRangeFullForAudit`（前导 + 尾随注释裁剪）；新增 `findTopLevelArrowForAudit`（屏蔽串找顶层 `=>`）与 `isFunctionOrClassExpressionForAudit`（括号配对校验函数 / 类表达式完整形态）；`operandValueCategoryForAudit` 识别箭头 / 函数 / 类左值为 `truthy`（箭头先于三元判定）；`resolveArgOperandRangeForAudit` 接入常量条件三元折叠（条件可静态确定 ⇒ 折叠到命中分支，箭头函数体里的三元不折叠）；`classifyRegionArgForm` 箭头表达式归 `other`。
- **行为样例**：`(null /*c*/ || [])` ⇒ `region-arg-array`；`(true /*c*/ || [])` ⇒ `region-arg-boolean`；`(function(){}) && []` / `(class {}) && []` / `(() => {}) && []` / `((a, b) => a) && []` ⇒ `region-arg-array`；`(function(){}) || []` ⇒ `other` 放行；`(true ? [] : [])` ⇒ `region-arg-array`（原 `region-arg-conditional`）；`(false ? {} : [])` / `(0 ? {} : [])` / `(1 ? [] : {})` ⇒ `region-arg-array`；`(false ? [] : {})` / `(true ? {} : [])` / `('' ? [] : {})` / `(null ? [] : {})` ⇒ 放行；`(c ? [] : [])` 条件未知仍 `region-arg-conditional`。
- **输出面**：导出仍 **63**；§八 新增 E76 整行；`usage()` 在 E75 段与 E44 段之间新增「口径（E76 静态守卫其余边界）」2 行 + 空行；JSDoc 追加 E76 说明；无新 reason 名；既有 E66–E75 reason 名与文案零改动。
- **自测**：`tools/e36-visual-audit-selftest.cjs` 21.24 组 1 条既有断言期望升级（`true ? [] : []` 由 `region-arg-conditional` 升级为 `region-arg-array`，唯一既有期望改动）+ 新增第 21.25 组 **60 条**（913 → **973 FAIL=0**）；`e35` **102 FAIL=0**。
- **离线复核**（`C:\Temp\ecclaw-verify\e76\verify76.cjs` → `verify.json`）：9 / 9 全 true、导出 63 且导出名集合一致、除 `auditRegionEngineCallers` 与 `renderMarkdown`（文档行）外所有导出 `toString()` / 常量取值与 E75 逐字一致、真实源码 `ok=true` / `badCalls=0`、§八 含 E66–E76 整行、usage 顺序 E75 < E76 < E44。
- **探针对照**（改前备份 187554 B / `17A7ECE218EEF2C5` vs 改后 197846 B / `1BE0AA382CC28A7EA55FF31CB5CA669CB9CC439E9750732835E2FBA42AFDC687`，61 例）：29 例行为差异（注释裁剪 6、函数·类·箭头左值 12、常量条件三元折叠 11），放行 / 边界 / 回归 32 例零变化；真实源码改前改后 `ok=true` / `badCalls=0`。
- **端到端**：端到端本轮已实跑（`C:\Temp\ecclaw-verify\e76-audit\`，`--interaction`，退出码 0，墙钟 371 秒，2026-12-28T01:16:28.229Z → 2026-12-28T01:22:39.386Z）：`ok: true` / `problems: []` / `error` 空串 / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2；内嵌门禁 out 99 / 0 · gui 219 / 0 · ecom 1574 / 0 / WARN 3（`baselineMatch` 全 true）；干净态对照 known 2 / bar 2 / content 10 / geometry 0、交互态对照 known 4 / bar 3 / content 0 / geometry 0（与 E75 端到端判定一致（分类分桶逐项相等 + 顶层一致 = true；已知噪声白名单区域内差异像素计数有渲染级抖动 9 处，最大 Δ77 像素 / 2522×1357，不改变任何判定结论）⇒ E76 静态守卫改动零运行期影响）；51 张 PNG（e36-audit-clean-shots 14 · e36-audit-data-shots 14 · e37-audit-interaction-clean-shots 8 · e37-audit-interaction-data-shots 15）全部 2522x1357；磁盘 Markdown == `renderMarkdown(report)`（true）；§八 含 11 个 E66–E76 整行；开工前工作区 4 个非本轮既有未提交 e35/e37 文件的当前内容已全部登记在门禁基线（sha8 `EA172A72` / `AF3DAB3C` / `5CB15836` / `66C00AE0` ⇒ 行 1788 / 行 1997 / 行 1788 / 行 1862）⇒ 工作区状态 = 已登记状态，端到端实跑结果有效。
- **判据边界**：仍是零依赖文本启发式（非 AST）—— 左值未知短路表达式 / 含插值模板 / 函数返回值 / 标签模板 / 调用·成员·二元表达式左值 / 未整体包裹括号不判；`auditRegionEngineCallers` 不参与运行期判定；矩形内 2431 px 仍是盲区；未跑 L1 全量 / 真站 / 出包；本轮 11 个文件已按用户逐文件点名授权入库并 push（`f15e8ac` 8 文件 + `4a29496` 3 文件 + 入库回执 5 文件）。

## 三十八、L1 全量回归补跑与新增红点清单（E77）

> 日期：2026-12-28 · 批次：E77 顺延批次 · 性质：**回归验证轮（零产品代码改动 / 零新增 npm 依赖 / 零新增 GUI 套件）** · 报告：ec-77-report.md · 登记：docs/relay/c46-gate-baseline.md §九十九

- **为什么有这一节**：E76 交接卡 §六 候选 1「L1 全量回归补跑」—— `AGENTS.md` 行 15 的 L1 触发条件**二选一**（① 改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`；② 累计 5 阶段未跑过全量）。E32–E76 各阶段只核了条件① ⇒ 连续 43 阶段误记「未达触发条件」；E77 补核并补跑。
- **触发条件核实**：L1 全量最后一次实跑 = c46 §五十五（E31 · 2026-12-25 · 122 套）；此后 E32→E76 累计 **43** 阶段未再跑全量 ⇒ 条件②**自 E36 起即已成立**（E35 台账自述「累计 4 阶段」是最后一次正确计数）。
- **跑批实测**：`node tools/run-gui-suites.cjs`（全量四表 SELF 25 + ISOLATED 6 + FIXTURE 3 + REAL 88 = 122 套）⇒ 轮次目录 `C:\Temp\ecclaw-verify\runs\2026-12-28T02-41-13-909Z-56844`；终值 **3969 PASS / 0 FAIL / 5 SKIP**，有红套件 **0** 套，新增红点 **0** 项。
- **差分判读**：差分器 `node tools/regress-diff.cjs`（基线 = E31 权威轮 summary，本轮 = E77 summary，带 `--logs`）⇒ 套件数 122 → 122；PASS 3935 → 3969（Δ 34）· FAIL 5 → 0（Δ -5）· SKIP 5 → 5（Δ 0）。**全绿**：本轮 122 套零红点，与 E31 基线逐套差分后**无新增红点**。
- **红点逐套归类**（家规行 18 三档）：

- 本轮 **零红点**（无任何套件 FAIL>0）。

- **PASS 减少但 FAIL 未增**：

- 无「PASS 减少但 FAIL 未增」的套件。

- **单跑复核**：- 定向单跑复核：**本轮无需执行** —— L1 全量终值 **3969 PASS / 0 FAIL / 5 SKIP（0 个套件有红）**，差分器「新增红点 0 项 / 待单跑复核清单 0 项 / 必须单跑复核 0 项」⇒ 按 `AGENTS.md` 行 18 三档判读，本轮无「必须单跑复核」对象，故不另起定向复核轮（家规行 21「不重复跑旧套件」）。
- 诚实边界：E31 轮的三套有红在本轮是**自愈**（`agent-guard` 2/5 → 7/0；`phase4u` / `phase58` 断言跑全），即**本轮零红点**这一结论来自「本轮全量实测 + 与基线逐套差分 + 跑批器零断言/零缺段自检」三重交叉，不是靠与基线数字相等推断出来的。
- **勘误**：`docs/relay/c46-gate-baseline.md` 顶部新增「L1 触发条件口径勘误（E77 登记）」条 —— §五十六（E32）–§九十八（E76）各节「零源码 / 零套件改动 ⇒ 未达 L1 触发条件」的归因**只核条件①、漏核条件②**；历史行**不作批量改写**（保持各阶段原始记录可追溯），只补权威勘误；`AGENTS.md` 行 15 下补计数口径注（自上一次全量实跑起每阶段计 1，达 5 即触发，与是否改源码无关）。
- **判据边界**：本轮**零产品代码改动** ⇒ L1 只用于证伪「长期未跑全量期间积累了静默回归」，不产出新功能；未跑真站套件（`phase3s` / `phase3q`）· 未出包 · 未起接力链（用户未下达激活指令）；本轮 6 个文件已按用户逐文件点名授权入库并 push（`54af751` E77 内容 6 文件 + 本回执 hash 与入库状态回填 5 文件）；`origin/main` 推送前 ahead 1 / behind 0，本回执提交后 push 同步。「同名同数」只说明与基线一致，不单独构成「无回归」的证明。

## 三十九、L1 全量触发判定自动化（E78）

- **为什么有这一节**：E77 交接卡 §三 候选 4 —— 把「距上次 L1 全量已 N 阶段」从**人工数**改成**机器判定**。E77 查明 E32–E76 各阶段台账只核了触发条件①、漏核条件②而连续漏跑全量，根因之一就是「阶段数靠人工数、易数漏」。本节记 E78 落地的判定机制。
- **判定口径（唯一真源 = `tools/l1-stage-count.cjs` 头部 + `docs/relay/l1-full-runs.json`）**：① 一个阶段 = `task.md` 里一个「## 第N阶段」小节，**按阶段序**计（**不按 E 批次号** —— E 号只在 E20 之后连续，早期有断层）；② 上次 L1 全量所在的阶段**本身不计入**；③ 当前在飞阶段计 1（已入台账则不重复计数）；④ 条件②阈值 **5**，effective count **≥ 5** 即触发；⑤ 计数按「阶段序 > 基线序的标题条数」算 ⇒ 事后回填的旧序标题被自动排除。
- **本轮实测判定**：`node tools/l1-stage-count.cjs --stage=E78 --stage-ordinal=299 --json=C:\Temp\ecclaw-verify\e78\l1-stage-count-e78.json` ⇒ **EXIT 0**：上次 L1 = E77（序 298 · 2026-12-28 · 122 套 **3969/0/5**）；**条件① 未触发**（自 2026-12-28 起 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` 零改动，git 取证 commits 空）；**条件② 未触发**（已闭合 **0** + 在飞 **1** = **1 / 5**）⇒ **本阶段按 L0 即可，未跑 L1 全量、未跑任何 GUI 套件**（零产品改动 ⇒ 无受影响族；家规行 21 不重复跑旧套件）。
- **顺带查实的台账数字错误**：E77 各台账写的「E32→E76 累计 **43** 阶段未再跑全量」**实为 45 个阶段**（按 `task.md` 逐段数：E32 = 序 253 … E76 = 序 297，共 **45** 个；探针间隔审计独立复算 = 45，E 标签逐个列出 E32…E76）。E35 台账自述的「累计 4 阶段」是最后一次**正确**计数。**结论不变**（45 ≥ 5 ⇒ 条件②自 E36 起成立，E77 补跑全量仍正确），只是数字要订正 ⇒ 按 E77 定的纪律「历史行不批量改写」，只在 c46 顶部加 E78 勘误条 + §一百 记明细。
- **台账体检**：阶段标题 **296** 条 · 序号重复 **2** 组（第三阶段必做 1/2 · 第九十三阶段第一轮/第二轮）· 轮次标题 **10** 条 · 序回退 **47** 处 —— 全在早期区（序 ≤ 100），远低于任何 L1 基线（**E31 = 序 252**），不影响计数。
- **新增资产**：`tools/l1-stage-count.cjs`（只读探针）· `tools/l1-stage-count-selftest.cjs`（自测 **76 / 0**，T1–T11 全自造夹具）· `docs/relay/l1-full-runs.json`（L1 实跑登记表，**只追加**；E31 + E77 两条）。
- **门禁恒等**：e36 973/0 · e35 102/0 · out 99/0 · gui 219/0 · ecommerce 1574/0 WARN 3 —— 与 E77 基线**逐项恒等**（铁律 23 ⇒ 门禁基线不加节）。
- **边界**：零产品代码改动 ⇒ 无需 build；未跑真站套件（`phase3s` / `phase3q`）；已按用户逐文件点名授权入库并 push（3 个 commit：`519faec` + `df344a0` + 本回执）；未起接力链；**用户未显式勾选选题**（取 E77 卡明确建议的候选 4）。详见报告 `docs/ecommerce-integration/ec-78-report.md` §六。

## 四十、L1 门禁闭环：判定写进家规 + 实跑登记流程化（E79）

- **为什么有这一节**：E78 交接卡 §三 候选 1（把 L1 判定写进家规）+ 候选 2（登记表写入流程化）—— E78 卡 §七 的**推荐**是候选 1。E78 把「该不该跑全量」变成了机器判定，但**判定入口还没写进家规**、**实跑登记还靠人记得追加** ⇒ 这两处正是「下一次又绕开」的后门，本节记 E79 的闭环。
- **家规补注（`AGENTS.md` 行 16 · 触发条件本身一字未改）**：① **判定入口** —— L1 全量的触发判定**一律走探针** `node tools/l1-stage-count.cjs`，**不再人工数阶段、不再人工核条件②**；判定未过时，台账里**不要**写「未达触发条件」，改写探针输出。② **登记义务** —— 每跑完一次 L1 全量，**必须**用 `node tools/l1-record-run.cjs --summary=<跑批 summary> --stage=<E 号> --stage-ordinal=<阶段序> [--scope=<gui-run-scope.json>]` 往 `docs/relay/l1-full-runs.json` **追加**一条（**只追加、不改历史条目**）。③ 顺带**订正数字**：行 16 的「连续 43 阶段漏跑」→ **45**（E78 已实测勘误：E32 = 序 253 … E76 = 序 297，共 45 个）。
- **本轮实测判定**：`node tools/l1-stage-count.cjs --stage=E79 --stage-ordinal=300` ⇒ **EXIT 0**：上次 L1 = E77（序 298 · 122 套 3969/0/5）；条件① **未触发**；条件② **2 / 5 未触发**（已闭合 1 + 在飞 1）⇒ **本阶段按 L0 即可，未跑 L1 全量、未跑任何 GUI 套件**（零产品改动 ⇒ 无受影响族）。
- **新增登记工具**：`tools/l1-record-run.cjs`（解析 summary → 校验「是不是全量轮」→ **只追加**写登记表；拒绝乱序 / 重复 / 非递增；原子写；**不自动登记**，只在显式调用时写文件）· 自测 `tools/l1-record-run-selftest.cjs` **46 / 0**（T1–T6，全自造夹具）。
- **真数据校准**：登记工具对 E77 轮**真** summary + **真** `gui-run-scope.json` 干跑 ⇒ 解析出 **122 套 · PASS 3969 / FAIL 0 / SKIP 5 · 有红 0**，scope 判定为**全量轮**（`picked=0` · `only=''` · `selected=122` · `ran=122`）—— 与 E77 台账数字**逐字相等**（独立复算，非引用）；另一路用已登记的 ordinal 298 干跑 ⇒ **EXIT 1 明确拒绝**（「只追加、不覆盖」对真数据成立）。
- **家规 ↔ 探针互锁**：探针自测新增 **T12（4 条）** —— `AGENTS.md` 必须同时指向 `l1-stage-count.cjs` · `l1-full-runs.json` · `l1-record-run.cjs`，且**不得**残留「连续 43 阶段漏跑」的旧数字 ⇒ **家规被改漏 ⇒ 自测变红**。探针自测 76 → **80**。
- **门禁恒等**：e36 973/0 · e35 102/0 · out 99/0 · gui 219/0 · ecommerce 1574/0 WARN 3 —— 与 E78 基线**逐项恒等**（铁律 23 ⇒ 基线不加节）。
- **边界**：零产品代码改动 ⇒ 无需 build；未跑真站套件（`phase3s` / `phase3q`）；已按用户逐文件点名授权入库并 push（3 个 commit：`f25896c` + `6f9f7d8` + 本回执）；未起接力链；**用户未显式勾选选题**（按铁律 10 取 E78 卡推荐项 + 候选 2）。详见报告 `docs/ecommerce-integration/ec-79-report.md` §五 / §七。

## 四十一、imgA / imgB 字符串形态列禁（E80）

- **为什么有这一节**：E79 交接卡 §三 的**推荐**是候选 1 = E76 候选 2「`string` 在 imgA / imgB 禁用 + 迁移 E68 21.17 `commaInStr` 断言」—— E41–E79 的 e36 静态守卫已连做多轮静态判定，这是**唯一还没动的产品侧尾巴**（E76 §八 曾把它列为「仍不列禁」的边界）。
- **本轮实测判定**：`node tools/l1-stage-count.cjs --stage=E80 --stage-ordinal=301` ⇒ **EXIT 0**：上次 L1 = E77（序 298 · 122 套 3969/0/5）；条件① **未触发**；条件② **3 / 5 未触发**（已闭合 2 + 在飞 1）⇒ **本阶段按 L0 即可，未跑 L1 全量、未跑任何 GUI 套件**（零产品改动 ⇒ 无受影响族）。
- **改了什么**：内部冻结常量 `REGION_ENGINE_ARG_CHECKS`（**不导出**）中 `diffNoiseRegions` 的 imgA（第 1 参）/ imgB（第 2 参）forbiddenForms **增列 `string`** ⇒ 字面量字符串记 badCalls reason = `arg-1-string` / `arg-2-string`；三元两分支均含禁用字面量时仍按 E72 口径记 `arg-<N>-conditional`。**区域参数形态表 `REGION_ENGINE_ARG_FORMS` 逐字未变**；导出数仍 **63**。
- **迁移了哪 4 条既有断言**（条数不变、判据不弱化）：E68 21.17「字符串内逗号不切分」⇒ 仍证明**不误报 `too-many-args`**、改记 `arg-2-string` · E71「字符串占位不列禁」⇒ 改记 `arg-2-string` · E72「imgB 三元字符串分支放行」⇒ 改记 `arg-2-conditional` · E73「imgB 整体括号三元含字符串分支放行」⇒ 改记 `arg-2-conditional`。
- **门禁**：e36 自测 973 → **985 / 0**（迁移 4 条不计增减 + 新增 21.26 组 **12** 条）；e35 **102/0** · out **99/0** · gui **219/0** · ecommerce **1574/0 WARN 3** —— 逐项恒等（铁律 23 ⇒ 只登记 e36 一项的基线变更）。离线复核 **16 / 0**：导出名集合一致 · 除两个语义变更导出外全部导出逐字一致 · `REGION_ENGINE_ARG_FORMS` 逐字未变 · **真实源码扫描结果与 E79 基线逐字一致** · E79 基线版本对同一批用例全放行（证明行为变化仅由本轮引入）· usage 顺序 E75 < E76 < E80 < E44。端到端实跑 `ok: true` / `problems: []` / 三项内嵌门禁 baselineMatch 全 true / 51 张 PNG。
- **边界**：零产品代码改动 ⇒ 无需 build；未跑真站套件（`phase3s` / `phase3q`）；已按用户逐文件点名授权「7 个文件入库并推送」入库并 push（3 个 commit：`b09c820` feat(verify) 4 文件 + `cebccb9` docs(ledger) 3 文件 + 本回执 5 文件）；**用户未显式勾选选题**（按铁律 10 取 E79 卡推荐项）；未起接力链。详见报告 `docs/ecommerce-integration/ec-80-report.md` §五 / §七。

## 四十二、L1 全量实跑登记接进跑批器（E81）

- **为什么有这一节**：E80 交接卡 §三 的**推荐**是候选 1 = E79 候选 3「登记工具接进跑批器」—— 家规行 16 已把「每跑一次 L1 全量必须登记」写成**义务**，但 E79 的实现是**纯显式调用**（跑完再手敲一次 `l1-record-run`）⇒ 漏登记 ⇒ 探针基线偏旧 ⇒ 阶段计数偏大（方向保守，但浪费一轮全量）。本轮把它从**人工纪律**升级为**代码层保证**。
- **本轮实测判定**：`node tools/l1-stage-count.cjs --stage=E81 --stage-ordinal=302` ⇒ **EXIT 0**：上次 L1 = E77（序 298 · 122 套 3969/0/5）；条件① **未触发**；条件② **4 / 5 未触发**（已闭合 3 + 在飞 1）⇒ 按家规**并非必须**跑全量；本轮**主动**跑一次（自动登记的唯一端到端实证缺口 + 顺带闭合条件② + 与 E80 交接卡「E81/E82 必须跑一次 L1 全量并登记」一致）。
- **改了什么**：`tools/run-gui-suites.cjs`（**79,682 B** · 1817 行 · sha256 前 16 `FAC6C9EC4AC8C431`，E80 为 70,006 B / 1577 行，`git diff --numstat` = **+240 / -0**，纯 LF）—— ① 顶部 `require('./l1-record-run.cjs')` **复用** E79 的 `parseSummary` / `parseScope` / `validateRound` / `appendRun` / `writeAtomic`（**不复制第二份逻辑**）；② 新增**纯函数** `planL1AutoRecord(input)` ⇒ `{ status, reasons, notes, run, next, message }`，status ∈ `missing-args` / `skipped` / `rejected` / `error` / `recorded`；③ 新增**有盘包装** `autoRecordL1Run(opts)`（读产物 → 纯函数判定 → `writeAtomic` 原子写，**异常只告警不崩**，支持 `dryRun`）；④ CLI 新增 `--l1-stage` / `--l1-stage-ordinal` / `--l1-registry` / `--l1-date` / `--l1-dry-run`（**不带参数 ⇒ 老用法零变化、不登记**）；⑤ 接线点落在 `writeRunScope(...)` 之后、**按 bad 判定退出的那行之前**，打印 `L1 登记：…`，**退出码仍只由 bad 决定**；⑥ `module.exports` 增两个新导出。
- **登记口径（安全边界）**：**只有全量轮登记**（定向轮 `picked>0` / `only≠''` ⇒ skipped；scope 未落盘 ⇒ skipped）· `selected ≠ ran` 或 `ran ≠ 套件数` ⇒ **rejected** · `appendRun` 抛错 ⇒ error · 登记表**只追加、不改历史条目** · **登记失败不改变跑批退出码**。
- **自测**：并入既有 `tools/run-gui-suites-selftest.cjs` **T22 组 26 条**（不另起套件文件，守家规行 21）⇒ gui 自测 219 → **245 / 0**；**全部用自造夹具**（summary / scope / 临时登记表落 `C:/Temp/ecclaw-runner-selftest`），**不碰真表**。
- **离线复核**：`C:\Temp\ecclaw-verify\e81\verify81.cjs` ⇒ **20 / 0 全绿**（用 E77 **真** summary + **真** scope 回放到**临时登记表**）—— 回放计数与 E77 已登记条目**逐字相等** · 真表 sha256 **前后未变**（零污染）· 定向轮 ⇒ skipped · 同阶段重复登记 ⇒ error。
- **端到端实跑**：`node tools/run-gui-suites.cjs --l1-stage=E81 --stage-ordinal=302 --l1-date=2026-12-28` ⇒ **EXIT 0**：**122** 套 · PASS **3970** · FAIL **0** · SKIP **4** · 有红 **0** 套；收尾打印 `L1 登记：已追加 E81（序 302）· 122 套 · PASS 3970 / FAIL 0 / SKIP 4`；登记表**追加**一条 E81 / 序 302（E31 / E77 两条历史条目逐字未变）。
- **门禁**：e36 **985/0** · e35 **102/0** · out **99/0** · gui **245/0**（**基线变更项**，+26）· ecommerce **1574/0 WARN 3** · L1 探针 **80/0** · 登记工具 **46/0** —— 除 gui 外**逐项恒等**（铁律 23 ⇒ 只登记 gui 一项）。
- **边界**：零产品代码改动 ⇒ 无需 build；未跑真站套件（`phase3s` / `phase3q`）；**用户未显式勾选选题**（按铁律 10 取 E80 卡推荐项）；未起接力链。详见报告 `docs/ecommerce-integration/ec-81-report.md` §五 / §七。
- **入库回执（2026-12-28）**：已按用户逐文件点名授权入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) `a9e01e1`（5 文件：跑批器 · 自测 · L1 登记表 · E81 报告 · 本节）· docs(ledger) `670ddc5`（3 文件：c46 · README · task）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e81-2026-12-28.md` 按家规**不入库**。**跑后复探针**（E82 / 序 303）⇒ **EXIT 0**：上次 L1 切到 E81 / 序 302 · 122 套 3970/0/4，条件① 未触发，条件② 由 **4/5 归零到 1/5** ⇒ 判定 **NOT_TRIGGERED** ⇒ E82 不必跑全量。

## 四十三、L1 差分器与探针合并口径（E82）

- **为什么有这一节**：E81 交接卡 §三 的**推荐**是候选 1 = E79 候选 4「L1 差分器与探针合并口径」—— 家规行 16 把「L1 全量判定 + 登记」都做成了机器判定，但**跑批产物的 summary 解析**仍是**两份各写各的**实现：登记工具 `tools/l1-record-run.cjs` 用**宽口径**，差分器 `tools/regress-diff.cjs` 用**窄口径** ⇒ 同一份 summary 两个口径 ⇒ 长期漂移。本节记 E82 把两者合并成唯一实现。
- **本轮实测判定**：`node tools/l1-stage-count.cjs --stage=E82 --stage-ordinal=303` ⇒ **EXIT 0**（JSON **2,447 B**）：上次 L1 = **E81**（序 302 · 2026-12-28 · 122 套 **3970/0/4**）；条件① **未触发**（`changed: []`）；条件② **1 / 5 未触发**（已闭合 0 + 在飞 1 = E82）⇒ 判定 **`NOT_TRIGGERED`** ⇒ 本阶段**并非必须**跑 L1 全量（台账改写探针输出，不写「未达触发条件」）；台账体检 阶段标题 **300** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处；相邻 L1 间隔 **45**（E31 序 252 → E77 序 298）+ **3**（E77 → E81）。
- **改了什么**：新增**唯一实现** `tools/lib/gui-summary.cjs`（**5,531 B** · 135 行 · sha256 前 16 `96C1C3378CAA1257`，纯 LF）—— 导出 `STAT_LINE_RE` / `SUITE_LINE_RE` / `parseSuiteRows(text)` / `summarize(text)`；`parseSuiteRows` ⇒ `{ rows, missingCounts }`（每 row 含 `name/pass/fail/skip/skipKnown/class/red`，**SKIP 缺席 ⇒ `skip=null` 三态未知**）；`summarize` ⇒ `{ suites, pass, fail, skip, redSuites, missingSkip, missingCounts, suiteNames, rows, byName }`，`byName` 为 **Map**（同名以最后一行为准）。改 `tools/l1-record-run.cjs`（**11,919 B** · 295 行 · sha256 前 16 `30B787BDC15DF027`，E79 为 12,415 B，**+18/-37**）—— `parseSummary` 改为对 `summarize` 做 **8 字段老形状投影**（字段名/个数/语义逐字不变，`module.exports` 仍 **7 键** ⇒ 对外行为零变化）。改 `tools/regress-diff.cjs`（**37,106 B** · 776 行 · sha256 前 16 `B29E1DB3E2ECECFE`，E81 为 35,663 B，**+29/-18**）—— 新增 `parseSummaryFull(file)` / `parseSummary(file)`（返回 `byName`），调用点改用共享汇总；第 615–618 行新增 **`[摘要缺计数]`** 提示（**只提示、不改判定**）。
- **口径合并（共享实现 + 两侧保留显式记账差异）**：共享口径取**宽口径**（登记工具现行口径），因为探针实测它是窄口径的**超集**（真实 E81 summary 上「只窄 = 0」）⇒ 差分器变**严**（不再整行漏掉 5 类变体形态，含「`class=TRUE_RED` 但 FAIL=0」这一类**漏红点**）。**两侧刻意保留**两处差异 —— ① 套件数：登记按**行数**计 / 差分按**唯一套件名**计；② SKIP 缺席：登记按 **0** 计并记 `missingSkip` / 差分保持**三态未知** ⇒ **两侧数字不必相等**；该差异**写在共享模块文件头一处**，杜绝再各写一份实现。
- **自测**（并入既有文件，守家规行 24）：`tools/regress-diff-selftest.cjs` 新增 **T28**（5 种变体形态上两侧解出同一批套件：登记侧 5 套 / 差分侧 5 套 / 套件名逐字一致 / PASS·FAIL 合计一致 / 变体行不再被当成「本轮新增套件」）+ **T29**（解不出 PASS/FAIL 的行两侧都不算套件 + 差分器 `[摘要缺计数]` 提示并点名该行）⇒ **185 → 198 / 0**；`tools/l1-record-run-selftest.cjs` 新增 **T7**（共享模块 **10 条**：导出齐全 / 套件数·PASS·SKIP 合计与登记侧一致 / 登记侧 `parseSummary` 仍 8 字段 / 共享 rows 与登记侧逐套计数一致 / 缺 PASS-FAIL 进 `missingCounts` / SKIP 缺席共享侧三态未知 / 登记侧按 0 计并记 `missingSkip` / `byName` 是 Map）⇒ **46 → 56 / 0**。
- **黄金输出比对**（改码前先抓、改码后再比）：真实 **E77 → E81** 语料，`node tools/regress-diff.cjs` 的 stdout **逐字相等**（plain **375 B**）· `--related=phase81,phase88` 变体 stdout **逐字相等**（**375 B**）· `--json=` 产物**逐字相等** ⇒ **老用法输出零变化**。
- **门禁**：e36 985 / 0 · e35 102 / 0 · out 99 / 0 · gui **245/0** · ecommerce 1574 / 0 / WARN 3 · L1 探针 **80/0** · 登记工具 **56/0**（**基线变更项** +10）· 差分器 **198/0**（**基线变更项** +13）—— 两项基线变更已在 `docs/relay/c46-gate-baseline.md` §一百零四登记「基线值 + 变更来源」（铁律 23）。
- **边界**：零产品代码改动 ⇒ 无需 build；**未跑 L1 全量、未跑任何 GUI 套件**（探针 `NOT_TRIGGERED` 且无受影响族）；未跑真站套件（`phase3s` / `phase3q`）；**用户未显式勾选选题**（按铁律 10 取 E81 交接卡 §三 推荐项）；未起接力链。详见报告 `docs/ecommerce-integration/ec-82-report.md` §五 / §七。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) `40ebaf3`（7 文件：共享模块 + 2 工具 + 2 自测 + E82 报告 + 本节）· docs(ledger) `857ef77`（3 文件：c46 · README · task）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e82-2026-12-28.md` 按家规**不入库**。

## 四十四、summary 解析口径的唯一真源与家规 ↔ 代码互锁（E83）

- **为什么有这一节**：E82 把跑批 summary 的解析合并成唯一实现 `tools/lib/gui-summary.cjs`（登记工具与差分器共用），但**真源只写在代码文件头的注释里**，家规仍只写「差分判读用工具」⇒ 下一棒若只改一侧就会重新漂移，且**没有任何机器断言拦着**。E83 把这条口径**写进家规**，并加一条**机器互锁断言**（仿 E79 的 T12 做法：家规被改漏即变红）。
- **本轮实测判定**：`node tools/l1-stage-count.cjs --stage=E83 --stage-ordinal=304` ⇒ **EXIT 0**（JSON **2,563 B**）：上次 L1 = **E81**（序 302 · 2026-12-28 · 122 套 **3970/0/4**）；条件① **未触发**（`changed: []`）；条件② **2 / 5 未触发**（已闭合 1（E82）+ 在飞 1（E83 · 序 304））⇒ 判定 **`NOT_TRIGGERED`** ⇒ 本阶段**并非必须**跑 L1 全量（台账改写探针输出，不写「未达触发条件」）；台账体检 阶段标题 **301** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处；相邻 L1 间隔 **45**（E31 序 252 → E77 序 298）+ **3**（E77 → E81）。选题普查 `node tools/axe-census.cjs F:/soft` ⇒ **EXIT 0**，**14,396 B**（docx 88 / xlsx 84 / pptx 42 / pdf 151）。
- **改了什么**：① `AGENTS.md`（**28,060 B** · 132 行 · sha256 前 16 `1CFB2CDF979956D7` · 纯 LF · 无 BOM · numstat **+1/-0**）在「登记义务」条之后新增一条「**summary 解析口径的唯一真源（E83 · 2026-12-28 补注）**」—— 唯一解析实现 = `tools/lib/gui-summary.cjs`；登记工具与差分器**必须共用**、**不得各自再写一份解析**；两侧**刻意保留**的两处**记账差异**（① 套件数：登记按行数 / 差分按唯一名；② SKIP 缺席：登记按 0 计 / 差分保持三态未知）**只写在该文件头**；差分器 `[摘要缺计数]` **只提示、不改判定**；改了唯一真源必须跑三份自测。② `tools/l1-stage-count-selftest.cjs`（**23,079 B** · 373 行 · sha256 前 16 `AE1AD1AF7FE3EE4A` · numstat **+40/-1**）新增 **T13** 组 **11** 条 ⇒ **80 → 91 / 0**（并入既有文件，未另起套件，守家规行 24）。
- **T13 互锁断言（11 条 = 家规侧 5 + 代码侧 6）**：**家规侧** —— 家规指向唯一真源模块 · 家规写明「唯一真源」语义 · 家规写明两处记账差异 · 家规写明 `[摘要缺计数]` 只提示不改判定 · **判别性负例**（把家规里的唯一真源路径全量抽掉后，指针判定必须变红 ⇒ 断言本身有效、不是摆设）；**代码侧** —— 唯一真源模块存在 · 导出 4 个符号（`STAT_LINE_RE` / `SUITE_LINE_RE` / `parseSuiteRows` / `summarize`）· 模块文件头写明两处记账差异 · 登记工具与差分器**都** require 共享模块 · 两个消费者**不再自带**套件行正则（无本地 `SUITE_LINE_RE` / `STAT_LINE_RE` 定义）· 两个消费者**不再自带** `PASS=` / `FAIL=` 解析正则（不得绕过唯一真源）。
- **门禁**：e36 985 / 0 · e35 102 / 0 · out 99 / 0 · gui 245 / 0 · ecommerce 1574 / 0 / WARN 3 · L1 探针 **91 / 0**（**基线变更项**，80 → 91）· 登记工具 56 / 0 · 差分器 198 / 0 —— 仅探针自测一项基线变更，其余七项与 E82 基线**逐项恒等**（铁律 23）。黄金输出：真实 **E77 → E81** 语料，差分器 stdout 与 `--json=` 产物与 E82 抓的黄金**逐字一致**（本轮不碰差分器 ⇒ 老用法输出零变化）。
- **边界**：**零产品代码改动** ⇒ 无需 build；**未跑 L1 全量、未跑任何 GUI 套件**（探针 `NOT_TRIGGERED` 且无受影响族）；未跑真站套件（`phase3s` / `phase3q`）；**用户未显式勾选选题**（按铁规 10 取 E82 交接卡 §三 推荐候选 1）；未起接力链。详见报告 `docs/ecommerce-integration/ec-83-report.md`。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) 9c55895（4 文件：家规 `AGENTS.md` + 探针自测 + E83 报告 + 本节）· docs(ledger) 4df48ce（3 文件：c46 · README · task）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e83-2026-12-28.md` 按家规**不入库**。

## 四十五、E77 → E81 逐套件差分判读正式成文 + 判读结论成文要求写进家规（E84）

- **为什么有这一节**：E81 相对 E77「无新增红点」此前只有结论、没有成文的逐套件判读；E83 只把「解析口径」写进家规，没写「判读结论的正式成文要求」。E84 用新差分器 `tools/regress-diff.cjs` 把真实 E77 → E81 语料判读成文，并把这条要求补进家规。
- **本轮实测判定**：`node tools/l1-stage-count.cjs --stage=E84 --stage-ordinal=305` ⇒ **EXIT 0**（JSON **2,675 B** · `1AFE6F1D45B4A8CC`）：上次 L1 = **E81**（序 302 · 2026-12-28 · 122 套 **3970/0/4**）；条件① **未触发**；条件② **3 / 5 未触发**（已闭合 2（E82 · E83）+ 在飞 1（E84 · 序 305））⇒ 判定**未触发** ⇒ 本阶段按 L0 受影响族即可；台账体检 阶段标题 **302** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处；相邻 L1 间隔 **45**（E31 序 252 → E77 序 298）+ **3**（E77 → E81）。选题普查 `axe-census-131.json` **14,396 B**（docx 88 / xlsx 84 / pptx 42 / pdf 151）。
- **逐套件判读（E77 → E81）**：套件 **122 → 122**（新增 0 / 消失 0）· PASS **3969 → 3970**（+1）· FAIL **0 → 0** · SKIP **5 → 4**（-1）· 有红套件 0；**唯一计数变化 `phase96-e2e.cjs` PASS 59 → 60 / SKIP 2 → 1 / FAIL 0**（条件断言「发送有明确结果（内核在跑但 60s 内没回…）」由跳过转为实际执行并 PASS，读原始日志确认）；**新增红点 0**（必须单跑复核 0 · 红点自愈 0 · 同名同数噪声 0 · PASS 减少但 FAIL 未增 0）⇒ 结论 = **无新增红点（全绿）**，无需单跑复核。差分器 `--json=` 产物 **23,658 B** · sha256 前 16 `F3154BC31A2556AA` 与 E82 黄金**逐字一致**。
- **改了什么**：① `AGENTS.md`（**28,690 B** · 133 行 · sha256 前 16 `DBD6450F409F4864` · 纯 LF · 无 BOM · numstat **+1/-0**）在「SKIP 语义」条之后新增「**判读结论必须正式成文（E84 · 2026-12-28 补注）**」：四栏缺一不可（新增 / 消失 / 计数变化 / 红点归属）；只写一句「无新增红点」不算成文；PASS 与 SKIP 的此消彼长要写明套件与条件断言（读原始日志确认）。② 台账五份成文。
- **门禁**：e36 985 / 0 · e35 102 / 0 · out 99 / 0 · gui 245 / 0 · ecommerce 1574 / 0 / WARN 3 · L1 探针 91 / 0 · 登记工具 56 / 0 · 差分器 198 / 0 —— 八项与 E83 基线**逐项恒等**（零新增断言 ⇒ 无基线变更登记，铁律 23）。
- **边界**：**零产品代码改动** ⇒ 无需 build；**未跑 L1 全量、未跑任何 GUI 套件**（探针未触发且无受影响族）；未跑真站套件（`phase3s` / `phase3q`）；**用户未显式勾选选题**（按铁律 10 取 E83 交接卡 §三 推荐候选 1）；未起接力链。详见报告 `docs/ecommerce-integration/ec-84-report.md`。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(ledger) feae4bd（3 文件：家规 `AGENTS.md` + E84 报告 + 本节）· docs(ledger) f36f369（3 文件：c46 · README · task）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e84-2026-12-28.md` 按家规**不入库**。

## 四十六、判读结论正式成文要求机器互锁（T14）（E85）

- **为什么有这一节**：E84 把「判读结论必须正式成文」写进家规第 24 行，但**没有机器断言拦着** —— 下一棒若只在 handoff 写一句「无新增红点」、不落四栏判读，当轮门禁照样全绿。E85 仿 E83 的 T13 互锁做法，在既有探针自测并入 T14，把这条要求锁进机器断言。
- **本轮实测判定**：`node tools/l1-stage-count.cjs --stage=E85 --stage-ordinal=306` ⇒ **EXIT 0**（JSON **2,787 B** · `4CAC512311DB49D6`）：上次 L1 = **E81**（序 302 · 2026-12-28 · 122 套 **3970/0/4**）；阶段台账已闭合 **303** 个阶段（末阶段序 305）；条件① **未触发**；条件② **4 / 5 未触发**（已闭合 3（E82 · E83 · E84）+ 在飞 1（E85 · 序 306））⇒ 判定**未触发** ⇒ 本阶段按 L0 受影响族即可（距阈值 1 个阶段，**E86 将达 5/5 触发 L1 全量**）；台账体检 阶段标题 **303** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处；相邻 L1 间隔 **45** + **3**。选题普查 `axe-census-132.json` **14,396 B** · `CDD345EF4DDA2455`（docx 88 / xlsx 84 / pptx 42 / pdf 151）。
- **改了什么**：① `AGENTS.md`（**28,846 B** · 133 行 · sha256 前 16 `28138289AE1610EA` · 纯 LF · 无 BOM · numstat **+1/-1**）第 24 行末补 T14 互锁指向：「家规该条被改漏（四栏 / 「不算成文」/ 差分器指向）⇒ 探针自测 **T14** 变红」。② `tools/l1-stage-count-selftest.cjs`（**25,745 B** · 403 行 · sha256 前 16 `60ECE437FD013125` · numstat **+31/-1**）新增 **T14** 组 **9** 条 ⇒ **91 → 100 / 0**（并入既有文件，未另起套件）。
- **T14 断言（9 条 = 家规侧 5 + 样例侧 2 + 判别性负例 2）**：家规有「判读结论必须正式成文」条 · 该条写明四栏（新增 / 消失 / 计数变化 / 红点归属）· 该条写明「只写一句『无新增红点』不算成文」· 该条指向差分器 `tools/regress-diff.cjs` · 该条写明 PASS 与 SKIP 的此消彼长须读原始日志确认；样例节存在（c46 §一百零六 · E84 · E77 → E81）· 样例节含四栏字样（切片限 §一百零六 至下一 `## ` 节）；判别性负例 —— 抽掉家规该条「红点归属」后四栏判定必须变红 · 抽掉差分器指向后指针判定必须变红。
- **门禁**：e36 985 / 0 · e35 102 / 0 · out 99 / 0 · gui 245 / 0 · ecommerce 1574 / 0 / WARN 3 · L1 探针 **100 / 0**（**基线变更项**，91 → 100，来源 T14）· 登记工具 56 / 0 · 差分器 198 / 0 —— 其余七项与 E84 基线**逐项恒等**（铁律 23 ⇒ 只登记探针一项，基线值与变更来源已写进 c46 §一百零七）。
- **边界**：**零产品代码改动** ⇒ 无需 build；**未跑 L1 全量、未跑任何 GUI 套件**（探针 4/5 未触发且无受影响族）；未跑真站套件（`phase3s` / `phase3q`）；**用户未显式勾选选题**（按铁律 10 取 E84 交接卡 §三 推荐候选 1）；未起接力链。详见报告 `docs/ecommerce-integration/ec-85-report.md`。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) 124d8e6（4 文件：家规 `AGENTS.md` + 探针自测 + E85 报告 + 本节）· docs(ledger) f32dff3（3 文件：c46 · README · task）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e85-2026-12-28.md` 按家规**不入库**。

## 四十七、台账早期区噪声治理 —— 「均在早期区」从硬编码改为实测护栏 + T15（E86）

- **为什么有这一节**：探针 `tools/l1-stage-count.cjs` 的台账体检输出行写着「（均在早期区，不影响计数）」，注释写「这些异常全在阶段序 100 以下的早期区」—— **都是写死的文字，不是量出来的**。E86 只读量化（`C:/Temp/ecclaw-verify/e86/ledger-noise-audit.json`）发现：序号重复 **2** 组（序 3 / 序 93）· 序回退 **47** 处（最大涉及序 99）· 轮次标题 **10** 条（**最高到阶段序 228**，远超「100 以下」）⇒ 噪声最大序 **228**。结论「不影响计数」仍成立（228 < E31 基线序 252 < 上次 L1 基线序 302），但**依据靠猜**。本轮把隔离从硬编码改成**实测护栏**，并加 T15 机器断言锁住。
- **本轮实测判定**：`node tools/l1-stage-count.cjs --stage=E86 --stage-ordinal=307` ⇒ **EXIT 0**：上次 L1 = **E81**（序 302 · 2026-12-28 · 122 套 **3970 / 0 / 4**）；阶段台账已闭合 **304** 个阶段（末阶段序 306）；条件① **未触发**；条件② **已触发 5 / 5**（已闭合 4（E82 · E83 · E84 · E85）+ 在飞 1（E86 · 序 307））⇒ **判定已触发 ⇒ 必须跑 L1 全量并登记** ⇒ 已跑：**122 套 · PASS 3969 / FAIL 0 / SKIP 5**（红点套件 **0**），登记表已追加 **E86（序 307）**。普查 `axe-census-133.json` **14,396 B** · `CDD345EF4DDA2455`（与 E85 同）。
- **改了什么**：① `tools/l1-stage-count.cjs`（**20,873 B** · 501 行 · sha256 前 16 `83E6970E864530B5` · numstat **+43/-7**）：注释改写为实测数字；`analyzeStageLedger` 增返 `duplicateMaxOrdinal` / `descentMaxOrdinal` / `roundMaxOrdinal` / `noiseMaxOrdinal`；新增纯函数 `assessLedgerNoise(audit, baselineOrdinal)`（噪声最大序 < 基线序 ⇒ `confined:true`；否则 `out_of_bounds`）与 `formatLedgerAuditLine(audit, baselineOrdinal)`（被隔离写「噪声最大序 N < 上次 L1 基线序 M ⇒ 不影响计数（实测）」，越界写「越界告警，须人工复核」，无噪声写「无噪声」）；JSON payload 增 `ledger_noise`；导出两函数。② `tools/l1-stage-count-selftest.cjs`（**29,283 B** · 441 行 · sha256 前 16 `C73B0D87CCA6C9F9` · numstat **+40/-1**）新增 **T15** 组 **10** 条 ⇒ **100 → 110 / 0**（并入既有文件，未另起套件）。
- **T15 断言（10 条 = 真仓侧 6 + 夹具侧 4）**：四类最大序为整数 · `noiseMaxOrdinal` = 三类最大序的 max · 重复序号与轮次标题最大序独立重算一致 · 真仓噪声被隔离在最后 L1 基线序之下（实测）· 真仓体检行含「噪声最大序」与「实测」且不含「越界告警」· 真仓 CLI 输出不再含硬编码「均在早期区」；越界夹具（序 400 轮次标题 · 基线 302）⇒ `confined=false` · 越界夹具体检行出现「越界告警」且不写「不影响计数」· **判别性**：越界夹具基线抬到 500 ⇒ `confined` 翻转为 `true` · 无噪声夹具 ⇒ `noiseMaxOrdinal=0` / 行写「无噪声」。
- **E81 → E86 四栏正式判读（家规行 24）**：套件 122 → 122（新增 0 / 消失 0）· PASS 3970 → 3969（-1）· FAIL 0 → 0 · SKIP 4 → 5（+1）· 有红套件 0；唯一计数变化 `phase96-e2e.cjs` PASS 60 → 59 / SKIP 1 → 2（条件断言「发送有明确结果（内核在跑但 60s 内没回 —— 文案由纯函数断言兜底）」由 PASS 回落为 SKIP，读原始日志确认，非回归；PASS+SKIP 恒定 61）；新增红点 0（必须单跑复核 0 · 红点自愈 0 · 同名同数噪声 0 · PASS 减少但 FAIL 未增 1）⇒ 结论 = 无新增红点（全绿），无需单跑复核
- **门禁**：e36 985 / 0 · e35 102 / 0 · out 99 / 0 · gui 245 / 0 · ecommerce 1574 / 0 / WARN 3 · L1 探针 **110 / 0**（**基线变更项**，100 → 110，来源 **T15**）· 登记工具 56 / 0 · 差分器 198 / 0 —— 其余七项与 E85 基线**逐项恒等**（铁律 23 ⇒ 只登记探针一项，基线值与变更来源已写进 c46 §一百零八）。
- **边界**：**零产品代码改动** ⇒ 无需 build、未出包；**本轮已跑 L1 全量**（条件② 5/5 触发）；未跑真站套件（`phase3s` / `phase3q`）；**用户未显式勾选选题**（按铁律 10 取 E85 交接卡 §三 推荐候选 1）；未起接力链。详见报告 `docs/ecommerce-integration/ec-86-report.md`。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) bf2b4a1（5 文件：探针 + 探针自测 + E86 报告 + 本节 + L1 登记表 `docs/relay/l1-full-runs.json`）· docs(ledger) 320ec14（3 文件：c46 · README · task）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e86-2026-12-28.md` 按家规**不入库**。

## 四十八、跨几何端到端实跑（DPR=1 家族外通道）—— 启动器透传 Electron 参数验证 statusBarMask.fallback 与 Markdown 未适配提示行（E87）

> 日期：2026-12-28 · 批次：E87 顺延批次 · 性质：**工具侧改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-87-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百零九

- **为什么有这一节**：E76 候选 3「跨几何端到端」自 E77 起连续多轮以「需改环境」搁置；本机屏幕工作区 1463×775 CSS、DPR 1.75 ⇒ PNG 恒为参考几何 2522×1357。本轮走验收判据的「或」分支（DPR 变化切到家族外），不动显示设置、不改产品代码。
- **改动**：`tools/start-sandbox-electron.ps1`（**6,125 B** · 94 行 · `0B4A2CACE2956D7A`）在 `CreateProcess` 之前新增可选透传：`if ($env:ECCLAW_ELECTRON_EXTRA_ARGS) { $cmd += ' ' + $env:ECCLAW_ELECTRON_EXTRA_ARGS }`；未设环境变量时命令行逐字不变。
- **端到端实跑**（`ECCLAW_SANDBOX=1` · `ECCLAW_ELECTRON_EXTRA_ARGS=--force-device-scale-factor=1` · `node tools/e36-visual-audit.cjs --out C:/Temp/ecclaw-verify/e87-audit`）：几何探针 DPR **1** · 内视口 / PNG **1440×900**（pngMatch true · 未被工作区夹住）· 28 张 PNG 全 1440×900 · 参考几何 2522×1357 与家族（2520–2522 × 1355–1577）之外；顶层 **ok true** / problems [] / error ""；`compareCleanVsData`：known 2 · content 12 · bar 0 · 几何变化 0，`statusBarMask` scanned 12 / adapted 0 / **fallback 12**（reason 全为 `geometry-outside-family`）/ skipped 0；Markdown 第 38 行出现「⚠ 状态条矩形掩膜未适配（E63…）」逐条列 12 页；内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0/WARN 3。
- **未验**：家族内 `adapted > 0`（2522×1518 / 2520×1577，需更高工作区）；本轮端到端未带 `--interaction`；未跑 L1 全量（探针条件② 1/5 未触发）；未跑真站套件；未出包；push 未完成（SSL 握手失败），E86 4 + 本轮 commit 待补推。
- 详见报告 `docs/ecommerce-integration/ec-87-report.md`；**用户未显式勾选选题**（铁律 10 三处标注）。
- ****入库回执（2026-12-28）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败 exit 128；E86 4 commit + E87 3 commit 待网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) `25c0ddb`（3 文件：`tools/start-sandbox-electron.ps1` + `docs/ecommerce-integration/ec-87-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `203c463`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e87-2026-12-28.md` 按家规**不入库**。

## 四十九、跨几何交互态端到端（DPR=1 家族外通道，带 --interaction）—— 交互态对照 fallback 3 条 + Markdown 两处未适配提示行（E88）

> 日期：2026-12-28 · 批次：E88 顺延批次 · 性质：**验证 + 台账轮**（零代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-88-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百一十

- **为什么有这一节**：E87 用 `ECCLAW_ELECTRON_EXTRA_ARGS=--force-device-scale-factor=1` 完成家族外（1440×900）主态端到端，但未带 `--interaction` ⇒ 交互态对照为空；本轮补跑交互态档。
- **改造**：无（零代码改动）；沿用 E87 启动器透传开关。
- **端到端实跑**（`ECCLAW_SANDBOX=1` · `ECCLAW_ELECTRON_EXTRA_ARGS=--force-device-scale-factor=1` · `node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e88-audit`）：几何 DPR **1** · 内视口 / PNG **1440×900** · **51 张 PNG**（干净 14 + 有数据 14 + 交互干净 8 + 交互有数据 15）全 1440×900 · geometryProbes 4 · 家族外；顶层 **ok true** / problems [] / error ""。
- **主态对照**（compareCleanVsData）：known 2 · content 12 · bar 0 · 几何变化 0；`statusBarMask` scanned 12 · adapted 0 · **fallback 12**（`geometry-outside-family`）· skipped 0。
- **交互态对照**（compareInteractionCleanVsData）：known 4 · content 3 · bar 0 · 几何变化 0；`statusBarMask` scanned 3 · adapted 0 · **fallback 3**（`geometry-outside-family`：`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）· skipped 0。
- **Markdown**：两处「⚠ 状态条矩形掩膜未适配（E63…）」提示行 —— 第 62 行（主态 12 页）与第 71 行（交互态 3 页）；ok / problems 未被改写。内嵌门禁 out 99/0 · gui 245/0（内嵌基线 219 陈旧）· ecom 1574/0/WARN 3，exit 0。
- **边界**：未验家族内 `adapted > 0`（需更高屏幕工作区 / 用户授权改显示设置）；未跑 L1 全量（条件② 2/5）· 未跑真站套件 · 未出包 · 未起接力链；push 未完成（SSL 握手失败 exit 128；E86 4 + E87 3 + 本轮 commit 待补推）；**用户未显式勾选选题**（铁律 10 三处标注）。详见 `docs/ecommerce-integration/ec-88-report.md`。
- ****入库回执（2026-12-28）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败 exit 128；E86 4 + E87 3 + E88 3 commit 待网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：docs(verify) `c08b956`（2 文件：`docs/ecommerce-integration/ec-88-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `334100e`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e88-2026-12-28.md` 按家规**不入库**。

## 五十、同步 e36 内嵌门禁 gui 基线 219 → 245（端到端三项 baselineMatch 全 true）（E89）

> 日期：2026-12-29 · 批次：E89 顺延批次 · 性质：**工具侧小修 + 端到端复核**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-89-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百一十一

- **为什么有这一节**：E81 把 `run-gui-suites-selftest` 自测条数 219 → 245 后，e36 内嵌 `GATES` 的 gui 基线仍写 219 ⇒ E87/E88 端到端报告 `baselineMatch:false`（fail=0 不计 problems，但属噪声/失真）。
- **改动**：`tools/e36-visual-audit.cjs`（**199,798 B** · 3,614 行 · `79F7EF1867E33C83`）第 59 行 `gui` 的 `baseline.pass` **219 → 245**（+1/-1）；out 99 / ecom 1574/0/3 未动；`baseline` 只作对照列，不判失败。
- **开工判定**：push 补推成功（`3fa4feb..dadcbd7`，10 个本地 commit，`origin/main...HEAD` = `0 0`）；探针 EXIT 0（JSON 3,088 B · `F02EB24C7F440129`）：条件① 未触发 · 条件② **3 / 5** 未触发 ⇒ 未跑 L1 全量、未跑 GUI 回归套件。
- **验证**：e36 自测 **985 / 0**；默认几何端到端（`--out C:/Temp/ecclaw-verify/e89-audit`，ECCLAW_SANDBOX=1）几何 2522×1357 · 28 张 PNG · ok true / problems [] · compareCleanVsData known 2 / content 10 / bar 2 · statusBarMask scanned 12 · adapted 0 · fallback 0 · 内嵌门禁 out 99/0 · gui **245/0** · ecom 1574/0/WARN 3 三项 `baselineMatch:true`。
- **边界**：未验家族内非参考几何 `adapted > 0`（需更高屏幕工作区）；未跑 L1 全量（3/5）；未跑真站套件；未出包；未起接力链；**用户未显式勾选选题**（铁律 10 三处标注）。详见 `docs/ecommerce-integration/ec-89-report.md`。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：feat(verify) `8f13364`（3 文件：`tools/e36-visual-audit.cjs` + `docs/ecommerce-integration/ec-89-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `4eaf7c6`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e89-2026-12-29.md` 按家规**不入库**。

## 五十一、家族内参考几何（默认 2522×1357）带 `--interaction` 端到端复核（交互态 bar 3 / 未适配提示行 0）（E90）

> 日期：2026-12-29 · 批次：E90 顺延批次 · 性质：**零代码改动验证轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-90-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百一十二

- **为什么有这一节**：`--interaction` 交互态此前只在 E87/E88 的家族外几何（DPR=1 · 1440×900）跑过，两次都出现 `statusBarMask.fallback 3` + 交互态 `content 3` + Markdown 两处「未适配」提示行；家族内参考几何 + `--interaction` 一直没端到端跑过。
- **改动**：**零代码改动**（`tools/**` / `src/**` / `electron/**` / `resources/**` 全未动）⇒ 无需 build。
- **开工判定**：探针 EXIT 0（JSON 3,200 B · `725F0AB45CEEC485`）：已闭合 308（末阶段序 310）· 条件① 未触发 · 条件② **4 / 5** 未触发 ⇒ `NOT_TRIGGERED` ⇒ 未跑 L1 全量、未跑 GUI 回归套件；台账体检 序号重复 2 组 · 序回退 47 处 · 噪声最大序 228 < 基线 307 ⇒ confined。
- **验证**：e36 自测 **985 / 0**；默认几何带 `--interaction` 端到端（`--out C:/Temp/ecclaw-verify/e90-audit`，ECCLAW_SANDBOX=1）EXIT 0：几何 **2522×1357** · **51 张 PNG**（主态 14+14 · 交互态干净 8（声明 15 含 7 张环境豁免）· 交互态有数据 15）· 探针 4 组 / 8 次 pngMatch 全 true · **ok true / problems [] / error ""**；主态对照 known 2 / content 10 / bar 2 · statusBarMask scanned 12 / **adapted 0** / **fallback 0**；交互态对照 same 1 / diff 7 / onlyB 7 / known 4 / **content 0** / **bar 3**（page-chat-side · page-help-search · page-settings-search）· statusBarMask scanned 3 / **adapted 0** / **fallback 0**；Markdown「未适配」逐条提示行 **0 条**；内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0/WARN 3 三项 `baselineMatch:true`。
- **与 E88 对照**：家族外 DPR=1 时 fallback 12 / 3 且 content 12 / 3；家族内 2522×1357 时 fallback 全 0、交互态 content 归 0、3 张差异正确归入 bar ⇒ 掩膜「家族内直接生效」正面实证。
- **边界**：未验家族内非参考几何 `adapted > 0`（需更高屏幕工作区）；未跑 L1 全量（4/5）；未跑真站套件；未出包；未起接力链；**用户未显式勾选选题**（铁律 10 三处标注）。详见 `docs/ecommerce-integration/ec-90-report.md`。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) f368168（2 文件：`docs/ecommerce-integration/ec-90-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) 7603abc（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e90-2026-12-29.md` 按家规**不入库**。

## 五十二、条件② 5/5 触发的 L1 全量回归轮（122 套 · 3969 PASS / 0 FAIL / 5 SKIP · 与 E86 差分四栏全零）（E91）

> 日期：2026-12-29 · 批次：E91 顺延批次 · 性质：**零代码改动验证轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-91-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百一十三

- **为什么有这一节**：E86（序 307）上次 L1 全量后已闭合 E87–E90 四个阶段 + E91 在飞 = 5/5，L1 协议条件② 强制触发全量回归；本轮跑全量并与 E86 做四栏差分。
- **改动**：**零代码改动**（`tools/**` / `src/**` / `electron/**` / `resources/**` 全未动）⇒ 无需 build；唯一入库的产物改动是跑批器自动追加的 `docs/relay/l1-full-runs.json` E91 条目（+10 行）。
- **开工判定**：探针 EXIT 0（JSON 3,307 B · `1D9D42FE01B8E236`）：已闭合 309（末阶段序 311）· 上次 L1 E86 序 307（122 套 3969/0/5）· 条件① 未触发（三文件 changed []）· 条件② **5 / 5 已触发** ⇒ `TRIGGERED` ⇒ 必须跑 L1 全量；台账体检 序号重复 2 组 · 序回退 47 处 · 噪声最大序 228 < 基线 307 ⇒ confined。
- **验证**：e36 自测 **985 / 0**；L1 全量（`node tools/run-gui-suites.cjs --l1-stage=E91 --l1-stage-ordinal=312`，ECCLAW_SANDBOX=1）**EXIT 0**：`=== ALL: 3969 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===` · ZERO 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0 · SKIP 5（phase89 1 · phase95 2 · phase96 2）· 跑批器自动登记「已追加 E91（序 312）· 122 套 · PASS 3969 / FAIL 0 / SKIP 5」。
- **与 E86 差分**：`regress-diff` EXIT 0（JSON 56,316 B · `CE614C02E0F30E27`）：套件 122 = 122 · PASS 3969 = 3969 · FAIL 0 = 0 · 新增套件 0 · **新增红点 0**（必须单跑 0）· 消失套件 0 · 红点自愈 0 · 同名同数噪声 0 · 计数变化 0 套 · `logSummaryMismatch []` · `logSources` 122 · 文本结论「扣除「新增红点」后 PASS=3969 FAIL=0」。
- **边界**：未跑 L0 受影响族单跑（零代码改动、无受影响族）；未跑真站套件；未出包；未起接力链；**用户未显式勾选选题**（铁律 10 三处标注）。详见 `docs/ecommerce-integration/ec-91-report.md`。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) `af50235`（2 文件：`docs/ecommerce-integration/ec-91-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `02b0d3b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（6 文件：上述 5 文件 + L1 跑批器自动登记的 `docs/relay/l1-full-runs.json` E91 条目）；`handoff-ecclaw-ecommerce-e91-2026-12-29.md` 按家规**不入库**。

## 五十三、探针 NOT_TRIGGERED（1/5）下的零代码只读复核轮：台账体检 · L1 间隔审计 4 段 · E91 推断补证（E92）

> 日期：2026-12-29 · 批次：E92 顺延批次 · 性质：**零代码改动验证轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-92-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百一十四

- **为什么有这一节**：E91（序 312）跑完上次 L1 全量后计数器重置，E92 在飞为第 1 个阶段 ⇒ 探针 NOT_TRIGGERED；E91 卡 §三 仅剩两项需授权候选，备用候选 3 为零风险文档/验证小步 ⇒ 本轮把探针侧只读审计正式成文并补证 E91 推断，不改代码、不改历史台账。
- **改动**：**零代码改动**（`tools/**` / `src/**` / `electron/**` / `resources/**` 全未动）⇒ 无需 build；`docs/relay/l1-full-runs.json` 未变（未跑 L1，无自动登记）。
- **开工判定**：探针 EXIT 0（JSON **3,027 B** · `2922B2D20622AD6C` · generated_at `2026-12-29T01:03:57.001Z`）：上次 L1 E91 序 312（122 套 3969/0/5）· 已闭合 310（末阶段序 312）· 自上次 L1 已过 已闭合 0 + 在飞 1 = **1 / 5** · 条件① 未触发（三文件 changed [] · git_status ok）· 条件② 未触发（count 1 < 5）⇒ **NOT_TRIGGERED**（按 L0 受影响族即可；零代码改动 ⇒ 无受影响族）；台账体检 阶段标题 310 条 · 序号重复 2 组 · 轮次标题 10 条 · 序回退 47 处 · 噪声最大序 228 < 基线 312 ⇒ confined。
- **只读复核**：① 台账体检——序号重复 2 组（序 93 行 2254/2273「第二轮 / 第一轮」· 序 3 行 3379/3460「必做 2 / 必做 1」）· 序回退 47 处（最大序 99）· 轮次标题 10 条（最大序 228）· 噪声最大序 228 < 基线 312 ⇒ `confined`（只记录，不改历史台账）；② L1 相邻间隔 4 段——E31→E77 **45**（ord 252→298 · 唯一历史漏跑，E78 已勘误订正）· E77→E81 **3**（298→302）· E81→E86 **4**（302→307）· E86→E91 **4**（307→312 · 本轮新出现段，条件② 阈值 5 的必然结果）；③ E91 推断补证——E86 与 E91 两轮 summary 的 SKIP 行逐套件一致（`phase89-e2e.cjs` PASS=19 FAIL=0 SKIP=1 · `phase95-e2e.cjs` PASS=561 FAIL=0 SKIP=2 · `phase96-e2e.cjs` PASS=59 FAIL=0 SKIP=2，合计 5）⇒ SKIP 5 为既有豁免、非 E91 新增；④ 跨轮语料指纹 `axe-census` **EXIT 0**（14,396 B · `CDD345EF4DDA2455`，与 E82–E85 同值 ⇒ 语料未变）。
- **验证**：e36 自测 **985 / 0**（实跑 · EXIT 0）；探针 EXIT 0；`axe-census` EXIT 0；未跑 GUI 套件 / L1 全量（未触发、无受影响族）。
- **边界**：未动历史台账（只记录不重排）；未选需授权候选 1（家族内非参考几何 `adapted > 0` 端到端 · 需更高屏幕工作区）与候选 2（真站套件 `phase3s` / `phase3q` · 家规禁用）；未出包；未起接力链；**用户未显式勾选选题**（铁律 10 三处标注）。详见 `docs/ecommerce-integration/ec-92-report.md`。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) `b6126a2`（2 文件：`docs/ecommerce-integration/ec-92-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `7879ad8`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件：上述 5 文件）；`docs/relay/l1-full-runs.json` 本轮未变（未跑 L1）；`handoff-ecclaw-ecommerce-e92-2026-12-29.md` 按家规**不入库**。

## 五十四、家族内非参考几何（2522×1518）下 e36 视觉审计掩膜适配通道端到端实测：`adapted 23` / `fallback 0`（E93）

> 日期：2026-12-29 · 批次：E93 顺延批次 · 性质：**零代码改动验证轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-93-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百一十五

- **为什么有这一节**：E88 覆盖家族外几何（DPR=1 / 1440×900 ⇒ `statusBarMask.fallback` 12 / 3），E90 覆盖家族内**参考**几何（2522×1357 ⇒ `adapted` 0 / `fallback` 0），**家族内但非参考**的几何（高度 ∈ 1355–1577 且 ≠ 参考 1357）这一格一直缺实测；本轮用户显式授权切更高显示模式后补齐该格。
- **改动**：**零代码改动**（`tools/**` / `src/**` / `electron/**` / `resources/**` 全未动）⇒ 无需 build；**不改显示缩放**（175% 保持 ⇒ DPR 恒 1.75）；`docs/relay/l1-full-runs.json` 未变（未跑 L1，无自动登记）。
- **开工判定**：探针 EXIT 0（JSON **3,143 B** · `5CAEF3BB7B727527` · generated_at `2026-12-29T01:16:20.118Z`）：上次 L1 E91 序 312（122 套 3969/0/5）· 已闭合 **311**（末阶段序 313）· 自上次 L1 已过 已闭合 1 + 在飞 1 = **2 / 5** · 条件① 未触发（三文件 changed [] · git_status ok）· 条件② 未触发（count 2 < 5）⇒ **NOT_TRIGGERED**（零代码改动 ⇒ 无受影响族 ⇒ 不跑 GUI / L1）；台账体检 阶段标题 **311** 条 · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（最大序 228）· 噪声最大序 228 < 基线 312 ⇒ confined；`gaps` 4 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4）。
- **端到端实测**（用户已显式授权更高屏幕几何）：`ChangeDisplaySettings`（flags=1 持久化）把主显示由 2560×1440@59 切到 **2560×1600@60**（rc=0）· 15 s 间隔采样 **29** 次全为 2560×1600@60（无漂移）· 工作区高 775 → **867** CSS px ⇒ 窗口 PNG 变为 **2522×1518**（家族内、非参考几何）· `node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e93-audit` ⇒ **EXIT 0 · ok=true · problems [] · error ""**（01:49:05.509Z → 01:56:06.122Z）· 内视口 1441×867 · DPR 1.75 · pngMatch true · heightClamped true · 探针 8 次 / 4 组 changed 全 false · 截图 **51 张**（干净 14 · 有数据 14 · 交互干净 8 · 交互有数据 15，全部 2522×1518）· 内嵌门禁三项 `baselineMatch` 全 true（out 99/0 · gui 245/0 · ecom 1574/0/WARN 3）。
- **掩膜适配计数（核心）**：六口径 adapted / fallback —— `compareCleanVsData` KN 2/2/**2** · SB 12/**12**/0 · `compareDataVsRef` 0/0 · `compareCleanVsRef` 0/0 · `compareInteractionCleanVsData` KN 3/4/**3**（另有 `page-packages-probe.png` 走 `wholePage` / `declared-whole-page`）· SB 3/**3**/0 · `compareInteractionDataVsRef` KN 1/1/**1** · SB 1/**1**/0（`page-automation-delete-confirm.png` diff 423,105 · inside 0 · outside 423,105 · withinRect false ⇒ 同时计入 diffContent）· `compareInteractionCleanVsRef` KN 1/1/**1** · SB 0/0 ⇒ **adapted 合计 23 · fallback 0 · escaped 0 · skipped 0**；状态条矩形由 y1330–1349 自动适配为 **y1491–1510**（`geometryAdapted:true` · `geometryFallback:false`）· Markdown 32,312 B / 157 行 ·「未适配」提示行仅 **1** 条（L140，E63 说明性条目，非本轮告警）。
- **验证**：e36 自测 **985 / 0**（实跑 · EXIT 0）· 端到端 EXIT 0（ok=true）· 探针 EXIT 0；未跑 GUI 套件 / L1 全量（未触发、无受影响族）。
- **边界**：**显示模式未还原**（当前 2560×1600@60，原始 2560×1440@59；`ChangeDisplaySettings` 全变体 rc=-1 · `SetDisplayConfig` 两版均崩溃 0xC0000005 已停试 · UIA 未暴露分辨率下拉 · `computer_*` 在独立桌面不可见 ⇒ 不再重试）；驱动持久化推荐模式仍为 2560×1440（`NV_R&T` 不含 2560×1600）⇒ **重启 / 重新登录自动回落**，或手动在「设置 → 系统 → 显示 → 显示分辨率」选 2560×1440；未选真站套件（家规禁用）；未出包；未起接力链；运行期产物全落 `C:\Temp\ecclaw-verify\e93` 与 `C:\Temp\ecclaw-verify\e93-audit`。详见 `docs/ecommerce-integration/ec-93-report.md`。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) `1b9d6fbef9122fe913e69ba9c19450a4a3edd2b1`（2 文件：`docs/ecommerce-integration/ec-93-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `cc241d8f4cc1c7cec022ef9b297045a325e474dd`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件：上述 5 文件）；`docs/relay/l1-full-runs.json` 本轮未变（未跑 L1）；`handoff-ecclaw-ecommerce-e93-2026-12-29.md` 按家规**不入库**。

## 五十五、零代码只读复核轮：显示模式现状复核 + 几何家族可达性推演（家族内未测格按显示模式**不可达**）· 显示模式处置 SOP 成文（E94）

> 日期：2026-12-29 · 批次：E94 顺延批次 · 性质：**零代码改动只读复核轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-94-report.md` · SOP：`ec-94-display-mode-sop.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百一十六

- **为什么有这一节**：E93 用「改显示模式」补齐了家族内非参考几何 2522×1518（`adapted 23` / `fallback 0`），但**副作用未能还原**（`ChangeDisplaySettings` 全变体 rc=-1 · `SetDisplayConfig` 第二版 0xC0000005 崩溃 · UIA 打不进设置窗口 · `computer_*` 独立桌面不可见）⇒ 交接卡留下「零代码只读复核轮」与「家族内另一格」两个候选；本轮把失败路径沉淀成书面 SOP，并对「家族内另一格」做可达性预研。
- **改动**：**零代码改动**（`tools/**` / `src/**` / `electron/**` / `resources/**` 全未动）⇒ 无需 build；**未改显示模式**（全程只读）· **未改显示缩放**（175% ⇒ DPR 恒 1.75）；`docs/relay/l1-full-runs.json` 未变（未跑 L1）。
- **开工判定**：探针 EXIT 0（JSON **3,255 B** · `D3C268D48E78167E` · generated_at `2026-12-29T02:36:25.207Z`）：上次 L1 E91 序 312（122 套 3969/0/5）· 已闭合 **312**（末阶段序 314）· 自上次 L1 已过 已闭合 2 + 在飞 1 = **3 / 5** · 条件① 未触发（三文件 changed [] · git_status ok）· 条件② 未触发（count 3 < 5）⇒ **NOT_TRIGGERED**；台账体检 阶段标题 **312** 条 · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（最大序 228）· 噪声最大序 228 < 基线 312 ⇒ confined；`gaps` 4 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4）。
- **显示模式现状（只读复核）**：CIM 与 `EnumDisplaySettings` 一致 ⇒ **2560×1600@60**（原始 2560×1440@59）⇒ E93 副作用**仍未还原**；`NV_R&T` 仍含 `2560,1440`、**不含** `2560,1600` ⇒ 重启回落前提**仍成立**（仍属推断，未实测重启）。
- **可达性推演（核心成文）**：只读枚举 **132** 模式 / 30 组 (w,h) · 2560 宽**只有 1440 / 1600 两个高度**（idx 109/110 · 111–125；与 E93 独立枚举逐项一致 + CIM 互证）⇒ 家族（宽 2520–2522 × 高 1355–1577）内可得的 PNG 仅 **2522×1357**（E90 已覆盖）与 **2522×1518**（E93 已覆盖）⇒ **枚举模式下没有家族内未测格可达**；反解 pngH **1577** 需物理高 ≈ **1658.6**、pngH **1355** 需 ≈ **1438**（均未枚举 ⇒ 需自定义分辨率）⇒ **E93 候选 3「2520×1577」按原法不可达 ⇒ 降级**。
- **替代路径（推断 · 落 E95 代码轮）**：`electron/main/index.ts` 行 358–363 窗口创建 1440×900 CSS · 行 1191–1195 `window-toggle-maximize` 可 `unmaximize()` ⇒ 取消最大化 ⇒ PNG ≈ **2520×1514**（家族内新格 · 宽落在下沿 2520）⇒ **零显示模式改动**；窗口高度可显式指定 ⇒ 可对到 1355–1577 内任一格；审计工具现明确「不改窗口」（`tools/e36-visual-audit.cjs` 行 2886）⇒ 属工具代码轮，本轮不动手。
- **处置 SOP 成文**：新增 `docs/ecommerce-integration/ec-94-display-mode-sop.md`（§零 先决判据「能不能不改显示模式」· §一 切换前记录 · §二 唯一可用配方 flags=1 持久化 · §三 15 s 采样守卫 · §四 E93 失败矩阵 + 两条兜底 · §五 失败即停 · §六 四项授权前置）。
- **验证**：e36 自测 **985 / 0**（实跑 · EXIT 0）· 探针 EXIT 0 · 只读枚举脚本 EXIT 0 · axe-census EXIT 0（JSON 14,396 B · `CDD345EF4DDA2455`）；未跑 GUI 套件 / L1 全量（未触发 · 无受影响族）· 未跑端到端审计（本轮只读）。
- **边界**：显示模式**仍未还原**（当前 2560×1600@60）—— 本轮只读、未做任何切换尝试；「重启自动回落」与「取消最大化 ⇒ 2520×1514」均为**推断未实测**，已如实标注；枚举结构体 `dmDeviceName` 读回伪影 `CDD`（不参与判定，判定字段与 E93 快照 + CIM 双重互证）；pngH 线性模型仅 2 锚点（±1 px）；未改 `AGENTS.md`（家规未改）· 未选真站套件 · 未出包 · 未起接力链；运行期产物全落 `C:\Temp\ecclaw-verify\e94`。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `e242bee246497e7e08c92f67d91732011fad5865`（3 文件：`docs/ecommerce-integration/ec-94-report.md` + `docs/ecommerce-integration/ec-94-display-mode-sop.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `040b02e64ac99b65c127d397426d7eef6fe4676f`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（6 文件：上述 6 文件）
  - `docs/relay/l1-full-runs.json` 本轮未变（未跑 L1 全量，条件② 3/5 未触发）；`handoff-ecclaw-ecommerce-e94-2026-12-29.md` 按家规**不入库**（gitignored）。

## 五十六、渲染视口覆盖：几何家族内新格（PNG 2520×1558）· 零显示模式改动 / 零窗口外框改动 / 可逆（E95）

> 日期：2026-12-29 · 批次：E95 顺延批次 · 性质：**工具代码轮**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-95-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百一十七

- **为什么有这一节**：E90 覆盖家族内**参考**几何（2522×1357）、E93 覆盖家族内**非参考**几何（2522×1518），但家族（宽 2520–2522 × 高 1355–1577）内**仍有未测格**；E94 用只读枚举证明「按显示模式这条路**不可达**」，并给出「取消最大化 ⇒ PNG ≈ 2520×1514」的替代推演。本轮**先探针再落码**，结果推演被证伪（改窗口外框这条路在本仓走不通），改用**渲染视口覆盖**，并**实测落到新格 2520×1558**。
- **改动**：**工具代码轮**（`src/**` / `electron/**` / `resources/**` 全未动 ⇒ 无需 build）；新增 `tools/lib/cdp-viewport-override.cjs`（独立库 · 9 个导出）· 新增 `tools/cdp-viewport-override-selftest.cjs` · 改 `tools/e35-data-pageshots.cjs` · `tools/e37-interaction-shots.cjs` · `tools/e36-visual-audit.cjs`（新增 `--target-png`）· `tools/e36-visual-audit-selftest.cjs`（只同步 E35 锁值）。
- **新用法**：`node tools/e36-visual-audit.cjs [--interaction] [--out <目录>] --target-png <宽x高>` —— 例：`--target-png 2520x1558`。
  - 口径：PNG 像素 = `ceil(视口 CSS × DPR)`；目标 PNG 在给定 DPR 下的**可达区间** `(T−1)/d < v ≤ T/d` ⇒ 整数视口候选；区间为空 ⇒ 如实报「不可达」，不硬凑。
  - **落地与否以真实截图的 PNG IHDR 宽高为准**（不靠公式自证）；`dontSetVisibleSize` 先 true 后 false 各试一遍；视口夹 320×240 ~ 6000×4000。
  - **fail-closed**：覆盖未命中目标 PNG ⇒ 该轮 `report.error` 非空 ⇒ 审计 `problems` 非空、`ok:false` ⇒ 不产出「假覆盖」结论。
  - **不给 `--target-png` ⇒ 行为与从前逐字不变**（覆盖块由 `viewportOverride.targetPng` 把守）。
- **已知副作用（必须随结论一起说清）**：覆盖只改**渲染视口**，**OS 窗口外框不动**（`outerWidth/outerHeight` 保持原值）⇒ 零窗口副作用；但覆盖期间 `screen.availWidth/availHeight` 会被 CDP 改成整屏高度（本机 867 → 915，因为 `avail*` 无法通过该接口指定）⇒ **覆盖档下报告里的「工作区」一列不等于真实桌面工作区**；`Emulation.clearDeviceMetricsOverride` 可完全复原。
- **开工判定**：探针 EXIT 0（JSON **3,367 B** · `87663B82DD232340`）：上次 L1 E91 序 312（122 套 3969/0/5）· 已闭合 **313**（末阶段序 315）· 自上次 L1 已过 已闭合 3 + 在飞 1 = **4 / 5** · 条件① 未触发（三文件 changed [] · git_status ok）· 条件② 未触发（count 4 < 5）⇒ **NOT_TRIGGERED**；台账体检 阶段标题 **313** 条 · 序号重复 **2** 组 · 序回退 **47** 处 · 轮次标题 **10** 条 · 噪声最大序 **228** < 基线 312 ⇒ confined；`gaps` 4 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4）。
- **探针铁证**：探针 #1（页面级 CDP）⇒ `Browser.getWindowForTarget` **未实现**（`-32601`）；探针 #2（浏览器级会话 · Chrome/156.0.8078.75 · Electron/45.2.1）⇒ **同样未实现** ⇒ **不改产品代码就无法真改 OS 窗口外框**；而 `Emulation.setDeviceMetricsOverride(1440×890 @ DPR 1.75)` 成功 ⇒ `inner 1440×890` · `outer 1454×874` **未变** · **实测 PNG 2520×1558**，`clear` 后复原 PNG **2522×1518** ⇒ 可逆。
- **端到端实测**：`node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e95-audit --target-png 2520x1558` ⇒ **EXIT 0 · ok=true · problems [] · error ""**（03:23:50.599Z → 03:29:47.126Z）· 内嵌门禁三项 `baselineMatch` 全 true（out 99/0 · gui 245/0 · ecom 1574/0）· 截图 **51 张**（干净 14 · 有数据 14 · 交互干净 8 · 交互有数据 15）**全部 2520×1558** ⇒ 家族内**新格** · 四个取证状态覆盖全部 `ok/exact`（视口 1440×890 · DPR 1.75 · `attempts=1` · `dontSetVisibleSize=true`）· `outer 1454×874` 在 8 次探针中**全部未变** · 几何自检 pngMatch true / widthClamped false / heightClamped false / consistent true / changedGroups [] / switches [] · 掩膜 adapted **20**（KN 5 + SB 15）/ fallback **0** / escaped **0** · geometryMismatches 4（四个参考目录对照在旧几何 ⇒ downgraded ⇒ 掩膜不参与）。
- **验证**：新增自测 **63 / 0**（EXIT 0）· e36 自测 **985 / 0**（EXIT 0，断言数恒等）· e35 自测 **102 / 0** · ps-decode 自测 **35 / 0** · 探针 EXIT 0 · axe-census EXIT 0（JSON 14,396 B · `CDD345EF4DDA2455`）；未跑 GUI 套件 / L1 全量（未触发、无受影响族）。
- **边界**：**显示模式仍未还原**（当前 2560×1600@60 / 原始 2560×1440@59）—— 本轮全程只读显示模式、未做任何切换尝试（E93 已试尽的失败路径不再重试）；「覆盖期间工作区一列 ≠ 真实桌面工作区」为已知副作用；「覆盖任意家族内格」只实测过 2520×1558 一格；未改 `AGENTS.md`（家规未改）· 未选真站套件 · 未出包 · 未起接力链；运行期产物全落 `C:\Temp\ecclaw-verify\e95` 与 `C:\Temp\ecclaw-verify\e95-audit`。详见 `docs/ecommerce-integration/ec-95-report.md`。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) `05b02e12ae489c61613fadc89ed601828dab58d3`（6 文件：`tools/lib/cdp-viewport-override.cjs` + `tools/cdp-viewport-override-selftest.cjs` + `tools/e35-data-pageshots.cjs` + `tools/e36-visual-audit.cjs` + `tools/e37-interaction-shots.cjs` + `tools/e36-visual-audit-selftest.cjs`）
  - docs(verify) `914e06abcffcb476bcb0cccc3229b1edf37d8f20`（2 文件：`docs/ecommerce-integration/ec-95-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `b173a293b6e3207b00085aba904089d7fafd7490`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `docs/relay/l1-full-runs.json` 本轮未变（未跑 L1 全量，条件② 4/5 未触发）；`handoff-ecclaw-ecommerce-e95-2026-12-29.md` 按家规**不入库**（gitignored）。

## 五十七、L1 全量回归轮：差分四栏成文 + 跑批期抖动单跑复核（E96）

> 日期：2026-12-29 · 批次：E96 顺延批次 · 性质：**零代码改动回归轮**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-96-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百一十八

- **为什么有这一节**：E92–E95 连续四个阶段未跑 L1 全量，本轮（E96）条件② 累计到 **5 / 5** ⇒ **必须**跑 122 套全量。本节记的是**回归轮怎么判**：跑批 → 逐套差分 → 四栏成文 → 红点单跑复核 → 结论落到台账。E95 新增的 `--target-png`（渲染视口覆盖）本轮**未使用**，属几何轮能力，与本轮无关。
- **触发判定**：探针 EXIT 0（JSON **3,474 B** · `3A4CD817AAB4DCFB` · generated_at `2026-12-29T04:17:11.527Z`）：上次 L1 = E91 序 312（122 套 3969/0/5）· 已闭合 314 · 自上次 L1 已过 已闭合 4（E92 序 313 / E93 序 314 / E94 序 315 / E95 序 316）+ 在飞 1（E96 序 317）= **5 / 5** · 条件① 未触发（三文件 changed [] · git_status ok）· 条件② **已触发** · 判定 **TRIGGERED**。
- **跑批**：`node tools/run-gui-suites.cjs --l1-stage=E96 --stage-ordinal=317`（后台 · `ECCLAW_SANDBOX=1`）· 目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T04-18-24-818Z-54180/`（04:18:24.818Z → 04:53:17.389Z · 约 34 分 53 秒）· **ALL: 3968 PASS / 2 FAIL / 4 SKIP（1 个套件有红）** · ZERO 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0 · summary 5,343 B / 126 行 / sha16 `8A743F3F6169379E` · scope 6,559 B / 255 行 / sha16 `048741A4770BB348`（selected 122 = ran 122 · targeted false ⇒ 全量）· SKIP 明细 phase89 1 · phase95 2 · phase96 1 · 跑批器自动登记 E96（序 317 · 122 套 · 3968/2/4）⇒ `l1-full-runs.json` 现 6 条。
- **差分**：`node tools/regress-diff.cjs <E91>/gui-summary.txt <E96>/gui-summary.txt --logs=<E96 目录> --prev-logs=<E91 目录> --json=…` ⇒ EXIT 0（JSON 56,798 B / 1,892 行 / sha16 `7F0CFA65C2EF9A8E`）：**新增 1**（phase196 · 归属档 ②′ 同名数不同）· **消失 0** · **计数变化 1 套**（phase96 PASS 59→60 / SKIP 2→1，读原始日志确认 = 条件断言转实际执行并 PASS ⇒ 非回归）· **红点归属 ②′ ⇒ 必须单跑复核**。
- **单跑复核**：`node tools/run-gui-suites.cjs phase196` ⇒ **57 / 0 / 0 全绿** ⇒ **跑批期抖动**（不是产品回归）。判据：① 单跑同流程全绿 ② 批量里同流程前后步骤全 PASS ③ 两条红读的都是 `ecvk-kb-inject-result` 的「尚未注入」占位。本轮**未改产品、未改断言**。
- **验证**：e36 **985 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 / WARN 3** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** —— **八项逐项恒等**（L1 探针自测在跑批后一度 exit=1：登记表已有 E96 序 317 而 task.md 未落本阶段 ⇒ 补台账后复跑转绿）。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件 · 未跑端到端视觉审计 · 未出包 · 未起接力链 · 未改 `AGENTS.md` · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）。详见 `docs/ecommerce-integration/ec-96-report.md`。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - docs(verify) 062d35a7b1b87127e9e43354fe7563aedb914aa0（1 文件：`docs/ecommerce-integration/ec-96-report.md`）
  - docs(verify) 72b7df466992f9e9b3ee26fe37b682f2ebc252f5（2 文件：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/relay/l1-full-runs.json`）
  - docs(ledger) dc7bf997e0be8b007624046a11bbedf22a091c8c（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e96-2026-12-29.md` 按家规**不入库**（gitignored）。

## 五十八、几何家族两端实测覆盖（PNG 2520×1577 + 2520×1355）· 掩膜适配跨几何实证（E97）

> 日期：2026-12-29 · 批次：E97 顺延批次 · 性质：**零代码改动验证轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-97-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百一十九

- **为什么有这一节**：E95 建立「只覆盖渲染视口」这条路时**只实测了一格**（2520×1558），「覆盖任意家族内格」当时是**推断**。本轮把**家族两端各打一格** —— 上沿 **2520×1577**（E93/E94 点名判「按显示模式不可达」的那一格）与下沿 **2520×1355**（家族高度下边界）—— 把这条能力**从推断升级为已验证**。
- **改动**：**零代码改动**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 ⇒ 无需 build）；仅新增报告 `ec-97-report.md` 与本节、c46 §一百一十九、README §5.310、task 第三百一十八阶段。
- **新用法**（E95 已具备，本轮只换目标格）：`node tools/e36-visual-audit.cjs [--interaction] [--out <目录>] --target-png <宽x高>` —— 本轮两次：`--target-png 2520x1577` / `--target-png 2520x1355`。
  - 口径不变：PNG 像素 = `ceil(视口 CSS × DPR)`；目标 PNG 在给定 DPR 下的**可达区间** `(T−1)/d < v ≤ T/d` ⇒ 整数视口候选；区间为空 ⇒ 如实报「不可达」，不硬凑；**落地以真实截图的 PNG IHDR 宽高为准**；`dontSetVisibleSize` 先 true 后 false 各试一遍；视口夹 320×240 ~ 6000×4000；**fail-closed**（未命中 ⇒ 审计 `ok:false`）。
- **可达性速查（DPR 1.75）**：2520×1577 → 视口 **1440×901**（高 900.57<v≤901.14）· 2520×1355 → 视口 **1440×774**（高 773.71<v≤774.29）· 2520×1558（E95）→ 1440×890。
- **开工判定**：探针 EXIT 0（JSON **3,195 B** · `E9EEBC3FDC31897C`）：上次 L1 = E96 序 317（122 套 3968/2/4）· 已闭合 **315** · 自上次 L1 已过 已闭合 **0** + 在飞 1 = **1 / 5** · 条件① 未触发 · 条件② 未触发 · 判定 **NOT_TRIGGERED**；台账体检 阶段标题 **315** 条 · 序号重复 **2** 组 · 序回退 **47** 处 · 轮次标题 **10** 条 · 噪声最大序 **228** < 基线 317 ⇒ confined；`gaps` 4 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4）。
- **RUN A（2520×1577）**：EXIT 0（05:08:44.090Z → 05:14:33.832Z）· **ok=true · problems=[] · error=""** · 截图 **51 张全部 2520×1577**（逐张读 PNG IHDR 复核）· 视口 1440×901 · `outer 1454×874` 8 次探针全未变 · 几何自检 pngMatch true / consistent true / 未被工作区夹住 · 内嵌门禁三项 baselineMatch 全 true · 状态条锚定矩形 **y1550–1569**。
- **RUN B（2520×1355）**：EXIT 0（05:14:48.317Z → 05:20:45.722Z）· **ok=true · problems=[] · error=""** · 截图 **51 张全部 2520×1355** · 视口 1440×774 · `outer 1454×874` 全程未变 · 内嵌门禁三项 baselineMatch 全 true · 状态条锚定矩形 **y1328–1347**。
- **掩膜适配跨几何实证（E62）**：锚定矩形随几何自动重解析 —— 1357（参考）⇒ y1330–1349 · **1355 ⇒ y1328–1347** · 1518（E93）⇒ y1491–1510 · **1577 ⇒ y1550–1569**（均 × x259–526）；两轮无 escaped、无 fallback ⇒ 「只提示、不写 problems、不改 ok」语义**在新几何上保持不变**，掩膜通道**开箱可用、零代码零配置**。
- **验证**：e36 **985 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 / WARN 3** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** · 视口覆盖库自测 **63 / 0** —— **九项逐项恒等**；`l1-full-runs.json` 未变（仍 6 条）。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑 L1 全量（1/5）· 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md` · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）· 「家族内任意组合都能覆盖」**未穷举**（现 3 格实测）· RUN A 的 5 张同几何 diff **未逐张肉眼复核**。详见 `docs/ecommerce-integration/ec-97-report.md`。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - docs(verify) ca9b063847927c602b66a55188a753c6c24f341d（1 文件：`docs/ecommerce-integration/ec-97-report.md`）
  - docs(verify) d338e55379671175c18ed47ed45da194a92b16f9（1 文件：`docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) 84a5717443dfec109de3de2490fee558081953e9（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e97-2026-12-29.md` 按家规**不入库**（gitignored）。

## 五十九、覆盖档「工作区」口径修正（真实桌面工作区在覆盖生效前记录）（E98）

> 日期：2026-12-29 · 批次：E98 顺延批次 · 性质：**工具代码轮**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-98-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十

- **为什么有这一节**：E95 建立「只覆盖渲染视口」之后，连续三轮（E95/E96/E97）的报告都带着同一句口径提醒：**覆盖档下「工作区」一列 ≠ 真实桌面工作区** —— 因为 `Emulation.setDeviceMetricsOverride` **无法指定** `screen.avail*`，覆盖期间读到的永远是整屏值（本机 1463×915），而真实桌面工作区是 **1463×867**。本轮把这条遗留**修掉**：真实值在**覆盖生效前**采一次，写进报告。
- **改动**：**工具代码轮**（`src/**` / `electron/**` / `resources/**` 全未动 ⇒ 无需 build）；改 `tools/lib/cdp-viewport-override.cjs`（新增内部 `measureScreen` + 覆盖前记录 `preOverrideScreen`，导出集合仍 9 项）· 改 `tools/e36-visual-audit.cjs`（新增 `resolveRealWorkArea` + 摘要/成因文案 + 报告字段 `viewportOverrideRealScreen` + md 说明条，导出数仍 63）· 改 `tools/cdp-viewport-override-selftest.cjs`（+T9 5 条）· 改 `tools/e36-visual-audit-selftest.cjs`（+e98 8 条）。
- **怎么用（无新参数）**：用法与 E95 完全一致 —— `node tools/e36-visual-audit.cjs [--interaction] [--out <目录>] --target-png <宽x高>`。**不给 `--target-png` ⇒ 行为与从前逐字不变**（真实工作区只在本轮覆盖生效时才有；未覆盖时 `preOverrideScreen` 为空 ⇒ 报告口径与从前一致）。
- **新口径**：报告的「工作区」一列现在**同时**给两个值 ——「**覆盖档读数**」（探针实际读到的，本机 1463×915）与「**真实桌面工作区**」（覆盖生效前记录，本机 1463×867）；「是否被工作区夹住」的判定**仍按覆盖档读数**（覆盖是显式设定视口，本就不存在被系统夹住）。
- **开工判定**：探针 EXIT 0（JSON **3,311 B** · `76A381A617DA7FAE` · generated_at `2026-12-29T05:31:26.697Z`）：上次 L1 = E96 序 317（122 套 3968/2/4）· 已闭合 **316** · 自上次 L1 已过 已闭合 1（E97 序 318）+ 在飞 1（E98 序 319）= **2 / 5** · 条件① 未触发 · 条件② 未触发 · 判定 **NOT_TRIGGERED**；台账体检 阶段标题 **316** 条 · 序号重复 **2** 组 · 序回退 **47** 处 · 轮次标题 **10** 条 · 噪声最大序 **228** < 基线 317 ⇒ confined。
- **端到端实测**：`node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e98-audit --target-png 2520x1577` ⇒ **EXIT 0** · `ok=true` · `problems=[]` · `error=""` · 截图 **51 张全部 2520×1577**（逐张读 PNG IHDR 复核）· 视口 1440×901 · `outer 1454×874` 8 次探针全未变 · 几何自检 pngMatch true / consistent true / 未被工作区夹住 · 内嵌门禁三项 baselineMatch 全 true · **报告已同时给出「覆盖档读数 1463×915」与「真实桌面工作区 1463×867」**。
- **验证**：视口覆盖库自测 **68 / 0**（+5 · 新基线已登记）· e36 自测 **993 / 0**（+8 · 新基线已登记）· e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 / WARN 3** · ps-decode **35 / 0** —— 其余**逐项恒等**。
- **边界**：零产品代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑 L1 全量（2/5）· 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md` · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；旧 `screen.aw/ah` 字段语义**未改**（仍是覆盖档读数）⇒ 不影响既有夹住判定与几何指纹。详见 `docs/ecommerce-integration/ec-98-report.md`。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) 987452b3cffd91df54d6863f4fc731e443753b78（4 文件：`tools/lib/cdp-viewport-override.cjs` + `tools/e36-visual-audit.cjs` + `tools/cdp-viewport-override-selftest.cjs` + `tools/e36-visual-audit-selftest.cjs`）
  - docs(verify) dcf0923e5dcc0a3acd1a1d5925016262a6d08b27（2 文件：`docs/ecommerce-integration/ec-98-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) 3017926df73d6d14668dfd5b7bbaf48ee6970ae8（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e98-2026-12-29.md` 按家规**不入库**（gitignored）。

## 六十、几何家族新格实测覆盖（PNG 2522×1514 + 2520×1514）· E62 锚点在新高度 1514 上实证（E99）

> 日期：2026-12-29 · 批次：E99 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-99-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十一

- **为什么有这一节**：E94 §4.6 的覆盖矩阵里，**2520×1514** 一直挂着「家族内 · 非参考 · **未覆盖 · 可达**」；E95 走视口覆盖路线只打了 2520×1558，之后 E97 补了家族两端（2520×1577 / 2520×1355）⇒ 台账上「已验证」的还是 4 格。本轮把这一格补上，并顺带把**宽度 2522** 在覆盖路线下也打一次。
- **改动**：**零代码改动**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 ⇒ 无需 build、无需出包、无 L0 受影响族）。
- **怎么用（无新参数）**：用法与 E95–E98 完全一致 —— `node tools/e36-visual-audit.cjs [--interaction] [--out <目录>] --target-png <宽x高>`。**不给 `--target-png` ⇒ 行为与从前逐字不变**。
- **本轮两格与预期视口（DPR 1.75）**：**2522×1514 ⇒ 视口 1441×865** · **2520×1514 ⇒ 视口 1440×865**（PNG = `ceil(视口 × 1.75)`）。
- **开工判定**：探针 EXIT 0（JSON **3,423 B** · `9999477E6C17212A` · generated_at `2026-12-29T05:47:38.637Z`）：上次 L1 = E96 序 317（122 套 3968/2/4）· 已闭合 317 · 自上次 L1 已过 已闭合 2 + 在飞 1 = **3 / 5** · 条件① 未触发 · 条件② 未触发 · 判定 **NOT_TRIGGERED**；台账体检 阶段标题 **317** 条 · 序号重复 **2** 组 · 序回退 **47** 处 · 轮次标题 **10** 条 · 噪声最大序 **228** < 基线 317 ⇒ confined。
- **端到端实测**：**RUN A · PNG 2522×1514**（`--out C:/Temp/ecclaw-verify/e99-audit --target-png 2522x1514`）⇒ **EXIT 0** · `ok=true` · `problems=[]` · `error=""` · 截图 **51 张全部 2522×1514**（磁盘 PNG 逐张读 IHDR 复核）· 视口 **1441×865**（与推演一致）· DPR 1.75 · `outer 1454×874` **8 次探针全未变**（零窗口外框副作用）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=8` / `groupCount=4` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** ⇒ `baselineMatch` **全 true** · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**，`workAreaOverridden=true`）· 产物 JSON **154,279 B** / 5,085 行 / sha16 `5AAF6A2EFB212C22` + MD **33,360 B** / 155 行 / sha16 `5569358906F4A0C2`。 **RUN B · PNG 2520×1514**（`--out C:/Temp/ecclaw-verify/e99-audit-1514 --target-png 2520x1514`）⇒ **EXIT 0** · `ok=true` · `problems=[]` · `error=""` · 截图 **51 张全部 2520×1514**（磁盘 PNG 逐张读 IHDR 复核）· 视口 **1440×865**（与 E94 §4.5 推演逐字一致）· DPR 1.75 · `outer 1454×874` **8 次探针全未变**（零窗口外框副作用）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=8` / `groupCount=4` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** ⇒ `baselineMatch` **全 true** · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**）· 产物 JSON **154,227 B** / 5,085 行 / sha16 `CF19C03BE4D3A1DA` + MD **33,405 B** / 155 行 / sha16 `D6D42DA3A127CBDB`。
- **E62 锚定矩形跨几何实证**：状态条矩形在参考几何 2522×1357 下是 x 259–526 / y 1330–1349（左/底锚定）⇒ H=1514 推演 y **1487–1506**；**两轮实测逐字命中该推演值**：`geometryAdapted=true` · `geometryFallback=false` · 锚定矩形 **y1487–1506 × x259–526** · 每张差异 **2,431 px 全部落在矩形内**（`insidePixels=2431` / `outsidePixels=0` / `withinRect=true`）· 状态条噪声命中 **2 张**（干净 vs 有数据：page-chat / page-help）+ **3 张**（交互干净 vs 有数据：page-chat-side / page-help-search / page-settings-search）· 已知噪声白名单命中 2 / 2 / 2 / 4 张 · `knownNoiseRegionEscaped=false`（**无 escaped、无 fallback**）⇒ 掩膜通道在**家族内从未测过的高度 1514** 上开箱可用。
- **验证**：十项自测**逐项恒等**（e36 993/0 · 视口覆盖库 68/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0）；导出数 e36 63 / 库 9 —— 零代码改动 ⇒ 无需 build、无基线变更登记。
- **边界**：零产品代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑 L1 全量（3/5）· 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md` · **未改窗口**（外框 1454×874 全程未变）· 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；家族内仍有大量未测格 ⇒ 「已验证 5 格」不是全家族穷举证明。详见 `docs/ecommerce-integration/ec-99-report.md`。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - docs(verify) f7c2a4f446cbe0e9bb2cbff5648cad065a185356（1 文件：`docs/ecommerce-integration/ec-99-report.md`）
  - docs(verify) ead811ea0b1bba13fa61fd43b014be5470122f22（1 文件：`docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) d85b0234b3fbb383413cc0f448e276707f9f6f70（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e99-2026-12-29.md` 按家规**不入库**（gitignored）。

## 六十一、几何家族「可达格清单」穷举 + 可达范围边界两角实测（E100）

> 日期：2026-12-29 · 批次：E100 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等）· 报告：`ec-100-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十二

- **为什么有这一节**：E94–E99 六轮里「几何家族」一直被当成连续矩形引用，台账里还留着一条由此推出的错误结论（家族其余格需要用户级自定义分辨率）。本轮用穷举把家族还原成**可达格集合**，再把可达范围的两个端点实测掉。
- **改动**：**零代码改动**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 ⇒ 无需 build、无需出包、无 L0 受影响族）；穷举脚本为**一次性留档**（`C:/Temp/ecclaw-verify/e100/reachable-grid.cjs`，未入仓）。
- **怎么用（无新参数）**：用法与 E95–E99 完全一致 —— `node tools/e36-visual-audit.cjs [--interaction] [--out <目录>] --target-png <宽x高>`。**不给 `--target-png` ⇒ 行为与从前逐字不变**。
- **先算再打（可达性口径）**：PNG 像素 = `ceil(视口 CSS × DPR)`；目标 `T` 在 DPR `d` 下**可达** ⟺ ∃整数视口 `v` 满足 `(T−1)/d < v ≤ T/d`；本机 DPR **1.75** ⇒ 区间长度 ≈ 0.571 < 1 ⇒ 每个尺寸要么唯一命中某整数视口、要么**不可达**。
- **可达格清单（实算）**：家族宽 2520–2522：**2520 → v1440** ✅ · **2521 → 不可达**（区间 (1440, 1440.571] 无整数）❌ · **2522 → v1441** ✅ ⇒ 家族**实际只有 2 个可达宽度**；高度 1355–1577 共 223 个 ⇒ **可达 128 / 不可达 95**；可达高度边界 = 最小 **1355**（v774）· 最大 **1577**（v901）⇒ **家族可达格总数 = 2 × 128 = 256 格**，台账已实测 **7** 格（2520×1355 / 2520×1514 / 2520×1558 / 2520×1577 / 2522×1357 / 2522×1514 / 2522×1518）⇒ **仍可达但未实测 249 格**；穷举脚本 `C:/Temp/ecclaw-verify/e100/reachable-grid.cjs`（输出留档 `C:/Temp/ecclaw-verify/e100/reachable-grid.txt`）
- **开工判定**：探针 EXIT 0（JSON **3,536 B** · `5388935D9FB2C43E` · generated_at `2026-12-29T06:18:20.213Z`）：上次 L1 = E96 序 317（122 套 3968/2/4）· 已闭合 318 · 自上次 L1 已过 已闭合 3 + 在飞 1 = **4 / 5** · 条件① 未触发 · 条件② 未触发 · 判定 **NOT_TRIGGERED**；台账体检 阶段标题 **318** 条 · 序号重复 **2** 组 · 序回退 **47** 处 · 轮次标题 **10** 条 · 噪声最大序 **228** < 基线 317 ⇒ confined。
- **端到端实测**：**RUN A · PNG 2522×1577**（`--out C:/Temp/ecclaw-verify/e100-audit-1577 --target-png 2522x1577`）⇒ **EXIT 0** · `ok=true` · `problems=[]` · `error=""` · 截图 **51 张全部 2522×1577**（磁盘 PNG 逐张读 IHDR 复核）· 视口 **1441×901**（与推演一致）· DPR 1.75 · `outer 1454×874` **8 次探针全未变**（零窗口外框副作用）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=8` / `groupCount=4` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** ⇒ `baselineMatch` **全 true** · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**）· 锚定矩形 **y1550–1569 × x259–526** · 产物 JSON **154,736 B** / 5,085 行 / sha16 `0ECCD5873D523E2A` + MD **33,414 B** / 155 行 / sha16 `432F606E3CCEFA5E`。 **RUN B · PNG 2522×1355**（`--out C:/Temp/ecclaw-verify/e100-audit-1355 --target-png 2522x1355`）⇒ **EXIT 0** · `ok=true` · `problems=[]` · `error=""` · 截图 **51 张全部 2522×1355**（磁盘 PNG 逐张读 IHDR 复核）· 视口 **1441×774**（与推演一致）· DPR 1.75 · `outer 1454×874` **8 次探针全未变**（零窗口外框副作用）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=8` / `groupCount=4` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** ⇒ `baselineMatch` **全 true** · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**）· 锚定矩形 **y1328–1347 × x259–526** · 产物 JSON **154,529 B** / 5,077 行 / sha16 `FA0BE2783340C7AF` + MD **33,412 B** / 155 行 / sha16 `7C5F631667533B4E`。
- **E62 锚定矩形的跨宽度交叉验证**：两轮都在**宽度 2522**（覆盖路线下首次）上测**既有高度**，锚定矩形与既有台账值**逐字一致**：RUN A（H=1577）实测 **y1550–1569 × x259–526** = E62 成文值 = E97 在宽度 2520 上的实测值；RUN B（H=1355）实测 **y1328–1347 × x259–526** = E97 在宽度 2520 上的实测值。两轮均 `geometryAdapted=true` · `geometryFallback=false` · 每张差异 **2,431 px** 全部落在矩形内（`insidePixels=2431` / `outsidePixels=0` / `withinRect=true`）· 状态条噪声命中 2 张（干净 vs 有数据）+ 3 张（交互干净 vs 有数据）· 已知噪声白名单命中 2 / 2 / 2 / 4 张 · `knownNoiseRegionEscaped=false`（**无 escaped、无 fallback**）⇒ 「锚点 x 恒定（259–526）、y 只随高度平移」这条公式在**两个可达宽度上交叉成立**。
- **验证**：十项自测**逐项恒等**（e36 993/0 · 视口覆盖库 68/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0）；导出数 e36 63 / 库 9 —— 零代码改动 ⇒ 无需 build、无基线变更登记。
- **边界**：零产品代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑 L1 全量（4/5）· 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md` · **未改窗口**（外框 1454×874 全程未变）· 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；**未实测其余 247 个可达格**；可达格清单随 DPR 变化（本机 175% 未动）。详见 `docs/ecommerce-integration/ec-100-report.md`。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - docs(verify) e501b33792cfe2fb11768adf6fb09bdd306d7feb（1 文件：`docs/ecommerce-integration/ec-100-report.md`）
  - docs(verify) 4245f2bc0c8e6142b1f24ace0ac9d16ec5e990ee（1 文件：`docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) 778c755b528f0432fda82efad54042efc31e0074（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e100-2026-12-29.md` 按家规**不入库**（gitignored）。

## 六十二、几何家族「可达格清单」收进 tools/ 做成常驻只读子命令（E101）

> 日期：2026-12-29 · 批次：E101 顺延批次 · 性质：**工具代码轮**（新增 `tools/reachable-grid.cjs` + `tools/reachable-grid-selftest.cjs`；`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 库导出数恒 9 · e36 导出数恒 63）· 报告：`ec-101-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十三

- **为什么有这一节**：E100 把「几何家族」还原成**可达格集合**（DPR 1.75 下 256 格），但清单是**一次性留档脚本**算的、不可复算，且「清单随 DPR 变」当时只是**推断**。本轮把它收成 `tools/` 下的**常驻只读子命令**，任何人一条命令就能复算清单、判定某尺寸可达否。
- **改动**：**工具代码轮**（只新增两个 `tools/**` 文件；**零产品代码改动** ⇒ 无需 build、无需出包、无 L0 受影响族）；`tools/e36-visual-audit.cjs` 与 `tools/lib/cdp-viewport-override.cjs` **零改动** ⇒ 既有夹住判定 / 几何指纹 / 导出集合 **零影响**。
- **怎么用（新命令，不影响既有命令）**：
  - 家族模式：`node tools/reachable-grid.cjs [--dpr=1.75] [--min-w=2520] [--max-w=2522] [--min-h=1355] [--max-h=1577] [--measured=WxH,WxH] [--json=<路径>]` ⇒ 打印可达宽/高清单 + 可达格总数 + 已测/未测余额；
  - 目标模式：`node tools/reachable-grid.cjs --target-png 2520x1558` ⇒ 判定该尺寸能否命中 + 命中的视口；
  - **只读**：只写 `--json=` 显式指定的路径，不给 `--json` 时**不落任何文件**（T13 断言）；**退出码**：`0` = 枚举完成 / 目标可达 · `2` = 参数非法 · `4` = 目标不可达。
  - **DPR 来源四级**（回报来源，不静默）：`--dpr` > 环境变量 `ECCLAW_DPR` > 注册表 > 兜底 1.75。
- **可达性口径不另立**：直接复用 `tools/lib/cdp-viewport-override.cjs` 的 `planViewports` / `parseTargetPng`（与 e36 覆盖路线同源），T7 用 12 个抽样尺寸与库口径逐项对拍。
- **开工判定**：探针 `node tools/l1-stage-count.cjs --stage=E101 --stage-ordinal=322 --json=C:/Temp/ecclaw-verify/e101/l1-stage-count-e101.json` ⇒ **EXIT 0**（JSON **3,644 B** / 158 行 / sha16 `530A6C99B1D7043D` · generated_at `2026-12-29T07:16:01.563Z`）：上次 L1 = E96 序 317（122 套 3968/2/4）· 已闭合 319 · 自上次 L1 已过 已闭合 4（E97 序 318 · E98 序 319 · E99 序 320 · E100 序 321）+ 在飞 1（E101 序 322）= **5 / 5** · 条件① **未触发** · 条件② **已触发** ⇒ 判定 **TRIGGERED** ⇒ **本阶段必须跑 L1 全量回归**；台账体检 阶段标题 **319** 条 · 序号重复 **2** 组 · 序回退 **47** 处 · 轮次标题 **10** 条 · 噪声最大序 **228** < 基线 317 ⇒ confined；`gaps` **5 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4）。另按家规跑了 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-101.json` ⇒ **EXIT 0**（JSON **14,396 B** / 824 行 / sha16 `CDD345EF4DDA2455`）。
- **端到端实测**：家族模式实跑 ⇒ **EXIT 0** · **DPR 1.75**（registry · `HKCU\Control Panel\Desktop\LogPixels=168` ⇒ 168/96）· 宽 **2520 → v1440** / **2521 不可达** / **2522 → v1441** ⇒ 可达宽 **2** · 高 223 个里**可达 128 / 不可达 95**（边界 1355(v774) ↔ 1577(v901)）· **可达格总数 2 × 128 = 256** · 已实测 **7** 格 ⇒ **仍剩 249** 格 · 不在集合内 **0** 项 · 产物 JSON **61,127 B** / sha16 `304E2C7A8F7187EF`。**与 E100 清单交叉验证**：脚本对拍 CLI 实打印的 128 个可达高度 vs `ec-100-report.md` §三 的 128 项清单 ⇒ **工具独有 0 / 报告独有 0 ⇒ 完全一致**。**目标模式**：`--target-png 2522x1577` ⇒ EXIT 0 · 视口 **1441×901**（与 E100 实测一致）；`--target-png 2521x1355` ⇒ EXIT 4 · 给出不可达原因（区间 (1440, 1440.571] 无整数视口）。
- **本轮修正的两处缺陷（追加式）**：① **工具侧**：原读 `WindowMetrics\AppliedDPI`（本机陈旧值 **96** ⇒ 误得 DPR 1.0 ⇒ 可达集误算 **669 格**、2521 误判可达）⇒ 改为 **`LogPixels` 优先 / `AppliedDPI` 次选**并回报命中键名（用户真实缩放 168 ⇒ 175% ⇒ DPR 1.75，与 E100 一致）；② **自测侧**：环境变量键名手写**少一个 C**（字节级核查发现）⇒ 键名改**码点构造**（`String.fromCharCode`）+ 新增键名自证断言。
- **验证**：e36 993/0 · 视口覆盖库 68/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0 · 可达格清单(新增) 48/0 · **新增断言组 T1–T16** ⇒ 新登记基线 **`tools/reachable-grid-selftest.cjs` = PASS 48 / FAIL 0**（实测值）；导出数 e36 **63** / 库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（实跑复核）。
- **L1 全量**：122 套 · PASS 3969 / FAIL 0 / SKIP 5 · 有红 0 套；对比上一轮 E96（序 317）：套件 122 → 122（新增 0 / 消失 0）· PASS 3968 → 3969 · FAIL 2 → 0 · SKIP 4 → 5 · 四栏判读：无新增红点（新增 0 / 消失 0 / 计数变化 2 / 红点归属 自愈 1 套）
- **边界**：工具代码轮但**零产品代码改动** ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链 · 未改 `AGENTS.md` · 未改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；**未实测其余 249 个可达格**；T16「LogPixels 优先」断言依赖本机注册表存在 `LogPixels`（换机/改缩放需重核）；可达格清单随 DPR 变（DPR 1.75 ⇒ 256 格 · DPR 1 ⇒ 669 格，本轮已实测）。详见 `docs/ecommerce-integration/ec-101-report.md`。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) `4848451ac5f606fe7d9a14b95714a664ba26707c`（2 文件：`tools/reachable-grid.cjs` + `tools/reachable-grid-selftest.cjs`）
  - docs(verify) `c6d84acc760da867dd1bfc09605b9fbb375178d2`（2 文件：`docs/ecommerce-integration/ec-101-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `b6fe5ac8ec9be572772e3929f0bf211a1b7f4d7e`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）
  - docs(ledger) 回填本回执（5 文件：`docs/ecommerce-integration/ec-101-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - `handoff-ecclaw-ecommerce-e101-2026-12-29.md` 按家规**不入库**（gitignored）。

## 六十三、目标 PNG 可达性预判接到 e36 覆盖路线（E102）

> 日期：2026-12-29 · 批次：E102 顺延批次 · 性质：**工具代码轮**（新增 `tools/lib/target-reachability.cjs` + `tools/target-reachability-selftest.cjs`；改 `tools/e36-visual-audit.cjs`；`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63）· 报告：`ec-102-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十四

- **为什么有这一节**：E101 把「可达格清单」做成了常驻只读子命令，但它与 e36 的覆盖路线仍是**两条平行线** —— 跑 e36 前要自己先手算「这个尺寸可达吗、对应哪个视口」；算错的代价是**等整套取证跑完**（十几分钟、51 张截图）才由覆盖步 fail-closed 报「覆盖未命中目标 PNG」；E101 只枚举可达家族，**不回答「打不出来时该改用哪个尺寸」**。本轮把 E101 的判定能力**接进 e36**：在取证之前就先回答「可达吗 / 对应哪个视口 / 打不出来的话最近可达替代是什么」。
- **改动**：**工具代码轮**（`src/**` / `electron/**` / `resources/**` 全未动 ⇒ 无需 build、无需出包）；新增 `tools/lib/target-reachability.cjs`（**9,176 B** / 252 行 / sha16 `3699CA605D538632`，纯函数库，导出 **5** 项）+ `tools/target-reachability-selftest.cjs`（**19,372 B** / 367 行 / sha16 `E6421ABC2762DF44`，断言组 **T1–T15**）；改 `tools/e36-visual-audit.cjs`（**+95 / −1**，3,706 → **3,800** 行，**209,286 B** / sha16 `E567F092B83495A3`）—— 顶部 require 两个新模块 · report 骨架加 `reachability: null` · `runVisualAudit` 在 `try {` 之前加预判块 · `renderMarkdown` 加**条件 bullet 块**（不加 `##` 标题）· `usage()` 加 E102 口径行与两个新参数 · `main()` 解析 `--dpr` / `--force-unreachable-target` · stdout JSON 加 `reachability` 字段。**e36 导出数恒 63**（既有自测有 ≥8 条 `length === 63` 断言 ⇒ 新能力放独立库，e36 只 require 调用）；视口覆盖库导出数恒 **9**。
- **怎么用（新增两个参数，不影响既有命令）**：
  - 既有用法**逐字不变**：`node tools/e36-visual-audit.cjs [--interaction] [--out <目录>] --target-png <宽x高>`；
  - `--dpr <num>`：**只影响预判**用的 DPR（不给 ⇒ 环境变量 `ECCLAW_DPR` > 注册表 `LogPixels` > 兜底 1.75，回报来源）；覆盖步仍以页面实时 `devicePixelRatio` 为准并 fail-closed；
  - `--force-unreachable-target`：目标 PNG 预判不可达时**仍照常取证**（跳过 fail-fast 拦截；覆盖步仍 fail-closed）；
  - **不给 `--target-png`** ⇒ 报告里不出现可达性块，行为与从前逐字不变。
- **可达性口径不另立**：直接复用 `tools/lib/cdp-viewport-override.cjs` 的 `planViewports` / `parseTargetPng`（PNG = `ceil(视口 CSS × DPR)`；目标 `T` 在 DPR `d` 下可达 ⟺ ∃整数视口 `v` 满足 `(T−1)/d < v ≤ T/d`）；DPR 来源复用 E101 的 `tools/reachable-grid.cjs` 的 `resolveDpr`。
- **「最近可达替代」（本轮核心新增能力）**：不可达时按绝对差升序给出最近的可达 PNG 尺寸 —— 候选视口 `v ∈ [floor(T/d) − 3, floor(T/d) + 3]` ⇒ PNG = `ceil(v × d)` ⇒ **每个候选回 `planViewports` 复核**（不给假替代）⇒ 宽高两维交叉网格取前 **4** 条（`DEFAULT_ALT_LIMIT`）。
- **不可达 ⇒ fail-fast**：在**取证之前**判失败，`ok=false`、**零截图、不起实例**，错误文案带原因 + 最近可达替代；**可达 ⇒ 报告里给出对应视口，行为与从前逐字不变**。
- **开工判定**：探针 EXIT 0（JSON **3,368 B** / 142 行 / sha16 `5FD22862E676DA5D` · generated_at `2026-12-29T08:17:22.746Z`）：上次 L1 = **E101** 序 322（122 套 3969/0/5）· `closed_since_last_l1 = 0` · 在飞 1（E102 序 323）· `effective = 1` ⇒ 条件② **1 / 5** **未触发** · 条件① **未触发**（三文件 changed [] · git_status ok）⇒ 判定 **NOT_TRIGGERED** ⇒ **不跑 L1 全量**；台账体检 阶段标题 **320** 条 · 序号重复 **2** 组 · 序回退 **47** 处 · 轮次标题 **10** 条 · 噪声最大序 **228** < 基线 322 ⇒ confined；`gaps` **6 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4）。另按家规跑了 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-102.json` ⇒ **EXIT 0**（JSON **14,396 B** / 824 行 / sha16 `CDD345EF4DDA2455`）。
- **端到端实测**：**RUN A · 不可达目标 fail-fast**：`node tools/e36-visual-audit.cjs --target-png 2521x1558 --out C:/Temp/ecclaw-verify/e102/failfast-2521` ⇒ **EXIT 1** · `ok=false` · `gates=[]` · `geometryProbeCount=0` · **零截图**（产物只有 `e36-visual-audit.json` **2,772 B** + `e36-visual-audit.md` **19,725 B**）· `reachability`：`dpr 1.75` · `dprSource "registry"` · `reachable=false` · `viewport=null` · `reason`「宽 2521 在 DPR 1.75 下无整数视口可达」· `alternatives` **2520×1558 · 2522×1558 · 2519×1558 · 2524×1558** · `problems`/`error`「目标尺寸不可达：宽 2521 在 DPR 1.75 下无整数视口可达（最近可达替代：2520×1558 · 2522×1558 · 2519×1558 · 2524×1558）」。 **RUN B · 可达目标**：`node tools/e36-visual-audit.cjs --target-png 2520x1558 --out C:/Temp/ecclaw-verify/e102/audit-2520x1558` ⇒ **EXIT 0** · `ok=true` · `error=""` · `problems=[]` · 截图 **28 张全部 2520×1558**（干净态 14 + 有数据态 14）· 视口 **1440×890**（与 E101 家族口径一致）· DPR **1.75**（来源 `registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· `outer 1454×874` 全程未变（**零窗口外框副作用**）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=4` / `groupCount=2` · `knownNoiseRegionEscaped=0` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** 全部照常输出 · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**，`workAreaOverridden=true`）· `reachability` 块：`reachable=true` · `viewport {w:1440,h:890}` · `width.viewports=[1440]` · `height.viewports=[890]` · `alternatives=[]` ⇒ **可达路径不产生任何替代建议、行为与从前逐字不变** · 产物 JSON **76,517 B** + MD **26,059 B**。注：本轮 `geometryMismatch=true` **只来自参考目录比对**（参考目录为 2520×1577、本轮目标为 2520×1558 ⇒ 几何不同，工具自带 hint 明写「几何不一致 ⇒ sha256 diff 主要由窗口几何导致，降级提示，不应当作内容回归」）⇒ 非内容回归
- **验证**：十二项自测实跑 —— e36 **993 / 0** · 视口覆盖库 **68 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 WARN 3** · ps-decode **35 / 0** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** · 可达格清单 **48 / 0** · **新增可达性自测 90 / 0**（另 `relay-capture-encoding-selftest.cjs` **237 / 0**，非十项口径）；导出数 e36 **63** / 视口覆盖库 **9** / 新库 **5** / GUI 套件 **122** / 宿主 MCP 工具数 **27**。
- **门禁基线（铁律 23）**：**新增断言组 T1–T15**（来源：E102 新增两个 `tools/**` 文件）⇒ **新登记基线值：`tools/target-reachability-selftest.cjs` = PASS 90 / FAIL 0**（实测值）；原有十项**逐项恒等**。
- **L1 全量**：**未跑**（条件② 1/5 未触发）；沿用 E101（序 322 · 122 套 · 3969/0/5）；`docs/relay/l1-full-runs.json` **本轮未变**。
- **边界**：工具代码轮但**零产品代码改动** ⇒ 无需 build · 未跑 L1 全量 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链 · 未改 `AGENTS.md` · 未改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；预判**只是提前告知**，最终落地仍以覆盖步实测 PNG 像素为准（fail-closed 保留）；「最近可达替代」按绝对差升序给最近几格，**不等于**「视觉上最接近」或「最该选的那一格」—— 选格仍是人的判断；候选视口搜索半径固定 **±3**、条数默认 **4**，极端 DPR 下可能给不出替代（报「无最近可达替代」）；家族其余 **249** 个可达格仍未实测。详见 `docs/ecommerce-integration/ec-102-report.md`。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) `9eedf203123571d6a71b2e75433360528b705c49`（3 文件：`tools/lib/target-reachability.cjs` + `tools/target-reachability-selftest.cjs` + `tools/e36-visual-audit.cjs`）
  - docs(verify) `c2ed1ad248e065551b319169fd1e49bb48af16fb`（2 文件：`docs/ecommerce-integration/ec-102-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `7cf028b2ef77f30652cdf7cacab9b6f9bfa9952b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e102-2026-12-29.md` 按家规**不入库**（gitignored）。


## 六十四、批量打未实测的可达格：三格端到端实测 + 已测格名单成员订正（E103）

> 日期：2026-12-29 · 批次：E103 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63）· 报告：`ec-103-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十五

- **为什么有这一节**：E101 把「可达格清单」做成了常驻只读子命令、E102 把可达性判定接进了 e36 的覆盖路线，但**清单 ≠ 覆盖**：截至 E102，家族 256 格只测过 7 格（**249 格仍是「可达但未实测」**）。本轮沿用 E99/E100 的双口径取证路线，**实跑 e36 端到端**把三格未实测格从「推断」打成「实测」。
- **三格怎么选**：**低段 + 跨宽度交叉 + 高段** —— RUN A `2520×1360`（低段 · 宽 2520 侧 · 视口 1440×777）· RUN B `2522×1360`（同高度 · 另一宽度 · 视口 1441×777 ⇒ 跨宽度交叉验证锚点）· RUN C `2522×1575`（高段 · 宽 2522 侧 · 视口 1441×900）。三格覆盖低段 / 中低段 / 高段三个高度带，且至少提供**一对同高度不同宽度**的对照。
- **端到端实测（顺序执行 · 不与自测并发）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e103/audit-<WxH>` 三轮全部 **EXIT 0** · `ok=true` · `error=""` · `problems=[]` · 截图各 **28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· DPR **1.75**（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· 可达性预判 `reachable=true` · `alternatives=[]` · 窗口外框 **`outer 1454×874` 4 次探针全未变**（未改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]`（几何落在已知家族内）· `knownNoiseRegionEscaped=false` · 产物 A **76,285 B** + **26,058 B** · B **76,505 B** + **26,058 B** · C **76,490 B** + **26,059 B**（JSON + MD）。
- **锚定矩形的交叉验证（E62 公式）**：状态条矩形左锚定 + 底锚定 ⇒ `y = 1330 + (H − 1357)`、x 恒 **259–526**。三格实测已解析矩形：2520×1360 ⇒ **y1333–1352 × x259–526** · 2522×1360 ⇒ **y1333–1352 × x259–526**（**同高度换宽度 ⇒ 矩形完全相同** ⇒ x 不随宽度漂移）· 2522×1575 ⇒ **y1548–1567 × x259–526** ⇒ 三格全部与公式一致。
- **本轮订正（追加式，不改历史条目）——「已测 7 格」的成员是错的**：台账旧名单 `2520×1355 · 2520×1514 · 2520×1558 · 2520×1577 · 2522×1357 · 2522×1514 · 2522×1518` 中，`2522×1357` 与 `2522×1518` 全库只出现在**窗口几何 / 参考几何**语境（E39/E40/E42/E43 轮次与 E62 参考几何），**从未作为 `--target-png` 目标驱动实测**；而**漏了** E100 自己实测过的 `2522×1355` 与 `2522×1577` ⇒ **数量 7 巧合正确、成员错误**。订正后家族内已测名单 = `2520×1355 · 2520×1360 · 2520×1514 · 2520×1558 · 2520×1577 · 2522×1355 · 2522×1360 · 2522×1514 · 2522×1575 · 2522×1577` ⇒ 已测 **7 → 10** · 仍可达但未实测 **249 → 246**。注：`tools/reachable-grid.cjs` 的 `--measured=` 本就是 **CLI 传入参数**（不是写死清单）⇒ 工具零改动，改的是**调用方的名单口径**；家族外负例 `2521×1355` / `2521×1558`（E102 不可达负例）不计入家族。
- **验证**：十二项门禁实跑 —— e36 **993 / 0** · 视口覆盖库 **68 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 WARN 3** · ps-decode **35 / 0** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** · 可达格清单 **48 / 0** · 新增可达性自测 **90 / 0**（另 `relay-capture-encoding-selftest.cjs` **237 / 0**，非十项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **L1 全量**：**未跑**（条件② **2 / 5** 未触发 ⇒ 判定 NOT_TRIGGERED）；沿用 E101（序 322 · 122 套 · 3969/0/5）；`docs/relay/l1-full-runs.json` **本轮未变**。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑 L1 全量 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` / `e35-shots` 盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示），**不是内容回归**；锚定公式的验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为）；**家族其余 246 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。详见 `docs/ecommerce-integration/ec-103-report.md`。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `807e679fed11e46886ad97412835cb10d2886a44`（2 文件：`docs/ecommerce-integration/ec-103-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `3a689586fff854fae65a83a41fdeaac198af76b9`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e103-2026-12-29.md` 按家规**不入库**（gitignored）。


## 六十五、批量打未实测的可达格：高度中段 + 一对同高度不同宽度（E104）

> 日期：2026-12-29 · 批次：E104 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63）· 报告：`ec-104-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十六

- **为什么有这一节**：E103 已把家族内已测名单从 7 格订正到 10 格（未测 249 → 246），但余下 246 格仍全是「推断可达、未实测」。本轮沿用 E99/E100/E103 的双口径取证路线，**再实跑 e36 端到端**打三格，重点补**高度中段**空白并再验一次**同高度不同宽度**对照。
- **三格怎么选**：**高度中段 + 同高度双宽度 + 高度中上段** —— RUN A `2520×1437`（高度中段 · 宽 2520 侧 · 视口 1440×821 · 821×1.75=1436.75 ⇒ ceil 1437）· RUN B `2522×1437`（同高度 · 另一宽度 · 视口 1441×821 ⇒ 跨宽度交叉验证锚点）· RUN C `2520×1484`（高度中上段 · 宽 2520 侧 · 视口 1440×848 · 848×1.75=1484 整）。
- **端到端实测（顺序执行 · 不与自测并发）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e104/audit-<WxH>` 三轮全部 **EXIT 0** · `ok=true` · `error=""` · `problems=[]` · 截图各 **28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· DPR **1.75**（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· 可达性预判 `reachable=true` · `alternatives=[]` · 窗口外框 **`outer 1454×874`**（4 次探针全部 1454×874 ⇒ 未改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]`（几何落在已知家族内）· `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,289 B** + **26,059 B** · B **76,509 B** + **26,058 B** · C **76,053 B** + **26,059 B**（JSON + MD）· 耗时 **189.0 s** / **185.8 s** / **185.9 s**。
- **锚定矩形的交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1437 ⇒ **y1410–1429 × x259–526** · 2522×1437 ⇒ **y1410–1429 × x259–526**（**同高度换宽度 ⇒ 矩形完全相同** ⇒ x 不随宽度漂移）· 2520×1484 ⇒ **y1457–1476 × x259–526** ⇒ 三格全部与公式一致。
- **余额更新（实跑复核）**：订正后 13 格名单（`--measured=`，CLI 传入参数）⇒ `node tools/reachable-grid.cjs --measured="2520x1355,2520x1360,2520x1437,2520x1484,2520x1514,2520x1558,2520x1577,2522x1355,2522x1360,2522x1437,2522x1514,2522x1575,2522x1577" --json=C:/Temp/ecclaw-verify/e104/reachable-grid-e104-final.json` ⇒ **EXIT 0**（JSON **60,804 B** / sha16 `4B16C3BEBB35B8A4` · `generatedAt 2026-12-29T12:18:12.444Z`）· 可达格总数 **256** · matched **13** · **remainingCount 243** · `unmatched []` · `invalid []` ⇒ 家族内已测 **10 → 13**，仍可达但未实测 **246 → 243**；`tools/reachable-grid.cjs` 零改动。
- **验证**：十二项门禁实跑 —— e36 **993 / 0** · 视口覆盖库 **68 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 WARN 3** · ps-decode **35 / 0** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** · 可达格清单 **48 / 0** · 新增可达性自测 **90 / 0**（另 `relay-capture-encoding-selftest.cjs` **237 / 0**，非十项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **L1 全量**：**未跑**（条件② **3 / 5** 未触发 ⇒ 判定 NOT_TRIGGERED）；沿用 E101（序 322 · 122 套 · 3969/0/5）；`docs/relay/l1-full-runs.json` **本轮未变**。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑 L1 全量 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示），**不是内容回归**；锚定公式的验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为）；**家族其余 243 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。详见 `docs/ecommerce-integration/ec-104-report.md`。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `22e78e6eddc882c0a17ddb8b1d78d47153eaa657`（2 文件：`docs/ecommerce-integration/ec-104-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `64d8ceb04d30886f249371860db7e3a84e119575`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e104-2026-12-29.md` 按家规**不入库**（gitignored）。


## 六十六、批量打未实测的可达格：高度中段 + 1484 双宽度对 + 高度中上段（E105）

> 日期：2026-12-29 · 批次：E105 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63）· 报告：`ec-105-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十七

- **为什么有这一节**：E104 已把家族内已测名单推到 13 格（未测 243），但余下 243 格仍全是「推断可达、未实测」。本轮沿用 E99/E100/E103/E104 的双口径取证路线，**再实跑 e36 端到端**打三格，补**高度中段**与**高度中上段**空白，并补齐 **1484 双宽度对**（第 4 对「同高度不同宽度」）。
- **三格怎么选**：**高度中段 + 1484 双宽度对 + 高度中上段** —— RUN A `2520×1460`（高度中段 · 宽 2520 侧 · 视口 1440×834 · 834×1.75=1459.5 ⇒ ceil 1460）· RUN B `2522×1484`（1484 高度 · 另一宽度 · 视口 1441×848 · 848×1.75=1484 整 ⇒ 与 E104 已实测的 2520×1484 组成 1484 双宽度对）· RUN C `2520×1500`（高度中上段 · 宽 2520 侧 · 视口 1440×857 · 857×1.75=1499.75 ⇒ ceil 1500）。
- **端到端实测（顺序执行 · 不与自测并发）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e105/audit-<WxH>` 三轮全部 **EXIT 0** · `ok=true` · `error=""` · `problems=[]` · 截图各 **28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· DPR **1.75**（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· 可达性预判 `reachable=true` · `alternatives=[]` · 窗口外框 **`outer 1454×782`**（10 次读数全部 1454×782 ⇒ 本轮内未再改窗口；高度 782 与本轮宿主真实工作区 775 被夹有关，区别于 E104 的 1454×874）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=true` / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×823** + 真实桌面工作区 **1463×775** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]`（几何落在已知家族内）· `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,374 B** + **26,125 B** · B **76,349 B** + **26,125 B** · C **76,580 B** + **26,125 B**（JSON + MD）· 耗时 **190.5 s** / **188.3 s** / **188.6 s**。
- **锚定矩形的交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1460 ⇒ **y1433–1452 × x259–526** · 2522×1484 ⇒ **y1457–1476 × x259–526**（与 E104 的 2520×1484 **同高不同宽 ⇒ 矩形完全相同** ⇒ x 不随宽度漂移 · 第 4 对）· 2520×1500 ⇒ **y1473–1492 × x259–526** ⇒ 三格全部与公式一致。
- **余额更新（实跑复核）**：订正后 16 格名单（`--measured=`，CLI 传入参数）⇒ `node tools/reachable-grid.cjs --measured="2520x1355,2520x1360,2520x1437,2520x1460,2520x1484,2520x1500,2520x1514,2520x1558,2520x1577,2522x1355,2522x1360,2522x1437,2522x1484,2522x1514,2522x1575,2522x1577" --json=C:/Temp/ecclaw-verify/e105/reachable-grid-e105-final.json` ⇒ **EXIT 0**（JSON **60,642 B** / sha16 `5833DE3E74E0B1CB` · `generatedAt 2026-12-29T14:28:28.324Z`）· 可达格总数 **256** · matched **16** · **remainingCount 240** · `unmatched []` · `invalid []` ⇒ 家族内已测 **13 → 16**，仍可达但未实测 **243 → 240**；`tools/reachable-grid.cjs` 零改动。
- **验证**：十二项门禁实跑 —— e36 **993 / 0** · 视口覆盖库 **68 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 WARN 3** · ps-decode **35 / 0** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** · 可达格清单 **48 / 0** · 新增可达性自测 **90 / 0**（另 `relay-capture-encoding-selftest.cjs` **237 / 0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **L1 全量**：**未跑**（条件② **4 / 5** 未触发 ⇒ 判定 NOT_TRIGGERED）；沿用 E101（序 322 · 122 套 · 3969/0/5）；`docs/relay/l1-full-runs.json` **本轮未变**。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑 L1 全量 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮内未再改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；本轮宿主机真实桌面工作区高度 **775**（E104 为 867）⇒ 窗口被工作区夹住（`heightClamped=true`）· 外框 **1454×782**（E104 为 1454×874）· PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示），**不是内容回归**；锚定公式的验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为）；**家族其余 240 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。详见 `docs/ecommerce-integration/ec-105-report.md`。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `8feafc7`（2 文件：`docs/ecommerce-integration/ec-105-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `8a7e7b7`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e105-2026-12-29.md` 按家规**不入库**（gitignored）。


## 六十七、批量打未实测的可达格：高度中段 + 1460 双宽度对 + 高度中上段（E106）

> 日期：2026-12-29（开工、L1 跑批与登记日；三格实测与落盘跨至 2026-12-30 凌晨）· 批次：E106 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63）· 报告：`ec-106-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十八

- **为什么有这一节**：E105 已把家族内已测名单推到 16 格（未测 240），但余下 240 格仍全是「推断可达、未实测」。本轮① 因**条件② 5/5** 触发 **L1 全量回归**并按家规登记 `docs/relay/l1-full-runs.json`；② 沿用 E99/E100/E103/E104/E105 的双口径取证路线，**再实跑 e36 端到端**打三格，补**高度中段**与**高度中上段**空白，并补齐 **1460 双宽度对**（第 5 对「同高度不同宽度」）。
- **三格怎么选**：**高度中段 + 1460 双宽度对 + 高度中上段** —— RUN A `2520×1400`（高度中段 · 宽 2520 侧 · 视口 1440×800 · 800×1.75=1400 整）· RUN B `2522×1460`（1460 高度 · 另一宽度 · 视口 1441×834 · 834×1.75=1459.5 ⇒ ceil 1460 ⇒ 与 E105 已实测的 2520×1460 组成 **1460 双宽度对**，第 **5** 对「同高度不同宽度」）· RUN C `2520×1540`（高度中上段 · 宽 2520 侧 · 视口 1440×880 · 880×1.75=1540 整）。
- **端到端实测（顺序执行 · 不与自测并发）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e106/audit-<WxH>` 三轮全部 **EXIT 0** · `ok=true` · `error=""` · `problems=[]` · 截图各 **28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· DPR **1.75**（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· 可达性预判 `reachable=true` · `alternatives=[]` · 窗口外框 **`outer 1454×782`**（10 次读数全部 1454×782 ⇒ 本轮内未再改窗口；与本轮宿主真实工作区 775 被夹有关）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped` **A=false · B=true · C=true** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×823** + 真实桌面工作区 **1463×775** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]`（几何落在已知家族内）· `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,050 B** + **26,060 B** · B **76,595 B** + **26,126 B** · C **76,343 B** + **26,125 B**（JSON + MD）· 耗时 **403.2 s** / **317.7 s** / **228.7 s**（长于 E105 的 190.5/188.3/188.6 s · 宿主机有其它项目在跑测试 ⇒ 未受控负载，原因未坐实）。
- **锚定矩形的交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1400 ⇒ **y1373–1392 × x259–526** · 2522×1460 ⇒ **y1433–1452 × x259–526**（与 E105 的 2520×1460 **同高不同宽 ⇒ 矩形完全相同** ⇒ x 不随宽度漂移 · 第 5 对）· 2520×1540 ⇒ **y1513–1532 × x259–526** ⇒ 三格全部与公式一致。
- **余额更新（实跑复核）**：订正后 19 格名单（`--measured=`，CLI 传入参数）⇒ `node tools/reachable-grid.cjs --measured="2520x1355,2520x1360,2520x1400,2520x1437,2520x1460,2520x1484,2520x1500,2520x1514,2520x1540,2520x1558,2520x1577,2522x1355,2522x1360,2522x1437,2522x1460,2522x1484,2522x1514,2522x1575,2522x1577" --json=C:/Temp/ecclaw-verify/e106/reachable-grid-e106-final.json` ⇒ **EXIT 0**（JSON **60,480 B** / 3774 行 / sha16 `E74D7330F42F96CD` · `generatedAt 2026-12-30T00:31:47.199+08:00` / `2026-12-29T16:31:47.199Z`）· 可达格总数 **256** · matched **19** · **remainingCount 237** · `unmatched []` · `invalid []` ⇒ 家族内已测 **16 → 19**，仍可达但未实测 **240 → 237**；`tools/reachable-grid.cjs` 零改动。
- **L1 全量回归（本轮触发）**：开工探针 `node tools/l1-stage-count.cjs --stage=E106 --stage-ordinal=327 --json=C:/Temp/ecclaw-verify/e106/l1-stage-count-e106.json` ⇒ **EXIT 0**（JSON **3,819 B** / 167 行 / sha16 `CEC85C175045E714` · `verdict = TRIGGERED` · `generated_at 2026-12-29T14:58:23.356Z` · `count.effective = 5`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **5 / 5**（已闭合 4 = E102 序 323 + E103 序 324 + E104 序 325 + E105 序 326 + 在飞 1 = E106 序 327 · 上次 L1 = E101 序 322 · 122 套 3969/0/5）；实跑 `node tools/run-gui-suites.cjs --l1-stage=E106 --l1-stage-ordinal=327` ⇒ 跑批器退出码 **1**（有红套件）· **122 套** · PASS **3967** · FAIL **2** · SKIP **5** · 有红 **2** 套 · 零断言 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0 · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T14-59-07-722Z-38080`（22:59:07 → 23:54:40 · 约 56 分钟）· `gui-summary.txt` 5,359 B / 127 行 / sha16 `DCD0C0F102D8306C`；自动登记 `docs/relay/l1-full-runs.json` 现 **8** 条（2,445 B / 87 行 / sha16 `E7A3BF28070D2450`），新条目 `{"stage":"E106","stage_ordinal":327,"date":"2026-12-29","suites":122,"pass":3967,"fail":2,"skip":5,"summary":"C:/Temp/ecclaw-verify/runs/2026-12-29T14-59-07-722Z-38080/gui-summary.txt"}`；差分 `node tools/regress-diff.cjs` ⇒ `C:/Temp/ecclaw-verify/e106/l1-diff-e106.json` 57,090 B / 1,901 行 / sha16 `4F77B24DE7445D30`：新增 0 · 消失 0 · 计数变化 2 套（`phase95-e2e.cjs` 561/0/2 → 560/1/2 · `phase97-e2e.cjs` 33/0 → 32/1/0）· 两红点均档 ②′ 必须单跑复核；**单跑复核均复现**：`phase95-e2e` 560/1/2 rc=1（失败 `C12 动态：点得到「关闭」按钮` · `tools/suites/phase95-e2e.cjs:3529` 取 `[data-testid="wb-window-close"]` · 同页按 id `wb-window-close` 断言 PASS）· `phase97-e2e` 32/1/0 rc=1（失败 `发送有明确结果（真实回复或显式失败，不静默吞掉） · bot=""` · `tools/suites/phase97-e2e.cjs:220-246` 等 150 s 超时 · 外部模型通道）⇒ 与 E96 先例（单跑全绿判抖动）不同；零代码改动轮（E101 同代码全绿 3969/0/5）⇒ **非本轮代码引入**，根因未坐实 ⇒ **记遗留项，下一轮复核**。
- **验证**：十二项门禁实跑 —— e36 **993 / 0** · 视口覆盖库 **68 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 WARN 3** · ps-decode **35 / 0** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** · 可达格清单 **48 / 0** · 新增可达性自测 **90 / 0**（另 `relay-capture-encoding-selftest.cjs` **237 / 0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮内未再改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；本轮宿主机真实桌面工作区高度 **775**、覆盖档读数 **1463×823**、外框 **1454×782**（与 E105 相同）· `heightClamped` A=false / B=true / C=true · PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示），**不是内容回归**；锚定公式的验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为）；**家族其余 237 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。详见 `docs/ecommerce-integration/ec-106-report.md`。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `e0dbd3a`（2 文件：`docs/ecommerce-integration/ec-106-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `9f21a29`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e106-2026-12-29.md` 按家规**不入库**（gitignored）。


## 六十八、批量打未实测的可达格：宽 2522 侧三格补齐（1500 / 1540 / 1558）（E107）

> 日期：2026-12-30 · 批次：E107 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63）· 报告：`ec-107-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百二十九

- **为什么有这一节**：E106 的 L1 全量回归（122 套 3967/2/5）留下两处红点并记遗留项，家族 256 格已测 19 格、仍缺 237 格；本轮开工探针 **NOT_TRIGGERED**（条件② 1 / 5）⇒ **不跑 L1 全量**，改为 ① 对两处遗留红点各做一次**单跑复核**；② 沿用 E99–E106 的双口径取证路线再实跑 e36 **打三格未实测可达格**（宽 2522 侧 1500 / 1540 / 1558），补齐第 6 / 7 / 8 对「同高度不同宽度」。
- **两处 L1 遗留红点单跑复核**：`phase95-e2e.cjs` 单跑 **561 / 0 / 2** rc=0（E106 红点 `C12 动态：点得到「关闭」按钮` 本轮**未复现、回绿**）⇒ 判**间歇性抖动**（与 E96 先例同型 · 触发条件未坐实）· 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T16-43-37-994Z-262808`（约 5 分钟）· `gui-summary.txt` 210 B / 5 行 / sha16 `5713B830DC63B072`；`phase97-e2e.cjs` 单跑 **32 / 1 / 0** rc=1（失败断言与 E106 **逐字相同**：`发送有明确结果（真实回复或显式失败，不静默吞掉） · bot=""` · `tools/suites/phase97-e2e.cjs:220-246` 等 150 s `.msg.bot .msg-body` 超时 · 外部模型通道）⇒ **仍复现、根因未坐实**，继续记遗留项 · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T16-48-50-689Z-183012`（约 3 分钟）· `gui-summary.txt` 225 B / 5 行 / sha16 `E507AAD4790D36DD`。零代码改动轮（E102–E107 未动 `src/**` / `electron/**` / `resources/**` / `tools/**`）⇒ 两红点非本轮代码引入。
- **三格怎么选**：**宽 2522 侧 1500 / 1540 / 1558 补齐** —— RUN A `2522×1500`（视口 **1441×857** · 与 E105 已实测 `2520×1500` 组成第 **6** 对「同高度不同宽度」）· RUN B `2522×1540`（视口 **1441×880** · 与 E106 已实测 `2520×1540` 组成第 **7** 对）· RUN C `2522×1558`（视口 **1441×890** · 与 E105 已实测 `2520×1558` 组成第 **8** 对）。
- **端到端实测（顺序执行 · 不与自测并发）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e107/audit-<WxH>` 三轮全部 **EXIT 0 / 0 / 0** · `ok=true` · `error=""` · `problems=[]` · 截图各 **28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· DPR **1.75**（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· 可达性预判 `reachable=true` · `alternatives=[]` · 窗口外框 **`outer 1454×782`**（10 次读数全部相同 ⇒ 本轮内未再改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped` **A=true · B=true · C=true** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×823** + 真实桌面工作区 **1463×775** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]`（几何落在已知家族内）· `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,803 B** + **26,125 B** · B **76,564 B** + **26,125 B** · C **76,811 B** + **26,125 B**（JSON + MD）· 耗时 **220.9 s** / **215.8 s** / **186.7 s**。
- **锚定矩形的交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2522×1500 ⇒ **y1473–1492 × x259–526** · 2522×1540 ⇒ **y1513–1532 × x259–526** · 2522×1558 ⇒ **y1531–1550 × x259–526** ⇒ 三格全部与公式一致，且与同高度的 2520 侧已测格**矩形完全相同**（x 不随宽度漂移 · 第 6 / 7 / 8 对）。
- **余额更新（实跑复核）**：订正后 22 格名单（`--measured=`，CLI 传入参数）⇒ `node tools/reachable-grid.cjs --measured="2520x1355,2520x1360,2520x1400,2520x1437,2520x1460,2520x1484,2520x1500,2520x1514,2520x1540,2520x1558,2520x1577,2522x1355,2522x1360,2522x1437,2522x1460,2522x1484,2522x1500,2522x1514,2522x1540,2522x1558,2522x1575,2522x1577" --json=C:/Temp/ecclaw-verify/e107/reachable-grid-e107-final.json` ⇒ **EXIT 0**（JSON **60,318 B** / 3762 行 / sha16 `46F9C98233678B3D` · `generatedAt 2026-12-29T17:00:29.561Z` / `2026-12-29T17:00:29.561Z`）· 可达格总数 **256** · matched **22** · **remainingCount 234** · `unmatched []` · `invalid []` ⇒ 家族内已测 **19 → 22**，仍可达但未实测 **237 → 234**；`tools/reachable-grid.cjs` 零改动。
- **开工探针（未触发）**：`node tools/l1-stage-count.cjs --stage=E107 --stage-ordinal=328 --json=C:/Temp/ecclaw-verify/e107/l1-stage-count-e107.json` ⇒ **EXIT 0**（JSON **3,541 B** / 149 行 / sha16 `68BC36FB1FFFA9AA` · `verdict = NOT_TRIGGERED` · `generated_at 2026-12-29T16:43:01.154Z` · `count.effective = 1`）：条件① 未触发 · 条件② **1 / 5**（上次 L1 = E106 序 327 · 122 套 3967/2/5 · 已闭合 0 + 在飞 1）⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍 8 条 · 2,445 B / 87 行 / sha16 `E7A3BF28070D2450`）；台账体检 阶段标题 325 条 · 序号重复 2 组 · 序回退 47 处（最大序 99）· 轮次标题 10 条（噪声最大序 228 < 基线 327 ⇒ confined）· gaps 7 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4 · E101→E106 4）。
- **验证**：十二项门禁实跑 —— e36 **993/0** · 视口覆盖库 **68/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **48/0** · 新增可达性自测 **90/0**（另 `relay-capture-encoding-selftest.cjs` **237/0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮内未再改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；本轮宿主机真实桌面工作区 **1463×775**、覆盖档读数 **1463×823**、外框 **1454×782** · `heightClamped` A=true / B=true / C=true · PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示），**不是内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577）；**家族其余 234 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。详见 `docs/ecommerce-integration/ec-107-report.md`。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `2787327f39956a75dfaef986e0e6ca7e502733ca`（2 文件：`docs/ecommerce-integration/ec-107-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `73cd73ea51e11517817521f975439a3dff459f07`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e107-2026-12-30.md` 按家规**不入库**（gitignored）。


## 六十九、批量打未实测的可达格：补齐 2522 侧 1400 + 2520 侧 1575 配对 + 新高度 1418（E108）

> 日期：2026-12-30 · 批次：E108 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63）· 报告：`ec-108-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百三十

- **为什么有这一节**：E107 留下 `phase97-e2e.cjs` 第三次待复核（E106 全量 + E106/E107 单跑均 32/1/0 同断言 · 外部模型通道 150 s 超时），家族 256 格已测 22 格、仍缺 234 格；本轮开工探针 **NOT_TRIGGERED**（条件② 2 / 5）⇒ **不跑 L1 全量**，改为 ① 对 phase97 做**第三次单跑复核**；② 沿用 E99–E107 的双口径取证路线再实跑 e36 **打三格未实测可达格**（2522×1400 / 2520×1575 / 2522×1418），补齐第 9 / 10 对「同高度不同宽度」并首测新高度 1418。
- **phase97-e2e 第三次单跑复核**：`node tools/run-gui-suites.cjs phase97-e2e` 单跑 **33 / 0 / 0** rc=0（**本轮未复现、回绿** · 与 E101 全量 33/0/0 同读数）⇒ 判**间歇性**（外部模型通道偶发 · 触发条件与根因仍未坐实）· 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T17-11-48-791Z-228668`（01:11:48 起约 2 分钟）· `gui-summary.txt` 209 B / 5 行 / sha16 `B8713F4A0176BA89` · `gui-phase97-e2e.log` 1,936 B / 36 行 / sha16 `96436197EC988618` · 日志 `C:/Temp/ecclaw-verify/e108/recheck-phase97.log`（821 B / 18 行 / sha16 `A77AFAB03598FFBD`）。零代码改动轮（E102–E108 未动 `src/**` / `electron/**` / `resources/**` / `tools/**`）⇒ 非本轮代码引入；**继续记观察项**（不改产品代码、不加长或重置阶段）。本轮未重跑 `phase95-e2e.cjs`（E107 已回绿 561/0/2 判抖动）。
- **三格怎么选**：**配对补齐 + 新高度空白** —— RUN A `2522×1400`（视口 **1441×800** · 与已测 `2520×1400` 组成第 **9** 对「同高度不同宽度」）· RUN B `2520×1575`（视口 **1440×900** · 与已测 `2522×1575` 组成第 **10** 对）· RUN C `2522×1418`（视口 **1441×810** · 高度 1418 两个宽度均**首次实测**）。
- **端到端实测（顺序执行 · 不与自测并发）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e108/audit-<WxH>` 三轮 **EXIT 0 / 0 / 0** · `ok=true` · `error=""` · `problems=[]` · 截图各 **28 / 28 / 28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· DPR **1.75**（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· 可达性预判 `reachable=true` · `alternatives=[]` · 视口 **1441×800 / 1440×900 / 1441×810** · 窗口外框 **`outer 1454×782`**（10 次读数全部相同 ⇒ 本轮内未再改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped` **A=false · B=true · C=false** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×823** + 真实桌面工作区 **1463×775** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]`（几何落在已知家族内）· `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,271 B** + **26,058 B** · B **76,345 B** + **26,125 B** · C **76,516 B** + **26,058 B**（JSON + MD）· 耗时 **185.9 s** / **185.3 s** / **185.7 s**。
- **锚定矩形的交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2522×1400 ⇒ **y1373–1392 × x259–526** · 2520×1575 ⇒ **y1548–1567 × x259–526** · 2522×1418 ⇒ **y1391–1410 × x259–526** ⇒ 三格全部与公式一致（1400 ⇒ 1373 · 1575 ⇒ 1548 · 1418 ⇒ 1391），且 A 与 `2520×1400`、B 与 `2522×1575` 同高度矩形**完全相同** ⇒ x 不随宽度漂移、y 只随高度平移（第 9 / 10 对 + 新高度 1418 首测）。
- **余额更新（实跑复核）**：25 格名单（`--measured=`，CLI 传入参数）⇒ `node tools/reachable-grid.cjs --measured="2520x1355,2520x1360,2520x1400,2520x1437,2520x1460,2520x1484,2520x1500,2520x1514,2520x1540,2520x1558,2520x1575,2520x1577,2522x1355,2522x1360,2522x1400,2522x1418,2522x1437,2522x1460,2522x1484,2522x1500,2522x1514,2522x1540,2522x1558,2522x1575,2522x1577" --json=C:/Temp/ecclaw-verify/e108/reachable-grid-e108-final.json` ⇒ **EXIT 0**（JSON **60,156 B** / 3750 行 / sha16 `F8DC4A2ACF133FC0` · `generatedAt 2026-12-29T17:23:21.521Z`）· 可达格总数 **256** · matched **25** · **remainingCount 231** · `unmatched []` · `invalid []` ⇒ 家族内已测 **22 → 25**，仍可达但未实测 **234 → 231**；`tools/reachable-grid.cjs` 零改动。
- **开工探针（未触发）**：`node tools/l1-stage-count.cjs --stage=E108 --stage-ordinal=329 --json=C:/Temp/ecclaw-verify/e108/l1-stage-count-e108.json` ⇒ **EXIT 0**（JSON **3,658 B** / 157 行 / sha16 `A4CCC7BDBED195D5` · `verdict = NOT_TRIGGERED` · `generated_at 2026-12-29T17:10:59.249Z` · `count.effective = 2`）：条件① 未触发 · 条件② **2 / 5**（上次 L1 = E106 序 327 · 122 套 3967/2/5 · 已闭合 1 + 在飞 1）⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍 8 条 · 2,445 B / 87 行 / sha16 `E7A3BF28070D2450`）；台账体检 阶段标题 326 条 · 序号重复 2 组 · 序回退 47 处（最大序 99）· 轮次标题 10 条（噪声最大序 228 < 基线 327 ⇒ confined）· `stages.closed_total 326 / max_ordinal 328` · gaps 7 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4 · E101→E106 4）。
- **验证**：十二项门禁实跑 —— e36 **993/0** · 视口覆盖库 **68/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **48/0** · 新增可达性自测 **90/0**（另 `relay-capture-encoding-selftest.cjs` **237/0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮内未再改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59）；本轮宿主机真实桌面工作区 **1463×775**、覆盖档读数 **1463×823**、外框 **1454×782** · `heightClamped` A=false / B=true / C=false · PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示），**不是内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577）；**家族其余 231 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。详见 `docs/ecommerce-integration/ec-108-report.md`。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `c970d2f4fad6fae5d47823c6e36ec1ecc907b3c0`（2 文件：`docs/ecommerce-integration/ec-108-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `e2637489e2de343a73ea7e855526ac6df91a7208`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e108-2026-12-30.md` 按家规**不入库**（gitignored）。


## 七十、批量打未实测的可达格：补齐 2520 侧 1418 配对 + 新高度 1435 双宽首测（E109）

> 日期：2026-12-30 · 批次：E109 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63）· 报告：`ec-109-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百三十一

- **为什么有这一节**：E108 把家族 256 格已测推进到 25 格、仍缺 231 格；本轮开工探针 **NOT_TRIGGERED**（条件② 3 / 5）⇒ **不跑 L1 全量**，沿用 E99–E108 的双口径取证路线再实跑 e36 **打三格未实测可达格**（2520×1418 / 2520×1435 / 2522×1435），补齐第 11 对「同高度不同宽度」并首测新高度 1435（两宽各一格 ⇒ 第 12 对）。
- **遗留观察项（本轮未重跑）**：`phase97-e2e` / `phase95-e2e` 本轮**未重跑**（E108 单跑 33/0/0 回绿、E107 单跑 561/0/2 回绿，已分别判间歇性 / 抖动；本轮零代码改动 ⇒ 留待下次 L1 全量观察）。
- **三格怎么选**：**配对补齐 + 新高度空白** —— RUN A `2520×1418`（视口 **1440×810** · 与已测 `2522×1418` 组成第 **11** 对「同高度不同宽度」）· RUN B `2520×1435`（视口 **1440×820** · 高度 1435 两宽均**首次实测**）· RUN C `2522×1435`（视口 **1441×820** · 与 RUN B 组成第 **12** 对）。
- **端到端实测（顺序执行 · 不与自测并发）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e109/audit-<WxH>` 三轮 **EXIT 0 / 0 / 0** · `ok=true` · `error=""` · `problems=[]` · 截图各 **28 / 28 / 28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· DPR **1.75**（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· 可达性预判 `reachable=true` · `alternatives=[]` · 视口 **1440×810** / **1440×820** / **1441×820** · 窗口外框 **`outer 1455×909`**（10 次读数全部相同 ⇒ 本轮内未再改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped` **A=false · B=false · C=false** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **2195×1235** + 真实桌面工作区 **2195×1187** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]`（几何落在已知家族内）· `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,475 B** + **26,076 B** · B **76,228 B** + **26,076 B** · C **76,445 B** + **26,076 B**（JSON + MD）· 耗时 **225.1 s** / **247.8 s** / **233.8 s**。
- **锚定矩形的交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1418 ⇒ **y1391–1410 × x259–526** · 2520×1435 ⇒ **y1408–1427 × x259–526** · 2522×1435 ⇒ **y1408–1427 × x259–526** ⇒ 三格全部与公式一致（1418 ⇒ 1391 · 1435 ⇒ 1408），且 A 与已测 `2522×1418`、B 与 C 彼此同高度矩形**完全相同** ⇒ x 不随宽度漂移、y 只随高度平移（第 11 / 12 对 + 新高度 1435 首测）。
- **余额更新（实跑复核）**：28 格名单（`--measured=`，CLI 传入参数）⇒ `node tools/reachable-grid.cjs --measured="2520x1355,2520x1360,2520x1400,2520x1418,2520x1435,2520x1437,2520x1460,2520x1484,2520x1500,2520x1514,2520x1540,2520x1558,2520x1575,2520x1577,2522x1355,2522x1360,2522x1400,2522x1418,2522x1435,2522x1437,2522x1460,2522x1484,2522x1500,2522x1514,2522x1540,2522x1558,2522x1575,2522x1577" --json=C:/Temp/ecclaw-verify/e109/reachable-grid-e109-final.json` ⇒ **EXIT 0**（JSON **59,994 B** / 3738 行 / sha16 `E737A715FFB0D95F` · `generatedAt 2026-12-30T01:41:19.261Z`）· 可达格总数 **256** · matched **28** · **remainingCount 228** · `unmatched []` · `invalid []` ⇒ 家族内已测 **25 → 28**，仍可达但未实测 **231 → 228**；`tools/reachable-grid.cjs` 零改动。
- **开工探针（未触发）**：`node tools/l1-stage-count.cjs --stage=E109 --stage-ordinal=330 --json=C:/Temp/ecclaw-verify/e109/l1-stage-count-e109.json` ⇒ **EXIT 0**（JSON **3,771 B** / 163 行 / sha16 `408252719879C646` · `verdict = NOT_TRIGGERED` · `generated_at 2026-12-30T01:26:59.218Z` · `count.effective = 3`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **3 / 5**（上次 L1 = E106 序 327 · 122 套 3967/2/5 · 已闭合 2（E107 序 328 + E108 序 329）+ 在飞 1（E109 序 330））⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍 8 条 · 2,445 B / 87 行 / sha16 `E7A3BF28070D2450`）；台账体检 阶段标题 **327** 条 · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（噪声最大序 **228** < 基线 **327** ⇒ confined）· `stages.closed_total 327 / max_ordinal 329` · `gaps` **7 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4 · E101→E106 4）。
- **验证**：十二项门禁实跑 —— e36 **993/0** · 视口覆盖库 **68/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **48/0** · 新增可达性自测 **90/0**（另 `relay-capture-encoding-selftest.cjs` **237/0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮内未再改窗口 · 本轮未改显示设置（开工实测显示模式已为 3840×2160@60，E108 记录为 2560×1600@60 / 原始 2560×1440@59，属本轮之前的外部变化、非本轮改动）；本轮宿主机真实桌面工作区 **2195×1187**、覆盖档读数 **2195×1235**、外框 **1455×909** · `heightClamped` A=false / B=false / C=false · PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示），**不是内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577）；**家族其余 228 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。详见 `docs/ecommerce-integration/ec-109-report.md`。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `047f6d2`（2 文件：`docs/ecommerce-integration/ec-109-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `87c540b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e109-2026-12-30.md` 按家规**不入库**（gitignored）。


## 七十一、批量打未实测的可达格：可达口径校准（库 `ceil` ⇒ 运行时 `round`）+ 新高度 1358 双宽首测 + 新高度 1572 首测（E110）

> 日期：2026-12-30 · 批次：E110 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63）· 报告：`ec-110-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百三十二

- **为什么有这一节**：E109 把家族已测推进到 28 格、库口径仍缺 228 格；本轮开工探针 **NOT_TRIGGERED**（条件② 4 / 5）⇒ **不跑 L1 全量**，沿用 E99–E109 的双口径取证路线再实跑 e36 打三格未实测可达格。
- **本轮原计划与实际**：原计划三格 **2520×1357 / 2522×1357 / 2522×1574** 全部 **EXIT 1**（0 张截图，工具 fail-closed）⇒ 根因不是环境抖动，而是**可达性口径与运行时不符**：`tools/lib/cdp-viewport-override.cjs` 的 `planViewports` 以 **PNG 像素 = `ceil(视口 CSS × DPR)`** 建模，运行时 Chromium 实际产出 **round(CSS × DPR)**（页面实测 `devicePixelRatio = 1.75`）。
- **口径校准（8 个实测点拟合）**：`ceil(v×dpr)` 不符 **1 / 8** · `floor(v×dpr)` 不符 **5 / 8** · `round(v×dpr)` 不符 **0 / 8** ⇒ 真实规则 = `round`；库判「可达」而运行时打不出的高度共 **32** 个（1357、1364、1371 … 1574，每 7 递增）⇒ 家族真值可达格 **192**（宽 2 × 真值可达高 **96**），比库口径 256 少 64 格（32 个幻影高度 × 2 宽）。**已测 28 格全部落在真值可达集合内 ⇒ 此前结论不受影响**。
- **失败轮实测（真值留证）**：2520×1357 ⇒ 视口 1440×775 实测 PNG **2520×1356**（EXIT 1 · 0 张 · 134.1 s · JSON 15,913 B）· 2522×1357 ⇒ 视口 1441×775 实测 PNG **2522×1356**（EXIT 1 · 0 张 · 134.1 s · JSON 15,917 B）· 2522×1574 ⇒ 视口 1441×899 实测 PNG **2522×1573**（EXIT 1 · 0 张 · 135.7 s · JSON 15,917 B）。
- **修正后三格（真值可达 · 此前未测）**：RUN A2 `2520×1358`（视口 **1440×776** · 776×1.75=1358.00 精确）· RUN B2 `2522×1358`（视口 **1441×776** · 1441×1.75=2521.75 ⇒ round 2522）· RUN C2 `2522×1572`（视口 **1441×898** · 898×1.75=1571.50 ⇒ round 1572）。
- **端到端实测（顺序执行 · 不与自测并发）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e110/audit-<WxH>` 三轮 **EXIT 0 / 0 / 0** · `ok=true` · `error=""` · `problems=[]` · 截图各 **28 / 28 / 28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· DPR **1.75**（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· 视口 **1440×776** / **1441×776** / **1441×898** · 窗口外框 **`outer 1455×909`**（10 次读数全部相同 ⇒ 本轮内未再改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped` **A2=false · B2=false · C2=false** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **2195×1235** + 真实桌面工作区 **2195×1187** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]`（几何落在已知家族内）· `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A2 **76,222 B** + **26,076 B** · B2 **76,446 B** + **26,076 B** · C2 **76,916 B** + **26,077 B**（JSON + MD）· 耗时 **188.5 s** / **191.9 s** / **190.1 s**。
- **锚定矩形的交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1358 ⇒ **y1331–1350 × x259–526** · 2522×1358 ⇒ **y1331–1350 × x259–526** · 2522×1572 ⇒ **y1545–1564 × x259–526** ⇒ 三格全部与公式一致（1358 ⇒ 1331 · 1572 ⇒ 1545），且 A2 与 B2 彼此同高度矩形**完全相同** ⇒ x 不随宽度漂移、y 只随高度平移。
- **余额更新（双口径 · 实跑复核）**：31 格名单（`--measured=`，CLI 传入参数）⇒ `node tools/reachable-grid.cjs --measured="2520x1355,2520x1358,2520x1360,2520x1400,2520x1418,2520x1435,2520x1437,2520x1460,2520x1484,2520x1500,2520x1514,2520x1540,2520x1558,2520x1575,2520x1577,2522x1355,2522x1358,2522x1360,2522x1400,2522x1418,2522x1435,2522x1437,2522x1460,2522x1484,2522x1500,2522x1514,2522x1540,2522x1558,2522x1572,2522x1575,2522x1577" --json=C:/Temp/ecclaw-verify/e110/reachable-grid-e110-final.json` ⇒ **EXIT 0**（JSON **59,832 B** / 3726 行 / sha16 `D17026FD5FBB3B32` · `generatedAt 2026-12-30T02:53:59.428Z`）· 库口径可达格总数 **256** · matched **31** · **remainingCount 225** · `unmatched []` · `invalid []`；**真值口径**（本轮校准后）总数 **192** · 已测 **31** · 未测 **161**（库口径 225 里有 64 个打不出的幻影格）⇒ 家族内已测 **28 → 31**；`tools/reachable-grid.cjs` **零改动**。已测高度 14 → 16 · 同高度双宽对 14 → 15（按盘上 31 格名单重算；E109 §七十 的「第 11 / 12 对」为其当时累计口径，历史条目不改、只追加）。
- **开工探针（未触发）**：`node tools/l1-stage-count.cjs --stage=E110 --stage-ordinal=331 --json=C:/Temp/ecclaw-verify/e110/l1-stage-count-e110.json` ⇒ **EXIT 0**（JSON **3,884 B** / 169 行 / sha16 `C32950C98278EFDE` · `verdict = NOT_TRIGGERED` · `generated_at 2026-12-30T02:33:02.875Z` · `count.effective = 4`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **4 / 5**（上次 L1 = E106 序 327 · 122 套 3967/2/5 · 已闭合 3（E107 序 328 + E108 序 329 + E109 序 330）+ 在飞 1（E110 序 331））⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`（仍 8 条 · 2,445 B / 87 行 / sha16 `E7A3BF28070D2450`）；台账体检 阶段标题 **328** 条 · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（噪声最大序 **228** < 基线 **327** ⇒ confined）· `stages.closed_total 328 / max_ordinal 330` · `gaps` **7** 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4 · E101→E106 4）。
- **验证**：十二项门禁实跑 —— e36 **993/0** · 视口覆盖库 **68/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **48/0** · 新增可达性自测 **90/0**（另 `relay-capture-encoding-selftest.cjs` **237/0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **口径缺陷登记在案（本轮不改）**：修 `planViewports` 的取整口径属**代码轮**工作（要同步 `tools/reachable-grid.cjs` / `tools/target-reachability.cjs` 两套自测基线）⇒ 建议 **E111 起**单独开一轮代码轮修复；未修之前按库口径选题仍可能选中幻影高度（每格白跑约 135 s）。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮内未再改窗口 · 本轮未改显示设置（开工实测显示模式已为 3840×2160@60，E108 记录为 2560×1600@60 / 原始 2560×1440@59，属本轮之前的外部变化、非本轮改动）；本轮宿主机真实桌面工作区 **2195×1187**、覆盖档读数 **2195×1235**、外框 **1455×909** · `heightClamped` A2=false / B2=false / C2=false · 修正后三格 PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示），**不是内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577）；**家族真值口径其余 161 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。详见 `docs/ecommerce-integration/ec-110-report.md`。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `4e9eaa44c7cba486986f776fbef8f6d51c851277`（2 文件：`docs/ecommerce-integration/ec-110-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c6cac822d7be6d0997730bbe7c9ad1b2e2759df4`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e110-2026-12-30.md` 按家规**不入库**（gitignored）。

## 七十二、批量打「旧库误判不可达」的 round 独有高度：口径修正后的首次端到端实测（2520×1363 / 2520×1573 / 2520×1355）（E111）

> 日期：2026-12-30 · 批次：E111 顺延批次 · 性质：**代码轮**（`tools/**` 改动 **6 文件 / +115 −25** · `src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-111-report.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百三十三

- **为什么有这一节**：E110 把「库 `ceil` ⇒ 运行时 `round`」的口径缺陷登记在案并建议**单独开一轮代码轮**修 `tools/lib/cdp-viewport-override.cjs` 的 `planViewports`；本轮就是那一轮。修完后「旧库判不可达、其实真能打」的 32 个高度第一次可以被**直接选题**（此前按库口径选题会随机踩进幻影高度）。
- **口径真相订正（重要 · 订正 E110 §七十一）**：E110 写「家族真值可达格 **192**（真值可达高 **96**）· 幻影格 64 个」⇒ 本轮盘上复算确认 **192 格是 `ceil` 与 `round` 两个可达集合的交集（保守子集）**，**不是运行时真值**；运行时真值 = **`round` 口径的 256 格**（宽 2 × 高 **128**）。E110 的「幻影格 64」本身正确，错在把共有集当成了真值全集 ⇒ **订正后真值口径余额 = 可达 256 / 已测 33 / 未测 223**（E110 记的是「真值 192 / 已测 31 / 未测 161」）。**历史条目不改、只追加。**
- **改法（唯一真源改口径 · 消费者跟随）**：`planViewports` 的 `pick` 由 `ceil` 改 `round` + **逐个** `Math.round(v * d) !== T` 精确复核（推导 `round(v×d)=T ⟺ T−0.5 ≤ v×d < T+0.5`）⇒ 返回候选**一定**能落到目标 PNG 像素；`tools/lib/target-reachability.cjs` 的「最近可达替代」换算 `ceil` ⇒ `round`；`tools/reachable-grid.cjs` 口径行同步。库导出集合恒 9 / 5 项不变。**不在库内同时维护两套口径。**
- **三格选题（两类 round-only 新高度 + 一格已测格回归）**：RUN A `2520×1363`（旧库判**不可达**、round 下真能打 · 视口 **1440×779**）· RUN B `2520×1573`（同族另一格 · 视口 **1440×899**）· RUN C `2520×1355`（**已测格回归** · 视口 **1440×774** · 验证修法没破坏已测格）。
- **端到端实测（顺序执行 · 不与自测并发）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e111/audit-<WxH>` 三轮 **EXIT 0 / 0 / 0**（耗时 **249 s** / **253 s** / **257 s**）· `ok=true` · `error=""` · `problems=[]` · 截图各 **28 / 28 / 28** 张**全部精确命中目标尺寸**（干净态 14 + 有数据态 14）+ 交互态各 2 张 · 可达性预判 `reachable=true` · `alternatives=[]` · DPR **1.75**（registry · LogPixels=168）· 视口 **1440×779 / 1440×899 / 1440×774** · 窗口外框 **`outer 2195×1235`**（真实桌面工作区 **2195×1187** · `workAreaOverridden=true` · 本轮内未改窗口）· 几何自检 `widthClamped=false` / `heightClamped` **A=false · B=false · C=false** / `consistent=true` / `probeCount=4` / `groupCount=2` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 状态条掩膜 `adapted=12` · `fallback=[]` · 同几何比对 `diffGeometrySame=14` · `diffContent` **14 / 14 / 10** · `diffStatusBarNoise` **0 / 0 / 2** · 字节区间 **47,137–273,995 / 49,268–295,001 / 47,056–273,721** · **U+FFFD 最大 0**（三格）。
- **锚定矩形的交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1363 ⇒ **y1336–1355 × x259–526**（1330+6=1336）· 2520×1573 ⇒ **y1546–1565 × x259–526**（1330+216=1546）· 2520×1355 ⇒ **y1328–1347 × x259–526**（1330−2=1328）⇒ 三格全部与公式一致，盘上 `statusBarMask.details[0].rect` 逐格复核一致（`adapted=true` · `fallback=[]`）。
- **余额更新（round 口径 · 实跑复核）**：33 格名单（31 格 E110 旧名单 + 2520×1363 + 2520×1573）交给 `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e111/reachable-grid-e111-final.json` ⇒ **EXIT 0**（JSON **59,724 B** / 3,717 行 / sha16 `A81BBDE6B98CC5B9` · `generatedAt 2026-12-30T04:55:50.49Z`）· 可达格总数 **256** · matched **33** · **remainingCount 223** · `unmatched []` · `invalid []` ⇒ 家族内已测 **31 → 33**；可达高 **128** / 不可达高 **95**（1357 / 1359 / 1361 / 1364 … 1574 退出清单；1356 / 1363 / 1370 … 1573 进入清单）。
- **本轮新发现（登记在案 · 本轮不改）**：RUN A / RUN B **实测 PNG 精确命中**，但 e36 的 `expectedPng` 报 **1364 / 1574** ⇒ `pngMatch=false`。根因（盘上实测）：`expectedH` 取 `Math.round(vvH * dpr)` 而 `vvH` 是**分数**（A = 1440×**779.4285888671875** · B = 1440×**899.4285888671875**），**实际 PNG 由整数视口决定**（round(779×1.75)=1363 / round(899×1.75)=1573）⇒ 差 1 px；RUN C 的 `vv` 恰为整数 774 ⇒ 期望 = 实测 ⇒ `pngMatch=true`，**反证偏差只在 vv 为分数时出现**。**已 grep 确认该字段只进 JSON 诊断与 `geometryCause.explanation` 说明文字（`tools/e36-visual-audit.cjs:2312 / 2487 / 2552 / 3698`），不进 `problems`、不改 `ok`** ⇒ **不影响任何门禁判定**（三格 `ok=true` / `problems=[]` 即实证）。**本轮不改**：改它要重跑 e36 自测（993 断言）+ 重跑 L1 全量（122 套）⇒ 代价远超收益；与 E110 悬置的 `expectedPngFromInner`（E44 物理窗口路径 · `ceil`）**不同源**，本条是**第三条线**（CDP 覆盖路径应按 `round(整数视口×DPR)` 算期望）⇒ 留作下一轮代码轮候选。
- **L1 全量（本轮触发 · 条件② 5/5）**：`node tools/run-gui-suites.cjs --l1-stage=E111 --l1-stage-ordinal=332` ⇒ **122 套** · PASS **3959** · FAIL **7** · SKIP **5** · 有红 1 套；跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-30T03-20-09-447Z-198544` · 跑批器自动登记 `docs/relay/l1-full-runs.json` 第 9 条（**8 条 / 2,445 B / sha256 `E7A3BF28…` ⇒ 9 条 / 2,706 B / sha256 `EB2BD809…`，历史 8 条逐字未变**）。差分（对比 E106 序 327 · 3967/2/5）：**新增红点 1 项**（`phase95-e2e` 560/1 → 551/7 · 档 ②′ ⇒ 必须单跑）· **自愈 1 项**（`phase97-e2e` 32/1 → **33/0** ⇒ 第三次确认判间歇性）· 扣除后 **PASS 3965 / FAIL 1**。
- **红点单跑复核（`phase95-e2e` 未复现 ⇒ 判抖动）**：`phase95-e2e` 属**共享实例族**（只连 9223）⇒ **必须经跑批器单跑**（直接 `node` 报「CDP 目标未就绪」是用法错误）· 单跑 `node tools/run-gui-suites.cjs phase95` ⇒ **561/0/2 rc=0**（7 红全未复现）· 同族 `phase95-workbench-e2e` **50/0/0** · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-30T04-48-44-399Z-329040` · `gui-phase95-e2e.log` **231,731 B** / 571 行 / sha16 `B604587525B5EFAA`。7 红断言全属工作台 / 内置浏览器 UI 域；**`tools/suites/phase95-e2e.cjs` 不 import 本轮改动的任一库**（grep 零命中）⇒ 与本轮改动无引用关系 ⇒ **非本轮代码引入**，判**间歇性抖动**，**不改产品代码**，留待下一次 L1 全量观察。
- **验证**：十二项门禁实跑 —— e36 **993/0** · 视口覆盖库 **76/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **53/0** · 新增可达性自测 **99/0**；导出数 e36 恒 63 / 视口覆盖库恒 9 / 新增可达性库恒 5 / GUI 套件恒 122 / 宿主 MCP 工具数恒 27。
- **门禁基线（铁律 23）**：**三套变更断言组已登记「基线值 + 变更来源」** —— 视口覆盖库 **68/0 → 76/0**（新增 T10 round 取整口径组 8 条）· 可达格清单 **48/0 → 53/0**（新增 T17 round 口径组 5 条 + T11 幻影高度回归守卫）· 新增可达性自测 **90/0 → 99/0**（T5 目标换真不可达样本 +1 · T8 期望值随口径更新 · 新增 T16 round 组 8 条）；其余九项逐项**恒等复核**。计数上升**全部来自新增断言组**，不是靠回退产品或削弱断言凑旧值。
- **边界**：只动 `tools/**` ⇒ 无需 build · 未跑 L0 受影响族（无产品源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 本轮内未改窗口 · 本轮未改显示设置（3840×2160@60，属本轮之前的外部变化）；宿主真实桌面工作区 **2195×1187** · 覆盖档 **2195×1235** · 外框 **2195×1235** · `heightClamped` A/B/C 全 false · PNG 三格逐张命中目标；RUN A / B 报告的 `pngMatch=false` **只来自 `expectedPng` 的分数 vv 反推**（诊断字段 · 不喂门禁）⇒ **非几何回归**；RUN A / B 的已知噪声区域掩膜 `escaped=2`（各 11 px · bbox x268–299 y1356）⇒ 落在自适应区域外 ⇒ 归 `diffContent`，属**新高度上的掩膜边界贴合问题**（差 1 行）· **非内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577）；**家族其余 223 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（本轮只实测坐实 2 个 round-only 高度）。详见 `docs/ecommerce-integration/ec-111-report.md`。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push；3 个 commit（**不 amend**）：
  - docs(verify) `b0154e5a9396aa1de5c483bbb9291c644f861f47`（2 文件：`docs/ecommerce-integration/ec-111-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `cc6ead7996b3dcead5c8a3818e07c5e6f9b601ea`（4 文件：`docs/relay/c46-gate-baseline.md` + `docs/relay/l1-full-runs.json` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e111-2026-12-30.md` 按家规**不入库**（gitignored）。

## 七十三、覆盖路径期望 PNG 口径修正（分数 visualViewport 反推 ⇒ 整数覆盖视口 × DPR）+ 两格端到端复测（2520×1363 / 2520×1355）（E112）

> 日期：2026-12-30 · 批次：E112 顺延批次 · 性质：**代码轮**（`tools/**` 改动 **2 文件** · src/** / electron/** / resources/** 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-112-report.md` · 登记：docs/relay/c46-gate-baseline.md §一百三十四

- **为什么有这一节**：E111 把「e36 的 `expectedPng` 在 CDP 覆盖路径下有 1 px 诊断偏差」登记在案并建议**下一轮代码轮**修（§九 候选 3）；本轮即该代码轮。
- **根因（E111 盘上实测）**：覆盖路径下 `visualViewport` 高度是**分数**（Chromium 把设备像素上取整后再除回 DPR）—— 视口 779 ⇒ vv **779.4285888671875** ⇒ 旧口径 round(vv×DPR) = **1364**，而真实 PNG 由**整数视口**决定（round(779×1.75) = **1363**）⇒ 差 1 px ⇒ pngMatch=false（E111 RUN A / B 两格复现，RUN C 的 vv 恰为整数 774 故不复现）。
- **改法（覆盖路径专用口径 · 与覆盖库同源）**：summarizeGeometryProbe 新增 opts.overrideViewport —— 覆盖生效（`viewportOverride.exact === true`）时期望 PNG = **round(整数覆盖视口 CSS × DPR)**（与 `tools/lib/cdp-viewport-override.cjs` 的 planViewports **同一个真源**）；**物理窗口路径**（E44「窗口被工作区夹住」）与**无 visualViewport 兜底**（ceil(inner×DPR)）**逐字沿用旧口径**；覆盖未命中（`exact !== true`）⇒ **不采信**覆盖视口、回退旧口径（不用假数据掩盖差异）。新增诊断字段 `expectedPngSource`（override-viewport / visual-viewport / inner-ceil）。**`expectedPngFromInner` 不改**（E111 §3.4 已成文裁决：它用 ceil(inner×DPR)，对应物理窗口路径真值）。
- **影响面（不变）**：pngMatch 只进 JSON 诊断字段与 geometryCause.explanation 说明文字 ⇒ **不进 problems、不改 ok** ⇒ **不影响任何门禁判定**；本轮改的是**诊断值算错**，不是门禁判错，也**没有放松任何断言**。
- **端到端实测（两格 · 顺序执行 · 不与自测并发）**：RUN A 2520×1363（E111 的**问题格** · 视口 **1440×779**）· RUN B 2520×1355（E111 的**已测格回归** · 视口 **1440×774**）—— **RUN A ⇒ EXIT 0 / `ok=true` / `problems=[]` / `error=""`**：视口 **1440×779**（整数 inner）· vv **779.4285888671875**（分数）· DPR 1.75 · 期望 PNG **2520×1363**（`expectedPngSource=override-viewport` · 文案「（= 覆盖视口 CSS × DPR · round）」）· 实测 PNG **2520×1363** · **`pngMatch=true`**（旧口径 1364 / false ⇒ 1 px 偏差修好）· `expectedPngFromInner` 仍 **2520×1364** · `widthClamped=false` · `heightClamped=false` · `consistent=true` · probeCount 4 / groupCount 2 · 截图 clean 14 + data 14 共 **28 张全部 2520×1363** · `compareDataVsRef.geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ 降级、非内容回归）· knownNoiseRegionEscapes 1 条（escapedCount=2：page-desktop 11 px + page-packages 11 px）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** —— **RUN B ⇒ 最终复核 EXIT 0 / `ok=true` / `problems=[]`**：视口 **1440×774** · vv **774.2857055664062** · DPR 1.75 · 期望 PNG **2520×1355**（`expectedPngSource=override-viewport`）· 实测 PNG **2520×1355** · **`pngMatch=true`** · `widthClamped=false` / `heightClamped=false` · 28 张全 2520×1355 · 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · **首跑 EXIT 1**（唯一 problem =「门禁 gui 退出码 1」· gui 244/1）⇒ 判为 gui 自测与并行门禁批次下的**间歇性抖动**（单跑 3 连 **245/0** · 日志 `C:/Temp/ecclaw-verify/e112/gui-recheck-{1,2,3}.log` · 零 import e36/e35/e37 · 无残留实例/端口）⇒ 单格重跑复核（`C:/Temp/ecclaw-verify/e112/audit-2520x1355-rerun/`）**EXIT 0 / gui 245/0 回绿**
- **探针**：`node tools/l1-stage-count.cjs --stage=E112 --stage-ordinal=333 --json=C:/Temp/ecclaw-verify/e112/l1-stage-count-e112.json` ⇒ 条件① 未触发（三文件 changed [] · 本轮只动 `tools/**`）· 条件② **1 / 5**（上次 L1 = E111 序 332 · 已闭合 0 + 在飞 1）⇒ **NOT_TRIGGERED** ⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 9 条）。**注**：E111 §九 候选 3 曾预估「改 `expectedPng` 需重跑 L1 全量」，本轮**按探针实测判定为准**（家规：L1 触发判定一律走探针）；且本轮只改 `tools/**` 的**诊断字段**、产品源码零改动、`tools/suites/**` 对 e36 **零引用**（grep 实测无命中）⇒ 无受影响族。
- **验证**：十二项门禁实跑 —— e36 **1011/0**（原 993/0 · 新增 E112 断言组 18 条）· 视口覆盖库 **76/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **53/0** · 新增可达性自测 **99/0**；导出数 e36 恒 63 / 视口覆盖库恒 9 / 新增可达性库恒 5 / GUI 套件恒 122 / 宿主 MCP 工具数恒 27。
- **门禁基线（铁律 23）**：**一套变更断言组已登记「基线值 + 变更来源」** —— e36 **993/0 → 1011/0**（新增第 22 组「E112 覆盖路径期望 PNG 口径」**18 条**：覆盖路径期望 2520×1363 · pngMatch=true · 来源标 override-viewport · 文案写「覆盖视口 CSS × DPR · round」· 不给覆盖视口时旧口径 2520×1364 且 pngMatch 仍 false · 无 vv 时 ceil(inner×DPR) 且来源标 inner-ceil · collectGeometryProbes 覆盖路径 pngMatch=true · 覆盖未命中（exact=false）回退旧口径 · 物理窗口路径口径不变 2522×1357 且 pngMatch=true · `expectedPngFromInner` 口径不变 · stdout 带 expectedPngSource · usage 含 E112 且顺序在 E44 之前 · 诚实口径清单含 E112 整行 · 导出数仍 63）；其余十一项逐项**恒等复核**。计数上升**全部来自新增断言组**，不是靠回退产品或削弱断言凑旧值。
- **边界**：只动 `tools/**` ⇒ 无需 build · 未跑 L0 受影响族（无产品源码改动 · `tools/suites/**` 对 e36 零引用）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮内未改窗口 · 本轮未改显示设置；本轮**未改任何可达性判定**、**未改家族成员**（可达 256 / 已测 33 / 未测 223 保持 E111 结论）；**家族其余 223 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。详见 docs/ecommerce-integration/ec-112-report.md。

- **入库回执（2026-12-30）**：逐文件点名 git add --（**禁 git add -A / git add .**）入库并已 push；3 个 commit（**不 amend**）：
  - fix(tools) `da3da54e351c1b3b9932545db4ec8cd77c992edc`（4 文件：`tools/e36-visual-audit.cjs` + `tools/e36-visual-audit-selftest.cjs` + `docs/ecommerce-integration/ec-112-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `32a0359cdca412e930ec0bd84dd86abe5d939e4b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述带回执占位符的文件 + `docs/ecommerce-integration/ec-112-report.md`）
  - `handoff-ecclaw-ecommerce-e112-2026-12-30.md` 按家规**不入库**（gitignored）。

## 七十四、未实测可达格批量覆盖三格（2520×1356 / 2522×1356 / 2522×1370）+ 新高度 1356 双宽对 + 余额 33 → 36（E113）

> 日期：2026-12-30 · 批次：E113 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-113-report.md` · 登记：docs/relay/c46-gate-baseline.md §一百三十五

- **为什么有这一节**：E112 交接卡 §四 候选 1（建议）——「批量打未实测可达格：沿用 E99–E105 路线，用 `tools/reachable-grid.cjs` 列剩余格再跑 e36 端到端（零代码改动轮，改余额与台账）」；本轮即该轮（未发问卷）。
- **开工余额（round 真值口径）**：可达 **256** 格 · 已测 **33** · 未测 **223**。
- **三格选题（顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1356`（round-only 最低新高度 · 视口 **1440×775**）· RUN B `2522×1356`（与 A 同高度 · 视口 **1441×775**）· RUN C `2522×1370`（2522 侧另一个 round-only 新高度 · 视口 **1441×783**）。锚定矩形期望（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）：H=1356 ⇒ **y1329–1348 × x259–526**（A/B）· H=1370 ⇒ **y1343–1362 × x259–526**（C）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E113 --stage-ordinal=334 --json=C:/Temp/ecclaw-verify/e113/l1-stage-count-e113.json` ⇒ **EXIT 0**（JSON **3,833 B** / 164 行 / sha16 `F7C84A7A0F1969B2` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **2 / 5**（上次 L1 = E111 序 332 · 已闭合 1 + 在飞 1）⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 9 条 / 2,706 B / sha256 `EB2BD809…`）；台账体检 阶段标题 **331** 条 · 序号重复 **2** 组 · 序回退 **47** 处（噪声最大序 228 < 基线序 332 ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。
- **三格端到端实测**：三轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **270.2 s / 314.7 s / 272.6 s** · JSON startedAt→finishedAt **260.0 s / 300.3 s / 259.2 s**）· DPR **1.75**（registry）· 期望 PNG（新口径）**2520×1356 / 2522×1356 / 2522×1370**（`expectedPngSource=override-viewport`）· 实测 PNG 逐格命中 · **`pngMatch=true`** · vv 分数 **775.4285888671875 / 775.4285888671875 / 783.4285888671875**（B/C 宽度 1441.142822265625）· `expectedPngFromInner` 仍 **2520×1357 / 2522×1357 / 2522×1371**（ceil · 不改）· `widthClamped=false` / `heightClamped=false` / `consistent=true` / 探针 4 / 分组 2 · 外框 `outer 1455×909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全部精确命中目标尺寸** · 状态条掩膜 `adapted=12` · `fallback=[]` · `scanned=12` · 同几何比对 `diffGeometrySame=14` · `diffContent=14` · `diffStatusBarNoise=0` · `knownNoiseRegionEscapes` 2 条/格（page-desktop 与 page-packages 各 11 px · 落在 maskRect 下沿 +1 行：A/B **y1349**、C **y1363** ⇒ 与 E111/E112 已登记的新高度掩膜边界贴合问题同型 · 非内容回归）· `compareDataVsRef.geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ `downgraded=true` · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 产物 JSON **75,578 / 75,799 / 75,799 B**（2,581 行）· MD **25,134 B**（113 行）· U+FFFD **0**。
- **锚定矩形逐格复核**：A / B `statusBarMask.details[0].rect` = **y1329–1348 × x259–526**（同高度得同一矩形 ⇒ x 不随宽度漂移）· C = **y1343–1362 × x259–526**（y 只随高度平移）⇒ 与 E62 公式一致。
- **余额更新（实跑复核）**：36 格名单（33 格 E111/E112 旧名单 + 2520×1356 + 2522×1356 + 2522×1370）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e113/reachable-grid-e113-final.json` **EXIT 0**（JSON **59,562 B** / **3,705 行** / sha16 `29714A1C70682950` · `generatedAt 2026-12-30T06:23:41.305Z`）· 可达格总数 **256** · matched **36** · **remainingCount 220** · `unmatched []` · `invalid []` ⇒ 已测 **33 → 36**、未测 **223 → 220**；已测高度 **18 → 20** · 同高度双宽对 **15 → 16**。（开工 33 格复核：`reachable-grid-e113-initial.json` EXIT 0 · 59,724 B · sha16 `43CC48B91800A108` · matched 33 · remaining 223。）
- **验证（十二项门禁实跑）**：e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性自测 **99/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0**（另 `relay-capture-encoding-selftest` **237/0**，非十二项口径）；导出数 e36 恒 63 / 视口覆盖库恒 9 / 新增可达性库恒 5 / GUI 套件恒 122 / 宿主 MCP 工具数恒 27。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、无基线变更登记；十二项既有门禁逐项**恒等复核**（与 E112 后基线逐项相同）。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮内未改窗口 · 本轮未改显示设置；**家族其余 220 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 36 / 256 ≈ 14.1%）；噪声掩膜 1 行逃逸仍在（2 条/格 · 只提示、不改 ok/problems · 非内容回归）；`expectedPngFromInner` 与 `expectedPng` 在覆盖路径下仍差 1 px（E111 §3.4 已裁决）；本轮未新发现口径缺陷。详见 docs/ecommerce-integration/ec-113-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push；3 个 commit（**不 amend**）：
  - docs(verify) `17db7b97e1bb9c48e9e96ce3c4b6a77e0ecd7319`（2 文件：`docs/ecommerce-integration/ec-113-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `d710e37f28fd514b8e47f5a1e762496e24ea16b2`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e113-2026-12-30.md` 按家规**不入库**（gitignored）。

## 七十五、未实测可达格批量覆盖三格（2522×1363 / 2520×1370 / 2520×1377）+ 双宽对 16 → 18 + 新高度 1377 + 余额 36 → 39（E114）

> 日期：2026-12-30 · 批次：E114 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-114-report.md` · 登记：docs/relay/c46-gate-baseline.md §一百三十六

- **为什么有这一节**：E113 交接卡 §四 候选 1（建议）——「继续批量打未实测可达格：沿用 E99–E105 路线，用 `tools/reachable-grid.cjs` 列剩余格再跑 e36 端到端（零代码改动轮，改余额与台账）」；本轮即该轮（未发问卷）。
- **开工余额（round 真值口径）**：可达 **256** 格 · 已测 **36** · 未测 **220**（`reachable-grid-e114-initial.json` EXIT 0 · 59,562 B · sha16 `DC4698433760FDBB` · matched 36 · remaining 220）。
- **候选面（盘上实测，不凭记忆）**：剩余 220 格里「单侧已测、待补另一侧」的配对补齐候选**恰好 4 个**（1363 / 1370 / 1572 / 1573）· 「两宽都未测过」的全新高度 **112** 个。
- **三格选题（顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2522×1363`（1363 配对补齐 · 2520×1363 已于 E111 实测 · 视口 **1441×779**）· RUN B `2520×1370`（1370 配对补齐 · 2522×1370 已于 E113 实测 · 视口 **1440×783**）· RUN C `2520×1377`（**全新高度首测** · 两宽此前都没测过 · 视口 **1440×787**）。锚定矩形期望（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）：H=1363 ⇒ **y1336–1355 × x259–526**（A）· H=1370 ⇒ **y1343–1362 × x259–526**（B）· H=1377 ⇒ **y1350–1369 × x259–526**（C）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E114 --stage-ordinal=335 --json=C:/Temp/ecclaw-verify/e114/l1-stage-count-e114.json` ⇒ **EXIT 0**（JSON **3,946 B** / 171 行 / sha16 `DCEFBD59C2FE89B2` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **3 / 5**（上次 L1 = E111 序 332 · 已闭合 2（E112 + E113）+ 在飞 1（E114 序 335））⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 9 条 / 2,706 B / sha256 `EB2BD809…`）；台账体检 阶段标题 **332** 条 · 序号重复 **2** 组 · 序回退 **47** 处（噪声最大序 228 < 基线序 332 ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。
- **三格端到端实测**：三轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **200.1 s / 210.1 s / 204.3 s** · JSON startedAt→finishedAt **183.6 s / 194.2 s / 187.5 s**）· DPR **1.75**（registry）· 期望 PNG（新口径）**2522×1363 / 2520×1370 / 2520×1377**（`expectedPngSource=override-viewport`）· 实测 PNG 逐格命中 · **`pngMatch=true`** · vv 分数 **779.4285888671875 / 783.4285888671875 / 787.4285888671875**（A 宽度 1441.142822265625）· `expectedPngFromInner` 仍 **2522×1364 / 2520×1371 / 2520×1378**（ceil · 不改）· `widthClamped=false` / `heightClamped=false` / `consistent=true` / 探针 4 / 分组 2 · 外框 `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全部精确命中目标尺寸** · 状态条掩膜 `adapted=12` · `fallback=[]` · `scanned=12` · 同几何比对 `diffGeometrySame=14` · `diffContent=14` · `diffStatusBarNoise=0` · `knownNoiseRegionEscapes` 2 条/格（page-desktop 与 page-packages 各 11 px · 落在 maskRect 下沿 +1 行：A **y1356**、B **y1363**、C **y1370** ⇒ 与 E111/E112/E113 已登记的新高度掩膜边界贴合问题同型 · 非内容回归）· `compareDataVsRef.geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ `downgraded=true` · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 产物 JSON **75,621 / 75,398 / 75,398 B**（2,582 行）· MD **25,116 B**（114 行）· U+FFFD **0**。
- **锚定矩形逐格复核**：A = **y1336–1355 × x259–526**（1330 + 6）· B = **y1343–1362 × x259–526**（1330 + 13）· C = **y1350–1369 × x259–526**（1330 + 20）⇒ 与 E62 公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **环境变化（须记录）**：本轮屏幕读数 **1463×823**（真实工作区高 **775**），与 E113 的 2195×1235（工作区高 1187）不同（本轮**未改窗口、未改显示设置**，属外部环境变化）⇒ 三格视口高 **779 / 783 / 787 首次超过真实工作区高 775** ⇒ 覆盖档工作区（823）仍容得下 ⇒ 工具仍判 `heightClamped=false`、PNG 精确命中 ⇒ **「视口高于真实工作区」这一新情形下覆盖路径依然成立**。
- **余额更新（实跑复核）**：39 格名单（36 格 E113 收尾名单 + `2522x1363` + `2520x1370` + `2520x1377`）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e114/reachable-grid-e114-final.json` **EXIT 0**（JSON **59,400 B** / **3,694 行** / sha16 `A24F35EC5BA0D34F` · `generatedAt 2026-12-30T09:06:22.050Z`）· 可达格总数 **256** · matched **39** · **remainingCount 217** · `unmatched []` · `invalid []` ⇒ 已测 **36 → 39**、未测 **220 → 217**；已测高度 **20 → 21** · 同高度双宽对 **16 → 18**（单侧仅 3 个：1377@2520 · 1572@2522 · 1573@2520）。
- **验证（十三项门禁实跑）**：e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性自测 **99/0** · e35 **102/0** · out **EXIT 0**（输出「OK：out/ 与当前工作树一致」· 资源指纹 342 文件）· gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · relay-capture-encoding **237/0**；导出数 e36 恒 63 · 视口覆盖库恒 9 · 新增可达性库恒 5 · GUI 套件恒 122 · 宿主 MCP 工具数恒 27。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、无基线变更登记；十三项既有门禁逐项**恒等复核**（与 E113 后基线逐项相同）。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）；**家族其余 217 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 39 / 256 ≈ **15.2%**）；噪声掩膜 1 行逃逸仍在（2 条/格 · 只提示、不改 ok/problems · 非内容回归）；`expectedPngFromInner` 与 `expectedPng` 在覆盖路径下仍差 1 px（E111 §3.4 已裁决）；本轮未新发现口径缺陷（新增的是环境层面观测：视口高于真实工作区仍成立）。详见 docs/ecommerce-integration/ec-114-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `ec80f74fd112b5e5880f54bdf4a69db950bd036e`（2 文件：`docs/ecommerce-integration/ec-114-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `45d87c3325d131dbbb9a3d225176d34bf711d237`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e114-2026-12-30.md` 按家规**不入库**（gitignored）。

## 七十六、剩余配对补齐三格（2522×1377 / 2520×1572 / 2522×1573）+ 双宽对 18 → 21 + 单侧缺口清零 + 余额 39 → 42（E115）

> 日期：2026-12-30 · 批次：E115 顺延批次 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-115-report.md` · 登记：docs/relay/c46-gate-baseline.md §一百三十七

- **为什么有这一节**：E114 交接卡 §四 候选 1（建议）——「继续批量打未实测可达格：沿用 E99–E105 路线，用 `tools/reachable-grid.cjs` 列剩余格再跑 e36 端到端（零代码改动轮，改余额与台账）」；本轮即该轮（未发问卷，用户指令「如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **开工余额（round 真值口径）**：可达 **256** 格 · 已测 **39** · 未测 **217**（`reachable-grid-e115-initial.json` EXIT 0 · 59,562 B · sha16 `DC4698433760FDBB` · matched 39 · remaining 217）。
- **候选面（盘上实测，不凭记忆）**：剩余 217 格里「单侧已测、待补另一侧」的配对补齐候选**恰好 3 个**（1377 / 1572 / 1573）· 「两宽都未测过」的全新高度 **107** 个。**修正**：E114 交接卡写「只剩 2 个（1572@2520 · 1573@2522）」，**漏算 1377@2522**（2520×1377 是 E114 新测的，天然造出新单侧缺口）；盘上重算为 3 个，本轮全打。
- **三格选题（顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2522×1377`（1377 配对补齐 · 2520×1377 已于 E114 实测 · 视口 **1441×787**）· RUN B `2520×1572`（1572 配对补齐 · 2522×1572 已于 E111 实测 · 视口 **1440×898**）· RUN C `2522×1573`（1573 配对补齐 · 2520×1573 已于 E111 实测 · 视口 **1441×899**）。锚定矩形期望（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）：H=1377 ⇒ **y1350–1369 × x259–526**（A）· H=1572 ⇒ **y1545–1564 × x259–526**（B）· H=1573 ⇒ **y1546–1565 × x259–526**（C）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E115 --stage-ordinal=336 --json=C:/Temp/ecclaw-verify/e115/l1-stage-count-e115.json` ⇒ **EXIT 0**（JSON **4,059 B** / 177 行 / sha16 `A5E40F038C0C601C` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **4 / 5**（上次 L1 = E111 序 332 · 已闭合 3（E112 + E113 + E114）+ 在飞 1（E115 序 336））⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 9 条 / 2,706 B / sha256 `EB2BD809…`）；台账体检 阶段标题 **333** 条 · 序号重复 **2** 组 · 序回退 **47** 处（噪声最大序 228 < 基线序 332 ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。**E116 条件② = 5/5 ⇒ 必跑 L1 全量**。
- **三格端到端实测**：三轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **192.5 s / 191.4 s / 194.0 s** · JSON startedAt→finishedAt **175.1 s / 174.4 s / 176.9 s**）· DPR **1.75**（registry）· 期望 PNG（新口径）**2522×1377 / 2520×1572 / 2522×1573**（`expectedPngSource=override-viewport`）· 实测 PNG 逐格命中 · **`pngMatch=true`** · vv 分数 **787.4285888671875 / 898.2857055664062 / 899.4285888671875**（A/C 宽度 1441.142822265625）· `expectedPngFromInner` 仍 **2522×1378 / 2520×1572 / 2522×1574**（ceil · 不改；**1572 恰好相等**因 898×1.75=1571.5 落在整半）· `widthClamped=false` · **`heightClamped=false`（A） / `true`（B、C）** · `consistent=true` / 探针 4 / 分组 2 · 外框 `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全部精确命中目标尺寸** · 状态条掩膜 `adapted=12` · `fallback=[]` · `scanned=12` · 同几何比对 `diffGeometrySame=14` · `diffContent=14 / 10 / 14` · `diffStatusBarNoise=0 / 2 / 0` · `knownNoiseRegionEscapes` A/C 各 2 条（page-desktop 与 page-packages 各 11 px · A **y1370** · C **y1566** ⇒ E111/E112/E113 已登记的掩膜边界贴合问题同型 · 非内容回归）· B **0 条** · `compareDataVsRef.geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ `downgraded=true` · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 产物 JSON **75,621 / 77,247 / 75,918 B**（2,582 / 2,617 / 2,590 行 · sha16 `3ECE126298782FE9` / `2A8EB7E78F37A32A` / `9CF03329926890BA`）· MD **25,116 / 26,758 / 25,183 B**（114 / 119 / 114 行 · sha16 `6E7B4F91DED0036D` / `AD8A9596B5F77B33` / `18CEF12111DA9102`）· U+FFFD **0**。
- **锚定矩形逐格复核**：A = **y1350–1369 × x259–526**（1330 + 20）· B = **y1545–1564 × x259–526**（1330 + 215）· C = **y1546–1565 × x259–526**（1330 + 216）⇒ 与 E62 公式逐格一致（y 只随高度平移 · x 不随宽度漂移）；**B/C 的 y 值首次进入 1500+ 区间**，公式在更高区间同样成立。
- **新观测（须记录）—— 视口高首次超过覆盖档工作区 ⇒ `heightClamped=true`**：RUN B / RUN C 的视口高 **898 / 899** **超过覆盖档工作区高 823**（E114 最高 787）⇒ 工具判 `heightClamped=true`、说明文案作「窗口被工作区夹住：高」；但两格 `consistent=true`、`pngMatch=true`、实测 PNG **精确命中 2520×1572 / 2522×1573**、28 张截图全中、`ok=true / problems=[]` ⇒ 工具判「属外部环境几何，**不是页面内容回归**」。⇒ E114 记录的「视口高 > 真实工作区高（775）时覆盖路径依然成立」，在**跨过覆盖档工作区（823）**的更强情形下**继续成立**（截图取页面内容而非屏幕画面）。属**环境几何层面的新观测**，不是新口径缺陷。
- **新观测（须记录）—— RUN B 的 `diffStatusBarNoise=2`**：命中文件 `page-chat.png`、`page-help.png`（E114 三格全为 0）⇒ 被状态条掩膜吸收（`knownNoiseRegionMask.scanned=2 / adapted=2 / escaped=[] / fallback=[]`）⇒ 属**已登记噪声类别**，`ok=true / problems=[]`，**非内容回归**。RUN B 同时是本轮**唯一 `knownNoiseRegionEscapes=0`** 的一格 ⇒ **推断**：更高视口下状态条掩膜贴合更好（差异归入噪声区而非逃逸区）；成因**未做专项验证**。
- **余额更新（实跑复核）**：42 格名单（39 格 E114 收尾名单 + `2522x1377` + `2520x1572` + `2522x1573`）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e115/reachable-grid-e115-final.json` **EXIT 0**（JSON **59,238 B** / **3,682 行** / sha16 `AAC53C2FF98EBE9D` · `generatedAt 2026-12-30T10:02:32.945Z`）· 可达格总数 **256** · matched **42** · **remainingCount 214** · `unmatched []` · `invalid []` ⇒ 已测 **39 → 42**、未测 **217 → 214**；已测高度 **21（不变）** · 同高度双宽对 **18 → 21**（**21 个已测高度全部两宽都测过，单侧缺口 3 → 0**）。
- **验证（十三项门禁实跑）**：e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性自测 **99/0** · e35 **102/0** · out **EXIT 0**（输出「OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）」）· gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · relay-capture-encoding **237/0**；导出数 e36 恒 63 · 视口覆盖库恒 9 · 新增可达性库恒 5 · GUI 套件恒 122 · 宿主 MCP 工具数恒 27。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、无基线变更登记；十三项既有门禁逐项**恒等复核**（与 E114 后基线逐项相同）。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 本轮未改显示设置（屏幕读数与 E114 一致）；**家族其余 214 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 42 / 256 ≈ **16.4%**）；噪声掩膜 1 行逃逸仍在（A/C 各 2 条 · 只提示、不改 ok/problems · 非内容回归）；`expectedPngFromInner` 与 `expectedPng` 在覆盖路径下仍差 1 px（E111 §3.4 已裁决）；本轮未新发现口径缺陷（新增的是环境几何层面与噪声归类层面的观测）；全新高度 107 个本轮未打（取舍，非遗漏）。详见 docs/ecommerce-integration/ec-115-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `a154bba3b3531d9c3d932b25967e8106b054b7de`（2 文件：`docs/ecommerce-integration/ec-115-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `915397690f847fc35fe93103ad0d2c2733f34287`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e115-2026-12-30.md` 按家规**不入库**（gitignored）。

## 七十七、L1 全量回归（122 套 3969/0/5）+ 全新高度首批六格（2520/2522 × 1362 / 1468 / 1570）+ 余额 42 → 48（E116）

> 日期：2026-12-30 · 批次：E116 · 性质：**L1 全量轮 + 零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-116-report.md` · 登记：docs/relay/c46-gate-baseline.md §一百三十八

- **为什么有这一节**：E115 交接卡 §四 候选 1（建议）——「E116 = L1 全量轮 + 全新高度首批」：条件② 5/5 ⇒ 必跑 L1 全量（122 套）并登记 `docs/relay/l1-full-runs.json`（9 条 → 10 条）+ `regress-diff` 四栏差分；配对补齐已清零 ⇒ 只能打全新高度（107 个）。未发问卷（用户指令「如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E116 --stage-ordinal=337 --json=C:/Temp/ecclaw-verify/e116/l1-stage-count-e116.json` ⇒ **EXIT 0**（JSON **4,167 B** / **183 行** / sha16 `B46208BDD7CC0197` · `verdict = TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **5 / 5**（上次 L1 = E111 序 332 · 已闭合 E112–E115 共 4 + 在飞 E116 序 337）= 阈值 5 ⇒ **必跑 L1 全量**；台账体检 阶段标题 **334** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 332 ⇒ 不影响计数）· docs/relay.json 不存在。
- **L1 全量（122 套）**：`node tools/run-gui-suites.cjs --l1-stage=E116 --l1-stage-ordinal=337`（`ECCLAW_SANDBOX=1`）⇒ 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-30T10-13-37-310Z-674460`（18:13:37 → 18:49:10 · 约 35 分 33 秒）· **122 套 · PASS 3969 · FAIL 0 · SKIP 5** · 有红 0 套 · 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 · 自带/隔离/夹具（8897 · 8898）/REAL 实例全部回收。
- **登记（自动追加）**：`docs/relay/l1-full-runs.json` 由 9 条 / 2,706 B / sha256 `EB2BD809…` ⇒ **10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`**；新增条目 `{"stage":"E116","stage_ordinal":337,"date":"2026-12-30","suites":122,"pass":3969,"fail":0,"skip":5,"summary":"C:/Temp/ecclaw-verify/runs/2026-12-30T10-13-37-310Z-674460/gui-summary.txt"}`；倒数第 2 条仍为 E111（332 · 3959/7/5）⇒ 历史条目未被改写。
- **差分判读（E111 序 332 → E116 序 337）**：`regress-diff.cjs` **EXIT 0**（JSON **56,559 B** / 1,885 行 / sha16 `D4A2647AF64C88E1`）—— **新增红点 0 项**（必须单跑复核 0 项 · 待单跑复核清单 0 项）· **红点自愈 1 项**：`phase95-e2e.cjs` **551/7 → 561/0** · **套件数 122（上轮 122）· PASS 3959 → 3969 · FAIL 7 → 0 · SKIP 5（不变）** · 扣除新增红点后 PASS 3969 / FAIL 0 · 红点归属：零新增红点 ⇒ 无单跑复核项。
- **六格选题（全新高度首批）**：`reachable-grid-e116-initial.json` EXIT 0（59,238 B · sha16 `1290CDAA9C146756` · matched **42** / remaining **214**）⇒ 配对补齐候选 0 个、全新高度 **107** 个；按「最低未测 · 未测中位 · 最高未测 × 两宽」取 **1362 / 1468 / 1570**（v778 / v839 / v897）；覆盖视口 2520 ⇒ 1440 宽、2522 ⇒ 1441 宽；锚定矩形期望（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）⇒ H=1362 **y1335–1354** · H=1468 **y1441–1460** · H=1570 **y1543–1562**。
- **六格端到端实测（顺序执行 · 不与门禁并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1362` · RUN B `2522×1362` · RUN C `2520×1468` · RUN D `2522×1468` · RUN E `2520×1570` · RUN F `2522×1570` —— 六轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 206.6 / 194.5 / 193.1 / 190.9 / 194.2 / 191.9 s · JSON 189.4 / 177.6 / 175.5 / 173.3 / 177.2 / 174.6 s）· DPR 1.75（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 2520×1362 / 2522×1362 / 2520×**1469** / 2522×**1469** / 2520×1570 / 2522×1570（**仅 1468 差 1 px** · 839×1.75=1468.25）· `heightClamped` **false / false / true / true / true / true**（778 < 823；839、897 超 823）· `consistent=true` 探针 4 分组 2 · 外框 1454×782 · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 adapted 12 / scanned 12 / fallback 0 · `diffGeometrySame=14` · `diffContent` 10/10/14/14/10/10 · `diffStatusBarNoise` **2/2/0/0/2/2** · `knownNoiseRegionEscapes` **0/0/2/2/0/0**（C/D：page-desktop 2716 / 2715 px · page-packages 18436 / 18374 px · 各 outside 11 px · bbox y1461 × x268–299）· 参考目录 `compareDataVsRef.geometryMismatch=true`（downgraded · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 WARN 3 · JSON 体积 76,950 / 77,170 / 75,477 / 75,698 / 77,237 / 77,457 B（2,609 / 2,609 / 2,582 / 2,582 / 2,617 / 2,617 行 · sha16 `CE40C683A0A70623` / `B218B2A77DAB6D46` / `50BF0BC68EB46257` / `205A5677C61C672A` / `E1DBF7A546EF4BEE` / `306B2E4173CFE93F`）· MD 26,691 / 26,691 / 25,183 / 25,183 / 26,758 / 26,758 B（119 / 119 / 114 / 114 / 119 / 119 行 · sha16 `317419CB2D13CA0B` / `BAED653C37DB67C0` / `4BEF1674CD9D1E7A` / `3583BEA01A2EB6FA` / `3A9777E9CFEC1A39` / `8199DCB84E661EEB`）· U+FFFD **0**。
- **锚定矩形逐格复核**：A/B = **y1335–1354 × x259–526**（1330 + 5）· C/D = **y1441–1460 × x259–526**（1330 + 111）· E/F = **y1543–1562 × x259–526**（1330 + 213）⇒ 与 E62 公式逐格一致（y 只随高度平移 · x 不随宽度漂移）⇒ 公式在三个新高度继续成立。
- **新观测（须记录）—— 掩膜 1 行差在两类之间随高度切换**：1362（A/B）与 1570（E/F）表现 `diffStatusBarNoise=2` + `escapes=0`；1468（C/D）表现 `diffStatusBarNoise=0` + `knownNoiseRegionEscapes=2`（掩膜下沿 +1 行 · 各 11 px · bbox y1461）⇒ 两类均属**已登记噪声类别**（被掩膜 / 已知噪声区掩膜吸收，`ok=true` · `problems=[]`）⇒ **非内容回归**；成因为**推断**（可能与高度小数相位有关：839×1.75 带 .25、ceil 1469 ≠ round 1468），未做专项验证。
- **余额更新（实跑复核）**：48 格名单（42 格 + 本轮 6 格）⇒ `reachable-grid-e116-final.json` **EXIT 0**（58,914 B / **3,658 行** / sha16 `1112EE7D9EA39707` · generatedAt 2026-12-30T11:16:55.512Z）· 可达格总数 **256** · matched **48** · **remainingCount 208** · unmatched [] · invalid [] ⇒ 已测 **42 → 48**、未测 **214 → 208**；已测高度 **21 → 24** · 同高度双宽对 **21 → 24** · **单侧缺口 0 → 0**。
- **验证与门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁复核 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性 **99/0** · e35 **102/0** · out **EXIT 0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针自测 **首轮 EXIT 1 → task.md 第三百三十七阶段落盘后复跑 110/0**（首轮失败：登记表最后一条 E116 序 337 在 task.md 阶段台账里找不到 ⇒ 自洽校验拦截）· 登记工具 **56/0**（ALL GREEN）· 差分器 **198/0** · relay-capture-encoding **237/0**；导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **工具坑（已处置）**：六格首轮跑批在 RUN A 成功后 RUN B 挂死 —— e36 审计用**固定端口**（9424/9425 · 9414/9415），RUN A 的 Electron 未及时退出占住端口 ⇒ 处置：`task_stop` 旧链 → 新脚本每格前清理 `e36-audit-*userdata` 残留进程 + 预置目录侧移留证 + 每格 **420 s 硬超时**（超时重试一次）⇒ 六格全部 `attempt=1 exit=0` 重跑完成。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 208 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 48 / 256 ≈ **18.8%**）；全新高度仍有 104 个未测（107 − 3）· 掩膜 1 行差仍在（C/D 各 2 条 · 非内容回归）· `expectedPngFromInner` 与 `expectedPng` 仍差 1 px（仅 1468 · E111 §3.4 已裁决）。详见 docs/ecommerce-integration/ec-116-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `0d90aed7bd9591fd363c85e00d7581e4a85ce3f0`（2 文件：`docs/ecommerce-integration/ec-116-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `3c0c001e4b9d0afe146c46fd2d9d5a2de03d7517`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（跑批器自动追加第 10 条 E116 序 337））
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e116-2026-12-30.md` 按家规**不入库**（gitignored）。

## 七十八、全新高度第二批六格（2520/2522 × 1365 / 1470 / 1568）+ 余额 48 → 54 + 27 高度双宽全配（E117）

> 日期：2026-12-30 · 批次：E117 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-117-report.md` · 登记：docs/relay/c46-gate-baseline.md §一百三十九

- **为什么有这一节**：E116 交接卡 §四 候选 1（建议）——「E117 = 全新高度第二批」：`reachable-grid.cjs --measured=<48 格名单>` 列 208 格（104 高度 × 2 宽）；沿用 E116 规则（最低未测 · 未测中位 · 最高未测 × 两宽）；条件② 1/5 ⇒ 不跑 L1 全量。未发问卷（用户指令「如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E117 --stage-ordinal=338 --json=C:/Temp/ecclaw-verify/e117/l1-stage-count-e117.json` ⇒ **EXIT 0**（JSON **3,890 B** / **166 行** / sha16 `7B930FFEF33D1092` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **1 / 5**（上次 L1 = E116 序 337 · 已闭合 0 + 在飞 1（E117 序 338））⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`）；台账体检 阶段标题 **335** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 337 ⇒ 不影响计数）· docs/relay.json 不存在。
- **六格选题（全新高度第二批）**：`reachable-grid-e117-initial.json` EXIT 0（matched **48** / remaining **208** / total 256）⇒ 配对补齐候选 0 个 · 全新高度 **104** 个；选题规则（盘上 `candidates117.json` · `pick117.cjs`）= 最低未测 **1365**（v780）· 未测中位 **1470**（v840）· 最高未测 **1568**（v896）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）；锚定矩形期望（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）⇒ H=1365 **y1338–1357** · H=1470 **y1443–1462** · H=1568 **y1541–1560**。
- **六格端到端实测（顺序执行 · 不与门禁并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1365`（视口 1440×780）· RUN B `2522×1365`（1441×780）· RUN C `2520×1470`（1440×840）· RUN D `2522×1470`（1441×840）· RUN E `2520×1568`（1440×896）· RUN F `2522×1568`（1441×896）—— 六轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 190.5 / 190.1 / 189.1 / 188.7 / 189.0 / 190.4 s · JSON 172.8 / 172.4 / 165.2 / 171.4 / 171.5 / 175.7 s · 尝试次数全 1）· DPR 1.75（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格**全部相等**（`ceil(v×1.75)` 与期望同值 · 无 1 px 差）· `heightClamped` **false / false / true / true / true / true**（780 < 823；840、896 超 823）· `consistent=true` 探针 4 分组 2 · `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12` · `scanned=12` · `fallback=[]` · `diffGeometrySame=14` · `diffContent=10`（六格）· `diffStatusBarNoise=2`（六格）· `knownNoiseRegionEscapes` **0（六格）** · 参考目录 `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 WARN 3 · JSON 体积 76,702 / 76,923 / 76,782 / 77,003 / 76,999 / 77,220 B（2,609 / 2,609 / 2,609 / 2,609 / 2,617 / 2,617 行 · sha16 `8D609869756D5BAA` / `A10A254CD34BC575` / `53ECD6C5C189CFFD` / `E6D79ADC46B43A45` / `9A4207D800338EDE` / `8D35D985EFF58750`）· MD 26,691 / 26,691 / 26,758 / 26,758 / 26,758 / 26,758 B（119 行 · sha16 `6731D281BCDCD658` / `1CE83EA0B47B4914` / `D01D3BC39E174159` / `4B691A374A80ED0F` / `8B69B8C9B8DB26A8` / `B7063C55B1912057`）· U+FFFD **0**。
- **锚定矩形逐格复核**：A/B = **y1338–1357 × x259–526**（1330 + 8）· C/D = **y1443–1462 × x259–526**（1330 + 113）· E/F = **y1541–1560 × x259–526**（1330 + 211）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes=0`，`diffStatusBarNoise=2` 六格全中（被掩膜吸收）⇒ 与 E116 的 1468 两格（`escapes=2`）对比：「逃逸」仍只在 1468 一例观测到，本轮三个新高度（1365 / 1470 / 1568）全走「状态条噪声」通道；**推断**（未验证）：归类与高度小数相位有关（1468 的 839×1.75=1468.25 带 .25；本轮三个 v×1.75 均为整值）⇒ 不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：54 格名单（48 格 + 本轮 6 格）⇒ `reachable-grid-e117-final.json` **EXIT 0**（**58,590 B** / **3,634 行** / sha16 `3BB1263F81DF7C28` · generatedAt 2026-12-30T12:44:09.958Z）· 可达格总数 **256** · matched **54** · **remainingCount 202** · unmatched [] · invalid [] ⇒ 已测 **48 → 54**、未测 **208 → 202**；已测高度 **24 → 27**（1355·1356·1358·1360·1362·1363·**1365**·1370·1377·1400·1418·1435·1437·1460·1468·**1470**·1484·1500·1514·1540·1558·**1568**·1570·1572·1573·1575·1577）· 同高度双宽对 **24 → 27** · **单侧缺口 0 → 0**。
- **验证与门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、无基线变更登记；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性 **99/0** · e35 **102/0** · out **EXIT 0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针自测 **110/0（ALL GREEN）** · 登记工具 **56/0（ALL GREEN）** · 差分器 **198/0** · relay-capture-encoding **237/0**；导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 202 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 54 / 256 ≈ **21.1%**）；全新高度仍有 101 个未测（104 − 3）；本轮未跑 L1 全量；掩膜逃逸本轮 0 条（E116 的 1468 两格逃逸仍在 · 非内容回归）；`expectedPngFromInner` 六格全部相等（E116 的 1468 两格仍差 1 px · E111 §3.4 已裁决）。详见 docs/ecommerce-integration/ec-117-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `4a5d5304acfa62eb8a27f5b403557fa3bcdbc725`（2 文件：`docs/ecommerce-integration/ec-117-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `66d6cf1373bc885ff7b880387449af4711821368`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 10 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e117-2026-12-30.md` 按家规**不入库**（gitignored）。

## 七十九、全新高度第三批六格（2520/2522 × 1367 / 1467 / 1566）+ 余额 54 → 60 + 30 高度双宽全配（E118）

> 日期：2026-12-30 · 批次：E118 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-118-report.md` · 登记：docs/relay/c46-gate-baseline.md §一百四十

- **为什么有这一节**：E117 交接卡 §四 候选 1（建议）——「E118 = 全新高度第三批」：`reachable-grid.cjs --measured=<54 格名单>` 列 202 格（101 高度 × 2 宽）；沿用规则（最低未测 · 未测中位 · 最高未测 × 两宽）；条件② 2/5 ⇒ 不跑 L1 全量。未发问卷（用户指令「方向选择不必发问卷，按交接卡建议的推荐方案自行推进」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E118 --stage-ordinal=339 --json=C:/Temp/ecclaw-verify/e118/l1-stage-count-e118.json` ⇒ **EXIT 0**（JSON **4,007 B** / **173 行** / sha16 `65A71E2C8438B828` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **2 / 5**（上次 L1 = E116 序 337 · 已闭合 1 + 在飞 1（E118 序 339））⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`）；台账体检 阶段标题 **336** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 337 ⇒ 不影响计数）· docs/relay.json 不存在。
- **六格选题（全新高度第三批）**：`reachable-grid-e118-initial.json` EXIT 0（matched **54** / remaining **202** / total 256 · 58,590 B · sha16 `6D53CE75BE478601`）⇒ 配对补齐候选 0 个 · 全新高度 **101** 个；选题规则（盘上 `candidates118.json` · `pick118.cjs`）= 最低未测 **1367**（v781）· 未测中位 **1467**（v838）· 最高未测 **1566**（v895）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）；锚定矩形期望（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）⇒ H=1367 **y1340–1359** · H=1467 **y1440–1459** · H=1566 **y1539–1558**。
- **六格端到端实测（顺序执行 · 不与门禁并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1367`（视口 1440×781）· RUN B `2522×1367`（1441×781）· RUN C `2520×1467`（1440×838）· RUN D `2522×1467`（1441×838）· RUN E `2520×1566`（1440×895）· RUN F `2522×1566`（1441×895）—— 六轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 206.6 / 194.1 / 193.6 / 211.4 / 192.0 / 192.0 s · JSON 189.0 / 176.5 / 176.2 / 194.4 / 174.7 / 174.7 s · 尝试次数全 1）· DPR 1.75（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` A–D 四格与期望相等、**E/F 两格为 2520/2522×1567**（期望 1566 · 差 1 px）· `heightClamped` **false / false / true / true / true / true**（781 < 823；838、895 超 823）· `consistent=true` 探针 4 分组 2 · `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12` · `scanned=12` · `fallback=[]` · `diffGeometrySame=14`（六格）· `diffContent` **10（A–D）/ 14（E/F）** · `diffStatusBarNoise` **2（A–D）/ 0（E/F）** · `knownNoiseRegionEscapes` **0（A–D）/ 2（E/F）** · 参考目录 `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 WARN 3 · JSON 体积 76,939 / 77,158 / 77,026 / 77,248 / 75,696 / 75,918 B（2,609 / 2,609 / 2,609 / 2,609 / 2,590 / 2,590 行 · sha16 `4968D42AF7E9571D` / `6F1A0E5A678E8C50` / `80E3F515F443994F` / `6537BD543B71C23C` / `EBE6D0F0245C0EF9` / `DAC44EE6601F7735`）· MD 26,691 / 26,691 / 26,758 / 26,758 / 25,183 / 25,183 B（119 / 119 / 119 / 119 / 114 / 114 行 · sha16 `C7C2951A8CD09172` / `7BFB99034F662675` / `772BAC98142935D7` / `D95DC9F8CE05019F` / `0B3D91A468E29B45` / `9121DDC10E2AA579`）· U+FFFD **0**。
- **锚定矩形逐格复核**：A/B = **y1340–1359 × x259–526**（1330 + 10）· C/D = **y1440–1459 × x259–526**（1330 + 110）· E/F = **y1539–1558 × x259–526**（1330 + 209）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **观测（非缺陷）**：E/F 两格 `knownNoiseRegionEscapes=2`（page-desktop / page-packages 各 1 条 · bbox y1559 × x268–299 · outside 11 px），与 E116 的 1468 两格（escapes=2 · y1461）同型；A–D 四格（1367 / 1467）`escaped=0` + `diffStatusBarNoise=2`。归类观察：两例逃逸高度（1468、1566）都满足 `expectedPngFromInner ≠ expectedPng`（差 1 px：1469 对 1468、1567 对 1566），其余已测高度（fromInner 与期望相等）`escapes=0` ⇒ **推断**（未验证）：逃逸与该 1 px 差同现 ⇒ 不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：60 格名单（54 格 + 本轮 6 格）⇒ `reachable-grid-e118-final.json` **EXIT 0**（**58,266 B** / **3,610 行** / sha16 `55C9305642055877` · generatedAt 2026-12-30T13:14:12.587Z）· 可达格总数 **256** · matched **60** · **remainingCount 196** · unmatched [] · invalid [] ⇒ 已测 **54 → 60**、未测 **202 → 196**；已测高度 **27 → 30**（1355·1356·1358·1360·1362·1363·1365·**1367**·1370·1377·1400·1418·1435·1437·1460·**1467**·1468·1470·1484·1500·1514·1540·1558·**1566**·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **27 → 30** · **单侧缺口 0 → 0**。
- **验证与门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、无基线变更登记；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性 **99/0** · e35 **102/0** · out **EXIT 0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针自测 **110/0（ALL GREEN）** · 登记工具 **56/0（ALL GREEN）** · 差分器 **198/0** · relay-capture-encoding **237/0**；导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 196 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 60 / 256 ≈ **23.4%**）；全新高度仍有 98 个未测（101 − 3）；本轮未跑 L1 全量；掩膜逃逸 E/F 两格各 2 条（非内容回归）；`expectedPngFromInner` E/F 两格差 1 px（E111 §3.4 已裁决不改）。详见 docs/ecommerce-integration/ec-118-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `744e0dce6f5bddb7bf7aafc73871c9cdc1f4d13d`（2 文件：`docs/ecommerce-integration/ec-118-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `7f4474e4073d48d62c0a04f66184aa3fee733f59`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 10 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e118-2026-12-30.md` 按家规**不入库**（gitignored）。

## 八十、全新高度第四批六格（2520/2522 × 1369 / 1472 / 1565）+ 余额 60 → 66 + 33 高度双宽全配（E119）

> 日期：2026-12-30 · 批次：E119 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-119-report.md` · 登记：docs/relay/c46-gate-baseline.md §一百四十一

- **为什么有这一节**：E118 交接卡 §四 候选 1（建议）——「E119 = 全新高度第四批」：`reachable-grid.cjs --measured=<60 格名单>` 列 196 格（98 高度 × 2 宽）；沿用规则（最低未测 · 未测中位 · 最高未测 × 两宽）；条件② 3/5 ⇒ 不跑 L1 全量。未发问卷（用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E119 --stage-ordinal=340 --json=C:/Temp/ecclaw-verify/e119/l1-stage-count-e119.json` ⇒ **EXIT 0**（JSON **4,120 B** / **179 行** / sha16 `C08AFD9E72A842F8` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **3 / 5**（上次 L1 = E116 序 337 · 已闭合 2 + 在飞 1（E119 序 340））⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`）；台账体检 阶段标题 **337** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 337 ⇒ 不影响计数）· docs/relay.json 不存在。
- **六格选题（全新高度第四批）**：`reachable-grid-e119-initial.json` EXIT 0（matched **60** / remaining **196** / total 256 · 58,266 B · sha16 `254FB5ABC8D88415`）⇒ 配对补齐候选 0 个 · 全新高度 **98** 个；选题规则（盘上 `candidates119.json` · `pick119.cjs`）= 最低未测 **1369**（v782）· 未测中位 **1472**（v841）· 最高未测 **1565**（v894）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）；锚定矩形期望（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）⇒ H=1369 **y1342–1361** · H=1472 **y1445–1464** · H=1565 **y1538–1557**。
- **六格端到端实测（顺序执行 · 不与门禁并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1369`（视口 1440×782）· RUN B `2522×1369`（1441×782）· RUN C `2520×1472`（1440×841）· RUN D `2522×1472`（1441×841）· RUN E `2520×1565`（1440×894）· RUN F `2522×1565`（1441×894）—— 六轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 190.9 / 188.9 / 195.6 / 194.6 / 195.1 / 196.1 s · JSON 173.2 / 171.4 / 178.4 / 177.5 / 178.5 / 178.8 s · 尝试次数全 1）· DPR 1.75（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格**全部相等**（无 1 px 差）· `heightClamped` **false / false / true / true / true / true**（782 < 823；841、894 超 823）· `consistent=true` 探针 4 分组 2 · `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12` · `scanned=12` · `fallback=[]` · `diffGeometrySame=14`（六格）· `diffContent` **10（六格）** · `diffStatusBarNoise` **2（六格）** · `knownNoiseRegionEscapes` **0（六格）** · 参考目录 `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 WARN 3 · JSON 体积 76,949 / 77,171 / 77,022 / 77,243 / 77,247 / 77,466 B（2,609 / 2,609 / 2,609 / 2,609 / 2,617 / 2,617 行 · sha16 `A226CACC0C88ADF4` / `2675B15970B0FFC1` / `01616F3D588D5D12` / `FC48F2209E275CFE` / `770A8ECB1E78E132` / `7047BA23FC3D4E59`）· MD 26,691 / 26,691 / 26,758 / 26,758 / 26,758 / 26,758 B（119 行 · sha16 `BB0860AC01ADE08E` / `4D37F8366199F0BC` / `562F288B40F42832` / `AC61DA840DF1B1F7` / `46EA092763398D95` / `125AF0BD2BD8FFA2`）· U+FFFD **0**。
- **锚定矩形逐格复核**：A/B = **y1342–1361 × x259–526**（1330 + 12）· C/D = **y1445–1464 × x259–526**（1330 + 115）· E/F = **y1538–1557 × x259–526**（1330 + 208）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes=0` + `diffStatusBarNoise=2` 全中（被掩膜吸收），`expectedPngFromInner` 与期望相等 ⇒ 与 E118 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察一致（累计：fromInner 等于期望的已测高度 10 个全部 `escapes=0`；fromInner 差 1 px 的 1468、1566 两高度均 `escapes=2`）⇒ 仍为**推断**（未验证）；不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：66 格名单（60 格 + 本轮 6 格）⇒ `reachable-grid-e119-final.json` **EXIT 0**（**57,942 B** / **3,586 行** / sha16 `016E57CC0CAE046B` · generatedAt 2026-12-30T13:40:31.337Z）· 可达格总数 **256** · matched **66** · **remainingCount 190** · unmatched [] · invalid [] ⇒ 已测 **60 → 66**、未测 **196 → 190**；已测高度 **30 → 33**（1355·1356·1358·1360·1362·1363·1365·1367·**1369**·1370·1377·1400·1418·1435·1437·1460·1467·1468·1470·**1472**·1484·1500·1514·1540·1558·**1565**·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **30 → 33** · **单侧缺口 0 → 0**。
- **验证与门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、无基线变更登记；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性 **99/0** · e35 **102/0** · out **EXIT 0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针自测 **110/0（ALL GREEN）** · 登记工具 **56/0（ALL GREEN）** · 差分器 **198/0** · relay-capture-encoding **237/0**；导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 190 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 66 / 256 ≈ **25.8%**）；全新高度仍有 95 个未测（98 − 3）；本轮未跑 L1 全量；掩膜逃逸本轮 0 条；`expectedPngFromInner` 六格全部相等（E116 的 1468 与 E118 的 1566 仍差 1 px · E111 §3.4 已裁决不改）。详见 docs/ecommerce-integration/ec-119-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `29be65b81c1cb1e13990bb130a31456f12193bf2`（2 文件：`docs/ecommerce-integration/ec-119-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `437bd51ab11b1bc5faa1079a5fd8eecb8204cbf0`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 10 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e119-2026-12-30.md` 按家规**不入库**（gitignored）。

## 八十一、全新高度第五批六格（2520/2522 × 1372 / 1465 / 1563）+ 余额 66 → 72 + 36 高度双宽全配（E120）

> 日期：2026-12-30 · 批次：E120 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-120-report.md` · 登记：docs/relay/c46-gate-baseline.md §一百四十二

- **为什么有这一节**：E119 交接卡 §四 候选 1（建议）——「E120 = 全新高度第五批」：`reachable-grid.cjs --measured=<66 格名单>` 列 190 格（95 高度 × 2 宽）；沿用规则（最低未测 · 未测中位 · 最高未测 × 两宽）；条件② 4/5 ⇒ 不跑 L1 全量（E121 必跑）。未发问卷（用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E120 --stage-ordinal=341 --json=C:/Temp/ecclaw-verify/e120/l1-stage-count-e120.json` ⇒ **EXIT 0**（JSON **4,233 B** / **185 行** / sha16 `C4B17B04C2BC37F0` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **4 / 5**（上次 L1 = E116 序 337 · 已闭合 3 + 在飞 1（E120 序 341））⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`）；台账体检 阶段标题 **338** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 337 ⇒ 不影响计数）· docs/relay.json 不存在。
- **六格选题（全新高度第五批）**：`reachable-grid-e120-initial.json` EXIT 0（matched **66** / remaining **190** / total 256 · 57,940 B · sha16 `248F9AEDEF1C686B`）⇒ 配对补齐候选 0 个 · 全新高度 **95** 个；选题规则（盘上 `candidates120.json` · `pick120.cjs`）= 最低未测 **1372**（v784）· 未测中位 **1465**（v837）· 最高未测 **1563**（v893）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）；锚定矩形期望（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）⇒ H=1372 **y1345–1364** · H=1465 **y1438–1457** · H=1563 **y1536–1555**。
- **六格端到端实测（顺序执行 · 不与门禁并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1372`（视口 1440×784）· RUN B `2522×1372`（1441×784）· RUN C `2520×1465`（1440×837）· RUN D `2522×1465`（1441×837）· RUN E `2520×1563`（1440×893）· RUN F `2522×1563`（1441×893）—— 六轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 198.0 / 200.1 / 203.1 / 193.5 / 192.9 / 193.9 s · JSON 181.0 / 182.6 / 185.8 / 176.8 / 175.6 / 177.1 s · 尝试次数全 1）· DPR 1.75（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格**全部相等**（无 1 px 差） · `heightClamped` **false / false / true / true / true / true**（784 < 823；837、893 超 823）· `consistent=true` 探针 4 分组 2 · `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **2 张全中** · 掩膜 `adapted=12` · `scanned=12` · `fallback=0` · `diffGeometrySame=14`（六格）· `diffContent` **10 / 10 / 10 / 10 / 10 / 10（六格）** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2（六格）** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0（六格）** · 参考目录 `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 WARN 3 · JSON 体积 76,702 / 76,923 / 77,018 / 77,237 / 77,237 / 77,457 B（2609 / 2609 / 2609 / 2609 / 2617 / 2617 行 · sha16 `68AC262B6FAAD2B2` / `3D7D941AC1301052` / `07AF4B9A02A9ADAC` / `AEED2D442ADBC320` / `D29078429FF58B7B` / `B9D210C88C7D86BA`）· MD 26,691 / 26,691 / 26,758 / 26,758 / 26,758 / 26,758 B（119 行 · sha16 `D57F97052992FB55` / `1AFEF71F9C1CEB99` / `3C44166F4AC1A4F1` / `BECA4AB45AB0C9F3` / `9326CDD238026DFA` / `1090C6611EA9493D`）· U+FFFD **0**。
- **锚定矩形逐格复核**：A/B = **y1345–1364 × x259–526**（1330 + 15）· C/D = **y1438–1457 × x259–526**（1330 + 108）· E/F = **y1536–1555 × x259–526**（1330 + 206）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes=0 / 0 / 0 / 0 / 0 / 0` + `diffStatusBarNoise=2 / 2 / 2 / 2 / 2 / 2` 全中（被掩膜吸收），`expectedPngFromInner` 与期望相等 ⇒ 与 E118 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察一致（累计：fromInner 等于期望的已测高度 10 个全部 `escapes=0`；fromInner 差 1 px 的 1468、1566 两高度均 `escapes=2`）⇒ 仍为**推断**（未验证）；不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：72 格名单（66 格 + 本轮 6 格）⇒ `reachable-grid-e120-final.json` **EXIT 0**（**57,618 B** / **3562 行** / sha16 `CC87CD3BD3D2F0E4` · generatedAt 2026-12-30T14:42:09.674Z）· 可达格总数 **256** · matched **72** · **remainingCount 184** · unmatched [] · invalid [] ⇒ 已测 **66 → 72**、未测 **190 → 184**；已测高度 **33 → 36**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·**1372**·1377·1400·1418·1435·1437·1460·**1465**·1467·1468·1470·1472·1484·1500·1514·1540·1558·**1563**·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **33 → 36** · **单侧缺口 0 → 0**。
- **验证与门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、无基线变更登记；十三项门禁 —— e36 1011/0 · 视口覆盖库 76/0 · 可达格清单 ALL GREEN · 新增可达性 ALL GREEN · e35 102/0 · out EXIT 0 · gui ALL GREEN · ecommerce 1574/0 WARN 3 · ps-decode ALL GREEN · L1 探针自测 ALL GREEN（ALL GREEN）· 登记工具 ALL GREEN（ALL GREEN）· 差分器 ALL GREEN · relay-capture-encoding ALL GREEN；导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 184 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 72 / 256 ≈ **28.1%**）；全新高度仍有 92 个未测（95 − 3）；本轮未跑 L1 全量（E121 序 342 必跑）；掩膜逃逸本轮 0 / 0 / 0 / 0 / 0 / 0 条；`expectedPngFromInner` 六格全部相等（E116 的 1468 与 E118 的 1566 仍差 1 px · E111 §3.4 已裁决不改）。详见 docs/ecommerce-integration/ec-120-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `b5dee44d7a914051e71d4b5daab8d53057fc6423`（2 文件：`docs/ecommerce-integration/ec-120-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c360fc811b3b3036c66cfeb0e880af92204eeb44`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 10 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e120-2026-12-30.md` 按家规**不入库**（gitignored）。

## 八十二、全新高度第六批六格（2520/2522 × 1374 / 1474 / 1561）+ 余额 72 → 78 + 39 高度双宽全配（E121）

> 日期：2026-12-31 · 批次：E121 · 性质：**L1 全量轮 + 零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 报告：`ec-121-report.md` · 登记：docs/relay/c46-gate-baseline.md §一百四十三

- **为什么有这一节**：E120 交接卡 §四 候选 1（建议）——「E121 = L1 全量轮 + 全新高度第六批」：条件② 5/5 ⇒ 必跑 L1 全量（122 套）+ 跑批器自动登记 `docs/relay/l1-full-runs.json`（10 → 11 条）+ `regress-diff.cjs` 四栏差分；L1 后按规则打六格。未发问卷（用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E121 --stage-ordinal=342 --json=C:/Temp/ecclaw-verify/e121/l1-stage-count-e121.json` ⇒ **EXIT 0**（**4,341 B** / **191 行** / sha16 `D11FE4978CD94D1D` · `verdict = TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **5 / 5**（上次 L1 = E116 序 337 · 已闭合 4（E117 序 338 + E118 序 339 + E119 序 340 + E120 序 341）+ 在飞 1（E121 序 342））⇒ **已触发，本轮跑 L1 全量并登记**；台账体检 阶段标题 **339** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 337 ⇒ confined）· docs/relay.json 不存在。
- **L1 全量回归（本轮触发 · 122 套）**：`node tools/run-gui-suites.cjs --l1-stage=E121 --l1-stage-ordinal=342`（ECCLAW_SANDBOX=1）⇒ 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-30T16-03-41-455Z-588716`（本地 **00:03:41 → 00:38:52**（2026-12-31）· 约 **35 分 11 秒**）· **122 套 · PASS 3969 · FAIL 0 · SKIP 5** · 有红 **0** 套 · 零断言/缺段/豁免/SKIP_HEAVY 全 **0** · 自带实例（含 REAL @9238 数次重启）+ 隔离实例 @9231 + 夹具实例（8897 pid 583172 / 8898 pid 585768）全部回收、端口释放 · 跑批器自动追加登记（不再手工调 `l1-record-run.cjs`）：`docs/relay/l1-full-runs.json` 由 **10 条 / 2,967 B** ⇒ **11 条 / 3,228 B / 117 行 / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`**；新增条目 `{"stage":"E121","stage_ordinal":342,"date":"2026-12-30","suites":122,"pass":3969,"fail":0,"skip":5,"summary":"C:/Temp/ecclaw-verify/runs/2026-12-30T16-03-41-455Z-588716/gui-summary.txt"}`；历史 10 条未改（倒数第 2 条仍 E116 序 337 122 套 3969/0/5）。
- **差分判读（E84 四栏 · 对比上一轮 L1 = E116 序 337 · 122 套 3969/0/5）**：`node tools/regress-diff.cjs <E116>/gui-summary.txt <E121>/gui-summary.txt --logs=<E121 目录> --prev-logs=<E116 目录> --json=C:/Temp/ecclaw-verify/e121/l1-diff-e121.json` ⇒ **EXIT 0**（JSON **56,498 B** / **1883 行** / sha16 `DA6F60DC771116D7`）· **新增**：新增红点 **0 项**（必须单跑复核 0 · 待单跑清单 0 · 全量范围 `picked=[] only="" selected=122 ran=122`）· **消失**：红点自愈 **0 项**（新增套件 0 · 消失套件 0 · 丢日志 0）· **计数变化**：套件数 **122**（上轮 122）· PASS **3969 → 3969** · FAIL **0 → 0** · SKIP **5**（不变）· 逐套件对比 122 套 **changed=0**（PASS/FAIL/SKIP 与 E116 全同） · **红点归属**：本轮**零新增红点且零自愈** ⇒ 无必须单跑复核项、无归属判定项；套件集合与上一轮 L1（E116 序 337）完全一致（新增套件 0 · 消失套件 0 · 丢日志 0 · 日志缺段/失配 0）⇒ 与 E116 基线一致、无待归属红点。
- **六格选题（全新高度第六批）**：`reachable-grid-e121-initial.json` EXIT 0（matched **72** / remaining **184** / total 256 · 57,618 B · sha16 `8E0AFBF0A25C4A2F`）⇒ 配对补齐候选 **0** 个 · 全新高度 **92** 个；选题规则（盘上 `candidates121.json` · `pick121.cjs`）= 最低未测 **1374**（v785）· 未测中位 **1474**（v842）· 最高未测 **1561**（v892）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）；锚定矩形期望（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）⇒ H=1374 **y1347–1366 × x259–526** · H=1474 **y1447–1466 × x259–526** · H=1561 **y1534–1553 × x259–526**。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1374`（视口 1440×785） · RUN B `2522×1374`（视口 1441×785） · RUN C `2520×1474`（视口 1440×842） · RUN D `2522×1474`（视口 1441×842） · RUN E `2520×1561`（视口 1440×892） · RUN F `2522×1561`（视口 1441×892）—— 六轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 192.4 / 199.2 / 192.9 / 187.5 / 187.4 / 187.7 s · JSON 175.4 / 182.6 / 175.4 / 169.9 / 169.8 / 170.1 s · 尝试次数全 1）· DPR 1.75（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格**全部相等**（无 1 px 差） · `heightClamped` **false / false / false / false / false / false**（A/B 视口高 785；C/D 842、E/F 892）· `consistent=true` 探针 4 分组 2 · `outer 1455×909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12` · `scanned=12` · `fallback=0` · `diffGeometrySame=14`（六格）· `diffContent` **10 / 10 / 10 / 10 / 10 / 10（六格）** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2（六格）** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0（六格）** · 参考目录 `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 · JSON 体积 77,118 / 77,339 / 77,133 / 77,356 / 77,100 / 77,321 B（2609 / 2609 / 2609 / 2609 / 2617 / 2617 行 · sha16 `83E372B964FF7AC4` / `8A4073F391EDCCD1` / `89F68F1A652DAD9A` / `0AFE1BD2E1A643FF` / `D5D63CAAC93C0782` / `3276AAF4F01B09A1`）· MD 26,709 / 26,709 / 26,710 / 26,710 / 26,710 / 26,710 B（119 行 · sha16 `E04BF3BB34675832` / `D4CFE4065CCAA9CE` / `4B0D46690CE17F45` / `6C07A5CE1048205A` / `3A45965417AAF9A0` / `A7202D0040E00433`）· U+FFFD **0**。
- **锚定矩形逐格复核**：A/B = **y1347–1366 × x259–526**（1330 + 17）· C/D = **y1447–1466 × x259–526**（1330 + 117）· E/F = **y1534–1553 × x259–526**（1330 + 204）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes=0 / 0 / 0 / 0 / 0 / 0` + `diffStatusBarNoise=2 / 2 / 2 / 2 / 2 / 2`、`diffContent=10 / 10 / 10 / 10 / 10 / 10`，`expectedPngFromInner` 与期望相等 ⇒ 与 E118 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察一致（累计：fromInner 等于期望的已测高度均 `escapes=0`；fromInner 差 1 px 的 1468、1566 两高度均 `escapes=2`）⇒ 仍为**推断**（未验证）；不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：78 格名单（72 格 + 本轮 6 格）⇒ `reachable-grid-e121-final.json` **EXIT 0**（**57,294 B** / **3538 行** / sha16 `B02093F7C08287F0` · generatedAt 2026-12-30T17:00:22.402Z）· 可达格总数 **256** · matched **78** · **remainingCount 178** · unmatched [] · invalid [] ⇒ 已测 **72 → 78**、未测 **184 → 178**；已测高度 **36 → 39**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·**1374**·1377·1400·1418·1435·1437·1460·1465·1467·1468·1470·1472·**1474**·1484·1500·1514·1540·1558·**1561**·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **36 → 39** · **单侧缺口 0 → 0**。
- **验证与门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、无基线变更登记；十三项门禁 —— e36 1011/0 · 视口覆盖库 76/0 · 可达格清单 ALL GREEN · 新增可达性 ALL GREEN · e35 102/0 · out EXIT 0 · gui ALL GREEN · ecommerce 1574/0 WARN 3 · ps-decode ALL GREEN · L1 探针自测 首轮 EXIT 1 → 台账落盘后复跑 110/0 ALL GREEN · 登记工具 ALL GREEN（ALL GREEN）· 差分器 ALL GREEN · relay-capture-encoding ALL GREEN；导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 178 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 78 / 256 ≈ **30.5%**）；全新高度仍有 89 个未测（92 − 3）；掩膜逃逸本轮 0 / 0 / 0 / 0 / 0 / 0 条；`expectedPngFromInner` 六格全部相等（E116 的 1468 与 E118 的 1566 仍差 1 px · E111 §3.4 已裁决不改）；L1 探针自测首轮 EXIT 1 属时序自洽（台账落盘后复跑通过）。详见 docs/ecommerce-integration/ec-121-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `3d2885b720bc1dd36de28d9c67f59551708d3b30`（2 文件：`docs/ecommerce-integration/ec-121-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `9e3a3b32581c0a20f2fa25ab86be0ed714d2e29a`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`；本轮已跑 L1 全量并由跑批器自动追加登记 E121 序 342）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e121-2026-12-31.md` 按家规**不入库**（gitignored）。

## 八十三、全新高度第七批六格（2520/2522 × 1376 / 1463 / 1559）+ 余额 78 → 84 + 42 高度双宽全配（E122）

> 日期：2026-12-31 · 批次：E122 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e121-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十四

- **为什么有这一节**：E121 交接卡 §四 候选 1（建议 · 主候选）——「E122 = 全新高度第七批六格，不跑 L1 全量（探针预期 `NOT_TRIGGERED`：上次 L1 = E121 序 342 ⇒ 条件② = 1 / 5）」。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E122 --stage-ordinal=343 --json=C:/Temp/ecclaw-verify/e122/l1-stage-count-e122.json` ⇒ **EXIT 0**（**4,064 B** / 174 行 / sha16 `E5F0D73E2B73771D` · `verdict = NOT_TRIGGERED`）⇒ **不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 11 条 / 3,228 B / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`）。
- **六格选题（全新高度第七批）**：盘上 `C:/Temp/ecclaw-verify/e121/reachable-grid-e121-final.json` 反推 ⇒ 已测 78 / 未测 178 / 全新高度 89 个 / 单侧缺口 0；选题规则（`candidates122.json` · `pick122.cjs`）= 最低未测 **1376**（v786）· 未测中位 **1463**（v836）· 最高未测 **1559**（v891）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1376（视口 1440x786） · RUN B 2522x1376（1441x786） · RUN C 2520x1463（1440x836） · RUN D 2522x1463（1441x836） · RUN E 2520x1559（1440x891） · RUN F 2522x1559（1441x891）—— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 199.6 / 191.2 / 196.5 / 198.3 / 189.8 / 201.5 s · JSON 182.1 / 173.6 / 181.5 / 180.7 / 175.7 / 183.9 s · 六格 `attempt=1`）· DPR **1.75**（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（2520x1559 / 2522x1559） · `widthClamped=false` · `heightClamped` false / false / false / false / false / false · `consistent=true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 10 / 10 / 14 / 14** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 0 / 0** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 2 / 2** · `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 · JSON **77,127 / 77,349 / 76,883 / 77,103 / 75,800 / 76,021 B**（sha16 B94C8A98AC1E71DA / C21AC83651E95494 / E34DC1FAA3ADBDA4 / FB4085277261C060 / 84639D07A646C130 / 1AD7548203B4F2D3）· MD **26,709 / 26,709 / 26,710 / 26,710 / 25,135 / 25,135 B**（sha16 E70007EAC44BBD7C / C3A3A179FE353553 / 38A6299194CD109B / 86CAF066918146F7 / 310DAD560E2C42DF / AA224D51A190F54C）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1376 ⇒ **y1349–1368 × x259–526**（1330 + 19）· H=1463 ⇒ **y1436–1455 × x259–526**（1330 + 106）· H=1559 ⇒ **y1532–1551 × x259–526**（1330 + 202）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：84 格名单（78 格 + 本轮 6 格）⇒ `reachable-grid-e122-final.json` **EXIT 0**（**56,970 B** / **3514 行** / sha16 `736F531980DAD8F6` · generatedAt 2026-12-31T00:38:10.188Z）· 可达格总数 **256** · matched **84** · **remainingCount 172** · `unmatched []` · `invalid []` ⇒ 已测 **78 → 84**、未测 **178 → 172**；已测高度 **39 → 42**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1400·1418·1435·1437·1460·1463·1465·1467·1468·1470·1472·1474·1484·1500·1514·1540·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **39 → 42** · **单侧缺口 0 → 0**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **EXIT 0** · 新增可达性 **EXIT 0** · e35 **102/0** · out **OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。** · gui **EXIT 0** · ecommerce **1574/0** · ps-decode **EXIT 0** · L1 探针自测 **EXIT 0** · 登记工具 **EXIT 0** · 差分器 **EXIT 0** · relay-capture-encoding **EXIT 0**。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 172 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（84 / 256 ≈ 32.8%）；全新高度仍有 86 个未测；掩膜逃逸本轮 0 / 0 / 0 / 0 / 2 / 2 条；`expectedPngFromInner` 存在 1 px 差。详见 docs/ecommerce-integration/ec-122-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `a79fc8deddadf5cada1c6051f2a8a8e24138a89c`（2 文件：`docs/ecommerce-integration/ec-122-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `283e7c01cfff82d1b5ab99c604bc0500786c77a1`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e122-2026-12-31.md` 按家规**不入库**（gitignored）。

## 八十四、全新高度第八批六格（2520/2522 × 1379 / 1475 / 1556）+ 余额 84 → 90 + 45 高度双宽全配（E123）

> 日期：2026-12-31 · 批次：E123 · 性质：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e122-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十五

- **为什么有这一节**：E122 交接卡 §五 候选 1（建议 · 主候选）——「E123 = 全新高度第八批六格，不跑 L1 全量（探针预期 `NOT_TRIGGERED`：上次 L1 = E121 序 342 ⇒ 条件② = 2 / 5）」。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E123 --stage-ordinal=344 --json=C:/Temp/ecclaw-verify/e123/l1-stage-count-e123.json` ⇒ **EXIT 0**（**4,181 B** / 181 行 / sha16 `8DD9C77869D25D3B` · `verdict = NOT_TRIGGERED`）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **2 / 5**（`closed_count=1`〔E122〕+ `in_flight_count=1`〔E123〕· threshold 5）⇒ **不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 11 条 / 3,228 B / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`）。
- **六格选题（全新高度第八批）**：盘上 `C:/Temp/ecclaw-verify/e122/reachable-grid-e122-final.json` 反推 ⇒ 已测 84 / 未测 172 / 可达高度 128 / 已测高度 42 / 未测高度 86（midIndex 43）/ 单侧缺口 0；选题规则（`candidates123.json` · `pick123.cjs`）= 最低未测 **1379**（v788）· 未测中位 **1475**（v843）· 最高未测 **1556**（v889）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 同高度双宽对完整、不新增单侧缺口；与 E122 交接卡 §五 预测**完全一致**。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1379（视口 1440x788） · RUN B 2522x1379（1441x788） · RUN C 2520x1475（1440x843） · RUN D 2522x1475（1441x843） · RUN E 2520x1556（1440x889） · RUN F 2522x1556（1441x889）—— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 191.8 / 193.6 / 190.4 / 189.9 / 192.0 / 192.8 s · JSON 174.242 / 176.352 / 172.865 / 172.316 / 175.139 / 175.254 s · 六格 `attempt=1` · `leftoverKilled=0`）· DPR **1.75**（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**仅高度 1475 两格**：2520x1476 / 2522x1476）· `widthClamped=false` · `heightClamped` false / false / false / false / false / false · `consistent=true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 2 / 2 / 0 / 0** · `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 · JSON **76,880 / 77,101 / 75,585 / 75,806 / 77,340 / 77,561 B**（2609 / 2609 / 2582 / 2582 / 2617 / 2617 行 · sha16 DD8ECDFBA16E34AC / 12994FEBDFDEEFF2 / 8EC547BDF39DDAF5 / 99D8B9ED6B0871B6 / 00E3B349CDFEBF0A / 9BD5DB6E93615A8F）· MD **26,709 / 26,709 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 75E85556F34A24C7 / 9FC5307EF42ADFD0 / EDD182468A991B7F / E102E0DAD179FC3D / 6AB08E38065DD021 / 3B2D19639A7339EF）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1379 ⇒ **y1352–1371 × x259–526**（1330 + 22）· H=1475 ⇒ **y1448–1467 × x259–526**（1330 + 118）· H=1556 ⇒ **y1529–1548 × x259–526**（1330 + 199）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：90 格名单（84 格 + 本轮 6 格）⇒ `reachable-grid-e123-final.json` **EXIT 0**（**56,646 B** / **3490 行** / sha16 `5D1E9F8C9BA7CE4A` · generatedAt 2026-12-31T01:12:58.851Z）· 可达格总数 **256** · matched **90** · **remainingCount 166** · `unmatched []` · `invalid []` ⇒ 已测 **84 → 90**、未测 **172 → 166**；已测高度 **42 → 45**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·**1379**·1400·1418·1435·1437·1460·1463·1465·1467·1468·1470·1472·1474·**1475**·1484·1500·1514·1540·**1556**·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **42 → 45** · **单侧缺口 0 → 0**；全新高度未测 **86 → 83**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **EXIT 0** · 新增可达性 **EXIT 0** · e35 **102/0** · out **OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。** · gui **EXIT 0** · ecommerce **1574/0**（WARN 3 = 与 E122 逐条一致的既有 `reconstructed_diff` 噪声，非本轮新增）· ps-decode **EXIT 0** · L1 探针自测 **EXIT 0** · 登记工具 **EXIT 0** · 差分器 **EXIT 0** · relay-capture-encoding **EXIT 0**。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes`=0 / 0 / 2 / 2 / 0 / 0（按高度 1379:0 · 1475:4 · 1556:0）+ `diffStatusBarNoise`=2 / 2 / 0 / 0 / 2 / 2、`diffContent`=10 / 10 / 14 / 14 / 10 / 10，`expectedPngFromInner` 仅在高度 **1475** 与期望存在 1 px 差（高度 1379 / 1556 两者相等）⇒ 与 E118 / E122 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察**第四例同现**（本例 = 高度 1475；累计：fromInner 等于期望的已测高度均 `escapes=0`；fromInner 差 1 px 的 1468、1566、1559、**1475** 高度**每格** `escapes=2`）⇒ 逃逸行恰为**锚定下沿 + 1 px**（本轮 y1468 = 锚定 y1 1467 + 1 · E122 轮 y1552 = 锚定 y1 1551 + 1）⇒ 仍为**推断**（未验证）且首次在**中位高度**复现；不改 `ok`/`problems`，非内容回归。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 166 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（90 / 256 ≈ 35.2%）；全新高度仍有 83 个未测；掩膜逃逸本轮 0 / 0 / 2 / 2 / 0 / 0 条；`expectedPngFromInner` 存在 1 px 差（仅高度 1475）。详见 docs/ecommerce-integration/ec-123-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `cddb295382dd755828ce2349ba41569c2c14d1f9`（2 文件：`docs/ecommerce-integration/ec-123-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `38b12b3df6243b733aeec70071e33d3fd8e12c72`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e123-2026-12-31.md` 按家规**不入库**（gitignored）。

## 八十五、E124 文档与开发环境规范化轮：agents.md spec 六段补齐 + MCode 项目 Hook（.minimax/hooks.json）+ pnpm test 入口 + 清理 244 项冗余内容（2026-12-31）

- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E124 --stage-ordinal=345 --json=C:/Temp/ecclaw-verify/e124/l1-stage-count-e124.json` ⇒ **EXIT 0**（**4294 B** / 187 行 / sha16 `5AC7FC071694BC96` · `verdict = NOT_TRIGGERED`）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **3 / 5**（`closed_count=2`〔E122 + E123〕+ `in_flight_count=1`〔E124〕· threshold 5）⇒ **不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 11 条 / 3228 B / 117 行 / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`）。
- **规范取证（官方依据）**：agents.md spec **六段**（Setup commands / Project layout / Code style / Testing instructions / PR & commit conventions / Security）取自 `init` skill；MCode 官方文档索引 `https://agent.minimaxi.com/docs/llms.txt` —— **官方并无 `.mcode/` 目录约定**（项目级 Hook 的官方路径是 **`<project root>/.minimax/hooks.json`**，用户级是 `{{DATA_DIR}}/hooks.json`），项目说明入口仍是仓根 `AGENTS.md`；官方记忆页明示「记忆不能替代项目文档」⇒ **E123 交接卡「新建 `.mcode/`」的建议作废**，本轮改用 `.minimax/`。
- **补充缺失文档（agents.md spec 六段 + MCode 侧落点）**：`AGENTS.md` 顶部新增 `# ecclaw · agents.md 项目说明` + spec 六段（**家规原文一字未改**，中间以 `---` 分隔 ⇒ 34635 B / 193 行）；新建 `.minimax/hooks.json`（361 B · `PreToolUse` matcher=`bash` → `node tools/guard-git-usage.cjs` · timeout 5）与 `.minimax/README.md`（2170 B · 官方路径说明 + 启用方式「设置 → 钩子 → 项目」+ 5 条护栏规则 + 边界）；新建 `tools/guard-git-usage.cjs`（3764 B · 拦 `git add -A/--all/. / ./`、`git commit -a`、`git reset --hard`、`git clean -f*`、`git checkout -- <path>` ⇒ 命中 `exit 2` + stderr 写原因，否则 `exit 0`）；新建 `tools/run-selftests.cjs`（2136 B · `pnpm test` 真实入口：设 `NODE_PATH` 指向仓内 `node_modules` + 串跑 11 个静态自测并汇总退出码）；`package.json` 新增 scripts `test` / `test:encoding` / `test:ecommerce`（共 10 项）—— **刻意不写 `packageManager`**（pnpm 12 会把自身各平台二进制写进锁文件 = 新增依赖，违反铁律 1；锁文件已按字节还原且 git clean）。
- **护栏脚本自测（防假阴性）**：首轮曾用 PowerShell 管道测法误判「护栏全失效」（假阴性 —— 管道掐断导致退出码与输出双双失真）⇒ 改用 `spawnSync` 确定性喂参，新增 `tools/guard-git-usage-selftest.cjs`（2873 B · 17 个用例 + 2 个 fail-open 载荷用例 = 19）并入 `pnpm test`；实测 **8 个禁用写法全部 `exit=2`**、**5 个点名写法 `exit=0`**、**2 个异常载荷 `exit=0`** ⇒ 护栏**真实有效**。
- **清理冗余与重复文档（逐文件点名 + 用户二次确认后执行）**：A 仓根 `prompt-*.md` **141** 个 → 回收站（gitignored，**不可从 git 恢复**）· B 仓根空壳 `handoff-*.md` **32** 个（384 B 自动骨架、**无任何实际内容**）→ 回收站 · C `docs\plan-relay-next*.md` **44** 个 / 652.8 KB → `git rm`（**已入库，git 历史可恢复**）· D `docs/hero-v2.png` **1** 个（与 `docs/hero.png` sha256 同为 `DF2A9430081E287BBE245DED1A8844A689EEAEA325BBC8463FCFC253A8EF5295`）→ `git rm` · E `.claude\worktrees\` **13** 个陈旧 worktree → `git worktree remove --force` + 13 个已合并分支删除（**各分支 `ahead=0`**、无未合并提交）。**546 份有内容 handoff 不删**，搬移到 `docs/archive/handoffs/`（另 13 份 worktree 各自的未跟踪交接卡留底 ⇒ 归档共 **559** 份，**内容保留**）；仓根 2 份散落日志 → `reports/`。· **删除合计 244 项**（141 + 32 + 44 + 1 + 13 + 13）。
- **门禁（十三项 + 出包检查）**：`pnpm test` **11 个静态自测全绿**（l1-stage-count / l1-record-run / regress-diff / e35-data / e36-visual-audit / reachable-grid / target-reachability / cdp-viewport-override / ps-decode / run-gui-suites / **guard-git-usage**）⇒ **TEST_EXIT=0**；out 一致性 **OUT_EXIT=0**（`OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）`—— `package.json` 变更曾触发 `[source-drift]`，已 `pnpm build` 重建后转绿）· 编码自测 **ENC_EXIT=0** · 电商门禁 **ECOM_EXIT=0**（WARN 3 = 与 E122 / E123 逐条一致的既有 `reconstructed_diff` 噪声，**非本轮新增**）· 出包残留检查 **PRE_EXIT=0**（源码目录无 side-emit 残留）· 探针自测 **T12 / T13 / T14 仍绿**（家规 ↔ 工具互锁断言只查子串与单行匹配，顶部新增六段不影响）。
- **边界**：本轮**零产品代码改动**（未改 `electron/` · `src/` · `resources/`）⇒ 无新增断言组、**无基线变更登记**（铁律 23）；条件② 3/5 未触发 ⇒ 未跑 L1 全量、未跑 L0 受影响族（无受影响族）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改历史台账条目（只追加）；删除动作已按全局红线取得用户**点名 + 二次确认**（清单 `C:\Temp\ecclaw-verify\e124\delete-manifest.txt`）；**`.minimax/hooks.json` 默认不生效**（官方要求用户在 设置 → 钩子 → 项目 手动开启，下一轮对话起生效）。
- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push；提交序列 **chore(tools) → docs(agents) → chore(docs) → docs(verify) → docs(ledger) → docs(ledger) 回填 hash（首批 3 份）→ docs(ledger) 回填 hash（末批 2 份）**（**不 amend**）；详见 `docs/ecommerce-integration/ec-124-report.md`。
  - **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；**7 个 commit（不 amend）**：
    - chore(tools) `7ccf5644058288b077c331fcc43cc8373c1df904`（6 文件：`.minimax/hooks.json` + `.minimax/README.md` + `tools/guard-git-usage.cjs` + `tools/guard-git-usage-selftest.cjs` + `tools/run-selftests.cjs` + `package.json`）
    - docs(agents) `848c0fe7a136680ac78525b96c7d07225facf717`（1 文件：`AGENTS.md`：agents.md spec 六段 + 铁律 25 + README §5.x 换行口径订正为 LF）
    - chore(docs) `1f5b28af466cd20696b25b0106d75d5584599d26`（47 文件：`.gitignore` + `docs/archive/README.md` + 44 份 `docs/plan-relay-next*.md` 与 `docs/hero-v2.png` 删除）
    - docs(verify) `30f9b2126661d868a7c5c7838d5bc042c2e3b0bb`（2 文件：`docs/ecommerce-integration/ec-124-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
    - docs(ledger) `2a69b0de82f18702a6bfc8dc045a41d593a84505`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
    - docs(ledger) 回填本回执 `9006a6681a134999929c3d771bad6c1b0b0db63b`（首批 3 份：`ec-124-report.md` + `ec-36-visual-audit-usage.md` + `c46-gate-baseline.md`）
    - docs(ledger) 回填本回执（末批 2 份：`README.md` §5.337 + `task.md` 第三百四十五阶段）—— 本次提交
    - `handoff-ecclaw-ecommerce-e124-2026-12-31.md` 按家规**不入库**（gitignored）；`docs/archive/handoffs/`（559 份历史交接卡）已 gitignore。

## 八十六、全新高度第九批六格（2520/2522 × 1381 / 1461 / 1554）+ 余额 90 → 96 + 48 高度双宽全配（E125）

> 日期：2026-12-31 · 批次：E125 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e124-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十七

- **为什么有这一节**：E124 交接卡 §五 候选 1（建议 · 主候选）——「E125 = 全新高度第九批六格，不跑 L1 全量（探针预期 `NOT_TRIGGERED`）」。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E125 --stage-ordinal=346 --json=C:/Temp/ecclaw-verify/e125/l1-stage-count-e125.json` ⇒ **EXIT 0**（**4,407 B** / 193 行 / sha16 `6D53BAD94505E5B8` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T03:23:00.593Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **4 / 5**（`closed_count=3`〔E122 + E123 + E124〕+ `in_flight_count=1`〔E125〕· threshold 5）⇒ **不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 11 条 / 3,228 B / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`）。
- **六格选题（全新高度第九批）**：盘上 `C:/Temp/ecclaw-verify/e123/reachable-grid-e123-final.json` 反推 ⇒ 已测 90 / 未测 166 / 可达高度 128 / 已测高度 45 / 未测高度 83（midIndex 41）/ 单侧缺口 0；选题规则（`candidates125.json` · `pick125.cjs`）= 选题 = 最低未测 **1381**（v789）· 未测中位 **1461**（v835）· 最高未测 **1554**（v888）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1381（视口 1440x789） · RUN B 2522x1381（视口 1441x789） · RUN C 2520x1461（视口 1440x835） · RUN D 2522x1461（视口 1441x835） · RUN E 2520x1554（视口 1440x888） · RUN F 2522x1554（视口 1441x888） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 191.6 / 191.8 / 196.8 / 194.7 / 200.8 / 226.4 s · JSON 174.143 / 174.261 / 179.366 / 177.387 / 183.714 / 212.410 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1461** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1381 ⇒ **y1354–1373 × x259–526** · H=1461 ⇒ **y1434–1453 × x259–526** · H=1554 ⇒ **y1527–1546 × x259–526**）· `diffContent` **10 / 10 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 2 / 2 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,116 / 77,339 / 75,580 / 75,800 / 77,102 / 77,322 B**（sha16 649F96A97DFEFE43 / 9C5D9F2D56679425 / 5363C25E1CEDC242 / 16D1732A55FFC672 / 0621F606B8B24C1C / 3CF1358A317FF9F0）· MD **26,709 / 26,709 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 952541CED0E1FBBD / 2C8BD1938BDD669C / B35E7ABC13154328 / 151DAD32B32C3216 / 731872D3654E6D3C / 257785A2713CE2AA）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1381 ⇒ **y1354–1373 × x259–526** · H=1461 ⇒ **y1434–1453 × x259–526** · H=1554 ⇒ **y1527–1546 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：96 格名单（90 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e125/reachable-grid-e125-final.json` **EXIT 0**（**56,322 B** / 3466 行 / sha16 `A2B3933E64178840` · generatedAt 2026-12-31T03:51:00.706Z）· 可达格总数 **256** · matched **96** · **remainingCount 160** · `unmatched []` · `invalid []` ⇒ 已测 **90 → 96**、未测 **166 → 160**；已测高度 **45 → 48**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1400·1418·1435·1437·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1484·1500·1514·1540·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **48** · **单侧缺口 0**；全新高度未测 **83 → 80**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（较 E123 的十三项新增第 14 项 **护栏自测** · 基线值 = E124 登记的 **19 个用例** → 本轮 **37 个用例**（新增 18 个：5 组盲区拦截 + 1 组误伤修复）· 变更来源 = E124 新建 `tools/guard-git-usage-selftest.cjs` 并并入 `pnpm test`）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 === 全部通过 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 ALL GREEN · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测（E124 新增 · E124 收尾后加固补丁） [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes`=0 / 0 / 2 / 2 / 0 / 0（合计 4 条）· `diffStatusBarNoise`=2 / 2 / 0 / 0 / 2 / 2 · `diffContent`=10 / 10 / 14 / 14 / 10 / 10，`expectedPngFromInner` 在高度 **1461** 与期望存在 1 px 差（2520x1461 fromInner=2520×1462 · 2522x1461 fromInner=2522×1462）⇒ 与 E118 / E122 / E123 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察**同现**⇒ 仍为**推断**（未验证），不改 `ok`/`problems`，非内容回归。
- **边界**：零产品代码改动（`src/**` / `electron/**` / `resources/**` 全未动）⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 160 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（96 / 256 ≈ 37.5%）；全新高度仍有 80 个未测；`expectedPngFromInner` 1 px 差格数 2；掩膜逃逸合计 4 条。详见 docs/ecommerce-integration/ec-125-report.md。

- **下一棒（E126）**：条件② 达 **5 / 5**（E125 闭合后 closed 4 + E126 在飞 1）⇒ **必跑 L1 全量**并用 `node tools/l1-record-run.cjs --summary=<跑批 summary> --stage=E126 --stage-ordinal=<E126 序> [--scope=<gui-run-scope.json>]` **登记**到 `docs/relay/l1-full-runs.json`。
- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；4 个 commit（**不 amend**）：
  - fix(tools) `9f97fd540bb0cc4cb0c88d2983fe08c0c07607ed`（3 文件：`.minimax/README.md` + `tools/guard-git-usage-selftest.cjs` + `tools/guard-git-usage.cjs`；**E124 收尾后遗留的护栏加固补丁**，本轮开工前归位，非 E125 写集）
  - docs(verify) `8510dd9a17062beeb03276b9426b0b0c73ac9ae1`（2 文件：`docs/ecommerce-integration/ec-125-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `8e84ea2b5c2a7b6d4df901387f96e31e483876a1`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e125-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：**E126 条件② 达 5 / 5 ⇒ 必跑 L1 全量**并用 `node tools/l1-record-run.cjs --summary=<跑批 summary> --stage=E126 --stage-ordinal=<E126 阶段序> [--scope=<gui-run-scope.json>]` 登记到 `docs/relay/l1-full-runs.json`。

## 八十七、全新高度第十批六格（2520/2522 × 1383 / 1477 / 1552）+ 余额 96 → 102 + L1 全量实跑登记（E126）

> 日期：2026-12-31 · 批次：E126 · 性质：**零产品代码改动验证轮 + L1 全量实跑轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e125-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十八

- **为什么有这一节**：E125 交接卡 §四 —— E126 = 全新高度第十批六格 **+ 条件② 实测触发 ⇒ 必跑 L1 全量并登记**。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E126 --stage-ordinal=347 --json=C:/Temp/ecclaw-verify/e126/l1-stage-count-e126.json` ⇒ **EXIT 0**（**4,515 B** / 199 行 / sha16 `9F66074F878FF3C7` · `verdict = TRIGGERED` · generated_at 2026-12-31T04:08:18.545Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **5 / 5**（`closed_count=4`〔E122 + E123 + E124 + E125〕+ `in_flight_count=1`〔E126〕· threshold 5）⇒ **必跑 L1 全量 + 必登记** `docs/relay/l1-full-runs.json`（11 条 → 12 条）。
- **L1 全量实跑**：`node tools/run-gui-suites.cjs` ⇒ ****122 套 · PASS=3969 / FAIL=0 / SKIP=5****（EXIT 0 · 墙钟 2125 s · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-31T04-17-08-140Z-781272`）· 登记后盘上回读 **3,489 B** / 127 行 / sha256 `AB641A21FECE5EBD29CE6B7FEAACBB72BAB0C930B5AEDAAFBAE20749D50F4587`。
- **差分判读（四栏）**：新增 新增红点 **0** 项（必须单跑复核 **0** 项） · 消失项见差分器输出 · 计数变化 PASS 3969→3969 / FAIL 0→0 / SKIP 5→5 · 红点归属 FAIL=0 ⇒ **无新增红点**，无需单跑复核；SKIP 5 条与 E121 同口径（沙箱内 OS 级真按键断言被跳过，**SKIP ≠ 回归**）。
- **六格选题（全新高度第十批）**：盘上 `C:/Temp/ecclaw-verify/e125/reachable-grid-e125-final.json` 反推 ⇒ 已测 96 / 未测 160 / 可达高度 128 / 已测高度 48 / 未测高度 80（midIndex 40）/ 单侧缺口 0；选题规则（`candidates126.json` · `pick126.cjs`）= 选题 = 最低未测 **1383**（v790）· 未测中位 **1477**（v844）· 最高未测 **1552**（v887）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1383（视口 1440x790） · RUN B 2522x1383（视口 1441x790） · RUN C 2520x1477（视口 1440x844） · RUN D 2522x1477（视口 1441x844） · RUN E 2520x1552（视口 1440x887） · RUN F 2522x1552（视口 1441x887） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 190.0 / 192.3 / 193.2 / 189.7 / 191.5 / 192.3 s · JSON 172.484 / 174.841 / 176.209 / 172.247 / 174.120 / 178.790 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1552** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1383 ⇒ **y1356–1375 × x259–526** · H=1477 ⇒ **y1450–1469 × x259–526** · H=1552 ⇒ **y1525–1544 × x259–526**）· `diffContent` **10 / 10 / 10 / 10 / 14 / 14** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 0 / 0** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 2 / 2** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,128 / 77,349 / 76,887 / 77,108 / 75,800 / 76,021 B**（sha16 C8D4F9D929A1553F / C98064C30B48F2B1 / C64085A513EBD1F1 / F06AE4E74807F5E3 / DEB2BDE9377B31E3 / 04F87F5334CFF6DB）· MD **26,709 / 26,709 / 26,710 / 26,710 / 25,135 / 25,135 B**（sha16 6DDAFD332C7EC222 / E715F7132748581D / 7198E8A6C77C5051 / 129D9ADEC0501879 / C3D27E40B167FB53 / 8F569930D91B3DF0）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1383 ⇒ **y1356–1375 × x259–526** · H=1477 ⇒ **y1450–1469 × x259–526** · H=1552 ⇒ **y1525–1544 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：102 格名单（96 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e126/reachable-grid-e126-final.json` **EXIT 0**（**55,999 B** / 3442 行 / sha16 `C36AAEA6C1B19905` · generatedAt 2026-12-31T07:24:02.748Z）· 可达格总数 **256** · matched **102** · **remainingCount 154** · `unmatched []` · `invalid []` ⇒ 已测 **96 → 102**、未测 **160 → 154**；已测高度 **48 → 51**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1400·1418·1435·1437·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1484·1500·1514·1540·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **51** · **单侧缺口 0**；全新高度未测 **80 → 77**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（较 E123 的十三项新增第 14 项 **护栏自测** · 基线值 = E124 登记的 **19 个用例** → 本轮 **37 个用例**（新增 18 个：5 组盲区拦截 + 1 组误伤修复）· 变更来源 = E124 新建 `tools/guard-git-usage-selftest.cjs` 并并入 `pnpm test`）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 L1 探针自测 PASS=110 FAIL=0 · ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1552） · 掩膜逃逸合计 **4** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **154** 格仍未实测。详见 docs/ecommerce-integration/ec-126-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `27a7949`（2 文件：`docs/ecommerce-integration/ec-126-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c89bd96`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（L1 登记追加 11 → 12 条））
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e126-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E127 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E127 --stage-ordinal=348`（E126 闭合后条件② 重新计数）；视觉审计可继续**全新高度第十一批六格**（从 `C:/Temp/ecclaw-verify/e126/reachable-grid-e126-final.json` 盘上反推）。

## 八十八、全新高度第十一批六格（2520/2522 × 1384 / 1458 / 1551）+ 余额 102 → 108（E127）

> 日期：2026-12-31 · 批次：E127 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e126-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百四十九

- **为什么有这一节**：E126 交接卡 §四 —— E127 = 全新高度第十一批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E127 --stage-ordinal=348 --json=C:/Temp/ecclaw-verify/e127/l1-stage-count-e127.json` ⇒ **EXIT 0**（**4,238 B** / 182 行 / sha16 `E5AE66272BAC4872` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T11:01:14.660Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **1 / 5**（`closed_count=0` + `in_flight_count=1`〔E127〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十一批）**：盘上 `C:/Temp/ecclaw-verify/e126/reachable-grid-e126-final.json` 反推 ⇒ 已测 102 / 未测 154 / 可达高度 128 / 已测高度 51 / 未测高度 77（midIndex 38）/ 单侧缺口 0；选题规则（`candidates127.json` · `pick127.cjs`）= 选题 = 最低未测 **1384**（v791）· 未测中位 **1458**（v833）· 最高未测 **1551**（v886）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1384（视口 1440x791） · RUN B 2522x1384（视口 1441x791） · RUN C 2520x1458（视口 1440x833） · RUN D 2522x1458（视口 1441x833） · RUN E 2520x1551（视口 1440x886） · RUN F 2522x1551（视口 1441x886） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 200.8 / 207.9 / 206.0 / 204.4 / 204.2 / 221.8 s · JSON 183.968 / 191.184 / 189.024 / 187.428 / 187.791 / 208.382 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1384** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1384 ⇒ **y1357–1376 × x259–526** · H=1458 ⇒ **y1431–1450 × x259–526** · H=1551 ⇒ **y1524–1543 × x259–526**）· `diffContent` **14 / 14 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **0 / 0 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **2 / 2 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **75,578 / 75,799 / 77,121 / 77,342 / 77,350 / 77,571 B**（sha16 243ED673573E3E9A / 5EED82B2944BB477 / 0C92E564B13FFFCC / ACE37F822B81188F / C757A28FB90A1362 / 898D88A1582A5C69）· MD **25,134 / 25,134 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 A3A3D891FDBE63C0 / 22CFBBE68BEF5FE0 / 61E57048F67E0C01 / 79211E812A4E6EFB / 2F4949329F1419FD / 804309916527F410）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1384 ⇒ **y1357–1376 × x259–526** · H=1458 ⇒ **y1431–1450 × x259–526** · H=1551 ⇒ **y1524–1543 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：108 格名单（102 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json` **EXIT 0**（**55,675 B** / 3418 行 / sha16 `923E812E5A96F0EA` · generatedAt 2026-12-31T11:28:35.349Z）· 可达格总数 **256** · matched **108** · **remainingCount 148** · `unmatched []` · `invalid []` ⇒ 已测 **102 → 108**、未测 **154 → 148**；已测高度 **51 → 54**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1400·1418·1435·1437·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1484·1500·1514·1540·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **54** · **单侧缺口 0**；全新高度未测 **77 → 74**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1384） · 掩膜逃逸合计 **4** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **148** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 1 / 5）。详见 docs/ecommerce-integration/ec-127-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `f2e8ec6`（2 文件：`docs/ecommerce-integration/ec-127-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `07bf188`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 1/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e127-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E128 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E128 --stage-ordinal=349`；视觉审计可继续**全新高度第十二批六格**（从 `C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json` 盘上反推）。

## 八十九、全新高度第十二批六格（2520/2522 × 1386 / 1479 / 1549）+ 余额 108 → 114（E128）

> 日期：2026-12-31 · 批次：E128 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e127-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十

- **为什么有这一节**：E127 交接卡 §四 —— E128 = 全新高度第十二批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E128 --stage-ordinal=349 --json=C:/Temp/ecclaw-verify/e128/l1-stage-count-e128.json` ⇒ **EXIT 0**（**4,355 B** / 189 行 / sha16 `10C3F2ADCDD298CF` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T11:59:58.834Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **2 / 5**（`closed_count=1` + `in_flight_count=1`〔E128〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十二批）**：盘上 `C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json` 反推 ⇒ 已测 108 / 未测 148 / 可达高度 128 / 已测高度 54 / 未测高度 74（midIndex 37）/ 单侧缺口 0；选题规则（`candidates128.json` · `pick128.cjs`）= 选题 = 最低未测 **1386**（v792）· 未测中位 **1479**（v845）· 最高未测 **1549**（v885）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1386（视口 1440x792） · RUN B 2522x1386（视口 1441x792） · RUN C 2520x1479（视口 1440x845） · RUN D 2522x1479（视口 1441x845） · RUN E 2520x1549（视口 1440x885） · RUN F 2522x1549（视口 1441x885） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 261.0 / 221.7 / 228.6 / 211.1 / 291.8 / 246.3 s · JSON 247.026 / 207.638 / 211.778 / 199.720 / 276.500 / 239.357 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 六格与期望**逐格相等**· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1386 ⇒ **y1359–1378 × x259–526** · H=1479 ⇒ **y1452–1471 × x259–526** · H=1549 ⇒ **y1522–1541 × x259–526**）· `diffContent` **10 / 10 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **76,880 / 77,100 / 77,125 / 77,346 / 77,338 / 77,560 B**（sha16 F60551ED9B93F35E / 73749ABAD3C2BCC5 / 98AB8EC630C5D974 / D0DAA900060E6951 / ACE0519C7D54C01D / 30FF9F7B7F519E7E）· MD **26,709 / 26,709 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 EA7B04C7938DDBB0 / CB550900C4048141 / 26523F07FB60C9FD / FD3B5D7168D36B74 / 97F8B5C02625F3E1 / 3F0F312066AF05E9）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1386 ⇒ **y1359–1378 × x259–526** · H=1479 ⇒ **y1452–1471 × x259–526** · H=1549 ⇒ **y1522–1541 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：114 格名单（108 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json` **EXIT 0**（**55,351 B** / 3394 行 / sha16 `8A5A73A69565DF80` · generatedAt 2026-12-31T12:32:49.739Z）· 可达格总数 **256** · matched **114** · **remainingCount 142** · `unmatched []` · `invalid []` ⇒ 已测 **108 → 114**、未测 **148 → 142**；已测高度 **54 → 57**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1400·1418·1435·1437·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1484·1500·1514·1540·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **57** · **单侧缺口 0**；全新高度未测 **74 → 71**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **142** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 2 / 5）。详见 docs/ecommerce-integration/ec-128-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `b19aabf4c9dfe02a838dec2129eae54bea95f224`（2 文件：`docs/ecommerce-integration/ec-128-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `272af00e9924d1e805dbd2ae43a65c46a3371f7f`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 2/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e128-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E129 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E129 --stage-ordinal=350`；视觉审计可继续**全新高度第十三批六格**（从 `C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json` 盘上反推）。

## 九十、全新高度第十三批六格（2520/2522 × 1388 / 1456 / 1547）+ 余额 114 → 120（E129）

> 日期：2026-12-31 · 批次：E129 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e128-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十一

- **为什么有这一节**：E128 交接卡 §四 —— E129 = 全新高度第十三批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E129 --stage-ordinal=350 --json=C:/Temp/ecclaw-verify/e129/l1-stage-count-e129.json` ⇒ **EXIT 0**（**4,468 B** / 195 行 / sha16 `ADAC7F1BAC4430DE` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T12:48:04.001Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **3 / 5**（`closed_count=2` + `in_flight_count=1`〔E129〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十三批）**：盘上 `C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json` 反推 ⇒ 已测 114 / 未测 142 / 可达高度 128 / 已测高度 57 / 未测高度 71（midIndex 35）/ 单侧缺口 0；选题规则（`candidates129.json` · `pick129.cjs`）= 选题 = 最低未测 **1388**（v793）· 未测中位 **1456**（v832）· 最高未测 **1547**（v884）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1388（视口 1440x793） · RUN B 2522x1388（视口 1441x793） · RUN C 2520x1456（视口 1440x832） · RUN D 2522x1456（视口 1441x832） · RUN E 2520x1547（视口 1440x884） · RUN F 2522x1547（视口 1441x884） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 224.8 / 218.6 / 217.5 / 241.6 / 226.2 / 222.5 s · JSON 209.143 / 204.349 / 201.598 / 227.632 / 211.393 / 209.285 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 六格与期望**逐格相等**· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1388 ⇒ **y1361–1380 × x259–526** · H=1456 ⇒ **y1429–1448 × x259–526** · H=1547 ⇒ **y1520–1539 × x259–526**）· `diffContent` **10 / 10 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,117 / 77,338 / 76,882 / 77,104 / 77,101 / 77,322 B**（sha16 D3243C92F1688627 / 93C3A52BA5291ADE / 63E85128924FE04E / 15A9CE5F85F919AB / 9B02AB153E332FFC / EC2300F1123E7B8D）· MD **26,709 / 26,709 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 5511130E92F3A449 / 2D55FE9CF56B890D / 49A1898F8ED2116F / C4225579290D060D / AC97A62168B55B5F / AE431E6809DBDD19）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1388 ⇒ **y1361–1380 × x259–526** · H=1456 ⇒ **y1429–1448 × x259–526** · H=1547 ⇒ **y1520–1539 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：120 格名单（114 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json` **EXIT 0**（**55,027 B** / 3370 行 / sha16 `075DB0F25FDC4523` · generatedAt 2026-12-31T13:16:15.522Z）· 可达格总数 **256** · matched **120** · **remainingCount 136** · `unmatched []` · `invalid []` ⇒ 已测 **114 → 120**、未测 **142 → 136**；已测高度 **57 → 60**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1400·1418·1435·1437·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1484·1500·1514·1540·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **60** · **单侧缺口 0**；全新高度未测 **71 → 68**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **136** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 3 / 5）。详见 docs/ecommerce-integration/ec-129-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `74ce4d1`（2 文件：`docs/ecommerce-integration/ec-129-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `af18d0f`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 3/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e129-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E130 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E130 --stage-ordinal=351`；视觉审计可继续**全新高度第十四批六格**（从 `C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json` 盘上反推）。

## 九十一、全新高度第十四批六格（2520/2522 × 1390 / 1481 / 1545）+ 余额 120 → 126（E130）

> 日期：2026-12-31 · 批次：E130 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e129-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十二

- **为什么有这一节**：E129 交接卡 §四 —— E130 = 全新高度第十四批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E130 --stage-ordinal=351 --json=C:/Temp/ecclaw-verify/e130/l1-stage-count-e130.json` ⇒ **EXIT 0**（**4,581 B** / 201 行 / sha16 `2179C82A0A901CF4` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T14:52:23.736Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **4 / 5**（`closed_count=3` + `in_flight_count=1`〔E130〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十四批）**：盘上 `C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json` 反推 ⇒ 已测 120 / 未测 136 / 可达高度 128 / 已测高度 60 / 未测高度 68（midIndex 34）/ 单侧缺口 0；选题规则（`candidates130.json` · `pick130.cjs`）= 选题 = 最低未测 **1390**（v794）· 未测中位 **1481**（v846）· 最高未测 **1545**（v883）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1390（视口 1440x794） · RUN B 2522x1390（视口 1441x794） · RUN C 2520x1481（视口 1440x846） · RUN D 2522x1481（视口 1441x846） · RUN E 2520x1545（视口 1440x883） · RUN F 2522x1545（视口 1441x883） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 201.2 / 199.5 / 198.7 / 198.1 / 192.4 / 192.7 s · JSON 184.021 / 182.585 / 181.988 / 180.889 / 175.152 / 175.454 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1545** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1390 ⇒ **y1363–1382 × x259–526** · H=1481 ⇒ **y1454–1473 × x259–526** · H=1545 ⇒ **y1518–1537 × x259–526**）· `diffContent` **10 / 10 / 10 / 10 / 14 / 14** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 0 / 0** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 2 / 2** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,126 / 77,349 / 77,135 / 77,356 / 75,799 / 76,019 B**（sha16 3848DA3AD138E78E / 4EAEF26450098076 / 36FF3AA0AC394160 / 4AE2814ADE6E6C35 / 4563645B7F817086 / 18BF604CF54A64F3）· MD **26,709 / 26,709 / 26,710 / 26,710 / 25,135 / 25,135 B**（sha16 E375990E5388B1FC / F284CA8C6441C7A8 / 23FFF57C33020AD2 / 73A9C5AA88EDCDAB / 3DE5D234A6F52410 / D036CBC3FF27DC29）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1390 ⇒ **y1363–1382 × x259–526** · H=1481 ⇒ **y1454–1473 × x259–526** · H=1545 ⇒ **y1518–1537 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：126 格名单（120 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json` **EXIT 0**（**54,703 B** / 3346 行 / sha16 `EC37ACDA06F6DB20` · generatedAt 2026-12-31T15:15:41.902Z）· 可达格总数 **256** · matched **126** · **remainingCount 130** · `unmatched []` · `invalid []` ⇒ 已测 **120 → 126**、未测 **136 → 130**；已测高度 **60 → 63**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1400·1418·1435·1437·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1484·1500·1514·1540·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **63** · **单侧缺口 0**；全新高度未测 **68 → 65**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1545） · 掩膜逃逸合计 **4** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **130** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 4 / 5）。详见 docs/ecommerce-integration/ec-130-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `3e57dc6`（2 文件：`docs/ecommerce-integration/ec-130-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `db44624`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 4/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e130-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E131 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E131 --stage-ordinal=352`（E130 闭合后条件② 预期 5 / 5 ⇒ 达阈值必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第十五批六格**（从 `C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json` 盘上反推）。

## 九十二、全新高度第十五批六格（2520/2522 × 1391 / 1454 / 1544）+ 余额 126 → 132 + L1 全量实跑登记（E131）

> 日期：2026-12-31 · 批次：E131 · 性质：**零产品代码改动验证轮 + L1 全量实跑轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e130-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十三

- **为什么有这一节**：E130 交接卡 §九 —— E131 = 全新高度第十五批六格 **+ 条件② 实测触发 ⇒ 必跑 L1 全量并登记**。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E131 --stage-ordinal=352 --json=C:/Temp/ecclaw-verify/e131/l1-stage-count-e131.json` ⇒ **EXIT 0**（**4,689 B** / 207 行 / sha16 `C06F83BCCAAE09CB` · `verdict = TRIGGERED` · generated_at 2026-12-31T15:25:49.238Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **5 / 5**（`closed_count=4` + `in_flight_count=1`〔E131〕· threshold 5）⇒ `TRIGGERED` ⇒ **必跑 L1 全量 + 必登记** `docs/relay/l1-full-runs.json`（12 条 → 13 条）。
- **L1 全量实跑**：`node tools/run-gui-suites.cjs` ⇒ ****122 套 · PASS=3968 / FAIL=1 / SKIP=5****（EXIT 1 · 墙钟 2337 s · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-31T15-48-54-376Z-778852`）· 登记后盘上回读 **3,750 B** / 137 行 / sha256 `CF80D5C25AA650D3B48229A0C896794ED43E5BC506C005399F9D8EE60C919EBA`。
- **差分判读（四栏）**：新增 新增红点 **1** 项（必须单跑复核 **1** 项） · 消失项见差分器输出 · 计数变化 PASS 3969→3968 / FAIL 0→1 / SKIP 5→5 · 红点归属 新增红点 **1** 项 `phase95-e2e.cjs`（上轮 561/0 → 本轮 560/1 · 归属档 **②′** 同名数不同 ⇒ **必须单跑复核**）→ 经跑批器单跑 `node tools/run-gui-suites.cjs phase95` ⇒ **复现 560/1/2 rc=1**（失败断言 `C12 动态：点得到「关闭」按钮` · `tools/suites/phase95-e2e.cjs:3529` 取 `[data-testid="wb-window-close"]` 返回 null · 同页「点「关闭」⇒ 分离窗合并回主窗口（模式回 embedded，不销毁标签页）」与「关闭后分离窗窗口已销毁」均 PASS · 同跑 `phase95-workbench-e2e.cjs` 50/0/0 · 单跑目录 `C:/Temp/ecclaw-verify/runs/2026-12-31T16-29-43-603Z-54524`）⇒ 判**复现的遗留红点（间歇性 · E101/E106 同型先例 · 触发条件未坐实）**、非本轮引入（本轮零产品代码改动 `src/**` / `electron/**` / `resources/**` 全未动）⇒ 如实入账、不回退产品；其余 SKIP 5 条与 E126 同口径（**SKIP ≠ 回归**）。
- **六格选题（全新高度第十五批）**：盘上 `C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json` 反推 ⇒ 已测 126 / 未测 130 / 可达高度 128 / 已测高度 63 / 未测高度 65（midIndex 32）/ 单侧缺口 0；选题规则（`candidates131.json` · `pick131.cjs`）= 选题 = 最低未测 **1391**（v795）· 未测中位 **1454**（v831）· 最高未测 **1544**（v882）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1391（视口 1440x795） · RUN B 2522x1391（视口 1441x795） · RUN C 2520x1454（视口 1440x831） · RUN D 2522x1454（视口 1441x831） · RUN E 2520x1544（视口 1440x882） · RUN F 2522x1544（视口 1441x882） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 199.1 / 197.5 / 193.6 / 191.6 / 191.6 / 194.9 s · JSON 181.873 / 180.075 / 176.237 / 174.259 / 174.290 / 177.797 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1391 / 1454** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1391 ⇒ **y1364–1383 × x259–526** · H=1454 ⇒ **y1427–1446 × x259–526** · H=1544 ⇒ **y1517–1536 × x259–526**）· `diffContent` **14 / 14 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **0 / 0 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **2 / 2 / 2 / 2 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **75,579 / 75,800 / 75,581 / 75,802 / 77,349 / 77,570 B**（sha16 3662FA1A9FA3B972 / 575BA0F8983BB312 / A995C91EB7FA52A3 / 1C5F185208058E31 / FC0416952837EB2C / 3B61AAF152AF6C1D）· MD **25,134 / 25,134 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 64677DAA4913831D / 9C6CD6765273A7FF / 309C62EEAAB0D67B / 5492E9A8486752C6 / E0B6A3F0BF3B0284 / 01C17ABEB411E839）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1391 ⇒ **y1364–1383 × x259–526** · H=1454 ⇒ **y1427–1446 × x259–526** · H=1544 ⇒ **y1517–1536 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：132 格名单（126 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e131/reachable-grid-e131-final.json` **EXIT 0**（**54,379 B** / 3322 行 / sha16 `3246CE5DBE1653BF` · generatedAt 2026-12-31T16:28:01.421Z）· 可达格总数 **256** · matched **132** · **remainingCount 124** · `unmatched []` · `invalid []` ⇒ 已测 **126 → 132**、未测 **130 → 124**；已测高度 **63 → 66**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1400·1418·1435·1437·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1484·1500·1514·1540·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **66** · **单侧缺口 0**；全新高度未测 **65 → 62**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 L1 探针自测 PASS=110 FAIL=0 · ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **4**（高度 1391 / 1454） · 掩膜逃逸合计 **8** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **124** 格仍未实测 · 本轮已跑 L1 全量并登记（`docs/relay/l1-full-runs.json` 12 条 → 13 条）。详见 docs/ecommerce-integration/ec-131-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `09a63ca`（2 文件：`docs/ecommerce-integration/ec-131-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `5af5cbe`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（L1 登记追加 12 → 13 条））——本轮探针 **TRIGGERED**（条件② 5/5），已实跑 L1 全量（122 套 · 3968/1/5）并用 `tools/l1-record-run.cjs` 登记；新增红点 `phase95-e2e.cjs` 单跑复现 560/1/2 ⇒ 判复现遗留间歇红点、非本轮引入
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e131-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E132 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E132 --stage-ordinal=353`（E131 已实跑 L1 全量并登记 ⇒ 条件② 计数重新起算，以 E131 闭合后探针实跑输出为准）；视觉审计可继续**全新高度第十六批六格**（从 `C:/Temp/ecclaw-verify/e131/reachable-grid-e131-final.json` 盘上反推）。

## 九十三、全新高度第十六批六格（2520/2522 × 1393 / 1482 / 1542）+ 余额 132 → 138（E132）

> 日期：2027-01-01 · 批次：E132 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e131-2026-12-31.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十四

- **为什么有这一节**：E131 交接卡 §十一 —— E132 = 全新高度第十六批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E132 --stage-ordinal=353 --json=C:/Temp/ecclaw-verify/e132/l1-stage-count-e132.json` ⇒ **EXIT 0**（**4,412 B** / 190 行 / sha16 `15ABB08D8320A279` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T00:34:18.968Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **1 / 5**（`closed_count=0` + `in_flight_count=1`〔E132〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十六批）**：盘上 `C:/Temp/ecclaw-verify/e131/reachable-grid-e131-final.json` 反推 ⇒ 已测 132 / 未测 124 / 可达高度 128 / 已测高度 66 / 未测高度 62（midIndex 31）/ 单侧缺口 0；选题规则（`candidates132.json` · `pick132.cjs`）= 选题 = 最低未测 **1393**（v796）· 未测中位 **1482**（v847）· 最高未测 **1542**（v881）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1393（视口 1440x796） · RUN B 2522x1393（视口 1441x796） · RUN C 2520x1482（视口 1440x847） · RUN D 2522x1482（视口 1441x847） · RUN E 2520x1542（视口 1440x881） · RUN F 2522x1542（视口 1441x881） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 221.8 / 215.0 / 219.7 / 213.7 / 209.1 / 222.6 s · JSON 206.092 / 199.303 / 203.996 / 198.512 / 193.001 / 206.608 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1482** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1393 ⇒ **y1366–1385 × x259–526** · H=1482 ⇒ **y1455–1474 × x259–526** · H=1542 ⇒ **y1515–1534 × x259–526**）· `diffContent` **10 / 10 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 2 / 2 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **76,879 / 77,100 / 75,585 / 75,806 / 77,339 / 77,560 B**（sha16 8569B7DCBAE3EA31 / 1DAB2A13E5CC30A5 / 558842860FCA1A25 / 3AFD7631679025A4 / F20C16BDE475F2B9 / FF83452AD3AF867E）· MD **26,709 / 26,709 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 168ECFC3EA49119F / 7DA92ABDDEA8C4E2 / 0985B0A241C9E95B / CC9E2F3EB44D713E / D13D218FFEA1BB4E / F821FF1695A80EB5）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1393 ⇒ **y1366–1385 × x259–526** · H=1482 ⇒ **y1455–1474 × x259–526** · H=1542 ⇒ **y1515–1534 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：138 格名单（132 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e132/reachable-grid-e132-final.json` **EXIT 0**（**54,055 B** / 3298 行 / sha16 `060CE774C678AC4E` · generatedAt 2027-01-01T01:00:06.133Z）· 可达格总数 **256** · matched **138** · **remainingCount 118** · `unmatched []` · `invalid []` ⇒ 已测 **132 → 138**、未测 **124 → 118**；已测高度 **66 → 69**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1400·1418·1435·1437·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1500·1514·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **69** · **单侧缺口 0**；全新高度未测 **62 → 59**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1482） · 掩膜逃逸合计 **4** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **118** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 1 / 5）。详见 docs/ecommerce-integration/ec-132-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `927a8a5`（2 文件：`docs/ecommerce-integration/ec-132-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `d600cb7`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 1/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e132-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E133 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E133 --stage-ordinal=354`（E132 闭合后条件② 预期 2 / 5 ⇒ 未达阈值，仍以探针实跑输出为准）；视觉审计可继续**全新高度第十七批六格**（从 `C:/Temp/ecclaw-verify/e132/reachable-grid-e132-final.json` 盘上反推）。

## 九十四、全新高度第十七批六格（2520/2522 × 1395 / 1453 / 1538）+ 余额 138 → 144（E133）

> 日期：2027-01-01 · 批次：E133 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e132-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十五

- **为什么有这一节**：E132 交接卡 §十一 —— E133 = 全新高度第十七批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E133 --stage-ordinal=354 --json=C:/Temp/ecclaw-verify/e133/l1-stage-count-e133.json` ⇒ **EXIT 0**（**4,529 B** / 197 行 / sha16 `2110C8AFDC8AC8EF` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T01:22:05.667Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **2 / 5**（`closed_count=1` + `in_flight_count=1`〔E133〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十七批）**：盘上 `C:/Temp/ecclaw-verify/e132/reachable-grid-e132-final.json` 反推 ⇒ 已测 138 / 未测 118 / 可达高度 128 / 已测高度 69 / 未测高度 59（midIndex 29）/ 单侧缺口 0；选题规则（`candidates133.json` · `pick133.cjs`）= 选题 = 最低未测 **1395**（v797）· 未测中位 **1453**（v830）· 最高未测 **1538**（v879）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1395（视口 1440x797） · RUN B 2522x1395（视口 1441x797） · RUN C 2520x1453（视口 1440x830） · RUN D 2522x1453（视口 1441x830） · RUN E 2520x1538（视口 1440x879） · RUN F 2522x1538（视口 1441x879） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 231.5 / 233.8 / 262.0 / 265.5 / 252.3 / 250.2 s · JSON 216.499 / 220.069 / 254.470 / 252.458 / 238.712 / 235.971 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1538** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1395 ⇒ **y1368–1387 × x259–526** · H=1453 ⇒ **y1426–1445 × x259–526** · H=1538 ⇒ **y1511–1530 × x259–526**）· `diffContent` **10 / 10 / 10 / 10 / 14 / 14** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 0 / 0** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 2 / 2** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,120 / 77,341 / 77,131 / 77,352 / 75,799 / 76,020 B**（sha16 5DF8259213DC5829 / 454517C8B4FB45BA / B65423D14BDCF5BE / B5EB7C1C8A019EDC / 3B529D9447C1E677 / 19AA7CAC5EC1E132）· MD **26,709 / 26,709 / 26,710 / 26,710 / 25,135 / 25,135 B**（sha16 0594AFD3253ADE0B / 662B0DF221CB67E0 / 228A199FF7154489 / 1537E4D55B4DD1EB / 0043F05834BE1164 / EAB8651C15057831）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1395 ⇒ **y1368–1387 × x259–526** · H=1453 ⇒ **y1426–1445 × x259–526** · H=1538 ⇒ **y1511–1530 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：144 格名单（138 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e133/reachable-grid-e133-final.json` **EXIT 0**（**53,731 B** / 3274 行 / sha16 `1969A535B0637A44` · generatedAt 2027-01-01T01:52:00.236Z）· 可达格总数 **256** · matched **144** · **remainingCount 112** · `unmatched []` · `invalid []` ⇒ 已测 **138 → 144**、未测 **118 → 112**；已测高度 **69 → 72**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1400·1418·1435·1437·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1500·1514·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **72** · **单侧缺口 0**；全新高度未测 **59 → 56**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1538） · 掩膜逃逸合计 **4** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **112** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 2 / 5）。详见 docs/ecommerce-integration/ec-133-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `9390324`（2 文件：`docs/ecommerce-integration/ec-133-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c6bd2a4`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 2/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e133-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E134 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E134 --stage-ordinal=355`（E133 闭合后条件② 预期 3 / 5 ⇒ 未达阈值，仍以探针实跑输出为准）；视觉审计可继续**全新高度第十八批六格**（从 `C:/Temp/ecclaw-verify/e133/reachable-grid-e133-final.json` 盘上反推）。

## 九十五、全新高度第十八批六格（2520/2522 × 1397 / 1486 / 1537）+ 余额 144 → 150（E134）

> 日期：2027-01-01 · 批次：E134 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e133-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十六

- **为什么有这一节**：E133 交接卡 §十一 —— E134 = 全新高度第十八批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E134 --stage-ordinal=355 --json=C:/Temp/ecclaw-verify/e134/l1-stage-count-e134.json` ⇒ **EXIT 0**（**4,642 B** / 203 行 / sha16 `8E550E46ADDEFBAE` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T03:50:38.958Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **3 / 5**（`closed_count=2` + `in_flight_count=1`〔E134〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十八批）**：盘上 `C:/Temp/ecclaw-verify/e133/reachable-grid-e133-final.json` 反推 ⇒ 已测 144 / 未测 112 / 可达高度 128 / 已测高度 72 / 未测高度 56（midIndex 28）/ 单侧缺口 0；选题规则（`candidates134.json` · `pick134.cjs`）= 选题 = 最低未测 **1397**（v798）· 未测中位 **1486**（v849）· 最高未测 **1537**（v878）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1397（视口 1440x798） · RUN B 2522x1397（视口 1441x798） · RUN C 2520x1486（视口 1440x849） · RUN D 2522x1486（视口 1441x849） · RUN E 2520x1537（视口 1440x878） · RUN F 2522x1537（视口 1441x878） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 354.0 / 336.8 / 334.0 / 337.8 / 309.0 / 277.0 s · JSON 345.022 / 331.673 / 323.484 / 330.123 / 300.646 / 264.722 s · 六格 `attempt` A=a1 / B=a1 / C=a1 / D=a1 / E=a1 / F=a2（F 格第 1 次尝试 exit=1、重试后 exit=0） · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 六格与期望**逐格相等**· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1397 ⇒ **y1370–1389 × x259–526** · H=1486 ⇒ **y1459–1478 × x259–526** · H=1537 ⇒ **y1510–1529 × x259–526**）· `diffContent` **10 / 10 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,130 / 77,351 / 77,124 / 77,346 / 77,349 / 77,572 B**（sha16 18D3F5358D979A23 / 589DC9F5C7E0C2A6 / D26B9987C1239E9E / B50C95DD74713A67 / 715BBF4E69F2C39D / 5767F84FFEF174AE）· MD **26,709 / 26,709 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 19B2BA09D6B793DF / 667E535247F0F618 / 981DFC9BB264EDAC / AB01F1FF40DE0EEB / 2E72FF0A08C032C7 / 7BC4CE7FACBB6F46）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1397 ⇒ **y1370–1389 × x259–526** · H=1486 ⇒ **y1459–1478 × x259–526** · H=1537 ⇒ **y1510–1529 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：150 格名单（144 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e134/reachable-grid-e134-final.json` **EXIT 0**（**53,407 B** / 3250 行 / sha16 `0EFAFEA728869B05` · generatedAt 2027-01-01T04:34:03.200Z）· 可达格总数 **256** · matched **150** · **remainingCount 106** · `unmatched []` · `invalid []` ⇒ 已测 **144 → 150**、未测 **112 → 106**；已测高度 **72 → 75**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1400·1418·1435·1437·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1500·1514·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **75** · **单侧缺口 0**；全新高度未测 **56 → 53**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **106** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 3 / 5）。详见 docs/ecommerce-integration/ec-134-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `15715f0`（2 文件：`docs/ecommerce-integration/ec-134-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c80107d`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 3/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e134-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E135 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E135 --stage-ordinal=356`（E134 闭合后条件② 预期 4 / 5 ⇒ 未达阈值，仍以探针实跑输出为准）；视觉审计可继续**全新高度第十九批六格**（从 `C:/Temp/ecclaw-verify/e134/reachable-grid-e134-final.json` 盘上反推）。

## 九十六、全新高度第十九批六格（2520/2522 × 1398 / 1451 / 1535）+ 余额 150 → 156（E135）

> 日期：2027-01-01 · 批次：E135 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e134-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十七

- **为什么有这一节**：E134 交接卡 §九 —— E135 = 全新高度第十九批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E135 --stage-ordinal=356 --json=C:/Temp/ecclaw-verify/e135/l1-stage-count-e135.json` ⇒ **EXIT 0**（**4,755 B** / 209 行 / sha16 `5213F48AE04BBFA6` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T05:38:54.459Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **4 / 5**（`closed_count=3` + `in_flight_count=1`〔E135〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十九批）**：盘上 `C:/Temp/ecclaw-verify/e134/reachable-grid-e134-final.json` 反推 ⇒ 已测 150 / 未测 106 / 可达高度 128 / 已测高度 75 / 未测高度 53（midIndex 26）/ 单侧缺口 0；选题规则（`candidates135.json` · `pick135.cjs`）= 选题 = 最低未测 **1398**（v799）· 未测中位 **1451**（v829）· 最高未测 **1535**（v877）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 420 s 硬超时）**：RUN A 2520x1398（视口 1440x799） · RUN B 2522x1398（视口 1441x799） · RUN C 2520x1451（视口 1440x829） · RUN D 2522x1451（视口 1441x829） · RUN E 2520x1535（视口 1440x877） · RUN F 2522x1535（视口 1441x877） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 277.8 / 373.9 / 365.2 / 387.5 / 300.7 / 307.1 s · JSON 265.146 / 367.616 / 361.402 / 380.537 / 288.571 / 294.772 s · 六格 `attempt` A=a3 / B=a1 / C=a1 / D=a2 / E=a1 / F=a1（A 格 第 1 次 420 s 硬超时、第 2 次 420 s 硬超时、第 3 次 exit=0；D 格 第 1 次 exit=1、第 2 次 exit=0） · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1398** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1398 ⇒ **y1371–1390 × x259–526** · H=1451 ⇒ **y1424–1443 × x259–526** · H=1535 ⇒ **y1508–1527 × x259–526**）· `diffContent` **14 / 14 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **0 / 0 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **2 / 2 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **75,584 / 75,805 / 77,125 / 77,348 / 77,343 / 77,564 B**（sha16 121AFFDD12C346E6 / 7946ECFC15495405 / 7FBE68985DD2D379 / A6BC4A0C7326D698 / A229498FC6EF22CE / BC04F39E4650EC35）· MD **25,134 / 25,134 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 24F57AC7364302B4 / 542F850555772E34 / 86B1195855F4AA36 / 138B86D218E0C06E / 50874631B0C6365C / 03AC007752787833）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1398 ⇒ **y1371–1390 × x259–526** · H=1451 ⇒ **y1424–1443 × x259–526** · H=1535 ⇒ **y1508–1527 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：156 格名单（150 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e135/reachable-grid-e135-final.json` **EXIT 0**（**53,083 B** / 3226 行 / sha16 `F6FE647F566A4C16` · generatedAt 2027-01-01T06:47:17.794Z）· 可达格总数 **256** · matched **156** · **remainingCount 100** · `unmatched []` · `invalid []` ⇒ 已测 **150 → 156**、未测 **106 → 100**；已测高度 **75 → 78**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1418·1435·1437·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1500·1514·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **78** · **单侧缺口 0**；全新高度未测 **53 → 50**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1398） · 掩膜逃逸合计 **4** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **100** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 4 / 5）。详见 docs/ecommerce-integration/ec-135-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `c1dc9bf`（2 文件：`docs/ecommerce-integration/ec-135-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c57e3ca`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 4 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e135-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E136 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E136 --stage-ordinal=357`（E135 闭合后条件② 预期 5 / 5 ⇒ **达阈值将触发 L1 全量**，务必以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十批六格**（从 `C:/Temp/ecclaw-verify/e135/reachable-grid-e135-final.json` 盘上反推）。

## 九十七、全新高度第二十批六格（2520/2522 × 1402 / 1488 / 1533）+ 余额 156 → 162 + L1 全量实跑登记（E136）

> 日期：2027-01-01 · 批次：E136 · 性质：**零产品代码改动验证轮 + L1 全量实跑轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e135-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十八

- **为什么有这一节**：E135 交接卡 §九 —— E136 = 全新高度第二十批六格 **+ 条件② 实测触发 ⇒ 必跑 L1 全量并登记**。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E136 --stage-ordinal=357 --json=C:/Temp/ecclaw-verify/e136/l1-stage-count-e136.json` ⇒ **EXIT 0**（**4,863 B** / 215 行 / sha16 `D114B6B7E271303F` · `verdict = TRIGGERED` · generated_at 2027-01-01T07:11:56.289Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **5 / 5**（`closed_count=4` + `in_flight_count=1`〔E136〕· threshold 5）⇒ `TRIGGERED` ⇒ **必跑 L1 全量 + 必登记** `docs/relay/l1-full-runs.json`（13 条 → 14 条）。
- **L1 全量实跑**：`node tools/run-gui-suites.cjs` ⇒ ****122 套 · PASS=3949 / FAIL=1 / SKIP=5****（EXIT 1 · 墙钟 4861 s · 跑批目录 `C:/Temp/ecclaw-verify/runs/2027-01-01T08-42-29-685Z-1221732`）· 登记后盘上回读 **4,012 B** / 147 行 / sha256 `7C39603B4E2BB6161B9E7AE5A343A6C50FA0154407728F2540B7C67EA6094649`。
- **差分判读（四栏）**：新增 新增红点 **0** 项（必须单跑复核 **1** 项） · 消失项见差分器输出 · 计数变化 PASS 3968→3949 / FAIL 1→1 / SKIP 5→5 · 红点归属 新增红点 **0** 项（差分器另列「必须单跑复核 **1** 项」）：`phase124-gui-e2e.cjs` 在 L1 跑批中记 `1/0 rc=1`（class=TRUE_RED · 相对 E131 基线 `20/0` 少 19 条 PASS · 失败断言未留存；跑批日志紧邻其后出现「!! REAL 实例 @9238 已掉线 → 重启」）→ 经跑批器单跑 `node tools/run-gui-suites.cjs phase124` 复核 ⇒ **20/0/0 rc=0 复现不能**（单跑目录 `C:/Temp/ecclaw-verify/runs/2027-01-01T10-07-46-248Z-1279372`）⇒ 判**间歇性跑批红点、非本轮引入**（本轮零产品代码改动 `src/**` / `electron/**` / `resources/**` 全未动）；FAIL=1 为既有噪声 `phase95-e2e.cjs` `560/1`（与 E131 基线同名同数 · 不必单跑）；SKIP 5 条与 E131 同口径（**SKIP ≠ 回归**）。
- **六格选题（全新高度第二十批）**：盘上 `C:/Temp/ecclaw-verify/e135/reachable-grid-e135-final.json` 反推 ⇒ 已测 156 / 未测 100 / 可达高度 128 / 已测高度 78 / 未测高度 50（midIndex 25）/ 单侧缺口 0；选题规则（`candidates136.json` · `pick136.cjs`）= 选题 = 最低未测 **1402**（v801）· 未测中位 **1488**（v850）· 最高未测 **1533**（v876）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 600 s 硬超时）**：RUN A 2520x1402（视口 1440x801） · RUN B 2522x1402（视口 1441x801） · RUN C 2520x1488（视口 1440x850） · RUN D 2522x1488（视口 1441x850） · RUN E 2520x1533（视口 1440x876） · RUN F 2522x1533（视口 1441x876） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 459.9 / 448.3 / 367.2 / 411.9 / 368.9 / 384.1 s · JSON 453.461 / 442.438 / 363.703 / 407.154 / 360.228 / 379.547 s · 六格 `attempt` A=a3 / B=a1 / C=a1 / D=a1 / E=a1 / F=a1（A 格 第 1 次 exit=1、第 2 次 exit=1、第 3 次 exit=0） · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 六格与期望**逐格相等**· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1402 ⇒ **y1375–1394 × x259–526** · H=1488 ⇒ **y1461–1480 × x259–526** · H=1533 ⇒ **y1506–1525 × x259–526**）· `diffContent` **10 / 10 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,125 / 77,346 / 77,350 / 77,572 / 77,105 / 77,327 B**（sha16 AF02403821552BFE / 9C5AFBC79C6A1047 / 44F33513071FAF36 / ECA03F1B984FFD0B / EDDF18F95947DFE7 / 0E2F9EE2B7F18EA9）· MD **26,710 / 26,710 / 26,710 / 26,711 / 26,710 / 26,711 B**（sha16 BBA2972A6543B1C1 / 6F337F21E725F703 / 2202A24ED862302A / A1ED058CFDD50BA4 / 0C9711EC688DA603 / 599743FE12A16E58）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1402 ⇒ **y1375–1394 × x259–526** · H=1488 ⇒ **y1461–1480 × x259–526** · H=1533 ⇒ **y1506–1525 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：162 格名单（156 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json` **EXIT 0**（**52,758 B** / 3202 行 / sha16 `33DE2E88390A966D` · generatedAt 2027-01-01T10:05:11.147Z）· 可达格总数 **256** · matched **162** · **remainingCount 94** · `unmatched []` · `invalid []` ⇒ 已测 **156 → 162**、未测 **100 → 94**；已测高度 **78 → 81**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1418·1435·1437·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1500·1514·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **81** · **单侧缺口 0**；全新高度未测 **50 → 47**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **94** 格仍未实测 · 本轮已跑 L1 全量并登记（`docs/relay/l1-full-runs.json` 13 条 → 14 条）。详见 docs/ecommerce-integration/ec-136-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `477f5ab`（2 文件：`docs/ecommerce-integration/ec-136-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `7013035`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（L1 登记追加 13 → 14 条））——本轮探针 **TRIGGERED**（条件② 5/5），已实跑 L1 全量（122 套 · 3949/1/5）并用 `tools/l1-record-run.cjs` 登记；差分无新增红点，另列「必须单跑复核 1 项」`phase124-gui-e2e.cjs`（跑批中记 1/0 rc=1）经跑批器单跑 ⇒ 20/0/0 rc=0 复现不能 ⇒ 判间歇性跑批红点、非本轮引入；FAIL=1 为既有噪声 `phase95-e2e.cjs` 560/1
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e136-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E137 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E137 --stage-ordinal=358`（E136 已实跑 L1 全量并登记 ⇒ 条件② 计数重新起算，以 E136 闭合后探针实跑输出为准）；视觉审计可继续**全新高度第二十一批六格**（从 `C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json` 盘上反推）。

## 九十八、全新高度第二十一批六格（2520/2522 × 1404 / 1449 / 1531）+ 余额 162 → 168（E137）

> 日期：2027-01-01 · 批次：E137 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e136-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百五十九

- **为什么有这一节**：E136 交接卡 §十 —— E137 = 全新高度第二十一批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E137 --stage-ordinal=358 --json=C:/Temp/ecclaw-verify/e137/l1-stage-count-e137.json` ⇒ **EXIT 0**（**4,587 B** / 198 行 / sha16 `778DAE6E71271440` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T11:08:18.541Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **1 / 5**（`closed_count=0` + `in_flight_count=1`〔E137〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第二十一批）**：盘上 `C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json` 反推 ⇒ 已测 162 / 未测 94 / 可达高度 128 / 已测高度 81 / 未测高度 47（midIndex 23）/ 单侧缺口 0；选题规则（`candidates137.json` · `pick137.cjs`）= 选题 = 最低未测 **1404**（v802）· 未测中位 **1449**（v828）· 最高未测 **1531**（v875）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 硬超时上限 600 / 900 s）**：RUN A 2520x1404（视口 1440x802） · RUN B 2522x1404（视口 1441x802） · RUN C 2520x1449（视口 1440x828） · RUN D 2522x1449（视口 1441x828） · RUN E 2520x1531（视口 1440x875） · RUN F 2522x1531（视口 1441x875） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 370.3 / 789.6 / 476.0 / 396.8 / 403.1 / 457.2 s · JSON 364.533 / 784.472 / 437.084 / 388.396 / 399.607 / 453.848 s · 六格 `attempt` A=a3 / B=a6 / C=a1 / D=a3 / E=a1 / F=a1（A 格 第 1 次 600 s 硬超时、第 2 次 600 s 硬超时、第 3 次 exit=0；B 格 第 1 次 600 s 硬超时、第 2 次 600 s 硬超时、第 3 次 900 s 硬超时、第 4 次 900 s 硬超时、第 5 次 900 s 硬超时、第 6 次 exit=0；D 格 第 1 次 exit=1、第 2 次 exit=1、第 3 次 exit=0） · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1531** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1404 ⇒ **y1377–1396 × x259–526** · H=1449 ⇒ **y1422–1441 × x259–526** · H=1531 ⇒ **y1504–1523 × x259–526**）· `diffContent` **10 / 10 / 10 / 10 / 14 / 14** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 0 / 0** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 2 / 2** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 231/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,134 / 77,359 / 76,888 / 77,108 / 75,803 / 76,025 B**（sha16 B1891DF604221A0C / 8E6F8BCE696BADA9 / D583ADFEDF933A7C / F0DEE78F30D2B8E5 / 2EC36184911EE8FA / 9F9FB66E4CD7C44A）· MD **26,709 / 26,711 / 26,710 / 26,710 / 25,135 / 25,136 B**（sha16 96166062BD5C1690 / D1753C6AF38444F7 / EA31AD155DBFA543 / 78BEDE7ECE7DFD7A / 39C1289112C7B706 / FE7BC4D4D6A2A7AE）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1404 ⇒ **y1377–1396 × x259–526** · H=1449 ⇒ **y1422–1441 × x259–526** · H=1531 ⇒ **y1504–1523 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：168 格名单（162 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json` **EXIT 0**（**52,434 B** / 3178 行 / sha16 `CF409E2AABE8B92E` · generatedAt 2027-01-01T15:23:02.019Z）· 可达格总数 **256** · matched **168** · **remainingCount 88** · `unmatched []` · `invalid []` ⇒ 已测 **162 → 168**、未测 **94 → 88**；已测高度 **81 → 84**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1404·1418·1435·1437·1449·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1500·1514·1531·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **84** · **单侧缺口 0**；全新高度未测 **47 → 44**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **执行异常与恢复（如实记录）**：本轮六格审计并非一次跑通，异常与恢复如实记录如下：① **首轮跑批**（`pipeline137.cjs audit` · 后台任务 `bg_5899b14d` · 约 19:00–20:39）期间宿主机器 CPU 96–99%（verysync / hipsdaemon / wmiprvse / weixin / 其他会话的 fluxlog、flutter_tester 等），`Get-CimInstance Win32_Process` 单次 **17–29 s**（E136 健康基线 11–15 s · `fixture-guard` 探测硬超时 20 s）⇒ A、B 各两次 600 s 超时（空产物）；D 两次 `exit=1`（内嵌 gui 自检 FAIL=2；根因＝A 格超时遗留的孤儿诱饵进程 PID 1325268 占 8898 端口 + WMI 慢）；E 在飞（约 20:30 起）被宿主终止、无 `runE.log`；原 `pipeline.log` 随任务被终止丢失（0 字节）。② **日志重建**：首轮 7 行按盘上目录 / 日志文件时间戳重建为 `pipeline-first.log`（头部注释注明「重建版 · 非进程直出」），并与 `resume137.log` 合并为 `pipeline.log`（15 行）。③ **恢复跑法**：`wait-resume137.cjs` 每 60 s 采样 CIM，连续 2 次 < 16000 ms 才启动（约等 17 min）；`resume137.cjs` 将单格硬超时放宽至 **900 s**（工具本身 `tools/fixture-guard.cjs` 的 20 s 探测超时**未改**），每格先清 `*e36-audit-*userdata*` 与 `*ecclaw-runner-selftest*` 残留 ⇒ A 第 3 次 exit=0（370.3 s）、D 第 3 次 exit=0（396.8 s）、E attempt 1 exit=0（403.1 s）、F attempt 1 exit=0（457.2 s）。④ **B 格**：`wait-runB137.cjs` 阈值达标后以 `resume137.cjs B --force` 启动，第 3 / 4 / 5 次仍 900 s 超时，第 6 次 exit=0（789.6 s · 22:57:18 → 23:10:22）；第 3 次曾在 21:46:25 产出 `ok=true` 报告并另存 `audit-2522x1404.good-2146`（30 文件）作旁证，但包装器该次仍记 TIMEOUT(900s)，**未**采用为取值产物——`facts-e137.json` 取值全部来自 `exit=0` 的末次 attempt。⑤ **门禁 gui 首跑异常与重跑**：23:13:04–23:20:15（431.1 s · exit=1）同样受高负载影响——`T17④` 4 条 FAIL（`spawnSync powershell.exe ETIMEDOUT` · 属主探测 fail-closed）⇒ CPU 回落至 57% 后重跑 `tools/run-gui-suites-selftest.cjs` ⇒ **PASS 245 / FAIL 0**（exit=0 · 101.0 s；首跑日志备份 `gate-gui.run1.log`，重跑记录追加进 `gates-stage.out.log`）。⑥ **未改项**：`tools/fixture-guard.cjs` 未改 · `docs/relay/l1-full-runs.json` 未改（仍 14 条，末条 E136）· `src/**` / `electron/**` / `resources/**` 未动。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1531） · 掩膜逃逸合计 **4** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **88** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 1 / 5）。详见 docs/ecommerce-integration/ec-137-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `e576d11`（2 文件：`docs/ecommerce-integration/ec-137-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `37d56d3`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 1 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`（仍 14 条，末条 E136）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e137-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E138 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E138 --stage-ordinal=359`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E137 闭合后条件② 预期 2 / 5，以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十二批六格**（从 `C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json` 盘上反推）。

## 九十九、全新高度第二十二批六格（2520/2522 × 1405 / 1489 / 1530）+ 余额 168 → 174（E138）

> 日期：2027-01-01 · 批次：E138 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e137-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百六十

- **为什么有这一节**：E137 交接卡 §十 —— E138 = 全新高度第二十二批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E138 --stage-ordinal=359 --json=C:/Temp/ecclaw-verify/e138/l1-stage-count-e138.json` ⇒ **EXIT 0**（**4,704 B** / 205 行 / sha16 `CD0FA8A933EBA946` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T15:36:36.235Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **2 / 5**（`closed_count=1` + `in_flight_count=1`〔E138〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第二十二批）**：盘上 `C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json` 反推 ⇒ 已测 168 / 未测 88 / 可达高度 128 / 已测高度 84 / 未测高度 44（midIndex 22）/ 单侧缺口 0；选题规则（`candidates138.json` · `pick138.cjs`）= 选题 = 最低未测 **1405**（v803）· 未测中位 **1489**（v851）· 最高未测 **1530**（v874）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 硬超时上限 900 s）**：RUN A 2520x1405（视口 1440x803） · RUN B 2522x1405（视口 1441x803） · RUN C 2520x1489（视口 1440x851） · RUN D 2522x1489（视口 1441x851） · RUN E 2520x1530（视口 1440x874） · RUN F 2522x1530（视口 1441x874） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 189.3 / 185.5 / 186.1 / 184.9 / 188.1 / 185.4 s · JSON 171.773 / 167.869 / 168.807 / 167.342 / 170.677 / 168.819 s · 六格 `attempt` A=a2 / B=a1 / C=a1 / D=a1 / E=a1 / F=a1（A 格 第 1 次 900 s 硬超时、第 2 次 exit=0） · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1405 / 1489** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1405 ⇒ **y1378–1397 × x259–526** · H=1489 ⇒ **y1462–1481 × x259–526** · H=1530 ⇒ **y1503–1522 × x259–526**）· `diffContent` **14 / 14 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **0 / 0 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **2 / 2 / 2 / 2 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **75,579 / 75,797 / 75,792 / 76,015 / 77,349 / 77,565 B**（sha16 C75AB218FF754D0E / C379DD3011AC8E13 / 1745A6196060E79E / FB7F06D67B3C582A / BBCE3505F3CF29A5 / 2976741D5F207E80）· MD **25,134 / 25,134 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 8AB089DEF9976D4F / A01D0BADD637F75A / 95C5590A7EA61D86 / 508D7A2500918C7F / E05CF3020B1D8273 / 3A6AF580774B0DBE）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1405 ⇒ **y1378–1397 × x259–526** · H=1489 ⇒ **y1462–1481 × x259–526** · H=1530 ⇒ **y1503–1522 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：174 格名单（168 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json` **EXIT 0**（**52,110 B** / 3154 行 / sha16 `92B28AB27F5CD2D7` · generatedAt 2027-01-02T02:28:23.379Z）· 可达格总数 **256** · matched **174** · **remainingCount 82** · `unmatched []` · `invalid []` ⇒ 已测 **168 → 174**、未测 **88 → 82**；已测高度 **84 → 87**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1404·1405·1418·1435·1437·1449·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1489·1500·1514·1530·1531·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **87** · **单侧缺口 0**；全新高度未测 **44 → 41**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 自测结果:PASS 53 / FAIL 0 · 新增可达性 === 自测结果:PASS 99 / FAIL 0 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 === 自测结果：PASS 245 / FAIL 0 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 自测结果：PASS 35 / FAIL 0 · L1 探针自测 === 110 PASS / 0 FAIL === · 登记工具 === 56 PASS / 0 FAIL === · 差分器 === 自测结果：PASS 198 / FAIL 0 · relay-capture-encoding === 自测结果：PASS 237 / FAIL 0 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **执行异常与恢复（如实记录）**：本轮六格审计如实记录如下：① **首轮阻断（2027-01-01 23:36 起 · 前一会话）**：宿主机 `WmiPrvSE` 持续空转、CPU 空闲率 0–10%，任意 WMI 查询 23.8–36.8 s ⇒ 超过 `tools/fixture-guard.cjs` 硬编码的 20 s 探测超时；A 格 attempt1 900 s 硬超时、attempt2 exit=1（内嵌 gui 242 PASS / 3 FAIL · `baselineMatch=false`，失败产物保留 `audit-2520x1405.attempt2/` · 前次 attempt2 因 driver 被强杀未写入 `resume138.log`），重启 Winmgmt 无效 ⇒ 按家规写阻断交接卡停下，未伪造任何读数。② **恢复复测（2027-01-02）**：机器于 2027-01-02 08:03:22 重启；本会话按续跑判据复测：`os.cpus()` 3 s 空闲率 **84.5%**（>30%）· `Get-CimInstance Win32_Process -Filter "ProcessId=4"` **288.7 ms**（<5,000 ms）· `probe-owner.cjs` **483 ms**（<3 s）⇒ 判据全过（取证 `recovery-check.log`）⇒ 归档失败目录后以 `resume138.cjs A B C D E F`（单格 900 s 硬超时、每格先清残留）顺序重跑（`resume138.cjs` 按已落盘日志把 A 格续跑记为 attempt=2），六格结果见 §4.1 与 `pipeline.log`。③ **未改项**：`tools/fixture-guard.cjs` 未改 · `docs/relay/l1-full-runs.json` 未改（仍 14 条，末条 E136）· `src/**` / `electron/**` / `resources/**` 未动。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **4**（高度 1405 / 1489） · 掩膜逃逸合计 **8** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **82** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 2 / 5）。详见 docs/ecommerce-integration/ec-138-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `ffd1866`（2 文件：`docs/ecommerce-integration/ec-138-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c426ba9`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 2 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`（仍 14 条，末条 E136）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e138-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E139 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E139 --stage-ordinal=360`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E138 闭合后条件② 预期 3 / 5，以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十三批六格**（从 `C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json` 盘上反推）。

## 一百、全新高度第二十三批六格（2520/2522 × 1407 / 1447 / 1528）+ 余额 174 → 180（E139）

> 日期：2027-01-02 · 批次：E139 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e138-2027-01-01.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百六十一

- **为什么有这一节**：E138 交接卡 §十 —— E139 = 全新高度第二十三批六格（探针未触发 L1 条件 ⇒ 不跑 L1 全量、不登记）。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E139 --stage-ordinal=360 --json=C:/Temp/ecclaw-verify/e139/l1-stage-count-e139.json` ⇒ **EXIT 0**（**4,817 B** / 211 行 / sha16 `13703153902B7965` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-02T02:34:03.880Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **3 / 5**（`closed_count=2` + `in_flight_count=1`〔E139〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 本阶段按 L0 受影响族即可（零源码改动 ⇒ 无 L0 受影响族）· 不跑 L1 全量、不改 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第二十三批）**：盘上 `C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json` 反推 ⇒ 已测 174 / 未测 82 / 可达高度 128 / 已测高度 87 / 未测高度 41（midIndex 20）/ 单侧缺口 0；选题规则（`candidates139.json` · `pick139.cjs`）= 选题 = 最低未测 **1407**（v804）· 未测中位 **1447**（v827）· 最高未测 **1528**（v873）× 两宽 2520 / 2522⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端（顺序 · 每格清残留 + 600 s 硬超时）**：RUN A 2520x1407（视口 1440x804） · RUN B 2522x1407（视口 1441x804） · RUN C 2520x1447（视口 1440x827） · RUN D 2522x1447（视口 1441x827） · RUN E 2520x1528（视口 1440x873） · RUN F 2522x1528（视口 1441x873） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 194.5 / 194.7 / 186.8 / 186.4 / 193.0 / 203.4 s · JSON 177.504 / 177.147 / 169.246 / 169.320 / 176.504 / 188.261 s · 六格 `attempt=1` × 6 · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true`）· `expectedPngFromInner` 存在 1 px 差（**1447** 两格）· `heightClamped` false / false / false / false / false / false · 截图各 **28 张全中** · 锚定矩形与 E62 公式一致（H=1407 ⇒ **y1380–1399 × x259–526** · H=1447 ⇒ **y1420–1439 × x259–526** · H=1528 ⇒ **y1501–1520 × x259–526**）· `diffContent` **10 / 10 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 2 / 2 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **76,882 / 77,101 / 75,578 / 75,800 / 77,338 / 77,557 B**（sha16 66DBE78B72653385 / A0D409141524FCB6 / 44714626BED5B1BD / 269BB1BF984C31E3 / B847B0434B9CBCC5 / DA81E7E7CEFDE69F）· MD **26,709 / 26,709 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 6B5B72B98B8A238F / 3265D40AE570C851 / 7F8DDF8B8E9CC24F / 943F02DC76C80AF1 / 745F430FDB631AA7 / D01E3D1612E22B1D）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1407 ⇒ **y1380–1399 × x259–526** · H=1447 ⇒ **y1420–1439 × x259–526** · H=1528 ⇒ **y1501–1520 × x259–526** ⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **余额更新（实跑复核）**：180 格名单（174 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e139/reachable-grid-e139-final.json` **EXIT 0**（**51,786 B** / 3130 行 / sha16 `F849C940794BE8E3` · generatedAt 2027-01-02T02:58:07.366Z）· 可达格总数 **256** · matched **180** · **remainingCount 76** · `unmatched []` · `invalid []` ⇒ 已测 **174 → 180**、未测 **82 → 76**；已测高度 **87 → 90**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1404·1405·1407·1418·1435·1437·1447·1449·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1489·1500·1514·1528·1530·1531·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **90** · **单侧缺口 0**；全新高度未测 **41 → 38**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 自测结果:PASS 53 / FAIL 0 · 新增可达性 === 自测结果:PASS 99 / FAIL 0 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 === 自测结果：PASS 245 / FAIL 0 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 自测结果：PASS 35 / FAIL 0 · L1 探针自测 === 110 PASS / 0 FAIL === · 登记工具 === 56 PASS / 0 FAIL === · 差分器 === 自测结果：PASS 198 / FAIL 0 · relay-capture-encoding === 自测结果：PASS 237 / FAIL 0 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **执行异常与恢复（如实记录）**：本轮六格审计**一次通过**（A–F 全部 `attempt=1` · `exit=0` · `leftoverKilled=0`，无超时、无重试；详见 `resume139.log` / `pipeline.log`）。开工前负载三判据全过：`os.cpus()` 3 s 空闲率 **76.4%**（>30%）· `Get-CimInstance Win32_Process -Filter "ProcessId=4"` **320 ms**（<5,000 ms）· `probe-owner.cjs` **400 ms**（<3 s）。未改项：`tools/fixture-guard.cjs` 未改 · `docs/relay/l1-full-runs.json` 未改（仍 14 条，末条 E136）· `src/**` / `electron/**` / `resources/**` 未动。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1447） · 掩膜逃逸合计 **4** 条。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **76** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 3 / 5）。详见 docs/ecommerce-integration/ec-139-report.md。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `8036261`（2 文件：`docs/ecommerce-integration/ec-139-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `8b03027`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 3 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`（仍 14 条，末条 E136）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e139-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E140 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E140 --stage-ordinal=361`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E139 闭合后条件② 预期 4 / 5，以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十四批六格**（从 `C:/Temp/ecclaw-verify/e139/reachable-grid-e139-final.json` 盘上反推）。

## 一百零一、全新高度第二十四批六格（2520/2522 × 1409 / 1491 / 1526）+ 余额 180 → 186 · L1 全量实跑登记（E141）

> 日期：2027-01-02 · 批次：E141 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-dabi-optional-pkg-e140-2027-01-02.md`（E140）· 登记：`docs/relay/c46-gate-baseline.md` §一百六十四

- **为什么有这一节**：E140 交接卡承接 —— 达比主线挂起等外部输入 ⇒ 回电商视觉审计「全新高度第二十四批六格」；探针 `TRIGGERED` ⇒ 同时补齐 L1 全量实跑与登记。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E141 --stage-ordinal=362 --json=C:/Temp/ecclaw-verify/e141/l1-stage-count-e141.json` ⇒ **EXIT 0**（**5,032 B** / 216 行 / sha16 `BAF22459CCDA2420` · `verdict = TRIGGERED` · generated_at 2027-01-02T09:20:03.929Z）⇒ 条件① **changed=3**（`electron/main/index.ts` · `electron/preload/index.ts` · `electron/shared/types.ts` · triggered=是 · 命中 E140 同日提交 `525c7ee`）· 条件② **1 / 5**（`closed_count=0` + `in_flight_count=1`〔E141〕· threshold 5）· **假阳根因**：E140 的契约改动在其 L1 实跑（2027-01-02 06:55:54Z）前已在工作树并已实跑覆盖，E140 于同日 16:43:08 +08 提交 ⇒ 探针按日期 `--since=2027-01-02` 计入同日稍晚提交；按家规以探针输出为准 ⇒ 照跑 L1 全量并登记（不改探针工具）。
- **六格选题（全新高度第二十四批）**：盘上 `C:/Temp/ecclaw-verify/e139/reachable-grid-e139-final.json` 反推 ⇒ 已测 180 / 未测 76 / 可达高度 128 / 已测高度 90 / 未测高度 38（midIndex 19）/ 单侧缺口 0；规则（`candidates141.json` · `pick141.cjs`）= 最低未测 **1409**（v805）· 未测中位 **1491**（v852）· 最高未测 **1526**（v872）× 两宽 2520 / 2522 ⇒ 六格：A 2520×1409 · B 2522×1409 · C 2520×1491 · D 2522×1491 · E 2520×1526 · F 2522×1526。
- **六格端到端（顺序 · 每格清残留 + 900 s 硬超时）**：A 2520×1409（视口 1440×805）· B 2522×1409（视口 1441×805）· C 2520×1491（视口 1440×852）· D 2522×1491（视口 1441×852）· E 2520×1526（视口 1440×872）· F 2522×1526（视口 1441×872） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 223.7 / 199.3 / 198.0 / 208.3 / 210.1 / 194.3 s · JSON 207.253 / 182.259 / 181.920 / 192.413 / 192.960 / 177.224 s · 六格 `attempt=1` × 6 · `leftoverKilled=0` · 无超时无重试）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true` · `widthClamped=false` · `heightClamped=false` · `consistent=true`）· `expectedPngFromInner` 与期望逐格相等（**1 px 差格数 0**）· 截图各 **28 张全中**（14 干净态 + 14 有数据态）· 锚定矩形（E62 公式 `y = 1330 + (H − 1357)` · x 恒 259–526）逐格命中：H=1409 ⇒ **y1382–1401** · H=1491 ⇒ **y1464–1483** · H=1526 ⇒ **y1499–1518** · 主掩膜 adapted 12 / scanned 12 / escaped 0 / fallback 0（每格）· `noiseMask` 每格 **1 条逃逸**（`page-packages.png` · `compareCleanVsData` · 内容区右缘 x≈2498–2516 · outsidePixels 278/278/299/299/310/310）· `diffContent` 11 ×6 · `diffStatusBarNoise` 2 ×6 · `dataVsRef` geometryMismatch=true · downgraded=true · diffContent 0 · 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 · baselineMatch=true · JSON 77,739 / 77,960 / 77,717 / 77,938 / 77,720 / 77,941 B（sha16 D573DEAEDA066F4E / B18970B3BB98194A / 445F871AE883C22F / E82C3DD1FEADC1BB / 5D3F4B4E30211BF0 / 0E3806669A6A3ABA）· MD 27,171 / 27,171 / 27,172 / 27,172 / 27,172 / 27,172 B（sha16 988400ED2301C222 / 5F11C05A429A61C8 / 0EFFC29C6C9CA8DA / D42784C07088F6AA / 094A607928CC83FD / 48E814E37C7A1082）· U+FFFD 0。
- **余额更新（实跑复核）**：180 格名单（174 + 6）⇒ `node tools/reachable-grid.cjs --measured=… --json=C:/Temp/ecclaw-verify/e141/reachable-grid-e141-final.json` **EXIT 0**（**51,462 B** / 3106 行 / sha16 `D3F6B2A60103A9BD` · generatedAt 2027-01-02T09:44:14.472Z）· 可达格总数 **256** · matched **186** · **remainingCount 70** · `unmatched []` · `invalid []` ⇒ 已测 **180 → 186**、未测 **76 → 70**；已测高度 **90 → 93**（新增 1409 · 1491 · 1526）；全新高度未测 **38 → 35**（1411 · 1412 · 1414 · 1416 · 1419 · 1421 · 1423 · 1425 · 1426 · 1428 · 1430 · 1432 · 1433 · 1439 · 1440 · 1442 · 1444 · 1446 · 1493 · 1495 · 1496 · 1498 · 1502 · 1503 · 1505 · 1507 · 1509 · 1510 · 1512 · 1516 · 1517 · 1519 · 1521 · 1523 · 1524）· 同高度双宽对 **93** · 单侧缺口 0。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、无基线变更登记；**十四项门禁**（第 14 项护栏自测基线 37 个用例，沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 PASS=245 FAIL=0 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 === 全部通过（末行「参数不完整：缺 --stage-ordinal=<阶段序>」为自测负例形态，exit=0）· 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **执行异常与恢复（如实记录）**：本轮六格审计**一次通过**（A–F 全部 `attempt=1` · `exit=0` · `leftoverKilled=0`，无超时、无重试；详见 `resume141.log`）；900 s 硬超时 + 每格清残留；跑批窗口 17:23–17:44（+08）。未改项：`tools/fixture-guard.cjs` 未改 · `tools/l1-stage-count.cjs` 未改 · `src/**` / `electron/**` / `resources/**` 未动。
- **L1 全量（探针 `TRIGGERED`）**：`node tools/run-gui-suites.cjs --l1-stage=E141 --l1-stage-ordinal=362` ⇒ **122 套 / PASS 3981 / FAIL 0 / SKIP 5**（上轮 E140：122 套 / 3976 / 5 / 5）· 零断言套件 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 ⇒ 跑批器自动追加登记 `docs/relay/l1-full-runs.json`（15 → **16 条**，末条 E141 / 序 362 / 122 套 / 3981-0-5）；summary `C:\Temp\ecclaw-verify\runs\2027-01-02T09-46-59-249Z-713788\gui-summary.txt`；差分四栏：新增红点 **0** · 红点自愈 1（`agent-guard-e2e.cjs` 2/5 → 7/0）· 计数变化 PASS +5（3976 → 3981）· 需单跑复核 0 项。详见 `docs/ecommerce-integration/ec-141-report.md`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0** · 主掩膜逃逸 **0** · `noiseMask` 逃逸合计 **6** 条（每格 1 条 · `page-packages.png` 右缘 x≈2498–2516）。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **70** 格仍未实测。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `5d52788`（2 文件：`docs/ecommerce-integration/ec-141-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `dc8983e`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——本轮探针 **TRIGGERED**（条件① 共享契约三文件自 2027-01-02 起改动（E140 同日提交 `525c7ee` 被计入）· 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 16 条，末条 E141 · 序 362 · 2027-01-02 · 122 套 3981/0/5）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件；`docs/relay/l1-full-runs.json` 无占位符）
  - `handoff-ecclaw-ecommerce-e141-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E142 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E142 --stage-ordinal=363`（E141 已实跑 L1 全量并登记 ⇒ 条件② 自 E141 起重新起算；注意条件① 同日口径 —— 若 E142 仍在 2027-01-02 开工，`--since=2027-01-02` 会继续把 E140 的契约提交 `525c7ee` 计入 ⇒ 探针仍报 TRIGGERED，须按探针跑 L1 并登记，或跨日后自然消解）；视觉审计可继续**全新高度第二十五批六格**（从 `C:/Temp/ecclaw-verify/e141/reachable-grid-e141-final.json` 盘上反推）。

## 一百零二、全新高度第二十五批六格（2520/2522 × 1411 / 1446 / 1524）+ 余额 186 → 192 · L1 全量实跑登记（E142）

> 日期：2027-01-02 · 批次：E142 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：`handoff-ecclaw-ecommerce-e141-2027-01-02.md`（E141）· 登记：`docs/relay/c46-gate-baseline.md` §一百六十五

- **为什么有这一节**：E141 交接卡承接 —— 达比主线挂起等外部输入 ⇒ 回电商视觉审计「全新高度第二十五批六格」；探针 `TRIGGERED` ⇒ 同时补齐 L1 全量实跑与登记。
- **开工判定**：`node tools/l1-stage-count.cjs --stage=E142 --stage-ordinal=363 --json=C:/Temp/ecclaw-verify/e142/l1-stage-count-e142.json` ⇒ **EXIT 0**（**5,187 B** / 224 行 / sha16 `5E3D2CAC294DBCB6` · `verdict = TRIGGERED` · generated_at 2027-01-02T11:33:13.398Z）⇒ 条件① **changed=3**（`electron/main/index.ts` · `electron/preload/index.ts` · `electron/shared/types.ts` · triggered=是 · 命中 E140 同日提交 `525c7ee`）· 条件② **1 / 5**（`closed_count=0` + `in_flight_count=1`〔E142〕· threshold 5）· **假阳根因**：E140 的契约改动在其 L1 实跑（2027-01-02 06:55:54Z）前已在工作树并已实跑覆盖，E140 于同日 16:43:08 +08 提交 ⇒ 探针按日期 `--since=2027-01-02` 计入同日稍晚提交；按家规以探针输出为准 ⇒ 照跑 L1 全量并登记（不改探针工具）。
- **六格选题（全新高度第二十五批）**：盘上 `C:/Temp/ecclaw-verify/e141/reachable-grid-e141-final.json` 反推 ⇒ 已测 186 / 未测 70 / 可达高度 128 / 已测高度 93 / 未测高度 35（midIndex 17）/ 单侧缺口 0；规则（`candidates142.json` · `pick142.cjs`）= 最低未测 **1411**（v806）· 未测中位 **1446**（v826）· 最高未测 **1524**（v871）× 两宽 2520 / 2522 ⇒ 六格：A 2520×1411 · B 2522×1411 · C 2520×1446 · D 2522×1446 · E 2520×1524 · F 2522×1524。
- **六格端到端（顺序 · 每格清残留 + 900 s 硬超时）**：A 2520×1411（视口 1440×806）· B 2522×1411（视口 1441×806）· C 2520×1446（视口 1440×826）· D 2522×1446（视口 1441×826）· E 2520×1524（视口 1440×871）· F 2522×1524（视口 1441×871） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 202.5 / 196.1 / 192.4 / 190.6 / 201.1 / 195.9 s · JSON 185.473 / 178.777 / 174.894 / 174.045 / 183.787 / 178.671 s · 六格 `attempt=1` × 6 · `leftoverKilled=0` · 无超时无重试）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · `pngMatch=true` · `widthClamped=false` · `heightClamped=false` · `consistent=true`）· `expectedPngFromInner` 1 px 差格数 **2**（E 2520×1525、F 2522×1525 vs 期望 PNG 2520×1524 / 2522×1524，`pngMatch=true`）· 截图各 **28 张全中**（14 干净态 + 14 有数据态）· 锚定矩形（E62 公式 `y = 1330 + (H − 1357)` · x 恒 259–526）逐格命中：H=1411 ⇒ **y1384–1403** · H=1446 ⇒ **y1419–1438** · H=1524 ⇒ **y1497–1516** · 主掩膜 adapted 12 / scanned 12 / escaped 0 / fallback 0（每格）· `noiseMask` 每格 scanned 2 / adapted 2 / fallback 0 · 逃逸 A–D 各 1 条（`page-packages.png` · 内容区右缘 x≈2499–2516 · outsidePixels 278/278/294/294）· E、F 各 2 条（`page-packages.png` 右缘延伸至下缘 y1517 · outsidePixels 337/337 + `page-desktop.png` 下缘 y1517 × x268–299 · outsidePixels 11/11）· `cleanVsData` A–D `diffContent` 11 · `diffStatusBarNoise` 2；E、F `diffContent` 14 · `diffStatusBarNoise` 0 · `dataVsRef` geometryMismatch=true · downgraded=true · diffContent 0 · 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 · baselineMatch=true · JSON 77,749 / 77,970 / 77,750 / 77,971 / 75,606 / 75,827 B（sha16 22EC2D12F9F2C9AC / E6E4B75DFE30235B / C74FA4F171E06004 / DDF29CDCD4D51C46 / 4B870FABDBBBC688 / FE3A9A84FFD778F5）· MD 27,171 / 27,171 / 27,172 / 27,172 / 25,138 / 25,138 B（sha16 C68D190A8FD49A6A / 6BB3957421FB3DC1 / 9069DA3AC3CDAE1C / 660E33B9F10BC3C6 / BC9E044883806AC9 / CDBD7532737CB6A1）· U+FFFD 0。
- **余额更新（实跑复核）**：186 格名单（180 + 6）⇒ `node tools/reachable-grid.cjs --measured=… --json=C:/Temp/ecclaw-verify/e142/reachable-grid-e142-final.json` **EXIT 0**（**51,138 B** / 3082 行 / sha16 `316A5FB4FE1C5BC5` · generatedAt 2027-01-02T11:56:57.244Z）· 可达格总数 **256** · matched **192** · **remainingCount 64** · `unmatched []` · `invalid []` ⇒ 已测 **186 → 192**、未测 **70 → 64**；已测高度 **93 → 96**（新增 1411 · 1446 · 1524）；全新高度未测 **35 → 32**（1412 · 1414 · 1416 · 1419 · 1421 · 1423 · 1425 · 1426 · 1428 · 1430 · 1432 · 1433 · 1439 · 1440 · 1442 · 1444 · 1493 · 1495 · 1496 · 1498 · 1502 · 1503 · 1505 · 1507 · 1509 · 1510 · 1512 · 1516 · 1517 · 1519 · 1521 · 1523）· 同高度双宽对 **96** · 单侧缺口 0。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、无基线变更登记；**十四项门禁**（第 14 项护栏自测基线 37 个用例，沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 PASS=245 FAIL=0 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 === 全部通过（末行「参数不完整：缺 --stage-ordinal=<阶段序>」为自测负例形态，exit=0）· 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **执行异常与恢复（如实记录）**：本轮六格审计**一次通过**（A–F 全部 `attempt=1` · `exit=0` · `leftoverKilled=0`，无超时、无重试；详见 `resume142.log`）；900 s 硬超时 + 每格清残留；跑批窗口 19:34–19:54（+08）。未改项：`tools/fixture-guard.cjs` 未改 · `tools/l1-stage-count.cjs` 未改 · `src/**` / `electron/**` / `resources/**` 未动。
- **L1 全量（探针 `TRIGGERED`）**：`node tools/run-gui-suites.cjs --l1-stage=E142 --l1-stage-ordinal=363` ⇒ **122 套 / PASS 3981 / FAIL 0 / SKIP 5**（上轮 E141：122 套 / 3981 / 0 / 5）· 零断言套件 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 ⇒ 跑批器自动追加登记 `docs/relay/l1-full-runs.json`（16 → **17 条**，末条 E142 / 序 363 / 122 套 / 3981-0-5）；summary `C:/Temp/ecclaw-verify/runs/2027-01-02T11-57-03-554Z-754496/gui-summary.txt`；窗口 19:57:03 → 20:34:34（约 37 分 31 秒）；差分四栏：新增红点 **0** · 红点自愈 0 · 计数变化 ±0（PASS 3981 → 3981）· 需单跑复核 0 项。详见 `docs/ecommerce-integration/ec-142-report.md`。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（E、F）· 主掩膜逃逸 **0** · `noiseMask` 逃逸合计 **8** 条（A–D 各 1 条 `page-packages.png` 右缘 x≈2499–2516；E、F 各 2 条，另含 `page-desktop.png` 下缘 y1517 × x268–299 共 11 px）。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改探针工具 · 未改窗口 / 显示设置 · 未改历史台账条目（只追加）· 家族其余 **64** 格仍未实测。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `8b507fe`（2 文件：`docs/ecommerce-integration/ec-142-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `4502108`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——本轮探针 **TRIGGERED**（条件① 共享契约三文件自 2027-01-02 起改动（E140 同日提交 `525c7ee` 被计入）· 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 17 条，末条 E142 · 序 363 · 2027-01-02 · 122 套 3981/0/5）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件；`docs/relay/l1-full-runs.json` 无占位符）
  - `handoff-ecclaw-ecommerce-e142-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E143 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E143 --stage-ordinal=364`（E142 已实跑 L1 全量并登记 ⇒ 条件② 自 E142 起重新起算；注意条件① 同日口径 —— 若 E143 仍在 2027-01-02 开工，`--since=2027-01-02` 会继续把 E140 的契约提交 `525c7ee` 计入 ⇒ 探针仍报 TRIGGERED，须按探针跑 L1 并登记，或跨日后自然消解）；视觉审计可继续**全新高度第二十六批六格**（从 `C:/Temp/ecclaw-verify/e142/reachable-grid-e142-final.json` 盘上反推）。

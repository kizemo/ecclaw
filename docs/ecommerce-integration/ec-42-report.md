# E42 执行报告 · 几何漂移降级提示（六条对照显式记几何 + 不一致降级提示）

- 日期：2026-12-26
- 承接：`handoff-ecclaw-ecommerce-e41-2026-12-26.md` §七 第 1 条「窗口几何漂移口径（推荐先做工具侧、零产品改动）」
- 红线：零产品代码改动（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · 零新增 GUI 套件（122 恒等）· 零字面量 PS 捕获 · 运行期产物只写 `C:\Temp\ecclaw-verify\` · GUI 走私有虚拟桌面（铁律 15）· 未获逐文件点名不 commit / push · `handoff-*.md` 不入库 · 接力 prompt 会话内直出不落盘。

---

## 一、目标

E41 暴露一个口径级问题：**窗口几何跨轮会漂移**（E39 / E40 为 2522×1518，E41 为 2520×1577）⇒
跨轮 sha256 对照全 diff 主因是几何而非内容，但报告里只有「图像像素尺寸」一行，靠人自己看。

本轮（E42）按 E41 交接卡 §七 第 1 条做**工具侧、零产品改动**的解法：

1. 六条逐张 sha256 对照（页面 3 + 交互 3）的 JSON 结果里显式记「本轮 vs 对照」两侧 PNG 几何
   （`geometryA` / `geometryB`，`[{size,count}]` 按尺寸升序）；
2. 两侧尺寸集合串不等且都非空 ⇒ `geometryMismatch: true` / `downgraded: true`，并把该对照的 diff
   按「几何变了（`diffGeometryChanged`）/ 同几何（`diffGeometrySame`）」分类；
3. 报告 Markdown 六条对照行尾与「图像像素尺寸」行后追加「⚠ 几何不一致降级提示」块，stdout 摘要同步；
4. **只提示、不写 `problems`、不改 `ok`**（窗口几何是环境差异，不是产品缺陷）；读不出尺寸的非 PNG 保守归 `diffGeometrySame`、不降级；
5. **不改默认交互参考目录**（仍 E39 产物）：改默认属口径裁决，且窗口几何跨轮不稳定。

---

## 二、改了什么（盘上回读）

| 文件 | 动作 | 盘上回读 | 要点 |
|---|---|---|---|
| `tools/e36-visual-audit.cjs` | 改 | **48,635 B** / sha256 `F8898469…`（全量 `F889846994462788B36A8D66AA98C6943D04DF3C9C0B208597D8FDAF780B7BEB`） | 新增 `NO_GEOMETRY_HINT` / `bufferGeometry(buf)` / `mapToGeometry(map)` / `formatGeometry(list)`（导出 `formatGeometry`）；`compareDirs` 重写：返回对象新增 `geometryA` / `geometryB` / `geometryMismatch` / `downgraded` / `diffGeometryChanged` / `diffGeometrySame`，原 `a/b/same/diff/onlyA/onlyB` 结构不变、配对文件复用已读 buffer 算 sha 与尺寸、onlyA/onlyB 也计入各自几何；新增 `COMPARE_FIELDS`（六个报告对照字段 → 中文标签）与 `collectGeometryMismatches(report)`（导出）；`renderMarkdown` 新增 `geoWarn(c)` 并在六条对照行尾追加、在「图像像素尺寸」行后新增降级提示汇总块；`runVisualAudit` 初值新增 `geometryMismatch: false` / `geometryMismatches: []`，`collectGeometries` 后赋值；stdout 摘要六个 compare 各追加 `geometryMismatch`，顶层追加 `geometryMismatch` / `geometryMismatches`；`usage()` 补口径两行 |
| `tools/e36-visual-audit-selftest.cjs` | 改 | **37,220 B** / `B03CDB79…` | 新增第 12 组「E42 几何漂移降级提示」**+28 条**（临时目录 `TMP/e42-selftest-geometry`；本地 `mkPng(w,h,tag)` 合成 PNG 头；覆盖 `geometryA/B`、`geometryMismatch`+`downgraded`、diff 分类、同几何不降级、非 PNG 读不出尺寸不降级、`collectGeometryMismatches` 过滤/标签/计数/hint/空清单、Markdown 行尾提示+汇总块+同几何无提示、源码层导出/写入/stdout/未写进 `problems`；末尾 `fs.rmSync`） |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改 | **21,323 B** / `80FC2707…` | 标题 / 阶段 / 上游补 E42；§一新增 E42 段；§5.3 补 `geometryA` / `geometryB` / `geometryMismatch` / `downgraded` / `diffGeometryChanged` / `diffGeometrySame` 字段与降级提示口径 + 本轮实测（页面两条命中、交互三条同几何）+ 窗口几何往返提醒；§六 期望 PASS 180 → **208**；§七补「降级提示是提示不是结论」「默认参考仍 E39」两条 |
| `docs/ecommerce-integration/ec-42-report.md` | **新增** | 本文件（§一–§七） | |
| `docs/relay/c46-gate-baseline.md` | 改（新增 §六十四） | **306,916 B** / `6AA7286D…`；既有基线数值一个未改 | 登记 e36 selftest 180 → 208（+28，E42 新第 12 组）· e35 102 → 102（0）· 端到端实测 |
| `README.md` | 改（§5.255 + L269 索引行） | **1,242,588 B** / `F76102D2…`；截至 §5.255 | |
| `task.md` | 改（第二百六十三阶段） | **1,553,968 B** / `26772384…` | 本阶段 |

---

## 三、几何漂移降级提示实测（端到端）

本轮端到端窗口 `2026-12-26T01:16:30.556Z → 2026-12-26T01:22:22.419Z`（约 5 分 52 秒），**`ok: true` / `problems: []` / `error: ""`**：

- 门禁 out **99/0**（2,558 ms）· GUI **219/0**（15,986 ms）· ecom **1574/0/3**（23,163 ms），`baselineMatch` 全 `true`；
- 页面态：干净 14 / 有数据 14；交互态：干净 **15 条记录**（7 豁免 + 1 尽力而为 ⇒ 落图 **8 张**）· 有数据 **15 条记录** ⇒ **15 张**；
- 合计 **51 张 PNG**，全部 **2522×1518**（`geometries = 2522×1518 ×51`）；报告 JSON **69,117 B** / `.md` **9,321 B**。

### 3.1 六条对照结果（报告 JSON 盘上回读）

| 字段 | same | diff | onlyA | onlyB | mismatch / downgraded | 几何 A（本轮） | 几何 B（对照） | diff 分类 |
|---|---|---|---|---|---|---|---|---|
| `compareCleanVsData` | 0 | 14 | 0 | 0 | false / false | 2522×1518 ×14 | 2522×1518 ×14 | 同几何 14 |
| `compareDataVsRef`（`e35-shots`） | 0 | 14 | 0 | 0 | **true / true** | 2522×1518 ×14 | 2520×1577 ×14 | 几何变化 14 / 同几何 0 |
| `compareCleanVsRef`（`e33-shots`） | 0 | 11 | 3 | 0 | **true / true** | 2522×1518 ×14 | 2520×1577 ×11 | 几何变化 11 / 同几何 0 |
| `compareInteractionCleanVsData` | 1 | 7 | 0 | 7 | false / false | 2522×1518 ×8 | 2522×1518 ×15 | 同几何 7 |
| `compareInteractionDataVsRef`（E39） | 11 | 2 | 2 | 0 | false / false | 2522×1518 ×15 | 2522×1518 ×13 | 同几何 2 |
| `compareInteractionCleanVsRef`（E39） | 7 | 1 | 0 | 0 | false / false | 2522×1518 ×8 | 2522×1518 ×8 | 同几何 1 |

顶层 `geometryMismatch: true`，`geometryMismatches` 恰 **2 条**：`compareDataVsRef`（标签「有数据态 vs 参考目录」）与 `compareCleanVsRef`（「干净态 vs 参考目录」），均带 `hint`。

### 3.2 Markdown 实际渲染（回读）

- 对照行尾：
  `- **有数据态 vs 参考目录**（C:\Temp\ecclaw-verify\e35-shots）⇒ same 0 · diff 14 · 仅本方有 0 · 仅对方有 0 · ⚠ **几何不一致**（本轮 2522×1518 ×14 ⇄ 对照 2520×1577 ×14）⇒ sha256 diff 降级提示，不应当作内容回归（几何变化 14 张 / 同几何 0 张）`
- 汇总块：`- ⚠ **几何不一致降级提示**（E42：两侧像素尺寸集合不同 ⇒ sha256 diff 主要由窗口几何导致，不应当作内容回归；几何一致后再逐张比对）：`

### 3.3 同几何 diff 明细（如实记）

- 交互态有数据 vs E39 参考（同几何）：diff **2** = `page-wb-menu.png`（时钟噪声，已知）· `page-automation-delete-confirm.png`（303,865 → **296,107 B**，推断与 E41 夹具补项「运行历史 + 损坏脚本」导致页面内容变化有关，**未逐像素比对**）；
- 交互态干净 vs E39 参考（同几何）：diff **1** = `page-wb-menu.png`（179,134 → **179,362 B**，时钟）；onlyA 2（E41 新两态 `page-auto-history-clear-confirm.png` 298,147 B / `page-auto-issue-delete-confirm.png` 295,701 B，参考目录仍 E39 13 态）。

**关键发现 —— 窗口几何往返坐实**：E40 2522×1518 → E41 2520×1577 → **E42 2522×1518**。本轮与 E39 参考同几何故交互态三条不降级；与 `e35-shots` / `e33-shots`（2520×1577）几何不同故页面两条命中降级提示。⇒ 降级字段能按轮自动判读几何，且未改默认参考目录。

---

## 四、实测（台账数字一律盘上回读）

### 4.1 离线自检

| 套件 | 本轮 | 上轮（E41） | 增量 | 说明 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **PASS=102 FAIL=0** | 102 / 0 | 0 | 本轮未改 E35 夹具 / 自检 |
| `node tools/e36-visual-audit-selftest.cjs` | **PASS=208 FAIL=0** | 180 / 0 | **+28** | 新增第 12 组「E42 几何漂移降级提示」 |

第 12 组 +28 条明细：`geometryA` / `geometryB` 记账与升序、`geometryMismatch` + `downgraded`、`diffGeometryChanged` / `diffGeometrySame` 分类、同几何不降级、非 PNG 读不出尺寸不降级、`collectGeometryMismatches` 过滤 / 标签 / 计数 / hint / 空清单、Markdown 行尾提示 + 汇总块 + 同几何无提示、源码层导出 / 写入 / stdout / 未写进 `problems`；临时目录 `TMP/e42-selftest-geometry` 末尾清理。

### 4.2 收口门禁（三项恒等 ⇒ 零断言变更）

| 门禁 | 本轮 | 基线 | 判定 | 耗时 |
|---|---|---|---|---|
| `out-consistency-check --selftest` | **99 / 0** | 99 / 0 | `baselineMatch: true` | 2,558 ms |
| `run-gui-suites-selftest` | **219 / 0** | 219 / 0 | `baselineMatch: true` | 15,986 ms |
| `ecommerce-selftest` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | `baselineMatch: true` | 23,163 ms |

### 4.3 端到端

`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e42-audit`：

- 报告 JSON `e36-visual-audit.json` **69,117 B**；人读 `.md` **9,321 B**；
- `ok: true` / `problems: []` / `error: ""`；
- 页面态 28/28（干净 14 + 有数据 14）；交互态干净 15 条记录（落图 8）、有数据 15 条记录（落图 15）；合计 **51 张**，`geometries = 2522×1518 ×51`；
- 数据夹具 `fixture: 15`。

### 4.4 恒等项

- 宿主 MCP 工具数 **27**（`resources/mcp/host-server.mjs` 一字未动）；
- L1 全量套件数 **122**（零套件改动，本轮未跑 L1）；
- 零产品代码改动（E42 只改 2 个 `tools/*.cjs` + 文档；工作区另含 E41 遗留 10 个未提交文件）；
- 零新增 npm 依赖。

---

## 五、诚实清单

① 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41 未提交的 10 个文件 + E42 改动；HEAD `c6440b2`，`origin/main` **ahead 87 / behind 0**；
② 降级提示只按「两侧 PNG 尺寸集合串是否相等」判几何，**不检查布局**；非 PNG 读不出尺寸时保守归 `diffGeometrySame`、不降级；
③ 同几何 diff 的 `page-automation-delete-confirm.png`（303,865 → 296,107 B）**未逐像素比对**（推断 E41 夹具补项所致）；`page-wb-menu.png` 为已知时钟噪声；
④ 窗口几何跨轮往返（2522×1518 → 2520×1577 → 2522×1518）**根因未验证**；
⑤ **未改默认交互参考目录**（仍 E39 产物 13 态 / 2522×1518）；E41 / E42 产物另存未做（显式 `--interaction-data-ref` / `--interaction-clean-ref` 可指向）；
⑥ 机器判据 ≠ 肉眼观感（本轮无新图过目，差异图未逐张打开）；
⑦ 未跑 L1 全量（零源码 / 零套件改动 ⇒ 未达触发条件）；未跑真站套件（`phase3s` / `phase3q`，铁律 3）；未出包（复用既有安装件）；
⑧ 运行期产物全部落 `C:\Temp\ecclaw-verify\`（铁律 5 ⇒ 不入库）；
⑨ 未读别的项目交接卡，全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## 六、证据路径

### 6.1 仓内（工作区现状 · 未提交）

| 文件 | 动作 | 盘上回读 |
|---|---|---|
| `tools/e36-visual-audit.cjs` | 改 | 48,635 B / `F8898469…` |
| `tools/e36-visual-audit-selftest.cjs` | 改 | 37,220 B / `B03CDB79…` |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改 | 21,323 B / `80FC2707…` |
| `docs/ecommerce-integration/ec-42-report.md` | **新增** | 本文件 |
| `docs/relay/c46-gate-baseline.md` | 改（新增 §六十四） | 306,916 B / `6AA7286D…`；既有数值未改 |
| `README.md` | 改（§5.255 + L269） | 1,242,588 B / `F76102D2…` |
| `task.md` | 改（第二百六十三阶段） | 1,553,968 B / `26772384…` |

### 6.2 仓外（`C:\Temp\ecclaw-verify\`，铁律 5 ⇒ 不入库）

```
e42-audit\e36-visual-audit.json                 ← 69,117 B（含六份对照 + geometryMismatch/geometryMismatches）
e42-audit\e36-visual-audit.md                   ← 9,321 B（含降级提示行尾 + 汇总块）
e42-audit\e36-audit-clean-shots\page-*.png      ← 14 张（2522×1518）
e42-audit\e36-audit-data-shots\page-*.png       ← 14 张（2522×1518）
e42-audit\e37-audit-interaction-clean-shots\    ← 8 张（15 条记录 = 7 必过 + 7 豁免 + 1 尽力而为）
e42-audit\e37-audit-interaction-data-shots\     ← 15 张（含 page-auto-history-clear-confirm.png / page-auto-issue-delete-confirm.png）
e39-audit\e37-audit-interaction-{clean,data}-shots\  ← 默认交互参考（E39 产物，2522×1518）
e35-shots\                                      ← 默认页面数据参考（2520×1577）
e33-shots\                                      ← 默认页面干净参考（2520×1577）
```

### 6.3 复现命令

```powershell
Set-Location F:\soft\00selfmade\ecclaw
node tools/e35-data-selftest.cjs
node tools/e36-visual-audit-selftest.cjs
node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e42-audit
```

---

## 七、下一棒候选

1. **时钟噪声口径裁决**（E40 §七 第 1 条，仍挂）：`page-wb-menu.png` 时钟每轮恒 diff ⇒ (a) 登记白名单；(b) 测试环境冻结时钟（产品侧 hook，需裁决）；(c) 给 `wb-menu` 增加内容判据（需产品侧 testid 或文本判据）。
2. **默认交互参考换基线**（口径裁决）：默认仍 E39 13 态 / 2522×1518；是否改指某轮产物（E41 15 态 / 2520×1577 或 E42 15 态 / 2522×1518）需人拍板 —— 窗口几何跨轮往返，换默认只是一次性坐标。
3. **加载态取证**：需要产品侧加可测试 hook 或人为节流（属产品代码改动，需裁决）。
4. **宿主事件「增量事件流」磁盘回填**：属产品行为变更，需裁决。
5. **权限类实测**：需用户授权准备环境后再做。
6. **既有排版缺陷**：平台包页右栏栅格崩坏、host 家族「回放 / 汇总」竖排、画布缩放条压节点 —— 属产品代码改动，需产品侧裁决。
7. **`page-automation-delete-confirm.png` 同几何字节差确认**：逐像素比对一次（推断 E41 夹具补项所致）；低优先。

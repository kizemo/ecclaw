# E9 交付报告：经营报告工作台（2026-12-23）

> 合同单一真源：`docs/ecommerce-integration/ec-9-design.md`（11,101 B，sha256 前16 `9032C795938FE8E3`）。
> 下游台账：`docs/relay/c46-gate-baseline.md` §四十一、`task.md` 第二百二十九阶段、仓库根 `handoff-ecclaw-ecommerce-e9-2026-12-23.md`（gitignored）。
> 红线：不接 `shaozhuangai.com`；零真站 / 零真实外呼；不发模型补数；缺失字段一律「数据不足」；MCP 工具仍 27；不新增 npm 依赖；未 commit / 未 push。

## 一、交付物（盘上回读，2026-12-23）

| 文件 | 字节 | sha256(前16) | 说明 |
|---|---:|---|---|
| `resources/ecommerce/reports/report-core.cjs` | 40,018 | `82EBDD6BFE6AC87C` | **新增**：纯逻辑核心（`SCHEMA=EC_REPORT_V1` / `INSUFFICIENT=数据不足` / `ROLES` 5 / `FIELDS` 27 / `REPORT_TYPES` 7；`detectMapping` / `applyMapping` / `buildDataset` / `buildMetrics` / `buildReport` / `datasetFingerprint` / `reportFingerprint` / `toMarkdown` / `toCsvRows` / `parseValue` / `parseRate` / `formatMetricValue`） |
| `resources/ecommerce/reports/metrics.md` | 11,415 | `6D4A5F9313AD64D0` | **新增**：指标公式、判定阈值与数据不足口径文档 |
| `resources/ecommerce/reports/report-core.selftest.cjs` | 23,703 | `F41012DF4165E83D` | **新增**：纯逻辑自测 151 检查 / 0 失败 / RC=0 |
| `electron/main/ecommerce/reports/report-runner.ts` | 24,142 | `11C1FD1BD69AD022` | **新增**：主进程运行器（`loadReportCore` / `defaultReportsDir` / `defaultExportsDir` / `readTableFile` / `checkSources` / `generateReport` / `listReports` / `readReport` / `checkReport` / `remapReport` / `exportReport`） |
| `electron/main/ecommerce/reports/report-panel.ts` | 5,304 | `552C8E1AC1C825A6` | **新增**：面板 IPC 落地层（9 个 `reports*` 导出，失败一律 `{ok:false,code,message}`） |
| `electron/shared/types.ts` | 95,824 | `A3B3A44438D1F0CC` | 扩展：E9 报告类型 + `EcclawApi.ecommerce.reports*` 9 方法 |
| `electron/preload/index.ts` | 42,554 | `C3EC7F49D376E3C2` | 扩展：9 条 `ipcRenderer.invoke('ecommerce:reports-*')` |
| `electron/main/index.ts` | 56,718 | `185E39A4FF701CDD` | 扩展：9 条 `ipcMain.handle('ecommerce:reports-*')` |
| `src/views/EcommerceReports.tsx` | 28,041 | `823334C911D203CB` | **新增**：经营报告面板（本地窄类型，直接调 `window.ecclaw.ecommerce.reports*`；不改 `src/api.ts`） |
| `src/views/Ecommerce.tsx` | 27,427 | `4B66ACF3BC8852CA` | 扩展：第六页签「经营报告」`ec-tab-reports` 挂 `<EcommerceReports />` |
| `resources/skills/ecommerce-reporting/SKILL.md` | 3,317 | `A428C345881B83E2` | **新增**：Agent 入口技能文档 |
| `tools/fixtures/ecommerce/e9-fixtures-build.mjs` | 2,857 | `2B50E5E7AD84DE91` | **新增**：夹具生成（`e9-operation.xlsx` / `e9-ads.xlsx` / `e9-operation-partial.xlsx`） |
| `tools/suites/phase199-ecommerce-reports-ui-e2e.cjs` | 38,286 | `DAFBF74C26C6D5E2` | **新增**：沙箱 GUI e2e（CDP 9273 + 隔离 profile；34 断言，实跑 PASS=34 / FAIL=0 / SKIP=0） |
| `tools/ecommerce-selftest.cjs` | 134,494 | `8AC40989DBE65EEB` | 扩展：新增 `runE9`（spawn `report-core.selftest`；4 文件存在 + 禁词零命中） |
| `tools/run-gui-suites.cjs` | 69,972 | `CF9F8749DB15C66B` | 扩展：`SELF` 表登记 `phase199-ecommerce-reports-ui` |
| `docs/ecommerce-integration/ec-9-design.md` | 11,101 | `9032C795938FE8E3` | **新增**：设计合同 |
| `docs/ecommerce-integration/ec-9-report.md` | 本文件 | — | **新增**：本报告 |

零新增 npm 依赖（`package.json` / `pnpm-lock.yaml` 字节未动）；MCP 工具面仍 27；零新增 MCP server；`src/styles.css` 未改（E9 面板复用既有样式/内联布局，哈希与 E6e 交付时一致 `53D96D977313685D`）。

## 二、机制（E9）

- **纯本地确定性计算**：输入只读用户本机导出的 xlsx / csv（`readTableFile`，≤20MB）；不联网、不调用模型、不接第三方账号；字段中文别名自动识别 + 人工可校正（逐字段下拉含「（不映射）」）。
- **指标与来源行**：每个指标带 `value/display/formula/sourceRows`；缺字段 ⇒ `display='数据不足'`、来源行 `—`、`data-missing="true"`；指标层不估算不造数。
- **7 类报告模板**：经营分析 / 业务诊断 / 看板复盘 / 单品突破 / 人群计划 / 产品机会 / 广告投放分析；各带推荐角色与指标清单。
- **确定性诊断与行动计划**：`SIGNAL_PRIORITY` = operation → product → ads，先到先得；缺数会遮挡后续角色同名字段信号（`data_insufficient` 亦作为诊断项输出）。
- **落盘与留痕**：`<openclawStateDir>/ecommerce/reports/<reportId>/report.json`（`EC_REPORT_V1`）+ `inputs.json`（`EC_REPORT_INPUTS_V1`，记录每份输入路径 / sha256 / 角色 / 映射）。
- **失效标记**：`checkReport` 重算输入指纹与列结构；输入变化 ⇒ `stale:true`（界面 `ecrp-report-stale` 标 `data-stale`，文案含「数据已变化（报告失效）」与文件名）；刷新不自动覆盖报告。
- **映射校正**：`remapReport` 就地重算并回写，保留 `reportId` / `createdAt`（实跑校验产物 `report.json` 中 `operation.mapping.orders=null`）。
- **导出**：`exportReport(reportId, fmt)` 产 `report-<id>.{md,csv,xlsx}` 到 `<openclawStateDir>/ecommerce/exports`；md 五章、csv UTF-8 BOM + CRLF、xlsx 单 sheet「经营报告」5 列（可被 `linkPlanReadTable` 回读）。
- **界面**：电商视图第六页签「经营报告」`ec-tab-reports`；面板顶部常驻本地口径声明；选择已有报告下拉 + 刷新按钮 + 重新加载持久化。

## 三、验收（Y9 对照）

| Y9 判据 | 实测落点 |
|---|---|
| 夹具 xlsx → 报告产出且列序/字段映射正确 | `phase199`：经营日报 8 列自动识别 8 字段（日期/访客数/浏览量/支付订单数/支付买家数/支付金额/加购人数/退款率）；广告表识别 7 字段（关键词/展现量/点击量/花费/支付金额/支付订单数/ROI）；列序提示与 `detectMapping` 输出一致 |
| 缺字段给「数据不足」 | 全量报告质量声明「数据不足项：5 项」（经营数据·收藏率、经营数据·投入产出比、广告投放·支付转化率、广告投放·访客价值、广告投放·退款率）；缺字段简表报告「数据不足项：6 项」；指标显示「数据不足」、来源行 `—`、`data-missing=true` |
| 报告数字可回溯输入行 | 访客 `2,200`、浏览量 `6,600`、订单 `34`、买家 `29`、支付金额 `¥6,580.00`、加购 `270`，来源行 `1,2`；派生转化率 `1.55%`、退款率 `1.75%`、广告花费 `¥1,300.00`、广告支付金额 `¥9,400.00`、点击率 `5.60%`、ROI `7.23` |
| 输入变更 → 报告失效标记 | 覆盖 `e9-operation.xlsx` 字节后刷新 ⇒ `stale=true`，文案「数据已变化（报告失效）：operation·e9-operation.xlsx：内容已变化」；恢复后 `stale=false` |
| 导出可被文档预览回读 | md（2,150 B，五章 + 数据不足 5 项）、csv（表头 `区块,指标/项目,数值/内容,口径/等级,来源行`）、xlsx 经 `linkPlanReadTable` 回读 `sheet=经营报告 / 5 列 / rows=34`、首条数据行「数据概况」 |
| 无真实付费外呼 | 纯本地确定性计算，不调模型；`phase199` CDP Network 捕获非本机 http(s) 请求 **0 条**（总请求 5 条均本机） |
| MCP 工具仍 27 | 未改 `resources/mcp/**`、`electron/main/mcp-bridge.ts`；报告走本地 IPC `ecommerce:reports-*` |
| 产出 `ec-9-report.md` | 本文件 |

补充验收：映射校正两向（清空 `orders` ⇒ 转化率降级「数据不足」、订单指标行消失、数据集缺失字段含「支付订单数」、落盘 `operation.mapping.orders=null` 且 `createdAt` 不变；恢复 ⇒ 转化率回 `1.55%`、订单 `34`、数据不足回 5 项）；草稿数据集可移除（2 → 1 → 0）；重载渲染进程后持久化（3 份独立报告可选，自动加载最新「复算报告」）；非法路径读表拒 `TABLE_NOT_FOUND` 且不新增数据集；诊断与行动计划一一对应（`cvr_low` / `cart_abandon` / `data_insufficient`）。

## 四、真机 GUI e2e（`phase199-ecommerce-reports-ui-e2e.cjs`，34/0/0）

沙箱实例（CDP 9273，隔离 profile `C:\Temp\ecclaw-verify\phase199-userdata`，夹具 `C:\Temp\ecclaw-verify\phase199-fixtures`），日志 `C:\Temp\ecclaw-verify\runs\2026-12-23T16-23-55-722Z-7112\gui-phase199-ecommerce-reports-ui-e2e.log`。

覆盖（12 段 34 断言）：夹具生成 3 张 xlsx；活动栏「电商」→ 第六页签「经营报告」；元信息 7 类型 5 角色 + 本地口径声明；读经营日报（8 字段 + 关键字段缺失预提示 + 非法路径 `TABLE_NOT_FOUND`）；加广告表生成报告（核心/派生/缺字段指标、质量声明、诊断/行动、落盘 `report.json`+`inputs.json`）；映射校正两向（落盘回读）；导出 md/csv/xlsx 与 xlsx 回读；草稿数据集移除；缺字段简表报告（6 项数据不足）；stale 触发与恢复；恢复后重新生成（新 reportId，三份独立报告）；重载渲染进程持久化；零外呼（非本机 http(s) 0 条）。

## 五、门禁实测

| 门禁 | 结果 |
|---|---|
| `npx tsc --noEmit` | **RC=0**（无输出） |
| `npx electron-vite build` | **BUILD_RC=0**（out/main 992.92 kB、out/preload 25.14 kB、out/renderer 1,775.41 kB；仅既有 `INEFFECTIVE_DYNAMIC_IMPORT` 提示，其中新增一条 `document-preview.ts` 被 `report-runner.ts` 静态引入的提示，不影响产物） |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0） |
| `node tools/ecommerce-selftest.cjs` | **PASS=1481 FAIL=0 WARN=3**（exit 0；WARN 3 为 E1 既有 `prompts:*reconstructed_diff`） |
| `node resources/ecommerce/reports/report-core.selftest.cjs` | **151 checks / 0 failed / RC=0** |
| `node tools/run-gui-suites.cjs phase199-ecommerce-reports-ui` | **PASS=34 FAIL=0 SKIP=0**（首轮 33/1：套件把指标标签误写为「经营数据·收藏人数」，核心实际输出「经营数据·收藏率」；修套件断言后 34/0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T16-23-55-722Z-7112`） |
| L1 全量 `node tools/run-gui-suites.cjs` | **121 套 · 3949 PASS / 0 FAIL / 5 SKIP / 0 个套件有红**（健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；00:24:33→01:08:01，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T16-24-33-445Z-34292`，`gui-summary.txt` 125 行；其中 `phase199-ecommerce-reports-ui-e2e.cjs: PASS=34 FAIL=0 SKIP=0`） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 120→121 · 原始 PASS 3915→3949 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 1 项 `phase199-ecommerce-reports-ui-e2e.cjs PASS=34 FAIL=0` · 扣除新增红点后 PASS=3949 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T14-37-07-422Z-29584\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e9-regress-diff.txt`） |

## 六、诚实清单（E9）

1. **纯本地不调模型**：计划 §E9 提到「ecclaw 现有模型配置 + 本地纯计算」；本期为保证零外呼与确定性，**未调用任何模型**，报告全部指标/诊断/行动为确定性规则。模型摘要列为后续可选扩展。
2. **导出目录非文件库**：导出落 `<openclawStateDir>/ecommerce/exports`，未接入「文件库」列表与画布放置；xlsx 可被 `linkPlanReadTable`（底层 `extractXlsxFirstSheetFromBytes`）回读，但未做 `document-preview` 端到端打开验证。
3. **诊断规则自定**：确定性阈值清单见 `metrics.md`，不等价于任何官网未取证算法；无自动取数、不读取浏览器登录态。
4. **`data_insufficient` 遮挡效应**：信号按 operation → product → ads 先到先得，全量报告中 operation 的 `roi` 缺失会遮蔽 ads 的有效 `roi`（故无 `roi_healthy` 信号）；属当前设计行为，已在 `ec-9-design.md` §2.4 注明。
5. **套件首轮 1 条断言修正**：`经营数据·收藏人数` → `经营数据·收藏率`（套件笔误，非产品缺陷）。
6. **界面为 DOM 断言**，未逐像素肉眼验收；沙箱 `show:false` 不抢前台。
7. **共享契约三件套已改**（`types.ts` / `preload/index.ts` / `main/index.ts`），按铁律必须跑 L1 全量 + 差分器（结果见 §五：L1 121 套 3949/0/5 全绿、DIFF_RC=0）。
8. 未 commit / 未 push；`handoff-ecclaw-ecommerce-e9-2026-12-23.md` gitignored 不入库。

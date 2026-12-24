# E9 设计合同：经营报告工作台（2026-12-23）

> 合同单一真源。下游实现必须与本文件一致；偏离须回改本文件并在 `ec-9-report.md` 诚实清单记录。
> 上游计划：`docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md` §E9（验收 Y9）。
> 口径细则：`resources/ecommerce/reports/metrics.md`（指标公式 / 判定阈值 / 数据不足规则）。

## 1. 目标与范围

在 ecclaw 内自建「用户自带数据 → 本地确定性分析 → 报告」链路：读取用户本机导出的 xlsx / csv 表格，自动识别中文列名并允许逐字段人工校正，按 7 类报告模板产出**看板摘要 + 诊断清单 + 行动计划 + 质量声明**，每项指标可回溯来源行，缺字段一律标注「数据不足」，结果落盘并导出 md / csv / xlsx。

**明确不做（红线）**

- 不联网取数、不读取用户浏览器登录态、不接 `shaozhuangai.com` 及任何官网接口/账号/积分/授权/计费。
- 不调用模型补数、不估算、不造数；缺失字段一律「数据不足」（`INSUFFICIENT = '数据不足'`）。
- 不新增 MCP 工具（工具面保持 27），不新增 MCP server，不新增 npm 依赖；报告端口为本地 IPC `ecommerce:reports-*`。
- 不改 `src/api.ts`、不改 `resources/ecommerce/prompts/**`（E1 sha256 契约）。
- 禁止出现产品名/禁词：少壮AI、三阶引擎、Sower Work、shaozhuangai.com 等（`ecommerce-selftest.cjs runE9` 与 `phase199` 均含禁词扫描）。

## 2. 数据契约（`resources/ecommerce/reports/report-core.cjs`，schema `EC_REPORT_V1`）

### 2.1 角色 `ROLES`（5）

`operation` 经营数据 · `market` 市场排行 · `product` 商品数据 · `ads` 广告投放 · `competitor` 竞品数据。

每个角色有「应有关键字段」`ROLE_FIELDS`：仅用于数据概况里提示缺失字段，**不阻塞计算**。

### 2.2 规范字段 `FIELDS`（27）

`date 日期` · `keyword 关键词` · `itemId 商品ID` · `itemName 商品名称` · `shopName 店铺名称` · `price 价格` · `uv 访客数` · `pv 浏览量` · `impressions 展现量` · `clicks 点击量` · `orders 支付订单数` · `buyers 支付买家数` · `gmv 支付金额` · `refund 退款金额` · `refundRate 退款率` · `cartUsers 加购人数` · `favoriteUsers 收藏人数` · `sales 销量` · `adSpend 推广花费` · `ctr 点击率` · `cpc 点击单价` · `roi 投入产出比` · `cvr 转化率` · `audience 人群` · `rank 排名` · `sold30 收货/月销人数` · `status 状态`。

每个字段带中文别名列表（`aliases`），`detectMapping(columns)` 做 NFKC + 去空白 + 小写归一后的精确别名匹配，返回 `{mapping, unmapped, matchedCount}`；`applyMapping` 接受人工校正（字段置 `null` 表示不映射 ⇒ 该字段相关指标降级「数据不足」）。

### 2.3 报告类型 `REPORT_TYPES`（7）

| id | 名称 | 适用角色 |
|---|---|---|
| `operations` | 经营分析 | operation / ads / product |
| `diagnosis` | 业务诊断 | operation / ads |
| `review` | 看板复盘 | operation / market |
| `single` | 单品突破 | product / operation |
| `crowd` | 人群计划 | ads / operation |
| `opportunity` | 产品机会 | market / competitor |
| `ads` | 广告投放分析 | ads |

### 2.4 计算铁律

- 事实层只从输入明细行取值；空值 / 非数值跳过；比率字段 `parseRate` 支持 `1.5%` 与数值两种写法。
- 指标层 `buildMetrics` 每个指标输出 `{name,label,value,display,formula,sourceRows,missing}`；缺字段/无有效数值 ⇒ `value:null`、`display:'数据不足'`、`sourceRows:[]`；界面来源行显示 `—`。
- 指标命名与顺序、诊断规则（`SIGNAL_PRIORITY`：operation → product → ads）、行动计划映射、`toMarkdown` / `toCsvRows` 结构见 `metrics.md` 与 `report-core.cjs`。
- 确定性：同一输入（列/行/映射/类型/标题/备注）+ 同一时间戳之外无随机因素；`datasetFingerprint` / `reportFingerprint` 为 sha256 截断。

## 3. 主进程运行器与存储（`electron/main/ecommerce/reports/report-runner.ts`）

导出：`loadReportCore` · `defaultReportsDir` · `defaultExportsDir` · `readTableFile` · `checkSources` · `generateReport` · `listReports` · `readReport` · `checkReport` · `remapReport` · `exportReport`。

- **目录**：`<openclawStateDir>/ecommerce/reports`（报告）与 `<openclawStateDir>/ecommerce/exports`（导出）。
- **报告落盘**：`<reportsDir>/<reportId>/report.json`（`schema: EC_REPORT_V1`）+ `inputs.json`（`EC_REPORT_INPUTS_V1`，记录每份输入文件路径、sha256、角色、映射）。
- **reportId**：`rp-<时间戳>-<随机>` 形态，`REPORT_ID_PATTERN` 校验防路径穿越。
- **输入指纹与失效**：`checkReport` / `readReport` 重算输入文件 sha256 与列结构；输入变更 ⇒ `stale:true`（界面 `ecrp-report-stale` 标 `data-stale="true"`），不自动覆盖报告，由用户「重新生成」或刷新确认。
- **映射校正**：`remapReport(reportId, {datasets:[{role,mapping}]})` 就地重算指标/诊断/质量声明并回写，保留 `reportId` 与 `createdAt`。
- **读表**：`readTableFile` 只读本地 xlsx / csv（≤ `MAX_TABLE_BYTES` 20MB）；非法路径/不存在 ⇒ `TABLE_NOT_FOUND` 等结构化错误码。
- **导出**：`exportReport(reportId, fmt)`，`fmt ∈ md | csv | xlsx`（缺省 md）；文件 `report-<id>.<ext>`：
  - md：`# 标题` + `## 一、数据概况` … `## 五、口径与限制`；
  - csv：UTF-8 BOM + CRLF，表头 `区块,指标/项目,数值/内容,口径/等级,来源行`；
  - xlsx：单 sheet「经营报告」，5 列同 csv 表头，复用 `platform-actions.ts buildXlsxBytes`，可被 `document-preview.ts` / `linkPlanReadTable` 回读。

## 4. 面板 IPC 合同（`electron/main/ecommerce/reports/report-panel.ts`，9 条本地通道）

| 通道 | 导出 | 入参 | 成功返回（节选） |
|---|---|---|---|
| `ecommerce:reports-meta` | `reportsMeta()` | — | `meta:{schema,types,roles,fields,insufficientText,notice,dirs:{reportsDir,exportsDir}}` |
| `ecommerce:reports-list` | `reportsList()` | — | `reports[], reportsDir` |
| `ecommerce:reports-read` | `reportsRead(reportId)` | `reportId` | `report, stale, changed, reportId, reportsDir` |
| `ecommerce:reports-read-table` | `reportsReadTable(input)` | `{path}` | `table, mapping, unmapped, matchedCount` |
| `ecommerce:reports-preview-mapping` | `reportsPreviewMapping(input)` | `{role,name,columns,mapping}` | `mapping, unmapped, missingFields` |
| `ecommerce:reports-generate` | `reportsGenerate(input)` | `{type,title,notes,datasets:[{role,name,path,mapping}]}` | `report, reportId, stale, changed, reportsDir` |
| `ecommerce:reports-remap` | `reportsRemap(reportId,input)` | `reportId,{datasets:[{role,mapping:{[fieldKey]:col\|null}}]}` | `report, reportId, stale, changed, reportsDir` |
| `ecommerce:reports-check` | `reportsCheck(reportId)` | `reportId` | `reportId, stale, changed, fingerprint, reportsDir` |
| `ecommerce:reports-export` | `reportsExport(reportId,fmt)` | `reportId, format` | `exported:{format,fileName,filePath,bytes}, reportId, exportsDir` |

统一返回 `EcommerceReportsOutcome`：失败一律 `{ok:false, code, message}`，不跨 IPC 抛异常。共享类型追加在 `electron/shared/types.ts`（`EcclawApi.ecommerce.reports*` 9 方法）；`electron/preload/index.ts` 与 `electron/main/index.ts` 各 9 条接线。

## 5. 界面合同（`src/views/EcommerceReports.tsx`，第六页签「经营报告」）

- 入口：`src/views/Ecommerce.tsx` 第六页签 `ec-tab-reports`（文案「经营报告」），挂 `<EcommerceReports />`；面板根 `ec-reports-panel`。
- 顶部：类型选择 `ecrp-type`（7 项）、标题 `ecrp-title`、备注 `ecrp-notes`、数据集角色 `ecrp-role`（5 项）、路径 `ecrp-path`、添加 `ecrp-add-dataset`、生成 `ecrp-generate`、提示 `ecrp-notice`。
- 数据集卡：`ecrp-dataset-{i}`（`data-role` / `data-rowcount`）、角色选择 `ecrp-dataset-role-{i}`、移除 `ecrp-dataset-remove-{i}`、逐字段映射 `ecrp-map-{i}-{fieldKey}`（选项「（不映射）」+ 列名）。
- 报告视图：`ecrp-report-select`、`ecrp-reload`、`ecrp-report`、`ecrp-report-id/title/type/created/period`、`ecrp-report-stale`（`data-stale`）、`ecrp-quality`、`ecrp-missing`。
- 指标行：`ecrp-metric-row-{role}-{name}`（`data-missing`）、`ecrp-metric-{role}-{name}`、`ecrp-metric-src-{role}-{name}`（来源行或 `—`）。
- 诊断与行动：`ecrp-diagnosis`（`data-code` / `data-level`）、`ecrp-action`（`data-code`）。
- 映射校正：`ecrp-report-dataset-{role}`（`data-missing`）、`ecrp-remap-{role}-{fieldKey}`。
- 导出：`ecrp-export-md` / `ecrp-export-csv` / `ecrp-export-xlsx`、`ecrp-export-path`。
- 面板直接调 `window.ecclaw.ecommerce.reports*`，本地窄类型自包含，不改 `src/api.ts`、不新增样式段。

## 6. 验收口径（Y9 对照）

| Y9 判据 | 落点 |
|---|---|
| 夹具 xlsx → 报告产出且列序/字段映射正确 | `tools/fixtures/ecommerce/e9-fixtures-build.mjs` + `phase199` 段 2/3/4 |
| 缺字段给「数据不足」 | `report-core` 指标层 + `phase199`（5 项 / 6 项数据不足、`data-missing`） |
| 报告数字可回溯输入行 | 每指标 `sourceRows`，界面 `ecrp-metric-src-*`（如 `1,2`） |
| 输入变更 → 报告失效标记 | `checkReport` sha256 比对 + `phase199` stale 段 |
| 导出可被文档预览回读 | md / csv / xlsx 落盘 + `linkPlanReadTable` 回读 xlsx |
| 无真实付费外呼 | 纯本地确定性计算；`phase199` CDP Network 非本机请求 0 条 |
| MCP 工具仍 27 | 报告端口不进 MCP；`ecommerce-selftest` 校验 |
| 产出 `ec-9-report.md` | 交付后落盘 |

## 7. 测试与夹具

- 纯逻辑自测：`resources/ecommerce/reports/report-core.selftest.cjs`（由 `tools/ecommerce-selftest.cjs runE9` spawn）。
- 夹具：`node tools/fixtures/ecommerce/e9-fixtures-build.mjs <dir>` 生成 `e9-operation.xlsx`（经营日报 8 列 2 行）、`e9-ads.xlsx`（广告投放 7 列 2 行）、`e9-operation-partial.xlsx`（经营简表：日期/访客数/支付金额）。
- GUI e2e：`tools/suites/phase199-ecommerce-reports-ui-e2e.cjs`（沙箱 CDP 9273 + 隔离 profile），登记于 `tools/run-gui-suites.cjs` 的 `SELF` 表 `phase199-ecommerce-reports-ui`。
- 台账登记：`docs/relay/c46-gate-baseline.md` E9 节、`task.md` 第二百二十九阶段。

## 8. 诚实边界（设计阶段已知）

1. 计划 §E9 提到「ecclaw 现有模型配置（用户自带 Key）+ 本地纯计算」；本期采用**纯本地确定性计算**，不调用任何模型（保证零外呼与可重复），模型摘要列为后续可选项。
2. 导出落 `<openclawStateDir>/ecommerce/exports`，未接入「文件库」列表与画布放置（可在下阶段补）。
3. 诊断规则为确定性阈值清单（见 `metrics.md`），不等价于任何官网未取证算法。
4. 不读取浏览器登录态、不做自动取数。

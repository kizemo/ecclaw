# stage 3 · C60 链 · 剩余能力取证（三）：侧栏 OCR+表格运行时 · DuckDB+dbqs（Y3）

> 环：`relay-03of04` · 会话 `ac37fc6d-8179-4822-8656-338de858fa59` · 链 `relay-chain-20261220-210040`（tag `1220-2100`）
> 计划文：`docs/plan-relay-c60.md` §4 Y3 · 交付物：本文件 · **零产品代码改动**（写集 = 本文件 + `C:\Temp\ecclaw-verify\*` 探针 + 台账补丁经闸门）
> 口径三档：**已验证** = 本环一手跑出的证据（带路径/行号/字节数/sha）；**推断** = 由证据合理外推；**未验证** = 本环无证据、不作断言。
> 能力定性四档：**已有 / 部分 / 缺位 / 未核实**。每条「缺位」附反证搜索关键词与零命中范围；「已有/部分」附最窄入口与实现规模。
> 编号说明：沿目标句七项顺序，侧栏 OCR+表格运行时 = 第 4 项、DuckDB+dbqs = 第 5 项。

---

## §0 结论摘要

| 能力 | 定性 | 一句话结论 | 建议优先级 |
|---|---|---|---|
| ④ 侧栏 OCR+表格运行时 | **部分** | 表格侧**已有**文档预览 XLSX 解析（zip+XML，含样式/表/批注/图表）与 Markdown 管道表渲染；**缺位**：侧栏平台运行时（lazy 加载的 spreadsheet/exceljs/tesseract runtime）、插件 SDK 的 `readXlsxFirstSheet` / `recognizeText` / `saveCSV` 真实现（`platform-actions.ts:141-143` 仅 `null` 桩）、OCR 引擎与模型数据 | **P2（中）**（表格运行时接线）· OCR 依赖裁决 **P3（低）** |
| ⑤ DuckDB+dbqs | **缺位** | 产品码与依赖零实现/零引用；达笔侧两条独立设施：DuckDB 内嵌在 `dabiai-agentworkerd.exe`（117 MB，带 `read_xlsx` SQL 组装 + 绑定 `resources/duckdb/excel.duckdb_extension` 22.7 MB），`dbqs-mcp` 是独立 MCP 网关（`gateway.cjs` `dbqs-mcp@2.2.2` 注册 13 个工具，浏览器取数，**不含 DuckDB**） | **P3（低）** |

---

## §1 取证源与基线（全部一手）

| 源 | 路径 | 规模 / sha256 |
|---|---|---|
| 达笔 3.0.28 宿主主进程快照 | `C:/Temp/dabi-3028/new-main.js` | 4,334,035 B · 4,682 行 · sha256 `a0ed89304d92138ff95ff0e04529d244fe49dfd2c838d796ba5ad3a68fabb4f9`（沿用环 1 复测值；本环只读偏移定位） |
| 达笔 asar 成员表（只读） | `C:/Temp/dabi-3028/new-members.json` | 915 个成员；本环提取 7 个成员到 `C:\Temp\ecclaw-verify\c60-s3\asar\` 计算 sha256 |
| 达笔安装态 ocr-runtime | `D:/Program Files/dabi/resources/ocr-runtime/` | 9 文件（见 §2.1） |
| 达笔安装态 dbqs / duckdb | `D:/Program Files/dabi/resources/dbqs-mcp/gateway.cjs` · `D:/Program Files/dabi/resources/duckdb/excel.duckdb_extension` | 262,422 B sha256 `3e960a9b53164481451a43c829cfac8cf99c1de542c32a08452699402acfc70f` · 22,675,990 B sha256 `0e51d0c542dc2bd040e738a60837d083b8847a994f823a00d825be642c4f8945` |
| 达笔内核 worker 二进制 | `D:/Program Files/dabi/resources/dabiai-agentworkerd.exe` | 117,421,256 B · sha256 `5cf3ede0461b40fa6c7f4b7332e9b0b89244dc3b78c71474e36b1ce15d8fdf1e`（只读字符串扫描） |
| 本仓库 | `F:/soft/00selfmade/ecclaw` HEAD `b3a202e` | tracked 干净；产品码零改动；`package.json` 无相关依赖 |

**本环探针**（`C:\Temp\ecclaw-verify\c60-s3\`，只读；未写达笔安装态一个字节）：`asar-extract.cjs` 复用（提取 7 成员）→ `extract.out.txt`；`new-main.js` 偏移→行号定位与关键词计数（node 内联）；`dabiai-agentworkerd.exe` latin1 字符串扫描（node 内联）；ecclaw 反证 `grep -rniE`。
**注**：`new-main.js` 为压缩快照，行号按偏移→行号映射（同环 1/2 口径），关键处同时标 `@char`。

---

## §2 能力④ 侧栏 OCR+表格运行时

### 2.1 达笔侧（**已验证**）

**A. OCR 运行时（tesseract.js + 离线 wasm/语言数据）**

- **安装态数据目录** `D:/Program Files/dabi/resources/ocr-runtime/`（9 文件）：`tesseract-worker-runtime.js` 1,406,333 B · `tesseract-core-lstm.wasm` 2,855,361 B · `tesseract-core-relaxedsimd-lstm.wasm` 2,862,266 B · `tesseract-core-relaxedsimd.wasm` 3,456,075 B · `tesseract-core-simd-lstm.wasm` 2,857,601 B · `tesseract-core-simd.wasm` 3,451,410 B · `tesseract-core.wasm` 3,449,168 B · `tessdata/eng.traineddata.gz` 2,952,873 B · `LICENSE` 11,358 B。
- **路径函数**：`new-main.js:1`（@65473）`ocrRuntimeDir()` = packaged `resourcesPath/ocr-runtime`；`:1`（@65502）`ocrWorkerRuntimeFile()` = `ocrRuntimeDir()/tesseract-worker-runtime.js`（dev 回落 `node_modules/tesseract.js/src/worker-script/node/index.js`）；`:1`（@65764）`ocrLanguageDataDir()` = `ocrRuntimeDir()/tessdata`。
- **worker 单例 + 串行队列**：`new-main.js:1248`（@565347/@565412 `shared/plugins/ocr.ts` 区）`loadWorker()` → `tesseract.createWorker("eng", tesseract.OEM.LSTM_ONLY, { workerPath: paths.ocrWorkerRuntimeFile(), langPath: paths.ocrLanguageDataDir(), gzip: true, cacheMethod: "none" })`；`resetWorker()` 失败终止并清空 promise；`queue2 = Promise.resolve()` 串行化。
- **识别入口**：`new-main.js:1248`（@566970）`recognizeText(input)`：`currentPluginActionRuntime("recognizeText")` 取插件运行时；`mimeType` 必须 `image/*`；`whitelist` 校验；图片 base64 无效报错、超过 16MB 报「OCR 图片不能超过 16 MB」（`MAX_IMAGE_BYTES=16*1024*1024`，@566453）；`OCR_TIMEOUT_MS=30000`（@568221）；错误时 `resetWorker()`。
- **插件 SDK 导出**：`new-main.js:1248`（@584871）SDK 导出表含 `recognizeText:()=>recognizeText` 与 `readXlsxFirstSheet:()=>readXlsxFirstSheet`。

**B. 表格 / Spreadsheet 运行时（sidepanel-platform-runtime 惰性加载）**

- **sidepanel-platform-runtime 成员**（asar，提取后计 sha256）：
  - `dist-electron/electron/browser/sidepanel-platform-runtime/spreadsheet-runtime.js` 2,803,183 B · sha256 `2d12391aeba80f1100de2e67ae9e1c1359023a01d8ab4dee39405ae800894475`
  - `…/exceljs-runtime.js` 1,357,405 B · sha256 `a64cd55a79a25f51a577e613658e121c0afed70f0635776b98c1424068591e69`
  - `…/tesseract-runtime.js` 857,962 B · sha256 `d49ea6682f8788410617f2b5e4e9cbda02f98c74d06114af5813cea438eada28`
  - `…/rolling-video-runtime.js` 140,252 B · sha256 `f70a3f2559c56710442b3193ec588fdae2489450c08889660a74b9c63b70596f`
  - `…/workbench-process.js` 15,174 B · sha256 `fd93729627564c2f4d7f876d18d3d523e9798c3955e694fd45e2b31630e93c3b`
  - 渲染资产 `dist/renderer/assets/SpreadsheetPreview-DnrrFcc2.js` 15,937 B · sha256 `c104d9652aabd1bdb4b47d34de922d1f7c81a722e3e893ac3b1d3ba8cfb3d4c6`；`SpreadsheetPreview-BGkRGk0V.css` 566 B · sha256 `1cd6f75c865801f31e803998d7d2c95151a4496e5c7dd94129980b4473abaafe`
- **惰性加载器**：`new-main.js:1`（@549386 `sidepanel-platform-runtime/lazy-loader.ts` 区）`loadSidePanelRuntimeModule(paths2)` → packaged 用 `ensureRuntimeRequire()(resolveBundledRuntimePath(__filename, paths2.output))`。
- **XLSX 读取入口**：`new-main.js:1248`（@564134）`loadSpreadsheetRuntime()` 加载 `spreadsheet-runtime.js`；失败抛 `SpreadsheetReadError("XLSX_RUNTIME_LOAD_FAILED", "Excel 解析组件加载失败…")`（@564309 `shared/plugins/spreadsheet.ts` 区）；`:1248`（@564524）`readXlsxFirstSheet(input)` 调 `readXlsxFirstSheetRuntime(input)`，非预期错映射 `XLSX_OPEN_FAILED`；`:1248`（@568402 起）`loadExcelJS()` 加载 `exceljs-runtime.js` 并提供 `round2` / `resolveNumFmt`（数字格式 integer/percent 等）。
- **表格→CSV**：`new-main.js:1247`（@503747）`csvCell(value)` + `tableToCsv(table)`（`table.columns[].header` + `table.rows[][]`）；`:1248`（@504647）批量落盘 `saveGeneratedFiles`，无表时 `ok:false, "没有要保存的 CSV 表格"`。
- **文件预览表格路径**：`new-main.js:1252`（@704756）`spreadsheetPreviewLimitsForMode(mode, overrides)`（full/compact 限额）；`:1252`（@707249）`parseSpreadsheetPreviewInWorker`（worker 内解析并写 `xlsx-preview-v1` 缓存键）。
- **其他**：`rolling-video-runtime.js` 属同一 sidepanel 运行时族（录屏，占位对照，非本项目标）。

### 2.2 ecclaw 侧（**已验证** + 反证）

- **已有（表格预览 / Markdown 表）**：
  - `electron/main/document-preview.ts:18-20` 注释：第二十三阶段 PPTX/XLSX 文本抽取（zip+XML）、第二十四阶段 XLSX 日期还原（`styles.xml` numberFormat）、第二十五阶段 XLSX 照搬 Excel 显示样式 + DOCX 表格转 Markdown；`:39` `XLSX_WORKBOOK_ENTRY='xl/workbook.xml'`；`:155/:170` 按 `xl/workbook.xml` 判别 xlsx；`:3279` 起「PPTX / XLSX 抽取」段（`XLSX_SHEET_RE` / `XLSX_SHARED_STRINGS_ENTRY` / `XLSX_STYLES_ENTRY` / `XLSX_TABLES_RE` / `XLSX_CHART_RE` 等）；`:6450` `parseXlsxTableLine(tableXml)`；`parseXlsxStyles` `:4659` 等。
  - `electron/main/browser-markdown.ts:141-142` `renderTable(nodes)`（GFM 管道表，表头取 thead 首行）；`:236-238` 表格节点渲染。
  - `resources/mcp/host-server.mjs:657` CSV 预览工具说明「首行作表头，正文按 Markdown 表格给出」。
- **仅有桩（插件 SDK 面）**：`electron/main/platform-actions.ts:141` `readXlsxFirstSheet: async () => null`（**静默返回 null，非 unsupported 抛错**）；`:143` `saveCSV: async () => null`；`:148` `saveXLSX: async () => null`；`:125` `unsupported` 判定函数（用于 `runAutomationScript` 等）。
- **反证搜索**（范围 `electron/ src/ resources/ tools/`，排除 `node_modules/.git/release/dist`）：
  - `\bocr\b|\bOCR\b` **0 行**（`tesseract` / `paddleocr` / `ocrWorker` / `createWorker` / `recognizeText` 文件零命中；早期 `ocr` 子串只命中 `docRel` 等误匹配，词边界复核为 0）。
  - `sidepanel-platform-runtime` = 0 · `spreadsheet-runtime` = 0 · `table-runtime` / `tableRuntime` = 0 · `exceljs` = 0 · `readXlsxFirstSheet` 仅 `electron/main/platform-actions.ts:141` 一处桩。
  - `package.json` 依赖检索 `xlsx|exceljs|duckdb|@duckdb*|tesseract.js|tesseract|sheetjs|papaparse` = **none**（零新增依赖铁律下现无任何表格/OCR 第三方库）。
- **结论**：表格侧「文档预览解析 + Markdown 表格渲染」已有；侧栏插件运行时（spreadsheet/exceljs/tesseract 惰性运行时）与 OCR 全链**缺位**；插件 SDK 的 xlsx/CSV 入口是 null 桩。

### 2.3 定性与缺口

- **定性：部分**（见 §2.2 证据与反证）。
- **缺口**：
  1. 侧栏平台运行时族（惰性加载的 spreadsheet/exceljs/tesseract runtime 与 worker 进程隔离）；
  2. 插件 SDK 真实现：`readXlsxFirstSheet`（当前 null 桩）/ `saveCSV` / `saveXLSX`；
  3. OCR 引擎与离线模型数据（tesseract.js wasm ×6 + 语言包）；
  4. `recognizeText` 插件动作与 16MB/30s 护栏；
  5. 表格→CSV 产物流水线（`tableToCsv` + `saveGeneratedFiles`）。
- **最小补位轮廓**：
  1. **表格运行时（零新增依赖可做）**：把 `platform-actions.ts:141` 的 `readXlsxFirstSheet` 接到现有 `document-preview.ts` 的 XLSX zip+XML 解析结果（复用 `XLSX_WORKBOOK_ENTRY` 判别与 `parseXlsx*` 系列，输出 `{columns, rows}` 形状对齐达笔 `tableToCsv` 消费面）；`saveCSV`/`saveXLSX` 接到既有文件库落盘（`library.ts`）；不需要引入 exceljs。
  2. **OCR（需人工裁决）**：离线 tesseract.js + wasm + `eng.traineddata.gz` 约 20 MB 资源，撞「零新增依赖」红线 ⇒ **链内只登记不实施**；若需立项，需用户裁决允许依赖/打包体积，主进程侧走与达笔同型的 worker 单例 + 串行队列 + 16MB/30s 护栏。
  3. 暴露面走既有 platform-actions / MCP 通用能力面，**保持宿主 MCP 恒 27、不新增第二个 MCP server**。
- **建议优先级**：表格运行时接线 **P2（中）**（原语已在 `document-preview.ts`，补的是接入真实现）；OCR **P3（低）**（依赖裁决前置，且当前无阻塞场景）。

---

## §3 能力⑤ DuckDB+dbqs

### 3.1 达笔侧（**已验证**）

**A. DuckDB 引擎（内嵌于 worker 二进制，非主进程）**

- **二进制**：`D:/Program Files/dabi/resources/dabiai-agentworkerd.exe` 117,421,256 B · sha256 `5cf3ede0461b40fa6c7f4b7332e9b0b89244dc3b78c71474e36b1ce15d8fdf1e`；latin1 字符串扫描：`duckdb` 命中 **4428** 次、`duckdb_` **464** 次、`read_xlsx` **2** 次、`DuckDB version %s (build %s)`（@95890552）。
- **绑定 Excel 扩展**：`D:/Program Files/dabi/resources/duckdb/excel.duckdb_extension` 22,675,990 B · sha256 `0e51d0c542dc2bd040e738a60837d083b8847a994f823a00d825be642c4f8945`；worker 内串证：`assembled the bundled DuckDB excel extension`（@88977087）、`could not assemble the Excel reader into …` / `failed to load the bundled DuckDB excel extension`（@88977289）、`excel.duckdb_extension` / `read footer half` / `create cache dir`（@88989128）、`bundled DuckDB excel extension is incomplete; xlsx cannot be read`（@88990024）、`DuckDB version . requires the extension`（@95929792）。
- **xlsx→SQL 组装**（@88988792）：`SELECT * FROM read_xlsx(..)`，参 `sheet=` / `all_varchar=true` / `ignore_errors=true` / `range=..A1:` / `header=` / `preview_rows` / `sheetshint`，随后 `CREATE VIEW .. AS SELECT * FROM ..;`；另有 `query_table` 的 `json_path` 校验 `SELECT json_type(..) FROM read_text(..)`（@88977237/@88989299）与「invalid table name … use letters, digits, and underscore」。
- **主进程侧 DuckDB 引用**：`new-main.js` 中 `duckdb` / `DuckDB` 关键词 **0** 命中 ⇒ DuckDB 完全在 worker 内运行（**推断**：worker 内置工具面经 `BOUNDARY_DBQS_MCP_URL` 等通道对外暴露；工具名未在快照逐行核实 ⇒ 标未验证）。

**B. dbqs-mcp 网关（独立本机 MCP 服务，**不是 DuckDB**）**

- **安装态**：`D:/Program Files/dabi/resources/dbqs-mcp/gateway.cjs` 262,422 B · 7,693 行 · sha256 `3e960a9b53164481451a43c829cfac8cf99c1de542c32a08452699402acfc70f`；源模块注释：`electron/dbqs-mcp/gateway.ts`（L7624 起 `createGateway(options)`：JSON-RPC 2.0 分发、`initialize` 校验、`notifications/cancelled` 取消、`Duplicate request ID`、abort 语义）、`mcp-protocol.ts`（`MCP_PROTOCOL_VERSION="2025-06-18"`）、`runner.ts`（`MerchantRunner`，含 `RISK_PATTERN=/rgv587|punish|captcha|风控|安全策略|429|rate limit|限流/i` 风控）、`mcp-server.ts`、`keywords.ts`、`validation.ts`、`host-tools.ts`、`plugin-method-tools.ts`。
- **MCP 服务器与工具**（`gateway.cjs:7522` `new McpServer({ name: "dbqs-mcp", version: "2.2.2" })`；13 个 `registerTool`）：`dabi_browser_request`（:7446） · `call_plugin_method`（:7494） · `fetch_page_resources`（:7562） · `get_fetch_result`（:7574） · `sycm_list_accounts` · `sycm_create_account` · `sycm_update_account` · `sycm_delete_account` · `sycm_finish_task` · `sycm_list_scripts` · `sycm_eval_script` · `sycm_check_session` · `sycm_fetch_search_keywords`（:7582-7594）。
- **关键字复核**：`gateway.cjs` 内 `duckdb` **0** · `sql` **0** ⇒ dbqs-mcp 是**浏览器取数（生意参谋）MCP 网关**，与 DuckDB 无关；两者同列目标项但属两条独立设施。
- **宿主接线**：`new-main.js:1`（@70069）`dbqsMcpGateway()` = packaged `resourcesPath/dbqs-mcp/gateway.cjs`（dev `dist-business/dbqs-mcp/gateway.cjs`）；`:4680`（@4310759）`createMcpGateway({ browser, callPluginMethod, runsRoot: localRuntimeDir/run/dbqs-mcp, outputRoot: resourceRoot/达比取数 })`；`:4680`（@4317491）`dbqsMcpUrl: privateBrowserBridgeRef?.mcpEndpoint`；`:2867`（@2180781）worker 环境变量 `BOUNDARY_DBQS_MCP_URL`；`new-main.js` 中 `dbqs` 共 8 处。
- **安装态目录复核**：`D:/Program Files/dabi/resources/` 下含 `dbqs-mcp/`、`duckdb/`、`ocr-runtime/`、`python-runtime/` 等；`platform-packages/`（21 包）中 `duckdb|dbqs` 零命中。

### 3.2 ecclaw 侧（**已验证** + 反证）

- **反证搜索**（范围 `electron/ src/ resources/ tools/`，排除 `node_modules/.git/release/dist`）：
  - `duckdb` = **0** · `dbqs` = **0** · `parquet` = **0** · `alasql` = **0** · `exceljs` = **0**（大小写不敏感）。
  - 全仓 `duckdb|dbqs` 仅命中 `docs/` 文档（`docs/relay.json`、`docs/plan-relay-c60.md`、`docs/逆向分析-dabi-vs-openclaw.md`），非产品码。
  - `package.json` 依赖检索 `duckdb|@duckdb*|exceljs|xlsx|papaparse` = **none**。
- **结论：产品码零 DuckDB/零 dbqs 实现，无相关依赖**。

### 3.3 定性与缺口

- **定性：缺位**（关键词 + 零命中范围见 §3.2）。
- **缺口**：嵌入式 DuckDB 查询引擎与 xlsx 扩展 · `read_xlsx`/`query_table` SQL 工具面 · dbqs-mcp 类独立取数 MCP 网关（13 工具）· 取数产物落盘目录与风控重试。
- **最小补位轮廓**：① **不新增第二个 MCP server、宿主 MCP 恒 27** 的红线下，dbqs-mcp 类网关**不能**直接挂成宿主 MCP（C60 全局红线明确）；若未来要接，只能作为平台包动作/现有能力面内的子进程调用或另立候选由用户裁决；② DuckDB 需引入二进制/扩展（22.7 MB 扩展 + 引擎）撞「零新增依赖」红线 ⇒ **链内只登记**，需用户裁决；③ 若仅需表格查询能力，优先走 §2 的 XLSX→表格对象→CSV/Markdown 最小路径（零依赖，已覆盖取数产物消费面）；④ 取数网关类需求优先复用现有平台包通道（C59 已扩面的平台包体系）。
- **建议优先级：P3（低）** —— 依赖体积与架构面大（独立 MCP 网关撞 MCP 红线），当前无阻塞场景；属触发式立项。

---

## §4 环 4 交叉抽查锚点（每项 ≥1 条一手证据，可直接复跑）

| 能力 | 建议复核锚点 |
|---|---|
| ④ 侧栏 OCR+表格运行时 | 达笔：`sha256sum "D:/Program Files/dabi/resources/dbqs-mcp/gateway.cjs"` 见 §3；OCR `new-main.js:1248`（@565602 `createWorker("eng",LSTM_ONLY)`、@566970 `recognizeText`、@568221 `MAX_IMAGE_BYTES=16MB/OCR_TIMEOUT_MS=30s`）；`new-main.js:1`（@65473 `ocrRuntimeDir`）；`new-members.json` 成员 `sidepanel-platform-runtime/spreadsheet-runtime.js` 2,803,183 B sha256 `2d12391a…`、`exceljs-runtime.js` 1,357,405 B sha `a64cd55a…`、`tesseract-runtime.js` 857,962 B sha `d49ea668…`；`D:/Program Files/dabi/resources/ocr-runtime/tessdata/eng.traineddata.gz` 2,952,873 B。ecclaw：`electron/main/document-preview.ts:18-20/:3279/:6450`、`browser-markdown.ts:141-142`、`platform-actions.ts:141-148` 桩；`grep -rniE '\bocr\b|tesseract|sidepanel-platform-runtime|exceljs' electron src resources tools` = 0 |
| ⑤ DuckDB+dbqs | 达笔：`duckdb/excel.duckdb_extension` 22,675,990 B sha256 `0e51d0c5…`；`dabiai-agentworkerd.exe` 117,421,256 B sha256 `5cf3ede0…` 内 `read_xlsx`/`bundled DuckDB excel extension`/`DuckDB version %s`；`dbqs-mcp/gateway.cjs` 262,422 B sha256 `3e960a9b…` `:7522` `McpServer("dbqs-mcp","2.2.2")` + 13 个 `registerTool`（:7446-7594）；`new-main.js:1`（@70069 `dbqsMcpGateway`）、`:4680`（@4310759 `createMcpGateway`）与 `dbqs` 关键词 0 duckdb。ecclaw：`grep -rniE "duckdb|dbqs|parquet" electron src resources tools` = 0；`package.json` 相关依赖 none |

---

## §5 纪律自证（本环）

- **零产品代码改动**：只写本文件 + `C:\Temp\ecclaw-verify\c60-s3\*` 探针/提取副本 + 台账 patch（经闸门）；`electron/` `src/` `resources/` `tools/` 未改。
- **零 git 写**（无 commit/push/tag/stash/checkout）· **零文件删除** · **达笔安装态/宿主快照只读**（仅 `readFileSync` + 向 `C:\Temp\ecclaw-verify\c60-s3\asar\` 提取副本，未写达笔任何路径）。
- **宿主 MCP 工具数**：`grep -coE "name: *'[a-zA-Z0-9_.-]+'" resources/mcp/host-server.mjs` = **27**（本环实测）。
- 门禁四表与全量 L1 本环不跑（纯文档取证环；按计划文由环 4 统一验证）。
- 台账补丁：三笔合一（`stage_done` 3 + `bump_current_stage` + `next_session_id` + `append_stage` 4 + `ledger_docs_append` + `notes_append`），经 `docs/relay/relay-ledger.ps1` 闸门 DryRun + commit；patch 文件 `docs/relay/c60-stage3-*.json`。
- 下一环 prompt 推进：按实测锚点改写 `docs/relay/next-relay-prompt.txt`（环号/产物名/会话 id/下一环名，其余不动；含 completion rule 两端）。

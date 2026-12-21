# stage-1 · C61 环 1 取证与设计（零产品改动）

> 链 `relay-chain-20261221-081408`（tag `1221-0814`）· link `relay-01of04` · stage 1 · session `20b393ae-67c8-456c-a93d-c6b1e65f2003`
> 写集（本环只写此文件 + `C:/Temp/ecclaw-verify/*` 探针）：`docs/relay/stage-1-c61-inventory.md`
> 一手证据全部为本环实读；`已验证`= 实读/实测，`推断`= 由证据外推。

## 0. 结论（先看这里）

- 三处桩在 `electron/main/platform-actions.ts` 的 `RUNNER_SCRIPT` 注入 SDK 对象里，当前值均为 `async () => null`（L141 / L143 / L148），位于 `globalThis[Symbol.for('com.dabiai.plugins.sdk')]`（L126-150）。
- runner 子进程已有两条 RPC 通道：`{type:'eval'}`（L88-95 发，主进程 L327-333 处理）、`{type:'op'}`（L96-103 发，L334-341 处理），回包统一 `{id, ok, value|error}`（L118-123）。**最窄接线 = 新增第三条 `{type:'library'}` RPC**，在 `runRunner` 的 `child.on('message')` 就地处理，不改 `browser-host` / `write-guard`。
- `document-preview.ts` 的 XLSX zip+XML 解析可复用面充足：`readZipEntries`（L2771）、`normalizeXlsxEntries`（L2760）、`parseSharedStrings`（L4435）、`parseXlsxStyles`（L4659）、`resolveFormatCode`/`renderNumericCell`/`renderTextCell` 等；`parseXlsxSheet`（L6604-6791）返回的是**展示文本行**（` | ` 拼接 + `[公式:…]` 标记 + 颜色标记），不能直接当 `{columns, rows}`，需新增一个矩阵型内部解析函数（复用同一批解码/渲染函数）。
- `library.ts` 已有 `<state>/file-library/files/` 平铺落盘语义（`saveMarkdownFile` L119-137：`名字.md` → `名字-1.md` → `名字-2.md` 递增不覆盖）；新增一个通用的 `saveLibraryFile(base, ext, content)` 即可复用，`saveXLSX` 可写**最小 zip**（`fflate` 已是既有依赖，`package.json:28`），无需新包。
- 达笔侧（C:/Temp/dabi-3028/app.asar，43,903,546 B，sha256 `C6CF3F0F…`）已定位三处同名语义（**已验证**）。
- **零新增依赖**：`fflate` 已有（`package.json:28` `"fflate": "^0.8.3"`），`package.json` / `pnpm-lock.yaml` 不改。

## 1. 三处 SDK 桩与调用契约（已验证）

文件 `electron/main/platform-actions.ts`：
- `RUNNER_SCRIPT` = 字符串数组 `join('\n')`（L70-259），经 `spawn(process.execPath, ['-e', RUNNER_SCRIPT, runtimePath, JSON.stringify(spec)], { env: {ELECTRON_RUN_AS_NODE:'1'}, stdio:['ignore','pipe','pipe','ipc'] })` 起子进程（L285-293）。
- SDK 对象（L126-150）：`version:1`、`logger`、`updateActionStatus`、`browser.{eval,click,scroll,interceptNext,waitForNavigation}`、`evalPage`、`matchURL`、`requestAPI`(unsupported)、`runAutomationScript`(unsupported)、**`readXlsxFirstSheet: async () => null` (L141)**、`resourceCache`、**`saveCSV: async () => null` (L143)**、`saveImages`、`saveMarkdown`、`saveFiles`、`saveVideos`、**`saveXLSX: async () => null` (L148)**、`saveText`。
- SDK 在子进程 `globalThis[Symbol.for('com.dabiai.plugins.sdk')]`；包内 runtime 经 `createRequire(runtimePath)` 加载（L151-158），执行模式 `data-query / observe / extract / action`（L160-255）。
- RPC 现有实现：`rpcEval(source, options)` 发 `{type:'eval', id, source, timeoutMs}`（L88-95）；`rpcOp(op, params, options)` 发 `{type:'op', id, op, params, timeoutMs}`（L96-103）；`pending` Map + `process.on('message')` 收 `{id, ok, value|error}`（L104-124）。**错误只传字符串 `msg.error`**（L123），无 code 字段。

主进程 `runRunner`（L272-385）：
- `child.on('message')`（L325-370）：`eval` → `host.eval`（L327-333）；`op` → `host.runOp(op, params, {timeoutMs, source})`（L334-341）；`observations`（L342-353）；`poll-event`（L354-362）；`result`（L363-366）；`error`（L367-369）。
- 入口：`runDataQuery`（L397-419，30s 超时）、`runPageAction`（L422-445，60s）、`runPageExtract`（L448-466，60s）、`runPageObserve`（L516-542，45s）、`startContinuousObserve`（L560-605）。

`host-service.ts`：
- `hostRunAction(packageId, capability, payloadJson?, url?, source)` L262-279 → `runPageAction(runtime, capability.trim(), payload, h, source)` L278；`hostRunExtract` L297-306；`hostRunObserve` L317+。
- `hostSavePageMarkdown()` L899-911：`requireHost().extractContent()` → `buildSavedMarkdown` → `saveMarkdownFile(title, markdown)`（达笔式 saveMarkdown 先例：**主进程直接调 library 落盘**）。
- 渲染/IPC 入口：`electron/main/index.ts:563` `hostRunAction(...)`；`index.ts:607` `hostSavePageMarkdown()`。
- MCP 面：`resources/mcp/host-server.mjs:274` 定义 `ecclaw_run_action`、`:727` 分发；同族 `ecclaw_run_data_query/extract/observe`（:291/:306/:320 / :734/:741/:747）。宿主 MCP 工具数恒 **27**，**本链不新增 MCP 工具、不改 `mcp-bridge.ts`**（三桩经既有 action → runner → SDK 路径即可达）。

## 2. 达笔侧对应语义（已验证，只读）

证据：从 `C:/Temp/dabi-3028/app.asar`（43,903,546 B，sha256 `C6CF3F0F19788E09B1D9D54B47AD1A205ADB522BAEB91DCF7AE5C7C67A6FF6F0`）只读抽取（临时件在 `C:/Temp/ecclaw-verify/`）：
- `dist-electron/electron/browser/sidepanel-platform-runtime/spreadsheet-runtime.js`（2,803,183 B，sha256 `8ECC39531CAE83A8DB146F1DCB04C39047A9796EBE46F5A9B12A468B8655176A`）
- `dist-electron/electron/main.js`（4,334,035 B，sha256 `A0ED89304D92138FF95FF0E04529D244FE49DFD2C838D796BA5AD3A68FABB4F9`）

### 2.1 `readXlsxFirstSheet`
- 主进程 `main.js` 的 `shared/plugins/spreadsheet.ts`：`async function readXlsxFirstSheet(input)` 懒加载 spreadsheet-runtime 并调 `readXlsxFirstSheetRuntime(input)`；异常包成 `SpreadsheetReadError(code, message, cause)`，默认 code `XLSX_OPEN_FAILED`。
- `readXlsxFirstSheetRuntime(input)`（spreadsheet-runtime.js 内）：in = `{ bytes?: ArrayBuffer|TypedArray|number[], base64?: string }`；无输入 ⇒ 抛 `XLSX_INPUT_MISSING`；SheetJS 打开失败 ⇒ `XLSX_OPEN_FAILED`；工作簿无效 ⇒ `XLSX_WORKBOOK_INVALID`；无首个工作表 ⇒ `XLSX_SHEET_MISSING`；`sheet_to_json` 失败 ⇒ `XLSX_ROWS_FAILED`。返回 `{ sheetName, rows, cells }`，其中 `rows = XLSX.utils.sheet_to_json(sheet)`（首行为键的对象数组），`cells = { "A1": { value, linkTarget? } }`。
- 该文件内另有 `parseSpreadsheetPreview`（富预览，带 `MAX_XLSX_UNCOMPRESSED_BYTES=256MB` / `MAX_XLSX_ZIP_ENTRIES=20000` / `MAX_CELL_TEXT_CHARACTERS=16384` 等限额）。

### 2.2 `saveCSV`
- `main.js` 内 `async function saveCSV(input)`：in = `{ tables: [{ fileName?, columns: [{ key?, header?, ... }], rows: [{ ... }] }], path?, ... }`。
- `csvCell(value)`：`text = value==null ? '' : String(value)`；`/[",\r\n]/.test(text)` ⇒ `"${text.replace(/"/g,'""')}"`，否则原样。
- `tableToCsv(table)`：若任一 `column.header !== ''` 输出表头行；每行按 `columns` 顺序取 `row[column.key]` 经 `cellText` 再 `csvCell`，`,` 拼接；整表前缀 **UTF-8 BOM `\uFEFF`**，行分隔 **CRLF `\r\n`**。
- `ensureCsvFileName(name, index)`：`(name.trim() || 'table-<index+1>')` 去掉 `[\\/:*?"<>|]`、空白压成一个空格、去首尾空白、去 `.xlsx`/`.csv` 后缀，仍空则 `table-<index+1>`，拼 `.csv`。
- tables 为空 ⇒ 返回 `{ ...input, ok:false, saved:[], message:'没有要保存的 CSV 表格' }`；正常返回 `{ ...input, ok, saved:[{fileName,path,...}], dataDir, message }`（经 saveGeneratedFiles 落盘）。

### 2.3 `saveXLSX`
- `main.js` 内 `async function saveXLSX(input)`：in = `{ workbooks: [{ fileName?, sheets: [{ name?, ... }] }], emptyText?, defaultFontName?, path?, ... }`。
- 用 ExcelJS（1.36MB runtime）构建工作簿写 buffer；`safeFileName2(value,index)` 同 CSV 净化（fallback `workbook-<index+1>`）拼 `.xlsx`；`safeSheetName` 去 `[\\/?*[\]:]`、去首尾 `'`、空白压缩、≤31 字符、大小写不敏感去重（重名加 ` (2)`…）。
- workbooks 为空 ⇒ `{ ok:false, saved:[], message:'没有要保存的 Excel 工作簿' }`；生成异常 ⇒ `{ ok:false, saved:[], message:'Excel 生成失败：…' }`；正常返回 `{ ...input, ok, saved, dataDir, message }`。

## 3. ecclaw 既有可复用面（已验证）

### 3.1 `electron/main/document-preview.ts`（XLSX 解析）
- 常量：`XLSX_WORKBOOK_ENTRY='xl/workbook.xml'`（L39）、`MAX_FILE_BYTES=64MB`（L41）、`MAX_ENTRY_BYTES=16MB`（L43）、`MAX_CHARS=200000`（L47）。已导入 `unzipSync from 'fflate'`（L5）与 `{ app } from 'electron'`（L4）。
- `resolveLibraryFile(filePath)`（L71-87）：只允许 `<state>/file-library/files` 内文件，`path.relative` + `realpathSync` 防穿越/符号链接，越界抛 `路径越界：只允许访问文件库内的文件`。
- `readZipEntries(filePath, match)`（L2771-2776）：读文件 → `unzipSync(data, { filter })`（按 `originalSize <= MAX_ENTRY_BYTES`）→ `normalizeXlsxEntries`（L2760-2768，主命名空间前缀归一）。
- `readZipEntries` 仅接受**磁盘路径**（`fs.readFileSync`）；若要支持 `bytes/base64`，环 2 需加一个同构的 `normalizeXlsxEntries(unzipSync(bytes, {filter}))` 小分支。
- 解析链（`extractXlsxText` L7550-7791 内）：`decodeEntry(workbook)` → `parseSharedStrings(…, sharedRich)`（L4435）→ `parseRels`（L3354）+ `resolveRelTarget` → `parseXlsxStyles`（L4659）→ `date1904` 探测（L7587）→ 工作表清单（`<sheet name r:id state>`，L7589-7607，兜底按 `xl/worksheets/*.xml` 排序）→ 首个工作表取 `sheets[0]`（达笔 `SheetNames[0]` 同序）。
- `parseXlsxSheet(xml, shared, styles, date1904, extras, cellMap, sharedRich)`（L6604-6791）：逐 `<row>`/`<c>`（`r`/`t`/`s` 属性），处理 `t="s"`（sharedStrings）、`inlineStr`、`b`、数值 `renderNumericCell`（日期还原/格式码）、文本 `renderTextCell`、公式/批注/颜色标记；**输出 `string[]` 展示行**（` | ` 拼接、补空、末尾去空、带 `[公式: …]`/颜色后缀）⇒ **不可直接复用为 `{columns, rows}`**。
- 可复用而不必重写的：zip 读取 + 命名空间归一、`parseSharedStrings`、`parsePublish`/`parseRels`、`parseXlsxStyles`、`resolveFormatCode`（L4659 区）、`renderNumericCell`、`renderTextCell`、`decodeXmlEntities`、`colFromRef`/`colLetters`、`cellRawValue`。
- 预览套件既有：`tools/suites/phase3x-e2e.cjs`（XLSX 预览断言，夹具 `tools/fixtures/table.xlsx` / `empty.xlsx` 等，见 `tools/fixtures/`）。

### 3.2 `electron/main/library.ts`（落盘）
- `libraryDir()`（L76-79）→ `{ dir: paths.fileLibraryDir(), filesDir: path.join(dir,'files') }`。
- `listFiles()`（L82-97）平铺读 `files/`；`readFile()`（L99-108）仅 `startsWith(path.resolve(root))` 守卫。
- `saveMarkdownFile(fileName, content)`（L119-137）：`fs.mkdirSync(dir,{recursive:true})`；基名净化走 `markdownBaseName`（`electron/main/browser-markdown.ts:330`）；`name = base.md` → 存在则 `base-1.md`、`base-2.md`（`for i=1;i<1000`）⇒ 不覆盖；`fs.writeFileSync(target, content, 'utf8')`；返回 `FileEntry {name,path,size,modifiedAt}`。
- `library.ts` / `paths.ts` 依赖 `electron`（`paths.ts:1 import { app } from 'electron'`）⇒ **`platform-actions.ts` 不得静态 import `library.ts`/`document-preview.ts`**，否则纯 Node 自测（`taobao-package.selftest.mjs` 直接 `import('../platform-actions.ts')`）会因 `electron` 解析失败。**环 2/3 一律在 RPC 处理函数内用动态 `await import('./document-preview')` / `await import('./library')`**（仅在实际调用 RPC 时加载）。

### 3.3 既有自测与自测入口
- `electron/main/platform-package/taobao-package.selftest.mjs`（C59 基线 **86/0**）：顶部 `registerHooks` 支持无扩展名 `./x` → `./x.ts`；`check(name, ok, detail)` 风格；L323 `const { runPageAction } = await import('../platform-actions.ts')`；L324-333 `stubHost`（`info/eval/runOp/enableNetworkCapture`）；L334-399 直接跑 `runPageAction`。**这是本链两环加断言的目标自测**（只加断言，不新增套件 ⇒ L1 套件数不变）。
- 门禁登记格式：`docs/relay/c46-gate-baseline.md` 按环新增一节（见 §七/§八/§十一），表格列：自测文件 | 原基线 | 新基线 | 增量 | 增量理由。
- 纯 Node（v26.13.0）下动态 `import('./document-preview.ts')` 会触发 `import { app } from 'electron'` 链接错 ⇒ 测试路径二选一（环 2 按此实现）：
  1. 断言 RPC 处理函数与纯函数（矩阵解析）的**行为**：把 `parseXlsxSheetMatrix(xml, shared, styles, date1904)` 做成 `document-preview.ts` 导出，同时 `platform-actions.ts` 的处理入口导出 `handleLibraryRpc(op, params)`；selftest 用 `registerHooks({ load })` 给 `electron` 提供虚拟桩（`export const app = { getPath: () => <tmp> }`）或把 `parseXlsxSheetMatrix` 的输入（entries/解压后 XML）直接喂纯函数（**优先后者：不加载 electron**）。
  2. 源码级断言（照 C59 环 3 先例）：核 RUNNER_SCRIPT 内三桩已改为 `rpcLibrary(...)`、`msg.type === 'library'` 处理器存在、动态 import 写法、`mcp-bridge.ts` 未被改 / MCP 工具数 27。

## 4. 最窄接线设计（Y1 产出）

### 4.1 RPC 消息形状（新增第三条通道）
- runner → 主进程：`{ type: 'library', id: <number>, op: 'read-xlsx-first-sheet' | 'save-csv' | 'save-xlsx', params: {...}, timeoutMs?: number }`。
- 主进程 → runner 回包沿用既有协议：`{ id, ok: true, value }` 或 `{ id, ok: false, error, code? }`（`code` 为新增可选字段；runner 收包 L118-123 改成失败时把 `msg.code` 挂到 `Error.code`，无 code 时行为与现状完全一致）。
- `RUNNER_SCRIPT` 新增 `rpcLibrary(op, params, options)`（与 `rpcOp` 同构，仅 `type:'library'`）。
- 三桩替换（L141/143/148）：
  - `readXlsxFirstSheet: (input, options) => rpcLibrary('read-xlsx-first-sheet', { input: normalizeXlsxInput(input) }, options)`
  - `saveCSV: (input, options) => rpcLibrary('save-csv', { input: input || {} }, options)`
  - `saveXLSX: (input, options) => rpcLibrary('save-xlsx', { input: input || {} }, options)`
  - `normalizeXlsxInput(input)`（子进程内）：若 `input.bytes` 存在且非 null，转 `base64 = Buffer.from(bytes…).toString('base64')` 并删除 `bytes`（IPC 默认 JSON 序列化，TypedArray/ArrayBuffer 不能原样过）；`path`/`fileName`/`base64` 原样透传。
- `runRunner` 的 `child.on('message')` 新增分支：`msg.type === 'library'` → `handleLibraryRpc(String(msg.op ?? ''), msg.params ?? {})`（导出自 `platform-actions.ts`，动态 import 重模块）→ `.then(v => sendToChild({id, ok:true, value:v})).catch(e => sendToChild({id, ok:false, error:e.message, code:e.code}))`。
- 超时：`runPageAction` 60s 共用；`saveXLSX` / 大 xlsx 由同一 `timeoutMs`（options.timeoutMs 透传；缺省沿用 runRunner 的 60s）。

### 4.2 `readXlsxFirstSheet` 契约（Y2）
- 入参（runner 侧对外，兼容达笔 + ecclaw 文件库）：
  - `{ path?: string }`：文件库内路径（绝对或相对）；主进程经 `resolveLibraryFile(path)` 守卫，越界 ⇒ 拒（code `XLSX_PATH_REJECTED`）。
  - `{ fileName?: string }`：等价于 `resolveLibraryFile(path.join(<files dir>, fileName))`。
  - `{ base64?: string }` / `{ bytes?: number[]|TypedArray|ArrayBuffer }`（runner 归一成 base64）：主进程在内存解 zip（新增 `extractXlsxFirstSheetFromBytes`）。
  - 均缺 ⇒ 抛 code `XLSX_INPUT_MISSING`。
- 上限：文件 > 64MB（`MAX_FILE_BYTES`）⇒ `XLSX_FILE_TOO_LARGE`；zip 条目 > 16MB（`MAX_ENTRY_BYTES`，复用 readZipEntries 过滤）⇒ 跳过该条目；首表 `MAX_SHEET_ROWS=5000`、`MAX_SHEET_COLS=200`、单格文本 ≤ 16384 字符（对齐达笔 `MAX_CELL_TEXT_CHARACTERS`）⇒ 超限截断并置 `truncated:true`。
- 返回：`{ sheetName: string, columns: string[], rows: string[][], truncated: boolean }`：
  - 首表 = `workbook.xml <sheets>` 第一项（兜底 `xl/worksheets/*.xml` 排序首项）；
  - `columns` = 第 1 行按列号 0..maxCol 展开的渲染文本（空列 `''`）；`rows` = 第 2..N 数据行，逐行补到 `columns.length`（列数不足补 `''`，全空行跳过）；
  - 单元格取值复用 `parseSharedStrings` / `parseXlsxStyles` / `renderNumericCell`（日期序列号还原，`date1904` 探测）/ `renderTextCell`（文本格式码）/ `decodeXmlEntities`；**不带**预览的 `[公式:…]`/颜色/批注标记（纯值）；数值用渲染后的文本。
  - 空表（无行）⇒ `{ sheetName, columns: [], rows: [], truncated:false }`，不抛错。
  - 坏文件/非 xlsx ⇒ Promise 拒绝，code：`XLSX_OPEN_FAILED` / `XLSX_WORKBOOK_INVALID` / `XLSX_SHEET_MISSING`（对齐达笔命名）。
  - **与达笔唯一有意的形状差异**：`rows` 为矩阵 `string[][]`（保重复列头/空列头不丢数据），达笔为对象数组；文档在 inventory 写明，调用点以 ecclaw 契约为准（Y1 判据允许）。
  - 只读：不写盘、不改文件（`fs.readFileSync` 只读；bytes 路径纯内存）。
- 新增导出（`document-preview.ts`）：`export function extractXlsxFirstSheet(filePath: string): XlsxFirstSheet`（磁盘）与内部/导出 `extractXlsxFirstSheetFromBytes(bytes: Uint8Array): XlsxFirstSheet`；新增 `parseXlsxSheetMatrix(sheetXml, shared, styles, date1904)`（纯函数，复用现有渲染函数；不改 `parseXlsxSheet`）。

### 4.3 `saveCSV` 契约（Y3）
- 入参：`{ tables: Array<{ fileName?: string; columns: Array<{ key?: string; header?: string } | string>; rows: Array<Record<string, unknown>> }> }`（`columns` 为字符串时视作 `{key: s, header: s}`；`rows` 为数组时按列序取值——兼容两种）。`path` 字段忽略（ecclaw 文件库平铺，无子目录）。
- 编码：`\uFEFF` BOM + CRLF；表头行仅当任一 `header !== ''` 时输出；`csvCell` 规则逐字对齐达笔（`/[",\r\n]/` → 双引号包裹 + `""` 转义）；`null/undefined` → `''`。
- 文件名：`ensureCsvFileName(table.fileName, index)`（达笔同规则）+ `library.saveLibraryFile(base, 'csv', content)` 递增不覆盖；路径穿越/非法名（`..`、`/`、`\`、保留设备名）在主进程拒（code `FILENAME_INVALID`）。
- 返回：`{ ok: true, saved: FileEntry[], dataDir: string }`；`tables` 为空 ⇒ `{ ok:false, saved:[], message:'没有要保存的 CSV 表格' }`（不抛错）；单文件 > 16MB ⇒ `{ ok:false, saved:[], message:'CSV 内容过大' }`。

### 4.4 `saveXLSX` 契约（Y3，零依赖最小 zip）
- 入参：`{ workbooks: Array<{ fileName?: string; sheets: Array<{ name?: string; columns?: Array<{key?: string; header?: string}|string>; rows?: Array<Record<string, unknown> | Array<unknown>> }> }> }`。
- 写法（`fflate.zipSync`，已有依赖）：每 workbook 生成最小 OOXML 包：`[Content_Types].xml`、`_rels/.rels`、`xl/workbook.xml`、`xl/_rels/workbook.xml.rels`、`xl/worksheets/sheetN.xml`。单元格一律 `<c r="A1" t="inlineStr"><is><t xml:space="preserve">…</t></is></c>`（`document-preview.ts` 的 `parseXlsxSheet` 已支持 `inlineStr`，且 `extractXlsxFirstSheet` 回读一致）；XML 转义 `& < > " '`。
- 表名：`safeSheetName` 规则（去 `[\\/?*[\]:]`、去首尾 `'`、≤31 字符、大小写不敏感去重 ` (2)`）；文件名：`safeFileName2` 规则（fallback `workbook-<index+1>`）+ `.xlsx` + `saveLibraryFile` 递增不覆盖。
- 返回：`{ ok: true, saved: FileEntry[], dataDir: string }`；`workbooks` 为空 ⇒ `{ ok:false, saved:[], message:'没有要保存的 Excel 工作簿' }`；生成/落盘异常 ⇒ `{ ok:false, saved:[], message:'Excel 生成失败：…' }`（对齐达笔）；单文件 > 16MB ⇒ 失败 message。
- 回读一致性：写出的 `.xlsx` 经 `extractXlsxFirstSheet` 读回得到同值矩阵（环 3 断言）。

### 4.5 `library.ts` 新增最小抽象（Y3）
- `export function saveLibraryFile(base: string, ext: string, content: string | Buffer): FileEntry`：
  - 校验 `base`：trim 后非空；不含 `[\\/:*?"<>|]`、控制字符、`..`；不以 `.`/空格结尾；非 Windows 保留名（CON/PRN/AUX/NUL/COM1-9/LPT1-9）；否则 `throw Object.assign(new Error('文件名非法'), {code:'FILENAME_INVALID'})`。
  - `mkdirSync(dir,{recursive:true})`；`name = base.ext` → 存在递增 `base-1.ext`…（上限 999，`for i=1;i<1000`，与 `saveMarkdownFile` 同口径）；`writeFileSync(target, content)`（`Buffer` 原样、字符串 utf8）；返回 `FileEntry`。
  - `saveMarkdownFile` 保持原逻辑不动（不回归）。

### 4.6 环 2/3 实际拟改文件（均在计划 §5 授予写集内）
- 环 2（Y2）：`electron/main/platform-actions.ts`（RPC 通道 + 三桩中 `readXlsxFirstSheet` 接线 + `handleLibraryRpc` 导出）· `electron/main/document-preview.ts`（新增 `extractXlsxFirstSheet` / `extractXlsxFirstSheetFromBytes` / `parseXlsxSheetMatrix` 与 bytes 解压分支）· `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· `docs/relay/c46-gate-baseline.md`（新增节登记）· `docs/relay/stage-2-c61-inventory.md`。`host-service.ts` / `types.ts` 预计**不改**（若需类型再加，仍在上限内）。
- 环 3（Y3）：`electron/main/platform-actions.ts`（`saveCSV` / `saveXLSX` 接线 + `handleLibraryRpc` 增两 op）· `electron/main/library.ts`（`saveLibraryFile`）· `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· `docs/relay/c46-gate-baseline.md`（新增节登记）· `docs/relay/stage-3-c61-inventory.md`。`document-preview.ts` 若需最小导出调整可改；否则不改。
- 禁改：`package.json` / `pnpm-lock.yaml` · `electron/main/mcp-bridge.ts` · 其它产品目录 · 门禁阈值与白名单 · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1`。

## 5. Y2 / Y3 判据（草案，与计划文一致）

### Y2（环 2）
- `readXlsxFirstSheet` 真实现：文件库路径 + base64/bytes 两路；正常多列多行 → `{columns, rows}` 正确（复用 `tools/fixtures/table.xlsx` 或内存最小 xlsx）；单行表 → `rows:[]`、`columns` 为表头；空表 → `{columns:[],rows:[]}`；坏文件/不存在/越界路径 → 失败 code 而非未捕获异常；只读不写盘。
- 断言并入 `taobao-package.selftest.mjs`（基线 86/0 → 新基线登记于 c46-gate-baseline）；`pnpm typecheck` RC=0；零新增依赖。
- 交付 `docs/relay/stage-2-c61-inventory.md` + 实际改动文件清单。

### Y3（环 3）
- `saveCSV` / `saveXLSX` 经 RPC 落 `<state>/file-library/files/`：CSV 含逗号/引号/换行内容落盘可读（BOM+CRLF+转义）；同名递增不覆盖；路径穿越/非法名被拒（`FILENAME_INVALID`）；`saveXLSX` 最小 zip 写出且 `extractXlsxFirstSheet` 回读一致；空输入失败契约。
- 断言并入 `taobao-package.selftest.mjs`（登记新基线）；`pnpm typecheck` RC=0；零新增依赖。
- 交付 `docs/relay/stage-3-c61-inventory.md` + 实际改动文件清单。

### 环 4（验证收尾）注意
- 全量 L1 基线 112 套 / 3514 断言 / 3509 PASS / 0 FAIL / 5 SKIP；宿主 MCP 工具数恒 27；`package.json` / `pnpm-lock.yaml` 与 HEAD `82464ed` 字节比对未变；门禁四表旧断言全 PASS；链尾取样与零 git 写。

## 6. 未验证 / 边界
- 未在真 Electron 运行态下调用 MCP `ecclaw_run_action` 实跑三桩（属环 4 验证或 L1 既有 e2e 覆盖范围）；本环为只读取证，未运行任何测试或应用。
- 达笔 `spreadsheet-runtime.js` / `main.js` 为重打包 JS（minified），语义取自源码字面（`已验证`），未在达笔应用内实跑对照。
- 环 2 纯 Node 自测加载 `document-preview.ts` 的 `electron` 依赖需用 `registerHooks({load})` 虚拟桩或只测纯函数 `parseXlsxSheetMatrix`（设计已给两条路，环 2 实现时择一并在 inventory 记录实测）。

## 7. 本环操作记录
- 台账：append_stage id=1 → stage_session_id rebind → stage_done 1 + bump + next_session_id + append_stage id=2（新链三笔配方，经 `docs/relay/relay-ledger.ps1`）。
- 零 git 写 · 零产品代码改动 · 零文件删除 · 临时探针只在 `C:/Temp/ecclaw-verify/`（`c61-context.cjs`、`c61-spreadsheet-runtime.js`、`c61-dabi-main.js`）。

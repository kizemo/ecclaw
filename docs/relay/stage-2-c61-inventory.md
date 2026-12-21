# stage-2 · C61 环 2 读接线（`readXlsxFirstSheet` 真实现）

> 链 `relay-chain-20261221-081408`（tag `1221-0814`）· link `relay-02of04` · stage 2 · session `6584bb2f-7de5-4494-829c-268086c39a4f`
> 写集（本环实际改动文件）：`electron/main/platform-actions.ts` · `electron/main/document-preview.ts` · `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言 + electron 虚拟桩）· `docs/relay/c46-gate-baseline.md`（§十二 登记）· `docs/relay/stage-2-c61-inventory.md`。
> 未改：`host-service.ts` · `electron/shared/types.ts` · `library.ts`（留待环 3）· `package.json` / `pnpm-lock.yaml`（零新增依赖）· `mcp-bridge.ts`（宿主 MCP 工具数仍 27）。

## 0. 结论

- `readXlsxFirstSheet` 已从桩 `async () => null` 改为经新增第三条 RPC `{type:'library'}` 回主进程解析：runner SDK `readXlsxFirstSheet(input, options) → rpcLibrary('read-xlsx-first-sheet', { input: normalizeXlsxInput(input) }, options)`。
- 主进程 `runRunner` 收到 `{type:'library'}` → `handleLibraryRpc(op, params)`（`platform-actions.ts` 导出；函数内动态 `import('./document-preview')`，纯 Node 自测不链接 `electron`）。
- `document-preview.ts` 新增 `parseXlsxSheetMatrix` / `extractXlsxFirstSheet` / `extractXlsxFirstSheetFromBytes` / `fileLibraryFilesDir` 与导出类型 `XlsxFirstSheet`；复用既有 `parseSharedStrings` / `parseXlsxStyles` / `resolveFormatCode` / `renderNumericCell` / `renderTextCell` / `decodeXmlEntities` / `parseRels` / `resolveRelTarget` / `readZipEntries` / `normalizeXlsxEntries`。未改 `parseXlsxSheet` / `extractXlsxText`。
- 实测：`node electron/main/platform-package/taobao-package.selftest.mjs` → **118/118 PASS, FAIL=0**（基线 104/0 → **+14**）；`pnpm typecheck` → **RC=0**。

## 1. 接线改动清单（已验证）

### 1.1 `electron/main/platform-actions.ts`
- `RUNNER_SCRIPT` 新增：
  - `rpcLibrary(op, params, options)` → `process.send({ type:'library', id, op, params, timeoutMs })`（与 `rpcOp` 同构，第 3 条 RPC）。
  - `normalizeXlsxInput(input)`：透传 `path` / `fileName`；`base64` 优先；`bytes`（ArrayBuffer / TypedArray / number[]）经 `Buffer.from(bytes).toString('base64')` 归一（IPC 走 JSON，字节不能原样过）。
  - 收包失败分支改为把 `msg.code` 挂到 `Error.code`（无 `code` 时 `Error.message` 与原先一致，不影响既有错误断言）。
  - SDK 桩替换：`readXlsxFirstSheet: (input, options) => rpcLibrary('read-xlsx-first-sheet', { input: normalizeXlsxInput(input) }, options)`。`saveCSV` / `saveXLSX` 仍为 `async () => null`（环 3 接线）。
- `runRunner` 的 `child.on('message')` 新增分支：`msg.type === 'library'` → `handleLibraryRpc(String(msg.op ?? ''), msg.params ?? {})` → 回 `{id, ok:true, value}` / `{id, ok:false, error, code}`。
- 导出 `handleLibraryRpc(op, params)`：
  - op `read-xlsx-first-sheet`：`base64` → `extractXlsxFirstSheetFromBytes`；否则 `path` 或 `path.join(fileLibraryFilesDir(), fileName)` → `resolveLibraryFile`（越界包 `XLSX_PATH_REJECTED`）→ `extractXlsxFirstSheet`（磁盘只读）。
  - 未知 op → `LIBRARY_OP_UNKNOWN`。
  - 新增 `import path from 'node:path'`。

### 1.2 `electron/main/document-preview.ts`
- 新增上限常量：`MAX_SHEET_ROWS=5000`（数据行）、`MAX_SHEET_COLS=200`、`MAX_SHEET_CELL_CHARS=16384`；超限截断并置 `truncated:true`。
- `parseXlsxSheetMatrix(xml, shared, styles, date1904)`（导出，纯函数）：首行 `columns`、其余 `rows`（`string[][]`）；稀疏列按列号落位、缺列补 `''`、全空行跳过；`t="s"` / `inlineStr` / `b` / 数值（`renderNumericCell`，日期还原）/ 文本（`renderTextCell`）；**不带**预览的 `[公式:…]` / 颜色 / 批注标记；空表 → `{columns:[], rows:[], truncated}` 不抛错。
- `extractXlsxFirstSheet(filePath)`（磁盘只读）：`statSync` 缺失 → `XLSX_OPEN_FAILED`；> 64MB → `XLSX_FILE_TOO_LARGE`；`readZipEntries(filePath, isFirstSheetEntry)`（只解 workbook / workbook rels / sharedStrings / styles / worksheets，每条目 ≤ 16MB）→ zip 失败 `XLSX_OPEN_FAILED`；缺 `xl/workbook.xml` → `XLSX_WORKBOOK_INVALID`；无工作表 → `XLSX_SHEET_MISSING`。
- `extractXlsxFirstSheetFromBytes(bytes)`（纯内存）：`unzipSync` + `normalizeXlsxEntries`（同一 filter），错误码同上。
- `firstSheetFromEntries`：首个工作表 = `workbook.xml <sheets>` 第一项（兜底 `xl/worksheets/*.xml` 排序首项），表名取 `sheet@name`（`decodeXmlEntities`），与 `extractXlsxText` 同序。
- `fileLibraryFilesDir()`：暴露 `<state>/file-library/files` 绝对路径（`fileName` 形式输入解析用）。
- 返回契约 `XlsxFirstSheet = { sheetName, columns: string[], rows: string[][], truncated: boolean }`（有意与达笔对象数组 `rows` 的形状差异沿用 Y1 §4.2 设计，以 ecclaw 契约为准）。

## 2. 新增断言（+14，并入既有自测，基线 104/0 → 118/0）

文件 `electron/main/platform-package/taobao-package.selftest.mjs`：
- 测试钩子：`registerHooks.resolve` 对 `'electron'` 返回 data: URL 虚拟桩（`app.getPath()` → `'C:/Temp/ecclaw-verify/selftest-user-data'`，只读路径不碰盘），用于纯 Node 下加载 `document-preview.ts`。
- 14 条断言：
  1. `table.xlsx` base64 → `{sheetName:'报价', columns:['款号','颜色','单价'], rows:[['A102','米白','58'],['合计','','58']], truncated:false}`。
  2. 只读不写盘：夹具字节不变且文件库目录未被创建。
  3. `empty.xlsx` base64 → `{columns:[], rows:[], truncated:false}` 不抛错。
  4. `plain4l.xlsx`（inlineStr + 数值）回读 `{sheetName:'链接批注', columns:['季度','10'], rows:[['合计','20']]}`。
  5. 单行表（仅表头）→ `columns` 为表头、`rows:[]`。
  6. 稀疏列按列号落位、缺列补 `''`。
  7. 单格文本 > 16384 字符截断且 `truncated:true`。
  8. 坏文件字节 → `XLSX_OPEN_FAILED`。
  9. 缺输入 → `XLSX_INPUT_MISSING`。
  10. 文件库外路径 → `XLSX_PATH_REJECTED`。
  11. `fileName` 路径穿越（`../../evil.xlsx`）→ `XLSX_PATH_REJECTED`。
  12. 文件库内不存在的文件 → `XLSX_OPEN_FAILED`。
  13. 源码级：runner SDK 桩已改接 `rpcLibrary('read-xlsx-first-sheet'…)`、不再 `async () => null`。
  14. 源码级：`runRunner` 处理 `msg.type === 'library'` 且导出 `handleLibraryRpc`。

登记：`docs/relay/c46-gate-baseline.md` §十二（原基线 104/0 · 新基线 118/0 · +14 · 增量理由）。

## 3. 验证证据

- `node electron/main/platform-package/taobao-package.selftest.mjs` → `=== c55 taobao package selftest: 118/118 PASS, FAIL=0 ===`（RC=0）。
- `pnpm typecheck` → `TYPECHECK_RC=0`。
- 零新增依赖：`package.json` / `pnpm-lock.yaml` 未改；未新增任何第三方包。
- 未跑全量 L1（环 2 口径只要求 typecheck RC=0；全量 L1 属环 4）。门禁四表未跑（环 4 验证）。

## 4. 环 3 交接要点

- 复用本环已建好的 `type:'library'` RPC 与 `handleLibraryRpc`：环 3 只需在 `RUNNER_SCRIPT` 替换 `saveCSV` / `saveXLSX` 桩为 `rpcLibrary('save-csv' | 'save-xlsx', { input: input || {} }, options)`，并在 `handleLibraryRpc` 增两个 op + `library.ts` 增 `saveLibraryFile(base, ext, content)`（Y1 §4.5 设计）。
- `saveCSV`：BOM `\uFEFF` + CRLF + `csvCell` 转义（`, " \r \n`）；`saveXLSX`：`fflate.zipSync` 最小 OOXML（`inlineStr` 单元格），回读经 `extractXlsxFirstSheetFromBytes` 校验一致。
- 纯 Node 自测继续用本环的 electron 虚拟桩（已就位）；写盘断言可用虚拟桩的 `userData` 目录或走 `library.ts` 的 dir 函数，注意环 3 自测清理自己写的临时文件。

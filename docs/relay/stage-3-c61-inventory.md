# stage-3 · C61 环 3 写接线（`saveCSV` / `saveXLSX` 真实现）

> 链 `relay-chain-20261221-081408`（tag `1221-0814`）· link `relay-03of04` · stage 3 · session `427b8e87-c44d-47a2-bb9e-190b0df122b8`
> 写集（本环实际改动文件）：`electron/main/platform-actions.ts` · `electron/main/library.ts` · `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· `docs/relay/c46-gate-baseline.md`（§十三 登记）· `docs/relay/stage-3-c61-inventory.md`。
> 未改：`document-preview.ts` · `host-service.ts` · `electron/shared/types.ts` · `package.json` / `pnpm-lock.yaml`（零新增依赖；`fflate.zipSync` 复用既有依赖 `"fflate": "^0.8.3"`）· `mcp-bridge.ts`（宿主 MCP 工具数仍 27）。

## 0. 结论

- `saveCSV` / `saveXLSX` 已从桩 `async () => null` 改接既有 `{type:'library'}` RPC：runner SDK `saveCSV(input, options) → rpcLibrary('save-csv', { input: input || {} }, options)`，`saveXLSX` 同构走 `'save-xlsx'`。
- 主进程 `handleLibraryRpc` 新增两 op：`save-csv` / `save-xlsx`，动态 `await import('./library')` 后经新增 `saveLibraryFile(base, ext, content)` 落 `<state>/file-library/files/`，同名递增 `base-1.ext` 不覆盖。
- `saveCSV`：BOM `\uFEFF` + CRLF + `csvCell` 转义（`/[",\r\n]/` ⇒ 双引号包裹 + `""`），文件名净化（达笔 `ensureCsvFileName` 同规则）后由 `assertSafeFileBase` 拒路径穿越/非法字符/Windows 保留名（`FILENAME_INVALID`）。
- `saveXLSX`：`fflate.zipSync` 写出最小 OOXML（`[Content_Types].xml` / `_rels/.rels` / `xl/workbook.xml` / `xl/_rels/workbook.xml.rels` / `xl/worksheets/sheetN.xml`，`inlineStr` 单元格），已实测经环 2 `extractXlsxFirstSheet` 回读一致。
- 实测：`node electron/main/platform-package/taobao-package.selftest.mjs` → **134/134 PASS, FAIL=0**（基线 118/0 → **+16**）；`pnpm typecheck` → **RC=0**。

## 1. 接线改动清单（已验证）

### 1.1 `electron/main/library.ts`
- 新增 `assertSafeFileBase(base)`：trim 后非空；不含 `[\\/:*?"<>|]` 与控制字符、不含 `..`；不以 `.`/空格开头或结尾；非 Windows 保留名（CON/PRN/AUX/NUL/COM1-9/LPT1-9）；非法抛 `code:'FILENAME_INVALID'`。
- 新增 `saveLibraryFile(base, ext, content)`（导出）：ext 仅 `[a-z0-9]+`；`<state>/file-library/files/` 平铺落盘；同名 `base.ext` → `base-1.ext` …（`i<1000`，与 `saveMarkdownFile` 同口径，不覆盖）；`string` 按 utf8 写（BOM 字符编码为 EF BB BF）、`Buffer` 原样写；返回 `FileEntry {name, path, size, modifiedAt}`。`saveMarkdownFile` 原逻辑未动。

### 1.2 `electron/main/platform-actions.ts`
- 新增 `import { zipSync } from 'fflate'`。
- `RUNNER_SCRIPT`：`saveCSV: (input, options) => rpcLibrary('save-csv', { input: input || {} }, options)`；`saveXLSX: (input, options) => rpcLibrary('save-xlsx', { input: input || {} }, options)`。
- 新增纯函数（导出）：`csvCell` · `buildCsvContent(table)` · `safeXlsxSheetName(raw, fallback)` · `buildXlsxBytes(workbook)`；内部 `normalizeGeneratedColumns` / `generatedRowCells` / `sanitizeGeneratedBase`（达笔 `ensureCsvFileName` / `safeFileName2` 同规则：去 `[\\/:*?"<>|]`、压空白、去 `.csv`/`.xlsx` 后缀、空则 `table-<i+1>` / `workbook-<i+1>`）/ `uniqueXlsxSheetNames`（去重 ` (2)`…，≤31 字符）/ `xmlEscapeText` / `xlsxColLetters`。
- `handleLibraryRpc` 新增两 op：
  - `save-csv`：`tables` 空 ⇒ `{ok:false, saved:[], message:'没有要保存的 CSV 表格'}`；逐表 `buildCsvContent` → 单文件 > 16MB ⇒ `{ok:false, saved:[], message:'CSV 内容过大'}` → `assertSafeFileBase`（非法 propagate `FILENAME_INVALID`）→ `saveLibraryFile(base,'csv',content)`；返回 `{ok:true, saved: FileEntry[], dataDir}`。
  - `save-xlsx`：`workbooks` 空 ⇒ `{ok:false, saved:[], message:'没有要保存的 Excel 工作簿'}`；`assertSafeFileBase` 同前；`buildXlsxBytes` 异常 ⇒ `{ok:false, saved:[], message:'Excel 生成失败：…'}`；> 16MB ⇒ `{ok:false, saved:[], message:'Excel 文件过大'}`；`saveLibraryFile(base,'xlsx',Buffer)`；返回 `{ok:true, saved, dataDir}`。
- 列/行归一：`columns` 支持字符串（视作 `{key, header}`）或 `{key?, header?}`；`rows` 支持对象（按 `key` 取值）或数组（按列序）；`null/undefined` 取空串。

### 1.3 最小 OOXML 结构（`buildXlsxBytes`）
- 每表 `<row r="N"><c r="A1" t="inlineStr"><is><t xml:space="preserve">…</t></is></c>…</row>`；空值跳过（解析侧按 `r` 落位、缺列补 `''`）；XML 转义 `& < > " '` 并剔除控制字符。
- `[Content_Types].xml`（Default rels/xml + Override workbook + 每 sheet）· `_rels/.rels`（officeDocument → `xl/workbook.xml`）· `xl/workbook.xml`（`<sheets><sheet name r:id/></sheets>`）· `xl/_rels/workbook.xml.rels`（rIdN → `worksheets/sheetN.xml`）。不写 `xl/styles.xml` / sharedStrings（全 inlineStr，解析侧缺省即可）。

## 2. 新增断言（+16，并入既有自测，基线 118/0 → 134/0）

文件 `electron/main/platform-package/taobao-package.selftest.mjs`（自测在 `C:/Temp/ecclaw-verify/selftest-user-data` 虚拟 userData 下落盘，末尾自清该目录）：
1. `saveCSV` 成功：`{ok:true, saved:[{name:'报价.csv',…}], dataDir}` 且文件存在。
2. CSV 正文逐字等值：`\uFEFF名称,备注\r\nA,"含,逗号"\r\n"B""","引""号"`。
3. 换行格加引号、`null` ⇒ 空串、缺省名 `table-1.csv`。
4. 文件名净化：`'  我的 报表.xlsx  '` ⇒ `我的 报表.csv`。
5. 同名再存递增 `报价-1.csv` 且原文件字节不变。
6. CSV 路径穿越 `../evil` ⇒ `FILENAME_INVALID`。
7. CSV 保留名 `CON` ⇒ `FILENAME_INVALID`。
8. 空 `tables` ⇒ `{ok:false, saved:[], message:'没有要保存的 CSV 表格'}`。
9. `saveXLSX` 成功：`{ok:true, saved:[{name:'报表.xlsx',…}], dataDir}`。
10. `saveXLSX` 写出经 `extractXlsxFirstSheet` 回读一致（`{sheetName:'数据', columns:['列1','列2'], rows:[['甲','1'],['乙','含<&>字符']], truncated:false}`）。
11. `saveXLSX` 同名再存递增 `报表-1.xlsx`。
12. 工作表名净化 `a/b:c ⇒ abc` 且重名去重 `abc (2)`（解 zip 核 `xl/workbook.xml`）。
13. 空 `workbooks` ⇒ `{ok:false, saved:[], message:'没有要保存的 Excel 工作簿'}`。
14. XLSX 路径穿越 `../evil` ⇒ `FILENAME_INVALID`。
15. `saveLibraryFile` 直接拒 6 种非法基名（`../evil`/`a/b`/`a\b`/`CON`/`name.`/`.hidden`）全 `FILENAME_INVALID`。
16. 源码级：runner 桩 `saveCSV`/`saveXLSX` 已改接 `rpcLibrary('save-csv'/'save-xlsx'…)` 且不再 `async () => null`。

登记：`docs/relay/c46-gate-baseline.md` §十三（原基线 118/0 · 新基线 134/0 · +16 · 增量理由）。

## 3. 验证证据

- `node electron/main/platform-package/taobao-package.selftest.mjs` → `=== c55 taobao package selftest: 134/134 PASS, FAIL=0 ===`（RC=0）。
- `pnpm -s run typecheck` → `TYPECHECK_RC=0`。
- 零新增依赖：`package.json` / `pnpm-lock.yaml` 未改；`fflate` 为既有依赖。
- 未跑全量 L1 / 门禁四表（属环 4）。

## 4. 环 4 交接要点

- 环 4 为零产品改动验证环：门禁四表、全量 L1（112 套 / 3514 断言 / 3509 PASS / 0 FAIL / 5 SKIP 口径）、typecheck + build RC=0、宿主 MCP 工具数恒 27、`package.json` / `pnpm-lock.yaml` 与 HEAD `82464ed` 字节比对、链尾取样、零 git 写。
- 注意：`taobao-package.selftest.mjs` 自测会在 `C:/Temp/ecclaw-verify/selftest-user-data` 建目录并在结尾自清；若中途失败需人工确认该临时目录可清。
- 本链累计产品改动：`platform-actions.ts`（Y2+Y3）· `document-preview.ts`（Y2）· `library.ts`（Y3）· `taobao-package.selftest.mjs`（118→134 断言）· `c46-gate-baseline.md`（§十二、§十三）。

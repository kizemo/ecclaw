# handoff — ecclaw 第五十三阶段（phase53）探针 + 选题

> **状态：探针完成、选题已拿到用户显式勾选、产品代码尚未改动。**
> 因额度块已用 100%（quota-guard 硬提醒）在此停手，下一会话从「已确认范围」直接进改码。

## 0. 必读顺序

1. 本文件
2. `prompt-ecclaw-phase53-next.md`（下一轮接力指针）
3. `handoff-ecclaw-phase52-final-2026-11-07.md`（phase52 收官，八步法与避坑全在里面）
4. `electron/main/document-preview.ts`（唯一允许改的产品文件）

## 1. 基线

| 项 | 值 |
|---|---|
| 仓库 | `F:\soft\00selfmade\ecclaw`（main） |
| 起点 commit | `48dd2bc`（phase52 hash 回填） |
| 产品改动 | **尚未开始**，`electron/main/document-preview.ts` 与 phase52 一致 |
| MCP 工具数 | 恒 27 |
| 新增依赖 | 无 |
| 探针产物 | `C:\Temp\ecclaw-verify\phase53-scan.cjs` / `phase53-scan.txt` / `phase53-probe2.cjs`（**不得提交**） |

## 2. 用户显式勾选（本轮**不是**超时自动选中）

**候选范围（4 项全选）**：XLSX 打印语义 · DOCX 页眉页脚类型 · XLSX 表对象属性+富文本 · 补充三轴
**输出粒度**：每条独立一行（有则出行、无则整行不出现，旧文件输出逐字不变）
**低价值项**：PDF `/ViewerPreferences` 显示偏好**也做**

## 3. 要交付的八条口径

| # | 口径 | 目标输出 | 数据来源 |
|---|---|---|---|
| 1 | XLSX 打印区域 | `[打印区域] PRINT!$A$1:$D$10` | `definedName name="_xlnm.Print_Area"` |
| 2 | XLSX 打印标题 | `[打印标题] 行标题=PRINT!$1:$1 · 列标题=PRINT!$A:$A` | `_xlnm.Print_Titles`，值里 `$1:$1` 段=行、`$A:$A` 段=列 |
| 3 | XLSX 隐藏定义名降噪 | `hidden="1"` 的 `_xlnm._FilterDatabase` **不再进** `[定义名称]` | `definedName hidden="1"` |
| 4 | DOCX 页眉页脚类型 | `[页眉] …` 改为按类型标注：默认/首页/偶数页；并出 `[页眉页脚] 首页不同 · 奇偶页不同` | `w:headerReference w:type` / `w:footerReference`；`settings.xml` 的 `w:titlePg` / `w:evenAndOddHeaders` |
| 5 | XLSX 表对象属性 | `[表格属性] 样式 TableStyleMedium2 · 表内筛选 A1:C10 · 表头1行` | `xl/tables/tableN.xml` 的 `tableStyleInfo` / `autoFilter` / `headerRowCount` / `totalsRowCount` |
| 6 | XLSX 富文本分段 | 单元格值后追加 `· 富文本 加粗…/普通…`（或按段标注粗斜体彩色） | `sharedStrings.xml` 的 `<si><r><rPr>` |
| 7 | DOCX 页码格式 / 行号 | `[页码格式] 起始3 · 格式小写罗马` / `[行号] 每页连续` | `w:pgNumType w:start/fmt` / `w:lnNumType` |
| 8 | PDF 文档语言 + 显示偏好 | `[文档语言] zh-CN` / `[显示偏好] 显示标题栏` | `/Lang`、`/ViewerPreferences` 的 `DisplayDocTitle` 等 |

外加 XLSX `sheetView` 三轴：`[视图]` 已是既有行 → 本次补 `zoomScale` / `showGridLines` / `tabSelected` / `selection` 的语义（**粒度已定：可并入既有 `[视图]` 行，但不得改变既有无该属性时的输出**）。

## 4. 探针实测结论（下一轮不必重跑，但新轴要再探）

**证伪（别做 = 白工）**：

- XLSX `definedName localSheetId` 语义 —— **phase52 之前的版本就已实现**，`parseXlsxDefinedNames()` 已输出 `(工作表「X」)`。
- PPTX `p:notesSz` / `p:defaultTextStyle` —— 4 个夹具命中，但值全是 python-pptx 模板默认，无语义。
- phase52 已证伪的六条（移动修订 / 分栏 / 冻结窗格 / 版式名 / 命名样式 / PDF 页标签）继续不要碰。

**已实测有数据的夹具**：

- 打印语义：`phase51/print.xlsx`（`_xlnm.Print_Titles localSheetId="0"` = `'PRINT'!$1:$1,'PRINT'!$A:$A`）、`phase4s-tmp/dn-edge.xlsx`（`_xlnm.Print_Area localSheetId="0"` = `数据!$A$1:$B$2`；另有 `越界 localSheetId="7"`、`空值`、`实体&名` 三个边界）、`phase50/prot.xlsx`（`_xlnm._FilterDatabase hidden="1"`）。
- 表对象属性：`st4s/tb1.xlsx`、`probe4p/b5-table.xlsx` —— `tableStyleInfo name="TableStyleMedium2" showRowStripes="1"` + `autoFilter ref="A1:C10"`。
- 富文本：`probe4n/n9-richtext.xlsx` —— `<si><r><rPr><b/></rPr><t>加粗部分</t></r><r><t>普通部分</t></r></si>`。
- PDF 语言/显示偏好：`cn.pdf` —— `/Lang (zh-CN)`、`/ViewerPreferences <</Type /ViewerPreferences /DisplayDocTitle true>>`；共 11 个 PDF 夹具命中。
- DOCX 页眉页脚类型：**既有夹具 0 命中**（`diff-sect.docx` 只有 1 个 sectPr、无 headerReference、settings 无 titlePg）→ 必须新造夹具。

## 5. 必造新夹具（`C:\Temp\ecclaw-verify\phase53\`，脚本 `phase53-make.py`）

| 文件 | 造什么 |
|---|---|
| `hdrtypes.docx` | `section.different_first_page_header_footer = True`，首页/偶数页页眉内容各不相同；`settings.evenAndOddHeaders`（可用 python-docx 的 `odd_and_even_pages_header_footer`） |
| `pgnum.docx` | sectPr 里手写 `<w:pgNumType w:fmt="lowerRoman" w:start="3"/>` 与 `<w:lnNumType w:countBy="1" w:restart="newPage"/>` |
| `zoom.xlsx` | `ws.sheet_view.zoomScale = 150`、`showGridLines = False`、`tabSelected = True`、`rightToLeft = True` |
| `tableprops.xlsx` | openpyxl Table + `tableStyleInfo`（openpyxl 的 Table 默认带 Medium2）、`totalsRowCount=1`、仅表头 1 行 |
| `printarea.xlsx` | `ws.print_area`、`ws.print_title_rows`、`ws.print_title_cols` |

（python-docx 的 `pgNumType`/`lnNumType` 没有直接 API，需改 `sectPr` XML；openpyxl 的 `print_title_rows` 会生成 `_xlnm.Print_Titles`。）

## 6. 八步法（沿用 phase52，细节见 phase52 handoff §6）

1. 改码（只 `electron/main/document-preview.ts`）
2. `npx tsc` 编到 `C:/Temp/ecclaw-verify/tsout` → `phase53-selftest.cjs`（带 `NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`）
3. 基线对拍：`git show HEAD:` 拉 `document-preview.ts` + `paths.ts` + `shared/types.ts` 三件套编到 `tsout-base`，用 `p51diff.cjs` 逐夹具比
4. `phase53-e2e.cjs`（真 Electron + MCP stdio，先挂 stdout 累积监听器、带 host-server.mjs + host-bridge.json 两参数）
5. **`pnpm build` + 重启 Electron**（`node stop-electron.cjs` 走 CDP `window.close()`）
6. 全量回归 `rerun-and-regress88.cjs`（复制 87 改前缀），产物 `run88-*`
7. 收口：README §5.57 / task.md 状态段 + 交付表 / 记忆 + MEMORY.md / handoff-final / prompt-next
8. 提交：精确 `git add` → feat 一条 → docs 一条 → hash 回填一条（**不 amend**）

## 7. 回归前置条件（漏一条就假红）

- 9222 只留一个 Electron 实例；8898 + 8897 两个 fixture server 都要起。
- 拉起 Electron 与跑回归**都**带 `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`（否则 phase3u A4 假红）。
- 已知环境红**别追**：phase3r B3/C3（`host-events.ts:409` 回放 limit 2000）；phase4v 机器计数 0/0、实际 17/17。
- 老套件逐字断言会随新口径过期（本轮 `[定义名称]` 行尤其危险：隐藏名降噪会改旧输出）→ **只改脚本断言，不改产品**。

## 8. 本轮探针踩的坑（新）

1. **fflate `unzipSync` 返回的是 `{ [name]: Uint8Array }` 普通对象，不是 `{names, files}`** —— 照 phase52 脚本的 `z.files[n].data` 写会抛 `Cannot read properties of undefined`，且 `catch` 把它吞成「无命中」，全表 0 命中假象。正确写法：`Object.entries(entries)`。
2. **正则带 `/g` 时不能用 `.test()` 复用** —— `lastIndex` 会跨调用累积，第二次起漏匹配。探针里 D39 首轮就因此假报「无命中」，改成不带 `g` 或每次新建正则。
3. 夹具路径要核对实际目录：`phase4s-tmp/tb1.xlsx` 不存在，实际在 `st4s/tb1.xlsx`。

## 9. 禁区

不跑真站套件 phase3s / phase3q；`openclaw.json` / `host-bridge.json` / `C:\Temp\*` 不得提交；禁 `git add -A`。
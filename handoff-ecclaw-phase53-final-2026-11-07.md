# handoff — ecclaw 第五十三阶段（phase53）收官

> **状态：已完成并真机验证。** 只改 `electron/main/document-preview.ts`；MCP 工具数恒 27；无新增依赖。

## 0. 必读顺序

1. 本文件
2. `handoff-ecclaw-phase53-probe-2026-11-07.md`（探针实测与证伪结论）
3. `handoff-ecclaw-phase52-final-2026-11-07.md`（八步法与避坑全在里面）
4. `electron/main/document-preview.ts`

## 1. 交付口径（八条 + 视图三轴）

| # | 口径 | 输出 |
|---|---|---|
| 1 | XLSX 打印区域 | `[打印区域] PRINT!$A$1:$D$3`（`_xlnm.Print_Area`，去表名单引号） |
| 2 | XLSX 打印标题 | `[打印标题] 行标题=PRINT!$1:$1 · 列标题=PRINT!$A:$A` |
| 3 | XLSX 隐藏定义名降噪 | `hidden="1"` 的 `_FilterDatabase` 不再进 `[定义名称]` |
| 4 | DOCX 页眉页脚类型 | 默认 `[页眉]`（旧输出不变）、`[页眉(首页)]`、`[页眉(偶数页)]`；`[页眉页脚] 首页不同 · 奇偶页不同` |
| 5 | DOCX 页码格式 / 行号 | `[页码格式] 起始3 · 格式小写罗马` / `[行号] 每页连续` |
| 6 | XLSX 表对象属性 | `[表格属性] 样式 TableStyleMedium2 · 表内筛选 A1:C10 · 表头1行（· 汇总N行）` |
| 7 | XLSX 富文本分段 | 单元格后 `[富文本: 加粗加粗部分/普通部分]` |
| 8 | PDF 语言 + 显示偏好 | `[文档语言] zh-CN` / `[显示偏好] 显示标题栏` |
| — | XLSX sheetView | `[视图] 缩放150% · 隐藏网格线 · 当前标签 · 从右到左 · 选中 B2:D5` |

**选题已拿到用户显式勾选**（不是超时自动选中）：四项候选全做 + 补充三轴 + PDF 显示偏好。

## 2. 验证证据

| 项 | 结果 | 产物 |
|---|---|---|
| 秒级自测 | **21/21** | `C:/Temp/ecclaw-verify/phase53-selftest.cjs` |
| 基线对拍 | 240 夹具 → **16 变化 / 224 不变** | `p51diff.cjs`（tsout-base = HEAD） |
| 真机 e2e | **17/17**（工具数 27） | `phase53-e2e.cjs` |
| 全量回归 | **run88 四十套**；唯一红 phase3r B3/C3（回放上限 2000 既有环境红，2306>2000）；phase4v 机器计数 0/0 实际 17/17 | `run88-summary.txt` |
| 真站套件 | **未跑** phase3s / phase3q（红线） | — |

## 3. 三个新坑

1. **`w:titlePg` 在 `sectPr` 里，不在 `settings.xml`**（`w:evenAndOddHeaders` 才在 settings）。
   判开关时「标签不存在」≠「存在但无 val」，第一版让 6 个 docx 假报 `[页眉页脚]`，基线对拍抓到。
2. **pdfjs 的 `getDocument({data})` 会转移底层 ArrayBuffer**：之后再扫原始字节得到空数组。
   `/Lang`、`/ViewerPreferences` 必须**在 `getDocument()` 之前**扫。
3. **openpyxl 每张表都写 `<selection activeCell="A1" sqref="A1"/>`** —— 默认选区不报，否则全量噪声。

## 4. 改动清单

- 产品：`electron/main/document-preview.ts`（唯一产品文件）
- 文档：`README.md` §5.57、`task.md`（状态段 + 交付表 + 实证发现）
- 新夹具脚本（**C:\Temp 内，不提交**）：`phase53/phase53-make.py` 生成
  `hdrtypes.docx` / `pgnum.docx` / `zoom.xlsx` / `tableprops.xlsx` / `printarea.xlsx`
- 验证装置（**不提交**）：`phase53-selftest.cjs` / `phase53-e2e.cjs` / `rerun-and-regress88.cjs`

## 5. 环境基线

- 仓库 `F:\soft\00selfmade\ecclaw`（main），本阶段起点 `48dd2bc`。
- 拉起 Electron 与跑回归都带
  `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`。
- 9222 单实例；8898 + 8897 两个 fixture server 都起。
- 改主进程后必须 `pnpm build` + 重启 Electron（Electron 跑 `out/`）。

## 6. 禁区

不跑真站 phase3s / phase3q；`openclaw.json` / `host-bridge.json` / `C:\Temp\*` 不得提交；禁 `git add -A`。
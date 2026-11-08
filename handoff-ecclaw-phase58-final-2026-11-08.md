# handoff(final) — 第五十八阶段：DOCX 图片裁剪 + DOCX 显式分页符 + XLSX 图形锚定位置（+ rels 解析修复）

> **⚠️ 选题来源标注（必读）**：本轮选题是 **AskUserQuestion 超时自动选中 A+B+C 三轴（默认推荐项被自动勾选）** ——
> **既不是用户显式勾选，也不是「直接推进」**。下一轮务必先与用户确认选题来源，别默认沿用。
> A = DOCX 图片裁剪（`a:srcRect`）、B = DOCX 显式分页符（`w:br@type="page"`）、C = XLSX 图表/图片锚定位置（`xdr:twoCellAnchor`）。
> D（rels 解析修复）是**探针发现的真 bug，不在选题范围内**。

## 1. 基线与交付

- 仓库 `F:\soft\00selfmade\ecclaw`，main。基线 `89af633`（feat `84cf42c` + docs `152edc7` + docs 回填 `89af633`）。
- 本轮只改一个产品文件：`electron/main/document-preview.ts`。
- 硬约束：MCP 工具数恒 27；不跑真站 phase3s/3q；禁 `git add -A`；`C:\Temp\*` 不提交；
  `F:\soft` 下用户自己的真实文档**只读扫描，不改不提交**。

## 2. 探针结论（**不要重探**，脚本在 `C:\Temp\ecclaw-verify`）

真实文档源比上轮大得多：**`F:\soft` 下 67 个真 docx / 23 个真 xlsx / 112 个真 PDF**（上轮只用了 8 个）。
探针脚本：`phase58-census.cjs`（全量标签普查）、`phase58-probe2.cjs`（短名单深扫）、`phase58-probe3.cjs`（命中文件清单）、
`phase58-probe4.cjs`（候选轴落地细节）、`phase58-probe5.cjs`（PDF 键普查）、`phase58-scan.cjs`（找带图表的 xlsx）。

**已证伪（不能再当候选）**：`w:caps`/`w:smallCaps`（真实档全是 `w:val="0"` = 关）、`w:vanish`/`w:sym`/`w:noBreakHyphen`/
`w:oMath`/`w:tblCaption`/`w:tblDescription`/`w:framePr`（真实档 0 命中）、浮动图片 `wp:anchor`（真实用户档 0，只有
ckeditor5 测试语料有）、XLSX 单元格富文本（**已实现** `[富文本: …]`）、条件格式/数据验证/迷你图（真实 xlsx 0 命中）、
PDF 加密/旋转/页面尺寸/域/标签（**已实现**；CropBox 已按 `page.view` 取对）、`w:tabs` 制表位与 `w:pBdr` 段落边框
（弱证据，本轮未做）、`易网络产品升级教程.docx` 的 `a:srcRect` 是**空标签**（无裁剪）。

**PPTX 本轮出局**：全机（含 `C:\Users\Duanyi`）**找不到任何真实 .pptx**，没有真实证据源。
**PDF 已近饱和**：真实 PDF 的 `/Encrypt`（4 个 PaperStream 手册加密）、`/Rotate`、`/CropBox`、`/AcroForm`、
`/OpenAction`、`/Outlines`、`/PageLabels` 产品**全部已实现**。

## 3. 落地的改码（`electron/main/document-preview.ts`）

### A. DOCX 图片裁剪（`a:srcRect`）→ ` · 裁剪: 左5.4% 上16.6% 右3% 下4.9%`
- 新函数 `docxImageCrop(runBody, docPrIndex)`（约 1538 行，紧跟 `imageSizeSuffix`）。
- srcRect 的 l/t/r/b 是**千分比**（`l="5441"` → 5.441%）；四边全 0 = 没裁 → 不出；只报非 0 的边，
  且**四舍五入后为 0 的边一并丢掉**（避免出现 `下0%` 这种自相矛盾的写法）。
- srcRect 在 `pic:blipFill` 里、位置在 `wp:docPr` **之后**，一个 run 多图时取 docPr 之后最近的那个。
- 挂在既有 `[图片: alt (尺寸 · px · DPI)]` 标记尾部；**只对已有 alt（descr/title）的图片生效**
  （没 alt 的图片本来就不出 `[图片: …]` 行，裁剪随之不可见 —— 已知边界）。

### B. DOCX 显式分页符 → `[分页]`
- `docxRuns` 的 inner 正则从 `<w:(tab|br|cr)\s*\/>` 改成 `<w:(tab|br|cr)\b([^>]*?)\/>`
  （**旧正则匹配不上带属性的 `<w:br w:type="page"/>`，等于整段被丢掉** —— 这是真 bug）。
- 命中 `w:type="page"` → 文本插入 `[分页]`；其余 `w:br` 仍是 `\n`。
- 只作用于**正文段落**路径；表格单元格 / 脚注 / 页眉走 `docxParagraphText`，行为与上轮一致（未改）。

### C. XLSX 图形锚定位置 → ` · 位置: C1:D3`
- 新函数 `xlsxAnchorPositions(drawingXml)`：解析 `<xdr:twoCellAnchor>` / `<xdr:oneCellAnchor>` 的 from/to
  （col/row 0 基 → `colLetters(col) + (row+1)`），返回**关系 id → 位置**。
- 图表（`c:chart@r:id`）：在 `xlsxSheetGraphics` 里 `marks[0] += ' · 位置: X'`（第一行 `[图表: 标题]`）。
- 图片（`a:blip@r:embed`）：在 `xlsxSheetImageLines` 里 `[图片: …] · 位置: X`。
- oneCellAnchor 没有 `to` → 只报起始格；**锚点缺 from/to → 不猜**。
  ⚠️ 首版把「元素不存在」用 `Number('')` 当成 0 → 位置误报成 `D2:A1`，已改成「正则取不到就返回空」。

### D. rels 解析修复（**探针发现的真 bug，非选题**）
- `parseRelEntries` 的正则 `<Relationship\s[^>]*\/>` **只认自闭合**；
  Mac Excel 写的 `<Relationship ...></Relationship>`（用户自己的 `Ma31(M-Rex4)规格表-中文版.xlsx` 就是这种）
  → **整张 rels 表被忽略 → 该文件的图片 / 链接 / 图表全丢**。
- 已改成按**开始标签**认：`<Relationship\s[^>]*>`（根标签 `<Relationships …>` 不会误配，因为 `Relationship` 后必须是空白）。
- 影响面：DOCX / PPTX / XLSX 的所有 rels 消费方（链接、图片、图表、批注、外部链接）。属**放宽识别**，只会多出输出。

## 4. 验证证据（全部已跑）

- `npx tsc -p tsconfig.node.json --noEmit` → 干净。
- 秒级自测 `phase58-selftest.cjs` → **20/20**（含合成夹具 `phase58/crop.docx`：四边裁剪 / 全 0 不出 /
  微值边不进位 / 无 alt 不出 / 分页 / 普通换行不分页；真实档 1.教程 14 裁剪 + 3 分页、v0.4 3 分页、
  易网络 0 命中；xlsx T8PRO 3 / Ma31 Specs 5 / Ma31 中文版 6 张图带位置）。
- 基线对拍：`git show HEAD:electron/main/document-preview.ts` + `paths.ts` + `types.ts` 落 `head-src58/electron/…`，
  编译到 `tsout-head58`（**产物多一层 `electron/`**）→ **263 夹具：变化 12 · 不变 251**，变化全是预期新增。
- 无损证明 `p58loss3.cjs` → **15 个文件全 OK（基线行零丢失）**。
  ⚠️ 关键：Word 自动生成的 alt 里含 `&#xA;`（换行）→ `[图片: …]` 标记**跨行**；
  必须**先整体剥标记再分行**比，逐行剥会误判「基线行丢失」（本轮踩过，见 `p58loss3.cjs` 的 `strip`）。
- e2e `phase58-e2e.cjs` → **19/19**（真 Electron + MCP stdio，**工具数仍 27**）。
  改主进程后跑了 `pnpm build` + PowerShell `Start-Process` 重启 Electron，
  env 用 `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`。
- 全量回归 `rerun-and-regress93.cjs`（产物前缀 `run93-*`）→ **四十三套，累计 PASS=1372 / FAIL=4**。
  红点与 run92 基线**逐套一致**：phase4v（计数正则环境红，PASS=0）、phase4s（多表每表各占一行，37/1）、
  phase3r（B3/C3，29/2）；另 phase3u 偶发 23/1，**单独复跑 24/24 全绿 → 环境 flake，与本阶段无关**。
- 未跑真站 phase3s / phase3q（红线）。

## 5. 下一步（第五十九阶段起）

1. **先探针再选题**：合成夹具已枯竭，继续用 `F:\soft` 真实档（只读）。候选清单已 **20 次过期**。
2. 已知可做但本轮未做的弱证据轴：DOCX `w:tabs` 制表位、`w:pBdr` 段落边框（需先补强证据/造夹具）。
3. PPTX 无真实档 —— 若要做 PPTX，只能造夹具或先找真实样例。
4. PDF 已近饱和，除非发现新证据，否则不要再从 PDF 选题。
5. 收官仍是三提交（feat → docs → docs 回填 hash），**不 amend**，精确 `git add`，禁 `git add -A`。

## 6. 避坑

- **上下文 160K 硬闸门**：被拦时唯一正确动作是写 handoff 后开新会话。
- `F:\soft` 真实档**只读**；要喂给自测就复制到 `C:\Temp`（真实档的 e2e 走 MCP 时是复制进文件库，不是改原件）。
- 编译基线目录**多一层 `electron/`**；`tsc` 的 `--rootDir` 与 `--outDir` 要配套（否则假绿）。
- **行内标记会让「旧行是新行子串」判定失效** → 判无损要剥标记 + 去空白；且标记可能**跨行**（alt 含 `&#xA;`）
  → 必须整体剥再分行。
- `· 位置:` 挂在 `[图表: …]` / `[图片: …]` 尾部 → 旧套件里逐字断言这些行的会红，**更新 EXPECT，不要改产品**。
- rels 修复是**放宽识别**：凡是 rels 用非自闭合写法的老夹具都会多出内容，对拍报告里属「新增行」不是「内容丢失」。

## 7. 必读顺序

本文 §2/§3/§4 → `handoff-ecclaw-phase57-final-2026-11-08.md`（基线与装置）→
`~/.claude/projects/F--soft-00selfmade-ecclaw/memory/ecclaw_phase_workflow.md`（八步法 + 装置地图）→
`~/.claude/.../memory/ecclaw_phase57_struct_evidence.md`（上一轮口径与坑）→ task.md 第五十八阶段交付表。

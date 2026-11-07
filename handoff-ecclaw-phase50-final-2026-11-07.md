# ecclaw 第五十阶段 · 收口交接（2026-11-07）

> 本篇 = **本阶段唯一交接文件**。取代 `handoff-ecclaw-phase50-p2-2026-11-07.md`（过程稿）与
> `handoff-ecclaw-phase50-wip-2026-11-07.md`（已过期）。
> 基线：仓库 main@`b7b6bb2`（phase49 docs 收口）+ `a9d9a5c`（phase49 feat）。

---

## 1. 本阶段做了什么

按 phase49 handoff §8 候选清单推进**第五十阶段选题**：先探针实测复验（候选清单已过期 13 次），
再逐项实现并**扫出三条新轴**。**候选八条全做不选**。产品改动只落在 `electron/main/document-preview.ts`
**一个文件**，无新增依赖，MCP 工具数仍 **27**。

| # | 口径 | 输出样例 | 落点函数 |
|---|---|---|---|
| T1 | PDF 表格结构重建 | `[表格]` + `A1 \| B1 \| C1` | `pdfTableBlocks()` + `previewDocument` PDF 分支 |
| T2 | DOCX 格式修订 | `[格式修订+dave(2026-11-04T11:00:00Z): 斜体 → 粗体]` | `docxFormatRevisionMarks()` / `docxExtras()` |
| T3 | 图表 externalData 内嵌数据表 | `[图表系列] v1: c1=11, c2=22` | `embeddedWorkbookIndex()` / `chartEmbeddedCells()` / `embeddedFormula()` / `embeddedRange()` |
| T4 | 图片原生像素 + 有效 DPI | `[图片: alt (8.89×6.67cm · 200×100px · 57DPI)]` | `imagePixelSize()` / `imageSizeSuffix()` / `docxMediaPixels()` / `pptxMediaPixels()` |
| T5 | XLSX 工作表保护规则明细 | `[保护规则] 禁止编辑对象 · 禁止编辑方案 · 密码(SHA-512)` | `parseXlsxProtectionRules()` |
| T6 | XLSX 行列尺寸 | `[行列尺寸] 列宽 A=22.5 · B=13.75 · 行高 1=33pt` | `parseXlsxGeometry()` |
| T7 | XLSX 视图特征 | `[视图] 冻结窗格 A2(冻结 1 行) · 自动筛选 A1:B2` | `parseXlsxViewFeatures()` |
| T8 | DOCX 页面设置 | `[页面设置] A4 纵向 · 边距 上2.54cm 下2.54cm 左3.18cm 右3.18cm` | `docxPaperName()` / `docxPageSetupLines()` |

### 1.1 顺带修掉的真 bug（不是新功能，是既有缺陷）

`docxRuns()` / `docxParagraphProps()` 用**非贪婪正则**取 `w:rPr` / `w:pPr`：
当 run 的 `w:rPr` 里嵌了 `w:rPrChange`（内层还带一个同名 `<w:rPr>`）时，正则会在**内层 `</w:rPr>`** 处提前收尾
→ **旧属性被当成当前属性** → 格式修订文档正文渲染成 `***粗斜体***`（应为 `**粗体**`），段落属性也会被污染。

修法：新增 `stripPropRevisions(props)`，取属性前先剥掉 `w:rPrChange` / `w:pPrChange` / `w:tblPrChange` /
`w:tcPrChange` / `w:trPrChange` / `w:sectPrChange`（含其内层 rPr/pPr）。
**对不含任何修订元素的文档逐字不变**（已 grep 确认：既有全部夹具里没有 rPrChange/pPrChange）。

---

## 2. 探针与实测

- 探针装置：`C:\Temp\ecclaw-verify\phase50-make.py`（造夹具）+ `phase50-probe.cjs`（复验）。
- 新夹具：`C:\Temp\ecclaw-verify\phase50\` = `table.pdf` / `prot.xlsx` / `fmtrev.docx` / `sect.docx` /
  `px.docx` / `px.pptx` / `extdata.xlsx`。
- **探针结论**：handoff §8 五条候选**全部为真缺口**（无伪缺口）；另扫出三条新轴
  F(XLSX 行列尺寸) / G(XLSX 视图特征) / H(DOCX 页面设置) **也全是真缺口** → 八条全做。
- 附加扫描器：`phase50-scan.cjs` 跑完全部 **206 个** docx/pptx/xlsx 夹具，
  只有 18 个命中新标记（→ 定位要改的旧套件断言，比信 handoff 预估准）。

### 2.1 当前实测输出（逐字）

```
phase50/fmtrev.docx:
  [页面设置] A4 纵向 · 边距 上2.54cm 下2.54cm 左3.18cm 右3.18cm
  **FMT_REV_TEXT** [格式修订+dave(2026-11-04T11:00:00Z): 斜体 → 粗体] [格式修订+carol(2026-11-03T10:00:00Z): 左对齐 → 居中]

phase50/prot.xlsx:
  [工作表 PROT(受保护)]
  [视图] 冻结窗格 A2(冻结 1 行) · 自动筛选 A1:B2
  [行列尺寸] 列宽 A=22.5 · B=13.75 · 行高 1=33pt
  [保护规则] 禁止编辑对象 · 禁止编辑方案 · 密码(SHA-512)

phase50/extdata.xlsx:
  [图表: EXT_CHART_TITLE]
  [图表系列] v1: c1=11, c2=22      ← 内嵌工作簿回查（父表是 c1=10 / c2=20）

phase50/px.docx:   [图片: PX_PIC_ALT (8.89×6.67cm · 200×100px · 57DPI)]
phase50/px.pptx:   [图片: PPTX_PX_ALT (12.7×6.35cm · 200×100px · 40DPI)]

phase50/table.pdf:
  A1 B1 C1
  A2 B2 C2
  A3 B3 C3
  LOOSE_TEXT
                          ← 页尾追加
  [表格]
  A1 | B1 | C1
  A2 | B2 | C2
  A3 | B3 | C3
```

### 2.2 三个必踩的坑（写断言时别再踩）

- `normalizeText` 做 **NFKC** → 全角括号 `（）` 变 ASCII `()`；`…` 变 `...`。断言按 **ASCII 括号**写。
- DPI 算的是 `round(px.w / (cm/2.54))`：DOCX 8.89cm/200px = **57DPI**、PPTX 12.7cm/200px = **40DPI**；
  **1×1 像素夹具有效 DPI <1 → 只出 `· 1×1px`，不出 DPI**。
- twips→cm 用 **`/566.929`**（与本文件既有缩进换算同一常量）；`/566.929133858` 会在 1800 twips 上撞 toFixed 边界。

### 2.3 XLSX sheetProtection 属性语义（已核准，别再猜）

本机 openpyxl 3.1.5 `SheetProtection` docstring 原文：
> "True values mean that protection for the object or action is active This is the **default** when protection is active,
> ie. users cannot do something"

据此：`formatCells/formatRows/formatColumns/insert*/delete*/sort/autoFilter/pivotTables` = 1 → **该操作被禁止**；
`selectLockedCells/selectUnlockedCells` = 1 → **禁止选中**；`objects/scenarios` = 1 → **已锁定**。
默认：前一组 true、后一组 false。**本实现只报 XML 里显式出现且为 1 的属性**（不猜默认）。

---

## 3. 旧套件改动（**只改脚本，零产品改动**）

实测只有两套的**逐字字面量**会红（handoff §3 的预估偏保守：所谓「phase4n 受影响」其实是探针脚本
`phase4n-probe.cjs`，**不在任何计分套件里**）：

| 套件 | 文件 | 改动 |
|---|---|---|
| phase49 | `phase49-e2e.cjs` | `[图片: DOCX_PIC_ALT (8.89×6.67cm)]` → `…(8.89×6.67cm · 1×1px)]`；`[图片: PPTX_PIC_ALT (12.7×12.7cm)]` → `…(12.7×12.7cm · 1×1px)]` |
| phase49 | `phase49-selftest.cjs` | 同上两处 |
| phase4k | `phase4k-e2e.cjs` | `[图片: 营收趋势折线图 (2.92×2.92cm)]` → `…(2.92×2.92cm · 1×1px · 1DPI)]`（3 处） |

其余命中新标记的夹具（`phase4v/fields.docx`、`phase4v/txbx.docx`、`phase4w/ole.docx`、
`phase49/merged.xlsx`、`probe4n/n8-hidden.xlsx`）的旧断言全是 `.includes(...)` **追加型** → 不变红。

### 3.1 已知的「环境红 / 机器计数漏计」（别追）

- `phase3r` B3/C3 = `host-events.ts:409` 回放 limit 上限 2000，落盘事件累积到 observe+approval=2031 被截断，
  **run81 起即红**，与本阶段无关。
- `phase4v` 机器计数显示 0/0、实际 17/17（该套日志行首是 `PASS: ` 而非 `[*] PASS`，机器正则漏计）。

---

## 4. 本阶段踩过的坑（复用价值高）

- **非贪婪正则 + 内嵌属性元素 = 误读旧属性**（见 §1.1）。凡是「读当前属性」都要先剥修订子元素。
- **`xmlElements()` 的深度语义**：只返回**最外层**同名元素（栈式配对），内层同名元素不会单独返回 ——
  正好用来区分「外层 rPr（含 rPrChange）」与「rPrChange 内层的旧 rPr」。
- **chart 自己的 rels 不在 `XLSX_CHART_RE` 里** → 必须单独加
  `XLSX_CHART_RELS_RE = /^xl\/charts\/_rels\/chart\d*\.xml\.rels$/`，否则 externalData 永远查不到。
- **内嵌表查不到时不能用空数组冲掉父工作簿结构** → 「父表有非空值用父表；否则用内嵌表；内嵌也空则保留父表原结构」。
- **PDF 表格判据用「各列起始 x 对齐（容差 6pt）」**，不是「有 gap 就切列」：
  两端对齐的正文每行字数不同、列起点必然错位；真表格每列在所有行里都从同一 x 起笔。
  这条判据让 `cn.pdf`（HTML 渲染的真实报价表）**不被误判** → 既有 PDF 夹具**逐字不变**。
- **表格块「只追加不删改」**：正文文字流保留，页尾追加 `[表格]` 块（不替换、不删文本）。
- **图片像素读取**：PNG IHDR@16/20 大端；GIF@6/8 小端；BMP@18/22 小端有符号；JPEG 扫段找 SOF0..SOF15（跳过 DHT/DAC/RST）。
- **`docxImageExtent` 只认 `wp:extent`**（取 `wp:docPr` **之前最近**的那个）；`pic:spPr/a:xfrm/a:ext` 不算数。
  PPTX 则认 `p:pic` 里的 `a:xfrm/a:ext`。
- **扫描夹具时 marker 别写窄**：`'px)'` 会漏掉 `· 1×1px · 1DPI)` → 用正则 `/\d+×\d+px/`。
- **e2e 脚本必须先挂 stdout 累积监听器**（`child.stdout.on('data', c => { out += c })`），
  否则 `out` 永远为空、`pump()` 解析不到任何响应 → 每个调用 90s 超时、整脚本看起来「卡死」（本阶段踩过）。

---

## 5. 验证装置与结果

```bash
# 编译（产物在 tsout/main/document-preview.js；tsout/main/main/ 是旧错编译残留，别 require）
cd F:/soft/00selfmade/ecclaw && npx tsc electron/main/document-preview.ts --module commonjs \
  --moduleResolution node --target es2022 --lib es2022,dom --outDir C:/Temp/ecclaw-verify/tsout \
  --rootDir electron --esModuleInterop --skipLibCheck --resolveJsonModule

# 自测 / 探针必须带 NODE_PATH
cd /c/Temp/ecclaw-verify && NODE_PATH="F:/soft/00selfmade/ecclaw/node_modules" node phase50-selftest.cjs
```

- `phase50-selftest.cjs` → **60/60**（含 9 条回归红线）。
- `phase50-e2e.cjs` → **39/39**（真 Electron + MCP stdio；**断言工具数仍 27**）。
- 全量回归 `rerun-and-regress83.cjs` → **run83-\* 三十七套全绿**
  （唯一红 phase3r B3/C3 = 既有环境红；phase4v 机器计数 0/0 实际 17/17）。
- 夹具站 **8898（fixture-server.cjs）+ 8897（fixture-writer.cjs）** 回归前两个都要起。
- Electron `npx electron . --remote-debugging-port=9222`；**改完主进程必须重启**；9222 只占一个实例，重启前杀干净。
- e2e 默认 host-server 路径必须在 `<stateDir>/openclaw/.openclaw/**mcp**/host-server.mjs`。
- 自写 zip 夹具：fflate `zipSync` 只收字节，字符串要先 `strToU8()`。

---

## 6. 本阶段产出文件清单

| 文件 | 说明 |
|---|---|
| `electron/main/document-preview.ts` | **唯一产品改动**（八条口径 + 一个 bug 修复） |
| `README.md` | 新增 §5.54；底部能力清单补 §5.53（phase49 漏填）与 §5.54 两条 |
| `task.md` | 顶部状态段加第五十阶段；新增「第五十阶段」交付表 + 实证发现段 |
| `handoff-ecclaw-phase50-final-2026-11-07.md` | 本篇 |
| `prompt-ecclaw-phase50-next.md` | 下一轮接力指针（<30 行） |
| `~/.claude/projects/F--soft-00selfmade-ecclaw/memory/ecclaw_phase50_struct_evidence.md` | 项目记忆（踩坑沉淀） |
| `~/.claude/projects/F--soft-00selfmade-ecclaw/memory/MEMORY.md` | 索引加一行 |

---

## 7. ⚠️ 必须在收口 handoff 里标注的话

> **本轮（phase50 选题）用的 `AskUserQuestion` 三题全部是「超时自动选中」= 我给的推荐默认项，不是用户明确批准。**
> 选题结论：范围四组全选；PDF 表格口径 = 追加 `[表格]` 块、正文流逐字不动；
> DOCX 格式修订表示 = `[格式修订+alice(日期): 原属性 → 新属性]`。

---

## 8. 环境 / 分支基线

- 仓库 main@`b7b6bb2` + `a9d9a5c`（phase49 已收口并 push）。
- 本阶段提交：**feat 一条（`de628eb`）+ docs 回填 hash 一条**（不 amend，禁 `git add -A`）。
- `openclaw.json` / `host-bridge.json` / `C:\Temp\*` 不得提交。
- 未跟踪的 `handoff-2026-11-07.md`（SessionStart hook 占位）、
  `handoff-ecclaw-phase50-wip-2026-11-07.md`（已过期）、`handoff-ecclaw-phase50-p2-2026-11-07.md`（过程稿）
  → **不要提交**，下一会话可自行清理（但删除前先确认）。
- 不跑真站套件 phase3s / phase3q。

---

## 9. 下一会话（第五十一阶段）必交付

1. **先探针再选题**（候选清单已过期 **13** 次）：写 `phase51-probe.cjs` 实测候选，再扫新轴。
2. 选题时把 **`AskUserQuestion` 的超时自动选中 ≠ 用户批准** 写进最终 handoff。
3. 八条口径**不要重做**（见项目记忆 `ecclaw_phase50_struct_evidence.md`）。
4. 老规矩：只改 `electron/main/document-preview.ts` 一个产品文件；工具数仍 27；无新增依赖。
5. 流程：探针 → 选题 → 改码 → `tsc` 秒级自测 → e2e（真 Electron + CDP 9222）→ 改旧套件字面量 →
   全量回归（复制 `rerun-and-regress83.cjs` → `rerun-and-regress84.cjs`，产物前缀 `run84-*`）→
   收口文档（README §5.55 / task.md / 项目记忆 / handoff / prompt）→ 精确提交。
6. **回归前先起 8898 + 8897 两个 fixture server**；**改完主进程必须重启 Electron**。

# handoff(final) — 第五十七阶段【已完成】：DOCX 字符级强调 + 表格列宽 + PPTX 占位符/几何

> **⚠️ 选题来源标注（必读）**：**用户显式勾选 A + B + C 三轴**（AskUserQuestion 明确勾选，非自动选中、
> 非「直接推进」）。A 的落位口径用户只勾了「行内标记」，其余判定口径（取哪些属性 / 色名 vs hex）由实现按主轴定义自定。

## 1. 基线与提交

- 仓库 `F:\soft\00selfmade\ecclaw`，main。上一轮基线 `78ecf9d`（= feat `0a76123` + docs `c246620` + docs 回填 `78ecf9d`）。
- 本轮三提交：**feat**（只 `electron/main/document-preview.ts`）→ **docs**（README §5.61 + §8 能力清单 /
  task.md 交付表与状态段 / 本 handoff / `prompt-ecclaw-phase58-next.md`）→ **docs 回填** docs hash 到 task.md 状态段。
- 硬约束沿用：只改 `electron/main/document-preview.ts`；MCP 工具数恒 27；不跑真站 phase3s/3q；禁 `git add -A`；
  `C:\Temp\*` 不提交；真实档（`F:\soft` 下用户自己的文档）**只读扫描，不改不提交**。

## 2. 探针结论（**不要重探**）

合成夹具（`C:\Temp\ecclaw-verify`：93 docx / 46 pptx / 92 xlsx / 20 pdf）**已近枯竭**：新扫 200+ 轴绝大多数 0 命中；
已实现的轴（moveFrom/moveTo、evenAndOddHeaders、localSheetId 作用域、zoomScale、p:transition、a:hlinkClick、
图表/SmartArt/OLE）逐条复核为**已实现**，不能再当候选。

**转机 = 真实世界文档**（`F:\soft` 下用户自己的真 Word/WPS 档）：`v0.4-话术质检报告-2026-07-06.docx`、
`v0.5-小新-销售话术诊断-2026-07-06.docx`、`09hardware/易网络系列EG105GW产品EG_3.0 B11P35/易网络产品升级教程.docx`
（真 Word 2019 微软中国）、`09hardware/扫描仪/未知设备如何更新驱动.docx`、`13TV/.../*.docx`、
`01design/PS增强/.../影视后期宝库分享免责声明.docx`、`skill-ecommercial/.work/红绿灯报表.xlsx`、`手表/T8PRO 中文规格书.xlsx`。

铁证：run 级 `w:shd` 底纹（v0.4：61×2980B9 + 4×C0392B + 3×E67E22 + 1×F1C40F + 1×F39C12）；run 级 `w:color`
（218×2980B9 蓝=标题 / 131×7F8C8D 灰 / 64×FFFFFF / 25×C0392B 红=短板 / 22×27AE60 绿=优势 / 13×2C3E50 /
3×E67E22 / 1×F1C40F；易网络教程 17×800000 + 9×FF0000 + 2×0000FF）；`w:u` 下划线 1 处；`w:tcW` 列宽 287 处。

## 3. 改了什么（唯一文件 `electron/main/document-preview.ts`）

### A. DOCX 字符级强调标记（行内，主轴）
- `hexColorName(hex)`：RGB 按色相分桶 → 红/橙/黄/绿/青/蓝/紫/粉/灰/黑/白（饱和度 d<25 判灰）。
- `docxRunCharMark(rPr)`：只取**强调项** —— 文字颜色 / 底纹 `w:shd@fill` / 高亮 `w:highlight` / 下划线 `w:u` /
  删除线 `w:strike|w:dstrike` / 上下标 `w:vertAlign` / 着重号 `w:em`，合并成一个标记（`[蓝字]`、`[蓝字·下划线]`）。
  **不取** `w:sz`（每 run 都带，1876 处纯噪声）与 `w:rFonts`（模板默认）。
  黑色 000000 与白色 FFFFFF 的**文字色**不报（默认色 / 深底表头对比色）；底纹 FFFFFF 也不报。
- `DocxRun` 加 `mark?: string`；`docxRuns` 填 `mark`；`docxRunsText` 按 (bold, italic, mark) 分组，
  标记挂在强调符之外：`**好雅乐医疗器械专营店** [蓝字] [段落格式: 居中]`；整组只有空白时不挂标记。
- **标记后紧跟标点时不加前导空格**（否则中文出现 `**注意** :xxx` 的脏空格 —— 本轮实测 26 处，修复后归零）。

### B. DOCX 表格列宽
- `docxTableWidthLine(tableXml, cols)`：首行各 `w:tcPr/w:tcW@w`（dxa ÷566.929 → cm）；
  列数与渲染列数对不上（首行合并格）或类型非 dxa → 不出这一行。
- 输出 `[表格列宽] 1.52cm · 1.52cm · …`（排在 `[表格样式]` / `[重复标题行]` 之后、表格之前）。

### C. PPTX 占位符类型 + 形状几何
- `pptxPlaceholderLabel(shapeXml)`：p:ph → 标题/副标题/正文/对象/表格/图表/SmartArt/…（无 type 按 OOXML 默认「对象」）。
- `pptxShapeGeometry(shapeXml)`：`a:xfrm` 的 `a:off/a:ext`（EMU→cm）+ `rot`（1/60000 度）。
- 挂到形状首块末尾：`母版探针标题 [占位符: 标题]`、`竖排标题 [几何: 位置:2.54×2.54cm · 尺寸:5.08×7.62cm]`。
  `p:pic` 不加几何（尺寸已有 `[图片: …]` 口径），`p:graphicFrame` 不加（会破 Markdown 表）。

## 4. 验证证据（全部已跑）

- `npx tsc -p tsconfig.node.json --noEmit` 干净；`pnpm build` 通过，`out/main/index.js` 含新标记。
- 基线产物：`git show HEAD:...` → `head-src57/` → 编译到 `tsout-head57/electron/main/`（**多一层 `electron/`**）。
- **对拍 `p57diff.cjs`：260 夹具 变化 10 · 不变 250**。变化：`phase4w/master.pptx`(+占位符×2)、`phase4w/plain.pptx`(+2)、
  `phase52/hidden.pptx`(+2)、`phase52/size169.pptx`(+1)、`phase56/bodypr.pptx`(+几何×2)、`struct4k.pptx`(+3)、
  `phase56/ctrl56.docx`(+`[表格列宽] 7.62cm · 7.62cm`)、v0.4(+294/-277)、v0.5(+66/-64)、易网络教程(+18/-18)。
- **无损证明 `p57loss3.cjs`（剥掉所有 `[...]` 标记 + 去全部空白再逐行比）**：7 个文件全 OK ⇒ **基线行零丢失**。
  报告里的「疑似真丢失 3」是行内标记插在行中间导致旧行不再是新行子串的**老坑**（phase56 同款）。
- 秒级自测 `phase57-selftest.cjs` **26/26**；e2e `phase57-e2e.cjs` **19/19**（真 Electron + MCP stdio，工具数 27）。
- 全量回归 `run92-*` **四十三套**：phase57 19 · phase56 12 · phase55 8 · phase54 20 · phase53 17 · phase52 21 ·
  phase51 32 · phase50 39 · phase49 34 · phase4w 34 · phase4u 43 · phase4t 30 · phase4r 26 · phase4q 22 · phase4p 23 ·
  phase4o 17 · phase4n 78 · phase4m 50 · phase4l 37 · **phase4k 37（EXPECT 已更新）** · phase4j 39 · phase4i 53 ·
  phase4h 48 · phase4g 30 · phase4f 26 · phase4e 21 · phase4d 31 · phase4c 26 · phase4b 18 · phase4a 20 · phase3z 37 ·
  phase3y 31 · phase3x 41 · phase3w 27 · phase3v 29 · phase3u 24 · phase3t 16 · phase3o 44 · phase3m 69 · sse 14。
  红点均为**既有环境失败**（别追）：phase3r B3/C3、phase4s「多表每表各占一行」、phase4v 计数正则（PASS=0 但日志 17/17 全绿）。
  **真站 phase3s / phase3q 本轮未跑**（红线）。
- 旧套件 EXPECT 更新（**更新期望串，不是改产品**）：`phase4k-selftest.cjs` / `phase4k-e2e.cjs`
  （`季度经营回顾` → `季度经营回顾 [占位符: 标题]` 等 3 行）、`phase56-selftest.cjs`
  （ctrl56 多一行 `[表格列宽] 7.62cm · 7.62cm` ⇒ **红线迁到 para.docx**）。

## 5. 下一轮（第五十八阶段）建议

1. **探针先行**（候选清单已 19 次过期）：合成夹具枯竭 ⇒ 继续用 `F:\soft` 真实档探新轴
   （DOCX `w:highlight`/`w:em`/`w:vertAlign` 在真实档的命中量与语义价值、PPTX `p:ph` 的 type 全集、
   `a:xfrm` 的 flipH/flipV、PDF 侧仍只做目录/表单域）。**先探针再选题**。
2. 选题逐项确认（AskUserQuestion）或用户明示「直接推进」⇒ 收官 handoff 必须标注来源。
3. 八步法 3-9：改码（尽量仍只 `electron/main/document-preview.ts`）→ 自测（先 dump 再断言）→ 对拍
   （干净 `tsout-head58`）→ e2e → `run93-*` → 收口三提交（feat → docs → hash 回填，不 amend）。
4. **别忘了**：改主进程必须 `pnpm build` + **PowerShell `Start-Process` 重启 Electron**（env
   `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`，别照抄
   `start-electron.ps1` 的 env）；8898/8897 双站要起着。

## 6. 避坑（本轮新坑已进记忆 `ecclaw_phase57_struct_evidence.md`）

- **合成夹具枯竭后转向真实 Word 档**才是铁证来源（脚本夹具覆盖不到 run 级 `w:color`/`w:shd`/`w:tcW` 与 PPTX 占位符几何）。
- **行内标记会让「旧行 vs 新行」的子串判定失效** ⇒ 判无损要**剥掉所有 `[...]` 标记 + 去空白**再比。
- **行内标记会在标点前留脏空格**（`**注意** :xxx`）⇒ 产品侧修：标记后紧跟标点时不加前导空格。
- **标记的取舍比标记本身更重要**：`w:sz`/`w:rFonts` 不取（否则标记数翻倍）；黑白文字色不报。
- `w:tcW` 只有首行、类型全 dxa、列数与渲染列数一致才出，否则是误导。
- 基线编译目录**多一层** `tsout-head57/electron/main/`（不是 `tsout-head57/main/`）。
- 「位置锁死断言」的旧套件要**更新 EXPECT**，不要改产品。

## 7. 必读顺序

本文 §2/§3/§4 → `handoff-ecclaw-phase56-final-2026-11-08.md` §6（避坑）→
`~/.claude/projects/F--soft-00selfmade-ecclaw/memory/ecclaw_phase57_struct_evidence.md`（本轮实现口径与坑）→
`~/.claude/.../memory/ecclaw_phase_workflow.md`（八步法 + 装置地图）→ task.md 第五十七阶段交付表。

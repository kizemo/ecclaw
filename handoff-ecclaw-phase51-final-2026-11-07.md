# ecclaw 第五十一阶段 · 最终交接（2026-11-07）

> **状态：产品代码已完成并验证（自测 56/56、e2e 32/32）；全量回归 run84 **38/38 套全部跑完**，
> 唯一红是 phase3r 的 2 条既有环境红；phase4s / phase4p 改过断言后已复跑转绿。
> 只剩：提交两条 commit + 回填 feat hash。**
> 下一会话**先读本文件**，不要重做已验证的部分。

- 基线：仓库 main@`f14dd0e`（phase50 docs）+ `de628eb`（phase50 feat）
- 本阶段唯一产品改动文件：`electron/main/document-preview.ts`
- 过程稿（已被本文件取代）：`handoff-ecclaw-phase51-wip-2026-11-07.md`

---

## 1. 本阶段做完了什么

| 步骤 | 状态 | 证据 |
|---|---|---|
| 探针实测（复验候选 + 扫新轴） | ✅ | `phase51-probe.cjs` / `phase51-probe2.cjs` / `phase51-scan-features.cjs`（扫全量 **227** 个夹具） |
| 选题（AskUserQuestion） | ✅ | **用户显式勾选**（Q3 选了非默认项「PDF 两条全做」→ 可确认是真人选择，非超时自动落到推荐项） |
| 改码（12 条口径） | ✅ | 全部落 `electron/main/document-preview.ts` |
| `tsc` 编译 | ✅ | 修掉一处 `dec('')` 类型错误（应传 `Uint8Array`） |
| `phase51-selftest.cjs` | ✅ **56/56** | 含 13 条回归红线 |
| `phase51-e2e.cjs` | ✅ **32/32** | 真 Electron + MCP stdio；**MCP 工具数仍 27** |
| 全量回归 `rerun-and-regress84.cjs` | ✅ **38/38 全跑完** | 见 §2 |
| 收口文档 | ✅ | README §5.55 / task.md 状态段+交付表 / 项目记忆 `ecclaw_phase51_struct_evidence.md` + MEMORY.md 索引 / 本文件 / `prompt-ecclaw-phase51-next.md` |
| 提交 | ❌ **没做** | 见 §3 第 1 步 |

---

## 2. 回归现状（**下一会话第一件事就是看这里**）

`run84-summary.txt` **38/38 套全部跑完**。结果：

| 套件 | 结果 | 说明 |
|---|---|---|
| phase51 | PASS=32 FAIL=0 | 新套件 ✅ |
| phase50 / phase49 / phase4w / phase4v / phase4u / phase4t / phase4r / phase4q / phase4o / phase4n / phase4m / phase4l / phase4k / phase4j / phase4i / phase4h / phase4g / phase4f / phase4e / phase4d / phase4c / phase4b / phase4a / phase3z / phase3y / phase3x / phase3w / phase3v / phase3u / phase3t / phase3p / phase3o / phase3m / sse | FAIL=0 | 全绿（phase3o 44/44、phase3m 69/69、sse 14/14 末三套也绿） |
| **phase3r** | PASS=29 **FAIL=2** | **既有环境红**：B3/C3 = `host-events.ts:409` 回放 limit 上限 2000，落盘事件累积到 observe+approval=2148 被截断。run81 起即红，**与本阶段无关，别追** |
| phase4v | PASS=0 FAIL=0（实际 17/17） | 该套日志行首是 `PASS: ` 而非 `[*] PASS`，机器正则漏计，**不是红** |
| **phase4s** | run84 里 PASS=35 FAIL=1 → **改断言后复跑 36/36 ✅** | 断言过期（多表拼接 → 每表一行） |
| **phase4p** | run84 里 PASS=19 FAIL=3 → **改断言后复跑 23/23 ✅** | 断言过期（PDF 正文前多了 `[页面尺寸]` 行） |

**改过并已复跑转绿的旧套件脚本（4 个文件 / 5 处断言，只改脚本不改产品）**：

| 文件 | 位置 | 改成 | 复跑结果 |
|---|---|---|---|
| `phase4s-e2e.cjs` | 179 | `'[表格] 仅显示名 (A1:A2) · 列 日期\n[表格] 带&名 (C1:D2) · 列 日期'` | e2e **36/36** ✅ |
| `phase4s-selftest.cjs` | 57 | `'[工作表 数据]\n[表格] 销售明细表 (A1:C10) · 列 日期|金额|状态\n'` | selftest **45/45** ✅ |
| `phase4s-selftest.cjs` | 129 | 同上多表字面量 | 同上 |
| `phase4p-e2e.cjs` | 164 | 正文位置断言后移一行（新增「页面尺寸行紧随元数据」断言） | e2e **23/23** ✅ |
| `phase4p-e2e.cjs` | 174/175 | 干净 PDF = `[页面尺寸] …` + 正文；「除页面尺寸外没有任何标记」 | 同上 |
| `phase4p-selftest.cjs` | 96/97 | 同上（selftest 不在回归链里，顺手改对） | selftest **18/18** ✅ |

复跑命令（e2e 脚本要带两个参数，**不带会报 `Cannot find module ...\undefined`**）：

```bash
cd /c/Temp/ecclaw-verify
node phase4s-e2e.cjs "C:/Users/Duanyi/AppData/Roaming/ecclaw/openclaw/.openclaw/mcp/host-server.mjs" \
                     "C:/Users/Duanyi/AppData/Roaming/ecclaw/openclaw/.openclaw/host-bridge.json"
node phase4p-e2e.cjs  <同上两个参数>
# selftest 需要 NODE_PATH（否则报 Cannot find module 'fflate'）：
NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules node phase51-selftest.cjs   # 56/56
NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules node phase4s-selftest.cjs   # 45/45
NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules node phase4p-selftest.cjs   # 18/18
```

---

## 3. 下一会话必做（**只剩提交 + 回填 hash，别重跑已验证的**）

1. **精确提交**（两条，**不 amend**，**禁 `git add -A`**）：
   ```bash
   cd F:/soft/00selfmade/ecclaw
   git add electron/main/document-preview.ts
   git commit -m "feat(document-preview): DOCX 保护·书签·内容控件·重复标题行 / XLSX 隐藏行列·打印设置·工作簿保护·表格列名 / PPTX 主题·切换动画 / PDF 页面尺寸·标签结构（第五十一阶段）"
   git add README.md task.md handoff-ecclaw-phase51-final-2026-11-07.md prompt-ecclaw-phase51-next.md
   git commit -m "docs: 第五十一阶段收口（README §5.55 / task.md / handoff / prompt），run84 全量回归绿（feat 见上一条）"
   ```
   **不要提交**：`openclaw.json` / `host-bridge.json` / `C:\Temp\*` /
   `handoff-2026-11-07.md`（hook 占位）/ `handoff-ecclaw-phase50-p2-2026-11-07.md` /
   `handoff-ecclaw-phase50-wip-2026-11-07.md` / `handoff-ecclaw-phase51-wip-2026-11-07.md`（过程稿，可留可清，清理前问用户）。

2. **把 feat 的 hash 回填**到 task.md 状态段与本文件（phase50 的先例：docs 提交里写上 feat hash）。

---

## 4. 十二条口径与实现要点

| # | 轴 | 输出 | 关键实现 |
|---|---|---|---|
| 1 | DOCX 文档保护 | `[文档保护] 只读 · 已强制 · 密码(已设置)` | `word/settings.xml`（**新部件**，要加进 `readDocxParts` 的 zip filter）的 `w:documentProtection` |
| 2 | DOCX 书签 | `[书签] SalesTotal · _Ref1` | `w:bookmarkStart`；**`_GoBack` 跳过**（Word 自动书签）、`_Ref…` 保留（REF 域锚点） |
| 3 | DOCX 内容控件 | `[内容控件] 客户名称(cust_name,文本)` / `[内容控件: 日期(dt,日期)]` | 块级 = `w:sdtContent` 里有 `w:p`/`w:tbl` → 独立成行；行内 → 挂段末 |
| 4 | DOCX 重复标题行 | `[重复标题行] 表头跨页重复` | 首行 `w:trPr/w:tblHeader` → 表格块前置 |
| 5 | XLSX 隐藏行列 | `[隐藏] 行 1 · 列 B` | `<row hidden="1">` / `<col hidden="1">`；**内容照出不丢数据** |
| 6 | XLSX 打印设置 | `[打印设置] 横向 · A4 · 适合1页宽 · 页边距 … · 页眉 HEADER_TEXT · 页脚 PAGE 页码` | `pageSetup`/`pageMargins`/`printOptions`/`headerFooter`；**只有真存在打印配置才出行** |
| 7 | XLSX 工作簿保护 | `[工作簿保护] 结构已锁定 · 密码(已设置)` | `xl/workbook.xml` 的 `w:workbookProtection`；**空元素不报** |
| 8 | XLSX 表格列名 | `[表格] 销售明细表 (A1:C10) · 列 日期|金额|状态` | `tableColumn@name`；**一个表一行** |
| 9 | PPTX 主题 | `[主题] 配色 … · 字体 标题 Calibri / 正文 Calibri` | `ppt/theme/themeN.xml`（**新部件**，加进 `readPptxParts` filter） |
| 10 | PPTX 切换与动画 | `[切换] 淡入淡出(fade) · 慢速` / `[动画] fade` | `p:transition` / `p:timing` |
| 11 | PDF 页面尺寸与旋转 | `[页面尺寸] A4 纵向(595×842pt) · 共 3 页` | 每页 MediaBox + `/Rotate`；**按显示口径**（旋转 90° 宽高互换）；页数 >8 归并计数 |
| 12 | PDF 标签结构与语言 | `[标签结构] 语言 zh-CN · H1×1 · P×2 · Table×1(表头5 数据10)` | pdfjs **`page.getStructTree()`**（挂在页上）；字段是 **`role`**；`lang` 在 `Document` 节点 |

新常量：`MAX_DOCX_BOOKMARKS=40` / `MAX_DOCX_CONTENT_CONTROLS=20` / `MAX_XLSX_HIDDEN=50` /
`MAX_XLSX_TABLE_COLS=30` / `MAX_PDF_PAGE_SIZE_LIST=8`；新类型 `PdfStructNode`。

---

## 5. 探针结论（**不要重做**）

### 5.1 探针证伪的伪缺口（差一步就白干）

| 候选 | 证伪结论 |
|---|---|
| XLSX 表格对象 `tableParts` | **早已实现**（`[表格] 销售明细表 (A1:C10)`），只有列名没出 |
| XLSX `workbookProtection` | 18 个既有夹具命中，但**全是 openpyxl 写的空元素** → 必须「只报真带属性的」 |
| XLSX 隐藏行/列 | 内容**照出**（不丢数据），只是没标记 → 只加标记 |
| PDF 页面尺寸 | 每页都有 MediaBox（12/12 命中），只是没输出 → 真缺口 |

### 5.2 确认的真缺口 10 条

D1 DOCX 文档保护 / D2 DOCX 书签 / D3 DOCX 内容控件 / D4 DOCX 重复标题行 /
X1 XLSX 隐藏行列 / X2 XLSX 打印设置 / P1 PPTX 主题 / P2 PPTX 切换动画 /
F1 PDF 页面尺寸旋转 / F2 PDF 标签结构与语言。

---

## 6. 关键技术细节（实测，别再猜）

- **pdfjs 6.5.438 的 `getStructTree()` 挂在页上**（`page.getStructTree()`），document 上是 undefined；
  节点字段是 **`role`**（不是 type），语言 `lang` 在 `Document` 节点上；`Root`/`NonStruct` 是容器不计数。
- **`w:sdt` 块级 vs 行内**：看 `w:sdtContent` 里有没有 `<w:p>` 或 `<w:tbl>`。
- **openpyxl 默认写空 `<workbookProtection/>`** → 工作簿保护必须「有属性才报」。
- **openpyxl 每个文件都写 `pageMargins`**（85 个 xlsx 夹具里 19 个带，只有 2 个带 pageSetup）
  → 打印设置必须「有 pageSetup / printOptions / headerFooter 才出行」，否则 17 个既有夹具平白多一行。
- **页眉页脚要「先解实体、再剥代码」**：XML 里写的是 `&amp;CHEADER_TEXT`，
  先剥 `/&[A-Za-z]/` 会把 `&a` 当未知代码吃掉 → 剩 `mp;CHEADER_TEXT`。
- **`_GoBack`** 是 Word 记光标位置的自动书签 → 跳过；**`_Ref…`** 是交叉引用锚点 → 要留。
- **页眉页脚格式代码**：`&C/&L/&R` 是位置码（丢），`&P/&N/&D/&T` 翻成「页码/总页数/日期/时间」。
- **PDF 页面尺寸按显示口径**：MediaBox 595×842 + `/Rotate 90` → 显示 842×595。
- **Excel 纸张编号**：1=Letter / 5=Legal / 8=A3 / 9=A4 / 11=A5。
- **twips→cm 用 `/566.929`**（phase50 遗留，与既有缩进换算同一常量）。

---

## 7. 验证装置（都在 `C:\Temp\ecclaw-verify\`）

- 夹具：`phase51/`（prot2.docx / bm.docx / sdt.docx / sdtinline.docx / tblhdr.docx /
  trans.pptx / print.xlsx / wbprot.xlsx / pagesize.pdf），生成脚本 `phase51-make.py`
  （`wbprot.xlsx` 是本会话用 openpyxl 另造的，脚本在 `phase51-make.py` 里没有 → 夹具会丢，见 §8）
- 探针：`phase51-probe.cjs` / `phase51-probe2.cjs` / `phase51-scan-features.cjs`
- 自测：`phase51-selftest.cjs` **56/56**
- e2e：`phase51-e2e.cjs` **32/32**
- 回归：`rerun-and-regress84.cjs`（三十八套，产物前缀 `run84-*`，摘要 `run84-summary.txt`）
- **基线对拍**（新增，好用）：`p51diff.cjs` —— 把 `HEAD` 版编到 `tsout-base`（连 `paths.ts` / `shared/types.ts` 一起编，
  否则运行时 `require('./paths')` 找不到）与现状逐夹具比输出 → **227 夹具：31 变化 / 196 不变**，
  **直接定位要改的旧断言，零猜测**。比信 handoff 预估准（预估只说 PDF + 几个 PPTX，实际还有 XLSX 表格列名）。

---

## 8. 遗留与注意

- **`wbprot.xlsx` 夹具不在 `phase51-make.py` 里**（本会话临时用 openpyxl 造的）→
  重跑 `phase51-make.py` 会覆盖 `phase51/` 目录但**不会删** wbprot.xlsx（脚本不清理目录），文件还在；
  若真丢了，按 §6 的语义重造：`WorkbookProtection(lockStructure=True, workbookPassword='secret')`。
- **phase51 夹具与脚本都在 `C:\Temp\`** → **不得提交**。
- 老规矩不变：产品改动只允许落 `electron/main/document-preview.ts`；MCP 工具数恒 27；无新增依赖；
  **不跑**真站套件 phase3s / phase3q。
- 已知环境红（别追）：phase3r B3/C3（回放 limit 2000）；phase4v 机器计数 0/0、实际 17/17。

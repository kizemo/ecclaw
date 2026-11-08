# handoff — ecclaw 第五十四阶段收官 + 第五十五阶段起点

> **状态：第五十四阶段已全部完成、已真机验证、已提交（feat `3712e68` + docs `ab8431f` + hash 回填 `8701606`）。**
> 下一会话从**第五十五阶段探针**开始推进。

## 0. 必读顺序

1. 本文件
2. `F:\soft\00selfmade\ecclaw\task.md`（阶段交付表 + 状态段 + 实证发现）
3. `F:\soft\00selfmade\ecclaw\README.md` §5.57 / §5.58（阶段口径全文）
4. `E:\Users\Duanyi\.claude\projects\F--soft-00selfmade-ecclaw\memory\ecclaw_phase54_struct_evidence.md`（本阶段实证发现）
5. `E:\Users\Duanyi\.claude\projects\F--soft-00selfmade-ecclaw\memory\ecclaw_phase_workflow.md`（八步法 + 验证装置地图）
6. `E:\Users\Duanyi\.claude\projects\F--soft-00selfmade-ecclaw\memory\ecclaw_document_preview.md`（文档预览线现状口径 + 已知缺口）
7. `F:\soft\00selfmade\ecclaw\electron\main\document-preview.ts`（**唯一允许改的产品文件**）

## 1. 基线

| 项 | 值 |
|---|---|
| 仓库 | `F:\soft\00selfmade\ecclaw`（main，工作区干净） |
| 起点 commit | `8701606`（第五十四阶段 docs hash 回填） |
| 产品文件 | `electron/main/document-preview.ts`（本阶段已提交，278 行新增） |
| MCP 工具数 | 恒 27（未动） |
| 新增依赖 | 无 |
| 探针/夹具（**不得提交**） | `C:\Temp\ecclaw-verify\phase54\*`、`phase54-*.cjs`、`p54diff.cjs`、`tsout-head\` |

## 2. 第五十四阶段交付（已验证，已提交）

### 2.1 六轴

| # | 轴 | 输出 | 落点 |
|---|---|---|---|
| 1 | XLSX 条件格式规则语义 | `[条件格式] A10: 大于100 · A12: 包含"急" · A1: 前2名 · A13: 高于均值 · D1: 公式=$E5>40` | `xlsxCfRuleDesc` / `xlsxConditionalFormatLine` |
| 2 | XLSX 自动筛选条件 | `[筛选条件] B列 大于100 · C列 属于alice|bob` | `parseXlsxFilterConditions` |
| 3 | DOCX 表格样式 | `[表格样式] TableGrid · 首行 · 首列 · 带状行`（表格**前**） | `docxTableStyleLine` |
| 4 | PPTX 表格样式 | `[表格样式] 首行 · 带状行`（表格**前**） | `pptxTableStyleLine` |
| 5 | PDF 打开显示模式 | `[显示模式] 大纲` / `[显示模式] 全屏` | `pdfCatalogInfoLines` + `PDF_PAGE_MODE_TEXT` |
| 6 | PDF 标注子类型 | `[标注(alice): 高亮 · review me]` | `pdfAnnotationMarks` + `PDF_ANNOTATION_SUBTYPE_TEXT` |

### 2.2 验证证据

- **秒级自测** `C:\Temp\ecclaw-verify\phase54-selftest.cjs` → **34/34**
  （六轴各 ≥1 条 + 5 条「不该出现就不出现」红线 + 6 条「旧口径逐字不变」）。
- **基线对拍** `C:\Temp\ecclaw-verify\p54diff.cjs` → **248 夹具 / 18 变化 / 230 不变 / 0 抛错**，
  变化**全部是新增行，零删除行**（唯一「删除」是 PDF 标注行追加到正文行尾，属新增语义）。
- **真机 e2e** `C:\Temp\ecclaw-verify\phase54-e2e.cjs` → **20/20**（真 Electron + MCP stdio；工具数 = 27）。
- **全量回归** `C:\Temp\ecclaw-verify\run89-summary.txt` → **四十套**；产物 `run89-*.log`。
- **编译**：`npx tsc --rootDir electron --outDir C:/Temp/ecclaw-verify/tsout --module commonjs --target es2022
  --moduleResolution node --esModuleInterop --skipLibCheck electron/main/document-preview.ts` → 0 错误。
- **构建**：`pnpm build` → 通过。

### 2.3 ⚠️ 选题来源标注（务必继续沿用）

**第五十四阶段的六轴是「按探针铁证自行拍板」的 —— 本轮用户没有显式勾选。**
用户在本轮会话里说过「按第 6 节先探针实测、**不用等待**，直接向前推进」，所以由 agent 按探针结果自选。
**第五十五阶段如果也这样推进，务必在新的 handoff 里同样显著标注这一条**，别写成「用户已确认」。

### 2.4 已知环境红（**与本阶段无关，别追**）

| 套件 | 现象 | 判读 |
|---|---|---|
| `phase4v` | PASS 计数 0/0 | 实际日志 **17/17 全绿**，是正则不匹配的计数假红 |
| `phase3r` B3/C3 | 并集 2000 vs 2382 | 事件回放上限 2000 的既有环境红 |
| `phase4s`「表格对象 · 多表每表各占一行」 | 单条红 | **run88 起就有**的既有红 |
| `phase3u` A4 | `dir=stable-1.0.0-…` vs `pointer=1.1.0/stable` | `current.json` 被外部流程改写，与文档预览无关 |

### 2.5 本轮改过的旧套件（C:\Temp，不提交）

- `phase4k-e2e.cjs`：EXPECT 加 2 行 `[表格样式] 首行 · 带状行`（表格前），行数 16 → **18**。
- `phase4s-e2e.cjs`：`ctrl1.xlsx` 期望串加 `\n[条件格式] A2: 等于超时`；**另加**两条用 `dv2.xlsx`
  的「真正无新部件文件逐字不变 / 无条件格式行」红线。

## 3. 第五十五阶段：待选题池（**候选清单第 16 次过期，必须先探针复验**）

### 3.1 本轮探针**证伪**的候选（别做，除非新夹具证明不是噪声）

| 候选 | 证伪依据 |
|---|---|
| XLSX `printOptions` / `headerFooter` / `autoFilter@ref` | phase51 已实现（`[打印设置]` / `[视图] 自动筛选`） |
| XLSX `workbookView@activeTab` / `firstSheet` | 25 夹具全是 `activeTab="0"`（默认）→ 噪声 |
| XLSX `calcPr` / `outlinePr` / `definedName localSheetId` | openpyxl 模板默认 / 已实现 |
| PPTX `p:notesSz` / `p:defaultTextStyle` | 第五十三阶段已证伪 |
| PPTX `p:sldSz@type` | 全是 `screen4x3`（连 16:9 文件也是）→ 不可靠 |
| PPTX 形状填充色 / `a:bodyPr` | 既有夹具全空 → 无铁证 |
| DOCX `w:lang` / `w:defaultTabStop` / `w:docGrid` / `w:rsid` / `w:compat` | 全是 python-docx 模板默认 |
| DOCX `w:hyperlink@anchor` | 已实现（`#锚点`） |
| PPTX `p:bg` | 4 夹具全是主题背景 `bgRef idx=1001` |
| PDF 全部 catalog 高级键（`/Encrypt` `/OCProperties` `/Metadata` `/Threads` `/OpenAction` `/Perms` …） | 既有夹具 **0 命中** |

### 3.2 第五十五阶段**推荐起手**（价值排序，价值要靠探针确认）

| 候选 | 价值 | 需要什么 |
|---|---|---|
| **XLSX 数据透视表定义**（`pivotCacheDefinition` / `pivotTable`） | 高 | 需新造夹具（openpyxl 不支持透视表，得手搓 OOXML 或用 xlsxwriter） |
| **XLSX 图表「条件格式/数据点」**（`c:dPt` 单点格式） | 中 | 既有图表夹具可能已含 `c:dPt` |
| **DOCX 文本框 / 形状**（`w:pict` / `wps:txbx` 内容） | 中高 | phase48 做过「文本框」轴，先确认还差什么 |
| **PDF 结构树的完整角色树**（不只是计数） | 中 | phase51 已出 `[标签结构] 语言 · H1×1 · Table×1` |
| **DOCX 编号定义的层级缩进级别** | 中 | phase35 已做多级编号 |
| **PPTX 母版/版式的占位符映射**（`p:ph@idx` → 哪个版式槽） | 中 | phase48 已做母版提示语 |
| **XLSX 保护态下的可编辑单元格例外**（`sheetProtection` 的 ranges） | 低中 | 需新夹具 |

### 3.3 探针做法（照抄第五十四阶段的装置）

`C:\Temp\ecclaw-verify\phase54-scan.cjs`（扫全量夹具 × 多轴正则）
`C:\Temp\ecclaw-verify\phase54-probe2.cjs`（pdfjs 枚举注释子类型 + 精确取值）
`C:\Temp\ecclaw-verify\phase54-probe3.cjs`（DOCX/PPTX 标签命中）
`C:\Temp\ecclaw-verify\phase54-dump.cjs`（dump 抽取输出；`DP_MOD` 环境变量切基线）
`C:\Temp\ecclaw-verify\p54diff.cjs`（基线对拍，**基线用 `tsout-head`，不要用旧的 `tsout-base`**）

**夹具放哪**：`C:\Temp\ecclaw-verify\phase55\`（新建），生成脚本 `phase55-make.py`（openpyxl / python-pptx / 手搓 OOXML）。

## 4. 第五十五阶段硬约束（沿用，一字不改）

- 产品改动**只允许**落在 `electron/main/document-preview.ts`。
- MCP 工具数**恒为 27**。
- **无新增依赖**；不改 IPC / preload 契约；不改 UI。
- 不跑真站套件 **phase3s / phase3q**。
- `openclaw.json`、`host-bridge.json`、`C:\Temp\*` 下任何文件**不得提交**。
- 禁 `git add -A` / `git add .`，只按精确路径 add。
- 不删除用户文件（全局红线）。
- 提交拆三条：**feat**（代码）→ **docs**（README/task.md）→ **docs**（hash 回填）；**不 amend**。

## 5. 八步法（照做，别跳）

1. **探针实测**：扫全量既有夹具，证伪优先、选题其次。**候选清单第 16 次过期，不要照抄上一轮清单。**
2. **选题**：记录**是否拿到用户显式勾选**（超时自动选中 ≠ 批准）。
3. **改码**：只改 `electron/main/document-preview.ts`；**先读现有实现再动手**。
4. **秒级自测**：`tsc` 编译到 `C:/Temp/ecclaw-verify/tsout`（注意 `--outDir` 写 `tsout/main` 会多套一层 `main/` → require 到旧文件 → **假绿**）；
   写 `phase55-selftest.cjs`，断言数按实际写别预估。
5. **基线对拍**：重建 `tsout-head`（`git show HEAD:electron/main/document-preview.ts`）→ 期望**只有新增行、无删除行**。
6. **真机 e2e**：`pnpm build` + **重启 Electron**（走 `out/` 产物，不跑源码）→ 跑 `phase55-e2e.cjs`，**断言工具数 = 27**。
7. **全量回归**：复制 `rerun-and-regress89.cjs` → `rerun-and-regress90.cjs` 改前缀；产物 `run90-*`。
8. **收口**：README §5.59 + §8 能力清单 · task.md 交付表 + 状态段 + 实证发现 ·
   项目记忆 `ecclaw_phase55_struct_evidence.md` + `MEMORY.md` 索引 ·
   `handoff-ecclaw-phase55-final-*.md` + `prompt-ecclaw-phase56-next.md` → 提交。

## 6. 环境基线（缺一即假红）

- 改主进程后**必须** `pnpm build` + 重启 Electron。
- 拉起 Electron 与跑回归都带
  `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`。
- CDP 端口 **9222**，**单实例**（先杀旧进程再拉；`node C:/Temp/ecclaw-verify/stop-electron.cjs`）。
- fixture server **8898**（`fixture-server.cjs`）+ **8897**（`fixture-writer.cjs`）**两个都要起**。
- tsc 产物：`C:\Temp\ecclaw-verify\tsout\main\document-preview.js`；运行时
  `NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`。
- GUI 验证走 **CDP**，不用 computer-use（对 Electron 截屏全黑）。
- `ecclaw_document_preview` 只接受**文件库内**路径；DOCX/PDF 走 `previewDocument({path})`，
  PPTX/XLSX 走 `extractPptxText` / `extractXlsxText`（见 `phase54-dump.cjs`）。

## 7. 本轮遗留（未提交 / 勿删）

- `handoff-ecclaw-phase54-wip-2026-11-08.md` —— 第五十四阶段**中途** WIP 记录（已被本文件取代，留作对照）。
- `handoff-ecclaw-phase50-p2-2026-11-07.md`、`handoff-ecclaw-phase50-wip-2026-11-07.md`、
  `handoff-ecclaw-phase51-wip-2026-11-07.md` —— 旧遗留，**别删**。
- `handoff-2026-11-08.md` —— hook 自动生成的当日占位。
- `C:\Temp\ecclaw-verify\phase54\*`、`phase54-*.cjs`、`p54diff.cjs`、`tsout-head\` —— 探针与夹具（不提交）。

## 8. 上一轮指针（已被本文件取代）

`F:\soft\00selfmade\ecclaw\prompt-ecclaw-phase54-next.md`（旧版，只留对照）。

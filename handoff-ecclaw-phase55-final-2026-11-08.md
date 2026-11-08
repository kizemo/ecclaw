# handoff — ecclaw 第五十五阶段收官（XLSX 图形类条件格式）

> **状态：✅ 已完成并提交。** 轴 1「XLSX 图形类条件格式（色阶 / 数据条 / 图标集）」已交付。
> 自测 **11/11**、e2e **8/8**（真 Electron + MCP stdio，工具数仍 27）、基线对拍 **248 夹具 4 变化 / 244 不变、零删除行**、
> 全量回归 **run90 四十二套 / 累计 1305 PASS**。
> **下一阶段（第五十六）起点：`4f09f3a`（task.md 状态段 hash 回填），feat = `4c657cb`，docs = `bc018f4`。**

---

## 0. 必读顺序

1. 本文件
2. `F:\soft\00selfmade\ecclaw\handoff-ecclaw-phase54-final-2026-11-08.md`（上一阶段收官 + 硬约束/八步法/环境基线）
3. `E:\Users\Duanyi\.claude\projects\F--soft-00selfmade-ecclaw\memory\ecclaw_phase_workflow.md`（八步法 + 验证装置地图）
4. `E:\Users\Duanyi\.claude\projects\F--soft-00selfmade-ecclaw\memory\ecclaw_document_preview.md`（预览线现状口径）
5. `E:\Users\Duanyi\.claude\projects\F--soft-00selfmade-ecclaw\memory\ecclaw_phase55_struct_evidence.md`（**本轮实证发现 + 证伪清单**）
6. `F:\soft\00selfmade\ecclaw\electron\main\document-preview.ts`（本阶段唯一改动的产品文件）

## 1. 基线

| 项 | 值 |
|---|---|
| 仓库 | `F:\soft\00selfmade\ecclaw`（main） |
| 本阶段 commit | feat `4c657cb` → docs `bc018f4` → docs 回填 `4f09f3a` |
| 工作区 | 干净（除历史遗留的未跟踪 handoff 文件） |
| MCP 工具数 | 恒 27（本阶段未动） |
| 新增依赖 | 无 |
| 探针/夹具（**不得提交**） | `C:\Temp\ecclaw-verify\phase55-scan.cjs` / `phase55-dump1.cjs` / `phase55-dump2.cjs` / `phase55-peek.cjs` / `phase55-selftest.cjs` / `phase55-e2e.cjs` / `p55diff.cjs` / `rerun-and-regress90.cjs` / `tsout\` / `tsout-head55\` / `head-src\` |

## 2. 选题与探针结果

> ⚠️ **用户本轮只说了「按第 6 节先探针实测、直接向前推进」，没有逐项勾选。**
> 本轮轴是**按探针铁证自选**的 —— **用户未显式勾选**，别写成「用户已确认」。

### 2.1 探针装置（本轮新建，可复用）

- `phase55-scan.cjs` —— 扫全量 **248** 个既有夹具 × **77 轴**正则（DOCX 20 / PPTX 14 / XLSX 20 / PDF 23），只打印命中轴。
- `phase55-dump1.cjs` —— 细看 `probe-cfscale.xlsx` 的条件格式 XML + `phase4v/fields.docx` 的 `w:shd` 上下文。
- `phase55-dump2.cjs` —— 轴 2 候选精化（PPTX 形状显式填充 / DOCX 段落级格式 / PDF `/Names`）。
- `phase55-peek.cjs` —— 看实际输出（写断言前先跑，避免按推测写断言）。

### 2.2 探针结论：**29/77 轴有命中，但绝大多数是噪声或已实现**

**有真铁证、且产品未实现 ⇒ 本轮唯一选题**

| 轴 | 铁证夹具 | 证据 |
|---|---|---|
| **XLSX 图形类条件格式**（colorScale / dataBar / iconSet） | `C:\Temp\ecclaw-verify\probe-cfscale.xlsx` | `<cfRule type="colorScale">` 3 色 `FFF8696B/FFFFEB84/FF63BE7B`；`type="dataBar"` 色 `FF638EC6`；`type="iconSet" iconSet="3TrafficLights1"` 档位 0/33/67 |

产品侧原状：`parseConditionalFormatting()` **只收带 `dxfId` 的规则**，图形类规则不带 `dxfId` ⇒ 被整条跳过；
`xlsxCfRuleDesc()` 无 colorScale/dataBar/iconSet 分支。原注释「图形类规则不上文字颜色，报出来会让 agent 以为它生效了」
—— 这条理由成立，但**只做描述、不参与着色**两者不冲突。

**本轮探针证伪的轴（别再做，除非有新夹具证明不是噪声）**

| 候选 | 证伪依据 |
|---|---|
| PPTX 形状显式填充色（`<p:spPr><a:solidFill><a:srgbClr>`） | 精化探针 **0 命中**（只有 master/主题里的 `<a:solidFill>`） |
| DOCX 段落底纹 `w:shd` / 边框 `w:pBdr` / 缩进 `w:ind` | 命中的全在 **styles.xml**（模板默认），`document.xml` 段落级 **0 命中** |
| PDF `/Names` 命名目标 | 命中的是**嵌入文件树**（`/Names 8 0 R`）+ 对象数组，不是 `/Dests` 命名目标 |
| PDF `/Rotate` 页面旋转 | 3 处全是 `rotate=0` ⇒ 噪声 |
| PDF `/PieceInfo` `/SpiderInfo` `/URI` `/Collection` `/AF` `/Threads` `/Perms` `/OpenAction` `/OCProperties` `/Encrypt` | 0 命中 |
| XLSX `c:dPt` / `c:trendline` / `c:errorBars` / `c:upDownBars` / `c:dispBlanksAs` / `protectedRanges` / `rowBreaks` / `colBreaks` / `textRotation` / `pivotCacheDefinition` / `pivotTable` | 0 命中（透视表本体 phase45 已做） |
| XLSX `tableStyleInfo` | 已有 `[表格属性] 样式 …`（phase53） |
| XLSX `autoFilter` / `sheetPr` | 已有 `[筛选条件]` / `[标签色]`（phase53/52） |
| DOCX 移动修订 `w:moveFrom` / `w:moveTo` | 产品**已按插入/删除处理**（`docxRevisionMarks`），不是缺口 |
| PPTX 占位符 `p:ph` | 产品已有 `pptxPlaceholderType`（占位符跳过逻辑） |

## 3. 已交付的代码改动

文件：`electron/main/document-preview.ts`，**4 处 Edit / +51 行**：

1. **新增接口字段**（工作表属性，`cfLine` 之后）：`cfGraphicLine: string`
2. **新增两个函数**（插在 `function cfFormulaValue(formula: string): string {` 之前）：
   `const XLSX_GRAPHIC_CF_TYPES = new Set(['colorScale', 'dataBar', 'iconSet'])`、
   `function xlsxGraphicCfDesc(type: string, body: string): string`、
   `function xlsxGraphicCfLine(xml: string): string`
3. **装配点**：`cfLine: xlsxConditionalFormatLine(parseConditionalFormatting(sheetXml)),` 之后加
   `cfGraphicLine: xlsxGraphicCfLine(sheetXml),`
4. **输出点**：工作表属性行数组里 `p.cfLine,` 之后加 `p.cfGraphicLine,`

**实际输出**（`probe-cfscale.xlsx` 的 sheet1，**注意是 `A1` 不是 `A1:A5`** —— 夹具里 sqref 就是单格）：

```
[图形条件格式] A1: 色阶(3色: F8696B→FFEB84→63BE7B) · B1: 数据条(638EC6) · C1: 图标集(3TrafficLights1)
```

四个夹具的实际新增行（基线对拍实测）：

| 夹具 | 新增行 |
|---|---|
| `probe-cfscale.xlsx` | `[图形条件格式] A1: 色阶(3色: F8696B→FFEB84→63BE7B) · B1: 数据条(638EC6) · C1: 图标集(3TrafficLights1)` |
| `colors.xlsx` | `[图形条件格式] B17: 色阶(2色: F8696B→63BE7B)` |
| `probe4j.xlsx` | `[图形条件格式] D2:F2: 色阶(2色: F8696B→63BE7B) · D3:F3: 数据条(638EC6) · D4:F4: 图标集(3TrafficLights1)` |
| `probe4m\d-cf.xlsx` | `[图形条件格式] A1: 色阶(2色: FF0000→00FF00)` |

## 4. 验证证据（全部实跑，非推断）

| 装置 | 结果 |
|---|---|
| `npx tsc --rootDir electron --outDir C:/Temp/ecclaw-verify/tsout …` | **0 错误**（产物 `tsout/main/document-preview.js` 含新代码） |
| `phase55-selftest.cjs` | **11/11 通过**（含一条独立码点断言：箭头仍是 **U+2192**） |
| `p55diff.cjs`（基线 `tsout-head55` vs 现状 `tsout`） | **248 夹具：4 变化 / 244 不变 / 0 删除行** |
| `pnpm build` | 三段 build 全过（`out/main/index.js` 429.85 kB） |
| Electron 重启 + `phase55-e2e.cjs` | **8/8 通过**，**MCP 工具数 = 27** |
| `rerun-and-regress90.cjs` | **四十二套 / 累计 1305 PASS**（`run90-summary.txt`） |

**回归里的三处红 + 一处瞬时红（都与本阶段无关）**

| 套件 | 现象 | 判定 |
|---|---|---|
| `phase4v` | 汇总里 `PASS=0 FAIL=0` | **假红** —— 日志实为 `phase4v e2e: 17/17 通过`（该套件用 `PASS:` 前缀，汇总正则只认 `[*] PASS`） |
| `phase4s` | 1 FAIL「表格对象 · 多表每表各占一行」 | 既有环境红（run89 同款） |
| `phase3r` | 2 FAIL（B3 / C3） | 既有环境红（事件回放上限 2000 条，run89 同款） |
| `phase4r` | 汇总 `PASS=8 FAIL=0 rc=1`（跑一半异常退出） | **瞬时红** —— 单独复跑 **26/26 全绿**（run89 也是 26/26）。GUI/CDP 侧偶发，**不是产品回归** |

## 5. 下一轮（第五十六阶段）候选

> ⚠️ **候选清单第 17 次过期** —— 下面的清单是第五十四阶段 handoff 留下的，**先探针再选题**这条铁律不变。

**唯一还剩的薄证据候选**：**DOCX 段落对齐 `w:jc`** —— 仅 `phase50/fmtrev.docx` 1 处 `jc:center`；
产品未输出对齐。若要做，**必须先造新夹具**（段落级格式现在只在 styles.xml 有），否则样本太薄。

**推荐做法**：本轮既然只做了 1 条轴，可以顺势
1. 先跑一次探针（复用 `phase55-scan.cjs`，加 `w:jc` / `w:textAlignment` / `w:spacing` / `w:ind` / `w:contextualSpacing` 等轴）；
2. **造新夹具**（`python-docx` / `python-pptx` / `openpyxl` 生成带段落级格式的文件）再定性 —— 有夹具才有真铁证；
3. 顺带可查：DOCX `w:tabs` / `w:framePr` / `w:cnfStyle` / `w:tblCaption` / `w:tblDescription`；
   PPTX `a:custGeom` / `a:bodyPr` / `a:effectLst` / `p:transition` / `p:bldLst` / `a:srcRect` / `a:tableStyleId`。

## 6. 硬约束（沿用，一字不改）

- 产品改动**只允许**落在 `electron/main/document-preview.ts`。
- MCP 工具数**恒为 27**；**无新增依赖**；不改 IPC / preload 契约；不改 UI。
- 不跑真站套件 **phase3s / phase3q**。
- `openclaw.json`、`host-bridge.json`、`C:\Temp\*` 下任何文件**不得提交**。
- 禁 `git add -A` / `git add .`，只按精确路径 add；不 amend。
- 不删除用户文件（全局红线）。
- 上下文 160K 硬闸门只放行 Write/Edit ⇒ **撞墙即写 handoff 后开新会话**，别硬扛。

## 7. 环境基线（缺一即假红）

- 改主进程后**必须** `pnpm build` + 重启 Electron；Electron 与回归都带
  `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`
  （注意：不是 `com.dabiai.desktop/platform-packages` —— 活路径是前者，`current.json` 复位看上一阶段记忆）。
- CDP 端口 **9222**，**单实例**（`node C:/Temp/ecclaw-verify/stop-electron.cjs` 先杀旧进程）。
- fixture server **8898** + **8897** 两个都要起。
- tsc 产物 `C:\Temp\ecclaw-verify\tsout\main\document-preview.js`；运行时
  `NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`。
- **基线对拍要新建干净目录**：`git show HEAD:electron/main/document-preview.ts` → `head-src/electron/main/`，
  `--rootDir head-src/electron --outDir tsout-head55` ⇒ 产物落在 `tsout-head55/main/`。
  `--outDir` 写成 `tsout/main` 会多套一层 `main/` ⇒ require 到旧文件 ⇒ **假绿**。
- GUI 验证走 **CDP**，不用 computer-use（对 Electron 截屏全黑）。
- `ecclaw_document_preview` 只接受**文件库内**路径；XLSX 走 `extractXlsxText`（见 `phase54-dump.cjs`）。

## 8. 另一仓库的并行进展（**别混进 ecclaw 提交**）

用户本轮提了一条**属于另一仓库**的修改建议（销售 BI evidence 站点，`E:\办公文件\G1销售管理\00data_analysis`）：

1. **已完成（仓库侧，未上 prod）**：`deploy/evidence-core-migration/static/shop-nav.js` 的 CSS
   —— `.ptl-diag-h`（结论/建议 小标题）`font-size:12px → 14px`；`.ptl-diag-adv-list li` `13.5px → 14px`
   （= 与同块正文 `.ptl-diag-concl` 14px 一致）。
2. **子 agent 已改完 4 页**（`deploy/evidence-core-migration/pages/店铺运营/` 下
   `shop-customer.md` / `shop-traffic.md` / `shop-conversion.md` / `shop-promotion.md`）：
   把「一条诊断 = 一行（序号 + 结论 + 建议）」标准写进诊断段 SQL
   （`concat(lpad(x.seq::text,2,'0'),' 结论：',x.concl, chr(10),'建议：',chr(10), array_to_string(x.advs, chr(10)||'· '))`）。
   **未 commit、未上 prod。**
   **主会话已补验（详见该仓库 `handoff-诊断建议段范式推广4页-结构改造-2026-11-09.md` §6.5）**：
   mdcheck **4/4 通过**、h2 计数 **4/4 相符**、`validate_page_sql.py` 实跑 prod PG **36/36 blocks OK**
   （四个 `*_insight` 块语法与执行均通过；返回 0 行属预期 —— `{{ shop.filter }}` 替换成 `1=1`，
   而单店守卫 `one.c = 1` 要真实店名参数）。
   **仍未验**：Playwright 真渲染（本地 SSR 18081 返的是**旧 build**，需先重建再起 SSR）；
   **prod 未部署**。

> **📌 本文件 §8 的补验结论是收尾后补写的、尚未提交**（写它时本会话已撞上 ctx 硬闸门 160K，只放行 Write/Edit，
> 无法 `git commit`）。下一会话顺手补一条：
> `git add handoff-ecclaw-phase55-final-2026-11-08.md && git commit -m "docs: 补第五十五阶段 handoff 的 data-analysis 补验结论"`。
> （**ecclaw 主线本身已全部提交完毕**，4 条 commit 见 §1，不受此影响。）
2b. **⚠️ 关于 `static/shop-nav.js`**：它当前的改动**不是**「12px→14px / 13.5px→14px」那版，而是
   **item6（2026-11-09）站级化那版** —— 类名 `ptl-diag*` → `sb-diag*`、小标题/结论/建议列表**全部 16px**
   （prod 实测正文 `<p>` = 16px）、CSS 注入提到站级、渲染器改全站 `MutationObserver`。
   ⇒ **用户原始诉求（标题与建议列表 = 正文字号 + 标准样式推广到所有页面）已由这版 JS/CSS 满足**，
   4 页 SQL 是「数据侧按同一范式产出」的另一半。**别再回改成 14px。**
3. **未做**：prod 部署。改 `static/shop-nav.js` 必 bump nginx `?v=`；改 prod `.md` 必「备份 → diff → scp → 验收」。
   **prod 是共享环境，部署前先问用户。**

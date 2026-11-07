# handoff — ecclaw 第五十二阶段（phase52）收官

> **状态：第五十二阶段已完成并验证**（自测 21/21、e2e 21/21、全量回归 run87 三十九套全绿，
> 唯一红 phase3r B3/C3 = 回放上限 2000 的既有环境红，与本阶段无关）。
>
> ⚠️ **选题合规提醒**：本阶段的选题用 `AskUserQuestion` 问了四题（主题轴 / PPTX 尺寸 / 补充候选多选 / 输出粒度），
> **四题全部是「超时自动选中推荐项」**，没有拿到用户显式勾选。
> 落地范围 = 推荐项（DOCX+XLSX 主题都做 / PPTX 尺寸做 / 补充候选四项全选 / 粒度与 phase51 一致）。
> 下一轮若要延续这些口径，请在选题时**明确请用户确认**（或改口径），别默认沿用。

## 0. 必读顺序

1. 本文件
2. `prompt-ecclaw-phase52-next.md`（下一轮接力指针）
3. `task.md` 顶部状态段 + 「第五十二阶段」章节（交付表与实证发现）
4. `README.md` §5.56（口径对外说明）
5. 项目记忆 `~/.claude/projects/F--soft-00selfmade-ecclaw/memory/ecclaw_phase52_struct_evidence.md`

## 1. 基线 / 环境

| 项 | 值 |
|---|---|
| 仓库 | `F:\soft\00selfmade\ecclaw`（main） |
| 起点 commit | `6023d68`（phase51 回归证据回填） |
| 本阶段 commit | feat `505987c` + docs `3125d30` |
| 产品改动文件 | **只有** `electron/main/document-preview.ts`（+207 / −5） |
| MCP 工具数 | 仍 **27** |
| 新增依赖 | 无 |
| 验证装置 | `C:\Temp\ecclaw-verify\`（tsout / tsout-base / phase52 夹具 / run87-* 产物） |

## 2. 交付了什么（七条口径）

| # | 口径 | 输出 | 关键实现 |
|---|---|---|---|
| 1 | DOCX 主题 | `[主题] 配色 深1 000000 · … · 字体 标题 Calibri / 正文 Cambria` | `word/theme/theme1.xml`；复用 `pptxThemeLine()` |
| 2 | XLSX 主题 | 同上（标题 Cambria / 正文 Calibri） | `xl/theme/theme1.xml`；`top` 数组插入 themeLine |
| 3 | PPTX 幻灯片尺寸 | `[幻灯片尺寸] 33.87×19.05cm(16:9)` | `p:sldSz`，EMU ÷ 360000 → cm，比例容差 0.02 |
| 4 | PPTX 隐藏页 | `[幻灯片 2(隐藏)]` | **`show="0"` 在幻灯片根元素 `<p:sld>`** |
| 5 | XLSX 标签色 | `[标签色] FF0000` | `<tabColor rgb>`，ARGB 去 alpha |
| 6 | XLSX 行分组 | `[行分组] 级别1 行2-5 · 级别2 行7` | `<row outlineLevel>`，连续行并段 |
| 7 | XLSX 内嵌图片 | `[图片: image1.png (120×80px)]` | sheet → drawing → media 三跳 rels |
| 8 | PDF 标记信息 | `[标记信息] 已标记` | `doc.getMarkInfo()`（**返回 Map**）；只有 Marked=true 才出行 |
| 9 | PDF 页标签 | `[页标签] 第1页=i · 第2页=ii` | `doc.getPageLabels()`；与页序一致就不报 |

外加 7 条回归红线（无主题部件 / 无 sldSz / 无隐藏页 / 无 tabColor / 无 outlineLevel / 未标记 / 无页标签 → 不出对应行）。

## 3. 测试证据

| 装置 | 结果 | 产物 |
|---|---|---|
| `phase52-selftest.cjs` | **21/21**（14 条新口径 + 7 条红线） | — |
| `phase52-e2e.cjs` | **21/21**（真 Electron + MCP stdio；工具数 27） | — |
| `rerun-and-regress87.cjs` | **三十九套全绿** | `run87-summary.txt` / `run87-*.log` |
| 基线对拍 | 235 夹具 → **42 变化 / 193 不变** | `phase52-diff.txt` |

已知环境红（**别追**）：

- `phase3r` B3/C3 = `host-events.ts:409` 回放 limit 上限 2000，落盘事件已累积到 observe+approval=2148 被截断。run81 起即红。
- `phase4v` 机器计数 0/0、**实际 17/17**（该套日志行首是 `PASS: ` 而非 `[*] PASS`，机器正则漏计）。

未跑真站套件 `phase3s` / `phase3q`（红线：不碰淘宝）。

## 4. 探针结论（下一轮选题前必读）

**候选清单已过期 15 次** —— 第五十三阶段**仍必须先探针实测复验再选题**，并扫新轴。

本轮**证伪**的伪缺口（照候选清单做 = 白干一轮）：

- DOCX 移动修订（phase4m 已做）
- DOCX 分栏 `w:cols`（3 个夹具全是 `num` 缺失 = 单栏，Word 默认噪声，同 pageMargins 陷阱）
- XLSX 冻结窗格 / 自动筛选（phase50 已出 `[视图]`）
- PPTX 版式名（已出 `[版式: …]`）
- XLSX 命名样式 / calcPr / activeTab（openpyxl 默认值无语义）
- PDF 页标签在既有 12 个 PDF 夹具里都没有 `/PageLabels`

本轮**证实**的真缺口 = 上面 §2 的七条（+ 主题：19 个 xlsx 带 `xl/theme/theme1.xml`、3 个 docx 带 `word/theme/theme1.xml` —— 数据一直都在，只是没人读）。

**扫到但本轮没做的新轴**（下一轮候选，仍需探针复验）：

- DOCX 页眉页脚类型（`w:headerReference` 的 type=first/even/default）+ `settings.xml` 的 `titlePg` / `evenAndOddHeaders`
- XLSX 定义名称语义（`definedName` 的 `localSheetId` → 全局名 vs 工作表局部名）
- XLSX `sheetView` 的 `zoomScale` / `selection`
- PPTX 幻灯片尺寸之外的 `p:notesSz` / `p:defaultTextStyle`

探针脚本（全在 `C:\Temp\ecclaw-verify\`，**不要提交**）：
`phase52-scan-parts.cjs`（全量 227 夹具部件 + 60 条特征扫描）、
`phase52-dump.cjs`（现状输出对拍）、
`phase52-probe3.cjs`（分栏 / 命名样式 / 主题内容 / sldSz / PDF 目录级）、
`phase52-probe4.cjs`（页眉页脚 / 定义名称 / sheetView / 隐藏页 / pdfjs API 可用性）。

## 5. 新夹具

`C:\Temp\ecclaw-verify\phase52\`（生成脚本 `phase52-make.py`，需 `pip install python-docx openpyxl python-pptx pillow`）：

| 文件 | 造什么 |
|---|---|
| `theme.docx` | python-docx 默认模板自带 `word/theme/theme1.xml` |
| `theme.xlsx` | openpyxl 自带 `xl/theme/theme1.xml` |
| `size169.pptx` | `slide_width=13.333in` → 16:9 |
| `hidden.pptx` | 第二页 `show="0"` |
| `tabcolor.xlsx` | `tabColor='FFFF0000'` + `outlineLevel` 1/1/1/1/2 |
| `image.xlsx` | `openpyxl.drawing.image`（**width/height 单位是像素**，不是 Pt） |
| `labels.pdf` / `nolabels.pdf` | 手搓 PDF，`/PageLabels` → `/Nums [0 << /S /r >>]` |
| `probe.png` | 内嵌图片用的 PNG |

## 6. 避坑（本轮真踩的）

1. **pdfjs `getMarkInfo()` 返回 `Map([["Marked", true]])`**，不是普通对象 → 读 `info.Marked` 永远 undefined。
   正确写法：`info instanceof Map ? info.get('Marked') : info.Marked`。
2. **PPTX 隐藏页的 `show="0"` 在幻灯片根元素 `<p:sld show="0">`**，不在 `presentation.xml`（先去 presentation.xml 找会误判成伪缺口）。
3. **改了主进程 ≠ 跑起来就变**：Electron 跑的是 `out/`（`pnpm build` 产物），不是 `electron/` 源码。
   只编 `tsout` 的话自测会绿、真机 e2e 会**全红**。改完必须 **`pnpm build` + 重启 Electron**。
4. **回归前 Electron 的 env 要和套件脚本对齐**：`phase3u-e2e.cjs` 硬编码默认读
   `com.dabiai.desktop/platform-packages`，而 Electron 默认写 `<userData>/platform-packages`
   （`ecclaw/platform-packages`）→ 不一致时 `phase3u` 的 A4「current.json 指针正确」**假红**。
   拉起 Electron 与跑回归**都**带上 `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`。
5. **基线编译要把 `paths.ts` / `shared/types.ts` 一起编**（`require('./paths')` 找不到会 runtime 崩）：
   ```
   git show HEAD:electron/main/document-preview.ts > base-src/main/document-preview.ts
   git show HEAD:electron/main/paths.ts            > base-src/main/paths.ts
   git show HEAD:electron/shared/types.ts          > base-src/shared/types.ts
   npx tsc base-src/main/document-preview.ts base-src/main/paths.ts base-src/shared/types.ts \
     --module commonjs --target es2020 --moduleResolution node --esModuleInterop --skipLibCheck \
     --rootDir base-src --outDir C:/Temp/ecclaw-verify/tsout-base
   ```
   （`fflate` 找不到类型的报错无害，JS 照样 emit；运行时靠 NODE_PATH 解析。）
6. **`openpyxl` 的 `Image.width/height` 单位是像素**，不是 Pt（写成 Pt 会让 ext 算成异常值）。
7. **老套件的逐字字面量会随新口径过期**：本轮 `phase4k-selftest.cjs` 两处（`[图片: …]` 那行在第五十阶段
   加了 `· 1×1px · 1DPI` 一直没同步）→ **只改脚本断言，不改产品**（沿用 phase49/50/51 先例）。
8. e2e 脚本**必须先挂 stdout 累积监听器**、**必须带两个参数**（host-server.mjs + host-bridge.json），
   否则每个调用 90s 超时假死。
9. selftest 必须带 `NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`（否则 `Cannot find module 'fflate'`）。
10. 回归前 **8898 + 8897 两个 fixture server 都要起**；9222 只留一个 Electron 实例。

## 7. 下一轮（第五十三阶段）必交付

1. **先探针**：复验上轮候选 + 扫新轴（§4 列的四条新轴优先），**再**用 AskUserQuestion 选题，
   **并确认拿到用户显式勾选**（不要拿超时自动选中当批准）。
2. 选题后按八步法推进：改码 → `tsc` 自测 → 基线对拍 → e2e → `pnpm build` + 重启 Electron → 全量回归（run88）。
3. 回归口径：`rerun-and-regress88.cjs`（复制 87 改前缀 + 加 phase53 套件），产物前缀 `run88-*`。
4. 收口：README §5.57、task.md 状态段 + 阶段交付表、项目记忆 + MEMORY.md 索引、handoff-final + prompt-next。
5. 提交：精确 `git add`（**禁 `git add -A`**）→ feat 一条 → docs 一条 → 回填 hash 一条（**不 amend**）。
   **不要提交** `openclaw.json` / `host-bridge.json` / `C:\Temp\*` / 各 wip handoff。

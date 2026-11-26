# handoff · 第一百三十六阶段交付（画布「统一导出面板」· 2026-11-26）

> 承接 `handoff-ecclaw-phase135-final-2026-11-26.md` §二 候选「画布线 · SVG/PNG 导出面板合并」。
> 基线 main HEAD = `0dd06bb` → 本轮结束 HEAD = `6e8d43f`（feat `b3d5b47`）。
> **选题为按探针铁证自选（用户未显式勾选）** —— 用户只给了「从上一份 handoff 开始」，未指定候选。

## 一、做完了什么

1. **探针铁证（达笔 asar 快照 `C:/Temp/ecclaw-verify/asar/`，画布真身 `CanvasPanel-BUNuSzgr.js`）**：
   - 达笔画布导出 = **一个入口 + 一个「请选择导出格式」选择器**（radio `png` / `jpg`，
     标题文案「请选择导出格式」、选项容器 class `oc-canvas-export-options`）；
     图片级导出 = 右键「**导出图片**」子菜单（「导出PNG」/「导出JPG」）。
   - 达笔**全仓无「留白 / 倍率」字样**（只给「选择背景颜色」+ 背景不透明度滑杆）→ ecclaw 的留白/倍率是 ecclaw 自有增强，保留。
   - ecclaw 现状 = **两个按钮 + 两套独立参数面板**（PNG：底色/留白/倍率；SVG：底色/留白），
     **两套状态各存一份** → 改 PNG 底色不影响 SVG、用户要记两个面板。
   - 附带发现（下一轮候选）：达笔有「**导出选中内容** / 导出全部图片 / 导出全部视频 / 导出全部 PSD」批量导出；「批量」二字在达笔画布 chunk 命中 0 次。
2. **实现（feat `b3d5b47`，1 个产品文件 + 2 个套件断言）**：
   - `src/views/Canvas.tsx`：导出参数**合并成一份** `exportOpts`（底色 / 留白 / 倍率）→
     PNG 与 SVG **共享底色与留白**（矢量放大不糊 → 倍率只在 PNG 分支出现）；
     工具栏「导出 PNG」「导出 SVG」改为**同一个面板的两个入口**（点击 = 打开并预设格式，再点同一按钮 = 收起）；
     面板内加**格式选择** radio（`canvas-export-format-png` / `canvas-export-format-svg`）。
   - **保留两套 testid**（phase132 / phase133 套件在跑，不回退旧断言）：
     PNG 分支 `canvas-export-panel` / `canvas-export-bg` / `canvas-export-padding` / `canvas-export-scale` /
     `canvas-export-confirm` / `canvas-export-cancel`；
     SVG 分支 `canvas-export-svg-panel` / `canvas-export-svg-bg` / `canvas-export-svg-padding` /
     `canvas-export-svg-confirm` / `canvas-export-svg-cancel`；
     参数快照属性：PNG `data-export-opts`、SVG `data-export-svg-opts`。
   - **未碰** `electron/shared/types.ts` / preload / main IPC / `electron/main/canvas/*` → **契约未变 → 不触发 L1 全量**。
3. **验证**：`npx tsc -p tsconfig.web.json --noEmit` **0 错** + `pnpm build` 通过 +
   `phase132` **19/0**（新增 4 条断言）+ `phase133` **24/0**（新增 2 条断言，**并入已有相关套件**、不另起套件）
   + 画布族 L0 `run177`（phase127/128/130/135 + phase88/89/92-gui/93-gui/93-r2-gui/94-snap + phase123-gui）
   = **243 PASS / 1 FAIL**（唯一红 = phase89「窗口取到图标位图 WM_GETICON」长期噪声，非本阶段回归）。
   摘要 `C:/Temp/ecclaw-verify/run177-summary.txt`，逐套日志 `C:/Temp/ecclaw-verify/gui-<套件>.log`。
4. **收尾文档**（docs `6e8d43f`）：README §5.140 + task.md 状态段 + 阶段节。

## 二、下一步必交付

1. **L1 基线仍 = 106 套 2920/4/2**（run175 采纳，本轮未跑全量 —— 只动渲染侧 `src/views/Canvas.tsx`）。
   **下轮若动了 `electron/shared/types.ts` / preload / main IPC → 必须全量对拍 run175 摘要**。
2. 候选（探针已给出证据，**先探针再立项**）：
   - **画布线 · 导出「选中内容」/ 批量导出**（本轮探针实证达笔有）：
     达笔 = 「导出选中内容」「导出全部图片」「导出全部视频」「导出全部 PSD」；
     ecclaw 导出**只能整张画布**（`canvas:export-png` / `canvas:export-svg` 只接 documentId + 参数）→ 无「只导选中」。
     实现必然**改共享契约**（导出选项加节点子集）→ **触发 L1 全量**（~25 分钟，背景跑）。
   - **画布线 · JPG 导出**：达笔画布级导出含 jpg；ecclaw 只有 PNG / SVG。主进程
     `electron/main/canvas/export.ts` 用 `@napi-rs/canvas` 的 `toBuffer('image/png')` → 加 jpg 需契约加格式字段 → 同样触发 L1。
   - **画布线 · 多图批量操作**（批量调参 / 批量裁剪）：达笔画布 chunk「批量」命中 0 次 → **证据弱，暂缓**；
     「导出全部图片」是更实的落点（并入上一条）。
   - **画布线 · 分组嵌套 UI 剩余部分**：编组已通、组套组已支持（phase135），
     缺的是**拖拽进/出组的落点高亮提示**（达笔同样没有 → 对齐价值低，暂不做）。
   - 浏览器线候选看 `dabi_browser_line_reference` 记忆（**先探针，候选会过期**）。
3. **套件纪律**：新增断言**并入已有的相关套件**（本轮 6 条断言并入 phase132/phase133），不另起重叠套件。

## 三、环境基线

- 分支 `main`，HEAD `6e8d43f`（feat `b3d5b47`）；mock 8897/8898 监听中；`gui-runner.lock` 已释放。
- 跑批器：`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs <套件名片段>...`（仓内，三张表分流，锁互斥；并发跑批会被拒，码 3）。
- 画布文档落盘路径：`<userData>/openclaw/.openclaw/canvas/<docId>.json`（套件每批操作后即落盘 → 读盘断言可靠）。
- 达笔 asar 快照在 `C:/Temp/ecclaw-verify/asar/`；探针工具 `asar-tool.cjs`。
- 文档收官脚本（幂等 · EOL 自适应）：`C:/Temp/ecclaw-verify/insert-phase136-docs.cjs`
  （`PH136_FEAT=<hash>` 环境变量填 feat hash；README / task.md **当前工作区都是纯 LF**，无 CRLF 混合问题）。

## 四、避坑（本轮新增）

1. **面板合并 ≠ 删 testid**：phase132 / phase133 两套导出套件在跑，
   合并面板必须**按格式条件渲染分支**（PNG 分支元素在 SVG 模式**根本不存在**，不是 `hidden`）。
   若用 `hidden` 保留隐藏控件 → `document.querySelector` 照样命中 →
   「SVG 模式下没有 PNG 倍率控件」这类断言会假绿/假红。
2. **同一份参数、两套 testid**：两个分支的控件**必须绑同一个 state**（`exportOpts`），
   否则「改 SVG 后 PNG 同步」这条断言不成立，合并就只是外观合并。
3. **两个按钮变一个面板的入口**：`openExportPanel(fmt)` 语义 = 打开并预设格式；
   再点**同一**按钮才收起（点另一个按钮 = 直接切格式，面板保持打开）。
4. **参数快照属性要挂在对应分支元素上**：phase132 从 `canvas-export-panel` 读 `data-export-opts`、
   phase133 从 `canvas-export-svg-panel` 读 `data-export-svg-opts` → 属性不能都挂外层。
5. 达笔画布 chunk 关键词统计口径：`批量` 命中 0、`编组` 命中 3、`导出` 命中 44 →
   **枚举 ≠ 证据**，要看 handler 原文与文案上下文（老坑，本轮沿用）。
6. README 的 `## 6. 技能与文件库` 有多个匹配点（含 phase78 损坏行）→ 本轮插入锚点改用
   **§5.139 末行**（`铁律：…feat \`90bbb36\`。`）往后插，避开损坏行。

## 五、必读顺序

1. 本文件。
2. `handoff-ecclaw-phase135-final-2026-11-26.md`（§二候选来源 + §四避坑）。
3. `src/views/Canvas.tsx` 的 `openExportPanel()` + 工具栏「导出 PNG / 导出 SVG」与统一面板 JSX。
4. 套件 `tools/suites/phase132-e2e.cjs`（末尾新增 4 条）+ `tools/suites/phase133-e2e.cjs`（末尾新增 2 条）。
5. `git show b3d5b47`（feat 全量 diff）。

## 六、不要提交（工作区杂项）

- `prompt-ecclaw-phase59-next.md`（用户文件，已改，勿动）
- `electron/shared/clear-data.js`、`electron/shared/types.js`（编译产物）
- `src/logo_ec.psd`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`
- 其余 `handoff-*.md` / `prompt-*.md` 旧文件（未纳入本轮，保留原状）

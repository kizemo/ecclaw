# handoff · 第一百三十八阶段交付（画布批量导出「全部图片」+ 跨组连线口径固化 · 2026-11-27）

> 承接 `handoff-ecclaw-phase137-final-2026-11-26.md` §二 两项候选；**用户明确「两项一起做」**，设计经 AskUserQuestion 逐项确认。
> 基线 main HEAD = `e7293c0`（run178 = 2966/4/3）。

## 一、做完了什么

1. **探针铁证（达笔 asar 渲染层 chunk `CanvasPanel-BUNuSzgr.js`）**：
   - `collectItems`（`xa`）：范围 all/images/psd/videos/selected；分组跳过；图片项标题 =「节点标题 → 媒体名 → 未命名素材」；文本/无媒体记 skipped（「文本不生成素材文件」/「暂无可导出的结果」）。
   - 导出任务相位 `preparing/processing/packing/...`，`packing` =「正在打包…」，成功后只有一个 `filePath` +「打开文件位置」→ **达笔批量导出是打包成单文件**。
   - 跨组连线：达笔导出面板只导素材文件；`domToCanvas` 是区域截图 → **无「选中子集合成导出」口径**。
2. **设计（用户确认）**：批量导出 = **选目录、一节点一文件**（不打包）；跨组连线 = **保持「两端都在子集内才画」**，补断言固化。
3. **契约（共享层 → 触发 L1）**：
   - `electron/shared/types.ts`：`CanvasImagesExportOptions` / `CanvasImagesExportItem` / `CanvasImagesExportSkip` / `CanvasImagesExportResult` + `canvas.exportImages()`。
   - `electron/preload/index.ts`：`canvas:export-images` 透传。
   - `electron/main/canvas/export.ts`：`exportCanvasImages(doc, dir, opts)` —— 所有 image 节点按文档顺序，每个复用 `renderCanvasPng(doc, { ...opts, nodeIds: [id] })`（裁剪/底色/留白/倍率/格式同单张）；文件名 = 节点标题（→媒体文件名→「未命名素材」），重名 `-2`；缺媒体进 `skipped` 不中断；零图片节点抛错。
   - `electron/main/canvas/index.ts`：`canvas:export-images` handler（`showOpenDialog` 选目录；`ECCLAW_CANVAS_EXPORT_DIR` 钩子直落目录）。
   - `src/views/Canvas.tsx`：范围 radio「全部图片」（`canvas-export-scope-images`；无图片节点 disabled；SVG 模式不显示并回落「全部内容」）；确认按钮按 `scope` 分派 `exportImages()` / `exportRaster()`。
4. **验证**：两套 tsconfig 0 错 + `pnpm build` 通过；`phase132` **41 PASS / 0 FAIL**（+7）、`phase133` **33 PASS / 0 FAIL**（+3）。
5. **全量 L1（已回填）**：`run179` = **2976 PASS / 4 FAIL / 3 SKIP（3 个套件有红）**，与 run178（2966/4/3）逐套对拍：新增 10 条断言全绿，红点集合完全一致 —— phase89 19/1、phase3r 29/2、phase4s 37/1；`login-state` / `poll-subscribe` / `whitelist` rc=1 与 run178 同。**已采纳为新基线**（日志 `C:/Temp/ecclaw-verify/run179-full.log`，摘要 `gui-summary.txt`）。
6. `README §5.142` + `task.md` 状态段/阶段节 + 本文件已按 run179 实际数字回填。

## 二、下一步必交付

1. ~~**L1 run179 对拍回填**~~：**已完成（2026-11-27）** —— 2976/4/3，红点与 run178 逐套同名同数，已采纳为新基线并回填 README/task/本文件。
2. 候选（均需先探针）：
   - 画布线 · **导出全部 PSD / 全部视频**：ecclaw 目前无 PSD/视频节点类型（只有 text/image/group）→ 立项前先确认是否引入。
   - 画布线 · 批量导出的进度与失败清单 UI（达笔有「成功 N / 失败 M / 跳过 K」进度卡与取消）。
   - 浏览器线候选见 `dabi_browser_line_reference` 记忆（候选会过期）。
3. 套件纪律：新断言并入 phase132 / phase133，不另起套件。

## 三、环境基线

- 分支 `main`；起点 `e7293c0`；本阶段 feat 提交 = `13209e6`（7 files / 350 insertions）；docs 回填提交见 git log。
- 跑批器：`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs`；mock 8897/8898 本轮在监听。
- 画布文档落盘：`<userData>/openclaw/.openclaw/canvas/<docId>.json`；媒体 `<docId>/media/`。

## 四、避坑（本轮新增）

1. **图片节点插不进 UI**（系统文件对话框）→ phase132 的批量断言走「磁盘改 canvas JSON + CDP 直调 `window.ecclaw.canvas.exportImages(...)`」；UI radio 的禁用态用纯文本文档断言（内存 doc 没有新图片节点，radio 仍是 disabled）。
2. **批量导出与单张共用 `canvas-export-confirm` testid**：靠 `scope === 'images'` 分派；套件里判行为要看落盘文件数，不要看按钮文字。
3. **`ECCLAW_CANVAS_EXPORT_DIR` 是同一目录**：批量与单张导出会共用目录 → 断言前先清目录，避免串文件。
4. **重名规则**：`-2`/`-3` 按「同批已用文件名（忽略大小写）」递增；不要改成时间戳。
5. **跨组连线**：保持「两端都在子集内」是产品口径（不画悬空线），不是缺陷；断言写死了 lines 计数（全量 2 / 选中分组 1 / 跨组两节点 1）。

## 五、必读顺序

1. 本文件。
2. `electron/main/canvas/export.ts` 的 `exportCanvasImages` / `imageNodeTitle` / `uniqueImageName`。
3. `electron/main/canvas/index.ts` 的 `canvas:export-images` handler。
4. `src/views/Canvas.tsx` 的 `exportImages` + 范围 radio JSX。
5. `tools/suites/phase132-e2e.cjs` 末尾（第一百三十八阶段段）+ `tools/suites/phase133-e2e.cjs` 末尾（跨组连线段）。

## 六、不要提交（工作区杂项）

- `prompt-ecclaw-phase59-next.md`（用户文件，勿动）
- `electron/shared/clear-data.js`、`electron/shared/types.js`（编译产物）
- `src/logo_ec.psd`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`
- 其余 `handoff-*.md` / `prompt-*.md` 旧文件（保留原状）
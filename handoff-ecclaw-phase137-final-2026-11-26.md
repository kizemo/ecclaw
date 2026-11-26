# handoff · 第一百三十七阶段交付（画布导出「选中内容」+ JPG · 2026-11-26）

> 承接 `handoff-ecclaw-phase136-final-2026-11-26.md` §二 候选「导出选中内容 / JPG」。
> 基线 main HEAD = `1e768d0` → 本轮 feat `bc0a08f`。
> **选题 = 用户在本轮指令中显式点名**（三项候选中两项：选中内容 + JPG；「导出全部图片」留候选）。

## 一、做完了什么

1. **探针铁证（达笔 asar 快照 `C:/Temp/ecclaw-verify/asar/dist/renderer/assets/CanvasPanel-BUNuSzgr.js`）**：
   - 导出范围枚举 `[{value:"all",label:"导出全部内容"},{value:"images",label:"导出全部图片"},{value:"psd",label:"导出全部 PSD"},{value:"videos",label:"导出全部视频"},{value:"selected",label:"导出选中内容"}]`。
   - 格式选择器 = `["png","jpg"].map(...)` radio（标题「请选择导出格式」）。
   - ecclaw 现状（phase136 后）：只有一个面板，但**只能整张画布导出**、格式只有 PNG / SVG。
2. **契约（共享层，已触发 L1 全量）**：
   - `electron/shared/types.ts`：`CanvasPngExportOptions` 加 `format?: 'png' | 'jpg'` + `nodeIds?: string[]`；`CanvasSvgExportOptions` 加 `nodeIds?: string[]`。
   - `electron/main/canvas/export.ts`：
     - `normalizeNodeIds()`：非空字符串去重、上限 5000；
     - `resolveExportSubset(doc, nodeIds)`：缺省/null = 全量；**选中分组 = 分组 + 全部后代**；给了 id 但一个都不在文档 → **抛错**（不静默退回全量）；
     - `contentBBox(doc, allowed?)` 支持子集；
     - `normalizePngExportOptions()`：`format` 归一（非 `'jpg'` 一律 `'png'`）；**JPG 强制白底**（无 alpha）；
     - `renderCanvasPng()`：bbox / 连线 / 节点都按子集过滤；`toBuffer('image/jpeg', 92)`。
   - `electron/main/canvas/export-svg.ts`：同一子集口径（bbox / 连线 / 节点过滤）。
   - `electron/main/canvas/index.ts`：`canvas:export-png` 通道名沿用（老调用不破），扩展名 / 另存为过滤器 / 对话框标题按 `opts.format` 走（`ECCLAW_CANVAS_EXPORT_DIR` 钩子也落 `.jpg`）。
3. **渲染侧** `src/views/Canvas.tsx`：
   - `exportOpts` 加 `scope: 'all' | 'selected'`；
   - 面板加 JPG radio（`canvas-export-format-jpg`）；
   - 加范围 radio（`canvas-export-scope-all` / `canvas-export-scope-selected`；**无选中时 selected disabled**）；
   - JPG 分支独立 testid（`canvas-export-jpg-panel/-bg/-padding/-scale/-confirm/-cancel`），底色锁白底 + disabled；
   - PNG / JPG 共用 `exportRaster(format)`；SVG 分支同样读 `scope`。
4. **验证**：
   - `npx tsc -p tsconfig.node.json --noEmit` + `tsconfig.web.json` **均 0 错**；`pnpm build` 通过；
   - `phase132` **34 PASS / 0 FAIL**（原 19 + 新增 15）；
   - `phase133` **30 PASS / 0 FAIL**（原 24 + 新增 6）；
   - 全量 L1 `run178` = **2966 PASS / 4 FAIL / 3 SKIP**（3 个套件有红，与 run175 逐套同名同数：
     phase89 19/1、phase3r 29/2、phase4s 37/1；whitelist 0/0 rc=1 在 run175 也存在）→ **非本轮回归，采纳为新基线**。
     摘要 `C:/Temp/ecclaw-verify/run178-full.log`（run175 对照 `run175-full.log`：2920/4/2）。
5. **收尾文档**：README §5.141 + task.md 状态段与阶段节。

## 二、下一步必交付

1. **L1 基线 = run178 106 套 2966/4/3**（已采纳，红点与 run175 逐套同名同数）。下轮改动若触契约 → 对拍 run178。
2. 候选：
   - **画布线 · 批量多文件导出**（达笔 `images` / `psd` / `videos`）：导出全部图片 = 每个图片节点落一个文件（结果形状是数组，不是单文件）→ 契约要再加「批量」结果类型；证据已实（枚举原文）。
   - **画布线 · 导出选中内容含跨组连线**：当前只保留两端都在子集内的边；若用户选中两个分属不同分组的节点，连线会保留（两端都在）——语义正确，但**选中分组时组内到组外的边被丢弃**，与达笔是否一致未探。
   - 浏览器线候选见 `dabi_browser_line_reference` 记忆（先探针，候选会过期）。
3. **套件纪律**：新增断言并入 phase132 / phase133，不另起重叠套件。

## 三、环境基线

- 分支 `main`，HEAD 起点 `1e768d0`；mock 8897/8898 在监听（本轮 L1 期间）。
- 跑批器：`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs`（全量）/ `<片段>`（子集）；锁互斥。
- 画布文档落盘：`<userData>/openclaw/.openclaw/canvas/<docId>.json`。
- 达笔 asar 快照 `C:/Temp/ecclaw-verify/asar/`；探针工具 `asar-tool.cjs`。

## 四、避坑（本轮新增）

1. **导出面板是工具条浮层**：面板打开时用真鼠标点画布节点，点击可能落在面板上 → 选中失败（phase133 首跑 2 红即此）。
   套件里必须先 `canvas-export-*-cancel` 收起面板 → 点选节点 → 再开面板。
2. **`canvas-export-png` 通道名不变但语义已扩**：格式由 `options.format` 决定；不要按通道名去推断产物扩展名。
3. **JPG 无 alpha**：主进程归一强制白底；渲染侧 JPG 分支的底色 select 必须 `disabled` 且 value 恒 `white`（否则用户看到的与导出结果不一致）。
4. **子集不静默退化**：`nodeIds` 非空但全不在文档 → 抛错。若改成回落全量，用户点「只导选中」会得到整张画布（静默错）。
5. **相对坐标**：子集导出仍用 `nodeRect` 的绝对坐标；不要改成只取节点自身 `position`（分组子节点会错位）。

## 五、必读顺序

1. 本文件。
2. `electron/main/canvas/export.ts` 的 `resolveExportSubset` / `normalizePngExportOptions` / `renderCanvasPng`。
3. `electron/main/canvas/export-svg.ts` 的 `renderCanvasSvg` 子集段。
4. `src/views/Canvas.tsx` 的 `exportRaster` + 导出面板 JSX（JPG / 范围 radio）。
5. `tools/suites/phase132-e2e.cjs` 末尾（第一百三十七阶段断言）+ `tools/suites/phase133-e2e.cjs` 末尾。

## 六、不要提交（工作区杂项）

- `prompt-ecclaw-phase59-next.md`（用户文件，已改，勿动）
- `electron/shared/clear-data.js`、`electron/shared/types.js`（编译产物）
- `src/logo_ec.psd`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`
- 其余 `handoff-*.md` / `prompt-*.md` 旧文件（保留原状）
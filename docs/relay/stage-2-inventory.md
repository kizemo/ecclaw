# C39 · 环 2 实施 —— 文档预览 PDF 中文能力（cmaps / standard_fonts）

> 链：`relay-chain-20261207-212150` · 环 `relay-02of04` · 会话 `42b617b9-f056-4bdd-8e84-ac69fe8807a9` · 2026-12-07
> 前置：环 1 `docs/relay/stage-1-inventory.md`（缺口实测成立，写集裁定）。
> 旧同名产物（C38）已复制归档为 `docs/relay/stage-2-c38-inventory.md`（复制不删原件）。
> **结论先行：实施完成，唯一改动 `electron/main/document-preview.ts`；`pnpm typecheck` RC0；环 2 验证探针 15/15 全绿（含用打包态 cmaps 目录真实抽取到「中文」）。**

## 1. 改动内容（唯一文件）

`electron/main/document-preview.ts`：

1. 新增 `pdfjsResourceUrl(kind: 'cmaps' | 'standard_fonts')`（:318）：
   - 根 = `app.getAppPath()/node_modules/pdfjs-dist/<kind>`；开发态与打包态（`<install>/resources/app`）同一表达式；
   - 反斜杠统一替换为正斜杠并补尾 `/` —— pdfjs `getFactoryUrlProp` 要求 baseUrl 以 `/` 结尾（环 1 已实测反斜杠结尾被拒）。
2. 新增 `pdfDocumentOptions(data)`（:328）：`getDocument` 参数的**唯一构造入口**：
   - 保留 `isEvalSupported:false` / `useSystemFonts:false` / `verbosity:0`；
   - 新增 `cMapUrl` · `cMapPacked:true` · `standardFontDataUrl`。
3. 两条路径改为共用该构造：
   - 文本抽取：`:8636` `pdfjs.getDocument(pdfDocumentOptions(data))`；
   - 位图渲染：`:8777` `openPdfDoc` 内 `pdfjs.getDocument(pdfDocumentOptions(data))`。
   - 文件内**已无**任一裸 `getDocument({...})` 字面量调用（grep 实证）。

未改：`electron-builder.yml`（资源随包可达，环 1 已证）、IPC 契约、preload、画布、MCP 面、`docs/relay/*.ps1`、台账装置、`package.json` 依赖字段。零新增依赖。

## 2. 已验证（本条实测）

- `pnpm typecheck` → **RC 0**（`tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`，无错误输出）。
- 环 2 验证探针 `C:/Temp/c39-probe/stage2-verify.mjs` → **STAGE2_VERIFY total=15 pass=15 fail=0**：
  - 源码级：`two_call_sites_share_builder directLiteral=0 shared=2`；三键存在；旧三标志保留；URL 助手尾斜杠。
  - 资源形状：dev / packed 两根 × cmaps / standard_fonts，URL 均 `/` 结尾、无反斜杠、目录存在。
  - 计数：dev cmaps=**169** standard_fonts=**16**；packed 同名目录同为 **169 / 16**。
  - **打包态真跑**：以 packed 根拼出的 `cMapUrl` 调 pdfjs 抽取 `C:/Temp/c39-probe/cjk-cid.pdf` →
    `text="中文"`（`packed_cmaps_extract_chinese PASS`）。证明打包资源对 pdfjs 真实可读，不是只看目录存在。
- 非中文不回归：环 1 探针 `probe-report.json` 的 `fixed` 列（与本环产品配置同形：`cMapUrl`+`cMapPacked`+`standardFontDataUrl`）
  对 `cn.pdf`(106 字) / `plain.pdf` / `dummy.pdf` / `multipage.pdf` 文本与 `current` **逐字相等**；
  `standard-font.pdf` 文本亦逐字不变（仅字形 ink 数值变化，不作判据）。
  走真实 app → MCP 全链路的逐字断言由环 3 在构建产物上执行。

## 3. 工作树状态（链环不做 git 写）

- 本环唯一修改：`electron/main/document-preview.ts`（`git status --porcelain` 已核）。
- 5 个链前遗留 untracked（`electron/shared/clear-data.js`、`electron/shared/types.js`、`launch-ecclaw.vbs`、
  `resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`）原样保留，未提交未删除。
- 环 1 产物（`docs/relay/stage-1-inventory.md` 修改 + `c39-stage1-*.json` + `stage-1-c38-inventory.md`）原样保留。

## 4. 交环 3 的明确指令（沿用环 1 裁定）

- 定名套件：`tools/suites/phase50-e2e.cjs`（只增断言，不新建重叠套件，不放宽/删改既有断言）。
- 夹具只落 `C:/Temp/c39-probe/`（`cjk-cid.pdf` 已在），不进仓库。
- 断言三件：① `cjk-cid.pdf` 经真实 app → MCP 预览文本含 `中文`；② 非中文样本（`plain.pdf` 等）文本与基线逐字相等；
  ③ 静态双路径覆盖：三键存在且两处 `getDocument` 均取自 `pdfDocumentOptions`。
- 跑 e2e 前必须先 `pnpm build`（主进程 `main=./out/main/index.js`）。

## 5. 环 4 门禁（沿用计划，不新增）

capture .ps1 ≥215/0 · .cjs ≥231/0 · fixture-guard 52/0 · GUI 自测 ≥162/0 · regress-diff 185/0 ·
chain-guard 46/46 · wiring-check 12 · `pnpm typecheck` 与 `pnpm build` RC0 · MCP 27 · 9223 listeners 0；
不跑全量 L1。台账两笔 patch + 放锁 + 交人工 commit/push/活台账 move + README 5.188/§8/目录行 182→183 +
`task.md` 第一百八十三阶段。

## 6. 诚实口径

- `standard_fonts` 的**文本缺口未被证明**（环 1 如实登记）；本环配置它是为统一未内嵌标准字体的字形来源，
  回归判据只认文本逐字不变，不认 ink 数值。
- 本轮未跑全量 L1；未做 git 写；9223 未碰；MCP 工具数未变（本环不碰 MCP 面）。

## QUOTA RULING（逐字随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
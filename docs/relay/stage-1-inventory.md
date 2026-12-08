# C39 · 环 1 取证裁定 —— 文档预览 PDF 中文能力（cmaps / standard_fonts）

> 链：`relay-chain-20261207-212150` · 环 `relay-01of04` · 会话 `80117946-8019-489b-acc8-7bfb44fd1f76` · 2026-12-07
> 本文件只登记**实测证据与裁定**；环 1 零产品码改动。
> 探针与夹具：`C:/Temp/c39-probe/`（`make-fixtures.mjs` / `probe.mjs` / `probe-report.json`）。
> **结论先行：缺口已被实测证实**（预定义 CMap 的中文 PDF 在当前配置下抽取为空、渲染空白；配置 `cMapUrl` 后二者恢复）。环 2 实施有据，**不写 blocked**。

## 0. 当前产品配置（实测位置）

- `electron/main/document-preview.ts:8608`（文本抽取）与 `:8749`（`openPdfDoc`，位图渲染）两处调用：
  ```ts
  pdfjs.getDocument({ data, isEvalSupported: false, useSystemFonts: false, verbosity: 0 })
  ```
  **无** `cMapUrl` / `cMapPacked` / `standardFontDataUrl`。
- pdfjs 加载：`loadPdfjs()`（`:305`）经 `createRequire(app.getAppPath()/ecclaw-pdfjs-anchor.cjs)` 载入
  `pdfjs-dist/legacy/build/pdf.mjs`；版本 **6.5.438**（`node_modules/pdfjs-dist/package.json` 实测）。

## 1. 缺口复现（零依赖探针，同配置对拍）

探针 `C:/Temp/c39-probe/probe.mjs`：`createRequire` 加载同一份 `pdfjs-dist` legacy 构建，
对每个 PDF 做「页 1 文本抽取 + scale=1 位图渲染（@napi-rs/canvas，统计非白像素）」：
- `current` = 产品现配置（上）。
- `fixed` = current + `cMapUrl=<app>/node_modules/pdfjs-dist/cmaps/` + `cMapPacked:true`
  + `standardFontDataUrl=<app>/node_modules/pdfjs-dist/standard_fonts/`。

| 样本 | 性质 | current 文本 | fixed 文本 | current ink | fixed ink | 判定 |
|---|---|---|---|---|---|---|
| `C:/Temp/c39-probe/cjk-cid.pdf` | 中文「中文」；Type0 `/UniGB-UCS2-H`；CIDFontType2；**无 FontFile、无 ToUnicode** | `""`（0 字） | `"中文"`（2 字） | **0** | **232** | **缺口成立** |
| `C:/Temp/c39-probe/standard-font.pdf` | Helvetica base-14，未内嵌 | `Hello Standard Font 123` | 同左 | 1875 | 1860 | 文本无差；仅字形替代差异 |
| `tools/fixtures/cn.pdf` | 中文报价单（含 ToUnicode） | 106 字 | 106 字逐字相同 | 9639 | 9639 | 无影响（回归样本） |
| `tools/fixtures/plain.pdf` | 英文单行 | `PHASE4F PAGE ONE` | 同左 | 2341 | 2288 | 文本无差 |
| `tools/fixtures/dummy.pdf` | 英文 | `Dummy PDF file` | 同左 | 837 | 837 | 无差 |
| `tools/fixtures/multipage.pdf` | 英文 | `PHASE4E PAGE ONE` | 同左 | 2372 | 2328 | 文本无差 |

机读证据：`C:/Temp/c39-probe/probe-report.json`（逐样本 text/textLen/inkPixels/warnings）。
- **中文缺口**：无 `cMapUrl` 时 pdfjs 取不到 `UniGB-UCS2-H.bcmap`，预定义 CMap 的 CID 字体字符串映射
  与字形绘制同时失败 ⇒ 文本 `""` + 位图 0 ink；配置后恢复 `中文` + 232 ink。
  `verbosity:0` 吞掉对应 warning（两配置 warnings 均空），故以**行为差**而非日志作判据。
- **standard_fonts**：本轮样本**未证明文本/渲染缺口**；`standardFontDataUrl` 只造成非内嵌标准字体的
  字形选择变化（ink 1875→1860 等），文本逐字不变。按目标句仍配置（统一 dev/打包字形来源、零依赖），
  但回归判据只认**文本逐字不变**，不认 ink 数值。

## 2. 资源可达性（node_modules 与打包产物）

| 项 | 实测 |
|---|---|
| dev 资源 | `node_modules/pdfjs-dist/cmaps` = **169** 个文件；`standard_fonts` = **16** 个文件（pnpm 经 `.pnpm/pdfjs-dist@6.5.438` 软链） |
| 打包产物 | `C:/Temp/ecclaw-pack/dist/win-unpacked/resources/app/node_modules/pdfjs-dist/{cmaps:169, standard_fonts:16}` 已存在（既有 v0.1.0 打包树，实测） |
| 打包方式 | `electron-builder.yml`：`asar:false`、`files` 含 `node_modules/**/*`；`pdfjs-dist` / `@napi-rs/canvas` 均在 `dependencies` ⇒ 随包 |
| app 根 | 开发态 `app.getAppPath()` = 仓库根；打包态 = `<install>/resources/app`。二者都含 `node_modules/pdfjs-dist` ⇒ 相对解析**同一表达式**通吃 |
| 读取机制 | pdfjs 6.5.438 Node 侧 `NodeBinaryDataFactory` 用 `fs.readFile(`${baseUrl}${filename}`)`（`pdf.mjs:14286`），**不联网** |
| 路径格式硬约束 | `getFactoryUrlProp` 要求 baseUrl **以 `/` 结尾**，反斜杠结尾直接抛 `Invalid factory url`（`pdf.mjs:13371`，探针实测撞到）。Windows 上须 `path.join(...).replace(/\\/g,'/') + '/'` |

**裁定**：无需改 `electron-builder.yml`（资源已在包内），无需新依赖；解析基准 `app.getAppPath()`。

## 3. 环 2 写作边界（最小可行）

- **唯一改**：`electron/main/document-preview.ts`。
  - 抽出**一个**共享 options 构造（如 `pdfOpenOptions(data)`），同时供 `:8608` 文本路径与
    `:8749 openPdfDoc` 位图路径使用；保留 `isEvalSupported:false`、`useSystemFonts:false`、`verbosity:0`；
    新增 `cMapUrl`、`cMapPacked:true`、`standardFontDataUrl`（尾部 `/`，正斜杠）。
  - 资源根 = `path.join(app.getAppPath(), 'node_modules/pdfjs-dist/cmaps|standard_fonts')`。
- **不改**：`electron-builder.yml`、IPC 契约、preload、画布、MCP 面（工具恒 27）、`docs/relay/*.ps1`、锁/台账装置。
- 验收：`pnpm typecheck` RC0；探针级对拍同 §1 的 fixed 列。

## 4. 环 3 断言登记（只增，不新建重叠套件）

- **定名套件**：`tools/suites/phase50-e2e.cjs`（PDF 表格/正文族，已用 `cn.pdf` / `plain.pdf` 做逐字断言）。
- 只增断言（夹具只落 `C:/Temp/c39-probe/`，**不进仓库**）：
  1. **行为主证**：把 `C:/Temp/c39-probe/cjk-cid.pdf` 拷入文件库后 `ecclaw_document_preview` 的文本
     必须包含 `中文`（证明 cMapUrl 经真实 app → MCP 全链路生效）。
  2. **非中文不回归**：`plain.pdf` 预览文本与改动前基线**逐字相等**（stage 2 先跑一次旧产物记录基线，
     再钉死为等值断言；至少保证 `[第 1 页]\nPHASE4F PAGE ONE` 形态不变）。
  3. **配置双路径覆盖率（静态）**：读 `electron/main/document-preview.ts` 源文本，断言三个键存在且
     两处 `getDocument` 调用都取自同一 options 构造（防止只改一条路径）。
- 跑套件前必须 `pnpm build`（仓库 `main=./out/main/index.js`，e2e 经已构建主进程 + MCP host-server 桥）。
- 不放宽、不删改既有断言；门禁阈值不动。

## 5. 环 4 门禁（沿用计划，不新增）

capture .ps1 ≥215/0 · .cjs ≥231/0 · fixture-guard 52/0 · GUI 自测 ≥162/0 · regress-diff 185/0 ·
chain-guard 46/46 · wiring-check 12 · `pnpm typecheck` 与 `pnpm build` RC0 · MCP 27 · 9223 listeners 0；
不跑全量 L1。台账两笔 patch + 放锁 + 交人工 commit/push/活台账 move + README 5.188/§8/目录行 182→183 +
`task.md` 第一百八十三阶段。

## 6. 非目标与红线

- 非目标：HEIC、达笔连接器 2.0、真站写操作、PSD/视频、全量 L1。
- 零新增依赖；不改 `AGENTS.md` / `CLAUDE.md` / `docs/relay/*.ps1` / `docs/relay/relay-runtime.json` /
  `electron/main/canvas/**` / `electron/preload/**`；禁 `git add -A` / `git add .`；链环不做 git 写；
  5 个链前 untracked 不动；9223 全程不碰。
- 诚实口径：`standard_fonts` 缺口**未证明**，已在 §1 如实登记；不得把 ink 变化写成「修复中文」。

## 7. 证据索引

- 探针：`C:/Temp/c39-probe/probe.mjs` · 报告 `C:/Temp/c39-probe/probe-report.json`
- 夹具生成：`C:/Temp/c39-probe/make-fixtures.mjs`（`cjk-cid.pdf` / `standard-font.pdf`）
- 既有夹具：`tools/fixtures/cn.pdf` · `plain.pdf` · `dummy.pdf` · `multipage.pdf`
- 打包树实证：`C:/Temp/ecclaw-pack/dist/win-unpacked/resources/app/node_modules/pdfjs-dist/`
- C38 旧同名产物已复制归档：`docs/relay/stage-1-c38-inventory.md`（原件内容复制，未删除）

## QUOTA RULING（逐字随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
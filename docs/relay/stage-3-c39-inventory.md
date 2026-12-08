# C39 · 环 3 断言与回归 —— 文档预览 PDF 中文能力（cmaps / standard_fonts）

> 链：`relay-chain-20261207-212150` · 环 `relay-03of04` · 会话 `d8b6b601-7e02-47d5-88dd-36fd17eb6dd7` · 2026-12-08
> 前置：环 1 `docs/relay/stage-1-inventory.md`（缺口裁定）、环 2 `docs/relay/stage-2-inventory.md`（实施完成）。
> 旧同名产物（C38）已复制归档为 `docs/relay/stage-3-c38-inventory.md`（复制不删原件）。
> **结论先行：只增 7 条断言到 `tools/suites/phase50-e2e.cjs`（diff = 29 insertions / 0 deletions，既有断言一行未动）；套件实测 46 PASS / 0 FAIL / 0 SKIP；中文 PDF 经真实 app → MCP 全链路抽出「中文」；非中文样本在改动前后配置下抽取文本逐字相同。**

## 1. 改动内容（唯一文件）

`tools/suites/phase50-e2e.cjs`：在既有第 9 段「红线」之后、汇总行之前**新增**第 10 段
`/* ---------- 10) C39 · PDF 中文（pdfjs cmaps / standard_fonts） ---------- */`，共 7 条断言。

既有第 1–9 段（含既有 PDF 表格结构段的 `cn.pdf` / `plain.pdf` 断言）与汇总输出行**逐字未动**。

## 2. 新增断言清单

| # | 断言 | 判据 |
|---|---|---|
| 1 | 仓外中文夹具存在 | `C:/Temp/c39-probe/cjk-cid.pdf` 存在（缺失即 FAIL，不静默跳过） |
| 2 | 预定义 CMap 中文 PDF 抽出中文 | 真实 app → MCP `ecclaw_document_preview` 返回文本含 `中文` |
| 3 | 中文 PDF 页定位标记在位 | 返回文本含 `[第 1 页]`（页码定位未因 cMap 生效而丢失） |
| 4 | 非中文样本逐字不变（plain.pdf 基线） | 返回文本 **全等** 基线常量（三页全文 + 页面尺寸行），非 `includes` |
| 5 | pdfjs 配置三键齐全 | 源文本含 `cMapUrl` / `cMapPacked` / `standardFontDataUrl` |
| 6 | 两处 getDocument 均取自同一 options 构造 | 源文本里 `pdfjs.getDocument(` 恰 2 处，且每处都含 `pdfDocumentOptions(` |
| 7 | 无裸 getDocument({...}) 字面量 | 源文本不含 `pdfjs.getDocument({` |

夹具纪律：中文夹具**只在仓外** `C:/Temp/c39-probe/`（环 1 的 `make-fixtures.mjs` 离线生成），
不进仓库；非中文回归复用仓内只读夹具 `tools/fixtures/plain.pdf`。

## 3. 实测证据（本条真跑）

### 3.1 套件

- 跑批器：`node tools/run-gui-suites.cjs phase50` → REAL 族**自起沙箱实例 @9238**（真实 profile · 虚拟桌面）。
  **9223 全程未碰**（本次连都没连）。
- 结果：`phase50-e2e.cjs: PASS=46 FAIL=0 SKIP=0`（套件汇总行 `phase50 e2e: 46/46 通过`）。
- 日志：`C:/Temp/ecclaw-verify/runs/2026-12-07T17-30-05-411Z-615956/gui-phase50-e2e.log`
  （前一轮 45/1 的对照日志：`.../2026-12-07T17-27-56-877Z-689092/gui-phase50-e2e.log`）。
- 关键断言原文（真实全链路输出）：

  ```
  [*] PASS · C39 · 预定义 CMap 中文 PDF 抽出中文 · "[页面尺寸] A4 纵向(595×842pt) · 共 1 页\n[第 1 页]\n中文"
  [*] PASS · C39 · 非中文样本逐字不变（plain.pdf 基线） · "[页面尺寸] A4 纵向(595×842pt) · 共 3 页\n[第 1 页]\nPHASE4F PAGE ONE\n\n[第 2 页]\nPHASE4F PAGE TWO\n\n[第 3 页]\nPHASE4F PAGE THREE"
  [*] PASS · C39 · 两处 getDocument 均取自同一 options 构造 · ["    const doc = await pdfjs.getDocument(pdfDocumentOptions(data)).promise","  return pdfjs.getDocument(pdfDocumentOptions(data)).promise"]
  ```

- 既有断言一条未放宽：套件第 79 行「MCP 工具数仍 = 27」等 39 条既有断言本轮**全部 PASS**（46 = 39 + 7）。
- 首轮那条 FAIL 是**我自己新加的基线断言写错了期望值**（只写了页 1，没写三页全文与尺寸行），
  不是产品红；按实测输出钉死基线后复跑 46/0。此处如实登记，不把首轮红藏起来。

### 3.2 探针（基线的「改动前后等价」证据）

`C:/Temp/c39-probe/stage3-baseline.mjs`（本环新增，零依赖）→ `C:/Temp/c39-probe/stage3-baseline.json`：
对每个**非中文**样本，用「改动前产品配置」（`data` + `isEvalSupported:false` + `useSystemFonts:false` + `verbosity:0`）
与「改动后产品配置」（+ `cMapUrl` + `cMapPacked` + `standardFontDataUrl`）各开一次文档，
**逐页逐 item** 比对 `str / hasEOL / transform / dir / w / h`：

| 样本 | 页数 | item 数 | 产品可见文本（str+hasEOL） | 全 item 严格相同 | 差异字段 |
|---|---|---|---|---|---|
| `tools/fixtures/plain.pdf` | 3 | 3 | 逐字相同 | 否 | 仅 `fontName` ×3 |
| `tools/fixtures/cn.pdf` | 1 | 40 | 逐字相同 | 否 | 仅 `fontName` ×40 |
| `tools/fixtures/dummy.pdf` | 1 | 1 | 逐字相同 | 否 | 仅 `fontName` ×1 |
| `tools/fixtures/multipage.pdf` | 30 | 30 | 逐字相同 | 否 | 仅 `fontName` ×30 |
| `C:/Temp/c39-probe/standard-font.pdf` | 1 | 1 | 逐字相同 | 否 | 仅 `fontName` ×1 |

`STAGE3_BASELINE allIdentical=true`。

**诚实口径**：唯一差异字段 `fontName` 是 pdfjs 内部的字体资源标签（形如 `g_d0_f1`），
**不进入产品输出**（`itemsToText` 只用 `str` / `hasEOL` / `transform`）；
所以「改动前后抽取文本逐字相同」成立，而「item 对象逐字节相同」不成立 —— 两者都如实登记。

### 3.3 基线取法（为什么这条等值断言算「改动前基线」）

- 断言里的基线常量取自**真实 app → MCP 全链路**的预览输出（`plain.pdf` 三页全文 + `[页面尺寸]` 行）。
- 「它等于改动前的输出」由 3.2 的探针给出：改动前配置与改动后配置在**同一份 PDF** 上抽出的
  产品可见文本逐字相同 ⇒ 端到端预览文本逐字相同 ⇒ 该常量就是改动前基线。
- 探针另证：`cn.pdf`（含中文、有 ToUnicode）改动前后同样 106 字逐字相同 —— 中文既有样本不受影响。

## 4. 工作树状态（链环不做 git 写）

- 本环唯一修改：`tools/suites/phase50-e2e.cjs`（`git diff --shortstat` = **1 file changed, 29 insertions(+)**，0 deletions）。
- 环 2 产物（`electron/main/document-preview.ts`）、环 1/2 产物（`docs/relay/stage-1-inventory.md`、
  `docs/relay/stage-2-inventory.md`）原样保留，本环未再动产品码。
- 5 个链前遗留 untracked（`electron/shared/clear-data.js`、`electron/shared/types.js`、`launch-ecclaw.vbs`、
  `resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`）未提交未删除。
- 零新增依赖；MCP 工具数恒 27（既有断言实测 PASS）；IPC 契约未动。

## 5. 环境副作用（如实登记）

本环开局误把 `node tools/run-gui-suites.cjs --help` 当作查用法（该跑批器**没有** `--help` 开关），
它按「跑全部」启动了 GUI 跑批器（SELF 族 phase128 沙箱实例 @9237，隔离 profile `C:/Temp/ecclaw-verify/ph128-userdata`）。
发现后**立即终止**该跑批器及其自起的沙箱实例（未碰 9223，未碰真实 profile 的 REAL 族），
残留运行目录留在 `C:/Temp/ecclaw-verify/runs/2026-12-07T17-23-59-144Z-617128/`（仓外临时区）。
仓库工作树无任何副作用（`git status` 核对：仅本环那一个文件变化）。
随后本环的两轮验证都走**单套件筛选**（`phase50`）。

## 6. 交环 4 的明确指令

- 门禁照计划跑（capture .ps1 ≥215/0 · .cjs ≥231/0 · fixture-guard 52/0 · GUI 自测 ≥162/0 ·
  regress-diff 185/0 · chain-guard 46/46 · wiring-check 12 · `pnpm typecheck` 与 `pnpm build` RC0 ·
  MCP 27 · 9223 listeners 0；不跑全量 L1）。
- `.cjs` 门禁（≥231/0）已含本环新增的 7 条断言；单套件复验命令：`node tools/run-gui-suites.cjs phase50`（当前 46/0）。
- 中文夹具在仓外 `C:/Temp/c39-probe/`；若换机复验需先跑 `make-fixtures.mjs` 重新生成
  （`cjk-cid.pdf` sha256 `2ea79cdaa2edb7ee06256b92dc6549b0509ad8e2b2e73970e77c478beacaffbf`）。
- README 第 5.188 节与第 8 节、目录行 182→183、`task.md` 第一百八十三阶段由环 4 写。

## 7. 非目标与诚实口径

- 非目标：HEIC、达笔连接器 2.0、真站写操作、PSD/视频、全量 L1、`standard_fonts` 的字形级判据。
- `standard_fonts` 的**文本缺口仍未被证明**（环 1 如实登记）：本环只认「文本逐字不变」，
  不认 ink 数值（环 1 探针里 standard-font 的 ink 1875→1860 属字形替代差异，不是修复）。
- 本环未做 git 写；未碰 9223；未改 MCP 面。

## 8. 证据索引

- 套件：`tools/suites/phase50-e2e.cjs`（第 10 段，新增 7 条断言）
- 探针：`C:/Temp/c39-probe/stage3-baseline.mjs` · 报告 `C:/Temp/c39-probe/stage3-baseline.json`
- 环 1 探针：`C:/Temp/c39-probe/probe.mjs` · 报告 `C:/Temp/c39-probe/probe-report.json`
- 夹具生成：`C:/Temp/c39-probe/make-fixtures.mjs`
- 跑批日志：`C:/Temp/ecclaw-verify/runs/2026-12-07T17-30-05-411Z-615956/gui-phase50-e2e.log`
- 仓内夹具：`tools/fixtures/plain.pdf` · `cn.pdf` · `dummy.pdf` · `multipage.pdf`
- C38 旧同名产物归档：`docs/relay/stage-3-c38-inventory.md`（原件内容复制，未删除）

## QUOTA RULING（逐字随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

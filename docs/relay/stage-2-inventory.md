# C43 环 2 · 实施：合成夹具入仓 + 断言等价改写（R-23 仓外夹具漂移治理）

- 链 ID：`relay-chain-20261209-090622` · 链标签 `[1209-0906]`
- 环次：`relay-02of04`（stage 2）· session `8efc4816-84ff-49f5-85ad-dfef338886ad`
- 目标批次：`docs/plan-relay-next39.md`（C43）· 上游输入 = C42 链交人工未结项 **R-23**
- 产物件：`docs/relay/stage-2-inventory.md`（本件）· **C42 同名件已复制归档**为 `docs/relay/stage-2-c42-inventory.md`（原件未删、未改写）
- 上一环件：`docs/relay/stage-1-inventory.md`（取证与逐断言裁定；C42 同名件归档为 `docs/relay/stage-1-c42-inventory.md`）
- **零产品码改动**（`electron/` `src/` `resources/` 全未触碰）· **零跑批器改动** · **零新增依赖** · **零 git 写**

---

## §0 结论摘要

1. **4 个已不可复现的仓外真实档已全部以合成等价夹具入仓**，并配套 4 个可重跑的生成器（`tools/fixtures/make-synthetic-*.cjs`），生成器自带产品同口径自检，任一不符即 `exit 1`。
2. **10 套被 ENV_MISS 豁免的套件已全部改走仓内 `tools/fixtures/` 路径**：23 处仓外路径引用点（19 处 preview 调用 + 4 处常量声明）清零；仓外 `v0.4-` / `v0.5-` / `Inside Spirit X3.pptx` / `CKEditor5.PFO.Sample` 残留引用实测为 0。
3. **67 处绑定点已全部处置**：23 处路径改写 + 57 条断言的绑定来源变更（其中 56 条断言的标签/字面量被改写，1 条仅换路径标签未动）+ 5 条新增 `const V = require('../lib/suite-paths.cjs').FIXTURES`。
4. **断言的等号语义一律不变**：标记形态类断言（A 类）值不变（57 / 70 / 15 / 7 / 93 / 67 / 26 / 27 / 12 / 6339 …）；内容绑定类断言（B 类）改为**合成等价字面量**（等号语义不变，只换字面量）。
5. **E/D 线（仓外仍在盘的真实档）一个字都没动**：E1–E10、D1 全部保持原仓外绝对路径；phase59/72/73/74/75 未触碰；**phase62/63 的 E5 `F:/soft/手表/Ma31(M-Rex4)Specs.xlsx` 长度 3349 断言原样保留**。
6. 本环**不写全量 L1 验收数字**（属环 3 职责）；本环只跑 10 套受影响套件 + 三道门禁，数字见 §5。

---

## §1 写集与逐文件改动清单

### 1.1 新增（9 个文件）

| # | 路径 | 字节 | 说明 |
|---|---|---|---|
| 1 | `tools/fixtures/make-synthetic-v04-qa-report.cjs` | 14304 | F1 生成器（DOCX） |
| 2 | `tools/fixtures/make-synthetic-v05-sales-diagnosis.cjs` | 16078 | F2 生成器（DOCX） |
| 3 | `tools/fixtures/make-synthetic-spirit-x3.cjs` | 15778 | F3 生成器（PPTX） |
| 4 | `tools/fixtures/make-synthetic-ckeditor-pfo-sample.cjs` | 8185 | F4 生成器（DOCX） |
| 5 | `tools/fixtures/phase57/synthetic-v04-qa-report.docx` | 2376 | F1 产物 |
| 6 | `tools/fixtures/phase57/synthetic-v05-sales-diagnosis.docx` | 1736 | F2 产物 |
| 7 | `tools/fixtures/phase64/synthetic-spirit-x3.pptx` | 3239 | F3 产物 |
| 8 | `tools/fixtures/phase67/synthetic-ckeditor-pfo-sample.docx` | 1357 | F4 产物 |
| 9 | `docs/relay/stage-2-inventory.md` | 本件 | RELAY_ARTIFACT |

**未新增任何目录外的文件**；`tools/fixtures/phase57/` `phase64/` `phase67/` 三个子目录为新建（原本不存在）。

### 1.2 改写（10 套，`git diff --numstat`）

| 套件 | 增 | 删 | 改写要点 |
|---|---|---|---|
| `tools/suites/phase57-e2e.cjs` | 8 | 8 | M1 → F1；5 条断言标签/字面量改写 |
| `tools/suites/phase58-e2e.cjs` | 2 | 2 | M1 → F1；1 条断言标签改写 |
| `tools/suites/phase60-e2e.cjs` | 10 | 10 | M1/M2 → F1/F2；7 条断言标签改写 |
| `tools/suites/phase61-e2e.cjs` | 12 | 12 | M1/M2 → F1/F2；9 条断言标签改写 |
| `tools/suites/phase62-e2e.cjs` | 6 | 6 | M1/M2 → F1/F2；3 条断言标签改写；**E5 3349 断言未动** |
| `tools/suites/phase63-e2e.cjs` | 6 | 5 | M1/M2 → F1/F2；新增 `const V`；2 条标签改写 + 1 条仅换路径 |
| `tools/suites/phase64-e2e.cjs` | 13 | 12 | M1/M3 → F1/F3；`REAL` → `FIXTURE_PPTX`；7 条断言改写（含 2 条 B 类） |
| `tools/suites/phase65-e2e.cjs` | 20 | 19 | M1/M3 → F1/F3；`REAL` → `FIXTURE_PPTX`；8 条断言改写（含 3 条 B 类） |
| `tools/suites/phase66-e2e.cjs` | 19 | 18 | M1/M3 → F1/F3；`REAL` → `FIXTURE_PPTX`；11 条断言改写（含 3 条 B 类） |
| `tools/suites/phase67-e2e.cjs` | 11 | 10 | M1/M4 → F1/F4；`REAL_V` → `FIXTURE_DOCX`；3 条断言改写（含 1 条 B 类） |
| **合计** | **107** | **106** | |

> 净增 1 行 = phase63/64/65/66/67 各新增 1 行 `const V = require('../lib/suite-paths.cjs').FIXTURES`（5 行），phase57–62 早已有该行 ⇒ 与 numstat 净差一致。

### 1.3 复用的既有件（**无需新增**）

`tools/lib/suite-paths.cjs` 已导出 `{ REPO_ROOT, USERDATA, FIXTURES, TMP }`，其中 `FIXTURES = <repo>/tools/fixtures`。本环直接复用 `FIXTURES` 常量，**未改动该文件**（保持「单一定位源」约定）。

### 1.4 禁止区（实测未触碰）

`electron/` · `src/` · `resources/` · `tools/run-gui-suites.cjs` · `tools/suites/` 以外的工具 · `AGENTS.md` / `CLAUDE.md` · `docs/relay/relay-runtime.json` · `docs/relay/*.ps1` · **任何 git 写（commit / push / tag / reset）**。

---

## §2 四个合成夹具

### 2.1 代号 ↔ 仓外真实档映射

| 代号 | 仓外真实档（**已不可复现**，零副本） | 仓内合成夹具 |
|---|---|---|
| F1 | `F:/soft/v0.4-话术质检报告-2026-07-06.docx` | `tools/fixtures/phase57/synthetic-v04-qa-report.docx` |
| F2 | `F:/soft/v0.5-小新-销售话术诊断-2026-07-06.docx` | `tools/fixtures/phase57/synthetic-v05-sales-diagnosis.docx` |
| F3 | `F:/soft/02office/.../Inside Spirit X3.pptx` | `tools/fixtures/phase64/synthetic-spirit-x3.pptx` |
| F4 | `F:/soft/01design/.../CKEditor5.PFO.Sample.Recognition_of_Achievement.docx` | `tools/fixtures/phase67/synthetic-ckeditor-pfo-sample.docx` |

> **合成 ≠ 复制**：4 份夹具均为**全新生成的合成文本**，不含任何真实客户 / 门店 / 业务资料，也不含原样例文档的原文（第三方样例文案不入仓）。文件名、生成器注释、自检三处都标明 synthetic。

### 2.2 生成器自检输出（实测）

零新增依赖（只用 node 内置 + 仓内 `node_modules/fflate`），自检按**产品同口径**重算：

```
[OK] 合成夹具 F1 生成完成：tools\fixtures\phase57\synthetic-v04-qa-report.docx
     字号标记 57 · 底纹标记 70 · 字体标记 0 · 分页 3
[OK] 合成夹具 F2 生成完成：tools\fixtures\phase57\synthetic-v05-sales-diagnosis.docx
     字号标记 15 · 底纹标记 7 · 字体标记 0 · 渲染长度 6339
[OK] 合成夹具 F3 生成完成：tools\fixtures\phase64\synthetic-spirit-x3.pptx
     层级2 67 · 居中 26 · 段落格式 93 · 显式字体 27
[OK] 合成夹具 F4 生成完成：tools\fixtures\phase67\synthetic-ckeditor-pfo-sample.docx
     单元格 16 · 垂直居中 12 · 单元格边框 0
```

每个生成器的硬校验项（任一不符 ⇒ `exit 1`，**宁可不产出，也不产出「看起来对」的夹具**）：

| 生成器 | 硬校验 |
|---|---|
| F1 | 字号标记 57（14pt / 18pt 两档）· 底纹 70（蓝/黄/红/橙四色）· 字体标记 0 · 分页 3 · 表格列宽 3×5.08cm + 2×7.62cm · **新增：`<w:color w:val="0000FF"/><w:sz w:val="20"/>` 必须存在**（见 §6-①） |
| F2 | 字号标记 15 · 底纹 7 · 字体标记 0 · 渲染长度 6339 · 列宽 4×7.62cm |
| F3 | 段落格式标记 93 · 层级2 67 · 居中 26 · 显式字体 27（全 `[字体:Segoe]`）· 主题行 `标题 Calibri / 正文 Calibri` · 占位符 标题/正文 各 1 |
| F4 | 单元格 16 · 垂直居中 12 · **无 `w:tcBorders`** · 无 `w:rFonts` · 首行 4 格 `tcW dxa=2880` · 正文含合成标题文本 |

### 2.3 探针实测（`C:/Temp/ecclaw-verify/probe/probe.mjs`，走产品 `previewDocument`）

| 夹具 | 渲染长度 | 字号标记 | 底纹 | 字体标记 | 其它实测 |
|---|---|---|---|---|---|
| F1 | **6942** | 57（14pt/18pt） | 70（蓝/黄/红/橙） | 0 | 分页 3 · 居中 1 · 单元格对齐 0 · 单元格边框 0 · 列宽 `5.08cm·5.08cm·5.08cm` + `7.62cm·7.62cm` |
| F2 | 6339 | 15 | 7 | 0 | 居中 1 · 列宽 `7.62cm×4` |
| F3 | 2505 | — | — | 27（全 `[字体:Segoe]`） | 段落格式 93 · 层级2 67 · 居中 26 · 占位符 标题/正文 · 主题 `标题 Calibri / 正文 Calibri` |
| F4 | 363 | 0 | 0 | 0 | `[单元格对齐] 垂直居中 12格` · 单元格边框 0 · 列宽 `5.08cm×4` |

F1 字符标记实测：`[蓝字]`=1 · `[红字]`=1 · `[灰字]`=1 · `[白字]`=0 · 裸 hex=0。
F1 标题行实测 = `**合成示例医疗器械专营店** [蓝字·字号18pt] [段落格式: 居中]`。
F3 矢量 4 行实测 = `合成推导第1行 → 合成结果<甲>` / `→ 合成结果乙` / `→ 合成结果丙` / `→ 合成结果丁 [段落格式: 层级2]`。

---

## §3 23 处仓外路径引用点改写表

| # | 套件 | 改写前 | 改写后 |
|---|---|---|---|
| 1 | phase57 | `F:/soft/v0.4-话术质检报告-2026-07-06.docx` | `${V}/phase57/synthetic-v04-qa-report.docx` |
| 2 | phase58 | `F:/soft/v0.4-…` | 同 #1 |
| 3 | phase60 | `F:/soft/v0.4-…` | 同 #1 |
| 4 | phase60 | `F:/soft/v0.5-小新-销售话术诊断-2026-07-06.docx` | `${V}/phase57/synthetic-v05-sales-diagnosis.docx` |
| 5 | phase61 | `F:/soft/v0.4-…` | 同 #1 |
| 6 | phase61 | `F:/soft/v0.5-…` | 同 #4 |
| 7 | phase62 | `F:/soft/v0.4-…` | 同 #1 |
| 8 | phase62 | `F:/soft/v0.5-…` | 同 #4 |
| 9 | phase63 | `F:/soft/v0.4-…` | 同 #1 |
| 10 | phase63 | `F:/soft/v0.5-…` | 同 #4 |
| 11 | phase63 | `F:/soft/v0.4-…`（v04full） | 同 #1 |
| 12 | phase64 | **常量声明** `const REAL = 'F:/soft/02office/…/Inside Spirit X3.pptx'` | `const FIXTURE_PPTX = \`${V}/phase64/synthetic-spirit-x3.pptx\`` |
| 13 | phase64 | previewFull(`REAL`) | previewFull(`FIXTURE_PPTX`) |
| 14 | phase64 | `F:/soft/v0.4-…` | 同 #1 |
| 15 | phase64 | `F:/soft/v0.4-…`（v04c） | 同 #1 |
| 16 | phase65 | **常量声明** `const REAL = 'F:/soft/02office/…/Inside Spirit X3.pptx'` | `const FIXTURE_PPTX = …` |
| 17 | phase65 | previewFull(`REAL`) | previewFull(`FIXTURE_PPTX`) |
| 18 | phase65 | `F:/soft/v0.4-…` | 同 #1 |
| 19 | phase65 | `F:/soft/v0.4-…`（v04c） | 同 #1 |
| 20 | phase66 | **常量声明** `const REAL = 'F:/soft/02office/…/Inside Spirit X3.pptx'` | `const FIXTURE_PPTX = …` |
| 21 | phase66 | previewFull(`REAL`) | previewFull(`FIXTURE_PPTX`) |
| 22 | phase66 | `F:/soft/v0.4-…` | 同 #1 |
| 23 | phase66 | `F:/soft/v0.4-…`（v04c） | 同 #1 |
| — | phase67 | **常量声明** `const REAL_V = 'F:/soft/01design/…/CKEditor5.PFO.Sample…docx'` | `const FIXTURE_DOCX = \`${V}/phase67/synthetic-ckeditor-pfo-sample.docx\`` |
| — | phase67 | previewFull(`REAL_V`) | previewFull(`FIXTURE_DOCX`) |
| — | phase67 | `F:/soft/v0.4-…` | 同 #1 |
| — | phase67 | `F:/soft/v0.4-…`（v04c） | 同 #1 |

> 上表按「每一次仓外路径被替换」逐行列出：合计 **23 处 preview 调用点 + 4 处常量声明 = 27 行改动行**，其中**仓外路径引用点 = 23 处**（phase64/65/66 各 3 个 preview 点 = 9，phase67 3 个 = 3，其余 7 套共 11 个 preview 点 ⇒ 19 处 preview 调用 + 4 处常量声明 = 23 处引用点）。

**残留检查（实测）**：`Select-String 'v0\.4-|v0\.5-|Inside Spirit X3\.pptx|CKEditor5\.PFO\.Sample' tools/suites/*.cjs` ⇒ **0 命中**。

**新增 `const V` 的套件**：phase63 / 64 / 65 / 66 / 67（phase57/58/60/61/62 早已有 `const V = require('../lib/suite-paths.cjs').FIXTURES`）。

**局部变量更名**：phase67 内 `const real` → `const fix`（`real` 一词在新语义下会误导）；phase64/65/66 内 `const real` 保留（语义为「被预览的那份 pptx」，改名会放大 diff，收益低于风险）。

---

## §4 断言绑定改写（A 类 / B 类）

**A 类** = 只断言标记形态 / 计数 / 存在性 ⇒ **值不变**，只改标签措辞（真实 → 合成）。
**B 类** = 断言绑定真实档的字面内容 ⇒ 改为**合成等价字面量**，等号语义不变。

### 4.1 逐套断言改写对照

| 套件 | 触碰断言数 | 其中 B 类 | B 类改写对照 |
|---|---|---|---|
| phase57 | 5 | 1 | `好雅乐医疗器械专营店` → `合成示例医疗器械专营店`（**真实店名未入仓**） |
| phase58 | 1 | 0 | — |
| phase60 | 7 | 0 | — |
| phase61 | 9 | 0 | — |
| phase62 | 3 | 0 | — |
| phase63 | 3（其中 1 条仅换路径、标签未动） | 0 | — |
| phase64 | 7 | 2 | `Implemented using template meta-programming techniques` → `合成示例二级子项文本`；`A object oriented, … for C++ [占位符: 正文]` → `合成示例一级正文占位符文本 [占位符: 正文]` |
| phase65 | 8 | 3 | `Inside Spirit X3Redesigning`（粘连负例） → `合成结果<甲>→ 合成结果乙`；`Inside Spirit X3` → `合成示例 Spirit 解析器`；`Redesigning Boost.Spirit for C++11 [占位符: 标题]` → `合成示例标题占位符文本 [占位符: 标题]`；4 行长段 → `合成推导第1行 → 合成结果<甲>` / `→ 合成结果乙` / `→ 合成结果丙` / `→ 合成结果丁 [段落格式: 层级2]`；剥标记去空白字面量 2 处 → `合成示例二级子项文本` / `合成推导第1行→合成结果<甲>` |
| phase66 | 11 | 3 | 同 phase65 的剥标记字面量 2 处 + `Inside Spirit X3` → `合成示例 Spirit 解析器` |
| phase67 | 3 | 1 | `Recognition of Achievement` → `合成示例成就识别文本` |
| **合计** | **57** | **10** | — |

> **计数口径**：A 类断言 47 条 + B 类 10 条 = 57 条（与 §3 的 23 处路径点、§1.2 的 numstat 互相对账）。B 类从环 1 记的 9 处扩到 10 处，是因为 phase65/66 的「剥标记」与「剥标记去空白」是**两条独立断言**，环 1 归并计为 9。

### 4.2 章节注释口径对齐（8 处）

仓外 → 仓内后，套件里的章节注释（「真实档」字样）也一并对齐，避免注释与实际绑定档不符：

| 套件 | 改前 | 改后 |
|---|---|---|
| phase57 | `1) DOCX 字符级强调（真实 Word 文档）` | `1) DOCX 字符级强调（合成 Word 文档）` |
| phase60 | `3) 真实档（只读）` | `3) 合成档（只读）` |
| phase61 | `3) 真实档（只读）` | `3) 合成档 + 在盘真实档（只读）` |
| phase62 | `3) 回归：无前缀真实档输出不变` | `3) 回归：无前缀档输出不变` |
| phase64 | `1) 真实档：层级 + 对齐标记` | `1) 合成档：层级 + 对齐标记` |
| phase65 | `1) 真实档：换行恢复` | `1) 合成档：换行恢复` |
| phase66 | `1) 真实档：显式 Segoe` | `1) 合成档：显式 Segoe` |
| phase67 | `2) 真实档：vAlign 12 格` | `2) 合成档：vAlign 12 格` |

> phase62 的注释改后**去掉了「真实」二字但保留「档」**，因为该段绑定的仍含 E 线在盘真实档（`F:/soft/Ma31(M-Rex4)规格表-中文版.xlsx`），去「真实」是为避免误导，加「合成」则是错的。

### 4.3 未改动的「真实」标签（绑定 E 线在盘真实档 ⇒ 必须保留）

| 套件 | 位置 | 绑定的仍在盘真实档 |
|---|---|---|
| phase57 | §2 颜色 + 下划线段 | E1 易网络产品升级教程.docx |
| phase58 | §2 分页第 1 条 | E2 小米电视1.教程.docx |
| phase61 | §3 末 + §4 | E1 |
| phase62 | §3 全部 | E4 Ma31 规格表-中文版.xlsx |
| phase63 | §4 | **E5 `F:/soft/手表/Ma31(M-Rex4)Specs.xlsx`（长度 3349 断言）** |

---

## §5 验证证据

### 5.1 跑批（10 套受影响套件）

命令（跑批器**无 `--help`**，传位置参数即按子串筛选；会真跑并独占跑批锁）：

```
node tools/run-gui-suites.cjs phase57 phase58 phase60 phase61 phase62 phase63 phase64 phase65 phase66 phase67
```

结果：**ALL = 216 PASS / 0 FAIL / 0 SKIP**（无套件有红）。

| 套件 | PASS | FAIL | SKIP |
|---|---|---|---|
| phase57 | 19 | 0 | 0 |
| phase58 | 19 | 0 | 0 |
| phase60 | 24 | 0 | 0 |
| phase61 | 27 | 0 | 0 |
| phase62 | 16 | 0 | 0 |
| phase63 | 15 | 0 | 0 |
| phase64 | 28 | 0 | 0 |
| phase65 | 22 | 0 | 0 |
| phase66 | 25 | 0 | 0 |
| phase67 | 21 | 0 | 0 |
| **合计** | **216** | **0** | **0** |

> **ENV_MISS 语义变更的实证**：改仓内路径后，缺档从「豁免空跑」变成「真红」——这正是把 4 个引用点改成仓内路径的风险闸门。首轮跑批中 phase64 曾真红 1 条（见 §6-②），证明该闸门**真的生效**，不是空跑假绿。

### 5.2 门禁

| 门禁 | 命令 | 结果 |
|---|---|---|
| 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | **通过**（T16/T17 等用例全 PASS，无 FAIL） |
| 夹具守卫自测 | `node tools/fixture-guard.cjs --selftest` | **通过** |
| 类型检查 | `pnpm typecheck` | **exit 0** |

### 5.3 编码 / 行尾

10 个改写套件全部 `CR=0`（纯 LF 行尾）· `BOM=False` ⇒ 未破坏仓内既有编码约定。

---

## §6 推导 vs 实测差异登记

**① F1 需要一个「独立的 `[蓝字]` 标记」——环 1 推导未覆盖，实测补上**

环 1 推导 phase57 的 `[蓝字]` 断言属于 A 类（值不变）。实测发现：F1 唯一的蓝色 run 是 18pt 标题，它会被产品叠成 `[蓝字·字号18pt]`，而 phase57 的断言是 `v04.includes('[蓝字]')`（**精确字面量**，`[蓝字·字号18pt]` 不含闭括号形态的 `[蓝字]`）⇒ 断言会假红。

处置：F1 新增一个 10pt 蓝色正文段（`<w:color w:val="0000FF"/><w:sz w:val="20"/>`，文本「合成蓝字示例…」）。因 10pt 是正文基准字号 ⇒ **不叠字号标记**，产品输出为干净的 `[蓝字]`。生成器自检随之新增一条硬校验（该 XML 片段必须存在），确保该属性不会在后续修改中被误删。

**② phase64 首轮跑批真红 1 条 —— 规则覆盖不全，已补齐**

首轮跑批：phase64 `合成档 · 剥标记后仍是完整正文（不丢字）` FAIL。原因：该断言含**两个**字面量，其中带空格的 `Implemented using template meta-programming techniques` 已在首轮规则中替换，但**无空格**的 `Implementedusingtemplatemeta-programmingtechniques` 漏掉。补规则后复跑全绿（§5.1 的 216/0/0 即复跑结果）。

**③ 探针实测 vs 生成器自检的口径差异（登记，不是缺陷）**

- 生成器自检在**生成侧**按 XML 结构重算（不经过产品渲染）；探针在**消费侧**按产品 `previewDocument` 渲染后统计。两者数字一致（F1 字号 57 / 底纹 70 等）⇒ 交叉验证成立。
- F1 渲染长度 **6942** ≠ F2 的 **6339**：F1 因新增蓝字段比环 1 推导时（6903）多 39 字符。F2 的 6339 是 phase63 断言硬绑定的值，**未受影响**。

**④ F4 渲染长度 363 < 1000 —— phase67 断言用 `||` 兜底**

phase67 原断言为 `t.includes('Recognition of Achievement') || t.length > 1000`（真实档很长 ⇒ 走长度兜底）。合成档只有 363 字符 ⇒ 长度兜底失效，改写后为 `t.includes('合成示例成就识别文本') || t.length > 1000`，**第一项成立** ⇒ 断言靠合成等价字面量成立。语义等价（都是「正文没丢字」的或断言）。

---

## §7 E/D 线未动证明

| 证明项 | 手段 | 结果 |
|---|---|---|
| 仓外在盘真实档未被复制入仓 | `git status --porcelain` 新增项逐个核对（新增仅 4 个生成器 + 3 个合成夹具目录 + 本件 + 4 个历史遗留未跟踪文件） | **未出现任何 E/D 线真实文档** |
| E1–E10 / D1 引用点未被改写 | `git diff` 全量审阅（462 行 diff，逐行核对） | **仓外在盘档路径全部原样保留** |
| phase59 / 72 / 73 / 74 / 75 未被触碰 | `git status --porcelain` | 这 5 套**不在改动列表**中 |
| **E5 长度 3349 断言未动** | `git diff tools/suites/phase62-e2e.cjs` / `phase63-e2e.cjs` | 该行**未出现在 diff 中**（phase62 `:142` / phase63 `:118` 原样） |
| phase64/65/66 的 E6（红绿灯报表.xlsx）未动 | diff 核对 | 3 套的 `honglv.xlsx` 引用**原样保留** |
| phase67 的 E7（memboard.docx，`REAL_NIL`）未动 | diff 核对 | `const REAL_NIL = 'F:/soft/…/memboard.docx'` **原样保留** |

---

## §8 诚实声明

1. **合成夹具不是真实档的复制品**，也不含原真实档的原文。4 个真实档经全盘深度 3 搜索**零副本**、已不可复现 ⇒ 断言中的「真实档内容语义」**无法保留**，只保留「等号语义」与「标记形态语义」。这是本环的能力上限，不是取舍。
2. **B 类断言的字面量已被替换**：任何依赖「真实档具体文案」的断言，现在断言的是**合成等价文案**。断言的**判别力保持**（同样的字面量出现/不出现仍能区分产品行为），但**不再验证真实文档**。
3. **真实店名未入仓**：`好雅乐医疗器械专营店` 已替换为 `合成示例医疗器械专营店`；第三方样例原文（`Inside Spirit X3` / `Redesigning Boost.Spirit for C++11` / `Recognition of Achievement`）同样未入仓。
4. **合成夹具的数值（57 / 70 / 15 / 7 / 93 / 67 / 26 / 27 / 12 / 6339）是按断言反向设计的**，不是对真实档的统计。生成器自检把它们钉死，任何后续改动导致漂移都会 `exit 1` ⇒ 不会「悄悄跑绿但语义已偏」。
5. **本环未做全量 L1 复跑**，未产出全库验收数字（属环 3 职责）。§5.1 的 216/0/0 **仅覆盖 10 套受影响套件**，不可当作全库基线。
6. **零 git 写**：本环未 commit / push / tag；`git status` 中的改动全部处于**未提交**状态，等人工检查点处理。
7. 环 1 登记的未结项 **R-01（fail-closed 未验证）** 与 **AGENTS.md:63 四表口径** 属**本链写集外**，交人工，本环未触碰。
8. 本环启动时未遇到 quota-guard 拦截；若后续环节出现额度提醒，按计划文 §3 裁决处理（提醒不是 API 错误，不构成停链条件）。

---

## §9 交下一环（stage 3）必读

- **stage 3 职责**：全量 L1 复跑 + 新基线落盘 `docs/relay/l1-baseline-c43.md`（取代 C42 的 `docs/relay/l1-baseline-2026-12-08.md` 口径），并产出 `docs/relay/stage-3-inventory.md`。
- **stage 3 必须核对**：全库 FAIL=0 且 **ENV_MISS=0**（本环把 10 套从「豁免空跑」拉回「真跑」，这是本次变更的核心验收口径）。
- **stage 3 禁改**：4 个生成器、4 个夹具、10 个已改套件（除非发现真红）；`electron/` `src/` `resources/`。
- **跑批命令（全量）**：`node tools/run-gui-suites.cjs`（不带参数 = 全量）。
- **stage 4**：门禁全绿 + 收尾交接 + **台账归档 move**（活台账 `docs/relay.json` 存在会挡住下一条链，见 `feedback_relay_ledger_archive_trap`）。

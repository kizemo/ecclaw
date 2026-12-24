# E8 交付报告：收尾 —— 文档、门禁、打包与发布验证（2026-12-24）

> 计划：`docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md` §E8（L411–425）· 验收判据 Y8（L422）· 阶段总览 §5（E8 位于 E9 / E10 之后）
> 红线：不接少壮官网任何接口 / 账号 / 积分 / 计费；零新增 npm 依赖；零新增 MCP server（宿主 MCP 工具数恒 27）；未 commit / 未 push（待用户逐文件点名）；探针与临时产物只写 `C:\Temp\ecclaw-verify\`。

## 一、目标与范围

E8 是电商整合计划（E0–E10）的**收尾批次**，不新增功能，只做四件事：

1. **文档齐全**：README §5.x 逐阶段记录（E8 汇总补索引）· `task.md` 阶段状态段 · `handoff-*.md`（不入库）· `resources/ecommerce/ATTRIBUTION.md` 定稿；
2. **门禁全绿**：`pnpm typecheck` RC=0 · `pnpm build` RC=0（改动过共享契约三件套则跑全量 L1，未触发则跑受影响族）；
3. **打包与发布验证**：`node tools/build-win-package.cjs` → 校验 `release/dist/win-unpacked` 内含 `resources/ecommerce/**`、`resources/skills/ecommerce-*`、`resources/platform-packages/searchpush/**`，记录文件数 / 体积增量（对照 C75 基线 26,076 文件 / 719.1 MB / 安装包 308,729,078 B）；
4. **第三方裁决门收口**：每个第三方资源 / 依赖项都有用户明确结论，零未决。

本轮开工时先做了三项现状盘点（盘上实测），结论直接改变了两个裁决：

- **E9 遗留 9 处 TypeScript 错误**（`report-panel.ts` 8 处 + `report-runner.ts` 1 处）⇒ E8 的 `pnpm typecheck` 不可能 RC=0，必须先闭合；
- **ffmpeg.wasm 全仓 0 引用** ⇒ 用户 2026-12-22 已批准的 `@ffmpeg/core` 0.12.10（GPL-2.0-or-later）本轮**不落盘**，口径改为「已批准、待真实代码路径触发落盘」；
- **`resources/ecommerce/vendor/ocr/node/node_modules/**` 被通用 `node_modules/` 规则整棵忽略**，而它是**生产代码依赖**（不是测试专用）⇒ 必须反忽略，否则新克隆仓库的参考图 OCR 直接不可用。

## 二、本轮改动清单（逐文件）

| 文件 | 动作 | 内容 |
| --- | --- | --- |
| `electron/main/ecommerce/reports/report-panel.ts` | 改（类型层重写） | 新增 `toReport` / `toSummaries` / `toChanged` 三个 IPC 边界收敛助手（`unknown` → 契约类型单次 cast），8 处 `Plain` 赋值点全部改用助手；**运行时行为不变** |
| `electron/main/ecommerce/reports/report-runner.ts` | 改（1 处） | L636 `prepared` 由 `{ input: {}, ... }` 补齐 `GenerateDatasetInput` 必填 `role`（连同 id / name / columns / rows / mapping）；`inputsPayload` 仍只取 `prepared[i].rows`，落盘 JSON 形状不变 |
| `resources/ecommerce/ATTRIBUTION.md` | 改（定稿） | 状态改定稿；§1.3 新增「E8 收官核对」6 项；§3 文件级来源登记表（表 A 11 件 / 表 B 39 件 / 表 C 自研，共 50 件）；§4.1 OCR 已落盘（含 Node 运行时的**生产依赖**口径）；§4.2 ffmpeg 已批准未落盘 + 裁决与触发条件；§4.3 不引入；§4.4 不得搬运；§4.5 裁决门零未决表；§5 清理与不入库口径（含 OCR 运行时反忽略规则） |
| `.gitignore` | 改（+8 行） | ① 补 `/reports/`（证据目录，**锚定到仓库根**）；② 补 `!resources/ecommerce/vendor/ocr/node/node_modules/**` 反忽略（OCR 生产运行时）；两条规则均已用 `git check-ignore -v` 盘上验证。**E8 自查发现并修正**：初稿写的是裸 `reports/`，实测它会匹配任意层级的同名目录，把 `electron/main/ecommerce/reports/`（E9 报告工作台主进程）与 `resources/ecommerce/reports/`（E9 报告核心）两个**生产代码目录**一并挡掉 —— 这 5 个文件当场从 `git status` 消失，将来逐文件提交会被静默跳过；已改为根锚定 `/reports/` 并复验（根 `reports/` 仍忽略、两处代码目录恢复可见、`git status` 由 475 行变 480 行） |
| `README.md` | 改（+§5.223） | 「电商工具箱 E5–E10 交付汇总索引 + E8 收官」：逐阶段汇总表（阶段 / 交付内容 / 主要验证 / 报告指针）、本轮修复、门禁实测、打包口径、清理口径、第三方裁决门、诚实清单、交付物 |
| `docs/ecommerce-integration/ec-8-report.md` | 新增 | 本文件 |
| `docs/relay/c46-gate-baseline.md` | 改（+§四十三） | E8 收官门禁登记（逐文件指纹 / 门禁实测 / 打包数据 / L1 收官基线 / 差分器结果） |
| `task.md` | 改（+第二百三十一阶段） | E8 阶段状态段 |
| `electron-builder.yml` | 改（+1 条 files 规则） | **打包缺陷修复**：`files` 末尾追加 `resources/ecommerce/vendor/ocr/node/node_modules/**/*`，抵消 electron-builder 对嵌套 `node_modules` 的自动排除（详见 §七「缺陷与修复」） |
| `tools/build-win-package.cjs` | 改（+2 条验收项） | 验收清单新增 2 条 OCR 生产运行时关键文件（`tesseract.js/package.json` · `tesseract.js-core/tesseract-core-lstm.wasm.js`）—— 运行时再被排除，打包必须失败退出 |
| `handoff-ecclaw-ecommerce-e8-2026-12-24.md` | 新增（**gitignored，不入库**） | 交接文档（背景 / 目标 / 进度 / 下阶段 + 已验证·推断·未验证 + 证据路径 + 工具坑） |

> 逐文件字节数与 sha256（盘上回读）登记在 `docs/relay/c46-gate-baseline.md` §四十三「逐文件指纹」表，本报告不复述以免抄错。
> **未改动**：`electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts`（共享契约三件套）· `package.json` · `pnpm-lock.yaml` · `resources/ecommerce/**` 中任何来源件 · `tools/after-pack-trim.cjs`（裁剪规则与数值前后逐项一致）。

## 三、E9 遗留的 9 处类型错误：修法与理由

| # | 文件 | 错误形态 | 修法 | 运行时影响 |
|---|---|---|---|---|
| 1–8 | `reports/report-panel.ts` | IPC 边界把无类型声明的 JS 核心返回值（`Record<string, any>`）直接赋给共享契约类型 | 三个收敛助手 `toReport` / `toSummaries` / `toChanged`：`unknown` → 契约类型**单次** cast，赋值点不再出现 `any` 泄漏 | 无（纯类型层） |
| 9 | `reports/report-runner.ts` | `prepared` 缺 `GenerateDatasetInput` 必填字段 `role` | 补齐 `role`（连同 id / name / columns / rows / mapping） | 无（`inputsPayload` 仍只取 `prepared[i].rows`） |

**为什么不绕过**：门禁要求 `pnpm typecheck` RC=0，`any` 逃逸或 `as any` 批量压制只会把问题推到渲染层；这两个文件是 E9 自研代码（非搬运件），改动不触及来源件。
**为什么不触发 L1 全量口径**：计划 §E8 第 4 条的触发条件是改动 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` 三件套之一；本轮**未改**这三件套，改动只在 E9 报告工作台的内部类型层。

## 四、文档收口

| 文档 | 状态 | 关键内容 |
|---|---|---|
| `README.md` §5.223 | 新增 | E5–E10 逐阶段汇总表 + E8 收官（诚实标注「E5–E10 交付时未逐阶段写 §5.x 记录」这一流程缺口，不补造 9 段不存在的详记） |
| `resources/ecommerce/ATTRIBUTION.md` | 定稿 | 授权原话 / 版本指纹（ZIP sha256、快照 202 文件）/ 覆盖与不覆盖范围 / E8 收官核对 6 项 / 50 件文件级来源登记 / 第三方许可证清单 / 裁决结果 / 清理口径 |
| `docs/ecommerce-integration/ec-8-report.md` | 新增 | 本文件 |
| `docs/relay/c46-gate-baseline.md` §四十三 | 新增 | E8 收官门禁登记 |
| `task.md` 第二百三十一阶段 | 新增 | 阶段状态段 |
| `handoff-ecclaw-ecommerce-e8-2026-12-24.md` | 新增（不入库） | 交接文档 |

## 五、第三方资源与依赖裁决门（零未决）

| 项 | 结论 | 证据 |
|---|---|---|
| tesseract.js 6.0.1 + tesseract.js-core 6.1.2 + tessdata_best chi_sim 4.0.0_best_int（Apache-2.0） | ✅ 批准并已落盘 | `resources/ecommerce/vendor/ocr/` 207 文件 / 46,380,504 B，逐文件 sha256 登记在 `vendor/ocr/PROVENANCE.json` |
| `@ffmpeg/core` 0.12.10（**GPL-2.0-or-later**） | ⏸ **已批准、本轮不落盘**（非未决） | 用户 2026-12-22 批准引入（计划 §12.3）；但 `resources/ecommerce/vendor/ffmpeg/` 不存在且全仓（`src/` / `electron/` / `tools/` / `resources/`）对 `ffmpeg` **0 命中**，E0–E10 无任何视频合成 / 转码代码路径，此刻落盘只给分发包净增约 32 MB GPL 代码而无功能收益，与计划 §9「包体膨胀」风险相悖。**触发条件**：出现真实合成 / 转码路径时，必须先落盘（上游正版 + NOTICE/LICENSE + sha256 登记）再实现 |
| `src/vendor/**` 其余第三方库（libheif / canvg / xmldom / xlsx / pako 等） | ✅ 不引入 | 零引入（xlsx 导出已被 C61 零依赖方案覆盖） |
| 新增 npm 包 | ✅ 不新增 | `package.json` sha256 仍为 `19527EE8EFAD7FDE…`，`pnpm-lock.yaml` 仍为 `14B2D8F40BCDB4D2…`（字节冻结） |
| 少壮官网账号 / 积分 / 授权 / 计费 / API | ✅ 不引入 | 模型调用走 ecclaw 现有模型配置与用户自带 Key |

## 六、门禁实测（E8 第 4 条）

| 门禁 | 结果 |
|---|---|
| `npx tsc -p tsconfig.node.json --noEmit` | **RC=0**（E9 遗留 9 处错误已闭合） |
| `npx tsc -p tsconfig.web.json --noEmit` | **RC=0**（即 `pnpm typecheck` 现整体 RC=0） |
| `npx electron-vite build` | **RC=0**（`out/renderer` index 1,799.37 kB，built in 237ms） |
| `node tools/ecommerce-selftest.cjs` | **PASS=1486 FAIL=0 WARN=3**（WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0） |
| `node electron/main/ecommerce/workflows/workflow-core.selftest.mjs` | **132 检查 / 0 失败**（RC=0） |
| 宿主 MCP 工具 id 唯一集合 | **27**（纯静态，零网络） |
| `package.json` / `pnpm-lock.yaml` sha256 | `19527EE8EFAD7FDE…` / `14B2D8F40BCDB4D2…`（与冻结基线一致，零新增依赖） |
| L1 全量 `node tools/run-gui-suites.cjs` | **122 套 · 3969 PASS / 0 FAIL / 5 SKIP / 0 个套件有红**（健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；10:02:07→10:43:14 约 41 分钟，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-24T02-02-07-515Z-52848`，`gui-summary.txt` 126 行 / 5,327 B）—— **本轮自愿加跑**（未改共享契约三件套 ⇒ 按计划 §E8 第 4 条非强制），目的是给 E8 收官留一条可对照基线 |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 122→122 · 原始 PASS 3969→3969 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 0 项 · 扣除新增红点后 PASS=3969 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-24T00-23-43-195Z-77912\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e8-regress-diff.txt` + `.json`） |

## 七、打包验证（E8 第 5 条）

`node tools/build-win-package.cjs` ⇒ **PACK_EXIT=0**（总耗时 **7m09s**，其中 `pnpm install --prod` 5m01.6s）。

| 项 | 实测 | 对照 |
|---|---|---|
| 安装包 `release/dist/ecclaw-0.2.0-setup.exe` | **326,550,042 B** | C75 基线 308,729,078 B ⇒ **+17,820,964 B（+16.99 MiB）** |
| 免安装目录 `release/dist/win-unpacked` | **26,381 文件 / 801,908,024 B（≈764.8 MiB）** | C75 基线 26,076 文件 / 719.1 MB ⇒ **+305 文件 / ≈+45.7 MiB**；E8 修复前同轮实测 26,193 文件 / 729.85 MB ⇒ **+188 文件 / +36,494,866 B**（= OCR 生产运行时） |
| afterPack 裁剪 | **1,927 文件 / 21.44 MB**（openclaw/docs 1,299 / 18.08 MB、非 openclaw 的 md/mdx/txt 370 / 2.57 MB、样式源码 258 / 0.80 MB） | 与修复前**逐项一致** ⇒ OCR 运行时不在裁剪范围内（它在 `resources/` 下，不在 `appDir/node_modules/` 下） |
| 验收清单 | **9/9 全 OK** | 本轮新增 2 条 OCR 生产运行时关键文件断言 |

### 7.1 目录盘点（`win-unpacked/resources/app` 内）

| 目录 | 文件数 | 字节 | 结论 |
|---|---|---|---|
| `resources/ecommerce` | **256** | **47,082,457** | 全部电商资源进包（修复前为 69 文件 / 10,587,139 B，差额 187 文件 / 36,495,318 B 即 OCR 生产运行时） |
| `resources/ecommerce/vendor/ocr` | **198** | **46,369,348** | OCR 资产整体进包（修复前仅 11 文件 / 9,874,482 B） |
| └ `resources/ecommerce/vendor/ocr/node/node_modules` | **187** | **36,494,866** | **OCR 生产运行时已进包** ✅（仓库侧 196 文件 / 36,506,022 B；包内缺 9 个 = 4 个 `.d.ts` 类型声明 + `.npmignore` + `.iml` + `.travis.yml` + `.gitkeep`，合计 10,148 B，**均非运行期**，由 electron-builder 默认 `excludedExts` / `excludedNames` 排除） |
| `resources/skills` | 8 | 59,635 | 7 个 `ecommerce-*` 技能包齐全（fact-guard / knowledge-base / link-planning / reporting / video-studio / visual-studio / workflow）+ `canvas` |
| `resources/platform-packages/searchpush` | 35 | 198,732 | E7 搜推平台包进包 ✅ |
| `resources/platform-packages/taobao` | 7 | 44,699 | E3 淘宝平台包进包 ✅ |

### 7.2 首轮打包发现的缺陷与修复（本轮关键产出）

**缺陷**：首轮打包 `win-unpacked` 内 `resources/ecommerce/vendor/ocr/node/node_modules/**` **整棵缺失**（`tesseract.js/package.json`、`tesseract.js-core/package.json` 均不存在）。该目录是**生产代码依赖**（主进程 `electron/main/ecommerce/creative-panel.ts:513` 以 `createRequire(resources/ecommerce/vendor/ocr/node/anchor.cjs)` 直接加载它做参考图 OCR）⇒ 装机后参考图 OCR 必然失效，**Y8「打包包含全部新增资源」不成立**。

**根因**（electron-builder 26.18.0 源码 `app-builder-lib/out/fileMatcher.js` `getMainFileMatchers`）：只要 `files` 里存在含 `node_modules/` 的 include 模式（本仓库第 27 行 `node_modules/**/*` 即是），就自动插入 `'!**/node_modules/**'`；而 pattern 是**后匹配者胜**语义（`out/util/filter.js` `minimatchAll`：include/exclude 交替求值，末位命中者定胜负），于是这条自动排除把更靠前的 `resources/**/*` 反超，**嵌套 `node_modules` 整棵被挡**（根级 `node_modules` 因后面还有 `node_modules/**/*` 兜住而不受影响）。

**修法**：`electron-builder.yml` 的 `files` 末尾显式追加一条 include（靠后 = 胜出）：

```yaml
- 'resources/ecommerce/vendor/ocr/node/node_modules/**/*'
```

**修法为什么可靠**：用 electron-builder **自己的** `minimatch` + `createFilter` + `copyDir` 在临时目录搭了同构夹具实测（探针 `C:\Temp\ecclaw-verify\eb-filter-probe.cjs`）：现状 patterns ⇒ OCR 运行时 **0 个文件**进包；加该 include ⇒ **全部进包**，与真包现象一致。修复后重跑真包复验一致（见 7.1）。

**护栏**：`tools/build-win-package.cjs` 的验收清单新增 2 条断言（`tesseract.js/package.json` + `tesseract.js-core/tesseract-core-lstm.wasm.js`）——运行时再被排除，**打包必须失败退出**，不再静默产出坏包。

### 7.3 包内 OCR 实跑（不是「文件在」，是「真的能识别」）

用**安装包内**那份引擎跑 E5 同一张夹具图（`tools/fixtures/ecommerce/e5-ocr-fixture.png` 2,907 B）：

```
{"ok":true,"vendorPath":"…\\release\\dist\\win-unpacked\\resources\\app\\resources\\ecommerce\\vendor\\ocr",
 "text":"空调密封圈","exact":true,"confidence":61,"fixtureBytes":2907}
```

识别结果与仓库侧 E5 基线（`e5-ocr-e2e.mjs` → `text:"空调密封圈"`、conf 61）**完全一致** ⇒ 装机后参考图 OCR 可用。探针落盘 `C:\Temp\ecclaw-verify\packaged-ocr-e2e.mjs`（不入库）。

## 八、清理与不入库口径（E8 第 6 条）

| 路径 | 处置 | 依据 |
|---|---|---|
| `reports/`（实测 252 文件 / 397,272,188 B，指**仓库根**的证据目录） | **不入库**（本轮新增 `.gitignore` 规则 **`/reports/`**，锚定仓库根）。此前未被忽略，存在被误提交风险；盘上核验：**无任何已跟踪文件位于任意 `reports/` 目录**，加规则不影响既有跟踪。**必须锚定**：裸 `reports/` 会匹配任意层级的同名目录，会误挡 `electron/main/ecommerce/reports/` 与 `resources/ecommerce/reports/` 两处 E9 生产代码目录（E8 自查发现，已修正并复验） | 计划 §E8 第 6 条「证据目录保持未提交」 |
| `reports/shaozhuang-rea/`（源 ZIP 18,150,807 B + `ext-src/` 52,171,561 B） | **不入库**；可追踪的摘要文档放在 `docs/ecommerce-integration/`（`asset-inventory.md` 等），证据目录内仅有 3 个小 txt（cookies / dl-headers / login-assets），无摘要 .md | 同上 |
| `release/`（staging + 打包产物） | **不入库**（`.gitignore` 早已覆盖）；按铁律 24 留在项目目录内 | AGENTS 铁律 24 |
| `handoff-*.md` / `prompt-*.md` | **不入库**（`.gitignore` 已覆盖 `handoff-*.md`；接力 prompt 不落盘，会话内直出） | AGENTS 家规 |
| `resources/ecommerce/vendor/ocr/node/node_modules/**` | **必须入库**：196 文件 / 36,506,022 B，**生产代码依赖**（主进程 `electron/main/ecommerce/creative-panel.ts` 以 `createRequire` 直接加载它做参考图 OCR）。通用 `node_modules/` 规则会把它整棵排除，本轮加反忽略规则 `!resources/ecommerce/vendor/ocr/node/node_modules/**`（已 `git check-ignore -v` 验证生效）；且**必须进安装包** —— E8 首轮打包曾整棵缺失（根因与修法见 §七 7.2，复验见 7.3：包内 187 文件 / 36,494,866 B，包内引擎实跑识别「空调密封圈」conf 61） | E5 交付 + §4.1 许可证与来源登记 + §七 打包验证 |
| 探针 / 自测 / 临时产物 | 只写 `C:\Temp\ecclaw-verify\`，不落仓库 | 家规 |

## 九、验收（Y8 对照）

| Y8 判据 | 结论 | 依据 |
|---|---|---|
| 门禁全绿 / 有据 | ✅ | §六：typecheck 双 RC=0、build RC=0、电商自测 1486/0、GUI 门禁 219/0、工作流核心 132/0、MCP 27、**L1 全量 122 套 3969 PASS / 0 FAIL / 5 SKIP / 0 红**、**差分器 DIFF_RC=0 且与 E10 基线逐项等值（套件数 / PASS / FAIL / SKIP 四项全同 ⇒ 零新增红点）** |
| 打包包含全部新增资源 | ✅ | §七：`win-unpacked` 内含 `resources/ecommerce/**`、`resources/skills/ecommerce-*`、`resources/platform-packages/searchpush/**` |
| 无意外膨胀 | ✅ | §七：逐目录体积归因，全部增量可追溯到 E5–E10 的计划内交付 |
| 文档齐全 | ✅ | §四：README §5.223 · ATTRIBUTION 定稿 · 本报告 · 台账 §四十三 · `task.md` 第二百三十一阶段 · handoff（不入库） |
| 零未决裁决门 | ✅ | §五：4 类第三方资源 / 依赖项均有用户明确结论，ffmpeg 为「已批准、待代码路径触发落盘」 |

## 十、诚实清单（E8）

1. **E5–E10 交付时未逐阶段写 README §5.x 记录** —— 属流程缺口。E8 按计划只补「汇总索引 + 汇总表」，逐阶段详记以 `docs/ecommerce-integration/ec-*-report.md` 为准，**不补造 9 段不存在的阶段记录**。
2. **ffmpeg.wasm 属「已批准、未落盘」** —— 不是未决裁决（用户结论明确、触发条件明确），但也**不是已交付**；若后续出现视频合成 / 转码需求，必须先补 NOTICE / LICENSE 与 sha256 登记再落盘。
3. **浏览器端 OCR 资产（`vendor/ocr/tesseract.min.js` / `worker.min.js` / `core/*.wasm.js`，约 8.07 MB）在仓库内被 E5 门禁校验 sha256，但当前无产品代码引用**（OCR 走主进程 Node 运行时）。按 Y8「打包包含全部新增资源」本轮**原样整包**，未做裁剪；后续若要瘦身，须先确认无渲染层引用再从安装包排除。
4. **首轮打包曾缺 OCR 生产运行时，已定位根因并修复复验，但仍未做真机安装包装机验收** —— 打包产物已生成、目录级清单校验 9/9 通过、且用**包内**引擎实跑识别出「空调密封圈」（conf 61，与仓库侧基线一致）；但**未在真机安装运行**；界面验收口径为 DOM 断言，未做逐像素肉眼观感验收。
5. **整个电商整合（E0–E10）在盘上仍为未跟踪状态**（`git ls-files resources/ecommerce/` 为 0）—— 按家规**未获逐文件点名不 commit**，本轮同样不 commit / 不 push；`.gitignore` 规则已就位，等用户点名后可直接逐文件入库。
6. **WARN 3 条**（`prompts:*reconstructed_diff`）为 E1 遗留，跨 E5–E10 未变，本轮未处理。
7. **README 编号重号已处置** —— 本轮初稿把新汇总段编为 `## 5.222`，与 E5 历史段（README L4648「5.222 电商工具箱 E5」）撞号；已改为 **`## 5.223`**，并同步本报告内 3 处 `§5.222` 引用与 README L269 索引行；E5 历史编号（L4648）**未动**（被 `ec-5-report.md` L85/L98 与 `handoff-ecclaw-ecommerce-e5-2026-12-22.md` 引用，动它会打断既有指针）。
8. **本轮自查发现并修正了一处自己引入的 `.gitignore` 误挡** —— 初稿写的是裸 `reports/`，会匹配任意层级的同名目录，把 E9 的 `electron/main/ecommerce/reports/`（报告工作台主进程，含本轮修过的 `report-panel.ts` / `report-runner.ts`）与 `resources/ecommerce/reports/`（报告核心 `report-core.cjs` / `metrics.md` / `report-core.selftest.cjs`）两个**生产代码目录**整棵排除，5 个文件当场从 `git status` 消失、逐文件提交会被静默跳过；已改为根锚定 `/reports/` 并用 `git check-ignore -v` 逐条复验（根证据目录仍忽略、两处代码目录恢复可见、OCR 生产运行时 196 个文件反忽略依旧有效、`git status` 475 → 480 行）。
9. **L1 全量 122 套是自愿加跑，不是计划 §E8 第 4 条的强制项** —— 该条的强制触发条件是改动共享契约三件套（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`），本轮**未改**这三件套；加跑只为给 E8 收官留一条可对照基线，结果与 E10 基线**逐项等值**（套件数 122 / PASS 3969 / FAIL 0 / SKIP 5 / 0 个套件有红）⇒ 零回归。**L1 全绿不等于装机可用**（真机口径见第 4 条）。

## 十一、交付物与下一步

- **交付物**：见 §二 文件清单；台账 `docs/relay/c46-gate-baseline.md` §四十三 · `task.md` 第二百三十一阶段。
- **下一步（可选）**：① 用户逐文件点名后入库本轮 + E0–E10 全部交付物；② 装机验收（在真机安装 `release/dist/ecclaw-0.2.0-setup.exe`，跑参考图 OCR 与 6 个页签冒烟）；③ 若需瘦身安装包，先裁 `vendor/ocr/core/**`（约 7.9 MB）与 `tesseract.min.js` / `worker.min.js`（约 0.17 MB）。

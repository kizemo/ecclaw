# EC-22 · 安装包 ↔ 清单一致性核对（出包后逐文件比对 + pnpm dist 端到端实跑）

> 批次：**E22（顺延批次）** · 日期：**2026-12-24** · 性质：纯机器闸门，**零产品功能新增**
> 承接：E21 交接卡 `handoff-ecclaw-ecommerce-e21-2026-12-24.md` §七 第 1 条「**出包链加「安装包 ↔ 清单」比对**」（E20 §七 第 2 条 + E21 §九 第 1 条两棒同指），同时完成 §七 第 2 条「`pnpm dist` 端到端实跑」。
> 本轮状态：**实现完成 + 真实出包实测通过 + 已入库（3 个 commit：`0d6118a` + `36290d8` + 回执，见 §七）；未 push**（push 需另行授权）。

---

## §一 本轮目标与选题

E20 立了 `out/` 构建指纹清单（`.ecclaw-fingerprint/{main,preload,renderer}.json`），E21 立了独立资源清单 `.ecclaw-fingerprint/resources.json`。两者在**出包前**证明「出包输入与工作树/构建时刻一致」，但都**没有**证明「装出来的包（`release/dist/win-unpacked/resources/app`）里就是这份 `out/` 与 `resources/`」——`electron-builder` 拷贝时还有它自己的一套裁剪与改写。

**选题一句话**：出包完成后，对刚产出的 `win-unpacked/resources/app` 逐文件核对 `out/` 与 `resources/` 是否就是构建指纹清单登记的那份，不一致就 fail-closed（exit 1）。

本轮同时补做了上一棒欠着的 `pnpm dist` 端到端实跑（E21 §五.2 推断坐实）。

---

## §二 口径设计（关键取舍）

1. **独立入口 `runPackConsistencyCheck({ root, appDir, quiet })`**（`tools/out-consistency-check.cjs`，不退出进程）：
   - `appDir` = `<packRoot>/dist/win-unpacked/resources/app`；
   - `out/`：期望 = main / preload / renderer 三份清单的 `artifact.files` 并集（14 个文件），与 `appDir/out` 逐文件比对（path / bytes / sha256）；
   - `resources/`：期望 = 资源清单文件集 **− E11 瘦身排除 − electron-builder 对 `node_modules` 的确定性裁剪**，与 `appDir/resources` 逐文件比对；
   - 问题类型：`pack-app-dir-missing` · `pack-manifest-missing`（缺任一清单）· `pack-out-drift` · `pack-resources-drift`（点名 changed / added / removed）· `pack-repo-drift`（仓库文件与清单不符、无法推算包内期望）。
2. **E11 瘦身排除表显式建模**（进包目录里若出现被排除资源，按「清单外新增文件」违规）：
   - `PACK_EXCLUDED_RESOURCE_PREFIXES = ['resources/ecommerce/vendor/ocr/core/']`（2 个 wasm.js）
   - `PACK_EXCLUDED_RESOURCE_FILES = ['resources/ecommerce/vendor/ocr/tesseract.min.js', 'resources/ecommerce/vendor/ocr/worker.min.js']`
   - 与 `electron-builder.yml` 末尾三条 `!` 排除一一对应（电商族门禁 `e22.ylm_excludes_*` 三条断言看守，防单边漂移）。
3. **electron-builder 对嵌套 vendored `node_modules` 的确定性裁剪显式建模**（真实出包坐实，勿当噪声放过）：
   - 首轮实跑（`e22-dist.out`）新闸门就真拦下了——包内 resources 329 个文件 vs 期望 338，**9 个文件被裁、6 个 package.json 被重写**：
     - 裁掉（9）：`bmp-js/.npmignore` · `bmp-js/bmp-js.iml` · `idb-keyval/dist/{compat,index,umd}.d.ts` · `is-url/.travis.yml` · `tesseract.js/src/index.d.ts` · `wasm-feature-detect/dist/index.d.ts` · `zlibjs/bin/.gitkeep`；
     - 重写（6，去掉 `keywords` / `bugs` / `contributors` 等字段）：`bmp-js` · `idb-keyval` · `regenerator-runtime` · `tesseract.js-core` · `tesseract.js` · `wasm-feature-detect` 的 `package.json`。
   - 源码出处（`app-builder-lib@26.18.0`）：`out/fileMatcher.js`（`excludedNames` / `excludedExts`）· `util/NodeModuleCopyHelper.js`（`excludedFiles`；后缀用 `name.endsWith(ext)` 匹配）· `out/fileTransformer.js`（`cleanupPackageJson`：删 `_` 开头键、元数据键 `dist/gitHead/build/jspm/ava/xo/nyc/eslintConfig/contributors/bundleDependencies/tags`、`keywords`、`bugs`、无 babel 依赖时的 `babel`；本项目配置 `removePackageScripts:false` ⇒ `scripts` 保留；改动后 `JSON.stringify(data, null, 2)` 序列化，未改动则保持原字节）。
   - 工具内常量 `EB_NODE_MODULE_EXCLUDED_NAMES` / `EB_NODE_MODULE_EXCLUDED_NAME_SUFFIXES` / `EB_NODE_MODULE_IGNORED_PKG_KEYS` + `isExcludedByElectronBuilderNodeModule()` + `transformNodeModulePackageJson()` 逐字节复现：对 6 个 `package.json` 实测 `sha256(transform(repo文本)) === sha256(包内文件)` **全部一致**（见 §五.2）。
   - **只建模实测观察到的规则**：electron-builder 升版若改变裁剪行为，比对会报漂移并点名文件（fail-closed），届时按新实况更新本表。
   - **E25 订正**：同包 `topLevelExcludedFiles`（`README.md` / `test` 等）并非「未触发」，而是**作用域只在 app 顶层 `node_modules/`**（`NodeModuleCopyHelper.collectNodeModules`，`isTopLevel = dirPath === depPath`），对 `resources/**` 下的嵌套 vendored `node_modules` 不适用 —— 实包保留 8 个模块的 12 个顶层条目即证据。E25 已建模 `isExcludedByElectronBuilderNodeModuleTopLevel` 并限定作用域，详见 `ec-25-toplevel-excluded-files-scope.md`。
4. **接线位置**：`tools/build-win-package.cjs` 在 electron-builder 执行之后、第 6 步验收清单之前新增「5.5) E22」：`const appDir = ...; const packCheck = runPackConsistencyCheck({ root: repoRoot, appDir }); if (!packCheck.ok) { ... process.exit(1); }`。拦下时安装包已生成但流程 **exit 1 失败**（fail-closed，不把漂移的包当成功产物）。
5. **CLI 手工入口**：`node tools/out-consistency-check.cjs --pack-app=<appDir>`（干净 exit 0 / 不一致 exit 1 并点名，stderr 带问题清单与处理办法）。
6. **不改产品代码**：`src/**` / `electron/**` / `resources/**` 一字未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 零改动。

---

## §三 工具与接线

### 3.1 `tools/out-consistency-check.cjs`（E20 新增 / E21 扩展 / 本轮 E22 扩展）

- 字节数 **53,014 B** · sha256 `58FB98426C9E6A10E564A4FD23CA486DEDDAB8FDC67C53BC988BC02C83FF0C37` · LF。
- 新增导出：`PACK_EXCLUDED_RESOURCE_PREFIXES` · `PACK_EXCLUDED_RESOURCE_FILES` · `isPackExcludedResource` · `isExcludedByElectronBuilderNodeModule` · `transformNodeModulePackageJson` · `runPackConsistencyCheck`。
- CLI：`--pack-app=<appDir>`；其余 `--write` / `--root=` / `--selftest` / 默认检查行为不变。
- 自测：**55 → 72**（+17，全部为夹具自建临时目录、跑完自动清理）。

### 3.2 出包接线：`tools/build-win-package.cjs`

- 字节数 **14,633 B** · sha256 `9F3C5862E29FAE53405173A7B06FB2AF8D86146A6E7F61283BA43F616AC2183D`。
- require 改为解构三个检查（`runOutConsistencyCheck` / `runResourceConsistencyCheck` / `runPackConsistencyCheck`）。
- 在 `run(\`pnpm dlx electron-builder@...\`)` 之后新增「5.5) E22」安装包 ↔ 清单核对（`!packCheck.ok ⇒ process.exit(1)`）；第 6 步原有验收清单（`mustHave` / `mustNotHave`）保持不变。

### 3.3 电商族门禁：`tools/ecommerce-selftest.cjs`

- 字节数 **149,248 B** · sha256 `15D679F0003F754B7D17175C04F8CA26CE154C7673FE64F400D7C281A0DDB02E`。
- 新增 `runE22` 断言块 **16 条**（`pack_api` · `pack_excludes_defined` · `eb_rules_modeled` · `builder_yml_exists` · `ylm_excludes_core` / `_tesseract` / `_worker` · `cli_flag_present` · `selftest.exit_0` · `selftest.summary` · `selftest.failed_0` · `selftest.checks`（≥ 72）· `pack_script.exists` · `pack_uses_pack_check` · `pack_check_fail_closed` · `pack_check_after_builder`）；收尾链改为 `…then(runE21).then(runE22).then(finish)`。

---

## §四 自测与门禁（基线对照）

| 门禁 | E21 基线 | E22 基线 | 增量 |
|---|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | 55 / 0 | **72 / 0** | **+17** |
| `node tools/ecommerce-selftest.cjs` | 1520 / 0（WARN 3） | **1536 / 0**（WARN 3） | **+16** |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0**（复跑确认） | 0 |
| 宿主 MCP 工具数 | 27 | **27**（未动 `resources/mcp/host-server.mjs`） | 0 |

- 新增自测 17 条覆盖：夹具资源清单含 E11 排除 3 项 + node_modules 规则排除 3 项（共 9 文件）· 干净包一致 · `out` 详情 3 文件 · `resources` 详情期望 3 文件（排除表生效）· **未裁剪原始 package.json 出现在包里 ⇒ 漂移点名** · **electron-builder 会裁掉的 `.d.ts` 出现在包里 ⇒ 违规点名** · **仓库文件与清单不符 ⇒ `pack-repo-drift`** · `out` 篡改点名 · `resources` 篡改点名 · 多余文件点名 · E11 排除项泄漏点名 · 包内少文件点名 · 资源清单缺失 · `main` 清单缺失 · appDir 缺失 · CLI 干净 exit 0 / 篡改 exit 1 且点名。
- 未跑 L1 全量回归（未改 GUI 套件、未改共享契约 ⇒ 未达触发条件）。
- 未跑真站套件（`phase3s` / `phase3q`）。

---

## §五 实测证据

### 5.1 自测与门禁

- `node tools/out-consistency-check.cjs --selftest` ⇒ **PASS=72 / FAIL=0**（exit 0）；证据 `C:\Temp\ecclaw-verify\e22-self.out`。
- `node tools/ecommerce-selftest.cjs` ⇒ **PASS=1536 / FAIL=0 / WARN=3**（exit 0；WARN 3 = E1 既有 `prompts:*reconstructed_diff`）；证据 `e22-ecom.out`。
- `node tools/run-gui-suites-selftest.cjs` ⇒ **PASS 219 / FAIL 0**（exit 0）；证据 `e22-base-gui.out`。
- 基线（动代码前）复跑确认与 E21 交接卡一致：out-selftest 55/0 · GUI 219/0 · ecom 1520/0/3（`e22-base-out-consistency.out` / `e22-base-gui.out` / `e22-base-ecom.out`）。

### 5.2 构建与一致（E22 后重建）

- `npx electron-vite build` ⇒ **exit 0**（证据 `e22-build.out`）；`node tools/out-consistency-check.cjs` ⇒ **exit 0**（证据 `e22-consistent.out`）：
  - 源码指纹 `00aabfc49090997e…`（**131 个构建输入文件**）· 四份清单刷新；
  - 资源指纹 `9eddbe0533d8c891…`（**342 个资源文件**）；`resources.json` **73,605 B**（资源树未变）；
  - `out/main/index.js` = **1,028,262 B / `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00`**，与 E18 / E20 / E21 同哈希（零产品改动坐实）。
- 包内期望换算（盘上回读实测）：out 14 文件；resources 342 − E11 4（`core/*.wasm.js`×2 + `tesseract.min.js` + `worker.min.js`）− electron-builder 9 = **329 文件** → 期望进包合计 343 文件。
- 6 个 vendored `package.json` 的 electron-builder 裁剪复现：`transform(repo文本)` 与包内文件的**字节数与 sha256 全部一致**（bmp-js 365 B · idb-keyval 1916 B · regenerator-runtime 392 B · tesseract.js-core 1212 B · tesseract.js 2798 B · wasm-feature-detect 1265 B）。

### 5.3 真实安装包目录

- 首轮 `pnpm dist`（`e22-dist.out`，**exit 1**）：构建写四份清单 → 第 0 步 / 0.5 / 0.6 通过 → electron-builder 出包成功（`ecclaw-0.2.0-setup.exe` 323,666,717 B）→ **5.5 安装包 ↔ 清单检查拦下**：`out` 一致（14/14），`resources` 不一致（期望 338 / 包内 329），点名 6 个 changed + 9 个 removed ⇒ **exactly electron-builder 裁剪**（§二.3）。这次实弹坐实了「出包后比对」能抓到真差异。
- 规则建模后对**同一真实包目录**复检：`node tools/out-consistency-check.cjs --pack-app=release\dist\win-unpacked\resources\app` ⇒ **exit 0**（`out: 一致 14/14` · `resources: 一致 329/329`）；证据 `e22-pack-real-clean.out`。
- **真实包目录副本正负例**（副本落 `C:\Temp\ecclaw-verify\e22-pack-fixture`，不碰原包）：
  - 干净副本 ⇒ **exit 0**（`e22-packfix-clean.out`）；
  - 改 `out/main/index.js`（追加一行）⇒ **exit 1**，`[pack-out-drift] out` 点名 `out/main/index.js`（`e22-packfix-tamper.out`）。
- **最终代码端到端重跑**（`pnpm dist`，证据 `e22-dist-final.out`）：**exit 0 / 打包完成**——构建 `Done in 5m 58.4s` + electron-builder `Done in 9m 42.6s`；5.5 步输出 `out: 一致（14/14）` · `resources: 一致（329/329）` · 第 6 步验收清单全 `OK`（含 4 条 E11 负向 `OK`）；产出 `release/dist/ecclaw-0.2.0-setup.exe` = **323,666,758 B** / sha256 `79BBAD410BD3F7703FF429B89EAE50CD2F514B60F3A1A3759BC193306701FF6D`（mtime `2026-12-24T23:22:39`）。
- 出包后复检 `node tools/out-consistency-check.cjs` ⇒ **exit 0**（源码指纹 `00aabfc49090997e…` / 131 输入；资源指纹 `9eddbe0533d8c891…` / 342 文件；`e22-consistent-final.out`）；`out/main/index.js` 仍 **1,028,262 B / `E4F19DCA…`**。
- 注：首轮（规则建模前）`ecclaw-0.2.0-setup.exe` 为 323,666,717 B，最终轮为 323,666,758 B（差 41 B，NSIS 构建产物内含构建期元数据；两轮均以日志实测记数，不改口）。

### 5.4 最终端到端终值（回读盘上日志 `e22-dist-final.out`）

- 命令：`pnpm dist`（= `electron-vite build && node tools/build-win-package.cjs`）
- 结果：**exit 0**；构建实测 `Done in 5m 58.4s`（staging `pnpm install --prod`）+ electron-builder/NSIS `Done in 9m 42.6s`
- 出包前：第 0 步残留自检通过 · 第 0.5 步 out 一致（源码指纹 `00aabfc49090997e…` / 131 输入）· 第 0.6 步 resources 一致（`9eddbe0533d8c891…` / 342 文件）
- 出包后 5.5 步：`=== 安装包 ↔ 清单一致性检查 · appDir=F:\soft\00selfmade\ecclaw\release\dist\win-unpacked\resources\app ===` → `out: 一致（清单 14 个文件 / 包内 14 个文件）` · `resources: 一致（清单扣排除后 329 个文件 / 包内 329 个文件）` · `（无）`
- 第 6 步验收清单：`mustHave` 全 `OK` · 瘦身负向清单 4 项全 `OK`（无 `MISS` / `LEAK`）→ `打包完成。`
- 产物：`release/dist/ecclaw-0.2.0-setup.exe` = **323,666,758 B** / sha256 `79BBAD410BD3F7703FF429B89EAE50CD2F514B60F3A1A3759BC193306701FF6D` / mtime `2026-12-24T23:22:39`
- 出包后 `node tools/out-consistency-check.cjs` ⇒ exit 0（`e22-consistent-final.out`）；`out/main/index.js` = 1,028,262 B / `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00`

---

## §六 门禁与基线（铁律 23）

已在 `docs/relay/c46-gate-baseline.md` **§五十一** 登记（基线值 + 变更来源）。

**刻意不做「实仓一致性」断言**：干净克隆里既没有 `out/` 也没有 `.ecclaw-fingerprint/`，直接断言会假红 ⇒ 由「工具自测 72 条 + 真实出包实弹」覆盖，不写进电商族门禁。

**未跑 L1 全量**：未改任何 GUI 套件、未改共享契约（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）⇒ 未达触发条件。

---

## §七 改动清单（写集）

| 文件 | 动作 | 字节 | sha256 |
|---|---|---|---|
| `tools/out-consistency-check.cjs` | 改（扩展） | 53,014 | `58FB98426C9E6A10E564A4FD23CA486DEDDAB8FDC67C53BC988BC02C83FF0C37` |
| `tools/build-win-package.cjs` | 改 | 14,633 | `9F3C5862E29FAE53405173A7B06FB2AF8D86146A6E7F61283BA43F616AC2183D` |
| `tools/ecommerce-selftest.cjs` | 改 | 149,248 | `15D679F0003F754B7D17175C04F8CA26CE154C7673FE64F400D7C281A0DDB02E` |

文档（同批入库）：`docs/ecommerce-integration/ec-22-pack-manifest-check.md`（本文件，**新增**）· `docs/relay/c46-gate-baseline.md`（§五十一）· `README.md`（§5.235 + L269 索引行）· `task.md`（第二百四十三阶段）。

**零产品代码改动**：`src/**` / `electron/**` / `resources/**` 一字未动 · 零新增 npm 依赖 · `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 未动 · 宿主 MCP 工具数恒 **27**。

交接 `handoff-ecclaw-ecommerce-e22-2026-12-24.md`（仓库根，gitignored **不入库**）；接力 prompt 会话内直出，**不落盘**。

**入库回执**：本轮 3 个 commit —— `0d6118a` 闸门与报告入库（5 文件）· `36290d8` 台账（README + task.md，2 文件）· 本回执 hash 回填（3 文件）；`origin/main` **ahead 32 / behind 0，仍未 push**。

---

## §八 诚实清单

1. **已入库 / 未 push**：本轮按用户逐文件点名授权入库（3 个 commit：`0d6118a` + `36290d8` + 回执 hash 回填）；`origin/main` 仍 **ahead 32 / behind 0**（push 属对外发布类不可逆动作，无授权不做）。
2. **真实出包的副作用（已在盘上核实）**：`pnpm dist` 重建了 `release/staging`（`fs.rmSync` 后重新 `pnpm install --prod`）并把 `release/dist` 里 E12 期历史包覆盖为本轮新包（最终 `ecclaw-0.2.0-setup.exe` 323,666,758 B / sha256 `79BBAD41…` 等）；两目录均在 `.gitignore`，不入库。
3. **闸门核对的是 `win-unpacked/resources/app`**（NSIS 安装包载荷的直接源目录）；**未解包 `setup.exe` 内部再对一遍**——`nsis.useZip` 直接把 win-unpacked 打入 zip 载荷，本轮未对 exe 内载荷做二次解包取证。
4. **未做装机验收**（未在本机静默装包 / 未跑装后 OCR / 未做 CDP 冒烟）——沿用 E17 / E21 的诚实口径。
5. **electron-builder 裁剪规则是「按 26.18.0 实测建模」**：`topLevelExcludedFiles`（`README.md` / `test` 等模块顶层目录/文件）未在本轮实包中触发，因此未建模；若将来 vendored 模块升级带上这些路径，比对会报漂移并点名，需按新实况更新常量表（fail-closed）。**〔E25 订正〕「未触发」说法不准确**：该表作用域只在 app 顶层 `node_modules/`，对 `resources/**` 嵌套 vendored `node_modules` 根本不适用，实包本就保留 12 个顶层条目；E25 已限定作用域建模，详见 `ec-25-toplevel-excluded-files-scope.md`。
6. **`--pack-app` 手工入口要求仓库 `.ecclaw-fingerprint/` 与对应包同属一次构建**；若先改代码再检查，会因 `pack-repo-drift` 或清单指纹方式报不一致（属预期）。
7. **未跑真站套件**，未触碰 `F:\soft` 下真实 Office/PDF 档。
8. **未跑 L1 全量回归**（未达触发条件）。
9. **未读别的项目的交接卡**（共享路径 `maintenance\task-state\LATEST.md` 属别的项目，按用户纪律不读），全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## §九 下一棒建议

1. **安装包（exe）内部载荷 ↔ 清单的二次解包核对**：本轮核对了 `win-unpacked/resources/app`（NSIS 载荷源），未解包 `setup.exe` 里的 zip 载荷逐文件比对；可在 NSIS 出包后用 7z/NSIS 解包到临时目录再跑 `runPackConsistencyCheck`（或复用 CLI `--pack-app`）。
2. **`electron-builder` 裁剪规则的 `topLevelExcludedFiles` 建模**（`README.md` / `test` 等）与显式登记来源 —— 本轮实测未触发，属可选加固。**（E25 已完成：作用域实锤为 app 顶层 `node_modules/` 专用，已限定作用域建模，详见 `ec-25-toplevel-excluded-files-scope.md`。）**
3. **装机验收**（装 `ecclaw-0.2.0-setup.exe` 后跑 OCR / CDP 冒烟）——若用户要求真机证据，按铁律 15 / 18 走沙箱与安装流程。
4. **E19 / E20 / E21 余项**：`electron-builder.yml` 的 `resources/` 来源是否进一步钉死为「已核对目录」（E21 建议第 3 条）。
5. **L1 全量回归**：直到有改动落进 GUI 套件或共享契约时再触发（当前未达条件）。
6. push 仍待用户授权（入库后 ahead 将再增）。

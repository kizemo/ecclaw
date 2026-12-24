# 电商工具箱整合 · E25 批次报告（electron-builder `topLevelExcludedFiles` 作用域实锤 + 建模）

> 本轮是**顺延批次 E25**，承接 E24 交接卡 §七 第 1 条「`electron-builder` 裁剪规则的 `topLevelExcludedFiles` 建模」，并订正 E22 报告「未触发 / 未建模」的过期说法。**零产品代码改动**（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动），只改两个工具文件与文档；零新增 npm 依赖；宿主 MCP 工具数恒 **27**。

---

## §一 本轮目标与选题

1. **E22 遗留疑问**：E22 报告 §二 第 3 点 / §八 第 5 条 / §九 第 2 条写「`topLevelExcludedFiles`（`README.md` / `test` 等模块顶层条目）未在本轮实包中触发，因此未建模」。
2. **E25 实锤结论**：它**不是没触发，而是作用域根本不在 `resources/**`**。
   - electron-builder **26.18.0** `app-builder-lib/out/util/NodeModuleCopyHelper.js`：`excludedFiles` 表（含 `topLevelExcludedFiles` 16 个名字 + `libui-node` 特例 `build` / `docs` / `src`）只在 `collectNodeModules` 拷贝 **app 顶层 `node_modules` 生产依赖**时生效，且 `isTopLevel = dirPath === depPath`（只匹配模块目录顶层条目）。
   - ecclaw 的 OCR vendor 是 `resources/ecommerce/vendor/ocr/node/node_modules/**`（**嵌套 vendored node_modules**），走 `fileMatcher` 普通文件复制路径，只吃 `excludedNames` / `excludedExts`，**不吃** `topLevelExcludedFiles`。
   - **实包证据**：`release/dist/win-unpacked/resources/app/resources/ecommerce/vendor/ocr/node/node_modules` 下 8 个模块实际**保留** 12 个顶层条目：`bmp-js`: `README.md` · `test`；`idb-keyval`: `README.md`；`is-url`: `Readme.md` · `test`；`regenerator-runtime`: `README.md`；`tesseract.js`: `examples` · `karma.conf.js` · `README.md`；`tesseract.js-core`: `README.md`；`wasm-feature-detect`: `README.md`；`zlibjs`: `README.md`（逐条见 `C:\Temp\ecclaw-verify\e25-toplevel-entries.out`）。
3. **为什么要建模且必须限定作用域**：若不建模，将来若规则作用到 `node_modules/` 顶层路径会漏判；若不限定作用域（把表直接套到 `resources/**`），会把实包中**确实保留**的 12 个顶层条目误判为「应被裁掉」⇒ 对真实包产生假漂移。E25 建模为「**只在 app 顶层 `node_modules/` 生效，`resources/**` 一律 false**」。
4. **订正 E22 报告**：在 `ec-22-pack-manifest-check.md` §二 第 3 点 / §八 第 5 条 / §九 第 2 条就地加 E25 订正注记（保留历史文字，不改旧数据）。

---

## §二 口径设计（关键取舍）

1. **作用域守卫**：`isExcludedByElectronBuilderNodeModuleTopLevel(relPath)` 首行判定 `relPath.startsWith('node_modules/')`，`resources/**` 一律返回 `false`。
2. **常量表照 26.18.0 源码**：`EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES` = 16 个名字（`karma.conf.js`, `.coveralls.yml`, `README.md`, `readme.markdown`, `README`, `readme.md`, `Readme.md`, `Readme`, `readme`, `test`, `tests`, `__tests__`, `powered-test`, `example`, `examples`, `.bin`）；`EB_NODE_MODULE_LIBUI_TOP_LEVEL_EXCLUDED_NAMES` = `build` / `docs` / `src`（仅 `moduleName === 'libui-node'`）。
3. **取「模块顶层条目」**：路径按 `/` 切段，取**最后一个** `node_modules` 段，后一项为模块名（scoped `@scope/pkg` 再跳一层），其后的第一段即顶层条目名；匹配即命中。
4. **合并入口**：`isExcludedByElectronBuilderNodeModule(relPath)` 首行先调 topLevel 判定，再走旧的 `excludedNames` / 后缀规则（E22 已建模部分不复改）。
5. **PACK 夹具固化保留语义**：`PACK_FIXTURE_FILES` 新增 `resources/.../node_modules/tesseract.js/README.md`（9 → 10 文件；`pack.resources_excluded_expected` 断言期望 3 → 4）；再用「从包里删掉该 README ⇒ `pack-resources-drift` 点名 removed」负例锁定漂移检测。
6. **不改清单口径**：E22 核对范围仍是 `resources/app/{out,resources}`，app 顶层 `node_modules` 不在清单口径内 ⇒ 不新增实包对 app 顶层 `node_modules` 的检查（如实写进 §八 诚实清单）。

---

## §三 工具与接线

### 3.1 `tools/out-consistency-check.cjs`（自测 84 → 90，+6）

- 更新 E22 裁剪建模注释块，补 E25 `topLevelExcludedFiles` 作用域说明。
- 新增 `EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES`（16）· `EB_NODE_MODULE_LIBUI_TOP_LEVEL_EXCLUDED_NAMES`（3）· `isExcludedByElectronBuilderNodeModuleTopLevel(relPath)`。
- `isExcludedByElectronBuilderNodeModule` 首行接入 topLevel 判定。
- `PACK_FIXTURE_FILES` 增 `tesseract.js/README.md`；`pack.fixture_resources_with_excluded` 9 → 10；`pack.resources_excluded_expected` 3 → 4。
- 自测新增 6 条（插在 E23 installer 块之后）：`eb25.api_constants` · `eb25.top_level_hits` · `eb25.non_top_level_miss` · `eb25.resources_scope_false` · `eb25.pack_readme_kept` · `eb25.pack_readme_missing_detected`。
- `module.exports` 新增 `isExcludedByElectronBuilderNodeModuleTopLevel` · `EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES` · `EB_NODE_MODULE_LIBUI_TOP_LEVEL_EXCLUDED_NAMES`。

### 3.2 `tools/ecommerce-selftest.cjs`（1548 → 1558，+10）

- 新增 `runE25` 10 条断言：`e25.api` · `e25.constants` · `e25.top_level_true` · `e25.nested_false` · `e25.resources_scope_guard` · `e25.nested_module_top_level_true` · `e25.selftest.exit_0` · `e25.selftest.failed_0` · `e25.selftest.checks`（PASS ≥ 90）· `e25.pack_fixture_asserts_present`。
- 收尾链改为 `…then(runE22).then(runE23).then(runE25).then(finish)`。

### 3.3 文档

- 新增本报告；`docs/ecommerce-integration/ec-22-pack-manifest-check.md` 加 E25 订正注记；`docs/relay/c46-gate-baseline.md` 新增 **§五十三**；`README.md` 新增 §5.238 + L269 索引行；`task.md` 新增第二百四十六阶段。

---

## §四 自测与门禁（基线对照）

| 自测 / 门禁 | 开工基线 | 改后 | 增量 | 增量理由 |
|---|---|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | 84 / 0 | **90 / 0** | **+6** | E25 topLevel 建模 6 条（API/常量 · 顶层命中 · 非顶层漏判 · resources 作用域反例 · PACK README 保留 · 删 README 漂移点名） |
| `node tools/ecommerce-selftest.cjs` | 1548 / 0（WARN 3） | **1558 / 0**（WARN 3） | **+10** | E25 断言块 10 条 + 收尾链 `runE25` |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC / 零契约改动 |
| C46 §一 全表其余项 | 见 §一 | 恒等 | 0 | 本环未触及这些文件与端口 |

- 基线复跑证据：`e25-base-out.out`（**PASS=84 FAIL=0**，exit 0）· `e25-base-gui.out`（**PASS 219 / FAIL 0**，exit 0）· `e25-base-ecom.out`（**PASS=1548 FAIL=0 WARN=3**，exit 0）。
- 改后证据：`e25-out-selftest.out`（**PASS=90 FAIL=0**，exit 0）· `e25-ecom-selftest.out`（**PASS=1558 FAIL=0 WARN=3**，exit 0）· `e25-gui-selftest.out`（**PASS 219 / FAIL 0**，exit 0）。
- **未跑 L1 全量**（未改任何 GUI 套件、未改共享契约 ⇒ 未达触发条件）；**未跑真站套件**（`phase3s` / `phase3q`）。

---

## §五 实测证据

1. **electron-builder 源码定位**（26.18.0，本机 pnpm dlx 缓存）：`app-builder-lib/out/util/NodeModuleCopyHelper.js` —— `excludedFiles` / `topLevelExcludedFiles` 常量表与 `collectNodeModules` 用法；`isTopLevel = dirPath === depPath`，仅处理 app 顶层 `node_modules` 生产依赖。
2. **实包顶层条目采样**（`e25-toplevel-entries.out`，2026-12-25 00:55:37）：8 个模块 12 个实保顶层条目明细见 §一.2 / 该文件。
3. **真实包三处复核（均 exit 0，out 14/14 · resources 329/329）**：
   - `release/dist/win-unpacked/resources/app`（`e25-pack-win-unpacked.out`）—— exit 0，out 一致 14/14 · resources 一致 329/329；
   - 真机安装目录 `C:\Users\Duanyi\AppData\Local\Programs\ecclaw\resources\app`（`e25-pack-installed.out`）—— exit 0，同上；
   - `release/dist/ecclaw-0.2.0-setup.exe`（`e25-setup.out`）—— exit 0，载荷内 out 14/14 · resources 329/329。
   - 说明：E25 新增的 topLevel 表只对 `node_modules/` 开头路径生效，上述三处复核证明**作用域守卫没有破坏原有 329 文件口径**（若误套到 `resources/**`，329 会变成 317 并报漂移）。
4. **负例/正例覆盖**：自测夹具内 `node_modules/tesseract.js/<16 名字>`、`@scope/pkg/<名字>`、嵌套模块顶层 `node_modules/a/node_modules/b/README.md`、`libui-node/docs` 命中；非顶层（`lib/README.md`、`package.json`、`other.md`）与 5 条 `resources/.../node_modules/...` 反例不命中；PACK 夹具 README 保留、删除后 `pack-resources-drift.removed` 点名。
5. **工具文件改前/改后哈希**（盘上回读）：

| 文件 | 改前 | 改后 |
|---|---|---|
| `tools/out-consistency-check.cjs` | 64,537 B / `398BB3396DF17F6C0C16C97FAAEDD2E4B29F4904C3DCD1202FC3CD3D6C72197C` | **70,753 B / `98E79705188162B4BCCAD86835B44790ABA7EE56634F4028ADB014DF248F47FE`** |
| `tools/ecommerce-selftest.cjs` | 152,227 B / `5639F7D3615AA3E92EA79F6C9AA8BBC71620E10FC9615537883A288BCA03DC72` | **156,058 B / `B79F7CC9F91DCF4980C213238D4636FC983901EA23C92D38871C60EBB928351C`** |

---

## §六 门禁与基线（铁律 23）

已在 `docs/relay/c46-gate-baseline.md` **§五十三** 登记（基线值 + 变更来源）。

**刻意不做「实仓一致性」断言**：干净克隆里没有 `release/dist` / `out/` / `.ecclaw-fingerprint/` ⇒ 由「工具自测 90 条 + 三处真实包实弹 + 电商族门禁 1558 条」覆盖，不写进电商族门禁。

**未跑 L1 全量**：未改任何 GUI 套件、未改共享契约 ⇒ 未达触发条件。

---

## §七 改动清单（写集）

| 文件 | 动作 | 字节 | sha256 |
|---|---|---|---|
| `tools/out-consistency-check.cjs` | 改（扩展） | 70,753 | `98E79705188162B4BCCAD86835B44790ABA7EE56634F4028ADB014DF248F47FE` |
| `tools/ecommerce-selftest.cjs` | 改（+93 行） | 156,058 | `B79F7CC9F91DCF4980C213238D4636FC983901EA23C92D38871C60EBB928351C` |
| `docs/ecommerce-integration/ec-25-toplevel-excluded-files-scope.md` | 新增（本文件） | 见入库后回读 | — |
| `docs/ecommerce-integration/ec-22-pack-manifest-check.md` | 改（E25 订正注记） | — | — |
| `docs/relay/c46-gate-baseline.md` | 改（§五十三） | — | — |
| `README.md` | 改（§5.238 + L269 索引行） | — | — |
| `task.md` | 改（第二百四十六阶段） | — | — |

**零产品代码改动**：`src/**` / `electron/**` / `resources/**` 一字未动 · 零新增 npm 依赖 · `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 未动 · 宿主 MCP 工具数恒 **27**。

交接 `handoff-ecclaw-ecommerce-e25-2026-12-25.md`（仓库根，gitignored **不入库**）；接力 prompt 会话内直出，**不落盘**。

**入库回执**：本轮 3 个 commit —— `d5cbc6f` 报告与工具入库（5 文件）· `29ded63` 台账（2 文件）· 本回执（hash 回填，3 文件）；`origin/main` **ahead 41 / behind 0，仍未 push**。

---

## §八 诚实清单

1. **已入库 / 未 push**：本轮 3 个 commit 逐文件点名入库；`origin/main` 仍 ahead（push 属对外发布类不可逆动作，无授权不做）—— 见 §七 回执回填。
2. **topLevel 规则只在单测 / 夹具层验证**：E22 清单口径只覆盖 `resources/app/{out,resources}`，app 顶层 `node_modules` 不在核对口径内 ⇒ 没有真实包对 `topLevelExcludedFiles` 的命中样本；对 `resources/**` 的**否定作用域**由实包 12 个顶层条目坐实。
3. **规则按 electron-builder 26.18.0 源码建模**：若升版修改表内容或改走 `collectNodeModules` 路径，行为差异需按新实况更新常量表（当前 `isTopLevel` 语义照源码建模；未来若 app 顶层 `node_modules` 纳入清单，届时再补实弹）。
4. **PACK 夹具的 README 是合成样本**：不是本轮真实包新增文件，只用于证明「嵌套 resources/.../node_modules 下 README 保留、缺失即报 `pack-resources-drift` 点名」。
5. **未重打包**：未改 electron-builder 配置与产品代码 ⇒ 不出新包；对 E23/E24 既有包只做只读复核。
6. **E22 报告订正为注记式**：保留旧文字并追加 E25 订正，不改历史数据。
7. **未跑真站套件、未跑 L1 全量回归**（未达触发条件）。
8. **未读别的项目的交接卡**（共享路径 `maintenance\task-state\LATEST.md` 属别的项目，按用户纪律不读），全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## §九 下一棒建议

1. **`resources/` 来源钉死**：`electron-builder.yml` 的 `resources/` 来源是否进一步收窄为「已核对目录」（E21 建议第 3 条 / E24 交接卡 §七 第 2 条）。
2. **机器级（`/allusers` / UAC）安装**：本机 `EnableLUA=0`，E14 已验用户级；E24 交接卡 §七 第 3 条。
3. **L1 全量回归**：直到有改动落进 GUI 套件或共享契约时再触发（E24 交接卡 §七 第 4 条，当前未达条件）。
4. **push**：仍待用户授权（E24 交接卡 §七 第 5 条）。

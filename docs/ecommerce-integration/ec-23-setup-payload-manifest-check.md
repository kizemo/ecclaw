# EC-23 · 安装包（setup.exe）内部载荷 ↔ 清单二次解包核对

> 批次：**E23（顺延批次）** · 日期：**2026-12-25** · 性质：纯机器闸门，**零产品功能新增**
> 承接：E22 交接卡 `handoff-ecclaw-ecommerce-e22-2026-12-24.md` §七 第 1 条「**`setup.exe` 内部载荷 ↔ 清单的二次解包核对**」（E22 §九 第 1 条同指）。
> 本轮状态：实现完成 + 真实 `setup.exe` 实测通过 + 出包链 5.6 步接线（`pnpm dist` 端到端结果见 §五.4）；**入库与 push 状态见 §七 回执**。

---

## §一 本轮目标与选题

E22 的 `runPackConsistencyCheck` 核对的是 `release/dist/win-unpacked/resources/app` —— 那是 **NSIS 载荷的直接源目录**，但**没有**证明「打进 `setup.exe` 里的载荷 zip 就是这份 win-unpacked」。`electron-builder` 在 NSIS 阶段会把 `win-unpacked` 压进 `$PLUGINSDIR\app-64.zip`（本项目 `electron-builder.yml` 设 `useZip: true`），再嵌进安装器 exe；中间任何一层被改/配错（zip 陈旧、include 规则变了、被替换）E22 闸门都看不见。

**选题一句话**：把刚产出的 `setup.exe` 拆开，取出里面的 `$PLUGINSDIR\app-64.zip`，解出 `resources/app/{out,resources}`，用**同一套构建指纹清单口径**逐文件比对；不一致就 fail-closed（exit 1）。

---

## §二 口径设计（关键取舍）

1. **新入口 `runInstallerPayloadCheck({ root, setupExe, zipPath, workDir, sevenZip, quiet, keepTemp })`**（`tools/out-consistency-check.cjs`，不退出进程；返回 `{ ok, problems, details }`）：
   - 外层：`7z x <setup.exe> -o<scratch> '$PLUGINSDIR\app-64.zip' -y` —— 常量 `SETUP_PAYLOAD_ENTRY = '$PLUGINSDIR\\app-64.zip'`（NSIS 安装器条目名来自 `electron-builder` 的 `useZip: true` 分支，实测 `Uninstall ecclaw.exe` 等其余条目之外唯一的应用载荷 zip）；
   - 内层：`7z x <app-64.zip> -o<scratch>/payload -i!resources/app/out/* -i!resources/app/resources/* -y` —— 常量 `SETUP_PAYLOAD_SUBSET`（**只解核对所需的 343 个文件**，不把 zip 里 2.8 万文件全解出来；本机实测子集解包 ~2 秒）；
   - 比对：对 `<payload>/resources/app` 调 **`runPackConsistencyCheck`**（与 E22 完全同一套清单口径：`out` 期望 14 文件 + `resources` 期望 329 文件 = 343 文件，含 E11 排除表与 electron-builder 裁剪建模）；
   - 问题类型：`setup-missing` · `sevenzip-missing` · `setup-extract-failed` · `payload-extract-failed`，以及内层 `runPackConsistencyCheck` 的 `pack-app-dir-missing` / `pack-manifest-missing` / `pack-out-drift` / `pack-resources-drift` / `pack-repo-drift`；
   - 7z 解析 `resolveSevenZip()`：`ECCLAW_7Z_EXE` 环境变量 → `%ProgramFiles%\7-Zip\7z.exe` → `%ProgramFiles(x86)%\7-Zip\7z.exe` → `%ProgramData%\chocolatey\bin\7z.exe` → PATH 上的 `7z`（`where`）；找不到 ⇒ `sevenzip-missing` fail-closed（不静默跳过）；
   - 临时目录默认 `mkdtempSync(<ECCLAW_VERIFY_DIR || C:/Temp/ecclaw-verify>/setup-payload-check-)`（铁律 5：临时产物只写 `C:\Temp\ecclaw-verify\`），`finally` 里删除（`keepTemp: true` 才保留）；323 MB 的 zip 不会留在盘上；
   - 可选参数 `zipPath`：直接给已取出的 `app-64.zip`（自测夹具复用 / 跳过外层 setup 解包）。
2. **接线**：`tools/build-win-package.cjs` 在 5.5 步（E22 `runPackConsistencyCheck`）之后、第 6 步验收清单之前新增「**5.6) E23**」：从 `outDir` 取 `.exe` 安装包（`readdirSync` 排序取末项）→ `runInstallerPayloadCheck({ root: repoRoot, setupExe: setupExeForCheck })` → `!payloadCheck.ok ⇒ process.exit(1)`（fail-closed）。
3. **CLI 手工入口**：`node tools/out-consistency-check.cjs --setup-exe=<setup.exe 路径>`（干净 exit 0 / 不一致 exit 1 并点名；可与 `--root=` 组合）。
4. **不改产品代码**：`src/**` / `electron/**` / `resources/**` 一字未动 · 零新增 npm 依赖（7z 是本机系统工具，经 `resolveSevenZip()` 解析，升版/换机可用 `ECCLAW_7Z_EXE` 覆盖）· 宿主 MCP 工具数恒 **27** · `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 零改动。

---

## §三 工具与接线

### 3.1 `tools/out-consistency-check.cjs`（E20 新增 / E21 / E22 / 本轮 E23 扩展）

- 字节数 **64,537 B** · sha256 `398BB3396DF17F6C0C16C97FAAEDD2E4B29F4904C3DCD1202FC3CD3D6C72197C` · LF。
- 新增导出：`SETUP_PAYLOAD_ENTRY` · `SETUP_PAYLOAD_SUBSET` · `resolveSevenZip` · `runInstallerPayloadCheck`。
- CLI：`--setup-exe=<exe>`；其余 `--pack-app=` / `--write` / `--root=` / `--selftest` / 默认检查行为不变。
- 自测：**72 → 84**（+12，夹具自建 zip 临时目录、跑完自动清理）。

### 3.2 出包接线：`tools/build-win-package.cjs`

- 字节数 **15,590 B** · sha256 `581562DAAB1E37EAA34EB3BF8F04E81EA11312227C8A4EF10B0D7F33C284BD52`。
- require 解构新增 `runInstallerPayloadCheck`；5.6 步位于 5.5 步之后、第 6 步验收清单之前。

### 3.3 电商族门禁：`tools/ecommerce-selftest.cjs`

- 字节数 **152,227 B** · sha256 `5639F7D3615AA3E92EA79F6C9AA8BBC71620E10FC9615537883A288BCA03DC72`。
- 新增 `runE23` 断言块 **12 条**（`installer_api` · `constants_defined` · `cli_flag_present` · `selftest.exit_0` · `selftest.summary` · `selftest.failed_0` · `selftest.checks`（≥ 84）· `pack_script.exists` · `pack_imports_installer` · `pack_uses_installer_check` · `pack_check_fail_closed` · `pack_installer_after_pack_check`）；收尾链改为 `…then(runE22).then(runE23).then(finish)`。

---

## §四 自测与门禁（基线对照）

| 门禁 | E22 基线 | E23 基线 | 增量 |
|---|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | 72 / 0 | **84 / 0** | **+12** |
| `node tools/ecommerce-selftest.cjs` | 1536 / 0（WARN 3） | **1548 / 0**（WARN 3） | **+12** |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 |
| 宿主 MCP 工具数 | 27 | **27**（未动 `resources/mcp/host-server.mjs`） | 0 |

- 新增自测 12 条覆盖：`installer.api`（两导出存在）· `installer.constants`（载荷条目名与子集 pattern）· `installer.setup_missing_kind` · `installer.sevenzip_missing_kind` · `installer.sevenzip_found` · `installer.fixture_zip_built`（7z 造 `app-64` 形态夹具 zip）· `installer.payload_clean_ok` · `installer.payload_out_details` · `installer.scratch_cleaned`（默认临时目录检查完自动删除）· `installer.payload_tamper_detected`（篡改 zip 内 `out/main/index.js` ⇒ 解包后被点名 `pack-out-drift`）· `installer.payload_missing_kind`（不含 `resources/app` 的 zip ⇒ `payload-extract-failed`）· `installer.cli_missing_exit_1`（CLI 包不存在 exit 1）。
- 门禁实测（盘上日志）：`e23-self.out`（PASS=84 FAIL=0，exit 0）· `e23-ecom.out`（PASS=1548 FAIL=0 WARN=3，exit 0）· `e23-gui.out`（PASS 219 / FAIL 0，exit 0）。
- 未跑 L1 全量回归（未改 GUI 套件、未改共享契约 ⇒ 未达触发条件）。
- 未跑真站套件（`phase3s` / `phase3q`）。

---

## §五 实测证据

### 5.1 动代码前基线（与 E22 交接卡恒等）

- `out-consistency-check --selftest` 基线：**72 / 0**（`e23-base-out.out`）· `run-gui-suites-selftest`：**219 / 0**（`e23-base-gui.out`）· `ecommerce-selftest`：**1536 / 0 / 3**（`e23-base-ecom.out`）。

### 5.2 工具链与真实包解包实测

- 本机 7-Zip：`C:\Program Files\7-Zip\7z.exe`（7-Zip 26.02 x64）。
- 真实包 `release\dist\ecclaw-0.2.0-setup.exe`（E22 最终包，**323,666,758 B** / sha256 `79BBAD410BD3F7703FF429B89EAE50CD2F514B60F3A1A3759BC193306701FF6D`，mtime `2026-12-24T23:22:39`）：
  - `7z l` 列表（`e23-7z-list.txt`）：NSIS-3 Unicode，载荷条目 `$PLUGINSDIR\app-64.zip` = **323,275,451 B**，另有 `Uninstall ecclaw.exe` 与 `$PLUGINSDIR\*` 插件 dll，无其他应用载荷；
  - 外层取出 `$PLUGINSDIR\app-64.zip`：~0 秒（`e23-7z-extract-outer.txt`）；zip 列表 **28,569 条**（根 = win-unpacked 内容，`resources\app\out\` 18 条含目录 + `resources\app\resources\` 412 条含目录）；
  - 内层子集解包（`-i!resources/app/out/*` + `-i!resources/app/resources/*`）：**2 秒 / 343 文件**（`e23-7z-extract-sub.txt`：Folders 87 / Files 343 / Size 42,525,104 / Compressed 323,275,451）。
- 对解出的 `resources/app` 用 E22 已有 `--pack-app=` 复检：**exit 0**（`out: 一致 14/14` · `resources: 一致 329/329`；`e23-probe-packcheck.out`）。

### 5.3 E23 新入口实测（真实安装包 + 负例）

- 构建刷新清单（因 `out-consistency-check.cjs` 进 `SOURCE_INPUTS`）：`npx electron-vite build` ⇒ **exit 0**（`e23-build.out`）；`node tools/out-consistency-check.cjs` ⇒ **exit 0**（`e23-consistent.out`：源码指纹 `a90d5f764556a5f7…` / 131 输入；`out/main/index.js` = 1,028,262 B / `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00` 同哈希；资源指纹 `9eddbe0533d8c891…` / 342 文件；`resources.json` 73,605 B）。
- `node tools/out-consistency-check.cjs --setup-exe=release\dist\ecclaw-0.2.0-setup.exe` ⇒ **exit 0**（`e23-real-setup.out`：`out: 一致（清单 14 个文件 / 载荷内 14 个文件）` · `resources: 一致（清单扣排除后 329 个文件 / 载荷内 329 个文件）`）。
- 负例 `--setup-exe=release\dist\no-such-setup.exe` ⇒ **exit 1**（`e23-real-setup-missing.out`：`[setup-missing] setup` 点名）。
- 载荷篡改负例由自测夹具 zip 覆盖（§四：`installer.payload_tamper_detected` 篡改 zip 内 `out/main/index.js` ⇒ `pack-out-drift` 点名；`installer.payload_missing_kind` 缺 `resources/app` 的 zip ⇒ `payload-extract-failed`）。

### 5.4 出包链端到端（5.6 步接线实跑）

- 命令：`pnpm dist`（= `electron-vite build && node tools/build-win-package.cjs`），证据 `e23-dist.out`。
- 结果：**exit 0 / `打包完成。`**——构建/staging 实测 `Done in 5m 42.3s`（`pnpm install --prod` 到 `release/staging`）+ electron-builder/NSIS 实测 `Done in 8m 25.2s`。
- 5.5 步（E22）：`out: 一致（清单 14 个文件 / 包内 14 个文件）` · `resources: 一致（清单扣排除后 329 个文件 / 包内 329 个文件）`。
- **5.6 步（E23，本轮新增）**：`=== 安装包内部载荷 ↔ 清单一致性检查 · setupExe=F:\soft\00selfmade\ecclaw\release\dist\ecclaw-0.2.0-setup.exe ===` → `out: 一致（清单 14 个文件 / 载荷内 14 个文件）` · `resources: 一致（清单扣排除后 329 个文件 / 载荷内 329 个文件）`。
- 第 6 步验收清单：`mustHave` 全 `OK` · 瘦身负向清单 4 项全 `OK` → `打包完成。`
- 产物（盘上回读）：`release/dist/ecclaw-0.2.0-setup.exe` = **323,666,757 B** / sha256 `08EFFE20DB533CF34B0878AE1F98E3DC70A1AF0BB93E19682495DC3285E9105D` / mtime `2026-12-25T00:36:12`。
- 出包后复检：`node tools/out-consistency-check.cjs` ⇒ **exit 0**（`e23-consistent-final.out`）；`--setup-exe=release\dist\ecclaw-0.2.0-setup.exe`（对新包）⇒ **exit 0**（`out 14/14` · `resources 329/329`；`e23-real-setup-final.out`）；`out/main/index.js` 仍 **1,028,262 B / `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00`**。
- 注：新的 `ecclaw-0.2.0-setup.exe` 为 323,666,757 B（E22 最终包为 323,666,758 B，差 1 B 属 NSIS 构建期元数据；两轮均以日志实测记数，不改口）。

---

## §六 门禁与基线（铁律 23）

已在 `docs/relay/c46-gate-baseline.md` **§五十二** 登记（基线值 + 变更来源）。

**刻意不做「实仓 setup.exe 一致性」断言**：干净克隆里既没有 `release/dist` 也没有 `out/` / `.ecclaw-fingerprint/`，且安装包是 323 MB 构建产物 ⇒ 由「工具自测 84 条 + 真实安装包实弹 + 出包链 5.6 步」覆盖，不写进电商族门禁。

**未跑 L1 全量**：未改任何 GUI 套件、未改共享契约 ⇒ 未达触发条件。

---

## §七 改动清单（写集）

| 文件 | 动作 | 字节 | sha256 |
|---|---|---|---|
| `tools/out-consistency-check.cjs` | 改（扩展） | 64,537 | `398BB3396DF17F6C0C16C97FAAEDD2E4B29F4904C3DCD1202FC3CD3D6C72197C` |
| `tools/build-win-package.cjs` | 改 | 15,590 | `581562DAAB1E37EAA34EB3BF8F04E81EA11312227C8A4EF10B0D7F33C284BD52` |
| `tools/ecommerce-selftest.cjs` | 改 | 152,227 | `5639F7D3615AA3E92EA79F6C9AA8BBC71620E10FC9615537883A288BCA03DC72` |

文档（同批入库）：`docs/ecommerce-integration/ec-23-setup-payload-manifest-check.md`（本文件，**新增**）· `docs/relay/c46-gate-baseline.md`（§五十二）· `README.md`（§5.236 + L269 索引行）· `task.md`（第二百四十四阶段）。

**零产品代码改动**：`src/**` / `electron/**` / `resources/**` 一字未动 · 零新增 npm 依赖 · `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 未动 · 宿主 MCP 工具数恒 **27**。

交接 `handoff-ecclaw-ecommerce-e23-2026-12-25.md`（仓库根，gitignored **不入库**）；接力 prompt 会话内直出，**不落盘**。

**入库回执**：本轮 3 个 commit —— `ab39fe4` 闸门与报告入库（5 文件）· `b70020d` 台账（2 文件）· 本回执（hash 回填，3 文件）；`origin/main` **ahead 35 / behind 0，仍未 push**。

---

## §八 诚实清单

1. **真实 `--setup-exe` 核对的外部依赖 = 本机 7-Zip**：工具经 `resolveSevenZip()` 解析系统 7z（可用 `ECCLAW_7Z_EXE` 覆盖）；找不到即 `sevenzip-missing` fail-closed，不会静默通过。仓库内不打包 7z 二进制（零新增依赖）。
2. **子集解包只取核对所需路径**：核对范围 = `resources/app/{out,resources}`（343 文件）；zip 里的 `ecclaw.exe` / Electron 运行时 / `node_modules` 等不在 E20–E23 清单口径内，**未**逐文件核对（E22 边界沿用：清单只覆盖 `out/` 与 `resources/`）。
3. **`SETUP_PAYLOAD_ENTRY` 按 electron-builder 26.18.0 + `useZip: true` 实测建模**：若将来 `useZip` 改 false（LZMA 7z 载荷 `app-64.7z`）或条目改名，会以 `setup-extract-failed` 点名拦下（fail-closed），届时按新实况更新常量表。
4. **未解包/未核对 NSIS 插件与卸载器**（`$PLUGINSDIR\*.dll`、`Uninstall ecclaw.exe`）—— 不属应用载荷清单范围。
5. **未做装机验收**、**未跑真站套件**、**未跑 L1 全量回归**（未达触发条件）。
6. **`pnpm dist` 副作用**：会重建 `release/staging` 并覆盖 `release/dist` 下的安装包（两目录均在 `.gitignore`，不入库；见 §五.4 实测值）。
7. **未读别的项目的交接卡**（共享路径 `maintenance\task-state\LATEST.md` 属别的项目，按用户纪律不读），全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## §九 下一棒建议

1. **装机验收**：装 `release\dist\ecclaw-0.2.0-setup.exe` 后跑 OCR「空调密封圈」与 7 页签 CDP 冒烟（铁律 15 / 18 沙箱口径）——E22 / E23 均未做，是「交付物 ↔ 真机」最后一环。
2. **`electron-builder` `topLevelExcludedFiles` 建模**（`README.md` / `test` 等）：E22 未触发未建模；如升级 vendored 模块带上这些路径会报漂移，届时补齐。
3. **E19/E20/E21 余项**：`electron-builder.yml` 的 `resources/` 来源是否进一步钉死为「已核对目录」。
4. **L1 全量回归**：直到有改动落进 GUI 套件或共享契约时再触发（当前未达条件）。
5. **入库与 push**：本轮改动入库状态见 §七 回执；push 需另行授权。

# EC-26 · resources/ 来源钉死（electron-builder files 收窄 + 顶层条目裁决闸门）

> 批次：**E26（顺延批次）** · 日期：**2026-12-25** · 性质：打包配置收窄 + 机器闸门，**零产品功能新增**
> 承接：E21 报告 §九 第 3 条「`electron-builder.yml` 的 `resources/` 来源是否进一步钉死为已核对目录」/ E25 交接卡 §七 第 1 条。
> 本轮状态：**实现完成 + 实测全绿 + 已入库（3 个 commit）；未 push**（push 需另行授权）。

---

## §一 本轮目标与选题

`electron-builder.yml` 的 `files:` 原先用 `resources/**/*` 整棵放行 —— `resources/` 根下**任何**新增条目（探针、临时文件、新目录、未登记内容）都会被静默拷进安装包。E21 的资源清单只证明「出包输入 == 构建时刻登记」，回答不了「哪些 `resources/` 顶层条目**被允许**进包」。

**选题一句话**：把 `resources/` 的来源从「整棵通配」收紧为「已核对顶层条目白名单」，并让机器在出包前逐条裁决 —— 顶层通配、未登记条目、运行期必需项漏包含，一律拦下。

---

## §二 口径设计（关键取舍）

### 2.1 已核对顶层条目（8 个：6 目录 + 2 运行期图标）

| 条目 | 类型 | 文件数 | 字节 | 说明 |
|---|---|---|---|---|
| `resources/automation-scripts/` | 目录 | 6 | 18,784 | 自动化脚本引擎步骤 DSL 脚本（`electron/main/automation-scripts.ts`） |
| `resources/canvas/` | 目录 | 1 | 12,715 | 画布工具命令行入口 `canvas-tool.mjs` |
| `resources/ecommerce/` | 目录 | 265 | 47,095,589 | 电商工具箱核心 / 提示词 / 合同 / OCR vendored 运行时与语言包 |
| `resources/mcp/` | 目录 | 2 | 52,000 | MCP 宿主服务器 `host-server.mjs` 等 |
| `resources/platform-packages/` | 目录 | 58 | 277,118 | 平台包运行时（taobao 等 `runtime.cjs`） |
| `resources/skills/` | 目录 | 8 | 59,635 | 随包分发内置技能模板 `SKILL.md` |
| `resources/icon.ico` | 文件 | 1 | 18,363 | 运行期窗口图标（Windows），**必须正包含** |
| `resources/icon.png` | 文件 | 1 | 24,330 | 运行期窗口图标（非 Windows），**必须正包含** |
| **合计** | | **342** | **47,558,534** | 与 E21 资源清单口径（342 文件）一致 |

**运行期图标证据**：`electron/main/index.ts:368-372` createWindow 的 `icon:` = `path.join(__dirname, '../../resources', process.platform === 'win32' ? 'icon.ico' : 'icon.png')` ⇒ 打包后（`out/main` → `<app>/resources/`）必须读到这两个文件；少了它窗口图标静默缺失。门禁 `e26.runtime_icon_required` 守该路径不被改掉而门禁不知。

### 2.2 裁决规则（`evaluateResourcesSourcePinning`）

1. **禁顶层通配**：正包含模式里 `resources/` 后第一段必须是字面量（禁 `* ? [ {`，也禁 `resources` / `resources/**` / `resources/*` 整棵写法）⇒ 违规 `resources-broad-include`。
2. **禁整棵排除**：`!resources` / `!resources/**` / `!resources/*` 或顶层通配排除 ⇒ 违规 `resources-broad-exclude`（会把运行期必需图标一起排掉）。
3. **顶层条目逐个裁决**：仓库 `resources/` 下每个真实顶层条目（除 `.git`）必须被「正包含」或「顶层整条排除（`!resources/<条目>/**`）」二者之一裁决：
   - 目录：需要 `resources/<条目>/...` 正包含（`segs.length >= 2`）；文件：需要精确 `resources/<条目>` 正包含；
   - 未被裁决 ⇒ 违规 `resources-top-level-uncovered`，点名 `resources/<条目>`；
   - 顶层整条排除则视为「明确不进包」的裁决（当前仓库无此情况）。
4. **运行期必需项必须正包含**：`EB_RESOURCE_REQUIRED_INCLUDES = ['resources/icon.ico', 'resources/icon.png']`，缺任一条 ⇒ 违规 `resources-required-include-missing`。

### 2.3 不改动的顺序语义（E8 / E11）

- 8 条显式资源条目紧跟在 `out/**/*` 之后、`node_modules/**/*` 之前（替换原来的 `resources/**/*` 位置）；
- E8 显式 include `resources/ecommerce/vendor/ocr/node/node_modules/**/*` 仍在所有 `resources/` 正包含之后（靠后 = 胜出，对抗 electron-builder 自动插入的 `!**/node_modules/**`）；
- E11 的 3 条排除（`!resources/ecommerce/vendor/ocr/core/**` / `tesseract.min.js` / `worker.min.js`）仍排在最后（后匹配者胜），口径未动。

### 2.4 未来新增 `resources/` 顶层条目怎么办

- 要进包：先在 `electron-builder.yml` 登记正包含条目，并同步 `tools/ecommerce-selftest.cjs` 的 `e26.repo_top_level_expected` 预期清单 ⇒ 门禁与出包第 0.7 步放行；
- 只留仓库不进包：在 `electron-builder.yml` 写成 `!resources/<条目>/**`（顶层整条排除，作为明确裁决）；
- 两者都没做：出包第 0.7 步 fail-closed 拦下（点名条目与处理办法），不会「静默不进包」，也不会再被整棵通配静默放行。

---

## §三 工具与接线

### 3.1 `electron-builder.yml`

- 字节数 **6,223 B** · sha256 `1459AFC1596841ABCE1E667DA228395C0202C2731E415C41DE1268B99E04114F` · LF。
- `files:` 里 `resources/**/*` → 8 条显式条目：
  `resources/automation-scripts/**/*` · `resources/canvas/**/*` · `resources/ecommerce/**/*` · `resources/mcp/**/*` · `resources/platform-packages/**/*` · `resources/skills/**/*` · `resources/icon.ico` · `resources/icon.png`，并附 E26 注释说明。
- `out/**/*` / `package.json` / `node_modules/**/*` / 4 条 `!node_modules/**/*` 排除 / E8 include / E11 3 条排除 / `afterPack` / `win` / `nsis` 均未动。

### 3.2 `tools/out-consistency-check.cjs`（E20 工具，本轮扩展）

- 字节数 **81,788 B** · sha256 `BE04DA9FB609DDE1224A8DF159DF4F3EBE216E6F195095D61B83BFA9BB30043B` · LF。
- 新增常量：`EB_RESOURCE_REQUIRED_INCLUDES = ['resources/icon.ico', 'resources/icon.png']`。
- 新增接口：
  - `parseElectronBuilderFilesBlock(ymlText)` —— 只解析顶层 `files:` 列表块（跳过注释/空行，到下一个顶层键为止；支持单/双引号与行尾 `#` 注释）；
  - `evaluateResourcesSourcePinning({ filesPatterns, topLevelEntries })` → `{ ok, problems, includePatterns, excludedWholeTop, topLevelEntries }`（纯函数，规则见 §2.2）；
  - `checkResourcesSourcePinning({ root, quiet })` → 读 `<root>/electron-builder.yml` + `<root>/resources` 真实顶层条目，跑 `evaluateResourcesSourcePinning`（缺 yml ⇒ `builder-yml-missing`；缺 resources ⇒ `resources-dir-missing`）。
- `module.exports` 新增 4 项（`EB_RESOURCE_REQUIRED_INCLUDES` / `parseElectronBuilderFilesBlock` / `evaluateResourcesSourcePinning` / `checkResourcesSourcePinning`）。
- 自测新增 **9 条**（`eb26.*`）：api · parse_files_block · broad_include_detected · wildcard_top_detected · pinned_ok · uncovered_top_detected · excluded_whole_top_allowed · required_icon_missing_detected · broad_exclude_detected；自测 **90 / 0 → 99 / 0**。

### 3.3 `tools/build-win-package.cjs`（出包脚本）

- 字节数 **16,685 B** · sha256 `62E6A485A44873CC9E4EE4795DB0F112890043E003B128106843F5791AAD5F3F4` · LF。
- require 增加 `checkResourcesSourcePinning`；在第 0.6 步（resources 一致性）之后、第 1 步与 staging 重建之前新增**第 0.7 步**：

```js
const srcPinCheck = checkResourcesSourcePinning({ root: repoRoot });
if (!srcPinCheck.ok) { /* 打印问题清单 */ process.exit(1); }
```

⇒ 拦在 staging 重建之前、零副作用；fail-closed。

### 3.4 电商族门禁：`tools/ecommerce-selftest.cjs`

- 字节数 **163,780 B** · sha256 `A99592ECF545E41B43E8F9574CBBDD14A5C500F83297C3D98855EED917FF5B85` · LF。
- 新增 `runE26` 断言块（**16 条**）：`e26.api` · `e26.yml_exists` · `e26.yml_no_broad_resources`（files 无顶层通配且无 `resources/**` 行）· `e26.yml_pinned_entries`（8 条显式条目齐全）· `e26.repo_pinning_ok`（实仓 `checkResourcesSourcePinning` ok 且正包含 ≥ 8）· `e26.repo_top_level_expected`（实仓 `resources/` 顶层 8 条目恒等）· `e26.runtime_icon_required`（主进程仍在读 ../../resources 的 icon.ico/icon.png）· `e26.broad_simulated_detected`（模拟 `resources/**/*` 判违规）· `e26.uncovered_simulated_detected`（模拟新增 `__e26_newdir` 判未裁决且只报它）· `e26.excluded_whole_allowed`（模拟 `!resources/__e26_tmp/**` 视为已裁决）· `e26.selftest.exit_0` · `e26.selftest.failed_0` · `e26.selftest.checks`（PASS ≥ 99）· `e26.pack_script.exists` · `e26.pack_wired`（import + 调用 + fail-closed）· `e26.pack_order`（0.6 → 0.7 → staging 重建顺序）；收尾链改为 `…then(runE25).then(runE26).then(finish)`。

---

## §四 改动前 / 后文件哈希（盘上回读）

| 文件 | 动作 | 字节 | sha256 |
|---|---|---|---|
| `electron-builder.yml` | 改 | 6,223 | `1459AFC1596841ABCE1E667DA228395C0202C2731E415C41DE1268B99E04114F` |
| `tools/out-consistency-check.cjs` | 改 | 81,788 | `BE04DA9FB609DDE1224A8DF159DF4F3EBE216E6F195095D61B83BFA9BB30043B` |
| `tools/build-win-package.cjs` | 改 | 16,685 | `62E6A485A44873CC9E4EE4795DB0F112890043E003B128106843F5791AAD5F3F4` |
| `tools/ecommerce-selftest.cjs` | 改 | 163,780 | `A99592ECF545E41B43E8F9574CBBDD14A5C500F83297C3D98855EED917FF5B85` |

改动前字节（E25 终值）：`out-consistency-check.cjs` 70,753 B · `ecommerce-selftest.cjs` 156,058 B · `build-win-package.cjs` 见 E23 记录 · `electron-builder.yml` 见 E11 记录。

---

## §五 实测证据

### 5.1 工具自测与门禁（改后）

- `node tools/out-consistency-check.cjs --selftest` ⇒ **PASS=99 / FAIL=0**（exit 0）；证据 `C:\Temp\ecclaw-verify\e26-out-selftest.out`。
- `node tools/ecommerce-selftest.cjs` ⇒ **PASS=1574 / FAIL=0 / WARN=3**（exit 0；WARN 为 E1 既有 `prompts:*reconstructed_diff`）；证据 `e26-ecom-selftest.out`。
- `node tools/run-gui-suites-selftest.cjs` ⇒ **PASS 219 / FAIL 0**（exit 0，恒等）；证据 `e26-gui-selftest.out`。
- 改动前基线沿用 E25 终值（90/0 · 1558/0/3 · 219/0，见 E25 交接卡 §四）；本轮改后复跑得上述值 ⇒ 增量 +9 / +16 / 0。

### 5.2 实仓来源钉死检查（手工入口）

`node -e "require('./tools/out-consistency-check.cjs').checkResourcesSourcePinning({root:process.cwd(),quiet:false})"` ⇒ **exit 0**（证据 `e26-pin-check.out`）：

```
=== resources/ 来源钉死检查 · root=F:\soft\00selfmade\ecclaw ===
OK：resources/ 顶层 8 个条目全部被 electron-builder files 显式裁决（9 条资源正包含模式）。
```

9 条资源正包含模式 = 6 目录 + 2 图标 + E8 的 `resources/ecommerce/vendor/ocr/node/node_modules/**/*`；`excludedWholeTop = []`。

### 5.3 `pnpm dist` 端到端重跑

命令 `pnpm dist`（= `electron-vite build && node tools/build-win-package.cjs`），后台执行，日志 `C:\Temp\ecclaw-verify\e26-dist.out`（01:02:12 起，01:15:17 止，约 **13 分 5 秒**），**exit 0**（日志末行 `dist_exit=0`，尾部「打包完成。」）。

依次通过：

1. 第 0 步 出包前自检（side-emit 残留检查）⇒ `（无）`。
2. 第 0.5 步 out/ 与工作树一致性 ⇒ 源码指纹 `c69a75c0aac555b4…`（131 个构建输入文件；main 1 / preload 2 / renderer 11 产物一致）⇒ `（无）`。
3. 第 0.6 步 resources/ 一致性 ⇒ 资源指纹 `9eddbe0533d8c891…`（**342 个资源文件**）⇒ `（无）`。
4. 第 0.7 步 **E26 来源钉死检查** ⇒ 通过（通过时静默无输出；失败路径为 `console.error` + `process.exit(1)`，本次未触发）。
4. staging 重建（`pnpm install --prod --config.node-linker=hoisted --config.dangerouslyAllowAllBuilds=true`，`Packages: +373`）⇒ `pnpm dlx electron-builder@26.18.0 --win nsis`。
5. electron-builder：`win-unpacked` 01:13:23 → `[afterPack-trim]` 裁掉 1,927 个文件 / 21.44 MB（openclaw/docs 1,299 (18.08 MB)、md/mdx/txt 370 (2.57 MB)、样式源码 258 (0.80 MB)）→ NSIS `ecclaw-0.2.0-setup.exe` 01:15:14。

产物（盘上回读）：

- `release\dist\ecclaw-0.2.0-setup.exe` **323,666,717 B**（01:15:14）。
- `release\dist\win-unpacked\resources\app` **26,355 文件 / 469,624,999 B**（与 E24 安装件 `resources/app` 逐值同值）。
- `release\dist\win-unpacked\resources\app\resources` 顶层恰为 8 条目：`automation-scripts` `canvas` `ecommerce` `mcp` `platform-packages` `skills` `icon.ico` `icon.png`。
- 与 E24 包体对照：setup.exe 323,666,757 → **323,666,717 B（-40 B）**；`resources/app` 文件数与总字节完全同值。**-40 B 未逐字节归因**（NSIS 压缩/元数据层差异，清单口径 343 文件逐文件一致，见 §5.4）。

### 5.4 新包复核（E22 / E23 机器核对）

| 靶子 | 命令 | 结果 | 证据 |
|---|---|---|---|
| 新 `win-unpacked\resources\app` | `node tools/out-consistency-check.cjs --pack-app=release\dist\win-unpacked\resources\app` | **exit 0**：out 14/14 · resources 329/329 | `e26-pack-app.out` |
| 新 `setup.exe` 内部载荷 | `node tools/out-consistency-check.cjs --setup-exe=release\dist\ecclaw-0.2.0-setup.exe` | **exit 0**：out 14/14 · resources 329/329 | `e26-setup.out` |

结论：`files:` 收窄为 8 条显式资源条目后，新包两处靶子均与构建指纹清单**逐文件一致**，未丢任何构建依赖的资源（出包脚本验收清单 10 条全 `OK`，含 `resources/mcp/host-server.mjs` / `resources/canvas/canvas-tool.mjs` / `resources/platform-packages/taobao/runtime.cjs` / 两处 OCR vendored `tesseract.js`）；E11 瘦身负向清单 4 条仍 `OK`（渲染层 OCR 资产未进包）。

---

## §六 门禁与基线（铁律 23）

| 自测 / 门禁 | 原基线 | 新基线 | 增量 | 理由 |
|---|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | 1558 / 0（WARN 3） | **1574 / 0**（WARN 3） | **+16** | E26 断言块 16 条（见 §3.4） |
| `node tools/out-consistency-check.cjs --selftest` | 90 / 0 | **99 / 0** | **+9** | E26 来源钉死判定 9 条（见 §3.2） |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 本环未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |

已在 `docs/relay/c46-gate-baseline.md` **§五十四** 登记（基线值 + 变更来源）。

---

## §七 改动清单（写集）

| 文件 | 动作 | 字节 | sha256 |
|---|---|---|---|
| `electron-builder.yml` | 改（收窄 resources 来源） | 6,223 | `1459AFC1596841ABCE1E667DA228395C0202C2731E415C41DE1268B99E04114F` |
| `tools/out-consistency-check.cjs` | 改（E26 API + 自测 9 条） | 81,788 | `BE04DA9FB609DDE1224A8DF159DF4F3EBE216E6F195095D61B83BFA9BB30043B` |
| `tools/build-win-package.cjs` | 改（0.7 步 fail-closed） | 16,685 | `62E6A485A44873CC9E4EE4795DB0F112890043E003B128106843F5791AAD5F3F4` |
| `tools/ecommerce-selftest.cjs` | 改（runE26 16 条） | 163,780 | `A99592ECF545E41B43E8F9574CBBDD14A5C500F83297C3D98855EED917FF5B85` |

另有四份文档同批入库：`docs/ecommerce-integration/ec-26-resources-source-pinning.md`（本文件，**新增**）· `docs/relay/c46-gate-baseline.md`（§五十四）· `README.md`（§5.239 + L269 索引行）· `task.md`（第二百四十七阶段）。

**零产品代码改动**：`src/**` / `electron/**` / `resources/**` 一字未动 · 零新增 npm 依赖 · `package.json` 未动 · `electron.vite.config.ts` 未动。**唯一配置改动** = `electron-builder.yml` 的 `files:` 收窄（E26 主题本身，属打包配置，不属产品代码）。

交接 `handoff-ecclaw-ecommerce-e26-2026-12-25.md`（仓库根，gitignored **不入库**）；接力 prompt 会话内直出，**不落盘**。

**入库回执**：本轮 3 个 commit —— `0291cd6` 配置 / 工具 / 报告入库（5 文件：`electron-builder.yml` · `tools/out-consistency-check.cjs` · `tools/build-win-package.cjs` · `tools/ecommerce-selftest.cjs` · 本报告）· `713cd1b` 台账（3 文件：`README.md` · `docs/relay/c46-gate-baseline.md` · `task.md`）· 本回执（hash 回填，3 文件）；`origin/main` **ahead 44 / behind 0，仍未 push**。

---

## §八 诚实清单

1. **已入库 / 未 push**：本轮按逐文件点名入库（3 个 commit）；`origin/main` 仍 ahead / behind 见回执。push 属对外发布类不可逆动作，无授权不做。
2. **收窄在配置层已落地，但「resources/ 根下新增探针不会进包」未用真实 electron-builder 重跑证明**：负例由 `evaluateResourcesSourcePinning` 的模拟/单测覆盖（顶层通配、未裁决条目、整条排除、图标缺失）；真实 `pnpm dist` 只证明收窄后包仍完整通过 E22/E23 机器核对（见 §5.3/§5.4）。若需实弹证明，可在探针存在态再跑一次出包（分钟级）。
3. **顶层裁决只看 electron-builder.yml 的顶层 `files:` 块**：`parseElectronBuilderFilesBlock` 只解析该块（每项一行 `- pattern`）；若未来 yml 改成多行/嵌套写法或把规则移到别处，解析会提前停止 ⇒ 门禁报未裁决（fail-closed，不会假绿）。
4. **`e26.repo_top_level_expected` 预期清单写死 8 条目**：未来新增 resources 顶层条目必须同步改该断言与 yml 显式条目（两份都要改）——这是有意的 fail-closed 提醒，不是缺陷。
5. **E11 排除 3 条仍在 `resources/ecommerce/**/*` 之后**，未改变进包口径；`resources/` 顶层只有 6 目录 + 2 图标，E11 排除都发生在 `ecommerce/` 内部。
6. **图标必需性只是门禁级断言**：`e26.runtime_icon_required` 读 `electron/main/index.ts` 的字符串（`'../../resources'` / `'icon.ico'` / `'icon.png'`）；若主进程图标加载方式改成别处，门禁会红，需同步口径。
7. **未跑真站套件**（`phase3s` / `phase3q`），未触碰 `F:\soft` 下真实 Office/PDF 档。
8. **未跑 L1 全量回归**（未改 GUI 套件、未改共享契约 ⇒ 未达触发条件）。
9. **未读别的项目的交接卡**（共享路径 `maintenance\task-state\LATEST.md` 属别的项目，按用户纪律不读），全部结论只写进本仓库 `docs/` 与 `task.md`。
10. **未新增 npm 依赖**；宿主 MCP 工具数仍 **27**。

---

## §九 下一棒建议

1. **机器级（`/allusers` / UAC）安装验收**：本机 `EnableLUA=0`，E14 已验用户级，机器级未验（E24 交接卡 §七 第 3 条）。
2. **真机装新包（可选）**：本轮重跑 `pnpm dist` 产出的新包与旧包内容同口径；如需闭环可静默卸载旧装 → 装新包 → 复跑 OCR / 7 页签冒烟（E24 已做过一轮，属回归可选）。
3. **L1 全量回归**：直到有改动落进 GUI 套件或共享契约时再触发（当前未达条件）。
4. **push**：仍待用户授权（`origin/main` 已 ahead 44 左右，未 push）。

---

*本报告所有数字均来自本轮盘上实测；文件字节数、sha256、门禁计数均可按 §四 / §六 复核。*

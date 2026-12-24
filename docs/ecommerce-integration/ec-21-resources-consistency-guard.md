# EC-21 · resources/ 一致性接管（独立资源清单 + 出包 fail-closed 拦截）

> 批次：**E21（顺延批次）** · 日期：**2026-12-24** · 性质：纯机器闸门，**零产品功能新增**
> 承接：E20 交接卡 `handoff-ecclaw-ecommerce-e20-2026-12-24.md` §七 第 1 条「**把 `resources/` 的一致性也管起来**」，闭合 E20 报告 §八 第 ③ 条登记的口径缺口。
> 本轮状态：**实现完成 + 实测全绿 + 已入库（3 个 commit）；未 push**（push 需另行授权）。

---

## §一 本轮目标与选题

E20 的闸门只证明「`out/` 里的产物就是当前工作树源码构建出来的」。但 `resources/`（**342 个文件 / 47.5 MB**，含 `automation-scripts` / `canvas` / `ecommerce` / `mcp` / `platform-packages` / `skills`）**不参与 electron-vite 构建**，由 `electron-builder.yml` 直接拷进安装包——E20 的 `out/` 闸门**管不到它**：改了资源忘重建、或资源被手改/误增误删，陈旧资源照样进包，机器不报错。

**选题一句话**：出包前必须证明「`resources/` 里的资源就是本次构建时刻登记的那份」——不能靠人记得，要靠机器逐文件比对。

---

## §二 口径设计（关键取舍）

1. **独立资源清单 `.ecclaw-fingerprint/resources.json`**，结构 `{ kind: 'resources', writtenAt, tool, resources: { fingerprint, files } }`。
   - **不塞进 `SOURCE_INPUTS`**：`resources/` 不参与产物生成，塞进源码指纹会造「改资源即报未重建、但重建也不变」的**假漂移源**（E20 已立此口径，电商族自测 `e21.resources_not_in_source_inputs` 守着）。
   - 也不混进各 target 的 `main/preload/renderer.json`，各自独立、互不污染。
2. **只由构建插件写，无手动刷新模式**（沿用 E20 三钉）：`electron.vite.config.ts` 的 `buildFingerprintPlugin()` 在 `main` target 的 `closeBundle` 里先写 main 清单，再 `spawn --write --target=resources` 写资源清单；`preload` / `renderer` 不重复写。写失败只 `console.warn`（**插件 fail-open**）。
3. **出包检查 fail-closed**：`tools/build-win-package.cjs` 第 0.6 步（`runOutConsistencyCheck` 之后、`assertFile` 与 staging 重建之前）调用 `runResourceConsistencyCheck({ root: repoRoot })`，`!ok ⇒ process.exit(1)`，拦下时**零副作用**。
4. **清单缺失 / 坏 JSON / 结构不对一律当违规**（`resources-manifest-missing`），不允许以「没有清单」蒙混过关。
5. **问题类型（kind）**：`resources-manifest-missing`（target `resources`）· `resources-drift`（点名 changed / added / removed 具体文件）。
6. **扫描口径（本轮自捉漏检后的修正）**：资源扫描**不跳过 `node_modules`**——`resources/ecommerce/vendor/ocr/node/node_modules/**` 是 tesseract.js 运行时，`electron-builder.yml` 显式 include 且出包验收 `mustHave` 逐项核对，跳掉就是真实漏检。`RESOURCE_SKIP_DIRS = new Set(['.git'])` 仅排除版本库元数据目录，其余一律纳入清单。源码/产物指纹继续用原 `SKIP_DIRS`（含 `node_modules` 等，行为不变）。

  > **自捉漏检记录**：初版直接复用共用 `walkTree` 的 `SKIP_DIRS`，首次实测清单只收到 **146 / 342** 文件；核对目录后定位为 `node_modules` 被跳过（漏掉全部 vendored 运行时）。修正为 `walkTree / computeTreeFingerprint` 接受可选 `skipDirs` 参数 + 资源专用 `RESOURCE_SKIP_DIRS`，自测补 2 条断言（`resources.node_modules_included` 与 `resources.node_modules_drift_detected`），自测 **53 → 55**，实仓清单收到 **342 文件**（与 `resources/` 实测一致）。

---

## §三 工具与接线

### 3.1 `tools/out-consistency-check.cjs`（E20 新增，本轮扩展）

- 字节数 **31,970 B** · sha256 `C58B2F85DD5F37F31FD808484DDC9658EAE12317F6B1333B2D76B1C8F97EC354` · LF。
- 新增常量：`RESOURCE_INPUTS = ['resources']` · `RESOURCE_MANIFEST_NAME = 'resources'` · `RESOURCE_SKIP_DIRS = new Set(['.git'])`。
- 新增接口：`readResourcesManifest(root)`（缺失/坏 JSON/结构不对返回 null）· `writeResourcesManifest(root, { quiet })`（写 `.ecclaw-fingerprint/resources.json`）· `runResourceConsistencyCheck({ root, quiet })` → `{ ok, problems, details, fingerprint, files }`（**不退出进程**）。
- CLI：`--write --target=resources` 走资源清单写入（未知 target 仍 exit 2）；默认检查同时跑 `runOutConsistencyCheck` + `runResourceConsistencyCheck`，任一不 ok ⇒ 合并问题打印 stderr 并 **exit 1**；`--root` 不存在仍 **exit 2**。

### 3.2 构建接线：`electron.vite.config.ts`

- 字节数 **2,833 B** · sha256 `2E472E2C0DD318B26769774FDEFF062C67C66E91C740291477F878477B1AD67D`。
- `buildFingerprintPlugin()` 的 `closeBundle`：`const targets = target === 'main' ? [target, 'resources'] : [target]`，循环 spawn `--write --target=${t}`；失败只 `console.warn`（fail-open）。仍挂 main / preload / renderer 三个 target（E20 断言 `e20.plugin_mounted_all_targets` 恒守）。

### 3.3 出包接线：`tools/build-win-package.cjs`

- 字节数 **13,722 B** · sha256 `4B52DA85BFFD9F4B0FFBF0B86BEEA2955912BDB0B4A840EA14AAE51A117F8E80`。
- require 改为 `const { runOutConsistencyCheck, runResourceConsistencyCheck } = require('./out-consistency-check.cjs');`。
- 新增**第 0.6 步**：

```js
const resCheck = runResourceConsistencyCheck({ root: repoRoot });
if (!resCheck.ok) { /* 打印问题清单 */ process.exit(1); }
```

⇒ 两道一致性闸门（第 0.5 步 out、第 0.6 步 resources）都在**第 1 步断言与 staging 重建之前**，拦下时零副作用。

### 3.4 电商族门禁：`tools/ecommerce-selftest.cjs`

- 字节数 **145,284 B** · sha256 `C9ED6948B34F4363B8D8CB04B4BFC2E532FD18115F66973AA9A953B3CA9BABE0`。
- 新增 `runE21` 断言块（**13 条**：工具存在 · 资源清单 API 存在 · `RESOURCE_INPUTS` 定义 · `resources` 不在 `SOURCE_INPUTS` · 新工具自测 exit 0 · 自测摘要可解析 · 自测 `FAIL=0` · 自测断言数 ≥ **55** · 出包脚本存在 · 出包脚本调用 `runResourceConsistencyCheck({ root: repoRoot })` · 出包脚本含 fail-closed 退出 · 构建配置存在 · main 的 `closeBundle` 写 `resources` 清单）；收尾链改为 `…then(runE19).then(runE20).then(runE21).then(finish)`。

---

## §四 清单落盘（实测）

| 清单 | 字节 | 说明 |
|---|---|---|
| `.ecclaw-fingerprint/main.json` | 23,962 | E20 既有（未变） |
| `.ecclaw-fingerprint/preload.json` | 24,140 | E20 既有（未变） |
| `.ecclaw-fingerprint/renderer.json` | 25,838 | E20 既有（未变） |
| `.ecclaw-fingerprint/resources.json` | **73,605** | **E21 新增**：`kind: 'resources'`，**342 个资源文件**，资源指纹 `9eddbe0533d8c891219e5b72c211ed1e51d1d0d21cc4b421ff56f36a0d6f1587` |

源码指纹（本轮 `npx electron-vite build` 后）：`d8dd054106f3e0967120cefc3dbe053f4d492941e11ede53cb6f1b39421caf21`（131 个构建输入文件）；产物 main 1 + preload 2 + renderer 11 = 14 个。

---

## §五 实测证据

### 5.1 新工具自测

`node tools/out-consistency-check.cjs --selftest` ⇒ **PASS=55 / FAIL=0**（exit 0）。证据：`C:\Temp\ecclaw-verify\e21-self.out`。

新增 21 条覆盖：`RESOURCE_INPUTS` 定义 · 不在 `SOURCE_INPUTS` · 写清单 ok · 清单落盘 · 清单可解析且 `kind==='resources'` · 指纹 64 位 hex · 文件清单非空 · **node_modules 被纳入** · 一致⇒过 · 改 `mcp/host-server.mjs`⇒`resources-drift` 且点名内容已变 · 改 vendored `node_modules/.../package.json`⇒点名内容已变 · 加探针文件⇒点名新增 · 删 `icon.ico`⇒点名少了 · 清单缺失⇒`resources-manifest-missing` · 坏 JSON⇒当缺失 · CLI `--write --target=resources` exit 0 · CLI 默认检查干净 exit 0 · CLI 漂移 exit 1 且 stderr 点名 `resources-drift`（夹具均为自建临时目录，跑完自动清理）。

### 5.2 真实构建与正例

`npx electron-vite build` ⇒ **exit 0**（证据 `e21-build.out`）；`node tools/out-consistency-check.cjs` ⇒ **exit 0**（证据 `e21-consistent-final.out`）：

```
=== out/ 与工作树一致性检查 · root=F:\soft\00selfmade\ecclaw ===
源码指纹：d8dd054106f3e096…（131 个构建输入文件）
  main: 源码一致 · 产物一致（1 个产物文件）
  preload: 源码一致 · 产物一致（2 个产物文件）
  renderer: 源码一致 · 产物一致（11 个产物文件）
（无）
=== resources/ 与资源清单一致性检查 · root=F:\soft\00selfmade\ecclaw ===
资源指纹：9eddbe0533d8c891…（342 个资源文件）
（无）

OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。
```

### 5.3 负例（靶子全部是自造探针 / 临时改名，逐个还原）

| # | 场景 | 做法 | 结果 |
|---|---|---|---|
| A | **资源漂移** | 自造探针 `resources/__e21_probe.txt` | **exit 1**；`[resources-drift] resources`，清单=`9eddbe0533d8c891…` / 当前=`3c6834753136ed30…`（343 文件），点名「新增文件：resources/__e21_probe.txt」；证据 `e21-negative-drift.out` |
| B | **清单缺失** | 把 `.ecclaw-fingerprint/resources.json` 改名移开 | **exit 1**；`resources-manifest-missing`「缺少资源一致性清单（.ecclaw-fingerprint/resources.json）—— resources/ 未经当前构建流程登记」；改名回来后复原并复检；证据 `e21-negative-missing.out` |
| C | **复位后复检** | 探针用顶层 `rm --` 回收站删除，清单复原 | **exit 0**（回到 5.2 正例状态，342 文件）；证据 `e21-consistent-final.out` |

### 5.4 出包实弹拦截

在探针文件存在态跑 `node tools/build-win-package.cjs`（证据 `e21-packprobe.out`）：

- 第 0 步残留自检通过、第 0.5 步 out 一致性通过、**第 0.6 步资源一致性拦下**；
- **exit 1**；stdout 点名 `[resources-drift] resources：resources/ 与资源清单不符（清单=9eddbe0533d8c891… 当前=3c6834753136ed30…）` + 「新增文件：resources/__e21_probe.txt」；stderr「出包前资源一致性检查未通过：发现 1 项问题，已中止打包。」；
- **staging 未被触碰**：前后均为 **45,391 文件**、最新 mtime 同为 `2026-12-24T04:32:56.3899067Z` ⇒ 拦在 staging 重建之前、零副作用。

---

## §六 门禁与基线（铁律 23）

| 自测 / 门禁 | 原基线 | 新基线 | 增量 | 理由 |
|---|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | 1507 / 0（WARN 3） | **1520 / 0**（WARN 3） | **+13** | E21 断言块 13 条（见 §3.4；含出包接线与构建写清单两条防拆断言） |
| `node tools/out-consistency-check.cjs --selftest`（E20 新工具，本轮扩展） | 34 / 0 | **55 / 0** | **+21** | E21 新增资源清单检查断言 21 条（含 node_modules 纳入与漂移点名 2 条） |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 本环未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC 改动（本轮实测 `resources/mcp/host-server.mjs` 声明计数 = 27，该文件一字未动） |

已在 `docs/relay/c46-gate-baseline.md` **§五十** 登记（基线值 + 变更来源），符合铁律 23。

**未做「实仓一致性」断言**：干净克隆里既没有 `out/` 也没有 `.ecclaw-fingerprint/`，直接断言会假红 ⇒ 由「工具自测 55 条 + 出包实弹拦截」覆盖，**不写进电商族门禁**。

**未跑 L1 全量**：本轮未改任何 GUI 套件、未改共享契约（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）⇒ 未达触发条件。

---

## §七 改动清单（写集）

| 文件 | 动作 | 字节 | sha256 |
|---|---|---|---|
| `tools/out-consistency-check.cjs` | 改（扩展） | 31,970 | `C58B2F85DD5F37F31FD808484DDC9658EAE12317F6B1333B2D76B1C8F97EC354` |
| `electron.vite.config.ts` | 改 | 2,833 | `2E472E2C0DD318B26769774FDEFF062C67C66E91C740291477F878477B1AD67D` |
| `tools/build-win-package.cjs` | 改 | 13,722 | `4B52DA85BFFD9F4B0FFBF0B86BEEA2955912BDB0B4A840EA14AAE51A117F8E80` |
| `tools/ecommerce-selftest.cjs` | 改 | 145,284 | `C9ED6948B34F4363B8D8CB04B4BFC2E532FD18115F66973AA9A953B3CA9BABE0` |

另有三份文档同批入库：`docs/ecommerce-integration/ec-21-resources-consistency-guard.md`（本文件，**新增**）· `docs/relay/c46-gate-baseline.md`（§五十）· `README.md`（§5.234 + L269 索引行）· `task.md`（第二百四十二阶段）。

**零产品代码改动**：`src/**` / `electron/**` / `resources/**` **一字未动** · 零新增 npm 依赖 · `electron-builder.yml` 一字未动 · `package.json` 未动（`pnpm dist` 本就是 `electron-vite build && node tools/build-win-package.cjs`，构建在前 ⇒ 资源清单自然新鲜）。

交接 `handoff-ecclaw-ecommerce-e21-2026-12-24.md`（仓库根，gitignored **不入库**）；接力 prompt 会话内直出，**不落盘**。

**入库回执**：本轮 3 个 commit —— `34f18ed` 闸门与报告入库（6 文件）· `f100719` 台账（README + task.md，2 文件）· 本回执 hash 回填（3 文件）；`origin/main` **ahead 29 / behind 0，仍未 push**。

---

## §八 诚实清单

1. **已入库 / 未 push**：本轮文件按用户逐文件点名授权入库（3 个 commit）；`origin/main` 仍 ahead 29 / behind 0。push 属对外发布类不可逆动作，无授权不做。
2. **闸门只证明「`resources/` 树 == 构建时刻登记的资源清单」**，不证明「安装包里的资源 == 清单」——后者仍靠 E13 / E17 的干净克隆出包路线与出包后验收 `mustHave` 清单；「安装包 ↔ 清单」机器比对未做（下一棒候选）。
3. **清单不进版本库** ⇒ 干净克隆里首次构建前必然 `resources-manifest-missing` ⇒ 出包流程必须先构建（`pnpm dist` 既有语义，未改）。
4. **构建插件 fail-open**：写清单失败只警告 ⇒ 极端情况下构建成功但无资源清单 ⇒ 出包那步以 `resources-manifest-missing` 拦下（不会漏检，但会「本该能出的包出不来」）。
5. **资源扫描口径**：只跳过 `.git`，因此 `resources/` 下全部 342 文件（含 vendored `node_modules`）都进清单；初版 146 文件的漏检在本轮已修复并补 2 条回归断言。
6. **未跑真站套件**（`phase3s` / `phase3q`），未触碰 `F:\soft` 下真实 Office/PDF 档。
7. **未跑 L1 全量回归**（未达触发条件）。
8. **本轮唯一破坏性动作** = 自造探针 `resources/__e21_probe.txt`（已回收站删除，复检 exit 0）与 `.ecclaw-fingerprint/resources.json` 临时改名（已复原）；`release/staging` 未被触碰（前后同 45,391 文件 / mtime `2026-12-24T04:32:56.3899067Z`）。
9. **未读别的项目的交接卡**（共享路径 `maintenance\task-state\LATEST.md` 属别的项目，按用户纪律不读），全部结论只写进本仓库 `docs/` 与 `task.md`。
10. **本轮未出包**，`release\dist` 仍是 E12 期历史包；未跑 `pnpm dist` 端到端。
11. **`out/main/index.js`** = **1,028,262 B / `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00`**，与 E18/E20 记录同哈希 ⇒ 本轮构建口径未改产物字节（资源清单在仓库根、不进产物树）。

---

## §九 下一棒建议

1. **出包链加一条「安装包 ↔ 清单」比对**：现在 `out/` 清单与 `resources.json` 证明的是「出包输入与工作树/构建时刻一致」，**没有**证明「装出来的 exe 里就是这份 `out/` 与 `resources/`」。E13/E17 干净克隆路线覆盖了这一点但没有机器闸门；可考虑在出包后对 `win-unpacked/resources/app` 逐文件核对或把 `resources.json` 摘要随包落一份回执。
2. **`pnpm dist` 端到端实跑**（分钟级）：验证「构建插件写资源清单 → 第 0.6 步通过 → 真实出包」的完整链路；本轮为控制时间未跑。
3. **E19/E20 余项**：E19 交接卡 §七 其余待办（如有仍有效项）排进下一棒；`electron-builder.yml` 的 `resources/` 来源是否进一步钉死为「已核对目录」可评估（E21 的清单已覆盖主要风险）。
4. **L1 全量回归**：直到有改动落进 GUI 套件或共享契约时再触发（当前未达条件）。

---

*本报告所有数字均来自本轮盘上实测；文件字节数、sha256、门禁计数、清单字节与指纹均可按 §四 / §七 复核。*

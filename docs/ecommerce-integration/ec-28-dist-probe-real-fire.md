# 电商工具箱整合 · E28 批次报告（带探针真实出包实弹：`resources/` 来源钉死闸门的负例 / 正例 / 还原）

> 本轮是**顺延批次 E28**，承接 E27 交接卡 §七 第 1 条（E27 报告 §七 第 1 条同指）「**带探针真实出包实弹（E26 遗留，分钟级）**」。**不新增产品功能**（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` 零改动、零新增 npm 依赖、宿主 MCP 工具数恒 **27**），只把 E26 诚实清单第 2 条的唯一空白（「`resources/` 根下新增探针不会进包」未用真实 electron-builder 重跑证明」）用**真实 `pnpm dist` 出包**补齐：**负例**（未登记顶层条目 ⇒ 第 0.7 步 fail-closed 拦下、零副作用）+ **正例**（探针落在已登记目录内 ⇒ 照常进包）+ **还原**（移除探针 ⇒ 重出干净包）。

---

## 一、背景（为什么要做这一批）

- E26 把 `electron-builder.yml` 的 `files:` 从 `resources/**/*` 整棵通配**收窄为 8 条显式顶层条目**（6 目录 + 2 图标），并在出包脚本加第 **0.7 步** `checkResourcesSourcePinning` fail-closed 闸门。
- E26 报告 §八 第 2 条明写：负例**只由 `evaluateResourcesSourcePinning` 的模拟 / 单测覆盖，未用真实 electron-builder 重跑证明**；真实 `pnpm dist` 只证明「收窄后包仍完整」。这就是 E26 遗留、E27 交接卡 §七 第 1 条点名的**唯一空白**。
- E27 完成了 E26 新包的**真机装机验收**（卸旧装 → 静默装 → 安装件引擎 OCR → 清单核对 → 7 页签冒烟 → Step G 资源钉死核对全绿），证明的是「**包内容对**」；但它**没有动过出包链路本身** —— 「闸门真会拦」仍无实弹证据。
- 本轮目标：用真实 `pnpm dist` 跑三段实弹，把这条空白补齐。

---

## 二、本轮目标（已完成）

| # | 目标 | 判定 | 关键证据 |
|---|---|---|---|
| 1 | **负例实弹**：在 `resources/` 根放**未登记顶层文件** → 真跑 `pnpm dist` | ✅ | `DIST_EXIT=1`；0.7 步点名 `resources/e28-probe-unregistered.json` 未被正包含也未显式排除 → 中止出包 |
| 2 | 证明拦下来的是**钉死闸门本身**（不是前序闸门误伤） | ✅ | 同一日志里第 0 步（残留）/ 0.5 步（out 一致）/ 0.6 步（资源一致，343 文件含探针）**全部通过**，0.7 步才拦 |
| 3 | 证明拦截是**零副作用**（拦在 staging 重建之前） | ✅ | setup.exe ACC942B0632F9A22671A3EDC10B7FEAADD47A187712A4FDFED522E261B00BC1C（size/mtime 逐值未变）· staging mtime 12/25/2026 01:09:54 未变 · win-unpacked mtime 12/25/2026 01:13:23 未变 · `out/main/index.js` E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00 未变 |
| 4 | **第二道闸门**（仓内电商族门禁）同样拦得住 | ✅ | 探针在位时 `ecommerce-selftest` ⇒ **PASS 1570 / FAIL 4 / WARN 3**，4 条红点全部点名该探针 |
| 5 | **正例实弹**：探针移到**已登记目录内**（`resources/canvas/`）→ 真跑 `pnpm dist` | ✅ | `DIST_EXIT=0`；0.7 步**放行**；探针出现在 `win-unpacked\resources\app\resources\canvas\` 且与仓库 SHA 相同；`--pack-app` exit 0 · `--setup-exe` exit 0（清单含探针 ⇒ 通过即证明探针真在包里） |
| 6 | **还原**：移除探针 → 再跑 `pnpm dist` | ✅ | `DIST_EXIT=0`；新包 323666756 B / sha256 `1EEC6D7C8FCC14735AC4182E6853B4B04D282642C33F879A1F8FA2FC3BDBDFBC`；`win-unpacked` 内探针**0 个**；`--pack-app` exit 0 · `--setup-exe` exit 0 |
| 7 | 门禁恒等（零源码改动自证） | ✅ | `out-consistency-check --selftest` **PASS=99 FAIL=0 WARN=** · `run-gui-suites-selftest` **PASS=219 FAIL=0 WARN=** · `ecommerce-selftest` **PASS=1574 FAIL=0 WARN=3** —— 与 E26/E27 终值逐值一致 |

**结论一句话**：E26 留下的「闸门只跑过模拟、没跑过真实出包」这个空白，本轮用**真实 `pnpm dist`** 补上了 —— 未登记的顶层条目**真被拦下**（exit 1、零副作用），已登记目录里的内容**照常进包**，移除探针后**重出干净包**。

---

## 三、验收链与口径（为什么实弹要这样设计）

### 3.1 先读码：两道闸门的先后顺序决定了实弹怎么摆探针

| 步 | 检查 | 判据来源 | 探针摆位的后果 |
|---|---|---|---|
| 0 | 源码残留（`pre-package-check`） | 源码目录 side-emit `.js` | 与探针无关 |
| 0.5 | `out/` 与工作树一致 | `.ecclaw-fingerprint/{main,preload,renderer}.json` | 与探针无关 |
| 0.6 | `resources/` 与资源清单一致 | `.ecclaw-fingerprint/resources.json`（**构建插件 main target `closeBundle` 时写，含 `resources/` 下全部文件**） | **探针必须在构建之前就位**——否则 0.6 会先报 `resources-drift` 拦下，证明的就不是 0.7 了 |
| **0.7** | **`resources/` 来源钉死** | `electron-builder.yml` 的 `files:` 顶层块 + `resources/` 真实顶层条目 | 顶层新文件/新目录**未被正包含也未被 `!resources/<条目>/**` 整条排除** ⇒ `resources-top-level-uncovered` ⇒ **exit 1** |

⇒ 本轮实弹的关键设计：**探针先落盘、再跑 `pnpm dist`**（`pnpm dist` = `electron-vite build && node tools/build-win-package.cjs`，构建在前 ⇒ 资源清单会把探针登记进去 ⇒ 0.6 放行 ⇒ 0.7 才是那个真正拦人的闸门）。这一点本轮**已实测坐实**（见 §4.2 的 0.6 通过记录与 343 文件）。

### 3.2 三段实弹

1. **负例**：`resources/e28-probe-unregistered.json`（顶层未登记**文件**）→ 真跑 `pnpm dist` ⇒ 期望 exit 1 + 点名 + 零副作用。
2. **正例**：探针移到 `resources/canvas/e28-probe-inside.json`（**已登记目录内部** ⇒ 不新增顶层条目）→ 真跑 `pnpm dist` ⇒ 期望 exit 0 + 探针真的进了包。
3. **还原**：删掉探针 → 再跑 `pnpm dist` ⇒ 期望 exit 0 + 干净包（不得残留探针）。

### 3.3 红线（本轮全守）

- **零产品代码改动**：`src/**` / `electron/**` / `resources/**`（除临时探针，事后清零）/ `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动。
- 零新增 npm 依赖；宿主 MCP 工具数恒 **27**；不跑真站套件（`phase3s` / `phase3q`）。
- 探针 / 驱动 / 证据只写 `C:\Temp\ecclaw-verify\`；打包产物只留项目内 `release\`（铁律 24）。
- 禁 `git add -A` / `git add .`，逐文件点名提交；**未 push**；`handoff-*.md` 不入库；接力 prompt 会话内直出、不落盘。
- 零断言变更 ⇒ 按铁律 23 **不在 `docs/relay/c46-gate-baseline.md` 加节**。

---

## 四、证据（逐项实测数字）

### 4.1 出包前基线（`C:\Temp\ecclaw-verify\e28-baseline.json`）

| 项 | 实测值 |
|---|---|
| `release\dist\ecclaw-0.2.0-setup.exe` | 323666717 B / sha256 `ACC942B0632F9A22671A3EDC10B7FEAADD47A187712A4FDFED522E261B00BC1C` / mtime 12/25/2026 01:15:14 |
| `release\staging` | 45391 文件 / mtime 12/25/2026 01:09:54 |
| `release\dist\win-unpacked` | 26377 文件 / mtime 12/25/2026 01:13:23 |
| `out\main\index.js` | 1028262 B / sha256 `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00` |
| `.ecclaw-fingerprint\resources.json` | 342 文件 / 指纹 `9eddbe0533d8c891219e5b72c211ed1e51d1d0d21cc4b421ff56f36a0d6f1587` |
| `resources/` 顶层条目 | automation-scripts, canvas, ecommerce, icon.ico, icon.png, mcp, platform-packages, skills（8 条，与 `electron-builder.yml` 显式条目一一对应） |
| git | HEAD `4736f72` · 工作树干净 · `origin/main` ahead 47 / behind 0 |

### 4.2 负例实弹（未登记顶层条目 ⇒ 真跑 `pnpm dist`）

| 项 | 实测值 |
|---|---|
| 探针 | `resources\e28-probe-unregistered.json`（顶层未登记文件，内容含 `e28=negative-probe` 标记） |
| 命令 | `pnpm dist`（= `electron-vite build && node tools/build-win-package.cjs`） |
| **退出码** | **1** |
| 第 0 步（残留） | ✅ 通过（「（无）」） |
| 第 0.5 步（out 一致） | ✅ 通过（main / preload / renderer 源码与产物均一致） |
| 第 0.6 步（资源一致） | ✅ **通过** —— 资源指纹 `76ad76189bfdba1dd744ca5a28cab27dfb028b94468b3dd99e8ce1b8e93615b1`，**343 个资源文件（含探针）**，无问题 ⇒ 证明构建阶段已把探针登记进资源清单，0.6 不是拦人的那个 |
| **第 0.7 步（来源钉死）** | ❌ **拦下** —— `resources-top-level-uncovered`：`resources/e28-probe-unregistered.json` 未被 electron-builder files 正包含，也未显式排除 —— 请登记或排除 |
| 拦下位置 | staging 重建**之前** ⇒ 零副作用 |
| **零副作用核对** | setup.exe 323666717 B / `ACC942B0632F9A22671A3EDC10B7FEAADD47A187712A4FDFED522E261B00BC1C` / mtime 12/25/2026 01:15:14（**逐值未变**）· staging mtime 12/25/2026 01:09:54（**未变**）· win-unpacked mtime 12/25/2026 01:13:23（**未变**）· `out/main/index.js` 1028262 B / `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00`（**未变**） |
| 证据 | `e28-dist-negative.log`（整段出包日志）· `e28-dist-negative.exit` · `e28-baseline.json` |

### 4.3 正例实弹（探针落在已登记目录内 ⇒ 照常进包）

| 项 | 实测值 |
|---|---|
| 探针 | `resources\canvas\e28-probe-inside.json`（`canvas` 已登记 ⇒ 顶层条目集合不变） |
| 命令 | `pnpm dist` |
| **退出码** | **0** |
| 第 0.7 步 | **放行**（日志中「来源钉死检查未通过」**未出现** = `False`） |
| 探针是否进包 | `win-unpacked\resources\app\resources\canvas\e28-probe-inside.json` 存在 = **True**，与仓库 SHA 相同 = **True** |
| `--pack-app` 复核 | exit **0**（清单含探针 ⇒ 通过即证明 `win-unpacked` 里有它） |
| `--setup-exe` 复核 | exit **0**（解包 `$PLUGINSDIR\app-64.zip` 后逐文件比对 ⇒ 通过即证明**安装包载荷里**有它） |
| 该次产物 | 323667075 B / sha256 `DF3CB074987C95D52D8CDA084ADE4E9EC1CBC2E572D30DEF6BF2AB1ABE3B068D` / mtime 12/25/2026 08:48:23 |
| 证据 | `e28-dist-positive.log` · `e28-positive-pack-app.out` · `e28-positive-setup.out` · `e28-realfire-summary.json` |

### 4.4 还原：重出干净包（移除探针后）

| 项 | 实测值 |
|---|---|
| 命令 | `pnpm dist` |
| **退出码** | **0** |
| **最终产物** | `release\dist\ecclaw-0.2.0-setup.exe` 323666756 B / sha256 `1EEC6D7C8FCC14735AC4182E6853B4B04D282642C33F879A1F8FA2FC3BDBDFBC` / mtime 12/25/2026 09:05:56 |
| 探针残留 | `win-unpacked\resources\app\resources` 下 `e28-probe*` 命中 **0 个**（期望 0） |
| `resources/` 顶层 | automation-scripts, canvas, ecommerce, icon.ico, icon.png, mcp, platform-packages, skills（8 条，与基线同） |
| `out/main/index.js` | 1028262 B / sha256 `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00`（与基线**同哈希** ⇒ 构建可复现） |
| 资源清单 | 342 文件 / 指纹 `9eddbe0533d8c891219e5b72c211ed1e51d1d0d21cc4b421ff56f36a0d6f1587`（与基线 342 文件同量级；指纹随探针进出而变，**还原后与基线一致** = True） |
| `--pack-app` 复核 | exit **0** |
| `--setup-exe` 复核 | exit **0** |
| 证据 | `e28-dist-restore.log` · `e28-restore-pack-app.out` · `e28-restore-setup.out` · `e28-realfire-summary.json` |

### 4.5 第二道闸门：探针在位时的仓内电商族门禁

| 项 | 实测值 |
|---|---|
| 命令 | `node tools/ecommerce-selftest.cjs`（探针**在位**时跑） |
| 结果 | **PASS 1570 / FAIL 4 / WARN 3**，退出码 **1** |
| 红点（全部点名该探针） | `e26.repo_pinning_ok` · `e26.repo_top_level_expected`（实际顶层含 `e28-probe-unregistered.json`）· `e26.uncovered_simulated_detected` · `e26.excluded_whole_allowed` |
| 含义 | 出包链路（0.7 步）与仓内门禁（`e26.*` 断言块）**两道独立闸门同时拦得住同一个未登记顶层条目** |
| 证据 | `e28-ecom-probe.out` |

### 4.6 收口门禁（探针移除后复跑）

| 门禁 | 实测值 | 与 E26/E27 终值 |
|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | **PASS=99 FAIL=0 WARN=**（exit 0） | 恒等 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS=219 FAIL=0 WARN=**（exit 0） | 恒等 |
| `node tools/ecommerce-selftest.cjs` | **PASS=1574 FAIL=0 WARN=3**（exit 0） | 恒等 |

⇒ 零源码改动自证 ⇒ 按铁律 23 **不在 `docs/relay/c46-gate-baseline.md` 加节**。证据 `e28-base-out.out` / `e28-base-gui.out` / `e28-base-ecom.out`。

---

## 五、结论

### 5.1 E26 诚实清单第 2 条的唯一空白已闭合

E26 把 `resources/` 来源钉死做成机器闸门，但当时**只跑过模拟**：不能证明「真实出包链路真会拦」。本轮用真实 `pnpm dist` 实弹补齐，三段结论逐条可复现：

- **会拦**：未登记的顶层文件 ⇒ 第 0.7 步 `resources-top-level-uncovered` ⇒ **exit 1**，且前序 0 / 0.5 / 0.6 三步全部通过 ⇒ 拦人的确是钉死闸门本身；拦截点在 staging 重建之前 ⇒ **产物零副作用**（setup.exe / staging / win-unpacked / `out/` 全部逐值未变）。
- **不误伤**：已登记目录内的文件 ⇒ 闸门放行 ⇒ 真实出包后探针出现在 `win-unpacked` 与 **setup.exe 载荷**里（两处清单复核 exit 0，清单含探针 ⇒ 通过即等于「探针在包里」）。
- **能还原**：移除探针重出包 ⇒ exit 0、干净包、探针残留 0、`out/main/index.js` 与基线同哈希。

⇒ 「`files:` 收窄后，`resources/` 根下新增条目**既不会静默进包，也不会被整棵放行漏检**」这一条，从**配置层 + 模拟层**升级为**真实出包链路层**的实弹结论。

### 5.2 与 E26 / E27 的对照

| 项 | E26 | E27 | **E28** |
|---|---|---|---|
| `pnpm dist` 端到端 | exit 0（约 13 分 5 秒） | 未重跑（用 E26 的包） | **负例 exit 1（拦下）· 正例 exit 0 · 还原 exit 0** |
| 钉死闸门 0.7 | 静默放行（配了闸门但没触发过） | 未触及 | **真被触发并拦下（负例）+ 真放行（正例）** |
| 仓内 `e26.*` 门禁 | 全绿 | 全绿 | **探针在位时 4 条红点（点名探针）→ 移除后恢复全绿** |
| 安装包 | 新包 323,666,717 B / `ACC942B0…` | 真机装机验收全绿（对应 `ACC942B0…`） | **重出包 323666756 B / `1EEC6D7C8FCC14735AC4182E6853B4B04D282642C33F879A1F8FA2FC3BDBDFBC`；E26 装机验收过的 `ACC942B0…` 已留档 `release\ecclaw-0.2.0-setup-e26.exe`** |

---

## 六、未验证 / 诚实清单

1. **已入库 / 未 push**：本轮按逐文件点名入库；`origin/main` 的 ahead 数见回执。push 属对外发布类不可逆动作，无授权不做。
2. **本轮重出的包未做真机装机验收**：E28 的 `release\dist\ecclaw-0.2.0-setup.exe` 是重出包（哈希与 E27 验收过的 `ACC942B0…` 不同，**字节不同**）；E27 的装机验收结论对应的是 `ACC942B0…` 那个包（已留档）。两者**源码同源**（`out/main/index.js` 与基线同哈希、清单口径逐文件一致），但**未对新哈希再做一次装机回归**。
3. **正例探针的「进包」证据止于清单口径**：`--pack-app` / `--setup-exe` 两处复核都是**对 `resources/app/{out,resources}`** 逐文件比对（清单口径 343 文件），未逐文件核对安装树全量 26,378 文件（其余为 Electron 运行时 / `node_modules`）。
4. **`e26.uncovered_simulated_detected` / `e26.excluded_whole_allowed` 两条断言对仓内实况敏感**：探针在位时它们会红（因为断言把「模拟未裁决集合」与实仓状态对照），移除探针后恢复 —— 这是断言设计使然，不是产品缺陷。
5. **机器级（`/allusers` / UAC）安装未验**（本机 `EnableLUA=0`）；**交互式 MUI 向导**未走；**逐页肉眼观感**未做。
6. **未跑 L1 全量回归**（零断言零套件变更 ⇒ 未达触发条件）；**未跑真站套件**（`phase3s` / `phase3q`）。
7. **安装包字节级差异未逐字节归因**：本轮重出包与 `ACC942B0…` 大小不同（NSIS 载荷内嵌时间戳等），未做逐字节差分。
8. **未读别的项目的交接卡** —— 全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## 七、下一棒建议（按优先级）

1. **新哈希包的真机装机复验**：用本轮重出的 `release\dist\ecclaw-0.2.0-setup.exe` 走 E27 同口径装机链（A–G 七步），把「E27 验收的是上一个哈希」这个缺口补上（约 15 分钟）。
2. **机器级（`/allusers` / UAC）安装验收**：本机 `EnableLUA=0`，需在启用 UAC 的机器或虚拟机上验（E24 / E26 / E27 交接卡同指）。
3. **L1 全量回归**：直到有改动落进 GUI 套件或共享契约时再触发。
4. **push**：仍待另行授权。

---

## 八、证据路径（全部在盘上，不入库）

| 路径 | 内容 |
|---|---|
| `C:\Temp\ecclaw-verify\e28-baseline.json` | 出包前基线快照（包 sha256 / staging / win-unpacked / `out/` / 资源清单 / 顶层条目） |
| `C:\Temp\ecclaw-verify\e28-probe-realfire.ps1` | **本轮新增**驱动脚本（负例归档在 `e28-dist-negative.log`；正例 + 还原 + 四处复核 + 汇总 JSON） |
| `C:\Temp\ecclaw-verify\e28-dist-negative.log` · `.exit` | **负例**真实 `pnpm dist` 整段日志与退出码 |
| `C:\Temp\ecclaw-verify\e28-dist-positive.log` | **正例**真实 `pnpm dist` 整段日志 |
| `C:\Temp\ecclaw-verify\e28-dist-restore.log` | **还原**真实 `pnpm dist` 整段日志 |
| `C:\Temp\ecclaw-verify\e28-positive-pack-app.out` · `e28-positive-setup.out` | 正例两处清单复核输出（exit 0） |
| `C:\Temp\ecclaw-verify\e28-restore-pack-app.out` · `e28-restore-setup.out` | 还原两处清单复核输出（exit 0） |
| `C:\Temp\ecclaw-verify\e28-ecom-probe.out` | 探针在位时的电商族门禁输出（PASS 1570 / FAIL 4 / WARN 3） |
| `C:\Temp\ecclaw-verify\e28-base-out.out` · `e28-base-gui.out` · `e28-base-ecom.out` | 收口门禁三项（恒等） |
| `C:\Temp\ecclaw-verify\e28-realfire-summary.json` | 三段实弹 + 四处复核的机器可读汇总 |

**权威台账**：`task.md` 第二百四十九阶段 · `README.md` §5.241 · 本报告。

---

## 九、本轮工具坑

1. **探针必须在构建之前就位**：`pnpm dist` 先跑 `electron-vite build`（构建插件在 main target `closeBundle` 写 `.ecclaw-fingerprint/resources.json`），探针若在构建之后才放，第 **0.6** 步会先报 `resources-drift` 拦下 —— 那样证明的就不是第 0.7 步了（本轮实测 0.6 在 343 文件含探针时通过）。
2. **`pnpm dist` 端到端约 13 分钟**（一次 `electron-vite build` + 一次 electron-builder/NSIS 出包）；负例因在 0.7 步就中止，几分钟内结束。后台跑 + 整体重定向看进度。
3. **`Get-ChildItem` 返回顺序不稳定** —— 比较 `resources/` 顶层条目清单必须先排序。
4. **重出包会覆盖 `release\dist` 里的安装包** —— 本轮先把 E27 装机验收过的那个包留档到 `release\ecclaw-0.2.0-setup-e26.exe`（铁律 24：留档在 `release\` 根）。
5. **`git status` 会看到探针文件（未跟踪）** —— 实弹结束必须删干净（`resources\e28-probe-unregistered.json` / `resources\canvas\e28-probe-inside.json`），否则会被误提交进包与仓库。
6. **仓库各台账文件当前是 LF 无 BOM**（`README.md` / `task.md` / `docs/**` 实测 `CRLF=0`），追加内容要保持 LF、用 `[IO.File]::AppendAllText(..., UTF8Encoding($false))`。
7. **`ecommerce-selftest` 有两条断言对仓内实况敏感**（`e26.uncovered_simulated_detected` / `e26.excluded_whole_allowed`）—— 探针在位时它们会红，移除探针后恢复，别误判成产品缺陷。

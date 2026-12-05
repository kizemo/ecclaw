# C28 · 环 3 —— 实测对拍（A/B 铁证 + 退出码回归修复 + 门禁全绿）

> 链：`relay-chain-20261205-090159` · 标签 `[1205-0901]` · 环 3/4（`relay-03of04`）· 会话 `6899d5d1-797a-4f9e-9457-42f023ad13fb` · 2026-12-05
> 计划文档：`docs/plan-relay-next25.md` §环 3 · 上一环产物：`docs/relay/stage-2-inventory.md`（环 2 实施，本环**实测对拍 + 修一个环 2 引入的回归**）
> 写集：本产物 + `docs/relay/stage-3-c27-inventory.md`（归档副本）+ `docs/relay/c28-stage3-append.json` / `c28-stage3-done.json`（台账 patch）+ `docs/relay/next-relay-prompt.txt` + `tools/relay-capture-encoding-selftest.ps1`（本环新增断言组 F2）
> 本环**唯一一处生产码改动**：`docs/relay/relay-spawn.ps1` 尾部 1 行 `$runExit = $LASTEXITCODE` → 4 行 ASCII 注释（§4）；其余写集＝断言 / 文档 / 台账，产品码零改动

---

## 0. 归档先行（C27 同名产物）

| 项 | 值 |
|---|---|
| C27 同名产物 | `docs/relay/stage-3-inventory.md`（C27 · 环 3「实测对拍」· 2026-12-05 00:44） |
| 归档副本 | `docs/relay/stage-3-c27-inventory.md`（**复制，不删原件**） |
| 链内四份归档 | 环 1 `stage-1-c27-inventory.md` · 环 2 `stage-2-c27-inventory.md` · 环 3 `stage-3-c27-inventory.md` ⇒ 环 4 收官时四份齐备 |

---

## 1. 宿主编码基线（两轮跑批实测，**宿主口径不同**）

| 轮次 | 宿主 | `[Console]::OutputEncoding` | 证据 |
|---|---|---|---|
| 首轮跑批 | 父进程 console 936 | `gb2312\|936` | `report-postfix.txt` 第 1–2 行 |
| 本轮同宿主复跑 | 父进程 console UTF-8 | `utf-8\|65001` | `report-prefix.txt` / `report-samehost.txt` 第 1–2 行 |

> **口径澄清（重要）**：旧捕获形态 `& exe 2>&1` 用**父进程 console 的输出编码**解码子进程字节 ⇒ 它的对错**依赖宿主码页**。
> 936 宿主下旧形态必 mojibake；UTF-8 宿主下旧形态恰好正确。
> 新形态（字节捕获 + 解码层）**与宿主码页无关**：两种宿主下都还原出原中文（§3 表 A / 表 B）。
> 本条口径已写进 `tools/relay-capture-encoding-selftest.ps1` 的 **C1 组**：它**显式把父进程输出编码设回 936** 再复现旧形态 ⇒ 把「936 宿主」这一历史口径**钉成不依赖宿主的确定性回归**。

---

## 2. 干跑装置（全部在 `C:/Temp/c28-stage3-probe/`，**红线：不删**）

| 文件 | 作用 |
|---|---|
| `FakeRuntime.cs` | 假运行时 C# 源码（纯 ASCII，中文用 `\u` 转义）：写 UTF-8 中文 + 哨兵 JSON `{"session_id":"11111111-2222-3333-4444-555555555555"}`，退出码取 `ECCLAW_FAKE_EXIT` |
| `build-fake.ps1` | 用 `powershell.exe` 5.1 的 `Add-Type -OutputAssembly` 编出 `bin/claude.exe`（真程序映像） |
| `run-scenarios.ps1` | 9 场景：新旧驱动 × 中文 / ASCII / 退出码 7 × pwsh / PS5.1；**假工作区 `ws-*`，不占锁、不真起链** |
| `run-scenarios-prefix.ps1` | 同上，但 `$newDriver` 指向**环 2 状态**副本（修复前）⇒ A/B 的另一半 |
| `run-scenarios-samehost.ps1` | 同上，当前驱动 ⇒ 与 prefix **同宿主同批次**复跑 |
| `run-gates.ps1` | 跑 6 个门禁 + 核对 8898 / 9223 端口 |
| `report-postfix.txt` / `report-prefix.txt` / `report-samehost.txt` | 三轮跑批报告（936 宿主 / 修复前 / 修复后同宿主） |
| `gates.txt` | 门禁结果快照 |
| 回滚副本 | `C:/Temp/c28-stage3-rollback/relay-spawn.ps1`（sha `106C2638…DE15C` ＝ **环 2 状态**＝修复前） · `C:/Temp/c28-stage2-rollback/relay-spawn.ps1`（sha `D78DAA12…B7455` ＝ **C27 原状**＝旧驱动对照组） |

---

## 3. A/B 铁证

### 3.1 表 A（936 宿主，`report-postfix.txt`）：新驱动还原中文，旧驱动 mojibake

| 场景 | 驱动 | driver_exit | out_bytes | out_sha256 | U+FFFD | 还原出原中文 |
|---|---|---|---|---|---|---|
| S1_new_zh | 当前驱动 | **0** | 129 | `0703E4FF…` | 0 | **✅ True** |
| S2_old_zh | C27 原状 | 0 | **144** | `FE0AA124…` | **0** | ❌ **False**（mojibake） |
| S3_new_ascii | 当前驱动 | 0 | 109 | `8DFBA6E7…` | 0 | n/a（ASCII 载荷） |
| S4_old_ascii | C27 原状 | 0 | 109 | `8DFBA6E7…` | 0 | n/a |
| S5_new_fail7 | 当前驱动 | **3** | 109 | `8DFBA6E7…` | 0 | n/a（`FAIL … exit=7`） |
| S6_old_fail7 | C27 原状 | 3 | 109 | `8DFBA6E7…` | 0 | n/a（`FAIL … exit=7`） |
| S7_new_shim_fail7 | 当前驱动（`.cmd` shim ⇒ R-C 回退路径） | 3 | 109 | `8DFBA6E7…` | 0 | n/a（`FAIL … exit=7`） |
| S8_new_zh_ps51 | 当前驱动（PS5.1 宿主） | 0 | 129 | `0703E4FF…` | 0 | **✅ True** |
| S9_old_zh_ps51 | C27 原状（PS5.1 宿主） | 0 | 144 | `FE0AA124…` | 0 | ❌ False（mojibake） |

**判据口径**：mojibake 的 **U+FFFD 计数恒为 0**（S2/S9 都是 0）⇒「含不含 U+FFFD」**没有鉴别力**；
唯一判据＝**能否逐字还原出原中文**（环 1 §双轴口径）。字节数差 129 → 144 只是表象，判据仍是还原。

### 3.2 表 B（UTF-8 宿主，同批次）：新旧输出内容一致，差别只在**旧形态的宿主依赖**

| 场景 | 驱动 | driver_exit | out_sha256 | 还原出原中文 | 说明 |
|---|---|---|---|---|---|
| H1_new_zh | 当前驱动 | **0** | `0703E4FF…` | ✅ True | 新形态在 UTF-8 宿主同样正确 |
| H2_old_zh | C27 原状 | 0 | `0703E4FF…` | ✅ True | **旧形态在 UTF-8 宿主恰好也正确**（⇒ 它的正确性依赖宿主码页） |
| H3_new_ascii / H4_old_ascii | 新 / 旧 | 0 / 0 | 两者同为 `8DFBA6E7…` | n/a | **ASCII 载荷新旧逐字节相同 ⇒ 修复零漂移** |
| H8_new_zh_ps51 / H9_old_zh_ps51 | 新 / 旧（PS5.1 宿主） | 0 / 0 | `0703E4FF…` / `0703E4FF…` | ✅ / ✅ | PS5.1 宿主下旧形态也正确（同上） |

⇒ 结论：**新形态＝宿主无关**（936 与 UTF-8 两种宿主都还原出原中文）；**旧形态＝宿主相关**（936 宿主 mojibake，UTF-8 宿主侥幸正确）。

### 3.3 表 C：退出码回归的前后对照（同宿主、同批次、同装置）

| 场景 | 驱动 | 运行时真实退出码 | driver_exit | 驱动 FAIL 行 |
|---|---|---|---|---|
| P1_pre_zh | 环 2 状态（**修复前**） | 0（成功） | **3** ❌ | `FAIL reason=runtime_run_failed exe=claude exit=`（**码为空**） |
| P3_pre_ascii | 环 2 状态（修复前） | 0（成功） | **3** ❌ | `FAIL reason=runtime_run_failed exe=claude exit=` |
| P5_pre_fail7 | 环 2 状态（修复前） | 7 | 3 ✅ | `FAIL reason=runtime_run_failed exe=claude exit=`（**码丢了**） |
| P7_pre_shim_fail7 | 环 2 状态（修复前） | 7 | 3 ✅ | `FAIL reason=runtime_run_failed exe=claude exit=7`（`.cmd` 路径留下真码） |
| P8_pre_zh_ps51 | 环 2 状态（修复前） | 0（成功） | **0** ✅ | 无 FAIL 行（PS5.1 宿主下残留值恰好是 0） |
| H1_new_zh | 当前驱动（**修复后**） | 0 | **0** ✅ | 无 FAIL 行 |
| H3_new_ascii | 当前驱动 | 0 | **0** ✅ | 无 FAIL 行 |
| H5_new_fail7 | 当前驱动 | 7 | **3** ✅ | `FAIL reason=runtime_run_failed exe=claude exit=7`（码在） |
| H7_new_shim_fail7 | 当前驱动 | 7 | 3 ✅ | `FAIL reason=runtime_run_failed exe=claude exit=7` |
| H8_new_zh_ps51 | 当前驱动（PS5.1 宿主） | 0 | **0** ✅ | 无 FAIL 行 |

---

## 4. 本环发现的缺陷：退出码被陈旧 `$LASTEXITCODE` 覆盖（**环 2 引入的回归**）

### 4.1 症状

环 2 把驱动的运行时捕获从「PowerShell 原生管道」改成「.NET Process 字节捕获」，但**驱动尾部原有的 1 行 `$runExit = $LASTEXITCODE` 被留着**（环 1 曾把它列为「兼容面逐字不变」）。
字节捕获路径**不设置 `$LASTEXITCODE`** ⇒ 该行读到的是一个**与运行时无关的残留值**，并**覆盖**了捕获里拿到的真实退出码：

* 成功被判失败（P1 / P3：`driver_exit=3` + `FAIL reason=runtime_run_failed exe=claude exit=`）；
* 失败分支丢失退出码（P5：`exit=` 为空；只有走 `.cmd` shim 的 P7 因为另一次原生调用恰好留下 7 才正确）；
* **同一个驱动、同一份载荷，pwsh 宿主判 FAIL、PS5.1 宿主判 OK（P1 vs P8）** ⇒ 当时的判决根本不是运行时的判决。

### 4.2 根因与裁定

根因＝**判据取自错误的数据源**（残留的 `$LASTEXITCODE`），而不是**被捕获的真实退出码**。
裁定：**以捕获为准**。理由链：① 判据必须来自运行时本身；② 字节捕获已经把退出码带回来了（`$runtimeCapture.ExitCode`）；③ 保留一次 `$LASTEXITCODE` 读取**仅作为回退分支**（旧形态路径），不删能力、不改兼容面语义。

### 4.3 修复（唯一一处生产码改动）

`docs/relay/relay-spawn.ps1` 尾部：删除 1 行 `$runExit = $LASTEXITCODE`，替换为 4 行 ASCII 注释（C28：退出码来自捕获；`$LASTEXITCODE` 只留在回退分支内）。
回退分支内的 `$runExit = $LASTEXITCODE` **保留** ⇒ 该字面量在文件里**仍只出现一次**（F1 组断言）。

| 项 | 值 |
|---|---|
| 修复前（环 2 状态）sha256 | `106C26383408CE2678CD06B2B4DB48FA7F338762A471C4476547028EE54DE15C`（副本 `C:/Temp/c28-stage3-rollback/relay-spawn.ps1`） |
| 修复后（当前）sha256 | `245E7B1629AE0889EC6CBDF645423A71E5E02E8B53BDF4DC844C198C17F5E8A5` |
| 字节纪律 | 38794 B · CR = **0** · 非 ASCII = **0** · **无 BOM** |
| `git diff --numstat` | `docs/relay/relay-spawn.ps1` = **+200 / −5**（其中 −5 ＝ 1 行旧码 + 4 行注释位） |

### 4.4 复测结论

修复后（P/H 同宿主对照）：成功 ⇒ `driver_exit=0` 无 FAIL；失败 ⇒ `driver_exit=3` 且 FAIL 行带真码 `exit=7`；ASCII 载荷新旧输出文件 **sha256 逐字相同**（零漂移）。

### 4.5 诚实说明（未观测到的部分）

本轮**没有**观测到「真实失败被伪装成成功」——观测到的是反向的「成功被判失败」+「失败码丢失」。
但判据依赖了一个与运行时无关的残留值（P1 与 P8 的结论相反即证据），因此**不接受**该写法；修复后判据只来自捕获，与残留值无关。

---

## 5. 门禁（本环亲跑，全绿）

| 门禁 | 判据 | 本环实测 | 结论 |
|---|---|---|---|
| `node tools/relay-capture-encoding-selftest.cjs` | 0 FAIL | **PASS 40 / FAIL 0**（E1–E7） | ✅ |
| `pwsh -File tools/relay-capture-encoding-selftest.ps1` | 0 FAIL | **PASS 42 / FAIL 0**（A1–D2 / F1 / F2） | ✅ |
| `node tools/ps-decode-selftest.cjs` | ≥ 34 / 0 | **PASS 34 / FAIL 0** | ✅ 恰等于基线（未被顶高） |
| `node tools/fixture-guard.cjs --selftest` | ≥ 52 / 0 | **PASS 52 / FAIL 0** | ✅ 恰等于基线 |
| `node tools/regress-diff-selftest.cjs` | 185 / 0 | **PASS 185 / FAIL 0** | ✅ 恰等于基线 |
| `node tools/run-gui-suites-selftest.cjs` | 162 / 0 | **PASS 162 / FAIL 0** | ✅ 恰等于基线 |
| `pnpm typecheck` | RC0 | **RC0** | ✅ |
| `pnpm build` | RC0 | **RC0**（ssr 40 / preload 3 / client 63 模块） | ✅ |
| MCP 运行时工具数 | 27 | **27**（`resources/mcp/host-server.mjs` 工具定义计数） | ✅ 未变 |
| 全量 L1 | **不跑**（改动只落在 `docs/relay/**` + `tools/**`） | 未跑 ⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 ≈3272/0/4 | ✅ 按计划执行 |
| 端口占用 | 不得留残留 | **8898 listeners = 0**、**9223 listeners = 0** | ✅ 未碰 9223；8898 本机**无在位夹具**（如实登记，非本环造成） |

---

## 6. 新增断言组 F2（端到端守卫）的实现演进与诚实说明

F2 组＝**用真程序映像跑一遍驱动**（干跑：假工作区、不占锁、不真起链），守三件事：
① 成功 ⇒ `driver_exit=0`；② 失败 ⇒ `driver_exit=3` 且 FAIL 行带真码；③ 输出文件里中文**逐字**还原。

| 版本 | 假运行时 | 结果 |
|---|---|---|
| v1（环 3 初稿） | `whoami.exe` 副本 | ❌ **不成立**：驱动固定传 `--output-format json …`，`whoami.exe` 拒绝未知参数 ⇒ 退出 1、输出 1 字节 ⇒ 失败原因与被测行为无关 |
| v2（**采用**） | 用 .NET Framework 的 `csc.exe` 现编一个真 exe（`C:/Temp/c28-stage3-selftest/fake-runtime.cs` ⇒ `bin/claude.exe`） | ✅ 成立：中文逐字还原 + 退出码 0/7 两态都对 |

v2 的两个实现要点：① `csc` 把 `/` 当选项前缀 ⇒ 路径参数必须传**反斜杠**；② 期望中文在 `.ps1` 里用**码位拼装**（`[char]0x4E2D` …）⇒ **该 `.ps1` 保持纯 ASCII**（实测 CR=0 / 非 ASCII=0 / 无 BOM）。
假 exe 通过 **PATH 前置**解析（`Get-Command claude` 确认命中 `C:/Temp/c28-stage3-selftest/bin/claude.exe`），**不误伤本机真 claude**；PATH 与两个环境变量在 `finally` 里还原。

---

## 7. 写集边界核对

| 项 | 值 |
|---|---|
| 已跟踪改动 | `docs/PS-ENCODING-SOP.md`（+63/−0，**append-only**）· `docs/relay/relay-spawn.ps1`（+200/−5）· `docs/relay/stage-1-inventory.md` · `docs/relay/stage-2-inventory.md`（C27 同名产物归档后重写）· `tools/suites/phase89-e2e.cjs`（+7/−3，缺陷卡 A） |
| 本环新增 | `tools/relay-capture-encoding-selftest.ps1`（F2 组落地）· `docs/relay/stage-3-inventory.md`（本产物）· `docs/relay/stage-3-c27-inventory.md`（归档副本）· 台账 patch ×2 · `docs/relay/next-relay-prompt.txt` |
| 产品码 | **零改动**（`electron/**`、`src/**`、`resources/**`、`package.json` 均不在 diff 内） |
| 依赖 | **零新增**（只用 node 内置 + 仓内 `tools/lib/ps-decode.cjs`） |
| 遗留未跟踪文件 | `electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` ＝ **本链之前的遗留**，非本环产生，不动 |
| git 写 | **未执行**（commit / push / tag 属人工验收点） |

---

## 8. 环 4（收官环）必交付

1. **四份归档齐备核对**：`stage-1-c27-inventory.md` / `stage-2-c27-inventory.md` / `stage-3-c27-inventory.md` / `stage-4-c27-inventory.md`，逐份 sha256 登记。
2. **门禁复跑**（§5 六套 + typecheck + build）⇒ 数字须与本环一致（40/0、42/0、34/0、52/0、185/0、162/0）。
3. **`docs/PS-ENCODING-SOP.md` append-only 复核**：确认 §7 只追加、既有段未改（`git diff` 应为纯新增）。
4. **产物**：`docs/relay/stage-4-inventory.md`（链收官总账）+ `docs/relay/stage-4-c27-inventory.md`（C27 同名产物归档副本）。
5. **台账**：`c28-stage4-append.json` + `c28-stage4-done.json`（`stage_done` + `bump_current_stage` ⇒ `current_stage=5 > max_stages=4` ⇒ `status="done"`、`next_session_id` 置空、**释放锁**）。
6. **链终态**：`docs/relay.json` `status="done"`；`relay-lock.ps1 -Action release`；不得自行加长 `max_stages`。
7. **不做**：不真起第二条链、不跑全量 L1、不执行任何 git 写。

---

## 9. 交接 prompt 的偏离登记（末环语义）

`docs/relay/next-relay-prompt.txt` 按模板改写为环 4 版本，其中**除模板列明的 5 处**（`RELAY_STAGE` / `RELAY_LINK` / `RELAY_ARTIFACT` / `RELAY_SESSION_ID` / 短语「relay stage 3」→「relay stage 4」）之外，另有 **3 处按末环语义改动**，逐条登记如下：

| # | 位置 | 改动 | 理由 |
|---|---|---|---|
| 1 | 命名规则行 | 「this link is relay-04of04, the next one is relay-04of04-\<short stage name\>」⇒ 「this link is relay-04of04, and it is the LAST link of the chain (4 of 4) - there is no next one」 | 模板逐字改会自指矛盾（下一环＝自己） |
| 2 | 链接标识 3 处 | `relay-03of04` ⇒ `relay-04of04`（头部 CHAIN 行 / 命名规则行 / `RELAY_LINK` 行） | 同一链接标识必须自洽，否则环 4 会自命名为 03 并在侧栏与环 3 撞名 |
| 3 | 手交段落 | 模板的「再写下一环 prompt + 起下一环」⇒「两笔台账 patch（append id=4 → done 4 + bump + `set_status=done` + 空 `next_session_id`）+ 释放锁 + **停止**」，并显式禁止：不再起链、不再写 `next-relay-prompt.txt`、不加长 `max_stages`、不做 git 写 | 末环照模板会造出第 5 环（越 `max_stages=4`），违反家规「不得自行加长 max_stages」；`current_stage=5 > max_stages=4` 是**完成信号**不是故障 |

其余各行（TARGET / STAGE PLAN / RULES / 台账配方 / git 红线 / 端口与证据纪律）**逐字未改**。

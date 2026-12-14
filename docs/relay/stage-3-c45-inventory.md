# C45 · 环 3 验收产物（注入实测 + 无回归 + 门禁全表）

> 链：`relay-chain-20261214-200654` · 环 3 / 4 · session `36d3a143-82b7-42fd-bb76-40ecded746ea`
> 计划：`docs/plan-relay-next41.md` §2 环 3 · 目标：R-01 UI-ready fail-closed 故障注入验证闭环
> 本环零 git 写（无 commit / push / stash / checkout）· 零产品码改动 · 零新增依赖。

## 0. 一句话结论

**环 3 验收通过，可交环 4。** 三次实跑（注入 / 正常 / 跑批守门）全部达成预期，**门禁全表 11 项 + doctor 全绿且计数与 C44 基线逐项恒等**，无残留沙箱实例，`gui-summary.txt` 未被写入。**本环未跑全量 L1**（理由见 §4.4）。

---

## 1. 本环改动面（零）

本环**未改任何既有仓内文件**。`git status --porcelain` 实测：

```
 M tools/suites/phase100-e2e.cjs        <- 环 2 的改动，本环未动（sha 未变）
?? .claude/  ?? docs/plan-relay-next41.md  ?? docs/relay.json
?? docs/relay/.spawn-inflight.json  ?? docs/relay/c45-baseline-untracked.txt
?? docs/relay/c45-stage1-append.json  ?? docs/relay/c45-stage1-done.json
?? docs/relay/c45-stage2-append.json  ?? docs/relay/c45-stage2-done.json
?? docs/relay/stage-1-c45-inventory.md  ?? docs/relay/stage-2-c45-inventory.md
?? electron/shared/clear-data.js  ?? electron/shared/types.js
?? launch-ecclaw.vbs  ?? resources/mcp/canvas-server.mjs  ?? src/logo_ec.psd
```

- `M tools/suites/phase100-e2e.cjs` 是**环 2** 的唯一 tracked 改动，本环字节未变（见 §2.4）。
- 其余 `??` 项与 `docs/relay/c45-baseline-untracked.txt`（环 1 登记的基线未跟踪清单）**逐项一致**，是本链之前就存在的，未跟踪文件**不是本链产生的**。
- `electron/` `src/` `resources/` **零改动**（`electron/shared/*.js`、`src/logo_ec.psd`、`resources/mcp/canvas-server.mjs` 三项是基线里本就有的未跟踪文件，本环没碰）。
- `pnpm build` 产物落 `out/`，该目录被 gitignore ⇒ 不进 `git status`。

**基线哈希（sha256，本环实测）**：

| 文件 | sha256 | 与环 1 登记值 |
|---|---|---|
| `tools/suites/phase100-e2e.cjs` | `8a61cb2fb0367cb33269d04181e156984737132a2fd568084488a657959f4190` | 与环 2 交付值**恒等** ⇒ 本环未动 |
| `README.md` | `ca0f4c8af3787fd8fdde154ccf5723671592da511ceb8eb9b04f1e7bd09fa665` | 与环 1 登记值恒等 |
| `task.md` | `d33a299036495142afafd5280b34e8beceecaa497bbcc04f8727ccf5c19cd1cb` | 与环 1 登记值恒等 |
| `tools/run-gui-suites.cjs` | `6194f674b2733283e796b1e76898d0f440ed5cd5070cf15cdffd7c03a6852b1f` | 与环 1 登记值恒等 |
| `docs/relay.json` | `9bc60098dc65b90dccb63fe94377d4157b83ae5259a27ca2bd7ee1fb136e6387` | 本环写台账前的盘面值（= doctor 读到的 sha） |

---

## 2. 三次实跑（TARGET §1 / §2 / §3 全达成）

命令与环境：

| # | 模式 | 命令 | 环境 |
|---|---|---|---|
| R1 | **注入模式** | `ECCLAW_PH100_INJECT_UI_NOT_READY=1 node tools/suites/phase100-e2e.cjs` | `ECCLAW_SANDBOX` 未设 |
| R2 | **正常模式** | `node tools/suites/phase100-e2e.cjs` | `ECCLAW_PH100_INJECT_UI_NOT_READY` 未设 |
| R3 | **跑批守门模式** | `ECCLAW_SANDBOX=1 ECCLAW_PH100_INJECT_UI_NOT_READY=1 node tools/suites/phase100-e2e.cjs` | 两个变量都设 |

> 跑前实测 `ECCLAW_SANDBOX=[]`（空）· `ECCLAW_PH100_INJECT_UI_NOT_READY=[]`（空）· `node v26.13.0`。
> 原始日志落仓外临时目录（全局铁律 C，只追加）：
> `C:/Temp/ecclaw-verify/c45-stage3/{inject,normal,guarded}.{out,err}` · `gate1..gate9.log`。

### 2.1 R1 注入模式 —— 恰 1 红（TARGET §1）

stdout（`inject.out`，**全文 2 行**）：

```
[*] FAIL 工作台外壳已就绪（act-desktop 存在） · 故障注入模式：act-desktop 强制缺席
[*] SUMMARY 0 PASS / 1 FAIL
```

stderr（`inject.err`）：**0 字节**。

| 验收判据 | 实测 | 判定 |
|---|---|---|
| 恰 1 条红 | `SUMMARY 0 PASS / 1 FAIL`，且全文只有 1 条 `[*] FAIL` | ✅ |
| 无连锁红 | 后续 20 余条断言**一条都没跑**（fail-closed 分支提前 `process.exit(1)`）⇒ 无误导性连锁红 | ✅ |
| 退出码可解释 | 进程退出码 **1**（fail-closed 分支的 `process.exit(1)`，不是崩溃码） | ✅ |
| stderr 无 TypeError | `inject.err` **0 字节** ⇒ 无 `TypeError: Cannot read properties of null (reading 'disabled')` | ✅ |
| 无未捕获异常 | 套件的 `.catch()` 兜底会打印 `e2e 崩溃：` 到 stderr；stderr 0 字节 ⇒ **未进入崩溃分支** | ✅ |
| SUMMARY 已打印 | 走完了「关 ws → `stopSandboxInstance` → SUMMARY → exit 1」全链 | ✅ |
| 无残留沙箱实例 | 跑后 `Get-NetTCPConnection -State Listen -LocalPort 9234` = **0**；`Win32_Process Name='electron.exe'` 且命令行含 `ph100-userdata` 或 `remote-debugging-port=9234` = **0** | ✅ |

> **判读要点**：R-01 的原始缺口是「这条 fail-closed 分支从未被真实触发过」。R1 证明它**能被触发、且触发时干净退出**——这正是本链要补的证据缺口。

### 2.2 R2 正常模式 —— 21 PASS / 0 FAIL（TARGET §2）

stdout（`normal.out`，21 条 `[*] PASS` + 1 条 SUMMARY）逐条：

```
[*] PASS 工作台外壳已就绪（act-desktop 存在）
[*] PASS 点击「桌面」助手按钮成功
[*] PASS 初始无标签页 · n=0
[*] PASS 初始显示首页磁贴
[*] PASS 首页不占 viewport
[*] PASS 「+」开出一个标签页 · n=1
[*] PASS 新标签是 about:blank · url=about:blank
[*] PASS 空白新标签显示快捷入口首页
[*] PASS 空白新标签不占 viewport
[*] PASS 空白新标签磁贴数=14 · n=14
[*] PASS 地址栏不露 about:blank（留空） · got=""
[*] PASS 新标签无历史 → 后退 disabled · got=true
[*] PASS 标签条显「新标签页」 · got="新标签页"
[*] PASS 点生意参谋磁贴 → 活动标签导航到 sycm
[*] PASS 磁贴导航不新开标签（仍 1 个） · n=1
[*] PASS 导航后首页让位给 viewport
[*] PASS 地址栏回填目标 URL · got="https://sycm.taobao.com/custom/login.htm?_target=http://sycm.taobao.com/"
[*] PASS 关掉唯一标签 → 回首页
[*] PASS 内部磁贴切到文件库视图 · crumb=文件库
[*] PASS 回工作台：空白新标签仍在且显网格 · url=about:blank
[*] PASS 主页按钮显首页
[*] SUMMARY 21 PASS / 0 FAIL
```

stderr（`normal.err`）：**0 字节**。退出码 **0**。跑后 9234 监听 **0** 条、`electron.exe` 夹具实例 **0** 个。

> **PASS 21 与 C42/C43/C44 基线逐项同序同名** ⇒ 既有断言一条没删、没改序、没放宽（`disabled === true` 仍是 `true` 才算过，实测 `got=true`）。

### 2.3 R3 跑批守门模式 —— 注入红进不了基线（TARGET §3）

stdout 首行：

```
!! 故障注入被守门拦下（跑批托管 ECCLAW_SANDBOX=1）⇒ 按正常模式执行
```

其后 **21 PASS / 0 FAIL**，`SUMMARY 21 PASS / 0 FAIL`，stderr 0 字节，退出码 **0**。

⇒ **实测证明**：`ECCLAW_SANDBOX=1` 时注入**不生效**、套件按正常模式跑完并 21/0。
跑批器 `tools/run-gui-suites.cjs` 给每个子套件铺 `ECCLAW_SANDBOX=1`（环 2 已核 `:994` baseEnv 与 `:1164` 夹具实例环境）⇒ **托管跑批永远产不出那条注入红**。
另：该 `!!` 行**不带 `[*]` 标记** ⇒ 跑批的 PASS/FAIL 计数器不把它算成任何一条 ⇒ 连计数都不受影响。

### 2.4 既有断言零删零放宽（TARGET §2）

| 口径 | 实测 |
|---|---|
| `check(` 调用点总数（改前 vs 改后） | `C:/Temp/ecclaw-verify/c45-backup/phase100-e2e.cjs` = **22** · `tools/suites/phase100-e2e.cjs` = **22** ⇒ **一增一减都为零** |
| 有效断言数（就绪门两分支互斥，正常模式只跑其一） | **21**（与 C42/C43/C44 基线恒等） |
| 改动 hunk 数 | 与环 1 备份 diff **恰好 2 个 hunk**：`79c79,99`（注入块 + 就绪表达式/轮次选择）与 `82c102,103`（fail 分支 detail 文案）。**没有 hunk 触及任何 `check()` 期望值** |
| 默认分支逐字等价 | 就绪表达式串 `!!document.querySelector('[data-testid="act-desktop"]')` 与 `tries=100` 在改后**逐字保留**（只在 `injectActive` 为真时走另一支） |

### 2.5 gui-summary 未被污染（TARGET §3）

| 证据 | 实测 |
|---|---|
| `gui-summary.txt` 落盘位置 | 由跑批器写到 `C:/Temp/ecclaw-verify/runs/<runId>/gui-summary.txt`；**套件自身从不写这个文件** |
| 全盘最近的 `gui-summary.txt` mtime | `2026-12-09 15:16:33`（`runs/2026-12-09T06-43-26-051Z-81552/`）⇒ **今日（12-14）无任何新 summary 落盘** |
| 本环三次实跑是否写过 summary | **否**（套件只往 stdout 打 `[*] PASS/FAIL` 与 `[*] SUMMARY`，不落文件） |
| 托管跑批路径是否可能带出注入红 | **否**（R3 实测：守门拦下 ⇒ 21/0 ⇒ 托管跑批的 summary 里那条红**不可能出现**） |
| L1 基线是否受影响 | **否**：C43 基线 `docs/relay/l1-baseline-c43.md`（110 套 / PASS 3418 / FAIL 0 / SKIP 5）**未动**；本链套件侧改动**不新增任何 `check()`**，故任何按断言计数比对的门禁口径**恒等** |

---

## 3. 门禁全表（11 项 + doctor，全部实测全绿）

| # | 门禁 | 命令 | 实测结果 | 与 C44 基线 |
|---|---|---|---|---|
| 1 | capture `.ps1` | `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | `=== relay capture encoding selftest: PASS 215 / FAIL 0` | **215/0 恒等** ✅ |
| 2 | capture `.cjs` | `node tools/relay-capture-encoding-selftest.cjs` | `=== 自测结果：PASS 231 / FAIL 0` · `=== 全部通过` | **231/0 恒等** ✅ |
| 3 | fixture-guard | `node tools/fixture-guard.cjs --selftest` | `=== 自测结果：PASS 52 / FAIL 0` · `=== 全部通过` | **52/0 恒等** ✅ |
| 4 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | `=== 自测结果：PASS 162 / FAIL 0` · `=== 全部通过` | **162/0 恒等** ✅ |
| 5 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | `=== 自测结果：PASS 185 / FAIL 0` · `=== 全部通过` | **185/0 恒等** ✅ |
| 6 | 链守卫自测 | `node tools/relay-chain-guard.cjs --selftest` | `=== relay-chain-guard selftest: PASS 46 / 46` | **46/46 恒等** ✅ |
| 7 | 接线检查 | `node tools/relay-wiring-check.cjs` | `WIRING_CHECK action=ok checks=12` | **ok / 12 恒等** ✅ |
| 8 | 类型检查 | `pnpm typecheck` | `tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit` ⇒ **RC 0** | **RC0 恒等** ✅ |
| 9 | 构建 | `pnpm build` | `✓ built in 427ms`，main/preload/renderer 全产 ⇒ **RC 0** | **RC0 恒等** ✅ |
| 10 | 宿主 MCP 工具面 | `grep -cE "name: '" resources/mcp/host-server.mjs` | **27** | **27 恒等** ✅ |
| 11 | 跑批后 9223 残留监听 | `Get-NetTCPConnection -State Listen -LocalPort 9223` | **0** 条 | **0 恒等** ✅ |
| 附 | doctor（本链活台账） | `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-ledger.ps1 -Action doctor` | `DOCTOR_STATE … status=running current_stage=3 max_stages=4 stages=3 sessions=2 notes=6` + `DOCTOR_VERDICT ok findings=0`，exit **0** | **ok/0 恒等** ✅ |

**结论：11 项计数逐项与 C44 环 3 基线恒等，无一项变动** ⇒ 计划 §2 环 3 第 3 条要求的「若因新增断言导致某计数变化，须写明变更来源」**不适用**（本链零新增断言）。

---

## 4. 诚实声明与未做项

### 4.1 未跑全量 L1（按计划 §2 环 3 第 4 条如实写「未跑全量」）

- **本环未跑全量 L1**（110 套）。
- **理由**：本链改动**只在套件侧**（`tools/suites/phase100-e2e.cjs`），**受影响族 = phase100 族**；phase100 已在正常模式（R2）与守门模式（R3）下各跑一次且 21/0 ⇒ 受影响族已直接覆盖。
- **未跑的替代风险面**：其余 109 套与本链改动**无交集**（本链未碰任何产品码、未碰任何其他套件、未碰跑批器/回归判读/链守卫/接线工具/描述符）。
- **不得**把本件读成「已跑全量 L1 且全绿」。

### 4.2 本环的证据全部是本会话终端实测

§2 的三次实跑、§3 的 11 项门禁、§2.4 的 diff 与计数、§2.5 的 mtime 与落盘判读、§1 的 `git status` 与 sha256 —— **全部为 2026-12-14 20:2x–20:3x 本会话终端实测**，原始日志留档于仓外 `C:/Temp/ecclaw-verify/c45-stage3/`。

### 4.3 本环未做的事（逐项）

- **零 git 写**：无 `commit` / `push` / `tag` / `stash` / `checkout`。
- **零产品码改动**、**零新增依赖**（`package.json` 未碰）。
- **未改 `README.md` / `task.md`**（环 4 的活）。
- **未改 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md`**（计划 §6 列为交人工）。
- **未删 `.spawn-inflight.json`**（交人工裁决）。
- **未起全量 L1**（见 §4.1）。
- **未跑安装器**（`install-relay.ps1` 一次都没跑）。

### 4.4 本环的偏离

- **D-1**：为取三份 stdout/stderr 与九份门禁日志，把原始输出重定向到仓外 `C:/Temp/ecclaw-verify/c45-stage3/`（全局铁律 C：临时产物写 `C:\Temp\`，仓内零临时文件）。**未在仓内留任何 `.log` / `.tmp` / `.bak`**。
- **D-2**：`pnpm build` 会刷新 `out/` 目录内容（gitignored）⇒ 不构成 tracked 改动，也未影响门禁计数。
- **D-3**：`docs/relay.json` 在本环是 **untracked**（`git status` 显示 `?? docs/relay.json`）—— 这是本仓既有的台账状态（非本环造成；环 1 登记的基线清单里已含 `docs/relay.json`）。台账写入仍**只经 `relay-ledger.ps1` 网关**，未手改。

---

## 5. 交环 4 的必交付

见计划 `docs/plan-relay-next41.md` §2 环 4：

1. 门禁全表**串行**复跑逐项全绿（上表口径即可，环 3 已全绿，环 4 复跑确认）。
2. 台账两笔 patch 收官：`status=done` + `current_stage > max_stages` + `next_session_id` 清空；**未起第 5 环**（末环 completionRule 按 C38 先例保留并标注「不执行」）。
3. 链锁释放（`relay-lock.ps1 -Action release`）。
4. 文档落地：README 目录行（阶段数 187 → 188）+ `§5.194` + `§8` 首段；`task.md` 第一百八十八阶段。
5. 交人工清单（计划 §7 六项，本环不动）：C44 两笔 + C45 改动逐文件 `git add`（**禁** `-A` / `.`）+ commit + push；`AGENTS.md` 四表口径 FIXTURE 断言（162→163）待裁决；仓外引用清单；上游 `agentask-relay` B45 commit + push；`docs/AGENT-RELAY.md` 节号偏差 D-1；`.spawn-inflight.json` 残留处置。
6. 产物：`docs/relay/stage-4-c45-inventory.md`。

**环 4 是本链最后一环**（`max_stages=4`），完成即是链收官，`current_stage > max_stages` 是完成信号，不是故障。

### 5.1 给环 4 的一条实测提醒（链守卫跑真仓时）

门禁第 6 项是**链守卫自测**（`node tools/relay-chain-guard.cjs --selftest` ⇒ 46/46），**不含**对真仓的守卫运行。若环 4 要额外跑一次真仓守卫（`writeset` 模式），注意：本链三个环各自新建的产物文件
`docs/relay/stage-{1,2,3}-c45-inventory.md` · `docs/relay/c45-stage{1,2,3}-{append,done}.json`
**不在环 4 的写集里，也不在环 1 登记的基线清单 `docs/relay/c45-baseline-untracked.txt` 里** ⇒ 真仓守卫若只带 `--baseline-manifest`，会把它们报成「写集外的未跟踪文件」。这是**本链自产的产物，不是越权改动**；处理方式是用 `--exempt` 逐个豁免（或把这几份补进基线清单），**不要**为此删文件。

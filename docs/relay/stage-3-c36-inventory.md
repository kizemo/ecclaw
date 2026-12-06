# C36 · 环 3 产物：实测对拍（假仓端到端实证 + 门禁全绿）

- 链：`relay-chain-20261206-173244` · 环 `relay-03of04` · session `556b6068-4b94-45be-9083-4d91f669c695`
- 链标签 `[1206-1732]` · 工作区 `F:/soft/00selfmade/ecclaw`
- 本环职责（STAGE PLAN 第 3 项）：**只测量、不改一字节代码**——超时行为实证 + 锁缺失闭环实证 + 接线形态实证 + 全部门禁实测
- 本环写集：`docs/relay/stage-3-inventory.md`、`docs/relay/stage-3-c35-inventory.md`（C35 同名产物归档副本）、`docs/relay/c36-stage3-append.json`、`docs/relay/c36-stage3-done.json`、`docs/relay/next-relay-prompt.txt`
- 证据目录：`C:/Temp/c36-r3/`（假仓与日志，**用完保留不删**）

---

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=3` · `max_stages=4` · `stages=2`（1、2 均 done）· `sessions=2` · `next_session_id=556b6068-4b94-45be-9083-4d91f669c695` ⇒ **三校全过**，不触发 `blocked` |
| 链锁 | `LOCK_RENEWED holder=556b6068-4b94-45be-9083-4d91f669c695 heartbeat_at=2026-12-06T17:59:00.3101578+08:00 ttl_s=1800`（本环持有并续心跳） |
| git HEAD | `047e19fda5c547f322b552362bce982b9531dbdd`（**本环零 git 写**） |
| 工作树 | 与环 2 收尾一致：8 个 modified（`docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/relay-runtime.json` · `docs/relay/stage-1-inventory.md` · `docs/relay/stage-2-inventory.md` · `tools/relay-capture-encoding-selftest.cjs` · `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-supervisor.cjs`）+ untracked（含链前 5 个遗留文件，**不提交也不删**） |
| 文件不变量 | `tools/relay-supervisor.cjs` = **19147 B**、ASCII、BOM=false、CR=0 · `tools/relay-lock-recover.cjs` = **18210 B**（与 C35 基线逐字一致 ⇒ 消费方一字节未动）· `docs/relay/relay-runtime.json` = 976 B、BOM=false、CR=0 |
| `git diff docs/relay/relay-runtime.json` | **只改了 `spawn_command` 一个字段**（`-` 裸驱动 / `+` supervisor 形态），其余 7 个字段一字未动 |

---

## 1. 超时行为实证（R1 · 假仓 `C:/Temp/c36-r3/180454/repo-timeout`）

假驱动 `slow-driver.ps1`：计数 +1 → 打印 `RUN=n` → `Start-Sleep -Seconds 3` → 打印 `SLOW_DONE` → **退出码 7**（模拟 C35 实测 14–21.5 分钟长环的「慢但正常退」形态）。

| # | 断言 | 实测值 | 结论 |
|---|---|---|---|
| A1 | 默认跑**不被掐断**，退出码 = 驱动退出码 | `exit=7` | PASS |
| A2 | 默认跑逐字节转发驱动 stdout | `RUN=1 \| SLOW_DONE` | PASS |
| A3 | 默认跑真的等到了整个驱动跑完 | `ms=4389`（>=3000） | PASS **无隐式上限** |
| A4 | 默认跑是 passthrough、不重跑 | `action=passthrough reason=driver_exit_not_3 exit=7 reruns=0` | PASS |
| A5 | 默认跑驱动只跑了一次 | `counter=1` | PASS |
| A6 | 默认跑没取锁 | 假仓 `.relay.lock` 不存在 | PASS |
| A7 | `--driver-timeout-ms 1000` ⇒ 退出码非 0 | `exit=-1` | PASS |
| A8 | 被掐断的跑**真的提前停了** | `ms=1676`（<3000） | PASS |
| A9 | 被掐断的跑没有转发驱动 stdout | 只有 `RUN=1`，无 `SLOW_DONE` | PASS |
| A10 | 被掐断的跑**仍不重跑、不取锁** | `action=passthrough reason=driver_exit_not_3 reruns=0` | PASS |
| A11 | 被掐断的跑驱动**只跑了一次** | `counter=1` | PASS |
| A12 | 被掐断的跑没取锁 | 假仓 `.relay.lock` 不存在 | PASS |
| A13 | `--driver-timeout-ms 0` 等价默认（无上限） | `exit=7 ms=4364` | PASS |
| A14 | `--driver-timeout-ms abc` ⇒ usage 错误、退出码 2 | `exit=2` | PASS |
| A15 | usage 错误的判定行 | `action=refused reason=usage_error exit=2` | PASS |
| A16 | usage 错误**一个进程都没起** | `counter=0` | PASS |
| A17 | `--driver-timeout-ms -5` ⇒ usage 错误、退出码 2 | `exit=2` | PASS |
| A18 | 负值同样**一个进程都没起** | `counter=0` | PASS |

**解析层纯函数探针**（`node -e` 直接 require 模块调用 `parseArgs` / `buildDriverOptions`，A19–A26）：

| # | 断言 | 实测值 |
|---|---|---|
| A19 | 探针本身有应答 | `{"before":[true,1000,["x","y"]],"after":[true,0,["--driver-timeout-ms","1000"]],"zero":[true,0,["x"]],"bad":[false,"usage_error"],"neg":[false,"usage_error"],...}` |
| A20 | `--` **之前**的 flag 是 supervisor 自己的 | `driverTimeoutMs=1000`，驱动参数 `["x","y"]` |
| A21 | `--` **之后**的 flag 原样转交、**永不被解析** | `driverTimeoutMs=0`，驱动参数 `["--driver-timeout-ms","1000"]` |
| A22 | 显式 0 保持 0 | `driverTimeoutMs=0` |
| A23 | 非数字被解析层拒 | `usage_error` |
| A24 | 负数被解析层拒 | `usage_error` |
| A25 | 默认 options **根本没有 `timeout` 键** | `buildDriverOptions(0)` 与 `buildDriverOptions(undefined)` 的键集恒为 `encoding,windowsHide` |
| A26 | 正数覆盖**才**加 `timeout` 键 | `buildDriverOptions(1000)` 键集 `encoding,timeout,windowsHide`，值 `1000` |

=> **R1 的七条可机检规则（A 组 26 条）全部实测为绿**：默认无超时、显式覆盖生效、非法值退出码 2 且不 spawn、flag 只在 `--` 之前被消费、`600000` 已被彻底清除、超时落进既有 `driver_exit_not_3` 分支（`reruns=0`、不取锁、**不重跑**）。

---

## 2. 锁缺失闭环实证（假仓 `C:/Temp/c36-r3/180454/repo-lock`）

假仓内放**真 `relay-lock.ps1` 副本**（消费者 acquire 用它）+ **模拟驱动 `fake-driver.ps1`**：无 `.relay.lock` ⇒ 打印自由文本 `SPAWN_HINT` 行 + 机器可读 `SPAWN_HINT_V1` 行（**逐字照抄真驱动的串**）并 `exit 3`；有 `.relay.lock` ⇒ 打印 `PRESPAWN_OK` 并 `exit 0`（**不打印 `lock_prespawn_failed`**）。
注意：**不用真驱动**——真驱动过 prespawn 会真去起会话，触碰本链红线「不得起会话」。

| # | 断言 | 实测值 | 结论 |
|---|---|---|---|
| B1 | 直跑驱动退出码 3 | `exit=3` | PASS |
| B2 | 直跑驱动**恰好一行** `SPAWN_HINT_V1` | 计数 = 1 | PASS |
| B3 | 直跑驱动同时有自由文本 `SPAWN_HINT` 行 | 含逐字串 | PASS |
| B4 | `SPAWN_HINT_V1` 行**逐字**是规范串 | 含逐字串 | PASS |
| B5 | 直跑驱动**没有**在假仓生成锁文件 | `.relay.lock` 不存在 | PASS |
| B6 | 跑 supervisor ⇒ 判定 `recovered` | `action=recovered reason=consumer_acquired` | PASS |
| B7 | 消费方 acquire 成功且**恰好重跑一次** | `reruns=1 consumer_acquired=true consumer_exit=0` | PASS |
| B8 | 驱动**恰好跑了两次** | `counter=2` | PASS |
| B9 | 假仓**已生成** `.relay.lock` | 文件存在 | PASS |
| B10 | 第二次驱动跑**不再 `lock_prespawn_failed`** | stdout = `RUN=2 \| PRESPAWN_OK` | PASS |
| B11 | 第二次驱动跑**不再打印提示行** | 无 `SPAWN_HINT_V1` | PASS |
| B12 | 恢复后转发的是**第二次**的退出码 | `exit=0` | PASS |
| B13 | 假仓锁的持有者是解析出的 session id | `holder=c36r30000-0000-4000-8000-000000000003` | PASS |
| B14 | 假仓锁带解析出的 stage 与 title | `3/c36-r3-lock` | PASS |
| B15 | **负例 · 提示行 0 行** ⇒ 原样透传不重跑 | `action=passthrough reason=no_hint_line reruns=0` | PASS |
| B16 | 负例 · 驱动只跑一次 | `counter=1` | PASS |
| B17 | 负例 · **未取锁** | `.relay.lock` 不存在 | PASS |
| B18 | **负例 · 提示行 2 行** ⇒ 拒绝、不重跑 | `action=refused reason=multiple_hint_lines reruns=0` | PASS |
| B19 | 负例 · 驱动只跑一次 | `counter=1` | PASS |
| B20 | 负例 · **未取锁** | `.relay.lock` 不存在 | PASS |

=> C35 建立的「锁缺失闭环」**未被本链的改动破坏**，且判定表一字未改（C36 只动超时语义）。

---

## 3. 接线形态实证（C 组）

| # | 断言 | 实测值 | 结论 |
|---|---|---|---|
| C1 | descriptor 可读 JSON | `docs/relay/relay-runtime.json` | PASS |
| C2 | `spawn_command` **逐字**是 supervisor 形态 | `node {REPO}\tools\relay-supervisor.cjs -- -Runtime cc-haha -PromptFile {REPO}\docs\relay\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock` | PASS |
| C3 | **复现 `start-relay.ps1` 的渲染规则**（`{REPO}` 替换 + 全量反斜杠转正斜杠）后**逐字**相等 | `node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock` | PASS |
| C4 | `--` 之后的 8 个参数**与驱动所需完全一致** | `-Runtime cc-haha -PromptFile …/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock` | PASS |
| C5 | 渲染命令点名的 supervisor **真实存在** | `tools/relay-supervisor.cjs` 存在 | PASS |
| C6 | descriptor 其余字段**全部保留** | `runtime=cc-haha` · `next_link_mode=cli_driver` · `lock_ttl_seconds=1800` · `rule_files=2` · `installed_at` 非空 | PASS |
| C7 | `spawn_rule` 字段仍在（不被启动器消费） | 散文串仍在，**内容一字未改**（仍写裸驱动，见 §7 诚实清单） | PASS |
| C8 | **本链自己的起环命令仍是裸驱动**（起链时已固化） | `pwsh -NoProfile -ExecutionPolicy Bypass -File F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1 -Runtime cc-haha …` **逐字相等** | PASS **新接线自 C37 链起生效** |
| C8b | 本链起环命令**不经 supervisor** | 命令串里无 `relay-supervisor.cjs` | PASS |
| C9 | 协议已同步（`AGENT-RELAY.md` §10.1 行 375 / §10.9 行 429–458） | 含 `relay-supervisor.cjs` 与 `driver-timeout-ms` | PASS |
| C10 | 项目裁决已 append 第 12 节 | `docs/RELAY-ADAPTATION.md:171` `## 12. C36 运行时起环接线：supervisor 上岗` | PASS |
| C11 | 第 12 节写明权威源 | 含 `relay-runtime.json` | PASS |

---

## 4. 真仓链锁只读（D 组）

| # | 断言 | 实测值 | 结论 |
|---|---|---|---|
| D1 | 整个假仓实证跑完后**真仓链锁字节不变** | before = after = `36486393599AF4027EB484DDB042ED72A0C0452B2653A0A3C4A4347ED5E79C97` | PASS 全程只读 |

（本环自身持有的链锁只做 `renew`，**未** `acquire` / `release`；假仓里的锁全部落在 `C:/Temp` 内。）

---

## 5. 门禁实测对拍（基线 = C35 收官 / 计划文 §1）

| 套件 | 基线 | 本环实测 | 产物 | 判定 |
|---|---|---|---|---|
| `tools/ps-decode-selftest.cjs` | 35 / 0 | **35 / 0**（首跑 22/4，见 §6.1） | `C:/Temp/c36-r3-psdecode-r2.txt` | 达基线 |
| `tools/relay-capture-encoding-selftest.ps1` | >=193（环 2 后 208） | **208 / 0**（首跑中途夭折，见 §6.2） | `C:/Temp/c36-r3-capture-ps1-r2.txt` | 绿 |
| `tools/relay-capture-encoding-selftest.cjs` | >=163（环 2 后 183） | **183 / 0** | `C:/Temp/c36-r3-capture-cjs.txt` | 绿 |
| `tools/fixture-guard.cjs --selftest` | 52 / 0 | **52 / 0** | `C:/Temp/c36-r3-fixture-guard.txt` | 绿 |
| `tools/run-gui-suites-selftest.cjs` | >=160（历史 160/2） | **161 / 1** | `C:/Temp/c36-r3-rungui.txt` | 数达标；**1 红按环境性假红如实标注**（见 §6.3） |
| `tools/regress-diff-selftest.cjs` | 185 / 0 | **185 / 0** | `C:/Temp/c36-r3-regress-diff.txt` | 绿 |
| `tools/relay-chain-guard.cjs --selftest` | 46 / 46 | **46 / 46** | `C:/Temp/c36-r3-chain-guard.txt` | 绿 |
| `pnpm typecheck` | RC0 | **RC0** | `C:/Temp/c36-r3-typecheck.txt` | 绿 |
| `pnpm build` | RC0 | **RC0**（`built in 743ms`） | `C:/Temp/c36-r3-build.txt` | 绿 |
| MCP 工具数 | **27**（红线） | **27**（`resources/mcp/host-server.mjs` 27 个工具定义逐个核对；canvas 的 5 个工具属另一套，不计入） | — | 未增减 |
| 9223 listeners | 0 | **0**（`netstat -ano \| grep :9223` 计数 0） | — | 全程不碰 |

**本环零代码改动**（只写本文件 + 归档副本 + 两笔台账 patch + prompt）=> 上述任何红**都不是 C36 引入的回归**。

---

## 6. 环境红如实标注（**不得**改门禁、**不得**把红说成绿）

### 6.1 `ps-decode-selftest` 首跑 22 / 4 => 复跑 35 / 0

- 首跑（`C:/Temp/c36-r3-psdecode.txt`）：**PASS 22 / FAIL 4**，4 红分别是 ⑶「真机 PS 子进程跑通」= `spawnSync powershell.exe ETIMEDOUT`（20 秒超时打满）· ⑸「findPortOwnerDetail 取到属主」= `null` · ⑺「返回字段顺序」= `[]` · ⑺「四字段重组可切回」= `端到端属主缺失`。
- 复跑（`C:/Temp/c36-r3-psdecode-r2.txt`，**并发负载卸掉后**）：**PASS 35 / FAIL 0**，与基线**逐字一致**。
- 归因：⑶ 是**真机 `powershell.exe` 冷启动在并发负载下超时**；⑸/⑺/⑺ 是 **CIM 视图对刚起进程不可见**的时序竞态。首跑时同机并发跑着 `pnpm typecheck` + `pnpm build` + `run-gui-suites-selftest` 三个重任务 => 属**负载抖动**，非回归。
- 本链**零代码改动**（环 3 只写文档与台账 patch）=> 这 4 红**不是 C36 引入**；**未改门禁、未改 `tools/fixture-guard.cjs`、未改 `tools/ps-decode-selftest.cjs`**。

### 6.2 `relay-capture-encoding-selftest.ps1` 首跑中途夭折 => 复跑 208 / 0

- 首跑（`C:/Temp/c36-r3-capture-ps1.txt`）：输出停在 `PASS H1 - the cc-haha stand-in sidecar compiles into a real program image`，**无 summary 行**、`rc=1` => 脚本在 H1 组的下一个原生调用处**被负载掐断**（无 FAIL 行、无断言失败行）。
- 复跑（`C:/Temp/c36-r3-capture-ps1-r2.txt`，负载卸掉后）：**PASS 208 / FAIL 0**，与环 2 的 208/0 **逐字一致**。
- 归因同上（原生子进程在并发重负载下启动失败）；**未放宽任何断言、未改门禁**。

### 6.3 `run-gui-suites-selftest` 161 / 1（1 红为已知环境性假红族）

- 红的 1 条：`T16 · ⑥ findPortOwnerPids 能取到占用 pid（含本进程 pid）` = `[]` => 与计划文 §1 记载的 `160/2`（CIM 间歇不可见）、与 §6.1 的 ⑸/⑺ **同一族**（刚起进程的即时快照竞态）。
- 本环把该套件从历史的 **160/2 变成 161/1**（断言数未减、红的数未增）；本链**一字未动**该套件与 `tools/fixture-guard.cjs`。
- 处置口径：**如实标注**，**不改门禁阈值/白名单**（那是人工验收点）。

---

## 7. 诚实清单

- **本环零代码改动**：只写 `docs/relay/stage-3-inventory.md`（本文件）、`docs/relay/stage-3-c35-inventory.md`（C35 同名产物归档副本）、`docs/relay/c36-stage3-append.json`、`docs/relay/c36-stage3-done.json`、`docs/relay/next-relay-prompt.txt`。
- **未跑全量 L1** => L1 基线**仍是 C23 = 3202 PASS / 0 FAIL / 4 SKIP**（107 套）=> **本环不得宣称「无回归」**，只能说「已跑的门禁全绿」。
- **ps-decode 与 relay-capture.ps1 的首跑红/夭折**已在本文件 §6 **如实标注**，并给出复跑对照（35/0、208/0）；**未改任何门禁**。
- **C35 同名产物归档**：先复制后覆盖 —— `docs/relay/stage-3-inventory.md` -> `docs/relay/stage-3-c35-inventory.md`，sha256 两份**逐字相同** = `ae191ea0be0c325f73d075e08d9be765c1b6dd210a02a8e981da440336761b4e`，`git hash-object` 两份**逐字相同** = `73b86bfe9be8f67cda32da8105a86324a40979e2`。（该副本文件不在环 1 R4 给环 3 登记的写集清单里，但**计划文 §2 环 4** 要求「复制归档 C35 四份同名产物」，且本仓惯例是「先 copy 再覆盖」——**不 copy 就是销毁 C35 产物**，故按计划文与惯例执行并在此登记。）
- **真仓链锁全程只读**（D1 逐字节对照）；本环只对链锁做 `renew`，**未** acquire/release；假仓的锁全在 `C:/Temp` 内。
- **未起第二条链、未占真锁、未碰 9223、未杀任何进程**（8898 诱饵进程由自测自身管理）。
- **零 git 写**（无 commit / push / tag / stash / checkout）。
- 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）与 `C:\Temp\c3*-*` 证据目录**一律不提交也不删**。
- **接线生效边界（如实）**：C36 链自身的起环命令在起链时已固化于 `docs/relay/next-relay-prompt.txt`（裸驱动）=> **新接线自 C37 链起生效**（C8/C8b 已实测坐实）。`docs/relay/relay-runtime.json` 的 `spawn_rule` 字段仍是**裸驱动散文**（该字段**不被启动器消费**，按 R2.7 一字未改）——**不假装全文一致**。
- **家规散文（`AGENTS.md:110` / `CLAUDE.md:19`）仍写裸驱动**，按用户裁决**不改**；差异已写进 `docs/RELAY-ADAPTATION.md` 第 12 节。

---

## 8. 交给环 4 的简报

1. **归档**：C35 的四份同名产物已各留一份副本（`stage-1-c35-inventory.md` · `stage-2-c35-inventory.md` 由环 1、环 2 产出；`stage-3-c35-inventory.md` 由本环产出），环 4 只需补 `stage-4-c35-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核）。
2. **台账两笔 patch**：先 `append_stage`（环 4 的 stage 条目），再 `stage_done=4` + `bump_current_stage` + 终态 `set_status=done` + `next_session_id=""`（同笔）。
3. **放锁**：`docs/relay/relay-lock.ps1 -Action release -SessionId <环 4 的 session id>`。
4. **交人工**：git commit + push（**禁 `git add -A` / `git add .`**）；活台账 move 腾位；README 目录行（179->180）+ 新 `## 5.185` + §8「当前状态（2026-12-06 · C36）」；`task.md` 第一百八十阶段。
5. **末环 hand-off 段**必须重写为「两笔台账 patch + 放锁 + 停止」，**不得**起不存在的第 5 环。
6. **不跑全量 L1**（基线沿用 C23 = 3202 / 0 / 4）；如人工要求跑，须先起 8897/8898 mock（铁律 11/12/13）。
7. **交接给人工的待办**：descriptor 由安装器生成，**重装/换运行时会覆盖 `spawn_command`** => 重装后须复核（已写进第 12 节）。**看门狗路径（`relay-watch.ps1`）仍走裸驱动**，`.ps1` 属禁改清单 => 若要让看门狗也经 supervisor，需另立项 + 写集豁免。
---

## 9. 额度裁决（四行，逐字保留，随 hand-off 传递）

> 计划文 `docs/plan-relay-next32.md` 的「额度裁决（四行，逐字保留，随 hand-off 传递）」逐字转录如下。环 4 的 hand-off 段**必须原样带走这四行**，环 4 也不得因额度提醒停链。

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
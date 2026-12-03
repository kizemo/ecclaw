# Stage 1 · C17 取证与口径裁定（工具链零改动）

> 链 `relay-chain-20261202-153044` · link `relay-01of04` · session `be506ff2-c33c-4e40-b6f4-246923c5379a` · 2026-12-02
> 目标：跑批收尾核验调试端口释放（C16-F6 · 消除陈旧实例假红）
> 本阶段**工具链零改动**（只读取证 + 最小实验）；仓内改动 = 本产物 + C16 产物归档副本 + 两份证据副本。

---

## 1. 结论摘要（一句话）

**F6 已在本机确定性复现。根因不是「停机脚本停不掉实例」，而是「停机脚本要按匹配进程数做 N+1 次全量 WMI 扫描，
在多实例残留时耗时超过跑批器 `stopPort` 的 60 秒 `spawnSync` 超时，脚本在杀掉任何进程之前就被 SIGTERM 掐死，
而跑批器丢弃了这个返回值 ⇒ 端口仍 LISTENING 且失败完全静默。**

派生缺陷（同一收尾路径，一并裁定）：收尾**无端口释放核验、无等待、无兜底、无告警**；重启与起实例前
**无端口占用预检** ⇒ 新实例可能静默绑不上 9238，CDP 目标来自陈旧实例（假红）。

---

## 2. 取证（HEAD `37fc25b`，逐行 file:line）

### 2.1 端口取值链

| 端口 | 常量 | 来源 | 归属 |
|---|---|---|---|
| 9223 | `USER_CDP_PORT` | `tools/run-gui-suites.cjs:116` | 用户自己开着的实例 —— **只连、绝不杀** |
| 9231 | `ISOLATED_CDP_PORT` | `:117`（`ECCLAW_ISOLATED_CDP_PORT` 可覆盖） | 隔离 profile 共享实例族，跑批器自起自停 |
| 9238 | `REAL_CDP_PORT` | `:118`（`ECCLAW_REAL_CDP_PORT` 可覆盖） | 真实 profile 族 —— **F6 目标端口** |

### 2.2 `stopPort` 实现与全部调用点

- 实现 `tools/run-gui-suites.cjs:222-228`：
  ```js
  spawnSync('powershell.exe',
    ['-ExecutionPolicy','Bypass','-File', path.join(__dirname,'stop-sandbox-electron.ps1'), String(port)],
    { timeout: 60000, windowsHide: true })     // ← 60 秒硬上限
  ```
  **返回值整份丢弃**：无 `status`/`error`/`signal` 检查 ⇒ 超时或失败对跑批器不可见。
- 调用点 4 处，**均无后续核验**：

  | 位置 | 场景 |
  |---|---|
  | `:642` | ISOLATED 实例掉线 → 重启前 |
  | `:651` | ISOLATED 族收尾 `finally` |
  | `:680` | REAL **段间重启** `restartReal()`（且**紧接着就起新实例**） |
  | `:739` | REAL 族收尾 `finally`（`if (realPid)` 守卫） |

### 2.3 REAL 实例的 spawn / 重启路径与「谁记账」

- 自起：`:668` `realPid = startRealProfileInstance(REAL_CDP_PORT)`；`:194-205` 调仓内
  `tools/start-sandbox-electron.ps1`，用 `/pid=(\d+)/` 从 stdout 取 pid。**取不到 pid 时返回 0**，
  而 `:739` 守卫是 `if (realPid)` ⇒ **pid 取不到 ⇒ 收尾根本不调 `stopPort`**（实例泄漏且零提示）。
- 段内重启 `:678-686`：`stopPort(9238)` → `startRealProfileInstance(9238)` → `sleep(6000)` → 等桥接文件刷新。
  **停机后没有等端口释放** ⇒ 新实例可能在旧 socket 仍被占用时启动。
- `scope-e2e.cjs` 自身**不**起实例（仓内 `tools/suites/**` 中只有 `phase3o`/`phase3p`/`phase124` 调
  `start-sandbox-electron.ps1`）⇒ **p3 段的「段内重启实例」由跑批器 `restartReal()` 负责**
  （与 C16 stage-3 取证 `docs/relay/stage-3-inventory.md:265` 一致）。
- `cdpAlive(port)`（`:180-191`）探 `http://127.0.0.1:<port>/json/version` ⇒ **陈旧实例也会答**
  ⇒ 「端口是否被陈旧实例占着」用现有探针**测不出来**。这是危害面成立的机制核心。

### 2.4 收尾顺序

`:738-740` REAL `finally`：`if (realPid) stopPort(REAL_CDP_PORT)` —— **单次、无等待、无核验、无兜底、无告警**；
之后才写 summary（`:743-761`）、落 scope（`:765-777`）、`process.exit(bad ? 1 : 0)`（`:790`）。
⇒ **端口残留在退出前从未被检查过一次**，summary 里也不会有任何痕迹。

### 2.5 `tools/stop-sandbox-electron.ps1` 的匹配 / 击杀语义

- `:6` 匹配：`Get-CimInstance Win32_Process -Filter "Name='electron.exe'"` 中
  `CommandLine -like "*remote-debugging-port=$port*"` 的进程。
- `:9-13` 先杀每个匹配进程的**直接子进程**；`:14` 再杀匹配进程本体；`:15` `Start-Sleep 2`；`:16` 输出 `killed: <ids>`。
- **缺陷（本次取证核心）**：`:10` 的子进程枚举在**每个匹配进程里各做一次全量扫描** ⇒ 共 **1 + N 次**
  `Get-CimInstance Win32_Process` 全量枚举。实测**单次全量枚举 = 16,465 ms**（本机，2026-12-02）。
- 且 **Electron 会把 `--remote-debugging-port` 传给 renderer 子进程**（实测 renderer 命令行带同一标志）
  ⇒ **N ≈ 2 × 实例数** ⇒ 3 个实例即 N=6、7 次扫描 ≈ 63–112 s，**必然越过 60 s 上限**。

---

## 3. F6 复现（真实证据）

### 3.1 现场遗留（本机既有状态，非我制造）

证据：`docs/relay/c17-stage1-port-before.txt`（快照 2026-12-02T16:59:51）。

- 9238 **LISTENING**，持有者 pid **1145244**（浏览器本体，启动于 **15:38:12**）。
- 另有 2 个同端口浏览器进程 **1153148**（15:39:40）、**1151832**（15:50:57）—— **起晚却没拿到端口**的幽灵实例。
- 三者启动时刻均在本链起链（15:30:44）之后 ⇒ 来自 C16 stage 3 定向跑批与上一环（死链）的 scope-e2e 复现。
- 危害面已现形：**端口被最早的实例占着，晚起的实例绑不上**（`start-sandbox-electron.ps1` 不做端口占用检查）。

### 3.2 受控复现实验（跑批器**逐字**的 `stopPort`）

产物：`docs/relay/c17-stage1-repro-stopport.txt`；脚本 `C:/Temp/ecclaw-verify/c17-stage1/repro-stopport.cjs`
（隔离端口 9247 + 隔离 `--user-data-dir`，**不占 9238、不碰真实 profile**）。

```
起 3 个实例 → 收尾前 electron_on_9247=[1265444,1164852,1266608,1266592,1266848,1267344] port_listening=true
跑批器 finally 的收尾路径：stopPort(9247)（逐字拷贝，spawnSync timeout=60000）
  stopPort 返回：elapsed_ms=60034 status=null signal=SIGTERM error=ETIMEDOUT
  stopPort stdout: (空)
  ⚠ 跑批器当前**丢弃**这个返回值 ⇒ 失败与超时不可见
收尾后核验：端口 9247 是否仍 LISTENING：true
          残留 electron 进程：1265444,1266608,1266592,1266848,1267344
          ⇒ F6 判定：**复现**（收尾后端口仍 LISTENING）
二次 stopPort：elapsed_ms=60240 status=null error=ETIMEDOUT stdout=(空)
          清理后 port_listening=true 残留 electron=[同上 5 个]
```

**F6 复现成功，且两次都失败。** 关键判据：`stdout` 为空 ⇒ 脚本**连 `killed:` 都没打出来**
⇒ 它在**杀掉任何进程之前**就被 60 秒超时掐死（kills 排在全部扫描之后）。

### 3.3 根因链（每环都有实测数字）

```
残留实例累积（重启 / 跑批器被杀 / 收尾失败）
  ⇒ 匹配进程 N ≈ 2×实例数（Electron 把端口标志传给 renderer）
  ⇒ stop-sandbox-electron.ps1 做 1+N 次全量 WMI 扫描（单次 16.5 s）
  ⇒ 3 实例 = 7 次扫描 ≈ 63–112 s
  ⇒ 越过 run-gui-suites.cjs:226 的 spawnSync timeout=60000 ⇒ SIGTERM，脚本在 kills 之前被掐死
  ⇒ stopPort 丢弃返回值 ⇒ 失败静默
  ⇒ 端口仍 LISTENING ⇒ 下一轮 REAL 族新实例绑不上 ⇒ CDP 目标来自陈旧实例 ⇒ 假红
```

对照测量（同一脚本、3 个 9238 实例、**手工**调用、不受 60 s 上限约束）：
`elapsed_ms=59603`，输出 `killed: 1145244,1153148,1151832`，端口随即释放
⇒ **脚本本身能停住实例，杀手是调用方的超时上限**；与 C16 stage-3 结论（「脚本能停，跑批器收尾没停住」）一致，
本次把「为什么没停住」定位到了具体机制。

### 3.4 第二条泄漏通道（本次新发现）

跑批器进程被强杀时 `:738-740` 的 `finally` **根本不会执行** ⇒ 实例必然泄漏。
上一环（死链）正是这个形态：`ERR_PROXY_TUNNEL` 打死无头进程，跑批器随之死，实例留下
（§3.1 里 15:38/15:39/15:50 那批即是）。
⇒ **只在收尾加核验救不了这条通道**，必须补一条**开跑前的端口占用预检**（§4.5）。

---

## 4. 裁定（写死，Stage 2 照此实施）

### 4.1 收尾核验流程（REAL `:738-740`，ISOLATED `:651` 同款）

```
1) stopPort(port)         → 改为返回结构化结果 {ok,timedOut,status,error,stdout,elapsedMs}（副作用不变）
2) waitPortReleased(port) → 轮询 TCP connect 探针，默认 15 s / 间隔 500 ms
3) 仍未释放 ⇒ **二次停机兜底**：再调同一条路径 stopPort(port)，再 waitPortReleased(port)
4) 仍未释放 ⇒ **显著告警**（§4.3）
```

- 「端口是否仍被占用」**必须用 TCP connect 探针**（连得上 = 有人在 LISTEN），**不得用 `cdpAlive`**
  （`:180-191` 探 `/json/version`，陈旧实例也答 ⇒ 测不出占用）。
- 该探针必须是**可注入的纯函数**（供自测不起 Electron）；「停止动作」与「等待逻辑」解耦，四步各自可测。

### 4.2 兜底停机走哪条路径（明确）

**明确调用 `tools/stop-sandbox-electron.ps1 <port>`**（仓内唯一具备「按调试端口杀 electron 进程树」语义的脚本），
**不新造第二条杀法、不新写杀进程代码**。为此该脚本**必须先被修快**（§5 写集 3），否则兜底自身会超时。

### 4.3 告警形态、落点与退出码（裁定）

- **落点**：① stdout 显著行（`!!` 前缀 + 端口 + 残留 pid + 已尝试的处置次数）；
  ② `gui-summary.txt` **新增独立小节**（如 `=== 端口残留: N 个调试端口未释放 ===`，条目**缩进两格**）。
- **不得污染计数口径**：新小节**不得**出现 `^(\S+): PASS=` 形态的行 ⇒ 差分器 `tools/regress-diff.cjs`
  的 summary 解析不受影响；C15 的 K1–K4 恒写语义、C16 的 scope 落盘字段**逐字不变**。
- **退出码裁定：不改变本轮退出码**（仍 `bad ? 1 : 0`）。
  理由：端口残留是**环境态**（他人占用 / 跑批器被强杀），不是套件断言红；
  计成套件红会让「工具链环境问题」污染 L1 基线计数口径。告警必须显著（stdout + summary 双写），
  但**不并入** `bad` / `totalRcFail` / `ZERO` / `豁免` 任一计数。

### 4.4 超时值与依据

| 参数 | 取值 | 依据 |
|---|---|---|
| `stopPort` 的 `spawnSync` timeout | **保持 60000 ms**，但**必须检查返回**（超时即视为停机失败并进兜底） | 停机脚本改单遍扫描后约 15–20 s（实测单次扫描 16.5 s），60 s 有 ~3× 余量；改小会误杀慢机器 |
| 端口释放等待（每轮） | **15000 ms**，轮询间隔 **500 ms** | 进程被杀到 socket 释放实测**同秒级**（§3.1 手工收尾：kill 后 ≤3 s 端口即释放）；15 s ≈ 5× 余量 |
| 兜底轮次 | **恰好 1 次**（总等待上限 30 s） | 计划文档写死「必要时二次停机兜底」；第二次仍失败即属人工介入范畴 |
| 告警文案必含 | 端口号、是否仍 LISTENING、残留 pid 列表、已尝试的处置次数 | 「显著告警」的可核验性要求 |

### 4.5 开跑前的端口占用预检（堵 §3.4 第二条通道）

- REAL 自起实例前（`:668` 之前）与 REAL 段间重启后（`:680` 之后）：先查端口是否已被占用；
  被占用 ⇒ **先清理 + 显著告警（记明「上一轮残留，已预清理」）**，再起新实例 ⇒ 新实例一定能绑上端口。
- **绝不碰 9223**（用户实例，只连不杀是硬约束，`:664`）。
- 段间重启必须改成「**停 → 等端口释放 → 再起**」，否则新实例仍可能静默绑不上。

---

## 5. Stage 2 写集（逐文件，写死）

| # | 文件 | 允许的改动 | 禁止 |
|---|---|---|---|
| 1 | `tools/run-gui-suites.cjs` | 端口释放核验 / 兜底 / 告警 / 开跑前预检 / `stopPort` 返回结构化结果 / 抽出可注入纯函数并 `module.exports` 导出 | 改 CLI 语义、改 summary 计数口径、改 scope 落盘字段、改三表分流 |
| 2 | `tools/run-gui-suites-selftest.cjs` | 新增形态矩阵断言（§7） | 放宽 / 删除任何既有断言 |
| 3 | `tools/stop-sandbox-electron.ps1` | **单遍扫描**（1 次 `Get-CimInstance` ⇒ 内存里算匹配集与直接子进程 ⇒ 杀子进程再杀匹配集）；**CLI 不变、杀进程集合不变、`killed: <ids>` 输出行不变** | 改杀进程集合、改输出格式、改 CLI 参数语义、加新参数 |

**禁改（越界即 `blocked` 回人工）**：`tools/suites/**`、`electron/**`、`src/**`、`resources/**`、一切产品码、
`docs/relay/*.ps1`（装置）、`package.json` 依赖（**零新依赖**）。

---

## 6. 向后兼容红线（Stage 2 必须逐条保持并自证）

1. `node tools/run-gui-suites.cjs [套件名…]` / `--list` / `--only=self|isolated|real` 语义与退出码不变；
   `--list` 仍不起实例、不取锁。
2. `ECCLAW_LOG_DIR` 与 C16 的 `ensureLogDir` 语义不变；`gui-runner.lock` 互斥语义与「已有跑批器 → exit 3」不变。
3. `gui-run-scope.json` 落盘**逐字不变**（字段与取值来源不变）。
4. summary 每套恰一行、字段顺序不变；`PASS=/FAIL=/SKIP=` 恒写、`rc=` / `RC_FAIL=1` / `class=` / `phases=` /
   `phases_skipped=` 条件不变；收尾行 `断言合计：P PASS / F FAIL / S SKIP` 不变。
5. 三表分流与 `REAL_PHASE_PLANS` 多段语义不变；复用用户实例时**只跑第一段、绝不重启、绝不杀 9223**。
6. `ECCLAW_REAL_CDP_PORT` / `ECCLAW_ISOLATED_CDP_PORT` 覆盖语义不变。
7. 退出码仍只由 `bad` 决定；端口残留告警**不改变**退出码（§4.3）。
8. `require.main === module` 守卫不变（自测 require 本文件不得起实例 / 不抢跑批锁）；既有导出项一个不删。
9. 零新依赖；`pnpm typecheck` / `pnpm build` 通过；**MCP 工具数恒 27**；产品码与 `tools/suites/**` 零改动。

---

## 7. Stage 2 自测形态矩阵（要求：不起 Electron）

| 形态 | 构造方式（纯函数 / 本地 TCP 监听器即可） | 期望 |
|---|---|---|
| 端口空闲 | 无监听 | 无告警；核验通过 |
| 端口被占 | Node 起本地 TCP server 占端口 | 停机后仍被占 ⇒ 触发兜底 ⇒ 仍占 ⇒ **显著告警** |
| 停后延迟释放 | 占端口者延迟 N ms 后释放 | 等待窗口内释放 ⇒ **不告警**（核验通过） |
| 兜底后仍占用 | 占端口者不释放 | 兜底生效后仍占 ⇒ 告警 ⇒ **退出码不变** |

自测基线：`node tools/run-gui-suites-selftest.cjs` 仍 **63/63 PASS**（只能增、不能减、不能放宽）；
`node tools/regress-diff-selftest.cjs` 仍 **72/72 PASS**（未动差分器时须实测确认未回退）。

---

## 8. 本阶段零改动核对 + 清理核对

- 工具链零改动：本阶段**未改任何 `tools/**` 文件**（只读 + 临时脚本写在 `C:/Temp/ecclaw-verify/c17-stage1/`）。
- 仓内新增/改动（全部在 `docs/relay/`）：`stage-1-inventory.md`（本产物）、
  `stage-1-c16-inventory.md`（C16 同名产物归档副本，**复制非删除**）、
  `c17-stage1-repro-stopport.txt`、`c17-stage1-port-before.txt`。
- 实验实例已当场收干净（实测）：9247 `listening=0`、残留 electron `=[]`；9238 `listening=0`
  （§3.1 的三个幽灵已按精确 pid 收掉）⇒ **不留实验垃圾，不占 9238 给下一环**。
- 未做 git 写操作（commit/push 属人工验收点）。

---

## 9. 本阶段未验证项（留给 Stage 3 实测对拍）

1. 单遍扫描改造后 `tools/stop-sandbox-electron.ps1` 的**实际耗时**（预计 ~15–20 s）—— stage 3 实测。
2. 「端口释放等待 15 s」在**真实 profile 实例**上的实际释放时延（隔离 profile 实测同秒级，真实 profile 未测）。
3. 开跑前预检在**用户 9223 活着**时的行为（必须完全不动 9223）。
4. 负例：人为留一个占 9238 的陈旧实例再跑收尾 ⇒ 兜底二次停机是否生效 / 告警是否显著。
5. REAL 族定向重跑后 `Get-NetTCPConnection -LocalPort 9238 -State Listen` 必须为空。

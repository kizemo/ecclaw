# Stage 2 · C17 实施（端口释放核验 + 兜底停机 + 告警 + 自测）

> 链 `relay-chain-20261202-153044` · link `relay-02of04` · session `557e55d3-95a4-4bfa-9ea8-9c75173a7f94` · 2026-12-02
> 目标：跑批收尾核验调试端口释放（C16-F6 · 消除陈旧实例假红）
> 写集：**仅** `tools/run-gui-suites.cjs` / `tools/run-gui-suites-selftest.cjs` / `tools/stop-sandbox-electron.ps1`（Stage 1 §5 逐文件裁定）
> 禁改：`tools/suites/**`、`electron/**`、`src/**`、`resources/**`、`docs/relay/*.ps1`、`package.json` 依赖 —— **零越界**
> C16 同名产物已按惯例先归档为 `docs/relay/stage-2-c16-inventory.md`（**重命名归档，非删除**）再覆盖本文件。

---

## 1. 结论摘要（一句话）

**F6 的两条根因都被堵上了：① 停机脚本改单遍扫描（实测 14.3 s，稳稳落在跑批器 60 s 上限内，不再被 SIGTERM 掐死）；
② 跑批器收尾改成「停机 → 等端口释放（15 s/500 ms）→ 恰好 1 轮二次停机兜底 → 仍未释放则显著告警（stdout `!!` 行 +
summary 独立小节双写）」，并在开跑前加端口占用预检（清理 + 告警「上一轮残留，已预清理」）；
端口残留是环境态 ⇒ **不并入 `bad`、不改变退出码**，差分器 summary 解析逐字不受影响。**

---

## 2. 实施内容（逐文件 · 逐条对应 Stage 1 裁定）

### 2.1 `tools/stop-sandbox-electron.ps1`（单遍扫描；CLI/杀集/输出行不变）

| 项 | 旧 | 新 |
|---|---|---|
| `Get-CimInstance Win32_Process` 全量枚举次数 | **1 + N**（N = 匹配进程数，Electron 把端口标志传给 renderer ⇒ N≈2×实例数） | **1** |
| 匹配集与直接子进程的计算位置 | 每个匹配进程里各扫一次 | 一次扫描后在**内存里**算 |
| 杀进程集合 | 子进程 + 匹配集 | **完全相同**（子进程 = 匹配进程的直接 electron 子进程） |
| 杀序 | 先子后本体 | **不变**（先子后本体） |
| CLI | `[port]`，缺省 9223 | **不变** |
| 输出行 | `killed: <ids>`（ids = 匹配集 pid，逗号分隔） | **逐字不变** |

**实测（本机，2026-12-02）**：单遍 + `Start-Sleep 2` 全程 **14.28 s**
（`time powershell -File tools/stop-sandbox-electron.ps1 9999` → `killed:`，real 0m14.280s）。
对照 Stage 1 取证：旧实现 3 个实例 ≈ 7 次扫描 ≈ 63–112 s ⇒ **必然越过 60 s 上限被掐死**；
现在 14.3 s ≈ 60 s 上限的 **1/4**，留足余量。

### 2.2 `tools/run-gui-suites.cjs`

#### (a) `stopPort` 返回结构化结果（Stage 1 §4.1 第 1 步）

旧：返回值**整份丢弃** ⇒ 停机超时/失败对跑批器不可见（C16-F6「失败静默」的另一半根因）。
新：返回 `{ port, ok, timedOut, status, error, stdout, elapsedMs }`。
- `spawnSync` 的 `timeout` **仍 60000 ms**（裁定 §4.4：改小会误杀慢机器）；
- `timedOut` 判定：`Boolean(r.signal) || r.error.code === 'ETIMEDOUT'`；
- CLI 与副作用不变（仍调同一个 `stop-sandbox-electron.ps1 <port>`）。

实测（真路径，端口 9999）：
`ok=true timedOut=false status=0 error=null elapsedMs=12410 stdout="killed: \r\n"`。

#### (b) 探针：**TCP connect**，绝不用 `cdpAlive`（裁定 §4.1 / §4.4）

- `defaultPortProbe(port)`：Node `net.connect` → **连得上 = 有人在 LISTENING**；1.5 s 连接超时；
  连不上（ECONNREFUSED）= 未占用。
- `isPortListening(port, probe)`：**可注入**（自测因此不必起 Electron）。
- 为什么不能用 `cdpAlive`：它探 `/json/version`，**陈旧实例也会答** ⇒ 测不出「端口被占」。
- `findPortOwnerPids(port)`：取 LISTEN 态 `OwningProcess`（`Get-NetTCPConnection`，秒级，非 WMI 全量扫描）。

#### (c) 等待 / 兜底 / 告警（裁定 §4.1 四步 + §4.4 参数）

```
releasePortWithFallback(port):
  round 1: stopPort(port) → waitPortReleased(port, 15000 ms / 500 ms) ⇒ 释放 ⇒ 返回（无告警）
  round 2（**恰好 1 轮兜底**）: 同上 ⇒ 释放 ⇒ 返回（无告警）
  仍未释放 ⇒ 显著告警（stdout `!!` 行 + summary 独立小节）
```
- 等待预算 **15000 ms/轮**、轮询 **500 ms**、兜底**恰好 1 轮**（总等待上限 30 s）—— 与裁定逐字一致。
- 告警文案必含四项（裁定 §4.4）：**端口号 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次**。
- 全部依赖（`stop` / `wait` / `probe` / `findPids`）**可注入** ⇒ 自测四形态全部**不起 Electron**。

#### (d) 落点：stdout + `gui-summary.txt` 独立小节（裁定 §4.3）

- stdout：`!! 端口残留：调试端口 9238 仍 LISTENING · 残留进程=1145244,1153148 · 已尝试处置轮次=2`
- summary 新小节（追加在 `SKIP_HEAVY` 之后，**不改既有任何小节**）：
  ```
  === 端口残留: 1 个调试端口未释放 ===
    - 端口 9238：仍 LISTENING · 残留进程=1145244,1153148 · 已尝试处置轮次=2 · 场景=REAL 族收尾
  ```
- **不得污染计数口径**：小节标题以 `===` 开头、条目**缩进两格**
  ⇒ 差分器 `tools/regress-diff.cjs:196` 的 `^(\S+):\s*PASS=` **永不命中**（T16 ④ 实测命中行数 = 0）；
  C15 的 `PASS=/FAIL=/SKIP=` 恒写语义、`RC_FAIL=1`/`class=`/`phases=`/`phases_skipped=` 条件、
  收尾行 `断言合计：P PASS / F FAIL / S SKIP`、C16 的 `gui-run-scope.json` 落盘字段 **全部逐字未动**。

#### (e) 退出码：**不变**（裁定 §4.3）

- `process.exit(bad ? 1 : 0)` **逐字保留**（`tools/run-gui-suites.cjs:1028`）；
- 端口残留**不**并入 `bad` / `totalRcFail` / `ZERO` / `豁免` 任一计数（理由：端口残留是环境态
  —— 他人占用 / 跑批器被强杀 —— 不是套件断言红；计成套件红会污染 L1 基线计数口径）；
- 残留结果对象**不含**任何退出码/计数字段（T16 ⑤ 实测）。
- 告警仍然**显著**：stdout `!!` 行 + summary 小节双写。

#### (f) 开跑前端口占用预检（裁定 §4.5，堵「跑批器被强杀 ⇒ 实例泄漏」通道）

`precleanPort(port, where)`：端口已被占 ⇒ 打印
`!! 端口 9238 已被占用（REAL 自起实例前）⇒ 上一轮残留，先预清理再起实例`
⇒ 先清理（releasePortWithFallback）⇒ 释放则打印「已预清理」；**仍未释放则告警入小节**，再起新实例。

**绝不碰 9223**（用户实例，只连不杀是硬约束）：预检与收尾核验只对 `ISOLATED_CDP_PORT`(9231)
与 `REAL_CDP_PORT`(9238) 调用，9223 分支（`realReused`）**一行未动**。

#### (g) 段间重启改「停 → 等释放 → 再起」（裁定 §4.5）

- `restartReal()`：原 `stopPort(REAL_CDP_PORT)` 紧接起新实例 ⇒ 现改为
  `releasePortWithFallback(REAL_CDP_PORT)`（内部已含等释放）→ 起新实例；
- ISOLATED 掉线重启同样改为「停 → 等释放 → 再起」。

#### (h) 收尾核验（裁定 §4.1）

- REAL 族收尾 `finally`：原 `if (realPid) stopPort(REAL_CDP_PORT)` ⇒ 现
  `if (realPid) { releasePortWithFallback(REAL_CDP_PORT) + recordPortResidue(...) }`；
- ISOLATED 族收尾 `finally`：同款（Stage 1 §4.1 已裁定「ISOLATED :651 同款」）。

> **一处主动扩展（在此显式申报）**：Stage 1 §4.5 的预检点逐字只点名 REAL 的两处
> （自起前 / 段间重启后）。本阶段把**开跑前预检**同样施加于 ISOLATED 自起点，
> 理由：计划文档 Stage 2 验收已明写「若 Stage 1 取证发现 ISOLATED/其它调试端口同缺陷，一并入裁定」，
> 且 Stage 1 §3.4 指认的第二条泄漏通道（跑批器被强杀 ⇒ 实例泄漏）对 ISOLATED 端口**完全同构**。
> **写集未扩**（仍是 Stage 1 §5 的三个文件）；收尾核验侧 ISOLATED 本就是 Stage 1 已裁定的。
> 裁定归属：视作 §4.5 的同构适用，非新规则；若 Stage 3/4 认为应回退，只需摘掉 ISOLATED 那一处预检调用。

---

## 3. 自测证据

### 3.1 基线套件（Stage 1 §7 硬指标）

| 命令 | Stage 1 基线 | 本阶段实测 | 判定 |
|---|---|---|---|
| `node tools/run-gui-suites-selftest.cjs` | 63/63 PASS | **87/87 PASS**（+24，只增不减不放松） | ✅ |
| `node tools/regress-diff-selftest.cjs` | 72/72 PASS | **72/72 PASS**（逐字不变） | ✅ |

### 3.2 T16 形态矩阵（**不起 Electron**，只起 Node 本地 TCP 监听器；探针走真实 TCP connect）

| 形态 | 构造 | 期望 | 实测 |
|---|---|---|---|
| ① 端口空闲 | 端口无监听 | 无告警；核验通过 | `released=true` / `warning=null` / 只处置 1 轮 ✅ |
| ② 端口被占 + **停后延迟释放**（600 ms） | 本地 TCP server | 等待窗口内释放 ⇒ **不告警** | `released=true` / `warning=null` / 只处置 1 轮（不触发兜底）✅ |
| ③ **兜底后仍占用** | server 永不释放 | 兜底 1 轮后仍占 ⇒ **告警** | `released=false` / **处置轮次=2**（1+恰好 1 轮兜底）/ `!!` 前缀 / 含端口号 / 含 LISTENING / 含残留 pid / 含轮次 ✅ |
| ④ 告警落点 | `buildPortResidueSection` | 标题 + 条目缩进两格；**不命中** `^(\S+): PASS=` | 2 行 / 条目 `  - ` 开头 / 命中差分器正则行数 = **0** ✅ |
| ⑤ 退出码口径 | 读跑批器源码 | 退出码仍只由 `bad` 决定 | `process.exit(bad ? 1 : 0)` 存在 / 无残留写入退出码的写法 / `bad +=` 全文仅 1 处且不含残留变量 ✅ |
| ⑥ 导出与探针 | 真实 TCP | 新导出齐全；探针占用=true、释放=false；`findPortOwnerPids` 取到占用 pid | 9 个新导出全为 function / true+false / 含本进程 pid ✅ |
| ⑦ 停机超时形状 | 注入 `timedOut=true` 的 stop 结果 | 超时被记进处置轮次（可核验），不静默 | `rounds[0].stop.timedOut === true` / 仍占 ⇒ 告警 ✅ |

### 3.3 真实路径冒烟（`C:/Temp/ecclaw-verify/c17-stage2/stage2-smoke.cjs`，**真 stopPort / 真探针 / 真等待**）

```
[stopPort] ok=true timedOut=false status=0 error=null elapsedMs=12410 stdout="killed: \r\n"
[probe] occupied port 54062 listening=true
[probe] after close  port 54062 listening=false
[release] delayed-release port=54065 released=true rounds=1 warning=null
[release] still-occupied port=54073 released=false rounds=2 stillListening=true
[release] warning stdout = !! 端口残留：调试端口 54073 仍 LISTENING · 残留进程=1284628 · 已尝试处置轮次=2
[summary] section lines = ["=== 端口残留: 1 个调试端口未释放 ===","  - 端口 54073：仍 LISTENING · 残留进程=1284628 · 已尝试处置轮次=2 · 场景=冒烟"]
[summary] 命中差分器正则(^\S+: PASS=)的行数 = 0
```

---

## 4. 向后兼容红线逐条自证（Stage 1 §6 的 9 条）

| # | 红线 | 自证方式 | 判定 |
|---|---|---|---|
| 1 | CLI（`[套件名…]` / `--list` / `--only=`）语义与退出码不变 | T11 三条断言全过（`--list` rc=0 / 三张表 / 不抢锁） | ✅ |
| 2 | `ECCLAW_LOG_DIR` 与 `ensureLogDir` 语义不变；`gui-runner.lock` 互斥语义不变 | T12/T14/T15 全过；本阶段**未触碰** `acquireRunnerLock`/`ensureLogDir` | ✅ |
| 3 | `gui-run-scope.json` 落盘逐字不变 | `buildRunScope`/`writeRunScope` **未改**；T13 全过 | ✅ |
| 4 | summary 每套恰一行、字段顺序不变；`PASS=/FAIL=/SKIP=` 恒写；收尾行不变 | `buildSummaryLine`/`buildTailLine`/`finishSuite` **未改**；T8/T9/T10 全过 | ✅ |
| 5 | 三表分流与 `REAL_PHASE_PLANS` 多段语义不变；复用用户实例时只跑第一段、绝不重启、绝不杀 9223 | `SELF`/`ISOLATED`/`REAL_PHASE_PLANS`/`realReused` 分支**未改**；9223 分支一行未动（预检/核验只对 9231/9238） | ✅ |
| 6 | `ECCLAW_REAL_CDP_PORT` / `ECCLAW_ISOLATED_CDP_PORT` 覆盖语义不变 | 常量取值链**未改** | ✅ |
| 7 | 退出码仍只由 `bad` 决定；端口残留告警不改变退出码 | 源码逐字 `process.exit(bad ? 1 : 0)`；T16 ⑤ | ✅ |
| 8 | `require.main === module` 守卫不变；既有导出一个不删 | 守卫**未改**；`module.exports` 只**追加** 9 项（T16 ⑥ 断言齐全） | ✅ |
| 9 | 零新依赖；`pnpm typecheck` / `pnpm build` 通过；MCP 工具数恒 27；产品码与 `tools/suites/**` 零改动 | 只用了 `node:net`（Node 内置）；`pnpm typecheck` rc=0；`pnpm build` rc=0（§6）；`git diff --stat tools/` 只列 3 个文件 | ✅ |

---

## 5. 越界核对

`git status --porcelain --untracked-files=all` 中**本阶段新增/修改的仓内文件只有 3 个工具文件 + 2 个产物**：

```
 M tools/run-gui-suites-selftest.cjs   | 171 +++++++++++++++++--
 M tools/run-gui-suites.cjs            | 266 +++++++++++++++++++++++--
 M tools/stop-sandbox-electron.ps1      |  42 ++++--
 3 files changed, 454 insertions(+), 25 deletions(-)
```

- **零**触碰：`tools/suites/**`、`electron/**`、`src/**`、`resources/**`、`docs/relay/*.ps1`、`package.json`；
- 临时脚本只写 `C:/Temp/ecclaw-verify/c17-stage2/`（不在仓内）；
- 产物：`docs/relay/stage-2-inventory.md`（本文件）+ `docs/relay/stage-2-c16-inventory.md`（C16 同名产物归档副本，重命名归档）；
- **未做任何 git 写操作**（commit/push 属人工验收点）。

---

## 6. 本阶段未验证项（**全部留给 Stage 3 实测对拍**）

1. **单遍扫描改造后停机脚本在真实 profile 实例上的耗时**（Stage 2 只在无匹配进程的真实机器上实测 14.3 s；
   带 3 个真实实例时的实际耗时未测）—— Stage 3 实测。
2. **端口释放等待 15 s 在真实 profile 实例上的实际释放时延**（Stage 2 只用 Node 本地 TCP server 验过同秒级）。
3. **开跑前预检在用户 9223 活着时的行为**（必须完全不动 9223）—— Stage 3 实测。
4. **负例**：人为留一个占 9238 的陈旧实例再跑收尾 ⇒ 兜底二次停机是否生效 / 告警是否显著 —— Stage 3 实测。
5. **REAL 族定向重跑后 `Get-NetTCPConnection -LocalPort 9238 -State Listen` 必须为空** —— Stage 3 实测。
6. MCP 工具数恒 27：本次改动**不触产品码**（`electron/**`、`src/**`、`resources/**` 零改动）⇒ 恒 27 成立；
   可由 Stage 3 的启动日志复核。

---

## 7. 下一环（Stage 3）必读

1. `docs/relay/stage-1-inventory.md`（Stage 1 裁定，原文 file:line 证据）
2. **本文件**（实施口径 + 自测证据）
3. `docs/plan-relay-next14.md` §Stage 3
4. `docs/relay.json`（状态机真源）

Stage 3 的核心判据（照抄计划文档，**不得放宽**）：
- 跑批结束后 `Get-NetTCPConnection -LocalPort 9238 -State Listen` **必须为空**（否则告警必须如实出现在产物中）；
- 残留 electron 进程归 0；前后各取一次端口/进程快照；
- 负例（兜底路径）必须验到；
- 自测双套件复跑全绿；**不跑全量 L1**（本阶段零产品码改动）。

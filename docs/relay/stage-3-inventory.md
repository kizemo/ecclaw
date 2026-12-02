# Stage 3 · C17 实测对拍（REAL 族定向重跑 + 端口前后快照 + 负例兜底路径）

> 链 `relay-chain-20261202-153044` · link `relay-03of04` · session `31e7def6-0d3a-49e8-b788-9f8dd6c9bf9d` · 2026-12-02
> 目标：跑批收尾核验调试端口释放（C16-F6 · 消除陈旧实例假红）
> 写集：**仅** `docs/relay/stage-3-inventory.md`（本产物）+ `docs/relay/stage-3-c16-inventory.md`（C16 同名产物**复制**归档）
> + `docs/relay/` 下的台账 patch + `C:/Temp/ecclaw-verify/c17-stage3/` 下的运行日志/端口快照/进程快照。
> **跑批器与产品码只读不写**（`tools/run-gui-suites.cjs` 本阶段只被**执行**）；**零 git 写操作**。
> C16 同名产物已按惯例先**复制**为 `docs/relay/stage-3-c16-inventory.md` 再覆盖本文件（复制非删除）。

---

## 1. 结论摘要（一句话）

**F6 已闭环：8 套 REAL 族定向重跑（含 `scope` 的 p1→p2→p3 两次段内重启）跑完后 `Get-NetTCPConnection -LocalPort 9238 -State Listen` 为空、
残留 electron 进程归 0（C16 当轮同口径是「9238 仍 LISTENING，pid 559556」）；负例端到端实测证明「恰好 1 轮兜底二次停机 →
显著告警 → **退出码仍为 0**（残留是环境态，不判红）」；真实 profile 实例的停机耗时实测 **3.3 s**（旧实现同口径 63–112 s，必被 60 s 上限掐死），
端口释放时延 **4 ms**（等待预算 15 s），9223 用户端口**全程零触碰**；双自测复跑 87/87 与 72/72 全绿。**
**新发现 3 条（如实记录，见 §7）：夹具陈旧导致的假红 1 条（已定位并消除）、与 C17 无因果的既存红点 2 条（poll-subscribe / whitelist）。**

---

## 2. 前置与环境快照

| 项 | 实测 |
|---|---|
| 台账校验 | `docs/relay.json`：`status=running` / `current_stage=3` / `max_stages=4` ⇒ 校验通过 |
| 锁 | `relay-lock.ps1 -Action status` → `LOCK_STATE state=LIVE holder=31e7def6-0d3a-49e8-b788-9f8dd6c9bf9d ttl_s=1800`（本 session 持有）；跑批前后各 `-Action renew` 一次 |
| 用户实例 9223 | **空**（`port=9223 state=EMPTY`）⇒ REAL 族走「自起沙箱实例 @9238」路径（`realReused=false`） |
| 夹具 8897 / 8898 | 见 §7.1：**初次跑批用的是 C16 轮（09:18）留下的陈旧夹具**；定位后杀掉旧夹具、本会话重起（`echoCount=0`） |
| 无第二实例 | 跑批全程只有跑批器自起的 9238 实例；负例跑批用的是 `ECCLAW_REAL_CDP_PORT=9251` 的独立端口 |

**BEFORE 快照**（`C:/Temp/ecclaw-verify/c17-stage3/port-before.txt`，2026-12-02T17:32:49）：

```
port=8897 state=LISTEN owningPid=527324
port=8898 state=LISTEN owningPid=530088
port=9223 state=EMPTY
port=9231 state=EMPTY
port=9238 state=EMPTY
--- electron.exe processes ---
(none)
electron_count=0
```

---

## 3. 核心判据 · REAL 族定向重跑（8 套，含 `scope` 三段）

命令（与 C16 stage-3 同口径的 8 套定向集，`scope` = C16 暴露 F6 的那条 p3 段内重启路径）：

```
$ ECCLAW_LOG_DIR=C:/Temp/ecclaw-c17-s3 ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs \
    agent-guard agent-two-stage login-state phase4v poll-subscribe scope two-stage whitelist
```

跑批器自走路径：**自起真实 profile 沙箱实例 @9238 → 8 套 → 段内重启 3 次**（`login-state` 的 set→check 切换 1 次、
`scope` 的 p1→p2、p2→p3 切换 2 次 —— 每次都走 C17 新增的「停 → 等释放 → 再起」）→ 收尾核验。

`scope-e2e.cjs` 三段全绿（**F6 的原始暴露路径**）：

```
>>> scope-e2e.cjs [p1]: PASS=6 FAIL=0
!! scope-e2e.cjs 阶段切换（p2）→ 重启 REAL 实例 @9238
>>> scope-e2e.cjs [p2]: PASS=4 FAIL=0
!! scope-e2e.cjs 阶段切换（p3）→ 重启 REAL 实例 @9238
>>> scope-e2e.cjs [p3]: PASS=5 FAIL=0
>>> scope-e2e.cjs: PASS=15 FAIL=0 SKIP=0 phases=p1,p2,p3
```

全轮汇总（`C:/Temp/ecclaw-c17-s3/gui-summary.txt`，逐行原文）：

```
agent-guard-e2e.cjs: PASS=2 FAIL=5 SKIP=0 rc=1 class=FAIL
agent-two-stage-e2e.cjs: PASS=8 FAIL=0 SKIP=0
login-state-e2e.cjs: PASS=4 FAIL=0 SKIP=0 phases=set,check
phase4v-e2e.cjs: PASS=17 FAIL=0 SKIP=0
poll-subscribe-e2e.cjs: PASS=5 FAIL=2 SKIP=0 rc=1 class=FAIL
scope-e2e.cjs: PASS=15 FAIL=0 SKIP=0 phases=p1,p2,p3
two-stage-e2e.cjs: PASS=2 FAIL=0 SKIP=0
whitelist-e2e.cjs: PASS=1 FAIL=4 SKIP=0 rc=1 class=FAIL
=== ZERO: 0 个零断言套件 ===
=== 缺段: 0 个套件阶段未跑全 ===
=== 豁免: 0 个套件 rc≠0 但不计红 ===
=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===
```

- 计数口径复核：**无「端口残留」小节**（本轮零残留 ⇒ `buildPortResidueSection` 返回空数组，不写小节）；
  差分器正则 `^(\S+):\s*PASS=` 在本 summary 上**命中 8 行**（每套恰一行，与既有形状逐字一致）⇒ 差分器解析不受影响。
- 退出码 `1`（3 个套件有红，红因见 §7，**与端口残留无关**）。

### 3.1 AFTER 快照与核心判据（`C:/Temp/ecclaw-verify/c17-stage3/port-after.txt`，2026-12-02T17:44:18）

```
port=8897 state=LISTEN owningPid=527324
port=8898 state=LISTEN owningPid=530088
port=9223 state=EMPTY
port=9231 state=EMPTY
port=9238 state=EMPTY
--- electron.exe processes ---
(none)
electron_count=0
--- CORE CRITERION ---
CORE_9238_LISTEN_EMPTY=True
```

| 判据（计划文档原文，不得放宽） | 实测 | 判定 |
|---|---|---|
| 跑批后 `Get-NetTCPConnection -LocalPort 9238 -State Listen` 必须为空 | 空（`CORE_9238_LISTEN_EMPTY=True`） | ✅ |
| 残留 electron 进程归 0 | `electron_count=0` | ✅ |
| 前后各一次端口/进程快照 | `port-before.txt` / `port-after.txt` 同目录成对 | ✅ |
| 告警在产物中如实出现（若端口未空） | 本轮端口已空 ⇒ 无需告警；告警能力在 §4 负例中单独实证 | ✅ |

> 对照 C16 stage-3 的同口径取证：`docs/relay/stage-3-c16-inventory.md` 记录当轮「跑完 8 套后 9238 **仍 LISTENING**（pid 559556），
> 靠手工 `stop-sandbox-electron.ps1 9238` 才收干净」⇒ **F6 由「可复现」变为「不复现且有兜底告警」**。

---

## 4. 负例（兜底路径）· 端到端实测

**构造**：让一个「停机脚本杀不掉」的占用者在**收尾停机完成的瞬间**抢占调试端口（模拟 stage-1 §4.3 认定的残留成因之一：
「他人占用 / 陈旧实例」）。实现 = `C:/Temp/ecclaw-verify/c17-stage3/port-watcher.cjs`：先等端口被占（实例起来了）→ 再等端口被释放
（收尾停机完成）→ 立刻 `bind` 并持有。

跑批命令（用 `ECCLAW_REAL_CDP_PORT=9251` 隔离端口，不碰 9238/9223）：

```
$ ECCLAW_REAL_CDP_PORT=9251 ECCLAW_LOG_DIR=C:/Temp/ecclaw-c17-s3-neg ECCLAW_SANDBOX=1 \
    node tools/run-gui-suites.cjs two-stage
```

实测输出（`C:/Temp/ecclaw-verify/c17-stage3/run-negative.log`，逐行原文）：

```
===== agent-two-stage-e2e.cjs（真实 profile） =====
>>> agent-two-stage-e2e.cjs: PASS=8 FAIL=0 SKIP=0
===== two-stage-e2e.cjs（真实 profile · 用宿主桥） =====
>>> two-stage-e2e.cjs: PASS=2 FAIL=0 SKIP=0
!! 端口残留：调试端口 9251 仍 LISTENING · 残留进程=218140 · 已尝试处置轮次=2
    场景：REAL 族收尾 · 端口残留属环境态 ⇒ 不计入套件红、不改变本轮退出码
=== ZERO: 0 个零断言套件 ===
=== 缺段: 0 个套件阶段未跑全 ===
=== 豁免: 0 个套件 rc≠0 但不计红 ===
=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===
=== 端口残留: 1 个调试端口未释放 ===
  - 端口 9251：仍 LISTENING · 残留进程=218140 · 已尝试处置轮次=2 · 场景=REAL 族收尾
=== ALL: 10 PASS / 0 FAIL / 0 SKIP（0 个套件有红）===
EXITCODE=0
```

**这张表一次性验死了 stage-1 §4.3 的全部裁定点**：

| 裁定点 | 实测 | 判定 |
|---|---|---|
| 端口仍被占 ⇒ **恰好 1 轮**兜底二次停机 | `已尝试处置轮次=2`（1 + 恰好 1 轮） | ✅ |
| 显著告警（stdout `!!` 行） | `!! 端口残留：调试端口 9251 仍 LISTENING · 残留进程=218140 · 已尝试处置轮次=2` | ✅ |
| 告警文案必含四项 | 端口号(9251) / 仍 LISTENING / 残留 pid(218140) / 处置轮次(2) —— 四项齐 | ✅ |
| 显著告警（`gui-summary.txt` 独立小节） | `=== 端口残留: 1 个调试端口未释放 ===` + 缩进两格的 `  - 端口 9251：…` | ✅ |
| 小节不得命中差分器正则 `^(\S+): PASS=` | 标题以 `===` 开头、条目缩进两格 ⇒ 结构上不可能命中；N1 探针实测 `differRegexHits=0` | ✅ |
| **退出码不因端口残留而变** | 套件全绿（10 PASS / 0 FAIL）**且**端口残留告警存在 ⇒ **EXITCODE=0** | ✅ |
| 残留不并入任何计数 | `ALL: 10 PASS / 0 FAIL / 0 SKIP（0 个套件有红）`；ZERO/缺段/豁免/SKIP_HEAVY 全 0 | ✅ |

> 这是**端到端**证据（不是单元注入）：真实跑批器、真实 Electron 实例、真实 `stop-sandbox-electron.ps1`、真实 TCP 探针、真实 15 s/500 ms 等待。

---

## 5. 真实 profile 实例上的停机耗时 / 释放时延 / 9223 不被触碰（N1 探针）

脚本 `C:/Temp/ecclaw-verify/c17-stage3/n1-9223-probe.ps1`（临时脚本，只写 `C:/Temp/ecclaw-verify/c17-stage3/`），
调用跑批器**导出**的真实函数（`releasePortWithFallback` / `precleanPort` / `isPortListening`）。

**（a）真实 profile 陈旧实例占 9238 → 收尾核验**（探针 `teardown-probe.cjs 9238 none`）：

```json
{
  "port": 9238, "elapsedMs": 3304,
  "released": true, "roundCount": 1, "stillListening": false, "warning": null,
  "rounds": [{
    "round": 1, "stopOk": true, "stopTimedOut": false, "stopStatus": 0, "stopError": null,
    "stopElapsedMs": 3300,
    "stopStdout": "killed: 278608,280508,272248,279820,279852,279932,279752,279884,270700,280000,279956,280608,280612,280720",
    "waitReleased": true, "waitMs": 4, "waitAttempts": 1
  }],
  "differRegexHits": 0,
  "residueKeys": ["port","released","rounds","pids","stillListening","warning"],
  "hasExitCodeField": false
}
```

- **停机耗时 3300 ms**（旧实现同口径 63–112 s ⇒ 必被 `spawnSync timeout=60000` 掐死；单遍扫描后 **3.3 s**，余量 ≈18×）；
  本次实例带 **14 个匹配 electron 进程**（主进程 + renderer 子进程），全部被杀（`killed:` 行逐字照旧）。
- **端口释放时延 4 ms / 1 次探针命中**（等待预算 15 s，零等待浪费）；
- `rounds=1` ⇒ **首轮停机即生效**，无需兜底；
- 残留对象**不含任何退出码/计数字段**（`hasExitCodeField=false`）⇒ 与 stage-1 §4.3 裁定一致。

**（b）9223（用户实例）全程零触碰**（同一次探针内并行跑着一个占 9223 的实例）：

```
9223 listen count=1 pid=274264      （探针开始）
AFTER teardown:  9223 listen count=1 pid=274264      → 9223_UNTOUCHED=True
AFTER preclean:  9223 listen count=1 pid=274264      （pid 不变）
cleanup:         9223 listen count=0 / electron count=0   （探针自己收尾）
```

- 源码侧复核：`grep USER_CDP_PORT tools/run-gui-suites.cjs` 只有 **3 处**（常量定义 + `cdpAlive` 判定 + `realPort` 赋值），
  **无任何 stop/preclean 调用点**；全部 stop/preclean 调用点的端口实参只有 `ISOLATED_CDP_PORT`(9231) 与 `REAL_CDP_PORT`(9238)。

**（c）开跑前预检路径（端口已被占 ⇒ 先预清理）**（探针 `preclean-probe.cjs 9238`）：

```
!! 端口 9238 已被占用（stage3 预检实测）⇒ 上一轮残留，先预清理再起实例
{ "port": 9238, "occupiedBefore": true, "occupiedAfter": false,
  "elapsedMs": 3127, "cleaned": true, "residue": null }
AFTER preclean: 9238 listen count=0（期望 0）  /  9223 listen count=1 pid=274264（pid 不变）
```

⇒ 预检**先清理再放行**，9223 同样不受影响；这条通道堵住了 stage-1 §3.4 的「跑批器被强杀 ⇒ 实例泄漏」。

---

## 6. 双自测复跑 + 零产品码核对

| 命令 | stage-2 落地值 | 本阶段实测 | 判定 |
|---|---|---|---|
| `node tools/run-gui-suites-selftest.cjs` | 87 / 0 | **PASS 87 / FAIL 0**（RC=0） | ✅ 只增不减不放松 |
| `node tools/regress-diff-selftest.cjs` | 72 / 0 | **PASS 72 / FAIL 0**（RC=0） | ✅ 逐字未动 |

- **零产品码**：`git status --porcelain -- electron src resources tools/suites tools/regress-diff.cjs tools/regress-diff-selftest.cjs package.json`
  ⇒ **无任何改动**（仅 4 个历史遗留未跟踪文件 `electron/shared/{types,clear-data}.js`、`src/logo_ec.psd`、
  `resources/mcp/canvas-server.mjs`、`launch-ecclaw.vbs`，按链上铁律「不提交也不删」原样保留）。
  ⇒ 本链**不触发全量 L1**（计划文档 Stage 3 口径），L1 基线仍为 **3263 PASS / 8 FAIL / 5 SKIP（107 套，C13 run191）**。
- MCP 工具数 27：本次改动**零产品码** ⇒ 由 stage-2 的实测（27）按构造保持不变。

---

## 7. 新发现（如实记录，不掩饰）

### 7.1 【已定位并消除】夹具陈旧 ⇒ `agent-guard` 假红

- 首轮 8 套跑批中 `agent-guard-e2e.cjs` 红 5 条（`确认卡片出现 · cardSeen=null` 等），`agent-two-stage` / `scope` / `phase4v` 全绿。
- 定位：本会话 `Start-Process` 起的两个夹具**绑不上端口**（EADDRINUSE）而**静默退出**，`8897/8898` 仍由 **C16 stage-3 那一轮（09:18:29）**
  留下的旧夹具进程（pid 527324 / 530088）服务 ⇒ 夹具计数带着旧数据（`echoCount=17`）。
- 处置：杀掉旧夹具进程 → 本会话重起（pid 329276 / 329288，18:02:23）⇒ `GET /api/writer/stats` 返回 `{"echoCount":0,"echoes":[]}`。
- 复跑（同样 3 套）：**`agent-guard-e2e.cjs: PASS=7 FAIL=0`（由 2/5 翻绿）** ⇒ 该红是**夹具陈旧**造成，与 C17 无关。
- **教训（写给下一环 / 人工）**：跑批前必须**核夹具是本会话新起**（比 `CreationDate`，别只看端口在不在位）；
  `Start-Process` 绑不上端口会**静默退出**，只看「端口 LISTENING」会误判。

### 7.2 【既存红点 · 与 C17 无因果】`poll-subscribe` 2 条、`whitelist` 4 条

- 复跑（夹具已新）后：`poll-subscribe-e2e.cjs: PASS=5 FAIL=2`、`whitelist-e2e.cjs: PASS=1 FAIL=4` 仍红。
- **与 C17 无因果的证据（三条）**：
  1. C17 本链**零产品码改动**（§6，`git status` 逐项为空）；
  2. 该复跑轮（`agent-guard poll-subscribe whitelist`）**不含任何多段套件** ⇒ C17 唯一改动实例生命周期的「段内重启」路径
     （stop→wait→start）**一次都没被执行**；本轮只走了「预检（端口空闲 ⇒ 空转）」与「收尾核验」；
  3. `whitelist` **单独跑**（`ECCLAW_LOG_DIR=C:/Temp/ecclaw-c17-s3-wl ... node tools/run-gui-suites.cjs whitelist`）
     仍是 `PASS=1 FAIL=4`（`final=undefined 1→1` / `白名单已落盘 127.0.0.1 · []` / `status=pending`）
     ⇒ **不是跨套件状态污染**。
- 现象线索（如实记录，不下定论）：`poll-subscribe` 抓到的页面文本是**真实 profile 的「服务商设置页」内容**
  （`Aliyun MaaS relay (anthropic)…`），说明该轮宿主当前页停在设置页；`whitelist` 的写操作票据停在 `pending`、计数不涨。
  初判指向**真实 profile 的会话残留页状态**，而非 C17 的端口生命周期改动。
- **处置**：不在本环定论（超出本环写集，且需要产品侧/人工判读）；已如实记入台账 notes，作为**下一链候选**（见 §9）。
  计划文档 Stage 3 的核心判据（端口释放 / 残留进程 / 兜底告警 / 自测）**不受这两条红影响**。

### 7.3 【小观察】中文告警在 GBK 控制台捕获下会花屏

`n1-9223-probe.ps1` 里经 PowerShell 控制台捕获的 node 中文输出出现乱码（`宸查娆呴悊锛…`），
而跑批器自身经 bash 重定向落盘的日志中文**完全正常**（见 §3/§4 的原文）⇒ 属**控制台代码页捕获**问题（PS5.1 按 GBK 读 UTF-8），
不是产品缺陷；仅影响「从 PS 控制台转取 node 中文输出」的取证姿势。

---

## 8. 越界核对（本环写集）

- **仓内改动（全部在 `docs/relay/`）**：`stage-3-inventory.md`（本产物，**覆盖 C16 同名产物**）、
  `stage-3-c16-inventory.md`（C16 同名产物**复制**归档，**未删除**）、`c17-stage3-patch-*.json`（台账 patch）。
- **仓外**：`C:/Temp/ecclaw-verify/c17-stage3/`（`run-real.log` / `run-negative.log` / `run-red-rerun.log` / `run-wl-alone.log` /
  `port-before.txt` / `port-after.txt` / `n1-9223-probe.ps1` / `teardown-probe.cjs` / `preclean-probe.cjs` /
  `port-watcher.cjs` / `selftest-runner.log` / `selftest-regressdiff.log`），
  另有跑批日志目录 `C:/Temp/ecclaw-c17-s3/`（主轮）、`C:/Temp/ecclaw-c17-s3-neg/`（负例轮）、
  `C:/Temp/ecclaw-c17-s3-red/`、`C:/Temp/ecclaw-c17-s3-wl/`。
- **零编辑**：`tools/run-gui-suites.cjs`（只执行）、`tools/run-gui-suites-selftest.cjs`、`tools/stop-sandbox-electron.ps1`、
  `tools/suites/**`、`tools/regress-diff*.cjs`、`electron/**`、`src/**`、`resources/**`、`docs/relay/*.ps1`、`package.json`。
- **零 git 写操作**（commit / push 属人工验收点；本环的 3 个工具文件改动**仍未提交**，见 §9）。
- **实验垃圾已收干净**（实测）：收尾后 `9223/9231/9238/9251` 全部 EMPTY、`electron_count=0`；
  负例用的端口占用者（watcher，pid 218140）已终止、`9251 EMPTY`；N1 探针起的 9223/9238 实例已停干净。

---

## 9. 交给 Stage 4（收尾与交接）

1. **README.md**（新阶段小节 §5.167 + §8 当前状态）与 **task.md**（第一百六十二阶段）待写。
2. **台账**：`docs/relay.json` 经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`（`stage_done` 与 `set_status=done` 同一笔）。
3. **终版 handoff**（仓根，**不提交**）。
4. **未执行的 git 写操作（人工验收点）**：本链共 3 个工具文件改动**尚未提交** ——
   `tools/run-gui-suites.cjs`（+266）、`tools/run-gui-suites-selftest.cjs`（+171）、`tools/stop-sandbox-electron.ps1`（+42）。
   人工提交时建议用 `docs/relay/stage-3-inventory.md` §3/§4/§5 的数字作为验收依据。
5. **下一链候选（须登记）**：
   - ① **既存红点根因取证**：`poll-subscribe`（2 条）+ `whitelist`（4 条）—— 真实 profile 的会话残留页 / 写操作票据终态（§7.2）；
   - ② **夹具生命周期纪律**：`Start-Process` 起夹具绑不上端口会静默退出 ⇒ 跑批前应核「本会话新起」（§7.1），可考虑把夹具自检写进跑批器；
   - ③ **告警可见性**：端口残留目前只进 stdout + `gui-summary.txt`；是否需要独立产物文件 / 退出码旁路提示（Stage 1 §4.3 裁定「不改退出码」，此处不改，仅登记）；
   - ④ **预检覆盖面**：C16 收官总账 §5 未取用者（`phase3r` 2000 上限口径 · `whitelist` 看门狗/票据终态 + `poll-subscribe` watch 过滤与排空 ·
     `agent-two-stage` 超时归因 · C12 留项 · 默认日志目录按轮分子目录 · 差分器 `--scope=` 显式路径负例 · 两个既有红点根因）＋本链新发现。

---

## 10. 证据文件索引

| 证据 | 路径 |
|---|---|
| 主轮跑批 stdout（8 套 + 三次段内重启） | `C:/Temp/ecclaw-verify/c17-stage3/run-real.log` |
| 主轮 summary（逐行） | `C:/Temp/ecclaw-c17-s3/gui-summary.txt` |
| 主轮 scope 意图落盘 | `C:/Temp/ecclaw-c17-s3/gui-run-scope.json` |
| 跑批前快照 | `C:/Temp/ecclaw-verify/c17-stage3/port-before.txt` |
| 跑批后快照 + 核心判据 | `C:/Temp/ecclaw-verify/c17-stage3/port-after.txt` |
| 负例跑批 stdout（兜底 + 告警 + 退出码 0） | `C:/Temp/ecclaw-verify/c17-stage3/run-negative.log` |
| 负例 summary（端口残留小节） | `C:/Temp/ecclaw-c17-s3-neg/gui-summary.txt` |
| 端口占用者日志 | `C:/Temp/ecclaw-verify/c17-stage3/watcher-bound.txt`（+ `.state`） |
| N1 探针日志（停机耗时 / 9223 / 预检） | `C:/Temp/ecclaw-verify/c17-stage3/n1-9223-probe.log` |
| N1 探针脚本 | `C:/Temp/ecclaw-verify/c17-stage3/{n1-9223-probe.ps1,teardown-probe.cjs,preclean-probe.cjs}` |
| 负例占用者脚本 | `C:/Temp/ecclaw-verify/c17-stage3/port-watcher.cjs` |
| 红点复跑（夹具已新） | `C:/Temp/ecclaw-verify/c17-stage3/run-red-rerun.log` |
| `whitelist` 单跑 | `C:/Temp/ecclaw-verify/c17-stage3/run-wl-alone.log` |
| 双自测日志 | `C:/Temp/ecclaw-verify/c17-stage3/selftest-runner.log` / `selftest-regressdiff.log` |
| C16 同名产物归档副本 | `docs/relay/stage-3-c16-inventory.md` |

---

## 11. Stage 3 验收逐条对照

| 验收项（计划文档 / 台账） | 实测 | 判定 |
|---|---|---|
| 定向重跑 REAL 族受影响套件（至少含 `scope`）+ 9238 族任一 | 8 套（含 `scope` 三段 + 5 个 9238 族套件） | ✅ |
| 跑批前起 8897/8898 夹具、`ECCLAW_SANDBOX=1`、沙箱启动器、禁第二实例 | 均满足（夹具陈旧问题已定位并纠正，见 §7.1） | ✅ |
| **核心判据**：跑批后 9238 LISTEN 为空 | 空（`CORE_9238_LISTEN_EMPTY=True`） | ✅ |
| 残留 electron 进程归 0 | `electron_count=0` | ✅ |
| 前后各一次端口/进程快照 | `port-before.txt` / `port-after.txt` | ✅ |
| **负例**：留陈旧占用者 ⇒ 兜底二次停机生效 / 告警显著 + 退出码合裁定 | 兜底恰好 1 轮（轮次=2）+ `!!` 告警 + summary 小节 + **退出码 0** | ✅ |
| 双自测复跑全绿 | 87/87、72/72 | ✅ |
| 不跑全量 L1（零产品码改动） | 未跑；L1 基线不变（3263/8/5，107 套） | ✅ |
| 如实记录新发现 | §7 三条 | ✅ |
| 长跑批期间持锁者续心跳 | `-Action renew` × 3（17:32 / 17:34 / 后续），TTL 1800 s | ✅ |
| 写集不越界 / 无 git 写 | §8 | ✅ |

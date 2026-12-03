# Stage 1 · C18 取证与口径裁定（夹具生命周期 / 世代判据 · 工具链零改动）

> 链 `relay-chain-20261203-000613` · link `relay-01of04` · session `26fc7f9d-c98e-48a3-ab70-243a9a2b10fe` · 2026-12-03
> 目标：跑批前夹具世代校验（消除 C17-7.1 陈旧夹具假红）
> 本阶段**工具链零改动**（只读取证 + 最小实验）；仓内改动 = 本产物 + C17 同名产物归档副本。
> 取证基线：HEAD `da3c66b`（与远端一致）· 工作树仅 5 个「不提交也不删」历史遗留文件 + 本链计划文档 + 台账。

---

## 1. 结论摘要

1. **问题仍然存在**（未被顺带修掉）⇒ 继续 C18，不换题。
2. **7.1 的机械内核已在 HEAD `da3c66b` 上确定性复现**（真实命令 + 真实输出，§4）：新起夹具在端口被占时
   **EADDRINUSE → 进程立刻死（exit code 1）**，而**端口仍由上一代夹具进程服务**，
   「端口有应答」这判据**照样为真** ⇒ 跑批会**静默**连到上一代夹具。
3. **C17 的因果归因只到相关性**：`agent-guard` 2/5 → 7/0 是在**杀掉旧夹具之后**复跑得到的，
   从未在「旧夹具仍在位」前提下复跑过 2/5 ⇒ 「陈旧夹具 ⇒ 2/5」尚未被受控 A/B 证立（§4.4）。
   本阶段把「确定性部分」与「待受控验证部分」切开（§7），Stage 3 必须做那次 A/B。
4. **口径全部裁定完成**（§5–§8），Stage 2 可直接按 §9 的写集实施。

---

## 2. HEAD `da3c66b` 上的实测复核

### 2.1 两个夹具脚本（当前内容与端口占用方式）

| 项 | 8897 | 8898 |
|---|---|---|
| 仓外现存副本 | `C:/Temp/ecclaw-verify/fixture-writer.cjs`（3636 B，mtime 2026-11-02 08:55） | `C:/Temp/ecclaw-verify/fixture-server.cjs`（4116 B，mtime 2026-11-03 08:35） |
| sha256 | `AB8C3D76145588B61FB683A03A3F62B785376953AEC11AB4A0AA09DA014BF55E` | `C4655761039069E44B4EAA19399585C8CF7CA113CF169E3A81E9FACC7650CE26` |
| 端口绑定 | `server.listen(8897, '127.0.0.1')` | `server.listen(8898, '127.0.0.1')` |
| 关键能力 | `/api/writer/stats`（服务端 `echoCount`/`echoes`，页面刷新**不清零**）· `/api/writer/echo` · `/set-probe` · `/api/writer/probe` · `/writer-target` | `/api/demo/echo` · `?setcookie=NAME=VALUE`（persistent/session cookie）· 页面内 `databank.tmall.com` fetch stub · 1200 ms 定时真实请求（observe 通道） |
| 监听错误处理 | **无 `server.on('error')`** ⇒ 端口被占 ⇒ 未捕获异常 ⇒ 进程立刻死（§4 实测 exit code 1） | 同左 |
| 仓内副本 | **不存在**（`tools/fixtures/` 下只有文档类夹具与 `fixture-bookmarks.html`） | **不存在** |

⇒ 两脚本均为 `node:http` 单文件、零依赖、端口硬编码在源码里 ⇒ **逐字入仓**无改写风险。

### 2.2 端口属主 / 创建时刻 / 命令行的取数方式（已实测）

```powershell
Get-NetTCPConnection -LocalPort <port> -State Listen   # → OwningProcess
Get-CimInstance Win32_Process -Filter "ProcessId=<pid>" # → CreationDate / CommandLine / Name
```

实测输出（probe2 §2）：

```
ProcessId    : 465524
Name         : node.exe
CreationDate : 2026/12/3 0:15:18
CommandLine  : "D:\Program Files\nodejs\node.exe" C:\Temp\ecclaw-verify\fixture-writer.cjs
```

**取数口径裁定**（Stage 2 照此实现，用 `powershell.exe` PS5.1 —— 跑批器现有 WMI 调用都是它）：

```powershell
Get-CimInstance Win32_Process -Filter "ProcessId=<pid>" |
  ForEach-Object { "$($_.ProcessId)|$($_.CreationDate.ToString('o'))|$($_.Name)|$($_.CommandLine)" }
```

理由：默认渲染是 `2026/12/3 0:15:18`（**秒级、无时区标注**）⇒ 字符串比较会踩时区/精度坑；
`.ToString('o')` 给 ISO-8601 带时区偏移。**秒级精度 ⇒ 新鲜判据必须带容差（§6.1）**。

### 2.3 依赖 8897 / 8898 的套件完整清单（逐条 file:line，19 个套件）

**8897 族（8 套）**

| 套件 | 命中行 |
|---|---|
| `agent-guard-e2e.cjs` | 15, 83, 146 |
| `agent-two-stage-e2e.cjs` | 15, 85, 149 |
| `export-guard-e2e.cjs` | 178, 315, 340, 345, 372 |
| `login-state-e2e.cjs` | 83, 88 |
| `phase3m-e2e.cjs` | 176, 300, 305, 326, 392 |
| `scope-e2e.cjs` | 17, 234, 261, 281, 288 |
| `two-stage-e2e.cjs` | 21, 104 |
| `whitelist-e2e.cjs` | 22, 106 |

**8898 族（12 套，其中 `export-guard` 与 8897 族重叠 ⇒ 合计 19 个套件）**

| 套件 | 命中行 |
|---|---|
| `phase95-e2e.cjs` | 999, 1007, 1248, 1249, 1250, 1537, 1612 |
| `phase3o-e2e.cjs` | 14, 232 |
| `phase3p-e2e.cjs` | 13 |
| `phase3r-e2e.cjs` | 340, 424 |
| `phase3t-e2e.cjs` | 206, 220 |
| `poll-subscribe-e2e.cjs` | 111 |
| `sse-e2e.cjs` | 131 |
| `event-replay-e2e.cjs` | 108 |
| `event-summary-e2e.cjs` | 123 |
| `phase105-e2e.cjs` | 6, 35 |
| `phase106-e2e.cjs` | 3, 28 |
| `export-guard-e2e.cjs`（重叠） | 227 |

另有非套件引用：`tools/fixtures/fixture-bookmarks.html:20`（8898 任意路径可满足）。

⇒ 与计划文档名单**逐条吻合**（计划 8898 族写 11 个 + `export-guard` 重复计入 8897 族），
**本轮无漂移**，Stage 3 的定向重跑清单以本表为准。

### 2.4 跑批器现有 preflight 接入点（`tools/run-gui-suites.cjs`，1065 行）

| 位置 | 语义 | 与本链的关系 |
|---|---|---|
| L35–36 | `LOG_DIR`（`ECCLAW_LOG_DIR` 或 `C:/Temp/ecclaw-verify`）/ `LOCK_FILE = LOG_DIR/gui-runner.lock` | 世代清单落盘处（同目录） |
| L705 `ensureLogDir(LOG_DIR)` | 日志目录自建（C16 · C15-F1）；失败 ⇒ exit 2 | **必须先于取锁**（锁文件在 LOG_DIR 里） |
| L714 `acquireRunnerLock()` | 跑批器互斥锁；占用 ⇒ `!!` + exit 3；`process.on('exit')` 自动释放 | 本链 preflight 的**落点（§8.1）** |
| L717–735 | `--only=` 解析 + 三表筛出 `selfSuites/isoSuites/realSuites`；无匹配 ⇒ exit 2 | preflight 需要「本轮选了哪些套件」⇒ **必须在筛选之后** |
| L414–427 `precleanPort(port, where, opts)` | 开跑前端口占用预检（探测 → 已被占 ⇒ `releasePortWithFallback`） | **语义不同，不可复用**：它按调试端口停实例（`stop-sandbox-electron.ps1`），**绝不能用于夹具端口**（会裸杀属主） |
| L881 `recordPortResidue` | 端口残留告警：**不并入 bad / 不改退出码**（C17 契约） | 与本链的 fail-closed 是**两个面**（§8.3） |
| L975–995 / L999–1011 / L1028 | `gui-summary.txt` 落盘 / `gui-run-scope.json` 落盘 / `process.exit(bad ? 1 : 0)` | preflight 失败 ⇒ **不得走到这里** |

现成可复用件（Stage 2 直接用，零新写）：`defaultPortProbe`（TCP connect，**禁 `cdpAlive`**：陈旧实例同样应答
`/json/version`）、`isPortListening`、`waitPortReleased`（15 s / 500 ms）、`findPortOwnerPids`、
`ensureLogDir`、`buildPortResidueWarning`。

**夹具端口与调试端口的差别（关键）**：`findPortOwnerPids` 只给 pid，**本链还需要属主的 `CommandLine`**
⇒ Stage 2 在 `fixture-guard.cjs` 里**新增**「取 pid + CreationDate + Name + CommandLine」的取数函数
（`findPortOwnerDetail`），**不改**跑批器既有的 `findPortOwnerPids`（禁改既有函数语义）。

---

## 3. 问题陈述（实测口径）

> 跑批前 8897 / 8898 夹具**不由跑批器起**（人工起；见 `docs/relay/stage-3-c16-inventory.md:276`
> 与 `docs/relay/ledger-archive-2026-11-27-phase142chain.json:142`）。**「起了」≠「起活了」**：
> 端口被上一代占住时，新夹具 EADDRINUSE 立刻死（无人知晓）⇒ **跑批静默连到上一代夹具**。
> 当前**没有任何自动世代校验**：全靠人记得起，且以「端口 LISTENING」当判据（C17 教训明写：别只看端口在不在位）。

---

## 4. 7.1 的确定性复现（真实证据）

### 4.1 复现脚本与产物（仓外，不入仓）

- `C:/Temp/ecclaw-verify/c18-s1-fixture-probe.ps1`（+ 同名 `.log`）
- `C:/Temp/ecclaw-verify/c18-s1-fixture-probe2.ps1`（+ 同名 `.log`）
- 夹具启停日志：`c18-s1-{a1,b2,a2,s1,s2,p2-a,p2-a2,p2-decoy}.{out,err}.log`
- 两个探针**当场收干净**（实测收尾：`port 8897 owner after = 0` · `port 8898 owner after = 0`）。

### 4.2 机械内核（确定性，已证立）—— probe1 实测原文

```
--- A. 起第一代夹具（8897） ---
A started pid=292752 listening=True
A port owner pid = 292752
A proc info = pid=292752 name=node.exe creation=2026/12/3 0:13:48 cmd="D:\Program Files\nodejs\node.exe" C:\Temp\ecclaw-verify\fixture-writer.cjs

--- C. 起第二代夹具（端口已被第一代占住）= C17 7.1 的机械内核 ---
B spawn returned immediately; HasExited after 1.5s = False
B exit code = 1
B stderr = node:events:505 | throw er; // Unhandled 'error' event | Error: listen EADDRINUSE: address already in use 127.0.0.1:8897 | ...
B 死后再看 8897 owner pid = 292752  (仍是第一代? True)
第一代 proc info = pid=292752 name=node.exe creation=2026/12/3 0:13:48 cmd="...\fixture-writer.cjs"
!! 端口有应答（陈旧实例同样应答 = 假活判据）= {"echoCount":0,"echoes":[]}
```

8898 同口径（S1 pid 123312 / S2 exit code 1 / `EADDRINUSE ... 127.0.0.1:8898` / 死后 owner 仍是 S1）。

**四条可复用的实证事实**：

| # | 事实 | 证据 |
|---|---|---|
| F1 | 新夹具在端口被占时 **exit code 1 + stderr 有 EADDRINUSE**，但**起它的调用方若不查退出码就完全无感**（`Start-Process` 立刻返回） | probe1 §C：`HasExited=False`（1.5 s 时已死）、`exit code = 1` |
| F2 | 端口**仍由上一代进程服务**（owner pid 不变） | probe1 §C：`B 死后再看 8897 owner pid = 292752 (仍是第一代? True)` |
| F3 | **「端口有应答」为真** ⇒ 以应答为判据 = 假绿 | probe1 §C 的 `!!` 行；probe2 §3 的 decoy 也应答 |
| F4 | 上一代夹具**带旧计数**（服务端状态跨轮累积），新世代归零 | probe2 §1：`{"echoCount":0,"echoes":[]}` → 3 次 echo → `{"echoCount":3,"echoes":[…]}` → 杀掉重起 → 回到 `{"echoCount":0,"echoes":[]}` |

**F4 与 C17 的 `echoCount=17` 完全同源**（C17 §7.1 原文：「夹具计数带着旧数据（`echoCount=17`）」）
—— 即 C17 观察到的「跑批连到旧夹具」，其**可观测证据就是旧计数**，本阶段已独立复现该现象。

### 4.3 守卫负例（属主非夹具 ⇒ 不杀）—— probe2 §3 实测

```
decoy owner pid = 467224
decoy proc info = pid=467224 name=node.exe creation=2026/12/3 0:15:22 cmd="D:\Program Files\nodejs\node.exe" C:\Temp\ecclaw-verify\c18-decoy-not-a-fixture.cjs
decoy cmd 含 fixture-writer.cjs ? False
=> 判据：命令行不匹配夹具脚本名 ⇒ 不杀、告警、拒绝开跑（fail-closed）
decoy 应答 = （有应答）
```

⇒ **「命令行匹配夹具脚本名」是可用且可机器判定的边界**（`CommandLine` 大小写不敏感包含 basename）。

### 4.4 【诚实记录】C17 的 2/5 ↔ 7/0 未做受控 A/B（归因缺口）

- C17 §7.1 的处置顺序是：**先杀旧夹具 → 重起 → 复跑 ⇒ 7/0**。
  **从未**在「旧夹具仍在位」的前提下复跑以复现 2/5 ⇒ 「陈旧夹具 ⇒ 2/5」目前只是**相关性**。
- 且从机制看，`agent-guard-e2e.cjs:174-177` 的关键断言是
  `out.after.echoCount === out.before.echoCount + 1` ⇒ **对旧计数是鲁棒的**（旧计数 17 不会让它红）。
  真正红的 5 条（`确认卡片出现` / `卡片文案` / `「允许」被点到` / `agent 正常退出` / `页面真被点了`）
  指向**「agent 没能完成点击」**这一类原因（LLM/工具侧瞬时失败、或页面未就绪），**不是**「旧计数」本身。
- ⇒ 裁定：**C18 目标不受影响**（无论 2/5 真因是什么，「跑批前夹具世代不可验证」这个洞是真的），
  但 **Stage 3 必须补这次受控 A/B**（旧世代在位 vs 新世代在位，跑同一套件对拍），
  以便给 C17 的归因**定性**（成立 / 不成立），而不是继续把「陈旧夹具」当既定前提。
  **A/B 若证伪 C17 归因，按「如实记录」写入 Stage 3 产物，不改 C18 的实施范围。**

---

## 5. 夹具脚本入仓方式（裁定）

1. **入仓位置**：`tools/fixtures/fixture-writer.cjs`、`tools/fixtures/fixture-server.cjs`（目录已存在）。
2. **内容**：**逐字复制** Temp 现存副本（sha256 见 §2.1），**不改端口、不改行为、不加参数**。
   入仓后脚本路径出现在 `CommandLine` 里 ⇒ 世代清单要记 `scriptPath` = 仓内路径。
3. **漂移时以谁为准（裁定）**：**仓内副本为准**（`tools/fixtures/` 是可复现真源）；Temp 副本视为**派生物**。
   `fixture-guard.cjs status` 必须**显式比对两者哈希**并在不一致时给提示行
   （`!! 夹具副本漂移：仓内 <sha16> vs Temp <sha16> · 以仓内为准`）—— **提示 ≠ 判红**（不计 bad、不改退出码）。
4. **启动方式**：一律用**仓内副本**启动（`node <repo>/tools/fixtures/fixture-writer.cjs`），禁止再从 Temp 启动
   ⇒ 世代清单里的 `scriptSha256` 才有单一真源意义。
5. **夹具存活期**：夹具**不属于跑批器的收尾停机对象**（与 C17 的调试端口释放是不同面）。
   裁定：**跑批结束后夹具默认留在位**（下一轮 preflight 按世代判据决定是否重起），
   但**必须写进世代清单**（pid/CreationDate/startedAt）⇒ 下一轮能判「上一轮留下」。

---

## 6. 世代判据（写死）

### 6.1 新鲜判据

> **夹具新鲜 ⇔ 端口属主进程的 `CreationDate` ≥ 本轮起点 − 2 s。**

- **本轮起点** = 跑批器进程启动时刻（`main()` 入口记录的 `roundStartedAt`；不是「夹具探测时刻」）。
- **容差 2 s 的理由**：`CreationDate` 输出是**秒级**（§2.2 实测），`roundStartedAt` 是毫秒级
  ⇒ 不带容差会把「同一秒内起的夹具」误判为陈旧。
- **为什么不以「端口有应答」为判据**（写死理由）：
  ① **陈旧实例同样应答**（F3 实测）⇒ 假绿；
  ② 与 C17 的 `cdpAlive` 坑**同源**（探 `/json/version`，陈旧实例照样答）⇒ 本仓已证伪过一次，不再重复；
  ③ 应答**不携带世代信息**（应答 ≠ 谁在答 ⇒ 必须去问属主的 `CreationDate`）。
- **为什么不以「pid 是否在清单里」为判据**：pid 会跨轮复用；清单本身可能来自上一轮 ⇒ 不可作唯一判据。

### 6.2 陈旧判据

> **夹具陈旧 ⇔ 属主 `CommandLine` 匹配夹具脚本名，但 `CreationDate` < 本轮起点 − 2 s。**

（属主匹配脚本名 = 我们的夹具，可安全精确重起；匹配不上 = 别人的进程，见 §7。）

### 6.3 世代清单（落盘位置与格式，写死）

- **位置**：`ECCLAW_LOG_DIR/fixture-generation.json`（跑批器 `LOG_DIR`；与 `gui-run-scope.json`、
  `gui-summary.txt`、`gui-runner.lock` 同目录 ⇒ 一处找齐）。
- **格式**（UTF-8，2 空格缩进）：

```json
{
  "generationId": "2026-12-03T00:20:31.412Z-<pid>",
  "roundId": "<跑批器 round_id>",
  "roundStartedAt": "<ISO-8601，本轮起点>",
  "checkedAt": "<ISO-8601>",
  "logDir": "<LOG_DIR>",
  "fixtures": {
    "8897": {
      "port": 8897,
      "scriptPath": "<仓内 tools/fixtures/fixture-writer.cjs>",
      "scriptSha256": "<64hex>",
      "pid": 465524,
      "name": "node.exe",
      "creationDate": "2026-12-03T00:15:18.000+08:00",
      "startedAt": "<ISO-8601>",
      "state": "fresh|stale|foreign|missing|failed",
      "action": "none|started|restarted|aborted",
      "repoCopySha256": "<64hex>",
      "tempCopySha256": "<64hex|null>",
      "drift": false
    },
    "8898": { "…同上…" }
  },
  "verdict": "ok|aborted"
}
```

- **写盘纪律**：**每次 preflight 都落盘**（含 `aborted` 形态）⇒ 出事时能回看「那一轮看到的是谁、什么时候起的」；
  写不下去只提示不静默（沿用 `writeRunScope` 的 `{ok:false, reason}` 形态）。
- **不污染既有 summary 口径**：世代清单是**独立文件**，不进 `gui-summary.txt`；
  其内容里**不得**出现 `^(\S+): PASS=` 形态的行 ⇒ 差分器 `tools/regress-diff.cjs` 的 summary 解析逐字不变。

---

## 7. 杀进程的安全边界（写死）

> **只杀「`Get-CimInstance` 的 `CommandLine` 匹配夹具脚本 basename」的端口属主进程。**

1. **匹配判据**（两个条件**同时**成立才算「我们的夹具」）：
   ① `CommandLine` 大小写不敏感**包含**夹具脚本 basename（`fixture-writer.cjs` / `fixture-server.cjs`）；
   ② 进程 `Name` ∈ {`node.exe`}。
2. **不满足 ⇒ 不杀**：显著告警 + **拒绝开跑**（fail-closed）。
   实测依据：probe2 §3 的 decoy（命令行是 `c18-decoy-not-a-fixture.cjs`）⇒ 判据可机器判定。
3. **禁按端口裸杀**（禁用 `stop-sandbox-electron.ps1`；禁「枚举端口属主后一律 Stop-Process」）。
   `precleanPort` **不可**用于夹具端口（它是「按调试端口停实例」语义，见 §2.4）。
4. **杀之前二次确认**：kill 前**重新取一次属主**（pid + CommandLine）⇒ 与判定时不一致就放弃并 fail-closed
   （防「判定后进程换了」的竞态）。
5. **只杀属主本身**（不按命令行批量杀 node.exe —— 会误伤别的 node 进程）。
6. **杀后必须等端口释放**再重起：复用跑批器既有 `waitPortReleased`（15 s / 500 ms 轮询）；超时 ⇒ fail-closed。
7. **9223 / 9231 / 9238 / 9239 零触碰**：夹具端口集合写死 = {8897, 8898}，
   **不得**把它们加进任何「端口属主清理」流程。

---

## 8. 跑批器接入点（裁定）

### 8.1 preflight 的位置（顺序写死）

```
main()
  ├─ 读套件清单 / 解析 args / --list 提前返回（现状不动）
  ├─ ensureLogDir(LOG_DIR)                       ← 现状不动（C16 已定此序）
  ├─ acquireRunnerLock()                          ← 现状不动（exit 3 = 并发拒绝）
  ├─ 筛出本轮套件（--only / 名字过滤）           ← 现状不动
  ├─ ★ 夹具世代 preflight（本链新增）              ← 落点在此
  │    ├─ 算「本轮需要的夹具端口集合」
  │    ├─ 逐端口：查属主 → 判新鲜/陈旧/异主 → 精确重起（必要时）
  │    ├─ 落盘世代清单 fixture-generation.json
  │    └─ 失败 ⇒ 显著告警 + 写中止标记 + 拒绝开跑（不产出 summary）
  ├─ （其后）跑 SELF / ISOLATED / REAL 三族         ← 现状不动
  └─ 落盘 summary / scope / 退出码                ← 现状不动
```

**为什么落在 `acquireRunnerLock()` 之后**（裁定理由）：
① `LOG_DIR` 必须先自建（锁文件在 LOG_DIR 里，C16 已定序）⇒ preflight 必需 `LOG_DIR` ⇒ 只能在 `ensureLogDir` 之后；
② **两个跑批器并发**时，若 preflight 在取锁之前 ⇒ 两边会**同时**重起夹具、互相踩 ⇒ 必须落在互斥锁之内；
③ preflight 失败 ⇒ `process.exit(2)` ⇒ `acquireRunnerLock` 注册的 `process.on('exit', release)` 会**释放锁**
   ⇒ 不留死锁（既有机制，无需改动）。

**preflight 需要的「本轮套件集合」**：放在套件筛选**之后**（现状 L732「无匹配 ⇒ exit 2」之后），
用**被选中套件的源码**判定是否需要夹具（扫 `127.0.0.1:8897` / `8898` 字面量）。
⇒ 选中的套件都不需要夹具 ⇒ **整段 preflight 跳过**（零进程变更、零噪音）。

### 8.2 preflight 的动作矩阵（写死，Stage 2 逐形态实现 + 自测）

| 本轮需要端口 P | 属主 | 判定 | 动作 |
|---|---|---|---|
| 否（无套件需要） | — | — | **跳过**（不探测、不起、不落清单以外的任何东西） |
| 是 | 无属主 | missing | 用**仓内副本**起 → 等端口起来 → 复核属主 = 新 pid 且新鲜 ⇒ 落清单 |
| 是 | 属主命令行匹配夹具名，`CreationDate` ≥ 起点−2 s | fresh | **不重启**（不产生多余进程变更） |
| 是 | 属主命令行匹配夹具名，`CreationDate` < 起点−2 s | stale | 二次确认 → **只杀该属主** → 等端口释放 → 起仓内副本 → 复核新鲜 ⇒ 落清单 |
| 是 | 属主**不**匹配夹具名 | foreign | **不杀** → 显著告警 → **fail-closed 拒绝开跑** |
| 是 | 属主匹配但杀不掉 / 端口不释放 / 重起后不新鲜 | failed | 显著告警 → **fail-closed 拒绝开跑** |
| 是 | 重起时又撞 EADDRINUSE（自己起的也死） | failed | **必须检出**（比对期望 pid 与实际属主）⇒ fail-closed |

**「EADDRINUSE 静默死检出」的判据**（Stage 2 必须实现）：起夹具后**不能只看「端口有应答」**，
必须取**实际属主 pid** 与**期望 pid** 比对，并比 `CreationDate`
⇒ 「应答来自别的进程」与「我起的那个死了」都能被检出（这是 F1/F2/F3 的直接对策）。

### 8.3 退出码与「不改退出码」语义的差异（必须写进 Stage 2 产物）

| 情形 | 退出码 | 写 `gui-summary.txt` | 计入 bad | 与 C17 契约的关系 |
|---|---|---|---|---|
| 端口残留（调试端口） | **不变**（C17：只告警） | 写（独立小节） | **不计** | C17 既有契约，**不动** |
| **夹具 preflight fail-closed** | **2**（跑批器级失败） | **不写** | 不适用（没跑套件） | **新面**：与上面是**不同面** |
| 有红套件 | 1 | 写 | 计入 | 现状不动 |
| 并发拒绝（锁被占） | 3 | 不写 | — | 现状不动 |

**裁定**：preflight fail-closed ⇒ **exit 2**（与「有红套件」的 1、「并发拒绝」的 3 区分开），
**绝不产出 summary**（不产出错误基线），**不改任何既有断言口径**。

**「不写 summary」的副作用必须显式处置**：`gui-summary.txt` 是上一轮的旧文件，
差分器若被误喂 ⇒ 拿旧 summary 跟旧基线比 ⇒ **假绿**。
裁定：preflight 中止时**写独立中止标记** `ECCLAW_LOG_DIR/gui-run-abort.json`
（`{round_id, started_at, reason, fixtures:[…]}`）+ 打印 `!!` 行；
**并在 Stage 3 产物写明操作纪律：「preflight 中止的一轮不得喂差分器」**。
（**不删、不覆盖**旧的 `gui-summary.txt` —— 删除属人工红线。）

---

## 9. Stage 2 写集（逐文件，写死）

| # | 文件 | 动作 | 约束 |
|---|---|---|---|
| 1 | `tools/fixture-guard.cjs` | **新**：`status` / `ensure` / `restart` 三动作 + 世代清单读写 + 取数（pid/CreationDate/Name/CommandLine）+ `--selftest` 形态矩阵 | 零新依赖；只用 node 内置 + `powershell.exe` WMI；**不得**改跑批器既有函数语义 |
| 2 | `tools/fixtures/fixture-writer.cjs` | **新**：逐字复制 Temp 副本（sha256 `AB8C3D76…`） | 逐字，不改端口 |
| 3 | `tools/fixtures/fixture-server.cjs` | **新**：逐字复制 Temp 副本（sha256 `C4655761…`） | 逐字，不改端口 |
| 4 | `tools/run-gui-suites.cjs` | 改：接入 preflight（§8.1 落点）+ 需要夹具的端口集合判定 | **CLI 向后兼容零变化**（`[套件名…]` / `--list` / `--only=` / `ECCLAW_LOG_DIR` / `gui-runner.lock` / `gui-run-scope.json` / SELF·ISOLATED·REAL 三表 / REAL_PHASE_PLANS 多段语义全不变）；既有断言与计数口径逐字不动 |
| 5 | `tools/run-gui-suites-selftest.cjs` | 改：**新增**（不修改既有断言）跑批器侧接入断言（preflight 落点 / 需要端口集合判定 / fail-closed 时不写 summary） | 只增不改；既有 87 条断言逐字保留 |

- **形态矩阵自测归属**：夹具生命周期的 6 形态（missing / fresh / stale / foreign / 重起失败 / EADDRINUSE 静默死）
  放在 **`tools/fixture-guard.cjs --selftest`**（自带、自注入探针、**不起 Electron、不起真夹具**）；
  跑批器侧只留「接入是否正确」的少数几条断言（放 #5）。这样**不新增套件文件**、不改既有套件。
- **禁改（逐条）**：`electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/lib/**`、
  `tools/regress-diff*.cjs`、`docs/relay/*.ps1`、`package.json`、`AGENTS.md`、`CLAUDE.md`。
- **若实施中必须改产品码或套件 ⇒ 立即 `blocked` 回人工**。

---

## 10. 越界核对（本环写集）

- **仓内改动（全部在 `docs/relay/`）**：`docs/relay/stage-1-inventory.md`（本产物，**覆盖 C17 同名产物**）、
  `docs/relay/stage-1-c17-inventory.md`（C17 同名产物**复制**归档，**未删除**）、台账 patch 文件。
- **仓外**：`C:/Temp/ecclaw-verify/c18-s1-fixture-probe.ps1` / `…probe2.ps1`（+ 两份 `.log`）、
  `c18-s1-*.{out,err}.log`、`c18-decoy-not-a-fixture.cjs`（decoy 探针脚本）。
- **零编辑**：`tools/**`（只读 + 执行）、`tools/suites/**`、`electron/**`、`src/**`、`resources/**`、
  `docs/relay/*.ps1`、`package.json`。
- **零 git 写操作**（commit / push 属人工验收点）。
- **实验垃圾已收干净**（实测）：探针收尾 `port 8897 owner after = 0` · `port 8898 owner after = 0`；
  **9223 / 9231 / 9238 / 9239 全程零触碰**（探针只碰 8897/8898）。

---

## 11. 交给 Stage 2（实施）

1. 按 §9 的 5 个文件实施；§5/§6/§7/§8 的裁定**逐条落地**（不做二次设计）。
2. 先落 `tools/fixtures/*.cjs` 两份逐字副本（sha256 核对），再写 `tools/fixture-guard.cjs`，最后接跑批器。
3. 自测：`node tools/fixture-guard.cjs --selftest`（6 形态矩阵全绿）+
   `node tools/run-gui-suites-selftest.cjs`（既有 87 条 + 新增，逐条绿）+
   `node tools/regress-diff-selftest.cjs`（仍 72/72）。
4. CLI 向后兼容自检：`--list` 三表行逐字不变；`ECCLAW_LOG_DIR` 指向临时目录时能自建；
   `gui-run-scope.json` / `gui-runner.lock` 落盘不变。
5. `pnpm typecheck` / `pnpm build` 实测通过；MCP 工具恒 **27**；产品码与套件零改动。
6. **不得**顺手改任何既有断言或放宽判据（红线）。

## 12. 交给 Stage 3（实测对拍）

1. **正例**：夹具本轮已起 ⇒ preflight 判新鲜 ⇒ **不重启**（比对 pid 前后一致）。
2. **核心负例**：人为用旧世代夹具占住 8897/8898（`CreationDate` 早于本轮起点）⇒ preflight 判陈旧 ⇒ 精确重起 ⇒
   **只杀匹配夹具名的那一个** ⇒ 跑批后 `agent-guard` 复跑。
3. **受控 A/B（补 C17 §4.4 归因缺口）**：旧世代在位 vs 新世代在位各跑一次 `agent-guard`，对拍 PASS/FAIL 明细
   ⇒ 给 C17 的 2/5 ↔ 7/0 归因定性（成立 / 不成立），如实记录。
4. **守卫负例**：非夹具进程占 8897 ⇒ fail-closed + **不得杀**（杀完复查 pid 仍在）。
5. **EADDRINUSE 静默死检出**：起第二个夹具撞端口 ⇒ 必被 preflight 检出（不带着病开跑）。
6. 定向重跑清单以 §2.3 的 19 个套件为准（8897 族 8 + 8898 族 12，`export-guard` 重叠）。
7. 收尾核验：9238 残留为空、残留 electron 归 0；夹具处置（默认留在位）写进产物。

---

## 13. 本阶段未做 / 待人工知悉

- **未做**：端到端的 `agent-guard` 2/5 ↔ 7/0 受控 A/B（需 Electron + 真实 profile + LLM agent）⇒
  按计划归属 Stage 3（§12.3）。本阶段只做了**确定性机械内核**的复现（§4.2/§4.3）。
- **未做**：C17 §7.2 的两个既存红点（`poll-subscribe` 2 条 / `whitelist` 4 条）根因定性 ⇒ 仍是下一链候选。
- **未做**：全量 L1（本链工具侧零产品码改动 ⇒ 基线维持 3263 / 8 / 5）。
- **未做**：任何 git 写操作（commit / push 属人工验收点）。
- **待人工知悉**：`tools/fixtures/` 将新增两份夹具副本（Stage 2）；`docs/relay/stage-1-c17-inventory.md`
  是 C17 同名产物的归档副本（复制，未删原件）。

# C16 Stage 3 · 实测对拍（真实套件定向重跑 + 差分器三场景）

- 链：`relay-chain-20261202-085032`（chain_tag 1202-0850）｜本环：relay-03of04｜RELAY_STAGE=3
- session：`a856bb11-9249-4e61-bbed-0dd8f081aa9e`
- 依据：`docs/relay/stage-1-inventory.md`（三裁定，权威口径）｜`docs/relay/stage-2-inventory.md`（stage 2 落地）
  ｜计划：`docs/plan-relay-next13.md` §Stage 3
- 上一环旧件已归档：`docs/relay/stage-3-c15-inventory.md`（cp，未删；C15 原件在 git `98a70f4` 链历史中）
- 本环**零编辑**产品码 / 套件 / 跑批器 / 差分器（stage 2 交付物全程逐字未动）；**git 写操作零执行**

---

## 0. 结论速览

| 判据（计划 §Stage 3） | 结论 | 证据 |
|---|---|---|
| **F1**：`ECCLAW_LOG_DIR` 指向不存在目录 ⇒ 跑批器**自建目录并正常跑完**（改前 ENOENT exit 2） | **达成** | §2.1：目录 `C:/Temp/ecclaw-c16-s3` 跑前不存在 ⇒ 跑后自动生成并写入 `gui-runner.lock`；整轮 8 套跑完 |
| **F1 反向**：目录路径被文件占用 ⇒ 报错清晰、点名路径、非 0 退出、不静默 | **达成** | §2.2：`EEXIST` + 路径 + 三行提示，exit 2，无 ENOENT 堆栈 |
| 定向重跑 C13 曾 0/0 的 8 套（夹具 8897/8898 在位 / `ECCLAW_SANDBOX=1` / 沙箱启动器 / 无第二实例） | **达成** | §3：8/8 套跑完，ZERO=0、缺段=0、豁免=0、SKIP_HEAVY=0 |
| 每套计数与 C15 同批次基线**逐套一致** | **达成（8/8 逐套逐字相同）** | §3.2 对照表 |
| 差分器场景①：全量对拍 ⇒ **缺失项仍照报**（老口径逐字） | **达成** | §4.1 D1a/D1b：「=== 本轮缺失套件 99 项（上一轮有、本轮 summary 没有 → 核是否漏跑）」+ 99 行逐项 |
| 差分器场景②：定向对拍（8 套 vs 上轮 107 套）⇒ **缺失不刷屏**（F4） | **达成** | §4.2 D2：「=== 本轮未跑（定向重跑范围外）99 项」+ 10 项样例 + 「其余 89 项见 --json」；**无**「=== 本轮缺失套件」 |
| 差分器场景③：`--logs` 指向另一轮目录 ⇒ **同轮错配被检出并提示**（C14-F1） | **达成（三道校验各以真实数据命中）** | §4.3 D3 跨轮残留 102、D3b 口径不一致 ×8、D3c 同目录拒绝校正上轮基线 |
| 「真漏跑不被藏掉」 | **达成** | D2：`missingPlanned=0`（本轮计划的 8 套一个没漏）；D1b 全量轮缺失仍逐项报 |
| 自测不低于 stage 2 落地值（差分器 72/0、跑批器 63/0） | **达成** | §5：`regress-diff-selftest` PASS 72 / FAIL 0；`run-gui-suites-selftest` PASS 63 / FAIL 0 |
| 不跑全量 L1（改动不触产品码） | **达成** | §7：`git status` 与本环开工快照逐字一致（除本环新增的归档件） |
| 写集纪律（只写 `docs/relay/stage-3-inventory.md` + C15 归档件 + 台账补丁） | **达成** | §7 |

> 一句话：C16 三条候选在**真实链路**上全部成立——F1 的目录自建让「指向新目录的第一轮」从「崩溃 exit 2」变成「正常跑完」，
> C14-F1 三道校验在真实跨轮目录上各命中一次且**只提示不改判定**，F4 让定向轮的 99 项缺失从「刷屏」变成「报数 + 10 项样例」，
> 同时全量轮的缺失口径**逐字未变**、真漏跑仍单列。

---

## 1. 环境与预检

| 项 | 实测值 | 判读 |
|---|---|---|
| 夹具 8897 | `GET /api/writer/stats` → `{"echoCount":0,"echoes":[]}` | 在位（本会话新起：`C:/Temp/ecclaw-verify/fixture-writer.cjs`，端口常量 `PORT = 8897`） |
| 夹具 8898 | `GET /` → HTTP 200 | 在位（本会话新起：`C:/Temp/ecclaw-verify/fixture-server.cjs`） |
| 跑批前端口 | `netstat` 无 8897/8898/9223/9238/9231 LISTENING | 两个夹具确为本会话新起；无用户实例 9223 ⇒ REAL 族走「自起沙箱实例 @9238」路径 |
| 跑批前进程 | 无 `electron.exe`；仅 1 个 `node`（本链驱动） | **无第二实例**、不抢前台 |
| 跑批器互斥锁 | `C:/Temp/ecclaw-c16-s3/gui-runner.lock`（跑批前该目录整体不存在） | 新目录 ⇒ 天然无并发 |
| 跑批环境 | `ECCLAW_SANDBOX=1` + 跑批器自注 `ECCLAW_SANDBOX=1` 到每套件环境；REAL 实例经 `tools/start-sandbox-electron.ps1` 起在虚拟桌面 | 符合沙箱铁律 |
| 检出 | 主检出 `F:\soft\00selfmade\ecclaw`（非 worktree 副本）；`out/` 构建产物在位（stage 2 `pnpm build` 产物） | 无陈旧副本 |
| 锁心跳 | `relay-lock.ps1 -Action renew` 于 09:17 成功（holder = 本 session id） | 长跑批期间 TTL 1800s 有效 |

---

## 2. F1 实测 · 跑批器自建 `ECCLAW_LOG_DIR`

### 2.1 正向：目录不存在 ⇒ 自建并正常跑完（改前会 ENOENT 崩溃）

```
$ ECCLAW_LOG_DIR=C:/Temp/ecclaw-c16-s3 ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs \
    agent-guard agent-two-stage login-state phase4v poll-subscribe scope two-stage whitelist
```

跑批前 `C:/Temp/ecclaw-c16-s3/` **整体不存在**（stage 1 探针 A 的同款前置条件）；跑批中实测：

```
drwxr-xr-x  C:/Temp/ecclaw-c16-s3/          （mtime 09:18 ⇒ 本轮自建）
-rw-r--r--  gui-runner.lock  6 bytes         （09:18 写入 ⇒ 取锁成功，不再 ENOENT）
```

- 改前同一输入的结局（stage 1 §1.2 实测）：`跑批器崩溃：Error: ENOENT: no such file or directory,
  open 'C:\Temp\ecclaw-c16-probe-enoent\gui-runner.lock'` → 顶层 catch → **exit 2**，一枪未发。
- 改后同一输入：**目录自建 → 取锁成功 → 8 套全部跑完 → 收尾写出 `gui-summary.txt` 与 `gui-run-scope.json`**。
- 退出码：`bad>0` ⇒ **exit 1**（跑批器判定有红，见 §3.3）；**未走崩溃路径**（输出中无「跑批器崩溃」，无 ENOENT 堆栈）。

### 2.2 反向：目录路径被一个文件占用 ⇒ 清晰报错、点名路径、exit 2

```
$ printf 'x' > C:/Temp/ecclaw-c16-notadir.txt
$ ECCLAW_LOG_DIR=C:/Temp/ecclaw-c16-notadir.txt node tools/run-gui-suites.cjs zzz-nonexistent-suite
!! 无法创建日志目录：C:/Temp/ecclaw-c16-notadir.txt
   原因：EEXIST: EEXIST: file already exists, mkdir 'C:\Temp\ecclaw-c16-notadir.txt'
   该目录用于放 gui-runner.lock / gui-summary.txt / gui-<suite>.log；请先修好这个路径再跑批。
rc=2
```

⇒ 点名路径 ✓、原因可读 ✓、**不静默吞掉** ✓、非 0 退出 ✓、**未回落到 ENOENT 堆栈** ✓、未继续跑批 ✓（无目录 ⇒ 无锁文件 ⇒ 互斥失效，必须停）。

---

## 3. 定向重跑实测（C13 曾 0/0 的 8 套）

### 3.1 本轮摘要（`C:/Temp/ecclaw-c16-s3/gui-summary.txt`，逐行原文）

```
agent-guard-e2e.cjs: PASS=7 FAIL=0 SKIP=0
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
=== ALL: 59 PASS / 6 FAIL / 0 SKIP（2 个套件有红）===
```

**ZERO=0** ⇒ 上轮（`docs/relay/stage-3-l1-summary.txt`）那 8 个「摘要 0/0」的套件**本轮全部有真计数**；
「摘要 0/0」这一形态在本轮**一条都没再出现**（这正是 C15 修双流捕获 + C16 修计数口径要根治的东西）。

### 3.2 逐套对照（C15 同批次基线 vs 本轮）

| 套件 | C15 stage 3 基线 | 本轮 | 判读 |
|---|---|---|---|
| agent-guard | 7 PASS / 0 FAIL / SKIP=0 | **7 / 0 / 0** | 一致 |
| agent-two-stage | 8/0（该轮曾抖成 3/5，单跑复核 8/0） | **8 / 0 / 0** | 一致；C15 记的抖动**本轮未复现** |
| login-state | 4/0（phases=set,check） | **4 / 0 / 0**（phases=set,check） | 一致 |
| phase4v | 17/0 | **17 / 0 / 0** | 一致 |
| poll-subscribe | 5/2（rc=1 class=FAIL） | **5 / 2**（rc=1 class=FAIL） | **同名同数 ⇒ 既有噪声红点**，非本链引入 |
| scope | 15/0（phases=p1,p2,p3） | **15 / 0 / 0**（phases=p1,p2,p3，三段全跑） | 一致 |
| two-stage | 2/0 | **2 / 0 / 0** | 一致 |
| whitelist | 1/4（rc=1 class=FAIL） | **1 / 4**（rc=1 class=FAIL） | **同名同数 ⇒ 既有噪声红点**，非本链引入 |

⇒ **8/8 逐套计数与 C15 基线逐字相同**；本轮唯一两个红点（poll-subscribe 5/2、whitelist 1/4）与 C15 §3 表**同名同数**，
按既定判读铁律归为**既有噪声红点，不回退产品、不回退工具**。

### 3.3 红点逐条归因（先归因再记账）

| 红点 | 归因 | 依据 |
|---|---|---|
| `poll-subscribe-e2e.cjs` 5 PASS / 2 FAIL | **既有噪声**（环境/时延类，非本链引入） | C15 §3 同名同数；本轮为 REAL profile 自起实例、夹具在位、无并发 |
| `whitelist-e2e.cjs` 1 PASS / 4 FAIL | **既有噪声**（跨套件白名单/票据终态族） | C15 §3 三轮同数；失败文案为票据终态 `executed` / 白名单落盘 / 二次点击放行四条，属该族已知形态 |

- 跑批器判定：**2 个套件有红 ⇒ 退出码 1**（非 2 = 非崩溃）。
- 本轮**零新增红点**、零超时、零豁免、零缺段 ⇒ 与 C16 目标（工具链口径）无因果关系。

### 3.4 本轮意图落盘（F4 数据源）实测

`C:/Temp/ecclaw-c16-s3/gui-run-scope.json` 实际内容（跑批器写盘，7 字段齐全）：

```json
{ "round_id": "2026-12-02T01-18-41-475Z-531372",
  "started_at": "2026-12-02T01:18:41.475Z", "finished_at": "2026-12-02T01:30:29.092Z",
  "picked": ["agent-guard","agent-two-stage","login-state","phase4v","poll-subscribe","scope","two-stage","whitelist"],
  "only": "", "selected": [ …8 个 .cjs… ], "ran": [ …8 个 .cjs… ] }
```

- `picked` 非空 ⇒ **定向轮**判定成立；`selected` = `ran` = 8 ⇒ **计划内 0 漏跑**。
- 落盘发生在 `gui-summary.txt` 之后（stage 2 §1.1 裁定），与摘要**同目录同轮**。

---

## 4. 差分器场景对拍（真实数据，六次调用覆盖计划三场景）

公共数据：`prev = docs/relay/stage-3-l1-summary.txt`（107 套，含 8 个 0/0 套件），
`cur = C:/Temp/ecclaw-c16-s3/gui-summary.txt`（本轮 8 套）。
产出件：`C:/Temp/ecclaw-c16-d1a|d1b|d2|d3|d3b|d3c.{txt,json}`。

### 4.1 场景① 全量对拍 ⇒ 缺失项仍照报（老口径逐字不变）

**D1a 真正的全量 vs 全量**（`prev = gui-summary-run190.txt`（107 套，11-30 全量轮） vs `cur = stage-3-l1-summary.txt`（107 套，C13 全量轮））：

```
=== 套件数 107（上轮 107）
=== 原始 PASS=3206 FAIL=0（上轮 PASS=3206 FAIL=0）
=== 新增红点 0 项 … === 计数口径漏计 8 项 === 需人工确认 8 项
```

⇒ 两轮套件集合完全相同 ⇒ `missing=0` ⇒ **不出现缺失段**（正确：没缺就不报）。

**D1b 决定性对照**（`prev` = 107 套 / `cur` = 8 套，**不给** `--logs`/`--scope` ⇒ 无 scope ⇒ 回落全量口径）：

```
=== 本轮缺失套件 99 项（上一轮有、本轮 summary 没有 → 核是否漏跑）
```

- 与 **stage 1 探针 C 记录的改前输出逐字相同**（stage 1 §3.3：`=== 本轮缺失套件 99 项…`，`JSON missing.length = 99`）⇒
  **全量轮缺失口径与逐项列法未被改动**（改动只发生在「有 scope 且是定向轮」这一条新分支上）。
- JSON 复核：`missing=99`、`prevSuites=107`、`suites=8`、`scope.usable=false`（无 scope ⇒ 全量口径）、`targeted=false`。

### 4.2 场景② 定向对拍（8 套 vs 上轮 107 套）⇒ 缺失不刷屏（F4）

**D2**：`--logs=C:/Temp/ecclaw-c16-s3` ⇒ 自动探测到同轮 scope：

```
=== 本轮范围（scope）· 定向重跑 · C:\Temp\ecclaw-c16-s3\gui-run-scope.json（自动探测）
  - picked=["agent-guard","agent-two-stage","login-state","phase4v","poll-subscribe","scope","two-stage","whitelist"] only="" selected=8 ran=8
=== 本轮未跑（定向重跑范围外）99 项（上一轮有、本轮 summary 没有；本轮是定向重跑，范围外不等于漏跑）
  - phase100-e2e.cjs
  - phase102-e2e.cjs
  …（10 项样例）
  ... 其余 89 项见 --json（missing 字段）
```

- **不再出现「=== 本轮缺失套件」标题**，99 项从「逐项刷屏」降为「报数 + 10 项样例 + 指引 --json」。
- JSON 复核：`scope={probed:true, usable:true, matchedCur:true, targeted:true}`、
  `missing=99`、`missingOutside=99`、**`missingPlanned=0`**（本轮计划的 8 套一个没漏 ⇒ 真漏跑桶为空，**没把真漏跑藏起来**）、
  `leftoverLogs=0`（新目录无跨轮残留）、`logSummaryMismatch=0`（本轮日志与摘要同轮一致）、`prevPass=0`（上轮基线未被本轮数改写）。
- 判定口径与退出码：`新增红点 2 项`（poll-subscribe / whitelist，既有噪声），`扣除「新增红点」后 PASS=65 FAIL=0`，**exit 0**。

### 4.3 场景③ 错目录对拍 ⇒ 同轮错配被检出并提示（C14-F1 三道）

**D3**：`--logs=C:/Temp/ecclaw-verify`（**另一轮/多轮混合目录**，内含 110 个 `gui-*.log`）：

```
=== 同轮校验 1 项提示（目录身份 / 跨轮残留 / 摘要×日志口径 / scope 时效 · 只提示，不改判定）
  - [跨轮残留] --logs 目录内有 102 个本轮 summary 没有的 gui-*.log（跨轮残留 / 用错目录嫌疑）：event-replay-e2e, event-summary-e2e, export-guard-e2e, phase100-e2e, phase102-e2e, phase103-e2e, phase105-e2e, phase106-e2e …
```

⇒ 校验② 命中（**102 个**，与 stage 1 §2.2 实测的 102 个残留**完全一致**）；scope 在该目录不存在 ⇒ 回落全量口径（缺失 99 项照报）；
判定未变（`新增红点 2 项` / `PASS=65 FAIL=0`）、**exit 0**。

**D3b**（校验③ 摘要×日志口径不一致，真实数据）：`prev = gui-summary-run190.txt`、`cur = stage-3-l1-summary.txt`、`--logs = C:/Temp/ecclaw-verify`：

```
=== 同轮校验 9 项提示 …
  - [跨轮残留] … 3 个 …：phase95-e2e-r2, phase95-e2e-r3, phase96-e2e-run190
  - [口径不一致] agent-guard-e2e.cjs：摘要 0/0 与日志收尾行 7/0 不一致（疑似拿了别的轮的日志 · …\gui-agent-guard-e2e.log）
  - [口径不一致] agent-two-stage-e2e.cjs：摘要 0/0 与日志收尾行 8/0 不一致 …
  - [口径不一致] login-state-e2e.cjs：摘要 0/0 与日志收尾行 4/0 不一致 …
  - [口径不一致] phase4v-e2e.cjs：摘要 0/0 与日志收尾行 17/0 不一致 …
  - [口径不一致] poll-subscribe-e2e.cjs：摘要 0/0 与日志收尾行 5/2 不一致 …
  - [口径不一致] scope-e2e.cjs：摘要 0/0 与日志收尾行 15/0 不一致 …
  - [口径不一致] two-stage-e2e.cjs：摘要 0/0 与日志收尾行 2/0 不一致 …
  - [口径不一致] whitelist-e2e.cjs：摘要 0/0 与日志收尾行 1/4 不一致 …
```

⇒ 校验③ 命中 8 条（这 8 套正是 C13 曾 0/0 的那 8 套）——**这正是「两轮跑同一批套件 ⇒ 文件名集合相同、靠集合差发现不了」的场景**，
被摘要×日志收尾行的交叉核对抓出来。

**D3c**（校验① 同目录 ⇒ 拒绝用该目录校正上轮基线）：`--logs=C:/Temp/ecclaw-verify --prev-logs=C:/Temp/ecclaw-verify`：

```
=== 原始 PASS=59 FAIL=6（上轮 PASS=0 FAIL=0）
  - [同目录] --logs 与 --prev-logs 指向同一目录（C:/Temp/ecclaw-verify）⇒ 上轮日志必被本轮覆盖，上轮基线不可信；已拒绝用该目录校正上轮基线
  - [跨轮残留] … 102 个 …
```

JSON 复核：`prevPass=0`（**未被本轮日志的数改写**）、`prevFail=0`、`sameLogsDir=true`、
`prevUndercount[0].corrected=false`、文案末句「…已拒绝用该目录校正上轮基线，需人工确认」。
⇒ 对照 stage 1 探针 B1（改前同场景把 `prevPass` 从 0 **静默改成 9** 且零提示）：本轮**提示 + 拒绝 + 判定不变（exit 0）**。

### 4.4 三场景小结

| 场景 | 输入 | 关键输出 | 判定 |
|---|---|---|---|
| ① 全量对拍 | 107 vs 107；107 vs 8（无 scope） | 缺失照报（99 项逐项）/ 集合相同则不报 | **老口径逐字保留** |
| ② 定向对拍 | 107 vs 8（本轮 + scope） | 「本轮未跑（定向重跑范围外）99 项」+ 10 样例；`missingPlanned=0` | **F4 生效** |
| ③ 错目录对拍 | `--logs` 指向 110 日志的跨轮目录 | 跨轮残留 102 / 口径不一致 ×8 / 同目录拒绝校正 | **C14-F1 三道全中** |

---

## 5. 自测复核（不得低于 stage 2 落地值）

```
node tools/regress-diff-selftest.cjs      → PASS 72 / FAIL 0   （基线 37/0；stage 2 落地 72/0）
node tools/run-gui-suites-selftest.cjs    → PASS 63 / FAIL 0   （基线 42/0；stage 2 落地 63/0）
```

⇒ 与 stage 2 落地值**持平**，未回退；既有断言一条未放宽。

---

## 6. 新发现（本环实测，**不属 stage 2 交付物**，不构成阻塞）

### 6.1 REAL 实例收尾后 9238 端口**仍有监听残留**

- 事实：8 套跑完（收尾 09:30:29）后实测 `netstat` ⇒ **9238 仍 LISTENING**（pid 559556 = `scope` p3 段重启起来的实例，
  启动时刻 09:28:26；另有 2 个 09:29:37 的子进程）。跑批器自身在 `finally` 里调过 `stopPort(REAL_CDP_PORT)`（`:739`）。
- 处置（本环已做）：用仓内自己的 `tools/stop-sandbox-electron.ps1 9238` ⇒ 输出 `killed: 559556` ⇒ 端口释放、**残留 electron 进程归 0**。
- 归因边界：`stopPort` 与 `tools/stop-sandbox-electron.ps1` **均为 C16 之前既有代码**，stage 2 只在
  `tools/run-gui-suites.cjs` 里加了 `ensureLogDir` 与 scope 落盘，**未触碰收尾停实例这条路径** ⇒ 不是 stage 2 交付物的缺陷。
- 影响面：残留实例占着 9238 时，下一轮 REAL 族会**再起一个** Electron 去抢同一端口（`start-sandbox-electron.ps1` 不做端口占用检查），
  新实例绑不上端口 ⇒ CDP 目标可能来自旧实例（**陈旧状态污染 / 假红风险**）。本轮 8 套计数与 C15 逐字相同，未见污染。
- 登记（下一链候选）：**跑批收尾应核验调试端口监听是否释放，必要时二次 `stopPort`**（属工具链，不触产品码）。

### 6.2 其它两条实测事实（供 stage 4 引用）

- 夹具 8897/8898 **不由跑批器起**，必须会话内手动起（`C:/Temp/ecclaw-verify/fixture-writer.cjs` / `fixture-server.cjs`），
  否则 `whitelist` / `two-stage` / `scope` / `login-state` 等依赖 `http://127.0.0.1:8897` 的套件会整族假红。
- `docs/relay/stage-3-l1-summary.txt`（本链用作 prev 的 107 套摘要）里那 8 个 `PASS=0 FAIL=0` 套件
  **恰是**计划点名的 8 套（agent-guard / agent-two-stage / login-state / phase4v / poll-subscribe / scope / two-stage / whitelist），
  其中 login-state / poll-subscribe / whitelist 还带 `rc=1` ⇒ 与「C13 曾 0/0 的 8 套」这一前提**逐条对齐**。

---

## 7. 写集纪律与零改动核对

本环**唯一**新增的仓内文件 = `docs/relay/stage-3-c15-inventory.md`（cp 归档，未删原件），
外加本环产物 `docs/relay/stage-3-inventory.md` 与台账补丁文件（走 `docs/relay/relay-ledger.ps1` 闸门）。

`git status --porcelain --untracked-files=all`（本环结束时）：

```
 M docs/relay/stage-1-inventory.md        （stage 1 产物）
 M docs/relay/stage-2-inventory.md        （stage 2 产物）
 M tools/regress-diff-selftest.cjs         ← stage 2 写集，本环未动
 M tools/regress-diff.cjs                  ← stage 2 写集，本环未动
 M tools/run-gui-suites-selftest.cjs       ← stage 2 写集，本环未动
 M tools/run-gui-suites.cjs                ← stage 2 写集，本环未动
?? docs/plan-relay-next13.md / docs/relay.json
?? docs/relay/stage-1-c15-inventory.md / stage-2-c15-inventory.md
?? docs/relay/stage-3-c15-inventory.md    ← 本环新增（归档件）
?? electron/shared/clear-data.js / electron/shared/types.js / launch-ecclaw.vbs
?? resources/mcp/canvas-server.mjs / src/logo_ec.psd   ← 开工前既存的历史遗留未跟踪文件
```

⇒ 产品码（`src/` / `electron/` / `resources/`）、`tools/suites/**`、`docs/relay/*.ps1`、门禁阈值**零改动**；
MCP 工具集仍 27；**git 写操作（commit/push/tag）零执行**（人工验收点）。

跑批产物全部落在 `C:/Temp/`（`ecclaw-c16-s3/` 与 `ecclaw-c16-d*.txt|json`），**不污染仓库**。

---

## 8. 留给 stage 4 的事项

1. 更新 `README.md`（新阶段小节 + §8 当前状态）、`task.md`（应为**第一百六十一阶段**）。
2. 台账经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`（`stage_done` 与 `set_status` 同一笔）。
3. 写终版 handoff（仓根，**不提交**）；未执行的 git 写操作留给人工验收点。
4. **下一链候选**（按可执行性排序）：
   ① **跑批收尾核验调试端口释放**（§6.1，本环新发现 · 工具链 · 不触产品码）——风险最低、收益直接（消除陈旧实例假红）；
   ② C15 收官总账 §5 未取用者：`phase3r` C2 的 2000 上限口径 / `whitelist` 看门狗与票据终态 / `poll-subscribe` watch 过滤与排空 /
   `agent-two-stage` 超时归因（后者 C15 记为抖动族，本轮 8/0 未复现，仍值得给「超时记 SKIP 而非 FAIL」的定向裁定）；
   ③ C12 留项：`DetachedWindowControls` 收口 + 分离窗拖拽区 + 竖排标签栏族。
5. C15 同名产物按惯例先归档为 `stage-N-c15-inventory.md` 再覆盖（stage 4 覆盖 `docs/relay/stage-4-inventory.md` 前，
   先 `cp` 成 `docs/relay/stage-4-c15-inventory.md`）。

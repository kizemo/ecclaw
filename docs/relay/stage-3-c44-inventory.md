# C44 环 3 · 验收产物（stage-3-c44-inventory.md）

- 链：`relay-chain-20261214-152703` · 环 `relay-03of04` · session `ba14b096-083c-4f9f-97ee-9dc27d68323e`
- 仓库：`F:/soft/00selfmade/ecclaw`（分支 main）· 台账 `docs/relay.json`（写前 sha256 `71935A726433A279CE26B2E7FDF26FA1D89FFCE4936C8AA1296466A0E8319B17`，status=running / current_stage=3 / max_stages=4 / stages=3 / sessions=2 / notes=30）
- 本环写集：`tools/relay-capture-encoding-selftest.ps1`、`tools/relay-capture-encoding-selftest.cjs`、`docs/relay/stage-3-c44-inventory.md`（本件）、`docs/relay/next-relay-prompt.txt`
- 产物名沿用 D-2 口径 `stage-N-c44-inventory.md`；**未**改写 C43 归档件 `docs/relay/stage-3-inventory.md`

---

## §0 结论

**验收通过，可交环 4。** 三项专有验收全部实测达成（锁 TTL 5400 实测 / doctor 对已收官链不假红 / 看门狗能报死环且未开 `-AutoRespawn`），门禁全表 11 项全绿，五件装置与上游 `device/` 的逐字节复核为「3 件完全相同 + 2 件合并件」，私有改动逐条列证据。

**两项必须如实声明、不得当作绿线的口径：**

1. **本环没有跑全量 L1。** 本链零产品码改动，受影响族为空，无可对比族；理由与已跑的替代门禁见 §6。**不得**把本件读成「已跑全量 L1 且全绿」。
2. **上游 `device/relay-ledger.ps1` 与 `device/start-relay.ps1` 属于上游未提交的 B45 工作区**（环 1 取证，见 `docs/relay/stage-1-c44-inventory.md`），本链所谓「与上游逐字节一致」= 与上游**当前工作区字节**一致，不是与上游某个 tag 一致。

---

## §1 环 2 探针配方 → 本环 4 点修复

环 2 把五件装置换成上游字节后，两个 capture 自测脚本仍按**升级前**的世界写断言，红点共 4 处。本环逐点修复，**断言条数不变**（ps1 仍 215 条、cjs 仍 231 条），只改判定口径与被测常量。

### 修复 1 · `.ps1` H4：证据文件的 CONFIG_DIR / ARGS 按前缀查找

- **症状**：上游 `relay-spawn.ps1` 把 `SPAWN_INFLIGHT` / `SPAWN_COMMAND` 头行写在子进程输出**之前**，自测按固定下标取 `$hOutLines[0]` / `[1]` 取到了头行而不是 `CONFIG_DIR=` / `ARGS=` 行 ⇒ H4 三条红。
- **根因**：上游在 spawn 路径上先打印驱动头行（这正是 B43 在飞台账的输出），自测的取行方式假设子进程输出排在最前。
- **改法**（`tools/relay-capture-encoding-selftest.ps1:554-557`）：改为**按前缀查找**——
  - `$hCfgLines = @($hOutLines | Where-Object { $_ -like 'CONFIG_DIR=*' })`
  - `$hArgLines = @($hOutLines | Where-Object { $_ -like 'ARGS=*' })`
  - 判定改用 `$hCfgLines[0]` / `$hArgLines[0]`，并把断言文案从「the CONFIG_DIR line of the evidence file」口径对齐（原文案同步为「the CONFIG_DIR line of the evidence file」，语义不变）。
- **计数守恒**：H4 仍是 3 条断言，未增未删。

### 修复 2 · `.ps1` J1：假仓下沉到 `fake-repo\docs\relay`

- **症状**：J1 族（驱动侧在飞闸门）红，报「the fake repo got no lock file」/「driver copy is byte identical」。
- **根因**（源码铁证）：上游 `relay-lock.ps1:97-102` 把链锁解析为 `<脚本目录>/../..` + `docs\relay\.relay.lock`，即**锁目录必须存在**，否则 `inflight-claim` 直接 `LOCK_DIR_MISSING` exit 2，在飞闸门根本不触发。原自测把假仓建成 `fake-repo`（缺 `docs\relay` 形状）。
- **改法**（`tools/relay-capture-encoding-selftest.ps1:664-672`）：`$jFake = Join-Path $jRoot 'fake-repo\docs\relay'`，并在注释里写明该上游解析规则；**断言文本一字未改**，因此「the fake repo got no lock file」与「driver copy is byte identical」两条自动指向真实锁路径。
- **计数守恒**：J1 族条数不变。

### 修复 3 · `.ps1` M1：`lock_ttl_seconds` 1800 → 5400

- **位置**：`tools/relay-capture-encoding-selftest.ps1:1185`
- **理由**：本链把锁 TTL 提到 5400（上游 `device/relay-lock.ps1:123` `$defaultTtlSeconds = 5400`，描述符 `docs/relay/relay-runtime.json` `lock_ttl_seconds = 5400`），自测里被钉死的常量必须跟着走，否则描述符一旦被改回 1800 也不会报警。
- **改法**：`-and ([int]$mRuntimeObj.lock_ttl_seconds -eq 5400)`；其余字段（`runtime`/`next_link_mode`/`rule_files` 计数）仍逐字段钉死。

### 修复 4 · `.cjs` E12：`lock_ttl_seconds` 1800 → 5400

- **位置**：`tools/relay-capture-encoding-selftest.cjs:791-796`
- **改法**：`runtimeJson.lock_ttl_seconds === 5400`；同段注释写明「the chain raised the lock ttl from 1800 to 5400 (the upstream default and the descriptor agree), so the pinned value follows the descriptor」。
- **级联**：`.cjs` 的 E1×3（描述符 / spawn_command / 规则文件族）随 `.ps1` 转绿自动消失，无独立改动。

### 编码与指纹（修复后实测）

| 文件 | 字节 | sha256 前 16 | BOM | CR 字节 |
|---|---|---|---|---|
| `tools/relay-capture-encoding-selftest.ps1` | 83427 | `78eee6ebc443df5a` | 无 | 0 |
| `tools/relay-capture-encoding-selftest.cjs` | 67229 | `6f71c336a03dead6` | 无 | 0 |

两文件仍为 git 跟踪态（`M`），本环**未**新增/删除任何文件。

---

## §2 门禁全表（11 项，全部实测）

| # | 门禁 | 命令 | 实测结果 |
|---|---|---|---|
| 1 | capture `.ps1` | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **PASS 215 / FAIL 0**（计数守恒 215） |
| 2 | capture `.cjs` | `node tools/relay-capture-encoding-selftest.cjs` | **PASS 231 / FAIL 0**（计数守恒 231；E1×3 级联随 ps1 消） |
| 3 | fixture-guard | `node tools/fixture-guard.cjs --selftest` | **52 / 0** |
| 4 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | **162 / 0** |
| 5 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | **185 / 0** |
| 6 | 链守卫自测 | `node tools/relay-chain-guard.cjs --selftest` | **46 / 46** |
| 7 | 接线检查 | `node tools/relay-wiring-check.cjs` | `WIRING_CHECK action=ok checks=12` |
| 8 | 类型检查 | `pnpm typecheck` | RC 0 |
| 9 | 构建 | `pnpm build` | RC 0（main 119ms / preload 52ms / renderer 937ms） |
| 10 | 宿主 MCP 工具面 | `resources/mcp/host-server.mjs` 中 `name: '` 计数 | **27**（与基线恒等） |
| 11 | 跑批后 9223 残留监听 | `Get-NetTCPConnection -State Listen -LocalPort 9223` | **0** 条 |
| 附 | doctor（本链活台账） | `pwsh -File docs/relay/relay-ledger.ps1 -Action doctor` | `DOCTOR_VERDICT ok findings=0`，exit 0 |

---

## §3 三项专有验收（TARGET §③）

### 验收 ① · 锁 TTL 实测为 5400（且 `-TtlSeconds` 覆盖仍生效）

**主证据（本链真锁）**：

```
pwsh -NoProfile -File docs/relay/relay-lock.ps1 -Action renew
→ LOCK_RENEWED holder=ba14b096-083c-4f9f-97ee-9dc27d68323e
  heartbeat_at=2026-12-14T16:29:46.5552157+08:00 ttl_s=5400 ttl_source=recorded
```

**两处默认源一致**：

- 上游默认：`docs/relay/relay-lock.ps1:123` `$defaultTtlSeconds = 5400`（解析顺序：`-TtlSeconds` 参数 > 描述符 `lock_ttl_seconds` > 该默认值，`relay-lock.ps1:224` 返回 `@{ Value = $defaultTtlSeconds; Source = 'default' }`）。
- 本仓描述符：`docs/relay/relay-runtime.json` → `"lock_ttl_seconds": 5400`。

**参数覆盖仍生效（临时锁路径，未碰本仓真锁）**：

```
pwsh -NoProfile -File docs/relay/relay-lock.ps1 -Action acquire -SessionId <uuid> -Stage 99 \
     -Title ttl-probe -LockPath C:\Temp\ecclaw-verify\ttl-probe\.relay.lock -TtlSeconds 120
→ LOCK_ACQUIRED holder=14c75875-46aa-4f68-be03-883e85ac6747 stage=99 ttl_s=120 ttl_source=parameter
   path=C:\Temp\ecclaw-verify\ttl-probe\.relay.lock
→ LOCK_STATE state=LIVE … ttl_s=120
→ LOCK_RELEASED（随后释放，临时锁已清）
```

⇒ 5400 是**默认值**，不是把覆盖能力写死；参数 > 描述符 > 默认 的三级顺序完好。

### 验收 ② · doctor 对已收官链不再假红

**口径**（承环 2 的 D-9）：用**完整归档台账** `docs/relay/ledger-moved-2026-12-11-phase186c43chain.json`，**不用** `c43-closeout-done.json`（后者是一笔 patch，跑 doctor 必 exit 3 / dangling=2）。

```
pwsh -NoProfile -File docs/relay/relay-ledger.ps1 -Action doctor \
     -LedgerPath docs/relay/ledger-moved-2026-12-11-phase186c43chain.json
→ DOCTOR_STATE … status=done current_stage=5 max_stages=4 stages=4 sessions=5 notes=23
→ DOCTOR_VERDICT ok findings=0        （exit 0）
```

无 `beyond_stage_cap`、无 `stage_missing`、无 `stage_session_mismatch` 假红。原因：上游把「终态豁免」写成 `$chainTerminal`（`relay-ledger.ps1`），已收官链（`status=done`）不再按 `current_stage > max_stages` 判红 —— 这正是上游新增功能 **F3**，本链按 P4 口径只取上游、不保留本仓旧写法（两者语义已证等价）。

### 验收 ③ · 看门狗能报出死环，且**未**开启 `-AutoRespawn`

**探针设计（全部落在 `C:/Temp/ecclaw-verify/`，本仓零污染）**：

1. 造假仓 `C:/Temp/ecclaw-verify/watch-probe-20261214-163020/repo`，把 `relay-watch.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` **三件原样复制**进假仓 `docs/relay/`。
   > 关键：`relay-watch.ps1:97-98` 的闸门脚本路径取自身 `$PSScriptRoot`，而上游 `relay-lock.ps1:97-102` 的锁目录取 `<脚本目录>/../..` + `docs\relay\`。**不复制到假仓，闸门就会去读本仓真锁目录**，探针会污染真链路。
2. 造假台账 `repo/docs/relay.json`：`status=running`、`current_stage=2`、`max_stages=4`、`next_session_id=<uuid>`、`stages=[{id:1,status=done},{id:2,status:pending}]`。
3. 用真锁脚本在该假仓下生成**合法**在飞记录：
   `relay-lock.ps1 -Action inflight-claim -Stage 2 -SessionId <uuid> -OutputFile <out.txt> -Runtime cc-haha -Model MiniMax-M3.1-Flash -LockPath <假锁>`
   → `SPAWN_INFLIGHT_CLAIMED attempt=a-20261214-163021-033726e3 stage=2 …`（exit 0）。
   依据 `relay-lock.ps1:299-319` `Test-AttemptLive`：claim 写入的 `pid=0`，存活与否**只**看 output_file 的 mtime 与 `SPAWN_EXIT` 标记。
4. 把 `out.txt` 的 LastWriteTime 回拨 2 小时（> 闸门 `$inflightStaleSeconds = 1800`，`relay-lock.ps1:116`）⇒ 判 stale。
5. 跑看门狗（**只加 `-Once`，全程未出现 `-AutoRespawn`**）：

```
pwsh -NoProfile -File <假仓>\docs\relay\relay-watch.ps1 -Once -GracePolls 1 -IntervalSeconds 1 \
     -RepoRoot <假仓> -LockPath <假锁> -LedgerPath <假台账> \
     -StatePath C:\Temp\…\watch-state.json -LogPath C:\Temp\…\watch.log
→ WATCH state=DEAD chain_status=running stage=2/4 stage_state=pending
         holder=d62e0b4c-8ef8-4bf8-803f-18d65a6d1f20 gate=3 reason=inflight_stale
         dead_streak=1 respawn_count=0
→ WATCH_DEAD action=report_only detail=-Once never writes, run it without -Once to close the link out
→ WATCH_EXIT=3
→ STATE_FILE_EXISTS=False   LOG_FILE_EXISTS=False
```

**读法与边界**：

- `gate=3` + `SPAWN_INFLIGHT stale` ⇒ `deadStreak++`，`deadStreak >= GracePolls` ⇒ `state=DEAD`（`relay-watch.ps1:439-447`）。
- `-Once` 时 DEAD **只报不写**（`relay-watch.ps1:485-490`，`WATCH_DEAD action=report_only`，exit 3）：状态文件与日志均**未**生成（实测 `False`/`False`），证明诊断跑不污染链路目录。
- 正式跑（非 `-Once`）才会走 `Close-DeadAttempt` →（`-AutoRespawn` 才重启）→ `Set-ChainBlocked` 收尾；**本环显式不开 `-AutoRespawn`**，与 TARGET §③「不得开启」一致（`-AutoRespawn` 默认关，`relay-watch.ps1:62`）。
- 探针全程**只**在 `C:/Temp/ecclaw-verify/watch-probe-20261214-163020/` 下产生文件；本仓 `docs/relay/` 未新增 `.spawn-inflight.json` 记录、未产生 `.relay-watch.lock`（`-Once` 不清理，但锁文件落在**假仓**内）。

---

## §4 五件装置 × 上游 `device/` 逐字节复核

上游源：`F:/soft/00selfmade/agentask-relay/device/`（上游 `tool/templates/` 与 `device/` 同源，本轮再验 **5/5 逐字节相同**）。

| 装置 | 本仓字节 | 本仓 sha16 | 上游 device/ sha16 | 结论 |
|---|---|---|---|---|
| `docs/relay/relay-lock.ps1` | 37116 | `cbc2e6b5c265a40b` | `cbc2e6b5c265a40b` | **逐字节相同** |
| `docs/relay/relay-ledger.ps1` | 55335 | `930a5186767436a8` | `930a5186767436a8` | **逐字节相同** |
| `docs/relay/start-relay.ps1` | 65625 | `5ce2b1d42d696156` | `5ce2b1d42d696156` | **逐字节相同** |
| `docs/relay/relay-spawn.ps1` | 47936 | `a7cc00eb9177d462` | `9f0807cbd90e47ac`（37353 B） | **合并件**（上游字节 + M1–M5） |
| `docs/relay/relay-watch.ps1` | 22379 | `a08ca1e52308bf1c`（531 行） | `51ba2aee57edbc2a`（21333 B） | **合并件**（上游字节 + W1–W3） |

**3 件完全相同 + 2 件合并件** 是本链的终态口径：上游新增功能（F1–F6）已进仓，且**没有**为了「像上游」而丢掉本仓私有能力（§5）。

---

## §5 私有改动逐条证据

### 5.1 `relay-spawn.ps1`（M1–M5）

| 编号 | 私有项 | 本轮复核证据 |
|---|---|---|
| M1 | C28 捕获助手（字节保真捕获子进程输出，162 行；上游用 `2>&1` 文本捕获，CJK 会乱码） | 文件内捕获助手块存在，47936 B 合计 = 上游 37353 B + 合并增量 |
| M2 | C29 prompt 会话 id 回退（prompt 里读 `RELAY_SESSION_ID`） | `relay-spawn.ps1:430-440` 仍在（`RELAY_SESSION_ID=` 正则 + `sessionSource='prompt'`） |
| M3 | 链锁持有者读取 + `SPAWN_HINT`（锁不在时打印可机器读的 hint，exit 3） | 驱动侧 hint 契约仍在；`tools/relay-supervisor.cjs` 的消费路径依赖它，故**必须**保留 |
| M4 | C28 探针捕获 | 与 M1 同源块，未被上游覆盖 |
| M5 | 合并运行块（把 M1–M4 的运行期拼装接到上游驱动流程上） | 文件 531→1001 行区间可见合并块 |

### 5.2 `relay-watch.ps1`（W1–W3）

| 编号 | 私有项 | 本轮复核证据 |
|---|---|---|
| W1 | `-MaxSilenceMinutes` / `-KeepRunnerLeftovers` 两个开关 | 参数块仍在（`relay-watch.ps1:59-72` 一带） |
| W2 | `Get-RunnerLeftoverPids`（只认 `Name='electron.exe'` 且命令行含 `ecclaw-verify` + `user-data-dir` 的夹具实例） | 函数仍在（`relay-watch.ps1:137-148`）；按**进程名**过滤，避免命中 sidecar 自身（老坑：按工具名 grep 会命中自己） |
| W3 | `WATCH_LEFTROVERS_KILLED` 残留清理块 | 仍在（与 W1/W2 同族） |

### 5.3 描述符 `docs/relay/relay-runtime.json`

**只改了一个数**：`lock_ttl_seconds: 1800 → 5400`。模型 id `MiniMax-M3.1-Flash` **未动**（与当前激活 provider 一致；`spawn_command` 里的模型 id 同源）。

---

## §6 L1 口径（诚实声明）

**本环没有跑全量 L1。** 理由与替代证据：

1. **本链零产品码改动**：`git status` 显示本链写集只涉及 `docs/relay/*`（五件装置 + `relay-runtime.json` + 台账 + 产物 + prompt）与 `tools/relay-capture-encoding-selftest.{ps1,cjs}`。**未碰** `electron/`、`src/`、`resources/`、`electron/preload`；宿主 MCP 工具面实测恒 **27**（门禁第 10 项）。
2. **受影响族为空**：装置与自测脚本都不在 GUI 跑批套件族里（跑批器只跑 `tools/suites/*.cjs`），因此**没有**需要与 `docs/relay/l1-baseline-c43.md`（110 套 / PASS 3418 / FAIL 0 / SKIP 5，sha `b37f0cef…`）对比的族。
3. **替代门禁已覆盖同等风险面**：门禁第 1/2 项就是这两个自测脚本本身（215/0 与 231/0），第 3–7 项覆盖夹具/跑批器/回归判读/链守卫/接线，第 8–9 项覆盖编译面，第 11 项证明跑批后 9223 无残留监听。
4. **工作树里另有一批与本链无关的未提交改动**（`AGENTS.md` 三张表→四张表措辞、`tools/run-gui-suites.cjs` 与 `tools/run-gui-suites-selftest.cjs` 的同族措辞；`FIXTURE_INSTANCES` 代码本身已在 HEAD 的 C42 提交 `c6d79b9` 内）。**这不是本链的写集**，也不是本环改的，登记在此以免误读为「本链改了跑批器」。

> **不得**把本件读成「已跑全量 L1 且全绿」。若交人工时要求全量复跑，跑批窗口约 30 分钟，锚点为 `docs/relay/l1-baseline-c43.md`。

---

## §7 偏离登记

| 编号 | 偏离 | 说明 | 处置 |
|---|---|---|---|
| D-12 | 产物名用 `stage-3-c44-inventory.md` | 承 D-2：计划声明的 `docs/relay/stage-3-inventory.md` 已被 C43 归档件占用且受「禁改写既有文件」红线约束 | 已登记；C43 件字节未动 |
| D-13 | 本环**未**跑全量 L1 | 零产品码改动 + 受影响族为空（§6） | 如实声明，未冒充全绿 |
| D-14 | 看门狗探针需把三件脚本**复制**进假仓 | 上游 `relay-lock.ps1` 的锁目录按 `<脚本目录>/../..` 解析（`relay-lock.ps1:97-102`），不复制则闸门会读本仓真锁 | 探针只在 `C:/Temp/` 下做，本仓零污染；未改上游语义 |
| D-15 | 「与上游逐字节一致」的口径 = 上游**当前工作区**字节 | 上游 `device/relay-ledger.ps1` 与 `device/start-relay.ps1` 属未提交的 B45 工作区（环 1 取证） | 已在 §0 与 §4 显式限定口径，不冒充「与上游 tag 一致」 |

（沿用环 1 的 D-1–D-5、环 2 的 D-6–D-11，详见 `docs/relay/stage-1-c44-inventory.md` 与 `docs/relay/stage-2-c44-inventory.md`。）

---

## §8 诚实声明与交接

1. **本环做过的改动**：只改了 `tools/relay-capture-encoding-selftest.ps1` 与 `.cjs`（§1 四点，断言条数不变），写了本件，改写了 `docs/relay/next-relay-prompt.txt`（推进一环），以及本环台账 patch（`stage_done=3` + `stage_fields` + `append_stage(id=4)` + `bump_current_stage` + `next_session_id`，**一笔**）。
2. **本环没做的事**：没跑全量 L1（§6）；没改任何产品码；没动 `AGENTS.md` / `CLAUDE.md` / `docs/RELAY-ADAPTATION.md` 的语义；没跑 `install-relay.ps1`；没碰上游 `agentask-relay` 仓库；没做任何 git 写（commit / push / add 全禁）；没删任何文件（含 5 个链前遗留 untracked）；临时产物只落 `C:/Temp/ecclaw-verify/`。
3. **本环的临时探针目录**（可查、可不删）：
   - `C:/Temp/ecclaw-verify/watch-probe-20261214-163020/`（看门狗死环探针，假仓 + 假台账 + 在飞记录 + 证据文件）
   - `C:/Temp/ecclaw-verify/ttl-probe/`（TTL 参数覆盖探针，临时锁已 release）
   - `C:/Temp/ecclaw-verify/watch-probe.ps1`（探针脚本本体）
4. **交环 4 的必交付**（见计划 `docs/plan-relay-next40.md` §2 环 4）：门禁全绿确认 → 台账两笔 patch + 放锁 → 交人工 commit / push / 活台账 move → README 目录行 186→187 与新 5.193 节与第 8 节 → `task.md` 第一百八十七阶段 → §7 三项交人工项的交人工口径。**环 4 是本链最后一环**（`max_stages=4`），完成即是链收官，`current_stage > max_stages` 是完成信号，不是故障。
5. **链锁**：本环持有 `docs/relay/.relay.lock`，holder = `ba14b096-083c-4f9f-97ee-9dc27d68323e`，TTL 5400，已多次 `renew`。起下一环时由驱动 `-AdoptLock` 转交。

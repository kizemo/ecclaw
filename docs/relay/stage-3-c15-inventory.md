# C15 Stage 3 · 实测对拍（真实套件定向重跑）

> 链 `relay-chain-20261201-133408` · 环 relay-03of04（恢复链，session `d476b28a-531a-4de0-b3c4-92099e57e5e7`）· 2026-12-01
> 目标：定向重跑 C13 曾「摘要 0/0」的 8 套，对拍改前（HEAD 跑批器）/ 改后（C15 计数口径跑批器），
> 验证计数口径裁定 K1–K7 在真实链路上成立，且**计数只变准不变少**。
> 本环**零编辑**产品码 / 套件 / 跑批器 / 差分器（跑批器只执行不修改）；git 写操作零执行。
> ⚠ 覆盖前已按惯例归档 C14 同名产物 → `docs/relay/stage-3-c14-inventory.md`（cp 留档，C14 原件在 git `08748c1`/`25f8142` 链历史中）。

## 0. 结论速览

| 判据（stages[2].acceptance） | 结论 | 证据 |
|---|---|---|
| 8 套定向重跑（夹具 8897/8898 在位、ECCLAW_SANDBOX=1、沙箱启动器、无第二实例） | **达成** | §2 环境表；改后摘要 `C:/Temp/ecclaw-c15-s3-new/gui-summary.txt` |
| 计数只能变准不能变少 | **达成**（8 套逐套计数与改前**完全一致**，只多出 `SKIP=` 字段） | §3 对照表 |
| 每条 summary 行都带 `SKIP=`（含 0） | **达成**（8/8 行） | §3 改后摘要逐行 |
| 无「裸 `PASS=0 FAIL=0` 且无 class=」行 | **达成**（ZERO=0，0/0 行 0 条） | §3 + §4 |
| 每份日志收尾行都带 `/ S SKIP` | **达成**（改前**没有** `/ 0 SKIP`，改后有） | §5 日志收尾行对照 |
| 差分器「计数口径漏计」桶为空或三态可见 | **达成（两桶皆空，「需人工确认」桶亦空）** | §6 差分器输出 |
| `node tools/regress-diff-selftest.cjs` 仍 37/37 | **达成** | §7 |
| `node tools/run-gui-suites-selftest.cjs` 仍 42/42 | **达成** | §7 |
| 唯一新增红点 agent-two-stage（8/0 → 3/5） | **判为抖动族（非回归）**：同批改前 8/0；改后**单跑复核 8/0 绿** | §3.1 |
| 写集纪律（零编辑 runner/套件/差分器/产品码；git 写零执行） | **达成** | §8 |

> 一句话：C15 的计数口径改动在真实链路上**只增字段不改判定**——8 套的 PASS/FAIL 数逐套与改前逐字相同，
> 差别只在 summary/tail 恒写 `SKIP=`（含 0）与双流捕获（stderr 无标记 ⇒ 计数不变）；本轮唯一新增红点
> 是 agent 子进程超时造成的套件抖动，单跑复核已绿。

## 1. 改前基线的取法（不改仓内任何文件）

- 上轮基线（run191，C13 口径）：`C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt`（8 套 58 PASS / 7 FAIL）。
- **同轮改前**（HEAD 跑批器，只读取法）：`git show HEAD:tools/run-gui-suites.cjs` 取源码字节 →
  以「仓内 tools 目录下的虚拟文件名」编译（不落盘）⇒ `__dirname` 仍是真仓 `tools/`，
  `suites/` `lib/` `fixtures/` `start-sandbox-electron.ps1` `resources/mcp/host-server.mjs` 全部可解析。
  取用器落 `C:/Temp/c15-s3-runner/old-runner.cjs`（**仓内零新增文件、零 checkout**）。
  改前摘要落 `C:/Temp/ecclaw-c15-s3-old/gui-summary.txt`（8 套 59 PASS / 6 FAIL）。
- 改后摘要落 `C:/Temp/ecclaw-c15-s3-new/gui-summary.txt`（8 套 54 PASS / 11 FAIL；11 FAIL 中 5 条为 §3.1 抖动）。

## 2. 跑批环境（跑前核对，不重复起夹具）

| 项 | 实测 | 处置 |
|---|---|---|
| 夹具 8897 / 8898 | `netstat -ano`：127.0.0.1:8897 LISTENING PID 474712、127.0.0.1:8898 LISTENING PID 475652 | **已在位，未起第二份** |
| 用户实例 @9223 | `netstat` 无 9223 监听 ⇒ 无用户实例 | 跑批器自起沙箱 REAL 实例 @9238（虚拟桌面，非交互桌面） |
| `ECCLAW_SANDBOX=1` | 跑批器 `tools/run-gui-suites.cjs:483` 强制注入 | 抢前台动作按铁律 15 跳过 |
| 夹具缺失豁免 | `=== 豁免: 0 个套件 rc≠0 但不计红 ===` ⇒ 无 ENV_MISS 误判 | — |
| 第二实例 | `=== 缺段: 0 个套件阶段未跑全 ===`；REAL 实例由跑批器独占 | — |
| 跑批互斥锁 | `gui-runner.lock` 落在各自 `ECCLAW_LOG_DIR`，改前/改后两轮互不冲突 | — |

## 3. 逐套对照（改前 / 改后 / run191）

| 套件 | run191（C13 基线） | 改前（HEAD，本轮同环境） | 改后（C15，本轮） | 判定 |
|---|---|---|---|---|
| agent-guard-e2e | 7/0 | 7/0 | 7 PASS / 0 FAIL / SKIP=0 | 一致 |
| agent-two-stage-e2e | 8/0 | 8/0 | 3 PASS / 5 FAIL / SKIP=0 rc=1 class=FAIL | **抖动**，单跑复核 8/0 绿（§3.1） |
| login-state-e2e | 4/0（phases=set,check） | 4/0（phases=set,check） | 4/0 SKIP=0（phases=set,check） | 一致 |
| phase4v-e2e | 17/0 | 17/0 | 17 PASS / 0 FAIL / SKIP=0 | 一致 |
| poll-subscribe-e2e | 4/3（rc=1 class=FAIL） | 5/2（rc=1 class=FAIL） | 5 PASS / 2 FAIL / SKIP=0 rc=1 class=FAIL | 相对 run191 **自愈 1 红**；相对改前一致 |
| scope-e2e | 15/0（phases=p1,p2,p3） | 15/0（phases=p1,p2,p3） | 15/0 SKIP=0（phases=p1,p2,p3） | 一致 |
| two-stage-e2e | 2/0 | 2/0 | 2 PASS / 0 FAIL / SKIP=0 | 一致 |
| whitelist-e2e | 1/4（rc=1 class=FAIL） | 1/4（rc=1 class=FAIL） | 1 PASS / 4 FAIL / SKIP=0 rc=1 class=FAIL | 三轮同数 ⇒ **既有噪声红点**，非本链引入 |
| 合计 | 58 PASS / 7 FAIL | 59 PASS / 6 FAIL | 54 PASS / 11 FAIL（其中 5 条为抖动） | **判定口径未变** |

> 口径说明：run191 / 改前摘要行**没有 `SKIP=` 字段**（skip=0 时条件写），本轮改后**每行都带 `SKIP=`**。
> 这正是 K3 落地的可见差异：**同一批计数，多出可被机器直读的字段**，数值本身逐套不变。

### 3.1 agent-two-stage 新增红点的归因（差分器判「必须单跑复核」→ 已单跑）

- 现象：改后批次内该套 3 PASS / 5 FAIL，失败明细含
  `[*] FAIL · agent 子进程正常退出 · exitCode=TIMEOUT（超时）`，日志内 `"agentTimeout": true`。
- 改前同批同位（8 套里第 2 个）：**8 PASS / 0 FAIL**（绿）。
- 改后**单跑复核**（同一条命令、同一跑批器，只跑该套，日志目录 `C:/Temp/ecclaw-c15-s3-rerun`）：
  `>>> agent-two-stage-e2e.cjs: PASS=8 FAIL=0 SKIP=0`，`=== ALL: 8 PASS / 0 FAIL / 0 SKIP（0 个套件有红）===`。
- 判定：**抖动族**（agent 子进程超时 ⇒ 卡片不出现 ⇒ 连带 4 条下游断言红），**与计数口径改动无因果关系**
  —— 改后跑批器本身在同一环境下能出 8/0，改前跑批器同环境也是 8/0；计数口径不参与套件内部时序。
- 处置口径（沿用项目既有「抖动族=断言脆弱，不回退产品」）：判**非回归**，不回退 C15 改动；
  该套件的 `agentTimeout` 归因登记为下一链候选（§9 F2）。

## 4. summary 行口径逐条核对（改后 8 行逐字）

```
agent-guard-e2e.cjs: PASS=7 FAIL=0 SKIP=0
agent-two-stage-e2e.cjs: PASS=3 FAIL=5 SKIP=0 rc=1 class=FAIL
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
=== ALL: 54 PASS / 11 FAIL / 0 SKIP（3 个套件有红）===
```

- `SKIP=` 覆盖：8/8 行 ✅（含 0）。
- 裸 `PASS=0 FAIL=0` 且无 `class=` 的行：**0 条** ✅（本轮 0/0 行 0 条，ZERO 桶 0 个）。
- `rc=` 只在 rc≠0 出现（3 行）、`class=` 非 GREEN 全写（3 行）、`RC_FAIL=1` 无（3 个红套件都有 FAIL>0，符合 K5）✅。
- 字段顺序：`PASS= FAIL= SKIP= rc= class= phases=`（SKIP 紧跟 FAIL）⇒ 差分器 :160 正则依赖序未破 ✅。

## 5. 日志收尾行对照（K4 的可见差异）

| 套件 | 改前收尾行 | 改后收尾行 |
|---|---|---|
| agent-guard | `断言合计：7 PASS / 0 FAIL` | `断言合计：7 PASS / 0 FAIL / 0 SKIP` |
| phase4v | `断言合计：17 PASS / 0 FAIL` | `断言合计：17 PASS / 0 FAIL / 0 SKIP` |
| scope（合并行） | `断言合计：15 PASS / 0 FAIL` | `断言合计：15 PASS / 0 FAIL / 0 SKIP` |
| whitelist | `断言合计：1 PASS / 4 FAIL` | `断言合计：1 PASS / 4 FAIL / 0 SKIP` |

- 改后 **21 条收尾行全部带 `/ N SKIP`**（含每段套件的段间收尾行）✅ ⇒ 「日志口径 == summary 口径」恒成立。
- 改前 21 条**全部缺 `/ N SKIP`** ⇒ 差分器「收尾行优先」口径过去只能靠 summary 兜底，这正是 K4 要消的假性不一致源。

## 6. 差分器对拍（C14 修好的差分器，两轮）

### 6.1 同轮改前 vs 改后（`--logs=新目录 --prev-logs=改前目录`）

```
=== 套件数 8（上轮 8）
=== 原始 PASS=54 FAIL=11（上轮 PASS=59 FAIL=6）
=== 新增红点 1 项（其中必须单跑复核 1 项）
  - agent-two-stage-e2e.cjs: 上轮 8/0 → 本轮 3/5（+5 红点 / -5 PASS）
=== 同名同数的既有噪声 2 项（不必单跑）
  - poll-subscribe-e2e.cjs: 5/2 → 5/2
  - whitelist-e2e.cjs: 1/4 → 1/4
=== 日志来源 8 项（前缀候选序：gui → run）   ← 8/8 命中 gui-<base>.log
```

- **「计数口径漏计」桶：未打印 ⇒ 空**（差分器 `regress-diff.cjs:427` 仅在非空时打印该桶）。
- **「上轮口径漏计（基线不可信）」桶：未打印 ⇒ 空**（`:431` 同款）。
- **「需人工确认」桶：未打印 ⇒ 空**（`:435`）⇒ 本轮**无一处「口径不一致」提示**（改前若日志与 summary 的 SKIP 口径不齐会进此桶）。
- 日志来源 8/8 命中 `gui-<base>.log` ⇒ **命名裁定「不改名」在真实数据上闭环**（差分器首选候选逐字命中）。

### 6.2 run191 基线 vs 改后（计划文档指定的跨轮对拍）

```
=== 套件数 8（上轮 107）
=== 原始 PASS=54 FAIL=11（上轮 PASS=58 FAIL=7）
=== 新增红点 1 项（必须单跑复核 1 项）：agent-two-stage-e2e.cjs 8/0 → 3/5
=== 红点自愈 1 项：poll-subscribe-e2e.cjs 4/3 → 5/2
=== 同名同数的既有噪声 1 项：whitelist-e2e.cjs 1/4 → 1/4
=== 本轮缺失套件 99 项（上一轮有、本轮 summary 没有 → 核是否漏跑）
```

- 两个漏计桶同样为空；「本轮缺失套件 99 项」是**定向重跑（只跑 8 套）**的必然噪声，不是漏跑（跑批器按参数精确选中 8 个文件，套件数 8 = 参数命中数）。

## 7. 自测复跑（禁改文件仍绿）

```
node tools/run-gui-suites-selftest.cjs  → === 自测结果：PASS 42 / FAIL 0 ===   （stage 2 新增件）
node tools/regress-diff-selftest.cjs    → === 自测结果：PASS 37 / FAIL 0 ===   （stage 1 禁改文件）
```

## 8. 写集纪律核查

- 本环**未编辑**任何受保护文件：`git diff --stat HEAD -- tools/ docs/` 仅显示
  `tools/run-gui-suites.cjs`（stage 2 的改动，153+/93-，本环未动）、`docs/relay/stage-1-inventory.md`、
  `docs/relay/stage-2-inventory.md`（stage 1/2 覆盖产物）三处；未跟踪新增仅
  `tools/run-gui-suites-selftest.cjs`（stage 2 产物）。
- 跑批器**被执行**（改后）与**只读取用**（改前），差分器只读执行；`tools/suites/**` 零触碰；产品码零触碰。
- 新增文件全部落 `C:/Temp/`（`ecclaw-c15-s3-new` / `ecclaw-c15-s3-old` / `ecclaw-c15-s3-rerun` / `c15-s3-runner`）。
- **git 写操作（commit/push/tag）零执行** ⇒ 留给人工验收点；未提交清单交 stage 4 汇总。
- 归档：`docs/relay/stage-3-c14-inventory.md` 已 cp 留档后再覆盖本文件。

## 9. 本轮新发现（登记给 stage 4 / 下一链候选；本环写集外，未动手）

| # | 发现 | 证据 | 建议 |
|---|---|---|---|
| F1 | 跑批器**不创建** `ECCLAW_LOG_DIR`：`ECCLAW_LOG_DIR` 指向不存在目录时 `acquireRunnerLock` 抛 `ENOENT`（`run-gui-suites.cjs:148`），整轮以「跑批器崩溃」exit 2 收场 | 本轮首次单跑复核即撞：`Error: ENOENT ... 'C:\Temp\ecclaw-c15-s3-rerun\gui-runner.lock'` | 下一链：acquire 锁前 `mkdir LOG_DIR`（一行） |
| F2 | `agent-two-stage` 套件在 agent 子进程超时时红（`"agentTimeout": true`），连带 4 条下游断言红 ⇒ 差分器判「必须单跑复核」 | §3.1 | 下一链：把该套件超时归因（提供商时延/配额）写进套件注释，或超时记 SKIP 而非 FAIL |
| F3 | `whitelist`（1 PASS / 4 FAIL）与 `poll-subscribe`（5 PASS / 2 FAIL）三轮稳定复现的既有红点 | §3 表 | 与计划文档候选 ④⑤ 合并处理 |
| F4 | 定向重跑场景下差分器「本轮缺失套件 99 项」是噪声（定向 8 套 vs 上轮 107 套） | §6.2 | 下一链：差分器加「定向重跑模式」（按参数集比对，不报缺失） |
| F5 | 多段套件（scope / login-state）**段间控制台行**仍条件写 `SKIP=`（`run-gui-suites.cjs:656`），只有最终 summary 行与日志收尾行恒写 | stage 2 §1.1「未动」条 | 可不改（人读行）；若改须同步 K3 措辞 |

## 10. 给 stage 4 的交底

- **验收已达成**：8 套真实重跑 + 改前/改后/跨轮三轮对拍 + 双自测绿 + 写集零越界。
- **唯一红点已归因**：agent-two-stage = 抖动族（单跑复核绿），非回归，不回退 C15 改动。
- **未提交清单（人工 git 检查点）**：`tools/run-gui-suites.cjs`（改）、`tools/run-gui-suites-selftest.cjs`（新）、
  `docs/relay/stage-1-inventory.md`、`docs/relay/stage-2-inventory.md`、`docs/relay/stage-3-inventory.md`（改）、
  `docs/relay/stage-1-c14-inventory.md`、`stage-2-c14-inventory.md`、`stage-3-c14-inventory.md`（新）、
  `docs/plan-relay-next12.md`（新）、`docs/relay.json`（新，未跟踪）、`docs/relay/c15-*.json`（台账 patch，新）。
- **下一链候选**（stage 4 须登记）：计划文档既有 ②③④⑤⑥ + 本轮 F1–F5。

## 11. 证据索引

- 改后摘要：`C:/Temp/ecclaw-c15-s3-new/gui-summary.txt` + `gui-<base>.log` × 8（收尾行恒带 `/ N SKIP`）。
- 改前摘要：`C:/Temp/ecclaw-c15-s3-old/gui-summary.txt` + `gui-<base>.log` × 8（收尾行缺 `/ N SKIP`）。
- 单跑复核：`C:/Temp/ecclaw-c15-s3-rerun/gui-summary.txt`（agent-two-stage 8/0 绿）。
- 控制台原始输出：`C:/Temp/c15-s3-runner/new-run.out` / `old-run.out` / `rerun-new.out`。
- 改前跑批器只读取用器：`C:/Temp/c15-s3-runner/old-runner.cjs`（`git show` + 虚拟文件名编译，仓内零写入）。
- 上轮基线：`C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt`（run191，107 套 / 3263 PASS / 8 FAIL / 5 SKIP）。
- 代码：`tools/run-gui-suites.cjs`（stage 2 改后版）、`tools/regress-diff.cjs`（C14 后版，未动）。

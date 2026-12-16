# L1 全量基线 · C48 环 3 验收跑批（2026-12-16）

> **本件取代 `docs/relay/l1-baseline-c47.md`**（C47 基线 = 112 套 / 3507 PASS / **1 FAIL** / 5 SKIP，含 1 个已登记红点）。
> 口径：跑批器全量 `node tools/run-gui-suites.cjs`，末尾汇总行实测值。
> **换基线理由（铁律 23 · 变更来源登记）**：C48 环 2 改了跑批器 `tools/run-gui-suites.cjs`（+47 −6），
> 把 `phase3p` 从 **REAL 族**迁到**专用隔离 profile 实例族**（`FIXTURE_INSTANCES`）⇒ 跑批族构成变化 + 断言总数变化 ⇒ 必须跑全量 L1 并换基线。
> `docs/relay/l1-baseline-c47.md` **字节未动**（sha256 `40f1d0b4cc28cf02a2b6aca295321853f2db1228791770ea1f1d671008857afa`）。

## 一、实测值（本轮唯一权威）

| 项 | 值 |
|---|---|
| 套件数 | **112**（`--list` 实测 SELF 15 / ISOLATED 6 / **FIXTURE 3** / **REAL 88**） |
| 断言总数 | **3507**（= 3507 PASS + 0 FAIL） |
| PASS | **3507** |
| FAIL | **0** |
| SKIP | **5**（条件断言跳过，SKIP ≠ 回归） |
| 有红的套件 | **0** |
| 零断言套件 | 0 |
| 阶段未跑全的套件 | 0 |
| 豁免（rc≠0 但不计红） | 0 |
| SKIP_HEAVY（SKIP ≥ PASS） | 0 |
| 汇总行 | `=== ALL: 3507 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===` |
| 运行时长 | 约 **39 分钟**（11:41:10 → 12:20:11 本地时；`started_at 2026-12-16T03:41:10Z` → `finished_at 2026-12-16T04:20:11Z`） |
| 跑批目录 | `C:\TEMP\ecclaw-verify\runs\2026-12-16T03-41-10-476Z-446864`（112 份日志，套件数与清单一致） |

## 二、与 C47 基线的差分（逐项登记来源）

| 项 | C47 基线 | C48 环 3 实测 | 差 | 差的原因（逐项来源登记） |
|---|---|---|---|---|
| 套件数 | 112 | **112** | 0 | 迁移**只在族之间搬**，不增删套件（REAL 89→88、FIXTURE 2→3） |
| 断言总数 | 3508 | **3507** | **−1** | 唯一来源 = `phase3p` 的**条件断言**「上一轮遗留的测试 profile 已清掉」本轮**未被执行**（详见 §二·补） |
| PASS | 3507 | **3507** | 0 | −1（phase3p 一条 FAIL 转 PASS）+1（上一条缺席的条件断言 ⇒ 该套件 PASS 44 而非 43）= 0 |
| FAIL | 1 | **0** | **−1** | `phase3p`「重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）」转绿（源 = 迁到隔离 profile 实例族） |
| SKIP | 5 | 5 | 0 | 条件断言跳过族未变 |

**逐套件对拍结论**：把 C47 跑批目录 `runs/2026-12-15T09-59-06-208Z-456500` 与本轮 `runs/2026-12-16T03-41-10-476Z-446864`
的 112 份套件结果逐份比对 ⇒ **有差异的套件有且仅有 `phase3p` 一套**，其余 111 套的 PASS/FAIL/SKIP 计数**逐套等值**，零漂移（非「凑数」）。

### 二·补 · 两处计数变化的来源证据

**变化①：`phase3p` 的 FAIL → PASS（源 = 环 2 的族迁移）**

| 项 | C47（REAL 族 / 真实 profile） | C48（专用隔离 profile 实例族 @9247） |
|---|---|---|
| 该条断言 | `FAIL · 重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）` | `PASS · 重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）`（**同一条断言转绿**） |
| 套件结果 | PASS 43 / FAIL 1 / SKIP 0 | **PASS 44 / FAIL 0 / SKIP 0** |
| 运行位置 | 真实 profile（与交互端实例争用默认 partition 的 Chromium cookie 库） | `C:\Temp\ecclaw-verify\l1-fixture-phase3p-userdata`（独立 user-data + 独立宿主桥） |
| 断言源 | `tools/suites/phase3p-e2e.cjs:292-293`（**文件字节未动**，sha256 `1568d781f16af726a80ce8fb704e979a331a0ee9206584fb95c6368592bb4ad7`） | 同左 |

⇒ 红点消失**不是**回退产品、**不是**削弱断言、**不是**改写基线计数，而是**环境改造**（迁族）带来的真实转绿。
与 C47 §四·补 的 A/B 对照（隔离 44/0 · 默认 44/1）**互相印证**。

**变化②：断言总数 −1 的来源（条件断言本轮未执行）**

| 项 | C47 | C48 |
|---|---|---|
| 条件断言 | `上一轮遗留的测试 profile 已清掉`（`tools/suites/phase3p-e2e.cjs:213-217`，`if (leftovers.length) record(...)`） | **未执行**（`leftovers.length === 0` ⇒ 不进 `record`） |
| 触发证据 | 该轮日志 `清单返回 {profiles, activeId} · profiles=2`（真实 profile 里留有上一轮的「测试店铺A」）⇒ `leftovers.length > 0` ⇒ 执行 | 该轮日志 `清单返回 {profiles, activeId} · profiles=1`（隔离 user-data 干净）⇒ `leftovers.length === 0` ⇒ **不执行** |
| 清理代码本身 | 逐字存在 | **逐字存在**（未被删、未被改） |

- 成因：隔离 user-data 目录**每轮被清空重建**（`tools/lib/launch-sandbox-instance.cjs` 的 `resetTempDir()` ⇒ `fs.rmSync(dir, {recursive:true, force:true, maxRetries:5, retryDelay:200})`，L218/L221；跑批器 ISOLATED/FIXTURE 隔离分支调用它）。
- 佐证：本轮隔离 `host-profiles.json` 里 default `createdAt=2026-12-16T03:53:53.992Z`、测试店铺A `id=p-a-mxplj1zt` `createdAt=2026-12-16T03:54:02.585Z`（**均为本轮时刻**，环 2 单跑那轮的记录已不存在）⇒ 每轮从空目录重建 ⇒ 「上一轮遗留」永远为空。
- **覆盖缺口登记（开放项 · 交人工）**：该条断言的**语义**（确保上一轮遗留的测试 profile 已被清掉）在隔离环境下**不再被实际验证**。
  它原本验证的是「REAL 族跑批是否污染了真实 profile 的 profile 清单」——而 C48 环 2 的迁移**恰恰把 phase3p 从 REAL 族搬走**（隔离之后不再污染真实 profile），所以这条断言**在隔离下失去被测对象**，属于**迁族带来的必然语义变化**，不是断言被削弱、不是测试失效。
  本轮**保留断言原文不动**（不删、不改、不改数），把覆盖缺口**如实登记为开放项交人工裁决**（可选处置：把该断言改成对「隔离 user-data 每轮为空」的等效断言 / 或在 REAL 族另设一条 profile 清单污染断言 / 或显式标注其适用族）。

## 三、本轮跑法与铁律遵守

- **启动前**：`pnpm -s run typecheck`（RC 0）+ `pnpm -s run build`（RC 0）—— 保证被测 `out/` = 环 2 的产品码。
- **沙箱**：全程走 `tools/run-gui-suites.cjs` 四表分流（`SELF` 自带实例 / `ISOLATED` 隔离 profile / `FIXTURE` 声明式夹具 / `REAL` 真实 profile），**未抢前台**（铁律 15）。
- **真站套件**：`phase3s` / `phase3q` 属真站族，本轮**未跑**（铁律 3），不计入 112 套。
- **隔离目录**：只在 `C:\Temp\ecclaw-verify\` 下建（全局规则 C），未在仓内或用户目录落隔离产物。
- **夹具实例族**：`phase3p` 跑在 `夹具实例 @9247`（独立 user-data + 独立宿主桥），本轮日志实测行：
  `隔离 profile：user-data=C:\Temp\ecclaw-verify\l1-fixture-phase3p-userdata · 桥接文件=…\openclaw\.openclaw\host-bridge.json（port=61594）`。
- **本环零 git 写**：全程只读 `git diff` / `git status`，未 add / commit / push / tag / stash / checkout。

## 四、真实 profile 跑前 / 跑后对照（4 项 · 逐项实测）

| 文件 / 目录 | 跑前 | 跑后 | 结论 |
|---|---|---|---|
| `%APPDATA%\ecclaw\openclaw\.openclaw\host-profiles.json` | sha `fc64bc9abf77779c77313eedf09680cc34dd50a695ade0a4d9c90a907b0690ea`，profile **1** 个（仅 default） | **同 sha**，profile **仍 1** 个 | **未变**（phase3p 已迁走 ⇒ 未污染真实 profile 清单） |
| `%APPDATA%\ecclaw\openclaw\.openclaw\host-bridge.json` | sha `92bcbe21623102ec805c615e8e93b5c459909dce4e7884b4d39e14e5ceb8e37c`（port 54583 / pid 153748 / startedAt 2026-12-16T01:10:40.589Z） | sha `5464c78d…`（port 53079 / pid 566096 / startedAt 2026-12-16T04:18:41.482Z） | **被改写**：属 **REAL 族**跑批实例覆盖宿主桥 ⇒ **既有类别**（C47 同类别，非本链新增）；已在 C48 计划 §6 第 4 项预登记 |
| `%APPDATA%\ecclaw\ecclaw-settings.json` | sha `0d2bd475d09653e94cb810f0613b9ebd08b8d37e6480aac403c614345f974b84`（32016 B） | sha `d2a3174a…`（32688 B，**+672 B**，mtime 12:20:03 = 跑批收尾时刻） | **变了**，但**不是 phase3p 所致**：phase3p 跑在隔离目录、其运行时刻 11:53 远早于 settings mtime 12:20；属 REAL 族写 settings 的套件 + 跑批器白名单快照/还原的**既有行为**（顶层 21 键全为既有键，无新增键） |
| `%APPDATA%\ecclaw\Partitions\` | **645** 个目录（近 40 分钟新增 0） | **648** 个目录（**+3**） | 新增 3 个全部为 **phase96 多账号**目录：`ecclaw-profile-p-p96-default-c-mxpmbdwc`(12:16:14) / `ecclaw-profile-p-p96-taobao-b-mxpmb8md`(12:16:07) / `ecclaw-profile-p-p96-qianniu-a-mxpmb7om`(12:16:06)；另 `ecclaw-host`(12:18:51) 只是被触碰、非新增 |

- **隔离侧分区（未进真实 profile）**：`C:\Temp\ecclaw-verify\l1-fixture-phase3p-userdata\Partitions\` = 3 个（`ecclaw-host` / `ecclaw-profile-p-a-mxplj1zt` / `ecclaw-profile-p-b-mxpljn2h`）⇒ phase3p 的分区**全部落在隔离目录**。
- **9223 监听** = 0（跑批前后均为 0）。
- **交人工建议**：跑批后建议重启交互端 ecclaw 实例，使真 profile 的宿主桥回到交互端持有的干净状态；并把「REAL 族跑批会覆盖真 profile 的 `host-bridge.json` / 追加 phase96 分区 / 写 settings」作为**长期既有副作用**登记（与 C47 同类别）。

## 五、门禁全表复跑（13 项 · 本轮实测）

| # | 门禁 | 命令 | 实测 | 结论 |
|---|---|---|---|---|
| 1 | capture 编码（PS） | `pwsh -NoProfile -File tools/relay-capture-encoding-selftest.ps1` | 215 PASS / 0 FAIL，rc=0 | 绿 |
| 2 | capture 编码（CJS） | `node tools/relay-capture-encoding-selftest.cjs` | 231 / 0，rc=0 | 绿 |
| 3 | PS 解码 | `node tools/ps-decode-selftest.cjs` | 35 / 0，rc=0 | 绿 |
| 4 | fixture-guard | `node tools/fixture-guard.cjs --selftest` | 52 / 0，rc=0 | 绿 |
| 5 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | 162 / 0，rc=0 | 绿（与环 2 改动 2 直接相关） |
| 6 | regress-diff | `node tools/regress-diff-selftest.cjs` | 185 / 0，rc=0 | 绿 |
| 7 | chain-guard | `node tools/relay-chain-guard.cjs --selftest` | 46 / 46，rc=0 | 绿 |
| 8 | wiring-check | `node tools/relay-wiring-check.cjs` | `action=ok checks=12`，rc=0 | 绿 |
| 9 | typecheck | `pnpm -s run typecheck` | RC 0 | 绿 |
| 10 | build | `pnpm -s run build` | RC 0 | 绿 |
| 11 | MCP 工具数 | `resources/mcp/host-server.mjs` 中 `name: 'ecclaw_` 声明计数 | **27**（canvas_* = 0） | 绿（红线未破） |
| 12 | 9223 监听 | `Get-NetTCPConnection` | 0 | 绿 |
| 13 | relay doctor | `docs/relay/relay-ledger.ps1 -Action doctor` | rc=3，`DOCTOR_VERDICT dangling findings=1`：`stage=3 reason=stage_session_dead attempt=a-20261216-113905-aed748fa` | **判读项 · 工具型假阳性**，见 §六 |

## 六、第 13 项 doctor finding 的判读（工具型假阳性 · 非链死）

- **根因**：`docs/relay/relay-lock.ps1:116` `$inflightStaleSeconds = 1800`；`Test-AttemptLive`（L299-320）在 **pid=0** 时跳过进程探针 ⇒ 退回用 `output_file` 的 **mtime 年龄 ≤1800s** 判活。
- **实测**：本环在飞记录 `state=starting, pid=0, sid=c33516ff`（＝本会话）；其输出文件 `docs/relay/relay-spawn-output/c33516ff-….txt` mtime=11:39:08（701 字节，此后未再被写）；doctor 跑于 12:23 ⇒ 年龄 ≈2652s > 1800 ⇒ 判 stale ⇒ 报 dangling。
- **三条链活证据**：① 链锁 LIVE，holder=`c33516ff`（多次 `renew` 成功，ttl 5400）；② 在飞记录的 `session_id` 就是本会话；③ 跑批已跑完并写出 `gui-summary.txt`（12:20:11）。
- **处置**：**不清**该在飞记录（先证明死、再清的纪律；且它正是我自己活着的记录，清掉会重新打开「重复起环」的口子）⇒ 按 `dangling findings=1` **如实登记**，归类为**工具型假阳性**（与已知上游缺陷类「锁/在飞 TTL 1800 < 跑批时长」同类），升级交环 4 + 人工。

## 七、口径边界（诚实声明）

- 本基线是 **C48 环 3 时点**（phase3p 已迁到专用隔离 profile 实例族 · 112 套件）的实测值；后续任何新增套件/断言都会让它过期，按铁律 23：**新增断言必须同时登记「基线值 + 变更来源」**，不得靠回退产品把计数凑回旧值。
- 本轮**未**跑真站族套件（`phase3s` / `phase3q`），也不代表真站行为。
- 本基线是**零红基线**（112 / 3507 / 0 / 5）；但 §二·补 登记了一处**覆盖缺口**（`上一轮遗留的测试 profile 已清掉` 在隔离环境下不再被实际验证），该缺口**不构成红点**，但**必须**随基线一起交人工裁决。
- 断言总数 **3507** 与 C47 的 **3508** 差 1，**来源已逐项登记**（§二·补 变化②），**不是**计数漂移、**不是**漏跑套件（112 套逐份日志齐全、零断言套件 0）。
- 门禁第 13 项（doctor）**不是绿**，是 `dangling findings=1` 的**已归因工具型假阳性**（§六），不得当作「门禁全绿」引用。

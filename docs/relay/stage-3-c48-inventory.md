# C48 环 3 · 验收产物（全量 L1 换基线 + 门禁全表复跑 + 计数来源登记）

- 链：`relay-chain-20261216-111533` · 环 3 / 4 · 会话 `c33516ff-3f3f-48c6-a469-e56da9102cf7` · 模型 `MiniMax-M3.1-Flash`
- 阶段目标：跑**全量 L1** ⇒ 换写新基线 `docs/relay/l1-baseline-c48.md`（**`l1-baseline-c47.md` 一个字节都不许改**）⇒ **门禁全表复跑** ⇒ **计数变化逐项登记来源**；红点先按「环境型」读。
- 依据：环 1 产物 `docs/relay/stage-1-c48-inventory.md`（设计）、环 2 产物 `docs/relay/stage-2-c48-inventory.md`（实施）。

---

## 一、台账校验（开工第一动作）

`docs/relay.json`：`status=running`、`current_stage=3`、`max_stages=4`、`stages` 3 条（1 done / 2 done / 3 pending）⇒ **校验通过，可开工**。
台账 sha256（开工时）`7EC97A991513FC38352536DBDF23139B437AAD86F6917D1C55AE175E695A03EA`（本环回写时以闸门 `-Action status` 现场取值为准）。

---

## 二、全量 L1 实测（本环唯一权威）

| 项 | 值 |
|---|---|
| 命令 | `node tools/run-gui-suites.cjs`（后台，日志 `C:/Temp/ecclaw-verify/c48-s3-l1.log`） |
| 汇总行原文 | `=== ALL: 3507 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===` |
| 套件数 | **112**（ran_count=112；零断言套件 0 / 阶段未跑全 0 / 豁免 0 / SKIP_HEAVY 0） |
| PASS / FAIL / SKIP | **3507 / 0 / 5** |
| 断言总数 | **3507** |
| 有红套件 | **0** |
| 时长 | 约 **39 分钟**（`started_at 2026-12-16T03:41:10Z` → `finished_at 2026-12-16T04:20:11Z`） |
| 跑批目录 | `C:\TEMP\ecclaw-verify\runs\2026-12-16T03-41-10-476Z-446864` |
| 族构成（`--list` 实测） | SELF 15 / ISOLATED 6 / **FIXTURE 3** / **REAL 88** |
| phase3p 实测 | **PASS=44 FAIL=0 SKIP=0**，跑在 `夹具实例 @9247`（隔离 profile） |

**基线新文件**：`docs/relay/l1-baseline-c48.md`（本环写集内）。
**旧基线未动**：`docs/relay/l1-baseline-c47.md` sha256 `40f1d0b4cc28cf02a2b6aca295321853f2db1228791770ea1f1d671008857afa`（另核 `l1-baseline-c46.md` = `109fe74773b5201139642cd6e22016b9c3246fb4c7c487e551f4f42195d258bc`，同样未动）。

---

## 三、计数变化逐项登记（对拍 C47 跑批目录）

对拍对象：C47 = `runs/2026-12-15T09-59-06-208Z-456500` ⇒ 本轮 = `runs/2026-12-16T03-41-10-476Z-446864`。
**逐套件比对结论：有差异的套件有且仅有 `phase3p` 一套**，其余 111 套 PASS/FAIL/SKIP 计数逐套等值、零漂移。

| 项 | C47 | C48 | 差 | 来源登记 |
|---|---|---|---|---|
| 套件数 | 112 | 112 | 0 | 迁移只在族之间搬，不增删套件 |
| 断言总数 | 3508 | **3507** | **−1** | 唯一来源 = phase3p 条件断言「上一轮遗留的测试 profile 已清掉」本轮**未执行** |
| PASS | 3507 | 3507 | 0 | −1（一条 FAIL→PASS）+1（缺席的条件断言不再占位） |
| FAIL | 1 | **0** | **−1** | phase3p「重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）」转绿 |
| SKIP | 5 | 5 | 0 | 条件断言跳过族未变 |

### 变化① · FAIL → PASS（源 = 环 2 迁族）

- 旧：`FAIL · 重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）` ⇒ 新：`PASS · …`（**同一条断言转绿**）。
- 断言源 `tools/suites/phase3p-e2e.cjs:292-293`，**该文件字节未动**（sha256 `1568d781f16af726a80ce8fb704e979a331a0ee9206584fb95c6368592bb4ad7`）。
- 运行位置变化：真实 profile → `C:\Temp\ecclaw-verify\l1-fixture-phase3p-userdata`（独立 user-data + 独立宿主桥，实测桥端口 61594）。
- 与 C47 §四·补 的 A/B 对照（隔离 44/0 · 默认 44/1）**互相印证**：红点属**环境型**，迁移后归零。

### 变化② · 断言总数 −1（源 = 隔离 user-data 每轮清空重建 ⇒ 条件断言缺席）

- 断言：`上一轮遗留的测试 profile 已清掉`（`tools/suites/phase3p-e2e.cjs:213-217`，`if (leftovers.length) record(...)`）——**原文保留、未删未改**。
- 触发对照：C47 日志 `清单返回 {profiles, activeId} · profiles=2`（真实 profile 留有「测试店铺A」）⇒ `leftovers.length > 0` ⇒ 执行；本轮日志 `profiles=1`（隔离 user-data 干净）⇒ `leftovers.length === 0` ⇒ **不执行**。
- 成因：`tools/lib/launch-sandbox-instance.cjs` 的 `resetTempDir()` ⇒ `fs.rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200})`（L218/L221），跑批器隔离分支调用它 ⇒ 每轮从空目录重建。
- 佐证：本轮隔离 `host-profiles.json` 中 default `createdAt=2026-12-16T03:53:53.992Z`、测试店铺A `id=p-a-mxplj1zt` `createdAt=2026-12-16T03:54:02.585Z`（**均为本轮时刻**，环 2 单跑那轮记录已不存在）。
- **覆盖缺口（开放项 · 交人工）**：该断言原语义 = 「REAL 族跑批是否污染了真实 profile 的 profile 清单」；phase3p 迁出 REAL 族后**不再污染**，断言在隔离下**失去被测对象** ⇒ 属**迁族带来的必然语义变化**，非断言削弱、非测试失效。处置选项（人工裁决）：① 改成对「隔离 user-data 每轮为空」的等效断言；② 在 REAL 族另设一条 profile 清单污染断言；③ 显式标注该断言适用族。本环**一律未动断言原文**。

---

## 四、本轮跑法与铁律遵守

- **启动前**：`pnpm -s run typecheck` RC 0 + `pnpm -s run build` RC 0 ⇒ 被测 `out/` = 环 2 产品码。
- **分流**：全程 `tools/run-gui-suites.cjs` 四表分流，未抢前台（铁律 15）。
- **真站**：`phase3s` / `phase3q` **未跑**（铁律 3），不计入 112 套。
- **隔离目录**：只落 `C:\Temp\ecclaw-verify\`（全局规则 C），未在仓内/用户目录留隔离产物。
- **夹具**：`8897` state=fresh action=started pid=452656；`8898` state=fresh action=restarted pid=460520。
- **git**：**零 git 写**（只读 `git diff` / `git status`）。

---

## 五、真实 profile 跑前 / 跑后 4 项对照

| 文件 / 目录 | 跑前 | 跑后 | 结论 |
|---|---|---|---|
| `host-profiles.json` | sha `fc64bc9a…`，profile 1 个（仅 default） | 同 sha，仍 1 个 | **未变**（phase3p 迁走后未污染真实清单） |
| `host-bridge.json` | sha `92bcbe21…`（port 54583 / pid 153748 / startedAt 01:10:40Z） | sha `5464c78d…`（port 53079 / pid 566096 / startedAt 04:18:41Z） | **被 REAL 族跑批实例覆盖** ⇒ **既有类别**（C48 计划 §6 第 4 项已预登记，C47 同类别，非本链新增） |
| `ecclaw-settings.json` | sha `0d2bd475…`（32016 B） | sha `d2a3174a…`（32688 B，+672 B，mtime 12:20:03） | **变了但非 phase3p 所致**：phase3p 跑在隔离目录、运行时刻 11:53 远早于 12:20；属 REAL 族写 settings 套件 + 跑批器白名单快照/还原的**既有行为**；顶层 21 键**全为既有键、无新增键** |
| `Partitions/` | 645 个目录 | 648 个目录（**+3**） | 新增 3 个全是 **phase96 多账号**目录：`ecclaw-profile-p-p96-default-c-mxpmbdwc`(12:16:14) / `ecclaw-profile-p-p96-taobao-b-mxpmb8md`(12:16:07) / `ecclaw-profile-p-p96-qianniu-a-mxpmb7om`(12:16:06)；`ecclaw-host`(12:18:51) 仅被触碰、非新增 |

- 隔离侧分区未进真实 profile：`C:\Temp\ecclaw-verify\l1-fixture-phase3p-userdata\Partitions\` = 3 个。
- 9223 监听：跑前 0 / 跑后 0。
- **交人工建议**：跑批后重启交互端 ecclaw 实例；把「REAL 族跑批覆盖真 profile 宿主桥 / 追加 phase96 分区 / 写 settings」登记为长期既有副作用。

---

## 六、门禁全表 13 项（本环复跑实测）

| # | 门禁 | 命令 | 实测 | 结论 |
|---|---|---|---|---|
| 1 | capture 编码（PS） | `pwsh -NoProfile -File tools/relay-capture-encoding-selftest.ps1` | 215 / 0，rc=0 | 绿 |
| 2 | capture 编码（CJS） | `node tools/relay-capture-encoding-selftest.cjs` | 231 / 0，rc=0 | 绿 |
| 3 | PS 解码 | `node tools/ps-decode-selftest.cjs` | 35 / 0，rc=0 | 绿 |
| 4 | fixture-guard | `node tools/fixture-guard.cjs --selftest` | 52 / 0，rc=0 | 绿 |
| 5 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | 162 / 0，rc=0 | 绿 |
| 6 | regress-diff | `node tools/regress-diff-selftest.cjs` | 185 / 0，rc=0 | 绿 |
| 7 | chain-guard | `node tools/relay-chain-guard.cjs --selftest` | 46 / 46，rc=0 | 绿 |
| 8 | wiring-check | `node tools/relay-wiring-check.cjs` | `action=ok checks=12`，rc=0 | 绿 |
| 9 | typecheck | `pnpm -s run typecheck` | RC 0 | 绿 |
| 10 | build | `pnpm -s run build` | RC 0 | 绿 |
| 11 | MCP 工具数 | `resources/mcp/host-server.mjs` `name: 'ecclaw_` 声明计数 | **27**（canvas_* = 0） | 绿（红线未破） |
| 12 | 9223 监听 | `Get-NetTCPConnection` | 0 | 绿 |
| 13 | relay doctor | `docs/relay/relay-ledger.ps1 -Action doctor` | rc=3，`DOCTOR_VERDICT dangling findings=1`：`stage=3 reason=stage_session_dead attempt=a-20261216-113905-aed748fa` | **判读项 · 工具型假阳性**（见 §七） |

---

## 七、偏差登记

- **D-1（门禁第 13 项不是绿 · 工具型假阳性 · 未清活记录）**：doctor 报 `dangling findings=1`。根因：`docs/relay/relay-lock.ps1:116` `$inflightStaleSeconds = 1800`；`Test-AttemptLive`（L299-320）在 **pid=0** 时跳过进程探针 ⇒ 退回按 `output_file` 的 **mtime 年龄 ≤1800s** 判活；本环在飞记录 `state=starting, pid=0, sid=c33516ff`（＝本会话），其输出文件 `docs/relay/relay-spawn-output/c33516ff-….txt` mtime=11:39:08（701 字节，此后未再被写），doctor 跑于 12:23 ⇒ 年龄 ≈2652s > 1800 ⇒ 判 stale。**三条链活证据**：① 链锁 LIVE、holder=`c33516ff`（多次 `renew` 成功、ttl 5400）；② 在飞记录 `session_id` 就是本会话；③ 跑批已跑完并写出 `gui-summary.txt`（12:20:11）。**处置：不清该在飞记录**（先证明死、再清；且它正是本会话活着的记录，清掉会重开「重复起环」口子）⇒ 如实登记为假阳性，升级交环 4 + 人工。与已知上游缺陷类「锁/在飞 TTL 1800 < 跑批时长」同类。
- **D-2（断言总数 −1 的语义覆盖缺口 · 未动断言原文）**：见 §三 变化②。断言原文、清理代码**一律保留**，覆盖缺口**如实登记为开放项交人工**。
- **D-3（真实 profile 三处既有副作用 · 非本链新增）**：见 §五（宿主桥被覆盖 / settings +672 B / Partitions +3）。phase3p 的迁移本身**未引入**这三项（phase3p 跑在隔离目录，其运行时刻 11:53 早于 settings mtime 12:20；新增分区全属 phase96）。已在 C48 计划 §6 第 4 项预登记。

---

## 八、写集与备份清单

**本环写入（全部落在环 3 声明写集内）**

| 文件 | 动作 |
|---|---|
| `docs/relay/l1-baseline-c48.md` | 新增（新基线） |
| `docs/relay/stage-3-c48-inventory.md` | 新增（本产物） |
| `docs/relay/c48-stage3-done.json` | 新增（台账 patch） |
| `docs/relay/next-relay-prompt.txt` | 覆盖为环 4 版 |

**本环未动（sha256 复核）**

- `docs/relay/l1-baseline-c47.md` = `40f1d0b4cc28cf02a2b6aca295321853f2db1228791770ea1f1d671008857afa`（**零改动**）
- `docs/relay/l1-baseline-c46.md` = `109fe74773b5201139642cd6e22016b9c3246fb4c7c487e551f4f42195d258bc`
- `tools/suites/phase3p-e2e.cjs` = `1568d781f16af726a80ce8fb704e979a331a0ee9206584fb95c6368592bb4ad7`（**零改动**）
- `tools/run-gui-suites-selftest.cjs` = `3baa587d2d0eaf0621d2270f3825b49cb8a017e42e2c133e55a1fe6bacaa23e3`（**零改动**）
- `docs/relay/stage-2-c48-inventory.md` = `c9d0a4e405083723c17f24d0b03cd536274e7eb2c08c85397e4a4b4efd104386`
- 产品码：`tools/run-gui-suites.cjs` 本环**零改动**（环 2 的 +47 −6 保持原样）
- 历史归档件 `docs/relay/stage-N-inventory.md`（无 c48）**一个字都没碰**

**仓外临时产物（全局规则 C）**：`C:\Temp\ecclaw-verify\`（`c48-s3-l1.log` · 跑批产物 `runs/2026-12-16T03-41-10-476Z-446864\` · 隔离 profile `l1-fixture-phase3p-userdata\`）。

---

## 九、诚实声明与留给环 4 的事项

1. 本环**跑了**：全量 L1（112 套 / 39 分钟）、门禁全表 13 项、typecheck、build、doctor 一次。**没跑**：真站族（`phase3s` / `phase3q`）。
2. 本环**零产品码改动**、**零 git 写**（只读 `git diff` / `git status`）。
3. **未起第五环**：本环只推进到环 4。
4. **环 4 必办**：
   - 落 `README` 5.198 与 `task.md` 第一百九十一阶段（环 4 写集内）；
   - 台账两笔 patch 收官 `status=done` 并**释放链锁**；
   - **零 git 写**（commit 与 push 交人工）。
5. **环 4 提醒（doctor 假阳性）**：环 4 若运行超过 **30 分钟**，其 attempt 的 `output_file` mtime 会超 1800s ⇒ doctor **会再次**报 `dangling findings=1`（同一假阳性机制）。**判读口径与本环完全相同**（先查链锁 LIVE + `attempt.session_id` 是否为本会话 + 是否有新产物落盘）；**同样不许清活着的在飞记录**。环 4 的 attempt 是新建的（output 文件新鲜），短时运行预期 `ok findings=0`。
6. **环 4 提醒（交互端实例）**：建议跑批后由人工重启交互端 ecclaw 实例，使真 profile 的宿主桥回到干净状态。
7. **环 4 提醒（开放项登记）**：两处开放项必须随链交人工：① 条件断言「上一轮遗留的测试 profile 已清掉」在隔离下的**覆盖缺口**（§三 变化②）；② 真实 profile 三处既有副作用（宿主桥被 REAL 族覆盖 / settings 写入 / phase96 分区追加，§五）。

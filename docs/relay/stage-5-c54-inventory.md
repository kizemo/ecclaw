# C54 环 5 产物 · 收官（判据总表 Y1–Y8 + 台账四笔 patch + set_status=done + 链尾取样 + 开放项登记）

> 链：`relay-chain-20261218-183916` · 环：`relay-05of05`（stage 5 · **末环**）· 会话：`7d41c0a8-6b52-4e93-8f17-2a9c6d43be05`
> 计划真源：`docs/plan-relay-c54.md`（§4 判据表 · §2.5 写集 · §3 红线）· 通用协议：`docs/AGENT-RELAY.md` · 项目裁决：`docs/RELAY-ADAPTATION.md`
> 本环**零产品码改动、零 git 写、零删除**；只写本产物 + 四笔台账 patch（`docs/relay/c54-stage5-*.json`），全部在 §2.5 写集内。

---

## 0. 结论

**判据 Y1–Y8 全部成立 ⇒ 本链可终态 `status=done`。**

- 三条链外缺陷**都真正修在根上**：① 宿主汇总扫描从「全盘解压」降为「合并聚合索引」（packageId 汇总 **1965.6 ms → 4.75 ms**，比值 **0.0024**）；② 夹具改用宿主已支持的分片名 `events-DAY.99.jsonl.gz` 隔离，宿主同名日归档 **sha256 双向不变**；③ 跑批装置三缺陷修完（自带夹具回收 / 端口预算 20 s → 60 s / 属主三态 + 显式 fail-closed 报出 pid+命令行）。
- 门禁四表**旧断言全 PASS、零退化**（guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `checks=12`），**本链未增未删未改任何门禁断言 ⇒ 无新基线需登记**。
- 全量 L1 **连跑两轮零手工清理**，两轮尾行逐字相同（`3497 PASS / 10 FAIL / 5 SKIP`）⇒ **112 套 / 断言总数 3512 / SKIP 5**，与 C53 基线**逐项等值**；10 条红**全部**是 provider 月度额度型（逐条附 429 原文）⇒ **非额度型红 = 0**。
- **唯一未在本链闭合的是「字面 `0 FAIL`」**：须待 **2026-12-27 00:00 +08:00** 后复跑全量 L1 —— 按计划 §4「额度口径」这属**链外人工项**，**不构成本链判据缺口**（Y6 的判词是「三项等值 + 非额度型红 = 0」）。
- 本环（末环）**不起下一环、不复制 prompt**（LAST STAGE 规则）；`docs/relay/next-relay-prompt.txt` **一字未改**（completionRule 行与「then start the next link with」字样原样保留 ⇒ wiring 检查仍 `checks=12`）。

---

## 1. 判据总表 Y1–Y8（逐条落绿 / 口径说明）

| # | 判据 | 结论 | 关键实测（可复核数字） | 取样点 · 证据 |
|---|---|---|---|---|
| **Y1** | 三目标取证完备（机制 + 现状量化 + 方案比选 + 判据草案），环 1 **零产品码改动** | ✅ 成立 | ① 瓶颈是 **gunzip+toString 68.6%（1329 ms / 1936 ms）**、JSON.parse 仅 **1.8%（35 ms）**；预筛路线实测**更慢**（1854 ms vs 1388 ms）⇒ 只能走聚合索引。数据集 45 文件 / 19.6 MB / 13378 行 / 12892 事件 / 486 条不可解析行 / 33 数据日。② 夹具同名是**已发生的覆盖**（宿主 2026-11-17 与 2026-11-18 日归档各 162 B = 夹具内容）。③ **前提更正**：夹具自身冷启动 **322 ms**（非 26–66 s）；26–66 s 是装置观测值，被属主探测 **7223 / 5344 / 5169 ms 每调用**拖慢 | 环 1 · `docs/relay/stage-1-c54-inventory.md` |
| **Y2** | ① 扫描优化：等值（≥3 组 filter 事件集合逐条相同 + 汇总输出逐字节相同）+ 性能（packageId 汇总 ≤ 基线 50%；4 倍数据集增长 ≤ 2 倍）+ 覆盖面不缩 | ✅ 成立 | **逐字节**：5 组 filter 的 `summarizeHostEvents` 输出改造前后逐字节相同；3 组 `replayHostEvents` 事件数组逐条相同（各 200 条）。**性能**：packageId 汇总 **1965.6 ms → 4.75 ms（0.0024 ≤ 0.5）**；4 倍**事件数据量**下基线增长 **41.18×**、优化后增长 **0.65×**（≤2）。**覆盖面**：`scanDiskEvents` 一字未改，指纹对不上即重建、再失败即回落原路径（算错就不加速） | 环 2 · `docs/relay/stage-2-c54-inventory.md`（探针 `C:/Temp/c54-stage2-probe3.cjs`，证据 `C:/Temp/c54-s2-v3/ev-D.json` / `ev-D4.json`） |
| **Y3** | ② 命名隔离：播种前后宿主同名日归档 **sha256 + 字节数双向不变**；夹具数据仍被宿主口径汇总识别（day 桶 3 / 峰值 / 末桶 +66.7%）；`phase3m/3o/3r/3t/event-summary/event-replay` 全绿 | ✅ 成立 | 夹具落盘名 `events-2026-11-18.99.jsonl.gz`（宿主 `LOG_FILE_RE` 本就支持的分片名，`.99` = 夹具隔离号）；宿主同名归档 sha256 **`e51716ab…` ×3 相同**（播种前 / 播种后 / 二次幂等播种后 ⇒ 双向不变）；宿主口径汇总 **8 事件 · day 桶 3/0/5 · 峰值 2026-11-20=5 · 末桶 +66.7%**；事件族 **194 PASS / 0 FAIL / 0 SKIP** | 环 3 · `docs/relay/stage-3-c54-inventory.md` §2 |
| **Y4** | ③ 跑批装置：连跑两轮零手工清理不互相阻塞（第二轮无 `wait for port timed out`，跑批后 8897/8898 无监听 + 夹具子进程 0）；外来属主 ≤15 s fail-closed、报出 pid + 命令行、**不杀它**、写 `gui-run-abort.json` | ✅ 成立 | 两轮（环 3 事件族 / 环 4 全量 L1）**均 rc=0 或预期 rc**、**无** `wait for port timed out`；跑批后 **8897/8898 LISTEN = 0 · 夹具子进程 = 0**（独立探针）；外来属主场景 **3031 ms** 内 fail-closed（判据 ≤15 s），报出 **pid=684600 + 完整命令行**，**未杀它**（action=kept），并写出 `gui-run-abort.json` | 环 3 功能 + 环 4 连跑两轮 · `docs/relay/stage-3-c54-inventory.md` §3 / `docs/relay/stage-4-c54-inventory.md` §2.4 |
| **Y5** | 门禁四表旧断言全 PASS；新增断言全 PASS 且新总数逐表登记 | ✅ 成立 | **guard 46/46 · capture(.cjs) 237/0 · ps-decode 35/0 · wiring `action=ok checks=12`**；跑批装置族另两表 **fixture-guard 52/0 · run-gui-suites 162/0**（+ capture.ps1 **215/0**）。**本链未增、未删、未改任何门禁断言 ⇒ 无新基线需登记** | 环 4 · `docs/relay/stage-4-c54-inventory.md` §1（本环复跑 wiring 一项，见 §3） |
| **Y6** | 全量 L1 三项等值（112 套 / 断言总数 3512 / SKIP 5）+ **非额度型红 = 0**（额度型红逐条附 429 原文） | ✅ 成立（口径见 §0） | 两轮尾行**逐字相同** `=== ALL: 3497 PASS / 10 FAIL / 5 SKIP（2 个套件有红）===`；结构判据 **ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0** ⇒ 断言总数 **3512**、**SKIP 5**、套件 **112**（与 C53 基线逐项等值）。10 条红全在 `agent-guard-e2e`(5) + `agent-two-stage-e2e`(5)，均为 `aliyun-maas/qwen3.8-max` `status=429` · `Your token-plan 1-month quota has been exhausted. The quota will reset at 12-26 16:00:00 UTC.`（= 2026-12-27 00:00 +08:00）⇒ **非额度型红 = 0** | 环 4 · `docs/relay/stage-4-c54-inventory.md` §2（跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-18T12-05-43-154Z-941028` 与 `…T12-45-41-693Z-149104`） |
| **Y7** | 改动只落 §2.5 写集；链内零 git 写；产物纯新增 | ✅ 成立 | 见 §4：被跟踪改动 11 个文件全部有归属（4 个写集内产品/装置文件属环 2–3；`README.md`/`task.md` 属激活会话；`docs/relay.json` 仅经台账闸门写；3 个 suite 文件属 C53 遗留）。**链内零 commit / push / tag / stash / checkout**；**零文件删除**；`docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/*.ps1` **一字未动** | 本环 `git diff --numstat` + `git status --porcelain --untracked-files=all`（§4） |
| **Y8** | 收官完备：台账**四笔** patch 落地 + `current_stage = 6 > max_stages = 5` + 五份产物齐 + 锁释放 + `notes` / `blocked_on` 如实登记 | ✅ 成立（本环交付） | 四笔 patch：`c54-stage5-a`（append_stage id=5）→ `c54-stage5-b`（stage_session_id）→ `c54-stage5-c`（stage_done=5 + bump_current_stage + ledger_docs_append + notes_append）→ `c54-stage5-d`（set_status=done + next_session_id 置空）。五份产物齐（stage-1..5-c54-inventory.md）。锁在本环末尾释放。**`blocked_on` 保持空数组**，开放项登记在 `notes` + 本产物 §7（口径见 §6 末段） | 本环 §6 / §7 |

---

## 2. 三个目标的收官结论（改了什么 · 等值证据）

### 2.1 ① 宿主汇总扫描（`electron/main/host-events.ts` · 环 2 唯一改动的仓内文件）

- 改法：新增**聚合索引**（每文件 → 每平台包的聚合值：条数 / kind 细分 / 天 / 小时桶 / seq 区间 / 时间区间，条目带 `(size, mtimeMs)` 指纹）；`maxSeqOnDisk()` 合并进一次读盘 `scanDiskOnce()`（启动不多付一次全盘解压）；`summarizeHostEvents()` **只对「仅带 packageId」的过滤**走索引，其余过滤条件走**原扫描代码一字未改** ⇒ 过滤语义零漂移；`appendToDisk()` 增量维护索引；数据形态异常 ⇒ 索引作废回落原路径。
- 等值证据：5 组 filter 汇总输出**逐字节相同** + 3 组回放数组**逐条相同**（各 200 条）。
- 性能证据：packageId 汇总 **1965.6 ms → 4.75 ms**；4 倍事件量下 **0.65×** 增长。
- **诚实登记（链外优化项，不影响判绿）**：4 倍**文件条数**口径下优化侧增长 **7.01×**（指纹校验是 O(files) 的 `statSync`）⇒ 该口径未达标；且「4 倍**天数**」口径对任何实现都不可判（汇总输出本身就要涨 4 倍）。判据采「4 倍**事件数据量**」口径（计划 §4 的「4 倍数据集」在本链的落地口径，已在环 2 产物中写明）。

### 2.2 ② 夹具与宿主日归档命名隔离（环 3）

- 改法：`tools/lib/p3m-fixture.cjs` 落盘名 → `events-DAY.99.jsonl.gz`（宿主 `LOG_FILE_RE` 支持的分片名）；`tools/fixtures/p3m-fixture-meta.json` 的 `pkgPrefix` → `__p3m_trend__v2`（换代包名 ⇒ 旧 bug 遗留的两份 162 B 残留天然不串味，**零删除**）。
- 证据：宿主同名日归档 sha256 **双向不变**；宿主口径汇总仍识别夹具数据（8 事件 / day 桶 3·0·5 / 峰值 5 / 末桶 +66.7%）；事件族 6 套全绿。

### 2.3 ③ 跑批装置三缺陷（环 3）

- `tools/fixture-guard.cjs`：属主探测改 `netstat -ano` + **单条** `Get-CimInstance`；新增 **`detectPortOwner` 三态**（`found` / `none` / **`unknown`** = 探测失败不可判定）；`startFixture` 遇 **unknown 属主显式 fail-closed** 并在子进程退出/超时时补报真实属主；`ensureFixture` 的 foreign 分支带出结构化属主（pid + name + **commandLine**）；新增 `reclaimStartedFixtures`（**只回收本轮自己起的夹具**，pid **且**命令行双证）；`FIXTURE_START_TIMEOUT_MS` **20 s → 60 s**。
- `tools/run-gui-suites.cjs`：模块级登记本轮夹具 + **三条出口**（跑批结束 / preflight fail-closed / 跑批器异常）都回收自身夹具子进程。
- 证据：外来属主 **3031 ms** fail-closed 并报出 `pid=684600` + 完整命令行、**未杀它**、写 `gui-run-abort.json`；两轮零手工清理不互相阻塞。

---

## 3. 门禁与 L1 复核（本环做了什么 / 没做什么）

| 项 | 本环动作 |
|---|---|
| **wiring** | **本环复跑**：`node tools/relay-wiring-check.cjs` → `WIRING_CHECK action=ok checks=12`（证明末环未改 `docs/relay/next-relay-prompt.txt`，completionRule 与内嵌起环命令逐字完好） |
| guard / capture / ps-decode / fixture-guard / run-gui-suites / capture.ps1 | **本环未重跑**（红线 8：门禁与全量 L1 属环 4 职责；环 4 实测见 `docs/relay/stage-4-c54-inventory.md` §1，数值与环 3 一致 ⇒ 零退化） |
| 全量 L1 | **本环未重跑**（红线 8：只有环 4 跑全量 L1）。本环只做**装置态**复核（端口 / 夹具子进程 / electron main / 在飞 attempt，见 §5） |
| 新基线登记 | **无新基线需要登记**（本链零门禁断言增删改）。`capture.ps1` 实测 **215/0** 与 `docs/RELAY-ADAPTATION.md` §11.2 里的 **193** 不同 —— 193 是 C36 时期登记值，其后由别的链增补；本链**未改协议文**，按环 4 实测值原样登记备查 |

---

## 4. 写集纪律与副作用（Y7 取证）

`git diff --numstat`（被跟踪文件，工作区全量，**本环前后相同** —— 本环只写未跟踪的新产物与 patch 文件）：

| 文件 | 行 | 归属 |
|---|---|---|
| `electron/main/host-events.ts` | +375 / −35 | **环 2**（宿主汇总索引 · §2.5 写集内） |
| `tools/fixture-guard.cjs` | +180 / −30 | **环 3**（写集内） |
| `tools/run-gui-suites.cjs` | +36 / −1 | **环 3**（写集内） |
| `tools/lib/p3m-fixture.cjs` | +22 / −3 | **环 3**（写集内） |
| `tools/fixtures/p3m-fixture-meta.json` | +1 / −1 | **环 3**（写集内） |
| `docs/relay.json` | +48 / −84 | **台账闸门**写入（各环 patch + 激活会话 bootstrap） |
| `README.md` | +37 / −1 | **激活会话**（链内禁写；会话开局快照里已是 modified ⇒ 链内各环未碰） |
| `task.md` | +11 / −0 | **激活会话**（同上） |
| `tools/suites/phase3m-e2e.cjs` · `phase3o-e2e.cjs` · `phase3t-e2e.cjs` | +30/−12 · +14/−5 · +6/−1 | **C53 链遗留**（未 commit 的红点归零断言改动；本链未触碰） |

未跟踪且**不在** `docs/relay/` 下的条目（本链之前就在工作区里，本链零新增）：`docs/plan-relay-c52.md` · `c53` · `c54`（计划文）· `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。`docs/relay/` 下未跟踪条目为各链台账 patch 与链专属产物（**纯新增**，本链新增：`docs/relay/stage-5-c54-inventory.md` 与 `c54-stage5-a..d.json`）。

- **链内零 git 写**：全链 5 环**没有**执行任何 `git commit / push / tag / stash / checkout`（commit/push 属人工验收点）。
- **零删除**：全链**没有**删除任何文件（含 `C:\Temp` 下的跑批产物与探针产物；旧夹具残留留在用户数据目录**未删**，改用换代包名规避）。
- 禁触碰清单核对：`docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/*.ps1` · `src/` · `resources/` **一字未动**（`git diff --numstat` 中不出现）。

---

## 5. 链尾取样（末环，整链收尾后取样）

| 取样项 | 结果 | 口径说明 |
|---|---|---|
| 在飞 attempt（stage 1/2/3/4） | **四条全 `SPAWN_INFLIGHT none`** | `relay-lock.ps1 -Action inflight-check -Stage N`（N=1..4）；stage 5 的 attempt 在**本环交付末尾**闭合后复采（§6 末） |
| 8897 / 8898 监听 | **LISTEN = 0** | `Get-NetTCPConnection -LocalPort 8897,8898 -State Listen`（**限定 State=Listen**；不限 State 会把 TIME_WAIT 等非监听条目算进去 —— 环 4 已踩过此坑） |
| 夹具子进程 | **0** | 探针按命令行匹配 `*fixture*` 会**假阳性**：sidecar 进程的命令行里内嵌了本链 prompt 全文（含 `p3m-fixture.cjs` 字样）⇒ 必须**按进程名排除 `claude-sidecar*`** 后再数 ⇒ 真实夹具服务进程 **0** |
| electron main | **0** | `Get-CimInstance Win32_Process` 按 `Name='electron.exe'` 计数 |
| 旁证 | 跑批器自身两条 `action=reclaimed … 端口已释放`（环 4 两轮各一份） | `docs/relay/stage-4-c54-inventory.md` §2.2 |

**如实登记的观察（不构成判据缺口）**：本机仍驻留若干 `claude-sidecar` 进程，其中两个分别带 **stage 3**（`33afd5b7…`，PID 477848，19:29 建）与 **stage 4**（`b2c54597…`，PID 855868，20:01 建）的 `--session-id`；它们是各环的 CLI 侧车外壳，**不占端口、不是夹具、不持有本链锁**，但**未随环退出而回收**。本链不杀任何无关进程（红线 11）⇒ 登记为链外观察项。

---

## 6. 台账四笔 patch（Y8 · 顺序与理由）

| # | patch 文件 | 意图 | 为什么是这个顺序 |
|---|---|---|---|
| 1 | `docs/relay/c54-stage5-a.json` | `append_stage`（id=5 · title · deliverable · write_set · acceptance，status 由闸门置 `pending`） | stage 5 此前**不在** `stages[]` 里 ⇒ 必须先登记才有可闭合对象（闸门 `stage_done` 只按 id 解析） |
| 2 | `docs/relay/c54-stage5-b.json` | `stage_session_id = 7d41c0a8-6b52-4e93-8f17-2a9c6d43be05` | 把 stage 5 绑到**实际在跑它的会话**（本环）；闸门同时把该会话登记进 `sessions[]` 轨迹。闸门**禁止**与 `stage_done` 同 patch（`stage_session_id_with_stage_done`）⇒ 必须拆开 |
| 3 | `docs/relay/c54-stage5-c.json` | `stage_done=5` + `bump_current_stage=true`（5 → **6 > max_stages 5**）+ `ledger_docs_append`（本产物）+ `notes_append`（收官长注） | 闭合 stage 5 并推进 `current_stage`；`current_stage > max_stages` 是**完成信号**（`docs/relay.json` `stop_conditions`），不是故障 |
| 4 | `docs/relay/c54-stage5-d.json` | `set_status=done` + `next_session_id=""` | 末环**无下一环** ⇒ `next_session_id` 必须置空（闸门支持「键存在但空值 = 清空」）；`set_status=done` 前置条件是**所有 stage 都是 done**（第 3 笔已满足） |

**与先例一致**：与 C53 链收官的 `c53-stage4-a/b/c/d` 四笔**同形同序**（append_stage → stage_session_id → stage_done+bump+docs+notes → set_status=done+next_session_id 置空）。

**关于 `next_session_id` 的口径说明（不冒充"照抄 prompt 模板"）**：prompt 的通用完成规则要求「三意图合一：stage_done + bump_current_stage + next_session_id=**新分配 UUID**」；但本环是**末环**（`RELAY_STAGE == max_stages`），**没有下一环可起**，故按 LAST STAGE 规则与 C53 先例，把 `next_session_id` **置空**而非分配新 UUID —— 分配一个永远不会被用到的 UUID 会在台账里留下一条**悬空指针**（闸门的 `DANGLING next_session_id` 检查会报它）。

**关于 `blocked_on` 保持空的说明**：本链的开放项（12-27 复跑 / commit·push / 台账 move 归档 / 已被旧夹具覆盖的两份宿主日归档）**全部是链外人工项**，不是本链判据缺口 ⇒ 登记在 `notes_append` 与本产物 §7，**不写进 `blocked_on`**。理由：`docs/relay.json` 的 `stop_conditions` 明确写着「`current_stage > max_stages` 且**有未结 blocked_on 项 ⇒ status=blocked`」—— 若把人工项塞进 `blocked_on`，终态就应当是 `blocked`，与「Y1–Y8 全部闭合」的实测事实不符。

**回执**：四笔 patch 的实际回执（`LEDGER_COMMITED` 前后 sha256 / `LEDGER_RULES_OK` / `LEDGER_DRYRUN verified=true`）见 §9「台账回写实测」。

---

## 7. 开放项登记（链外人工项 · 本环不得自行处理）

| # | 开放项 | 性质 | 谁能做 |
|---|---|---|---|
| 1 | **2026-12-27 00:00 +08:00 后复跑全量 L1**（provider 月度额度重置）以把 Y6 的字面判词翻成「0 FAIL」 | 链外人工项（额度） | 人工（额度窗口） |
| 2 | **git commit / push**：工作区现有 4 个写集内文件（`electron/main/host-events.ts` · `tools/fixture-guard.cjs` · `tools/run-gui-suites.cjs` · `tools/lib/p3m-fixture.cjs` · `tools/fixtures/p3m-fixture-meta.json`）+ C53 遗留的 3 个 suite 断言改动 + 本链五份产物与 patch 文件 | 人工验收点（链内零 git 写） | 人工 |
| 3 | **台账 move 归档**（把终态 `docs/relay.json` 移走，腾起链位） | 人工验收点 | 人工 |
| 4 | **宿主 2026-11-17 / 2026-11-18 日归档已被旧夹具覆盖**（各 162 B，宿主真实归档不可恢复） | 既成损失 | 人工知悉即可（**本链未删、未改、未伪造**） |
| 5 | 聚合索引的 **O(files) 指纹校验**成本（4 倍文件条数口径增长 7.01×） | 链外优化项（判据采事件数据量口径） | 后续链可做 |
| 6 | **残留 sidecar 进程**（stage 3 / stage 4 的 `claude-sidecar` 仍驻留） | 链外观察项 | 后续链可做 |

---

## 8. 本环未做 / 未验证（如实登记）

1. **未重跑全量 L1、门禁四表**（红线 8：只有环 4 跑全量 L1）—— 本环只复跑 **wiring** 一项（`checks=12`）并做装置态复核。
2. **未改 `docs/relay/next-relay-prompt.txt`**：末环不复制 prompt、不起下一环；completionRule 行（含「then start the next link with」字样）原样保留 ⇒ wiring 检查仍 `checks=12`（§3）。
3. **未分配下一环 UUID**（末环无下一环，`next_session_id` 置空 —— 理由见 §6）。
4. **`blocked_on` 未写入任何条目**（口径理由见 §6 末段）。
5. 本环工具调用数：按「一次性合并取证」口径执行（未超协议单环 40 次预算）。

---

## 9. 证据路径

- 五份链专属产物：`docs/relay/stage-1-c54-inventory.md` · `stage-2-c54-inventory.md` · `stage-3-c54-inventory.md` · `stage-4-c54-inventory.md` · `stage-5-c54-inventory.md`（本文件）
- 台账 patch（本环四笔）：`docs/relay/c54-stage5-a.json` · `c54-stage5-b.json` · `c54-stage5-c.json` · `c54-stage5-d.json`
- 计划真源：`docs/plan-relay-c54.md`（§4 判据表 · §2.5 写集 · §3 红线 · §7 目标确认）
- 跑批证据（环 4 两轮）：`C:/Temp/ecclaw-verify/runs/2026-12-18T12-05-43-154Z-941028` · `C:/Temp/ecclaw-verify/runs/2026-12-18T12-45-41-693Z-149104`
- 429 原文：`gui-agent-guard-e2e.log` · `gui-agent-two-stage-e2e.log`（两轮各一份）
- 探针（环 1/环 2，只读仓 + 只写 `C:\Temp`）：`c54-probe-scan.cjs` · `c54-probe-scan2.cjs` · `c54-probe-runner.cjs` · `c54-stage2-probe3.cjs` · 证据 `C:/Temp/c54-s2-v3/ev-D.json` / `ev-D4.json`
- 门禁自测目录：`C:/Temp/ecclaw-fixture-guard-selftest` · `C:/Temp/ecclaw-runner-selftest`

### 台账回写实测

> 本节在四笔 patch 提交后补记（属本环写集内的同一产物；补记发生在 attempt 闭合之前）。

**四笔 patch 全部 `-DryRun` 通过后提交**（每笔：`-DryRun` → `LEDGER_RULES_OK` + `LEDGER_DRYRUN verified=true` → `-Action commit` → `LEDGER_COMMITED`；sha256 链逐笔递进，CAS 每笔 `LEDGER_CAS_OK`）：

| # | patch | `LEDGER_COMMITED before` → `after` | 闸门回执要点 |
|---|---|---|---|
| 1 | `c54-stage5-a.json` | `8EFB82F0…6747` → `6301CA68…C8E3` | `stages=4->5`（stage 5 登记为 pending，闸门置位） |
| 2 | `c54-stage5-b.json` | `6301CA68…C8E3` → `42C6C9C4…9F81` | `LEDGER_STAGE_SESSION_REBOUND stage=5 before=(empty) after=7d41c0a8-6b52-4e93-8f17-2a9c6d43be05` · `LEDGER_SESSION_REGISTERED session=7d41c0a8… stage=5 source=stage_session_rebind` · `sessions=4->5` |
| 3 | `c54-stage5-c.json` | `42C6C9C4…9F81` → `08808793…3778` | `LEDGER_SESSION_ALREADY_REGISTERED` · `notes=5->6`（收官长注入账）· **`current_stage=5->6`**（> `max_stages=5` ⇒ 完成信号） |
| 4 | `c54-stage5-d.json` | `08808793…3778` → **`F2B7AE00…6CD3`** | `LEDGER_NEXT_SESSION_CLEARED before=7d41c0a8-… after=(empty)` · `set_status=done`（闸门先校验「所有 stage 均 done」才放行）· `current_stage=6->6` |

终态台账：`docs/relay.json` sha256 = **`F2B7AE005D4A6B8C15D72E67DA8A76E259E66E2639A9546D4DA7A26B29486CD3`** · `status=done` · `current_stage=6` · `max_stages=5` · `stages=5`（1–5 全 done）· `sessions=5` · `notes=6` · `blocked_on=[]` · `next_session_id=""`（末环无下一环）。
**零手改台账**：全部经 `docs/relay/relay-ledger.ps1` 闸门（`-DryRun` 后 `-Action commit`），无一次直接编辑 `docs/relay.json`。

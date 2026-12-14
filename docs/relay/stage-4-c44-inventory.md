# C44 环 4 · 门禁全绿与收尾交接（末环）

- 链 `relay-chain-20261214-152703` · 链标签 `[1214-1527]` · 环 `relay-04of04`（**末环**）· session `8bf180cf-60ad-4e4b-bffe-5a80c6660c82`
- 目标批次 `docs/plan-relay-next40.md`（C44）· 上游 = 环 1–3 产物 `docs/relay/stage-1-c44-inventory.md` / `stage-2-c44-inventory.md` / `stage-3-c44-inventory.md`
- **结论先行：门禁 11 项逐项全绿，链可收官。台账经闸门两笔 patch 写 `status=done`（`current_stage=5 > max_stages=4` = 完成信号），`next_session_id` 清空，链锁释放；未起第 5 环；链内零 git 写（commit / push / 活台账 move 交人工）。**
- **诚实声明（不可省略）**：**本环没有跑全量 L1**（环 3 也没有）—— 本链零产品码改动，受影响族为空，无族可与 `docs/relay/l1-baseline-c43.md` 对比。**不得**把本件读成「已跑全量 L1 且全绿」。

---

## §1 门禁全表复跑（11 项，本环真跑，串行一次跑完）

- 跑法：单脚本 `C:/Temp/ecclaw-verify/c44-stage4-gates.ps1` **串行**跑完 11 项（不并发，避免自测负载互相干扰）；原始输出落 `C:/Temp/ecclaw-verify/c44-stage4-gates.txt`（`run_at 2026-12-14T16:37:53`）。仓内零临时产物。

| # | 门禁 | 命令 | 期望 | 实测 | 判定 |
|---|---|---|---|---|---|
| 1 | capture 编码自测 `.ps1` | `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | 215/0 | **PASS 215 / FAIL 0**（rc=0，47.2s） | ✅ |
| 2 | capture 编码自测 `.cjs` | `node tools/relay-capture-encoding-selftest.cjs` | 231/0 | **PASS 231 / FAIL 0**（rc=0，53.2s） | ✅ |
| 3 | fixture-guard 自测 | `node tools/fixture-guard.cjs --selftest` | 52/0 | **PASS 52 / FAIL 0**（rc=0） | ✅ |
| 4 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | 162/0 | **PASS 162 / FAIL 0**（rc=0，51.6s） | ✅ |
| 5 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | 185/0 | **PASS 185 / FAIL 0**（rc=0，4.5s） | ✅ |
| 6 | 链装置守卫自测 | `node tools/relay-chain-guard.cjs --selftest` | 46/46 | **PASS 46 / 46**（rc=0） | ✅ |
| 7 | 接线检查 | `node tools/relay-wiring-check.cjs` | `action=ok checks=12` | **`WIRING_CHECK action=ok checks=12`**（rc=0） | ✅ |
| 8 | 类型检查 | `pnpm typecheck` | RC0 | **RC 0** | ✅ |
| 9 | 构建 | `pnpm build` | RC0 | **RC 0** | ✅ |
| 10 | 宿主 MCP 工具面 | `resources/mcp/host-server.mjs` 中 `name: '` 计数 | 恒 27 | **27** | ✅ |
| 11 | 跑批后端口残留 | `Get-NetTCPConnection -State Listen -LocalPort 9223` | 0 | **0** | ✅ |
| 附 | doctor（本链活台账） | `pwsh -NoProfile -File docs/relay/relay-ledger.ps1 -Action doctor` | `ok findings=0` | **`DOCTOR_VERDICT ok findings=0`**（rc=0；`status=running current_stage=4 max_stages=4 stages=4 sessions=3 notes=34`，台账 sha256 `17CC064D51FAF0A8125AB6741FAB2BFF02A1BA311C0333546E64F56E6D59FDFB`） | ✅ |

- **11/11 绿 + doctor 绿**，与 C43 终态门禁基线**等值**（215/231/52/162/185/46/12/RC0/27/0）。
- 本环**未改任何门禁脚本、阈值或白名单**；第 1 / 2 项的 215 / 231 条断言条数守恒（环 3 只修判定口径与被测常量，未增未删）。

---

## §2 链内交付物复核（承环 1–3，本环未改）

### 2.1 五件装置 × 上游 `device/` 字节（环 3 实测，本环未动）

| 装置 | 本仓字节 | sha16 | 口径 |
|---|---|---|---|
| `docs/relay/relay-lock.ps1` | 37116 | `cbc2e6b5c265a40b` | 与上游 `device/` **逐字节相同** |
| `docs/relay/relay-ledger.ps1` | 55335 | `930a5186767436a8` | 与上游 `device/` **逐字节相同** |
| `docs/relay/start-relay.ps1` | 65625 | `5ce2b1d42d696156` | 与上游 `device/` **逐字节相同** |
| `docs/relay/relay-spawn.ps1` | 47936 | `a7cc00eb9177d462` | 合并件（上游字节 + M1–M5） |
| `docs/relay/relay-watch.ps1` | 22379 | `a08ca1e52308bf1c` | 合并件（上游字节 + W1–W3） |

**口径限定**：「与上游逐字节一致」= 与上游 `agentask-relay` **当前工作区**字节一致（`device/relay-ledger.ps1` 与 `device/start-relay.ps1` 属上游未提交的 B45 工作区），**不是**与某个上游 tag 一致。

### 2.2 私有改动（环 3 逐条留证据，本环未动）

- `relay-spawn.ps1`：M1 C28 字节保真捕获助手 · M2 C29 prompt `RELAY_SESSION_ID` 回退（`:430-440`）· M3 链锁持有者读取 + `SPAWN_HINT`（`tools/relay-supervisor.cjs` 的消费路径依赖它）· M4 C28 探针捕获 · M5 合并运行块。
- `relay-watch.ps1`：W1 `-MaxSilenceMinutes` / `-KeepRunnerLeftovers` · W2 `Get-RunnerLeftoverPids`（按 `Name='electron.exe'` + `ecclaw-verify` + `user-data-dir` 过滤，避免命中 sidecar 自身）· W3 `WATCH_LEFTROVERS_KILLED` 清理块。
- 描述符 `docs/relay/relay-runtime.json`：**只改了一个数** `lock_ttl_seconds` 1800 → **5400**；模型 id `MiniMax-M3.1-Flash` 未动（与当前激活 provider 一致）。
- P4 `$chainTerminal` / P5 doctor `stage_session_mismatch` / P6 rule 4b 重绑**只取上游**，两套语义没有并存。

### 2.3 家规三件

`AGENTS.md` · `CLAUDE.md` · `docs/RELAY-ADAPTATION.md` **一个字节未改**（本链全程只读对照）；`docs/AGENT-RELAY.md` 与 `docs/RELAY-SOP.md` 亦未改（协议件只读对照，见 D-1）。

---

## §3 本环写集

| 路径 | 动作 |
|---|---|
| `docs/relay/stage-4-c44-inventory.md` | 新增（本件） |
| `README.md` | 目录行 186 → **187**（`§5.191 为最新` → `§5.193 为最新`）+ 新增 `## 5.193` + `## 8` 顶部新增「当前状态（2026-12-14 · C44 · `status=done`）」 |
| `task.md` | 追加「第一百八十七阶段（2026-12-14 · 接力 C44 链 Stage 1–4）」 |
| `docs/relay/next-relay-prompt.txt` | 末环标记：completionRule **逐字保留**，其后加「**FINAL LINK - NOT EXECUTED**」段（起第 5 环**不执行**） |
| `docs/relay/c44-stage4-append.json` · `docs/relay/c44-stage4-done.json` | 台账两笔 patch（经闸门提交） |
| `docs/relay.json` | **仅由闸门写入**（append-only，不手改） |

**未改**：`electron/**` · `src/**` · `resources/**` · `electron/preload/**` · `tools/relay-capture-encoding-selftest.*` · `docs/relay/*.ps1` · `docs/relay/relay-runtime.json` · `AGENTS.md` · `CLAUDE.md` · `docs/RELAY-ADAPTATION.md` · `docs/AGENT-RELAY.md` · `docs/RELAY-SOP.md`；未删任何文件；未做 git 写；未跑 `install-relay.ps1`；未碰上游仓库。

---

## §4 台账与锁

- 两笔 patch 全程经 `docs/relay/relay-ledger.ps1` 闸门：先 `-Action status` 取 sha256 → 写 ASCII patch → `-DryRun` 先验 → `-Action commit -ExpectSha256 <sha>`；CAS sha 逐笔衔接，未手改台账。
- **第一笔**（`c44-stage4-append.json`）：`notes_append` × 5 + `ledger_docs_append` × 3（环 2/3/4 产物路径）。`LEDGER_RULES_OK stages=4->4 sessions=3->3 notes=34->39`；CAS `17CC064D…FDFB` → 提交后 `C8087FA2…FDBDA`。
- **第二笔**（`c44-stage4-done.json`）：`stage_done=4` + `stage_fields`（verdict / gate_table / human_handover / deviations）+ `bump_current_stage=true` + `set_status=done` + `next_session_id=""`。`LEDGER_SESSION_REGISTERED session=8bf180cf-… stage=4 source=stage_field` · `LEDGER_NEXT_SESSION_CLEARED before=8bf180cf-… after=(empty)` · `LEDGER_RULES_OK stages=4->4 sessions=3->4 notes=39->39`；CAS `C8087FA2…FDBDA` → 提交后 `A713998F601233038AC883266CD18B07CC854FE77E59A2C05640319EB648E587`（`current_stage=4->5`）。
- **终态实测**（`-Action status`）：`status=done current_stage=5 max_stages=4 stages=4 sessions=4 notes=39 sha256=A713998F…48E587`；`LEDGER_CHAIN stages=1:done,2:done,3:done,4:done all_done=true open_stages=0`。`current_stage=5 > max_stages=4` = **完成信号不是故障**；`next_session_id` 已清空。
- **doctor 终态复验**（`-Action doctor`）：`DOCTOR_VERDICT ok findings=0`（台账已收官，doctor **不再假红** —— C43 门禁漂移 F3 在本链终态实测通过）。
- **锁**：`relay-lock.ps1 -Action release -SessionId 8bf180cf-…` → `LOCK_RELEASED holder=8bf180cf-…`；复验 `-Action status` → `LOCK_FREE path=…/docs/relay/.relay.lock`。本环期间多次 `-Action renew`，最后一条 `LOCK_RENEWED … ttl_s=5400 ttl_source=recorded`（TTL 5400 是本链落地的新默认值）。
- **未起第 5 环**：`RELAY_STAGE=4 == max_stages=4` ⇒ 末环配方生效（两笔 patch + 放锁 + 停止）。

---

## §5 交人工（本链只列不做）

### 5.1 git 收尾（**逐文件点名，禁 `git add -A` / `git add .`**）

- 装置五件：`docs/relay/relay-lock.ps1` · `docs/relay/relay-ledger.ps1` · `docs/relay/relay-spawn.ps1` · `docs/relay/relay-watch.ps1` · `docs/relay/start-relay.ps1`
- 描述符：`docs/relay/relay-runtime.json`
- 门禁自测两份（环 3 改）：`tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs`
- 计划与产物：`docs/plan-relay-next40.md` · `docs/relay/stage-1-c44-inventory.md` · `docs/relay/stage-2-c44-inventory.md` · `docs/relay/stage-3-c44-inventory.md` · `docs/relay/stage-4-c44-inventory.md`
- 台账 patch：`docs/relay/c44-stage1-append.json` · `docs/relay/c44-stage1-done.json` · `docs/relay/c44-stage2-append.json` · `docs/relay/c44-stage3-done.json` · `docs/relay/c44-stage3-notes.json` · `docs/relay/c44-stage4-append.json` · `docs/relay/c44-stage4-done.json`
- 文档：`README.md` · `task.md`
- **链前既有（非本链所写，2026-12-12 激活会话落地的四表口径措辞）**：`AGENTS.md` · `tools/run-gui-suites.cjs` · `tools/run-gui-suites-selftest.cjs` —— 属 plan §7.1「已落地」项，一并提交即可，**但请知其来源不是 C44 链环**。
- **链前 5 个 untracked 既不提交也不删**：`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。
- **链自身运行期产物**（人工裁决）：`docs/relay/.spawn-inflight.json`（起环在飞记录，链终态后已无在飞环）、`.claude/settings.json`（本次会话工具生成的本地设置）—— 建议**不提交**，由人决定是否保留在本地。
- 随后 `git commit` + `git push`（**链环不做**）。

### 5.2 活台账 move 腾位

- `docs/relay.json` → 建议 `docs/relay/ledger-moved-2026-12-14-phase187c44chain.json`（**move 不是 copy**，否则下一链 `start-relay.ps1` exit 3）。本仓既有先例：`ledger-moved-2026-12-11-phase186c43chain.json` 等。

### 5.3 仍开放（本链写集外，继续登记）

1. **上游 `agentask-relay` B45 commit + push**（另一仓，链环无权写）：F4 `stage_session_id` 重绑 + doctor `stage_session_mismatch` 已写完**未 commit**。
2. **R-01 UI-ready fail-closed 故障注入验证**（plan §7.2）：`tools/suites/phase100-e2e.cjs:79-88` 就绪门与 fail-closed 分支**确在**（产品码零改动），从未故障注入。
3. **仓外仍在盘的引用清单**（plan §7.4，只登记不改）：真实业务/客户文档一律不入仓。
4. **D-1 `docs/AGENT-RELAY.md` 节数偏差**：本仓 14 节 vs 上游 18 节（15 在飞台账 / 16 看门狗 + doctor 终态豁免 / 17 复跑预算 + 模型 id 单一真源 / 18 会话身份重绑）。协议件按红线**只读**，上游装置的提示文本会指向本仓不存在的节号 ⇒ 需人工裁决（要么升协议件，要么在装置侧加说明）。

---

## §6 偏离登记

| 编号 | 偏离 | 说明 | 处置 |
|---|---|---|---|
| D-16 | README 新节号用 **5.193** | 计划文（目标句 · 环 4 描述 · §2 环 4）三处都写「新 `## 5.193` 节」；本仓 README 此前只有 §5.190 / §5.191（C43 的 2026-12-11 收尾折进 §5.191 与 §8），**没有 §5.192** | 按计划文原样落 5.193，编号缺口如实登记，不擅自改成 5.192 造成与计划文不符 |
| D-17 | 环 4 同样**未跑全量 L1** | 本链零产品码改动（`electron/` `src/` `resources/` `electron/preload` 未碰，MCP 恒 27），受影响族为空，无族可与 `docs/relay/l1-baseline-c43.md` 对比 | §1 与本件两处显式声明，不冒充「已跑全量且全绿」 |
| D-18 | 末环「先 `append_stage` 再 `stage_done`」不能照字面执行 | 环 3 的那一笔 patch 已把 **stage 4 记录** append 进台账（`stages[3] = id 4, status=pending`），此时再 `append_stage id=4` 会被闸门判 `append_stage_duplicate_id`（exit 3） | 第一笔 patch 改为**同性质的 append-only 意图**（`notes_append` × 5 + `ledger_docs_append` × 3），第二笔关 stage 4 并写终态；两笔 patch 的语义与「两笔台账 patch」一致，未绕过闸门 |
| D-19 | 门禁复跑改用单脚本串行跑完 | 11 项逐条单跑会占用过多工具调用；串行（不并发）跑完 11 项，原始输出落盘 `C:/Temp/ecclaw-verify/c44-stage4-gates.txt` | 串行避免自测负载互相干扰（C43 首跑 214/1 即并发负载所致）；仓内零临时产物 |

（沿用环 1 的 D-1–D-5、环 2 的 D-6–D-11、环 3 的 D-12–D-15，详见 `docs/relay/stage-1-c44-inventory.md` / `stage-2-c44-inventory.md` / `stage-3-c44-inventory.md`。）

---

## §7 诚实声明

1. 本件所有门禁数字均为**本环终端实测**（原始输出 `C:/Temp/ecclaw-verify/c44-stage4-gates.txt`，run_at `2026-12-14T16:37:53`），无推导、无占位、无伪造。
2. **环 3 与环 4 均未跑全量 L1**；沿用 C43 绿基线（110 套 / PASS 3418 / FAIL 0 / SKIP 5，sha `b37f0cef…71d2`）⇒ 不得宣称本链「无回归」或「全量绿」。
3. 「与上游逐字节一致」= 与上游**当前工作区**字节一致，**不是**与上游某个 tag 一致（D-15）。
4. 链内**零 git 写**；零新增依赖；MCP 工具面恒 **27**；9223 全程未碰（只读探测，结果 0）；`AGENTS.md` / `CLAUDE.md` / `docs/RELAY-ADAPTATION.md` 的**语义**一字未改；家规三件字节未动；未删任何既有文件与夹具；5 个链前遗留 untracked 未提交未删；未跑 `install-relay.ps1`；上游仓库未碰；临时产物只落 `C:/Temp/ecclaw-verify/`。
5. 链终态为 `done`（四环全 done、`blocked_on=[]`），**不是**把未全绿写成全绿：本链门禁确实全绿，而全量 L1 从未在本链跑过 —— 两者都写在这里。

---

## §8 QUOTA RULING（逐字随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

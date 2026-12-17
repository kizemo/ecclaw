# C50 环 3 · 验证 · 取证 · 门禁跑批（verification / evidence / gate）

> 链：`relay-chain-20261217-150519` · 环：`relay-03of04` · 阶段：3 · 时间：2026-12-17 15:26 起
> 计划真源：`docs/plan-relay-c50.md`（§4 判据表 · §7 目标确认 B33 · §8 产物名权威表）
> 上一环产物：`docs/relay/stage-2-c50-inventory.md`（选型落地 · B2 三载体 · §6 环 3 口令）
> 本环产物：本文件。**本环零 git 写、零产品码改动、零装置字节改动**（`docs/relay/*.ps1` 一个字节未动）。

---

## 0. 结论（判据一览）

| 判据 | 判据式 | 本环结论 | 依据 |
|---|---|---|---|
| **C1** attempt 在回合结束时闭合 | 该阶段 attempt `state=finished` 且 `ended_at` 落盘 | ✅ **成立（链内实证）** | 环 2 自闭合：15:26:08 `SPAWN_INFLIGHT_RECORDED … state=finished` · `RECORD_EXIT=0` · 随即 `SPAWN_INFLIGHT none stage=2` `CHECK_EXIT=0` ⇒ **stage 在内链回卷之前即释放**（证据 §1.1） |
| **C2** 下一环 claim exit 0 | `SPAWN_INFLIGHT_CLAIMED` 且 exit 0 | ✅ **成立（链内实证）** | 环 3 的 attempt `a-20261217-152625-b1f2b764` 于 **15:26:24.8** 建成（stage=3 · pid=799688 · driver_pid=839492）⇒ claim 通过；若 claim 非 0，驱动会打印 `FAIL reason=stage_already_spawned` 并 `exit 3`（`relay-spawn.ps1:591-601`），而环 3 正常起跑（证据 §1.2） |
| **C3** attempt 仍记双 pid | `pid>0` 且 `driver_pid>0`，指向活进程 | ✅ **成立** | 本环 attempt：`pid=799688`（`claude-sidecar-x86_64-pc-windows-msvc` · 15:26:29 起）· `driver_pid=839492`（`pwsh` · 15:26:21 起）—— `Get-Process` 实测**均在**（证据 §1.3） |
| **C4** 死证据分支未回退 | 双 pid 皆亡 ⇒ 判 stale + 可自动接管 | ✅ **成立** | 本链**零装置字节改动**（`git status` 无 `docs/relay/*.ps1` 条目）⇒ 死证据路径天然未动；并由门禁自测 E14 组正面复核（证据 §1.4） |
| **C5** 链尾无残留 | 四阶段在飞全 `none`、链进程 0 | ⏳ **链收尾取样（当前：stage 1 仍被嵌套回卷占用，属预期）** | 取样点按计划 = **链收尾**；C49 铁律「判据必须在整链收尾后取样」。当前实测：stage 1 `SPAWN_REFUSED reason=stage_already_spawned`（attempt 仍 `starting`，因环 1 的 prompt 早于 B2 句）· stage 2 `none`（已释放）· stage 3 本环交棒时闭合（证据 §1.5） |
| **C6** 门禁四表一致 | guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `checks=12` | ✅ **四表全绿** | 实测输出见 §2 |
| **C7** L1 与起链快照等值 | 断言总数 **3512** 等值 · 无新增红套件 · 唯一红套件 phase3m-e2e.cjs（23）记为链外既有红 | ✅ **成立** | 本环全量跑批实测 112 套 / **3512** 条断言（3484 PASS + 23 FAIL + 5 SKIP）· 红套件仍**仅** `phase3m-e2e.cjs`（23 条，夹具日期炸弹，链外既有红）· **无新增红套件**（证据 §3） |
| **C8** 链内零 git 写 | `git status` 相对起链快照无新增 tracked 改动 | ⏳ **环 4 收尾取样（本环已留基线）** | 本环实测 tracked 改动 = `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md`（环 2 的跨链载体，**append-only**）· `docs/plan-relay-c50.md`（起链前的 B33 追加）⇒ 与环 2 §4.1 登记的偏差一致，**口径待人工裁决**（证据 §4） |

---

## 1. 判据取证（逐条 · 带出处）

### 1.1 C1 · 回合结束闭合（本链第一次真正跑通 B2）

**证据文件**：`C:\Temp\c50-stage2-evidence\stage2-turn-end.txt`（仓外，环 2 收尾时实测落盘）。

```
timestamp=2026-12-17T15:26:08.0540606+08:00
session_id=e6b41b45-d50f-4387-8fbb-d1b8a50a66b5
--- step 1: inflight-record -SessionId <own> -State finished (B2 close of own attempt)
SPAWN_INFLIGHT_RECORDED attempt=a-20261217-151559-325b3208 stage=2 state=finished pid=584672
RECORD_EXIT=0
--- step 2: inflight-check -Stage 2 (expect SPAWN_INFLIGHT none, exit 0)
SPAWN_INFLIGHT none stage=2 sid= path=F:\soft\00selfmade\ecclaw\docs\relay\.spawn-inflight.json
CHECK_EXIT=0
```

**为什么这条是「回合结束」而不是「进程退出」**：环 2 的 sidecar 在 15:26:08 **仍活着**（它随后才在 15:26:24 起环 3，整条内链更晚才回卷），
驱动侧的「子进程退出即收工」路径（`relay-spawn.ps1:267` WaitForExit → `:1062` Close-Attempt）当时**根本不可能触发**。
⇒ 15:26:08 的闭合只可能来自**模型自己执行的 `inflight-record -State finished`**（B2）。

**落盘核对**（`docs/relay/.spawn-inflight.json`）：`a-20261217-151559-325b3208` → `state=finished` · `ended_at=2026-12-17T15:26:09.8335081+08:00` ·
`ended_by=e6b41b45-…`（= 本环会话 id ⇒ 模型侧写入的签名）· `pid=584672` · `driver_pid=584796`。

### 1.2 C2 · 下一环 claim exit 0

- **claim 的效果证据**：`.spawn-inflight.json` 内 `a-20261217-152625-b1f2b764`：`stage=3` · `session_id=97d984e5-…`（本环）·
  `started_at=2026-12-17T15:26:24.8041806+08:00` · `pid=799688` · `driver_pid=839492` —— **attempt 只有 claim 成功才会被创建**。
- **时序**：环 2 的 attempt 闭合于 **15:26:09.83** → 环 3 的 claim 发生于 **15:26:24.80**（**晚 15 秒**）⇒ claim 时 stage 2 已是终态、**不构成阻塞**。
- **反向排除**（为什么「没看到 `SPAWN_INFLIGHT_CLAIMED` 那行」不构成疑点）：该行由驱动的 `Say` 打到**驱动自己的 stdout**
  （`relay-spawn.ps1:588`），即环 2 会话的 Bash 输出，**不进** `docs/relay/relay-spawn-output/<sid>.txt`（该文件由驱动在收尾时以
  `WriteAllText` 覆写，`relay-spawn.ps1:1008-1012`）。若 claim 失败，驱动会打印 `FAIL reason=stage_already_spawned` 并 `exit 3`
  （`:591-601`），**环 3 不会起跑**；事实是环 3 正在跑 ⇒ **claim exit 0**。
- **对 C49 根因的意义**：C49 的阻塞形态是「上一链 attempt 在下一链起第一环之前仍占着 stage ⇒ exit 5」。本链实测：
  **交棒前自闭合 ⇒ stage 当场释放 ⇒ 下一环 claim 不受阻**。跨链形态（下一条链首环 claim stage 1）**本链无法自证**，留作链外开放项（§5.1）。

### 1.3 C3 · 双 pid 仍记且指向活进程

本环 attempt（`.spawn-inflight.json`）：`pid=799688` · `driver_pid=839492`。
`Get-Process -Id 799688,839492` 实测：

| pid | 进程名 | 启动时间 |
|---|---|---|
| 799688 | `claude-sidecar-x86_64-pc-windows-msvc` | 2026/12/17 15:26:29 |
| 839492 | `pwsh` | 2026/12/17 15:26:21 |

⇒ **双 pid 均在**。本环**未改动任何写入该字段的代码路径**（`docs/relay/*.ps1` 零改动）。

### 1.4 C4 · 死证据分支未回退

- **代码级**：本链 `git status --porcelain` 中**无 `docs/relay/*.ps1` 条目** ⇒ 判活/死证据/自动接管三条路径**字节未动**。
- **自测级**：`node tools/relay-capture-encoding-selftest.cjs` 的 E14 组正面复核了同一批装置能力，逐条 PASS：
  「闸门接受驱动 pid（-DriverPid）并写进 attempt 记录」·「闸门有死证据判据（运行时进程与驱动都没了）」·
  「死证据检查排在年龄规则之前」·「闸门在硬证据下自动接管该阶段并留痕」·「驱动把运行时 pid 与驱动 pid 一起写进 attempt」。
- **行为级**（环 2 已做，本环复核记录未被破坏）：隔离探针 `C:\Temp\c50-probe\probe.ps1`（复制件，未碰仓内 `.spawn-inflight.json`）
  ⇒ `inflight-check` 判 stale（exit 3，`reason=runtime_and_driver_processes_gone`）→ `inflight-claim` 自动接管
  （`SPAWN_INFLIGHT_AUTO_CLEARED` + `SPAWN_INFLIGHT_CLAIMED`，exit 0）→ 回读 `state=cleared` · `ended_by=gate:auto-clear:…`。
- **历史旁证**：`.spawn-inflight.json` 内既有 `ended_by=gate:auto-clear:runtime_and_driver_processes_gone` 的记录（如
  `a-20261217-000134-3652181e`）⇒ 该分支在本机真实跑过，不是纸面能力。

### 1.5 C5 · 链尾无残留（**链收尾取样点**，本环只做中间态登记）

本环实测（`relay-lock.ps1 -Action inflight-check`）：

| stage | 实测 | 说明 |
|---|---|---|
| 1 | `SPAWN_REFUSED reason=stage_already_spawned stage=1 sid=9c603678… pid=403880 attempt=a-20261217-150748-af1be8e7 state=starting` | **仍被占用 —— 属预期**：环 1 的 prompt 生成于 B2 句落地**之前**，环 1 没有自闭合手段；它的 attempt 只能等**整条内链回卷**后由驱动收工闭合 |
| 2 | `SPAWN_INFLIGHT none stage=2`（exit 0） | ✅ **B2 的直接效果**：环 2 交棒前自闭合 ⇒ 内链还没跑完，stage 2 已空 |
| 3 | 本环交棒时 `inflight-record -State finished` 闭合 | 本环收尾动作（见 §6） |
| 4 | 未起（环 4 才占） | — |

⇒ **C5 的最终判据必须等整链收尾后取样**（C49 铁律：链是嵌套的，环内量不到链尾状态）。本环只登记中间态，
由**环 4 收官**或人工在链收尾后复核「四阶段在飞全 `none` + 链进程 0」。

---

## 2. 门禁四表（C6）

| 表 | 命令 | 判据 | 实测 |
|---|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | 46/46 | `=== relay-chain-guard selftest: PASS 46 / 46` ✅ |
| capture | `node tools/relay-capture-encoding-selftest.cjs` | 237/0 | `=== 自测结果：PASS 237 / FAIL 0` ✅ |
| ps-decode | `node tools/ps-decode-selftest.cjs` | 35/0 | `=== 自测结果：PASS 35 / FAIL 0` ✅ |
| wiring | `node tools/relay-wiring-check.cjs` | `checks=12` | `WIRING_CHECK action=ok checks=12` ✅ |

（把 `docs/relay/next-relay-prompt.txt` 改写为 stage-4 版**之后复跑**一次 wiring，仍为 `checks=12` ⇒ 末环 completion 规则句未破坏接线；`render_mismatch` 未触发。）

wiring 的 12 项里含 **B2 句在位** 与 **prompt 内命令与 `docs/relay/relay-runtime.json` 的 `spawn_command` 逐字一致**（`render_mismatch` 类判红未触发）。

---

## 3. C7 · L1 与起链快照等值（本环全量跑批）

- **快照口径**（起链快照 = C49 收尾会话 A9 补跑，`docs/relay/l1-c49-a9-evidence.md`）：**112 套 / 3484 PASS / 23 FAIL / 5 SKIP**
  ⇒ 断言总数 **3512**（3484+23+5）；唯一红套件 `phase3m-e2e.cjs`（23 条），根因 = 夹具写死 `2026-09-18` 被宿主「按文件名日期」的 90 天归档策略删除
  ⇒ **链外既有红**，处置不在 C50。
- **本环跑法**（与 A9 同口径）：`pnpm -s run build`（✅ 通过）→ `pnpm -s run typecheck`（✅ 通过）→ `node tools/run-gui-suites.cjs`（**全量，无筛选**）。
- **本环实测**：**112 套 / 3484 PASS / 23 FAIL / 5 SKIP（1 个套件有红）** ⇒ 断言总数 **3512**，与快照**逐项等值**。
- **红套件明细**：仍**只有** `phase3m-e2e.cjs`（PASS=46 / FAIL=23）⇒ **无新增红套件**；红点数量与归因与快照一致（夹具日期炸弹，**非产品回归**，且本链产品码零改动）。
- **跑批目录**：`C:\Temp\ecclaw-verify\runs\2026-12-17T07-31-40-738Z-147112`。
- **汇总口径（可复算）**：`gui-summary.txt` 共 116 行 = 112 条套件行 + 4 条 `===` 统计行；逐行正则 `^(\S+): PASS=(\d+) FAIL=(\d+) SKIP=(\d+)` 求和 ⇒ **SUITES=112 / PASS=3484 / FAIL=23 / SKIP=5 / TOTAL=3512**；`FAIL>0` 的套件数 = **1**（`phase3m-e2e.cjs` PASS=46 FAIL=23）。四段统计行全 0：`ZERO 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0`。

---

## 4. 写集与红线自查

| 项 | 状态 | 证据 |
|---|---|---|
| 只写允许写集 | ✅ | 本环只写：本产物 · `docs/relay/next-relay-prompt.txt`（推进用，**被 .gitignore 挡**：`docs/relay/next-relay-prompt*.txt`）· 台账（走闸门）· 台账 patch `docs/relay/patch-c50-stage3*.json`（被 .gitignore 挡） |
| `docs\relay\*.ps1` 未碰 | ✅ | `git status --porcelain --untracked-files=all` 中**无** `docs/relay/*.ps1` 条目 |
| 零 git 操作 | ✅ | 未 commit / push / tag / stash / checkout（只读 `git status` / `git ls-files` / `git check-ignore`） |
| 产品码零改动 | ✅ | tracked 改动只有三份 `docs/*.md`（§0-C8 行）；`electron/` `src/` `tools/` `resources/` 无新增 tracked 改动 |
| 历史归档件不动 | ✅ | `docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）一字未碰 |
| 链内零提问 | ✅ | 本环未向用户提问；新歧义一律写 §5 交人工 |
| 产物名按权威表 | ✅ | 本环 `stage-3-c50-inventory.md`；下一环 `stage-4-c50-inventory.md` |
| 禁批量 git 命令 | ✅ | 未用 `git add -A` / `git add .` |
| 台账 patch 分两笔 | ✅ | 承环 2 §4.6：(A) 仅 `append_stage` → (B) `stage_done` + `bump_current_stage` + `next_session_id` + `notes_append`（同笔会被 `stage_not_found` 拒） |

### 4.1 C8 的 tracked 改动清单（交环 4 / 人工裁决用）

`git status --porcelain --untracked-files=all`（本环实测）：

```
 M docs/AGENT-RELAY.md        ← 环 2 追加 §15（跨链持久载体）
 M docs/RELAY-ADAPTATION.md   ← 环 2 追加 §14（项目裁决登记）
 M docs/plan-relay-c50.md     ← 起链**前** B33 目标确认追加（人工/激活会话）
?? docs/relay.json            ← 活台账（未跟踪）
?? docs/relay/stage-1-c50-inventory.md
?? docs/relay/stage-2-c50-inventory.md
?? launch-ecclaw.vbs          ← 链外既有未跟踪件
?? resources/mcp/canvas-server.mjs  ← 链外既有未跟踪件
?? src/logo_ec.psd            ← 链外既有未跟踪件
```

⇒ **tracked 改动仅 3 份文档，全部 append-only，全部是 C50 目标本身的载体**；**零 git 操作**。字面口径「无新增 tracked 改动」按 §0-C8 行仍不成立（承环 2 §4.1，待人工裁决）。

---

## 5. 偏差与开放项（交人工 · 链内不提问）

### 5.1 跨链形态不可自证（开放项）

C50 目标里的「**下一链第一环** `inflight-claim` 能 exit 0」需要**下一条链**起链才能验证。本链只能证明链内形态
（环 2 交棒前自闭合 ⇒ stage 2 当场释放 ⇒ 环 3 claim 通过）。跨链可达性依赖 `docs/AGENT-RELAY.md` §15 被**任何链的首环**读到
⇒ 需 C51 起链后由人工或后续链复核。

### 5.2 启动器文案未对齐（承环 2 §4.2 · 需写集豁免）

`docs/relay/start-relay.ps1` 的 CLI 分支 completion rule 仍是旧文案 ⇒ 下一条链的首环 prompt 不自带 B2 句，靠 §15 兜底。
**本链未实施**（`docs\relay\*.ps1` 属禁止触碰清单）。

### 5.3 装置观察（登记，不改）：spawn 输出头的 stage 取值

`relay-spawn.ps1:956` 的输出文件头写的是脚本参数 `$Stage`（本次为 **0**），而 claim 用的是解析后的 `$resolvedStage`（本次为 **3**）。
⇒ `docs/relay/relay-spawn-output/<sid>.txt` 首行会显示 `stage=0`，而台账 attempt 记录是 `stage=3`。
**不影响任何判据**（claim 的 stage 由 attempt 记录为准），但**读证据时容易误读** ⇒ 登记为人工可选项（改装置需写集豁免）。

### 5.4 额度状态（登记给环 4）

本环开跑时 MiniMax Token Plan 额度块已用 **93%**（块结束 20:00）。按环 2 §4.5 的口径：**遇 429 用既有配方**
（判 failed → prompt 头改回本阶段 → 显式 `-SessionId` → **先 acquire 再 spawn**），**不据此停链**。

---

## 6. 三档标注

- **已验证（链内实证）**：C1（环 2 自闭合，落盘 `state=finished` + `ended_at`，且 `inflight-check` 立即 `none`）·
  C2（环 3 claim 通过：attempt 建成 + 无 `stage_already_spawned` 拒绝 + 驱动继续起跑）· C3（双 pid 活进程实测）·
  C4（装置零改动 + E14 自测正面复核 + 历史 `gate:auto-clear` 记录）· C6（门禁四表 46/46 · 237/0 · 35/0 · checks=12）·
  C7（112 套 / 3512 断言 / 唯一红套件 phase3m-e2e.cjs 23 条 / 无新增红套件）·
  §2.1 写集与红线自查（零 git 写 / 零产品码 / 零装置字节）· §4.1 C8 tracked 改动清单。
- **推断（真链端到端待验）**：跨链首环 claim 形态（§5.1）· §15 在下一条链首环的遵从度 · R3 的驱动侧二次覆盖（仅影响时间戳，不影响释放）。
- **未验证（且本链不取证）**：`--output-format stream-json` 是否被 sidecar 支持（既不采用 A'，故不取证）·
  启动器文案对齐（需豁免）· 驱动侧「已闭合则跳过」守卫（R3 变体）。

---

## 7. 环 4 必做（口令）

1. 读 `docs/relay.json`（`status=running` · `current_stage=4` · `max_stages=4`）与本文件。
2. **收尾取样**：链收尾后复核 **C5**（四阶段在飞全 `none`、链进程 0）——按 C49 铁律**必须在整链收尾后取样**；
   同时看环 1 的 attempt `a-20261217-150748-af1be8e7` 是否已由驱动收工闭合（`state=finished`）。
3. **C8 收口**：用 §4.1 的清单与起链快照比对，**字面口径与原意口径并列登记**，不要掩盖（承环 2 §4.1 的裁决请求）。
4. **链尾台账**：所有阶段 done ⇒ `status=done`（`current_stage > max_stages` 是完成信号，不是故障）；若 `blocked_on` 有未结项 ⇒ `status=blocked`。
   台账 patch **分两笔**（先 `append_stage` 若需新增阶段行，再 `stage_done` + `bump_current_stage` + 其余意图）。
5. **本链是最后一环** ⇒ **不要**再复制 prompt、**不要**起下一环；保留 completion rule 那行（含 `then start the next link with` 字样，删了会挂 wiring 检查），
   并把「起下一环」那段标记为**不执行**；收尾时用 `relay-lock.ps1 -Action release -SessionId <本环 id>` 释放锁。
6. **交接人工的开放项**（逐条，如实转述）：§5.1 跨链形态待 C51 复核 · §5.2 启动器文案需写集豁免 · §5.3 装置 stage 取值观察 ·
   §4.1 / 环 2 §4.1 的 **C8 口径裁决** · 环 2 §4.6 的**台账配方文案裁决** · phase3m 夹具日期炸弹（链外既有红，处置不在 C50）。

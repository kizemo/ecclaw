# C35 环 3 产物：实测对拍（假仓端到端实证 + 门禁全绿）

- 链：`relay-chain-20261206-151306` · 环 `relay-03of04` · session `8bb2ec6b-8418-4827-8e1c-4664c71988f4`
- 链标签 `[1206-1513]` · 工作区 `F:/soft/00selfmade/ecclaw`
- 本环职责（STAGE PLAN 第 3 项）：**只测量、不改代码**——假仓端到端实证 + 全部门禁实测
- 本环写集：`docs/relay/stage-3-inventory.md`、`docs/relay/stage-3-c34-inventory.md`、`docs/relay/c35-stage3-append.json`、`docs/relay/c35-stage3-done.json`、`docs/relay/next-relay-prompt.txt`
- 被测对象：`tools/relay-supervisor.cjs`（环 2 交付，本环**未改动一个字节**）
- 契约来源：`docs/relay/stage-1-inventory.md` §2（supervisor 契约裁定）——本环是它的**运行时**证明，不是纸面复核
- 结论：**契约在运行时逐条成立；门禁全绿；真仓链锁全程只读且 sha256 未变。**

## 0. 开工校验（本环开工时实测）

| 项 | 实测值 |
|---|---|
| `docs/relay.json` | `status=running` `current_stage=3` `max_stages=4` `stages=3`（1:done,2:done,3:pending）`next_session_id=8bb2ec6b-…`（= 本环 session） |
| 台账 sha256（环 1/环 2 两笔 patch 落地后） | `B6CA1D9CB3B2335C88845DC2976D626B53EC4952D73B87AC6136A06E88C2A220` |
| 链锁 holder | `8bb2ec6b-8418-4827-8e1c-4664c71988f4`（本环） |
| 真仓链锁 sha256（开工基线 · renew 之后，见 §1.5 说明） | `6C2D9494962028FD03AE32607D5DFC97CEA3BDD59C6441C37E81A84353ED5B71` |
| 台账 append_stage（环 3） | 已提交，`stages 2->3`、`current_stage 3->3`，`before=840614B9… after=B6CA1D9C…` |

**零改动确认**：本环没有改动产品码、工具码（含被测的 `tools/relay-supervisor.cjs`）、驱动（`docs/relay/relay-spawn.ps1`）、锁脚本（`docs/relay/relay-lock.ps1`）、台账脚本（`docs/relay/relay-ledger.ps1`）、启动器（`docs/relay/start-relay.ps1`）、消费方（`tools/relay-lock-recover.cjs`）与 `docs/RELAY-ADAPTATION.md`——一个字节都没动，全部只读使用。

## 1. 假仓端到端实证（契约的运行时证明）

### 1.1 假仓构造与隔离（`C:/Temp/c35-stage3-e2e/`，全部保留不删）

| 文件 | sha256 | 与仓内原件 |
|---|---|---|
| `repo-a/docs/relay/relay-spawn.ps1` | `EBA96A80882B23F5703A2D8DD339BD3A3781E4225DFBD6487F31B21225523507` | 与 `docs/relay/relay-spawn.ps1` **逐字相同** |
| `repo-a/docs/relay/relay-lock.ps1` | `E6720164D93E2027E96A6441466547F330986D8D9C7E815F51F0EC0318EE77F4` | 与 `docs/relay/relay-lock.ps1` **逐字相同** |
| `repo-b/docs/relay/relay-lock.ps1` | `E6720164D93E2027E96A6441466547F330986D8D9C7E815F51F0EC0318EE77F4` | 与 `docs/relay/relay-lock.ps1` **逐字相同** |

- `repo-a/docs/relay.json`：假台账，`status=running`、`current_stage=3`、`next_session_id=11111111-2222-4333-8444-555555555555`。
- `repo-a/prompt.txt`：55 字符（驱动 stdout 实测 `chars=55`）。
- `repo-b/docs/relay/fake-driver.ps1`：负例用自造驱动（自带 `RUN` 计数日志，输出可精确控制），**不参与**正例路径。
- `bin/claude.exe`：**假运行时**（源码 `src/FakeClaude.cs`，用 `C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe` 编译），打印 `FAKE_CLAUDE_RAN argc=N` + `{"session_id":"…","fake":true}`，退出 0。

**为什么必须有假运行时**：本机真实 `claude` CLI 位于 `C:\Users\Duanyi\.local\bin\claude.exe`，若不遮挡，假仓正例第 2 步会**真的拉起一个真实 Claude 会话**（起会话、烧 token、可能连网）。把假 `claude.exe` 前置到 PATH ⇒ 真实 CLI **一次都不会被调用**，端到端实证成为纯本地、无副作用的测量。证据：第 2 步驱动产出的 `relay-spawn-output/11111111-….txt` 内容为 `FAKE_CLAUDE_RAN argc=14`（假二进制自证），而不是真实 CLI 的回包。

**隔离机制（读源码确认，非推测）**：驱动用 `Join-Path $PSScriptRoot 'relay-lock.ps1'` 找锁脚本、用 `Join-Path $PSScriptRoot '.relay.lock'` 找链锁文件；锁脚本的 `$repoRoot` 由 `PSScriptRoot/../..` 解析。假仓副本 ⇒ 假仓链锁落在 `repo-a/docs/relay/.relay.lock`，**真仓链锁路径完全不在触及范围内**。

### 1.2 第 1 步：假仓直跑真驱动 ⇒ exit 3 + 恰好一行 hint + **不生成**假锁

命令：`pwsh -NoProfile -ExecutionPolicy Bypass -File C:/Temp/c35-stage3-e2e/run-driver.ps1`（内调假仓驱动，参数 `-Runtime claude-code -PromptFile <假仓>/prompt.txt -WorkspaceDir <假仓> -Execute -AdoptLock`）

stdout 逐字（`run1.stdout.txt`）：

```
SPAWN_LEDGER status=running path=C:\Temp\c35-stage3-e2e\repo-a\docs\relay.json
SPAWN_RUNTIME runtime=claude-code
SPAWN_COMMAND claude --output-format json --session-id 11111111-2222-4333-8444-555555555555 --add-dir C:\Temp\c35-stage3-e2e\repo-a --permission-mode bypassPermissions --allowedTools Bash,Read,Write,Edit,Glob,Grep --settings C:\Temp\c35-stage3-e2e\repo-a\docs\relay\relay-settings.json -p <prompt from file>
SPAWN_PROMPT_FILE file=C:\Temp\c35-stage3-e2e\repo-a\prompt.txt chars=55
SPAWN_WORKSPACE dir=C:\Temp\c35-stage3-e2e\repo-a
SPAWN_SESSION_ID id=11111111-2222-4333-8444-555555555555 source=ledger
SPAWN_SETTINGS_JSON {"autoQuestion":{"enabled":false},"defaultMode":"bypassPermissions","permissions":{"defaultMode":"bypassPermissions","allow":["Bash","Bash(pwsh:*)","Bash(powershell:*)","Read","Write","Edit","Glob","Grep"]}}
SPAWN_SETTINGS_FILE path=C:\Temp\c35-stage3-e2e\repo-a\docs\relay\relay-settings.json bytes=207
SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>
SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>
FAIL reason=lock_prespawn_failed exit=6
SPAWN_OUTPUT SPAWN_REFUSED reason=missing_session
```

断言逐条成立：

| 断言 | 实测 |
|---|---|
| 退出码 = **3** | `DRIVER_EXITCODE=3` |
| 自由文本提示行 `SPAWN_HINT` 恰好 1 行 | `FREETEXT_HINT_LINES=1` |
| 机器可读提示行 `SPAWN_HINT_V1` 恰好 1 行 | `HINT_V_LINES=1` |
| V1 行逐字等于 canonical 形状 | ✅（与 `stage-1-inventory.md` §2.4 C2 判据同形） |
| 假仓 `.relay.lock` **未生成** | `LOCK_EXISTS=False` |

⇒ **C29 铁律在运行时复验成立**：链锁 FREE 时驱动**不编造身份**（`SPAWN_SESSION_ID id=… source=ledger` 只是回显台账里的 id，不是自造 holder）、**不自行 acquire**、**不生成链锁**，而是交出一行提示 + exit 3，把决定权交给 supervisor。

### 1.3 第 2 步：supervisor 正例 ⇒ `recovered` + 恰好重跑 1 次

命令（`run-supervisor.ps1 -Mode positive`）：

```
node tools/relay-supervisor.cjs
  --spawn-script C:/Temp/c35-stage3-e2e/repo-a/docs/relay/relay-spawn.ps1
  --lock-script  C:/Temp/c35-stage3-e2e/repo-a/docs/relay/relay-lock.ps1
  --ledger        C:/Temp/c35-stage3-e2e/repo-a/docs/relay.json
  -- -Runtime claude-code -PromptFile C:/Temp/c35-stage3-e2e/repo-a/prompt.txt
     -WorkspaceDir C:/Temp/c35-stage3-e2e/repo-a -Execute -AdoptLock
```

**结论行逐字**（stderr，`sup1.stderr.txt`）：

```
SUPERVISOR_DECISION action=recovered reason=consumer_acquired exit=0 reruns=1 consumer_acquired=true consumer_exit=0
```

⇒ 契约 §2.4 的 C1∧C2∧C3 三条同时成立 ⇒ 动作成立；`reruns=1`（硬上限 1 次，无循环、无二次重跑）；`consumer_exit=0` 且 `consumer_acquired=true`。

**转发的 stdout 是第二次驱动运行**（`sup1.stdout.txt` 逐字）：

```
SPAWN_LEDGER status=running path=C:\Temp\c35-stage3-e2e\repo-a\docs\relay.json
SPAWN_RUNTIME runtime=claude-code
SPAWN_COMMAND claude --output-format json --session-id 11111111-2222-4333-8444-555555555555 --add-dir C:\Temp\c35-stage3-e2e\repo-a --permission-mode bypassPermissions --allowedTools Bash,Read,Write,Edit,Glob,Grep --settings C:\Temp\c35-stage3-e2e\repo-a\docs\relay\relay-settings.json -p <prompt from file>
SPAWN_PROMPT_FILE file=C:\Temp\c35-stage3-e2e\repo-a\prompt.txt chars=55
SPAWN_WORKSPACE dir=C:\Temp\c35-stage3-e2e\repo-a
SPAWN_SESSION_ID id=11111111-2222-4333-8444-555555555555 source=ledger
SPAWN_SETTINGS_JSON {"autoQuestion":{"enabled":false},"defaultMode":"bypassPermissions","permissions":{"defaultMode":"bypassPermissions","allow":["Bash","Bash(pwsh:*)","Bash(powershell:*)","Read","Write","Edit","Glob","Grep"]}}
SPAWN_SETTINGS_FILE path=C:\Temp\c35-stage3-e2e\repo-a\docs\relay\relay-settings.json bytes=207
LOCK_ADOPTED holder=11111111-2222-4333-8444-555555555555 prev_holder=11111111-2222-4333-8444-555555555555 stage=3 nonce=a74fa346505142aa
SPAWN_LOCK_PRE_ADOPTED session_id=11111111-2222-4333-8444-555555555555 nonce=a74fa346505142aa
SPAWN_OUTPUT_FILE path=C:\Temp\c35-stage3-e2e\repo-a\docs\relay\relay-spawn-output\11111111-2222-4333-8444-555555555555.txt bytes=89
SPAWN_LOCK_ADOPTED session_id=11111111-2222-4333-8444-555555555555 mode=pre
RELAY_SPAWN_OK runtime=claude-code session_id=11111111-2222-4333-8444-555555555555
```

断言逐条成立：

- 转发内容**无** `FAIL reason=lock_prespawn_failed`（第一次驱动有、第二次没有）⇒ 消费方 acquire 之后 prespawn 这一关被解开。
- 转发内容**无任何** `SPAWN_HINT` / `SPAWN_HINT_V1` 行（链锁已存在 ⇒ 驱动不再走 FREE 分支）。
- 结尾是 `RELAY_SPAWN_OK runtime=claude-code session_id=11111111-…`，**退出码 0** ⇒ 第二次驱动跑通。
- `SPAWN_OUTPUT_FILE …/relay-spawn-output/11111111-….txt` 内容 = `FAKE_CLAUDE_RAN argc=14` + `{"session_id":"11111111-2222-4333-8444-555555555555","fake":true}` ⇒ **真实 CLI 一次都没被调用**。

**假仓链锁（第 2 步跑完后）逐字**：

```json
{
  "holder": "11111111-2222-4333-8444-555555555555",
  "prev_holder": "11111111-2222-4333-8444-555555555555",
  "stage": 3,
  "title": "relay-supervisor-stage-3",
  "acquired_at": "2026-12-06T15:54:10.9374094+08:00",
  "heartbeat_at": "2026-12-06T15:54:13.4960781+08:00",
  "ttl_seconds": 1800,
  "repo_root": "C:\\Temp\\c35-stage3-e2e\\repo-a"
}
```

| 断言 | 实测 |
|---|---|
| `holder` = 台账 `next_session_id` | `11111111-2222-4333-8444-555555555555` ✅ |
| `stage` = 台账 `current_stage` | `3` ✅ |
| `title` = 契约 §2.6 裁定 C 的**缺省形态**（无空白） | `relay-supervisor-stage-3` ✅ |
| `repo_root` 指向**假仓** | `C:\Temp\c35-stage3-e2e\repo-a` ✅ ⇒ acquire 落在假仓，**真仓链锁未被写入** |

### 1.4 第 3 步：负例三条（全部 fail-closed，逐条实测）

负例仓 `repo-b`，自造驱动 `fake-driver.ps1` 每次运行往 `sup-<tag>.runs.log` 追加一行 `RUN` ⇒ **驱动实际运行次数**可精确计数。

| # | 情形 | 结论行（stderr 逐字） | 驱动 stdout 转发 | 驱动运行次数 | 负例仓 `.relay.lock` |
|---|---|---|---|---|---|
| N1 | 无提示行 | `SUPERVISOR_DECISION action=passthrough reason=no_hint_line exit=3 reruns=0 consumer_acquired=false consumer_exit=-1` | `SPAWN_SESSION_ID id=00000000-…-aa source=synthetic` + `FAIL reason=synthetic_no_hint`，**原样** | **1** | **不存在** |
| N2 | 提示行 2 条 | `SUPERVISOR_DECISION action=refused reason=multiple_hint_lines exit=3 reruns=0 consumer_acquired=false consumer_exit=-1` | 2 条 `SPAWN_HINT_V1 …` + `FAIL reason=synthetic_two_hints`，**原样** | **1** | **不存在** |
| N3 | 消费方拒绝（reason 不符） | `SUPERVISOR_DECISION action=refused reason=consumer_rejected exit=3 reruns=0 consumer_acquired=false consumer_exit=3` | `SPAWN_HINT_V1 reason=synthetic_wrong_reason …` + `FAIL reason=synthetic_bad_reason`，**原样** | **1** | **不存在** |

三条负例逐条对应契约 §2.5 的 **F2 / F3 / F4**：

- **F2**（提示行 0 条 ⇒ `passthrough` / `no_hint_line`）：原样转发 + 退出码 3，不重跑、不 acquire。消费方**根本没被 spawn**（`consumer_exit=-1`）。
- **F3**（提示行 ≥2 条 ⇒ `refused` / `multiple_hint_lines`）：原样转发 + 退出码 3，不重跑、不 acquire。消费方根本没被 spawn。
- **F4**（消费方退出码 ≠ 0 ⇒ `refused` / `consumer_rejected`，`consumer_exit=3`）：消费方被 spawn 并以 3 拒绝 ⇒ 原样转发 + 退出码 3，不重跑、不 acquire。

⇒ 三条负例**都不重跑、都不 acquire、都不留锁**，与 fail-closed 判定表完全一致。

### 1.5 真仓链锁全程只读

| 时点 | 真仓 `docs/relay/.relay.lock` sha256 |
|---|---|
| 环首记录 | `6C2D9494962028FD03AE32607D5DFC97CEA3BDD59C6441C37E81A84353ED5B71` |
| 第 2 步正例跑完复核 | `6C2D9494962028FD03AE32607D5DFC97CEA3BDD59C6441C37E81A84353ED5B71` |
| 第 3 步三条负例跑完复核 | `6C2D9494962028FD03AE32607D5DFC97CEA3BDD59C6441C37E81A84353ED5B71` |
| 门禁跑批之后复核 | `6C2D9494962028FD03AE32607D5DFC97CEA3BDD59C6441C37E81A84353ED5B71` |
| **起环 4 转交锁之后**（环末，唯一一次变更） | 见 §7.1 第 5 条（按设计转交，如实记录） |

真仓链锁在本环**测量期**（§1.2–§3 全程）**只被读过 sha256 与内容**，从未被 acquire/adopt/release/write。唯一的写入动作是环末的 `-AdoptLock` 转交给环 4（设计中的转交，如实记录，不作掩饰）。

> **关于本环做过一次 `renew` 的如实说明**：本环开工时执行过一次 `-Action renew`（心跳续期，`LOCK_RENEWED … ttl_s=1800`）。读 `docs/relay/relay-lock.ps1:303-318` 确认：`renew` 会把 `heartbeat_at` 写成当前时间并重新落盘 ⇒ **它必然改变文件字节**。因此上表「开工基线」记录的是**该次 renew 之后**的 sha256；**renew 之前**的文件 sha256 本环**未取证**，不作任何断言。
>
> 因此本环的真仓链锁结论精确表述为：**开工基线（renew 之后）到测量期末，sha256 逐字未变（`6C2D9494…`）**，期间**没有**任何 acquire / adopt / release / 写操作；唯一的后续变更是环末按设计的锁转交（见 §7.1 第 5 条）。语义字段（`holder` / `stage` / `title` / `repo_root`）在测量期内亦未变。

## 2. 门禁全绿（本环逐项实测，一个数字一项）

| 门禁 | 命令 | 实测 | 判据 | 结论 |
|---|---|---|---|---|
| ps-decode 自测 | `node tools/ps-decode-selftest.cjs` | **PASS 35 / FAIL 0** | 35 / 0 | ✅ |
| 捕获编码自测（.ps1） | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **PASS 193 / FAIL 0** | ≥158 / 0（基线 C34） | ✅ |
| 捕获编码自测（.cjs） | `node tools/relay-capture-encoding-selftest.cjs` | **PASS 163 / FAIL 0** | ≥95 / 0（基线 C34） | ✅ |
| fixture guard 自测 | `node tools/fixture-guard.cjs --selftest` | **PASS 52 / FAIL 0** | 52 / 0 | ✅ |
| GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | **PASS 162 / FAIL 0** | 162 / 0 | ✅ |
| 回归差分器自测 | `node tools/regress-diff-selftest.cjs` | **PASS 185 / FAIL 0** | 185 / 0 | ✅ |
| 链守卫自测 | `node tools/relay-chain-guard.cjs --selftest` | **PASS 46 / 46** | 46 / 46 | ✅ |
| 类型检查 | `pnpm typecheck` | **RC 0** | RC 0 | ✅ |
| 构建 | `pnpm build` | **RC 0**（`✓ built in 247ms`） | RC 0 | ✅ |
| MCP 工具数 | `resources/mcp/host-server.mjs` 的 `TOOLS` | **27** | 27 | ✅ |
| 9223 端口 | `Get-NetTCPConnection -LocalPort 9223` | **LISTENERS_9223=0** | 0（全程不碰） | ✅ |

**捕获编码自测基线抬升说明**：`.ps1` 由 C34 的 158 抬到 **193**、`.cjs` 由 95 抬到 **163** —— 这是环 2 按契约**只增断言**新增的 supervisor 透传/拒绝用例（契约 §4 要求的四条：透传正例、消费方拒绝时不重跑、提示行不唯一时拒绝、stdin 与 `--driver-output` 两路输入一致）。**既有断言一条未改、一条未放宽**（判据取「≥」而非「==」）。

**没有跑全量 L1**：基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（本链不涉及 GUI 回归族，跑了也证明不了本环的东西；L1 属环 4 或人工收尾范围）。

## 3. 写集机检（relay-chain-guard）

```
node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 3 \
     --exempt-file C:/Temp/c35-stage3-e2e/exempt.txt
→ WRITESET_OK mode=cumulative stage=3 checked=15 exempt=8 ignored=0   (RC 0)
```

豁免清单（8 项）= 链前遗留的 5 个 untracked 文件（`electron/shared/clear-data.js`、`electron/shared/types.js`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`）+ 环 2 遗留草稿 `tools/.c35-e12-block.txt`（12650 B，15:39:34 创建）。

关于 `tools/.c35-e12-block.txt`：它是环 2 把 E12 断言块写进 `.cjs` 之前的**草稿副本**（E12 块已在 `tools/relay-capture-encoding-selftest.cjs` 内，grep 命中 2 处）。按「不删除」纪律，本环**既不提交也不删**，留待人工裁决（删或留）。

## 4. 本环验收判据（逐条已成立）

| 判据 | 成立 |
|---|---|
| 产品码 / 工具码 / 驱动 / 锁脚本 / 台账脚本 / 启动器 / 消费方 / `docs/RELAY-ADAPTATION.md` 零改动 | ✅ 本环只读使用 |
| 零 git 写（commit / push / tag / stash / checkout 一律不做） | ✅ |
| 未删任何文件（`C:/Temp` 全部证据目录 + 5 个链前 untracked + 环 2 草稿） | ✅ |
| 未改任何既有断言、未放宽任何断言 | ✅ |
| 假仓直跑真驱动 ⇒ exit 3 + 恰好一行 `SPAWN_HINT` + 恰好一行 `SPAWN_HINT_V1` + **不生成假锁** | ✅ §1.2 |
| supervisor 正例 ⇒ `action=recovered reason=consumer_acquired exit=0 reruns=1 consumer_acquired=true consumer_exit=0` | ✅ §1.3 |
| 转发 stdout = 第二次驱动运行，无 `lock_prespawn_failed`、无提示行、结尾 `RELAY_SPAWN_OK`、退出 0 | ✅ §1.3 |
| 假仓 `.relay.lock` 已生成，holder / stage=3 / title=`relay-supervisor-stage-3` / `repo_root` 指向假仓 | ✅ §1.3 |
| 负例 N1 ⇒ `passthrough` / `no_hint_line`，原样转发，1 次驱动，无锁 | ✅ §1.4 |
| 负例 N2 ⇒ `refused` / `multiple_hint_lines`，1 次驱动，无锁 | ✅ §1.4 |
| 负例 N3 ⇒ `refused` / `consumer_rejected consumer_exit=3`，1 次驱动，无锁 | ✅ §1.4 |
| 真仓链锁测量期全程只读、sha256 不变（`6C2D9494…`） | ✅ §1.5（开工基线取自唯一一次 renew 之后；环末转交锁时按设计变更一次，已如实记录） |
| 全部门禁绿（含 MCP 27、9223 = 0） | ✅ §2 |
| 写集机检 `WRITESET_OK` | ✅ §3 |
| C34 同名产物先复制后覆盖 | ✅ §5 |

## 5. C34 同名产物归档

- 覆盖前先 `Copy-Item docs/relay/stage-3-inventory.md docs/relay/stage-3-c34-inventory.md`。
- 双核 sha256：源 `5B8621B1AEDD07EA61A7AA922D8087566320F7C89590EFF169A3203841B52475` = 副本 `5B8621B1AEDD07EA61A7AA922D8087566320F7C89590EFF169A3203841B52475`。
- 双核 `git hash-object`：源 `3fea86dc5b950b7c272a4e90d1ecb844da7d3618` = 副本 `3fea86dc5b950b7c272a4e90d1ecb844da7d3618`。
- 副本保留；原件随后才被本环产物覆盖。

## 6. 诚实清单（本环**没做**的事，逐条列明）

1. **没有真的拉起真实运行时**：假仓第 2 步的运行时是**自造假 exe**（`FAKE_CLAUDE_RAN argc=14`）⇒ 真实 `claude` CLI **一次都没被调用**。这是刻意的隔离设计（避免误起真实会话），但也意味着「真实 CLI 被 supervisor 经驱动拉起」这一段**在本环没有**被证明。
2. **没有用 supervisor 起真仓环**：真仓的环仍由 `docs/relay/relay-spawn.ps1` 直接起（协议接线的文档改动在环 2 已落到 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md`，但**真机上的起环路径本环未走**）。
3. **MCP 工具数 27 是静态计数**（`resources/mcp/host-server.mjs` 的 `TOOLS` 数组 27 个 `name:` 定义，去重后仍 27），**不是**启动应用后 `tools/list` 的运行时回包。
4. **没有跑全量 L1**：基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP。
5. **零 git 写**：无 commit / push / tag / stash / checkout；交给环 4 与人工。
6. **没有删任何文件**：`C:/Temp/c35-stage3-e2e/**`（假仓 repo-a/repo-b、假 exe、源码、prompt、run-*.ps1、全部 stdout/stderr/log、exempt.txt）全部保留；5 个链前 untracked 与环 2 草稿 `tools/.c35-e12-block.txt` 既不提交也不删。
7. **没有改 `docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1` / `tools/relay-supervisor.cjs` / `tools/relay-lock-recover.cjs` / `docs/RELAY-ADAPTATION.md`**。
8. **9223 端口全程未碰**：环末复核 `LISTENERS_9223=0`。
9. **负例只覆盖 F2 / F3 / F4 三条**：契约 §2.5 的 F1 / F5–F13 未在本环逐一跑端到端（其中 F12 / F13 的「驱动没跑 ⇒ 退出码 2」路径由环 2 的既有自测断言覆盖）。**不谎称全覆盖**。
10. **起环 4 的 prompt 改了 5 处规定字段 + 3 处段落**（如实记录，不掩饰）：
    - 规定 5 处：`RELAY_STAGE=3→4`、`RELAY_LINK=relay-03of04→relay-04of04`、`RELAY_ARTIFACT=docs/relay/stage-3-inventory.md→docs/relay/stage-4-inventory.md`、`RELAY_SESSION_ID=8bb2ec6b-…→770ed786-…`、`You are relay stage 3 → relay stage 4`；
    - 额外 1 处：`CHAIN` 行的 `| link relay-03of04 |` → `| link relay-04of04 |`（与 `RELAY_LINK` 同步，否则同一文件里链位自相矛盾）；
    - 额外 2 段（末环口径，C34 环 3 同款先例）：**Session naming 句**改写为「this link is relay-04of04 [1206-1513], the last link of this four link chain」；**`- On completion:` 整行**改写为末环口径（`stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""` → **放锁** → **不得起第 5 环** → git 写交人工 → 留活台账 move / README / task.md 给人工）。理由：模板原文会让环 4 去起一个**不存在**的第 5 环，而 `docs/plan-relay-next31.md` 的环 4 段明写「末环 hand-off 段必须重写为『两笔台账 patch + 放锁 + 停止』，**不得**起不存在的第 5 环」；
    - 额外 1 条（**本环新增**，超出 C34 先例）：在 `C35 CHAIN NOTES` 段追加一条，指向环 3 产物 `docs/relay/stage-3-inventory.md`，并写明 `tools/.c35-e12-block.txt` **由人裁决**（agent 不得删、也不得提交）。理由：模板的 READ FIRST 清单只列协议与脚本，环 4 不一定会去读环 3 产物，而这条待人工裁决项必须被环 4 的收尾总账看见。
    - 其余内容**一字未动**（TARGET / STAGE PLAN / 其它 RULES / 链尾注记原样）。
11. **环 3 只交接到环 4，不做收尾**：git commit / push、README / task.md、活台账 move、终态 `status=done` 全部留给环 4 与人工。
12. **`tools/.c35-e12-block.txt` 是环 2 遗留草稿，本环未处置**，需人工裁决删或留。
13. **真仓链锁 sha256 的「前后不变」只在 renew 之后成立**：本环开工做过一次 `renew`（必然改字节），renew 之前的文件 sha256 **未取证**、不作断言。精确口径见 §1.5 末尾的说明。

## 7. 交接给环 4

### 7.1 本环已完成的交接动作（实测）

1. **产物**：本文件 `docs/relay/stage-3-inventory.md`（+ C34 同名归档 `docs/relay/stage-3-c34-inventory.md`）。
2. **台账第一笔**（环 3 自己的 append_stage）：`docs/relay/c35-stage3-append.json` 已提交（先 `-DryRun` 后真 commit），`stages 2->3`。
3. **台账第二笔**（环 3 的 done）：`docs/relay/c35-stage3-done.json` 已提交（`-DryRun` 先验后提交），三个 intent 一次落地：`stage_done=3` + `bump_current_stage`（3→4）+ `next_session_id=<环 4 的新 UUID>`（与 prompt 里 `RELAY_SESSION_ID` 逐字一致）。
4. **下一环 prompt**：`docs/relay/next-relay-prompt.txt` 已改写为环 4 口径（5 处规定字段 + `CHAIN` 行 link + 末环两段改写 + 1 条链尾指引，逐项见 §6 第 10 条）。
5. **起环 4**（已执行）：`pwsh -NoProfile -ExecutionPolicy Bypass -File F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1 -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`
   ⇒ **锁已转交**（驱动 stdout 实测）：
   `SPAWN_SESSION_ID id=770ed786-0390-4462-a376-cbf1160e0190 source=ledger`
   `LOCK_ADOPTED holder=770ed786-0390-4462-a376-cbf1160e0190 prev_holder=8bb2ec6b-8418-4827-8e1c-4664c71988f4 stage=1 nonce=22406055ca3747c9`
   `SPAWN_LOCK_PRE_ADOPTED session_id=770ed786-0390-4462-a376-cbf1160e0190 nonce=22406055ca3747c9`
   ⇒ 真仓 `docs/relay/.relay.lock` 的 `holder` 变为环 4 的 session id，`prev_holder` 为本环。这是本环对真仓链锁的**唯一一次写入**，且发生在测量期结束之后。环 4 的 cc-haha 无头运行时已由驱动拉起（`SPAWN_RUNTIME runtime=cc-haha`，`SPAWN_PROMPT_FILE … next-relay-prompt.txt chars=10184`）。

### 7.2 环 4 接手后的必做

1. 台账两笔 patch：先 `append_stage`（环 4 自己的 `docs/relay/c35-stage4-append.json`，`session_id` = 环 4 的 id），再 `docs/relay/c35-stage4-done.json`（**一个 patch 四个 intent**：`stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`）。
2. 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C34 四份同名产物为 `stage-{1,2,3,4}-c34-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核；`stage-3-c34-inventory.md` 本环已复制，环 4 仍按口径复核）。
3. **放锁**：`relay-lock.ps1 -Action release -SessionId <环 4 的 RELAY_SESSION_ID>`；**不得起第 5 环**。
4. **交人工**：git commit + push（**禁 `git add -A` / `git add .`**）；活台账 move 腾位；README 目录行 + 新章节 + 「当前状态」段；`task.md` 第一百七十九阶段。
5. **不跑全量 L1**（基线沿用 C23 = 3202 / 0 / 4）。
6. **人工验收点**：git 写操作（commit / push）仍属人工，agent 不得自行执行。
7. **待人工裁决的遗留项**：`tools/.c35-e12-block.txt`（环 2 草稿副本）与 5 个链前 untracked 文件——删或留，由人决定。

## 8. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

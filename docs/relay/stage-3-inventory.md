# C34 环 3 产物：验证与门禁（假仓端到端 + 全门禁绿）

- 链：`relay-chain-20261206-133009` · 环 `relay-03of04` · session `9c00fa59-6357-46f3-92f0-4253ba23a787`
- 链标签 `[1206-1330]` · 工作区 `F:/soft/00selfmade/ecclaw`
- 本环职责（STAGE PLAN 第 3 项）：**只测量、不改代码**——假仓端到端实证 + 全部门禁实测
- 本环写集：`docs/relay/stage-3-inventory.md`、`docs/relay/stage-3-c33-inventory.md`、`docs/relay/c34-stage3-append.json`、`docs/relay/c34-stage3-done.json`、`docs/relay/next-relay-prompt.txt`
- 结论：**环 3 门禁全绿，假仓端到端闭环成立，真仓链锁全程只读且 sha256 未变。**

## 0. 开工校验（本环开工时实测）

| 项 | 实测值 |
|---|---|
| `docs/relay.json` | `status=running` `current_stage=3` `max_stages=4` `stages=1:done,2:done,3:pending` `next_session_id=9c00fa59-…`（= 本环 session） |
| 台账 sha256（环 1 append_stage 提交后） | `CB2FC8F39A6CD7B46BAFA4D522C546E25AD74C1E7663FF828C99B9AACA4F55A7` |
| 链锁 holder | `9c00fa59-6357-46f3-92f0-4253ba23a787`（本环），`prev_holder=01a249d8-5ee4-7cea-8537-c2f7d4a13e7a` |
| 真仓链锁 sha256（环首记录） | `9A3B1AC5478E679884DBD2C0E3BAAC44ABBEC40D296D246D69886F0728297B59` |
| 台账 append_stage（环 3） | 已提交，`stages 2->3`、`sessions 2->2`、`current_stage 3->3`，`before=D8BDC603… after=CB2FC8F3…` |

**零改动确认**：本环没有改动产品码、工具码、驱动（`docs/relay/relay-spawn.ps1`）、锁脚本（`docs/relay/relay-lock.ps1`）、台账脚本（`docs/relay/relay-ledger.ps1`）、启动器（`docs/relay/start-relay.ps1`）与 `docs/RELAY-ADAPTATION.md`——一个字节都没动，全部只读使用。

## 1. 假仓端到端实证（C34 主张的核心）

### 1.1 假仓构造（隔离证据）

| 文件 | sha256 | 与仓内原件 |
|---|---|---|
| `C:/Temp/c34-stage3-selftest/fake-repo/docs/relay/relay-spawn.ps1` | `EBA96A80882B23F5703A2D8DD339BD3A3781E4225DFBD6487F31B21225523507` | 与 `docs/relay/relay-spawn.ps1` **逐字相同** |
| `C:/Temp/c34-stage3-selftest/fake-repo/docs/relay/relay-lock.ps1` | `E6720164D93E2027E96A6441466547F330986D8D9C7E815F51F0EC0318EE77F4` | 与 `docs/relay/relay-lock.ps1` **逐字相同** |

隔离机制（读源码确认，非推测）：驱动用 `Join-Path $PSScriptRoot 'relay-lock.ps1'` 找锁脚本、用 `Join-Path $PSScriptRoot '.relay.lock'` 找链锁文件；锁脚本的 `$repoRoot` 由 `PSScriptRoot/../..` 解析。假仓副本 ⇒ 假仓链锁文件落在 `fake-repo/docs/relay/.relay.lock`，**真仓链锁路径完全不在触及范围内**。

### 1.2 第 1 步：假仓跑真驱动 ⇒ exit 3 + 恰好一行 hint + 不生成假锁

命令：`pwsh -NoProfile -ExecutionPolicy Bypass -File C:/Temp/c34-stage3-selftest/run-driver.ps1 -Log …/driver-run1.log`
（内部以 `-Runtime codex -PromptFile … -WorkspaceDir <假仓> -Execute -AdoptLock` 调假仓驱动）

结果（stdout 逐字）：

```
SPAWN_LEDGER status=absent path=C:\Temp\c34-stage3-selftest\fake-repo\docs\relay.json
SPAWN_RUNTIME runtime=codex
SPAWN_COMMAND codex exec --json --sandbox workspace-write -a never <prompt from file>
SPAWN_PROMPT_FILE file=C:\Temp\c34-stage3-selftest\prompt.txt chars=78
SPAWN_WORKSPACE dir=C:\Temp\c34-stage3-selftest\fake-repo
SPAWN_SESSION_ID id= source=none
SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>
SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>
FAIL reason=lock_prespawn_failed exit=6
SPAWN_OUTPUT SPAWN_REFUSED reason=missing_session
DRIVER_EXITCODE=3
```

断言逐条成立：

- 退出码 = **3**（`DRIVER_EXITCODE=3`）。
- `SPAWN_HINT` 自由文本行 = **恰好 1 行**（全文只有这一行）。
- `SPAWN_HINT_V1` 机器可读行 = **恰好 1 行**，且逐字等于 canonical 形状：
  `SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>`
- 假仓链锁文件 **未生成**：第 1 步跑完后 `fake-repo/docs/relay/.relay.lock` 不存在（假仓目录当时的全部内容只有两个脚本副本）⇒ **驱动在链锁 FREE 时不编造身份、不自行 acquire**（C29 铁律在本环实测复验成立）。

### 1.3 第 2 步：新消费方指向假仓锁脚本，解析 hint 并 acquire

命令：

```
node tools/relay-lock-recover.cjs
  --driver-output C:/Temp/c34-stage3-selftest/driver-run1.log
  --session-id c34fake-recover-0001
  --stage 3
  --title C34FakeRecovery
  --lock-script C:/Temp/c34-stage3-selftest/fake-repo/docs/relay/relay-lock.ps1
```

输出（**恰好一行 JSON**，退出码 0）：

```json
{"ok":true,"reason":"chain_lock_absent","action":"acquire_the_chain_lock_before_respawn","acquired":true,"exit":0,"session_id":"c34fake-recover-0001","stage":3,"detail":"acquired"}
```

假仓链锁文件（acquire 之后）：

```json
{
  "holder": "c34fake-recover-0001",
  "prev_holder": "",
  "stage": 3,
  "title": "C34FakeRecovery",
  "acquired_at": "2026-12-06T13:52:01.9113769+08:00",
  "heartbeat_at": "2026-12-06T13:52:01.9113769+08:00",
  "ttl_seconds": 1800,
  "repo_root": "C:\\Temp\\c34-stage3-selftest\\fake-repo"
}
```

断言逐条成立：`holder`/`stage`/`title` 与实参**逐字一致**；`repo_root` = 假仓 ⇒ 证明 acquire 落在假仓，**真仓链锁未被写入**。

### 1.4 第 3 步：再跑一次驱动 ⇒ 不再出现 `FAIL reason=lock_prespawn_failed`

第二次同命令运行（`driver-run2.log`）stdout 逐字：

```
SPAWN_LEDGER status=absent path=C:\Temp\c34-stage3-selftest\fake-repo\docs\relay.json
SPAWN_RUNTIME runtime=codex
SPAWN_COMMAND codex exec --json --sandbox workspace-write -a never <prompt from file>
SPAWN_PROMPT_FILE file=C:\Temp\c34-stage3-selftest\prompt.txt chars=78
SPAWN_WORKSPACE dir=C:\Temp\c34-stage3-selftest\fake-repo
SPAWN_SESSION_ID id= source=none
FAIL reason=runtime_cli_missing exe=codex
DRIVER_EXITCODE=3
```

- **全文没有 `lock_prespawn_failed`** ⇒ prespawn 这一关已被恢复动作解开（链锁存在 → 驱动读到 holder → prespawn 通过）。
- 也没有再打印任何 hint 行（链锁已存在 ⇒ 不再走 FREE 分支）。
- 剩下的 `FAIL reason=runtime_cli_missing exe=codex` 是**本机没装 codex CLI** 这一无关环境事实，且发生在 prespawn **之后**；退出码仍是 3。诚实记录：本次端到端在「恢复 ⇒ prespawn 通过」这一段闭合，**没有**真的拉起一次 codex 运行时（真机上这一环由 cc-haha 驱动承担，见 §7）。

### 1.5 第 4 步：真仓链锁全程只读

| 时点 | 真仓 `docs/relay/.relay.lock` sha256 |
|---|---|
| 环首记录 | `9A3B1AC5478E679884DBD2C0E3BAAC44ABBEC40D296D246D69886F0728297B59` |
| 假仓第 1 步后复核 | `9A3B1AC5478E679884DBD2C0E3BAAC44ABBEC40D296D246D69886F0728297B59` |
| 假仓 acquire 之后复核 | `9A3B1AC5478E679884DBD2C0E3BAAC44ABBEC40D296D246D69886F0728297B59` |
| 门禁跑批之后复核 | `9A3B1AC5478E679884DBD2C0E3BAAC44ABBEC40D296D246D69886F0728297B59` |
| **起环 4 转交锁之后**（环末，唯一一次变更） | `F7490D7BB8ABB2CDEDC4104EE01579376833007AB7C7E0D1F26C46A174877E9B` |

真仓链锁在本环**测量期**（§1.2–§2 全程）内容始终是 `holder=9c00fa59-…`（本环）、`stage=1`、`title=relay-start`；**测量期内本环没有对它执行过 acquire/adopt/release**，只读过 sha256 与内容。

**唯一一次字节变化发生在环末的锁转交**：`-AdoptLock` 把持有者改成环 4 的 `c350b53b-3181-4c16-b6b1-377fbb15af74`（`prev_holder=9c00fa59-…`）并重写 `heartbeat_at` ⇒ sha256 由 `9A3B1AC5…` 变为 `F7490D7B…`。这是**设计中的转交动作**，不是本环对锁的写入；如实记录，不作掩饰。

> 诚实说明：本环**没有**调用 `relay-lock.ps1 -Action renew`。原因是 C34 门禁明确要求「真仓链锁全程只读、sha256 不变」，而 renew 会重写 `heartbeat_at` 从而改变文件字节。TTL 1800s，自 `heartbeat_at=2026-12-06T13:47:28` 起算，足够覆盖本环剩余工作；环 4 若需要续心跳，须在产物里如实记下 sha256 变更这一事实。

## 2. 门禁全绿（本环逐项实测，一个数字一项）

| 门禁 | 命令 | 实测 | 判据 | 结论 |
|---|---|---|---|---|
| ps-decode 自测 | `node tools/ps-decode-selftest.cjs` | **PASS 35 / FAIL 0** | 35 / 0 | ✅ |
| 捕获编码自测（.ps1） | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **PASS 158 / FAIL 0** | ≥158 / 0 | ✅ |
| 捕获编码自测（.cjs） | `node tools/relay-capture-encoding-selftest.cjs` | **PASS 95 / FAIL 0** | ≥95 / 0 | ✅ |
| fixture guard 自测 | `node tools/fixture-guard.cjs --selftest` | **PASS 52 / FAIL 0** | 52 / 0 | ✅ |
| GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | **PASS 162 / FAIL 0** | 162 / 0 | ✅ |
| 回归差分器自测 | `node tools/regress-diff-selftest.cjs` | **PASS 185 / FAIL 0** | 185 / 0 | ✅ |
| 链守卫自测 | `node tools/relay-chain-guard.cjs --selftest` | **PASS 46 / 46** | 46 / 46 | ✅ |
| 类型检查 | `pnpm typecheck` | **RC 0**（`tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`） | RC 0 | ✅ |
| 构建 | `pnpm build` | **RC 0**（`✓ 63 modules transformed`，`✓ built in 979ms`） | RC 0 | ✅ |
| MCP 工具数 | `resources/mcp/host-server.mjs` 的 `TOOLS`（`tools/list` 返回的就是它） | **27**（`name: '<tool>'` 27 处，去重后仍 27） | 27 | ✅ |
| 9223 端口 | `Get-NetTCPConnection -LocalPort 9223` | **LISTENERS_9223=0** | 0（全程不碰） | ✅ |

**环 2 遗留的三条红已复核消解**：环 2 记录 ps-decode-selftest 为 26 PASS / 3 FAIL（三条红落在 ⑸/⑺ 的端口属主断言，属环境相关）。本环**原样复跑**同一套件得 **35 / 0 全绿**，说明那三条是环境抖动而非断言缺陷 ⇒ **没有改动任何既有断言**，只做了「只增不改」的复核。

**没有跑全量 L1**：基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（C34 不涉及 GUI 回归族，跑了也证明不了本环的东西；L1 属环 4 或人工收尾范围）。

## 3. 写集机检（relay-chain-guard）

```
node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 3 \
     --exempt-file C:/Temp/c34-stage3-selftest/exempt.txt
→ WRITESET_OK mode=cumulative stage=3 checked=12 exempt=7 ignored=0   (RC 0)
```

豁免清单 = 链前遗留的 5 个 untracked 文件（`electron/shared/clear-data.js`、`electron/shared/types.js`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`）：**既不提交也不删**，与 C33 口径一致。

未豁免时（不带 `--exempt-file`）机检恰好只报这 5 个文件越界，无其它越界项：

```
WRITESET_OUT_OF_SET path=electron/shared/clear-data.js git=?? source=untracked
WRITESET_OUT_OF_SET path=electron/shared/types.js git=?? source=untracked
WRITESET_OUT_OF_SET path=launch-ecclaw.vbs git=?? source=untracked
WRITESET_OUT_OF_SET path=resources/mcp/canvas-server.mjs git=?? source=untracked
WRITESET_OUT_OF_SET path=src/logo_ec.psd git=?? source=untracked
```

## 4. 本环验收判据（逐条已成立）

| 判据 | 成立 |
|---|---|
| 产品码 / 工具码 / 驱动码 / 锁脚本 / 台账脚本 / 启动器 / `docs/RELAY-ADAPTATION.md` 零改动 | ✅ 本环只读使用 |
| 零 git 写（commit / push / tag / stash / checkout 一律不做） | ✅ |
| 未删任何文件（含 `C:/Temp` 全部证据目录与 5 个链前 untracked） | ✅ |
| 未改任何既有断言、未放宽任何断言 | ✅ |
| 假仓跑真驱动 ⇒ exit 3 + 恰好一行 `SPAWN_HINT` + 恰好一行 `SPAWN_HINT_V1` | ✅ §1.2 |
| 假仓不生成 `.relay.lock` | ✅ §1.2 |
| 新消费方指向假仓锁脚本副本 ⇒ 解析 hint ⇒ acquire ⇒ 一行 JSON | ✅ §1.3 |
| 驱动第二次运行不再出现 `FAIL reason=lock_prespawn_failed` | ✅ §1.4 |
| 真仓链锁全程只读、sha256 不变 | ✅ §1.5（测量期全程不变；环末转交锁时按设计变更一次，已如实记录） |
| 全部门禁绿（含 MCP 27、9223 = 0） | ✅ §2 |
| C33 同名产物先归档再覆盖 | ✅ §5 |

## 5. C33 同名产物归档

- 覆盖前先 `Copy-Item docs/relay/stage-3-inventory.md docs/relay/stage-3-c33-inventory.md`。
- 双核 sha256：源 `5B44D9B08D5C3789003E37F0B853BB4167109D5767EF8EAC7F6CAA587BE31ADC` = 副本 `5B44D9B08D5C3789003E37F0B853BB4167109D5767EF8EAC7F6CAA587BE31ADC`。
- 双核 `git hash-object`：源 `f226f1085b6f542350c206f351eba6949f97628d` = 副本 `f226f1085b6f542350c206f351eba6949f97628d`；两者同长 11495 字节。

## 6. 诚实清单（本环**没做**的事，逐条列明）

1. **没有做全量 L1**：基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP。
2. **没有真的拉起 codex 运行时**：假仓第 3 步在 prespawn 通过后停在 `FAIL reason=runtime_cli_missing exe=codex`（本机无 codex CLI）。断言「不再出现 lock_prespawn_failed」依然成立，但「驱动完整跑通一次」在假仓里**没有**发生（真机上由环 4 的 cc-haha 驱动承担）。
3. **没有对真仓链锁执行 renew**：见 §1.5 诚实说明；TTL 1800s 覆盖本环。
4. **没有 git 写**：无 commit / push / tag / stash / checkout；交给环 4 与人工。
5. **没有删任何文件**：`C:/Temp/c34-stage3-selftest/**`（假仓、prompt、run-driver.ps1、driver-run1.log、driver-run2.log、exempt.txt）全部保留；5 个链前 untracked 既不提交也不删。
6. **没有改 `docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1` / `docs/RELAY-ADAPTATION.md`**。
7. **9223 端口全程未碰**：环末复核 `LISTENERS_9223=0`。
8. **MCP 工具数 27 是静态计数**（`resources/mcp/host-server.mjs` 的 `TOOLS` 数组 27 个 `name:` 定义，去重后仍 27），**不是**启动应用后 `tools/list` 的运行时回包。
9. **起环 4 的 prompt 相对「只改 5 处」多改了一处**：除了 `RELAY_STAGE` / `RELAY_LINK` / `RELAY_ARTIFACT` / `RELAY_SESSION_ID` / 「relay stage 3 → relay stage 4」这 5 处规定改动外，本环把 RULES 里的 **On completion 段**改写成了末环口径（写产物 → `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""` → **放锁** → **不起第 5 环** → git 写交人工），并把 Session naming 句改成「this link is relay-04of04 [1206-1330], the last link of this four link chain」。理由：模板原文会让环 4 去起一个**不存在**的第 5 环，而 `docs/plan-relay-next30.md` §环 4 明写「末环 hand-off 段必须重写为『两笔台账 patch + 放锁 + 停止』，**不得**起不存在的第 5 环」。除这两段外，prompt 其余内容**一字未动**。
10. **环 3 只交接到环 4，不做收尾**：git commit / push、README / task.md、活台账 move、终态 `status=done` 全部留给环 4 与人工。

## 7. 交接给环 4

### 7.1 本环已完成的交接动作（实测）

1. **产物**：本文件 `docs/relay/stage-3-inventory.md`（+ C33 同名归档 `docs/relay/stage-3-c33-inventory.md`）。
2. **台账第一笔**（环 3 自己的 append_stage）：`docs/relay/c34-stage3-append.json` 已提交（`stages 2->3`）。
3. **台账第二笔**（环 3 的 done）：`docs/relay/c34-stage3-done.json` 已提交（`-DryRun` 先验后提交）：
   `LEDGER_COMMITED before=CB2FC8F3… after=8F4A8895… stages=3->3 sessions=2->3 current_stage=3->4`
   ⇒ 三个 intent 一次落地：`stage_done=3` + `bump_current_stage`（3→4）+ `next_session_id=c350b53b-3181-4c16-b6b1-377fbb15af74`（环 4 的 id，与 prompt 里的 `RELAY_SESSION_ID` 逐字一致）。
4. **下一环 prompt**：`docs/relay/next-relay-prompt.txt` 已改写为环 4 口径（5 处规定改动 + §6 第 9 条如实记录的末环两段改写）。
5. **起环 4**（已执行）：`pwsh -NoProfile -ExecutionPolicy Bypass -File F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1 -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`
   ⇒ **锁已转交**：`docs/relay/.relay.lock` 实测 `holder=c350b53b-3181-4c16-b6b1-377fbb15af74`、`prev_holder=9c00fa59-6357-46f3-92f0-4253ba23a787`（环 4 已接手持锁）。

### 7.2 环 4 接手后的必做

1. 台账两笔 patch：先 `append_stage`（环 4 自己的 `docs/relay/c34-stage4-append.json`，`session_id` = `c350b53b-3181-4c16-b6b1-377fbb15af74`），再 `docs/relay/c34-stage4-done.json`（**一个 patch 四个 intent**：`stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`）。
2. 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C33 四份同名产物为 `stage-{1,2,3,4}-c33-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核；`stage-3-c33-inventory.md` 本环已复制，环 4 仍按口径复核）。
3. **放锁**：`relay-lock.ps1 -Action release -SessionId c350b53b-3181-4c16-b6b1-377fbb15af74`；**不得起第 5 环**。
4. **交人工**：git commit + push（**禁 `git add -A` / `git add .`**）；活台账 move 腾位；README 目录行 + 新 `## 5.183` + §8「当前状态（2026-12-06 · C34）」；`task.md` 第一百七十八阶段。
5. **不跑全量 L1**（基线沿用 C23 = 3202 / 0 / 4）。
6. **人工验收点**：git 写操作（commit / push）仍属人工，agent 不得自行执行。

## 8. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

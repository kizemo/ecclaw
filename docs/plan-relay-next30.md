# 计划（待起链 · C34）· SPAWN_HINT_V1 的第一个真实消费方（链锁缺失恢复器）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`MaxStages = 4`；主线 = C33 handoff §6.2 **线索 A**（C33 只做了「产出机器可读出口」，**消费方仍为零**）。
> 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **确认轮时间**：2026-12-06（激活会话内）。
- **激活指令原文（逐字）**：
  > 接续 ecclaw 接力链 C34：先读 F:\soft\00selfmade\ecclaw\prompt-c34-relay-next.md 与 F:\soft\00selfmade\ecclaw\handoff-ecclaw-c33-spawn-hint-2026-12-06.md，按 handoff §6/§7 先取证再定主线、写 F:\soft\00selfmade\ecclaw\docs\plan-relay-next30.md，然后起 4 环接力链（基线 HEAD == origin/main == d93eb37，台账已腾位，禁 git add -A，9223 不碰）。
- **目标明确性判定**：验收判据可机检（解析器正例/负例红绿 + 既有门禁计数 + 假仓端到端实证）、范围单一（**唯一新文件 `tools/relay-lock-recover.cjs`** + 既有自测只增断言）、关键输入齐备（驱动的 hint 形状、锁脚本参数、台账字段均在本仓已实测）⇒ **无需额外确认轮**，直接进入起链。
- **候选选择理由（激活会话裁决）**：
  - handoff §6.2 三条线索中，**线索 A** 被 handoff 自己标为「最自然的下一步」，且**前置条件已复现**（见 §0 事实 2：零消费方成立）⇒ 满足 handoff「须先复现『零消费方』再立项」的前置。
  - **线索 B**（stage-4 §6 诚实清单 + 各环未结项）逐条核对后，最重的一条是「**未跑全量 L1，基线停在 C23，已跨 10 链**」——该项**不是本链可机检的小改动**：L1 = 107 套 GUI 回归、需 REAL 族真实 profile + 8897/8898 mock + 独占实例，且跑批期会写用户 profile 数据（铁律 11/12/13）；放进无人值守链里假红与真红难分 ⇒ **留作人工批次**，不塞进本链。
  - **线索 C**（C32 §5 候选 2/3/4/6）：候选 2（PS 捕获点普查）范围偏散；候选 3（同 L1）；候选 4（历史 mojibake）/候选 6（旧图清理）**需人工裁决 / 需用户明示**，链上不得自行决定 ⇒ **均不选**。
  - ⇒ **选线索 A**：把 C33 留下的「产出有了、消费方仍是零」补成「有真实消费方」，改动面最小、判据可机检、收益直接落在本仓接力链自身的存活率上。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行）**：
  > C34 = SPAWN_HINT_V1 机器可读出口的第一个真实消费方（链锁缺失恢复器）：① 取证「零消费方」现状并裁定消费方契约（解析规则 + fail-closed 校验表 + 执行边界 + 接口参数）；② 新增唯一新文件 tools/relay-lock-recover.cjs（零新增依赖、纯 ASCII、无 BOM、CR=0）：从驱动 stdout（或 --stdin）读取 SPAWN_HINT_V1 行，按 C33 定下的形状规则解析（key=value、值内禁空格、argv 用 | 分隔、必含 reason/holder/action/hint_argv、固定键序），strict 校验后才动作——只接受 reason=chain_lock_absent 且 action=acquire_the_chain_lock_before_respawn，hint_argv 解析出的 argv 必须逐字符合 relay-lock.ps1|-Action|acquire|-SessionId|<id>|-Stage|<n>|-Title|<title> 形状，占位符必须全部替换为实参，否则一律拒绝且不执行；执行时固定以 pwsh -NoProfile -ExecutionPolicy Bypass -File <lock-script> -Action acquire -SessionId <id> -Stage <n> -Title <title> 拼装（绝不 exec 文本里的任意字符串，无命令注入面），session-id 缺省取台账 next_session_id；输出一行 JSON 结论；③ 既有 tools/relay-capture-encoding-selftest.ps1 与同名 .cjs 只增断言（正例真绿 + 负例断言级真红：缺键/值含空格/键序错/前缀错/多键/reason 非链锁缺失/action 非 acquire/argv 形状不符/占位符未替换），不新建重叠套件、不放宽既有断言；④ 环 3 门禁全绿（ps-decode 35/0、relay-capture .ps1 ≥109/0、.cjs ≥73/0、fixture-guard 52/0、run-gui-suites-selftest 162/0、regress-diff-selftest 185/0、relay-chain-guard --selftest 46/46、pnpm typecheck 与 pnpm build RC0、MCP 工具数 27、9223 不碰），并在 C:/Temp 假仓做端到端实证（驱动 exit 3 并打印 hint → 消费方解析并 acquire → 驱动重跑不再出现 lock_prespawn_failed，假仓链锁全程独立，真仓链锁只读）；⑤ 环 4 收尾交接（台账两笔 patch + 放锁 + 交人工 commit/push + README/task.md），不跑全量 L1（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）。
- **前置实测（2026-12-06，激活会话亲核）**：
  - `git rev-parse HEAD origin/main` ⇒ 两值**逐字相同** = `d93eb37797510de2409a2d986355e6d64ff5e094`；
  - `docs/relay.json` **不存在** ⇒ 起链不会被 exit 3 挡；
  - `relay-lock.ps1 -Action status` ⇒ **`LOCK_FREE`**（exit 0）；
  - 工作树**干净**，仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`），**不提交也不删**；
  - `docs/relay/host-project.txt` **不存在** ⇒ 起链**不传** `-ExpectedHostProject`（沿用 C32/C33 做法）；
  - 门禁基线 `.ps1` **109/0** · `.cjs` **73/0**（C33 收官值）。

## 0. 背景与已知事实（实测，可直接复核）

### 事实 1 · 机器可读出口已存在，但只有「产生点」和「断言点」

`docs/relay/relay-spawn.ps1`（锁 FREE 分支）：

| 行 | 内容 | 角色 |
|---|---|---|
| `:666` | `SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>` | 自由文本（C33 逐字保留） |
| `:667` | `SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1\|-Action\|acquire\|-SessionId\|<target-id>\|-Stage\|<n>\|-Title\|<title>` | **机器可读行**（C33 新增） |

同一分支的语义边界（C29 定、C33 未动）：**驱动不编造身份、不自行 acquire**；锁侧 `missing_session` / **exit 6** 语义原样保留 ⇒ 驱动在 `:683` 打印 `FAIL reason=lock_prespawn_failed exit=6` 并 **exit 3**。

### 事实 2 · 「零消费方」已复现（C33 handoff §6.2 要求的前置条件）

全仓 `SPAWN_HINT` 命中（`*.ps1` / `*.cjs` / `*.ts` / `*.js` / `*.mjs` / `*.txt`）逐条归类：

| 角色 | 位置 |
|---|---|
| **产生点** | `docs/relay/relay-spawn.ps1:666`（自由文本）· `:667`（V1 机器可读行）—— **仅此一处** |
| **断言点** | `tools/relay-capture-encoding-selftest.ps1`（G1 / I1 / J1）· `tools/relay-capture-encoding-selftest.cjs`（E 组 / E10） |
| **文档副本** | `docs/relay/next-relay-prompt.txt`（启动器生成的 prompt 正文，被 `.gitignore` 挡）· `docs/RELAY-ADAPTATION.md` §10 · `task.md` · `README.md` |
| **消费点** | **零** —— `start-relay.ps1` / `relay-watch.ps1` / `relay-chain-guard.cjs` / `relay-ledger.ps1` / `relay-lock.ps1` **均无任何一行读它** |

⇒ 「有出口、无出口的使用者」这个缺口**客观存在**，且**不是**既有消费方被破坏的风险面（没有消费方可破坏）。

### 事实 3 · 缺口补法为什么必须落在 `tools\`（而不是改驱动）

- C29 已定死一条铁律：**驱动不编造身份、不自行 acquire**（记忆 `ecclaw_c29_chain_state.md`：「锁 FREE ⇒ 不编造身份 + SPAWN_HINT + exit 6」）。⇒ **让驱动自己执行提示 = 推翻 C29 铁律**，不做。
- `docs\relay\*.ps1` 落在 `docs/RELAY-ADAPTATION.md` §3 **禁止触碰清单**（C33 为此走过一次用户书面授权的豁免，登记在 §10）。**本链不碰该目录的任何 `.ps1`** ⇒ **C34 无需写集豁免**（相对 C33 少一道人工授权，风险面更小）。
- 消费方因此作为**独立新工具**落在 `tools\`（§3 允许写集内），**只调用** `relay-lock.ps1`、**不改**它。

### 事实 4 · 锁脚本的 acquire 契约（实测自 `docs/relay/relay-lock.ps1` 参数表）

```
[string]$Action · [string]$SessionId · [string]$Title · [int]$Stage · [int]$TtlSeconds · [string]$LockPath …
```
⇒ `relay-lock.ps1 -Action acquire -SessionId <id> -Stage <n> -Title <title>` **就是提示里那串 argv 的真实形状**，机器可读行的 `hint_argv` 与之逐字对应。

### 事实 5 · 目标 id 的来源（CLI 运行时的口径）

启动器预分配 UUID 并写入台账 `next_session_id`（CLI 运行时没有 `session_create` 回传）。⇒ 消费者在未显式给 `--session-id` 时，**读台账 `next_session_id`** 作为 `<target-id>`（**只读台账，绝不写**）。

## 1. 基线（供本链起点核对，**勿沿用旧数**）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套）** | C23；C24–C33 未跑全量，沿用 |
| `relay-capture-encoding-selftest.ps1` | **109 / 0** | C33 收官 |
| `relay-capture-encoding-selftest.cjs` | **73 / 0** | C33 收官 |
| `ps-decode-selftest.cjs` | **35 / 0** | C30 环 3/4 |
| 夹具守卫 / 跑批器 / 差分器 / 链环守卫 | **52/0 · 162/0 · 185/0 · 46/46** | C30 |
| typecheck / build | RC0 | C33 环 3 |
| MCP 工具数 | **27** | 红线，不得增减 |
| 新增依赖 | **0** | — |
| git 基线 | `HEAD == origin/main == d93eb37` | C33 收官 |
| 链锁 / 台账 | `LOCK_FREE` / `docs\relay.json` 不存在 | 2026-12-06 激活会话实测 |

## 2. C34 四环设计

### 环 1 · 取证与口径裁定（**零产品码改动**）

1. **零消费方复核**：环 1 **独立复现** §0 事实 2（逐条归类产生点 / 断言点 / 消费点），并把结论写进 `docs/relay/stage-1-inventory.md`。若复核结论与计划文**不一致**（例如发现真有消费方）⇒ 写 `blocked`，停下等人，**不擅自改主线**。
2. **消费方契约裁定**（本环唯一设计决策，必须落成可判定规则）：
   - **接口**：`node tools/relay-lock-recover.cjs --driver-output <file>`（或 `--stdin`）+ `--session-id <id>`（缺省取台账 `next_session_id`）+ `--stage <n>` + `--title <t>` + `--lock-script <path>`（缺省 `<repo>\docs\relay\relay-lock.ps1`）+ `--dry-run`（只解析只校验不执行）。
   - **解析规则**：逐字沿用 C33 定下的形状规则（`key=value`、值内禁空格、argv 用 `|` 分隔、必含 `reason`/`holder`/`action`/`hint_argv`、固定键序）；解析器与既有自测里的形状判定**同一套规则**（不得出现第二套宽松口径）。
   - **fail-closed 校验表**（任一不满足 ⇒ 拒绝 + 不执行 + 非零退出）：`reason != chain_lock_absent` / `action != acquire_the_chain_lock_before_respawn` / `hint_argv` 的 argv 形状不符（脚本名必须是 `relay-lock.ps1`、动作必须是 `acquire`、参数个数与次序必须是 `-SessionId|-Stage|-Title`）/ 占位符 `<target-id>` `<n>` `<title>` 未被全部替换 / `--session-id` 缺失且台账 `next_session_id` 为空 / `--stage` 非整数。
   - **执行边界**：**绝不**把提示文本里的字符串当命令执行；固定以 `pwsh -NoProfile -ExecutionPolicy Bypass -File <lock-script> -Action acquire -SessionId <id> -Stage <n> -Title <title>` **逐参数拼装**（无命令注入面）；`<lock-script>` 只允许绝对路径且必须存在，否则拒绝。
   - **输出**：一行 JSON 结论（`ok` / `reason` / `action` / `acquired` / `exit` / `session_id` / `stage` / `detail`），便于脚本判定。
3. **写集登记**：环 1 **append-only** 登记本链写集（不得改 `docs/RELAY-ADAPTATION.md` §3/§4/§5；**本链无豁免**，不需要新节）。
4. 产出 `docs/relay/stage-1-inventory.md`（⚠ 先把 C33 同名产物复制为 `stage-1-c33-inventory.md`，**复制不删原件**）。

### 环 2 · 实施（**一个新文件 + 既有自测只增断言**）

- **新增** `tools/relay-lock-recover.cjs`：按环 1 裁定的契约实现（纯 ASCII、无 BOM、CR=0；**零新增依赖**；不联网；不写工作树；不写台账）。
- `tools/relay-capture-encoding-selftest.ps1`：**只增断言** —— 正例（喂一行合法 `SPAWN_HINT_V1` ⇒ 解析器返回绿、校验通过、拼装出的 argv 逐字等于期望）+ 负例（缺键 / 值含空格 / 键序错 / 前缀错 / 多键 / `reason` 非 `chain_lock_absent` / `action` 非 `acquire_...` / argv 形状不符 / 占位符未替换 ⇒ 断言**必须真红**，且**不得**有任何 acquire 被执行）。
- `tools/relay-capture-encoding-selftest.cjs`：同步**只增断言**（**不 spawn** 的纯解析器级断言，与既有 `.cjs` 侧口径一致；PS 捕获点普查基线恒为 8，**不得顶高**）。
- **不动**：`docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1` / `relay-watch.ps1` **一个字节都不改**；**产品码零改动**；MCP 恒 27。

### 环 3 · 实测对拍 + 门禁全绿

- **假仓端到端**（临时产物只落 `C:/Temp/`，用完保留不删）：
  1. 在 `C:/Temp/c34-stage3-selftest/fake-repo/` 放**副本** `relay-spawn.ps1` + `relay-lock.ps1`（沿用 C33 J1 的假仓做法：驱动从 `PSScriptRoot` 解析锁脚本与 `.relay.lock`）；
  2. 跑真驱动 ⇒ 断言 **exit 3** + 打印**一行** `SPAWN_HINT` + **一行** `SPAWN_HINT_V1`（逐字） + 假仓**未**生成 `.relay.lock`；
  3. 跑新工具（`--lock-script` 指向**假仓副本**）⇒ 断言解析成功 + 假仓 `.relay.lock` **已生成** + 一行 JSON 结论；
  4. **再跑一次驱动** ⇒ 断言**不再出现** `FAIL reason=lock_prespawn_failed`（恢复确实解开了链路）；
  5. **真仓链锁全程只读**（`LOCK_FREE` 状态不得被本链改动）—— 收尾复核 `relay-lock.ps1 -Action status` 逐字相同。
- **门禁全绿**：`ps-decode-selftest` 35/0 · `relay-capture-encoding-selftest.ps1`（**≥109 + 新增**）/0 · `.cjs`（**≥73 + 新增**）/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` 162/0 · `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27** · 9223 listeners = 0。
- **不得真起第二条链、不得占真锁**；9223 全程不碰；8898 在位夹具不得无主静默 kill。
- 不跑全量 L1 ⇒ 基线沿用 **3202 / 0 / 4**。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C33 四份同名产物为 `stage-{1,2,3,4}-c33-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：git commit + push（**禁 `git add -A` / `git add .`**）；活台账 move 腾位；README 目录行 + 新 `## 5.183` + §8「当前状态（2026-12-06 · C34）」；`task.md` 第一百七十八阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得**起不存在的第 5 环。

## 3. 红线（本链专用）

- **写集（逐条列全）**：
  - `tools/relay-lock-recover.cjs` —— **本链唯一新文件**（零新增依赖、纯 ASCII、无 BOM、CR=0）。
  - `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` —— **只增断言**，不放宽、不删改既有断言。
  - `docs/relay/stage-*-inventory.md` + `docs/relay/stage-*-c33-inventory.md` + `docs/relay/c34-stage{1,2,3,4}-{append,done}.json` + `docs/relay/next-relay-prompt.txt`。
  - `docs/plan-relay-next30.md`（本文件）。
  - 台账 patch（只经 `docs/relay/relay-ledger.ps1` 闸门）。
  - **产品码零改动**；MCP 恒 **27**；零新增依赖。
- **不改驱动与锁脚本**：`docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1` / `relay-watch.ps1` **一个字节都不改** ⇒ **本链无写集豁免**（C33 的 §10 豁免**不适用于本链**）。
- **不动 `docs/RELAY-ADAPTATION.md`**（含 §3 / §4 / §5 一字不改）。
- **只读**：自测不得联网、不得写工作树、不得写台账、不得写**真仓**链锁、不得起会话；临时产物只落 `C:/Temp/`。
- **绝不执行提示文本里的任意字符串**：只能按固定参数表逐参数拼装 `pwsh … -File <lock-script> -Action acquire …`；`<lock-script>` 必须显式指定或落在 `<repo>\docs\relay\`。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**9223 全程不碰**；禁止无主静默 kill 进程。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字保留，随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
- 5 个链前遗留 untracked **不提交也不删**；`C:\Temp\c34-*` 与既有 `c27-*`~`c33-*` 证据目录一律不删。

## 4. 起链（激活会话执行，B33 裁决后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 -PlanDoc docs/plan-relay-next30.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零消费方复核 + 消费方契约裁定 + 写集登记）; 2. 实施（新工具 tools/relay-lock-recover.cjs + 既有自测只增断言）; 3. 实测对拍（假仓端到端 + 门禁全绿）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传**仓库相对路径**；**不传** `-ExpectedHostProject`（本仓无 `host-project.txt`，沿用 C32/C33 做法）。
起链后按 `docs/relay/ACTIVATION-PROMPT.txt` STEP 2 用
`relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`
（建议 detached `Start-Process`，输出重定向到 `C:\Temp\`）。

## 5. 铁律提醒（沿用 C21–C33）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写；末环按 C28/C29 配方改为「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」须三证核对（台账该环 `done` + `c34-stageN-done.json` + 产物无占位残留标记）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`（+`bump_current_stage`/`next_session_id`）一笔；末环 `set_status=done` 与 `stage_done` 同笔。
- 本链**只加一个新工具 + 扩既有自测**；是否把新组接入其它门禁不擅自定义，留给环 1 裁定。

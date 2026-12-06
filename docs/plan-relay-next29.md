# 计划（待起链 · C33）· 接力驱动 SPAWN_HINT 机器可读出口

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`MaxStages = 4`；主线取自 `handoff-ecclaw-c32-cc-haha-dryrun-2026-12-06.md` §5 候选 **1**。
> 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **确认轮时间**：2026-12-06（激活会话内）。
- **激活指令原文（逐字）**：
  > 2. 读 F:\soft\00selfmade\ecclaw\handoff-ecclaw-c32-cc-haha-dryrun-2026-12-06.md，按其 §5 候选选一条主线，先写 docs/plan-relay-nextXX.md 然后直接起链；基线 HEAD == origin/main == 1442897、锁 FREE、docs/relay.json 已腾位，禁 git add -A，5 个链前遗留 untracked 不提交不删，9223 不碰，额度提醒停链。
- **目标明确性判定**：验收判据可机检（结构化行的存在性 / 形状 / 正负例红绿 + 既有门禁计数）、范围单一（候选 1 只动驱动一行 + 既有自测只增断言）、关键输入齐备（驱动与自测均在本仓、无需外部依赖）⇒ **无需额外确认轮**，直接进入起链。
- **候选选择理由（激活会话裁决）**：§5 候选 1 是原文标注的「原首选」，改动面最小（驱动一行 + 只增断言）、判据可机检、收益明确（锁 FREE 局面从「人读文本」变「脚本可判定」）；候选 2（PS 捕获点普查）范围偏散，候选 3（L1 全量）耗时且不属「小改动高收益」，候选 4/6 需人工裁决 ⇒ **选候选 1**。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行）**：
  > C33 = 接力驱动 SPAWN_HINT 机器可读出口：① 取证现有 SPAWN_HINT 的落点（docs/relay/relay-spawn.ps1 锁 FREE 分支，约 :666）与消费方（start-relay.ps1 / relay-chain-guard.cjs / tools 自测实测均无读取方）；② 在该锁 FREE 分支追加一行机器可读输出 SPAWN_HINT_V1（key=value、值内禁空格、argv 用 | 分隔、既有自由文本行逐字保留不改），锁 / permit / 台账语义零改动、零新增依赖、MCP 恒 27；③ 在既有 tools/relay-capture-encoding-selftest.ps1 与同名 .cjs 只增断言（正例真绿 + 负例真红），不新建重叠套件、不放宽既有断言、不改既有断言语义；④ 环 3 门禁全绿（ps-decode 35/0、relay-capture .ps1 ≥80/0、.cjs ≥54/0、fixture-guard 52/0、run-gui-suites-selftest 162/0、regress-diff-selftest 185/0、relay-chain-guard --selftest 46/46、pnpm typecheck 与 pnpm build RC0、MCP 工具数 27、9223 不碰）；⑤ 环 4 收尾交接（台账两笔 patch + 放锁 + 交人工 commit/push + README/task.md），不跑全量 L1（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）。
- **前置实测（2026-12-06，激活会话亲核）**：
  - `docs/relay.json` **不存在** ⇒ 起链不会被 exit 3 挡；
  - `relay-lock.ps1 -Action status` ⇒ **`LOCK_FREE`**（exit 0）；
  - `git rev-parse HEAD origin/main` ⇒ 两值**逐字相同** = `1442897140236489e16c4816666e6d1ec0f58dff`；
  - 工作树仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`），**不提交也不删**；
  - `SPAWN_HINT` 全仓只有一处产生点（`docs/relay/relay-spawn.ps1:666`）、两处既有断言（`tools/relay-capture-encoding-selftest.ps1:305` 的 G1、`tools/relay-capture-encoding-selftest.cjs:303` 的 E 组），**零消费方**；
  - `docs/relay/host-project.txt` **不存在** ⇒ 起链不传 `-ExpectedHostProject`（沿用 C32 做法）。

## 0. 背景与已知事实（实测，可直接复核）

### 事实 1 · 现有 SPAWN_HINT 是一行自由文本

`docs/relay/relay-spawn.ps1:666`（锁 FREE / 无 holder 时）打印：

```
SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>
```

- 前三段是干净的 key=value；但 **`hint=` 的值内含空格**（整条命令），`holder=` 值为空 ⇒ 按空格切分的解析器会把命令拆碎，**脚本无法可靠判定**「这是哪一类局面、该做什么」。
- 该行的语义边界：**驱动不编造身份、不自行 acquire**，锁侧 `missing_session` / exit 6 语义原样保留。

### 事实 2 · 零消费方

- `start-relay.ps1` 不读它；`tools/relay-chain-guard.cjs` 不读它；两个自测只做**源码文本包含**断言（`SPAWN_HINT reason=chain_lock_absent`），**不做行为解析**。
- ⇒ 补一行结构化输出**不会破坏任何既有消费方**（因为没有消费方），也**不会改变既有文本行**（既有断言继续绿）。

### 事实 3 · 与 `RELAY-ADAPTATION.md` §3 禁止触碰清单的关系

- §3 的禁止清单含 `docs\relay\*.ps1`（安装器探测默认值，`source: defaults`）。本链要改的 `docs/relay/relay-spawn.ps1` 落在该清单里。
- 前车：C28 / C29 链曾改过 `relay-spawn.ps1`（编码边界），证明「驱动可被链改但须显式授权」。
- **本链的处置（激活会话裁决，已写死在红线里）**：这是**唯一一条写集豁免**，且是**由用户在本项目会话内下达的指令授权**（原文见上）。范围严格限定为「**在锁 FREE 分支追加一行输出**」；既有行逐字保留、锁 / permit / 台账 / 起环语义**一字不改**。
- 环 1 **必须**把这条豁免以 **append-only** 新节（§10）登记进 `docs/RELAY-ADAPTATION.md`，供后续环读取；**禁改** §3 清单本身（安装器专属）。

## 1. 基线（供本链起点核对，**勿沿用旧数**）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套）** | C23；C24–C32 未跑全量，沿用 |
| `relay-capture-encoding-selftest.ps1` | **80 / 0** | C32 收官 |
| `relay-capture-encoding-selftest.cjs` | **54 / 0** | C32 收官 |
| `ps-decode-selftest.cjs` | **35 / 0** | C30 环 3/4 |
| 夹具守卫 / 跑批器 / 差分器 / 链环守卫 | **52/0 · 162/0 · 185/0 · 46/46** | C30 |
| typecheck / build | RC0 | C30 环 3 |
| MCP 工具数 | **27** | 红线，不得增减 |
| 新增依赖 | **0** | — |
| git 基线 | `HEAD == origin/main == 1442897` | C32 收官 |

## 2. C33 四环设计

### 环 1 · 取证与口径裁定（**只读驱动 + 一处 append-only 登记**）

1. **落点与消费方普查**：逐条确认 `SPAWN_HINT` 的产生点（`relay-spawn.ps1` 锁 FREE 分支）、全部出现位置（`rg SPAWN_HINT`）、全部潜在消费方（`start-relay.ps1` / `relay-chain-guard.cjs` / `relay-watch.ps1` / 两个自测）⇒ 证明「加一行不影响任何既有消费方」。
2. **结构化行形状裁定**（本环唯一设计决策，必须落成可判定规则）：
   - 前缀固定 `SPAWN_HINT_V1 `，紧跟在既有自由文本行的**其后**（既有行内容与行序**逐字不动**）；
   - 键值形如 `key=value`，**值内禁空格**；`hint` 的 argv 用 `|` 分隔（例：`hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>`）；
   - 必含键至少：`reason` / `holder` / `action` / `hint_argv`（`holder` 为空时值为空串，**不得**省略该键，避免解析器靠位置猜）；
   - **不得**在本行携带任何新语义（不改锁行为、不改 permit、不改台账、不新增退出码）。
3. **负例裁定**：至少一条负例（例：驱动被改动后该行缺 `reason=` / 值内出现空格 / 键序被换 ⇒ 断言必须真红），负例**必须是断言级红**，不得靠“文本里没有”这种空判。
4. **豁免登记**：向 `docs/RELAY-ADAPTATION.md` **append-only** 追加 §10「C33 写集豁免」（时间戳 + 授权来源 + 精确范围 + 越界即 blocked），**禁改** §3。
5. 产出 `docs/relay/stage-1-inventory.md`（⚠ 先把 C32 同名产物复制为 `stage-1-c32-inventory.md`，**复制不删原件**）。

### 环 2 · 实施（驱动追加一行 + 既有自测只增断言）

- `docs/relay/relay-spawn.ps1`：在锁 FREE 分支**追加一行** `SPAWN_HINT_V1 ...`（既有 `Say ("SPAWN_HINT ...")` 那一行**逐字保留**）；**除此之外该文件一个字节都不改**。
- `tools/relay-capture-encoding-selftest.ps1`：在既有 G 组（或紧邻的合适组）**只增断言** —— 正例（干跑锁 FREE 情形下输出里有一行 `SPAWN_HINT_V1`，且各键齐全、值内无空格）+ 负例（把驱动文本按形状规则解析，喂入缺键 / 含空格值 / 错序三种畸形样本，断言解析器判红）。
- `tools/relay-capture-encoding-selftest.cjs`：同步**只增断言**（源码不变量：新行存在、既有行仍在、既有行内容未变；计数只增不减）。
- 字节纪律：`.ps1` 无 BOM、LF；`.cjs` 无 BOM、CR=0；**不改** `relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1`；零新增依赖。
- 若环 1 判定确有必要，可对 `docs/RELAY-ADAPTATION.md` 再追加一条**只增**说明（**禁改** §3/§4/§5）。

### 环 3 · 实测对拍 + 门禁全绿

- 单跑新组：正例真绿、负例真红、夹具清理（临时产物只落 `C:/Temp/`，不留残留）。
- 门禁全绿：`ps-decode-selftest` 35/0 · `relay-capture-encoding-selftest.ps1`（**≥80 + 新增**）/0 · `.cjs`（**≥54 + 新增**）/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` 162/0 · `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27** · 9223 listeners = 0。
- **不得真起第二条链、不得占真锁**；9223 全程不碰；8898 在位夹具不得无主静默 kill。
- 不跑全量 L1 ⇒ 基线沿用 **3202 / 0 / 4**。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C32 四份同名产物为 `stage-{1,2,3,4}-c32-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：git commit + push（**禁 `git add -A` / `git add .`**）；活台账 move 腾位；README 目录行 + 新 `## 5.182` + §8「当前状态（2026-12-06 · C33）」；`task.md` 第一百七十七阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得**起不存在的第 5 环。

## 3. 红线（本链专用）

- **写集（逐条列全）**：
  - `docs/relay/relay-spawn.ps1` —— **唯一豁免项**，且范围严格限定为「**在锁 FREE 分支追加一行 `SPAWN_HINT_V1 ...` 输出**」：既有 `SPAWN_HINT` 文本行**逐字保留**（内容与相对行序都不动）；**除这一行外该文件零改动**；锁 / permit / 台账 / 起环语义**一字不改**；越界即 `blocked`。
  - `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` —— **只增断言**，不放宽、不删改既有断言。
  - `docs/relay/stage-*-inventory.md` + `docs/relay/stage-*-c32-inventory.md` + `docs/relay/c33-stage{1,2,3,4}-{append,done}.json` + `docs/relay/next-relay-prompt.txt`。
  - `docs/RELAY-ADAPTATION.md` —— **append-only**（只追加新节，禁改 §3/§4/§5）。
  - 台账 patch（只经 `docs/relay/relay-ledger.ps1` 闸门）。
  - **产品码零改动**；MCP 恒 **27**；零新增依赖。
- **不改驱动语义**：`relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1` 一个字节都不改；`relay-spawn.ps1` 只允许上述那一行。
- **只读**：自测不得联网、不得写工作树、不得写锁、不得起会话；临时产物只落 `C:/Temp/`。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**9223 全程不碰**；禁止无主静默 kill 进程。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字保留，随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
- 5 个链前遗留 untracked **不提交也不删**；`C:\Temp\c33-*` 与既有 `c27-*`~`c32-*` 证据目录一律不删。

## 4. 起链（激活会话执行，B33 裁决后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 -PlanDoc docs/plan-relay-next29.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零改动：SPAWN_HINT 落点与消费方普查 + 结构化行形状裁定 + 豁免登记）; 2. 实施（驱动追加一行 SPAWN_HINT_V1 + 既有自测只增断言）; 3. 实测对拍（正负例 + 门禁全绿）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传**仓库相对路径**；**不传** `-ExpectedHostProject`（本仓无 `host-project.txt`，沿用 C32 做法）。
起链后按 `docs/relay/ACTIVATION-PROMPT.txt` STEP 2 用
`relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`
（建议 detached `Start-Process`，输出重定向到 `C:\Temp\`）。

## 5. 铁律提醒（沿用 C21–C32）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写；末环按 C28/C29 配方改为「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」须三证核对（台账该环 `done` + `c33-stageN-done.json` + 产物无占位残留标记）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`（+`bump_current_stage`/`next_session_id`）一笔；末环 `set_status=done` 与 `stage_done` 同笔。
- 本链**只扩驱动一行 + 扩既有自测**；是否把新组接入其它门禁不擅自定义，留给环 1 裁定。

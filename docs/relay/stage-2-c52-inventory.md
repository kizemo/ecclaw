# C52 · 环 2 产物 · B2 端到端（双 pid + link 存活时已释放的时序表 · 环 1 提前量复核）

> 链 `relay-chain-20261217-230548`（tag `1217-2305`）· 环 `relay-02of04` · 会话 `62702c27-074f-4600-891b-a183a2dffc9f`
> 运行时 `cc-haha` · 模型 `MiniMax-M3.1-Flash` · 时间窗 2026-12-17 23:19:55 → 23:2x (+08:00)
> 唯一写集：`docs/relay/stage-2-c52-inventory.md`（本文件）+ 台账 patch 文件 + `docs/relay/next-relay-prompt.txt` 副本
> 判据取样点：X3b（环 2 部分）· 环 1 提前量复核 · §7 wiring 红取样一次；X1/X2/X3a 已由环 1 取样，X5/X6 环 3 取样，X7 环 4 取样

## 0. 一句话结论

**B2 端到端成立**：本环 attempt `a-20261217-231955-6607507e` 记了**双 pid**（runtime `401296` + driver `383532`，两者实测同时活），且**释放先于退出**——环 1 的 attempt 在 **23:19:44** 被自己闭合（`ended_by=0362e049`），而**环 1 的 driver（249028）与 sidecar（246952）此刻仍然活着**（23:2x 实测），即「stage 已释放、本 link 未退出」这一形态**不是推论而是当场可复核的活进程事实**；环 2 于 23:19:55 claim stage 2，比环 1 的释放只晚 **11 秒**，而此时环 1 的 link 还活着 ⇒ **嵌套链里 stage 提前释放**（B2 语义）在真链上被实证。

## 1. 本环 attempt 身份与双 pid（X3b · 环 2 部分）

取样源：`docs/relay/.spawn-inflight.json`（末条 attempt）+ `Get-CimInstance Win32_Process`（活进程）。

| 项 | 实测值 |
|---|---|
| attempt id | `a-20261217-231955-6607507e` |
| stage / session_id | `2` / `62702c27-074f-4600-891b-a183a2dffc9f`（= 本环 `RELAY_SESSION_ID`） |
| runtime pid | `401296` · `claude-sidecar-x86_64-pc-windows-msvc.exe` · **born 23:20:00** · 命令行 `--session-id 62702c27-…` · 活 |
| driver pid | `383532` · `pwsh.exe -NoProfile … relay-spawn.ps1 -Runtime cc-haha -Model MiniMax-M3.1-Flash -PromptFile … -Execute -AdoptLock` · **born 23:19:51** · 活 |
| 双 pid 合证 | `pid>0` 且 `driver_pid>0`，且**两个 pid 同时存活** ⇒ 记的是真双 pid（不是单 pid 占位） |
| state / started_at | `starting` / `2026-12-17T23:19:55.1452414+08:00`（取样时刻） |

**stage 占用实证**（本环闭合前）：`relay-lock.ps1 -Action inflight-check -Stage 2` ⇒

```
SPAWN_REFUSED reason=stage_already_spawned stage=2 sid=62702c27-074f-4600-891b-a183a2dffc9f pid=401296 attempt=a-20261217-231955-6607507e state=starting started_at=12/17/2026 23:19:55
```

exit code = **5** ⇒ 本环 attempt 此刻**确实占着 stage 2**，且闸门输出里带上了 runtime pid（`pid=401296`）⇒ 双 pid 的 runtime 侧在闸门视角里是活的。

> 取证口径说明（如实登记）：`SPAWN_INFLIGHT_CLAIMED` 字样**不落盘**（同环 1 §2 O-2，链外取证铁律），本环沿用**结构性形态取样**（attempt 落盘 + 拒绝记录 + 活进程），不谎称抓到字面行。

## 2. 时序表（环 1 → 环 2 · 全部为本链实测）

| 时刻 (+08:00) | 事件 | 证据 |
|---|---|---|
| 23:05:28 | 探针 attempt `a-20261217-230528-9cee1357`（stage 2 · 别的 session `7a6cc984` · pid 39376） | `.spawn-inflight.json` |
| 23:05:49 | 链 `relay-chain-20261217-230548` 起链，prompt 渲染 | `docs/relay.json` `started_at` |
| 23:07:57 | **环 1 driver 出生** `249028`（`relay-spawn.ps1 … -Execute -AdoptLock`） | `Win32_Process.CreationDate` |
| 23:08:00.93 | 环 1 attempt `a-20261217-230801-30d3d31c` claim（stage 1 · pid 246952 / driver 249028）⇒ 探针在飞而 claim 成功 | `.spawn-inflight.json`（环 1 §2 X1） |
| 23:08:05 | 环 1 sidecar 出生 `246952`（`--session-id 0362e049-…`） | `Win32_Process.CreationDate` |
| 23:14:12 | 探针闭合（环 1 收尾前清零 · X4） | `.spawn-inflight.json` `a-20261217-230528-9cee1357` state=finished |
| 23:17:29.65 | 环 1 台账 `stage_done=1 + bump_current_stage + next_session_id` 落盘 | `docs/relay.json` `stages[0].finished_at`；文件 mtime 23:17:30 |
| 23:19:18 | 环 1 写下一环 prompt 副本（stage-2 形态） | `next-relay-prompt.txt` mtime |
| 23:19:32 | 环 1 写本链产物 `stage-1-c52-inventory.md` | 文件 mtime |
| **23:19:44.35** | **环 1 闭合自己的 attempt**（B2 自闭合）：`state=finished` · `ended_by=0362e049-…`（**自闭合**，非 `gate:auto-clear`） | `.spawn-inflight.json` `a-20261217-230801-30d3d31c` |
| 23:19:51 | **环 2 driver 出生** `383532` | `Win32_Process.CreationDate` |
| 23:19:55.15 | **环 2 attempt claim**（stage 2 · pid 401296 / driver 383532）⇒ 距环 1 释放 stage 1 仅 **11 s** | `.spawn-inflight.json` |
| 23:20:00 | 环 2 sidecar 出生 `401296` | `Win32_Process.CreationDate` |
| 23:20:49 | 本环 lock renew（`LOCK_RENEWED holder=62702c27-… ttl_s=5400`） | `relay-lock.ps1 -Action renew` |

## 3. 环 1 提前量复核（X3b · 环 1 部分）⇒ **成立（活进程当场可复核）**

判据：环 1 在**自己 link 仍存活**时已释放 stage 1（释放 ≠ 退出 ⇒ 有提前量）。

| 证据 | 事实 |
|---|---|
| 释放时刻 | 环 1 attempt `a-20261217-230801-30d3d31c` 于 **23:19:44.35** 变为终态 `finished`，`ended_by=0362e049-90a5-4306-81f7-916cb6ed2fae`（**环 1 自己**）⇒ 不是驱动回卷后的 `gate:auto-clear`，是 **B2 自闭合** |
| link 仍活 | **23:2x 实测**：`Win32_Process` 中 `249028`（环 1 driver，`relay-spawn.ps1`）与 `246952`（环 1 sidecar，`--session-id 0362e049-…`）**均仍在运行**（ring 1 命令行逐字含 `RELAY_STAGE=1 / RELAY_LINK=relay-01of04 / RELAY_ARTIFACT=docs/relay/stage-1-c52-inventory.md`） |
| 提前量的成因 | AGENT-RELAY §15.2：CLI 运行时的环是**嵌套**的 —— 驱动同步等整条内链跑完才退出 ⇒ 不交棒不退出 ⇒ 「stage 释放」与「link 退出」天然分属两个时刻，B2 把前一个时刻**提前**到交棒前 |
| 提前量的**实测下界** | 环 1 释放于 23:19:44，而环 1 的 link 至少活到**环 4 结束、整链回卷** ⇒ 提前量 ≫ 11 分钟；环 1 的 driver 此刻仍在等环 2/3/4 的内链 ⇒ 这正是「嵌套链」形态的当场证据 |

⇒ **环 1 提前量成立**；且与环 2 的 23:19:55 claim 合并看，构成「**上一环 link 仍活着，其 stage 已被释放，下一环照常 claim 成功**」的完整链条 —— 这正是 B2 端到端要证明的形态。

> 诚实标注：本环**没有**把环 1 闭合后的 `inflight-check -Stage 1` 输出存进仓内（AGENT-RELAY §15.1：闭合之后不得再写仓内任何文件；环 1 同样遵守）。可复核的仓内替代证据是：attempt 记录的**终态 + `ended_by=环 1 会话 id`**，加上**环 1 driver/sidecar 进程仍活**这一活进程事实。

## 4. 本环的「闭合 → 释放 → 复核」序列（按 §15.1 排在最后）

本环顺序（与 §15.1 一致）：**产物（本文件）→ 台账三笔 → 下一环 prompt 副本 → 闭合自己的 attempt → `inflight-check -Stage 2` 复核 → 起下一环**。

- 闭合命令（下一环 prompt 的 B2 句逐字同款）：`relay-lock.ps1 -Action inflight-record -SessionId 62702c27-074f-4600-891b-a183a2dffc9f -State finished`
- 复核命令：`relay-lock.ps1 -Action inflight-check -Stage 2` ⇒ 期望 `SPAWN_INFLIGHT none stage=2`
- 该复核输出**不进仓内文件**（§15.1），落点是**本环最终回复**；仓内可复核的等价事实 = `.spawn-inflight.json` 中本环 attempt 变终态（`state=finished` · `ended_by=62702c27-…`）。
- **给环 3 的取样请求**：环 3 起链后立刻跑 `relay-lock.ps1 -Action inflight-check -Stage 2`（应 `none`），并同时用 `Get-CimInstance Win32_Process` 核对 pid `401296` / `383532` **仍活** ⇒ 即为「环 2 的 link 活着而 stage 2 已释放」的**独立复核**（与 §3 对环 1 的复核同构）。

## 5. 环 1 §7 的 wiring 红取样一次（判「链外既有红」还是「本链引入」）⇒ **链外既有红**

命令与输出（逐字，exit 1）：

```
node tools/relay-wiring-check.cjs
WIRING_CHECK action=fail code=render_mismatch
  in_prompt=…-Execute -AdoptLock(the driver reads next_session_id …). LAST STAGE: … never delete it.
  rendered=…-Execute -AdoptLock
```

判定依据（三条）：

1. **本链零 tracked 改动**：`git status --short` 只有 `??`（未跟踪新增：计划文 / 台账 / patch / 产物），**没有任何 ` M`** ⇒ `docs/relay/start-relay.ps1` 与 `tools/relay-wiring-check.cjs` 的字节**未被本链碰过**。
2. **缺陷字节在链外 commit**：`0f315e1`（链前，2026-12-17 落地于 `origin/main`）把 CLI 分支的 `' (the driver reads …'`（有空格）改成 `'(the driver reads …'`（无空格），而 `tools/relay-wiring-check.cjs:51` 的 `PROMPT_MARKER_END = ' (the driver reads'`（带前导空格）⇒ 标记匹配不上。
3. **本链的 prompt 自起链即坏**：链的 prompt 是 **23:05:49 起链时**渲染的产物，早于本链任何写入 ⇒ 即便链外此刻修好装置，本链在跑的 prompt 仍是坏文本（与环 1 §7 的推断一致，本环已实测确认）。

⇒ **X5 的 wiring 项在环 3 预计仍红，且是链外既有红**，不是本链引入；修哪一侧属**链外人工裁决**（本链 `docs/relay/*.ps1` 只读、`tools/` 属产品码 ⇒ 链内不可修）。

## 6. 纪律自证（本环）

| 项 | 状态 |
|---|---|
| 产品码改动 | **零**（`git status --short` 无 ` M`；`electron/` `src/` `tools/` `resources/` 未碰） |
| 装置改动 | **零**（`docs/relay/*.ps1` 只读；`docs/relay.json` 与 patch 文件只经闸门写） |
| git 写 | **零**（无 commit / push / tag / stash / checkout） |
| 文件删除 | **零** |
| 探针残留 | **零**（探针 attempt 23:14:12 已闭合，pid 39376 已停；链外临时目录 `C:\Temp\c52-probe\` 不在仓内） |
| L1 全量 | **未跑**（红线 9：只有环 3 跑全量 L1） |
| 门禁四表 | 本环只按环 1 交棒要求取样了 **wiring** 一项（红·链外既有）；guard / capture / ps-decode 由环 3 取样 |
| 台账写 | 走闸门三笔（`append_stage` → `stage_session_id` → `stage_done`+`bump_current_stage`+`next_session_id`+`notes_append`），各自 `-DryRun` → `-Action commit -ExpectSha256` |
| 历史归档件 | `docs/relay/stage-{1,2,3,4}-inventory.md`、`stage-*-c50/c51-*.md` 字节未动；本链产物用链专属名 `stage-2-c52-inventory.md` |
| 链前遗留三件 untracked | `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` 不提交不删 |

## 7. 交棒（环 3）

### 7.1 环 3 任务（计划文 §2）

**门禁四表 + L1 基线**：guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring（**预计红 · 链外既有红**，见 §5）+ 全量 L1 与起链快照对拍（**三项等值口径**：112 套 / 断言总数 3512 / SKIP 5；FAIL 只允许 provider 月度额度型红 · `aliyun-maas/qwen3.8-max` 重置 2026-12-27 00:00 +08:00 ⇒ 12-27 之后才可复跑翻字面判词）。

### 7.2 环 3 必做的两条取样（环 2 交接）

1. `relay-lock.ps1 -Action inflight-check -Stage 2` ⇒ 期望 `SPAWN_INFLIGHT none stage=2`（环 2 已闭合）；
2. `Get-CimInstance Win32_Process` 核对 pid `401296`（环 2 sidecar）与 `383532`（环 2 driver）**仍活** ⇒ 与 §3 对环 1 的复核同构，构成「**环 2 的 link 活着而 stage 2 已释放**」的独立复核。

### 7.3 下一环 prompt 副本的实际改动

沿用环 1 的**八处推进**口径（环号推进 + STAGE PLAN 行改写），本环实际改动与环 1 同构：

| # | 位置 | 改动 |
|---|---|---|
| 1–4 | 头四行 | `RELAY_STAGE=2→3` · `RELAY_LINK=relay-02of04→relay-03of04` · `RELAY_ARTIFACT=stage-2→stage-3-c52-inventory.md` · `RELAY_SESSION_ID=62702c27→0ee29610-ebee-42f9-b6c5-79f783ddcea4`（= 台账 `next_session_id`） |
| 5 | CHAIN 头行 `\| link … \|` | `relay-02of04 → relay-03of04` |
| 6 | 阶段句 | `You are relay stage 2 … → You are relay stage 3 …` |
| 7 | session 命名句 | `this link is relay-02of04, the next one is relay-03of04- → this link is relay-03of04, the next one is relay-04of04-`（C9 先例：两端一起推进） |
| 8 | completion rule 五个 clause | `RELAY_STAGE=2→3 / 3→4` · `"relay stage 2→3 / 3→4"` · `RELAY_ARTIFACT=stage-2→stage-3 / stage-3→stage-4` · `RELAY_SESSION_ID=62702c27→0ee29610` · `RELAY_LINK=relay-02of04→relay-03of04 / relay-03of04→relay-04of04` |
| 9 | **STAGE PLAN 行（语义改动）** | `2. stage 2 B2 端到端（…）` → `3. stage 3 门禁四表 + L1 基线（guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring + 全量 L1 三项等值对拍）` —— 同环 1 §10.3 的「有意的越界」：启动器硬编码兜底恒写 `1. stage 1 scope inventory`（本链 `stage_titles=null`）⇒ 不改则环 3 会读到错的任务行。口径取自计划文 §2 环 3 行。 |

- 改动方式：**逐条精确替换**（`Edit` 工具，命中即唯一；不匹配则报错且不写盘），未动：目标句 · READ FIRST 清单 · 工具白名单 · B2 句（`inflight-record -SessionId` + `inflight-check -Stage`）· `then start the next link with: …` 命令段 · `LAST STAGE:` 段 · `never delete it.` 尾句。
- 写后回读校验：**18 项必须存在（missing=0）· 5 项必须消失（bad_hit=0）**（校验脚本输出 `must=18 missing=0 [] bad_hit=0 []`）。
- 本环（stage-2 形态）的 prompt 副本留在链外 `C:\Temp\c52-stage2\prompt-stage2.txt`（8475 字节，mtime 23:19:18，取证用，不在仓内）。

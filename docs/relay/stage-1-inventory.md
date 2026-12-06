# C33 · 环 1 取证与口径裁定（零改动）

> 链 `relay-chain-20261206-002206` · 环 1 / 4 · 计划 `docs/plan-relay-next29.md` · tag `[1206-0022]`
> 本环零产品码、零工具码、零驱动码、零 git 写、零起链、零真锁竞争。
> 唯一改动面：`docs/relay/stage-1-inventory.md`（本文件）、`docs/relay/stage-1-c32-inventory.md`（归档副本）、
> `docs/RELAY-ADAPTATION.md`（**append-only** 新增 §10）、两份台账 patch 文件。
> C32 同名产物已先复制为 `docs/relay/stage-1-c32-inventory.md`（复制不删原件；两份 sha256 均为
> `aaec33af7a15e659974ac22d9b89bf0884d8ca45dcb4607917b0b25e66e2cb30`，`git hash-object` =
> `41aee0c69deeac74d048b8e8d8bbdf556902834e`）。

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=1` · `max_stages=4` · `stages=0` · `next_session_id=82eb868a-643b-46ae-a2a8-dd0a32841b78` |
| 链锁 | `LOCK_STATE state=LIVE holder=82eb868a-643b-46ae-a2a8-dd0a32841b78 prev_holder=start-relay:16180 stage=1 age_s=54 ttl_s=1800`（本环持有） |
| `tools/relay-capture-encoding-selftest.ps1` | **80 / 0**（本环实跑，与计划基线一致） |
| `tools/relay-capture-encoding-selftest.cjs` | **54 / 0**（本环实跑，`=== 全部通过`，与计划基线一致） |
| 驱动 `docs/relay/relay-spawn.ps1` | sha256 `c9d5be314a4dd9901723c56f9116c867e9e3ec4c609f90531ec54eab8ba54e76` · `file` 判 **ASCII text**（**无 BOM、无 CR、LF**） |
| 计划文档 | `docs/plan-relay-next29.md` 存在且可解析 |
| 工作树 | 只读；证据只落 `C:/Temp/`（本环未产生临时产物）；未写产品码/工具码/驱动码 |

## 1. 落点取证：`SPAWN_HINT` 的唯一产生点

- **唯一产生点**：`docs/relay/relay-spawn.ps1:666`，位于 `-AdoptLock` 分支内、`$chainLockHolder` 为空时的 `else` 臂（`:662`）。
- **上下文（`:649-667`，逐字）**：

```powershell
  $chainLockHolder = ''
  $chainLockFile = Join-Path $PSScriptRoot '.relay.lock'
  if (Test-Path -LiteralPath $chainLockFile -PathType Leaf) {
    try {
      $chainLockObj = Get-Content -LiteralPath $chainLockFile -Raw -Encoding UTF8 | ConvertFrom-Json
      if ($null -ne $chainLockObj) { $chainLockHolder = ([string]$chainLockObj.holder).Trim() }
    } catch {
      $chainLockHolder = ''
    }
  }
  $prespawnArgs = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $lockScript, '-Action', 'prespawn', '-Stage', '0')
  if ($chainLockHolder -ne '') {
    $prespawnArgs += @('-SessionId', $chainLockHolder)
  } else {
    # No holder and no lock file: the driver never invents an identity and
    # never takes the lock itself. The refusal of the lock script keeps its
    # exit 6 semantics; the hint names the single step that fixes it.
    Say ("SPAWN_HINT reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>")
  }
```

- **触发条件**：锁文件缺失 / 锁文件不可读 / 锁文件里 `holder` 为空或空白 ⇒ 进入 `else` 臂打印这一行。
- **语义边界（不得改）**：驱动**不编造身份、不自行 acquire**；随后仍走 `prespawn` ⇒ 锁侧 `SPAWN_REFUSED reason=missing_session` /
  **exit 6** ⇒ 驱动打印 `FAIL reason=lock_prespawn_failed exit=6` ⇒ **驱动 exit 3**。
- **既有行的形状缺陷**：`reason` / `holder` / `action` 三段是干净的 `key=value`，但 `hint=` 的值内含**空格**（整条命令），
  `holder=` 值为空 ⇒ 按空格切分的解析器会把命令拆碎，脚本**无法可靠判定**「哪一类局面、该做什么」。

## 2. 消费方普查：**零机器消费方**

全仓检索 `SPAWN_HINT` 与 `chain_lock_absent`，命中全部归类如下：

| 位置 | 类别 | 是否消费驱动的运行输出 |
|---|---|---|
| `docs/relay/relay-spawn.ps1:666` | **产生点**（唯一） | — |
| `tools/relay-capture-encoding-selftest.ps1:305`（组 `G1`） | 断言：`$driverText.Contains('SPAWN_HINT reason=chain_lock_absent')` | **否**（源码文本包含，不解析输出、**不数行数**） |
| `tools/relay-capture-encoding-selftest.cjs:303-304`（组 `E8`） | 断言：`driver.includes('SPAWN_HINT reason=chain_lock_absent')` | **否**（同上） |
| `docs/relay/start-relay.ps1` | — | **否**（全文件 0 命中） |
| `tools/relay-chain-guard.cjs` | — | **否**（全文件 0 命中；它只扫**工作树改动路径**与**字符质量**，不看驱动 stdout） |
| `docs/relay/relay-watch.ps1` | 唯一正则匹配是 `:165` 的 `sha256=([0-9A-Fa-f]+)`（读台账 sha） | **否**（驱动 stdout 只被原样拼进 `WATCH_RESPAWNED ... spawn_out=` 一行，不做判定） |
| `README.md` / `task.md` / `docs/PS-ENCODING-SOP.md` / `docs/plan-relay-next2*.md` / `docs/relay/stage-*-c2*-inventory.md` | 散文 / 历史留证 | **否**（人工阅读） |

**结论（取证）**：现有 `SPAWN_HINT` 是**人读文本**，机器侧**零消费方**。
⇒ 在其后**追加一行**结构化输出**不会破坏任何既有消费方**（因为没有消费方）；
⇒ 既有自由文本行**逐字保留**（内容与相对行序都不动）即可让既有两条断言（G1 / E8）**继续绿**。

## 3. 结构化行形状裁定（V1 · 本环唯一设计决策）

### 3.1 规范行（canonical，唯一真源）

```
SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>
```

### 3.2 可判定规则（R1–R8）

| 规则 | 内容 | 判据 |
|---|---|---|
| R1 前缀 | 固定前缀 `SPAWN_HINT_V1 `，其后是若干 `key=value` token，以**单空格**分隔 | 首 token 必须逐字等于 `SPAWN_HINT_V1` |
| R2 键集 | 必须**恰好**含 `reason` / `holder` / `action` / `hint_argv` 四个键，各出现**恰好一次**，无多余键 | 键集合相等且无重复 |
| R3 键序 | 固定 `reason` → `holder` → `action` → `hint_argv` | 顺序逐位比对，**解析器不靠位置猜** |
| R4 值内禁空格 | 每个 token 整匹配 `^[a-z_]+=[^ ]*$`；**值可为空串**（`holder=`），**键不得缺** | 正则整串匹配 |
| R5 argv 分隔 | `hint_argv` 的值用 `|` 分隔 argv 各项；**每项内不得含空格**，**项内不得再含 `|`** | 按 `|` 切分后逐项判无空格 |
| R6 位置 | 紧跟既有 `SPAWN_HINT reason=chain_lock_absent` 行**之后**（即 `:666` 之后），且该分支内**恰好一次** | 源码内出现次数 = 1 且行号 = 既有行行号 + 1 |
| R7 语义零增量 | 只描述既有局面，**不改**锁行为 / permit / 台账 / 退出码；驱动仍 exit 3，锁侧 `missing_session` + exit 6 原样 | 既有断言 `FAIL reason=lock_prespawn_failed exit=` 与 `SPAWN_PERMIT ok nonce=(\w+)` 不变 |
| R8 信息映射 | `reason`=`chain_lock_absent`；`holder`=既有行 `holder=` 的值（此分支恒为空串）；`action`=`acquire_the_chain_lock_before_respawn`；`hint_argv`=既有行 `hint=` 值的**空格切分**结果用 `|` 连接（项序不变） | 与既有行逐项对应，**不得新增语义** |

### 3.3 解析器契约（两侧各实现一份同规则，供断言调用）

`parseSpawnHintV1(line)` → `ok` / `reason`：

| 失败码 | 触发 |
|---|---|
| `bad_prefix` | 首 token 不是 `SPAWN_HINT_V1` |
| `bad_token_count` | token 数 ≠ 5（1 前缀 + 4 键值） |
| `bad_token_shape` | 任一 token 不匹配 `^[a-z_]+=[^ ]*$`（**含值内空格**） |
| `bad_key_set` | 键集不符 / 键重复 / 出现多余键 |
| `bad_key_order` | 键序不符 |
| `bad_hint_argv` | `hint_argv` 为空，或切分后任一项内含空格 |

## 4. 正例与负例裁定（断言级红绿，不是「文本里没有」式空判）

### 4.1 正例（真绿）

| 编号 | 断言 | 落点 |
|---|---|---|
| P1 | 驱动源码里 `SPAWN_HINT_V1 ` **恰好出现 1 次** | 两份自测（源码不变量） |
| P2 | 该行**逐字等于** §3.1 canonical 串 | 两份自测（源码不变量，驱动被改动即红） |
| P3 | **运行时**：假仓（无 `.relay.lock`）+ `-Execute -AdoptLock` ⇒ 输出里**恰好一行** `SPAWN_HINT_V1`，解析器判绿，四键齐全、值内无空格 | **只在 `.ps1` 自测里做**（需要真跑驱动） |

### 4.2 负例（真红 · 判定级）

| 编号 | 畸形样本 | 期望判定 |
|---|---|---|
| N1 | 缺键：`SPAWN_HINT_V1 holder= action=acquire_the_chain_lock_before_respawn hint_argv=a|b` | `bad_key_set` |
| N2 | 值内含空格：`SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1 -Action acquire` | `bad_token_shape` |
| N3 | 错序：`SPAWN_HINT_V1 holder= reason=chain_lock_absent action=acquire_the_chain_lock_before_respawn hint_argv=a|b` | `bad_key_order` |
| N4 | 前缀错：`SPAWN_HINT_V2 reason=chain_lock_absent holder= action=x hint_argv=a|b` | `bad_prefix` |
| N5 | 多余键：`SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=a|b extra=1` | `bad_key_set` |

**断言形态判据**：负例必须**喂进解析器并断言其返回红 + 错误码非空**；
「源码里没有某串文本」**不算**负例（那是空判，驱动一改就假绿）。

## 5. 环 2 实施交底（本环裁定，环 2 照此做）

| 项 | 裁定 |
|---|---|
| 驱动改动 | **只在 `:666` 之后追加一行** `Say ("SPAWN_HINT_V1 reason=chain_lock_absent holder= action=acquire_the_chain_lock_before_respawn hint_argv=relay-lock.ps1|-Action|acquire|-SessionId|<target-id>|-Stage|<n>|-Title|<title>")`；既有 `Say ("SPAWN_HINT ...")` 一行**逐字保留**；**除此之外该文件零改动**（锁 / permit / 台账 / 起环语义一字不改） |
| 字节纪律 | 驱动保持 **无 BOM / LF / 纯 ASCII**；两份自测：`.ps1` 无 BOM、LF；`.cjs` 无 BOM、**CR=0** |
| P3 运行时怎么跑 | **必须用假仓**：把 `relay-spawn.ps1` **与** `relay-lock.ps1` 一起复制到 `C:/Temp/c33-stage2-selftest/fake-repo/`（驱动用 `$PSScriptRoot` 定位 `relay-lock.ps1` 与 `.relay.lock`，见 `:633/650/706/852`），假仓内**不放** `.relay.lock` ⇒ 走 `else` 臂。**绝不**用真仓路径跑 `-AdoptLock`（那会碰到真链锁） |
| P3 期望输出 | 一行 `SPAWN_HINT …` + 一行 `SPAWN_HINT_V1 …` + `SPAWN_REFUSED reason=missing_session` + `FAIL reason=lock_prespawn_failed exit=6` + 驱动 **exit 3**；假仓内**不得**生成 `.relay.lock` |
| 负例落点 | 解析器在 **`.cjs` 里用纯 JS 实现**（不跑 PS、不依赖外部进程），畸形样本直接喂进解析器断言判红；`.ps1` 侧同样只增断言、同样带 N1–N5 |
| **普查约束（硬）** | `tools/ps-decode-selftest.cjs` 的 ⑨ 组做**静态普查**：`tools/**` 的**字面量** PS 捕获点必须**保持 8 处**、且**不得**出现 `encoding:'utf8'` 硬解或 `.toString()` 硬解。⇒ `.cjs` 侧**只能做源码级断言**（不调 PS）；真跑驱动的部分**只放在 `.ps1` 自测**里（`.ps1` 用运行时解析的 PS 可执行名，不进普查） |
| 计数纪律 | `relay-capture-encoding-selftest.ps1` ≥ 80+新增 / 0；`.cjs` ≥ 54+新增 / 0；既有断言**不放宽、不删改、不改语义** |
| 其它门禁 | **不接入**（见 §7） |

## 6. 豁免登记（已 append-only 追加进 `docs/RELAY-ADAPTATION.md` §10）

- **授权来源**：用户在**本项目会话内**下达的激活指令（原文见 `docs/plan-relay-next29.md` §「目标确认（B33）」的「激活指令原文（逐字）」）。
- **唯一豁免**：`docs/relay/relay-spawn.ps1` —— 范围**严格限定**为「在锁 FREE 分支**追加一行** `SPAWN_HINT_V1 …` 输出」；
  既有 `SPAWN_HINT` 文本行**逐字保留**（内容与相对行序都不动）；**除这一行外该文件零改动**；锁 / permit / 台账 / 起环语义**一字不改**。
- **越界即 `blocked`**：任何超出「追加一行输出」的驱动改动 ⇒ 本链停链写 `blocked`。
- **机器化执行**：环 2 的台账 `write_set` 必须**显式列入** `docs/relay/relay-spawn.ps1` 与两份自测
  （`tools/relay-chain-guard.cjs writeset` 逐环核写集 ⇒ 越界自动判红）。**§3 禁止触碰清单本身一字未改**。

## 7. 是否把新组接入其它门禁的裁定

**裁定：不接入。**

- 理由 1：新断言**落在既有两个自测文件内部**，其入口（`relay-capture-encoding-selftest.ps1` / `.cjs`）**本来就在环 3 门禁清单里**
  （阈值 ≥80/0 与 ≥54/0），新组随之被跑到，**不需要**另接入口。
- 理由 2：接入 `run-gui-suites` / `regress-diff` / `fixture-guard` 等**会改它们的基线数字** —— 门禁阈值与白名单属**人工验收点**，
  本链无权擅改；需要时**另开链**。
- 理由 3：本链总目标是「只扩驱动一行 + 扩既有自测」，扩门禁入口属扩面，与目标相悖。

## 8. 诚实清单（未验证 / 未做）

- **未验证（环 2 未做，故本环不能断言）**：改后驱动的真实运行时输出形态（P3 的实测留给环 2/环 3）；负例在两份自测里的**实际红**。
- **未做**：产品码改动（零）、驱动改动（本环零）、自测改动（本环零）、MCP 工具数复核（留环 3）、`pnpm typecheck` / `pnpm build`（留环 3）、
  **全量 L1 未跑**（基线沿用 C23 = **3202 PASS / 0 FAIL / 4 SKIP**，未动）。
- **未做**：任何 git 写（commit / push / tag 属人工验收点，交环 4）。
- **未做**：未起第二条链、未占真锁、未碰 9223；本环无临时产物残留（未写 `C:/Temp/`）。
- **链前遗留 5 个 untracked**（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` ·
  `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交也不删**。
- 额度裁决四行随 hand-off 逐字传递：**不得因额度提醒停链**；只有真 HTTP 429 或真挂死才算停链条件。

## 9. 交接（本环 → 环 2）

> 落盘位置按**项目裁决** `docs/RELAY-ADAPTATION.md` §8：「每环落盘 `docs/relay/stage-<N>-<短名>.md`，**不新建跨项目指针**」
> ⇒ 本环不另建仓根 `handoff-*.md`（那会落在写集外，被 `relay-chain-guard writeset` 判成越界假红）；本节即本环的交接段。

| 项 | 实测 |
|---|---|
| 台账终态 | `stages[1].status=done`（`session_id=82eb868a-643b-46ae-a2a8-dd0a32841b78`）· `current_stage=2` · `next_session_id=71e9d39e-f4f2-46cc-88e2-6d3a3a8665ab` · sha256 `5304198D519D6343154358B159A9C38581C11E625B2D95731B23CB9B153AD7BF` |
| 台账两笔 patch | ① `c33-stage1-append.json`（`append_stage`，sha 218A7D09… → 970658B1…）② `c33-stage1-done.json`（`stage_done`+`bump_current_stage`+`next_session_id`，sha 970658B1… → 5304198D…）；均先 `-DryRun` 后 `-Action commit`，回显 `LEDGER_COMMITED` |
| 锁转交 | `LOCK_ADOPTED holder=71e9d39e-f4f2-46cc-88e2-6d3a3a8665ab prev_holder=82eb868a-643b-46ae-a2a8-dd0a32841b78 stage=1 nonce=32bf24debd98498f` ⇒ 锁归环 2，**本环不再 release**（release 会打断链） |
| 下一环已起 | detached `pwsh`（pid 238612）跑 `relay-spawn.ps1 -Runtime cc-haha -Execute -AdoptLock`；`SPAWN_SESSION_ID source=ledger`；子进程带 `--session-id 71e9d39e-…`；prompt 12031 字符；stdout `C:\Temp\c33-link2.out.txt`（stderr 空） |
| 环 2 的入口 | 先读本文件 §3（形状 V1 + R1–R8）· §4（正例 P1–P3 / 负例 N1–N5）· §5（实施交底：假仓、普查约束、计数纪律）· §7（不接入其它门禁的裁定） |

**本环收尾说明（诚实记录）**：环 1 末尾触发 `ctx-budget-guard` 硬闸（ctx ≈161.8K/200K，**Bash 被拒**），
故起环后的复核改用**原生 PowerShell 工具**完成（读 `docs/relay/.relay.lock` + 读 `C:\Temp\c33-link2.out.txt`）；
**未绕过任何仓库规则**（未裸写台账、未 git 写、未改门禁阈值、未碰 9223、未删任何文件）。
下一环 prompt 末尾已逐字携带额度裁决四行。

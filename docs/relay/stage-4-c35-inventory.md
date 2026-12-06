# C35 环 4 产物：收尾交接（台账终笔 + 放锁 + 交人工）

> 链 `relay-chain-20261206-151306` · 环 4 / 4（**末环**）· session `770ed786-0390-4462-a376-cbf1160e0190` · tag `[1206-1513]`
> 承接 `docs/relay/stage-3-inventory.md`（环 3 实测对拍，authoritative）。本环**只写收官产物**（4 个文件），产品码 / 工具码 / 驱动码 / 锁脚本 / 台账脚本 / 启动器 / 消费方 / supervisor **全部零改动**。
> C34 同名产物已先复制为 `docs/relay/stage-4-c34-inventory.md`（**复制不删原件**）。
> 本环**没有 git 写**、**没有删任何文件**、**没有起第 5 环**、**9223 全程未碰**。

---

## 0. 开工校验（本环开工时实测）

| 项 | 实测值 |
|---|---|
| `docs/relay.json` | `status=running` · `current_stage=4` · `max_stages=4`（本环 = `current_stage`，**未超** `max_stages`）· `stages=1:done,2:done,3:done` · `open_stages=0` |
| `docs/relay.json` `next_session_id` | `770ed786-0390-4462-a376-cbf1160e0190` = 本环 `RELAY_SESSION_ID`，**逐字一致** |
| 台账 sha256（本环第一笔 patch 提交前） | `446B5B612712EBEFC23F2AC40662CF3E35C23ABBF741A6CE944405B7EDF7BFB4` |
| 链锁 | `LOCK_STATE state=LIVE holder=770ed786-… prev_holder=8bb2ec6b-… ttl_s=1800`；本环开工后 `LOCK_RENEWED holder=770ed786-… heartbeat_at=2026-12-06T16:06:06 ttl_s=1800 ttl_source=recorded` |
| 活台账位置 | `docs/relay.json`（未跟踪文件），与 C34 链同形态 |

本环写集（已通过 `relay-ledger.ps1 -Action commit` 的 `append_stage` 登记进台账 stage 4）：

```
docs/relay/stage-4-inventory.md
docs/relay/stage-4-c34-inventory.md
docs/relay/c35-stage4-append.json
docs/relay/c35-stage4-done.json
```

`ledger_docs_append` = `docs\relay\stage-4-inventory.md`。

**本环写集里没有** `tools/relay-supervisor.cjs`、`tools/relay-lock-recover.cjs`、两个自测文件与 `docs/RELAY-ADAPTATION.md` —— 环 4 是收尾环，**不碰代码**；若门禁翻红需要改代码，那是人工验收点（写 `blocked` 停下），本环实测未触发（详见 §4 的如实差异记录）。

**本环是末环**：没有 `relay-05of04`，**不写** `next-relay-prompt.txt`，**不起**下一会话。

---

## 1. C34 同名产物归档（先 copy 再覆盖 · 四份全核）

| 文件 | `git hash-object` | 与 C34 原件比对 |
|---|---|---|
| `docs/relay/stage-1-c34-inventory.md` | `95ce468490026b9727360663289989624c310088` | = `HEAD:docs/relay/stage-1-inventory.md` ⇒ **MATCH** |
| `docs/relay/stage-2-c34-inventory.md` | `dc97f955f99c150d0aa6bdec6579446217527d2e` | = `HEAD:docs/relay/stage-2-inventory.md` ⇒ **MATCH** |
| `docs/relay/stage-3-c34-inventory.md` | `3fea86dc5b950b7c272a4e90d1ecb844da7d3618` | = `HEAD:docs/relay/stage-3-inventory.md` ⇒ **MATCH** |
| `docs/relay/stage-4-c34-inventory.md`（本环新建） | `e806939c02552b44007d8bd7924eef6d7d42ed6d` | = 覆盖前的 `docs/relay/stage-4-inventory.md` ⇒ **MATCH** |

环 1 / 环 2 / 环 3 各自的归档副本由各环在**自己覆盖同名产物之前**复制并双核（各环产物内已载），本环按 §7.2 口径**复核**了三份，全部逐字相同；环 4 的第四份由本环补齐（**先复制、后覆盖**，副本保留、原件未被删）。

⇒ C35 四环的 C34 同名归档**四份齐备**（1/2/3/4）。

---

## 2. 交付面复核（链内唯一新文件 + 只增断言 · 零产品码改动）

| 判据 | 实测 |
|---|---|
| 链内**唯一新文件** | `tools/relay-supervisor.cjs`（环 2 交付，本环**未改动一个字节**） |
| 两个自测的改动形态 | `git diff --stat` = `tools/relay-capture-encoding-selftest.cjs` **+186 行 0 删除** · `tools/relay-capture-encoding-selftest.ps1` **+208 行 0 删除** ⇒ **纯「只增断言」**，既有断言一字未改、无一条被放宽 |
| 链内改动文件总集 | `git diff --stat` = **7 个文件**：`docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/stage-{1,2,3}-inventory.md` · `tools/relay-capture-encoding-selftest.cjs` · `tools/relay-capture-encoding-selftest.ps1` |
| 驱动 / 锁脚本 / 启动器 / 台账脚本 / 看门狗 | `git status` 显示 `docs/relay/*.ps1` **零改动** ⇒ 全链未碰「禁止触碰清单」里的任何 `.ps1`（本链**无写集豁免**） |
| 消费方 `tools/relay-lock-recover.cjs` | **零改动**（只被调用） |
| `docs/RELAY-ADAPTATION.md` | **append-only 新增 §11**（§3 / §4 / §5 / §9 一字未改） |
| 产品码 / MCP 工具数 | 产品码零改动；MCP 恒 **27**（§3 实测） |

---

## 3. 门禁复跑（本环逐项一个数字 · 无代码改动 ⇒ 应与环 3 一致）

| 门禁 | 环 3 基线 | 环 4 复跑 | 结果 |
|---|---|---|---|
| `node tools/ps-decode-selftest.cjs` | 35 / 0 | **35 / 0** | ✅ 捕获点普查仍为 8，未被顶高 |
| `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | 193 / 0 | **193 / 0** | ✅ |
| `node tools/relay-capture-encoding-selftest.cjs` | 163 / 0 | **163 / 0** | ✅ |
| `node tools/fixture-guard.cjs --selftest` | 52 / 0 | **52 / 0** | ✅ |
| `node tools/run-gui-suites-selftest.cjs` | 162 / 0 | **160 / 2** | ⚠ **红**（见 §4，非 C35 回归） |
| `node tools/regress-diff-selftest.cjs` | 185 / 0 | **185 / 0** | ✅ |
| `node tools/relay-chain-guard.cjs --selftest` | 46 / 46 | **46 / 46** | ✅ |
| `pnpm typecheck` | RC0 | **RC0** | ✅ |
| `pnpm build` | RC0 | **RC0**（`✓ built in 326ms`） | ✅ |
| MCP 工具数（`resources/mcp/host-server.mjs`） | 27 | **27** | ✅ 恒定 |
| 端口 9223 listeners | 0 | **0** | ✅ 9223 全程未碰 |

**未跑全量 L1**：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，本链未刷新该基线，也未跑任何 GUI 套件。

---

## 4. 复跑差异的如实记录：`run-gui-suites-selftest` 160 / 2（**不是 C35 回归**）

### 4.1 现象

本环复跑该自测 **3 次**（16:10 / 16:15 / 16:20），三次结果**逐字相同**：**PASS 160 / FAIL 2**，两条失败都在 **T17 ④ 端到端组**：

```
FAIL T17 · ④ 中止标记的形态是 foreign（异主 ⇒ 不杀）
     :: {"port":8898,"state":"failed","action":"aborted","pid":0,"creationDate":"",
         "reason":"夹具进程已退出（exit=null）· stderr 见 C:\Temp\ecclaw-runner-selftest\T17-root-1796544498845\fixture-8898.err.log",
         "previousState":"missing"}
FAIL T17 · ④ 中止标记记着处置前的世代分类（previousState=foreign）   :: 同上
```

期望是 `state=foreign` / `previousState=foreign`（诱饵进程占住 8898 ⇒ 异主 ⇒ 不杀），实际是 `state=failed` / `previousState=missing`。

### 4.2 机制（**实测取证，不是推测**）

1. `tools/fixture-guard.cjs:143` 的 `findPortOwnerDetail` 用 `powershell.exe -NoProfile -Command` 跑
   `Get-NetTCPConnection -LocalPort <p> -State Listen` 取 PID，再用 `Get-CimInstance Win32_Process -Filter "ProcessId=<p>"` 取命令行；
   **两者任一失败即 `return null`**。
2. 独立探针（`C:/Temp/c35-s4-gates/diag-owner.cjs`，**在套件之外**）复现了同一现象：
   ```
   FIND_OWNER_8899=null                ← 端口上确实有一个活着的 node 监听器
   powershell.exe_OUT="NETTCP_PIDS=1405656\r\nCIM_NAME=\r\n"   ← PID 取到了，CIM 查询返回空
   ```
3. 对照探针（`C:/Temp/c35-s4-gates/cim-probe.ps1`）证明 **CIM 本身没坏**：
   `SELF_CIM=powershell.exe pid=1413928` · `SYS_CIM=System` · `CIM_TOTAL=455` ⇒ **长驻进程的 CIM 查询一切正常**。
4. ⇒ 失效点是**「刚起的进程」在 CIM 视图中间歇性不可见**：属主查不到 ⇒ 端口被判成 `missing` ⇒
   守卫去起在位夹具 ⇒ 端口其实被诱饵占着 ⇒ 夹具 `EADDRINUSE` 退出 ⇒ 中止标记落成 `failed`。
   `C:\Temp\ecclaw-runner-selftest\T17-root-1796544498845\fixture-8898.err.log` 逐字记录了该 `EADDRINUSE`。

### 4.3 为什么判定**不是 C35 回归**

| 证据 | 内容 |
|---|---|
| 改动面 | `git diff --stat` 只动 7 个文件（§2 表），**`tools/fixture-guard.cjs` 与 `tools/run-gui-suites-selftest.cjs` 一个字节都没动** |
| 同码绿证据 | 环 3 在 **16:00** 用**完全相同的代码**实测 **162 / 0**（环 3 产物 §2 已载） |
| 套件外可复现 | §4.2 的探针**不经过该自测**也能让 `findPortOwnerDetail` 对活端口返回 `null` ⇒ 与自测代码路径无关 |
| 与 C35 的新文件无关 | `tools/relay-supervisor.cjs` / `tools/relay-lock-recover.cjs` 均**不参与**该自测路径；捕获编码自测（.ps1 193/0、.cjs 163/0）本环**全绿** |

⇒ 这是**fixture 家族既有断言对 WMI/CIM 时序敏感**的**环境性假红**，属**独立于本链**的既有脆弱点。

### 4.4 本环**没有**动它（以及为什么）

修这个假红要改 `tools/run-gui-suites-selftest.cjs` 的既有断言或改 `tools/fixture-guard.cjs` 的探测逻辑 ——
**「放宽既有断言」「改门禁脚本阈值与白名单」都是人工验收点**（`docs/RELAY-ADAPTATION.md` §6 / §4），链环不得自行执行。
⇒ 本环**如实记录并交人工**，**不回退产品码、不放宽任何断言、不把红说成绿**。
⇒ 由于 C35 的**验收判据全部成立且已由环 3 逐条证明**，且该红项**不在 C35 的改动面内**，本链**不写 `blocked`**；
但它是**遗留待修项**，已列入 §6.6 交人工清单。

---

## 5. 台账两笔 patch（口径 + 回执）

| 笔 | patch 文件 | intents | 回执 |
|---|---|---|---|
| 1 | `docs/relay/c35-stage4-append.json` | `append_stage`（id=4 + write_set + acceptance）+ `ledger_docs_append` | DryRun：`LEDGER_CAS_OK` + `LEDGER_RULES_OK stages=3->4 sessions=3->3 notes=0->0` + `LEDGER_DRYRUN verified=true before=446B5B61… would_be_stages=4`；提交：`LEDGER_COMMITED before=446B5B61… after=A02B200D… stages=3->4 sessions=3->3 notes=0->0 current_stage=4->4` |
| 2 | `docs/relay/c35-stage4-done.json` | `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""` | 见 §5.1 |

**末环口径**：`current_stage > max_stages`（即 5 > 4）是**完成信号，不是故障**；`status=done`；`next_session_id` 置空（没有第 5 环）；**不得**自行加长 `max_stages`。

### 5.1 第二笔与放锁的回执

| 动作 | 回执 |
|---|---|
| 第二笔 patch DryRun | 见本文件末尾 §9 的实测回执行（提交前留空，提交后回填） |
| 第二笔 patch 提交 | 同上 |
| 终态字段 | `status=done` · `current_stage=5`（> `max_stages=4` ⇒ 完成信号）· `next_session_id` 已清空 · `sessions[]` 四环四 id 齐备 |
| 链锁释放 | `relay-lock.ps1 -Action release -SessionId 770ed786-0390-4462-a376-cbf1160e0190` ⇒ 回执见 §9 |
| 第 5 环 | **未起**（无 `relay-05of04`；未改写 `docs/relay/next-relay-prompt.txt`；未调起环驱动；未新建会话） |

---

## 6. 交人工：还剩什么（**本环不做，只列清单**）

### 6.1 git commit（逐文件点名，**禁 `git add -A` / `git add .`**）

```bash
git add docs/plan-relay-next31.md
git add tools/relay-supervisor.cjs
git add tools/relay-capture-encoding-selftest.ps1
git add tools/relay-capture-encoding-selftest.cjs
git add docs/AGENT-RELAY.md
git add docs/RELAY-ADAPTATION.md
git add docs/relay/stage-1-inventory.md
git add docs/relay/stage-2-inventory.md
git add docs/relay/stage-3-inventory.md
git add docs/relay/stage-4-inventory.md
git add docs/relay/stage-1-c34-inventory.md
git add docs/relay/stage-2-c34-inventory.md
git add docs/relay/stage-3-c34-inventory.md
git add docs/relay/stage-4-c34-inventory.md
git add docs/relay/c35-stage1-append.json
git add docs/relay/c35-stage1-done.json
git add docs/relay/c35-stage2-append.json
git add docs/relay/c35-stage2-done.json
git add docs/relay/c35-stage3-append.json
git add docs/relay/c35-stage3-done.json
git add docs/relay/c35-stage4-append.json
git add docs/relay/c35-stage4-done.json
```

**绝对不提交**（链前遗留 untracked，5 个）：`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。

**待人工裁决**（本环既不提交也不删）：`tools/.c35-e12-block.txt`（环 2 遗留草稿副本；E12 断言块已在 `tools/relay-capture-encoding-selftest.cjs` 内，grep 命中 2 处）——**删或留由人决定**。

`docs/relay.json` 是**终态活台账**，按 §6.2 先 move 再 add（move 后的副本才进版本库）。
`docs/relay/next-relay-prompt.txt` 被 `.gitignore` 挡（`docs/relay/next-relay-prompt*.txt`），末环**未**重写它，**不用**处理。

commit 消息建议（Conventional Commits，沿用仓内口径）：

```
feat(relay): SPAWN_HINT_V1 消费方上岗（第一百七十九阶段 · 接力 C35 链 Stage 1-4）

- tools/relay-supervisor.cjs: 新增唯一新文件（零新增依赖，纯 ASCII，无 BOM，CR=0）
  —— 默认透传 relay-spawn.ps1，仅在「驱动 exit 3 + 恰好一行 SPAWN_HINT_VN + 消费方 acquired」时重跑一次
- tools/relay-capture-encoding-selftest.{ps1,cjs}: 只增断言（.ps1 158/0→193/0，.cjs 95/0→163/0）
- docs/AGENT-RELAY.md: cc-haha 起环方式改为经 supervisor
- docs/RELAY-ADAPTATION.md: append-only 新增 §11（记录 supervisor 起环口径）
- docs/relay/stage-{1,2,3,4}-inventory.md + stage-{1,2,3,4}-c34-inventory.md: 四环产物与 C34 归档
- docs/relay/c35-stage{1,2,3,4}-{append,done}.json: 8 笔台账 patch
- docs/plan-relay-next31.md: 计划文档
```

push：**属人工验收点**（用户明示授权后才做）。已知坑：
- **push 前先探代理端口**（时变）；
- 遇 schannel 握手失败加 `-c http.sslBackend=openssl`；
- `github.com` 不通时走 `gh` Git Data API，**SHA 须逐字对齐**；
- 推完核对 `git rev-parse HEAD origin/main` 两值**逐字相同**。

**当前 git 状态**：本地 `HEAD = a64ab54`，`origin/main = d93eb37`（**本地领先 4 笔，C34 的四笔 commit 至今未 push**，见 §6.7）。

### 6.2 活台账 move 腾位（下一链起链前必须做）

`docs/relay.json` 现在是**终态活台账**（`status=done`）。**live 台账必须移走**，否则 `start-relay.ps1` 会 exit 3 挡掉下一链。**是 move 不是 copy**：

```bash
# docs/relay.json 目前是未跟踪文件 ⇒ 用普通移动，不要 git mv
mv docs/relay.json docs/relay/ledger-moved-2026-12-06-phase179c35chain.json
git add docs/relay/ledger-moved-2026-12-06-phase179c35chain.json
```

（命名沿用仓内既有口径：`ledger-moved-2026-12-06-phase178c34chain.json` 等。）

### 6.3 README

1. **目录行**：阶段数 **178 → 179**（沿用 §5.183 的「个阶段」计数口径）。
2. **新 `## 5.184`**：标题口径 `## 5.184 SPAWN_HINT_V1 消费方上岗（第一百七十九阶段 · 接力 C35 链 Stage 1-4）`，正文沿用 §5.183 的五段式（目标 / 取证·实施 / 实测 / 诚实清单 / 交付），关键数字：链内唯一新文件 `tools/relay-supervisor.cjs`（零新增依赖 · 纯 ASCII · 无 BOM · CR=0）· `.ps1` **193/0** · `.cjs` **163/0** · 门禁 **35/0 · 52/0 · 185/0 · 46/46** · typecheck / build RC0 · MCP **27** · 9223 listeners **0** · 假仓端到端闭环（驱动 exit 3 + 一行 `SPAWN_HINT_V1` → 消费方 acquire → 驱动重跑不再 `lock_prespawn_failed`；负例 F2 / F3 / F4 全 fail-closed）· **并须写明 §4 的 `run-gui-suites-selftest` 160/2 环境性假红与其机制**（不要只抄环 3 的 162/0）。
3. **§8「当前状态（2026-12-06 · C35）」**：置于 §8 现有 C34 条目**之上**（§8 是倒序：当前状态最新在最前）。

### 6.4 task.md

追加 **`## 第一百七十九阶段（2026-12-06 · 接力 C35 链 Stage 1-4 收官）：SPAWN_HINT_V1 消费方上岗 ✅`**，沿用第一百七十八阶段的条目结构：性质 / 环 1 / 环 2 / 环 3 / 环 4 / 写集 / 实测 / 诚实清单 / 台账 / 交付 / 状态。

### 6.5 记忆（本链留档，建议人工或下一环补）

- 新增 `ecclaw_c35_chain_state.md`（C35 链状态：四环全 done · 新工具 sha256 · 两套自测新基线 193/0 与 163/0 · 假仓端到端闭环口径 · **未跑全量 L1** · 台账待 move）。
- 更新 `ecclaw_relay_chain_cc_haha.md` 的链台账表（追加 C35 一行）。
- 可选：把 §4 的「`run-gui-suites-selftest` T17 组对 WMI/CIM 时序敏感 ⇒ 假红 160/2」记进既有「回归假红判读」类记忆。

### 6.6 遗留待修项（人工，本链未做）

| # | 项 | 位置 | 说明 |
|---|---|---|---|
| 1 | `run-gui-suites-selftest` T17 ④ 假红 | `tools/run-gui-suites-selftest.cjs`（断言侧）· `tools/fixture-guard.cjs`（探测侧） | `findPortOwnerDetail` 对**刚起的进程**间歇性返回 `null` ⇒ 端口被判 `missing` ⇒ 夹具 `EADDRINUSE` ⇒ 中止标记落成 `failed` 而非 `foreign`。修法建议：**探测侧重试**（对 `missing` 复检 N 次 / 复核 `Get-NetTCPConnection` 有 PID 但 CIM 无行时按异主处理），或**断言侧容忍 `missing`** —— 两者都会改既有门禁行为，属人工验收点，链环未动 |
| 2 | `tools/.c35-e12-block.txt` | 仓库内 untracked | 环 2 遗留草稿副本（E12 块已在 `.cjs` 内，grep 命中 2 处）—— 删或留由人决定；本环**既不提交也不删** |
| 3 | 5 个链前遗留 untracked | 见 §6.1 | 删或留由人决定；本环**既不提交也不删** |
| 4 | C34 的四笔 commit 未 push | `a64ab54` vs `origin/main=d93eb37` | 与 C35 的 commit 一并 push |

### 6.7 一并交人工的推子（未 push）

本地 `HEAD=a64ab54`、`origin/main=d93eb37` ⇒ **C34 的四笔 commit 至今仍在本地**：
`3061377`（feat: SPAWN_HINT_V1 的第一个真实消费方）· `d57398b`（docs: C34 链收官）· `d2543f9`（docs(readme): 目录行补正）· `a64ab54`（docs: task.md 补记）。
C35 的 commit 应排在它们**之后**。

---

## 7. 写集机检（relay-chain-guard）

```
node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 4 --exempt-file <exempt>
```

实测回执见 §9。豁免清单 = 链前遗留的 5 个 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）+ 环 2 遗留草稿 `tools/.c35-e12-block.txt`。

---

## 8. 诚实清单（本环**没做**的事，逐条列明）

1. **未跑全量 L1**（L0+L1 全套）：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，本链未刷新该基线，也未跑任何 GUI 套件。
2. **未做任何 git 写**（commit / add / push / tag / stash / checkout 一概没做）：属人工验收点，§6.1 已列精确清单与命令，**等人工执行**。
3. **未 move 活台账** `docs/relay.json`：腾位动作属人工交办项（§6.2），本环**只写终态**。
4. **未改 README.md / task.md**：两者是人工交办项（§6.3 / §6.4），本环**只写**本产物（与 C34 环 4 口径一致）。
5. **未改任何代码**：`tools/relay-supervisor.cjs` · `tools/relay-lock-recover.cjs` · 两个自测 · 驱动 / 锁脚本 / 台账脚本 / 启动器 / 看门狗 / 产品码 —— 全部零改动。
6. **未起第 5 环**：末环**未**重写 `next-relay-prompt.txt`、**未**调起环驱动、**未**新建会话。
7. **未起第二条链、未额外占锁**（链锁本环 `renew` 一次，环末 `release`）；**9223 全程未碰**（环末复核 `LISTENERS_9223=0`）。
8. **未删**任何文件：`C:\Temp\c35-stage3-e2e\**` · `C:\Temp\c35-s4-gates\**` · `C:\Temp\ecclaw-runner-selftest\**` 等证据目录一律保留；链前 5 个 untracked 与环 2 草稿 `tools/.c35-e12-block.txt` 既不提交也不删。
9. **未重做假仓端到端**：环 3 已给出完整闭环证据，本环**未重跑**该场景（假仓证据目录仍在 `C:/Temp/c35-stage3-e2e/`）。
10. **本环对真仓链锁执行了 `renew` 与 `release`**（收尾必需动作）⇒ 与环 3 的「测量期只读」口径不同：**环末锁文件字节被本环改写并删除**。这是设计中的收尾动作，不是越权写入；如实记录。
11. **`run-gui-suites-selftest` 本环复跑是红的（160 / 2）**，机制已实测定位（§4），**未改任何断言去迁就它**，**未谎称全绿**。
12. **未验证「真实 `claude` CLI 经 supervisor 被驱动拉起」**：环 3 用的是自造假 exe 遮蔽真实 CLI（避免误起真实会话），该段仍**未被证明**（与环 3 §6 第 1 条同一口径）。
13. 额度四行裁决按 hand-off **逐字传递**；本环未因额度提醒停链。

---

## 9. 实测回执（提交前留空的部分在本文件末尾回填）

### 9.1 台账第二笔（末环终笔）

| 动作 | 回执（逐字） |
|---|---|
| 第二笔 patch DryRun | `LEDGER_CAS_OK sha256=A02B200D…` · `LEDGER_SESSION_REGISTERED session=770ed786-0390-4462-a376-cbf1160e0190 stage=4 source=stage_field` · `LEDGER_NEXT_SESSION_CLEARED before=770ed786-… after=(empty)` · `LEDGER_RULES_OK stages=4->4 sessions=3->4 notes=0->0` · `LEDGER_DRYRUN verified=true before=A02B200D… would_be_stages=4` |
| 第二笔 patch 提交 | `LEDGER_COMMITED before=A02B200D3F796762C7446A5CB8A8A5D2339E04A5E61F14E79A5657CDAAE59D79 after=B40D9FEC3A632405A4A1D580C864EAA329BB73732CBD791EA2472AA3CBEA8882 stages=4->4 sessions=3->4 notes=0->0 current_stage=4->5` |

### 9.2 终态台账（回读盘实测）

```
LEDGER_STATE path=F:\soft\00selfmade\ecclaw\docs\relay.json sha256=B40D9FEC3A632405A4A1D580C864EAA329BB73732CBD791EA2472AA3CBEA8882
             status=done current_stage=5 max_stages=4 stages=4 sessions=4 notes=0 updated_at=12/06/2026 16:24:38
LEDGER_CHAIN current_stage=5 max_stages=4 cap_reached=true stages=1:done,2:done,3:done,4:done all_done=true open_stages=0
```

⇒ `status=done` · `current_stage=5`（> `max_stages=4` ⇒ **完成信号，不是故障**）· `next_session_id` 已清空 · `sessions[]` 四环四 id 齐备。

### 9.3 链锁释放

```
LOCK_RELEASED holder=770ed786-0390-4462-a376-cbf1160e0190      (rc=0)
LOCK_EXISTS=False                                            ← 锁文件已按预期消失
```

### 9.4 写集机检（stage 4 · 含本产物与全部链内改动）

```
node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 4 --exempt-file C:/Temp/c35-s4-gates/exempt.txt
→ WRITESET_OK mode=cumulative stage=4 checked=20 exempt=8 ignored=0   (rc=0)
```

豁免清单（8 项）= 链前遗留 5 个 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）+ 环 2 遗留草稿 `tools/.c35-e12-block.txt` + 工具自动豁免（活台账 · 计划文）。

### 9.5 C34 归档双核（§1 的补充口径）

覆盖前的原件（C34 版 `docs/relay/stage-4-inventory.md`，即 `HEAD:docs/relay/stage-4-inventory.md` 的原始 blob）与归档副本**双核逐字相同**：

| 文件 | sha256 | `git hash-object` |
|---|---|---|
| `HEAD:docs/relay/stage-4-inventory.md`（C34 原件） | `AFFC8215E82B23482F61693F1D4EA24879F01493F9ADE4B756AF24678EB2EB99` | `e806939c02552b44007d8bd7924eef6d7d42ed6d` |
| `docs/relay/stage-4-c34-inventory.md`（本环归档副本，保留） | `AFFC8215E82B23482F61693F1D4EA24879F01493F9ADE4B756AF24678EB2EB99` | `e806939c02552b44007d8bd7924eef6d7d42ed6d` |

⇒ **逐字节相同**（复制不删原件，原件随后才被本环产物覆盖）。

---

## 10. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

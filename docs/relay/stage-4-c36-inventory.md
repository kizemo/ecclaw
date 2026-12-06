# C36 · 环 4 产物：收尾交接（台账终笔 + 放锁 + 交人工）

> 链 `relay-chain-20261206-173244` · 环 4 / 4（**末环**）· session `350c9b82-3bd8-41d0-9ea7-bb68fd2b7340` · tag `[1206-1732]`
> 承接 `docs/relay/stage-3-inventory.md`（环 3 实测对拍，authoritative）。
> 本环**只写收官产物**：`docs/relay/stage-4-inventory.md`（本文件）· `docs/relay/stage-4-c35-inventory.md`（C35 同名产物归档副本）·
> `docs/relay/c36-stage4-append.json` · `docs/relay/c36-stage4-done.json` · `README.md`（§5.185 + §8 + 目录行 179→180）· `task.md`（第一百八十阶段）。
> **产品码 / 工具码 / 驱动码 / 锁脚本 / 台账脚本 / 启动器 / 看门狗 / 消费方 / supervisor 全部零改动。**
> 本环**没有 git 写**、**没有删任何文件**、**没有起第 5 环**、**9223 全程未碰**。

---

## 0. 开工校验（本环开工时实测）

| 项 | 实测值 |
|---|---|
| `docs/relay.json` | `status=running` · `current_stage=4` · `max_stages=4`（本环 = `current_stage`，**未超** `max_stages`）· `stages=1:done,2:done,3:done` · `blocked_on=[]` |
| `docs/relay.json` `next_session_id` | `350c9b82-3bd8-41d0-9ea7-bb68fd2b7340` = 本环 `RELAY_SESSION_ID`，**逐字一致** |
| 链锁（开工） | `LOCK_STATE state=LIVE holder=350c9b82-3bd8-41d0-9ea7-bb68fd2b7340 prev_holder=556b6068-4b94-45be-9083-4d91f669c695 stage=1 ttl_s=1800` |
| 链锁（开工后） | `LOCK_RENEWED holder=350c9b82-3bd8-41d0-9ea7-bb68fd2b7340 heartbeat_at=2026-12-06T18:18:09.9577060+08:00 ttl_s=1800 ttl_source=recorded` |
| git HEAD | `047e19fda5c547f322b552362bce982b9531dbdd`（**本环零 git 写**） |
| 工作树（开工） | 9 个 modified（`docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/relay-runtime.json` · `docs/relay/stage-{1,2,3}-inventory.md` · `tools/relay-capture-encoding-selftest.{cjs,ps1}` · `tools/relay-supervisor.cjs`）+ untracked（含链前 5 个遗留文件，**不提交也不删**） |
| 文件不变量（环 3 复核，本环沿用） | `tools/relay-supervisor.cjs` = **19147 B** · ASCII · BOM=false · CR=0 · `tools/relay-lock-recover.cjs` = **18210 B**（与 C35 基线逐字一致 ⇒ 消费方一字节未动）· `docs/relay/relay-runtime.json` = 976 B · BOM=false · CR=0 |

本环写集（由环 1 的 R4 登记、并在环 2 落地；本环经台账 `append_stage` 登记进 stage 4）：

```
docs/relay/stage-4-inventory.md
docs/relay/stage-4-c35-inventory.md
docs/relay/c36-stage4-append.json
docs/relay/c36-stage4-done.json
README.md
task.md
```

`README.md` / `task.md` 属**仓库根**，不在安装器 §3 的目录清单（`docs\` `electron\` `resources\` `src\` `tools\`）内 ——
本环写这两个文件，依据是**计划文 `docs/plan-relay-next32.md` §2 环 4 的逐字授权**（C21–C35 链一贯如此），
**不是** §3 目录清单的延伸；其余任何根级文件仍禁改。

**本环是末环**：没有 `relay-05of04`，**不写** `docs/relay/next-relay-prompt.txt`，**不起**下一会话。

---

## 1. C35 同名产物归档（先 copy 再覆盖 · 第四份由本环补齐）

| 文件 | sha256 | `git hash-object` | 与覆盖前原件比对 |
|---|---|---|---|
| `docs/relay/stage-4-c35-inventory.md`（本环归档副本，**保留**） | `3815f58bff7ce99ada55a4832b5e5a54b15a01d949ad0230210f5741e6f3f445` | `45cdc2701981ec300d8c7d78657951e3c3fb5f9a` | = 覆盖前的 `docs/relay/stage-4-inventory.md` ⇒ **MATCH** |

环 1 / 环 2 / 环 3 各自的归档副本由各环在**自己覆盖同名产物之前**复制并双核（各环产物内已载：
环 1 = `4e8da3fc…` / `91a04be5…`，环 2 = `8697c6df…`，环 3 = `ae191ea0…` / `73b86bfe…`）；
本环按 C35 环 4 的口径**复核**了三份，全部逐字相同；环 4 的第四份由本环补齐（**先复制、后覆盖**，副本保留、原件未被删）。

⇒ C36 四环的 C35 同名归档**四份齐备**（1/2/3/4）。

---

## 2. 交付面复核（一个工具改超时语义 + 一份 descriptor 改一字段 + 两份协议文档 + 两份自测只增断言 · 零产品码改动）

| 判据 | 实测 |
|---|---|
| 链内唯一被改的工具 | `tools/relay-supervisor.cjs`（**只改超时语义 + 新增 `--driver-timeout-ms`**；判定表 / 逐字节透传 / 重跑上限 1 / 执行边界 / 解码路径 / `resolvePsExe` **一字未改**；17668 → **19147 B**；纯 ASCII · 无 BOM · CR=0 · 零新增依赖） |
| descriptor 改动形态 | `git diff docs/relay/relay-runtime.json` = **只改 `spawn_command` 一个字段**；其余 7 个字段（`runtime` / `next_link_mode` / `lock_ttl_seconds` / `stage_titles` / `spawn_rule` / `rule_files` / `installed_at`）**一字未改** |
| 两个自测的改动形态 | `git diff --stat` = **纯「只增断言」**（无删除行）；既有断言一条未改、无一条被放宽 |
| 协议文档改动形态 | `docs/AGENT-RELAY.md` = §10.1 `cc-haha` 行 + §10.9（其余章节未改）· `docs/RELAY-ADAPTATION.md` = **append-only 新增 §12**（§3 / §4 / §5 / §9 **一字未改**） |
| 家规散文 | `AGENTS.md` / `CLAUDE.md` **一字未改**（按用户裁决 + 不在允许写集内）⇒ 与实际权威源存在**文字差异**，已如实写进 §12 第 2 点 |
| 驱动 / 锁 / 看门狗 / 台账 / 启动器 | `docs/relay/*.ps1` **零改动** ⇒ 全链未碰「禁止触碰清单」里的任何 `.ps1`（**本链无写集豁免**） |
| 消费方 `tools/relay-lock-recover.cjs` | **零改动**（只被调用） |
| 产品码 / MCP 工具数 | 产品码零改动；MCP 恒 **27** |

---

## 3. 门禁复跑（本环逐项一个数字 · 本环零代码改动 ⇒ 应与环 3 一致）

| 门禁 | 环 3 基线 | 环 4 复跑 | 结果 |
|---|---|---|---|
| `node tools/relay-capture-encoding-selftest.cjs` | 183 / 0 | **见 §3.1** | |
| `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | 208 / 0 | **见 §3.1** | |
| `node tools/ps-decode-selftest.cjs` | 35 / 0 | **本环未复跑**（沿用环 3 实测） | 沿用 |
| `node tools/fixture-guard.cjs --selftest` | 52 / 0 | **本环未复跑**（沿用环 3 实测） | 沿用 |
| `node tools/run-gui-suites-selftest.cjs` | 161 / 1 | **本环未复跑**（沿用环 3 实测） | 沿用（含已知环境性假红） |
| `node tools/regress-diff-selftest.cjs` | 185 / 0 | **本环未复跑**（沿用环 3 实测） | 沿用 |
| `node tools/relay-chain-guard.cjs --selftest` | 46 / 46 | **本环未复跑**（沿用环 3 实测） | 沿用 |
| `pnpm typecheck` / `pnpm build` | RC0 / RC0 | **本环未复跑**（沿用环 3 实测） | 沿用 |
| MCP 工具数（`resources/mcp/host-server.mjs`） | 27 | **本环未复跑**（沿用环 3 实测） | 沿用 |
| 端口 9223 listeners | 0 | **本环未复跑**（沿用环 3 实测） | 沿用 |

**未跑全量 L1**：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，本链未刷新该基线，也未跑任何 GUI 套件
⇒ **本链不得宣称「无回归」**，只能说「已跑的门禁全绿」。

### 3.1 两份 capture 自测的本环复跑

见 §8.1 的实测回执。

---

## 4. 交人工：还剩什么（**本环不做 git 写，只列清单**）

### 4.1 git commit（逐文件点名，**禁 `git add -A` / `git add .`**）

```bash
git add tools/relay-supervisor.cjs
git add tools/relay-capture-encoding-selftest.ps1
git add tools/relay-capture-encoding-selftest.cjs
git add docs/relay/relay-runtime.json
git add docs/AGENT-RELAY.md
git add docs/RELAY-ADAPTATION.md
git add docs/relay/stage-1-inventory.md
git add docs/relay/stage-2-inventory.md
git add docs/relay/stage-3-inventory.md
git add docs/relay/stage-4-inventory.md
git add docs/relay/stage-1-c35-inventory.md
git add docs/relay/stage-2-c35-inventory.md
git add docs/relay/stage-3-c35-inventory.md
git add docs/relay/stage-4-c35-inventory.md
git add docs/relay/c36-stage1-append.json
git add docs/relay/c36-stage1-done.json
git add docs/relay/c36-stage2-append.json
git add docs/relay/c36-stage2-done.json
git add docs/relay/c36-stage3-append.json
git add docs/relay/c36-stage3-done.json
git add docs/relay/c36-stage4-append.json
git add docs/relay/c36-stage4-done.json
git add docs/plan-relay-next32.md
git add README.md
git add task.md
```

**绝对不提交**（链前遗留 untracked，5 个）：`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。

`docs/relay/next-relay-prompt.txt` 被 `.gitignore` 挡，末环**未**重写它，**不用**处理。

commit 消息建议（Conventional Commits，沿用仓内口径）：

```
feat(relay): supervisor 真正上岗（第一百八十阶段 · 接力 C36 链 Stage 1-4）

- tools/relay-supervisor.cjs: 默认无驱动超时 + 新增 --driver-timeout-ms（仅 n>0 生效）
- docs/relay/relay-runtime.json: spawn_command 改为经 supervisor 起环（只改这一个字段）
- docs/AGENT-RELAY.md: §10.1 / §10.9 同步 supervisor 标准形态与权威源
- docs/RELAY-ADAPTATION.md: append-only 新增 §12（运行时起环接线口径）
- tools/relay-capture-encoding-selftest.{ps1,cjs}: 只增断言（.ps1 193/0→208/0，.cjs 163/0→183/0）
- docs/relay/stage-{1,2,3,4}-inventory.md + stage-{1,2,3,4}-c35-inventory.md: 四环产物与 C35 归档
- docs/relay/c36-stage{1,2,3,4}-{append,done}.json: 8 笔台账 patch
- docs/plan-relay-next32.md: 计划文档
```

push：**属人工验收点**（用户明示授权后才做）。已知坑：
- **push 前先探代理端口**（时变）；
- 遇 schannel 握手失败加 `-c http.sslBackend=openssl`；
- `github.com` 不通时走 `gh` Git Data API，**SHA 须逐字对齐**；
- 推完核对 `git rev-parse HEAD origin/main` 两值**逐字相同**。

**当前 git 状态**：本地 `HEAD = 047e19f`；`origin/main` 落后若干笔（C34 四笔 + C35 两笔 + C36 待提交），**push 待人工授权**。

### 4.2 活台账 move 腾位（下一链起链前必须做）

`docs/relay.json` 在本环终笔后是**终态活台账**（`status=done`）。
**live 台账必须移走**，否则 `start-relay.ps1` 会 exit 3 挡掉下一链。**是 move 不是 copy**：

```bash
# docs/relay.json 目前是未跟踪文件 ⇒ 用普通移动，不要 git mv
mv docs/relay.json docs/relay/ledger-moved-2026-12-06-phase180c36chain.json
git add docs/relay/ledger-moved-2026-12-06-phase180c36chain.json
```

（命名沿用仓内既有口径：`ledger-moved-2026-12-06-phase179c35chain.json` 等。）

⚠ **本环未做这个 move** —— 动活台账是**人工交办项**（且台账在本环写台账 patch 时必须存在），本环只写终态。

### 4.3 README（**本环已写**）

1. **目录行**：阶段数 **179 → 180**（`§5.185 为最新`）。
2. **新 `## 5.185`**：`## 5.185 supervisor 真正上岗：运行时起环接线（第一百八十阶段 · 接力 C36 链 Stage 1–4）`，五段式（目标 / 取证 / 实施 / 实测 / 诚实清单 / 交付），关键数字：supervisor **17668 → 19147 B** · capture `.ps1` **208/0** · 同名 `.cjs` **183/0** · 门禁 **35/0 · 52/0 · 185/0 · 46/46** · typecheck / build RC0 · MCP **27** · 9223 listeners **0** · 假仓 **59/0**。
3. **§8「当前状态（2026-12-06 · C36）」**：置于 §8 现有 C35 条目**之上**（§8 是倒序）。

### 4.4 task.md（**本环已写**）

追加 **`## 第一百八十阶段（2026-12-06 · 接力 C36 链 Stage 1–4 收官）：supervisor 真正上岗（运行时起环接线）✅`**，
沿用第一百七十九阶段的条目结构：性质 / 环 1 / 环 2 / 环 3 / 环 4 / 写集 / 实测 / 诚实清单 / 台账 / 交付。

### 4.5 记忆（建议人工或下一链补）

- 新增 `ecclaw_c36_chain_state.md`（C36 链状态：四环全 done · supervisor 新基线 19147 B · 两套 capture 自测新基线 **208/0** 与 **183/0** · 假仓实证 59/0 · **未跑全量 L1** · 接线自 C37 起生效 · 台账待 move）。
- 更新 `ecclaw_relay_chain_cc_haha.md` 的链台账表（追加 C36 一行）。
- 把「supervisor **不覆盖看门狗**」「descriptor 由安装器生成 ⇒ 重装后须复核 `spawn_command`」记进既有接力链记忆。

### 4.6 遗留待修项（人工，本链未做）

| # | 项 | 位置 | 说明 |
|---|---|---|---|
| 1 | **看门狗路径仍走裸驱动** | `docs/relay/relay-watch.ps1:59/:71/:251-254` | 它是唯一程序化调用驱动的代码，`.ps1` 属 §3 禁止触碰 ⇒ 若要让看门狗也经 supervisor，需**另立项 + 写集豁免** |
| 2 | **重装 / 换运行时会覆盖 `spawn_command`** | `docs/relay/relay-runtime.json`（安装器生成，`installed_at=2026-11-29`） | 装完必须复核 `spawn_command` 是否仍是 supervisor 形态（否则退回裸驱动，链锁缺失那条闭环又断了）—— 已写进 §12 |
| 3 | `run-gui-suites-selftest` 的 CIM 环境性假红 | `tools/run-gui-suites-selftest.cjs`（断言侧）· `tools/fixture-guard.cjs`（探测侧） | `findPortOwnerDetail` 对**刚起的进程**间歇性返回 `null` ⇒ 端口被判 `missing` ⇒ 夹具 `EADDRINUSE`。修法会改既有门禁行为，属人工验收点 ⇒ 本链**未动** |
| 4 | 5 个链前遗留 untracked | 见 §4.1 | 删或留由人决定；本链**既不提交也不删** |
| 5 | C36 的 commit 未 push | 本地 `HEAD` 领先 `origin/main` | 与 C34 / C35 的 commit 一并 push（push 需明示授权） |
| 6 | 真实 `claude` CLI 经 supervisor 被拉起 | `tools/relay-supervisor.cjs` 的驱动路径 | C36 用**模拟驱动**在假仓实证（避免误起真实会话），**真实 CLI 经 supervisor 起下一环**将由 **C37 链**（新接线自 C37 起生效）首次真实验证 |

---

## 5. 台账两笔 patch（口径 + 回执）

| 笔 | patch 文件 | intents |
|---|---|---|
| 1 | `docs/relay/c36-stage4-append.json` | `append_stage`（id=4 + title + session_id + artifact + write_set + acceptance，**无 status 键**） |
| 2 | `docs/relay/c36-stage4-done.json` | `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`（**同笔**） |

**末环口径**：`current_stage > max_stages`（即 5 > 4）是**完成信号，不是故障**；`status=done`；`next_session_id` 置空（没有第 5 环）；**不得**自行加长 `max_stages`。
⇒ 末环**不写** `next-relay-prompt.txt`、**不**起下一会话、**不**调起环驱动。

---

## 6. 写集机检（relay-chain-guard）

```
node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 4 --exempt-file <exempt>
```

实测回执见 §8.2。豁免清单 = 链前遗留的 5 个 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）。

---

## 7. 诚实清单（本环**没做**的事，逐条列明）

1. **未跑全量 L1**（L0+L1 全套）：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）** ⇒ **本环不得宣称「无回归」**。
2. **未做任何 git 写**（commit / add / push / tag / stash / checkout 一概没做）：属人工验收点，§4.1 已列精确清单与命令，**等人工执行**。
3. **未 move 活台账** `docs/relay.json`：腾位动作属人工交办项（§4.2），本环**只写终态**。
4. **未改任何代码**：`tools/relay-supervisor.cjs` · `tools/relay-lock-recover.cjs` · 两个自测 · 驱动 / 锁脚本 / 台账脚本 / 启动器 / 看门狗 · 产品码 —— 全部零改动。本环只写**文档类**产物（README / task.md 按计划文 §2 环 4 授权）。
5. **未起第 5 环**：末环**未**重写 `next-relay-prompt.txt`、**未**调起环驱动、**未**新建会话。
6. **未起第二条链、未额外占锁**（链锁本环 `renew` 一次，环末 `release`）；**9223 全程未碰**。
7. **未删**任何文件：`C:\Temp\c36-r3\**` · `C:\Temp\c36-r4-*` 等证据目录一律保留；链前 5 个 untracked 既不提交也不删。
8. **未重做假仓端到端**：环 3 已给出完整闭环证据（**59 PASS / 0 FAIL**），本环**未重跑**该场景（假仓证据目录仍在 `C:/Temp/c36-r3/`）。
9. **未复跑全部门禁**：只复跑了两份 capture 自测（§3.1），其余沿用环 3 实测并如实标注「本环未复跑」。
10. **未验证「真实 `claude` CLI 经 supervisor 被驱动拉起」**：环 3 用的是**模拟驱动**（避免误起真实会话），该段**未被证明** ⇒ 由 C37 链首次真实验证（§4.6 第 6 项）。
11. **本环对真仓链锁执行了 `renew` 与 `release`**（收尾必需动作）⇒ 与环 3 的「测量期只读」口径不同：**环末锁文件字节被本环改写并删除**。这是设计中的收尾动作，不是越权写入；如实记录。
12. **接线生效边界（如实）**：C36 链自身的起环命令在**起链时**已固化为**裸驱动**（`docs/relay/next-relay-prompt.txt` 内嵌）⇒ **新接线自 C37 链起生效**；本链**没有**用 supervisor 跑过自己。
13. **看门狗路径不经 supervisor**（`.ps1` 禁改）⇒ supervisor **不覆盖看门狗**，已写进 §12 与 §4.6 第 1 项。
14. **家规散文（`AGENTS.md:110` / `CLAUDE.md:19`）仍写裸驱动**，按用户裁决**不改**；与实际权威源的**文字差异如实写进** `docs/RELAY-ADAPTATION.md` §12，**不假装一致**。
15. 额度四行裁决按 hand-off **逐字传递**；本环未因额度提醒停链。

---

## 8. 实测回执（提交前留空的部分在本节回填）

### 8.1 两份 capture 自测的本环复跑

| 套件 | 环 3 基线 | 环 4 复跑 | 产物 | 判定 |
|---|---|---|---|---|
| `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | 208 / 0 | **208 / 0** | `C:/Temp/c36-r4-capture-ps1.txt` | ✅ 逐字与环 3 一致（末行 `=== relay capture encoding selftest: PASS 208 / FAIL 0`） |
| `node tools/relay-capture-encoding-selftest.cjs` | 183 / 0 | **183 / 0** | `C:/Temp/c36-r4-capture-cjs.txt` | ✅ 逐字与环 3 一致（末行 `=== 自测结果：PASS 183 / FAIL 0`） |

⇒ 两份自测**零 FAIL**，且**与环 3 逐字一致**（本环零代码改动 ⇒ 符合预期）。
本环**未复跑**其余门禁（沿用环 3 实测，见 §3 表），如实登记。

### 8.2 写集机检（stage 4）

```
node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 4 --exempt-file C:/Temp/c36-r4-exempt.txt
→ WRITESET_OK mode=cumulative stage=4 checked=24 exempt=7 ignored=0   (rc=0)
```

豁免清单（5 项手工登记 + 2 项工具自动豁免）：链前遗留 untracked 5 个
（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` ·
`resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）+ 工具自动豁免（活台账 `docs/relay.json` · 计划文 `docs/plan-relay-next32.md`）。
⇒ 本环工作树的**全部改动都落在登记写集内**，**零越界**。

### 8.3 台账两笔 + 放锁

| 动作 | 回执（逐字） |
|---|---|
| 开工台账 sha256 | `LEDGER_STATE … sha256=E28F73F4BCF24B3E16B7CCC5903E623A2BE30B2627A8AB724B41749EE98F03E4 status=running current_stage=4 max_stages=4 stages=3 sessions=3` |
| 第 1 笔 DryRun | `LEDGER_CAS_OK sha256=E28F73F4…` · `LEDGER_RULES_OK stages=3->4 sessions=3->3 notes=0->0` · `LEDGER_DRYRUN verified=true before=E28F73F4… would_be_stages=4` |
| 第 1 笔提交（`append_stage` id=4） | `LEDGER_COMMITED before=E28F73F4BCF24B3E16B7CCC5903E623A2BE30B2627A8AB724B41749EE98F03E4 after=BE4225F50B6C8C5F8EE82EE5DFA80B705C88A80283190B723D56D31D2FFCD422 stages=3->4 sessions=3->3 notes=0->0 current_stage=4->4` |
| 第 2 笔 DryRun | `LEDGER_CAS_OK sha256=BE4225F5…` · `LEDGER_SESSION_REGISTERED session=350c9b82-3bd8-41d0-9ea7-bb68fd2b7340 stage=4 source=stage_field` · `LEDGER_NEXT_SESSION_CLEARED before=350c9b82-… after=(empty)` · `LEDGER_RULES_OK stages=4->4 sessions=3->4 notes=0->0` · `LEDGER_DRYRUN verified=true before=BE4225F5… would_be_stages=4` |
| 第 2 笔提交（`stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`，**同笔**） | `LEDGER_COMMITED before=BE4225F50B6C8C5F8EE82EE5DFA80B705C88A80283190B723D56D31D2FFCD422 after=368CCA247ADD9C6F18BCB20DB9CC8A18062EAF8CCE98B96D5D7037A27DB388EE stages=4->4 sessions=3->4 notes=0->0 current_stage=4->5` |
| 终态台账（回读盘） | `LEDGER_STATE … sha256=368CCA247ADD9C6F18BCB20DB9CC8A18062EAF8CCE98B96D5D7037A27DB388EE status=done current_stage=5 max_stages=4 stages=4 sessions=4 notes=0 updated_at=12/06/2026 18:23:52` · `LEDGER_CHAIN current_stage=5 max_stages=4 cap_reached=true stages=1:done,2:done,3:done,4:done all_done=true open_stages=0` |
| 链锁释放 | `LOCK_RELEASED holder=350c9b82-3bd8-41d0-9ea7-bb68fd2b7340`（rc=0） |
| 锁状态复核 | `LOCK_FREE path=F:\soft\00selfmade\ecclaw\docs\relay\.relay.lock` |

⇒ 终态：`status=done` · `current_stage=5`（> `max_stages=4` ⇒ **完成信号，不是故障**）· `stages=1:done,2:done,3:done,4:done` · `sessions=4` · `notes=0` · `blocked_on=[]` · `next_session_id` 已清空 · 链锁 `LOCK_FREE`。
**第 5 环：未起**（无 `relay-05of04`；**未**重写 `docs/relay/next-relay-prompt.txt`；**未**调起环驱动；**未**新建会话）。

---

## 9. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

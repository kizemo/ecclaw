# C44 · 环 1 · 取证与升级方案定稿（零改动）

> 链：`relay-chain-20261214-152703` · 环 `relay-01of04` · session `fc673f15-4433-4356-a603-bcdb4ba86c71`
> 本环 **零改动本仓装置与产品码**；本文件是本环唯一写集产物。
> 证据全部为 **2026-12-14 本会话终端实测**（sha256 全长，sha16 取前 16 位）。

---

## 0. 结论（先给答案）

1. **升级路径 = 路径 (b) 选择性装置升级**（**不跑 `install-relay.ps1`**）：把上游 `device/` 五件**逐字**复制进 `docs/relay/`，
   再把本仓私有改动**逐项合并回**新版。理由见 §5：安装器 `-Force` 会重写家规三件 + 描述符 + 协议件，
   不带 `-Force` 则装置件只 `kept` 不升级 ⇒ 跑安装器**两头不讨好**，纯制造需要还原的损伤。
2. **五件必须同时升级**（原子性硬要求，见 §4）：B43 在飞台账的四个动作横跨 `relay-lock` / `relay-spawn` /
   `relay-ledger` / `relay-watch`，拆开升级会出现 doctor 调 `inflight-check` 而锁无此动作、spawn 不写 attempt
   ⇒ 看门狗与 doctor 各自失灵。
3. **本仓私有内容共 3 处真需要合并**（`relay-spawn.ps1` 的 C28 逐字节捕获助手 + C29 prompt 会话 id 回退；
   `relay-watch.ps1` 的 `-MaxSilenceMinutes` + `-KeepRunnerLeftovers` / `Get-RunnerLeftoverPids`），
   其余「同名不同实现」的 3 处（F3 `$terminal`、doctor `stage_session_mismatch`、rule 4b 重绑）
   **取上游一套，不得两留**（已逐行证明语义等价或上游更严，见 §3）。
4. **四份已知偏离登记在案**（D-1…D-4，见 §10），其中 **D-2 是本环必须由人工确认的口径问题**：
   本链声明的产物路径 `docs/relay/stage-1-inventory.md` **已被 C43 占用且是 git 跟踪文件**，
   而计划 §5 明文禁止改写 C43 归档件 ⇒ 本环产物改落 **`docs/relay/stage-1-c44-inventory.md`**（本文件），
   C43 的 `docs/relay/stage-1-inventory.md` **一字节未动**（sha256 复测见 §10 D-2）。

---

## 1. 取证基线（两侧实测 sha256）

### 1.1 环境

| 项 | 实测值 |
|---|---|
| 本仓 | `F:\soft\00selfmade\ecclaw` · 分支 `main` · HEAD `ceb9e0f`（C43 收官，已 push） |
| 本仓工作树 | 4 改（`AGENTS.md` · `docs/relay/relay-runtime.json` · `tools/run-gui-suites.cjs` · `tools/run-gui-suites-selftest.cjs`，= 计划 §7.1 四表口径补丁，已于 2026-12-12 由激活会话落地）+ 8 untracked（`.claude/` · `docs/plan-relay-next40.md` · `docs/relay.json` + **5 个链前遗留**：`.claude/`、`electron/shared/clear-data.js`、`electron/shared/types.js`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`）——**不提交也不删** |
| 上游仓 | `F:\soft\00selfmade\agentask-relay` · 分支 `main` · HEAD `37a5ac9` == `origin/main`（实测 `git rev-parse HEAD origin/main` 两侧同值） |
| 上游工作树 | **10 个改动 + 2 个未跟踪**（B45「F4 `stage_session_id` 重绑 + doctor `stage_session_mismatch`」**已写完未 commit**） |

### 1.2 五件装置逐字节对照

| 装置件 | 本仓字节 / sha256 | 上游 `device/` 字节 / sha256 | 上游 `tool/templates/` 是否同字节 |
|---|---|---|---|
| `relay-lock.ps1` | 25728 / `e6720164d93e2027e96a6441466547f330986d8d9c7e815f51f0ec0318ee77f4` | 37116 / `cbc2e6b5c265a40b93587ef48cb8a03c9f76f0fb9f11819edf418ba5a92714d1` | ✅ 同 sha256 |
| `relay-ledger.ps1` | 50185 / `0e24ded5e22a360d1d503f978064dce82a93fbaa719065bdd15428796d4b734c` | 55335 / `930a5186767436a8dbcdd50931cb3d69d48f46cbbac0e37760f3a25c33bc3c81` | ✅ 同 sha256 |
| `relay-spawn.ps1` | 41231 / `eba96a80882b23f5703a2d8dd339bd3a3781e4225dfbd6487f31b21225523507` | 37353 / `9f0807cbd90e47acaca47c502bac14e0f3a59316df1a2d152d633e9c587fd7ad` | ✅ 同 sha256 |
| `relay-watch.ps1` | 16322 / `91048726ddc223d4ed746804705b616bd6dd5a7ea59878e71ae4307157a11917` | 21333 / `51ba2aee57edbc2a2ad4c180eb9a85298a65e3cdd714d2715693d68256186df6` | ✅ 同 sha256 |
| `start-relay.ps1` | 64249 / `7003a66903a55194fb9a1a8734b93fa560c71e2e682f9fa8203f27c711f28ea5` | 65625 / `5ce2b1d42d696156f7d1efa74c9e00fb4836fa69ff9b8ebbb2dabe14bbcd31a3` | ✅ 同 sha256 |

- **`device/` ↔ `tool/templates/` 5/5 逐字节相同**（每件的两次 sha256 输出完全一致）⇒ 上游发布态自洽。
- **本仓五件与上游五件全部不同** ⇒ 已在实质分叉（计划 §1.1 的结论在 2026-12-14 复测**仍成立**，sha16 与字节数逐项吻合）。
- 上游五件均为 **ASCII、无 BOM**（实测首 3 字节 `3c 23 0a` = `<#` + LF）⇒ 复制后不必做编码转换（计划 §5 的编码铁律满足）。

### 1.3 差分行数（`diff -u` 本仓 → 上游）

| 文件 | 上游新增行 `+` | 本仓独有行 `-` | 形态判读 |
|---|---|---|---|
| `relay-lock.ps1` | 239 | 4 | **上游超集**（4 行删 = 同句旧版：TTL 1800、adopt 文档、ValidateSet、Note 参数） |
| `relay-ledger.ps1` | 171 | 82 | 上游超集 + 语义改写（详见 §2 F3/F4/B44 与 §3 P4–P6） |
| `relay-spawn.ps1` | 155 | 248 | **本仓私有块被上游删**（C28 捕获助手 162 行 + C29 24 行）⇒ 必须合并 |
| `relay-watch.ps1` | 361 | 225 | 上游重写（6 hunk），本仓私有 3 处参数/函数（§3 P3） |
| `start-relay.ps1` | 4 | 4 | **纯升级项**（4 行 = 同句旧版，删的是被替换的原句） |

---

## 2. 清单 A · 上游新增功能（逐字替换后本仓即得）

| ID | 功能 | 上游落点（实测） | 本仓现状（实测） | 风险 |
|---|---|---|---|---|
| **F2** | **锁 TTL 1800 → 5400** | `device/relay-lock.ps1` `$defaultTtlSeconds = 5400`（+ 注释说明「35 分钟的测试跑批活不过旧 30 分钟 TTL」） | `$defaultTtlSeconds = 1800`（本仓 `relay-lock.ps1:101`）+ `relay-runtime.json` `lock_ttl_seconds: 1800` | 低。**两处都要改**（脚本默认值 + 描述符），只改一处则描述符仍会把 TTL 拉回 1800 |
| **F2b** | 锁记录写 `renew_after` 提醒字段 | `relay-lock.ps1` acquire + renew 两处写入 `renew_after = now + max(60, ttl/2)` | 本仓无 | 低 |
| **F1** | **看门狗完整版** | `device/relay-watch.ps1`（21333 B）：新增 `Get-OpenAttempt` · `Close-DeadAttempt` · `Set-ChainBlocked` · `Commit-LedgerPatch`（走闸门提交 patch）· `Invoke-AutoRespawn` 重写 · `WATCH_*` 事件族 | 本仓旧版（16322 B）：有 watch 主循环 + 旧 respawn，但**无 attempt 集成、无 Set-ChainBlocked、无闸门 patch 提交** | 中。功能是**纯增**，但事件名变了 ⇒ 本仓 capture/chain 自测若断言旧事件名会红（见 §9 探针） |
| **F3** | **终态豁免** | `device/relay-ledger.ps1` `$chainTerminal` | 本仓自研 `$terminal`（C43 F3，commit `733c76c`） | 低。**已逐行证明两套语义等价**（见 §3 P4）⇒ 取上游一套 |
| **F4** | **`stage_session_id` 重绑（B45-F4 新语义）** | `device/relay-ledger.ps1`：与 `stage_done` **互斥**（`stage_session_id_with_stage_done`）· 重绑后**把新 id 登记进 `sessions[]` 流水**（`LEDGER_SESSION_REGISTERED`）· 兼容老台账 `stage` 键 | 本仓 rule 4b（旧语义：无互斥、**不登记流水**、不兼容老键） | 中。**上游更严**。本链的 hand-off patch 用 `stage_done`+`bump_current_stage`+`next_session_id` 三意图，**不含** `stage_session_id` ⇒ 不触发互斥 |
| **F4b** | doctor `stage_session_mismatch`（升级版） | `device/relay-ledger.ps1`：要求**目标阶段未 done** + 兼容 `id`/`stage` 双键 | 本仓旧版：**不检查阶段状态** ⇒ 已 done 的阶段与 `next_session_id` 不同就会假红 | 中。升级即消假红（C43 遗留门禁漂移 F3 的另一半） |
| **B44** | **doctor 死链规则** | `device/relay-ledger.ps1`：`status=running` + 当前阶段未 done ⇒ 调 `relay-lock.ps1 -Action inflight-check`，命中 `SPAWN_INFLIGHT stale` ⇒ 报 `DANGLING … reason=stage_session_dead` | 本仓无 | **高（互锁）**：直接依赖上游 `relay-lock.ps1` 的 `inflight-check` 动作 ⇒ 锁未同步升级则此规则**静默失效** |
| **B43** | **在飞台账（in-flight ledger）** | `device/relay-lock.ps1`：新动作 `inflight-check` / `inflight-claim` / `inflight-record` / `inflight-clear` + `.spawn-inflight.json` + `.spawn-inflight.lock` 原子 claim + 1800 s 陈旧判定 + `gate-status` 增加 `GATE_INFLIGHT` 行；`device/relay-spawn.ps1` 新增 `-Stage` 参数与「2a-bis 在飞闸门」+ `Close-Attempt` | 本仓全无 | **高（互锁）**：spawn 必须写 attempt，watch/doctor 才能读；缺一即失效 |
| **F5** | **复跑预算（同一目标 ≤2 轮）** | 上游 `protocol/AGENT-RELAY.md` §17.1（协议级）+ `relay-spawn.ps1` 的 `--max-budget-usd` / `--max-turns` 预算帽与降级告警 | 本仓 `relay-spawn.ps1` **已有** `--max-budget-usd`/`--max-turns` 与同款降级告警；但**本仓协议件无 §17** | 低（装置侧本仓已具备；协议侧见 D-1） |
| **F6** | **末环配方（LAST STAGE）** | `device/start-relay.ps1` 三套 runtime（mcode / claude-code / cli）的 `completionRule` 追加 `LAST STAGE:` 句：末环**不复制 prompt、不起下一环、不转交锁**，并保留原句使 wiring-check 通过 | 本仓无 | 中。本链第 4 环靠「两笔 patch + 放锁 + 停止」人工配方收口；上游句可作为**双保险**（但 prompt 由环 1 逐字复制生成，环 2/3 不得改写它 ⇒ **本链不使用**该句，仅登记） |
| **F7** | **模型 id 单一真源（描述符）** | 上游 `protocol/AGENT-RELAY.md` §17.2（`MODEL ID SINGLE SOURCE` = `docs\relay\relay-runtime.json`） | 本仓**装置侧未实现**，但**capture 两份自测已按此形态实现**（§3 P8）；本仓协议件无 §17 | 低（与 P8 同向） |
| — | 上游 `ledgerRuleText` 精确化 | `start-relay.ps1`：把 `stage_session_id` 标为「唯一例外」并写明三条前置（链 running / 阶段未 done / 新 id 是 uuid，指向 protocol §18） | 本仓旧句只做描述 | 低（prompt 文本，指向本仓协议不存在的 §18 ⇒ 见 D-1） |

---

## 3. 清单 B · 本仓私有改动（整件覆盖后会丢的东西）

| ID | 文件 | 私有内容（实测定位） | 丢失后果 | 环 2 处置 |
|---|---|---|---|---|
| **P1** | `docs/relay/relay-spawn.ps1` | **C28 逐字节捕获助手**（`Decode-CapturedBytes` · `New-CapturedLine` · `Add-CapturedChunk` · `Invoke-CapturedProcess`，共 162 行，注释标 `--- C28 capture helpers (begin/end) ---`）。上游**没有**这组函数，用 `& ... 2>&1` 文本捕获 | **高**：CJK 输出会按宿主控制台代码页（936）变成乱码，`docs\relay\relay-spawn-output\<sessionId>.txt` 里的中文全废；正是 C28 当初修的病 | **必须从备份合并回新版**，逐字取回原 162 行（不改一字） |
| **P2** | `docs/relay/relay-spawn.ps1` | **C29**：ledger 无 `next_session_id` 时，从 prompt 头 `RELAY_SESSION_ID=` 解析会话 id（注释标 `C29`） | 中：上游只走 ledger，ledger 空则生成新 GUID ⇒ 与台账 `next_session_id` 脱钩 | **建议保留**（上游 ledger 路径为主，prompt 为回退，不冲突） |
| **P3** | `docs/relay/relay-watch.ps1` | `-MaxSilenceMinutes` 参数 · `-KeepRunnerLeftovers` 开关 · `Get-RunnerLeftoverPids`（停止 `C:/Temp/ecclaw-verify` 下带 `user-data-dir` 的 electron 实例） | 中高：**ecclaw 专属**。fixture 实例占 9223 等端口，重拉前不清理 ⇒ 新实例起不来（这也是计划 §3「跑批前后各核一次 9223」的同源问题） | **必须保留**（上游无此二者） |
| **P4** | `docs/relay/relay-ledger.ps1` | F3 自研 `$terminal` | 低 | **取上游一套**。已逐行证明等价：本仓 `$terminal = $curOk -and $maxOk -and ($curNum -gt $maxNum) -and $allStagesDone -and (@('done','blocked') -contains $statusText)`；上游 `$chainTerminal = ($allStagesDone -and $maxOk -and $curOk -and ($curNum -gt $maxNum) -and (($statusText -eq 'done') -or ($statusText -eq 'blocked')))`；两侧 `$allStagesDone` 的**派生源同为 `$stageList`→`$stageKeys`**（逐行比对：本仓 `relay-ledger.ps1:334-346` 与上游 `device/relay-ledger.ps1:336-350` 代码块逐字一致）⇒ `$stageKeys.Count` ≡ `$stageList.Count` ⇒ **语义完全等价** |
| **P5** | `docs/relay/relay-ledger.ps1` | doctor 旧版 `stage_session_mismatch`（不检查目标阶段是否 done） | 低（上游更严，是修复） | **取上游** |
| **P6** | `docs/relay/relay-ledger.ps1` | rule 4b 旧版重绑（无 `stage_done` 互斥 / 不登记 `sessions[]` / 不兼容老键） | 低（上游更严且更全） | **取上游** |
| **P7** | `docs/relay/relay-runtime.json` | `lock_ttl_seconds: 1800` → **改 5400**；`spawn_command` 里的**真实模型 id**（当前 `MiniMax-M3.1-Flash`，2026-12-14 已按「换 provider 四处同步」重同步）；`model_ruling_2026_12_08` · `model_sync_2026_12_14` 注记；`rule_files`；`runtime`/`next_link_mode`/`spawn_rule` | **高**（若被安装器重写 ⇒ 模型 id 回落到上游默认 ⇒ sidecar 400；TTL 回落 1800 ⇒ 跑批期间锁过期） | **保留 + 只改 TTL**；模型 id 维持 `MiniMax-M3.1-Flash`（**不要**回退成 `-Model auto`，F7 铁律） |
| **P8** | `tools/relay-capture-encoding-selftest.ps1` / `.cjs` | **F7 修复**：从 `docs/relay/relay-runtime.json` 读 `spawn_command` 的 `-Model` token，断言渲染后的命令一致（`.ps1:1151-1172`、`.cjs:774-819`） | **高**（回退成硬编码 `-Model auto` ⇒ 非百炼 provider 必 400，C43 门禁漂移 F7 复发） | **保留，不得回退**；本链**不改**这两个文件（除升级回退时才动） |
| **P9** | `docs/AGENT-RELAY.md` | 本仓协议（46265 B，14 节） | 低（无门禁读它：实测 `tools/` 下**无任何文件**引用 `AGENT-RELAY`） | **不升级**（计划红线「协议件只读对照，不升级」）⇒ 登记 D-1 |
| **P10** | `AGENTS.md` / `CLAUDE.md` / `docs/RELAY-ADAPTATION.md` | 家规三件（本项目裁决 + 托管块定制） | **最高**（被冲即家规语义丢失） | **一字节都不改**；环 2 结束复核三件 sha256 与 §6 表一致 |

---

## 4. 装置互锁与升级原子性（硬要求）

| 互锁 | 跨哪几件 | 只升一部分的后果 |
|---|---|---|
| 在飞台账四动作 | `relay-lock`（实现 4 动作）⇄ `relay-spawn`（`inflight-claim`/`inflight-record`）⇄ `relay-watch`（`Get-OpenAttempt`/`Close-DeadAttempt`）⇄ `relay-ledger`（doctor 调 `inflight-check`） | 锁未升 ⇒ spawn 的 claim 报「参数非法」；spawn 未升 ⇒ 不写 attempt ⇒ watch/doctor 无 attempt 可读（**死环仍无声**）；ledger 未升 ⇒ 无 B44 死链规则 |
| 锁 TTL | `relay-lock`（脚本默认 5400）⇄ `relay-runtime.json`（`lock_ttl_seconds`） | 只改脚本 ⇒ 描述符仍写 1800 时脚本按**记录值**走 1800（`ttl_source=recorded`，本次 renew 实测即如此） |
| 末环判定 | `start-relay.ps1`（生成 prompt 文本）⇄ `relay-wiring-check.cjs`（校验 prompt 文本） | 删掉 `LAST STAGE` 句 ⇒ wiring-check 必红（上游注释明写） |

⇒ **环 2 动作序**：先备份 13 件 → 再把 `docs/relay/` 五件**整体替换**为上游已发布字节 → 再逐项合并 P1–P3 →
再改 `relay-runtime.json` 的 TTL → 最后**逐件 sha16 复核**（五件应等于上游 sha16，合并件则等于「上游字节 + 私有段」，须逐条列证据）。

---

## 5. `-Force` 破坏面复核（源码实测 · `tool/scripts/install-relay.ps1`）

| # | 破坏面 | 源码证据（上游 `tool/scripts/install-relay.ps1`） | 结论 |
|---|---|---|---|
| 1 | **装置五件** | `Install-File`（:281-293）：目标已存在且字节不同 ⇒ 无 `-Force` 则 `Warn … kept` **不升级**；有 `-Force` 才 `Copy-Item -Force` 覆盖。调用点 :675-682（五件 + `AGENT-RELAY.md` + `RELAY-SOP.md`） | **不带 `-Force` ⇒ 装置件不升级（升级目标落空）**；带 `-Force` ⇒ 覆盖，但 P1/P2/P3/P7 全部蒸发 |
| 2 | **`docs/RELAY-ADAPTATION.md` 整篇替换** | :844-858：`elseif ($Force) { … replaced … }`（整文件覆盖，**不是**只换 3/4/5 节）；无 `-Force` 且无 `-AnswersFile` ⇒ `SKIP … exists kept` | `-Force` ⇒ **本项目裁决整篇丢失**（P10） |
| 3 | **`AGENTS.md` / `CLAUDE.md` 托管块内容替换** | :732-739（rule targets）+ :924 `if ($Force) { … }` else `present_kept` ⇒ `-Force` 替换 **块内内容**（非仅包壳） | `-Force` ⇒ **项目定制 §A/§B 丢失**（P10） |
| 4 | **`docs/relay/relay-runtime.json` 无条件重写** | :1036-1051：直接 `WRITE relay-runtime.json bytes=… mode=…`，**不经 `Install-File`**、不受 `-Force` 开关约束 | ⇒ **无论带不带 `-Force` 都会被重写** ⇒ P7（模型 id + TTL）必丢 ⇒ **安装器路径在本仓不可用** |
| 5 | **`docs/relay.json` 台账** | 安装器从不写台账（源码无台账写入分支） | 台账安全（与计划 §1 一致） |

⇒ **结论：路径 (b) 定稿** —— 不跑安装器，只把上游 `device/` 五件**逐字**复制进 `docs/relay/`；
家规三件、描述符、协议件、capture 两份**一律不动**（描述符只改 TTL 一个数）。

---

## 6. 备份清单（13 件 · 环 2 第一动作）

> 计划 §1.4/§2 写「11 件」，但同句枚举出的实为 **13 件**（家规三件 + `docs/AGENT-RELAY.md` + `docs/RELAY-SOP.md`
> + `relay-runtime.json` + 五件装置 + 两份 capture 自测）。本环按 **13 件**执行并登记 D-3。

**落点**：`C:/Temp/ecclaw-verify/c44-backup/`（镜像仓内相对路径，**只增不删**）

| # | 仓内相对路径 | 字节 | sha256（2026-12-14 实测） |
|---|---|---|---|
| 1 | `AGENTS.md` | 24298 | `68bc182e2cef388c83325a365159f798871ca52d7853d3a8c0d6549ba018b319` |
| 2 | `CLAUDE.md` | 5081 | `663bb6ffa431d0eaa90cc9f879505ccc26cdeb97302fca63dfeca7d084b32c29` |
| 3 | `docs/RELAY-ADAPTATION.md` | 17565 | `f004d6879b14a2eaa9d6128a49ccfbd8abb95b20ea722ac84f6add4a07614640` |
| 4 | `docs/AGENT-RELAY.md` | 46265 | `04143db5249dcb02efa96c6aa469a12a8baab64ec4b6fef6b5ee27a90a59bee1` |
| 5 | `docs/RELAY-SOP.md` | 7455 | `882011499729e86c96128a93c6d91fc047b7c0741261cbcb8a447f5e81798e63` |
| 6 | `docs/relay/relay-runtime.json` | 2213 | `7d5797c864c45bf6f66c5c880593214540fee82840b7efe81ac59c256c58bd9e` |
| 7 | `docs/relay/relay-lock.ps1` | 25728 | `e6720164d93e2027e96a6441466547f330986d8d9c7e815f51f0ec0318ee77f4` |
| 8 | `docs/relay/relay-ledger.ps1` | 50185 | `0e24ded5e22a360d1d503f978064dce82a93fbaa719065bdd15428796d4b734c` |
| 9 | `docs/relay/relay-spawn.ps1` | 41231 | `eba96a80882b23f5703a2d8dd339bd3a3781e4225dfbd6487f31b21225523507` |
| 10 | `docs/relay/relay-watch.ps1` | 16322 | `91048726ddc223d4ed746804705b616bd6dd5a7ea59878e71ae4307157a11917` |
| 11 | `docs/relay/start-relay.ps1` | 64249 | `7003a66903a55194fb9a1a8734b93fa560c71e2e682f9fa8203f27c711f28ea5` |
| 12 | `tools/relay-capture-encoding-selftest.ps1` | 82702 | `c973ad5aebb83bfcb4e81c240fa0031c08517963937e80890187f51e46f4007f` |
| 13 | `tools/relay-capture-encoding-selftest.cjs` | 67013 | `400542a15f4f225653b4785f27e4c4accac5c95c8cc9087fc7700c46103ef953` |

**备份后置校验**：逐件 `sha256sum` 与本表比对，全部相等才算备份成功；备份目录**只增不删**。

---

## 7. 上游 provenance

| 项 | 实测值 |
|---|---|
| 上游仓 / 分支 / HEAD | `F:\soft\00selfmade\agentask-relay` · `main` · `37a5ac9478ac02aabae549e7fffab2dd16c5439f` == `origin/main` |
| 上游工作树未提交项 | 10 改（`HANDOFF.md` · `MANIFEST.txt` · `device/relay-ledger.ps1` · `device/start-relay.ps1` · `protocol/AGENT-RELAY.md` · `scripts/selftest.ps1` · `tool/SKILL.md` · `tool/templates/AGENT-RELAY.md` · `tool/templates/relay-ledger.ps1` · `tool/templates/start-relay.ps1`）+ 2 未跟踪（`tool/references/selftest-2026-12-10-b45.md` · `.txt`）= **B45 未 commit** |
| **重要限定** | 本链要复制的 `device/relay-ledger.ps1`（55335 B）与 `device/start-relay.ps1`（65625 B）**在上游工作树里是未提交改动**；`relay-lock` / `relay-spawn` / `relay-watch` 与上游 HEAD 一致（未在改动清单里）⇒ **「上游已发布」在本链精确指「上游 `device/` 目录当前字节」**，其中两件尚未进上游 git 历史（登记 D-4，交人工 commit/push） |
| `device/` ↔ `tool/templates/` | 5/5 逐字节相同（sha256 逐件配对一致）⇒ 上游发布态自洽，可任选其一为复制源（本链取 `device/`） |
| 已安装 skill 根（三根） | `C:/Users/Duanyi/.claude/skills/agentask-relay` · `D:/Users/Duanyi/.claude/skills/agentask-relay` · `E:/Users/Duanyi/.claude/skills/agentask-relay` —— 三根 `templates/relay-lock.ps1` 的 sha16 均为 `cbc2e6b5c265a40b`（= 上游 `device/`）⇒ **安装源已含 B45 内容**，不必等上游 commit 才能装 |

---

## 8. 环 2 执行清单（本环只出方案，不动手）

1. **备份**：按 §6 的 13 件复制到 `C:/Temp/ecclaw-verify/c44-backup/<仓内相对路径>`，逐件 sha256 复核相等。
2. **整件升级**：把上游 `device/` 五件**逐字**复制进 `docs/relay/`（`cp` 字节复制，**不手抄 diff、不改写上游语义**）。
   复制后逐件 sha256 复核：`relay-lock` / `relay-watch` / `relay-spawn` / `start-relay` 应与上游 sha256 **完全相等**
   （若不等 ⇒ 说明已混入私有段，逐件说明）；`relay-ledger` 因合并 F3/F4 后**不等于**上游 sha256 ⇒ 单独列证据。
3. **私有改动复原**：
   - `relay-spawn.ps1`：从备份**逐字取回** C28 捕获助手 162 行（放在上游新版同等位置，函数名与实现**一字不改**）
     + C29 prompt 会话 id 回退块；断言「上游 B43 在飞闸门在」+「C28 四函数在」+「C29 在」。
   - `relay-watch.ps1`：从备份取回 `-MaxSilenceMinutes` · `-KeepRunnerLeftovers` 两个参数与 `Get-RunnerLeftoverPids` 函数
     及其在 respawn 前的调用点；断言「上游 `Get-OpenAttempt`/`Set-ChainBlocked` 在」+「本仓三处在」。
   - `relay-ledger.ps1`：**不取回** P4/P5/P6（三处一律用上游实现）⇒ 断言本仓旧标识 `$terminal` 已不存在、
     `$chainTerminal` 存在且**只存在一份**。
4. **描述符**：`docs/relay/relay-runtime.json` 只改 `lock_ttl_seconds: 1800 → 5400`；其余字段
   （`spawn_command` 的 `MiniMax-M3.1-Flash`、`model_ruling_2026_12_08`、`model_sync_2026_12_14`、`rule_files`）**一字不动**。
5. **家规三件零改动**：环 2 结束复核 `AGENTS.md` / `CLAUDE.md` / `docs/RELAY-ADAPTATION.md` 三件 sha256 与 §6 表**完全一致**；不一致 ⇒ 立即用备份整体还原并在 stage-2 inventory 记红。
6. **协议件不动**：`docs/AGENT-RELAY.md` 保持 46265 B / `04143db5…`（D-1）。
7. **capture 两份不动**：保持 §6 的 12/13 两行 sha256（P8 不回退）。
8. **编码复核**：五件复制后复核首 3 字节为 `3c 23 0a`（ASCII 无 BOM，PS 5.1 按 GBK 读吞 LF 的老坑不得复现）。
9. **本环不跑全量**：只跑装置相关门禁（capture 两份 + wiring-check + chain-guard + doctor + 锁 TTL 实测），全量 L1 留给环 3。

---

## 9. 环 3 验收清单（交棒用）

**门禁全表 11 项（基线：C43 终态）**：capture `.ps1` ≥215/0 · `.cjs` ≥231/0 · fixture-guard 52/0 · GUI 自测 ≥162/0 ·
regress-diff 185/0 · chain-guard 46/46 · wiring-check `ok checks=12` · `pnpm typecheck` / `pnpm build` RC0 ·
MCP 工具数 27 · 跑批后 9223 无残留监听 · doctor `ok findings=0`。

**本链专有验收 3 项**：
① 锁 TTL **实测 5400**（脚本默认值 + `relay-runtime.json` 两处一致；`-TtlSeconds` 覆盖仍生效；`relay-lock.ps1 -Action renew` 输出 `ttl_s=5400`）；
② doctor 对已收官链**不假红**（用 `docs/relay/c43-closeout-done.json` 跑 doctor ⇒ 不报 `beyond_stage_cap` / `stage_missing` / `stage_session_mismatch`，退出码 0）；
③ `relay-watch.ps1` 能报出**死环**并给收尾建议，且**不开 `-AutoRespawn`**（上游有意默认关；构造死链台账实测，报死环即可，**不得**自动重拉）。

**受影响族 L1**：若五件装置升级影响跑批路径 ⇒ 独占跑批锁跑全量，对比 `docs/relay/l1-baseline-c43.md`（110 套 / PASS 3418 / FAIL 0 / SKIP 5）；
FAIL 必须为 0；达不到绿线按 AGENTS.md 归属四档**如实登记**并写 `blocked`，**不得伪造全绿**。

**探针先行提醒（阶段 1 已识别的可能红点）**：
- `relay-watch.ps1` 事件名改版（`WATCH_*` 族）⇒ 若本仓 capture/chain 自测断言了旧事件名会红；
- 上游 `relay-ledger.ps1` 的 `$patchKeys` 顺序变化 + `stage_session_id` 移位 ⇒ 若闸门自测断言 patch 键序会红；
- 上游 `start-relay.ps1` 的 `ledgerRuleText` 措辞变化 ⇒ 若 wiring-check 对 prompt 文本做字面比对会红（实测 `tools/` 下无脚本引用 `AGENT-RELAY`，但 wiring-check 可能断言 prompt 片段）⇒ 环 2 末尾先跑 wiring-check 探针。

---

## 10. 已知偏离与风险登记

| ID | 事项 | 实测依据 | 处置 | 需人工确认 |
|---|---|---|---|---|
| **D-1** | **协议件不同步**：本仓 `docs/AGENT-RELAY.md` 仅 14 节（46265 B），上游 `protocol/AGENT-RELAY.md` 有 18 节（60019 B，多出 §15 在飞台账 · §16 看门狗 F1 + doctor 终态豁免 F3 · §17 复跑预算 F5 + 模型 id 单一真源 F7 · §18 会话身份重绑 F4）。升级后的 `start-relay.ps1` 会在 prompt 里引用「protocol section 18」 | `grep '^## '` 两侧对比（§15–18 仅在上游） | 本链**不升级协议件**（计划红线）⇒ prompt 中该指向在本仓**指不到**，登记为已知偏离；无门禁读该文件（实测 `tools/` 无引用） | **是**（环 4 交人工：是否补升级协议件） |
| **D-2** | **产物路径冲突**：本链声明 `RELAY_ARTIFACT=docs/relay/stage-1-inventory.md`，但该路径**已被 C43 占用且是 git 跟踪文件**（26372 B，2026-12-09）；计划 §2.6 又要求「C43 的 stage-1-inventory.md 保留不覆盖」，§5 更是把 `stage-{1,2,3,4}-inventory.md` 列为**不得改写的 C43 归档件** ⇒ 同一路径不能同时「新增」与「不覆盖」 | `ls -l docs/relay/stage-1-inventory.md`（Dec 9 09:40）+ `git ls-files` 命中 + 计划 §5 明文 | **本环产物落 `docs/relay/stage-1-c44-inventory.md`（本文件）**，C43 的 `docs/relay/stage-1-inventory.md` **一字节未动**（本环结束时实测 sha256 = `c41b16f92d202225a41e485b415414709ed67f032da102ce280e307a74c5410e`，26372 B）。环 2/3/4 一律用 `stage-N-c44-inventory.md`（沿用本仓 `stage-N-cXX-inventory.md` 既有惯例） | **是**（环 4 交人工确认命名口径；若人工要求改回原名，需另行裁决「覆盖 C43 归档件」） |
| **D-3** | 计划写「11 件备份」但枚举出 13 件 | 计划 §1.4 与 §2 自相矛盾 | 按 **13 件**执行（§6） | 否（已按更完整者执行，登记备查） |
| **D-4** | 本链复制的 `device/relay-ledger.ps1` 与 `device/start-relay.ps1` 在上游**尚未 commit**（B45） | 上游 `git status --porcelain`（§1.1、§7） | 本链照用（上游发布态 = `device/` 当前字节）；上游 commit + push 属**另一仓**，交人工 | **是**（沿用计划 §7.3） |
| **D-5** | 上游 `relay-ledger.ps1` 的 B44 死链规则**依赖**上游 `relay-lock.ps1` 的 `inflight-check`；只升其一会静默失效 | 源码：`relay-ledger.ps1` 调 `-Action inflight-check` | 五件**原子同升**（§4） | 否（已作为环 2 硬要求） |

---

## 11. 诚实声明

- §1–§7 的字节数、sha256、diff 行数、源码行号、git 状态**均为 2026-12-14 本会话终端实测**（无一条来自推断）。
- 本环**零改动本仓任何既有文件**：仅**新增**本文件 `docs/relay/stage-1-c44-inventory.md`；未跑 `install-relay.ps1`（任何参数），
  未触碰上游仓，未触碰 `electron/` · `src/` · `resources/` · `AGENTS.md` · `CLAUDE.md` · `docs/RELAY-ADAPTATION.md` ·
  `docs/AGENT-RELAY.md` · `docs/relay/relay-runtime.json` · 五件装置 · capture 两份。
- 本环**未跑任何门禁**（门禁属环 3）；本文不含任何门禁 PASS/FAIL 结论。
- **未起下一环**：按 hand-off 规则，环 2 由 spawn 驱动起，session id 取台账 `next_session_id`。
- 链锁：本环 holder = `fc673f15-4433-4356-a603-bcdb4ba86c71`（`relay-lock.ps1 -Action renew` 实测 `LOCK_RENEWED holder=fc673f15…`，
  本次 `ttl_s=1800 ttl_source=recorded` = **旧 TTL**，正是 F2 要修的 1800 ⇒ 环 2 改完后应复测为 5400）。
- 未删任何文件与夹具；未做任何 git 写；5 个链前遗留 untracked 未提交也未删。

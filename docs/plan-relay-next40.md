# 计划（待起链 · C44）· 上游 agentask-relay 新版装置升级回接与 C43 交人工未结项收口

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。
> 编制时点：2026-12-12（激活会话，**未起链**；本轮只出计划文，链由人按 §4 启动）。

## 目标确认（B33）

- **本链来源（非新选题）**：C43 链（`relay-chain-20261209-090622`）四环全 done、`status=done`、门禁全绿、
  两笔 commit（`733c76c` + `ceb9e0f`）已 push ⇒ 人工收尾段 `docs/relay/stage-4-inventory.md` §9 交人工未结项，
  叠加 C43 链实测暴露的装置缺陷（锁 TTL 1800 < 单轮全量跑批 2100、死环无看门狗）⇒ **机械派生，非推断**。
- **起链指令**：用户在 ecclaw 项目会话内下达「启动接力链 / 继续接力」类指令（`CLAUDE.md` §A.1 激活触发条件）
  ⇒ **本轮明确不起链**，计划文先行。
- **候选的取舍（代裁决 · 常驻授权 `feedback_delegate_decisions`）**：
  | 候选 | 实测现状 | 裁定 |
  |---|---|---|
  | **上游新版装置升级回接（看门狗 / TTL 5400 / 终态豁免 / F4 重绑）** | 本仓 `docs/relay/` 五件装置与上游 `device/` **已实质分叉**（见 §1 逐字节表）；上游 F1/F2/F3/F5/F6 已 push（`11a9023`），F4 在上游工作树**已实现未 commit** | **✅ 选它**（本链目标） |
  | AGENTS.md 三表→四表口径滞后 | `AGENTS.md:21` / `:63` + `tools/run-gui-suites.cjs:7,10` 头注释 + `tools/run-gui-suites-selftest.cjs:251` 标签仍写「三表」 | ⏸ **人工项**（AGENTS.md = 家规源，链环无权改）；补丁文本见 §7.1，**起链前**由人落 |
  | R-01 UI-ready fail-closed 未故障注入 | `tools/suites/phase100-e2e.cjs:79-88` 就绪门与 fail-closed 分支**确在**（产品码零改动），从未故障注入 | ⏸ 下链候选（§7.2） |

  **裁定理由**：装置升级是**唯一能改变链的运行时行为**的一项（锁 TTL 低于跑批时长 ⇒ 跑批期间锁自然过期；
  死环无看门狗 ⇒ 87 分钟死区无告警）。另两项一个是家规源文本同步、一个是测试自身验证，量级不足以单起一链。
- **目标明确性判定（按 B33「目标明确 ⇒ 直接进第 2 步」）**：
  - 验收判据**可验证**：门禁全表 11 项 + 三项专有验收（锁 TTL 实测 5400、doctor 对已收官链不假红、看门狗能报死环），
    装置件与上游 `device/` 逐字节同源可证（sha16），私有改动逐条留证据。
  - 范围**单解**：只做「本仓五件装置 → 上游已发布版本」的整体升级 + 本仓私有改动逐项复原；不动产品码 / 家规语义。
  - 输入**齐备**：本会话已实测五件装置的字节与 sha16（两侧）、上游 `device/`↔`tool/templates/` 身份、
    installer 对本仓的破坏面源码（§1 表）。
  ⇒ 目标明确，起链时**不再发起确认轮**。
- **未结项继承**：AGENTS.md 四表口径 · R-01 故障注入 · 仓外仍在盘清单 **不因本链开跑而消失**，在 §7 继续登记。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行；句内不出现 ASCII 分号）**：
  > C44 = 上游 agentask-relay 新版装置升级回接与 C43 交人工未结项收口（C43 链交人工未结项 R-24）：① 环 1 取证，零改动，逐字节比对上游已发布装置件（agentask-relay device/ 与 tool/templates/ 五件同源）与本仓 docs/relay/ 五件，产出「上游新增功能」与「本仓私有改动」两张清单（上游新增至少含 F1 看门狗完整版、F2 锁 TTL 5400、F3 终态豁免、F4 stage_session_id 重绑与 doctor stage_session_mismatch、F5 复跑预算、F6 末环配方），并实测 install-relay.ps1 对本仓的破坏面（-Force 会替换 docs/RELAY-ADAPTATION.md、AGENTS.md 与 CLAUDE.md 的托管块、docs/relay/relay-runtime.json，无 -Force 时装置件只 kept 不升级），给出逐件备份清单与可执行升级路径，产出 docs/relay/stage-1-inventory.md；② 环 2 实施，先把 AGENTS.md、CLAUDE.md、docs/RELAY-ADAPTATION.md、docs/AGENT-RELAY.md、docs/relay/relay-runtime.json 与 docs/relay 五件装置备份到 C:/Temp/ecclaw-verify/c44-backup 并逐件记录 sha256，再把 docs/relay 的五件装置整体替换为上游已发布版本（逐字复制 device/ 与 tool/templates/ 同源件，禁止手抄上游 diff，禁止改写上游语义），然后逐项复原本仓私有改动（relay-spawn.ps1 驱动侧 41231 字节版本、relay-ledger.ps1 本仓终态豁免与 stage_session_id 语义、relay-runtime.json 的 lock_ttl_seconds 与 spawn_command 里的真实模型 id、tools/relay-capture-encoding-selftest 的 ps1 与 cjs 读取 relay-runtime.json 的 F7 修复），AGENTS.md、CLAUDE.md、docs/RELAY-ADAPTATION.md 三件只允许整体还原不允许改写语义，最后把锁 TTL 提到 5400，产出 docs/relay/stage-2-inventory.md；③ 环 3 验收，门禁全表复跑（capture ps1 至少 215/0、cjs 至少 231/0、fixture-guard 52/0、GUI 自测至少 162/0、regress-diff 185/0、chain-guard 46/46、wiring-check ok checks=12、pnpm typecheck 与 build RC0、MCP 工具数 27、跑批后 9223 无残留监听、doctor ok findings=0），并实测本链三项专有验收（锁 TTL 实测为 5400、doctor 对已收官链不再假红、relay-watch.ps1 能报出死环且不得开启 -AutoRespawn），五件装置与上游 device/ 逐字节一致而私有改动项逐条列证据，全量 L1 若受影响族必须对比 docs/relay/l1-baseline-c43.md，达不到绿线按 AGENTS.md 归属四档如实登记并写 blocked 不得伪造全绿；④ 环 4 门禁全绿与收尾交接（台账两笔 patch 加放锁、交人工 commit 与 push 与活台账 move、README 目录行 186 改 187 与新 5.193 节与第 8 节、task.md 第一百八十七阶段、§7 三项交人工项的交人工口径）；⑤ 贯穿全链硬约束：不改 electron/ 与 src/ 与 resources/ 与 electron/preload 与宿主 MCP 工具面（恒 27）、不改 AGENTS.md 与 CLAUDE.md 与 docs/RELAY-ADAPTATION.md 的语义、零新增依赖、禁 git add -A 与 git add .、链环不做 git 写、禁手写 session_create 与禁用 CreateSession 推进链、禁删除任何既有文件与夹具、5 个链前遗留 untracked 不提交也不删、禁止改上游 agentask-relay 仓库、禁止把本仓手改上游补丁当作接回新版装置的替代、临时产物只落 C:/Temp/ecclaw-verify

## 1. 基线（2026-12-12 激活会话实测复核，非推断）

| 项 | 实测值 |
|---|---|
| 仓库 / 分支 / HEAD | `F:\soft\00selfmade\ecclaw` · `main` · `ceb9e0f`（C43 已 commit **且已 push**，`HEAD==origin/main`） |
| 工作树 | 仅 `.claude/` + 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）——不提交也不删 |
| 活台账 | `docs/relay.json` **不存在**（C43 已 move 归档为 `docs/relay/ledger-moved-2026-12-11-phase186c43chain.json`）⇒ 可 bootstrap |
| 链锁 | `relay-lock.ps1 -Action status` ⇒ **`LOCK_FREE`**（本会话实测） |
| **L1 绿基线（C43）** | `docs/relay/l1-baseline-c43.md` = **110 套 / PASS=3418 / FAIL=0 / SKIP=5** · sha256 `b37f0cef…71d2` · run `C:/Temp/ecclaw-verify/runs/2026-12-09T06-43-26-051Z-81552` |
| 门禁基线（C43 终态） | capture `.ps1` 215/0 · `.cjs` 231/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `ok checks=12` · typecheck/build RC0 · MCP 27 · 9223 无残留监听 · doctor `ok findings=0` |
| 上游仓库 | `F:\soft\00selfmade\agentask-relay` · `main` · `37a5ac9` == `origin/main`（已 push）· **工作树 10 个改动文件 + 2 个未跟踪**（B45「F4 `stage_session_id` 重绑 + doctor `stage_session_mismatch`」，**已写完未 commit**） |
| 上游 `device/`↔`tool/templates/` 身份 | **5/5 IDENTICAL**（working tree 逐字节 `cmp` 相等）⇒ 上游发布态自洽 |
| 上游已发布 skill 根 | `C:/Users/Duanyi/.claude/skills/agentask-relay` · `D:/Users/Duanyi/.claude/skills/agentask-relay` · `E:/Users/Duanyi/.claude/skills/agentask-relay` —— **三根 `templates/` 五件与上游 `tool/templates/` 逐字节同 sha16** ⇒ **安装源已含 B45 内容**，不需等上游 commit 才能装 |
| 装配方 | `install-relay.ps1` 位于 `tool/scripts/`，`Install-File` 逻辑：目标已存在且字节不同 ⇒ **无 `-Force` 则 `kept`（不升级）**；有 `-Force` ⇒ 覆盖。装置件 = `relay-lock` / `start-relay` / `relay-ledger` / `relay-spawn` / `relay-watch` + `docs/AGENT-RELAY.md` + `docs/RELAY-SOP.md` |
| **`-Force` 破坏面（源码实测）** | ① `docs/RELAY-ADAPTATION.md` **整篇替换**（`elseif ($Force)` 分支，非仅 3/4/5 节）② `AGENTS.md` / `CLAUDE.md` 的 `<!-- BEGIN RELAY-PORT -->` 托管块**内容替换**（非仅包壳）③ `docs/relay/relay-runtime.json` **无条件重写** ④ `docs/relay.json` 台账 **left_untouched**（安装器从不写台账） |
| 本仓私有项（`-Force` 会冲掉） | `docs/RELAY-ADAPTATION.md`（本项目裁决）· `AGENTS.md` / `CLAUDE.md` 托管块（项目定制 §A/§B）· `docs/relay/relay-runtime.json`（`lock_ttl_seconds` + `spawn_command` 真实模型 id + F7 依据）· `docs/relay/relay-spawn.ps1`（驱动侧 41231 字节版本）· `docs/relay/relay-ledger.ps1`（本仓终态豁免 + `stage_session_id` 语义）· `tools/relay-capture-encoding-selftest.ps1` / `.cjs`（F7 读 `relay-runtime.json`） |
| `host-project.txt` | **不存在**（C43 链未落；本链若安装器要求则登记为人工项） |

### 1.1 五件装置逐字节对照（2026-12-12 实测 sha16 前 16 位）

| 装置件 | 本仓 `docs/relay/` 字节 / sha16 | 上游 `device/` 字节 / sha16 | 差异要点（实测） |
|---|---|---|---|
| `relay-lock.ps1` | 25728 / `e6720164d93e2027` | 37116 / `cbc2e6b5c265a40b` | 本仓 `$defaultTtlSeconds = 1800`（:101）；上游 **5400**（:123）⇒ F2 未落地本仓 |
| `relay-ledger.ps1` | 50185 / `0e24ded5e22a360d` | 55335 / `930a5186767436a8` | 本仓自研 `$terminal`（C43 F3，commit `733c76c`）与上游 `$chainTerminal` **同名不同实现**；本仓已有 `stage_session_id`（commit `848971d`），上游同款在工作树未 commit |
| `relay-spawn.ps1` | 41231 / `eba96a80882b23f5` | 37353 / `9f0807cbd90e47ac` | **本仓更大** ⇒ 含驱动侧私有改动；上游更小 ⇒ 升级时**必须合并，不得整件覆盖后不还原** |
| `relay-watch.ps1` | 16322 / `91048726ddc223d4` | 21333 / `51ba2aee57edbc2a` | 上游看门狗更完整 ⇒ 纯升级项（F1） |
| `start-relay.ps1` | 64249 / `7003a66903a55194` | 65625 / `5ce2b1d42d696156` | 接近一致 ⇒ 纯升级项 |

### 1.2 本链要解决的实测缺陷（来自 C43 链实测，非推断）

1. **锁 TTL 1800 < 单轮全量跑批 2100**（本仓 `relay-lock.ps1:101` 与 `docs/relay/relay-runtime.json` 的 `lock_ttl_seconds` 都是 1800）
   ⇒ 跑批期间锁自然过期。上游已改 5400，**本链把它落下来**（两处都要改：脚本默认值 + `relay-runtime.json`）。
2. **死环无看门狗**：C43 环 3 曾出现 87 分钟死区（台账仍 running、零告警）。本仓 `relay-watch.ps1` 是较早副本（16322 vs 21333 字节）。
3. **终态豁免两套并存**：本仓 `$terminal`（C43 F3 自研）与上游 `$chainTerminal` **同名不同实现** ⇒ 升级后必须逐行裁定，**不得两边都留**（假红/漏报二选一）。
4. **`-Model auto` 门禁漂移复发风险**：F7 已在本仓修（读 `relay-runtime.json`），**上游未修** ⇒ 升级装置时**不得**把本仓 capture 自测回退成硬编码 `-Model auto`。

## 2. 四环设计

### 环 1 · 取证与升级方案定稿（零改动 · 不写本仓任何文件）

1. **逐件 diff**：对 §1.1 的五件做**本仓 ↔ 上游**逐行 diff，产出两张清单：
   - 「**上游新增功能**」= 纯升级、逐字替换后本仓不缺任何能力（F1 看门狗 / F2 TTL / F3 终态豁免 / F4 重绑 / F5 复跑预算 / F6 末环配方 …）。
   - 「**本仓私有改动**」= 升级后**会丢**的东西（spawn 驱动侧 / `$terminal` / `stage_session_id` 语义 / F7 读取 / `relay-runtime.json` 定制）。
2. **破坏面复核**：实测 `install-relay.ps1` 在本仓的落地行为（只读运行 `-WhatIf` 式核对 + 源码比对），把 §1 的「`-Force` 破坏面」四行逐条确认。
3. **升级路径定稿**：二选一并写明理由 —— (a) `install-relay.ps1 -Force` 后**逐件整体还原**家规三件；(b) **选择性装置升级**（不跑安装器，只把上游 `device/` 五件逐字复制进 `docs/relay/`，其余文件一律不动）。
   **默认取 (b)**：安装器会连带改写家规三件与 `relay-runtime.json`，而本仓这三件的私有内容正是要保的 ⇒ 走安装器等于自己制造要复原的损伤。
   若环 1 实测推翻 (b)，须在 inventory 里写明推翻理由与替代动作。
4. **备份清单**：给出 11 件备份目标（家规三件 + `docs/AGENT-RELAY.md` + `docs/RELAY-SOP.md` + `relay-runtime.json` + 五件装置 + 两个 capture 自测）与备份落点 `C:/Temp/ecclaw-verify/c44-backup/` + 逐件 sha256。
5. **上游 provenance**：记录安装源（三根 skill 根 / 上游 `tool/templates/`）的 sha16 与上游 commit `37a5ac9` + 工作树状态（B45 未 commit 事实登记）。
6. 产出 `docs/relay/stage-1-inventory.md`（**新增**；C43 的 `stage-1-inventory.md` 保留不覆盖）。

### 环 2 · 实施（备份 → 装置升级 → 私有改动复原 → TTL 5400）

1. **先备份后动手**：按环 1 清单把 11 件复制到 `C:/Temp/ecclaw-verify/c44-backup/`（**备份只增不删**），逐件 sha256 记录进 inventory。
2. **装置升级**：把上游 `device/` 五件**逐字**复制进本仓 `docs/relay/`（`device/` 与 `tool/templates/` 已证同源，复制后逐件 sha16 复核 = 上游 sha16）。
3. **私有改动复原**（逐项，每项一条证据）：
   - `relay-spawn.ps1`：把环 1 认定的驱动侧私有段**从备份合并回**新版脚本（合并后逐条断言：新版能力在 + 私有段在）。
   - `relay-ledger.ps1`：终态豁免**只保留一套**（本仓 `$terminal` vs 上游 `$chainTerminal` 取其一，语义以 C43 F3 的判定口径为准），`stage_session_id` 语义保留本仓口径并吸收上游 F4 重绑逻辑。
   - `relay-runtime.json`：`lock_ttl_seconds` 改 **5400**；`spawn_command` 保留当前激活 provider 的**真实模型 id**（`deepseek-v4.1-flash-1017`，若 provider 已变则按 §5 铁律四处同步）。
   - `tools/relay-capture-encoding-selftest.ps1` / `.cjs`：保留 F7 形态（从 `relay-runtime.json` 的 `spawn_command` 读 `-Model`），**禁止**回退硬编码 `-Model auto`；检查总数不变（`.ps1` 215 / `.cjs` 231）。
4. **家规三件不动**：`AGENTS.md` / `CLAUDE.md` / `docs/RELAY-ADAPTATION.md` **一个字节都不改**（若误改 ⇒ 用备份整体还原并在 inventory 记红）。
5. **不跑全量**：本环只跑装置相关门禁（capture 两份 + wiring-check + chain-guard + doctor + 锁 TTL 实测），**全量 L1 留给环 3**。
6. 产出 `docs/relay/stage-2-inventory.md`。

### 环 3 · 验收（门禁全表 + 三项专有验收）

- **门禁全表**（§1 基线 11 项，逐项跑并记录 PASS/FAIL/总数）：capture `.ps1` ≥215/0 · `.cjs` ≥231/0 · fixture-guard 52/0 · GUI 自测 ≥162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `ok checks=12` · `pnpm typecheck` / `pnpm build` RC0 · MCP 工具数 27 · 跑批后 9223 无残留监听 · doctor `ok findings=0`。
- **专有验收 ①（锁 TTL）**：实测本仓锁默认 TTL = **5400**（脚本默认值与 `relay-runtime.json` 两处一致），并验证 `-TtlSeconds` 覆盖仍生效。
- **专有验收 ②（doctor 不假红）**：拿 `docs/relay/c43-closeout-done.json` 跑 doctor ⇒ 终态豁免**不报** `beyond_stage_cap` / `stage_missing` / `stage_session_mismatch`，退出码 0。
- **专有验收 ③（看门狗能报死环）**：`relay-watch.ps1` 对一条**构造的**死链台账能报出死链并给出收尾建议；**不得开启 `-AutoRespawn`**（上游有意默认关，**别顺手打开**）。
- **全量 L1**：若五件装置升级影响到跑批路径 ⇒ 独占跑批锁跑全量，对比 `docs/relay/l1-baseline-c43.md`（110 套 / 3418 / 0 / 5）；`FAIL` 必须为 0，达不到绿线按 AGENTS.md 归属四档如实登记并写 `blocked`，**不得伪造全绿**。
- 产出 `docs/relay/stage-3-inventory.md`。

### 环 4 · 门禁全绿与收尾交接

- **门禁**：环 3 全表复跑确认全绿（逐项落数）。
- **台账两笔 patch**：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
  每环台账 stage 条目**必须带 `write_set` 数组**（相对仓根、正斜杠）。
- **交人工**：逐文件 `git add`（**禁 `git add -A` / `git add .`**）+ commit + push；活台账 **move** 腾位；
  README 目录行 186→187 + 新 `## 5.193` + §8「当前状态（2026-12-12 · C44）」；`task.md` 第一百八十七阶段
  （一段写两段事实：装置升级回接 + 剩余未结项交人工口径）。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得起第 5 环**。

## 3. 红线（本链专用）

- **新增**：`docs/plan-relay-next40.md`（本文件）· `docs/relay/stage-{1,2,3,4}-inventory.md` ·
  `docs/relay/c44-stage{1,2,3,4}-{append,done}.json` · `docs/relay/next-relay-prompt.txt`（安装器产物，gitignored）。
- **改**：`docs/relay/{relay-lock,relay-ledger,relay-spawn,relay-watch,start-relay}.ps1`（环 2 主改）·
  `docs/relay/relay-runtime.json`（环 2：`lock_ttl_seconds` 5400）·
  `tools/relay-capture-encoding-selftest.ps1` / `.cjs`（**仅在升级回退 F7 时才改**；不得放宽断言）·
  `README.md` / `task.md`（**仅环 4**）。
- **不改**：`electron/**` · `src/**` · `resources/**` · `electron/preload/**` · `AGENTS.md` · `CLAUDE.md` ·
  `docs/RELAY-ADAPTATION.md` · `docs/AGENT-RELAY.md`（协议件**只读对照**，不升级）· `docs/relay.json`（台账只经闸门）·
  宿主 MCP 工具面（恒 27）· `package.json` 依赖字段 ⇒ **本链无写集豁免**。
- **禁手抄上游补丁**（核心红线）：**不得**把上游 diff 手工誊进本仓脚本充作「接回新版装置」——装置升级必须是
  **整件替换为上游已发布字节**（sha16 可证）。合并只允许发生在「上游新版 ⨯ 本仓私有改动」这一步，且要逐条列证据。
- **禁 `-Force` 冲家规三件**：不得对 `AGENTS.md` / `CLAUDE.md` / `docs/RELAY-ADAPTATION.md` 施加任何会改写其内容的安装动作。
- **禁 `-AutoRespawn`**：看门狗默认关是上游有意设计，**别顺手打开**（上游 HANDOFF 下一环候选④ 明写）。
- **禁改上游仓库**：`F:\soft\00selfmade\agentask-relay` 不在本链写集内（上游 B45 commit+push 交人工，见 §7.3）。
- **只读**：`C:/Temp/ecclaw-verify/`（含 C43 基线件）；备份落 `C:/Temp/ecclaw-verify/c44-backup/`；临时产物只落该目录。
- **不外泄**：仓外仍在盘的真实业务/客户文档一律不得入仓（业务与客户资料不外泄）。
- **诚实口径**：探针先行；实测与假设冲突以实测为准；**不得把「未跑全量」写成「已跑全量」**；**不得把「装置已升级」写成「功能已验证」**；
  拿不到证据一律 `blocked`，**不得伪造样本或放宽阈值**。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**禁止删除任何既有文件与既有夹具**（全局红线）；5 个链前 untracked 不提交也不删。
- **不跑真站套件 `phase3s` / `phase3q`**（铁律 3）；跑批前后各核一次。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 4. 起链（激活会话执行；**本轮不起链**）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 `
  -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 `
  -PlanDoc docs/plan-relay-next40.md -Runtime cc-haha `
  -StageTitles "1. 取证与升级方案定稿（五件装置逐字节 diff + 两张清单 + -Force 破坏面复核 + 备份清单 + 上游 provenance，零改动）; 2. 实施（备份 11 件到 C:/Temp/ecclaw-verify/c44-backup + 装置整件升级为上游已发布字节 + 私有改动逐项复原 + 锁 TTL 5400）; 3. 验收（门禁全表 11 项 + 锁 TTL 5400 实测 + doctor 终态不假红 + 看门狗报死环且不开 -AutoRespawn + 受影响族 L1 对比 c43 基线）; 4. 门禁全绿与收尾交接（台账两笔 patch + 放锁 + 交人工 commit/push/move + README 5.193 + task.md 第一百八十七阶段）"
```

退出码 0 后，按 `docs/relay/next-relay-prompt.txt` 的 `completionRule` 起下一环
（权威源 = `docs/relay/relay-runtime.json` 的 `spawn_command` = **经 `tools/relay-supervisor.cjs` 的包装器**；
**禁**手写 `session_create` / **禁**用本会话的 `CreateSession` 工具推进链）；
有界等待 ≤90s 核对锁 holder = 本环 session id，随后 `relay-lock.ps1 -Action adopt -SessionId <id>` 转交锁。
起环失败 ⇒ 不重试，`release` 后如实汇报。

## 5. 铁律提醒

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 末环按 C28/C29 配方「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」三证核对（台账 `done` + `c44-stageN-done.json` + 产物无占位残留）。
- **探针先行**：环 1 未给出实测证据前不得改装置件。
- **换 provider 必须四处同步**：台账 `next_session_id` + `stage_session_id` · prompt 两处 · 起环 `-Model` · `relay-runtime.json` 的 `spawn_command`。
  `-Model auto` 属百炼模型表，headless sidecar 只认当前激活 provider 的真实 id ⇒ 非百炼 provider 必 400。
- **锁 TTL 5400 落地后仍要续心跳**：每几轮跑一次 `relay-lock.ps1 -Action renew`（TTL 5400）。
- **`.ps1` 一律 UTF-8 无 BOM**（PS 5.1 按 GBK 读会吞 LF ⇒ 端口漂 / 假红，phase92 实测）；上游已发布件是 ASCII 无 BOM，复制后逐件复核。
- **跑批是长任务**：一个工具调用等不完就分次查 `gui-summary.txt` 是否落盘，**不得**因「等得久」判失败。
- **链在跑期间勿在桌面端切宿主模型**（会连带杀同 app-root 的无头环，C42 事故）。
- **本链不是重做 C43**：不得改写 C43 的归档件（`docs/relay/ledger-moved-2026-12-11-phase186c43chain.json` ·
  `docs/relay/stage-{1,2,3,4}-inventory.md` · `docs/relay/l1-baseline-c43.md` · `docs/relay/c43-closeout-done.json`）。

## 6. 与 C43 的衔接（改写边界）

| C43 遗留 | C44 处置 |
|---|---|
| 锁 TTL 1800 < 跑批 2100 | **本链主体**（环 2 改脚本默认值 + `relay-runtime.json` 两处 ⇒ 5400） |
| 死环无看门狗（87 分钟死区） | **本链主体**（环 2 升级 `relay-watch.ps1` 至上游已发布版 ⇒ 21333 字节） |
| F3 终态豁免两套并存（`$terminal` vs `$chainTerminal`） | **本链主体**（环 2 裁定取一，环 3 用 `c43-closeout-done.json` 实测不假红） |
| AGENTS.md 三表→四表口径滞后 | **已于 2026-12-12 由激活会话落地**（AGENTS.md:62/:63 + 跑批器头注释 + 自测标签，自测 162/0）⇒ **不在本链写集**，见 §7.1 |
| R-01 UI-ready fail-closed 未故障注入 | **不在本链写集** ⇒ 下链候选，见 §7.2 |
| 仓外仍在盘的引用清单 | **只登记不改**，见 §7.4 |
| 上游 B45（F4 重绑）未 commit/push | **不在本链写集**（上游是另一仓）⇒ 交人工，见 §7.3 |

## 7. 交人工清单（本链只列不做，随环 4 交接）

1. **AGENTS.md 四表口径补丁 —— ✅ 已于 2026-12-12 由激活会话落地（链环不重复做）**：
   - `AGENTS.md:62`（**实测行号是 62，不是 handoff 写的 21**）标题 `旧套件全量入仓 + 三表分流` → `四表分流` ✅ 已改
   - `AGENTS.md:63` `按**三张表**分流：SELF / ISOLATED / REAL` → `按**四张表**分流：SELF / ISOLATED / FIXTURE_INSTANCES / REAL`
     （FIXTURE_INSTANCES 描述按 `tools/run-gui-suites.cjs:102-106` 口径写：专属 env + 独立 CDP 端口 + 独立 user-data，
     夹具 env 只在该实例生效 ⇒ REAL / ISOLATED 与用户真实 profile 不受影响；急停开关 `ECCLAW_FIXTURE_INSTANCES=0`）✅ 已改
   - `tools/run-gui-suites.cjs:7,10` 头注释「三张表」→「四张表」；`:80` 分节横幅同改 ✅ 已改
   - `tools/run-gui-suites-selftest.cjs:251` **仅标签**「输出三张表」→「输出四张表」，**断言本体一字未动**
     （仍只检查 SELF/ISOLATED/REAL 出现，**未放宽**）✅ 已改
   - **证据**：`node tools/run-gui-suites-selftest.cjs` ⇒ **PASS 162 / FAIL 0**（计数与 C43 门禁基线一致，未增减）
   - **暂缓项**：harness 允许「追加 FIXTURE 存在性断言」，但追加会把自测计数 162 → 163 ⇒ 与 C43 门禁基线 `162/0` 的
     等值比对冲突 ⇒ **本轮不追加**，留作下一个人工裁决点（追加时须同步更新门禁基线口径）。
2. **R-01 UI-ready fail-closed 故障注入验证**（下链候选）：对 `tools/suites/phase100-e2e.cjs:79-88` 的就绪门做**故障注入**
   （故意让 `act-desktop` 不出现 ⇒ 断言恰产生 **1 条确定性红**并正常清理退出，**不崩** `null.disabled`）。
3. **上游 agentask-relay B45 commit + push**（上游是另一仓，链环无权写）：工作树 10 个改动文件 + 2 个未跟踪
   （`HANDOFF.md` · `MANIFEST.txt` · `device/relay-ledger.ps1` · `device/start-relay.ps1` · `protocol/AGENT-RELAY.md` ·
   `scripts/selftest.ps1` · `tool/SKILL.md` · `tool/templates/{AGENT-RELAY.md,relay-ledger.ps1,start-relay.ps1}` +
   `tool/references/selftest-2026-12-10-b45.{md,txt}`）= **F4 `stage_session_id` 重绑 + doctor `stage_session_mismatch`**，
   已写完**未 commit**。**注**：三个已发布 skill 根的内容**已与上游 working tree 同源**（本链安装不受影响），
   但仓库卫生仍需上游 commit + push。
4. **仓外仍在盘的引用清单**（本链只登记、不改）：`F:/soft/09hardware/…/易网络产品升级教程.docx` · `F:/soft/13TV/…/1.教程.docx` ·
   `F:/soft/手表/T8PRO 中文规格书.xlsx` · `F:/soft/手表/Ma31(M-Rex4)Specs.xlsx` · `F:/soft/Ma31(M-Rex4)规格表-中文版.xlsx` ·
   `F:/soft/00selfmade/skill-ecommercial/.work/红绿灯报表.xlsx` · `F:/soft/00selfmade/cpp-handbook/…/modern-cpp.pdf` ·
   `…/n4567.pdf` · `…/memboard.docx` · phase62 的 templates 目录 · phase75 的 `F:/soft` CSV 扫描。
   ⇒ 后续若要「套件完全自足」，需**另行授权**把**合成替代档**（非真实业务文档）入仓。
5. **上游下一环候选登记（不代劳）**：F7 的 capture 两文件改读描述符（上游未修；**本仓已修，以本仓 `relay-runtime.json` 形态为准**）·
   F8 ecclaw supervisor 不退出（ecclaw 侧）· 锁 permit TTL 可配化（需人工验收点）· 看门狗 `-AutoRespawn` 是否值得开（**默认关是有意的**）·
   B45 的真链验收（真实链上一次「429 打断 → 换 id 重启 → 一个 patch 内 `next_session_id` + `stage_session_id` → doctor 复核分叉归零」）。

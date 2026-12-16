# 计划（待起链 · C48）· ecclaw 跑批环境隔离与 L1 基线归零（phase3p 迁出 REAL 族）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。
> 编制时点：2026-12-16（激活会话 · 承接 `handoff-ecclaw-phase3p-verdict-2026-12-16.md`）；本文件编制后**由激活会话按 §4 起链**。
> 阶段编号：**C48 = 第一百九十一阶段**（README 目录行 190 → 191）。

## 目标确认（B33）

**2026-12-16 激活会话 —— 用户在本项目会话内明确下达「起链」指令（CLAUDE.md §A.1 的激活条件成立），故本轮走「目标明确 ⇒ 直接进第 2 步」，不再做 ask_user 确认轮。** 用户同轮另给出两条明确指令并已在本文件登记：① 「上游 agentask-relay B45 属于另外一个项目，请撰写任务移交 md 文档，我提供给该项目，由该项目 commit/push，避免出现冲突」⇒ **本链对上游仓零 git 写**（移交单已落 `handoff-upstream-agentask-relay-b45-2026-12-16.md`，**不在本链写集内**）；② 「真站如需要验证，可以引导我在 ecclaw 登录账号」⇒ 真站验证**仍是人工项**（铁律 3 + 链是无人值守的 ⇒ 不塞进链里当自动阶段），已写入 §3 红线与 §6。

| 问 | 采用值 | 依据 |
|---|---|---|
| C48 主目标 | **跑批环境隔离与 L1 基线归零**：把 `phase3p` 从跑批器 `REAL` 族迁到**专用隔离 profile 实例族**，消掉 C47 基线里那条**唯一的红点**，重跑全量 L1 换基线 | 承接 `handoff-ecclaw-phase3p-verdict-2026-12-16.md` §四「下一链必交付」第 1 项；A/B 对照已坐实该红点为**环境型**（见 §1.5） |
| 计划文档 vs 起链 | **写计划文档 + 本轮起链** | 用户本轮明确指令「起链」 |
| 上游 `agentask-relay` B45 | **只出移交单，上游仓零 git 写** | 用户本轮明确指令（移交单已落盘） |
| 链内 git 写 | **沿用惯例：链内零 git 写**（commit / push 属人工验收点） | C42–C47 惯例 |
| 环数 MaxStages | **4 环**（取证 → 实施 → 验收 → 收尾） | 与 C43–C47 一致 |

**确认后目标句（逐字单行，起链 `-Target` 用；无 ASCII 分号）**：

> C48 = ecclaw 跑批环境隔离与 L1 基线归零：环 1 只读取证并逐族核对 REAL 族套件对真实 profile 状态的真实依赖并产出 phase3p 迁族判定清单与验收判据表零改动，环 2 把 phase3p 从跑批器 REAL 族迁到专用隔离 profile 实例族并同步注入 ECCLAW_USERDATA_DIR 与 MCP 宿主桥两参且单跑 44 断言全绿，环 3 跑全量 L1 并换写新基线文件与门禁全表复跑且计数变化逐项登记来源，环 4 落 README 5.198 与 task.md 第一百九十一阶段、台账两笔 patch 收官 status=done 并释放锁，链内零 git 写，commit 与 push 交人工。

## 1. 基线（2026-12-16 激活会话实测，非推断）

1. **git**：`HEAD == origin/main == 2a1467d`（C47 收尾后另两笔：`88bac89` fix(suite) + `2a1467d` docs(relay)）；工作树**只剩 3 个链前遗留 untracked**（未提交未删）：`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。
2. **活台账**：`docs/relay.json` **不存在**（C47 收尾时已 move 归档）⇒ **本链可 bootstrap**，`start-relay.ps1` 不会因台账残留 exit 3。
3. **链锁**：`LOCK_FREE`（`relay-lock.ps1 -Action status` 实测：`LOCK_FREE path=F:\soft\00selfmade\ecclaw\docs\relay\.relay.lock`）；`relay-lock.ps1 -Action inflight-check` 实测 `SPAWN_INFLIGHT none stage=0` ⇒ 无残留在飞记录。
4. **model 四处同步**：provider 未换（当前 = **MiniMax / MiniMax-M3.1-Flash**）⇒ `docs/relay/relay-runtime.json` 的 `spawn_command` 已是 `-Model MiniMax-M3.1-Flash`，`model_sync_2026_12_15` note 同值，起环命令同值 ⇒ **四处无需改动**（起链前激活会话须再核一次，见 §8.1）。
5. **C47 那条红点的终判（A/B 对照，2026-12-16 实测）**：
   - **实验 A**（隔离 user-data-dir `C:\Temp\ecclaw-verify\p3p-iso-20261216`，交互端实例照常在跑）⇒ **44 PASS / 0 FAIL**，rc=0；
   - **实验 B**（默认 user-data-dir = 真实 profile，交互端实例同时在跑）⇒ **44 PASS / 1 FAIL**，唯一红点 = `重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）`，与 C47 基线红点**逐字一致**；
   - **机制**：默认 partition = `persist:ecclaw-host`，其 Chromium `Network/Cookies` 库被**交互端实例独占**（同 user-data-dir 的第二个进程写不进去）⇒ 跑批实例的自造 cookie 只活内存 ⇒ 重启即丢；隔离目录下该库只有跑批实例一个持有者 ⇒ 优雅退出即落盘 ⇒ 跨重启存活。
   - **结论**：**跑批环境型红点，不是产品缺陷**；**推翻了** C47 基线 §四 归因第 2 档「cookie 落盘窗口 / 断言脆弱」假设。
   - **同轮已完成**：`tools/suites/phase3p-e2e.cjs` 的 `restartElectron` 已把 `ECCLAW_USERDATA_DIR` 透传为 `tools/start-sandbox-electron.ps1` 第 4 参（`88bac89`）；**不设该变量时行为与从前逐字相同**（实验 B 即兼容性实证）。
6. **跑批器四表现状**（`tools/run-gui-suites.cjs` 实测）：
   - `SELF`（自带实例，15）：`phase98/99/100/102/103/105/106/127/128/130/132/133/135/189/190`；
   - `ISOLATED`（共享隔离实例 @9231，6）：`phase88/89/92-gui/93-gui/93-r2-gui/94-snap`；
   - `FIXTURE_INSTANCES`（**每条声明一个专用实例**：专属 env + 独立端口 + 独立 user-data，2 条）：`phase182` @9245、`phase183` @9246；
   - `REAL`（真实 profile，89）：**其余全部** ⇒ **`phase3p` 现属 REAL 族**。
   - **关键代码事实**：① `ISOLATED` 族是**全族共享一个实例**（套件自重启会误杀共享实例 ⇒ 后面整族假红，跑批器注释已明写）⇒ **`phase3p` 绝不能进 `ISOLATED` 族**；② `FIXTURE_INSTANCES` 族是**每条声明一个专用实例**（端口 + user-data + env 都独立）⇒ **形态上正合 `phase3p`**；③ `REAL` 族**一律传 MCP 宿主桥两参**（宿主服务端路径 + 桥接文件路径），`ISOLATED` / `FIXTURE_INSTANCES` 族**不传** ⇒ 迁移时**这两处必须同步改**，否则 `process.argv[2]` 为 undefined ⇒ 套件秒崩。
7. **`phase3p` 套件的路径与桥接口径**（`tools/suites/phase3p-e2e.cjs` 实读）：
   - `USERDATA` 取自 `tools/lib/suite-paths.cjs`（**可被 `ECCLAW_USERDATA_DIR` 覆盖**）⇒ 套件的 `STATE_DIR` / `PARTITIONS` / `PROFILE_FILE`（`host-profiles.json`）全部随该变量走；
   - `const [script, bridgeFile] = process.argv.slice(2)` ⇒ **必须传宿主服务端路径 + 桥接文件路径两参**，桥接文件路径 = `<userData>/openclaw/.openclaw/host-bridge.json`；
   - 隔离 profile 实测结构已核实：`C:\Temp\ecclaw-verify\p3p-iso-20261216\openclaw\.openclaw\{host-bridge.json, host-profiles.json, mcp\host-server.mjs}` **齐备** ⇒ 隔离实例**自带**宿主服务端与桥接文件，不需要从真实 profile 借。
8. **L1 基线**：**C47 = 112 套 / 3507 PASS / 1 FAIL / 5 SKIP**（`docs/relay/l1-baseline-c47.md`；唯一红点 = §1.5 那条）。本链的**预期新基线 = 112 套 / 3508 PASS / 0 FAIL / 5 SKIP**（套件数不变、断言总数不变、**只把那 1 条 FAIL 变 PASS**）——**这是预期值，不是承诺值；实测为准，差异必须登记来源**。
9. **交互端实例（人工侧）**：`D:\Program Files\ecclaw\ecclaw.exe`，user-data-dir = `%APPDATA%\ecclaw`，**未开 CDP 端口**（不监听 9223）⇒ 跑批器 REAL 族自起实例用**默认 user-data-dir** ⇒ 与交互端实例**双实例争用 cookie 库**（这正是红点机制）。用户已于 2026-12-16 重启过应用，`host-bridge.json` 已重写为活端口 54583 / pid 153748（实测 pid 活着、端口在听）。
10. **夹具**：8897 / 8898 常驻（`phase3p` 用 `http://127.0.0.1:8898/demo` 下发 `Set-Cookie: …; Max-Age=86400`，`tools/fixtures/fixture-server.cjs:74-80` ⇒ 持久 cookie，断言合法）。
11. **上游 B45 移交单已落**：`handoff-upstream-agentask-relay-b45-2026-12-16.md`（**不在本链写集内**，本链对 `F:\soft\00selfmade\agentask-relay` **零 git 写、零文件写**）。

## 2. 四环设计

### 环 1 · 取证与设计（零改动 · 不写本仓任何产品文件）

1. **REAL 族逐族依赖核对（铁律 20：别一刀切全搬）**：对 `REAL` 族 89 套逐套判定「是否真的依赖**真实 profile 的既有状态**」（如：文件库预置夹具 · 宿主事件库 · 灰度 rollout · 真实 `openclaw/.openclaw` 桥接与 `host-server.mjs`），产出**四列表**（套件 / 依赖项 / 能否迁隔离 / 判定理由）。**本链只迁 `phase3p`**（它自建 profile 与 partition，只依赖**自己实例**的桥接文件 ⇒ 天然可迁）；其余一律**留在 REAL**。
2. **`phase3p` 可迁性取证**（四条硬事实，逐条给源码行号）：① 自建 profile（`host-profiles.json` 写在 `USERDATA` 下）⇒ 换 `ECCLAW_USERDATA_DIR` 即换落点；② 只连**自己的**桥接文件（`argv[2]`）⇒ 隔离实例自带 `host-bridge.json` + `mcp/host-server.mjs`；③ 自重启 Electron（`restartElectron`）**已**透传 user-data-dir（`88bac89`）⇒ 重启后不回默认目录；④ 断言**不依赖**真实淘宝/生意参谋登录态（只依赖夹具 8898 下发的自造 cookie）。
3. **落族形态设计**：给出 `phase3p` 进 `FIXTURE_INSTANCES` 族的**最小代码形状**（**本环只出设计，不写码**）：入口声明（key / env / port）、**实例 env 与套件 env 各自注入什么**、**桥接两参从哪里拼**、`ECCLAW_USERDATA_DIR` 指向哪、端口取值（避开 9231 / 9238 / 9245 / 9246）。
4. **验收判据表**：`phase3p` 单跑期望 44 PASS / 0 FAIL；全量 L1 期望 112 套 / 3508 PASS / 0 FAIL / 5 SKIP；门禁全表期望逐项值；**基线计数变化的唯一来源登记**（= 那 1 条 FAIL 转 PASS，来源 = 迁族，**不是新增断言、不是回退产品、不是削弱断言**）。
5. **写集清单 + 备份清单**（待改文件逐个点名 + sha256）+ **探针先行清单**（先在假仓/临时副本验证再动真仓）。
6. 产物：`docs/relay/stage-1-c48-inventory.md`。

### 环 2 · 实施（跑批器迁族 + 套件口径对齐）

1. 写集以环 1 点名的清单为准，**大概率限于**：`tools/run-gui-suites.cjs`（四表分流 + 专用实例族按声明注入 user-data / env / 桥接两参）· `tools/suites/phase3p-e2e.cjs`（**若需**：把 `ECCLAW_USERDATA_DIR` 与桥接两参的口径显式化，**不改任何断言**）。**每一项都必须在环 1 的写集清单里出现过**，环 2 不得越界。
2. **零新增依赖**（不引 npm 包、不改 `package.json` 依赖段）；**宿主 MCP 工具面恒 27**；**产品码零改动**（本链只改跑批装置与套件口径）。
3. **不削弱断言**：`phase3p` 的 44 条断言**逐字不动**（本链的目的是**换环境**，不是**换判据**）；**不回退产品**；**不改 C47 基线计数来掩盖任何东西**。
4. **单跑验证**：`node tools/run-gui-suites.cjs phase3p`（**注意：跑批器没有 `--help`**，用 `--list` 或位置参数筛）⇒ 期望 **44 PASS / 0 FAIL / 0 SKIP**，且**必须确认它连的是隔离实例**（日志里的实例路径/端口可证）。
5. **副作用核验**：跑完后**真实 profile 的 `host-profiles.json` 不得新增记录**、真实 profile 的 `Partitions/` 不得新增目录、真实 profile 的 `host-bridge.json` **不得**被跑批实例覆盖（若被覆盖 ⇒ 说明隔离没生效 ⇒ 该环 `blocked`）。
6. 产物：`docs/relay/stage-2-c48-inventory.md`。

### 环 3 · 验收（全量 L1 + 新基线 + 门禁全表）

1. **跑全量 L1**：`node tools/run-gui-suites.cjs`（全量，112 套）。**跑之前必须记录**：交互端实例是否在跑（及其 `host-bridge.json` 的 pid/端口），**跑之后必须核对**：真实 profile 的 `host-bridge.json` 是否被改写、真实 profile 是否新增 partition / profile 记录。
2. **红点判读顺序（本链专用 · 铁律 11 的具体化）**：任何新红点**先按环境型判读**（隔离复跑对照 ⇒ 隔离目录跑批下仍红 ⇒ 才是真回归），**再判回归**；**不得**为了让基线好看而回退产品或削弱断言。**若发现真回归**（隔离复跑仍红）⇒ 该环 `blocked` 交人工。
3. **换基线**：写 `docs/relay/l1-baseline-c48.md`（**新文件，不改 `l1-baseline-c47.md` 的字节**），登记：套件数 / 断言总数 / PASS / FAIL / SKIP / 有红套件 / 汇总行原文 / 运行时长 / 跑批目录；**差分表**必须写明「与 C47 的差 = −1 FAIL（来源：phase3p 迁到隔离实例族，同一断言由环境型红转绿）」。
4. **门禁全表复跑**：capture `.ps1` 215/0 · `.cjs` 231/0 · PS 解码 35/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `action=ok checks=12` · typecheck RC0 · build RC0 · MCP 恒 27 · 9223 全程不碰 · doctor `ok findings=0`。**若门禁基线文件的「文件登记制」口径因本链改动而变（例：GUI 自测计数因跑批器代码改动而变）**，必须**先写明变化来源再判绿**（铁律 23）。
5. **受影响族复跑**：`phase3p` 单跑 + 全量内同值（无跨套件污染）+ REAL 族抽样（确认迁族**没有**把别的族带红）。
6. 产物：`docs/relay/stage-3-c48-inventory.md`。

### 环 4 · 门禁全绿与收尾交接（零 git 写）

1. 门禁全表**串行**复跑逐项全绿（上表口径）。
2. 台账两笔 patch 收官：`status=done` + `current_stage > max_stages`（完成信号，不是故障）+ `next_session_id` 清空；**未起第 5 环**（末环 completionRule 按 C38 先例保留并标注「不执行」）。
3. 链锁释放（`relay-lock.ps1 -Action release`）。
4. 文档落地：README 目录行（阶段数 190 → 191）+ `§5.198` + `§8` 首段；`task.md` 第一百九十一阶段。
5. **交人工清单**：C48 改动的逐文件 `git add`（**禁** `-A` / `.`）+ commit + push；**真站族 `phase3s` / `phase3q` 仍属人工项**（§6 指引）；上游 B45 的 commit/push 仍属**上游项目**（移交单已给）。
6. 产物：`docs/relay/stage-4-c48-inventory.md`。

## 3. 红线（本链专用）

1. **不改断言、不削弱断言**：44 条断言逐字不动；**不回退产品**；**不改基线计数来掩盖任何东西**（铁律 23）。
2. **不碰真站**：`phase3s` / `phase3q` 一律不跑（铁律 3）；**真站验证是人工项**，链内**不得**起真站实例、不得改用户真实登录态。
3. **不污染用户真实 profile**：本链**只允许**在 `C:\Temp\ecclaw-verify\` 下建隔离目录；**不得**在 `%APPDATA%\ecclaw` 里新增/删除 profile 记录、partition 目录、settings 键；**不得**删用户任何文件（含 `%APPDATA%\ecclaw\Partitions\*` 既有目录）。
4. **链内零 git 写**：环只改文件 + 写台账 + 写产物；commit / push 属人工验收点。
5. **不得改写历史归档件**（字节不变）：`docs/relay/stage-{1,2,3,4}-c4{5,6,7}-inventory.md` · `docs/relay/l1-baseline-c46.md` · `docs/relay/l1-baseline-c47.md` · `docs/relay/ledger-moved-*.json` · `docs/plan-relay-next4{2,3}.md` · `docs/relay/next-relay-prompt.txt`（由起环器生成，除按 completionRule 覆写外不动）。
6. **产物命名**：C48 一律 `stage-N-c48-inventory.md`（**与 C47 的 `stage-N-c47-inventory.md` 不同名**）。
7. **新基线另起文件**：`docs/relay/l1-baseline-c48.md`（**不改** `l1-baseline-c47.md` 的计数段）。
8. **不跑安装器**：禁 `install-relay.ps1`（尤其 `-Force`）；禁手抄上游 diff。
9. **9223 全程不碰（只连不杀）**；**链在跑期间勿在桌面端切宿主模型**（C42 事故）。
10. **`.ps1` 一律 UTF-8 无 BOM**；**GUI 验证走 CDP**（computer-use 对 Electron 截屏全黑）；**GUI 跑批器没有 `--help`**（用 `--list` 或位置参数筛）。
11. **上游仓零写**：本链**不得**写 `F:\soft\00selfmade\agentask-relay` 的任何文件、**不得**在其仓做任何 git 写。
12. **红点判读**：跑批期抖动族按 AGENTS.md 回归分级 SOP 处理（加固断言，不回退产品）；`PASS=0 且 FAIL=0` 属环境缺夹具，先读日志首条 FATAL；**本链新增判读顺序见 §2 环 3 第 2 项**（先环境型对照，再判回归）。

## 4. 起链（激活会话执行）

> **本轮（2026-12-16 激活会话）交付本计划文档并执行起链**（用户明确指令「起链」；CLAUDE.md §A.1 的激活条件成立）。
> 起链前**必须**先做两件事：① **model 四处核对**（§8.1；当前 provider 未换 ⇒ 预期**无需改动**）② `relay-lock.ps1 -Action status`（预期 `LOCK_FREE`）+ `relay-lock.ps1 -Action inflight-check`（预期四阶段全 `none`）。

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 `
  -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 `
  -PlanDoc docs/plan-relay-next44.md -Runtime cc-haha `
  -StageTitles "1. 取证与设计（REAL 族逐族依赖核对 + phase3p 迁族判定清单 + 验收判据表 + 写集备份清单，零改动）; 2. 实施（phase3p 迁到专用隔离 profile 实例族 + ECCLAW_USERDATA_DIR 注入 + MCP 宿主桥两参 + 单跑 44 断言全绿）; 3. 验收（全量 L1 跑批 + 新基线文件 + 门禁全表复跑 + typecheck 与 build RC0 + 计数变化登记来源）; 4. 收尾交接（门禁全绿复跑 + 台账两笔 patch 收官 done + 放锁 + 不起第五环 + README 5.198 + task.md 第一百九十一阶段 + 交人工 commit 与 push）"
```

退出码 0 后，按 `docs/relay/next-relay-prompt.txt` 的 `completionRule` 起下一环
（权威源 = `docs/relay/relay-runtime.json` 的 `spawn_command` = **经 `tools/relay-supervisor.cjs` 的包装器**；
**禁**手写 `session_create` / **禁**用本会话的 `CreateSession` 工具推进链）；
有界等待 ≤90s 核对锁 holder = 本环 session id，随后 `relay-lock.ps1 -Action adopt -SessionId <id>` 转交锁。
起环失败 ⇒ 不重试，`release` 后如实汇报。

## 5. 铁律提醒

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 判「某环做完了」三证核对（台账 `done` + `c48-stageN-done.json` + 产物无占位残留）。
- **探针先行**：环 1 未给出实测证据前不得改跑批器或套件代码。
- **铁律 20**：逐族核对 REAL 族依赖，**别一刀切全搬**。
- **铁律 23**：计数变化必须登记来源，**不得**靠回退产品或削弱断言把计数凑回旧值。
- **铁律 5**：运行期产物只落 `C:\Temp\`（`tools/lib/suite-paths.cjs` 的 `TMP` 根）。

## 6. 待裁决项 / 人工项（交人工，链内不做）

1. **真站族验证（`phase3s` / `phase3q`）** —— 属**人工在场**项：铁律 3 明令链内不跑（会操作真实淘宝 / 生意参谋登录态）。**人工指引**：
   1. 在 ecclaw 应用里登录好对应账号（淘宝店铺后台 / 生意参谋），确认店铺名与账号正确；
   2. 跑真站套件期间**不要碰应用数据**、不要关应用、不要切模型；
   3. 由人工在场时单跑：`node tools/run-gui-suites.cjs phase3s`（或 `phase3q`），**注意**：真站族在 `REAL` 族里**优先复用用户的 9223 实例**（只连不杀）⇒ **必须先把应用开着**；
   4. 跑完核对真实 profile 有无残留（`host-profiles.json` / `Partitions/`），按需人工清理。
   5. **本链不依赖**真站结果（`phase3p` 的断言只依赖夹具 8898 的自造 cookie）。
2. **上游 `agentask-relay` B45 的 commit / push** —— 属**上游项目**的动作（移交单已给：`handoff-upstream-agentask-relay-b45-2026-12-16.md`）。**本链不碰上游仓。**
3. **C48 改动的 commit / push** —— 属人工验收点（链内零 git 写）。
4. **交互端实例**：跑批会**覆盖真实 profile 的 `host-bridge.json`**（此状态 C47 的 L1 跑批就已造成，非本链新增类别）⇒ **跑批后建议用户重启一次 ecclaw 应用**即自动重写。

## 7. 与 C47 的衔接（改写边界）

- **C47 的四环产物一律字节不变**；本链**新写** `docs/relay/l1-baseline-c48.md` 与 `stage-N-c48-inventory.md`。
- C47 已落地的 `phase3p` 隔离支持（`88bac89`）**本链直接复用**，不重复实现。
- C47 基线 §四·补 已登记「跑批环境型」终判；本链 §1.5 引用它，**不改它的计数段**。
- 本链**不改**任何产品码（`electron/**`、`src/**`）⇒ **不触发**契约改动面 ⇒ 但**仍跑全量 L1**（因为跑批装置的族归属变了 ⇒ 全量口径必须重新实测，铁律 23）。

## 8. 激活会话补记（2026-12-16 · append-only）

### 8.1 model 四处同步（起链前必做项）

- 当前会话 provider = **MiniMax**，model = **MiniMax-M3.1-Flash**；
- `docs/relay/relay-runtime.json` 的 `spawn_command` = `-Model MiniMax-M3.1-Flash` ✔ · `model_sync_2026_12_15` note 同值 ✔；
- 起环命令同值 ✔；台账侧由每环记录实际模型 ✔；
- **结论：provider 未换 ⇒ 四处无需改动**（起链前激活会话须再核一次当前 provider，若已换则四处同步）。

### 8.2 起链前置条件实测（2026-12-16 · 激活会话）

- `relay-lock.ps1 -Action status` ⇒ `LOCK_FREE` ✔；
- `relay-lock.ps1 -Action inflight-check` ⇒ `SPAWN_INFLIGHT none stage=0` ✔；
- `docs/relay.json` 不存在 ⇒ 可 bootstrap ✔；
- 工作树仅 3 件链前遗留 untracked ✔。

### 8.3 激活会话已在本轮完成（链外）

- `handoff-ecclaw-phase3p-verdict-2026-12-16.md`（C47 红点终判的交接件，**本链承接它**）；
- `handoff-upstream-agentask-relay-b45-2026-12-16.md`（上游 B45 移交单，**不在本链写集内**）；
- 记忆 `ecclaw_phase3p_verdict.md` + `MEMORY.md` 索引已更新。

### 8.4 起链后修正（2026-12-16 · append-only · 两处）

1. **产物命名修正（必须知道，否则会覆盖历史归档）**：启动器硬编码产物名 `docs/relay/stage-N-inventory.md`（`docs/relay/start-relay.ps1:853`），而**这四个文件名是历史归档件、已被 git 跟踪**（C43 时代，**字节必须不变**）⇒ 不改的话第 1 环会**覆盖历史归档**。处置：起链后**第 1 环尚在取证、还没写产物**时终止了首个 link，把 `docs/relay/next-relay-prompt.txt` 的产物名**逐处**改成链专属名（`stage-1-c48-inventory.md` / `stage-2-c48-inventory.md`，含 completionRule 里的两处），并同步把台账 bootstrap 字段 `ledger_docs` 改成 `docs\relay\stage-1-c48-inventory.md`（闸门只有追加键、无替换键 ⇒ 只能手改这一处 bootstrap 字段；**未改任何阶段记录**）。**历史归档件 `docs/relay/stage-{1,2,3,4}-inventory.md` 字节未动**（`git status docs/relay/` 干净可证）。
2. **产物名以本文件 §2 为准（裁决）**：completionRule 里那句「change RELAY_ARTIFACT=…-c48-… to …-c48-…」的字面文本在推进时**可能退化成恒等替换**（`to` 子句不会自动前进）⇒ **每一环写产物、写下一环 prompt 时，一律以本文件 §2 各环点名的产物名为准**：环1 `docs/relay/stage-1-c48-inventory.md` · 环2 `stage-2-c48-inventory.md` · 环3 `stage-3-c48-inventory.md` · 环4 `stage-4-c48-inventory.md`。**不得**再写 `stage-N-inventory.md`（那是历史归档件的名字）。
3. **链状态**：首个 link 被终止时台账仍是 bootstrap 态（`stages=[]`、无阶段记录、`next_session_id` = 链 session id）⇒ 直接**重起第 1 环**（锁已 `release`、`inflight-check` = none、无残留在飞记录），**无需**重建台账、**无需**重跑启动器。

### 8.5 第 1 环重起的两处追加修正（2026-12-16 · append-only）

1. **会话 id 换新（按 B45 SOP 第 1 步）**：第 1 环首个 sidecar 虽已终止，但 Claude Code Haha 侧车服务端仍把 `838bece7-d417-42fa-bf41-bc68e3cff9f8` 登记为「在用」⇒ 复用同 id 重起被拒（`Error: Session ID … is already in use`）。处置：**换全新 uuid** `f1a113b0-5e69-4487-910f-ebcfbe62c7a1`；台账 `next_session_id` **经闸门**写入（patch `docs/relay/c48-next-session.json` → CAS sha → commit，回显 `LEDGER_NEXT_SESSION_SET`），prompt 的 `RELAY_SESSION_ID` 与 completionRule 的 from 子句同步替换。**残留 transcript / session-env 未删**（B45 纪律）。
2. **在飞记录清一次（先证明死、再清）**：首个 attempt 停在 `state=starting` 未闭合 ⇒ 重起被 `stage_already_spawned` 拒；**确认上一个 sidecar 进程已不存在**后，用 `relay-lock.ps1 -Action inflight-clear -Stage 1` 清（回显 `SPAWN_INFLIGHT_CLEARED changed=1`）。**这是标准处置，不是绕过闸门**。
3. **第 1 环已在跑**：锁 `LIVE holder=f1a113b0-… stage=1 ttl_s=5400`，sidecar pid 386064，`inflight` = 该 attempt（running）。

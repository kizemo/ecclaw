# 计划（待起链 · C45）· R-01 UI-ready fail-closed 故障注入验证闭环

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。
> 编制时点：2026-12-14 20:0x（激活会话）；本文件编制后由激活会话按 §4 起链。

## 目标确认（B33）

**2026-12-14 20:0x 激活会话一轮 `ask_user` 目标确认轮 —— 四问全部「超时自动选中」，用户未直接答复。**
按「用户授权代裁决（确认轮超时 ≠ 裁决）」常驻授权，采用自动选中值并如实登记：

| 问 | 自动选中值 | 性质 |
|---|---|---|
| C45 主目标 | **R-01 UI-ready fail-closed 故障注入** | 超时自动选中（默认推荐项） |
| C44 两笔 commit 的 push | **先起链，push 留到收尾** | 超时自动选中 |
| 链内 git 写 | **沿用惯例：链内零 git 写**（commit/push 属人工验收点） | 超时自动选中 |
| 环数 MaxStages | **4 环** | 超时自动选中 |

**确认后目标句（逐字单行，起链 `-Target` 用；无 ASCII 分号）**：

> C45 = R-01 UI-ready fail-closed 故障注入验证闭环：在 tools/suites/phase100-e2e.cjs 的工作台外壳就绪闸门（:79-88 段，act-desktop 等待与 fail-closed 分支）加环境变量门控的故障注入模式（默认关闭，不设变量时行为与既有断言逐字不变），使 act-desktop 故意不出现时该套件恰产生 1 条确定性红、进程正常清理退出（不出现 TypeError 与未捕获异常、不留残留沙箱实例、退出码可解释），正常模式仍为 PASS 21 / FAIL 0，既有断言一条不删不放宽，零新增依赖，零产品码改动，注入红不得落进 gui-summary 基线，环 3 须实测注入模式恰 1 红且正常模式 21/0、门禁全表全绿（capture ps1 215/0、cjs 231/0、fixture-guard 52/0、GUI 自测 162/0、regress-diff 185/0、chain-guard 46/46、wiring-check action=ok checks=12、typecheck RC0、build RC0、MCP 27、9223 监听 0、doctor ok findings=0），环 4 台账 status=done、锁释放、README 5.194 与 task.md 第一百八十八阶段落地，链内零 git 写，commit 与 push 交人工。

## 1. 基线（2026-12-14 激活会话实测复核，非推断）

1. **R-01 的真实含义（环 1 须复核，但此处为激活会话读码事实）**：`tools/suites/phase100-e2e.cjs:79-88` 已含 C42 链加的 UI 就绪门 —— `waitFor('!![data-testid="act-desktop"]', 100)`（100 × 150ms = 15s），失败即 `check('工作台外壳已就绪（act-desktop 存在）', false, '15 s 内未出现 act-desktop')` → 关 ws → `stopSandboxInstance` → 打印 SUMMARY → `process.exit(1)`。⇒ **R-01 未结项不是「闸门没写」，而是「这条 fail-closed 分支从未被真实触发过」**（C41 的 `null.disabled` 崩溃现场从未复现）。
2. **provider 与四处同步**：激活 provider = `MiniMax`，真实 model id = `MiniMax-M3.1-Flash`；`docs/relay/relay-runtime.json` 的 `spawn_command` + `model_sync_2026_12_14` 备注 + `docs/relay/next-relay-prompt.txt` 交接行 + 起环命令**四处已一致**（C44 同步值仍有效）⇒ **本链 model id 沿用，不得回退 `-Model auto`**。
3. **台账与锁**：活台账已 move 归档为 `docs/relay/ledger-moved-2026-12-14-phase187c44chain.json`；`docs/relay.json` 不存在 ⇒ 可 bootstrap；链锁 `LOCK_FREE`。
4. **C44 两笔 commit 仍在本地方未 push**：`e3329d4`（装置升级）/ `e84b896`（收官文档）。
5. **上游 `agentask-relay` B45 仍是 10 改 + 2 未跟踪未 commit**（另一仓，本链无权写 ⇒ 交人工）。
6. **门禁基线（C44 环 4 实测口径）**：capture `.ps1` 215/0 · `.cjs` 231/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `action=ok checks=12` · typecheck/build RC0 · MCP 27 · 9223 监听 0 · doctor `ok findings=0`。**phase100 正常跑 PASS 21 / FAIL 0**（C42 环 2/环 3 实测口径）。
7. **未跑全量 L1**：C43 基线 `docs/relay/l1-baseline-c43.md`（110 套 / PASS 3418 / FAIL 0 / SKIP 5 · sha `b37f0cef`）仍有效；C44 未跑全量 L1（零产品码改动）。

## 2. 四环设计

### 环 1 · 取证与注入方案定稿（零改动 · 不写本仓任何文件）
1. 逐行读 `tools/suites/phase100-e2e.cjs`（≥ 全文件，不止 :79-88），列全该套件的断言条数与语义、`:88` 附近 `null` 解引用的全部来源、沙箱实例生命周期（`stopSandboxInstance` 的调用点与异常路径）。
2. 定位**故障注入点**：在不改产品码的前提下，让 `act-desktop` 故意不出现的最小手段（候选：注入模式下把就绪查询换成必然不存在的 testid、缩短等待轮数以免注入跑 15s、注入模式下跳过外壳挂载等待）—— 环 1 只**定方案**，不落码。
3. 出**验收判据表**：注入模式下期望的 `PASS/FAIL` 计数、期望退出码、期望 stderr 形状（无 `TypeError` / 无 `UnhandledPromiseRejection`）、期望残留进程数 = 0、期望 gui-summary 不被写入。
4. 出**写集清单 + 备份清单**（待改文件逐个点名 + sha256）与**探针先行清单**（先在假仓/临时副本上验证注入分支可复现，再动真仓）。
5. 产物：`docs/relay/stage-1-c45-inventory.md`。

### 环 2 · 实施（注入模式落地 · 零产品码）
1. 只改 `tools/suites/phase100-e2e.cjs`（必要时加**一件**注入自测 harness，落在 `tools/`，须登记并说明为何需要），**其余文件一律不动**。
2. 注入模式由**环境变量门控、默认关闭**；关闭时的代码路径与字节语义与现状**逐字等价**（既有断言一条不删不放宽，`disabled === true` 仍是 `true` 才算过）。
3. 注入模式下走既有 fail-closed 分支：恰 1 条确定性红 ⇒ 正常清理退出（关 ws + 停沙箱实例 + SUMMARY），**不崩 `null.disabled`**。
4. 零新增依赖；不碰 MCP / 9223 / 门禁工具 / 描述符（除必要的 model 四处同步复核，实测已一致则不动）。
5. 产物：`docs/relay/stage-2-c45-inventory.md`。

### 环 3 · 验收（注入实测 + 无回归 + 门禁全表）
1. **注入模式实跑**：单跑 phase100（带注入环境变量）⇒ 断言 **恰 1 红**、PASS 计数与预期一致、退出码可解释、stderr 无 TypeError/未捕获异常、无残留沙箱进程、gui-summary 未被写入。
2. **正常模式实跑**：不带变量单跑 phase100 ⇒ 仍 **PASS 21 / FAIL 0**。
3. **门禁全表复跑**：capture `.ps1` 215/0 · `.cjs` 231/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `action=ok checks=12` · typecheck RC0 · build RC0 · MCP 27 · 9223 监听 0 · doctor `ok findings=0` ⇒ **计数不得变**（若因新增断言导致某计数变化，须在产物里写明变更来源与理由，并同步门禁基线口径后再判绿）。
4. **全量 L1**：本链改的是套件侧 ⇒ 受影响族 = phase100 族；**全量 L1 非必需**，跑了才写跑了，未跑须如实写「未跑全量」。
5. 产物：`docs/relay/stage-3-c45-inventory.md`。

### 环 4 · 门禁全绿与收尾交接（零 git 写）
1. 门禁全表**串行**复跑逐项全绿（上表口径）。
2. 台账两笔 patch 收官：`status=done` + `current_stage > max_stages`（完成信号，不是故障）+ `next_session_id` 清空；**未起第 5 环**（末环 completionRule 按 C38 先例保留并标注「不执行」）。
3. 链锁释放（`relay-lock.ps1 -Action release`）。
4. 文档落地：README 目录行（阶段数 187 → 188）+ `§5.194` + `§8` 首段；`task.md` 第一百八十八阶段。
5. **交人工清单**：C44 两笔 + C45 改动的逐文件 `git add`（**禁** `-A` / `.`）+ commit + push；`.spawn-inflight.json` 残留处置；上游 B45 commit + push；`docs/AGENT-RELAY.md` 与上游节号偏差 D-1。
6. 产物：`docs/relay/stage-4-c45-inventory.md`。

## 3. 红线（本链专用）

1. **零产品码改动**：写集仅限 `tools/suites/phase100-e2e.cjs`（+ 可能的 `tools/` 内一件注入自测 harness）+ `docs/`；`electron/` `src/` 一律不动。
2. **既有断言只增不改**：不删、不放宽、不改期望值；`disabled === true` 仍是 `true` 才算过。
3. **注入默认关闭**：不设环境变量时行为与现状逐字等价；注入红不得落进 `gui-summary.txt` / L1 基线。
4. **零新增依赖**：不引 npm 包、不改 `package.json` 依赖段。
5. **链内零 git 写**：环只改文件 + 写台账 + 写产物；commit / push 属人工验收点。
6. **不得改写 C43 / C44 归档件**：`docs/relay/stage-{1,2,3,4}-inventory.md` · `stage-{1,2,3,4}-c44-inventory.md` · `docs/relay/l1-baseline-c43.md` · `docs/relay/ledger-moved-2026-12-14-phase187c44chain.json` 字节不变。
7. **产物命名**：C45 一律 `stage-N-c45-inventory.md`（`stage-1-inventory.md` 已被 C43 占用）。
8. **不跑安装器**：禁 `install-relay.ps1`（尤其 `-Force`）；禁手抄上游 diff。
9. **MCP 恒 27 · 9223 全程不碰（只连不杀）**。
10. **链在跑期间勿在桌面端切宿主模型**（C42 事故）。

## 4. 起链（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 `
  -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 `
  -PlanDoc docs/plan-relay-next41.md -Runtime cc-haha `
  -StageTitles "1. 取证与注入方案定稿（phase100 全文件断言清点 + 注入点定位 + 验收判据表 + 写集与备份清单 + 探针先行，零改动）; 2. 实施（注入模式落地：环境变量门控、默认关闭、零产品码、既有断言不删不放宽、零新增依赖）; 3. 验收（注入模式实跑恰 1 红 + 正常模式 21/0 + 门禁全表 11 项全绿 + 无残留实例 + gui-summary 未污染）; 4. 门禁全绿与收尾交接（台账两笔 patch + 放锁 + 未起第 5 环 + README 5.194 + task.md 第一百八十八阶段 + 交人工 commit/push）"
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
- 判「某环做完了」三证核对（台账 `done` + `c45-stageN-done.json` + 产物无占位残留）。
- **探针先行**：环 1 未给出实测证据前不得改套件件。
- **换 provider 必须四处同步**：台账 `next_session_id` + `stage_session_id` · prompt 两处 · 起环 `-Model` · `relay-runtime.json` 的 `spawn_command`。
- **`.ps1` 一律 UTF-8 无 BOM**（PS 5.1 按 GBK 读会吞 LF ⇒ 端口漂 / 假红）。
- **GUI 跑批器没有 `--help`**（用 `--list`）；**GUI 验证走 CDP**（computer-use 对 Electron 截屏全黑）。
- **跑批是长任务**：一个工具调用等不完就分次查 `gui-summary.txt` 是否落盘，**不得**因「等得久」判失败。
- **本链不是重做 C42/C43/C44**：只补 R-01 的故障注入验证缺口。

## 6. 与 C44 的衔接（改写边界）

| C44 遗留 | C45 处置 |
|---|---|
| R-01 UI-ready fail-closed 未故障注入 | **本链主体** |
| AGENTS.md 四表口径 FIXTURE 存在性断言（追加会把自测 162→163，与门禁基线等值比对冲突） | **不在本链写集** ⇒ 交人工裁决（§7.2） |
| 仓外仍在盘真实档引用清单 | **不在本链写集** ⇒ 只登记（§7.3） |
| 上游 agentask-relay B45 commit + push | **不在本链写集**（另一仓）⇒ 交人工（§7.4） |
| `docs/AGENT-RELAY.md` 与上游 18 节版节号偏差 D-1 | **不在本链写集** ⇒ 交人工（§7.5） |
| C44 两笔 commit 未 push | **不在本链写集** ⇒ 交人工，push 留到链收尾（§7.1） |
| `docs/relay/.spawn-inflight.json` 链运行残留 | **不在本链写集** ⇒ 交人工裁决（§7.6） |

## 7. 交人工清单（本链只列不做，随环 4 交接）

1. **push**：C44 两笔（`e3329d4` / `e84b896`）+ C45 改动，逐文件点名 `git add`（**禁** `-A` / `.`）后 commit + push。
2. **AGENTS.md 四表口径 FIXTURE 存在性断言**：追加会把自测 162 → 163 ⇒ 与门禁基线等值比对冲突 ⇒ 待人工裁决（追加时须同步更新门禁基线口径）。
3. **仓外仍在盘的引用清单**：只登记不改（若要「套件完全自足」需另行授权把合成替代档入仓）。
4. **上游 agentask-relay B45 commit + push**：工作树 10 改 + 2 未跟踪（F4 `stage_session_id` 重绑 + doctor `stage_session_mismatch`），已写完未 commit。
5. **`docs/AGENT-RELAY.md` 与上游 18 节版的节号偏差 D-1**：本链不动。
6. **`docs/relay/.spawn-inflight.json`**：链运行残留，未提交未删，待人工裁决。

# 计划（待起链 · C42）· 跑批装置夹具实例缺口修复与全量 L1 绿色新基线落盘（C41 停链未结项收口）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **本链来源（非新选题）**：C41 链（`relay-chain-20261208-161945`）环 1 按目标书 §② 末句**主动停链**，
  台账 `status=blocked` · `blocked_on` 6 条未结项 = 本链的选题输入（**机械派生，非推断**）。
- **起链指令**：用户在本项目会话内下达「请写下一轮任务的计划并持续推进」⇒ 满足 CLAUDE.md §A.1 的激活触发条件。
- **目标明确性判定（按 B33「目标明确 ⇒ 直接进第 2 步」）**：
  - 验收判据**可验证**：全量 L1 复跑后 `phase100`/`phase182`/`phase183`/`phase184` 全部 PASS 且 FAIL=0 →
    新基线落盘（逐套计数 + sha256）→ 门禁全表全绿。
  - 范围**单解**：只做 C41 `blocked_on` 已列明的三件事（F-01 夹具实例缺口、R-01 phase100 批量抖动取证、
    R-23 phase67 仓外夹具路径漂移），不夹带新功能。
  - 输入**齐备**：C41 已给出复现命令、逐套差分表、单跑复核证据、红点归属结论。
  ⇒ **不再发起确认轮**，直接起链。
- **代裁决记录（1 项 · 常驻授权 `feedback_delegate_decisions`）**：F-01 有两个候选修法 ——
  ① 跑批器为 `phase182`/`phase183` 起**专用夹具实例**（env 钩子 + 独立 CDP 9245/9246 + 独立 user-data）；
  ② 把这两套件**移出 L1 批次口径**并单列。
  **裁定 = ①**。理由：② 会削减 C38 新交付功能（图片助手 / 电商处罚检测）的批次覆盖，等于把缺口藏起来；
  ① 不减覆盖、改动只落在 `tools/`（跑批装置），**产品码零改动**，且把「手工单跑才绿」的既有事实固化成可机检口径。
- **未结项继承**：C41 的 R-01（phase100 批量抖动）与 R-23（phase67 夹具路径漂移）由本链环 1 取证、
  环 2/3 处置，**不得**因为 C41 已停链就当作不存在。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行；句内不出现 ASCII 分号）**：
  > C42 = 跑批装置夹具实例缺口修复与全量 L1 绿色新基线落盘（C41 环 1 停链未结项收口）：① 环 1 取证复现，零产品码改动，实测 tools/run-gui-suites.cjs 的 SELF／ISOLATED／REAL 三表与实例起法路径，确认 phase182-image-assistant-e2e.cjs 需要 ECCLAW_IMAGE_ASSISTANT_FIXTURE=1 与独立 CDP 9245、phase183-commerce-penalty-e2e.cjs 需要 ECCLAW_COMMERCE_PENALTY_FIXTURE=1 与独立 CDP 9246，且确认 tools/launch-sandbox-instance.cjs 可复用起独立 user-data 实例；并在批量上下文复现 phase100-e2e.cjs 的 null.disabled 抖动 R-01（单跑 P19F0、全量 P3F6），给出 F-01 最小修法设计（声明式夹具实例机制）并产出 docs/relay/stage-1-inventory.md（C41 同名件先复制归档为 stage-1-c41-inventory.md）；② 环 2 实施，在 tools/run-gui-suites.cjs 内实现声明式夹具实例机制（套件声明所需 env、CDP 端口与独立 user-data，跑批器据此起停专用实例并复用既有 launch-sandbox-instance.cjs，默认关闭不影响其它套件与既有三表），并按环 1 结论处置 R-01（证实为产品缺陷则最小修复，判为既有抖动则只做断言加固并移交环 3），改动面最小闭环、零新增依赖、MCP 工具数恒 27、不改 preload 与画布与宿主工具面与门禁阈值与白名单、链环零 git 写、每个改动文件都能对应到 C41 的具体未结项；③ 环 3 全量 L1 复跑与新基线落盘，独占跑批锁、禁止并发跑批、跑批窗口内不改应用数据，复跑后要求 phase100／phase182／phase183／phase184 全部 PASS 且 FAIL=0，产出本轮 gui-summary.txt 与逐套差分表（对 C23 基线），并把新基线落盘为 docs/relay/l1-baseline-2026-12-08.md（逐套计数与 sha256 与 run 目录路径），若仍有红点则按 AGENTS.md 归属四档如实登记并写 blocked，不得伪造全绿基线；④ 环 4 门禁全绿与收尾交接（capture .ps1 至少 215/0、.cjs 至少 231/0、fixture-guard 52/0、GUI 自测至少 162/0、regress-diff 185/0、chain-guard 46/46、wiring-check 12、pnpm typecheck 与 build RC0、MCP 27、跑批后 9223 无残留监听、台账两笔 patch 加放锁、交人工 commit 与 push 与活台账 move、README 目录行 184 改 185 与第 5.190 节与第 8 节、task.md 第一百八十五阶段，含 C41 取证与 C42 修复两段诚实口径，不得把未跑或未跑全量写成已跑）；⑤ 贯穿全链硬约束：不改 docs/relay 下 ps1、AGENTS.md、CLAUDE.md、docs/relay/relay-runtime.json、画布与 MCP 工具面与 preload，零新增依赖，禁 git add -A 与 git add .，链环不做 git 写，5 个链前遗留 untracked 不提交也不删，不改用户真实 profile 数据，只读探针与临时产物只落 C:/Temp/ecclaw-verify。

## 1. 基线（C41 停链时点实测，供本链起点核对）

| 项 | 基线 |
|---|---|
| 仓库 / 分支 / HEAD | `F:\soft\00selfmade\ecclaw` · `main` · `7908d85`（C41 链产物已 commit，**尚未 push**） |
| 活台账 | `docs/relay.json` 已 move 归档为 `docs/relay/ledger-moved-2026-12-08-phase185c41chain.json` ⇒ 可 bootstrap |
| 工作树 | 仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）——不提交也不删 |
| **L1 全量基线（C23 · 唯一全绿历史基线）** | `C:/Temp/ecclaw-verify/c23-stage5/l1/gui-summary.txt` = **107 套 / PASS=3202 / FAIL=0 / SKIP=4** · sha256 `4be18d8f…58e7`（C41 环 1 实测复算，源文件未被改动） |
| L1 全量历史 | C24–C40 **从未跑过**全量；C41 环 1 **跑过一次**（110 套 / 3228 / **27** / 5）——**不是基线**（含 21 条夹具假红） |
| C41 本轮 summary | `C:/Temp/ecclaw-verify/runs/2026-12-08T08-23-14-979Z-108996/gui-summary.txt` · sha256 `1c3603f6…60bd` |
| 红点归属（C41 已裁） | 真回归 **0** · 环境性 **21**（phase182 7 + phase183 14，夹具钩子未启用）· 既有抖动 **6**（phase100 批量窗口 `null.disabled`）· 口径漂移 **1**（phase67 ENV_MISS 豁免族） |
| 跑批器 | `node tools/run-gui-suites.cjs`（无参 = 全量；`--list` 只列三表；**独占跑批锁**，禁并发）；三表 SELF=13 / ISOLATED=6 / REAL=91 = 110 |
| 差分器 | `node tools/regress-diff.cjs <prev>/gui-summary.txt <cur>/gui-summary.txt [--logs=<run 目录>] [--related=<族>] [--prefix=runNN] [--json=out.json]` |
| 门禁基线 | capture `.ps1` **215/0** · `.cjs` **231/0** · fixture-guard **52/0** · GUI 自测 **162/0** · regress-diff **185/0** · chain-guard **46/46** · wiring-check `action=ok checks=12` · `pnpm typecheck` / `pnpm build` RC0 · MCP **27** |
| 全量 L1 | **本链要落盘的正是它**；在基线落盘前，任何链都**不得**宣称无回归 |

## 2. 四环设计

### 环 1 · 取证复现（零产品码 / 零工具码改动）

1. **F-01 修法取证**：读 `tools/run-gui-suites.cjs` 的三表与实例起法（`startRealProfileInstance` / `startIsolatedInstance` /
   `tools/launch-sandbox-instance.cjs`），确认三处事实：① `phase182` / `phase183` 目前被归入 REAL 族；
   ② REAL 实例**不注入** `ECCLAW_IMAGE_ASSISTANT_FIXTURE` / `ECCLAW_COMMERCE_PENALTY_FIXTURE`；
   ③ `launch-sandbox-instance.cjs` 能否复用起「独立 user-data + 独立 CDP 端口（9245 / 9246）」的专用实例。
2. **R-01 复现**：在批量上下文（SELF 族批量 `--only=self`，以及全量批次窗口）复跑 `phase100-e2e.cjs`，
   定位 `TypeError: Cannot read properties of null (reading 'disabled')` 是否复现、是否可机检（**先取证，不改产品码**）。
3. **R-23 核对**：确认 `phase67` 的仓外 docx 夹具路径漂移现状，判断本链是否需要处理（**默认不在本链修**，如实登记即可）。
4. **修法设计**：给出「声明式夹具实例」最小设计（套件声明所需 env / CDP 端口 / user-data ⇒ 跑批器起停专用实例，
   默认关闭、不影响既有三表），含**端口冲突**与**实例残留**的收敛办法。
5. 产出 `docs/relay/stage-1-inventory.md`（同名文件已存在 ⇒ 先**复制**归档为 `stage-1-c41-inventory.md`，**复制不删原件**）。

### 环 2 · 实施（跑批装置改动 · 产品码零改动）

- 主改：`tools/run-gui-suites.cjs` —— 实现声明式夹具实例机制：`phase182` → `ECCLAW_IMAGE_ASSISTANT_FIXTURE=1` @9245，
  `phase183` → `ECCLAW_COMMERCE_PENALTY_FIXTURE=1` @9246，各自独立 user-data，跑完**必须停干净**（端口与进程不残留）。
- R-01：**按环 1 结论**处置 —— 判为产品缺陷 ⇒ 最小修复（改产品码须在报告里逐条对应到 C41 的红点 ID）；
  判为既有抖动 ⇒ **本环不动产品码**，移交环 3 做断言加固。
- **不改**：MCP 工具名与签名（工具数恒 27）· `electron/preload/**` · 画布面 · `docs/relay/*.ps1` ·
  `package.json` 依赖字段 · 门禁阈值与白名单。
- **验收**：受影响族定向复跑 PASS 且 FAIL=0；`pnpm typecheck` RC0；跑批器自测与 `tools/fixture-guard.cjs` 自测仍全绿。

### 环 3 · 全量 L1 复跑与新基线落盘

- **前置**：确认无并发跑批（跑批锁）· `out/` 与源码一致（必要时先 `pnpm build`）· 9245/9246/9247/9223 端口空闲 ·
  **不碰用户已开着的实例** · 跑批窗口内**禁止改应用数据**。
- **全量复跑**：`node tools/run-gui-suites.cjs`（无参）⇒ 产出本轮 `gui-summary.txt` + 每套 `gui-*.log`。
  **不得**用「跑批超时」当失败判据，先看 `gui-summary.txt` 是否落盘（单次全量实测约 31 分钟）。
- **逐套差分**：`node tools/regress-diff.cjs <C23 基线> <本轮 summary> --logs=<本轮 run 目录>`。
- **绿线**：`phase100` / `phase182` / `phase183` / `phase184` 全部 PASS 且 FAIL=0；**若仍有红点** ⇒ 按 AGENTS.md
  归属四档如实登记并写 `blocked`，**不得伪造全绿基线**。
- **新基线落盘**：`docs/relay/l1-baseline-2026-12-08.md`（**新增文件**）= 逐套 PASS/FAIL/SKIP + 总数 +
  `gui-summary.txt` 的 sha256 + run 目录路径 + 与 C23 的差分表；使后续链不再依赖会被清的 `C:/Temp`。
- **断言加固**（仅当 R-01 判为抖动）：脆弱断言改「轮询至多 3s 等期望状态」，**只增不放宽不删改**，并入既有套件不新建重叠套件。

### 环 4 · 门禁全绿与收尾交接

- **门禁**：§1 门禁基线全表（`ps-decode` 只按实测如实标注，不改阈值）。
- **台账两笔 patch**：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
  每环台账 stage 条目**必须带 `write_set` 数组**（相对仓根、正斜杠），便于 `tools/relay-chain-guard.cjs writeset` 复核。
- **交人工**：逐文件 `git add`（禁 `git add -A` / `git add .`）+ commit + push；活台账 move 腾位；
  README 目录行 184→185 + 新 `## 5.190` + §8「当前状态（2026-12-08 · C42）」；`task.md` 第一百八十五阶段
  （**一段写两段事实**：C41 环 1 取证与 C42 修复落基线）。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得起第 5 环**。

## 3. 红线（本链专用）

- **新增**：`docs/relay/stage-{1,2,3,4}-inventory.md`（含 C41 归档副本 `stage-1-c41-inventory.md`）·
  `docs/relay/c42-stage{1,2,3,4}-{append,done}.json` · `docs/relay/l1-baseline-2026-12-08.md` ·
  `docs/relay/next-relay-prompt.txt` · 本计划文件。
- **改**：`tools/run-gui-suites.cjs`（环 2 主改）· `tools/suites/<环 1/环 3 定名的既有套件>`（**只增断言**）·
  `README.md` / `task.md`（**仅环 4**）· 若 R-01 判为产品缺陷则含环 1 逐条点名的产品文件。
- **不改**：`docs/relay/*.ps1` 一个字节 · `docs/relay/relay-runtime.json` · `AGENTS.md` · `CLAUDE.md` ·
  `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `electron/main/canvas/**` · `electron/preload/**` ·
  宿主 MCP 工具面（工具数恒 27）· `package.json` 依赖字段 ⇒ **本链无写集豁免**。
- **只读**：`C:/Temp/ecclaw-verify/`（含 C23 基线件与 C41 本轮 summary）、达笔安装目录与解包树；临时产物只落 `C:/Temp/ecclaw-verify/`。
- **诚实口径**：探针先行；实测与假设冲突以实测为准；拿不到证据一律 `blocked`，**不得伪造样本或放宽阈值**；
  **不得把「未跑全量」写成「已跑全量」**。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**跑批窗口内禁止碰应用数据**；5 个链前 untracked 不提交也不删。
- **不跑真站套件 `phase3s` / `phase3q`**（铁律 3）—— 环 1 实测确认它们不在仓内套件表；跑批前后各核一次。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 4. 起链（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 `
  -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 `
  -PlanDoc docs/plan-relay-next38.md -Runtime cc-haha `
  -StageTitles "1. 取证复现（F-01 修法设计 + R-01 批量上下文复现，零产品码改动）; 2. 实施（跑批器声明式夹具实例机制 + R-01 处置）; 3. 全量 L1 复跑与新基线落盘（独占跑批锁 + 绿色基线）; 4. 门禁全绿与收尾交接（台账两笔 patch + 放锁 + 交人工 commit/push/move + README 5.190 + task.md 第一百八十五阶段）"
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
- 判「某环做完了」三证核对（台账 `done` + `c42-stageN-done.json` + 产物无占位残留）。
- **探针先行**：环 1 未给出实测证据前不得改跑批器与产品码。
- **跑批是长任务**：一个工具调用等不完就分次查 `gui-summary.txt` 是否落盘，**不得**因「等得久」判失败。
- **C41 已停链**：本链不是「重做 C41」，不得改写 C41 的台账归档件与 `stage-1-c40-inventory.md` / `stage-1-c41-inventory.md`。

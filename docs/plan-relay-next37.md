# 计划（待起链 · C41）· L1 全量回归基线刷新与累积回归差分判定（C23 基线 → 当轮新基线）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **用户裁决（2026-12-08 · 本项目会话内明确选择，非代裁决）**：在四个候选（L1 全量回归基线刷新 / 画布主图闭环端到端收口 /
  电商三件套真实链路取证 / 达笔内置站点图标库跟进）中，用户**逐字选定「L1 全量回归基线刷新」**。
- **裁决依据（已在激活会话落盘实测，非推断）**：
  - AGENTS.md「回归分级」：**L1 全量触发条件二选一** —— ① 改了 `electron/shared/types.ts` / `electron/preload/index.ts` /
    `electron/main/index.ts`；② **累计 5 阶段未跑全量**。自 **C23（2026-12-04）** 起已连续 17 个阶段/链（C24–C40）只跑 L0
    受影响族，**L1 全量从未再跑过**；`C:/Temp/ecclaw-verify/` 下 **无任何 c24–c40 目录**（实测 `ls -d c{24..40}*` 零命中）。
  - C23 基线件**仍在且可机检**：`C:/Temp/ecclaw-verify/c23-stage5/l1/gui-summary.txt`
    = **107 套 / PASS=3202 / FAIL=0 / SKIP=4**（与 task.md / README 记录的基线**逐字相等**，实测复算）；
    同族 `c23-stage4/l1` = 107 套 / 3200 / **1** / 5（**不作基线**，如实登记为同链更早一轮）。
  - 每条链收尾的「诚实清单」都在写「**未跑全量 L1**（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）⇒ 不得宣称无回归」
    —— 该欠账已连续 17 阶段，且 C39（PDF cmaps）、C38（电商三件套）都**改过产品码**，正是 L1 触发条件命中而未执行的场景。
  - 真站套件**天然不在仓内套件表**（实测 `ls tools/suites | grep -E 'phase3s|phase3q'` **零命中**）⇒ 全量跑批**不会**触碰铁律 3 的真站套件。
- **非目标（本链不做）**：画布主图闭环产品化（留下一链）· 电商三件套真实链路取证 · 达笔站点图标库 ·
  全量 L1 之外的新功能开发 · 真站套件 `phase3s` / `phase3q` · 连接器平台 2.0（撞 MCP 恒 27）。
- **候选清单必然过期**（AGENTS.md「八步法」：已 19 次命中）⇒ **环 1 必须先实测复核基线件与套件表**，复核不成立即 `blocked`。

- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行；句内不出现 ASCII 分号）**：
  > C41 = L1 全量回归基线刷新与累积回归差分判定（C23 基线 → 当轮新基线）：① 环 1 零产品码取证，先实测复核 C23 全量基线件 C:/Temp/ecclaw-verify/c23-stage5/l1/gui-summary.txt 存在且逐套计数复算为 107 套 / PASS=3202 / FAIL=0 / SKIP=4 并记录其 sha256，同时实测确认仓内套件表不含真站套件（phase3s 与 phase3q 零命中）与跑批器 SELF/ISOLATED/REAL 三表划分的实际套件数，然后起一次全量跑批（node tools/run-gui-suites.cjs，独占跑批锁，禁止并发跑批，跑批窗口内禁止改应用数据），产出本轮 gui-summary.txt，用既有差分器 node tools/regress-diff.cjs 对 C23 基线与本轮 summary 逐套差分（带 --logs 指本轮 run 目录），逐条登记新增红点、SKIP 变化、套件增减与计数口径差异，并把每条红点按 AGENTS.md 红点归属三档初判为真回归 / 环境性 / 既有抖动 / 套件新增，只出证据与判定表，零产品码改动，产出 docs/relay/stage-1-inventory.md，若跑批因环境原因无法产出 summary 则如实记录并写 blocked，不得伪造基线；② 环 2 实施，只修环 1 判为真回归且属本仓可修的红点，改动面以最小闭环为准（每个改动文件都能对应到某条真回归），零新增依赖、MCP 工具数恒 27、不改既有工具名与签名、不跑真站套件、不动门禁阈值与白名单，若环 1 未证实任何真回归则写 blocked 停链并如实记录；③ 环 3 断言加固与受影响族 L0 复跑，只针对环 2 实际改过的族复跑并把脆弱断言（固定等待改轮询至多 3s 等期望状态、补期望状态断言）改为可机检口径，只增断言不放宽不删改既有断言，新增断言并入既有相关套件不新建重叠套件，受影响套件复跑必须 PASS 且 FAIL=0；④ 环 4 门禁全绿与收尾交接（capture .ps1 至少 215/0、.cjs 至少 231/0、fixture-guard 52/0、GUI 自测至少 162/0、regress-diff 185/0、chain-guard 46/46、wiring-check 12、pnpm typecheck 与 build RC0、MCP 27、跑批后 9223 无残留监听、当轮全量 L1 新基线落盘并记录逐套计数与 sha256；台账两笔 patch + 放锁 + 交人工 commit/push/活台账 move + README 第 5.190 节与第 8 节与目录行 184 改 185 + task.md 第一百八十五阶段；不得把未跑或未跑全量写成已跑）；⑤ 贯穿全链硬约束：不改 docs/relay 下 ps1、AGENTS.md、CLAUDE.md、docs/relay/relay-runtime.json、画布与 MCP 工具面与 preload，零新增依赖，禁 git add -A 与 git add .，链环不做 git 写，5 个链前遗留 untracked 不提交也不删，不改用户真实 profile 数据，只读探针与临时产物只落 C:/Temp/ecclaw-verify。

### B33 裁决记录（激活会话追加 · 2026-12-08）

- **起链指令**：用户在本项目会话内下达「请写下一轮任务的计划并持续推进」⇒ 满足 CLAUDE.md §A.1 的激活触发条件。
- **确认轮（恰一轮，B33）**：合并成**一问**（四选一：L1 全量回归基线刷新 / 画布主图闭环端到端收口 /
  电商三件套真实链路取证 / 达笔内置站点图标库跟进），用户**直接选定「L1 全量回归基线刷新（推荐）」**
  ⇒ **是用户裁决，不是超时自动选中，不作代裁决记录**。
- **确认后目标句**：即上节「确认后目标句」逐字单行句，原样作启动器 `-Target`；四环设计与红线照 §2 / §3 原文，**一字未改**。

## 1. 基线（C40 收官实测，供本链起点核对）

| 项 | 基线 |
|---|---|
| 仓库 / 分支 / HEAD | `F:\soft\00selfmade\ecclaw` · `main` · `1c8d5bc`（origin/main 同点） |
| 活台账 | `docs/relay.json` 不存在（C40 已 move 归档）⇒ 可 bootstrap |
| 工作树 | 仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）——不提交也不删 |
| **L1 全量基线（C23）** | `C:/Temp/ecclaw-verify/c23-stage5/l1/gui-summary.txt` = **107 套 / PASS=3202 / FAIL=0 / SKIP=4**（实测复算） |
| L1 全量历史 | **C24–C40 从未再跑过全量**（`C:/Temp/ecclaw-verify/` 下无 c24–c40 目录，实测零命中） |
| 仓内套件目录 | `tools/suites/`（环 1 实测实际套件数为准；真站套件 `phase3s` / `phase3q` **零命中** ⇒ 天然不跑） |
| 跑批器 | `node tools/run-gui-suites.cjs`（无参 = 全量；`--list` 只列三表；**独占跑批锁**，禁并发） |
| 差分器 | `node tools/regress-diff.cjs <prev>/gui-summary.txt <cur>/gui-summary.txt [--logs=<run 目录>] [--related=<族>] [--prefix=runNN] [--json=out.json]` |
| 门禁基线 | capture `.ps1` **215/0** · `.cjs` **231/0** · fixture-guard **52/0** · GUI 自测 **162/0** · regress-diff **185/0** · chain-guard **46/46** · wiring-check `action=ok checks=12` · `pnpm typecheck` / `pnpm build` RC0 · MCP **27** |
| 全量 L1 | **本链要跑的正是它**；跑批前的任何链都**不得**宣称无回归 |

## 2. 四环设计

### 环 1 · 取证裁定（零产品码 / 零工具码改动）

1. **基线件复核**：确认 `C:/Temp/ecclaw-verify/c23-stage5/l1/gui-summary.txt` 在位、逐套复算 = 107 套 / 3202 / 0 / 4，
   记 sha256；**并把该基线件复制一份到本轮 run 目录**（`C:/Temp/ecclaw-verify/runs/<本轮>/baseline-c23-summary.txt`），
   防止 `C:/Temp` 被清导致基线丢失（临时目录被清是已知常态）。
2. **套件表复核**：`ls tools/suites` 实测套件数 · 三表划分 · **确认无 `phase3s` / `phase3q`**（真站套件不跑，铁律 3）。
3. **跑批前置**：确认没有别的跑批器在跑（跑批锁）、确认 `out/` 构建产物与当前源码一致（必要时先 `pnpm build`）、
   确认 `ECCLAW_REAL_CDP_PORT` / `ECCLAW_ISOLATED_CDP_PORT` 端口空闲、**不碰用户已开着的实例**（如 9223 由用户占用则如实记录并在报告里说明复用情况）。
4. **全量跑批**：`node tools/run-gui-suites.cjs`（无参）⇒ 产出本轮 `gui-summary.txt` + 每套 `gui-*.log` + `gui-run-scope.json`。
   **跑批窗口内禁止改应用数据**；跑批可跨多个工具调用等它跑完（**不得**用「跑批超时」当失败判据，先看 `gui-summary.txt` 是否落盘）。
5. **逐套差分**：`node tools/regress-diff.cjs <C23 基线> <本轮 summary> --logs=<本轮 run 目录> --json=<差分 json>`。
6. **红点归属初判**（AGENTS.md「红点归属三档」+ 跑批期抖动族 SOP）：每条新增红点判为
   ① 本轮相关族（真回归候选）② 与本轮无关且同名同数（既有抖动）③ 同名数不同（仍算新增红点，必复核）；
   另标 `ENV_MISS` 豁免族（仓外夹具缺失，预期豁免，不算红）与「PASS 变少但 FAIL 未增」须查 SKIP 行。
   **只出证据与判定表，零产品码改动**；产出 `docs/relay/stage-1-inventory.md`
   （同名文件已存在 ⇒ 先复制归档为 `stage-1-c40-inventory.md`，**复制不删原件**）。
7. 若跑批**无法产出** summary（环境原因）⇒ 如实记录并写 `blocked`，**不得伪造基线**。

### 环 2 · 实施（只修环 1 证实的真回归）

- **只改**环 1 判定表里判为「真回归」且属本仓可修的文件；每个改动文件都能对应到**某一条具体红点**。
- **不改**：MCP 工具名与签名（工具数恒 27）· `electron/preload/**` 除非该红点正是 preload 造成的（此时需在报告里写明）·
  画布面 · `docs/relay/*.ps1` · `package.json` 依赖字段 · 门禁阈值与白名单。
- **验收**：受影响族复跑 PASS 且 FAIL=0；`pnpm typecheck` RC0。
- 若环 1 **未证实任何真回归**（全绿或仅环境性）⇒ 写 `blocked` 停链并如实记录（不为了「有产出」而改产品码）。

### 环 3 · 断言加固与受影响族 L0 复跑

- 只针对**环 2 实际改过的族**复跑（L0 受影响族），**不重复跑旧阶段套件**。
- 脆弱断言加固：固定等待 → **轮询至多 3s 等期望状态**；补「期望状态」断言（别只判「主区非空」）；**只增不放宽、不删改**。
- 新增断言**并入既有相关套件**，**不新建重叠套件**。
- 差异（新增红点 / 修完转绿 / 仍红）写进 `docs/relay/stage-3-inventory.md`。

### 环 4 · 门禁全绿与收尾交接

- **门禁**：上表全部项（`ps-decode` 只按实测如实标注，不改阈值）。
- **新基线落盘**：把本轮 L1 结果（逐套 PASS/FAIL/SKIP + 总数 + `gui-summary.txt` 的 sha256 + run 目录路径）
  写成 `docs/relay/l1-baseline-2026-12-08.md`（**新增文件**，不改任何既有文件），
  使后续链**不再依赖会被清的 `C:/Temp`** 里的旧基线；若 `tools/relay-chain-guard.cjs charcheck` 对该文件判红，
  按其口径调整并在报告里如实登记。
- **台账两笔 patch**：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：逐文件 `git add` + commit + push（禁 `git add -A` / `git add .`）；活台账 move 腾位；
  README 目录行 184→185 + 新 `## 5.190` + §8「当前状态（2026-12-08 · C41）」；`task.md` 第一百八十五阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得起第 5 环**。

## 3. 红线（本链专用）

- **新增**：`docs/relay/stage-{1,2,3,4}-inventory.md`（含 C40 归档副本）·
  `docs/relay/c41-stage{1,2,3,4}-{append,done}.json` · `docs/relay/l1-baseline-2026-12-08.md` ·
  `docs/relay/next-relay-prompt.txt` · 本计划文件。
- **改**：`electron/main/<环 1 定名的真回归文件>` · `tools/suites/<环 3 定名的既有套件>`（**只增断言**）·
  `README.md` / `task.md`（**仅环 4**）。
- **不改**：`docs/relay/*.ps1` 一个字节 · `docs/relay/relay-runtime.json` · `AGENTS.md` · `CLAUDE.md` ·
  `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `electron/main/canvas/**` · `electron/preload/**` ·
  宿主 MCP 工具面（工具数恒 27）· `package.json` 依赖字段 ⇒ **本链无写集豁免**。
- **只读**：`C:/Temp/ecclaw-verify/`（含 C23 基线件）、达笔安装目录与解包树；临时产物只落 `C:/Temp/ecclaw-verify/`，不写工作树。
- **诚实口径**：探针先行；实测与假设冲突以实测为准；拿不到证据一律 `blocked`，**不得伪造样本或放宽阈值**。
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
  -PlanDoc docs/plan-relay-next37.md -Runtime cc-haha `
  -StageTitles "1. 取证裁定（C23 基线保全 + 全量跑批 + 逐套差分 + 红点归属初判，零产品码改动）; 2. 实施（只修判为真回归的红点，最小闭环）; 3. 断言加固与受影响族 L0 复跑（只增断言，不新建重叠套件）; 4. 门禁全绿与收尾交接（台账两笔 patch + 放锁 + 交人工 commit/push/move + README 5.190 + task.md 第一百八十五阶段）"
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
- 判「某环做完了」三证核对（台账 `done` + `c41-stageN-done.json` + 产物无占位残留）。
- **探针先行**：环 1 未给出实测证据前不得改产品码。
- **跑批是长任务**：一个工具调用等不完就分次查 `gui-summary.txt` 是否落盘，**不得**因「等得久」判失败。

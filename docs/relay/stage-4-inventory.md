# C42 环 4 · 门禁实测与收尾交接 —— 跑批装置夹具实例缺口修复与全量 L1 绿色基线

> 链 `relay-chain-20261208-171434` · 环 `relay-04of04`（**末环**）· 会话 `8f2e784b-2520-420f-97fe-39cf3f5b194c` · 模型 `auto` · 2026-12-08
> 基线台账 sha `17DABE45…49EB`（status=running · current_stage=4 · max_stages=4）。前置产物：环 1 `stage-1-inventory.md`（F-01 取证）· 环 2 `stage-2-inventory.md`（跑批器声明式夹具实例 + R-01 断言加固）· 环 3 `stage-3-inventory.md`（全量 L1 复跑，绿基线落盘 `l1-baseline-2026-12-08.md`）。
> 同名旧产物（C40）本环**未另存归档**（写集不含归档路径，同 C42 环 2/环 3 口径）；原件可 `git show HEAD:docs/relay/stage-4-inventory.md` 取回。
> **结论先行：本环产品/套件/工具码零改动（环 1–3 已交付）。全量 L1 绿基线（110 套 / 3268 / 0 / 4）已在环 3 实测落盘。环 4 门禁实跑：8 项绿、3 项红；三红同一根因——用户 2026-12-08 模型裁决把权威 `spawn_command` 加了 `-Model auto`（8→10 参数），而门禁工具（在 HEAD 未改）仍硬编码裁决前的 8 参数 supervisor 形态。本环无权改 `docs/relay/relay-runtime.json`、也无权改 `tools/`，无法诚实闭环该门禁 ⇒ 台账按家规如实写 `status=blocked`，交人工对齐。未起第 5 环。**

## 1. 门禁实测数字（本环真跑，逐条，串行隔离）

| # | 门禁 | 命令 | 期望 | 实测 | 判定 |
|---|---|---|---|---|---|
| 1 | capture 编码自测 `.ps1` | `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | ≥215/0 | **210 / 5** | ❌ 漂移（见 §2） |
| 2 | capture 编码自测 `.cjs` | `node tools/relay-capture-encoding-selftest.cjs` | ≥231/0 | **218 / 13** | ❌ 漂移（见 §2） |
| 3 | fixture-guard 自测 | `node tools/fixture-guard.cjs --selftest` | 52/0 | **52 / 0** | ✅ |
| 4 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | ≥162/0 | **162 / 0** | ✅ |
| 5 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | 185/0 | **185 / 0** | ✅ |
| 6 | 链装置守卫自测 | `node tools/relay-chain-guard.cjs --selftest` | 46/46 | **46 / 46** | ✅ |
| 7 | 接线检查 | `node tools/relay-wiring-check.cjs` | `ok checks=12` | **`fail code=spawn_command_args_mismatch detail=len_10_expected_8`**（exit 1） | ❌ 漂移（见 §2） |
| 8 | 类型检查 | `pnpm typecheck` | RC0 | **RC 0** | ✅ |
| 9 | 构建 | `pnpm build` | RC0 | **RC 0**（main/preload/renderer 三段 `✓ built in 678ms`） | ✅ |
| 10 | MCP 工具数 | `grep -c "name: '" resources/mcp/host-server.mjs` | 恒 27 | **27** | ✅ |
| 11 | 跑批后端口残留 | `Get-NetTCPConnection -State Listen` 过滤 | 0 | 9223/9231/9238/9245/9246/9247 全 **0** | ✅ |

- 8 绿 3 红。三个红门禁（1/2/7）**不是各自独立的问题，是同一个根因的三次显形**。
- 门禁全程串行跑（非并发），排除 C40 记录的「同窗负载计时假红」；本环 3 红**与负载无关**，是配置漂移。

## 2. 三红同根因：`-Model auto` 配置漂移（如实登记，不藏红、不绕过）

- **权威源已变（未提交的人工改动）**：`docs/relay/relay-runtime.json` 的 `spawn_command` 现值——
  `node {REPO}\tools\relay-supervisor.cjs -- -Runtime cc-haha **-Model auto** -PromptFile {REPO}\docs\relay\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock`
  `--` 后 **10** 个 token。此改动由用户 2026-12-08 模型裁决引入（台账 note「model ruling 2026-12-08 … spawn_command 已更新」，本环 hand-off 亦逐字重申「spawn_command already carries -Model auto; do not revert to minimax」）。
- **门禁工具仍是裁决前形态（HEAD，一字未改）**：`git diff --stat HEAD -- tools/relay-wiring-check.cjs tools/relay-capture-encoding-selftest.{ps1,cjs}` = **空**。三处硬编码期望：
  - `relay-wiring-check.cjs:275-280` `expectedArgs = [-Runtime, cc-haha, -PromptFile, …, -WorkspaceDir, …, -Execute, -AdoptLock]` = **8** ⇒ 实测 10 ⇒ `len_10_expected_8`（门禁 #7）。
  - capture `.cjs` E12/E13（「descriptor 的 spawn_command 逐字等于 supervisor 形态」「双横线后恰为驱动所需八参数」「真仓过 wiring-check」）⇒ 13 红中 10 条直接由此，另 E1 内嵌 PS 自测连带（门禁 #2）。
  - capture `.ps1` M1（spawn_command / rendered command 逐字）+ N1（真仓 wiring / drift prompt / 600000 副本三例，全返回 `len_10_expected_8`）⇒ 5 红（门禁 #1）。
- **HEAD 全绿、工作树才红**：HEAD 的 runtime.json `spawn_command` 是 8 参数（`git show HEAD:docs/relay/relay-runtime.json`），三门禁在 HEAD 全过。**红点 100% 由未提交的 runtime.json 工作树改动造成**，与 C42 环 1–3 的 `tools/run-gui-suites.cjs` / `tools/lib/launch-sandbox-instance.cjs` / `tools/suites/phase100-e2e.cjs` 改动**无关**。
- **本环无法诚实闭环**：改 `relay-runtime.json`（硬约束禁）或改门禁工具 `tools/*`（环 4 写集禁 tools/ 编辑）都越界 ⇒ 家规 §「门禁红且不能诚实闭环 ⇒ 写 blocked，不得绕过」生效。
- **人工对齐二选一（推荐 a）**：
  - **(a) 对齐门禁工具到裁决后的权威形态**：`tools/relay-wiring-check.cjs:275` `expectedArgs` 于 `-Runtime` 值后插入 `-Model`, `auto`（8→10）；同步修 `tools/relay-capture-encoding-selftest.{ps1,cjs}` 的 M1/E12/E13/N1 supervisor 字面与「八参数」计数。属 tools/ 改动，宜另起一环或人工修。
  - **(b) 若判定 `-Model auto` 不该进 spawn_command**：回退 runtime.json 到 HEAD——但**与用户 2026-12-08 裁决直接冲突**，不推荐。

## 3. C42 本链已交付（环 1–3，实测，非本环改动）

- **F-01 修复并实测闭合**（环 2）：`tools/run-gui-suites.cjs` 新增第四张声明表 `FIXTURE_INSTANCES`（phase182 → `ECCLAW_IMAGE_ASSISTANT_FIXTURE=1` @9245、phase183 → `ECCLAW_COMMERCE_PENALTY_FIXTURE=1` @9246，各独立 user-data）；phase182/183 从 REAL 兜底族移出（REAL 91→89），覆盖恒 110（SELF 13 + ISOLATED 6 + FIXTURE 2 + REAL 89）。`tools/lib/launch-sandbox-instance.cjs` 仅加可选 `opts.env`（缺省字节级不变；给定则 `env={...process.env,...opts.env}`，launcher `CreateProcess(env=NULL)` 令夹具变量只进该实例、不污染跑批进程 env）。21 条稳定假红 → 0。
- **R-01 处置**（环 1 裁定既有抖动 → 环 2 只增断言加固，零产品码）：`tools/suites/phase100-e2e.cjs` 加 UI-ready 闸门（act-desktop 轮询 100×150ms，未就绪 ⇒ 恰一条确定性红并停，不再崩 `null.disabled`）+ click 生效新断言 + 空安全 wb-back 查找（期望值仍 `=== true`）；既有 19 断言一条未删未放宽。
- **全量 L1 绿色新基线落盘**（环 3）：独占复跑 `C:/Temp/ecclaw-verify/runs/2026-12-08T11-10-46-207Z-454592` ⇒ **110 套 / PASS=3268 / FAIL=0 / SKIP=4**，runner exit 0，`gui-summary.txt` sha256=`aa6c004306dcf4a4b47b96c43b6ad90c3323e7e68c30dd51fb039362ef8c08d3`。phase100 P21/F0、phase182 P14/F0、phase183 P17/F0、phase184 P27/F0。对 C23（107/3202/0/4）差分算术闭合 `3202+58+2+7+8-9=3268`，真回归 0。基线文件 `docs/relay/l1-baseline-2026-12-08.md`。

## 4. 本环写集与实际改动

| 文件 | 动作 | 说明 |
|---|---|---|
| `docs/relay/stage-4-inventory.md` | **覆盖写** | 本文件（C40 旧件经 `git show HEAD` 可取回） |
| `README.md` | 改 3 处 | 目录行 184→185 · 新增 `## 5.190` · §8 顶部新增「当前状态（2026-12-08 · C42）」 |
| `task.md` | 追加 | `## 第一百八十五阶段（2026-12-08 · 接力 C42 链）`，含 C41 取证与 C42 修复两段诚实口径 |
| `docs/relay/c42-stage4-append.json` | 新建 | 第一笔 patch：`append_stage`（id 4，pending，含 write_set/session/model/artifact）+ `sessions_append`（本环会话）+ `notes_append` |
| `docs/relay/c42-stage4-done.json` | 新建 | 第二笔 patch：`stage_done=4` + `stage_fields`（verdict 等）+ `blocked_on_append` + `set_status=blocked` + `bump_current_stage` + `next_session_id=""` |

- **产品码/套件码/工具码零改动**（环 4 性质）；台账 sha 与提交输出见 §5（实证后回填）。
- 本环改动文件全部对应 TARGET §④ 收尾项，无一越界。

## 5. 台账与锁（实证后回填）

- 闸门 `docs/relay/relay-lock.ps1`：本环 `renew` 心跳持有锁（holder = `8f2e784b…`，19:46 续）。
- 台账两笔 patch 先 `-DryRun`（均 `verified=true`）后 `-Action commit`，CAS sha 逐笔衔接，未手改台账一个字节。提交实证：
  - 第一笔 `c42-stage4-append.json`：`LEDGER_COMMITED before=17DABE45…49EB after=EF82FD9D114E3A2808D8C6DC082993DC914536ED7B4AA091064784993D230A36 stages=3->4 sessions=3->4 notes=26->30 current_stage=4->4`
  - 第二笔 `c42-stage4-done.json`：`LEDGER_COMMITED before=EF82FD9D…30A36 after=8158E9177354F1A1DE4F44CBB1A962FDEA64659DF93B8271C072ED64F6E62074 stages=4->4 sessions=4->4 notes=30->30 current_stage=4->5`，附 `LEDGER_NEXT_SESSION_CLEARED before=8f2e784b… after=(empty)`、`LEDGER_SESSION_ALREADY_REGISTERED session=8f2e784b…`
- 终态（`-Action status` 实测）：`sha256=8158E917…2074` · `status=blocked` · `current_stage=5`（> max_stages=4，因 blocked_on 有 §2 未结项）· `stages=1:done,2:done,3:done,4:done` · `sessions=4` · `notes=30` · `next_session_id` 已清空。
- 锁：收尾 `release` ⇒ `LOCK_RELEASED holder=8f2e784b…`。**末环未起第 5 环、未跑 supervisor、未重写 prompt 正文、无 git 写。**

## 6. 诚实清单（本链全链口径）

- **环 4 门禁未全绿**：capture `.ps1` 210/5、`.cjs` 218/13、wiring-check fail，三红同因 `-Model auto` 配置漂移（§2），**非 C42 代码回归**；因禁改 runtime.json / tools/ **无法在本环闭环** ⇒ 台账 `status=blocked`，**不虚报 done**。
- **全量 L1 绿基线属实**：环 3 实测 110/3268/0/4 已落 `l1-baseline-2026-12-08.md`，本环**未重跑全量**（家规：环 4 只跑门禁，禁重跑 110 套）。
- **R-01 不宣称已消除**：C41 崩溃现场（run `2026-12-08T08-23-14-979Z-108996` 的 `null.disabled`）本链**从未复现**；UI-ready fail-closed 分支**从未故障注入**，登记为未验证。环 2 加固是防御性。
- **R-23 仍开放**：`tools/suites/phase67-e2e.cjs`（及 phase64–66）指仓外绝对 docx/pptx 夹具路径已失效 ⇒ phase67 PASS 17→8（rc=1 ENV_MISS，FAIL 恒 0，属 10 套豁免集）；明确不在本链范围。
- **AGENTS.md:63 文档滞后**：仍称「三表」而跑批器现四表（SELF/ISOLATED/FIXTURE/REAL）；本链禁改 AGENTS.md，交人工。
- 链内**零 git 写** · 零新增依赖 · MCP 恒 27 · `docs/relay/*.ps1` / `AGENTS.md` / `CLAUDE.md` / `docs/relay/relay-runtime.json` / 画布面 / preload / 门禁阈值 / 白名单**一个字节未改**（环 4）。
- 9223 全程未碰（仅连不杀）；链前 5 个遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）不提交也不删；只读探针与临时产物只在 `C:/Temp/ecclaw-verify`。

## 7. 交人工项（本环只列不做）

1. **对齐 `-Model auto` 漂移**（解锁本链终态，§2 推荐方案 a）：更新 `tools/relay-wiring-check.cjs` expectedArgs 8→10（插 `-Model auto`）与 `tools/relay-capture-encoding-selftest.{ps1,cjs}` M1/E12/E13/N1 supervisor 字面与「八参数」计数；复跑三门禁至 `ok checks=12` / ≥231/0 / ≥215/0，再以台账闸门把 `status` 从 blocked 翻 done（需人工，因 §B「status=running 只有人能做」同理约束终态翻转的人工验收）。
2. `git add`（**逐文件点名，禁 `git add -A` / `git add .`**）+ `git commit` + `git push`。本链仓内改动清单：
   - 工具/套件（环 2 唯一产品侧改动）：`tools/run-gui-suites.cjs` · `tools/lib/launch-sandbox-instance.cjs` · `tools/suites/phase100-e2e.cjs`
   - 文档：`docs/relay/stage-{1,2,3,4}-inventory.md` · `docs/relay/stage-1-c41-inventory.md` · `docs/relay/l1-baseline-2026-12-08.md` · `docs/plan-relay-next38.md` · `README.md` · `task.md`
   - 台账 patch：`docs/relay/c42-stage{1,2,3,4}-{append,done}.json`
   - 配置（人工裁决件）：`docs/relay/relay-runtime.json`（含未提交的 `-Model auto` + `model_ruling_2026_12_08`，与 §1 项 1 联动，**勿单独提交 runtime.json 而不同步门禁**）· `docs/RELAY-ADAPTATION.md`（链前既有 M，非本环改）
   - `docs/relay.json`（move 前终态）；`docs/relay/next-relay-prompt.txt` 被 `.gitignore` 排除，不入 git。
3. **活台账 `docs/relay.json` move 腾位**（**move 不是 copy**，否则下一链 `start-relay.ps1` exit 3）→ 建议 `docs/relay/ledger-moved-2026-12-08-phase185c42chain.json`。
4. 未结项交人工登记：§2 `-Model auto` 门禁漂移（阻塞本链终态）· R-23 仓外夹具漂移 · AGENTS.md:63 三表文档滞后 · R-01 UI-ready fail-closed 分支未验证。

## 8. 证据索引

- 环 3 全量跑批：`C:/Temp/ecclaw-verify/runs/2026-12-08T11-10-46-207Z-454592/`（`gui-summary.txt` sha256 `aa6c0043…c08d3`）
- 环 4 门禁日志：`C:/Temp/ecclaw-verify/stage4-typecheck.log` · `stage4-build.log`（capture/fixture/wiring 红点为终端实测，根因见 §2）
- 漂移取证：`git show HEAD:docs/relay/relay-runtime.json`（8 参数）vs 工作树（10 参数）；`git diff docs/relay/relay-runtime.json`
- 计划文：`docs/plan-relay-next38.md`

## QUOTA RULING（逐字随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

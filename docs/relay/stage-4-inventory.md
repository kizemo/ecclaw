# Stage 4 · C16 收尾与交接 [1202-0850]

> 链 `relay-chain-20261202-085032` · link `relay-04of04` · 会话 `01a23464-5c45-72b8-9456-aafae5016a25`
> 计划 `docs/plan-relay-next13.md`（Stage 4 · 收尾与交接）。
> 写集：`docs/relay/stage-4-inventory.md`（本文件）· `README.md`（§5.166 + §8）· `task.md`（第一百六十一阶段）·
> 台账（经 `docs/relay/relay-ledger.ps1` 闸门，两笔 patch）；终版 handoff 写仓根**不提交**。
> 本环零产品码 / 零套件 / 零跑批器 / 零差分器改动、零套件运行、无 git 写操作、**不起下一环**（末阶段）。
> ⚠ 本文件覆盖了 C15 的同名产物；C15 版已按仓内既有惯例归档为 `docs/relay/stage-4-c15-inventory.md`
> （与 stage 1 / 2 / 3 处理 C15 同名产物同惯例），旧内容另在 git `98a70f4`。

---

## 0. 结论速览

| 判据（计划 §Stage 4） | 结论 | 证据 |
|---|---|---|
| `README.md` 新阶段小节 + §8 当前状态 | ✅ | §5.166（第一百六十一阶段 · 接力 C16 链 Stage 1–4）+ §8 首段改写 |
| `task.md` 新阶段条目（**第一百六十一阶段**） | ✅ | 第一百六十一阶段（2026-12-02 · 接力 C16 链 Stage 4/4） |
| 台账经闸门置 `status=done`（`stage_done` 与 `set_status` 同笔） | ✅ | 两笔 patch：①`append_stage`（id 4，pending）②`stage_done=4` + `stage_fields` + `notes_append` + `ledger_docs_append` + `set_status=done` + `bump_current_stage` + `next_session_id=""` |
| 终版 handoff（仓根，不提交） | ✅ | `handoff-relay-c16-closeout-2026-12-02.md` |
| 未执行的 git 写留给人工验收点 | ✅ | 本链全部改动仍在工作树未 commit（§6） |
| 下一链候选登记（C15 收官总账 §5 未取用者 + 本链新发现） | ✅ | §5（8 条） |
| C15 同名产物先归档再覆盖 | ✅ | `docs/relay/stage-4-c15-inventory.md`（cp，未删原件） |
| 链锁释放 | ✅ | `relay-lock.ps1 -Action release -SessionId 01a23464-…` |
| 全量 L1 | **不跑**（有据） | 工具侧改动不触产品码 ⇒ stage 1/2/3 均记 `l1_baseline_impact: none`；**L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（107 套）不变** |

---

## 1. 本链做了什么（四环总账）

| 环 | 产物 | 结论 |
|---|---|---|
| stage 1 | `stage-1-inventory.md` | 取证与口径裁定（**工具链零改动**）：三候选**全部 RESIDUAL**，逐条以真实探针复现（探针 `C:/Temp/ecclaw-c16-probe/probe.cjs`）。F1：`run-gui-suites.cjs:34` `LOG_DIR` 取自 env、`:135` `acquireRunnerLock`、`:148` 无 try/catch 的 `writeFileSync`、`:447` 调用点 ⇒ 目录不存在时 ENOENT 整轮 exit 2。C14-F1：`regress-diff.cjs` **全文件无任何同轮判据**（`:52-53` 目录 / `:60-67` 前缀 / `:73-82` 候选名 / `:96-154` 日志解析 / `:287-307` 上轮基线改写 / `:310-327` 本轮校正）。F4：`missing` 是纯集合差（`:266`/`:382-384`），**无「本轮意图」概念**。裁定：F1 加 `ensureLogDir`；C14-F1 三道确定性检查（**禁 mtime 启发式**）；F4 由跑批器落盘 `gui-run-scope.json`。 |
| stage 2 | `stage-2-inventory.md` | 实施（**4 文件，产品码零改动**）：`tools/run-gui-suites.cjs` · `tools/regress-diff.cjs` · `tools/run-gui-suites-selftest.cjs` · `tools/regress-diff-selftest.cjs`。F1 `ensureLogDir`（`:435`）在取锁前（`:515`）建目录；C14-F1 `sameLogsDir`（`:316`）/`leftoverLogs`（`:329`）/`logSummaryMismatch`（`:346`，读日志收尾行 `:264`）三道校验**只提示不改判定**；F4 跑批器写 `gui-run-scope.json`（`buildRunScope :455` / `writeRunScope :469` / 调用 `:774`）+ 差分器消费（自动探测 `:74-88`、`scopeMatchesCur :368`、`scopeUsable :372`、`isTargetedRound :375`）。自测 **72/0 + 63/0**；typecheck / build 绿；MCP 恒 27。 |
| stage 3 | `stage-3-inventory.md` | 实测对拍（**零源码改动**）：F1 正例（新目录 `C:/Temp/ecclaw-c16-s3` 自建并跑完整轮）/ 负例（路径是文件 ⇒ 点名路径 + EEXIST + exit 2）；定向 8 套 = **59 PASS / 6 FAIL / 0 SKIP**（2 红与 C15 同名同数 ⇒ 既有噪声）；差分器三场景 + 同目录复用实测生效，**全量轮缺失文案逐字未变**；**新发现 9238 调试端口轮末仍 LISTENING**（既有 `stopPort` 缺陷）。 |
| stage 4 | 本文件 | 文档与台账收尾；链 `status=done`，stages 1–4 全 done，`current_stage` → 5，`next_session_id` 清空；**未起新会话**。 |

**本链产品码 / 套件零改动**（`git diff --stat` 只显示 2 个工具 + 2 个自测 + 3 份 inventory）；MCP 工具集恒 27。

---

## 2. 目标达成情况（对照 `docs/plan-relay-next13.md` Stage 4 验收）

| 计划验收项 | 状态 | 证据 |
|---|---|---|
| `README.md` 新阶段小节 + §8 当前状态 | ✅ | §5.166 + §8 首段改写（另修 §0.6 索引行「§5.163 为最新」→「§5.166 为最新」） |
| `task.md` 新阶段条目 | ✅ | 第一百六十一阶段 |
| 台账经闸门置 `status=done` | ✅ | 两笔 patch（append_stage 先、done 后），`stage_done=4` 与 `set_status=done` **必须同笔**，否则闸门按 `status_done_but_stages_open` 拒 |
| 终版 handoff | ✅ | `handoff-relay-c16-closeout-2026-12-02.md`（仓根，**不入库**） |
| 未执行的 git 写留给人工验收点 | ✅ | §6 逐文件清单 |
| 下一链候选登记 | ✅ | §5（8 条，含本链新发现 1 条） |
| C15 同名产物先归档再覆盖 | ✅ | `stage-4-c15-inventory.md`（cp，原件未删） |
| 全量 L1 | **不跑**（有据） | 零产品码 / 零套件改动 ⇒ **L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（107 套）** |

---

## 3. 本链修了什么（一句话版）

**跑批器在取互斥锁前自建 `ECCLAW_LOG_DIR`；差分器会检出「同轮错配」并按「本轮意图」区分「真漏跑」与「定向范围外」。**

C16 让跑批 / 对拍工具链从「**默认目录已存在**」和「**默认上轮是全量**」两条隐含前提中脱钩：

- **F1 目录自建**：`tools/run-gui-suites.cjs:435` 新增 `ensureLogDir(dir)`（`fs.mkdirSync(dir, {recursive:true})`，照抄仓内既有惯例 `tools/lib/launch-sandbox-instance.cjs:136`），
  在 `acquireRunnerLock()`（`:515`）**之前**调用。目录已存在 ⇒ 行为逐字不变；创建失败 ⇒ **报错点名路径 + 原因 + 非 0 退出**，绝不静默、绝不回落成 ENOENT 堆栈。
- **C14-F1 同轮校验（3 道，全部确定性、全部只提示不改判定）**：
  ① `--logs` 与 `--prev-logs` 解析到**同一目录** ⇒ 硬提示并**拒绝用该目录改写上轮基线**（`sameLogsDir :316`）；
  ② `--logs` 目录里存在**本轮 summary 没有的 `gui-*.log`** ⇒ 报「跨轮残留 N 项 + 样例」（`leftoverLogs :329`）；
  ③ 逐套把 summary 的 PASS/FAIL 与**日志收尾行**对拍，不一致 ⇒ 报「口径不一致」（`logSummaryMismatch :346`）⇒ 这正是「两轮跑同一批套件、文件名集合相同、集合差发现不了」的场景。
- **F4 定向重跑模式**：跑批器把本轮意图落盘为 `LOG_DIR/gui-run-scope.json`（`round_id`/`started_at`/`finished_at`/`picked`/`only`/`selected`/`ran`）；
  差分器自动探测同目录的 scope 文件（可选 `--scope=` 覆盖），**仅当 scope 的 `ran` 集合与本轮 summary 套件集合完全相等且非空**时才采信，否则判 stale 忽略并提示。
  定向轮里：`scope.selected` 内但 summary 缺的 ⇒ **「计划内漏跑」逐项报（真漏跑不被藏掉）**；范围外的 ⇒ **「本轮未跑（定向重跑范围外）」报数 + 10 样例**；全量轮 ⇒ **缺失文案与逐项列法逐字不变**。

实测（stage 3 · 真实 8 套定向重跑 + 差分器六次真实调用）：

- F1 正例：新目录自建 → 整轮 8 套跑完（改前同输入 = ENOENT exit 2，一枪未发）；负例：路径是文件 ⇒ 点名路径 + `EEXIST` + exit 2。
- 定向 8 套 = 59 PASS / 6 FAIL / 0 SKIP，**8/8 逐套计数与 C15 基线逐字相同**（`poll-subscribe` 5/2、`whitelist` 1/4 = 既有噪声红点，非本链引入）。
- 差分器：全量 vs 全量 ⇒ missing 0；旧用法全量 107 vs 8 ⇒「=== 本轮缺失套件 99 项（上一轮有、本轮 summary 没有 → 核是否漏跑）」**与改动前逐字相同**；
  定向 ⇒「=== 本轮未跑（定向重跑范围外）99 项」+ 10 样例，`missingPlanned=0`；错目录 ⇒「[跨轮残留] 102 项」+「[口径不一致] 8 条」；同目录 ⇒「[同目录]」且 `prevPass` **保持 0 未被改写**。
- 自测 **72/0**（差分器，基线 37/0）+ **63/0**（跑批器，基线 42/0）；typecheck / build 绿；零新增依赖。

---

## 4. 本链新发现（1 条，已转下一链候选，本链未动手）

| 编号 | 发现 | 性质 | 下一链候选 |
|---|---|---|---|
| **F6** | 跑批结束后 **9238 调试端口仍 LISTENING**（`scope` p3 段重启起来的实例 pid 559556），尽管跑批器 `finally` 里调过 `stopPort(REAL_CDP_PORT)`（`:739`）；本环已用仓内 `tools/stop-sandbox-electron.ps1 9238` 收干净（残留 electron 归 0） | **既有缺陷**（`stopPort` 与该脚本均为 C16 之前代码，stage 2 只加了 `ensureLogDir` 与 scope 落盘，未碰收尾停实例路径）⇒ **不是 stage 2 交付物的缺陷** | 下一链：跑批收尾**核验调试端口是否已释放**，必要时二次 `stopPort`。风险：端口被陈旧实例占着时，下一轮 REAL 族会再起一个 Electron 抢同一端口，新实例绑不上 ⇒ CDP 目标可能来自旧实例（**陈旧状态污染 / 假红风险**） |

> 另两条实测事实（供下一链参考）：① 夹具 8897/8898 **不由跑批器起**，必须会话内手动起，否则 `whitelist`/`two-stage`/`scope`/`login-state` 依赖 `http://127.0.0.1:8897` 的族会整族假红；
> ② `docs/relay/stage-3-l1-summary.txt` 里那 8 个 `PASS=0 FAIL=0` 套件**恰是**C13 曾 0/0 的那 8 套 ⇒ C15 的计数口径修复在本链的实测数据上可再次验证。

---

## 5. 下一链候选（按优先级，登记在仓 + handoff）

1. **跑批收尾核验调试端口释放**（本链 F6 · 工具链 · 不触产品码）—— 风险最低、收益直接（消除陈旧实例假红）。
2. `phase3r` C2 的 **2000 上限口径**（断言与 `host-events.ts` 回放 cap 对齐；run190 数据量 1926 未触顶）。
3. `whitelist` **看门狗 / 票据终态**诊断（`approval-watcher.cjs` 未点到「允许并信任本页面」）+ `poll-subscribe` **watch 过滤与 `watch_stop` 排空**（C15-F3）。
4. `agent-two-stage` **超时归因**（C15-F2，抖动族；本轮 8/0 未复现，仍值得给「超时记 SKIP 而非 FAIL」的定向裁定）。
5. C12 留项：`DetachedWindowControls` 收口进 `electron/shared/types.ts`（**需人工批准写集**）、分离窗拖拽区 + 竖排标签栏族。
6. C16 三候选的**残留面复查**：`ensureLogDir` 只覆盖 `ECCLAW_LOG_DIR`，默认目录 `C:/Temp/ecclaw-verify` 仍是「多轮混住」的重灾区（C14-F1 ②的 102 项残留即源于此）⇒ 候选：**跑批器按轮分子目录**（需评估对既有消费者与 107 份归档日志的波及面）。
7. 差分器 `--scope=` 显式指定路径的**负例**未实测（stage 3 只实测了自动探测路径）⇒ 若下一链触及差分器，补该用例。
8. `poll-subscribe` / `whitelist` 两个既有红点若要收敛，需先取证根因（未取证前不动产品码）。

> 明文密码页 = 安全红线不做；已保存密码 = 无端不做。
> C15 收官总账 §5 的候选 ①②③ **已在本链完成**（F1 / C14-F1 / F4），不再留作候选。

---

## 6. 交人工（git 写操作 = 人工验收点）

- **本链全部改动仍在工作树未 commit**（`git status --porcelain --untracked-files=all`）：

  | 类别 | 文件 |
  |---|---|
  | 工具（stage 2 交付） | `tools/run-gui-suites.cjs`（改）、`tools/regress-diff.cjs`（改）、`tools/run-gui-suites-selftest.cjs`（改 +93）、`tools/regress-diff-selftest.cjs`（改 +177） |
  | 产物（本链） | `docs/relay/stage-1-inventory.md` / `stage-2-inventory.md` / `stage-3-inventory.md` / `stage-4-inventory.md`（改）、`docs/relay/stage-{1,2,3,4}-c15-inventory.md`（C15 归档副本，新增） |
  | 计划 + 台账 | `docs/plan-relay-next13.md`（新增）、`docs/relay.json`（新增）、`docs/relay/p-c16-s*.json`（台账 patch，新增） |
  | 文档 | `README.md`（§5.166 + §8）、`task.md`（第一百六十一阶段） |
  | **不入库** | `handoff-relay-c16-closeout-2026-12-02.md`（仓根） |

- **禁 `git add -A`**：工作树另有 5 个「不提交也不删」的历史遗留未跟踪文件
  （`electron/shared/types.js`、`electron/shared/clear-data.js`、`src/logo_ec.psd`、
  `launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`），按文件名单逐个 `git add`。
- 台账归档（按前几链惯例）：`docs/relay.json` 归档为
  `docs/relay/ledger-archive-2026-12-02-phase161c16chain.json` 后再入库（**agent 不代做**）。
- 跑 GUI 回归前先起 8897/8898 夹具；跑批期间禁第二个 ecclaw 实例；跑批期间持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳（TTL 1800s）。

---

## 7. 残余风险

1. **F6 未修**：9238 调试端口轮末仍可能残留（既有 `stopPort` 缺陷）⇒ 下一轮 REAL 族有「CDP 目标来自陈旧实例」的假红风险。
2. **`ensureLogDir` 只解决「目录不存在」**：默认目录 `C:/Temp/ecclaw-verify` 多轮混住的问题**依旧**（C14-F1 ② 的 102 项残留即源于此），本链只是**检出并提示**，不自动隔离。
3. **F4 的 scope 只认「跑批器自己落的盘」**：手工拼的 summary（无 scope）⇒ 回落全量口径（这是有意的保守设计，但用者需知道）。
4. **未跑全量 L1**（工具侧改动不触产品码，以空 diff 复核）⇒ L1 基线沿用 3263 PASS / 8 FAIL / 5 SKIP（107 套），**未变**。
5. **定向重跑只覆盖 8 套**：C14-F1 三道校验与 F4 分桶逻辑的其余分支是**代码路径级保证**，未逐套实测（自测 72 条覆盖形态矩阵）。
6. **`poll-subscribe` / `whitelist` 两个红点根因仍未取证**（三轮同数，属既有噪声，但未定性）。

---

## 8. 本阶段结论

1. C16 目标达成：F1（跑批器自建 `ECCLAW_LOG_DIR`，取锁前）· C14-F1（差分器三道同轮校验，**只提示不改判定**）· F4（`gui-run-scope.json` + 定向重跑模式，真漏跑单列、全量口径逐字不变）三条候选全部落地并**经真实数据实测**。
2. **红点归属**：定向 8 套的 2 红（`poll-subscribe` 5/2、`whitelist` 1/4）与 C15 基线**同名同数** ⇒ 既有噪声，不回退产品、不回退工具。
3. 自测 72/0 + 63/0 PASS、typecheck / build 通过、产品码 / 套件零改动、零新增依赖、MCP 工具恒 27、不跑全量 L1。
4. 全程**零 git 写**；台账经闸门**两笔**（`append_stage` id 4 → `stage_done=4` + `set_status=done` + `bump_current_stage` + `next_session_id=""`）；链锁已释放；链终止，**未起新会话**。

# C24 · Stage 4 —— 收尾交接（链终环）

> 链 `relay-chain-20261204-095706` · 标签 `[1204-0957]` · 环 4/4（relay-04of04）· session `599f7fd1-4913-4043-b9cb-54214bd8724a` · 2026-12-04 10:16–10:2x
> 台账开工核验：`status=running`、`current_stage=4`、`max_stages=4`、stages 1–3 全 done、`blocked_on=[]` ✓（`docs/relay.json` 原文，开工 sha `2C0EA5F9…`）。
> 本环性质：**零代码改动**——只落收官产物、归档 C23 同名产物、两笔台账 patch、释放链锁；**不起新环**。
> C23 的 `stage-4-inventory.md` 已在覆盖前 `Copy-Item` 为 `docs/relay/stage-4-c23-inventory.md`（复制，原件不删）。

---

## 0. 结论摘要（先结论后细节）

| # | 结论 | 性质 |
|---|---|---|
| C1 | C24 四环全 done：环 1 口径裁定（零改动）→ 环 2 实施（按轮分目录 + 夹具秩序）→ 环 3 实测对拍 → 环 4 收尾；`blocked_on=[]` | 已核台账 |
| C2 | 跑批器自测 **159 PASS / 0 FAIL**（基线 142/0，18 条为 T19 新增布局断言，只增不松） | 环 2/3 实测 |
| C3 | 差分器自测 **72 / 0**；`pnpm typecheck` RC0；`pnpm build` RC0 | 环 3 实测 |
| C4 | 正例：phase100 默认按轮布局 19/0；phase105（需 8898）14/0 ⇒ summary/log/scope 在 `RUN_DIR`，lock + fixture-generation + fixture err 在稳定 `ROOT`；`regress-diff --logs=<RUN_DIR>` EXIT=0 | 环 3 实测 |
| C5 | 负例：RUN_DIR 不可写 EXIT=2；锁被占 EXIT=3；8897 异主夹具 `state=foreign action=aborted` EXIT=2 且第三方进程存活；显式 `ECCLAW_LOG_DIR` 保持扁平、abort 落该目录 | 环 3 实测 |
| C6 | 夹具秩序根因已修：自测 T17 ④ 原先 kill 在位 8898 夹具后不恢复；现 `try/finally` 仅在「本来就有夹具」时用仓内副本重启并断言，恢复失败记 FAIL 不记 SKIP | 环 2 实施 + 环 3 复跑 |
| C7 | 写集严格 `tools/**` + docs 产物：**产品码 / 套件 / `.ps1` / 依赖零改动**；全量 L1 未跑（沿用 C23 基线 3202/0/4） | 已核 git status |
| C8 | 终态回写（本环执行，回执见 §4）：`append_stage` 一笔 → `stage_done=4 + bump_current_stage + set_status=done + next_session_id=""` 一笔；锁已释放；**不启动下一环** | 本环执行 |

---

## 1. 四环验收汇总（证据链）

| 环 | 交付物 | 关键证据 | verdict |
|---|---|---|---|
| 1 取证与口径裁定 | `stage-1-inventory.md`（+ C23 版归档） | 全量消费点 file:line 清单；ROOT/RUN_DIR 分界裁定；8898 根因钉在 `run-gui-suites-selftest.cjs` T17④ L534-541 且终不恢复 | pass |
| 2 实施 | `tools/run-gui-suites.cjs`、`tools/run-gui-suites-selftest.cjs`、`stage-2-inventory.md` | `resolveLogDirs`（ROOT/RUN_DIR/explicit/flat）；T14/T15/T17 以 `ECCLAW_LOG_ROOT` 隔离；T17④ restore-in-finally；T19 18 条布局断言；自测 159/0 | pass |
| 3 实测对拍 | `stage-3-inventory.md`（+ C23 版归档） | 自测 159/0、差分器 72/0、typecheck/build RC0；phase100 19/0、phase105 14/0；4 个负例；零代码改动 | pass |
| 4 收尾交接 | 本文件 + C23 版归档 + 台账两笔 patch | 见 §2–§4 | 本环 |

### 1.1 目录布局口径（C24 落地结果）

- `ROOT = ECCLAW_LOG_ROOT || C:/Temp/ecclaw-verify`（稳定根）：
  `gui-runner.lock`、`fixture-generation.json`、`fixture-<port>.err.log` —— 跨轮共享，锁不再跟随 `ECCLAW_LOG_DIR`（默认路径不变）。
- `RUN_DIR`（每轮独立）：
  - `ECCLAW_LOG_DIR` 显式 ⇒ 逐字使用（扁平，旧语义完全兼容，供自测 T14/T15/T17 与 C23 用法）；
  - 否则 `ECCLAW_LOG_LAYOUT=flat` ⇒ `ROOT`；缺省 ⇒ `ROOT/runs/<round_id>`；
  - 内含 `gui-summary.txt`、`gui-<suite>.log`、`gui-run-scope.json`、`gui-run-abort.json`。
- stdout 打印 `LOG_ROOT=` / `LOG_DIR=` 及 `regress-diff --logs=<RUN_DIR>` 提示；`--list` 仍在任何 mkdir 之前返回。

---

## 2. 本轮交付与改动清单

### 2.1 代码（仅 tools）

| 文件 | 性质 |
|---|---|
| `tools/run-gui-suites.cjs` | 新增 `resolveLogDirs` / `DEFAULT_LOG_ROOT` / `LOCK_BASENAME`；锁与世代落 ROOT，summary/log/scope/abort 落 RUN_DIR；stdout 提示 |
| `tools/run-gui-suites-selftest.cjs` | T14/T15/T17 以 `ECCLAW_LOG_ROOT=<temp>` 隔离全局锁；T17④ restore-in-finally（仅原本有夹具时）+ 断言；新增 T19 布局组 18 条断言 |

### 2.2 文档 / 台账 / 归档

- 产物：`docs/relay/stage-1-inventory.md`、`stage-2-inventory.md`、`stage-3-inventory.md`（本链版）、`stage-4-inventory.md`（本文件）。
- C23 历史副本（复制不删）：`stage-1-c23-inventory.md`、`stage-2-c23-inventory.md`、`stage-3-c23-inventory.md`、`stage-4-c23-inventory.md`。
- 计划与台账：`docs/plan-relay-next21.md`（新增）、`docs/relay.json`（活台账，未跟踪）、`docs/relay/c24-stage{1,2,3}-{append,done}.json`、`docs/relay/c24-stage4-{append,close}.json`。
- 链外既有改动（**非本链代码**）：`.gitignore`（+`docs/relay/.watch-state.json`）、`task.md`（第一百六十九阶段启动登记）。
- 链前遗留未跟踪文件（**不提交、不删除**）：`electron/shared/clear-data.js`、`electron/shared/types.js`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`。

---

## 3. 写集 / 红线核对

- 写集：本环只写 `docs/relay/stage-4-inventory.md`、`docs/relay/stage-4-c23-inventory.md`、`docs/relay/c24-stage4-*.json`。✓
- 产品码 / 套件 / `.ps1` / 依赖：零改动（`git status --porcelain --untracked-files=all` 实核）。✓
- 断言：只增（T19 18 条 + T17④ 2 条），零放宽、零删除、零新建套件文件。✓
- MCP 恒 27；9223 用户实例全程未触碰；8897/8898 为工具夹具。✓
- 台账：只经 `docs/relay/relay-ledger.ps1` 闸门（CAS + 独占锁 + 写后回读），无裸写。✓
- git：本环零 commit / push / tag / stash / checkout。✓
- 删除：零删除；归档一律复制。✓

---

## 4. 终态写入（本环执行）

1. `append_stage`（id=4）→ **LEDGER_COMMITED**
   `before=2C0EA5F9896A23F121CE0B5FC48752F9E9011345819519DB25139D4528E24711`
   `after=C3A6C1416D262C7FCF4EDA3FF1108D90CD178123695A88F2763A0F434652C5B4`（stages 3→4，sessions 3→3）。
2. 关闭 patch（`stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`）→ **LEDGER_COMMITED**
   `before=C3A6C1416D262C7FCF4EDA3FF1108D90CD178123695A88F2763A0F434652C5B4`
   `after=F3A2C9E5CF44CAA44C45334FCFADD85D05B26F113823BCAE06AB154FEA2FB9B4`（stages 4→4，sessions 3→4，notes 3→4，current_stage 4→5）；
   `LEDGER_NEXT_SESSION_CLEARED before=599f7fd1-4913-4043-b9cb-54214bd8724a after=(empty)`。
3. 链锁释放 → `LOCK_RELEASED holder=599f7fd1-4913-4043-b9cb-54214bd8724a`；
   终态复核：`status=done current_stage=5 max_stages=4 stages=4 sessions=4 notes=4`、
   `stages=1:done,2:done,3:done,4:done all_done=true open_stages=0`。

> 完成口径：全部 4 环 done 且 `blocked_on=[]` ⇒ `status=done`；`current_stage` 将变为 5（> `max_stages=4`，完成信号，不是故障）。**本环不启动下一环。**

---

## 5. 人工收官清单（必做）

1. **git 提交**（按文件名逐一点名，**禁 `git add -A`**）：
   - 代码：`tools/run-gui-suites.cjs`、`tools/run-gui-suites-selftest.cjs`
   - 文档：`docs/relay/stage-{1,2,3,4}-inventory.md`、`docs/relay/stage-{1,2,3,4}-c23-inventory.md`、`docs/plan-relay-next21.md`、`task.md`、`.gitignore`
   - 台账 patch：`docs/relay/c24-stage{1,2,3}-{append,done}.json`、`docs/relay/c24-stage4-append.json`、`docs/relay/c24-stage4-close.json`
   - **不要**提交 5 个链前遗留未跟踪文件；**push 待用户明示授权**。
2. **活台账腾位**：把 `docs/relay.json` move 到归档名（如 `docs/relay/ledger-moved-2026-12-04-phase169c24chain.json`），否则 `start-relay.ps1` 会因 `chain_exhausted / stage_in_progress` 拒绝下一条链。
3. **README**：新增 §5.174（C24 小节）+ §8 新「当前状态（2026-12-04 · C24）」+ 目录行「169 个阶段」。
4. **task.md**：把「第一百六十九阶段（进行中）」补为完成态（交付 / 状态 / 基线句）。
5. 保留 `C:/Temp/c24-stage3-*` 与 `C:/Temp/c24-stage4-*` 证据日志（红线：不删）。

---

## 6. 未验证 / 风险 / 环境

- 全量 L1 **未跑**（仅 `tools/**` 改动，按计划沿用 C23 基线 **3202 PASS / 0 FAIL / 4 SKIP**，可比口径 ≈3272/0/4）；本链未重新证明该基线。
- `pnpm build` 会重写 `out/`（gitignore，不入库）。
- 自测的夹具恢复依赖仓内 `fixtures/fixture-server.cjs`（C23 已保证）；副本缺失时 preflight fail-closed。
- 运行环境：HEAD = `origin/main` = `73fb3c1`；运行时 cc-haha；额度裁决：`deepseek-v4.1-flash-1017` / 阿里云百炼（非 MiniMax），按 2026-12-03 豁免执行。

---

## 7. 下一步

- 本链终结。人工完成 §5 后，下一链由用户在本项目会话内明确指令起链（台账已腾位、锁已释放）。
- 候选池（来自 C23 计划与后续缺口）另见 `docs/plan-relay-next21.md` 与 README §8。
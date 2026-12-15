# C46 环 4 · 收尾交接（门禁全绿复跑 + T-1 关闭 + 台账收官）

- **链**：C46（ecclaw 内嵌帮助中心）
- **环**：4 / 4 · `relay-04of04`（**末环**）
- **session_id**：`d9dc7c8c-71a1-461b-a470-cfbd78b71120`
- **模型 / 运行时**：deepseek-v4.1-flash-1017（阿里云百炼夜间 fallback）/ cc-haha
- **工作区**：`F:/soft/00selfmade/ecclaw`
- **产物**：本文件

## 0. 结论

**环 4 收尾完成，四环全 done，可交人工 commit / push。** 待办 **T-1 已关闭**（`phase189` 登记进跑批器 `SELF` 表，经跑批器实跑 39/0）；门禁全表 **13 项 + doctor 串行复跑逐项全绿**，与 C45 基线逐项恒等；台账经闸门**两笔 patch** 收官（`status=done` · `current_stage=5 > max_stages=4` = 完成信号 · `next_session_id` 清空）；链锁已释放；**未起第 5 环**。**本环未跑全量 L1**（理由见 §5）。

## 1. 本环做了什么

1. **T-1 关闭**：`tools/run-gui-suites.cjs` 的 `SELF` 表新增 `'phase189'`（自带实例族：独立 user-data + 独立 CDP 端口 9249，刻意不吃 `ECCLAW_CDP_PORT`）。
   - `node tools/run-gui-suites.cjs --list` 实测：**SELF(14) / ISOLATED(6) / FIXTURE(2) / REAL(89)**，合计 **111 套**；`phase189` 出现在 SELF 表内。
   - `node tools/run-gui-suites.cjs phase189` 经跑批器实跑：**`PASS=39 FAIL=0 SKIP=0`**，`=== ALL: 39 PASS / 0 FAIL / 0 SKIP（0 个套件有红）===`。
   - `node tools/run-gui-suites-selftest.cjs` 复跑：**PASS 162 / FAIL 0**（自测断言的是跑批器纯函数与 `--list` 契约，**不断言四表成员数** ⇒ 登记前后同为 162/0）。
   - 计数口径已回填 `docs/relay/c46-gate-baseline.md` 第 5 行与 §三（T-1 关闭），不把「预期 111/3457」当实测值引用（L1 未跑，见 §5）。
2. **门禁全表串行复跑**，逐项实测登记（§2）。
3. **文档落地**：README 目录行（188 → 189 个阶段，§5.194 → §5.195 为最新）+ **§5.195** + §8 首段；`task.md` 第一百八十九阶段。
4. **`docs/AGENT-RELAY.md` 顶部加一行偏差说明**（计划 §6 第 5 项 / D-1：本文件为 ecclaw 裁剪版，以 `docs/RELAY-ADAPTATION.md` 为准）—— 写集因此扩展 1 项（D-18）。
5. **台账两笔 patch 收官** + **链锁释放**（§4）。

## 2. 门禁全表实测（环 4 串行复跑）

| # | 项 | 基线（C45 收官） | 环 4 实测 | 判定 |
|---|---|---|---|---|
| 1 | capture 编码自测（PS） | 215 / 0 | **215 / 0** | 恒等 ✅ |
| 2 | capture 编码自测（CJS） | 231 / 0 | **231 / 0** | 恒等 ✅ |
| 3 | PS 解码自测 | 35 / 0 | **35 / 0** | 恒等 ✅ |
| 4 | 夹具守卫自测 | 52 / 0 | **52 / 0** | 恒等 ✅ |
| 5 | GUI 跑批器自测 | 162 / 0 | **162 / 0** | 恒等 ✅（T-1 已办，计数不随四表成员数变化） |
| 6 | 回归判读自测 | 185 / 0 | **185 / 0** | 恒等 ✅ |
| 7 | 接力链闸门自测 | 46 / 46 | **46 / 46** | 恒等 ✅ |
| 8 | 接线核查 | `action=ok checks=12` | **`action=ok checks=12`** | 恒等 ✅ |
| 9 | 类型检查 | RC 0 | **RC 0** | 恒等 ✅ |
| 10 | 构建 | RC 0 | **RC 0** | 恒等 ✅ |
| 11 | MCP 工具数 | 27 | **27** | 恒等 ✅（`resources/mcp/host-server.mjs` 的 `name: 'ecclaw_*'` 计数 27） |
| 12 | 9223 端口残留 | 0 条 | **0 条** | 恒等 ✅（全程不碰） |
| 13 | 台账体检 doctor | `ok findings=0` | **`ok findings=0`**，exit 0 | 恒等 ✅（两笔 patch 前实测；收官后终态豁免按 C44 F3） |

**新增套件经跑批器实跑**：`phase189` = **39 PASS / 0 FAIL**（SELF 族）。
**未跑全量 L1**：本链不触发 L1 强制条件（不改 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` / `resources/mcp/**`）⇒ L1 基线仍是 C43 的 **110 / 3418 / 0 / 5**（`docs/relay/l1-baseline-c43.md`），未重测、未改写。

## 3. 写集与备份

**写集（台账 stage 4 原声明 8 项 + 本环扩展 1 项 = 9 项，D-18）**：

| 文件 | 动作 | 说明 |
|---|---|---|
| `tools/run-gui-suites.cjs` | 修改 | `SELF` 表追加 `'phase189'`（T-1） |
| `docs/relay/c46-gate-baseline.md` | 修改 | 第 5 行实测回填 + §三 T-1 关闭 + 新增 §六 环 4 复跑表 |
| `README.md` | 修改 | 目录行 188→189 / §5.194→§5.195；新增 §5.195；§8 首段新增 C46 当前状态 |
| `task.md` | 修改 | 追加第一百八十九阶段 |
| `docs/AGENT-RELAY.md` | 修改（**扩展项**） | 顶部一行偏差说明（D-1） |
| `docs/relay/stage-4-c46-inventory.md` | 新增 | 本文件 |
| `docs/relay/c46-stage4-append.json` | 新增 | 第一笔台账 patch |
| `docs/relay/c46-stage4-done.json` | 新增 | 第二笔台账 patch |
| `docs/relay/next-relay-prompt.txt` | 不改 | 已含 completionRule 与「then start the next link with」命令行；末环只标注「不执行」，不复制、不分配下一环 UUID（D-20） |

**备份清单**：既有原文件可经 git 恢复（工作树未 commit 属人工验收点）；仓内不落 `.bak`。环 1–3 的 sha256 基线见 `docs/relay/stage-{1,2,3}-c46-inventory.md`。`docs/relay.json` 两笔 patch 前的 sha256 = `041DFE5A7BF6C071CBDF6C0073BD48D04A25B24BF2B3D695A2949A97A1CA945B`（`-Action status` 实测）。

## 4. 台账收官（两笔 patch，均走闸门）

1. **第一笔** `docs/relay/c46-stage4-append.json`：`stage_done=4` + `stage_fields`（verdict / acceptance_criteria / write_set_manifest / backup_list / deviations / scope honesty / write_set 扩展为 9 项）+ `bump_current_stage` + `append_stage`（第 5 环占位**不追加**——末环不造下一环）+ `notes_append` + `ledger_docs_append`。
2. **第二笔** `docs/relay/c46-stage4-done.json`：`set_status=done` + `next_session_id=""`。
3. 链锁释放：`relay-lock.ps1 -Action release -SessionId d9dc7c8c-71a1-461b-a470-cfbd78b71120`。
4. **未起第 5 环**：末环 completionRule 保留在 `docs/relay/next-relay-prompt.txt` 并标注「不执行」，不分配下一环 UUID。终态口径：`current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）。

## 5. 偏离与诚实声明

| 编号 | 偏离 | 原因 | 处置 |
|---|---|---|---|
| **D-18** | 写集扩展 `docs/AGENT-RELAY.md`（8 → 9 项） | 计划 §6 第 5 项要求 C46 环 4 加一行偏差说明，但台账 stage 4 原写集未列该文件 | 顶部一行偏差说明（零语义改动）；写集扩展随第一笔 patch 的 `stage_fields.write_set` 登记 |
| **D-19** | T-1 复跑后跑批器自测仍 **162/0**（非 163） | 自测断言纯函数与 `--list` 契约，不断言四表成员数；登记 `phase189` 只改分类不触发新断言 | 按铁律 23 如实登记「基线值 162/0 + 变更来源：无（自测计数不随成员数变化）」；套件清单 110→111 已实测登记 |
| **D-20** | `docs/relay/next-relay-prompt.txt` 本环不改 | 该文件已含 completionRule、「then start the next link with」命令行与 LAST STAGE 子句；末环按 C38 先例保留并标注「不执行」即可 | 不复制、不分配下一环 UUID、不起下一环；接线核查 12/12 通过 |
| **D-21** | L1 基线未重测 | 本链零契约改动 ⇒ 不触发 L1 强制条件 | 沿用 C43 基线 110 / 3418 / 0 / 5；**不**把「111 / 3457」当实测值 |

### 5.1 未跑全量 L1（如实声明）

本链改的是新增文件 + 渲染层导航接入 + 套件侧，**不改** `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` / `resources/mcp/**` ⇒ **不触发 L1 强制条件**。环 3 / 环 4 均**未跑全量 L1**，本链不得读成「已跑全量且全绿」。

## 6. 交人工清单（链内零 git 写）

1. **逐文件点名 `git add`（禁 `-A` / `.`）**：`src/help/content.ts` · `src/views/Help.tsx` · `src/App.tsx` · `src/views/icons.tsx` · `tools/suites/phase189-e2e.cjs` · `tools/suites/phase76-e2e.cjs` · `tools/suites/phase95-e2e.cjs` · `tools/run-gui-suites.cjs` · `AGENTS.md` · `docs/AGENT-RELAY.md` · `docs/relay/c46-gate-baseline.md` · `docs/relay/stage-{1,2,3,4}-c46-inventory.md` · `docs/relay/c46-stage{1,2,3,4}-*.json` · `docs/relay/c46-baseline-untracked.txt` · `docs/plan-relay-next42.md` · `README.md` · `task.md`。
2. `git commit`（Conventional Commits）+ `git push`（含 C44 两笔 `e3329d4` / `e84b896` 若仍未推）。
3. 活台账 `docs/relay.json` **move** 腾位（move 不是 copy，否则下一链 `start-relay.ps1` exit 3）。
4. 上游 `agentask-relay` B45 commit + push（另一仓，本链无权写）。
5. 仓外仍在盘真实档引用清单：只登记不改（计划 §6 第 4 项）。
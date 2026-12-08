# C40 环 4 · 门禁全绿与收尾交接 —— 宿主写操作 click 四终态与事件落盘闭环取证

> 链 `relay-chain-20261208-110121` · 环 `relay-04of04`（**末环**）· 会话 `7ad2f548-c38c-4826-9689-78ff73f048e8` · 2026-12-08
> 基线 HEAD `f2e6fc4`（环间零提交）。前置产物：环 1 `stage-1-inventory.md`（取证裁定）· 环 2 `stage-2-inventory.md`（复核，零改动）· 环 3 `stage-3-inventory.md`（断言与回归）。
> 同名旧产物（C39）已**复制归档**为 `docs/relay/stage-4-c39-inventory.md`（sha256 `A2C425AF…865E8F`，原件归档后本文件覆盖）。
> **结论先行：TARGET 门禁逐条实跑全绿 —— capture `.ps1` 215/0（首跑 214/1 计时红，隔离复跑翻绿，见 §2）· `.cjs` 231/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `ok checks=12` · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP 27 · 9223 listeners 0 · 受影响套件 two-stage 复跑 10/0。本环产品码零改动，未起第 5 环。**

## 1. 门禁实测数字（本环真跑，逐条）

| # | 门禁 | 命令 | 实测 | 阈值 | 判定 |
|---|---|---|---|---|---|
| 1 | capture 编码自测 `.ps1` | `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | **215 / 0**（隔离复跑） | ≥215/0 | ✅（首跑见 §2） |
| 2 | capture 编码自测 `.cjs` | `node tools/relay-capture-encoding-selftest.cjs` | **231 / 0** | ≥231/0 | ✅ |
| 3 | fixture-guard 自测 | `node tools/fixture-guard.cjs --selftest` | **52 / 0** | 52/0 | ✅ |
| 4 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | **162 / 0** | ≥162/0 | ✅ |
| 5 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | **185 / 0** | 185/0 | ✅ |
| 6 | 链装置守卫自测 | `node tools/relay-chain-guard.cjs --selftest` | **46 / 46** | 46/46 | ✅ |
| 7 | 接线检查 | `node tools/relay-wiring-check.cjs` | **`action=ok checks=12`**（RC 0） | 12 | ✅ |
| 8 | 类型检查 | `pnpm typecheck` | **RC 0** | RC0 | ✅ |
| 9 | 构建 | `pnpm build` | **RC 0**（main/preload/renderer 三段 `✓ built`，无错误输出） | RC0 | ✅ |
| 10 | MCP 工具数 | `grep -c "name: '" resources/mcp/host-server.mjs` | **27**（环 1 另有运行时 `tools/list` 实测 = 27） | 恒 27 | ✅ |
| 11 | 9223 listeners | `netstat -ano` 过滤 `9223` + `LISTENING` | **0** | 0 | ✅ |
| 12 | 受影响套件复跑 | `node tools/run-gui-suites.cjs two-stage`（跑批日志 `C:/Temp/ecclaw-verify/runs/2026-12-08T04-22-44-543Z-951572/`） | **two-stage 10 / 0 / 0**；连带 `agent-two-stage 8 / 0 / 0`；ALL 18/0/0，RC 0 | two-stage PASS≥10、FAIL=0 | ✅ |
| 13 | `ps-decode` 自测 | — | **未跑** | 不在 TARGET 门禁行 | ➖ 如实标注 |

## 2. 首跑 1 红的根因与处置（如实登记，不藏首跑）

- 首跑 capture `.ps1` = **214/1**：唯一红点 `M1 - the timed out run really stopped before the driver finished :: ms=3058` ——
  M1 组的显式超时用例断言「超时截停在 driver 睡满之前」，本机当时**三路负载并发**（同窗跑 `.cjs` 231 组与 GUI 自测 162 组），
  进程 spawn 排队把截停实测时长顶过阈值 ⇒ 计时敏感红，**非产品/装置改动**（本环零产品码改动）。
- 佐证：同窗 `.cjs` 自测 **E1 内嵌**跑 PS 自测 ⇒ `PS 自测 FAIL 计数 = 0` 通过（隔离窗口下 PS 套件全绿）。
- 处置：**隔离复跑** ⇒ **215/0**。未改任何门禁脚本、阈值或白名单。

## 3. 本环写集与实际改动

| 文件 | 动作 | 说明 |
|---|---|---|
| `docs/relay/stage-4-inventory.md` | **覆盖写** | 本文件（C39 旧件保留在 `stage-4-c39-inventory.md`） |
| `docs/relay/stage-4-c39-inventory.md` | **新建** | 归档副本（复制不删原件） |
| `README.md` | 改 3 处 | 目录行 183→184（`§5.188`→`§5.189`）· 新增 `## 5.189` · §8 顶部新增「当前状态（2026-12-08 · C40）」 |
| `task.md` | 追加 | `## 第一百八十四阶段（2026-12-08 · 接力 C40 链 Stage 1–4 收官）` |
| `docs/relay/c40-stage4-append.json` | 新建 | 第一笔 patch：`append_stage`（id 4，pending）+ `sessions_append`（本环会话） |
| `docs/relay/c40-stage4-done.json` | 新建 | 第二笔 patch：`stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""` + notes + ledger_docs |

- **产品码零改动**（沿环 1/环 2 裁定：写集空）；`tools/suites/two-stage-e2e.cjs` 本环一字未动（环 3 diff = **129 insertions / 0 deletions**，复跑即证）。
- 台账 sha 与提交输出见 §4（两笔 patch 已提交，实证已回填）。

## 4. 台账与锁

- 闸门 `docs/relay/relay-ledger.ps1`，两笔 patch 均先 `-DryRun` 后 `-Action commit`（CAS sha 逐笔衔接），未手改台账一个字节。
- 实测提交输出（回填）：
  - 第一笔 `c40-stage4-append.json`：`LEDGER_COMMITED before=F7432DC1…8FCFD96C after=8AD9109B…6150FBF0 stages=3->4 sessions=3->4 notes=3->3 current_stage=4->4`
  - 第二笔 `c40-stage4-done.json`：`LEDGER_COMMITED before=8AD9109B…6150FBF0 after=CD7159F0…2BB065C2 stages=4->4 sessions=4->4 notes=3->4 current_stage=4->5`，附 `LEDGER_NEXT_SESSION_CLEARED before=7ad2f548… after=(empty)`、`LEDGER_SESSION_SKIPPED stage=4 reason=chain_not_running status=done`（done 终态下闸门按规则跳过 stage 4 的 session 戳记，台账 `sessions=4` 计数不受影响）。
- 终态（`-Action status` 实测）：`status=done` · `current_stage=5`（> `max_stages=4` = **完成信号，不是故障**）· `stages=1:done,2:done,3:done,4:done` · `blocked_on=[]` · `next_session_id` 已清空。
- 锁：本环 `renew`（12:14 / 12:22 心跳）→ 收尾 `release` ⇒ `LOCK_RELEASED`。
- **末环未起第 5 环、未跑 supervisor、未重写 prompt 正文、无 git 写。**
- **如实登记（链上偏差）**：环 3 的 done patch 文件 `c40-stage3-done.json` **未落盘**（仓内只有 `c40-stage3-append.json`），
  但台账本身实证环 3 已按闸门提交（stage 3 done + notes + sessions=3 + `next_session_id=7ad2f548…` 逐字段在账）⇒ 状态机一致，仅 patch 存档缺一件，人工 commit 清单不受影响。

## 5. 诚实清单（本链全链口径）

- **未跑全量 L1**（基线沿用 C23 = **3202 PASS / 0 FAIL / 4 SKIP**）⇒ **不得宣称无回归**。
- 环 1 裁定 **产品码零缺口**（工具/护栏/事件三面齐），链价值收口在**断言面**：环 3 只增 8 条/轮断言
  （四终态 + 落盘回放 + seq 一致 + fail-closed 半程），timeout 的 **10min 终态套件不实等**，由环 1 run2 实测背书（恰 600s + timeout 事件落盘 + 计数不变）。
- 环 3 批跑时 `agent-two-stage` 5 红（真 agent 子进程上游 TIMEOUT，非本链写集）；**本环复跑同套件 8/0 转绿**，佐证为环境红。
- 链内**零 git 写**：commit / push / 活台账 `docs/relay.json` move **全部是人工项**，本环未做。
- 零新增依赖 · MCP 恒 27 · 工具名与签名未动 · `docs/relay/*.ps1` / `AGENTS.md` / `CLAUDE.md` / `docs/relay/relay-runtime.json` / 画布面 / preload **一个字节未改**。
- 链前 5 个遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交也不删**。
- **9223 全程未碰**（批跑走 9238 自起路径）；**未跑真站套件 phase3s / phase3q**；受控页夹具只在 `C:/Temp/ecclaw-c40/`，**不进仓库**。
- 真实站点 click 闭环属本链**非目标**（留人工）。

## 6. 交人工项（本环只列不做）

1. `git add`（**逐文件点名，禁 `git add -A` / `git add .`**）+ `git commit` + `git push`。
2. 活台账 `docs/relay.json` **move** 到 `docs/relay/ledger-moved-2026-12-08-phase184c40chain.json`
   （**move 不是 copy**，否则下一链 `start-relay.ps1` 会 exit 3）。
3. 本链新增/修改的仓内文件清单（供人工点名）：
   `tools/suites/two-stage-e2e.cjs`（环 3 唯一产品侧改动，只增断言）·
   `docs/relay/stage-{1,2,3,4}-inventory.md` · `docs/relay/stage-{1,2,3,4}-c39-inventory.md` ·
   `docs/relay/c40-stage{1,2}-append.json` · `docs/relay/c40-stage{1,2}-done.json` ·
   `docs/relay/c40-stage3-append.json` · `docs/relay/c40-stage4-append.json` · `docs/relay/c40-stage4-done.json` ·
   `docs/plan-relay-next36.md` · `docs/relay.json`（move 前的终态）· `README.md` · `task.md`
   （`docs/relay/next-relay-prompt.txt` 被 `.gitignore` 排除，**不入 git**）。

## 7. 证据索引

- 环 1 探针与实测：`C:/Temp/ecclaw-c40/`（`fixture-server.mjs` · `probe.cjs`/`probe2.cjs` · `evidence.json` 8961B · `evidence2.json` 3439B · 独立 `userdata/`）
- 环 1 关键行：`resources/mcp/host-server.mjs:567`（ecclaw_click）· `electron/main/write-guard.ts:66/80/332/673/568/593/608/679` · `electron/main/host-events.ts:209` · `electron/main/host-bridge.ts:210`
- 环 3 日志：`C:/Temp/c40-r3-batch-allow.log` · `C:/Temp/c40-r3-deny.log`（deny 10/0 RC0）
- 环 4 批跑日志：`C:/Temp/ecclaw-verify/runs/2026-12-08T04-22-44-543Z-951572/`（gui-summary.txt：ALL 18/0/0）
- 计划文：`docs/plan-relay-next36.md` · 链台账本文件 + 环 1–3 `stage-{1,2,3}-inventory.md`

## QUOTA RULING（逐字随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

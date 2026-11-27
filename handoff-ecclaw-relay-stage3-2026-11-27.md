# handoff — ecclaw 接力链 Stage 3 完成，Stage 4 在跑（控制器视角）

日期：2026-11-27　基线 HEAD：`4662619`　分支 `main`（未 push）

## 1. 链条状态（台账 `docs/relay.json`）

`status=running`、`current_stage=4`、`max_stages=6`、stages 1/2/3 = `done`、`sessions=3`、`notes=15`、`next_session_id=f69c0d69-e1ba-4ff9-b67f-32ee8b127750`。

| 环 | 会话 | 状态 | 产物 |
|---|---|---|---|
| stage 1 | `133d8cc8` | done | `docs/relay/stage-1-l1-diff.md`（L1 run179 = 2976/4/3 采纳基线） |
| stage 2 | `9a405849`（本控制会话） | done | `docs/relay/stage-2-export-progress.md`（feat `60c97d1`） |
| stage 3 | `7d20641c` | done | `docs/relay/stage-3-psd-video-probe.md` + `crosscheck-…-c811803d.md`（`cd6a674`） |
| stage 4 | `f69c0d69` | **running** | 目标 `docs/relay/stage-4-*.md`（浏览器线候选探针与实施） |
| stage 5 / 6 | — | 未起 | 全量 L1 对拍 / 收尾 |

## 2. 控制器该做的事（本会话已做）

1. stage 2 收尾：台账两段式提交 → commit `3d1a192`、`24d0bc8`、`dbcb37e`；handoff `handoff-ecclaw-relay-stage2-2026-11-27.md`。
2. 重复派发仲裁：stage 3 派了两个同写集会话（`7d20641c` / `c811803d`）→ 锁先到先得归 `7d20641c`，副本 B 停手只交只读证据；台账记录 commit `98b342d`。
3. **stage 3 的收尾 `CreateSession`（relay-04of06）投递超时且没留下会话** → 链空转在 current_stage=4、锁仍挂已结束会话 → 控制器补派**唯一**一个 `relay-04of06` = `f69c0d69-e1ba-4ff9-b67f-32ee8b127750`（首次消息同样超时 → `SendSessionMessage` 唤醒，现 running，已消费简报）；`relay-lock.ps1 -Action adopt` 把锁转给它；台账写 `next_session_id` → commit `4662619`。

## 3. 控制器在新会话里的待办

- **收到「某环完成」通知后，先 `ListSessions` 核对下一环会话是否真的存在**（stage 3 的收尾派发就是静默失败的）；不存在就**由控制器自己派一次**，别让链空转、也别派两个。
- `CreateSession` 返回 `state=launched` 但会话报 `Timed out waiting for enqueue_session_message response` → **不要重试 CreateSession**（会造重复派发），改用 `SendSessionMessage` 唤醒已返回的 sessionId。
- 台账只经 `docs/relay/relay-ledger.ps1`：**两段式**（`append_stage` → 再 `stage_done` + `stage_fields` + `bump_current_stage` + `sessions_append` + `notes_append` + `ledger_docs_append`），每次先 `-DryRun`。
- 子会话 cwd 可能是 harness worktree（`.claude/worktrees/desktop-main-<sid>`）→ 所有写入与提交必须落主仓 `F:\soft\00selfmade\ecclaw`。
- 本地 `git add <精确文件>` + commit 允许；push / tag / stash / checkout / reset / clean 禁。

## 4. 下一环要盯的

- stage 4 = 浏览器线候选探针与实施（候选池 `memory/dabi_browser_line_reference.md` **会过期，先探针**）；最多探 3 条；证实则按现有浏览器线模式实现、断言并入既有 phase95/96 套件，**不新建套件文件**。
- 验收：探针铁证 + `pnpm typecheck`/`pnpm build` 绿 + 所动套件 0 FAIL。
- stage 5 才是全量 L1（run18x，对拍基线 2976/4/3：红套件 phase89 19/1、phase3r 29/2、phase4s 37/1）。
- stage 6 收尾：handoff + prompt（<30 行，只留指针）+ task/README + 台账 `status=done`。

## 5. 必读顺序

`docs/relay.json` → `docs/AGENT-RELAY.md` → `docs/RELAY-ADAPTATION.md`（§6/§9）→ `docs/plan-relay.md`（Stage 4/5/6）→ `docs/relay/stage-3-psd-video-probe.md` → `docs/relay/next-relay-prompt.txt`（当前 = stage 4 简报）

# handoff — ecclaw 接力链 Stage 4 完成，Stage 5（全量 L1 对拍）在跑

日期：2026-11-27　基线 HEAD：`3cc7914`　分支 `main`（未 push）

## 1. 链条状态（台账 `docs/relay.json`）

`status=running`、`current_stage=5`、`max_stages=6`、stages 1/2/3/4 = `done`、`sessions=4`、`notes=22`。
锁：`LIVE holder=c837bb02-fbdf-4759-8c49-42d1d3b6f4dc stage=5 prev_holder=f69c0d69`。

| 环 | 会话 | 状态 | 产物 / 提交 |
|---|---|---|---|
| stage 1 | `133d8cc8` | done | `docs/relay/stage-1-l1-diff.md`（L1 run179 = 2976/4/3 采纳基线） |
| stage 2 | `9a405849`（控制器） | done | `docs/relay/stage-2-export-progress.md`；feat `60c97d1` |
| stage 3 | `7d20641c` | done | `docs/relay/stage-3-psd-video-probe.md`（PSD/视频 = 不立项）+ 交叉核对；`cd6a674` |
| stage 4 | `f69c0d69` | done | `docs/relay/stage-4-browser-line-probe.md`；feat `4d38e0a`（垂直标签栏）、docs `bd4f9b6`、台账 `3cc7914` |
| stage 5 | `c837bb02` | **running** | 全量 L1 对拍 run18x |
| stage 6 | — | 未起 | 收尾与接力（最后一环） |

## 2. Stage 4 结论（第一百四十一阶段）

- 候选池 5 条**全证伪**：达笔 `other` 根右键（无 UI 可仿）／清理数据「已保存的密码」（无后端，不给假开关）／`browser-passwords-*`（明文密码，红线）／`browser-downloads-*`（phase122 已做）／`browser-history-*`（phase121 已做）；**标签分组**范围过大 → 留后续阶段。
- 本轮实施：**垂直标签栏**（对齐达笔 `browserTabPosition`）。3 个顶层扁平偏好键 `browserTabPosition` / `browserVerticalTabsCollapsed` / `browserVerticalTabsWidth`（160~400，缺省 220）；垂直态标签条贴左侧整列 + 收起/展开（aria-expanded）+ 宽度分隔条（role=separator，aria 160/400/now）；浏览器菜单项 `wb-menu-tab-position`、标签页右键项 `wb-tab-ctx-tab-position`（两分支都出）；「关闭右侧标签页」→ 垂直态改「关闭下方标签页」。
- 达笔铁证：`browser-ctx-menu-CJWIQ-ow.js`（`toggle-tab-position`）、`browser-popover-De8vLMx_.js`（`set-tab-position`）、`mermaid-GHXKKRXX-BVo0TXde.js`（`browserTabPosition === "vertical"` + 三个 `preferences.set` + `vertical-tabs-resizer` aria 160/400）。有意偏差：不做达笔 pinned 单独分段。
- 门禁：typecheck 0 错；build 退出 0；`phase95-e2e` **288 PASS / 0 FAIL / 1 SKIP**（17 条新断言并入既有套件，未新建套件文件）。
- 三条口径坑（已落 `docs/relay/stage-4-browser-line-probe.md`）：位置断言须相对 `.wb` 容器（栅格 48px）；右键菜单加项后**只改断言不回退产品**；右键前先 `ensureTabs(1)`。

## 3. 控制器待办

1. **收到「某环完成」通知后，先 `ListSessions` 核对下一环会话是否真的存在**（stage 3 的收尾 `CreateSession` 静默失败、链空转过一次）；不存在就由控制器**自己派一次**。
2. `CreateSession` 返回 `state=launched` 但会话报 `Timed out waiting for enqueue_session_message response` → **不要重试 CreateSession**（会造重复派发），改用 `SendSessionMessage` 唤醒已返回的 sessionId。
3. 台账只经 `docs/relay/relay-ledger.ps1`：**两段式**（`append_stage` → 再 `stage_done` + `stage_fields` + `bump_current_stage` + `sessions_append` + `notes_append` + `ledger_docs_append`），每次先 `-DryRun`。
4. 子会话 cwd 可能是 harness worktree（`.claude/worktrees/desktop-main-<sid>`）→ 写入与提交必须落主仓 `F:\soft\00selfmade\ecclaw`。
5. 本地 `git add <精确文件>` + commit 允许；push / tag / stash / checkout / reset / clean 禁。

## 4. 下一环要盯的

- stage 5 = 全量 L1 对拍 run18x：先确认 **8897/8898 mock 在监听**且**无同名 runner**（第二个实例必假红）；`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs` 后台跑，日志落 `C:\Temp\ecclaw-verify\`；与 run179（2976/4/3，红套件 phase89 19/1、phase3r 29/2、phase4s 37/1）逐套差分；新红点单跑复核后再定性，**不回退产品**。
- stage 6 = 收尾：`handoff-ecclaw-phase139+-final-*.md` + `prompt-*.md`（<30 行只留指针）+ task/README 一致 + 台账 `status=done`（或 blocked）。

## 5. 必读顺序

`docs/relay.json` → `docs/AGENT-RELAY.md` → `docs/RELAY-ADAPTATION.md`（§6/§9）→ `docs/plan-relay.md`（Stage 5/6）→ `docs/relay/stage-4-browser-line-probe.md` → `docs/relay/stage-1-l1-diff.md`（对拍格式）→ `docs/relay/next-relay-prompt.txt`（当前 = stage 5 简报）

# C37 环 4 · 收尾交接（末环 · 台账两笔 + 放锁 + 交人工）

> 链 `relay-chain-20261206-200108` · tag `1206-2001` · 环 `relay-04of04` · 会话 `c3a7f2d9-41b8-4e6b-9f52-7d0a8e1c6b34`
> 承接 `docs/relay/stage-1-inventory.md` / `stage-2-inventory.md` / `stage-3-inventory.md`（环 1–3 证据，authoritative）。
> 计划真源：`docs/plan-relay-next33.md` §2 环 4。末环**不起第 5 环**。

## 1. 结论（一句话）

C37「接线首验与固化」四环全部完成：真实 claude CLI 经 `tools/relay-supervisor.cjs` 首验成立（环 1/环 2 进程祖先链 + 锁 holder 双证），渲染逐字一致；**真实环 2 耗时 ≈951 s > 600 s 且链继续起环 3**（无 10 分钟腰斩的真实证据，未用模拟）；新只读工具 `tools/relay-wiring-check.cjs` 落地（`action=ok checks=12`）并覆盖 9/9 重装回归；门禁按环 3 实测记录；本环只做台账两笔、放锁、README/task.md 收尾与交人工清单，**链内零 git 写**。

## 2. C36 同名产物归档（先 copy 后覆盖）

- `docs/relay/stage-4-inventory.md`（C36 原件）→ `docs/relay/stage-4-c36-inventory.md`（副本）。
- 复制时两份 sha256 均为 `5E2D798EE4378E5E88AF927AE0A29690C213D4543215DEA2F0491EBFF0150F75`，21906 bytes，逐字相同；副本保留。
- 环 1–3 的 C36 归档（`stage-{1,2,3}-c36-inventory.md`）已由对应环完成，本环不重复。

## 3. 四环证据摘要

| 环 | 会话 | 结果 |
|---|---|---|
| 1 | `2586f14b-33d5-4a9b-a2f6-cfacec628d45` | 首验成立：`claude-sidecar(PID 1560500)` ← `pwsh relay-spawn.ps1(PID 1576764)` ← `node relay-supervisor.cjs(PID 1562884)`；锁 holder = 本环 id；descriptor→prompt 渲染 `MATCH=True MARKER_COUNT=1`；descriptor sha256 `7004EFBA…` 与 HEAD `98dccec` 逐字节一致；耗时 ≈355 s |
| 2 | `3ad34204-2cb0-46d3-95ca-5caea7136ae3` | 实施：`tools/relay-wiring-check.cjs` 16792 B / sha256 `85f73ef8…`（纯 ASCII · 无 BOM · CR=0 · 零新增依赖 · 只读）；两份自测只增断言（`.ps1` 208→215，`.cjs` 183→206）；AGENT-RELAY §10.9 +7 行、RELAY-ADAPTATION append-only §13；第二次祖先链取证 `sidecar 1564548 ← spawn 1576368 ← supervisor 1578100`；耗时 ≈951 s |
| 3 | `9b731921-0b7e-4585-9909-bb7b2751bb06` | 实测：真实仓 `WIRING_CHECK action=ok checks=12`；`C:/Temp` 假仓重装回归 **9/9**（裸驱动→`spawn_command_not_supervisor`、恢复→ok、注入 600000→`supervisor_timeout_regression`、prompt 缺失/改写→`prompt_command_missing`/`render_mismatch`、缺失/坏 JSON→对应码、用法→2）；门禁见 §5；`finished_at=20:40:25` |
| 4 | `c3a7f2d9-41b8-4e6b-9f52-7d0a8e1c6b34` | 本文件：台账两笔 + 放锁 + README §5.186/§8/目录行 + task.md 第一百八十一阶段；不起下一环 |

## 4. 默认无超时的行为证据（真实环，非模拟）

- 环 1：驱动起点 20:01:09 → `finished_at` 20:07:04，≈355 s（<600 s）。
- 环 2：驱动起点 20:08:58 → `finished_at` 20:24:49，**≈951 s（>600 s）**；环 3 随后照常启动并完成。
- ⇒ 「supervisor 默认无超时」由**真实链环**成立：若 10 分钟上限仍在，环 2 会在第 600 秒被杀且环 3 不会出现。未使用模拟驱动补证。
- 环 3 起点在环 2 `finished_at`（20:24:49）之后，`finished_at=20:40:25`，同量级（>600 s），进一步佐证。

## 5. 门禁（环 3 亲跑；本环不重跑全量）

| 套件/命令 | 结果 |
|---|---|
| `relay-capture-encoding-selftest.ps1` | **PASS 215 / FAIL 0** |
| `relay-capture-encoding-selftest.cjs` | **PASS 206 / FAIL 0** |
| `fixture-guard --selftest` | **52 / 0** |
| `run-gui-suites-selftest` | **PASS 162 / FAIL 0**（环 3 首跑 EEXIST 陈旧临时目录，重跑绿） |
| `regress-diff-selftest` | **185 / 0** |
| `relay-chain-guard --selftest` | **46/46** |
| `pnpm typecheck` / `pnpm build` | RC **0** / RC **0** |
| MCP 工具数 | **27** |
| 9223 listeners | **0** |
| `ps-decode-selftest` | **26 / 3**（3 红全在 `findPortOwnerDetail` 的 CIM owner 视图；环境性假红族；相关文件本轮零改动；**不以 35/0 上报**） |

## 6. 台账与锁（本环实测）

- 起点：`status=running` · `current_stage=4` · `max_stages=4` · `stages=1:done,2:done,3:done` · `sessions=3` · sha256 `060505EC3066EB04C75C364D67118E1FAFE6E3322BEB2731E48728637230E569`；锁 `LOCK_STATE state=LIVE holder=c3a7f2d9-…`（= 本环 `RELAY_SESSION_ID`）。
- 两笔 patch（均经 `docs/relay/relay-ledger.ps1` 闸门，先 `-DryRun` 后 `commit -ExpectSha256`）：
  1. `docs/relay/c37-stage4-append.json`：`append_stage`（id=4，pending）。
  2. `docs/relay/c37-stage4-done.json`：`stage_done=4` + `bump_current_stage=true` + `set_status=done` + `next_session_id=""`。
- 终态：`status=done` · `current_stage=5`（> `max_stages=4` = 完成信号，非故障）· `stages=1:done,2:done,3:done,4:done` · `sessions=4` · `blocked_on=[]` · `next_session_id` 已清空。
- 实测回显：patch 1 `060505EC… → 6E2170C6974921E7CF8713388AE5C482F7D54E5883B5CA6B23B35EA1381C01F4`；patch 2 `6E2170C6… → 4061DFC41172C4D42E57707DEA2D3A9FDF5196D68DCFD887EA9E345052AE9B4F`（`current_stage=4→5`、`sessions=3→4`，均 exit 0）。
- 锁：本环末 `relay-lock.ps1 -Action release -SessionId c3a7f2d9-…` ⇒ `LOCK_FREE`；**未起第 5 环**；`docs/relay/next-relay-prompt.txt` **未重写**。

## 7. 写集核对与未触碰项

- 本环写入：`docs/relay/stage-4-inventory.md` · `docs/relay/stage-4-c36-inventory.md` · `docs/relay/c37-stage4-append.json` · `docs/relay/c37-stage4-done.json` · `README.md`（§5.186 + §8 + 目录行 180→181）· `task.md`（第一百八十一阶段）· `docs/relay.json`（仅经闸门）。`docs/relay/next-relay-prompt.txt` 按末环配方不改。
- **未触碰一个字节**：`docs/relay/relay-runtime.json`（只验证）· `tools/relay-supervisor.cjs` · `tools/relay-lock-recover.cjs` · `docs/relay/*.ps1` · `AGENTS.md` · `CLAUDE.md` · 产品码；MCP 恒 27；零新增依赖；**本链零写集豁免**。
- 链前 5 个 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交也不删**；`C:/Temp/c37-*` 证据一律不删。

## 8. 诚实清单

- **未跑全量 L1**：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**；本链不宣称无回归。
- `ps-decode` 实测 **26/3**（非 35/0）：3 红为 CIM 环境性假红，未归因本链改动，未修（`.ps1` 禁改）。
- 首验证据是**进程祖先链 + 锁 holder** 双证；激活侧 supervisor stdout 日志为空属 `spawnSync` 语义（驱动返回后才转发），不作为失败。
- **链内零 git 写**（commit / push / tag / stash / checkout 均属人工验收点）；未起第二条链；未占真锁之外的任何锁；9223 / 8898 未碰；未改门禁阈值与白名单。
- 看门狗路径仍走**裸驱动**（`relay-watch.ps1` 属禁改）⇒ supervisor 不覆盖看门狗。

## 9. 交人工（本环只列不做）

1. **git commit**（逐文件点名，**禁 `git add -A` / `git add .`**）：
   - 修改：`README.md` · `task.md` · `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/stage-{1,2,3,4}-inventory.md` · `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs`
   - 新增：`docs/plan-relay-next33.md` · `docs/relay.json` · `docs/relay/c37-stage{1,2,3,4}-{append,done}.json` · `docs/relay/stage-{1,2,3,4}-c36-inventory.md` · `tools/relay-wiring-check.cjs`
   - 建议拆两笔：`feat(relay): 接线首验与固化（第一百八十一阶段 · C37 链 Stage 1–4）` + `docs(relay): C37 链收官（第一百八十一阶段）`。
2. **push**：**未获用户授权**，等明示；推完核对 `git rev-parse HEAD origin/main` 逐字相同。
3. **活台账 move 腾位**（move，不是 copy，否则下一链 `start-relay` exit 3）：`docs/relay.json` → `docs/relay/ledger-moved-2026-12-06-phase181c37chain.json`。

## 10. QUOTA RULING（逐字，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
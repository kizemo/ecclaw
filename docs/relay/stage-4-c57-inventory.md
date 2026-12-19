# C57 环 4 · 验证与收尾（Y4，本链最后一环）

> 链：`relay-chain-20261219-172350` · 链标 `[1219-1723]` · 环 4/4（stage 4 verification and closeout）
> 台账校验：`docs/relay.json` `status=running` · `current_stage=4` == 本环 · `max_stages=4` ✅
> 写集：本文件 + 台账 patch（经闸门 `docs/relay/relay-ledger.ps1`）。**零产品代码改动 · 零 git 写 · 零文件删除 · 零新增依赖 · 未杀任何进程**。

---

## §0 结论摘要

1. **Y4 成立**：门禁四表 + wiring 全绿；全量 L1 **112 套 / 断言总数 3514 / SKIP 5**，**非额度型红 = 0**（10 红全为 `aliyun-maas/qwen3.8-max` 月度额度 429）；`pnpm typecheck` RC=0 · `pnpm build` RC=0；宿主 MCP 工具数 **27**。
2. **L1 断言总数 3512 → 3514（+2）** = 环 3 在 `event-summary-e2e.cjs` 新增的 2 条断言，实测本套件 **PASS=24 FAIL=0**（旧 22/0）⇒ 新基线与环 3 登记一致；套件数 112 不变、SKIP 5 不变。
3. **环 2 噪音治本在全量 L1 实测生效**：本轮跑批器 stdout 中 `没有找到进程` 匹配行 **0 次**（C56 环 4 同为全量 L1 时出现过 1 行）⇒ 跑批器回收语义不变（夹具 8897/8898 正常回收、端口释放）。
4. **phase106 仍 15/0**（C56 治本保持）；本轮红套件数 2，与 C56 一致（同一对额度型套件）。
5. 链尾取样：8897/8898/9233/9243/9223/9231/9238/9245/9246/9247 LISTEN 全 **0** · electron main = **0** · 真实夹具进程 = **0** · inflight-check stage 4 = **none**（本环 attempt 已闭合为 finished）· 锁待 release。
6. 收尾口径：`current_stage` 4 → **5 > max_stages 4** = 完成信号（不是故障）⇒ `status=done`、`next_session_id=""`。本环为末环：**不复制 prompt、不起下一环、不分配新 uuid**；`docs/relay/next-relay-prompt.txt` 保持环 3 原样（wiring 仍 `action=ok checks=12`）。

---

## §1 本环动作清单（时间序）

| # | 动作 | 实测 |
|---|---|---|
| 1 | 台账/锁前置 | `relay-ledger.ps1 -Action status` → `status=running current_stage=4 max_stages=4 stages=3`；`relay-lock.ps1 -Action renew` → `LOCK_RENEWED holder=7f3e9a24… ttl_s=5400` |
| 2 | 跑批前置探针 | 8897/8898/9233/9243/9223/9231/9238/9245/9246/9247 LISTEN 全 0 · electron=0 · 夹具进程=0 · MCP 工具计数 27 |
| 3 | **全量 L1（1 轮）** | `node tools/run-gui-suites.cjs`（后台）→ 跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-19T09-39-25-216Z-40780` · 跑批器退出码 **1**（口径：有红，预期值） |
| 4 | 门禁四表 + wiring | 见 §3（全量 L1 **结束后**依次单独跑，未并发） |
| 5 | 跑批装置族三表 | 见 §3 |
| 6 | `pnpm typecheck` / `pnpm build` | 见 §3 |
| 7 | 链尾取样 + attempt 闭合 | 见 §4 |
| 8 | 台账两笔 patch + 放锁 | `append_stage` 一笔 → `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""` + `notes_append` + `ledger_docs_append` 一笔 → `relay-lock.ps1 -Action release` |

---

## §2 全量 L1 结果（对照 C56 基线）

| 判据 | 基线（C56） | 本环实测 | 结论 |
|---|---|---|---|
| 套件数 | 112 | **112**（`gui-summary.txt` 中 `PASS=` 行 112 条） | 等值 |
| 断言总数 | 3512 | **3514**（3499 PASS + 10 FAIL + 5 SKIP） | **+2（环 3 登记增量）** |
| SKIP | 5 | **5** | 等值 |
| 结构判据 | ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 | **0 / 0 / 0 / 0** | 等值 |
| 有红套件数 | 2 | **2** | 等值 |
| PASS / FAIL | 3497 / 10 | **3499 / 10** | PASS +2（同断言转绿口径：新增 2 条 PASS） |

尾行（逐字）：
```
=== ZERO: 0 个零断言套件 ===
=== 缺段: 0 个套件阶段未跑全 ===
=== 豁免: 0 个套件 rc≠0 但不计红 ===
=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===

=== ALL: 3499 PASS / 10 FAIL / 5 SKIP（2 个套件有红）===
```

### 2.1 10 条红逐条归因 ⇒ 非额度型红 = 0

| 套件 | PASS/FAIL | 失败断言（同 C56） | 归因 |
|---|---|---|---|
| `agent-guard-e2e.cjs` | 2 / 5 | 确认卡片出现 · 卡片文案 · 「允许」被点到 · agent 子进程正常退出 · 页面真被点了 | 额度型 429 |
| `agent-two-stage-e2e.cjs` | 3 / 5 | 同上五条 | 额度型 429 |

日志原文（两套件 log 均含 `status=429` · `model=qwen3.8-max` · `provider=aliyun-maas` · `token-plan 1-month quota has been exhausted` · 重置 `12-26 16:00:00 UTC` = **2026-12-27 00:00 +08:00**）⇒ 10 红 100% 为额度型，**非额度型红 = 0**。

### 2.2 本链改动在 L1 中的直接验证

- **环 2（taskkill stdio）**：跑批器 stdout 输出文件中 `没有找到进程` 匹配 **0 行**；跑批结束回收
  `自带实例回收 端口=9238：pid=99292 / 207564 · 杀掉=无 · 仍存活=否`、`夹具回收 8897/8898：action=reclaimed` ⇒ 回收语义不变。
- **环 3（host-events 指纹快路径）**：`event-summary-e2e.cjs: PASS=24 FAIL=0 SKIP=0`（旧 22/0，新增 2 条索引路径断言在真实 L1 中通过）。
- **无新增红套件**；环 1 只读零改动、环 4 零产品改动。

---

## §3 门禁四表 + 装置族 + typecheck / build + MCP

| 表 | 命令 | 实测 | 与基线 |
|---|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | **PASS 46 / 46** rc=0 | 等值 |
| capture (.cjs) | `node tools/relay-capture-encoding-selftest.cjs` | **237 / 0** rc=0 | 等值 |
| capture (.ps1) | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **215 / 0** rc=0 | 等值（与 L1 串行，未并发） |
| ps-decode | `node tools/ps-decode-selftest.cjs` | **35 / 0** rc=0 | 等值 |
| wiring | `node tools/relay-wiring-check.cjs` | **`WIRING_CHECK action=ok checks=12`** rc=0 | 等值 |
| fixture-guard | `node tools/fixture-guard.cjs --selftest` | **52 / 0** rc=0 | 等值 |
| run-gui-suites-selftest | `node tools/run-gui-suites-selftest.cjs` | **183 / 0** rc=0 | 新基线（173→183，环 2） |
| regress-diff | `node tools/regress-diff-selftest.cjs` | **185 / 0** rc=0 | 等值 |
| typecheck | `pnpm typecheck` | **RC=0** | 等值 |
| build | `pnpm build` | **RC=0**（`✓ built in 894ms`） | 等值 |
| 宿主 MCP 工具数 | `resources/mcp/host-server.mjs` 内 `name: '…'` 计数 | **27** | 未变（铁律守住） |

### 3.1 本链新增/改动断言逐条登记（新基线 + 增量理由）

| # | 载体 | 旧基线 | 新基线 | 增量 | 增量理由 | 登记环 |
|---|---|---|---|---|---|---|
| 1 | `tools/run-gui-suites-selftest.cjs` · T21 组 | 173 PASS | **183 PASS** | +10 | Y2：源码级防回归（两处 taskkill 显式 stdio ignore）+ 行为级 stderr 0 字节 + 登记表摘除 + `/T` 树终止语义不变 | 环 2 |
| 2 | `tools/suites/event-summary-e2e.cjs`（L1 套件） | 22 PASS | **24 PASS** | +2 | Y3：索引快路径 vs 全盘扫描汇总逐字段等值 · 二次调用结果一致 | 环 3（环 4 全量复核） |
| 3 | 全量 L1 基线 | 112 套 / 3512 断言 / SKIP 5 | **112 套 / 3514 断言 / SKIP 5** | +2（即上表 #2） | 套件数、SKIP 不变；非额度型红=0 | 环 4 复核 |
| 4 | 门禁四表 / fixture-guard / regress-diff | 46/237/215/35 · 52 · 185 | 等值 | 0 | 本链未改门禁断言与文件 | 环 4 复核 |
| 5 | 产品侧零依赖自测（不并入 L1） | site-match 67 · taobao-package 47 | 未改（环 3 未触） | 0 | 本链未改平台包 | — |

---

## §4 链尾取样（全部在 L1 与门禁结束后取样）

| 判据 | 实测 | 结论 |
|---|---|---|
| 8897 / 8898 / 9233 / 9243 / 9223 / 9231 / 9238 / 9245 / 9246 / 9247 LISTEN | **全 0** | 通过 |
| electron main | **0** | 通过 |
| 真实夹具进程（node 命令行含 fixture / run-gui-suites） | **0** | 通过 |
| inflight | `inflight-record -State finished` → `SPAWN_INFLIGHT_RECORDED attempt=a-20261219-173824-fd99fd12 stage=4 state=finished`；`inflight-check -Stage 4` → `SPAWN_INFLIGHT none stage=4` | 通过（已闭合） |
| claude-sidecar | 桌面树（父 `Claude Code Haha.exe` 299420 / sidecar 299424）：299424 server · 300740 adapters · 311028/134376/317960 cli（桌面会话）——**只登记不杀**；无头链侧车（父 `pwsh.exe`）：117176（环1）· 188680（环2）· 249108（环3）· 300972（本环，已 finished） | 如登记；均未杀 |
| 协议文件字节 | `git status --porcelain -- docs/AGENT-RELAY.md docs/RELAY-ADAPTATION.md docs/relay/*.ps1` → **0 行改动** | 通过 |
| 锁 | 本环持有期间 `LOCK_STATE state=LIVE holder=7f3e9a24… ttl_s=5400`；收尾 `-Action release` → LOCK_FREE | 通过 |

---

## §5 收尾裁决与写集纪律

- `current_stage` 4 → 5（`bump_current_stage`）= 完成信号；四环全 done、`blocked_on` 无未结项 ⇒ `status=done`；`next_session_id=""`（末环无下一环，清指针防 `DANGLING next_session_id`）。
- 末环 LAST STAGE 子句：**不复制 prompt、不起下一环、不跑 supervisor 起环命令**；`docs/relay/next-relay-prompt.txt` 保持环 3 收尾版（含 `then start the next link with:` 标记，wiring `action=ok checks=12`）。
- 本环写入：`docs/relay/stage-4-c57-inventory.md`（本文件）· `docs/relay/c57-stage4-a.json`（append_stage）· `docs/relay/c57-stage4-b.json`（stage_done+bump+done+清指针+notes+ledger_docs）· 台账由闸门写；跑批/门禁输出落 `C:\Temp\ecclaw-verify\`。
- 零 git 写（commit/push 属人工验收点，未执行）；零文件删除；零新增依赖；本环零产品代码改动；未杀任何进程。

---

## §6 遗留人工项 / 链外开放项

1. **字面「0 FAIL」未翻**：10 条额度型红（`aliyun-maas/qwen3.8-max` 月度额度，重置 **2026-12-27 00:00 +08:00**）⇒ 额度窗重置后复跑全量 L1 翻字面判词（链外人工项，沿用 C53–C56）。
2. **git commit / push**：本链四环改动未提交（`electron/main/host-events.ts` · `tools/fixture-guard.cjs` · `tools/lib/launch-sandbox-instance.cjs` · `tools/run-gui-suites-selftest.cjs` · `tools/suites/event-summary-e2e.cjs` · `docs/relay/stage-{1..4}-c57-inventory.md` · `docs/relay/c57-*.json` · `docs/relay.json`）；禁 `git add -A`，不夹带链前既有物（`README.md` / `task.md` / `launch-ecclaw.vbs` / `resources/mcp/canvas-server.mjs` / `src/logo_ec.psd` / c52/c53 历史 untracked）。
3. **起链位腾位**：`docs/relay.json` 仍为活台账（`status=done`），下一条链开工前须 move 归档（形如 `docs/relay/ledger-moved-2026-12-19-phase198c57chain.json`），否则启动器 exit 3。
4. **链自有 headless sidecar 残留观察**：环 1–3 无头侧车（117176 / 188680 / 249108）在本环取样时仍驻留（父 `pwsh` 已非活跃），不持有锁、不占端口、不是夹具 ⇒ 登记为观察项（末环按纪律未杀，留人工/驱动侧收卷判定）。
5. **工具调用预算**：本环全流程 ≤40 次工具调用（预算 40）⇒ 收敛。

---

## §7 证据路径

| 证据 | 路径 |
|---|---|
| L1 跑批目录 | `C:/Temp/ecclaw-verify/runs/2026-12-19T09-39-25-216Z-40780/`（`gui-summary.txt` + 逐套件 `gui-*.log`） |
| L1 跑批器控制台输出 | `C:/Users/Duanyi/AppData/Local/Temp/claude/F--soft-00selfmade-ecclaw/7f3e9a24-c1b8-4d62-9a0e-5b2f6c8d1e47/tasks/b57xao07k.output` |
| 额度型 429 原文 | 跑批目录内 `gui-agent-guard-e2e.log` / `gui-agent-two-stage-e2e.log` |
| 台账 patch | `docs/relay/c57-stage4-a.json` · `docs/relay/c57-stage4-b.json` |
| 上游产物 | `docs/relay/stage-1-c57-inventory.md` · `stage-2-c57-inventory.md` · `stage-3-c57-inventory.md` |

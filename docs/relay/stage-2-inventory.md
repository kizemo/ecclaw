# Stage 2 · C13 实施（8 套件输出统一 + 跑批器兜底）[1130-2110]

> 链：`relay-chain-20261130-211002` · link `relay-02of04` · 会话 `00054ee4-f9fe-4464-a0bf-5b37c8275057`
> 目标句：C13 = 回归计数口径修复：让全部 107 套件的 PASS/FAIL/SKIP 都能被跑批器记账，消除「套件全炸但账面全绿」的静默失败面。
> 写集：Stage 1 §5 写死的 9 个文件；产品码（`electron/` `src/` `resources/`）零改动；`tools/regress-diff.cjs` 未改。
> 本环**未执行任何 git 写操作**（commit / push / tag / stash / checkout 均无）。

---

## 0. 本环执行背景（如实记录）

- 上一环（stage 2 首试，会话 `f5b9c89e-52c6-4c09-808e-bdf857d4f1d3`）于 **21:57 被 429 打死**
  （`relay-spawn-output/f5b9c89e-….txt`：`API Error: 429 已达到 Token Plan 用量上限`），
  死亡前已完成 9 文件实现、`pnpm typecheck`、两轮 8 套件实测，**未写本产物、未回写台账**。
- 本环由驱动在同一链内以新会话 id 续起（夜间回退模型 `deepseek-v4.1-flash-1017`），
  **继承工作树中的实现**，逐文件复核后**用最终代码重跑全部 8 套件**，产出本环证据。
- 未回退、未放宽上一环的任何改动；产品码仍未动（`git status` 中无 `electron/` `src/` `resources/` 变更）。

## 1. 实施清单（9 文件，逐文件）

| # | 文件 | 实施内容 | 断言定义数（改前→改后） |
|---|---|---|---|
| 1 | `tools/suites/agent-guard-e2e.cjs` | 保留整块 JSON 诊断，追加 `record()` 7 条 `[*] PASS/FAIL`；退出码由恒 0 改为 `nFail?1:0` | 0 → 7 |
| 2 | `tools/suites/agent-two-stage-e2e.cjs` | 同上 + 第 8 条 `mcpErrorCount===0`；退出码同上 | 0 → 8 |
| 3 | `tools/suites/login-state-e2e.cjs` | 合成断言拆为 2 条 `[*]`（`hasCookie` / `hasPartition`），保留 `[1][2][3]` 诊断与「断言整体通过」行；`phase` 由跑批器传入 | 1 合成 → 2 |
| 4 | `tools/suites/phase4v-e2e.cjs` | `record()` 原文 `PASS:/FAIL:` 保留，追加等价 `[*]` 行 + 收尾「断言合计」 | 17 → 17（口径可计） |
| 5 | `tools/suites/poll-subscribe-e2e.cjs` | 7 条合成判定逐条 `record()`，保留 `[0]..[7]` 诊断 | 7 → 7（口径可计） |
| 6 | `tools/suites/scope-e2e.cjs` | `record()` 已合规；新增 **phase 缺失/非法 ⇒ `[*] FAIL` + exit 1**，禁止再报「整体通过 = true（0/0）」；保留 15 条判据 | 15 → 15（首次真正执行） |
| 7 | `tools/suites/two-stage-e2e.cjs` | 2 条断言逐条 `[*]`，保留 `[1]..[4]` 诊断 | 2 → 2（口径可计） |
| 8 | `tools/suites/whitelist-e2e.cjs` | 5 条断言逐条 `[*]`，保留 `[0]..[7]` 诊断 | 5 → 5（口径可计） |
| 9 | `tools/run-gui-suites.cjs` | ① 计数/`bad` 口径按 Stage 1 §4；② summary 逐套 + ZERO/缺段/豁免/SKIP_HEAVY 单列；③ `REAL_PHASE_PLANS`（scope p1→p2→p3、login-state set→check）+ 段间重启（仅自起实例）+ `waitBridgeRefreshed`；④ 退出码按 §4.5；⑤ 套件间白名单隔离（见 §4 偏离 A） | — |

**未改**：`SELF` / `ISOLATED` / `REAL` 三张表归属、单套 10 分钟上限、跑批互斥锁语义、`tools/regress-diff.cjs`、产品码、其它 99 套。

## 2. 断言强度审计（零放宽）

- **定义数**：Stage 1 审计锚点 `63 = 7+8+2+17+7+15(6+4+5)+2+5`，未新增第 64 种断言。
  `agent-guard` 的 7 条与 `agent-two-stage` 的 8 条是 Stage 1 §3.5 明确授权的唯一新增，
  判据全部取自 `out.*` 已采集字段，不新增观测点/环境依赖。
- **执行数 = 65**：`login-state` 由跑批器接线后 `set`/`check` 两段各执行 2 条（2×2=4），
  其余定义与执行一一对应 ⇒ 65 = 63 − 2 + 4。**此为定义数/执行数的偏离登记**：
  Stage 3 换算须按 **63 定义**对账、按 **65 执行**记账；不是充数，是 Stage 1 §3.4 接线后的必然结果。
- 原有诊断文案：8 个套件全部保留（JSON blob、`[n]` 行、`PASS:/FAIL:` 原文、收尾汇总行）——只追加，不删改。
- 退出码收紧点仅 2 处且均为 Stage 1 授权：两个零断言套件改为 `nFail?1:0`；
  `scope` 的 phase 缺失改为显式失败。其余套件的 `ok/rc` 判据逐字未动。

## 3. 跑批器兜底（按 Stage 1 §4 落地）

- **RED** = `FAIL>0`，或 `rc≠0` 且未被豁免；`FAIL=0` 的 `rc≠0` 在 summary 行尾加 `RC_FAIL=1` 并计入 `bad`。
- **EXEMPT**（单列、不计红、不隐身）：`ENOENT` 且路径在 `<repo>/tools/fixtures/` 之外 ⇒ `ENV_MISS`；
  首条错误含 `CDP 主应用目标未就绪` ⇒ `MULTI_INSTANCE_FAKE_RED`。本环 8 套实测无豁免项。
- **ZERO** = `PASS=0 && FAIL=0 && rc=0` ⇒ 单列，不绿不红；本环 `ZERO=0`。
- **缺段**：复用用户 9223 时只跑首段，其余行尾 `phases_skipped=… reason=reused_user_instance` 并入缺段清单；
  本环自起 9238 实例，`缺段=0`。
- **SKIP** 独立计数、永不算红；`SKIP_HEAVY`（SKIP≥PASS 且 PASS≥1）单列提示；本环 `SKIP=0`。
- **summary 逐套可见**：每套一行（多段合并相加，`phases=` 标行尾）；文件尾部四段统计行以两空格缩进，
  不被差分器 `^(\S+): PASS=` 误当成套件。整体 `bad>0 ⇒ exit 1`，否则 0。

## 4. 偏离与风险登记（Stage 3 必须带着走）

- **A. 套件间白名单隔离（Stage 1 §5 未列、属写集内新增行为）**：
  REAL 套件跑前快照 `%APPDATA%/ecclaw/ecclaw-settings.json` 的 `hostWriteGuardAllowlist`，跑完还原。
  真因：`scope` p2/p3 会落盘 `127.0.0.1/localhost` persistent 条目 ⇒ 后续 `two-stage/whitelist`
  根本不弹卡而假红（首轮 two-stage 0/2，隔离后本轮 2/0）。只动这一个键，套件内部阶段之间不还原。
  **判定**：属「让逐套对拍可信」的跑批器级必要隔离，非产品码、非断言放宽；若 Stage 3 认为越界可整段回退，
  但回退后 two-stage/whitelist 的红必须按「跨套件污染」归因而非产品缺陷。
- **B. 63 定义 / 65 执行**（§2）：Stage 3 换算表必须显式说明 +2 来自 login-state 双段执行。
- **C. `two-stage` deny 段仍未接线**（Stage 1 §7 风险 3）：本链不修，登记下一链候选。
- **D. `regress-diff.cjs` 日志名不一致未修**：Stage 3 差分必须 `--logs` 指向实际日志目录；登记下一链候选 ②。
- **E. agent 两套依赖真实 LLM + MCP 点击**：本轮全绿（7/0、8/0），Stage 3 全量仍可能因模型行为转红，须归因不回退。

## 5. 验证证据（可复跑）

- **typecheck**：`pnpm typecheck` 通过（上一环 21:34 执行，输出仅命令回显无错误行：`C:/Temp/ecclaw-verify/c13-typecheck.txt`）。
- **build**：`pnpm build`（`electron-vite build`）**rc=0**（本环执行，`C:/Temp/ecclaw-verify/c13-stage2-build.log`）。
- **8 套件全量重跑（最终代码）**：
  `node tools/run-gui-suites.cjs agent-guard agent-two-stage login-state phase4v poll-subscribe scope two-stage whitelist`
  输出 `C:/Temp/ecclaw-verify/c13-stage2-8suites-final.txt`，逐套 summary：

```
agent-guard-e2e.cjs: PASS=7 FAIL=0
agent-two-stage-e2e.cjs: PASS=8 FAIL=0
login-state-e2e.cjs [set]: PASS=2 FAIL=0
login-state-e2e.cjs [check]: PASS=2 FAIL=0
login-state-e2e.cjs: PASS=4 FAIL=0 phases=set,check
phase4v-e2e.cjs: PASS=17 FAIL=0
poll-subscribe-e2e.cjs: PASS=5 FAIL=2 rc=1 class=FAIL
scope-e2e.cjs: PASS=15 FAIL=0 phases=p1,p2,p3
two-stage-e2e.cjs: PASS=2 FAIL=0
whitelist-e2e.cjs: PASS=1 FAIL=4 rc=1 class=FAIL
=== ZERO: 0 个零断言套件 ===
=== 缺段: 0 个套件阶段未跑全 ===
=== 豁免: 0 个套件 rc≠0 但不计红 ===
=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===
=== ALL: 59 PASS / 6 FAIL / 0 SKIP（2 个套件有红）===
```

- 结论：**有绿会计数**（7/8/4/17/15/2 入账）、**有红会变红**（poll-subscribe、whitelist 计入 `bad` 且 rc=1）、
  **零断言不再藏绿**（ZERO=0，scope 的 15 条真正执行）。
- `SKIP=0` 本轮无跳过；`two-stage` 由首轮 0/2 转为 2/0（隔离生效）。

## 6. 红套件现状（Stage 3 逐条归因，不在本环结案）

- **poll-subscribe（5 PASS / 2 FAIL，rc=1）**：`next_event#1` 拿到 `kind=page`（非 `observe`）；
  界面事件流未出现 `observe`。与 run190 同族（当时 3 红，本轮 2 红，`okStop` 已转绿）。
  **首条事件是 page 不是 observe** 稳定复现，Stage 3 判定是产品语义（watch 未过滤 open 事件）还是断言脆弱。
- **whitelist（1 PASS / 4 FAIL，rc=1）**：`[2] 票据终态 = undefined`、`hostWriteGuardAllowlist = []`、
  二次点击仍 `pending`、计数 105→105。首条 `pending+approvalId` 转绿；后 4 条与 run190 同族，
  **看门狗/票据终态**问题。
- 归因纪律：真 bug / 断言脆弱 / 多实例假红 / 缺夹具；**不回退产品迁就旧断言**。

## 7. L1 基线口径预期（Stage 3 换算）

- run190 = 107 套 / 3206 PASS / 0 FAIL / 5 SKIP。
- 新口径 = 3206 + **63 定义**（执行 65）− 这 63/65 中的失败条数。
- 本环 8 套实测：**59 PASS / 6 FAIL**（执行 65）。若 Stage 3 维持此态：
  预期合计 ≈ **3265 PASS / 6 FAIL / 5 SKIP**；两套红若确认为真产品缺陷，不得为凑绿回退断言。
- 8 套不再 `PASS=0 FAIL=0` ⇒ `regress-diff.cjs` 对它们的「计数漏计」告警消失 = **修复证据，不是回归**。
- `phase64/65/66` 的 `rc=1` 将归 `ENV_MISS`（仓外夹具），单列不计红；Stage 3 逐套结案。
- `phase96` 在线半条断言：Stage 3 只如实记录，不解决。

## 8. 下一环（stage 3）交接

- 先起夹具 8897/8898（本环实测已在听，PID 217420 / 206492）；全量 L1 期间**禁第二个 ecclaw 实例**，
  跑批器自起 9238 沙箱实例，绝不碰用户 9223。
- 全量 L1 20–30 分钟 ⇒ 跑批期间用**同一 session id** 定期 `relay-lock.ps1 -Action renew`（TTL 1800s）。
- 差分命令必须带 `--logs C:/Temp/ecclaw-verify`（或本次实际日志目录）；差分器命名约定本链不修。
- Stage 3 必交：99 套逐字一致表、8 套换算表（63 定义 / 65 执行）、原 rc=1 套件逐条结案、
  新 L1 基线数字、`phase96` 现状、两套红归因。

## 9. 工作树与未执行的 git 写操作

- 本链修改（未 commit）：`tools/run-gui-suites.cjs` + 8 个套件（见 §1）、本文件、`task.md`（stage 2 小节）、
  `docs/relay/stage-1-inventory.md`（stage 1 交付）、`docs/relay/patch-*.json`、`docs/relay/next-relay-prompt.txt`。
- **本环无 commit / push / tag / stash / checkout**；人工验收点留给用户。
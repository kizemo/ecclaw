# 计划 · C15 跑批器日志命名统一 + 计数口径统一（根治 0/0 套件「真失败会静默」）

> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。
> 起链由人在本项目会话内执行（命令见 §起链）。

## 目标确认（B33）

- 2026-12-01 13:2x 在本项目会话内发起 B33 单轮确认（`AskUserQuestion` 一轮，三问合并：push / C15 选题 / 起链时机）。
- **用户亲答**：push=「是，现在 push」；C15 选题=「**确认候选①**（跑批器日志命名统一 + 计数口径统一，`tools/run-gui-suites.cjs`）」；起链时机=「现在就起」（已知 MiniMax 配额 15:00 才重置、首环可能 429 秒死，用户仍选立即起链 ⇒ 起环失败按恢复三步补救，不改选题）。
- 候选来源：C14 链收尾总账 `docs/relay/stage-4-inventory.md` §5（下一链候选排序）：
  ① 跑批器日志命名统一 + 计数口径统一 · ② 差分器加同轮校验/提示（F1）· ③ phase3r 2000 上限口径 ·
  ④ whitelist 看门狗/票据终态 · ⑤ poll-subscribe watch 过滤与排空 · ⑥ C12 留项。
- 选 ① 的理由（C14 stage 3 F3 / stage 4 §4）：**漏计根因在跑批器计数口径，差分器只能治标**；
  8 个 `PASS=0 FAIL=0` 套件「真失败会静默」是当前最大风险面。
- 确认后目标句：**C15 = 跑批器日志命名统一 + 计数口径统一：让 `tools/run-gui-suites.cjs` 对每个套件
  稳定产出可信的 PASS/FAIL/SKIP 计数（含 rc 异常路径），消除「摘要 0/0 ⇒ 真失败静默」面；日志命名
  维持既有 `gui-<suite>.log` 约定不破坏既有消费者（是否需命名改动由 stage 1 取证裁定，默认不改）；
  带自测与实测对拍后收尾。**
- 依据：`docs/relay/stage-4-inventory.md` §4/§5、`handoff-ecclaw-c14-closeout-2026-12-01.md` §七。
- 确认后无其它目标歧义 ⇒ 直接进 Stage 1；链上各环禁止提问、禁止改计划内容，中途新歧义写 `blocked`。

## 背景与基线

- C14 已收官并由人工提交 + push（HEAD `c222aea`，三笔 `08748c1`/`25f8142`/`c222aea`，远端已核对）；
  台账已归档为 `docs/relay/ledger-archive-2026-12-01-phase159c14chain.json`
  ⇒ 工作树无 `docs/relay.json` ⇒ 本链由启动器 bootstrap。
- **当前 L1 基线 = 3263 PASS / 8 FAIL / 5 SKIP（107 套 · ZERO=0 · 缺段=0）**（C13 run191）；
  3 套红已归因：`phase3r` 30/1 · `poll-subscribe` 4/3 · `whitelist` 1/4（不回退产品）。
- ⚠ **候选过期铁律（AGENTS.md：候选清单已 19+ 次过期）**：C13 提交 `4a648fe`
  「回归计数口径修复（8 套件统一 PASS/FAIL 输出 + 跑批器 rc/ZERO/ENV_MISS 兜底）」**已修掉一部分计数口径面**
  （C13 run191 摘要 ZERO=0，8 套件均有计数）。Stage 1 **必须先实测复核**跑批器现状，把「已修 / 残留」
  分清楚，只对**残留缺口**动手；若取证证明候选①已被 C13/C14 完全修复、无残留缺口 ⇒ 按停链条件写
  `status=blocked` 交人工重新选题，**不得自行换题**。
- 已知残留线索（stage 1 逐条验证，不以转述为准）：
  1. **`SKIP=` 只在 skip>0 时写**（`tools/run-gui-suites.cjs:475` `if (agg.skip)`）⇒ 字段缺席 ≠ skip=0，
     差分器被迫维持三态；always 写 `SKIP=z` 可消除歧义（需评估对既有摘要消费者的兼容性）。
  2. **计数正则的健壮性**：跑批器从日志数断言的正则对 8 套件曾数不到（C13 靠改套件输出适配跑批器）；
     跑批器侧是否已有兜底（ZERO/ENV_MISS/rc）能防「新套件输出形态不合约定 ⇒ 又静默 0/0」，取证确认。
  3. **日志命名**：跑批器写 `gui-<base>.log`（P5），差分器 C14 后已兼容三形态 ⇒ 命名统一收益已小；
     默认**不改名**（改名波及既有日志消费者），如 stage 1 取证认为必须改，需在裁定中单独说明理由与兼容方案。
- 红线不变：MCP 工具恒 27、零新增依赖、**不放宽任何既有断言**、不碰明文密码页、
  会话持久化语义零改动（`browserTabGroups` / `browserTabOrder` / `host-session.json` /
  `host-history.json` / `host-downloads.json` / `host-clear-data-prefs.json`）。
- 本链**预期只动 `tools/run-gui-suites.cjs`（+ 可选自测脚本）**，不触产品码 ⇒ 不触发全量 L1；
  若 stage 2 意外要改产品码或套件 ⇒ 立即 `blocked` 回人工，不擅自扩写集。

## Stage 1 · 取证与口径裁定（产品码零改动）

- deliverable：`docs/relay/stage-1-inventory.md`。
- 必做：
  - **逐条取证**（带 file:line）：`tools/run-gui-suites.cjs` 的计数来源（日志正则 / 收尾行 / rc / ZERO /
    ENV_MISS 兜底）、summary 行字段生成逻辑（`PASS=` / `FAIL=` / `SKIP=` / `rc=` / `RC_FAIL=1` / `class=`）、
    日志文件命名与落盘（`gui-<base>.log` / `gui-summary.txt`）。
  - **实测复核 C13 `4a648fe` 已修面与残留缺口**：用 C13 留存真实数据
    （`C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt` 等）+ 只读跑批器代码，逐条判「已修 / 残留」；
    残留缺口逐条给**可复现证据**（命令 + 真实输出），不许「据说」。
  - **写死计数口径裁定**：什么情况下 summary 允许出现 `PASS=0 FAIL=0`（理想 = 只允许 ZERO/ENV_MISS 显式标注，
    绝不允许静默）；`SKIP=` 是否 always 写；rc≠0 但数出断言时怎么记。
  - **写死命名裁定**（默认不改名；要改必须给理由 + 既有消费者兼容方案）。
  - **写死 Stage 2 写集（逐文件）**：预期 `tools/run-gui-suites.cjs` + 自测（优先扩展
    `tools/regress-diff-selftest.cjs` 同风格的纯 node 自测，或新建跑批器计数自测脚本；不起 Electron 为佳，
    需起实例时走沙箱启动器铁律 15/18/19）。
- **本阶段产品码 / 套件零改动**。

## Stage 2 · 实施

- deliverable：`docs/relay/stage-2-inventory.md`。
- 验收：
  - 严格按 Stage 1 裁定与写集实施；**跑批器 CLI 向后兼容**（`node tools/run-gui-suites.cjs [套件名…]`
    老用法不变；`ECCLAW_LOG_DIR` / 锁 / 三表分流 SELF/ISOLATED/REAL 语义不变）。
  - **计数口径**：改动后跑批器对「数不出断言」的套件必须显式标注（ZERO/ENV_MISS/rc），
    绝不产出无标注的 `PASS=0 FAIL=0` 行；`SKIP=` 口径按 stage 1 裁定落地。
  - **不放宽任何既有断言**；不删差分器/跑批器既有分支语义（C14 的差分器消费口径不被破坏：
    改后跑一次 `node tools/regress-diff-selftest.cjs` 必须仍 37/37 PASS）。
  - 自测：覆盖计数正则的形态矩阵（收尾行 / 行首计数 / 无计数 / rc≠0 / SKIP 缺席），
    贴真实 PASS/FAIL 明细进产物。
  - 零新依赖；`pnpm typecheck` / `pnpm build` 通过（预期不受影响，须实测）；MCP 恒 27；产品码零改动。

## Stage 3 · 实测对拍（真实套件重跑）

- deliverable：`docs/relay/stage-3-inventory.md`。
- 验收：
  - **定向重跑**受计数改动影响的套件（至少含 C13 曾 0/0 的 8 套：agent-guard / agent-two-stage /
    login-state / phase4v / poll-subscribe / scope / two-stage / whitelist；跑批前先起 8897/8898 夹具、
    `ECCLAW_SANDBOX=1`、沙箱启动器、禁第二实例），对比改前/改后 summary 行：计数**只能变准，不能变少**；
    改前基线 = `git show HEAD:tools/run-gui-suites.cjs`（只读取法，C14 stage 3 同惯例）。
  - 用 C14 修好的差分器对拍：`node tools/regress-diff.cjs <C13 run191 summary> <本轮定向 summary>
    --logs=<本轮日志目录>`，确认「计数口径漏计」桶对受影响套件为空或三态可见；红点归属判读不回归。
  - **不跑全量 L1**（跑批器改动不触产品码）；若 stage 2 意外动了产品码 ⇒ 本阶段必须跑全量 L1 并给新基线。
  - 如实记录新发现；长跑批期间持锁者定期 `relay-lock.ps1 -Action renew` 续心跳（TTL 1800s）。

## Stage 4 · 收尾与交接

- deliverable：`docs/relay/stage-4-inventory.md`。
- 验收：更新 `README.md`（新阶段小节 + §8 当前状态）、`task.md`（新阶段，应为第一百六十阶段）；
  台账经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`（`stage_done` 与 `set_status=done` 同一笔）；
  写终版 handoff（仓根，**不提交**）与下一链候选；`handoff-*.md` / `prompt-*.md` 不入库；
  未执行的 git 写操作留给人工验收点；C14 同名产物按惯例先归档为 `stage-N-c14-inventory.md` 再覆盖。
- 下一链候选至少登记：C14 遗留 ② 差分器同轮校验（F1）· ③ phase3r 2000 上限口径 · ④ whitelist 看门狗/票据终态 ·
  ⑤ poll-subscribe watch 过滤与排空 · ⑥ C12 留项（`DetachedWindowControls` 收口需人工批准写集 /
  分离窗拖拽区 + 竖排标签栏族）；以及本链新发现。

## 起链（人执行，本文件确认后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "C15 = 跑批器日志命名统一 + 计数口径统一：让 tools/run-gui-suites.cjs 对每个套件稳定产出可信的 PASS/FAIL/SKIP 计数（含 rc 异常路径），消除「摘要 0/0 ⇒ 真失败静默」面；日志命名维持既有 gui-<suite>.log 约定不破坏既有消费者（是否需命名改动由 stage 1 取证裁定，默认不改）；带自测与实测对拍后收尾。" -MaxStages 4 -PlanDoc docs/plan-relay-next12.md -Runtime cc-haha -StageTitles "1. stage 1 C15 取证与口径裁定（产品码零改动）; 2. stage 2 C15 实施（跑批器计数口径与自测）; 3. stage 3 C15 实测对拍（真实套件定向重跑）; 4. stage 4 C15 收尾与交接"
```

然后按装置起首环（bash 路径一律正斜杠，隐藏窗口避免控制台弹窗打扰用户）：

```
powershell -NoProfile -WindowStyle Hidden -Command "Start-Process pwsh -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File','F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1','-Runtime','cc-haha','-PromptFile','F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt','-WorkspaceDir','F:/soft/00selfmade/ecclaw','-Execute','-AdoptLock' -WindowStyle Hidden -Wait"
```

⚠️ **不要钉 `-Model`**（C13 实证钉 MiniMax 撞 429；C14 计划同款条款）⇒ 走应用默认模型。
⚠️ `-PlanDoc` 传**仓库相对路径**（绝对路径会被拼成 `repo_root/abs_path`）。
⚠️ 本链起环时 MiniMax 配额 100%（15:00 重置，用户已知并选「现在就起」）：若首环 429 秒死
（`relay-spawn-output/<session>.txt` 里 `num_turns=1` 且 `is_error=true`），按恢复三步：
驱动会自动改写台账 `next_session_id` 与 prompt 的 `RELAY_SESSION_ID` ⇒
`relay-lock.ps1 -Action acquire -Stage 1 -SessionId <新 id>` → 重跑 relay-spawn（同上命令）→ 核夹具 8897/8898。

判活看 `docs/relay/relay-lock.ps1 -Action status` 的 holder 是否为新 session id；
原始输出落 `docs/relay/relay-spawn-output/<session_id>.txt`。

## 铁律提醒

- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；回写前重读 sha256；状态机只允许追加。
- 链上各环不做 git 写（commit / push / tag 是人工验收点）；**禁 `git add -A`**
  （工作树有 5 个「不提交也不删」的历史遗留未跟踪文件）。
- 每环一个阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- 跑 GUI 回归一律沙箱（`ECCLAW_SANDBOX=1` + `tools/start-sandbox-electron.ps1`），禁抢用户前台；
  跑批前先起 8897/8898 夹具；跑批期间禁第二个 ecclaw 实例。
- 长跑批吃光锁 TTL（1800s）：跑批期间由持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳。
- 基线口径与环境纪律见 `AGENTS.md`、`handoff-ecclaw-c14-closeout-2026-12-01.md`。

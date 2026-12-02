# 计划 · C17 跑批收尾核验调试端口释放（F6 · 消除陈旧实例假红）

> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。
> 起链由人在本项目会话内执行（命令见 §起链）；本链起链时机 = 2026-12-02 15:00 额度块刷新后。

## 目标确认（B33）

- 2026-12-02 14:0x 在本项目会话内发起 B33 单轮确认（`AskUserQuestion` 一轮，两问合并：C17 范围 / 起链时机）。
- **该确认卡超时自动选中，未采信为用户亲答**（纪律：超时自动选中不算授权，见 2026-12-01 C15 先例）；
  采信依据改为人指令 + 推荐口径的双重收敛：
  - 用户在本会话明文指令：「承接 handoff-ecclaw-c16-start §5/§6，先做 B33，再建本计划并**按 §A 启动 C17 接力链**」——
    §A 起链授权已由这条亲口指令给出；
  - 范围 =「**只做候选 ①**」与 handoff §5、`docs/relay/stage-4-inventory.md` §5 的**首选推荐逐字一致**
    （① 跑批收尾核验调试端口释放，F6，纯工具链、不触产品码）；
  - 时机 =「**等 15:00 额度刷新再起链**」= quota-guard 报本块（10:00–15:00）100% 时的唯一保守选项
    （C15 先例：额度顶格起链 ⇒ 429 打死整环、台账 blocked）。
- 确认后目标句：**C17 = 跑批器 `tools/run-gui-suites.cjs` 收尾核验调试端口释放（C16-F6：跑批结束后 9238 端口仍
  LISTENING——`finally` 里 `stopPort(REAL_CDP_PORT)`（约 :739）调用过但实例未死，下一轮 REAL 族有「CDP 目标来自
  陈旧实例」假红风险）：收尾路径加「端口释放核验 + 必要时二次停机兜底 + 仍未释放则显著告警」；产品码与套件零改动，
  带自测与 REAL 族定向实测后收尾。**
- 依据：`docs/relay/stage-4-inventory.md` §4 F6 / §7 残余风险 1、`handoff-ecclaw-c16-start-2026-12-02.md` §5/§6。
- 链上各环禁止提问、禁止改计划内容，中途新歧义写 `blocked`。

## 背景与基线

- C16 已收官并人工提交 + push（HEAD `37fc25b`，两笔 `6e640fe`+`37fc25b`，远端已核对）；
  台账已归档 `docs/relay/ledger-archive-2026-12-02-phase161c16chain.json` 且 `docs/relay.json` 已删（腾位完成）
  ⇒ 启动器可 bootstrap；链锁 `LOCK_FREE`。
- **当前 L1 基线 = 3263 PASS / 8 FAIL / 5 SKIP（107 套）**（C13 run191；C14/C15/C16 均未触产品码 ⇒ 基线未变）。
- ⚠ **候选过期铁律**：F6 的行号与现象来自 C16 stage 3/4 取证（HEAD `98a70f4`..`37fc25b` 间已改过
  `tools/run-gui-suites.cjs`：新增 `ensureLogDir`:435 / `buildRunScope`:455 / `writeRunScope`:469 / 调用:774，行号已漂移）
  ⇒ **现状必须由 Stage 1 在当前 HEAD `37fc25b` 上实测复核**；若取证证明 F6 已被顺带修掉 ⇒ 按停链条件写
  `status=blocked` 交人工重新选题，**不得自行换题**。
- F6 已知线索（**以 Stage 1 取证为准**，源：stage-4-inventory §4）：
  1. 现象：C16 stage 3 定向 8 套跑完后 **9238（REAL_CDP_PORT）仍 LISTENING**，占端口的正是 `scope` p3 段重启的实例
     （pid 559556）；尽管跑批器 `finally` 调过 `stopPort(REAL_CDP_PORT)`。
  2. `stopPort` 与 `tools/stop-sandbox-electron.ps1` 均为 C16 之前既有代码；stage 4 当时用
     `tools/stop-sandbox-electron.ps1 9238` 手工收干净（残留 electron 归 0）⇒ **脚本本身能停，跑批器收尾调用没停住**。
  3. 待取证根因方向（Stage 1 逐条裁定，不许猜）：`stopPort` 的语义（杀端口持有进程？只杀自己 spawn 的 pid？
     有无等待/超时？）；REAL 族多段（REAL_PHASE_PLANS）中「段内重启的实例」是否不在 `stopPort` 的追杀名单里；
     `finally` 调用点与实例实际退出之间有无竞态。
- 危害面（修复动机）：端口被陈旧实例占着 ⇒ 下一轮 REAL 族再起 Electron 抢同端口，新实例绑不上 ⇒
  CDP 目标来自旧实例（陈旧状态污染 / 假红），且会污染 `phase92` 起「9238 单一实例三项自检」的前提。
- 红线不变：MCP 工具恒 27、零新增依赖、**不放宽任何既有断言**、不碰明文密码页、
  会话持久化语义零改动（`browserTabGroups` / `browserTabOrder` / `host-session.json` / `host-history.json` /
  `host-downloads.json` / `host-clear-data-prefs.json`）。
- 本链**预期只动 `tools/run-gui-suites.cjs`（+ 自测 `tools/run-gui-suites-selftest.cjs`；若裁定需要兜底脚本配合，
  `tools/stop-sandbox-electron.ps1` 是否入写集由 Stage 1 逐文件裁定）**，不触产品码与套件 ⇒ 不触发全量 L1；
  若 Stage 2 意外要改产品码或套件 ⇒ 立即 `blocked` 回人工，不擅自扩写集。

## Stage 1 · 取证与口径裁定（工具链零改动）

- deliverable：`docs/relay/stage-1-inventory.md`。
- 必做：
  - 在 HEAD `37fc25b` 上逐行取证（带 file:line）：`stopPort` 完整实现与全部调用点、REAL_CDP_PORT 取值链、
    REAL 族实例的 spawn/重启路径（尤其 `scope` p3 段「段内重启」的实例由谁记账）、`finally` 收尾顺序
    （停实例 vs 释放跑批锁 vs 落 summary 的先后）；`tools/stop-sandbox-electron.ps1` 的匹配/击杀语义。
  - **复现 F6**（真实证据）：起沙箱实例占 9238（或最小化复现：不经跑批器 spawn、由「段内重启」路径起的实例），
    跑批器收尾后 `Get-NetTCPConnection -LocalPort 9238` 仍 LISTENING——命令 + 真实输出落产物，不许「据说」。
  - 裁定修复形态（写死）：收尾核验 = 停实例后**轮询等待端口释放**（有限超时，超时值给依据）；
    未释放 ⇒ **二次停机兜底**（明确调用哪条路径）；仍未释放 ⇒ **显著告警写进本轮 summary/stdout**（不得静默；
    是否 exit 非 0 由 Stage 1 裁定并写明理由——默认倾向「告警不改变本轮退出码」，避免把环境残留算成套件红）。
  - 裁定向后兼容红线：`node tools/run-gui-suites.cjs [套件名…]` / `--list` / `--only=` / `ECCLAW_LOG_DIR`（含 C16 新增
    `ensureLogDir` 语义）/ `gui-runner.lock` / `gui-run-scope.json` 落盘 / SELF/ISOLATED/REAL 三表分流 /
    REAL_PHASE_PLANS 多段语义全不变。
  - **写死 Stage 2 写集（逐文件）**。
  - **禁改**：`tools/suites/**`、一切产品码；若取证/实施必须改套件或产品码 ⇒ 立即 `blocked` 回人工。
- **本阶段工具链零改动**（只读取证 + 最小实验；实验起的实例必须当场收干净并留证）。

## Stage 2 · 实施

- deliverable：`docs/relay/stage-2-inventory.md`。
- 验收：
  - 严格按 Stage 1 裁定与写集实施；CLI 向后兼容（老用法不报错、不改语义，清单见 Stage 1 裁定节）。
  - 跑批收尾新增：**端口释放核验 + 兜底二次停机 + 仍未释放时显著告警**（对 REAL_CDP_PORT；若 Stage 1 取证发现
    ISOLATED/其它调试端口同缺陷，一并入裁定，不得顺手扩大写集）。
  - 告警/核验输出不得污染既有 summary 计数口径（C15 的 PASS/FAIL/SKIP/ZERO 恒写语义、C16 的 scope 落盘逐字不变）。
  - **不放宽任何既有断言**；`node tools/run-gui-suites-selftest.cjs` 必须仍 63/63 PASS（或更高），
    `node tools/regress-diff-selftest.cjs` 必须仍 72/72 PASS（未动差分器时不受影响，须实测）。
  - 自测覆盖形态矩阵（端口空闲/被占/停后延迟释放/兜底后仍占用 ⇒ 告警文案与退出码），不起 Electron 为佳，
    需起实例时走沙箱启动器铁律。
  - 零新依赖；`pnpm typecheck` / `pnpm build` 通过（预期不受影响，须实测）；MCP 恒 27；产品码与套件零改动。

## Stage 3 · 实测对拍（REAL 族定向重跑）

- deliverable：`docs/relay/stage-3-inventory.md`。
- 验收：
  - 定向重跑 REAL 族受影响套件（至少含 `scope`（C16 实测出 F6 的同款 p3 段重启路径）+ 9238 族任一，
    跑批前先起 8897/8898 夹具、`ECCLAW_SANDBOX=1`、沙箱启动器、禁第二实例）。
  - **核心判据**：跑批结束后 `Get-NetTCPConnection -LocalPort 9238 -State Listen` 必须为空（或告警如实出现在产物中），
    残留 electron 进程归 0；前后各取一次端口/进程快照作对拍证据。
  - 负例（兜底路径验证）：人为留一个占 9238 的陈旧实例再跑收尾 ⇒ 兜底二次停机生效（或告警显著、退出码符合裁定）。
  - 自测双套件复跑全绿；**不跑全量 L1**（改动不触产品码）；若 Stage 2 意外动了产品码 ⇒ 本阶段必须跑全量 L1 并给新基线。
  - 如实记录新发现；长跑批期间持锁者定期 `relay-lock.ps1 -Action renew`（TTL 1800s）。

## Stage 4 · 收尾与交接

- deliverable：`docs/relay/stage-4-inventory.md`。
- 验收：更新 `README.md`（新阶段小节 §5.167 + §8 当前状态）、`task.md`（第一百六十二阶段）；
  台账经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`（`stage_done` 与 `set_status=done` 同一笔）；
  写终版 handoff（仓根，**不提交**）；未执行的 git 写操作留给人工验收点；
  C16 同名产物按惯例先归档为 `stage-N-c16-inventory.md` 再覆盖。
- 下一链候选至少登记：C16 收官总账 §5 未取用者（② `phase3r` 2000 上限口径 · ③ `whitelist` 看门狗/票据终态 +
  `poll-subscribe` watch 过滤与排空 · ④ `agent-two-stage` 超时归因 · ⑤ C12 留项（需人工批准写集）·
  ⑥ 默认日志目录按轮分子目录 · ⑦ 差分器 `--scope=` 显式路径负例 · ⑧ 两个既有红点根因取证）＋本链新发现。

## 起链（人执行，本文件确认后；时机 = 15:00 额度刷新后）

前置核对（activation 会话执行）：`docs/relay.json` 不存在（已腾位）· `relay-lock.ps1 -Action status` = LOCK_FREE ·
9238/9239 等调试端口当前空闲（有残留先手收，别把残留带进首环）。

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "C17 = 跑批收尾核验调试端口释放（C16-F6）：跑批器 tools/run-gui-suites.cjs 收尾路径对 REAL_CDP_PORT(9238) 加端口释放核验 + 必要时二次停机兜底 + 仍未释放则显著告警；消除陈旧实例假红；产品码与套件零改动，带自测与 REAL 族定向实测后收尾。" -MaxStages 4 -PlanDoc docs/plan-relay-next14.md -Runtime cc-haha -StageTitles "1. stage 1 C17 取证与口径裁定（stopPort/收尾路径，工具链零改动）; 2. stage 2 C17 实施（端口释放核验+兜底停机+告警+自测）; 3. stage 3 C17 实测对拍（REAL 族定向重跑+端口前后快照+负例）; 4. stage 4 C17 收尾与交接"
```

然后按装置起首环（bash 路径一律正斜杠，隐藏窗口避免控制台弹窗打扰用户）：

```
powershell -NoProfile -WindowStyle Hidden -Command "Start-Process pwsh -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File','F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1','-Runtime','cc-haha','-PromptFile','F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt','-WorkspaceDir','F:/soft/00selfmade/ecclaw','-Execute','-AdoptLock' -WindowStyle Hidden -Wait"
```

⚠️ **不要钉 `-Model`**（C13 实证钉 MiniMax 撞 429；C14/C15/C16 计划同款条款）⇒ 走应用默认模型。
⚠️ `-PlanDoc` 传**仓库相对路径**（绝对路径会被拼成 `repo_root/abs_path`）。
⚠️ 起环若首环 429 秒死（`relay-spawn-output/<session>.txt` 里 `num_turns=1` 且 `is_error=true`），按恢复三步：
驱动会自动改写台账 `next_session_id` 与 prompt 的 `RELAY_SESSION_ID` ⇒
`relay-lock.ps1 -Action acquire -Stage 1 -SessionId <新 id>` → 重跑 relay-spawn（同上命令）→ 核夹具 8897/8898。

判活看 `docs/relay/relay-lock.ps1 -Action status` 的 holder 是否为新 session id；
原始输出落 `docs/relay/relay-spawn-output/<session_id>.txt`。

## 铁律提醒

- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；回写前重读 sha256；状态机只允许追加。
- 链上各环不做 git 写（commit / push / tag 是人工验收点）；**禁 `git add -A`**
  （工作树有 5 个「不提交也不删」的历史遗留未跟踪文件：
  `electron/shared/types.js`、`electron/shared/clear-data.js`、`src/logo_ec.psd`、
  `launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`）。
- 每环一个阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- 跑 GUI 回归一律沙箱（`ECCLAW_SANDBOX=1` + `tools/start-sandbox-electron.ps1`），禁抢用户前台；
  跑批前先起 8897/8898 夹具；跑批期间禁第二个 ecclaw 实例。
- 长跑批吃光锁 TTL（1800s）：跑批期间由持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳。
- 额度纪律：起链动作放在 15:00 块刷新后（10:00–15:00 块已顶格；C15 教训 = 顶格起链 429 打停整链）。
- 基线口径与环境纪律见 `AGENTS.md`、`handoff-ecclaw-c16-start-2026-12-02.md`。

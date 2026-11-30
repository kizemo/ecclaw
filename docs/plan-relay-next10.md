# 计划 · C13 回归计数口径修复（消除静默失败面）

> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。
> 起链由人在本项目会话内执行（命令见 §起链）。

## 目标确认（B33）

- 2026-11-30 21:0x 在本项目会话内发起 B33 单轮确认（激活会话内选择题，一轮为限）。
  **工具在超时后自动默认选中 = 候选①（非用户亲答，如实记录，不得当作已获批准）**。
- 候选排序来自 C12 链收尾总账 `docs/relay/stage-4-inventory.md` §7（下一链候选）：
  ① 8 个套件的 PASS/FAIL 计数口径（静默失败面）· ② `tools/regress-diff.cjs` 日志名约定 ·
  ③ `DetachedWindowControls` 收口进 `electron/shared/types.ts`（需批准写集）·
  ④ 分离窗拖拽区 + 竖排标签栏族 · ⑤ 书签/浏览器菜单/独立窗口族。
- 选 ① 的理由（来自 C12 stage 4 §4 与 §7）：**静默失败是验证体系的可信度问题，不是排期问题** ——
  一个套件全炸时账面 `PASS=0 FAIL=0`，差分器只能回捞 1 个；②③④⑤ 都要在①之后才谈得上可判读。
- 确认后目标句：**C13 = 回归计数口径修复：让全部 107 套件的 PASS/FAIL/SKIP 都能被跑批器记账，
  消除「套件全炸但账面全绿」的静默失败面；逐套对拍后收尾。**
- 依据：`docs/relay/stage-4-inventory.md` §4/§7、`handoff-ecclaw-c12-closeout-2026-11-30.md` §6/§7、
  `handoff-ecclaw-c12-session-end-2026-11-30.md` §三/§六。
- 确认后无其它目标歧义 ⇒ 直接进 Stage 1；链上各环禁止提问、禁止改计划内容，中途新歧义写 `blocked`。

## 背景与基线

- 新 L1 基线 **run190 = 107 套 / 3206 PASS / 0 FAIL / 5 SKIP（107 套）**（C12 链，2026-11-30 晚）。
- C12 已收官并由人工提交（HEAD `edb28e0`，四笔 commit，未 push）；台账已归档为
  `docs/relay/ledger-archive-2026-11-30-phase157c12chain.json` ⇒ 工作树无 `docs/relay.json` ⇒ 本链由启动器 bootstrap。
- **已在激活会话内探明的代码级真因**（不替代 Stage 1 的独立取证，Stage 1 必须复核）：
  1. `tools/run-gui-suites.cjs:301-303` 的计数器只认 `[*] PASS` / `[*] FAIL` / `[*] SKIP` 三种正则标记；
  2. 8 个套件用各自的自定格式输出（`[1] …` / `=== 汇总 ===` / `phase4v e2e: N/M 通过` 等）
     ⇒ 跑批器数不到 ⇒ summary 里 `PASS=0 FAIL=0`；
  3. `tools/run-gui-suites.cjs:306` 的 `bad`（"有红的套件数"）**只按 FAIL 计数** ⇒
     `rc=1` 的套件既不进 FAIL 也不进 bad ⇒ **套件全炸、账面全绿**；
  4. 这 8 个套件不在 `SELF` / `ISOLATED` 两张表内 ⇒ 按排除法归 **REAL 族**
     ⇒ 依赖真实 profile 实例（端口 9238）+ 8897/8898 夹具 + 宿主桥接两参
     ⇒ 修它们要能在这套环境下跑通，不是纯文本改动。
- 红线不变：MCP 工具恒 27、零新增依赖、**不放宽任何既有断言**、不新建套件、不碰明文密码页、
  会话持久化语义零改动（`browserTabGroups` / `browserTabOrder` / `host-session.json` /
  `host-history.json` / `host-downloads.json` / `host-clear-data-prefs.json`）。

## Stage 1 · 取证与计数口径裁定（产品码零改动）

- deliverable：`docs/relay/stage-1-inventory.md`。
- 必做：
  - **逐个套件取证**（8 个：agent-guard · agent-two-stage · login-state · phase4v ·
    poll-subscribe · scope · two-stage · whitelist）：给每套件的断言清单（条数 + 断言含义 +
    失败判据）、当前输出格式、退出码语义，全部带 file:line。
  - **复核激活会话的探针结论**（跑批器正则与 `bad` 计数两处），以代码为准，不以转述为准。
  - **两条路的对比裁定**：
    ① 8 个套件统一输出 `[*] PASS` / `[*] FAIL` / `[*] SKIP`（改套件，**断言强度不变**）；
    ② 跑批器兜底（`rc≠0` ⇒ 计红；`PASS=0 && FAIL=0 && rc=0` 的"零断言套件" ⇒ 单独标记）。
    裁定必须写清**取哪条、为什么、以及两条是否都要**。
  - **写死「什么算红」的口径**，避免把合法状态误判成红：
    `rc≠0` 是否一律算红？零断言套件（套件本身没写任何断言）算红还是单列一类？
    条件跳过（SKIP）怎么记、算不算红？跑批器因环境缺夹具导致的整族假红怎么豁免（沿用现有判读铁律）。
  - **写死 Stage 2 写集（逐文件）**：8 个套件文件 + `tools/run-gui-suites.cjs`；
    若裁定要动 `tools/regress-diff.cjs`（候选②）必须单独说明理由（默认**不并**，登记为下一链候选）。
  - **写死本链对 L1 基线口径的影响预期**：8 套件的既有断言会计入合计 ⇒ 合计数会涨
    ⇒ 这是**口径更新**，不是回归，Stage 3 必须给出换算。
  - **本阶段产品码零改动**。

## Stage 2 · 实施

- deliverable：`docs/relay/stage-2-inventory.md`。
- 验收：
  - 严格按 Stage 1 写集实施；8 个套件每条断言输出一行 `[*] PASS` / `[*] FAIL`，
    **原有诊断文案一并保留**（不许为了凑格式删掉诊断信息）。
  - 跑批器按 Stage 1 裁定的口径补兜底（`rc` 与零断言的处置），并让 summary **逐套可见**。
  - **断言强度零放宽**：逐条对照改前改后，断言条数与判据不变（只改输出格式与计数口径）。
  - 不新建套件；`pnpm typecheck` 与 `pnpm build` 通过；MCP 恒 27；零新依赖；
    产品码按 Stage 1 裁定（默认零改动）；不动明文密码页；会话持久化语义零改动。
  - 单独跑这 8 个套件（`node tools/run-gui-suites.cjs <name> ...` 或 `--only=real`），
    逐套贴出改后的 summary 行，证明「有红会变红、有绿会计 PASS」。

## Stage 3 · 全量 L1 门禁与口径换算

- deliverable：`docs/relay/stage-3-inventory.md`。
- 验收：
  - 先起夹具 8897/8898；跑批期间禁第二个 ecclaw 实例；全量 L1 至少一轮。
  - 对照 **run190 = 107 套 / 3206 PASS / 0 FAIL / 5 SKIP**，逐套差分
    （`node tools/regress-diff.cjs`，**必须给 `--logs` 指向本次实际日志目录** ——
    差分器按 `<prefix>-<suite>.log` 找，跑批器写 `gui-<suite>.log`，名字约定不一致是候选②，本链不修）。
  - **判读口径**：
    - 99 套逐字一致（PASS/FAIL/SKIP 与 rc 全同）；
    - 8 套从 `PASS=0 FAIL=0` 变为实际断言数，且 **FAIL=0**；
    - 原 `rc=1` 的 3 套**必须逐条查清**：要么是真红（修产品或如实归因），
      要么是 rc 语义问题（修口径后 rc=0）—— **不允许留「rc=1 但账面绿」**；
    - 任何新增红必须归因（真 bug / 断言脆弱 / 多实例假红 / 缺夹具），**不回退产品迁就旧断言**。
  - **口径换算表**：给出「旧口径 → 新口径」的逐套换算，证明新增的 PASS 全部来自这 8 个套件的
    **既有**断言（**不许新增断言来充数**），并给出新的 L1 基线数字。
  - 顺带核 `phase96` 那条在线半条断言的当前状态（SKIP 还是 PASS），如实记录（不必在本链解决）。

## Stage 4 · 收尾与交接

- deliverable：`docs/relay/stage-4-inventory.md`。
- 验收：更新 `README.md`（新阶段小节 + §8 当前状态，含**新 L1 基线数字**）、`task.md`（新阶段）；
  台账经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`；写终版 handoff（仓根，**不提交**）
  与下一链候选；`handoff-*.md` / `prompt-*.md` 不入库；未执行的 git 写操作留给人工验收点。
- 下一链候选至少登记：② `tools/regress-diff.cjs` 日志名约定（成本最低，本链已确证未修）·
  ③ `DetachedWindowControls` 收口（需批准写集）· ④ 分离窗拖拽区 + 竖排标签栏族。

## 起链（人执行，本文件确认后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "C13 = 回归计数口径修复：让全部 107 套件的 PASS/FAIL/SKIP 都能被跑批器记账，消除「套件全炸但账面全绿」的静默失败面；逐套对拍后收尾。" -MaxStages 4 -PlanDoc docs/plan-relay-next10.md -Runtime cc-haha -StageTitles "1. stage 1 C13 取证与计数口径裁定（产品码零改动）; 2. stage 2 C13 实施（8 套件输出统一 + 跑批器兜底）; 3. stage 3 C13 全量 L1 门禁与口径换算; 4. stage 4 C13 收尾与交接"
```

然后按装置起首环（bash 路径一律正斜杠，隐藏窗口避免控制台弹窗打扰用户）：

```
powershell -NoProfile -WindowStyle Hidden -Command "Start-Process pwsh -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File','F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1','-Runtime','cc-haha','-PromptFile','F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt','-WorkspaceDir','F:/soft/00selfmade/ecclaw','-Execute','-AdoptLock','-Model','MiniMax-M3.1-Flash' -WindowStyle Hidden -Wait"
```

判活看 `docs/relay/relay-lock.ps1 -Action status` 的 holder 是否为新 session id；
原始输出落 `docs/relay/relay-spawn-output/<session_id>.txt`。

## 铁律提醒

- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；回写前重读 sha256；状态机只允许追加。
- 链上各环不做 git 写（commit / push / tag 是人工验收点）；**禁 `git add -A`**。
- 每环一个阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- 跑 GUI 回归一律沙箱（`ECCLAW_SANDBOX=1` + `tools/start-sandbox-electron.ps1`），禁抢用户前台。
- 长跑批吃光锁 TTL（1800s）：跑批期间由持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳。
- 基线口径与环境纪律见 `AGENTS.md`、`handoff-ecclaw-c12-closeout-2026-11-30.md`。

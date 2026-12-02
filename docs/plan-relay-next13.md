# 计划 · C16 跑批装置 + 差分器稳健性三合一（LOG_DIR 自建 / 同轮校验 / 定向重跑模式）

> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。
> 起链由人在本项目会话内执行（命令见 §起链）。

## 目标确认（B33）

- 2026-12-02 00:1x 在本项目会话内发起 B33 单轮确认（`AskUserQuestion` 一轮，两问合并：C16 选题 / 关机与链时长）。
- **用户亲答**：C16 选题 =「**工具链三合一（推荐）**」（= C15 收官总账 `docs/relay/stage-4-inventory.md` §5 的候选 ① + ② + ③）；
  关机 =「**取消关机，链收尾后再手动关**」（原定 4 小时自动关机已由用户撤销；`shutdown /a` 实测返回 1116 = 无关机在途）。
- 候选来源：C15 收官总账 `docs/relay/stage-4-inventory.md` §5（下一链候选排序）：
  ① 跑批器 `ECCLAW_LOG_DIR` 不自建（C15-F1）· ② 差分器加同轮校验/提示（C14-F1）· ③ 差分器「定向重跑模式」（C15-F4）·
  ④ `phase3r` C2 的 2000 上限口径 · ⑤ `whitelist` 看门狗 / `poll-subscribe` watch 过滤与排空 · ⑥ `agent-two-stage` 超时归因 ·
  ⑦ C12 留项（`DetachedWindowControls` 收口 + 分离窗拖拽区 + 竖排标签栏族）。
- 选 ①+②+③ 的理由：三处缺口**同属跑批/对拍工具链**、落在**同两个文件**（`tools/run-gui-suites.cjs` + `tools/regress-diff.cjs`）、
  **产品码零改动 ⇒ 不触发全量 L1**，且三者互不冲突、可在一链内闭环；④⑤⑥⑦ 或触产品码、或需起真实套件复跑，根因尚未取证。
- 确认后目标句：**C16 = 跑批装置 + 差分器稳健性三合一：① 跑批器 `tools/run-gui-suites.cjs` 在取跑批互斥锁前自建 `ECCLAW_LOG_DIR`
  （C15-F1：目录不存在时 `acquireRunnerLock` 抛 ENOENT、整轮 exit 2）；② 差分器 `tools/regress-diff.cjs` 加同轮校验/提示
  （C14-F1：根目录 `gui-*.log` 跨轮混合，用错目录会把别的轮的数写进这轮）；③ 差分器加「定向重跑模式」
  （C15-F4：定向重跑时「本轮缺失套件 99 项」是噪声）；产品码与套件零改动，带自测与实测对拍后收尾。**
- 依据：`docs/relay/stage-4-inventory.md` §4/§5、`docs/relay/stage-3-inventory.md` §9（F1/F4）、`handoff-ecclaw-c15-closeout-2026-12-01.md` §5。
- 确认后无其它目标歧义 ⇒ 直接进 Stage 1；链上各环禁止提问、禁止改计划内容，中途新歧义写 `blocked`。

## 背景与基线

- C15 已收官并由人工提交 + push（HEAD `98a70f4`，三笔 `4e8119a`/`cd9e83c`/`98a70f4`，远端已核对）；
  台账已归档为 `docs/relay/ledger-archive-2026-12-02-phase160c15chain.json`（已手删失效的 `blocked_on[0]`）
  ⇒ 工作树无 `docs/relay.json` ⇒ 本链由启动器 bootstrap。
- **当前 L1 基线 = 3263 PASS / 8 FAIL / 5 SKIP（107 套 · ZERO=0 · 缺段=0）**（C13 run191）；
  3 套红已归因：`phase3r` 30/1 · `poll-subscribe` 4/3 · `whitelist` 1/4（不回退产品）。
- ⚠ **候选过期铁律（AGENTS.md：候选清单已 19+ 次过期）**：C15 已改跑批器计数口径（`tools/run-gui-suites.cjs`），
  候选 ①②③ 的现状**必须由 Stage 1 实测复核**（候选行号来自 C15 时期的代码，改动后可能漂移）；
  若取证证明某一候选已被 C15 顺带修掉 ⇒ 在 Stage 1 裁定里写明「已修/残留」，只对**残留缺口**动手；
  若三候选全部已修 ⇒ 按停链条件写 `status=blocked` 交人工重新选题，**不得自行换题**。
- 三候选已知线索（**以 Stage 1 取证为准，不以本转述为准**）：
  1. **C15-F1（LOG_DIR 不自建）**：`tools/run-gui-suites.cjs:34` `LOG_DIR = process.env.ECCLAW_LOG_DIR || 'C:/Temp/ecclaw-verify'`；
     `:35` `LOCK_FILE = path.join(LOG_DIR, 'gui-runner.lock')`；`:135` `acquireRunnerLock()`；`:447` 取锁调用点。
     现象（C15 stage 3 单跑复核首撞）：`ECCLAW_LOG_DIR` 指向不存在目录 ⇒ 取锁抛 `ENOENT` ⇒ 整轮以「跑批器崩溃」exit 2 收场。
     候选修法：取锁前 `mkdir -p LOG_DIR`（一行级）。**注意**：改 `tools/` 不触产品码 ⇒ 不触发全量 L1。
  2. **C14-F1（差分器同轮校验/提示）**：`tools/regress-diff.cjs:52-53` `logsDir = opt('logs')` / `prevLogsDir = opt('prev-logs')`；
     `:60` `derivePrefix`（`gui-summary.txt` 取不到 `run\d+` ⇒ 回落 `gui`）；`:66-67` `prefixes` / `prevPrefixes`；
     `:73` `candidateNames`（首选 `<prefix>-<base>.log`）；`:136-152` 本轮/上轮日志解析与「未提供 --prev-logs」来源标注。
     现象：根目录 `gui-*.log` **跨轮混合**（跑批器每轮覆盖同名文件，但多轮产物常同处一个目录）⇒ 用错目录会把别的轮的数写进这轮。
     候选修法：同轮校验（比对 `--logs` 与 `--prev-logs` 是否同目录 / 目录内是否含多轮残留）+ 明确提示。
  3. **C15-F4（定向重跑模式）**：`tools/regress-diff.cjs:266` `missing` 收集「上一轮有、本轮 summary 没有」的套件；
     `:424` 输出「=== 本轮缺失套件 N 项（上一轮有、本轮 summary 没有 → 核是否漏跑）」。
     现象：定向重跑 8 套 vs 上轮 107 套 ⇒ 「本轮缺失 99 项」是**必然噪声**（C15 stage 3 §6.2 实测）。
     候选修法：加「定向重跑模式」（按参数集比对，不报缺失）。
- 红线不变：MCP 工具恒 27、零新增依赖、**不放宽任何既有断言**、不碰明文密码页、
  会话持久化语义零改动（`browserTabGroups` / `browserTabOrder` / `host-session.json` /
  `host-history.json` / `host-downloads.json` / `host-clear-data-prefs.json`）。
- 本链**预期只动 `tools/run-gui-suites.cjs` + `tools/regress-diff.cjs`（+ 可选自测扩展）**，不触产品码与套件 ⇒ 不触发全量 L1；
  若 Stage 2 意外要改产品码或套件 ⇒ 立即 `blocked` 回人工，不擅自扩写集。

## Stage 1 · 取证与口径裁定（工具链零改动）

- deliverable：`docs/relay/stage-1-inventory.md`。
- 必做：
  - **逐条取证**（带 file:line）：三候选在**当前代码**（HEAD `98a70f4`）下的真实状态，逐条判「已修 / 残留」：
    - F1：`LOG_DIR` 的取值链、`acquireRunnerLock` 的取锁时机与失败面（目录不存在时的确切报错与退出码）、
      现有 `mkdir` 习惯（仓内其它工具是否已自建目录，照抄既有惯例而非自创）；
    - C14-F1：差分器日志目录解析链（`--logs` / `--prev-logs` / `derivePrefix` / `candidateNames`）、
      「同轮」的现有判据（有没有）、跨轮混合的真实危害面（哪些日志文件会被误配）；
    - F4：差分器 `missing` 集合的来源与「定向重跑」在 CLI 上的现有可判定信号
      （跑批器有没有把本轮选中的套件清单落盘？`gui-summary.txt` 里有没有可反推的信息？CLI 有无 `--only=` 之外的入口？）。
  - 残留缺口逐条给**可复现证据**（命令 + 真实输出），不许「据说」。
  - **写死三候选的实现裁定**：每个候选改哪个文件、哪种形态（尤其 F4 的「定向重跑模式」如何判定 ——
    若仓内无「本轮选中清单」的可靠来源，**必须裁定为「不可判定则保持现状并写明」**，不得靠猜目录 mtime 之类的脆弱启发式）。
  - **写死 Stage 2 写集（逐文件）**：预期 `tools/run-gui-suites.cjs`（F1）+ `tools/regress-diff.cjs`（C14-F1 / F4）
    + 自测（扩 `tools/regress-diff-selftest.cjs` 与 `tools/run-gui-suites-selftest.cjs`，或新建纯 node 自测；
    不起 Electron 为佳，需起实例时走沙箱启动器铁律 15/18/19）。
  - **禁改**：`tools/suites/**`、一切产品码。若取证/实施必须改套件或产品码 ⇒ 立即 `blocked` 回人工。
- **本阶段工具链零改动**（只读取证 + 裁定）。

## Stage 2 · 实施

- deliverable：`docs/relay/stage-2-inventory.md`。
- 验收：
  - 严格按 Stage 1 裁定与写集实施；**两个工具的 CLI 向后兼容**（老用法不报错、不改语义）：
    `node tools/run-gui-suites.cjs [套件名…]` / `--list` / `--only=` / `ECCLAW_LOG_DIR` / `gui-runner.lock` /
    SELF/ISOLATED/REAL 三表分流 / REAL_PHASE_PLANS 多段语义全不变；
    `node tools/regress-diff.cjs <prev> <cur> [--related=] [--logs=] [--prev-logs=] [--prefix=] [--json=]` 语义不变。
  - **F1**：`ECCLAW_LOG_DIR` 指向不存在目录时，跑批器**自建目录后正常跑**（不再 exit 2）；
    已存在目录时行为逐字不变；自建失败（如路径被文件占用）时**报错清晰**（不得静默吞掉）。
  - **C14-F1**：同轮/跨轮错配能被**检出并提示**（提示语要能让人一眼看出「用错目录」），不误伤同目录正常用法。
  - **F4**：定向重跑场景下「本轮缺失套件」不再刷屏；全量对拍场景下「缺失」仍要报（不得把真漏跑藏掉）。
  - **不放宽任何既有断言**；差分器既有分支语义不被破坏：`node tools/regress-diff-selftest.cjs` 必须仍 37/37 PASS，
    `node tools/run-gui-suites-selftest.cjs` 必须仍 42/42 PASS（或更高）。
  - 自测：覆盖三候选的形态矩阵（目录存在/不存在/是文件、日志目录同/异/多轮残留、定向/全量两种对拍），
    贴真实 PASS/FAIL 明细进产物。
  - 零新依赖；`pnpm typecheck` / `pnpm build` 通过（预期不受影响，须实测）；MCP 恒 27；产品码与套件零改动。

## Stage 3 · 实测对拍（真实套件定向重跑）

- deliverable：`docs/relay/stage-3-inventory.md`。
- 验收：
  - **定向重跑**受改动影响的套件（至少含 C13 曾 0/0 的 8 套：agent-guard / agent-two-stage /
    login-state / phase4v / poll-subscribe / scope / two-stage / whitelist；跑批前先起 8897/8898 夹具、
    `ECCLAW_SANDBOX=1`、沙箱启动器、禁第二实例），**第一件事即验证 F1**：
    `ECCLAW_LOG_DIR=<一个不存在的目录>` 跑批器必须自建目录并正常跑完（改前会 ENOENT exit 2），
    证据落 `C:/Temp/` 下新目录。
  - 差分器三场景对拍（同一份真实数据）：① 全量对拍（上轮 107 套 vs 本轮全量）⇒ 缺失项仍照报；
    ② 定向对拍（定向 8 套 vs 上轮 107 套）⇒ 缺失项不再刷屏（F4）；
    ③ 错目录对拍（`--logs` 指向另一轮目录）⇒ 同轮错配被检出并提示（C14-F1）。
  - **不跑全量 L1**（改动不触产品码）；若 Stage 2 意外动了产品码 ⇒ 本阶段必须跑全量 L1 并给新基线。
  - 如实记录新发现；长跑批期间持锁者定期 `relay-lock.ps1 -Action renew`（TTL 1800s）。

## Stage 4 · 收尾与交接

- deliverable：`docs/relay/stage-4-inventory.md`。
- 验收：更新 `README.md`（新阶段小节 + §8 当前状态）、`task.md`（新阶段，应为第一百六十一阶段）；
  台账经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`（`stage_done` 与 `set_status=done` 同一笔）；
  写终版 handoff（仓根，**不提交**）；未执行的 git 写操作留给人工验收点；
  C15 同名产物按惯例先归档为 `stage-N-c15-inventory.md` 再覆盖。
- 下一链候选至少登记：C15 收官总账 §5 未取用者（④ `phase3r` 2000 上限口径 · ⑤ `whitelist` 看门狗/票据终态 +
  `poll-subscribe` watch 过滤与排空 · ⑥ `agent-two-stage` 超时归因 · ⑦ C12 留项）＋本链新发现。

## 起链（人执行，本文件确认后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "C16 = 跑批装置 + 差分器稳健性三合一：① 跑批器 tools/run-gui-suites.cjs 在取跑批互斥锁前自建 ECCLAW_LOG_DIR（C15-F1）；② 差分器 tools/regress-diff.cjs 加同轮校验/提示（C14-F1：根目录 gui-*.log 跨轮混合，用错目录会把别的轮的数写进这轮）；③ 差分器加定向重跑模式（C15-F4：本轮缺失套件是噪声）；产品码与套件零改动，带自测与实测对拍后收尾。" -MaxStages 4 -PlanDoc docs/plan-relay-next13.md -Runtime cc-haha -StageTitles "1. stage 1 C16 取证与口径裁定（工具链零改动）; 2. stage 2 C16 实施（LOG_DIR 自建 + 差分器同轮校验/定向重跑模式 + 自测）; 3. stage 3 C16 实测对拍（真实套件定向重跑 + 差分器三场景）; 4. stage 4 C16 收尾与交接"
```

然后按装置起首环（bash 路径一律正斜杠，隐藏窗口避免控制台弹窗打扰用户）：

```
powershell -NoProfile -WindowStyle Hidden -Command "Start-Process pwsh -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File','F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1','-Runtime','cc-haha','-PromptFile','F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt','-WorkspaceDir','F:/soft/00selfmade/ecclaw','-Execute','-AdoptLock' -WindowStyle Hidden -Wait"
```

⚠️ **不要钉 `-Model`**（C13 实证钉 MiniMax 撞 429；C14/C15 计划同款条款）⇒ 走应用默认模型。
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
- 本机已取消 4 小时自动关机（用户 2026-12-02 裁决）⇒ 链有足够时间跑完；收尾后由用户手动关机。
- 基线口径与环境纪律见 `AGENTS.md`、`handoff-ecclaw-c15-closeout-2026-12-01.md`。

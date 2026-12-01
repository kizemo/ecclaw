# 计划 · C14 回归差分器日志名约定修复（消除条件 SKIP 误报与漏计不可校正）

> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。
> 起链由人在本项目会话内执行（命令见 §起链）。

## 目标确认（B33）

- 2026-12-01 00:2x 在本项目会话内发起 B33 单轮确认（激活会话内选择题，一轮为限）。
- **用户亲答**（`AskUserQuestion` 实际点选，非超时自动默认）：**候选① = `tools/regress-diff.cjs` 日志名约定**。
- 候选来源：C13 链收尾总账 `docs/relay/stage-4-inventory.md` §5（下一链候选排序）：
  ① `tools/regress-diff.cjs` 日志名约定 · ② phase3r 的 2000 上限口径 · ③ whitelist 看门狗/票据终态诊断 ·
  ④ poll-subscribe watch 过滤与排空 · ⑤ C12 留项（`DetachedWindowControls` 收口 / 分离窗拖拽区 + 竖排标签栏族）。
- 选 ① 的理由（C13 stage 4 §5.1）：**成本最低、本链已确证未修**；它是「读回归账」这一步的入口，
  名字约定不统一 ⇒ 读账工具给不出可信结论，②③④ 要靠差分器定位红点才划算，先修它是前置。
- 确认后目标句：**C14 = 回归差分器日志名约定修复：让 `tools/regress-diff.cjs` 直接消费跑批器产出的
  `gui-summary.txt` 与 `gui-<suite>.log`，消除「条件 SKIP 被误报成断言缺失/必须单跑复核」与
  「计数口径漏计无法自动校正」；带自测与一轮实测对拍后收尾。**
- 依据：`docs/relay/stage-4-inventory.md` §4/§5、`handoff-ecclaw-c13-closeout-2026-12-01.md`、
  `handoff-ecclaw-c13-session-end-2026-12-01.md`。
- 确认后无其它目标歧义 ⇒ 直接进 Stage 1；链上各环禁止提问、禁止改计划内容，中途新歧义写 `blocked`。

## 背景与基线

- C13 已收官并由人工提交（HEAD `4eaf630`，两笔 `4a648fe` + `4eaf630`，已 push）；
  台账已归档为 `docs/relay/ledger-archive-2026-12-01-phase158c13chain.json`
  ⇒ 工作树无 `docs/relay.json` ⇒ 本链由启动器 bootstrap。
- **当前 L1 基线 = 3263 PASS / 8 FAIL / 5 SKIP（107 套 · 3 套有红 · ZERO=0 · 缺段=0）**（C13 stage 3 全量）。
- **已在激活会话内探明的两处不一致（stage 1 必须以代码复核，不以转述为准）**：
  1. **日志文件名口径不同**：跑批器 `tools/run-gui-suites.cjs` 写
     `path.join(LOG_DIR, "gui-" + file.replace(/\.cjs$/, '') + ".log")`（`LOG_DIR` 默认 `C:/Temp/ecclaw-verify`），
     summary 落 `LOG_DIR/gui-summary.txt`；而差分器 `tools/regress-diff.cjs` 找
     `path.join(logsDir, prefix + "-" + name + ".log")`，`prefix` 缺省从 cur-summary 文件名正则取 `run\d+`
     ⇒ `gui-summary.txt` 取不到 ⇒ prefix 落 `run` ⇒ **找不到任何日志**。
  2. **套件名后缀不一致**：summary 里的套件名带 `.cjs`（如 `phase95-e2e.cjs`），日志名不带
     （`gui-phase95-e2e.log`）⇒ 即便 prefix 对上，`<prefix>-phase95-e2e.cjs.log` 仍匹配不到。
- **后果**（C13 stage 4 §4 与 env_traps 第 9 条）：给了 `--logs` 也拿不到日志 ⇒
  ① `misc`（计数口径漏计）项无法自动校正，只能人工读原始日志；
  ② `lost`（FAIL 未增但 PASS 掉了）无法区分「条件断言 SKIP」与「断言缺失/套件中途挂」
  ⇒ **条件 SKIP 被误报成「必须单跑复核」**，差分结论不可信。
- 红线不变：MCP 工具恒 27、零新增依赖、**不放宽任何既有断言**、不新建回归套件、不碰明文密码页、
  会话持久化语义零改动（`browserTabGroups` / `browserTabOrder` / `host-session.json` /
  `host-history.json` / `host-downloads.json` / `host-clear-data-prefs.json`）。
- 本链**预期不触产品码**（只动 `tools/` 下的工具与自测）⇒ **不触发全量 L1**；
  若 stage 2 意外要改产品码 ⇒ 立即 `blocked` 回人工，不擅自扩写集。

## Stage 1 · 取证与口径裁定（产品码零改动）

- deliverable：`docs/relay/stage-1-inventory.md`。
- 必做：
  - **逐条取证**（带 file:line）：跑批器日志路径与命名（`tools/run-gui-suites.cjs` 的 `LOG_DIR` /
    `gui-<suite>.log` / `gui-summary.txt`）、差分器命名与 prefix 推导（`tools/regress-diff.cjs`）、
    两处不一致的**实际后果**（用 C13 留存的 `C:/Temp/ecclaw-verify/gui-summary.txt` + 113 个 `gui-*.log` 复现）。
  - **写死「日志解析候选序」**：差分器在 `--logs=<dir>` 下，对每个套件名按**确定顺序**尝试候选文件名，
    命中即用并**在输出里打印实际命中的日志路径**；候选全不命中 ⇒ **显式记「未找到日志」**
    （不得静默当成「无 SKIP」⇒ 不得误报「断言缺失」）。
  - **写死套件名归一口径**：`.cjs` 后缀、prefix 样式（`gui-` / `<runXXX>-`）两处如何统一，
    以及**归一只作用文件名匹配，不得改 summary 的键**（键改了会与 prev/cur 对拍脱节）。
  - **写死「什么算漏计」**：`PASS=0 && FAIL=0` 在**日志可读**时按日志校正；在**日志不可读**时必须
    单列为「日志缺失」而不是「必须单跑复核」。
  - **写死「什么算条件 SKIP」**：日志里 `[*] SKIP` / `SKIP` 行数 ≥1 ⇒ 判「条件跳过，非回归」；
    零 SKIP 且 PASS 掉了 ⇒ 才判「断言缺失/套件中途挂」⇒ 必须单跑复核。
  - **写死 Stage 2 写集（逐文件）**：`tools/regress-diff.cjs` + 新增一个**纯 node 自测脚本**
    （如 `tools/regress-diff-selftest.cjs`，零依赖、不起 Electron、不连夹具）；
    若裁定要动 `tools/run-gui-suites.cjs`（改日志命名）必须单独说明理由（**默认不并**，
    改跑批器命名会波及既有日志消费者 ⇒ 登记为下一链候选）。
- **本阶段产品码零改动**。

## Stage 2 · 实施

- deliverable：`docs/relay/stage-2-inventory.md`。
- 验收：
  - 严格按 Stage 1 写集实施；**差分器对既有 CLI 保持向后兼容**
    （`--logs` / `--prefix` / `--related` / `--json` 语义不变，老用法不报错）。
  - **日志解析**：候选序命中即用；输出逐套打印「日志来源」（命中的具体文件 / 未找到）；
    未找到日志时**不得**把条件 SKIP 误判为断言缺失。
  - **前缀样式**：至少同时支持跑批器的 `gui-<suite>.log` 与历史 `<prefix>-<suite>.log` 两种。
  - **自测脚本**：纯 node、零依赖，覆盖至少 6 组命名组合
    （gui- / prefix- / 带 .cjs / 不带 .cjs / 目录内多个前缀 / 日志缺失），
    每组断言「解析结果 + 是否误报」；**自测必须能独立跑通并给出 PASS/FAIL 明细**。
  - **断言强度零放宽**：不删既有分支、不降低既有判据门槛；只**新增**解析能力与可见性。
  - 零新依赖；`pnpm typecheck` 与 `pnpm build` 通过（工具改动不应影响，但须实测）；
    MCP 恒 27；产品码零改动；不动明文密码页；会话持久化语义零改动。
  - 自测与差分器的实跑结果贴进产物（**贴真实输出，不伪造验收证据**）。

## Stage 3 · 实测对拍（真实 gui-summary + 日志目录）

- deliverable：`docs/relay/stage-3-inventory.md`。
- 验收：
  - 用 **C13 留存的真实数据**（`C:/Temp/ecclaw-verify/gui-summary.txt` + 同目录 113 个 `gui-*.log`，
    以及上一轮 summary）对拍：改前 vs 改后**同一输入的差分输出逐项对比**。
  - 必达成的三条：
    ① **条件 SKIP 不再被误报**为「必须单跑复核」；
    ② **计数口径漏计项能被日志自动校正**（或明确判为「日志缺失」，不得含糊）；
    ③ **每个套件的日志来源可见**（命中路径 / 未找到），不再有「静默没读到日志」的面。
  - 差分器输出的**红点归属结论**须逐条复核：确认「同名同数」与「同名不同数」两档判读
    与 AGENTS.md「回归分级」一致（第一百零三阶段的老 bug 不得复发）。
  - **不跑全量 L1**（工具改动不触产品码）；若 stage 2 动了产品码 ⇒ 本阶段必须跑全量 L1 并给新基线。
  - 如实记录：改动后是否**改变了既有红点归属**（只允许「读得更准」，不许「把红读没了」）。

## Stage 4 · 收尾与交接

- deliverable：`docs/relay/stage-4-inventory.md`。
- 验收：更新 `README.md`（新阶段小节 + §8 当前状态）、`task.md`（新阶段）；
  台账经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`；写终版 handoff（仓根，**不提交**）
  与下一链候选；`handoff-*.md` / `prompt-*.md` 不入库；未执行的 git 写操作留给人工验收点。
- 下一链候选至少登记：C13 遗留 ② phase3r 的 2000 上限口径 · ③ whitelist 看门狗 / 票据终态诊断 ·
  ④ poll-subscribe watch 过滤与排空 · ⑤ C12 留项（`DetachedWindowControls` 收口 / 分离窗拖拽区）；
  以及本链若产生的新候选（如「跑批器日志命名统一」若本链没并）。

## 起链（人执行，本文件确认后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "C14 = 回归差分器日志名约定修复：让 tools/regress-diff.cjs 直接消费跑批器产出的 gui-summary.txt 与 gui-<suite>.log，消除「条件 SKIP 被误报成断言缺失/必须单跑复核」与「计数口径漏计无法自动校正」；带自测与一轮实测对拍后收尾。" -MaxStages 4 -PlanDoc docs/plan-relay-next11.md -Runtime cc-haha -StageTitles "1. stage 1 C14 取证与口径裁定（产品码零改动）; 2. stage 2 C14 实施（差分器命名解析与自测）; 3. stage 3 C14 实测对拍（真实 gui-summary + 日志目录）; 4. stage 4 C14 收尾与交接"
```

然后按装置起首环（bash 路径一律正斜杠，隐藏窗口避免控制台弹窗打扰用户）：

```
powershell -NoProfile -WindowStyle Hidden -Command "Start-Process pwsh -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File','F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1','-Runtime','cc-haha','-PromptFile','F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt','-WorkspaceDir','F:/soft/00selfmade/ecclaw','-Execute','-AdoptLock' -WindowStyle Hidden -Wait"
```

⚠️ **不要再钉 `-Model`**（C13 实证：百炼通道已恢复，钉 MiniMax 会撞 20:00 块的 429 用量上限）⇒ 走应用默认模型。
⚠️ `-PlanDoc` 传**仓库相对路径**（传绝对路径会被拼成 `repo_root/abs_path`）。

判活看 `docs/relay/relay-lock.ps1 -Action status` 的 holder 是否为新 session id；
原始输出落 `docs/relay/relay-spawn-output/<session_id>.txt`。

## 铁律提醒

- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；回写前重读 sha256；状态机只允许追加。
- 链上各环不做 git 写（commit / push / tag 是人工验收点）；**禁 `git add -A`**。
- 每环一个阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- 跑 GUI 回归一律沙箱（`ECCLAW_SANDBOX=1` + `tools/start-sandbox-electron.ps1`），禁抢用户前台。
- 长跑批吃光锁 TTL（1800s）：跑批期间由持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳
  （C13 用 `C:\Temp\ecclaw-relay-watchdog.ps1` 代续，可复用）。
- 基线口径与环境纪律见 `AGENTS.md`、`handoff-ecclaw-c13-closeout-2026-12-01.md`。

# 计划 · C18 跑批前夹具世代校验（消除陈旧夹具假红 · C17 §4 · 7.1）

> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。
> 起链由人在本项目会话内执行（命令见 §起链）；本链起链时机 = 额度块刷新后（顶格起链 = 429 打停整链，C15 教训）。

## 目标确认（B33）

- **待追加**：本文件建好时用户尚未明示起链。按 `docs/AGENT-RELAY.md` §14，起链前需把用户裁决**只追加**进本节
  （时间戳 + 裁决原文 + 确认后目标句），随后以确认后的目标句作 `-Target` 跑启动器。
- **2026-12-03 00:06 记录（用户明示，已追加）**
  - 用户裁决原文：「**按 §A 起链**」（在 ecclaw 项目会话内，紧接「选一条候选 → 先建 `docs/plan-relay-next15.md` →
    等我明示再按 §A 起链」那一轮之后；`CLAUDE.md` §A.1 的激活条件由此满足：用户在本项目会话内明确下达起链指令）。
  - 确认后目标句 = 本文件 §目标句（**逐字采用，未作任何改写**）。
  - 目标明确性自检（§14 三条判据全不命中）：① 验收判据可验证（世代判据 = 夹具属主进程 `CreationDate` vs 本轮起点；
    正例 / 7.1 复现负例 / 守卫负例 / EADDRINUSE 静默死检出 四类负例客观可判）；② 范围唯一（单一候选 ⑨，无互斥解读）；
    关键输入齐备（夹具脚本现存位置已实测、跑批器 preflight 接入点已定位、依赖夹具的套件清单可由 Stage 1 复核）
    ⇒ **无需再开一轮 ask_user**，直接进 §A 第 2 步。
  - 额度核对（起链前置）：官方 remains 接口本块（00:00–05:00）`current_interval_remaining_percent` ≈ 99
    ⇒ used ≈ 1%。⚠️ 判读口径澄清：`quota-guard-cache.json` 里的 `"used":1.0` 是**已用 1%**（`used = 100 − 剩余百分比`），
    **不是 100%**；本块充裕（顶格起链 = 429 打停整链，C15 教训）。
  - 其余前置（2026-12-03 00:05 实测）：`docs/relay.json` **不存在**（已腾位）· 链锁 `LOCK_FREE` ·
    9223 / 9231 / 9238 / 9239 / 8897 / 8898 **全部无 LISTENING** · HEAD `da3c66b`（与远端一致）· 工作树仅
    本计划文档 + 5 个「不提交也不删」历史遗留文件。
- 计划文档内容属人工验收点：链上各环**禁止提问、禁止改计划内容**，中途新歧义一律写 `blocked`。

## 背景与基线

- C17 已收官并人工提交 + push（HEAD `da3c66b`，两笔 `6624faf` + `da3c66b`，远端已核对；`git log` 与
  `git ls-remote` 一致）。
- **活台账已腾位**：`docs/relay.json` **不存在** ⇒ 启动器可 bootstrap；链锁 `LOCK_FREE`
  （`relay-lock.ps1 -Action status` = `LOCK_FREE path=F:\soft\00selfmade\ecclaw\docs\relay\.relay.lock`）。
- 工作树只剩 5 个「不提交也不删」的历史遗留未跟踪文件（见 §铁律提醒）。
- **L1 基线 = 3263 PASS / 8 FAIL / 5 SKIP（107 套 · ZERO=0 · 缺段=0）**（C13 run191；C14–C17 均未触产品码 ⇒ 基线未变）。
- 端口现状（2026-12-02 实测）：9223 / 9231 / 9238 / 9239 / 8897 / 8898 **均无 LISTENING**；8897/8898 夹具进程**未在跑**。

### 问题（C17 §4 · 7.1，已实锤）

- 跑批前需人工起 8897 / 8898 两个 HTTP 夹具（`C:/Temp/ecclaw-verify/fixture-writer.cjs` = 8897、
  `C:/Temp/ecclaw-verify/fixture-server.cjs` = 8898）。**这两个脚本只存在于 Temp，仓内无副本**。
- 本轮起新夹具时旧夹具仍占着端口 ⇒ 新夹具 `EADDRINUSE` **静默死掉** ⇒ 跑批连到的仍是**上一轮**的夹具
  （pid 527324/530088，CreationDate 09:18:29）⇒ `agent-guard` 记成 **2/5**（假红）；杀掉旧夹具重起
  （pid 329276/329288，18:02:23）后 `agent-guard` 翻成 **PASS=7 / FAIL=0**。
- 性质 = **环境态假红**（不是产品缺陷、不是工具缺陷）。当前**没有任何自动世代校验**：全靠人记得起夹具、
  且「起了」不等于「起活了」（EADDRINUSE 静默退出无人知晓）。
- 影响面：8897 族 8 套（`agent-guard` `agent-two-stage` `scope` `two-stage` `whitelist` `login-state`
  `export-guard` `phase3m`）+ 8898 族 7 套（`phase95` `phase3o` `phase3p` `phase3r` `phase3t`
  `poll-subscribe` `sse` `event-replay` `event-summary` `phase105` `phase106`）**全部依赖夹具**。

### 候选过期铁律

- 上述行号 / 现象来自 C17 stage 1–4 取证（HEAD `98a70f4`..`da3c66b`）。**现状必须由 Stage 1 在当前 HEAD
  `da3c66b` 上实测复核**（夹具脚本内容、端口归属、套件依赖清单、跑批器 preflight 接入点都可能已漂移）。
- 若 Stage 1 取证证明问题已被顺带修掉 ⇒ 按停链条件写 `status=blocked` 交人工重新选题，**不得自行换题**。

## 目标句（起链时作 `-Target`）

> **C18 = 跑批前夹具世代校验（消除 C17-7.1 陈旧夹具假红）：把 8897/8898 夹具脚本纳入仓内
> `tools/fixtures/`（可复现，不再依赖 Temp 里的散落副本），并新增夹具生命周期管理工具（status / ensure / restart
> + 世代清单落盘：端口 → 属主 pid + CreationDate + 脚本哈希 + 启动时刻）；跑批器开跑前做**夹具世代 preflight** ——
> 夹具缺失或世代属上一轮（属主进程 CreationDate 早于本轮起点）时**精确重起**（只杀「命令行匹配 fixture 脚本名」
> 的端口属主进程，其它一律不碰），重起失败 ⇒ **显著告警并拒绝开跑**（fail-closed，不产出错误基线）；
> 配套自测 + REAL 族定向实测后收尾。产品码与套件零改动。**

## 红线与写集

- 红线不变：MCP 工具恒 **27**、零新增依赖（只用 node 内置 + `node:net` + PowerShell `Get-CimInstance`）、
  **不放宽任何既有断言**、不新建套件文件、产品码零改动、明文密码页不做（安全红线）、已保存密码不做（无后端）。
- 预期写集（逐文件，Stage 1 可逐条裁定增删，但**不得越出本清单**）：
  - `tools/run-gui-suites.cjs`（preflight + 夹具生命周期接入）
  - `tools/fixture-guard.cjs`（**新**：status / ensure / restart + 世代清单）
  - `tools/fixtures/fixture-writer.cjs`、`tools/fixtures/fixture-server.cjs`（**新**：仓内副本，逐字取自 Temp）
- **禁改**：`electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/regress-diff*.cjs`、
  `tools/lib/**`、`docs/relay/*.ps1`、`package.json`。若取证/实施必须改产品码或套件 ⇒ 立即 `blocked` 回人工。

## Stage 1 · 取证与口径裁定（工具链零改动）

- deliverable：`docs/relay/stage-1-inventory.md`。
- 必做：
  1. **在 HEAD `da3c66b` 上实测复核**：两个夹具脚本的当前内容与端口占用方式（`Get-NetTCPConnection` 取
     `OwningProcess` → `Get-CimInstance Win32_Process` 取 `CreationDate` / `CommandLine`）；`tools/suites/**` 里
     依赖 8897/8898 的**完整套件清单**（逐条 file:line）；跑批器现有 preflight 接入点（`ensureLogDir` 在哪、
     取互斥锁在哪、`precleanPort` 的位置与语义）。
  2. **确定性复现 7.1**（真实证据）：先起夹具 → 再起第二个（`EADDRINUSE` 静默死、命令返回 0 或无输出）→
     跑批连到旧夹具 → `agent-guard` 记成 2/5；杀掉旧夹具重起 → 7/0。命令 + 真实输出落产物，不许「据说」。
  3. **裁定世代判据**（写死）：以「夹具属主进程 `CreationDate` ≥ 本轮起点」为新鲜判据（起点 = 跑批器进程启动时刻），
     并说明为何不用「端口有应答」当判据（陈旧实例同样应答，与 C17 的 `cdpAlive` 坑同源）；
     裁定世代清单的**存放位置与格式**（建议 `ECCLAW_LOG_DIR/fixture-generation.json`，含 generationId / 端口 →
     {pid, creationDate, scriptSha256, startedAt}）；裁定「重启夹具」与「拒绝开跑」的**先后与阈值**。
  4. **裁定杀进程的安全边界**（写死）：只杀「`Get-CimInstance` 的 `CommandLine` 匹配 fixture 脚本名」的端口属主；
     属主不是 fixture ⇒ **不杀**、显著告警、拒绝开跑（fail-closed）。禁按端口裸杀。
  5. **裁定夹具脚本入仓方式**：仓内副本逐字取自 Temp 现有副本（含端口硬编码 8897/8898）；裁定仓内副本与 Temp 副本
     **漂移时以谁为准**（建议：仓内为准，Temp 副本视为派生物，工具显式提示二者哈希不一致）。
  6. **裁定跑批器接入点**：preflight 必须在**取互斥锁之前**还是之后（`LOCK_FILE` 在 `LOG_DIR` 里，`ensureLogDir`
     先于取锁，C16 已定此序）；preflight 失败 ⇒ **不得**产出 summary/不得开跑（fail-closed），且**不得**改变
     「端口残留不改退出码」的既有语义（C17 契约）——两者是不同面，须在产物中写明差异。
  7. **写死 Stage 2 写集（逐文件）**。
  8. **禁改**：`tools/suites/**`、一切产品码；若取证/实施必须改套件或产品码 ⇒ 立即 `blocked` 回人工。
- **本阶段工具链零改动**（只读取证 + 最小实验；实验起的夹具必须当场收干净并留证）。

## Stage 2 · 实施（工具链，产品码零改动）

- deliverable：`docs/relay/stage-2-inventory.md`。
- 验收：
  - 严格按 Stage 1 裁定与写集实施；**CLI 向后兼容**：`node tools/run-gui-suites.cjs [套件名…]` / `--list` /
    `--only=` / `ECCLAW_LOG_DIR`（含 C16 的 `ensureLogDir` 语义）/ `gui-runner.lock` / `gui-run-scope.json` 落盘 /
    SELF/ISOLATED/REAL 三表分流 / REAL_PHASE_PLANS 多段语义**全不变**；既有环境变量语义不清零。
  - 新增：**夹具世代 preflight**（缺失 / 陈旧 ⇒ 精确重起；重起失败 ⇒ 显著告警 + 拒绝开跑）；
    **世代清单**落盘（端口 → pid / CreationDate / 脚本哈希 / 启动时刻）；`tools/fixture-guard.cjs` 提供
    `status` / `ensure` / `restart` 三个动作（人工也能用，退出码语义写进产物）。
  - 告警/校验输出**不得污染既有 summary 计数口径**（C15 的 PASS/FAIL/SKIP/ZERO 恒写语义、C16 的 scope 落盘
    逐字不变、差分器正则 `^(\S+): PASS=` 命中 0）。
  - **不放宽任何既有断言**；`node tools/run-gui-suites-selftest.cjs` 必须仍 **87/87**（或更高），
    `node tools/regress-diff-selftest.cjs` 必须仍 **72/72**（未动差分器时不受影响，须实测）。
  - 自测覆盖形态矩阵（夹具缺失 / 夹具新鲜 / 夹具陈旧 / 属主非 fixture ⇒ 不杀且告警 / 重起失败 ⇒ 拒绝开跑 /
    EADDRINUSE 静默死 ⇒ 检出），**不起 Electron 为佳**，需起夹具时用仓内副本。
  - 零新依赖；`pnpm typecheck` / `pnpm build` 通过（预期不受影响，须实测）；MCP 恒 27；产品码与套件零改动。

## Stage 3 · 实测对拍（REAL 族定向重跑 + 负例）

- deliverable：`docs/relay/stage-3-inventory.md`。
- 验收：
  - **正例**：跑批前夹具已在本轮起 ⇒ preflight 判定新鲜 ⇒ **不重启**（不产生多余进程变更）。
  - **核心负例（复现 C17 7.1）**：人为用旧夹具（`CreationDate` 早于本轮起点）占住 8897/8898 ⇒ preflight 判定
    陈旧 ⇒ 精确重起（属主命令行匹配才杀）⇒ 跑批后 `agent-guard` **PASS=7 / FAIL=0**（C17 实测对照值）。
  - **守卫负例**：把 8897 换成一个**非 fixture** 进程占端口 ⇒ preflight 必须 **fail-closed 告警 + 拒绝开跑**，
    且**不得杀**该进程（杀完复查 pid 仍在）。
  - **EADDRINUSE 静默死检出**：复刻「起第二个夹具静默死」场景 ⇒ 必须被 preflight 检出（世代不符）而不是带病开跑。
  - 定向重跑受影响族：8897 族 8 套（`agent-guard` `agent-two-stage` `scope` `two-stage` `whitelist` `login-state`
    `export-guard` `phase3m`）+ 8898 族 7 套（`phase95` `phase3o` `phase3p` `phase3r` `phase3t` `poll-subscribe`
    `sse` `event-replay` `event-summary` `phase105` `phase106`，取 Stage 1 实测清单为准）——
    `ECCLAW_SANDBOX=1` + 沙箱启动器 + 禁第二个 ecclaw 实例；**9223（用户自己的实例）全程零触碰**。
  - **端口收尾核验**：跑批结束后 `Get-NetTCPConnection -LocalPort 9238 -State Listen` 为空、残留 electron 归 0
    （C17 契约不被本链破坏）；夹具进程按裁定处置（留或停，写进产物）。
  - 自测双套件复跑全绿；**不跑全量 L1**（改动不触产品码）⇒ L1 基线维持 3263 / 8 / 5；
    若 Stage 2 意外动了产品码 ⇒ 本阶段必须跑全量 L1 并给新基线。
  - 如实记录新发现；长跑批期间持锁者定期 `relay-lock.ps1 -Action renew`（TTL 1800 s）。

## Stage 4 · 收尾与交接

- deliverable：`docs/relay/stage-4-inventory.md`。
- 验收：更新 `README.md`（新阶段小节 §5.168 + §8 当前状态）、`task.md`（第一百六十三阶段）；
  台账经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`（`stage_done` 与 `set_status=done` **同一笔**）；
  写终版 handoff（仓根，**不提交**）；未执行的 git 写操作留给人工验收点；
  C17 同名产物按惯例先归档为 `stage-N-c17-inventory.md` 再覆盖（复制，不删原件）。
- 下一链候选至少登记：⑩ 中文告警的**日志捕获代码页**（GBK ⇒ UTF-8，C17 7.3）· ① `phase3r` C2 的 2000 上限口径 ·
  ② `whitelist` 看门狗 / 票据终态 · ③ `poll-subscribe` watch 过滤与排空 · ④ `agent-two-stage` 超时归因 ·
  ⑤ C12 留项（需人工批准写集）· ⑥ 跑批器**按轮分子目录**（须连带保住 `gui-runner.lock` 的跨轮互斥与差分器
  三道校验口径）· ⑦ 差分器 `--scope=` 显式路径负例 · ⑧ 两个既有红点根因取证 ＋ 本链新发现。

## 起链（人执行，本文件确认后；时机 = 额度块刷新后）

前置核对（activation 会话执行）：`docs/relay.json` 不存在（已腾位）· `relay-lock.ps1 -Action status` = LOCK_FREE ·
9223 / 9231 / 9238 / 9239 / 8897 / 8898 空闲（**9223 是用户自己的实例，别碰**）。

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "C18 = 跑批前夹具世代校验（消除 C17-7.1 陈旧夹具假红）：8897/8898 夹具脚本纳入仓内 tools/fixtures/（可复现），新增夹具生命周期管理工具（status/ensure/restart + 世代清单落盘 pid/CreationDate/脚本哈希），跑批器开跑前做夹具世代 preflight —— 缺失或世代属上一轮则精确重起（只杀命令行匹配 fixture 脚本名的端口属主），重起失败则显著告警并拒绝开跑（fail-closed）；配套自测 + REAL 族定向实测后收尾；产品码与套件零改动。" -MaxStages 4 -PlanDoc docs/plan-relay-next15.md -Runtime cc-haha -StageTitles "1. stage 1 C18 取证与口径裁定（夹具生命周期/世代判据，工具链零改动）; 2. stage 2 C18 实施（夹具入仓 + 世代清单 + preflight + 自测）; 3. stage 3 C18 实测对拍（正例 + 7.1 复现负例 + 守卫负例 + REAL 族定向重跑）; 4. stage 4 C18 收尾与交接"
```

然后按装置起首环（bash 路径一律正斜杠，隐藏窗口避免控制台弹窗打扰用户）：

```
powershell -NoProfile -WindowStyle Hidden -Command "Start-Process pwsh -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File','F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1','-Runtime','cc-haha','-PromptFile','F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt','-WorkspaceDir','F:/soft/00selfmade/ecclaw','-Execute','-AdoptLock' -WindowStyle Hidden -Wait"
```

⚠️ **不要钉 `-Model`**（C13 实证钉 MiniMax 撞 429）⇒ 走应用默认模型。
⚠️ `-PlanDoc` 传**仓库相对路径**（绝对路径会被拼成 `repo_root/abs_path`）。
⚠️ 起环若首环 429 秒死（`relay-spawn-output/<session>.txt` 里 `num_turns=1` 且 `is_error=true`），按恢复三步：
驱动会自动改写台账 `next_session_id` 与 prompt 的 `RELAY_SESSION_ID` ⇒
`relay-lock.ps1 -Action acquire -Stage 1 -SessionId <新 id>` → 重跑 relay-spawn（同上命令）→ 核夹具 8897/8898。
判活看 `relay-lock.ps1 -Action status` 的 holder 是否为新 session id；原始输出落
`docs/relay/relay-spawn-output/<session_id>.txt`。

## 铁律提醒

- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；回写前重读 sha256；状态机只允许追加（闸门参数是
  `-Patch` / `-ExpectSha256`，**不是** `-PatchFile` / `-Sha256`）。
- 链上各环不做 git 写（commit / push / tag 是人工验收点）；**禁 `git add -A`**
  （工作树有 5 个「不提交也不删」的历史遗留未跟踪文件：`electron/shared/types.js`、
  `electron/shared/clear-data.js`、`src/logo_ec.psd`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`）。
- 每环一个阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- 跑 GUI 回归一律沙箱（`ECCLAW_SANDBOX=1` + `tools/start-sandbox-electron.ps1`），禁抢用户前台；
  跑批期间禁第二个 ecclaw 实例；**9223 不碰**。
- 端口占用判定用 **TCP connect**（禁 `cdpAlive`：陈旧实例同样应答 `/json/version`）。
- 长跑批吃光锁 TTL（1800 s）：跑批期间由持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳。
- 额度纪律：起链放在额度块刷新后（C15 教训 = 顶格起链 429 打停整链）。
- 基线口径与环境纪律见 `AGENTS.md`、`handoff-ecclaw-c17-done-2026-12-02.md`。

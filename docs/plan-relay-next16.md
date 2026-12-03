# 计划 · C19 跑批日志捕获代码页统一（GBK ⇒ UTF-8 · C17 §7.3）

> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。
> 起链由人在本项目会话内执行（命令见 §起链）；本链起链时机 = 额度块刷新后（顶格起链 = 429 打停整链，C15 教训）。

## 目标确认（B33）

- **待追加**：本文件建好时用户尚未明示起链。按 `docs/AGENT-RELAY.md` §14，起链前需把用户裁决**只追加**进本节
  （时间戳 + 裁决原文 + 确认后目标句），随后以确认后的目标句作 `-Target` 跑启动器。
- **前置实测（2026-12-03，激活会话核过，非裁决）**：`docs/relay.json` **不存在**（C18 活台账已 move 归档为
  `docs/relay/ledger-moved-2026-12-03-phase163c18chain.json`，sha256 `6429b134…a0e3`，与
  `docs/relay/ledger-archive-2026-12-03-phase163c18chain.json` 逐字相同）· 链锁 `LOCK_FREE` ·
  9223 / 9231 / 9238 / 9239 / 8897 / 8898 **全部无 LISTENING** · HEAD `f83fa0f`（local == `origin/main`）·
  额度块（至 10:00）`used=22%`（= **已用 22%**，口径 `used = 100 − 剩余百分比`）· 工作树仅
  `docs/plan-relay-next16.md`（本文件）+ 5 个「不提交也不删」历史遗留文件。
- 目标明确性预判（§14 三条判据供起链时复核）：① 验收判据可验证（编码回退后中文输出**逐字正确**、
  负例**可复现**乱码，机器可判）；② 范围唯一（单一候选 ⑨，无互斥解读）；③ 关键输入齐备
  （C17 §7.3 现象、C18 §5 候选登记、仓内捕获点清单可由 Stage 1 实测复核）⇒ **无需再开一轮 ask_user**，
  直接进 §A 第 2 步。
- 计划文档内容属人工验收点：链上各环**禁止提问、禁止改计划内容**，中途新歧义一律写 `blocked`。

### 用户裁决（2026-12-03 09:54:01 +08:00 · 激活会话 · 已采信）

- **激活条件成立**（`CLAUDE.md` §A.1）：用户在**本项目会话内**明示起链并给出必做清单 ⇒ 满足「本项目 + 用户明确指令」。
- **裁决原文（逐字）**：

  > 承接 F:\soft\00selfmade\ecclaw\handoff-ecclaw-c19-plan-2026-12-03.md（基线：HEAD f83fa0f 已 push；docs/relay.json 已 move 腾位；docs/plan-relay-next16.md 已建好未提交；锁 LOCK_FREE；端口全空；额度 used=22%）。
  > 必做：① 把起链裁决只追加进 F:\soft\00selfmade\ecclaw\docs\plan-relay-next16.md 的「目标确认（B33）」节（时间戳+原文+确认后目标句）；② 起链前复核额度/台账/锁/端口；③ 跑 start-relay.ps1 -Target "<计划文档 §目标句 逐字>" -MaxStages 4 -PlanDoc docs/plan-relay-next16.md -Runtime cc-haha -StageTitles "..."；④ 拿到 session_id 后 adopt 锁 + relay-spawn -Execute -AdoptLock 起首环。
  > 禁止：钉 -Model；-PlanDoc 传绝对路径；git add -A；链环自行改计划文档内容。

- **确认后目标句（`-Target` 逐字取值 = 本文件 §目标句 折行合并版，与 §起链 命令内字符串逐字一致）**：

  > C19 = 跑批日志捕获代码页统一（消除 C17-7.3 中文告警乱码）：把「PowerShell 子进程输出 ⇒ Node 侧捕获」与「Node 输出 ⇒ PowerShell 侧捕获」两条边界的编码口径统一到 UTF-8 —— 跑批器捕获 powershell.exe 输出时按「先试 UTF-8、失败再按 GBK 解码」回退（用 Node 内置 TextDecoder('gbk')，零新增依赖），必要时在被捕获的 .ps1 侧显式设定 [Console]::OutputEncoding = UTF8；对 !! 告警行给出 ASCII 兜底（或明确裁定不改），保证任何代码页下关键信息（端口号 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次）都可读；配套自测 + 正负例实测后收尾；产品码与套件零改动。

- **起链前复核（激活会话实测 · 2026-12-03 09:54 +08:00）**：额度 `%TEMP%\quota-guard-cache.json`
  `used=35.0`（= **已用 35%**，块边界 10:00，缓存龄 40 s ⇒ 新鲜，**远低于 80% 提醒线**）·
  `docs/relay.json` **不存在**（可 bootstrap，**不会 exit 3**）· 锁 `LOCK_FREE`（`docs/relay/.relay.lock`）·
  9223 / 9231 / 9238 / 9239 / 8897 / 8898 **全部无 LISTENING**（9223 = 用户自己的实例，**不碰**）·
  HEAD `f83fa0f`（local == `origin/main`）· 工作树未跟踪 = 本文件 + 5 个「不提交也不删」历史遗留文件。
- **起链参数裁决**：`-MaxStages 4` · `-PlanDoc docs/plan-relay-next16.md`（**仓库相对路径**，禁绝对路径）·
  `-Runtime cc-haha` · **不钉 `-Model`**（C13 实证钉 MiniMax 撞 429 ⇒ 走应用默认模型）· `-StageTitles` 取本文件 §起链 内四段逐字值。
- **额度时机说明**：本文件抬头写「时机 = 额度块刷新后」，实测当前块（05:00–10:00）`used=35%` 且 **10:00 即刷新** ⇒
  此刻起链不是顶格起链（顶格 = 429 打停整链，C15 教训），且首环跨过 10:00 即进入新块 ⇒ 裁决为**即刻起链**。

## 背景与基线

- C18 已收官并人工提交 + push（两笔 `5e8b19b` fix(tools) + `f83fa0f` docs(relay)，远端已核对；`git log` 与
  `git ls-remote` 一致）。**活台账已腾位**（`docs/relay.json` 不存在 ⇒ 启动器可 bootstrap）。
- **L1 基线 = 3263 PASS / 8 FAIL / 5 SKIP（107 套 · ZERO=0 · 缺段=0）**（C13 run191；C14–C18 均未触产品码
  ⇒ 基线未变）。
- 跑批器自测基线 = **110/0**（C18 起，基线 87/87 只增不松）；差分器自测 = **72/0**（逐字不变）。
- 跑批器当前 HEAD 版本：`tools/run-gui-suites.cjs`（含 C18 preflight 钩子）。

### 问题（C17 §7.3，已实锤但未修）

- **现象**：C17 stage 3 用 PowerShell 控制台捕获 node 的中文输出时出现乱码（`宸查娆呴悊锛…`），
  而**跑批器自身经 bash 重定向落盘的日志中文完全正常** ⇒ 属**控制台代码页捕获**问题（PS5.1 按 GBK/936 读
  UTF-8 字节），**不是产品缺陷**；当时只影响「从 PS 控制台转取 node 中文输出」的取证姿势。
- **仓内可复现的捕获边界（Stage 1 必须逐条坐实并给 file:line）**：
  1. **方向 A · Node 捕获 PowerShell 输出**：`tools/run-gui-suites.cjs` 多处用
     `execFileSync/spawnSync(..., { encoding: 'utf8' })` 捕获 `powershell.exe` 的 stdout —— 已知候选点：
     `startRealProfileInstance`（起沙箱实例）、`stopPort`（停沙箱实例）、`cdpAlive`（探端口）、`findPortOwnerPids`
     （取属主）。而 `tools/start-sandbox-electron.ps1` 的失败路径 `throw "找不到 electron.exe：…"` /
     `throw "无法创建/打开虚拟桌面 …"` 是**中文**，PS5.1 输出为 **GBK 字节** ⇒ 被按 UTF-8 解码 ⇒
     **错误文案变乱码 ⇒ 排障时看不到真实原因**（这是本链要修的**主锚点**）。
  2. **方向 B · PowerShell 捕获 Node 输出**：任何 `.ps1` 包装器读取 node 的 UTF-8 stdout（PS 控制台按 GBK 解 ⇒ 乱码）。
     仓内 `tools/*.ps1`、`tools/lib/launch-sandbox-instance.cjs` 是否有此路径，Stage 1 须实测坐实。
  3. **方向 C · 人读产物**：`gui-summary.txt` / `gui-*.log` 由 node 以 UTF-8 落盘（**本来就正确**），
     但用 PS5.1 默认 `Get-Content`（按 ANSI/GBK 读）查看 ⇒ 乱码。
- **性质**：**工具侧 / 取证侧的编码边界问题**，产品码与套件零缺陷 ⇒ 本链预期**产品码零改动**。
- **本链的「不改产品行为」红线**：只改**捕获/解码口径**与（条件性）`.ps1` 的输出编码设置；
  **不得**改任何告警文案的**语义**，**不得**改 summary 格式，**不得**改退出码语义。

### 候选过期铁律

- 上述 file:line / 现象来自 C17 stage 3 与 C18 收官台账（HEAD `da3c66b`..`f83fa0f`）。**现状必须由 Stage 1 在
  当前 HEAD `f83fa0f` 上实测复核**（捕获点清单、`.ps1` 的中文输出位置、runner 的解码参数都可能已漂移）。
- 若 Stage 1 取证证明问题已被顺带修掉 ⇒ 按停链条件写 `status=blocked` 交人工重新选题，**不得自行换题**。

## 目标句（起链时作 `-Target`）

> **C19 = 跑批日志捕获代码页统一（消除 C17-7.3 中文告警乱码）：把「PowerShell 子进程输出 ⇒ Node 侧捕获」
> 与「Node 输出 ⇒ PowerShell 侧捕获」两条边界的编码口径统一到 UTF-8 —— 跑批器捕获 `powershell.exe` 输出时
> 按「先试 UTF-8、失败再按 GBK 解码」回退（用 Node 内置 `TextDecoder('gbk')`，零新增依赖），必要时在被捕获的
> `.ps1` 侧显式设定 `[Console]::OutputEncoding = UTF8`；对 `!!` 告警行给出 ASCII 兜底（或明确裁定不改），
> 保证任何代码页下关键信息（端口号 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次）都可读；
> 配套自测 + 正负例实测后收尾。产品码与套件零改动。**

## 红线与写集

- 红线不变：MCP 工具恒 **27**、零新增依赖（只用 node 内置 `TextDecoder` + 既有 `powershell.exe`）、
  **不放宽任何既有断言**、不新建套件文件、产品码零改动、**不改 C17 的告警文案语义**、
  明文密码页不做（安全红线）、已保存密码不做（无后端）。
- 预期写集（逐文件，Stage 1 可逐条裁定增删，但**不得越出本清单**）：
  - `tools/run-gui-suites.cjs`（PS 子进程输出捕获的解码口径）
  - `tools/run-gui-suites-selftest.cjs`（**只增不改**：既有 110 条逐字保留 + 编码回退用例）
  - `tools/start-sandbox-electron.ps1`、`tools/stop-sandbox-electron.ps1`（**条件性**：仅当 Stage 1 证明
    需要在 PS 侧设 `[Console]::OutputEncoding`；**禁改 BOM / 换行口径 / CLI / 语义 / 输出行格式**）
  - `tools/lib/launch-sandbox-instance.cjs`（**条件性**：仅当 Stage 1 证明该文件存在同方向的 PS 捕获）
- **禁改**：`electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/regress-diff*.cjs`、
  `tools/fixtures/**`、`tools/fixture-guard.cjs`、`docs/relay/*.ps1`、`package.json`。
  若取证/实施必须改产品码或套件 ⇒ 立即 `blocked` 回人工。

## Stage 1 · 取证与口径裁定（工具链零改动）

- deliverable：`docs/relay/stage-1-inventory.md`。
- 必做：
  1. **在 HEAD `f83fa0f` 上实测复核**：仓内**所有** Node↔PowerShell 的输出捕获点（逐条 file:line，
     方向 A/B/C 各归类）；`.ps1` 里会真正输出到 stdout/stderr 的**中文**位置（逐条 file:line）。
  2. **确定性复现乱码**（真实证据，命令 + 真实输出落产物，不许「据说」）：
     - 正例 A：让 `tools/start-sandbox-electron.ps1` 在缺 `electron.exe` 的条件下抛中文 `throw`
       （用**临时**隔离目录，**不得**动仓内脚本语义），看 Node 侧捕获到的错误文案是否是乱码；
     - 正例 B：用 PS5.1 默认代码页 `Get-Content` 读 `gui-summary.txt` 里的中文告警行 ⇒ 复现乱码；
     - 对照：同一段中文经 bash 重定向落盘 ⇒ **正常**（证明「落盘正确、捕获出错」）。
  3. **裁定编码回退判据（写死）**：UTF-8 解码出现 U+FFFD ⇒ 用 `TextDecoder('gbk')` 重解；
     **判据必须逐字写死**（含「纯 ASCII 输出不受影响」「已是合法 UTF-8 的中文不得被二次重解」两条负例），
     禁靠启发式猜测。
  4. **裁定是否需要改 `.ps1` 侧**：若 PS 侧显式 `[Console]::OutputEncoding = UTF8` 才能根治方向 B ⇒ 写明改哪个
     文件、改哪一行；**并写死 BOM / 换行铁律**（PS5.1 把无 BOM 的 UTF-8 `.ps1` 按 GBK 读会**吞 LF** ⇒
     端口漂、多实例假红，C17 踩坑；改 `.ps1` 时**必须保持原有 BOM / CRLF / LF 口径**）。
  5. **裁定 `!!` 告警行是否需要 ASCII 兜底**：若 UTF-8 回退已保证告警行在任何捕获路径下可读 ⇒
     **明确写「不改文案」**（避免动 C17 契约）；确需改 ⇒ 写死改法，且告警行**必含**四项关键信息不变。
  6. **写死 Stage 2 写集（逐文件）**。
  7. **禁改**：`tools/suites/**`、一切产品码；若取证/实施必须改套件或产品码 ⇒ 立即 `blocked` 回人工。
- **本阶段工具链零改动**（只读取证 + 最小实验；实验产物只写 `C:\Temp\ecclaw-verify\`，当场收干净并留证）。

## Stage 2 · 实施（工具链，产品码零改动）

- deliverable：`docs/relay/stage-2-inventory.md`。
- 验收：
  - 严格按 Stage 1 裁定与写集实施；**CLI 向后兼容**：`node tools/run-gui-suites.cjs [套件名…]` / `--list` /
    `--only=` / `ECCLAW_LOG_DIR`（含 C16 的 `ensureLogDir` 语义）/ `gui-runner.lock` / `gui-run-scope.json` 落盘 /
    SELF/ISOLATED/REAL 三表分流 / REAL_PHASE_PLANS 多段语义 / **C18 的 preflight 钩子**（CLI 逐字不变）**全不变**。
  - 新增：**统一的 PS 输出捕获/解码层**（UTF-8 优先 + GBK 回退，判据与 Stage 1 逐字一致）；
    （条件性）`.ps1` 侧 `[Console]::OutputEncoding = UTF8`；**告警文案语义不动**（除非 Stage 1 裁定要加 ASCII 兜底）。
  - **不得**改变既有输出口径：`gui-summary.txt` 格式、`^(\S+): PASS=` 命中数、退出码语义
    （`bad ? 1 : 0`；preflight 中止仍为 exit 2）、`!!` 告警行的必含四项（端口号 / 是否仍 LISTENING /
    残留 pid / 已尝试处置轮次）**逐字不变**。
  - **不放宽任何既有断言**；`node tools/run-gui-suites-selftest.cjs` 必须仍 **110/110**（或更高），
    `node tools/regress-diff-selftest.cjs` 必须仍 **72/72**（未动差分器时须实测）。
  - 自测覆盖编码矩阵（纯 ASCII 输出不受影响 / 合法 UTF-8 中文不二次重解 / GBK 字节正确回退 /
    U+FFFD 判据命中 / 混合内容），**不起 Electron 为佳**。
  - 零新依赖；`pnpm typecheck` / `pnpm build` 通过（预期不受影响，须实测）；MCP 恒 27；产品码与套件零改动。

## Stage 3 · 实测对拍（正例 + 负例 + 回归抽样）

- deliverable：`docs/relay/stage-3-inventory.md`。
- 验收：
  - **正例**：中文 PS 输出被捕获后**逐字正确**（不含 U+FFFD、不含 `宸查` 类 mojibake）；同一输出多次捕获
    **逐字一致**（幂等）。
  - **核心负例**：PS5.1 默认代码页读 UTF-8 产物 ⇒ **仍复现乱码**（证明问题客观存在），
    而修复后的捕获路径**不复现**；PS 侧未设 UTF-8 时 Node 侧回退**兜底生效**。
  - **回归抽样**：REAL 族抽 N 套（Stage 1 裁定 N，建议 ≥3 且至少含一个依赖 8898 的套件）· `ECCLAW_SANDBOX=1` +
    沙箱启动器 + 禁第二个 ecclaw 实例；**9223（用户自己的实例）全程零触碰**；
    `gui-summary.txt` 的套件行与 C13 run191 基线**逐字一致**（零新增红、零新增绿）。
  - **自测双套件复跑全绿**；**不跑全量 L1**（产品码零改动）⇒ L1 基线维持 **3263 PASS / 8 FAIL / 5 SKIP（107 套）**；
    若 Stage 2 意外动了产品码 ⇒ 本阶段必须跑全量 L1 并给新基线。
  - **端口收尾核验**：跑批结束后 `Get-NetTCPConnection -LocalPort 9238 -State Listen` 为空、残留 electron 归 0；
    8897/8898 夹具按 C18 preflight 口径处置（留或停，写进产物）。
  - 如实记录新发现；长跑批期间持锁者定期 `relay-lock.ps1 -Action renew`（TTL 1800 s）。

## Stage 4 · 收尾与交接

- deliverable：`docs/relay/stage-4-inventory.md`。
- 验收：更新 `README.md`（新阶段小节 §5.169 + §8 当前状态）、`task.md`（第一百六十四阶段）；
  台账经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`（`stage_done` 与 `set_status=done` **同一笔**）；
  写终版 handoff（仓根，**不提交**）；未执行的 git 写操作留给人工验收点；
  C18 同名产物按惯例先归档为 `stage-N-c18-inventory.md` 再覆盖（复制，不删原件）。
- 下一链候选至少登记（C18 §5 未取用者 + 本链新发现）：
  ① `phase3r` C2 的 2000 上限口径 · ② `whitelist` 看门狗 / 票据终态 · ③ `poll-subscribe` watch 过滤与
  `watch_stop` 排空 · ④ `agent-two-stage` 超时归因 · ⑤ C12 留项（**需人工批准写集**）· ⑥ 跑批器**按轮分子目录**
  （须连带保住 `gui-runner.lock` 的跨轮互斥与差分器三道校验口径）· ⑦ 差分器 `--scope=` 显式路径负例 ·
  ⑧ 两个既有红点根因取证 · ⑩ 世代清单加 `previousState` · ⑪ 自测与在位夹具的秩序 + C17 那 5 条红的真因取证
  ＋ 本链新发现。

## 起链（人执行，本文件确认后；时机 = 额度块刷新后）

前置核对（activation 会话执行）：`docs/relay.json` 不存在（已腾位）· `relay-lock.ps1 -Action status` = LOCK_FREE ·
9223 / 9231 / 9238 / 9239 / 8897 / 8898 空闲（**9223 是用户自己的实例，别碰**）。

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "C19 = 跑批日志捕获代码页统一（消除 C17-7.3 中文告警乱码）：把「PowerShell 子进程输出 ⇒ Node 侧捕获」与「Node 输出 ⇒ PowerShell 侧捕获」两条边界的编码口径统一到 UTF-8 —— 跑批器捕获 powershell.exe 输出时按「先试 UTF-8、失败再按 GBK 解码」回退（用 Node 内置 TextDecoder('gbk')，零新增依赖），必要时在被捕获的 .ps1 侧显式设定 [Console]::OutputEncoding = UTF8；对 !! 告警行给出 ASCII 兜底（或明确裁定不改），保证任何代码页下关键信息（端口号 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次）都可读；配套自测 + 正负例实测后收尾；产品码与套件零改动。" -MaxStages 4 -PlanDoc docs/plan-relay-next16.md -Runtime cc-haha -StageTitles "1. stage 1 C19 取证与口径裁定（编码边界普查 + 乱码复现 + 回退判据，工具链零改动）; 2. stage 2 C19 实施（PS 输出捕获解码层 + 条件性 .ps1 输出编码 + 自测）; 3. stage 3 C19 实测对拍（正例 + 乱码负例 + 回归抽样）; 4. stage 4 C19 收尾与交接"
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
- **跑批顺序：先跑自测、再补夹具**（C18 发现 8.2：自测 T17 ④ 会杀掉在位的 8898 夹具）。
- **改 `.ps1` 必守 BOM / 换行口径**：PS5.1 把无 BOM 的 UTF-8 `.ps1` 按 GBK 读会**吞 LF** ⇒ 端口漂、多实例假红。
- 长跑批吃光锁 TTL（1800 s）：跑批期间由持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳。
- 额度纪律：起链放在额度块刷新后（C15 教训 = 顶格起链 429 打停整链）。
- 基线口径与环境纪律见 `AGENTS.md`、`handoff-ecclaw-c18-done-2026-12-03.md`。

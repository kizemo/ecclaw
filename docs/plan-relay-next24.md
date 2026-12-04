# 计划（待起链 · C27）· 仓内 PS 捕获点普查（字节级回解判定）

> 本文件 = 目标确认（B33）+ 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`status=running` 只接受人起。目标取自 `handoff-ecclaw-c26-closeout-2026-12-04.md` §6 候选池 **#13**。

## 目标确认（B33）

- **确认轮时间**：2026-12-05，激活会话内一轮合并提问（2 问：目标候选 / MaxStages）。
- **用户裁决原文**：第一轮合并提问**超时自动选中**推荐项（#13 / 4 环）。按家规「超时自动选中 ≠ 裁决」，
  激活会话**当场如实汇报**，未把超时当作用户作答。依据用户在本项目会话内既有授权
  「**需要我裁决的事情，你来替我决策，继续推进**」+ 本轮指令「先建 `docs/plan-relay-next24.md` → B33 一轮确认 → …起链」，
  激活会话**代为裁决并继续推进**。
- **激活会话代裁决**：目标 = 候选 **#13**（仓内其它 PS 捕获点普查）；`MaxStages = 4`（与 C24 / C25 / C26 同口径）。
- **确认后目标句（`-Target` 用这一句，逐字，不要改写）**：
  > C27 = 仓内 PS 捕获点普查：把仓内所有「Node 侧调用 PowerShell（powershell.exe / pwsh / *.ps1）并捕获其输出」的代码点
  > 全部列出并逐个做**字节级回解判定**（沿用 C20 方法论：真机跑一个会产出非 ASCII 的 PS 子进程，
  > 逐字节比对「原始 stdout/stderr 字节」与「Node 侧实际拿到的字符串」⇒ 判定该捕获点是否**毁字节**
  > ——即把 GBK/cp936 字节按 UTF-8 硬解导致 U+FFFD、原始字节不可恢复），
  > 把「会毁字节」的捕获点改成 Buffer 捕获 + `tools/lib/ps-decode.cjs` 的既有解码口径（utf8-first + gbk 回退），
  > 并为「会毁字节」这一判定加**可机读的只增断言**（负例：GBK 字节喂进判定函数 ⇒ 必须被回解为原中文，不得出现 U+FFFD）；
  > 只改 `tools/**`（不改产品码 / 套件 / `.ps1`），零新增依赖，不放宽任何既有断言，不跑全量 L1；
  > 已修点与「不毁字节」的既有正确点**逐字不变**（零回归对拍必须给出字节级证据）。
- **前置实测（2026-12-04 23:5x，激活会话亲核）**：
  - `docs/relay.json` **不存在**（C26 已 move 腾位）⇒ 下一链 `start-relay` 不会 exit 3；
  - `relay-lock.ps1 -Action status` ⇒ **`LOCK_FREE`**；
  - `git rev-parse HEAD origin/main` ⇒ 两值**逐字相同** = `3e8ec584eb20b240420549f04d3a29ba471a2368`；
  - 端口：**9223 / 9231 / 9238 / 9239 / 8897 全部 EMPTY**；**8898 LISTENING pid=500984**，
    命令行逐字 = `"D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs`
    ⇒ **仓内在位夹具**，属正常在位状态，**不是残留**，**禁止无主静默 kill**；
  - 工作树仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` ·
    `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）—— **不提交也不删**。
- 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 基线（供 C27 起点核对，**勿沿用旧数**）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套 · 0 红套件）**；可比口径 ≈3272/0/4 | C23 环 5 终版（C24 / C25 / C26 未跑全量 L1，沿用） |
| 夹具守卫自测 | **52 / 0**（`node tools/fixture-guard.cjs --selftest`） | C26 环 2（原 38 + 新增 ⑪ 组 14 条） |
| 跑批器自测 | **162 / 0**（判据文本仍写 159 ⇒ **非回归**，属 C26 遗留「留人工」开放项） | C26 环 2（原 159 + 恰增 3 条） |
| 差分器自测 | **185 / 0** | C25 起未变 |
| MCP 工具数 | **27** | 红线，不得增减 |
| typecheck / build | RC0 | 实跑 |
| 新增依赖 | **0** | — |
| `.ps1` | 零字节改动；`i/lf w/lf attr/text eol=lf` | `.gitattributes` 仓级保证 |

## 已知事实（环 1 起点，激活会话亲核 + 读码初查）

### C19 已定案的「三条边界」真相（**别再重查**）

- **方向 A（PS 输出 ⇒ Node 捕获）仓内真实存在且会毁字节**：C19 已把
  `execFileSync(..., {encoding:'utf8'})` 换成 Buffer 捕获（原始字节可恢复）。
  ⇒ **本链的目标不是重复发明**，而是**把仓内其它捕获点逐个判定**（C19 只覆盖了当时已知的几个）。
- **方向 B（Node 输出 ⇒ PS 捕获）仓内零调用点** ⇒ C17-7.3 的中文告警乱码来源在**仓外**，仓内消灭不了
  ⇒ 本链**不碰方向 B**（除在产物里如实登记）。
- **方向 C（PS 读 Node 产物）**：落盘已是 UTF-8 ⇒ 不改。

### 解码层口径（`tools/lib/ps-decode.cjs`，既有，**不改其语义**）

- 导出：`decodePsOutput(input)` / `decodePsStderr(err)`；
- 策略：先 UTF-8 → 出现 U+FFFD 才按 `TextDecoder('gbk')` 回退 → gbk 也含 U+FFFD 则返回 utf8；小 ICU 降级不抛；
- **残余歧义**：恰好是合法 UTF-8 的 GBK 字节会误判（只有源侧统一能根治）⇒ 本链**不扩解码层语义**，
  只把**该用它的捕获点**接上它。

### 激活会话初查（**只读 grep，结论待环 1 复核**）

仓内「Node 侧调 PS 并捕获输出」的候选点（`grep execFileSync|spawnSync` + `.ps1` 交叉）：

| 文件:行 | 调用形态 | 捕获选项 | 初判 |
|---|---|---|---|
| `tools/fixture-guard.cjs:156` | `execFileSync('powershell.exe', ['-NoProfile','-Command', script])` | **`encoding: 'utf8'`** | ⚠ **疑似真毁字节点**（PS5.1 中文 stderr/stdout 为 GBK 字节，utf8 硬解 ⇒ U+FFFD ⇒ 原始字节不可恢复）—— **环 1 必须实跑验证** |
| `tools/fixture-guard.cjs:261` | `execFileSync('taskkill', …)` | 非 PS | 不在范围 |
| `tools/lib/launch-sandbox-instance.cjs:75` | `execFileSync('powershell.exe', args)` | `encoding: 'buffer'` | 已是 Buffer 捕获（疑已接 decode） |
| `tools/lib/launch-sandbox-instance.cjs:148` | `execFileSync('powershell.exe', ['-File', STOP_PS1, …])` | `encoding: 'buffer'` | 已是 Buffer 捕获 |
| `tools/lib/launch-sandbox-instance.cjs:191` | `execFileSync('powershell.exe', ['-Command', script])` | **未设 encoding**（默认返回 Buffer） | 待环 1 判：未捕获/未解码 ⇒ 输出是否被丢弃或乱码 |
| `tools/run-gui-suites.cjs:215 / 242 / 395` | `execFileSync('powershell.exe', …)` | `encoding: 'buffer'` + `decodePsOutput(...)` | ✅ C19 已修（正确样例） |
| `tools/run-gui-suites.cjs:290` | `spawnSync('powershell.exe', ['-File', stop-sandbox-electron.ps1, …])` | `encoding: 'buffer'` | 输出纯 ASCII ⇒ 解码后逐字不变 |
| `tools/run-gui-suites.cjs:606` | `spawnSync(process.execPath, …)` | `encoding: 'utf8'` | 非 PS 调用，不在范围 |
| `tools/build-win-package.cjs:42` | `spawnSync(line, …)` | 待环 1 判 | 需确认 `line` 是否为 PS 命令 |
| `tools/suites/**`（phase124 / phase3o / phase3p / phase89 等） | 直接 spawn PS / .ps1 | 各异 | **套件是红线禁改区** ⇒ 本链**只登记、不改**；若判定其为毁字节点，**写成缺陷卡交人工**（不在本链修） |

> ⚠ **上表是「初查线索」，不是结论**。环 1 必须用**读码 + 实跑探针**逐条复核，
> 并**补全**初查可能漏掉的点（例如 `pwsh` 调用、`.ps1` 的间接调用、`powershell -Command` 变体）。

### 判定方法论（沿用 C20「字节级回解判定」，**环 1 必须复述并落地**）

1. 造一个**真会产出非 ASCII 的 PS 子进程**（例如 `powershell.exe -Command "[Console]::OutputEncoding=[Text.Encoding]::GetEncoding(936); '中文'"`，
   或写一个含中文的 `.ps1` 到 `C:\Temp\` 并用 `-File` 跑）⇒ 其 stdout 字节 = **cp936 字节**；
2. 在 Node 侧用**待判定的那个捕获点同款选项**捕获它；
3. 逐字节比对：① 期望原中文 ② 实际拿到的字符串 ③ 实际串里是否含 U+FFFD；
4. 判据：
   - **毁字节** = 实际串含 U+FFFD **且** 原始字节已不可从该字符串恢复；
   - **不毁字节** = 拿到的就是原文（或该点本就只取 ASCII 字段，GBK 字节不参与判定）⇒ **逐字不变，不得顺手改**；
5. 每条判定必须留**可复现证据**（脚本 + 输出 + 字节 hexdump），落 `C:\Temp\c27-stage1-probe\`（**红线：不删**）。

### 兼容性事实（环 1 须再核一遍）

- `tools/lib/ps-decode.cjs` **既有消费者**：`tools/run-gui-suites.cjs`（已接）·
  `tools/lib/launch-sandbox-instance.cjs`（疑已接）· `tools/read-run-log.ps1`（**是 `.ps1` ⇒ 零字节红线 ⇒ 本链不碰**）。
  ⇒ 接新捕获点 = **纯增量**消费者；**不改 `ps-decode.cjs` 的解码语义**（否则会让既有消费者的输出漂移）。
- `tools/fixture-guard.cjs` 的 `findPortOwnerDetail()` 解析的是 `pid|name|creationDate|commandLine` 管道分隔行 ⇒
  **命令行的中文片段**（仓内路径含中文时）正是潜在毁字节面 ⇒ 修复必须**逐字保持分隔符与字段顺序**。
- **零回归口径**：已修点（`run-gui-suites.cjs` 三处 + `launch-sandbox-instance.cjs` 两处）的输出必须
  **逐字节不变**；既有自测断言**一条不放宽、一条不删**；既有断言名静态差集**基线减现版 = 空集**。

### 环境事实

- 9223 = 用户自己的实例，**全程不碰**；8897 / 8898 = 工具夹具。
- 8898 当前属主 pid 500984 = **仓内**夹具（命令行逐字匹配 `tools/fixtures/fixture-server.cjs`）⇒ 属「在位夹具」；
  **禁止静默 kill**。若环 3 需要真实 preflight 证据 ⇒ 必须先核对属主命令行逐字匹配，再按
  「二次确认 → 精确停 → 等释放 → 重起」处置（`ensureFixture` 自带这套纪律），并**如实登记 pid 变化**。
- `tools/fixture-guard.cjs --selftest` 用**注入的假属主** + `SELFTEST_LOG_DIR`，**不碰真实端口**（端口探测走计数器）
  ⇒ 跑它不会动 8898。
- ⚠ **跑批器无 `--help`**（C23 教训）：探查用法只读文件头注释，否则会被当无参起全量跑批。
- ⚠ 跑批器自测 **T17④ 会真的停掉并重起在位 8898 夹具** ⇒ 跑批器自测后**必须**核对 8898 属主命令行与 pid，
  如实登记变化（C24–C26 均有此坑）。

## C27 四环设计

### 环 1 · 取证与口径裁定（零改动）

1. **穷举捕获点**：全仓扫「Node 侧调 PS（`powershell.exe` / `pwsh` / `powershell` / `*.ps1`）并捕获其 stdout/stderr」的
   **全部**代码点（含 `tools/**`、必要时含 `scripts/**`、`electron/**`、`resources/**`），产出**捕获点清单表**
   （文件:行 · 调用形态 · 捕获选项 · 是否解码 · 判定 · 证据路径）。**清单必须逐条给判据，不许只写结论。**
2. **逐点字节级回解判定**：按上面「判定方法论」实跑取证，产出**判定表**：
   - `毁字节`（要修）· `不毁字节`（逐字不变）· `无捕获/纯 ASCII`（不在范围）· `套件禁改区`（登记缺陷卡）。
3. **裁定修复口径**（环 1 给结论 + 理由）：
   - 哪些点要改 · 改成什么形态（Buffer 捕获 + `decodePsOutput` / 或改用既有正确口径）·
     **是否需要新增解码器用例**（默认**不改 `ps-decode.cjs` 语义**）· **断言放在哪**（既有自测文件**只增**断言，还是新建只增的判定自测）。
4. 复核兼容面（既有消费者 / 既有自测断言形状 / 差分器与 summary 不受影响），给出**零回归证据设计**。
5. 给出方案：改哪些文件 / 怎么改 / 风险 / 验收判据；写集越界 ⇒ `blocked`。
6. 本环**零改动**，只落 `docs/relay/stage-1-inventory.md`（含捕获点清单表 + 判定表 + 裁定 + 兼容面结论 + 8898 在位夹具判定）。
   ⚠ **归档先行**：写同名文件前先把 C26 的同名产物复制为 `docs/relay/stage-1-c26-inventory.md`（**复制不删原件**）。

### 环 2 · 实施（毁字节捕获点修复 + 只增断言）

- 按环 1 裁定落地：把判定为「毁字节」的捕获点改成 **Buffer 捕获 + 既有解码口径**（`tools/lib/ps-decode.cjs`）。
  **既有已修点与「不毁字节」点的代码与输出逐字不变。**
- 断言：**只增**（在既有自测文件里增，或新建一个只增不改的自测文件——环 1 裁定）：
  - **负例**：把一段**已知 cp936 字节**喂进判定/解码路径 ⇒ 必须回解为**原中文**，**不得出现 U+FFFD**；
  - **回归断言**：已修点输出**逐字不变**；
  - **不放宽、不删除既有断言**；既有断言名静态差集**基线减现版 = 空集**。
- 验收：相关自测 **≥ 基线 / 0 FAIL**（只增不松，新增组全绿）；既有断言逐字未改（用 diff 证明）。

### 环 3 · 实测对拍

- 门禁：夹具守卫自测 **≥52/0** · 跑批器自测 **≥162/0** · 差分器自测 **185/0**；
  `pnpm typecheck` / `pnpm build` RC0；MCP 运行时 **27**。
- **正例**：真机跑一个产出 cp936 字节的 PS 子进程 ⇒ 改后捕获点拿到**原中文**（无 U+FFFD），
  改前对照捕获点（HEAD 版代码抽到 `C:\Temp`）拿到 **U+FFFD** ⇒ **A/B 铁证**。
- **负例**：逐条覆盖环 1 判定的每个「毁字节」点；套件禁改区的点**如实登记为缺陷卡**（不修）。
- **零回归对拍**：已修点输出**逐字节不变**；既有自测断言名差集 = 空集；
  `git diff --numstat` 证明写集只在 `tools/**`、`.ps1` 零字节、依赖清单未改。
- **不跑全量 L1**（仅 `tools/**` 改动）⇒ L1 基线沿用 3202/0/4；若实测认为必须跑则如实写明理由。
- 8898 在位夹具若被本环处置 ⇒ 按环 1 裁定的口径执行（属主命令行逐字匹配才处置），**不得无主静默 kill**、
  **不得删 `C:\Temp` 遗留**；收尾如实登记 pid 变化。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C26 同名产物为
  `docs/relay/stage-{1..4}-c26-inventory.md`（**复制不删原件**，四份齐备 + sha256 核对）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + 终态 `done` + `next_session_id=""`；释放链锁。
- **交人工**：git commit + push（**禁 `git add -A`**）；活台账 `docs/relay.json` move 腾位；
  README 目录行 + 新增 `## 5.177` + §8「当前状态（2026-12-05 · C27）」；`task.md` 第一百七十二阶段。

---

## 红线（本链专用）

- 写集仅 `tools/**`（含 `tools/lib/**`、条件性 `tools/*-selftest.cjs`）+ `docs/relay/stage-*-inventory.md` 产物 + 台账 patch。
  **产品码零改动、套件零改动、`.ps1` 零字节改动**；MCP 恒 27；零新增依赖。
- **只增不松**：既有断言一条不放宽、一条不删；既有已修点的输出与语义**逐字不变**；
  `tools/lib/ps-decode.cjs` 的解码语义**不改**（改它会让既有消费者漂移）。
- **不改 `docs/PS-ENCODING-SOP.md`**？—— 允许**只追加**一段 C27 的判定结论（append-only，字面不改既有行）；
  若环 1 判定不需要改，则**零改动**。
- 禁 `git add -A`；链环不做 git 写；**9223 全程不碰**；**禁止无主静默 kill 进程**
  （8898 在位夹具按环 1 裁定处置；处置前后如实登记 pid 与属主命令行）。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度纪律**：环不得因 quota-guard 提醒自停，仅真 429 / 卡死算停链条件。
- `C:\Temp\c27-*` 证据与 `C:\Temp` 既有遗留**一律不删**；5 个链前遗留 untracked **不提交也不删**。

## 起链（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<上面确认后目标句，逐字>" -MaxStages 4 -PlanDoc docs/plan-relay-next24.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零改动）; 2. 实施（毁字节捕获点修复 + 只增断言）; 3. 实测对拍（自测 + 正例 A/B + 负例 + 零回归对拍）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传**仓库相对路径**（绝对路径会被拼成 `repo_root/abs_path`）；
起链后按 `docs/relay/ACTIVATION-PROMPT.txt` STEP 2 用
`relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`。

## 铁律提醒（沿用 C21–C26）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写（序数改 4 处：`RELAY_LINK=` / CHAIN header / `You are relay stage N` / Session naming）。
- 判「某环做完了」须三证核对（台账该环 `done` + `c27-stageN-done.json` + 产物无 `PLACEHOLDER`）；
  被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`(+`bump_current_stage`/`next_session_id`) 一笔；
  末环 `set_status=done` 与 `stage_done` 同笔。

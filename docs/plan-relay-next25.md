# 计划（待起链 · C28）· PS/Node 编码边界全域收口（驱动自身 + 缺陷卡 A + SOP 常驻化）

> 本文件 = 目标确认（B33）+ 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`status=running` 只接受人起。主线取自 `handoff-ecclaw-c27-closeout-2026-12-05.md` §4「三个开放项」+ §4 末「新发现」。
> ⚠ 本文件在 B33 裁决前为**草稿**；裁决落定后按 §目标确认（B33）追加裁决原文与确认后目标句，再据其起链。

## 目标确认（B33）

- **确认轮时间**：2026-12-05 01:3x，激活会话内一轮合并提问（4 问：主线范围 / 写集授权 / 双轴口径裁决 / 确认后动作）。
- **用户裁决原文**：第一轮合并提问**超时自动选中**推荐项（编码线全收口 / 授权 docs/relay/*.ps1 + tools/suites/phase89-e2e.cjs +
  docs/PS-ENCODING-SOP.md（append-only） / 双轴升为常驻判据 / 立即起链 4 环）。按家规「超时自动选中 ≠ 裁决」，
  激活会话**当场如实汇报**，未把超时当作用户作答。依据用户在本项目会话内既有授权
  「**需要我裁决的事情，你来替我决策，继续推进**」（见 `docs/plan-relay-next22.md` §目标确认（B33），C22 当轮由用户明确回复给出，
  C23 / C24 / C27 三轮沿用同一授权）+ 本轮指令「下一链的 B33 目标确认轮（须先建 docs/plan-relay-next25.md）」，
  激活会话**代为裁决并继续推进**。
- **激活会话代裁决**：主线 = **编码线全收口**（驱动自身捕获点 + 缺陷卡 A + SOP 常驻化）；
  写集 = `docs/relay/*.ps1` + `tools/suites/phase89-e2e.cjs` + `docs/PS-ENCODING-SOP.md`（append-only）+ `tools/**` 只增自测；
  口径 = **双轴升为仓内常驻判据**（轴 1 = 捕获形态是否把字节变成不可逆 U+FFFD；轴 2 = 实际输出是否承载非 ASCII 进入判定）；
  `MaxStages = 4`（与 C24 / C25 / C26 / C27 同口径）。
- **确认后目标句（`-Target` 用这一句，逐字，不要改写）**：
  > C28 = PS/Node 编码边界全域收口：① 普查并修复驱动层（docs/relay/*.ps1）捕获原生命令输出的毁信息捕获点，使
  > docs/relay/relay-spawn-output/<sessionId>.txt 的中文不再 mojibake（判据＝能否还原出原中文，**不得**用「含 U+FFFD」当唯一判据）；
  > ② 修缺陷卡 A（tools/suites/phase89-e2e.cjs:219 的 encoding:utf8 硬解 ⇒ 改 Buffer 捕获 + tools/lib/ps-decode.cjs 的 decodePsOutput）；
  > ③ docs/PS-ENCODING-SOP.md 以 append-only 追加 C27 结论 + 双轴口径升为常驻判据 + 本链 mojibake 判据，既有行一字不改；
  > 只改 docs/relay/** + tools/**（含 1 个套件）+ docs/PS-ENCODING-SOP.md，产品码零改动，零新增依赖，既有断言只增不放宽不改语义；
  > 改 .ps1 须字节级插入、CRLF=0、源码注释保持 ASCII（引入中文必须补 UTF-8 BOM）、改前留 C:/Temp 可回滚副本；
  > 环 3 必须用假 exe 干跑验证驱动捕获路径，**不得真起第二条链、不得占锁**；
  > 不跑全量 L1，L1 基线沿用 3202 PASS / 0 FAIL / 4 SKIP。
- **前置实测（2026-12-05 01:3x，激活会话亲核）**：
  - `docs/relay.json` **不存在**（C27 已 move 腾位）⇒ 下一链 `start-relay` 不会 exit 3；
  - `relay-lock.ps1 -Action status` ⇒ **`LOCK_FREE`**；
  - `git rev-parse HEAD origin/main` ⇒ 两值**逐字相同** = `0a62b3714b55e92d41764788aed5996813a41507`；
  - 工作树仅 6 个 untracked（`docs/plan-relay-next25.md` 本文件 + 5 个链前遗留）—— 5 个遗留**不提交也不删**；
  - 额度 `used=22%`，本块 `end=10:00` ⇒ 起链窗口充足。
- 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 基线（供 C28 起点核对，**勿沿用旧数**）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套）**；可比口径 ≈3272/0/4 | C23 环 5 终版（C24–C27 未跑全量 L1，沿用） |
| 夹具守卫自测 | **52 / 0**（`node tools/fixture-guard.cjs --selftest`） | C26 环 2 |
| 跑批器自测 | **162 / 0** | C26 环 2（判据文本仍写 159 ⇒ 遗留开放项，非回归） |
| 差分器自测 | **185 / 0** | C25 起未变 |
| PS 解码自测 | **34 / 0**（`node tools/ps-decode-selftest.cjs`） | C27 环 2（新增只增断言文件） |
| MCP 工具数 | **27** | 红线，不得增减 |
| typecheck / build | RC0 | 实跑 |
| 新增依赖 | **0** | — |
| 额度 | `used=22%`，本块 `end=10:00` | quota-guard 缓存实测（起链前重测） |

## 已知事实（激活会话 2026-12-05 亲核，可直接复核）

### 事实 1 · 接力驱动自身就是一个「毁信息捕获点」（C27 收尾新发现，本轮**已实测坐实**）

- 代码点：`docs/relay/relay-spawn.ps1:560`
  `$outLines = & $exeCmd.Source @cmdArgs 2>&1 | ForEach-Object { [string]$_ }`
  —— 原生命令 stdout/stderr 被 PS 按**控制台代码页（本机 936/GBK）**解码成字符串，再以
  `[IO.File]::WriteAllText($outFile, $outText, [Text.UTF8Encoding]::new($false))` 重写落盘。
- 实测铁证：`docs/relay/relay-spawn-output/b9c0a19d-388c-4f9f-be7a-36ffc1c5b93e.txt`（C27 环 4 会话留证，4521 B）
  中 C27 末环的中文总结**整段变成 mojibake**，例如
  `鐜?4锛堥摼缁堢幆锛夊凡瀹屾垚锛孋27 閾炬敹瀹樸€俓n`
  （=「第 4 环（链终环）已完成，C27 链收官。」被 GBK→UTF-8 二次错解）。
  文件里 **U+FFFD 计数 = 0**（错解发生在「UTF-8 字节 → GBK 解码」这一步，**不是** U+FFFD 形态）
  ⇒ **检测口径不能用「含 U+FFFD」**，必须用「能否还原出原中文」判定。
- 同类点（激活会话 grep 初查，**环 1 必须逐条复核**）：
  - `docs/relay/relay-spawn.ps1:377`（`$exeProbe.Source @probeArgs 2>&1 | ForEach-Object { [string]$_ }`，运行时探测）
  - `docs/relay/relay-watch.ps1:162 / 226 / 232 / 242`（捕获 `pwsh -File relay-ledger.ps1` / `relay-lock.ps1` 的输出）
  - `docs/relay/start-relay.ps1:531 / 543 / 554`（捕获台账闸门 `pwsh` 输出；同属驱动层）
- 方向说明：**与 C27 的方向 A 相反**——C27 是「PS 输出 → Node 捕获（按 UTF-8 硬解 ⇒ U+FFFD）」；
  本链是「**Node/CLI 输出（UTF-8 字节）→ PS 捕获（按 GBK 解码）**」⇒ 产物是 mojibake 而非 U+FFFD。
  ⇒ **解码层真源不能直接复用 `tools/lib/ps-decode.cjs`（Node 侧）**，需用其 **.NET 等效形**
  （`tools/read-run-log.ps1` 里的 `Decode-RunLogBytes`，PS-ENCODING-SOP §3.5 已定案）。

### 事实 2 · 缺陷卡 A（套件侧毁字节点，C27 登记未修）

- `tools/suites/phase89-e2e.cjs:219-222`：
  `execFileSync('powershell.exe', [... '-File', get-window-icon.ps1, outPng], { encoding: 'utf8', timeout: 120000 })`
  —— PS5.1 输出为 cp936 字节 ⇒ 按 UTF-8 硬解 ⇒ U+FFFD（中文路径丢失）。
  C27 实测形状：utf8 硬解 **U+FFFD×6** 且中文路径丢失；buffer + 解码层 **0**。
- 现状：**套件是历链红线禁改区** ⇒ 若本链要修，需**本次 B33 显式授权写集**（C23 链曾首次授权产品码写集，机制存在）。

### 事实 3 · 改 `.ps1` 的仓内纪律（phase92 根因 + C21 仓级保证）

- 仓根 `.gitattributes`：`*.ps1 text eol=lf` ⇒ `docs/relay/*.ps1` **索引与工作树均为 LF**
  （`git ls-files --eol` 实测：`i/lf w/lf attr/text eol=lf`）。
- `docs/relay/relay-spawn.ps1`（631 行）与 `relay-watch.ps1`（367 行）实测：
  **无 BOM**（首字节 `3c 23 0a` = `<#\n`）、**纯 ASCII**（非 ASCII 字符计数 = 0）、**纯 LF**。
- ⇒ 改动纪律：**源码注释保持 ASCII 英文**（若引入中文则必须同时补 UTF-8 BOM，否则 PS5.1 按 GBK 读会坏）；
  **字节级插入**（不整文件重写，避免 631 行假 diff）；改后自检 `BOM` / `CRLF 计数=0` / `非 ASCII 计数=0`。
- ⚠ `docs/relay/relay-spawn.ps1` **就是起链驱动本身** ⇒ 改坏则**下一环起不来** ⇒ 环 2 必须留可回滚副本，
  环 3 必须做**干跑验证**（见 §环 3）。

### 事实 4 · 仓内可复用的既有资产（**不改其语义**）

- Node 侧解码单一真源：`tools/lib/ps-decode.cjs`（`decodePsOutput` / `decodePsStderr`，utf8-first + gbk 回退，永不抛）。
- .NET 侧等效形：`tools/read-run-log.ps1` 的 `Decode-RunLogBytes`（UTF-8 优先 → 含 U+FFFD 则 936 回退 → 双坏退回 UTF-8 → try/catch 降级）。
- 规程唯一真源：`docs/PS-ENCODING-SOP.md`（§3.3 判据 7 步 / §3.5 .NET 可移植性 / §4 改 `.ps1` 铁律）——
  **本链对它只做 append-only 追加**（追加 C27 结论 + 本链的 mojibake 判据），**不改既有行**。

## C28 四环设计

### 环 1 · 取证与口径裁定（零改动）

1. **穷举驱动层捕获点**：全仓扫「PS 侧捕获原生命令输出」的点（重点 `docs/relay/*.ps1`；必要时 `tools/**`），
   产出**捕获点清单表**（文件:行 · 调用形态 · 解码口径 · 是否承载非 ASCII · 判定 · 证据路径），**逐条给判据**。
2. **逐点字节级回解判定**（沿用 C20/C27 方法论，但**判据换成 mojibake 形态**）：
   造一个**真会产出 UTF-8 中文**的子进程 ⇒ 用待判定点同款捕获 ⇒ 判定「拿到的字符串能否还原出原中文」；
   **不得**用「含 U+FFFD」当唯一判据（方向 A 与本链方向相反）。
3. **裁定修复口径**：改哪些点 / 改成什么形态（`cmd /c` 重定向落盘后读字节 / `Start-Process -RedirectStandardOutput` /
   设 `[Console]::OutputEncoding` 三条路线择优）/ 断言放哪（新建只增自测文件，还是并入既有自测）。
4. **缺陷卡 A 复核**：确认 `phase89-e2e.cjs:219` 的实际输出是否承载非 ASCII（路径含中文）⇒ 给出改法与只增断言方案。
5. **兼容面复核**：`session_id` 提取（`"session_id"\s*:\s*"([^"]+)"`）、锁语义、退出码判定、`SPAWN_OUTPUT` 尾 20 行回显
   —— 改捕获形态后**这些语义必须逐字不变**。
6. 本环**零改动**，只落 `docs/relay/stage-1-inventory.md`。
   ⚠ **归档先行**：写同名文件前先把 C27 的同名产物复制为 `docs/relay/stage-1-c27-inventory.md`（**复制不删原件**）。

### 环 2 · 实施（捕获点修复 + 只增断言）

- 按环 1 裁定落地：驱动层捕获点改成**字节保真**捕获 + **.NET 侧 UTF-8 优先解码**
  （口径与 `tools/read-run-log.ps1` 同构；**不改 `ps-decode.cjs` 语义**，Node 侧消费者输出零漂移）。
- 缺陷卡 A（**仅当 B33 授权写套件**）：`tools/suites/phase89-e2e.cjs` 的 `encoding:'utf8'` ⇒ Buffer 捕获 +
  `decodePsOutput`；**该套件的其它断言语义不动**。
- `docs/PS-ENCODING-SOP.md`：**append-only** 追加一段（C27 结论 + 本链 mojibake 判据 + 驱动层口径）；**既有行一字不改**。
- 断言：**只增**（新建只增自测文件，不动既有自测文件）——
  - **负例**：已知 UTF-8 中文字节经「驱动捕获形态」⇒ 必须还原为原中文，**不得出现 mojibake / U+FFFD**；
  - **对照负例**：同一字节按 GBK 解码 ⇒ **必须**出现 mojibake（证明上一条不是恒真断言）；
  - **回归断言**：`session_id` 提取 / 退出码 / 锁语义**逐字不变**；
  - **只增不放宽**：既有断言一条不放宽、一条不删；既有断言名静态差集**基线减现版 = 空集**。
- 改 `.ps1` 纪律：**字节级插入** · 保 LF（CRLF=0）· 源码注释保持 ASCII（引入中文则必须补 BOM 并自检）。

### 环 3 · 实测对拍

- **正例 A/B**：真机起一个会输出 UTF-8 中文的子进程 ⇒ 旧捕获形态拿到 mojibake、新形态拿到原中文 ⇒ 铁证入
  `C:\Temp\c28-stage3-probe/`（**红线：不删**）。
- **驱动干跑**：用**假 exe / 探针**（**不真起链、不占锁、不起第二条链**）验证 `relay-spawn.ps1` 新捕获路径：
  输出文件中文可读、`session_id` 提取仍命中、退出码判定不变、`SPAWN_OUTPUT` 回显不变。
- **门禁**：`tools/ps-decode-selftest.cjs` ≥34/0 · `tools/fixture-guard.cjs --selftest` ≥52/0 ·
  `tools/run-gui-suites-selftest.cjs` ≥162/0 · 差分器自测 185/0；`pnpm typecheck` / `pnpm build` RC0；MCP **27**。
  （跑批器自测 T17④ 会停并重起在位 8898 夹具 ⇒ 跑完**必须**核对 8898 属主命令行与 pid 并如实登记。）
- **零回归对拍**：改前 / 改后对同一输入的捕获结果做**逐字节/逐字符**比对；既有消费者输出**逐字不变**；
  `git diff --numstat` 证明写集未越界。
- **不跑全量 L1**（写集为 `docs/relay/**` + `tools/**` + 1 个套件，非产品码）⇒ L1 基线沿用 3202/0/4；
  若实测认为必须跑则如实写明理由。
- 9223 = 用户自己的实例**全程不碰**；8898 在位夹具**不得无主静默 kill**；`C:\Temp` 遗留**一律不删**。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C27 同名产物为
  `docs/relay/stage-{1..4}-c27-inventory.md`（**复制不删原件**，四份齐备 + sha256 核对）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + 终态 `done` + `next_session_id=""`；释放链锁。
- **交人工**：git commit + push（**禁 `git add -A`**）；活台账 `docs/relay.json` move 腾位；
  README 目录行 + 新增 `## 5.178` + §8「当前状态（2026-12-05 · C28）」；`task.md` 第一百七十三阶段。

---

## 红线（本链专用）

- 写集：`docs/relay/*.ps1`（**限驱动捕获点**，字节级改动）+ `tools/suites/phase89-e2e.cjs`（**仅当 B33 显式授权**）+
  `tools/**`（新增只增自测文件）+ `docs/PS-ENCODING-SOP.md`（**append-only**）+ `docs/relay/stage-*-inventory.md` + 台账 patch。
  **产品码零改动**；MCP 恒 27；零新增依赖。
- **只增不松**：既有断言一条不放宽、一条不删；既有断言名静态差集**基线减现版 = 空集**；
  `tools/lib/ps-decode.cjs` 的解码语义**一字不改**。
- **改 `.ps1` 纪律**：字节级插入 · CRLF 计数=0 · 源码注释 ASCII（引入中文必须补 UTF-8 BOM）· 改前留 `C:\Temp` 可回滚副本。
- **驱动自举风险**：`relay-spawn.ps1` 是起链驱动本身 ⇒ 改坏则下一环起不来 ⇒ 环 2 留副本、环 3 必须干跑验证；
  环 3 **不得真起第二条链**、**不得占锁**。
- **判据纪律**：方向 A（PS→Node，U+FFFD 形态）与方向 D（CLI→PS，mojibake 形态）**分别判定**，不得混用判据。
- 禁 `git add -A`；链环不做 git 写；**9223 全程不碰**；**禁止无主静默 kill 进程**（8898 按「二次确认 → 精确停 → 等释放 → 重起」处置）。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度纪律**：环不得因 quota-guard 提醒自停，仅真 429 / 卡死算停链条件。
- `C:\Temp\c28-*` 证据与 `C:\Temp` 既有遗留**一律不删**；5 个链前遗留 untracked
  （`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` ·
  `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交也不删**。

## 起链（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<上面确认后目标句，逐字>" -MaxStages 4 -PlanDoc docs/plan-relay-next25.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零改动）; 2. 实施（驱动捕获点修复 + 缺陷卡 A + 只增断言 + SOP 追加）; 3. 实测对拍（A/B 铁证 + 驱动干跑 + 门禁 + 零回归）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传**仓库相对路径**（绝对路径会被拼成 `repo_root/abs_path`）；
起链后按 `docs/relay/ACTIVATION-PROMPT.txt` STEP 2 用
`relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`。

## 铁律提醒（沿用 C21–C27）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写（序数改 4 处：`RELAY_LINK=` / CHAIN header / `You are relay stage N` / Session naming）。
- 判「某环做完了」须三证核对（台账该环 `done` + `c28-stageN-done.json` + 产物无 `PLACEHOLDER`）；
  被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`(+`bump_current_stage`/`next_session_id`) 一笔；
  末环 `set_status=done` 与 `stage_done` 同笔。

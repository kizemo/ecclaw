# 计划（待起链 · C30）· 链环写集白名单机检 + 链环产物字符级校验

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`MaxStages = 4`；主线取自 `handoff-ecclaw-c29-closeout-2026-12-05.md` §6 候选 4（优先级「高」）。
> 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **确认轮时间**：2026-12-05（激活会话内）。
- **激活指令原文（逐字）**：
  > 接续 ecclaw 接力链 C29 收官后的下一链工作：先按 F:\soft\00selfmade\ecclaw\handoff-ecclaw-c29-closeout-2026-12-05.md 的 §9 必读顺序逐份读完（至少该 handoff 全文 + F:\soft\00selfmade\ecclaw\docs\relay\stage-4-inventory.md + F:\soft\00selfmade\ecclaw\docs\plan-relay-next26.md），吃透项目背景、C29 终态快照与 C30 候选，再按该 handoff §1.3 家规做 B33 目标确认并按 §6 / §7 起链；起链前先确认 F:\soft\00selfmade\ecclaw\docs\relay.json 不存在、锁 LOCK_FREE
- **确认轮提问与结果（逐字）**：
  - 问题：「C30 接力链的主线目标选哪条？（§6 候选，均未立项）」
  - 选项与说明：①「候选 4：写集机检（推荐）」——链环写集白名单机检 + 链环产物字符级校验；②「候选 4+1：机检 + SPAWN_HINT 出口」；③「候选 1+2：驱动自愈补测」；④「让我按优先级代裁决」。
  - **用户未在确认轮内直接作答；系统超时自动选中「候选 4：写集机检（推荐）」**（`Answers were selected automatically after the timeout`）。依用户常驻代裁决授权（「需要我裁决的事情，你来替我决策，继续推进」），激活会话按该选项**代裁决**落定；此裁决**不是**用户逐字答复，如实记录，不美化。
  - **代裁决的适用边界**：只覆盖本次 C30 主线选题；git commit / push / 发布 / 删数据**不在授权内**，仍为人工验收点。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行）**：
  > C30 = 链环写集白名单机检 + 链环产物字符级校验：① 新建只读机检装置，以台账当前环声明的 write_set 为白名单，对链环工作树改动（含未跟踪新文件，排除 .gitignore 命中项与链前遗留 5 个 untracked）做越界检测，越界输出机器可读行并非零退出；② 先以 C29 真证据裁定「⑨/⑹ 字符损坏」的可判别判据（注意 `tools/ps-decode-selftest.cjs` 的合法组标签本就是 ⑹，禁止仅按码点黑名单误报），再实现字符级校验；③ 检查装置自带只增自测（正例真绿、负例真红），不改产品码、零新增依赖、MCP 恒 27、既有断言只增不放宽、不跑全量 L1（基线沿用 3202 PASS / 0 FAIL / 4 SKIP）；④ 环 3 在临时仓库/假工作区干跑并复算 C29 越界实例，环 4 收尾交接；只改 `tools/**` + `docs/relay/**` + 台账 patch。
- **前置实测（2026-12-05，激活会话亲核）**：
  - `docs/relay.json` **不存在** ⇒ 起链不会被 exit 3 挡；
  - `relay-lock.ps1 -Action status` ⇒ **`LOCK_FREE`**；
  - `git rev-parse HEAD origin/main` ⇒ 两值**逐字相同** = `9c338ac18250d2d6a29009b6c582e4a428c263a4`；
  - 工作树仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`），**不提交也不删**。

## 0. 背景与已知事实（C29 实测，可直接复核）

### 事实 1 · 写集越界（无任何机检兜底）

- C29 链环 2 **越界写入 `task.md`**（+11 行），不在该环 `write_set` 内（`docs/relay/stage-4-inventory.md` §五）。
- 台账 `append_stage.write_set` 目前只是**登记的数组**：`docs/relay/relay-ledger.ps1` 的 `patchKeys` 收 `append_stage`，但**不拿它与工作树实际改动比对**（grep `write_set` 在 `relay-ledger.ps1` 零命中）。
- 目标：一个只读检查器，读台账当前环 `write_set` ⇒ 与工作树实际改动集比对 ⇒ 越界可见、可机读、可入环末门禁。

### 事实 2 · 字符级损坏（前提需环 1 重新裁定）

- C29 收官 handoff §8 第 8 条称：链写入的 `task.md`（2 处）与 `docs/relay/stage-2-inventory.md`（6 处）把「⑨ 组」写成 **`⑹`（U+2479）**。
- **激活会话初核发现该前提与代码现状有冲突**：`tools/ps-decode-selftest.cjs` 的普查组**代码内合法组标签本来就是 `⑹`**（`tools/ps-decode-selftest.cjs:307`，SOP `docs/PS-ENCODING-SOP.md:278` 已明文记录「计划文里的 ⑨ 组是编号漂移」）。
- 实测计数（2026-12-05）：`docs/relay/stage-2-inventory.md` ⑨=1 / ⑹=6；`task.md` ⑨=7 / ⑹=2，其中已核到的 ⑹ 多数是**合法组标签引用**。
- ⇒ **不得**把「U+2479 出现」当损坏判据（会大面积误报）。环 1 必须用 C29 真实写入链（台账 patch / 产物 / git blob）裁定：哪些是合法组标签、哪些（若有）才是同一上下文中 `⑨ 组` 被替换成 `⑹` 的损坏，并给出**可判别的上下文判据**（例如同一段落/标题里期望 `⑨ 组` 的语义位 vs 指向代码组标签的语义位）。若裁定「C29 所谓损坏全部是合法组标签、不存在真实字符损坏」，必须**如实登记并调整实现范围**（只做可证实的校验项，不造伪需求）。

### 事实 3 · 装置面现状

- 现有自测族：`tools/fixture-guard.cjs --selftest`（52/0）· `tools/run-gui-suites-selftest.cjs`（162/0）· `tools/regress-diff-selftest.cjs`（185/0）· `tools/ps-decode-selftest.cjs`（35/0）· `tools/relay-capture-encoding-selftest.{ps1,cjs}`（53/0 · 47/0）。
- 无任何写集/产物字符校验工具（`ls tools | grep -iE "write|artifact|char"` 零命中）。
- 新工具按 `fixture-guard.cjs` 同款形态自带 `--selftest`（固定条数、正负例齐全），不另起独立跑批套件、不改既有套件语义。

## 1. 基线（供 C30 起点核对，**勿沿用旧数**）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套）**；可比口径 ≈3272/0/4 | C23 环 5；C24–C29 未跑全量 L1，沿用 |
| `ps-decode-selftest.cjs` | **35 / 0** | C29 环 3/4 |
| `relay-capture-encoding-selftest.ps1` | **53 / 0** | C29 环 3/4 |
| `relay-capture-encoding-selftest.cjs` | **47 / 0** | C29 环 3/4 |
| 夹具守卫 / 跑批器 / 差分器 | **52 / 0 · 162 / 0 · 185 / 0** | C26–C29 |
| typecheck / build | RC0 | C29 环 4 |
| MCP 工具数 | **27** | 红线，不得增减 |
| 新增依赖 | **0** | — |
| git 基线 | `HEAD == origin/main == 9c338ac` | C29 收官 |

## 2. C30 四环设计

### 环 1 · 取证与口径裁定（零改动）

1. **越界实例复核**：用 C29 台账终态快照 `docs/relay/ledger-moved-2026-12-05-phase174c29chain.json` + git 历史，复算环 2 实际改动集与声明 `write_set`，确认 `task.md` 越界可被机检捕获；登记所有历史越界样本（正例库）。
2. **字符损坏前提复核（关键）**：按 §0 事实 2，逐字核对 C29 声称的 2 + 6 处；区分「合法代码组标签 ⑹」与「真实损坏」；给出可判别判据。若前提不成立，如实裁定并收窄实现范围。
3. **装置输入面裁定**：明确检查器的输入（台账路径、当前环 id、基线 SHA、工作树来源）、输出协议（机器可读行格式 + 退出码）、误报排除（`.gitignore` 命中项、链前遗留 5 个 untracked、链自身会写的 `next-relay-prompt.txt` 等）。
4. 产出 `docs/relay/stage-1-inventory.md`（⚠ 先把 C29 同名产物复制为 `stage-1-c29-inventory.md`，**复制不删原件**）。

### 环 2 · 实施（新建只读检查器 + 只增自测）

- 新建 `tools/relay-chain-guard.cjs`（零依赖 Node，只读）：
  - `writeset` 子命令：读台账当前环 `write_set` ⇒ 与工作树实际改动集（含未跟踪新文件，排除 `.gitignore` 命中项与登记豁免项）比对 ⇒ 输出 `WRITESET_OK` / 逐条 `WRITESET_OUT_OF_SET path=...` / 退出码 0 或非 0。
  - `charcheck` 子命令：按环 1 裁定的判据校验指定链环产物；**不得**把合法 `⑹` 组标签当损坏。
  - `--selftest`：固定条数的只增断言（正例真绿、负例真红、`.gitignore`/untracked 不误报、C29 历史复算样本）。
- 若环 1 证明需要，追加 `docs/RELAY-ADAPTATION.md` **append-only** 一节登记该检查器的建议调用时机（不改变协议硬语义）。
- 字节纪律：新增 `.cjs` 无 BOM、CRLF=0；不改产品码；零新增依赖。

### 环 3 · 实测对拍（临时仓库/假工作区干跑）

- 临时 git 仓库正例：只改 `write_set` 内文件 ⇒ `WRITESET_OK` + exit 0。
- 负例三组：① 写集外已跟踪文件改动；② 写集外**未跟踪新文件**；③ 字符校验负例（按环 1 判据构造）⇒ 必须真红、退出码非 0、输出机器可读行。
- 复算 C29：用历史台账 + 历史工作树快照，验证 `task.md` 越界能被检出。
- 门禁全绿：`ps-decode-selftest` 35/0 · `relay-capture-encoding-selftest.ps1` 53/0 · `.cjs` 47/0 · fixture-guard 52/0 · run-gui-suites 162/0 · regress-diff 185/0 · `node tools/relay-chain-guard.cjs --selftest` 全绿 · typecheck RC0 · build RC0 · MCP 27 · 8898/9223 listeners=0。
- **不得真起第二条链、不得占真锁**；9223 全程不碰；8898 在位夹具不得无主静默 kill。
- 不跑全量 L1 ⇒ 基线沿用 3202/0/4。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C29 四份同名产物为 `stage-{1,2,3,4}-c29-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：git commit + push（**禁 `git add -A`**）；活台账 move 腾位；README 目录行 + `## 5.180` + §8「当前状态（… · C30）」；`task.md` 第一百七十五阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得**起不存在的第 5 环。

## 3. 红线（本链专用）

- 写集：新建 `tools/relay-chain-guard.cjs`（及其必要的最小辅助文件）+ `tools/**` 内只增自测所需的现有文件（**只增不放宽**）+ `docs/relay/stage-*-inventory.md` + `docs/relay/stage-*-c29-inventory.md` + `docs/relay/c30-stage{1,2,3,4}-{append,done}.json` + `docs/relay/next-relay-prompt.txt` + `docs/RELAY-ADAPTATION.md`（仅 append-only，环 1 证明必要时）+ 台账 patch。**产品码零改动**；MCP 恒 27；零新增依赖。
- **只增不松**：既有断言一条不放宽、一条不删；不改 `tools/lib/ps-decode.cjs` 语义；不改 `relay-ledger.ps1` / `relay-lock.ps1` / `relay-spawn.ps1` 的门禁语义。
- **字符判据纪律**：⑨/⑹ 的合法性必须由环 1 用真证据裁定；**禁止**只按码点黑名单实现（会把合法组标签判红）。前提不成立时如实收窄，不造伪需求。
- **检查器只读**：`writeset` / `charcheck` 不得修改工作树、不得写锁、不得起会话、不得联网。
- **锁纪律**：环 3 干跑用临时仓库/假工作区，**不占真锁、不起真链**；不改 acquire/release/adopt/renew 语义。
- 禁 `git add -A`；链环不做 git 写；**9223 全程不碰**；禁止无主静默 kill 进程。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字保留，随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
- 5 个链前遗留 untracked **不提交也不删**；`C:\Temp\c30-*` 与既有 `c27-*` `c28-*` `c29-*` 证据一律不删。

## 4. 起链（激活会话执行，B33 裁决后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 -PlanDoc docs/plan-relay-next27.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零改动：越界实例复核 + ⑨/⑹ 判据 + 装置输入面）; 2. 实施（只读检查器 + 只增自测）; 3. 干跑对拍（临时仓库正负例 + C29 历史复算 + 门禁全绿）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传**仓库相对路径**；起链后按 `docs/relay/ACTIVATION-PROMPT.txt` STEP 2
用 `relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`（建议 detached `Start-Process`，输出重定向到 `C:\Temp\`）。

## 5. 铁律提醒（沿用 C21–C29）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写；末环按 C28/C29 配方改为「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」须三证核对（台账该环 `done` + `c30-stageN-done.json` + 产物无占位残留标记）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`（+`bump_current_stage`/`next_session_id`）一笔；末环 `set_status=done` 与 `stage_done` 同笔。
- 本链新装置**本轮只作为环末/收官门禁**，不改协议硬语义；是否在前序环内自动调用由计划与环 1 裁定，不擅自扩大。
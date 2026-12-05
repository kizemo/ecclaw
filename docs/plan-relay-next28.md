# 计划（待起链 · C32）· 接力驱动干跑覆盖 cc-haha 分支

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`MaxStages = 4`；主线取自 `handoff-ecclaw-c31-readme-2026-12-05.md` §5 候选 2。
> 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **确认轮时间**：2026-12-05（激活会话内）。
- **激活指令原文（逐字）**：
  > 按上述 C32 / 候选 2 方案执行
- **目标明确性判定**：验收判据可机检（干跑输出行 + 退出码 + 自测计数）、范围单一（只扩既有自测）、关键输入齐备（驱动/自测/夹具均在本仓）⇒ 无需额外确认轮，直接进入起链。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行）**：
  > C32 = 接力驱动干跑覆盖 cc-haha 分支：① 取证现有 dry-run 自测只走 `-Runtime claude-code`，而真链运行时是 cc-haha，其 launcher/env/install_root 三源解析、`cli --app-root` 前缀、`CLAUDE_CONFIG_DIR` 传递与 WARN 回退从未被干跑覆盖；② 在既有自测里只增断言、不新建重叠套件、不改既有断言语义，用可控夹具（`CC_HAHA_CLI` + 临时 `claude-haha.cmd` + 假 SIDECAR exe）验证 cc-haha 干跑的机器可读输出与命令形状（前缀顺序、prompt 最后、session id 来源、零锁零链、exit 0）及负例，环境不可控路径如实裁定为不测或 SKIP；③ 不改产品码、不改 `relay-spawn.ps1` 与锁/台账门禁语义、零新增依赖、MCP 恒 27、不跑全量 L1（基线沿用 3202 PASS / 0 FAIL / 4 SKIP）；④ 环 3 门禁全绿，环 4 收尾交接（C30 四产物归档双核 + 台账两笔 + 放锁）；只改 `tools/relay-capture-encoding-selftest.{ps1,cjs}` + `docs/relay/**` + 台账 patch。
- **前置实测（2026-12-05，激活会话亲核）**：
  - `docs/relay.json` **不存在** ⇒ 起链不会被 exit 3 挡；
  - `relay-lock.ps1 -Action status` ⇒ **`LOCK_FREE`**；
  - `git rev-parse HEAD origin/main` ⇒ 两值**逐字相同** = `334e3e8bc1b8cf2c98ab9c2af8c0adbef3a2c888`；
  - 工作树仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`），**不提交也不删**；
  - `relay-capture-encoding-selftest.ps1` = **53/0**；`.cjs` = **47/0**（本轮亲跑）。

## 0. 背景与已知事实（实测，可直接复核）

### 事实 1 · 现有 dry-run 覆盖只走 claude-code

- `tools/relay-capture-encoding-selftest.ps1` 的 G2 组以 `-Runtime claude-code` 干跑驱动（`:331`、`:248` 一带），验证「退出码 0、不起链、不碰锁」。
- `tools/relay-capture-encoding-selftest.cjs` 的 E8 组只对驱动源码做文本断言（含 SPAWN_HINT 一行），没有任何 cc-haha 运行分支的实跑/干跑。
- ⇒ 真链运行时是 `cc-haha`，该分支在 C29/C30 全程从未被干跑验证。

### 事实 2 · cc-haha 分支面（`docs/relay/relay-spawn.ps1`）

- `Resolve-ClaudeHahaCli`（`:328` 起）三源解析：`CC_HAHA_CLI` → `%USERPROFILE%\.local\bin\claude-haha.cmd` 读取 `SIDECAR/APP_ROOT/CLAUDE_CONFIG_DIR` → 安装根 `claude-sidecar*.exe` → env 文件直用；全落空则 `WARN reason=cc_haha_cli_not_found` 并回退 `claude`（`:517`）。
- 命中时打印 `SPAWN_CC_HAHA_CLI exe=... prefix=cli --app-root ... config_dir=... source=...`（`:514`），并设置 `$env:CLAUDE_CONFIG_DIR`（`:513`）。
- 命令形状：`cli --app-root <root>` 前缀在全部 Claude 旗标之前（`:530`），prompt 最后（`:571`）。
- 2026-12-05 激活会话实测：本机存在 `claude-haha.cmd`，`-Runtime cc-haha` 干跑 exit 0 且打印 `source=claude-haha.cmd`。
- 夹具可控性：`CC_HAHA_CLI` 环境变量优先于用户 profile ⇒ 自测可用临时 `claude-haha.cmd`（内含 `set "SIDECAR=<假 exe>"`）确定性覆盖命中路径；「完全找不到 CLI」依赖真实环境，环 1 须裁定测法或 SKIP。

### 事实 3 · 装置面现状

- 驱动自测已有可直接复用的 `FakeRuntime`（C# 编译假 exe）与 `Invoke-Driver` 类辅助（`.ps1` 自测内）；新断言并入该文件，**不新建重叠套件**。
- `relay-spawn.ps1` 干跑在 `-Execute` 之前停止：不写 settings 文件、不取 permit、不 adopt、不起链（`:603`）。
- 仓级门禁族：`ps-decode-selftest` 35/0 · `relay-capture-encoding-selftest.ps1` 53/0 · `.cjs` 47/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` 162/0 · `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46。

## 1. 基线（供本链起点核对，**勿沿用旧数**）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套）** | C23；C24–C31 未跑全量，沿用 |
| `relay-capture-encoding-selftest.ps1` | **53 / 0** | C32 激活会话实测 |
| `relay-capture-encoding-selftest.cjs` | **47 / 0** | C32 激活会话实测 |
| `ps-decode-selftest.cjs` | **35 / 0** | C30 环 3/4 |
| 夹具守卫 / 跑批器 / 差分器 / 链环守卫 | **52/0 · 162/0 · 185/0 · 46/46** | C30 |
| typecheck / build | RC0 | C30 环 3 |
| MCP 工具数 | **27** | 红线，不得增减 |
| 新增依赖 | **0** | — |
| git 基线 | `HEAD == origin/main == 334e3e8` | C31 收官 |

## 2. C32 四环设计

### 环 1 · 取证与口径裁定（零改动）

1. **覆盖矩阵**：逐条列出 `relay-capture-encoding-selftest.{ps1,cjs}` 现有 dry-run 用例、运行时分枝、断言落点；确认 cc-haha 分支零覆盖。
2. **分支面裁定**：把 `Resolve-ClaudeHahaCli` 的可达路径与可观察输出（`SPAWN_CC_HAHA_CLI source=...` / `WARN ...` / `SPAWN_COMMAND` 顺序 / `SPAWN_SETTINGS_JSON`）逐条映射成可判定断言；标注环境依赖项（install_root、完全找不到 CLI）并裁定：可控夹具覆盖 / 记为 SKIP / 不测（如实说明理由）。
3. **夹具策略裁定**：临时 `claude-haha.cmd` 的 `SIDECAR/APP_ROOT/CLAUDE_CONFIG_DIR` 形状、假 exe 复用 `FakeRuntime`、`CC_HAHA_CLI` 注入与还原（不得污染后续用例）；断言条数与失败形态（负例必须真红）。
4. 产出 `docs/relay/stage-1-inventory.md`（⚠ 先把 C30 同名产物复制为 `stage-1-c30-inventory.md`，**复制不删原件**）。

### 环 2 · 实施（只在既有自测里只增断言）

- 扩 `tools/relay-capture-encoding-selftest.ps1`：新增 cc-haha dry-run 组（如 H 组）——命中夹具时断言 `SPAWN_CC_HAHA_CLI exe=<夹具 sidecar> prefix=cli --app-root <appRoot> config_dir=<夹具配置目录> source=claude-haha.cmd`；`SPAWN_COMMAND` 前缀在 `--output-format` 之前、`-p <prompt from file>` 在末尾；`SPAWN_EXECUTE=false`；exit 0；零 `SPAWN_LOCK*` / 零 `RELAY_SPAWN_OK` / 零 permit 文件；`CLAUDE_CONFIG_DIR` 传递；负例（缺 prompt 文件 / prompt 超长 / 非 UUID session id）沿用既有失败契约真红。
- 同步 `tools/relay-capture-encoding-selftest.cjs` 的只增断言（新组存在性/源码不变量，计数只增不减）。
- 字节纪律：`.ps1` 无 BOM、LF；`.cjs` 无 BOM、CRLF=0；不改 `relay-spawn.ps1`、不改锁/台账门禁语义；零新增依赖。
- 若环 1 判定需要，追加 `docs/RELAY-ADAPTATION.md` **append-only** 一节（仅登记建议调用时机，不改硬语义）。

### 环 3 · 实测对拍 + 门禁全绿

- 单跑新组：正例真绿、负例真红、夹具清理（`CC_HAHA_CLI` 还原、临时目录只落 `C:/Temp/`）。
- 门禁全绿：`ps-decode-selftest` 35/0 · `relay-capture-encoding-selftest.ps1`（≥53 + 新增）/0 · `.cjs`（≥47 + 新增）/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` 162/0 · `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP 27 · 8898/9223 listeners=0。
- **不得真起第二条链、不得占真锁**；9223 全程不碰；8898 在位夹具不得无主静默 kill。
- 不跑全量 L1 ⇒ 基线沿用 3202/0/4。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C30 四份同名产物为 `stage-{1,2,3,4}-c30-inventory.md`（**先 copy 再覆盖** + sha256 与 `git hash-object` 双核）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：git commit + push（**禁 `git add -A`**）；活台账 move 腾位；README 目录行 + `## 5.181` + §8「当前状态（… · C32）」；`task.md` 第一百七十六阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得**起不存在的第 5 环。

## 3. 红线（本链专用）

- 写集：`tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs`（**只增断言、不放宽、不删**）+ `docs/relay/stage-*-inventory.md` + `docs/relay/stage-*-c30-inventory.md` + `docs/relay/c32-stage{1,2,3,4}-{append,done}.json` + `docs/relay/next-relay-prompt.txt` + `docs/RELAY-ADAPTATION.md`（仅 append-only，环 1 证明必要时）+ 台账 patch。**产品码零改动**；MCP 恒 27；零新增依赖。
- **不改驱动语义**：`relay-spawn.ps1` / `relay-ledger.ps1` / `relay-lock.ps1` / `start-relay.ps1` 一个字节都不改；本链只加测试。
- **夹具纪律**：假 CLI 与临时脚本只落 `C:/Temp/`；每个用例自行还原 `CC_HAHA_CLI` 与 `CLAUDE_CONFIG_DIR`；不得依赖本机真实安装路径才能判绿；不可控路径如实记 SKIP/不测。
- **只读**：自测不得联网、不得写工作树、不得写锁、不得起会话。
- 禁 `git add -A`；链环不做 git 写；**9223 全程不碰**；禁止无主静默 kill 进程。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字保留，随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
- 5 个链前遗留 untracked **不提交也不删**；`C:\Temp\c32-*` 与既有 `c27-*`~`c31-*` 证据一律不删。

## 4. 起链（激活会话执行，B33 裁决后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 -PlanDoc docs/plan-relay-next28.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零改动：覆盖矩阵 + cc-haha 分支面 + 夹具策略）; 2. 实施（既有自测只增断言 + 可控夹具）; 3. 实测对拍（正负例 + 门禁全绿）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传**仓库相对路径**；起链后按 `docs/relay/ACTIVATION-PROMPT.txt` STEP 2
用 `relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`（建议 detached `Start-Process`，输出重定向到 `C:\Temp\`）。

## 5. 铁律提醒（沿用 C21–C30）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写；末环按 C28/C29 配方改为「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」须三证核对（台账该环 `done` + `c32-stageN-done.json` + 产物无占位残留标记）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`（+`bump_current_stage`/`next_session_id`）一笔；末环 `set_status=done` 与 `stage_done` 同笔。
- 本链不新增装置，只扩既有自测；是否将新组接入其它门禁不擅自定义，留给计划与环 1 裁定。
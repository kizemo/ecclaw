# C32 · 环 1 取证与口径裁定（零改动）

> 链 `relay-chain-20261205-230245` · 环 1 / 4 · 计划 `docs/plan-relay-next28.md` · tag `[1205-2302]`
> 本环零产品码、零工具码、零驱动码、零 git 写、零锁竞争、零起链。仅新建本文件与 C30 归档副本。
> C30 同名产物已先复制为 `docs/relay/stage-1-c30-inventory.md`（复制不删原件；两份 sha256 均为
> `DD27771AF40472B910972C57AC449A7682FFF3527B0BAAB622B2BCFACF944F77`）。

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=1` · `max_stages=4` · `stages=0` · `next_session_id=1c27411c-1687-42c7-a311-96b9da9f72dc` |
| 台账 sha256（开工） | `195415D79B51882C8912D0BF12A0C08BD05C5F9351A3304E0FFE47B2B2B58060` |
| 链锁 | `LOCK_STATE state=LIVE holder=1c27411c-… stage=1 age_s=46 ttl_s=1800`（本环持有） |
| `relay-capture-encoding-selftest.ps1` | **53 / 0**（本环实跑） |
| `relay-capture-encoding-selftest.cjs` | **47 / 0**（本环实跑，`=== 全部通过`） |
| 计划文档 | `docs/plan-relay-next28.md` 存在且可解析 |
| 工作树 | 只读；未写产品码/工具码；证据只落 `C:/Temp/c32-stage1/` |

## 1. 覆盖矩阵：现有 dry-run 自测运行时分枝

### 1.1 `tools/relay-capture-encoding-selftest.ps1`（53 条）

| 组 | 用例 | 驱动运行方式 | 运行时分枝 | 关键断言落点 |
|---|---|---|---|---|
| A1/A2 | 解码口径 | 无（直接调 helper） | 无 | UTF-8 往返逐字相等；cp936 反演不等（A1 非空洞） |
| B1/B2/B3 | 字节捕获 | `cmd.exe /c type` | 无 | 中文逐字相等、零 U+FFFD、退出码回传、尾部 CR 丢弃 |
| C1 | 旧捕获形态 | 父子进程 + cp936 | 无 | 旧形态毁字节且静默（U+FFFD 无鉴别力） |
| D1/D2 | 驱动兼容面 | 无（源码断言） | 无 | 正则/退出码/落盘/无 BOM/无 CRLF/纯 ASCII |
| F1 | 退出码来源 | 无（源码断言） | 无 | `$runExit = $runtimeCapture.ExitCode`；`$LASTEXITCODE` 仅回退分支一处 |
| F2a/F2b | 端到端假运行时 | `Invoke-DriverRun` → **`-Runtime claude-code`** | claude-code | 中文逐字、输出文件、`RELAY_SPAWN_OK`、失败行 `exit=7` |
| G1 | 重跑自愈 | 无（源码断言） | 无 | session id 顺序、prespawn 身份、SPAWN_HINT、不取锁 |
| G2 | 三种 session id 场景 | `Invoke-DriverDryRun` → **`-Runtime claude-code`** | claude-code | ledger > prompt、parameter 优先、空台账回落 prompt、exit 0、零 `SPAWN_LOCK*` |

### 1.2 `tools/relay-capture-encoding-selftest.cjs`（47 条）

| 组 | 内容 | 与运行时关系 |
|---|---|---|
| E1 | 封装跑 PS 自测 | 继承 PS 侧运行分支 |
| E2 | 缺陷卡 A 源级守卫（phase89） | 无关 |
| E3/E4 | 真机 cp936 stdout/stderr 解码 | 无关 |
| E5 | 夹具中文输出目录 | 无关 |
| E6 | 本文件自守（禁 utf8 硬解等） | 无关 |
| E7 | 驱动退出码静态守卫 | 静态，无运行分支 |
| E8 | 驱动重跑自愈静态守卫 | 静态，无运行分支 |

### 1.3 结论（取证）

- 两份自测文件中 **`cc-haha` / `CC_HAHA` / `haha` 零命中**（Grep 亲核，`tools/relay-capture-encoding-selftest.*`）。
- 所有**实跑/干跑**用例（F2、G2）都固定 `-Runtime claude-code`；E7/E8 只做源码文本断言。
- ⇒ **真链运行时 cc-haha 的解析分支与命令形状从未被任何自测覆盖**，与计划事实 1 一致。

## 2. cc-haha 分支面（`docs/relay/relay-spawn.ps1`）与可判定断言映射

| 位置 | 可达路径 / 可观察输出 | 可判定断言（环 2 用） |
|---|---|---|
| `:290` `$cliRuntimes` | `cc-haha` 在白名单 | 负例不应出现 `FAIL reason=runtime_not_cli` |
| `:295` `$isClaudeCli` | cc-haha 与 claude-code 共分支 | 走 Claude 旗标与 session id 解析 |
| `:328` `Resolve-ClaudeHahaCli` | `CC_HAHA_CLI` → profile `claude-haha.cmd`（读 SIDECAR/APP_ROOT/CLAUDE_CONFIG_DIR）→ install_root → env → 全落空 | 夹具命中时 `source=claude-haha.cmd` |
| `:510-514` 命中 | `SPAWN_CC_HAHA_CLI exe=<sidecar> prefix=cli --app-root <root> config_dir=<cfg> source=<src>`；并设 `$env:CLAUDE_CONFIG_DIR` | 四字段逐一相等；子进程 env 传递另测 |
| `:516-517` 未命中 | `WARN reason=cc_haha_cli_not_found` + `exe=claude` | 环境不可控，裁定不测（见 §3） |
| `:529-531` 命令构造 | prefix 在**全部** Claude 旗标之前 | `cli`、`--app-root` 的索引 < `--output-format` 的索引 |
| `:535` `--settings` | 在 prompt 前 | 索引 < `-p` |
| `:571` prompt | `-p <promptText>` 恒为最后两个参数 | `SPAWN_COMMAND` 以 `-p <prompt from file>` 结尾 |
| `:589-593` | `SPAWN_RUNTIME` / `SPAWN_COMMAND` / `SPAWN_PROMPT_FILE` / `SPAWN_WORKSPACE` / `SPAWN_SESSION_ID source=…` | 逐行存在且值相等 |
| `:603-605` 干跑 | `SPAWN_EXECUTE=false`，exit 0，写盘/取锁之前返回 | 干跑后工作区零新增文件、零 `SPAWN_LOCK*`、零 `RELAY_SPAWN_OK` |
| `:452-475` 链门禁 | `status != running` 且 `-Execute` ⇒ `FAIL reason=chain_not_running` exit 3；干跑 ⇒ `WARN` exit 0 | 负例真红 / 干跑不拦 |
| `:761-832` 实跑 | 子进程退出码 → `runtime_run_failed`；输出落 `relay-spawn-output/<id>.txt` | 假 sidecar `-Execute` 正例 exit 0 |
| `:836-843` | 从 `"session_id"` JSON 取值；缺省回退 requested id | 假 sidecar 打印 JSON ⇒ `RELAY_SPAWN_OK` 带该 id |
| `:632-701` `-AdoptLock` | prespawn → adopt（会动真锁） | **红线：不测**（见 §3） |

## 3. 环境可依赖项的裁定（不测 / 不测并说明理由）

| 路径 | 是否可控 | 裁定 | 理由（本机实测） |
|---|---|---|---|
| `source=claude-haha.cmd`（`CC_HAHA_CLI` 命中） | 可控 | **测** | `CC_HAHA_CLI` 是第一候选，夹具 `.cmd` 确定性命中 |
| `source=env`（launcher 全失效、`CC_HAHA_CLI` 当可执行体） | 不可控 | **不测** | 真实 profile launcher `C:\Users\Duanyi\.local\bin\claude-haha.cmd` 与 sidecar（D:）均存在，候选链必先命中 `claude-haha.cmd` |
| `source=install_root`（`ProgramFiles`/`X86`/`LOCALAPPDATA` 下 `claude-sidecar*.exe`） | 不可控 | **不测** | 同上；真实安装在 D:，不在三个 install root；且要令 profile launcher 失效等于改宿主安装（禁止） |
| `WARN reason=cc_haha_cli_not_found` + 回退 `claude` | 不可控 | **不测** | 需三源全落空；`Get-ProfileDirectories` 的 ApplicationData 分支（`C:\Users\Duanyi\AppData\Roaming` → profile）不可用 env 覆写，真实 launcher 必被找到 |
| 真 sidecar 端到端（起真 Claude 进程） | 不可控 | **不测** | 会起真会话 / 消耗额度；红线「不得起会话」 |
| `-AdoptLock` 交接 | 不可控 | **不测** | 会占真链锁；红线「不得写锁」 |
| `--max-turns` 探测分支 | 可控但无需求 | **不测** | 仅 `-MaxTurns>0` 触发，与本目标无关；不扩大范围 |
| 缺 prompt / prompt 超长 / 非 UUID id / blocked 台账 | 可控 | **测** | 本环已实测 exit 2/2/2 与干跑 WARN / `-Execute` exit 3（见 §5） |

> 不测项一律**如实登记**，不用 SKIP 行伪装成覆盖；环 2 的断言集只覆盖上表「测」的行。

## 4. 夹具策略（环 2 实施口径）

- 根目录：`C:/Temp/c32-stage2-selftest/`（只落 C 盘临时区；既有 c27–c31 证据不删）。
- `claude-haha.cmd`（ASCII + CRLF，cmd 形态）：
  ```
  @echo off
  set "SIDECAR=C:\Temp\c32-stage2-selftest\bin\claude-sidecar-fake.exe"
  set "APP_ROOT=C:\Temp\c32-stage2-selftest\app-root"
  set "CLAUDE_CONFIG_DIR=C:\Temp\c32-stage2-selftest\config"
  ```
- 假 SIDECAR exe：C# + `csc.exe`（与既有 F2 同法）编译为**真实程序镜像**；打印
  `CONFIG_DIR=<env>`、`ARGS=<a1|a2|…>`、`{"session_id":"<固定 uuid>","result":"ok"}` 后 exit 0。
  用途：(a) `-Execute` 证明 `CLAUDE_CONFIG_DIR` 真传给子进程；(b) 证明 prefix/旗标顺序与 prompt 最后。
- 注入与还原：每个用例用**子进程**跑驱动（`& (Get-Process -Id $PID).Path …`），`CC_HAHA_CLI` 在父侧
  保存→设置→还原；驱动对 `CLAUDE_CONFIG_DIR` 的写入发生在子进程内，父进程不被污染（本环实测
  before/after 均为 `E:\Users\Duanyi\.claude`）。
- 断言必须比对**逐字值**，不用 `-like '*…*'` 掩盖顺序；负例必须真红（exit 与 FAIL 字面量双断言）。
- 不新建重叠套件：新组并入 `relay-capture-encoding-selftest.ps1`（H 组）与 `.cjs`（E9 组，只增）。

## 5. 本环实测证据（只读；可复核）

### 5.1 cc-haha 干跑正例（夹具命中）

命令：`relay-spawn.ps1 -Runtime cc-haha -PromptFile C:\Temp\c32-stage1\prompt.txt -WorkspaceDir C:\Temp\c32-stage1\ws-prompt`（无 `-Execute`、无 `-SessionId`），`CC_HAHA_CLI=C:\Temp\c32-stage1\claude-haha.cmd`。退出码 **0**，逐行：

```
SPAWN_LEDGER status=absent path=C:\Temp\c32-stage1\ws-prompt\docs\relay.json
SPAWN_CC_HAHA_CLI exe=C:\Temp\c32-stage1\bin\claude-sidecar-fake.exe prefix=cli --app-root C:\Temp\c32-stage1\app-root config_dir=C:\Temp\c32-stage1\config source=claude-haha.cmd
SPAWN_RUNTIME runtime=cc-haha
SPAWN_COMMAND C:\Temp\c32-stage1\bin\claude-sidecar-fake.exe cli --app-root C:\Temp\c32-stage1\app-root --output-format json --session-id 55555555-5555-5555-5555-555555555555 --add-dir C:\Temp\c32-stage1\ws-prompt --permission-mode bypassPermissions --allowedTools Bash,Read,Write,Edit,Glob,Grep --settings C:\Temp\c32-stage1\ws-prompt\docs\relay\relay-settings.json -p <prompt from file>
SPAWN_PROMPT_FILE file=C:\Temp\c32-stage1\prompt.txt chars=81
SPAWN_WORKSPACE dir=C:\Temp\c32-stage1\ws-prompt
SPAWN_SESSION_ID id=55555555-5555-5555-5555-555555555555 source=prompt
SPAWN_SETTINGS_JSON {"autoQuestion":{"enabled":false},"defaultMode":"bypassPermissions","permissions":{"defaultMode":"bypassPermissions","allow":["Bash","Bash(pwsh:*)","Bash(powershell:*)","Read","Write","Edit","Glob","Grep"]}}
SPAWN_EXECUTE=false (add -Execute to run the command above)
```

- 干跑后 `ws-prompt` 递归列表为**空**（无 `docs/`、无 settings、无输出文件）；无 `SPAWN_LOCK*`、无 `RELAY_SPAWN_OK`。
- 顺序铁证：`cli`/`--app-root` 在 `--output-format` 之前；`-p` 在最后。

### 5.2 `-Execute` + 假 sidecar（env 传递正例）

命令同上加 `-Execute`（**不加 `-AdoptLock`**），工作区 `C:\Temp\c32-stage1\ws-exec`。退出码 **0**：

```
SPAWN_CC_HAHA_CLI exe=C:\Temp\c32-stage1\bin\claude-sidecar-fake.exe prefix=cli --app-root C:\Temp\c32-stage1\app-root config_dir=C:\Temp\c32-stage1\config source=claude-haha.cmd
SPAWN_SESSION_ID id=55555555-5555-5555-5555-555555555555 source=prompt
RELAY_SPAWN_OK runtime=cc-haha session_id=66666666-6666-6666-6666-666666666666
```

输出文件 `docs\relay\relay-spawn-output\55555555-….txt` 首三行：

```
CONFIG_DIR=C:\Temp\c32-stage1\config
ARGS=cli|--app-root|C:\Temp\c32-stage1\app-root|--output-format|json|--session-id|55555555-…|--add-dir|C:\Temp\c32-stage1\ws-exec|--permission-mode|bypassPermissions|--allowedTools|Bash,Read,Write,Edit,Glob,Grep|--settings|C:\Temp\c32-stage1\ws-exec\docs\relay\relay-settings.json|-p|RELAY_SESSION_ID=55555555-…
C32 stage1 dry run prompt.
```

⇒ `CLAUDE_CONFIG_DIR` 真传子进程；prefix 与 prompt 位置在真实 argv 中同样成立；父进程 env 前后不变；
无 `SPAWN_LOCK*`（未取锁）。

### 5.3 负例（真红）

| 用例 | 退出码 | 字面量 |
|---|---|---|
| 缺 prompt 文件 | **2** | `FAIL reason=prompt_file_missing path=…` |
| prompt 60001 字符 | **2** | `FAIL reason=prompt_too_large chars=60001 limit=60000` |
| `-SessionId not-a-uuid` | **2** | `FAIL reason=session_id_not_uuid value=not-a-uuid` |
| 台账 `status=blocked` 干跑 | **0** | `WARN reason=chain_not_running … (dry_run_would_not_execute)` |
| 台账 `status=blocked` + `-Execute` | **3** | `FAIL reason=chain_not_running …` + `HINT=relay-ledger.ps1 -Action status …` |

### 5.4 夹具纪律核对

- 所有夹具/证据只在 `C:\Temp\c32-stage1\`；仓库工作树未新增证据文件（本文件与 C30 副本除外）。
- 未运行全量 L1；未起会话；未取/未转交链锁；未碰 9223；未杀任何进程。

## 6. 环 2 断言清单（设计，供实施环照做）

PS 侧（新组 **H**，只增，不改 A–G 语义）：

- **H1 夹具命中干跑**：exit 0；`SPAWN_CC_HAHA_CLI` 四字段逐字相等（exe/prefix/config_dir/source）；
  `SPAWN_RUNTIME runtime=cc-haha`；`SPAWN_EXECUTE=false`；工作区递归为空；无 `SPAWN_LOCK*` / `RELAY_SPAWN_OK`。
- **H2 命令形状**：`SPAWN_COMMAND` 中 `cli` 与 `--app-root <root>` 的索引 < `--output-format` 索引；
  `--session-id`/`--add-dir`/`--settings` 顺序存在；命令以 `-p <prompt from file>` 结尾。
- **H3 session id 来源**：cc-haha 干跑 source=prompt（prompt 文件）；source=parameter（显式 -SessionId）；
  source=ledger（temp 台账 `next_session_id`）。
- **H4 env 传递**：假 sidecar `-Execute` → 输出文件 `CONFIG_DIR=<夹具配置目录>` 逐字相等；
  `RELAY_SPAWN_OK`；父进程 `CLAUDE_CONFIG_DIR` 前后相同；无 `SPAWN_LOCK*`。
- **H5 负例**：上表 5.3 五条各自独立断言（exit + 字面量）；夹具路径全部位于临时区。
- **H6 夹具卫生**：用例结束后 `CC_HAHA_CLI` 还原为测试前值；临时根下只出现预期子目录。

Node 侧（新组 **E9**，只增）：PS 文件含 H 组标记与 cc-haha 夹具关键字（`CC_HAHA_CLI`、`claude-haha.cmd`、
`SPAWN_CC_HAHA_CLI`）；驱动源码含 `Resolve-ClaudeHahaCli` 三源与 `source=claude-haha.cmd` 常量；
既有 E1–E8 断言逐字不动，计数只增不减。

## 7. 诚实清单

- 本环**没有**修改 `relay-spawn.ps1` / 锁 / 台账门禁 / 产品码；**没有** git 写；**没有**跑全量 L1（基线沿用 3202/0/4）。
- 本环只实跑了两份自测（53/0、47/0）与上表只读探针；证据目录 `C:\Temp\c32-stage1\` 保留不删。
- C30 四产物归档双核不在本环；留给环 4（先 copy 再覆盖 + sha256/git blob 双核）。
- 不测项（§3）不是遗漏，是按本机不可控事实的显式裁定；环 2 不得为它们伪造断言。

## 8. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 9. 下一步（环 2 指针）

按 §4 夹具 + §6 断言清单实施；写集仅
`tools/relay-capture-encoding-selftest.ps1`、`tools/relay-capture-encoding-selftest.cjs`、
`docs/relay/**`、台账 patch。改完立即单跑两份自测取新计数，门禁全量留环 3。
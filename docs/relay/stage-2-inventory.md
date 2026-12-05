# C32 · 环 2 实施（既有自测只增断言 + 可控夹具）

> 链 `relay-chain-20261205-230245` · 环 2 / 4 · 计划 `docs/plan-relay-next28.md` · tag `[1205-2302]`
> 写集：`tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` ·
> `docs/relay/**` · 台账 patch。**产品码零改动、驱动/锁/台账门禁零改动、零新增依赖**。
> C30 同名产物已先复制为 `docs/relay/stage-2-c30-inventory.md`（复制不删原件；两份 sha256 均为
> `52ACEA2BE0405B5E6DE54BCF683BEEC235EA076CC54C20E89EDBC4E1F4424622`）。

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=2` · `max_stages=4` · `stages=1`（stage 1 done） |
| 台账 sha256（开工） | `AB95808EBD1D619D39D1F080C30D1FD9E751BE9F7869645A0847DAC78B769BAA` |
| 链锁 | `LOCK_STATE state=LIVE holder=4791f72a-cbe2-418b-bf48-23cf3f26eb66 stage=1 ttl_s=1800`（本环持有） |
| 基线自测 | `.ps1` 53/0 · `.cjs` 47/0（环 1 实测；本环改后复跑） |
| 环 1 裁定 | `docs/relay/stage-1-inventory.md` §4 夹具策略 + §6 断言清单（H1–H6 / E9） |

## 1. 实施内容

### 1.1 PS 侧：新组 H1–H6（+27 断言，53 → 80）

夹具根 `C:/Temp/c32-stage2-selftest/`（只落 C 盘临时区，不删）：

| 部件 | 形状 | 用途 |
|---|---|---|
| `bin/claude-sidecar-fake.exe` | C# + `csc.exe` 编译的真实程序镜像 | 打印 `CONFIG_DIR=<env>`、`ARGS=<a1\|a2\|…>`、`{"session_id":"6666…","result":"ok"}` 后 exit 0 |
| `claude-haha.cmd` | `@echo off` + 三行 `set "SIDECAR/APP_ROOT/CLAUDE_CONFIG_DIR=…"` | 被 `CC_HAHA_CLI` 命中，驱动解析 `source=claude-haha.cmd` |
| `app-root/` `config/` | 空目录 | 前缀与配置目录的逐字基准 |
| `prompt-selftest.txt` | 单行 `RELAY_SESSION_ID=<uuid>`（无尾换行） | session id 来源 + argv 末位断言 |
| `ws-dry` / `ws-param` / `ws-ledger` / `ws-exec` / `ws-neg` / `ws-bad-uuid` | 独立工作区 | 每个用例互不污染 |

注入与还原：每个用例以**子进程**跑驱动，父侧保存 `CC_HAHA_CLI` → 设为夹具 → 运行 → `finally` 还原；
驱动对 `CLAUDE_CONFIG_DIR` 的写入发生在子进程内，**父进程 env 前后不变**（H4/H6 双断言）。

| 组 | 断言要点（全绿） |
|---|---|
| H1 | 夹具有效编译；exit 0；`SPAWN_CC_HAHA_CLI` 四字段逐字相等（exe / `prefix=cli --app-root <appRoot>` / config_dir / `source=claude-haha.cmd`）；`SPAWN_RUNTIME runtime=cc-haha`；`SPAWN_EXECUTE=false`；工作区**递归为空**；零 `SPAWN_LOCK*`；零 `RELAY_SPAWN_OK` |
| H2 | 命令以夹具 sidecar + `cli --app-root <appRoot>` 开头；`cli/--app-root` 索引 < `--output-format`；旗标顺序 output-format < session-id < add-dir < permission-mode < allowedTools < settings；`-p <prompt from file>` 在末位且只出现一次 |
| H3 | `source=prompt`（prompt 文件）/ `source=parameter`（显式 `-SessionId`）/ `source=ledger`（temp 台账 `status=running` + `next_session_id`）三路逐字 |
| H4 | 假 sidecar `-Execute`：exit 0 + `RELAY_SPAWN_OK runtime=cc-haha session_id=6666…`；输出文件首行 `CONFIG_DIR=<夹具配置目录>` 逐字；第二行 `ARGS=cli\|--app-root\|<appRoot>\|--output-format\|json\|--session-id\|<id>\|--add-dir\|` 前缀逐字；父进程 `CLAUDE_CONFIG_DIR` 前后相同；零 `SPAWN_LOCK*` |
| H5 | 负例真红且字面量精确：缺 prompt `exit 2` + `FAIL reason=prompt_file_missing path=…`；60001 字符 `exit 2` + `FAIL reason=prompt_too_large chars=60001 limit=60000`；非 UUID `exit 2` + `FAIL reason=session_id_not_uuid value=not-a-uuid` |
| H6 | `CC_HAHA_CLI` 还原为测试前值；`CLAUDE_CONFIG_DIR` 未被夹具改变；夹具根只出现预期条目（无游离产物） |

### 1.2 Node 侧：新组 E9（+7 断言，47 → 54）

只增的源码不变量（不改 E1–E8 任何断言语义）：

1. PS 自测确实新增了 `H1`–`H6` 组标记；
2. 该组用 `CC_HAHA_CLI` + 临时 `claude-haha.cmd` 夹具驱动；
3. 该组断言 `SPAWN_CC_HAHA_CLI` 机读行；
4. 驱动仍按三源解析 launcher（`CC_HAHA_CLI` / `.local\bin\claude-haha.cmd` / `claude-sidecar*.exe`）；
5. 驱动回显 `source=claude-haha.cmd`；
6. 驱动命令形状：`$cmdArgs += $cliPrefix` 在 `--output-format` 之前、`-p` 在最后；
7. 驱动干跑在落盘/取锁前停止（`SPAWN_EXECUTE=false`）。

### 1.3 未改动项（逐条核对）

- `docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1`：**0 字节改动**。
- 产品码（`electron/` `src/` `resources/`）：**0 改动**。
- A–G 与 E1–E8 既有断言：**逐字未动**；计数只增（53→80、47→54）。
- 零新增依赖；未跑全量 L1；未起会话；未取/转交链锁；未碰 9223；未杀任何进程。

## 2. 本环实测证据

| 命令 | 结果 |
|---|---|
| `pwsh -NoProfile -File tools\relay-capture-encoding-selftest.ps1` | **PASS 80 / FAIL 0** |
| `node tools\relay-capture-encoding-selftest.cjs` | **PASS 54 / FAIL 0** · `=== 全部通过`（内含 E1 复跑 PS，证明封装链仍绿） |

首跑曾出现 1 红：新 H1 的 `SPAWN_EXECUTE=false` 断言误用「空格分隔」匹配器（该行实为 `=` 连接）。
只改**新加的这一条断言**为逐字匹配后复跑 80/0；既有断言语义未动。该失败与产品/驱动无关，是断言自身的匹配器缺陷。

字节纪律（本环亲核）：

| 文件 | bytes | BOM | CR | 非 ASCII |
|---|---|---|---|---|
| `tools/relay-capture-encoding-selftest.ps1` | 34726 | false | 0 | 0 |
| `tools/relay-capture-encoding-selftest.cjs` | 19718 | false | 0 | 6005（既有中文注释，未新增风格变化） |

`git status --porcelain --untracked-files=all`：tracked 中仅两份自测被本环修改（另有链前遗留的
`docs/relay/stage-1-inventory.md` 修改态与 5 个链前 untracked，均非本环产生）；**无产品码改动**。

夹具清理与边界：所有夹具/证据只在 `C:/Temp/c32-stage2-selftest/`；`CC_HAHA_CLI` 每例还原；
父进程 `CLAUDE_CONFIG_DIR` 前后相同；仓库工作树未新增测试产物（除本文件与台账 patch）。

## 3. 与环 1 裁定的符合性

- 环 1 §3 判为「不测」的路径（`source=env`、`source=install_root`、`WARN cc_haha_cli_not_found`、
  真 sidecar 端到端、`-AdoptLock`）**未伪造断言**，继续如实登记为不测；H 组只覆盖「测」的行。
- 环 1 §6 清单 H1–H6 / E9 全部落地；断言比对逐字值，顺序类断言用索引比较，不用通配掩盖顺序。
- 负例真红（exit + 字面量双断言），不是空转。

## 4. 未验证 / 留给后续环

- 环 3：全门禁族（`ps-decode-selftest` 35/0 · 本 `.ps1` 80/0 · 本 `.cjs` 54/0 · `fixture-guard` 52/0 ·
  `run-gui-suites-selftest` 162/0 · `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46 ·
  `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP 27 · 8898/9223 listeners=0）。本环只单跑两份自测。
- 环 4：C30 四产物归档双核（先 copy 再覆盖 + sha256/git blob）+ 收官总账 + 台账终态 + 放锁。
- 全量 L1 未跑，基线沿用 **3202 PASS / 0 FAIL / 4 SKIP**。

## 5. 诚实清单

- 本环**没有** git commit / push / tag / stash / checkout；**没有**跑全量 L1；**没有**起第二条链。
- 本环**没有**修改驱动与锁/台账门禁语义；**没有**放宽或删除任何既有断言。
- 本环只新增两组断言与可控夹具；夹具命中路径之外的环境依赖项保持「不测」如实登记。
- 上述数字均为本环亲跑输出；无推断值冒充实测。

## 6. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 7. 下一步（环 3 指针）

环 3 只做实测对拍 + 门禁全绿：单跑新组正负例、复核夹具清理，然后按计划 §2 环 3 清单跑全部门禁；
**不得真起第二条链、不得占真锁、9223 全程不碰、8898 在位夹具不得无主静默 kill**。
基线：本 `.ps1` 80/0、本 `.cjs` 54/0、其余沿用计划 §1 表；L1 全量不跑（3202/0/4）。
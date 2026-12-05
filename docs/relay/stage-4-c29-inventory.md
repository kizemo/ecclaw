# C29 接力链 · 环 4 产物（relay-04of04 · 末环 · 收尾交接）

- **链**：`relay-chain-20261205-154927` ｜ **标签**：`[1205-1549]` ｜ **环**：4 / 4（`relay-04of04`，**末环**）
- **会话 id**：`15fe9379-9cd9-42ef-a966-993c91a2d2c7` ｜ **日期**：2026-12-05
- **批次**：C29 — 接力驱动重跑自愈 + 编码边界残余收口（计划文档 `docs/plan-relay-next26.md` §环 4）
- **上游**：环 1（`docs/relay/stage-1-inventory.md` 取证裁定）→ 环 2（`docs/relay/stage-2-inventory.md` 实施 5 文件）→ 环 3（`docs/relay/stage-3-inventory.md` 干跑对拍 + 门禁全绿）
- **本环写集**：`docs/relay/stage-4-inventory.md`（本文件）· `docs/relay/stage-4-c28-inventory.md`（归档副本）· `docs/relay/c29-stage4-append.json` · `docs/relay/c29-stage4-done.json`
- **证据留档**：`C:\Temp\c29-stage4-gate\`（门禁日志、字节核验、归档核对脚本，**一律不删**）
- **本环零代码改动**：未改任何 `.ps1` / `.cjs` / `docs/PS-ENCODING-SOP.md` / 产品码；只做**归档核对 + 门禁复跑 + 台账 + 放锁**
- **本环未 dispatch 子会话**：写集内只有文档与台账 patch，无代码改动 ⇒ 无代码写者

---

## 一、结论摘要

1. **四份 C28 同名产物已全部归档**：环 1 / 2 / 3 由上游各环归档，环 4 由本环在**覆盖原件之前**复制归档；四份副本的 `git hash-object` 与 `HEAD:docs/relay/stage-N-inventory.md` 的 blob **逐字相等**（见 §二）。
2. **门禁复跑全绿，与环 3 逐项对拍一致**：35/0 · 53/0 · 47/0 · 52/0 · 162/0 · 185/0 · typecheck RC0 · build RC0 · MCP **27** · 端口 8898/9223 **listeners = 0**。
3. **字节纪律成立**：`relay-spawn.ps1`（41037 B）与 `relay-capture-encoding-selftest.ps1`（20925 B）均 **CRLF=0 · nonASCII=0 · BOM=false**；SOP **CRLF=0 · BOM=false**。
4. **SOP 纯追加**：`git diff --numstat` = **76 / 0**，删除行计数 = **0** ⇒ append-only 成立。
5. **写集边界**：产品码（`electron/` · `src/` · `resources/` · `scripts/`）改动 = **0**；新增依赖 = **0**；5 个**链前遗留 untracked** 未提交、未删、未改。
6. **两处偏离随链带走**（沿用环 1 / 环 2 裁定，见 §六）：⑨ 组普查基线 **8 未抬到 9**；`relay-lock.ps1` **零改动**。

---

## 二、C28 同名产物归档（四份齐备 · sha256 + git blob 双核）

| 环 | 归档副本 | bytes | sha256 | git blob（副本） | git blob（HEAD 原件） | 相等 |
|---|---|---|---|---|---|---|
| 1 | `docs/relay/stage-1-c28-inventory.md` | 22321 | `F3608DCD54C554F74FBB65BB216A72234F36B056832C2D76E4EF9D9490566EE6` | `c822a194be5ef302e0f3e72370e53ff549cfa3f6` | `c822a194be5ef302e0f3e72370e53ff549cfa3f6` | ✅ |
| 2 | `docs/relay/stage-2-c28-inventory.md` | 13314 | `541A9E803E611D0D076C4F5AFB23411BAD370B90B2496819FD6C7E7C834481F5` | `dae67cfcd92168205f3f57dee10eca6518c0d79a` | `dae67cfcd92168205f3f57dee10eca6518c0d79a` | ✅ |
| 3 | `docs/relay/stage-3-c28-inventory.md` | 16403 | `1959DF50CEE99B4C74BEA73E005462B491F1A153429E9A5601C87D5A20686E17` | `d2d4f15683cc621b136acd665646ce858bc353b3` | `d2d4f15683cc621b136acd665646ce858bc353b3` | ✅ |
| 4 | `docs/relay/stage-4-c28-inventory.md` | 10722 | `D3FA048CB41C723F5542CC118EB46CDAA18C801ADC2CEC98A6677C713F4AF35B` | `93d923f7bd40d9bc737e5ecd782ea9ff78ae85d6` | `93d923f7bd40d9bc737e5ecd782ea9ff78ae85d6` | ✅ |

**环 4 归档时序**：本环在写入 C29 版 `stage-4-inventory.md` **之前**先 `Copy-Item` 出 `stage-4-c28-inventory.md`，随后 `Get-FileHash` 与 `git hash-object` **双核**（源/副本 sha256 逐字相同；副本 blob 与 `HEAD:docs/relay/stage-4-inventory.md` blob 逐字相同 ⇒ 副本就是 HEAD 上的 C28 原件本身）。
**四份原件 `docs/relay/stage-{1,2,3,4}-inventory.md` 均未被删除**（现存的是 C29 版本；C28 内容由四份 `-c28-` 副本承载）。

---

## 三、门禁复跑（与环 3 记录**逐项对拍**）

装置：`C:/Temp/c29-stage4-gate/run-gate.ps1`，日志 `G1..G8.log` 同目录（**红线：不删**）。

| 编号 | 门禁 | 环 3 记录 | 本环实测（rc） | 判定 |
|---|---|---|---|---|
| G1 | `node tools/ps-decode-selftest.cjs` | 35 / 0 | **35 PASS / 0 FAIL**（rc=0，6293 ms） | ✅ 一致 |
| G2 | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | 53 / 0 | **53 PASS / 0 FAIL**（rc=0，4803 ms） | ✅ 一致 |
| G3 | `node tools/relay-capture-encoding-selftest.cjs` | 47 / 0 | **47 PASS / 0 FAIL**（rc=0，6590 ms） | ✅ 一致 |
| G4 | `node tools/fixture-guard.cjs --selftest` | 52 / 0 | **52 PASS / 0 FAIL**（rc=0） | ✅ 一致 |
| G5 | `node tools/run-gui-suites-selftest.cjs` | 162 / 0 | **162 PASS / 0 FAIL**（rc=0，21865 ms） | ✅ 一致 |
| G6 | `node tools/regress-diff-selftest.cjs` | 185 / 0 | **185 PASS / 0 FAIL**（rc=0，4262 ms） | ✅ 一致 |
| G7 | `pnpm typecheck` | RC0 | **RC0**（2630 ms） | ✅ 一致 |
| G8 | `pnpm build` | RC0 | **RC0**（`built in 262ms`） | ✅ 一致 |
| — | MCP 运行时工具数 | 27 | **27**（`resources/mcp/host-server.mjs` 逐条 `ecclaw_*` 去重计数） | ✅ 未变 |
| — | 端口 8898 | listeners = 0 | **listeners = 0** | ✅ 一致 |
| — | 端口 9223 | listeners = 0（全程不碰） | **listeners = 0**（**本环未发出任何 kill**） | ✅ 一致 |
| — | 全量 L1 | **不跑** | **未跑** ⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 ≈3272/0/4 | ✅ 按计划执行 |

> 六项自测数字（35/0 · 53/0 · 47/0 · 52/0 · 162/0 · 185/0）与 `docs/relay/stage-3-inventory.md` §二 的 T1–T6 **逐项相同**，无一回落、无一抬高。
> `ps-decode-selftest.cjs` 仍报 **⑨ 组普查基线 8 个 PowerShell 捕获点未增**（新增登记文件在运行时解析 PS 可执行名，字面量贡献恒为 0），登记事实由**新增只增断言**钉住。

---

## 四、字节纪律（5 个改动文件逐个实测）

| 文件 | bytes | CRLF | nonASCII | BOM | 判读 |
|---|---|---|---|---|---|
| `docs/relay/relay-spawn.ps1` | 41037 | **0** | **0** | false | ✅ 源码注释纯 ASCII、CRLF=0、无 BOM |
| `tools/relay-capture-encoding-selftest.ps1` | 20925 | **0** | **0** | false | ✅ 同上 |
| `tools/ps-decode-selftest.cjs` | 17213 | 0 | 4113 | false | 中文断言文本 ⇒ nonASCII>0 属预期 |
| `tools/relay-capture-encoding-selftest.cjs` | 17502 | 0 | 5429 | false | 同上 |
| `docs/PS-ENCODING-SOP.md` | 24234 | 0 | 14020 | false | 中文文档，属预期 |

**SOP append-only 核验**：`git diff --numstat -- docs/PS-ENCODING-SOP.md` = **76 / 0**；删除行计数（`^-[^-]`）= **0** ⇒ §1–§7 **既有行一字未改**，新增内容全部落在文末（环 2 的 §8 与环 3 的 §8.6）。

---

## 五、写集越界核验（全量 `git diff --numstat`）

| 文件 | +/− | 是否在授权写集内 |
|---|---|---|
| `docs/PS-ENCODING-SOP.md` | 76 / 0 | ✅ 授权（append-only） |
| `docs/relay/relay-spawn.ps1` | 47 / 4 | ✅ 授权（**全部来自环 2**：session id 优先级 + prespawn 传参 + SPAWN_HINT；环 3 与本环**零改动**） |
| `tools/ps-decode-selftest.cjs` | 14 / 2 | ✅ 授权（⑨ 组白名单 + 1 条**只增**断言；**基线常量 8 未动**） |
| `tools/relay-capture-encoding-selftest.ps1` | 87 / 0 | ✅ 授权（只增） |
| `tools/relay-capture-encoding-selftest.cjs` | 30 / 0 | ✅ 授权（只增） |
| `docs/relay/stage-1-inventory.md` | 163 / 165 | ✅ 链产物（C28 版已被 `-c28-` 副本承载） |
| `docs/relay/stage-2-inventory.md` | 69 / 142 | ✅ 链产物 |
| `docs/relay/stage-3-inventory.md` | 98 / 169 | ✅ 链产物 |
| `docs/relay/stage-4-inventory.md` | 本环写入 | ✅ 链产物（C28 版已归档为 `-c28-` 副本） |
| `task.md` | 11 / 0 | ⚠ **链环 2 写入，不在环 2 声明写集内**（见 §六 第 3 条如实登记） |

- **产品码（`electron/` · `src/` · `resources/` · `scripts/`）改动 = 0**。
- **新增依赖 = 0**。
- 5 个**链前遗留 untracked**（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**未提交、未删、未改**，保持原状。
- `docs/relay/relay-lock.ps1` **零改动**（环 1 已证其 prespawn 早已支持 `-SessionId`，无需扩展）。

---

## 六、台账两笔 patch（只经 `docs/relay/relay-ledger.ps1` 闸门，**分次提交**）

| 笔 | patch 文件 | 意图 |
|---|---|---|
| 1 | `docs/relay/c29-stage4-append.json` | `append_stage`：`id=4` · `session_id=15fe9379-9cd9-42ef-a966-993c91a2d2c7` · `artifact=docs/relay/stage-4-inventory.md` · `write_set` · `acceptance`（状态 = `pending`） |
| 2 | `docs/relay/c29-stage4-done.json` | `{"stage_done":4, "bump_current_stage":true, "set_status":"done", "next_session_id":""}` ⇒ `current_stage` 变 5（**高于 `max_stages=4`，是完成信号不是故障**），`next_session_id` 清空 |

| 项 | 值 |
|---|---|
| 提交前 `-Action status` sha256 | `9D5FDAA54B8048FE3E8F83DA9395DDDD55A27D263DD86DF924DF157F2BACEAEF`（`status=running current_stage=4 max_stages=4 stages=3 sessions=3 notes=0`） |
| 第一笔 `-DryRun` | `LEDGER_CAS_OK` · `LEDGER_RULES_OK stages=3->4 sessions=3->3 notes=0->0` · `LEDGER_DRYRUN verified=true would_be_stages=4` |
| 第一笔 `-Action commit` | `LEDGER_COMMITED before=9D5FDAA5… after=542FA291… stages=3->4 current_stage=4->4` |
| 第二笔前重读 `-Action status` sha256 | `542FA291680B7BD577EEBB7B9205A2A6DBE4B73C9BA912A26BAC6D85A25E2E99`（`stages=4`，`4:pending`）⇒ **这就是第二笔的 `-ExpectSha256`** |
| 第二笔 `-DryRun` | `LEDGER_SESSION_REGISTERED session=15fe9379-… stage=4 source=stage_field` · `LEDGER_NEXT_SESSION_CLEARED before=15fe9379-… after=(empty)` · `LEDGER_RULES_OK stages=4->4 sessions=3->4` · `LEDGER_DRYRUN verified=true` |
| 第二笔 `-Action commit` | `LEDGER_COMMITED before=542FA291… after=50D08DE10C7339061266EA2F78DCF3AAA85FE9A83EE156D3E1887093354319C9 sessions=3->4 current_stage=4->5` |
| 收尾后 `-Action status` | `sha256=50D08DE1…19C9` · **`status=done`** · `current_stage=5` · `max_stages=4` · `stages=4 sessions=4 notes=0` · `LEDGER_CHAIN … stages=1:done,2:done,3:done,4:done all_done=true open_stages=0` |
| 放锁 | `relay-lock.ps1 -Action release -SessionId 15fe9379-9cd9-42ef-a966-993c91a2d2c7` ⇒ `LOCK_RELEASED holder=15fe9379-9cd9-42ef-a966-993c91a2d2c7` |
| 末环后**不做**的事 | **不起下一环**（第 5 环不存在）· **不写 `next-relay-prompt.txt`** · **不加长 `max_stages`** · **不做任何 git 写** · **不调用 `CreateSession`** |

---

## 七、链裁定与如实清单

**链裁定**：环 1 / 2 / 3 均 `done`（`stages=1:done,2:done,3:done all_done=true open_stages=0`），本环完成后四环全 done 且 `blocked_on` 无未结项 ⇒ **`status=done`**。

**如实清单（未做 / 不成立 / 需人介入）**：

1. **⑨ 组普查基线仍为 8，未抬到 9**（计划原文要求的唯一一处既有常量变更**未执行**）。理由（环 1 裁定）：`tools/relay-capture-encoding-selftest.cjs` 的 PS 调用全部**运行时解析**，对普查的字面量贡献**恒为 0**；抬基线会让该文件自带的 **E6** 断言翻红 ⇒ 等于**放宽既有断言**，违反「只增不放宽」红线。登记形态 = **白名单加一条 + 一条新增只增断言**（断言"该文件字面量 PS 捕获点数 = 0"），实测 **35 / 0**，与计划环 3 门禁「34 + 1 = 35/0」逐字吻合。
2. **`relay-lock.ps1` 零改动**（环 1 证明其 prespawn 分支早已消费全局 `-SessionId`，参数面无需扩展；改它会触碰锁语义）。
3. **`task.md` 的第一百七十四阶段条目由链环 2 写入**（+11 行），**不在环 2 声明的写集内** —— 属写集越界，如实登记；本环**未再改 `task.md`**，其正文仍写「Stage 1–2 进行中 / 2/4 done」，**需人工在收尾时改为终态**（见 §八 第 5 项）。
4. **prespawn / 干跑证据来自假工作区**（`C:/Temp/c29-stage3-verify/fake-repo/`），**非真链**；干跑走 `-Runtime claude-code` 分支，**不是 `cc-haha` 分支** —— 二者的 session id 解析路径相同，但 cc-haha 的可执行名解析与启动差异**未被干跑覆盖**（真链首环起环时才会真正走一遍）。
5. **`SPAWN_HINT` 仍只有一行文本**，**无机器可读出口**（JSON / 事件）—— 需要自动化判断「该补锁」时须另开形态。
6. **历史 `docs/relay/relay-spawn-output/*.txt` 的 mojibake 未被修复、也不声称已修复**：方向 D 唯一判据 = 能否反演还原原中文（「含 U+FFFD」零鉴别力，实测全库 U+FFFD = 0）；91 件中 41 件原文仍在、46 件含 1096 个 `?` 不可逆；**历史产物只冻结不修**（改写历史产物属人工验收点），新写路径继续走字节保真（CP-09 形态）。
7. **本环未跑全量 L1**（写集只落在 `docs/relay/**` + `tools/**` + SOP，非产品码）⇒ 基线沿用 **3202 / 0 / 4**，**未声称复验**。
8. **本环未做任何 git 写**（commit / add / push / tag / stash / checkout 全属人工验收点）。
9. **本环未起第二条链、未占真锁**：只 `renew` 一次 + 末环 `release`；干跑期间真链锁 sha256 逐字未变。
10. **本环未 dispatch 子会话**（写集内只有文档与台账 patch，无代码改动）。
11. `C:/Temp/c29-*`（`c29-stage1-probe/` · `c29-stage2-rollback/` · `c29-stage3-verify/` · `c29-stage4-gate/`）**一律不删**。
12. `docs/relay/next-relay-prompt.txt` 仍是**环 3 写下的环 4 版**（`RELAY_STAGE=4` / `relay-04of04`）：本环**按末环规则未重写它**，链收官后它**作废且不得被使用**（不得据此起第 5 环）。

---

## 八、交人工清单（本环**不执行**，命中即人工验收点）

1. `git add <逐个点名>` —— **禁 `git add -A`**（5 个链前遗留 untracked 不提交也不删）；再 `git commit`（Conventional Commits）。
2. `git push`（本机 push 端口时变，push 前先探；遇 schannel 握手失败加 `-c http.sslBackend=openssl`）。
3. **活台账腾位**：`docs/relay.json` **move（不是 copy）** 走（建议 `docs/relay/ledger-moved-2026-12-05-phase174c29chain.json`），否则下一链 `start-relay` 会 `exit 3`。
4. **README** 目录行 + 新增 `## 5.179` + §8「当前状态（2026-12-05 · C29）」。
5. **`task.md` 第一百七十四阶段**：环 2 写入的条目正文仍是「Stage 1–2 进行中 / 2/4 done」，请改为终态（四环全 done、台账 `status=done`、`current_stage=5` > `max_stages=4` 为完成信号、`blocked_on=[]`、`next_session_id` 已清空、锁已释放、活台账待 move）。
6. **活台账归档副本 + 本环产物入仓**：`docs/relay.json`（move 后改名）、`docs/relay/c29-stage{1,2,3,4}-{append,done}.json`、`docs/relay/stage-{1,2,3,4}-c28-inventory.md`。

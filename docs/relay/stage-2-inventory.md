# C37 环 2 · 实施（relay-wiring-check + 只增断言 + 两处文档）

> 链 `relay-chain-20261206-200108` · tag `1206-2001` · 环 `relay-02of04` · 会话 `3ad34204-2cb0-46d3-95ca-5caea7136ae3`
> 上游裁决：`docs/relay/stage-1-inventory.md` §5（R1–R4）与 §9（brief）——本环**只实现，不另立口径**。
> 计划真源：`docs/plan-relay-next33.md` §2 环 2。台账：`docs/relay.json`（`status=running` · `current_stage=2` · `max_stages=4`，开工前已核）。
> C36 同名产物**先复制**为 `docs/relay/stage-2-c36-inventory.md`（13919 B，sha256 `d4a7ea4c7fda3c7cb6e9f4ffe8e3b20c0cf305a809f0d9519f3c406d557d0b65`，两份复制时逐字相同），**原件随后才被本文件覆盖**，副本保留不删。

## 1. 结论（一句话）

交付**只读** `tools/relay-wiring-check.cjs`（16792 B，零依赖、纯 ASCII、无 BOM、CR=0、无网络、无 spawn、无写盘），把「descriptor 必须是 supervisor 形态 + prompt 逐字渲染一致 + supervisor 默认无超时」做成可重复机检；既有两份自测**只增**（E13 +23 断言、N1 +7 断言，零删改）；协议与项目裁决各追加一段/一节。本环亲跑：工具 `action=ok checks=12` 退出 0；`.cjs` **206/0**；`.ps1` **215/0**；`ps-decode` **35/0**（捕获点普查仍为 8）。全量门禁、假仓重装实证与「真实环 >600 s」终判按计划留环 3。

## 2. 交付物（写集内，逐条）

### 2.1 新工具 `tools/relay-wiring-check.cjs`

- 字节纪律：**16792 B** · sha256 `85f73ef8b27c42704bb0f00df57e843e60ef4159a764d8c2fb775a6c48625d4c` · 纯 ASCII（非 ASCII 字节 0）· 无 BOM · CR=0 · 仅 `require('node:fs')` / `require('node:path')`（**零新增依赖**、无 `child_process`、无网络、无写盘）。
- CLI（R1）：`node tools/relay-wiring-check.cjs [--repo <path>] [--descriptor <path>] [--prompt <path>] [--supervisor <path>] [--json] [--quiet]`；默认 = 仓根下 `docs/relay/relay-runtime.json`、`docs/relay/next-relay-prompt.txt`、`tools/relay-supervisor.cjs`。
- 校验（按顺序，首个失败定 `code`，已跑过的检查进 `checks[]`）：
  1. descriptor 可读 / 合法 JSON / `spawn_command` 非空 ⇒ `descriptor_unreadable` / `descriptor_invalid_json` / `spawn_command_missing`；
  2. 形态：`--` 前必须恰为 `node` + 路径尾 `tools/relay-supervisor.cjs`（`\`/`/` 归一）⇒ 否则 `spawn_command_not_supervisor`；
  3. `--` 后逐元素等于 8 元组（`{REPO}` 归一、反斜杠归一）⇒ 否则 `spawn_command_args_mismatch`；
  4. 复现启动器渲染：`{REPO}`→`--repo`、`{RUNTIME}`→`cc-haha`、`\`→`/`；记录 `rendered`；
  5. prompt：marker `then start the next link with: ` 之后到 ` (the driver reads` 之前的命令逐字等于 `rendered` ⇒ 否则 `prompt_unreadable` / `prompt_command_missing` / `render_mismatch`；
  6. supervisor：可读 / `require` 可加载 / 导出 `buildDriverOptions`·`decide`·`buildDecisionLine` / 缺省·0·负数无 `timeout` 键、`1000`→1000、`4000`→4000 / 源码无 `600000` ⇒ 否则 `supervisor_unreadable` / `supervisor_api_missing` / `supervisor_timeout_regression`。
- 输出（R3）：stdout 单行 `WIRING_CHECK action=ok checks=<n>` 或 `WIRING_CHECK action=fail code=<code> detail=<detail>`（detail 空白替换为 `_`，纯 ASCII）；`--json` 输出单个 JSON 对象（`action`/`code`/`checks[]`/`rendered`/路径），优先于 `--quiet`；`--quiet` 只留退出码。
- 退出码（R2）：`0` 通过 / `1` 判红 / `2` 用法错误（仍打印 `code=usage_error`）。

### 2.2 只增断言

- `tools/relay-capture-encoding-selftest.cjs`：新增 **E13**（+167 行、0 删除）：新工具字节纪律（存在 / 无 BOM / CR=0 / ASCII / 无 `child_process` / 无写盘调用）；真实仓 `action=ok` 且 `rendered` 与当前 prompt 内嵌命令逐字相等；裸驱动 descriptor ⇒ `spawn_command_not_supervisor`；参数缺失/多余 ⇒ `spawn_command_args_mismatch`；prompt 命令被改 ⇒ `render_mismatch`、marker 被删 ⇒ `prompt_command_missing`；注入 `600000` 的 supervisor 副本 ⇒ `supervisor_timeout_regression`、缺 `buildDriverOptions` ⇒ `supervisor_api_missing`；缺失/坏 JSON descriptor ⇒ 对应 code；CLI 退出码 0 / 1 / 2 与 `--json` 形状。**未删改任何既有断言。**
- `tools/relay-capture-encoding-selftest.ps1`：新增 **N1**（+87 行、0 删除）：真实仓 `action=ok`；裸驱动 ⇒ `spawn_command_not_supervisor`；prompt 不符 ⇒ `render_mismatch`；`600000` supervisor 副本 ⇒ `supervisor_timeout_regression`；缺失 descriptor ⇒ `descriptor_unreadable`；`--bogus` ⇒ 退出 2 + `usage_error`；断言行形状。假材料只在 `C:/Temp/c37-stage2-selftest/n1/`；**未新增 PowerShell 捕获点（普查基线恒 8）**。

### 2.3 文档（append-only）

- `docs/AGENT-RELAY.md`：**仅 §10.9 末尾**追加 7 行（重装/换运行时后跑 `node tools\relay-wiring-check.cjs`，退出码 0/1/2 语义与判定码清单，`--json`/`--quiet`）。其余章节 0 改动。
- `docs/RELAY-ADAPTATION.md`：追加 **§13**（13 行）：首验双证口径、guard 工具与判定码、重装回归、真实环 >600 s 才作无超时证据、本链零豁免、未跑 L1、看门狗仍不经 supervisor。§3/§4/§5/§9 一字未改。

## 3. 本轮实测证据（本环亲跑，非转述）

| 项 | 命令 | 结果 |
|---|---|---|
| 真实仓判绿 | `node tools/relay-wiring-check.cjs` | `WIRING_CHECK action=ok checks=12`，退出码 **0** |
| Node 自测（含 E13；E1 内又跑一遍 PS 自测） | `node tools/relay-capture-encoding-selftest.cjs` | **PASS 206 / FAIL 0**，退出码 **0**（基线 183 + 23） |
| PS 自测（含 N1） | `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | **PASS 215 / FAIL 0**，退出码 **0**（基线 208 + 7） |
| 捕获点普查 | `node tools/ps-decode-selftest.cjs` | **PASS 35 / FAIL 0**，退出码 **0**；基线 8 断言仍过 |
| 只增核验 | `git diff --numstat` 四文件 | `167/0` · `87/0` · `7/0` · `13/0`（**删除 0 行**） |

日志落盘：`C:/Temp/c37-stage2-verify-ps.log`、`C:/Temp/c37-stage2-verify-cjs.log`、`C:/Temp/c37-stage2-verify-psdecode.log`（不删）。

### 3.1 环 2 自身的起环链（第二份「经 supervisor」实证）

从本环 PowerShell 工具进程 `$PID` 向上枚举（`Win32_Process`，含 `CreationDate`）：

| 层级 | PID | 进程 | 创建时间 | 关键命令行 |
|---|---|---|---|---|
| 0 | 1583004 | `pwsh.exe` | 20:21:43 | 本工具进程 |
| 1 | 1564548 | `claude-sidecar-…exe` | **20:09:01** | `--session-id 3ad34204-2cb0-46d3-95ca-5caea7136ae3` |
| 2 | 1576368 | `pwsh.exe` | **20:08:58** | `-File …\docs\relay\relay-spawn.ps1 -Runtime cc-haha … -Execute -AdoptLock` |
| 3 | 1578100 | `node.exe` | **20:08:58** | `…\tools\relay-supervisor.cjs -- -Runtime cc-haha … -Execute -AdoptLock` |

⇒ 环 2 与环 1 同形：`claude-sidecar` ← 驱动 ← supervisor，且 `--session-id` 等于本环 `RELAY_SESSION_ID`。

## 4. 默认无超时的锚点（终判留环 3）

- 驱动/supervisor 创建于 **20:08:58**，本文件落盘时墙钟已过 **20:21**，即该 link 进程已存活 **> 750 s 且仍在运行**；本环收尾后链将照常起环 3。
- 环 3 须从台账回查环 1/环 2 的耗时并断言**至少一环 >600 s 且下一环已启动**；锚点：环 1 `finished_at=2026-12-06T20:07:04+08:00`，环 2 驱动起点 `20:08:58`，环 2 `finished_at` 见台账。
- 环 2 真实耗时应 ≈ `finished_at − max(20:08:58, 环 1 finished_at)`；若 >600 s 则以**真实环**成立，**不得**用模拟驱动补证。

## 5. 诚实清单（本环未做）

- 未跑全量门禁（`fixture-guard` / `run-gui-suites-selftest` / `regress-diff-selftest` / `relay-chain-guard --selftest` / `typecheck` / `build` / MCP 重数 / 9223 listeners）——按计划留环 3。
- 未在 `C:/Temp` 假仓做**重装模拟**的端到端实证（工具的假副本正反例已在自测内覆盖，但「旧裸驱动模拟安装器覆写 ⇒ 红；恢复 ⇒ 绿」的完整演示留环 3）。
- 未跑全量 L1（基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP**，不得宣称无回归）。
- 未做任何 git 写；未起第二条链；未碰 9223 / 8898。
- 无超时**行为**终判未下（见 §4，留环 3）。

## 6. 写集核对与环 3 brief

本环实际写入（全部在 §3 登记范围内）：`tools/relay-wiring-check.cjs`（新增）· `tools/relay-capture-encoding-selftest.cjs` · `tools/relay-capture-encoding-selftest.ps1` · `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · 本文件 · `docs/relay/stage-2-c36-inventory.md` · 两笔台账 patch · `docs/relay/next-relay-prompt.txt`。**未触碰** descriptor、`tools/relay-supervisor.cjs`、`tools/relay-lock-recover.cjs`、`docs/relay/*.ps1`、`AGENTS.md`、`CLAUDE.md`、产品码；零新增依赖；MCP 未动。

**环 3 必做**：真实仓判绿 + `--json` 对拍；假仓重装回归（裸驱动 ⇒ 红、恢复 ⇒ 绿、注入 600000 ⇒ 红、prompt 不符 ⇒ 红、缺失/坏 JSON ⇒ 红、用法错 ⇒ 2）；真实环 >600 s 证据；门禁全套（`ps-decode 35/0`、capture `.ps1 ≥215/0`、`.cjs ≥206/0`、`fixture-guard 52/0`、`run-gui-suites-selftest ≥161`（CIM 假红如实标注）、`regress-diff-selftest 185/0`、`relay-chain-guard --selftest 46/46`、`pnpm typecheck`/`build` RC0、MCP 27、9223 listeners 0）；不跑全量 L1；不起第二条链。

## 7. QUOTA RULING（逐字，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

---

产物落盘墙钟：2026-12-06T20:21:35+08:00 之后（见本文件 mtime）。
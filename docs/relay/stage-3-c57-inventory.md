# C57 环 3 · host-events O(files) 指纹校验治本 + 残留 sidecar 判定

> 链：`relay-chain-20261219-172350` · 链标 `[1219-1723]` · 环 3/4（stage 3）
> 台账校验：`docs/relay.json` `status=running` · `current_stage=3` == 本环 · `max_stages=4` ✅
> 写集：`electron/main/host-events.ts` · `tools/suites/event-summary-e2e.cjs`（仅加断言）· 本文件；探针只写 `C:\Temp\c57-s3\`。
> **零 git 写 · 零文件删除 · 零新增依赖 · 未杀任何进程 · MCP 工具数未触（仍 27）**。

---

## §1 改动（`electron/main/host-events.ts`，唯一产品改动文件）

按环 1 §2.2 方案 A 落地（目录指纹 + 单次 readdir 名单比对）：

| 改动 | 口径 |
|---|---|
| 新增 `DirStamp {mtimeMs, ctimeMs}` + `diskIndexStamp` + `currentDirStamp()` | 记录索引最近一次建立/校验通过时的事件目录指纹；目录读不到 ⇒ null（回落原路径） |
| `indexMatchesDisk(index, files)` | **快路径**：目录指纹与 `diskIndexStamp` 相同 ⇒ 只做纯内存名单比对（逐条列出的文件都在索引里，且非 unindexable 计数 == `index.size`）⇒ 跳过逐文件 `statSync`。**慢路径（保留原逻辑）**：指纹不同/无指纹 ⇒ 仍对每个文件 `statSync` 比对 `size/mtimeMs`，通过后刷新 `diskIndexStamp` |
| `ensureDiskIndex()` | 返回 `{index, files}`；`files = listLogFiles()` 只取一次，校验与合并共用（消掉原重复 readdir）；重建前先取目录指纹并挂到新索引（失败/异常 ⇒ `diskIndexStamp=null` 且回落原语义） |
| `summarizeFromIndex()` | 改用 `ensureDiskIndex()` 返回的 `files` 做索引合并（顺序仍严格等于 `listLogFiles()` 的 `(day, part)` 升序）；条目缺失仍 `return null` 回落全盘扫描 |
| `initHostEventLog()` | `scanDiskOnce` 前取目录指纹并在成功后挂上；`scanned.disabled` 时 `diskIndexStamp=null` |

**保留的语义**：指纹不符 ⇒ `scanDiskOnce()` 重建；重建失败/形态异常（`indexableEvent` 不通过）⇒ `diskIndexDisabled` 永久回落全盘扫描；`indexAppend` / 归档/滚动路径不变；所有过滤/汇总/replay 输出口径不变。

**明确代价（环 1 已登记）**：外部进程**原地改写既有文件内容**（不新增/删除/改名目录项，也不走宿主 `appendToDisk`）不会立刻被快路径检出；宿主事件目录是宿主私有 userData，唯一写者是宿主自身（写入走 `appendToDisk` + `indexAppend` 同步维护索引）；既有套件/自测无「外部原地改写 ⇒ 立即重建」断言（已 grep 核对：仅 `event-summary-e2e` 直接向当天文件追加 9MB 填充行，随后 `ecclaw_watch` 写入新分片触发 `indexAppend` 置 `diskIndex=null` ⇒ 该路径仍会重建）。

## §2 逐字节等值与实测对比（差分探针 `C:/Temp/c57-s3-probe.cjs`）

方法：旧版快照 `C:/Temp/c57-s3/host-events-old.ts`（改动前原文）与新版用 TypeScript `transpileModule` 各自编成 CJS，`paths` 桩按 `C57_USERDATA` 指向各自的数据副本；同一进程跑同组 filter。

### 2.1 逐字节等值（合成语料：6 天 × 3 分片，含坏行、无 packageId 事件、多包、多 kind、跨 seq 空间）

| 用例 | 结果 |
|---|---|
| `summarizeHostEvents`：`{packageId}` day 桶 / hour 桶 · `{}` · `{kind}` · `{sinceSeq}` · `{packageId+sinceSeq}` · `{packageId+untilSeq}`（7 组，去掉 `dir` 字段） | **7/7 逐字节相同**（样例 total=126） |
| `replayHostEvents`：`{packageId}` · `{kind}` · `{sinceSeq}`（3 组） | **3/3 逐条相同** |

失效/异常回退：
- **外部新增文件**（写入 `events-2026-12-15.99.jsonl`，目录项变化）：新旧均检出并重建，新汇总 `pkg-Z total=1` 与旧一致；
- **形态异常**（追加 `kind:"constructor"` 行 ⇒ `indexableEvent` 拒绝）：索引作废回落全盘扫描，新旧 `{packageId}` hour 桶输出相同（total=31）。

### 2.2 性能（同一数据集副本；稳态 = `initHostEventLog()` 后预热 1 次，再测 25 次 `summarizeHostEvents({packageId})`）

| 数据集（文件数） | `statSync` 次数 / 次汇总 | 稳态 median 旧 → 新 (ms) | init 旧 → 新 (ms) |
|---|---|---|---|
| 1×（32 文件） | 旧 **32** → 新 **1**（仅目录 stat） | 1.122 → **0.473** | 48.3 → 46.7 |
| 4×（128 文件） | 旧 **128** → 新 **1**（仅目录 stat） | 2.905 → **0.803** | 181 → 167.7 |
| **4× 文件数增长比** | — | 旧 2.59× → 新 **1.70×**（min 1.89×） | — |

- 核心证据：指纹校验系统调用数从 **O(files) 次 `statSync`** 降为 **1 次目录 `statSync` + 1 次 readdir + O(files) 纯内存名单比对**（32→1、128→1）。
- 4× 文件条数口径增长比 **1.70×**（median）显著低于 C54 登记的 **7.01×**，达到环 1 草案目标 ≤2×；与 C54 的 7.01× 非同一数据集，数值仅供量级对照。

## §3 既有套件断言增量与基线

- `tools/suites/event-summary-e2e.cjs` 仅加 2 条断言（不改既有断言）：
  1. **索引汇总与全盘扫描汇总逐字段等值（C57 环 3）**：`{packageId}` 汇总（索引快路径）与无过滤汇总（全盘扫描）对同一包比较 `total/count/firstSeq/lastSeq/firstAt/lastAt/kinds/byKind` 逐字段相等；
  2. **索引汇总二次调用结果一致（C57 环 3 快路径稳定）**：连续两次 `{packageId}` 汇总 JSON 完全一致。
- 增量理由：环 3 唯一产品改动把指纹校验改为目录指纹快路径，须在既有 L1 套件里常驻「索引路径 == 全盘路径」的行为断言。
- 实测：`node tools/run-gui-suites.cjs event-summary` ⇒ `event-summary-e2e.cjs: PASS=24 FAIL=0 SKIP=0`（新基线 **24/0**，原 22/0，+2）。**全量 L1 新基线预期 112 套 / 3514 断言 / SKIP 5（+2）**，由环 4 全量 L1 复核。日志：`C:/Temp/c57-s3-suite.log`。
- 回归：`pnpm typecheck` RC=0；`pnpm build` RC=0（`out/` 已用新代码重建）；探针等值/失效见 §2。

## §4 残留 claude-sidecar 一手取证与判定（只登记，未杀任何进程）

采集：`Get-CimInstance Win32_Process`（Name 含 `claude-sidecar`），2026-12-19 17:32（原始输出 `C:/Temp/c57-s3-sidecar.txt`）：

| PID | PPID | 父进程 | 起始 | 角色 / 归属 |
|---|---|---|---|---|
| 299424 | 299420 | `Claude Code Haha.exe` | 09:38:04 | sidecar `server` — 桌面应用侧车服务端 |
| 300740 | 299420 | `Claude Code Haha.exe` | 09:38:06 | sidecar `adapters` — 桌面应用适配器 |
| 311028 | 299424 | sidecar | 09:39:08 | 桌面交互会话（09:39 起） |
| 134376 | 299424 | sidecar | 11:39:52 | 桌面交互会话（11:39 起） |
| 317960 | 299424 | sidecar | 16:41:22 | 本链激活会话（桌面交互，16:41 起） |
| 117176 | 133792 | `pwsh.exe` | 17:24:15 | 链环 1 无头侧车（父为 relay-spawn 驱动） |
| 188680 | 116332 | `pwsh.exe` | 17:28:05 | 链环 2 无头侧车（父为 relay-spawn 驱动） |
| 249108 | 234584 | `pwsh.exe` | 17:32:21 | 本环（环 3）无头侧车（父为 relay-spawn 驱动） |

- **判定**：现存的 `Claude Code Haha.exe` 进程树（父 299420 / 侧车 299424）下的全部 sidecar 是**桌面应用/桌面交互会话进程**，不是测试夹具、不占 8897/8898、不持链锁 ⇒ **不可在链内治理，不杀**（杀掉会打断桌面会话）。
- C54 观察项点名的 PID 477848 / 855868 当前已不在清单中（随桌面会话/宿主回收，非永久泄漏）。
- 链自有侧车特征：父进程为 `pwsh.exe`（relay-spawn 驱动）+ `--output-format json --session-id <链环 uuid>`；本环开工时环 1/环 2 的无头侧车（117176 / 188680）仍驻留 —— 如实登记供环 4 链尾取样参考（桌面侧车仍在属正常；链侧车按 `pwsh` 父进程 + 命令行区分，只登记不杀）。

## §5 写集与证据路径

- 仓内写入：`electron/main/host-events.ts` · `tools/suites/event-summary-e2e.cjs`（仅加断言）· 本文件；台账 patch `docs/relay/c57-stage3-a.json`（仅 append_stage）。
- 仓外探针/日志：`C:/Temp/c57-s3/host-events-old.ts`（改前快照）· `C:/Temp/c57-s3-probe.cjs` · `C:/Temp/c57-s3/probe-result.json` · `C:/Temp/c57-s3-typecheck.log` · `C:/Temp/c57-s3-build.log` · `C:/Temp/c57-s3-suite.log` · `C:/Temp/c57-s3-sidecar.txt` · `C:/Temp/c57-s3-advance-prompt.cjs`。

## §6 下一环 prompt 推进登记

按协议与环序（8 处改写 + 完成规则两端推进）把 `docs/relay/next-relay-prompt.txt` 推进到环 4：`RELAY_STAGE=4` · `RELAY_SESSION_ID=7f3e9a24-c1b8-4d62-9a0e-5b2f6c8d1e47` · `RELAY_LINK=relay-04of04` · 产物名 `docs/relay/stage-4-c57-inventory.md` · CHAIN 头行 / 阶段句 / session 命名句 / 完成规则五个 clause 两端、**以及台账 `stage_titles=null` 时启动器硬编码的 `STAGE PLAN:` 兜底行**（本环语义性改动：改为 `4. verification and closeout`，对应计划文 §4 Y4）。写后校验：旧 token 0 残留、字节保真（无 BOM、39 行、8738 字节）；`node tools/relay-wiring-check.cjs` ⇒ **`WIRING_CHECK action=ok checks=12`**。

## §7 已验证 / 推断 / 未验证

- **已验证**：索引快路径/慢路径/回落语义改动（源码回读 + 探针）；10 组汇总/replay 输出新旧逐字节相同；失效（外部新增文件）与异常回落等值；stat 次数 32/128→1；4× 文件数增长比 1.70×；`pnpm typecheck` RC=0；`pnpm build` RC=0；`event-summary-e2e` 24/0/SKIP0；wiring `action=ok checks=12`；sidecar 进程清单一手采集。
- **推断**：全量 L1 断言总数将为 3514（+2）——由环 4 实跑复核；`event-summary-e2e` 之外的事件族套件未在本环重跑（环 4 全量 L1 覆盖）。
- **未验证**：差分探针语料未含 `.gz` 归档文件（`.gz` 读取路径未改动，`scanDiskOnce`/`readLog` 一字未改）；未验证外部进程原地改写既有内容时快路径的延迟检出（已登记为方案 A 的明确代价）。

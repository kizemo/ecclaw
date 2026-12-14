# C44 · 环 2 · 实施（五件装置整件升级 + 私有改动合并 + TTL 5400）

> 链：`relay-chain-20261214-152703` · 环 `relay-02of04` · session `42736d57-cd32-4227-b657-a6899384ea9f`
> 写集：`docs/relay/relay-lock.ps1` · `relay-spawn.ps1` · `relay-watch.ps1` · `relay-ledger.ps1` · `start-relay.ps1` · `docs/relay/relay-runtime.json` · 本文件
> 证据全部为 **2026-12-14 本会话终端实测**（sha256 取前 16 位写作 sha16；字节数与行数为实测值）。

---

## 0. 结论（先给答案）

1. **五件装置已整件升级为上游 `agentask-relay/device/` 字节**，其中 **3 件与上游逐字节相同**
   （`relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1`），**2 件为「上游字节 + 本仓私有段」的合并件**
   （`relay-spawn.ps1` / `relay-watch.ps1`）。**未运行 `install-relay.ps1`（任何参数）**。
2. **私有改动 P1/P2/P3 已逐条合并回新版**：P1（C28 逐字节捕获助手 162 行，原样取回）、P2（C29 prompt 会话 id 回退）、
   P3（`-MaxSilenceMinutes` + `-KeepRunnerLeftovers` + `Get-RunnerLeftoverPids` + 残留清理块）。
   **P4/P5/P6 一律取上游实现**（`$chainTerminal` 存在且只有一份，本仓旧 `$terminal` 已不存在）。
3. **锁 TTL 已提到 5400**（`relay-runtime.json` + 上游脚本默认值两处一致），且**实测** `renew` 输出 `ttl_s=5400`。
4. **家规三件零改动**：`AGENTS.md` / `CLAUDE.md` / `docs/RELAY-ADAPTATION.md` 的 sha256 与环 1 §6 表**逐件相同**
   （另加 `docs/AGENT-RELAY.md`、`docs/RELAY-SOP.md`、两份 capture 自测 = **7 件字节未动**）。
5. **装置相关门禁 3/4 绿**：`wiring-check ok checks=12` ✅ · `chain-guard 46/46` ✅ · `doctor ok findings=0` ✅ ·
   **capture 两份未绿**（仓库原 `.ps1` 直跑在第 696 行中止；探针版 214/1；`.cjs` 225/4）—— 红点全部定位为
   **上游语义变更导致的断言/夹具过期**，**不是产品回退**；修复清单 4 点已用探针实测确认（见 §6），**属环 3 写集**。
6. **本环自查发现并修掉一处合并缺陷**（M3 行号漂移 ⇒ prespawn 被调用两次 ⇒ spawn 必在
   `FAIL reason=lock_prespawn_failed exit=3` 处中止、下一环起不来）—— 详见 §3.1 的 M3-fix 与 §8 的 D-11。
7. **本环未做任何 git 写**；未删任何文件；临时产物只在 `C:/Temp/ecclaw-verify`。

---

## 1. 备份（环 2 第一动作）

**落点**：`C:/Temp/ecclaw-verify/c44-backup/<仓内相对路径>`（镜像目录，**只增不删**）·
**清单**：`C:/Temp/ecclaw-verify/c44-backup-sha256.txt`（每行 = 路径 · 字节 · sha256 全长 · match 标记）。

| # | 仓内相对路径 | 字节 | sha256（备份实测 = 环 1 §6 表） |
|---|---|---|---|
| 1 | `AGENTS.md` | 24298 | `68bc182e2cef388c83325a365159f798871ca52d7853d3a8c0d6549ba018b319` |
| 2 | `CLAUDE.md` | 5081 | `663bb6ffa431d0eaa90cc9f879505ccc26cdeb97302fca63dfeca7d084b32c29` |
| 3 | `docs/RELAY-ADAPTATION.md` | 17565 | `f004d6879b14a2eaa9d6128a49ccfbd8abb95b20ea722ac84f6add4a07614640` |
| 4 | `docs/AGENT-RELAY.md` | 46265 | `04143db5249dcb02efa96c6aa469a12a8baab64ec4b6fef6b5ee27a90a59bee1` |
| 5 | `docs/RELAY-SOP.md` | 7455 | `882011499729e86c96128a93c6d91fc047b7c0741261cbcb8a447f5e81798e63` |
| 6 | `docs/relay/relay-runtime.json` | 2213 | `7d5797c864c45bf6f66c5c880593214540fee82840b7efe81ac59c256c58bd9e` |
| 7 | `docs/relay/relay-lock.ps1` | 25728 | `e6720164d93e2027e96a6441466547f330986d8d9c7e815f51f0ec0318ee77f4` |
| 8 | `docs/relay/relay-ledger.ps1` | 50185 | `0e24ded5e22a360d1d503f978064dce82a93fbaa719065bdd15428796d4b734c` |
| 9 | `docs/relay/relay-spawn.ps1` | 41231 | `eba96a80882b23f5703a2d8dd339bd3a3781e4225dfbd6487f31b21225523507` |
| 10 | `docs/relay/relay-watch.ps1` | 16322 | `91048726ddc223d4ed746804705b616bd6dd5a7ea59878e71ae4307157a11917` |
| 11 | `docs/relay/start-relay.ps1` | 64249 | `7003a66903a55194fb9a1a8734b93fa560c71e2e682f9fa8203f27c711f28ea5` |
| 12 | `tools/relay-capture-encoding-selftest.ps1` | 82702 | `c973ad5aebb83bfcb4e81c240fa0031c08517963937e80890187f51e46f4007f` |
| 13 | `tools/relay-capture-encoding-selftest.cjs` | 67013 | `400542a15f4f225653b4785f27e4c4accac5c95c8cc9087fc7700c46103ef953` |

**逐件复核**：13/13 `match=True`（`c44-backup-sha256.txt` 实测输出）。备份目录未被覆盖、未被删除。

---

## 2. 整件升级：上游 `device/` → `docs/relay/`（逐字节复制，未手抄 diff）

| 装置件 | 上游 `device/` 字节 / sha16 | 升级后本仓字节 / sha16 | 与上游相同？ |
|---|---|---|---|
| `relay-lock.ps1` | 37116 / `cbc2e6b5c265a40b` | 37116 / `cbc2e6b5c265a40b` | ✅ 逐字节相同（无私有段） |
| `relay-ledger.ps1` | 55335 / `930a5186767436a8` | 55335 / `930a5186767436a8` | ✅ 逐字节相同（P4/P5/P6 取上游） |
| `start-relay.ps1` | 65625 / `5ce2b1d42d696156` | 65625 / `5ce2b1d42d696156` | ✅ 逐字节相同（纯升级项） |
| `relay-spawn.ps1` | 37353 / `9f0807cbd90e47ac` | **47936 / `a7cc00eb9177d462`** | ❌ 合并件（+10583 B / 774 → 1001 行；含 M3-fix，见 §3.1） |
| `relay-watch.ps1` | 21333 / `51ba2aee57edbc2a` | **22379 / `a08ca1e52308bf1c`** | ❌ 合并件（+1046 B / 503 → 531 行） |

- 上游源：`F:\soft\00selfmade\agentask-relay\device\`（与 `tool/templates/` 5/5 同字节，见环 1 §1.2）。
- **编码**：五件复制后与合并后均为 **ASCII、无 BOM、LF 行尾**（合并脚本 `writeLines()` 逐字节校验 >127 即中止），
  首 3 字节 `3c 23 0a` ⇒ **PS 5.1 按 GBK 读吞 LF** 的老坑未复现。
- **语法复核**：两件合并件均通过 PowerShell 解析器检查（`[scriptblock]::Create` 无错）。

---

## 3. 私有改动合并清单（逐项证据）

合并脚本：`C:/Temp/ecclaw-verify/merge-c44.cjs`（纯文本拼接，**每个锚点断言恰好命中一次**，任一锚点不符即 `process.exit(1)`）。

### 3.1 `docs/relay/relay-spawn.ps1`（上游 774 行 → 1001 行）

| ID | 私有项 | 处置 | 证据 |
|---|---|---|---|
| **M1** | **P1 · C28 捕获助手**（`Decode-CapturedBytes` · `New-CapturedLine` · `Add-CapturedChunk` · `Invoke-CapturedProcess`，备份 90–244 行） | **原样插入**上游第 93 行之后（`function Say` 之后），**一字不改** | 合并件含 `# --- C28 capture helpers (begin) ---` 与 `# --- C28 capture helpers (end) ---` 两个标记，且**各出现 1 次** |
| **M2** | **P2 · C29 prompt 会话 id 回退**（备份 421–441） | 替换上游 269–272（上游只走 ledger，ledger 空则新生成 GUID） | 合并件含 `$sessionIdSource = 'parameter' / 'ledger' / 'prompt' / 'generated'` **四个来源**，且顺序断言 `parameter < ledger < prompt < generated` **通过**（与环 1 §3 P2 口径一致：ledger 为主、prompt 为回退） |
| **M3** | **P2 续 · 链锁持有者读取 + `SPAWN_HINT`**（备份 641–682） | 替换上游的 permit 段（**实际落到 560–564，偏差已由 M3-fix 修正**，见下） | 合并件含 `$chainLockHolder` 读 `$PSScriptRoot\.relay.lock` · `$prespawnArgs` · `SPAWN_HINT reason=chain_lock_absent` · `SPAWN_HINT_V1 reason=chain_lock_absent` |
| **M4** | **C28 探针捕获**（备份 550–560） | 替换上游 483–485 | 合并件探针走同一字节捕获通道 |
| **M5** | **运行块整体合并**（B43 在飞证据 + C28 字节捕获） | 替换上游 664–725 | 见 §3.3 |

**M5 合并后的运行块要点**（上游语义 + 本仓语义并存，不是二选一）：

- 证据文件 **先写头行再起子进程**：`SPAWN_INFLIGHT attempt=… stage=… sid=… runtime=… started_at=…` 与 `SPAWN_COMMAND <exe> <args>`
  两行**在子进程启动前**写入 `$inflightOutputFile`（B43 语义：头行有、结束标记无 ⇒ 可区分「从未启动」与「还在跑」）。
- 子进程输出走 **C28 字节通道**：`Invoke-CapturedProcess -FilePath $exeCmd.Source -Arguments $cmdArgs -WorkingDirectory $WorkspaceDir`，
  退出码取 `$runtimeCapture.ExitCode`（**不走 `$LASTEXITCODE`**，字节通道不设它）。
- **回退分支**（字节通道起不来该可执行文件时）：`[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)` → 文本捕获 → 复原 →
  `$runExit = $LASTEXITCODE`。**合并件中 `$runExit = $LASTEXITCODE` 恰好出现 1 次**（只在回退分支内）。
- 工作目录：**`Set-Location -LiteralPath $WorkspaceDir`** 后运行，`finally` 复原 `$prevCwd` ⇒ 头less CLI 在链工作区里跑。
- 落盘：`[IO.File]::WriteAllText($outFile, $outText, [Text.UTF8Encoding]::new($false))`，末尾追加 `SPAWN_EXIT code=<n> ended_at=<ts>`。

**反向断言（防「两留」）**：

- `$prespawnArgs += @('-SessionId', $requestedSessionId)` 出现 **0 次**（permit **不**绑定请求 id，只带链锁持有者 id）；
- 引号包裹的 `'acquire'` 出现 **0 次**（permit 走 `-Action renew` 语义，不误触 acquire）。

**M3-fix（本环自查发现并已修 · 属本环合并缺陷，不是上游与私有的语义分歧）**

合并脚本按「自下而上」替换（先动后面的行，避免行号漂移），但 **M4 改变了行数**（上游 3 行 → 备份 11 行，净 **+8**），
于是 M3 的目标行号整体后移 8 ⇒ **M3 实际替换掉的是上游 560–564（`lock_script_missing` 守卫）**，
上游自己的 permit 调用（568–573）**留了下来** ⇒ 合并件里 prespawn 会被调用**两次**：
第一次（C29 + C28 字节捕获）写出 permit，第二次命中上游锁的 `permit_outstanding` 判定（exit 3）
⇒ **spawn 必然在 `FAIL reason=lock_prespawn_failed exit=3` 处中止**（下一环起不来）。

- **发现方式**：`git diff --no-index -U0 上游 合并件` 的 hunk 头显示上游 560–563 与 565 被删，
  而 566–567（one-time permit 注释的后两行）**成了孤儿**留在文件里。
- **处置（已落盘）**：把上游 560–567 原样补回（`lock_script_missing` 守卫 5 行 + one-time permit 注释 3 行），
  并删除重复的上游 permit 调用与其孤儿注释 ⇒ 合并件内 `SPAWN_PERMIT ok nonce=` 匹配**恰好 1 处**、
  `-Action prespawn` 调用**恰好 1 处**、`$permitNonce = ''` **恰好 1 处**、`$permitExit = $LASTEXITCODE` **恰好 1 处**（只在回退分支）。
- **修后复核**：ASCII / 无 BOM / 无 CR ✓ · PowerShell 解析器通过 ✓ ·
  对上游的 `git diff --no-index` 差异只剩 C28 助手插入 · session-id 段 · 探针捕获 · permit 段 · 运行块五处**预期差异** ·
  capture 探针复跑 **PASS 214 / FAIL 1**（与修前一致 ⇒ 环 3 的 4 点范围不变）· 门禁三项仍全绿。
- **`relay-watch.ps1` 同项复核**：其合并对上游的 `git diff --no-index` 只有 **3 处纯插入**（+2 参数 · +13 函数 · +13 清理块），
  **零删除** ⇒ 无同类行号漂移缺陷。

### 3.2 `docs/relay/relay-watch.ps1`（上游 503 行 → 531 行）

| ID | 私有项 | 处置 | 证据 |
|---|---|---|---|
| **W1** | `-MaxSilenceMinutes` 参数 + `-KeepRunnerLeftovers` 开关 | 插入上游参数块（第 64 行 `  [int]$MinRespawnGapMinutes = 10,` 之后） | 合并件中 `[int]$MaxSilenceMinutes = 0,` 与 `[switch]$KeepRunnerLeftovers,` **各出现 1 次** |
| **W2** | `Get-RunnerLeftoverPids` 函数（备份 130–141） | 插入 `function Invoke-Script` **之前** | 合并件中该函数**出现 1 次** |
| **W3** | 残留进程清理块（备份 201–212，`WATCH_LEFTROVERS_KILLED` 报告） | 插入 `Invoke-AutoRespawn` 的 `$hits -lt 1` 检查之后 | 合并件中 `WATCH_LEFTROVERS_KILLED` **出现 1 次** |

> W1/W2/W3 属 **ecclaw 专属**（夹具 electron 实例占 9223 等端口，重拉前不清理则新实例起不来），
> 上游 `device/relay-watch.ps1` 无此三者 ⇒ 必须保留。

### 3.3 `docs/relay/relay-ledger.ps1` · `docs/relay/start-relay.ps1`

**零合并动作**：两件**整件 = 上游字节**（sha16 逐件相同）。
P4（`$terminal` → `$chainTerminal`）、P5（doctor `stage_session_mismatch`）、P6（rule 4b 重绑）
按环 1 §3 裁决 **一律取上游** ⇒ 本仓旧实现随整件替换一并消失（不是「两留」）。

---

## 4. 描述符：锁 TTL 5400（唯一改动）

`docs/relay/relay-runtime.json`：

| 键 | 改前 | 改后 |
|---|---|---|
| `lock_ttl_seconds` | `1800` | **`5400`** |
| `spawn_command` 里的 `-Model` | `MiniMax-M3.1-Flash` | `MiniMax-M3.1-Flash`（**一字未动**，F7 铁律：不得回退成 `-Model auto`） |
| `runtime` / `next_link_mode` / `spawn_rule` / `rule_files` / `model_ruling_2026_12_08` / `model_sync_2026_12_14` | — | **一字未动** |

**两处一致性**：上游 `relay-lock.ps1` 脚本默认值 `$defaultTtlSeconds = 5400`（整件升级已带入）+ 描述符 `5400` ⇒ 一致。
（只改其一会出事：描述符写 1800 时脚本按**记录值**走 1800，`ttl_source=recorded` 即此情形。）

**文件 sha256**：`7d5797c8…` → **`2b39e0e336737d32`**（字节数仍为 2213）。

---

## 5. 锁记录迁移（旧记录 → 新脚本可续）

上游 `relay-lock.ps1` 的 `renew` 读锁记录的 `renew_after` 字段（B45 新增），本仓**旧锁记录没有该属性**
⇒ 旧记录上 `renew` 报「在此对象上找不到属性 renew_after」。按协议动作迁移（**未手改锁文件**）：

1. `relay-lock.ps1 -Action release -SessionId 42736d57-…`（清掉旧格式记录）；
2. `relay-lock.ps1 -Action acquire -SessionId 42736d57-… -Stage 2 -Title 'relay stage 2 (C44 device upgrade)'`
   ⇒ 新脚本写新格式记录，输出 `LOCK_ACQUIRED … ttl_s=5400 ttl_source=descriptor`；
3. `relay-lock.ps1 -Action renew` ⇒ `LOCK_RENEWED … ttl_s=5400 ttl_source=recorded`；
4. `relay-lock.ps1 -Action status` ⇒ `state=LIVE ttl_s=5400`。

**持有者 = 本环 session id `42736d57-cd32-4227-b657-a6899384ea9f`**（手交时转交下一环）。

---

## 6. 门禁实测结果（诚实记录）

### 6.1 绿的（3 项）

| 门禁 | 命令 | 结果 |
|---|---|---|
| wiring-check | `node tools/relay-wiring-check.cjs` | `WIRING_CHECK action=ok checks=12` ✅ |
| chain-guard 自测 | `node tools/relay-chain-guard.cjs --selftest` | `PASS 46 / 46` ✅ |
| doctor（本链台账） | `pwsh -File docs/relay/relay-ledger.ps1 -Action doctor -LedgerPath docs/relay.json` | `DOCTOR_VERDICT ok findings=0`，exit 0 ✅ |

### 6.2 红的（capture 两份）

| 自测 | 结果 | 红点 |
|---|---|---|
| `tools/relay-capture-encoding-selftest.ps1`（**仓库原文件直跑**） | **在第 696 行中止**（`Where-Object` 抛错）⇒ 中止前 PASS 97 / FAIL 8（H4 ×2 + J1 ×6），215 项未跑完 | H4 两条按**行号**取 `CONFIG_DIR`/`ARGS`（上游把头行写在前面）⇒ 过期；J1 六条因假仓不在 `docs\relay` 下而拿不到 `SPAWN_HINT` ⇒ **夹具前置条件过期** |
| 同上 · **探针版**（§6.3，补上 3 处上游适配后跑完） | **PASS 214 / FAIL 1**（总 215） | 唯一红点 `FAIL M1 - the descriptor keeps every other field`：断言 `lock_ttl_seconds === 1800`，现已 **5400** ⇒ **断言过期**，非产品回退 |
| `tools/relay-capture-encoding-selftest.cjs` | **PASS 225 / FAIL 4**（总 231） | E1 ×3（由 `.ps1` 红点的级联）+ E12（同一条 1800 断言）+ 自身 J1 夹具红点 |

**早期红点及其归因**（同一轮运行中出现过、现已定位到根因）：
H4 ×2（证据文件布局）、J1 ×6 + `.ps1` 在第 696 行中止 —— 三者**全部由上游装置语义变更引起**，不是合并引入的缺陷。

### 6.3 探针：把上游适配点先补上，量出**环 3 的完整剩余范围**

- 探针脚本：`C:/Temp/ecclaw-verify/probe-selftest.cjs` → 生成
  `C:/Temp/ecclaw-verify/probe/relay-capture-encoding-selftest.probe.ps1`（**仓内零改动**，探针只落 `C:/Temp`）。
- 探针施加的 3 处适配（**均为上游新语义所需，不是削弱断言**）：
  1. `repoRoot` 钉死到本仓（探针副本要跑本仓装置，不能靠相对路径自定位）；
  2. J1 夹具的假仓改为嵌套在 `fake-repo\docs\relay`（上游在飞闸门要求锁目录在 `docs\relay` 下）；
  3. H4 的 `CONFIG_DIR` / `ARGS` 行改为**按前缀查找**（上游证据文件**头行在前**，不再是第 0/1 行）。
- **探针全量跑完结果：PASS 214 / FAIL 1**（唯一红点仍是 M1 的 TTL 断言）
  ⇒ **环 3 的修复范围被精确收敛为 4 点**：

| # | 文件 | 修复内容 | 计数影响 |
|---|---|---|---|
| 1 | `.ps1` H4 | `CONFIG_DIR` / `ARGS` 断言改**按前缀定位**（对应上游「头行先写」布局） | 总数仍 215 |
| 2 | `.ps1` J1 | 假仓夹具改嵌套 `fake-repo\docs\relay`（**断言文本不变**） | 总数仍 215 |
| 3 | `.ps1` M1 | 描述符 `lock_ttl_seconds` 断言 `1800 → 5400` | 总数仍 215 |
| 4 | `.cjs` E12 + J1 | 同一条 1800→5400 断言；J1 夹具同样改嵌套（E1 ×3 随 `.ps1` 转绿自动消） | 总数仍 231 |

**计数守恒**：环 3 收官口径 = `.ps1` **215/0** · `.cjs` **231/0**（**不增不减**，只改断言语义 ⇒ 不违反计划「检查计数不变」红线）。

### 6.4 证据文件布局变更的消费者核查

`relay-spawn-output` 的引用面实测（grep 全仓）：**只有驱动自身**、`relay-watch.ps1:340` 与归档文档
⇒ **没有任何产品代码依赖旧的「首行即子进程输出」布局** ⇒ 上游新布局无下游破坏面。

---

## 7. 家规三件零改动证明（sha256 逐件复核）

| 文件 | 环 1 §6 基线 sha16 | 本环结束实测 sha16 | 结论 |
|---|---|---|---|
| `AGENTS.md` | `68bc182e2cef388c` | `68bc182e2cef388c` | ✅ 一字节未动 |
| `CLAUDE.md` | `663bb6ffa431d0ea` | `663bb6ffa431d0ea` | ✅ 一字节未动 |
| `docs/RELAY-ADAPTATION.md` | `f004d6879b14a2ea` | `f004d6879b14a2ea` | ✅ 一字节未动 |
| `docs/AGENT-RELAY.md`（D-1 协议件） | `04143db5249dcb02` | `04143db5249dcb02` | ✅ 一字节未动 |
| `docs/RELAY-SOP.md` | `882011499729e86c` | `882011499729e86c` | ✅ 一字节未动 |
| `tools/relay-capture-encoding-selftest.ps1`（P8 F7 修复） | `c973ad5aebb83bfc` | `c973ad5aebb83bfc` | ✅ 一字节未动 |
| `tools/relay-capture-encoding-selftest.cjs`（P8 F7 修复） | `400542a15f4f2256` | `400542a15f4f2256` | ✅ 一字节未动 |

⇒ **7 件字节未动**；本环写集内的实际改动**只发生在 5 件装置 + 描述符 1 个数 + 本文件**。

---

## 8. 偏离登记（续环 1 的 D-1…D-5）

| ID | 事项 | 实测依据 | 处置 | 需人工确认 |
|---|---|---|---|---|
| **D-1**（承环 1） | 协议件不同步：`docs/AGENT-RELAY.md` 14 节 vs 上游 18 节 | 承环 1 §10 | 本链不升级协议件（计划红线） | **是**（环 4 交人工） |
| **D-2**（承环 1） | 产物命名：环 2/3/4 产物为 `stage-N-c44-inventory.md` | 承环 1 §10 | 本文件即 `docs/relay/stage-2-c44-inventory.md` | **是**（承环 1） |
| **D-3**（承环 1） | 备份 13 件而非计划写的 11 件 | 承环 1 §10 | 按 13 件执行（§1） | 否 |
| **D-4**（承环 1） | 上游 B45 未 commit（`relay-ledger.ps1` / `start-relay.ps1` 属未提交改动） | 承环 1 §10 | 本链照用「上游 `device/` 当前字节」 | **是**（交人工） |
| **D-5**（承环 1） | 五件必须原子同升（B43 在飞台账跨 4 件） | 承环 1 §10 | 已整件升级 + 合并（本环 §2/§3） | 否 |
| **D-6** | **证据文件布局变更（上游 B43）**：`relay-spawn-output\<sid>.txt` 现在**先写头行**（`SPAWN_INFLIGHT` / `SPAWN_COMMAND`）再写子进程输出，结束标记 `SPAWN_EXIT` 在最后 | 合并件 §3.1 M5 | capture `.ps1` 的 H4 两条断言（按行号取 `CONFIG_DIR`/`ARGS`）**已过期** ⇒ 环 3 改按前缀定位；**下游消费者核查：无产品依赖旧布局**（§6.4） | 否（环 3 修） |
| **D-7** | **在飞闸门的夹具前置条件变更（上游 B43）**：spawn 的在飞闸门需要锁目录落在 `docs\relay` 下 ⇒ capture `.ps1` 的 J1 假仓（`fake-repo` 顶层）不再命中闸门 | capture `.ps1` J1 ×6 + 第 696 行中止 | 环 3 把 J1 假仓嵌套为 `fake-repo\docs\relay`（**断言文本不变**）；`.cjs` 侧同改 | 否（环 3 修） |
| **D-8** | **TTL 断言过期**：`capture .ps1` M1 与 `.cjs` E12 断言 `lock_ttl_seconds === 1800`，而本链按计划把 TTL 提到 5400 | capture `.ps1` 214/1、`.cjs` 225/4 | 环 3 改断言为 5400（**断言随计划变更更新，不是放宽判据**）；计数 215/231 不变 | 否（环 3 修） |
| **D-9** | **计划专有验收 ② 的目标文件不是台账**：`docs/relay/c43-closeout-done.json` 是**补丁**（只含 `set_status` / `notes_append`），拿它跑 doctor 必然 exit 3 `dangling findings=2` | 实测：该文件跑 doctor ⇒ exit 3 + `dangling findings=2`；而 `docs/relay/ledger-moved-2026-12-11-phase186c43chain.json` 等是**完整归档台账** | 环 3 专有验收 ② 改用**完整归档台账**跑 doctor（C43 收官台账），断言「不报 `beyond_stage_cap` / `stage_missing` / `stage_session_mismatch` 且 exit 0」 | **是**（环 3 执行口径需人工知晓；若人工坚持用该 patch 文件，则需改判据） |
| **D-10** | **环 2 声明写集未含 `docs/relay/next-relay-prompt.txt`**：但 prompt 的手交规则（本次 prompt 文件第 37 行）**明文要求**把它复制改写为下一环 prompt，且链的推进依赖它 | 环 2 写集 = 7 件（不含 prompt 文件）vs prompt 手交规则 | 本环**照手交规则写入**该文件（只改 `RELAY_STAGE` / `RELAY_LINK` / `RELAY_ARTIFACT` / `RELAY_SESSION_ID` 四处 + 手交规则段随阶段推进），并**在环 3 的台账条目写集里显式列出**该文件 | **是**（环 4 交人工知晓该写集缺口） |
| **D-11** | **本环合并缺陷（M3 行号漂移）**：合并脚本自下而上替换时，M4 把上游 3 行换成备份 11 行（净 +8），M3 的目标行号整体后移 ⇒ M3 替换掉的是上游 560–564（`lock_script_missing` 守卫）而非 permit 调用 ⇒ 合并件里 prespawn 被调用**两次**，第二次命中上游锁的 `permit_outstanding`（exit 3）⇒ **spawn 必在 `FAIL reason=lock_prespawn_failed exit=3` 处中止，下一环起不来** | `git diff --no-index -U0 上游 合并件` 的 hunk 头：上游 560–563 与 565 被删、566–567 成孤儿 | **本环已修（M3-fix，§3.1）**：上游守卫 + one-time permit 注释原样补回，重复 permit 调用与其孤儿注释删除；修后 `-Action prespawn` 调用与 `SPAWN_PERMIT ok nonce=` 匹配各**恰好 1 处**，探针复跑 **214/1** 不变，门禁三项仍全绿；`relay-watch.ps1` 同项复核为**纯插入、零删除** ⇒ 无同类缺陷 | 否（已在本环闭环；登记备查） |

---

## 9. 环 3 必做（交棒清单）

**写集（环 3 台账条目已按此声明）**：
`tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` ·
`docs/relay/stage-3-c44-inventory.md` · `docs/relay/next-relay-prompt.txt`

**必做（按顺序）**：

1. **修 4 点**（§6.3 表）：`.ps1` H4 ×2 / `.ps1` J1 / `.ps1` M1 / `.cjs` E12 + J1
   ⇒ 目标 **`.ps1` 215/0 · `.cjs` 231/0**（计数守恒，断言不削弱）。
2. **门禁全表 11 项**（计划 §3）：capture ps1 215/0 · capture cjs 231/0 · fixture-guard 52/0 · GUI 自测 ≥162/0 ·
   regress-diff 185/0 · chain-guard 46/46 · wiring-check `ok checks=12` · `pnpm typecheck` / `pnpm build` RC0 ·
   MCP 工具数 27 · 跑批后 9223 无残留监听 · doctor `ok findings=0`。
3. **专有验收 3 项**：
   ① 锁 TTL **实测 5400**（脚本默认 + 描述符两处一致 + `-TtlSeconds` 覆盖仍生效 + `renew` 输出 `ttl_s=5400`）；
   ② doctor 对已收官链**不假红** —— **按 D-9 改用完整归档台账**（如 `docs/relay/ledger-moved-2026-12-11-phase186c43chain.json`），
      不得用 `c43-closeout-done.json`（那是补丁）；
   ③ `relay-watch.ps1` 能报**死环**并给收尾建议，且**不开 `-AutoRespawn`**（构造死链台账实测，报死环即可）。
4. **受影响族 L1**：与 `docs/relay/l1-baseline-c43.md`（110 套 / PASS 3418 / FAIL 0 / SKIP 5）对比；
   **FAIL 必须为 0**；达不到绿线按 AGENTS.md 归属四档**如实登记**并写 `blocked`，**不得伪造全绿**。
5. **产物**：`docs/relay/stage-3-c44-inventory.md`。

**环 3 探针提醒**：装置侧升级后 `relay-watch` 事件族改版（`WATCH_*`）与上游 `relay-ledger` 的 `$patchKeys` 顺序、
`start-relay` 的 `ledgerRuleText` 措辞都可能影响字面断言 ⇒ **先探针、后全量**。

---

## 10. 诚实声明

- §1–§7 的字节数、行数、sha256、门禁计数、报错文本**均为 2026-12-14 本会话终端实测**，无一条来自推断。
- 本环**实际改动清单**：`docs/relay/relay-lock.ps1`（整件升级）· `relay-ledger.ps1`（整件升级）·
  `relay-spawn.ps1`（整件升级 + M1–M5 合并 + **M3-fix**）· `relay-watch.ps1`（整件升级 + W1–W3 合并）·
  `start-relay.ps1`（整件升级）· `docs/relay/relay-runtime.json`（**仅 `lock_ttl_seconds` 一个数**）·
  **新增**本文件 · **改写** `docs/relay/next-relay-prompt.txt`（手交规则要求，见 D-10）。
- **本环自查发现并修掉一处自己的合并缺陷**（M3 行号漂移 ⇒ prespawn 双调用 ⇒ spawn 必中止），并已复测闭环（D-11 / §3.1）；
  合并件的最终 sha16 = `a7cc00eb9177d462`（47936 B / 1001 行），`relay-watch.ps1` = `a08ca1e52308bf1c`（22379 B / 531 行），
  其余三件与上游逐字节相同。
- **未跑 `install-relay.ps1`（任何参数）**；未触碰上游仓；未触碰 `electron/` · `src/` · `resources/` · `electron/preload` ·
  家规三件 · 协议两件 · capture 两份。
- **未做任何 git 写**（无 add / commit / push / checkout / stash）；未删任何文件与夹具；
  5 个链前遗留 untracked 不提交也不删。
- 临时产物只在 `C:/Temp/ecclaw-verify/`（备份目录 + 合并脚本 + 探针脚本与副本 + 哈希清单 + 台账 patch）。
- **capture 两份自测未绿**（§6.2）—— 已在 §6.3 用探针把剩余范围收敛到 4 点，并已归入环 3 写集；
  本环**没有**为了让门禁变绿而放宽任何断言。
- **未起下一环**：按手交规则，下一环由 spawn 驱动起，session id 取台账 `next_session_id`。

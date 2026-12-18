# C54 · 环 3 产物 —— 目标②（夹具与宿主日归档命名隔离）+ 目标③（跑批装置三缺陷）

> 链：`relay-chain-20261218-183916` · 环：`relay-03of05` · 会话：`33afd5b7-7777-4e9c-a112-3a8a9b438413`
> 上一环：`docs/relay/stage-2-c54-inventory.md`（目标① 已收官）· 计划真源：`docs/plan-relay-c54.md`
> 链内零 git 写 · 零仓内文件删除 · 改动只落 §2.5 写集

## 0. 结论（先给判词）

| 判据 | 结论 | 取样点 |
|---|---|---|
| **Y3 · ②命名隔离** | **成立** | 播种前后宿主同名日归档 sha256 **双向不变**（实测 `e51716ab…` ×3 相同）；夹具数据仍被宿主口径汇总识别（8 事件 / day 桶 **3·0·5** / 峰值 **2026-11-20 = 5** / 末桶 **+66.7%**）；`phase3m` `phase3o` `phase3r` `phase3t` `event-summary` `event-replay` **全绿（194 PASS / 0 FAIL / 0 SKIP）** |
| **Y4 · ③跑批装置** | **成立** | **连跑两轮零手工清理**：第二轮 rc=0、194 PASS / 0 FAIL / 0 SKIP、**无** `wait for port timed out`；跑批后 **8897/8898 监听 = 0 · 夹具子进程 = 0**；**外来属主**场景：跑批器 **3031 ms** 内 fail-closed（判据 ≤15 s），报出 **pid=684600 + 完整命令行**，**未杀它**（action=kept），并写出 **`gui-run-abort.json`** |
| 门禁四表（Y5 的 guard 一格） | **旧断言全 PASS** | `fixture-guard --selftest` **52/0**（基线 52/0，断言数**未变**）· `run-gui-suites-selftest` **162/0**（基线 162/0）· `ps-decode-selftest` **35/0**（基线 35/0）· `relay-capture-encoding-selftest.cjs` **237/0**（**0 FAIL**，本环未增删任何门禁断言 ⇒ 无新基线需登记） |
| 全量 L1（Y6） | **本环未跑** | 按红线 8「只有环 4 跑全量 L1」；本环只跑了**事件族 6 套**（Y3/Y4 直接相关）。全量 L1 三项等值（112 套 / 3512 / SKIP 5）与非额度红归零 = **环 4 必交付** |

## 1. 改了什么（4 个文件，全在 §2.5 写集内）

| 文件 | 改动 |
|---|---|
| `tools/lib/p3m-fixture.cjs` | 落盘名从 `events-DAY.jsonl.gz` 改为 **`events-DAY.99.jsonl.gz`**（宿主 `LOG_FILE_RE` 已支持的分片名，`.99` = 夹具专用隔离号）；新增 `SHARD_PART = 99` 常量与理由注释 |
| `tools/fixtures/p3m-fixture-meta.json` | `pkgPrefix`：`__p3m_trend__` → **`__p3m_trend__v2`**（换代包名 ⇒ 旧版残留不串味，见 §2.3） |
| `tools/fixture-guard.cjs` | ① 属主探测由 `Get-NetTCPConnection` 改为 **`netstat -ano` + 单条 `Get-CimInstance`**（输出格式与解析口径逐字不变）；② 新增 **`detectPortOwner` 三态**（`found` / `none` / **`unknown`**=探测失败不可判定）与 `findPortOwnerDetail` 兼容外壳；③ `startFixture` 循环新增 **unknown 属主显式 fail-closed** + 退出/超时时**补报真实属主**；④ `ensureFixture` 的 foreign 分支**带出结构化属主**（pid + name + **commandLine**）；⑤ 新增 **`reclaimStartedFixtures`**（只回收本轮自己起的夹具）；⑥ `FIXTURE_START_TIMEOUT_MS` **20 s → 60 s** |
| `tools/run-gui-suites.cjs` | ① 新增模块级 `ownedFixtureRun` 登记 + **`reclaimOwnFixtures`**（跑批结束 / preflight fail-closed / 跑批器异常**三条出口**都回收）；② `preflight` 返回后立即登记本轮夹具；③ 回收走 `fg.reclaimStartedFixtures`（pid **且**命令行双证） |

## 2. 目标② · 夹具与宿主日归档命名隔离

### 2.1 机制（复述环 1 结论，不重测）
宿主 `compressOldLogs()` 把明文片压成 `events-DAY.jsonl.gz` —— **part 0 的归档槽位就是宿主自己的日归档**；旧夹具写的正是这个名 ⇒ 双向覆盖（夹具盖宿主归档 = 用户数据丢失；宿主压缩盖夹具 = phase3m 假红）。

### 2.2 改法
宿主落盘口径 `LOG_FILE_RE = /^events-(\d{4}-\d{2}-\d{2})(?:\.(\d+))?\.jsonl(\.gz)?$/` **本来就支持分片**（`events-DAY.N.jsonl`），宿主自己只滚到 `.1` / `.2`（8 MB 一片）⇒ 夹具取 **`.99`** 作隔离号：落 `events-DAY.99.jsonl.gz`，**宿主同名日归档一个字节都不碰**。

### 2.3 为什么包名要换代（`__p3m_trend__` → `__p3m_trend__v2`）
磁盘上**已经**有一份旧版夹具的残留：`events-2026-11-17.jsonl.gz` 与 `events-2026-11-18.jsonl.gz` 各 **162 B**，内容就是旧夹具的 8 条事件（包名 `__p3m_trend__@2026-11-17` / `@2026-11-18`）—— 旧 bug 的**既成覆盖**，不是风险。若夹具沿用旧包名，宿主按包名汇总会把「残留 + 新文件」算成**双倍**（day 桶 6/0/10 ⇒ phase3m 必红）。

**处置选择：不删残留（红线：用户数据目录只读不删；「删用户数据」属人工验收点）**，改用**换代包名** ⇒ 残留天然不串味，零删除。

### 2.4 证据（探针 `C:/Temp/c54-probe-fixture.cjs`，实机实测）

```
d0=2026-11-18  d1=2026-11-19  d2=2026-11-20   pkg=__p3m_trend__v2@2026-11-18
fixtureFile   = events-2026-11-18.99.jsonl.gz   (存在 = true)
fixturePlain  = events-2026-11-18.99.jsonl      (不存在 = false ⇒ 归档形态)
hostArchive   = events-2026-11-18.jsonl.gz
shaBefore     = e51716abddc1f8aef12067d20d331adab6a3d1b50f7b5c0c9f3863f1adc326e4
shaAfterSeedA = e51716ab…（同）   ← 方向 A：先播后起
shaAfterSeedB = e51716ab…（同）   ← 方向 B：先起后播（幂等再播）
shaUnchangedBothWays = true
宿主口径汇总：n=8 · day 桶 [2026-11-18=3, 2026-11-19=0, 2026-11-20=5]
             峰值 = 2026-11-20/5 · 末桶较首桶 = +66.7%
```
（汇总口径按宿主 `LOG_FILE_RE` + 按 packageId 过滤 + day 桶补空 + 峰值 + 末桶变化复刻，逐条对齐 `summarizeHostEvents`。）

宿主启动侧对 `events-2026-11-18.jsonl.gz` **不可能有写入**：宿主 `compressOldLogs` 只压**明文**片（`.gz` 直接跳过）、`sweepDisk` 只删**超过 90 天**的归档（该日 30 天）、`appendToDisk` 只写**当天**分片 ⇒ 该文件对宿主是只读对象。

### 2.5 如实登记的既成损失（旧 bug 的历史伤亡，**非本环造成、不可复原**）
`events-2026-11-17.jsonl.gz` 与 `events-2026-11-18.jsonl.gz` 这两个**宿主自己的日归档**已被旧夹具覆盖成夹具内容（162 B）⇒ **2026-11-17 / 2026-11-18 两天宿主真实归档已丢失**（宿主自己的明文片在压缩时已被 unlink）。本链**不删、不改、不伪造**这两个文件；登记为**链外人工项**（无备份可还原，如实登记即可）。

## 3. 目标③ · 跑批装置三缺陷

### 3.1 子缺陷 ①「跑批结束不回收自身夹具子进程」
`fixture-guard.startFixture` 用 `detached: true` + `child.unref()` 起夹具 ⇒ **进程独立于跑批器存活**，跑批器跑完从不停它 ⇒ 下一轮撞端口。
**改法**：`fixture-guard.reclaimStartedFixtures(fixtures)` —— 只回收 `action ∈ {started, restarted}`（**本轮自己起的**），二次确认走既有 `killFixtureOwner`（重新取属主 ⇒ **pid 且命令行**都匹配才 `taskkill /F`，对不上就放弃 ⇒ 不误杀，红线 11）；`run-gui-suites.cjs` 在**三条出口**（跑批结束 / preflight fail-closed / 跑批器异常）调用它。登记处放**模块级** ⇒ `process.exit` 不展开栈时也回收得到（`try/finally` 抓不到）。

### 3.2 子缺陷 ②「端口等待预算 20 s < 夹具冷启动」
环 1 已证伪「冷启动 26~66 s」：**夹具冷启动实测 322 ms**，26~66 s 是**属主探测**（旧口径 `Get-NetTCPConnection` + `Get-CimInstance`，单次 5.2~7.2 s，两个端口的 preflight 就把 20 s 预算吃光）。
**改法**：① 探测改 `netstat -ano` 取 pid（原生 exe）**+** 只对拿到的 pid 发**一条** `Get-CimInstance`（输出格式 `pid|name|creationDate|commandLine` 与解析口径**逐字不变**）；② 预算 **20 s → 60 s**（余量，不是补丁）。
**如实登记**：探测单次实测 **3902 / 5086 / 5572 ms**（环 1 旧口径 5169 / 5344 / 7223 ms）⇒ **只快约 1.0~1.3 s**，瓶颈**不在** `Get-NetTCPConnection`，而在 **PowerShell 启动 + WMI/CIM 查询**本身。「探测大幅提速」的说法**不成立**，如实记为**部分改善**；真正的修法是**三态语义**（见 3.3），不是把探测调快。

### 3.3 子缺陷 ③「EADDRINUSE 静默死只报等待端口超时，报不出真实属主」
根因：旧口径把「没人监听」（none）与「**探测失败**」（unknown）都返回 null ⇒ 调用方把 unknown 误判成 missing ⇒ 「端口已被占 + 我起的实例静默死」这条路径只剩一句超时。
**改法**：
- `detectPortOwner` 返回**三态**；`none` = 没人监听（正常），`unknown` = 探测失败（**不可判定**）；
- `startFixture` 循环：探测失败且**端口在应答** ⇒ 显式 **unknown 属主 fail-closed**（报「端口已被占用但属主不可判定 ⇒ 极可能 EADDRINUSE 静默死」，**不杀任何进程**）；夹具进程退出/等待超时时**补一次探测并报出真实属主**；
- `ensureFixture` 的 foreign 分支**带出结构化属主**（pid + name + **commandLine**）⇒ 中止标记里也有。

### 3.4 证据 ①：外来属主 ⇒ ≤15 s fail-closed、报 pid 与命令行、**不杀它**、写中止标记

人为在 8897 放一个外来进程（`node C:\Temp\c54-foreign-owner.cjs`），跑批器跑 `phase3m-e2e`：

```
RUNNER_RC=2   MS=3031                      ← 3.0 s（判据 ≤15 s）
夹具 8897：state=foreign action=aborted pid=684600 creationDate=2026-12-18T19:46:06.930+08:00
!! 夹具世代 preflight 失败 ⇒ 拒绝开跑（fail-closed）：端口 8897：端口属主不是夹具
   （pid=684600，name=node.exe，cmd="D:\Program Files\nodejs\node.exe" C:\Temp\c54-foreign-owner.cjs）
   ⇒ 不杀、显著告警、拒绝开跑
已写中止标记：C:\Temp\ecclaw-verify\runs\2026-12-18T11-46-47-107Z-692048\gui-run-abort.json
夹具回收 8897：action=kept pid=684600 · 非本轮新起（aborted）⇒ 不回收
夹具回收完成（preflight fail-closed）
FOREIGN_ALIVE=True                          ← 外来属主**没被杀**
```
（`node tools/fixture-guard.cjs ensure --port=8897` 单跑一次：rc=2 / 4763 ms / 同样报出 pid 与命令行 / 同样不杀。）

### 3.5 证据 ②：连跑两轮零手工清理

```
轮 1（19:47 起，341 931 ms）：rc=0 · 194 PASS / 0 FAIL / 0 SKIP · 无 "wait for port timed out"
      夹具回收 8897：action=reclaimed pid=686260 · 已精确终止匹配的夹具属主 · 端口已释放
      夹具回收 8898：action=reclaimed pid=700816 · 已精确终止匹配的夹具属主 · 端口已释放
轮 2（**零手工清理**紧接着再跑，291 256 ms）：rc=0 · 194 PASS / 0 FAIL / 0 SKIP
      · 无 "wait for port timed out" · 无 preflight 失败
      夹具回收 8897：action=reclaimed pid=759608 · 端口已释放
      夹具回收 8898：action=reclaimed pid=762976 · 端口已释放
跑批后：POST_LISTEN_8897_8898 = 0     POST_FIXTURE_CHILDREN = 0
```
两轮跑的是同一条命令：`node tools/run-gui-suites.cjs phase3m-e2e phase3o-e2e phase3r-e2e phase3t-e2e event-summary-e2e event-replay-e2e`
逐套结果（两轮**逐条相同**）：`event-replay 12/0` · `event-summary 22/0` · `phase3m 69/0` · `phase3o 44/0` · `phase3r 31/0` · `phase3t 16/0`。

## 4. 门禁自测（Y5 前半 · 本环涉及的三表）

| 表 | 结果 | 基线 | 判定 |
|---|---|---|---|
| `tools/fixture-guard.cjs --selftest` | **52 / 0** | 52 / 0 | 旧断言全 PASS · 断言数未变 · **无新基线需登记** |
| `tools/run-gui-suites-selftest.cjs` | **162 / 0** | 162 / 0 | 同上 |
| `tools/ps-decode-selftest.cjs` | **35 / 0** | 35 / 0 | 同上（PS 脚本换口径 ⇒ 捕获点普查基线**未变**） |
| `tools/relay-capture-encoding-selftest.cjs` | **237 / 0** | 0 FAIL | 同上（本环未增删门禁断言） |

`wiring` 一表属**起下一环前的连线自检**，由环 4 起下一环前复核（判据不变，见 §6）。

## 5. 纪律自查

- 改动只落 §2.5 写集（4 个文件：`tools/lib/p3m-fixture.cjs`、`tools/fixtures/p3m-fixture-meta.json`、`tools/fixture-guard.cjs`、`tools/run-gui-suites.cjs`）⇒ **产品码零改动**（`electron/`、`src/`、`resources/` 一字未动）；
- **零 git 写**（无 commit / push / tag / stash）；
- **零仓内文件删除**；用户数据目录只**新增**夹具自己的分片文件（`events-2026-11-18.99.jsonl.gz`），**未删未改**任何宿主归档；
- 探针与临时脚本只落 `C:/Temp/`；
- 外来属主探针进程由**本环自己起、本环自己停**（未杀任何无关进程）。

## 6. 下一环（环 4）必交付

> ⚠️ **工具调用预算红线（`docs/RELAY-ADAPTATION.md` §7）**：本环（环 3）实际 **~65 次**（超 40）；
> 环 2 = **30 次**（未超）⇒ 本环**不构成**「连续两阶段超预算」。
> **环 4 必须把工具调用压到 ≤40 次**，否则「连续两阶段超预算 ⇒ 停链写 blocked」成立。
> 省法：一次拿全清单（不要 Read→Edit 逐条来回）· 长输出落文件、对话里只取结论 · 探针合并跑。

1. **Y6 全量 L1**：112 套 / 断言总数 3512 / SKIP 5 三项等值 + **非额度型红 = 0**（provider 月度额度型红允许，须逐条附 429 原文；12-27 00:00 后复跑翻字面判词 = 链外人工项）。
2. **Y5 门禁四表**：guard / capture / ps-decode / **wiring** 全 PASS（旧断言一个不许删；新总数逐表登记）。
3. **连跑两轮全量 L1**（第二轮零手工清理不互相阻塞）。
4. `tsc -p tsconfig.node.json --noEmit` RC=0（环 2 的 `host-events.ts` 改动 + 本环的 `.cjs` 改动一并核）。
5. 链外人工项（**如实登记，不在链内做**）：2026-11-17 / 2026-11-18 两天宿主日归档已被旧夹具覆盖（不可复原）· 12-27 额度窗复跑 · commit/push · 台账 move 归档。

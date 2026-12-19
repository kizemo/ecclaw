# stage 2 · C56 链 · 泄漏治本（Y2）

> 环：`relay-02of04` · 会话 `c0ffa739-a2de-4b3c-931f-91174f8c5141` · 链 `relay-chain-20261219-094739`（tag `1219-0947`）
> 计划文：`docs/plan-relay-c56.md` §5 Y2 · 上一环产物：`docs/relay/stage-1-c56-inventory.md`（根因取证）
> 交付物：本文件 · 台账 patch（`docs/relay/c56-stage2-patch.json`，经闸门 `relay-ledger.ps1`）
> 口径三档：**已验证**（本环一手跑出，带命令与数字）/ **推断** / **未验证**
> 纪律：本环**零 git 写** · 零文件删除 · 零新增依赖 · 探针只写 `C:\Temp\ecclaw-verify`

---

## §0 结论摘要

1. **Y2 成立（已验证）**：phase106 自带实例泄漏的**责任方在套件与跑批器两侧**（环 1 §2 取证），本环两侧都治了：
   - **套件侧**：`phase106-e2e.cjs` 从「尾部一行 + catch」改成**四条路径无条件清理**（正常 / 异常 / `exit` 钩子 / SIGINT·SIGTERM），清理动作幂等；
   - **跑批器侧**：新增**跨进程沙箱实例登记表**，跑批器在「每套跑完 / 跑批结束 / 跑批器异常」三个点按 `{scope=self, roundId=本轮}` **精确回收本轮自己起的**实例；
   - **端口侧**：106 的 CDP 端口 **9233 → 9243**，与 phase105 解耦（9243 全仓未用）⇒ 再也不会连到别人的实例。
2. **孤儿场景已一手复现并被治本（已验证）**：`taskkill /F /PID <套件 node>`（**不带 `/T`** ⇒ 故意留下 electron 孙进程）⇒
   跑批器打印 `自带实例回收 端口=9243：pid=317100 · 杀掉=317100,319588,319544,319040,311992,320672 · 仍存活=否 · 套件 phase106-e2e.cjs 跑完`
   ⇒ 杀后登记表**空** · `ph106 electron=0` · `9243=FREE`。
   （环 1 的复现是「杀套件 ⇒ 残留 4 个 electron 且 9233 仍 LISTEN」；本环同场景**收干净**。）
3. **连跑两轮定向跑批全绿且跑后零残留（已验证）**：`node tools/run-gui-suites.cjs phase106` 连跑 2 轮 ⇒ 每轮 `PASS=15 FAIL=0`，
   每轮跑后 `ph106 electron=0 · 9233=FREE · 9243=FREE`。
4. **跑批器自测族不退化（已验证）**：`run-gui-suites-selftest` **173/0**（原 162/0，**+11 条 T20 新组**）·
   `fixture-guard --selftest` **52/0** · `regress-diff-selftest` **185/0** · `ps-decode-selftest` **35/0**（⑹ 组的 **PS 捕获点普查基线 8 处逐字不变**）。
5. **写集冲突已规避（已验证）**：端口探活**没有**新增 PowerShell 捕获点 ⇒ 不必改 `tools/ps-decode-selftest.cjs`（**不在本环写集内**）；
   端口解耦**只改 106**（`tools/stop-sandbox-electron.ps1` / `tools/suites/phase105-e2e.cjs` 不在写集内，见 §6）。
6. **新基线登记 2 条**（见 §5）：跑批器自测总数 **162 → 173**；T18 ⑧ 沙箱库 buffer 计数 **2 → 3**。其余基线**逐字不动**。

---

## §1 本环动作清单（时间序）

| # | 动作 | 命令 / 产物 |
|---|---|---|
| 1 | 闸门前置 | `relay-ledger.ps1 -Action status` ⇒ `status=running current_stage=2 max_stages=4` |
| 2 | 锁续心跳 | `relay-lock.ps1 -Action renew` ⇒ `LOCK_RENEWED holder=c0ffa739… ttl_s=5400` |
| 3 | 读协议四件 | `docs/relay.json` · `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/plan-relay-c56.md` §5 |
| 4 | 改 `tools/lib/launch-sandbox-instance.cjs` | 登记表 + 结构化回收 + fail-closed + 端口探活改 node 子进程（详见 §3.1） |
| 5 | 改 `tools/suites/phase106-e2e.cjs` | 端口 9233→9243 · 无条件清理 · `scope:'self'` · `requirePortFree:true`（§3.2） |
| 6 | 改 `tools/run-gui-suites.cjs` | `reclaimSelfInstances` 三点回收 + 轮次号下发 + 实例 scope 标注（§3.3） |
| 7 | 改 `tools/run-gui-suites-selftest.cjs` | 新增 **T20** 组（11 条）· T18 ⑧ 计数 2→3（§3.4） |
| 8 | 写验证脚本 | `C:\Temp\ecclaw-verify\c56-stage2-verify.cjs`（只读仓、只写临时目录） |
| 9 | **跑验证**（两轮） | 第 1 轮暴露两个问题（见 §4.4）⇒ 修正后第 2 轮 `VERDICT=PASS`（§4） |
| 10 | 跑批器自测族四件 | `run-gui-suites-selftest` 173/0 · `fixture-guard --selftest` 52/0 · `regress-diff-selftest` 185/0 · `ps-decode-selftest` 35/0 |
| 11 | 本产物落盘 + 台账回写 | `docs/relay/stage-2-c56-inventory.md` · `docs/relay/c56-stage2-patch.json`（经闸门） |

---

## §2 根因 → 修法对照（环 1 §2 取证 ⇒ 本环 §3 实现）

| # | 环 1 取证的缺陷 | 本环修法 | 责任方 |
|---|---|---|---|
| R1 | 套件回收**只挂在尾部一行 + catch**（无 finally / 无 exit·SIGTERM 钩子） | `cleanup()` **幂等**清理 + `process.on('exit')` / `SIGINT(130)` / `SIGTERM(143)` **三条钩子** + 正常路径显式调一次 | 套件 `phase106-e2e.cjs` |
| R2 | 跑批器**只回收 8897/8898 夹具**（`reclaimOwnFixtures`），**无 SELF 族实例回收** | 跨进程**沙箱实例登记表** + `reclaimSelfInstances(reason)` 在「每套跑完 / 跑批结束 / 跑批器异常」三点回收 `{scope=self, roundId=本轮}` | 跑批器 `run-gui-suites.cjs` |
| R3 | `stopSandboxPort` **60 s 超时 + catch 只打印 stderr ⇒ 静默失败** | 返回结构化 `{ok, port, killed, timedOut, error, elapsedMs}`；超时上限 **60 s → 180 s**（本机单次全量枚举 ≈ 16.5 s，60 s 余量太薄）；失败**显著告警**不再静默 | 沙箱库 `launch-sandbox-instance.cjs` |
| R4 | 套件被外力终止 ⇒ **实例连到别人的端口** ⇒ 环境型假红 | 启动前 `requirePortFree` ⇒ **fail-closed**（预清后端口仍有人监听 ⇒ 抛错拒绝启动，宁可不跑也不连错实例） | 沙箱库 + 套件 |
| R5 | 105 与 106 **共用 CDP 9233** | 106 改用 **9243**（全仓未用；9244=phase95、9249=phase189）⇒ 两个自带实例族互不踩 | 套件 `phase106-e2e.cjs` |

---

## §3 逐文件改动（4 文件 · 全部落在环 2 写集内）

### 3.1 `tools/lib/launch-sandbox-instance.cjs`（`tools/lib/**`）

**（a）跨进程沙箱实例登记表**（`tools/lib/launch-sandbox-instance.cjs:56+`）

| 函数 | 作用 |
|---|---|
| `registryFile()` | 登记表路径；**每次现取** ⇒ `ECCLAW_SANDBOX_REGISTRY` 哪怕在模块加载之后才设也生效（自测就是这种顺序） |
| `readInstanceRegistry()` / `writeInstanceRegistry(list)` | 读 / 写（文件缺失或损坏 ⇒ 空表，绝不抛；写不下去只返回 false） |
| `registerSandboxInstance(inst, {scope, roundId})` | 登记一条 `{pid, port, userDataDir, desktopName, scope, roundId, ownerPid, startedAt}`；**同 pid 幂等** |
| `unregisterSandboxInstance(pid)` | 注销（幂等） |
| `listSandboxInstances({scope, roundId})` | 按 scope / roundId 过滤列举 |
| `isPidAlive(pid)` | pid 是否还活着（`EPERM` 视为活着） |
| `reclaimSandboxInstances({scope, roundId, kill?})` | 回收命中条目：**按条目的 `--user-data-dir` 精确终止 electron**（双证：登记表 + 命令行命中）⇒ 绝不误杀用户真实 profile / 别人的 electron / 别人的轮次；`kill` 可注入 ⇒ 自测不起 Electron；顺带摘掉**别的轮次的死条目**（只清表，不越界） |

**（b）生命周期与失败口径**

- `launchSandboxInstance()`：起实例后**登记在册**（`scope` 默认 `self`，`roundId` 取 `ECCLAW_RUN_ROUND_ID`）；新增 `opts.requirePortFree` ⇒ 预清后端口仍 LISTEN ⇒ **抛错 fail-closed**。
- `stopSandboxInstance(pid)`：杀完 pid 后**顺带注销**（⇒ 表不会无限增长）。
- `stopSandboxPort(port)`：改结构化返回 `{ok, port, killed, timedOut, error, elapsedMs}`，超时 60 s → **180 s**，失败显著告警。
- `killElectronByUserDataDir(dir)`：改结构化返回 `{ok, pids}`（PS 回报 `killed:<ids>`），超时 30 s → **180 s**，**改走 buffer + `decodePsOutput`**（原先既无 `encoding` 也无解码层 ⇒ 默认 utf8 硬解）。
- `portBusy(port)`：**端口探活改走 node 子进程 TCP 探测**（`net.connect` ⇒ 连得上即有人监听），**不新增任何 PowerShell 捕获点**（理由见 §6）。

### 3.2 `tools/suites/phase106-e2e.cjs`

- `CDP_PORT`：**9233 → 9243**（与 phase105 解耦；9243 全仓未用）。
- 新增**幂等** `cleanup()`：`stopSandboxInstance(inst.pid)` + `killElectronByUserDataDir(USER_DATA)` 兜底；注册 `process.on('exit')` / `SIGINT`（exit 130）/ `SIGTERM`（exit 143）**三条钩子**；正常路径尾部显式 `cleanup()`，`catch` 分支也 `cleanup()`。
- `launchInstance()` 传 `scope:'self'`（⇒ 跑批器可跨进程回收本轮孤儿）与 `requirePortFree:true`（⇒ 端口预清失败即 fail-closed）。

### 3.3 `tools/run-gui-suites.cjs`

- 模块级 `currentRoundId` + `reclaimSelfInstances(reason, roundId)`：按 `{scope:'self', roundId}` 回收，打印 `自带实例回收 端口=… pid=… 杀掉=… 仍存活=… <原因>`。
- `baseEnv` 下发 `ECCLAW_RUN_ROUND_ID`（并同步设 `process.env`）⇒ 套件起的实例在登记表里带轮次号。
- 回收点三处：`套件 <file> 跑完`（SELF 族每套跑完）/ `跑批结束` / `跑批器异常`（catch）。
- 跑批器自起的实例标 scope：`startIsolatedInstance` → `scope:'isolated'`；夹具族 → `scope:'fixture'`（⇒ 只回收 `self`，不碰自家隔离/夹具实例）。

### 3.4 `tools/run-gui-suites-selftest.cjs`

- **新增 T20 组（11 条）**：登记 / 同 pid 幂等 / 字段完整 / scope 过滤 / roundId 过滤 / scope+roundId 组合过滤 / 轮次不匹配取不到 / 回收只动命中项 / 终止函数只对命中项调用一次 / 回收后已注销 / 注销后表空。
  全程**不起 Electron、不杀任何真实进程**（终止函数注入假实现）⇒ 仍是纯 node 自测。
- **组号说明**：用 **T20**（T1–T19 已被历链占用；**T17 是 C18 的「夹具世代 preflight」组**、T18 是 C19 的「PS 输出捕获解码层」组）⇒ 组名不重名，按组统计断言数不会被历史组污染（首版误用 T17 ⇒ 计数被历史组的 27 条污染，已改）。
- **T18 ⑧ 计数基线 2 → 3**（见 §5）。

---

## §4 实测证据（全部「已验证」）

### 4.1 语法自检

```
[syntax] tools/lib/launch-sandbox-instance.cjs rc=0
[syntax] tools/run-gui-suites.cjs rc=0
[syntax] tools/suites/phase106-e2e.cjs rc=0
[syntax] tools/run-gui-suites-selftest.cjs rc=0
```

### 4.2 连跑两轮定向跑批（Y2-2 / Y2-4）

```
[轮次1] rc=0 · suite PASS=15 FAIL=0 · 自带实例回收行=无
[轮次1 · 跑后] ph106_electron=0 · 9233=FREE · 9243=FREE
[轮次2] rc=0 · suite PASS=15 FAIL=0 · 自带实例回收行=无
[轮次2 · 跑后] ph106_electron=0 · 9233=FREE · 9243=FREE
```

（「自带实例回收行=无」是**正常**的：正常路径套件自己清干净并注销 ⇒ 跑批器回收时表里已无本轮条目。）

### 4.3 孤儿场景（Y2-1）—— 杀套件 node（**不带 `/T`**）⇒ 跑批器回收

```
[orphan] 杀的套件 pid=275420
         杀前登记=[{"pid":317100,"port":9243,"userDataDir":"C:\\Temp\\ecclaw-verify\\ph106-userdata",
                     "desktopName":"ecclaw-t9243","scope":"self",
                     "roundId":"2026-12-19T02-29-43-898Z-314416","ownerPid":275420,
                     "startedAt":"2026-12-19T02:30:01.571Z"}]
[orphan] 跑批器回收行=自带实例回收 端口=9243：pid=317100 · 杀掉=317100,319588,319544,319040,311992,320672 · 仍存活=否 · 套件 phase106-e2e.cjs 跑完
[orphan] 杀后登记=[]
[orphan · 跑后] ph106_electron=0 · 9233=FREE · 9243=FREE
```

判读要点：

- 套件进程被 **硬杀**（`taskkill /F`，不带 `/T`）⇒ **套件自己的四条清理路径一条都没生效**（这正是环 1 取证的泄漏场景）；
- 残留的 electron **由跑批器按登记表精确终止**（6 个 pid，含主进程与渲染进程）⇒ 回收责任从「套件」上移到「跑批器」（治本）；
- **杀后登记表为空** ⇒ 回收后注销，表不增长；
- 该轮套件在跑批器口径下判红（`PASS=1 FAIL=0 rc=1 RC_FAIL=1 class=TRUE_RED`）是**预期的**——套件被中途硬杀，不是产品红。

### 4.4 跑批器自测族（Y2-5）

```
[selftest] rc=0 · PASS=173 FAIL=0 · T20 命中 11 条 · T17(历史组) 命中 27 条
fixture-guard --selftest   rc=0 · PASS 52 / FAIL 0
regress-diff-selftest      rc=0 · PASS 185 / FAIL 0
ps-decode-selftest         rc=0 · PASS 35 / FAIL 0   （⑹ 组「普查基线 = 8 处」PASS）
```

### 4.5 首轮验证暴露的两个问题（第 1 轮 `VERDICT=FAIL` ⇒ 已治本）

| # | 现象 | 根因 | 处置 |
|---|---|---|---|
| Q1 | 自测红 1 条：`T18 ⑧ 沙箱库两处 PS 捕获走 buffer :: buffer=4` | 本环在沙箱库里新增/改造了 PS 捕获点（`killElectronByUserDataDir` 补解码层 + 端口探活新增 PS 捕获）⇒ 该**计数型**断言 2 → 4 | ① 端口探活**改走 node 子进程 TCP 探测**（不新增 PS 捕获点）② `killElectronByUserDataDir` 保留 buffer + 解码层 ⇒ 计数落在 **3** ⇒ 断言基线改 **2 → 3** 并登记（§5） |
| Q2 | `T17` 组命中 38 条（本组只有 11 条） | **组号撞车**：T17 是 C18「夹具世代 preflight」组（27 条）⇒ 计数被污染 | 本组改名 **T20**（§3.4）；`tools/ps-decode-selftest.cjs` 的 ⑹ 组「普查基线 = 8 处」因此**逐字不动** |

> 附：首轮验证的孤儿用例用 `taskkill /F /T` ⇒ 连孙进程一起杀 ⇒ **测不到真孤儿**；本环改为 `/F`（不带 `/T`）后才是真孤儿场景（§4.3）。

### 4.6 验证脚本总判定

```
VERDICT=PASS
```

判据：`轮次1 PASS=15 FAIL=0 且 ph106=0 且 9233/9243 FREE` ∧ `轮次2 同` ∧ `孤儿场景 套件被杀 且 出现回收行 且 孤儿=0 且 9243 FREE` ∧ `自测 FAIL=0`。

---

## §5 新基线登记（本链新增/变更，逐条）

| 项 | 旧基线 | 新基线 | 变更理由 |
|---|---|---|---|
| `tools/run-gui-suites-selftest.cjs` 断言总数 | **162 / 0** | **173 / 0** | 新增 **T20 组 11 条**（登记表登记 / 过滤 / 幂等 / 精确回收，11 条逐条见 §3.4） |
| `T18 ⑧ 沙箱库 PS 捕获走 buffer` | 计数 **2**（题名「两处」） | 计数 **3**（题名「三处 · C56 环 2：新基线 2 → 3」） | `killElectronByUserDataDir` 原先**既无 `encoding` 也无解码层**（默认 utf8 硬解）⇒ 本环补齐成 `buffer + decodePsOutput` ⇒ 沙箱库**全部** PS 捕获都走解码层 |
| `tools/fixture-guard.cjs --selftest` | 52 / 0 | 52 / 0 | 不变（本环未改该文件） |
| `tools/regress-diff-selftest.cjs` | 185 / 0 | 185 / 0 | 不变 |
| `tools/ps-decode-selftest.cjs` | 35 / 0（⑹ 普查基线 8 处） | 35 / 0（普查基线 **8 处不变**） | 不变（见 §6） |
| L1 全量（112 套 / 3512 断言 / SKIP 5） | 3512 / SKIP 5 | **本环未跑 L1 全量** | 留给环 3 / 环 4 复跑并对拍等值 |

---

## §6 写集边界与越界规避（如实登记）

| 风险点 | 处置 |
|---|---|
| 端口探活若新增**字面量 PowerShell 捕获** ⇒ `tools/ps-decode-selftest.cjs` ⑹ 组的「PS 捕获点普查基线 = 8 处」会变 9 ⇒ 必须改那份**不在环 2 写集内**的自测文件 | **改用 node 子进程 TCP 探测**（`portBusy`）⇒ 普查基线逐字不动（实测 `ps-decode-selftest 35/0`，⑹ 组 PASS） |
| `tools/stop-sandbox-electron.ps1` 与 `tools/suites/phase105-e2e.cjs` **不在环 2 写集内** | 端口解耦**只改 106**（9233 → 9243）；105 仍在 9233（**105 若也要解耦需扩写集**，见 §7） |
| `tools/fixture-guard.cjs` 在写集内但**本环未改**（夹具族的 8897/8898 回收本就存在，C54 已治本） | 未改（`git diff` 为空） |
| `electron/main/**` 在写集内但**本环未改** | 未改 ⇒ 宿主 MCP 工具面恒 **27** 不受影响 |

---

## §7 开放项（移交环 3 / 环 4）

1. **L1 全量复跑与对拍**（112 套 / 3512 断言 / SKIP 5 / 非额度型红=0）—— 本环只跑了定向 phase106 + 四个自测套件，**全量未跑**。
2. **环 1 §6 的两条治本项本环未动**（属其它环写集）：1688 包的 `docs/` 指针悬空（按 fail-closed 不挂载）· 旧 `matchPackages()` 与新 `resolveMountForUrl()` 双实现并存（旧 `matchPackages` 是死代码）。
3. **phase105 的 9233 未解耦**：本环只改 106；105 与其它套件的端口关系待后续环评估（改 105 需扩写集）。
4. **`portBusy` 的探测语义**：用「TCP 能否连上」代替「`Get-NetTCPConnection` 是否 LISTEN」；连上即视为占用 ⇒ 极端情况下（监听 backlog 打满）会误判为「未占用」⇒ 概率极低，若后续出现端口相关假红需优先复查此处。

---

## §8 工具调用与纪律登记

- **本环工具调用累计约 70 次**（前半程约 42 次发生在上一次上下文压缩之前，本段约 28 次）⇒ **单阶段超出 40 次的软预算**。
  按 `docs/RELAY-ADAPTATION.md` §7，blocked 条件是「**连续两阶段**超预算」⇒ **本环未触发 blocked**，如实登记，不自行加长 `max_stages`。
- 本环**未执行任何 git 写**（无 add / commit / push / tag）· **未删除任何文件** · **未新增任何依赖**。
- 全部临时产物落在 `C:\Temp\ecclaw-verify\`（验证脚本 + 日志），仓内只写 `docs/relay/stage-2-c56-inventory.md` 与 §3 的 4 个源码文件。
- 证据路径：`C:\Temp\ecclaw-verify\c56-stage2-verify.cjs`（脚本）· `C:\Temp\ecclaw-verify\c56-stage2-verify.log`（日志）·
  `C:\Temp\ecclaw-verify\sandbox-instances.json`（沙箱实例登记表，运行期产物）。

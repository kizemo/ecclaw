# C57 环 2 · 跑批器 taskkill 噪音治本（Y2）

> 链：`relay-chain-20261219-172350` · 链标 `[1219-1723]` · 环 2/4（stage 2）
> 台账校验：`docs/relay.json` `status=running` · `current_stage=2` == 本环 · `max_stages=4` ✅
> 写集：`tools/lib/launch-sandbox-instance.cjs` · `tools/fixture-guard.cjs` · `tools/run-gui-suites-selftest.cjs` · 本文件 · `C:\Temp` 探针 · 台账 patch（经闸门）。
> 未改 `tools/run-gui-suites.cjs`（Y1 已坐实噪音责任点在 `launch-sandbox-instance.cjs:314`，跑批器调用方无需改）· 零 git 写 · 零文件删除 · 零新增依赖 · 宿主 MCP 工具数未动（恒 27）· 未杀无关进程。

---

## §1 改动清单（责任方最小修）

### 1.1 `tools/lib/launch-sandbox-instance.cjs`（主责任点）

`stopSandboxInstance()` 的 `execFileSync('taskkill.exe', ['/F', '/T', '/PID', String(pid)], {...})`
追加 `stdio: ['ignore', 'ignore', 'ignore']`（保留 `timeout: 20000`、`windowsHide: true`、参数向量与 `catch {}` 语义、`unregisterSandboxInstance(pid)` 调用）。
根因（Y1 §1 已坐实）：Node `execFileSync` 默认把子进程 stderr 透传到父进程 stderr，pid 已退出时 taskkill 打印
`错误: 没有找到进程 "<pid>"。` 并返回 128；`catch` 吞异常但不约束继承的 stderr。显式忽略三路 stdio 后 stderr 0 字节，非零退出仍抛错（catch 语义不变）。

### 1.2 `tools/fixture-guard.cjs`（同形潜伏点，Y1 §1.1 顺带）

`killFixtureOwner()` 的 `execFileSync('taskkill', ['/PID', String(cur.pid), '/F'], {...})`
同样追加 `stdio: ['ignore', 'ignore', 'ignore']`；保留 `encoding: 'utf8'`、`timeout: 20000`、`windowsHide: true`
以及 `catch (e)` 里按 `e.status` 返回 `{ ok:false, pid, reason:'taskkill /PID ... 失败（rc=…）' }` 的结构化错误
（实测：`encoding:'utf8' + stdio:ignore` 下失败仍拿到 `status=128`、`stderr=0` 字节）。

### 1.3 `tools/run-gui-suites-selftest.cjs`（只增断言：新组 T21）

新增组 **T21**（10 条断言，T1–T20 既有断言逐字未改）：
1. 源码级：沙箱库 `stopSandboxInstance` 的 taskkill 调用带 `stdio: ['ignore','ignore','ignore']`；
2. 源码级：保留 `/F /T /PID` 参数与 `timeout: 20000`；
3. 源码级：`fixture-guard.killFixtureOwner` 的 taskkill 调用带 `stdio` 全 ignore；
4. 源码级：`fixture-guard` 仍按 `typeof e.status === 'number'` 返回结构化错误；
5. 前置：拿到已退出 pid 且 `isPidAlive=false`；
6. 行为级：对已退出 pid 调 `stopSandboxInstance`（子进程捕获）⇒ stderr 严判 0 字节；
7. 行为级：同次调用后登记表条目已摘除、子进程 rc=0（`left=0`）；
8. 行为级：fixture-guard 同形姿势（`encoding:utf8` + stdio ignore）stderr 0 字节且 `e.status` 数值；
9. 前置：起普通 node 父子假进程树（非 Electron、非夹具）；
10. 行为级：`stopSandboxInstance(父 pid)` 仍按 `/T` 连进程树终止（父子皆死）。

---

## §2 Y2 验收证据（一手实测 · 2026-12-19）

### 2.1 旧 vs 新复现探针

探针：`C:\Temp\c57-probe-taskkill-stage2.cjs`（父进程 spawn 子进程分别以旧选项 / 新 `stopSandboxInstance` 对已退出 pid 回收，捕获子进程 stderr 字节数）。

```
deadPid=128596
OLD rc=0 stderr_bytes=59 stderr_sample="错误: 没有找到进程 \"128596\"。\r\n"（GBK 原文）
NEW rc=0 stderr_bytes=0 stdout="register_left=0"
```
⇒ 旧路径 59 字节噪音已消失，新路径 stderr 0 字节、登记表条目正常摘除。

### 2.2 相关自测族

- `node tools/run-gui-suites-selftest.cjs` ⇒ `=== 自测结果：PASS 183 / FAIL 0` / `=== 全部通过`（T21 全部 10 条 PASS；旧 173 条全 PASS）。
- `node tools/fixture-guard.cjs --selftest` ⇒ `=== 自测结果：PASS 52 / FAIL 0` / `=== 全部通过`（与基线等值）。
- T18 ⑧ 既有源码断言（沙箱库三处 PS 捕获 buffer、无 `encoding:'utf8'`）仍 PASS ⇒ 未新增 PowerShell 捕获点，`ps-decode-selftest` 捕获点普查基线 8 不受影响。

### 2.3 回收语义不变

- 参数向量 `/F /T /PID`、`timeout: 20000`、`windowsHide: true` 原样保留（T21 ①②）。
- 已退出 pid：仍走 `catch` 不抛异常、登记表仍摘除（T21 ②⑥⑦）。
- 存活进程树：仍连子树终止（T21 ⑨⑩ 实测父子皆死）。
- 失败路径：`fixture-guard` 仍返回结构化 `ok:false + rc=128`（T21 ③⑧）。

---

## §3 新基线与增量理由（逐条登记）

| 套件 | 旧基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `tools/run-gui-suites-selftest.cjs` | 173 PASS / 0 FAIL | **183 PASS / 0 FAIL** | **+10**（T21 组） | 覆盖 Y2 验收：源码级防回归（两处 taskkill stdio）+ 行为级 stderr 0 字节（主责任点与 fixture-guard 同形姿势）+ 登记表摘除 + `/T` 树终止语义 |
| `tools/fixture-guard.cjs --selftest` | 52 PASS / 0 FAIL | 52 PASS / 0 FAIL | 0 | 未加断言；产品改动仅给 taskkill 调用点加 stdio ignore，不动判定逻辑 |
| 其它自测 / 门禁四表 | 不变 | 未在本环跑 | 0 | 属环 4；本环无新增套件 |

- 输出目录仍为 `C:/Temp/ecclaw-runner-selftest`（临时件）；探针在 `C:/Temp/c57-probe-taskkill-stage2.cjs`。
- 未新增依赖；未改 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1`；未碰历史归档件。

---

## §4 边界声明

- 本环零 git 写（无 commit/push/tag/stash/checkout）；零文件删除（仅自测临时目录内探针/登记表自清理）。
- 未杀任何无关进程：T21 行为探针只 kill 自测自己 spawn 的普通 node 子进程（父+孙）与其已退出的临时进程。
- 宿主 MCP 工具注册面未触碰（`electron/main/mcp-bridge.ts` 未改，恒 27）。
- `tools/run-gui-suites.cjs` 未改（Y1 §1.2 已证该文件无噪音责任点）。

# stage 1 · C56 链 · 取证与设计（Y1）

> 环：`relay-01of04` · 会话 `a5b7da4b-3e53-414a-9b43-ba66c6154f65` · 链 `relay-chain-20261219-094739`（tag `1219-0947`）
> 计划文：`docs/plan-relay-c56.md` §4 Y1 · 上一链：C55（`aa95251` 已 push）
> 交付物：本文件 · 台账 patch（`docs/relay/c56-stage1-{a,b,c}.json`，经闸门）
> 口径三档：**已验证**（本环一手跑出，带命令与数字）/ **推断**（有代码或文档依据，未复现）/ **未验证**
> 纪律：**本环零产品代码改动** · 零 git 写 · 零文件删除 · 零新增依赖 · 探针只写 `C:\Temp\ecclaw-verify`

---

## §0 结论摘要

1. **Y1 成立**：三项缺口全部一手取证完毕（§2/§3/§4），并给出**三项修复设计**（§5）与 **Y2/Y3/Y4 判据草案**（§6）。
2. **phase106 泄漏根因已坐实（已验证）**：泄漏实例由**套件自己**创建（`tools/suites/phase106-e2e.cjs` → `tools/lib/launch-sandbox-instance.cjs` → `tools/start-sandbox-electron.ps1`），
   **回收责任只挂在套件的「尾部一行 + catch 处理器」上**（`phase106-e2e.cjs:144` 与 `:148-150`）——**套件进程一旦被外力终止，这条回收路径就不存在了**，
   electron 实例（孙进程）随即成为**孤儿**并继续持有 **9233**。
   **跑批器 `tools/run-gui-suites.cjs` 没有 SELF 族的实例回收**（C54 的 `reclaimOwnFixtures` 只覆盖 8897/8898 两个夹具）⇒ 孤儿跨批次存活。
   一手复现见 §2.3（杀套件进程 ⇒ 残留 4 个 `electron.exe`、主进程仍 LISTEN 9233）。
3. **环境型假红（phase106 `恢复的 URL 与关闭前一致`）的成因已定位到同一条链**（§2.4）：孤儿实例持有 9233 ⇒
   套件自己的实例**绑不上调试端口**，而 `waitForCdpTarget(9233, …)` 会**连到孤儿的渲染进程** ⇒ 套件在**驱动错误的实例** ⇒
   恢复断言取到孤儿当时的标签页数组 `[".../phase106-a",""]` ⇒ 假红；套件尾部只杀了**自己那个没绑上端口的实例** ⇒ 孤儿活到跑批结束。
   ⇒ **C55 观测到的「残留 6 个 electron.exe + 主进程 LISTEN 9233」与这条链完全自洽**（孤儿实例的 tab 数组正是 C55 记录到的那一组）。
   **本环未复现该状态**（孤儿在套件启动前存在时会被预清 `stopSandboxPort(9233)` 杀掉 ⇒ 见 §2.4 的 A/B 实测），故该段口径为**推断**，修复判据见 §6 Y2-3。
4. **1688 包的 docs 指针悬空已坐实（已验证）**：`resources/platform-packages/1688/manifest.json:14-15` 声明
   `docs/al/1688/search-results.md` 与 `docs/al/1688/product-detail.md`，**磁盘上该包只有 `manifest.json` + `runtime.cjs`，连 `docs/` 目录都没有**。
   `loader.ts:161-181` 对每条 docs 指针做存在性检查 ⇒ 产出 2 条 **error 级** `docs_missing` ⇒ `loader.ts:214` 的 `ok = 无 error 级 issue` ⇒ **ok=false**
   ⇒ `mount.ts:111-113` 的 `filter(pkg => pkg.ok)` 把该包剔除 ⇒ **按 fail-closed 不挂载**。契约在**指针**一侧是完整的（路径布局与 taobao 包同形），**缺的是文件**。
5. **旧 `matchPackages()` 的双实现分叉已坐实（已验证）**：全仓 **零调用点**（死代码）；而 `listPackages()` **是活的**
   （`electron/main/host-service.ts:18` 导入、`:133` 使用）；`host-service.ts` **同时**导入旧 `listPackages`（`:18`）与新 `resolveMountForUrl`（`:20`）
   ⇒ **两套「包扫描 + 匹配」语义在同一文件里并存**，这是分叉真正落地的地方。
6. **写集冲突 1 条（已登记，见 §7）**：环 2 的写集**不含** `tools/suites/phase105-e2e.cjs`，而 105/106 **共用 CDP 端口 9233** ⇒
   端口解耦**优先采用「只改 106 的端口」方案**（落在环 2 写集内），避免写集扩张。

---

## §1 本环实际动作清单（时间序）

| # | 动作 | 命令 / 产物 |
|---|---|---|
| 1 | 台账校验 | `relay-ledger.ps1 -Action status` ⇒ `status=running current_stage=1 max_stages=4 stages=0`（闸门前置通过） |
| 2 | 锁续心跳 | `relay-lock.ps1 -Action renew` ⇒ `LOCK_RENEWED holder=a5b7da4b… ttl_s=5400` |
| 3 | 读协议四件 | `docs/relay.json` · `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/plan-relay-c56.md` |
| 4 | 静态取证 | `tools/suites/phase106-e2e.cjs` · `tools/lib/launch-sandbox-instance.cjs` · `tools/start-sandbox-electron.ps1` · `tools/stop-sandbox-electron.ps1` · `tools/run-gui-suites.cjs` · `electron/main/platform-packages.ts` · `electron/main/platform-package/{loader,site-match,mount,protocol}.ts` |
| 5 | 跑批前置 | `node tools/fixture-guard.cjs status` ⇒ 8897/8898 均 missing ⇒ `ensure` 起夹具（pid 208492 / 209468） |
| 6 | **A/B 复现（干净环境）** | `node tools/run-gui-suites.cjs phase105 phase106` ⇒ `PASS=14 / PASS=15` · `=== ALL: 29 PASS / 0 FAIL / 0 SKIP ===`；跑后 `electron_count=0` · `9233_listen=0` ⇒ **干净环境未复现泄漏** |
| 7 | **孤儿探针（本环关键证据）** | `C:\Temp\ecclaw-verify\c56-probe-orphan.ps1` ⇒ 见 §2.3 |
| 8 | **A/B 复现（孤儿在场）** | `node tools/run-gui-suites.cjs phase106`（孤儿仍持 9233）⇒ `PASS=15 FAIL=0` ⇒ **预清生效**，孤儿被 `stopSandboxPort(9233)` 杀掉 |
| 9 | 1688 / matchPackages 取证 | 见 §3 / §4 |
| 10 | 本产物落盘 + 台账三笔回写 | `docs/relay/stage-1-c56-inventory.md` · `docs/relay/c56-stage1-{a,b,c}.json` |

---

## §2 Y1-A · phase106 自带实例泄漏 · 取证

### 2.1 谁创建了 `ph106-userdata` 实例（已验证）

调用链（逐行可查）：

```
tools/suites/phase106-e2e.cjs:22-23   USER_DATA_NAME='ph106-userdata' · USER_DATA=C:\Temp\ecclaw-verify\ph106-userdata
tools/suites/phase106-e2e.cjs:52      resetTempDir(USER_DATA)            ← 先清目录（删不掉时按 --user-data-dir 精确杀）
tools/suites/phase106-e2e.cjs:53      inst = launchInstance()
  └─ tools/lib/launch-sandbox-instance.cjs:52-109  launchSandboxInstance()
       ├─ :79  stopSandboxPort(port)                   ← 启动前按端口预清
       ├─ :85  execFileSync('powershell.exe', … start-sandbox-electron.ps1 <port> <desktop> <dl> <userData>)
       │        └─ tools/start-sandbox-electron.ps1  CreateProcess(electron.exe) 于虚拟桌面 ecclaw-t9233
       │           命令行固定含 --remote-debugging-port=9233 与 --user-data-dir="<ph106-userdata>"
       └─ :105-106 pid = /pid=(\d+)/.exec(stdout)
```

⇒ **创建者是套件自己**（不是宿主产品、不是跑批器）；实例是**孙进程**（suite node → powershell → electron 主进程 → 5 个 electron 子进程）。

### 2.2 谁负责回收（已验证 · 责任方定位）

| 候选 | 实际行为 | 判定 |
|---|---|---|
| 套件尾部 `killInstance(inst)`（`phase106-e2e.cjs:144`） | 仅**正常跑完**时才执行；`stopSandboxInstance` = `taskkill /F /T /PID`（`launch-sandbox-instance.cjs:142-153`） | **单点回收** |
| 套件 `.catch(...)`（`phase106-e2e.cjs:148-150`） | 仅**抛异常**时才执行 | 只覆盖抛异常 |
| `process.on('exit'/'SIGTERM'/'SIGINT')` | **不存在** | ❌ 无退出兜底 |
| `finally` | **不存在** | ❌ |
| 跑批器 `run-gui-suites.cjs` | SELF 族循环 `:1129-1132` **只跑不收**；`reclaimOwnFixtures`（`:857-872`）**只覆盖 8897/8898 夹具** | ❌ **无 SELF 族实例回收** |
| 跑批器的 `spawnSync` 超时（`:655-668`，单套上限 10 min） | 超时**只杀直接子进程**（套件 node），**孙进程（electron）不被杀** | ❌ 制造孤儿 |

⇒ **结论（已验证）**：**没有任何一方在「套件非正常终止」时回收该实例** —— 套件不设退出钩子，跑批器不收 SELF 族实例，
跑批器的超时路径反而是**制造**孤儿的那一刀。

### 2.3 一手复现（已验证）—— 孤儿确实会发生

探针脚本 `C:\Temp\ecclaw-verify\c56-probe-orphan.ps1`（只读 + 只杀本探针自己起的进程）：

```
PRE electron_count=0
PRE 9233_listen=0
RUNNER pid=287152
INST electron_count=2 pids=293576,294276
SUITE pid=289784
KILLED suite node pid=289784            ← 只杀套件 node 进程（模拟跑批器 spawnSync 超时那一刀）
AFTER electron_ph106_count=4 pids=293576,294276,294336,294792
AFTER 9233_listen=1 owners=293576       ← 主进程仍在 9233 上监听
AFTER electron_total=4
VERDICT=LEAK_CONFIRMED orphan survived suite death
--- runner stdout tail ---
  >>> phase106-e2e.cjs: PASS=0 FAIL=0 SKIP=0 rc=4294967295 RC_FAIL=1 class=TRUE_RED
  夹具回收 8898：action=reclaimed pid=289532 · 已精确终止匹配的夹具属主（pid=289532）· 端口已释放
  夹具回收完成（跑批结束）
```

**逐条读法**：

1. 杀套件 node 进程 ⇒ **4 个 `electron.exe`（带 `ph106-userdata`）存活**，其中主进程 pid 293576 **仍 LISTEN 9233** ⇒ **泄漏已一手复现**。
2. 跑批器把这一轮判成 `rc=4294967295`（= 被强杀）⇒ `class=TRUE_RED` ⇒ **跑批器对「套件被杀」零容忍**，这类事件必然记红。
3. 跑批器回收了 **8898 夹具**，**没有回收 electron 实例** ⇒ **孤儿跨批次存活**（C54 的自回收只覆盖夹具，不覆盖 SELF 族实例）。

### 2.4 环境型假红（`恢复的 URL 与关闭前一致`）的成因（**推断**，附已验证的 A/B）

C55 实测红值（逐字）：`phase106-e2e.cjs: 14 / 1` · `恢复的 URL 与关闭前一致 · ["http://127.0.0.1:8898/phase106-a",""]`
⇒ 恢复出来的那个标签页 **URL 是空串**。

**本环已验证的两条事实**：

- **A（干净环境）**：`node tools/run-gui-suites.cjs phase105 phase106` ⇒ `PASS=15 FAIL=0`，跑后 `electron_count=0` / `9233_listen=0` ⇒ 干净环境**不复现**。
- **B（孤儿在场）**：孤儿仍持 9233 时再跑 `phase106` ⇒ `PASS=15 FAIL=0` ⇒ **`launchSandboxInstance` 启动前的预清 `stopSandboxPort(9233)` 把孤儿杀了**
  （`stop-sandbox-electron.ps1` 按命令行 `--remote-debugging-port=9233` 匹配并连同直接子进程一起 `Stop-Process -Force`）。

**由此推出的成因（推断）**：

1. 孤儿实例持有 9233（§2.3 已验证这种孤儿必然存在）；
2. 若孤儿**在 phase106 的预清之后**才占住 9233（= 孤儿是在 phase106 自己那次运行里产生的，或预清本身静默失败），
   则 phase106 自己的 electron **绑不上 9233**（Chromium 调试端口被占）；
3. 而 `waitForCdpTarget(9233, 'out/renderer/index.html')`（`launch-sandbox-instance.cjs:119-140`）只按 **URL 片段**取目标、
   **不校验该目标属于哪一次启动** ⇒ 它会**连到孤儿的渲染进程**；
4. 于是套件从头到尾**驱动的是孤儿实例**：孤儿是在「URL_A 打开、URL_B 被关掉」的时刻被遗弃的（关掉的标签页在恢复列表里 URL 为空）
   ⇒ 恢复断言读到的正是 `[".../phase106-a",""]` ⇒ **假红**；
5. 套件尾部 `killInstance(inst)` 杀的是**自己那个没绑上端口的实例** ⇒ **孤儿活到跑批结束** ⇒ 与 C55 观测到的
   「6 个 `electron.exe` + `--user-data-dir=...ph106-userdata` + 主进程仍 LISTEN 9233」**逐项自洽**。

**为什么预清会「静默失败」（推断 · 代码依据）**：`stopSandboxPort`（`launch-sandbox-instance.cjs:155-179`）用
`execFileSync('powershell.exe', …, {timeout: 60000})` 调 `stop-sandbox-electron.ps1`；该脚本**先做一次全量
`Get-CimInstance Win32_Process -Filter "Name='electron.exe'"` 枚举**（C17 注释自记本机实测 ≈16.5 s）**再执行 `Stop-Process`**；
若枚举阶段超时被杀 ⇒ **一个进程都没杀**，而 `stopSandboxPort` 的 `catch` **只打印 stderr、不抛** ⇒ **失败是静默的**。

**未验证**：本环**没有**复现「预清静默失败」这一步（干净环境与「孤儿预先在场」两种情形预清都成功）。
⇒ 修复**不能只押在预清上**；§6 的 Y2 判据必须**主动制造孤儿**来验收（不是「跑两轮看有没有残留」）。

### 2.5 附带发现（已验证）：端口 9233 被两个 SELF 套件共用

- `tools/suites/phase105-e2e.cjs:27` ⇒ `CDP_PORT = 9233`
- `tools/suites/phase106-e2e.cjs:21` ⇒ `CDP_PORT = 9233`
- `phase105` 在一次运行里**连起 4 个实例**（`:70 / :113 / :143 / :159`），每次 `launchInstance()` 都会 `stopSandboxPort(9233)` 先清场。

⇒ **9233 是「假红 + 泄漏」的放大器**：同端口的两个套件互相踩，任何一次清理失误都会串到对方头上。
⇒ 端口解耦列入 §5 的设计（**只改 106 的端口**，避开 §7 的写集冲突）。

---

## §3 Y1-B · 1688 包 docs 指针悬空 · 取证

### 3.1 声明 vs 磁盘（已验证）

| 来源 | 内容 |
|---|---|
| `resources/platform-packages/1688/manifest.json:14` | `{ "id": "builtin:1688-search", "path": "search", "type": "search", "docs": "docs/al/1688/search-results.md" }` |
| `resources/platform-packages/1688/manifest.json:15` | `{ "id": "builtin:1688-detail", "path": "detail", "type": "product", "docs": "docs/al/1688/product-detail.md" }` |
| 磁盘实测（`find resources/platform-packages`） | `1688/manifest.json` · `1688/runtime.cjs` —— **仅此两个文件，无 `docs/` 目录** |
| 对照：taobao 包 | `taobao/docs/tx/taobao/{product-detail,search-results,shop}.md` **三篇都在**，且与 manifest 指针**逐条对齐** |

⇒ **契约在指针一侧是完整的**（`docs/<平台族>/<站点>/<页面>.md` 布局与 taobao 同形，`al` ↔ `platform: "alibaba-family"` 自洽），
**缺的是被指向的文件**。

### 3.2 `ok=false` 的判定路径（已验证 · 逐行）

```
electron/main/platform-package/loader.ts:161-181
   page.docs 有值 ⇒ resolved = path.resolve(dir, page.docs)
      · 越出包根 ⇒ issue{docs_pointer_escape, error}
      · 不存在   ⇒ issue{docs_missing,      error}      ← 1688 命中 2 条
      · 存在但 0 字节 ⇒ issue{docs_empty,   warning}    （不影响 ok）
electron/main/platform-package/loader.ts:203-212   manifest.runtime 声明的文件不存在 ⇒ issue{runtime_missing, error}
electron/main/platform-package/loader.ts:214       const ok = !issues.some(i => i.severity === 'error')   ⇒ 1688 ⇒ ok=false
electron/main/platform-package/mount.ts:111-113     candidates = loaded.filter(pkg => pkg.ok)              ⇒ 1688 被剔除
electron/main/platform-package/mount.ts:108,124     resolvePackagesForUrl(url, candidates) 无命中 ⇒ return null ⇒ 不挂载
electron/main/host-service.ts:20                    宿主接线：resolveMountForUrl(url, roots)
```

- `protocol.ts` 的 `validatePackageManifest` 对 1688 的字段**全部合规**（`packageId` 形状 · `version: "0.1.0"` 严格 semver ·
  `platform` · `sites` 字符串数组 · `match` 非空字符串数组 · `matchPriority: 10` 有限 · `minClientVersion` · `runtime` ·
  `pages[].id/path/type/docs` 非空字符串）⇒ **error 级 issue 只可能来自 loader 的 docs 检查** ⇒ **就是这 2 条 `docs_missing`**。
- `runtime.cjs` 存在 ⇒ 无 `runtime_missing`。

### 3.3 必须一并改的既有断言（已验证 · 环 3 写集内）

`electron/main/platform-package/taobao-package.selftest.mjs:114-115`：

```
check('挂载：docs 悬空的 1688 包不挂载（ok=false）',
  resolveMountForUrl('https://detail.1688.com/offer/1.html', roots) === null)
```

⇒ **这条断言把当前缺陷钉成了「预期行为」**。环 3 补齐 docs 后它**必然转红** ⇒ 必须**改写成正例**
（1688 域名 ⇒ 挂载成功且带回 docs 正文）**并另留一条真负例**（用 `electron/main/platform-package/__fixtures__/broken-package`
这类**故意悬空**的夹具包测 fail-closed，不得再用真包当负例）。

---

## §4 Y1-C · 旧 `matchPackages()` 与新协议的分叉 · 取证

### 4.1 调用点（已验证 · 全仓 grep）

| 符号 | 定义处 | 调用点 | 判定 |
|---|---|---|---|
| `matchPackages` | `electron/main/platform-packages.ts:124` | **零**（全仓只命中定义行与文档叙述） | **死代码** |
| `listPackages` | `electron/main/platform-packages.ts:114` | `electron/main/host-service.ts:18`（import）、`:133`（`packageRuntime()`） | **活的** |
| `readPackageDoc` | `electron/main/platform-packages.ts:137` | **零** | 死代码 |

⇒ **`host-service.ts` 同时吃两套**：`listPackages`（旧，`:18`）与 `resolveMountForUrl`（新，`:20`）——
**同一个文件里，「包是什么」来自旧扫描、「挂不挂」来自新协议** ⇒ 这就是分叉真正落地的位置。

### 4.2 语义差异表（已验证 · 逐条对照源码）

| 维度 | 旧 `matchPackages(hostname)`（`platform-packages.ts:124-134`） | 新 `site-match.ts`（M1–M8） | 分叉性质 |
|---|---|---|---|
| 输入 | **裸 hostname** | 完整 **URL** | 口径不同 |
| 协议检查 | 无 | **M1** 只 http/https | 旧的可被非 http 命中 |
| 主机名归一 | 无（区分大小写 / 保留尾点 / 不 trim） | **M2** trim→小写→去尾点 | 旧的大小写敏感 |
| 模式语法 | 只有**前缀** `*.` 走 `endsWith`，其余走全等 | **M3** 任意位置 `*` → 正则 `^…$`（大小写不敏感） | 旧的只支持一种通配 |
| apex 与 `*.apex` | `*.x.com` 不匹配 `x.com`（须显式写 `x.com`） | **M4** 同 | 一致 |
| **`sites` 语义** | **`pkg.manifest.match ?? pkg.manifest.sites`** ⇒ **把 `sites`（站点种类）当域名用** | **sites 永不参与匹配**（`loader.ts:143-152` 的 `matchPatterns` 只取注册表 `match[]` 或 manifest `match[]`） | ★ **核心分叉** |
| 优先级 | `matchPriority ?? 0` 降序 | **M5/M6** 同 + 同级按注册表顺序 | 基本一致 |
| 未命中 | 返回 `[]` | **M7** 返回 `null`（不挂任何东西） | 形状不同 |
| fail-closed | **不校验包是否 `ok`** | `ok=false` 的包不参与候选（`mount.ts:111-113`） | 旧的可绕过挂载闸门 |

⇒ **`sites` 当域名用**是这条分叉里**唯一有语义危害**的一条：`sites` 在协议里是「站点种类」（如 `1688` / `taobao` / `tmall`），
拿它当域名会让 `matchPackages('1688')` 这种**非 URL 形态**的入参命中，语义上等于「按站点种类匹配」而不是「按域名匹配」。

---

## §5 三项修复设计（供环 2 / 环 3 实施；本环零改动）

### 5.1 设计① phase106 泄漏根因治本（环 2）

**责任划分（三方各补一段，缺一不可）**：

| 层 | 改动 | 落点 | 性质 |
|---|---|---|---|
| **A. 套件（根因层）** | 回收路径从「尾部一行 + catch」改成**无条件**：用 `try/finally` 包住主流程，并注册 `process.on('exit')` / `SIGINT` / `SIGTERM` 兜底；兜底必须**幂等**（重复 kill 无副作用） | `tools/suites/phase106-e2e.cjs`（环 2 写集内） | **治本主修** |
| **B. 共享库（根因层 · 覆盖全部 SELF 族）** | `launch-sandbox-instance.cjs` 增加**进程级实例登记表**（`registerSandboxInstance` / `closeSandboxInstance`），任何退出路径都能按 pid 精确终止；`stopSandboxInstance` 增加「按登记表兜底杀」分支 | `tools/lib/**`（环 2 写集内） | **治本主修（通用）** |
| **C. 跑批器（兜底层）** | 跑批器在**每个 SELF 套件跑完后**与**跑批结束 / 异常退出**时，回收**本轮自己起的** SELF 族实例（对称于 C54 的 `reclaimOwnFixtures`）；需要套件把实例信息**回报**给跑批器（机器可读行或 `C:\Temp` 登记文件），并遵守「只回收自己起的」红线 | `tools/run-gui-suites.cjs`（环 2 写集内） | **兜底（不替代 A/B）** |
| **D. 端口解耦（防复发）** | **phase106 迁到独立 CDP 端口**（候选 9234，**环 2 必须先实测占用再定**），使 105 / 106 不再互踩；端口预检沿用跑批器现成的 `precleanPort` | `tools/suites/phase106-e2e.cjs`（环 2 写集内） | **防复发** |
| **E. 既有兜底（保留）** | `killElectronByUserDataDir`（按 `--user-data-dir` 精确终止）与 `stopSandboxPort` 全部保留，但**不得作为唯一修复** | `tools/lib/launch-sandbox-instance.cjs` | 计划文 Y2 硬要求 |

**明确不做**：不删文件、不改门禁阈值与白名单、不改宿主 MCP 工具面（恒 27）、不新增依赖。

### 5.2 设计② 1688 docs 悬空治本（环 3）

**按既有协议契约补齐「被指向的文件」**（不是改指针去迁就磁盘）：

- 新增 `resources/platform-packages/1688/docs/al/1688/search-results.md` · `resources/platform-packages/1688/docs/al/1688/product-detail.md`
  （内容按 1688 采销宝/商品操作的站点知识文档写；与 taobao 的三篇同形：页面用途 / 关键操作路径 / 常见坑）。
- `manifest.json` **一字不改**（指针即契约）。
- 改写 `electron/main/platform-package/taobao-package.selftest.mjs:114-115` 那条把缺陷钉死的反向断言：
  **正例**（1688 域名命中 ⇒ 挂载成功 + docs 正文非空）**+ 另留一条真负例**（用 `__fixtures__/broken-package` 测 fail-closed）。
- 不新增 MCP 工具（恒 27）。

### 5.3 设计③ 旧 `matchPackages()` 收敛为单一真源（环 3）

**保留文件、消除分叉**（链内红线：零文件删除）：

1. `electron/main/platform-packages.ts` 退化为**适配层**：
   - `matchPackages(hostname)` → 内部改用 `site-match.ts` 的 `hostMatchesPattern`（M2/M3/M4）逐模式判定；
     **删掉 `?? pkg.manifest.sites` 兜底**（`sites` 永不参与匹配）；保留「按 `matchPriority` 降序 + 注册表顺序」的返回形状；
     **先过滤 `ok=false` 的包**（与 `mount.ts` 一致，不绕过挂载闸门）；未命中仍返回 `[]`（**保持旧返回形状**，避免破坏潜在调用者）。
   - `listPackages()` → 内部改为委托 `loader.ts` 的 `loadPackagesFromRoot` + `readPackageRegistry`，
     再映射回旧的 `PlatformPackageInfo` 形状（`manifest` / `dir` / `origin` / `docs` / `registry`），
     **保证 `host-service.ts:133-136` 依赖的 `manifest.packageId` 与 `dir` 逐字不变**（`runtimeFile(pkg)` 依赖 `dir`）。
   - `readPackageDoc()` → 实现改为读 `loader` 解析出的 `docsPath`（同一真源）。
2. **语义单一真源**：匹配语义只存在于 `site-match.ts`；扫描/校验语义只存在于 `loader.ts`；旧文件只做形状适配。
3. **断言并入既有相关套件**：`electron/main/platform-package/site-match.selftest.mjs`（现 48/48）与
   `electron/main/platform-package/taobao-package.selftest.mjs`（现 39/39）**各增断言** ⇒ **新基线必须逐条登记**（§6 Y3-4）。
   注意：这两个自测**按 C55 环 4 口径刻意不并入 L1 跑批族** ⇒ **L1 基线 112 / 3512 / SKIP 5 不变**，新增量登记在「链外自测」名下。

---

## §6 Y2 / Y3 / Y4 判据草案（供环 2–环 4 逐条验收）

### 6.1 Y2（环 2 · 泄漏治本）

| # | 判据 | 口径 |
|---|---|---|
| Y2-1 | **主动制造孤儿**的用例必须转绿 | 复现本环 `c56-probe-orphan.ps1` 的场景（杀套件进程）⇒ **孤儿实例数 = 0**、9233 LISTEN = 0 |
| Y2-2 | 连跑 ≥2 轮 `node tools/run-gui-suites.cjs phase106` | 每轮 `PASS=15 FAIL=0`；每轮后 9233 LISTEN = 0、ph106 实例数 = 0 |
| Y2-3 | **预清失败也不残留** | 人为让预清失败（如端口被非 electron 进程占住）⇒ 跑批器**不得**静默放过 ⇒ 有明确告警 + 收尾仍归零 |
| Y2-4 | **端口解耦** | phase106 与 phase105 的 CDP 端口**不重叠**（环 2 实测占用后定端口号） |
| Y2-5 | **跑批器自测族不退化** | `run-gui-suites-selftest` 162/0 · `fixture-guard` 52/0 · `regress-diff-selftest` 185/0（若环 2 增断言，逐条登记新基线） |
| Y2-6 | **零越界** | 零 git 写 · 零删除 · 零新增依赖 · 宿主 MCP 工具数恒 27 · 门禁四表旧断言全 PASS |

### 6.2 Y3（环 3 · 1688 + 旧实现收敛）

| # | 判据 | 口径 |
|---|---|---|
| Y3-1 | 1688 包校验 | `ok=true`；两条 docs 指针命中磁盘且**字节数 > 0**；无 error 级 issue |
| Y3-2 | **正例** | 1688 域名（如 `https://detail.1688.com/offer/1.html`）⇒ **挂载成功**，且挂载结果里**带回 docs 正文** |
| Y3-3 | **负例** | 非 1688 域名 ⇒ **不挂载**（`resolveMountForUrl` 返回 `null`）；**另有一条「故意悬空包 ⇒ 不挂载」的真负例**（用 `__fixtures__/broken-package`） |
| Y3-4 | 单一真源 | `matchPackages` 的匹配结果与 `site-match.ts` **逐条一致**（含大小写、尾点、`*.` apex、非 http 协议）；`sites` **不再**参与匹配；`listPackages()` 的返回形状与 `host-service.ts` 现用法**逐字兼容**；**既有自测全绿 + 新增断言逐条登记新基线** |
| Y3-5 | 工具面 | 宿主 MCP 工具数**恒 27**；不新增第二个 MCP server |

### 6.3 Y4（环 4 · 验证与收尾）

| # | 判据 | 口径 |
|---|---|---|
| Y4-1 | 门禁四表 | guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`（本链新增/改动断言**逐条登记**表 + 增量理由） |
| Y4-2 | 全量 L1 | 套件/断言口径不退化：基线 **112 套 / 3512 / SKIP 5**；**非额度型红 = 0**（额度型红允许并标注：`aliyun-maas/qwen3.8-max` 月度额度 429，2026-12-27 00:00 +08:00 重置） |
| Y4-3 | 构建 | `pnpm typecheck` RC=0 · `pnpm build` RC=0 · 宿主 MCP 工具数恒 27 |
| Y4-4 | 链尾取样 | inflight-check 全 none · 8897/8898 LISTEN=0 · **electron main=0** · 真实夹具进程=0 · **9233 LISTEN=0** · 锁 LOCK_FREE |
| Y4-5 | 纪律 | 零 git 写 · 零文件删除 · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 字节未动 |

---

## §7 写集与边界登记

| 环 | 本环给出的落点 | 是否落在该环声明写集内 |
|---|---|---|
| 环 2 | `tools/suites/phase106-e2e.cjs` · `tools/lib/launch-sandbox-instance.cjs` · `tools/run-gui-suites.cjs` · `tools/run-gui-suites-selftest.cjs` | ✅ 全在写集内（`electron/main/**` 那一项**不需要用** —— 泄漏责任文件全在 `tools/`） |
| 环 2 | `tools/suites/phase105-e2e.cjs` | ⚠️ **不在环 2 写集内** ⇒ 端口解耦**优先采用「只改 106 的端口」**（落在写集内）；若环 2 判定必须改 105，**须先经台账 stage write_set 申报**，不得直接改 |
| 环 3 | `resources/platform-packages/1688/**` · `electron/main/platform-package/**`（含 `taobao-package.selftest.mjs`）· `electron/main/platform-packages.ts` · `electron/main/host-service.ts` | ✅ 全在写集内 |
| 环 4 | `docs/relay/stage-4-c56-inventory.md` + 台账 patch | ✅ |

**本环（环 1）写集**：只有 `docs/relay/stage-1-c56-inventory.md`（本产物）· `docs/relay/stage-1-patch-c56-a.json` 与 `docs/relay/stage-1-patch-c56-b.json`（**台账闸门自用的 patch**；命名走 `.gitignore` 已有的 `docs/relay/stage-*-patch-*.json` 规则，链内不新增未跟踪文件）· `C:\Temp\ecclaw-verify/c56-probe-orphan.{ps1,txt}`（探针）· `C:\Temp\ecclaw-verify/make-prompt-c56.ps1` 与 `fix-prompt-uuid-c56.ps1`（下一环 prompt 推进脚本，临时件）。
**零产品代码改动**（`git diff --numstat` 中无本环新增条目）· 零 git 写 · 零文件删除 · 零新增依赖。

---

## §8 证据路径

| 证据 | 路径 |
|---|---|
| 本环孤儿探针脚本 | `C:\Temp\ecclaw-verify\c56-probe-orphan.ps1` |
| 本环孤儿探针输出 | `C:\Temp\ecclaw-verify\c56-probe-orphan.txt`（`VERDICT=LEAK_CONFIRMED`） |
| 干净环境 A/B 跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-19T01-51-10-720Z-210628\`（`gui-summary.txt` + `gui-phase105-e2e.log` + `gui-phase106-e2e.log`） |
| 「孤儿在场」跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-19T01-54-47-298Z-311064\`（`PASS=15 FAIL=0`） |
| 夹具世代清单 | `C:\Temp\ecclaw-verify\fixture-generation.json` |
| C55 上游证据 | `docs/relay/stage-4-c55-inventory.md` §3.2（假红红值与残留实例记录）· §6-4（根因未治本的登记） |

---

## §9 交人工 / 开放项

1. **人工验收点（链内不执行）**：git commit / push —— 本链四环产物与改动**未提交**；工作区仍带 C55 已 push 的改动与本链新增文件。
2. **额度窗**：2026-12-27 00:00 +08:00 后复跑全量 L1，才能把字面判词「0 FAIL」翻过来（承 C53 / C54 / C55 的同一人工项）。
3. **未验证项（如实登记，不抹掉）**：
   - 「预清静默失败」这一步**本环未复现**（干净环境与「孤儿预先在场」两种情形预清都成功）⇒ 假红成因链的最后一环为**推断**；
   - `protocol.ts` 的 `validatePackageManifest` 对 1688 的逐条判定**未逐条执行**（依据源码规则 + manifest 字段值静态比对）⇒ 环 3 实施时必须以 loader 实跑结果为准；
   - C56 链的**台账阶段表为空**（`stages=0`）⇒ 本环按协议 §2 3.2 的「新建阶段行分三笔」补建 stage 1 行；stage 2/3/4 行由后续各环自建。
4. **本环收尾状态**：stage 1 完成 ⇒ 台账回写 `stage_done=1` + `bump_current_stage` + `next_session_id=<新 uuid>` ⇒ `current_stage=2`；链继续（环 2 = 泄漏治本）。

---

## §10 台账回写与下一环 prompt 推进（环 1 收尾）

### 10.1 台账（全部经 `docs/relay/relay-ledger.ps1` 闸门，零手工编辑 `docs/relay.json`）

- 回写前 sha256 = `09E027FF…7704`（`status=running current_stage=1 max_stages=4 stages=0 sessions=0 notes=1`）。
- **笔 A**（`docs/relay/stage-1-patch-c56-a.json`）：`append_stage` id=1（title / deliverable / write_set / acceptance=Y1 / session_id=本环）⇒ 提交后 sha `028F5A3E…6585`，`stages=0->1`，`sessions=0->0`。
- **笔 B**（`docs/relay/stage-1-patch-c56-b.json`）：`append_stage` id=2（session_id=下一环 uuid）+ `stage_done=1` + `stage_fields{model}` + `bump_current_stage=true` + `next_session_id=c0ffa739-a2de-4b3c-931f-91174f8c5141` + `ledger_docs_append[docs/relay/stage-2-c56-inventory.md]` + `notes_append[一条]` ⇒ 提交后 sha `8443680A…D801`，`stages=1->2 sessions=0->1 notes=1->2 current_stage=1->2`。
- 两笔都先 `-DryRun` 再 `-Action commit -ExpectSha256`（CAS 均 OK）；闸门回执 `LEDGER_SESSION_REGISTERED session=a5b7da4b… stage=1` 证明本环会话已登记进 `sessions[]`。
- 下一环会话 id `c0ffa739-a2de-4b3c-931f-91174f8c5141` **同时**写入台账 `next_session_id` 与 prompt 的 `RELAY_SESSION_ID` ⇒ 驱动读到的指针与 prompt 一致。
- 本环只用了 **两笔**（不是三笔）：`stage_session_id` 未使用——`append_stage` 已带 `session_id`，闸门自动登记本环会话（回执已证）。

### 10.2 下一环 prompt（`docs/relay/next-relay-prompt.txt`）

推进 **8 处**（逐条断言命中数 = 1，其余字节保真；文件保持 UTF-8 无 BOM · LF · 无 CR）：

1. `RELAY_STAGE=1 → 2`
2. `RELAY_ARTIFACT=docs/relay/stage-1-c56-inventory.md → docs/relay/stage-2-c56-inventory.md`
3. `RELAY_SESSION_ID=a5b7da4b-3e53-414a-9b43-ba66c6154f65 → c0ffa739-a2de-4b3c-931f-91174f8c5141`
4. `RELAY_LINK=relay-01of04 → relay-02of04`
5. CHAIN 横幅 `| link relay-01of04 | → | link relay-02of04 |`
6. 阶段句 `You are relay stage 1 of an unattended relay chain → … stage 2 …`
7. session 命名句 `this link is relay-01of04, the next one is relay-02of04-<short stage name> [1219-0947] → this link is relay-02of04, the next one is relay-03of04-<short stage name> [1219-0947]`
8. completion rule 的五个 clause **两端同时推进**：`RELAY_STAGE=2→3` / 短语 `relay stage 2→3` / `RELAY_ARTIFACT=…stage-2→…stage-3` / `RELAY_SESSION_ID=c0ffa739…` / `RELAY_LINK=relay-02of04→relay-03of04`

**本链唯一的语义性改动**（其余逐字保留，启动器 completion rule 只允许这处按当环口径改写）：`STAGE PLAN:` 下的 `1. stage 1 scope inventory`（启动器硬编码兜底行，台账 `stage_titles=null` 时照抄会把环 1 口径带给环 2）改写为
`2. stage 2: phase106 self-instance leak root-cause fix (Y2) - unconditional suite cleanup, runner SELF-family instance reclaim, port decoupling; after every run 9233 LISTEN=0 and zero ph106 electron instances`。

写后自检（旧 token 命中必须为 0 / 新 token 命中数符合预期）：`relay stage 1`=0 · `relay-01of04`=0 · `stage-1-c56-inventory.md`=0 · 旧 uuid=0 · `1. stage 1 scope inventory`=0 · `RELAY_STAGE=2`=2 · `relay stage 2`=2 · `relay stage 3`=1 · `RELAY_ARTIFACT=…stage-2…`=2 · `relay-02of04`=4 · `relay-03of04`=2 · 新 uuid=2 · `then start the next link with`=2（正文一处 + LAST STAGE 子句引用一处，**不得删**）⇒ `node tools/relay-wiring-check.cjs` → `WIRING_CHECK action=ok checks=12` ✅。

### 10.3 交给环 2 的执行要点（摘自本环 §5 设计）

- **泄漏责任方（证据在 §2）**：套件 `tools/suites/phase106-e2e.cjs` 单一清理点（`:144` 只在 happy path 调 `killInstance`，`:148-150` catch 无 finally，无 `process.on('exit'/'SIGTERM')`）+ 跑批器缺 **SELF 族实例回收**（`tools/run-gui-suites.cjs` 只回收 8897/8898 夹具）+ `tools/lib/launch-sandbox-instance.cjs` 的 `stopSandboxPort` 60s 超时（其自身一次 `Get-CimInstance Win32_Process` 全扫约 16.5s ⇒ 超时即在 kill 之前杀掉脚本，catch 只打印 stderr ⇒ **静默失败**）。
- **五层修法**：A 套件无条件清理（finally + exit/SIGTERM 钩子）· B 共享库实例登记（`tools/lib` 侧登记本环起过的实例）· C 跑批器 SELF 族回收（按 `--user-data-dir` 精确终止，只杀本链自建实例）· D 端口解耦 · E 现有 `--user-data-dir` 精确终止保留为**兜底**而非唯一修复。
- **端口解耦优先「只改 106 的端口」**（phase105-e2e.cjs 也在用 9233，但它**不在环 2 写集内**，见 §7；若环 2 判定必须改 105，须先经台账 stage write_set 申报）。
- **复现判据**：连续 ≥2 轮定向跑批，每轮后 9233 LISTEN=0 · ph106 实例数=0 · 套件 `PASS=15 FAIL=0`；跑批器自测族（`run-gui-suites-selftest` / `fixture-guard`）不退化。
- **环 2 交付物**：`docs/relay/stage-2-c56-inventory.md`（台账已登记为 stage 2 的 deliverable，`ledger_docs` 亦已登记）。
- **本环未验证项**（承 §9-3）：假红成因链最后一环「预清静默失败」**未复现**（干净环境与「孤儿预先在场」两种情形预清都成功）⇒ 环 2 若要坐实，需构造「预清失败」条件（端口被占 + 扫描超时）而不是只验证「跑完无残留」。

# C45 环 1 · 取证与注入方案定稿（R-01 UI-ready fail-closed 故障注入）

- 链：`relay-chain-20261214-200654` · 链标 `[1214-2006]` · 环：`relay-01of04` · 阶段 1 / 4
- 会话：`fd8744ac-6111-478d-99f7-3a006257bd8d` · 模型 MiniMax-M3.1-Flash · 锁 TTL 5400
- 计划真源：`docs/plan-relay-next41.md`（§2 环 1 · §3 红线）· 台账真源 `docs/relay.json`
- 本环性质：**零改动环** —— 未改任何产品码 / 套件件 / 既有断言；本环唯一落盘 = 本产物 + 两笔台账 patch 文件 + prompt 刷新 + 台账
- 工具调用口径：`cc-haha` 运行时**不统计** tool_calls（台账沿用 C44 口径 `not_counted_by_cc_haha_runtime`）

---

## 1. 本环范围与边界

| 项 | 内容 |
|---|---|
| 交付 | ① phase100 全文件取证（断言清点 / null 解引用普查 / 沙箱生命周期 / 就绪闸门逐字解读）② 注入方案定稿（候选评估 + 选定 + 代码草案）③ 验收判据表 ④ 写集与备份清单（逐文件 sha256）⑤ 探针先行清单 |
| 不做 | 不改 `tools/suites/phase100-e2e.cjs`（改它 = 环 2 的事）；不改产品码；不跑门禁（本环无代码改动 ⇒ 跑了也不构成证据）；不做 git 写；不跑安装器 |
| 遗留 | 注入红「不落 gui-summary」需环 3 实跑证明；R-01 的真实触发结论需环 3 实测 |

---

## 2. 取证 A：`tools/suites/phase100-e2e.cjs` 全文件清点

文件：`tools/suites/phase100-e2e.cjs` · 159 行 · sha256 `57ae187c84ff107d4b931eb6afe0e0c27a8dc8513714d5a228fc9ffde05a7e45`
（git 状态：已跟踪文件，本链开工前**无**本地改动 ⇒ sha 即基线）

### 2.1 结构骨架

| 段 | 行 | 内容 |
|---|---|---|
| 头注释 | 1–7 | 跑法与口径（自带独立沙箱实例 · 真网络判据 · 断言面） |
| 依赖 | 8–18 | `node:fs/path/os` + `../lib/launch-sandbox-instance.cjs`（`REPO_ROOT/TEMP_ROOT/launchSandboxInstance/waitForCdpTarget/stopSandboxInstance/resetTempDir`） |
| 模块级实例句柄 | 21 | `let inst = null`（注释明写：**崩溃路径也能杀掉实例**，否则残留进程锁住 userData ⇒ 下一个套件 EPERM） |
| CDP 客户端 | 22 | `const { connect, client, waitFor } = require('../lib/cdp-client.cjs')` —— **该 `waitFor` 在本文件内被 :66 的同名局部常量完全遮蔽**（cdp-client 版签名是 `(fn, timeoutMs, stepMs)`；本文件用的是 `(expr, tries)` 轮询版）⇒ 本文件实际使用的是 :66 的局部版，导入的那一个在本文件内是死代码 |
| 常量 | 25–32 | `CDP_PORT=9234` · `USER_DATA=C:/Temp/ecclaw-verify/ph100-userdata` · `LOCAL_PACKAGES_DIR`（env 优先，回落 APPDATA） · `sleep` |
| 计数器 | 34–39 | `check(name, ok, detail)`：PASS ⇒ `console.log('[*] PASS …')`；FAIL ⇒ `console.log('[*] FAIL …')`；**不抛异常** |
| 目标查找 | 41 | `findTarget = (m) => waitForCdpTarget(9234, m)` |
| 实例启动 | 43–50 | `launchInstance()`：`launchSandboxInstance({ port:9234, desktopName:'ecclaw-t9234', downloadsDir, userDataDir, localPackagesDir })` |
| 主流程 | 52–155 | 异步 IIFE（见 §2.3 / §2.4） |
| 兜底 | 156–159 | `.catch(e => { console.error('e2e 崩溃：' + e.stack); if (inst) stopSandboxInstance(inst.pid); process.exit(1) })` |

### 2.2 断言清点：**恰 21 条**（正常模式 PASS 21 / FAIL 0）

| # | 行 | 断言名 | 判据 |
|---|---|---|---|
| 1 | 88 | 工作台外壳已就绪（act-desktop 存在） | `true`（就绪门；失败分支见 §2.5） |
| 2 | 92 | 点击「桌面」助手按钮成功 | `click('act-desktop') === true` |
| 3 | 94 | 初始无标签页 | `tabs().length === 0` |
| 4 | 95 | 初始显示首页磁贴 | `exists('wb-home') === true` |
| 5 | 96 | 首页不占 viewport | `exists('wb-viewport') === false` |
| 6 | 102 | 「+」开出一个标签页 | `tabs().length === 1` |
| 7 | 104 | 新标签是 about:blank | 活动标签 `url === 'about:blank'` |
| 8 | 105 | 空白新标签显示快捷入口首页 | `exists('wb-home') === true` |
| 9 | 106 | 空白新标签不占 viewport | `exists('wb-viewport') === false` |
| 10 | 107 | 空白新标签磁贴数=14 | `document.querySelectorAll('.wb-tile').length === 14` |
| 11 | 109 | 地址栏不露 about:blank（留空） | `text('wb-url') === ''` |
| 12 | 114 | 新标签无历史 → 后退 disabled | `backDisabled === true`（取值见 §2.3） |
| 13 | 115 | 标签条显「新标签页」 | `text('wb-tab-<id>') === '新标签页'` |
| 14 | 122 | 点生意参谋磁贴 → 活动标签导航到 sycm | `waitFor(...)` 真网络 URL 命中 `sycm.taobao.com` |
| 15 | 124 | 磁贴导航不新开标签（仍 1 个） | `tabs().length === 1` |
| 16 | 125 | 导航后首页让位给 viewport | `exists('wb-viewport')===true && exists('wb-home')===false` |
| 17 | 127 | 地址栏回填目标 URL | `wb-url` 的 value 含 `sycm.taobao.com` |
| 18 | 130 | 关掉唯一标签 → 回首页 | `tabs().length===0 && exists('wb-home')===true` |
| 19 | 137 | 内部磁贴切到文件库视图 | `text('crumb') === '文件库'` |
| 20 | 142 | 回工作台：空白新标签仍在且显网格 | 活动标签 `about:blank` 且 `exists('wb-home')===true` |
| 21 | 150 | 主页按钮显首页 | `exists('wb-home') === true` |

**基线对拍**：C43 全量 L1 基线 `docs/relay/l1-baseline-c43.md:57` 记 `phase100-e2e.cjs: PASS=21 FAIL=0 SKIP=0` ⇒ 本表与基线**逐条同数**（21/0/0），R-01 加固段（:69–88）本身**不含**额外断言，就绪门只在失败分支产 1 条红。
**计数口径**：跑批器 `countMarks`（`tools/run-gui-suites.cjs:627`）只认 `[*] PASS` / `[*] FAIL` / `[*] SKIP` 三种标记 ⇒ 本套件的其它 `console.log` 一律不计数。

### 2.3 `.disabled` / null 解引用来源普查

- 全文出现 `disabled` **仅 1 处**：:111–113
  `(() => { const b = document.querySelector('[data-testid="wb-back"]'); return b ? b.disabled : null })()`
  ⇒ **已是 null-safe**（元素缺失 ⇒ `null` ⇒ :114 判红，**不崩**）；期望值仍是 `=== true`，未放宽。
- 全文无其它 `.disabled`、无 `wb-back` 的裸解引用；`click()` / `exists()` / `text()` 助手（:60–64）自身也全是 null-safe（缺元素 ⇒ `false` / `null`）。
- C41 的崩溃签名 `TypeError: Cannot read properties of null (reading 'disabled')` 指向**旧版** :88 的裸解引用；**C42 链的 R-01 加固段（:69–88 + :110–114）已经把它封死**。
- ⇒ **R-01 的真实缺口不是「闸门没写」，而是「这条 fail-closed 分支从未被真实触发过」（计划 §1.1 的判断，本环逐行复核为真）**：闸门代码在（:79–88），null 解引用已封（:111–113），但**没有任何一次执行证据证明闸门触发时进程能干净退出**。

### 2.4 沙箱实例生命周期（起 / 等 / 停）

| 时刻 | 行 | 动作 |
|---|---|---|
| 起跑 | 53 | `resetTempDir(USER_DATA)`（删旧隔离 profile；删不掉 ⇒ `killElectronByUserDataDir` 后再删；**只碰自己的隔离目录**） |
| 起跑 | 54 | `inst = launchInstance()`（内部先 `stopSandboxPort(9234)` 清同端口残留，再起 Electron ⇒ **实例自带 pid**） |
| 起跑 | 55–58 | `waitForCdpTarget(9234, 'out/renderer/index.html')`（上限 40 s）→ `connect(ws)` → `sleep(1200)` |
| 正常收尾 | 152–155 | `ws.close()` → `stopSandboxInstance(inst.pid)`（`taskkill /F /T /PID` 杀整棵进程树）→ 打印 SUMMARY → `process.exit(fail?1:0)` |
| **fail-closed 分支** | 83–86 | `ws.close()` → `stopSandboxInstance(inst.pid)` → 打印 SUMMARY → `process.exit(1)` |
| 异常兜底 | 156–159 | `console.error('e2e 崩溃：' + e.stack)` → `if (inst) stopSandboxInstance(inst.pid)` → `process.exit(1)` |

**沙箱实例生命周期结论**：三条退出路径**都**调 `stopSandboxInstance` ⇒ 不留残留实例的设计已就位；**缺的是「闸门真的走了一遍」的实测证据**（本链要补的正是这条）。
**已知边界（如实登记）**：fail-closed 分支只 `taskkill` 不等端口释放（没有 `waitPortReleased`）；下一轮由 `launchSandboxInstance → stopSandboxPort(9234)` 兜底 ⇒ 不构成跨轮污染，但**单轮内**端口释放时刻需实测确认（判据 A5）。

### 2.5 就绪闸门 :79–88 逐字解读（注入点定位）

```
79  const uiReady = await waitFor(`!!document.querySelector('[data-testid="act-desktop"]')`, 100)
80  if (!uiReady) {
81    // fail-closed：外壳没就绪 ⇒ 记一条确定性红并停止后续断言（不产生误导性连锁红）
82    check('工作台外壳已就绪（act-desktop 存在）', false, '15 s 内未出现 act-desktop')
83    try { ws.close() } catch { /* noop */ }
84    stopSandboxInstance(inst.pid)
85    console.log(`[*] SUMMARY ${pass} PASS / ${fail} FAIL`)
86    process.exit(1)
87  }
88  check('工作台外壳已就绪（act-desktop 存在）', true)
```

- `waitFor` = **:66 的局部轮询版**：`(expr, tries)` ⇒ 每 150 ms 求值一次 `expr`，**必须严格等于 `true`** 才算命中 ⇒ 最多 100 次 ≈ 15 s。
- 闸门语义：**外壳未就绪 ⇒ 记 1 条红 + 立即停后续断言 + 干净退出（退出码 1）** ⇒ 「不产生误导性连锁红」的设计意图已写在注释里。
- **注入点就在 :79**：只要让这次求值**必然不为 true**，闸门就会走 :80–87 的 fail-closed 分支 ⇒ 得到「恰 1 条确定性红 + 正常清理退出」。
- **不需要改产品码**：`act-desktop` 缺席这件事**不需要真的发生**，只需让**闸门的就绪查询**在注入模式下必然落空（等价于「就绪门判据被替换为一个永不命中的判据」）。

---

## 3. 取证 B：故障注入方案（候选评估 → 定稿）

### 3.1 候选评估

| 候选 | 做法 | 结论 |
|---|---|---|
| C-1 | 改产品码让 `act-desktop` 不渲染 | ❌ 违反红线 1（零产品码改动），且是「造缺陷」不是「验防线」 |
| C-2 | 注入模式下把就绪查询换成**必然不存在的 testid** | ✅ **选定**：闸门走真实 fail-closed 分支，产品码零改动 |
| C-3 | 注入模式下缩短等待轮数 | ✅ **并入 C-2**（避免注入轮白等 15 s；只改 tries，不改语义） |
| C-4 | 注入模式下跳过外壳挂载等待（不连 CDP / 不起实例） | ❌ 不成立：不起实例 ⇒ 到不了 :79 ⇒ **证不到 fail-closed 分支**；且「无残留实例」这条判据将无对象可查 |
| C-5 | 注入模式下跳过 `act-desktop` 的**后续**断言 | ❌ 现有 fail-closed 分支本身就是「不再跑后续断言」，无需重复实现 |

### 3.2 选定方案（环 2 的实现草案 · 本环只定稿不落码）

**门控**：环境变量 `ECCLAW_PH100_INJECT_UI_NOT_READY=1`（**默认关闭**：不设 ⇒ 逐字等价于现状）。

**守门（保证「注入红不落进 gui-summary」）**：跑批器 `tools/run-gui-suites.cjs:992-998` 给每个子套件铺 `baseEnv = { ...process.env, ECCLAW_SANDBOX: '1', … }` ⇒ **操作者在 shell 里 export 的注入变量会被跑批器继承并传给套件**。因此注入模式必须能被识别出「我正被跑批器托管」：
> **注入生效条件 = 注入变量为 `1` 且 `ECCLAW_SANDBOX !== '1'`**。
> 跑批器托管 ⇒ `ECCLAW_SANDBOX` 恒为 `'1'` ⇒ 注入**不生效**，套件走正常路径 ⇒ 注入红**永远不可能**出现在 `gui-summary.txt` 里。
> 反之（注入变量已设但被守门拦下）⇒ 打印一行 `!!` 告警（**不带 `[*]` 标记 ⇒ 跑批器不计数**）并按正常模式继续。

**代码骨架（环 2 落地；本环不落码）**：

```js
// C45 · R-01 故障注入（环境变量门控 · 默认关闭 · 零产品码 · 既有断言不删不放宽）
const INJECT_ENV = 'ECCLAW_PH100_INJECT_UI_NOT_READY'
const injectRequested = String(process.env[INJECT_ENV] || '').trim() === '1'
// 跑批器托管时（run-gui-suites.cjs:994 恒设 ECCLAW_SANDBOX=1）⇒ 注入不生效
// ⇒ 注入红永远不落进 gui-summary.txt（红线 3）
const injectActive = injectRequested && String(process.env.ECCLAW_SANDBOX || '').trim() !== '1'
```

```js
  // :79 原位替换（默认路径逐字等价：同一表达式、同一 tries=100）
  const uiReadyExpr = injectActive
    ? `!!document.querySelector('[data-testid="__c45_inject_act_desktop_absent__"]')`
    : `!!document.querySelector('[data-testid="act-desktop"]')`
  const uiReadyTries = injectActive ? 2 : 100
  const uiReady = await waitFor(uiReadyExpr, uiReadyTries)
  if (!uiReady) {
    check('工作台外壳已就绪（act-desktop 存在）', false,
      injectActive ? '故障注入模式：act-desktop 强制缺席' : '15 s 内未出现 act-desktop')
    …（:83–86 逐字不动）
  }
```

**不变式（逐条可核）**：
- 默认路径的表达式串与 `tries` 与现状**逐字相同**（`'!!document.querySelector(\'[data-testid="act-desktop"]\')'` / `100`）⇒ 正常模式行为零差异；
- **不新增任何 `check()`** ⇒ 正常模式仍是 PASS 21 / FAIL 0（计数口径不变 ⇒ `gui-summary` 行、差分器、L1 基线均不受影响）；
- 注入模式下 `[*] FAIL` 恰好 1 条（复用 :82 那条 fail-closed 断言，**不新增**）⇒ 「恰 1 红」成立；
- 注入模式下的 detail 文案与正常模式不同（仅注入模式生效）⇒ 正常模式的 `15 s 内未出现 act-desktop` 文案逐字保留；
- 零新增依赖（只用 `process.env`）/ 零产品码改动 / 既有断言一条不删不放宽（`backDisabled === true` 仍是 `=== true` 才算过）。

### 3.3 红线逐条核对（环 2 实施前）

| 红线 | 本方案是否满足 | 依据 |
|---|---|---|
| 1 零产品码改动 | ✅ | 只改 `tools/suites/phase100-e2e.cjs`；`electron/` `src/` 一律不动 |
| 2 既有断言只增不改 | ✅ | 不删、不放宽、不改期望值；**且不新增 `check()`** |
| 3 注入默认关闭 + 注入红不落 gui-summary | ✅ | env 门控 + `ECCLAW_SANDBOX` 守门（§3.2）；环 3 实跑证明 |
| 4 零新增依赖 | ✅ | 只用 `process.env`；不改 `package.json` |
| 5 链内零 git 写 | ✅ | 本环未做任何 git 写（仅 `git status` 只读 + `sha256sum`） |
| 6 不改写 C43/C44 归档件 | ✅ | 归档件清单本环只读；sha256 已记（§5） |
| 7 产物命名 `stage-N-c45-inventory.md` | ✅ | 见 §8 的命名冲突裁决 |
| 8 不跑安装器 | ✅ | 本环未碰 `install-relay.ps1` |
| 9 MCP 恒 27 · 9223 全程不碰 | ✅ | 本环未起任何实例、未连任何 CDP 端口 |
| 10 链在跑期间不切宿主模型 | ✅ | 模型 MiniMax-M3.1-Flash 全程未变 |

---

## 4. 验收判据表（环 3 逐条取证 · 目标文件 `docs/relay/stage-3-c45-inventory.md`）

### 4.1 注入模式（直接单跑，**不带** `ECCLAW_SANDBOX`）

命令：`ECCLAW_PH100_INJECT_UI_NOT_READY=1 node tools/suites/phase100-e2e.cjs`

| 判据 | 期望 | 取证方式 |
|---|---|---|
| A1 | stdout 恰 **1** 条 `[*] FAIL`、**0** 条 `[*] PASS`、**0** 条 `[*] SKIP` | 计数脚本逐行统计三种标记 |
| A2 | 末行恰为 `[*] SUMMARY 0 PASS / 1 FAIL` | 逐字比对 |
| A3 | 退出码 = **1** | `$?` / RC |
| A4 | stderr **无** `TypeError`、**无** `UnhandledPromiseRejection`、**无** `e2e 崩溃：` | 全文 grep 三串 |
| A5 | 无残留沙箱实例：9234 **无 LISTENING**；无 `electron.exe` 命令行含 `ph100-userdata` 或 `--remote-debugging-port=9234` | TCP 探针 + 进程命令行扫描 |
| A6 | **未写** `gui-summary.txt`（跑前记 mtime+sha256，跑后逐字不变） | 跑批器只写 summary；直跑套件不写 ⇒ 以文件指纹证明 |
| A7 | 注入轮时长 < 正常轮的 15 s 等待（tries=2 ⇒ 闸门 ~0.3 s 返回） | 计时 |
| A8 | 红文案含「故障注入模式」标记（可与真实未就绪区分） | stdout 逐字 |

### 4.2 正常模式（不带注入变量）

| 判据 | 期望 | 取证方式 |
|---|---|---|
| B1 | `PASS 21 / FAIL 0 / SKIP 0`，退出码 = 0 | 计数 + RC |
| B2 | 与 C43 基线 `phase100-e2e.cjs: PASS=21 FAIL=0 SKIP=0`（`docs/relay/l1-baseline-c43.md:57`）逐字同数 | 对拍 |
| B3 | 21 条断言名逐条与本产物 §2.2 一致（一条不删不放宽） | 逐行清单对拍 |

### 4.3 守门（跑批器托管 ⇒ 注入不生效）

| 判据 | 期望 | 取证方式 |
|---|---|---|
| C1 | `ECCLAW_PH100_INJECT_UI_NOT_READY=1 node tools/run-gui-suites.cjs phase100` ⇒ summary 行仍 `phase100-e2e.cjs: PASS=21 FAIL=0 SKIP=0`（**零红**） | 读本轮 `gui-summary.txt` |
| C2 | 该轮跑批器退出码 = 0（`bad=0`） | RC |
| C3 | 套件日志里出现 `!!` 守门告警且**不带** `[*]` 标记（守门确实触发，而不是注入变量没传下去） | 日志逐行 |

### 4.4 门禁全表（11 项 · 环 3 串行复跑 · 计数**不得变**）

| 门禁 | 基线 |
|---|---|
| capture `.ps1` | 215 / 0 |
| capture `.cjs` | 231 / 0 |
| fixture-guard | 52 / 0 |
| GUI 自测 | 162 / 0 |
| regress-diff | 185 / 0 |
| chain-guard | 46 / 46 |
| wiring-check | `action=ok checks=12` |
| typecheck | RC 0 |
| build | RC 0 |
| MCP | 恒 27 |
| 9223 监听 | 0 |
| doctor | `ok findings=0` |

**受影响面预判（环 2 实施前）**：
- `capture .ps1 215/0` · `capture .cjs 231/0`：这两个自测普查的是「首参是**字符串字面量** powershell/pwsh 的调用点」（`tools/relay-capture-encoding-selftest.cjs:24`）⇒ 本次注入代码**不引入任何 PS 调用** ⇒ 计数**应不变**（环 3 实测确认；变了必须写明来源）。
- `GUI 自测 162/0`（`tools/run-gui-suites-selftest.cjs`）：断言的是跑批器的纯函数与口径 ⇒ **不受**套件文件改动影响。
- `regress-diff 185/0`：差分器只解析 `gui-summary.txt` 的 `^(\S+): PASS=` 形态行 ⇒ 注入轮**不产 summary**、正常轮 summary 逐字不变 ⇒ **应不变**。
- `chain-guard 46/46`：自测不变；但 `writeset` 子命令依赖台账里各阶段的 `write_set` ⇒ 台账必须按 §5 逐阶段登记写集（否则 writeset 判红）。
- `typecheck` / `build` / `MCP 27` / `9223 监听 0`：零 TS 改动 ⇒ 不受影响。
- `doctor ok findings=0`：取决于台账形状（见 §7）。

---

## 5. 写集清单 + 备份清单

### 5.1 逐阶段写集（台账 `stages[].write_set` 必须逐字登记 · chain-guard `writeset` 逐环核验）

| 阶段 | 写集 |
|---|---|
| 1（本环） | `docs/relay/stage-1-c45-inventory.md` · `docs/relay/c45-stage1-append.json` · `docs/relay/c45-stage1-done.json` · `docs/relay/c45-baseline-untracked.txt` · `docs/relay/next-relay-prompt.txt` |
| 2 | `tools/suites/phase100-e2e.cjs` · `docs/relay/stage-2-c45-inventory.md` · `docs/relay/c45-stage2-append.json` · `docs/relay/c45-stage2-done.json` · `docs/relay/next-relay-prompt.txt` |
| 3 | `docs/relay/stage-3-c45-inventory.md` · `docs/relay/c45-stage3-append.json` · `docs/relay/c45-stage3-done.json` · `docs/relay/next-relay-prompt.txt` |
| 4 | `README.md` · `task.md` · `docs/relay/stage-4-c45-inventory.md` · `docs/relay/c45-stage4-append.json` · `docs/relay/c45-stage4-done.json` · `docs/relay/next-relay-prompt.txt` |

台账文件 `docs/relay.json` 与计划文档 `docs/plan-relay-next41.md` 由 chain-guard **自动豁免**（`relay-chain-guard.cjs:345`）。
**开工前既有的未跟踪文件**（非本链产出）登记在 `docs/relay/c45-baseline-untracked.txt`，作为 `--baseline-manifest` 豁免用，避免它们被判成越界写入。

### 5.2 备份清单（逐文件 sha256 · 备份落 `C:/Temp/ecclaw-verify/c45-backup/`，**只增不删**）

| 文件 | 用途 | sha256（2026-12-14 20:1x 实测） |
|---|---|---|
| `tools/suites/phase100-e2e.cjs` | 环 2 唯一要改的文件 | `57ae187c84ff107d4b931eb6afe0e0c27a8dc8513714d5a228fc9ffde05a7e45` |
| `README.md` | 环 4 落 §5.194 + §8 | `ca0f4c8af3787fd8fdde154ccf5723671592da511ceb8eb9b04f1e7bd09fa665` |
| `task.md` | 环 4 落第一百八十八阶段 | `d33a299036495142afafd5280b34e8beceecaa497bbcc04f8727ccf5c19cd1cb` |
| `docs/relay/next-relay-prompt.txt` | 每环刷新 | `637520dba1aa38d0ebd888d94fe7a6b87d6382fbcf511378ebbe0eedf71e8db4`（改前） |
| `docs/relay.json` | 台账（CAS 用，不备份） | `3431153049131440b912c30a573e378c686f4a5812f4236b041d52ff9eea20ce`（改前） |
| `tools/run-gui-suites.cjs` | **只读参照**（不在写集） | `6194f674b2733283e796b1e76898d0f440ed5cd5070cf15cdffd7c03a6852b1f` |

**备份纪律**：备份**只写** `C:/Temp/ecclaw-verify/c45-backup/`（全局铁律 C：临时产物落 `C:\Temp\`）；**禁止**在仓内留 `.bak`；**禁止**删除任何用户文件（全局铁律 A）。

---

## 6. 探针先行清单（环 2 动手前必须先跑 · 零仓内改动）

| 探针 | 内容 | 期望 | 不成立时的处置 |
|---|---|---|---|
| P1 | `grep -rn "act-desktop" src/ electron/` | 命中真实产品渲染点（证明默认路径的判据有意义） | 若产品里已无该 testid ⇒ 默认路径本身就是死的，须回头写 blocked |
| P2 | `grep -rn "__c45_inject_act_desktop_absent__" .`（排除本仓 docs） | **0 命中**（注入用判据必须永不存在） | 命中 ⇒ 换判据名 |
| P3 | 读 `tools/run-gui-suites.cjs:992-998` | `baseEnv = {...process.env, ECCLAW_SANDBOX:'1'}` ⇒ 注入变量会被继承 | 若 runner 不再铺 `ECCLAW_SANDBOX` ⇒ 守门判据失效，须换守门信号 |
| P4 | **临时副本**上验证注入分支：把 `phase100-e2e.cjs` 复制到 `C:/Temp/ecclaw-verify/c45-probe/phase100-inject-probe.cjs`，把两处 `require('../lib/…')` **改写为仓内绝对路径**（⇒ 副本仍用**真实** lib / 真实启动器 / 真实 Electron），再打上 §3.2 的注入草案 → 带注入变量单跑 | 恰 1 红 · 退出码 1 · stderr 无 TypeError · 无残留实例 | 不成立 ⇒ 回本环改方案，**不得**动真仓文件 |
| P5 | 同一副本**不带**注入变量单跑 | PASS 21 / FAIL 0 · 退出码 0 | 不成立 ⇒ 副本探针不可信（`require` 改写影响了行为），换探针载体 |
| P6 | 副本跑完后核对 9234 无 LISTENING、无 `ph100-userdata` 残留进程 | 0 / 0 | 有残留 ⇒ 记证，环 2 的实现须补收尾 |

**为什么探针放在 `C:/Temp` 副本而不是仓内**：套件的 `require('../lib/…')` 是相对路径，副本必须能被改写成绝对路径才能复用真实 lib；`tools/start-sandbox-electron.ps1` 以 `$PSScriptRoot/..` 定位仓根与 `node_modules/electron/dist/electron.exe` ⇒ **改写 require 指针**是唯一既不改仓、又能跑真 Electron 的探针载体（复制启动器会让它找不到 `electron.exe`）。

---

## 7. 台账与门禁的配合点（环 1 写，环 3/4 验）

1. `docs/relay.json` 现状：`status=running` · `current_stage=1` · `max_stages=4` · `stages=[]` · `sessions=[]` · `notes=[]` · `next_session_id=fd8744ac-…`（= 本环会话）⇒ **阶段条目尚不存在**，故本环先 `append_stage`（id=1，带 `write_set`/`artifact`/`session_id`/`model`），收尾再 `stage_done=1`（gate 的 `stage_done` 只按 `id` 解析 ⇒ 追加与关闭必须分两笔 patch）。
2. **doctor 口径**：`relay-ledger.ps1:463-482` 的「split session identity」规则要求 **当前阶段**的 `session_id` 与 `next_session_id` 一致 ⇒ 环 1 的追加条目必须写 `session_id=fd8744ac-…`（本环会话）；环 2 追加时写新的会话 id 并与当轮的 `next_session_id` 一致 ⇒ `doctor` 才能 `ok findings=0`。
3. `current_stage > max_stages` + 全部 stage done ⇒ `status=done`（完成信号，非故障，`relay-ledger.ps1:358-364` 的 `$chainTerminal` 口径）⇒ 环 4 的收官 patch 走「末环先 append_stage 语义 + stage_done 全 done + set_status=done + next_session_id 清空」。
4. `set_status=running` 被 gate 拒绝（人专属）⇒ 本链全程只读 `status`。

---

## 8. 产物命名冲突裁决（如实登记）

- 启动器渲染的 `RELAY_ARTIFACT=docs/relay/stage-1-inventory.md`（`start-relay.ps1:853` 规则 + 台账 `ledger_docs` 同值）。
- 但 **`docs/relay/stage-1-inventory.md` 已存在且是 C43 链的归档产物**（26 372 字节，2026-12-09 09:36），计划红线 6 明列 `docs/relay/stage-{1,2,3,4}-inventory.md` 为「**不得改写的 C43/C44 归档件**」，红线 7 明写「C45 一律 `stage-N-c45-inventory.md`（`stage-1-inventory.md` 已被 C43 占用）」。
- ⇒ **裁决：C45 产物一律 `docs/relay/stage-N-c45-inventory.md`**；本环落 `docs/relay/stage-1-c45-inventory.md`；**不覆盖** C43 的 `stage-1-inventory.md`。
- 台账 `ledger_docs_append` 登记 C45 的四个产物路径；下一环 prompt 的 `RELAY_ARTIFACT` 相应改为 `docs/relay/stage-2-c45-inventory.md`（模板要求改 `stage-2-inventory.md`，此处按红线 7 改到 `-c45-` 变体；**prompt 内其余任何字未动**）。
- 影响面核过：`tools/relay-wiring-check.cjs` **不校验** `RELAY_ARTIFACT` / `ledger_docs`（只校验 descriptor 的 `spawn_command`、渲染规则、prompt 内嵌命令、supervisor 超时语义 ⇒ `checks=12` 不受影响）。

---

## 9. 诚实声明

1. §2 的全部行号、断言条数、null-safe 结论、生命周期调用点、闸门逐字文本、基线数值，**均为 2026-12-14 本会话读仓实测**（读 `tools/suites/phase100-e2e.cjs` 全文 159 行、`tools/run-gui-suites.cjs` 全文、`tools/lib/launch-sandbox-instance.cjs` 全文、`tools/lib/cdp-client.cjs` 相关段、`tools/relay-chain-guard.cjs` 相关段、`tools/relay-ledger.ps1` 全文、`docs/relay/next-relay-prompt.txt` 与 `docs/relay/ledger-moved-2026-12-14-phase187c44chain.json` 的阶段条目形状、`docs/relay/l1-baseline-c43.md:57`）。
2. §3.2 的代码骨架是**草案**：本环**未落码、未跑过**；其行为断言全部落在 §4 的判据表里，由环 3 实测取证。
3. 本环**未跑任何门禁**（零代码改动 ⇒ 跑了也不构成证据）；门禁基线数值取自计划 §1.6（C44 环 4 实测口径）与 C43 基线文档。
4. 本环**未起任何 Electron 实例、未连任何 CDP 端口**（9223 与 9234 全程零触碰）；**未做任何 git 写**（只 `git status` 只读 + `sha256sum`）。
5. §4.3 的守门依赖「跑批器恒设 `ECCLAW_SANDBOX=1`」这一代码事实（P3 已核）；**尚未实跑** ⇒ 环 3 必须给出 C1/C2/C3 的实测证据，否则不得判绿。
6. §5.2 的 sha256 为本环实测；备份目录 `C:/Temp/ecclaw-verify/c45-backup/` **本环尚未创建**（环 2 动手前先建并落备份）。
7. 本环**未回答**「R-01 的真实触发是否会在别的族套件复现」——本链范围只限 phase100 一套（R-01 原文即指该套件的 UI 就绪闸门）。

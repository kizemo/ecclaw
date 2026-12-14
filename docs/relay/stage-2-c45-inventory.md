# C45 环 2 · 实施（注入模式落地 · R-01 UI-ready fail-closed 故障注入）

- 链：`relay-chain-20261214-200654` · 链标 `[1214-2006]` · 环：`relay-02of04` · 阶段 2 / 4
- 会话：`89c0419a-fb00-4ffe-ac90-616dc7890644` · 模型 MiniMax-M3.1-Flash
- 计划真源：`docs/plan-relay-next41.md`（§2 环 2 · §3 红线）· 台账真源 `docs/relay.json`
- 上游取证：`docs/relay/stage-1-c45-inventory.md`（环 1 注入方案定稿 + P1–P6 探针清单）
- 本环性质：**实施环** —— 唯一被改的既有仓内文件 = `tools/suites/phase100-e2e.cjs`；零产品码、零新增依赖、既有断言一条不删不放宽

---

## 1. 本环范围与边界

| 项 | 内容 |
|---|---|
| 交付 | ① 探针先行 P1–P6 实测（**含一次探针自纠**）② 注入模式落地到 `tools/suites/phase100-e2e.cjs` ③ 真文件注入模式实跑证据 ④ 不变量核对 ⑤ 产物 + 台账 patch + 下一环 prompt |
| 不做 | 不改产品码（`electron/` `src/` 一个字节未动）· 不改 `package.json` · 不跑门禁全表（属环 3）· 不做 git 写 · 不跑安装器 · 不改 C43/C44 归档件 · 不改门禁阈值与白名单 |
| 遗留 | 门禁全表 11 项计数复核、守门 C1–C3 实跑、gui-summary 未污染证明 ⇒ **环 3** |

---

## 2. 探针先行（环 1 §6 清单 P1–P6 · 全部实测）

> 纪律：探针全绿之前**不动真仓文件**。本环先在 `C:/Temp/ecclaw-verify/c45-probe/` 的**仓外副本**上证明机制，再改真文件。

| 探针 | 内容 | 实测结果 | 判定 |
|---|---|---|---|
| P1 | `act-desktop` 在产品里的真实渲染点 | **命中**：`src/App.tsx:542` `data-testid={`act-${item.key}`}`，按钮项 key = `desktop` ⇒ `act-desktop`；`src/App.tsx:554` 同族为 `act-settings` | ✅ 默认路径的判据有意义（不是死判据） |
| P2 | 注入判据 `__c45_inject_act_desktop_absent__` 是否可能命中 | **全仓 1 处命中**，且只在 `docs/relay/stage-1-c45-inventory.md`（文档文本）⇒ 代码与 DOM 中**永不出现** | ✅ 注入判据必然落空 |
| P3 | 跑批器是否恒设 `ECCLAW_SANDBOX=1` | **命中两处**：`tools/run-gui-suites.cjs:994`（`baseEnv`）与 `:1164`（夹具实例 env）；套件调用点 `:1082 / :1106 / :1173 / :1264 / :1280` 的 env 均由 `baseEnv` 派生 ⇒ `ECCLAW_SANDBOX=1` 必达子套件 | ✅ 守门判据成立（注入红不可能落进 gui-summary） |
| P4 | 仓外副本 + 注入变量单跑 | `[*] FAIL 工作台外壳已就绪（act-desktop 存在） · 故障注入模式：act-desktop 强制缺席` ／ `[*] SUMMARY 0 PASS / 1 FAIL` ／ **退出码 1** ／ 无 TypeError、无 `e2e 崩溃：`、无 `UnhandledPromiseRejection` | ✅ **恰 1 红 · 干净退出** |
| P5 | 同一副本**不带**注入变量单跑 | `[*] SUMMARY 21 PASS / 0 FAIL` ／ **退出码 0** ／ 21 条断言名逐条与环 1 §2.2 一致 | ✅ 默认路径逐字不变 |
| P6 | 副本跑完后的残留 | 9234 端口 `Get-NetTCPConnection -State Listen` **空**；`electron.exe` 命令行含 `ph100-userdata` / `--remote-debugging-port=9234` 的进程 **空** | ✅ 无残留沙箱实例 |

### 2.1 探针自纠（如实登记 · 一次）

- **首次 P5 失败**：手工转写的副本在 `tabs()` 那行少了一个右括号（`(await window.ecclaw.host.tabs())()` 被抄成 `(await window.ecclaw.host.tabs())()` 的错位形态）⇒ 副本**不是忠实副本**，`tabs()` 返回非数组 ⇒ `list.find is not a function` 崩溃、`n=undefined`。**这是转写错误，不是注入设计缺陷。**
- **判别证据**：同一时刻**未改动的真仓套件**直跑得 `[*] SUMMARY 21 PASS / 0 FAIL` ⇒ 环境与产品无问题，问题只在校验载体。
- **处置**：弃用手抄副本，改用 `C:/Temp/ecclaw-verify/c45-probe/make-probe.cjs` **从真仓文件机械派生**（`readFileSync` → 两处 require 指针改仓内绝对路径 → 三处锚点替换 → `writeFileSync`），锚点缺失即抛错 ⇒ 不可能再转写失真。EOL 自动跟随源文件（实测 LF）。
- **教训入账**：**探针副本必须机械派生，不得手抄**；手抄副本的失败**不能**用来否定或肯定设计。

---

## 3. 实施（唯一改动的仓内既有文件）

文件：`tools/suites/phase100-e2e.cjs`
sha256 改前 `57ae187c84ff107d4b931eb6afe0e0c27a8dc8513714d5a228fc9ffde05a7e45`（与环 1 §5.2 记录一致 ⇒ 环 1 之后本文件未被他人动过）
sha256 改后 `8a61cb2fb0367cb33269d04181e156984737132a2fd568084488a657959f4190`
行数 159 → 180（净 +21 行：注入块 12 行 + 就绪门 3 行 + detail 2 行 + 注释块 11 行 − 折行 −3）

### 3.1 改动逐字（`diff` 备份 → 真文件，唯一两处 hunk）

**hunk 1（:79 → :79-99）**：就绪门替换为「注入开关 + 表达式/轮数选择」

```js
  /* ---------- C45 · R-01 故障注入（环境变量门控 · 默认关闭 · 零产品码） ----------
   *
   * 目的：让上面这条 UI 就绪门的 **fail-closed 分支被真实触发一次**，
   *       证明「act-desktop 不出现 ⇒ 恰 1 条确定性红 + 正常清理退出（不崩 null.disabled）」
   *       这条防线真的有效，而不是「写在代码里但从未跑过」。
   * 门控：ECCLAW_PH100_INJECT_UI_NOT_READY=1 才生效；**默认关闭** ⇒ 不设变量时行为与现状逐字等价。
   * 守门：跑批器 tools/run-gui-suites.cjs 给每个子套件铺 ECCLAW_SANDBOX=1
   *       ⇒ 被跑批托管时注入**不生效** ⇒ 注入红永远不会落进 gui-summary.txt / L1 基线。
   */
  const INJECT_ENV = 'ECCLAW_PH100_INJECT_UI_NOT_READY'
  const injectRequested = String(process.env[INJECT_ENV] || '').trim() === '1'
  const injectActive =
    injectRequested && String(process.env.ECCLAW_SANDBOX || '').trim() !== '1'
  if (injectRequested && !injectActive) {
    console.log('!! 故障注入被守门拦下（跑批托管 ECCLAW_SANDBOX=1）⇒ 按正常模式执行')
  }
  const uiReadyExpr = injectActive
    ? `!!document.querySelector('[data-testid="__c45_inject_act_desktop_absent__"]')`
    : `!!document.querySelector('[data-testid="act-desktop"]')`
  const uiReadyTries = injectActive ? 2 : 100
  const uiReady = await waitFor(uiReadyExpr, uiReadyTries)
```

**hunk 2（:82 → :102-103）**：fail-closed 分支的 detail 文案（**断言名一字未改**）

```js
    check('工作台外壳已就绪（act-desktop 存在）', false,
      injectActive ? '故障注入模式：act-desktop 强制缺席' : '15 s 内未出现 act-desktop')
```

### 3.2 「探针过的代码 = 仓内代码」的字节级证明

`diff tools/suites/phase100-e2e.cjs C:/Temp/ecclaw-verify/c45-probe/phase100-inject-probe.cjs` ⇒ **只有两行 require 指针不同**（副本用仓内绝对路径，因为副本不在 `tools/suites/` 下）⇒ **注入块与就绪门在副本与真文件里逐字相同** ⇒ P4/P5 的实测结论可直接外推到真文件。

### 3.3 不变量逐条核对

| 不变量 | 结论 | 依据 |
|---|---|---|
| 默认关闭 | ✅ | `injectActive` 需 `injectRequested && ECCLAW_SANDBOX !== '1'`；不设变量 ⇒ 两项皆假 |
| 不设变量时行为逐字不变 | ✅ | 默认分支表达式串与 `tries=100` 与改前**逐字相同**；P5 实测 21/0 |
| 既有断言一条不删不放宽 | ✅ | `check()` 调用数 **仍为 21**（diff 无新增 `check(`）；`backDisabled === true` 仍是 `=== true`；断言名一字未改 |
| 注入恰 1 红 | ✅ | 复用 :82 那条既有断言（**不新增** `check()`）⇒ FAIL 恒为 1；P4 实测 `0 PASS / 1 FAIL` |
| 零产品码改动 | ✅ | 只改 `tools/suites/phase100-e2e.cjs`；`electron/` `src/` 未动 |
| 零新增依赖 | ✅ | 只用 `process.env` / `console.log` / `String.trim`；`package.json` 未动 |
| 注入红不落 gui-summary | ✅（设计侧已证，运行侧待环 3） | 守门 = 跑批器恒设 `ECCLAW_SANDBOX=1`（P3 实测两处）；被拦时打印 `!!` 告警（**不带 `[*]` 标记** ⇒ 跑批器 `countMarks` 不计数） |
| 不崩 `null.disabled` | ✅ | 注入路径在就绪门即 fail-closed 退出，**根本走不到** :111–113；且 :111–113 自 C42 起已是 null-safe |
| 退出码可解释 | ✅ | 注入模式 ⇒ `process.exit(1)`（与 fail-closed 分支既有语义一致）；正常模式 ⇒ `exit(fail ? 1 : 0)` |

---

## 4. 本环实测证据（真文件）

| 轮次 | 命令 | 结果 |
|---|---|---|
| 注入模式（**真仓文件**） | `ECCLAW_PH100_INJECT_UI_NOT_READY=1 node tools/suites/phase100-e2e.cjs` | `[*] FAIL 工作台外壳已就绪（act-desktop 存在） · 故障注入模式：act-desktop 强制缺席` ／ `[*] SUMMARY 0 PASS / 1 FAIL` ／ **退出码 1** ／ stderr 无 TypeError、无 `e2e 崩溃：` |
| 残留检查（注入后） | `Get-NetTCPConnection -LocalPort 9234 -State Listen` ／ `Get-CimInstance Win32_Process -Filter "Name='electron.exe'"` 扫 `ph100-userdata` 与 `remote-debugging-port=9234` | 两项**均空** ⇒ 无残留沙箱实例、无残留监听 |
| 正常模式（**改动前的真仓文件**，作对照） | `node tools/suites/phase100-e2e.cjs`（改前运行） | `[*] SUMMARY 21 PASS / 0 FAIL` ／ 退出码 0 |
| 正常模式（**探针副本**，含注入块） | `node C:/Temp/ecclaw-verify/c45-probe/phase100-inject-probe.cjs` | `[*] SUMMARY 21 PASS / 0 FAIL` ／ 退出码 0 ⇒ 注入块不扰动默认路径 |
| 语法 | `node --check tools/suites/phase100-e2e.cjs` | 无输出 = 通过 |

> **未在本环跑的**：改后真文件的**正常模式**直跑、门禁全表 11 项、跑批器托管下的守门 C1–C3、gui-summary 未污染证明 ⇒ 全部属**环 3** 的验收面，本环如实标「未跑」。

---

## 5. 写集 / 备份 / 产物

- **本环写集**（台账 `stages[1].write_set` 逐字登记）：`tools/suites/phase100-e2e.cjs` · `docs/relay/stage-2-c45-inventory.md` · `docs/relay/c45-stage2-append.json` · `docs/relay/c45-stage2-done.json` · `docs/relay/next-relay-prompt.txt`。
- **备份**：`C:/Temp/ecclaw-verify/c45-backup/phase100-e2e.cjs`（改前原件，只增不删）；**仓内不留任何 `.bak`**。
- **仓外临时产物**（全局铁律 C，全部落 `C:\Temp\`）：`c45-backup/`（备份）· `c45-probe/`（探针副本 + `make-probe.cjs`）。
- **产物**：本文件 `docs/relay/stage-2-c45-inventory.md`。

---

## 6. 红线逐条核对（计划 §3）

| 红线 | 结论 | 依据 |
|---|---|---|
| 1 零产品码改动 | ✅ | 唯一改动文件在 `tools/`；`electron/` `src/` 未动 |
| 2 既有断言只增不改 | ✅ | `check()` 数仍 21；断言名与判据未改；`disabled === true` 仍 `=== true` |
| 3 注入默认关闭 + 注入红不落 gui-summary | ✅ 设计侧已证 / ⏳ 运行侧待环 3 | 守门 P3 实测；环 3 须给 C1–C3 实跑证据 |
| 4 零新增依赖 | ✅ | `package.json` 未动；只用 `process.env` |
| 5 链内零 git 写 | ✅ | 本环只做 `git status`（只读）+ `sha256sum` + `diff`；无 commit/push/stash/checkout |
| 6 不改写 C43/C44 归档件 | ✅ | 归档件未碰；C45 产物仍用 `stage-N-c45-inventory.md` 命名 |
| 7 产物命名 | ✅ | 本文件 = `stage-2-c45-inventory.md`（未覆盖 C43 的 `stage-1-inventory.md`） |
| 8 不跑安装器 | ✅ | 未碰 `install-relay.ps1` |
| 9 MCP 恒 27 · 9223 全程不碰 | ✅ | 本环只用 **9234**（套件自带端口）；9223 未连未杀；MCP 未动 |
| 10 链在跑期间不切宿主模型 | ✅ | 模型 MiniMax-M3.1-Flash 全程未变 |

---

## 7. 留给环 3 的必做清单

1. 注入模式实跑（**改后真文件**）：恰 1 红 · `SUMMARY 0 PASS / 1 FAIL` · 退出码 1 · stderr 无 TypeError/未捕获异常 · 无残留实例 · gui-summary 未被写入。
2. 正常模式实跑（改后真文件）：仍 `PASS 21 / FAIL 0`。
3. 守门 C1–C3：`ECCLAW_PH100_INJECT_UI_NOT_READY=1` 下跑 `tools/run-gui-suites.cjs phase100` ⇒ summary 行仍 21/0/0、退出码 0、套件日志出现**不带 `[*]` 标记**的 `!!` 守门告警。
4. 门禁全表 11 项串行复跑，计数**不得变**（capture ps1 215/0 · cjs 231/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `action=ok checks=12` · typecheck RC0 · build RC0 · MCP 27 · 9223 监听 0 · doctor `ok findings=0`）。
5. 全量 L1：非必需（只改套件侧，受影响族 = phase100）；跑了才写跑了。

---

## 8. 诚实声明

1. §2 的 P1–P6 全部结论、§3 的两处 diff、§4 的全部运行结果，**均为 2026-12-14 本会话终端实测**；引用的行号（`src/App.tsx:542` / `:554`、`tools/run-gui-suites.cjs:994` / `:1164` / `:1082` / `:1106` / `:1173` / `:1264` / `:1280`）取自本会话的 grep / Read 输出。
2. §2.1 的探针失败**已如实登记**：它是我手抄副本的转写错误，**不是**注入设计的失败；该失败不构成对设计的任何否定，也不构成对设计的任何肯定 —— 判定依据是**机械派生副本**上的 P4/P5/P6。
3. §4 中「正常模式」的两次实跑**都不是改后真文件**：一次是改前的真文件（21/0），一次是含注入块的仓外副本（21/0）。**改后真文件的正常模式尚未实跑**，环 3 必须补上（B1）。
4. 本环**未跑任何门禁**（唯一改动是套件文件，typecheck/build 不受影响但未实测；capture/fixture-guard/GUI 自测/regress-diff/chain-guard/wiring-check/MCP/doctor 计数一律**未复跑**）⇒ 门禁绿否由环 3 判定。
5. 本环**未跑全量 L1**；C43 基线（110 套 / 3418 PASS / 0 FAIL / 5 SKIP，sha `b37f0cef`）仍为有效基线。
6. 本环**未做任何 git 写**（只读 `git status` + `sha256sum` + `diff`）。
7. 「注入红不落 gui-summary」目前是**设计侧已证 + 守门代码已核**，**运行侧未实跑** ⇒ 环 3 未给出 C1–C3 证据前不得判绿。

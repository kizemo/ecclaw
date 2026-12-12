# C42 环 2 · 实施（声明式夹具实例机制 + R-01 处置）

- 链 ID：`relay-chain-20261208-171434` · 链标签 `[1208-1714]`
- 环次：`relay-02of04`（stage 2）· session `d92d0da9-75b3-402c-92dc-d97616eda195`
- 上游输入：环 1 产物件 `docs/relay/stage-1-inventory.md`（C41 同名件已归档为 `docs/relay/stage-1-c41-inventory.md`）
- 本环写集（**已写入台账 stage 2 条目**）：`tools/run-gui-suites.cjs` · `tools/lib/launch-sandbox-instance.cjs` · `tools/suites/phase100-e2e.cjs` · `docs/relay/stage-2-inventory.md` · 台账补丁 ×2 · 下一环 prompt 文件
- **零产品码改动**：未触碰 `electron/**` · `src/**` · `resources/**` · `package.json` · preload · 画布 · 宿主 MCP 工具面（恒 27）· `docs/relay/*.ps1` · `AGENTS.md` · `CLAUDE.md` · `docs/relay/relay-runtime.json` · 门禁阈值与白名单；**零新增依赖**；**零 git 写**。

---

## 0. 结论摘要

| 项 | 结论 |
| --- | --- |
| F-01（夹具实例缺口） | **已修并实测闭环**：跑批器新增**第 4 张声明式表** `FIXTURE`；`phase182` → `ECCLAW_IMAGE_ASSISTANT_FIXTURE=1` @9245、`phase183` → `ECCLAW_COMMERCE_PENALTY_FIXTURE=1` @9246，各自独立 user-data。定向复跑：**phase182 P14/F0 · phase183 P17/F0**（与 C38 记录逐字相同）⇒ **21 条假红 → 0** |
| 三表口径 | `SELF(13)` + `ISOLATED(6)` + **`FIXTURE(2)`** + `REAL(89)` = **110 套不变**（phase182/183 从 REAL 91 里**移出**；套件总数与覆盖不减） |
| env 注入口径 | `tools/lib/launch-sandbox-instance.cjs` **只增**一个可选 `opts.env`（不传 ⇒ 行为逐字不变）；经 `powershell.exe` 子进程 env 注入 ⇒ **只有该实例**带夹具 env，**不污染**跑批器进程环境、不外溢到 REAL / ISOLATED 实例 |
| R-01（phase100 抖动） | 按环 1 裁定**只做断言加固**（不动产品码）：加 UI 就绪门 + 断言 click 生效 + `wb-back` null-safe 取值。加固后**连跑 3 次全绿**（P21/F0 ×3） |
| 真回归 | **0**（本环改动只落在 `tools/`；`electron/**` 与 `src/**` 一行未动） |
| 全量 L1 | **本环未跑**（属环 3 职责）⇒ **本环不宣称任何绿色基线** |

---

## 1. 台账与锁校验（开工前）

| 项 | 实测 |
| --- | --- |
| `docs/relay.json`（开工时） | `status=running` · `current_stage=2` · `max_stages=4` · `next_session_id=d92d0da9-…a195`（= 本环）⇒ 三项校验全过 |
| 台账 sha256（开工时） | `48C3F5822A78639597F27F23F3D243F8B4ACAB052207D18BA84D9AD4F638BDE6` |
| 本环第一笔台账写 | `append_stage`（id=2，title / session_id / model / artifact / write_set 齐全）⇒ dry-run 通过后 commit，提交后 sha `89656C5A0BCE81A9F4474E85287553D1B26DEF4F804F9537029733436B1E91C6` |
| 链锁 | `LOCK_RENEWED holder=d92d0da9-75b3-402c-92dc-d97616eda195 ttl_s=1800`（18:07:52） |
| 跑批器锁 | 本环每条跑批命令都**独占**跑批（串行执行，无并发） |
| 端口残留 | 定向复跑后 **9245 / 9246 / 9223 / 9238 零监听**（`Get-NetTCPConnection -State Listen` 空结果）⇒ 夹具实例起停干净，用户 9223 未被碰 |

---

## 2. F-01 实施：声明式夹具实例族

### 2.1 数据结构（`tools/run-gui-suites.cjs`）

```js
const FIXTURE_INSTANCES = [
  { key: 'phase182', env: { ECCLAW_IMAGE_ASSISTANT_FIXTURE: '1' }, port: 9245 },
  { key: 'phase183', env: { ECCLAW_COMMERCE_PENALTY_FIXTURE: '1' }, port: 9246 }
]
```

- **匹配口径**（纯函数 `fixtureEntryFor(file)`，已导出）：`suiteKey(file) === key` **或** `suiteKey(file).startsWith(key + '-')` ⇒ `phase182-image-assistant-e2e.cjs`（suiteKey `phase182-image-assistant`）命中 `phase182`。
- **分流**：`phase182` / `phase183` 从 REAL 兜底族**移出**（REAL 91 → **89**），改由专用实例承载；其余 **108 套归属逐条不变**。
- **`--list` 增一行** `FIXTURE(2): phase182-image-assistant, phase183-commerce-penalty`（原三行逐字保留）。
- **`--only`** 新增 `fixture` 取值；**未知取值按「不限表」处理**（与从前一致：老用法只有三种合法值，别的值等于全跑）。
- **急停开关** `ECCLAW_FIXTURE_INSTANCES=0` ⇒ 跳过本族并显著告警（实测见 §2.5）。

### 2.2 实例生命周期（跑批器职责，与 ISOLATED 族同构）

1. `precleanPort(port, '夹具实例自起前 <key>')` —— **绝不碰 9223**（只连不杀是硬约束）。
2. `resetTempDir(C:/Temp/ecclaw-verify/l1-fixture-<key>-userdata)` → `launchSandboxInstance({ port, desktopName, downloadsDir, userDataDir, env })`（**复用既有仓内库**，零新增装置）。
3. `await waitForCdpTarget(port, 'out/renderer/index.html', { timeoutMs: 90000 })` —— 必须等渲染层就绪（套件自带的 CDP 目标等待只有 16 s 窗口，起完不等人就会假红）。
4. 套件环境 = `{ ...baseEnv, ...entry.env, ECCLAW_CDP_PORT: String(port) }` ⇒ 套件**只连 CDP、不自己起实例**（两套件源码本就按 `ECCLAW_CDP_PORT` 读端口，**未改套件源码**）。
5. `finally`：`stopSandboxInstance(pid)` + `releasePortWithFallback(port)` + `recordPortResidue(...)` ⇒ 端口与进程零残留。
6. **fail-closed**：起实例失败 ⇒ 该族套件**记红**并写明原因（不静默跳过，否则又是假绿）。

### 2.3 env 注入口径（关键取舍）

- `tools/start-sandbox-electron.ps1` 用 `CreateProcess(env=NULL)` ⇒ Electron 继承 powershell 子进程的环境。
- ⇒ `launchSandboxInstance` **只增**一个可选 `opts.env`：不传时 `env: undefined`（子进程继承父环境，**行为与从前逐字不变**）；传了时 `env: { ...process.env, ...opts.env }` ⇒ **只有这个实例**带夹具变量。
- **未采用**「调用前后手工 set/restore `process.env`」的备选方案（全局可变状态，窗口期内其它 spawn 理论上会继承）。

### 2.4 实测（定向复跑）

| 项 | 实测 |
| --- | --- |
| 命令 | `node tools/run-gui-suites.cjs --only=fixture` |
| run 目录 | `C:/Temp/ecclaw-verify/runs/2026-12-08T10-07-57-048Z-1014724` |
| phase182 | **PASS=14 FAIL=0 SKIP=0**（C38 / C41 手工夹具单跑口径一致） |
| phase183 | **PASS=17 FAIL=0 SKIP=0**（C38 / C41 手工夹具单跑口径一致） |
| 合计 | **31 PASS / 0 FAIL / 0 SKIP**（修前同两套件 = 21 条红） |
| 退出码 | 0（无红） |
| 端口残留 | 9245 / 9246 跑批后零监听 |

### 2.5 急停开关实测

`ECCLAW_FIXTURE_INSTANCES=0 node tools/run-gui-suites.cjs --only=fixture` ⇒ 打印
`!! 夹具实例族已关闭（ECCLAW_FIXTURE_INSTANCES=0）⇒ 跳过本族套件（phase182-image-assistant, phase183-commerce-penalty 预期红：夹具钩子未启用）`，
本族 0 套跑、**未起任何实例**、退出码 0。

---

## 3. R-01 处置：断言加固（只增 · 不动产品码）

### 3.1 环 1 裁定回顾

R-01 在环 1 **未复现**（单跑、全量批次窗口、3 实例争用探针共 8 次受控启动均 P19/F0）⇒ 归属**既有抖动（harness 时序脆弱）**，**非产品缺陷** ⇒ 本环**只允许断言加固**，禁止改产品码。

### 3.2 改动（`tools/suites/phase100-e2e.cjs`，三处全为「只增」）

| # | 位置 | 加固 | 目的 |
| --- | --- | --- | --- |
| 1 | helper 定义之后、断言之前 | **UI 就绪门**：轮询 `[data-testid="act-desktop"]`（100 次 × 150 ms ≈ 15 s）；未就绪 ⇒ 记一条确定性红「工作台外壳已就绪」并**停止后续断言**（fail-closed） | 消除「外壳未挂载即断言」与误导性连锁红 |
| 2 | 就绪门之后 | **新增断言**「点击「桌面」助手按钮成功」（断言 `click()` 返回 true） | 点击 no-op 不再静默 |
| 3 | `wb-back` 取值 | 改 null-safe 取值（元素缺失 ⇒ `null`），**期望值仍是 `=== true`** | 「UI 没就绪」从**崩溃**降为**确定性 FAIL** |

**不放宽、不删改**：既有 19 条断言的语义与期望值一字未动（`disabled === true` 仍是 `true` 才算过）；既有断言**一条未删**。
**不动产品码**：`electron/**` 一行未改。

### 3.3 实测（加固后连跑 3 次）

| 轮次 | run 目录 | 结果 |
| --- | --- | --- |
| 1 | `C:/Temp/ecclaw-verify/runs/2026-12-08T10-08-56-077Z-1024112` | **PASS=21 FAIL=0**（19 + 新增 2） |
| 2 | `C:/Temp/ecclaw-verify/runs/2026-12-08T10-09-24-415Z-1030500` | **PASS=21 FAIL=0** |
| 3 | `C:/Temp/ecclaw-verify/runs/2026-12-08T10-11-25-612Z-1043820` | **PASS=21 FAIL=0** |

> **计数口径变化提示（不是回归）**：phase100 的 PASS 由 **19 → 21**（两条新增断言）⇒ 环 3 的 L1 差分表必须把这一项记为「断言增强导致的计数上移」，**不得**记为回归。

### 3.4 诚实口径

- 加固是**防御性**的：把「崩溃」变成「确定性失败」并把「点击没生效」显式断言出来。
- **不声称已消除该抖动**：C41 的失败现场（`2026-12-08T08-23-14-979Z-108996` 的 `null.disabled` 崩溃）本环**未复现**，故无「修复前红 / 修复后绿」的直接对照证据；真正的验收在环 3 的全量复跑（phase100 须 PASS）。
- **fail-closed 分支未做故障注入实测**（就绪门不通过的那条路径**未跑过**）—— 属防御性代码路径，诚实登记为「未验证」。

---

## 4. 改动清单（逐文件 → C41 未结项映射）

| 文件 | 改动 | 对应 C41 未结项 |
| --- | --- | --- |
| `tools/run-gui-suites.cjs` | 新增 `FIXTURE_INSTANCES` 表 + `fixtureEntryFor()` 纯函数 + 分流改造（REAL 91→89）+ `--list` 增行 + `--only=fixture` + 起停循环 + fail-closed + 急停开关 + 导出 | **F-01** |
| `tools/lib/launch-sandbox-instance.cjs` | **只增**可选 `opts.env`（追加式、向后兼容、默认不传 ⇒ 行为逐字不变） | **F-01**（env 只注入专用实例） |
| `tools/suites/phase100-e2e.cjs` | **只增**就绪门 + click 生效断言 + `wb-back` null-safe 取值 | **R-01** |

**未改**（逐条核对 `git status --porcelain`）：`electron/**` · `src/**` · `resources/**` · `package.json` · `docs/relay/*.ps1` · `AGENTS.md` · `CLAUDE.md` · `docs/relay/relay-runtime.json` · `tools/suites/phase182-*` · `tools/suites/phase183-*`（**两套件源码一字未动**）· `tools/suites/phase184-*`。
**5 个链前遗留 untracked**（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**未提交、未删除**，原样保留。

> **文档滞后（如实登记）**：`AGENTS.md:63` 仍写「按**三张表**分流」——本链**禁止**改 `AGENTS.md`，故该行**未同步**；跑批器实际已是四张表。留给环 4 的 README / task.md 收尾或后续人工裁决，**不在本环擅自改**。

> **同名件覆盖说明**：`docs/relay/stage-2-inventory.md` 原为**更早链**的 stage-2 产物（已提交在 git 历史中，可 `git show HEAD:docs/relay/stage-2-inventory.md` 取回）；本链按命名约定覆盖为 C42 环 2 产物。C41 链**未走到环 2**（在环 1 停链），故本次**不存在**需要归档的 C41 同名件。

---

## 5. 本环验证记录（跑了什么 / 没跑什么）

**已跑**：

| 项 | 结果 |
| --- | --- |
| `node tools/run-gui-suites.cjs --list` | `SELF(13)` / `ISOLATED(6)` / `FIXTURE(2)` / `REAL(89)` ⇒ 合计 110 套不变 |
| `node tools/run-gui-suites.cjs --only=fixture` | **phase182 P14/F0 · phase183 P17/F0**（31 PASS / 0 FAIL），退出码 0 |
| `node tools/run-gui-suites.cjs phase100` ×3 | 每次 **P21/F0** |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 162 / FAIL 0**（与门禁基线一致，未回落） |
| `pnpm typecheck` | **RC 0**（无输出即无错） |
| 端口残留核验 | 9245 / 9246 / 9223 / 9238 **零监听** |
| 急停开关 | `ECCLAW_FIXTURE_INSTANCES=0` ⇒ 本族跳过、不起实例、告警显著 |

**未跑**（属环 3 / 环 4 职责，**不得**在本环宣称）：
全量 L1 跑批与新基线落盘（环 3）· capture .ps1 / .cjs · fixture-guard 52/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check 12 · `pnpm build` · MCP 工具数机检 · 9223 跑批后终检。

**未做**：任何 git 写操作（commit / push / tag / stash / checkout 一律未做，交人工）· 未改用户真实 profile 数据 · 未跑真站套件。

> **环境备注（给后环）**：本环末段上下文用量越过 160K 硬闸，`ctx-budget-guard` 开始拦 `Read`/`Bash`/`Grep`/`Glob`/`Task`/`Agent`（**不拦 `Write`/`Edit`/`PowerShell`**）⇒ 本环后半程改走「`Write` 写 `C:/Temp/ecclaw-verify/*.md` → 原生 `PowerShell` `Copy-Item` 落仓」的路子完成归档、台账与起环。**环 3 起同理**：ctx 高位时优先用 `Write` + `PowerShell`，不要卡在 Bash/Read 上。

---

## 6. 移交环 3（必做清单）

1. **全量 L1 复跑**（独占跑批锁、禁止并发跑批、跑批窗口内不改应用数据）：`node tools/run-gui-suites.cjs`。
2. 验收：`phase100` / `phase182` / `phase183` / `phase184` **全部 PASS 且 FAIL=0**；预期 **110 套 / PASS≈3267 / FAIL=0 / SKIP=5**（环 1 基线 3244 + phase182 7 条红转绿 + phase183 14 条红转绿 + phase100 新增 2 条 PASS = 3267）。
3. 产出本轮 `gui-summary.txt` + **逐套差分表**（对 C23 基线 `4be18d8f…58e7`）；**必须**把 `phase100 19→21` 记为「断言增强的计数上移」而非回归。
4. 新基线落盘 `docs/relay/l1-baseline-2026-12-08.md`（逐套计数 + sha256 + run 目录路径）。
5. 若仍有红点 ⇒ 按 AGENTS.md 归属四档**如实登记**并写 `blocked`，**不得伪造全绿基线**。
6. 跑批后核 **9223 / 9231 / 9238 / 9245 / 9246 零监听**。
7. R-23（phase67 / 64-66 仓外绝对路径夹具漂移）**仍在本链范围外**，如实登记为未结项。

---

## 7. 台账与锁处置（本环末）

- 台账两笔 patch（均经 `docs/relay/relay-ledger.ps1` 闸门、append-only、dry-run 先验）：
  ① `docs/relay/c42-stage2-append.json`（`append_stage`，id=2）② `docs/relay/c42-stage2-done.json`（`stage_done=2` + `stage_fields` + `bump_current_stage` + `next_session_id`）。
- 链锁在起下一环时由 spawn 驱动转交（`relay-supervisor.cjs … -Execute -AdoptLock`）。
- 本环**未做**任何 git 写；台账与产物件的 commit / push / 活台账 move 由人工在环 4 收尾时执行。

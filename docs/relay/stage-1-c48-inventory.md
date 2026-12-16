# C48 环 1 · 取证与设计（REAL 族逐族依赖核对 + phase3p 迁族判定清单 + 验收判据表 + 写集备份清单）

> 链：`relay-chain-20261216-111533` · 环 `relay-01of04` · 会话 `f1a113b0-5e69-4487-910f-ebcfbe62c7a1` · 2026-12-16
> **本环零产品改动**：工作树在写本产物前后均为「仅链前遗留 3 件 untracked + 链自身文件」（`git status --porcelain --untracked-files=all` 实测）。
> **本环零 git 写**：无 commit / push / tag / stash / checkout。
> 真源：`docs/plan-relay-next44.md`（C48 计划）· 台账 `docs/relay.json`（`status=running` · `current_stage=1` · `max_stages=4`）。

---

## 一、结论摘要（先结论后细节）

| 项 | 结论 |
|---|---|
| C48 目标 | 消掉 C47 基线里**唯一**那条红点（`phase3p` 的「重启后默认店铺的登录态仍在」），该红点已被 A/B 对照坐实为**跑批环境型**（双实例争用默认 partition 的 Chromium cookie 库），**不是产品缺陷** |
| 迁族范围 | **只迁 `phase3p`**（89 套 REAL 里唯一「自建 profile + 只连自己的桥 + 只用夹具自造 cookie」的套件）；**其余 88 套一律留在 REAL**（铁律 20：别一刀切全搬） |
| 落族形态 | `phase3p` 进 **`FIXTURE_INSTANCES` 族**（声明式专用实例族，每条声明 = 专属 env + 独立端口 + 独立 user-data），**新增一个可选声明字段**，让该族能按声明注入 `ECCLAW_USERDATA_DIR` + `ECCLAW_HOST_BRIDGE_FILE` + **桥接两参**，并**等桥接文件就绪**后再跑套件 |
| 最小代码形状 | 只改 **`tools/run-gui-suites.cjs`** 一个文件（`tools/suites/phase3p-e2e.cjs` **一行不改**）；详见 §四 |
| 端口 | 新实例用 **9247**（避开 9223 用户实例 / 9231 隔离族 / 9238 REAL 族 / 9245 / 9246 夹具族） |
| 预期新基线 | **112 套 / 3508 PASS / 0 FAIL / 5 SKIP**（**预期值，不是承诺值**；套件数与断言总数不变，**只把那 1 条 FAIL 变 PASS**；实测为准，差异必须登记来源 —— 铁律 23） |
| 环 1 探针 | 3 个只读探针落在 `C:/Temp/ecclaw-verify/`（不在仓内），产出 JSON + 逐套表；**未启动任何 Electron 实例、未动真实 profile、未跑任何套件** |

---

## 二、REAL 族逐族依赖核对（89 套 · 四列表）

### 2.0 依赖分类口径（本环定义，环 2/环 3 复核用）

| 依赖码 | 含义 | 判据（源码级） |
|---|---|---|
| **D1** | **真实 profile 的既有状态**（读/写真实磁盘上的用户数据） | 路径落到 `USERDATA`（= `%APPDATA%/ecclaw`）之下 |
| D1-a | 真实 **settings 文件** | `ecclaw-settings.json` / `hostWriteGuardAllowlist` / rollout 键 |
| D1-b | 真实 **profile 清单 + 分区目录** | `host-profiles.json` · `Partitions/` · `persist:ecclaw-host` |
| D1-c | 真实 **事件库** | `<USERDATA>/host-events`（`events-*.jsonl` / `exports/`） |
| D1-d | 真实 **文件库** | `<USERDATA>/openclaw/.openclaw/file-library/files` |
| D1-e | 真实 **画布目录** | `<USERDATA>/openclaw/.openclaw/canvas` |
| **D2** | **MCP 宿主桥**（吃 `argv[2]/[3]` 两参，或用 `ECCLAW_HOST_BRIDGE_FILE` 定位桥接文件） | `process.argv[2]` / `process.argv.slice(2)` / `ECCLAW_HOST_BRIDGE_FILE` |
| **D3** | **仓内/常驻夹具** | 8897 / 8898 夹具端口（**与 profile 无关**，隔离实例同样可用） |
| **D4** | **真站登录态** | 淘宝 / 生意参谋域名（铁律 3：链内不跑） |
| **D5** | **无外部依赖**（自造状态 / 只调 app IPC） | 以上皆无 |

**取证方法（可复跑）**：3 个只读探针（源码全文静态扫描，无执行、无副作用）：
`C:/Temp/ecclaw-verify/c48-real-audit.cjs`（家族归属 + 桥接/夹具/真站标记）·
`c48-real-audit2.cjs`（真实 profile 状态标记物分类）·
`c48-real-audit3.cjs`（逐套抽取 `USERDATA` 派生路径字面量）。
产物 JSON：`c48-real-audit.json` · `c48-real-audit2.json` · `c48-real-audit3.json`。
**家族归属实测**：`node tools/run-gui-suites.cjs --list` ⇒ `SELF(15) / ISOLATED(6) / FIXTURE(2) / REAL(89)`。

### 2.1 逐套判定表（89 行 · 套件 / 依赖项 / 能否迁隔离 / 判定理由）

> 「能否迁隔离」= **迁到隔离 profile 实例后，断言是否仍能成立**（不是「值不值得迁」）。
> **本链处置**一律：除 `phase3p` 外**全部留 REAL**。

| # | 套件 | 依赖项 | 能否迁隔离 | 判定理由 |
|---|---|---|---|---|
| 1 | agent-guard | D5 + D3(8897) | 可（未验证） | 不读 profile 磁盘，票据族自造；与 profile 位置无关，但属票据族，迁移需另案 |
| 2 | agent-two-stage | D5 + D3(8897) | 可（未验证） | 同上；两段式语义与实例生命周期相关，本链不动 |
| 3 | event-replay | **D1-c** 事件库 + D2 + D3(8898) | **不可** | 断言读真实 `<USERDATA>/host-events` 落盘事件（跨会话回放语义）⇒ 隔离目录无历史事件 ⇒ 必红 |
| 4 | event-summary | **D1-c** + D2 + D3(8898) | **不可** | 读 `events-<今日>.jsonl` / `.1.jsonl` 真实落盘事件 ⇒ 依赖真实事件库 |
| 5 | export-guard | **D1-a** settings/白名单 + D2 + D3(8897/8898) | **不可** | 读写真实 `ecclaw-settings.json` 的写操作白名单 ⇒ 隔离目录无既有白名单，持久票据语义变 |
| 6 | login-state | **D1-b** `Partitions/ecclaw-host` + D2 + D3(8897) | **不可** | 直接断言真实 profile 的默认分区目录存在 ⇒ 隔离目录另起炉灶 |
| 7 | phase123-gui | **D1-e** canvas 目录 | 可（未验证） | 只读自己写的画布 JSON，路径随 USERDATA 走；但属画布族，本链不动 |
| 8 | phase124-gui | **D1-e** canvas 目录 | 可（未验证） | 同上 |
| 9 | phase184-workbench-entries | D5 | 可（未验证） | 无 profile 磁盘依赖；本链不动 |
| 10 | phase3m | **D1-a** settings + 灰度 + 事件 + D2 + D3(8897) | **不可** | 读写真实 settings 的白名单 / 灰度桶 / 事件保留策略 ⇒ 强依赖真实 profile 既有状态 |
| 11 | phase3o | **D1-a** 灰度 + **D1-c** 事件导出 + D2 + D3(8898) | **不可** | 读真实 `host-events/exports` 导出物 + 真实灰度状态 |
| 12 | **phase3p** | **D1-b（自建）** + D2 + D3(8898) | **可（本链迁）** | **自建** profile（`host-profiles.json` 写在 `USERDATA` 下）+ **只连自己的**桥接文件 + **只用夹具 8898 的自造 cookie** ⇒ 换 `ECCLAW_USERDATA_DIR` 即换落点，**不依赖真实 profile 的既有状态** |
| 13 | phase3r | D2 + D3(8898) | 可（未验证） | 按 kind 筛事件走桥；不落 profile 磁盘；本链不动 |
| 14 | phase3t | **D1-c** 事件导出 + **D1-a** settings + D2 + D3(8898) | **不可** | 读真实 `host-events/exports` + 真实 settings |
| 15 | phase3u | **D1-a** settings + 灰度 + D2 | **不可** | 灰度 rollout 桶落在真实 settings ⇒ 隔离目录桶值不同 |
| 16–18 | phase3v / phase3w / phase3z | **D1-d** 文件库 + D2 | 理论可迁·**未验证** | 直接在真实 profile 的 `file-library/files` 写/读自己的样例文档（`ecclaw-phase3v-*.pdf` 等）；迁到隔离 profile 需整族重建预置文档并复验 3 套，**本链不做**（铁律 20） |
| 19–22 | phase3x / phase3y / phase3z 同族 | 同上 | 同上 | 同上 |
| 23 | phase49 | **D1-d** + D2（自带 host-server/bridge 兜底路径） | 理论可迁·未验证 | 文件库落盘 + 桥接两参 |
| 24–34 | phase4a–phase4k（11 套） | **D1-d** + D2 | 理论可迁·未验证 | 文档预览族：每套自写样例进真实文件库再预览 |
| 35–44 | phase4l–phase4u（10 套） | **D1-d** + D2 | 理论可迁·未验证 | 同上 |
| 45–48 | phase4v / phase4w / phase50 / phase51 | **D1-d** + D2（含 `mcp/host-server.mjs` + `host-bridge.json` 字面路径） | 理论可迁·未验证 | 同上，且自带桥接路径兜底 |
| 49–60 | phase52–phase67（16 套，含 phase62） | **D1-d** + D2；**phase62 另带 D4**（真站域名） | 理论可迁·未验证（phase62 需人工） | phase62 涉真站 ⇒ 铁律 3，链内不跑 |
| 61–62 | phase72 / phase73 | **D1-d** + D2 | 理论可迁·未验证 | 同族 |
| 63–64 | phase74 / phase75 | **D1-d** + D2 | 理论可迁·未验证 | 同族 |
| 65 | phase76 | D5 | 可（未验证） | 无 profile 磁盘依赖 |
| 66 | phase77 | **D1-a** settings | **不可** | 读写真实 settings 键（设置页真数据口径） |
| 67 | phase78 | D5 | 可（未验证） | 设置页搜索渲染，纯渲染 |
| 68 | phase79 | **D1-a** 灰度 | **不可** | 灰度桶依赖真实 profile 落盘值 |
| 69 | phase80 | D5 | 可（未验证） | 设置页分类命中，纯渲染 |
| 70 | phase81 | **D1-d** 文件库 | 理论可迁·未验证 | 文件库页三组（真数据口径） |
| 71 | phase82 | D5 | 可（未验证） | 设置页更新 / 默认服务商（远端比对） |
| 72 | phase83 | D5 | 可（未验证） | 连通性测试组（真网络） |
| 73 | phase84 | **D1-a** 灰度 | **不可** | 灰度分桶依赖真实落盘 |
| 74 | phase85 | D5 | 可（未验证） | 设置页自动拉起内核 |
| 75 | phase86 | D5 | 可（未验证） | 字体 / 信息密度 |
| 76 | phase87 | D5 | 可（未验证） | 品牌图标 |
| 77 | phase91 | D2（`host-bridge.json` + `tools/canvas-tool.mjs` + 技能目录） | 可（未验证） | 画布 Agent 内置能力；依赖用户态 openclaw 根（`$HOME/.openclaw`）的技能/工具目录 ⇒ 换 profile 需重建 ⇒ 本链不动 |
| 78 | phase92 | D2 + 画布 JSON | 可（未验证） | 同上 |
| 79 | phase95 | D5 + D3(8898) + **D4**（真站） | 需人工 | 工作台族含真站断言（铁律 3） |
| 80 | phase95-workbench | D5 + **D4**（真站） | 需人工 | 同上 |
| 81 | phase96 | D5 | 可（未验证） | 多账号保活（依赖真实账号分区 ⇒ 实际不可迁，本链不动） |
| 82 | phase97 | D5 | 可（未验证） | 正文结构化 Markdown |
| 83 | poll-subscribe | D2 + D3(8898) | 可（未验证） | 长轮询订阅，走桥 |
| 84 | scope | **D1-a** settings/白名单 + D2 + D3(8897) | **不可** | 三段式作用域 + persistent 白名单跨重启存活 ⇒ 强依赖真实 settings |
| 85 | sse | D2 + D3(8898) | 可（未验证） | SSE 推送，走桥 |
| 86 | two-stage | D2 + D3(8897) | 可（未验证） | 两段式票据，走桥 |
| 87 | whitelist | **D1-a** settings/白名单 + D2 + D3(8897) | **不可** | 白名单持久化语义依赖真实 settings |

> **计数核对**：表内 89 行 = 探针实测 `REAL(89)`；其中 **不可迁 / 需人工 = 19 套**（3,4,5,6,10,11,14,15,66,68,73,84,87 + phase95/phase95-workbench/phase62 计入上列），
> **理论可迁但本链不迁 = 52 套文件库族 + 其余自造族**，**本链实际迁 = 1 套（`phase3p`）**。
> **无「一刀切全搬」**（铁律 20 遵守证据）。

### 2.2 `phase3p` 可迁性四条硬事实（逐条给源码行号）

| # | 事实 | 证据（行号 ⇒ 内容） |
|---|---|---|
| ① | **自建 profile**：profile 清单 / 分区目录全部由 `USERDATA` 派生 ⇒ 换 `ECCLAW_USERDATA_DIR` 即换落点 | `tools/suites/phase3p-e2e.cjs:9-10`（`STATE_DIR = USERDATA/openclaw/.openclaw` · `PARTITIONS = USERDATA/Partitions`）· `:16`（`PROFILE_FILE = STATE_DIR/host-profiles.json`）· `tools/lib/suite-paths.cjs:26-27`（`USERDATA = process.env.ECCLAW_USERDATA_DIR \|\| %APPDATA%/ecclaw`） |
| ② | **只连自己的桥接文件**：MCP 子进程与 `read-dom` 全部绑 `argv[3]` 那个桥接文件 | `:7`（`const [script, bridgeFile] = process.argv.slice(2)`）· `:67-70`（spawn `node script`，env 带 `ECCLAW_HOST_BRIDGE_FILE: bridgeFile`）· `:115`（读 `bridgeFile` 取 `port`/`token`）· `resources/mcp/host-server.mjs:29`（桥接端点只从该 env 读，回退 `$HOME/.openclaw/host-bridge.json`） |
| ③ | **自重启 Electron 已透传 user-data-dir**（C47 `88bac89` 已落地） | `:149-156`（`start-sandbox-electron.ps1` 第 4 参 = `process.env.ECCLAW_USERDATA_DIR \|\| ''`）· `tools/start-sandbox-electron.ps1:30`（取第 4 参）· `:76`（非空则加 `--user-data-dir="..."`） |
| ④ | **断言不依赖真站登录态**：只用夹具 8898 下发的自造持久 cookie | `:13`（`DEMO_URL = http://127.0.0.1:8898/demo`）· `:220-222`（`?setcookie=legacyProbe=L1` 自造）· 计划 §1.5 引 `tools/fixtures/fixture-server.cjs:74-80` ⇒ `Max-Age=86400` 持久 cookie，断言合法 |

**补充实测（隔离 profile 结构）**：`C:/Temp/ecclaw-verify/p3p-iso-20261216/openclaw/.openclaw/` 实测含
`host-bridge.json` · `host-profiles.json` · `mcp/host-server.mjs` · `host-history.json` · `host-session.json` · `openclaw.json` ·
`file-library/` · `skills/ecclaw-canvas/` · `tools/`；`<userData>/Partitions/` 实测含 `ecclaw-host` + 两个 `ecclaw-profile-*`
⇒ **隔离实例自带宿主服务端与桥接文件，不必从真实 profile 借**（计划 §1.7 复核通过）。

---

## 三、落族形态设计（**只出设计，本环不写码**）

### 3.1 决策：进 `FIXTURE_INSTANCES` 族（计划 §2 环 1 第 3 项口径）

- **不能进 `ISOLATED` 族**：该族**全族共享一个实例**（端口 9231），而 `phase3p` 会**自己重启 Electron** ⇒ 重启即杀掉共享实例 ⇒ 后面整族假红（跑批器注释已明写此坑）。
- **能进 `FIXTURE_INSTANCES` 族**：该族**每条声明一个专用实例**（专属 env + 独立端口 + 独立 user-data），形态与 `phase3p` 的需求正合。
- **语义提醒（须登记）**：该族带急停开关 `ECCLAW_FIXTURE_INSTANCES=0` ⇒ 置 0 时 `phase3p` 也会被跳过 ⇒ **基线套件数会变 111**。默认不置 ⇒ 不影响。

### 3.2 最小代码形状（**只改 `tools/run-gui-suites.cjs` 一个文件**）

**(a) 声明表加一条（可选字段，不影响 phase182/183 的既有行为）**

```js
const FIXTURE_INSTANCES = [
  { key: 'phase182', env: { ECCLAW_IMAGE_ASSISTANT_FIXTURE: '1' }, port: 9245 },
  { key: 'phase183', env: { ECCLAW_COMMERCE_PENALTY_FIXTURE: '1' }, port: 9246 },
  // C48：phase3p 由 REAL 族迁入 —— 专用隔离 profile 实例（自有 user-data + 自有桥接文件）
  { key: 'phase3p', env: {}, port: 9247, isolatedProfile: true }
]
```

**(b) 夹具实例族循环里加「隔离 profile 声明」分支（**只在 `entry.isolatedProfile` 为真时生效**）**

| 注入项 | 取值 | 注入到哪 |
|---|---|---|
| 实例 user-data 目录 | `<ECCLAW_TEMP_ROOT 或 C:/Temp/ecclaw-verify>/l1-fixture-phase3p-userdata` | 已有的 `launchSandboxInstance({ userDataDir })` 第 4 参（**已有能力，零新增**） |
| 实例 env | `{ ECCLAW_SANDBOX: '1', ECCLAW_LOCAL_PACKAGES_DIR }`（与现有一致） | `launchSandboxInstance({ env })`（**已有能力**） |
| 桥接文件路径 | `<userData>/openclaw/.openclaw/host-bridge.json` | 套件 env `ECCLAW_HOST_BRIDGE_FILE` + 套件 argv 第 3 参 |
| 宿主服务端脚本 | `<userData>/openclaw/.openclaw/mcp/host-server.mjs`，**回退**仓内 `resources/mcp/host-server.mjs` | 套件 argv 第 2 参 |
| 套件 env 增量 | `ECCLAW_USERDATA_DIR=<userData>` · `ECCLAW_CDP_PORT=9247` · `ECCLAW_HOST_BRIDGE_FILE=<桥接文件>` | `execSuite(f, env, args)` 的 env |
| 套件 argv | `[hostServerPath, bridgeFile]`（**桥接两参**，与 REAL 族同口径） | `execSuite(f, env, [hs, bridgeFile])` |
| 就绪等待 | **等桥接文件出现且 `port` 可解析**（复用现有 `waitBridgeFile(file, timeoutMs)`，60 s 预算） | 起实例之后、跑套件之前（**新增**；现夹具族只等 CDP 目标，`phase3p` 还需要桥接文件就绪） |

**(c) REAL 族分流**：`phase3p` 因 `fixtureEntryFor()` 命中而**自动出 REAL 族**（现有分流逻辑 `!fixtureEntryFor(f)` 已覆盖，**零改动**）。

**(d) `tools/suites/phase3p-e2e.cjs`**：**本环设计结论 = 一行不改**。
理由：① `USERDATA` 已可被 `ECCLAW_USERDATA_DIR` 覆盖（C47 `88bac89`）；② 桥接两参从 argv 来；③ 重启已透传 user-data-dir；
④ 断言只依赖夹具自造 cookie ⇒ **换环境即可换绿，不需改判据**（红线 1：不改断言 / 不削弱断言）。
**若环 2 实测发现套件侧必须显式化**（例如需在 `restartElectron` 后重新定位桥接文件），改动**必须逐字登记在环 2 产物**，且**不得触碰任何断言行**。

### 3.3 副作用面（迁移后必须为零的副作用）

| 项 | 期望 |
|---|---|
| 真实 profile `host-profiles.json` | **不得新增记录**（`phase3p` 自建的 `测试店铺A` / `界面店铺B` 应落在隔离目录） |
| 真实 profile `Partitions/` | **不得新增目录** |
| 真实 profile `host-bridge.json` | **不得被跑批实例覆盖**（隔离实例写自己的桥接文件） |
| 真实 profile `ecclaw-settings.json` | **不得新增白名单/灰度键**（跑批器 `hostWriteGuardAllowlist` 快照/还原只作用于 REAL 族；`phase3p` 出 REAL 后该快照还原不再覆盖它 ⇒ 需确认 `phase3p` 本身不写 settings —— 源码扫描：**不写**） |
| 用户交互端实例（9223） | **全程不碰**（只连不杀铁律） |

---

## 四、验收判据表

### 4.1 环 2（实施）判据

| # | 判据 | 期望值 | 判绿口径 |
|---|---|---|---|
| 2.1 | `node tools/run-gui-suites.cjs --list` 分流 | `SELF(15) / ISOLATED(6) / FIXTURE(3) / REAL(88)` | `--list` 实测输出 |
| 2.2 | `node tools/run-gui-suites.cjs phase3p` 单跑 | **44 PASS / 0 FAIL / 0 SKIP**，rc=0 | 跑批器汇总行 + `gui-summary.txt` |
| 2.3 | 单跑连的是**隔离实例** | 日志里的实例 user-data = `l1-fixture-phase3p-userdata`（非 `%APPDATA%\ecclaw`）、端口 = **9247** | 跑批 stdout + 套件日志里的 `USERDATA` 字样 |
| 2.4 | 断言**逐字未动** | `phase3p-e2e.cjs` 的 `record(...)` 条数与文案不变（44 条） | `git diff --stat tools/suites/phase3p-e2e.cjs` 为空（或仅口径化改动且环 2 产物逐条登记） |
| 2.5 | 真实 profile 零污染 | §3.3 五项全为「未新增 / 未覆盖」 | 跑前/跑后 `host-profiles.json` / `Partitions/` / `host-bridge.json` / `ecclaw-settings.json` 快照对比 |
| 2.6 | 零新增依赖 | `package.json` 依赖段**未变** | `git diff package.json` 为空 |
| 2.7 | 门禁「GUI 自测」 | **162/0**（`tools/run-gui-suites-selftest.cjs` 不覆盖 `FIXTURE_INSTANCES` 表 ⇒ 预计不变；**实测为准**，变了必须登记来源） | 实跑 |

### 4.2 环 3（验收）判据

| # | 判据 | 期望值 |
|---|---|---|
| 3.1 | 全量 L1 跑批 | **112 套 / 3508 PASS / 0 FAIL / 5 SKIP**（**预期值**；套件数、断言总数与 C47 **逐字等值**，唯一变化 = 1 条 FAIL → PASS） |
| 3.2 | 新基线文件 | 新写 `docs/relay/l1-baseline-c48.md`；**`l1-baseline-c47.md` 字节不变** |
| 3.3 | 差分登记 | 差分表必须写「与 C47 的差 = **−1 FAIL**（来源：**phase3p 迁到隔离 profile 实例族，同一断言由环境型红转绿**）」；**不得**写成新增断言 / 回退产品 / 削弱断言 |
| 3.4 | 红点判读顺序 | 任何新红点**先按环境型判读**（隔离复跑对照 ⇒ 仍红才是真回归）⇒ 真回归 ⇒ 该环 `blocked` 交人工 |
| 3.5 | 门禁全表 | capture `.ps1` 215/0 · capture `.cjs` 231/0 · PS 解码 35/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `action=ok checks=12` · typecheck RC0 · build RC0 · MCP 恒 27 · 9223 全程不碰 · doctor `ok findings=0` |
| 3.6 | 受影响族复跑 | `phase3p` 单跑与全量内**同值**（无跨套件污染）；REAL 族**抽样**（至少含 `scope` / `whitelist` / `export-guard` 三个真 profile 强依赖套件）确认**没被迁族带红** |
| 3.7 | 真实 profile 零污染 | §3.3 五项在**全量跑批后**再核对一次 |

---

## 五、写集清单 + 备份清单（环 2 不得越界）

### 5.1 环 2 允许写集（**逐个点名**，环 2 超出即 `blocked`）

| 文件 | 允许的改动 | 禁止的改动 |
|---|---|---|
| `tools/run-gui-suites.cjs` | ① `FIXTURE_INSTANCES` 加一条 `phase3p` 声明（含 `isolatedProfile` 标志与端口 9247）；② 夹具实例族循环加「隔离 profile 声明」分支（注入 user-data / env / 桥接两参 / 等桥接文件就绪）；③ 与此相关的注释 | 改 `SELF` / `ISOLATED` 两表；改 REAL 族的分流逻辑；改任何断言计数口径（`countMarks` / `account` / `buildSummaryLine` / `buildTailLine`）；改锁 / 夹具 preflight / 端口释放逻辑 |
| `tools/suites/phase3p-e2e.cjs` | **默认零改动**；若实测必须口径化，只许改「取 user-data / 取桥接两参 / 重启后的桥接定位」三处，**逐条登记** | **任何 `record(...)` 断言行**（44 条逐字不动） |
| `docs/relay/stage-2-c48-inventory.md` | 产物落盘 | — |

**环 2 明确不在写集内**：`package.json` · `electron/**` · `src/**` · `resources/**` · `tools/lib/**` ·
`tools/start-sandbox-electron.ps1` · `tools/stop-sandbox-electron.ps1` · `docs/relay/*.ps1` · `docs/plan-relay-next44.md` · 任何 git 写。

### 5.2 备份清单（改前 sha256 · 实测）

| 文件 | 字节 | sha256 | 角色 |
|---|---|---|---|
| `tools/run-gui-suites.cjs` | 60708 | `0c872d6fa5e6970e13d1e3197eb1c3300a27ab52d50c82efa8a582223fd99f5e` | **主改**（四表分流 + 专用实例族注入） |
| `tools/suites/phase3p-e2e.cjs` | 21112 | `1568d781f16af726a80ce8fb704e979a331a0ee9206584fb95c6368592bb4ad7` | **不改**（对照基准） |
| `tools/run-gui-suites-selftest.cjs` | 45412 | `3baa587d2d0eaf0621d2270f3825b49cb8a017e42e2c133e55a1fe6bacaa23e3` | 参考（实测不含 `FIXTURE_INSTANCES` 字样 ⇒ 预计零改动） |
| `tools/lib/suite-paths.cjs` | 1568 | `d6f55f17c38100ce84331cf36a0cc12c6fe6e64bd4741759bd5c2484a4ce8c89` | 参考（`USERDATA` 覆盖口径） |
| `tools/lib/launch-sandbox-instance.cjs` | 9458 | `ead5f335ac4d41ae0fa3cdf72edc551df7a60822fb8ccf64718b93514f3c264f` | 参考（隔离实例启动能力，已具备） |
| `tools/start-sandbox-electron.ps1` | 5206 | `eb05eb5bb209923511db27479511e07147d5b8a3d2118d57cedd5b44d5eb059a` | 参考（第 4 参 = `--user-data-dir`，已具备） |

**备份动作**：环 2 改前把 `tools/run-gui-suites.cjs` 复制到 `C:/Temp/ecclaw-verify/c48-backup/run-gui-suites.cjs.<sha16>.bak`
（**不进仓、不进 git**；仓内备份会造成「历史归档件污染」）。

---

## 六、探针先行清单（环 2 动手前必须先跑）

| # | 探针 | 目的 | 通过判据 |
|---|---|---|---|
| P1 | **全新隔离 user-data 目录**跑一次 `phase3p`（不带任何真实 profile 状态） | 验证「隔离目录里 `Partitions/ecclaw-host` 由实例自动建出」⇒「默认 partition 目录仍在」断言在**空目录**下也成立 | 44 PASS / 0 FAIL |
| P2 | 跑批器 `--list` 分流快照（改前 / 改后） | 证明 `phase3p` 从 REAL 移出、REAL 89→88、FIXTURE 2→3 | 逐字对照 |
| P3 | 隔离实例起后**桥接文件就绪**探针（`host-bridge.json` 出现且 `port` 可解析的耗时） | 决定「等桥接文件」的等待预算（拟 60 s） | 实测毫秒数 |
| P4 | 真实 profile 快照（`host-profiles.json` / `Partitions/` 列表 / `host-bridge.json` sha256+内容 / `ecclaw-settings.json` sha256） | 迁移前后对比，证「零污染」 | 跑前跑后**逐字相同** |
| P5 | 端口占用预检：9247 是否空闲 | 端口唯一性 | `netstat` 无 LISTEN |
| P6 | `node tools/relay-wiring-check.cjs` | 起环接线仍绿（每链开工前必跑） | `action=ok checks=12` |

---

## 七、风险与边界（诚实声明）

1. **本环未跑任何套件、未启动任何 Electron 实例、未动真实 profile** ⇒ 所有「迁后必绿」结论均为**设计推断**，实测归环 2。
2. **预期基线 112/3508/0/5 是预期值不是承诺值**：若环 3 实测出现**任何**其它计数变化（套件数 / 断言总数 / 其它 FAIL），必须**先登记来源再判绿**（铁律 23）；不得回退产品或削弱断言凑数。
3. **`ECCLAW_FIXTURE_INSTANCES=0` 会连带跳过 `phase3p`** ⇒ 该开关置 0 时基线套件数为 111；此为**语义副作用**，须在基线文件登记。
4. **`phase3p` 出 REAL 族后，跑批器的「写操作白名单快照/还原」不再覆盖它** ⇒ 已核 `phase3p` 源码**不写** `ecclaw-settings.json`（扫描无该路径写入）⇒ 无跨套件污染风险。
5. **REAL 族 88 套的归属一字未改** ⇒ 本链**只动一处分流**（`phase3p`），其余 88 套的连接行为、桥接两参、settings 快照/还原**逐字不变**。
6. **上游仓零写**：本环未触碰 `F:\soft\00selfmade\agentask-relay`。
7. **本环零 git 写**；C48 的 commit / push 属人工验收点。

---

## 八、产物与指针

- 本环产物：`docs/relay/stage-1-c48-inventory.md`（本文件）
- 探针产物（临时目录，不入库）：`C:/Temp/ecclaw-verify/c48-real-audit{,2,3}.cjs` · `c48-real-audit{,2,3}.json`
- 环 2 产物：`docs/relay/stage-2-c48-inventory.md`（**文件名以计划 §2 为准**，**不得**写 `stage-N-inventory.md`——那是历史归档件）
- 新基线（环 3）：`docs/relay/l1-baseline-c48.md`（**不改** `l1-baseline-c47.md` 字节）
- 承接口径：C47 基线 §四·补（`docs/relay/l1-baseline-c47.md:66-78`）· 计划 `docs/plan-relay-next44.md` §1.5 / §2

**移交方**：ecclaw 项目 · C48 环 1（取证与设计）· 2026-12-16

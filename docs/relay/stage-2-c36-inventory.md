# C36 stage 2 — 实现环（implementation ring）

> 链：`relay-chain-20261206-173244` · 链标 `[1206-1732]`
> 本环：`RELAY_STAGE=2` · `RELAY_LINK=relay-02of04` · `RELAY_SESSION_ID=6e6ac9fd-2908-4d24-8ef0-d5cd2a2ae8f4`
> 上游裁决来源：`docs/relay/stage-1-inventory.md`（R1 / R2 / R3 / R4）——本环**只实现，不另立口径**。
> 产物：本文件。C35 同名产物已先复制为 `docs/relay/stage-2-c35-inventory.md`
> （复制不删原件；两份 sha256 逐字相同 `8697c6df0f691512a43be94553358bee66af8db4aef59e5441ef0956ebfb89d4`），原件随后才被本文件覆盖。

---

## 1. 本环目标与不变量

C36 目标：让 `tools/relay-supervisor.cjs` 真正上岗为运行时起环的**唯一包装层**，同时拆掉
「`spawnSync` 硬超时 600000 ms 会腰斩正在跑的那一环」这颗雷，并同步协议文档、补只增断言。

本环只做 R1–R4 的**实现**；实证 e2e 与全量门禁属环 3，收官属环 4。

不变量（逐条守）：

- 零新增依赖 · 产品码零改动 · MCP 恒 27 · 9223 不碰
- 禁 `git add -A` / `git add .` · 链环**不做 git 写**（commit / push 属人工验收点）
- `AGENTS.md` / `CLAUDE.md` **一字未改**（用户裁决 + 不在允许写集内）
- `docs/relay/*.ps1`（启动器 / 驱动 / 锁 / 看门狗 / 台账）**一字未改**
- `tools/relay-lock-recover.cjs` **一字未改**
- `RELAY-ADAPTATION.md` 的 §3 / §4 / §5 / §9 **一字未改**（只追加 §12）
- 门禁阈值与白名单不动

## 2. R1 —— 超时语义（实现）

**裁决**：默认**无超时**——`spawnSync` 的 options 里**根本不能有** `timeout` 键（不是 `timeout: 0`）；
新增可选 `--driver-timeout-ms <n>`，**仅当 `n > 0`** 才把 `timeout` 键放进 options；`n = 0` ≡ 无超时；
取值非「非负整数」⇒ `usage_error` 退出码 2 且**不起驱动**；该 flag 只允许出现在 `--` 之前；
超时对**每一次**驱动调用生效（含那一次重跑）；`decide` 判定表**逐字节不变**
（超时跑落在既有 `driver_exit_not_3` 分支 ⇒ `reruns=0`、不取锁）。

实现落点（`tools/relay-supervisor.cjs`，17668 B → 19147 B）：

| 落点 | 做法 |
|---|---|
| `VALUE_FLAGS` | 加入 `--driver-timeout-ms` |
| `opts.driverTimeoutMs` | 默认 `0` |
| 参数解析 | 值须匹配 `/^\d+$/` 且为 safe integer，否则 `usage_error`（退出码 2，不 spawn） |
| `buildDriverOptions(timeoutMs)` | 新纯函数；基线 options 恒为 `{encoding:'buffer', windowsHide:true}`（字面量）；**仅** `ms > 0` 时追加 `timeout` 键 |
| `runDriver(psExe, spawnScript, driverArgs, timeoutMs)` | 两处调用点（首次 + 那一次重跑）都传入 `opts.driverTimeoutMs` |
| 导出 | 导出 `buildDriverOptions`，供自测做纯函数级验证 |
| 头部用法注释 | 补 `--driver-timeout-ms` 一行 + 「默认无超时」段 |

自测级证据（`tools/relay-capture-encoding-selftest.cjs` E12 组，只增断言）：

- `600000` 在 `tools/relay-supervisor.cjs` 内**零命中**（雷已拆）。
- 文件内剩余 timeout 字面量**只有两个**，且都**不是驱动超时**：
  `timeout: 30000`（`resolvePsExe` 探测可执行文件）、`timeout: 120000`（调用消费方 `relay-lock-recover.cjs`）。
- `buildDriverOptions(0)` / `(undefined)` / `(-5)` ⇒ options **无** `timeout` 键；`buildDriverOptions(1000).timeout === 1000`。
- 解析用例：默认 → `0`；`0` → `0`；`1000` → `1000`；`-1` / `abc` / 缺值 ⇒ `usage_error`；
  `--` 之后的同名 token **原样透传**给驱动（不当作 flag 解析）。

## 3. R2 —— 运行时接线（实现）

**裁决**：`docs/relay/relay-runtime.json` 的 `spawn_command` 改为

```
node {REPO}\tools\relay-supervisor.cjs -- -Runtime cc-haha -PromptFile {REPO}\docs\relay\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock
```

（源串**保留反斜杠**：启动器 `start-relay.ps1` :812 用 .NET `String.Replace` 替换 `{REPO}` 的**全部**出现处，
:824 再把 `\` 归一为 `/`，:874 写进每环的 `completionRule`。）

渲染后的 prompt 形态（实测断言，逐字节相等）：

```
node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock
```

实现要点：

- `docs/relay/relay-runtime.json` **只改 `spawn_command` 一个字段**；
  `runtime` / `next_link_mode` / `lock_ttl_seconds` / `stage_titles` / `spawn_rule` / `rule_files` / `installed_at` **一字未改**。
- 该文件是**安装器生成**的 `.json`（`installed_at=2026-11-29`），落在 §3 允许写集 `docs\` 内，
  且**不匹配**禁止触碰清单的 `docs\relay\*.ps1` ⇒ **允许写、本链零写集豁免**。
- 断言「`--` 之后的 8 个驱动参数 == 期望序列」逐元素相等；「渲染命令点名的 supervisor 文件确实存在」为真。

## 4. R3 —— 协议文档同步（实现）

### 4.1 `docs/AGENT-RELAY.md`

- **§10.1** 的 `cc-haha` 行：改为 supervisor 的**标准形态**
  （`node tools\relay-supervisor.cjs -- -Runtime cc-haha -PromptFile <repo>\docs\relay\next-relay-prompt.txt -WorkspaceDir <repo> -Execute -AdoptLock`），
  并写明**权威源**是 `docs/relay/relay-runtime.json` 的 `spawn_command` 与 prompt 内嵌命令。
- **§10.9**：改为标准形态 + 写明**默认无驱动超时**（只有显式 `--driver-timeout-ms > 0` 才有上限）+ 权威源声明；
  用法行补上 `--driver-timeout-ms`。
- 其余章节未改。

### 4.2 `docs/RELAY-ADAPTATION.md`（**只追加 §12**）

新增「§12 C36 运行时起环接线：supervisor 上岗（append-only · 2026-12-06）」，六要点齐备：

1. **权威源 vs 家规散文**：`AGENTS.md:110` / `CLAUDE.md:19` 写的仍是**裸驱动**，按用户裁决**不改**——
   它是**兼容表述**，与实际执行依据存在**文字差异**，此处**不假装一致**；
2. **重装 / 换运行时后必须复核 `spawn_command`**（该文件由安装器生成，会被覆盖 ⇒ 装完核对是否仍是 supervisor 形态，
   否则退回裸驱动、链锁缺失那条闭环又断）；
3. §3 / §4 / §5 / §9 **一字未改**（含禁止触碰清单里的 `docs\relay\*.ps1`）；既有驱动 / 锁 / 看门狗 / 台账 / 启动器**一个字节未改**；
   `tools/relay-lock-recover.cjs` **一个字节未改**；本链**无写集豁免**（C33 的 §10、C35 的 §11 均不适用）；
4. **看门狗路径不经 supervisor**：`docs/relay/relay-watch.ps1` 是唯一程序化调用驱动的代码，它走**裸驱动**
   （`.ps1` 属 §3 禁止触碰，本链不改）⇒ 如实写明覆盖面，避免误读；
5. **接线生效边界**：C36 链自身的起环命令在起链时已固化进 `docs/relay/next-relay-prompt.txt`
   （家规散文与 prompt 内均为**裸驱动**）⇒ **新接线自 C37 链起生效**；
   C36 负责「接完 + 实证新命令形态可用」，C37 负责「链真的经 supervisor 跑起来」；
6. 其余铁律不变（零新增依赖 · MCP 恒 27 · 产品码零改动 · 禁 `git add -A` / `git add .` · 9223 不碰 ·
   链环不做 git 写 · 门禁阈值与白名单不动）。

## 5. R4 —— 写集核验

本环写集（= 实际改动集，逐条与 `git status --porcelain` 对齐）：

| 文件 | 改动 |
|---|---|
| `tools/relay-supervisor.cjs` | R1：超时语义（17668 B → 19147 B） |
| `docs/relay/relay-runtime.json` | R2：`spawn_command` 一个字段 |
| `docs/AGENT-RELAY.md` | R3：§10.1 / §10.9 |
| `docs/RELAY-ADAPTATION.md` | R3：只追加 §12 |
| `tools/relay-capture-encoding-selftest.cjs` | 只增断言（E12 组，+20） |
| `tools/relay-capture-encoding-selftest.ps1` | 只增断言（M1 组，+15） |
| `docs/relay/stage-2-inventory.md` | 本产物 |
| `docs/relay/stage-2-c35-inventory.md` | **保留 C35 同名产物的副本**（复制不删原件，先复制后覆盖） |
| `docs/relay/c36-stage2-append.json` · `docs/relay/c36-stage2-done.json` | 台账补丁 |
| `docs/relay/next-relay-prompt.txt` | 下一环提示（5 处改） |

**未触碰**（逐个核过）：`AGENTS.md`、`CLAUDE.md`、`docs/relay/*.ps1` 全部、`tools/relay-lock-recover.cjs`、
产品码（`src/` `electron/` `resources/`）、`.github/workflows/`、任何密钥类文件。

编码体检（6 个改动文件对 HEAD 逐个比）：**无 BOM**、**CR = 0**（现态与 HEAD 均是），符合仓库的纯 ASCII 约定。

> 关于 `docs/relay/stage-2-c35-inventory.md`：R4 表里环 2 一行未列它，但**本环要覆盖 C35 链的同名产物**
> （`docs/relay/stage-2-inventory.md`）。仓库惯例是「复制不删原件」（C35 环 2 复制过 C34 的同名产物为
> `stage-2-c34-inventory.md`；C36 环 1 复制过 C35 的 `stage-1-inventory.md` 为 `stage-1-c35-inventory.md`）。
> 本环按同一惯例**先复制后覆盖**，避免 C35 的实施证据随覆盖丢失。此举只增一个 `docs/` 内的新文件，
> 不改任何既有文件，故登记口径为**证据保全**而非写集扩张。

> 关于 `docs/relay/next-relay-prompt.txt` 的改写：本环按模板改写为**环 3 口径**，
> 规定 5 处全部照改（`RELAY_STAGE=2→3` · `RELAY_LINK=relay-02of04→relay-03of04` ·
> `RELAY_ARTIFACT=docs/relay/stage-2-inventory.md→docs/relay/stage-3-inventory.md` ·
> `RELAY_SESSION_ID=6e6ac9fd-…→556b6068-…` · 短语「relay stage 2」→「relay stage 3」），
> 另按 C35 环 3 的先例同步了 **CHAIN 行的 `| link relay-02of04 |` → `| link relay-03of04 |`**
> 与 **Session naming 句**（`this link is relay-03of04, the next one is relay-04of04-…`），
> 并把模板 `- On completion:` 行里**自指的左右两侧**渲染成环 3 → 环 4 的正确形态
> （该行原文是「把当前值改成下一值」，只做机械替换会退化成 `3 to 3`、
> `relay-03of04 to relay-03of04` 这种自指句，环 3 读了会被误导）。除此之外**一字未动**。

## 6. 自测结果（只增断言，无放宽）

| 套件 | 基线 | 本环 | 差 |
|---|---|---|---|
| `tools/relay-capture-encoding-selftest.cjs` | 163 / 0 | **183 / 0** | +20 断言 |
| `tools/relay-capture-encoding-selftest.ps1` | 193 / 0 | **208 / 0** | +15 断言 |

新增的 `.ps1` 组（假驱动 + 假仓闭环，**不新增 PowerShell 捕获点**——刻意不写 PowerShell 可执行名字面量，
故 ps-decode 捕获点普查基线仍为 8）：

- **M1g 默认无超时**：慢假驱动（sleep 3 s 后 exit 7）⇒ supervisor 退出码 7、stdout 透传 `SLOW_DONE`、
  耗时 ≥3000 ms、结论行仍是透传态 `driver_exit_not_3` / `reruns=0`、驱动计数 == 1、**未取链锁**。
- **M1h `--driver-timeout-ms 1000`**：退出码 ≠ 0、耗时 <3000 ms、仍走 `driver_exit_not_3` / `reruns=0`、
  驱动计数 ≤1、**未取链锁** ⇒ 超时被**当作一次普通的非 3 退出**处理，判定表未变。
- **M1i 接线形态**：descriptor 可读、`spawn_command` 逐字节相等、渲染命令逐字节相等
  （PowerShell `.Replace` 替换全部出现处）、supervisor 文件存在、descriptor 其它字段全部保留。

新增的 `.cjs` 组（源码级 + 纯函数级）：`600000` 零命中、两个残留 timeout 字面量归位、
`buildDriverOptions` 的键存在性、`parseArgs` 的 timeout 全用例、`--` 之后参数原样透传、
descriptor 可读 / `spawn_command` 逐字节 / 其它字段保留 / 渲染命令逐字节 / 渲染命令点名的 supervisor 存在。

## 7. 诚实清单（本环**未做** / **未验**）

- **未跑全量 L1 回归**：基线**仍是 C23 3202 PASS / 0 FAIL / 4 SKIP**，本环未跑 ⇒ 不得据此宣称无回归。
- **未跑 typecheck / build / MCP 计数复核 / ps-decode 全套**：属环 3 的门禁范围。
- **ps-decode 的 3 红未在本环复跑**：环 1 记录 `tools/ps-decode-selftest.cjs` 连跑两次均 26 PASS / 3 FAIL（基线 35/0），
  三红同源于 `findPortOwnerDetail` 对刚起监听返回 `null`，属**环境抖动族**（与已归档的 run-gui 160/2 同族）；
  环 1 未改一行代码 ⇒ 非 C36 回归。裁决：**如实上报，不改门禁、不改 `tools/fixture-guard.cjs`**。
- **未做实证 e2e**：supervisor 真跑一次驱动、链锁真被接管、第二次真跑完并出结论行 —— 全部留给环 3。
- **未做 git 写**：无 commit / push / tag / stash / checkout；提交与推送属人工验收点。
- **未起链、未取链锁**：本环只在收尾时按 §A.5 起下一环（`relay-spawn.ps1 ... -Execute -AdoptLock`）。
- **C36 链自身仍跑在裸驱动上**：`docs/relay/next-relay-prompt.txt` 在起链时已固化裸驱动命令 ⇒
  **supervisor 接线自 C37 链起才真正生效**。这一点已写进 `RELAY-ADAPTATION.md` §12 第 5 点，不假装本链已受益。
- **五个前链未跟踪文件**（`docs/relay.json`、`docs/plan-relay-next32.md` 等）与 `C:\Temp\c3*-*` 取证目录：
  **既未提交也未删除**。
- R1–R3 目前是**纸面裁决 + 单元 / 假仓级断言**；「supervisor 真能在无人值守下把链跑完」这一命题
  仍**待环 3 实证**，未获证明前不得写成已验证。

## 8. 交付给环 3 的入口

- 环 3 主题：**实证 e2e + 全量门禁**。要用 supervisor 形态真起一次驱动（假仓闭环即可），
  并跑 `relay-capture-encoding-selftest.ps1` / `.cjs` / ps-decode / fixture-guard / run-gui / regress-diff /
  `relay-chain-guard --selftest` / typecheck / build / MCP 计数 / 9223 监听，逐项与基线对拍。
- 环 3 必须复核 §7 的两条边界：**L1 基线仍是 C23**（除非本链真跑了全量），
  **ps-decode 3 红按环境抖动族如实报**。
- 环 4 做收官：台账回写、链路文档、README / task.md（§2 环 4 逐字授权）。

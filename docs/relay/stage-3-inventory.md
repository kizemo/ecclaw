# C19 · Stage 3 产物（实测对拍：正例 + 乱码负例 + 回归抽样）

- 链：`relay-chain-20261203-095429` · 标签 `[1203-0954]`
- 环：`relay-03of04` · session `57373c58-b249-4291-ae37-c52dd8329ac3`
- 计划文档：`docs/plan-relay-next16.md`
- 上游：`docs/relay/stage-1-inventory.md`（裁定 R1–R8）、`docs/relay/stage-2-inventory.md`（实施产物）
- 同名归档：C18 的 `docs/relay/stage-3-inventory.md` 已**先复制**为 `docs/relay/stage-3-c18-inventory.md`（未删原件）

---

## 0. 一句话结论

Stage 3 实测全绿：**正例（A1，源侧 UTF-8 ⇒ 新捕获逐字正确中文）通过；乱码负例（A2，源侧 GBK ⇒ 旧捕获乱码、新捕获回退成功）通过；幂等通过；方向 C 负例复现通过；R6 ASCII 镜像逐字通过；自测 142/0 + 72/0；3 套 REAL 抽样零新增红点**（唯一红点族的一个抖动断言由红转绿，非回归）。**产品码与套件零改动**（本环 `tools/**` 只读+执行，未做任何编辑）。

---

## 1. 写集核对（Stage 3 声明写集内）

本环**新增/写入**的仓内文件：

| 文件 | 性质 |
|---|---|
| `docs/relay/stage-3-inventory.md` | 本环 C19 产物（本文件） |
| `docs/relay/stage-3-c18-inventory.md` | C18 同名产物**归档副本**（复制，未删原件） |
| `docs/relay/c19-stage3-*.json` | 台账 patch 文件（走闸门，ASCII JSON） |

仓外临时产物：`C:/Temp/ecclaw-verify/c19-stage3/`（探针、跑批日志、差分器输出、夹具世代清单）。

`tools/**` 本环**只读 + 执行**，零编辑（Stage 2 的 5 个工具文件改动为上游产物，本环未动）。
**明确未触碰**：`electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/regress-diff*.cjs`、`tools/fixtures/**`、`tools/fixture-guard.cjs`、`docs/relay/*.ps1`、`package.json`。
**零 git 写操作**（commit/push/tag/stash/checkout 属人工验收点，本环未执行）。

---

## 2. 正负例对拍（**修正后的判定口径**，探针 `C:/Temp/ecclaw-verify/c19-stage3/probe.cjs`）

### 2.1 口径修正说明（承接 Stage 2 的 exit 3）

Stage 2 的第一版探针错把「**A1 旧捕获必须乱码**」写成通过条件，故退出码 3。按裁定 R5 的设计意图（把 `.ps1` **源侧**统一成 UTF-8），A1 的旧捕获**本来就不该乱码** —— 它不乱码**恰恰证明 R5 生效**。本环口径修正为：

- **正例** = A1 新捕获（`decodePsOutput`）解出逐字正确中文；
- **乱码负例** = A2 **旧捕获**（`encoding:'utf8'`）乱码 **且** A2 **新捕获**仍逐字正确中文（GBK 回退在真实字节上生效）；
- **不得**把「A1 旧捕获乱码」当通过条件。

### 2.2 构造纪律

**复制仓内文件再删行**（BOM 随复制保留），**绝不手工拼 BOM** —— PS5.1 读无 BOM 的 UTF-8 `.ps1` 会按 GBK 读、吞 LF、读坏中文注释（phase92 端口漂同根因，Stage 2 已实测复现）。

| 例 | 构造 | BOM | LF | CRLF | bytes | 含 UTF-8 输出编码行 |
|---|---|---|---|---|---|---|
| **A1** | 仓内 `tools/start-sandbox-electron.ps1` 的**逐字副本** | true | 80 | **0** | 5206 | true |
| **A2** | 同一副本**删掉那一行** | true | 79 | **0** | 5145 | false |

A2 比 A1 **恰少 61 字节**（行文本 60 + LF 1）⇒ 删除是字节级精确的、其余字节未动。

### 2.3 A1 正例（源侧 UTF-8）

- stderr 首字节：`e6 89 be e4 b8 8d e5 88 b0 20 65 6c` ⇒ `找不` 的 **UTF-8** 编码。
- 新捕获（`decodePsOutput` / `decodePsStderr`）：`找不到 electron.exe：C:\...\electron.exe（先 npm install）` + PS 位置行 ⇒ **逐字正确中文**，无 U+FFFD、无 mojibake。
- 旧捕获（`encoding:'utf8'`）：**同样逐字正确** ⇒ 这是 **R5 生效的直接证据**，不是缺陷。

### 2.4 A2 乱码负例（源侧回落 GBK）

- stderr 首字节：`d5 d2 b2 bb b5 bd 20 65 6c 65 63 74` ⇒ `找不到 elec` 的 **GBK** 编码。
- 旧捕获（`encoding:'utf8'`）：`�Ҳ��� electron.exe��…` ⇒ **乱码（含 U+FFFD）** ⇒ 问题客观存在。
- 新捕获（`decodePsOutput`）：`找不到 electron.exe：C:\...\electron.exe（先 npm install）` ⇒ **逐字正确中文** ⇒ **GBK 回退兜底在真实字节上生效**。

### 2.5 幂等

| 项 | 结果 |
|---|---|
| A1 连跑 3 次 ⇒ 原始 stderr 字节逐字一致 | PASS |
| A1 连跑 3 次 ⇒ 解码文本逐字一致 | PASS |
| A2 连跑 2 次 ⇒ 解码文本逐字一致 | PASS |

### 2.6 探针总计

6 组、约 30 条断言 ⇒ **ALL PROBES PASS**（exit 0）。输出转录：`C:/Temp/ecclaw-verify/c19-stage3/probe-output.txt`。

---

## 3. 方向 C 负例（Node 产物 ⇒ PS 读，仍乱码）

造一个 UTF-8 中文产物 `summary-cn.txt`，让 PS5.1 读：

| 读法 | 结果 |
|---|---|
| `Get-Content -Raw`（默认代码页） | `绔彛娈嬬暀锛氳皟璇曠鐙?9238 浠?LISTENING 路 娈嬬暀杩涚▼=1234 路 宸插皾璇曞缃疆娆?2` ⇒ **乱码** |
| `Get-Content -Raw -Encoding UTF8` | `端口残留：调试端口 9238 仍 LISTENING · 残留进程=1234 · 已尝试处置轮次=2` ⇒ **正确** |

⇒ 方向 C 的乱码**客观存在且本轮不改**（裁定 R3；C19 目标只覆盖方向 A/B）。这条负例同时证明 **R6 的 ASCII 镜像确有存在价值**：即使中文在某条边界上失真，四个关键事实仍以 ASCII 可读。

---

## 4. R6 ASCII 镜像（纯函数校验，不起 Electron）

`buildPortResidueWarning(9238, true, [111,222], 2)`：

- **stdout**：`!! 端口残留：调试端口 9238 仍 LISTENING · 残留进程=111,222 · 已尝试处置轮次=2 [ascii port=9238 still=LISTENING pids=111,222 rounds=2]`
  ⇒ 中文四项（端口号 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次）**逐字保留** + 行尾 ASCII 镜像四项齐备。
- **summary entry**：`端口 9238：仍 LISTENING · 残留进程=111,222 · 已尝试处置轮次=2`
  ⇒ **不含** `[ascii` ⇒ 差分器基线红线（entry 逐字不变）成立。

---

## 5. 自测复跑（本环重跑，非引用上游）

| 命令 | 结果 |
|---|---|
| `node tools/run-gui-suites-selftest.cjs` | **PASS 142 / FAIL 0**（含 T18 组 32 条全绿） |
| `node tools/regress-diff-selftest.cjs` | **PASS 72 / FAIL 0**（逐字不变） |

⇒ MCP 工具数恒为 **27**（产品码零改动的直接结果）。

---

## 6. 回归抽样（R8：N=3 REAL，含 ≥1 套 8898 依赖）

### 6.1 命令与夹具前置

```
ECCLAW_LOG_DIR=C:/Temp/ecclaw-verify/c19-stage3/real3-log \
  node tools/run-gui-suites.cjs phase95 phase124-gui poll-subscribe
```

- 跑批器 **preflight 自动探测并起夹具**（phase122 教训已内建）：`夹具 8898：state=fresh action=started pid=272312 creationDate=2026-12-03T10:34:30.310+08:00`。
- 世代清单落 `C:/Temp/ecclaw-verify/c19-stage3/real3-log/fixture-generation.json`。
- 8897 本轮未被选中套件需要（`phase122` 的 8898 mock 依赖由 `poll-subscribe` 覆盖，8897 不在其中）。
- 选中 4 个套件（`phase95` 选中伴随套件 `phase95-workbench-e2e.cjs`）。

### 6.2 逐套对拍（基线 = C13 run191 L1 全量）

| 套件 | 本轮实测 | C13 run191 基线 | 判定 |
|---|---|---|---|
| `phase124-gui-e2e.cjs` | PASS=20 FAIL=0 SKIP=0 | 20 / 0 | ✅ 一致 |
| `phase95-e2e.cjs` | PASS=561 FAIL=0 SKIP=2 | 561 / 0 / 2 | ✅ 一致 |
| `phase95-workbench-e2e.cjs` | PASS=50 FAIL=0 SKIP=0 | 50 / 0 | ✅ 一致 |
| `poll-subscribe-e2e.cjs` | **PASS=5 FAIL=2 rc=1 class=FAIL** | **PASS=4 FAIL=3 rc=1** | ⚠️ 同红、计数变（4/3 → 5/2） |

尾部计账：`ZERO: 0` / `缺段: 0` / `豁免: 0` / `SKIP_HEAVY: 0`；合计 **636 PASS / 2 FAIL / 2 SKIP**（1 个套件有红）。

### 6.3 红点归因（**必须归因，不得静默接受**）

`poll-subscribe-e2e.cjs` 两轮的失败断言逐条比对：

| 断言 | C13 基线 | 本轮 | 归因 |
|---|---|---|---|
| `next_event#1 取到 observe 事件 · kind=page seq=…` | 红 | 红 | **同源同条既存红点**（非本轮引入） |
| `宿主事件页出现 observe 事件` | 红 | 红 | **同源同条既存红点**（非本轮引入） |
| `watch_stop 后不再产出新事件 · 残留 N 条，null=…` | 红（残留 5 条，`null=false`） | **绿**（残留 1 条，`null=true`） | **抖动项由红转绿** —— 残留事件条数与停机时序/环境相关，属**断言时序敏感**，非回归 |

**结论**：本轮无新增红点；唯一的「红→绿」是既存红点族里一个**时序敏感断言**的抖动。C19 本链**零产品码改动**（只改 `tools/**` 的捕获解码层与 `.ps1` 一行输出编码），不触碰事件产出/订阅逻辑，**该族红点与 C19 无因果关系**（与 C17-7.3 同族、已由 C18 复核过的既存态同源）。

---

## 7. 差分器输出要点（`tools/regress-diff.cjs`，jitter-aware）

命令：

```
node tools/regress-diff.cjs \
  C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt \
  C:/Temp/ecclaw-verify/c19-stage3/real3-log/gui-summary.txt \
  --logs=C:/Temp/ecclaw-verify/c19-stage3/real3-log \
  --prev-logs=C:/Temp/ecclaw-verify/c13-stage3-logs \
  --json=C:/Temp/ecclaw-verify/c19-stage3/regress-diff.json
```

| 字段 | 值 | 解读 |
|---|---|---|
| `suites` / `prevSuites` | 4 / 107 | 定向重跑，非全量 |
| `pass` / `fail` | 636 / 2 | 上轮 635 / 3 |
| `added`（新增红点） | **空** | **零新增红** |
| `mustRecheck`（待单跑复核） | **空** | 无需人工复核项 |
| `healed`（红点自愈） | `poll-subscribe-e2e.cjs: 4/3 → 5/2（1 红点自愈）` | 抖动项转绿，见 §6.3 |
| `lost` | 空 | 无红点丢失（不漏判） |
| `scope` | `targeted=true`、`picked=[phase95, phase124-gui, poll-subscribe]`、`selected=4`、`ran=4` | 定向口径生效 |
| `missing` / `missingOutside` | 103 项 | **定向重跑范围外**，非漏跑；`missingPlanned` 为空 ⇒ 计划内套件无一漏跑 |
| `logSources` | 4/4 全部 `via=候选序`、`ambiguity=null` | 日志来源解析无歧义 |

**L1 基线口径**：本链零产品码改动 ⇒ **L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（107 套，C13 run191）**；本环按计划文档只做定向抽样，**未跑全量 L1**。

---

## 8. 端口与进程收尾核验

| 端口 | 收尾状态 |
|---|---|
| 9223 | **EMPTY**（全程零触碰） |
| 9231 / 9238 / 9239 | **EMPTY**（9238 调试端口已释放） |
| 8897 | EMPTY（本轮套件不依赖） |
| 8898 | LISTENING pid=272312 —— **C18 口径：夹具默认留在位**（供下一环复用，非残留泄漏） |

残留 `electron.exe` 进程：**0 个**（`Win32_Process` 枚举结果为空）。

---

## 9. 诚实记录（本环未做 / 限制）

1. **未跑全量 L1**：本链零产品码改动，按计划文档只做 R8 要求的 N=3 定向抽样；全量 L1 基线沿用 C13 run191。
2. **`tools/fixture-guard.cjs --selftest` 未跑**：写集禁改但可执行，非必需项（夹具由跑批 preflight 自动按世代清单起，`fixture-generation.json` 已落盘）。
3. **方向 B（PS 捕获 Node 输出）仓内仍无调用点**：R2 的零代码改动结论在本轮维持；**人工规程**留给 Stage 4 成文。
4. **方向 C（PS 读 Node 产物）本轮仍乱码**：R3 裁定不改，本环只做负例取证；依赖 R6 的 ASCII 镜像保证关键信息可读。
5. **未做任何 git 写操作**：commit/push 属人工验收点。
6. **A1 旧捕获不乱码**：这是**正确行为**（R5 生效），已在 §2.3 如实标注，避免下游误读为回归。

---

## 10. 证据文件索引

| 路径 | 内容 |
|---|---|
| `C:/Temp/ecclaw-verify/c19-stage3/probe.cjs` | 正负例对拍探针（修正后口径） |
| `C:/Temp/ecclaw-verify/c19-stage3/probe-output.txt` | 探针完整输出（ALL PROBES PASS） |
| `C:/Temp/ecclaw-verify/c19-stage3/a1/`、`a2/` | 由仓内 `.ps1` 派生的两份临时副本（BOM 保留） |
| `C:/Temp/ecclaw-verify/c19-stage3/real3-log/gui-summary.txt` | 本轮 4 套件 summary |
| `C:/Temp/ecclaw-verify/c19-stage3/real3-log/gui-*.log` | 各套件逐条断言日志 |
| `C:/Temp/ecclaw-verify/c19-stage3/real3-log/gui-run-scope.json` | 定向重跑范围记录 |
| `C:/Temp/ecclaw-verify/c19-stage3/real3-log/fixture-generation.json` | 夹具世代清单（8898） |
| `C:/Temp/ecclaw-verify/c19-stage3/regress-diff.json` | 差分器输出（added 空 / healed 1） |
| `C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt` | L1 全量基线（对照） |
| `C:/Temp/ecclaw-verify/c13-stage3-logs/gui-poll-subscribe-e2e.log` | 基线红点原文（归因用） |

---

## 11. 下一环（Stage 4 · 收尾与交接）义务

1. **补 R2 的人工规程**（方向 B：PS 侧捕获 Node 输出时的编码口径）与本链「源侧 UTF-8 + 捕获侧 GBK 回退兜底」双保险口径的成文说明。
2. **全链收口**：C19 目标（跑批日志捕获代码页统一、消除 C17-7.3 中文告警乱码）逐条对照 `docs/plan-relay-next16.md` 验收。
3. **台账终态**：`current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（**不得**自行加长 `max_stages`）。
4. **下一批计划**：产出 `docs/plan-relay-next17.md` 候选（**只写文档，不起链** —— 起链是人的动作）。
5. **Git 写操作（commit / push / tag）仍是人工验收点**：本链全程未执行，Stage 4 也不得执行。
6. **零产品码 / 零套件改动**的红线在本环仍然成立，Stage 4 收尾时复核 `git status` 不得出现 `electron/**`、`src/**`、`resources/**`、`tools/suites/**` 的改动。

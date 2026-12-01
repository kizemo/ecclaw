# Stage 1 · C14 取证与口径裁定（产品码零改动）

> 链 `relay-chain-20261201-081602` · link `relay-01of04` · session `bff6a619-118a-43b7-8ebb-c271db5ec743`
> 目标：让 `tools/regress-diff.cjs` 直接消费跑批器的 `gui-summary.txt` 与 `gui-<suite>.log`，
> 消除「条件 SKIP 被误报成断言缺失/必须单跑复核」与「计数口径漏计无法自动校正」。
> 本阶段**产品码零改动**；结论均带 `file:line` + 真实复现输出。
> ⚠ 本文件覆盖了 C13 的同名产物；C13 版已按仓内既有惯例归档为 `docs/relay/stage-1-c13-inventory.md`
> （先例：C13 提交时同样把 C12 的同名件存成 `stage-1-c12-inventory.md`），且旧内容在 git `4eaf630` 里。

---

## 1. 写集与边界

| 项 | 内容 |
|---|---|
| 本阶段写集 | `docs/relay/stage-1-inventory.md`（本文件）+ `docs/relay.json`（仅经 `relay-ledger.ps1` 闸门） |
| 产品码 / 套件 / 跑批器 | **零改动**（`electron/` `src/` `resources/` `tools/suites/` `tools/run-gui-suites.cjs` 一行未动） |
| git 写操作 | **零**（commit/push 是人工验收点） |
| 基线 | C13 链（HEAD `4eaf630`）；本链不触产品码 ⇒ **不跑全量 L1** |

---

## 2. 逐条取证（file:line）

### 2.1 跑批器侧（产物侧）

| # | 事实 | 位置 |
|---|---|---|
| P1 | 日志目录 = `ECCLAW_LOG_DIR` 或缺省 `C:/Temp/ecclaw-verify` | `tools/run-gui-suites.cjs:34` |
| P2 | 跑批锁同目录 `gui-runner.lock` | `tools/run-gui-suites.cjs:35` |
| P3 | summary 行 = `<套件文件名（含 .cjs）>: PASS=x FAIL=y` + 可选 ` SKIP=z` / `rc=` / `RC_FAIL=1` / `class=` / `phases=` | `tools/run-gui-suites.cjs:474-481` |
| P4 | **`SKIP=` 只在 skip>0 时写**（`if (agg.skip)`）⇒ 字段缺席 ≠ skip=0 | `tools/run-gui-suites.cjs:475` |
| P5 | 日志文件名 = `gui-<套件名去 .cjs>.log`（**不带 `.cjs`**） | `tools/run-gui-suites.cjs:488` |
| P6 | 日志尾追加 `断言合计：N PASS / M FAIL[/ K SKIP]` ⇒ **日志口径 == summary 口径**（跑批器故意保证） | `tools/run-gui-suites.cjs:489-491` |
| P7 | 总汇总落 `<LOG_DIR>/gui-summary.txt` | `tools/run-gui-suites.cjs:628` |

### 2.2 差分器侧（消费侧）

| # | 事实 | 位置 |
|---|---|---|
| D1 | `--prefix` 缺省从 cur 摘要文件名取 `/run\d+/`，取不到回落字面量 `run` | `tools/regress-diff.cjs:46` |
| D2 | summary 解析正则只吃 `PASS=`/`FAIL=` ⇒ **summary 自带的 `SKIP=` 被丢弃** | `tools/regress-diff.cjs:52` |
| D3 | 日志路径 = `path.join(logsDir, \`${prefix}-${name}.log\`)`，`name` 是**摘要键原文（含 `.cjs`）** | `tools/regress-diff.cjs:117`（misc）、`:146`（lost） |
| D4 | `scanLog` 先找尾部 5 行的 `N PASS / M FAIL[/ K SKIP]` 收尾行，否则数 `[*] PASS`/`PASS:` 行首 | `tools/regress-diff.cjs:63-84` |
| D5 | `scanLog` 的 SKIP 计数 = 行首匹配 `[*] SKIP` 或裸 `SKIP` 的行数 | `tools/regress-diff.cjs:67-70` |
| D6 | lost 分支：`rec.skip>0` ⇒「条件跳过，非回归」；否则 ⇒「无 SKIP 记录 → 断言缺失/套件中途挂，**必须单跑复核**」 | `tools/regress-diff.cjs:144-159` |
| D7 | misc 分支：`PASS=0&&FAIL=0` ⇒ 日志可读则「按原始日志校正」，否则「计数口径漏计，读原始日志确认」 | `tools/regress-diff.cjs:115-126` |
| D8 | prev 侧无 0/0 检测 ⇒ **上轮记 0/0、本轮有计数的套件在所有分档里静默消失**，且上轮 PASS 总数被少算 | `tools/regress-diff.cjs:102-163`（只有 `cur` 的 0/0 进 misc） |

### 2.3 不一致合并结论

| 编号 | 不一致 | 后果 |
|---|---|---|
| **X1** | 跑批器写 `gui-<base>.log`（base=摘要键去 `.cjs`）；差分器找 `<prefix>-<摘要键>.log`（含 `.cjs`） | **即便 prefix 对上也不命中** ⇒ 差分器永远读不到原始日志 |
| **X2** | prefix 从 cur 摘要名取 `/run\d+/`；跑批器产物叫 `gui-summary.txt`（无 `run`） | prefix 落 `run` ⇒ 候选名整体错一截 |
| **X3** | summary 行自带 `SKIP=z`，差分器不读（D2） | 有第一手证据却被迫依赖日志命名 ⇒ X1/X2 未修时**必然误报** |
| **X4** | prev 侧 0/0 无桶（D8） | 上轮漏计项**静默消失**（见 §3.3） |

### 2.4 野外并存的日志命名（真实目录实证）

| 约定 | 实例 | 来源 |
|---|---|---|
| A `gui-<base>.log` | `gui-phase96-e2e.log` | 跑批器当前（P5） |
| B `<prefix>-<key>.log`（**含 `.cjs`**） | `run190-phase96-e2e.cjs.log` | C12 手工重命名目录 `C:/Temp/ecclaw-verify/run190-logs/`（107 个，`ls` 实证） |
| C `gui-<key>.log`（含 `.cjs`） | `gui-phase96-e2e.cjs.log` | C13 一次性镜像目录 `c13-stage3-difflogs/`（107 个） |

**C13 写过一个仓外一次性镜像脚本绕过本 bug**（`C:/Temp/ecclaw-verify/c13-mirror-logs.cjs`，原文注释：
「mirror gui-<suite>.log to gui-<suite>.cjs.log so the unmodified tools/regress-diff.cjs … can read the raw logs」）
⇒ 这不是猜测，是**已被实战绕过过的确定性缺陷**。

---

## 3. 真实复现（命令 + 真实输出，均已跑过）

### 3.1 复现 A：给了 `--logs` 也读不到日志 ⇒ 漏计项无法自动校正

```
node tools/regress-diff.cjs C:/Temp/ecclaw-verify/gui-summary-run190.txt \
  C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt \
  --logs=C:/Temp/ecclaw-verify/c13-stage3-logs --prefix=gui
```

实测输出（节选；全文存 `C:/Temp/ecclaw-verify/c14-repro-rawlogs.txt`）：

```
=== 原始 PASS=3263 FAIL=8（上轮 PASS=3206 FAIL=0）
=== 计数口径漏计 8 项（摘要 PASS=0 且 FAIL=0 → 读原始日志确认）
  - agent-guard-e2e.cjs: 摘要记 PASS=0 FAIL=0 → 计数口径漏计，读原始日志确认
  - agent-two-stage-e2e.cjs / login-state-e2e.cjs / phase4v-e2e.cjs
  - poll-subscribe-e2e.cjs / scope-e2e.cjs / two-stage-e2e.cjs / whitelist-e2e.cjs
```

⇒ **8 项全部停在空话上**：日志就在 `--logs` 目录里（108 个 `gui-*.log`），
但差分器按 `<prefix>-<key>.log` 找 ⇒ 一个都没命中 ⇒ **D7 的「按原始日志校正」分支永远不可达**。

### 3.2 复现 B：条件 SKIP 被误报成「必须单跑复核」（**本链要消除的头号误报**）

```
node tools/regress-diff.cjs C:/Temp/ecclaw-verify/gui-summary-run188.txt \
  C:/Temp/ecclaw-verify/gui-summary-run189.txt --logs=C:/Temp/ecclaw-verify --prefix=gui
```

实测输出（存 `C:/Temp/ecclaw-verify/c14-repro-lost-falsealarm.txt`）：

```
=== PASS 减少但 FAIL 未增 1 项（条件断言 SKIP / 断言缺失，需看原始日志）
  - phase96-e2e.cjs: 60/0 → 59/0（FAIL 未增但 PASS 少 1 条，无 SKIP 记录 → 断言缺失/套件中途挂，必须单跑复核）
```

**事实（同一批真数据）**：

- summary 行：`gui-summary-run188.txt:101` = `phase96-e2e.cjs: PASS=60 FAIL=0 SKIP=1`
  → `gui-summary-run189.txt:101` = `phase96-e2e.cjs: PASS=59 FAIL=0 SKIP=2`
  ⇒ **SKIP 从 1 涨到 2，PASS 少 1 完全由条件跳过解释**。
- 原始日志 `c13-stage3-logs/gui-phase96-e2e.log`：
  `:41` `[*] SKIP CDP 打桩拦 payload（window.ecclaw 被 contextBridge 冻结…） · patched=frozen` ·
  `:44` `[*] SKIP 发送有明确结果（内核在跑但 60s 内没回 —— 文案由纯函数断言兜底） · botBefore=0` ·
  `:63` `RESULT: 59 PASS / 0 FAIL / 2 SKIP` · `:65` `断言合计：59 PASS / 0 FAIL / 2 SKIP`

⇒ 差分器输出里的「**无 SKIP 记录**」是**事实错误**：SKIP 记录有三处（summary 字段 + 2 条日志行），
它没看到只因**按 D3 的名字找不到日志**（X1）⇒ 「必须单跑复核」清单被污染（C13 stage 4 §5 所述）。

### 3.3 复现 C：上轮 0/0 的套件**静默消失**（新发现，C13 未登记）

同一 run190→run191 对拍中，`agent-guard / agent-two-stage / login-state / phase4v / scope / two-stage`
这 6 个「上轮 0/0、本轮有计数」的套件，在**新增红点 / 自愈 / lost / 同名噪声 / 漏计 / 新增套件** 六个分档里
**一个都没出现**（`c14-repro-rawlogs.txt` 全文可查）⇒ 既不报红也不报口径问题，
且 `上轮 PASS=3206` 是**被少算的口径**（真值更高）。
⇒ 这是「计数口径漏计无法自动校正」的另一半：**cur 侧**有 misc 桶（但读不到日志），
**prev 侧**连桶都没有（D8）。

---

## 4. 口径裁定（Stage 2 必须逐条落地）

### 4.1 裁定 A — 套件名归一口径（归一只作用**文件名匹配**，不改 summary 键）

- **摘要键不得改**：摘要键 = 跑批器写的套件文件名（含 `.cjs`）。跨轮对拍靠「键逐字相同」配对（`:52`），
  改键会让 prev/cur 配不上。
- 派生两个名字，仅用于**文件名匹配**：`key` = 摘要键原文（`phase96-e2e.cjs`）；`base` = 去掉结尾 `.cjs`（`phase96-e2e`）。
- 前缀集合 `prefixes`（**确定顺序**）：① `--prefix` 显式值（若给）；② 由 cur 摘要文件名推导：
  `/run\d+/` 命中则取之（如 `run190`），**未命中回落 `gui`**（不再回落 `run`）；③ 追加 `gui`、`run` 保底，去重后保持顺序。
- **候选文件名序列（先按前缀、再按后缀形态，全序尝试，命中即用）**：

  | 序 | 形态 | 命中场景 |
  |---|---|---|
  | 1 | `<p>-<base>.log` | 跑批器当前约定 `gui-phase96-e2e.log`（P5） |
  | 2 | `<p>-<key>.log` | 历史约定 `run190-phase96-e2e.cjs.log` / 镜像 `gui-phase96-e2e.cjs.log`（约定 B/C） |
  | 3 | `<p>-<base>.cjs.log` | 少见变体（防御） |

  遍历 = 对 `prefixes` 每个 p 依次试 1→2→3。例：cur=`gui-summary.txt` ⇒ prefixes=`[gui, run]` ⇒ 先试 `gui-phase96-e2e.log` ✔。
- **兜底（仅 1~3 全不命中时）**：在 `--logs` 目录扫 `*<base>.log`；**恰好一个**命中 ⇒ 采用；
  **多个**命中 ⇒ 判「日志歧义」，显式列出候选，**不猜**（输出记「日志来源：歧义」）。

### 4.2 裁定 B — 命中可见性（「每个套件的日志来源可见」是 C14 硬指标）

- 对**每个**被考察的套件输出一行：`日志来源：<绝对路径>` 或 `日志来源：未找到（候选全不命中：…）`。
- 「未找到」**不等于**「无 SKIP」，也**不等于**「必须单跑复核」（见 4.3/4.4）。
- `--json` 新增 `logSources`：每套 `{name, path, found, candidates[], ambiguity?}`。

### 4.3 裁定 C — 「什么算条件 SKIP」（lost 分支，D6 重写）

SKIP 计数来源，**按优先级**：① **摘要行的 `SKIP=z` 字段**（P3/P4）——第一来源，与日志同口径（P6），**零依赖**；
② **日志 SKIP 行数**（D5）——第二来源，日志可读时其收尾行同时给出精确 skip 值。

**skip 必须三态，不能把「字段缺席」当成 0**：

| 情形 | skip | 判定 |
|---|---|---|
| 摘要行有 `SKIP=z`（z≥1） | 已知 ≥1 | **条件跳过，非回归**（`mustRecheck=false`）。若 `cur.PASS+cur.SKIP == prev.PASS+prev.SKIP` ⇒ PASS 的减少被**完全解释**，输出标注「PASS+SKIP 恒定」；不等 ⇒ 标注差额 |
| 摘要行**无** `SKIP` 字段 **且** 日志可读 | 日志收尾行给精确值 | skip>0 ⇒ 同上（**非回归**），但标注「口径不一致：摘要未记 SKIP，日志有 K 条」；skip=0 ⇒ 见下 |
| 摘要行**无** `SKIP` 字段 **且** 日志不可读 | **未知** | 判「**无法判定**（SKIP 口径未知 + 日志缺失）」⇒ **不得**判「断言缺失」，**不得**进「必须单跑复核」清单；单列「需人工确认」分档并显式记「未找到日志」 |

**「零 SKIP 且 PASS 掉了 ⇒ 断言缺失/套件中途挂 ⇒ 必须单跑复核」只在 skip **已知为 0** 时成立**
（摘要无 `SKIP` 字段**且**日志可读且日志 skip=0，或日志收尾行明确 `N PASS / M FAIL` 无 SKIP 段）。

> 为何不能把「摘要无 `SKIP=`」当 0：实测 `C:/Temp/ecclaw-verify/run169-summary.txt` 里 `SKIP=` 出现 **0 次**
> （旧跑批器不写该字段），而 run175 之后的摘要都带（P4 是后加的）。同一「无字段」在不同年代含义不同 ⇒ 必须三态。

### 4.4 裁定 D — 「什么算漏计」（misc 分支 D7 重写）+ 上轮侧补桶

- **cur 侧** `PASS=0 && FAIL=0`：日志**可读** ⇒ 按日志校正，写明「按原始日志校正：PASS=x FAIL=y SKIP=z（来源：<路径>）」；
  日志**不可读** ⇒ 单列为「**日志缺失**（未找到日志）」，**措辞不得含「必须单跑复核」**，归「需人工确认」；
  **不得**静默当成「无 SKIP」。
- **prev 侧**（新增桶，修 D8）：prev 行 `PASS=0&&FAIL=0` 而 cur 行有计数 ⇒ 属「上轮口径漏计」，
  现版本会**静默消失**。单列新分档「**上轮口径漏计（基线不可信）**」；prev 日志可读则一并校正上轮基线，
  否则标注「上轮基线不可信，需人工确认」。**不改变**既有分档语义，只新增可见性。

### 4.5 裁定 E — 红点归属三档与既有判据**一字不改**

- 三档（相关族→必须单跑 / 同名同数→既有噪声 / 同名不同数→新增红点必须单跑）保持现状；
  第一百零三阶段的老 bug（同名不同数被误判为「不必单跑」）**不得复发**。
- C14 只做两件事：**把已证实的条件 SKIP 移出「必须单跑复核」**（旧版此处是误报），
  **把「不可判定」移出「必须单跑复核」**（旧版此处也是误报）。
  ⇒ 不是放宽既有断言，而是把**误报改准**；既有红点归属判据零改动。

### 4.6 裁定 F — CLI 向后兼容

- `--logs` / `--prefix` / `--related` / `--json` 语义不变，老用法不报错、退出行为不变。
- `--prefix` 显式优先；未给出按 4.1 推导，并把 `gui`/`run` 放进候选前缀序列
  ⇒ 旧目录（`run190-logs/`）用 `--prefix=run190` 或推导命中都能读。

---

## 5. Stage 2 写集（逐文件）

| 文件 | 动作 | 内容 |
|---|---|---|
| `tools/regress-diff.cjs` | **改** | ① 裁定 A 候选序解析 + 裁定 B 逐套「日志来源」可见性 + `--json` 增 `logSources`；② 裁定 C 的 SKIP 三态与 lost 分支重写；③ 裁定 D 的 cur 侧措辞修正 + prev 侧新分档；④ 裁定 E/F 保持兼容 |
| `tools/regress-diff-selftest.cjs` | **新增** | 纯 node、零依赖、**不起 Electron、不连夹具**；≥6 组命名组合自测（§6），独立跑通并输出 PASS/FAIL 明细 |
| `tools/run-gui-suites.cjs` | **不动（默认不并）** | 理由见 §8 |

**Stage 2 禁止**：改产品码 / 改套件 / 放宽既有断言 / 新建回归套件 / 引入任何依赖 / 动明文密码页 /
动会话持久化语义（`browserTabGroups`·`browserTabOrder`·`host-session.json`·`host-history.json`·
`host-downloads.json`·`host-clear-data-prefs.json`）。
**Stage 2 验收**：`pnpm typecheck` 通过、`pnpm build` 通过、MCP 工具数恒 27、
自测 PASS 明细与差分器实跑输出**贴真实原文**进 `docs/relay/stage-2-inventory.md`。

---

## 6. 自测矩阵（Stage 2 必须覆盖）

| 组 | 场景 | 断言 |
|---|---|---|
| T1 | 跑批器约定 `gui-<base>.log` | 命中该文件；输出打印其绝对路径 |
| T2 | 历史约定 `<prefix>-<key>.log`（含 `.cjs`） | 命中该文件 |
| T3 | 摘要键带 `.cjs` / 日志名不带 | 命中的是 `gui-<base>.log`，不是 `<prefix>-<key>.log` |
| T4 | 摘要键不带 `.cjs`（人工摘要） | 仍能命中 `gui-<base>.log` |
| T5 | 目录内**多个前缀**并存（`gui-x.log` + `run7-x.log`） | 按裁定 A 顺序命中确定的一个；打印命中路径；不报错 |
| T6 | **日志缺失** | 显式记「未找到日志」；**不得**出现「必须单跑复核」；lost 项落「需人工确认」 |
| T7 | 条件 SKIP（摘要带 `SKIP=2`）+ 日志缺失 | 判「条件跳过，非回归」，`mustRecheck=false`（**核心误报点**） |
| T8 | 零 SKIP（摘要无 `SKIP` 字段 + 日志可读且 skip=0）+ PASS 掉 | 判「断言缺失/套件中途挂」，`mustRecheck=true` |
| T9 | prev 侧 0/0、cur 侧有计数 | 落「上轮口径漏计（基线不可信）」，**不静默消失** |
| T10 | 摘要无 `SKIP` 字段 + 日志不可读 | 判「无法判定」⇒ 不进「必须单跑复核」，落「需人工确认」 |
| T11 | 旧用法回归（`--related`/`--prefix`/`--json`） | 不报错、输出结构兼容 |

每组断言必须同时判「解析结果」与「**是否误报**」（T7/T10 是本链核心断言）。

---

## 7. Stage 3 对拍用的**真实**数据路径（含对计划书的更正）

计划书 §Stage 3 写「`C:/Temp/ecclaw-verify/gui-summary.txt` + 同目录 113 个 `gui-*.log`」。
**实测该文件已被覆盖、不是全量摘要**，照抄会拿 8 行摘要去对拍。真实路径（全部实测存在）：

| 用途 | 真实路径 | 实测内容 |
|---|---|---|
| 上轮摘要（run190） | `C:/Temp/ecclaw-verify/gui-summary-run190.txt` | 107 行；3206 PASS / 0 FAIL；**8 套件记 0/0**；phase96 = 59/0 SKIP=2 |
| 本轮摘要（run191 = C13 新基线） | `C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt` | 107 套；**3263 PASS / 8 FAIL / 5 SKIP**；3 套红：phase3r(30/1)·poll-subscribe(4/3)·whitelist(1/4) |
| 本轮原始日志 | `C:/Temp/ecclaw-verify/c13-stage3-logs/`（108 个 `gui-*.log`） | 约定 A |
| 上轮原始日志 | `C:/Temp/ecclaw-verify/run190-logs/`（107 个） | 约定 B（`run190-<key>.cjs.log`）⇒ **多前缀正样本** |
| C13 镜像（约定 C） | `C:/Temp/ecclaw-verify/c13-stage3-difflogs/`（107 个 `gui-<key>.cjs.log`） | 第二个正样本 |
| 本阶段复现存档 | `c14-repro-rawlogs.txt` · `c14-repro-lost-falsealarm.txt` | 差分器真实输出 |

> `C:/Temp/ecclaw-verify/gui-summary.txt` 当前只有 **8 行**（C13 的 8 套件定向重跑覆盖了它）；
> `C:/Temp/ecclaw-verify/` 根目录有 110 个 `gui-*.log`（多轮混合）。Stage 3 **不得**用这两者做全量对拍。

**Stage 3 三条必达成**：① 条件 SKIP 不再被误报为「必须单跑复核」；
② 计数口径漏计项能被日志自动校正（或明确判为「日志缺失」，不得含糊）；③ 每个套件的日志来源可见。

---

## 8. 残余风险 / 下一链候选

- **本链不并跑批器改名**：改 `tools/run-gui-suites.cjs` 的日志命名会波及既有日志消费者
  （历史产物 `docs/relay/stage-3-l1-diff.md` 等按 `gui-<suite>.log` 引用；`run190-logs/` 由人工重命名而来）
  ⇒ 登记为**下一链候选**「跑批器日志命名统一（可选：同时产出一份别名）」——差分器支持多前缀后收益已不大。
- **口径三态**会把「摘要无 SKIP 字段 + 日志缺失」的 PASS 减少落到「需人工确认」而非「必须单跑复核」；
  修好命名后这类项自然消失（日志可读 ⇒ skip 已知），但若上轮日志已被覆盖仍可能落人工确认
  —— 这是**诚实降级**，不是回归。
- **prev 侧漏计桶**只能校正「日志还在」的套件；跑批器每轮覆盖同目录日志 ⇒ 上轮漏计项日志通常已被覆盖
  ⇒ 多数只能标注「基线不可信」。这是数据现实，不是工具缺陷。
- 其它下一链候选（C13 登记、本链未动）：phase3r 的 2000 上限口径 · whitelist 看门狗/票据终态诊断 ·
  poll-subscribe watch 过滤与排空 · C12 留项（`DetachedWindowControls` 收口 / 分离窗拖拽区 / 竖排标签栏族）。

---

## 9. 本阶段结论

1. **缺陷确证**（非转述）：X1/X2/X3/X4 共 **4 个可复现缺陷**，全部已在真数据上跑出（§3 三条命令 + 原文输出存档）。
2. **口径裁定完成**：A 命名归一 / B 命中可见 / C 条件 SKIP 三态 / D 漏计两桶 / E 红点三档不动 / F CLI 兼容。
3. **Stage 2 写集 = 2 个文件**（`tools/regress-diff.cjs` 改 + `tools/regress-diff-selftest.cjs` 新增），
   跑批器**不动**，产品码**零改动**。
4. 本阶段未触产品码 ⇒ **不跑全量 L1**；Stage 3 用 §7 的真实路径对拍。

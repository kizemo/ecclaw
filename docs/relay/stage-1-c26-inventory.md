# C26 · 环 1 —— 取证与口径裁定（世代清单加 `previousState` · 零改动）

> 链 `relay-chain-20261204-213355` · 标签 `[1204-2133]` · 环 1/4（`relay-01of04`）· session `102c66a4-aae6-4186-9c87-bb77af5c6843` · 2026-12-04 21:33 起
> 台账起点核验：`status=running`、`current_stage=1`、`max_stages=4` ✓（`docs/relay.json` 原文 + `relay-ledger.ps1 -Action status`：`sha256=C7F3A2199D8A2437C18FBF28629FBCCD3B8AD7F5CA9259029A9F256C4B6E5928`）。
> 计划文档：`docs/plan-relay-next23.md`（目标确认 B33 + 四环设计 + **三个待裁口径**）。
> 本环**零改动**：`tools/**` / 产品码 / 套件 / `.ps1` 未写一字节；只读取证 + 实跑探针 + 落盘本产物。
> **归档先行**：C25 的 `stage-1-inventory.md`（2026-12-04 20:17，sha256 `d0b89c89…0f06`）**已被覆盖前复制为 `stage-1-c25-inventory.md`**（复制不删原件；副本 sha256 逐字相同）。
> 理由与先例：环 1 现在就要写 `stage-1-inventory.md`，若等环 4 再归档，C25 环 1 产物会被覆盖丢失；
> **C25 环 1 对 C24 做过同样的事**（见 `stage-1-c25-inventory.md` 第 6 行脚注）。
> ⇒ **环 4 只需核对四份 `-c25` 副本齐备**（本环已落第 1 份；2/3/4 仍待环 4 从 `stage-{2,3,4}-inventory.md` 复制）。
> 探针与证据全在 `C:\Temp\c26-stage1-probe\`（红线：不删）。

---

## 0. 本环零改动的自证

| 判据 | 实测 | 时点 |
|---|---|---|
| `git status --porcelain --untracked-files=all` | 7 个 untracked：`docs/plan-relay-next23.md` · `docs/relay.json`（本链活台账 + 计划文档）· `electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`（**5 个链前遗留，既不提交也不删**） | 2026-12-04 21:36 |
| 跟踪文件 diff | **空**（无任何 tracked 文件被改动） | 同上 |
| 落盘产物 | `docs/relay/stage-1-inventory.md`（本文件）+ `docs/relay/stage-1-c25-inventory.md`（C25 留存副本）+ `C:\Temp\c26-stage1-probe\*`（环外证据） | 同上 |

**写集越界判定：无。** 本环只写 `docs/relay/` 下的产物与台账 patch，未触碰 `tools/`、产品码、套件、`.ps1`。

---

## 1. 取证：八个处置分支 + force 路径（逐条复核 + 实跑）

### 1.1 复核方法

- **读码**：`tools/fixture-guard.cjs` 全文（911 行）。
  - `classifyOwnerState`（L212-219）—— 四分类的**唯一**判定点。
  - `ensureFixture`（L390-497）—— 处置分支；`base` 对象 L397-408；分类与 force 降级 L409-411。
  - `preflight`（L510-546）—— 逐端口跑 `ensureFixture`，结果**原样**塞进 `manifest.fixtures[port]`（L529）。
  - `writeGenerationManifest`（L362-368）—— 落 `LOG_DIR/fixture-generation.json`。
  - `buildAbortPayload`（L549-564）—— 中止标记载荷，**逐字段复制** `state`/`action`/`pid`/`creationDate`/`reason`。
- **实跑探针**：`C:\Temp\c26-stage1-probe\probe.cjs`（环外，**未入库**）——
  复用 `tools/fixture-guard.cjs` 导出的 `preflight()`，**注入假属主 / 假停机 / 假起夹具 / 假等释放**
  ⇒ **零真实端口探测、零进程终止、零 Electron**。
  产物：`C:\Temp\c26-stage1-probe\branch-matrix.json`（9 条分支的完整记录形状）。
  红线：`C:\Temp` 遗留**一律不删**。

### 1.2 实跑结果（现状 · `previousState` 缺口 = **0/9**）

| 分支 | 场景 | 处置后 `state` | `action` | 现状有 `previousState`？ |
|---|---|---|---|---|
| B1 | 端口无属主 ⇒ 起夹具 | `fresh` | `started` | ❌ 缺 |
| B2 | 属主本轮新鲜 ⇒ 不动 | `fresh` | `none` | ❌ 缺 |
| B3 | 属主是夹具但陈旧 ⇒ 精确停 + 重起 | `fresh` | `restarted` | ❌ 缺 |
| B4 | 属主非夹具 ⇒ foreign 不杀 | `foreign` | `aborted` | ❌ 缺 |
| B5 | 陈旧 ⇒ **精确停失败** | `failed` | `aborted` | ❌ 缺 |
| B6 | 陈旧 ⇒ **停后端口未释放** | `failed` | `aborted` | ❌ 缺 |
| B7 | 缺失 ⇒ **起夹具失败** | `failed` | `aborted` | ❌ 缺 |
| B8 | `force=true` 且属主本轮新鲜 ⇒ 降级后重起 | `fresh` | `restarted` | ❌ 缺 |
| B9 | `force=true` 且属主陈旧 ⇒ 重起 | `fresh` | `restarted` | ❌ 缺 |

**现状记录形状（字段投影 · 环 3 的逐字节对拍基线）**

- 顶层（9/9 一致）：`generationId` · `roundId` · `roundStartedAt` · `checkedAt` · `logDir` · `fixtures` · `verdict`
- 单夹具记录（**13 键**，9/9 一致）：
  `port` · `scriptPath` · `scriptSha256` · `repoCopySha256` · `tempCopySha256` · `drift` · `pid` · `name` ·
  `creationDate` · `startedAt` · `state` · `action` · `reason`
  ⇒ **无 `previousState`** ⇒ 纯增量落点，无字段名撞车。

### 1.3 现状的两处「静默」（本链要消掉的正是这两处）

1. **B3 vs B8 不可区分**：`state=fresh` + `action=restarted` **完全同形**。
   B3 的真相是「上一代残留被换掉」，B8 的真相是「本轮新鲜、只是被 `force` 要求重起」。
   机器读清单**无法**分辨 ⇒ 「被重起的陈旧夹具读起来像 fresh」正是此。
2. **B5 / B6 / B7 不可区分**：`state=failed` + `action=aborted`，`reason` 是自由文本。
   「上一代残留停不掉」与「本来就没有夹具」在机器眼里同形 ⇒ 中止记录里世代信息**全灭**。

### 1.4 force 路径的可达性（重要事实）

- `preflight` 的 `force` 只由 CLI `restart` 动作传入（`tools/fixture-guard.cjs` L885 `force: action === 'restart'`）。
- **跑批器路径不传 force**（`tools/run-gui-suites.cjs` L886-892 的 `fg.preflight({...})` 无 `force` 键 ⇒ 默认 false）。
  ⇒ **force 路径只在人工/脚本显式 `node tools/fixture-guard.cjs restart` 时出现**；
  且 `force` 只作用于**本轮已存在**的属主（L411 只在 `state === 'fresh' || state === 'stale'` 时降级，
  `missing` / `foreign` 不受影响）。

---

## 2. 三条裁定（含「为什么」）

### 裁定 1 · force 降级路径 ⇒ `previousState` 记**原始分类**（force 之前）

**裁定**：`previousState` = `classifyOwnerState()` 的**原样返回值**。
B8 ⇒ `previousState = 'fresh'`（**不是** `'stale'`）；B9 ⇒ `'stale'`；其余分支 = 各自的原始分类。

**判据**：目标句逐字要求「记录该轮处置之前（**分类判定那一刻**）的世代分类」。
分类判定**只发生一次**，发生在 `classifyOwnerState()`（L410）；`force`（L411）**不是重新分类**，
它只是把**处置分支**从「不动」改成「精确停 + 重起」。

**理由（三条）**

1. **事实 vs 策略的分离**：`previousState` 是**证据面**字段（端口属主在本轮起点时的世代归属）；
   `force` 是**策略面**（本轮无条件重起）。策略不得污染事实字段。
2. **伪陈述问题**：B8 的属主 `CreationDate` 落在本轮起点 ±2 s 内 ⇒ 它**就是**本轮的新鲜夹具。
   记成 `'stale'` 等于向机器断言「上一代残留占着端口」，会触发**误归因上一轮**、误报警。
   这与 `state` 的既有语义（处置后终态）不冲突——`state` 本来就不承诺是分类。
3. **可判读性**：`(previousState, action)` 二元组**唯一**决定「为什么动」：
   - `(stale, restarted)` ⇒ 上一代残留被换掉（真·陈旧夹具问题）；
   - `(fresh, restarted)` ⇒ 本轮新鲜，被 `force` 要求重起（操作者主动动作，**不是**环境问题）；
   - `(fresh, none)` ⇒ 本轮新鲜，不动；
   - `(missing, started)` ⇒ 本来没有，本轮起的。
   旧清单里前两组**完全同形**——这正是 C26 要消掉的静默。

**对下游读者的含义**：`previousState` = 「判定那一刻的分类（事实）」；`state` = 「处置后的终态」；
`action` = 「处置动作」。三者合起来才是完整叙事；`previousState` 单独**不**足以断言「环境有问题」。

### 裁定 2 · 取值域 = **四值**（`missing` / `fresh` / `stale` / `foreign`），**不含 `failed`**

**裁定**：`previousState ∈ {missing, fresh, stale, foreign}`；
`failed` **永不**出现在 `previousState` 里（`failed` 只出现在 `state` 里，既有语义不动）。

**理由**

1. `classifyOwnerState()` 的返回域就是这四值（L213-218）⇒ `previousState` 与分类函数**同域**，
   「previousState = 分类判定结果」的定义才成立。
2. `failed` 是**处置后终态**（起夹具失败 / 停机失败 / 端口未释放），**不是分类**。
   把处置终态塞进「previousState」会让字段语义自相矛盾（它描述的是「处置之前」，处置后才有 failed）。
3. 断言口径：环 2 的新断言写死 `['missing','fresh','stale','foreign'].includes(f.previousState)`
   **且** `f.previousState !== 'failed'`。

### 裁定 3 · 载体范围 = **两个都进**（世代清单 **+** 中止标记载荷）

**裁定**：`previousState` 同时进 `LOG_DIR/fixture-generation.json`（每条夹具记录）
**和** `LOG_DIR/gui-run-abort.json`（`buildAbortPayload` 的每条 fixture 条目）。

**理由（四条）**

1. **同轮两份产物必然同时存在**：`preflight` 的 `writeGenerationManifest`（L544）在 `return` 之前
   **无条件**执行 ⇒ 即使 fail-closed（`verdict=aborted`），世代清单也落了盘。
   只改其一会让**同一条夹具记录**在两份产物里形状不同，读者得按文件名猜字段在哪 —— 徒增口径。
2. **静默最重的地方正是中止记录**：B5/B6/B7 的 `state` 全是 `failed`，世代信息全灭；
   `previousState` 是区分「上一代残留停不掉」与「本来就没有夹具」的**唯一**载体。
   只进世代清单 ⇒ 中止记录仍然是哑的。
3. **零破坏**：`gui-run-abort.json` **无任何代码消费者** —— 全仓 grep 该文件名，命中的只有
   写者（`tools/run-gui-suites.cjs` L907-910）与自测断言（`tools/run-gui-suites-selftest.cjs` L521/L585-593）；
   **无严格 schema 消费者** ⇒ 纯增量键不破坏任何东西。
4. **既有断言不受影响**：自测 T17③ 断言的是中止载荷的**四个顶层键**（`round_id`/`started_at`/`reason`/`fixtures`）
   与 `fixtures` 是数组；T17④ 断言的是 `fixtures[0].port` 与 `fixtures[0].state`。
   在每条 fixture 条目里**新增**一个键，**这两条既有断言一字不改、结果不变**。

**实现细节（交环 2 照做）**：`buildAbortPayload` 里写 `previousState: f.previousState`，
**不做 `|| null`、不做 `?? ''`** ⇒ 传入缺该字段的记录时值为 `undefined`，
`JSON.stringify` **自动省略该键**，不会产出 `"previousState": null` 之类的垃圾值。
真实运行路径上该字段必然存在（落地方式：放进 `base`，见 §4.2）。

---

## 3. 兼容面复核（环 1 逐条再核，不采信激活会话的初查结论）

| 判据 | 实测结论 | 证据 |
|---|---|---|
| `fixture-generation.json` 的**代码消费者** | **只有 `tools/fixture-guard.cjs` 自身**（写者 L362-368；自测里 `fs.existsSync` L780-781） | 全仓 grep `fixture-generation` 逐条看过：其余命中全是文档 / README / 历史留证；`tools/run-gui-suites.cjs:825` **只是错误提示里提到这个文件名，不读它的内容** |
| 有无 `readFileSync` 消费者 | **无** | 命中文件里唯一的 `readFileSync` 在 `tools/run-gui-suites-selftest.cjs` L588（读 `gui-run-abort.json`，非清单） |
| 差分器是否读它 | **不读** | `tools/regress-diff.cjs` 的 `readFileSync` 只落在 L108（`gui-run-scope.json`）、L232/L255/L304（`gui-summary.txt` / `gui-*.log`）；无 `fixture-generation`、无 `gui-run-abort` 引用；清单又是**独立文件、永不进 `gui-summary.txt`** ⇒ 差分器零影响 |
| `gui-run-abort.json` 的消费者 | **无代码消费者**（只有写者 + 自测断言） | 同上 grep |
| 既有断言形状（自测 ⑨） | `['port','scriptPath','scriptSha256','pid','name','creationDate','startedAt','state','action','repoCopySha256','tempCopySha256','drift'].every((k) => k in f)` ⇒ 把 `previousState` **加进**这个列表是**收紧**（缺字段即红），**不是放宽** | `tools/fixture-guard.cjs` L773-776 |
| `state` 语义 | **不动** ⇒ 既有消费者逐字兼容 | 既有 `state` 仍是「处置后终态」，取值域仍是 `{fresh, foreign, failed}` |
| JSON 多一个字段 | **非破坏性变更**（无严格 schema 消费者，已复核） | 同上 |
| 跑批器对夹具记录的读法 | `tools/run-gui-suites.cjs` L893-902 只读 `port`/`state`/`action`/`pid`/`creationDate`/`drift`/`repoCopySha256`/`tempCopySha256` ⇒ **不受影响** | 读码 |
| 自测基线 | `node tools/fixture-guard.cjs --selftest` ⇒ **PASS 38 / FAIL 0**（环 1 实测，与计划文档基线一致） | 本环实跑输出 |

### 零回归证据设计（交环 2 / 环 3 照做）

**A 类 · 「只增字段」必不破坏（靠上面的兼容面复核直接成立）**

1. 无严格 schema 消费者 ⇒ 多一个键不会让任何消费者解析失败。
2. 差分器不读清单、不读中止载荷 ⇒ 差分器基线逐字不变。
3. 既有 `state`/`action`/`reason` 的**语义与文案一字不动** ⇒ 跑批器打印行不变。
4. 跑批器对夹具记录的读法不含 `previousState` ⇒ 跑批器输出逐字不变。

**B 类 · 「老用法逐字节不变」必须实测（B 类不能靠推理）**

| 编号 | 断言 | 手段 |
|---|---|---|
| B-1 | 既有 **38 条**自测断言**逐字未改** | `git diff tools/fixture-guard.cjs` 证明：旧断言文本**无删除行**；新断言只以**新增块**出现（⑨ 字段表加一行 `previousState` 属**收紧**，须在 diff 里单独点名） |
| B-2 | 清单**既有字段投影逐字节相同**（只多出新字段） | 环 3 用**环 1 的同一个探针脚本**（`C:\Temp\c26-stage1-probe\probe.cjs`）跑改后的实现，逐分支断言「删掉 `previousState` 后的记录 == `branch-matrix.json` 里环 1 存下的记录」（逐字段逐字节对拍） |
| B-3 | 跑批器自测 **159/0**、差分器自测 **185/0** | 环 3 实跑（**环 1 不跑**：跑批器自测的 T17④ 会**真实停掉并重启 8898 在位夹具**，属环境变更，不属环 1 的取证范围） |
| B-4 | `pnpm typecheck` / `pnpm build` RC0；MCP 工具数 **27** | 环 3 实跑 |
| B-5 | **不跑全量 L1**（仅 `tools/**` 改动）⇒ L1 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）** | 若环 3 认为必须跑 ⇒ **如实写明理由**再跑 |

---

## 4. 方案（交环 2 实施）

### 4.1 改哪些文件（写集）

| 文件 | 改什么 | 条件 |
|---|---|---|
| `tools/fixture-guard.cjs` | ① 实现：`ensureFixture` 里把**分类判定结果单独留住**并落成 `previousState`；② 内建自测**只增** `previousState` 断言（覆盖 B1–B9 全部分支 + force 路径） | 必改 |
| `tools/run-gui-suites-selftest.cjs` | 仅**只增**断言（T17③/④ 的 `previousState` 断言），既有断言一字不改 | 依裁定 3 ⇒ **需要改**（只增） |
| `docs/relay/stage-*-inventory.md` | 环产物 | 各环 |
| 台账 patch | 经 `docs/relay/relay-ledger.ps1` 闸门 | 每环收尾 |

**不改**：产品码、套件、任何 `.ps1`（零字节红线）、MCP 工具集（恒 27）、零新增依赖。

### 4.2 怎么改（实现要点 · 交环 2 照做）

1. **留住分类结果，不许反推**：在 `ensureFixture` 里
   - 先取 `owner`、**先**算 `const classified = classifyOwnerState(owner, spec, c.roundStartedAtMs)`；
   - `base` 对象（L397-408）加 `previousState: classified`（⇒ **所有**分支都带，`{...base, ...}` 展开天然覆盖）；
   - 再算处置用的 `state`：`let state = classified; if (c.force && (state === 'fresh' || state === 'stale')) state = 'stale'`（L411 逐字保留）。
   - **禁止**用 `reason` 自由文本反推、**禁止**靠 mtime 猜、**禁止**在分支里各写一份分类。
2. **`state` 一字不动**：既有 `state`/`action`/`reason` 的取值与文案**逐字不变**（`previousState` 是纯增量键）。
3. **中止载荷**：`buildAbortPayload` 的映射里加 `previousState: f.previousState`（不 `|| null`、不 `?? ''`）。
4. **自测只增**：新增一组 `previousState` 断言，覆盖 B1–B9：
   - 每条分支断言 `previousState` 的**具体取值**（B1=`missing`、B2=`fresh`、B3=`stale`、B4=`foreign`、
     B5=`stale`、B6=`stale`、B7=`missing`、B8=`fresh`、B9=`stale`）；
   - 断言 `previousState ∈ {missing,fresh,stale,foreign}` 且 `!== 'failed'`；
   - 断言 **B3 vs B8 可区分**（`previousState` 不同而 `state`/`action` 同形）—— 这是 C26 的核心断言；
   - 断言 B5/B6/B7 虽同为 `failed`，但 `previousState` 分别是 `stale`/`stale`/`missing` ⇒ 可区分；
   - 把 `previousState` **加进**自测 ⑨ 的「单夹具字段齐全」字段表（**收紧**，须在 diff 里点名）。
   - **既有 38 条断言逐字保留**（一条不放宽、一条不删）。
5. **`run-gui-suites-selftest.cjs`**：T17③/④ **只增**断言（如 `abort.fixtures[0].previousState === 'foreign'`）；
   既有断言一字不改。

### 4.3 风险与对策

| 编号 | 风险 | 对策 |
|---|---|---|
| R1 | 字段名与既有字段撞车 | 现状 13 键里无 `previousState`（已实测）⇒ 纯增量 |
| R2 | force 路径被误读成「环境陈旧」 | 裁定 1 + 断言写死 B8=`fresh`；文档给出 `(previousState, action)` 判读表 |
| R3 | 中止载荷里出现 `"previousState": null` | 写 `previousState: f.previousState`（`undefined` 由 `JSON.stringify` 省略） |
| R4 | 既有 38 条断言被顺手「优化」⇒ 回归不可比 | 环 2 diff 自审：旧断言文本**零删除行**；环 3 复核 B-1 |
| R5 | 8898 在位夹具被真实 preflight 处置 | 见 §5 的处置纪律 |
| R6 | 环 3 误以为要跑全量 L1 | 计划红线：不跑；沿用 3202/0/4，除非写明理由 |
| R7 | 改动泄漏到产品码 / `.ps1` | 写集只有 `tools/` 两个文件；环 3 用 `git diff --stat` 自证 |
| R8 | **C25 环 1 产物被覆盖** | 本环已复制为 `stage-1-c25-inventory.md`（sha256 `d0b89c89…0f06` 逐字核对）；环 4 只归档 2/3/4 |

### 4.4 验收判据

**环 2**：① `node tools/fixture-guard.cjs --selftest` ⇒ **PASS ≥ 38 且 FAIL = 0**，新增组全绿；
② `git diff tools/fixture-guard.cjs` ⇒ 既有 38 条断言**逐字未改**（无删除行），旧字段表只**增**一行；
③ `previousState` 取值域 = 四值且 `!== 'failed'`；
④ `tools/run-gui-suites-selftest.cjs` 只增断言，既有断言零改动。

**环 3**：① 夹具守卫自测 **≥38/0**（新增组全绿）；② 跑批器自测 **159/0**；③ 差分器自测 **185/0**；
④ `pnpm typecheck` / `pnpm build` RC0；⑤ MCP **27**；⑥ **正例**：真实 preflight 落一份清单 ⇒
逐条机读验证 `previousState` 与处置前分类一致，且**既有字段投影逐字节相同**（只多出新字段）；
⑦ **负例**：B1–B9 逐条实跑取证（用 §1.1 同一探针脚本）⇒ `previousState` 列**不再是「缺」**；
⑧ **不跑全量 L1**（沿用 3202/0/4）。

---

## 5. 8898 在位夹具判定与环境事实

**实测（环 1，2026-12-04 21:34，只读探测 `node tools/fixture-guard.cjs status --port=8898`）**

```
port=8898 state=stale pid=341100 name=node.exe creationDate=2026-12-04T20:41:48.943+08:00
    cmd="D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs
    script=fixture-server.cjs
    repoSha256=c4655761039069e44b4eaa19399585c8cf7ca113cf169e3a81e9facc7650ce26
    tempSha256=c4655761039069e44b4eaa19399585c8cf7ca113cf169e3a81e9facc7650ce26 drift=false
```

- **判定：属主命令行逐字匹配仓内 `tools/fixtures/fixture-server.cjs` ⇒ 「在位夹具」，不是残留。**
- `drift=false`（仓内副本与 `C:/Temp/ecclaw-verify` 副本同哈希）⇒ 无副本漂移。
- `state=stale` 是因为 `creationDate`（20:41）早于本轮起点 ⇒ 任何新一轮 preflight 都会把它当陈旧夹具换掉。
- **本环（环 1）未处置 8898**：只跑了只读 `status`；夹具守卫自测走**注入的假属主**
  （`runOne({owner})` + `SELFTEST_LOG_DIR` + 端口探测计数器），**零真实端口触碰、零进程终止**。

**环 3 的处置纪律（若要真实 preflight）**

1. **只跑 8898**（在位夹具）。**不跑 8897**：8897 当前无属主 ⇒ `missing` 分支会**新起**一个夹具进程留在机器上，
   除非环 3 明确停掉它（额外变更）。若环 3 决定连 8897 一起跑，必须在收尾如实登记新 pid 并明确处置它。
2. 处置前**二次核对**属主命令行仍逐字匹配 `tools/fixtures/fixture-server.cjs`（不匹配 ⇒ 一律不处置）。
3. 处置走 `ensureFixture` 自带纪律：精确停（`taskkill /PID <pid> /F`）⇒ 等端口释放（15 s / 500 ms）⇒ 重起。
4. **不得无主静默 kill**；收尾**如实登记 pid 变化**（现属主 pid **341100**）。
5. `9223` / `9231` / `9238` / `9239` **全程不碰**。
6. `C:\Temp\c26-*` 证据与 `C:\Temp` 既有遗留**一律不删**；5 个链前遗留 untracked **不提交也不删**。

---

## 6. 环 1 证据清单（全部可复算）

| 证据 | 路径 / 命令 | 结果 |
|---|---|---|
| 台账校验 | `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-ledger.ps1 -Action status` | `status=running current_stage=1 max_stages=4 stages=0 sessions=0` · `sha256=C7F3A2199D8A2437C18FBF28629FBCCD3B8AD7F5CA9259029A9F256C4B6E5928` |
| 链锁 | `relay-lock.ps1 -Action status` / `-Action renew` | `LOCK_STATE state=LIVE holder=102c66a4-…-bb77af5c6843 stage=1 ttl_s=1800` → `LOCK_RENEWED` |
| 夹具守卫自测基线 | `node tools/fixture-guard.cjs --selftest` | **PASS 38 / FAIL 0** |
| 8898 在位夹具判定 | `node tools/fixture-guard.cjs status --port=8898` | pid 341100 · cmd 匹配仓内夹具 · drift=false |
| 分支矩阵（现状） | `node C:/Temp/c26-stage1-probe/probe.cjs` | 9 分支 · `previousState` 缺口 **0/9** · 产物 `C:\Temp\c26-stage1-probe\branch-matrix.json` |
| 兼容面 grep | grep `fixture-generation` / `gui-run-abort` / `readFileSync`（regress-diff、run-gui-suites、run-gui-suites-selftest） | 清单与中止载荷**均无代码消费者**；差分器**不读** |
| 零改动自证 | `git status --porcelain --untracked-files=all` | 7 untracked（链前遗留 5 + 本链台账/计划 2），**跟踪文件零改动** |
| C25 环 1 归档 | `sha256sum docs/relay/stage-1-inventory.md` → 复制 → `sha256sum docs/relay/stage-1-c25-inventory.md` | 两值逐字相同 `d0b89c89…0f06`（复制不删原件，原件已被本环覆盖为 C26 环 1 产物） |

---

## 7. 交给环 2 的一句话

**裁定已定，落地三件事**：`ensureFixture` 里把 `classifyOwnerState()` 的**原样返回值**单独留住并放进 `base`
（⇒ `previousState` = **原始分类**，force 不污染；取值域**四值**，`failed` 不入）；
`buildAbortPayload` 的每条条目**加** `previousState: f.previousState`（不 `|| null`）；
自测**只增** B1–B9 的 `previousState` 断言（并把 `previousState` 加进 ⑨ 字段表 = 收紧），
`run-gui-suites-selftest.cjs` T17③/④ **只增**断言，既有 38 条与既有断言**一条不改**。
**环 4 待办提醒**：`-c25` 归档只剩 `stage-{2,3,4}-inventory.md` → `stage-{2,3,4}-c25-inventory.md`
（`stage-1-c25-inventory.md` 本环已落，sha256 `d0b89c89…0f06`）；**复制不删原件**。

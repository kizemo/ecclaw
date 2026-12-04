# C25 · 环 1 —— 取证与口径裁定（差分器显式 `--scope=` 路径负例 · 零改动）

> 链 `relay-chain-20261204-201333` · 标签 `[1204-2013]` · 环 1/4（relay-01of04）· session `f5e4ee3e-5dcf-422f-96e2-c57c8123a47d` · 2026-12-04 20:13 起
> 台账起点核验：`status=running`、`current_stage=1`、`max_stages=4` ✓（`docs/relay.json` 原文）。
> 本环**零改动**：`tools/**` / 产品码 / 套件 / `.ps1` / `package.json` 未写一字节；只读取证 + 实跑探针 + 落盘本产物。
> 归档：**C24 的 `stage-1..4-inventory.md`（2026-12-04 10:01 / 10:08 / 10:15 / 10:19）已在被覆盖前复制为 `stage-{1..4}-c24-inventory.md`（复制不删原件，原件仍在 `stage-N-inventory.md`）** —— 因环 1 现在就要写 `stage-1-inventory.md`，若等环 4 再归档，C24 环 1 产物会被覆盖丢失；环 4 因此只剩「核对四份副本齐备」。
> 探针与夹具全部在 `C:\Temp\c25-stage1-probe\`（红线：不删）。

---

## 1. 基线（本人亲核，2026-12-04）

| 口径 | 值 | 取证方式 |
|---|---|---|
| 差分器自测基线 | **72 PASS / 0 FAIL** | `node tools/regress-diff-selftest.cjs` 实跑（逐条 PASS，无 FAIL） |
| 既有 scope 组 | T15（探测+定向）/ T16（探测+全量）/ T18（过期）/ T19（读不出） | 读 `tools/regress-diff-selftest.cjs` L355–L447，**逐字保留**，环 2 只增不改 |
| 显式 `--scope=` 路径负例组 | **空**（465 行自测全文里无一条以显式路径为负例的断言） | 读自测文件全文 |
| 工作树 | 7 个 untracked，无 modified | `git status --porcelain --untracked-files=all`：`docs/plan-relay-next22.md` · `docs/relay.json` · `electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` |
| 端口 | 9223 / 9231 / 9238 / 9239 / 8897 **空闲**；**8898 在位** | `Get-NetTCPConnection -State Listen` 实测 |

---

## 2. 读码取证（`tools/regress-diff.cjs`，共 693 行）

### 2.1 参数解析（L52–57）

```
const opt = (name) => { const hit = argv.find((a) => a.startsWith(`--${name}=`)); return hit ? hit.slice(name.length + 3) : '' }
```

- `--scope=` （等号后为空）⇒ `opt('scope')` 返回 **`''`**（falsy）。
- `--scope` （**无等号**）⇒ `startsWith('--scope=')` 为 false ⇒ 也返回 `''`。
- ⇒ **「没给 `--scope`」与「给了空的 `--scope=`」在解析层完全同形**（都是 `''`），无任何标记可区分。

### 2.2 scope 入口解析（L69–90）

```
const scopeOpt = opt('scope')
let scopePath = scopeOpt
let scopeProbed = false
if (!scopePath && logsDir) {            // ← 触发条件只有「scopePath 为 falsy」且「给了 --logs」
  const cand = path.join(logsDir, 'gui-run-scope.json')
  if (fs.existsSync(cand)) { scopePath = cand; scopeProbed = true }
}
let scope = null
let scopeReadError = ''
if (scopePath) {
  try { scope = JSON.parse(fs.readFileSync(scopePath, 'utf8')) }
  catch (e) { scopeReadError = e && e.message ? String(e.message) : String(e) }
}
```

- 探测只在 **`scopePath` 为 falsy** 时发生 ⇒ 显式非空路径**优先**于探测（现状正确，见 N7）。
- 相对路径 ⇒ `fs.readFileSync` 相对 **`process.cwd()`** 解析（Node 默认语义），与 `--logs` 目录**无关**。
- `scope` 无「是不是对象」的校验 ⇒ JSON 解析成功即被当作 scope 使用。

### 2.3 可用性判定（L362–375）

```
const scopeRan = scope && Array.isArray(scope.ran) ? scope.ran : []
const scopeMatchesCur = scopeRan.length > 0 && scopeRan.length === curSuiteSet.size && [...scopeRanSet].every((n) => curSuiteSet.has(n))
const scopeUsable = !!scope && !scopeReadError && scopeMatchesCur
const scopePicked = scope && Array.isArray(scope.picked) ? scope.picked : []
const scopeOnly  = scope && typeof scope.only === 'string' ? scope.only : ''
const isTargetedRound = scopeUsable && (scopePicked.length > 0 || scopeOnly !== '')
```

### 2.4 提示分支（L546–558）—— **真缺口就在这里**

```
if (scopeReadError) { warn.push(`[scope 读不出] ${scopePath}：${scopeReadError} ⇒ 不采用，回落到全量口径`) }
else if (scope && !scopeMatchesCur) { warn.push(`[scope 过期] ${scopePath} 的 ran 集合与本轮摘要对不上（scope 可能是旧轮的）⇒ 不采用，回落到全量口径`) }
...
if (scopeUsable) { out(`=== 本轮范围（scope）· ${isTargetedRound ? '定向重跑' : '全量'} · ${scopePath}${scopeProbed ? '（自动探测）' : ''}`) ... }
```

- `else if (scope && ...)` 的 **`scope` 真值门** ⇒ `scope` 为 `null` / `false` / `0` / `""` 时**两个分支都不进** ⇒ **一条提示都不打**，静默回落全量口径。
- `scope` 为 truthy 非对象（`[]` / `123` / `"x"`）⇒ 落进「过期」分支 ⇒ **归因错误**（说「ran 集合对不上」，实际是「根本没有 ran 字段」）。
- stdout 的 scope 段**只有自动探测带「（自动探测）」** ⇒ 显式路径**不带任何入口标记** ⇒ stdout 上两条入口**不可区分**。

### 2.5 `--json.scope` 字段（L673–683）—— 现有 9 个字段

```
scope: { path, probed, usable, matchedCur, targeted, picked, only, selected, ran }
```

- `probed` 是**唯一的入口标记**，且是**负向**的（`false` = 「不是探测」⇒ 可能是显式、也可能是「压根没给」）。
- **`path === ''`（没给 / 给了空值）⇒ 与「没给」完全同形** ⇒ 负例在 `--json` 上**不可区分**。
- **无 `readError` 字段** ⇒ 「读不出」/「非对象」/「过期」三种回落原因在 `--json` 上**只有 `usable:false`，无法区分**。

---

## 3. 实跑取证（`C:\Temp\c25-stage1-probe\probe.cjs` → `out\report.json` + `out\<case>.stdout`）

> 探针只读仓内 `tools/regress-diff.cjs`，**未改动仓内任何文件**；夹具与产物全在 `C:\Temp\c25-stage1-probe\`。
> 夹具摘要：prev = 5 套件（a–e），cur = 1 套件（`a-e2e.cjs: PASS=6 FAIL=0`）。

| 用例 | 输入 | exit | stdout 提示 | `--json.scope`（截断） | 口径 |
|---|---|---|---|---|---|
| **N1** | `--scope=<不存在的文件>` | 0 | `[scope 读不出] …ENOENT…` | `path=…scope-not-there.json, probed=false, usable=false` | 回落全量（`=== 本轮缺失套件 4 项`） |
| **N2** | `--scope=<目录>` | 0 | `[scope 读不出] …EISDIR…` | `path=…scope-dir, probed=false, usable=false` | 回落全量 |
| **N3a** | scope 文件 = `null` | 0 | **无任何提示** | `usable=false, matchedCur=false, ran=[]` | **静默**回落全量 |
| **N3b** | scope 文件 = `false` | 0 | **无任何提示** | 同上 | **静默** |
| **N3c** | scope 文件 = `0` | 0 | **无任何提示** | 同上 | **静默** |
| **N3d** | scope 文件 = `""` | 0 | **无任何提示** | 同上 | **静默** |
| **N3e** | scope 文件 = `[]` | 0 | `[scope 过期]` | `usable=false` | 回落全量（**归因错误**） |
| **N3f** | scope 文件 = `123` | 0 | `[scope 过期]` | `usable=false` | 回落全量（**归因错误**） |
| **N3g** | scope 文件 = `"hello"` | 0 | `[scope 过期]` | `usable=false` | 回落全量（**归因错误**） |
| **N4a** | `--scope=`（空，无 `--logs`） | 0 | 无 | `path='', probed=false` | 回落全量；**与「没给」同形** |
| **N4b** | `--scope=`（空）+ `--logs=<含 scope 的目录>` | 0 | **无任何提示** | `path=<logsDir>\gui-run-scope.json, probed=**true**, usable=**true**, targeted=**true**` | ⚠ **静默套用了别的轮的 scope**；口径整体变成定向重跑（`=== 本轮未跑（定向重跑范围外）4 项`） |
| **N4c** | `--scope=`（空）+ `--logs=<无 scope 的目录>` | 0 | 无 | `path='', probed=false` | 回落全量；与「没给」同形 |
| **N5a** | `--scope=fix/scope-ok.json`（cwd = probe 根） | 0 | 无 | `path='fix/scope-ok.json', usable=true, targeted=true` | **命中**（cwd 相对解析） |
| **N5b** | 同一相对串，cwd = `<repo>/tools` | 0 | `[scope 读不出] …F:\…\ecclaw\tools\fix\scope-ok.json` | `usable=false` | 回落全量（**有提示，非静默**） |
| **N5c** | 同一相对串，cwd = `<repo>/electron` | 0 | `[scope 读不出] …F:\…\ecclaw\electron\fix\scope-ok.json` | `usable=false` | 回落全量（有提示） |
| **N6a** | `--scope=<可用 scope>`（**不给 `--logs`**） | 0 | 无 | `probed=false, usable=true, matchedCur=true, targeted=true` | scope **照常参与判定**；stdout scope 段**无入口标记** |
| **N7a** | `--scope=<可用 scope>` + `--logs=<含 scope 的目录>` | 0 | 无 | `probed=**false**, path=<显式值>` | 显式**优先于探测**（正确）；scope 段仍**无入口标记** |
| **P1** | 不给 `--scope`，给 `--logs`（含 scope） | 0 | 无 | `probed=**true**, path=<logsDir>\gui-run-scope.json` | 探测正常 |
| **P2** | 什么都不给 | 0 | 无 | `path='', probed=false` | 老用法基准 |
| **E1** | `--scope=<坏 JSON>` | 0 | `[scope 读不出] …Expected property name…` | `usable=false` | 回落全量（T19 已覆盖**同一代码分支**） |
| **E2** | `--scope=<对象但 ran 不匹配>` | 0 | `[scope 过期]` | `usable=false, ran=['zzz-e2e.cjs']` | 回落全量（T18 已覆盖**同一代码分支**） |

### 3.1 三条关键实测结论

1. **N3 的「静默回落」是真缺口**：falsy 非对象（`null`/`false`/`0`/`""`）**一条提示都不打**；truthy 非对象（`[]`/`123`/`"x"`）打的是**归因错误**的「[scope 过期]」。⇒ 现状既**缺提示**又**归因错**。
2. **N4 是最危险的一条**：显式 `--scope=`（空）+ 给了 `--logs` ⇒ **静默采用了日志目录里别的轮的 scope**（`usable=true`、口径从全量变定向）。⇒ 用户的显式意图被静默丢弃，且套用了别人的意图。
3. **N5 的静默风险不在「读不出」**：读不出时**有** `[scope 读不出]` 提示（N5b/N5c 实测）；真正的静默风险是**同一相对串在不同 cwd 下恰好命中别的 scope 文件** ⇒ 会静默套用（因为它「可用」）。⇒ 必须让**解析基准与解析结果可见**。

---

## 4. 裁定表（N1–N7 · 期望行为）

> 裁定总原则（对应计划「只补不松」红线）：
> **① 只补可见性，不改判定**：负例一律仍 `scopeUsable=false` ⇒ 仍回落全量口径；退出码一律仍 `0`（「只提示不改判定」是 C16 既有铁律，T12/T13/T14/T19 都断言 exit 0；改退出码会破坏既有口径并超出本链授权）。
> **② 既有判定函数一字不改**：`scopeMatchesCur` / `scopeUsable` / `isTargetedRound` / `missingPlanned` / `missingOutside` 全部保持原样。
> **③ 既有提示文案逐字保留**：`[scope 读不出] …` 与 `[scope 过期] …` 两句**逐字不动**（只在其**前面**新增分支）。
> **④ 老用法逐字不变**：无 `--logs` 且无 `--scope` ⇒ stdout 与 `--json` 的既有字段**逐字不变**；「没给 `--scope` 但给了 `--logs`」⇒ 探测路径**逐字不变**（含「（自动探测）」标记）。
> **⑤ 目标句点名要的两件事**：消掉静默回落（N3/N4）+ 显式与自动探测两条入口在 `--json` 上**可区分** ⇒ 用**新增**字段实现，**不删不改**既有字段。

| # | 负例 | 现状（实测） | **裁定：期望行为** | 提示文案（新增/沿用） | 回落口径 | exit | `--json` 可机读判据 |
|---|---|---|---|---|---|---|---|
| **N1** | 显式路径**不存在** | `[scope 读不出]`（ENOENT） | **行为已正确**，缺口只在无断言 ⇒ **只补断言，不改产品** | 沿用 `[scope 读不出] …`（逐字） | 全量 | 0 | `source='explicit'`, `reason='unreadable'`, `readError≠''`, `usable=false`, `probed=false` |
| **N2** | 显式路径**是目录** | `[scope 读不出]`（EISDIR） | 同 N1 ⇒ **只补断言，不改产品** | 沿用 `[scope 读不出] …`（逐字） | 全量 | 0 | 同 N1（`readError` 含 EISDIR） |
| **N3** | 合法 JSON **但非对象** | falsy ⇒ **完全静默**；truthy ⇒ 错误归因为「[scope 过期]」 | **必须补提示**（消掉静默 + 修正归因）；**不改判定**（仍不可用、仍回落全量、仍 exit 0） | **新增** `[scope 不是对象] <path>：顶层不是 JSON 对象（读到 <类型>），取不到 ran/picked/selected 字段 ⇒ 不采用，回落到全量口径` | 全量 | 0 | `source='explicit'`, `reason='not-object'`, `usable=false`, `matchedCur=false`；**一条分支覆盖 null/false/0/""/[]/123/"x" 全部 7 种** |
| **N4** | `--scope=` **空值** | 当成「没给」；给了 `--logs` 时**静默套用别的轮的 scope** | **必须消掉**（目标句点名）：显式空值 ⇒ **不做自动探测** + **明确提示**；判定不变（不可用、回落全量、exit 0） | **新增** `[scope 为空] --scope= 给了空值 ⇒ 不采用任何 scope（也不自动探测日志目录里的 gui-run-scope.json），回落到全量口径` | 全量 | 0 | `source='empty'`, `reason='empty'`, `path=''`, `probed=**false**`, `usable=false` ⇒ 与「没给」**可区分** |
| **N5** | `--scope=` **相对路径** | 按 `process.cwd()` 解析；读不出有提示，**恰好命中别的 scope 时静默套用** | **口径定义**：显式相对路径一律按 **`process.cwd()`** 解析（= 现状 Node 语义，**不改解析行为、不拒绝相对路径**）；**消掉静默** ⇒ 解析基准与解析结果**必须可见** | scope 段显式路径后追加 `（显式指定·相对路径按当前工作目录解析）` | 按 scope 实际可用性 | 0 | `source='explicit'`, `relative=true`, `resolved=<绝对路径>`（= cwd 解析结果）, `path` 保留**用户原值** |
| **N6** | 显式 scope **不给 `--logs`** | scope 照常参与；stdout scope 段**无入口标记** | **补入口标记**（目标句点名「两条入口可区分」）；判定一字不改 | scope 段追加 `（显式指定）` | 按 scope 实际可用性 | 0 | `source='explicit'`, `probed=false` |
| **N7** | 显式 scope **可用** | `probed=false` + `path`=用户值 ⇒ 已可区分，但是**负向推断** | 保留 `probed` 字段不动，**新增正向字段** `source` ⇒ 正反两侧都可机读 | 同 N6 | 定向/全量按既有口径 | 0 | `source='explicit'`, `probed=false`, `usable=true`, `matchedCur=true`, `path`=用户原值, `resolved`=绝对路径 |

### 4.1 附带的必要性裁定（服务于「负例钉死为可验证断言」）

| # | 事实 | 裁定 |
|---|---|---|
| A1 | `--json.scope` **无 `readError`**，三种回落原因（读不出 / 非对象 / 过期）在 `--json` 上**同形**（只有 `usable:false`） | **新增** `readError`（字符串）+ `reason`（枚举），否则负例**无法钉成可机读断言** |
| A2 | scope 段 stdout **只有探测带标记** | 显式入口追加 `（显式指定）`；**探测路径逐字不动**（含「（自动探测）」） |
| A3 | N4 的行为变更（显式空值不再探测）**是本链目标内的变更** | 允许：它只影响「用户显式写了空的 `--scope=`」这一**新增**分支；**「没给 `--scope`」的老路径一字不改**（T15/P1 依赖它） |
| A4 | `--scope`（**无等号**）当前视为「没给」 | **维持现状**，不引入新语义（避免范围外扩张） |

---

## 5. `--json.scope` 契约（向后兼容 · 只增不删不改名）

```jsonc
"scope": {
  // —— 既有 9 个字段：逐字保留，值语义一字不改 ——
  "path":      "<用户给的原值；探测时为 <logsDir>/gui-run-scope.json>",
  "probed":    false,          // 既有：true = 自动探测得来（T15 依赖）
  "usable":    false,
  "matchedCur": false,
  "targeted":  false,
  "picked":    [],
  "only":      "",
  "selected":  [],
  "ran":       [],
  // —— 新增字段（C25）——
  "source":    "explicit" | "probed" | "empty" | "none",   // 入口来源（正向标记）
  "resolved":  "<path.resolve 后的绝对路径；无 scope 时为 ''>",
  "relative":  false,           // 用户给的是否为相对路径
  "reason":    "none" | "empty" | "unreadable" | "not-object" | "stale" | "usable",
  "readError": ""               // 读出错时的原始消息；无错 = ''
}
```

- `source` 取值：`explicit` = 用户显式给了非空 `--scope=`；`probed` = 自动探测命中；`empty` = 用户给了空的 `--scope=`；`none` = 压根没给 `--scope`。
- `reason` 取值：`usable` = 已采用；`empty` = 显式空值；`unreadable` = 读出错（ENOENT / EISDIR / 坏 JSON）；`not-object` = 解析成功但顶层非对象；`stale` = 是对象但 `ran` 与本轮摘要对不上；`none` = 压根没有 scope。
- **既有字段全部保留且语义不变** ⇒ 任何既有消费者（T11 的「老字段齐全」断言等）不受影响。

---

## 6. 实施方案（环 2 写集，逐点）

### 6.1 写集（严格限定）

| 文件 | 动作 |
|---|---|
| `tools/regress-diff.cjs` | 改（**只加** scope 负例分支 + `--json` 新字段 + 显式入口标记） |
| `tools/regress-diff-selftest.cjs` | 改（**只增** T21–T27 负例组；T1–T20 逐字保留、零放宽） |

**零改动**：`electron/**` · `src/**` · `resources/**` · `suites/**` · `docs/relay/*.ps1` · 任何 `.ps1`（**零字节改动**）· `package.json`（**零新增依赖**）· MCP 工具数（恒 27）。

### 6.2 `tools/regress-diff.cjs` 逐点改动清单

1. **入口区分**（L52–67 区）：新增一个「`--scope=` 是否出现过」的判定（看 `argv` 里是否存在以 `--scope=` 开头的项）。
   - `scopeOpt === ''` **且**该 flag 出现过 ⇒ `scopeSource='empty'`，**跳过自动探测**（新增分支）。
   - `scopeOpt !== ''` ⇒ `scopeSource='explicit'`，`scopePath=scopeOpt`，**不探测**（现状已如此，一字不改）。
   - flag 没出现 ⇒ `scopeSource='none'`；**现状的自动探测逻辑一字不改**（仍只在 `logsDir` 存在时探测，命中则 `scopeSource='probed'`、`scopeProbed=true`）。
2. **对象性校验**（读出 `scope` 之后）：`scope` 不是 plain object（`null` / 数组 / 标量）⇒ 置 `scopeNotObject=true`，**不采用**。
3. **提示分支**（L546–550 区）：在现有 `if (scopeReadError)` **之前**插入两条新分支；**顺序**为
   `empty` → `unreadable`（沿用逐字）→ `not-object`（新增）→ `stale`（沿用逐字）。
   - 「过期」分支的触发条件从 `scope && !scopeMatchesCur` 收紧为 **`scope` 是对象 && `!scopeMatchesCur`**（只把非对象从「过期」挪到「新分支」，**判定结果不变**，只是归因变准）。
   - ⚠ 影响面：truthy 非对象原先落「[scope 过期]」，改后落「[scope 不是对象]」。**仓内消费者只有 selftest，且现有没有非对象用例 ⇒ 仓内零影响**（既有 T18/T19 走的是对象 / 坏 JSON，两条文案**逐字不变**）。
4. **`--json.scope` 新增字段**（L673–683 区）：`source` / `resolved` / `relative` / `reason` / `readError`。
   - `resolved` = `scopePath ? path.resolve(scopePath) : ''`；`relative` = `scopePath ? !path.isAbsolute(scopePath) : false`。
   - `path` 保留**用户原值**（相对路径**不**被改写成绝对路径）⇒ 老消费者语义不变。
5. **stdout scope 段标记**（L556）：显式路径追加 `（显式指定）`；相对路径追加 `（显式指定·相对路径按当前工作目录解析）`。
   - **探测分支的输出串逐字不动**（仍是 `…（自动探测）`）。

### 6.3 `tools/regress-diff-selftest.cjs` 新增组（只增，逐条对应 N1–N7）

| 组 | 覆盖 | 断言要点（全部为**收紧**方向，不放宽任何既有断言） |
|---|---|---|
| **T21** | N1 不存在 | 显式路径 ⇒ stdout 有 `[scope 读不出]`；`json.scope.source==='explicit'`；`reason==='unreadable'`；`readError≠''`；`usable=false`；`probed=false`；回落全量（`=== 本轮缺失套件`）；exit 0 |
| **T22** | N2 目录 | 同 T21，额外断言 `readError` 含 `EISDIR` |
| **T23** | N3 非对象（**7 种全测**：`null`/`false`/`0`/`""`/`[]`/`123`/`"x"`） | 每一种：stdout 有 `[scope 不是对象]`；**不得**有 `[scope 过期]`（falsy 类当前是零提示 ⇒ 新断言是收紧）；`reason==='not-object'`；`usable=false`；回落全量；exit 0 |
| **T24** | N4 空值（**3 种**：`--scope=` 无 logs / `--scope=` + 含 scope 的 logs / `--scope=` + 无 scope 的 logs） | ① `source==='empty'`；② `reason==='empty'`；③ stdout 有 `[scope 为空]`；④ **`probed===false`**（**不得**自动探测）；⑤ **`usable===false`**（**不得**套用别的轮的 scope）；⑥ `path===''`；⑦ 回落全量；⑧ exit 0；⑨ 与「没给」**可区分**（对比 P2 组的 `source==='none'`） |
| **T25** | N5 相对路径 | ① `source==='explicit'`；② `relative===true`；③ `path` **保留相对原值**；④ `resolved` = cwd 解析出的绝对路径；⑤ cwd 改到别处 ⇒ **读不出且有提示**（`[scope 读不出]`），不得静默套用 |
| **T26** | N6 显式 scope 不给 `--logs` | ① `source==='explicit'`；② `probed===false`；③ scope **照常参与判定**（`usable=true`、`matchedCur=true`、`targeted=true`）；④ stdout scope 段含 `（显式指定）`；⑤ 定向口径照旧生效（`=== 本轮未跑（定向重跑范围外）4 项`） |
| **T27** | N7 显式 scope 可用（+ `--logs` 也在场） | ① `source==='explicit'`；② `probed===false`（**显式优先于探测**）；③ `path` = 用户给的原值；④ `resolved` = 绝对路径；⑤ `usable=true`；⑥ stdout scope 段含 `（显式指定）`、**不含**「（自动探测）」；⑦ **显式与探测两条入口在 `--json` 上可区分**（`source` 不同 ⇒ 断言 `source` 判据成立） |

**既有 T1–T20：逐字保留，零放宽、零删除、零改写。**

---

## 7. 风险登记

| # | 风险 | 影响 | 处置 |
|---|---|---|---|
| R1 | 新增 `[scope 不是对象]` 分支会把 truthy 非对象从「[scope 过期]」改到新分支 | 外部若依赖旧文案会受影响 | 仓内消费者仅 selftest 且无该用例 ⇒ 仓内零影响；**在产物与 handoff 中如实登记** |
| R2 | 新增 `--json` 字段 | 无 | 只增不删不改名；既有 T11「老字段齐全」仍绿 |
| R3 | stdout scope 段加 `（显式指定）` | 显式路径场景的输出文本变化 | 老用法（无 `--scope`）**不打印该段** ⇒ 老用法逐字不变；探测路径逐字不变 |
| R4 | **N4 的行为变更**（显式空值不再自动探测） | 用户若误写 `--scope=` 将不再自动拿到日志目录里的 scope | **这正是目标句要求的「消掉静默忽略」**；只影响「显式给了空值」这一新增分支，老路径不动；提示文案写清后果 |
| R5 | 相对路径口径写死为 cwd | 若有人期望「相对 `--logs` 目录」 | 现状本就是 cwd；**本链只把它变成可见**，不改语义；口径写进产物与工具头注释 |
| R6 | 环 3 跑批器自测 159/0 可能撞 8898 在位夹具 | 门禁红 | 见 §9 判定：**8898 满足在位夹具判据 ⇒ 保留原样，不 kill、不重启**；撞冲突时按环 3 处置并如实登记 |
| R7 | C24 产物被本链覆盖 | C24 环 1 留证丢失 | **已在本环覆盖前复制归档**为 `stage-{1..4}-c24-inventory.md`（原件仍在 `stage-N-inventory.md`）；环 4 只需核对四份副本齐备 |

---

## 8. 验收判据（环 2 / 环 3 交棒用）

**环 2（实施）**
1. 差分器自测 **≥ 72/0**（既有 72 条**逐字保留且全绿**）+ 新增 T21–T27 **全绿**。
2. 既有判定函数（`scopeMatchesCur` / `scopeUsable` / `isTargetedRound`）**逐字未改**（环 3 用 diff 复核）。
3. 既有提示文案 `[scope 读不出] …` / `[scope 过期] …` 与 scope 段 `（自动探测）` **逐字未改**。
4. 老用法（无 `--logs` 无 `--scope`）stdout **逐字不变**（环 3 用快照 diff 对拍）。
5. 零新增依赖；`.ps1` 零字节改动；产品码 / 套件零改动；MCP 恒 27。

**环 3（实测对拍）**
1. 差分器自测 ≥72/0 且新增组全绿；跑批器自测 **159/0**；`pnpm typecheck` / `pnpm build` RC0。
2. N1–N7 **逐条实跑取证**，产物落 `C:\Temp\c25-stage3-*`（**红线：不删**）。
3. 正例：显式 `--scope=` 与自动探测两条入口**判定结果一致**（同为 usable 时同口径）；探测路径零回归。
4. **不跑全量 L1**（仅 `tools/**` 改动）；L1 基线沿用 **3202/0/4**。

---

## 9. 8898 在位夹具判定（计划「环境事实」要求环 1 裁定）

**实测（本环亲核）**：

| 判据 | 实测值 |
|---|---|
| 监听者 | `Get-NetTCPConnection -State Listen` ⇒ 8898 → **OwningProcess 457184**；9223 / 9231 / 9238 / 9239 / 8897 **无监听** |
| 属主命令行 | `"D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs` |
| 父进程 | 463188 **已不存在**（查询无返回）⇒ 孤儿残留 |
| 夹具自述 | `tools/fixtures/fixture-server.cjs` 第 10 行 `const PORT = 8898` ⇒ 端口与仓内夹具自洽 |

**裁定：满足「在位夹具」判据（属主命令行 = 仓内 `tools/fixtures/fixture-server.cjs`）⇒**
1. **保留原样**：不 kill、不重启、不静默处置、不删 `C:\Temp` 遗留。
2. 这是**仓内工具夹具**，**不是**用户实例 ⇒ 与「9223 全程不碰」不冲突（9223 本就空闲，也不得去拉起）。
3. 环 3 若跑批器自测因 8898 冲突而红 ⇒ 按本裁定**优先复用这个在位夹具**；只有在它与自测需求确实互斥且无法复用时，才用**仓内副本**重启并**断言属主命令行仍为仓内 `fixture-server.cjs`**，且**如实登记**（进程号 / 端口 / 命令行 / 处置理由）。
4. **任何情况下不得无主静默 kill**。

---

## 10. 本环零改动声明 + 交棒清单（给环 2）

**零改动声明**：本环**未修改**仓内任何产品码 / 套件 / `.ps1` / `package.json`；仓内唯一写入 = 本产物 `docs/relay/stage-1-inventory.md` + C24 归档副本 `docs/relay/stage-{1..4}-c24-inventory.md`（复制）。全部探针、夹具、日志产物落在 `C:\Temp\c25-stage1-probe\`（`probe.cjs` · `fix\` · `out\report.json` · `out\<case>.stdout` · `out\<case>.json`）。**未做任何 git 写**（commit/push/tag 属人工验收点）。

**环 2 实现清单（按此顺序落地）**：
1. `tools/regress-diff.cjs` L52–67：加「`--scope=` 是否出现过」判定 ⇒ `scopeSource`（`explicit`/`empty`/`none`）；`empty` ⇒ **跳过探测**。
2. 同文件 L69–90：`explicit` 不探测；`none` 时探测逻辑**一字不改**；读出后加 plain-object 校验。
3. 同文件 L546–550：按 `empty → unreadable → not-object → stale` 顺序分支；沿用两条既有文案**逐字**；新写两条新增文案（见 §4）。
4. 同文件 L556：scope 段显式路径追加 `（显式指定）`（相对路径追加 `（显式指定·相对路径按当前工作目录解析）`）；探测分支**逐字不动**。
5. 同文件 L673–683：`--json.scope` 增 `source` / `resolved` / `relative` / `reason` / `readError`；既有 9 字段**一字不改**。
6. `tools/regress-diff-selftest.cjs`：**只增** T21–T27（§6.3）；T1–T20 逐字保留。

**遗留问题（不在本环解决）**：
- 「相对路径按 cwd 解析」这条口径**是否要写进仓内 README** ⇒ 本链写集只含 `tools/**`，README 属环 4 交人工范围，环 2 不越界改；工具头注释可在环 2 内补（属 `tools/**`）。
- `--scope`（无等号）视为「没给」这一语义**未变**；若人工认为应视为「显式空值」，属计划外变更 ⇒ 记入产物，不在本链处理。
- C24 归档副本已就位 ⇒ 环 4 **不再需要**复制动作，只需核对 `stage-{1..4}-c24-inventory.md` 四份齐备即可。

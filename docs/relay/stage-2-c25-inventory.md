# C25 · 环 2 —— 实施（显式 scope 负例落地）

> 链 `relay-chain-20261204-201333` · 标签 `[1204-2013]` · 环 2/4（relay-02of04）· session `01a240fd-ade8-70a5-ad46-3a136fe220a9` · 2026-12-04 20:19 起
> 台账起点核验：`status=running`、`current_stage=2`、`max_stages=4` ✓（`docs/relay.json` 原文；`relay-ledger.ps1 -Action status` 复核 `LEDGER_CHAIN current_stage=2 max_stages=4 cap_reached=false`）。
> 本环写集：`tools/regress-diff.cjs`（改）+ `tools/regress-diff-selftest.cjs`（**只增**）+ 本产物 + 台账 patch + 下一环 prompt。**产品码 / 套件 / `.ps1` / `package.json` 零改动**。
> 临时产物一律落 `C:\Temp\c25-stage2-*`（红线：不删）。

---

## 0. 结论速览

| 判据 | 结果 |
|---|---|
| 差分器自测 | **185 PASS / 0 FAIL**（既有 **72 条逐字保留且全绿** + 新增 T21–T27 **113 条全绿**） |
| 既有判定函数 | `scopeMatchesCur` / `scopeUsable` / `isTargetedRound` / `missingPlanned` / `missingOutside` —— **五者声明行逐字未改**（md5 比对，见 §4.1） |
| 既有提示文案 | `[scope 读不出] …` / `[scope 过期] …` —— **两句逐字未动**（grep 计数各 1，且是 diff 上下文行而非增删行） |
| 老用法 / 探测路径 stdout | **7/7 场景逐字节相同**（改动前后快照 diff，见 §4.2） |
| `--json` 既有字段 | 既有 9 个 scope 字段 + 其余全部顶层字段 —— **8/8 场景逐字节相同**（去新字段后的投影 diff） |
| N1–N7 | **逐条实跑**，改后行为全部符合环 1 §4 裁定（见 §3） |
| 零新增依赖 | `package.json` **clean**（`git status --porcelain -- package.json` 无输出） |
| `.ps1` 零字节改动 | 4 个 `.ps1`（start-relay / relay-ledger / relay-lock / relay-spawn）**全部 clean** |
| 套件 / 产品码 | `suites/**` · `electron/**` · `src/**` · `resources/**` **零 tracked 改动** |
| 变更规模 | `tools/regress-diff.cjs` **+75 / −4**；`tools/regress-diff-selftest.cjs` **+218 / −0**（纯增量 ⇒ T1–T20 逐字保留的机械证明） |

---

## 1. 改了什么（逐点对照环 1 §6.2 清单）

### 1.1 `tools/regress-diff.cjs` —— 4 处被替换的既有行 + 新增块

`git diff -U0` 显示**恰好 4 行**被替换，全部是结构性行，**不含任何判定函数行、不含任何既有提示文案行**：

```
-if (!scopePath && logsDir) {
-  if (scopeReadError) {
-    out(`=== 本轮范围（scope）· …${scopeProbed ? '（自动探测）' : ''}`)
-          ran: scopeRan
```

| 环 1 §6.2 清单点 | 落地位置 | 实际改法 | 与裁定一致性 |
|---|---|---|---|
| **① 入口区分**（新增「`--scope=` 是否出现过」判定） | 文件顶部 scope 解析块 | 新增 `const scopeFlagGiven = argv.some((a) => a.startsWith('--scope='))`；`scopeSource = scopeFlagGiven ? (scopeOpt === '' ? 'empty' : 'explicit') : 'none'` | ✅ 一致。`--scope`（**无等号**）仍视作「没给」（`startsWith('--scope=')` 为 false）⇒ 环 1 §4.1 A4「维持现状」未被扩张 |
| **①（续）`empty` ⇒ 跳过自动探测** | 探测守卫 `if (!scopePath && logsDir)` → **`if (scopeSource === 'none' && logsDir)`** | 只在 `source='none'` 时探测；命中则 `scopeSource='probed'`、`scopeProbed=true` | ✅ 一致。`none` 时探测逻辑**一字未改**（探测路径 stdout 逐字不变，见 §4.2） |
| **② 对象性校验** | 读出 `scope` 之后 | 新增 `scopeAttempted` / `scopeIsObject` / `scopeNotObject` + `jsonTypeName()` | ✅ 一致。**未改任何判定**：非对象天然满足 `scopeUsable=false`（`scope.ran` 取不到 ⇒ `ran=[]` ⇒ `scopeMatchesCur=false`） |
| **③ 提示分支顺序** `empty → unreadable → not-object → stale` | 同轮校验提示块 | `if (scopeSource === 'empty')` 新分支 → `else if (scopeReadError)`（**原句逐字**）→ `else if (scopeNotObject)` 新分支 → `else if (scope && !scopeMatchesCur)`（**原句逐字**） | ✅ 一致。「过期」分支触发条件未改（仍是 `scope && !scopeMatchesCur`）；非对象在它**之前**被新分支拦走 ⇒ 只改归因、不改判定 |
| **④ `--json.scope` 新增字段** | JSON 落盘块 | 既有 9 字段**一字未改**，其后新增 `source` / `resolved` / `relative` / `reason` / `readError` | ✅ 一致。`resolved = scopePath ? path.resolve(scopePath) : ''`；`relative = !!scopePath && !path.isAbsolute(scopePath)`；`path` 保留**用户原值** |
| **⑤ stdout scope 段标记** | scope 段输出 | 显式 ⇒ `（显式指定）`；显式相对 ⇒ `（显式指定·相对路径按当前工作目录解析）`；**探测 ⇒ `（自动探测）` 逐字不动** | ✅ 一致。`scopeProbed` 优先于 `scopeRelative` ⇒ 即使 `--logs` 是相对路径，探测输出串也逐字不变 |
| **（附）回落原因枚举** | 判定块之后 | 新增 `scopeReason`：`usable` / `empty` / `unreadable` / `not-object` / `stale` / `none` | ✅ 一致（环 1 §4.1 A1） |
| **（附）工具头注释** | 文件头 | 追加 C25 裁定 G–L 六条 | ✅ 一致（属 `tools/**`，环 1 §10 允许） |

### 1.2 `tools/regress-diff-selftest.cjs` —— **只增**（+218 / −0）

| 增点 | 内容 |
|---|---|
| 文件头注释 | 追加 C25 组说明（T21–T27 覆盖 N1–N7）+「T1–T20 逐字保留、零放宽、零删除」声明 |
| 两个新 helper | `runTool`（任意参数 + 可指定 `cwd`）与 `writeScopeRaw`（写原始 JSON 文本，用于 `null` / `[]` / `"x"` 这类字面量）。**与既有 `runDiff` 完全独立，既有 `runDiff` / `findSource` / `linesOf` / `verdictSays` 一行未改** |
| T21–T27 | 7 组、**113 条**断言（见 §3.3 逐组对应） |

> **机械证明 T1–T20 逐字保留**：`git diff --numstat -- tools/regress-diff-selftest.cjs` = **`218  0`**（新增 218 行、**删除 0 行**）⇒ 本环对自测文件是**纯增量**，既有断言不可能被改写或放宽。

---

## 2. `--json.scope` 契约落地（只增不删不改名）

```jsonc
"scope": {
  // —— 既有 9 字段：逐字保留，值语义一字不改 ——
  "path":      "<用户给的原值；探测时为 <logsDir>/gui-run-scope.json>",
  "probed":    false,
  "usable":    false,
  "matchedCur": false,
  "targeted":  false,
  "picked":    [],
  "only":      "",
  "selected":  [],
  "ran":       [],
  // —— C25 新增 5 字段 ——
  "source":    "explicit" | "probed" | "empty" | "none",
  "resolved":  "<path.resolve 后的绝对路径；无 scope 时为 ''>",
  "relative":  false,
  "reason":    "usable" | "empty" | "unreadable" | "not-object" | "stale" | "none",
  "readError": ""
}
```

---

## 3. N1–N7 逐条实跑（**改后**）· 证据

> 产物目录：`C:\Temp\c25-stage2-n1n7\`（**红线：不删**）
> `probe.cjs` → `out/report.json` + `out/report.md` + `out/<case>.stdout` + `out/<case>.json`
> `before.cjs` → `out/before-after.md` + `out/before-after.json` + `out/ba-<case>-{before,after}.{stdout,json}`
> 夹具：`C:\Temp\c25-stage2-n1n7\fix\`（prev 5 套件 a–e / cur 1 套件 `a-e2e.cjs: PASS=6 FAIL=0`）

### 3.1 改后总表（`out/report.md`）

| 用例 | 场景 | exit | source | probed | usable | targeted | reason | relative | 提示 | 回落口径 |
|---|---|---|---|---|---|---|---|---|---|---|
| N1-notexist | 显式路径不存在 | 0 | explicit | false | false | false | unreadable | false | `[scope 读不出] …ENOENT…` | 全量 |
| N2-directory | 显式路径是目录 | 0 | explicit | false | false | false | unreadable | false | `[scope 读不出] …EISDIR…` | 全量 |
| N3a-null | 非对象 `null` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 null）…` | 全量 |
| N3b-false | 非对象 `false` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 boolean）…` | 全量 |
| N3c-zero | 非对象 `0` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 number）…` | 全量 |
| N3d-emptystr | 非对象 `""` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 string）…` | 全量 |
| N3e-emptyarr | 非对象 `[]` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 array）…` | 全量 |
| N3f-num123 | 非对象 `123` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 number）…` | 全量 |
| N3g-strx | 非对象 `"x"` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 string）…` | 全量 |
| N4a-empty-nologs | `--scope=` 空，无 `--logs` | 0 | **empty** | false | false | false | empty | false | `[scope 为空] …` | 全量 |
| N4b-empty-logs-has-scope | `--scope=` 空 + `--logs` **含别的轮的 scope** | 0 | **empty** | **false** | **false** | false | empty | false | `[scope 为空] …` | **全量** |
| N4c-empty-logs-no-scope | `--scope=` 空 + `--logs` 不含 scope | 0 | empty | false | false | false | empty | false | `[scope 为空] …` | 全量 |
| N5a-relative-hit | 相对路径（cwd 内命中） | 0 | explicit | false | **true** | true | usable | **true** | （无；scope 段带相对口径标记） | 定向 |
| N5b-relative-miss | 同一相对串换 cwd | 0 | explicit | false | false | false | unreadable | true | `[scope 读不出] …ENOENT…` | 全量 |
| N6-explicit-no-logs | 显式可用、不给 `--logs` | 0 | explicit | false | true | true | usable | false | （无；scope 段带「（显式指定）」） | 定向 |
| N7-explicit-with-logs | 显式可用 + `--logs` 在场 | 0 | **explicit** | **false** | true | true | usable | false | （无；带「（显式指定）」、**不带**「（自动探测）」） | 定向 |
| P1-probe（对照） | 自动探测入口 | 0 | **probed** | **true** | true | true | usable | false | （无；带「（自动探测）」） | 定向 |
| P2-none（对照） | 什么都没给 | 0 | **none** | false | false | false | none | false | （无） | 全量 |

**关键读法**：`source` 四取值 `explicit` / `probed` / `empty` / `none` **两两可区分** ⇒ 环 1 §4「两条入口在 `--json` 上可区分」达成，且 `empty` 与 `none` 也已分开（N4 的「显式空值 ≠ 没给」）。

### 3.2 改前 vs 改后直接对拍（`out/before-after.md`，改前 = HEAD 版工具）

| 用例 | 维度 | **改前（HEAD）** | **改后（本环）** |
|---|---|---|---|
| **N3a-null** | scope 提示 | **（无任何 scope 提示 —— 静默回落）** | `[scope 不是对象] …（读到 null）…` |
| | `--json` 可机读 | `usable=false`（三种回落原因**同形**） | `source=explicit` / `reason=not-object` |
| | 回落口径 / exit | 全量 / 0 | 全量 / 0（**判定未变**） |
| **N3e-emptyarr** | scope 提示 | **`[scope 过期] …ran 集合对不上…`（归因错误）** | `[scope 不是对象] …（读到 array）…` |
| | 回落口径 / exit | 全量 / 0 | 全量 / 0（**判定未变**） |
| **N4b-empty-logs-has-scope** | scope 提示 | **（无任何 scope 提示 —— 静默）** | `[scope 为空] --scope= 给了空值 ⇒ …` |
| | `--json` probed | **true**（静默自动探测） | **false**（显式空值 ⇒ 不探测） |
| | `--json` usable | **true**（**静默套用了别的轮的 scope**） | **false** |
| | 回落口径 | **定向**（`本轮未跑（定向重跑范围外）4 项`） | **全量**（`本轮缺失套件 4 项`） |
| | exit | 0 | 0（**只提示不改判定**） |

⇒ **N3 的「静默回落」与「归因错误」双双消掉；N4 的「静默套用别的轮的 scope」消掉。** 环 1 §3.1 的三条关键结论全部闭环。

### 3.3 自测组逐条对应

| 组 | 覆盖 | 断言数 | 与环 1 §6.3 的一致性 |
|---|---|---|---|
| T21 | N1 不存在 | 10 | ✅ 齐（source / reason / readError / usable / probed / path / resolved / 回落 / exit / 不误报） |
| T22 | N2 目录 | 6 | ✅ 齐（额外断言 `readError` 含 **EISDIR**，Windows 实测确认） |
| T23 | N3 非对象 **7 种全测** | 49 | ✅ 齐（每种：提示出现 / **不得有 `[scope 过期]`** / 归因类型 / source+reason / usable+matchedCur / 回落 / exit） |
| T24 | N4 空值 **3 种 + 与「没给」可区分** | 18 | ✅ 齐（① 空无 logs ② 空 + 含 scope 的 logs ③ 空 + 无 scope 的 logs ④ 与 `source=none` 对比） |
| T25 | N5 相对路径 | 12 | ✅ 齐（cwd 内命中 / 换 cwd 读不出 / 绝对路径 `relative=false`） |
| T26 | N6 显式不给 `--logs` | 7 | ✅ 齐 |
| T27 | N7 显式可用 + `--logs` 在场 | 11 | ✅ 齐（含与探测入口 `source` 不同 ⇒ 可机读区分） |
| **合计** | | **113** | **既有 72 + 新增 113 = 185** |

---

## 4. 既有断言 / 既有输出的保留证明

### 4.1 判定函数（md5 逐字比对，HEAD 版 vs 工作区版）

```
BYTE-IDENTICAL  scopeMatchesCur  (md5 a45dbebd)
BYTE-IDENTICAL  scopeUsable      (md5 98f38083)
BYTE-IDENTICAL  isTargetedRound  (声明行逐字相同)
BYTE-IDENTICAL  missingPlanned   (md5 2fb702e0)
BYTE-IDENTICAL  missingOutside   (md5 0a63f51a)
```

> 方法：`git show HEAD:tools/regress-diff.cjs` 落盘后，逐个 `grep -h -A2 "^const <fn>"` 取声明块求 md5，与工作区版比对。`isTargetedRound` 的 `-A2` 窗口跨进了本环新增的 `scopeReason` 注释块，故单独用 `-A0` 比对声明行。

### 4.2 老用法 / 探测路径 stdout **逐字节** diff（不靠肉眼）

> 装置：`C:\Temp\c25-stage2-snap\snap.cjs` —— 同一套夹具、同一组参数，**改动前后各跑一次**，落 `before/` 与 `after/` 两目录，再逐文件 `diff`。

| 场景 | 改前字节 | 改后字节 | diff 结果 |
|---|---|---|---|
| S1 老用法（无 `--logs` 无 `--scope`） | 507 | 507 | **IDENTICAL** |
| S2 自动探测 + 可用 scope | 1339 | 1339 | **IDENTICAL** |
| S3 自动探测 + 过期 scope | 1434 | 1434 | **IDENTICAL** |
| S4 自动探测 + 坏 JSON scope | 1439 | 1439 | **IDENTICAL** |
| S5 `--logs` 目录无 scope（探测未命中） | 1123 | 1123 | **IDENTICAL** |
| S6 显式路径 + 过期 scope | 805 | 805 | **IDENTICAL** |
| S7 显式路径 + 坏 JSON scope | 810 | 810 | **IDENTICAL** |
| S8 显式路径 + 可用 scope（**预期会变**） | 692 | 710 | CHANGED（**仅差 18 字节 = 6 个汉字 `（显式指定）` × 3**） |

S8 的逐字 diff（唯一一处 stdout 变化）：

```
< === 本轮范围（scope）· 定向重跑 · C:\…\fix\scope-usable.json
> === 本轮范围（scope）· 定向重跑 · C:\…\fix\scope-usable.json（显式指定）
```

⇒ 老用法与探测路径**逐字未变**（环 1 §8 验收第 3/4 条达成）；显式可用路径只多一个入口标记，且该标记是环 1 §4 A2 明文裁定的。

### 4.3 `--json` 既有字段逐字节 diff

对 `--json` 做「**投影**」——删掉 C25 新增的 5 个字段后与改前逐字节比对：

```
IDENTICAL  S1-old-usage.legacy.json
IDENTICAL  S2-probe-usable.legacy.json
IDENTICAL  S3-probe-stale.legacy.json
IDENTICAL  S4-probe-badjson.legacy.json
IDENTICAL  S5-probe-none.legacy.json
IDENTICAL  S6-explicit-stale.legacy.json
IDENTICAL  S7-explicit-badjson.legacy.json
IDENTICAL  S8-explicit-usable-EXPECT-CHANGE.legacy.json
```

⇒ 既有 9 个 scope 字段 + 其余全部顶层字段（含 `added` / `mustRecheck` / `lost` / `missing` / `missingPlanned` / `missingOutside` / `logSources` …）**全部逐字节未变**；既有消费者（仓内只有自测）不受影响。

### 4.4 换行口径

`node` 精确计数：HEAD 版 `regress-diff.cjs` = **CRLF 0 / LF 693 / 孤立 CR 0**；工作区版 = **CRLF 0 / LF 764 / 孤立 CR 0**；自测文件 = **CRLF 0 / LF 683 / 孤立 CR 0**。⇒ **纯 LF，无混合换行**，与仓内存储口径一致（`git` 报的 "LF will be replaced by CRLF" 是仓级 `core.autocrlf=true` 对**未受 `.gitattributes` 约束**的 `.cjs` 的既有行为，与本环无关；`.gitattributes` 只约束 `*.ps1`）。

---

## 5. 红线自查

| 红线 | 自查方式 | 结果 |
|---|---|---|
| 产品码（`electron/**` · `src/**` · `resources/**`）零改动 | `git status --porcelain` | ✅ 无 tracked 改动（仅 3 个链前遗留 untracked，与会话开始时的快照完全一致） |
| 套件（`suites/**`）零改动 | `git status --porcelain` | ✅ 无 |
| **任何 `.ps1` 零字节改动** | `git status --porcelain -- docs/relay/*.ps1` | ✅ 4 个全部 clean |
| `package.json` 零改动 / 零新增依赖 | `git status --porcelain -- package.json` | ✅ clean |
| MCP 工具数恒 27 | 本环未触碰任何 MCP 代码（写集仅 `tools/**`） | ✅ 结构上未变；**运行时计数由环 3 复核** |
| 不跑全量 L1 | 本环**未跑** L1 | ✅ L1 基线沿用 **3202/0/4** |
| 禁 `git add -A` / 链环不做 git 写 | 本环**零 git 写**（只用了 `status` / `diff` / `show` / `config` 等只读命令） | ✅ |
| 9223 全程不碰 | 本环未起任何 Electron 实例 | ✅ |
| 禁止无主静默 kill 进程 | 本环**未 kill 任何进程** | ✅ 8898 在位夹具原样保留（环 1 §9 裁定） |
| 临时产物落 `C:\Temp` 且不删 | `C:\Temp\c25-stage2-snap\`（`snap.cjs` / `before\` / `after\` / `selftest-after.txt` / `head-regress-diff.cjs` / `redline.cjs` / `le.cjs`）+ `C:\Temp\c25-stage2-n1n7\`（`probe.cjs` / `before.cjs` / `fix\` / `out\`） | ✅ **均未删除** |
| 不删、不放宽任何既有断言 | 自测 `--numstat` = **+218 / −0**（纯增量） | ✅ |

---

## 6. 风险登记变化（对照环 1 §7）

| # | 环 1 风险 | 环 2 实际处置 | 状态 |
|---|---|---|---|
| **R1** | 新增 `[scope 不是对象]` 会把 truthy 非对象从「[scope 过期]」改到新分支 | **已发生**（N3e/f/g 实测：改前 `[scope 过期]` → 改后 `[scope 不是对象]`）。仓内消费者仅 selftest 且改前无该用例 ⇒ **仓内零影响**；对外（若有外部脚本消费 stdout 文案）**属可见变更**，已在此如实登记 | **已发生 · 已登记**（R1 由「潜在」转「已发生」） |
| R2 | 新增 `--json` 字段 | 只增不删不改名；§4.3 投影 diff 8/8 逐字节相同 ⇒ 既有消费者不受影响 | ✅ 已消 |
| R3 | stdout scope 段加 `（显式指定）` | 老用法**根本不打印该段**（§4.2 S1 逐字节相同）；探测路径逐字不变；仅**显式可用**路径多 6 汉字（S8 唯一变化） | ✅ 已消（范围已量化） |
| **R4** | **N4 的行为变更**（显式空值不再自动探测） | **已发生**：N4b 改前 `probed=true / usable=true / targeted=true`（**静默套用别的轮的 scope**）→ 改后 `probed=false / usable=false / 全量口径` + `[scope 为空]` 明确提示。**这正是目标句要求的「消掉静默忽略」**，只影响「用户显式写了空的 `--scope=`」这一新增分支；「没给 `--scope`」的老路径（`source=none`）逐字未变 | **已发生 · 已登记**（属目标句范围内） |
| R5 | 相对路径口径写死为 cwd | 语义**未改**（仍是 Node 默认的 `process.cwd()` 解析，仍不拒绝相对路径），只把它变成可见：`relative` 标出相对性、`resolved` 给出 cwd 解析结果、stdout 标出「（显式指定·相对路径按当前工作目录解析）」。N5a/N5b 实测：换 cwd ⇒ 读不出且**有提示**，不再静默 | ✅ 已消 |
| R6 | 环 3 跑批器自测 159/0 撞 8898 在位夹具 | 本环**未跑**跑批器自测（属环 3 门禁）；8898 原样保留、未 kill | ⏳ 留给环 3 |
| R7 | C24 产物被本链覆盖 | 环 1 已复制归档为 `stage-{1..4}-c24-inventory.md`（**四份齐备**，本环复核：4 个文件均在，`stage-2-c24-inventory.md` 头 6 行确为 C24 环 2 产物）；本环写 `stage-2-inventory.md` = 覆盖 C24 环 2 产物，**原件已在副本中留证** | ✅ 已消 |

**新增风险（环 2 产生）**：

| # | 风险 | 影响 | 处置 |
|---|---|---|---|
| **R8** | `scopeSource` 的 `empty` 判定依赖 **`--scope=` 必须带等号**；`--scope`（无等号）仍视作「没给」 | 用户写 `--scope` 忘写等号 ⇒ 仍走自动探测（老行为） | 属环 1 §4.1 A4 明确裁定的「维持现状，不引入新语义」。**已在 §7 遗留问题登记**，不在本链处理 |
| **R9** | `relative` 字段按环 1 §6.2 字面口径取 `scopePath` 是否绝对 ⇒ 若 `--logs` 是**相对**目录，探测来的 scope 其 `relative` 会是 `true` | 语义上 `relative` 描述的是「最终 scopePath 是否相对」，而非「用户是否给了相对路径」 | 与环 1 裁定字面一致；本环**未改**。仅在 `--json` 里出现，不影响 stdout 与判定。若人工认为应另设字段，属计划外变更 → 登记于 §7 |

---

## 7. 遗留问题（不在本环解决）

1. **README 未记录「相对路径按 cwd 解析」这条口径** —— 本链写集只含 `tools/**`，README 属环 4 交人工范围。工具头注释已补（§1.1 附项），仓内可查口径。
2. **`--scope`（无等号）仍视作「没给」** —— 环 1 §4.1 A4 裁定维持现状；若人工认为应视为「显式空值」，属计划外变更。
3. **R1 的对外可见性** —— 若有仓外脚本消费差分器 stdout 并匹配 `[scope 过期]`，非对象场景的文案已变；仓内零影响，已在 §6 如实登记。
4. **R9 的 `relative` 语义** —— 若需「用户是否给了相对路径」这一独立维度，需新增字段（计划外变更）。
5. **跑批器自测 159/0 与 8898 在位夹具** —— 属环 3 门禁；按环 1 §9 裁定优先复用，不 kill。
6. **MCP 运行时计数 27** —— 本环未触碰 MCP 代码，运行时复核留给环 3。
7. **`docs/relay/stage-2-inventory.md` 本文件覆盖了 C24 环 2 产物** —— 原件已在 `docs/relay/stage-2-c24-inventory.md` 留证（复制不删原件）。

---

## 8. 交棒清单（给环 3 · 实测对拍）

**环 3 必做**（依环 1 §8「环 3 验收判据」，本环只落地实现，未代跑）：
1. `node tools/regress-diff-selftest.cjs` ⇒ **≥ 72/0 且 T21–T27 全绿**（环 2 实测 **185/0**）。
2. **跑批器自测 159/0**（环 3 门禁；注意 8898 在位夹具，勿无主静默 kill）。
3. `pnpm typecheck` / `pnpm build` RC0。
4. N1–N7 逐条实跑取证（环 2 已在 `C:\Temp\c25-stage2-n1n7\` 留全套证据，环 3 可复跑或复用）。
5. 正例对拍：显式 `--scope=` 与自动探测两条入口**判定结果一致**（环 2 实测 N6/N7/P1 三者同为 `usable=true / targeted=true`）。
6. **不跑全量 L1**（仅 `tools/**` 改动）；L1 基线沿用 **3202/0/4**。
7. MCP 运行时计数复核 27。

**环 3 可直接复用的证据产物**：
- `C:\Temp\c25-stage2-n1n7\out\report.md` / `report.json` —— N1–N7 + P1/P2 对照总表
- `C:\Temp\c25-stage2-n1n7\out\before-after.md` —— N3/N4 改前改后直接对拍
- `C:\Temp\c25-stage2-snap\before\` 与 `after\` —— 老用法/探测路径 stdout 逐字节 diff 双份
- `C:\Temp\c25-stage2-snap\selftest-after.txt` —— 自测全量输出（185 PASS / 0 FAIL）

**环 4 交人工**：git commit + push（**禁 `git add -A`**）；活台账 `docs/relay.json` move 腾位；README §5.175 + §8 + 目录行；`task.md` 第一百七十阶段；C24 归档四份副本核对。

**本环零改动声明**：本环**未修改**任何产品码 / 套件 / `.ps1` / `package.json`；仓内写入仅 `tools/regress-diff.cjs`、`tools/regress-diff-selftest.cjs`、本产物、台账 patch、下一环 prompt。**未做任何 git 写**（commit/push/tag 属人工验收点）。

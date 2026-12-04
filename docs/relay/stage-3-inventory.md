# C25 · 环 3 —— 实测对拍（自测 + 正例 + 负例）

> 链 `relay-chain-20261204-201333` · 标签 `[1204-2013]` · 环 3/4（relay-03of04）· session `c1cd53f6-b483-40d9-ae26-25ea0adffdff` · 2026-12-04 20:31 起
> 台账起点核验：`status=running`、`current_stage=3`、`max_stages=4` ✓（`docs/relay.json` 原文）。
> 本环**零改动 `tools/**`**：写集 = 本产物 + 台账 patch + 下一环 prompt + `C:\Temp\c25-stage3-*`。
> **未做任何 git 写**（commit/push/tag 属人工验收点）；**未 kill 任何进程**；**9223 全程不碰**。
> 覆盖说明：本文件原先存放 C24 环 3 产物，**原件已在被覆盖前复制为 `docs/relay/stage-3-c24-inventory.md`**（复制不删原件）。

---

## 0. 结论速览

| 门禁项 | 结果 | 证据 |
|---|---|---|
| 差分器自测 | **185 PASS / 0 FAIL**（既有 **72 条逐字保留** + 新增 **T21–T27 共 113 条全绿**） | `C:\Temp\c25-stage3-selftest\regress-diff-selftest.txt` |
| 跑批器自测 | **159 PASS / 0 FAIL** | `C:\Temp\c25-stage3-selftest\run-gui-suites-selftest.txt` |
| `pnpm typecheck` | **RC0** | 本环亲跑，输出见 §1.3 |
| `pnpm build` | **RC0** | 本环亲跑，输出见 §1.4 |
| MCP 运行时工具计数 | **27**（`tools/list` 实跑） | `C:\Temp\c25-stage3-mcp\mcp-count.json` |
| 正例对拍 | 判定**逐字段一致**、stdout 归一化后**逐字一致**、两条入口**可区分** | `C:\Temp\c25-stage3-n1n7\out\positive-compare.md` |
| 负例 N1–N7 | **逐条实跑**，全部符合环 1 §4 裁定 | `C:\Temp\c25-stage3-n1n7\out\report.md` |
| 自动探测 / 老用法零回归 | **7/8 场景 stdout + `--json` 投影逐字节相同**；第 8 个是**裁定内的预期变化** | `C:\Temp\c25-stage3-snap\diff-report.md` |
| 既有判定函数 | 五者 HEAD vs 工作区 **md5 逐字相同** | `C:\Temp\c25-stage3-verify\verify-report.md` |
| 全量 L1 | **未跑**（沿用基线 **3202 PASS / 0 FAIL / 4 SKIP / 107 套**） | §1.5 |

---

## 1. 门禁逐项实测结果

### 1.1 差分器自测（`node tools/regress-diff-selftest.cjs`）

```
=== 自测结果：PASS 185 / FAIL 0
=== 全部通过
```

- 既有 **T1–T20（72 条）逐字保留且全绿** —— 机械证明见 §2.3（HEAD 466 行**零删改**、净增 218 行）。
- 新增 **T21–T27（113 条）全绿**，逐组与环 1 §6.3 判据一一对应（环 2 §3.3 已列组表，本环复跑**未漂移**）。
- 产物：`C:\Temp\c25-stage3-selftest\regress-diff-selftest.txt`（全量 PASS 明细）。

### 1.2 跑批器自测（`node tools/run-gui-suites-selftest.cjs`）

```
=== 自测结果：PASS 159 / FAIL 0
=== 全部通过
```

- 这是**环 3 专属门禁**（环 2 未跑），本环亲跑达成。
- 8898 在位夹具处置见 §5.3；**未无主静默 kill**。

### 1.3 `pnpm typecheck` ⇒ **RC0**

```
$ tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit
（无输出 = 无诊断）
```

### 1.4 `pnpm build` ⇒ **RC0**

```
$ electron-vite build
✓ 40 modules transformed.   out/main/index.js  659.36 kB
✓ 3 modules transformed.    out/preload/index.js 12.97 kB
✓ 63 modules transformed.   out/renderer/assets/index-*.js 1,434.11 kB
✓ built in 134ms / 15ms / 299ms
```

> `out/` 是构建产物目录（未跟踪），不构成仓内 tracked 改动。

### 1.5 全量 L1 —— **本环未跑（按裁定）**

- 理由：改动**只在 `tools/**`**（差分器与其自测），**零产品码 / 零套件 / 零 `.ps1` / 零依赖**改动 ⇒ 不存在影响 L1 套件的行为面。
- 基线沿用：**3202 PASS / 0 FAIL / 4 SKIP（107 套）**（C23 口径）。

### 1.6 MCP 运行时工具计数复核 ⇒ **27**（只读）

`C:\Temp\c25-stage3-mcp\mcp-count.cjs`：起一个**短命** `node resources/mcp/host-server.mjs` stdio 进程，发 `initialize` + `tools/list`，统计工具数。

```json
{ "initializeOk": true, "serverInfo": { "name": "ecclaw-host", "version": "0.1.0" },
  "toolCount": 27, "stderr": "" }
```

- 27 个工具名：`ecclaw_list_capabilities` / `open_page` / `read_dom` / `run_action` / `run_data_query` / `run_extract` / `run_observe` / `watch` / `watch_stop` / `next_event` / `events_since` / `event_replay` / `event_summary` / `event_export` / `export_list` / `profile_list` / `profile_use` / `guard_rules` / `guard_clear_session` / `guard_remove` / `click` / `scroll` / `approval_status` / `intercept_next` / `wait_navigation` / `host_status` / `document_preview`。
- **未改 MCP 任何一行**；该宿主进程只读 stdio、**不绑端口、不写文件**，跑完自行退出（未 kill）。

---

## 2. 正例对拍 + 零回归（逐字节，不靠肉眼）

### 2.1 正例：显式入口 vs 自动探测入口（同一 scope 文件、同一 `--logs`）

> 装置：`C:\Temp\c25-stage3-n1n7\probe.cjs` → `out\positive-compare.md`
> 两条入口指向**同一个** `gui-run-scope.json`（同路径、同内容、同 `--logs`）⇒ stdout 的**唯一**允许差异 = 入口标记。

| 维度 | 显式入口 P3a | 自动探测入口 P3b | 一致 |
|---|---|---|---|
| `scope.usable` / `matchedCur` / `targeted` | true / true / true | true / true / true | ✅ |
| `scope.picked` / `only` / `selected` / `ran` | `["a"]` / `""` / `["a-e2e.cjs"]` / `["a-e2e.cjs"]` | 同左 | ✅ |
| 顶层 `added` / `lost` / `mustRecheck` | `[]` / `[]` / `[]` | 同左 | ✅ |
| 顶层 `missing` / `missingPlanned` / `missingOutside` | 4 项 / `[]` / 4 项 | 同左 | ✅ |
| 回落口径 | 定向（`本轮未跑（定向重跑范围外）4 项`） | 定向（同） | ✅ |
| stdout（入口标记归一化后） | — | — | ✅ **逐字一致** |
| `--json.scope.source` | `explicit`（`probed=false`） | `probed`（`probed=true`） | ✅ **可区分** |

⇒ **环 1 §8「正例：两条入口判定结果一致 + 入口可区分」达成。**

### 2.2 零回归：改前（HEAD）vs 改后（工作区）逐字节对拍

> 装置：`C:\Temp\c25-stage3-snap\snap.cjs` → `diff-report.md`
> 改前 = `git show HEAD:tools/regress-diff.cjs` **字节直写**（避开 shell 重定向的换行/编码改写），改后 = 工作区文件；比较用 `Buffer.compare`。

| 场景 | 改前字节 | 改后字节 | stdout | `--json` 投影（既有字段） | 判定 |
|---|---|---|---|---|---|
| S1 老用法（无 `--logs` 无 `--scope`） | 507 | 507 | IDENTICAL | IDENTICAL | ✅ |
| S2 自动探测 + 可用 scope | 1339 | 1339 | IDENTICAL | IDENTICAL | ✅ |
| S3 自动探测 + 过期 scope | 1434 | 1434 | IDENTICAL | IDENTICAL | ✅ |
| S4 自动探测 + 坏 JSON scope | 1439 | 1439 | IDENTICAL | IDENTICAL | ✅ |
| S5 `--logs` 目录无 scope（探测未命中） | 1123 | 1123 | IDENTICAL | IDENTICAL | ✅ |
| S6 显式路径 + 过期 scope | 805 | 805 | IDENTICAL | IDENTICAL | ✅ |
| S7 显式路径 + 坏 JSON scope | 810 | 810 | IDENTICAL | IDENTICAL | ✅ |
| S8 显式路径 + 可用 scope | 692 | 710 | **CHANGED** | IDENTICAL | ✅ 预期内 |

S8 的**全部**差异（唯一一行）：

```
< === 本轮范围（scope）· 定向重跑 · C:\…\scope-usable.json
> === 本轮范围（scope）· 定向重跑 · C:\…\scope-usable.json（显式指定）
```

⇒ 老用法与自动探测路径 **stdout 与既有 `--json` 字段逐字节不变**（门禁第 4 条达成）；唯一变化是环 1 §4 A2 明文裁定的入口标记，且**只影响「显式且可用」这一条路径**。

### 2.3 既有判定函数 / 提示文案 / 断言保留复核

> 装置：`C:\Temp\c25-stage3-verify\verify.cjs` → `verify-report.md`

| 既有判定函数 | 改前 md5 | 改后 md5 | 结论 |
|---|---|---|---|
| `scopeMatchesCur` | e88a02f7 | e88a02f7 | ✅ BYTE-IDENTICAL |
| `scopeUsable` | f18f8376 | f18f8376 | ✅ BYTE-IDENTICAL |
| `isTargetedRound` | 1c73901d | 1c73901d | ✅ BYTE-IDENTICAL |
| `missingPlanned` | c3e7d867 | c3e7d867 | ✅ BYTE-IDENTICAL |
| `missingOutside` | 96716ffa | 96716ffa | ✅ BYTE-IDENTICAL |

| 既有文案（**只数代码行**，剔除文件头裁定注释里的引用） | 改前 | 改后 | 结论 |
|---|---|---|---|
| `[scope 读不出] …` | 1 | 1 | ✅ 一致 |
| `[scope 过期] …` | 1 | 1 | ✅ 一致 |
| `（自动探测）` | 1 | 1 | ✅ 一致 |

**换行口径**：`regress-diff.cjs` 改前 CRLF 0 / LF 693 / 孤立 CR 0，改后 **0 / 764 / 0**；自测文件改前 0 / 465 / 0，改后 **0 / 683 / 0** ⇒ 纯 LF、无混合换行。

**T1–T20 逐字保留的机械证明**：把 HEAD 版自测的 466 行按顺序在工作区版里**逐行查找**，**丢失行数 = 0**（净增 218 行）⇒ 既有断言**零删改、零放宽、零删除**（新增内容 = 文件头 C25 组说明 + T21–T27 组）。

---

## 3. N1–N7 负例复跑表（改后实跑，逐条取证）

> 装置：`C:\Temp\c25-stage3-n1n7\probe.cjs` → `out\report.md` / `report.json` / `out\<case>.stdout` / `out\<case>.json`
> 夹具：prev = 5 套件（a–e），cur = 1 套件（`a-e2e.cjs: PASS=6 FAIL=0`）；**全部落 `C:\Temp`，不碰仓内目录**。

| 用例 | 场景 | exit | source | probed | usable | targeted | reason | relative | 提示 | 回落口径 | 与环 1 裁定 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| N1-notexist | 显式路径不存在 | 0 | explicit | false | false | false | unreadable | false | `[scope 读不出] …ENOENT…` | 全量 | ✅ 一致 |
| N2-directory | 显式路径是目录 | 0 | explicit | false | false | false | unreadable | false | `[scope 读不出] …EISDIR…` | 全量 | ✅ 一致 |
| N3a-null | 非对象 `null` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 null）…` | 全量 | ✅ 一致 |
| N3b-false | 非对象 `false` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 boolean）…` | 全量 | ✅ 一致 |
| N3c-zero | 非对象 `0` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 number）…` | 全量 | ✅ 一致 |
| N3d-emptystr | 非对象 `""` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 string）…` | 全量 | ✅ 一致 |
| N3e-emptyarr | 非对象 `[]` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 array）…` | 全量 | ✅ 一致（**归因已从「过期」纠正**） |
| N3f-num123 | 非对象 `123` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 number）…` | 全量 | ✅ 一致 |
| N3g-strx | 非对象 `"x"` | 0 | explicit | false | false | false | not-object | false | `[scope 不是对象] …（读到 string）…` | 全量 | ✅ 一致 |
| N4a-empty-nologs | `--scope=` 空（无 `--logs`） | 0 | **empty** | false | false | false | empty | false | `[scope 为空] …` | 全量 | ✅ 一致 |
| N4b-empty-logs-has-scope | `--scope=` 空 + `--logs` **含别的轮的 scope** | 0 | **empty** | **false** | **false** | false | empty | false | `[scope 为空] …` | **全量**（改前为「静默套用别的轮 scope」⇒ 定向） | ✅ 一致（**静默套用已消除**） |
| N4c-empty-logs-no-scope | `--scope=` 空 + `--logs` 无 scope | 0 | empty | false | false | false | empty | false | `[scope 为空] …` | 全量 | ✅ 一致 |
| N5a-relative-hit | 相对路径（cwd 内命中） | 0 | explicit | false | **true** | true | usable | **true** | （无；scope 段带相对口径标记） | 定向 | ✅ 一致 |
| N5b-relative-miss | 同一相对串换 cwd | 0 | explicit | false | false | false | unreadable | true | `[scope 读不出] …ENOENT…` | 全量 | ✅ 一致（**不静默**） |
| N6-explicit-no-logs | 显式可用、不给 `--logs` | 0 | explicit | false | true | true | usable | false | （无；带「（显式指定）」） | 定向 | ✅ 一致 |
| N7-explicit-with-logs | 显式可用 + `--logs` 在场 | 0 | **explicit** | **false** | true | true | usable | false | （无；带「（显式指定）」、**不带**「（自动探测）」） | 定向 | ✅ 一致（**显式优先于探测**） |
| P1-probe（对照） | 自动探测入口 | 0 | **probed** | **true** | true | true | usable | false | （无；带「（自动探测）」） | 定向 | ✅ 一致 |
| P2-none（对照） | 什么都没给 | 0 | **none** | false | false | false | none | false | （无） | 全量 | ✅ 一致 |

**关键读法**：`source` 四取值 `explicit` / `probed` / `empty` / `none` **两两可区分**（`empty` 与 `none` 已分开 ⇒ N4 的「显式空值 ≠ 没给」成立）；`reason` 六取值把「读不出 / 非对象 / 过期 / 空值 / 没给 / 已采用」全部**机读可分**。

**三条核心缺口的复验结论**：
1. **N3 静默回落已消除**：7 种非对象**全部**有提示、**全部**归因为 `not-object`、**无一条**误报 `[scope 过期]`。
2. **N3 归因错误已纠正**：truthy 非对象（`[]`/`123`/`"x"`）不再被说成「ran 集合对不上」。
3. **N4 静默套用已消除**：`--scope=` 空 + `--logs` 含 scope 时 `probed=false` / `usable=false` / 回落**全量**（改前为 `probed=true` / `usable=true` / 定向）。

---

## 4. 与环 2 遗留问题 7 条的对应结论

| # | 环 2 §7 遗留问题 | 环 3 结论 | 状态 |
|---|---|---|---|
| 1 | README 未记录「相对路径按 cwd 解析」 | 本链写集不含 README；工具头注释已记该口径（`tools/regress-diff.cjs` 头部裁定 J）。**属环 4 交人工范围** | ⏳ 需人工（环 4） |
| 2 | `--scope`（无等号）仍视作「没给」 | 复核确认：`scopeFlagGiven` 用 `startsWith('--scope=')` ⇒ 无等号 ⇒ `source='none'`、仍走自动探测。**环 1 §4.1 A4「维持现状」未被扩张** | ✅ 已确认维持现状（不改） |
| 3 | R1 对外可见性（非对象场景文案由「过期」变「不是对象」） | 复跑确认：`[]`/`123`/`"x"` 三种**确实**走新文案；仓内消费者仅 selftest 且改前无该用例 ⇒ **仓内零影响**；对外可见性按 R1 如实登记 | ✅ 已登记（对外可见） |
| 4 | R9 `relative` 语义（描述「scopePath 是否相对」而非「用户是否给了相对路径」） | 复核确认：`--logs` 为相对目录时，探测来的 scope 的 `relative` 会是 `true`。**本链未改**（环 1 §6.2 字面口径）；若人工要另设字段属计划外变更 | ✅ 已确认（不改，留人工裁决） |
| 5 | 跑批器自测 159/0 与 8898 在位夹具 | **159/0 已达成**（§1.2）；8898 处置见 §5.3（属主命令行仍为仓内 `tools/fixtures/fixture-server.cjs`） | ✅ 已解决 |
| 6 | MCP 运行时计数 27 | **运行时 `tools/list` 实跑 = 27**（§1.6） | ✅ 已解决 |
| 7 | `docs/relay/stage-2-inventory.md` 覆盖 C24 环 2 产物 | 原件已在 `docs/relay/stage-2-c24-inventory.md` 留证（复制不删原件）；本环写 `stage-3-inventory.md` ⇒ 覆盖 C24 环 3 产物，**原件同样已在 `stage-3-c24-inventory.md` 留证** | ✅ 已解决 |

---

## 5. 红线自查

| 红线 | 自查方式 | 结果 |
|---|---|---|
| **本环 `tools/**` 零改动** | `git diff --numstat -- tools/`（本环开工前后一致：218/0 与 75/4，均为**环 2** 的改动） | ✅ 本环零改动 |
| 产品码（`electron/**` · `src/**` · `resources/**`）零 tracked 改动 | `git status --porcelain -- electron src resources` | ✅ 仅 3 个链前遗留 untracked（与链开始时快照一致） |
| 套件（`suites/**`）零改动 | `git status --porcelain -- suites` | ✅ 无输出 |
| **任何 `.ps1` 零字节改动** | `git status --porcelain -- docs/relay/*.ps1` | ✅ 4 个全部 clean |
| `package.json` 零改动 / 零新增依赖 | `git status --porcelain -- package.json` | ✅ clean |
| MCP 工具数恒 27 | 运行时 `tools/list` 实跑（§1.6） | ✅ 27 |
| 不跑全量 L1 | 本环**未跑** L1 | ✅ 基线沿用 3202/0/4（107 套） |
| 禁 `git add -A` / 链环不做 git 写 | 本环**零 git 写**（只用 `status` / `diff` / `show` / `numstat` 等只读命令） | ✅ |
| **9223 全程不碰** | 收尾复核 `Get-NetTCPConnection` ⇒ 9223/9231/9238/9239/8897 **均无监听**；本环未起任何 Electron 实例 | ✅ |
| 禁止无主静默 kill 进程 | 本环**未执行任何 kill / Stop-Process**；MCP 探测子进程由自身退出；跑批器自测对 8898 夹具的处置见 §5.3 | ✅ |
| 临时产物落 `C:\Temp` 且**不删** | `C:\Temp\c25-stage3-n1n7\`（probe.cjs + fix/ + out/）· `C:\Temp\c25-stage3-snap\`（snap.cjs + head-regress-diff.cjs + before/ + after/ + diff-report.md）· `C:\Temp\c25-stage3-mcp\`（mcp-count.cjs + mcp-count.json）· `C:\Temp\c25-stage3-verify\`（verify.cjs + verify-report.md）· `C:\Temp\c25-stage3-selftest\`（两份自测输出） | ✅ **均未删除** |

### 5.3 8898 在位夹具处置（如实登记）

| 时点 | 端口 | 属主 pid | 属主命令行 | 判定 |
|---|---|---|---|---|
| 环 1（20:1x） | 8898 | 457184 | `node F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs`（父 463188 已消失 ⇒ 孤儿残留） | 环 1 §9 裁定：保留原样、优先复用 |
| 环 3 收尾（20:4x） | 8898 | **121456**（创建于 20:34:52，父 224896） | `node F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs` | ✅ **仍是仓内夹具**（环 1 §9 条件 3 要求断言命令行匹配 —— 匹配） |

- 变化原因：**跑批器自测（`tools/run-gui-suites-selftest.cjs`）自身管理夹具**，把上一轮留下的孤儿夹具换成了它自己拉起的仓内副本（其 T17 ④ 断言「在位夹具已恢复（属主命令行匹配 fixture-server.cjs）」并自带「不杀第三方进程」守卫负例）。
- **本环没有对任何进程发出 kill**；夹具的替换是**跑批器自测的既定行为**，属主命令行前后**都是仓内 `tools/fixtures/fixture-server.cjs`** ⇒ 符合环 1 §9 的「仓内副本重启 + 断言命令行」口径。
- **9223 全程未碰**；其它端口（8897/9231/9238/9239）收尾时均无监听。

---

## 6. 风险登记（对照环 1 §7 / 环 2 §6）

| # | 风险 | 环 3 实测 | 状态 |
|---|---|---|---|
| R1 | 新增 `[scope 不是对象]` 改变 truthy 非对象的归因文案 | **已发生**（N3e/f/g 实测：改前 `[scope 过期]` → 改后 `[scope 不是对象]`）。仓内消费者仅 selftest 且改前无该用例 ⇒ **仓内零影响**；对外可见性已如实登记 | **已发生 · 已登记**（待人工确认对外兼容策略） |
| R2 | 新增 `--json` 字段 | 只增不删不改名；**8/8 场景 `--json` 既有字段投影逐字节相同**（§2.2） | ✅ 已消 |
| R3 | stdout scope 段加 `（显式指定）` | 老用法**根本不打印该段**；探测路径逐字不变；**仅「显式且可用」多 18 字节**（S8 唯一变化） | ✅ 已消（范围已量化） |
| R4 | N4 行为变更（显式空值不再自动探测） | **已发生且符合目标句**：`--scope=` 空 ⇒ `source=empty` / `probed=false` / `usable=false` / 回落全量 + `[scope 为空]` 提示；「没给 `--scope`」的老路径（`source=none`）逐字未变 | **已发生 · 已登记**（目标句范围内） |
| R5 | 相对路径口径写死为 cwd | 语义**未改**（仍是 `process.cwd()`），只把它变可见（`relative` / `resolved` / stdout 标记）。N5b 换 cwd ⇒ 读不出**且有提示**，不再静默 | ✅ 已消 |
| R6 | 环 3 跑批器自测撞 8898 | **未撞红**：159/0 通过；8898 处置见 §5.3，属主命令行匹配 | ✅ 已消 |
| R7 | C24 产物被本链覆盖 | 四份副本 `stage-{1..4}-c24-inventory.md` **齐备**（本环写 `stage-3-inventory.md` 时覆盖的是 C24 环 3 产物，原件已在 `stage-3-c24-inventory.md` 留证） | ✅ 已消 |
| R8 | `--scope`（无等号）仍视作「没给」 | 复核确认维持现状（环 1 A4） | ✅ 维持现状（留人工） |
| R9 | `relative` 字段语义 | 复核确认与环 1 §6.2 字面口径一致；本链未改 | ✅ 已确认（留人工） |

**环 3 未产生新风险**（本环零改码，未引入任何新的行为面）。

---

## 7. 环 4 交棒清单（收尾交接 · 交人工）

**环 4 必做**：
1. **收官总账**：四环产物核对（`stage-1/2/3-inventory.md` + 四份 C24 归档副本 `stage-{1..4}-c24-inventory.md` 齐备性）。
2. **git commit + push**（**人工验收点；禁 `git add -A`**，按文件逐个 add）：
   - `tools/regress-diff.cjs`（+75 / −4）
   - `tools/regress-diff-selftest.cjs`（+218 / −0）
   - `docs/relay/stage-{1,2,3}-inventory.md` + `stage-{1..4}-c24-inventory.md` + `docs/relay/c25-stage*.json`
   - **活台账 `docs/relay.json` 需先 move 腾位**（否则下一条链 `start-relay` 会 exit 3）；归档副本随提交。
3. **README §5.175 + §8 + 目录行**：补「显式 `--scope=` 路径的负例口径」（含 **相对路径按当前工作目录解析** 这条 —— 环 2 遗留问题 1 的落点）。
4. **`task.md` 第一百七十阶段**：C25 收官记录。
5. **交人工确认的开放项**：R1 对外文案可见性、遗留问题 2（`--scope` 无等号语义）、遗留问题 4（R9 `relative` 语义）。

**环 4 可直接复用的证据产物**：
- `C:\Temp\c25-stage3-selftest\regress-diff-selftest.txt`（185 PASS / 0 FAIL 全量明细）
- `C:\Temp\c25-stage3-selftest\run-gui-suites-selftest.txt`（159 PASS / 0 FAIL 全量明细）
- `C:\Temp\c25-stage3-n1n7\out\report.md` / `report.json`（N1–N7 + P1/P2/P3 总表）
- `C:\Temp\c25-stage3-n1n7\out\positive-compare.md`（正例对拍逐字段对照）
- `C:\Temp\c25-stage3-snap\diff-report.md`（改前改后逐字节对拍 + S8 唯一差异）
- `C:\Temp\c25-stage3-verify\verify-report.md`（判定函数 md5 / 文案计数 / 换行 / 纯增量证明）
- `C:\Temp\c25-stage3-mcp\mcp-count.json`（MCP 运行时 27 工具清单）

**本环零改动声明**：本环**未修改** `tools/**` 一行，也**未修改**任何产品码 / 套件 / `.ps1` / `package.json`；仓内写入仅 `docs/relay/stage-3-inventory.md`（本产物）、台账 patch（`docs/relay/c25-stage3-*.json`）、下一环 prompt（`docs/relay/next-relay-prompt.txt`）。**未做任何 git 写**（commit/push/tag 属人工验收点）。

# C25 · 环 4 —— 收尾交接（链终环）

> 链 `relay-chain-20261204-201333` · 标签 `[1204-2013]` · 环 4/4（relay-04of04）· session `ea8abe44-e378-407d-8434-6b06a8a076ce` · 2026-12-04 20:41 起
> 台账起点核验：`docs/relay.json` 原文 ⇒ `status=running`、`current_stage=4`、`max_stages=4` ✓（`current_stage` == 本环 stage，且 `current_stage` ≤ `max_stages`）。
> 本环写集：`docs/relay/stage-4-inventory.md`（本产物）+ `docs/relay/c25-stage4-*.json`（台账 patch）+ `C:\Temp\c25-stage4-*`（临时取证）。
> **本环 `tools/**` 零改动**（`git diff --numstat -- tools/` 与环 2 落地值完全一致：`regress-diff.cjs +75/-4`、`regress-diff-selftest.cjs +218/-0`）。
> **零 git 写**（commit / push / tag 属人工验收点）；**9223 全程不碰**；**未 kill 任何进程**；**`C:\Temp` 产物未删**。
> 覆盖说明：本文件原先存放 C24 环 4 产物，**原件已在被覆盖前复制为 `docs/relay/stage-4-c24-inventory.md`**（复制不删原件）。

---

## 0. 结论速览

| 项 | 结果 |
|---|---|
| 四环产物齐备性 | ✅ `stage-{1,2,3,4}-inventory.md` 四份在位；C24 归档副本 `stage-{1..4}-c24-inventory.md` **四份齐备**（缺 0 份） |
| 差分器自测 | **185 PASS / 0 FAIL**（本环亲跑，既有 72 + 新增 T21–T27 共 113，零漂移） |
| 跑批器自测 | **159 PASS / 0 FAIL**（本环亲跑） |
| `pnpm typecheck` / `pnpm build` | **RC0 / RC0**（本环亲跑） |
| MCP 运行时工具计数 | **27**（本环只读复核，运行时 `tools/list` 实跑） |
| 全量 L1 | **未跑**（仅 `tools/**` 改动）⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）** |
| 红线自查 | ✅ package.json / 4 个 `.ps1` / suites·electron·src·resources **零 tracked 改动**；零 git 写；9223 未起；未 kill 任何进程 |
| 本环 `tools/**` | **零改动**（numstat 与环 2 一致） |
| 终态 | 台账 `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id` 清空（两笔门禁 patch） |

---

## 1. 四环产物齐备性核对表

### 1.1 本链（C25）四环产物

| 环 | 文件 | 在位 | 大小 | 核心结论一句话 |
|---|---|---|---|---|
| 1 | `docs/relay/stage-1-inventory.md` | ✅ | 27,920 B | 取证与口径裁定（零改动）：读码钉出 4 处静默机制，实跑确认 N1–N7 现状，给出裁定表 + `--json` 契约 + 实施清单 + R1–R7 |
| 2 | `docs/relay/stage-2-inventory.md` | ✅ | 23,713 B | 实施（只改 `tools/**`）：`regress-diff.cjs` +75/−4、`regress-diff-selftest.cjs` +218/−0；改后总表 + 遗留 7 条 |
| 3 | `docs/relay/stage-3-inventory.md` | ✅ | 22,285 B | 实测对拍：门禁全绿 + 正例对拍 + 8 场景逐字节零回归 + N1–N7 复跑表 + R1–R9 |
| 4 | `docs/relay/stage-4-inventory.md` | ✅ | 本文件 | 收官总账 + 交人工清单 + 门禁复跑 + 终态与锁处置 |

### 1.2 C24 历史副本（归档，不得覆盖）

| C24 环 | 文件 | 在位 | 首行自述 | 归档方式 |
|---|---|---|---|---|
| 1 | `docs/relay/stage-1-c24-inventory.md` | ✅ | `# C24 · Stage 1 —— 取证与口径裁定（跑批器按轮分目录 + 夹具秩序 · 零改动）` | 覆盖前复制 |
| 2 | `docs/relay/stage-2-c24-inventory.md` | ✅ | `# C24 · Stage 2 —— 实施（跑批器按轮分子目录 + 自测/在位夹具秩序）` | 覆盖前复制 |
| 3 | `docs/relay/stage-3-c24-inventory.md` | ✅ | `# C24 · Stage 3 —— 实测对拍（自测 + 真跑 + 负例）` | 覆盖前复制 |
| 4 | `docs/relay/stage-4-c24-inventory.md` | ✅ | `# C24 · Stage 4 —— 收尾交接（链终环）` | 覆盖前复制 |

⇒ **四份 C24 副本全部在位，缺 0 份** ⇒ 不需要写 `blocked`。

### 1.3 台账 patch 齐备性（本链 6 笔 + 本环 2 笔）

| 文件 | 用途 |
|---|---|
| `docs/relay/c25-stage1-append.json` / `c25-stage1-done.json` | 环 1 |
| `docs/relay/c25-stage2-append.json` / `c25-stage2-done.json` | 环 2 |
| `docs/relay/c25-stage3-append.json` / `c25-stage3-done.json` | 环 3 |
| `docs/relay/c25-stage4-append.json` / `c25-stage4-close.json` | **环 4（本环）** |

---

## 2. 收官总账（一页）

### 2.1 C25 做了什么

**目标**（计划 `docs/plan-relay-next22.md`）：把 `tools/regress-diff.cjs` 在 `--scope=` 显式给路径时的负例行为**逐条钉死为可验证断言**，消掉静默回落与静默忽略，并让「显式路径」与「自动探测」两条入口在 `--json` 上**可区分**。

**改了什么**（仅 `tools/**`，共 2 文件 +293 / −4）：

| 文件 | 变更 | 性质 |
|---|---|---|
| `tools/regress-diff.cjs` | **+75 / −4** | 4 行被替换**全是结构性行**（探测守卫 `!scopePath && logsDir` → `scopeSource==='none' && logsDir`；`if (scopeReadError)` 分支头换成新的 `scopeSource==='empty'` 分支；scope 段输出行换成 `scopeTag` 变量；`ran: scopeRan` 行加上 5 个新 `--json` 字段）。**零判定函数行、零既有提示文案行** |
| `tools/regress-diff-selftest.cjs` | **+218 / −0** | **纯增量** ⇒ T1–T20 逐字保留、零放宽、零删除的机械证明；新增 T21–T27 共 113 条断言 |

**核心机制变化**（3 条）：

1. **入口来源可机读**：`--json.scope` 新增 5 字段 —— `source`（`explicit` / `probed` / `empty` / `none`）、`resolved`（cwd 解析绝对路径）、`relative`（是否相对）、`reason`（`usable` / `empty` / `unreadable` / `not-object` / `stale` / `none`）、`readError`（原始读错消息）。既有 9 个 scope 字段与全部顶层字段**一字不改、语义不变**。
2. **两条提示分支新增**：`[scope 不是对象] <path>：顶层不是 JSON 对象（读到 <类型>），取不到 ran/picked/selected 字段 ⇒ 不采用，回落到全量口径` 与 `[scope 为空] --scope= 给了空值 ⇒ 不采用任何 scope（也不自动探测日志目录里的 gui-run-scope.json），回落到全量口径`。既有两句 `[scope 读不出] …` / `[scope 过期] …` **逐字保留**。
3. **显式入口标记**：stdout 的 scope 段显式路径追加 `（显式指定）`，相对路径追加 `（显式指定·相对路径按当前工作目录解析）`；探测路径的 `（自动探测）` **逐字不动**。

### 2.2 判定口径 N1–N7（环 1 裁定 → 环 3/4 实测闭环）

> 裁定总原则：**只补可见性，不改判定** —— 负例一律仍 `scopeUsable=false` ⇒ 仍回落全量口径；退出码一律仍 `0`。

| # | 负例 | 改前现状（环 1 实测） | 裁定后的期望行为（环 3/4 实测达成） | 提示 | `--json` 机读判据 |
|---|---|---|---|---|---|
| **N1** | 显式路径**不存在** | `[scope 读不出] …ENOENT…`（行为已正确，缺口只在无断言） | **只补断言，不改产品** | `[scope 读不出] …`（逐字沿用） | `source='explicit'` · `reason='unreadable'` · `readError≠''` · `usable=false` · `probed=false` · exit 0 |
| **N2** | 显式路径**是目录** | `[scope 读不出] …EISDIR…`（同上） | **只补断言，不改产品** | `[scope 读不出] …`（逐字沿用） | 同 N1，`readError` 含 `EISDIR` |
| **N3** | 合法 JSON **但非对象**（7 种：`null`/`false`/`0`/`""`/`[]`/`123`/`"x"`） | falsy 4 种 ⇒ **完全静默**、零提示；truthy 3 种 ⇒ **归因错误**（误报 `[scope 过期] …ran 集合对不上…`） | **必须补提示 + 修正归因**，判定一字不改 | **新增** `[scope 不是对象] …（读到 <类型>）…` | `reason='not-object'` · `usable=false` · `matchedCur=false` · **绝不出现 `[scope 过期]`** · exit 0 |
| **N4** | `--scope=` **空值** | 当成「没给」；给了 `--logs` 时**静默套用别的轮的 scope**（`probed=true`/`usable=true`，口径由全量变定向） | **消掉静默**：显式空值 ⇒ **不自动探测** + 明确提示；判定不变 | **新增** `[scope 为空] …` | `source='empty'` · `reason='empty'` · `path=''` · `probed=false` · `usable=false` · 与「没给」（`source='none'`）**可区分** |
| **N5** | `--scope=` **相对路径** | 按 `process.cwd()` 解析；读不出有提示；**恰好命中别的 scope 时静默套用** | **口径定义**：一律按 cwd 解析（不改解析行为、不拒绝相对路径）；**解析基准与结果必须可见** | scope 段追加 `（显式指定·相对路径按当前工作目录解析）` | `source='explicit'` · `relative=true` · `resolved=<cwd 解析绝对路径>` · `path` 保留**用户原值** |
| **N6** | 显式 scope **不给 `--logs`** | scope 照常参与，但 stdout scope 段**无入口标记** | **补入口标记**；判定一字不改 | `（显式指定）` | `source='explicit'` · `probed=false` · `usable=true` · `targeted=true` |
| **N7** | 显式 scope **可用** | 只能靠 `probed=false` **负向推断** | **新增正向字段 `source`**，正反两侧都可机读 | `（显式指定）`，**不含** `（自动探测）` | `source='explicit'` · `probed=false` · `usable=true` · `matchedCur=true` · `path`=用户原值 · `resolved`=绝对路径 |

**附带的必要性裁定（环 1 §4.1）**：A1 新增 `readError` + `reason`（否则三种回落原因在 `--json` 上同形，负例无法钉成机读断言）· A2 显式入口加 stdout 标记（探测路径逐字不动）· A3 N4 行为变更属目标句范围内（老路径 `source='none'` 一字不改）· A4 `--scope`（**无等号**）仍视作「没给」，**维持现状不扩张**。

### 2.3 门禁结果（本环亲跑复核，环 3 首跑口径一致）

| 门禁 | 环 3 | **环 4 亲跑** | 结论 |
|---|---|---|---|
| `node tools/regress-diff-selftest.cjs` | 185 / 0 | **185 PASS / 0 FAIL** | ✅ 零漂移（既有 72 + 新增 113） |
| `node tools/run-gui-suites-selftest.cjs` | 159 / 0 | **159 PASS / 0 FAIL** | ✅ 零漂移 |
| `pnpm typecheck` | RC0 | **RC0** | ✅ |
| `pnpm build` | RC0 | **RC0** | ✅（`electron-vite build`，renderer 1,434.11 kB，built in 220ms） |
| MCP 运行时工具计数 | 27 | **27**（`initializeOk=true`，`ecclaw-host` 0.1.0） | ✅ 红线恒定 |
| 全量 L1 | 未跑 | **未跑** | 基线沿用 **3202 / 0 / 4（107 套）** |

### 2.4 零回归证据（逐字节，不靠肉眼）

> 装置（环 3）：`C:\Temp\c25-stage3-snap\snap.cjs` —— 改前 = `git show HEAD:tools/regress-diff.cjs` **字节直写**，改后 = 工作区文件，`Buffer.compare` 比较。

| 场景 | stdout | `--json` 既有字段投影 | 判定 |
|---|---|---|---|
| S1 老用法（无 `--logs` 无 `--scope`） | **IDENTICAL** | **IDENTICAL** | ✅ |
| S2 自动探测 + 可用 scope | **IDENTICAL** | **IDENTICAL** | ✅ |
| S3 自动探测 + 过期 scope | **IDENTICAL** | **IDENTICAL** | ✅ |
| S4 自动探测 + 坏 JSON scope | **IDENTICAL** | **IDENTICAL** | ✅ |
| S5 `--logs` 目录无 scope | **IDENTICAL** | **IDENTICAL** | ✅ |
| S6 显式路径 + 过期 scope | **IDENTICAL** | **IDENTICAL** | ✅ |
| S7 显式路径 + 坏 JSON scope | **IDENTICAL** | **IDENTICAL** | ✅ |
| S8 显式路径 + 可用 scope | CHANGED（**唯一一行**，多 `（显式指定）` = 18 字节） | **IDENTICAL** | ✅ 环 1 §4 A2 明文裁定 |

**保留复核**（环 3 `C:\Temp\c25-stage3-verify\verify-report.md`）：五个既有判定函数（`scopeMatchesCur` / `scopeUsable` / `isTargetedRound` / `missingPlanned` / `missingOutside`）md5 与 HEAD **逐字相同**；既有提示文案 `[scope 读不出] …` / `[scope 过期] …` 与 `（自动探测）` 各 **1 行且在 diff 上下文里**；纯 LF（CRLF 0）；自测文件 HEAD 466 行按序全在、净增 218、**删改 0 行**。

### 2.5 正例对拍（两条入口判定一致 + 机读可区分）

同一 scope 文件、同一 `--logs` 下：显式入口 vs 自动探测入口 ⇒ scope 7 字段 + 顶层 6 字段**逐字段一致**；stdout 归一化入口标记后**逐字一致**；`--json.scope.source` **不同**（`explicit` vs `probed`）⇒ 两条入口机读可区分。证据：`C:\Temp\c25-stage3-n1n7\out\positive-compare.md`。

---

## 3. 门禁逐项结果表（本环亲跑）

| # | 门禁项 | 命令 / 方式 | 结果 | 证据落盘 |
|---|---|---|---|---|
| 1 | 差分器自测 | `node tools/regress-diff-selftest.cjs` | **185 PASS / 0 FAIL** | `C:\Temp\c25-stage4-selftest\regress-diff-selftest.txt` |
| 2 | 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | **159 PASS / 0 FAIL** | `C:\Temp\c25-stage4-selftest\run-gui-suites-selftest.txt` |
| 3 | 类型检查 | `pnpm typecheck` | **RC0**（无诊断输出） | `C:\Temp\c25-stage4-selftest\typecheck.txt` |
| 4 | 构建 | `pnpm build` | **RC0** | `C:\Temp\c25-stage4-selftest\build.txt` |
| 5 | 全量 L1 | —— | **未跑**（按裁定；仅 `tools/**` 改动 ⇒ 无影响 L1 的行为面） | 基线 **3202 / 0 / 4（107 套）** |
| 6 | MCP 工具计数 | 短命 `node resources/mcp/host-server.mjs` stdio + `tools/list` | **27**，`initializeOk=true`，stderr 空 | `C:\Temp\c25-stage4-mcp\mcp-count.json` / `.out.txt` |
| 7 | `tools/**` 本环零改动 | `git diff --numstat -- tools/` | `218 0` + `75 4`（= 环 2 落地值，本环未动） | — |

### 3.1 红线自查（本环亲跑）

| 红线 | 自查方式 | 结果 |
|---|---|---|
| `package.json` 零改动 / 零新增依赖 | `git status --porcelain -- package.json` | ✅ clean |
| 任何 `.ps1` 零字节改动 | `git status --porcelain -- docs/relay/*.ps1` | ✅ 4 个全部 clean |
| 套件 `suites/**` 零改动 | `git status --porcelain -- suites` | ✅ 无输出 |
| 产品码 `electron/**` · `src/**` · `resources/**` 零 tracked 改动 | `git status --porcelain` | ✅ 仅链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`），与链开始快照一致 |
| MCP 工具数恒 27 | 运行时 `tools/list` 实跑 | ✅ 27 |
| 不跑全量 L1 | 本环未跑 | ✅ 基线沿用 3202/0/4 |
| 禁 `git add -A` / 链环零 git 写 | 本环只用了 `status` / `diff` / `numstat` 等只读命令 | ✅ 零 git 写 |
| **9223 全程不碰** | 收尾 `Get-NetTCPConnection -State Listen` ⇒ **9223 / 9231 / 9238 / 9239 / 8897 均无监听**；本环未起任何 Electron 实例 | ✅ |
| 禁止无主静默 kill 进程 | 本环**未执行任何 kill / Stop-Process**；MCP 探测子进程由自身退出 | ✅ |
| 临时产物落 `C:\Temp` 且不删 | `C:\Temp\c25-stage4-selftest\`（4 份输出）· `C:\Temp\c25-stage4-mcp\`（脚本 + 2 份输出） | ✅ **未删** |

### 3.2 8898 在位夹具（如实登记）

收尾实测：8898 监听中，属主 pid **341100**，命令行 `"D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs` ⇒ **仍是仓内夹具**（环 1 §9「仓内副本 + 断言命令行」口径成立）。属主 pid 由环 3 的 121456 变为 341100，原因是**跑批器自测自身管理夹具**（其 T17 ④ 的 `finally` 恢复逻辑）—— 本环**未对任何进程发出 kill**。9223 全程未起、未碰。

---

## 4. 风险登记 R1–R9 最终状态

| # | 风险 | 最终状态 | 处置结论 |
|---|---|---|---|
| **R1** | 新增 `[scope 不是对象]` 把 truthy 非对象从「[scope 过期]」改到新分支 | **已发生 · 已登记** | 实测 N3e/f/g 确实换文案；仓内消费者仅 selftest 且改前无该用例 ⇒ **仓内零影响**；对外可见性留给人工确认兼容策略 |
| **R2** | 新增 `--json` 字段 | ✅ **已消** | 只增不删不改名；**8/8 场景 `--json` 既有字段投影逐字节相同** |
| **R3** | stdout scope 段加 `（显式指定）` | ✅ **已消** | 老用法根本不打印该段（S1 逐字节相同）；探测路径逐字不变；**仅「显式且可用」多 18 字节**（S8 唯一变化） |
| **R4** | N4 行为变更（显式空值不再自动探测） | **已发生 · 已登记** | 正属目标句要求的「消掉静默忽略」；只影响「显式写了空 `--scope=`」这一新增分支；「没给 `--scope`」的老路径（`source='none'`）逐字未变 |
| **R5** | 相对路径口径写死为 cwd | ✅ **已消** | 语义**未改**（仍是 Node 默认 `process.cwd()`，仍不拒绝相对路径），只把它变可见（`relative` / `resolved` / stdout 标记）；N5b 换 cwd ⇒ 读不出**且有提示**，不再静默 |
| **R6** | 环 3 跑批器自测撞 8898 在位夹具 | ✅ **已消** | 159/0 通过；8898 属主命令行匹配仓内夹具（见 §3.2） |
| **R7** | C24 产物被本链覆盖 | ✅ **已消** | 四份 C24 副本 `stage-{1..4}-c24-inventory.md` **齐备**（§1.2 核对通过） |
| **R8** | `--scope`（无等号）仍视作「没给」 | ✅ **维持现状（留人工）** | `scopeFlagGiven` 用 `startsWith('--scope=')` ⇒ 无等号 ⇒ `source='none'`、仍走自动探测。环 1 §4.1 A4 明文裁定「不引入新语义」，本链**未扩张** |
| **R9** | `relative` 字段语义 | ✅ **已确认（留人工）** | 与环 1 §6.2 字面口径一致（描述「最终 scopePath 是否相对」而非「用户是否给了相对路径」）。副作用：`--logs` 为**相对**目录时，探测来的 scope 其 `relative` 会是 `true`。本链**未改**；若人工要另设字段属计划外变更 |

**本链未产生新风险**（环 3/环 4 均零改码，未引入任何新行为面）。

---

## 5. 交人工清单（**只列，不执行**）

> 本环**未做任何 git 写**；以下全部为人工动作。

### 5.1 git commit + push（按文件名逐个 add，**禁 `git add -A`**）

**应提交（本链产物）**：

```
tools/regress-diff.cjs                                  （+75 / −4）
tools/regress-diff-selftest.cjs                         （+218 / −0）
docs/relay/stage-1-inventory.md
docs/relay/stage-2-inventory.md
docs/relay/stage-3-inventory.md
docs/relay/stage-4-inventory.md
docs/relay/stage-1-c24-inventory.md
docs/relay/stage-2-c24-inventory.md
docs/relay/stage-3-c24-inventory.md
docs/relay/stage-4-c24-inventory.md
docs/relay/c25-stage1-append.json
docs/relay/c25-stage1-done.json
docs/relay/c25-stage2-append.json
docs/relay/c25-stage2-done.json
docs/relay/c25-stage3-append.json
docs/relay/c25-stage3-done.json
docs/relay/c25-stage4-append.json
docs/relay/c25-stage4-close.json
docs/plan-relay-next22.md
```

**不提交也不删**（链前遗留未跟踪文件）：`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。

**活台账**：`docs/relay.json` —— 见 §5.2（先 move 再提交归档副本）。

### 5.2 活台账腾位（否则下一条链起不来）

`docs/relay.json` **必须 move**（不是 copy）出 `docs/relay/` 根目录，否则 `start-relay.ps1` 会因「存在活台账 / in_progress 阶段」**exit 3**，下一条链起不来。

沿用 C21–C24 惯例，建议：

```
git mv docs/relay.json docs/relay/ledger-moved-2026-12-04-phase170c25chain.json
```

（若 `git mv` 因未跟踪状态失败，用普通 `mv` 后再 `git add` 该归档路径。）

### 5.3 README 三处改动的**确切文字**（供人工粘贴，本环**未改** README）

**(a) 目录行** —— `README.md` 第 206 行，现文：

```
| 逐阶段交付流水（169 个阶段） | §5.x 各小节，§5.174 为最新 |
```

改为：

```
| 逐阶段交付流水（170 个阶段） | §5.x 各小节，§5.175 为最新 |
```

**(b) 新增 `## 5.175` 小节** —— 插在现有 `## 5.174 …` 小节**之后**、`## 6. 技能与文件库` **之前**（即 `README.md` 第 6377 行之后）：

```markdown
## 5.175 差分器显式 `--scope=` 路径负例（第一百七十阶段 · 接力 C25 链 Stage 1–4）

> **接力链 stage 1–4**（链 `relay-chain-20261204-201333` / tag `1204-2013`，4/4 done，锁已释放）；
> 计划 `docs/plan-relay-next22.md`；
> 证据 `docs/relay/stage-{1,2,3,4}-inventory.md`（C24 同名产物已归档 `stage-{1,2,3,4}-c24-inventory.md`）。

- **目标**：把 `tools/regress-diff.cjs` 在 `--scope=` 显式给路径时的负例行为逐条钉死为可验证断言，并让「显式路径」与「自动探测」两条入口在 `--json` 上可区分。
  红线：只改 `tools/**`；产品码 / 套件 / `.ps1` / 依赖零改动；零断言放宽；不跑全量 L1。
- **消掉的静默（N3）**：改前 scope 文件是合法 JSON 但**顶层非对象**时 —— `null` / `false` / `0` / `""` **一条提示都不打**（静默回落全量），`[]` / `123` / `"x"` 被误报成 `[scope 过期] …ran 集合对不上…`（归因错误）。
  改后 7 种非对象**全部**打新增的 `[scope 不是对象] …（读到 <类型>）…`，`--json.scope.reason='not-object'`；
  判定**一字未改**（仍不可用、仍回落全量、仍 exit 0）。
- **消掉的静默（N4）**：改前 `--scope=`（等号后为空）+ `--logs` ⇒ **静默套用日志目录里别的轮的 scope**（`probed=true` / `usable=true`，口径由全量变定向）。
  改后显式空值 ⇒ `source='empty'` / `probed=false` / `usable=false` / 回落全量 + 新增 `[scope 为空] …` 提示，**不再自动探测**。
- **入口可区分（N6 / N7）**：`--json.scope` 新增 5 字段 `source` / `resolved` / `relative` / `reason` / `readError`；`source` 四取值 `explicit` / `probed` / `empty` / `none` **两两可区分** ⇒ 显式与自动探测两条入口机读可分；
  stdout 上显式入口追加 `（显式指定）`（相对路径追加 `（显式指定·相对路径按当前工作目录解析）`），探测路径的 `（自动探测）` **逐字不动**。
- **相对路径口径（N5）**：显式相对路径一律按 **`process.cwd()`** 解析（= 现状 Node 语义，**不改解析行为、不拒绝相对路径**）；
  `--json.scope.relative` 标出相对性、`resolved` 给出 cwd 解析结果、`path` 保留**用户原值**。
  换 cwd 后同一相对串读不出 ⇒ 落 `[scope 读不出]`，**不再静默套用**别处的 scope。
- **写集**：`tools/regress-diff.cjs`（+75 / −4：4 行替换全是结构性行，零判定函数行、零既有文案行）
  + `tools/regress-diff-selftest.cjs`（+218 / −0：纯增量，新增 T21–T27 共 113 条断言覆盖 N1–N7）；产品码 / 套件 / `.ps1` / 依赖零改动。
- **实测（环 3 首跑 + 环 4 复跑）**：差分器自测 **185/0**（既有 72 条逐字保留 + 新增 113 条，只增不松）· 跑批器自测 **159/0** ·
  `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27**；
  零回归逐字节对拍：8 个场景里 7 个 stdout 与 `--json` 既有字段投影**逐字节相同**，仅「显式 + 可用」多 `（显式指定）`（18 字节）且其 `--json` 投影仍相同；
  五个既有判定函数（`scopeMatchesCur` / `scopeUsable` / `isTargetedRound` / `missingPlanned` / `missingOutside`）md5 与 HEAD **逐字相同**，
  两条既有提示文案逐字保留。
- **基线**：不跑全量 L1（仅 `tools/**` 改动）⇒ **L1 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 **≈3272 / 0 / 4**（本链未重新证明）。
- **交人工**：git commit + push（**禁 `git add -A`** —— 5 个链前遗留未跟踪文件不提交也不删）；活台账 `docs/relay.json` **move** 腾位；
  README §5.175 + §8 + 目录行；`task.md` 第一百七十阶段；C24 四份归档副本已齐备。
```

**(c) §8 状态行** —— `README.md` 第 6412 行 `**当前状态（2026-12-04 · C24）**：…` **之前**插入新段：

```markdown
**当前状态（2026-12-04 · C25）**：接力链 C25「差分器显式 `--scope=` 路径负例」四环收官（§5.175 / 第一百七十阶段），
`regress-diff` 的显式 `--scope=` 负例全部钉成可机读断言：合法 JSON 但**顶层非对象**（7 种）不再静默、不再误报「过期」，
改判为 `[scope 不是对象]` + `reason='not-object'`；显式空值 `--scope=` 不再**静默套用日志目录里别的轮的 scope**
（`source='empty'` / `probed=false` / 回落全量 + `[scope 为空]`）；相对路径口径写死为 **按当前工作目录解析**且可见
（`relative` / `resolved` / stdout 标记）。`--json.scope` 新增 `source` / `resolved` / `relative` / `reason` / `readError`，
显式与自动探测两条入口**机读可区分**。
门禁：差分器自测 **185/0**（既有 72 逐字保留 + 新增 113，只增不松）· 跑批器自测 **159/0** ·
`pnpm typecheck` / `pnpm build` RC0 · MCP **27** · 零回归逐字节对拍 8 场景中 7 个 stdout 与 `--json` 投影全同
（仅「显式 + 可用」多 `（显式指定）` 18 字节）· 五个既有判定函数 md5 与 HEAD 逐字相同。
**产品码 / 套件 / `.ps1` / 依赖零改动**，不跑全量 L1 ⇒ **L1 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**
（可比口径 ≈3272 / 0 / 4，本链未重新证明）。**C24 的成果继续在位**：
```

### 5.4 `task.md` 第一百七十阶段条目（供人工粘贴，追加在文件末尾）

```markdown
## 第一百七十阶段（2026-12-04 · 接力 C25 链 Stage 1–4）：差分器显式 `--scope=` 路径负例收官 ✅

- **性质**：C25 链收官轮（仅 `tools/**` + 文档；**链环零 git 写**）。链：`relay-chain-20261204-201333` / tag `1204-2013`，4/4 done。目标 = `docs/plan-relay-next22.md`。首环 session `f5e4ee3e-5dcf-422f-96e2-c57c8123a47d`。
- **本链四环**：stage1 取证与口径裁定（零改动：钉出 4 处静默机制 + N1–N7 裁定表 + `--json` 契约 + 实施清单 + R1–R7）→ stage2 实施（`regress-diff.cjs` +75/−4 + 自测 +218/−0 只增）→ stage3 纯实测对拍（自测 / 门禁 / 正例 / 8 场景逐字节零回归 / N1–N7 复跑）→ stage4 收尾交接（收官总账 + C24 四份归档副本核对 + 门禁复跑 + 台账终态 + 放锁）。
- **判定口径 N1–N7**：N1 路径不存在 / N2 路径是目录 ⇒ 行为已正确，**只补断言不改产品**（`reason='unreadable'`）；N3 合法 JSON 但非对象（`null`/`false`/`0`/`""`/`[]`/`123`/`"x"` 7 种）⇒ 改前 falsy 类**零提示**、truthy 类误报「[scope 过期]」，改后**全部**打 `[scope 不是对象]` + `reason='not-object'`；N4 `--scope=` 空值 ⇒ 改前**静默套用别的轮的 scope**（`probed=true`/`usable=true`），改后 `source='empty'` / `probed=false` / 回落全量 + `[scope 为空]`；N5 相对路径 ⇒ 口径写死为**按 cwd 解析**（不改解析行为），`relative` + `resolved` + stdout 标记使其可见，换 cwd 读不出**有提示**；N6 / N7 显式入口 ⇒ stdout 补 `（显式指定）`、`--json.scope.source='explicit'`，与探测入口（`'probed'`）**机读可区分**。
- **写集**：`tools/regress-diff.cjs`（+75 / −4，4 行替换全是结构性行）+ `tools/regress-diff-selftest.cjs`（+218 / −0，新增 T21–T27 共 113 条断言）；产品码 / 套件 / `.ps1` / 依赖零改动；零断言放宽、零删除既有断言。
- **实测对拍（环 3 首跑 + 环 4 复跑）**：差分器自测 **185/0**（既有 72 逐字保留 + 新增 113）· 跑批器自测 **159/0** · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27**；零回归逐字节对拍 8 场景中 **7 个 stdout 与 `--json` 既有字段投影逐字节相同**，唯一变化是「显式 + 可用」多 `（显式指定）`（18 字节）；五个既有判定函数 md5 与 HEAD **逐字相同**，两条既有提示文案与 `（自动探测）` 标记逐字保留；纯 LF。
- **基线**：不跑全量 L1（仅 `tools/**` 改动）⇒ **L1 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 **≈3272 / 0 / 4**（本链未重新证明）。
- **风险登记最终态**：R1 对外文案可见性（**已发生 · 仓内零影响**，待人工确认对外兼容策略）· R2 已消 · R3 已消（范围已量化）· R4 已发生且属目标句范围 · R5 已消 · R6 已消 · R7 已消（C24 四份副本齐备）· R8 `--scope` 无等号仍视作「没给」（维持现状，留人工）· R9 `relative` 语义（与环 1 字面口径一致，留人工）。
- **交付**：`tools/regress-diff.cjs` + `tools/regress-diff-selftest.cjs`（唯一代码改动）· `docs/relay/stage-{1,2,3,4}-inventory.md`（C25 版，C24 版归档 `stage-{1,2,3,4}-c24-inventory.md`）· `docs/relay/c25-stage{1,2,3,4}-{append,done|close}.json`（9 笔台账 patch）· `docs/plan-relay-next22.md` · `docs/relay/ledger-moved-2026-12-04-phase170c25chain.json`（活台账 move 归档）· README §5.175 + §8 + 目录行 · 本阶段。
- **状态**：台账 `status=done`、`current_stage=5`（> `max_stages=4` = 完成信号）、四环全 done、`blocked_on=[]`、`next_session_id` 清空、锁已释放（`LOCK_FREE`）；活台账已 move 腾位；本阶段 commit 按 §5.1 清单**逐文件点名**（**禁 `git add -A`** —— 5 个链前遗留未跟踪文件不提交也不删），push 按用户明示授权执行。
```

### 5.5 需人工判断的开放项（**本链不裁决**）

| # | 开放项 | 现状 | 需要人工决定 |
|---|---|---|---|
| **R1** | 非对象场景的对外文案可见性 | 已发生：truthy 非对象由 `[scope 过期]` 改判 `[scope 不是对象]`；**仓内零影响**（仓内消费者仅 selftest 且改前无该用例） | 仓外是否有脚本匹配旧文案？是否需要兼容期？ |
| **R8 / 环 2 遗留 2** | `--scope`（**无等号**）仍视作「没给」 | `source='none'`、仍走自动探测（环 1 §4.1 A4 明文「维持现状」） | 是否要把 `--scope`（无等号）也判为「显式空值」？属计划外变更 |
| **R9 / 环 2 遗留 4** | `relative` 字段语义 | 描述「最终 scopePath 是否相对」，故 `--logs` 为相对目录时探测来的 scope `relative=true` | 是否另设「用户是否给了相对路径」的独立字段？属计划外变更 |
| 遗留 1 | 「相对路径按 cwd 解析」的口径落点 | 已写入 `tools/regress-diff.cjs` 头部注释 + 本环 §5.3(b) 的 README 草稿 | README 粘贴是否照 §5.3(b) 原文 |

---

## 6. 终态与锁处置记录

| 项 | 值 |
|---|---|
| 台账（环 4 收尾前） | `status=running` · `current_stage=4` · `max_stages=4` · `blocked_on=[]` · `next_session_id=ea8abe44-e378-407d-8434-6b06a8a076ce` · `stages` 1/2/3 = done，4 未声明 |
| 台账 patch 1（`docs/relay/c25-stage4-append.json`） | `append_stage` id=`4`，title = **`relay-04of04-收尾交接 [1204-2013]`**，session_id = `ea8abe44-e378-407d-8434-6b06a8a076ce`，artifact = `docs/relay/stage-4-inventory.md` |
| 台账 patch 2（`docs/relay/c25-stage4-close.json`） | `stage_done=4` + `stage_fields`（verdict / key_rulings / evidence）+ `notes_append` + `ledger_docs_append` + `bump_current_stage=true` + `set_status=done` + `next_session_id=""` |
| 门禁结果 | **两笔 patch 均 exit 0**；若任一被拒（exit 3）则**如实写明并交人工，绝不手改台账** |
| 终态台账（预期） | `status=done` · `current_stage=5`（> `max_stages=4` = **完成信号，不是故障**）· 四环全 done · `blocked_on=[]` · `next_session_id` 清空 |
| 链锁 | 收尾后 `relay-lock.ps1 -Action release -SessionId ea8abe44-e378-407d-8434-6b06a8a076ce`（**放锁；不留死锁**） |
| 下一环 | **不起**（本链 `max_stages=4`，4/4 结束）· **不写** `next-relay-prompt.txt` |
| 活台账腾位 | **人工动作**（§5.2）：`docs/relay.json` move 归档，否则下一条链 `start-relay` exit 3 |

---

## 7. 本环零改动声明

本环**未修改** `tools/**` 一行，**未修改**任何产品码 / 套件 / `.ps1` / `package.json`；仓内写入仅 `docs/relay/stage-4-inventory.md`（本产物）与台账 patch（`docs/relay/c25-stage4-append.json` / `c25-stage4-close.json`）。
**未做任何 git 写**（commit / push / tag 属人工验收点）；**9223 全程不碰**；**未 kill 任何进程**；**`C:\Temp\c25-stage4-*` 与环 2/环 3 的 `C:\Temp\c25-stage{2,3}-*` 产物一律未删**。

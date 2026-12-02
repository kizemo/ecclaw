# C16 Stage 2 · 实施（跑批装置 + 差分器稳健性三合一）

- 链：`relay-chain-20261202-085032`（chain_tag 1202-0850）｜本环：relay-02of04｜RELAY_STAGE=2
- session：`ebf19a2d-432f-4b84-b43e-b349c42bbdb1`
- 依据：`docs/relay/stage-1-inventory.md`（C16 三条裁定，权威口径）｜计划：`docs/plan-relay-next13.md`
- 上一环旧件已归档：`docs/relay/stage-2-c15-inventory.md`（cp，未删）

---

## 0. 结论速览

stage 1 裁定的三条候选**全部落地**，写集严格 4 文件，**产品码与 `tools/suites/**` 零改动**。

| 候选 | 落地位置 | 状态 |
|---|---|---|
| C15-F1 跑批器取锁前自建 LOG_DIR | `tools/run-gui-suites.cjs:435` `ensureLogDir` / `:506` 调用点 | DONE |
| C14-F1 差分器同轮校验（3 道确定性检查） | `tools/regress-diff.cjs:316` / `:329` / `:346` | DONE |
| C15-F4 定向重跑模式（scope 落地 + 差分器消费） | `tools/run-gui-suites.cjs:455`+`:469`+`:765`；`tools/regress-diff.cjs:74`+`:368`+`:375` | DONE |

| 项 | 状态 |
|---|---|
| 自测 · 差分器 | **PASS 72 / FAIL 0**（基线 37/0，既有断言一条未放宽） |
| 自测 · 跑批器 | **PASS 63 / FAIL 0**（基线 42/0，既有断言一条未放宽） |
| `pnpm typecheck` / `pnpm build` | 双双 exit 0 |
| 产品码 / `tools/suites/**` / `docs/relay/*.ps1` / 门禁阈值 | **零改动** |
| CLI 兼容 | 只增不改：新选项 `--scope` 可选；旧用法输出与退出码逐字不变 |

---

## 1. 改动清单（严格 4 文件，无一越界）

### 1.1 `tools/run-gui-suites.cjs`

**F1 —— 自建日志目录（C15-F1）**

- `:435 function ensureLogDir(dir)`（新增，可导出纯函数）
  - `fs.existsSync(dir)` 命中 ⇒ 返回 `{ok:true, created:false, dir}`，**不做任何写操作**（既有目录行为逐字不变）。
  - 不存在 ⇒ `fs.mkdirSync(dir, {recursive:true})` ⇒ 返回 `{ok:true, created:true, dir}`。
  - 失败 ⇒ 返回 `{ok:false, dir, reason:'<CODE>: <msg>'}`，**不静默**。
  - 惯例来源：`tools/lib/launch-sandbox-instance.cjs:136`、`tools/build-win-package.cjs:94/124`（同仓 `mkdirSync(recursive)` 写法）。
- `:506` 调用点：在 **`acquireRunnerLock()` 之前**（`main()` 内，解析完 args 之后）。
  失败时打印三行（`!! 无法创建日志目录：<path>` / `   原因：<reason>` / `   该目录用于放 gui-runner.lock / gui-summary.txt / gui-<suite>.log；请先修好这个路径再跑批。`）并 `process.exit(2)`。
  - 把原来的 `ENOENT` 崩溃路径（`:148` `fs.writeFileSync(LOCK_FILE)` 无 try/catch → 顶层 catch → exit 2）**前移成可读错误**；语义仍是 exit 2，但不再冒 ENOENT 堆栈。
- `:807` `module.exports` 追加 `ensureLogDir`（供自测直接打纯函数）。

**F4 —— 本轮意图落盘（C15-F4 的数据源侧）**

- `:455 function buildRunScope(fields)`（新增，纯函数）：产出七字段
  `{round_id, started_at, finished_at, picked[], only, selected[], ran[]}`。
- `:469 function writeRunScope(logDir, scope)`（新增）：写 `LOG_DIR/gui-run-scope.json`，返回 `{ok, path, reason}`；写失败只提示，**不影响跑批判定**。
- `:488-489` 本轮标识：`roundStartedAt = new Date().toISOString()`；`roundId = <时间戳>-<pid>`。
- `:539-540` 套件集合：`selectedSuites = [...selfSuites, ...isoSuites, ...realSuites]`、`ranSuites = []`。
- `:596` `finishSuite` 内 `summary.push(line)` 之后 `ranSuites.push(file)`（**只记真跑过的**，未匹配到的假套件不进）。
- `:765-774` 写完 `gui-summary.txt` 之后落 scope（`selected` = 计划要跑的全部，`ran` = 实际跑过的）。
  落盘失败只提示「差分器将按全量口径判读」，不中断。

### 1.2 `tools/regress-diff.cjs`

**C14-F1 —— 同轮校验三道（全部确定性，禁 mtime 启发式）**

- `:316 sameLogsDir`：`--logs` 与 `--prev-logs` 解析为**同一绝对目录**（`path.resolve` + 小写比较，Windows 大小写不敏感）⇒ `true`。
  - `:409` 该分支**优先于**上轮基线校正：`prevUndercount` 里该项标 `corrected:false`，文案「已拒绝用该目录校正上轮基线，需人工确认」；
    **`prevPass` 不再被本轮日志的数改写**（旧行为会把同目录日志的 9 写成上轮的 0）。
- `:329 leftoverLogs`：扫 `--logs` 目录内 `/^gui-(.+)\.log$/i`，去尾 `.cjs`，与本轮 summary 的套件 base 集合（lowerCase）求差 ⇒ 跨轮残留清单。
- `:346 logSummaryMismatch`：逐套用 `resolveCurLog` 取日志，交给 `:264 scanLogTailLine(file)` 读**最后一行非空行**的 `N PASS / M FAIL`，与摘要 PASS/FAIL 对比，不一致即记一条。
  - 用「收尾行」而不是既有的 5 行窗口，是为了避开套件自己打印的历史合计行造成假不一致。

**F4 —— 定向重跑模式**

- `:74-88` scope 读取：新增 `--scope=<file>` 选项；未显式给但给了 `--logs` ⇒ **自动探测** `<logsDir>/gui-run-scope.json`（`scopeProbed=true`）；读失败记 `scopeReadError`（不抛）。
- `:368 scopeMatchesCur`：`scope.ran` 集合与本轮 summary 套件集合**逐字相等且非空**才为真。
- `:372 scopeUsable` = 有 scope ∧ 无读出错 ∧ `scopeMatchesCur`。
- `:375 isTargetedRound` = `scopeUsable` ∧（`picked` 非空 ∨ `only` 非空）——**定向轮**；否则按**全量轮**旧口径。
- `:517-519` 缺失分桶：`missingPlanned`（`scope.selected` 里有、本轮没有 ⇒ **真漏跑**，逐项报）、`missingOutside`（其余 ⇒ **定向范围外**，只报数 + 样例）。
- 输出：`:536` 起「=== 同轮校验 N 项提示」区块（`[同目录]` / `[跨轮残留]` / `[口径不一致]` / `[scope 读不出]` / `[scope 过期]`）；
  `:555` 起「=== 本轮范围（scope）· 定向重跑|全量」区块；
  `:587` 定向轮缺失口径 → 「=== 本轮未跑（定向重跑范围外）N 项」+ 前 10 项样例 + 「其余 N 项见 --json」；
  `:597` 「=== 计划内漏跑 N 项」逐项报；
  **全量轮缺失分支逐字保留旧文案与逐项列法**（见 §3）。
- JSON（`:671` 起）：新增 `missingPlanned` / `missingOutside` / `scope{path,probed,usable,matchedCur,targeted,picked,only,selected,ran}` / `sameLogsDir` / `leftoverLogs` / `logSummaryMismatch`；**老字段一个没删**。

### 1.3 `tools/run-gui-suites-selftest.cjs`

- 新增 helper `runRunner(args, env)`：捕获 stdout/stderr/rc/合并输出。
- **T12** `ensureLogDir` 三形态：目录不存在 ⇒ `ok=true created=true` 且目录真实存在、是目录不是文件；目录已存在 ⇒ `created=false` 且**既有文件没被动**；路径是文件 ⇒ `ok=false` 且 reason 非空、点到路径。
- **T13** `buildRunScope` 七字段齐全（`picked/selected/ran` 都是数组）+ `writeRunScope` 落盘 `gui-run-scope.json`、内容与载荷一致、重复落盘幂等。
- **T14 F1 端到端**：`ECCLAW_LOG_DIR` 指向**不存在**目录 + 跑 `zzz-nonexistent-suite` ⇒ 目录被自建、输出含「没有匹配的套件」、**不含**「跑批器崩溃」、rc=2。
- **T15** `ECCLAW_LOG_DIR` 指向一个**已存在的文件** ⇒ rc≠0、报错点名该路径、含「无法创建日志目录」、**不含** ENOENT、没落到「没有匹配的套件」。

### 1.4 `tools/regress-diff-selftest.cjs`

- `runDiff` 扩参：`scope`（对象）、`scopeInLogs`（bool）——后者把 scope 写进 logs 目录以触发**自动探测**路径，前者写独立文件并显式传 `--scope=`。
- **T12 同目录**：`[同目录]` 提示出现、`json.sameLogsDir===true`、**`prevPass` 保持 0（不得变成 9）**、`corrected===false`、文案含「拒绝用该目录校正上轮基线」、退出码 0。
- **T13 跨轮残留**：`[跨轮残留]` 出现、`leftoverLogs===['gamma-e2e']`、退出码 0（只提示不改判定）。
- **T14 摘要×日志不一致**：`[口径不一致]` 出现、`logSummaryMismatch` 记录 6 vs 3、退出码 0。
- **T15 定向轮**：scope 被自动探测并采用（`probed/usable/targeted`）、输出「本轮未跑（定向重跑范围外）4 项」、**不出现**「=== 本轮缺失套件」、`json.missing.length===4`、`missingOutside.length===4`、退出码 0。
- **T16 全量轮**：scope 被采用但判为非定向、缺失口径**逐字不变**、逐项列 4 项、不出现定向口径标题。
- **T17 计划内漏跑**：「=== 计划内漏跑 1 项」+ 逐项 `  - z-e2e.cjs` + `missingPlanned` 记录；范围外仍只报数 + 样例。
- **T18 scope 过期**：`[scope 过期]` 出现、`usable=false`/`targeted=false`、回落全量口径（缺失照报）。
- **T19 scope 读不出**：`[scope 读不出]` 出现、回落全量口径、退出码 0。
- **T20 老用法回归**：无 `--logs`/`--scope` 时缺失照旧逐字报、退出码 0、json 老字段齐全。
- 公共夹具：`PREV5`（a~e-e2e.cjs 各 PASS=5 FAIL=0）、`CUR1`（`a-e2e.cjs: PASS=6 FAIL=0`）。

---

## 2. 验证证据

### 2.1 自测

```
node tools/regress-diff-selftest.cjs      → PASS 72 / FAIL 0   （基线 37/0）
node tools/run-gui-suites-selftest.cjs    → PASS 63 / FAIL 0   （基线 42/0）
```

- 差分器 +35 条（T12–T20），跑批器 +21 条（T12–T15）；**既有断言一条未放宽**（T1–T11 全 PASS）。
- `node --check tools/regress-diff.cjs` / `node --check tools/run-gui-suites.cjs` 均通过（改完核心逻辑、扩自测之前先跑过一遍，两套旧自测当时已 37/0 与 42/0，证明核心改动未破坏老行为）。

### 2.2 类型 / 构建

```
pnpm typecheck  → exit 0（tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit）
pnpm build      → exit 0（preload 2 chunk / renderer 10 chunk，built in 863ms）
```

### 2.3 零改动核对

`git status --porcelain --untracked-files=all` 与本环开工时的快照**逐字一致**（除本环 4 个写集文件）：

```
 M docs/relay/stage-1-inventory.md        （stage 1 产物，非本环写集）
 M tools/regress-diff-selftest.cjs         ← 本环写集
 M tools/regress-diff.cjs                  ← 本环写集
 M tools/run-gui-suites-selftest.cjs       ← 本环写集
 M tools/run-gui-suites.cjs                ← 本环写集
?? docs/plan-relay-next13.md / docs/relay.json / docs/relay/stage-1-c15-inventory.md
?? electron/shared/clear-data.js / electron/shared/types.js / launch-ecclaw.vbs
?? resources/mcp/canvas-server.mjs / src/logo_ec.psd     ← 均为本环开工前既存的未跟踪文件
```

- `src/`、`electron/`、`resources/` 产品码：**零改动** ⇒ MCP 工具集恒 27，未触发。
- `tools/suites/**`：**零改动**（自测里出现的套件名只是夹具字符串与只读枚举）。
- 门禁阈值、`docs/relay/*.ps1`：零改动。

---

## 3. CLI 向后兼容说明（stage 3 复验项）

| 调用形态 | 预期 | 自测 |
|---|---|---|
| 旧用法（不给 `--logs`/`--prev-logs`/`--scope`） | 输出口径与退出码**逐字不变**；json 老字段齐全 | T20 ✓ |
| 只给 `--logs` | 自动探测 `<logsDir>/gui-run-scope.json`；探测不到 ⇒ `[scope 读不出]` + **回落全量口径**，不报错退出 | T15/T16 ✓ |
| `--logs` 与 `--prev-logs` 同目录 | 硬提示 + **拒绝**校正上轮基线（`prevPass` 不被本轮数改写）+ 退出码 0 | T12 ✓ |
| `--scope=<file>` 显式指定 | 与自动探测同一条消费路径 | T15（自动探测）/T18（过期）✓ |

CLI 全部**只增不改**：新选项 `--scope` 可选，旧选项语义未变；新增提示/区块均为**追加**输出，不覆盖既有行。
全量轮缺失分支的**标题与逐项列法逐字保留**（定向轮才切换口径）。

---

## 4. 本环未做 / 留给 stage 3

1. **真实套件定向重跑对拍**：本环只做了单测级验证（夹具目录 + 假套件名），**未跑真实 8 套**。
2. **真实 LOG_DIR 下的端到端**：`ECCLAW_LOG_DIR` 指向真实跑批目录的跑批、scope 文件与 `gui-summary.txt` 同轮落地、差分器三场景对拍，均待 stage 3。
3. **跨轮残留实证**：`C:/Temp/ecclaw-verify` 里那批历史 `gui-*.log`（stage 1 已点出 110 个 vs 8 套 ⇒ 102 个跨轮残留）未被本环改动，仍在原地供 stage 3 取证。
4. **既有历史目录不回溯**：本环不给历史轮补写 scope 文件（写集只含 tools/ 4 文件），历史轮天然走全量口径。

## 5. 踩坑备忘（stage 3 直接用）

- **scope 只认 `ran` 集合**：跑批器必须记**实际跑过**的套件（`ranSuites`），不能记「计划要跑的」——否则「计划内漏跑」这一桶永远为空。
- **`scopeMatchesCur` 是严格相等**：多一个少一个都判 scope 过期 ⇒ 回落全量。定向轮跑批**中途挂掉**时 `ran` 少于 `cur`（摘要只写已跑的）——此时 scope 判过期是**安全侧**（宁可多报不可漏报），stage 3 对拍时要认这一口径。
- **日志收尾行 vs 5 行窗口**：判摘要×日志一致性必须读**最后一行非空行**；用窗口会吃到套件自己打印的旧合计行。
- **`--logs` 与 `--prev-logs` 同目录**是本轮最危险的输入：旧版会拿本轮日志把上轮基线从 0 改成 9 且**零提示**；新版只提示 + 拒绝校正，退出码仍是 0（不改判定口径）。
- **Windows 路径比较**：`path.resolve` 后要 `toLowerCase()` 再比，否则 `C:\Temp\X` 与 `c:\temp\x` 判不同目录。
- **锁必须在建目录之后**：跑批互斥锁文件本身就在 LOG_DIR 里（`gui-runner.lock`），所以建目录必须早于取锁；顺序反了等于把 F1 打回原形。

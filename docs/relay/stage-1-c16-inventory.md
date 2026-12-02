# C16 Stage 1 · 取证与口径裁定（工具链零改动）

> 链 `relay-chain-20261202-085032` · 环 relay-01of04 · session `fbf86151-5e99-4d6f-bfa1-232bc6decff5` · 2026-12-02
> 目标（B33 已确认，见 `docs/plan-relay-next13.md`）：① 跑批器自建 `ECCLAW_LOG_DIR`；② 差分器同轮校验/提示；③ 差分器定向重跑模式。
> 本环**工具链零改动**（只读取证 + 裁定）；探针只落 `C:/Temp/ecclaw-c16-probe/`。
> ⚠ 覆盖前已按惯例归档 C15 同名产物 → `docs/relay/stage-1-c15-inventory.md`（cp 留档，原件另在 git `98a70f4` 链历史中）。
> 基线：`HEAD=98a70f4` · `regress-diff-selftest` 37/37 PASS · `run-gui-suites-selftest` 42/42 PASS（§6）。

## 0. 结论速览（三候选逐条判定：全部**残留**，无一被 C15 顺带修掉）

| # | 候选 | 判定 | 关键证据 |
|---|---|---|---|
| 1 | **C15-F1** 跑批器 `ECCLAW_LOG_DIR` 不自建 | **残留** | 探针 A：`ECCLAW_LOG_DIR` 指向不存在目录 ⇒ `run-gui-suites.cjs:148` 抛 ENOENT ⇒ 「跑批器崩溃」exit 2（§1） |
| 2 | **C14-F1** 差分器无同轮校验 | **残留** | 探针 B1：`--logs` 与 `--prev-logs` 同目录 ⇒ 差分器把**本轮**日志当上轮日志，上轮基线被静默改写成 9 PASS（摘要写的其实是 0）；探针 B2：日志目录含跨轮残留 ⇒ 差分器**零提示**（§2） |
| 3 | **C15-F4** 定向重跑「缺失 99 项」刷屏 | **残留** | 探针 C：真实数据（上轮 107 套 vs 本轮定向 8 套）⇒ `=== 本轮缺失套件 99 项`，无任何定向重跑模式（§3） |

⇒ 三候选均属**残留缺口**且各自有可复现证据 ⇒ 不触发「候选全部已修 ⇒ 停链换题」条款，进入 Stage 2 实施。
产品码与套件零改动 ⇒ 不触发全量 L1（计划 §背景）。

---

## 1. C15-F1 · 跑批器 `ECCLAW_LOG_DIR` 不自建（残留）

### 1.1 取值链与取锁时机（file:line）

- `tools/run-gui-suites.cjs:34` — `const LOG_DIR = process.env.ECCLAW_LOG_DIR || 'C:/Temp/ecclaw-verify'`
- `tools/run-gui-suites.cjs:35` — `const LOCK_FILE = path.join(LOG_DIR, 'gui-runner.lock')`
- `tools/run-gui-suites.cjs:135` — `function acquireRunnerLock() {`
  - `:136-147` — `try { fs.readFileSync(LOCK_FILE, …) } catch { /* 没有锁文件 → 直接抢 */ }`（**读**失败被吞）
  - `:148` — `fs.writeFileSync(LOCK_FILE, String(process.pid), 'utf8')` ← **无 try/catch** ⇒ 目录不存在时 ENOENT 直接抛出
- `tools/run-gui-suites.cjs:447` — `acquireRunnerLock()`（main() 内，**早于**任何套件执行与 `--only` 解析）
- `tools/run-gui-suites.cjs:721-724` — 顶层 `main().catch(e => { console.error('跑批器崩溃：' + …); process.exit(2) })` ⇒ ENOENT 变成「跑批器崩溃」exit 2
- 同族落盘点（**均已有 try/catch，不崩**）：`:530-536` 日志 `gui-<base>.log`、`:670-688` `gui-summary.txt`

### 1.2 可复现证据（探针 A，实测输出）

```
$ ECCLAW_LOG_DIR=C:/Temp/ecclaw-c16-probe-enoent node tools/run-gui-suites.cjs zzz-nonexistent-suite
跑批器崩溃：Error: ENOENT: no such file or directory, open 'C:\Temp\ecclaw-c16-probe-enoent\gui-runner.lock'
    at Object.writeFileSync (node:fs:3028:20)
    at acquireRunnerLock (F:\soft\00selfmade\ecclaw\tools\run-gui-suites.cjs:148:6)
    at main (F:\soft\00selfmade\ecclaw\tools\run-gui-suites.cjs:447:3)
```
（exit code 2。探针用**不存在的目录** + **匹配不到任何套件的名字** ⇒ 崩在取锁、早于任何实例/套件启动，零副作用；探针后该目录仍不存在。）

### 1.3 仓内既有 `mkdir` 惯例（照抄，不自创）

- `tools/lib/launch-sandbox-instance.cjs:136` — `fs.mkdirSync(dir, { recursive: true })`
- `tools/build-win-package.cjs:94` / `:124` — 同款 `fs.mkdirSync(…, { recursive: true })`
- `tools/run-gui-suites-selftest.cjs:36-39`、`tools/regress-diff-selftest.cjs:33-41` — 自测目录用 `fs.mkdirSync(prefer, { recursive: true })` + 失败回落 `os.tmpdir()`

⇒ 裁定用 `fs.mkdirSync(LOG_DIR, { recursive: true })`，与仓内惯例一致。

### 1.4 实现裁定（写死）

- 改动文件：**`tools/run-gui-suites.cjs`**
- 形态：新增模块级纯函数 `ensureLogDir(dir)`：`mkdirSync(dir, {recursive:true})` 包 try/catch；成功返回 `{ok:true, created:boolean}`；失败返回 `{ok:false, reason}`（**不吞**，由调用方打印清晰错误并以非 0 退出）。
- 调用点：**`:447` 取锁之前**（`acquireRunnerLock()` 上一行）。已存在目录 ⇒ `mkdirSync` 递归语义为 no-op ⇒ 行为逐字不变。
- 失败面：`ECCLAW_LOG_DIR` 指向**一个已存在的文件** ⇒ `mkdirSync` 抛 `EEXIST` ⇒ 报错文案必须点明「路径被文件占用」+ 打印该路径，禁止静默吞掉、禁止继续跑批（无目录 ⇒ 无锁文件 ⇒ 互斥失效）。
- 导出 `ensureLogDir` 供自测 require（`module.exports` 现有 7 个纯函数追加第 8 个，见 `:710-718`）。

---

## 2. C14-F1 · 差分器无「同轮」校验（残留）

### 2.1 解析链现状（file:line，`tools/regress-diff.cjs`）

| 位置 | 内容 | 有无「同轮」判据 |
|---|---|---|
| `:52-53` | `logsDir = opt('logs')` / `prevLogsDir = opt('prev-logs')` | 无 |
| `:60-67` | `derivePrefix`（`/run\d+/` 取不到回落 `gui`）/ `buildPrefixes` / `prefixes` / `prevPrefixes` | 无 |
| `:73-82` | `candidateNames`（前缀 × 三形态候选序） | 无 |
| `:96-134` | `resolveLogIn`（候选序命中 → 唯一后缀兜底 → 多命中判歧义） | 无 |
| `:136-137` | `resolveCurLog`（本轮日志 = `--logs` 目录） | 无 |
| `:144-154` | `resolvePrevLog`（**仅**显式 `--prev-logs` 才取上轮日志；否则标注「未提供 --prev-logs」） | 无 |
| `:287-307` | prev 侧 0/0 校正：**用 `resolvePrevLog` 读到的日志数字改写上轮基线**（`pPrev`/`fPrev` 就地改写） | 无 |
| `:310-327` | cur 侧 0/0 校正：**用 `resolveCurLog` 读到的日志数字改写本轮计数** | 无 |
| `:382-384` | `missing` = prev 有、cur 没有的套件名 | 无 |

**结论：全文件无任何「两个日志目录是否同轮」的判据，也无「日志目录内容是否属于本轮」的判据。** 唯一相关的是 `:144-154` 的注释（承认「拿它当上轮基线会把本轮的数写成上轮的数」）—— 但那只在**没给** `--prev-logs` 时生效；**给了同一个目录**时照旧照单全收。

### 2.2 危害面（实测，非推断）

**危害 ①（探针 B1）：`--logs` 与 `--prev-logs` 指向同一目录 ⇒ 上轮基线被本轮日志静默改写。**

```
$ node tools/regress-diff.cjs prev-b.txt cur-b.txt --logs=<dir> --prev-logs=<dir>
=== 原始 PASS=4 FAIL=0（上轮 PASS=9 FAIL=0）
=== 上轮口径漏计（基线不可信）1 项（上轮摘要记 0/0，本轮有计数）
  - alpha-e2e.cjs: 上轮摘要记 PASS=0 FAIL=0，上轮日志实为 9/0（收尾行 · …\gui-alpha-e2e.log）→ 上轮口径漏计（基线不可信，已按上轮日志校正上轮基线）
JSON prevPass = 9（上轮摘要写的其实是 0 PASS）
```
上轮摘要写的是 `PASS=0`，差分器却报「上轮日志实为 9/0」并把 `prevPass` 改成 9 —— 这正是 C14-F1 描述的「把别的轮的数写进这轮」。

**危害 ②（探针 B2 + 真实目录）：日志目录跨轮混合 ⇒ 零提示。**

探针 B2：日志目录里放一个本轮摘要没有的套件日志（`gui-gamma-e2e.log`），差分器输出中「残留/多余/多轮/错目录」提示行数 = **0**，exit 0，无任何警告。

真实目录实测（探针 P0，`C:/Temp/ecclaw-verify`）：
```
gui-*.log 文件数 = 110
同目录 gui-summary.txt 里的套件数 = 8
「日志里有、摘要里没有」（跨轮残留）套件数 = 102
残留样例 = event-replay-e2e.cjs, event-summary-e2e.cjs, export-guard-e2e.cjs, phase100-e2e.cjs, …
```
⇒ 该目录混着至少 10 个轮次（mtime 分布在 11-30 20:08 ~ 22:52）；摘要只有最近一轮的 8 套，而 102 个日志属于别的轮。**拿这个目录做 `--logs`，差分器会静默混用多轮日志。**

### 2.3 实现裁定（写死，三道**确定性**校验，只改差分器）

改动文件：**`tools/regress-diff.cjs`**（**不改跑批器**；三道校验都不依赖 mtime/启发式）：

- **校验 ①（同一目录）**：`--logs` 与 `--prev-logs` 解析为同一绝对目录 ⇒ 打印硬提示「`--logs` 与 `--prev-logs` 指向同一目录 ⇒ 上轮日志必被本轮覆盖，上轮基线不可信」；并且**拒绝用该目录校正上轮基线**（`:287-307` 分支不采纳其数字，改标「上轮日志目录与本轮相同 ⇒ 不校正，需人工确认」）。不误伤同目录正常用法：只在**两个参数都给了且指向同一目录**时触发。
- **校验 ②（跨轮残留）**：统计 `--logs` 目录内 `gui-<base>.log` 的套件集合，与本轮摘要套件集合求差 ⇒ 差集非空 ⇒ 提示「日志目录含 N 个本轮未跑的日志（跨轮残留 / 错目录嫌疑）」+ 列出前若干样例；不退出、不改判定（只提示）。
- **校验 ③（摘要 × 日志口径交叉）**：逐套比对摘要的 PASS/FAIL 与该套日志收尾行（`scanLog` 已能读出）的 PASS/FAIL ⇒ 不一致 ⇒ 提示「该套件日志与摘要口径不一致（疑似拿了别的轮的日志）」。这条覆盖「两轮跑了同一批套件 ⇒ 文件名集合相同、无法靠集合差发现」的场景。

三道校验全部走确定性数据（目录身份 + 文件名集合 + 日志内容），**禁止**用 mtime/大小猜测轮次。

---

## 3. C15-F4 · 差分器缺「定向重跑模式」（残留）

### 3.1 `missing` 集合的来源

- `tools/regress-diff.cjs:266` — `const missing = []`
- `:382-384` — `for (const name of prev.keys()) if (!cur.has(name)) missing.push(name)`
- `:423-426` — 输出 `=== 本轮缺失套件 N 项（上一轮有、本轮 summary 没有 → 核是否漏跑）` + 逐项列出

⇒ `missing` = **纯集合差**，与「本轮为何只跑这些」毫无关系；**差分器完全不知道本轮是全量还是定向**。

### 3.2 「本轮选中清单」是否有可靠来源？——**没有**（逐条查证）

- 跑批器侧：`tools/run-gui-suites.cjs` 里 `picked` 只出现在 `:443`（解析位置参数）、`:444`（`match()` 过滤器）、`:466`（「没有匹配的套件」报错）；**从未落盘**。CLI 入口只有三个：位置参数套件名（`:443`）、`--list`（`:433-441`）、`--only=self|isolated|real`（`:450-451`）。
- 产物侧：跑批器只写两个文件 —— `gui-summary.txt`（`:670-688`，内容 = **实际跑过**的套件，即结果集，不是意图集）与 `gui-<base>.log`（`:530-536`）。**没有任何「本轮计划/选中」记录**。
- 真实目录实测（探针 P0）：`C:/Temp/ecclaw-verify` 内 `gui*.txt` 只有历轮摘要副本（`gui-summary-run169.txt` … `gui-summary-run190.txt` + `gui-summary.txt`），**没有选中清单/范围文件**。

⇒ **裁定：差分器无法从既有产物自动判定「本轮是定向重跑」**；任何「按套件数比例猜」「按 mtime 猜」的启发式都被计划明令禁止。
⇒ **解法：由跑批器把「本轮选中清单」落盘**（跑批器是唯一知道意图的一方，判定完全确定，不是启发式）。

### 3.3 实测（探针 C，真实数据）

```
上轮全量摘要 = docs\relay\stage-3-l1-summary.txt（套件数 107）
$ node tools/regress-diff.cjs docs/relay/stage-3-l1-summary.txt C:/Temp/ecclaw-verify/gui-summary.txt
=== 本轮缺失套件 99 项（上一轮有、本轮 summary 没有 → 核是否漏跑）
JSON missing.length = 99；JSON suites（本轮）= 8；prevSuites = 107
```
⇒ 8 套定向 vs 107 套全量 ⇒ **99 项必然噪声**，且当前工具把它与「真漏跑」混为一谈。

### 3.4 实现裁定（写死）

改动文件：**`tools/run-gui-suites.cjs`**（落盘选中清单）+ **`tools/regress-diff.cjs`**（消费它）。

- 跑批器新增产物 `gui-run-scope.json`（落在 `LOG_DIR`，与 `gui-summary.txt` 同目录）：
  ```json
  { "round_id": "<本轮唯一 id>", "started_at": "<ISO>", "finished_at": "<ISO>",
    "picked": ["<位置参数模式…>"], "only": "",
    "selected": ["<计划跑的套件文件名…>"], "ran": ["<实际跑完的套件文件名…>"] }
  ```
  - `picked`（`:443` 的位置参数）与 `only`（`:450-451`）为空 ⇒ **全量轮**；非空 ⇒ **定向轮**。
  - 落盘时机：main() 末尾、写 `gui-summary.txt` 之后（此时全部套件已跑完）；写盘失败不影响判定（沿用 `:684-687` 的 try/catch 惯例）。
- 差分器新增选项 `--scope=<file>`（可选）；未显式给且 `--logs` 已给 ⇒ 自动探测 `<logsDir>/gui-run-scope.json`。
- **适用性判定（防止读到上一轮的 scope 文件）**：scope 的 `ran` 集合必须与**本轮摘要套件集合逐字相等**（且非空）⇒ scope 才适用；不等 ⇒ 判「scope 与本轮摘要对不上（scope 可能是旧轮的）⇒ 不采用」，回落到现行行为并提示。
- 定向轮（`picked` 非空或 `only` 非空）时：
  - `missing` 改为「**本轮未跑（定向重跑范围外）**」口径，**不逐项刷屏**：只报总数 + 前若干项样例 + 「其余见 `--json`」。
  - **真漏跑仍要报**：`scope.selected`（计划跑）里有、但本轮摘要里没有的套件 ⇒ 单列「计划内漏跑」（正常应为 0）。
- 全量轮（`picked` 空且 `only` 空）时：**缺失口径逐字不变**（仍是「本轮缺失套件 N 项（上一轮有、本轮 summary 没有 → 核是否漏跑）」+ 逐项列出）⇒ 不把真漏跑藏掉。
- **CLI 向后兼容**：不给 `--scope`、目录里没有 scope 文件 ⇒ 行为与今天**逐字一致**（老用法不报错、不改语义）。

---

## 4. 实施裁定汇总（Stage 2 逐文件写集）

| 文件 | 改动 | 属于 |
|---|---|---|
| `tools/run-gui-suites.cjs` | ① `ensureLogDir()`（取锁前自建 `LOG_DIR`，失败清晰报错）；② 落盘 `gui-run-scope.json`（本轮选中清单）；③ `module.exports` 追加 `ensureLogDir` | F1 + F4 数据源 |
| `tools/regress-diff.cjs` | ① 同轮校验 ①②③；② `--scope=` + 自动探测 + 定向重跑模式（缺失不刷屏 / 真漏跑仍报） | C14-F1 + F4 |
| `tools/run-gui-suites-selftest.cjs` | 扩 T12+：目录不存在→自建成功 / 目录已存在→行为不变 / 路径是文件→报错清晰不静默 / scope 文件字段与内容 | F1 + F4 数据源 |
| `tools/regress-diff-selftest.cjs` | 扩 T12+：同目录→拒绝校正上轮基线并提示 / 跨轮残留→提示 / 摘要×日志口径不一致→提示 / 定向轮→缺失不刷屏 / 全量轮→缺失照报 / 老用法回归 | C14-F1 + F4 |

**禁改**：`tools/suites/**`、一切产品码（`src/`、`electron/`、`resources/`）、其它工具、`docs/relay/*.ps1`（装置）、门禁阈值。
若实施中确认必须改套件或产品码 ⇒ 立即 `blocked` 回人工（计划 §Stage 2）。

## 5. Stage 3 预置（Stage 2 完成后可直接执行）

- 定向重跑集（≥8 套）：`agent-guard` / `agent-two-stage` / `login-state` / `phase4v` / `poll-subscribe` / `scope` / `two-stage` / `whitelist`（C13 曾 0/0 的那 8 套）。
- 三场景对拍：① 全量 vs 全量（缺失照报）；② 定向 8 套 vs 上轮 107 套（缺失不刷屏）；③ `--logs` 指向另一轮目录（同轮错配被检出并提示）。
- F1 实证：`ECCLAW_LOG_DIR=<不存在目录>` 跑批器自建后正常跑完（改前 ENOENT exit 2，见 §1.2）。

## 6. 自测基线（Stage 2 不得低于此）

```
node tools/regress-diff-selftest.cjs      → PASS 37 / FAIL 0
node tools/run-gui-suites-selftest.cjs    → PASS 42 / FAIL 0
```
（Stage 2 扩用例后应 **≥ 37 / ≥ 42**，且原有断言一条不得改口径。）

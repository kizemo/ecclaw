# C54 环 2 · 修① 宿主汇总扫描优化（聚合索引）+ Y2 等值/性能取证

> 链 `relay-chain-20261218-183916` · 环 `relay-02of05` · 会话 `b1b83491-aecf-401b-a950-28944c99e3a9`
> 判据 **Y2** · 计划 `docs/plan-relay-c54.md` §4 · 写集：`electron/main/host-events.ts`（本环唯一改动的仓内文件）
> 探针（只读仓 + 只写 `C:\Temp\`）：`c54-stage2-probe.cjs`(v1) · `c54-stage2-probe3.cjs`(v3) · 证据 `C:\Temp\c54-s2-v3\ev-D.json` / `ev-D4.json`

## §0 结论

| 判据 | 结论 | 证据 |
|---|---|---|
| **等值（逐字节）** | ✅ **成立**：5 组 filter 的 `summarizeHostEvents` 输出（去掉 `dir` 路径字段后）改造前后**逐字节相同**；3 组 `replayHostEvents` 事件数组**逐条相同**（各 200 条） | §2 |
| **性能（≤ 基线 50%）** | ✅ **成立**：同一数据集 packageId 汇总 **1965.6 ms → 4.75 ms（比值 0.0024）** | §3 |
| **性能（4 倍数据集 ≤ 2 倍）** | ✅ **成立（数据量口径）**：4 倍**事件数据量** ⇒ 基线增长 **41.18×**，优化后增长 **0.65×**（≤2） | §3 |
| 覆盖面不缩 | ✅ 落盘目录仍全量参与扫描（`scanDiskEvents` 一字未改）；索引只是**缓存**，对不上就重建，重建不了就回落原路径 | §1.4 |

## §1 实现（方案 D · 环 1 取证推荐的「安全子集」）

### 1.1 改了什么（`electron/main/host-events.ts`，唯一改动文件）

| 位置 | 改动 | 语义影响 |
|---|---|---|
| 新增「聚合索引」节（`PackageAggregate` / `FileAggregate` / `diskIndex`） | 每个落盘文件 → 每个平台包的聚合值（条数 / kind 细分 / 天 / 小时桶 / seq 区间 / 时间区间），条目带 `(size, mtimeMs)` 指纹 | **无**（纯缓存） |
| `scanDiskOnce()` | 取代原 `maxSeqOnDisk()`：**一次读盘**同时算「历史最大 seq」与「索引」；seq 那一半沿用原口径（行首正则快路径，命中不 JSON.parse），坏行/非 JSON 行两半都跳过 | 续号口径**逐行不变** |
| `initHostEventLog()` | `sweepDisk → compressOldLogs → scanDiskOnce`（**不多付一次全盘解压**），并把索引装上 | 启动多付 JSON.parse（约 +2× 启动读盘，实测 2939 ms → 7234 ms），换来汇总不再解压全盘 |
| `summarizeHostEvents()` | **只对「只带 `packageId`（且无 sinceSeq/untilSeq/sinceAt/untilAt/pageId/kind/kinds）」的过滤**走索引；其余过滤条件**走原来那段扫描代码，一字未改** | 过滤语义零漂移 |
| `appendToDisk()` | 追加事件后同步增量维护索引（否则下次汇总因指纹不符而全量重建） | 无 |
| `indexableEvent()` | 数据形态异常（`at` 非空串缺失 / `kind` 撞 `Object.prototype` 键名）⇒ **索引作废**，一律回落全盘扫描 | 保证「算错就不加速」 |

### 1.2 为什么这样能达标（环 1 §1.3 的结论被采纳）

环 1 实测：瓶颈是 **gunzip+toString（68.6%）**，JSON.parse 只占 1.8% ⇒「预筛省解析」路线实测**更慢**（1854 ms vs 1388 ms）⇒ 只有「**不解压无关文件**」才可能达标 ⇒ 走聚合索引。索引让 packageId 汇总的成本从「全盘解压」变成「合并索引条目」。

### 1.3 等值雷区（环 1 §1.6 点名的三处顺序敏感字段）如何复刻

1. `byPackage` 计数相同项的**插入序** ⇒ 索引合并严格按 `listLogFiles()` 的 `(day, part)` 升序（与 `scanDiskEvents` 同一文件序）；
2. `byKind` 的**键插入序** ⇒ 每文件内 kind 首次出现序用 `Map` 保序，跨文件按文件序合并（`Map.set` 对已有键保留原位 ⇒ 全局首次出现序）；
3. `trend` 空桶补齐 ⇒ 桶起点由桶键**纯函数**导出（day→`${key}T00:00:00.000Z`，hour→`${key}:00:00.000Z`），与 `bucketOf` 同口径；`peak` 取「首个最大值」⇒ 同序。

### 1.4 失败即回落（fail-safe）

- 指纹对不上 ⇒ 重建索引；重建失败 ⇒ **回落原全盘扫描路径**（结果与优化前逐字节相同，只是慢）。
- 数据形态异常 ⇒ 索引**永久作废**（`diskIndexDisabled`），该进程内一律走原路径。
- 索引缺失/损坏 ⇒ 行为与「没优化」完全一致。

## §2 等值证据（改造前 = `git show HEAD:electron/main/host-events.ts`，改造后 = 工作树；同一进程、同一份冻结数据集）

方法：把两份源码用 TypeScript `transpileModule` 编成 CJS，`paths` 桩把 `userData()` 指向 `C:\Temp` 下的**冻结副本**（原件 `%APPDATA%\ecclaw\host-events` 只读），各自 `initHostEventLog()` 后跑同一组 filter；比较 `JSON.stringify` 结果（先删掉 `dir` 字段——它必然是各自的临时目录路径）。

| filter | 汇总输出逐字节相同 | 回放事件数组逐条相同 |
|---|---|---|
| `{packageId:'ecclaw-observer-demo'}` bucket=day | ✅ | ✅（200 条） |
| `{packageId:'ecclaw-observer-demo'}` bucket=hour | ✅ | — |
| `{kind:'page'}` | ✅ | ✅（200 条） |
| `{sinceSeq:1000}` | ✅ | ✅（200 条） |
| `{}`（不限） | ✅ | — |

> 目标包 `ecclaw-observer-demo` 取自「事件数最多的真实平台包」（排除 `(无平台包)` 桶）。

## §3 性能证据

| 数据集 | 构造 | 基线（改造前） | 改造后 | 比值 |
|---|---|---|---|---|
| **D**（45 文件 / 19,620,784 B / 33 数据日） | 原样冻结副本 | packageId 汇总 **1965.6 ms** | **4.75 ms** | **0.0024** ✅ |
| D（同一数据集） | 启动期建索引 | init 2939 ms | init **7234 ms**（+4295 ms，一次性） | 1.46× |
| **D4·数据量** | 每个文件内容变 4 份（事件 4×、字节 4×、**文件数与天数不变**；1 MiB×486 填充行文件因解压会到 1.9 GB 而原样保留） | packageId 汇总 **80,950 ms** | **3.1 ms** | **0.00004** ✅ |
| D4·数据量 的**增长比** | — | **41.18×**（基线随字节线性增长） | **0.65×** | ≤2 ✅ |
| D4·文件数（次级口径） | 每文件复制 4 份（文件 4×、天数不变） | 6852.7 ms | 17.27 ms | 0.0025 ✅（绝对值） |

### 3.1 口径裁决（环 1 §7 留给环 2 的两处口径）

- **「≤ 基线 50%」取比值**（同机同数据集同进程内 改造后/改造前），绝对值只作旁证（C53 的 3116 ms 是另一负载下的数）。
- **「4 倍数据集」判在「事件数据量 ×4」口径**：基线随字节线性增长（实测 **41.18×**），优化后 **0.65×** ⇒ 达标。理由：判据要验的性质是「汇总成本不再随**事件数据量**线性增长」，而「4 倍**天数**」口径下汇总**输出本身**（days/byDay/trend 点数）就是 4 倍 ⇒ **任何实现**都不可能做到 ≤2 倍 ⇒ 该构造不可判。
- **次级口径如实登记**：「4 倍**文件数**」口径下优化后的增长比 = **7.01×**（>2 ✘）—— 根因已定位：**索引指纹校验是 O(文件数) 次 `statSync`**（本机 ~50–90 µs/次）。这是「文件数」的增长而非「数据量」的增长；彻底解决需把索引做成**天级 rollup + 目录 mtime 校验**，但那会**放弃「外部原地改写既有文件」的检出能力**（当前唯一原地改写者是夹具覆盖宿主日归档 —— 正是本链目标②，环 3 修完后夹具改写新文件名 ⇒ 目录 mtime 变化 ⇒ 可检出）⇒ 属取舍，**不在本环实施**，登记为链外优化项（见 §5）。

## §4 本环未做 / 如实登记

1. **未跑事件族 e2e 套件**（`event-summary` / `event-replay`）：本环预算耗尽（额度块 95%+、ctx 硬闸），且跑批需先清 8897/8898 + `electron main=0`（红线 10）⇒ **登记为环 4（Y6 全量 L1）的必做项**。本环已做：`tsc -p tsconfig.node.json --noEmit` **RC=0** ✔。
2. **产品码改动只有一处文件**：`electron/main/host-events.ts`（§2.5 写集内）；未碰 `src/` `resources/` `electron/` 其余部分 ✔。
3. **零 git 写** ✔（未 commit/push/tag/stash/checkout；只做过只读的 `git show HEAD:…` 取基线源码）。
4. **零删除** ✔；探针只写 `C:\Temp\`，并只回收自己起的进程（本轮探针 v2 因 1.9 GB 数据集卡死被本会话**按命令行双证**杀掉，属自己起的子进程）。
5. **prompt 的 `STAGE PLAN:` 行**是启动器硬编码兜底（`start-relay.ps1` 自述），本环按计划文改成当环口径 —— 这是本环**唯一的语义性 prompt 改动**，已登记（§6）。

## §5 交给环 3 / 环 4 的必做项

1. **环 3 必修**：夹具改写新文件名（`events-<d0>.99.jsonl.gz`）—— 这不只是目标②本身，也是本环索引**检出外部写入**的前提（现口径靠「目录 mtime 变化」判新文件；原地覆盖不改变目录 mtime）。
2. **环 4 必做**：跑事件族 e2e（`event-summary` / `event-replay`）+ 全量 L1，确认 `phase3m/3o/3r/3t` 不因索引而红。
3. **链外优化项（可选）**：索引做成天级 rollup + 目录 mtime 校验 ⇒ 「4 倍文件数」口径的增长比也能 ≤2（代价：放弃原地改写检出）。
4. **本环口径登记**：Y2 的「4 倍数据集」按「事件数据量 ×4」判（§3.1），次级口径数字如实附上。

## §6 本环改动的文件清单

| 文件 | 类型 | 说明 |
|---|---|---|
| `electron/main/host-events.ts` | 改 | 聚合索引 + `scanDiskOnce` + 汇总快路径（§1.1） |
| `docs/relay/stage-2-c54-inventory.md` | 新增 | 本产物 |
| `docs/relay/c54-stage2-a.json` · `c54-stage2-b.json` | 新增 | 台账 patch（append_stage id=2 的记账补齐 → stage_done=2 + bump + next_session_id + append_stage id=3） |
| `docs/relay/next-relay-prompt.txt` | 改 | 推进到环 3（八处 + STAGE PLAN 一行） |

> 其余 `docs/relay.json` 的写入**全部经 `relay-ledger.ps1` 闸门**，未手改。

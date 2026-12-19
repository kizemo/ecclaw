# C58 · 环 1 产物 · 范围取证 + 治本设计（零产品改动）

> 链 `relay-chain-20261219-191034`（tag `1219-1910`）· 环 `relay-01of04` · 会话 `1d1b81a8-1df9-496b-8bf1-2a960116676e`
> 唯一写集：`docs/relay/stage-1-c58-inventory.md`。零产品代码改动、零 git 写、零删除、探针只写 `C:\Temp`。
> 依据：`docs/plan-relay-c58.md` §3/§4/§5 · 上一链开放项 `docs/relay/stage-4-c53-inventory.md:133-134`。

---

## 1. 结论摘要

| 缺陷 | 一手定位 | 根治方案（推荐） | 交环 |
|---|---|---|---|
| ① 夹具与宿主日归档同名副作用 | `tools/lib/p3m-fixture.cjs:62,91-92,102-108` 写 `events-<d0>.99.jsonl.gz`；宿主 `electron/main/host-events.ts:107,134-155,167-194,239-291` 的命名空间、写/压/删路径仍把它当宿主日志 | **产品侧命名空间隔离**：夹具改用独立前缀 `fixture-events-<day>.jsonl(.gz)`；宿主 `listLogFiles()` 仍读两套（既有读取口径零退化），**宿主写/压缩/清理路径只碰 `events-*` 命名空间** | 环 2 |
| ② 跑批器 preflight 端口归属缺陷 | `tools/run-gui-suites.cjs:1028-1066` abort 只写 `gui-run-abort.json`、不写 `gui-summary.txt`；`tools/fixture-guard.cjs:530` `findOwner=findPortOwnerDetail` 把 `unknown` 折叠成 `null`（⇒ 按 missing 去起夹具）；`fixture-guard.cjs:77` 预算 60 s < 实测 66 s | **先查属主（三态）+ 预算 60→120 s + abort 留 `gui-summary.txt`（含属主信息）**；正常跑批口径不变 | 环 3 |

---

## 2. 缺陷 ① 一手取证（夹具 / 宿主日归档同名）

### 2.1 现状事实（C54 之后仍有残留）

1. **夹具落盘**：`tools/lib/p3m-fixture.cjs`
   - `SHARD_PART = 99`（:62）；`resolveFixture()` 生成 `dir = path.join(USERDATA, 'host-events')`，`plain = events-<d0>.99.jsonl`（:91）、`gz = events-<d0>.99.jsonl.gz`（:92）；`seedFixture()` 直接 `fs.writeFileSync(fx.gz, gzip(body))`（:102-108）。
   - `USERDATA = process.env.ECCLAW_USERDATA_DIR || %APPDATA%/ecclaw`（`tools/lib/suite-paths.cjs:26-27`）。
2. **phase3m 走 REAL 族**：`tools/run-gui-suites.cjs:83-119` 的 `SELF`/`ISOLATED`/`FIXTURE_INSTANCES` 均不含 `phase3m` ⇒ REAL 族不注入 `ECCLAW_USERDATA_DIR` ⇒ 播种直接写**真实用户目录** `%APPDATA%/ecclaw/host-events`；宿主实例 `logDir()` 同为 `path.join(paths.userData(), 'host-events')`（`host-events.ts:119-121`）。
3. **宿主仍把夹具文件当宿主日志**（残留面，`.99` 只是约定，不是产品口径）：
   - `LOG_FILE_RE = /^events-(\d{4}-\d{2}-\d{2})(?:\.(\d+))?\.jsonl(\.gz)?$/`（:107）**接受任意 part** ⇒ `.99.jsonl.gz` 被 `listLogFiles()`（:134-155）收入，进入 `scanDiskEvents`（:299-335）、汇总/回放/导出/`event-log-info`（:489/582/595/999）——`__p3m_trend__v2` 夹具包会混进真实用户的汇总/导出计数。
   - **写路径仍可能碰 `.99` 槽**：`appendToDisk()`（:209-236）按 `files = listLogFiles().filter(f => f.day === day)` 取**该日全部文件（含 .gz）里最后一片**（:214-219）。若某日存在 `events-DAY.99.jsonl.gz`（如锚点日重合 / 遗留 / 锚点配置变化），宿主会把明文 `appendFileSync` 追加进 `.gz`（损坏夹具），或按 part 99 滚到 part 100——**同一命名空间内仍可互踩**。
   - `compressLogFile()` 目标 `${f.file}.gz`（:171）；`compressOldLogs()`（:182-194）与 `sweepDisk()`（:267-291）对 `listLogFiles()` 全量按日期判龄压缩/删除；`trimToSize()`（:239-259）按整日删除。夹具文件被宿主策略压缩/删除/计字节 ⇒ 「夹具残留 + 宿主策略」仍强耦合。
4. **已发生覆写的历史证据**：`docs/relay/stage-1-c54-inventory.md:15,138-152` 记录旧版夹具已实锤覆盖 2026-11-17 / 11-18 宿主日归档（各 162 B）；C54 的 `.99` 只挡住了 part 0 同名，不构成本缺陷的终局治本。

### 2.2 为何不选其它方案

- **保留 `.99` 分片**：仍在宿主 `events-*` 命名空间内；`appendToDisk`/`trimToSize`/`sweepDisk` 依 `LOG_FILE_RE` 全量处理，跨 part 99 的互踩与真实用户汇总串味仍在 ⇒ 否决为终局方案。
- **宿主归档改名（如 `archive/` 子目录或 `.archive.gz`）**：要改宿主全部既有归档读取/兼容旧名，读取面 blast radius 大，且夹具仍在同目录/同命名空间 ⇒ 风险高于收益。
- **把 phase3m 迁到 isolatedProfile 实例**（runner 层隔离）：可隔离真实数据目录，但改族归属与 UI/settings 语义风险大、且手跑套件仍会写真实目录；不能替代「夹具文件永不与宿主归档同名」的产品口径。

### 2.3 推荐方案（产品侧命名空间隔离 · 交环 2）

**原则：夹具播种路径与宿主日志命名空间**逐字节不相交**；既有宿主文件读取语义一字不变（LOG_FILE_RE 原样）。

1. `tools/lib/p3m-fixture.cjs`：
   - 删除 `SHARD_PART=99` 用法；夹具文件名改 `fixture-events-<d0>.jsonl` / `fixture-events-<d0>.jsonl.gz`（返回对象的 `plain` / `gz` 字段名保持不变 ⇒ `phase3m-e2e.cjs:225-228` 的断言零改动）。
2. `electron/main/host-events.ts`：
   - 新增 `FIXTURE_FILE_RE = /^fixture-events-(\d{4}-\d{2}-\d{2})\.jsonl(\.gz)?$/`；`listLogFiles()` 合并两套命名空间（`events-*` 原逻辑 + `fixture-*`），条目带 `fixture: true|false`，排序沿用 `(day, part)`，fixture 条目 `part = 0`。
   - **写/压缩/清理路径只接受 `fixture === false`**：`appendToDisk`（取当日**宿主明文**分片，同时显式排除 `f.gz`）、`compressOldLogs`、`compressLogFile`、`sweepDisk`、`trimToSize`（不计字节不删夹具）。
   - **读路径不变**：`scanDiskEvents` / 聚合索引 / `replay` / `export` / `summarizeHostEvents` 继续只消费 `listLogFiles()` 的输出 ⇒ 既有宿主文件读取口径零退化；夹具文件仍可被 phase3m 的汇总/回放/导出/`event-log-info` 读到。
   - 索引快路径（C54/C57）依赖 `listLogFiles()` 与目录指纹：阶段 2 须复核新增 `fixture-events-*` 文件能被指纹变化检出并重建索引（C57 已证目录 mtime 变化可检出）。
3. **保证**：夹具所有落盘名以 `fixture-events-` 开头，宿主所有写/压/删只处理 `events-` 开头 ⇒ 双向都不可能覆盖；宿主既有日归档命名 `events-DAY.jsonl.gz` 与全部旧读取逻辑一字不改。

### 2.4 Y2 判据草案（环 2）+ 验证方式

- **Y2-1 覆盖不可能**：临时隔离目录（`C:\Temp\...`）预置哨兵 `events-<d0>.jsonl.gz`（含宿主真实归档 sentinel 字节）→ 调用 `seedFixture()`（`ECCLAW_USERDATA_DIR` 指向临时目录）→ 哨兵 sha256 **不变**；夹具文件出现在 `fixture-events-<d0>.jsonl.gz`。
- **Y2-2 命名空间写边界**：源码级断言（selftest）宿主 `appendToDisk`/`compressOldLogs`/`sweepDisk`/`trimToSize` 均排除 `fixture` 条目；`LOG_FILE_RE` 字节未改。
- **Y2-3 读取口径不退化**：既有相关套件（`phase3m-e2e` / `event-summary-e2e` / `event-replay-e2e` 等，按 L1 选择可跑项）与 `phase3m` 的 MCP/UI 断言全绿；宿主 `listLogFiles` 对 `events-*` 旧文件行为逐项等值（含 `.gz` 归档、分片）。
- **Y2-4 断言登记**：新增断言并入既有 `tools/run-gui-suites-selftest.cjs`（只增一组，逐条登记新基线与增量理由）；不新增 L1 套件。
- **Y2-5 静态门**：`pnpm typecheck` RC=0 · `pnpm build` RC=0；MCP 工具数恒 27；零新依赖；零删除。

---

## 3. 缺陷 ② 一手取证（跑批器 preflight 端口归属）

### 3.1 现状事实

1. **abort 不写 `gui-summary.txt`**：`tools/run-gui-suites.cjs:1028-1066` 调 `fg.preflight(...)`；`!pre.ok` 时（:1051-1064）只写 `dirs.runDir/gui-run-abort.json`、打印「本轮**不产出** gui-summary.txt」，`reclaimOwnFixtures` 后 `process.exit(2)`。正常 tail 的 `gui-summary.txt` 写入在 :1424-1444，永远走不到。C53 实测 4 轮 abort（`docs/relay/stage-1-c53-inventory.md` 对应 patch 记录：run `...638444/...645864/...659848/...668536`）全都「无 summary、只剩 abort json」。
2. **属主预检三态被折叠**：`tools/fixture-guard.cjs:529-535` 默认 `findOwner: findPortOwnerDetail`；`findPortOwnerDetail`（:228-231）对 `status='none'` 与 `status='unknown'` 都返回 `null`；`ensureFixture`（:550-553）再把 `null` 判成 `missing` ⇒ 探测失败会走「起夹具」而不是直接 fail-closed 报属主不可判定。三态探测器 `detectPortOwner` 已存在（:159-222）但未接入 preflight 默认路径。
3. **端口就绪预算不足**：`FIXTURE_START_TIMEOUT_MS = 60000`（:77）；C53 四次 abort 实测夹具就绪 26 s / 66 s（`stage-4-c53-inventory.md:134`），66 s > 60 s 上沿；另 runner 内 `waitForCdpTarget(...timeoutMs: 90000)`（:1266）、`waitBridgeFile(60000)`（:1279）等预算需在环 3 审计确认 ≥ 66 s（60 s 的桥接等待对 isolatedProfile 族是潜在短板，按需同步加余量）。
4. **旧自测口径写死了「abort 不写 summary」**：`tools/run-gui-suites-selftest.cjs:589`（preflight 在 summary 之前）、:671-678（④ 期望 `gui-summary.txt` 不存在）⇒ 环 3 必须按新契约更新该组断言并登记新基线（旧断言不是门禁四表，可在环 3 写集内改）。

### 3.2 推荐方案（交环 3）

1. `tools/fixture-guard.cjs`：
   - `defaultDeps` 增 `detectOwner: detectPortOwner`；`ensureFixture` 改为三态：`status='none'` ⇒ missing；`status='found'` ⇒ `classifyOwnerState`（foreign/fresh/stale，逻辑不变）；`status='unknown'` ⇒ **`state='failed', action='aborted'`**，reason 带探测失败详情，**不起夹具、不杀进程**（fail-closed）。保留 `findOwner` 兼容注入（自测既有 52 条不退化）。
   - `FIXTURE_START_TIMEOUT_MS` 60 s → **120 s**（覆盖实测 66 s 上沿并留余量；注释写明依据）。审计 runner 内其它等待预算（`waitForCdpTarget` 90 s 已足；`waitBridgeFile` 60 s 视需要提升到 90 s，改动须列入环 3 写集并说明）。
2. `tools/run-gui-suites.cjs`：
   - preflight 失败分支在 `process.exit(2)` **之前**写 `dirs.runDir/gui-summary.txt`：新增可测纯函数 `buildAbortSummary({roundId, startedAt, reason, fixtures})`，内容只含缩进行与 `=== ABORT: preflight fail-closed ===` / `=== RUN: aborted ===` 等标记（**不得出现 `^(\S+): PASS=` 形态行**，差分器解析不受污染），逐端口写出 `port / state / action / pid / name / commandLine / creationDate / reason` 属主信息；保留 `gui-run-abort.json` 并**追加** `name`/`commandLine` 字段（buildAbortPayload 增字段为 additive）。
   - 正常跑批路径 summary 生成逻辑与退出码**零改动**；abort 退出码仍为 2。
   - 端口属主先查：由 `fixture-guard` 三态 preflight 承担（不先起夹具再等超时）；非夹具属主一律不杀。
3. 自测与登记：
   - `tools/fixture-guard.cjs --selftest` 新增断言组（unknown 三态 fail-closed、不 start 不 kill、超时常量 ≥ 90000、foreign owner 字段完整），新基线逐条登记。
   - `tools/run-gui-suites-selftest.cjs` T17 ④ 改按新契约（abort 后 `gui-summary.txt` 存在且含 ABORT 标记 + 属主 pid/命令、无套件 PASS 行、`gui-run-abort.json` 仍写、退出码 2、异主进程未被杀），并加 `buildAbortSummary` 纯函数断言；登记新基线（原 183 → 新值）。

### 3.3 Y3 判据草案（环 3）+ 验证方式

- **Y3-1**：占位探针（`C:\Temp` 起一个非夹具 node 监听 8897）→ 用临时 `ECCLAW_LOG_ROOT/ECCLAW_LOG_DIR` 跑 runner 选需 8897 的套件 → 结果：exit 2、`gui-summary.txt` 存在且含 ABORT 标记与该属主 pid/命令行、`gui-run-abort.json` 存在、异主进程仍存活（未杀）、无套件行。
- **Y3-2**：正常小轮（释放占位、无夹具占用）→ 正常路径 summary 格式与既有基线等值（口径不变）。
- **Y3-3**：注入/仿真验证三态 `unknown` ⇒ fail-closed 不 start；`FIXTURE_START_TIMEOUT_MS ≥ 90000`（selftest 断言）。
- **Y3-4**：`node tools/fixture-guard.cjs --selftest` 与 `node tools/run-gui-suites-selftest.cjs` 全 PASS，新断言逐条登记新基线 + 增量理由；不新增 L1 套件。
- **Y3-5**：门禁四表（guard / capture / ps-decode / wiring）全 PASS；`docs/relay/*.ps1` 字节未动。

---

## 4. Y4 判据草案（环 4 · 验证与收尾，零产品改动）

- 门禁四表：guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`。
- 装置族：fixture-guard（52 + 环 3 新增）· run-gui-suites-selftest（183 + 环 2/3 新增，登记新基线）· regress-diff 185/0。
- 全量 L1：112 套 / 3514 断言 / SKIP 5 口径不退化；**非额度型红 = 0**（额度型红允许并标注）。
- `pnpm typecheck` RC=0 · `pnpm build` RC=0 · 宿主 MCP 工具数恒 27。
- 链尾取样：inflight-check 全 none · 8897/8898/9233 等 LISTEN=0 · electron main=0 · 真实夹具进程=0 · 锁 LOCK_FREE。
- 零 git 写 · 零文件删除 · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 字节未动。

---

## 5. 写集（逐环显式，环 2/3 台账须照此登记 `write_set`）

| 环 | 可写（显式清单） | 禁写 |
|---|---|---|
| 1 | `docs/relay/stage-1-c58-inventory.md`（本文件）· `C:\Temp\*` 探针 | 任何产品代码 |
| 2 | `tools/lib/p3m-fixture.cjs` · `electron/main/host-events.ts` · `tools/run-gui-suites-selftest.cjs`（仅新增 ① 断言组）· `docs/relay/stage-2-c58-inventory.md` · 台账 patch | 其它产品目录 · 门禁阈值与白名单 |
| 3 | `tools/run-gui-suites.cjs` · `tools/fixture-guard.cjs` · `tools/run-gui-suites-selftest.cjs`（仅改 T17 + 新增 ② 断言）· `docs/relay/stage-3-c58-inventory.md` · 台账 patch | `electron/main/mcp-bridge.ts` 工具注册面 · 其它产品目录 |
| 4 | `docs/relay/stage-4-c58-inventory.md` · 台账 patch（经闸门）· prompt 文件 | 一切产品代码 |

全局红线照 `docs/plan-relay-c58.md` §5（MCP 恒 27、零新依赖、零删除、零 git 写、链内禁提问、产物链专属名）。

---

## 6. 风险与环 2/3 注意事项

- 环 2 改 `electron/main/host-events.ts` 属产品码，必须 `pnpm typecheck` + `pnpm build`；聚合索引快路径须复核（`listLogFiles` 新条目 + 目录指纹重建），不得退化为全盘扫描不命中口径。
- `event-log-info` 的 `plainFiles/archivedFiles` 计数在加入 fixture 条目后仍须满足 `phase3m-e2e.cjs:237-242`（≥1 归档）；若计数口径需要排除夹具，须在环 2 明确记录理由（以「读取口径不退化」为准）。
- 环 3 改 `FIXTURE_START_TIMEOUT_MS` 仅影响等待上限，不改成功路径；selftest 若断言具体数值需同步登记增量理由。
- 环 3 写 abort summary 时不得产出 `^(\S+): PASS=` 行；环 3 须用 `tools/regress-diff.cjs --help`/自测或源码确认差分器对无套件 summary 的处理口径，并在产物中记录。
- 跑批前置铁律仍生效：跑批前 8897/8898 + electron main = 0；门禁四表与全量 L1 不可并发；探针一律写 `C:\Temp`。
- 本环零产品改动自证：仅本产物落盘 + 台账经闸门回写。

---

## 7. 交环 2 / 3 / 4 的一句话交接

- 环 2：按 §2.3 实施命名空间隔离（夹具 `fixture-events-*`，宿主写/压/删只碰 `events-*`，读两套不退化），按 §2.4 取证并登记新增自测基线。
- 环 3：按 §3.2 实施三态属主预检 + 120 s 预算 + abort 写 `gui-summary.txt`（含属主信息），按 §3.3 探针与自测新基线验证。
- 环 4：按 §4 跑门禁四表/装置族/全量 L1/typecheck/build/MCP 27/链尾取样并入账。

# C57 环 1 · 取证与设计（零产品改动）

> 链：`relay-chain-20261219-172350` · 链标 `[1219-1723]` · 环 1/4（stage 1 scope inventory）
> 台账校验：`docs/relay.json` `status=running` · `current_stage=1` == 本环 · `max_stages=4` ✅
> 写集：仅本文件 + `C:\Temp\*` 探针 + 台账 patch（经闸门）。**零产品代码改动 · 零 git 写 · 零文件删除 · 未杀任何进程**。

---

## §1 Y1-① 跑批器 stdout taskkill 噪音：一手坐实 + 最小修法

### 1.1 责任点（已验证 · 源码 + 探针双证）

- **唯一调用点**：`tools/lib/launch-sandbox-instance.cjs:311-323` `stopSandboxInstance(pid)` →
  `execFileSync('taskkill.exe', ['/F', '/T', '/PID', String(pid)], { timeout: 20000, windowsHide: true })`（第 314 行），
  `catch {}` 只吞异常不约束子进程 stderr。
- **为什么 catch 没静默**：Node `execFileSync` 文档口径「stderr 默认输出到父进程 stderr，除非显式指定 stdio」。
  `windowsHide: true` 只隐藏窗口，**不重定向** stderr；`catch` 捕获异常（非零退出 status=128）时，上一刻
  taskkill 已把 `错误: 没有找到进程 "<pid>"。` 写进父进程 stderr（被跑批器捕获后混入 stdout 输出）。
- **探针铁证**（`C:\Temp\c57-probe-taskkill-a.cjs` / `-b.cjs`，2026-12-19）：
  - CASE1 现行选项（`timeout+windowsHide`）：子进程 stderr 实收 `错误: 没有找到进程 "999999"。`，catch `status=128`；
  - CASE2 追加 `stdio: ['ignore','ignore','ignore']`：stderr **0 字节**，catch 仍 `status=128`（语义零变化）。
- **进入路径**：跑批器兜底回收 `tools/run-gui-suites.cjs:1320`（夹具实例族 finally）→ `stopSandboxInstance(pid)`，
  以及 `launchSandboxInstance` 内预清 `stopSandboxPort` 与各套件 `killInstance → stopSandboxInstance`。
  C56 环 4 的 `88688` 即回收时属主已自然退出 ⇒ taskkill 返回 128 ⇒ stderr 漏出。
- **同形潜伏点**：`tools/fixture-guard.cjs:310` `killFixtureOwner` 的 `execFileSync('taskkill', ['/PID',...,'/F'], {encoding:'utf8',...})`
  同样未指定 stdio（只在失败路径打印；有结构化错误返回）。selftest `run-gui-suites-selftest.cjs:692` 为测试自身。

### 1.2 最小修法（Y2 实施）

- `tools/lib/launch-sandbox-instance.cjs:314` 的 execFileSync 选项追加 `stdio: ['ignore', 'ignore', 'ignore']`。
  **不改**：参数向量 `/F /T /PID`、`timeout: 20000`、`windowsHide`、`catch` 语义、`unregisterSandboxInstance(pid)`、返回 void。
- 同法可顺带处理 `fixture-guard.cjs:310`（保留 `e.status` 结构化错误；不加则失败路径仍漏一行）。
- 不改 taskkill 退出码、不改回收顺序、不改 `stopSandboxPort` 的 PS 捕获路径。

### 1.3 回归验证方式（Y2 断言判据草案）

1. 行为探针：对已退出 pid 调 `stopSandboxInstance` ⇒ 捕获 stderr 为空（0 字节），登记表条目仍被摘除；
   对存活假进程树（node 子进程 + 孙进程）⇒ 两者皆被终止（回收语义不变）。
2. 自测增量（并入既有套件，逐条登记新基线）：`tools/run-gui-suites-selftest.cjs` 增断言：
   ① `launch-sandbox-instance.cjs` 源码 taskkill 调用点带显式 stdio（源码级防回归）；
   ② 行为级：`stopSandboxInstance(已退出 pid)` 子进程 stderr 严判 0 字节且无异常抛出；
   ③ 回收语义：`reclaimSandboxInstances` / 正常存活 pid 杀死路径仍绿。
4. 族回归：`node tools/run-gui-suites-selftest.cjs`（现行基线 **173/0** → 登记新值）、`node tools/fixture-guard.cjs --selftest`（**52/0**）。

---

## §2 Y1-② host-events.ts 聚合索引 O(files) 指纹校验成本：来源 + 方案

### 2.1 成本来源（已验证 · 源码）

- `electron/main/host-events.ts:671-689` `summarizeFromIndex(filter, bucket)` → `:676 ensureDiskIndex()`；
- `:546-562 ensureDiskIndex()`：`diskIndex && indexMatchesDisk(diskIndex)` 才复用，否则 `scanDiskOnce()` 重建；
- `:524-543 indexMatchesDisk()`：`listLogFiles()`（readdirSync）后对**每个文件** `fs.statSync(f.file)` 比对 `size/mtimeMs`
  ⇒ 每次 `summarizeHostEvents({packageId})` 都付 **O(files) 次 stat 系统调用**（Windows 上 4× 文件条数实测增长 7.01×，C54 stage-5 §line43）；
- `summarizeFromIndex` 随后 `:681` 又调一次 `listLogFiles()`（同一次汇总两次 readdir）。
- 4× **事件数据量**口径已 0.65×（达标）；4× **文件条数**口径 7.01× 属链外开放项。

### 2.2 可行优化方案（Y3 实施，不改结果口径）

- **方案 A（推荐 · 目录级粗判 + 单次 readdir）**：
  1. `ensureDiskIndex` 把「上次校验时的目录指纹」缓存：`fs.statSync(logDir()).mtimeMs/ctimeMs` + 一次 `listLogFiles()` 的名单；
     目录 mtime 未变**且**名单与索引键集合逐一相等 ⇒ 跳过逐文件 `statSync`（校验从 O(files) 系统调用 → 1 次 dir stat + O(files) 名单比对，纯内存）；
  2. 进程内写入路径已有 `indexAppend`（`:568-601`）同步更新条目 `size/mtimeMs` ⇒ 索引与盘保持一致；
  3. 目录 mtime 变化 / 名单不一致 / 任一异常 ⇒ 走既有逐文件 `statSync` 精确校验（原逻辑保留）→ 不符则 `scanDiskOnce()` 重建 → 失败 return null 回落全盘扫描；
  4. `listLogFiles()` 结果在同一次汇总里只取一次（供校验与合并共用，消掉重复 readdir）。
  - 语义等值：静态输入下合并路径逐字节不变（`mergePackageAggregate`/`summaryFromPackageAggregate` 未动）；
    增删/改名/压缩文件会改目录 mtime ⇒ 失效检测保留（C54 夹具写 `events-DAY.99.jsonl.gz` 属新增文件 ⇒ 可检出）；
    `indexableEvent` 形态异常 ⇒ `diskIndexDisabled` 回落全盘扫描保留。
  - 明确代价（C54 stage-2 已提示）：**外部进程原地改写已有文件内容而不改目录项**（目录 mtime 不变）不再被即时检出；
    host-events 目录属宿主私有 userData，唯一在写者是宿主自身（已被 `indexAppend` 覆盖）。Y3 须先核既有测试是否断言「外部原地改写 ⇒ 立即重建」；
    若有，则加混合兜底（对当天明文分片保留每轮 stat，或目录 mtime 未变但当日文件被外部改写的窄口径校验）。
- **方案 B（保守备选）**：仍逐文件 stat，但合并重复 readdir、仅对 `part` 列表做差量、缓存 `statSync` 结果列表按独立校验节流；
  收益有限（仍是 O(files)）。
- **方案 C（储备）**：天级 rollup 单文件持久化索引（随事件目录 mtime/大小失效）；改动最大，不在本链首选。

### 2.3 预期改进口径与等值验证方法（Y3 判据草案）

- 目标：同一数据集上「索引就绪后的 `summarizeHostEvents({packageId})`」校验阶段 0 次逐文件 stat；
  4× 文件条数口径增长比应显著低于 7.01×（目标 ≤2×，实测登记）；
- **逐字节等值验证**：`C:\Temp` 差分探针造语料（多日/多分片/.gz/坏行/缺字段/异常 kind/多个 seq 空间）⇒
  同一 `filter={packageId}`（bucket day/hour）下 `JSON.stringify(summarizeFromIndex 路径结果)` 与「全盘扫描路径结果」逐字节相等；
  replay 结果同法比对；失效场景（进程内追加、外部新增文件、损坏文件）与全新进程全盘结果一致；
- 新增断言并入既有相关自测（仓库无 host-events 专用自测 ⇒ 新建/并入相关套件须逐条登记新基线与增量理由）。

---

## §3 Y1-③ 残留 claude-sidecar 进程：一手取证与安全判定（只登记）

采集：`Get-CimInstance Win32_Process`（Name 含 `claude-sidecar`），2026-12-19 17:2x：

| PID | PPID | 角色（命令行摘要） | 创建时刻 | 归属判定 |
|---|---|---|---|---|
| 299420 | 10780 | `Claude Code Haha.exe`（桌面主进程） | 09:38:02 | 桌面应用本体 |
| 299424 | 299420 | sidecar `server --port 56241` | 09:38:04 | 桌面应用服务（cc-haha 侧车服务端） |
| 300740 | 299420 | sidecar `adapters --feishu` | 09:38:06 | 桌面应用适配器 |
| 311028 | 299424 | sidecar `cli --resume 75358fd2… --model MiniMax-M3.1-Flash` | 09:39:08 | 桌面交互会话（非链） |
| 134376 | 299424 | sidecar `cli --resume 2009124c… --model DeepSeek-Flash` | 11:39:52 | 桌面交互会话（非链） |
| 317960 | 299424 | sidecar `cli --session-id ac7c60bb… --model DeepSeek-Flash` | 16:41:22 | 本链激活会话（桌面交互） |
| 117176 | 133792 | sidecar `cli --output-format json --session-id d272a9ff… -p "<本环 prompt>"` | 17:24:15 | **本链环 1 无头侧车**；父 `pwsh relay-spawn.ps1`（← supervisor） |

- C54 观察项点名的 stage3/stage4 两个 `claude-sidecar`（PID 477848 / 855868）**当前已不存在**（清单中无）⇒ 随桌面会话/宿主回收，非永久泄漏。
- **判定**：现存 sidecar 全部挂在 `Claude Code Haha.exe`（299420）进程树下，是**桌面会话进程**（sidecar server/adapters/交互会话壳），
  不占测试端口（56241 为桌面侧车 ws 端口）、不是测试夹具、不持有本链锁（holder=d272a9ff 本环）。**不可在链内安全治理/不杀**
  （杀掉会打断桌面会话）。链自身侧车可辨识特征：父进程为 `pwsh relay-spawn.ps1` + `--session-id <链环 uuid>` + `--output-format json`，
  随本环退出由父驱动收卷；Y4 链尾取样按此特征计数（期望 0）。
- 本环**未杀任何进程**。

---

## §4 Y2 / Y3 / Y4 判据草案（承计划 §4，细化可验证项）

- **Y2（环 2 · 噪音治本）**：仅改 `tools/lib/launch-sandbox-instance.cjs`（必）+ `tools/fixture-guard.cjs`（同形顺带，如做）
  + 既有自测 `tools/run-gui-suites-selftest.cjs`（只加断言）+ `tools/run-gui-suites.cjs`（仅在 Y1 坐实需改时；本案无需）；
  验收：① 探针/自测证明对已退出 pid 回收 stderr=0 字节且语义不变；② 存活进程树仍被 `/F /T` 回收；③ `run-gui-suites-selftest` 新基线登记、
  `fixture-guard --selftest` 52/0 等值；④ 零退出码/回收语义变化。
- **Y3（环 3 · O(files) 治本 + sidecar 结论落纸）**：仅 `electron/main/host-events.ts` + 既有相关自测（只加断言）+ 本环产物；
  验收：① 方案 A（或混合兜底）落地；② 差分探针证明同输入优化前后汇总/replay 输出逐字节相等，失效/形态异常回退全盘扫描语义保留；
  ③ 同一数据集实测校验+汇总耗时，4× 文件条数口径增长比显著低于 7.01×（登记实测值）并给出解释；④ 既有自测全绿，新增断言登记新基线；
  ⑤ 残留 sidecar 判定结论写入本环产物（只登记不杀进程）。
- **Y4（环 4 · 验证收尾零产品改动）**：门禁四表旧断言全 PASS（guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`）；
  全量 L1 112 套/3512 断言/SKIP 5 不退化、非额度型红=0（额度型 429 标注）；`pnpm typecheck` / `pnpm build` RC=0；宿主 MCP 恒 27；
  链尾取样：inflight 全 none · 8897/8898/9233 等 LISTEN=0 · electron main=0 · 真实夹具进程=0 · 链自有 sidecar=0（按 §3 特征）· 锁 LOCK_FREE；
  零 git 写 / 零删除 / 未改 `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/*.ps1`。

---

## §5 本环写集与证据路径

- 本环写入：`docs/relay/stage-1-c57-inventory.md`（本文件）· `C:\Temp\c57-probe-taskkill-a.cjs` / `-b.cjs` · 台账 patch（经闸门 `relay-ledger.ps1`）。
- 证据：探针运行输出（CASE1 子进程 stderr 含 `错误: 没有找到进程 "999999"。`，CASE2 stderr 空；两次 catch 均 status=128）；
  进程取证为 `Get-CimInstance Win32_Process` 一次性采集（见 §3）；C54 7.01× 数值来源 `docs/relay/stage-5-c54-inventory.md`（开放项 5 行与 §3 注）。

## §6 已验证 / 推断 / 未验证

- **已验证**：§1 taskkill 责任点与 Node stderr 默认转发行为（源码 + 探针）；§2 代码路径与 O(files) 来源（回读源码）；§3 进程树（一手采集）。
- **推断**：§2 方案 A 增长比预期 ≤2×（待 Y3 实测）；§3 桌面 sidecar 生命周期引用 C54 观察项的清单对比。
- **未验证**：未复跑全量 L1 / 门禁四表（属环 4）；未跑完整跑批复现 `88688`（以最小探针 + 源码路径坐实）；未改任何产品代码。

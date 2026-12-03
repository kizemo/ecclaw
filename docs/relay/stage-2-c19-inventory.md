# C19 · Stage 2 实施产物（PS 输出捕获解码层 + 条件性 .ps1 输出编码 + 自测）

- 链：`relay-chain-20261203-095429` · 标签 `[1203-0954]`
- 环：`relay-02of04` · session `6c600ff4-30dd-44c9-8d11-281a19811d4c`
- 计划文档：`docs/plan-relay-next16.md`（Stage 2 验收节）
- 上游：Stage 1 取证与裁定产物 `docs/relay/stage-1-inventory.md`（裁定 R1–R8）
- 同名归档：原 C18 的 `docs/relay/stage-2-inventory.md` 已先复制为 `docs/relay/stage-2-c18-inventory.md`（未删原件）

---

## 0. 一句话结论

Stage 2 已实施完毕并自测全绿：**跑批器对 PowerShell 子进程的输出捕获统一改为「按 Buffer 捕获 ⇒ 先 UTF-8 解码 ⇒ 见 U+FFFD 再按 GBK 重解」**；同时在被捕获的 `tools/start-sandbox-electron.ps1` 里以**字节级单行插入**的方式显式设定 `[Console]::OutputEncoding = UTF8`（源侧统一），形成「源侧 UTF-8 + 捕获侧 GBK 回退兜底」双保险。**产品码（`electron/**`、`src/**`、`resources/**`）与套件（`tools/suites/**`）零改动**。

---

## 1. 改动清单（写集 = R7 规定的 5 个文件，无越界）

### 1.1 新建 `tools/lib/ps-decode.cjs`（R4 单一真源）

导出两个函数，**零外部 require**（只用 Node 内置 `TextDecoder` ⇒ 零新增依赖）：

- `decodePsOutput(input)` —— 输入 `Buffer | string | Uint8Array`：
  1. `string` 输入：原样返回（**不二次解码**，避免把已解好的中文再按 GBK 搅乱）；
  2. `Buffer` 输入：先按 UTF-8 解码；
  3. 结果**不含 U+FFFD** ⇒ 直接返回（绝大多数情况：ASCII 或已是 UTF-8）；
  4. 结果**含 U+FFFD** ⇒ 按 GBK 重解（`TextDecoder('gbk')`），GBK 结果不含 U+FFFD ⇒ 返回 GBK 结果；否则退回 UTF-8 结果；
  5. 小 ICU（无 gbk 编码器）⇒ 自动降级 `gb18030`；两者都不可用 ⇒ 退回纯 UTF-8，**永不抛异常**。
- `decodePsStderr(err)` —— 从 `execFileSync` 的异常对象里取 `err.stderr`（Buffer）并用同一口径解码；无 stderr 时返回空串。

**不变式**：同一个字节序列在解码层只解一次；输出永远不含 U+FFFD（除非源字节本身就是坏序列）。

### 1.2 修改 `tools/lib/launch-sandbox-instance.cjs`（R1 / A5 / A6；A7 不动）

- 新增 `require('./ps-decode.cjs')`；新增常量 `PS_MAX_BUFFER = 8 * 1024 * 1024`（跑批日志用，1 MB 不够）。
- **A5 `launchSandboxInstance`**：`execFileSync('powershell.exe', args, …)` 的选项由 `encoding:'utf8'` 改为
  `encoding:'buffer'` + `stdio:['ignore','pipe','pipe']` + `maxBuffer: PS_MAX_BUFFER`。
  - **stdio 显式给管道**是关键：历史上 stderr 是**继承**到父进程 stderr 的（肉眼可见、但 Node 侧拿不到字节、且父进程按 utf8 读 ⇒ 乱码）。改为管道后原始字节不再直通控制台。
  - 成功路径：`const out = decodePsOutput(outBuf)`，随后仍按原正则 `/pid=(\d+)/` 取 pid；**常量 `'沙箱实例未回报 pid：'` 逐字保留**（错误消息口径不变）。
  - 失败路径（catch）：`decodePsStderr(e)` 得到**解码后的**中文 stderr ⇒ ①`process.stderr.write` 输出**一次**（不喷两遍）②把解码后的文本**前置**进异常消息（`stderrText + '\n' + base`），异常 `code` / `status` 原样带出。
- **A6 `stopSandboxPort`**：同样改 `encoding:'buffer'` + 管道 + maxBuffer；catch 里把解码后的 stderr 补写到 `process.stderr`（保住历史可见性，且不再是乱码）。
- **A7 `killElectronByUserDataDir`**：**未改动**（与 PS 输出捕获无关，R1 明确不动）。

### 1.3 修改 `tools/run-gui-suites.cjs`（四处 PS 捕获统一口径）

新增 `require(path.join(LIB_DIR,'ps-decode.cjs'))`。四处 PS 捕获点全部由 `encoding:'utf8'` 改为 `encoding:'buffer'` + `stdio:['ignore','pipe','pipe']` + `maxBuffer` + `decodePsOutput` 解码：

| 捕获点 | 用途 | 处理 |
|---|---|---|
| `cdpAlive` | 探活 CDP 端口 | 失败仅回落为 false（不打印） |
| `startRealProfileInstance` | 起 REAL 套件的真实 profile 实例 | 失败路径把**解码后**的 stderr 前置进异常消息 |
| `stopPort` | 按端口停实例 | 保留历史可见性（解码后写 stderr） |
| `findPortOwnerPids` | 找端口占用 pid | 输出为纯 ASCII ⇒ 解码后逐字不变 |

**`buildPortResidueWarning`（R6）**：`!!` 端口残留告警行**中文四项逐字保留**，行尾**追加** ASCII 镜像 `[ascii port=… still=LISTENING|NOT_LISTENING pids=NONE|… rounds=…]`；summary 的 `entry` 字段逐字不变。

### 1.4 修改 `tools/start-sandbox-electron.ps1`（R5：字节级单行插入）

- 只在第 18 行 `$ErrorActionPreference = 'Stop'` 之后插入**一行 ASCII**：
  `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`
- 铁律与实测（脚本 `C:/Temp/ecclaw-verify/c19-stage2/patch-ps1.cjs`）：
  - BEFORE：`bytes=5145` `BOM=true` `lf=79` `crlf=0`
  - AFTER ：`bytes=5206` `BOM=true` `lf=80` `crlf=0` `rest_identical=true`
  - **除插入的 61 字节（行文本 + LF）外，其余字节与原文件逐字相同**；BOM 保留；纯 LF（CRLF 计数仍为 0）。
- 为什么必须保留 BOM：PS5.1 读**无 BOM** 的 UTF-8 `.ps1` 会按 GBK 读 ⇒ 吞 LF、读坏中文注释（本阶段实测复现，见 §3.3）⇒ 端口漂 / 多实例假红（phase92 教训）。本行的 `$false` 表示**不写 BOM**（只影响子进程输出字节流），与脚本文件自身 BOM 无关。

### 1.5 修改 `tools/run-gui-suites-selftest.cjs`（**只增不改**）

在 T17 块之后、文件末尾 `})().then(finish, …)` 之前插入 **T18 组**（10 组共 **32 条**断言），全部针对新解码层与新捕获口径：

1. ASCII 不变（UTF-8 路径直返）；
2. 合法 UTF-8 不被二次重解；
3. **GBK 回退**：用 PS `[Text.Encoding]::GetEncoding(936)` 实测取得「端口残留」的 GBK 字节 `B6 CB BF DA B2 D0 C1 F4`，断言解码后逐字为「端口残留」；
4. 混合内容（ASCII + GBK）；
5. 双坏字节（GBK 也解不出）⇒ 退回 UTF-8 且**不抛**；
6. 边界输入（空 Buffer / 空串 / 单字节 / 非 Buffer 输入）；
7. **零新依赖**：`ps-decode.cjs` 源码级断言「无任何外部 `require(`」；
8. **捕获层统一**：对 `run-gui-suites.cjs` 与 `lib/launch-sandbox-instance.cjs` 做**源码级**断言（不再出现 `encoding:'utf8'` 的 PS 捕获；出现 `encoding:'buffer'` + `decodePsOutput`）；
9. **ASCII 镜像断言**：端口残留告警行必须含 `[ascii port=` 镜像且中文四项仍在；
10. **`.ps1` 不变量**：BOM 存在、CRLF 计数为 0、含 `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`。

---

## 2. 验收逐条自查（对照 Stage 1 裁定 R1–R8 与 Stage 2 验收条款）

| 条款 | 判定 | 证据 |
|---|---|---|
| R1 方向 A 必须 Buffer 捕获 | PASS | `launch-sandbox-instance.cjs` A5/A6 + `run-gui-suites.cjs` 四处全部 `encoding:'buffer'`；A7 未动 |
| R2 方向 B 零代码改动 | PASS | 仓内无调用点，本阶段未新增任何 PS 捕获 Node 输出的代码；人工规程留给 Stage 4 文档 |
| R3 方向 C 不改 | PASS | 未触碰任何 Node→PS 文件写入路径 |
| R4 新建 `tools/lib/ps-decode.cjs`，utf8→U+FFFD→gbk→退化 utf8，小 ICU 不抛 | PASS | §1.1 实现；T18 组 1–7 覆盖 |
| R5 只改 `start-sandbox-electron.ps1`，字节级插一行 ASCII，保 BOM / 纯 LF | PASS | §1.4 实测（BEFORE/AFTER 数字）；T18 组 10 覆盖 |
| R6 `!!` 告警中文四项逐字保留 + 行尾追加 ASCII 镜像，summary `entry` 逐字不变 | PASS | §1.3；T18 组 9 覆盖 |
| R7 写集 = 5 文件且未越界 | PASS | §1 全清单；`git status --porcelain -uall` 见 §3.2 |
| R8 Stage 3 抽样 N=3 REAL 套件（含 ≥1 套 8898 依赖） | DEFERRED | **本阶段只做实施**，抽样属 Stage 3 范围（已写进下一环 prompt） |
| 捕获路径「先 UTF-8、失败再 GBK」 | PASS | `decodePsOutput` 实现 + T18 组 1–6 |
| 关键信息（端口号 / 是否仍 LISTENING / 残留 pid / 处置轮次）在任何代码页可读 | PASS | R6 的 ASCII 镜像字段：`port=` / `still=LISTENING\|NOT_LISTENING` / `pids=` / `rounds=` |
| 产品码与套件零改动 | PASS | §3.2：`electron/**`、`src/**`、`resources/**`、`tools/suites/**` 均未出现在改动清单 |
| 配套自测 | PASS | §3.1：selftest 142/0、regress-diff 72/0、typecheck、build 全绿 |

---

## 3. 实测证据

### 3.1 自动测试（真实输出）

| 命令 | 结果 |
|---|---|
| `node tools/run-gui-suites-selftest.cjs` | **PASS 142 / FAIL 0**（基线 110 + 新增 T18 组 32 条全绿） |
| `node tools/regress-diff-selftest.cjs` | **PASS 72 / FAIL 0**（逐字不变） |
| `pnpm typecheck` | 无报错 |
| `pnpm build` | built（main / preload / renderer 全出） |

⇒ MCP 工具数恒为 27（由「产品码零改动」保证，未新增/删除任何 MCP 工具）。

### 3.2 改动范围核对（`git status --porcelain -uall`）

本阶段产生的改动仅：

```
 M docs/relay/stage-1-inventory.md        (上游 Stage 1 产物)
 M tools/lib/launch-sandbox-instance.cjs
 M tools/run-gui-suites-selftest.cjs
 M tools/run-gui-suites.cjs
 M tools/start-sandbox-electron.ps1
?? tools/lib/ps-decode.cjs                (本阶段新建)
```

其余未跟踪文件为**历史遗留**（`electron/shared/clear-data.js`、`electron/shared/types.js`、`src/logo_ec.psd`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`docs/plan-relay-next16.md`、`docs/relay.json`、`docs/relay/c19-stage1-*.json`、`docs/relay/stage-1-c18-inventory.md`），**非本阶段产物**。

**明确未改动**：`electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/regress-diff*.cjs`、`tools/fixtures/**`、`tools/fixture-guard.cjs`、`docs/relay/*.ps1`、`package.json`、`tools/stop-sandbox-electron.ps1`。

### 3.3 正负例实测（`C:/Temp/ecclaw-verify/c19-stage2/probe-a.cjs`）

探针对「仓内已打补丁的 `.ps1` 副本」与「故意去掉那一行的临时副本」各跑一次真实 `powershell.exe`，比对新旧两种捕获写法。

| 例 | stderr 首字节 | 旧写法（`encoding:'utf8'`） | 新写法（`decodePsOutput`） |
|---|---|---|---|
| **A1**（源侧已设 UTF-8 ⇒ UTF-8 字节） | `e6 89 be e4 b8 8d`（=「找」的 UTF-8） | 正确中文（**不乱码**） | 正确中文，无 U+FFFD、无 mojibake |
| **A2**（源侧未设 ⇒ GBK 字节） | `3f 23 20 3a 20 ce` | **乱码**（含 U+FFFD） | 正确中文（`找不到 electron.exe：…（先 npm install）`） |

**判定（修正后的口径）**：
- 正例 = A1 新写法正确中文 ⇒ 通过；
- 乱码负例 = A2 旧写法乱码 ⇒ 通过；
- **回退兜底** = A2 新写法仍正确中文 ⇒ 通过（GBK 回退路径被真实触发并生效）。

**如实说明（探针判定条件本身的缺陷，非实现缺陷）**：本阶段第一版探针把「A1 旧写法**必须**乱码」也写成了通过条件，故进程退出码为 3。但按设计意图（R5 的目标就是让源侧统一成 UTF-8），A1 的旧写法**本来就不该乱码** —— 它不乱码恰恰证明 R5 生效。该条件应删除，负例只取 A2。Stage 3 请以修正后的判定复测（负例 = A2 的旧写法乱码）。

**附带实证（支持 R5「必须保 BOM」）**：临时副本第一版是手工拼 BOM 的，PS5.1 读**无 BOM** 的 UTF-8 `.ps1` 会按 GBK 读，首行中文注释被读坏 ⇒ 报「无法将"?#"项识别为 cmdlet」。这正是 phase92「无 BOM ⇒ 吞 LF ⇒ 端口漂/多实例假红」的同一根因。**仓内正式文件 BOM 完好，不受此影响**；Stage 3 复测应**直接复制仓内文件再删那一行**（保 BOM），不要手工拼 BOM。

---

## 4. 遗留与下一环（Stage 3）义务

1. **Stage 3 实测对拍**：正例 + 乱码负例 + 回归抽样（N=3 REAL 套件，含 ≥1 套依赖 8898 mock 的；R8）。
2. 复测用**修正后的判定条件**（见 §3.3 末段）：负例只取 A2（旧写法乱码）；构造 A2 时**复制仓内文件再删行**，不要手工拼 BOM。
3. 回归基线口径沿用现行 L1 基线，判定「抖动感知的红/绿」沿用 `tools/regress-diff-selftest.cjs` 的差分器口径。
4. Stage 4 收尾时补 **R2 的人工规程**（方向 B：PS 捕获 Node 输出时的编码口径）与本阶段双保险口径的成文说明。
5. **Git 写操作（commit / push / tag / stash / checkout）是人工验收点**，本链全程未执行、也不得执行。

---

## 5. 附：临时产物位置（铁律 5：只写 C:\Temp）

- `C:/Temp/ecclaw-verify/c19-stage2/patch-ps1.cjs` —— `.ps1` 字节级单行插入器（含 BEFORE/AFTER 逐字校验）
- `C:/Temp/ecclaw-verify/c19-stage2/probe-a.cjs` —— 正负例冒烟探针
- `C:/Temp/ecclaw-verify/c19-stage2/e1/` —— 探针产生的 `.ps1` 临时副本

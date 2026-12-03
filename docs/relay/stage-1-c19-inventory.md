# Stage 1 · C19 取证与口径裁定（跑批日志捕获代码页统一 · 工具链零改动）

> 链 `relay-chain-20261203-095429` · link `relay-01of04` · session `cad828da-9b88-4fee-8a4c-0e30c1cd7a8b` · 2026-12-03
> 目标：跑批日志捕获代码页统一（消除 C17-7.3 中文告警乱码）
> 本阶段**工具链零改动**（只读取证 + 最小实验）；仓内改动 = 本产物 + C18 同名产物归档副本 + 台账 patch。
> 取证基线：HEAD `f83fa0f`（与远端一致）· 工作树仅 `docs/plan-relay-next16.md`、`docs/relay.json` 与 5 个「不提交也不删」历史遗留文件。
> 计划文档：`docs/plan-relay-next16.md`。

---

## 1. 结论摘要

1. **乱码机制已确定性复现**（§4，真实命令 + 真实字节）：C17-7.3 的 `宸查娆呴悊锛…` 不是「字体/终端问题」，
   而是**编码在进程边界上被解码了一次**——**Node 输出的 UTF-8 字节被 PowerShell 按 gb2312 解码后再按 gb2312 编码**，
   最终落盘的是「GBK 壳子里的 UTF-8 汉字」。这条边界（**方向 B**）在仓内**没有调用点**（§3.2），
   ⇒ 乱码的**真实来源不在仓内**，而在**人工操作/外部脚本**里。
2. **方向 A（PS 输出 ⇒ Node 捕获）仓内真实存在且会破坏字节**（§4.2 E1）：
   `tools/lib/launch-sandbox-instance.cjs` 用 `execFileSync(..., {encoding:'utf8'})` 捕获
   `start-sandbox-electron.ps1` 的输出，PS5.1 的中文错误在 stderr 里是 **GBK 字节**
   ⇒ utf8 解码 ⇒ U+FFFD ⇒ **字节不可恢复**（`err.stderr` 已是替换后的 String）。
   ⇒ 必须改为 **Buffer 捕获 + 回退解码**（R1/R4）。
3. **口径全部裁定完成**（§5 R1–R8），Stage 2 可直接按 §7 的写集实施（不做二次设计）。
4. **产品码与套件零改动**：本链只动 `tools/` 下的跑批器与沙箱启动脚本，不碰 `electron/**`、`src/**`、`resources/**`、`tools/suites/**`。

---

## 2. 环境事实（本机取证基线）

| 项 | 实测值 | 取法 |
|---|---|---|
| Node | v26.13.0 | `process.version` |
| ICU | full（`TextDecoder('gbk')` 与 `gb18030` **均受支持**） | `new TextDecoder('gbk')` 实测不抛 |
| 系统代码页 | 936（GBK） | `[Console]::OutputEncoding` / `GetConsoleOutputCP` |
| PS5.1 `[Console]::OutputEncoding` | **gb2312** | 实测 |
| PS5.1 `$OutputEncoding` | **us-ascii** | 实测 |
| PS5.1 `Get-Content` 默认编码 | gb2312（ANSI） | 实测 |
| 区域 | zh-CN | `[CultureInfo]::CurrentCulture` |

⇒ **前提成立**：Node 侧可用内置 `TextDecoder('gbk')` 做回退，**零新增依赖**（计划文档要求）。

---

## 3. 编码边界普查（两条边界 + 一条邻接边界）

### 3.1 方向 A：PowerShell 子进程输出 ⇒ Node 侧捕获（**仓内存在，真实影响**）

| 位置 | 捕获方式 | 中文来源 | 现状问题 |
|---|---|---|---|
| `tools/lib/launch-sandbox-instance.cjs:66-70` | `execFileSync('powershell.exe', ['-File', start-sandbox-electron.ps1, port], {encoding:'utf8'})` | `start-sandbox-electron.ps1:32/64/77` 的中文 `throw` | **stderr 是 GBK 字节，utf8 解码 ⇒ U+FFFD，字节不可恢复**；且 `execFileSync` 会把 stderr **继承**到父进程 stderr ⇒ 原始乱码同时喷到控制台 |
| `tools/lib/launch-sandbox-instance.cjs:73` | `'沙箱实例未回报 pid：'+out` | 同上 | 异常消息里带乱码（`沙箱实例未回报 pid：…` 这一段本身是 ASCII/中文常量，**但拼上的 `out` 是乱码**） |
| `tools/lib/launch-sandbox-instance.cjs:124-128` | 同族 `execFileSync` | `stop-sandbox-electron.ps1` | 该脚本**运行时输出全 ASCII**（`killed: <ids>`）⇒ **本条无乱码风险** |
| `tools/lib/launch-sandbox-instance.cjs:155-158` | 同族 | — | 同上，ASCII only |

`start-sandbox-electron.ps1` 的中文 `throw` 三处（行号以 HEAD `f83fa0f` 为准）：

- L32：`找不到 electron.exe：…（先 npm install）`
- L64 / L77：端口占用 / 启动失败类中文错误

**关键**：这些 `throw` 在 PS5.1 下写 stderr 时按**控制台输出编码（gb2312）**出字节 ⇒ **GBK 字节**。

### 3.2 方向 B：Node 输出 ⇒ PowerShell 侧捕获（**仓内无调用点 ⇒ 代码零改动**）

- 全仓 `.ps1`（排除 `node_modules/`、`.claude/worktrees/`）grep `node |node\.exe|OutputEncoding|Get-Content|chcp|Encoding` ⇒ **零命中**。
- 仓内 PowerShell 只做三件事：启动/停止沙箱实例、取窗口图标 —— **都不捕获 Node 的 stdout**。
- ⇒ C17-7.3 的乱码**只能**来自人工在 PS 里跑 Node/跑批脚本、或外部脚本；
  **仓内无法用代码消灭它**，只能（a）在**被捕获的一侧**显式设定编码，（b）给关键信息加 ASCII 兜底，（c）把人工规程写进产物。

### 3.3 方向 C（邻接）：Node 写文件 ⇒ PowerShell 读文件（**已正确，不改**）

- 跑批器落盘一律 UTF-8：`tools/run-gui-suites.cjs:1073`（summary，`'utf8'`）、`:899-902`（每套件日志，`'utf8'`）。
- 差分器 `tools/regress-diff.cjs:195/218/267` 也按 utf8 读 ⇒ **机器侧口径自洽**。
- 实测（E3）：PS5.1 `Get-Content` 默认编码读 node 写的 UTF-8 文件 ⇒ **乱码**；`Get-Content -Encoding UTF8` ⇒ **正确**。
- ⇒ 裁定：**方向 C 不改**（R3）。理由见 R3。

---

## 4. 复现证据（全部为真实命令，脚本仓外 ASCII-only）

探针与产物（仓外，事后清理）：

- `C:/Temp/ecclaw-verify/c19-stage1/probe.cjs`
- `C:/Temp/ecclaw-verify/c19-stage1/probe2.cjs`
- `C:/Temp/ecclaw-verify/c19-stage1/probe-output.txt`（完整转录）

### 4.1 E2：方向 B —— C17-7.3 乱码的确定性复现

```
## B. direction B: powershell captures node stdout
  ps status=0
--- B ps stdout bytes (what a CP936 console renders)
  len           : 78
  utf8          : "娓彛彖娈嬬暀锛氳皟璇曠鍙? 9238 浠嶲ISTENING 路 鎻?弱繘绋?=1234 路 宸查妗璇曞缃疆娆?=2"
  gbk           : "娓彛彖娈嬬暀锛氳皟璇曠鍙? 9238 浠嶲ISTENING 路 鎻?弱繘绋?=1234 路 宸查妗璇曞缃疆娆?=2"
  utf8_has_FFFD : false
```

Node stdout 本身是**合法 UTF-8**（见 §4.4 E4），PS 用 gb2312 解码后再编码 ⇒
**`端口残留` ⇒ `娓彛彖娈嬬暀`**、`已尝试处置轮次` ⇒ `宸查妗璇曞…`
⇒ 与 C17-7.3 记录的 `宸查娆呴悊锛…` **同型同源**（均为「GBK 壳包 UTF-8 汉字」）。

**加 `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)` 后（E2' / probe2 §B2）**：输出即正确中文。

### 4.2 E1：方向 A —— 仓内真实调用点确实毁字节

做法：把 `tools/start-sandbox-electron.ps1` **逐字复制**到临时目录（不动仓内文件），使其 `$root` 解析到一个
不存在的 electron.exe ⇒ 触发 L32 的中文 `throw`（真实错误路径，非伪造）。

```
## 1. E1 direction A: node captures powershell.exe Chinese throw (start-sandbox-electron.ps1)
  spawnSync status: 1 signal=null
--- E1 stdout raw bytes
  utf8          : ""
  gbk           : ""
--- E1 stderr raw bytes
  len           : 96
  utf8          : "找不到 electron.exe：F:\\...\\electron.exe（先 npm install）\r\n"
```

补充要点（关键，Stage 2 必须照此实现）：

- `spawnSync(..., {encoding:'buffer'})` ⇒ **stderr 是 GBK 字节**，`TextDecoder('gbk')` 解码得到
  **完全正确的中文** ⇒ 字节**可恢复**，只要不提前用 utf8 解码。
- `execFileSync(..., {encoding:'utf8'})` 抛错时 `err.stderr` 是**已被 utf8 解码并替换成 U+FFFD 的 String**
  ⇒ **原始字节不可恢复** ⇒ 现有 `launch-sandbox-instance.cjs` 的写法**必须换成 Buffer 捕获**。
- `execFileSync` 还把 stderr **继承**给父进程 ⇒ 控制台会同时看到「原始乱码」和（若修复后）「解码后的中文」
  ⇒ 修复时必须**只解码一次**、避免重复喷洒（R7 的「失败路径把解码后的 stderr 再输出一遍」）。

### 4.3 E3：方向 C —— `Get-Content` 默认 vs `-Encoding UTF8`

```
  DEFAULT=<乱码>  |UTF8=<正确中文>
```

⇒ 与 §3.3 一致：**落盘是 UTF-8，PS 默认读是 ANSI ⇒ 只在人工读日志时出错**，机器侧无影响。

### 4.4 E4：对照组 —— Node stdout 重定向到文件

```
--- E4 redirected file bytes
  utf8          : "港口残留：调试端口 9238 仍 LISTENING · 残留进程=1234 · 已尝试处置轮次=2"
  utf8_has_FFFD : false
```

⇒ **同一串字符在「落盘」路径完全正确**，只在「被 PS 捕获」路径出错
⇒ 证实：**问题在捕获边界，不在内容生成**。

### 4.5 E5：回退判据自测（Node 侧）

```
  ascii_in       : "killed: 1234,5678"
  utf8_cn_in     : "港口残留：调试端口 9238 仍 LISTENING · 残留进程=1234 · 已尝试处置轮次=2"
  gbk_bytes_in   : "港口残留"（GBK 字节 ⇒ 经回退正确解码）
  gbk_bytes_utf8 : "��;�B2���"（直接按 utf8 解 ⇒ 乱码，证明确需回退）
```

### 4.6 A：`.ps1` 侧修正试验（临时副本，仓内未动）

在 `$ErrorActionPreference = 'Stop'`（L18）之后插入**一行 ASCII**：

```powershell
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
```

实测：

```
  patched BOM=True lf=80 crlf=0        （原文件 BOM=True lf=79 crlf=0；字节 5145 -> 5206）
--- A stderr (OutputEncoding=UTF8)
  first bytes : e689bee4b88d            （= "找" 的 UTF-8 编码）
  utf8        : "找不到 electron.exe：F:\\...\\electron.exe（先 npm install）\r\n"
  utf8_FFFD=False has_BOM=False
```

要点：

- `UTF8Encoding::new($false)` ⇒ **不写 BOM**（用 `new()` 无参会带 BOM，会破坏首行解析与 `pid=` 正则），
  实测 `pid=12345` 的字节仍是 `7069643d3132` ⇒ **BOM 会打破正则**，这条必须写死。
- 插入必须是**字节级**（BOM 保留、CRLF 计数保持 0、纯 LF 不变）⇒ Stage 2 用字节级插入实现，插入后自检
  `BOM=True, crlf=0, bare_lf=80`。

---

## 5. 口径裁定（R1–R8，逐条写死）

### R1 · 方向 A 必须改为 Buffer 捕获

- 现状 `execFileSync(..., {encoding:'utf8'})` ⇒ 中文 stderr **字节不可恢复**。
- 裁定：改为 **Buffer 捕获**（`encoding:'buffer'` / `maxBuffer` 显式给足），再交给 §R4 的解码层。
- 影响面：`tools/lib/launch-sandbox-instance.cjs` 的 A5/A6 两处（`execFileSync` 家族）。
  **A7 保持不动**（该路径输出纯 ASCII，且改它会扩大风险面）。

### R2 · 方向 B 仓内零代码改动

- 仓内无 PS 捕获 Node 输出的调用点（§3.2）⇒ **不改任何仓内代码**。
- 处置写进产物正文，供人工执行：
  - 在需要读 Node 输出的 PS 会话里先设 `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`；
  - 读 Node 写的文件用 `Get-Content -Encoding UTF8`（或 PS 5.1 下 `[IO.File]::ReadAllText($p, [Text.UTF8Encoding]::new($false))`）；
  - 需要在 PS 里原样转发 Node 输出时用 `cmd /c` 或重定向到文件再 `Get-Content -Encoding UTF8`。

### R3 · 方向 C 不改（红线）

- 落盘已是 UTF-8、机器侧读法已是 utf8 ⇒ **改动只会制造风险**：
  给 summary 加 BOM 会污染差分器解析行首；改 summary 格式会破坏既有基线比对。
- 裁定：**不改 summary 格式、不加 BOM、不改 `tools/regress-diff.cjs`**。

### R4 · 单一真源解码层 `tools/lib/ps-decode.cjs`（新建）

导出 `decodePsOutput(buf)`，语义（顺序写死）：

1. `utf8 = new TextDecoder('utf-8', {fatal:false}).decode(buf)`；
2. **若 utf8 不含 U+FFFD ⇒ 直接返回 utf8**（ASCII 不变；合法 UTF-8 中文不被二次解码）；
3. `gbk = new TextDecoder('gbk', {fatal:false}).decode(buf)`；
4. **若 gbk 仍含 U+FFFD ⇒ 返回 utf8**（两者都坏时不制造二次伤害）；
5. 否则返回 gbk。

附加约束：

- **零新增依赖**：只用 Node 内置 `TextDecoder`；**不得**引入 `iconv-lite` 之类。
- **小 ICU 降级**：若 `TextDecoder('gbk')` 不可用（构造抛错）⇒ 降级为「纯 UTF-8 + 附带提示」，
  **绝不抛异常**（不能让解码失败盖掉真实错误）。
- **已知残余歧义**（写进产物，不假装没有）：若一段 GBK 字节恰好也是**合法 UTF-8**，则第 2 步不会产生 U+FFFD ⇒
  会按 UTF-8 解（可能解成别字）。这是「先 UTF-8 后 GBK」策略的固有代价；
  **根治办法是在源侧统一**（R5），本回退层只是兜底。

### R5 · `.ps1` 侧修正：**只改 `tools/start-sandbox-electron.ps1`**

- 在 L18 `$ErrorActionPreference = 'Stop'` 之后**插入一行 ASCII**：
  `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`
- **必须**用 `::new($false)`（不带 BOM），否则首行会被 BOM 污染、`pid=` 正则会失效。
- **`tools/stop-sandbox-electron.ps1` 不改**：其运行时输出全 ASCII（`killed: <ids>`），改了只是噪声。
- **字节级插入 + 自检**：改后必须满足 `BOM=True`、CRLF 计数 `0`、纯 LF（`bare_lf=80`）。
- 效果：PS 的中文输出变为**合法 UTF-8 字节** ⇒ Node 侧第 2 步即命中，**零歧义**。

### R6 · `!!` 端口残留告警行：**追加式 ASCII 镜像**（不改中文本体）

- 现状：`tools/run-gui-suites.cjs:350-357` `buildPortResidueWarning` 产出中文串，
  在 `:855` 由 `console.log` 打印。
- 裁定：**中文四项逐字保留**，**在行尾追加一段 ASCII 镜像**：

```
!! 端口残留：调试端口 9238 仍 LISTENING · 残留进程=1234 · 已尝试处置轮次=2 [ascii port=9238 still=LISTENING pids=1234 rounds=2]
```

- `still` 取值：`LISTENING` / `NOT_LISTENING`；`pids` 取值：pid 串（逗号分隔）/ `NONE`。
- **只改 `stdout` 那一行**；写进 `gui-summary.txt` 的 `entry` 字段**逐字不变**（summary 格式是差分器基线，红线）。
- 兼容性：既有自测 `tools/run-gui-suites-selftest.cjs:401-407` 断言
  `startsWith('!!')` / `includes(port)` / `/LISTENING/` / `/111,222/` / 含 `2` ⇒ **追加式改动后全部仍然成立**
  ⇒ 既有断言无需改（但 Stage 2 仍**新增**几条针对 ASCII 镜像的断言，只增不改）。

### R7 · Stage 2 写集（5 个文件，逐条写死）

| # | 文件 | 动作 | 约束 |
|---|---|---|---|
| 1 | `tools/lib/ps-decode.cjs` | **新**：导出 `decodePsOutput(buf)`（R4） | 零新依赖；小 ICU 降级不抛；纯函数便于自测 |
| 2 | `tools/run-gui-suites.cjs` | 改：R1 的字节捕获 + R4 解码；`!!` 行按 R6 追加 ASCII 镜像；**失败路径**把解码后的 stderr **再输出一次**到 `process.stderr` 并**前置**到异常消息（使崩溃横幅 `跑批器崩溃：…` 里是正确中文） | 退出码语义不变（0/1/2/3）；summary 格式不变；既有断言不改 |
| 3 | `tools/lib/launch-sandbox-instance.cjs` | 改：A5/A6 两处改 Buffer 捕获 + `decodePsOutput`；**A7 不动** | 异常类型与消息结构保持（`'沙箱实例未回报 pid：'+out` 的**常量部分逐字保留**） |
| 4 | `tools/run-gui-suites-selftest.cjs` | **只增不改**：新增解码层用例（N1 ASCII / N2 合法 UTF-8 中文 / N3 GBK 回退 / N4 双坏 / N5 混合）+ ASCII 镜像断言 | **不启 Electron、不起真夹具**；既有 110 条断言逐字保留 |
| 5 | `tools/start-sandbox-electron.ps1` | 改：**插入 1 行 ASCII**（R5） | 字节级插入；BOM 保留；CRLF=0；纯 LF |

**禁改（逐条）**：`electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/regress-diff*.cjs`、
`tools/fixtures/**`、`tools/fixture-guard.cjs`、`docs/relay/*.ps1`、`package.json`、
`tools/stop-sandbox-electron.ps1`、`docs/AGENT-RELAY.md`、`docs/RELAY-ADAPTATION.md`。

**若实施中必须改产品码或套件 ⇒ 立即 `blocked` 回人工。**

### R8 · Stage 3 抽样口径

- **N = 3**（REAL 族），其中 **≥1** 来自 8898 依赖清单（12 套：`poll-subscribe-e2e`、`phase95-e2e`、
  `phase3r-e2e`、`event-replay-e2e`、`export-guard-e2e`、`event-summary-e2e`、`phase3p-e2e`、
  `phase3o-e2e`、`sse-e2e`、`phase3t-e2e`、`phase105-e2e`、`phase106-e2e`）。
- 建议组合：`phase95-e2e` + `phase124-gui-e2e` + 一套 8898 依赖套件（`phase95-e2e` 本身即 8898 族，
  故可取 `phase95-e2e` / `phase124-gui-e2e` / `poll-subscribe-e2e`）。
- 沙箱纪律（沿用 C18 口径）：`ECCLAW_SANDBOX=1`、独立虚拟桌面、**不与他人抢前台**、
  **不得起第二个实例**、**9223 零触碰**、探测用 **TCP connect**（**禁 `cdpAlive`** —— 陈旧实例同样应答）。
- **先跑自测再跑夹具**：`node tools/run-gui-suites-selftest.cjs` 必须先绿，再起夹具。
- 收尾核验：9238 无残留进程。

---

## 6. 风险与未做

### 6.1 风险登记

| # | 风险 | 缓解 |
|---|---|---|
| K1 | **控制台代码页是环境态，仓内无法 `chcp`**（进程级代码页由宿主决定） | R6 的 ASCII 镜像是最终兜底：任何代码页下端口号/是否 LISTENING/pid/轮次四项可读 |
| K2 | `execFileSync` 的 stderr **双重路径**（继承 + 捕获） | 修复后**只解码一次**；失败路径显式再输出解码后的文本，否则错误会「静默消失」 |
| K3 | `.ps1` 改动的 **BOM/LF 回归**（PS5.1 无 BOM 会按 GBK 读、吞 LF ⇒ 端口漂，见历史 phase92 教训） | 字节级插入 + 改后自检 `BOM=True / crlf=0 / bare_lf=80`，并与 HEAD 逐字节比对 diff |
| K4 | 回退层的**残余歧义**（合法 UTF-8 的 GBK 字节） | R5 在源侧统一，歧义只剩「外部脚本」这一处残余，R6 ASCII 镜像兜底 |
| K5 | 小 ICU 环境下 `TextDecoder('gbk')` 不可用 | R4 降级为纯 UTF-8，不抛异常 |
| K6 | 套件/其他工具里的 PS 捕获点不在本链写集内 | 本链不改；列为**下一链候选**（§7） |

### 6.2 本阶段未做

- **未做**：Stage 2/3 的任何代码改动（本阶段工具链零改动，已用 `git status` + 自测确认）。
- **未做**：受控 A/B 实测（属 Stage 3）。
- **未做**：全量 L1（本链不改产品码 ⇒ 基线维持 3263 PASS / 8 FAIL / 5 SKIP · 107 套）。
- **未做**：任何 git 写操作（commit / push 属人工验收点）。

---

## 7. 交给 Stage 2（实施）

1. 按 R7 的 5 个文件实施；R1–R6 逐条落地，**不做二次设计**。
2. 顺序：先写 `tools/lib/ps-decode.cjs`（纯函数，先自测）→ 改 `launch-sandbox-instance.cjs`（方向 A）
   → 改 `run-gui-suites.cjs`（方向 A 家族 + `!!` ASCII 镜像 + 崩溃横幅）→ 改 `.ps1`（R5）→ 补自测。
3. 自测：`node tools/run-gui-suites-selftest.cjs`（既有 110 + 新增，**全绿**）+
   `node tools/regress-diff-selftest.cjs`（仍 72/72）。
4. `.ps1` 改后自检：`BOM=True`、`crlf=0`、`bare_lf=80`、`git diff --numstat` 只显示 1 行新增。
5. `pnpm typecheck` / `pnpm build` 实测通过；MCP 工具恒 **27**；产品码与套件零改动。

## 8. 交给 Stage 3（实测对拍）

1. **正例**：故意触发一次 `start-sandbox-electron.ps1` 的中文错误路径（临时副本，**不得改仓内脚本语义**）
   ⇒ 断言捕获到的 stderr 是**正确中文**（不是 U+FFFD），且崩溃横幅里中文可读。
2. **乱码负例**：用**故意不改 `[Console]::OutputEncoding`** 的临时副本跑一次 ⇒ 回退层必须仍能解出正确中文
   （GBK 字节 → gbk 回退）⇒ 证明「源侧统一」与「捕获侧回退」**双保险各自成立**。
3. **ASCII 镜像断言**：`!!` 行必须同时含中文四项与 `[ascii port=… still=… pids=… rounds=…]`。
4. **回归抽样**：按 R8 跑 3 套 REAL 族；`gui-summary.txt` 的**格式与基线逐字同形**（差分器可解析）。
5. **基线比对**：抽样结果与 L1 基线（3263/8/5）比对，**新增红必须归因**（本链不改产品码 ⇒ 原则上不应新增红）。
6. 收尾核验：9238 无残留；临时副本与探针脚本清理干净。

---

## 9. 下一链候选（本链不做，留档）

- 仓内**其他** PS→Node 捕获点普查（`tools/lib/**` 之外的文件、CI/构建脚本）。
- 套件侧（`tools/suites/**`）若存在 PS 捕获点，统一改走 `tools/lib/ps-decode.cjs`（本链写集禁止改套件）。
- `tools/regress-diff.cjs` 与 summary 的编码口径加固（当前已自洽，仅登记）。
- 「跑批日志」落盘统一（每套件日志的编码/换行规范）——若出现混编现象再立项。

---

## 10. 越界核对（本环写集）

- **仓内改动（全部在 `docs/relay/`）**：`docs/relay/stage-1-inventory.md`（本产物，**覆盖 C18 同名产物**）、
  `docs/relay/stage-1-c18-inventory.md`（C18 同名产物**复制**归档，**未删除**）、台账 patch 文件。
- **仓外**：`C:/Temp/ecclaw-verify/c19-stage1/`（`probe.cjs`、`probe2.cjs`、`probe-output.txt`、
  `e1/`、`a/`、`print-cn.js`、`summary-cn.txt`、`redirect-cn.txt`）。
- **零编辑**：`tools/**`（只读 + 执行）、`tools/suites/**`、`electron/**`、`src/**`、`resources/**`、
  `docs/relay/*.ps1`、`package.json`。
- **零 git 写操作**（commit / push 属人工验收点）。
- **零端口副作用**：本阶段只跑了 PowerShell/Node 子进程，未起 Electron、未起夹具、
  **9223 / 9231 / 9238 / 9239 / 8897 / 8898 全程零触碰**。

---

## 11. 自审表（Stage 1 验收逐条自查）

| 计划文档 Stage 1 验收项 | 结论 | 证据 |
|---|---|---|
| 编码边界普查（PS→Node / Node→PS 两条） | ✅ | §3.1 / §3.2（含邻接方向 C，§3.3） |
| 乱码复现（确定性、真实命令） | ✅ | §4.1（方向 B，产出 `娓彛彖娈嬬暀`）/ §4.2（方向 A，GBK 字节 + utf8 解码毁字节） |
| 回退判据（先 UTF-8 后 GBK） | ✅ | §4.5 E5 实测 + R4 写死 + K4 残余歧义登记 |
| 工具链零改动 | ✅ | §10；`git status` 仅 `docs/` 变化；自测 110/0 绿 |
| 交给 Stage 2 的写集与约束明确 | ✅ | R7（5 文件 + 禁改清单） |
| Stage 3 抽样口径明确 | ✅ | R8（N=3、8898 依赖、沙箱纪律、收尾核验） |
| 产品码与套件零改动 | ✅ | R7 禁改清单 + §10 |

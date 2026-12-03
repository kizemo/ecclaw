# C19 · Stage 4 产物（收尾与交接：全链核验 + R2 人工规程 + 双保险口径 + 台账终态）

- 链：`relay-chain-20261203-095429` · 标签 `[1203-0954]`
- 环：`relay-04of04`（**末环**，无 relay-05of04）· session `e214447f-e1a7-46e2-bd25-a8f4b6e2be6f`
- 计划文档：`docs/plan-relay-next16.md`（本链目标真源）
- 上游：`docs/relay/stage-1-inventory.md`（裁定 R1–R8）· `docs/relay/stage-2-inventory.md`（实施）· `docs/relay/stage-3-inventory.md`（实测）
- 同名归档：C18 的 `docs/relay/stage-4-inventory.md` 已**先复制**为 `docs/relay/stage-4-c18-inventory.md`（**复制，未删原件**，与 stage 1/2/3 处理 C18 同名产物同惯例）
- 本环性质：**只写文档 + 只读执行工具链**；`tools/**` **零编辑**；零 git 写操作；**不起下一环**（末环）

---

## 0. 一句话结论

**C19 目标全部闭合**：跑批器对 `powershell.exe` 输出的捕获已统一为「Buffer 捕获 ⇒ 先 UTF-8 ⇒ 见 U+FFFD 再 GBK 重解」的单一真源解码层（`tools/lib/ps-decode.cjs`，零新增依赖），被捕获的 `tools/start-sandbox-electron.ps1` 已以字节级单行插入把**源侧**输出编码钉死为 UTF-8（`[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`，BOM 保留、CRLF=0），`!!` 端口残留告警行保留中文四项并追加 ASCII 镜像 ⇒ **任何代码页下关键信息（端口号 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次）都可读**。收尾实测：自测 **142/0** + 差分器自测 **72/0**；红线复核 `electron/**`、`src/**`、`resources/**`、`tools/suites/**` **零改动**；9223/9231/9238/9239/8897/8898 **全空**、残留 electron **0**。台账经闸门置 `status=done`、`current_stage` → 5（> `max_stages` 4 = 完成信号，非故障）、`next_session_id` 清空。

---

## 1. 本环写集核对（严格等于本环声明写集）

本环**写入/新增**的仓内文件：

| 文件 | 性质 |
|---|---|
| `docs/relay/stage-4-inventory.md` | 本环 C19 产物（本文件，**覆盖 C18 同名产物**） |
| `docs/relay/stage-4-c18-inventory.md` | C18 同名产物**归档副本**（`cp`，未删原件） |
| `docs/relay/c19-stage4-append.json` | 台账 patch（append_stage） |
| `docs/relay/c19-stage4-done.json` | 台账 patch（stage_done + 终态） |
| `docs/relay/ledger-archived-2026-12-03-phase164c19chain.json` | **归档副本**（copy，**不 move** 活台账） |
| `docs/plan-relay-next17.md` | 下一批候选计划（**只写文档，不起链**） |
| `docs/relay.json` | **仅经闸门**回写（`stage_done` / `bump_current_stage` / `set_status=done` / `next_session_id=""`） |

仓外临时产物：`C:/Temp/ecclaw-verify/c19-stage4/closeout-check.cjs`（本环红线/不变量核验脚本，只读仓内文件）。

**明确未触碰**：`electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/regress-diff*.cjs`、`tools/fixtures/**`、`tools/fixture-guard.cjs`、`docs/relay/*.ps1`、`package.json`、**一切 `tools/*.cjs` 实现文件**（C19 实现已冻结且全绿）。
**零 git 写操作**（commit / push / tag / stash / checkout 属人工验收点，本环未执行）。

---

## 2. 全链核验：C19 目标逐条对照 `docs/plan-relay-next16.md`

### 2.1 目标句七个子句

| # | 目标子句 | 判定 | 落点与证据 |
|---|---|---|---|
| 1 | 两条边界（PS⇒Node 捕获 / Node⇒PS 捕获）编码口径统一到 UTF-8 | ✅ | 方向 A 已在仓内收敛（stage 1 §3.1 → stage 2 §1.2/§1.3 → stage 3 §2）；方向 B 仓内**无调用点** ⇒ 零代码改动 + 人工规程（本文件 §5） |
| 2 | 跑批器捕获 `powershell.exe` 输出按「先 UTF-8、失败再 GBK」回退，**零新增依赖** | ✅ | `tools/lib/ps-decode.cjs`（stage 2 §1.1）；stage 4 复核 `external_requires=(none)`、`requires=(none)`（只用 Node 内置 `TextDecoder`） |
| 3 | 必要时在被捕获的 `.ps1` 侧显式设 `[Console]::OutputEncoding = UTF8` | ✅ | `tools/start-sandbox-electron.ps1` 字节级插入 1 行 ASCII（stage 2 §1.4）；stage 4 复核 `bytes=5206 BOM=true crlf=0 bare_lf=80`、含该行、用 `::new($false)`（不写 BOM） |
| 4 | 对 `!!` 告警行给出 ASCII 兜底（或明确裁定不改） | ✅ | 裁定 = **追加式**（R6）：中文四项逐字保留 + 行尾 `[ascii port=… still=… pids=… rounds=…]`（stage 2 §1.3）；stage 3 §4 纯函数校验通过 |
| 5 | 任何代码页下关键信息（端口号 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次）可读 | ✅ | R6 的 ASCII 镜像携带全部四项；方向 C（PS 默认读）虽仍乱码（R3），关键事实以 ASCII 仍可读（stage 3 §3 + §4） |
| 6 | 配套自测 + 正负例实测后收尾 | ✅ | 自测 T18 组 32 条（stage 2 §1.5）；正负例对拍 + 幂等 + 方向 C 负例（stage 3 §2/§3）；stage 4 本环再跑双自测复核（§6） |
| 7 | 产品码与套件零改动 | ✅ | 三环 `git status --porcelain -uall` 逐次核对；stage 4 本环复核见 §6.2（四个禁改目录**零条目**） |

### 2.2 计划文档 Stage 4 验收项对照

| 计划文档 Stage 4 验收项 | 判定 | 落点 |
|---|---|---|
| 全链核验 C19 目标（逐条对照计划文档） | ✅ | 本文件 §2.1 / §3 |
| R2 人工规程（方向 B：PS 捕获 Node 输出）成文 | ✅ | 本文件 §5 |
| 「源侧 UTF-8 + 捕获侧 GBK 回退」双保险口径成文 | ✅ | 本文件 §4 |
| R1–R8 裁定台账（每条在哪一环闭合） | ✅ | 本文件 §3 |
| 三环证据索引 | ✅ | 本文件 §7 |
| 诚实记录「未做清单」 | ✅ | 本文件 §8 |
| 门禁复核（自测双绿 + 红线零改动） | ✅ | 本文件 §6 |
| 端口收尾核验（9223/9231/9238/9239 空、夹具端口状态留档） | ✅ | 本文件 §6.3 |
| 台账经闸门置 `status=done`（`stage_done` 与 `set_status=done` 同一笔） | ✅ | 本文件 §9.1（两笔 patch：append_stage 先行，stage_done + 终态同笔） |
| 台账归档副本（**复制**，活台账留给人 move） | ✅ | 本文件 §9.2 |
| 下一链候选计划 `docs/plan-relay-next17.md`（**只写文档，不起链**） | ✅ | `docs/plan-relay-next17.md` |
| 未执行的 git 写留给人工验收点 | ✅ | 本文件 §9.4 |
| C18 同名产物先归档再覆盖（复制，不删原件） | ✅ | §1 表第 2 行 + `cp` 命令留痕 |
| 链锁释放 | ✅ | 本文件 §9.3 |
| **`README.md` 新阶段小节 §5.169 + §8 当前状态** | ⚠ **未做（写集外）** | 见 §8 第 4 条：计划文档要求，但本环 link 声明写集**未含** `README.md` / `task.md` / 仓根 handoff ⇒ 本环**严格不越写集**，三项留给人工或下一链 |
| **`task.md` 第一百六十四阶段** | ⚠ **未做（写集外）** | 同上 |
| **仓根终版 handoff（不提交）** | ⚠ **未做（写集外）** | 同上 |
| 全量 L1 | **不跑**（有据） | 零产品码/零套件改动 ⇒ **L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（107 套 · C13 run191）** |

---

## 3. R1–R8 裁定台账（每条在哪一环闭合）

| 裁定 | 内容摘要 | 裁定于 | 实施于 | 实测/闭合于 | 状态 |
|---|---|---|---|---|---|
| **R1** | 方向 A 必须改 **Buffer 捕获**（`encoding:'utf8'` 会把 PS5.1 的 GBK 中文 stderr 提前解码成 U+FFFD，**字节不可恢复**） | stage 1 §R1 | stage 2 §1.2（A5/A6）、§1.3（跑批器四处） | stage 3 §2（A1/A2 真实字节）+ stage 4 §6.2（源码级断言仍在） | ✅ 闭合 |
| **R2** | 方向 B（PS 捕获 Node 输出）**仓内零代码改动**；改为「人工规程 + ASCII 兜底」 | stage 1 §3.2（全仓 grep 零命中）、§R2 | stage 2（未新增任何该方向代码） | **本文件 §5 规程成文** = R2 的最后一块拼图 | ✅ 闭合（规程见本文件 §5） |
| **R3** | 方向 C（PS 读 Node 产物）**不改**（summary 不加 BOM、不改格式、不动差分器） | stage 1 §3.3、§R3 | stage 2（未触碰写入路径） | stage 3 §3 负例复现（默认读乱码 / `-Encoding UTF8` 正确） | ✅ 闭合（**问题仍在，改动裁定为「不改」**） |
| **R4** | 单一真源 `tools/lib/ps-decode.cjs`：`utf8` → 若含 U+FFFD 则 `gbk` 重解 → gbk 仍坏则退回 utf8；小 ICU 降级 `gb18030`；**永不抛**；**零新增依赖** | stage 1 §R4 | stage 2 §1.1 | stage 3 §2.4（A2 的 GBK 字节被回退解出正确中文）+ stage 4 §6.1（`external_requires=(none)`） | ✅ 闭合 |
| **R5** | 只改 `tools/start-sandbox-electron.ps1`，L18 后**字节级插入 1 行 ASCII** `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`；**必须保 BOM / 纯 LF**；`stop-sandbox-electron.ps1` 不改 | stage 1 §R5 | stage 2 §1.4（BEFORE 5145 → AFTER 5206，CRLF=0 不变） | stage 3 §2.3（A1 stderr 首字节 `e6 89 be e4 b8 8d` = UTF-8）+ stage 4 §6.1（字节级复核 PASS） | ✅ 闭合 |
| **R6** | `!!` 端口残留告警行：**中文四项逐字保留** + 行尾**追加** ASCII 镜像 `[ascii port=… still=LISTENING\|NOT_LISTENING pids=…\|NONE rounds=…]`；**summary `entry` 逐字不变**（差分器基线红线） | stage 1 §R6 | stage 2 §1.3 | stage 3 §4（纯函数校验：stdout 含镜像、entry 不含镜像）+ stage 4 §6.2（源码级断言仍在） | ✅ 闭合 |
| **R7** | Stage 2 写集 = **5 个文件**（`ps-decode.cjs` 新建 / `run-gui-suites.cjs` / `launch-sandbox-instance.cjs` / `run-gui-suites-selftest.cjs` 只增不改 / `start-sandbox-electron.ps1` 1 行）+ 禁改清单 | stage 1 §R7 | stage 2 §1（逐文件） | stage 4 §6.2（`git diff --numstat -- tools` = 4 改 1 新，**无越界文件**） | ✅ 闭合 |
| **R8** | Stage 3 抽样 **N=3 REAL**，含 **≥1 套 8898 依赖**；先跑自测再补夹具；9223 零触碰；端口占用判定用 TCP connect（禁 `cdpAlive`） | stage 1 §R8 | — | stage 3 §6（`phase95` + `phase124-gui` + `poll-subscribe`，4 条套件记录；8898 夹具由 preflight 自动起，世代清单落盘） | ✅ 闭合（deferred 于 stage 2，已在 stage 3 执行） |

**口径演进留档（两处，勿误读为缺陷）**：

1. **stage 2 探针的判定条件自身有缺陷**：第一版把「A1 旧捕获**必须**乱码」写成通过条件 ⇒ 进程 exit 3。按 R5 的设计意图（A1 源侧已是 UTF-8），**A1 旧捕获不乱码恰恰证明 R5 生效**。stage 3 以修正口径复测（负例只取 A2）。
2. **A2 的构造纪律**：必须**复制仓内 `.ps1` 再删那一行**（BOM 随复制保留），**绝不手工拼 BOM** —— PS5.1 读无 BOM 的 UTF-8 `.ps1` 会按 GBK 读、吞 LF、读坏首行中文注释（phase92 端口漂同根因）。

---

## 4. 本链的编码口径（成文）：**源侧 UTF-8 + 捕获侧 GBK 回退兜底**（双保险）

> 这是 C19 留下的**长期口径**，写在这里供下一链与人工直接引用。

### 4.1 两层保险的分工

| 层 | 位置 | 做什么 | 覆盖谁 |
|---|---|---|---|
| **源侧（写字节的一侧）** | `tools/start-sandbox-electron.ps1` 第 19 行<br>`[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)` | 让 PS 写出的中文**本身就是合法 UTF-8 字节** | **仓内**被本链启动器拉起的 `powershell.exe` |
| **捕获侧（读字节的一侧）** | `tools/lib/ps-decode.cjs` → `decodePsOutput(buf)` / `decodePsStderr(err)` | 先 UTF-8；**含 U+FFFD 才**按 GBK 重解；GBK 也坏 ⇒ 退回 UTF-8；小 ICU ⇒ 降级 `gb18030`；**永不抛** | **任何** PS 子进程输出（仓内 + 外部 + 历史脚本） |

### 4.2 为什么两层都要（不是冗余）

- 只做**捕获侧**：外部/历史 `.ps1` 仍是 GBK，靠回退兜底，但**残余歧义**存在（§4.4）。
- 只做**源侧**：只能覆盖仓内这一个脚本；任何别的 PS 输出（别的脚本、别的机器上的脚本）继续乱码。
- **两层都在**：仓内路径**零歧义**（源侧就是 UTF-8，捕获侧第 2 步直接命中）；仓外路径**有兜底**（GBK 回退）。

### 4.3 判据（逐字写死，禁止启发式猜测）

```
1) 若输入是 string          ⇒ 原样返回（不二次解码）
2) utf8 = TextDecoder('utf-8').decode(buf)
3) 若 utf8 不含 U+FFFD        ⇒ 返回 utf8        // 纯 ASCII 与合法 UTF-8 中文都走这里
4) gbk  = TextDecoder('gbk').decode(buf)
5) 若 gbk 仍含 U+FFFD        ⇒ 返回 utf8        // 双坏不制造二次伤害
6) 否则                      ⇒ 返回 gbk
7) TextDecoder('gbk') 不可用 ⇒ 降级 'gb18030'；再不可用 ⇒ 纯 UTF-8
```

### 4.4 残余歧义（不假装没有）

一段 **GBK 字节恰好也是合法 UTF-8** 时，第 3 步不会产生 U+FFFD ⇒ 会按 UTF-8 解（可能解成别字）。
这是「先 UTF-8 后 GBK」策略的**固有代价**。根治手段是**源侧统一**（R5，已在本仓落地）；回退层只是**兜底**。
⇒ 因此 §5 的 R6 ASCII 镜像（端口号 / 是否 LISTENING / pid / 轮次）**不是装饰**，它是**最后一道可读性保险**。

### 4.5 改 `.ps1` 的铁律（再次留档，勿再踩 phase92）

- **必须保 BOM**：PS5.1 读**无 BOM** 的 UTF-8 `.ps1` 会按 GBK 读 ⇒ 吞 LF、读坏中文注释 ⇒ 端口漂 / 多实例假红。
- **必须纯 LF**（CRLF 计数 0）；改动用**字节级插入**，改后自检 `BOM=true / crlf=0 / bare_lf=80`。
- **必须用 `::new($false)`**：带 BOM 的写法会污染首行并让 `pid=` 正则失效。

---

## 5. R2 人工规程：**PowerShell 捕获 Node 输出时人该怎么做**（方向 B）

> 背景：方向 B（PS 侧捕获 Node 的 stdout）**仓内零调用点**（stage 1 §3.2 全仓 grep 零命中）⇒
> **仓内没有任何代码能消灭这条边界上的乱码**。C17-7.3 的 `宸查娆呴悊锛…` 正是这条边界上的产物。
> 下面这条规程是 **R2 裁定的落地形态**，人工在 PS 里跑 Node / 跑批脚本 / 转取日志时**照此执行**即可。

### 5.1 判症状（先分清「内容坏了」还是「解码口径错了」）

| 现象 | 结论 |
|---|---|
| 输出里出现 `�`（U+FFFD）或 `宸查娆呴悊` 这类 | **解码口径错了**，不是内容坏了 |
| 同一段内容**重定向落盘**后用 UTF-8 读是**对的** | 证明「落盘正确、捕获出错」⇒ 就是这条边界 |
| 落盘文件本身也是乱的 | 才是内容生成侧的问题（不在 C19 范围） |

### 5.2 规程（按场景取用）

1. **读 Node 写的文件**（`gui-summary.txt` / `gui-*.log` / `gui-run-scope.json` …）——**必须显式指定 UTF-8**：
   ```powershell
   Get-Content -Raw -Encoding UTF8 .\gui-summary.txt
   # 或（PS5.1 更稳妥，不受 PS7 -Encoding utf8NoBOM 差异影响）：
   [IO.File]::ReadAllText($p, [Text.UTF8Encoding]::new($false))
   ```
   ⚠ **禁止**用默认 `Get-Content`、**禁止**用 `type` / `more` 读 UTF-8 中文文件（它们按 ANSI/GBK 读 ⇒ 乱码）。
2. **在 PS 会话里跑 Node / 跑批脚本** —— 先把控制台输出编码设成 UTF-8：
   ```powershell
   [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
   node tools/run-gui-suites.cjs phase95
   ```
   ⚠ PS5.1 的 `$OutputEncoding` 默认为 **us-ascii**，它管的是「PS ⇒ 外部命令的管道输入」，
   与「PS ⇒ 控制台」是**两件事**：需要哪个设哪个，别只设一个。
   ⚠ `chcp 65001` 只改**控制台代码页**，且对**之后新起**的子进程才生效；它也**救不了**「PS 读 UTF-8 文件」那条路径。
3. **需要在 PS 里原样转发 Node 输出**（管道给别的工具 / 存盘再看）——**绕开管道**：
   ```powershell
   cmd /c "node tools/run-gui-suites.cjs phase95 > out.txt"
   Get-Content -Raw -Encoding UTF8 .\out.txt
   ```
   （先落到字节流、再按 UTF-8 读，绕开 PS 的 ANSI 解码。）
4. **PS 5.1 与 PS 7 的差别**：乱码主要出现在 **Windows PowerShell 5.1**（默认控制台编码 gb2312、`Get-Content` 默认 ANSI）；
   `pwsh`（PS 7）默认控制台与文件默认编码均为 UTF-8 ⇒ **在 `pwsh` 里通常看不到本问题**。若在 `pwsh` 里仍乱码，先确认读文件时有没有漏 `-Encoding UTF8`。

### 5.3 一句话版

> **要读就用 `-Encoding UTF8`；要跑就先设 `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`；要转发就先落盘再按 UTF-8 读。**
> 看到 `�` 或 `宸查` 就是解码口径错了，不是内容坏了。

---

## 6. 收尾复核实测（本环亲自跑，非引用上游）

### 6.1 门禁双自测

| 命令 | 结果 |
|---|---|
| `node tools/run-gui-suites-selftest.cjs` | **PASS 142 / FAIL 0**（基线 110 + T18 组 32 条全绿） |
| `node tools/regress-diff-selftest.cjs` | **PASS 72 / FAIL 0**（逐字不变） |

⇒ MCP 工具数恒 **27**（产品码零改动的直接结果）。

### 6.2 C19 红线复核（`git status --porcelain -uall` + `git diff --numstat`）

```
changed_under_electron/   = (none)
changed_under_src/        = (none)
changed_under_resources/  = (none)
changed_under_tools/suites/ = (none)
legacy_untracked_kept     = 5/5      # electron/shared/{types,clear-data}.js, src/logo_ec.psd,
                                        # resources/mcp/canvas-server.mjs, launch-ecclaw.vbs（历史遗留，不提交也不删）
total_status_lines        = 25

git diff --numstat -- tools
  43   7  tools/lib/launch-sandbox-instance.cjs
 118   0  tools/run-gui-suites-selftest.cjs      # 只增不改：既有 110 条逐字保留
  65  12  tools/run-gui-suites.cjs
   1   0  tools/start-sandbox-electron.ps1       # 恰好 1 行新增 = R5 的那一行 ASCII
（新增未跟踪）tools/lib/ps-decode.cjs
```

⇒ **产品码与套件零改动成立**；`tools/**` 的改动**恰好落在 R7 声明的 5 个文件内**，`.ps1` 是 **1 增 0 删**（字节级单行插入）。

### 6.3 R5 / R4 不变量复核（本环现跑，脚本 `C:/Temp/ecclaw-verify/c19-stage4/closeout-check.cjs`）

```
== R5 .ps1 invariants (tools/start-sandbox-electron.ps1) ==
bytes=5206 BOM=true crlf=0 bare_lf=80
has_output_encoding_line=true uses_new_false(no BOM writer)=true
R5_VERDICT=PASS

== R4 decode layer (tools/lib/ps-decode.cjs) ==
bytes=4311 requires=(none)  external_requires=(none)
has_decodePsOutput=true has_decodePsStderr=true
R4_VERDICT=PASS
```

### 6.4 端口与进程收尾核验（本环现跑，`Get-NetTCPConnection -State Listen` + `Get-Process electron`）

| 端口 | 状态 |
|---|---|
| **9223**（用户自己的实例，全程零触碰） | **EMPTY** |
| **9231** | **EMPTY** |
| **9238**（调试端口） | **EMPTY** |
| **9239** | **EMPTY** |
| **8897**（夹具） | **EMPTY** |
| **8898**（夹具） | **EMPTY**（见 §8 第 9 条：这是**当前态**，非泄漏） |

残留 `electron.exe`：**0 个**。

**夹具端口沿革（如实留档）**：stage 3 收尾时 8898 夹具按 **C18 口径默认留在位**（`pid=272312`）；
本环按计划先跑自测，而跑批器自测的 **T17 ④ 会主动杀掉在位的 8898 夹具**（C18 §8.2 已登记的「自测与在位夹具的秩序」问题）⇒ 现在 8898 为空。
按本环要求「记录夹具端口现状」，**如实记录为 EMPTY**，不重启、不隐藏。

### 6.5 附带观察（不是缺陷，登记备查）

Git 在 `git diff` 时提示 4 个 `tools/` 文件「LF will be replaced by CRLF the next time Git touches it」——
这是仓内 `core.autocrlf` 的**既有**归一化现象（与 C19 无关，C18 之前即存在）。
**PS5.1 依赖的是工作副本的字节**，已实测 `.ps1` 工作副本 `crlf=0 / bare_lf=80 / BOM=true` ⇒ 不受影响。
⇒ 「`.ps1` 固定 LF（`.gitattributes`）」已登记为下一链候选（见 `docs/plan-relay-next17.md` 候选 ⑫，**需人工批准写集**）。

---

## 7. 三环证据索引

### 7.1 仓内产物

| 路径 | 内容 |
|---|---|
| `docs/relay/stage-1-inventory.md` | Stage 1 取证与裁定（R1–R8 逐条写死、E1–E5 复现证据、风险登记 K1–K6） |
| `docs/relay/stage-2-inventory.md` | Stage 2 实施（5 文件逐条、正负例探针、BOM/LF 实测） |
| `docs/relay/stage-3-inventory.md` | Stage 3 实测对拍（修正口径、A1/A2、幂等、方向 C 负例、R6 校验、N=3 抽样、差分器输出） |
| `docs/relay/stage-4-inventory.md` | **本文件**（全链核验 + R2 规程 + 双保险口径 + 台账终态） |
| `docs/relay/stage-{1,2,3,4}-c18-inventory.md` | C18 同名产物的**归档副本**（复制，原件未删） |
| `docs/relay/c19-stage{1,2,3,4}-*.json` | 四环台账 patch 文件（走闸门，ASCII JSON） |
| `docs/relay/ledger-archived-2026-12-03-phase164c19chain.json` | **终态台账归档副本**（copy） |
| `docs/plan-relay-next16.md` | 本链计划文档（目标真源） |
| `docs/plan-relay-next17.md` | 下一批候选计划（**未起链**） |

### 7.2 仓外临时证据（`C:/Temp/ecclaw-verify/`）

| 路径 | 内容 |
|---|---|
| `c19-stage1/probe.cjs` · `probe2.cjs` · `probe-output.txt` | Stage 1 编码边界普查与乱码复现（E1–E5） |
| `c19-stage1/e1/` · `a/` · `summary-cn.txt` · `redirect-cn.txt` | Stage 1 临时副本与对照产物 |
| `c19-stage2/patch-ps1.cjs` | `.ps1` 字节级单行插入器（BEFORE/AFTER 逐字校验） |
| `c19-stage2/probe-a.cjs` · `e1/` | Stage 2 正负例冒烟探针 |
| `c19-stage3/probe.cjs` · `probe-output.txt` | Stage 3 正负例对拍探针（修正口径，ALL PROBES PASS，6 组） |
| `c19-stage3/a1/` · `a2/` | 由仓内 `.ps1` 派生的两份临时副本（BOM 保留） |
| `c19-stage3/real3-log/gui-summary.txt` · `gui-*.log` · `gui-run-scope.json` · `fixture-generation.json` | Stage 3 的 4 套件抽样日志与夹具世代清单 |
| `c19-stage3/regress-diff.json` | 差分器输出（added 0 / healed 1 / lost 0 / missingPlanned 0） |
| `c13-stage3-logs/gui-summary.txt` · `gui-poll-subscribe-e2e.log` | L1 全量基线（对照）与既存红点原文（归因用） |
| `c19-stage4/closeout-check.cjs` | **本环**红线/不变量核验脚本（只读） |

### 7.3 关键数字速查

| 口径 | 值 |
|---|---|
| 跑批器自测 | **142 / 0**（基线 110 + 新增 32） |
| 差分器自测 | **72 / 0**（逐字不变） |
| L1 全量基线 | **3263 PASS / 8 FAIL / 5 SKIP（107 套 · C13 run191）** —— 本链零产品码改动 ⇒ **基线未变** |
| Stage 3 定向抽样 | 4 条套件记录：**636 PASS / 2 FAIL / 2 SKIP**；ZERO=0 · 缺段=0 · 豁免=0 |
| 差分器结论 | `added=0` · `mustRecheck=0` · `healed=1` · `lost=0` · `missingPlanned=0`（103 项 `missing` 全在定向范围外） |
| MCP 工具数 | **27**（不变） |
| 新增依赖 | **0**（只用 Node 内置 `TextDecoder`） |

---

## 8. 诚实清单：本链**未做**的事（逐条，不藏）

1. **未跑全量 L1**。理由：全链零产品码 / 零套件改动，计划文档 Stage 3 明写「不跑全量 L1 ⇒ L1 基线维持 3263/8/5」。
   ⇒ 本链**未产生**新的 L1 基线数字；引用的是 C13 run191 的既有基线。
2. **方向 C（PS 读 Node 产物）**——按 **R3 裁定不改**，问题**仍然存在**：
   PS5.1 默认 `Get-Content` 读 `gui-summary.txt` 依旧乱码（stage 3 §3 负例实锤）。
   本链只保证「关键四项以 ASCII 可读」（R6 镜像），**没有**让中文在方向 C 上变得正确。
3. **方向 B（PS 捕获 Node 输出）仓内仍无调用点** —— 按 **R2 裁定零代码改动**。
   C17-7.3 的乱码来源在**仓外**（人工/外部脚本），**仓内代码无法消灭它**；
   本链给出的是**人工规程**（§5）与**兜底**（§4），不是代码级根治。
4. **`README.md` §5.169 + §8、`task.md` 第一百六十四阶段、仓根终版 handoff —— 本环未写**。
   原因：本环（`relay-04of04`）的**声明写集**逐条枚举为「stage-4-inventory.md / stage-4-c18-inventory.md /
   c19-stage4-*.json / ledger-archived-*.json / plan-relay-next17.md / C:/Temp 临时产物」，**不含**上述三项；
   链上纪律是「一个阶段只碰自己声明的写集」，故**未越写集**。
   ⇒ 这三项**遗留为人工项**（C18 同款产物在提交 `f83fa0f` 时由人工一并补齐，见 git log）。
   ⚠ 若人工认为本链应已补这三项，**这是本环与计划文档的已知偏差**，如实记录在此。
5. **零 git 写操作**（commit / push / tag / stash / checkout 均为人工验收点）。
   ⇒ 本链全部改动**仍在工作树未 commit**；`tools/lib/ps-decode.cjs` 仍是未跟踪文件。
6. **活台账 `docs/relay.json` 未 move**。本环只做了**归档副本**
   （`docs/relay/ledger-archived-2026-12-03-phase164c19chain.json`）。
   ⇒ **下一链起链前必须由人把活台账 move 走**（`docs/relay.json` 存在 ⇒ `start-relay.ps1` 直接 `exit 3`）。
   这是**人的动作**（C17/C18 同款：起链腾位 = 人做）。
7. **未跑 `tools/fixture-guard.cjs --selftest`**：写集禁改但可执行；本链不需要夹具（C19 不跑批），非必需项。
8. **残余歧义未根除**：合法 UTF-8 的 GBK 字节会被按 UTF-8 解（§4.4）。源侧统一（R5）只覆盖仓内这一个脚本。
9. **8898 夹具当前为 EMPTY**：stage 3 收尾时按 C18 口径留在位（pid=272312），本环跑自测（T17 ④ 主动杀在位夹具）后为空。
   ⇒ 这是**当前态**记录，不是残留泄漏（无残留 electron.exe、无 LISTENING）。
10. **本环未新增/未修复任何产品行为**：C19 是纯工具侧口径修复，**不改变任何退出码语义、summary 格式、告警文案语义**。

---

## 9. 台账收尾（全部经 `docs/relay/relay-ledger.ps1` 闸门，**绝不手改**）

### 9.1 两笔 patch（顺序固定）

| 序 | patch 文件 | 意图 | 为什么要分两笔 |
|---|---|---|---|
| 1 | `docs/relay/c19-stage4-append.json` | `append_stage`（stage 4：`id/title/session_id/artifact/write_set/acceptance`） | 闸门在**同一笔内先处理 `stage_done` 后处理 `append_stage`** ⇒ 阶段条目不存在时 `stage_done=4` 会被判 `stage_not_found`（exit 3）⇒ 必须先 append 再 done |
| 2 | `docs/relay/c19-stage4-done.json` | `stage_done=4` + `stage_fields`（verdict/artifact/key_findings/rulings/evidence…）+ `notes_append` + `ledger_docs_append` + **`bump_current_stage=true`** + **`set_status="done"`** + **`next_session_id=""`** | `set_status=done` 要求**所有** `stages[].status == done` ⇒ `stage_done` 与 `set_status` 必须**同一笔**（闸门在 `stage_done` 之后才校验 open stages） |

**终态读数**：`status="done"` · `current_stage=5`（> `max_stages=4` ⇒ **完成信号，不是故障**）· `next_session_id=""`（本链无后继环）· `stages[1..4].status="done"` · `blocked_on=[]`。
**未加长 `max_stages`**（仍为 4）。

### 9.2 归档副本（复制，**不 move**）

`docs/relay.json` ⇒ `docs/relay/ledger-archived-2026-12-03-phase164c19chain.json`（**COPY**）。
⇒ **活台账 `docs/relay.json` 原地保留**（见 §8 第 6 条：下一链起链前的 move 是**人的动作**）。

### 9.3 链锁释放

`pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action release -SessionId e214447f-e1a7-46e2-bd25-a8f4b6e2be6f`

### 9.4 留给人工的动作（本链**未执行**）

| # | 动作 | 说明 |
|---|---|---|
| 1 | `git add`（**逐文件，禁 `git add -A`**）+ `commit` + `push` | 本链改动全在工作树；工作树里还有 5 个「不提交也不删」的历史遗留未跟踪文件（`electron/shared/types.js`、`electron/shared/clear-data.js`、`src/logo_ec.psd`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`） |
| 2 | 把活台账 `docs/relay.json` **move** 走（归档副本已存在） | 不 move ⇒ 下一链 `start-relay.ps1` **exit 3**（活台账挡道） |
| 3 | 补 `README.md` §5.169 + §8、`task.md` 第一百六十四阶段、仓根终版 handoff | 见 §8 第 4 条（本环写集外） |
| 4 | 起下一链（如认可 `docs/plan-relay-next17.md`） | **起链是人的动作**；本环**只写文档、不起链**、**不写下一环 prompt**、**不起下一会话** |

---

## 10. 下一批候选（→ `docs/plan-relay-next17.md`）

派生自 **C18 §5 未取用者 + 计划文档 Stage 4 登记的 11 条 + 本链新发现**，共 14 条，写在 `docs/plan-relay-next17.md`。
本链新发现 4 条（新增）：方向 C 的**仓内可读性载体**缺口、方向 B 的**规程载体**缺口、仓内其它 PS 捕获点的**普查缺口**、`.ps1` 的 **`core.autocrlf` 归一化**隐患（phase92 口径的复现路径）。

---

## 11. 纪律自审

| 项 | 结论 |
|---|---|
| 只做本环阶段（stage 4），未越界做别环的事 | ✅ |
| 只碰声明写集 | ✅（§1；README/task/handoff 虽在计划文档里，但不在本环写集 ⇒ **未写**，已在 §8 第 4 条如实登记） |
| 台账只经闸门，**未手改** | ✅（两笔 patch + `-DryRun` 先验 + `-ExpectSha256` CAS） |
| 未加长 `max_stages` | ✅（仍 4；`current_stage=5` 是完成信号） |
| 未起下一会话 / 未写下一环 prompt | ✅（末环） |
| 零 git 写操作 | ✅ |
| 工具链零编辑（本环） | ✅（`tools/**` 只读 + 执行） |
| 验收证据全部亲自跑出，非引用上游 | ✅（§6 全部为本环实测；上游数据明确标注来源） |
| 未伪造证据 | ✅（未做的事逐条列在 §8） |
| 端口收尾 | ✅（全空 + electron 0；夹具现状如实留档） |
| 锁心跳 | ✅（本环起手 `renew`，收尾 `release`） |

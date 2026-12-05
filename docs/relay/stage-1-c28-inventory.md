# C28 · 环 1 取证与口径裁定（零改动）

- 链：`relay-chain-20261205-090159`（tag `1205-0901`）· 环：`relay-01of04`
- 会话：`02a76985-36dd-45c6-a781-89de0b34165b`
- 计划真源：`docs/plan-relay-next25.md` §C28 四环设计 · 环 1
- 本环写集：**仅** `docs/relay/stage-1-inventory.md`（+ 归档副本 `docs/relay/stage-1-c27-inventory.md`，**复制不删原件**）
- 本环**零代码改动**：未改任何 `.ps1` / `.cjs` / `.md`（SOP 未动），未做 git 写
- 结论摘要：**驱动层确有 1 处 mojibake 毁信息捕获点（`relay-spawn.ps1:560`），另 1 处同形态待收敛（`:377`）；缺陷卡 A 在当前 fixture 上不可复现（stdout 载荷为纯 ASCII），必须自带中文载荷才能立断言。**

---

## 一、口径先立：两种方向、两种坏法、两种判据（C28 判据纪律落地）

| 轴 | 方向 | 坏法 | 症状 | 有效判据 |
|---|---|---|---|---|
| 方向 A（C27 已修） | PS 输出（UTF-8 字节）→ Node 捕获按 `encoding:'utf8'` 硬解 | 非法字节序列 → **U+FFFD**（替换字符） | 出现 `�` | 「能否还原出原中文」+ U+FFFD 计数（U+FFFD 是 A 方向的症状） |
| 方向 D（本链） | CLI/PS 输出（UTF-8 字节）→ PS 捕获按控制台代码页 **936** 解码 | 合法 UTF-8 序列被当 GBK 解释 → **mojibake** | `鐜?4锛堥摼...` | **只能**用「能否还原出原中文」；U+FFFD 计数在方向 D **恒为 0，毫无鉴别力** |

**本链唯一判据（环 2/环 3 一律照此）**：拿到的一串字符 **反演回原字节再按 UTF-8 解码，必须逐字等于原文**；任何「含 U+FFFD」都**不得**作为唯一判据，也不得作为主判据。

**反演不可逆 ⇒ 判据必须向前看**（实测，见 §三 E6）：历史产物里的 mojibake 已经把信息丢了（GBK 反演后残留 48–49 个 `?`），**改代码不能救回旧文件**；本链只保证**新产物**可还原。因此验收对象 = **环 3 重新产出的 `.txt`**，不是历史 `.txt`。

---

## 二、驱动层捕获点清单（穷举，逐条判据）

### 2.1 源级普查

`docs/relay/*.ps1` 全部 5 个文件的字节纪律（`probe.ps1` §SECTION 1 实测）：

| 文件 | BOM | CRLF 计数 | 非 ASCII 字符数 | 捕获点命中数 |
|---|---|---|---|---|
| `relay-ledger.ps1` | NO-BOM | 0 | 0 | 0 |
| `relay-lock.ps1` | NO-BOM | 0 | 0 | 0 |
| `relay-spawn.ps1` | NO-BOM | 0 | 0 | 2 |
| `relay-watch.ps1` | NO-BOM | 0 | 0 | 4 |
| `start-relay.ps1` | NO-BOM | 0 | 0 | 5 |

⇒ 改动纪律成立：**字节级插入 · CRLF=0 · 注释保持 ASCII（引中文必须补 UTF-8 BOM）**。

### 2.2 捕获点清单表

「解码口径」栏 = 该点把子进程字节变成字符串时用的编码。
「承载非 ASCII」栏 = 该点捕获的载荷**实测**是否含非 ASCII（不是推测）。

| # | 文件:行 | 调用形态 | 解码口径 | 承载非 ASCII（实测） | 判定 | 证据 |
|---|---|---|---|---|---|---|
| **CP-01** | `docs/relay/relay-spawn.ps1:560` | `$outLines = & $exeCmd.Source @cmdArgs 2>&1 \| ForEach-Object { [string]$_ }` | PS 按**控制台代码页 936** 解码子进程字节 | **是**（runtime JSON 的 `result` 字段含中文总结） | 🔴 **毁信息点（mojibake）· 必修** | E2/E3/E7/E8 |
| **CP-02** | `docs/relay/relay-spawn.ps1:377` | `foreach ($h in @(& $exeProbe.Source @probeArgs 2>&1 \| ForEach-Object { [string]$_ }))`（探测 `--max-turns`） | 同上 | **否**（`--help` 输出实测纯 ASCII） | 🟡 **同形态 · 非毁信息点**；建议随 CP-01 一并收敛，但**语义（判断 `--max-turns` 是否存在）不得变** | E2 同款形态实测 |
| CP-03 | `docs/relay/relay-spawn.ps1:461` | `& (Get-Process -Id $PID).Path ... relay-lock.ps1 -Action prespawn` | 同上 | 否（锁脚本输出实测 1 行 nonAscii=0） | 🟢 安全 | E11 |
| CP-04 | `docs/relay/relay-spawn.ps1:619` | `& (Get-Process -Id $PID).Path ... relay-lock.ps1 -Action adopt` | 同上 | 否 | 🟢 安全 | 源码复核 |
| CP-05 | `docs/relay/relay-watch.ps1:162` | `$out = & pwsh -File relay-ledger.ps1 -Action status 2>&1`（无 string 强转） | 同上 | 否（实测 2 行 nonAscii=0） | 🟢 安全；消费只取 `sha256=`（`:165` 正则） | E11 |
| CP-06 | `docs/relay/relay-watch.ps1:226` | `& pwsh ... relay-ledger.ps1 -Action commit -DryRun` | 同上 | 否（正常路径 ASCII） | 🟡 潜在：仅 abort 分支把 `detail=` 回显进 watch 日志 | 源码复核 `:229` |
| CP-07 | `docs/relay/relay-watch.ps1:232` | `& pwsh ... relay-ledger.ps1 -Action commit` | 同上 | 否（正常路径 ASCII） | 🟡 潜在：同上 `:234` | 源码复核 |
| CP-08 | `docs/relay/relay-watch.ps1:242` | `& pwsh ... relay-lock.ps1 -Action acquire` | 同上 | 否 | 🟢 安全（只取 `$LASTEXITCODE`） | 源码复核 |
| **CP-09** | `docs/relay/relay-watch.ps1:254-255` | `Start-Process -FilePath 'pwsh' ... -RedirectStandardOutput $spawnOut -RedirectStandardError $spawnErr` | **字节直落盘，不经 PS 解码** | 是（子进程输出全部字节） | 🟢 **已字节保真** ⇒ 仓内已验证形态，环 2 修复 CP-01 时**优先复用此形态** | 源码复核 |
| CP-10 | `docs/relay/start-relay.ps1:531` | `& $childHost ... relay-ledger.ps1 -Action status` | 同上 | 否 | 🟢 安全（只取 `^LEDGER_STATE ` 与 `sha256=`） | 源码复核 `:533-537` |
| CP-11 | `docs/relay/start-relay.ps1:543` | `& $childHost ... relay-ledger.ps1 -Action commit` | 同上 | 否（正常路径 ASCII） | 🟡 潜在：失败时 `^LEDGER_FAIL ` 回显进 `WARN` | 源码复核 `:546-549` |
| CP-12 | `docs/relay/start-relay.ps1:554` | `& $childHost ... relay-ledger.ps1 -Action status`（回读校验） | 同上 | 否 | 🟢 安全（只取 `status=done` / `sha256=`） | 源码复核 `:555-558` |

**为什么 CP-03/05/10/12 一定是 ASCII**（不靠推测，靠载荷面）：`relay-ledger.ps1` 的 `status` 只吐一行 `LEDGER_STATE path=… sha256=… status=… current_stage=… max_stages=… stages=… sessions=…`（`relay-ledger.ps1:242-250`），**不回显 `goal` 等含中文字段**；`relay-lock.ps1` 的输出同理为纯 ASCII 键值对。实测：ledger 2 行 / lock 1 行，nonAscii 均为 0（E11）。

**潜在风险面（环 2 不必修、环 3 顺带核）**：CP-06/CP-07/CP-11 的载荷虽然当前是 ASCII，但一旦闸门脚本开始回显**含中文的路径**（例如台账路径或 patch 文件路径在中文目录下），这些点就会变成第二类 mojibake 源。**这是潜在面，不是现存缺陷**——不得在环 2 报告里把它们说成已损坏。

---

## 三、字节级回解判定（A/B 铁证，方向 D）

### 3.1 方法

造一个**真会产出 UTF-8 中文**的子进程（`node` 读 UTF-8 载荷文件写到 stdout），用**待判定点同款捕获形态**接住，再做**反演判定**（GBK 反演 → UTF-8 解码 → 是否逐字等于原文）。证据目录：`C:/Temp/c28-stage1-probe/`（`probe.ps1`、`probe2.ps1`、`probe-report.json`、`zh-payload.txt`、`emit.cjs`、`raw-child-stdout.bin`）—— **一律不删**。

### 3.2 实测结果

| 编号 | 实验 | 结果 | 判定 |
|---|---|---|---|
| **E0** | 本机 `[Console]::OutputEncoding` | **codepage = 936 / webName = gb2312** | 根因坐实：PS 侧按 936 解码子进程字节 |
| **E1** | 载荷 | `第四环（链终环）已完成，中文测试。`（UTF-8，51 B） | 基准 |
| **E2** | **旧捕获形态**（CP-01 同款） | `equalsOriginal=False`，**U+FFFD = 0**，文本 = `绗洓鐜（閾剧粓鐜）宸插畬鎴愶紝涓枃娴嬭瘯銆`；**GBK 反演后 `invertible=False`** | 🔴 **mojibake，且不可逆**（反演产生的 `?` 已把原字节信息丢掉） |
| **E3** | **先设 `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)` 再捕获** | `equalsOriginal=True`，U+FFFD = 0，文本逐字正确 | 🟢 有效（但**非字节保真**，见 §四） |
| **E4** | **字节路由**（`cmd /c child > file` → 读原始字节 → UTF-8 解码） | `equalsOriginal=True`，原始 51 B | 🟢 字节保真 |
| **E5** | **PS5.1 子进程自身吐什么**（`cmd /c powershell.exe -File zh-stdout.ps1 > out.bin`） | stdout **53 B，hex `E7 AC AC E5 9B 9B …` = UTF-8**；按 UTF-8 硬解 `equalsOriginal=True`，按 GBK 解 `equalsOriginal=False`（`绗洓鐜…`） | ✅ **本机所有子进程（CLI 与 PS5.1）吐的都是 UTF-8 字节** ⇒ 方向 D 的损坏**全部**来自父进程 PS 的 936 解码口径 |
| **E6** | **历史 mojibake 产物可否反演救回**（`b9c0a19d-…txt`、`632f71c9-…txt`） | 两文件 `U+FFFD = 0`；GBK 反演后分别残留 **49 / 48 个 `?`**；反演样本里 `（链终环）已完成，C27 链收官。` 可局部还原，但整篇不可还原 | ⛔ **历史产物不可逆** ⇒ 判据必须向前看（新产物），**不得**承诺修复历史文件 |
| **E7** | **真实产物字节画像**（`b9c0a19d-388c-4f9f-be7a-36ffc1c5b93e.txt`） | 4521 B，其中 **1997 B 含高位比特**；**U+FFFD 字节数 = 0**；整体是**合法 UTF-8**；首个 CJK 码点 = `U+941C U+951B U+5825 U+647C U+7F01 …`（=`锟`-系 mojibake 字形） | ✅ **坐实「合法 UTF-8 + 全文 mojibake + 零 U+FFFD」**：方向 D 的产物在字节层完全健康，**只有语义坏了** |
| **E8** | **历史产物抽样**（`docs/relay/relay-spawn-output/`，最近 8 个 `.txt`） | 全部 `U+FFFD = 0`、nonAscii 300–700，**中文全变 mojibake** | 事实 1 坐实 |
| **E11** | **闸门捕获实测** | `relay-ledger.ps1 -Action status` → 2 行 nonAscii=0；`relay-lock.ps1 -Action status` → 1 行 nonAscii=0 | CP-03/05/10/12 安全 |

### 3.3 由 E2/E3/E4/E5 得到的结构性结论

1. **子进程侧是干净的**（E5）：本链所有真实子进程吐 UTF-8 字节。
2. **损坏点唯一且确定**（E0 + E2）：父进程 PS 的控制台代码页 936 把这些字节当 GBK 解释。
3. **两种可行修法都能过「还原出原中文」**（E3 / E4），但只有 E4 是**字节保真**、且能同时吃 UTF-8 与 936 两种载荷 ⇒ 环 2 主路线取 E4 形态（详见 §四）。
4. **旧 mojibake 不可救**（E6）⇒ 环 3 的验收对象必须是**新产物**。

---

## 四、修复口径裁定（环 2 直接照做）

### 4.1 三条路线评分

| 路线 | 形态 | 字节保真 | 保 `2>&1` 合流 | 保流式 | 保 `$LASTEXITCODE` | 保尾 20 行内容 | 风险 |
|---|---|---|---|---|---|---|---|
| **R-A** | .NET `Process` + `RedirectStandardOutput/Error` + **读 `BaseStream` 原始字节** + 逐行 UTF-8优先/936回退解码 + **到达序归并** | ✅ | ✅ | ✅（现状本就全量收集） | ✅（`$proc.ExitCode`） | ✅（行内容与顺序） | 实现量最大；驱动自举风险最高 |
| R-B | `cmd /c "exe … > file 2>&1"` 再读字节 | ✅（单 fd ⇒ 内核级顺序最真） | ✅ | ✅ | ⚠️ **变成 cmd 的退出码**（触碰兼容面） | ✅ | shell 引号注入 + 中文路径 + 退出码语义变更 ⇒ **否决** |
| R-C | 调用前设 `[Console]::OutputEncoding = UTF8` | ❌ **解码即终点，字节已丢** | ✅ | ✅ | ✅ | ✅ | 若子进程吐 GBK ⇒ U+FFFD（方向 A 形态），且**不可回退** |

### 4.2 裁定

- **主路线 = R-A（字节保真捕获 + .NET 侧 UTF-8 优先解码）**，与计划「驱动层捕获点改成**字节保真**捕获 + **.NET 侧 UTF-8 优先解码**」一致；解码层用 `tools/read-run-log.ps1` 的 `Decode-RunLogBytes` **等效形**（`tools/lib/ps-decode.cjs` 是 Node 侧，**语义一字不改**、不得在本链复用为 PS 侧实现）。
- **备案 = R-C**：若环 3 用假 exe 实测 R-A 的「双流到达序归并」无法与现状逐字对拍，且实测真实 runtime 的 **stderr 为空**（则顺序无所谓），可降级到 R-C（改动面最小、语义零风险）。降级须在环 3 产物里写明实测依据。
- **R-B 否决**（理由入上表：退出码语义与 shell 引号）。
- **CP-02 一并收敛**：同一 helper 复用，但 `--max-turns` 探测语义（`$h -match '--max-turns'`）**不得变**。
- **CP-06/07/11 只登记不修**（潜在面，非现存缺陷），若环 2 顺手收敛须保持 abort 分支的回显内容不变。
- **CP-09 不动**：已是字节保真，是仓内已验证的形态（环 2 的实现应向它看齐）。

### 4.3 R-A 的实现要点（交给环 2，含坑）

1. **解码层**（.NET 侧，等效 `Decode-RunLogBytes`，**永不抛**）：
   `UTF-8 硬解 → 若含 U+FFFD 则 936 回退 → 双坏退回 UTF-8 → try/catch 降级`。
   ⚠ 已知局限（**本链不修**，登记备查）：若载荷既是合法 UTF-8 又含 936 意图，UTF-8 优先会取 UTF-8 —— 这是 SOP §3.3 既定口径的固有歧义。
2. **行边界**：UTF-8 与 GBK 的多字节序列都不会跨 `\n` ⇒ **按字节切行安全**，可逐行独立解码。
3. **合流顺序**：PS 现有 `2>&1` 本来就是**两个管道按到达序合并**（不是内核写序）⇒ R-A 用「双流逐行 + 到达序归并」**在语义等价性上不低于现状**；单流场景（runtime 主路径）顺序**严格保真**。
4. **退出码**：`$proc.ExitCode` ≡ 原 `$LASTEXITCODE`；`$LASTEXITCODE` 在 .NET 路线下不再被设置 ⇒ 环 2 必须把 `relay-spawn.ps1` 内**所有**依赖 `$LASTEXITCODE` 的判定（`:569`、`:462`）一起核对，不得漏改。
5. **落盘**：`[IO.File]::WriteAllText($outFile, $outText, [Text.UTF8Encoding]::new($false))`（`:583`）**保持不变** —— 字节保真后 `$outText` 已是真中文，落盘即正确 UTF-8。
6. **驱动自举**：改的是**起链驱动本身** ⇒ 环 2 改前留 `C:\Temp` 可回滚副本；环 3 用**假 exe** 干跑，**不得真起第二条链、不得占锁**。

### 4.4 断言放哪（只增，不动既有自测文件）

| 断言组 | 宿主 | 位置 | 内容 |
|---|---|---|---|
| 正例 | **PS 自测**（被测对象是 PS 捕获形态） | 新建 `tools/relay-capture-encoding-selftest.ps1`（ASCII-only、LF、无 BOM） | 已知 UTF-8 中文字节经**修复后**的捕获形态 ⇒ **必须还原为原中文**，不得出现 mojibake / U+FFFD |
| 对照负例 | 同上 | 同上 | 同一字节按 **GBK** 解码 ⇒ **必须出现 mojibake**（证明正例不是恒真断言） |
| 回归断言 | 同上 | 同上 | `session_id` 提取正则 / 退出码判定 / 锁 permit 语义 / 尾 20 行回显**逐字不变** |
| 挂门禁 | **Node 只增断言** | 新建 `tools/relay-capture-encoding-selftest.cjs` | spawn 上面的 `.ps1`，断言「正例过 + 对照负例过 + 回归断言过」（与 `tools/ps-decode-selftest.cjs` 同族形态） |

**不动**：`tools/ps-decode-selftest.cjs`、`tools/fixture-guard.cjs`、`tools/run-gui-suites-selftest.cjs`、`tools/lib/ps-decode.cjs`、既有任何套件的既有断言行。
⚠ 新自测文件**不在**环 3 门禁清单里 ⇒ 环 3 必须把它补进门禁并登记（门禁数只增不减）。

---

## 五、缺陷卡 A 复核（`tools/suites/phase89-e2e.cjs`）

### 5.1 复核结论

- 位置属实：`tools/suites/phase89-e2e.cjs:219` 附近
  `execFileSync('powershell.exe', [… , '-File', get-window-icon.ps1, outPng], { encoding: 'utf8', timeout: 120000 })`
  —— **方向 A**（PS→Node，`encoding:'utf8'` 硬解）。
- 载荷复核：`tools/fixtures/get-window-icon.ps1` = **UTF-8-BOM**、非 ASCII 字符 **26** 个，但**中文只出现在文件头的注释里**；脚本**实际 stdout 载荷**是 ASCII：
  `NO_ELECTRON_WINDOW` / `PID=… HWND=…` / `WM_GETICON(..)` / `SAVED=…`
  实测裸字节 `NO_ELECTRON_WINDOW\r\n` = **20 B，utf8NonAscii=0 / utf8FFFD=0 / gbkNonAscii=0**。
- ⇒ **在当前 fixture + 当前机器上，缺陷卡 A 的「U+FFFD」不可复现**。
  C27 记录的「U+FFFD×6 + 中文路径丢失」来自**含中文的输出路径 / 错误消息分支**（`SAVED=<含中文路径>`、PS 错误信息回显中文路径），**不是**这条 fixture 的稳态 stdout。
  ⇒ **不得在环 2/环 3 声称「现状已在产出 U+FFFD」**；必须自带中文载荷把这条分支打出来才算数。

### 5.2 改法与只增断言方案

- 改法（环 2）：`encoding:'utf8'` ⇒ **Buffer 捕获**（`execFileSync(..., { encoding: 'buffer' })`）⇒ 交 `tools/lib/ps-decode.cjs` 的 `decodePsOutput`（utf8-first + gbk 回退，**永不抛**，**语义一字不改**）。
  ⚠ `execFileSync` 的 `encoding:'buffer'` 在 Node 里返回 `Buffer`；同时要确认 `timeout`/`maxBuffer` 行为不变。**该套件其余断言语义不动。**
- 只增断言（**不改 phase89 既有断言行**）：在新文件 `tools/relay-capture-encoding-selftest.cjs`（或同族新建 Node 自测）里：
  1. 造**含中文的输出目录**（如 `C:\Temp\c28-stage3-probe\中文目录\`）⇒ 调 `get-window-icon.ps1` ⇒ 该次 stdout 的 `SAVED=` 行**必含中文**；
  2. **正例**：Buffer 捕获 + `decodePsOutput` ⇒ 还原出原中文（逐字相等）；
  3. **对照负例**：同一字节按 GBK 解 ⇒ **必须出现 mojibake**（证明 2 不是恒真）；
  4. **旧形态对照**：同一字节按 `encoding:'utf8'` 硬解 ⇒ 在该载荷下**必须出现 U+FFFD 或 mojibake**（把 C27 的结论在**本机**当场打出来，而不是沿用 C27 记录）；
  5. 该自测**不真起 Electron**（只调 fixture 脚本），不碰 9223/8898。

---

## 六、兼容面复核（环 2 改捕获形态后**必须逐字不变**）

| 兼容面 | 现状源码 | 判定要求 |
|---|---|---|
| `session_id` 提取（Claude CLI） | `relay-spawn.ps1:599` `[regex]::Match($outText, '"session_id"\s*:\s*"([^"]+)"')` | **正则一字不改**；空则回落 `$requestedSessionId`（`:601`） |
| `thread_id` 提取（codex） | `relay-spawn.ps1:603` `'"thread_id"\s*:\s*"([^"]+)"'` | **一字不改** |
| 找不到 session_id | `relay-spawn.ps1:606-610` → `Say FAIL reason=session_id_not_found` + 尾 20 行 + `exit 4` | **退出码 4 与文案不改** |
| runtime 退出码判定 | `relay-spawn.ps1:589-594` `$runExit -ne 0` → `FAIL reason=runtime_run_failed` + 尾 20 行 + `exit 3` | **退出码 3 与文案不改** |
| 其它退出码 | `:455` exit 2（锁脚本缺失）/ `:466` exit 3（prespawn 失败）/ `:547` exit 3（CLI 缺失）/ `:621` exit 3（adopt 失败）/ `:631` exit 0 | **全部不改** |
| `SPAWN_OUTPUT` 尾 20 行回显 | `relay-spawn.ps1:592` 与 `:608`：`foreach ($l in ($outLines \| Select-Object -Last 20)) { Say ("SPAWN_OUTPUT " + $l) }` | **行内容与顺序逐字不变**；`SPAWN_OUTPUT ` 前缀不改 |
| 锁语义 | prespawn permit：`:461-465` `SPAWN_PERMIT ok nonce=(\w+)` 正则 + `$permitExit`；adopt：`:619` | **正则/语义不改**；本环实测 `relay-lock.ps1 -Action renew` 两次成功（`LOCK_RENEWED holder=02a76985… ttl_s=1800`）⇒ 锁链路现状正常 |
| 落盘形态 | `:583` `WriteAllText(..., [Text.UTF8Encoding]::new($false))` | **保持不变**（字节保真后写入即正确 UTF-8 无 BOM） |
| `relay-watch.ps1` 消费 | `:162/226/232/242` + `:254-255` | watch 起的是**子进程**，读其 stdout 文件；改 spawn 内部捕获**不外溢**到 watch |

**回归断言要求（§4.4 已登记）**：上表每一行都需一条**只增**断言锁死「逐字不变」。

---

## 七、交给环 2 的实施清单（写集内，零越界）

1. `docs/relay/relay-spawn.ps1`：**字节级插入**改 CP-01（`:552-571` 捕获块）与 CP-02（`:374-379`）——
   引入 .NET 侧 UTF-8优先/936回退 解码 helper（等价 `Decode-RunLogBytes`，**永不抛**）+ 字节保真捕获；
   `:569` 的 `$runExit` 与 `:462` 的 `$permitExit` 改为等价来源；**`:592/:608` 尾 20 行与 `:599/:603` 正则逐字不动**；
   **改前留 `C:\Temp\c28-stage2-rollback\relay-spawn.ps1`** 可回滚副本；改后自检 **BOM=NO-BOM · CRLF=0 · 非 ASCII=0**。
2. `tools/suites/phase89-e2e.cjs`（**已获 B33 授权**）：`:219` 附近 `encoding:'utf8'` ⇒ Buffer 捕获 + `decodePsOutput`；**其余断言语义不动**。
3. 新建只增自测：`tools/relay-capture-encoding-selftest.ps1` + `tools/relay-capture-encoding-selftest.cjs`（§4.4、§5.2）。
4. `docs/PS-ENCODING-SOP.md`：**append-only** 追加一段（C27 结论 + 方向 A/D 双轴常驻判据 + 本链 mojibake 判据 + 驱动层口径）；**既有行一字不改**。
5. 不得改：`tools/lib/ps-decode.cjs`（语义）、`tools/ps-decode-selftest.cjs`、`tools/fixture-guard.cjs`、`tools/run-gui-suites-selftest.cjs`、产品码、MCP 工具数（恒 27）。
6. 零新增依赖。

## 八、交给环 3 的验证清单

- **A/B 对拍**（方向 D）：真机子进程吐 UTF-8 中文 ⇒ 旧捕获形态得 mojibake、新形态得原中文 ⇒ 铁证入 `C:\Temp\c28-stage3-probe\`（**红线：不删**）。
- **假 exe 干跑**（**不真起链、不占锁、不起第二条链**）：验 `relay-spawn.ps1` 新捕获路径 —— 产物中文可读、`session_id` 仍命中、退出码不变、`SPAWN_OUTPUT` 回显逐字不变、**锁 permit nonce 仍提取得到**。
- **双流顺序**：用假 exe 同时写 stdout+stderr，登记到达序归并与现状 `2>&1` 的差异；若差异不可接受 ⇒ 启用 §4.2 备案 R-C。
- **门禁**：新增自测全绿 + `ps-decode-selftest` ≥34/0 · `fixture-guard --selftest` ≥52/0 · 跑批器自测 ≥162/0 · 差分器 185/0 · `pnpm typecheck`/`pnpm build` RC0 · MCP 27。
- **零回归**：改前/改后对同一输入逐字节比对；`git diff --numstat` 证明写集未越界；**不跑全量 L1**（沿用 3202/0/4）。
- **红线**：9223 全程不碰；8898 在位夹具不得无主静默 kill；`C:\Temp` 遗留一律不删。

---

## 九、本环自证与边界

- 本环**未改**任何 `.ps1` / `.cjs` / `.md`（SOP 未动）、**未做 git 写**、未起第二条链、未占锁（仅 `renew` 心跳）。
- 本环证据目录：`C:/Temp/c28-stage1-probe/`（`probe.ps1`、`probe2.ps1`、`probe-report.json`、`zh-payload.txt`、`emit.cjs`、`raw-child-stdout.bin`、`ps51-stdout.bin`、`ps51-stderr.bin`、`stage-1-inventory.md`）——**一律不删**。
- 归档：C27 同名产物已**复制**为 `docs/relay/stage-1-c27-inventory.md`（**原件保留**）。
- 本环产物无占位残留标记（占位符计数 = 0）。

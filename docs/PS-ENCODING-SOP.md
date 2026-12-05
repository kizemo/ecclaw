# PS-ENCODING-SOP — PowerShell 中文输出/日志的编码规程（常驻唯一真源）

> **定位**：本文件是 ecclaw 仓内**常驻**编码规程，覆盖两件事：
> ① 方向 B「PS 捕获/运行 Node 输出」的正确人工做法；② 仓内「源侧 UTF-8 + 捕获侧 GBK 回退」双保险口径（方向 A/C 判据）。
> **来源**：C19 链（`relay-chain-20261203-095429`）末环产物 `docs/relay/stage-4-inventory.md` §4/§5 的常驻化（C20 候选 #11+#12）。
> 链产物是历史证据，**口径以本文为准**；代码级单一真源是 `tools/lib/ps-decode.cjs`（Node 侧），只读工具是 `tools/read-run-log.ps1`（PS 侧）。
> **适用**：Windows 上读 / 捕获 / 转发 Node 与 PowerShell 的中文产物（主场景：跑批器 `gui-summary.txt`、`gui-*.log`、`fixture-*.err.log`）。
> **不动的东西**：summary 格式、差分器、产品码——本规程只规定"人怎么读、新代码怎么解码"，不改任何写侧格式。

---

## 0. 一句话版

> **要读就用 `-Encoding UTF8`（或跑 `tools/read-run-log.ps1`）；要跑就先设 `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`；要转发就先落盘再按 UTF-8 读。**
> 看到 ``（U+FFFD）或 `宸查娆呴悊` 这类字样 = **解码口径错了，不是内容坏了**。

---

## 1. 判症状（先分清「内容坏了」还是「解码口径错了」）

| 现象 | 结论 |
|---|---|
| 输出里出现 ``（U+FFFD）或 `宸查娆呴悊` 这类 | **解码口径错了**，不是内容坏了 |
| 同一段内容**重定向落盘**后用 UTF-8 读是**对的** | 证明「落盘正确、捕获出错」⇒ 问题就在 PS 捕获这条边界 |
| 落盘文件本身也是乱的 | 才是内容生成侧的问题（不在本规程范围） |

背景事实：本机默认 ANSI 代码页 **936（gbk）**；`powershell.exe`（PS5.1）是乱码主要发生地（默认控制台 gb2312、`Get-Content` 默认 ANSI）；`pwsh`（PS7）默认 UTF-8，通常不见问题——若 `pwsh` 里仍乱码，先确认读文件时漏没漏 `-Encoding UTF8`。

---

## 2. 人工规程（方向 B：PS 会话里捕获/运行 Node 输出）

1. **读 Node 写的文件**（`gui-summary.txt` / `gui-*.log` / `gui-run-scope.json` / `fixture-*.err.log` …）——**必须显式指定 UTF-8**：
   ```powershell
   Get-Content -Raw -Encoding UTF8 .\gui-summary.txt
   # 或（PS5.1 更稳妥，不受 PS7 -Encoding utf8NoBOM 差异影响）：
   [IO.File]::ReadAllText($p, [Text.UTF8Encoding]::new($false))
   # 或者直接跑仓内只读工具（自带 UTF-8 优先 + GBK 回退判据）：
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/read-run-log.ps1 -Path C:/Temp/ecclaw-verify/gui-summary.txt
   ```
   ⚠ **禁止**用默认 `Get-Content`、**禁止**用 `type` / `more` 读 UTF-8 中文文件（它们按 ANSI/GBK 读 ⇒ 乱码）。
2. **在 PS 会话里跑 Node / 跑批脚本** —— 先把控制台输出编码设成 UTF-8：
   ```powershell
   [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
   node tools/run-gui-suites.cjs phase95
   ```
   ⚠ PS5.1 的 `$OutputEncoding` 默认为 **us-ascii**，它管的是「PS ⇒ 外部命令的管道输入」，与「PS ⇒ 控制台」是**两件事**：需要哪个设哪个，别只设一个。
   ⚠ `chcp 65001` 只改**控制台代码页**，且对**之后新起**的子进程才生效；它也**救不了**「PS 读 UTF-8 文件」那条路径。
3. **需要在 PS 里原样转发 Node 输出**（管道给别的工具 / 存盘再看）——**绕开管道**：
   ```powershell
   cmd /c "node tools/run-gui-suites.cjs phase95 > out.txt"
   Get-Content -Raw -Encoding UTF8 .\out.txt
   ```
   （先落到字节流、再按 UTF-8 读，绕开 PS 的 ANSI 解码层。）
4. **PS 5.1 与 PS 7 的差别**：乱码主要出现在 **Windows PowerShell 5.1**；在 `pwsh` 里通常看不到本问题。

---

## 3. 仓内双保险口径：源侧 UTF-8 + 捕获侧 GBK 回退

### 3.1 两层保险的分工

| 层 | 位置 | 做什么 | 覆盖谁 |
|---|---|---|---|
| **源侧（写字节的一侧）** | `tools/start-sandbox-electron.ps1` 第 19 行 `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)` | 让 PS 写出的中文**本身就是合法 UTF-8 字节** | **仓内**被本链启动器拉起的 `powershell.exe` |
| **捕获侧（读字节的一侧）** | `tools/lib/ps-decode.cjs` → `decodePsOutput(buf)` / `decodePsStderr(err)` | 先 UTF-8；**含 U+FFFD 才**按 GBK 重解；GBK 也坏 ⇒ 退回 UTF-8；小 ICU ⇒ 降级 `gb18030`；**永不抛** | **任何** PS 子进程输出（仓内 + 外部 + 历史脚本） |

### 3.2 为什么两层都要（不是冗余）

- 只做**捕获侧**：外部/历史 `.ps1` 仍是 GBK，靠回退兜底，但**残余歧义**存在（见 3.4）。
- 只做**源侧**：只能覆盖仓内这一个脚本；任何别的 PS 输出继续乱码。
- **两层都在**：仓内路径**零歧义**（源侧就是 UTF-8，捕获侧第 2 步直接命中）；仓外路径**有兜底**（GBK 回退）。

### 3.3 判据（逐字写死，禁止启发式猜测）

与 `tools/lib/ps-decode.cjs` 文件头判据**逐条同构**（Node 侧 1–7 全用；PS 侧工具用其 .NET 等效形，见 §3.5）：

```
1) 若输入是 string          ⇒ 原样返回（不二次解码）
2) utf8 = TextDecoder('utf-8').decode(buf)
3) 若 utf8 不含 U+FFFD        ⇒ 返回 utf8        // 纯 ASCII 与合法 UTF-8 中文都走这里
4) gbk  = TextDecoder('gbk').decode(buf)
5) 若 gbk 仍含 U+FFFD        ⇒ 返回 utf8        // 双坏不制造二次伤害
6) 否则                      ⇒ 返回 gbk
7) TextDecoder('gbk') 不可用 ⇒ 降级 'gb18030'；再不可用 ⇒ 纯 UTF-8
```

**永不抛**是硬约束：解码失败绝不能盖掉真实错误（工具/回退层任何一步异常 ⇒ 退回已有最好结果，不向调用方抛）。

### 3.4 残余歧义（不假装没有）

一段 **GBK 字节恰好也是合法 UTF-8** 时，第 3 步不会产生 U+FFFD ⇒ 会按 UTF-8 解（可能解成别字）。
这是「先 UTF-8 后 GBK」策略的**固有代价**。根治手段是**源侧统一**（已在 `start-sandbox-electron.ps1` 落地）；回退层只是**兜底**。
⇒ 所以跑批器 `!!` 端口残留告警行的 **ASCII 镜像**（`[ascii port=… still=… pids=… rounds=…]`）不是装饰，是**最后一道可读性保险**——任何代码页下关键四项（端口号 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次）都可读。

### 3.5 .NET/PowerShell 侧的可移植性事实（C20 新增）

- `[Text.Encoding]::GetEncoding(936)` 在 **PS5.1（.NET Framework）原生可用**；在 **pwsh 7（.NET Core）默认抛异常**（需 CodePages 包）。
- ⇒ PS 侧解码必须 **try/catch 降级**：拿不到 gbk ⇒ 按 UTF-8 结果输出，**不抛**——与 `ps-decode.cjs` 的小 ICU 回退（3.3 第 7 步）**同构**。
- `Write-Host` 走宿主 UI（WriteConsole 类 Unicode API），**不经 `[Console]::OutputEncoding` 字节层** ⇒ 在 chcp 936 的控制台里也能正确显示中文（`read-run-log.ps1` 选它的原因）。
  代价：PS5.1 下 `>` 重定向接不走 `Write-Host` 输出 ⇒ 该工具定位 = **人眼看**；要转发就先按 §2 场景 3 落盘。

---

## 4. 改 `.ps1` 的铁律（phase92 同根因，勿再踩）

- **必须保 UTF-8 BOM**：PS5.1 读**无 BOM** 的 UTF-8 `.ps1` 会按 GBK 读 ⇒ 吞 LF、读坏中文注释 ⇒ 端口漂 / 多实例假红。
- **必须纯 LF**（CRLF 计数 0）；改动用**字节级插入**，改后自检 `BOM=true / crlf=0`。
- **必须用 `::new($false)`**：带 BOM 写法（`new($true)` 或 `UTF8` 别名）会污染首行并让 `pid=` 正则失效。

### 4.1 换行口径：从「人工纪律」升级为「仓库级保证 + 纪律双保险」（C21 新增）

仓根 `.gitattributes` 已落库一行规则（**本仓唯一的仓级换行约束**）：

```gitattributes
*.ps1 text eol=lf
```

| 层 | 谁保证 | 覆盖什么 |
|---|---|---|
| **仓库级保证（新）** | 仓根 `.gitattributes` 的 `*.ps1 text eol=lf` | **任何机器**上的 checkout / clone：`.ps1` 恒落 **LF**；且日后提交的 CRLF `.ps1` 会被规范化入库 |
| **纪律双保险（保留）** | §4 的三条铁律 + 跑批器自测 `⑩ .ps1 仍为纯 LF（CRLF 计数=0）` | 人工改完的自检，以及**属性尚未入库时**的兜底 |

**为什么必须是 `.gitattributes` 而不是 `core.autocrlf`**：本机 `core.autocrlf=true` 来自 **system 级**
（`--local` / `--global` 皆空）⇒ 改本地 config 既越权又不可移植（换机器即失效）；
`.gitattributes` 的属性优先级最高，是唯一**可入库、跨机生效**的修法。**禁改 `core.autocrlf`（任何级别）。**

**范围**：**只管 `*.ps1`**。仓内其它文件类型（`.md` / `.json` / `.cjs` / `.ts`）落 CRLF 无功能风险，
不纳入约束——避免 `git add --renormalize` 波及全仓历史文件、放大 blast radius。

**BOM 与 EOL 是两个正交维度**：`.gitattributes` 的 `text` 属性**只管换行，不碰 BOM**（git 从不剥 BOM）
⇒ 「保 BOM」与「纯 LF」互不冲突，两条都要守，但**互不替代**（修 CRLF 修不掉 BOM 缺失；加 BOM 也管不住换行）。

**⚠ 已知非阻塞项**：`core.autocrlf=true` 会把 `.gitattributes` **自身**在别的机器上重写成 CRLF。
实测 git **解析 CRLF 形式的 `.gitattributes` 完全正常**（属性照常生效；垃圾覆盖后强制重写，`.ps1` 仍落 LF），
但 git 会在 `git add` 时打印一行 `LF will be replaced by CRLF the next time Git touches it`（**仅提示，无功能影响**）。
若日后想连这条提示也消除，可再加一行自指规则 `.gitattributes text eol=lf`——**C21 未加**，以保持
「只管 `.ps1`」的范围裁定不扩大；此项留给后续链/人工裁决。

**CRLF 影响面（阶段 1 判定 · 官方级复现由链环 3 出清单）**：仓内既有断言中，CRLF 落盘的 `.ps1`
**只有一处真破**——跑批器自测 `tools/run-gui-suites-selftest.cjs` 的 `⑩ .ps1 仍为纯 LF（CRLF 计数=0）`；
其余路径（`pid=` 正则、`killed:` 行、`!!` 告警字段切分、`ps-decode` 解码层、闸门 sha256/CAS、
`get-window-icon.ps1` 的 PNG 产物）经实测均**不敏感**。逐条判定见 `docs/relay/stage-1-inventory.md` §3。

**换行自检的落盘思路（只增不改 · 本环未落地）**：仓内**已有**该断言（自测 `⑩`），故**无需新增**；
若日后要在 `tools/` 侧再加一道（如「所有 tracked `.ps1` 的 CRLF 计数=0」汇总断言），
口径必须是**只增断言、不放宽/删除任何既有断言**，且属**独立写集**（C21 环 2 写集不含 `tools/`，本环零改）。

---

## 5. 只读工具 `tools/read-run-log.ps1` 用法

```powershell
# 读默认产物（$ECCLAW_LOG_DIR 或 C:/Temp/ecclaw-verify 下的 gui-summary.txt）：
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/read-run-log.ps1
# 列产物清单（gui-*/fixture-* 及大小）：
pwsh -NoProfile -File tools/read-run-log.ps1 -All
# 读指定文件（相对名自动在 LOG_DIR 下找）：
pwsh -NoProfile -File tools/read-run-log.ps1 -Path gui-phase95.log
```

行为 = §3.3 判据的 .NET 版（§3.5 可移植性规则内建）：**UTF-8 优先，无 U+FFFD 即采用；有则试 codepage 936 回退（try/catch）；双坏退回 UTF-8；永不抛**。输出走 `Write-Host`。零依赖、零写侧改动、只读。

---

## 6. 关联文件与基线

| 项 | 位置 |
|---|---|
| Node 侧解码单一真源 | `tools/lib/ps-decode.cjs`（判据 5 步注释 = 本文 §3.3 的 7 步同构形） |
| 源侧 UTF-8 钉死点 | `tools/start-sandbox-electron.ps1` L19 |
| 只读工具 | `tools/read-run-log.ps1` |
| 被读产物 | `$ECCLAW_LOG_DIR`（缺省 `C:/Temp/ecclaw-verify`）下 `gui-summary.txt` / `gui-<suite>.log` / `gui-run-scope.json` / `gui-run-abort.json` / `fixture-generation.json` / `fixture-<port>.err.log` |
| 历史链证据（不复述口径，只引用） | `docs/relay/stage-4-inventory.md`（C19 末环）· `docs/relay/stage-1-inventory.md`（C20 裁定 R1–R7） |
| C21 换行口径链证据 | `docs/relay/stage-1-inventory.md`（影响面逐条判定 · 同名文件已被 C21 覆盖，副本见 `stage-1-c20-inventory.md`）· `docs/relay/stage-2-inventory.md`（`.gitattributes` 落地 + SOP 增补 + 零漂移复核） |
| 仓级换行约束 | 仓根 `.gitattributes`（`*.ps1 text eol=lf`）——唯一真源，本表与 §4.1 都不重复定义规则 |
| 基线 | 跑批器自测 142/0 · 差分器自测 72/0 · L1 3263 PASS / 8 FAIL / 5 SKIP（107 套 · C13 run191）· MCP 27 · 新增依赖 0 |

---

## 7. C28 追加：双轴常驻判据 + 本链 mojibake 判据（append-only · 既有行一字未改）

> 本节是 C28 链（`relay-chain-20261205-090159`）对本文的**追加**：§1–§6 的既有行**一字未改**，
> 只在末尾新增本节。链证据：`docs/relay/stage-1-inventory.md`（普查与裁定）· `docs/relay/stage-2-inventory.md`（落地与实测）。

### 7.1 C27 结论（方向 A：PS → Node）

- **机制**：PS 5.1 的中文输出（stdout / stderr）按**控制台输出编码**出字节（本机 = 936 / gb2312 ⇒ GBK 字节）；
  Node 侧若用 `encoding: 'utf8'` 捕获 ⇒ 得到 **U+FFFD** 替换字符 ⇒ **原始字节不可恢复**（解码器已把字节丢掉，只剩替换符）
  ⇒ 这叫「**毁字节**」，与「解码口径不对但字节还在」是两回事。
- **修法（唯一）**：**Buffer 捕获**（原始字节可恢复）+ 仓内既有解码层 `tools/lib/ps-decode.cjs`
  （utf8-first → 无 U+FFFD 即采用 → 有则 codepage 936 回退 → 双坏退回 UTF-8 → **永不抛**）。
  `tools/lib/ps-decode.cjs` 的语义**一字未改**（改它会让既有消费者漂移）。
- **C27 已落地**：`tools/fixture-guard.cjs` 的 PS 捕获点改为 buffer + 解码层；新增只增断言文件
  `tools/ps-decode-selftest.cjs`（7 组 34 条）。**C28 落地**：缺陷卡 A —— `tools/suites/phase89-e2e.cjs`
  的 `powershell.exe` 捕获点由 utf8 硬解改为 **Buffer 捕获 + `decodePsOutput` / `decodePsStderr`**；
  该套件其余断言语义（图标取位图 / `NO_ELECTRON_WINDOW` / `SAVED` 分支）逐字未动。

### 7.2 双轴口径（升为**常驻**判据）

| 轴 | 方向 | 症状 | **正确判据** | 修法 |
|---|---|---|---|---|
| **A** | **PS → Node**（Node 捕获 PS 的输出） | **U+FFFD** 替换字符 | 「含 U+FFFD」**可**作症状信号（字节已丢，不可恢复） | Buffer 捕获 + `decodePsOutput` / `decodePsStderr`（§7.1） |
| **D** | **CLI → PS**（PS 捕获 CLI 子进程的输出） | **mojibake**（乱码文本，但**零** U+FFFD） | **「能否还原出原中文」**（往返相等）——**禁用**「含 U+FFFD」 | 字节忠实捕获（主路线 R-A）；回退 R-C（见 §7.3） |

**为什么 D 轴不能用 U+FFFD 当判据**（C28 实测钉死）：D 轴的毁信息发生在**父进程的解码口径**上——
CLI 子进程出的是 **UTF-8** 字节，PS 父进程按**自己的**控制台输出编码（本机 936）去解 ⇒ 得到 mojibake 字符串，
再由父进程按 UTF-8 落盘 ⇒ 产物是一个**完全合法**的 UTF-8 文件（环 1 实测 4521 字节 / 1997 个高位字节 /
**U+FFFD 计数 = 0** / 首串 CJK 码点 U+941C U+951B U+5825），内容却全是乱码。
⇒ 「文件是合法 UTF-8」「不含 U+FFFD」**都不能**证明内容正确；**唯一**有效的判据是
**把内容还原回原中文并逐字比较（round-trip equality）**。

**历史产物不可修复**：既有 `docs/relay/relay-spawn-output/*.txt` 用 GBK 回编码还原仍留 49 / 48 个问号
⇒ 字节已在历史链路中丢失 ⇒ 判据只能**向前看**新产物，不能回头"修"旧文件。

### 7.3 驱动层捕获口径（`docs/relay/*.ps1`）

| 路线 | 形态 | 裁定 |
|---|---|---|
| **R-A** | `.NET Process` + `RedirectStandardOutput/Error` + 从 `BaseStream` 读**原始字节** + 逐行 **UTF-8 优先 / 936 回退** | **主路线**（环 1 裁定） |
| **R-C** | 捕获前把 `[Console]::OutputEncoding` 设为 UTF-8 | **回退路线**（宿主不支持 R-A 时） |
| **R-B** | `cmd /c` shell 重定向 | **驳回**（改退出码语义 + 引入 shell 引号风险） |

- 落点：`docs/relay/relay-spawn.ps1` 的 **C28 捕获助手块**
  （`Decode-CapturedBytes` / `New-CapturedLine` / `Add-CapturedChunk` / `Invoke-CapturedProcess`）；
  效果：`docs/relay/relay-spawn-output/<sessionId>.txt` 里的中文**可还原**（往返相等），不再 mojibake。
- **兼容面不动**：session_id / thread_id 正则、退出码 2/3/4/0、`SPAWN_OUTPUT` 末 20 行回显、
  `SPAWN_PERMIT ok nonce=(\w+)`、UTF-8 无 BOM 落盘 —— 逐字保留（由自测 D1 组钉住）。
- **字节纪律**：驱动与新增 `.ps1` 自测均为 **LF（CRLF=0）+ 无 BOM + 纯 ASCII**（§4）；
  引入中文的 `.ps1` 才必须补 UTF-8 BOM。

### 7.4 断言装置（只增）

| 装置 | 规模 | 覆盖 |
|---|---|---|
| `tools/relay-capture-encoding-selftest.ps1` | **30 条** | 字节忠实捕获 / 退出码 / 尾随 CR 丢弃 / **cp936 父进程下旧形态仍是 mojibake（对照）** / 驱动兼容面逐字保留 / 驱动字节纪律 |
| `tools/relay-capture-encoding-selftest.cjs` | **38 条** | 封装上述 `.ps1` + 缺陷卡 A 源级守卫 + 真机 cp936 stdout/stderr **往返相等** + 中文路径夹具 + 本文件自守 |

跑法：`pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1`
与 `node tools/relay-capture-encoding-selftest.cjs`（退出码 0 = 全过）。

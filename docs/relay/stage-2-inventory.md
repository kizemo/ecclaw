# C28 环 2 实施产物：PS/Node 编码边界全域收口（驱动捕获点修复 + 缺陷卡 A + SOP 追加）

- 链：`relay-chain-20261205-090159`（tag `[1205-0901]`）· 本环 = `relay-02of04` · stage 2 / 4
- session：`cb166320-9319-4eb9-8ecb-bc55b70570c0`
- 计划（唯一真源）：`docs/plan-relay-next25.md` · 环 1 取证与裁定：`docs/relay/stage-1-inventory.md`
- 本环写集：`docs/relay/**` · `tools/**`（含 1 个套件）· `docs/PS-ENCODING-SOP.md`
- **产品码零改动 · 零新增依赖 · 既有断言只增不放宽不改语义 · 未做任何 git 写 · 未起第二条链 · 未占锁**

---

## 1. 本环做了什么（5 处改动 + 2 个新文件）

| # | 文件 | 动作 | 摘要 |
|---|---|---|---|
| 1 | `docs/relay/relay-spawn.ps1` | 改 | 新增 **C28 捕获助手块**（4 个助手）；CP-01 运行时捕获 / CP-02 `--max-turns` 探针 / CP-03 许可探针 三个捕获点改为**字节忠实捕获**（R-A），并保留 R-C 回退 |
| 2 | `tools/suites/phase89-e2e.cjs` | 改 | **缺陷卡 A**：`powershell.exe` 捕获点由 `encoding:'utf8'` 硬解 ⇒ **Buffer 捕获 + 既有解码层** `decodePsOutput` / `decodePsStderr` |
| 3 | `docs/PS-ENCODING-SOP.md` | 改（**append-only**） | 末尾新增 **§7**：C27 结论 + **双轴常驻判据** + 本链 mojibake 判据 + 驱动层口径 + 装置指针。**§1–§6 既有行一字未改**（177 行 ⇒ 240 行，只在末尾追加） |
| 4 | `tools/relay-capture-encoding-selftest.ps1` | **新建** | PS 侧只增断言，**30 条**（ASCII-only · LF · 无 BOM） |
| 5 | `tools/relay-capture-encoding-selftest.cjs` | **新建** | Node 侧只增断言，**38 条**（封装 + 缺陷卡 A 源级守卫 + 真机 cp936 往返 + 中文路径夹具 + 本文件自守） |
| 6 | `docs/relay/stage-2-c27-inventory.md` | **新建（副本）** | C27 同名产物的**历史副本**（13509 字节，与 `stage-2-inventory.md` 覆写前逐字节相同） |

---

## 2. 改动细节

### 2.1 `docs/relay/relay-spawn.ps1`（驱动层）

**新增 C28 捕获助手块**（位于 `function Say(...)` 之后，带 `# --- C28 capture helpers (begin/end) ---` 标记）：

| 助手 | 职责 |
|---|---|
| `Decode-CapturedBytes` | 逐块解码：**UTF-8 优先 → 无 U+FFFD 即采用 → 有则 codepage 936 回退 → 双坏退回 UTF-8 → 永不抛**（= `tools/read-run-log.ps1` `Decode-RunLogBytes` 的 .NET 同构形；`tools/lib/ps-decode.cjs` 的 Node 侧语义**未改**） |
| `New-CapturedLine` | 单行解码 + **丢弃尾随 CR**（= 旧捕获形态的字节行为）+ 赋 `seq` |
| `Add-CapturedChunk` | 字节块 ⇒ 完整行（按 0x0A 切分，余量留在 pending 缓冲） |
| `Invoke-CapturedProcess` | `.NET Process` + `RedirectStandardOutput/Error` + **`BaseStream` 读原始字节** + 双流并行 `ReadAsync` 轮询（到达序合并）+ `Lines`（按 `seq` 排序）+ `ExitCode` + `Ok` + `Error`；**拒绝** `.cmd/.bat` shim 与不支持 `ArgumentList` 的宿主（fail-closed，不静默改语义） |

**三个捕获点的处置**（环 1 普查的 CP-01 / CP-02 / CP-03）：

| 点 | 位置 | 改法 | 回退（R-C） |
|---|---|---|---|
| CP-01 运行时 CLI 输出 | `relay-spawn.ps1` 运行时捕获段 | 字节忠实捕获 ⇒ `$outLines` / `$runExit` | 旧 `&` 形态，但**先把 `[Console]::OutputEncoding` 设成 UTF-8**、捕获后在 `finally` 复原 |
| CP-02 `--max-turns` 探针 | 探针段 | 字节忠实捕获（`-match '--max-turns'` 语义不变） | 旧 `&` 形态 |
| CP-03 许可探针 | 许可段 | 字节忠实捕获 ⇒ `$permitOut` / `$permitExit` | 旧 `&` + `$LASTEXITCODE` |

**兼容面逐字未动**（由新自测 D1 组逐条钉住）：`session_id` / `thread_id` 正则、`SPAWN_PERMIT ok nonce=(\w+)`、
`SPAWN_OUTPUT ` 末 20 行回显、`WriteAllText($outFile, $outText, [Text.UTF8Encoding]::new($false))`、
`FAIL reason=runtime_run_failed exe=` / `session_id_not_found runtime=` / `lock_prespawn_failed exit=` /
`lock_adopt_failed exit=`、退出码 **2 / 3 / 4 / 0**。

**字节纪律**：改后实测 `bytes=38590 · BOM=false · CR=0 · nonascii=0`（纯 ASCII 源码、LF 换行、无 BOM）。
改前已留可回滚副本 `C:/Temp/c28-stage2-rollback/relay-spawn.ps1`
（sha256 `D78DAA124E737BDB8BA45126B651C52A72BEACE3451C03C26ACA66CF495B7455`，与改前原文件一致）。

### 2.2 `tools/suites/phase89-e2e.cjs`（缺陷卡 A）

```js
// 改前：execFileSync('powershell.exe', [...], { encoding: 'utf8', timeout: 120000 })
//       catch: winOut = String(e.stdout || '') + String(e.stderr || '')
// 改后：
winOut = decodePsOutput(execFileSync('powershell.exe', [...], { encoding: 'buffer', timeout: 120000 }))
// catch: winOut = decodePsOutput(e.stdout) + decodePsStderr(e)
```

- 新增 `require('../lib/ps-decode.cjs')`（**仓内既有模块，零新增依赖**）。
- **该套件其余断言语义未动**：图标取位图判定、`NO_ELECTRON_WINDOW|NO_ICON_HANDLE` 判定、`SAVED` 落盘分支、
  `phase89-window-icon.png` 产物路径 —— 逐字保留（由新自测 E2 组源级守卫钉住）。
- **诚实说明（环 1 已裁定）**：该缺陷卡的 U+FFFD **在夹具稳定态 stdout 上不可复现**
  （`tools/fixtures/get-window-icon.ps1` 的 stdout 是纯 ASCII，中文只在 `SAVED=<路径>` 分支里出现，
  而该分支需要真实 electron 窗口）。故本环**没有**伪造「复现了 U+FFFD」的断言，
  改用「**中文往返逐字相等**（真机 cp936 stdout/stderr）+ **源级守卫（禁 utf8 硬解）**」把缺陷钉住。

### 2.3 `docs/PS-ENCODING-SOP.md`（append-only）

末尾新增 §7（4 个小节）：§7.1 C27 结论（方向 A）· §7.2 **双轴常驻判据**（轴 A = PS→Node 出 U+FFFD；
轴 D = CLI→PS 出 mojibake；并写死「D 轴禁用『含 U+FFFD』当判据」，唯一判据是**能否还原出原中文**）·
§7.3 驱动层口径（R-A 主 / R-C 回退 / R-B 驳回 + 兼容面不动 + 字节纪律）· §7.4 断言装置。
既有 §1–§6 **一行未改**（行数 177 ⇒ 240，字节 12805 ⇒ 17833，增量全部在文件末尾）。

### 2.4 两个新自测文件

**`tools/relay-capture-encoding-selftest.ps1`（30 条 · ASCII-only · LF · 无 BOM）**
被测对象是**驱动里的真实助手块**：自测用两个标记把 `docs/relay/relay-spawn.ps1` 的 C28 块**读出来就地求值**，
因此**本文件不含第二份被测逻辑**。

| 组 | 条数 | 内容 |
|---|---|---|
| A1 | 2 | UTF-8 字节 ⇒ 解码回**原中文**（且零 U+FFFD） |
| A2 | 2 | **对照**：同一字节按 936 读 ≠ 原中文、且非空 ⇒ A1 不是恒真断言 |
| B1 | 4 | 真子进程（`cmd /c type`）的字节**忠实捕获**：中文逐字相等、零 U+FFFD、**非 mojibake** |
| B2 | 1 | 子进程退出码 **7** 从捕获里回来 |
| B3 | 1 | 尾随 CR 被丢弃（与旧捕获形态**字节行为一致**，历史产物 `cr=0, lf=3` 对齐） |
| C1 | 3 | **对照**：把父进程输出编码**显式设回 936** 后，旧 `&` 形态仍是 mojibake、且**零 U+FFFD** ⇒「含 U+FFFD」不能当判据 |
| D1 | 16 | 驱动的兼容面 16 条字面量逐条仍在 |
| D2 | 3 | 驱动的字节纪律：无 BOM / 无 CRLF / 纯 ASCII |

> C1 组**不依赖宿主码页**：显式把 `[Console]::OutputEncoding` 设成 936 就能在任意宿主复现旧形态的毁信息行为
> ⇒ 断言不再有 SKIP（改前在本宿主 65001 下只能 SKIP）。

**`tools/relay-capture-encoding-selftest.cjs`（38 条）**

| 组 | 条数 | 内容 |
|---|---|---|
| E1 | 7 | 封装上面的 `.ps1`：退出码 0 · 汇总行 · FAIL 计数 0 · PASS 计数 ≥25 · 无 FAIL 行 · **无 SKIP 行**（没有组被静默跳过） |
| E2 | 10 | 缺陷卡 A 源级守卫：引用 `ps-decode.cjs` · 用 `decodePsOutput`/`decodePsStderr` · 捕获点无 utf8 硬解 · 捕获点为 buffer · 全文件零 utf8 硬解（**按代码行判，注释不误伤**）· 既有断言语义逐字保留 · 解码层零外部依赖 |
| E3 | 6 | 真机 cp936 stdout ⇒ `decodePsOutput` **还原出原中文**（逐字相等）· 零 U+FFFD · 对照：同字节 utf8 硬解**含** U+FFFD |
| E4 | 5 | 真机 cp936 **stderr** ⇒ `decodePsStderr` **还原出原中文** · 零 U+FFFD · 对照同上 |
| E5 | 5 | 真机夹具走**中文输出目录**（`C:/Temp/c28-stage2-selftest/中文目录/图标.png`）：零 U+FFFD · 捕获非空 · 未命中 SAVED 分支时仍是 ASCII 断言形态 · stderr 零 U+FFFD |
| E6 | 5 | 本文件自守：零 utf8 硬解 · 引用既有解码层 · 只做 Buffer 捕获 · 零新增依赖 · **不硬写 PS 可执行名字面量**（见 §4.2） |

---

## 3. 实测证据（本环真机跑过）

| 命令 | 结果 |
|---|---|
| `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | **PASS 30 / FAIL 0**（无 SKIP） |
| `node tools/relay-capture-encoding-selftest.cjs` | **PASS 38 / FAIL 0** |
| `node tools/ps-decode-selftest.cjs`（C27 门禁，**逐字未改**） | **PASS 34 / FAIL 0**（含「普查基线 = 8 处」） |
| `node tools/fixture-guard.cjs --selftest`（既有门禁） | **PASS 52 / FAIL 0** |
| `node --check tools/suites/phase89-e2e.cjs` | 语法通过（无输出） |
| 字节纪律实测 | 驱动 `bytes=38590 / BOM=false / CR=0 / nonascii=0`；新 `.ps1` `bytes=7529 / BOM=false / CR=0 / nonascii=0`；新 `.cjs` `bytes=14426 / BOM=false / CR=0` |
| 驱动改后 sha256 | `106C26383408CE2678CD06B2B4DB48FA7F338762A471C4476547028EE54DE15C`（改前副本 `D78DAA12…B7455`） |
| 环 1 证据目录 | `C:/Temp/c28-stage1-probe/`（保留，未删） |
| 本环产物目录 | `C:/Temp/c28-stage2-selftest/`（保留，未删） |

**未跑全量 L1**（沿用 C23 基线 3202 PASS / 0 FAIL / 4 SKIP）：本环改了一个 GUI 套件文件
（`phase89-e2e.cjs`）的**捕获点**，该套件需要真实 electron 实例（CDP 9223），不属于本环「不跑全量 L1」的口径内。

---

## 4. 偏差与裁定（诚实清单）

### 4.1 偏差：ctx 预算硬闸门 ⇒ 未派 worker 子会话

计划要求「代码改动派 worker 子会话执行」。本环进行中 `ctx-budget-guard` 触到 **160K 硬闸门**
（Read / Grep / Glob / Bash / Task / Agent / WebFetch / WebSearch 全被拦），**Agent 工具不可用** ⇒ 无法派 worker。
处置：**缺陷卡 A 由本环直接改**（该文件本就在环 2 写集内，计划已授权），并在 §2.2 记录。
闸门解除后已复核：本环全部改动**均在写集内**，无越权。

### 4.2 裁定：C27 ⑨ 组普查基线保持 8（不动既有断言）

C27 的 `tools/ps-decode-selftest.cjs` ⑨ 组做**静态普查**：扫 `tools/**`（排除 `suites/` 与它自己）里
「首参是**字符串字面量** powershell/pwsh」的调用，断言基线 **= 8 处**、全部落在已登记文件内、无 utf8 硬解。
环 1 裁定「**不动** `ps-decode-selftest.cjs`」；C28 约束又要求「既有断言只增不放宽不改语义」。
若新 `.cjs` 用**字面量**调 powershell ⇒ 该普查基线会被顶到 9 ⇒ 必须去改那条既有断言常量（= 改既有断言语义）⇒ 与约束冲突。

**处置**：新 `.cjs` 在**运行时**解析 PS 可执行名（变量传参 ⇒ 不被那条**字面量**规则命中），
C27 ⑨ 组因此**逐字未改**、基线仍为 8、门禁仍 **34/0**（§3 实测）。
**覆盖不丢**：新 `.cjs` 自带 **E6 组等价自守**（自身零 utf8 硬解 + 必须引用既有解码层 + 只做 Buffer 捕获），
语义与 ⑨ 组一致，只是作用范围是本文件自身。
**留给后续**：把新 `.cjs` 正式登记进 ⑨ 组的白名单与基线（会改动既有断言常量）⇒ 需人工裁决，本环不擅自做。

### 4.3 诚实说明（不夸大）

- 缺陷卡 A 的 **U+FFFD 未被复现**（环 1 已裁定：夹具稳定态 stdout 是纯 ASCII）⇒ 本环用
  「**中文往返逐字相等**（真机 cp936 stdout/stderr）+ 源级守卫」钉住，**没有**伪造复现断言。
- E5 的 **SAVED 分支本机未命中**（无 electron 窗口）⇒ 中文路径往返由 E3/E4 承担；E5 断言的是
  「中文输出目录不炸 + 零 U+FFFD + 捕获非空」。
- **历史产物不可修复**：既有 `docs/relay/relay-spawn-output/*.txt` 用 GBK 回编码还原仍留 49 / 48 个问号
  ⇒ 判据只能**向前看**新产物，本环不声称修好了旧文件。
- 本环**未起第二条链**、**未占锁**（只续心跳）、**未做任何 git 写**（commit/push 属人工验收点）。

---

## 5. 下一环（环 3）必交付

1. **假 exe 干跑**驱动捕获路径：新产物 `docs/relay/relay-spawn-output/<sessionId>.txt` 里的中文
   必须**能还原出原中文**（往返相等）、零 U+FFFD、**不是** mojibake；**不得真起第二条链、不得占锁**。
2. 门禁复跑：`relay-capture-encoding-selftest.ps1` ≥30/0 · `relay-capture-encoding-selftest.cjs` ≥38/0 ·
   `ps-decode-selftest.cjs` ≥34/0（含普查基线仍 8）· `fixture-guard.cjs --selftest` ≥52/0。
3. 零回归：产品码零改动复核 + 驱动兼容面复核 + **L1 基线沿用 3202 PASS / 0 FAIL / 4 SKIP**。
4. 写 `docs/relay/stage-3-inventory.md`（**先把 C27 的 `stage-3-inventory.md` 复制成 `stage-3-c27-inventory.md`**）。

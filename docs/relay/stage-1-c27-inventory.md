# C27 · 环 1 · 取证与口径裁定（零改动）

> 链：`relay-chain-20261205-001108` · 环 `relay-01of04` · 阶段 1 / 4
> 会话：`cebf8fe7-7ad8-4d4b-87e3-43490fdeb9f4` · 起链 2026-12-05 00:11
> 目标：仓内 PS 捕获点普查 + **字节级回解判定**（C20 方法论）
> 写集声明：本环**只落本产物**（`docs/relay/stage-1-inventory.md`）+ 归档副本 + 台账 patch；
> **产品码 / 套件 / `.ps1` / `tools/**` 零改动**（环 1 = 取证与口径裁定）。

---

## 0. 归档先行

| 项 | 值 |
|---|---|
| C26 同名产物 | `docs/relay/stage-1-inventory.md`（C26 · 2026-12-04 21:37 · 23735 B） |
| 归档副本 | `docs/relay/stage-1-c26-inventory.md`（**复制，不删原件**） |
| sha256（两份逐字相同） | `04e216e6b80bf44dcf04380c3914f82f4df3ee421b330968cb9ece36d65ab361` |

---

## 1. 判定方法论（复述 · C20 沿用 · 本环已落地为可复现探针）

1. **造真机非 ASCII 产出**：真机 `powershell.exe`（本机 **5.1.26100.9818**）在 `[Console]::OutputEncoding=[Text.Encoding]::GetEncoding(936)` 下写出 **cp936 字节**。
   本机默认 `[Console]::OutputEncoding` 实测 = **`gb2312/936`** ⇒ **不显式设编码的 PS5.1 输出天然是 GBK 字节**。
2. **同款选项捕获**：在 Node 侧用**待判定捕获点的同款选项**捕获它。
3. **逐字节比对**：① 期望原中文 ② 实际拿到的字符串 ③ 串里是否含 U+FFFD。
4. **判据**：
   - **毁字节** = 实际串含 U+FFFD **且** 原始字节已不可从该字符串恢复；
   - **不毁字节** = 拿到的就是原文（或该点本就只取 ASCII 字段，GBK 字节不参与判定）⇒ **逐字不变，不得顺手改**。
5. **可复现证据**：探针脚本 + 输出落 `C:\Temp\c27-stage1-probe\`（**红线：不删**）。

### 1.1 本环实测证据（真机 · 15/15 PASS）

| 探针 | 断言 | 实测 |
|---|---|---|
| 路径 | `C:\Temp\c27-stage1-probe\probe-c27.cjs` · 输出 `probe-c27.out.txt` | `FAIL 0`（15 PASS） |
| P0 | PS 版本 / 默认输出编码 | `5.1.26100.9818` · `gb2312/936` |
| P1 | 原始 stdout 字节 | 14 B：`D6 D0 CE C4 C2 B7 BE B6 B2 E2 CA D4 0D 0A` ⇒ **cp936「中文路径测试」**；按 GBK 解 = 原中文 ✓ |
| P2 | **形态 A**（`encoding:'utf8'`） | 拿到 `"����·������\r\n"`，**U+FFFD × 10**；回编码 ≠ 原字节 ⇒ **毁字节** |
| P3 | **形态 B**（`encoding:'buffer'` + `decodePsOutput`） | `"中文路径测试\r\n"`，**无 U+FFFD** ✓ |
| P4 | stderr 通道 | 原始 337 B GBK；`decodePsStderr` ⇒ 原中文无 U+FFFD ✓；utf8 硬解 ⇒ **U+FFFD × 42** |
| P5 | **fixture-guard 真实脚本形状**（`pid\|name\|creationDate\|commandLine`，命令行含中文） | 形态 A ⇒ `U+FFFD`；形态 B ⇒ `"…中文路径测试"`；两者**结果不同** ⇒ 形态 A 确实丢信息 |
| P5b | ASCII 命令行对照（本仓真实夹具形态） | 形态 A 与形态 B **逐字相同**、与原字节 hex **完全一致** ⇒ **零回归证据** |
| P6 | `execFileSync` **默认 stdio** 的 stderr 语义 | `e.stderr` **仍被捕获**且已是 utf8 硬解结果（**U+FFFD**），同时又回显父控制台 ⇒ 形态 A **连 stderr 一起毁** |
| P7 | 不设 `encoding` | 返回值类型 = **Buffer**（未经解码 ⇒ 不存在字符串毁字节） |

### 1.2 判定采用「双轴」口径（本环裁定）

初查线索里「疑似真毁字节点」只有一个，但单轴判定会漏判/过判。本环把判定拆成两轴，**两轴都写进清单**：

| 轴 | 问什么 | 取值 |
|---|---|---|
| **轴 1 · 机制轴** | 这个捕获点的**选项形态**有没有把 PS 字节变成不可逆的 U+FFFD？ | `具备`（形态 A：`encoding:'utf8'` / Buffer `.toString()`）/ `不具备`（形态 B：buffer + 解码层）/ `不适用`（无捕获） |
| **轴 2 · 暴露轴** | 该点**当前实际输出**里有没有非 ASCII 字节参与判定？ | `有` / `无`（本仓当前 ASCII 路径 ⇒ 暴露 = 0） |

**修复口径 = 轴 1 具备毁字节能力，且该点捕获的内容**合法可能含非 ASCII**（GBK 字节确实参与判定）**。
轴 1 具备但轴 2 = 无 ⇒ 该点**只取 ASCII 字段 ⇒ 不毁字节（实质）⇒ 登记但不改**（符合「不毁字节的既有正确点逐字不变，不得顺手改」）。

---

## 2. 捕获点穷举清单（全仓 · 逐条给判据）

### 2.1 穷举口径（怎么扫的）

- 主扫描（全仓 `*.{cjs,mjs,js,ts,tsx}`）：`execFileSync|spawnSync|execSync|spawn(|execFile(|fork(` × `powershell|pwsh` 交叉；
- 补扫描：`*.ps1` 出现在 JS/TS 调用实参里的位置（捕捉「exe 名是变量」的间接调用）；
- 补扫描：`electron/` `src/` `resources/`（`scripts/` **目录不存在**）的 `child_process` 使用点；
- 排除：`docs/relay/*.ps1`（装置脚本，**禁止触碰**）· `tools/read-run-log.ps1`（**`.ps1` 零字节红线**）。

### 2.2 清单 · 仓内工具（非套件）

| # | 文件:行 | 调用形态 | 捕获选项 | 是否解码 | 轴 1 | 轴 2 | **判定** |
|---|---|---|---|---|---|---|---|
| T1 | `tools/fixture-guard.cjs:156` | `execFileSync('powershell.exe', ['-NoProfile','-Command', script])` | **`encoding:'utf8'`**（默认 stdio） | ❌ 否 | **具备** | 无（当前 ASCII） | 🔴 **毁字节 · 要修**（唯一） |
| T2 | `tools/fixture-guard.cjs:261` | `execFileSync('taskkill', ['/PID',…,'/F'])` | `encoding:'utf8'` | ❌ | 不适用 | — | ⚪ **非 PS** ⇒ 不在范围 |
| T3 | `tools/lib/launch-sandbox-instance.cjs:75` | `execFileSync('powershell.exe', args)` | `encoding:'buffer'` + `stdio` pipe | ✅ `decodePsOutput` / `decodePsStderr` | 不具备 | — | 🟢 **不毁字节**（C19 已修 · 正确样例） |
| T4 | `tools/lib/launch-sandbox-instance.cjs:148` | `execFileSync('powershell.exe', ['-File', STOP_PS1, port])` | `encoding:'buffer'` + `stdio` pipe | ✅（失败路径 `decodePsStderr`） | 不具备 | — | 🟢 **不毁字节**（C19 已修） |
| T5 | `tools/lib/launch-sandbox-instance.cjs:191` | `execFileSync('powershell.exe', ['-NoProfile','-Command', script])` | **未设 `encoding`** ⇒ 默认返回 **Buffer**，**返回值丢弃** | ❌ | 不适用 | — | ⚪ **无捕获**（无字符串 ⇒ 无毁字节；stderr 继承父控制台） |
| T6 | `tools/lib/launch-sandbox-instance.cjs:135` | `execFileSync('taskkill.exe', ['-F','/T','/PID',…])` | 未设 `encoding` | — | 不适用 | — | ⚪ **非 PS** |
| T7 | `tools/run-gui-suites.cjs:215` | `execFileSync('powershell.exe', …)`（`cdpAlive`） | `encoding:'buffer'` | ✅ `decodePsOutput` | 不具备 | — | 🟢 **不毁字节**（C19 已修） |
| T8 | `tools/run-gui-suites.cjs:242` | `execFileSync('powershell.exe', args)`（起实例） | `encoding:'buffer'` | ✅ `decodePsOutput` / `decodePsStderr` | 不具备 | — | 🟢 **不毁字节**（C19 已修） |
| T9 | `tools/run-gui-suites.cjs:290` | `spawnSync('powershell.exe', ['-File', stop-sandbox-electron.ps1, port])` | `encoding:'buffer'` | ✅ `decodePsOutput(r.stdout)` | 不具备 | — | 🟢 **不毁字节**（C19 已修） |
| T10 | `tools/run-gui-suites.cjs:395` | `execFileSync('powershell.exe', …)`（`findPortOwnerPids`） | `encoding:'buffer'` | ✅ `decodePsOutput` | 不具备 | — | 🟢 **不毁字节**（C19 已修） |
| T11 | `tools/run-gui-suites.cjs:606` | `spawnSync(process.execPath, …)` | `encoding:'utf8'` | — | 不适用 | — | ⚪ **非 PS**（Node 自调用） |
| T12 | `tools/build-win-package.cjs:42` | `spawnSync(line, {shell:true, stdio:'inherit'})` | **无捕获**（inherit） | — | 不适用 | — | ⚪ **非 PS**（pnpm/node）+ 无捕获 |

### 2.3 清单 · 套件禁改区（`tools/suites/**` —— 只登记，不改）

| # | 文件:行 | 调用形态 | 捕获选项 | 轴 1 | 轴 2 | **判定** |
|---|---|---|---|---|---|---|
| S1 | `tools/suites/phase89-e2e.cjs:219` | `execFileSync('powershell.exe', ['-File', get-window-icon.ps1, outPng])` | **`encoding:'utf8'`** | **具备** | 无（当前 `C:\Temp\…\window-icon.png` 为 ASCII） | 🔴 **机制上毁字节** ⇒ **套件禁改区 ⇒ 缺陷卡 A（交人工，本链不修）** |
| S2 | `tools/suites/phase95-e2e.cjs:1100` | `execFileSync('powershell', …).toString().trim()` | `Buffer.toString()` = **utf8 硬解** | **具备** | **无**（PS 脚本输出恒为 ASCII 字面量 `'sent'`） | 🟡 **不毁字节（实质）** · 登记不改（禁改区 + 无暴露） |
| S3 | `tools/suites/phase124-gui-e2e.cjs:128 / 130` | `execFileSync('powershell.exe', ['-File', …], {stdio:'pipe'})` | 未设 `encoding` ⇒ Buffer，**丢弃** | 不适用 | — | ⚪ **无捕获** |
| S4 | `tools/suites/phase3o-e2e.cjs:183-187` · `tools/suites/phase3p-e2e.cjs:147-151` | `spawnSync('powershell', ['-File', …], {stdio:'ignore'})` | `ignore` | 不适用 | — | ⚪ **无捕获** |
| S5 | `tools/suites/phase88-e2e.cjs:202` · `phase92-gui-e2e.cjs:80` · `phase93-gui-e2e.cjs:65` · `phase93-r2-gui-e2e.cjs:67` · `phase94-snap-e2e.cjs:68` · `phase95-e2e.cjs:80` · `phase96-e2e.cjs:76` · `phase97-e2e.cjs:68` · `phase95-workbench-e2e.cjs:69` | `execFileSync('powershell', ['-NoProfile','-Command', <恢复窗口脚本>])` | 未设 `encoding` ⇒ Buffer，**丢弃** | 不适用 | — | ⚪ **无捕获**（9 处同款） |

### 2.4 清单 · 非 JS 调用点（登记，不在范围）

| 位置 | 说明 |
|---|---|
| `tools/read-run-log.ps1` | `.ps1` ⇒ **零字节红线**，本链不碰 |
| `tools/start-sandbox-electron.ps1` / `tools/stop-sandbox-electron.ps1` | `.ps1` ⇒ 零字节红线 |
| `tools/fixtures/get-window-icon.ps1` | `.ps1` ⇒ 零字节红线（调用方见 S1） |
| `docs/relay/*.ps1` | 接力装置脚本 ⇒ `docs\relay\*.ps1` 禁触碰 |
| `electron/main/{gateway,platform-actions,platform-runtime}.ts` | 有 `spawn`，**无任何 PS 调用**（全仓 PS 关键字零命中）⇒ 产品码零 PS 捕获点 |
| `resources/canvas/canvas-tool.mjs:34` | `spawnSync(process.execPath, …, {stdio:'inherit'})` ⇒ 非 PS + 无捕获 |

### 2.5 结论：仓内 PS 捕获点总数

| 类别 | 数量 | 明细 |
|---|---|---|
| 仓内工具 PS 调用点（`tools/**` 非套件） | **10** | T1 T3 T4 T5 T7 T8 T9 T10（8 个 PS 调用点，其中 T3/T4 同文件、T7–T10 同文件）+ 非 PS 的 T2 T6 T11 T12（4 个） |
| 其中 **轴 1 具备毁字节能力** | **1** | **T1 = `tools/fixture-guard.cjs:156`** |
| 套件 PS 调用点 | **14 处** | S1 S2 S3×2 S4×4 S5×9 |
| 其中 **轴 1 具备毁字节能力** | **2** | S1（机制毁字节 ⇒ 缺陷卡）· S2（机制具备 / 实质无暴露） |
| **需要本链修的仓内点** | **1** | T1 |

---

## 3. 修复口径裁定（环 2 照此实施）

### 3.1 要改的点（唯一）

**T1 = `tools/fixture-guard.cjs` · `findPortOwnerDetail()` 的 PS 捕获选项**

| 项 | 裁定 |
|---|---|
| 现形态 | `execFileSync('powershell.exe', […], { encoding:'utf8', timeout:20000, windowsHide:true })`（默认 stdio ⇒ stderr 继承父控制台） |
| 改成 | **`encoding:'buffer'`** 捕获原始字节 ⇒ 交给既有 `tools/lib/ps-decode.cjs` 的 **`decodePsOutput(out)`** |
| **不改** | ① `ps-decode.cjs` 的解码语义（一字不动）② PS 脚本内容与 `'|'` 分隔符、字段顺序（`pid｜name｜creationDate｜commandLine`）③ 默认 stdio（**stderr 仍继承父控制台 ⇒ 控制台可见性逐字不变**）④ `catch { return null }` 的失败语义 |
| 为什么必须改 | 该点捕获的是 **任意进程的 CommandLine**（含用户仓路径 / 用户名等**可合法含中文**的片段）。P5 实测：形态 A 在中文命令行上产出 U+FFFD 且与形态 B 结果**不同** ⇒ 原始字节不可恢复（轴 1 具备） |
| 为什么现在还没爆 | 本机仓路径 `F:\soft\00selfmade\ecclaw` 为 ASCII ⇒ 轴 2 暴露 = 0；换到**中文路径**部署即炸 ⇒ **属真缺陷，不是过度设计** |

**行为等价性（当前 ASCII 情形）**：P5b 已实测形态 A 与形态 B **逐字相同**、且与原字节 hex 完全一致 ⇒ 本仓当前输出 **逐字节不变**。

### 3.2 明确不动的点（逐字不变）

- T3 T4 T7 T8 T9 T10（**C19 已修的 6 处正确点**）：代码与输出 **一字不改**；
- T5（无捕获）、T2 T6 T11 T12（非 PS）：**一字不改**；
- `tools/lib/ps-decode.cjs`：**一字不改**（改它会让 3 个既有消费者输出漂移）；
- **套件（`tools/suites/**`）全部零改动**；
- `.ps1` 全部 **零字节改动**。

### 3.3 断言落点裁定（只增）

**裁定：新建 `tools/ps-decode-selftest.cjs`（只增不改，不动任何既有自测文件）。**

理由：① C27 的判定是**横切**的（解码层 + 捕获点 + 源级守卫），塞进任一既有自测文件都会**改动既有自测文件**；② 既有三个自测基线（夹具守卫 52/0 · 跑批器 162/0 · 差分器 185/0）**天然零风险**；③ 计划文档明确允许「新建一个只增不改的自测文件」。

**新自测文件的断言组（逐条给判据）**：

| 组 | 断言 | 判据 |
|---|---|---|
| ⑴ **负例（解码层）** | 硬编码 cp936 字节（`D6 D0 CE C4 …`）喂 `decodePsOutput` ⇒ 回解为**原中文**且**无 U+FFFD** | 直接命中目标句「负例：GBK 字节喂进判定函数 ⇒ 必须被回解为原中文，不得出现 U+FFFD」 |
| ⑵ **负例（对照，证明旧形态确实毁字节）** | 同一字节按 utf8 硬解 ⇒ **必须含 U+FFFD** | 若将来 utf8 硬解不再产生 U+FFFD，这条会红 ⇒ 判据自洽（不是恒真断言） |
| ⑶ **正例（真机）** | 真机 PS 产出 cp936 → `decodePsOutput` ⇒ 原中文、无 U+FFFD | C20 方法论的「真机跑」口径 |
| ⑷ **零回归对拍（字节级）** | ASCII 字节 ⇒ `decodePsOutput` 与 utf8 硬解 **逐字节相同** | 证明形态 B 对 ASCII **零漂移** |
| ⑸ **端到端（被修捕获点）** | 起一个**命令行含中文**的 listener ⇒ `require('tools/fixture-guard.cjs').findPortOwnerDetail(port)` ⇒ `commandLine` 含**原中文**且**无 U+FFFD** | 直接验证 T1 修复后的真实行为（`findPortOwnerDetail` **已在 `module.exports` 中**，无需新增导出） |
| ⑹ **静态源级守卫** | 扫 `tools/**`（**排除 `tools/suites/**`**）的 PS 捕获调用点 ⇒ **不得**出现 `encoding:'utf8'` / `Buffer.toString()` 于 PS 捕获结果 | 把「C27 的判定结论」钉成**可机读**的回归护栏：将来新增一个 utf8 硬解的 PS 捕获点 ⇒ 立刻红 |
| ⑺ **结构不变量** | `findPortOwnerDetail` 返回的 4 字段顺序 / `|` 分隔符不变 | 计划要求「修复必须逐字保持分隔符与字段顺序」 |

**副作用约束**：⑸ 组只用**只读** API（`findPortOwnerDetail` 纯读；`status` CLI 亦为只读）⇒ **不杀任何进程、不碰 8897/8898**。

### 3.4 环 2 写集（精确）

| 文件 | 动作 |
|---|---|
| `tools/fixture-guard.cjs` | **改**：`findPortOwnerDetail` 的捕获选项（`encoding:'utf8'` → `encoding:'buffer'` + `decodePsOutput`）+ 顶部 `require('../lib/ps-decode.cjs')` 一行（若未引入）。**自测段零改动** |
| `tools/ps-decode-selftest.cjs` | **新建**（只增断言文件） |
| 其它一切 | **零改动**（产品码 / 套件 / `.ps1` / `ps-decode.cjs` / 其余 `tools/**`） |

**写集自检**：不越界 ⇒ **不触发 `blocked`**。

---

## 4. 兼容面复核（零回归证据设计）

| 面 | 结论 |
|---|---|
| `ps-decode.cjs` 的既有消费者 | `tools/run-gui-suites.cjs`（T7–T10）· `tools/lib/launch-sandbox-instance.cjs`（T3 T4）—— **解码语义一字不改 ⇒ 输出零漂移** |
| 既有自测断言形状 | 三个既有自测文件 **零改动** ⇒ 断言名静态差集（基线减现版）= **空集**；计数基线 52/0 · 162/0 · 185/0 **天然不变** |
| 差分器（`tools/regress-diff.cjs`） | 不解析 `fixture-guard` 的 stdout；`findPortOwnerDetail` 的输出形状不变 ⇒ **不影响** |
| summary / 世代清单 | `writeGenerationManifest` 的字段来源是 `ensureFixture` 的结构化结果（`pid/creationDate/commandLine`），**字段与顺序不变**；仅 `commandLine` 的**文本**在含中文时由乱码变正确 |
| MCP 工具数 | **27**（本链不碰 MCP） |
| 依赖 | **零新增**（`node:child_process` + 既有 `tools/lib/ps-decode.cjs`） |
| `.ps1` | **零字节改动**（`i/lf w/lf attr/text eol=lf` 由 `.gitattributes` 仓级保证） |
| 全量 L1 | **不跑**（仅 `tools/**` 改动）⇒ L1 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 ≈3272/0/4 |

---

## 5. 8898 在位夹具判定（本环亲核）

| 项 | 实测 |
|---|---|
| 8897 | **无监听**（`missing`） |
| 8898 | **LISTENING · pid 500984** |
| 属主命令行 | `"D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs` |
| 属主 CreationDate | `2026-12-04T22:20:04.981+08:00` ⇒ 相对本轮起点为 **`stale`** |
| `node tools/fixture-guard.cjs status` | `port=8898 state=stale pid=500984` · `drift=false`（仓内副本与 Temp 副本 sha256 一致） |
| **裁定** | 属主命令行**逐字匹配仓内夹具脚本** ⇒ **在位夹具**（不是残留）⇒ **禁止无主静默 kill**；本环**未处置**（环 1 只读），pid **未变化**（仍 500984） |

> 环 3 若需要处置 8898 ⇒ 必须先核对属主命令行逐字匹配 ⇒ 二次确认 → 精确停 → 等释放 → 重起，并**如实登记 pid 变化**。

---

## 6. 缺陷卡（套件禁改区 · 交人工 · 本链不修）

### 缺陷卡 A · `tools/suites/phase89-e2e.cjs:219` —— 机制上会毁字节

- **现象**：`execFileSync('powershell.exe', ['-File', get-window-icon.ps1, outPng], { encoding:'utf8', timeout:120000 })`。
- **机制**：PS5.1 输出 cp936 字节（探针 P0 实测默认 `gb2312/936`）⇒ utf8 硬解 ⇒ U+FFFD，**原始字节不可恢复**（P2/P4 已实证）。
- **暴露**：输出形如 `SAVED={outPng} size=WxH` ⇒ **`outPng` 路径含中文即炸**；本机当前 `C:\Temp\…\window-icon.png` 为 ASCII ⇒ 暴露 = 0。
- **为什么本链不修**：`tools/suites/**` 属**套件禁改区**（计划红线：套件零改动）⇒ 只登记。
- **建议修法（交人工）**：`encoding:'buffer'` + `decodePsOutput`（与 T1 同款口径），**并同步更新该套件的断言**（现有断言若比对 `SAVED=` 文本，ASCII 下逐字不变 ⇒ 可零漂移）。
- **风险等级**：低（需中文路径才触发）。

### 登记（无缺陷，但记录在案）· `tools/suites/phase95-e2e.cjs:1100`

`execFileSync('powershell', …).toString().trim()` —— `Buffer.toString()` 默认 utf8 ⇒ **轴 1 具备**；但该 PS 脚本输出**恒为 ASCII 字面量 `'sent'`** ⇒ **轴 2 = 无 ⇒ 不毁字节（实质）** ⇒ **不改**（且属禁改区）。

---

## 7. 环 3 门禁（环 2 完成后必须全绿）

| 门禁 | 判据 |
|---|---|
| **新增**：`node tools/ps-decode-selftest.cjs` | **0 FAIL**（新增组全绿） |
| 夹具守卫自测 `node tools/fixture-guard.cjs --selftest` | **≥ 52 / 0**（零改动 ⇒ 应恰为 52/0） |
| 跑批器自测 | **≥ 162 / 0**（零改动 ⇒ 恰为 162/0） |
| 差分器自测 | **185 / 0** |
| `pnpm typecheck` · `pnpm build` | RC0 |
| MCP 运行时工具数 | **27** |
| **正例 A/B** | 真机 cp936 PS 子进程 ⇒ 改后拿到**原中文**；**改前**（HEAD 版 `fixture-guard.cjs` 抽到 `C:\Temp`）拿到 **U+FFFD** ⇒ A/B 铁证 |
| **负例** | 覆盖 §3.3 全部断言组（⑴ ⑵ ⑶ ⑷ ⑸ ⑹ ⑺） |
| **零回归对拍** | 已修点（T3 T4 T7–T10）输出**逐字节不变**；既有断言名差集 = 空集；`git diff --numstat` 证明写集只在 `tools/**`、`.ps1` 零字节、依赖清单未改 |
| 全量 L1 | **不跑** ⇒ 沿用 3202/0/4 |

---

## 8. 诚实清单

- **已验证（本环实测）**：PS 版本 5.1.26100.9818 · 默认输出编码 gb2312/936 · 探针 15/15 PASS · 8898 属主 pid 500984 逐字匹配仓内夹具 · 8897 missing · 捕获点穷举清单 2.2/2.3 逐条读码确认。
- **推断（未在本环实跑）**：S1（`phase89-e2e.cjs`）在**中文 outPng 路径**下的具体乱码文本 —— 依据是同款机制（P2/P4 已实证）+ 输出形态读码；**未**在套件里实跑（禁改区 + 不起 Electron）。
- **未验证**：改后代码的行为（环 2 才实施）· 环 3 的 A/B 铁证（环 3 才跑）。
- **口径风险（已如实登记）**：本环采用的**双轴判定**是对计划文档单轴措辞的**收敛解释**（计划原文：「毁字节 = 实际串含 U+FFFD 且原始字节已不可从该字符串恢复」）。若严格按**字面单轴**读，T1 在**当前 ASCII 环境**下「实际串不含 U+FFFD」⇒ 可被判「不毁字节」⇒ 本链将**零修复**。本环选择**按机制 + 暴露双轴**裁定，理由：① 目标句明确要求「把『会毁字节』的捕获点改成 Buffer 捕获」；② 计划 §「兼容性事实」已把 `commandLine` 的中文片段点名为**潜在毁字节面**；③ 单轴读法会让「换到中文路径即炸」的真缺陷被放过。**该解释差异已全文登记，环 2/环 3 若被人工推翻，以人工裁决为准。**
- **写集外事项（登记，不做）**：`docs/PS-ENCODING-SOP.md` **不在本链写集**（写集 = `tools/**` + `docs/relay/stage-*-inventory.md`）⇒ **本链零改动**；建议环 4 交人工时追加「C27 普查结论」一段（append-only）。
- **未动的东西**：C19 已修的 6 处正确点 · `ps-decode.cjs` 语义 · 全部套件 · 全部 `.ps1` · 产品码 · 依赖清单 · 9223（全程不碰）· 8898 夹具（未处置，pid 未变）。

---

## 9. 环 2 交付清单（照此实施，逐项可机读核对）

1. `tools/fixture-guard.cjs`：`findPortOwnerDetail` 的 PS 捕获改为 `encoding:'buffer'` + `decodePsOutput(...)`；**stdout 解码结果逐字等价于原 utf8 字符串（ASCII 情形）**；stderr 仍继承父控制台；`'|'` 分隔符与字段顺序不变；**自测段零改动**。
2. `tools/ps-decode-selftest.cjs`（新建）：断言组 ⑴ ⑵ ⑶ ⑷ ⑸ ⑹ ⑺（§3.3 逐条判据）。
3. `tools/lib/ps-decode.cjs`：**零改动**（sha256 前后一致）。
4. 既有三个自测文件：**零改动** ⇒ 52/0 · 162/0 · 185/0 保持。
5. 零新增依赖；`.ps1` 零字节改动；套件零改动；产品码零改动。

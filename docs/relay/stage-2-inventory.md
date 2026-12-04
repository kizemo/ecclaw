# C27 · 环 2 —— 实施（毁字节捕获点修复 + 只增断言）

> 链：`relay-chain-20261205-001108` · 标签 `[1205-0011]` · 环 2/4（`relay-02of04`）· 会话 `632f71c9-da08-49ec-8034-6a18488e0b65` · 2026-12-05 00:31 起
> 计划文档：`docs/plan-relay-next24.md` · 上一环产物：`docs/relay/stage-1-inventory.md`（环 1 的裁定，本环**逐条照做**）
> 写集：`tools/fixture-guard.cjs`（T1 修复）· `tools/ps-decode-selftest.cjs`（新建 · 只增断言）· 本产物 + 台账 patch
> **产品码 / 套件 / `.ps1` / `tools/lib/ps-decode.cjs` 零改动 · 零新增依赖**

---

## 0. 归档先行（C26 同名产物）

| 项 | 值 |
|---|---|
| C26 同名产物 | `docs/relay/stage-2-inventory.md`（C26 · 环 2「实施」· 2026-12-04 21:43 · 14211 B） |
| 归档副本 | `docs/relay/stage-2-c26-inventory.md`（**复制，不删原件**） |
| sha256（两份逐字相同） | `47b7359e9680e0d287a847b0e946282c422bfda9c003eb494d02639942ad0a19` |

> 环 1 已归档 `stage-1-c26-inventory.md`（sha256 `04e216e6…`）；本环归档 `stage-2-c26-inventory.md`。
> 环 4 收官时 `stage-{1..4}-c26-inventory.md` 四份齐备 + sha256 核对。

---

## 1. 实施内容 · T1（环 1 裁定的**唯一**修复点）

**文件**：`tools/fixture-guard.cjs` · 函数 `findPortOwnerDetail()`

| 项 | 内容 |
|---|---|
| 旧形态 | `execFileSync('powershell.exe', […], { encoding:'utf8', timeout:20000, windowsHide:true })` |
| 新形态 | `encoding:'buffer'` 捕获原始字节 ⇒ 交给既有 `tools/lib/ps-decode.cjs` 的 `decodePsOutput(out)` |
| 新增依赖行 | `const { decodePsOutput } = require('./lib/ps-decode.cjs')`（**1 行**，零外部依赖） |
| diff | `git diff --numstat -- tools/fixture-guard.cjs` = **14 增 / 5 删**（含 2 行新注释 + 1 行 require + 8 行注释 + 6 行新捕获体） |

**逐字未变（环 1 §3.1「不改」清单全部守住）**：

| # | 不变项 | 核验方式 |
|---|---|---|
| ① | `tools/lib/ps-decode.cjs` 的解码语义 | **文件零改动**（不在 `git diff --numstat` 内）⇒ 既有消费者（`run-gui-suites.cjs` / `launch-sandbox-instance.cjs`）输出零漂移 |
| ② | PS 脚本内容（`Get-NetTCPConnection` + `Get-CimInstance` + 字段拼接表达式） | `git diff` 显示脚本数组**整段未变**；自测 ⑺ 逐字断言 `$pr.ProcessId.ToString() + '|' + $pr.Name + '|' + $cd + '|' + $pr.CommandLine` |
| ③ | `'|'` 分隔符与字段顺序（pid｜name｜creationDate｜commandLine） | 自测 ⑺：解析仍按 `.indexOf('|')` 取三处；返回对象键序 = `pid,name,creationDate,commandLine`；四字段按 `\|` 重组后可原样切回；name/creationDate 不含 `\|` |
| ④ | 默认 stdio（stderr 仍继承父控制台 ⇒ 控制台可见性不变） | 选项里**未新增** `stdio` 字段；`timeout` / `windowsHide` 原样保留 |
| ⑤ | `catch { return null }` 的失败语义 | `catch` 块逐字未变；自测 ⑺ 断言无属主时返回 `null` |

> **对环 1 产物的一处订正**：环 1 §3.4 写 require 路径为 `require('../lib/ps-decode.cjs')` —— 该路径会解析到**仓根** `lib/`（不存在）。
> 本环按实际位置取 `require('./lib/ps-decode.cjs')`（`tools/fixture-guard.cjs` → `tools/lib/ps-decode.cjs`），
> 与 `tools/lib/launch-sandbox-instance.cjs` 的既有写法一致。**属环 1 笔误订正，非口径分歧。**

---

## 2. 新增只增断言文件 · `tools/ps-decode-selftest.cjs`

**新建文件 · 只增不改 · 零改动任何既有自测文件**（环 1 §3.3 裁定）。

| 组 | 断言数 | 判据 | 实测 |
|---|---|---|---|
| **⑴ 负例（解码层）** | 3 | 硬编码 cp936 字节（`D6 D0 CE C4 C2 B7 BE B6 B2 E2 CA D4` = 「中文路径测试」）喂 `decodePsOutput` ⇒ **回解为原中文** · **无 U+FFFD** · 回编码仍等于原中文 | ✅ 3/3 |
| **⑵ 负例（对照）** | 3 | 同一字节按 utf8 硬解 ⇒ **必须**含 U+FFFD · ≠ 原中文 · 再编码 ≠ 原始字节（不可恢复）⇒ **证明 ⑴ 不是恒真断言** | ✅ 3/3 |
| **⑶ 正例（真机）** | 5 | 真机 `powershell.exe`（PS 5.1）在 `[Console]::OutputEncoding=GetEncoding(936)` 下产出 cp936 字节 ⇒ 原始 stdout **逐字节** = 期望的 14 B（含 CRLF）· `decodePsOutput` ⇒ 原中文 · 无 U+FFFD · utf8 硬解对照仍含 U+FFFD | ✅ 5/5 |
| **⑷ 零回归对拍（字节级）** | 4 | ASCII 字节 ⇒ `decodePsOutput` 与 utf8 硬解 **逐字节相同**（回编码字节 == 原字节） | ✅ 4/4 |
| **⑸ 端到端（被修捕获点）** | 7 | 起一个**命令行含中文**的 listener（自有子进程 · 随机空闲端口）⇒ `require('tools/fixture-guard.cjs').findPortOwnerDetail(port)` ⇒ 命令行含**原中文** · **U+FFFD 计数 = 0** · pid 与子进程一致 | ✅ 7/7 |
| **⑹ 静态源级守卫** | 7 | 扫 `tools/**`（排除 `tools/suites/**` 与本文件）PS 捕获点 ⇒ **普查基线 = 8 处**（独立复现环 1 的 T1/T3/T4/T5/T7/T8/T9/T10 计数）· 全部落在已登记文件内 · **无 `encoding:'utf8'`** · **无 `Buffer.toString()`** · 夹具守卫已改 buffer + 解码层 · 解码层零外部依赖 | ✅ 7/7 |
| **⑺ 结构不变量** | 5 | 字段拼接表达式逐字未变 · 解析按 `\|` 取三处 · 键序 = pid,name,creationDate,commandLine · 四字段重组可原样切回 · name/creationDate 不含 `\|` · 无属主返回 `null` | ✅ 5/5 |
| **合计** | **34** | — | **PASS 34 / FAIL 0** |

**副作用边界（实测守住）**：只读 + 不杀任何仓内进程 + 不碰 8897 / 8898 / 9223；
⑸ 只起**自己**的子进程（自有 pid，结束时精确 `child.kill()`）；⑺ 的「无属主」探针用端口 **1**（无监听 ⇒ 恒 `null`）。

**自排除说明（诚实登记）**：⑹ 的源级扫描**排除本文件自身** —— 本文件内置的 utf8 对照装置若被自扫会命中守卫（自我误报）。
被扫集合 = `tools/**` 除 `tools/suites/**` 与 `tools/ps-decode-selftest.cjs`。

---

## 3. 零回归证据

### 3.1 既有自测（三个文件**零改动** ⇒ 计数基线天然不变）

| 自测 | 基线 | 本环实测 | 结论 |
|---|---|---|---|
| `node tools/fixture-guard.cjs --selftest` | 52 / 0 | **52 / 0** | ✅ 恰等于基线（无放宽、无删除） |
| `node tools/run-gui-suites-selftest.cjs` | 162 / 0 | **162 / 0** | ✅ 恰等于基线 |
| `node tools/regress-diff-selftest.cjs` | 185 / 0 | **185 / 0** | ✅ 恰等于基线 |
| `node tools/ps-decode-selftest.cjs`（本环新增） | — | **34 / 0** | ✅ 新增组全绿 |

### 3.2 断言名静态差集 = **空集**（只增不松的可机读证明）

`git diff --numstat` 输出**不含** `tools/run-gui-suites-selftest.cjs` / `tools/regress-diff-selftest.cjs` /
`tools/fixture-guard.cjs` 的自测段（自测段在同文件内未改一字）⇒ **基线减现版 = 空集**。

### 3.3 写集核对（`git diff --numstat` + `git status --short`）

```
204	248	docs/relay/stage-1-inventory.md      ← 环 1 产物（非本环）
 14	  5	tools/fixture-guard.cjs            ← 本环唯一改动
?? docs/relay/stage-2-c26-inventory.md       ← 本环归档副本
?? tools/ps-decode-selftest.cjs              ← 本环新建
```

| 红线 | 核验 | 结果 |
|---|---|---|
| 产品码零改动 | `git status` 无 `electron/` `src/` `resources/` 改动 | ✅ |
| 套件零改动 | `tools/suites/**` 无任何改动 | ✅ |
| `.ps1` 零字节改动 | 无 `.ps1` 出现在 diff/status | ✅ |
| `tools/lib/ps-decode.cjs` 零改动 | 不在 diff 内 | ✅ |
| 零新增依赖 | `package.json` / `pnpm-lock.yaml` 未动；新文件只 require `node:` 内置 | ✅ |
| 5 个链前遗留 untracked | `electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` ⇒ **不提交也不删** | ✅ 原样在位 |

---

## 4. A/B 字节级铁证（改前 HEAD 版 vs 改后工作树版）

**装置**：`C:/Temp/c27-stage2-probe/`（红线：不删）
- `head-fixture-guard.cjs` = `git show HEAD:tools/fixture-guard.cjs`（**改前**捕获形态 `encoding:'utf8'`）
- `ab.cjs` = 对拍脚本；`ab-result.txt` = 输出

### 用例 ① · 命令行含中文的 listener（端口 53669 · 子进程 pid 304828）

| | 旧版（HEAD · `encoding:'utf8'`） | 新版（工作树 · buffer + `decodePsOutput`） |
|---|---|---|
| `commandLine` | `…\c27-stage2-probe\�����ű�-����.cjs 53669` | `…\c27-stage2-probe\监听脚本-中文.cjs 53669` |
| **U+FFFD 计数** | **10** | **0** |
| 中文片段的原始字节 | `EF BF BD`（= U+FFFD 的 UTF-8 字节，**原字节已被丢弃**） | `E7 9B 91 E5 90 AC E8 84 9A E6 9C AC 2D E4 B8 AD E6 96 87`（= 「监听脚本-中文」的 UTF-8 字节） |
| 含原中文 | ❌ false | ✅ true |
| `name` / `creationDate` | `node.exe` / `2026-12-05T00:38:25.579+08:00` | **逐字相同** |
| `pid` | 304828 | **逐字相同** |

⇒ **旧版确实毁字节且不可恢复；新版拿到原中文。**

### 用例 ② · ASCII 命令行（仓内在位 8898 夹具 pid 241944）· **零回归**

| | 旧版 | 新版 |
|---|---|---|
| 整个对象 JSON | `{"pid":241944,"name":"node.exe","creationDate":"2026-12-05T00:37:22.517+08:00","commandLine":"…fixture-server.cjs"}` | **逐字相同** |
| `commandLine` hex | `22 44 3A 5C 50 … 63 6A 73` | **逐字相同** |
| U+FFFD 计数 | 0 | 0 |

⇒ **ASCII 路径下改前改后逐字节相同 ⇒ 零回归对拍成立（字节级证据）。**

---

## 5. 8898 在位夹具 · pid 变化如实登记

| 时点 | pid | 属主命令行 | drift |
|---|---|---|---|
| 本环开工（继承环 1 记录） | 500984 | `"D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs` | false |
| 跑跑批器自测**前** | 500984 | 同上（逐字一致） | false |
| 跑跑批器自测**后**（当前） | **241944** | 同上（**逐字一致**） | false |

- 变更来源：**跑批器自测 T17④** 的既定行为（C23/C24/C25/C26 均有此坑，已知且预期）——
  它**精确停掉并重起**在位 8898 夹具；`fixture-guard` 自带「二次确认 → 精确停 → 等释放 → 重起」纪律。
- 处置前后均**核对属主命令行逐字匹配仓内夹具脚本** ⇒ **不是残留、不是无主进程** ⇒ **未发生无主静默 kill**。
- 8897 全程 `missing`（未起、未处置）。
- 环 1 记录的 8898 `creationDate` `2026-12-04T22:20:04.981+08:00`（stale）⇒ 现为 `2026-12-05T00:37:22.517+08:00`（仍 `stale` 口径）。

---

## 6. 诚实清单

**已在本环实测**：
- 新自测 34/0（7 组全绿）· 夹具守卫 52/0 · 跑批器 162/0 · 差分器 185/0（三个基线**恰等于**基线值）；
- A/B 字节级铁证（用例 ① 旧版 U+FFFD×10 / 新版 0；用例 ② ASCII 路径逐字节相同）；
- 写集核对（`git diff --numstat` / `git status --short`）⇒ 只在 `tools/**` + 产物；
- 8898 pid 变化已如实登记（500984 → 241944，属主命令行逐字一致）；
- 独立复现环 1 的普查计数（⑹ 断言 = 8 处 PS 捕获点，落在 3 个已登记文件内）。

**本环未做（如实登记，交环 3 门禁）**：
- `pnpm typecheck` / `pnpm build` **未跑**（环 1 §7 已把这两项划归环 3 门禁；本环改动为 `.cjs` 纯 JS，不进 tsc 编译面）；
- **全量 L1 未跑**（仅 `tools/**` 改动）⇒ L1 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 ≈3272/0/4；
- MCP 运行时工具数未复测（本链不碰 MCP）⇒ 沿用 27。

**推断（未实跑）**：缺陷卡 A（`tools/suites/phase89-e2e.cjs:219`）在中文 `outPng` 路径下的具体乱码文本 ——
依据是同款机制（本环 ⑵/⑶ 已实证）+ 输出形态读码；**未**在套件里实跑（禁改区 + 不起 Electron）。
**该缺陷卡仍登记交人工，本链不修。**

**未动的东西**：环 1 裁定的其余 7 个工具侧捕获点（T3/T4/T5/T7/T8/T9/T10）+ 4 个非 PS 调用点（T2/T6/T11/T12）·
`tools/lib/ps-decode.cjs` 语义 · 全部套件 · 全部 `.ps1` · 产品码 · 依赖清单 · 9223（全程不碰）。

---

## 7. 环 3 交付清单（照此执行，逐项可机读核对）

1. **门禁**：`node tools/ps-decode-selftest.cjs` 34/0 · `node tools/fixture-guard.cjs --selftest` **≥52/0** ·
   `node tools/run-gui-suites-selftest.cjs` **≥162/0** · `node tools/regress-diff-selftest.cjs` **185/0** ·
   `pnpm typecheck` / `pnpm build` RC0 · MCP 运行时 **27**。
2. **正例 A/B**：直接复用本环 `C:/Temp/c27-stage2-probe/ab.cjs`（改前 HEAD 版已抽到 `C:/Temp/c27-stage2-probe/head-fixture-guard.cjs`）
   ⇒ 用例 ① 新版原中文 / 旧版 U+FFFD；用例 ② ASCII 逐字节相同。
3. **负例**：逐条覆盖 §2 的 ⑴–⑺ 全 34 条。
4. **零回归对拍**：本环已给出字节级证据（§3 + §4）；环 3 复跑确认 + `git diff --numstat` 复核写集 + `.ps1` 零字节 + 依赖清单未改。
5. **不跑全量 L1** ⇒ 沿用 3202/0/4（若实测认为必须跑，须在产物写明理由）。
6. **8898**：环 3 若处置 ⇒ 先核对属主命令行逐字匹配 ⇒ 二次确认 → 精确停 → 等释放 → 重起 ⇒ **如实登记 pid 变化**；
   **不得无主静默 kill**、**不得删 `C:\Temp` 遗留**。
7. **禁改区提醒**：套件（`tools/suites/**`）与缺陷卡 A 在环 3 仍**只登记不修**。

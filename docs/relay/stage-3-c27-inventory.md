# C27 · 环 3 —— 实测对拍（自测 + 正例 A/B + 负例 + 零回归对拍）

> 链：`relay-chain-20261205-001108` · 标签 `[1205-0011]` · 环 3/4（`relay-03of04`）· 会话 `4fd27776-0025-48f3-97df-19e84040c9fb` · 2026-12-05 00:44 起
> 计划文档：`docs/plan-relay-next24.md` §环 3 · 上一环产物：`docs/relay/stage-2-inventory.md`（环 2 实施，本环**只验收、不改码**）
> 写集：`docs/relay/stage-3-inventory.md`（本产物）+ `docs/relay/stage-3-c26-inventory.md`（归档副本）+ 台账 patch + 下一环 prompt
> **本环零代码改动**：`tools/**` 未动一行（`git diff --numstat HEAD -- tools/` 只含环 2 的 `tools/fixture-guard.cjs` 14/5）· 套件 / `.ps1` / 产品码 / 依赖清单零改动

---

## 0. 归档先行（C26 同名产物）

| 项 | 值 |
|---|---|
| C26 同名产物 | `docs/relay/stage-3-inventory.md`（C26 · 环 3「实测对拍」· 2026-12-04 22:09 · 17211 B） |
| 归档副本 | `docs/relay/stage-3-c26-inventory.md`（**复制，不删原件**） |
| sha256（两份逐字相同） | `d184ee27bb9fb50119705bcea5db10fe298485e5bb541606b3bfe53ab7838d76` |

> 环 1 已归档 `stage-1-c26-inventory.md`（`04e216e6…`）；环 2 已归档 `stage-2-c26-inventory.md`（`47b7359e…`）；
> 本环归档 `stage-3-c26-inventory.md` ⇒ 环 4 收官时四份齐备 + sha256 核对。

---

## 1. 门禁 · 逐项实跑（全部本环亲跑）

| 门禁（环 1 §7 判据） | 判据 | 本环实测 | 结论 |
|---|---|---|---|
| 新增 `node tools/ps-decode-selftest.cjs` | 0 FAIL（新增组全绿） | **PASS 34 / FAIL 0**（7 组 ⑴–⑺） | ✅ |
| 夹具守卫 `node tools/fixture-guard.cjs --selftest` | ≥ 52 / 0 | **PASS 52 / FAIL 0** | ✅ 恰等于基线 |
| 跑批器 `node tools/run-gui-suites-selftest.cjs` | ≥ 162 / 0 | **PASS 162 / FAIL 0** | ✅ 恰等于基线 |
| 差分器 `node tools/regress-diff-selftest.cjs` | 185 / 0 | **PASS 185 / FAIL 0** | ✅ 恰等于基线 |
| `pnpm typecheck` | RC0 | **RC0**（`tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`） | ✅ |
| `pnpm build` | RC0 | **RC0**（electron-vite：ssr 40 模块 / preload 3 模块 / client 63 模块，全绿） | ✅ |
| MCP 运行时工具数 | 27 | **27**（真机 `node resources/mcp/host-server.mjs` stdio + `initialize` + `tools/list` 实跑） | ✅ |
| 全量 L1 | **不跑**（仅 `tools/**` 改动） | 未跑 ⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 ≈3272/0/4 | ✅ 按计划执行 |

**MCP 计数证据**：`C:/Temp/c27-stage3-probe/mcp-count.json`（脚本 `mcp-count.cjs`，由 C25 同款脚本复制而来，
仅把产物目录改到本环目录 ⇒ **未覆盖 C25 的留证文件**）。`toolCount = 27`，`serverInfo = ecclaw-host 0.1.0`，`stderr` 空。

---

## 2. 正例 A/B · 字节级铁证（本环**独立复跑**，非引用环 2 结论）

装置复用：`C:/Temp/c27-stage2-probe/ab.cjs` + `head-fixture-guard.cjs`（= `git show HEAD:tools/fixture-guard.cjs`，**改前**形态 `encoding:'utf8'`）。
本环复跑后 `ab-result.txt` 已被刷新（Temp 目录，非仓内）。

### 用例 ① · 命令行含中文的 listener（端口 57794 · 自有子进程 pid 448428）

| | 旧版（HEAD · `encoding:'utf8'`） | 新版（工作树 · `buffer` + `decodePsOutput`） |
|---|---|---|
| `commandLine` | `…\c27-stage2-probe\�����ű�-����.cjs 57794` | `…\c27-stage2-probe\监听脚本-中文.cjs 57794` |
| **U+FFFD 计数** | **10** | **0** |
| 中文片段字节 | `EF BF BD` × 4 + `C5 B1` + `EF BF BD` × 5（= U+FFFD 的 UTF-8 字节，**原字节已丢弃**） | `E7 9B 91 E5 90 AC E8 84 9A E6 9C AC 2D E4 B8 AD E6 96 87`（=「监听脚本-中文」的 UTF-8 字节） |
| 含原中文 | ❌ false | ✅ true |
| `pid` / `name` / `creationDate` | 448428 / `node.exe` / `2026-12-05T00:46:38.047+08:00` | **逐字相同**（pid 相同 = true） |

⇒ **旧形态确实毁字节且不可恢复；新形态拿到原中文。**

### 用例 ② · ASCII 命令行（仓内在位 8898 夹具 pid 415512）· **零回归**

| | 旧版 | 新版 |
|---|---|---|
| 整个对象 JSON | `{"pid":415512,"name":"node.exe","creationDate":"2026-12-05T00:46:01.968+08:00","commandLine":"…fixture-server.cjs"}` | **逐字节相同**（整对象 JSON 逐字一致 = true） |
| `commandLine` hex | `22 44 3A 5C 50 … 2D 73 65 72 76 65 72 2E 63 6A 73` | **逐字节相同** |
| U+FFFD 计数 | 0 | 0 |

⇒ **ASCII 路径下改前改后逐字节相同 ⇒ 零回归对拍成立（字节级证据）。**

---

## 3. 负例覆盖 · 34 条逐组全绿

`node tools/ps-decode-selftest.cjs` 的 7 组即环 1 §3.3 裁定的负例/正例/零回归断言，本环 **34/34 PASS**：

| 组 | 条数 | 关键负例判据 | 实测 |
|---|---|---|---|
| ⑴ 负例（解码层） | 3 | 硬编码 cp936 字节（`D6 D0 CE C4 C2 B7 BE B6 B2 E2 CA D4`）喂 `decodePsOutput` ⇒ 回解为原中文 · **无 U+FFFD** · 回编码仍等于原字节 | ✅ 3/3 |
| ⑵ 负例（对照） | 3 | 同一字节按 utf8 硬解 ⇒ **必须**含 U+FFFD · ≠ 原中文 · 再编码 ≠ 原字节（不可恢复）⇒ **证明 ⑴ 不是恒真断言** | ✅ 3/3 |
| ⑶ 正例（真机） | 5 | 真机 `powershell.exe` 产出 cp936 字节（14 B 含 CRLF）· `decodePsOutput` ⇒ 原中文 · 无 U+FFFD · utf8 对照仍含 U+FFFD | ✅ 5/5 |
| ⑷ 零回归对拍 | 4 | ASCII 字节 ⇒ `decodePsOutput` 与 utf8 硬解 **逐字节相同** · 回编码字节 == 原字节 | ✅ 4/4 |
| ⑸ 端到端（被修捕获点） | 7 | 命令行含中文的 listener（自有子进程 · 随机端口 60312）⇒ `findPortOwnerDetail` ⇒ 命令行含**原中文** · **U+FFFD = 0** · pid 与子进程一致 | ✅ 7/7 |
| ⑹ 静态源级守卫 | 7 | 扫 `tools/**`（排除 `tools/suites/**` 与本文件）⇒ **普查基线 = 8 处**（独立复现环 1 的 T1/T3/T4/T5/T7/T8/T9/T10）· 无 `encoding:'utf8'` · 无 `Buffer.toString()` · 夹具守卫已 buffer + 解码层 · 解码层零外部依赖 | ✅ 7/7 |
| ⑺ 结构不变量 | 5 | 字段拼接表达式逐字未变（`pid\|name\|creationDate\|commandLine`）· 按 `\|` 取三处 · 键序 = pid,name,creationDate,commandLine · 四字段重组可原样切回 · name/creationDate 不含 `\|` · 无属主返回 `null` | ✅ 5/5 |

**副作用边界**：⑸ 只起**自己的**子进程并在结束时精确 `child.kill()`；⑺ 的「无属主」探针用端口 1（恒 `null`）；
**全程未杀任何仓内进程、未碰 8897 / 8898 / 9223**。

---

## 4. 零回归对拍 · 字节级（源文件 blob 逐字对照）

**判据**：已修点（T3 T4 T7–T10）与解码层的**输出**逐字节不变 ⇔ 其**源文件**逐字节不变。
本环用 `git hash-object`（工作树 blob id）与 `git rev-parse HEAD:<path>`（HEAD blob id）**逐个对照**：

| 文件（承载的捕获点） | 工作树 blob | HEAD blob | 逐字相同 |
|---|---|---|---|
| `tools/lib/ps-decode.cjs`（解码层语义 · 三个既有消费者的共同依赖） | `134f43e6ea82e52d68b013b8b0001b19336b0728` | `134f43e6ea82e52d68b013b8b0001b19336b0728` | ✅ |
| `tools/run-gui-suites.cjs`（T7 T8 T9 T10 · C19 已修） | `5e545ddb86f890b43f5eeac71791181596454e33` | `5e545ddb86f890b43f5eeac71791181596454e33` | ✅ |
| `tools/lib/launch-sandbox-instance.cjs`（T3 T4 · C19 已修） | `0b9387872b9a08e39aae651ea6ecef555067aa84` | `0b9387872b9a08e39aae651ea6ecef555067aa84` | ✅ |
| `tools/run-gui-suites-selftest.cjs`（既有自测） | `2457a3682e5f4279890f349d29b0b3b072499045` | `2457a3682e5f4279890f349d29b0b3b072499045` | ✅ |
| `tools/regress-diff-selftest.cjs`（既有自测） | `0ac109ad4076f871761dba0f22b206f7c27b36c6` | `0ac109ad4076f871761dba0f22b206f7c27b36c6` | ✅ |
| `tools/fixture-guard.cjs`（**本链唯一改动点 T1**） | `a1fd8b262cba977a12e95b01fcd332a15ca3c84e` | `f2925637c91d1aa41276ab529d6f283bae6d2959` | ❌ **故意不同**（14 增 / 5 删） |

⇒ **前 5 个文件与 HEAD 逐字节相同 ⇒ 已修点输出逐字节不变（构造性证明，非抽样）。**
⇒ **断言名静态差集（基线减现版）= 空集**：三个既有自测文件逐字节未变 ⇒ 断言名集合逐字相同。

**写集核对**（`git diff --numstat HEAD -- tools/` 与 `git status --porcelain`）：

| 红线 | 核验命令 | 结果 |
|---|---|---|
| 写集只在 `tools/**` + 产物 | `git diff --numstat HEAD -- tools/` | **仅** `14  5  tools/fixture-guard.cjs`（环 2 的改动） |
| 套件零改动 | `git status --porcelain -- tools/suites/` | **空** |
| **任何 `.ps1` 零字节改动** | `git status --porcelain -- '*.ps1'` | **空** |
| 产品码零改动 | `git status --porcelain -- electron/ src/ resources/` | 仅 4 个**链前遗留 untracked**（`electron/shared/clear-data.js` · `electron/shared/types.js` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）⇒ **无任何已跟踪文件被改** |
| 依赖清单零改动 / 零新增依赖 | `git status --porcelain -- package.json pnpm-lock.yaml` | **空** |
| `launch-ecclaw.vbs`（链前遗留 untracked） | — | 原样在位，**不提交也不删** |
| 9223 全程不碰 | 收尾 `Get-NetTCPConnection` ⇒ 9223 / 9231 / 9238 / 9239 / 8897 | **五个端口均无监听**（本环未起任何 Electron 实例） |

---

## 5. 缺陷卡 A · 从「推断」升级为「实测」（套件禁改区，仍**不修**）

**对象**：`tools/suites/phase89-e2e.cjs:219`
`execFileSync('powershell.exe', ['-NoProfile','-ExecutionPolicy','Bypass','-File', get-window-icon.ps1, outPng], { encoding:'utf8', timeout:120000 })`

**本环做法（零套件改动）**：在 `C:/Temp/c27-stage3-probe/` 放一个**形状复制件** `.ps1`
（输出形状与 `tools/fixtures/get-window-icon.ps1` 的末行 `"SAVED={Out} size=WxH"` 一致，
且**同样不设** `$OutputEncoding` / `[Console]::OutputEncoding` ⇒ 继承 PS5.1 默认 `gb2312/936`），
用**同款捕获选项**跑两种形态。**仓内 `.ps1` 与套件一字未改。**

| | 形态 A（套件现状 `encoding:'utf8'`） | 形态 B（`buffer` + `tools/lib/ps-decode.cjs`） |
|---|---|---|
| 输出文本 | `SAVED=C:/Temp/c27-stage3-probe/����ͼ��.png size=16x16` | `SAVED=C:/Temp/c27-stage3-probe/监听图标.png size=16x16` |
| **U+FFFD 计数** | **6** | **0** |
| 含原中文 | ❌ false | ✅ true |
| 判定 | 🔴 **缺陷卡 A 成立（毁字节 · 原字节不可恢复）** | 🟢 建议修法有效 |

**证据**：`C:/Temp/c27-stage3-probe/defect-card-a.json`（探针 `defect-card-a.cjs`）· `shape-replica.ps1`。
**边界（诚实登记）**：这是**形状复制件**实测，**不是**在真套件里实跑（禁改区 + 需起 Electron 窗口才能让真脚本走到 `SAVED=` 行）。
但**机制链条完整**：真脚本末行同样回显 `$Out` 路径，且真脚本同样不设 OutputEncoding ⇒ 暴露面相同。

**风险等级**：低（需中文 `outPng` 路径才触发；本机当前 `C:\Temp\…\window-icon.png` 为 ASCII ⇒ 暴露 = 0）。
**建议修法（交人工）**：与 T1 同款 `encoding:'buffer'` + `decodePsOutput`；ASCII 路径下输出逐字不变 ⇒ 现有断言零漂移。
**本链不修**（套件红线）。

---

## 6. 8898 在位夹具 · pid 变化如实登记

| 时点 | pid | 属主命令行 | drift |
|---|---|---|---|
| 本环开工（承接环 2） | 241944 | `"D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs` | false |
| 跑跑批器自测**前** | 241944 | 同上（逐字一致） | false |
| 跑跑批器自测**后**（当前） | **415512** | 同上（**逐字一致**） | false |

- 变更来源：**跑批器自测 T17④** 的既定行为（C23 / C24 / C25 / C26 均有此坑，已知且预期）——
  它**精确停掉并重起**在位 8898 夹具；`fixture-guard` 自带「二次确认 → 精确停 → 等释放 → 重起」纪律。
- 处置前后均**核对属主命令行逐字匹配仓内夹具脚本** ⇒ **不是残留、不是无主进程** ⇒ **未发生无主静默 kill**。
- 8897 全程 `missing`（未起、未处置）；`node tools/fixture-guard.cjs status` 报 `state=stale`（口径：起于 2 s 内才算 fresh）。
- 环 1 记录的 500984 → 环 2 的 241944 → 本环的 415512：**三次变化全部如实登记**。

---

## 7. 诚实清单

**本环实测（已验证）**：
- 四个自测全绿且**恰等于基线**：34/0 · 52/0 · 162/0 · 185/0；
- `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP 运行时 `tools/list` = **27**；
- 正例 A/B **独立复跑**（用例 ① 旧版 U+FFFD×10 / 新版 0；用例 ② ASCII 整对象 JSON 逐字一致）；
- 负例 34 条逐组全绿（⑴–⑺），含「GBK 字节 ⇒ 必须回解为原中文且不得出现 U+FFFD」；
- 零回归的**构造性**字节级证明（5 个承载文件的工作树 blob id == HEAD blob id）；
- 写集 / 套件 / `.ps1` / 产品码 / 依赖清单四道红线全清（`git status --porcelain` 空）；
- 缺陷卡 A 由「推断」升级为「实测」（形状复制件，U+FFFD×6 vs 0）；
- 8898 三次 pid 变化全部登记；9223/9231/9238/9239/8897 收尾复核**均无监听**。

**本环未做（如实登记）**：
- **全量 L1 未跑**（仅 `tools/**` 改动 ⇒ 沿用 3202 PASS / 0 FAIL / 4 SKIP（107 套），可比口径 ≈3272/0/4）；
- **未在真套件里实跑缺陷卡 A**（禁改区 + 真脚本需 Electron 窗口）⇒ 用**形状复制件**替代，已明确标注；
- **未做任何 git 写**（commit / push / tag 属人工验收点）；本环只用 `status` / `diff` / `rev-parse` / `hash-object` / `show` 等只读命令；
- `docs/PS-ENCODING-SOP.md` **仍零改动**（不在本链写集）⇒ C27 普查结论交环 4 / 人工；
- 环 1 §8 登记的**口径风险**（双轴判定 vs 计划单轴措辞）**未消解** ⇒ 仍登记，等人工裁决；
- `C:\Temp\c27-stage*` 与 `C:\Temp` 既有遗留**一律未删**。

**未动的东西**：环 2 的实现（`tools/fixture-guard.cjs` / `tools/ps-decode-selftest.cjs`）· `tools/lib/ps-decode.cjs` 语义 ·
C19 已修的 6 处正确点 · 全部套件 · 全部 `.ps1` · 产品码 · 依赖清单 · 9223。

---

## 8. 环 4 交付清单（照此执行，逐项可机读核对）

1. **收官总账** `docs/relay/stage-4-inventory.md`；归档 C26 同名产物为 `docs/relay/stage-4-c26-inventory.md`
   ⇒ `stage-{1..4}-c26-inventory.md` **四份齐备** + sha256 核对
   （本链已归档 3 份：`04e216e6…` / `47b7359e…` / `d184ee27…`）。
2. **台账两笔 patch**：先 `append_stage`，再 `stage_done` + 终态 `done` + `next_session_id=""`；释放链锁。
3. **交人工**：git commit + push（**禁 `git add -A`**）；活台账 `docs/relay.json` move 腾位；
   README 目录行 + 新增 `## 5.177` + §8「当前状态（2026-12-05 · C27）」；`task.md` 第一百七十二阶段。
4. **交人工的两条待办（本链不处理）**：
   - **缺陷卡 A**（`tools/suites/phase89-e2e.cjs:219`，套件禁改区）—— 已实测成立，建议 `encoding:'buffer'` + `decodePsOutput`；
   - `docs/PS-ENCODING-SOP.md` **追加**一段 C27 普查结论（append-only，字面不改既有行）；
   - 环 1 §8 的**双轴判定口径**若被人工推翻 ⇒ 以人工裁决为准（链内不改计划内容）。
5. **L1 基线**：沿用 **3202 / 0 / 4（107 套）**，收官总账须逐字写明「本链未跑全量 L1」及理由。

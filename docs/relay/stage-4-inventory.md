# C27 · 环 4 —— 收尾交接（链终环）

> 链 `relay-chain-20261205-001108` · 标签 `[1205-0011]` · 环 4/4（`relay-04of04`）· session `b9c0a19d-388c-4f9f-be7a-36ffc1c5b93e` · 2026-12-05 01:00 起
> 计划文档：`docs/plan-relay-next24.md`（环 4 段：收官总账 · C26 同名产物归档 · 台账两笔 patch · 放锁 · 交人工）
> 上一环产物：`docs/relay/stage-3-inventory.md`（环 3 已把门禁 / 正例 A/B / 负例 34 条 / 逐字节零回归全跑绿；**本环零代码改动**）
> 写集：`docs/relay/stage-4-inventory.md`（本产物）+ `docs/relay/stage-4-c26-inventory.md`（归档副本）+ 台账 patch（2 笔）
> **本环零代码改动**：`git diff --numstat HEAD -- tools/` 仍只有环 2 的 `14  5  tools/fixture-guard.cjs`；
> 产品码 / 套件 / `.ps1` / 依赖清单 / `tools/lib/ps-decode.cjs` **零改动**；**本环零 git 写**。

---

## 0. 归档先行（C26 同名产物 · 四份齐备）

| 归档副本 | 对应 C26 同名产物 | sha256（两份逐字相同） | 与 HEAD blob 逐字相同 |
|---|---|---|---|
| `docs/relay/stage-1-c26-inventory.md` | `docs/relay/stage-1-inventory.md`（C26 版） | `04e216e6b80bf44dcf04380c3914f82f4df3ee421b330968cb9ece36d65ab361` | ✅ `27ddbafb…` |
| `docs/relay/stage-2-c26-inventory.md` | `docs/relay/stage-2-inventory.md`（C26 版） | `47b7359e9680e0d287a847b0e946282c422bfda9c003eb494d02639942ad0a19` | ✅ `2621a7e5…` |
| `docs/relay/stage-3-c26-inventory.md` | `docs/relay/stage-3-inventory.md`（C26 版） | `d184ee27bb9fb50119705bcea5db10fe298485e5bb541606b3bfe53ab7838d76` | ✅ `95680603…` |
| `docs/relay/stage-4-c26-inventory.md` | `docs/relay/stage-4-inventory.md`（C26 版 · 30234 B） | `4de36751cb4ce5c69f6359a8a9995359211f699b16d9adafab6f5a14d04459b9` | ✅ `7316c9b7…` |

**核对方式（双判据）**：`sha256sum <归档副本>` == `git show HEAD:docs/relay/stage-N-inventory.md | sha256sum`；
且 `git hash-object <归档副本>` == `git rev-parse HEAD:docs/relay/stage-N-inventory.md`。
**四份全部匹配，零缺失。** 环 4 的归档动作在本环**写本文件之前**完成（**复制不删原件**：
`cp docs/relay/stage-4-inventory.md docs/relay/stage-4-c26-inventory.md`，原件随后被本产物覆盖）。

---

## 1. 四环产物齐备性表

| 环 | 会话 id | 产物 | 状态 | 台账 patch |
|---|---|---|---|---|
| 1 取证与口径裁定（零改动） | `cebf8fe7-7ad8-4d4b-87e3-43490fdeb9f4` | `docs/relay/stage-1-inventory.md` | done | `c27-stage1-append.json` + `c27-stage1-done.json` |
| 2 实施（毁字节点修复 + 只增断言） | `632f71c9-da08-49ec-8034-6a18488e0b65` | `docs/relay/stage-2-inventory.md` | done | `c27-stage2-append.json` + `c27-stage2-done.json` |
| 3 实测对拍（自测 + A/B + 负例 + 零回归） | `4fd27776-0025-48f3-97df-19e84040c9fb` | `docs/relay/stage-3-inventory.md` | done | `c27-stage3-append.json` + `c27-stage3-done.json` |
| 4 收尾交接（本环） | `b9c0a19d-388c-4f9f-be7a-36ffc1c5b93e` | `docs/relay/stage-4-inventory.md`（本文件） | done（本环收尾后） | `c27-stage4-append.json` + `c27-stage4-close.json` |

**8 笔台账 patch**（每环 2 笔：`append_stage` → `stage_done`）；`sessions[]` 共 4 条会话 id。

---

## 2. 本链做了什么（一页总账）

### 2.1 普查结论（环 1 裁定，环 2/3 复核）

| 口径 | 结论 |
|---|---|
| 仓内 Node 侧捕获点普查 | 工具侧 **12 处**（T1–T12）+ 套件侧 **14 处**（S1–S5 分组） |
| 其中 **PowerShell 捕获点** | 工具侧 **8 处**，落在 **3 个登记文件**（环 3 静态守卫独立复现同一计数） |
| 判定口径 | **双轴**：轴 1 = 捕获形态是否把 PS 字节变成不可逆的 U+FFFD；轴 2 = 实际输出是否承载非 ASCII 进入判定 |
| **修复集** | **恰好 1 处** = **T1** `tools/fixture-guard.cjs` `findPortOwnerDetail()`（`encoding:'utf8'` ⇒ 毁字节） |
| 其余正确点 | **7 处工具侧**已用 Buffer 捕获（C19 已修 6 处 + 无捕获 1 处）⇒ **逐字不变，本链未动** |
| 套件侧 | **禁改区** ⇒ 只登记缺陷卡，**不修** |

### 2.2 唯一代码改动（环 2 落地，环 3/4 未动）

- `tools/fixture-guard.cjs` **+14 / −5**：
  `execFileSync('powershell.exe', [...])` 的 `encoding:'utf8'` ⇒ `encoding:'buffer'`，
  原始字节交给**既有**解码层 `tools/lib/ps-decode.cjs` 的 `decodePsOutput()`（utf8-first + gbk 回退）。
- **逐字未变**：PS 脚本本体 · `|` 分隔符 · 字段顺序 `pid|name|creationDate|commandLine` ·
  默认 stdio（stderr 仍继承父控制台）· `catch { return null }` 失败语义。
- 新增 `tools/ps-decode-selftest.cjs`（**新文件，不动任何既有自测文件**）：7 组共 **34 条断言**（只增）。
- `tools/lib/ps-decode.cjs` **不在 `git diff --numstat` 中** ⇒ 解码语义逐字未动 ⇒ 既有消费者
  （`tools/run-gui-suites.cjs` · `tools/lib/launch-sandbox-instance.cjs`）输出不可能漂移。

### 2.3 断言设计（环 1 §3.3 裁定 → 环 2 落地 → 环 3 全绿）

| 组 | 条数 | 判据要点 |
|---|---|---|
| ⑴ 负例（解码层） | 3 | 硬编码 cp936 字节 `D6 D0 CE C4 C2 B7 BE B6 B2 E2 CA D4` ⇒ 回解为原中文 · **无 U+FFFD** |
| ⑵ 负例（非恒真对照） | 3 | 同一字节按 utf8 硬解 ⇒ **必须**含 U+FFFD 且不可回编码 ⇒ 证明 ⑴ 不是恒真断言 |
| ⑶ 正例（真机） | 5 | 真机 `powershell.exe` 产出 14 B cp936（含 CRLF）⇒ 解码回原中文 · 无 U+FFFD |
| ⑷ 零回归对拍 | 4 | ASCII 字节 ⇒ 解码结果与 utf8 硬解**逐字节相同** · 回编码 == 原字节 |
| ⑸ 端到端（被修捕获点） | 7 | 命令行含中文的 listener（自有子进程 · 随机端口）⇒ 原中文 · **U+FFFD = 0** |
| ⑹ 静态源级守卫 | 7 | 扫 `tools/**`（排除 `tools/suites/**` 与本文件）⇒ 普查基线 = 8 处 · 无 `encoding:'utf8'` · 无 `Buffer.toString()` |
| ⑺ 结构不变量 | 5 | 字段拼接表达式逐字未变 · 按 `|` 取三处 · 键序 · 四字段重组可原样切回 · 无属主返回 `null` |

---

## 3. 门禁结果（环 3 首跑 + **环 4 复跑**）

| 门禁 | 基线 | 环 3 实测 | 环 4 复跑（本环亲跑） | 结论 |
|---|---|---|---|---|
| `node tools/ps-decode-selftest.cjs` | 新增 ≥34/0 | PASS **34 / FAIL 0** | PASS **34 / FAIL 0** | ✅ |
| `node tools/fixture-guard.cjs --selftest` | ≥52/0 | PASS **52 / FAIL 0** | PASS **52 / FAIL 0** | ✅ 恰等于基线 |
| `node tools/run-gui-suites-selftest.cjs` | ≥162/0 | PASS **162 / FAIL 0** | **未复跑**（见 §3.1） | ✅ 环 3 实测 |
| `node tools/regress-diff-selftest.cjs` | 185/0 | PASS **185 / FAIL 0** | 未复跑（不涉本链） | ✅ |
| `pnpm typecheck` | RC0 | RC0 | 未复跑（不涉本链） | ✅ |
| `pnpm build` | RC0 | RC0 | 未复跑（不涉本链） | ✅ |
| MCP 运行时工具数 | 27 | **27**（真机 `tools/list`） | 未复测（未动 MCP） | ✅ |
| 全量 L1 | **不跑**（仅 `tools/**` 改动） | 未跑 | 未跑 | ✅ 按计划执行 |

**环 4 复跑证据**：`C:/Temp/c27-stage4-probe/fixture-guard-selftest.txt`（末行 `PASS 52 / FAIL 0`）·
`C:/Temp/c27-stage4-probe/ps-decode-selftest.txt`（末行 `PASS 34 / FAIL 0`）。**Temp 目录一律不删。**

### 3.1 为什么环 4 不复跑跑批器自测

跑批器自测 **T17④** 的既定行为是**精确停掉并重起在位 8898 夹具**（C23–C26 同一坑）。
环 3 已跑过并如实登记 pid 变化（241944 → 415512）；环 4 再跑只会**再制造一次无谓的 pid 变化**，
而 8898 是**在位仓内夹具**、不是残留 ⇒ **本环选择不再扰动它**，改为**只读核对**（见 §6）。

### 3.2 L1 基线口径（须逐字写明）

**本链未跑全量 L1**（仅 `tools/**` 改动 ⇒ 不影响任何套件与产品码）⇒
**L1 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 **≈3272 / 0 / 4**（**本链未重新证明**）。

---

## 4. 字节级零回归证据（链级汇总）

### 4.1 构造性证明：承载既有捕获点的源文件 **blob id 逐字等于 HEAD**

| 文件（承载的捕获点） | 工作树 blob | HEAD blob | 逐字相同 |
|---|---|---|---|
| `tools/lib/ps-decode.cjs`（解码层 · 三消费者共同依赖） | `134f43e6ea82e52d68b013b8b0001b19336b0728` | `134f43e6ea82e52d68b013b8b0001b19336b0728` | ✅ |
| `tools/run-gui-suites.cjs`（T7–T10 · C19 已修） | `5e545ddb86f890b43f5eeac71791181596454e33` | `5e545ddb86f890b43f5eeac71791181596454e33` | ✅ |
| `tools/lib/launch-sandbox-instance.cjs`（T3 T4 · C19 已修） | `0b9387872b9a08e39aae651ea6ecef555067aa84` | `0b9387872b9a08e39aae651ea6ecef555067aa84` | ✅ |
| `tools/run-gui-suites-selftest.cjs`（既有自测） | `2457a3682e5f4279890f349d29b0b3b072499045` | `2457a3682e5f4279890f349d29b0b3b072499045` | ✅ |
| `tools/regress-diff-selftest.cjs`（既有自测） | `0ac109ad4076f871761dba0f22b206f7c27b36c6` | `0ac109ad4076f871761dba0f22b206f7c27b36c6` | ✅ |
| `tools/fixture-guard.cjs`（**本链唯一改动点 T1**） | `a1fd8b26…` | `f2925637…` | ❌ **故意不同**（+14/−5） |

⇒ **前 5 个文件与 HEAD 逐字节相同 ⇒ 已修点（T3 T4 T7–T10）与解码层输出逐字节不变（构造性证明，非抽样）。**
⇒ **断言名静态差集（基线减现版）= 空集**（三个既有自测文件逐字节未变 ⇒ 断言名集合逐字相同）。

### 4.2 正例 A/B（环 3 独立复跑，环 4 引用不改）

| 用例 | 旧版（HEAD · `encoding:'utf8'`） | 新版（工作树 · buffer + `decodePsOutput`） |
|---|---|---|
| ① 命令行含中文的 listener | U+FFFD **10** · 中文丢失（hex `EF BF BD`） | U+FFFD **0** · 原中文在位（hex `E7 9B 91 … E6 96 87`）· pid/name/creationDate 逐字相同 |
| ② ASCII 在位 8898 夹具 | 整对象 JSON **逐字节相同** · commandLine hex 逐字相同 | 同左 ⇒ **零回归对拍成立（字节级证据）** |

**装置**：`C:/Temp/c27-stage2-probe/ab.cjs` + `head-fixture-guard.cjs`（= `git show HEAD:tools/fixture-guard.cjs`）· `C:/Temp/c27-stage3-probe/defect-card-a.json`。

---

## 5. 红线自检（`git status --porcelain --untracked-files=all` + `git diff --numstat`）

| 红线 | 判据 | 实测 |
|---|---|---|
| 写集仅 `tools/**` + `docs/relay/stage-*-inventory.md` + 台账 patch | `git diff --numstat HEAD -- tools/` | **仅** `14  5  tools/fixture-guard.cjs`（环 2 改动） |
| 套件零改动 | `git status --porcelain -- tools/suites/` | **空** |
| 任何 `.ps1` 零字节改动 | `git status --porcelain -- '*.ps1'` | **空**（`.gitattributes` 仅约束 `*.ps1 text eol=lf`） |
| 产品码零改动 | `git status --porcelain -- electron/ src/ resources/` | 仅 4 个**链前遗留 untracked**（`electron/shared/clear-data.js` · `electron/shared/types.js` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）⇒ **无任何已跟踪文件被改** |
| 依赖清单零改动 / 零新增依赖 | `git status --porcelain -- package.json pnpm-lock.yaml` | **空** |
| 解码层语义零改动 | `git diff --numstat HEAD -- tools/lib/ps-decode.cjs` | **空**（不在 diff 中） |
| `launch-ecclaw.vbs`（链前遗留 untracked） | — | 原样在位，**不提交也不删** |
| 9223 全程不碰 | 收尾 `Get-NetTCPConnection` | 9223 / 9231 / 9238 / 9239 / 8897 **五个端口均无监听**（本环未起任何 Electron 实例） |
| 零 git 写 | — | 本环只跑 `status` / `diff` / `rev-parse` / `hash-object` / `show` / `sha256sum` 等**只读**命令；**无 commit / push / tag / stash / checkout** |

---

## 6. 8898 在位夹具 · 只读核对（本环未处置）

| 时点 | pid | 属主命令行 | drift |
|---|---|---|---|
| 环 1 开工 | 500984 | `"D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs` | false |
| 环 2（跑批器自测后） | 241944 | 同上（逐字一致） | false |
| 环 3（跑批器自测后） | 415512 | 同上（逐字一致） | false |
| **环 4 收尾（本环）** | **415512** | 同上（**逐字一致**） | false |

- 本环**未跑跑批器自测**（见 §3.1）⇒ **pid 未再变化**；本环对 8898 **只读**，**未发出任何 kill**。
- 属主命令行逐字匹配仓内夹具脚本 ⇒ **在位夹具，非残留、非无主** ⇒ **禁止无主静默 kill** 的纪律未被触发。
- 8897 全程 `EMPTY`（未起、未处置）。

---

## 7. 留人工的开放项（本链**不处理**）

| # | 事项 | 状态 |
|---|---|---|
| **缺陷卡 A** | `tools/suites/phase89-e2e.cjs:219` 的 `execFileSync(..., { encoding:'utf8' })` **实测成立**毁字节（形状复制件：utf8 硬解 U+FFFD×6 / buffer + 解码层 U+FFFD=0）⇒ **套件红线，本链不修** | **建议修法**：与 T1 同款 `encoding:'buffer'` + `decodePsOutput`；ASCII 路径下输出逐字不变 ⇒ 现有断言零漂移 |
| **SOP 追加** | `docs/PS-ENCODING-SOP.md` **追加**一段 C27 普查结论（append-only，字面不改既有行） | 不在本链写集 ⇒ **零改动** |
| **双轴判定口径** | 环 1 §8 登记的口径风险：计划文档措辞是**单轴**，本链按**双轴**（轴 1 机制 × 轴 2 暴露）收窄了修复集（1 处而非全部 8 处） | **未消解**，等人工裁决；若被推翻，以人工裁决为准（链内不改计划内容） |
| **残余歧义** | 恰好是合法 UTF-8 的 GBK 字节仍会被误判（解码层固有）⇒ 本链**刻意不改** `ps-decode.cjs` 语义（改它会让既有消费者漂移） | 需源侧统一编码才能根治 |
| **方向 B** | Node 输出 ⇒ PS 捕获：仓内**零调用点**（C17-7.3 的中文告警乱码来源在**仓外**） | 本链**不碰**，如实登记 |
| **L1 基线** | 本链未跑全量 L1 ⇒ 沿用 3202/0/4（107 套），可比 ≈3272/0/4 | 本链**未重新证明** |

---

## 8. 交人工清单（**本环零 git 写**，以下全部由人执行）

### 8.1 git commit + push（**禁 `git add -A`** —— 5 个链前遗留未跟踪文件**不提交也不删**）

建议**逐文件点名**入暂存区（按 C26 惯例）：

```
docs/plan-relay-next24.md
docs/relay/stage-1-inventory.md
docs/relay/stage-2-inventory.md
docs/relay/stage-3-inventory.md
docs/relay/stage-4-inventory.md
docs/relay/stage-1-c26-inventory.md
docs/relay/stage-2-c26-inventory.md
docs/relay/stage-3-c26-inventory.md
docs/relay/stage-4-c26-inventory.md
docs/relay/c27-stage1-append.json
docs/relay/c27-stage1-done.json
docs/relay/c27-stage2-append.json
docs/relay/c27-stage2-done.json
docs/relay/c27-stage3-append.json
docs/relay/c27-stage3-done.json
docs/relay/c27-stage4-append.json
docs/relay/c27-stage4-close.json
tools/fixture-guard.cjs
tools/ps-decode-selftest.cjs
```

**不得入暂存**：`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` ·
`resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`（链前遗留 untracked）。
**另需人工决定**：`docs/relay.json`（活台账）—— 先 **move** 腾位再决定是否入库（见 8.2）。

### 8.2 活台账 `docs/relay.json` **move** 腾位（否则下一条链 `start-relay` exit 3）

`docs/relay.json` **必须 move（不是 copy）**出 `docs/relay/` 根目录，否则下一条链的 `start-relay.ps1`
会因「台账存在但 status=done / next_session_id 非空」拒绝起链。建议（沿用 C26 惯例）：

```
git mv docs/relay.json docs/relay/ledger-moved-2026-12-05-phase172c27chain.json
```

（先 `move` 再 commit；`.relay-watch.lock` / `.watch-state.json` 等运行时状态文件不入库。）

### 8.3 README 追加（**人工粘贴**，本环未改 README）

**目录行**（第 206 行，`README.md`）：

```
| 逐阶段交付流水（172 个阶段） | §5.x 各小节，§5.177 为最新 |
```

**新增小节**（插在 `## 5.176 …` 段之后、`## 6. 技能与文件库` 之前）：

```markdown
## 5.177 仓内 PS 捕获点普查 · 字节级回解判定（第一百七十二阶段 · 接力 C27 链 Stage 1–4）

> **接力链 stage 1–4**（链 `relay-chain-20261205-001108` / tag `1205-0011`，4/4 done，锁已释放）；
> 计划 `docs/plan-relay-next24.md`；
> 证据 `docs/relay/stage-{1,2,3,4}-inventory.md`（C26 同名产物已归档 `stage-{1,2,3,4}-c26-inventory.md`）。

- **目标**：把仓内所有「Node 侧调用 PowerShell 并捕获其输出」的代码点**逐个做字节级回解判定**，
  把**会毁字节**的捕获点（GBK/cp936 字节被按 UTF-8 硬解 ⇒ U+FFFD ⇒ 原字节不可恢复）改成
  Buffer 捕获 + 既有解码层 `tools/lib/ps-decode.cjs`（utf8-first + gbk 回退），并为该判定加**可机读只增断言**。
- **普查结论**：工具侧 12 处捕获点（T1–T12）+ 套件侧 14 处（S1–S5）；其中 **PowerShell 捕获点 8 处**（3 个登记文件）。
  按**双轴**口径（轴 1 = 捕获形态是否把 PS 字节变成不可逆 U+FFFD；轴 2 = 实际输出是否承载非 ASCII 进入判定），
  **修复集恰好 1 处** = `tools/fixture-guard.cjs` 的 `findPortOwnerDetail()`（`encoding:'utf8'` ⇒ 毁字节）。
- **改法**：`tools/fixture-guard.cjs` **+14 / −5** —— `encoding:'utf8'` ⇒ `encoding:'buffer'` + `decodePsOutput(...)`；
  PS 脚本本体 / `|` 分隔符 / 字段顺序 `pid|name|creationDate|commandLine` / 默认 stdio / `catch⇒null` **逐字未变**；
  `tools/lib/ps-decode.cjs` 的**解码语义一字未改**。
- **断言（只增）**：新文件 `tools/ps-decode-selftest.cjs`，7 组 **34 条**（GBK 负例回解原中文且零 U+FFFD ·
  utf8 硬解对照必须含 U+FFFD 以证明非恒真 · 真机 cp936 正例 · ASCII 逐字节零回归 · 端到端经被修捕获点 ·
  静态源级守卫 · 字段分隔与顺序不变量）；**既有三个自测文件一字未动** ⇒ 断言名静态差集 = 空集。
- **实测（环 3 首跑 + 环 4 复跑）**：新增自测 **34/0** · 夹具守卫自测 **52/0** · 跑批器自测 **162/0** ·
  差分器自测 **185/0** · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27**；
  正例 A/B：旧形态 **U+FFFD×10** 且中文丢失，新形态 **U+FFFD=0** 且原中文在位；ASCII 路径**整对象逐字节相同**。
- **基线**：不跑全量 L1（仅 `tools/**` 改动）⇒ **L1 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，
  可比口径 **≈3272 / 0 / 4**（本链未重新证明）。
- **留人工**：缺陷卡 A（`tools/suites/phase89-e2e.cjs:219`，套件红线，**未修**）·
  `docs/PS-ENCODING-SOP.md` 追加 C27 结论（**零改动**）· 环 1 §8 双轴口径风险（**未消解**）。
```

**§8 当前状态**（在 §8 段首、`**当前状态（2026-12-04 · C26）**` **之前**插入）：

```markdown
**当前状态（2026-12-05 · C27）**：接力链 C27「仓内 PS 捕获点普查 · 字节级回解判定」四环收官（§5.177 / 第一百七十二阶段），
仓内「Node 侧调 PowerShell 并捕获其输出」的代码点已**逐个做字节级回解判定**：工具侧 12 处 + 套件侧 14 处，
其中 PowerShell 捕获点 8 处；按双轴口径（轴 1 毁字节机制 × 轴 2 非 ASCII 暴露面）**修复集恰好 1 处** ——
`tools/fixture-guard.cjs` 的 `findPortOwnerDetail()` 原用 `encoding:'utf8'`，把 PS5.1 的 cp936 字节按 UTF-8 硬解
⇒ U+FFFD ⇒ **原字节不可恢复**；改后为 **Buffer 捕获 + 既有解码层** `tools/lib/ps-decode.cjs`（utf8-first + gbk 回退），
PS 脚本 / `|` 分隔符 / 字段顺序 / 默认 stdio / 失败语义**逐字未变**，`ps-decode.cjs` 解码语义**一字未改**。
新增只增断言文件 `tools/ps-decode-selftest.cjs`（7 组 34 条）：GBK 字节**必须回解为原中文且不得出现 U+FFFD**
（负例）+ utf8 硬解对照**必须**含 U+FFFD（证明前条非恒真）+ 真机 cp936 正例 + ASCII 逐字节零回归 +
端到端经被修捕获点 + 静态源级守卫 + 字段分隔与顺序不变量。
门禁：新增自测 **34/0** · 夹具守卫自测 **52/0** · 跑批器自测 **162/0** · 差分器自测 **185/0** ·
`pnpm typecheck` / `pnpm build` RC0 · MCP **27**；正例 A/B：旧形态 U+FFFD×10 且中文丢失，新形态 U+FFFD=0 且原中文在位；
ASCII 路径整对象**逐字节相同**。**产品码 / 套件 / `.ps1` / 依赖零改动**，不跑全量 L1 ⇒
**L1 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**（可比口径 ≈3272 / 0 / 4，本链未重新证明）。
**C26 的成果继续在位**：
```

### 8.4 `task.md` 追加（**人工粘贴**，本环未改 task.md）

```markdown
## 第一百七十二阶段（2026-12-05 · 接力 C27 链 Stage 1–4）：仓内 PS 捕获点普查 · 字节级回解判定收官 ✅

- **性质**：C27 链收官轮（仅 `tools/**` + 文档；**链环零 git 写**）。链：`relay-chain-20261205-001108` / tag `1205-0011`，4/4 done。目标 = `docs/plan-relay-next24.md`（B33 裁决候选 #13）。首环 session `cebf8fe7-7ad8-4d4b-87e3-43490fdeb9f4`。
- **本链四环**：stage1 取证与口径裁定（零改动：12 处工具侧 + 14 处套件侧捕获点普查 · 双轴判定口径 · 修复集裁定为 1 处）→ stage2 实施（`tools/fixture-guard.cjs` +14/−5 + 新增只增断言文件 34 条）→ stage3 纯实测对拍（门禁 / 正例 A/B / 负例 34 条 / 逐字节零回归）→ stage4 收尾交接（收官总账 + C26 四份归档副本核对 + 门禁复跑 + 台账终态 + 放锁）。
- **判定口径（双轴）**：轴 1 = 捕获形态是否把 PS 字节变成**不可逆**的 U+FFFD；轴 2 = 实际输出是否承载非 ASCII 进入判定；**修复集 = 轴 1 命中且捕获内容可能合法含非 ASCII** ⇒ **恰好 1 处**（T1 `tools/fixture-guard.cjs` `findPortOwnerDetail()`）。
- **写集**：`tools/fixture-guard.cjs`（+14 / −5，`encoding:'utf8'` ⇒ `encoding:'buffer'` + 既有 `decodePsOutput`）+ **新文件** `tools/ps-decode-selftest.cjs`（34 条，只增）；产品码 / 套件 / `.ps1` / 依赖零改动；`tools/lib/ps-decode.cjs` 语义**一字未改**。
- **实测对拍（环 3 首跑 + 环 4 复跑）**：新增自测 **34/0** · 夹具守卫自测 **52/0** · 跑批器自测 **162/0** · 差分器自测 **185/0** · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27**；正例 A/B：旧形态 U+FFFD×10 且中文丢失，新形态 U+FFFD=0 且原中文在位；ASCII 路径**整对象 JSON 逐字节相同**；既有 5 个承载文件工作树 blob id == HEAD blob id ⇒ 零回归是**构造性**证明，断言名静态差集 = 空集。
- **基线**：不跑全量 L1（仅 `tools/**` 改动）⇒ **L1 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 **≈3272 / 0 / 4**（本链未重新证明）。
- **诚实清单**：全量 L1 未跑 · 缺陷卡 A（`tools/suites/phase89-e2e.cjs:219`，套件红线）**未修**（形状复制件实测：utf8 硬解 U+FFFD×6 vs buffer+解码层 0）· `docs/PS-ENCODING-SOP.md` **零改动**（不在写集）· 环 1 §8 **双轴口径风险未消解**（等人工裁决）· 环 4 **不复跑跑批器自测**（T17④ 会停并重起在位 8898 夹具 ⇒ 改为只读核对，pid 未再变化）。
- **8898 在位夹具**：pid 轨迹 500984 → 241944 → 415512（环 4 收尾仍为 415512，属主命令行逐字匹配仓内 `tools/fixtures/fixture-server.cjs`，drift=false，**本环未发出任何 kill**）；8897 全程 EMPTY；9223 / 9231 / 9238 / 9239 收尾复核均无监听。
- **交付**：`tools/fixture-guard.cjs` + `tools/ps-decode-selftest.cjs`（唯一代码改动）· `docs/relay/stage-{1,2,3,4}-inventory.md`（C27 版，C26 版归档 `stage-{1,2,3,4}-c26-inventory.md`）· `docs/relay/c27-stage{1,2,3}-{append,done}.json` + `c27-stage4-{append,close}.json`（8 笔台账 patch）· `docs/plan-relay-next24.md` · README §5.177 + §8 + 目录行 · 本阶段。
- **状态**：台账 `status=done`、`current_stage=5`（> `max_stages=4` = 完成信号）、四环全 done、`blocked_on=[]`、`next_session_id` 清空、锁已释放；活台账 `docs/relay.json` **待人工 move 腾位**（`ledger-moved-2026-12-05-phase172c27chain.json`）；本阶段 commit 按清单逐文件点名（**禁 `git add -A`** —— 5 个链前遗留未跟踪文件不提交也不删），push 按用户明示授权执行。
```

---

## 9. 诚实清单（环 4 亲跑 / 未做）

**本环已验证（亲跑）**：
- C26 同名产物**四份归档副本**与 HEAD blob **sha256 + blob id 双判据逐字相同**（零缺失）；
- `tools/fixture-guard.cjs --selftest` **52/0** 复跑（环 4 亲跑，注入假属主 ⇒ 未探真实端口、未动 8898）；
- `tools/ps-decode-selftest.cjs` **34/0** 复跑（7 组全绿；只起自有子进程并精确 `child.kill()`，未碰 8897/8898/9223）；
- `git diff --numstat HEAD -- tools/` = **仅** `14 5 tools/fixture-guard.cjs`；
- `git status --porcelain --untracked-files=all` 四道红线核对（套件空 / `.ps1` 空 / 依赖清单空 / 产品码仅 4 个链前遗留 untracked）；
- 端口收尾复核：9223 / 9231 / 9238 / 9239 / 8897 **全空**；8898 = pid 415512，属主命令行逐字匹配仓内夹具（**只读**）；
- 本环**零 git 写**、零 `.ps1` 改动、零产品码改动、零新增依赖。

**本环未做（如实登记）**：
- **未复跑**跑批器自测 / 差分器自测 / `pnpm typecheck` / `pnpm build` / MCP 计数（环 3 已实跑且本链未触其代码面；跑批器自测会扰动在位 8898 ⇒ 刻意不跑）；
- **未跑全量 L1** ⇒ L1 基线沿用 **3202 / 0 / 4（107 套）**，可比 ≈3272/0/4（**本链未重新证明**）；
- **缺陷卡 A 未修**（套件红线）；**`docs/PS-ENCODING-SOP.md` 零改动**（不在写集）；
- 环 1 §8 的**双轴口径风险未消解**（等人工裁决）；
- **未做任何 git 写**（commit / push / tag / stash / checkout 属人工验收点）；
- **活台账 `docs/relay.json` 未 move**（交人工，见 §8.2）；
- `C:\Temp\c27-stage*` 与 `C:\Temp` 既有遗留**一律未删**；本环新增证据目录 `C:/Temp/c27-stage4-probe/`（2 个文件）。

**未动的东西**：`tools/lib/ps-decode.cjs` 语义 · C19 已修的 6 处正确捕获点 · 全部套件 · 全部 `.ps1` ·
产品码 · 依赖清单 · 9223 · 5 个链前遗留 untracked 文件。

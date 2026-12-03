# C21 · Stage 1 取证与口径裁定（`.ps1` 换行口径固定）

> 链 `relay-chain-20261203-162502` · 标签 `[1203-1625]` · link `relay-01of04` · session `c57f35c1-0053-4b05-86df-b5b373335c45` · 2026-12-03
> 目标：**C21 = 固定仓内 `.ps1` 换行口径**（新增 `.gitattributes`，消除 `core.autocrlf=true` 导致的未来 checkout/clone 落 CRLF），并**实测** CRLF 对链上既有断言的真实影响面（真破/假破清单，不预设结论）；除 `.gitattributes` 外零 `.ps1` 字节改动，产品码 / 套件 / summary / 差分器零改动。
> 计划真源：`docs/plan-relay-next18.md`（C21 四环设计 · 环 1）
> 同名归档：C20 的 `stage-1-inventory.md` 已先 `cp` 为 `docs/relay/stage-1-c20-inventory.md`（**复制，原件未删**，沿用 C20 处理 C19 同惯例）。**环 2 写 `stage-2-inventory.md` 前必须先 `cp` 为 `stage-2-c20-inventory.md`**，环 3/环 4 同理。
> 本环性质：**只读取证 + 写本产物 + 归档副本 + 台账 patch**；`tools/**`、`docs/` 常驻文档、产品码 **零改动**；**零 git 写**（所有实验在 `C:\Temp` 的临时克隆里做）。

---

## 0. 结论摘要（先结论后细节）

| # | 结论 | 性质 |
|---|---|---|
| C1 | **隐患已实锤**：本机 `core.autocrlf=true` 来自 **system 级**（local/global 皆空），仓内**无 `.gitattributes`** ⇒ 今天做一次全新 clone，8 个 `.ps1` **全部落成 CRLF**（实测 `w/crlf`） | 已实测 |
| C2 | **影响面比预想小**：全仓**唯一**的字节级换行断言是跑批器自测 `T18 ⑩`（`⑩ .ps1 仍为纯 LF（CRLF 计数=0）`）⇒ 这是**唯一真破点**；其余 6 类路径经静态判定 + 实测均为**不敏感** | 已实测 + 判定 |
| C3 | **PS 侧结论**：`.ps1` 源文件的换行风格**不影响**它自己的 stdout（PS 管道输出恒为 CRLF，实测 `78 0d 0a`），也**不影响** PS5.1 解析（CRLF 副本执行 rc=0、输出逐字相同）⇒ 「源文件落 CRLF」本身不会让脚本跑歪 | 已实测 |
| C4 | **方案 A 有效**：`.gitattributes` 写 `*.ps1 text eol=lf` ⇒ 即使 `core.autocrlf=true`，强制重写工作副本仍落 **LF**，且 **BOM 保留**；`git add --renormalize .` 对现有 8 个文件**零漂移** | 已实测（临时克隆） |
| C5 | **方案 B 否决**：`*.ps1 -text` 不做规范化 ⇒ 今天的 LF 只是「blob 恰好是 LF」，**不构成仓库级保证** | 已实测 + 判定 |
| C6 | **范围裁定**：只管 `.ps1`，**不扩** `.md/.json/.cjs/.ts` ⇒ 这些类型落 CRLF 无功能风险，扩范围只会放大 blast radius | 判定 |
| C7 | **写集裁定**：环 2 只允许 **新增 `.gitattributes`** + 增补 `docs/PS-ENCODING-SOP.md` + 链产物；**除 `.gitattributes` 外零 `.ps1` 字节改动**、零产品码/套件/summary/差分器改动、**禁改 `core.autocrlf`（含 global/system）**、禁 `git add -A` | 裁定 |

---

## 1. 基线核对

| 项 | 值 | 判据 |
|---|---|---|
| `docs/relay.json` `status` | `running` | ✓ |
| `current_stage` / `max_stages` | `1` / `4` | ✓ 本环 == current_stage，未超上限 |
| 链锁 | `LOCK_RENEWED holder=c57f35c1-…`（本会话持有） | ✓ |
| HEAD | `94eebbb`（= `origin/main`） | ✓ 与计划文档基线一致（`2908703` + C21 计划入库那一笔） |
| `.gitattributes` | **不存在** | ✓ 与计划文档前置实测一致 |
| `core.autocrlf` | local=空 / global=空 / **system=true** | ✓ 只有 `.gitattributes` 能跨机修 |
| 活台账 `docs/relay.json` | **未跟踪**（`git status` 显示 `?? docs/relay.json`） | ⇒ 台账不受 checkout 影响（§3-E6） |
| 台账 patch 文件 | `.gitignore:32 docs/relay/p*.json` 已忽略 | ⇒ patch 文件不入库、不受 EOL 转换影响 |

---

## 2. 清单化：8 个 tracked `.ps1` 的字节状态

`git ls-files --eol -- "*.ps1"` ⇒ 全部 `i/lf w/lf attr/(空)`（`attr/` 空 = **无任何属性约束**）。
字节级实测（探针 `C:\Temp\ecclaw-eol-probe.ps1`，逐文件读字节计数）：

| # | 文件 | 字节 | BOM | CRLF | 纯 LF | 裸 CR | 执行器 | sha256 前 16 |
|---|---|---|---|---|---|---|---|---|
| 1 | `docs/relay/relay-ledger.ps1` | 45524 | ✗ | 0 | 903 | 0 | **pwsh(PS7)** | `c8e393fc848c3d38` |
| 2 | `docs/relay/relay-lock.ps1` | 25728 | ✗ | 0 | 628 | 0 | **pwsh(PS7)** | `e6720164d93e2027` |
| 3 | `docs/relay/relay-spawn.ps1` | 30325 | ✗ | 0 | 631 | 0 | **pwsh(PS7)** | `d78daa124e737bdb` |
| 4 | `docs/relay/start-relay.ps1` | 64019 | ✗ | 0 | 1006 | 0 | **pwsh(PS7)** | `c6855acfb4b90d8a` |
| 5 | `tools/fixtures/get-window-icon.ps1` | 1901 | ✓ | 0 | 43 | 0 | powershell.exe(PS5.1) | `f29543eb555011e4` |
| 6 | `tools/read-run-log.ps1` | 3253 | ✓ | 0 | 73 | 0 | 人工 / pwsh | `d516954bda69006b` |
| 7 | `tools/start-sandbox-electron.ps1` | 5206 | ✓ | 0 | 80 | 0 | powershell.exe(PS5.1) | `eb05eb5bb2099235` |
| 8 | `tools/stop-sandbox-electron.ps1` | 2099 | ✓ | 0 | 42 | 0 | powershell.exe(PS5.1) | `11e59d2566ad6b88` |

**读法（两个正交维度，不要混）**

- **BOM 维度**：`docs/relay/*.ps1`（4 个）**无 BOM**，但全部由 **pwsh(PS7)** 执行 ⇒ PS7 默认按 UTF-8 读 ⇒ **无 GBK 风险**；
  `tools/*.ps1`（4 个）**有 BOM** 且有 PS5.1 执行路径 ⇒ 同样安全。⇒ **BOM 与 CRLF 是两件事：CRLF 修不掉 BOM，也不制造 BOM 问题。**
- **CRLF 维度**：8 个当前**全部纯 LF**，但 `attr/` 为空 ⇒ **下一次 clone / checkout 会落 CRLF**（§4 已实锤）。

---

## 3. 影响面取证（逐条判定 · 不预设结论）

> 判据口径：**「敏感」= 该路径的判定量会因 `\r` 出现而改变；「不敏感」= 已用实测或可判定的语义证明其不变；「待实测」= 静态不足以判定，列给环 3。**

| # | 路径 / 断言 | 位置 | 判定 | 证据 |
|---|---|---|---|---|
| **E1** | 跑批器自测换行断言 `⑩ .ps1 仍为纯 LF（CRLF 计数=0）` | `tools/run-gui-suites-selftest.cjs:695-700` | **敏感 · 唯一真破点** | 判据式 `crlf === 0`；实测 CRLF 副本 `crlf=80` ⇒ 必红。**全仓 `tools/**` 里唯一的字节级换行断言**（grep `crlf\|CRLF\|0x0d` 命中仅此一处） |
| E1b | 同组 `⑩ .ps1 保留 BOM` / `⑩ .ps1 含 OutputEncoding=UTF8 行` | 同上 699-704 | **不敏感** | BOM 与 EOL 无关（实测 A1：`bom=True` 仍成立）；`split('\n')` + `trim()` + `includes()` 对 `\r` 稳健 |
| **E2** | `pid=` 行正则匹配 | `tools/run-gui-suites.cjs:236` `/pid=(\d+)/.exec(out)` | **不敏感** | ① 正则无行尾锚点，`\d+` 不受 `\r` 影响；② **PS 管道输出恒为 CRLF**（实测 `powershell.exe -Command "Write-Output 'x'"` → 字节 `78 0d 0a`）⇒ 跑批器今天读到的就是 CRLF 流，源文件换行改不改都一样 |
| **E3** | `killed: <ids>` 输出行的匹配 | `tools/run-gui-suites.cjs:261-288`（`stopPort`） | **不敏感** | 该串**未被任何断言匹配**（`grep 'killed:'` 仅命中 `run-gui-suites-selftest.cjs:352/602` 两条**自造的假 stdout**，与真脚本无关）；实测 PS5.1 执行 **CRLF 副本** `stop-sandbox-electron.ps1` → rc=0、输出 `[killed: ]`，与 **LF 原版逐字相同** |
| **E4** | `!!` 端口残留告警行字段切分 | `tools/run-gui-suites.cjs:392-410` + 自测 `:674-689` | **不敏感** | 告警文案由 **JS 侧 `buildPortResidueWarning` 生成**（不是 `.ps1` 产出），断言用 `includes()`（无行尾锚点）；与 `.ps1` 换行无因果链 |
| **E5** | PS 输出解码层（`tools/lib/ps-decode.cjs` / `tools/read-run-log.ps1`）是否把 `\r` 计入内容、是否干扰 U+FFFD 判据 | `ps-decode.cjs:25-26,89` · `read-run-log.ps1:21-27` | **不敏感** | 解码判据只看 **U+FFFD**；`\r` 是合法 ASCII 字节 ⇒ 不产生替换符，也不改变「UTF-8 优先 / GBK 回退」的分支判定 |
| **E6** | 闸门脚本的 **ASCII patch 读写与 sha256 计算**（CRLF 是否影响 CAS） | `docs/relay/relay-ledger.ps1:128`（`Get-FileHash`）、`:539`（patch 读）、`:882-892`（写后回读） | **不敏感** | ① sha256 = `Get-FileHash` **按磁盘原始字节**算，每次都从盘上重算 ⇒ 自洽；② patch 文件是 **ASCII JSON**，`ConvertFrom-Json` 与行尾无关；③ patch 文件被 `.gitignore:32` 忽略、活台账 `docs/relay.json` **未跟踪** ⇒ 二者都不经 checkout ⇒ 永不受换行转换影响 |
| **E7** | `tools/fixtures/get-window-icon.ps1` | `tools/suites/phase89-e2e.cjs:219-231` | **不敏感** | 产物是 **PNG 二进制**（EOL 无关）；文本输出 `PID=/WM_GETICON=/SAVED=` 被断言用 **正则** `/NO_ELECTRON_WINDOW\|NO_ICON_HANDLE/` 与 `replace(/\r?\n/g,' \| ')` 消费 ⇒ CRLF 兼容 |
| **E8** | PS5.1 解析 CRLF 源文件是否出错（phase92 同款「吞 LF」隐患是否会被 CRLF 触发） | — | **不敏感** | 实测：把 `stop-sandbox-electron.ps1` 转成 CRLF 副本（保留 BOM）后用 **powershell.exe(PS5.1)** 执行 → rc=0、输出与 LF 原版逐字相同。phase92 的根因是 **BOM 缺失导致 GBK 字节错位**（逐字节移位可能吞掉 LF），**与 CRLF 无关**；且 `tools/*.ps1` 全带 BOM，`docs/relay/*.ps1` 由 PS7 跑 ⇒ 该隐患当前不存在 |
| E9 | 链上「保 BOM / 纯 LF / CRLF=0」自检本身 | `tools/run-gui-suites-selftest.cjs:691-705` | **= E1** | 见 E1 |
| E10 | 其它仓内 `.ps1` 捕获点（构建 / CI / `tools/suites/**` 内直接调 PS） | 全仓 grep `powershell.exe\|powershell -` | **不敏感** | 命中仅 3 个执行点：`run-gui-suites.cjs`（start/stop，PS5.1 + 有 BOM）、`phase89-e2e.cjs`（get-window-icon，PS5.1 + 有 BOM）；`docs/relay/*.ps1` 全部由 **pwsh** 驱动；**无任何 CI/构建脚本调 `.ps1`** |
| E11 | 全仓其它文件类型（`.md/.json/.cjs/.ts`）落 CRLF 的功能风险 | — | **不敏感** | JSON 解析器、Node、TS 编译器对 CRLF 均无感；`.gitattributes` 若扩到全仓会牵动全部历史文件的规范化 ⇒ 扩范围只有坏处没有好处（§5） |

### 3.1 真破 / 假破清单（阶段 1 判定版）

| 分类 | 条目 | 说明 |
|---|---|---|
| **真破（已定位）** | **E1**：`run-gui-suites-selftest.cjs:700` `⑩ .ps1 仍为纯 LF（CRLF 计数=0）` | 若 `.ps1` 落 CRLF ⇒ 跑批器自测**少 1 条 PASS**（142 → 141）。**这不是假红**：它守的正是「仓内 `.ps1` 必须纯 LF」这条铁律，`.gitattributes` 落地后它自然回绿 |
| **假破（会红但与 CRLF 无关）** | 无（E2/E4/E5/E6/E7/E10 均判定为真不敏感） | — |
| **待实测（交环 3）** | E1 的**官方级**复现（整套自测在 CRLF 副本上的 PASS/FAIL 明细） | 阶段 1 已用「判据式 + 实测字节数」证明它必红；环 3 需在**副本**上跑整套出正式清单 |

---

## 4. 隐患实锤 + 方案裁定（全部在临时克隆里做，仓内零改动）

探针：`C:\Temp\c21-stage1-probe.ps1` / `probe2.ps1` / `probe3.ps1`；克隆根：`C:\Temp\c21-probe-162815\{cloneA,cloneB,cloneC}`
（`git clone --no-hardlinks`，**只写 `C:\Temp`**，源仓只被读；git 版本 `2.54.0.windows.1`）

### 4.1 实锤：今天 clone 出来的 `.ps1` 全部是 CRLF

```
### CLONE_A_EOL (autocrlf=true, no .gitattributes)
i/lf    w/crlf  attr/    docs/relay/relay-ledger.ps1
i/lf    w/crlf  attr/    docs/relay/relay-lock.ps1
i/lf    w/crlf  attr/    docs/relay/relay-spawn.ps1
i/lf    w/crlf  attr/    docs/relay/start-relay.ps1
i/lf    w/crlf  attr/    tools/fixtures/get-window-icon.ps1
i/lf    w/crlf  attr/    tools/read-run-log.ps1
i/lf    w/crlf  attr/    tools/start-sandbox-electron.ps1
i/lf    w/crlf  attr/    tools/stop-sandbox-electron.ps1
### CLONE_A_SAMPLE bom=True crlf=80 lf=0
```

⇒ **计划文档 §前置实测的推断（「下一次 checkout/clone 会落 CRLF」）已由实测坐实**；且 **BOM 仍在**（git 不剥 BOM）⇒ 与「保 BOM」铁律不冲突。

### 4.2 方案 A：`*.ps1 text eol=lf` —— **采纳**

```gitattributes
*.ps1 text eol=lf
```

| 判据 | 实测 | 结论 |
|---|---|---|
| 属性是否被识别 | `git ls-files --eol` → `attr/text eol=lf`；`git check-attr text eol` → `text: set` / `eol: lf` | ✓ |
| **强制重写工作副本后是否落 LF** | 把工作副本覆盖成垃圾字节后 `git checkout-index -f` ⇒ `bom=True crlf=0 lf=80`（**LF**） | ✓ **在 `core.autocrlf=true` 下依然落 LF ⇒ eol 属性压过 autocrlf** |
| **`git add --renormalize .` 是否零漂移** | `git diff --cached --numstat -- '*.ps1'` = **空**；`git status --porcelain` = 仅 `?? .gitattributes` | ✓ **现有 8 个文件字节零漂移** ⇒ 满足「除 `.gitattributes` 外零 `.ps1` 字节改动」 |
| BOM 是否被影响 | renormalize + 强制重写后 `bom=True` | ✓ git 不剥 BOM |
| 是否波及其它文件 | status 仅 `?? .gitattributes` | ✓ 不波及其它任何文件 |

### 4.3 方案 B：`*.ps1 -text` —— **否决**

| 判据 | 实测 | 结论 |
|---|---|---|
| checkout 落什么 | `bom=True crlf=0 lf=80`（LF） | ⚠ **假象**：它只是「blob 本来就是 LF 且不做转换」，**不构成保证** |
| 提交时是否规范化 | `-text` = 二进制 ⇒ **原样入库** | ✘ 日后谁提交一份 CRLF 的 `.ps1`，就会原样落 CRLF ⇒ **把「今天恰好是 LF」误当成「保证是 LF」** |
| 用途 | 只适合「这文件是二进制、绝不能转换」 | ✘ 与 `.ps1` 语义相反 |

### 4.4 对照实验（排除「假绿」）

| 组 | 设置 | 工作副本被覆盖成垃圾后强制 checkout 的结果 |
|---|---|---|
| A1 | `*.ps1 text eol=lf` + `core.autocrlf=true` | `bom=True crlf=0 lf=80` ⇒ **LF** |
| A2 | 同上 + `core.autocrlf=false` | `bom=True crlf=0 lf=80` ⇒ LF |
| A3 | 同上 + `git checkout --` | `bom=True crlf=0 lf=80` ⇒ LF |
| B1 | `*.ps1 -text` | `bom=True crlf=0 lf=80` ⇒ LF（无保障，见 §4.3） |
| **C1** | **无 `.gitattributes`** + `core.autocrlf=true` | **`bom=True crlf=80 lf=0` ⇒ CRLF**（= 今天的行为） |
| C2 | 无 `.gitattributes` + `core.autocrlf=false` | `bom=True crlf=0 lf=80` ⇒ LF（证明转换确由 `core.autocrlf` 驱动） |

### 4.5 ⚠ 避坑（环 3 必须知道，否则会拿到**假绿**）

**`git checkout -- <file>` 与 `git checkout-index -f -- <file>` 都会因 index 的 stat 缓存判定「工作副本已是最新」而跳过重写 ⇒ 文件内容没变，看起来像「属性没生效」。**
阶段 1 第一次测就踩了这个坑（A 组第一次输出仍是 CRLF），后来改成 **① 先把工作副本覆盖成垃圾字节 ② 再强制 checkout** 才拿到真值（A1/C1 对照明确分叉）。
⇒ **环 3 的正例必须用「垃圾覆盖 + 强制重写」或「全新 clone」，不得用「加了属性就 checkout 一下看有没有变」。**

---

## 5. 范围裁定

- **只管 `*.ps1`**（8 个文件），**不扩** 到 `.md / .json / .cjs / .ts / .yml`。
  理由：① E11 —— 这些类型落 CRLF **无功能风险**；② 扩范围会让 `git add --renormalize .` 波及全仓历史文件，**放大 blast radius**，而 §4.2 已证明 `.ps1` 零漂移 ⇒ 没有理由冒险；③ 计划文档 §环 1-3 明确「不扩范围」，本裁定与之一致。
- **不需要给 `.json` 加约束**：`docs/relay.json` 未跟踪、patch 文件被 `.gitignore` 忽略 ⇒ 二者都不经 checkout（E6）。
- **不改 `core.autocrlf`**（local/global/system 一律不动）：它是 **system 级**（跨机），改它既越权又不可移植；`.gitattributes` 是唯一可入库、可移植的修法。

---

## 6. 写集裁定（环 2 的唯一允许写集）

| 允许写 | 禁止写 |
|---|---|
| **新增** `.gitattributes`（内容 = `*.ps1 text eol=lf` + 必要 ASCII 注释） | ❌ 任何 `.ps1` 的**字节**改动（8 个一律只读） |
| `docs/PS-ENCODING-SOP.md` **增补**「换行口径由仓级保证」章（只增不改） | ❌ 改 `core.autocrlf`（任何级别） |
| 链产物 `docs/relay/stage-2-inventory.md`（+ 归档副本 `stage-2-c20-inventory.md`） | ❌ 产品码 `electron/**` `src/**` `resources/**` |
| `docs/relay.json`（**只经 `relay-ledger.ps1` 闸门**） | ❌ 套件 `tools/suites/**` / 跑批器 / summary / 差分器 |
| | ❌ `git add -A`（须逐个 `git add`）；❌ git commit/push/tag/stash（人工验收点） |

---

## 7. 交给环 2 的实施清单（逐条）

1. 在仓根**新增** `.gitattributes`，核心规则一行 `*.ps1 text eol=lf`（可加 1–2 行 ASCII 注释说明理由；**注释本身必须是 LF**）。
2. `git ls-files --eol -- "*.ps1"` ⇒ 期望每行 `i/lf w/lf attr/text eol=lf`（属性读的是**工作树**里的 `.gitattributes`，无需先入库）。
3. `git add --renormalize .` ⇒ `git diff --cached --numstat -- "*.ps1"` **必须为空**、`git status --porcelain --untracked-files=all` 除 `.gitattributes` 外**必须为空** ⇒ 证明零 `.ps1` 漂移。
4. `docs/PS-ENCODING-SOP.md` 增补：把「保 BOM / 纯 LF」从**纯人工纪律**升级为「**仓库级保证（`.gitattributes`）+ 纪律双保险**」，并写明 BOM 与 EOL 是两个正交维度。
5. **只增不改**：`tools/` 侧如要加换行自检，只许**新增**断言（如「仓内 `.ps1` 的 CRLF 计数=0」可与已有 E1 合并），**不得放宽/删除**任何既有断言。
6. 产物落 `docs/relay/stage-2-inventory.md`；**写之前先 `cp` 现有的 `stage-2-inventory.md` 为 `stage-2-c20-inventory.md`**。

## 8. 交给环 3 的实测清单（逐条）

| 编号 | 实测 | 期望 | 判红口径 |
|---|---|---|---|
| P1（正例） | **全新 clone**（`--no-hardlinks` 到 `C:\Temp`）⇒ `git ls-files --eol -- "*.ps1"` | `w/lf` + `attr/text eol=lf` | 任一 `w/crlf` ⇒ 红 |
| P2（正例） | 仓内**垃圾覆盖 + 强制重写**单个 `.ps1`（`git checkout-index -f`）⇒ 测 BOM/CRLF/LF | `bom=True crlf=0 lf=原值` | 见 §4.5 避坑 |
| N1（负例） | 在 `C:\Temp` 副本上把 `.ps1` 转成 **CRLF**（**不碰仓内真文件**）⇒ 跑跑批器自测 | 预期：只有 E1 红（142 → 141），**其余全绿** | 出现 **E1 之外**的红 ⇒ 说明阶段 1 的「不敏感」判定有漏 ⇒ 列进真破清单 |
| N2（负例） | 同上 ⇒ 跑**差分器自测**（72/0 基线） | 72/0 不变 | 有变 ⇒ 红 |
| N3（负例） | 同上 ⇒ 跑 `tools/read-run-log.ps1` / `ps-decode.cjs` 解码断言 | 与 LF 版输出逐字相同（除行尾） | 有差异 ⇒ 红（E5 判定有漏） |
| G1（门禁） | `pnpm typecheck` / `pnpm build`；MCP 工具数 = 27；零新增依赖 | 全绿 | — |
| G2（红线） | `git status --porcelain --untracked-files=all` 复核：`electron/**` `src/**` `resources/**` `tools/suites/**` **零改动** | 零 | — |
| G3 | **不跑全量 L1**（零产品码 + 零套件改动 ⇒ 基线沿用 3263/8/5） | — | — |

---

## 9. 诚实清单（本阶段**未**验证 / 留待后续）

1. **未在「`.gitattributes` 已入库」的全新 clone 上验证**（本阶段不做 git commit，那是人工验收点）⇒ 用 §4.4 的等价实验（A1/C1 对照）代替；**P1 留给环 3**。
2. **E1 的官方级真破复现未跑**（整套自测在 CRLF 副本上的 PASS 明细）⇒ 阶段 1 只用「判据式 + 实测字节数」证明它必红；**N1 留给环 3**。
3. **`git add --renormalize .` 在真实仓（而非临时克隆）上的行为未跑** ⇒ 环 2 跑，且必须复核 `git diff --cached --numstat -- "*.ps1"` 为空。
4. **`core.autocrlf` 在别的机器上是否也是 system 级，未取证** ⇒ `.gitattributes` 方案对 local/global/system 三种来源都成立（属性优先级最高，已实测），故不构成阻塞。
5. **`.ps1` 之外是否还有别的「靠字节换行吃饭」的仓内产物** ⇒ 本阶段 grep 了 `tools/**` 的 `crlf|CRLF|0x0d`，未见第二处；**未穷举全仓所有断言**（全量断言在 `tools/suites/**`，已 grep 覆盖）。

---

## 10. 证据清单（路径）

| 证据 | 路径 |
|---|---|
| 字节级 EOL 探针（脚本 / 输出） | `C:\Temp\ecclaw-eol-probe.ps1` · `C:\Temp\ecclaw-eol-rows.json` |
| 主探针（clone / 方案 A/B / PS 输出行尾 / PS5.1 CRLF 执行） | `C:\Temp\c21-stage1-probe.ps1` |
| 属性优先级探针（stat 缓存假绿 + 垃圾覆盖真值） | `C:\Temp\c21-stage1-probe2.ps1` · `C:\Temp\c21-stage1-probe3.ps1` |
| 临时克隆（cloneA=方案A / cloneB=方案B / cloneC=无属性对照） | `C:\Temp\c21-probe-162815\clone{A,B,C}` |
| CRLF 副本（PS5.1 执行对照） | `C:\Temp\c21-probe-162815\stop-crlf.ps1`（crlf=42）· `stop-lf.ps1`（lf=42） |
| 本阶段产物 | `docs/relay/stage-1-inventory.md`（本文件） |
| C20 同名产物归档 | `docs/relay/stage-1-c20-inventory.md`（复制，原件未删） |
| 计划真源 | `docs/plan-relay-next18.md` |

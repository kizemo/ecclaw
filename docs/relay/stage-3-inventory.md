# C21 · Stage 3 实测对拍（正例 checkout + 负例 CRLF 副本）

> 链 `relay-chain-20261203-162502` · 标签 `[1203-1625]` · link `relay-03of04` · session `e4b04301-a575-4397-a75e-d65a0f8f6a17` · 2026-12-03
> 目标：**C21 = 固定仓内 `.ps1` 换行口径**（新增 `.gitattributes`，消除 `core.autocrlf=true` 导致的未来 checkout/clone 落 CRLF），
> 并**实测** CRLF 对链上既有断言的真实影响面（真破/假破清单，不预设结论）；除 `.gitattributes` 外零 `.ps1` 字节改动，产品码 / 套件 / summary / 差分器零改动。
> 计划真源：`docs/plan-relay-next18.md`（C21 四环设计 · 环 3）· 上环产物：`docs/relay/stage-2-inventory.md`（§4 清单 / §4.5 避坑 / §3.4 属性鲁棒性）
> 同名归档：C20 的 `stage-3-inventory.md`（7414 B）已先 `cp` 为 `docs/relay/stage-3-c20-inventory.md`（**复制，原件未删**）。
> 本环性质：**只测量 + 写本产物/归档副本/台账 patch**；`tools/**`、产品码 **零改动**；8 个 `.ps1` **零字节改动**；**零 git 写**；`core.autocrlf` **未改**。

---

## 0. 结论摘要（先结论后细节）

| # | 结论 | 性质 |
|---|---|---|
| C1 | **正例成立**：全新 clone（`--no-hardlinks`）→ 复制仓内 `.gitattributes` → 垃圾覆盖 8 个 `.ps1` → `git checkout-index -f` ⇒ **8/8 落 LF**（`crlf=0` / `barecr=0`），**字节数与仓内原文件逐字一致**（45524/25728/30325/64019/1901/3253/5206/2099），**BOM 分布不变** | 已实测 |
| C2 | **属性压过 `core.autocrlf`**：在 clone 内 `git config --local core.autocrlf true` 后重复强制重写 ⇒ 仍 **8/8 `crlf=0`**，`git ls-files --eol` = `i/lf w/lf attr/text eol=lf` | 已实测 |
| C3 | **修复前的目标态已被量化**：不带 `.gitattributes` 的全新 clone ⇒ **8/8 落 CRLF**（`w/crlf`，`crlf` 计数 = `lf` 计数），BOM 仍保留 ⇒ **这正是 C21 要消灭的隐患**，不是回归 | 已实测 |
| C4 | **假绿陷阱是真实的**：`git checkout -- <file>`（未改过的工作副本）**不重写**（字节与 `w/crlf` 原样不变）⇒ 只看 `git status`/属性表会拿到「修复无效」的假象；必须**垃圾覆盖 + 强制重写**或**全新 clone** | 已实测 |
| C5 | **负例唯一真破**：`C:\Temp` CRLF 副本上跑跑批器自测 = **141 PASS / 1 FAIL**，唯一红 = `tools/run-gui-suites-selftest.cjs` 的 **T18 ⑩ `.ps1 仍为纯 LF（CRLF 计数=0）`**（`crlf=80`）；**其余 141 条全绿** | 已实测 |
| C6 | **差分器不敏感**：CRLF 副本上差分器自测 **72 / 0**，与基线**逐字不变** | 已实测 |
| C7 | **解码层不敏感**：`tools/read-run-log.ps1` 的 LF 版与 CRLF 版对同一 UTF-8 样本输出**逐字节相同**（129 B），按 GBK 回解后中文正确、无 U+FFFD、两版**逐字一致** | 已实测 |
| C8 | **台账闸门不敏感**：`relay-ledger.ps1` 在 **pwsh**（链运行时）下对 CRLF 副本**正常工作**，输出与 LF 版**逐字相同**（同 sha256 `5F525757…`、同计数）；**CRLF 版 patch 文件**也被闸门正确解析（先过 JSON+键校验，才在 CAS 处按预期拒绝） | 已实测 |
| C9 | **抓到一个「环境伪红」并已 A/B 证伪**：PS5.1（`powershell.exe`）下 `relay-ledger.ps1` 报 `Get-FileHash` 无法识别 ⇒ **LF 版与 CRLF 版同样失败** ⇒ 是**本机 `powershell.exe` 缺该 cmdlet** 的环境缺陷，**与 CRLF 无关**（链运行时用 pwsh，不受影响） | 已实测（真破清单里**不**记这一条） |

---

## 1. 基线核对（开工前）

| 项 | 值 | 判据 |
|---|---|---|
| `docs/relay.json` `status` | `running` | ✓ |
| `current_stage` / `max_stages` | `3` / `4` | ✓ 本环 == current_stage，未超上限 |
| 链锁 | `LOCK_RENEWED holder=e4b04301-…`（16:50 / 17:05 两次续心跳） | ✓ 本会话持有 |
| HEAD | `94eebbb` | ✓ 未变（本环零 git 写） |
| 仓内 8 个 tracked `.ps1` | `i/lf w/lf attr/text eol=lf` | ✓ 上环已落地，本环只读核对 |
| `.gitattributes` | 958 B / `crlf=0` / `lf=18` / 纯 ASCII | ✓ 本环**零改动** |
| `core.autocrlf` | system=true（local/global 空） | ✓ **未改**（只读） |
| C20 同名产物 | `docs/relay/stage-3-inventory.md` = 7414 B | ✓ 已先 `cp` 为 `stage-3-c20-inventory.md` |
| 跑批器自测基线 | **142 / 0**（本环亲跑） | ✓ |
| 差分器自测基线 | **72 / 0**（本环亲跑） | ✓ |

---

## 2. 正例（全新 clone + 策略文件 + 强制重写）

探针：`C:\Temp\c21-s3-measure.cjs` · 输出：`C:\Temp\c21-s3-measure-out.log`

### 2.1 P0 · 修复前的目标态（clone 不带 `.gitattributes`）

`git clone --no-hardlinks F:/soft/00selfmade/ecclaw C:/Temp/c21-s3-clone`（**只写 C:\Temp**）
⇒ clone 的是 HEAD `94eebbb`，`.gitattributes` **尚未入库** ⇒ clone 里**没有**该文件：

```
P0_ATTR_FILE_PRESENT=false
P0_ATTR_PRE_FIX: *.ps1: text: unspecified | *.ps1: eol: unspecified
i/lf    w/crlf  attr/    docs/relay/relay-ledger.ps1      （8/8 全部 w/crlf）
```

字节级（CRLF 副本态 = 修复前的真实落盘）：

| 文件 | bytes | lf | crlf | BOM |
|---|---|---|---|---|
| `docs/relay/relay-ledger.ps1` | 46427 | 903 | **903** | 无 |
| `docs/relay/relay-lock.ps1` | 26356 | 628 | **628** | 无 |
| `docs/relay/relay-spawn.ps1` | 30956 | 631 | **631** | 无 |
| `docs/relay/start-relay.ps1` | 65025 | 1006 | **1006** | 无 |
| `tools/fixtures/get-window-icon.ps1` | 1944 | 43 | **43** | 有 |
| `tools/read-run-log.ps1` | 3326 | 73 | **73** | 有 |
| `tools/start-sandbox-electron.ps1` | 5286 | 80 | **80** | 有 |
| `tools/stop-sandbox-electron.ps1` | 2141 | 42 | **42** | 有 |

⇒ **C21 要消灭的隐患已量化**：8/8 落 CRLF（`crlf` 计数 = `lf` 计数 = 全文行数），**BOM 不受换行转换影响**。

### 2.2 P1 · 复制策略文件 ⇒ 属性生效

```
P1_ATTR_AFTER_COPY: *.ps1: text: set | *.ps1: eol: lf
i/lf    w/crlf  attr/text eol=lf    （8/8 —— 属性已生效，但工作副本尚未重写）
```

⇒ **属性生效 ≠ 工作副本已重写** ⇒ 只看属性表会误判，必须看字节。

### 2.3 P1d · 假绿陷阱实证（stat 缓存跳过重写）

```
P1d_PROBE_BEFORE_PLAIN_CHECKOUT: tools/stop-sandbox-electron.ps1|bom=true|bytes=2141|lf=42|crlf=42
P1d_CHECKOUT: （git checkout -- <file>，成功、无输出）
P1d_PROBE_AFTER_PLAIN_CHECKOUT: tools/stop-sandbox-electron.ps1|bom=true|bytes=2141|lf=42|crlf=42
```

⇒ **文件根本没被重写**（stat 缓存判定「已是最新」）⇒ 上环 §4.5 的避坑是**必需的**，不是形式主义。

### 2.4 P1b · 垃圾覆盖 + `git checkout-index -f` ⇒ 8/8 落 LF

先把 8 个 `.ps1` **全部覆盖成垃圾字节**（`GARBAGE-GARBAGE-GARBAGE\r\n\r\n\x00\x01`），再 `git checkout-index -f -- <8 个路径>`：

| 文件 | bytes | crlf | barecr | BOM | 与仓内原文件 |
|---|---|---|---|---|---|
| `docs/relay/relay-ledger.ps1` | 45524 | **0** | 0 | 无 | **逐字一致** |
| `docs/relay/relay-lock.ps1` | 25728 | **0** | 0 | 无 | **逐字一致** |
| `docs/relay/relay-spawn.ps1` | 30325 | **0** | 0 | 无 | **逐字一致** |
| `docs/relay/start-relay.ps1` | 64019 | **0** | 0 | 无 | **逐字一致** |
| `tools/fixtures/get-window-icon.ps1` | 1901 | **0** | 0 | 有 | **逐字一致** |
| `tools/read-run-log.ps1` | 3253 | **0** | 0 | 有 | **逐字一致** |
| `tools/start-sandbox-electron.ps1` | 5206 | **0** | 0 | 有 | **逐字一致** |
| `tools/stop-sandbox-electron.ps1` | 2099 | **0** | 0 | 有 | **逐字一致** |

⇒ **P1 PASS**：落盘 = LF、字节 = 仓内原件（BOM 4 有 4 无，分布不变）。

**附加一致性核对**（排除「看起来一样但内容不同」）：

```
git -C <clone> hash-object --path=tools/stop-sandbox-electron.ps1 tools/stop-sandbox-electron.ps1
  → ae426f8d44bf0291125dbe7b4699950930413b8f
git -C <clone> rev-parse :tools/stop-sandbox-electron.ps1
  → ae426f8d44bf0291125dbe7b4699950930413b8f      （清洗后哈希 == index blob）
git -C <clone> diff --exit-code -- "*.ps1" → DIFF_RC=0      （零内容差异）
```

⚠ **诚实注记**：clone 内 `git status --porcelain` 会把这 8 个 `.ps1` 显示成 ` M`
⇒ 那是 **`checkout-index` 不刷新 index stat 缓存**造成的显示假象：`git diff --exit-code` 归零、
清洗后哈希与 index blob **逐字相同** ⇒ **内容零差异**。人复核时若只看 `git status` 会被误导，须看 `git diff`。

### 2.5 P1c · `core.autocrlf=true`（local 级）压不过属性

```
P1c_CONFIG: git config --local core.autocrlf true
（再次垃圾覆盖 8 个 .ps1 → git checkout-index -f）
P1c_PROBE: 8/8 crlf=0 / barecr=0，bytes 与仓内原件逐字一致
P1c_EOL: i/lf w/lf attr/text eol=lf   （8/8）
```

⇒ **P1c PASS**：`eol=lf` 属性**优先于** `core.autocrlf=true`（local / global / system 三种来源同理，属性优先级最高）。
⇒ 与上环 §3.4 的结论（CRLF 形式的 `.gitattributes` 本身也能被正确解析）合起来：
**修复不依赖「策略文件保持 LF」，也不依赖「本机 autocrlf 恰好不是 true」。**

---

## 3. 负例（CRLF 副本，只在 `C:\Temp`）

### 3.1 N0 · 副本构造（**仓内真文件零改动**）

`C:\Temp\c21-s3-crlf-copy\` = `tools/` + `docs/` 的整树副本 + `docs/relay.json`，
再把 **8 个 `.ps1` 全部转成 CRLF**（BOM 保留、`lf` 不变、`crlf` = `lf`）：

```
N_PROBE: docs/relay/relay-ledger.ps1|bom=false|bytes=46427|lf=903|crlf=903|barecr=0|nonascii=0
N_PROBE: docs/relay/relay-lock.ps1|bom=false|bytes=26356|lf=628|crlf=628|barecr=0|nonascii=0
N_PROBE: docs/relay/relay-spawn.ps1|bom=false|bytes=30956|lf=631|crlf=631|barecr=0|nonascii=0
N_PROBE: docs/relay/start-relay.ps1|bom=false|bytes=65025|lf=1006|crlf=1006|barecr=0|nonascii=0
N_PROBE: tools/fixtures/get-window-icon.ps1|bom=true|bytes=1944|lf=43|crlf=43|barecr=0|nonascii=81
N_PROBE: tools/read-run-log.ps1|bom=true|bytes=3326|lf=73|crlf=73|barecr=0|nonascii=802
N_PROBE: tools/start-sandbox-electron.ps1|bom=true|bytes=5286|lf=80|crlf=80|barecr=0|nonascii=1014
N_PROBE: tools/stop-sandbox-electron.ps1|bom=true|bytes=2141|lf=42|crlf=42|barecr=0|nonascii=880
N_REPO_UNTOUCHED: tools/start-sandbox-electron.ps1|bom=true|bytes=5206|lf=80|crlf=0|barecr=0   ← 仓内真文件仍是 LF
```

### 3.2 N1 · 跑批器自测（基线 142/0）

```
$ cd C:\Temp\c21-s3-crlf-copy && node tools/run-gui-suites-selftest.cjs
  PASS T18 · ⑩ .ps1 保留 BOM
  FAIL T18 · ⑩ .ps1 仍为纯 LF（CRLF 计数=0） :: crlf=80
  PASS T18 · ⑩ .ps1 含 OutputEncoding=UTF8 行
  PASS T18 · ⑩ .ps1 插入行不带 BOM 写出版（::new($false)）
=== 自测结果：PASS 141 / FAIL 1
  FAILED: T18 · ⑩ .ps1 仍为纯 LF（CRLF 计数=0）
```

⇒ **141 / 1**，与上环 §4 的**预期数字逐字吻合**：唯一真破就是那条换行自检断言本身；
**其余 141 条（`pid=` 正则、`killed:` 行、`!!` 端口残留告警、PS 捕获解码、summary/tail 行、fixture-guard 等）全绿**
⇒ 阶段 1 的「其余条目 CRLF 不敏感」判定**经实测复核成立**（含 T18 ②③④ 解码层 8 条）。

### 3.3 N2 · 差分器自测（基线 72/0）

```
$ cd C:\Temp\c21-s3-crlf-copy && node tools/regress-diff-selftest.cjs
=== 自测结果：PASS 72 / FAIL 0
```

⇒ **72/0 逐字不变** ⇒ 差分器（summary/tail 行解析、scope 解析、世代判据）**对 `.ps1` 换行不敏感**。

### 3.4 N3 · `read-run-log` 解码层（字节级回解，house 方法）

样本 `C:/Temp/c21-s3-sample-cn.txt` = UTF-8 无 BOM、含中文 4 行；LF 版与 CRLF 版 `tools/read-run-log.ps1` 各跑一次（PS5.1，字节级捕获）：

```
N3_BYTES lf=129 crlf=129 IDENTICAL_RAW=true
N3_GBK_CJK lf=true crlf=true          （按 GBK 回解 ⇒ 中文正确出现）
N3_GBK_FFFD lf=false crlf=false        （无替换符）
N3_GBK_IDENTICAL=true                  （两版解码结果逐字相同）
N3_UTF8_CJK lf=false crlf=false        （按 UTF-8 解 ⇒ 是乱码）
```

CRLF 版实际输出（GBK 回解）：

```
--- C:/Temp/c21-s3-sample-cn.txt  (103 bytes) ---
端口残留：调试端口 9238 仍 LISTENING
纯 ASCII 行
第二行中文：已尝试处置轮次=2
```

⇒ **N3 PASS**：CRLF 版与 LF 版**逐字节同输出**；
⚠ **第一次测量得到的「乱码 + U+FFFD」是抓取层伪红**（PS5.1 的 `Write-Host` 经控制台 936 字节层输出，
Node 按 UTF-8 回解必然乱码）⇒ **必须按字节级回解判定**，不能拿父 harness 的外观当结论（与 C20 链同款坑）。

### 3.5 N4 · 台账闸门（`relay-ledger.ps1`）在 CRLF 副本上

| 运行器 | LF 版（仓内原件） | CRLF 版（副本） | 判定 |
|---|---|---|---|
| **pwsh**（链运行时） | `LEDGER_STATE … sha256=5F525757… current_stage=3 stages=2 sessions=2 notes=2` | **逐字相同**（同 sha256、同计数、同 `LEDGER_CHAIN`） | ✅ **CRLF 不敏感** |
| **PS5.1**（`powershell.exe`） | `CommandNotFoundException: Get-FileHash` | **同样** `CommandNotFoundException: Get-FileHash` | ⚠ **环境伪红**（A/B 证伪） |

**A/B 证伪链**（这是本环最关键的一次判读）：

1. 单独执行 `powershell -NoProfile -Command "Get-FileHash -Algorithm SHA256 -LiteralPath '…/docs/relay.json'"`
   ⇒ **同样**报「无法将"Get-FileHash"项识别为 cmdlet」⇒ **与脚本内容无关**，是本机 `powershell.exe` 环境缺陷。
2. 用**仓内原件**（LF）跑同一条闸门命令 ⇒ **同样失败** ⇒ LF 版不失败 ⇒ **CRLF 不是原因**。
3. 链运行时用 **pwsh**（`pwsh -NoProfile -File …`）⇒ LF 与 CRLF **都正常**，输出逐字相同 ⇒ **闸门对 CRLF 不敏感**。

**N4b · CRLF 版 patch 文件**：把 ASCII JSON patch 写成 **CRLF** 后喂给闸门（`-DryRun` + 故意错误的 sha）：

```
LEDGER_FAIL reason=cas_conflict expected=0000… disk=5F525757… 
```

⇒ 闸门**先过 JSON 解析 + 未知键校验**，才在 CAS 处按预期拒绝 ⇒ **CRLF patch 文件可被正确解析**；
台账闸门的 `sha256`/CAS 比对对象是**台账文件本身**，不是 patch 文件 ⇒ **CRLF 落在 patch 上不影响 CAS**。

---

## 4. 真破 / 假破清单（环 3 的核心交付 · 不预设结论，全部实测）

### 4.1 真破（会真的红）

| # | 断言 / 路径 | 红的表现 | 影响面 |
|---|---|---|---|
| **R1** | `tools/run-gui-suites-selftest.cjs` **T18 ⑩ `.ps1 仍为纯 LF（CRLF 计数=0）`**（第 700 行） | `crlf=80` ⇒ **142 → 141/1** | **仅此一条**。它是**换行自检本身**，即 C21 的「报警器」；红是**正确报警**，不是回归 |

⇒ **阶段 1 的「唯一真破」判定经本环实测复核成立**；**未发现任何阶段 1 漏判的真破**。

### 4.2 假破（看着像红，其实不是 CRLF 造成的）

| # | 现象 | 朴素判读会得出 | A/B 实测结论 |
|---|---|---|---|
| **F1** | PS5.1 下 `relay-ledger.ps1` 报 `Get-FileHash` 无法识别 | 「CRLF 破了台账闸门/CAS」 | **伪红**：LF 版**同样**失败；本机 `powershell.exe` 缺该 cmdlet（环境缺陷），**与 CRLF 无关**；链运行时用 pwsh，两版都正常 |
| **F2** | `read-run-log.ps1` 输出乱码 + U+FFFD | 「CRLF 破了解码层」 | **伪红**：抓取层按 UTF-8 解 936 字节层；按 GBK 回解后中文正确、两版**逐字节相同** |
| **F3** | 全新 clone 里 `git ls-files --eol` 显示 `w/crlf` | 「修复无效 / 回归」 | **伪红**：`.gitattributes` **尚未入库**（git commit 是人工验收点），clone 到的 HEAD 里没有策略文件 ⇒ 这是**修复前的预期态**，正是 C21 要消灭的隐患 |
| **F4** | clone 内 `git status` 把 8 个 `.ps1` 显示成 ` M` | 「强制重写改坏了文件」 | **伪红**：stat 缓存未刷新；`git diff --exit-code` rc=0 且清洗后哈希 == index blob ⇒ **内容零差异** |

### 4.3 已实测不敏感（阶段 1 判定复核通过）

| # | 路径 | 实测 |
|---|---|---|
| I1 | 差分器自测 72/0 | CRLF 副本下**逐字不变** |
| I2 | `read-run-log.ps1` / `ps-decode.cjs` 解码层 | 两版输出**逐字节相同**；GBK 回解中文正确、无 U+FFFD |
| I3 | 台账闸门（pwsh）：JSON 解析 / sha256 / CAS / CRLF patch 文件 | LF 与 CRLF 输出**逐字相同**；CRLF patch 被正确解析 |
| I4 | 跑批器自测其余 141 条（`pid=` 正则、`killed:` 行、`!!` 告警、PS 捕获解码、summary/tail、fixture-guard…） | **全绿** |

---

## 5. 门禁复跑（G1 / G2 / G3）

| 编号 | 口径 | 期望 | 实测 | 结论 |
|---|---|---|---|---|
| G1a | `pnpm typecheck` | 绿 | `tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit` 无报错 | ✅ |
| G1b | `pnpm build` | 绿 | `BUILD_RC=0`，`✓ built in 454ms` | ✅ |
| G1c | MCP 工具数 | 27 | `resources/mcp/host-server.mjs` 的 `TOOLS` 数组 = **27 个 `ecclaw_*` 工具**（另有 3 处 `name:` 是 schema 属性 / 循环变量 / `serverInfo`，非工具）；分派 `case '` = **27** | ✅ **恒 27** |
| G1d | 零新增依赖 | 0 | `git diff --stat HEAD -- package.json pnpm-lock.yaml` = **空** | ✅ |
| G2 | 红线：`electron/**` `src/**` `resources/**` `tools/suites/**` 零改动 | 零 | `git status --porcelain -uall` 对这些路径**零 tracked 改动**；仅 5 个历史遗留未跟踪文件（`electron/shared/clear-data.js`、`electron/shared/types.js`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`、`launch-ecclaw.vbs`，**会话开始前即存在，不提交不删**） | ✅ |
| G2b | 8 个 `.ps1` 零字节改动 | 零 | `git ls-files --eol` 8/8 `i/lf w/lf`；`git diff --numstat -- "*.ps1"` = **空**；字节数与 stage 2 表逐字一致 | ✅ |
| G3 | 不跑全量 L1 | — | 零产品码 + 零套件改动 ⇒ 基线沿用 **3263 PASS / 8 FAIL / 5 SKIP（107 套 · C13 run191）** | ✅ |

---

## 6. 写集红线自审

| 红线 | 实测 | 结论 |
|---|---|---|
| 只写 `docs/relay/stage-3-inventory.md` + 归档副本 + 台账 patch | 见 §8 | ✓ |
| 实验脚本 / 副本只在 `C:\Temp\` | `C:\Temp\c21-s3-*` | ✓ |
| 8 个 `.ps1` 零字节改动 | §5 G2b | ✓ |
| 产品码 `electron/**` `src/**` `resources/**` 零改动 | §5 G2 | ✓ |
| 套件 `tools/suites/**` / 跑批器 / summary / 差分器零改动 | §5 G2（`git status` 零条目） | ✓ |
| **未对仓内任何 `.ps1` 做 CRLF 转换** | CRLF 只发生在 `C:\Temp\c21-s3-crlf-copy`；`N_REPO_UNTOUCHED` 探针证明仓内仍是 `crlf=0` | ✓ |
| `core.autocrlf` 未改（任何级别） | 本环**零 config 写**（clone 内的 `--local true` 只作用于 `C:\Temp` 的 clone） | ✓ |
| 禁 `git add -A` | 本环**零 git 写**（未 add / commit / push / tag / stash / checkout 仓内文件） | ✓ |
| 未删任何用户文件 | 只做 `cp`（复制）；C20 原件仍在 `stage-3-c20-inventory.md` | ✓ |
| 台账只经闸门 | §8 的两笔 patch（append + done）走 `relay-ledger.ps1` | ✓ |

---

## 7. 诚实清单（本阶段**未**验证 / 留给人工或后续链）

1. **未在「`.gitattributes` 已入库」的全新 clone 上验证** —— git commit 是**人工验收点**，本环不代做。
   ⇒ 本环用「clone + 复制策略文件 + 垃圾覆盖 + 强制重写」的**等价实验**代替；
   **人工 commit + push 后，建议再做一次真正的 `git clone` 复验**（一条命令即可：`git ls-files --eol -- "*.ps1"` 应 8/8 `w/lf`）。
2. **未跑全量 L1**（按计划）⇒ 基线沿用 3263/8/5。
3. **本机 `powershell.exe` 缺 `Get-FileHash`**（PS5.1 环境缺陷）⇒ **未修**（不属本链写集）；
   **链运行时一律用 `pwsh`**，故链内闸门不受影响；若将来有人用 `powershell.exe` 调闸门会撞同一个坑，
   **已在本环 §3.5 留证**（建议后续链或人工把它列成环境项）。
4. **「无 BOM + 含中文」的 `.ps1` 在 PS5.1 下叠加 CRLF 的潜在风险未构造实测**：
   当前 4 个无 BOM 的 `docs/relay/*.ps1` 实测 **`nonascii=0`（纯 ASCII）** ⇒ **当前无暴露**；
   4 个含中文的 `tools/*.ps1` **都带 BOM** ⇒ PS5.1 按 UTF-8 读，CRLF 无害。
   ⇒ 但**将来若新增「无 BOM + 含中文」的 `.ps1`，GBK 误读与 CRLF 叠加仍是 phase92 同款风险** ⇒ 依赖 `.gitattributes` + SOP 纪律双保险。
5. **仓内其它 PS 捕获点未穷举**（候选 #13 未取用）⇒ 本环只复核了阶段 1 的 11 条判定 + 跑批器/差分器两套自测。
6. **`core.autocrlf` 在别的机器上是否也是 system 级未取证** ⇒ P1c 已覆盖「local=true」场景；属性优先级最高，对三种来源同成立。
7. **clone 内 `git status` 的 ` M` 显示假象**（stat 缓存）已在 §2.4 留证；**若人复核只看 `git status` 会被误导**，须看 `git diff --exit-code`。
8. **`git add --renormalize` 的副作用未在本环复跑**（本环零 git 写）⇒ 沿用上环结论（对 `*.ps1` 零漂移）。

---

## 8. 证据清单（路径）

| 证据 | 路径 |
|---|---|
| 正例+负例总探针（本环主探针） | `C:\Temp\c21-s3-measure.cjs` |
| 总探针输出（155 行原始日志） | `C:\Temp\c21-s3-measure-out.log` |
| N3/N4 探针（GBK 回解 + 闸门 A/B） | `C:\Temp\c21-s3-n3.cjs` · 输出 `C:\Temp\c21-s3-n3-out.log` |
| MCP 工具数计数探针 | `C:\Temp\c21-s3-mcp-count.cjs` |
| 跑批器自测 · 基线（142/0） | `C:\Temp\c21-s3-runner-selftest-baseline.log` |
| 跑批器自测 · CRLF 副本（141/1） | `C:\Temp\c21-s3-runner-selftest-crlf.log` |
| 差分器自测 · 基线（72/0） | `C:\Temp\c21-s3-differ-selftest-baseline.log` |
| 差分器自测 · CRLF 副本（72/0） | `C:\Temp\c21-s3-differ-selftest-crlf.log` |
| `pnpm build` 日志 | `C:\Temp\c21-s3-build.log` |
| 全新 clone（正例实验用，**只写 C:\Temp**） | `C:\Temp\c21-s3-clone` |
| CRLF 副本（负例实验用，**只写 C:\Temp**） | `C:\Temp\c21-s3-crlf-copy` |
| 本阶段产物 | `docs/relay/stage-3-inventory.md`（本文件） |
| C20 同名产物归档（7414 B，复制未删） | `docs/relay/stage-3-c20-inventory.md` |
| 台账 patch（本环两笔） | `docs/relay/c21-stage3-append.json` · `docs/relay/c21-stage3-done.json` |
| 上环产物 | `docs/relay/stage-2-inventory.md`（C20 同名副本：`docs/relay/stage-2-c20-inventory.md`） |
| 计划真源 | `docs/plan-relay-next18.md` |

---

## 9. 交给环 4（收尾交接）的提示

- **收官总账可引用**：§4 的真破/假破清单（R1 唯一真破；F1–F4 伪红及其 A/B 证伪链）、§5 门禁表、§7 诚实清单 8 条。
- **人工项登记**（链上不代做）：
  1. `git commit` + `push`：**`.gitattributes`（新增）+ `docs/PS-ENCODING-SOP.md`（§4.1 增补）+ 链产物**；
     **禁 `git add -A`**（5 个历史遗留未跟踪文件不提交不删）。
  2. **`.gitattributes` 入库后建议复验一次真正的 `git clone`**（§7 第 1 条）⇒ 这是「修复跨机生效」的唯一硬证据。
  3. 根级 `AGENTS.md` / `README.md` 各加一行 `docs/PS-ENCODING-SOP.md` 指针（链上不写根文件，留收官后人工提交）。
  4. 活台账 `docs/relay.json` **move** 归档（`ledger-moved-<date>-...json` 惯例）⇒ 否则下一链 `start-relay` exit 3。
  5. 环境项：**本机 `powershell.exe` 缺 `Get-FileHash`**（§3.5 F1）——链运行时用 pwsh 不受影响，可留作后续链/人工项。
- **台账纪律**：只经 `docs/relay/relay-ledger.ps1` 闸门；回写前取 `sha256`；`status=running` 只属于人；终态口径 `current_stage > max_stages` + 全部 stage done ⇒ `status=done`；**末环不发起下一会话**、释放链锁。

# C21 · Stage 4 收尾交接（收官总账 · 链闭环）

> 链 `relay-chain-20261203-162502` · 标签 `[1203-1625]` · link `relay-04of04`（**末环**，无 relay-05of04）· session `f07a5b04-28b9-4f86-a23e-ad89a60d4551` · 2026-12-03
> 目标：**C21 = 固定仓内 `.ps1` 换行口径**（新增 `.gitattributes`，消除 `core.autocrlf=true` 导致的未来 checkout/clone 落 CRLF），并**实测** CRLF 对链上既有断言的真实影响面（真破/假破清单，不预设结论）；除 `.gitattributes` 外零 `.ps1` 字节改动，产品码 / 套件 / summary / 差分器零改动。
> 计划真源：`docs/plan-relay-next18.md`（C21 四环设计 · 环 4）· 上环产物：`docs/relay/stage-3-inventory.md`
> 同名归档：C20 的 `stage-4-inventory.md`（8454 B）已先 `cp` 为 `docs/relay/stage-4-c20-inventory.md`（**复制，原件未删**）⇒ **C20 四环归档集 `stage-{1,2,3,4}-c20-inventory.md` 就此补齐**。
> 本环性质：**收官总账 + 台账终态（两笔 patch）+ 释放锁**；**零代码改动、零 git 写、不起下一环**。

---

## 0. 结论摘要（先结论后细节）

| # | 结论 | 性质 |
|---|---|---|
| C1 | **主线闭合**：`.gitattributes`（`*.ps1 text eol=lf`）已落地，**8/8 tracked `.ps1` 属性命中 `attr/text eol=lf`**，`git add --renormalize` 对 `*.ps1` **零漂移** | 已实测（环 2 + 环 3 复核） |
| C2 | **隐患已量化并被消灭**：不带属性时全新 clone ⇒ 8/8 `.ps1` 落 **CRLF**；带属性 ⇒ 8/8 落 **LF**，且 `core.autocrlf=true`（local 级）**压不过** `eol=lf` 属性 | 已实测（环 1 §4.1 / 环 3 §2） |
| C3 | **CRLF 真实影响面 = 一条断言**：CRLF 副本上跑批器自测 **141 PASS / 1 FAIL**，唯一红 = `tools/run-gui-suites-selftest.cjs` **T18 ⑩ `.ps1 仍为纯 LF（CRLF 计数=0）`**（`crlf=80`）⇒ **红是正确报警，不是回归** | 已实测（环 3 §3.2 / §4.1） |
| C4 | **四条伪红已 A/B 证伪**（PS5.1 缺 `Get-FileHash` / 936 字节层乱码 / clone `w/crlf` 未入库 / clone `git status` ` M` stat 缓存假象）⇒ **真破清单里不含这四条** | 已实测（环 3 §3.4 / §4.2） |
| C5 | **红线零越界**：产品码 / 套件 / 跑批器 / summary / 差分器 / **8 个 `.ps1` 字节** **零改动**；`core.autocrlf` **未改**（任何级别）；**零 git 写**（链上四环皆然） | 已核（环 2 §3.5 / 环 3 §5 / 本环 §7） |
| C6 | **基线不变**：跑批器自测 **142/0**、差分器自测 **72/0**、MCP **27**、零新增依赖、L1 **3263/8/5**（未跑，零产品码+零套件改动） | 见 §5 |

---

## 1. 四环总账

| 环 | link | 性质 | 交付 | 判定 |
|---|---|---|---|---|
| 1 | relay-01of04 | 取证与口径裁定（零改动） | 8 个 tracked `.ps1` 字节清单表（BOM/CRLF/LF 逐项实测）；**影响面 E1–E11 逐条判定**（唯一真破点 E1 = 跑批器自测 T18 ⑩ `crlf===0`）；**方案 A `*.ps1 text eol=lf` 采纳 / 方案 B `*.ps1 -text` 否决**（A1/C1 对照组实测）；范围裁定**只管 `.ps1` 不扩**；写集裁定 + 交给环 2/环 3 的可执行清单；**§4.5 避坑**：stat 缓存假绿 | pass |
| 2 | relay-02of04 | 实施 | 仓根**新增 `.gitattributes`**（单条规则 `*.ps1 text eol=lf` + ASCII 注释，958 B / crlf=0 / lf=18）；**属性生效**（8/8 `attr/text eol=lf`，`check-attr` = `text: set` / `eol: lf`）；**零漂移硬判据 PASS**（`git add --renormalize` 后 `git diff --cached --numstat -- "*.ps1"` 空）；**BOM 分布不变**、8 个 `.ps1` 字节数逐字一致；`docs/PS-ENCODING-SOP.md` **只增不改**（新增 §4.1 + §6 两行）；**新发现**：CRLF 形式的 `.gitattributes` 仍被 git 正确解析 ⇒ 修复不依赖策略文件保持 LF；`tools/` 侧换行自检**判定不需新增**（仓内已有 E1 断言） | pass |
| 3 | relay-03of04 | 实测对拍（正例 + 负例） | **正例**：全新 clone（`--no-hardlinks`，HEAD `94eebbb`）+ 复制策略文件 → 垃圾覆盖 8 个 `.ps1` → `git checkout-index -f` ⇒ **8/8 落 LF**、字节数与仓内原件逐字一致（45524/25728/30325/64019/1901/3253/5206/2099）、BOM 分布不变；**local `core.autocrlf=true` 压不过属性**（仍 8/8 `crlf=0`）；**负例**：CRLF 副本 ⇒ 跑批器自测 **141/1**（唯一红 = T18 ⑩）、差分器自测 **72/0 逐字不变**、`read-run-log.ps1` LF/CRLF 输出**逐字节相同**（129 B，GBK 回解中文正确、无 U+FFFD）、台账闸门 pwsh 下**输出逐字相同**且**能正确解析 CRLF patch 文件**；**伪红四条 A/B 证伪**；门禁 G1a–G2b 全绿 | pass |
| 4 | relay-04of04 | 收尾交接 | 本文件（收官总账）+ 台账两笔 patch（append → done + `status=done`）+ 锁释放；**零 git 写、不起下一环** | 本环 |

### 1.1 目标闭合判据核对（对照 C21 目标句逐条）

| 目标句分句 | 闭合 | 证据 |
|---|---|---|
| 「固定仓内 `.ps1` 换行口径（**新增 `.gitattributes`**）」 | ✅ | `.gitattributes` 已落地（环 2 §2.1）；8/8 属性命中（环 2 §3.1 / 环 3 §2） |
| 「消除 `core.autocrlf=true` 导致的**未来 checkout/clone 落 CRLF**」 | ✅ **仓内机制成立**，⏳ **跨机生效待人工 commit** | 环 1 §4.1 实锤隐患（8/8 `w/crlf`）→ 环 3 §2.4 实测消除（8/8 `w/lf`）；`eol` 属性压过 autocrlf（环 3 §2.5）。⚠ `.gitattributes` **尚未 commit** ⇒ 对**其它机器**尚未生效（人工项，见 §6.1） |
| 「**实测** CRLF 对链上既有断言的真实影响面（真破/假破清单，不预设结论）」 | ✅ | 环 1 §3 判定 11 条 → 环 3 §4 **全量实测复核**：真破 **1 条**（R1）、伪红 **4 条**（F1–F4）、实测不敏感 **4 组**（I1–I4）；**未发现阶段 1 漏判的真破** |
| 「除 `.gitattributes` 外**零 `.ps1` 字节改动**」 | ✅ | 环 2 §3.3 字节探针（8 个文件字节数 + BOM 分布逐字不变）· 环 3 §5 G2b · 本环 §7 |
| 「**产品码 / 套件 / summary / 差分器零改动**」 | ✅ | 环 2 §3.5 · 环 3 §5 G2 · 本环 §7 `git status` 复核：禁改清单**零命中** |
| 「**不预设结论**」 | ✅ | 环 1 只给判定 + 判红口径，环 3 **实测**出真破/假破；两条伪红（`w/crlf`、`git status` ` M`）是**实测才发现**的，不是预设的 |

---

## 2. 验收判据逐环核对（台账声明 acceptance ↔ 实测判定）

| 环 | 台账声明的 acceptance（摘要） | 实测判定 | 证据 |
|---|---|---|---|
| 1 | 8 个 tracked `.ps1` 字节清单表（实测 BOM/CRLF/LF）+ CRLF 影响面逐条判定（敏感/不敏感/待实测）+ `.gitattributes` 方案裁定（内容/范围/写集）+ 交环 2/环 3 可执行清单 | ✅ **pass** | `stage-1-inventory.md` §2（清单表 8 行 · BOM 4 有 4 无）、§3（E1–E11）、§4.2/§4.3（A 采纳 / B 否决 + 对照实验）、§5（范围）、§6（写集）、§7–§8（交环清单） |
| 2 | 根 `.gitattributes` 含单条 `*.ps1 text eol=lf`；`git ls-files --eol` 8/8 `attr/text eol=lf`；`git add --renormalize` 后 `git diff --cached --numstat -- "*.ps1"` **空**；BOM 全保；**零 `.ps1` 字节改动**；SOP **增补**（只增不改）；产品码/套件/runner/summary/differ **零改动** | ✅ **pass** | `stage-2-inventory.md` §2.1（958 B / crlf=0）、§3.1（8/8 属性）、§3.2（**空** = 零漂移）、§3.3（字节 + BOM 逐字一致）、§2.2/§3.5（SOP 增补 + 红线表） |
| 3 | **正例**：clone + 仓 `.gitattributes` ⇒ `check-attr` = `text: set` / `eol: lf`；垃圾覆盖 + `checkout-index -f` ⇒ 8/8 落 LF 且字节与仓内原件一致（45524/25728/30325/64019/1901/3253/5206/2099）；BOM 不变；local `core.autocrlf=true` **不得**压过属性 ⇒ 仍 8/8 `crlf=0`。**负例**：CRLF 副本 ⇒ 跑批器自测 141/1 且唯一红 = T18 ⑩ `crlf===0`（`crlf=80`）；差分器 72/0 不变；`read-run-log` 两版输出逐字节相同（129 B，GBK 回解正确，无 U+FFFD）；闸门 pwsh 下两版输出相同 + CRLF patch 可解析。**伪红三条证伪**（PS5.1 缺 `Get-FileHash` / clone `w/crlf` / clone `git status` ` M` = stat 缓存）。门禁：typecheck 绿、build rc=0、MCP 27、零新增依赖、红线干净。**双自测复跑 142/0 与 72/0** | ✅ **pass** | `stage-3-inventory.md` §2.1–§2.5（正例 P0/P1/P1b/P1c/P1d）、§3.1–§3.5（负例 N0–N4b）、§4.1（R1）/§4.2（F1–F4）/§4.3（I1–I4）、§5（G1a–G2b 门禁表） |
| 4 | `stage-4-inventory.md` 落地（四环总账 + 目标闭合核对 + 验收判据核对 + 诚实清单 + 基线表 + 人工后续 + 候选指针）；**C20 同名产物先归档**为 `stage-4-c20-inventory.md` 再覆盖；台账两笔 patch **按序**提交（append → done+`set_status`）；`status=done` 仅在四环全 done 且 `blocked_on` 空时成立；`next_session_id` 清空；**锁释放**；**不起下一会话**；零代码/SOP/工具改动；**零 git 写** | ✅ **pass** | 本文件 §1–§8 + 台账 `c21-stage4-append.json` / `c21-stage4-done.json` + 锁释放回执 |

---

## 3. §8 诚实清单（**引 stage-3-inventory.md §7 为指针**，不重复正文）

> C21 链的诚实清单**正文在 `docs/relay/stage-3-inventory.md` §7**（8 条），本节只做指针与影响标注，不复述。

| stage-3 §7 条目 | 标题（压缩） | 对 C21 结论的影响 |
|---|---|---|
| §7-1 | 未在「`.gitattributes` **已入库**」的全新 clone 上验证（用等价实验代替） | **不构成阻塞**，但**是本链唯一未闭合的硬证据缺口** ⇒ 已升级为人工项 §6.1-(b)，**必须人工 commit 后补一次真 `git clone` 复验** |
| §7-2 | 未跑全量 L1（按计划） | 基线沿用 3263/8/5；不构成阻塞 |
| §7-3 | 本机 `powershell.exe` 缺 `Get-FileHash`（PS5.1 环境缺陷） | 与 CRLF **无关**（A/B 证伪）⇒ 登记为**环境项**，见 §6.1-(e) |
| §7-4 | 「无 BOM + 含中文」的 `.ps1` 在 PS5.1 下叠加 CRLF 的叠加风险**未构造实测** | 当前 4 个无 BOM 的 `docs/relay/*.ps1` 实测 `nonascii=0`（纯 ASCII）、4 个含中文的 `tools/*.ps1` 均带 BOM ⇒ **当前无暴露**；依赖 `.gitattributes` + SOP 纪律**双保险** |
| §7-5 | 仓内其它 PS 捕获点**未穷举**（候选 #13 未取用） | 本链只复核阶段 1 的 11 条 + 两套自测；**候选 #13 留给下一链** |
| §7-6 | 别的机器上 `core.autocrlf` 是否也是 system 级**未取证** | 不构成阻塞：属性优先级最高，对 local/global/system **三种来源同成立**（已实测 local=true 场景） |
| §7-7 | clone 内 `git status` 的 ` M` 显示假象（stat 缓存） | **人复核时须看 `git diff --exit-code`，不能只看 `git status`** ⇒ 已写入 §6.1-(b) |
| §7-8 | `git add --renormalize` 的副作用本环未复跑 | 沿用环 2 结论（对 `*.ps1` 零漂移）；本环零 git 写 |

**本环（环 4）自增的诚实条目**：

- **H1**：环 3 的「正例」用的是**把仓内 `.gitattributes` 手工复制进 clone** 的等价实验，**不是**「策略文件已入库后 clone 出来的」⇒ 见 §7-1 与 §6.1-(b)。
- **H2**：**`.gitattributes` 当前已在 index 里**（`git ls-files -s` = blob `2d851425…`，与工作副本 `git hash-object` **逐字相同**）⇒ **不是** stage-3 提示里说的「intent-to-add 空壳」；但**仍未 commit** ⇒ 人工 commit 时它会**自动随 commit 入库**（`git add .gitattributes` 属幂等 no-op）。
- **H3**：**全量 L1（107 套）本链四环一次都没跑** ⇒ 基线 **3263/8/5** 是**沿用** C13 run191 的值，**不是本链实测值**；其成立前提是「四环零产品码 + 零套件改动」（已逐环 `git status` 复核成立）。
- **H4**：本环**未重跑**任何自测/门禁（142/0 与 72/0 是环 3 的实测值）⇒ 基线表标 **沿用环 3**，非本环亲跑。

---

## 4. 落地产物清单（待人工提交）

| 文件 | 角色 | 状态 |
|---|---|---|
| `.gitattributes` | **仓级换行策略**（单条规则 `*.ps1 text eol=lf` + ASCII 注释，958 B） | **已 staged**（blob `2d851425…` = 工作副本哈希），**未 commit** |
| `docs/PS-ENCODING-SOP.md` | 常驻编码规程（**§4.1 新增**：换行口径 = 仓库级保证 + 纪律双保险；**§6 加 2 行**证据指针） | 已改，**未 stage** |
| `docs/relay/stage-1..4-inventory.md` | C21 四环产物（本链版覆盖） | 已改/新增 |
| `docs/relay/stage-1..4-c20-inventory.md` | **C20 同名产物归档副本（复制未删）** ⇒ C20 四环归档集补齐 | 新增，未跟踪 |
| `docs/relay/c21-stage{3,4}-*.json` | 台账 patch 留痕（`c21-stage3-append/done` + `c21-stage4-append/done`） | 新增，未跟踪 |
| `docs/plan-relay-next18.md` | C21 计划真源（B33 裁决 + 四环设计 + 候选池） | **链前已入库**（`94eebbb`，已 push） |
| `docs/relay.json` | 活台账 | 未跟踪（台账纪律）· 收官后由**人** move 归档，见 §6.1-(d) |

---

## 5. 基线表（收官口径）

| 口径 | 值 | 来源 / 证据 |
|---|---|---|
| 跑批器自测 `tools/run-gui-suites-selftest.cjs` | **142 PASS / 0 FAIL** | 环 3 本链亲跑（基线 + CRLF 副本对照）；**环 4 沿用** |
| 差分器自测 `tools/regress-diff-selftest.cjs` | **72 / 0** | 环 3 本链亲跑（CRLF 副本下**逐字不变**）；**环 4 沿用** |
| L1 全量 | **3263 PASS / 8 FAIL / 5 SKIP（107 套）** | **C13 run191 基线**；本链零产品码 + 零套件改动 ⇒ **未跑、未变**（G3 口径，见 §3-H3） |
| MCP 工具数 | **27** | 环 3 §5 G1c（`host-server.mjs` `TOOLS` 数组 = 27 个 `ecclaw_*` 工具；分派 `case '` = 27） |
| 新增依赖 | **0** | 环 3 §5 G1d（`git diff --stat HEAD -- package.json pnpm-lock.yaml` 空） |
| `pnpm typecheck` / `pnpm build` | 绿 / `rc=0`（454 ms） | 环 3 §5 G1a / G1b |
| 8 个 tracked `.ps1` | `i/lf w/lf attr/text eol=lf`（8/8）· `crlf=0` · BOM 4 有 4 无 | 环 2 §3.1/§3.3 + 环 3 §5 G2b + **本环复核**（§7） |
| 产品码 / 套件 / summary / 差分器 | **零改动** | 环 2 §3.5 · 环 3 §5 G2 · **本环复核**（§7） |
| `core.autocrlf` | **未改**（system=true / local 空 / global 空） | 四环零 config 写 |

---

## 6. 人工后续（**链不做**，登记于此）

### 6.1 交人工事项

1. **git commit + push（两笔，人工）**：
   - 笔一：`feat(repo): C21 .ps1 换行口径固定（新增 .gitattributes）` ⇒ 含 `.gitattributes`（**已在 index**，`git add .gitattributes` 属幂等 no-op）+ `docs/PS-ENCODING-SOP.md` 的 §4.1 增补。
   - 笔二：`docs(relay): C21 收官（四环产物 + C20 历史副本 + 台账 patch）` ⇒ 含 `docs/relay/stage-{1,2,3,4}-inventory.md`（本链版）+ `docs/relay/stage-{1,2,3,4}-c20-inventory.md`（归档副本）。
   - ⚠ **禁 `git add -A`**：工作树含 **5 个「不提交也不删」历史遗留未跟踪文件**（`electron/shared/clear-data.js`、`electron/shared/types.js`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`）——**不提交、不删**。
   - ⚠ `docs/relay.json`（活台账）与 `docs/relay/c21-stage*.json`（patch 留痕）**沿 C20 惯例不随链提交**；台账的归档由人按 §6.1-(d) 处理。
2. **`.gitattributes` 入库后补一次真 `git clone` 复验（硬证据缺口，见 §3-H1 / §7-1）**：
   ```bash
   git clone <repo> <tmp> && git -C <tmp> ls-files --eol -- "*.ps1"
   ```
   期望 **8/8 `w/lf` + `attr/text eol=lf`**；若出现任一 `w/crlf` ⇒ 修复未真正跨机生效。
   ⚠ 判读口径：**看 `git diff --exit-code`（rc=0），不要只看 `git status`**（stat 缓存会让 8 个 `.ps1` 显示成 ` M`，那是假象，见 §7-7）。
3. **根级指针各加一行**：`AGENTS.md` 与 `README.md` 各加一行指向 `docs/PS-ENCODING-SOP.md`（链**不写根文件**；不加则新会话可能不知道 SOP 存在）。
4. **活台账腾位（人工动作）**：收官后须把 `docs/relay.json` **move** 归档为 `docs/relay/ledger-moved-2026-12-03-phase166c21chain.json`（沿 C20 惯例）⇒ 否则**下一链 `start-relay.ps1` 会 `exit 3`**（台账耗尽）。
5. **环境项（非缺陷、非阻塞）**：本机 `powershell.exe`（PS5.1）**缺 `Get-FileHash` cmdlet** ⇒ 用 `powershell.exe` 调 `docs/relay/relay-ledger.ps1` 会失败；**链运行时用 `pwsh`（PS7）不受影响**。建议登记为环境项（后续链/人工处理）。
6. **已知非阻塞项**：`core.autocrlf=true` 会把 `.gitattributes` **自身**重写成 CRLF（git 每次 `add` 打印一行提示，**无功能影响**）⇒ 若要消掉这行提示，加一条自指规则 `.gitattributes text eol=lf` 即可（**零漂移**），属**主动不扩大范围**的裁决（环 2 §5），留给人工/后续链。

### 6.2 本链已自闭合的部分

- 台账两笔 patch 经 `docs/relay/relay-ledger.ps1` 闸门提交（append → done），**`status=done`**、`current_stage` → 5 > `max_stages` 4（**完成信号，非故障**）、`next_session_id` 清空、`blocked_on` 空；
- **链锁已释放**（`relay-lock.ps1 -Action release`）；
- **未起任何下一会话**、未写 next prompt 文件（末环）；
- **零 git 写**（四环均未 commit/push/tag/stash/checkout）；**未删任何用户文件**（同名归档只 `cp`）。

---

## 7. 下一批候选指针（**本链不写 `docs/plan-relay-next18.md`**）

- **next17 未取用者仍有效**（见 `docs/plan-relay-next18.md` §候选池）：**#2+#3**（差分器 `--scope=` 显式路径负例 + 世代清单 `previousState`；低风险纯工具侧）、**#5+#6**（既存红点取证，零写集风险）、**#1**（跑批器按轮分子目录，**与 #4/#7 强耦合 ⇒ 宜同链内做完**）。
- **C21 自有发现（可复用）**：
  - **「字节级回解判定」方法论**（跨进程 PS 捕获必须按字节回解、不能拿父 harness 的外观当结论）已在本链两次救场（环 3 §3.4 的 F2 伪红即由此证伪）⇒ **下一链若启动候选 #13（仓内其它 PS 捕获点普查），判读直接套此法**。
  - **「stat 缓存假绿」**（`git checkout --` / `checkout-index -f` 会跳过重写）⇒ 任何**依赖 git 落盘字节的验证**都必须「垃圾覆盖 + 强制重写」或「全新 clone」，否则会拿到假绿（环 1 §4.5 / 环 3 §2.3 已各踩一次）。
  - **属性优先级实测结论**：`eol=lf` 属性压过 `core.autocrlf`（local/global/system 同理）⇒ 跨机修复方案选 `.gitattributes` 而非改 config。
  - **本机 pwsh 7 已注册 codepage 936** ⇒ SOP §3.5 的**降级分支只在本机之外的机器承重**（跨机才值得补真触发验证，候选池末行未取用项）。
- **仍需人工批写集**：#8 / #9 / #10（产品侧）、#4 / #7、#13。

---

## 8. 本环写集自审

| 红线 | 实测 / 依据 | 结论 |
|---|---|---|
| 只写 `docs/relay/stage-4-inventory.md`（覆盖）+ `stage-4-c20-inventory.md`（新增副本）+ `docs/relay/c21-stage4-*.json`（两笔 patch） | §9 | ✓ |
| **覆盖前先归档** C20 同名产物 | `cp` 后 `stage-4-c20-inventory.md` = **8454 B**（与原 `stage-4-inventory.md` 覆盖前大小一致） | ✓ **复制未删** |
| 不动 `stage-3-inventory.md` / `stage-3-c20-inventory.md` | 本环零写入该两文件 | ✓ |
| 不动 `.gitattributes` / `docs/PS-ENCODING-SOP.md` / 任何 `.ps1` | 本环零写入（`git status` 中 `.gitattributes` 的 `A ` 与 SOP 的 ` M` 均来自**前两环**） | ✓ |
| 不动产品码 / 套件 / 跑批器 / summary / 差分器 | 本环 `git status --porcelain -uall` 复核：**禁改清单零命中** | ✓ |
| `core.autocrlf` 未改 | 本环零 config 写命令 | ✓ |
| 禁 `git add -A` | 本环**零 git 写**（未 add / commit / push / tag / stash / checkout） | ✓ |
| 未删任何用户文件 | 只做 `cp` | ✓ |
| 台账只经闸门 | 两笔 patch 走 `relay-ledger.ps1`（`-DryRun` → `-Action commit`，带 `sha256` CAS） | ✓ |
| 不起下一会话 / 不写 next prompt | 末环，无 `relay-05of04` | ✓ |
| 锁释放 | `relay-lock.ps1 -Action release -SessionId f07a5b04-…` | ✓ |

---

## 9. 证据清单（路径）

| 证据 | 路径 |
|---|---|
| 本环产物（本文件） | `docs/relay/stage-4-inventory.md` |
| C20 同名产物归档（8454 B，复制未删） | `docs/relay/stage-4-c20-inventory.md` |
| 台账 patch（本环两笔） | `docs/relay/c21-stage4-append.json` · `docs/relay/c21-stage4-done.json` |
| 上环产物（真破/伪破/门禁/诚实清单） | `docs/relay/stage-3-inventory.md`（C20 同名副本：`docs/relay/stage-3-c20-inventory.md`） |
| 环 2 产物（落地 + 零漂移 + 属性鲁棒性） | `docs/relay/stage-2-inventory.md`（C20 同名副本：`docs/relay/stage-2-c20-inventory.md`） |
| 环 1 产物（清单 + E1–E11 + 方案裁定 + 避坑） | `docs/relay/stage-1-inventory.md`（C20 同名副本：`docs/relay/stage-1-c20-inventory.md`） |
| 落地文件 | `.gitattributes` · `docs/PS-ENCODING-SOP.md`（§4.1 + §6） |
| 计划真源 | `docs/plan-relay-next18.md` |
| 环 3 原始日志（探针 / 自测 / build） | `C:\Temp\c21-s3-measure.cjs` · `C:\Temp\c21-s3-measure-out.log` · `C:\Temp\c21-s3-n3.cjs` · `C:\Temp\c21-s3-n3-out.log` · `C:\Temp\c21-s3-mcp-count.cjs` · `C:\Temp\c21-s3-runner-selftest-{baseline,crlf}.log` · `C:\Temp\c21-s3-differ-selftest-{baseline,crlf}.log` · `C:\Temp\c21-s3-build.log` |
| 环 3 实验目录（**只写 C:\Temp**） | `C:\Temp\c21-s3-clone`（正例）· `C:\Temp\c21-s3-crlf-copy`（负例） |
| 环 1/环 2 原始探针 | `C:\Temp\c21-stage1-probe*.ps1` · `C:\Temp\c21-stage1-*` · `C:\Temp\c21-stage2-eol-probe.ps1` · `C:\Temp\c21-stage2-attr-parse-probe.ps1` · `C:\Temp\c21-stage2-clone` · `C:\Temp\ecclaw-eol-probe.ps1` |

---

## 10. 必读顺序（给下一个会话）

1. `docs/PS-ENCODING-SOP.md`（常驻编码规程，口径唯一真源）
2. `docs/relay/stage-4-inventory.md`（本文件 · 收官总账）→ `stage-3-inventory.md`（真破/伪破/门禁）→ `stage-2-inventory.md`（落地与零漂移）→ `stage-1-inventory.md`（E1–E11 裁定原文）
3. `docs/plan-relay-next18.md`（B33 裁决史 + 候选池）
4. 归档参照：`docs/relay/stage-4-c20-inventory.md`（C20 收官总账，收官写法模板）

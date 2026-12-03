# C21 · Stage 2 实施（`.gitattributes` 落地 + SOP 增补）

> 链 `relay-chain-20261203-162502` · 标签 `[1203-1625]` · link `relay-02of04` · session `a0095cd6-0014-4173-90bf-e63cf5becb3d` · 2026-12-03
> 目标：**C21 = 固定仓内 `.ps1` 换行口径**（新增 `.gitattributes`，消除 `core.autocrlf=true` 导致的未来 checkout/clone 落 CRLF），
> 并实测 CRLF 对链上既有断言的真实影响面；除 `.gitattributes` 外零 `.ps1` 字节改动，产品码 / 套件 / summary / 差分器零改动。
> 计划真源：`docs/plan-relay-next18.md`（C21 四环设计 · 环 2）· 上环产物：`docs/relay/stage-1-inventory.md`
> 同名归档：C20 的 `stage-2-inventory.md` 已先 `cp` 为 `docs/relay/stage-2-c20-inventory.md`（**复制，原件未删**）。
> 本环性质：**只写 `.gitattributes`（新增）+ `docs/PS-ENCODING-SOP.md`（只增不改）+ 链产物**；`tools/**`、产品码 **零改动**；**零 git commit/push/tag/stash/checkout**。

---

## 0. 结论摘要（先结论后细节）

| # | 结论 | 性质 |
|---|---|---|
| C1 | **`.gitattributes` 已落地**：仓根新增 `.gitattributes`，内容 = `*.ps1 text eol=lf` + 12 行 ASCII 注释；**文件本身纯 LF**（958 字节 / crlf=0 / lf=18） | 已落地 |
| C2 | **属性生效**：`git ls-files --eol -- "*.ps1"` ⇒ 8 行全部 `i/lf w/lf attr/text eol=lf`；`git check-attr text eol -- "*.ps1"` ⇒ `text: set` / `eol: lf` | 已实测 |
| C3 | **零 `.ps1` 漂移（硬判据 PASS）**：`git add --renormalize .` 后 `git diff --cached --numstat -- "*.ps1"` = **空** ⇒ 8 个文件字节零改动 | 已实测 |
| C4 | **BOM 完好**：字节级探针复核 8 个 `.ps1` ⇒ BOM 分布与上环清单**逐字一致**（`tools/*.ps1` 4 个 `bom=True`，`docs/relay/*.ps1` 4 个 `bom=False`），CRLF 计数全 0、裸 CR 全 0 | 已实测 |
| C5 | **新发现（阶段 1 未覆盖）**：`.gitattributes` **自身**会被 `core.autocrlf=true` 重写成 CRLF ⇒ 实测 **git 解析 CRLF 形式的 `.gitattributes` 完全正常**（属性照常生效；垃圾覆盖 + 强制重写后 `.ps1` 仍落 LF）⇒ **本修复不依赖「策略文件保持 LF」这个前提** | 已实测 |
| C6 | **范围纪律保持**：属性规则**只有 `*.ps1` 一条**，未扩到 `.md/.json/.cjs/.ts`，**未加** `.gitattributes` 自指规则（见 §5 的裁决说明） | 裁定 |
| C7 | **SOP 增补**：`docs/PS-ENCODING-SOP.md` 新增 §4.1「换行口径 = 仓库级保证 + 纪律双保险」+ §6 两行证据指针；**既有 §0–§3.5/§4/§5 正文逐字未改** | 已落地 |
| C8 | **写集零越界**：产品码 `electron/**` `src/**` `resources/**`、套件 `tools/suites/**`、跑批器、summary、差分器 **零改动**；8 个 `.ps1` **零字节改动**；**未改 `core.autocrlf`（任何级别）**；**未用 `git add -A`** | 已核 |

---

## 1. 基线核对（开工前）

| 项 | 值 | 判据 |
|---|---|---|
| `docs/relay.json` `status` | `running` | ✓ |
| `current_stage` / `max_stages` | `2` / `4` | ✓ 本环 == current_stage，未超上限 |
| 链锁 | `LOCK_RENEWED holder=a0095cd6-…` | ✓ 本会话持有 |
| HEAD | `94eebbb` | ✓ 未变（本环零 git 写） |
| `.gitattributes` | **不存在**（`ls` → No such file） | ✓ 与上环 §1 一致 |
| `core.autocrlf` | system=true / local=空 / global=空 | ✓ **未改**（只读核对，未执行任何 config 写） |
| 8 个 tracked `.ps1` | `i/lf w/lf attr/(空)` | ✓ 与上环 §2 清单逐字一致 |
| C20 同名产物 | `docs/relay/stage-2-inventory.md` 存在（5877 字节） | ✓ 已先 `cp` 为 `stage-2-c20-inventory.md` |

---

## 2. 实施

### 2.1 `.gitattributes`（新增 · 唯一仓级改动）

```gitattributes
# ecclaw repo-level line-ending policy (added by C21, relay chain 1203-1625).
# Scope: *.ps1 only. Every other file type keeps its current (unconstrained) behaviour
# on purpose, to keep the blast radius of this change minimal.
#
# Why *.ps1 must be LF-only:
#   PS5.1 reads a UTF-8 .ps1 WITHOUT BOM as GBK, which shifts bytes and can swallow the
#   LF, causing port drift / multi-instance false reds (the phase92 root cause).
#   CRLF must never be reintroduced into a .ps1 working copy.
#
# Why this file and not core.autocrlf:
#   core.autocrlf=true comes from the SYSTEM level on Git for Windows (local/global are
#   empty), so it is not per-repo and does not travel with the repository.
#   A .gitattributes rule has the highest priority and works on every machine.
#
# `text` also normalizes future commits: a .ps1 committed with CRLF is stored as LF.
# The UTF-8 BOM is NOT touched by the text attribute (git never strips a BOM).

*.ps1 text eol=lf
```

| 项 | 值 | 判据 |
|---|---|---|
| 规则条数 | **1 条**（`*.ps1 text eol=lf`） | ✓ 与上环 §4.2 采纳的方案 A 逐字一致 |
| 文件自身字节 | 958 B · **crlf=0** · lf=18 · 裸 CR=0 · ASCII | ✓ 注释不含非 ASCII，不会引入编码面 |
| 注释风格 | 纯 ASCII `#` 注释 | ✓ `file .gitattributes` → `ASCII text`（无 CRLF 提示） |
| 作用域 | **只 `*.ps1`** | ✓ 8 个 tracked `.ps1` 全部命中；其它类型零影响 |

### 2.2 `docs/PS-ENCODING-SOP.md`（只增不改）

| 位置 | 新增内容 | 性质 |
|---|---|---|
| **§4.1（新增小节）** | 「换行口径：从人工纪律升级为**仓库级保证 + 纪律双保险**」：两层保证表、`core.autocrlf` 是 system 级故不可移植的说明、**范围只管 `.ps1`** 的理由、**BOM 与 EOL 正交**的说明、`.gitattributes` 自身会被重写成 CRLF 的**已知非阻塞项**、CRLF 影响面摘要（指向环 1 §3）、**换行自检「只增不改」思路**（并注明本环零改 `tools/`） | 整节新增 |
| **§6 表格** | 新增 2 行：「C21 换行口径链证据」（链 1/链 2 产物路径 + 同名副本说明）·「仓级换行约束」（指向 `.gitattributes` 为唯一真源） | 只增行 |

**既有正文零改动**：§0 / §1 / §2 / §3.1–§3.5 / §4 三条铁律 / §5 全部逐字未动（`git diff` 仅见新增块）。

### 2.3 `tools/` 侧换行自检：**本环零改（判定「不需要新增」）**

计划环 2 第 3 条写的是「落盘 `tools/` 侧的换行自检**思路**（只增不改既有断言）」。
上环 §7-5 已查实：仓内**已有**该断言（跑批器自测 `tools/run-gui-suites-selftest.cjs` 的
`⑩ .ps1 仍为纯 LF（CRLF 计数=0）`）⇒ **无需新增断言**；若日后要加汇总断言，属**独立写集**。
本环把该**思路与口径**写入 SOP §4.1 末段，**`tools/` 侧零字节改动**。

---

## 3. 验证（实测证据）

### 3.1 属性生效

```
$ git ls-files --eol -- "*.ps1"
i/lf    w/lf    attr/text eol=lf      	docs/relay/relay-ledger.ps1
i/lf    w/lf    attr/text eol=lf      	docs/relay/relay-lock.ps1
i/lf    w/lf    attr/text eol=lf      	docs/relay/relay-spawn.ps1
i/lf    w/lf    attr/text eol=lf      	docs/relay/start-relay.ps1
i/lf    w/lf    attr/text eol=lf      	tools/fixtures/get-window-icon.ps1
i/lf    w/lf    attr/text eol=lf      	tools/read-run-log.ps1
i/lf    w/lf    attr/text eol=lf      	tools/start-sandbox-electron.ps1
i/lf    w/lf    attr/text eol=lf      	tools/stop-sandbox-electron.ps1

$ git check-attr text eol -- "*.ps1"
*.ps1: text: set
*.ps1: eol: lf
```

⇒ **8/8 命中**，`attr/` 从「空」变为 `text eol=lf`；`i/lf`（index）与 `w/lf`（工作副本）**双双不变**。

### 3.2 零漂移硬判据

```
$ git add --renormalize .
$ git diff --cached --numstat -- "*.ps1"
（空 —— 零行、零字节）
$ git diff --cached --numstat
183	85	docs/relay/stage-1-inventory.md     ← 上环产物改写，与本环无关
$ git status --porcelain --untracked-files=all
A  .gitattributes                            ← 本环唯一新增（已 stage）
 M docs/PS-ENCODING-SOP.md                    ← 本环增补（未 stage，留人工 commit）
M  docs/relay/stage-1-inventory.md            ← 上环产物（renormalize 连带 stage）
?? docs/relay.json                            ← 活台账（未跟踪，台账纪律）
?? docs/relay/stage-1-c20-inventory.md        ← C20 同名归档副本（未跟踪）
?? docs/relay/stage-2-c20-inventory.md        ← C20 同名归档副本（未跟踪）
?? electron/shared/clear-data.js  ?? electron/shared/types.js  ?? launch-ecclaw.vbs
?? resources/mcp/canvas-server.mjs  ?? src/logo_ec.psd          ← 5 个历史遗留未跟踪文件（不提交不删）
```

**判读**：① **`*.ps1` 零条目**（硬判据 PASS）；② 状态里出现的其它条目**逐条可归因**
（1 个本环新增 + 1 个本环增补 + 1 个上环产物 + 2 个本链归档副本 + 1 个活台账 + 5 个历史遗留），
**无一是意外产物**；③ **无任何产品码 / 套件 / 跑批器 / summary / 差分器条目**。

### 3.3 字节级复核（探针 `C:/Temp/c21-stage2-eol-probe.ps1`）

```
### GITATTRIBUTES_EXISTS True
### ROWS name|bom|bytes|crlf|lf|barecr
docs/relay/relay-ledger.ps1|False|45524|0|903|0
docs/relay/relay-lock.ps1|False|25728|0|628|0
docs/relay/relay-spawn.ps1|False|30325|0|631|0
docs/relay/start-relay.ps1|False|64019|0|1006|0
tools/fixtures/get-window-icon.ps1|True|1901|0|43|0
tools/read-run-log.ps1|True|3253|0|73|0
tools/start-sandbox-electron.ps1|True|5206|0|80|0
tools/stop-sandbox-electron.ps1|True|2099|0|42|0
### GITATTRIBUTES_BYTES 958 crlf=0 lf=18
```

⇒ **字节数与 BOM 分布与上环 §2 清单逐字相同**（45524/25728/30325/64019/1901/3253/5206/2099），
CRLF=0、裸 CR=0 全绿 ⇒ **8 个 `.ps1` 零字节改动**成立。

### 3.4 新发现：`.gitattributes` 自身落 CRLF 的鲁棒性（探针 `C:/Temp/c21-stage2-attr-parse-probe.ps1`）

**为什么必须测**：`core.autocrlf=true` 会把 `.gitattributes` **自身**在别人的机器上重写成 CRLF
（实测 `git add .gitattributes` 即打印 `LF will be replaced by CRLF the next time Git touches it`）。
**若 git 解析 CRLF 形式的 `.gitattributes` 有问题，整个 C21 修复会在新 clone 上静默失效。**

在 `C:/Temp/c21-stage2-clone`（`git clone --no-hardlinks`，**只写 C:\Temp**）里把策略文件写成 CRLF 后实测：

```
### A_LF_POLICY        *.ps1: text: set / eol: lf      eol: i/lf w/crlf attr/text eol=lf
### B_POLICY_BYTES 976 cr=18 lf=18
### B_CRLF_POLICY      *.ps1: text: set / eol: lf      eol: i/lf w/crlf attr/text eol=lf
### C_FORCE_CHECKOUT_WITH_CRLF_POLICY crlf=0 lf=42
```

| 编号 | 设置 | 结果 |
|---|---|---|
| A | 策略文件 = LF | 属性生效 ✓ |
| **B** | 策略文件 = **CRLF**（18 cr / 18 lf） | **属性照常生效** ✓ ⇒ **git 解析 CRLF `.gitattributes` 正常**，规则不依赖策略文件保持 LF |
| **C** | 策略文件 = CRLF + 把 `tools/stop-sandbox-electron.ps1` 覆盖成垃圾字节 + `git checkout-index -f` | **crlf=0 / lf=42** ⇒ 强制重写落 **LF** ✓ |

（C 同时复用了上环 §4.5 的避坑法：**垃圾覆盖 + 强制重写**，因此不是假绿。）

### 3.5 写集红线复核

| 红线 | 实测 | 结论 |
|---|---|---|
| 8 个 `.ps1` 零字节改动 | §3.3 字节数 + BOM 分布逐字不变 | ✓ |
| 产品码 `electron/**` `src/**` `resources/**` 零改动 | `git status` 无相关条目 | ✓ |
| 套件 `tools/suites/**` / 跑批器 / summary / 差分器零改动 | `git status` 无相关条目 | ✓ |
| `core.autocrlf` 未改（任何级别） | 本环只读核对，**零 config 写命令** | ✓ |
| 禁 `git add -A` | 只用了 `git add --renormalize .` 与 `git add .gitattributes`（**点名单文件**） | ✓ |
| 零 git commit/push/tag/stash/checkout | 本环**未执行**任何一条 | ✓ |
| 未删任何用户文件 | 只做了 `cp`（复制），C20 原件仍在 | ✓ |
| 台账只经闸门 | 尚未写台账（下一步走 `relay-ledger.ps1` 闸门） | ✓ |

---

## 4. 交给环 3 的实测清单（逐条 · 不预设结论）

| 编号 | 实测 | 期望 | 判红口径 |
|---|---|---|---|
| **P1（正例）** | **全新 clone**（`--no-hardlinks` 到 `C:\Temp`）⇒ `git ls-files --eol -- "*.ps1"` | `w/lf` + `attr/text eol=lf` | 任一 `w/crlf` ⇒ 红 |
| **P1b（正例 · 防假绿）** | clone 后把某个 `.ps1` **覆盖成垃圾字节**再 `git checkout-index -f` ⇒ 测 BOM/CRLF/LF | `bom` 与原值一致 · `crlf=0` | 见 §4.5 避坑 |
| **P1c（正例 · 归属核）** | 在 clone 里 `git config --local core.autocrlf true` 后重复 P1b | 仍 `crlf=0` | 红 ⇒ eol 属性未压过 autocrlf |
| **N1（负例）** | 在 `C:\Temp` 副本上把 `.ps1` 转成 **CRLF**（**不碰仓内真文件**）⇒ 跑跑批器自测 | 预期只有 `⑩ .ps1 仍为纯 LF` 红（142 → 141），**其余全绿** | 出现 **⑩ 之外**的红 ⇒ 阶段 1「不敏感」判定有漏 ⇒ 列进真破清单 |
| **N2（负例）** | 同上 ⇒ 跑**差分器自测**（72/0 基线） | 72/0 不变 | 有变 ⇒ 红 |
| **N3（负例）** | 同上 ⇒ 跑 `tools/read-run-log.ps1` / `ps-decode.cjs` 解码断言 | 与 LF 版输出逐字相同（除行尾） | 有差异 ⇒ 红（E5 判定有漏） |
| **G1（门禁）** | `pnpm typecheck` / `pnpm build`；MCP 工具数 = 27；零新增依赖 | 全绿 | — |
| **G2（红线）** | `git status --porcelain -uall` 复核：`electron/**` `src/**` `resources/**` `tools/suites/**` **零改动** | 零 | — |
| **G3** | **不跑全量 L1**（零产品码 + 零套件改动 ⇒ 基线沿用 3263/8/5） | — | — |

### 4.5 避坑（环 3 必须知道，否则会拿到**假绿**）

1. **`git checkout -- <file>` 与 `git checkout-index -f -- <file>` 会因 index 的 stat 缓存判定「工作副本已是最新」而跳过重写**
   ⇒ 内容没变，看起来像「属性没生效」。**必须 ① 先把工作副本覆盖成垃圾字节 ② 再强制重写，或 ③ 用全新 clone。**
   （上环已在 A/C 组踩过；本环 §3.4-C 再次复现并规避成功。）
2. **别拿 `w/crlf` 直接判红**：属性刚加进工作树、但**尚未入库**时，clone 出来的 `.ps1` 仍是 autocrlf 落的 CRLF
   ⇒ **P1 必须等 `.gitattributes` 入库后再测**，否则会得到「修复无效」的**假红**。
   （本环 §3.4 的 A/B 两组 `eol: w/crlf` 正是这个原因：`attr/` 已生效，但 clone 时策略文件还不在仓里。）
3. **`git add --renormalize .` 的副作用**：`docs/relay/stage-1-inventory.md` 会被连带 stage（183/85）
   ⇒ 这是**上环产物**的正常改写，不是漂移；判零漂移只看 `git diff --cached --numstat -- "*.ps1"`。

---

## 5. 一处**主动不扩大**范围的裁决（留给人工/后续链）

`core.autocrlf=true` 会把 `.gitattributes` **自身**重写成 CRLF ⇒ git 每次 `git add` 都会打印一行
`LF will be replaced by CRLF the next time Git touches it`（**仅提示，无功能影响**）。

**本环没有加** `.gitattributes text eol=lf` 这条自指规则，理由：

1. 上环裁定「**范围只管 `.ps1`，不扩**」，本环**不擅自扩大**；
2. §3.4-B/C 已**实测** CRLF 形式的策略文件**不影响属性生效** ⇒ 该自指规则**非功能必需**；
3. 加它会引入「`.gitattributes` 规则集自我引用」的额外语义，而收益只有消掉一行提示。

⇒ **该项记为已知非阻塞项**，已写入 SOP §4.1；若人工/后续链认为该提示碍眼，加一行即可（零漂移）。

---

## 6. 诚实清单（本阶段**未**验证 / 留待后续）

1. **未在「`.gitattributes` 已入库」的全新 clone 上验证**（本环不做 git commit —— 那是人工验收点）
   ⇒ 本环用 §3.4 的等价实验（A/B/C 对照）代替；**P1/P1b/P1c 留给环 3**。
2. **CRLF 的官方级真破复现未跑**（整套自测在 CRLF 副本上的 PASS 明细）⇒ 阶段 1 只用「判据式 + 实测字节数」证明它必红；
   **N1/N2/N3 留给环 3**。
3. **跑批器自测（142/0）、差分器自测（72/0）、`pnpm typecheck`/`build` 本环未跑**
   ⇒ 本环零产品码 + 零套件 + 零跑批器改动 ⇒ 基线不变；**G1/G2 留给环 3** 统一复跑。
4. **L1 全量基线未跑**（按计划不跑）⇒ 沿用 **3263 PASS / 8 FAIL / 5 SKIP（107 套 · C13 run191）**。
5. **`.gitattributes` 未入库** ⇒ 仓库现状仍受 `core.autocrlf=true` 影响（下次 checkout/clone 仍落 CRLF），
   **必须经人工 commit + push 后本修复才对其它机器生效**。这是**人工验收点**，本环不代做。
6. **`core.autocrlf` 在别的机器上是否也是 system 级，未取证** ⇒ `.gitattributes` 对 local/global/system 三种来源都成立
   （属性优先级最高，已实测），故不构成阻塞。
7. **`.ps1` 之外是否还有别的「靠字节换行吃饭」的仓内产物** ⇒ 本环零产品码改动，只复核了上环 §3 的 11 条判定；
   全仓断言穷举属**候选 #13**（未取用），本链不碰。

---

## 7. 证据清单（路径）

| 证据 | 路径 |
|---|---|
| 字节级 EOL 探针（本环） | `C:\Temp\c21-stage2-eol-probe.ps1` |
| 属性解析 / 强制重写探针（本环新发现） | `C:\Temp\c21-stage2-attr-parse-probe.ps1` |
| 临时克隆（属性鲁棒性实验用，**只写 C:\Temp**） | `C:\Temp\c21-stage2-clone` |
| 本阶段产物 | `docs/relay/stage-2-inventory.md`（本文件） |
| C20 同名产物归档 | `docs/relay/stage-2-c20-inventory.md`（复制，原件未删） |
| 落地文件 | `.gitattributes`（新增）· `docs/PS-ENCODING-SOP.md`（§4.1 + §6 两行） |
| 计划真源 | `docs/plan-relay-next18.md` |
| 上环产物 | `docs/relay/stage-1-inventory.md`（C20 同名副本：`docs/relay/stage-1-c20-inventory.md`） |

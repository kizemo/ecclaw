# Stage 1 · C20 取证与口径裁定（C19 读码规程的仓内常驻载体 · 候选 #11+#12）

> 链 `relay-chain-20261203-132419` · 标签 `[1203-1324]` · link `relay-01of04` · session `408b1345-6472-465b-8959-37fa9f44a15c` · 2026-12-03
> 目标：**C20 = C19 读码规程的仓内常驻载体**（#11 方向 C 读日志给仓内可读性载体，不动 summary 格式；#12 方向 B「PS 捕获 Node 输出」正确做法写进常驻文档一处）；产品码、套件、summary 格式、差分器零改动。
> 计划真源：`docs/plan-relay-next17.md`（含 B33 用户裁决 + 额度裁决「已换模型，不管额度」）。
> 同名归档：C19 的 `stage-1-inventory.md` 已先 `cp` 为 `docs/relay/stage-1-c19-inventory.md`（**复制，原件未删**，沿用 C19 处理 C18 同惯例）。
> 本环性质：**只读取证 + 写本产物/归档副本/台账 patch**；`tools/**`、`docs/` 常驻文档、产品码 **零改动**；零 git 写。

---

## 1. 结论摘要

1. **#11/#12 的「仓内无常驻载体」缺口成立**（§2 实测）：编码规程全文目前**只存在于 C19 链产物**
   `docs/relay/stage-4-inventory.md` §4/§5；`AGENTS.md` 对 `UTF-8/编码/乱码/Encoding` **零命中**；
   `docs/` 下无任何常驻编码文档（`OutputEncoding` 命中全在 relay 链产物与 plan 文档）。
2. **裁测定稿（R1–R7，§3）**：常驻载体 = 新建 **`docs/PS-ENCODING-SOP.md`**（规程文档，唯一真源）
   + 新建 **`tools/read-run-log.ps1`**（只读小工具）；**存量文件一个不改**，根级 `AGENTS.md`/`CLAUDE.md` 不动（§3 检测器写集外，指针登记为收尾人工项）。
3. Stage 2 可直接按 §3 写集实施，不做二次设计；Stage 3 按 §4 验收对拍。

---

## 2. 取证（本环亲测，全部只读）

### 2.1 载体缺口证据

| 探针 | 命令/方式 | 结果 |
|---|---|---|
| E1 根家规无编码条款 | `AGENTS.md` grep `UTF-8\|UTF8\|编码\|Encoding\|乱码\|代码页\|chcp\|GBK\|Get-Content` | **0 命中**（仅有沙箱启动器/relay 条款族） |
| E2 docs/ 无常驻编码文档 | `docs/*.md` grep `OutputEncoding\|Encoding UTF8\|ReadAllText` | 12 个命中文件**全部**是 `docs/relay/stage-*-inventory.md`（C19 链产物）与 `docs/plan-relay*.md`（候选登记）；无一份「常驻规程」 |
| E3 规程唯一全文源 | 读 `docs/relay/stage-4-inventory.md` | §4 双保险口径（源侧 UTF-8 + 捕获侧 GBK 回退，判据 7 条伪码）+ §5 R2 人工规程（四场景）——**即 #11/#12 要常驻化的正文**，本次新会话已读不到 |
| E4 捕获侧实现现状 | 读 `tools/lib/ps-decode.cjs`（116 行） | 判据已实现：utf8→无 U+FFFD 即返回→gbk（小 ICU 降级 gb18030）→双坏退回 utf8→**永不抛**；`external_requires=(none)`。文件头注释引用 `docs/relay/stage-1-inventory.md §4.2`（C19 版）——**链产物路径，本身就在佐证「载体在链产物里」** |
| E5 被读产物清单 | grep `tools/run-gui-suites.cjs` / `run-gui-suites-selftest.cjs` / `fixture-guard.cjs` | `LOG_DIR = process.env.ECCLAW_LOG_DIR \|\| 'C:/Temp/ecclaw-verify'`；产物 = `gui-summary.txt` / `gui-<suite>.log` / `gui-run-scope.json` / `gui-run-abort.json` / `fixture-generation.json` / `fixture-<port>.err.log` |
| E6 仓内 .ps1 现状 | `tools/**/*.ps1` glob | 仅 3 个：`start-sandbox-electron.ps1`、`stop-sandbox-electron.ps1`、`fixtures/get-window-icon.ps1`；**无任何读日志工具**（候选 #11 的 `tools/read-summary.ps1` 位置空闲） |
| E7 台账前置 | 读 `docs/relay.json` | `status=running · current_stage=1 ≤ max_stages=4 · stages=[]`；链锁本环起手 `renew` 成功（holder=本 session） |

### 2.2 环境事实（Stage 3 对拍要用）

- 本机默认 ANSI 代码页 **936（gbk）**；`powershell.exe` = PS5.1（乱码主要发生地），`pwsh` = PS7（默认 UTF-8，通常不见问题）。
- **.NET 编码可移植性**（本环新知识，R2 采纳）：`[Text.Encoding]::GetEncoding(936)` 在 **PS5.1（.NET Framework）原生可用**；
  在 **pwsh 7（.NET Core）默认抛异常**（需 CodePages 包）⇒ 工具必须 try/catch 降级，**判据与 ps-decode.cjs 的小 ICU 回退同构**（拿不到 gbk ⇒ 按 utf8 输出，不抛）。
- `Write-Host` 走宿主 UI（WriteConsole 类 Unicode API），**不经 `[Console]::OutputEncoding` 字节层** ⇒ 在 chcp 936 的控制台里也能正确显示中文（这是工具选 Write-Host 而非 stdout 的原因）；代价：PS5.1 下 `>` 重定向接不走 Write-Host 输出（工具定位=人眼看，成立）。

### 2.3 基线（沿 `plan-relay-next17.md`，本环未动任何代码）

| 口径 | 值 |
|---|---|
| 跑批器自测 | 142 / 0（C19 起） |
| 差分器自测 | 72 / 0 |
| L1 全量 | 3263 PASS / 8 FAIL / 5 SKIP（107 套 · C13 run191） |
| MCP 工具数 / 新增依赖 | 27 / 0 |

---

## 3. 裁台账（R1–R7，Stage 2/3 直接照此执行）

### R1 常驻规程落点 = 新建 `docs/PS-ENCODING-SOP.md`

- **新建文件**，命名风格随 `docs/RELAY-SOP.md`（大写常驻 SOP）；正文中文。
- 内容 = C19 `stage-4-inventory.md` §4（双保险口径 + 判据伪码逐字）+ §5（R2 人工规程四场景 + 判症状表 + 一句话版）+ §4.5 改 `.ps1` 铁律（BOM/纯 LF/`::new($false)`）+ §4.4 残余歧义声明 + **新增** §2.2 的 GetEncoding(936) 可移植性事实 + 工具用法一节。
- **口径唯一真源**：伪码判据必须与 `tools/lib/ps-decode.cjs` 文件头**逐字同构**（7 步），不得复述走样；C19 链产物降级为「历史证据」，SOP 文内引用其路径即可。
- **不改根级 `AGENTS.md`/`CLAUDE.md`**：`RELAY-ADAPTATION.md` §3 允许写集只列目录（docs/electron/resources/src/tools），根文件在外；C19 惯例（README/task 留人工）沿用。⇒「在 AGENTS.md 加一行指针」登记为 **Stage 4 收尾的人工项**。

### R2 只读小工具 = 新建 `tools/read-run-log.ps1`

- 候选 #11 建议名 `read-summary.ps1`，**裁定改用 `read-run-log.ps1`**：要读的不止 summary（还有 `gui-*.log`/`fixture-*.err.log`/世代 json），名字覆盖全集。
- 行为：`param([string]$Path = 'C:/Temp/ecclaw-verify/gui-summary.txt', [switch]$All)`；
  `$All`（或 Path 为目录）= 列 LOG_DIR 下 `gui-*/fixture-*` 产物清单及大小；单文件 = 按判据解码后 **Write-Host** 全文。
- 解码判据（与 ps-decode.cjs 同构，.NET 版）：`[IO.File]::ReadAllBytes` ⇒ UTF-8 宽松解码（`[Text.UTF8Encoding]::new($false,$false)` 等效 GetString，坏字节成 U+FFFD）⇒ 不含 U+FFFD 直接输出 ⇒ 含则试 `GetEncoding(936)`（**try/catch，pwsh 拿不到 ⇒ 退回 UTF-8 结果**）⇒ gbk 结果仍含 U+FFFD ⇒ 用 UTF-8 结果。**永不抛**。
- 文件编码：新建 `.ps1` 含中文注释 ⇒ **UTF-8 with BOM + 纯 LF**（phase92 铁律同源）；改后自检 `BOM=true / crlf=0`。若 Stage 2 选择纯 ASCII 正文则 BOM 无所谓，**但默认按带 BOM 交付**，与仓内其余 `.ps1` 一致。
- 零依赖：只用 .NET 内置类型；不动 `ps-decode.cjs`（Node 侧单一真源保持独立）。

### R3 写集红线（Stage 2 声明写集，逐字）

允许**新增**：`docs/PS-ENCODING-SOP.md`、`tools/read-run-log.ps1`、`docs/relay/stage-2-inventory.md`、
`docs/relay/stage-2-c19-inventory.md`（归档副本）、`docs/relay/c20-stage2-*.json`（台账 patch）、`C:/Temp` 仓外临时产物。
**禁改**：`electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/regress-diff*.cjs`、`tools/fixture-guard.cjs`、
`tools/fixtures/**`、`tools/lib/**`（含 ps-decode.cjs）、`tools/run-gui-suites*.cjs`、`tools/start-sandbox-electron.ps1`、
`docs/relay/*.ps1`（relay 装置）、根级 `AGENTS.md`/`CLAUDE.md`/`README.md`/`task.md`、`docs/plan-relay-next17.md`（链上禁改计划）、`package.json`、一切 `.cjs` 存量。
⇒ 本链**只新增两个仓内文件**，summary 格式、差分器、产品码、套件、既有工具**逐字不变**。

### R4 Stage 2 验收

1. 两文件按 R1/R2 落地；SOP 判据伪码与 `ps-decode.cjs` 头注释逐条对照无漂移（差分留痕进 stage-2 产物）。
2. `read-run-log.ps1` 冒烟：对一份真实 UTF-8 中文产物（可用 `C:/Temp/ecclaw-verify/` 在位文件；无则构造最小夹具于 C:/Temp）出正确中文。
3. 新 `.ps1` 字节自检：`BOM=true / crlf=0`。
4. `git status --porcelain -uall`：新增仅 R3 清单内条目；禁改清单零命中。

### R5 Stage 3 验收（各代码页读日志对拍）

1. **矩阵**：`powershell.exe`（PS5.1）在 `chcp 936` 与 `chcp 65001` 两态 × 三种读法（默认 `Get-Content` / SOP 规程 `-Encoding UTF8` / `read-run-log.ps1`）× 两份样本（真实 UTF-8 中文产物、GBK 字节样本验回退层）；`pwsh` 7 同法复核。
   判据：默认读法在 UTF-8 样本上乱码（**负例复现 = 问题真实**）；SOP 规程与工具在两代码页、两 PS 版本下均正确；GBK 样本经工具回退层出正确中文。
2. **工具负例**：文件不存在 / 纯 ASCII / 双坏样本（随机字节）⇒ 不抛异常。
3. **回归**：`node tools/run-gui-suites-selftest.cjs` = **142/0 不变**（先跑自测，自测 T17④ 会杀在位 8898 夹具属已知，无需补）；`node tools/regress-diff-selftest.cjs` = 72/0 不变。
4. **红线复核**：`git diff --stat` 确认既有文件零改动。
5. **不跑全量 L1**（零产品码/零套件改动 ⇒ 基线维持 3263/8/5，口径同 C19）。

### R6 归档与命名惯例

- 每环覆盖同名链产物前，先把上一链（C19）产物 `cp` 为 `stage-<N>-c19-inventory.md`（复制不删原件）；本环已做 stage-1。
- 台账 patch 文件命名 `docs/relay/c20-stage<N>-<用途>.json`，ASCII JSON。

### R7 台账纪律

- 只走 `docs/relay/relay-ledger.ps1` 闸门（本环已读全脚本：`stage_done` 在 `append_stage` **之前**解析 ⇒ 空 `stages[]` 必须先 append 后 done，**两笔 patch**，同 C19 §9.1 教训）；`-DryRun` 先验 + `-ExpectSha256` CAS；`bump_current_stage` 必须是 JSON 布尔；`stage_fields` 不得含 `id/stage` 身份键；`stage_done` 提交时闸门自动把 session 记入 `sessions[]`（无需 sessions_append）。

---

## 4. 风险登记

| # | 风险 | 缓解 |
|---|---|---|
| K1 | 残余歧义未根除（合法 UTF-8 的 GBK 字节按 UTF-8 解）——SOP 必须如实写明，不装作根治 | R1 强制含 §4.4 声明 |
| K2 | pwsh 7 拿不到 codepage 936 → 回退层静默失能 | R2 try/catch 降级 + R5 用 pwsh 跑 GBK 样本验「退回 UTF-8 不抛」 |
| K3 | Write-Host 输出不可 `>` 重定向（PS5.1） | 定位=人眼看；SOP 写明「要转发就先落盘」（§5 场景 3 原文） |
| K4 | 新建 `.ps1` 无 BOM 被 PS5.1 按 GBK 读（phase92 同根因） | R2 钉 BOM+LF+字节自检 |
| K5 | 根级指针缺失 ⇒ 新会话仍可能不知道 SOP 存在 | Stage 4 人工项：AGENTS.md/README 各加一行指针（链不写根文件）；链产物间互引兜底 |
| K6 | 额度/模型：quota-guard 顶格提醒持续出现 | 人类已裁决覆盖（1203 13:25）；仅真实 429/卡死才按家规停链写 blocked |

---

## 5. 本环写集自审

写入/新增：`docs/relay/stage-1-inventory.md`（本文件）、`docs/relay/stage-1-c19-inventory.md`（C19 归档副本）、`docs/relay/c20-stage1-append.json` + `c20-stage1-done.json`（台账 patch）。
零 git 写；零产品码/工具/套件/根文件改动；链锁已 renew（收尾随起环 adopt 转交）。

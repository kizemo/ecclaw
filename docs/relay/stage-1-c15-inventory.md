# C15 Stage 1 · 取证与口径裁定（产品码零改动）

> 链 `relay-chain-20261201-133408` · 环 relay-01of04 · session `9f1223f0-374f-4dfb-a966-4f89cae77f11` · 2026-12-01
> 目标（B33 已确认，见 `docs/plan-relay-next12.md`）：跑批器日志命名统一 + 计数口径统一，消除「摘要 0/0 ⇒ 真失败静默」面。
> 本环产品码 / 套件 / 跑批器 / 差分器**零改动**；探针只落 `C:/Temp/c15-stage1-probe/`。
> ⚠ 覆盖前已按惯例归档 C14 同名产物 → `docs/relay/stage-1-c14-inventory.md`（cp 留档，原件另在 git `08748c1` 链历史中）。

## 0. 结论速览（已修 vs 残留）

| # | 面 | 判定 | 证据 |
|---|---|---|---|
| 1 | 8 套件「摘要 0/0 静默」（C13 前最大风险面） | **已修**（C13 `4a648fe`） | run191 摘要 8 套全有计数 + ZERO=0（§2） |
| 2 | `PASS=0 FAIL=0` 裸行（无标注） | **已修**：account 全路径带 class=（ZERO/ENV_MISS/MULTI_INSTANCE_FAKE_RED/TRUE_RED/TIMEOUT） | 代码 :426-441 + 探针 B1/B2/C2 |
| 3 | rc≠0 兜底（ZERO/ENV_MISS/假红分类） | **已修** | :401-441 + 探针 B3/B5/B6 |
| 4 | **R1**：`SKIP=` 只在 skip>0 时写（summary 行 + 日志收尾行）⇒ 字段缺席≠0，差分器被迫三态 | **残留** | :475、:489 + 探针 C1/D1/D4 |
| 5 | **R2**：rc=0 套件的 stderr 不被捕获 ⇒ stderr 上的 `[*]` 标记漏计且不落日志 | **残留** | execFileSync 默认 stderr 直通父控制台；探针 A1 实证 |
| 6 | **R3**：全 SKIP 套件（pass=0,skip>0,rc=0）归 ZERO 但 reason 不提 SKIP | **残留**（轻微） | 探针 B2 |
| 7 | 日志命名 `gui-<base>.log` 与差分器不一致 | **已修**（C14 `08748c1`：差分器三形态候选序） | §5 |

候选①未被 C13/C14 完全修复：R1–R3 为残留缺口，均有可复现证据 ⇒ **不触发停链换题条款**，进入 Stage 2 实施。

## 1. 代码现状取证（tools/run-gui-suites.cjs，file:line）

| 项 | 位置 | 内容 |
|---|---|---|
| 计数来源 | :388-390 | 只认 `[*] PASS` / `[*] FAIL` / `[*] SKIP` 正则（C13 口径），从 `out` 数 |
| out 捕获 | :374-386 | **rc=0：execFileSync 返回值 = 仅 stdout**；rc≠0：`e.stdout + e.stderr`（:384）；`rc = e.status ?? 1`；timedOut = signal 或 ETIMEDOUT |
| rc 分类 | :401-417 | TIMEOUT → 无 Error/FATAL 行 TRUE_RED → `CDP 主应用目标未就绪`=MULTI_INSTANCE_FAKE_RED → ENOENT+仓外绝对路径=ENV_MISS（仓内 fixtures 下不豁免，:73-74）→ 其余 TRUE_RED |
| 记账 | :426-441 | fail>0⇒RED class=FAIL；rc≠0⇒EXEMPT（ENV_MISS/假红）或 RED；pass==0⇒ZERO；其余 GREEN |
| summary 行字段 | :474-480 | `PASS=`/`FAIL=` 恒写（:474）；**`SKIP=` 仅 skip>0**（:475）；`rc=` 仅 rc≠0（:476）；`RC_FAIL=1` 仅 RED 且 fail=0（:477）；`class=` 非 GREEN 全写（:478）；phases/phases_skipped（:479-480） |
| 日志命名/落盘 | :488-491 | `LOG_DIR/gui-<file去.cjs>.log`（如 `gui-agent-guard-e2e.log`）；末尾追加收尾行 `断言合计：P PASS / F FAIL[ / S SKIP]`（:489，**S 仅 skip>0**） |
| summary 文件 | :628-646 | `LOG_DIR/gui-summary.txt` = 每套一行 + ZERO/缺段/豁免/SKIP_HEAVY 四单列段（缩进两格防差分器误认套件行） |
| ALL 汇总行 | :655-658 | 控制台 `=== ALL: P PASS / F FAIL / S SKIP[/ R RC_FAIL]（N 个套件有红）===`（RC_FAIL 条件写，仅人读，无机器消费者） |
| SKIP_HEAVY | :468-470 | skip>=pass && pass>=1 ⇒ 复核清单（不判红）；**pass=0 全 SKIP 套件不进此清单、进 ZERO** |
| 可测性 | :368-508, :662 | execSuite/classifyRcFailure/account/finishSuite 全部嵌在 main() 内；`main()` 无条件执行 ⇒ 当前**无法 require 做纯函数自测** |
| 互斥/环境 | :34, :135-167 | `ECCLAW_LOG_DIR` 可覆盖 LOG_DIR；跑批器锁 gui-runner.lock（并发 exit 3） |

差分器消费面（tools/regress-diff.cjs，C14 后）：parseSummary :157-171（`SKIP=` 可选组 ⇒ **三态** skip=null/数值，:160,:165-166）；scanLog :179-219（收尾行优先 :188-199，行首计数兼容 `[*] PASS` 与 `PASS:` 两形态 :200-207，SKIP 行单独数 :185-187，hasCounts=false 显式区分「数不出」:208-217）；resolveSkip :222-253（摘要字段 > 日志计数 > unknown）；0/0 漏计桶 :262,:296-322（有日志按日志校正、无日志单列需人工）；日志名解析 derivePrefix :60（`gui-summary.txt` 取不到 run\d+ ⇒ 回落 `gui`）+ candidateNames :73-82（首选 `<p>-<base>.log`）+ 唯一后缀兜底 :116-131。

## 2. C13 `4a648fe` 已修面实测复核（真实留存数据）

数据：`C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt`（run191 = C13 新基线，107 套 / 3263 PASS / 8 FAIL / 5 SKIP）：

- 曾 0/0 的 8 套件**全部有计数**：agent-guard 7/0（:20）、agent-two-stage 8/0（:21）、login-state 4/0 phases=set,check（:25）、phase4v 17/0（:61）、poll-subscribe 4/3 rc=1 class=FAIL（:103）、scope 15/0 phases=p1,p2,p3（:104）、two-stage 2/0（:106）、whitelist 1/4 rc=1 class=FAIL（:107）。
- `=== ZERO: 0 ===`（:108）；豁免 3 个全部带标注 `PASS=1 FAIL=0 rc=1 class=ENV_MISS`（phase64/65/66，:77-79 + :110-113）；带 SKIP 的行 3 条（phase89 SKIP=1、phase95 SKIP=2、phase96 SKIP=2）。
- 当前 `C:/Temp/ecclaw-verify/gui-summary.txt`（C14 stage3 定向重跑，8 行）同样全有计数、rc≠0 全带 class=；无裸 0/0。
- 同目录 107 个 `gui-*.log`（如 `gui-agent-guard-e2e.log`）⇒ 命名与差分器首选候选逐字一致。

⇒ 「摘要 0/0 ⇒ 真失败静默」的**主面已由 C13 修掉**（统一 `[*]` 输出 + ZERO/ENV_MISS/rc 兜底），本链只治残留 R1–R3。

## 3. 残留缺口 + 可复现证据

复现：`node C:/Temp/c15-stage1-probe/probe.cjs`（探针 = run-gui-suites.cjs :368-441/:474-480 与 regress-diff.cjs :160/:189 的**逐字复刻** + 3 个子脚本；2026-12-01 实跑输出如下，RESULT 行逐字）。

### R1 · SKIP= 条件写 ⇒ 三态歧义（裁定：always 写）

- 跑批器 :475 `if (agg.skip)`、:489 收尾行同款 ⇒ skip=0 时字段缺席。
- `RESULT C1-line-skip0 "x-e2e.cjs: PASS=19 FAIL=0"`（skip=0 无 SKIP 字段）
- 差分器被迫维持三态（regress-diff.cjs:156 注释、:165-166 `skip=null/skipKnown=false`）：
  `RESULT D1-old-no-skip {"skip":null,"skipKnown":false}`
- **兼容性实证（always 写 SKIP=0 可被差分器直接解析）**：
  `RESULT D2-new-skip0 {"skip":0,"skipKnown":true}`（summary 正则 :160 可选组命中）
  `RESULT D3-new-skip2 {"skip":2,"skipKnown":true}`（后随 rc=/class= 不干扰）
  `RESULT D4-tail-old {"skip":null,"skipKnown":false}` / `RESULT D5-tail-new {"skip":0,"skipKnown":true}`（收尾行正则 :189 同款兼容）
- 消费者盘点（repo grep `gui-summary`）：机器消费者**只有** tools/regress-diff.cjs；其余为 docs/handoff 文本引用（不受影响）。历史归档摘要（run169~190）保持旧格式仍可解析（D1）⇒ 向后兼容。

### R2 · rc=0 套件 stderr 不捕获 ⇒ 漏计 + 日志不全（裁定：双流捕获）

- execFileSync 默认：子进程 stderr 直通父控制台，**不进返回值**（成功路径 :374-382 的 out 只有 stdout）；失败路径 :384 才合并 e.stderr。
- 实证（子脚本 stdout 一条 `[*] PASS`、stderr 一条 `[*] FAIL`、exit 0）：
  `RESULT A1-stderr-success {"pass":1,"fail":0,"skip":0,"rc":0,"stderrInLog":false,"timedOut":false}`
  —— stderr 的 FAIL **没被计数**（fail=0）、**没进日志**（stderrInLog=false），只闪现在控制台。
- 现状缓解：grep 全部 `tools/suites/` 无 `console.error(…[*]…)`（0 命中）⇒ 今天无实害；但这是「新套件把标记写 stderr ⇒ 又静默 ZERO」的活口，属计数可信面。
- 附带效应评估：stderr 并入日志后，差分器 scanLog 的行首 `SKIP` 计数（:185-187）理论上可能多收 stderr 行；但 resolveSkip 以摘要字段优先（:223-228），R1 落地后摘要恒有 SKIP ⇒ 影响上限只是「口径不一致」提示，可接受。

### R3 · 全 SKIP 套件归 ZERO 但 reason 不提 SKIP（裁定：reason 补 SKIP=n）

- `RESULT B2-skiponly-account {"state":"ZERO","cls":"ZERO","reason":"零断言套件（PASS=0 FAIL=0 rc=0）"}`（skip=5 不可见于 reason；summary 行本身会带 SKIP=5，:475 条件写命中）
- 定性：状态归 ZERO 正确（未验证任何东西），仅 reason 文案补全，防人工误读。

### 评估后**不改**项（防扩权）

| 项 | 证据 | 不改理由 |
|---|---|---|
| 另类形态（`PASS:` 无 `[*]`）不被跑批器计数 | `RESULT A2-altfmt-zero` 0/0 + `RESULT B1-altfmt-account` ZERO | 显式 class=ZERO 可见；差分器 scanLog 兼容 `PASS:` 行首形态可校正（:203-206）⇒ 双保险已闭环；扩大跑批器正则会误数普通文本行，破坏 C13 单一契约 |
| timedOut 且 fail>0 时 class=FAIL 无 TIMEOUT 字样 | `RESULT B4-timeout-with-fail` | rc= 已写、FAIL 优先语义清晰；加字段波及差分器 class 消费面，收益低 |
| ENV_MISS 豁免边界（仓外豁免/仓内 fixtures 真红） | `RESULT B5/B6` | 现行为正确（仓内夹具缺失是仓库问题不是环境问题，:73-74 注释） |
| ALL 行 RC_FAIL 条件写 | :657 | 仅人读控制台行，无机器消费者 |

## 4. 计数口径裁定（写死，Stage 2 依此实施）

- **K1 断言契约**：只有 `[*] PASS` / `[*] FAIL` / `[*] SKIP` 计入（维持 C13 口径，不扩大）。
- **K2 计数流**：stdout + stderr 合并后计数与落日志（rc≠0 路径现状已合并 :384；rc=0 路径补齐）。实现要求：双流捕获（如 spawnSync：rc=status??1、timedOut=signal 非空或 error.code==='ETIMEDOUT'、timeout=10min、maxBuffer=64MB、windowsHide 语义全保持）；out 拼接顺序 stdout 在前 stderr 在后（与 :384 失败路径一致，classifyRcFailure 按行找首条 Error/FATAL 不受拼接影响）。
- **K3 summary 行**：每套恰一行；`PASS=`/`FAIL=` 恒写；**`SKIP=` 恒写（含 0）**；`rc=` 仅 rc≠0；`RC_FAIL=1` 仅 RED 且 FAIL=0；`class=` 非 GREEN 全写。**禁止出现无 class= 的裸 `PASS=0 FAIL=0`**——0/0 只允许四种标注形态：class=ZERO（rc=0）/ class=ENV_MISS / class=MULTI_INSTANCE_FAKE_RED / rc≠0+RC_FAIL=1+class=TRUE_RED|TIMEOUT。字段顺序保持 `<file>: PASS= FAIL= [SKIP=] [rc=] [RC_FAIL=1] [class=] [phases=] [phases_skipped=]`（SKIP 紧跟 FAIL，差分器 :160 正则依赖此序）。
- **K4 日志收尾行**：`断言合计：P PASS / F FAIL / S SKIP`，**S 恒写（含 0）**⇒ 差分器 scanLog「收尾行优先」口径与 summary 恒一致（消除 :224-226 / :234-237 的假性口径不一致提示源）。
- **K5 rc≠0 但数出断言**：FAIL>0 ⇒ RED class=FAIL + rc=（现状不变）；FAIL=0 ⇒ RC_FAIL=1 + class 按 classify（现状不变）。
- **K6 ZERO**：PASS=0 && FAIL=0 && rc=0（含全 SKIP）⇒ class=ZERO；**reason 在 skip>0 时追加 `SKIP=n`**。
- **K7 SKIP_HEAVY** 判据不变（:468-470）。

## 5. 命名裁定（写死）

**不改名**。理由：① 跑批器落盘名 `gui-<file去.cjs>.log`（:488）与差分器首选候选 `<prefix>-<base>.log`（regress-diff.cjs:77，prefix 由 :60/:63 对 `gui-summary.txt` 回落 `gui`）**逐字命中**，C14 已实测闭环；② `c13-stage3-logs/` 107 个归档日志与多轮 handoff/台账引用均按此名，改名破坏既有消费者与历史对拍；③ 差分器另有三形态候选 + 唯一后缀兜底（:73-82, :116-131），命名统一的边际收益为零。`gui-summary.txt` 文件名同样不动。

## 6. Stage 2 写集（写死，逐文件）

1. **`tools/run-gui-suites.cjs`（修改，唯一既有文件——属工具链非产品码）**：
   - execSuite 双流捕获（K2）；
   - :475 → SKIP= 恒写；:489 → 收尾行恒写 `/ S SKIP`（K3/K4）；
   - :438 ZERO reason 追加 SKIP=n（K6）；
   - 可测性改造：把纯函数（计数、buildSummaryLine、account、classifyRcFailure、收尾行拼接）提升到模块顶层并 `module.exports` 导出；`main()` 启动加 `require.main === module` 守卫（:662）。**CLI 行为零变化**：老用法 `node tools/run-gui-suites.cjs [套件名…]`、`--list`、`--only=`、`ECCLAW_LOG_DIR`、gui-runner.lock、SELF/ISOLATED/REAL 三表分流、REAL_PHASE_PLANS 多段语义全部不变。
2. **`tools/run-gui-suites-selftest.cjs`（新建）**：纯 node、零依赖、不起 Electron/实例；风格对齐 `tools/regress-diff-selftest.cjs`（逐条 PASS/FAIL 明细 + 收尾合计行）。最小覆盖矩阵：`[*]` 三标记计数 / `PASS:` 另类形态不计（K1）/ stderr 标记计入（K2）/ classify 四分支 + ENV_MISS 仓内外边界 / account 全状态（含全 SKIP→ZERO+reason）/ buildSummaryLine 全字段与顺序（SKIP=0 恒写、rc、RC_FAIL、class、phases）/ 收尾行恒写 SKIP / 新行被 regress-diff :160 正则可解析（兼容性回归）。
3. **禁改**：`tools/regress-diff.cjs`、`tools/regress-diff-selftest.cjs`（Stage 2 收尾必须实跑保持 **37/37 PASS**）、`tools/suites/**`、一切产品码。若实施中发现必须改套件或产品码 ⇒ 立即 `blocked` 回人工，不擅自扩写集。
4. 回归分级：不触发全量 L1（不触产品码）；`pnpm typecheck` / `pnpm build` 需实跑确认不受影响（.cjs 不在 tsc 范围，预期通过）；MCP 恒 27 不涉及。

## 7. Stage 3 对拍数据指针（预置）

- prev 摘要 = `C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt`（run191 基线）；定向重跑 8 套（agent-guard / agent-two-stage / login-state / phase4v / poll-subscribe / scope / two-stage / whitelist），跑批前起 8897/8898 夹具、`ECCLAW_SANDBOX=1`、沙箱启动器、禁第二实例；改前跑批器 = `git show HEAD:tools/run-gui-suites.cjs`（只读）。
- 判据：计数只能变准不能变少；`SKIP=` 全行可见；无 class 裸 0/0 = 0 个；差分器对拍「计数口径漏计」桶为空或三态可见；`node tools/regress-diff-selftest.cjs` 仍 37/37。

## 8. 证据索引

- 探针：`C:/Temp/c15-stage1-probe/probe.cjs`（含 child-stderr/child-altfmt/child-rc1 三个子脚本，探针自动生成）；重放 `node C:/Temp/c15-stage1-probe/probe.cjs`，输出 RESULT A1~D5（本文档逐字引用）。
- 真实数据：`C:/Temp/ecclaw-verify/c13-stage3-logs/`（gui-summary.txt + 107 gui-*.log）、`C:/Temp/ecclaw-verify/gui-summary.txt`（C14 s3 定向 8 行）。
- 代码：`tools/run-gui-suites.cjs`（HEAD `c222aea`）、`tools/regress-diff.cjs`（C14 后）。

## 9. 给后续环的提醒

- C14 的 `stage-2/3/4-inventory.md` 尚未归档：本链 stage 2/3/4 覆盖前须先 `cp docs/relay/stage-N-inventory.md docs/relay/stage-N-c14-inventory.md`（stage-1 已由本环归档）。
- 长跑批期间持锁者定期 `relay-lock.ps1 -Action renew`（TTL 1800s）。
- MiniMax 配额 5 小时块（00/05/10/15/20 点）；429 秒死按恢复三步（acquire 新 uuid → relay-spawn → 核夹具）。

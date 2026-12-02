# C15 Stage 2 · 实施（跑批器计数口径与自测）

> 链 `relay-chain-20261201-133408` · 环 relay-02of04 · session `8237d794-1126-46dc-8cf9-d496530bbed9` · 2026-12-01
> 依 stage 1 裁定 K1–K7（`docs/relay/stage-1-inventory.md` §4）与写集（§6）实施。
> ⚠ 覆盖前已归档 C14 同名产物 → `docs/relay/stage-2-c14-inventory.md`。

## 0. 结论速览

| 项 | 状态 |
|---|---|
| K2 双流捕获（R2 修复） | **落地**：execFileSync → spawnSync，out = stdout+stderr 合并 |
| K3 summary 行 SKIP= 恒写含 0（R1 修复） | **落地**：buildSummaryLine |
| K4 日志收尾行 `/ S SKIP` 恒写含 0（R1 修复） | **落地**：buildTailLine |
| K6 ZERO reason 追加 SKIP=n（R3 修复） | **落地**：account |
| K1/K5/K7 | **不改**（按裁定维持现状，自测锁定） |
| 命名裁定 | **不改名**（gui-<base>.log / gui-summary.txt 原样） |
| 可测性改造 | 纯函数提升模块顶层 + module.exports + `require.main` 守卫 |
| 新自测 | `tools/run-gui-suites-selftest.cjs`：**42 PASS / 0 FAIL** |
| 差分器自测（禁改文件） | `tools/regress-diff-selftest.cjs`：**37 PASS / 0 FAIL**（保持） |
| pnpm typecheck / pnpm build | 双双通过（.cjs 不在 tsc 范围，实测无影响） |
| 产品码 / 套件 / 差分器改动 | **零** |

## 1. 改动清单（恰为 stage 1 §6 写集的 2 个文件）

### 1.1 `tools/run-gui-suites.cjs`（修改）

新增「纯函数」模块段（suiteKey 之后、主体之前）：
- `countMarks(out)`：K1 三标记正则逐字保留（`\[\*\]\s*PASS/FAIL/SKIP`）。
- `runChildScript(scriptPath, args, env, opts)`：**K2 双流捕获**。spawnSync；`out = String(r.stdout||'') + String(r.stderr||'')`（stdout 在前，与旧失败路径 `e.stdout+e.stderr` 拼接序一致）；`rc = r.status ?? 1`；`timedOut = Boolean(r.signal) || r.error?.code==='ETIMEDOUT'`；timeout 默认 10min、maxBuffer 64MB、windowsHide、env 透传全保持（opts 仅自测注入短超时用，CLI 路径不传）。
- `execSuite(file, env, extraArgs)`：薄封装 = `runChildScript(path.join(SUITES_DIR, file), …)`。
- `classifyRcFailure(out, timedOut)`：从 main() 内**逐字搬移**，零改动。
- `account(res)`：搬移 + **K6**：ZERO 分支 `reason = 零断言套件（PASS=0 FAIL=0[ SKIP=n] rc=0）`（仅 skip>0 追加）。
- `buildSummaryLine(file, agg, rc, acc, opts)`：**K3**：`PASS=`/`FAIL=`/`SKIP=` 恒写（SKIP=0 也写），字段顺序不变（SKIP 紧跟 FAIL）；`rc=` 仅 rc≠0；`RC_FAIL=1` 仅 RED 且 FAIL=0；`class=` 非 GREEN 全写；phases/phases_skipped 行尾 ⇒ 裸 0/0 行不可能出现。
- `buildTailLine(agg)`：**K4**：`断言合计：P PASS / F FAIL / S SKIP`，S 恒写含 0。

main() 内变化：
- 删除嵌套的 execSuite/classifyRcFailure/account（改调模块级同名函数，调用点零改动）。
- finishSuite：行拼接改调 `buildSummaryLine`，收尾行改调 `buildTailLine`；记账/总计/落盘/控制台输出逻辑不变。
- 文件尾：`module.exports = { countMarks, runChildScript, execSuite, classifyRcFailure, account, buildSummaryLine, buildTailLine }` + `if (require.main === module) { main().catch(…) }` 守卫。

**未动**（有意保留）：多段套件的段间控制台行 `>>> f [phase]: PASS=… FAIL=…${skip?…}`——仅人读瞬时输出，非 K3/K4 裁定面，不动以最小化 CLI 行为差异；`--list`、`--only=`、ECCLAW_LOG_DIR、gui-runner.lock、三表分流、REAL_PHASE_PLANS、白名单快照还原全部原样。

### 1.2 `tools/run-gui-suites-selftest.cjs`（新建）

纯 node、零依赖、不起 Electron/实例；风格对齐 regress-diff-selftest（逐条 PASS/FAIL + 收尾合计）。11 组 42 断言：
- T1 `[*]` 三标记计数 / T2 `PASS:` 另类形态不计（K1）
- T3 **stderr 标记计入且进 out**（K2，stage 1 探针 A1 的修复实证：真 spawn 子脚本 stdout PASS + stderr FAIL + exit 0 → pass=1 fail=1）
- T4 rc≠0 透传（exit 7 → rc=7，stdout 在 stderr 前）/ T5 超时路径（timeout=3000 → timedOut=true、进程被杀、不拖满）
- T6 classify 四分支 + ENV_MISS 仓外豁免/仓内 fixtures 不豁免边界
- T7 account 全状态（RED·FAIL / EXEMPT×2 / RED·TRUE_RED / ZERO / **ZERO+reason 含 SKIP=5（K6）** / GREEN）
- T8 buildSummaryLine 全字段与顺序（SKIP=0 恒写、SKIP 紧跟 FAIL、GREEN 无 rc/RC_FAIL/class、0/0 必带 class=ZERO、phases 行尾）
- T9 buildTailLine 恒写 `/ S SKIP` 含 0（K4）
- T10 兼容性回归：新 summary 行/新收尾行被 **regress-diff.cjs :160 / :189 正则逐字复制**解析，SKIP=0 三态收敛为 known
- T11 require 守卫（导出齐全、require+--list 全程不抢 gui-runner.lock）+ CLI `--list` 老用法回归（exit 0、三表输出）

## 2. 测试证据（2026-12-01 实跑）

```
node tools/run-gui-suites-selftest.cjs   → === 自测结果：PASS 42 / FAIL 0 === 全部通过
node tools/regress-diff-selftest.cjs     → === 自测结果：PASS 37 / FAIL 0 === 全部通过（禁改文件保持）
pnpm typecheck                           → tsc node+web 双项目零错误
pnpm build                               → electron-vite 三段构建全绿（main/preload/renderer）
node --check tools/run-gui-suites.cjs    → 语法通过；require 只返回 7 个导出函数（main 未触发）
```

自测子脚本与临时产物落 `C:/Temp/ecclaw-runner-selftest/`（child-stderr.cjs / child-rc1.cjs / child-hang.cjs）。

## 3. 写集纪律核查

改动文件恰为写集 2 件 + docs 归档件；`tools/regress-diff.cjs`、`tools/regress-diff-selftest.cjs`、`tools/suites/**`、产品码**零触碰**。未发生需扩写集情形 ⇒ 不触发 blocked。回归分级：不触产品码，**不触发全量 L1**（stage 1 §6.4 口径）；git 写操作留给 stage 4 / 人工。

## 4. Stage 3 对拍指引（依 stage 1 §7，本环无新增约束）

- prev 摘要 = `C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt`（run191 基线 3263/8/5）。
- 定向重跑 8 套：agent-guard / agent-two-stage / login-state / phase4v / poll-subscribe / scope / two-stage / whitelist；跑批前起 8897/8898 夹具、`ECCLAW_SANDBOX=1`、沙箱启动器、禁第二实例。
- 改前跑批器对照 = `git show HEAD:tools/run-gui-suites.cjs`（只读，**别 checkout**）。
- 判据：计数只能变准不能变少；每行 `SKIP=` 可见（含 0）；无 class 裸 0/0 = 0 个；日志收尾行恒带 `/ S SKIP`；差分器对拍「计数口径漏计」桶为空或三态可见；`node tools/regress-diff-selftest.cjs` 仍 37/37；**新增**：`node tools/run-gui-suites-selftest.cjs` 仍 42/42。
- 跑批持锁者定期 `relay-lock.ps1 -Action renew`（TTL 1800s）；长跑批别撞 gui-runner.lock（并发 exit 3）。

## 5. 给后续环的提醒

- C14 的 `stage-3/4-inventory.md` 尚未归档：stage 3/4 覆盖前须先 `cp docs/relay/stage-N-inventory.md docs/relay/stage-N-c14-inventory.md`（stage-1/2 已归档）。
- 本链改动**未 commit**（git 写 = 人工检查点）：工作区含 run-gui-suites.cjs（改）+ run-gui-suites-selftest.cjs（新）+ docs/relay/stage-2-inventory.md（覆盖）+ docs/relay/stage-2-c14-inventory.md（新）+ stage-1 遗留未提交件；stage 4 收尾时列清单交人工。

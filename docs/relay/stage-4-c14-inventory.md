# Stage 4 · C14 收尾与交接 [1201-0816]

> 链 `relay-chain-20261201-081602` · link `relay-04of04` · 会话 `65dccce7-2e2f-41b9-8b10-ee8e3c85cec6`
> 计划 `docs/plan-relay-next11.md`（Stage 4 · 收尾与交接）。
> 写集：`docs/relay/stage-4-inventory.md`（本文件）· `README.md` · `task.md` · 台账（经闸门）；
> 终版 handoff 写仓根**不提交**。
> 本环零产品码 / 零套件 / 零跑批器 / 零差分器改动，无任何 git 写操作，**不起下一环**（末阶段）。
> ⚠ 本文件覆盖了 C13 的同名产物；C13 版已按仓内既有惯例归档为 `docs/relay/stage-4-c13-inventory.md`
> （与 stage 1 / 2 / 3 处理 C13 同名产物同惯例），旧内容另在 git `4eaf630`。

---

## 1. 本链做了什么（四环总账）

| 环 | 产物 | 结论 |
|---|---|---|
| stage 1 | `stage-1-inventory.md` | 取证裁定：**4 个缺陷全部由复现确认**（X1 日志名永不命中 · X2 prefix 回落成 `run` · X3 摘要 SKIP 字段被丢弃 · X4 prev 侧 0/0 行静默消失）。裁定 A–F 写死日志候选序 / 归一口径 / 漏计三态 / 条件 SKIP 判定 / 判据不动 / CLI 兼容。**产品码零改动**。 |
| stage 2 | `stage-2-inventory.md` | 实施（**2 文件**：`tools/regress-diff.cjs` 改 +307/−44、`tools/regress-diff-selftest.cjs` 新增）。裁定 A–F 全部落地；自测 **37/37 PASS**（T1–T11）；typecheck / build 通过；跑批器 `tools/run-gui-suites.cjs` **未并**（登记下一链候选）。 |
| stage 3 | `stage-3-inventory.md` | 实测对拍：**12 组 A/B**（改前 = `git show HEAD:tools/regress-diff.cjs`，只读）。三条验收逐条达成；红点归属 ①②′③ 逐条与改前一致；新发现 F1 / F2 / F3。**零代码改动**。 |
| stage 4 | 本文件 | 文档与台账收尾；链 `status=done`，stages 1–4 全 done。 |

**本链产品码 / 套件 / 跑批器零改动**（实测 `git diff --stat -- electron src resources tools/suites tools/run-gui-suites.cjs package.json` 输出为空）。

---

## 2. 目标达成情况（对照 `docs/plan-relay-next11.md` Stage 4 验收）

| 计划验收项 | 状态 | 证据 |
|---|---|---|
| `README.md` 新阶段小节 + §8 当前状态 | ✅ | §5.164（第一百五十九阶段 · 接力 C14 链 Stage 1–4）+ §8 首段改写 |
| `task.md` 新阶段条目 | ✅ | 第一百五十九阶段（2026-12-01 · 接力 C14 链 Stage 4/4） |
| 台账经 `relay-ledger.ps1` 置 `status=done` | ✅ | 一笔 patch：`stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`（`stage_done=4` 与 `set_status=done` 必须同笔，否则闸门按 `status_done_but_stages_open` 拒） |
| 终版 handoff + 下一链候选 | ✅ | `handoff-ecclaw-c14-closeout-2026-12-01.md` + `prompt-ecclaw-c14-next.md`（仓根，**不入库**） |
| 未执行的 git 写留给人工验收点 | ✅ | 本链全部改动仍在工作树未 commit（见 §6） |
| 全量 L1 | **不跑**（有据） | 工具侧改动不触产品码 ⇒ stage 1 §9 `l1_baseline_impact: none`，stage 2 / 3 以空 diff 复核；**L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（107 套）不变** |

---

## 3. 本链修了什么（一句话版）

**差分器读不到跑批器的日志 ⇒ 「条件 SKIP 被误报成断言缺失/必须单跑复核」「漏计无法自动校正」两个读账失效面。**
C14 让 `tools/regress-diff.cjs` 直接消费跑批器产出的 `gui-summary.txt` 与 `gui-<suite>.log`：

- 日志候选序：`<p>-<base>.log` → `<p>-<key>.log` → `<p>-<base>.cjs.log` → 唯一 `*<base>.log` 兜底；歧义**报不猜**。
- SKIP 三态：**摘要 SKIP 字段 > 日志 SKIP 计数 > 未知**；只有「SKIP 已知为 0」才允许判「必须单跑复核」。
- 漏计两桶：cur 侧「按日志校正 / 日志可读但数不出 / 日志缺失」三态分明；prev 侧单列「上轮口径漏计（基线不可信）」，**不再静默消失**。
- 每个套件的**日志来源可见**（命中路径 / 命中方式 / 未找到候选清单），`--json` 新增 `logSources[]`。
- CLI 向后兼容（`--logs` / `--prefix` / `--related` / `--json` 语义不变），新增**可选** `--prev-logs=<dir>`。

实测（stage 3 · 12 组 A/B · 真实 C13 数据）：

- 条件 SKIP 误报：`phase96-e2e.cjs`（60/0 → 59/0，SKIP 1→2，PASS+SKIP 恒定 61）由「必须单跑复核」改为「条件断言跳过，非回归」⇒ 待单跑复核清单 1 → 0。
- 日志来源：三种命名形态下 **107/107 命中**；日志目录不存在时 **107/107 显式记未找到**（不再有「静默没读到日志」的面）。
- 红点归属：3 个红点（phase3r / poll-subscribe / whitelist）**同一档、同一复核清单**，改前改后逐条一致 ⇒ 只「读得更准」，**没把红读没了，也没新增红**；第一百零三阶段的老 bug 未复发。

---

## 4. 本链新发现（3 条，均已转下一链候选，本链未动手）

| 编号 | 发现 | 性质 | 下一链候选 |
|---|---|---|---|
| **F1** | `C:/Temp/ecclaw-verify/` 根目录的 `gui-*.log` 是**跨轮混合**（实测 mtime 分属 run190 轮与 C13 定向重跑轮）⇒ 用错目录会把别的轮的计数写成这轮的数（8 个自动校正值里 4 个与 C13 轮真值不符）。差分器**不校验**日志与 summary 是否同轮。 | 数据现实 + 工具缺口 | 差分器加同轮校验 / 提示（比对 mtime，或发现多轮文件时显式警告） |
| **F2** | 「漏计能不能自动校正」取决于原始日志里**有没有可数标记**：同轮对齐的 8 个漏计套件里**只有 1 个**（phase4v）数得出，其余 7 个落「日志可读但未找到计数行」⇒ 明确归「需人工确认」，**不糊、不进必须单跑复核清单**。 | 数据现实 | 与 F3 合并处理 |
| **F3** | 漏计的**根因在跑批器的计数口径，不在命名**：C14 修的是「差分器读不到日志」，那 8 行 `PASS=0 FAIL=0` 是**跑批器自己没从日志数出断言**造成的 ⇒ 差分器只能在日志数得出时补偿，**治标不治本**。 | 根因 | **跑批器日志命名统一 + 计数口径统一**（`tools/run-gui-suites.cjs`）—— 本链按 stage 1 裁定**未并**（改跑批器命名会波及既有日志消费者） |

---

## 5. 下一链候选（按优先级，登记在仓 + handoff）

1. **跑批器日志命名统一 + 计数口径统一**（`tools/run-gui-suites.cjs`）—— 从根上治那 8 个 `0/0` 套件「真失败会静默」；C14 已确证命名不是唯一原因（F3）。
2. **差分器加同轮校验 / 提示** —— 治「用错日志目录把别的轮的数写进这轮」（F1）。
3. `phase3r` C2 的 2000 上限口径（断言与 `host-events.ts` 回放 cap 对齐；run190 数据量 1926 未触顶）。
4. `whitelist` 看门狗 / 票据终态诊断（`approval-watcher.cjs` 未点到「允许并信任本页面」）。
5. `poll-subscribe` watch 过滤与 `watch_stop` 排空语义。
6. C12 留项：`DetachedWindowControls` 收口进 `electron/shared/types.ts`（**需人工批准写集**）、分离窗拖拽区 + 竖排标签栏族。

> 明文密码页 = 安全红线不做；已保存密码 = 无后端不做。
> C14 候选 ①（差分器日志名约定）**已在本链完成**，不再留作候选。

---

## 6. 交人工（git 写操作 = 人工验收点）

- **本链全部改动仍在工作树未 commit**：
  - `tools/regress-diff.cjs`（改）+307/−44
  - `tools/regress-diff-selftest.cjs`（新增）
  - `docs/relay/stage-1-inventory.md` / `stage-2-inventory.md` / `stage-3-inventory.md` / `stage-4-inventory.md`（改/新）
  - `docs/relay/stage-{1,2,3,4}-c13-inventory.md`（C13 归档副本，新增）
  - `docs/plan-relay-next11.md`（计划文档，新增）、`docs/relay.json`（台账，新增）
  - `README.md`（§5.164 + §8）、`task.md`（第一百五十九阶段）
  - **禁 `git add -A`**：工作树另有 5 个「不提交也不删」的历史遗留未跟踪文件
    （`electron/shared/types.js`、`electron/shared/clear-data.js`、`src/logo_ec.psd`、
    `launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`），按文件名单逐个 `git add`。
- 终版 handoff：`handoff-ecclaw-c14-closeout-2026-12-01.md`；接力 prompt：`prompt-ecclaw-c14-next.md`（**两者均不入库**）。
- 跑 GUI 回归前先起 8897/8898 夹具；跑批期间禁第二个 ecclaw 实例；跑批期间持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳（TTL 1800s）。

---

## 7. 残余风险

1. **同轮性无人校验**（F1）：差分器给的是「按候选序找到的日志」，**不保证**与 summary 同轮 ⇒ 用混合目录仍会读出跨轮计数（命中路径会打印，人可判，但机器不会拦）。
2. **自动校正只覆盖带可数标记的日志**（F2）：同轮 8 个漏计套件里只有 1 个能被自动校正，其余 7 个落「需人工确认」。
3. **prev 侧基线校正依赖 `--prev-logs`**：不给就只有「基线不可信」的诚实标注（数据现实）。
4. **兜底扫描 `*<base>.log`** 在套件名很短时可能匹到别的套件的日志；命中多个 ⇒ 判「歧义」不猜。stage 3 的 12 组实测**未触发歧义**（107/107 全走候选序命中）。
5. **本链未跑全量 L1**（工具侧改动不触产品码，以空 diff 复核）⇒ L1 基线沿用 3263 PASS / 8 FAIL / 5 SKIP（107 套），**未变**。

---

## 8. 本阶段结论

1. C14 目标达成：差分器能直接消费跑批器的 `gui-summary.txt` 与 `gui-<suite>.log`；
   「条件 SKIP 被误报成必须单跑复核」消除（实测 1 → 0 项）；「漏计不可自动校正」改为三态可见 + prev 侧单列；
   「静默没读到日志」的面消失（逐套打印来源，107/107 命中 / 107/107 显式未找到）。
2. **红点归属一字未变**（3 红点、同档、同复核清单），只移出一条误报 ⇒ 「读得更准」，没有把红读没了。
3. 自测 37/37 PASS、typecheck / build 通过、产品码零改动、零新增依赖、MCP 工具恒 27、不跑全量 L1。
4. 全程**零 git 写**；台账经闸门一笔置 `status=done`；链终止，**未起新会话**。

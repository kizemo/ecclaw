# E96 · 条件② 5/5 触发的 L1 全量回归轮（122 套 · 3968 PASS / 2 FAIL / 4 SKIP · 与 E91 差分四栏成文 · phase196 抖动单跑复核）

> 日期：2026-12-29 · 批次：E96 顺延批次 · 性质：**零代码改动回归轮**（零产品代码改动 `src/**` / `electron/**` / `resources/**` 全未动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等）
> 登记：`docs/relay/c46-gate-baseline.md` §一百一十八 · usage `ec-36-visual-audit-usage.md` §五十七 · README §5.309 · task 第三百一十七阶段

---

## §零 一句话结论

E92–E95 连续四个阶段没跑 L1 全量，本轮（E96）条件② 累计到 **5 / 5** ⇒ **必须**跑 122 套全量；全量跑完是 **3968 PASS / 2 FAIL / 4 SKIP**，唯一红点在 `phase196-ecommerce-videokb-ui-e2e.cjs`，**单跑复核 57/0 全绿** ⇒ 判 **跑批期抖动、不是产品回归**；本仓产品本轮**无回归**。

---

## §一 背景与选题

**上一轮（E95）留下的候选**：E95 交接卡 §六 候选 1【推荐 —— 回归轮】「L1 全量回归 + 差分判读成文」，并写明「条件② 推演 E95 = 4/5 ⇒ **E96 = 5/5 触发 L1 全量**（推演，未实测）」「这条若触发就是硬要求，不是可选项」。

用户指令为「需选方向时不反问，直接采用推荐方案」⇒ 未发问卷，直接按推荐候选推进。

本轮是**零代码改动回归轮**：不碰产品、不碰工具，只跑批 + 差分 + 判读成文 + 收官。

---

## §二 触发判定（探针铁证）

`node tools/l1-stage-count.cjs --stage=E96 --stage-ordinal=317 --json=C:/Temp/ecclaw-verify/e96/l1-stage-count-e96.json` ⇒ **EXIT 0**

| 项 | 实测值（盘上回读） |
| --- | --- |
| JSON 产物 | **3,474 B** / 150 行 / sha16 `3A4CD817AAB4DCFB` · `generated_at 2026-12-29T04:17:11.527Z` |
| 判定 | **TRIGGERED**（E95 那条推演**本轮实测坐实**） |
| 条件① 共享契约 | **未触发**（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` ⇒ `changed []` · `git_status ok`） |
| 条件② 累计阶段 | **已触发（5 / 5）**：已闭合 4 = E92 序 313（行 6482）/ E93 序 314（行 6494）/ E94 序 315（行 6507）/ E95 序 316（行 6527）· 在飞 1 = E96 序 317 |
| 上次 L1 | **E91** 序 312（122 套 **3969 / 0 / 5**） |
| 台账体检 | 阶段标题 **314** 条 · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（最大序 228）· 噪声最大序 **228** < 基线 312 ⇒ **confined** |
| 相邻 L1 间隔审计 | `gaps` 4 段：E31→E77 **45** · E77→E81 **3** · E81→E86 **4** · E86→E91 **4** |

另按家规跑了 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-96.json` ⇒ **EXIT 0**（JSON **14,396 B** / 823 行 / sha16 `CDD345EF4DDA2455` · 与 E95 同值）。

---

## §三 L1 全量实跑

`node tools/run-gui-suites.cjs --l1-stage=E96 --l1-stage-ordinal=317`（后台 · `ECCLAW_SANDBOX=1`）

| 项 | 实测值（盘上回读） |
| --- | --- |
| 跑批目录 | `C:/Temp/ecclaw-verify/runs/2026-12-29T04-18-24-818Z-54180/`（`started_at 04:18:24.818Z` → `finished_at 04:53:17.389Z` · 约 **34 分 53 秒**） |
| 总结果 | **ALL: 3968 PASS / 2 FAIL / 4 SKIP（1 个套件有红）** |
| 批次健康度 | ZERO **0** 个零断言套件 · 缺段 **0** · 豁免 **0** · SKIP_HEAVY **0** |
| `gui-summary.txt` | **5,343 B** / 126 行 / sha16 `8A743F3F6169379E` |
| `gui-run-scope.json` | **6,559 B** / 255 行 / sha16 `048741A4770BB348`（`selected 122` = `ran 122` · `targeted false` · `matchedCur true` · `picked []` · `only ""` ⇒ **全量**） |
| SKIP 明细 | phase89 **1** · phase95 **2** · phase96 **1**（合计 4） |
| 跑批器自动登记 | 「已追加 E96（序 317）· 122 套 · PASS 3968 / FAIL 2 / SKIP 4」⇒ `docs/relay/l1-full-runs.json` 现 **6 条**（1,924 B / 66 行 / sha16 `E7C2AE7609773EA5`） |

---

## §四 差分判读四栏（家规 E84 · 正式成文）

`node tools/regress-diff.cjs <E91>/gui-summary.txt <E96>/gui-summary.txt --logs=<E96 目录> --prev-logs=<E91 目录> --json=C:/Temp/ecclaw-verify/e96/diff-e91-e96.json` ⇒ **EXIT 0**

- JSON 产物 **56,798 B** / 1,892 行 / sha16 `7F0CFA65C2EF9A8E`；文本 **17,462 B** / 135 行 / sha16 `79B6ACCAFAC4F733`

| 栏 | 结论 |
| --- | --- |
| **新增** | **1 项** —— `phase196-ecommerce-videokb-ui-e2e.cjs`（上轮 57/0 → 本轮 55/2 · **+2 红点 / −2 PASS** · 归属档 **②′** 同名数不同 ⇒ 必须单跑复核） |
| **消失** | **0 项**（`lost 0` · `healed 0` · `missing 0` · `missingPlanned 0` · `missingOutside 0` · `newSuites 0`） |
| **计数变化** | **1 套** —— `phase96-e2e.cjs` PASS **59 → 60** / SKIP **2 → 1** |
| **红点归属** | 唯一红点属档 **②′**（与本轮无关族 + 同名数不同）⇒ **必须单跑复核**（见 §五） |

**PASS 与 SKIP 的此消彼长（读原始日志确认）**：`phase96-e2e.cjs` 在 E91 有两条 SKIP —— ①「CDP 打桩拦 payload（`window.ecclaw` 被 contextBridge 冻结：writable=false/configurable=false）· patched=frozen」②「发送有明确结果（内核在跑但 60s 内没回 —— 文案由纯函数断言兜底）· botBefore=0」；E96 只剩 ① ⇒ ② 由**条件跳过转为实际执行并 PASS** ⇒ **不是回归**（PASS 增 · SKIP 减 · FAIL 不变）。`phase196` 的 57/0 → 55/2 计入「新增」栏（已单跑复核，见 §五）。

**差分器其余桶全零**：`misc 0` · `sameNoise 0` · `prevUndercount 0` · `needsHuman 0` · `sameLogsDir false` · `leftoverLogs 0` · `logSummaryMismatch 0` · `logSources 122`。

---

## §五 单跑复核（红点归属 SOP 第 ② 步）

`node tools/run-gui-suites.cjs phase196` ⇒ **PASS 57 / FAIL 0 / SKIP 0 全绿**

| 项 | 实测值 |
| --- | --- |
| 单跑目录 | `C:/Temp/ecclaw-verify/runs/2026-12-29T04-54-42-990Z-52448/` |
| summary | 231 B / 5 行 / sha16 `ACACD4EE5102C5ED` |
| 批量里的两条红 | 「注入预览同时显示连接数量与命中数量两个数 · 尚未注入」+「注入预览显示「连接数量 ≠ 命中数量」提示 · 尚未注入」 |

**判定：跑批期抖动（非产品回归）**，判据三条：① 单跑同流程全绿；② 批量跑批里该流程的**前后步骤全部 PASS**（应用作用域成功 · `injectionScopes` 落盘 · 三个作用域开关全勾选）；③ 两条红读的都是 `ecvk-kb-inject-result` 的文本内容，落在「尚未注入」占位上 ⇒ 注入动作未在跑批窗口内回填。

**本轮未改产品、未改断言、未加断言**（家规「只改断言，不回退产品」在本轮不适用：本轮根本不需要改任何东西）。

---

## §六 改了什么（代码）

**零代码改动**：`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 ⇒ 无需 build。唯一被改动的仓内文件是**跑批器自动追加**的 `docs/relay/l1-full-runs.json`（新增 E96 条目，+10 行）。

---

## §七 验证与门禁基线（铁律 23）

| 门禁 | 本轮结果 | 上一轮（E95） | 增量 |
|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **985 / 0** | 985 / 0 | 0 |
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0 | 0 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 |
| `node tools/run-gui-suites-selftest.cjs` | **245 / 0** | 245 / 0 | 0 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / WARN 3 | 0 |
| `node tools/l1-stage-count-selftest.cjs` | **110 / 0** | 110 / 0 | 0 |
| `node tools/l1-record-run-selftest.cjs` | **56 / 0** | 56 / 0 | 0 |
| `node tools/regress-diff-selftest.cjs` | **198 / 0** | 198 / 0 | 0 |
| 宿主 MCP 工具数 | **27** | 27 | 0 |
| GUI 套件数 | **122** | 122 | 0 |
| e36 导出数 | **63** | 63 | 0 |

**L1 探针自测的一次红（已闭环）**：跑批刚结束时 `l1-stage-count-selftest` 一度 **exit=1**，红的唯一断言是 T10「登记表每条实跑的阶段序都存在于台账」—— 原因是**跑批器已把 E96（序 317）写进登记表，而 task.md 还没落第三百一十七阶段** ⇒ 登记表与台账暂时不自洽。补完台账后**复跑转绿 110 / 0**。这是**流程次序**问题（登记在前、台账在后），**不是产品缺陷**，本轮如实记录。

**基线登记**：本轮**零断言 / 零常量变更** ⇒ 八项门禁计数与 E95 基线**逐项恒等**，**无基线变更登记**；仅新增**一行 L1 实跑登记**（`l1-full-runs.json` 的 E96 条目）—— 按 E91 先例，**登记 ≠ 基线变更**。

---

## §八 诚实清单

### 已验证（本轮实跑 + 盘上回读）

1. **条件② 5/5 确实触发 L1 全量**（探针 EXIT 0 · 判定 TRIGGERED · E95 推演坐实）。
2. 122 套全量跑完：**3968 PASS / 2 FAIL / 4 SKIP**，批次健康度四项全 0（ZERO / 缺段 / 豁免 / SKIP_HEAVY）。
3. 差分四栏：**新增 1 · 消失 0 · 计数变化 1 套 · 红点归属 ②′**，其余桶全零。
4. 唯一红点 **单跑 57/0 全绿** ⇒ **跑批期抖动**，本仓产品**无回归**。
5. `phase96` 的 SKIP 2→1 已读两轮原始日志确认 = 条件断言转实际执行并 PASS ⇒ 非回归。
6. 八项门禁自测**逐项恒等**（985 / 102 / 99 / 245 / 1574+WARN3 / 110 / 56 / 198），全部 EXIT 0。
7. 跑批器自动登记 E96 条目落盘（`l1-full-runs.json` 现 6 条）。

### 推断（已标注，未实测）

1. 「phase196 抖动成因 = 注入动作未在跑批窗口内回填」—— 基于**单跑全绿 + 原始日志文本 + 同流程前后步骤全 PASS**三条证据推断，**未在跑批窗口内做定点复现**，故只写推断，不改产品、不改断言。

### 未验证 / 本轮明确没做

- 未跑 L0 受影响族单跑（零代码改动 ⇒ 无受影响族）。
- 未跑端到端视觉审计（本轮是回归轮，不是几何轮；E95 的 `--target-png` 本轮未使用）。
- 未跑真站套件 `phase3s` / `phase3q`（家规禁用）；未出包；未起接力链（`docs/relay.json` 不存在 ⇒ 无链在跑）。
- **显示模式仍未还原**（当前 2560×1600@60 / 原始 2560×1440@59）—— E93 副作用未闭环；本轮**未做任何显示模式切换尝试**（E93 已试尽的失败路径不再重试）。
- 未改 `AGENTS.md`（家规未改）；未改历史台账条目（只追加）。

---

## §九 入库回执

- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - docs(verify) 062d35a7b1b87127e9e43354fe7563aedb914aa0（1 文件：`docs/ecommerce-integration/ec-96-report.md`）
  - docs(verify) 72b7df466992f9e9b3ee26fe37b682f2ebc252f5（2 文件：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/relay/l1-full-runs.json`）
  - docs(ledger) dc7bf997e0be8b007624046a11bbedf22a091c8c（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e96-2026-12-29.md` 按家规**不入库**（gitignored）。

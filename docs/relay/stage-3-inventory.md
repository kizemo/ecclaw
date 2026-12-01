# Stage 3 · C14 实测对拍（真实 gui-summary + 日志目录）

> 链 `relay-chain-20261201-081602` · link `relay-03of04` · session `13b46265-46a3-4b86-bc7d-9c733d86128f`
> 目标：用 C13 留存的真实 summary 与真实日志目录，对拍 `tools/regress-diff.cjs` 改前/改后，
> 验证「条件 SKIP 不再误报」「漏计可自动校正或明确判为日志缺失」「日志来源逐套可见」，
> 并逐条复核红点归属判读与 `AGENTS.md`「回归分级」一致。
> 依据：`docs/plan-relay-next11.md` §Stage 3 · `docs/relay/stage-1-inventory.md`（裁定 A–F）·
> `docs/relay/stage-2-inventory.md`（实施记录，本阶段不改其实现）。
> ⚠ 本文件覆盖了 C13 的同名产物；C13 版已按仓内既有惯例归档为 `docs/relay/stage-3-c13-inventory.md`
> （与 stage 1 / stage 2 处理 C13 同名产物同惯例），旧内容另在 git `4eaf630`。

---

## 1. 本阶段写集与边界

| 项 | 内容 |
|---|---|
| 本阶段写集 | `docs/relay/stage-3-inventory.md`（本文件）· `docs/relay/stage-3-c13-inventory.md`（C13 归档副本）· 台账（经闸门）· 证据产物落 `C:/Temp/ecclaw-verify/c14-stage3/`（临时目录，不入库） |
| 产品码 | **零改动**（实测 `git diff --stat -- electron src resources tools/suites tools/run-gui-suites.cjs package.json` 输出为空） |
| 工具码 | **零改动**（`tools/regress-diff.cjs` 与 `tools/regress-diff-selftest.cjs` 保持 stage 2 交付状态，未提交） |
| git 写操作 | **零**（commit 是人工验收点；`git show` 为只读，用于取「改前」基线） |
| 全量 L1 | **不跑**（工具侧改动不触产品码 ⇒ stage 1 §9 `l1_baseline_impact: none`；已用上面的空 diff 复核） |
| 新增依赖 | **零** |

---

## 2. 对拍方法：「改前」基线怎么取

要拿「同一输入的改前输出」做逐项对比，就必须有一份**改前的工具**。做法：

```
git show HEAD:tools/regress-diff.cjs > C:/Temp/ecclaw-verify/c14-old-regress-diff.cjs
```

- `git show` 是**只读**命令，落在临时目录，**不做任何 git 写**（不 commit / 不 add / 不 stash / 不 checkout）。
- `HEAD`（`4eaf630`）是 C13 收官时的提交，其 `tools/regress-diff.cjs` 就是 C14 开工前的版本 ⇒ 它就是「改前」基线。
- 改前/改后**同一输入、同一参数、同一份 summary 与同一份日志目录**，只换可执行文件 ⇒ 输出差异全部归因于工具改动。
- 全部 12 组对拍的原始输出落 `C:/Temp/ecclaw-verify/c14-stage3/`（下表 `s*` 编号即文件名）。

---

## 3. 十二组实测（全部真实数据，无合成 summary）

| 编号 | 输入（prev → cur） | `--logs` | 工具 | 关注点 |
|---|---|---|---|---|
| s1-old / s1-new | run188 → run189 | `C:/Temp/ecclaw-verify`（根目录） | 改前 / 改后 | 头号误报（条件 SKIP） |
| s2-old / s2-new | run190 → C13 run191 | `c13-stage3-logs` | 改前 / 改后 | 红点归属 + 上轮漏计分档 |
| s2b-new | run190 → C13 run191 | `c13-stage3-logs` + `--prev-logs=run190-logs` | 改后 | 上轮基线校正 |
| s3-new | run190 → C13 run191 | `c13-stage3-difflogs`（镜像命名 `gui-<key>.cjs.log`） | 改后 | 第二形态候选 |
| s4-new | run190 → C13 run191 | **不存在的目录** | 改后 | 日志缺失面 |
| s5-new | run188 → run189 | `c13-stage3-logs` | 改后 | 交叉轮日志目录仍能命中 |
| s6-old / s6-new | run189 → run190 | `run190-logs`（**与 summary 同轮**） | 改前 / 改后 | 漏计自动校正（**同轮对齐**） |
| s7 | — | — | 自测 | `tools/regress-diff-selftest.cjs` |
| s8-new | run190 → C13 run191 + `--related=phase3r-e2e.cjs` | `c13-stage3-logs` | 改后 | ① 档（相关族） |
| s9-new | run190 → C13 run191 + `--json` | `c13-stage3-logs` | 改后 | JSON 向后兼容 + `logSources` |
| s10-old / s10-new | run187 → run187（**同一份真实摘要自比**） | `C:/Temp/ecclaw-verify` | 改前 / 改后 | ② 档（同名同数） |
| s11-new | run189 → run190 | **不存在的目录** | 改后 | 漏计 + 日志缺失双条件 |

> 数据来源与**同轮性**（实测 mtime）：`c13-stage3-logs/*` = 2026-11-30 23:52–23:55（C13 run191 那轮，与 `c13-stage3-logs/gui-summary.txt` 同轮）；
> `run190-logs/*` = 2026-11-30 20:25（run190 那轮，与 `gui-summary-run190.txt` 同轮）；
> `c13-stage3-difflogs/*` = 23:43（由 `C:/Temp/ecclaw-verify/c13-mirror-logs.cjs` 从 `c13-stage3-logs` 复制的**同内容镜像**，命名形态不同）；
> ⚠ `C:/Temp/ecclaw-verify/` **根目录**的 110 个 `gui-*.log` 是**跨轮混合**（见 §6 发现 F1）。

---

## 4. 三条验收逐条判定

### 4.1 验收① 条件 SKIP 不再被误报为「必须单跑复核」 —— ✅ 达成

同一输入（run188 → run189，`--logs=C:/Temp/ecclaw-verify`）：

**改前（s1-old）**

```
=== 新增红点 0 项（其中必须单跑复核 1 项）
=== 待单跑复核清单 1 项
  - phase96-e2e.cjs
=== PASS 减少但 FAIL 未增 1 项（条件断言 SKIP / 断言缺失，需看原始日志）
  - phase96-e2e.cjs: 60/0 → 59/0（FAIL 未增但 PASS 少 1 条，无 SKIP 记录 → 断言缺失/套件中途挂，必须单跑复核）
```

**改后（s1-new）**

```
=== 新增红点 0 项（其中必须单跑复核 0 项）
=== 待单跑复核清单 0 项
  （无）
=== PASS 减少但 FAIL 未增 1 项（条件断言 SKIP / 断言缺失 / 无法判定，需看原始日志）
  - phase96-e2e.cjs: 60/0 → 59/0（FAIL 未增但 PASS 少 1 条；SKIP=2（来源：摘要 SKIP 字段）→ 条件断言跳过，非回归）；PASS+SKIP 恒定（61）
```

- 摘要原文（实测）：run188 `phase96-e2e.cjs: PASS=60 FAIL=0 SKIP=1`；run189 `phase96-e2e.cjs: PASS=59 FAIL=0 SKIP=2`
  ⇒ `PASS+SKIP` 两轮都是 61 ⇒ **是条件断言多跳了一条，不是断言缺失**。
- 改前之所以误判：旧工具的 SKIP 只从**原始日志**数（`c14-old-regress-diff.cjs:151/157`），
  而它的日志路径是 `<prefix>-<summary键>.log`（`c14-old-regress-diff.cjs:117/146`），
  跑批器实际写的是 `gui-<base>.log` ⇒ **日志一个都没找到** ⇒ 「无 SKIP 记录」⇒ 误判「必须单跑复核」。
- 改后 SKIP 直接取自**摘要 SKIP 字段**（三态判定，裁定 C），该判定**不依赖日志是否读到** ⇒ 误报消除。
- 附带修正：改前那句 `=== 新增红点 0 项（其中必须单跑复核 1 项）` 本身就是自相矛盾的表头（0 项新增红点却要复核 1 项，
  那 1 项其实来自 lost 桶）；改后表头与清单一致。

### 4.2 验收② 计数口径漏计项能被日志自动校正（或明确判为「日志缺失」，不得含糊） —— ✅ 达成

**同轮对齐的实测（s6：run189 → run190，日志 = `run190-logs`，与 `gui-summary-run190.txt` 同轮）**

改前（s6-old）与改后（s6-new）逐项对比：

| 套件 | 改前 | 改后 |
|---|---|---|
| phase4v-e2e.cjs | 摘要记 PASS=0 FAIL=0，原始日志实为 17/0（行首计数）→ 按原始日志校正 | **同左，逐字一致** |
| 其余 7 套 | 「计数口径漏计，读原始日志确认」（**只有一句空话**，无独立分档） | 「日志可读但未找到计数行，需人工确认」+ 单列 `=== 需人工确认 7 项` 分档，**明确不进待单跑复核清单** |

```
=== 计数口径漏计 8 项（摘要 PASS=0 且 FAIL=0 → 有日志按日志校正，无日志单列日志缺失）
  - agent-guard-e2e.cjs: 摘要记 PASS=0 FAIL=0 → 日志可读但未找到计数行，需人工确认
  - phase4v-e2e.cjs: 摘要记 PASS=0 FAIL=0，原始日志实为 17/0（行首计数）→ 按原始日志校正
  ...
=== 需人工确认 7 项（无法判定 / 日志缺失 · 单跑复核清单不含本项）
=== 待单跑复核清单 0 项
```

**日志完全缺失时（s11：同轮摘要 + 不存在的日志目录）**

```
=== 计数口径漏计 8 项（… 有日志按日志校正，无日志单列日志缺失）
  - agent-guard-e2e.cjs: 摘要记 PASS=0 FAIL=0 → 日志缺失（未找到日志），需人工确认
  ...
=== 需人工确认 8 项（… 单跑复核清单不含本项）
```

⇒ 判定口径**不含糊**：有日志且数得出 ⇒ 校正并写明真实计数与来源；日志缺失 ⇒ 明确写「日志缺失（未找到日志）」；
日志在但数不出 ⇒ 明确写「日志可读但未找到计数行」。三种情况**都不进「必须单跑复核」清单**（只有 SKIP 已知为 0 的 lost 项才进）。

**上轮侧（s2b，run190 → C13 run191，`--prev-logs=run190-logs`）**

```
=== 上轮口径漏计（基线不可信）8 项（上轮摘要记 0/0，本轮有计数）
  - phase4v-e2e.cjs: 上轮摘要记 PASS=0 FAIL=0，上轮日志实为 17/0（行首计数 · …\run190-phase4v-e2e.cjs.log）→ 上轮口径漏计（基线不可信，已按上轮日志校正上轮基线）
=== 原始 PASS=3263 FAIL=8（上轮 PASS=3223 FAIL=0）      ← 上轮基线由 3206 校正为 3223
```

改前工具（s2-old）里这 8 个套件**从输出里彻底消失**（既不在新增红点、也不在任何分档）⇒ 静默漏账。
改后单列成桶，且只有拿到上轮日志才敢校正基线，否则标「上轮日志未取到 … 需人工确认」，**不猜**。

### 4.3 验收③ 每个套件的日志来源可见 —— ✅ 达成

`=== 日志来源 N 项` 分档逐套打印命中路径 / 命中方式 / 未找到候选清单。实测命中数：

| 运行 | 日志目录形态 | 命中 | 未找到 | 歧义 |
|---|---|---|---|---|
| s1-new | 跑批器约定 `gui-<base>.log`（根目录） | **107 / 107** | 0 | 0 |
| s2-new / s2b-new | 跑批器约定 `gui-<base>.log`（c13 目录） | **107 / 107** | 0 | 0 |
| s3-new | 镜像约定 `gui-<key>.cjs.log`（带 `.cjs`） | **107 / 107** | 0 | 0 |
| s4-new / s11-new | 不存在的目录 | 0 | **107 / 107（逐条列出候选全不命中）** | 0 |

示例：

```
=== 日志来源 107 项（前缀候选序：run189 → gui → run）
  - phase96-e2e.cjs: C:\Temp\ecclaw-verify\gui-phase96-e2e.log（命中方式：候选序）
=== 日志来源 107 项（前缀候选序：gui → run）
  - phase100-e2e.cjs: C:\Temp\ecclaw-verify\c13-stage3-logs\gui-phase100-e2e.log（命中方式：候选序）
```

⇒ 改前**完全没有这个面**（旧工具日志读不到就静默当「无 SKIP」）；改后不存在「静默没读到日志」的面。
`--json` 同步新增 `logSources[]`（s9 实测 107 项 / found=107）。

---

## 5. 红点归属逐条复核（对照 `AGENTS.md` §回归分级）

`AGENTS.md:18` 的三档：`① 本轮相关族 → 必须单跑复核` / `② 与上一轮同名同数 → 既有抖动，不必单跑` /
`②′ 同名但数不同 → 仍算新增红点，必须单跑复核` / `③ PASS=0 且 FAIL=0 → 漏计，读原始日志确认`。
第一百零三阶段的老 bug（「同名不同数」被误判成「同名同数 → 不必单跑」）**未复发**。

| 档 | 实测（真实数据） | 判读行 | 必须单跑复核 |
|---|---|---|---|
| ① 相关族 | s8-new：`--related=phase3r-e2e.cjs` | `① 本轮相关族 → 必须单跑复核` | 是 |
| ②′ 同名不同数 | s2-new / s2b-new / s8-new：poll-subscribe、whitelist | `②′ 与上一轮同名但【数不同】→ 仍算新增红点，必须单跑复核（旧版工具在此误判为「不必单跑」）` | 是 |
| ② 同名同数 | s10：run187 自比，phase95 `504/10 → 504/10` | `同名同数 → 既有噪声，不必单跑` | 否 |
| ③ 漏计 | s6-new / s11-new | `=== 计数口径漏计` + `=== 需人工确认` | 否 |

**改前/改后红点归属逐条一致性**（s2 同输入）：

| 套件 | 改前判读 | 改后判读 | 是否改变 |
|---|---|---|---|
| phase3r-e2e.cjs（31/0 → 30/1） | ②′ 必须单跑复核 | ②′ 必须单跑复核 | **否** |
| poll-subscribe-e2e.cjs（0/0 → 4/3） | ②′ 必须单跑复核 | ②′ 必须单跑复核 | **否** |
| whitelist-e2e.cjs（0/0 → 1/4） | ②′ 必须单跑复核 | ②′ 必须单跑复核 | **否** |
| 待单跑复核清单 | 3 项 | 3 项 | **否** |
| 其余 104 套 | 静默消失的 8 个漏计套件 | 单列「上轮口径漏计（基线不可信）」8 项 | **新增可见性（非红点变化）** |

---

## 6. 如实记录：本阶段新发现（3 条，全部只记录、不在本阶段动手）

**F1 · 根目录日志目录是「跨轮混合」的，用错目录会把别的轮的计数写成这轮的数（数据现实，非工具缺陷）**

实测 mtime：`C:/Temp/ecclaw-verify/gui-phase96-e2e.log` = 11-30 **20:40**（run190 轮）；
`gui-agent-guard-e2e.log` = **22:48**、`gui-whitelist-e2e.log` = **22:53**（C13 定向重跑轮）。
⇒ 用根目录当 `--logs` 时，s1 里 8 个「自动校正」值里有 **4 个与 C13 轮真值不符**：

| 套件 | s1 校正值（混合目录） | C13 轮真值 | 是否一致 |
|---|---|---|---|
| agent-guard-e2e | 7/0 | 7/0 | 一致 |
| agent-two-stage-e2e | 8/0 | 8/0 | 一致 |
| login-state-e2e | 2/0 | **4/0** | **不一致** |
| phase4v-e2e | 17/0 | 17/0 | 一致 |
| poll-subscribe-e2e | 5/2 | **4/3** | **不一致** |
| scope-e2e | 5/0 | **15/0** | **不一致** |
| two-stage-e2e | 2/0 | 2/0 | 一致 |
| whitelist-e2e | 1/4 | 1/4 | 一致 |

⇒ 差分器**不校验**日志与 summary 是否同轮（它只管按候选序找到文件并打印路径）。
stage 1 §8 与 stage 2 §8 都已警告过「勿用根目录 110 个混合轮次的 `gui-*.log`」，
**本阶段实测把这条警告量化了**。⇒ 登记为下一链候选：**差分器加同轮校验/提示**（比对日志 mtime 与 summary mtime，或在日志目录里发现多轮文件时显式提示）。

**F2 · 「漏计能不能被自动校正」取决于原始日志里有没有可数标记；同轮对齐的 8 个漏计套件里只有 1 个数得出**

同轮对齐实测（s6，`run190-logs` ↔ `gui-summary-run190.txt`）：8 个漏计套件里
**只有 `phase4v` 的日志带 `[*] PASS` 行首标记（17/0）能被数出**，
其余 7 个「日志可读但未找到计数行」⇒ 明确落「需人工确认」分档（**不糊、不进必须单跑复核清单**）。
这与已记录的「8 个套件在跑批 summary 里 PASS=0 FAIL=0，跑批器正则数不到它们 ⇒ 真失败会静默」是同一件事的两端。

**F3 · 漏计的根因在跑批器的计数口径，不在命名**

命名约定（C14 已修）解决的是「差分器读不到日志」；
但摘要里那 8 行 `PASS=0 FAIL=0` 是**跑批器自己没从日志数出断言**造成的。
差分器只能在日志里数得出时补偿 ⇒ 治标不治本。
⇒ 「**跑批器日志命名统一 + 计数口径统一**」必须进下一链（stage 1 §8 已把它登记为候选，本阶段补充证据）。

---

## 7. 残余风险 / 下一链候选（交 stage 4 汇总）

1. **差分器不校验日志与 summary 同轮**（F1）⇒ 差分器加同轮校验/提示。
2. **跑批器日志命名统一 + 计数口径统一**（F3）⇒ 从根上治那 8 个 0/0 套件（真失败会静默）。
3. **兜底扫描 `*<base>.log`** 在套件名很短时可能匹到别的套件的日志（命中路径会打印，人可判）；命中多个 ⇒ 判「歧义」不猜。
   本阶段 12 组实测**未触发歧义**（107/107 全部走候选序命中）。
4. **prev 侧基线校正依赖 `--prev-logs`**；不给就只有「基线不可信」的诚实标注（数据现实）。
5. 沿用 stage 1 §8 / stage 2 §9 的候选：phase3r 的 2000 上限口径 · whitelist 看门狗/票据终态诊断 ·
   poll-subscribe watch 过滤与排空 · C12 留项（`DetachedWindowControls` 收口 / 分离窗拖拽区 / 竖排标签栏族）。

---

## 8. 门禁与复跑（本阶段实测）

| 项 | 命令 | 结果 |
|---|---|---|
| 自测复跑 | `node tools/regress-diff-selftest.cjs` | **PASS 37 / FAIL 0**（11 组 T1–T11 全过） |
| 产品码零改动 | `git diff --stat -- electron src resources tools/suites tools/run-gui-suites.cjs package.json` | **输出为空** |
| 工具码未再动 | `git status --porcelain` | `tools/regress-diff.cjs`（改）+ `tools/regress-diff-selftest.cjs`（新增）**仍是 stage 2 交付时的未提交状态**，本阶段零改动 |
| CLI 向后兼容 | `--related` / `--prefix` / `--logs` / `--json` 老用法 | 全部正常；`--json` 老字段齐全（`suites,prevSuites,pass,fail,prevPass,prevFail,prefixes,prevPrefixes,prevLogsDir,added,mustRecheck,healed,lost,sameNoise,misc,prevUndercount,needsHuman,newSuites,missing`）+ 新增 `logSources` |
| 全量 L1 | 不跑 | 工具侧改动不触产品码（stage 1 §9 裁定 `l1_baseline_impact: none`，本阶段以空 diff 复核） |
| git 写操作 | 零 | 两个工具文件 + 本产物仍未提交，留人工验收点 |

---

## 9. 交给 Stage 4 的必做项

| 项 | 内容 |
|---|---|
| 收尾产物 | `docs/relay/stage-4-inventory.md`；更新 `README.md`（新阶段小节 + §8 当前状态）、`task.md`（新阶段） |
| 台账 | 经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`（**全部 4 个 stage 都 stage_done 之后才允许 done**） |
| handoff | 仓根 `handoff-ecclaw-c14-closeout-*.md` + `prompt-*.md`，**不入库** |
| git 写 | `tools/regress-diff.cjs`（改）+ `tools/regress-diff-selftest.cjs`（新增）+ 三个 relay 产物 + README/task —— **留给人工验收点** |
| 下一链候选清单 | 至少登记 §7 的 1/2 两条（本链实测新增证据）+ §7 其余各条 + C13 遗留 ②③④⑤ |

## 10. 本阶段结论

1. **三条验收全部达成**：① 条件 SKIP 误报消除（phase96 从「必须单跑复核」改为「条件断言跳过，非回归 · PASS+SKIP 恒定 61」）；
   ② 漏计项「有日志则校正 / 无计数则明确需人工确认 / 无日志则明确日志缺失」三态分明，且上轮漏计不再静默消失；
   ③ 日志来源逐套可见，实测 107/107 命中（三种命名形态均可），缺失时逐条列出候选。
2. **红点归属未变**：①②′③ 四档判读与 `AGENTS.md` 一致，改前改后逐条一致（3 个红点、同一档、同一复核清单）；
   第一百零三阶段的老 bug 未复发。唯一变化是**移出一条误报**（phase96），属于「读得更准」，**没有把红读没了，也没有新增红**。
3. **新发现 3 条已如实记录**（F1 混合轮日志目录 / F2 日志内可数标记才谈得上校正 / F3 漏计根因在跑批器计数口径），
   均已转成下一链候选，未在本阶段动手改任何代码。
4. 全程零 git 写、零产品码改动、零新增依赖、不跑全量 L1。

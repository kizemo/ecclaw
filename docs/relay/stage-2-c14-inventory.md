# Stage 2 · C14 实施（差分器命名解析与自测）

> 链 `relay-chain-20261201-081602` · link `relay-02of04` · session `7ec72c02-919e-4525-874e-57144f7e6ecf`
> 目标：让 `tools/regress-diff.cjs` 直接消费跑批器的 `gui-summary.txt` 与 `gui-<suite>.log`，
> 消除「条件 SKIP 被误报成断言缺失/必须单跑复核」与「计数口径漏计无法自动校正」。
> 依据：`docs/relay/stage-1-inventory.md` §4 裁定 A–F 与 §5 Stage 2 写集。
> ⚠ 本文件覆盖了 C13 的同名产物；C13 版已按仓内既有惯例归档为 `docs/relay/stage-2-c13-inventory.md`
> （与 stage 1 处理 C13 stage-1 产物同惯例），旧内容另在 git `4eaf630`。

---

## 1. 写集与边界

| 项 | 内容 |
|---|---|
| 本阶段写集 | `tools/regress-diff.cjs`（改）· `tools/regress-diff-selftest.cjs`（新增）· `docs/relay/stage-2-inventory.md`（本文件）· `docs/relay/stage-2-c13-inventory.md`（归档副本） |
| 产品码 / 套件 / 跑批器 | **零改动**（`electron/` `src/` `resources/` `tools/suites/` `tools/run-gui-suites.cjs` 一行未动） |
| 跑批器 `tools/run-gui-suites.cjs` | **未并**（按 stage 1 §8 登记为下一链候选「跑批器日志命名统一」） |
| 新增依赖 | **零**（只用 node 内置 `fs` / `path` / `child_process` / `os`） |
| git 写操作 | **零**（commit/push 是人工验收点；两个工具文件当前为未提交状态） |
| L1 全量回归 | **不跑**（工具侧改动不触产品码 ⇒ stage 1 §9「l1_baseline_impact: none」） |

---

## 2. 实施明细（逐条裁定落地）

### 2.1 裁定 A — 套件名归一 + 候选序（`tools/regress-diff.cjs`）

- 摘要键**逐字不动**（跨轮对拍仍靠键逐字相同配对）；另派生 `base = key.replace(/\.cjs$/,'')` 只用于文件名匹配。
- 前缀集合 `prefixes`（确定顺序）：`--prefix` 显式值优先；未给出时从 **cur 摘要文件名**推导 `/run\d+/`，
  取不到回落 `gui`（**不再回落 `run`**）；再追加 `gui`、`run` 保底，去重后保持顺序。
- 候选文件名序列 = 前缀 × 三形态，**先前缀后形态**，命中即用：
  1. `<p>-<base>.log`（跑批器当前约定）
  2. `<p>-<key>.log`（历史约定 `run190-<key>.cjs.log` / 镜像约定 `gui-<key>.cjs.log`）
  3. `<p>-<base>.cjs.log`（防御变体）
- 兜底：1~3 全不命中时扫 `*<base>.log`；**恰好一个**才用；**多个 ⇒ 判「日志歧义」并列出候选，绝不猜**。
- 上轮日志另用一套前缀 `prevPrefixes`（由 **prev 摘要文件名**推导 ⇒ `run190` 摘要配 `run190-*.log`）。

### 2.2 裁定 B — 日志来源可见

- 输出新增分档 `=== 日志来源 N 项（前缀候选序：…）`，**逐套**打印：
  `命中的绝对路径（命中方式：候选序 / 唯一后缀兜底）` / `日志来源：歧义（候选文件：… · 未猜测）` /
  `日志来源：未找到（候选全不命中：…）`。
- `--json` 新增 `logSources[]`：每套 `{name, path, found, via, candidates[], ambiguity}`。

### 2.3 裁定 C — SKIP 三态与 lost 分支重写

- `parseSummary` 现在读 `SKIP=z` 字段，并区分**字段缺席**（`skipKnown=false`）与 `SKIP=0`。
- SKIP 来源优先级：**摘要 `SKIP=` 字段 > 原始日志 SKIP 计数 > 未知**。
- lost 分支判定：
  - SKIP **已知 ≥1** ⇒「条件断言跳过，非回归」，`mustRecheck=false`；若 `cur.PASS+SKIP == prev.PASS+prev.SKIP`
    则额外标注「PASS+SKIP 恒定（N）」，不等则标注差额。
  - SKIP **已知为 0** ⇒「断言缺失/套件中途挂」，`mustRecheck=true`（唯一允许进必须单跑复核清单的条件）。
  - SKIP **未知** ⇒「无法判定（SKIP 口径未知 + 日志缺失）」，`mustRecheck=false`，单列「需人工确认」分档。
- 措辞纪律：判读行**不含「必须单跑复核」六字**（含否定式说法也不含 ⇒ 人类 grep 输出不会假命中）。

### 2.4 裁定 D — 漏计两桶

- **cur 侧**：`PASS=0 && FAIL=0` ⇒ 日志可读且数得出 ⇒「按原始日志校正」（写明真实计数与来源）；
  日志缺失 / 数不出 ⇒ 单列「日志缺失（未找到日志）」⇒ 归「需人工确认」，**措辞不含「必须单跑复核」**。
- **prev 侧**（新桶「上轮口径漏计（基线不可信）」）：prev 行 `PASS=0&&FAIL=0` 而 cur 行有计数时，
  该套件**不再静默消失**；给了 `--prev-logs` 才用上轮日志校正上轮基线，否则标注「上轮日志未取到 ⇒ 需人工确认」。
- `scanLog` 细分 `hasCounts`：区分「文件不在」与「文件在但数不出断言」——这两个旧版混为一谈。

### 2.5 裁定 E / F — 判据不动 + CLI 兼容

- 红点归属三档（`① 相关族 → 必须单跑复核` / `② 同名同数 → 既有噪声` / `②′ 同名不同数 → 新增红点`）**判据一字未改**，
  第一百零三阶段的老 bug 未复发（自测 T11 显式断言 `①` 与 `②′` 两条分支仍在）。
- CLI 语义不变：`--logs` / `--prefix` / `--related` / `--json` 老用法不报错、退出行为不变；
  **新增可选 `--prev-logs=<dir>`**（向后兼容，理由见 §6.3）。

### 2.6 新增分档一览（对旧输出的增量，不删任何既有分档）

`=== 上轮口径漏计（基线不可信）N 项` · `=== 需人工确认 N 项` · `=== 日志来源 N 项`

---

## 3. 自测结果（真实输出 · 11 组 T1–T11，37 条断言全过）

跑法：`node tools/regress-diff-selftest.cjs`（纯 node、零依赖、**不起 Electron、不连夹具**，
夹具落在 `C:/Temp/ecclaw-regress-selftest/<组>/`）。

```
=== 自测结果：PASS 37 / FAIL 0
=== 全部通过
```

| 组 | 场景 | 断言 | 结果 |
|---|---|---|---|
| T1 | 跑批器约定 `gui-<base>.log` | 3 | 全过（命中 `gui-demo-suite.log`，stdout 打印绝对路径） |
| T2 | 历史约定 `<prefix>-<key>.log`（含 `.cjs`） | 2 | 全过（`run190-demo-suite.cjs.log` 命中；前缀由 cur 摘要名推导为 `run190`） |
| T3 | 摘要键带 `.cjs` / 日志名不带 | 1 | 全过（命中 `gui-demo-suite.log`，**不是** `gui-demo-suite.cjs.log`） |
| T4 | 摘要键不带 `.cjs` | 1 | 全过 |
| T5 | 目录内多前缀并存 | 3 | 全过（命中 `gui-demo-suite.log`，不报错） |
| T6 | 日志缺失 | 4 | 全过（记「日志来源：未找到」；判读行不含「必须单跑复核」；落需人工确认；复核清单为空） |
| T7 | 条件 SKIP（摘要 `SKIP=2`）+ 日志缺失 | 5 | 全过（`mustRecheck=false`、判「非回归」、读到 `SKIP=2`、标注「PASS+SKIP 恒定」、不进复核清单） |
| T8 | 零 SKIP（摘要无字段 + 日志可读且 skip=0）+ PASS 掉 | 3 | 全过（判「断言缺失」、`mustRecheck=true`、进复核清单） |
| T9 | prev 侧 0/0、cur 侧有计数 | 7 | 全过（落「上轮口径漏计（基线不可信）」；不给 `--prev-logs` 时 `prevPass` 不被本轮日志污染；给了才按上轮日志校正） |
| T10 | 摘要无 `SKIP` 字段 + 日志不可读 | 4 | 全过（判「无法判定」、`mustRecheck=false`、落需人工确认、无「必须单跑复核」） |
| T11 | 旧用法回归（`--related`/`--prefix`/`--json`） | 5 | 全过（退出码 0；相关族仍必须单跑；`①`/`②′` 判据仍在；`--prefix=run190` 仍能读旧目录；老 JSON 字段齐全） |

> T6/T7/T10 是本链**核心误报点**：三组都断言「判读行不含『必须单跑复核』」+「不进必须单跑复核清单」，
> 且判「解析结果」与「是否误报」两件事同时判。

---

## 4. 实测烟测（真实 C13 产物，非合成数据）

### 4.1 头号误报已消除（stage 1 §3.2 复现 B 的同一份输入）

```
node tools/regress-diff.cjs C:/Temp/ecclaw-verify/gui-summary-run188.txt \
  C:/Temp/ecclaw-verify/gui-summary-run189.txt --logs=C:/Temp/ecclaw-verify
```

实测输出（节选自 `C:/Temp/ecclaw-verify/c14-stage2-lostcheck.txt`）：

```
=== 原始 PASS=3206 FAIL=0（上轮 PASS=3175 FAIL=0）
=== 新增红点 0 项（其中必须单跑复核 0 项）
=== 待单跑复核清单 0 项
=== PASS 减少但 FAIL 未增 1 项（条件断言 SKIP / 断言缺失 / 无法判定，需看原始日志）
  - phase96-e2e.cjs: 60/0 → 59/0（FAIL 未增但 PASS 少 1 条；SKIP=2（来源：摘要 SKIP 字段）→ 条件断言跳过，非回归）；PASS+SKIP 恒定（61）
=== 计数口径漏计 8 项（摘要 PASS=0 且 FAIL=0 → 有日志按日志校正，无日志单列日志缺失）
  - agent-guard-e2e.cjs: 摘要记 PASS=0 FAIL=0，原始日志实为 7/0（收尾行）→ 按原始日志校正
  - agent-two-stage-e2e.cjs: 摘要记 PASS=0 FAIL=0，原始日志实为 8/0（收尾行）→ 按原始日志校正
  - login-state-e2e.cjs: 摘要记 PASS=0 FAIL=0，原始日志实为 2/0（收尾行）→ 按原始日志校正
  - phase4v-e2e.cjs: 摘要记 PASS=0 FAIL=0，原始日志实为 17/0（收尾行）→ 按原始日志校正
  - poll-subscribe-e2e.cjs: 摘要记 PASS=0 FAIL=0，原始日志实为 5/2（收尾行）→ 按原始日志校正
  - scope-e2e.cjs: 摘要记 PASS=0 FAIL=0，原始日志实为 5/0（收尾行）→ 按原始日志校正
  - two-stage-e2e.cjs: 摘要记 PASS=0 FAIL=0，原始日志实为 2/0（收尾行）→ 按原始日志校正
  - whitelist-e2e.cjs: 摘要记 PASS=0 FAIL=0，原始日志实为 1/4（收尾行）→ 按原始日志校正
=== 日志来源 107 项（前缀候选序：run189 → gui → run）
  - phase96-e2e.cjs: C:\Temp\ecclaw-verify\gui-phase96-e2e.log（命中方式：候选序）
```

- **改前**（stage 1 §3.2 存档）：`phase96-e2e.cjs: 60/0 → 59/0（… 无 SKIP 记录 → 断言缺失/套件中途挂，必须单跑复核）`
  ⇒ 「必须单跑复核」清单被污染。
- **改后**：判「条件断言跳过，非回归」，SKIP 取自摘要字段，标注「PASS+SKIP 恒定（61）」，
  **必须单跑复核清单为空** ⇒ 误报消除。
- 8 项计数口径漏计**全部被日志自动校正**（旧版全停在「读原始日志确认」的空话上）。

### 4.2 C13 新基线对拍（run190 → C13 run191）

```
node tools/regress-diff.cjs C:/Temp/ecclaw-verify/gui-summary-run190.txt \
  C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt \
  --logs=C:/Temp/ecclaw-verify/c13-stage3-logs --prev-logs=C:/Temp/ecclaw-verify/run190-logs
```

```
=== 套件数 107（上轮 107）
=== 原始 PASS=3263 FAIL=8（上轮 PASS=3223 FAIL=0）
=== 新增红点 3 项（其中必须单跑复核 3 项）
  - phase3r-e2e.cjs: 上轮 31/0 → 本轮 30/1（+1 红点 / -1 PASS）
    判读：②′ 与上一轮同名但【数不同】→ 仍算新增红点，必须单跑复核（旧版工具在此误判为「不必单跑」）
  - poll-subscribe-e2e.cjs: 上轮 0/0 → 本轮 4/3（+3 红点 / +4 PASS）
  - whitelist-e2e.cjs: 上轮 0/0 → 本轮 1/4（+4 红点 / +1 PASS）
=== 待单跑复核清单 3 项
=== 上轮口径漏计（基线不可信）8 项（上轮摘要记 0/0，本轮有计数）
  - agent-guard-e2e.cjs: 上轮摘要记 PASS=0 FAIL=0，本轮 7/0 → 上轮口径漏计（基线不可信），上轮日志可读但无计数行，需人工确认
=== 日志来源 107 项（前缀候选序：gui → run）
  - phase96-e2e.cjs: C:\Temp\ecclaw-verify\c13-stage3-logs\gui-phase96-e2e.log（命中方式：候选序）
```

- **日志来源 107/107 全部命中并打印路径**（stage 1 §3.1 的「零命中」已消失）。
- 红点归属与 C13 结论一致（3 套红：phase3r / poll-subscribe / whitelist），**没有把红读没了，也没有新增红**。
- 上轮 8 个 0/0 套件**不再静默消失**，单列「上轮口径漏计（基线不可信）」；
  其中仅 `phase4v` 的上轮日志数得出计数（17/0）⇒ 上轮 PASS 基线由 3206 校正为 3223，其余 7 项标注需人工确认。

---

## 5. 门禁结果（实测）

| 项 | 命令 | 结果 |
|---|---|---|
| 类型检查 | `pnpm typecheck` | **通过**（`tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`，零错误） |
| 构建 | `pnpm build` | **通过**（electron-vite：preload `out/preload/index.js` 12.93 kB、renderer `out/renderer/index.html` 等均产出） |
| 自测 | `node tools/regress-diff-selftest.cjs` | **PASS 37 / FAIL 0** |
| MCP 工具数 | 产品码零改动（`electron/` `src/` `resources/` 一行未动） | **恒 27**（`ecclaw_host` 工具注册表未触碰；MCP 27 的断言散落在 `tools/suites/event-summary-e2e.cjs:119` 等 30+ 套件里，本阶段未改其任一断言） |
| 依赖 | `package.json` 未改 | **零新增依赖** |
| 明文密码页 / 会话持久化语义 | 未触碰 | `browserTabGroups` · `browserTabOrder` · `host-session.json` · `host-history.json` · `host-downloads.json` · `host-clear-data-prefs.json` 全部零改动 |
| L1 全量回归 | 不跑 | 工具侧改动不触产品码（stage 1 §9 已裁定 `l1_baseline_impact: none`） |

---

## 6. 实施中发现并已修正的自身缺陷（诚实记录）

1. **自测断言过宽**：初版断言「stdout 不得出现字符串『必须单跑复核』」被差分器既有的分档标题
   `=== 新增红点 N 项（其中必须单跑复核 N 项）` 命中 ⇒ 断言本身错，已改为「只看提到该套件的行」。
2. **否定式措辞自带假阳性（真缺陷，不是测试问题）**：工具原本写「不计入必须单跑复核清单」——
   这句**本身含「必须单跑复核」六字**，人类 grep 输出照样假命中 ⇒ 已改写为「单跑复核清单不含本项」。
3. **把本轮日志当成上轮日志（严重）**：初版 prev 侧桶直接拿 `--logs` 目录里的日志去校正上轮基线，
   并写成「上轮日志实为 X/Y」。但 `--logs` 是**本轮**日志目录（跑批器每轮覆盖同名文件），
   实测把本轮的数写成了上轮的数 ⇒ **已修正**：只有显式 `--prev-logs=<dir>` 才算上轮证据；
   未给时一律标注「上轮日志未取到 ⇒ 需人工确认」，不猜。
   ⇒ 为此新增可选 CLI 开关 `--prev-logs`（向后兼容；stage 1 裁定 F 只要求「CLI 向后兼容」，未禁止加可选参数；
   裁定 D 要求「prev 日志可读则一并校正上轮基线」，而本仓库的 prev 日志目录天然与 cur 日志目录不同，
   故必须有独立入口才能兑现该裁定）。

---

## 7. 本阶段结论

1. **裁定 A–F 全部落地**：命名候选序 + 三前缀、日志来源逐套可见、SKIP 三态、漏计两桶、红点三档判据未动、CLI 兼容。
2. **头号误报已在真实数据上消除**：`phase96-e2e.cjs` 从「必须单跑复核」改为「条件断言跳过，非回归」。
3. **计数口径漏计可自动校正**：8 项全部由日志校正出真实计数（旧版停在空话）。
4. **自测 37/37 通过**，`pnpm typecheck` 与 `pnpm build` 通过，零新增依赖，产品码零改动。
5. git 写操作留给人工验收点：两个工具文件与本产物**尚未提交**。

## 8. 交给 Stage 3 的必做对拍项（建议输入）

| 项 | 输入 |
|---|---|
| 改前 vs 改后逐项对比 | stage 1 存档 `c14-repro-rawlogs.txt`（漏计空话）/ `c14-repro-lost-falsealarm.txt`（条件 SKIP 误报）↔ 新跑的 `c14-stage2-smoke.txt`（run190↔run191）、`c14-stage2-lostcheck.txt`（run188↔run189） |
| ① 条件 SKIP 不再误报 | `gui-summary-run188.txt` ↔ `gui-summary-run189.txt` + `--logs=C:/Temp/ecclaw-verify` |
| ② 漏计可自动校正 | `gui-summary-run190.txt` ↔ `c13-stage3-logs/gui-summary.txt` + `--logs=.../c13-stage3-logs` |
| ③ 日志来源可见 | 同上，`=== 日志来源 107 项` |
| 红点归属复核 | `=== 新增红点 3 项` 与 AGENTS.md「回归分级」逐条对拍（`②′` 同名不同数 ⇒ 必须单跑复核） |
| ⚠ 勿用 | `C:/Temp/ecclaw-verify/gui-summary.txt`（仅 8 行，被 C13 定向重跑覆盖）· `C:/Temp/ecclaw-verify/` 根目录 110 个混合轮次的 `gui-*.log` |

## 9. 残余风险 / 下一链候选

- 兜底扫描 `*<base>.log` 在**套件名很短**时可能匹到别的套件的日志（命中时路径会打印出来，人可判）；
  命中多个 ⇒ 判「歧义」不猜。
- prev 侧基线校正**依赖 `--prev-logs`**；不给就只有「基线不可信」的诚实标注（数据现实，不是工具缺陷）。
- 跑批器日志命名统一（可选：同时产出一份别名）—— 本链未并，登记为下一链候选。
- 其余下一链候选沿用 stage 1 §8：phase3r 的 2000 上限口径 · whitelist 看门狗/票据终态诊断 ·
  poll-subscribe watch 过滤与排空 · C12 留项（`DetachedWindowControls` 收口 / 分离窗拖拽区 / 竖排标签栏族）。

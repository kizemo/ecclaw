# E81 报告：L1 全量实跑登记接进跑批器（E79 候选 3 落地）

## 一、背景与目标

- **承接**：E80 交接卡 `handoff-ecclaw-ecommerce-e80-2026-12-28.md` §三 **推荐候选 1** = E79 候选 3「登记工具接进跑批器」—— E80 卡的明确推荐。
- **家规依据**：`AGENTS.md` 行 15（L1 全量触发条件二选一）· 行 16（**判定入口** + **登记义务**）· 行 17（差分判读工具）· 行 21（不重复跑旧套件）· 行 25（跑批期只做只读工作，含文档收官）· 行 32–33（探针产物只写 `C:\Temp\ecclaw-verify\`）· 行 43（非技术简述）· 行 78（铁律 23 门禁计数基线登记）· 行 82（八步法 + 选题前必跑普查）· 行 84（必跑 `axe-census`）。
- **本轮目标**：
  1. 把 `tools/l1-record-run.cjs` 的**纯显式调用**登记，接进 `tools/run-gui-suites.cjs` 的跑批**收尾** ⇒ 跑完 L1 全量后**自动**往 `docs/relay/l1-full-runs.json` 追加一条，不再依赖人记得再手敲一次。
  2. 保持家规行 16 的登记义务不变，但把安全边界做死：**只追加不改历史条目** · **定向轮不登记** · **计数对不上就拒绝** · **登记失败只告警、不改变跑批退出码**。
  3. 补上「探针基线偏旧 ⇒ 阶段计数偏大 ⇒ 偏保守但浪费」这个流程缺口（E79 已定为「失效方向刻意选保守」，本轮从**人工纪律**升级为**机器保证**）。
- **选题口径**：用户本轮指令是「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」—— **未逐项点名候选** ⇒ 按 `AGENTS.md` 铁律 10（选题自选）取 E80 交接卡 §三 的**推荐项**，在 README §5.294 / task.md 第三百零二阶段的状态行 / handoff **三处标注「用户未显式勾选」**。
- **授权说明**：E80 交接卡把该候选标为「流程自动化方向」；本轮用户指令授权「自动采用推荐方案」，且该改动**只动 `tools/` 下的工具与自测**，**产品代码一字未动** ⇒ 无需出包、无需改契约。

## 二、开工第一步（用户指定）：L1 触发判定探针

`node tools/l1-stage-count.cjs --stage=E81 --stage-ordinal=302 --json=C:/Temp/ecclaw-verify/e81/l1-stage-count-e81.json` ⇒ **EXIT 0**（JSON 2,622 B · 2026-12-28 16:19:30，盘上回读）：

- 上次 L1 全量 = **E77** · 2026-12-28 · 阶段序 **298** · 122 套 **3969 / 0 / 5**。
- **条件① 未触发** —— 自 2026-12-28 起 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` **零改动**（`changed: []` · `commits: []`）。
- **条件② 未触发** —— 已闭合 **3**（E78 · 序 299 · E79 · 序 300 · E80 · 序 301）+ 在飞 **1**（E81 · 序 302）= **4 / 5**（阈值 5）。
- **判定：未触发**（`verdict: NOT_TRIGGERED`）⇒ 按家规行 15，**本阶段并非必须**跑 L1 全量。
- 台账体检：阶段标题 **299** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处；相邻 L1 间隔审计 = **45**（E31 序 252 → E77 序 298，中间 E32…E76）。

### 2.1 本轮**主动**跑一次 L1 全量（超出「未触发」的最低要求）

理由三条，**都不是**「为了凑门禁」：

1. **本轮交付物的唯一端到端实证缺口**：自动登记这件事，自测能证明「纯函数判得对」「包装层写得出」，但证明不了「跑批收尾真的会触发它、真的会写进真表」—— 这一环**只能靠一次真跑**。
2. **顺带闭合条件②**：E81 跑了全量 ⇒ 探针计数归零 ⇒ E82 不必急着跑，**省下一轮 25 分钟**。
3. **与 E80 交接卡的既有约束一致**：E80 卡已写明「E81 / E82 必须跑一次 L1 全量并登记」。

- 选题普查（家规行 84 必跑项）：`node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/e81/axe-census-128.json` ⇒ **EXIT 0**，**14,396 B · 2026-12-28 16:09:44**。

## 三、方案对比与裁决

| 候选 | 内容 | 裁决 |
|---|---|---|
| E80 候选 1 = **E79 候选 3**（**推荐**） | 登记工具接进跑批器 | **本轮采用** —— E80 卡 §三 的明确推荐；家规行 16 已把「每跑一次 L1 全量必须登记」写成**义务**，当前实现是**纯显式调用** ⇒ 漏登记的缺口在**流程**层，本轮把它补成**代码层保证** |
| E79 候选 4 | L1 差分器与探针合并口径 | 本轮不做 —— 依赖本轮的前提（跑批器拿到 summary 路径）已满足，但**合并两个工具**会动探针判定口径，风险面比「只加收尾接线」大；且本轮已通过自动登记拿到同样的 summary 路径 |
| E76 候选 3 | 跨几何端到端 | 本轮不做 —— 需改环境（真机 / 多分辨率），与本轮轴不同 |
| 候选：把登记直接写进探针 | 探针读到 summary 就登记 | 本轮不做 —— 探针是**只读判定**入口（家规行 16），让它写文件会破坏「判定与记账分离」，也让「先判定后登记」的可审计性下降 |

**方向判定：自动化是收紧，不是放松。** 改之前「跑完记得登记」靠人；改之后「跑完自动登记，且登记失败会打印告警」。漏登记的概率从「人会不会忘」变成「代码会不会坏」——后者可由本轮 26 条自测 + 1 次端到端实跑覆盖。

## 四、改动明细

### 4.1 工具（`tools/run-gui-suites.cjs` · **79,682 B** · 1817 行 · sha256 前 16 = `FAC6C9EC4AC8C431` · 纯 LF · `git diff --numstat` = **+240 / -0**）

E80 轮为 70,006 B / 1577 行 / `F896C31E735BDCF8`。本轮**只增不改**（`-0` ⇒ 既有逻辑逐字未动）：

- **顶部引入登记工具的纯函数**：`const { parseSummary, parseScope, validateRound, appendRun, writeAtomic } = require('./l1-record-run.cjs')`（第 50 行）—— **复用** E79 已验收的解析 / 校验 / 只追加 / 原子写实现，**不复制第二份逻辑**。
- **新增纯函数 `planL1AutoRecord(input)`**（第 884 行）→ 返回 `{ status, reasons, notes, run, next, message }`，`status` ∈ `missing-args` | `skipped` | `rejected` | `error` | `recorded`。判定口径：
  - `missing-args` —— `--l1-stage` / `--l1-stage-ordinal` 缺一 ⇒ 本轮不登记（**老用法零变化**）。
  - `skipped` —— 本轮**不是全量轮**（定向轮 `picked>0` / `only≠''`）或 **scope 未落盘** ⇒ 跳过并打印原因。
  - `rejected` —— `selected ≠ ran` 或 `ran ≠ 套件数` ⇒ 计数对不上，**拒绝登记**。
  - `error` —— `appendRun` 抛错（重复阶段 / 乱序 / 登记表不可写等）⇒ 报错但**不影响跑批**。
  - `recorded` —— 通过全部校验 ⇒ 产出 `run`（新条目）与 `next`（追加后的整表）。
- **新增有盘包装 `autoRecordL1Run(opts)`**（第 995 行）：读本轮 summary / scope → 调纯函数判定 → `writeAtomic` **原子写**。**任何异常都只告警、不崩**（第 1050 行明确「不影响本轮跑批结果」）；支持 `dryRun`（只校验不落盘）。
- **CLI 新增参数**：`--l1-stage=` · `--l1-stage-ordinal=` · `--l1-registry=`（默认 `<repo>/docs/relay/l1-full-runs.json`）· `--l1-date=` · `--l1-dry-run`。**不带这些参数 ⇒ 老用法行为一字不变、不登记**。
- **接线点**（第 1738 行）：位于 `const scopeWrite = writeRunScope(...)` **之后**、**按 bad 判定退出的那行之前**，打印 `L1 登记：…` 一行。**退出码仍只由 `bad` 决定** —— 登记成功与否**不改变**跑批结果。
- **导出**（第 1789–1791 行）：`module.exports` 增 `planL1AutoRecord` / `autoRecordL1Run`，供自测与离线复核直接调用。
- **文件头注释**（第 9–14 行）：补新用法示例与「只追加、不改历史条目」口径。

### 4.2 自测（`tools/run-gui-suites-selftest.cjs` · **77,977 B** · 1425 行 · sha256 前 16 = `3FC68EB17CD69D45` · 纯 LF · `git diff --numstat` = **+208 / -0**）

E80 轮为 68,260 B / 1217 行 / `C9A1D249724FB77D`。**并入既有文件**（未另起套件文件，守家规行 21），新增 **T22 组 26 条断言**：

- **全部用自造夹具**：summary / scope / 临时登记表一律落 `C:/Temp/ecclaw-runner-selftest`，**不碰真表**（`docs/relay/l1-full-runs.json` 零污染）。
- 覆盖：`planL1AutoRecord` 五种 `status` 各自成立 · 定向轮 skipped · scope 缺失 skipped · 计数不一致 rejected · 重复登记 error · `autoRecordL1Run` 真写盘后**历史条目逐字不变**（只追加）· `dryRun` 不落盘 · 异常不崩 · CLI 端到端。
- 跑批器自测 219 → **245 / 0**（+26）。

### 4.3 台账收官（5 份）

`docs/ecommerce-integration/ec-81-report.md`（本文件）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md` 增 §四十二 · `docs/relay/c46-gate-baseline.md` 增 §一百零三 · `README.md` 增 §5.294 + 索引行改截至 §5.294 · `task.md` 增第三百零二阶段（含状态行与选题标注）。

- **零产品代码改动**（`src/**` / `electron/**` / `resources/**` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** 恒等 · GUI 套件数 **122** 恒等。

## 五、自测（已跑，全部串行，`NODE_PATH=F:/soft/00selfmade/ecclaw/node_modules`）

| 自测 | 本轮 | E80 基线 | EXIT |
|---|---|---|---|
| `tools/e36-visual-audit-selftest.cjs` | **985 / 0** | 985 / 0 | 0 |
| `tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 |
| `tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 |
| `tools/run-gui-suites-selftest.cjs` | **245 / 0** | 219 / 0 | 0 |
| `tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0 |
| `tools/l1-stage-count-selftest.cjs` | 80 / 0 | 80 / 0 | 0 |
| `tools/l1-record-run-selftest.cjs` | 46 / 0 | 46 / 0 | 0 |

- **gui 219 → 245（+26）**：即 T22 新组 26 条断言。其余六项与 E80 基线**逐项恒等** ⇒ 按**铁律 23** 只登记 gui 自测这一项的基线变更。
- 3 条 WARN 仍是**已登记**的 prompts 重组长度差（`image-fact-identification` 575 vs 568 · `image-style-refresh-qc` 1244 vs 1237 · `ecommerce-video-director` 786 vs 790），非本轮新增。

### 5.1 离线复核（`C:\Temp\ecclaw-verify\e81\verify81.cjs` ⇒ **20 / 0 全绿**）

用 **E77 真 summary**（122 套 3969/0/5）+ **真 scope** 回放到**临时登记表** `C:\Temp\ecclaw-verify\e81\l1-registry-offline-replay.json`：

1. 回放计数与 E77 已登记条目**逐字相等**（独立复算，非引用）· 2. 真表 `docs/relay/l1-full-runs.json` sha256 **前后未变**（**零污染**）· 3. 定向轮改 `picked` ⇒ **skipped** · 4. 同阶段重复登记 ⇒ **error**（拒绝，不产生第二条）· 5. 其余 16 条覆盖五种 `status` 的判定分支与「只追加」约束。

### 5.2 端到端实跑：L1 全量 + **自动登记**

`node tools/run-gui-suites.cjs --l1-stage=E81 --l1-stage-ordinal=302 --l1-date=2026-12-28` ⇒ **EXIT 0**（后台实跑，日志 `C:\Temp\ecclaw-verify\e81\l1-full-run-e81.txt`）：

- 套件总数 **122** 套 · PASS **3970** · FAIL **0** · SKIP **4** · 有红套数 **0**。
- 跑批收尾打印：`L1 登记：已追加 E81（序 302）· 122 套 · PASS 3970 / FAIL 0 / SKIP 4`
- 登记表 `docs/relay/l1-full-runs.json` **追加**一条：stage **E81** · stage_ordinal **302** · date **2026-12-28** · summary `C:/Temp/ecclaw-verify/runs/2026-12-28T08-22-16-511Z-132408/gui-summary.txt`；**E31 / E77 两条历史条目逐字未变**（只追加）。
- 与 E77 轮（3969 / 0 / 5）相比：PASS 差 **+1**、SKIP **5 → 4** ⇒ **PASS + SKIP 恒为 3974** ⇒ **无新增断言、无新增红点**；差异来自一条此前被 SKIP 的断言本轮通过。
- **跑后复探针**（E82 / 序 303）：`node tools/l1-stage-count.cjs --stage=E82 --stage-ordinal=303 --json=C:/Temp/ecclaw-verify/e82/l1-stage-count-e82.json` ⇒ **EXIT 0**（JSON 2,447 B · 2026-12-28 08:59:38Z）：上次 L1 已切到 **E81 · 序 302 · 122 套 3970/0/4**；条件① 未触发（`changed: []`）；条件② 由 **4/5 归零到 1/5**（已闭合 0 + 在飞 1 = E82）⇒ 判定 **NOT_TRIGGERED** ⇒ E82 不必跑全量。

## 六、诚实清单

1. **本轮改了自动登记的代码路径，但没改登记规则**：`AGENTS.md` 行 16 的**触发条件本身、阈值 5、判定口径一字未改**；家规行 16 的「登记义务」从「靠人记得手敲」变成「跑批自动追加」，**义务没有被削弱**。
2. **登记失败不改变跑批退出码** —— 这是刻意设计：跑批是回归判定，登记是记账，**记账坏了不能把回归结论带崩**；失败时打印 `L1 登记：失败（…）` 告警。
3. **只有全量轮登记** —— 定向轮（`picked>0` / `only≠''`）与 scope 缺失一律 skipped，**不会把局部跑批混进全量登记表**。
4. **本轮确实跑了 L1 全量**，但按探针判定它**并非必须**（条件② 4/5 未触发）⇒ 这是**主动加做**，不是「触发了才跑」。台账里如实这么写。
5. **未跑真站套件** `phase3s` / `phase3q`（铁律 3，会操作真实淘宝 / 生意参谋登录态）。
6. **未出包**：零产品代码改动 ⇒ 不需要 `npx electron-vite build` / `pnpm dist`；`release\dist` 仍是 2026-12-25 的 E26 产物。
7. **未起接力链**：用户本轮未下达「启动接力链 / 继续接力 / 自动推进」指令，按 `AGENTS.md` 行 108 不得由本会话代起。
8. **运行期产物**全部落 `C:\Temp\ecclaw-verify\`；未读别的项目交接卡，结论只写本仓库 `docs/` / `task.md` / `README.md` / 仓库根 handoff。
9. **入库状态**：已按**用户逐文件点名授权**入库并 push —— 3 个 commit（feat(verify) `a9e01e1` · docs(ledger) `670ddc5` · docs(ledger) 回填本回执），**未 amend**；详见 §八。

## 七、本轮踩到的坑

1. **自测组号 T21 已被占用** —— 既有的「回收进程树 taskkill 噪音组」用 `const g = 'T21'` ⇒ 本轮改用 **T22**。教训：枚举已用组号要**同时扫** `check('T\d+'` 与 `const g = 'T\d+'` 两种写法，只扫一种会漏。
2. **源码级断言被自己注释里的字面量抢先命中** —— 注释里写了 `process.exit(bad ? 1 : 0)` ⇒ `indexOf` 先命中注释（exit=60263 < auto=60322）⇒ 改为 `indexOf('process.exit(bad ? 1 : 0)', iAuto)`，并把注释措辞改成「按 bad 判定退出的那行」。教训：**源码断言必须带起点偏移**，否则注释里的同名串会抢戏。
3. **PowerShell 里 `($out | Select-String ...).` 多了个句点** 会报「引用运算符后缺少属性名称」 ⇒ 写成 `($out | Select-String ...)`（本轮踩了两次）。
4. **`require` 相对路径只在仓内 `tools/` 下成立** —— 离线复核器要 `require('./l1-record-run.cjs')` ⇒ 基线副本必须放仓内 `tools/` 下，用完 `fs.rmSync` 清理（家规：`Remove-Item` 被拒）。
5. **README 的 `## 6. 技能与文件库` 在仓内出现 5 次** ⇒ 不可用「字符串唯一」当锚点，改**行级定位**（先找 `## 5.29x …` 标题行，再按 offset 取目标行）。
6. **台账文件全是纯 LF 且无 BOM**（README / task.md / c46 / usage 四份实测 CR=0、BOM=False）⇒ 回填脚本**不能**用 `Add-Content`（会写入 CRLF），必须走 UTF-8 无 BOM + 显式 LF。

## 八、入库文件清单（8 个 + 1 个不入库）

| # | 文件 | 动作 | 入库 |
|---|---|---|---|
| 1 | `tools/run-gui-suites.cjs` | 改：新增 `planL1AutoRecord` 纯函数 + `autoRecordL1Run` 有盘包装 + 收尾接线 + 5 个 CLI 参数 + 导出 + 头部注释（+240/-0） | 已入库（`a9e01e1`） |
| 2 | `tools/run-gui-suites-selftest.cjs` | 改：新增 T22 组 26 条断言（219 → 245）（+208/-0） | 已入库（`a9e01e1`） |
| 3 | `docs/ecommerce-integration/ec-81-report.md` | 新增（本文件） | 已入库（`a9e01e1`） |
| 4 | `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改：新增 §四十二 | 已入库（`a9e01e1`） |
| 5 | `docs/relay/c46-gate-baseline.md` | 改：新增 §一百零三 | 已入库（`670ddc5`） |
| 6 | `README.md` | 改：§5.294 + 索引行 | 已入库（`670ddc5`） |
| 7 | `task.md` | 改：第三百零二阶段（含状态行与选题标注） | 已入库（`670ddc5`） |
| 8 | `docs/relay/l1-full-runs.json` | 改：L1 全量实跑后**追加**一条 E81 / 序 302 | 已入库（`a9e01e1`） |
| — | `handoff-ecclaw-ecommerce-e81-2026-12-28.md` | 新增（仓库根） | **不入库**（`.gitignore` 已含 `handoff-*.md`） |

## 八·五、入库回执（2026-12-28）

- **授权**：用户经逐文件点名授权「这 8 个文件入库并推送」⇒ 按家规**禁 `git add -A` / `git add .`**，只逐文件 `git add --`。
- **提交序列**（**不 amend**）：
  1. `a9e01e1` feat(verify) —— 5 文件：`tools/run-gui-suites.cjs` · `tools/run-gui-suites-selftest.cjs` · `docs/relay/l1-full-runs.json` · `docs/ecommerce-integration/ec-81-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（+620 / -0）
  2. `670ddc5` docs(ledger) —— 3 文件：`docs/relay/c46-gate-baseline.md` · `README.md` · `task.md`（+40 / -1）
  3. docs(ledger) 回填本回执 —— 5 文件：`README.md` · `task.md` · `docs/relay/c46-gate-baseline.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md` · `docs/ecommerce-integration/ec-81-report.md`
- **不入库**：`handoff-ecclaw-ecommerce-e81-2026-12-28.md`（仓库根，`.gitignore` 已含 `handoff-*.md`）。
- **推送**：`a9e01e1` 与 `670ddc5` 已推送至 `origin/main`（实测 `rev-list --left-right --count origin/main...HEAD` = `0 0`）；本回执 commit 落盘后立即再次推送。
## 九、证据路径

- 判定输出：`C:\Temp\ecclaw-verify\e81\l1-stage-count-e81.json`（2,622 B · 2026-12-28 16:19:30）· `l1-stage-count-e81.txt`（1,156 B）
- 选题普查：`C:\Temp\ecclaw-verify\e81\axe-census-128.json`（14,396 B · 2026-12-28 16:09:44）
- 自测输出：`C:\Temp\ecclaw-verify\e81\selftest-e36.txt`（**985 / 0**）· `selftest-e35.txt`（102/0）· `selftest-out-consistency.txt`（99/0）· `gui-selftest-e81.txt`（**245 / 0**）· `selftest-ecommerce.txt`（1574/0 WARN 3）· `selftest-l1-stage-count.txt`（80/0）· `selftest-l1-record-run.txt`（46/0）
- 离线复核：`C:\Temp\ecclaw-verify\e81\verify81.cjs`（6,263 B）· `verify81-out.txt`（**20 / 0**）· 回放登记表 `l1-registry-offline-replay.json`（1,145 B）
- L1 全量实跑：日志 `C:\Temp\ecclaw-verify\e81\l1-full-run-e81.txt` · summary `C:/Temp/ecclaw-verify/runs/2026-12-28T08-22-16-511Z-132408/gui-summary.txt`
- 台账落点：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §四十二 · `docs/relay/c46-gate-baseline.md` §一百零三 · `README.md` §5.294 · `task.md` 第三百零二阶段

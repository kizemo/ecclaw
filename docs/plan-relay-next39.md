# 计划（待起链 · C43）· 仓外夹具漂移治理与 ENV_MISS 豁免清零（C42 链交人工未结项 R-23）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。
> 编制时点：2026-12-08（激活会话，**未起链**；本轮只出计划文，链由人按 §4 启动）。

## 目标确认（B33）

- **本链来源（非新选题）**：C42 链（`relay-chain-20261208-171434`）四环全 done，人工收尾后
  `docs/relay/stage-4-inventory.md` §7「交人工项」列出的未结项之一 = **R-23 仓外夹具漂移**（**机械派生，非推断**）。
- **起链指令**：用户在 ecclaw 项目会话内下达「如起 C43 链，从三个未结项选题……新写 `docs/plan-relay-next39.md` 后按家规起链」
  ⇒ 满足 `CLAUDE.md` §A.1 的激活触发条件（**本轮明确不起链**，计划文先行）。
- **三候选的取舍（代裁决 · 常驻授权 `feedback_delegate_decisions`）**：
  | 候选 | 实测现状 | 裁定 |
  |---|---|---|
  | **R-23 仓外夹具漂移** | **10 套被 ENV_MISS 豁免**（phase57/58/60/61/62/63/64/65/66/67）⇒ 全量 L1 基线 3268 里有 ~100 条产品断言**根本没跑**；4 个仓外文件已从磁盘消失 | **✅ 选它**（本链目标） |
  | R-01 UI-ready fail-closed 未故障注入 | `tools/suites/phase100-e2e.cjs:79-88` 已有就绪门与 fail-closed 分支，**产品码零改动**；未验证 | ⏸ 交人工/下链候选（下一轮） |
  | AGENTS.md:63 三表→四表口径滞后 | 跑批器已四表（`tools/run-gui-suites.cjs` 的 `SELF`/`ISOLATED`/`FIXTURE_INSTANCES`/`REAL`），AGENTS.md:21 与 :63 与跑批器头注释仍写「三表」；`run-gui-suites-selftest.cjs:251` 标签也写「三张表」 | ⏸ 交人工（**AGENTS.md 是家规源，链环无权改**；一行补丁文本见 §7，30 秒可落） |

  **裁定理由**：R-23 是三者中唯一能**恢复真实覆盖**的（当前「全绿基线」里 10 套是空跑，属覆盖空洞）；
  R-01 验证的是测试自身、AGENTS.md 是文档同步 —— 二者量级都不足以单起一链，且都不宜由无人链改家规源。

- **目标明确性判定（按 B33「目标明确 ⇒ 直接进第 2 步」）**：
  - 验收判据**可验证**：全量 L1 复跑后 `FAIL=0` 且 **ENV_MISS 豁免 10 套 → 0 套**（残余豁免逐条登记），
    10 套 PASS 计数显著回升 ⇒ 新基线落盘（逐套计数 + sha256）。
  - 范围**单解**：只治理「仓外文件已消失导致套件空跑」这一族；仓外**仍在盘**的文件一律不动（见 §3 红线）。
  - 输入**齐备**：C42 已给出逐套计数与豁免清单；本轮激活会话**实测复核**了 14 条仓外路径的存在性（§1）。
  ⇒ 目标明确，起链时**不再发起确认轮**。
- **未结项继承**：AGENTS.md:63 与 R-01 **不因为本链开跑而消失**，在本链 §7 交人工清单里继续登记。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行；句内不出现 ASCII 分号）**：
  > C43 = 仓外夹具漂移治理与 ENV_MISS 豁免清零（C42 链交人工未结项 R-23）：① 环 1 取证，零产品码改动，逐套清点 tools/suites 下全部引用仓外绝对路径的套件（实测 phase57/58/60/61/62/63/64/65/66/67 共 10 套被 ENV_MISS 豁免，缺失文件为 F:/soft/v0.4-话术质检报告-2026-07-06.docx、F:/soft/v0.5-小新-销售话术诊断-2026-07-06.docx、F:/soft/02office/rime/weasel/deps/boost_1_84_0/libs/spirit/doc/x3/cppnow_2013/Inside Spirit X3.pptx、F:/soft/01design/ckeditor5-48.4.0/packages/ckeditor5-paste-from-office/docs/assets/CKEditor5.PFO.Sample.Recognition_of_Achievement.docx，全盘深度 3 搜索零副本即原始真实档已不可复现），逐套逐断言裁定处置方式（合成等价夹具入仓 tools/fixtures/ 并改断言 vs 保留仓外仍在盘的真实档并登记），产出 docs/relay/stage-1-inventory.md；② 环 2 实施，在 tools/fixtures/ 下新增合成等价夹具（生成脚本入仓，命名与注释必须标明 synthetic 不得冒充真实档）与生成器，把 10 套套件的缺失文件引用改为仓内 FIXTURES 根（tools/lib/suite-paths.cjs），把绑定已不可复现真实档的内容型断言改为绑定等价合成夹具的等价断言且不得放宽断言语义（只允许等价替换与新增，不允许删除或放宽既有断言），断言标签里的「真实档」字样必须同步改为「合成档」以免后人误读覆盖度，仓外仍在盘的外部真实文档一律不得入仓（业务与客户资料不外泄），产出 docs/relay/stage-2-inventory.md；③ 环 3 全量 L1 复跑与新基线落盘，独占跑批锁、禁止并发跑批、跑批窗口内不改应用数据，复跑后要求 FAIL=0 且 ENV_MISS 豁免由 10 套降到 0 套（残余豁免须逐条如实登记原因，不得隐去），10 套的 PASS 计数显著回升并给出与基线 aa6c0043 的逐套差分表，把新基线落盘为 docs/relay/l1-baseline-c43.md（逐套计数与 sha256 与 run 目录路径），若仍达不到则按 AGENTS.md 归属四档如实登记并写 blocked，不得伪造全绿基线；④ 环 4 门禁全绿与收尾交接（capture .ps1 至少 215/0、.cjs 至少 231/0、fixture-guard 52/0、GUI 自测至少 162/0、regress-diff 185/0、chain-guard 46/46、wiring-check 12、pnpm typecheck 与 build RC0、MCP 27、跑批后 9223 无残留监听、台账两笔 patch 加放锁、交人工 commit 与 push 与活台账 move、README 目录行 185 改 186 与第 5.191 节与第 8 节、task.md 第一百八十六阶段，含 R-23 治理与剩余两项未结项 AGENTS.md:63 四表口径滞后与 R-01 UI-ready fail-closed 分支未故障注入验证的交人工口径）；⑤ 贯穿全链硬约束：不改 electron/ 与 src/ 与 resources/ 与 docs/relay 下 ps1、不改 AGENTS.md 与 CLAUDE.md 与 docs/relay/relay-runtime.json、不改画布与 MCP 工具面与 preload、零新增依赖、禁 git add -A 与 git add .、链环不做 git 写、5 个链前遗留 untracked 不提交也不删、不改用户真实 profile 数据、只读探针与临时产物只落 C:/Temp/ecclaw-verify、禁止删除任何既有文件与夹具。

## 1. 基线（2026-12-08 激活会话实测复核，非推断）

| 项 | 实测值 |
|---|---|
| 仓库 / 分支 / HEAD | `F:\soft\00selfmade\ecclaw` · `main` · `096e6ca`（C42 已 commit **且已 push**，`HEAD==origin/main`） |
| 活台账 | `docs/relay.json` **不存在**（C42 已 move 归档为 `docs/relay/ledger-moved-2026-12-08-phase185c42chain.json`）⇒ 可 bootstrap |
| 链锁 | `relay-lock.ps1 -Action status` ⇒ `LOCK_FREE`（本会话实测） |
| 工作树 | 仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）——不提交也不删 |
| **L1 绿基线（C42 新基线）** | `docs/relay/l1-baseline-2026-12-08.md` = **110 套 / PASS=3268 / FAIL=0 / SKIP=4** · summary sha256 `aa6c0043…08d3` · run `C:/Temp/ecclaw-verify/runs/2026-12-08T11-10-46-207Z-454592` |
| **ENV_MISS 豁免 10 套** | phase57(1) · phase58(5) · phase60(14) · phase61(12) · phase62(13) · phase63(9) · phase64(1) · phase65(1) · phase66(1) · phase67(8) —— **PASS 数全是「空跑数」，产品断言没执行** |
| 豁免根因（**本会话逐条 Test-Path 实测**） | **缺失 4 个文件**：`F:/soft/v0.4-话术质检报告-2026-07-06.docx`（**False**）· `F:/soft/v0.5-小新-销售话术诊断-2026-07-06.docx`（**False**）· `F:/soft/02office/rime/weasel/deps/boost_1_84_0/libs/spirit/doc/x3/cppnow_2013/Inside Spirit X3.pptx`（**False**，父目录 `boost_1_84_0` 已不在）· `F:/soft/01design/ckeditor5-48.4.0/packages/ckeditor5-paste-from-office/docs/assets/CKEditor5.PFO.Sample.Recognition_of_Achievement.docx`（**False**，父目录 `ckeditor5-48.4.0` 已不在） |
| 副本检索 | `F:/soft` 深度 3 递归按 `*话术质检报告*` / `*销售话术诊断*` / `Inside Spirit X3*` / `Recognition_of_Achievement*` 搜索 ⇒ **零命中** ⇒ **原始真实档不可复现** |
| 仓外**仍在盘**的引用（本链不动） | `F:/soft/09hardware/…/易网络产品升级教程.docx`（True）· `F:/soft/13TV/工具/小米电视精简包/1.教程.docx`（True）· `F:/soft/手表/T8PRO 中文规格书.xlsx`（True）· `F:/soft/手表/Ma31(M-Rex4)Specs.xlsx`（True）· `F:/soft/Ma31(M-Rex4)规格表-中文版.xlsx`（True）· `F:/soft/00selfmade/skill-ecommercial/.work/红绿灯报表.xlsx`（True）· `F:/soft/00selfmade/cpp-handbook/knowlege/05-modern-cpp-course/modern-cpp.pdf`（True）· `F:/soft/00selfmade/cpp-handbook/knowlege/12-iso-draft/papers/n4567.pdf`（True）· `F:/soft/00selfmade/cpp-handbook/knowlege/11-real-time-cpp/examples/chapter10_08a/src/mcal/avr/memboard.docx`（True）· phase62 的 templates 目录（True） |
| 内容型断言（改写难点的实证） | `phase57-e2e.cjs:84` 断言逐字等于 `**好雅乐医疗器械专营店** [蓝字·字号18pt] [段落格式: 居中]`；`:93` 断言 `[表格列宽] 5.08cm · 5.08cm · 5.08cm`；`phase67-e2e.cjs:130` 断言「垂直居中 12 格」且 `:132` 断言正文含 `Recognition of Achievement`；`phase67-e2e.cjs:155` 断言「字号 57 条」⇒ **均绑定已消失的真实档，无法靠换文件满足** |
| 现有夹具基线 | `tools/fixtures/` 已有 200+ 只读夹具（含 `phase56/ctrl56.docx` · `phase56/para.docx` · `phase4w/master.pptx` 等合成档）与生成器范式（`make-phase4m-fixtures.cjs` · `phase53-make.py` · `phase67-e2e.cjs:80-102` 自带 `zipSync` 合成 docx）⇒ **合成等价夹具有成熟范式可抄** |
| 仓内 fixtures 缺失 = 真红 | 跑批器 ENV_MISS 判定只对**仓外绝对路径**豁免；仓内 `tools/fixtures/` 缺失 ⇒ `TRUE_RED`（C13/C15 已固化的口径）⇒ **夹具一旦入仓，缺口即被机检看见**，这正是本链的价值 |

## 2. 四环设计

### 环 1 · 取证与逐断言裁定（零产品码 / 零工具码改动）

1. **清点**：逐套列出 `tools/suites/*.cjs` 中所有仓外绝对路径引用（已知 14 个套件命中），标注「缺失 / 仍在盘 / 目录扫描」。
2. **逐断言裁定**：对 10 套里**每一条绑定已消失真实档**的断言，判「可改写为合成夹具的等价断言」还是「无法等价还原 ⇒ 降级为结构性断言并如实登记」。产出**逐套逐断言表**（断言原文 → 新夹具 → 新断言 → 理由）。
3. **合成夹具设计**：为 4 个缺失档各设计一个**合成等价档**（docx：色名标记/字号/段落格式/表格列宽/vAlign 12 格；pptx：占位符 + 几何），明确每个夹具必须具备的**可断言属性**，并与现有夹具风格一致（命名带 `synthetic` 前缀 + 生成器脚本入仓，可重跑复现）。
4. **豁免口径核对**：读 `tools/run-gui-suites.cjs` 的 ENV_MISS 判定段，确认「入仓后这 10 套不再被豁免」的确切条件；确认 `tools/run-gui-suites-selftest.cjs` 的相关断言是否需要同步。
5. 产出 `docs/relay/stage-1-inventory.md`（**新增**；同名文件不存在，C42 的 `stage-1-inventory.md` 保留不覆盖，必要时复制归档为 `stage-1-c42-inventory.md`）。

### 环 2 · 实施（合成夹具入仓 + 套件改根 + 等价断言改写）

- **新增夹具**：`tools/fixtures/phase57|phase64|phase67/…`（命名带 `synthetic`，**注释必须写明「合成档，非真实业务文档」**）+ 对应生成脚本入仓（可重跑复现，**零新增 npm 依赖**，用仓内既有的 `zipSync`/Node 内建能力，参照 `phase67-e2e.cjs` 的 `zipSync` 合成写法与 `make-phase4m-fixtures.cjs` 的生成器范式）。
- **改套件**：`tools/suites/phase{57,58,60,61,62,63,64,65,66,67}-e2e.cjs` —— 缺失文件引用改为 `require('../lib/suite-paths.cjs').FIXTURES` 下的仓内路径（铁律 21：套件不写死路径）。
- **改断言**：绑定已不可复现真实档的内容型断言 → 绑定**等价合成夹具**的等价断言。
  **只允许「等价替换 + 新增」**：不允许删除既有断言、不允许放宽判定（例如 `字号 57 条` 改为对新夹具的**确切条数**而不是 `>=1`）。
  断言标签里的「真实档」字样**必须**同步改为「合成档」，并在注释里写明原真实档已不可得 —— 防止后人把合成覆盖误读成真实世界覆盖。
- **不动**：仓外**仍在盘**的文件引用（本链只登记清单交人工，见 §7）· 仓内既有夹具 · 产品码 · MCP 工具面。
- **验收**：10 套**单跑**（不跑全量）全部 PASS 且 FAIL=0；`node tools/run-gui-suites-selftest.cjs` 仍全绿；`node tools/fixture-guard.cjs --selftest` 仍 52/0；`pnpm typecheck` RC0。

### 环 3 · 全量 L1 复跑与新基线落盘

- **前置**：确认无并发跑批（跑批锁）· 9245/9246/9247/9223 端口空闲 · **不碰用户已开着的实例** · 跑批窗口内**禁止改应用数据**。
- **全量复跑**：`node tools/run-gui-suites.cjs`（无参）⇒ 产出本轮 `gui-summary.txt` + 每套 `gui-*.log`。
  **不得**以「跑批超时」当失败判据，先看 `gui-summary.txt` 是否落盘（单次全量实测约 31 分钟）。
- **绿线**：`FAIL=0` 且 **ENV_MISS 豁免 10 套 → 0 套**（残余豁免**逐条**如实登记原因，不得隐去）；10 套 PASS 计数显著回升。
- **差分**：`node tools/regress-diff.cjs <C42 基线 summary> <本轮 summary> --logs=<本轮 run 目录>`。
- **新基线落盘**：`docs/relay/l1-baseline-c43.md` = 逐套 PASS/FAIL/SKIP + 总数 + summary sha256 + run 目录 + 与 C42 基线的差分表 + **豁免归零前后对照**。
  **不得**伪造全绿基线；达不到绿线 ⇒ 按 AGENTS.md 归属四档如实登记并写 `blocked`。

### 环 4 · 门禁全绿与收尾交接

- **门禁**：§1 门禁基线全表（capture `.ps1` ≥215/0 · `.cjs` ≥231/0 · fixture-guard 52/0 · GUI 自测 ≥162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `ok checks=12` · `pnpm typecheck` / `pnpm build` RC0 · MCP 27 · 跑批后 9223 无残留监听）。
- **台账两笔 patch**：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
  每环台账 stage 条目**必须带 `write_set` 数组**（相对仓根、正斜杠）。
- **交人工**：逐文件 `git add`（**禁 `git add -A` / `git add .`；二进制夹具**逐个点名**）+ commit + push；活台账 **move** 腾位；
  README 目录行 185→186 + 新 `## 5.191` + §8「当前状态（2026-12-08 · C43）」；`task.md` 第一百八十六阶段
  （一段写两段事实：R-23 治理与剩余未结项交人工口径）。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得起第 5 环**。

## 3. 红线（本链专用）

- **新增**：`docs/plan-relay-next39.md`（本文件）· `docs/relay/stage-{1,2,3,4}-inventory.md` ·
  `docs/relay/c43-stage{1,2,3,4}-{append,done}.json` · `docs/relay/l1-baseline-c43.md` ·
  `docs/relay/next-relay-prompt.txt` · `tools/fixtures/phase{57,64,67}/**`（合成夹具 + 生成器）。
- **改**：`tools/suites/phase{57,58,60,61,62,63,64,65,66,67}-e2e.cjs`（环 2 主改）· `README.md` / `task.md`（**仅环 4**）。
- **不改**：`electron/**` · `src/**` · `resources/**` · `docs/relay/*.ps1` 一个字节 · `docs/relay/relay-runtime.json` ·
  `AGENTS.md` · `CLAUDE.md` · `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `electron/preload/**` ·
  宿主 MCP 工具面（工具数恒 27）· `package.json` 依赖字段 ⇒ **本链无写集豁免**。
- **只读**：`C:/Temp/ecclaw-verify/`（含 C42 基线件）、仓外仍在盘的外部文档（**只读不取不抄**）；临时产物只落 `C:/Temp/ecclaw-verify/`。
- **不外泄**：仓外仍在盘的真实业务/客户文档（易网络教程 · 红绿灯报表 · Ma31 规格表 · T8PRO 规格书 · 小米电视教程）
  **一律不得入仓**（业务与客户资料不外泄）；本链入仓的只能是**合成夹具**。
- **诚实口径**：探针先行；实测与假设冲突以实测为准；原始真实档已不可复现这件事**必须**写进 stage inventory
  （不得用合成档冒充真实档）；拿不到证据一律 `blocked`，**不得伪造样本或放宽阈值**；
  **不得把「未跑全量」写成「已跑全量」**。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**跑批窗口内禁止碰应用数据**；5 个链前 untracked 不提交也不删；
  **禁止删除任何既有文件与既有夹具**（全局红线）。
- **不跑真站套件 `phase3s` / `phase3q`**（铁律 3）—— 环 1 实测确认它们不在仓内套件表；跑批前后各核一次。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 4. 起链（激活会话执行；**本轮不起链**）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 `
  -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 `
  -PlanDoc docs/plan-relay-next39.md -Runtime cc-haha `
  -StageTitles "1. 取证与逐断言裁定（清点仓外引用 + 4 个缺失档的合成等价设计 + 10 套逐断言表，零产品码改动）; 2. 实施（合成夹具入仓 tools/fixtures + 套件改走 FIXTURES 根 + 等价断言改写与真实档标签纠正）; 3. 全量 L1 复跑与新基线落盘（独占跑批锁 + ENV_MISS 豁免清零 + 新基线 docs/relay/l1-baseline-c43.md）; 4. 门禁全绿与收尾交接（台账两笔 patch + 放锁 + 交人工 commit/push/move + README 5.191 + task.md 第一百八十六阶段）"
```

退出码 0 后，按 `docs/relay/next-relay-prompt.txt` 的 `completionRule` 起下一环
（权威源 = `docs/relay/relay-runtime.json` 的 `spawn_command` = **经 `tools/relay-supervisor.cjs` 的包装器**；
**禁**手写 `session_create` / **禁**用本会话的 `CreateSession` 工具推进链）；
有界等待 ≤90s 核对锁 holder = 本环 session id，随后 `relay-lock.ps1 -Action adopt -SessionId <id>` 转交锁。
起环失败 ⇒ 不重试，`release` 后如实汇报。

## 5. 铁律提醒

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 末环按 C28/C29 配方「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」三证核对（台账 `done` + `c43-stageN-done.json` + 产物无占位残留）。
- **探针先行**：环 1 未给出实测证据前不得改套件与夹具。
- **跑批是长任务**：一个工具调用等不完就分次查 `gui-summary.txt` 是否落盘，**不得**因「等得久」判失败。
- **链在跑期间勿在桌面端切宿主模型**（会连带杀同 app-root 的无头环，C42 事故）。
- **本链不是重做 C42**：不得改写 C42 的归档件（`docs/relay/ledger-moved-2026-12-08-phase185c42chain.json` ·
  `docs/relay/stage-{1,2,3,4}-inventory.md` · `docs/relay/l1-baseline-2026-12-08.md`）。

## 6. 与 C42 的衔接（改写边界）

| C42 遗留 | C43 处置 |
|---|---|
| R-23 仓外夹具漂移 | **本链主体**（环 1–3） |
| AGENTS.md:63 三表→四表口径滞后 | **不在本链写集**（AGENTS.md = 家规源）⇒ 交人工，见 §7 |
| R-01 UI-ready fail-closed 未故障注入 | **不在本链写集** ⇒ 交人工/下链候选，见 §7 |
| `-Model auto` 门禁漂移 | **已于人工收尾阶段解决**（capture 231/0 · 215/0 · wiring ok checks=12，commit `c6d79b9`+`096e6ca` 已 push）⇒ 本链门禁基线按 §3 全表执行 |

## 7. 交人工清单（本链只列不做，随环 4 交接）

1. **AGENTS.md 四表口径补丁**（约 3 行，30 秒可落；因 AGENTS.md = 家规源，链环无权改）：
   - `AGENTS.md:21` 标题 `旧套件全量入仓 + 三表分流` → `四表分流`
   - `AGENTS.md:63` `按**三张表**分流：SELF / ISOLATED / REAL` → `按**四张表**分流：SELF / ISOLATED / FIXTURE_INSTANCES / REAL`
     （FIXTURE_INSTANCES = 声明式夹具实例族：套件声明所需 env + 独立 CDP 端口 + 独立 user-data，跑批器据此起停专用实例）
   - `tools/run-gui-suites.cjs:7,10` 头注释「三张表」→「四张表」；`tools/run-gui-suites-selftest.cjs:251` 标签「输出三张表」→「四张表」
     （该断言本体只检查 SELF/ISOLATED/REAL 出现，**不得放宽**，可**追加** FIXTURE 存在性断言）
2. **R-01 UI-ready fail-closed 故障注入验证**（下链候选）：对 `tools/suites/phase100-e2e.cjs:79-88` 的就绪门做**故障注入**
   （故意让 `act-desktop` 不出现 ⇒ 断言恰产生 **1 条确定性红**并正常清理退出，**不崩** `null.disabled`）。
3. **仓外仍在盘的引用清单**（本链只登记、不改）：`F:/soft/09hardware/…/易网络产品升级教程.docx` · `F:/soft/13TV/…/1.教程.docx` ·
   `F:/soft/手表/T8PRO 中文规格书.xlsx` · `F:/soft/手表/Ma31(M-Rex4)Specs.xlsx` · `F:/soft/Ma31(M-Rex4)规格表-中文版.xlsx` ·
   `F:/soft/00selfmade/skill-ecommercial/.work/红绿灯报表.xlsx` · `F:/soft/00selfmade/cpp-handbook/…/modern-cpp.pdf` ·
   `…/n4567.pdf` · `…/memboard.docx` · phase62 的 templates 目录 · phase75 的 `F:/soft` CSV 扫描。
   ⇒ 后续若要「套件完全自足」，需**另行授权**把**合成替代档**（非真实业务文档）入仓。

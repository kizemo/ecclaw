# 计划（待起链 · C46）· ecclaw 内嵌帮助模块（对照达比AI 3.0.28 手册的覆盖矩阵 + app 内帮助中心）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。
> 编制时点：2026-12-14 22:0x（激活会话）；本文件编制后由激活会话按 §4 起链。
> 阶段编号：**C46 = 第一百八十九阶段**（README 目录行 188 → 189）。

## 目标确认（B33）

**2026-12-14 22:0x 激活会话 —— 用户在本项目会话内明确下达「按 handoff §4 起链」，并对所有待拍板项给出常驻授权。**

用户原话（授权条款）：**「其它需要我拍板的几项内容，根据你的推荐来进行操作。」**
依据全局铁律《用户授权代裁决（确认轮超时 ≠ 裁决）》，此项构成**明文代裁决授权** ⇒ 本轮**不再发起 `ask_user` 确认轮**，由激活会话按推荐值定案并在下表如实登记；若任一项在链内演变为不可验证/多解/与家规矛盾，则该环写 `blocked` 停下等人。

| 问 | 采用值 | 依据 |
|---|---|---|
| C46 主目标 | **ecclaw 内嵌帮助模块**（对照达比AI 3.0.28 手册出覆盖矩阵 → app 内帮助中心） | 用户本轮指令「参考达笔的教程和帮助，制作ecclaw的帮助模块，要求全部内嵌到app当中」 |
| 覆盖矩阵归属 | **作为环 1 产物的一部分**（不另立链） | 用户补充任务 1「对照查看ecclaw是否能完整实现达笔这些功能」与任务 2 同源，一次做完 |
| 链内 git 写 | **沿用惯例：链内零 git 写**（commit / push 属人工验收点） | C42–C45 惯例 + 全局红线（push 不在代裁决授权内） |
| 环数 MaxStages | **4 环** | 与 C43/C44/C45 一致；帮助模块需「取证 → 实施 → 验收 → 收尾」四段 |
| handoff §5 待裁决 7 项 | 见本文件 §6，**全部按推荐定案**（用户代裁决授权） | 同上 |

**确认后目标句（逐字单行，起链 `-Target` 用；无 ASCII 分号）**：

> C46 = ecclaw 内嵌帮助模块落地：对照达比AI 3.0.28 官方手册的八大功能区（桌面 / AI / 文件 / 技能 / 任务 / 账户中心 / 设置 / 操作指引）与 ecclaw 现有九个视图（桌面 / 对话 / 大模型 / 技能 / 平台包 / 文件库 / 宿主事件 / 画布 / 设置）产出一份覆盖矩阵（覆盖 / 部分覆盖 / 未实现 / 不适用 四档），据此在应用内新增「帮助」中心（活动栏新增入口 + 左侧章节目录 + 全文搜索 + 锚点跳转 + 快捷键速查 + 常见问题），内容一律以 ecclaw 自身真实功能为准并逐条以源码取证为据，不照抄达比文案，全部随渲染层 bundle 内嵌、零新增依赖、零网络请求、离线可用，环 1 只做取证与设计零改动并产出达比对照矩阵，环 2 实施帮助模块产品码，环 3 新增 GUI 套件并跑受影响族与门禁全表且门禁基线口径同步登记，环 4 落 README 5.195 与 task.md 第一百八十九阶段、台账两笔 patch 收官 status=done 并释放锁，链内零 git 写，commit 与 push 交人工。

## 1. 基线（2026-12-14 22:0x 激活会话实测，非推断）

1. **git**：`HEAD == origin/main == 197c518`，**0 未推**；工作树**只剩 7 个链前遗留 untracked**（未提交未删）：`.claude/` · `docs/relay/.spawn-inflight.json` · `electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。
2. **活台账**：`docs/relay.json` **不存在**（已归档腾空）⇒ **本链可 bootstrap**；归档件两份：`docs/relay/ledger-moved-2026-12-14-phase187c44chain.json`（C44）· `docs/relay/ledger-moved-2026-12-14-phase188c45chain.json`（C45）。
3. **链锁**：`LOCK_FREE`（`relay-lock.ps1 -Action status` 实测 `LOCK_FREE path=...\docs\relay\.relay.lock`）。
4. **provider 与四处同步**：`CC_HAHA_TRACE_PROVIDER_NAME=MiniMax` · `ANTHROPIC_MODEL=MiniMax-M3.1-Flash`；`ListSessionModels` 实测 **MiniMax provider 下 `MiniMax-M3.1-Flash` 存在且为该 provider 默认**（另有 `MiniMax-M3.1-Flash[1m]` / `MiniMax-M3` 同族别名，`auto` 仅属「阿里云百炼」provider ⇒ **本链不得回退 `-Model auto`**）。`docs/relay/relay-runtime.json` 的 `spawn_command` = `node {REPO}\tools\relay-supervisor.cjs -- -Runtime cc-haha -Model MiniMax-M3.1-Flash -PromptFile {REPO}\docs\relay\next-relay-prompt.txt -WorkspaceDir {REPO} -Execute -AdoptLock` ⇒ **四处已一致，本链不需改 model**。
5. **门禁基线（C45 环 4 实测口径）**：capture `.ps1` 215/0 · `.cjs` 231/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring `action=ok checks=12` · typecheck RC0 · build RC0 · MCP 27 · 9223 监听 0 · doctor `ok findings=0`。
6. **L1 基线**：仍是 **C43 版**：110 套 / PASS 3418 / FAIL 0 / SKIP 5（`docs/relay/l1-baseline-c43.md`）；**C44、C45 均未跑全量 L1**。
7. **ecclaw 渲染层实测事实（激活会话读码 + 只读盘点）**：
   - 视图联合类型 `View` 在 `src/App.tsx:61-70`（9 值）；活动栏注册表 `NAV` 在 `src/App.tsx:114-123`（**8 项**：`desktop`/`chat`/`models`/`skills`/`packages`/`files`/`host`/`canvas`），`settings` 由 `src/App.tsx:551-558` **底部固定**；侧栏元信息 `SIDE_META` 在 `src/App.tsx:126-136`；活动栏项 `data-testid="act-<key>"`（`src/App.tsx:542`）。
   - **全仓无任何帮助/引导/教程/空态指引模块**：`帮助`/`新手`/`首次使用`/`onboarding`/`emptyState`/`教程`/`使用说明` 在 `src/` 与 `electron/` 均**零命中**；仅存零散内联 `hint` 与空态文案（`src/App.tsx:574` / `:761` / `:1365` / `:1551`、`src/views/Chat.tsx:212`「还没有对话。先在「大模型」页配置一个 Provider，再启动内核。」、`src/views/Models.tsx:102`、`src/views/HostEvents.tsx:537` 等）。
   - **无 i18n 基础设施**（无 i18n 库 / locale 目录 / `t()`；仅 3 个 HTML 壳有 `lang="zh-CN"`），所有文案为**中文硬编码字面量** ⇒ 帮助内容用中文硬编码，与现状一致。
   - **渲染层无 markdown 渲染器**（`package.json` 无 marked/remark/markdown-it；`src/` 内 markdown 相关命中只有「产出 markdown」）⇒ 帮助内容**不走 markdown 解析**，用结构化 TS 数据 + 自写渲染组件。
   - **图标一律内联 SVG React 组件**：`src/views/icons.tsx`（20×20 / stroke 1.6 / `base()` `:8-18`；`IconChat` `:21` … `IconSettings` `:185`）⇒ 新增帮助图标须在 `icons.tsx` 加一个同规格组件，**不得引 PNG/SVG 文件资源**。
   - 渲染层**无 `<img src={png}>` 导入管线**（`electron.vite.config.ts:20-36` 三个 HTML 入口，无 asset 插件配置）⇒ 帮助内容**不依赖图片资源**（达比手册的 82 张配图不入库）。
   - 相关模块组件落点：画布 `src/views/Canvas.tsx`；工作台 `src/views/Workbench.tsx`；对话 `src/views/Chat.tsx`；大模型 `src/views/Models.tsx`；文件库 `src/App.tsx:1421-1746`（内联 `FilesView`）；宿主事件 `src/views/HostEvents.tsx`；设置 `src/views/Settings.tsx`（`SECTIONS` 在 `:124-217`，**7 section / 18 group**）；技能 `src/App.tsx:735-791`（内联 `SkillsView`）；平台包 `src/App.tsx:793-1419`（内联 `PackagesView`）。
   - **无定时任务模块**：`schedule` 仅出现在 `src/lib/workbench-entries.ts:35` 的 `WORKBENCH_APP_ROUTES = ['chat','files','schedule','skills']`（注释明写「本阶段只留位，不接数据源」）。
   - **无应用级账号/登录/点数/充值**：账号只有两类 —— 浏览器多账号 partition（`host:accounts` IPC `electron/main/index.ts:600`，UI `Workbench.tsx:3667-3832`）与平台包页的店铺 profile 选择（`src/App.tsx:1084-1178`）。
   - 设置键为**顶层扁平 JSON**（`electron/main/openclaw-config.ts:297-312`，落 `<userData>/ecclaw-settings.json`；IPC `settings:get`/`settings:set` `electron/main/index.ts:773-775`）。
8. **达比AI 3.0.28 手册结构（Obsidian 知识库 `E:\obsidian\content-promotion\达比\`，只读取证）**：
   - `功能菜单介绍/` 共 **8 区**：1 桌面 · 2 AI · 3 文件 · 4 技能 · 5 任务 · 6 账户中心 · 7 设置 · 8 操作指引。
   - `技能使用场景/` 共 **19 个**电商场景技能；`平台场景/` 共 **14 个**平台场景页（边界BI / 淘系 / 生意参谋 / 达摩盘 / 万相台 / 千牛 / 1688 / JD / XHS / DY / 抖店 / 抖音罗盘 / 拼多多）+ 技能生成与修改场景。
   - 原文全文 `raw/达比AI使用说明-3.0.28.md`（411 KB）+ `raw/images/` 82 张配图。
   - **达笔授权**（`达笔授权.md`）：画布账号网页登录与对话授权互通、一次授权长期有效、清除授权两端同步退出、同一客户端同时只用一个画布账号。
   - **达比是「网页侧边栏」形态**（在电商后台页面上唤起「问问达比」，页面适配则按钮亮蓝✅、未适配置灰⛔）；**ecclaw 是独立桌面应用 + 内嵌浏览器**，无「问问达比」页面注入式侧边栏 ⇒ 对照时须区分「能力域等价」与「形态不等价」，不可把形态差异记成功能缺口。

## 2. 四环设计

### 环 1 · 取证与设计（零改动 · 不写本仓任何文件）
1. **达比对照矩阵**：以 §1.8 的 8 区 + 19 技能 + 14 平台场景为行，以 ecclaw 九视图 + 设置 18 组 + MCP 宿主 27 工具 + 画布为列，逐项判 **覆盖 / 部分覆盖 / 未实现 / 不适用**，每格附**ecclaw 侧源码路径 + 行号**与达比侧 KB 路径。
   - 必须显式区分**形态不等价**（例：达比「问问达比」是网页内注入侧边栏，ecclaw 是独立桌面应用 ⇒ 记「形态不等价·能力域由 MCP 宿主 + 内嵌浏览器等价覆盖」，**不得记成缺口**）。
   - 必须显式区分**商业模式差异**（达比「账户中心」的点数/充值/套餐，对 ecclaw「用户自带 Provider、无账号体系」⇒ 记「不适用（商业模式差异）」，**不得记成待补功能**）。
2. **ecclaw 侧功能取证**：逐视图读码，产出一份「可写进帮助的**真实能力清单**」（每条含：能力名、用户操作路径、`data-testid`、源码位置）—— 帮助内容的**唯一事实来源**；凡源码里没有的，**不得写进帮助**（防止写出假开关）。
3. **帮助模块信息架构**：章节树 + 每章要点 + 常见问题 + 快捷键表；**信息架构对齐达比八区骨架，但章节名与内容用 ecclaw 自己的语言**（对齐是给用户找得到，不是抄文案）。
4. **接入点取证**：确认 `View` 联合类型、`NAV` 注册表、`SIDE_META`、活动栏渲染段、`icons.tsx` 新增图标的规格、以及**活动栏项数变化对既有 GUI 套件断言的影响面**（有 phase141「菜单项数增长只改断言」先例 —— 找到具体受影响套件点名）。
5. **出验收判据表**：期望的 `data-testid` 清单、期望的章节数与标题清单、期望搜索命中行为、期望锚点跳转行为、期望的 GUI 套件断言条数与 PASS/FAIL 期望、期望的**门禁计数变化来源说明**（新增断言必然改变 GUI 自测计数，变化来源必须逐项写明并同步基线口径）。
6. **写集清单 + 备份清单**（待改文件逐个点名 + sha256）+ **探针先行清单**（先在假仓/临时副本验证渲染与搜索，再动真仓）。
7. 产物：`docs/relay/stage-1-c46-inventory.md`（**内含达比对照矩阵全表**）。

### 环 2 · 实施（帮助模块落地 · 零新增依赖）
1. 写集仅限：**新增** `src/help/content.ts`（帮助内容结构化数据，TS 常量，零运行时 IO）、**新增** `src/views/Help.tsx`（帮助视图：左侧章节目录 + 右侧正文 + 搜索框 + 锚点）、**修改** `src/views/icons.tsx`（新增 `IconHelp`，同 20×20 / stroke 1.6 规格）、**修改** `src/App.tsx`（`View` 联合类型 + `NAV` + `SIDE_META` + 视图渲染分支接入）；必要时**新增** `src/help/index.ts` 之类的纯索引文件（须登记并说明为何需要）。**`electron/` 与 `resources/` 一律不动**（零 IPC 改动 ⇒ 零契约改动 ⇒ 不断 MCP 27）。
2. 内容一律**中文硬编码字面量**（与全仓现状一致）；**结构化数据 + 自写渲染**（不用 markdown 解析、不引依赖）；**零网络请求、零远程资源、零图片依赖**。
3. 帮助内容**逐条对应环 1 取证清单**，不得出现源码中不存在的功能；每条能力给出**用户可见的操作路径**（按钮名 / 菜单名 / 快捷键须与源码字面量一致）。
4. 搜索为**本地全文过滤**（章节标题 + 小节标题 + 正文要点），零新增依赖。
5. 产物：`docs/relay/stage-2-c46-inventory.md`。

### 环 3 · 验收（新增套件 + 受影响族 + 门禁全表）
1. **新增 GUI 套件** `tools/suites/phase189-e2e.cjs`（按铁律 19/21 走 `tools/lib/launch-sandbox-instance.cjs` 起实例、套件落 `tools/suites/`、用 `tools/lib/suite-paths.cjs` 三个根、不写死路径），断言：帮助入口可点开、章节目录项数与标题、`data-testid` 锚定、正文渲染出关键能力条目、搜索能命中与清空、快捷键表存在。
2. **受影响族**：按「活动栏新增一项」的实际影响面跑（旧套件若断言活动栏项数/项序 ⇒ **只改断言不回退产品**，phase141 先例）。环 1 已点名具体套件时以环 1 为准，环 3 以实测为准。
3. **门禁全表复跑**：capture `.ps1` 215/0 · `.cjs` 231/0 · fixture-guard 52/0 · GUI 自测（**新增断言 ⇒ 计数必变，须写明「+N（来源：phase189 套件新增断言数）」并同步门禁基线口径后再判绿**）· regress-diff 185/0 · chain-guard 46/46 · wiring-check `action=ok checks=12` · typecheck RC0 · build RC0 · MCP **恒 27** · 9223 全程不碰 · doctor `ok findings=0`。
4. **全量 L1**：本链改的是**新增文件 + 渲染层导航接入**（`src/App.tsx` 的 `View`/`NAV`/`SIDE_META` 三处 + 新增视图），**不改 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`** ⇒ 不触发 L1 强制条件 ⇒ **全量 L1 非必需**；跑了才写跑了，未跑须如实写「未跑全量 L1」。
5. 产物：`docs/relay/stage-3-c46-inventory.md`。

### 环 4 · 门禁全绿与收尾交接（零 git 写）
1. 门禁全表**串行**复跑逐项全绿（上表口径）。
2. 台账两笔 patch 收官：`status=done` + `current_stage > max_stages`（完成信号，不是故障）+ `next_session_id` 清空；**未起第 5 环**（末环 completionRule 按 C38 先例保留并标注「不执行」）。
3. 链锁释放（`relay-lock.ps1 -Action release`）。
4. 文档落地：README 目录行（阶段数 188 → 189）+ `§5.195` + `§8` 首段；`task.md` 第一百八十九阶段。
5. **交人工清单**：C46 改动的逐文件 `git add`（**禁** `-A` / `.`）+ commit + push；§6 的 7 项待裁决里仍属人工的部分（上游 B45 push、仓外引用档入仓）。
6. 产物：`docs/relay/stage-4-c46-inventory.md`。

## 3. 红线（本链专用）

1. **零新增依赖**：不引 npm 包、不改 `package.json` 依赖段。
2. **MCP 工具数恒 27**；**零 IPC / 零契约改动**：`electron/shared/types.ts`、`electron/preload/index.ts`、`electron/main/index.ts`、`resources/mcp/**` 一律不动。
3. **不写死功能**：帮助正文每条能力须有源码取证；**源码没有的不许写**（假开关铁律）。
4. **不抄达比文案**：可借鉴**信息架构与章节骨架**，正文必须是 ecclaw 自己的语言与事实；**达比手册的 82 张配图与 411 KB 原文不入库**（渲染层无图片导入管线，且属他方素材）。
5. **零网络请求 / 零远程资源**：帮助内容全部随 bundle 内嵌，离线可用。
6. **链内零 git 写**：环只改文件 + 写台账 + 写产物；commit / push 属人工验收点。
7. **不得改写历史归档件**：`docs/relay/stage-{1,2,3,4}-inventory.md` · `stage-{1,2,3,4}-c44-inventory.md` · `stage-{1,2,3,4}-c45-inventory.md` · `docs/relay/l1-baseline-c43.md` · 两份 `ledger-moved-*.json` 字节不变。
8. **产物命名**：C46 一律 `stage-N-c46-inventory.md`。
9. **不跑安装器**：禁 `install-relay.ps1`（尤其 `-Force`）；禁手抄上游 diff。
10. **9223 全程不碰（只连不杀）**；**链在跑期间勿在桌面端切宿主模型**（C42 事故）。
11. **`.ps1` 一律 UTF-8 无 BOM**；**GUI 验证走 CDP**（computer-use 对 Electron 截屏全黑）；**GUI 跑批器没有 `--help`**（用 `--list`）。
12. **红点判读**：跑批期抖动族按 AGENTS.md 回归分级 SOP 处理（加固断言，不回退产品）；`PASS=0 且 FAIL=0` 属环境缺夹具，先读日志首条 FATAL。

## 4. 起链（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 `
  -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 `
  -PlanDoc docs/plan-relay-next42.md -Runtime cc-haha `
  -StageTitles "1. 取证与设计（达比八大功能区对照矩阵 + ecclaw 真实能力清单 + 帮助信息架构 + 接入点与断言影响面 + 写集备份清单，零改动）; 2. 实施（帮助内容结构化模块 + 帮助视图 + 活动栏接入 + 搜索与锚点，零新增依赖零网络全部内嵌）; 3. 验收（新增 phase189 GUI 套件 + 受影响族 + 门禁全表 + 门禁基线口径同步登记 + typecheck 与 build RC0）; 4. 收尾交接（门禁全绿复跑 + 台账两笔 patch 收官 done + 放锁 + 不起第五环 + README 5.195 + task.md 第一百八十九阶段 + 交人工 commit 与 push）"
```

退出码 0 后，按 `docs/relay/next-relay-prompt.txt` 的 `completionRule` 起下一环
（权威源 = `docs/relay/relay-runtime.json` 的 `spawn_command` = **经 `tools/relay-supervisor.cjs` 的包装器**；
**禁**手写 `session_create` / **禁**用本会话的 `CreateSession` 工具推进链）；
有界等待 ≤90s 核对锁 holder = 本环 session id，随后 `relay-lock.ps1 -Action adopt -SessionId <id>` 转交锁。
起环失败 ⇒ 不重试，`release` 后如实汇报。

## 5. 铁律提醒

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 判「某环做完了」三证核对（台账 `done` + `c46-stageN-done.json` + 产物无占位残留）。
- **探针先行**：环 1 未给出实测证据前不得改渲染层代码。
- **换 provider 必须四处同步**：台账 `next_session_id` + `stage_session_id` · prompt 两处 · 起环 `-Model` · `relay-runtime.json` 的 `spawn_command`。
- **跑批是长任务**：一个工具调用等不完就分次查 `gui-summary.txt` 是否落盘，**不得**因「等得久」判失败。
- **本链不是重做 C42–C45**：只补「ecclaw 缺一整层帮助/使用指引」这个缺口。

## 6. handoff §5 待裁决 7 项 —— 按用户代裁决授权定案

| # | 项 | 定案（推荐 + 理由） | 状态 |
|---|---|---|---|
| 1 | `docs/relay/.spawn-inflight.json`（链运行残留） | **保留文件不删**（用户红线：禁删）· **加进 `.gitignore`** 免得误提交 | 激活会话执行 |
| 2 | AGENTS.md 四表口径 FIXTURE 存在性断言（自测 162→163 与门禁等值比对冲突） | **按「基线口径登记制」定案**：门禁计数基线**从硬编码等值比对改为基线文件显式登记**，新增断言时须登记「基线值 + 变更来源」。本链环 3 若新增 phase189 套件即按此办理（GUI 自测计数变化须写明来源） | C46 环 3 落地口径 |
| 3 | 上游 `F:\soft\00selfmade\agentask-relay` B45 commit + push（另一仓） | **本链无权写**（跨仓 + push 不在代裁决授权内）⇒ 仍交人工；**本链只出精确清单**（`git status` 逐文件 + diff 摘要）交人工执行 | 交人工（出清单） |
| 4 | 仓外仍在盘真实档引用清单 | **只登记不改**（若要「套件完全自足」需另行授权把合成替代档入仓）⇒ C46 环 3 产物里登记现状 | 维持原状 |
| 5 | `docs/AGENT-RELAY.md` 与上游 18 节版节号偏差 D-1 | **本仓不动上游语义**；C46 环 4 只在 `docs/AGENT-RELAY.md` 顶部加**一行偏差说明**（注明本文件为 ecclaw 裁剪版、以 `docs/RELAY-ADAPTATION.md` 为准）—— 零语义风险、消除歧义 | C46 环 4 |
| 6 | 7 个链前遗留 untracked 是否入仓 | **全部不提交、不删除**（与 C17 / C21 台账既有结论一致：`electron/shared/types.js`、`electron/shared/clear-data.js`、`src/logo_ec.psd`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs` 为历史遗留物）；**`.claude/` 与 `electron/shared/*.js` 加进 `.gitignore`**（前者内含嵌套 worktree 副本，后者是 tsc side-emit 产物） | 激活会话执行 |
| 7 | 是否补跑全量 L1 刷新基线 | **本链不跑**（C46 不改 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` ⇒ 不触发 L1 强制条件）；**登记为 C47 首候选**（补 C44/C45 的诚实空白） | 登记为候选 |

## 7. 与 C45 的衔接（改写边界）

| C45 遗留 | C46 处置 |
|---|---|
| AGENTS.md 四表口径 FIXTURE 断言 | **口径定案在 C46 环 3 落地**（见 §6 第 2 项） |
| 仓外仍在盘真实档引用清单 | **只登记不改** |
| 上游 agentask-relay B45 commit + push | **不在本链写集** ⇒ 出清单交人工 |
| `docs/AGENT-RELAY.md` 节号偏差 D-1 | **不在本链写集** ⇒ 环 4 加一行偏差说明 |
| `.spawn-inflight.json` 残留 | **不在本链写集** ⇒ 激活会话加 .gitignore |
| 7 个链前遗留 untracked | **不在本链写集** ⇒ 激活会话加 .gitignore，文件全部保留 |
| 是否补跑全量 L1 | **不在本链写集** ⇒ 登记为 C47 候选 |

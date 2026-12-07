# 计划（待起链 · C38）· 电商工作流三件套（对齐达笔 3.0.28 的电商能力增量）

> 本文件 = B33 目标确认 + 五环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`MaxStages = 5`；主线 = 达笔 3.0.28 相对 3.0.20 的**电商工作流增量**（画布线契约 50 条逐条不变 ⇒ 画布本体不返工）。
> 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **确认轮时间**：2026-12-07（激活会话内）。
- **激活指令原文（逐字）**：
  > 达比已经更新版本，请调用 REA 分析新版本（安装包路径 `F:\soft\16AI\dabi-desktop-Setup-3.0.28-x64.exe` 软件安装路径：`D:\Program Files\dabi\`）分析是否需要更新我们的开发计划，或添加功能。
  > 同意你的建议，请开始执行并起链
- **目标明确性判定**：用户在激活轮已**逐字点名任务**（分析达笔新版本 → 判断是否改计划/加功能），并在结论回执后**明确同意「写 C38 计划文 + 起链」** ⇒ 主线无歧义，**无需 ask_user 确认轮**。
  验收判据可机检（通道级契约逐条比对 + 门禁计数 + typecheck/build RC + MCP 恒 27）、范围单一（三件套）、关键输入齐备（达笔 3.0.28 已装在 `D:\Program Files\dabi\`，3.0.20 对照基准在 `C:\Temp\ecclaw-verify\dabi-main.js`）。
- **激活会话代裁决（依据常驻授权「需要我裁决的事情，你来替我决策」）**：
  1. **三件套的取舍**：跟进 ① 图片助手接画布闭环 ② 电商账号处罚/访问风险检测 ③ 可编辑工作台 + 新标签页应用列表；
     **不跟进**达笔的插件/连接器平台 2.0（`connector-pages:*` / `connector-chat-cards:*` / `skill-forms:*` / `connectors:getUsage` 等）—— 属平台级扩展，会撞「MCP 工具数恒 27」铁律，本链零跟进。
  2. **站点图标库不打包第三方商标素材**：达笔内置 50+ 站点 logo（淘宝/拼多多/小红书/…/claude/openai/…）属第三方商标资源；ecclaw 改为**运行时取页面 favicon**，零打包体积、零新增依赖。达笔的图标库清单只作为「有哪些站点值得进快捷入口」的清单参考。
  3. **`browser-newtab:list-applications`（远程插件应用列表）本链只做只读留位**：其数据源是达笔的远程插件生态，ecclaw 无对应后端 ⇒ 本链不伪造数据源，只保证「工作台条目模型可容纳 application 类条目」并把远程来源标为未接线。
  4. **阶段号**：环 2/3/4 = 第一百五十三 / 一百五十四 / 一百五十五阶段；环 5 = 第一百五十六阶段（收尾交接）；环 1 为取证裁定环，不占产品阶段号。
  5. **不跑全量 L1**：基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行）**：
  > C38 = 电商工作流三件套（对齐达笔 3.0.28 相对 3.0.20 的电商能力增量；画布 canvas 通道 50 条逐条不变故画布本体不返工）：① 环 1 取证裁定（零产品码）：用自写零依赖探针在 C:/Temp/dabi-3028 复核达笔 3.0.28 的 image-assistant 契约（browser:image-assistant-shift 与 image-assistant 的 button-frame/button-input/track-button/measure-button/visible-cards/page-scroll/scroll-ready，识别 s.taobao.com/search 与 list.tmall.com/search_product.htm，DOM 锚点 data-itemid/data-nid/data-goods-id/data-item-id/data-product-id/img-wrapper/listMainPicWrapper/mainCard/listCard）与 commerce-access-punish 契约（域族 taobao.com/tmall.com/tmall.hk/alimama.com/1688.com，状态 RISK_ACCOUNT_PENALTY/UNAUTHORIZED_DATA_ACCESS/ACCESS_ABNORMAL/RESTRICTED/ESCALATABLE/INVALID_FILES），并对 ecclaw 现状取实测证据（browser-host 有无可用页面注入点、商品图 URL 可读性、canvas:import-media 能否吃本地图、Workbench 九宫格 wb-launch 条目常量位置），逐件裁定最小可行边界、确切写集与可机检验收判据，产出 docs/relay/stage-1-inventory.md；② 环 2 实施图片助手接画布闭环（新增 electron/main/browser-image-assistant.ts，并在 electron/preload/index.ts 与 electron/main/browser-host.ts 接线淘宝与天猫搜索页商品图采集与送画布，复用既有 canvas:import-media 落画布，零新增依赖、MCP 工具数恒 27、不得给宿主 MCP 面新增工具）；③ 环 3 实施电商账号处罚与访问风险检测（新增 electron/main/browser-commerce-penalty.ts，preload 侧检测与状态上报，Workbench 侧展示提示，状态取值与达笔七态对齐，拿不到站点即 fail-closed）；④ 环 4 实施可编辑工作台与新标签页应用列表（新增 src/lib/workbench-entries.ts 条目模型与持久化，src/views/Workbench.tsx 的 wb-launch 快捷入口由固定九宫格改为可增删改排序，条目上限 name 80 / url 8192 / entry 500 与达笔对齐，站点图标运行时取 favicon 不打包第三方商标素材，远程插件应用来源只做只读留位不伪造数据源）；⑤ 环 5 门禁全绿与收尾交接（既有门禁基线：ps-decode-selftest 26/0 或再现 26/3 环境性假红须如实标注不得改阈值、relay-capture-encoding-selftest.ps1 至少 215/0、.cjs 至少 206/0、fixture-guard 52/0、run-gui-suites-selftest 至少 162/0、regress-diff-selftest 185/0、relay-chain-guard --selftest 46/46、pnpm typecheck 与 pnpm build RC0、MCP 工具数 27、9223 listeners 0；新断言并入 tools/suites/phase153 至 phase155 的 e2e 套件与既有自测，不新建重叠套件、PS 捕获点普查基线恒为 8；台账两笔 patch + 放锁 + 交人工 commit 与 push 与活台账 move + README 第 5.187 节与第 8 节与目录行 181 改 182 + task.md 第一百五十六阶段；不跑全量 L1）；⑥ 贯穿全链硬约束：不改 docs/relay 下的 ps1 文件、AGENTS.md、CLAUDE.md、docs/relay/relay-runtime.json，零新增依赖，MCP 工具数恒 27，禁 git add -A 与 git add .，链环不做 git 写，5 个链前遗留 untracked 不提交也不删，9223 全程不碰。
- **push 裁决（如实记录）**：本轮用户**未**下达 push 指令 ⇒ **链内与激活会话均不做 git 写**；C38 的 commit / push / 活台账 move 全部列为环 5 交人工项，等用户明示。
- **前置实测（2026-12-07，激活会话亲核）**：
  - `git rev-parse HEAD origin/main` ⇒ 均为 `f69adb3bbf120bc29922435e66c4afb4fe593b7e`（C37 收官两笔已 push，HEAD 与 origin/main 一致）；
  - 工作树仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`），**不提交也不删**；
  - `docs/relay.json` **不存在**（C37 收官已 move）⇒ 起链不会被 exit 3 挡；
  - `docs/relay/.relay-watch.lock` 不存在 ⇒ 无看门狗在跑；
  - `node -v` ⇒ `v26.13.0`；`pwsh` 在 PATH（`C:\Users\Duanyi\AppData\Local\Microsoft\WindowsApps\Microsoft.PowerShell_8wekyb3d8bbwe\pwsh.exe`）；
  - 达笔 3.0.28 已装于 `D:\Program Files\dabi\`（`resources/app.asar` 43,903,546 B / 915 成员）；旧版对照基准 = `C:\Temp\ecclaw-verify\dabi-main.js`（3.0.20 全量快照 5,065,065 B）；探针装置见 `C:\Temp\dabi-3028\`（`asar-list.cjs` · `diff-members.cjs` · `token-diff.cjs` · `pair-diff.cjs` · `ctx.cjs` · `browser-diff.cjs`）；
  - 事实底座记忆 = `memory/ecclaw_dabi_3028_delta.md`（增量台账 + 探针装置 + 诚实边界）。

## 0. 背景与已知事实（实测，可复核）

### 事实 1 · 达笔 3.0.28 的画布契约逐条不变 ⇒ 画布本体不返工

`canvas:*` 通道**旧 50 条 / 新 50 条，逐条同名**；`CanvasPanel-*.js` 763,788 → 762,761 B（基本未变）；
`dist-electron/electron/canvas/host/main-runtime.js` 693,107 → 1,129,525 B，增量主体是**内联 Zod v4 校验层**，不是新画布功能。
⇒ ecclaw 画布阶段一/二/三、导出面板、编组、吸附等**一律不动**；本链只在画布入口侧接入新数据源。

### 事实 2 · 达笔 3.0.28 的电商增量落在浏览器线

浏览器通道旧 142 / 新 157（新增 15、删 2）。与本链相关的新增：

- **图片助手**：`browser:image-assistant-shift` + `image-assistant:{button-frame,button-input,track-button,measure-button,visible-cards,page-scroll,scroll-ready}`；
  主进程侧 `update` / `theme` / `button-tone` / `button-crop` / `action` / `port` / `preview-visible`。
  preload 识别 `s.taobao.com/search` 与 `list.tmall.com/search_product.htm`；页面侧 DOM 锚点含
  `data-itemid` / `data-nid` / `data-goods-id` / `data-item-id` / `data-product-id` /
  `img-wrapper` / `listMainPicWrapper` / `mainCard` / `listCard` / `mainPicAdaptWrapper`。
- **电商账号处罚 / 访问风险检测**：`browser:commerce-access-punish-{notice-detected,landing-detected,state}`；
  域族 `taobao.com` / `tmall.com` / `tmall.hk` / `alimama.com` / `1688.com`；
  状态常量 `RISK_ACCOUNT_PENALTY` / `UNAUTHORIZED_DATA_ACCESS` / `ACCESS_ABNORMAL` / `RESTRICTED` /
  `ESCALATABLE` / `INVALID_FILES` / `UNKNOWN`。
- **可编辑工作台**：`browser-workbench:{read,save,changed,begin-edit,end-edit}`；
  条目结构 `{id,name,description,icon,color,target:{kind:website|app,url|route}}`；
  上限 name 80 / url 8192 / **entry 500**；`BROWSER_NEWTAB_APP_ROUTES = {chat,files,schedule,skills}`。

### 事实 3 · ecclaw 现状落点（本链各环的锚点）

- 画布 IPC：`electron/main/canvas/index.ts` 已有 `canvas:import-media` / `canvas:media-data` /
  `canvas:create-from-text` / `canvas:export-document` 等；`electron/main/canvas/media.ts` 已有
  `importMediaFile` / `mediaDataUrl` / `resolveMediaPath` / `cropMediaFile` ⇒ **图片入画布的落点已存在，本链不新造画布通道**。
- 浏览器宿主：`electron/main/browser-host.ts`（89,633 B，主进程侧 IPC 宿主）；
  preload 桥在 `electron/preload/index.ts`（21,988 B）与 `electron/preload/browser-tab.ts`（582 B，转出口）。
- 快捷入口：`src/views/Workbench.tsx`（195,181 B）第 124 行附近为快捷入口常量数组（taobao / qianniu / sycm / dmp /
  alibaba_1688 / canvas / bi …），第 4843 行附近为 `wb-launch` 区块 ⇒ **固定九宫格的可编辑化落点已知**。
- 纯函数模块惯例：`src/lib/`（`tab-groups.ts` 34,000 B 等，类型注解齐全、无副作用、便于单测）。
- e2e 套件惯例：`tools/suites/phaseNNN-<slug>-e2e.cjs`（108 份，CDP 驱动）。

### 事实 4 · 本链的已知风险（诚实前置）

1. **页面注入可行性未验证**：淘宝搜索页的商品图采集需要页面内脚本上下文；ecclaw 浏览器是否提供可用注入点
   （`webContents.executeJavaScript` / preload 世界隔离策略）**尚未实测** ⇒ 环 1 必须先取这条证据，**不得先写代码**。
2. **反爬与登录态**：淘宝搜索页对未登录会话返回不同 DOM；采集逻辑必须**拿不到就 fail-closed**，不得靠猜。
3. **处罚检测的判定口径**：达笔是「站点侧检测」，ecclaw 无达笔的后端信号 ⇒ 环 3 只能做**页面侧自检**
   （命中已知处罚/异常文案或被拦截页特征），命中即报状态、**不自动处置**（不代替用户做任何店铺动作）。
4. **远程插件应用列表无后端**：只做只读留位，不伪造数据源。
5. 达笔侧全部结论为**静态观察**（解包 + 字符串/成员集合差分），**未启动达笔运行时**；若环 1 的运行时实证与静态结论冲突，**以运行时为准**并如实记录差异。

## 1. 基线（供本链起点核对，**勿沿用旧数**）

| 项 | 基线（C37 收官实测） |
|---|---|
| `relay-capture-encoding-selftest.ps1` | PASS 215 / FAIL 0 |
| `relay-capture-encoding-selftest.cjs` | PASS 206 / FAIL 0 |
| `fixture-guard --selftest` | 52 / 0 |
| `run-gui-suites-selftest` | PASS 162 / FAIL 0 |
| `regress-diff-selftest` | 185 / 0 |
| `relay-chain-guard --selftest` | 46 / 46 |
| `ps-decode-selftest` | **26 / 3**（3 红全在 `findPortOwnerDetail` 的 CIM owner 视图；**环境性假红族**；`.ps1` 禁改，**不以 35/0 上报**） |
| `pnpm typecheck` / `pnpm build` | RC 0 / RC 0 |
| MCP 工具数 | **27** |
| 9223 listeners | 0 |
| 全量 L1 | **未跑**；基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP |

## 2. C38 五环设计

### 环 1 · 取证裁定（**零产品码 / 零工具码改动**）

1. **达笔侧复核**（用 `C:\Temp\dabi-3028\` 现有探针，只读）：
   - `node ctx.cjs 'image-assistant|s.taobao.com|list.tmall.com' <解包后的 browser/preload/browser-tab.js>`
     取 image-assistant 的**完整常量表与 DOM 选择器**；
   - `node ctx.cjs 'RISK_ACCOUNT_PENALTY|UNAUTHORIZED_DATA_ACCESS|ACCESS_ABNORMAL|RESTRICTED|ESCALATABLE|INVALID_FILES' <主进程 runtime>`
     取处罚检测的**判定条件与状态语义**；
   - `node ctx.cjs 'browser-workbench|BUILTIN_ENTRIES|entry' <workbench 模块>` 取**可编辑工作台的条目模型与上限实现**；
   - 补解包（若需）只落 `C:/Temp/dabi-3028/`，**不写工作树**。
2. **ecclaw 现状探针**（只读）：
   - 用 `electron/main/browser-host.ts` 现有代码路径判定**页面注入点是否存在**（`webContents.executeJavaScript` /
     preload 是否在隔离世界 / 有无 `world` 参数）；**没有就如实写「不可行」并给替代方案**；
   - 判定**淘宝搜索页商品图 URL 的可读性**（能否从 DOM 读到 `img` 的 `src`/`data-src`）；
   - 判定 `canvas:import-media` 的**入参形态**（本地路径 / data URL / 远端 URL），确认图片入画布**不需要新画布通道**；
   - 判定 `src/views/Workbench.tsx` 快捷入口常量的**确切位置与现有持久化通道**（settings 顶层扁平键）。
3. **逐件裁定**：三件套各自的**最小可行边界**、**确切写集**、**可机检验收判据**、**明确的非目标**。
4. **写集登记**：append-only 登记五环写集（见 §3）。本链**零豁免**。
5. 产出 `docs/relay/stage-1-inventory.md`（⚠ 若已存在同名文件，先复制为 `stage-1-c37-inventory.md`，**复制不删原件**）。

### 环 2 · 图片助手接画布闭环（实施）

- **新增** `electron/main/browser-image-assistant.ts`：采集请求的解析与校验（域白名单 + 路径规范化）、
  图片落地（临时文件 → 交 `canvas:import-media`）、通道编排（`button-frame` / `track-button` / `action` 口径）。
- **改** `electron/preload/index.ts`（+ 必要时 `browser-tab.ts`）：页面侧只做**采集与按钮状态上报**，
  **不得**在 preload 里做业务判定；识别 `s.taobao.com/search` 与 `list.tmall.com/search_product.htm`（达笔口径）。
- **改** `electron/main/browser-host.ts`：接线新通道（命名与语义对齐达笔 `image-assistant:*`，**不复用**达笔的
  `browser:image-assistant-shift` 字面串以外的自造语义）。
- **改** `src/views/Workbench.tsx`：搜索页侧出现「取图送画布」入口 + 状态提示。
- **不改画布通道**：`electron/main/canvas/index.ts` **零改动**（复用 `canvas:import-media`）；若环 1 证明必须改，
  先在本环台账里写明并**只增不改**既有通道语义。
- **断言**：并入 `tools/suites/phase153-image-assistant-e2e.cjs`（CDP e2e）+
  `tools/relay-capture-encoding-selftest.cjs/.ps1` **只增断言**（不放宽、不删改既有断言；PS 捕获点基线恒 8）。
- **fail-closed**：采集不到 / 域名不在白名单 / 未登录 / 无商品图 ⇒ 不落盘、不写画布、给明确提示。

### 环 3 · 电商账号处罚与访问风险检测（实施）

- **新增** `electron/main/browser-commerce-penalty.ts`：状态机与上报（**只观测不处置**）。
- **改** preload / `browser-host.ts`：页面侧命中判定（对齐达笔七态常量；判定不到 ⇒ `UNKNOWN`）。
- **改** `src/views/Workbench.tsx`：账号侧提示（哪个 partition / 哪个域、什么状态、建议动作**由用户自己决定**）。
- **断言**：并入 `tools/suites/phase154-commerce-penalty-e2e.cjs`；用**离线夹具页**（不连真实淘宝）验证判定逻辑，
  避免把「真实处罚」当断言依赖。

### 环 4 · 可编辑工作台与新标签页应用列表（实施）

- **新增** `src/lib/workbench-entries.ts`：条目模型（`{id,name,description,icon,color,target:{kind,url|route}}`）+
  校验（name ≤ 80 / url ≤ 8192 / 条目 ≤ 500）+ 排序与持久化（settings **顶层扁平键**，遵守铁律 12）。
- **改** `src/views/Workbench.tsx`：`wb-launch` 由固定九宫格改为**可增删改排序**；图标**运行时取 favicon**，不打包第三方商标素材。
- **远程插件应用**：只做**只读留位**（模型可容纳 `kind=app` 条目，来源标为未接线），**不伪造数据源**。
- **断言**：并入 `tools/suites/phase155-workbench-entries-e2e.cjs`（条目上限、排序稳定性、坏数据回落缺省）。

### 环 5 · 门禁全绿与收尾交接

- **门禁**：`ps-decode-selftest`（26/0 或再现 26/3 环境性假红如实标注）· `relay-capture-encoding-selftest.ps1` **≥215**/0 ·
  `.cjs` **≥206**/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` **≥162**/0 · `regress-diff-selftest` 185/0 ·
  `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27** · 9223 listeners = 0。
- **收官总账** `docs/relay/stage-5-inventory.md`；若同名文件已存在，先复制归档为 `stage-N-c37-inventory.md`（**先 copy 再覆盖**）。
- **台账两笔 patch**：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：git commit + push（**禁 `git add -A` / `git add .`**）；活台账 move 腾位；
  README 目录行（181→182）+ 新 `## 5.187` + §8「当前状态（2026-12-07 · C38）」；`task.md` 第一百五十六阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得**起不存在的第 6 环。

## 3. 红线（本链专用）

- **写集（逐条列全）**：
  - **新增**：`electron/main/browser-image-assistant.ts` · `electron/main/browser-commerce-penalty.ts` ·
    `src/lib/workbench-entries.ts` ·
    `tools/suites/phase153-image-assistant-e2e.cjs` · `tools/suites/phase154-commerce-penalty-e2e.cjs` ·
    `tools/suites/phase155-workbench-entries-e2e.cjs`。
  - **改**：`electron/main/browser-host.ts` · `electron/preload/index.ts` · `electron/preload/browser-tab.ts` ·
    `src/views/Workbench.tsx` · `src/views/canvas/nodes.tsx`（仅在环 2 需要画布侧 UI 时）· `src/lib/tab-groups.ts`（仅在环 4 复用排序时）；
    `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` · `tools/suites/phase95-e2e.cjs`
    等既有套件 —— **一律只增断言**，不放宽、不删改既有断言，PS 捕获点普查基线恒为 **8**。
  - **文档/台账**：`docs/relay/stage-*-inventory.md` + `docs/relay/stage-*-c37-inventory.md` +
    `docs/relay/c38-stage{1,2,3,4,5}-{append,done}.json` + `docs/relay/next-relay-prompt.txt`。
  - `README.md`（§5.187 + §8 + 目录行 181→182）· `task.md`（第一百五十六阶段）—— **仅环 5**，依据本节逐字授权；其余根级文件禁改。
  - `docs/plan-relay-next34.md`（本文件）。
  - 台账 patch（只经 `docs/relay/relay-ledger.ps1` 闸门）。
  - **零新增依赖**（`package.json` 不改）；MCP 工具数恒 **27**（宿主 MCP 面不得新增工具）。
- **不改**：`docs/relay/relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `relay-watch.ps1` / `start-relay.ps1`
  **一个字节都不改** · `docs/relay/relay-runtime.json` · `tools/relay-*.cjs` · `tools/run-gui-suites.cjs` ·
  `AGENTS.md` · `CLAUDE.md` · `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` ·
  `electron/main/canvas/index.ts`（**默认零改动**，除非环 1 实证必须改且在本环台账写明）· 门禁阈值与白名单
  ⇒ **本链无写集豁免**。
- **只读**：达笔解包树（`C:\Temp\dabi-3028\`、`C:\Temp\ecclaw-verify\`）与达笔安装目录**全程只读**；
  临时产物只落 `C:/Temp/`；探针产物**不写工作树**。
- **诚实口径**：达笔结论为静态观察 ⇒ 运行时实证与静态结论冲突时**以运行时为准**并如实记录；
  采集/检测拿不到数据一律 **fail-closed**，不得用假数据或宽松判定凑绿。
- **安全口径**：图片落地只走白名单域 + 临时目录 + 既有 `canvas:import-media`；不下载任意用户 URL；
  处罚检测**只观测不处置**（不得代替用户执行任何店铺动作）。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**9223 全程不碰**；禁止无主静默 kill 进程。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字保留，随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
- 5 个链前遗留 untracked **不提交也不删**；`C:\Temp\dabi-3028\`、`C:\Temp\ecclaw-verify\`、`C:\Temp\c3*-*` 证据目录一律不删。

## 4. 起链（激活会话执行，B33 判定后）

**第 1 步 · 启动器**（不钉 `-Model`；`-PlanDoc` 传仓库相对路径；**不传** `-ExpectedHostProject`）：

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 5 -PlanDoc docs/plan-relay-next34.md -Runtime cc-haha -StageTitles "1. 取证裁定（达笔契约复核 + ecclaw 现状探针 + 三件套边界与写集登记）; 2. 图片助手接画布闭环（新增 browser-image-assistant + preload 与 host 接线 + 复用 canvas:import-media + phase153 断言）; 3. 电商账号处罚与访问风险检测（新增 browser-commerce-penalty + preload 检测与上报 + 账号侧提示 + phase154 断言）; 4. 可编辑工作台与新标签页应用列表（新增 workbench-entries + wb-launch 可增删改排序 + favicon 运行时取图 + phase155 断言）; 5. 门禁全绿与收尾交接（台账两笔 patch + 放锁 + 交人工 commit push 台账 move + README 5.187 与 8 与目录行 + task.md 第一百五十六阶段）"
```

**第 2 步 · 起第 1 环（经 supervisor，不是裸驱动）**

`start-relay.ps1` 退出码 0 后，从 `docs\relay\next-relay-prompt.txt` 的 `completionRule` 取出渲染后的命令（预期形如）：

```
node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock
```

以 **detached `Start-Process`** 起 supervisor（stdout → `C:\Temp\c38-link1-supervisor.log`，stderr → `.err.log`）：

```
Start-Process -FilePath node -ArgumentList @(
  'F:\soft\00selfmade\ecclaw\tools\relay-supervisor.cjs','--',
  '-Runtime','cc-haha',
  '-PromptFile','F:\soft\00selfmade\ecclaw\docs\relay\next-relay-prompt.txt',
  '-WorkspaceDir','F:\soft\00selfmade\ecclaw',
  '-Execute','-AdoptLock'
) -RedirectStandardOutput 'C:\Temp\c38-link1-supervisor.log' -RedirectStandardError 'C:\Temp\c38-link1-supervisor.err.log' -WindowStyle Hidden
```

随后**有界等待**（≤90s）核对：`relay-lock.ps1 -Action status` 的 holder = 本环 session id。
**supervisor 用 `spawnSync` 捕获驱动 stdout，只在驱动返回后才转发 ⇒ `RELAY_SPAWN_OK` 不会在链环运行期间出现在 supervisor stdout 日志里（C37 实测），日志为空不等于失败。**
确认后**立即结束本轮回复**，不要轮询链进度。
若起环失败（锁未 adopt / 进程秒退 / 退出码非 0）⇒ **不重试起环**，`relay-lock.ps1 -Action release` 后如实汇报，交人工。

## 5. 铁律提醒（沿用 C21–C37）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写；末环按 C28/C29 配方改为「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」须三证核对（台账该环 `done` + `c38-stageN-done.json` + 产物无占位残留标记）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`（+`bump_current_stage`/`next_session_id`）一笔；末环 `set_status=done` 与 `stage_done` 同笔。
- **探针先行**：每环先取实测证据再改码；达笔静态结论与运行时实证冲突时以运行时为准并如实记录。
- **本链不加第二套门禁阈值**；新断言并入既有套件（不新建重叠套件）。
- **push 未授权**：链内不做 git 写，环 5 交人工 commit/push/台账 move。

# 电商工具箱 E34：有数据态逐页肉眼观感（自造夹具 + 13 张有数据态 PNG 逐张人工过目）

> 本轮是**顺延批次 E34**，承接 E33 交接卡 §五 **第 1 条**（「把覆盖面从『未配置空态』推进到『有数据态』」）。**不新增产品功能**（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动、零新增 npm 依赖、宿主 MCP 工具数恒 **27**）。E33 诚实清单第 ④ 条明确写着「空态页面呈现的是『未配置态』不是『有数据态』⇒ 有数据态的排版观感本轮未覆盖」⇒ 本轮用**自造夹具**把主应用页面填上数据，逐页重拍并**逐张人工过目**。证据形态与 E24 / E30 / E33 一致（PNG 逐张打开看），**走截图不走 console 断言**（`AGENTS.md` 已写明「拿不到 webview console 是本项目的常态」）⇒ `innerText` 长度与 U+FFFD 计数只作**辅助记录**，不作验收判据。

## 一、背景与本轮选题

### 1.1 从哪来

- E33（`docs/ecommerce-integration/ec-33-report.md` §六 第 ④ 条）把主应用 11 页全部拍成 PNG 并逐张过目，结论是**渲染层健康**；但同一份诚实清单第 ④ 条自陈：那 11 页拍到的全是**空态**，**有数据态的排版观感仍未覆盖**。
- E33 报告 §九 给出四条候选，其中**第 1 条**是「零新授权即可推进」的那条：在隔离 user-data 里写入自造夹具，重跑逐页截图脚本，逐张过目有数据态 PNG，与空态逐页对照。
- 本轮即执行第 1 条。

### 1.2 本轮目标与判据

| 项 | 内容 |
| --- | --- |
| 目标 | 让主应用页面进入**有数据态**，检验「真实内容撑满版面」时的排版观感（卡片拥挤 · 长名截断 · 表格溢出 · 中文排版 · 图表布局） |
| 判据 | **逐张 PNG 打开人工过目**：中文无豆腐块 / 无乱码 / 无黑图 / 无布局塌陷 / 无控件重叠或截断 |
| 辅助记录 | `innerText` 长度与 U+FFFD（`\uFFFD`）计数，只记录不作为判据 |
| 对照 | 与 E33 的 11 张空态 PNG **逐页对照**（同页、同判据） |
| 红线 | 零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · 不跑真站套件（`phase3s` / `phase3q`）· 探针与证据只写 `C:\Temp\ecclaw-verify\` · 破坏性靶子必须是自造夹具 · GUI 动作走私有虚拟桌面（铁律 15）· **push 不在本轮授权内** · 禁 `git add -A` / `git add .` · `handoff-*.md` 不入库 · 接力 prompt 会话内直出不落盘 |

## 二、夹具机制（自造 · 隔离 · 可复现）

### 2.1 夹具写在哪

- 隔离 user-data 根：`C:\Temp\ecclaw-verify\e34-shots-userdata\`（**不碰真实 profile**，真实 `%APPDATA%` 下的 ecclaw 目录本轮零读零写）。
- 隔离下载目录：`C:\Temp\ecclaw-verify\e34-downloads\`。
- 私有虚拟桌面：`ecclaw-e34-shots`（主实例）/ `ecclaw-e34-shots-prime`（预热实例）。
- 夹具生成器：`C:\Temp\ecclaw-verify\e34-fixture.cjs`（**14,677 B**），仓外不入库（铁律 5）。

### 2.2 落盘顺序：先让应用自建骨架，再覆盖写夹具

夹具脚本**不**预先铺目录，而是：

1. 用仓内启动器 `tools/start-sandbox-electron.ps1` 起一次实例（预热 pid `38208`）⇒ 让应用自己创建 user-data 骨架（`openclaw\.openclaw\`、`platform-packages\`、`automation-scripts\`、`host-events\` 等）；
2. `taskkill` 掉预热实例；
3. 再覆盖写入 13 项夹具文件 ⇒ 避免应用启动初始化把预置的 `openclaw.json` / `ecclaw-settings.json` 冲掉。

`e34-fixture.json` 落盘 `ok: true` / `primeOk: true` / `written` 数组 13 项（逐项 `file` + `kind` 可回读）。

### 2.3 夹具清单（13 项，全部自造）

| # | 种类 | 落点 | 内容 |
| --- | --- | --- | --- |
| 1 | provider-config | `<userData>\openclaw\.openclaw\openclaw.json` | `models.providers` 写 `local-demo`（本地 OpenAI 兼容）+ `remote-demo`（远端 Anthropic 兼容），各带 `baseUrl` / `apiKey` / `api` / `models[{id,name}]` |
| 2 | provider-meta | `<userData>\ecclaw-settings.json` | `providerMeta.<id> = {label, defaultModel, local}`；`agents.defaults.model.primary = "local-demo/demo-chat-8b"` |
| 3 | platform-package | `<userData>\platform-packages\demo-shop\manifest.json` | `demo-shop` 1.2.0 · 2 页 · `runtime.cjs` · 2 份 docs 指针文件 |
| 4 | platform-package | `<userData>\platform-packages\demo-crm\manifest.json` | `demo-crm` 0.9.1 · 1 页 · `runtime.cjs` · 1 份 docs 指针文件 |
| 5 | automation-script | `<userData>\automation-scripts\demo-shop-sales-top.json` | 4 步 · 含 `variables[]` |
| 6 | automation-script | `<userData>\automation-scripts\demo-crm-lead-export.json` | 5 步 · 含 `variables[]` |
| 7 | library-file | `<state>\file-library\files\演示销量日报.csv` | 278 B · UTF-8 · 逗号分隔 |
| 8 | library-file | `<state>\file-library\files\演示渠道明细.csv` | 174 B · UTF-8 · 逗号分隔 |
| 9 | canvas-doc | `<state>\canvas\demo-board.json` | 版本 7 · 4 节点（1 group + 1 edge） |
| 10 | canvas-doc | `<state>\canvas\demo-flow.json` | 版本 3 · 2 节点 + 1 edge |
| 11 | host-events-fixture | `<userData>\host-events\fixture-events-2026-12-25.jsonl` | 12 条（observe 8 / approval 2 / page 2） |
| 12 | user-skill | `<state>\user-skills\demo-shop-ops\SKILL.md` | 带 frontmatter `description:` |
| 13 | user-skill | `<state>\user-skills\demo-crm-review\SKILL.md` | 带 frontmatter `description:` |

### 2.4 各格式的契约（逐条读仓内源码核实，非猜）

- **Provider 写盘契约** —— `electron/main/openclaw-config.ts` 全文读取 `models.providers.<id>`，只认 `baseUrl` / `apiKey` / `api` / `models`（`models` 项为 `{id, name?}`）；**显示名 / 默认模型 / 本地标记不在这里**，写 `<userData>\ecclaw-settings.json` 的 `providerMeta.<id>`；默认模型 = `agents.defaults.model.primary = "<id>/<model>"`；`writeConfig` 自动补 `gateway.mode='local'`，`writeProviderMap` 自动写 `models.mode='merge'`。
- **平台包协议** —— `electron/main/platform-package/protocol.ts` + `loader.ts` + `adapter.ts`：`schemaVersion=1`、`packageId`（`/^[a-zA-Z0-9_-]+$/`）、`displayName`、`version`（严格 semver）；`pages[]` 每项必填 `id` + `path`，可选 `type` / `docs` / `actions` / `automationActions`；**能力 id 必须点分三段**（`CAPABILITY_ID_RE = /^[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+){2}$/`）⇒ 夹具用 `demo-shop.home.exportList` 这类三段 id；**`automationActions ⊆ actions`**，否则报 error 级 `action_missing_handler`；`docs` 指针文件必须存在，否则 error 级 `docs_missing`；声明 `runtime` 则 `runtime.cjs` 必须存在；包根 = `paths.localPackagesDir()` = `<userData>\platform-packages`，直布局 `<root>\<packageId>\manifest.json`。
- **自动化脚本** —— `electron/main/automation-scripts.ts`：目录 `paths.localAutomationScriptsDir()` = `<userData>\automation-scripts`；JSON 形状 `{id, platform, name, description, startUrl, variables:[{key,label,type,required,placeholder}], steps:[{action,description,duration,timeout,params}]}`；`id` 须 `/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/`；`steps` 非空；步骤动作白名单 `wait / click / scroll / waitForNavigation / execute / assertPageState / saveMarkdown`；`variables[].key` 须 `/^[A-Za-z0-9_.-]+$/`。
- **文件库** —— `electron/main/library.ts`：扁平目录 `paths.fileLibraryDir()` = `<userData>\openclaw\.openclaw\file-library`，实体文件落在 `files\<base>.<ext>`。
- **画布** —— `electron/main/canvas/store.ts`：`<state>\canvas\<documentId>.json`，`documentId` 须 `/^[A-Za-z0-9_-]{1,64}$/`；节点 `{id, type:'text'|'image'|'group', position:{x,y}, data:{title?,text?,mediaCode?…}, parentId?, width?, height?}`；text 节点 data 为 `{title, text}`（`src/views/Canvas.tsx:820`）；列表按 `updatedAt` 倒序。
- **宿主事件** —— `electron/main/host-events.ts`：`<userData>\host-events\events-YYYY-MM-DD.jsonl`；事件形状 `{seq, kind:'observe'|'approval'|'page', packageId?, pageId?, observationId?, value?, at}`（`electron/shared/types.ts:539`）。
  **夹具专用命名空间**：`FIXTURE_FILE_RE = /^fixture-events-(\d{4}-\d{2}-\d{2})\.jsonl(\.gz)?$/` ⇒ 读路径（回放 / 汇总 / 导出 / 概况）照常可见，而**宿主自己永不写、不压、不删**这个文件 ⇒ 夹具零污染、宿主行为不受扰。
- **技能** —— `electron/main/library.ts` `listSkills`：`<state>\user-skills\<name>\SKILL.md`（origin = `user`）+ `<state>\skills\<name>\SKILL.md`（origin = `managed`）；frontmatter 匹配 `/^---\n([\s\S]*?)\n---/`，`description:` 走 `/^description:\s*(.+)$/m`。
- **路径总表** —— `electron/main/paths.ts`：`openclawStateDir()` = `<userData>\openclaw\.openclaw`；`openclawConfigFile()` = `<state>\openclaw.json`；`userSkillsDir()` = `<state>\user-skills`；`managedSkillsDir()` = `<state>\skills`；`localPackagesDir()` = `<userData>\platform-packages`；`bundledPackagesDir()` = `<appPath>\resources\platform-packages`；`localAutomationScriptsDir()` = `<userData>\automation-scripts`；`automationRunsFile()` = `<state>\automation-runs.json`；`fileLibraryDir()` = `<state>\file-library`；`canvasDir()` = `<state>\canvas`；`workspaceDir()` = `<state>\workspace`；`host-bridge.json` = `<state>\host-bridge.json`。

## 三、取证机制

### 3.1 运行时与四道隔离

- 被测物 = **用户级安装件** `C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe`（**249,788,928 B**，与 E29 / E30 / E33 基线同值）。
- 四隔离 = 私有桌面 `ecclaw-e34-shots` + 隔离 user-data `C:\Temp\ecclaw-verify\e34-shots-userdata` + 隔离下载目录 + CDP 端口 **9414**（主实例 pid `43880`；补拍「事件汇总」区块的实例 pid `105032` / 端口 **9415**）。
- 启动器 = **仓内** `tools/start-sandbox-electron.ps1`（参数 `[port] [desktopName] [downloadsDir] [userDataDir] [exeOverride]`，第 5 参直接跑安装件 exe）⇒ **方法固化在仓内、可跨机复现**；启动器自带 `ECCLAW_SANDBOX=1`（窗口不激活）+ `CreateDesktop` + `CreateProcess(lpDesktop)` ⇒ GUI 全程不接触用户交互桌面（铁律 15 合规）。
- 收尾 `taskkill /F /T` 杀实例。

### 3.2 截图器

`C:\Temp\ecclaw-verify\e34-pageshots.cjs`（**8,014 B**，基于 E33 截图器复刻、换端口与目录名）：逐页点 `act-<key>` ⇒ 等 `.active` ⇒ sleep ⇒ `Page.captureScreenshot` 存 PNG ⇒ 顺带取 `innerText` 长度与 U+FFFD 计数 ⇒ 收尾杀实例。

实跑 `e34-pageshots.json`：**`ok: true`** / `instancePid: 43880` / `cdpPort: 9414` / `desktop: ecclaw-e34-shots` / `shots` **13 条，全部 `clicked: true` + `active: true`，全部 `replacementChars: 0`**，全部 PNG **bytes > 1000**。

### 3.3 相对 E33 的三处增强

1. **文件库页**：自动点开「演示销量日报」条目（`button.link`，按文件名文本精确匹配）⇒ 右侧出现**表格预览**而非空占位。
2. **宿主事件页**：点「回放」后截图（`page-host-replay.png`）⇒ 逐条事件行真实渲染。
3. **宿主事件页**：点「汇总」后截图（`page-host-summary.png`）⇒ 汇总区块真实渲染。
4. **补拍汇总区块**（`C:\Temp\ecclaw-verify\e34-host-summary-shot.cjs`，**5,250 B**）：汇总区块在首屏**折叠下方**、首屏拍不到 ⇒ 另起实例（pid `105032` / 端口 9415）用 `h3` 文本包含「事件汇总」的 `scrollIntoView({block:'start'})` 后截图 + 取 `.editor` `innerText` 作文本取证 ⇒ `page-host-summary-block.png`（**156,267 B** / `replacementChars: 0`）。

## 四、逐页肉眼过目结果（E33 空态 → E34 有数据态）

### 4.1 总表

| 页 | E33 空态（字节 / 字符） | E34 有数据态（字节 / 字符） | 逐张人工过目结论 |
| --- | --- | --- | --- |
| 桌面工作台 | 141,150 / 443 | 142,471 / 452 | ✅ 通过（本就有内容：淘宝 / 千牛 / 生意参谋页签 + 快捷入口） |
| 对话 | 70,382 / 124 | 71,766 / 133 | ✅ 通过（**页面仍空态**，但状态栏已变 `默认模型 demo-chat-8b` / `文件库 2 项` ⇒ 配置生效可见） |
| 大模型 | 113,081 / 362 | 188,301 / 683 | ✅ 通过（**2 个 Provider 卡片**，含「已配密钥」「本地」标签与默认模型标记） |
| 技能 | 254,992 / 1,803 | 248,625 / 1,940 | ✅ 通过（**2 个用户技能** + 托管技能，描述中文正常） |
| 平台包 | 262,319 / 1,539 | 272,573 / 1,775 | ✅ 通过（**演示店铺 1.2.0 / 演示 CRM 0.9.1** + 内置包 + 能力探测卡片） |
| 自动化脚本 | 272,702 / 1,650 | 281,036 / 1,687 | ✅ 通过（**2 个本地脚本** + 8 个内置脚本；脚本目录指向隔离目录 ⇒ 隔离生效） |
| 文件库 | 49,308 / 72 | 134,803 / 529 | ✅ 通过（**2 个 CSV 条目 + 右侧表格预览**，编码识别 UTF-8 · 分隔符逗号） |
| 宿主事件（首屏） | 175,054 / 949 | 176,375 / 962 | ✅ 通过（「持续观察」「增量事件流」仍空，但**落盘概况 12 条 / 2.3 KB** 已显示） |
| 宿主事件·回放 | 未拍 | 174,907 / 1,904 | ✅ 通过（「**命中 12 条**」+ 逐条 observe 事件行） |
| 宿主事件·汇总 | 未拍 | 174,909 / 2,262 | ✅ 通过（按平台包 / 按类型 / 按天 三栏聚合） |
| 宿主事件·汇总区块（补拍） | 未拍 | 156,267 / — | ✅ 通过（`按平台包 demo-shop 12 条` · `observe=8 · approval=2 · page=2` · `2026-12-25 12 条` · 时间序列柱状图正常） |
| 画布 | 102,141 / 221 | 186,191 / 343 | ✅ 通过（**2 个画布文档**，节点中文正常） |
| 帮助 | 291,749 / 4,172 | 293,157 / 4,181 | ✅ 通过（与 E33 同） |
| 设置 › 常规 | 158,482 / 678 | 170,135 / 738 | ✅ 通过（与 E33 同；字节数增大与本地新增 2 个平台包一致 —— **推断**） |

**汇总**：**14 张 PNG 全部逐张人工过目，14/14 通过**；判据五项（中文无豆腐块 / 无乱码 / 无黑图 / 无布局塌陷 / 无控件重叠或截断）**全数满足**；U+FFFD 计数 **全 0**；**本轮 0 处红点、0 处排版观察**（E33 有 3 处窄按钮换行 / 竖排标注，本轮换行处在有数据态下同样正常，未升级为红点）。

### 4.2 逐页要点

1. **桌面工作台** —— 淘宝 / 千牛 / 生意参谋三个标签页 + 快捷入口卡，全中文；与 E33 基本同值（该页本就有内容，非夹具填充目标）。
2. **对话** —— **仍空态**「还没有对话。先在『大模型』页配置一个 Provider，再启动内核。」；但底部状态栏由 E33 的 `默认模型 未设置` / `文件库 0 项` 变为 **`默认模型 demo-chat-8b` / `文件库 2 项`** ⇒ 夹具的 Provider 配置与文件库夹具**确实被应用读到了**。
3. **大模型** —— 2 个 Provider 卡片：**本地演示模型（OpenAI 兼容）**（2 个模型 · 默认 demo-chat-8b，带「已配密钥」「本地」标签）+ **远端演示服务（Anthropic 兼容）**（2 个模型 · 默认 demo-text）；卡片、徽标、默认模型标记排版正常。
4. **技能** —— `demo-crm-review` / `demo-shop-ops` 两个用户技能（标「用户」）排在托管技能之前，描述中文正常，YAML 编辑器区域正常。
5. **平台包** —— 本地段含 **演示 CRM 平台包 0.9.1** 与 **演示店铺平台包 1.2.0**，与内置包（1688 / 抖音 / 千牛搜推 / 淘宝天猫 / 观察器示例包 / 写操作示例包）并列；能力探测卡片正常渲染。
6. **自动化脚本** —— **演示 CRM 线索导出（本地 · 5 步）**、**演示店铺销量榜抓取（本地 · 4 步）** + 8 个内置脚本；页面显示脚本目录 `C:\Temp\ecclaw-verify\e34-shots-userdata\automation-scripts` ⇒ **隔离目录确实生效**，未污染真实 profile。
7. **文件库** —— `演示销量日报.csv`（278 B）/ `演示渠道明细.csv`（174 B），标「CSV 预览」；点开后右侧渲染**表格**，并显示「编码识别 UTF-8 · 分隔符 逗号」⇒ E33 的「无文档可预览」空占位已被真实内容替换。
8. **宿主事件（首屏）** —— 「持续观察」与「增量事件流」两块**仍为空**（内存流不从磁盘回填，见 §七 第 ③ 条）；但**落盘概况**已显示「当前 12 条，覆盖 1 天，占用 2.3 KB（明文 1 个分片 / 归档 0 个）」⇒ 磁盘夹具被读路径看到。
9. **宿主事件·回放** —— 点「回放」后显示「**命中 12 条**」，逐条列出 `#1 demo-shop home obs-demo-001` 等事件行，序号与内容对齐。
10. **宿主事件·汇总** —— 三栏聚合齐备：**按平台包** `demo-shop 12 条`（含 `seq #1 → #12` 时间范围与 `observe=8 · approval=2 · page=2`）；**按类型 / 按天** `observe 8 条` / `approval 2 条` / `page 2 条` / `2026-12-25 12 条`；**时间序列趋势** `粒度：按天 · 1 个点 · 峰值 2026/12/25 08:00:00（12 条）`，柱状图坐标轴（0 / 6 / 12）与日期标签正常，无溢出。
11. **画布** —— 侧栏列出 **演示运营看板（4 节点）** 与 **演示采集流程（2 节点）**，主区标题 `演示运营看板 · 版本 7 · 4 个节点`；节点中文正常。
12. **帮助 / 设置** —— 与 E33 同（长文档目录与 9 个设置分组渲染正常）。

### 4.3 跨页共性

- **状态栏在 14 张图上完全一致**：`内核未启动` · `默认模型 demo-chat-8b` · `文件库 2 项` · `待确认 0` · `MCP 27` · `v0.2.0` ⇒ 夹具只影响业务数据区，不影响运行时底座读数，与干净态自洽。
- **中文渲染全程正常**：夹具里所有中文名（演示店铺平台包 / 演示运营看板 / 演示销量日报 / 演示 CRM 线索导出）均正常显示，U+FFFD 计数全 0。
- **长内容未见截断**：能力 id（`demo-shop.home.exportList` 这类三段式）、CSV 表头、画布文档名、事件汇总键名均完整可见。
- **无黑图、无布局塌陷、无控件重叠**：14 张全部通过。

## 五、结论

1. **E33 诚实清单第 ④ 条缺口已闭合**：主应用页面的**有数据态**排版观感本轮已覆盖并逐张过目通过 —— 此前只有空态。
2. **夹具路径成立且可复现**：13 项夹具全部由应用真实读入（Provider / 平台包 / 自动化脚本 / 文件库 / 画布 / 技能 / 宿主事件七类），无一被应用忽略或清掉；其中文件库与自动化脚本页**直接显示隔离目录路径**，是隔离生效的硬证据。
3. **两处「有数据态仍不可得」已定性为环境限制，不是缺陷**（详见 §七 第 ①② 条）。
4. **零断言变更**：三项门禁与 E33 终值**恒等** ⇒ 按铁律 23 **门禁基线不加节**（`docs/relay/c46-gate-baseline.md` 本轮**未动**）。
5. **零产品代码改动**：本轮只新增仓内报告 + README + task.md 三处台账。

## 六、本轮改动范围

| 类别 | 路径 | 状态 |
| --- | --- | --- |
| 新增（仓内） | `docs/ecommerce-integration/ec-34-report.md` | 本报告 |
| 改（仓内） | `README.md`（§5.247 + L269 索引行）· `task.md`（第二百五十五阶段） | 台账 |
| 未改 | `docs/relay/c46-gate-baseline.md` | 零断言变更 ⇒ 按铁律 23 不加节 |
| 未改（产品代码） | `src/**` · `electron/**` · `resources/**` · `tools/**` · `electron-builder.yml` · `package.json` · `electron.vite.config.ts` | **一字未动** |
| 仓外（不入库，铁律 5） | `C:\Temp\ecclaw-verify\e34-fixture.cjs` · `e34-pageshots.cjs` · `e34-host-summary-shot.cjs` · `e34-fixture.json` · `e34-shots\`（14 张 PNG + 2 份 JSON）· `e34-shots-userdata\` · `e34-downloads\` | 证据 |

## 七、诚实清单

① **已入库记录见交付物回执 / 未 push**（push 属对外发布类不可逆动作，无授权不做）；② **对话页仍拿不到有数据态** —— `openclaw` CLI **不在 PATH**（`Get-Command openclaw` 无输出）⇒ 无内核产生消息，且 `api.chat.history` 仅内存 Map、不落盘 ⇒ **对话区首屏恒为空态**，只能以状态栏 `默认模型 demo-chat-8b` / `文件库 2 项` 证明配置生效 ⇒ **非产品缺陷，是环境缺口**；③ **宿主事件页「增量事件流」首屏仍空** —— `listHostEvents` 只读内存环形缓冲，进程启动时**不由磁盘回填** ⇒ 本轮有数据的是「历史回放」「事件汇总」「落盘概况」三块（靠 `fixture-events-*.jsonl` 走磁盘读路径），**「增量事件流」这一块的磁盘回填行为本轮未覆盖**；④ **辅助记录不等于验收**（`innerText` 长度与 U+FFFD 计数仅辅助，判据是逐张 PNG 人工过目）；⑤ **本轮跑的是用户级安装件**，不是机器级安装件实例（E30 Step H 已实测两者界面载荷同源，但机器级实例本轮未跑）；⑥ **电商 7 页签未重做**（E30 已覆盖，避免重复取证）；⑦ **未覆盖**页内二级抽屉 / 对话框 / 弹层 / 错误态 / 加载态（与 E33 同）；⑧ **夹具写盘契约按源码逐条核实**，但**未对平台包 `runtime.cjs` 做真实调用**（只验到包被加载、页面与能力探测卡片正常渲染）；⑨ 本轮**未出包**（复用 E29 / E30 已在 `release\` 的两个包）；⑩ **未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 触发条件；E31 已跑 122 套并登记于 c46 §五十五）；⑪ **未跑真站套件**（`phase3s` / `phase3q`，需真站凭据）；⑫ **UAC 提权弹框本体仍未验**（`EnableLUA=0` + 无标准用户 + 无 VM 实例 ⇒ 权限类未授权，延后，**非产品缺陷**，与本轮任务无关）；⑬ **机器级装的多用户并存真实登录仍未验**（建账户 = 权限类，延后）；⑭ **夹具生成器 / 截图器 / 补拍脚本在 `C:\Temp\ecclaw-verify\`**（铁律 5）⇒ **不在版本库**，跨机复现需按本报告 §二 的契约重新落盘；仓内只留**方法、判据与结论**；⑮ **设置页字节数增大与新增 2 个平台包一致属推断**（未逐字核对「已装 N 个平台包」文案）；⑯ 零断言变更 ⇒ **门禁基线不加节**；⑰ **未读别的项目的交接卡**，全部结论只写进本仓库 `docs/` 与 `task.md`。

## 八、门禁

| 门禁 | 命令 | 本轮实测 | 与 E33 对比 |
| --- | --- | --- | --- |
| 出包一致性自测 | `node tools/out-consistency-check.cjs --selftest` | **PASS=99 / FAIL=0**（exit 0） | 恒等 |
| GUI 套件自测 | `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0，权威行「自测结果：PASS 219 / FAIL 0」） | 恒等 |
| 电商族自测 | `node tools/ecommerce-selftest.cjs` | **PASS=1574 / FAIL=0 / WARN=3**（exit 0，WARN 3 = E1 既有 `prompts:*reconstructed_diff`） | 恒等 |

⇒ 三项**恒等** ⇒ **零断言变更** ⇒ 按铁律 23 **门禁基线不加节**（`docs/relay/c46-gate-baseline.md` 未动）。

宿主 MCP 工具数 = **27**（`resources/mcp/host-server.mjs` 的 TOOLS 数组内 4 空格缩进 `name:` 条目，盘上回读）⇒ 与 E29 / E30 / E33 **恒等**。

## 九、交付物与证据路径

### 9.1 交付物（仓库内，入库）

- `docs/ecommerce-integration/ec-34-report.md`（**新增**，§一–§十）
- `README.md`（**§5.247** + L269 索引行）
- `task.md`（**第二百五十五阶段**）
- 交接 `handoff-ecclaw-ecommerce-e34-2026-12-25.md`（仓库根，**gitignored 不入库**）；接力 prompt 会话内直出，不落盘。

### 9.2 证据路径（仓外，`C:\Temp\ecclaw-verify\`，不入库）

- `e34-fixture.cjs`（14,677 B）· `e34-pageshots.cjs`（8,014 B）· `e34-host-summary-shot.cjs`（5,250 B）· `e34-fixture.json`
- `e34-shots\page-*.png`（**14 张**）· `e34-shots\e34-pageshots.json` · `e34-shots\e34-host-summary-block.json`
- `e34-shots-userdata\`（隔离 user-data，含 13 项夹具）· `e34-downloads\`

## 十、下一棒建议（E35）

### 第 1 条（推荐，零新授权即可推进）：把「有数据态取证」仓内化成一键复现套件

E34 的三个脚本（夹具生成器 + 截图器 + 汇总补拍器）**只活在 `C:\Temp\ecclaw-verify\`**（铁律 5 ⇒ 不入库），跨机复现要照 §二 的契约重写一遍，且第 ① ③ 两条诚实清单（对话页内核缺失 / 增量事件流不回填）也写死在仓外。⇒ 下一步把它们固化进仓内 `tools/`（如 `tools/e35-data-fixture.cjs` + `tools/e35-data-pageshots.cjs`），并补一条**契约自检**（能力 id 三段式 · `automationActions ⊆ actions` · docs 指针存在 · `fixture-events-*.jsonl` 命名空间 · 夹具落在隔离 user-data 内），使「有数据态逐页肉眼观感」成为**一条可重复执行、可跨机复现的验收通道**，同时把诚实清单第 ⑭ 条从「脚本在仓外」升级为「通道在仓内」。
（注意：这是 `tools/**` 改动 ⇒ 会触发 `AGENTS.md` 的 L1 全量回归触发条件，需按家规执行。）

### 第 2 条（需用户授权才可做）：UAC 弹框实测三步

沿用 E32 作业单与环境缺口结论，仍卡在「造得出中完整性令牌的标准用户」与「一台可清干净重装的机器」两个硬前提 ⇒ 属权限类动作，未授权不做。

### 第 3 条（可选，需外部条件）：真站套件 `phase3s` / `phase3q` 端到端回归

需真实店铺凭据与网络条件，本轮不具备 ⇒ 继续延后。

### 第 4 条（可选，需裁决）：把「增量事件流」补上磁盘回填

E34 诚实清单第 ③ 条暴露的口径缺口：`listHostEvents` 只读内存流，进程重启后磁盘上的 `events-*.jsonl` 不会回填到「增量事件流」区块。是否补这条能力属**产品行为变更**，需用户裁决后再动。

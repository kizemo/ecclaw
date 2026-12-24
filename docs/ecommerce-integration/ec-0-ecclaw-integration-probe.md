# E0 动作 4 · ecclaw 接线面探针报告

> 计划来源：`docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md:152-160`（E0 动作 4 的 8 个问题）
> 探针方式：只读一手阅读（`read` / `grep` / `glob` + 只读 PowerShell 计量），未跑构建、未跑测试、零 git 写、零产品代码改动。
> 证据口径：本文所有 `路径:行号` 均为当前工作区盘上文件的真实行号（2026-12-22 读取）。
> 本文是唯一写入产物；目录 `docs/ecommerce-integration/` 由本次新建。

---

## 1. 平台包：发现 / runtime 加载 / `pages[]` 校验 / 新增包是否自动进入目录

### 1.1 发现与目录
- 两个包根目录，顺序 = 优先级（后者同 id 覆盖前者）：
  - 内置：`electron/main/paths.ts:28-29`（`app.getAppPath()/resources/platform-packages`，可用 `ECCLAW_PACKAGES_DIR` 覆盖）
  - 本地：`electron/main/paths.ts:31-33`（`<userData>/platform-packages`，可用 `ECCLAW_LOCAL_PACKAGES_DIR` 覆盖）
  - 组装：`electron/main/platform-packages.ts:41-46`（`bundled` 在前、`local` 在后）
- 对外入口（旧形状）：`listPackages()` `electron/main/platform-packages.ts:49-51`、`matchPackages(hostname)` `:57-59`、`readPackageDoc()` `:62-64`；真源已收敛到新协议：
  - 扫描/校验真源 = `electron/main/platform-package/loader.ts`（说明见 `electron/main/platform-packages.ts:10-17`）
  - 匹配真源 = `electron/main/platform-package/site-match.ts`（`adapter.ts:11-14`）
- 扫描是**动态目录扫描**：`loadPackagesFromRoot()` 直接 `readdirSync(root)`，仅跳过 `index.json` / `index.json.prev` / `retry-state.json`（`electron/main/platform-package/loader.ts:246-268`，跳过清单见 `:258`）。
- 包目录解析支持直布局与版本化布局：`<id>/manifest.json` 或 `<id>/current.json → <id>/<version-dir>/manifest.json`，另有字典序最大版本退化路径（`loader.ts:76-106`）。
- 注册表 `<root>/index.json` 可选；读不到注册表不报错，`match`/`matchPriority` 退化为用 `manifest.match`（`loader.ts:156-165`、`readPackageRegistry` `:271-287`）。
- 合并：多个根目录同 `packageId` 后者覆盖前者、按 `packageId` 排序（`adapter.ts:70-84`）；`ok=false` 的包不参与站点匹配（`adapter.ts:167`）。
- 远端仓库安装落本地版本化目录并写 `current.json`：`electron/main/package-repository.ts:240-309`（目标路径 `:294-296`、`current.json` 写入 `:298-303`）。

### 1.2 runtime 如何加载与能力探测
- runtime 文件解析：`runtimeFile()` 取 `manifest.runtime ?? 'runtime.cjs'`，并**拒绝含 `/`、`\`、`..` 的名字**，拼在包目录下且要求文件存在（`electron/main/platform-runtime.ts:153-159`）。
- 探测在**独立子进程**进行：`spawn(process.execPath, ['-e', PROBE_SCRIPT, runtimePath], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } })`，20s 超时（`platform-runtime.ts:106-151`）。
- 探测脚本先注入 `globalThis[Symbol.for('com.dabiai.plugins.sdk')]` 空壳（`platform-runtime.ts:37-40`），再用 `createRequire(runtimePath)(runtimePath)` 加载 CJS（`:43-48`），从导出对象（或 `.default` / 值里第一个像包的对象）取：
  - `manifest`、`tools[]`（name/label/description/parameters）、`pages[]`（id、`actions` 的键、`automationActions` 的键、`observations(stub)` 返回的 id）、`dataQueries` 的键（`platform-runtime.ts:54-91`）。
- 结果按 `包id@版本` 缓存（`platform-runtime.ts:161-193`）；`loadAllCapabilities()` 遍历 `listPackages()`（`:195-198`）。
- **真正执行动作**时同样在独立子进程加载 runtime：`RUNNER_SCRIPT`（`electron/main/platform-actions.ts:72-292`）注入带 RPC 的 SDK 后加载包（`:159-191`），页面求值经 IPC 回主进程 `host.eval`（`:360-366`）；动作查法：先找 `pages[].actions[target]` 或 `pages[].automationActions[target]`（`:269-274`、`:283-288`），旧契约 `tools[] + execute(name,args)`（`:275-280`），`dataQueries` 走 `buildExpression()` 产出表达式后主进程在页面执行（`:195-203`、`:745-768`），`extract` 走 `page.extract(ctx)`（`:254-268`），`observe` 走 `page.observations/observe`（`:205-253`）。

### 1.3 `pages[]` 协议如何校验（`electron/main/platform-package/protocol.ts`）
`validatePackageManifest()`（`:88-222`）逐项，fail-closed（`hasError` 为真则 `ok=false`，`:203-221`）：

| 项 | 规则 | 证据 |
|---|---|---|
| `schemaVersion` | 必须严格等于 `PACKAGE_PROTOCOL_VERSION = 1` | `protocol.ts:21`、`:99-102` |
| `packageId` | 非空且匹配 `/^[a-zA-Z0-9_-]+$/` | `protocol.ts:70`、`:104-109` |
| `displayName` | 非空字符串 | `protocol.ts:111-113` |
| `version` | 严格 semver 正则 | `protocol.ts:72`、`:115-119` |
| `platform` | 可选，给了必须非空 | `protocol.ts:121-123` |
| `sites` | 可选，字符串数组；**永不参与匹配**（仅展示） | `protocol.ts:125-129`、`:17-18`；匹配实现 `site-match.ts:71-77` |
| `match` | 可选，非空字符串数组 | `protocol.ts:131-135` |
| `matchPriority` | 可选，必须有限数 | `protocol.ts:137-139` |
| `minClientVersion` / `runtime` | 可选，给了必须非空 | `protocol.ts:141-147` |
| `pages` | 必须是数组 | `protocol.ts:150-152` |
| `pages[i].id` / `.path` | 必须非空字符串 | `protocol.ts:159-166` |
| `pages[i].type` / `.docs` | 可选，给了必须非空 | `protocol.ts:167-172` |
| `pages[i].actions` / `.automationActions` | 能力 id 必须是**点分三段**（`CAPABILITY_ID_RE = /^[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+){2}$/`）；重复只 warning | `protocol.ts:74`、`:224-247`（重复 `:241-243`） |
| 双表口径 | `automationActions` 里每个能力必须也在 `actions` 里，否则 error `action_missing_handler` | `protocol.ts:179-187`、说明 `:12-16` |
| `pages[i].docs` 缺失 | 仅 warning `page_docs_missing` | `protocol.ts:188-190` |

`loader.ts` 再补 IO 级校验（`loadPackageDir` `:123-229`）：
- `docs` 指针不得越出包目录（error `docs_pointer_escape`，`:174-183`）；
- 声明了 `docs` 但文件不存在 = error `docs_missing`（`:188-193`）；空文件 = warning `docs_empty`（`:194-200`）；
- 声明了 `runtime` 但文件不存在 = error `runtime_missing`（`:216-225`）；
- `ok = 没有任何 error`（`:227-228`）。

### 1.4 新增包是否自动进入目录
**是，自动进入**（无硬编码包清单）：只要在 `resources/platform-packages/<任意目录>/`（本地同理）放入含合法 `manifest.json` 的目录，下次 `listPackages()` / `loadPackagesFromRoot()` 就会扫到（`loader.ts:246-268`、`adapter.ts:55-84`、`platform-packages.ts:41-51`）。不需要 `index.json`；若要注册表级 `match` 或 `matchPriority` 才写根 `index.json`（`loader.ts:156-165`）。
既有样例结构（照此新增）：`resources/platform-packages/taobao/manifest.json:1-39`（`schemaVersion`/`packageId`/`version`/`match`/`pages[]`，每页带 `docs`、`actions`、`automationActions`）、`resources/platform-packages/taobao/runtime.cjs:141-265`（`pages = [{id, match, actions{}, automationActions{}, extract?}]`）、`resources/platform-packages/taobao/runtime.cjs:267`（`module.exports = { manifest, tools, execute, pages, ... }`）、站点文档在 `resources/platform-packages/taobao/docs/tx/taobao/*.md`。
> 注意：`packages[].actions` 名字与 runtime 页对象里的键必须一一对应（`protocol.ts:12-16` 双表口径；执行时 `platform-actions.ts:269-274` 在 pages 的 actions/automationActions 键里找）。`runtimeFile()` 不接受带路径分隔符的 `runtime`（`platform-runtime.ts:156`），所以入口建议平铺为 `runtime.cjs`。

---

## 2. 内置技能 `resources/skills/*` 的发现与注入、占位符替换

### 2.1 事实：没有通用「内置技能扫描/注入」，只有画布专用安装器
- 盘上 `resources/skills/` 目前只有 `resources/skills/canvas/SKILL.md`（目录实测仅 `canvas`）。
- `paths.bundledSkillsDir()` 定义在 `electron/main/paths.ts:19-20`（`app.getAppPath()/resources/skills`），但全仓除该定义外**没有任何调用点**（grep `bundledSkillsDir` 仅命中 `paths.ts:20`）。
- 真正被 openclaw 扫描的是托管技能目录 `<state>/skills`（`paths.managedSkillsDir()`，`electron/main/paths.ts:21-23`，可用 `ECCLAW_SKILLS_DIR` 覆盖）与用户自建 `<state>/user-skills`（`:24-25`）；`listSkills()` 只读这两处（`electron/main/library.ts:32-46`），启动 `ensureDirs()` 只建这两个目录（`electron/main/index.ts:198-207`）。
- `electron/main/package-skills.ts` **不是**处理 `resources/skills/*` 的：它把平台包 runtime 探测出的能力目录**生成**为托管技能 `<state>/skills/<packageId>/SKILL.md`（`package-skills.ts:12-27`、`:174-199`），并在包内带 `docs/` 时整目录拷入技能目录（`:184-188`）。

### 2.2 内置技能如何被落盘：`electron/main/canvas/skill.ts` 是唯一先例
- 模板路径写死：`app.getAppPath()/resources/skills/canvas/SKILL.md`（`canvas/skill.ts:44-47`）；随包 CLI 写死：`app.getAppPath()/resources/canvas/canvas-tool.mjs`（`:39-42`）。
- `installCanvasSkill()`（`canvas/skill.ts:91-151`）：
  1. 把 CLI 复制到状态目录 `<state>/tools/canvas-tool.mjs`（`:114-116`，原因：外部进程读不了 asar，注释 `:18-20`）；
  2. 生成包装脚本 `canvas-tool.cmd` / `canvas-tool`（`:59-83`、`:118-121`）；
  3. 读技能模板，**占位符用 `split().join()` 字符串替换**：
     `{{CANVAS_TOOL_CMD}}` → 包装脚本绝对路径，`{{HOST_BRIDGE_FILE}}` → `paths.hostBridgeFile()`（`canvas/skill.ts:131-137`）；
  4. 落盘到 `paths.managedSkillsDir()/ecclaw-canvas/SKILL.md`（`:92-93`、`:139-145`），内容相同不重写（幂等，`:140-145`）；
  5. 失败不抛，返回 `error`（`:148-151`）。
- 启动时在 `electron/main/index.ts:926-932` 调用 `installCanvasSkill()`（`index.ts:130` 导入、`:928` 调用）。

### 2.3 结论（对 E2）
- 直接新建 `resources/skills/ecommerce-*/SKILL.md` **不会**被自动发现/注入；`{{占位符}}` 也没有通用替换引擎，只有 `canvas/skill.ts:133-137` 这两处写死的替换。
- E2 若要让 5 个 `ecommerce-*` 技能被 agent 看见，需要新增与 `canvas/skill.ts` 同构的安装器（复制/渲染到 `paths.managedSkillsDir()` 并在 `index.ts` 启动处调用）。`index.ts` 属全量 L1 触发面（见 §10）。
- 若技能正文是纯静态内容，也仍需一次「渲染落盘到托管技能目录」的动作；不能只放 `resources/skills/`。

---

## 3. 自动化脚本：步骤类型、`execute` 的 `__ctx`、`saveMarkdown` 等动作、C61 SDK 位置

### 3.1 步骤类型
- 白名单 7 个动作：`wait / click / scroll / waitForNavigation / execute / assertPageState / saveMarkdown`（`electron/main/automation-scripts.ts:114-122`；文档 `docs/automation-scripts.md:114-116`）；其他动作在 switch 默认分支报 `AUTOMATION_ACTION_UNSUPPORTED`（`automation-scripts.ts:979-983`）。
- 脚本结构：`AutomationScript { id, platform?, name, description?, startUrl?, variables[], steps[] }`（`automation-scripts.ts:41-49`）；步骤结构 `AutomationStep { action, description?, duration?, timeout?, postWait?, params? }`（`:32-39`）。校验/加载器：`validateAutomationScript`（`:168+`）、`loadAutomationScripts`（`:533-555`）、`findAutomationScript`（`:557-563`）、递归 `*.json` 扫描 `walkJsonFiles`（`:514-527`）。
- 扫描目录（本地优先于内置）：`host-service.ts:299-301` = `[paths.localAutomationScriptsDir(), paths.bundledAutomationScriptsDir()]`；内置目录 `resources/automation-scripts`（`paths.ts:35-38`，当前只有 `web-article.json`）；本地目录 `<userData>/automation-scripts`（`paths.ts:44-54`，访问时自动创建）。同名 id 先出现的目录胜（`automation-scripts.ts:546-547`）。
- 各动作实现：
  - `wait`：`automation-scripts.ts:955-959`（`duration` 数字或 `[min,max]`，`pickAutomationDelay` `:597+`）
  - `click` / `scroll`：`runOpStep()` `:802-862` → `host.runOp(op, { target, options }, { source, timeoutMs })`（`:832`、`:859`），写操作走护栏（见 §6）
  - `waitForNavigation`：轮询当前 URL 稳定判定（`urlIncludes`/`settleMs` 默认 300/`timeoutMs` 默认 10000，`automation-scripts.ts:873-906`）
  - `assertPageState`：`failWhen` 条件 `text|selector|url|title` **出现即失败**，轮询到超时报错（`automation-scripts.ts:706-743`；文档 `docs/automation-scripts.md:175-187`）
  - `execute`：`runExecuteStep`（见 3.2）
  - `saveMarkdown`：`runSaveMarkdownStep`（见 3.3）
- 模板变量：`{{变量名}}` 用 `renderTemplate()` 替换，未声明变量直接报错（`automation-scripts.ts:567-574`；文档 `docs/automation-scripts.md:105-110`）。

### 3.2 `execute` 注入的 `__ctx`
- `runExecuteStep()`（`automation-scripts.ts:745-771`）：读 `fn` 或 `fnFile`（`fnFile` 只允许脚本根目录内 `.js`，`readAutomationFnFile` `:483-505`），构造页面上下文：
  `pageCtx = { variables: { ...run.vars }, page: { url, title } }`（`:754-760`），
  拼成源码 `(${fn})(${JSON.stringify(pageCtx)})` 交给 `host.eval(source, { timeoutMs })`（`:761-763`，超时默认 30000 `:762`）。
- 也就是说调用方说的 `__ctx` 就是函数唯一实参：`(ctx) => ({ variables, page: { url, title } })`（文档 `docs/automation-scripts.md:161-173`）。
- 宿主 `eval` 实现在 `electron/main/browser-host.ts:2017-2028`：`wc.executeJavaScript(source, true)`，作用在 `ensureView()` 选出的标签页（agent 自己的 tab 优先，否则活动 tab，否则新建，`browser-host.ts:777-789`），**页面主世界**执行。
- 结果写入 `run.context[saveAs]`（`saveAs` 默认 `result`，`automation-scripts.ts:747`、`:764-770`），后续步骤可按 `saveAs` 取值（如 `saveMarkdown.inputFrom`）。

### 3.3 `saveMarkdown` 等动作
- `runSaveMarkdownStep()`（`automation-scripts.ts:773-800`）：
  - `inputFrom` 默认 `article`；找不到键报 `AUTOMATION_INPUT_MISSING`，正文空报 `AUTOMATION_INPUT_EMPTY`（`:775-787`）；
  - 标题/URL 取 `article.title/url` 回退当前页 `host.info()`（`:781-783`）；正文取 `contentText` / `markdown` / 字符串 / `contentHtml` 转纯文本（`:784-786`）；
  - `buildSavedMarkdown()` 组装（`:791-792`），`deps.saveMarkdown ?? defaultSaveMarkdown` 落盘（`:793-794`）；默认实现动态 import `library.saveMarkdownFile()`（`:701-704`）；
  - `destDir`/`defaultDir` 只渲染为 `requestedDir` 记在结果里，不决定真实落盘位置（`:788-795`；文档 `:198-203`）；
  - 产出写入 `context[saveAs]`（默认 `savedMarkdown`）和 `outputs`（`:796-798`）。
- 各动作入参文档：`docs/automation-scripts.md:118-203`；错误码表 `:207-225`；安全边界 `:231-237`。

### 3.4 C61 的 `saveCSV` / `saveXLSX` / `readXlsxFirstSheet` SDK 配置位置
- **SDK 声明**在 `platform-actions.ts` 的 `RUNNER_SCRIPT` 字符串里（子进程注入的 `globalThis[Symbol.for('com.dabiai.plugins.sdk')]`）：`platform-actions.ts:159-183`
  - `browser: { eval, click, scroll, interceptNext, waitForNavigation }`（`:163-169`）
  - `evalPage`（`:170`）、`requestAPI` 为 unsupported 占位（`:172`）、`runAutomationScript`（`:173`）
  - `readXlsxFirstSheet: (input, options) => rpcLibrary('read-xlsx-first-sheet', { input: normalizeXlsxInput(input) }, options)`（`:174`；入参归一化 `normalizeXlsxInput` `:122-132`，支持 `path` / `fileName` / `base64` / `bytes`）
  - `saveCSV: (input, options) => rpcLibrary('save-csv', { input: input || {} }, options)`（`:176`）
  - `saveXLSX: (input, options) => rpcLibrary('save-xlsx', { input: input || {} }, options)`（`:181`）
  - 其余 `saveImages` / `saveMarkdown` / `saveFiles` / `saveVideos` / `saveText` 目前都是**空实现 `async () => null`**（`:177-182`；其中 `saveMarkdown` 在 `:178` 是 no-op，不要指望平台包 SDK 落 Markdown）
  - `rpcLibrary` 发 `{ type:'library', op, params }` 给主进程（`:106-113`）
- **主进程处理**：`runRunner` 收到 `type:'library'` 调 `handleLibraryRpc()`（`platform-actions.ts:367-374`）；`handleLibraryRpc` 位于 `platform-actions.ts:654-734`：
  - `save-csv`（`:667-684`）：`tables[]`，`buildCsvContent()` 生成 UTF-8 BOM + CRLF 的 CSV（`:490-501`），`sanitizeGeneratedBase` 净化基名（`:503-512`），`lib.assertSafeFileBase` 校验，`lib.saveLibraryFile(base, 'csv', content)` 落文件库（`:681`），返回 `{ ok, saved, dataDir }`；单文件上限 16MB（`:445`、`:677-679`）。
  - `save-xlsx`（`:685-712`）：`workbooks[]`，`buildXlsxBytes()` 用既有 `fflate` 生成最小 OOXML（`:603-652`），`lib.saveLibraryFile(base, 'xlsx', Buffer)`（`:705`）。
  - `read-xlsx-first-sheet`（`:713-732`）：动态 import `document-preview`，`base64` → `extractXlsxFirstSheetFromBytes`（`:716`）；`path` / `fileName` → `resolveLibraryFile` 路径守卫（`:724-727`）后 `extractXlsxFirstSheet`（`:731`）。
- 另：`runAutomationScriptById`（`platform-actions.ts:796-817`）与子进程 `type:'automation'` 分支（`:376-388`）走 `automation-scripts` 引擎；`runPageAction` 先 `host.enableNetworkCapture()`（`:781-782`）。

---

## 4. 内嵌浏览器：页面注入 / 隔离世界 / CDP 网络抓取能力

### 4.1 标签页与 preload
- 标签页 = `WebContentsView`，`webPreferences`：`contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`、`webSecurity: true`、`preload: <out>/preload/browser-tab.js`、`backgroundThrottling: false`、独立持久化 `partition`（`electron/main/browser-host.ts:804-820`）。
- `preload/browser-tab.ts` 只暴露：`__certWarning.proceed/goBack`（`electron/preload/browser-tab.ts:14-17`）、图片助手采集与电商处罚文本上报的 `ipcRenderer.on` 监听（`:94-107`、`:109-121`）——**没有 document_start 钩子**。

### 4.2 `document_start` 注入 / 隔离世界
- 全 `electron/` 下 grep `addScriptToEvaluateOnNewDocument`、`executeJavaScriptInIsolatedWorld`、`worldId/worldName` **零命中**：当前**不支持** `document_start` 页面注入，也**不支持隔离世界执行**。
- 现有页面脚本注入全部是**加载后**在主世界 `webContents.executeJavaScript(source, true)`：
  - `eval()`（`browser-host.ts:2017-2028`，`executeJavaScript` 在 `:2025`）
  - 页面提取 `PAGE_TREE_SCRIPT` / `PAGE_TEXT_SCRIPT`（`:1767-1778`，`executeJavaScript` 在 `:1770`、`:1776`）
  - dom-signal：`installDomSignal()` 用 `wc.executeJavaScript(opts.script, true)` 装载包内脚本（`:1848-1876`，注入在 `:1875`），靠 `console-message` 监听前缀（`:1858-1874`）；`stopDomSignal`（`:1879-1891`）
- `webContents.debugger` 只被用来发 `Network.*` 与 `Input.*` 命令（attach 见 `:1815-1822`；鼠标/滚动事件见 `:2192-2200`、`:2315-2329`），没有发过 `Page.*` 命令（grep `Page\.` 在 `browser-host.ts` 无命中）。

### 4.3 CDP 网络抓取（已实现）
- 开启：`enableNetworkCapture()` → 设 `netCaptureEnabled` + `ensureDebugger()` + `sendCommand('Network.enable')`（`browser-host.ts:1794-1798`）；新建标签页时若已开启也会自动 attach + `Network.enable`（`:839-847`）。
- attach：`wc.debugger.attach('1.3')` + 监听 `message`（`browser-host.ts:1815-1822`）。
- `onDebuggerMessage()`（`browser-host.ts:1893-1974`）：
  - `Network.requestWillBeSent` → 存 `{ url, method, headers, postData, wc }`（`:1894-1904`）
  - `Network.responseReceived` → 补 `status`（`:1906-1911`）
  - `Network.loadingFinished` → 先匹配写操作拦截器（`:1918-1943`），再匹配观察器 `netMatchers`（`:1944-1973`）；
  - 取响应体均用 `wc.debugger.sendCommand('Network.getResponseBody', { requestId })`，拿 `{ body, base64Encoded }`（拦截器分支 `:1925-1933`；观察器分支 `:1950-1958`）。
- 对外能力：
  - `interceptNext(pattern, { timeoutMs })`：一次性捕获「下一次匹配 glob 的请求」响应体，默认超时 20000ms，返回 `{ url, method, status, body, base64Encoded, headers }`（`browser-host.ts:2375-2396` 与 `:1934-1941`）；平台包 SDK `browser.interceptNext` 可直接调用（`platform-actions.ts:167`、`:390-396`）；MCP 桥 `intercept-next` 走 `hostWriteOp`（`host-bridge.ts:279-283`）但 `interceptNext` 不在 `MUTATING_OPS` 里，不弹写确认（`write-guard.ts:66`、`:641-643`）。
  - 观察器 `network-response`：`setNetworkMatchers()`（`browser-host.ts:1825-1827`）、`onNetworkEvent()`（`:1830-1832`）、匹配函数按 `method` + `urlIncludes`（`:1976-1981`），事件含 `bodyText/base64Encoded/request(含 postData)`（`:1960-1972`）；样例见 `resources/platform-packages/ecclaw-observer-demo/runtime.cjs:22` 与 `docs/ecclaw/observer-demo/demo.md:27`。
  - 页面 `dataQueries` 的 `buildExpression()` 可在页面里跑 `fetch`（说明 `platform-actions.ts:18-19`），`extract` 走 `page.extract(ctx)`（`:254-268`），二者都是页面上下文读取。

### 4.4 E3 结论（一句话）
**以「CDP Network 抓取」为主（现有 `browser.interceptNext` / `network-response` 观察器已接线可直接用），以加载后的 MAIN 世界 `eval` / `extract` 作页面 DOM 兜底；当前没有 `document_start` 注入能力，E3 不要押在 MAIN 世界前置拦截上——若确需 document_start 钩子，必须在 E3 单独立项给 `browser-host.ts` 新增 `Page.addScriptToEvaluateOnNewDocument`，属新增能力 + 产品 TS 改动（风险与 L1 影响见 §10）。**

---

## 5. 文件库落盘 / 同名递增 / 导出文件回读

### 5.1 落盘与同名递增
- 文件库根：`paths.fileLibraryDir()` = `<userData>/openclaw/.openclaw/file-library`（`electron/main/paths.ts:65-66`）；实际平铺文件目录 = `<fileLibraryDir>/files`（`library.ts:131`、`:166`）。
- 通用落盘 `saveLibraryFile(base, ext, content)`（`electron/main/library.ts:128-154`）：
  - 基名先过 `assertSafeFileBase()`：禁 `\ / : * ? " < > |` 与控制字符、禁 `..`、禁首尾点/空格、禁 Windows 保留名，不合法抛 `code: 'FILENAME_INVALID'`（`:110-126`）；扩展名必须 `^[a-z0-9]+$`（`:135-136`）；
  - **同名递增不覆盖**：`<base>.<ext>` 存在则试 `base-1.ext`、`base-2.ext`…（循环上限 999，`:139-143`）；字符串按 utf8、Buffer 按二进制写（`:145-146`）；返回 `FileEntry { name, path, size, modifiedAt }`（`:147-153`）。
- `saveMarkdownFile(fileName, content)`：`markdownBaseName()` 净化后用同样 `base-1.md` 递增（`library.ts:156-182`，递增在 `:169-173`）。
- 列表/读取：`listFiles()`（`:81-97`）、`readFile()` 带路径越界守卫（`:99-108`）、`libraryDir()`（`:75-79`）。

### 5.2 导出文件可回读（预览侧）
- 文档预览 `electron/main/document-preview.ts`：`resolveLibraryFile()` 用 `path.relative` + `realpathSync` 双重防越界（`:66-87`）；`detectDocumentKind()` 按魔数/扩展名判 pdf/docx/pptx/xlsx/csv（`:180-205`，`.csv` 判定 `:205`）。
- `previewDocument(input)`（`:8749-8804`）：对 `docx/pptx/xlsx/csv` 解出文本（`:8771-8804`，csv 走 `extractCsvText` `:8784`）；可传 `path` 或 `name`（`resolveInputPath` `:8016-8023`，按名查找 `findByName` `:8007-8014`）。
- XLSX 首表读取：`extractXlsxFirstSheet(filePath)`（`:7944-7960`）、`extractXlsxFirstSheetFromBytes(bytes)`（`:7962-7975`）、`fileLibraryFilesDir()`（`:7894-7897`）；`listDocuments()` 列出文件库文档种类（`:7988-8005`）。
- IPC 接线：`files:list` / `files:library-dir` / `files:read` / `files:preview` / `files:preview-image` / `files:preview-thumbs`（`electron/main/index.ts:823-832`）。
- 结论：`saveCSV` / `saveXLSX` / `saveLibraryFile` / `saveMarkdownFile` 产出的文件都落在同一 `file-library/files`，**可以直接被 `files:read` / `files:preview` / `readXlsxFirstSheet` 回读**；同名天然递增不覆盖（`library.ts:139-143`、`:169-173`）。

---

## 6. 写操作票据与事件留痕的现有 API

### 6.1 写操作护栏 `electron/main/write-guard.ts`
- 三档策略：`hostWriteGuard` = `ask`（默认）/ `allow` / `deny`，`writeGuardMode()` 读取（`:123-127`）。
- **被拦截的操作集合写死为 `new Set(['click', 'scroll'])`**（`MUTATING_OPS`，`:65-66`）；不在此集合的 op 直接执行、不留票据（`requestWriteApproval` `:641-643`；`runWithWriteApproval` `:705-707`）。
- 两段式票据（agent 轮询）`requestWriteApproval(op, details, source, runner)`（`:635-693`）：
  - 返回 `WriteApprovalTicket { status: 'pending' | 'executed', approvalId?, result? }`（类型 `:56-63`）；
  - `ui` 来源或 `allow` 档或站点白名单命中 → 当场执行并返回 `executed`（`:646-662`）；`deny` 档 → 抛错（`:663-667`）；无 emitter → 抛错（`:668-670`）；
  - 否则建票据（`createEntry` `:490-512`）、推 `stage:'requested'` 事件（`:673`）、启动 10 分钟超时定时器（`PENDING_TIMEOUT_MS` `:80`，定时器 `:674-690`，超时置 `status:'timeout'` 并发 `stage:'timeout'` 事件）。
- 阻塞式 `runWithWriteApproval(op, details, source, runner)`（`:699-812`）：平台包 runner / 自动化脚本使用；窗口 40s（`BLOCKING_TIMEOUT_MS` `:73`）；拒绝抛错 `:760-764`、超时抛错 `:765-770`、批准执行成功置 `executed` + 事件 `:774-792`、异常置 `failed` + 事件 `:793-810`。
- 用户回应 `resolveWriteApproval(id, approved, scope = 'once', legacyTrust = false): boolean`（`:543-626`）：
  - 只处理 `pending` 票据（`:549-550`）；批准且 scope≠once 时写站点白名单（`:559-564`）；拒绝 → `status:'rejected'` + `error` + `stage:'rejected'` 事件（`:565-581`）；批准 → `status:'approved'`、触发 `runner` 异步执行并落 `executed` / `failed` 事件（`:583-624`）。
- 查询：`approvalStatus(id)`（`:526-530`，查不到 `null`）、`listApprovals()`（`:514-519`）、`listPendingApprovals()`（`:521-524`）。
- 白名单/信任：`allowSite(url, opts)`（`:288-317`）、`isSiteAllowed(url, op='click')`（`:324-334`）、`listGuardRules()`（`:336-339`）、`guardRuleGroups()`（`:346-351`）、`clearSessionGuardRules()`（`:353-358`）、`removeGuardRule`（`:372-386`）、`removeGuardRules`（`:402-436`）。
- IPC：`host:write-guard-mode` / `host:write-guard-mode-set` / `host:write-approvals` / `host:write-approval-respond` / 白名单等（`electron/main/index.ts:707-719` 附近）。
- 调用链：MCP 桥 `click`/`scroll` → `hostWriteOp()`（`host-bridge.ts:260-278`）→ `runOp(..., { source, mode:'deferred' })`（`host-service.ts:510-516`）→ `browser-host.runOp()` 的 `click`/`scroll` 分支调 `requestWriteApproval`/`runWithWriteApproval`（`browser-host.ts:2073-2114`，`deferred` 分支 `:2091`、`:2104`）。平台包动作/自动化脚本经 `runWithWriteApproval` 阻塞式：`host-bridge.ts:244-251` 给动作传 `source='agent'`，`host-service.ts:279-295` 把 source 传入 `runPageAction`，`runRunner` 的 `op` 消息带 `source` 调 `host.runOp`（`platform-actions.ts:390-396`）；自动化脚本 `hostRunAutomationScript` 默认 `source='agent'`（`host-service.ts:456-460`）。
- 缺口（对 E7 重要）：只有字面量 `click`/`scroll` 会进护栏；如果发布/删除类写操作做成自定义能力名或直接页面 `fetch`，**不会**被现有护栏拦截（`write-guard.ts:66`、`:641-643`、`:705-707`；`browser-host.eval` 也不经过写护栏 `browser-host.ts:2017-2028`）。

### 6.2 事件留痕 `electron/main/host-events.ts`
- 事件形状：`HostEvent { seq, kind: 'observe'|'approval'|'page', packageId?, pageId?, observationId?, value?, at }`（`electron/shared/types.ts:538-549`）。
- 写操作事件 `kind='approval'`：阶段 `ApprovalEventStage = 'requested' | 'executed' | 'rejected' | 'timeout' | 'failed'`（`types.ts:554-565`），载荷 `ApprovalEventValue` 含 `stage/op/url/host/scope/source/via/approvalId/ok/error/result`（`types.ts:574-597`）。写入点 `emitApprovalEvent()` → `pushHostEvent({ kind:'approval', value })`（`write-guard.ts:472-478`）。
- 写入/订阅 API：
  - `pushHostEvent({ kind, packageId?, pageId?, observationId?, value? })`：`seq++`、内存环形缓冲 200 条（`MAX_EVENTS` `host-events.ts:50`）、`appendToDisk()` 落 JSONL（`:1245`）、通知订阅者与长轮询等待者（`:1225-1262`）。
  - `subscribeHostEvents(fn)`（`:89-94`）、`setHostEventEmitter(fn)`（`:97-100`）。
  - `listHostEvents(sinceSeq)`（`:1265-1267`）、`latestHostEventSeq()`（`:1270-1272`）、`waitHostEvent(sinceSeq, timeoutMs)` 长轮询（`:1279-1294`）、`clearHostEvents()`（`:1297-1299`）。
- 回放/汇总/导出（落盘文件在 `<userData>/host-events/` `logDir()` `:128-130`；明文保留 14 天 / 归档 90 天 / 单文件 8MB 滚动 / 总量 256MB 上限 `:53-61`）：
  - `replayHostEvents(filter & { limit? })`：过滤字段 `sinceSeq/untilSeq/sinceAt/untilAt/packageId/pageId/kind/kinds`（`types.ts:600-617`），结果按 seq 升序、默认 200 条上限 50000（`host-events.ts:823-838`）。
  - `summarizeHostEvents(filter, { bucket })`（`:850+`）、`hostEventLogInfo()`（`:1019`）、`exportHostEvents()`（`:1151`）、`hostEventExportDir()`（`:1350-1352`）、`listHostEventExports()`（`:1355-1383`）、`removeHostEventExport()`（`:1392+`）。
  - 启动 `initHostEventLog()` 清过期/压缩/续 seq 全局单调/建索引（`:1316-1332`）。
  - 夹具命名空间 `fixture-events-<day>.jsonl(.gz)` 只读可见、宿主不写/不压/不删（`:109-114`）。
- 调用方式：主进程内 `import { pushHostEvent } from './host-events'`（`write-guard.ts:2`）；agent 侧 MCP/桥的 `next-event` / `event-replay` 走 `host-bridge.ts:305-319`。

---

## 7. 打包：`electron-builder.yml` 与 `tools/build-win-package.cjs`

### 7.1 `resources/` 新增目录是否自动进包
- **自动进包**：`electron-builder.yml:23-27` 的 `files` 直接包含 `resources/**/*`（通配整个 `resources/` 目录）；且 `asar: false`（`:16`），打包目录里资源位于 `resources/app/resources/...`（说明 `:10-11`）。
- 打包脚本 `tools/build-win-package.cjs:97-98` 整目录 `fs.cpSync(repoRoot/resources, staging/resources)`，**没有按子目录白名单**；`mustHave` 只是固定 7 项验收清单（`:148-156`），不检查新目录但也**不会**导致新目录缺失。
- `afterPack` 钩子 `tools/after-pack-trim.cjs` 只遍历 `node_modules/`（`:62-85`，`walkFiles(nm, ocDir, ...)` `:82`），所以 `resources/` 下的 `.md/.txt`（如技能 SKILL.md、站点文档）**不会被裁掉**。
- 现状盘上验证：`release/dist/win-unpacked/resources/app/resources/` 下有 `automation-scripts / canvas / mcp / platform-packages / skills`（尚无 `ecommerce`）；包内 `resources/skills/canvas/SKILL.md` 5540 B 在；`resources/automation-scripts/web-article.json` 3049 B 在。
- 结论：E1/E2/E3 新增 `resources/ecommerce/**`、`resources/skills/ecommerce-*`、`resources/platform-packages/searchpush/**`、`resources/automation-scripts/ecommerce-*.json` 无需改 `electron-builder.yml` 或打包脚本即会进包；但每加文件都计入 `win-unpacked` 文件数（C73/C74 安装耗时对文件数敏感，计划 `docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md:115`）。

### 7.2 `reports/` 是否被排除
- **是，进不了包**：build 脚本 staging 只复制 `out/` 与 `resources/`（`tools/build-win-package.cjs:97-98`）以及 `tools/error hooks`、`electron-builder.yml`、`package.json`、`pnpm-lock.yaml`（`:99-110`）；`electron-builder.yml:23-27` 的 `files` 也没有 `reports/`。
- 盘上实测：`release/staging/` 顶层只有 `node_modules / out / resources / tools / electron-builder.yml / package.json / pnpm-lock.yaml`，`release/staging/reports` 不存在；`release/dist/win-unpacked/resources/app/reports` 不存在；仓内 `reports/` 现为 252 文件 / 378.9 MB。

### 7.3 当前包基线（盘上回读）
| 项 | 盘上实测（2026-12-22 读取） | 来源 |
|---|---|---|
| `release/dist/win-unpacked` 文件数 | **26,076** 个文件 | `Get-ChildItem -Recurse -File -Force` 计量 |
| `release/dist/win-unpacked` 总大小 | **754,010,648 B ≈ 719.1 MB** | 同上 |
| `release/dist/ecclaw-0.2.0-setup.exe` | **308,731,160 B** · mtime `2026-12-22T15:29:30` · sha256 `341FED609ED1D1AA0748B305D20EE36C265DDEDDE85ED4BD1EAF3BEAAACFE0C0` | `Get-FileHash` + `Get-Item` |
| `release/dist/latest.yml` | 321 B · `releaseDate: '2026-12-22T07:29:31.191Z'` · sha512 `7xsUuZqW…AbjoA==` | 文件内容 |
| `release/dist/builder-debug.yml` | mtime `2026-12-22T15:29:30` | 文件属性 |
| `release/ecclaw-0.2.0-setup.exe`（根目录旧包） | 286,459,062 B · mtime `2026-12-15T09:57:09` | 文件属性 |

**与计划/账本记录的差异（盘上事实）**：
- 计划 `docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md:159` 与 `docs/relay/c46-gate-baseline.md:698-699`、`:723` 记录安装包 **308,729,078 B**（sha256 `1D58DDD0…`，2026-12-22 14:40:13，C75/C76）；当前 `release/dist/ecclaw-0.2.0-setup.exe` 是 **308,731,160 B**（+2,082 B），sha256 `341FED60…`，mtime 15:29:30。盘上 `win-unpacked` 文件数 / MB（26,076 / 719.1 MB）与账本记录一致（`c46-gate-baseline.md:668`、`:699`）。15:29 这次重打包的来源在账本最新节（§二十八，写于 15:14，`c46-gate-baseline.md:717-735`）之后，**本文未核实其来源**，引用基线时须以盘上当前值为准。
- `release/` 根目录另有一个 2026-12-15 的旧安装包 286,459,062 B，与 dist 当前包不是同一份，勿混用。

---

## 8. GUI 回归与自测入口

### 8.1 装置位置与跑批口径
- 跑批器：`tools/run-gui-suites.cjs`；套件目录 `tools/suites/`（`:38`），自动收集全部 `*-e2e.cjs`（`:947-950`）。
- 四张表：`SELF`（自带实例族，`:83-87`）、`ISOLATED`（隔离 profile 共享实例，`:90-92`）、`FIXTURE_INSTANCES`（声明式夹具实例，`:109-119`）、`REAL`（**其余全部**不在前三表的套件，`--list` `:957-970`，运行筛选 `:1032-1040`）。
- 端口约定：用户实例 9223（只连不杀）、隔离 9231、真实 9238、FIXTURE 专用 9245/9246/9247（`run-gui-suites.cjs:181-183`、`:109-119`）。
- 日志根默认 `C:/Temp/ecclaw-verify`，单轮产物 `runs/<round_id>/`（`run-gui-suites.cjs:47`、`:61-72`）；跑批器有互斥锁（`:191-199` 注释、`:992`）。
- 沙箱启动器 `tools/start-sandbox-electron.ps1`：在独立虚拟桌面 `CreateDesktop/CreateProcess` 起 Electron（`:1-18`、`:62-79`），设 `ECCLAW_SANDBOX=1`（`:28`），第 1 参端口默认 9223（`:20`）、第 2 参桌面名默认 `ecclaw-test`（`:21`）、第 4 参隔离 `--user-data-dir`（`:30`），并关后台节流（`:73-75`）。
- 套件自起实例的统一口径（例：`tools/suites/phase191-automation-ui-e2e.cjs:1-22`）：走 `tools/lib/launch-sandbox-instance.cjs` 的 `launchSandboxInstance / waitForCdpTarget / stopSandboxInstance / resetTempDir / killElectronByUserDataDir`（`:26-32`），自己占端口（CDP 9261 / 夹具 9262，`:38-39`）、自己的隔离 user-data（`:42`）、`files` 目录 `:49`；夹具纪律与收尾见 `:12-22`。

### 8.2 新增 GUI 断言该并入哪个既有套件 / 目录
- 新增电商工具箱视图的 GUI e2e：**新建独立套件文件** `tools/suites/<phaseNNN>-...-e2e.cjs`（`run-gui-suites.cjs` 自动收集 `*-e2e.cjs` `:947-950`），**必须登记进四张表**：
  - 自己起沙箱实例 + 自建夹具 ⇒ 仿 `phase191-automation-ui` / `phase192-automation-editor`，加入 **`SELF` 表**（`run-gui-suites.cjs:83-87`，现有 `'phase191-automation-ui'`、`'phase192-automation-editor'` 在 `:86`）；需要产品启动期夹具 env 的放 `FIXTURE_INSTANCES`（`:109-119`）；只连隔离共享实例的放 `ISOLATED`（`:90-92`）。
  - 若不登记，它会自动落进 `REAL` 族（`:1032-1040`），被跑在真实 profile 上（说明 `:19-22`），不适合电商新功能。
- 会因「新增活动栏入口 / 新增 View」而变红的既有断言（必须只改断言、回退产品被禁止，先例见 `docs/relay/c46-gate-baseline.md:58`）：
  - `tools/suites/phase76-e2e.cjs:89-92`：`活动栏 .act 数量 = 11`（断言 `shell.actCount === 11`）
  - `tools/suites/phase95-e2e.cjs:3301-3306`：`C9 View 枚举仍是 11 值（未加第 12 个 view）`（源码枚举 `src/App.tsx:66-78`、NAV 列表 `:121-130`）
  - 既往受影响族记录：`phase76 / phase77 / phase78 / phase95-workbench / phase95`（`docs/relay/c46-gate-baseline.md:58`）；帮助中心先例的套件 `tools/suites/phase189-e2e.cjs:170-171` 只断言新入口存在，不数总数；新增活动栏/视图的 e2e 范式见 `phase191-automation-ui-e2e.cjs:267-269`、`phase192-automation-editor-e2e.cjs:191-193`。
- 纯逻辑自测放哪：
  - 既有纯 Node 自测不放 `tools/suites/`，而是直接 `node <file>` 独立跑、按 PASS/FAIL 计数并登记到 `docs/relay/c46-gate-baseline.md`（规则 `:1-6`）。现有两处正经先例都在 `electron/main/platform-package/`：`taobao-package.selftest.mjs`（基线 262/0，`c46-gate-baseline.md:388`、`:395`、`:432`）、`site-match.selftest.mjs`（67/0，`:433`）；跑批器/装置自测在 `tools/*-selftest.cjs`（如 `tools/run-gui-suites-selftest.cjs` 219/0）。
  - 计划预留的 `tools/ecommerce-selftest.cjs`（计划 `:110`、`:202`）可沿用「直接 node 跑 + 自报 PASS/FAIL + 登记基线」的模式；若放到代码旁（如 `resources/ecommerce/**/*.selftest.mjs` 或 `electron/main/**/*.selftest.mjs`）同样可行，关键是**登记进 `docs/relay/c46-gate-baseline.md` 的基线表（基线值 + 变更来源）**，且新文件必须随包/可被 node 直接执行（纯 JS，不 import electron，示例见 `taobao-package.selftest.mjs` 直接 `import('../../automation-scripts.ts')` 的做法）。
- 门禁自测全表（13 项命令与基线）：`docs/relay/c46-gate-baseline.md:16-30`（捕获编码 215/0、231/0、PS 解码 35/0、夹具守卫 52/0、GUI 跑批器自测 162/0、回归判读 185/0、接力链闸门 46/46、接线核查 `action=ok checks=12`、`typecheck` RC 0、`build` RC 0、MCP 工具数 27、9223 残留 0、台账 doctor `ok findings=0`）。

### 8.3 当前 L1 套件数 / PASS 数与自测基线（所读行号）
均读自 `docs/relay/c46-gate-baseline.md`（文件当前 736 行，mtime `2026-12-22T15:14:38`）：
- **全量 L1 当前基线**：`114 套 · 3637 PASS / 0 FAIL / 5 SKIP`（C69 实测，`c46-gate-baseline.md:457`；同节 `:458` 差分器结论 PASS 3635→3637、新增红点 0；`:468` 套件数保持 114）。注意同文件 `:55` / `:87` 的 `110 / 3418 / 0 / 5` 是更早的 C43 沿用基线，`c46-gate-baseline.md:49` 的 111 套也是旧记录；**当前以 `:457` 的 114 套 / 3637 PASS 为准**（计划 `:160` 写的「L1 114 套 / 3637 PASS（C69 口径）」与盘上一致）。
- **自测基线**：`262 / 0`（`taobao-package.selftest.mjs`，`:388`、`:395`、`:432`）· `67 / 0`（`site-match.selftest.mjs`，`:433`）· `219 / 0`（`run-gui-suites-selftest.cjs`，`:469`、`:583` 等多处沿用 C68 实测：`:469`、`:583`、`:648`、`:655`、`:686`、`:719`）。
- 新增断言登记规则与「不得靠回退产品或削弱断言凑旧值」：`c46-gate-baseline.md:1-6`；跑批器自测计数不随四表成员数变化：`:22`、`:46`。
- 计划中引用的「2026-12-22 盘上记录」与上述一致：L1 114 / 3637（`:457`）、自测 262/0 · 67/0 · 219/0（`:432-433`、`:469`）。

---

## 9. E3 注入方案建议

**结论：走「CDP Network 抓取为主 + 页面加载后的 MAIN 世界求值兜底」；不做 `document_start` 钩子（现状不支持，需新增 `Page.addScriptToEvaluateOnNewDocument` 才能有）。**

依据：
1. **CDP Network 抓取已经端到端可用**：`Network.enable`（`browser-host.ts:1794-1798`、`:839-847`）、`Network.getResponseBody`（`:1925-1933`、`:1950-1958`）、`browser.interceptNext(pattern, { timeoutMs })` 一次性捕获（`:2379-2396`、返回形状 `:1934-1941`；平台包 SDK `platform-actions.ts:167`；观察器 `network-response` `browser-host.ts:1825-1832`、`:1944-1973`、样例 `resources/platform-packages/ecclaw-observer-demo/runtime.cjs:22`）；平台包动作执行前还会自动 `enableNetworkCapture()`（`platform-actions.ts:781-782`）。
2. **MAIN 世界只有加载后注入**：`eval` / `extract` 都是 `executeJavaScript(source, true)`（`browser-host.ts:2017-2028`、`:1767-1778`），dom-signal 也是加载后 `executeJavaScript`（`:1848-1876`）；全仓无 `addScriptToEvaluateOnNewDocument` / 隔离世界（grep 零命中）。若照搬扩展的 `src/interceptor.js`（`document_start` 改写 XHR/fetch）会**没有落点**。
3. **电商页面数据的可获取路径按推荐优先级**：
   - ① 平台包 `pages[].actions` 里的能力用 `browser.interceptNext` 抓 JSON 响应（或 `observations` 的 `network-response` + `page.observe`）→ 把 JSON 归一成结构化结果；
   - ② 若接口是页面自己 `fetch` 后的二次处理结果、或需要触发页面动作，用 `browser.eval` / `dataQueries.buildExpression()` 在加载后主世界读 `window` 变量 / DOM；
   - ③ 纯 DOM 表格（无网络 JSON）用 `page.extract(ctx)`（`platform-actions.ts:254-268`）；
   - ④ 只有「必须在页面脚本执行前改写 XHR/fetch 才能拿到」的数据才需要 `document_start` 钩子 ⇒ 作为 E3 单独可选项，在 `browser-host.ts` attachDebugger/createTab 路径增加 `Page.addScriptToEvaluateOnNewDocument`，需评估脚本生命周期/卸载（`Page.removeScriptToEvaluateOnNewDocument`）与既有网络捕获的叠加，以及它是产品 TS 改动（`browser-host.ts` 本身不在 `AGENTS.md:15` 的 L1 强制面里，但配套测试与基线需登记）。
4. 采集/发布一律本地夹具验证，不跑真站套件（计划 `:51`）；E3 夹具用 `tools/fixtures/` 或套件自建 HTTP 夹具（范例 `phase191-automation-ui-e2e.cjs:12-16`、`:78+`）。

---

## 10. 对 E4 / E5 / E6 的接线注意

### 10.1 会触发全量 L1 的改动（必须门禁里安排全量 L1）
- 触发条件（`AGENTS.md:15`）：改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`；或累计 5 阶段未跑过全量 L1。`docs/relay/c46-gate-baseline.md:56` 也按同一口径记录「未改 `electron/shared/types.ts`、`electron/preload/index.ts`、`electron/main/index.ts`、`resources/mcp/**` ⇒ 不触发 L1 强制条件」。
- 对 E4/E5/E6 的具体含义：
  - E4/E6 若给渲染层加 IPC（`ipcMain.handle('ecommerce:*')` 在 `electron/main/index.ts`，对应 `preload/index.ts` 暴露 API）⇒ **命中触发条件**（`electron/main/index.ts:823-832` 是现有 IPC 注册模式，`electron/preload/index.ts` 是渲染侧桥）。
  - E4/E5 若新增 `electron/shared/types.ts` 的共享类型（例如导出/视图数据结构）⇒ **命中触发条件**。
  - E6 新增 `src/App.tsx` 的 View/NAV 只改 `src/**`，按 `AGENTS.md:15` 不直接命中三文件触发条件，但一定会打断 `phase76-e2e.cjs:92` 与 `phase95-e2e.cjs:3305` 的计数断言（只改断言、登记基线，先例 `c46-gate-baseline.md:58`）。
  - 宿主 MCP 工具数必须恒 27（`c46-gate-baseline.md:28`；计划 `:40`、`:49`）：不得为电商能力新增 MCP 工具或第二个 server；agent 侧走既有平台包能力 / 自动化脚本 / 技能，UI 侧走 IPC。

### 10.2 E4（词根→需求→企划 20 列流水线、估算确认、导出）
- 状态目录：计划要求 `openclaw/.openclaw/ecommerce/`；`electron/main/paths.ts` 目前没有该路径条目（已有 `openclawStateDir()` `:15`、`automationRunsFile()` `:59-61`、`fileLibraryDir()` `:65-66`、`canvasDir()` `:71`、`workspaceDir()` `:64`），需要新增路径函数（`paths.ts`），并在启动 `ensureDirs()`（`index.ts:198-207`）里按需建目录。
- 导出复用既有落盘：`library.saveLibraryFile()`（`library.ts:128-154`，同名递增）或 `saveMarkdownFile()`（`:156-182`）；若导出 CSV/XLSX 走平台包 SDK，复用 `handleLibraryRpc` 的 `save-csv` / `save-xlsx`（`platform-actions.ts:667-712`）与 `buildCsvContent` / `buildXlsxBytes`（`:490-501`、`:603-652`），不要引新依赖（`package.json:25-33` 依赖只有既有 7 项；计划 `:39` 禁新增 npm 依赖）。
- 导出文件回读已就绪：`files:preview` / `files:read`（`index.ts:823-832`）与 `previewDocument`（`document-preview.ts:8749-8804`）直接支持 csv/xlsx。
- 流水线纯逻辑放 `resources/ecommerce/core/` 的话，注意主进程加载资源路径走 `app.getAppPath()/resources/...`（`paths.ts` 范例 `:20`、`:29`、`:38`）；纯逻辑自测按 §8.2 登记基线。

### 10.3 E5（创作工作流 / 事实护栏 / 知识库 / 提示词）
- 技能落盘：`resources/skills/ecommerce-*/SKILL.md` 不会被自动发现（§2）；必须在启动路径复制/渲染进 `paths.managedSkillsDir()`（模式 `canvas/skill.ts:91-151` + `index.ts:928` 调用点）。若在 `resources/ecommerce/` 放需要执行的 CLI 脚本，仿 `canvas/skill.ts:114-116` 复制到状态目录（原因 `:18-20`：asar 外进程读不了 asar；虽然当前 `asar:false`，但 paths 约定与既有先例如此）。
- 提示词/合同文件由主进程读 `app.getAppPath()/resources/ecommerce/...` 即可（与平台包 docs 同构，`loader.ts:174-201`）；不新增依赖。
- 平台包技能自动同步逻辑会把 `pkg.docs/` 整目录拷进托管技能（`package-skills.ts:184-188`），若 ecommerce 站点文档想被 agent 渐进阅读，应按平台包页面的 `docs` 字段声明（`protocol.ts:170-172`）。
- 模型调用：不建少壮账号/Key 体系（计划 `:71`），走既有模型配置；新增 `electron/main/ecommerce/**` 不必然触发 L1，但只要接线到 `index.ts` / `preload/index.ts` / `types.ts` 就触发（§10.1）。

### 10.4 E6（电商工具箱视图与画布/文件库集成）
- 视图接入点：`src/App.tsx:66-78`（View 联合类型）、`:121-130`（NAV 活动栏项，带 `data-testid="act-*"` 的现有命名规律见 `phase76-e2e.cjs:92` 与 `phase191-automation-ui-e2e.cjs:267-269`）、`:662-679`（按 view 渲染主区）。
- 必改的计数断言：`tools/suites/phase76-e2e.cjs:89-92`（act 数量 11）、`tools/suites/phase95-e2e.cjs:3301-3306`（View 枚举 11）；只改断言 + 登记到 `docs/relay/c46-gate-baseline.md`（规则 `:1-6`，先例 `:58`）。
- 新 GUI 套件登记：按 §8.2 放进 `tools/suites/` 并加入 `SELF`（自起沙箱实例，模式 `phase191-automation-ui-e2e.cjs:1-22`、`run-gui-suites.cjs:83-87`）或 `FIXTURE_INSTANCES`（需要启动期夹具 env，`:109-119`）；不登记会落入 `REAL`（`:1032-1040`）。
- 文件库/预览复用现有 IPC（`index.ts:823-832`）与 `library.ts` / `document-preview.ts`，不要新造文件通道；画布走 `resources/canvas/canvas-tool.mjs` + 托管技能 `ecclaw-canvas`（`canvas/skill.ts:91-151`），电商界面与画布打通可复用现有画布桥端点（`paths.hostBridgeFile()` `paths.ts:77`）。
- 若电商界面需要新 IPC，注意 `preload/index.ts` 与 `main/index.ts` 均属 L1 强制触发面（`AGENTS.md:15`）；且 `electron-builder.yml:23-27` 会自动带上新 `src` 构建产物（`out/**/*`），无需改打包配置。

### 10.5 平台包 / 自动化脚本新增的自动发现与失效点
- 新增平台包（如 `resources/platform-packages/searchpush/`）自动进入列表（§1.4），但必须满足：`schemaVersion:1`、semver、`packageId` 合法、`pages[].actions` 点分三段、`automationActions ⊆ actions`、每页 `docs` 文件真实存在（否则 `docs_missing` error → 整包 `ok=false` 被排除出匹配，`loader.ts:188-193`、`adapter.ts:167`）；`runtime` 名不得含路径分隔符（`platform-runtime.ts:156`）；页面 `docs` 注入技能时有 8000 字截断（`platform/mount.ts:20`、`:144-146`）。`taobao` 包现有 3 页可作模板（`taobao/manifest.json:13-38`）。
- 新增自动化脚本 `resources/automation-scripts/ecommerce-*.json` 自动被扫描（`host-service.ts:299-301`），非法脚本进 `issues` 不拖垮其他（`automation-scripts.ts:549-551`）；但**步骤动作白名单写死在 `automation-scripts.ts:114-122`**，要新增步骤类型必须改该文件（并在自测/基线登记）；脚本 `id` 唯一（本地覆盖内置，`:546-547`）；`fnFile` 只能引用脚本根目录内 `.js`（`:482-505`）。
- 平台包 SDK 的 `saveMarkdown/saveCSV/saveXLSX/readXlsxFirstSheet` 配置集中在 `platform-actions.ts:159-183`（SDK 字符串）与 `:654-734`（主进程实现）；`saveMarkdown` 目前是 no-op（`:178`），如果 E3 平台动作需要落 Markdown，要么改 SDK 接线（产品 TS 改动），要么统一走 CSV/XLSX 导出或自动化脚本的 `saveMarkdown`（`automation-scripts.ts:773-800`）。
- E7（千牛搜推发布/清理）写操作护栏缺口见 §6.1：护栏只认 `click`/`scroll`（`write-guard.ts:66`），自定义写能力/页面 fetch 不触发确认，需在 E7 解决（扩展 `MUTATING_OPS` 或把写操作建模为 `click`/`scroll` 并留事件）。
- 打包文件数敏感：当前 `win-unpacked` 26,076 文件 / 719.1 MB（§7.3），新增 `resources/ecommerce/**` 应只搬选定文件（计划 `:115` 也提示不要整包搬 202 文件 / 52 MB）。

---

## 附：本次探针的盘上差异摘要（供回填计划/账本）
1. **安装包字节/sha 不一致**：计划 `:159` 与 `c46-gate-baseline.md:698-699`、`:723` 记 `308,729,078 B` / `1D58DDD0…`，盘上 `release/dist/ecclaw-0.2.0-setup.exe` 实为 `308,731,160 B` / `341FED60…`（mtime 2026-12-22 15:29:30，晚于账本 §二十八的 15:14）。`win-unpacked` 26,076 文件 / 719.1 MB 与账本一致。
2. **`package-skills.ts` 不负责 `resources/skills/*`**：计划 `:154` 把「内置技能发现/注入」归到 `package-skills.ts`，实际它只生成平台包能力技能；`resources/skills/*` 只有 `electron/main/canvas/skill.ts` 一条写死路径的模板 + 占位符替换，且 `paths.bundledSkillsDir()` 无调用点。
3. **`document_start` MAIN 世界拦截当前不存在**：计划 `:74`/`:156` 设想优先 `Page.addScriptToEvaluateOnNewDocument` 或 preload；盘上全仓无 `addScriptToEvaluateOnNewDocument`、无隔离世界，只有加载后 `executeJavaScript` 与 CDP `Network` / `Input`。E3 方案应改为「CDP Network 为主 + 页面求值兜底」。
4. **文件行数口径**：`docs/relay/c46-gate-baseline.md` 当前盘上 **736 行**（`Get-Content .Count`），不是早前工具 `Measure-Object -Line` 给出的 535；引用行号以本文所读盘上行号为准（如 L1 114/3637 在 `:457`，自测 262/67/219 在 `:469`、`:583` 等）。
5. **E0 允许写集尚未存在**：`docs/ecommerce-integration/` 与 `resources/ecommerce/` 在本次写入前都不存在（`docs/ecommerce-integration/` 由本文创建；`resources/ecommerce/` 留给 E0 动作 5/ E1，本文未动）。

# stage 1 · C60 链 · 剩余能力取证（一）：automation-scripts 引擎 · 密码库 · 邮件（Y1）

> 环：`relay-01of04` · 会话 `06c195df-2ceb-4627-8535-eb086dd47d3a` · 链 `relay-chain-20261220-210040`（tag `1220-2100`）
> 计划文：`docs/plan-relay-c60.md` §4 Y1 · 交付物：本文件 · **零产品代码改动**（写集 = 本文件 + `C:\Temp\ecclaw-verify\*` 探针 + 台账补丁经闸门）
> 口径三档：**已验证** = 本环一手跑出的证据（带路径/行号/字节数/sha）；**推断** = 由证据合理外推；**未验证** = 本环无证据、不作断言。
> 能力定性四档：**已有 / 部分 / 缺位 / 未核实**。每条「缺位」附反证搜索关键词与零命中范围；「已有/部分」附最窄入口与实现规模。

---

## §0 结论摘要

| 能力 | 定性 | 一句话结论 | 建议优先级 |
|---|---|---|---|
| ① automation-scripts 引擎 | **部分** | 浏览器动作原语与 saveMarkdown 落盘**已有**；脚本格式/加载器/步骤 DSL/脚本目录/agent 触发入口**缺位**，SDK 槽位仅 `unsupported` 桩 | **P2（中）** |
| ② 密码库 | **缺位** | 产品码零实现（仅 clear-data 契约占位字段）；达笔有独立密码管理器（专用 utility 进程 + `node:sqlite` + 回填 preload + 管理页） | **P3（低）** |
| ③ 邮件 | **缺位** | 产品码零实现；达笔有完整 `MailService` + mail worker（imapflow/nodemailer）+ 5 个服务商预设 + 10 个 IPC + 技能注入 + 本机 MCP 端点 | **P3（低）** |

---

## §1 取证源与基线（全部一手）

| 源 | 路径 | 规模 / sha256 |
|---|---|---|
| 达笔 3.0.28 宿主主进程快照 | `C:/Temp/dabi-3028/new-main.js` | 4,334,035 B · 4,682 行 · sha256 `a0ed89304d92138ff95ff0e04529d244fe49dfd2c838d796ba5ad3a68fabb4f9` |
| 达笔 app.asar 副本（只读提取） | `C:/Temp/dabi-3028/app.asar` | 43,903,546 B · sha256 `c6cf3f0f19788e09b1d9d54b47ad1a205adb522baeb91dcf7ae5c7c67a6ff6f0` |
| 达笔安装态内置脚本目录 | `D:/Program Files/dabi/resources/automation-scripts/` | 仅 1 文件 `web-article.json` · 7,976 B · sha256 `193e192223340122880c2f308f2b484b2131f3774ac751f842d9c93df394238b` |
| 达笔包安装态（参考） | `C:/Users/Duanyi/AppData/Roaming/com.dabiai.desktop/platform-packages/` | 21 包目录（本环未深入，仅沿用 C55 结论） |
| 本仓库 | `F:/soft/00selfmade/ecclaw` HEAD `b3a202e` | tracked 干净 |

**本环探针**（均在 `C:\Temp\ecclaw-verify\`，只读；未写达笔安装态一个字节）：
`c60-probe-main.cjs` → `c60-probe-main.out.txt`（new-main.js 关键词普查）· `c60-probe-detail.cjs` → `c60-probe-detail.out.txt` / `.trim.txt`（有界上下文）· `asar-extract.cjs`（既有只读提取器）→ `asar/` 下 7 个成员副本 · `c60-advance.cjs`（prompt 推进脚本，仅 `--meta` 用）。
**注**：`new-main.js:行号` 由 `c60-advance.cjs --meta` 的偏移→行号映射得出；压缩后的长行偏移同时以 `@char` 标注以便复核。

---

## §2 能力① automation-scripts 引擎

### 2.1 达笔侧（**已验证**）

- **内置脚本目录**：`new-main.js:1`（@char 64842）`automationScriptsDir()`：packaged ⇒ `join(process.resourcesPath, "automation-scripts")`，dev ⇒ `join(__dirname, "..", "..", "resources", "automation-scripts")`。磁盘唯一文件 `web-article.json`（见 §1）。
- **脚本 JSON 形状**（探针解析 `web-article.json`，已验证）：顶层键 `id` `platform` `name` `description` `startUrl` `variables[]`（`{key,label,type,required,placeholder}`）`steps[]`；4 步 action = `wait` / `assertPageState` / `execute` / `saveMarkdown`。
- **步动作词表**（`new-main.js:2668` @1897473，可见片段从 `click` 起）：`click, type, upload, wait, scroll, hover, waitForElement, waitForSelector, waitForNavigation, waitForLoad, reload, navigate, activateAndWaitForResponse, activateAndWaitForNavigation, execute, sessionCapture, scrollForSession, scrollForState, assertPageState, downloadFile, extractZip, transform, saveMarkdown, pluginAction`。
- **DSL 执行引擎**：`new-main.js:2680`（@1908827）`var DslEngine=class{...}`，同处动态加载 `markdown-runtime.js`；对应 asar 成员 `dist-electron/electron/browser/automation/markdown-runtime.js` 326,442 B · sha256 前16 `56259c41fb95d763`。
- **步语义样本**：`assertPageState` 判定 `params.failWhen[][]` 文本并给 `errorMessage`（`new-main.js:2692` @1930146）；`execute` 步用 `new Function("input","context",...)` 执行 `params.fn` 并 `p.saveAs` 写入 `context`（`new-main.js:2711` @1934134）；`saveMarkdown` 步消费 `execute_*` 结果（同区）；`pluginAction` 步配合 `packageAutomation = script.packageRuntime?.definition` 与 `responseHandlers`（`new-main.js:2680` @1910840，含 `PLUGIN_RESOURCE_SCRIPT_INVALID` 拒绝混用）。
- **加载/校验器**：`new-main.js:3267`（@2810763）`loadScriptsDetailed(dir)` 读目录 JSON；`fnFile` 必须留在 root 内且扩展名 `.js`（越界/非 `.js` 抛错）；非法脚本 `skipped.push({file,reason})` 并打 `[automation] 跳过无法加载的脚本`；`loadScripts(dir)` = `loadScriptsDetailed(dir).scripts`（同处 @2811374）。
- **宿主接线**：`new-main.js:3998`（@3998 行）`this.scriptRunner=new AutomationRunner({tempDir: this.automationTempDir, getScript: id=>this.getAutomationScript(id), openTab:..., execute: makeExecutor(this), ...})`；`getAutomationScript(id)` 先 builtin（`loadScripts(this.automationScriptsDir)`）再 `loadPackageAutomations()`；`listScripts()` 合并 builtin + 包自动化并去重。
- **agent 触发入口**：`new-main.js:4614`（L4614）`scriptId` ⇒ `pm.getAutomationScript(scriptId)`，参数含 `merchantTarget` / `targetRef` / `variables`（工具名语境 `automation_run`）。
- **SDK 面**：`new-main.js:1248` `async function runAutomationScript(script2, variables={}, options2){ ... runtime2.services.automation.runScript(runtimeId, script2, variables, options2) }`，并在插件 SDK 导出表（同行列 `runAutomationScript:()=>runAutomationScript`）。
- **事件常量**：`new-main.js:2446` `BROWSER_AUTOMATION_STARTED="browser:automation-started"`、`BROWSER_AGENT_AUTOMATION_STOP_REQUESTED="browser:agent-automation-stop-requested"`。

### 2.2 ecclaw 侧（**已验证** + 反证）

- **已有底层原语**：`electron/main/browser-host.ts:2054` 注释「写操作（对齐 dabi 的 browser.click / scroll / interceptNext / waitForNavigation）」；`:2110` 分发 `waitForNavigation`；`:2404` `async waitForNavigation(options)`；CDP 原语 `Runtime.evaluate` / `Input.dispatchMouseEvent` / `Input.dispatchKeyEvent` 命中 `electron/main/browser-host.ts`。
- **已有 saveMarkdown 路径**：`electron/main/browser-markdown.ts:7`（说明达笔只在 saveMarkdown 路径用 markdown-runtime）/ `:318`（文件名净化，第九十八阶段）/ `:345`（达笔原形状）；`electron/main/host-service.ts:892-909`；`electron/main/index.ts:605`；`electron/main/library.ts:111-119` `saveMarkdownFile`。
- **SDK 槽位只有桩**：`electron/main/platform-actions.ts:140` `runAutomationScript: unsupported('runAutomationScript')`（包动作 SDK 面，调用即 unsupported）。
- **反证搜索**（范围 `electron/ src/ resources/`，`grep -rlE` 排除 node_modules，零命中文件数）：`assertPageState`=0 · `DslEngine`=0 · `automationScriptsDir`=0 · `loadScriptsDetailed`=0 · `automation_run`=0；`runAutomationScript|AutomationRunner|automationScript|automation-script` 在 `electron/ src/ resources/ tools/` 仅命中 `electron/main/platform-actions.ts:140`。

### 2.3 定性与缺口

- **定性：部分**（底层浏览器动作原语 + saveMarkdown 已有；自动化脚本引擎本体缺位）。
- **缺口**：脚本目录与 JSON 格式契约 · 脚本加载/校验器（含 `fnFile` 根内约束）· 步骤 DSL 执行器（词表/断言/变量/持久化上下文）· 内置脚本 · agent 触发入口 · 包自动化（`pluginAction` + `responseHandlers`）· 自动化事件流。
- **最小补位轮廓**：① `resources/automation-scripts/` + 对齐达笔的 JSON schema（`id/platform/name/description/startUrl/variables/steps`）；② 主进程加载器（目录 JSON 扫描、`fnFile` 根内 `.js` 校验、非法跳过并记原因）；③ 步骤执行器：白名单词表，先覆盖现有原语能支撑的子集（`wait` / `scroll` / `click` / `type` / `waitForNavigation` / `execute` / `assertPageState` / `saveMarkdown`），复用 `browser-host.ts` 写操作通道与 `saveMarkdownFile`；④ 暴露面走既有 platform-actions / MCP 通用能力面，**保持宿主 MCP 恒 27、不新增第二个 MCP server**；⑤ 内置 1 个只读脚本（如 web-article）作端到端正例。
- **建议优先级：P2（中）** —— 原语齐、零新增依赖、复用面大。

---

## §3 能力② 密码库

### 3.1 达笔侧（**已验证**）

- **专用 utility 进程**：asar `dist-electron/electron/browser/passwords/utility/process.js` 157,070 B · sha256 前16 `73105ccb4186fc23`；内含 `node:sqlite` `DatabaseSync` → `SqlitePasswordRepository`、`PASSWORDS_SCHEMA_VERSION=1`、`DEFAULT_PASSWORD_SETTINGS={offerToSave:true,autofillSuggest:true}`、`tldts` 注册域匹配、`isEncryptedBlob` 加密 blob 判定、JSON→SQLite `migratedJson` 迁移路径。
- **回填 preload**：asar `dist-electron/electron/browser/preload/browser-passwords.js` 152,601 B · sha256 前16 `d1cfb17c91e88b0e`；实现 `doFill`；IPC 通道 `PASSWORDS_QUERY` / `PASSWORDS_FILL` / `PASSWORDS_CAPTURED` / `PASSWORDS_STAGE` / `PASSWORDS_SUCCESS_HINT` / `PASSWORDS_USERNAME_HINT` / `PASSWORDS_USERNAME_QUERY` / `PASSWORDS_FILL_UI` / `PASSWORDS_FILL_UPDATE` / `PASSWORDS_DO_FILL` / `PASSWORDS_LOGIN_SUBMITTED` / `PASSWORDS_CONTINUE_LOGIN` / `PASSWORDS_FILL_CLOSE` / `PASSWORDS_FRAME_RECT_REQ` / `PASSWORDS_FRAME_RECT_RES`。
- **管理页**：asar `dist/renderer/browser-passwords.html` 2,398 B · sha256 前16 `a61166f1cf8e1d98`（`<title>达比密码管理工具</title>`，引入 `./assets/browser-passwords-gf3xEPCN.js` 145,626 B · sha256 前16 `dd01a96b00474118` 与 `browser-passwords-D6gCDZtj.css` 20,686 B · sha256 前16 `332f17c8df5aa1c7`）；UI 文案如「点输入框时显示回填候选」「已保存的密码/新增/更新/跳过」等（zh 串样本）。
- **存储路径**：`new-main.js:1`（@62545/@62666）`paths.browserPasswordsFile()` ⇒ `<openclawStateDir>/browser-passwords.json`、`paths.browserPasswordsDatabaseFile()` ⇒ `<openclawStateDir>/browser-passwords.sqlite`。
- **宿主接线**：`new-main.js:3163`（@2532692）`ses.registerPreloadScript({type:"frame",filePath: join(baseDir,"preload","browser-passwords.js")})`；`:3998`（@2965866）`passwordStore=null`；`:4005`（@3197188）`setPasswordStore(service)`、`stageSavedPasswordLogin(wc,frame,credentialId)`、`claimSavedPasswordLogin`；生命周期条目 `{name:"browser-passwords", prepareShutdown: ports.disposePasswordIn...}`（@4202129 区）。
- **标识符表**（普查命中）：`createPasswordService` · `registerPasswordBrowserIntegration` · `UtilityPasswordRepository` · `createFilePasswordPort` · `parseLegacyPasswords` · `readLegacyPasswordFile` · `rememberPassword` · `forgetPassword` · `showSavePasswordBubble` 等。
- **安全原语**：`new-main.js:94` 区 `electron/account/crypto.ts` 的 `safeStorage.encryptString/decryptString`（账号密文存储；**推断**：密码库共用 safeStorage 作为加密底座，utility 进程内只见 `isEncryptedBlob`，加密调用点未逐行核实 ⇒ 该调用点标未验证）。

### 3.2 ecclaw 侧（**已验证** + 反证）

- **显式口径（已有注释）**：`electron/main/host-clear-data.ts:18` `passwords → 达笔有密码管理器，ecclaw 没有 → 本轮不提供该控件，也不在此执行`；`electron/shared/clear-data.ts:36-37` `passwords: boolean` 字段注释「仅为对齐达笔契约保留」、`:88/:239` 恒 `false`、`:97` 全不勾选判定、`:137` 清除请求不含 `passwords`；`electron/shared/clear-data.js:12/:59` 同。
- **反证搜索**（范围 `electron/ src/ resources/`，`grep -rlE` 排除 node_modules，零命中文件数）：`browser-passwords`=0 · `browserPasswords`=0 · `passwordStore`=0 · `savedPassword`=0 · `keytar`=0 · `safeStorage`=0。`password` 词仅命中 `electron/main/document-preview.ts`（DOCX/XLSX/PDF 文档保护文本，与凭据库无关）。
- **结论：产品码零凭据存储/回填/管理实现**。

### 3.3 定性与缺口

- **定性：缺位**（关键词 + 零命中范围见 §3.2）。
- **缺口**：加密凭据存储 · 回填内容脚本与握手 · 管理页 UI · 清除数据接入 · 旧 JSON 迁移。
- **最小补位轮廓**：① 主进程加密凭据库（Electron `safeStorage` + 每 profile JSON 文件，零新增依赖，可复用 account crypto 模式）；② IPC CRUD + 清除数据接入（`passwords` 契约占位已在）；③ 管理页最小列表/删除 UI；④ 自动回填（frame preload + 内容脚本握手 + 站点归属域匹配）列为二期（安全敏感、评测面大）。
- **建议优先级：P3（低）** —— 安全敏感、无阻塞性场景。

---

## §4 能力③ 邮件

### 4.1 达笔侧（**已验证**）

- **mail worker**：asar `dist-electron/electron/mail/worker.js` 2,406,788 B · sha256 前16 `6f97a0193ff1f124`；打包内含 `imapflow`（与 nodemailer/mailparser 关键词合计命中 158 处）；主进程 `MailService` 构造默认 `workerEntry = join(__dirname,"mail","worker.js")`、`configFile = paths.mailConfigFile()`、`stateDir = paths.mailStateDir()`（`new-main.js:2914` 区；`new MailService({...})` 在 `:4680` @4306304）。
- **服务商预设**：`new-main.js:2872` `MAIL_PROVIDER_PRESETS` 实测 5 个 id：`tencent-enterprise`（imap.exmail.qq.com:993 / smtp.exmail.qq.com:465）· `qq`（imap.qq.com / smtp.qq.com）· `netease-163` · `netease-126` · `aliyun-enterprise`（imap.qiye.aliyun.com），均 `tls:"implicit"`。
- **IPC**：`new-main.js:2852`（@2073681）`registerMailIpc(mail)`，10 个 handler：`mail:getState` · `mail:testAccount` · `mail:saveAccount` · `mail:setEnabled` · `mail:setBackgroundSyncEnabled` · `mail:setSyncRange` · `mail:sync` · `mail:cancelSync` · `mail:deleteAccountPreview` · `mail:deleteAccount`。
- **错误码集合**（`MAIL_*` 普查）：`MAIL_ACCOUNT_NOT_CONFIGURED` · `MAIL_AUTH_FAILED` · `MAIL_CACHE_LOCKED` · `MAIL_CONFIRMATION_EXPIRED` · `MAIL_CONFIRMATION_MISMATCH` · `MAIL_INTERNAL_ERROR` · `MAIL_INVALID_INPUT` · `MAIL_SERVER_UNREACHABLE` · `MAIL_SERVICE_DISABLED` · `MAIL_TLS_REQUIRED`（+常量 `MAIL_SERVICE_ID` / `MAIL_SKILL_MD` / `MAIL_PROVIDER_PRESETS`）。
- **技能注入 + 本机 MCP 端点**：`new-main.js:2914` `MAIL_SERVICE_ID="dabi-mail"`、`MAIL_SKILL_MD`；`seedMailSkill(managedSkillsDir, mcpPort, mcpToken)`（@2222719）写 SKILL.md + mcp 配置（`{mcpServers:{[MAIL_SERVICE_ID]:{transport:"streamable-http", url:"http://127.0.0.1:${mcpPort}/mcp?k=${mcpToken}"}}}`，chmod 0600，@2223540）；`removeMailSkill` 删目录；MailService 启动 worker `command("start-server",{backgroundSyncEnabled})` 取 `started.port` 后 `seedMailSkill`（@2244561）。
- **其他标识符**：`publishMailSearchExport` · `cleanupPublishedMailSearchExports` · `removeCachedMailData` · `readMailStoredConfig` · `readUnlockedMailConfig` · `unlockMailConfig` · `saveMailConfig` · `syncMailWorkerMcpEndpoint` · `refreshGatewayAfterMailWorkerChange` · `setMailBackgroundSyncEnabled` 等。
- **图标**：asar `dist/renderer/assets/qqmail-COM6IeoH.png` 11,564 B · sha256 前16 `603400096b8c3932`（**推断**邮件配置 UI 使用各服务商图标；邮件独立页面未在 asar 成员表命中 `mail.html` ⇒ 邮件 UI 是否并进设置页**未验证**）。
- **未验证边界**：worker.js 内部工具名/协议行级细节未逐行读；仅确认其为可 `start-server` 起本机 streamable-http MCP 的 worker 且打包了 IMAP/SMTP 依赖。

### 4.2 ecclaw 侧（**已验证** + 反证）

- **反证搜索**（范围 `electron/ src/ resources/ tools/`，`grep -rniE`）：`\bmail\b` / `mailbox` / `imap` / `smtp` / `mailService` 零行命中；`grep -rlE` 文件零命中：`imap`=0 · `smtp`=0 · `mailbox`=0 · `nodemailer`=0 · `imapflow`=0 · `mailService`=0 · `mail:getState`=0。仓内 `docs/` 仅分析与计划文档提及。
- **结论：产品码零邮件实现**。

### 4.3 定性与缺口

- **定性：缺位**（关键词 + 零命中范围见 §4.2）。
- **缺口**：MailService 与配置加密 · IMAP/SMTP 客户端 · 同步/搜索/导出 · 技能注入 · IPC/UI。
- **最小补位轮廓**：① 主进程 `MailService` + 加密配置（复用 account crypto/safeStorage 模式）+ IPC 子集（`getState`/`testAccount`/`saveAccount`/`sync`/`setEnabled`）；② IMAP/SMTP 客户端：**零新增依赖铁律下不能直接引 imapflow/nodemailer** ⇒ 二选一（允许依赖 vs 用 Node 内置 `tls` 写最小 IMAP/SMTP 子集）属**人工裁决**，链内只登记不实施；③ 技能注入对齐达笔写法，但**不新增第二个 MCP server、宿主 MCP 工具恒 27**（邮件能力若需暴露给 agent，须走既有 27 工具面或另立候选）；④ 搜索结果导出走既有文件库（Markdown/CSV）。
- **建议优先级：P3（低）** —— 依赖与安全复杂度高，当前无阻塞场景；若售后/客服有明确诉求可升 P2。

---

## §5 环 4 交叉抽查锚点（每项 ≥1 条一手证据，可直接复跑）

| 能力 | 建议复核锚点 |
|---|---|
| ① automation | `sha256sum "D:/Program Files/dabi/resources/automation-scripts/web-article.json"` = `193e1922…`；`new-main.js:2668` 步词表；`new-main.js:3267` loadScriptsDetailed；`electron/main/platform-actions.ts:140` 桩 |
| ② 密码库 | asar 成员 `browser-passwords.html` 2,398 B / `utility/process.js` 157,070 B（sha 见 §3.1）；`new-main.js:4005` `setPasswordStore`；`electron/main/host-clear-data.ts:18` |
| ③ 邮件 | asar 成员 `mail/worker.js` 2,406,788 B sha256 前16 `6f97a0193ff1f124`；`new-main.js:2852` `registerMailIpc`；`new-main.js:2914` `seedMailSkill`；`grep -rlE "imap|smtp" electron src resources` = 0 |

---

## §6 纪律自证（本环）

- **零产品代码改动**：只写本文件 + `C:\Temp\ecclaw-verify\*` 探针 + 台账 patch（经闸门）；`electron/` `src/` `resources/` `tools/` 未改。
- **零 git 写**（无 commit/push/tag/stash/checkout）· **零文件删除** · **达笔安装态/宿主快照只读**（仅读取 + 向 `C:\Temp\ecclaw-verify\asar\` 提取副本，未写达笔任何路径）。
- **宿主 MCP 工具数**：`grep -coE "name: *'[a-zA-Z0-9_.-]+'" resources/mcp/host-server.mjs` = **27**（本环实测）。
- 门禁四表与全量 L1 本环不跑（纯文档取证环；按计划文由环 4 统一验证）。
- 台账补丁：三笔（`append_stage` 1 → `stage_session_id` → `stage_done` 1 + `bump_current_stage` + `next_session_id` + `append_stage` 2），经 `docs/relay/relay-ledger.ps1` 闸门提交；patch 文件 `docs/relay/c60-stage1-*.json`。
- 下一环 prompt 推进：按实测八处 + completion rule 两端推进改写 `docs/relay/next-relay-prompt.txt`（含 `STAGE PLAN` 保留四环原文，无语义改动）。

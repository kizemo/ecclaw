# stage 2 · C60 链 · 剩余能力取证（二）：内核-外壳通信协议 · 迁移框架（Y2）

> 环：`relay-02of04` · 会话 `fe2670e2-531d-47cc-9d56-353feb6bba8e` · 链 `relay-chain-20261220-210040`（tag `1220-2100`）
> 计划文：`docs/plan-relay-c60.md` §4 Y2 · 交付物：本文件 · **零产品代码改动**（写集 = 本文件 + `C:\Temp\ecclaw-verify\*` 探针 + 台账补丁经闸门）
> 口径三档：**已验证** = 本环一手跑出的证据（带路径/行号/字节数/sha）；**推断** = 由证据合理外推；**未验证** = 本环无证据、不作断言。
> 能力定性四档：**已有 / 部分 / 缺位 / 未核实**。每条「缺位」附反证搜索关键词与零命中范围；「已有/部分」附最窄入口与实现规模。
> 编号说明：沿目标句七项顺序，内核-外壳通信协议 = 第 3 项、迁移框架 = 第 7 项（环 1 内部把邮件编为 ③；环 4 汇总时按目标句顺序统一编号）。

---

## §0 结论摘要

| 能力 | 定性 | 一句话结论 | 建议优先级 |
|---|---|---|---|
| ③ 内核-外壳通信协议 | **部分** | 外壳侧控制面已有（openclaw 内核进程管理 + CLI JSON 信封 + loopback HTTP+token 宿主桥 + stdio MCP 注入 + 4 条 gateway IPC）；内核侧端点/控制协议（runtime.json 端点握手、pid/generation 校验、token 控制通道、版本化通道表、状态推送）缺位 | **P2（中）** |
| ⑦ 迁移框架 | **缺位** | 产品码零迁移实现（仅 platform-package schemaVersion 严格相等 fail-closed 校验 + write-guard legacyTrust 旧格式落盘兼容）；达笔有多套迁移（OpenClaw IM/历史/记忆 11 个 IPC + 标记文件、技能迁移器 schemaVersion=2、SQLite `external_grant_migrations`、旧 JSON 改名 `.migrated`、商家/1688/凭证迁移） | **P3（低）** |

---

## §1 取证源与基线（全部一手）

| 源 | 路径 | 规模 / sha256 |
|---|---|---|
| 达笔 3.0.28 宿主主进程快照 | `C:/Temp/dabi-3028/new-main.js` | 4,334,035 B · 4,682 行 · sha256 `a0ed89304d92138ff95ff0e04529d244fe49dfd2c838d796ba5ad3a68fabb4f9`（环 1 复测值） |
| 达笔 asar 成员表（只读） | `C:/Temp/dabi-3028/new-members.json` | 915 个成员；关键词 `migrat|kernel|gateway|protocol|bridge|handshake` 仅命中 `dist-electron/electron/browser/private-browser-bridge.js` 1 项 |
| 达笔 worker 运行目录（路径口径） | `%LOCALAPPDATA%/com.dabiai.agentworkerd/run/agentworkerd/runtime.json` | 由 `new-main.js:93` `runtimeFilePath()` + `workerBaseDir()` 推出（本环只读源码，不访问该目录） |
| 本仓库 | `F:/soft/00selfmade/ecclaw` HEAD `b3a202e` | tracked 干净；产品码零改动 |

**本环探针**（均在 `C:\Temp\ecclaw-verify\`，只读；未写达笔安装态一个字节）：
`c60-s2-probe.cjs`（new-main.js 关键词普查，4 组）→ `c60-s2-proto.out.txt` / `c60-s2-proto2.out.txt` / `c60-s2-mig.out.txt` · `c60-s2-ident.cjs`（标识符 + asar 成员普查）→ `c60-s2-ident.out.txt` · `c60-s2-detail.cjs`（有界上下文）→ `c60-s2-gw1.txt` / `c60-s2-kernel1.txt` / `c60-s2-migipc.txt` / `c60-s2-cwb.txt` 等 · `c60-s2-dump.cjs` / `c60-s2-dump2.cjs` → `c60-s2-dump.out.txt` / `c60-s2-dump2.out.txt`。
**注**：`new-main.js:行号` 来自探针脚本的偏移→行号映射；快照是压缩产物（L1 等为超长行），同时标 `@char` 便于复核。

---

## §2 能力③ 内核-外壳通信协议

### 2.1 达笔侧（**已验证**）

达笔架构：外壳 = Electron 主进程（`new-main.js`）；内核 = 独立 worker 守护进程 `com.dabiai.agentworkerd`（`resolveWorkerBin` 解析二进制，`new-main.js:4680` @4316273）。两者通信协议由四层组成：

1. **WorkerManager 进程监督**：`WorkerManager` 类 `new-main.js:2870`（@2191400 区）——构造时注入 `env.BOUNDARY_WORKER_CONTROL_TOKEN=randomUUID()`、`launchId=randomUUID()`、`readyTimeoutMs=60000`（@2193138）；崩溃重启退避 `[1e3,2e3,4e3,8e3,16e3]` 最多 5 次（同区 `CRASH_RESTART_BACKOFF_MS` / `CRASH_RESTART_MAX_ATTEMPTS`）；存储锁失败三模式 `STORAGE_LOCK_PATTERNS`（`Cannot acquire lock` / `Database already open` / `unified storage lock`）触发 stale worker 回收。
2. **runtime.json 端点握手**：内核写 `<baseDir>/run/agentworkerd/runtime.json`（`runtimeFilePath()` `new-main.js:93` @167197；`baseDir` = `dataLocalDir()/com.dabiai.agentworkerd`）；`readRuntimeFile()` `new-main.js:2867` @2178921 要求 `schema` 为 number 且 `pid` 为 number 才认；`endpointFromRuntime(expectedPid)` `new-main.js:2870` @2195198 校验 `rt.pid === expectedPid` 且 `http`/`ws` 齐备，产出 `httpBaseUrl`（`http://addr:port`）、`wsUrl`（`ws://addr:port`）、`browserBridge`（`ws://addr:port` + `token`）；win32 缺 `control` 端点告警 `warnMissingControlOnce`。
3. **控制通道协议（token + JSON over TCP）**：`requestControl(endpoint, token, type)` `new-main.js:2867` @2177205——`net.connect({host: addr, port})`，connect 后 `socket.end(JSON.stringify({token, type}))`，读完整 JSON 响应；连接超时 3000ms / 请求超时 5000ms（`DEFAULT_CONNECT_TIMEOUT_MS` / `DEFAULT_REQUEST_TIMEOUT_MS` 同处）；`parseResponse()`（@2175424 区）校验 `{ok:true, state∈WORKER_STATES(starting/ready/draining/stopping), pid:number, generation:number, version:string}` 或 `{ok:false,...}`；`WorkerControlError` 分阶段 `connect`/`write`/`read`/`parse`；关闭流程 `requestControl(runtime.control, token, "shutdown")` `new-main.js:2872` @2208800。
4. **外壳 IPC / 事件协议**：
   - `registerWorkerIpc(manager)` `new-main.js:2867` @2175424：`worker:endpoint`、`worker:status`，事件 `worker:ready` 广播全部窗口。
   - `registerGatewayIpc(worker)` `new-main.js:2456` @1285993：`gateway:status` / `gateway:start` / `gateway:stop` / `gateway:restart`，事件 `gateway:status-changed` 广播。
   - 渲染侧版本化通道表 `new-main.js:1` @34608：`CLIENT_WEB_BRIDGE_VERSION=1`、`CLIENT_WEB_SKELETON_SCHEMA_VERSION=1`、`CLIENT_WEB_PAGES=["recharge","account","enterprise","registration-invite"]`、`CLIENT_WEB_CHANNELS`（15 个：appearance/documentReady/navigation/billingRefresh/authInvalid/activated/modalState/transientState/toast + gatewayStatusGet/Changed/Start/Stop/Restart）、`CLIENT_WEB_HOST_CHANNELS`（`client-web` 与 `settings-client-web` 各 5 个）。
   - 插件应用桥 `new-main.js:1` @9364：`PLUGIN_APPLICATION_CONNECTION="plugin-application:connection"`、`PLUGIN_APPLICATION_REQUEST="plugin-application:request"`；标识符普查命中 `isBridgeSender`×14、`RendererBridgeError`×12、`RendererRequestBridge`×3、`workerReadonlyBridge`×9、`workerStorageBridge`×8、`PrivateBrowserBridge`×2。
5. **区分（避免误归）**：`withGatewaySession`（`new-main.js:1329` @813724）与 `new-main.js:4670` @4026479 的 `authorization: Bearer <token>` + `x-boundary-desktop-version` 头是**云端连接器网关**协议，不是本机内核-外壳通信；`jsonrpc:"2.0"` 仅出现 2 次（`new-main.js:4614` @3841085/@3841228，为共享导入/工具 HTTP 端点，非内核控制面）。

### 2.2 ecclaw 侧（**已验证** + 反证）

- **内核进程管理（已有）**：`electron/main/gateway.ts:9-18` 注释「openclaw 内核（gateway）进程管理」，来源优先级 `ECCLAW_OPENCLAW_BIN` → 应用内 `node_modules/openclaw/openclaw.mjs` → PATH（`:26-38` `resolveOpenclaw`）；`startGateway` `:89-142` 默认端口 43117（`:97`）、`spawn(<bin>, [...args, 'gateway', '--port', <chosen>])`（`:102-106`）；`gatewayEnv()` `:62-75` 显式写 `HOME/USERPROFILE/OPENCLAW_STATE_DIR/OPENCLAW_CONFIG_PATH/ECCLAW_DESKTOP/ELECTRON_RUN_AS_NODE`；`stopGateway`/`restartGateway` `:144-156`。
- **健康探测（TCP 轮询，无握手）**：`gateway.ts:158-182` `waitForHealth` 每 600ms `net.connect(127.0.0.1, port)` 探活，单次 1500ms 超时；预算 `GATEWAY_HEALTH_TIMEOUT_MS=120_000`（`:60`，注释实测冷启动 31–47s）；`:159` 注释「gateway 是 WebSocket 服务，没有 HTTP 健康端点；这里做 TCP 端口探测」⇒ **外壳并未建立到内核的 WS/HTTP 会话，也不知道内核端点文件**。状态形状 `gateway.ts:77-87`（running/pid/port/baseUrl `http://127.0.0.1:<port>`/binary/error）。
- **对话适配层（CLI JSON 信封协议）**：`gateway.ts:198-207` `chatSend` → `chatViaCli` `:264-303`：spawn `openclaw agent --json --message <text> --session-id <id> --local`（`:299` 先带 `--local`，非 0 退出再回退不带）；`extractReply` `:215-243` 解析真实信封 `{payloads:[{text}], meta:{terminalReply, finalAssistantVisibleText}}`（注释 `:210-213` 记 2026-11-02 实测）。
- **外壳侧 IPC**：`electron/main/index.ts:518-521` 注册 `gateway:status` / `gateway:start` / `gateway:stop` / `gateway:restart`；`electron/preload/index.ts:97` `ipcRenderer.invoke('gateway:status')`。**反证**：`grep "gateway:status-changed"` 在 `electron/` 零命中 ⇒ 无状态变更推送事件。
- **宿主桥（内部反向通道 · loopback HTTP + token）**：`electron/main/host-bridge.ts:67-76` 注释「宿主桥（loopback HTTP）—— 让 openclaw 内核里的 MCP 服务能回调 ecclaw 主进程……只绑 127.0.0.1；每个请求必须带 x-ecclaw-token」；端点文件 `<stateDir>/host-bridge.json` `:90-92`；`startHostBridge` `:487`、token `crypto.randomBytes(24).toString('hex')` `:489`；路由仅 `GET /events`（SSE，`:444-450` 校验 token、`:500-501`）与 `POST /rpc`（`:504`、`:508` 校验 token），能力分发 `dispatch` `:224-441`；`stopHostBridge` `:550-556`。
- **内核方向注册（stdio MCP）**：`electron/main/mcp-bridge.ts:20` `MCP_SERVER_NAME='ecclaw-host'`；`ensureMcpServer` `:59-94` 把 `resources/mcp/host-server.mjs` 复制到状态目录并写入 openclaw 配置 `mcp.servers['ecclaw-host'] = {enabled, transport:'stdio', command: process.execPath, args:[scriptPath], env:{ELECTRON_RUN_AS_NODE, ECCLAW_HOST_BRIDGE_FILE}}`（`:43-53` `childEnv`）；`index.ts:855-856` 启动时 `startHostBridge()` + `ensureMcpServer()`。
- **配置面**：`electron/main/openclaw-config.ts:153` 读内核默认模型、`:218` 写入默认模型（`agents.defaults.model.primary`）。
- **反证搜索**（范围 `electron/`，`grep -E "WebSocket|ws://|wss://|socket.io|createConnection|http\.request|fetch\("`）：仅 4 文件 6 处（`gateway.ts` 1 处为注释「WebSocket 服务」、`browser-image-assistant.ts` / `openclaw-config.ts` / `package-repository.ts` 为外部 HTTP 用途）⇒ **无任何连接内核 ws 端点的握手代码**；`electron/` 无 `runtime.json` / `worker:endpoint` / `BOUNDARY_WORKER_CONTROL_TOKEN` / `CLIENT_WEB_BRIDGE_VERSION` 等标识符。

### 2.3 定性与缺口

- **定性：部分**（外壳侧控制面已有：内核进程拉起/停/重启 + 4 IPC + CLI JSON 信封 + loopback HTTP token 宿主桥 + stdio MCP 注入；内核侧端点/控制协议缺位）。
- **缺口**：内核写出的端点文件（pid/http/ws/control/browser_bridge）及其 pid 校验 · token 控制通道（connect/write/read/parse 分阶段错误）· 内核重启退避与 stale worker 回收/存储锁检测 · `gateway:status-changed` 状态推送 · 渲染侧版本化通道表与插件应用桥。
- **最小补位轮廓**：① 在 `gateway.ts` 增加 status 变更广播（`webContents.send('gateway:status-changed')`，对齐 `index.ts:518-521` 现状，零新增依赖）；② 进程监督加固：`startGateway` 失败后按 `[1s,2s,4s,8s,16s]`（≤5 次）退避、识别端口占用/stale pid 并回收（现有 `index.ts:879-881` 仅有退出回收注释）；③ 若 openclaw 内核暴露 runtime 端点文件，则在 `gateway.ts` 增加「端点文件读取 + pid 匹配 + token 控制」最小协议（复用 `host-bridge.ts` 的 token 文件模式）；否则保持 CLI 信封为唯一真源并写明；④ 通道常量集中定义 + 版本号（照 `CLIENT_WEB_BRIDGE_VERSION` 形态）防漂移。⑤ 全程**零新增依赖、宿主 MCP 恒 27、不新增第二个 MCP server**。
- **建议优先级：P2（中）** —— 现有路径可跑通对话与宿主桥，缺口集中在健壮性与互操作，不影响主流程但决定稳定性上限。

---

## §3 能力⑦ 迁移框架

### 3.1 达笔侧（**已验证**）

达笔有多套并存的迁移设施（快照内 `migrat` 384 处、`migrate` 124 处、`legacy` 480 处）：

1. **OpenClaw 迁移 IPC（11 个 handler）**：`registerMigrationIpc()` 定义 `new-main.js:2867` @2130624，在 `registerAllIpc` 调用 `new-main.js:2867` @2161073。handler 全表：`migration:openclaw-history:pins` · `migration:openclaw-im:needed` · `migration:openclaw-im:import` · `migration:openclaw-im:complete` · `migration:openclaw-history:inspect` · `migration:openclaw-history:complete` · `migration:openclaw-memory:read` · `migration:openclaw-memory:done` · `migration:openclaw-memory:complete` · `migration:conversation-project-backfill:done` · `migration:conversation-project-backfill:complete`。
2. **迁移标记文件**：
   - IM 标记 `markerFile2()` = `join(workerBaseDir(), "migrations", "openclaw-im-v1.json")` `new-main.js:2865` @2118481；`isOpenClawImMigrationNeeded()` `:2865` @2121258（`marker.state==="done"` ⇒ false；`pending` 或 `readLegacyChannelAccounts(paths.legacyOpenClawStateDir()).length>0` ⇒ true）；`migrateOpenClawIm(raw)`（校验入参、`agentInstanceId` 变化时报「IM 迁移未完成，当前默认实例已变化」）。
   - 历史迁移：`inspectOpenClawHistoryMigration()` `new-main.js:2865` @2118285 返回 `{status:"completed"}` / `{status:"available", conversations}` / `{status:"none"}`；`completeOpenClawHistoryMigration(input)` `:2865` @2118481（要求 `conversationIds[]` 非重 + `declined:boolean`，重复标记只告警不覆盖）。
   - 旧记忆：`readOpenClawLegacyMemory()` `new-main.js:2867` @2129000 区（读 `paths.openclawLegacyMemoryFile()`）。
3. **技能迁移器**：`LegacySkillMigrator` 类 `new-main.js:4670` @4094369：`ensureMigrated` → `migrate` + `migrateLegacyDisplayNames`；按 `agentInstanceId$workspaceDir` 做 in-flight 去重；迁移记录 `readMigrationRecord(workspaceDir)` `:4670` @4105272 要求 `schemaVersion===2`，返回 `{schemaVersion:2, source:"openclaw-v1", completedAt, ...counts}`；旧显示名 `readLegacyDisplayNames(paths.legacySkillDisplayNamesFile())`；标识符 `workerLegacyMigrationMarkerFile`·`workerLegacyDisplayNameMigrationMarkerFile`·`workerSkillMigrationRoot`·`recordCompletedMigration`·`writeCompletedMigration`。
4. **SQLite 命名迁移表**：`initializeGrantsDb(db)` `new-main.js:2` @122065 建 `external_grant_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)`（`:26` @122900），随后 `copyFileLibraryGrants(db)` + `migrateLegacyJsonStore(db)`（`:30` @123011）；`migrateLegacyJsonStore` `:33` @124346 把 `external-grants.json` 逐行 `INSERT OR IGNORE` 进表后 `renameSync(file, file+'.migrated')`（@124546），失败回滚并 `rmSync`；`:47` @125265 重命名 `.migrated`。
5. **其他迁移**：`dabiApiCredentialMigrationFile()` `new-main.js:1` @60946（`authDir()/dabi-api-key-migration-v1.json`）；1688 cookie 迁移 `legacy1688Migration` / `legacy1688CookieMigrationCompletedAt` / `markLegacy1688CookieMigrationCompleted`（标识符普查各 5/10/2 次）；商家迁移 `merchantMigrateCurrent()` `new-main.js:3998` @3093756 + IPC `BROWSER_MERCHANT_MIGRATE_CURRENT` `new-main.js:4175` @3560370；worker data_dir 迁移失败日志 `"worker data_dir 迁移失败，将保留已有设置"` `new-main.js:4680` @4316273。
6. **压缩与漂移信号**：`readMigrationRecord` 对非 `schemaVersion===2` 记录返回 null（无自动升级）；迁移完成标记均为幂等写（已有标记只 `console.warn` 不覆写）。

### 3.2 ecclaw 侧（**已验证** + 反证）

- **反证搜索**（范围 `electron/ src/ resources/`，`grep -rniE "migrat|迁移"`）：**0 文件命中**；范围扩到 `tools/` 仅 1 处注释（`tools/lib/p3m-fixture.cjs:26`「C58 改名后的迁移缺口」，非迁移实现）。`electron/` 无 `migration:` IPC、无迁移标记文件、无 migration 记录 schema。
- **仅有的版本兼容代码（非迁移框架）**：
  - `electron/main/platform-package/protocol.ts:46` 定义 manifest `schemaVersion: number`；`:99-101` 严格相等校验 `schemaVersion !== PACKAGE_PROTOCOL_VERSION` ⇒ 推入 `schema_version_unsupported` 错误（fail-closed，**无旧版本转换路径**）；`:208` 写出当前版本 1；自测 `electron/main/platform-package/site-match.selftest.mjs:143-144` 断言 `schemaVersion:2` 判红。
  - `electron/main/write-guard.ts:547-562` `legacyTrust` 标志 ⇒ 以旧格式字符串落盘（`format:'string'`），属**写入格式兼容**，不迁移既有数据。
  - `electron/main/document-preview.ts:7044` / `:7357` 的 `legacy` 变量是 DOCX/XLSX 密码属性旧写法解析，与数据迁移无关。
- **结论：产品码零迁移框架实现**。

### 3.3 定性与缺口

- **定性：缺位**（关键词 + 零命中范围见 §3.2）。
- **缺口**：迁移注册/命名表与幂等 apply · 迁移标记记录（schemaVersion/source/completedAt）· 旧状态导入（openclaw 旧 IM/历史/记忆、技能旧显示名）· 旧 JSON→SQLite 一类格式升级刀 · 迁移 CI/自测基线。
- **最小补位轮廓**：① `electron/main/migrations/` 最小框架：命名迁移列表 + 每项标记文件（`{schemaVersion, name, appliedAt}`，已有标记幂等跳过并记告警）+ `ensureMigrated()` 入口；② 首批候选仅在出现真实旧数据时立项：ecclaw 与达笔共用 `<userData>/openclaw/.openclaw` 接缝（`gateway.ts:16-17` 注释），若用户从达笔/旧版迁入，可先做「openclaw 旧渠道账号/记忆只读导入 + 标记」；③ platform-package 保持 fail-closed 版本校验，出现 v2 时再加一步显式升级刀；④ 不改门禁阈值、不新增依赖。
- **建议优先级：P3（低）** —— ecclaw 当前无历史数据迁移需求；属触发式立项（旧数据/达笔迁入成为需求时启动）。

---

## §4 环 4 交叉抽查锚点（每项 ≥1 条一手证据，可直接复跑）

| 能力 | 建议复核锚点 |
|---|---|
| ③ 内核-外壳通信协议 | 达笔：`new-main.js:2870` `endpointFromRuntime`（@2195198 http/ws/browserBridge token）；`new-main.js:2867` `requestControl`（@2177205 JSON over TCP）与 `registerWorkerIpc`（@2175424）；`new-main.js:2456` `registerGatewayIpc`（@1285993）；`new-main.js:1` @34608 `CLIENT_WEB_CHANNELS`。ecclaw：`electron/main/gateway.ts:97-106` spawn、`:158-182` TCP 健康探测；`host-bridge.ts:487-508` loopback+token；`mcp-bridge.ts:59-94` stdio MCP；`electron/main/index.ts:518-521` 4 IPC；grep `gateway:status-changed` 在 `electron/` = 0 |
| ⑦ 迁移框架 | 达笔：`new-main.js:2867` `registerMigrationIpc`（@2130624，11 handler）；`:2865` `inspectOpenClawHistoryMigration`（@2118285）+ `markerFile2`（`migrations/openclaw-im-v1.json`）；`:4670` `LegacySkillMigrator`（@4094369）+ `readMigrationRecord` schemaVersion===2（@4105272）；`:26/:30/:33` `external_grant_migrations` 表与 `migrateLegacyJsonStore`。ecclaw：`electron/main/platform-package/protocol.ts:99-101` 严格校验；grep `migrat|迁移` 于 `electron/ src/ resources/` = 0 文件（`tools/lib/p3m-fixture.cjs:26` 仅注释） |

---

## §5 纪律自证（本环）

- **零产品代码改动**：只写本文件 + `C:\Temp\ecclaw-verify\*` 探针 + 台账 patch（经闸门）；`electron/` `src/` `resources/` `tools/` 未改。
- **零 git 写**（无 commit/push/tag/stash/checkout）· **零文件删除** · **达笔安装态/宿主快照只读**（仅 `readFileSync`，未写达笔任何路径）。
- **宿主 MCP 工具数**：`grep -c "name: *'[a-zA-Z0-9_.-]+'" resources/mcp/host-server.mjs` = **27**（本环实测）。
- 门禁四表与全量 L1 本环不跑（纯文档取证环；按计划文由环 4 统一验证）。
- 台账补丁：三笔合一（`stage_done` 2 + `bump_current_stage` + `next_session_id` + `append_stage` 3 + `ledger_docs_append` + `notes_append`），经 `docs/relay/relay-ledger.ps1` 闸门 DryRun + commit；patch 文件 `docs/relay/c60-stage2-*.json`。
- 下一环 prompt 推进：按实测锚点改写 `docs/relay/next-relay-prompt.txt`（环号/产物名/会话 id/下一环名，其余不动；含 completion rule 两端）。

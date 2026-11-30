# C9 分离窗口 / 工具栏 —— ecclaw 现状核查（stage 1）

> 阶段：第一百五十四阶段 · C9 链 stage 1（只读现状核查，**零产品码改动**）
> 仓库根：`F:/soft/00selfmade/ecclaw`（任务书写的 `C:/soft/...` 不存在，本仓在 F: 盘）
> 取证方式：全文件正则统计（`ipcMain.handle/on` 多行注册也能数到；逐行 grep 会漏 6 个 canvas 通道）+ 定点读码
> 计数口径：`electron/` 与 `src/` 下所有 `.ts/.tsx/.cjs/.js`；排除 `docs/`、`out/`、`node_modules/`

---

## §1 窗口现状

### 1.1 BrowserWindow：**全仓 1 个**

| 位置 | 事实 |
|---|---|
| `electron/main/index.ts:187` | `mainWindow = new BrowserWindow({...})`，在 `createWindow()`（`index.ts:180`）里 |

参数逐项（`index.ts:187-220`）：

| 参数 | 值 | 行 |
|---|---|---|
| `show` | `!sandbox`（`sandbox = process.env.ECCLAW_SANDBOX === '1'`） | 186, 189 |
| `width` / `height` | `1440` / `900` | 190-191 |
| `minWidth` / `minHeight` | `1080` / `680` | 192-193 |
| `backgroundColor` | `THEME_CHROME[theme].bg`（主题随 settings `uiTheme`） | 194 |
| `title` | `'ecclaw'` | 195 |
| `icon` | `resources/icon.ico`（win32）/ `icon.png` | 196-202 |
| `titleBarStyle` | `'hidden'`（自绘标题栏，去掉系统窗框与菜单栏） | 205 |
| `titleBarOverlay` | `{ color: THEME_CHROME[theme].title, symbolColor: ..., height: 35 }` | 208-212 |
| `autoHideMenuBar` | `true`（且 `Menu.setApplicationMenu(null)`，见 `index.ts:239`） | 213, 239 |
| `webPreferences.preload` | `path.join(__dirname, '../preload/index.js')` | 215 |
| `webPreferences.contextIsolation` | `true` | 216 |
| `webPreferences.nodeIntegration` | `false` | 217 |
| `webPreferences.sandbox` | `false` | 218 |
| `parent` / `alwaysOnTop` / `modal` / `resizable` | **未给**（缺省；无父子窗口、无置顶、无模态） | — |

生命周期附属事实：

- 沙箱分支：`ready-to-show` → `showInactive()`，兜底 15s 定时器（`index.ts:222-238`）。
- 载入：dev 走 `ELECTRON_RENDERER_URL` + query `theme/font/fs/density`；prod 走 `loadFile('../renderer/index.html', { query: 同上 })`（`index.ts:265-273`）。
- `setWindowOpenHandler`：**所有** `window.open` 一律 `shell.openExternal` + `{action:'deny'}`（`index.ts:241-244`）——目前没有任何“开新窗口”的口子。
- `app.on('activate')` → `BrowserWindow.getAllWindows().length === 0` 时 `createWindow()`（`index.ts:597`）——macOS 复活路径会再造一个窗口实例。
- `app.on('window-all-closed')` → 非 darwin 退出（`index.ts:601-603`）。

### 1.2 WebContentsView：**浏览器标签页载体，每标签页 1 个**

| 位置 | 事实 |
|---|---|
| `electron/main/browser-host.ts:427` | `new WebContentsView({ webPreferences: {...} })`，在 `createTab()`（`browser-host.ts:422`）里 |
| `browser-host.ts:445` | `this.owner.contentView.addChildView(view)` —— 挂到 **owner 窗口** 的 contentView 下 |

`webPreferences`（`browser-host.ts:428-441`）：

| 参数 | 值 |
|---|---|
| `contextIsolation` | `true` |
| `nodeIntegration` | `false` |
| `sandbox` | `true` |
| `webSecurity` | `true` |
| `preload` | `../preload/browser-tab.js`（**C8 新增的标签页专用 preload**） |
| `backgroundThrottling` | `false`（后台标签页保活） |
| `partition` | `tabPartition`（默认 `persist:ecclaw-host`；多账号时按 profile 换 partition） |

- `owner` 是**构造注入**的 `BrowserWindow`（`browser-host.ts:285`），由 `initHost(mainWindow, certWarningBaseUrl())`（`index.ts:245` → `host-service.ts:80`）传入。**这是「把 view 迁到另一个窗口」现成的接缝。**
- 摆放位置：渲染进程测得占位盒矩形 → `host:set-viewport`（`index.ts:352`）→ 主进程摆 view；`null` = 隐藏。
- `WebContentsView` 本身没有 `frame / parent / alwaysOnTop / show` 这类窗口级参数。

### 1.3 不存在的东西（已 grep 确认）

- `new BrowserView`：**0**
- `WebContentsView` 以外的 view：0（`browser-host.ts` 是唯一使用点）
- `<webview>` / `webviewTag`：**0**
- 第二个 `BrowserWindow`：**0**（`grep "new BrowserWindow" electron/` 只命中 `index.ts:187`）

### 1.4 第二渲染入口：`src/cert-warning.html`（C8）

| 事实 | 位置 |
|---|---|
| vite renderer 输入追加 `cert-warning` 条目 | `electron.vite.config.ts:26-27`（产物 `out/renderer/cert-warning.html`） |
| 页面源 | `src/cert-warning.html` + `src/cert-warning/main.ts` + `src/cert-warning/cert-warning.css` |
| URL 构造 | `index.ts:174-178` `certWarningBaseUrl()`（dev `${ELECTRON_RENDERER_URL}/cert-warning.html`，prod `file://.../out/renderer/cert-warning.html`） |
| 加载方式 | `browser-host.ts:333-343` `showCertInterstitial()`：证书失败时对**同一个标签页的 webContents** 调 `wc.loadURL(target)` |
| 专用 preload | `browser-host.ts:432` → `../preload/browser-tab.js` |
| 暴露 | `electron/preload/browser-tab.ts:12` `contextBridge.exposeInMainWorld('__certWarning', { proceed, goBack })` |
| IPC | `index.ts:413-414` `ipcMain.on('browser-cert:proceed' / 'browser-cert:goBack')` |
| 来源校验 | `browser-host.ts:372-375` `isCertWarningWebContents()`（主进程验 sender，fail-closed） |

**形态判定：不是独立窗口，也不是独立标签页** —— 它是**原窗口原标签页的 webContents 被导航到一张内部页**（partition 仍是该标签页的 partition；浏览器前进/后退历史会短暂经过这张内部页，见 `browser-host.ts:388` `dropCertWarningHistoryEntries` 的补偿逻辑）。它是「第二渲染入口」，不是「第二个窗口」。

---

## §2 IPC 命名空间表

**总通道数 = 113**（`handle` 111 + `on` 2；`ipcMain.handle/on/handleOnce` 去重后 113 个唯一通道名）。
注册点只有两处：`electron/main/index.ts`（96）与 `electron/main/canvas/index.ts`（17）。

| 命名空间 | 通道数 | 代表通道 | 是否进共享类型 |
|---|---|---|---|
| `host` | **59** | `host:tabs` / `host:tab-open` / `host:navigate` / `host:write-guard-mode` / `host:host-events` / `host:profiles` | ✅ `EcclawApi.host`（`shared/types.ts:1127+`） |
| `canvas` | **17** | `canvas:get-snapshot` / `canvas:apply-operations` / `canvas:export-png` | ✅ `EcclawApi.canvas` |
| `packages` | **11** | `packages:list` / `packages:repo-install` / `packages:run-action` | ✅ `EcclawApi.packages` |
| `providers` | **6** | `providers:list` / `providers:set-default` | ✅ `EcclawApi.providers` |
| `files` | **6** | `files:list` / `files:preview` / `files:preview-image` | ✅ `EcclawApi.files` |
| `gateway` | **4** | `gateway:status/start/stop/restart` | ✅ `EcclawApi.gateway` |
| `skills` | **4** | `skills:list/read/save/delete` | ⚠️ `EcclawApi.skills` 只有 3 个方法（`delete` 未暴露） |
| `browser-cert` | **2** | `browser-cert:proceed` / `browser-cert:goBack` | ❌ **不进共享类型**（走 `browser-tab.ts` preload + 局部 `declare global`） |
| `chat` | **2** | `chat:send` / `chat:history` | ✅ `EcclawApi.chat` |
| `settings` | **2** | `settings:get` / `settings:set` | ✅ `EcclawApi.settings` |

逐条清单（通道 @ 文件:行）见下方附录 A。

**main → renderer 推送通道（8 条，`webContents.send`）**：
`host:download-event`（`browser-host.ts:655`）、`host:tab-updated`（`:665`）、`host:find-result`（`:1218`）、`host:find-command`（`:1232`）、`host:write-approval-request`（`index.ts:249`）、`host:write-approval-update`（`:254`）、`host:host-event`（`:259`）、`files:changed`（`:385`）。
**这 8 条全部只发给 `owner` / `mainWindow` 单个窗口**（无多窗口广播）——这是 C9 跨窗口同步的第一缺口。

**契约一致性核对**：preload 里 `ipcRenderer.invoke` 的每个通道，主进程都有 handler（0 悬空）；反向只有 `skills:delete`（`index.ts:533`）已注册但 preload 未暴露。

---

## §3 preload 暴露面

**2 个 preload 文件**（`electron.vite.config.ts:17-19` 两个输入：`index` + `browser-tab`）。

| preload | 暴露全局名 | 组数 | 方法数 | 明细 |
|---|---|---|---|---|
| `electron/preload/index.ts`（389 行） | `window.ecclaw`（`:389` `exposeInMainWorld('ecclaw', api)`） | 9 | **118** | `gateway` 4 / `providers` 6 / `packages` 11 / `host` **66** / `skills` 3 / `files` 7 / `chat` 2 / `settings` 2 / `canvas` 17 |
| `electron/preload/browser-tab.ts`（12 行，C8 新增） | `window.__certWarning`（`:12`） | 1 | **2** | `proceed()` / `goBack()`，fire-and-forget（`ipcRenderer.send`） |

说明：

- `host` 组 66 = **59 条 invoke + 7 条事件订阅**（`onDownloadUpdate` / `onFindResult` / `onFindCommand` / `onTabUpdate` / `onWriteApproval` / `onWriteApprovalUpdate` / `onHostEvent`）。
- `files` 组 7 = 6 invoke + `onChanged`（订阅 `files:changed`）。
- `skills` 组只有 3 个（`list/read/save`），主进程的 `skills:delete` 无渲染侧入口。
- preload 的类型真源是 `EcclawApi`（`electron/shared/types.ts:1127-1456`），**加/改通道必须同时改 preload 实现与该接口**。
- `browser-tab.ts` 用的 `window.__certWarning` 声明在 `src/cert-warning/main.ts:13-16`（局部 `declare global`），**不在**共享类型里。

---

## §4 工具栏与命令面现状

**没有命令面板 / 命令注册表**：`CommandPalette`、`command-palette`、`commandBar`、`command-bar` 在 `src/` 内 0 命中；应用菜单被 `Menu.setApplicationMenu(null)` 干掉（`index.ts:239`）。也没有快捷键注册中心（只有零散的 `onKeyDown`）。

现有的「工具栏」共 5 类，全部是**视图内部的自绘条**，不是全局命令面：

| 名称 | 文件:行 | testid | 内容 |
|---|---|---|---|
| 应用自绘标题栏 | `src/App.tsx:591` | `topbar` | `ecclaw › 面包屑` + 侧栏折叠按钮（`topbar-slim`）+ 刷新（`topbar-refresh`）。**是面包屑条，不是命令条** |
| 浏览器地址/导航条 | `src/views/Workbench.tsx:3283` | `wb-toolbar`（`.wb-bar`） | 后退/前进/刷新/主页/地址栏 `wb-url`/omnibox 联想 `wb-omni` |
| 浏览器标签条 | `src/views/Workbench.tsx:2992`（`wb`）、`:3007`（`wb-tabs`） | `wb` / `wb-tabs` | 标签页、分组徽标、竖/横标签栏、搜索面板 `wb-search` |
| 画布控件条 | `src/views/Canvas.tsx:1523` | `canvas-toolbar` | 画布缩放/适配/导出等 |
| 文档预览控件条 | `src/App.tsx:1611` | `doc-preview-toolbar` | PDF/DOCX 预览控件 |

设置页的「导航」是**活动栏**（左侧图标条）：`NAV` 数组（`src/App.tsx:112-124`，8 项：desktop/chat/models/skills/packages/files/host/canvas）+ 底部固定设置按钮（`App.tsx:552-556`）。不是工具栏。

**视图切换机制**：

- 视图枚举 `type View`（`src/App.tsx:61-71`）：`desktop | chat | models | skills | packages | files | host | canvas | settings`（9 值）。
- 状态：`const [view, setView] = useState<View>('chat')`（`App.tsx:211`）；切换函数 `go()`（`App.tsx:326`）。
- DOM 暴露：`<main className="main" data-view={view}>`（`App.tsx:590`）——**`data-view` 是断言锚点**（沿用 `data-theme` / `data-density` 机制）。
- 「工作台」= `desktop` 视图 → `src/views/Workbench.tsx`（最大视图文件，3000+ 行，含标签条/地址栏/搜索面板/书签/分组拖拽）。

---

## §5 跨窗口 / 跨视图状态真源清单

### 5.1 落盘文件（事实上的单一真源）

| # | 文件 | 位置（写入方） | 存什么 | 谁读它 |
|---|---|---|---|---|
| 1 | `<userData>/ecclaw-settings.json` | `openclaw-config.ts:307`（`writeSettings` **浅合并**） | 顶层扁平键：`uiTheme`(`index.ts:113`)、`hostWriteGuard`(`index.ts:421`)、`hostWriteGuardAllowlist`(`write-guard.ts:237/305/374/423`)、`browserTabGroups`(`Workbench.tsx:1203`)、`browserTabOrder`(`1266`)、`browserTabPosition`(`631`)、`browserVerticalTabsCollapsed`(`638`)、`browserVerticalTabsWidth`(`661`)、书签族(`1949-1985`)、`defaultView`(`App.tsx:338`)、`uiFont/uiFontSize/uiDensity`(`344-356`)、`previewAutoRender`、`packageRepo`、`testProviderBeforeSave`、`autoStartGateway`、`lastAutoStart` | `settings:get`(`index.ts:549`) → 渲染侧 `api.settings.get()`；主进程 `readSettings()` |
| 2 | `<openclawStateDir>/host-history.json` | `host-history.ts:64` | 历史 URL | `host:history-suggest/list/remove` |
| 3 | `<openclawStateDir>/host-downloads.json` | `host-downloads.ts:44` | 下载记录 | `host:downloads-*` |
| 4 | `<openclawStateDir>/host-profiles.json` | `host-profiles.ts:33` | 店铺登录态 profile（partition 映射） | `host:profiles/profile-create/use/remove` |
| 5 | `<openclawStateDir>/host-clear-data-prefs.json` | `host-clear-data-prefs.ts:28` | 清理数据偏好 | `host:clear-data-prefs` |
| 6 | `<openclawStateDir>/host-session.json` | `host-session.ts:65` | 宿主会话态 | 宿主服务内部 |
| 7 | `<openclawStateDir>/host-bridge.json` | `host-bridge.ts:86` | 桥端口 + token | agent 侧 + `host:bridge-status` |
| 8 | `<openclawStateDir>/canvas-agent.json` | `paths.ts:62` | 画布 Agent 能力开关 | `canvas:get/set-agent-capability-enabled` |
| 9 | `<userData>/host-events/`（+ `exports/`） | `host-events.ts:120` / `:643` | 宿主事件 JSONL + 导出物 | `host:host-events` / `host:event-exports` |
| 10 | `<openclawStateDir>/canvas/` | `paths.ts:42` | 画布文档 JSON + media | `canvas:*` |
| 11 | `<openclawStateDir>/file-library/` | `paths.ts:39` | 文件库 | `files:*` |
| 12 | `<openclawStateDir>/openclaw.json` + `skills/` + `user-skills/` + `platform-packages/` | `paths.ts:13-33` | 内核配置 / 技能 / 平台包 | `packages:*`、`skills:*`、gateway |

`<openclawStateDir>` = `<userData>/openclaw/.openclaw`（`paths.ts:12`）。

### 5.2 主进程内存单例（跨窗口不可见）

| 单例 | 位置 | 存什么 | 谁读它 |
|---|---|---|---|
| `BrowserHost` 实例 | `host-service.ts:80` `initHost(win, ...)` → `browser-host.ts:203` 类 | `tabMap` / `tabOrder` / `activeTabId` / `agentTabId` / `certPending` / `certExceptions`（`browser-host.ts:205-290`） | 全部 `host:*` 通道 |
| 写操作护栏状态 | `write-guard.ts`（模块级 + settings 落盘双份） | 模式 / 白名单 / 票据队列 | `host:write-guard-*`、`host:write-approvals` |
| 证书例外表 | `cert-exceptions.ts` | 已放行 host | `browser-host.ts:311` `isHostAllowed` |
| host-bridge server | `host-bridge.ts` | loopback 端口 + token | agent 侧 |

**这些内存态没有跨进程/跨窗口的共享通道**——第二个窗口若要同步「当前标签页 / 活动页 / 票据队列」，只能靠新增 IPC 或把它们外移到文件真源。

### 5.3 渲染侧

- 无全局 store（无 zustand/redux）：状态在 React `useState` + `api.*` 调用。
- `src/lib/*.ts`（`bookmark-html.ts` / `bookmark-ops.ts` / `canvas-crop.ts` / `canvas-group.ts` / `downloads-view.ts` / `history-view.ts` / `tab-groups.ts`）= **纯函数模块**，无状态。
- `src/ui-prefs.ts` = 界面偏好的单一真源（落 settings 顶层扁平键）。

---

## §6 结论：C9 的可复用面与最小改动面（方向，非裁定）

### 6.1 现状里已经有的、可以直接复用的

1. **窗口创建已是函数式**：`createWindow()`（`index.ts:180-274`）把参数写死在一个 `BrowserWindow` 配置里 —— 参数化即可造第二个窗口，但 `webPreferences.preload`（同一个 `index.js`，正好）、`titleBarStyle/titleBarOverlay`、`show` 语义都要重新决策（第二个窗口大概不该复用「自绘标题栏 + 数据视图切面包屑」那套）。
2. **view 归属天然可迁移**：`WebContentsView` 的 `owner` 是构造注入（`browser-host.ts:285`），`owner.contentView.addChildView(view)`（`:445`）与 `removeChildView`（`:709`）成对存在 ⇒ 把某个标签页的 view 从主窗口搬到新窗口，只需换 owner，不必重写标签页逻辑。
3. **标签页生命周期整套现成**：`tabMap` / `tabOrder` / `activeTabId` / `createTab` / `closeTab` / `setActiveTab` / `emitTabs`（`browser-host.ts`）——分离窗口可复用「标签页数据模型」，只换「容器」。
4. **preload 已分两套**：`index.ts`（应用面）与 `browser-tab.ts`（标签页面）⇒ 新窗口用 `index.js` preload 即可直接拿同一套 `window.ecclaw` API；契约真源唯一（`shared/types.ts:1127` `EcclawApi`），改动点集中。
5. **状态真源已是文件级**：settings 顶层扁平键 + `host-*.json` ⇒ 跨窗口同步不必新造状态层，可复用 `settings:get/set`（浅合并）+ `host:tab-updated` 等推送通道。
6. **工具栏有 3 套现成实现可参照**（`wb-bar` / `canvas-toolbar` / `topbar`），但**没有通用命令面/菜单系统**（`Menu.setApplicationMenu(null)`）——C9 若要做「工具栏」，要么沿用某一视图的样式约定，要么新造一层。

### 6.2 最小改动面大致在这几处（供 controller 裁定）

| 处 | 文件 | 为什么要动 |
|---|---|---|
| a | `electron/main/index.ts`（`createWindow` 附近） | 第二个 `BrowserWindow` 的创建 + 生命周期 + 把 8 条 `webContents.send` 从「发单窗」改成「发所有窗」 |
| b | `electron/main/browser-host.ts` | `owner` 从单窗 → 「view 可归属到不同窗」；分离/归并语义（view 迁移、activeTab 归属） |
| c | `electron/main/host-service.ts`（`initHost` 单例持有） | 多 owner 还是 per-window 实例，决定内存态（tabMap / 护栏 / 证书例外）是否需要外移 |
| d | `electron/preload/index.ts` + `electron/shared/types.ts` | 新增窗口相关 API（分离/归并/窗口列表）**必须两处同改**（`EcclawApi` 是唯一契约真源） |
| e | `src/views/Workbench.tsx`（+ `src/App.tsx`） | 分离入口按钮 / 新工具栏 / `data-view` 与窗口路由 |
| f | settings 顶层扁平键 | 新键（如 `browserDetached*`）按既有铁律走**顶层扁平 + 浅合并**（`openclaw-config.ts:306-313`） |

### 6.3 风险与注意事项

- **新增 IPC 或新窗口 ⇒ 按既有口径必跑全量 L1**（台账 `ledger-archive-2026-11-29-phase152chain.json:120` 已写明「C9 = 新窗口 + 新 IPC ⇒ full L1 mandatory」）。
- **`sandbox: true` 的 WebContentsView + preload** 已在 C8 被证明可用（`browser-tab.ts` 在 sandbox view 里跑通了 contextBridge）；但**第二个 `BrowserWindow` 自身的 `sandbox: false`**，新窗口若要挂 `browser-tab.js` 需确认跨窗口 preload 装载。
- **内存态不可跨窗口共享**是 C9 最实质的技术债：tabMap / activeTabId / 护栏票据 / 证书例外目前都在主进程单例里。
- **`window.open` 全被 deny**（`index.ts:241`），所以现状下渲染层没有任何“自开窗口”的先例可抄。
- **别把 C8 的 cert-warning 当成“第二窗口”的先例**：它是同窗同 tab 的内部页，生命周期跟标签页走。

---

## 附录 A：113 个 IPC 通道全清单

### host（59）—— 全部在 `electron/main/index.ts`

`host:open`(350) `host:read-dom`(351) `host:set-viewport`(352) `host:status`(353) `host:tabs`(355) `host:tab-open`(356) `host:history-suggest`(360) `host:history-list`(364) `host:history-remove`(365) `host:downloads-list`(367) `host:downloads-remove`(368) `host:downloads-open`(369) `host:downloads-reveal`(370) `host:clear-data`(372) `host:clear-data-prefs`(374) `host:accounts`(376) `host:account-tab-open`(377) `host:content-extract`(380) `host:save-markdown`(382) `host:tab-close`(388) `host:tab-switch`(389) `host:tabs-reorder`(391) `host:tab-reload`(393) `host:tab-pinned`(394) `host:tab-muted`(397) `host:navigate`(400) `host:go-back`(401) `host:go-forward`(402) `host:reload`(403) `host:stop`(404) `host:find-in-page`(406) `host:find-stop`(411) `host:bridge-status`(415) `host:write-guard-mode`(419) `host:write-guard-mode-set`(420) `host:write-approvals`(424) `host:write-approval-status`(425) `host:write-approval-respond`(426) `host:write-guard-allowlist`(431) `host:write-guard-allowlist-remove`(432) `host:write-guard-rule-groups`(434) `host:write-guard-clear-session`(435) `host:write-guard-remove`(437) `host:show-in-folder`(445) `host:host-events`(452) `host:host-event-next`(453) `host:watch-start`(456) `host:watch-stop`(459) `host:watch-list`(460) `host:host-event-replay`(461) `host:host-event-log-info`(477) `host:host-event-summary`(478) `host:host-event-export`(496) `host:event-exports`(520) `host:event-export-remove`(521) `host:profiles`(525) `host:profile-create`(526) `host:profile-use`(527) `host:profile-remove`(528)

### canvas（17）—— `electron/main/canvas/index.ts`

`canvas:get-snapshot`(41) `canvas:list-documents`(46) `canvas:create-from-text`(49) `canvas:apply-operations`(54) `canvas:delete-document`(61) `canvas:import-media`(66) `canvas:media-data`(80) `canvas:crop-media`(85) `canvas:get-history`(97) `canvas:save-history`(101) `canvas:export-document`(113) `canvas:export-png`(129) `canvas:export-images`(163) `canvas:export-svg`(186) `canvas:rename`(212) `canvas:get-agent-capability-enabled`(216) `canvas:set-agent-capability-enabled`(218)

### packages（11）—— `electron/main/index.ts`

`packages:list`(318) `packages:reload`(319) `packages:capabilities`(320) `packages:sync-skills`(321) `packages:repo-index`(322) `packages:rollout-info`(324) `packages:repo-install`(327) `packages:run-data-query`(337) `packages:run-action`(340) `packages:run-extract`(343) `packages:run-observe`(346)

### 其余（26）

`providers:list`(301) `providers:default`(302) `providers:save`(303) `providers:remove`(311) `providers:test`(312) `providers:set-default`(313) —— `index.ts`
`files:list`(535) `files:library-dir`(536) `files:read`(537) `files:preview`(538) `files:preview-image`(539) `files:preview-thumbs`(542) —— `index.ts`
`gateway:status`(296) `gateway:start`(297) `gateway:stop`(298) `gateway:restart`(299) —— `index.ts`
`skills:list`(530) `skills:read`(531) `skills:save`(532) `skills:delete`(533) —— `index.ts`
`browser-cert:proceed`(413, **on**) `browser-cert:goBack`(414, **on**) —— `index.ts`
`chat:send`(546) `chat:history`(547) —— `index.ts`
`settings:get`(549) `settings:set`(550) —— `index.ts`

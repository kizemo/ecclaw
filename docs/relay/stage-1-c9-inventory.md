# stage 1 · C9 分离窗口 / 工具栏 —— 取证与范围裁定（产品码零改动）

> 链：`relay-chain-20261130-005351`（chain_tag `1130-0053`）· 环：`relay-01of04` · 日期：2026-11-30
> 计划：`docs\plan-relay-next6.md` §Stage 1
> 原始证据档（本阶段不重取即引用）：
> - 达笔侧：`C:\Temp\ecclaw-verify\stage1-c9-dabi-evidence.md`（31,648 B，UTF-8，探针源 `C:\Temp\ecclaw-verify\asar\` 2026-11-17 快照）
> - ecclaw 侧：`docs\relay\stage-1-c9-ecclaw-now.md`（22 KB，仓内）
> 本文件 = 两份原始证据的**汇总 + 裁定**；偏移/字节数以原始档为准，此处只做索引与结论。

---

## §1 取证方法与边界

- 达笔真身扫描：**渲染层 chunk**（`mermaid-*.js` / `browser-ctx-menu-*.js`）+ 主进程 chunk，**不是** `dist-electron`（phase114 / phase120 教训）。
- 达笔版本：`com.dabiai.desktop` 3.0.20，2026-11-17 快照；下称「达笔」。
- ecclaw 侧：**现场核**，不预设结论；扫描面 = 主进程窗口创建路径、preload 暴露面、IPC 命名空间、渲染层视图与自绘工具栏。
- 本阶段**产品码零改动**：本文件与 `docs\relay\stage-1-c9-ecclaw-now.md` 是本环仅有的仓内写入。

---

## §2 达笔「分离窗口 / 工具栏」真身（结论先行）

| 维度 | 达笔实际形态 | 证据（原始档内偏移） |
|---|---|---|
| 分离窗创建 | `createDetachedWindow` | @3294235 |
| 分离粒度 | **面板级**（不是单标签页） | `PanelMode` @3073844 = `embedded/detached/hidden` |
| 换父方式 | `contentView.addChildView / removeChildView` **同一批 WebContentsView 换父** | @3284646 `attachAllTo / detachAllFrom` |
| 是否重载 | **不重载**（webContents 不新建）⇒ 登录态天然共享 | 同上 |
| 窗口参数 | 无边框 `frame:!1`、1080×720 / min 800×600、`title:"AI 浏览器"`、`show:!1`、alwaysOnTop 默认 true + `setAlwaysOnTop(v,"floating")`、contextIsolation+sandbox、preload=应用级 | @3294235 |
| 父子/partition | **无 parent / modal / 独立 partition** | 同上 |
| 落位 | 主窗 bounds **+48px** / workArea 居中 / clamp | @3293900 |
| 模式状态机 | `embedded / detached / hidden`（**面板级单例**，非每标签） | @3073844 |
| detach 动作 | 面板级 detach 动作 | @3482725 |
| 重挂载序列 | `detachAllFrom → attachAllTo → sync → layout → emitMode → show+focus` | @3482400 区 |
| 跨窗同步机制 | **主进程单点广播** `sendTo(panel.hostWindows(), …)` | @4031214 |
| BroadcastChannel | **全量 0 命中**（不用） | 原始档 |
| 设置项广播 | **不参与广播** | 原始档 |
| 同步时机 A | 创建时 `did-finish-load` 推全量快照 | @3483707 |
| 同步时机 B | 变更时全量广播 | @3541050 / @3541272 / @3745054 / @3539956 |
| 同步时机 C | focus/blur/全屏 事件单播本窗 | @3294817 |
| 广播通道集 | BROWSER_TAB_LIST / MODE / ALWAYS_ON_TOP / AUTOMATION / ATTENTION / MEDIA / ANNOTATION / SITE_PAYLOAD / BOOKMARKS_CHANGED / MANAGED_ANALYSIS | @4031214 |
| 工具栏形态 | **页内 React 组件，不是窗口** | `mermaid-GHXKKRXX-BVo0TXde.js` @1216399 `id:"toolbar"` |
| 工具栏落点 | `#tab-strip` 带 **`data-variant` + `data-mode`** | @1216594 |
| 置顶按钮 | `#btn-pin-on-top`（**仅 detached 态出现**） | @1213838 |
| 合并按钮 | `#btn-detach-merge`（**仅 detached 态出现**） | @1214547 |
| 导航条 | `#nav-bar` | @1221746 |
| 独立工具栏窗口 | **不存在**：`browser-toolbar.html` 全 asar **无引用**（构建残留） | 原始档 |
| 工具栏开关设置 | **不存在** | 原始档 |
| 渲染层 detach 调用点 | **0 命中**（无菜单/快捷键/中文文案）⇒ **入口必须自建** | 原始档 |
| 分离后占位页 | 「浏览器已分离到独立窗口」+「合并回主窗口」按钮 | @1042523 / @1042702 |

---

## §3 ecclaw 现状（现场核）

### 3.1 窗口与视图

- **全仓 1 个 BrowserWindow**：`electron/main/index.ts:187`（`titleBarStyle:'hidden'`、1440×900、min 1080×680、`sandbox:false`、preload `preload/index.js`）。
- `setWindowOpenHandler`：`electron/main/index.ts:241` —— **所有 `window.open` 一律 deny + `shell.openExternal`**。
- 标签页 = `WebContentsView`：`electron/main/browser-host.ts:427`（preload `../preload/browser-tab.js`、`sandbox:true`、`partition: persist:ecclaw-host`）。
- **owner 构造注入**（`browser-host.ts:285`）、`addChildView`（:445）/ `removeChildView`（:709）成对 ⇒ **换父接缝现成**。
- 工具栏：**5 处自绘条**（topbar / `wb-bar`+`wb-tabs` / canvas-toolbar / doc-preview-toolbar 等）；**无命令面板**（`Menu.setApplicationMenu(null)`）。
- `View` 枚举 9 值；`data-view` 是断言锚点（勿改语义）。

### 3.2 IPC 与 preload

- IPC 共 **113 条**：host 59 / canvas 17 / packages 11 / providers 6 / files 6 / gateway 4 / skills 4 / browser-cert 2 / chat 2 / settings 2。
- 注册点只有两处：`electron/main/index.ts`（96）+ `electron/main/canvas/index.ts`（17）。
- **8 条 main→renderer 推送全部只发单窗**：
  `host:download-event` / `host:tab-updated` / `host:find-result` / `host:find-command` / `host:write-approval-request` + `-update` / `host:host-event` / `files:changed`。
- preload 两套：`electron/preload/index.ts` → `window.ecclaw`（9 组 118 方法）；`electron/preload/browser-tab.ts` → `window.__certWarning`（2，C8 新增）。
- 契约真源 = `electron/shared/types.ts` 的 `EcclawApi`。

### 3.3 状态真源

- 文件级：`ecclaw-settings.json`（**顶层扁平键 + 浅合并**）+ `host-*.json` 六件套。
- 内存级：主进程单例 `BrowserHost`（tabMap / activeTabId / 护栏 / 证书例外）⇒ **内存态天然跨窗共享，不需要新造状态层**。

### 3.4 最易漏点

`host:set-viewport` = **单例单值**（`index.ts:352` → `host-service.ts:210` → `browser-host.ts:812`）⇒ 一旦分窗，必须**按目标窗口分槽**，否则第二个窗口的 viewport 覆写第一个。

---

## §4 裁定（写死，Stage 2 不得偏离）

> 以下 15 条为 Stage 2 的唯一依据。Stage 2 越界即停链。

1. **分离粒度 = 面板级**（对齐达笔 `PanelMode`；**不做**单标签页拆分）。
2. **形态 = 第二个 BrowserWindow + 第二个渲染入口 HTML**；标签页 view **换父不新建 webContents、不重载**。
3. **窗口参数照抄达笔语义**：无边框自绘 chrome、1080×720 / min 800×600、`show:false` → `show`+`focus`、alwaysOnTop 默认 true + level `floating`、sandbox + contextIsolation、**无 parent / 无独立 partition**、落位 +48px / clamp。
4. **触发入口自建**（达笔侧无入口可抄 —— 渲染层 0 调用点）。
5. **模式状态机** `embedded / detached / hidden`（宿主级单例）；**本链不实现 hidden**。
6. **`host:set-viewport` 必须按窗口分槽**（payload 增目标窗口标识）。
7. **同步机制 = 主进程单点广播 + 全量快照**；**不引入 BroadcastChannel**、**不新增状态层**。
8. **同步范围** = 标签页列表 + 分组 + activeTab + 模式 + 置顶 + **现存 8 条推送全部广播化**；**设置项不广播**。
9. **同步时机** = A 创建时推全量快照 / B 变更时全量广播 / C 窗口事件单播本窗。
10. **登录态 / partition 不参与同步**（换父不重载 ⇒ 自然共享）。
11. **不做独立工具栏窗口**（达笔证伪）。
12. **工具栏 = 分离窗内的浏览器 chrome**，沿用 `wb-*` 命名约定；detached 态追加 `#btn-pin-on-top` + `#btn-detach-merge`；`#tab-strip` 挂 `data-mode` 做模式感知。
13. **命令集合 = 扁平 `browser:cmd:*`**，**本链只新增 3 条**：`browser:cmd:detach` / `browser:cmd:merge` / `browser:cmd:toggle-always-on-top`。
14. **分离态是窗口级 mode，不是第 10 个 view**；**不改 `View` 枚举 / 不改 `data-view` 语义**。
15. **边界冲突点只有一处**：分离窗也要有标签条 + 导航条 ⇒ **共用样式约定，不共用状态**。

---

## §5 门禁结论

| 项 | 结论 |
|---|---|
| 是否触及新 IPC | **是**（3 条 `browser:cmd:*`） |
| 是否需要契约变更 | **是**（`electron/shared/types.ts` + `electron/preload/index.ts`） |
| **全量 L1** | **必跑 run185**（新窗口 + 新 IPC） |
| L1 基线 | **run184f = 3070 PASS / 0 FAIL / 3 SKIP（107 套）** |
| MCP 工具数 | **恒 27，不变** |
| 运行时依赖 | **不新增** |
| Stage 2 判定 | **可实施**（不写 blocked） |

---

## §6 Stage 2 写集（越界即停链）

**新建 3**
- `src/browser-detached.html`
- `src/browser-detached/main.ts`
- `src/browser-detached/browser-detached.css`

**改动 ≤11**
- `electron/main/index.ts`
- `electron/main/browser-host.ts`
- `electron/main/host-service.ts`
- `electron/preload/index.ts`
- `electron/shared/types.ts`
- `electron.vite.config.ts`
- `src/views/Workbench.tsx`
- `src/App.tsx`
- `src/ui-prefs.ts`（原则上不改）
- `tools/suites/phase95-e2e.cjs`（**断言并入既有套件，不新建套件文件**）
- `tools/lib/suite-paths.cjs`（大概率不改）

---

## §7 风险登记（8 条）

1. `host:set-viewport` 分槽遗漏 ⇒ 两个窗口 viewport 互相覆写（最易漏点）。
2. 8 条推送广播化 ⇒ 旧套件断言可能假红（单窗假设）。
3. `window.open` 全 deny（`index.ts:241`）⇒ 分离窗入口若走 `window.open` 会被吞。
4. 双实例抢 host-bridge ⇒ 假红（已知三大坑）。
5. `sandbox` 差异：主窗 `sandbox:false` vs 标签页 view `sandbox:true` ⇒ 分离窗参数须自洽。
6. 换父期间 webContents 生命周期事件（did-finish-load / 焦点）可能重复触发。
7. `ecclaw-settings.json` 浅合并 ⇒ 新增键必须**顶层扁平**。
8. `View` 枚举 / `data-view` 断言锚点被误改 ⇒ 连带多套红。

---

## §8 本阶段未验证项（Stage 2 必须当场核）

- **U1** 分窗 preload 装载：第二个 BrowserWindow 的 preload 是否正确注入 `window.ecclaw`。
- **U2** `host:set-viewport` payload 新形状的实际落点与兼容性。
- **U3** 8 条推送广播化对既有断言的具体影响面（哪些套件会红）。
- **U4** `Workbench.tsx` 的耦合面（它与主窗 DOM/状态假设绑得多紧）。
- **U5** `window.open` deny 的判据：分离窗入口走 IPC 而非 `window.open`。

---

## §9 本阶段状态

- 产品码改动：**0**（只写文档）。
- `pnpm typecheck` / `pnpm build`：**未跑**（无产品码改动，Stage 3 门禁跑）。
- L1：**未跑**（Stage 3 跑 run185）。
- 结论：**可实施**，Stage 2 按 §4/§6 执行。

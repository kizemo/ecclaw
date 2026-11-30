# stage 2 · C9 分离窗口 / 工具栏 —— 实施

> 链：`relay-chain-20261130-005351`（chain_tag `1130-0053`）· 环：`relay-02of04` · 日期：2026-11-30
> 计划：`docs\plan-relay-next6.md` §Stage 2
> 依据：`docs\relay\stage-1-c9-inventory.md` §4 的 15 条裁定（唯一依据）+ §6 写集（越界即停链）
> 门禁口径：新 IPC（3 条）+ 契约变更 ⇒ **stage 3 必跑全量 L1 run185**，基线 run184f = 3070 PASS / 0 FAIL / 3 SKIP（107 套）

---

## §1 写集与实际改动

**新建 3（与 §6 写集逐字一致）**

| 文件 | 内容 |
|---|---|
| `src/browser-detached.html` | 第二渲染入口：`#root.wb` + `#tab-strip` + `#nav-bar` + `#wb-viewport`；detached 专属 `#btn-pin-on-top` / `#btn-detach-merge` |
| `src/browser-detached/main.ts` | 原生 TS + 原生 DOM（参照 `src/cert-warning/main.ts` 范式），只消费主进程广播的面板快照 |
| `src/browser-detached/browser-detached.css` | 分离窗自带的 `--wb-*` token（与 `src/styles.css` 同值）+ `wb-*` 规则 |

**改动 8（写集允许 11）**

`electron/main/browser-host.ts` · `electron/main/index.ts` · `electron/main/host-service.ts` · `electron/preload/index.ts` · `electron/shared/types.ts` · `electron.vite.config.ts` · `src/views/Workbench.tsx` · `tools/suites/phase95-e2e.cjs`（C9 断言块并入既有套件）

**未改（允许但无需）**：`src/App.tsx`（裁定 14：不动 View 枚举 / `data-view` 语义）、`src/ui-prefs.ts`、`tools/lib/suite-paths.cjs`。

**越界项 = 0**：未新建任何其它文件；未动 `docs/**`（本产物除外）；未动 `package.json` 依赖；未动 MCP 工具面；无 git 写操作；无文件删除。

---

## §2 关键设计落地

### 2.1 状态层（裁定 5 / 7 / 14）

- 模式与置顶态住在**主进程单例 `BrowserHost`**：`panelModeValue` / `panelAlwaysOnTopValue`（`electron/main/browser-host.ts:364` 附近）。
- 两窗都是它的视图 ⇒ 内存态天然跨窗共享，**未新增状态层**，**未引入 BroadcastChannel**（裁定 7）。
- 模式枚举只有 `embedded` / `detached` 两值（**本链不实现 hidden**，裁定 5）；**不是第 10 个 View**，`src/App.tsx` 的 `View` 枚举与 `data-view` 语义未动（裁定 14）。

### 2.2 跨窗同步（裁定 7 / 8 / 9）

- **唯一机制 = 主进程单点广播**：`broadcastToHostWindows(channel, payload)`（`electron/main/browser-host.ts:173`，模块级函数，扫宿主窗口注册表并跳过已销毁窗口）。
- **8 条 main→renderer 推送全部广播化**（裁定 8），收件人集合 = 宿主窗口（主窗 + 分离窗）：

| 通道 | 落点 |
|---|---|
| `host:download-event` | `browser-host.ts:782` |
| `host:tab-updated` | `browser-host.ts:787` |
| `host:find-result` | `browser-host.ts:1429` |
| `host:find-command` | `browser-host.ts:1439` |
| `host:write-approval-request` | `index.ts:272` |
| `host:write-approval-update` | `index.ts:276` |
| `host:host-event` | `index.ts:280` |
| `files:changed` | `index.ts:584` |

  **单窗时行为与旧「只发单窗」完全等价**（收件人集合 = {主窗}）⇒ 既有断言零红面（见 §5 U3）。**设置项不广播**。
- **新增推送通道 `browser:panel-snapshot`**（全量快照，裁定 9-A/B），payload（`electron/shared/types.ts:1158` 附近）：

```ts
interface BrowserPanelSnapshot {
  mode: 'embedded' | 'detached'
  alwaysOnTop: boolean
  tabs: HostTabInfo[]
  activeTabId: number | null
  groups: BrowserPanelGroupInfo[]
  groupEntries: BrowserPanelGroupEntry[]
}
```

  推播时机：**A** 分离窗创建完成（`did-finish-load` 后单播给它，`index.ts:392`）；**B** 模式/置顶/标签列表/分组/activeTab 变更（`emitTabs()` 尾部 + `index.ts` 各编排点 423/435/449/458/468/757）；**C** 窗口事件（focus/blur）单播本窗，未新增广播通道。

### 2.3 换父不重载（裁定 2 / 10）

- `attachViewsTo(target, targetKey)`（`browser-host.ts:1021` 附近）：逐个 `removeChildView` → `addChildView`，**同一批 webContents 换父，不新建、不 reload**。
- 换父后 `this.owner` 与 `viewOwnerKey` 跟随切换 ⇒ 之后新建/销毁的标签页自动挂在新窗口。
- 分离窗**不新建 partition**、无 parent / modal ⇒ 登录态天然共享（裁定 10）。

### 2.4 分离窗口参数（裁定 3）

`electron/main/index.ts:326` `createDetachedWindow()`：

- `frame:false`（无边框自绘 chrome）、1080×720 / min 800×600、`show:false` → `ready-to-show` 时 `show()` + `focus()`
- `alwaysOnTop:true` + `setAlwaysOnTop(true, 'floating')`
- `contextIsolation:true`；`sandbox` 取值见 §6 偏离 ②
- **无 parent / 无 modal / 不新建 partition**
- 落位：主窗 bounds **+48px**，并 clamp 到主窗所在 display 的 `workArea`
- preload 与主窗**同一个** `preload/index.js` ⇒ `window.ecclaw` 必然注入（U1）
- 载入第二入口：dev `${ELECTRON_RENDERER_URL}/browser-detached.html`、prod `loadFile('../renderer/browser-detached.html')`，query 沿用主窗的 `theme/font/fs/density` 并额外带本窗标识 `win=<windowKey>`（自建 UUID 字符串，非 webContents.id）；主窗亦补 `win=<mainWindowKey>`

### 2.5 命令集合（裁定 13：恰好 3 条）

`electron/main/index.ts:765-767`：

```
browser:cmd:detach              -> detachPanel()
browser:cmd:merge               -> mergePanel()
browser:cmd:toggle-always-on-top-> toggleAlwaysOnTop()
```

- 全部 `ipcMain.handle`（返回快照给渲染层）；**幂等**：已 detached 再 detach 直接返回当前快照。
- 编排（建窗 / 落位 / 置顶应用 / 关闭）在 `index.ts`；状态机在 `host-service.ts` + `BrowserHost`（沿用既有分层，未把状态塞进 `index.ts`）。

### 2.6 `host:set-viewport` 按窗口分槽（裁定 6 —— 最易漏点）

- `BrowserHost` 内 `viewportSlots = Map<string, HostViewportBounds | null>`（`browser-host.ts:356` 附近），按窗口键分槽。
- 契约：`setViewport(bounds, target?)`（`types.ts:1240` 附近），**第二参缺省 = 主窗** ⇒ 旧调用零改动、旧断言不红。
- `applyViewport()` 只读**当前持有 view 的那个窗口**的槽位 ⇒ 第二窗不会覆写第一窗的 viewport。

### 2.7 契约与 preload

- `electron/shared/types.ts`：`EcclawApi` 新增 `browser` 分组 —— `detach()` / `merge()` / `toggleAlwaysOnTop()`（均返回 `Promise<BrowserPanelSnapshot>`）+ `onPanelSnapshot(cb)`（返回取消订阅函数）+ `BrowserPanelSnapshot` / `BrowserPanelMode` 类型 + `host:set-viewport` 新 payload 形状。
- `electron/preload/index.ts:296` 起：`window.ecclaw.browser.{detach, merge, toggleAlwaysOnTop, onPanelSnapshot}`，**白名单式逐个暴露**，未把 `ipcRenderer` 整体透出，写法与该文件既有 9 组 API 一致。

### 2.8 工具栏（裁定 11 / 12 / 15）

- **无独立工具栏窗口**（达笔证伪）；工具栏 = **分离窗内的浏览器 chrome**。
- 沿用 `wb-*` 命名：`#tab-strip`（带 `data-mode="detached"`）、`#nav-bar`（后退 / 前进 / 刷新 + 地址栏）。
- detached 态追加 `#btn-pin-on-top`、`#btn-detach-merge`（同时带 `data-testid="wb-pin-on-top"` / `wb-detach-merge"`）。
- 主窗工作台标签条同步挂 `data-mode={panelMode}`（`Workbench.tsx:3040` 附近）。
- **共用样式约定，不共用状态**：分离窗 CSS 自带与 `src/styles.css` 同值的 `--wb-*` token（不 import 主样式）；状态各窗独立持有，仅靠广播对齐。

### 2.9 入口与占位（裁定 4）

- 达笔渲染层 0 个 detach 调用点 ⇒ 入口**自建**：工作台工具条按钮 `data-testid="wb-detach"`（`Workbench.tsx:3600` 附近）→ `browser:cmd:detach`。
- 主窗 `panelMode === 'detached'` 时，工作台页面区显示占位：「浏览器已分离到独立窗口」+「合并回主窗口」按钮（`Workbench.tsx:4740` 附近）→ `browser:cmd:merge`。

---

## §3 15 条裁定逐条对照

| # | 裁定 | 落地 | 结论 |
|---|---|---|---|
| 1 | 分离粒度 = 面板级 | `index.ts:444 detachPanel()` 整体换父 | ✅ |
| 2 | 第二 BrowserWindow + 第二渲染入口；换父不重载 | `index.ts:326` / `browser-host.ts:1021` | ✅ |
| 3 | 窗口参数照抄达笔 | `index.ts:326`（无边框 / 1080×720 / min 800×600 / show+focus / alwaysOnTop floating / 无 parent·partition / +48px clamp） | ✅（sandbox 见偏离 ②） |
| 4 | 入口自建 | `Workbench.tsx` `wb-detach` | ✅ |
| 5 | 模式状态机 embedded/detached，宿主级单例，不做 hidden | `BrowserHost.panelModeValue` / `types.ts` 枚举两值 | ✅ |
| 6 | `host:set-viewport` 按窗口分槽 | `browser-host.ts` `viewportSlots` / `host-service.ts` / preload 第二参可选 | ✅ |
| 7 | 主进程单点广播 + 全量快照；不引 BroadcastChannel、不加状态层 | `browser-host.ts:173`；全仓无 BroadcastChannel | ✅ |
| 8 | 同步范围含 8 条推送全部广播化；设置项不广播 | 见 §2.2 表 | ✅ |
| 9 | A 创建推全量 / B 变更全量广播 / C 窗口事件单播 | `index.ts:392` / `emitTabs()` 尾部 / focus·blur 单播 | ✅ |
| 10 | 登录态 / partition 不参与同步 | 换父不重载；分离窗无新 partition | ✅ |
| 11 | 不做独立工具栏窗口 | chrome 在分离窗内 | ✅ |
| 12 | 工具栏 wb-*；detached 追加两按钮；`#tab-strip` 挂 `data-mode` | `browser-detached.html` + `Workbench.tsx:3040` | ✅ |
| 13 | 扁平 `browser:cmd:*`，只新增 3 条 | `index.ts:765-767` 恰好 3 条 | ✅ |
| 14 | 分离态是窗口级 mode；不改 View 枚举 / `data-view` 语义 | `src/App.tsx` 未改 | ✅ |
| 15 | 边界冲突只一处：共用样式约定，不共用状态 | `browser-detached.css` 同值 token | ✅ |

---

## §4 U1–U5 当场核（stage-1 §8 遗留）

| 项 | 结论 |
|---|---|
| **U1** 分窗 preload 装载 | ✅ 分离窗与主窗**同一** preload 文件（`path.join(__dirname,'../preload/index.js')`，`index.ts:343` 附近）⇒ `window.ecclaw` 必然注入；已核构建产物 `out/preload/index.js` 仅 `require("electron")`（无 node 内建）⇒ 技术上 `sandbox:true` 亦可行，本实现取 `sandbox:false`（偏离 ②） |
| **U2** `host:set-viewport` 新形状落点 | ✅ `host:set-viewport` 第二参 `target?: string` → `host-service.ts:228` 附近 → `BrowserHost.setViewport(bounds, windowKey)`；**缺省 = 主窗 ⇒ 旧调用零改动** |
| **U3** 广播化影响面 | ✅ **零红面**：单窗时广播收件人集合 = {主窗}，与旧「只发单窗」行为等价；仅在分离窗存在时才双份投递（既有套件不开分离窗） |
| **U4** `Workbench.tsx` 耦合面 | ✅ 只碰 3 处：`panelMode` state + `onPanelSnapshot` 订阅；viewport effect 加 `panelMode` 依赖且 detached 时置 null；页面区 detached 分支占位。`data-view` / View 枚举 / 既有 `wb-*` testid 全未动 |
| **U5** `window.open` deny 判据 | ✅ 分离入口走 IPC `browser:cmd:detach`（`Workbench.tsx` → preload `invoke`），**不经过 `window.open`** ⇒ `index.ts:241` 的全 deny 依然成立；分离窗自身亦复刻同款 deny |

---

## §5 U3 影响面清单（广播化 ⇒ 可能变红的既有断言）

| 通道 | 旧行为 | 新行为 | 既有断言影响 |
|---|---|---|---|
| `host:tab-updated` | 主窗单发 | 广播 | 无分离窗时等价；有分离窗时两窗各收一份（`applyTabs` 幂等） |
| `host:download-event` | 主窗单发 | 广播 | 同上 |
| `host:find-result` / `host:find-command` | 主窗单发 | 广播 | 同上；`emitFindCommand` 的 `focus()` 仍打**持有 view 的那个窗口** |
| `host:write-approval-request` / `-update` | 主窗单发 | 广播 | 同上；主进程仍是唯一裁决方，票据不会双开 |
| `host:host-event` | 主窗单发 | 广播 | 同上 |
| `files:changed` | 主窗单发 | 广播 | 同上 |
| `host:set-viewport` | 单例单值 | **按窗口分槽** | 旧调用缺省 target ⇒ 落主窗槽，行为不变；phase95 的 viewport 对拍断言仍走主窗 |

**结论：U3 对既有 L1 套件零红面（前提：不同时开分离窗）。** 若 run185 出现红，先查是否与「分离窗存在时的双份投递」相关。

---

## §6 偏离裁定与自决（stage 3 须复核）

1. **分离窗直接关闭 ⇒ 改为「合并回主窗口」而非销毁标签页**（`index.ts:404` `win.on('close')` → `preventDefault()` → `mergePanel()`；主窗已不存在时放行正常关闭）。
   *理由*：`hidden` 未实现，直接销毁会连带销毁所有标签页 view。裁定未定义此路径。
2. **分离窗 `sandbox:false`（达笔为 `sandbox:true`）**。
   *理由*：两窗共用同一个 preload 文件，`sandbox` 语义须完全一致，否则同一 API 在两窗表现不一；主窗已是 `sandbox:false`（stage-1 风险第 5 条：分离窗参数须自洽）。已核 preload 无 node 内建 ⇒ 两种取法都能跑。
3. **分组数据由主进程只读解析渲染侧落盘态**（`readPersistedGroups()`，颜色走 9 色白名单），而非 main 直接持有分组真源。
   *理由*：避免 main→src 反向耦合；权威口径仍在 `src/lib/tab-groups.ts`。坏数据 fail-closed 当空。
4. **写操作审批广播到两个窗口**（裁定 8 允许「8 条推送全部广播化」）：主进程仍是唯一裁决方，票据不会双开。

---

## §7 风险登记（stage 3 重点看）

| # | 风险 | 级别 | 说明 |
|---|---|---|---|
| R1 | **分组一致性**：分离窗按 `tabGroupKey(partition, url)` 对拍，而该 key 含 url ⇒ 页面导航后 url 变 ⇒ 归属对不上（主窗靠运行时 assignment 内存态补偿，分离窗没有）⇒ 分离窗里标签可能「掉出分组」 | 高 | **未修**；修法 = 快照带运行时归属（扩 payload，属裁定 8 同步范围调整）。**stage 3 须实测** |
| R2 | 主窗关闭而分离窗仍开着：`window-all-closed` 不触发 ⇒ 进程留存；`mainWindow` 指向已销毁窗口，`mergePanel` 走「主窗没了 ⇒ 保持 detached」分支 | 中 | 已做防护（不卡窗口、不误并） |
| R3 | `emitTabs()` 每次同步读盘（`readPersistedGroups` → `readSettings`） | 中 | 轻微 IO 抖动；坏文件不抛（`readSettings` 自带 try/catch） |
| R4 | `did-finish-load` 补推全量快照是必需的 | 中 | 分离窗渲染脚本异步加载，创建那一刻的广播收不到 ⇒ 补推已加（`index.ts:392`），否则初始拿不到 `groups`/`alwaysOnTop` |
| R5 | 换父瞬间视图闪黑（目标槽位置 null ⇒ 先隐藏，等新窗量到占位盒再显示） | 低 | 合并回主窗同理 |
| R6 | 分离态下 `host:find-command` 的 `focus()` 打分离窗，但分离窗无查找条 ⇒ Ctrl+F 无可见反馈（达笔有） | 低 | 未做 |
| R7 | `browser:panel-snapshot` 与 `host:tab-updated` 双通道重复投递标签列表 | 低 | 幂等但多一次重绘 |

---

## §8 自测证据（stage 2 自测；全量 L1 属 stage 3）

- `pnpm typecheck` ⇒ **0 error / 0 output**（`tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`）。
- `pnpm build` ⇒ **成功**，0 error / 0 warning；产物含
  `out/main/index.js`（655.67 kB）、`out/preload/index.js`（12.49 kB）、
  `out/renderer/browser-detached.html`（2.77 kB）、
  `out/renderer/assets/browser-detached-*.js`（7.50 kB）、
  `out/renderer/assets/browser-detached-*.css`（6.93 kB）。
- C9 静态契约断言并入 `tools/suites/phase95-e2e.cjs`（未新建套件文件）；自检脚本 `C:\Temp\ecclaw-verify\c9-static-check.cjs` **39 PASS / 0 FAIL**。
- **未跑**：全量 L1（stage 3 run185）；GUI e2e 不跑（会起真机窗口抢前台，违反铁律 15）。

---

## §9 交给 stage 3 的必做

1. **全量 L1 run185**，基线 run184f = 3070 PASS / 0 FAIL / 3 SKIP（107 套），逐套对拍；任何新增红必须归因（真 bug / 断言脆弱 / 多实例假红），**不回退产品迁就旧断言**。
2. 结论写入 `docs\relay\stage-3-c9-l1-diff.md`。
3. **重点复验 R1**（分离态分组归属）：若确认掉组，属裁定 8 同步范围调整（快照带运行时归属），需在 stage 3 产物里写明口径变更。
4. 建议补一次**真机双窗**验证（分离 → 合并 → 置顶 → 登录态保持 → Ctrl+F 反馈），走 CDP，禁抢前台。
5. 复核 §6 的 4 条偏离是否需回改。

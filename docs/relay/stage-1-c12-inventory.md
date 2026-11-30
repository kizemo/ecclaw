# Stage 1 · C12 取证与范围裁定（产品码零改动）[1130-1757]

> 链：relay-chain-20261130-175753 · link relay-01of04 · 会话 a3dfac2c-a1dc-407c-9f8e-c1354a995eb8
> 目标句（B33 已裁决）：C12 = 分离窗剩余对齐项：对拍达笔分离窗窗口控件清单，补齐 ecclaw 分离窗自身窗口控件缺口；逐项验收后收尾。
> 基线 run188 = 107 套 / 3175 PASS / 0 FAIL / 4 SKIP。
> 旧 C11 链同名产物在 git 历史（`b06f4be` 及其前），本文件为 C12 链覆写（C10/C11 链既有惯例）。
> 本环产品码零改动；门禁与台账回写见 §6。

## 0. 一句话结论

达笔分离窗相对 ecclaw **唯一的功能性缺口是窗口级操作入口**：达笔有自己的一组红绿灯（关闭/最小化/缩放），ecclaw 因为 `frame:false` 隐藏了系统标题栏 ⇒ 用户无法最小化、无法最大化，只能靠"合并回主窗口"离开。另有"加载中可停止"一项，宿主能力已存在，零新依赖即可接上。其余 11 项差量经取证判定为**不做**（留后续链 / 宿主无该能力 / 超本链范围）。

---

## 1. 达笔分离窗窗口控件清单（取证）

**取证方式**：解包 `C:\Temp\ecclaw-verify\asar`，读 `dist/renderer/` 下的真实渲染层产物，不看截图、不看文档、不凭印象。

- 浏览器 UI 真身 = 渲染层 chunk `assets/mermaid-GHXKKRXX-BVo0TXde.js`（1,200,790 字节）。**达笔的浏览器 chrome 全在这个 chunk 里**，主窗与分离窗共用同一份组件，差异只由 `b==="detached"` 这一个模式位决定。
- 分离窗入口 `browser-detached.html` → `assets/browser-detached-Bg-4f2HR.js`（2,111 字节），只挂载 `[R, E, ToastHost, ConfirmHost, browser-web-area]`；`R`/`E` 是与主窗共用的浏览器面板 chrome ⇒ **达笔分离窗不是另写一套 UI，而是同一套 chrome 换了个模式位**。
- 达笔其它浏览器窗口是独立 HTML：`browser-history.html` / `browser-downloads.html` / `browser-group-panel.html` / `browser-popover.html` / `browser-ctx-menu.html`。

### 1.1 分离窗专属控件（D 组）

| 编号 | 控件 | 字节偏移 | 行为 |
|---|---|---|---|
| D1 | 红绿灯窗口按钮组（组件 `dw`） | 定义 @200001；调用 @1187395（竖排标签栏头）、@1191967（折叠态 nav-bar 最左） | 三颗 12px 圆点：关闭 `#ff5f57` / 最小化 `#febc2e` / 缩放 `#28c840`；聚焦彩色、失焦 `var(--traffic-unfocused-bg)`；hover 才显示符号；容器 `class="no-drag"`；`aria-label` = 关闭/最小化/缩放 |
| D2 | `btn-pin-on-top` | @1184505 | 窗口置顶 / 取消置顶，带 `aria-pressed` |
| D3 | `btn-detach-merge` | @1185140 | 合并回对话 / 合并回主窗口 |
| D4 | `.vertical-window-actions` | @1188358 | 竖排态下承载 D1/D2/D3 的容器 |
| D5 | 竖排标签栏头 + 收起按钮 + 宽度条(160–400) + 固定区 | @1187558 / @1188358 | 标签条空白处双击 = `toggleMaximize` |

D1 的缩放语义（@200718）：`altKey ? window.toggleMaximize() : window.toggleFullscreen()` ⇒ **alt+点击 = 最大化，普通点击 = 全屏**。

### 1.2 主窗/分离窗共用控件（模式无关）

nav-bar（@1191933–1192689）：后退 / 前进 / **加载中把刷新换成「停止」** / 刷新（右键 `showPopover("reload-menu")`）/ 打开主页 / `#address-bar` + `#url-input` + 不安全徽标 / `btn-bookmark` / `btn-browser-menu` / 下载 / 商家账号 / 在桌面中打开。

标签条：`btn-new-tab`、`btn-tab-search`、单标签 `tab-close`、标签分组。

---

## 2. ecclaw 现状（file:line）

| 位置 | 现状 |
|---|---|
| `src/browser-detached.html` | `#tab-strip`:24、`#nav-bar`:25、`btn-back`:28、`btn-forward`:37、`btn-reload`:46、`wb-url-input`、`btn-pin-on-top`:64、`btn-detach-merge`:73、`btn-find-prev/next/close`:94/103/112。**无窗口按钮组、无停止按钮** |
| `src/browser-detached/main.ts` | DOM picks:56-71；`tabButton`:122-139（标签无关闭按钮）；`groupChip`:142-165（点击无行为）；`renderTabs`:168-193；`renderBar`:196-207；`applySnapshot`:210-218；`groupIdOfTab`:110-119；后退/前进/刷新:508-518；URL 回车:529-534；置顶:536-538；合并:540-542；`api.host.onTabUpdate`:586 |
| `src/browser-detached/browser-detached.css` | :124-136 标签条 / :138-159 标签 / :162-195 分组徽标+9 色 / :198-232 导航条 / :234-255 地址栏 / :258-285 查找条 / :288-299 页面区。**无红绿灯、无竖排、无书签、无菜单样式** |
| `electron/main/index.ts` | :130 `DETACHED_WINDOW_KEY`；:338-424 `createDetachedWindow`（**:347 `frame:false`**、:348 `show:false`、:353 `alwaysOnTop:true`、:363 `setAlwaysOnTop(true,'floating')`、:414-422 close → `mergePanel` 合并回主窗） |
| `electron/preload/index.ts` | `host` 命名空间：`goBack`:203 / `goForward`:204 / `reload`:205 / **`stop`:206** / `onTabUpdate`:207 / `tabs`:132；`browser:cmd:detach|merge|toggle-always-on-top`:298-301 |
| `electron/shared/types.ts` | `HostTabInfo`:308，**已含 `loading: boolean`（:322）** |

### 2.1 关键空白（决定本链边界的三条铁证）

1. **窗口控制 IPC 完全不存在**：`electron/` 全目录 `minimize|maximize|unmaximize|fullscreen` 零命中 ⇒ ecclaw 分离窗目前**没有任何窗口级操作入口**。由于 `frame:false`，用户既不能最小化也不能最大化，唯一能点的是「合并回主窗口」（等价关闭）。
2. **宿主没有浏览器书签能力**：`electron/` 全目录 `bookmark` 仅命中 `document-preview.ts` 的 docx 解析 ⇒ 达笔的 `btn-bookmark` / 书签栏在 ecclaw 侧**没有后端**，不是"还没接线"。
3. **停止加载是零新依赖项**：宿主 `host:stop` 已在 preload:206 暴露，`HostTabInfo.loading` 已在 types.ts:322 ⇒ 加一个停止按钮**不需要改宿主、不需要加类型、不需要新 IPC 语义**。

---

## 3. 差量表（达笔项 → ecclaw 现状 → 判定）

| # | 达笔项 | 证据 | ecclaw 现状 | 判定 | 理由 |
|---|---|---|---|---|---|
| 1 | 窗口按钮组（关闭/最小化/缩放） | D1 @200001 / @1187395 / @1191967 | 缺 | **做（P0）** | `frame:false` 下用户无法最小化/最大化，窗口级操作零入口 |
| 2 | 缩放语义：alt=最大化，否则全屏 | D1 @200718 | 缺 | **做（并入 1）** | 同一组件内一处实现，与 #1 同批落地 |
| 3 | 红绿灯视觉：12px 三色圆点 / 聚焦失焦 / hover 显符号 / `no-drag` | D1 @200001 + `--traffic-unfocused-bg` | 缺 | **做（并入 1）** | 与 #1 同一批组件，零新依赖 |
| 4 | 置顶按钮 `aria-pressed` / `aria-label` | D2 @1184505 | 有按钮（html:64），缺无障碍属性 | **做** | 与达笔对齐，改动极小 |
| 5 | 加载中把刷新换成「停止」 | nav-bar @1191933 | 只有刷新（html:46 / main.ts:518） | **做** | `host:stop` 已存在，零新依赖 |
| 6 | 标签条空白双击 = 最大化 | @1187558 | 无 | 不做（留后续链） | 与标签双击关闭手势的判定耦合，须与手势族同批验证，本链不扩写集 |
| 7 | 竖排标签栏本体（收起窄栏 + 宽度条 160–400） | @1187558 | 无 | 不做（留后续链） | 渲染模型改造，性质同 B33 候选甲，不在本链 |
| 8 | 竖排态固定标签区 `.vertical-pinned-viewport` | @1188358 | 无 | 不做（留后续链） | 随 #7 |
| 9 | 竖排态窗口按钮容器 `.vertical-window-actions` | @1188358 | 无 | 不做（留后续链） | 随 #7 |
| 10 | 书签按钮 / 书签栏 | nav-bar @1191933 | 无 | 不做 | 宿主无浏览器书签 IPC（§2.1-2），非"未接线" |
| 11 | 浏览器菜单 `btn-browser-menu` | @1192689 | 无 | 不做 | 主窗是 React 组件，分离窗是原生 TS 脚本，无同一套菜单宿主 |
| 12 | 刷新右键菜单 `showPopover("reload-menu")` | @1192689 | 无 | 不做 | 达笔走独立 `browser-popover.html` 窗口族，超本链范围 |
| 13 | 打开主页 | nav-bar @1191933 | 无 | 不做 | 主页内容策略未在 C12 立项，需单独立项 |
| 14 | 下载 / 历史独立窗口入口 | `browser-downloads.html` / `browser-history.html` | 无 | 不做 | 达笔走独立窗口，超本链范围 |
| 15 | 分组面板独立窗口 | `browser-group-panel.html` | 无 | 不做 | 达笔走独立窗口，超本链范围 |
| 16 | 商家账号切换 / 在桌面中打开 | nav-bar @1191933 | 无 | 不做 | 分离窗无账号分区语义（多账号保活属主窗能力） |

**净差量 = 做 5 项（其中 3 项合并为 1 个组件批次）+ 不做 11 项**。

### 3.1 本链边界

只做**窗口级 chrome**：窗口按钮组（含缩放语义与视觉）+ 置顶按钮无障碍属性 + 导航区停止按钮。

**不碰**标签页模型层（新建标签 / 标签搜索 / 单标签关闭 / 分组徽标行为）、书签、菜单、竖排、拖拽。

---

## 4. 阶段二写集（逐文件）

| 文件 | 改动 |
|---|---|
| `src/browser-detached.html` | 新增窗口按钮组容器 + 停止按钮；置顶按钮补 `aria-pressed` / `aria-label` |
| `src/browser-detached/main.ts` | 渲染并绑定窗口按钮组；停止按钮按 `HostTabInfo.loading`（`api.host.onTabUpdate` 已订阅，preload:206 已有 `host.stop`） |
| `src/browser-detached/browser-detached.css` | 红绿灯三色/聚焦失焦/hover 显符号样式（`--traffic-*` 变量口径与达笔一致）；停止按钮复用既有 `.nav-btn` |
| `electron/preload/index.ts` | 新增 `window` 命名空间：`minimize` / `toggleMaximize` / `toggleFullscreen` / `close`（4 个 invoke） |
| `electron/main/index.ts` | 注册对应 `ipcMain.handle`；操作**发起窗口**（`BrowserWindow.fromWebContents`）；`close` 复用 `mergePanel` 语义（合并回主窗，不销毁标签页） |
| `tools/suites/phase95-e2e.cjs` | 断言**并入既有 C9 段**（@3149-3268），不新建套件 |

**`electron/shared/types.ts` 不需改**：`HostTabInfo.loading` 已在 :322 存在（初稿曾列此项，复核后剔除）。

---

## 5. 七条裁定

1. **交付清单 + 差量表**：§1、§3（16 行，逐行给出证据、现状、判定、理由）。
2. **逐条做/不做 + 理由**：§3 全列。不做的 11 项分三类留后续链（#6–#9）、宿主无能力（#10、#16）、超范围或需单独立项（#11–#15）。
3. **写集逐文件**：§4（6 个文件 + 1 个显式不改的文件）。
4. **新增 IPC ⇒ 必须全量 L1**：本链新增 4 个窗口控制 IPC 通道，走 `electron/preload` + `electron/main` ⇒ 契约面变化，**阶段三必须跑全量 L1**，对照基线 run188 = 107 套 / 3175 PASS / 0 FAIL / 4 SKIP。
5. **零新依赖 + MCP 恒 27**：窗口按钮、停止按钮、置顶无障碍属性全部走既有依赖（无新 npm 包），**MCP 工具集保持 27 不变**。
6. **会话持久化语义零改动**：`host-session` / `host-history` / `host-downloads` / `host-clear-data-prefs` / `browserTabGroups` / `browserTabOrder` 一律不动；`close` 走 `mergePanel`，**不销毁标签页**、不清会话。
7. **不触碰标签分组与拖拽**：`src/lib/tab-groups.ts` 与拖拽代码零改动；`dragRef` / `groupDragRef` 互斥、运行时 `tabGroupOf` 优先归属两条不变量零回归。

---

## 6. 阶段一收尾状态与台账回写

- 阶段一（取证与范围裁定）**已完成**：达笔清单 + 差量表 + 写集 + 裁定全部落盘，**产品码零改动**。
- 本环随后按台账闸门协议回写：`append_stage`（`stages[]` 初始为空，`stage_done` 解析早于 `append_stage`，故分两次提交）→ `stage_done` + `bump_current_stage` + `next_session_id` → 写 stage 2 提示 → 起下一环。
- 过程异常留档：本环中段一度触发会话上下文硬闸门（只放行写文件、其余工具被拦），导致台账回写与起环一度中断；闸门恢复后已按 CAS 协议重读 sha256 再提交，未绕过任何闸门、未手改台账。
- **Git 写操作（commit/push/tag）属人工验收点，本环一律未执行。**

### 6.1 编码自检

- 本文件：UTF-8 无 BOM + 纯 LF。

---

## 7. 面向非技术读者的小结

**本阶段做了什么**：我们把参照产品在"独立弹出窗口"里提供的所有窗口按钮，逐个列成了一张清单，再跟我们的独立窗口逐项比对。结果发现：我们的独立窗口把系统标题栏隐藏了，所以关窗、缩窗、还原这几个最基本的操作在界面上一个都找不到，用户只能靠"合并回主窗口"这一条路离开。这是唯一一个必须马上补的缺口。另外还发现加载中的页面没有"停止"按钮，这一项不需要新做功能，改一下就能有。清单里剩下的项目，比如书签、各类独立小窗口、竖排标签栏，核对下来要么是我们这边还没有对应的底层能力，要么是范围更大，这一轮先不做，已登记到后面的批次。

**下阶段要做什么**：下一阶段开始动手改代码，具体是三件事：给独立窗口补上自己的一组窗口按钮（关窗、缩窗、还原），让"加载中可停止"生效，给置顶按钮补上辅助说明。改完会立刻跑一遍完整的自动检查，确保没有影响别的地方。

---

*生成于 relay stage 1 · 链 relay-chain-20261130-175753 · 会话 a3dfac2c-a1dc-407c-9f8e-c1354a995eb8*

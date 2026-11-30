# Stage 2 · C12 实施：分离窗窗口控件补齐 [1130-1757]

> 链：relay-chain-20261130-175753 · link relay-02of04 · session 0a443caf-6f74-4ae3-a6af-3de24a05eae8
> 基线 run188 = 107 套 / 3175 PASS / 0 FAIL / 4 SKIP
> 规格源：`docs/relay/stage-1-inventory.md`（本环裁定为约束性输入，§4/§5 写集与闸门口径照它执行）。
> 时间：2026-11-30 19:11 (+08)。

## 0. 本环结论（先看这段）

C12 立项的 4 项全部落地并逐条有动态证据：分离窗补上了达笔同款的**红绿灯窗口按钮组**（关闭 / 最小化 / 缩放），
缩放语义按达笔口径分「Alt+点击 = 最大化、普点 = 全屏」；置顶按钮补上 `aria-pressed` / `aria-label`；
导航条新增「停止加载」按钮，加载中与「刷新」二选一。

产品码只动了 6 个文件、零新依赖、零 MCP 变更（工具数仍 27）、无任何 git 写操作。
本环**未跑全量 L1**（按 stage 1 闸门裁定，新增 IPC ⇒ 全量 L1 归 stage 3）。

## 1. 实施总表

| # | stage 1 裁定项 | 落点文件 | 实施要点 |
|---|---|---|---|
| A | 窗口按钮组（红绿灯） | `electron/main/index.ts`、`electron/preload/index.ts`、`src/browser-detached.html`、`src/browser-detached/browser-detached.css`、`src/browser-detached/main.ts` | 3 颗 12px 圆点；聚焦彩色 / 失焦降灰；符号 hover 才显；容器与按钮均 `no-drag`（不抢窗口拖拽区） |
| B | 缩放语义 | 同上（同一个组件的两条命令） | `Alt+点击 → window:cmd:window-toggle-maximize`；普点 → `window:cmd:window-toggle-fullscreen` |
| C | 置顶按钮无障碍属性 | `src/browser-detached.html`、`src/browser-detached/main.ts` | 静态 `aria-label="窗口置顶"` / `aria-pressed="false"`；运行时随 `snap.alwaysOnTop` 同步 `aria-pressed` |
| D | 加载中切「停止」 | `src/browser-detached.html`、`src/browser-detached/main.ts` | `#btn-stop`（`data-testid="wb-stop"`、缺省 hidden）；`loading` 由 `HostTabInfo.loading` 驱动；点击走**既有** `host:stop`（零新 IPC 语义） |

## 2. 逐项明细

### 2.1 A/B：窗口按钮组

- **主进程**（`electron/main/index.ts`，紧邻既有 `browser:cmd:detach/merge/toggle-always-on-top`）：新增 4 个 handler
  `browser:cmd:window-minimize` / `window-toggle-maximize` / `window-toggle-fullscreen` / `window-close`。
  四者都用 `BrowserWindow.fromWebContents(e.sender)` 解析**发起窗口** ⇒ 分离窗点自己的按钮，只作用于自己，不误伤主窗。
  `close` 走 `win.close()`；分离窗既有 `win.on('close') → preventDefault() + mergePanel()` 拦截 ⇒ **语义 = 合并回主窗口，不销毁标签页/会话**。
- **preload**（`electron/preload/index.ts`）：新增 `window` 命名空间（`minimize/toggleMaximize/toggleFullscreen/close`），
  全部 `ipcRenderer.invoke('browser:cmd:window-*', …)`。原有 `browser` / `host` 组未动。
- **渲染**（`src/browser-detached.html`）：导航条最左新增
  `<div id="wb-window-controls" class="wb-window-controls no-drag" role="group" aria-label="窗口控制">`，
  内含 `#btn-window-close` / `#btn-window-minimize` / `#btn-window-zoom`，各带 `aria-label`（关闭 / 最小化 / 缩放）与
  内层 `<span class="wb-traffic-symbol">`。
- **样式**（`src/browser-detached/browser-detached.css`）：`:root` 增 5 个 `--traffic-*` token
  （`--traffic-close:#ff5f57` / `--traffic-minimize:#febc2e` / `--traffic-zoom:#28c840` /
  `--traffic-unfocused-bg:#4b4b4b` / `--traffic-unfocused-border:#6a6a6a`），
  `[data-theme='light']` 增亮色失焦两档（`#c4c4c4` / `#b0b0b0`）。
  `.wb-traffic-btn` 12×12、`box-sizing:border-box`、`-webkit-app-region:no-drag`；
  `.wb-traffic-symbol{opacity:0}` + `:hover{opacity:1}`；
  `[data-window-focus='0'] .wb-traffic-btn{background:var(--traffic-unfocused-bg);border-color:var(--traffic-unfocused-border)}`。
  另补 `.wb-btn[hidden]{display:none}`（作者样式会盖掉 UA 的 `hidden`，缺这条「停止」按钮藏不住）。
- **焦点联动**（`src/browser-detached/main.ts`）：`focus` / `blur` 监听 ⇒ 写 `document.documentElement.dataset.windowFocus`，
  HTML 初始 `data-window-focus="1"`。

### 2.2 C：置顶按钮

`#btn-pin-on-top` 静态补 `aria-label="窗口置顶"` + `aria-pressed="false"`；
`renderBar()` 里随 `snap.alwaysOnTop` 同步 `aria-pressed`（与既有 `data-always-on-top` 并存，不断行为）。

### 2.3 D：加载中切「停止」

- `renderBar()`：`const loading = active?.loading === true` ⇒ `reloadBtn.hidden = loading` / `stopBtn.hidden = !loading`。
- `HostTabInfo.loading` 是**既有**契约（`electron/shared/types.ts:322`），主进程 `tabs()` 里 `loading: wc.isLoading()` 为实时值，
  `did-start-loading` / `did-stop-loading` 都会触发 `emitTabs()` → 广播 `host:tab-updated` ⇒ 分离窗与主窗同步收。
  **本环零契约改动**。
- 点击 ⇒ `api.host.stop()`（宿主既有 IPC，`electron/preload/index.ts:206`）。

## 3. 偏差记录（有据可查，非静默）

**偏差 1 · 未改 `electron/shared/types.ts`（写集外）。**
`EcclawApi`（types.ts:1178）里没有 `window` 组，只改 preload 会直接 typecheck 失败。
stage 1 的写集明确不含 types.ts ⇒ 采取**两侧各自声明同名同形**的做法：
`electron/preload/index.ts` 与 `src/browser-detached/main.ts` 各写一份 `interface DetachedWindowControls { minimize/toggleMaximize/toggleFullscreen/close }`，
渲染侧用 `(api as EcclawApi & { window: DetachedWindowControls }).window` 取用。
**代价**：改一处必须同步另一处。**建议 stage 4 收口**（把该接口上提到 types.ts 的 `EcclawApi.window`），
需人工批准写集（types.ts 不在本链写集内）。

**偏差 2 · 套件断言由「恰好 3 条 browser:cmd:*」改为「恰好 7 条」。**
产品因 C12 合法新增 4 条命令通道 ⇒ 按家规「改断言、不回退产品」更新计数断言（3→7），非测试放宽。

## 4. 套件断言（不新建套件，并入 `tools/suites/phase95-e2e.cjs`）

新增 32 条 C12 断言（静态 21 + 动态 11），全部 PASS：

- **静态接线（21）**：4 条命令通道齐备 / preload 4 条都走 invoke / 主进程按 `event.sender` 解析发起窗口 /
  分离窗含窗口按钮组容器与 3 颗按钮 / 三颗带 aria-label / 置顶按钮带 aria-pressed+aria-label /
  含停止按钮且缺省 hidden / 三色 token 齐备 / 失焦降灰规则 / hover 才显符号 + no-drag / hidden 优先级 /
  缩放 Alt 语义 / 三颗按钮都接上桥 / 停止按钮接 `host.stop` / loading 驱动切换 / 置顶态同步 aria-pressed。
- **动态（11，真开分离窗 + CDP 观测）**：
  分离窗 CDP 目标就绪 / 容器类名含 `no-drag` / **三颗圆点实测 12×12** 且各带 aria-label /
  `aria-pressed` 随置顶态同步 / 桥对象可用 / `data-window-focus` 已上报 /
  「刷新 / 停止」二选一 / **加载中切「停止」** / **点「停止」后加载被掐断** /
  **服务端侧铁证：请求到达过但响应从未送达**（`slowHits=1, slowDelivered=0`）/ 点「关闭」⇒ 模式回 `embedded` 且分离窗已销毁。

**「停止」为什么要有服务端侧证据**：只翻 UI 状态不等于真掐断加载。
故在 mock 小站加 `/slow`（6s 延迟响应）与服务端计数器：
`hits≥1` 证明请求确实到了服务器，`delivered=0` 证明响应从未送达 ⇒ 加载是被 abort 掉的。
（`req.on('close')` 在客户端断开时清定时器，避免写已断开的 socket。）

**一次假红及其归因（不迁就断言）**：首轮跑出过 2 条红（`reloadHidden:false, stopHidden:true`）。
根因**在测试写法**：套件里 `await host.navigate(url)`，而宿主 `navigate()` 内部 `await this.safeLoad(tab, url)`
⇒ 等到 6s 慢响应到达才返回，等我们再看按钮时加载早已结束。
改成 fire-and-forget（不 await）后复测即绿。产品代码无缺陷，未回退任何产品行为。

## 5. 门禁证据（实测，仓库根）

```
pnpm typecheck                      # RC=0（tsc node + web，零错误）
pnpm build                          # RC=0
                                    #   out/main/index.js 658.74 kB
                                    #   out/preload/index.js 12.93 kB
                                    #   out/renderer/browser-detached.html 6.17 kB
                                    #   out/renderer/assets/browser-detached-*.css 10.20 kB
                                    #   out/renderer/assets/browser-detached-*.js 16.51 kB
node --check tools/suites/phase95-e2e.cjs   # RC=0
node tools/run-gui-suites.cjs phase95       # 611 PASS / 0 FAIL / 2 SKIP
                                    #   phase95-e2e.cjs        PASS=561 FAIL=0 SKIP=2
                                    #   phase95-workbench-e2e  PASS=50  FAIL=0
```

- 2 条 SKIP 均为**既有环境类跳过**（与本环无关、非新增）：
  ①沙箱模式拿不到 OS 级真按键的页内查找路径；②C10 R2「主窗关闭 ⇒ 进程退出」需 OS 级 PID 观察且会终止共享实例。
- 日志：`C:/Temp/ecclaw-verify/gui-phase95-e2e.log`（仓库外）。
- MCP 工具数未变（新增是内部 IPC，不注册 MCP）；**零新增依赖**；无 git 写操作（commit/push/tag/stash/checkout 全未执行）。

## 6. 已知限制

1. **最小化 / 最大化 / 全屏未在真机上点过**（本环是无人值守 GUI 跑批环境，OS 级窗口状态变化无法断言）。
   已验证的是：命令通道齐备、按 `event.sender` 解析到本窗、渲染层按 Alt 分流正确。真机手测仍需人补一次。
2. **分离窗没有拖拽区**：`frame:false` 且本环只加了 `no-drag` 的按钮组，整窗目前仍无处拖动。
   达笔是给标签条/空白处留了拖拽区 —— 属独立议题，未在 C12 裁定内，留后续。
3. **失焦降灰**只做了 CSS 规则与 `data-window-focus` 上报，未在真机上做「切到别的窗口 ⇒ 三点变灰」的人工目视。
4. **偏差 1 的类型重复**未消（见 §3）。

## 7. Stage 3 输入与风险

- **必读**：本文件 + `docs/relay/stage-1-inventory.md` + `docs/plan-relay-next9.md` 的 §Stage 3。
- **全量 L1 必跑**：本环新增了 4 条 IPC 通道 ⇒ 按 stage 1 闸门裁定，stage 3 必须跑全量 L1，
  对照基线 **run188 = 107 套 / 3175 PASS / 0 FAIL / 4 SKIP**。
  跑批前先起 8897/8898 夹具；**禁第二实例**（双实例抢 host-bridge 会造成假红）。
- 预判风险（发现即归因，不回退产品迁就断言）：
  1. 有别的套件断言 `browser:cmd:*` 的条数 ⇒ 会因本环 +4 条而红；**改断言**（家规），不回退产品。
  2. 有套件数 IPC 通道总数（如「MCP/工具数」「通道清单快照」）⇒ 同样只改断言。
  3. `docs/relay.json` 的 `stages[]` 里**没有 id=3 的条目**（上一环只 append 到 2）⇒
     本环收官补丁里必须**先 append stage 3、再 stage_done=2**，否则 stage 3 无处挂账。
  4. `electron/shared/types.ts` 的 `EcclawApi` 若被其他套件按形状断言（截图/结构断言）⇒ 本环未改它，应不受影响。
  5. `src/lib/tab-groups.ts` 含字面 NUL（HEAD 即存在）⇒ ripgrep 视作 binary，**不要「修」**。

## 8. 本环写集自证

`git diff --stat`（6 文件，+462/−6）：

```
electron/main/index.ts                    |  29 ++++
electron/preload/index.ts                  |  23 +++-
src/browser-detached.html                  |  61 ++++++++-
src/browser-detached/browser-detached.css |  56 +++++++++++
src/browser-detached/main.ts               |  84 ++++++++++++-
tools/suites/phase95-e2e.cjs              | 215 +++++++++++++++++++++++++++++-
```

- 写集外产品码零改动（`electron/shared/types.ts`、`src/lib/tab-groups.ts`、`src/views/Workbench.tsx`、
  `src/App.tsx`、`tools/lib/suite-paths.cjs` 均未动）。
- docs 只写本文件；`docs/relay.json` 只经闸门 `relay-ledger.ps1` 改。
- 未做任何 git 写操作。

## 9. 非技术说明

这次给「弹出来的那个独立浏览器小窗」补上了三个本来没有的圆点按钮：
**红点 = 关掉（关掉 = 收回主窗口，标签页和登录状态都留着，不会丢）**、
**黄点 = 最小化**、**绿点 = 放大**（按住 Alt 点绿点是「铺满屏幕」，普通点是「全屏」）。
这排按钮长得跟 Mac 上常见的红绿灯一样，鼠标移上去才显示里面的符号，窗口不在焦点上时三个点会一起变灰。

另外，页面还在加载的时候，工具栏上的「刷新」会临时变成「叉号（停止）」，点它可以立刻掐断这次加载 ——
测的时候用一个故意慢 6 秒才回应的假网页验证过：服务器确实收到了请求，但回应始终没送出去，说明加载是真被掐断的。

还有一个小改进：右上角的「置顶」按钮现在会被读屏软件念出「已按下 / 未按下」，不只靠颜色和文字区分状态。

## 10. 编码自检

- 本文件：UTF-8 无 BOM + LF。

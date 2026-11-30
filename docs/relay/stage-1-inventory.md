# Stage 1 · C10 取证与范围裁定（产品码零改动）[1130-1048]

> 链：relay-chain-20261130-104811 · link relay-01of04 · 基线 run185b = 3116 PASS / 0 FAIL / 4 SKIP（107 套）
> 目标句（B33 已裁决）：C10 = C9 遗留环：给分离窗补页内查找的可见反馈（R6），并让主窗关闭时分离窗随主窗一起关闭（R2）；R1 瞬时掉组评估是否本链根除。
> 本环产品码零改动（只读核码 + 达笔快照 grep）。旧 phase148 链同名产物在 git 历史（本文件为 C10 链覆写）。

## 1. C9 遗留原文（依据）

- `docs/relay/stage-3-c9-l1-diff.md` §8/§10、`docs/relay/stage-4-c9-closeout.md` §6/§7：
  - **R6**：分离态页内查找 `host:find-command` 有去无回 —— 分离窗无查找条，Ctrl+F 无可见反馈（达笔有）。
  - **R2**：主窗关闭而分离窗仍开着 ⇒ `window-all-closed` 不触发 ⇒ 进程留存；现有防护只保证「不卡窗口、不误并」。
  - **R1**：分离窗按 `tabGroupKey(partition,url)` 对拍分组，导航到写回之间**瞬时掉组/闪烁**；不构成持久性缺陷（补偿链在）。
- 用户裁决（2026-11-30）：R2 = **随主窗一起关闭**（主窗关闭即销毁分离窗与宿主，进程干净退出；标签页会话照常持久化）。

## 2. 达笔分离窗查找条原文（取证实录）

快照源：`C:/Temp/ecclaw-verify/`（dabi-popover.js / dabi-main.js，2026-11-21 解包，本阶段核实存在；assets 144 个 chunk 中 detached 命中仅渲染通用件，查找条真身在 popover 件）。

### 2.1 形态 = `find-in-page` popover（dabi-popover.js L43，组件 `Vi`）

- 容器：flex 横条，`padding:8px 10px`、`minWidth:320`、`background:var(--bg-1)`、描边 + `popover-shadow`、圆角 menu-radius。**锚在所属 panel 的浮层，不是独立窗口**。
- 输入框：`placeholder="在页面中查找"`（= aria-label），挂载即 `focus()+select()`。
- **IME 细节（ecclaw 主窗没有）**：`onChange` 中 `nativeEvent.isComposing` 不发查询；**`onCompositionEnd` 补发一次**；keydown 入口 `isComposing || keyCode===229` 直接 return。
- **120ms 防抖**（`Yi=120`）：输入 → `setTimeout(120)` → action `find-query`；Enter/↑/↓ 前先**冲刷未决防抖**再执行动作。
- 键盘（输入框内）：`Enter`=下一个、`Shift+Enter`=上一个、`Ctrl/Cmd+G` 同 Enter 族、`Escape`=`find-close`、`Ctrl/Cmd+F`=全选输入框（重定位）。
- 计数文案：`matchCount>0 ? "activeIndex/matchCount" : (query非空 ? "0/0" : "")`。**无结果态 = 显 `0/0` 且输入文字与计数染 `var(--danger)` 红**。
- 按钮组：`上一个 (Shift Enter)` ▲ / `下一个 (Enter)` ▼ / `关闭 (Esc)` ×，竖分隔线；动作 `find-query/find-next/find-prev/find-close`。

### 2.2 主进程侧（dabi-main.js L3664/L3874/L3876）

- find 控制器：`updateFindQuery`（空串= `stopFindInPage('clearSelection')`）、`findNext/findPrev → advanceFind(direction)`、`close` → 清高亮 + `popover.hide("find-in-page")` + `focusActiveTab()`。
- 快捷键路由：`BROWSER_PAGE_FIND_SHORTCUT`（页内 Ctrl+G 族）按 `registry.resolve(wc)` 解析到 **panel**，`shouldHandleShortcutFrom(wc)` 判归属 ⇒ 达笔主窗/分离窗是**同一 panel 的两个 renderFrame**，查找动作两窗共用；应用层 `f→panel.openFind()`、`g→panel.findNext()`。
- **对齐结论**：ecclaw 架构不同（view 换父、无 popover 总线），但语义可 1:1 映射到既有 `host:find-*` IPC 面 —— 见 J2。

## 3. ecclaw 现状现场核（file:line 实证，2026-11-30 读码）

### 3.1 查找链路（IPC 已天然通到分离窗，缺的只是 UI）

- `electron/main/browser-host.ts`
  - `findInPage()` L1405 按 `activeTab()` 取 view，**与发起 invoke 的窗口无关**；flag 语义探针实证注释在位。
  - `stopFindInPage()` L1428、`emitFindResult()` L1443（requestId 防过期）、`emitFindCommand()` L1459。
  - 结果/命令都走 `broadcastToHostWindows`（L1455/L1465）⇒ **主窗+分离窗都收**（注册表 L161-184）。
  - `emitFindCommand` open 时 `this.owner.webContents.focus()`（L1464）—— `owner` 随 `attachViewsTo` 换父而改（L1049）⇒ **detached 态焦点已交回分离窗本身，零改动**。
  - 页内快捷键 `before-input-event` L685-698 挂在**每个 tab 的 wc** 上（Ctrl+F=open / Ctrl+G=next / Ctrl+Shift+G=prev）⇒ 分离窗页面同样触发、广播已有、无人接收 = R6 全貌。
- `electron/preload/index.ts` L184-201：`host.findInPage/stopFindInPage/onFindResult/onFindCommand` 全量暴露；分离窗共用同一 preload（`electron/main/index.ts` L343）⇒ **分离窗渲染侧直接可用，零 IPC 契约改动**。
- `electron/main/index.ts` L606：`ipcMain.handle('host:find-in-page')` 单点注册，双窗 invoke 均可达。
- `src/browser-detached/main.ts`（全文核）：**无任何 find 代码**；已有快照订阅 + `viewportBox` ResizeObserver→`reportViewport()`（L203-214/L260-265）——查找条只要**插在文档流**，占位盒自然缩、view 自然让位（主窗同款机制）。
- `src/browser-detached.html`：`#tab-strip → #nav-bar → .wb-page > #wb-viewport`；查找条插入点 = nav-bar 与 .wb-page 之间。
- 主窗参照系：`src/views/Workbench.tsx` L2595-2709（openFind/closeFind/runFind waiter FIFO/stepFind 快路径+自愈/searchFind）、L2833-2882（onFindResult 按 activeTabId 过滤、onFindCommand、补焦、切页收条）、L3740-3796（DOM+testid）、全局 Esc L2948；CSS `src/styles.css` L1098-1120（`.wb-find` 在流横条）。
- 主窗 `panelMode` 状态已存在（L627-630 订阅快照）⇒ 归属判定可纯渲染侧完成。
- 既有断言落点：`tools/suites/phase95-e2e.cjs` L1006-1089 主窗查找全流程（夹具 `/find` 页 4 处 `ecclawfindtarget`；L1058-1064 OS 真按键 SKIP 口径注记）。

### 3.2 生命周期（R2 现状）

- 分离窗 `close` 拦截（index.ts L402-410）：当前分离窗 + 主窗健在 ⇒ `preventDefault()+mergePanel()`（C9 偏离 ①）；主窗没了 ⇒ 放行。
- `mergePanel()` L418-438：view 换父回主窗 + destroy 分离窗 + 广播；主窗没了 ⇒ 保持 detached。
- **主窗无 `close` 处理**（grep 证实）⇒ 关主窗 = 直接销毁；分离窗残留 ⇒ `window-all-closed`（L811-813）不触发 ⇒ 进程留存 = R2 事故路径。
- `before-quit` L818-820 现仅 `stopGateway()`。
- 会话持久化：`schedulePersist()`（browser-host.ts L1141，12+ 事件驱动点）与窗口存活无关；`restoreSession()` L1188 由 `host-service.ts:94` 启动时调 ⇒ **销毁分离窗不触碰标签页数据 ⇒ 持久化天然不丢**（登录态在 partition，与 view 宿主窗口无关）。

## 4. 裁定（写死，Stage 2 依此实施）

| # | 裁定 | 依据 |
|---|---|---|
| **J1** | 分离窗查找条 = **在流横条**，插 `#nav-bar` 与 `.wb-page` 之间；**不新建独立窗口、不做浮层 overlay**。DOM/testid 沿用主窗同名族：`wb-find / wb-find-input / wb-find-count / wb-find-prev / wb-find-next / wb-find-close` | ecclaw 分离窗是原生 view 子窗（DOM 浮不住）；在流横条借既有 ResizeObserver→`setViewport` 让位通道，零新增布局机制；达笔「查找条不是独立窗口」语义保留 |
| **J2** | **复用既有 `host:find-in-page`/`host:find-stop` invoke + `host:find-result`/`host:find-command` 广播；不新增 IPC、不改 payload、不改 preload/types** ⇒ 无「契约变更」附加判据（Stage 3 仍按计划跑全量 L1） | §3.1 实证链路全通、分离窗共用 preload |
| **J3** | 行为语义 = 达笔 popover ∪ ecclaw 主窗：输入即查（**分离窗按达笔做 120ms 防抖 + 动作前冲刷**；主窗不回改防抖——避免无谓回归面）；IME `isComposing/keyCode===229` 保护 + `compositionend` 补发（纯 DOM 版）；计数 `n/m`、无结果 **`0/0`** 且输入/计数红字（danger）；`Enter`=下一个 / `Shift+Enter`=上一个 / `Escape`=关闭并 `stopFindInPage`；应用层 `Ctrl+F` 开条 + `Ctrl+G/Shift+G`，页内同键族走 `onFindCommand`；↑↓× 按钮同款；**stepFind 快路径+自愈移植进分离窗**（Chromium 续查僵死是 webContents 级事实，两窗同病） | §2.1/§2.2 达笔原文；主窗 L2659-2700/L3740-3796 键位一致 |
| **J4** | **R2 = 主窗关闭 ⇒ 先销毁分离窗再退出，不执行换父回主窗（不 merge）**：`mainWindow.on('close')` 里若分离窗健在 ⇒ `detachedWindow.destroy()`（destroy 绕过分离窗 close 拦截的 merge 分支），`closed` 走既有 unregister；另在 `app.before-quit` 加防御行兜旁路销毁。主窗照常销毁 ⇒ `window-all-closed` ⇒ `app.quit()`，进程干净。**裁定写明「换父与否」= 不换**：merge 回一个正在关闭的窗口毫无收益，view 反正随进程销毁 | 用户裁决原文「随主窗一起关闭（推荐）」；§3.2 |
| **J5** | **find UI 事件按窗归属**：主窗 `onFindCommand` 回调加 `panelMode==='detached'` 守卫（detached 时主窗不开条）；分离窗查找逻辑只在分离窗 DOM 内（无跨窗串扰面）；主窗 `onFindResult` 保持 activeTabId 过滤不动；**快照 mode 变化 ⇒ 两窗各自收掉已开查找条**（换父后命中位置语义不可靠） | 广播双窗皆收（§3.1），不判定会双开；panelMode L627 现成 |
| **J6** | 窗口事件与广播**不回归**：`host:tab-updated / browser:panel-snapshot / host:download-event / host:find-result / host:find-command` 等推送面零改动；J4 只新增主窗 close 侧，分离窗 close/closed 逻辑不动 | C9 单点广播架构；stage-3-c9-l1-diff §10.4 环境纪律仍有效 |
| **J7** | **R1 本链不根除，留候选**。① 非持久缺陷（C9 §8：补偿链在，最坏瞬时闪烁）；② 根除 = `browser:panel-snapshot` 载荷扩「运行时 tabId→groupId 归属」= **IPC 契约改动**，顶撞 J2，且把 L1 归因面从 UI 层扩到数据层；③ R1 与 C10 主题（窗口生命周期）不同源。若 Stage 2/3 实测发现查找条在掉组瞬间行为异常 ⇒ 登记 blocked_on 而非擅自扩面 | 目标句授权语义 =「评估」，允许结论为不做 |
| **J8** | 会话持久化与登录态不丢（验收判据）：联关退出前已落盘——`schedulePersist` 事件驱动、关窗不改 tabs，**预期零新增改动**（Stage 2 现场核 U4）；重启 `restoreSession` 正常恢复 | §3.2 |
| **J9** | **MCP 工具恒 27、零新增依赖、不新建套件文件**（C10 断言并入 `tools/suites/phase95-e2e.cjs`） | AGENTS.md 铁律 + 计划 Stage 2 验收 |

## 5. Stage 2 写集（逐文件声明）

| 文件 | 动作 | 内容 |
|---|---|---|
| `src/browser-detached/main.ts` | 改 | 查找条状态机（开/关/120ms 防抖+冲刷/stepFind 快路径+自愈）、onFindResult/onFindCommand 订阅、应用层 Ctrl+F/G/Shift+G/Esc 键位、快照 mode 变化收条 |
| `src/browser-detached.html` | 改 | nav-bar 与 .wb-page 之间插查找条 DOM（wb-find 族 testid，缺省隐藏） |
| `src/browser-detached/browser-detached.css` | 改 | 补 `.wb-find*` 样式（对齐 styles.css L1098-1120 + 达笔 danger 红字无结果态） |
| `electron/main/index.ts` | 改 | J4：mainWindow `close` 拦截 destroy 分离窗 + `before-quit` 防御行；createWindow 处接线 |
| `src/views/Workbench.tsx` | 改（微） | J5：onFindCommand 回调 panelMode 守卫；快照 mode 变化 ⇒ closeFind（复用既有订阅） |
| `tools/suites/phase95-e2e.cjs` | 改 | 并入 C10 断言：分离窗条开/输入/计数 n/m/无结果 0/0+红字/Esc 收条/↑↓ 走位/页内 Ctrl+F 只开分离窗条/切模式收条 + R2 主窗关闭⇒进程退出 |

**禁改**：`electron/preload/index.ts`、`electron/shared/types.ts`、`electron/main/browser-host.ts`、`electron/main/host-service.ts`、`docs/relay/*.ps1`、门禁/发布脚本。Stage 2 若判定必须触碰禁改面 ⇒ 写 blocked_on 停下，不擅自扩面。

## 6. 未决项（Stage 2 现场核并落产物）

- U1：分离窗 stepFind 自愈的 waiter 队列语义——纯 DOM 版按主窗 FIFO 同构实现，断言定形。
- U2：J4 destroy 与分离窗 `revealTimer`（15s 兜底 show）竞态——定时器已 unref，预期无害，断言核。
- U3：主窗 detached 态收 find 广播的显示面残留（条关了但 state 更新）——守卫后核一次「分离窗页内 Ctrl+F ⇒ 主窗不弹条、焦点留分离窗」。
- U4：R2 断言需 OS 级 PID 观察（`window-all-closed`⇒quit）——按 phase104/L1058 既有 SKIP-with-reason 口径处理，不强求沙箱内硬跑。

## 7. Stage 3 门禁预告

- 全量 L1（计划明文），对照 run185b = 3116/0/4；先起 8897/8898 夹具；跑批禁第二 ecclaw 实例。
- 受影响族必读：phase95（主窗查找 + C9 分离窗断言 + 本环新增）、phase112 所在段、phase141-144/150-152（窗口/标签面）。

## 8. 本环工具调用与并发检测

- 起环即 `relay-lock.ps1 -Action renew` 成功（holder=bc55d9bb…，TTL 1800s recorded）。
- 台账校验：status=running / current_stage=1 / max_stages=4 ✅。
- 工具调用数在预算内（单环 ≤40）；产物路径按 RELAY_ARTIFACT=`docs/relay/stage-1-inventory.md`（计划文档旧名 `stage-1-c10-inventory.md` 以 RELAY_ARTIFACT/台账 ledger_docs 为准）。

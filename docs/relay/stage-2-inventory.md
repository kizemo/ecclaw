# Stage 2 · C10 实施查找条与主窗联关 [1130-1048]

> 链：relay-chain-20261130-104811 · link relay-02of04 · 基线 run185b = 3116 PASS / 0 FAIL / 4 SKIP（107 套）
> 依据：`docs/relay/stage-1-inventory.md` §4（J1-J9）/ §5（写集）。本环严格按该写集实施，未触碰禁改面。

## 1. 改动清单（6 文件，全部在 Stage 1 声明写集内）

| 文件 | 改动 |
|---|---|
| `src/browser-detached.html` | `#nav-bar` 与 `.wb-page` 之间插入 `#wb-find` 在流查找条（`wb-find / wb-find-input / wb-find-count / wb-find-prev / wb-find-next / wb-find-close` testid，缺省 `hidden`）；占位盒 `#wb-viewport` 未动，既有 ResizeObserver→`setViewport` 自动让位 |
| `src/browser-detached/browser-detached.css` | 新增 `.wb-find*`（对齐主窗 styles.css 同名族）+ `.wb-find[hidden]{display:none}`（压过作者 `display:flex`）+ `.is-empty` 输入/计数染 `--wb-danger` |
| `src/browser-detached/main.ts` | 查找条状态机：120ms 防抖（`FIND_DEBOUNCE_MS`）+ 键动作前冲刷；IME `isComposing/keyCode===229` + `compositionstart/end` 补发；`onFindResult`（按 activeTabId 过滤 + FIFO 唤醒）/`onFindCommand` 订阅；`stepFind` 快路径+自愈整体移植；Enter/Shift+Enter/Esc/Ctrl+F/Ctrl+G/Shift+G 与 ↑↓× 按钮；快照切页/模式变化收条（`handleSnapshotForFind`） |
| `electron/main/index.ts` | J4/R2：新增 `destroyDetachedOnMainClose()`（`win.destroy()` 绕过分离窗自身 close 的 merge 拦截）；`createWindow()` 里 `mainWindow.on('close')` 接上；`app.on('before-quit')` 加防御行 |
| `src/views/Workbench.tsx` | J5：`onFindCommand` 回调加 `panelMode === 'detached'` 守卫（分离态主窗不弹条）；新增 `lastFindModeRef` + 模式切换 effect（分离/合并时收主窗查找条） |
| `tools/suites/phase95-e2e.cjs` | 新增 C10 块：静态 20 条（DOM 顺序/隐藏、行为移植、R2 接线、J5 守卫）+ 动态 R6（开分离窗 → Ctrl+F → 输入 → 1/4 → 2/4 → 无结果 0/0+红字 → Esc → 并回 embedded）；R2 动态按 U4 SKIP-with-reason |

**零改动确认**：`electron/preload/index.ts`、`electron/shared/types.ts`、`electron/main/browser-host.ts`、`electron/main/host-service.ts` 一行未动（复用 `host:find-in-page`/`host:find-stop` + `host:find-result`/`host:find-command`，J2 成立）。MCP 恒 27、零新依赖。

## 2. 验证证据（本环实测）

- `pnpm typecheck`：PASS（tsc node + web 两份 tsconfig，无输出即通过）。
- `pnpm build`：PASS；`out/renderer/browser-detached.html` 3.99 kB、`browser-detached-*.js` 14.82 kB、`browser-detached-*.css` 8.28 kB 均产出。
- 静态断言已并入 `phase95-e2e.cjs`（不新建套件，J9）；动态 R6 断言随 Stage 3 全量 L1 执行（跑批禁止另起 ecclaw 实例，按计划由 Stage 3 统一跑）。
- **R2 动态（进程干净退出）本环未硬跑**：需 OS 级 PID 观察且会终止共享实例，按 U4 口径 SKIP-with-reason；静态断言已覆盖「主窗 close ⇒ destroy 分离窗 + before-quit 兜底」接线。

## 3. 未决项现场核（U1-U4）

- **U1 stepFind waiter FIFO**：与主窗同构（数组 push/shift + 1500ms 超时移除），逐条 await ⇒ 不存在并发两条在飞。
- **U2 revealTimer vs destroy 竞态**：`revealTimer` 已 `unref()`，回调先查 `win.isDestroyed()`；destroy 后定时器触发为 no-op。未观察到竞态，预期无害。
- **U3 跨窗 find 广播残留**：主窗 `onFindCommand` 已加 detached 守卫；`onFindResult` 保持 activeTabId 过滤（J5 明确不动）。分离窗页内 Ctrl+F 只开分离窗条。
- **U4 R2 断言**：按 SKIP-with-reason 处理（见 §2），Stage 3 若具备 PID 观察条件可升级。

## 4. 行为口径（与达笔 ∪ 主窗对齐）

- 输入即查；**分离窗 120ms 防抖、动作前冲刷**（主窗不改防抖，J3）。
- 计数 `n/m`；无结果显 `0/0` 且输入文字/计数染 danger 红（达笔同款）。
- `Enter`=下一个 / `Shift+Enter`=上一个 / `Esc`=关闭并 `stopFindInPage` / `Ctrl+F`=开条并全选 / `Ctrl+G`、`Ctrl+Shift+G`=走位。
- 页内同键族走主进程 `before-input-event` → `host:find-command` 广播；分离窗同样是收件人。

## 5. 收尾口径

- 本环产品码 6 文件已改；Stage 3 跑全量 L1（对照 run185b），受影响族 phase95 / phase112 段 / phase141-152。
- 台账当前 current_stage=2；本环完成后经闸门 append_stage(2) → stage_done(2) + bump + next_session_id。
# stage-3 · C59 环 3 · 站点匹配接进真实浏览器导航事件流（Y3 实施与证据）

> 链：`relay-chain-20261220-090948` · 环 3（`relay-03of04`）· 会话 `5f5bdff9-8b8f-42d8-b93c-08d11b8eb7df`
> 目标真源：`docs/plan-relay-c59.md` §4 Y3 · 设计真源：`docs/relay/stage-1-c59-inventory.md` §5
> 基线：HEAD `7bd0c0d`（零 git 写）· 环 2 基线：`taobao-package.selftest.mjs` 70/0 · `site-match.selftest.mjs` 67/0

---

## 1. 改动清单（写集内，逐项）

| 文件 | 动作 | 说明 |
|---|---|---|
| `electron/main/browser-host.ts` | 改 | ① 新增私有字段 `navigateMountResolver`（可注入纯函数 `url → packageId \| null`）与 `lastNavigateMount`；② `setNavigateMountResolver(fn)` / `navigationMount()` 只读 / 私有 `recordNavigateMount(tabId, url)`（回调抛错按 null，不误报）；③ `wireTab` 的 `did-navigate` 调 `this.recordNavigateMount(tab.id, navUrl)`；④ `did-navigate-in-page` 签名补 `(_event, navUrl, isMainFrame)`，仅 `isMainFrame === true` 时解析，既有 `emit()` / `schedulePersist()` 语义不变；⑤ 不 import host-service / 不调 `resolveMountForUrl`（防循环依赖） |
| `electron/main/host-service.ts` | 改 | ① `initHost` 创建 BrowserHost 后注入 `host.setNavigateMountResolver((url) => resolveMountForUrl(url, [paths.bundledPackagesDir(), paths.localPackagesDir()])?.packageId ?? null)`（复用既有两处 roots 口径，try/catch fail-closed）；② 导出 `hostNavigationMount()` 委托 `requireHost().navigationMount()` |
| `electron/main/host-bridge.ts` | 改 | ① 导入 `hostNavigationMount`；② `capabilitiesPayload()` 追加 additive 键 `navigationMount`（`navigationMountPayload()` 包裹，宿主未初始化 ⇒ null）；**既有 `mounted` / `packages` 键、rpc 路由、MCP 工具注册面一字未改** |
| `electron/main/platform-package/taobao-package.selftest.mjs` | 只加断言（+16） | 10 条源码级接线断言 + 6 条导航目标解析断言（见 §3） |
| `docs/relay/c46-gate-baseline.md` | 追加 §八 | 新增断言登记（70→86，+16） |
| `docs/relay/stage-3-c59-inventory.md` | 新增 | 本文件 |

**未动（按设计）**：

- `electron/main/platform-package/*.ts`：零改动（`resolveMountForUrl` 原样复用）。
- `electron/main/mcp-bridge.ts`：零改动（禁写面）。
- `resources/platform-packages/**`：本环零改动（环 2 产物原样）。
- 既有事件 / 字段语义：`did-navigate` / `did-navigate-in-page` 原有行为（`intendedUrl` / `emit` / `schedulePersist` / `recordVisit` / 处罚与查找清理）逐条保留，本次仅追加 `recordNavigateMount` 调用。

## 2. 接法说明（承 Y1 §5.1）

- 依赖方向保持：`host-service.ts → browser-host.ts`（既有）；`browser-host.ts` 只持有注入进来的纯函数，不认识平台包模块。
- 真实导航路径：`did-navigate`（主帧整页导航）与 `did-navigate-in-page` 主帧（hash / history API 页内导航）→ `recordNavigateMount` → 注入的 `resolveMountForUrl`（bundled + local 两处 roots，与 `hostResolveMount` 同一口径）⇒ 存 `lastNavigateMount = { tabId, url, packageId }`。
- 未申报站点 / 非法 URL / 非 http(s)：`resolveMountForUrl` 返回 null ⇒ `packageId: null`（fail-closed，不误报）；回调抛错同样按 null。
- 对外可读面：只经 `hostNavigationMount()` → `capabilities` rpc 的 additive 字段 `navigationMount`；不新增路由、不新增 MCP 工具（宿主 MCP 工具数恒 27）。
- 不扩 `HostStatus` / `HostPageInfo` 必填字段（避免打红既有深比较断言）。
- 子帧 `did-navigate-in-page`（`isMainFrame=false`）：不触发解析（原有 `emit()` / `schedulePersist()` 照旧）。

## 3. 验证证据（本环实跑）

### 3.1 自测

- `node electron/main/platform-package/taobao-package.selftest.mjs` ⇒ **86 / 86 PASS，FAIL=0**（原 70；+16 全部 PASS）。
  - 源码级 10 条：browser-host 暴露 `setNavigateMountResolver`/`navigationMount`；`did-navigate` 调 `recordNavigateMount`；`did-navigate-in-page` 仅 `isMainFrame === true` 触发；`recordNavigateMount` 恰 2 处调用；browser-host 不反向 import host-service / 不调 `resolveMountForUrl`；host-service `initHost` 注入回调；注入回调复用 `resolveMountForUrl(url, [bundled, local])`；导出 `hostNavigationMount`；host-bridge 导入 `hostNavigationMount`；`capabilitiesPayload` 追加 `navigationMount` 字段。
  - 功能 6 条（同一 `resolveMountForUrl` 口径）：`detail.1688.com` ⇒ `1688`；`www.douyin.com` ⇒ `douyin`；`item.taobao.com` ⇒ `taobao`；`s.taobao.com/#/shop`（主帧 hash）⇒ `taobao`；`example.org` ⇒ `null`；`about:blank` ⇒ `null`。
- `node electron/main/platform-package/site-match.selftest.mjs` ⇒ **67 / 67 PASS，FAIL=0**（未改该文件，恒等）。

### 3.2 类型与构建

- `pnpm typecheck` ⇒ **RC=0**（tsc node + web 均通过）。
- `pnpm build` ⇒ **RC=0**（electron-vite build 三段全部成功）。
- 宿主 MCP 工具数：`resources/mcp/host-server.mjs` tool 定义计数 **27**；本环未改 `electron/main/mcp-bridge.ts` 与 `resources/mcp/host-server.mjs`，无第二个 MCP server。

### 3.3 接前 / 接后对照（证据口径）

- **接前**（HEAD `7bd0c0d`）：`browser-host.ts` 的 `did-navigate` / `did-navigate-in-page` 监听只做 `intendedUrl`/`emit`/`schedulePersist`/`recordVisit`/清理，无任何站点匹配；`capabilities` 载荷只有 `mounted`（惰性按当前 URL 解析），不存在 `navigationMount` 字段（见 `stage-1-c59-inventory.md` §3 一手普查）。
- **接后**：`git diff` 显示上述三文件改动；`capabilitiesPayload` 带上 `navigationMount`（additive）；真实导航事件（`did-navigate` / 主帧 `did-navigate-in-page`）经注入回调写入 `lastNavigateMount`；源码级 10 条断言逐点核对接线存在与顺序，功能 6 条断言核对申报/未申报站点的命中与 fail-closed。
- 本环未起真实 Electron 实例做真机导航演示（需 GUI 会话；纯 node 口径的接线与解析面已覆盖）。

### 3.4 写集核对

`git status --porcelain --untracked-files=all -- electron/main resources/platform-packages docs/relay/c46-gate-baseline.md`：本环改动仅 `electron/main/browser-host.ts` · `electron/main/host-service.ts` · `electron/main/host-bridge.ts` · `electron/main/platform-package/taobao-package.selftest.mjs` · `docs/relay/c46-gate-baseline.md`（另有环 2 遗留的 `resources/platform-packages/**` 修改/新增，本环零触碰）；链内零 git 写、零文件删除、零新增依赖。

## 4. 已验证 / 推断 / 未验证

- **已验证**：三文件接线改动与 `git diff` 逐项一致；两份自测全绿（86/0、67/0）；`pnpm typecheck` RC=0；`pnpm build` RC=0；MCP 工具定义 27 条；写集逐文件核对。
- **推断**：Electron 运行时 `did-navigate-in-page` 回调参数顺序为 `(event, url, isMainFrame, ...)`（Electron 官方事件签名；未在本环起真实实例实测）。
- **未验证**：真机 Electron 导航演示（未起 GUI）；全量 L1 / 门禁四表（属环 4）。
- **开放项移交链外**：demo 两段 action id 与 1688/douyin tools 形态（承环 2 §4）；localhost 上 writer-demo 被 observer-demo 同优先级遮蔽（匹配语义冻结，仅登记）。

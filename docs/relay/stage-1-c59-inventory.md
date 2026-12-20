# stage-1 · C59 环 1 · 平台包体系扩面（取证与设计，零产品改动）

> 链：`relay-chain-20261220-090948` · 环 1（`relay-01of04`）· 会话 `1cfd5850-33e8-411f-91e3-6e6a5b039998`
> 目标真源：`docs/plan-relay-c59.md` §4 Y1
> 写集：仅本文件 + `C:\Temp\c59-probe-packages.mjs` 探针（零产品代码改动）
> 基线：HEAD `7bd0c0d`（未验证 git 写；本环零 git 写）· 既有自测 `site-match.selftest.mjs` 67/67 PASS、`taobao-package.selftest.mjs` 47/47 PASS（环 1 实跑）

---

## 0. 证据来源

- 一手读码：`electron/main/platform-package/{protocol,loader,site-match,mount,adapter}.ts`、
  `electron/main/host-service.ts`（`hostResolveMount` :209、`assertMounted` :240、`hostStatus` :321）、
  `electron/main/host-bridge.ts`（`capabilitiesPayload` :121、`currentMountPayload` :107、`case 'capabilities'` :218）、
  `electron/main/browser-host.ts`（`wireTab` :846、`did-navigate` :851、`did-navigate-in-page` :876、`open()` :1956、`waitForNavigation` :2366、`info()` :1205）、
  `electron/main/platform-actions.ts`（`runPageAction` :415）、`electron/main/platform-runtime.ts`（`loadAllCapabilities` :196）。
- 一手探针：`node C:\Temp\c59-probe-packages.mjs`（只读，走 `loader.ts` + `mount.ts` 对 `resources/platform-packages` 实跑）。
- 五包 `manifest.json` 与 `runtime.cjs` 导出实读（`node -e require(...)`）。

---

## 1. 协议 / 加载器 / 匹配口径摘要（读码所得）

| 模块 | 口径要点 |
|---|---|
| `protocol.ts` | `schemaVersion===1`；`packageId` 正则 `^[a-zA-Z0-9_-]+$`；`version` 严格 semver；`match` 非空字符串数组；`pages[]` 需 `id`+`path`，`docs` 可选（缺省记 **warning** `page_docs_missing`）；`actions`/`automationActions` 为能力 id 数组，每个 id 必须匹配 `CAPABILITY_ID_RE = ^[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+){2}$`（**点分三段**）；`automationActions ⊆ actions`，否则 error `action_missing_handler` |
| `loader.ts` | `docs` 指针越界 = error `docs_pointer_escape`；`docs` 指向不存在文件 = error `docs_missing`；0 字节 = warning `docs_empty`；`runtime` 入口不存在 = error `runtime_missing`；`matchPatterns` 注册表优先、manifest 兜底；`ok = 无 error 级 issue` |
| `site-match.ts` | M1 仅 http/https；M2 主机归一；M3 通配 `*`→`.*`（锚定、大小写不敏感）；M4 `*.x.com` 不匹配 apex；M5 优先级高者胜、同优先级按传入顺序；M6 缺省/NaN 按 0；M7 无命中返回空（fail-closed）；`sites` 永不参与匹配 |
| `mount.ts` | `resolveMountForUrl`：只挂优先级最高的命中包；`ok=false` 的包被过滤；未命中返回 `null`；文档注入上限 `MOUNT_DOC_MAX_CHARS=8000` |
| `adapter.ts` | 旧入口单真源收敛（`listPackagesFromRoots`/`matchPackagesByHost`/`readPackageDocFromRoots`），与新协议逐条一致 |

> 关键后果：**`actions` 是空数组不报错**（能力表为空 = 老包口径「不拦截动作执行」，见 `host-service.ts:246`）。因此「补齐声明字段」必须区分「能声明」与「声明了也没处理器」。

---

## 2. 五个内置包逐包缺口清单（探针实测）

探针输出汇总（`ok` 为 loader 判定，括号内为 warning 数）：

| 包 | ok | matchPatterns(priority) | pages | docs 实体 | actions / automation | runtime.cjs 形态 | 缺口 |
|---|---|---|---|---|---|---|---|
| `1688` | **true** | `1688.com,*.1688.com` (10) | 2（search/detail） | ✅ 2 篇（search-results 2603B / product-detail 2634B，UTF-8 可读） | 无 | `tools[]+execute`（工具名 `alibaba_1688_search_products` / `alibaba_1688_get_supply_detail`，非 pages[]） | **无 error/warning**；仅「actions/automationActions 缺位」——runtime 为 tools/execute 老形态，工具名非点分三段能力 id，**不可**直接声明进 manifest（见 §4） |
| `douyin` | true（warn×2） | `douyin.com,*.douyin.com,jinritemai.com,*.jinritemai.com` (20) | 2（creator-home/video-list） | ❌ 无 docs 目录 | 无 | `tools[]+execute`（`douyin_list_videos` / `douyin_get_video_stats`） | **两页 `docs` 未声明（`page_docs_missing` warning×2）**、无站点知识文档实体；actions 同 1688 理由不可声明 |
| `ecclaw-observer-demo` | true（warn×3） | `127.0.0.1,localhost`（无 matchPriority ⇒ 0） | 3（demo / demo-poll / demo-signal） | ❌ 无 docs | 无 | `pages[]`：仅 1 个 action handler `ecclaw-observer-demo.echo`（**两段**，不匹配三段 `CAPABILITY_ID_RE`） | 三页 `docs` 未声明（warning×3）、无 docs 实体；actions 的 runtime id 形态不合规（声明即 `capability_id_invalid` error） |
| `ecclaw-writer-demo` | true（warn×1） | `127.0.0.1,localhost`（无 matchPriority ⇒ 0） | 1（writer） | ❌ 无 docs | 无 | `pages[]`：4 个 action handler `ecclaw-writer-demo.{click,scroll,intercept,navigate}`（**两段**） | 一页 `docs` 未声明（warning×1）、无 docs 实体；actions 同上不可声明 |
| `taobao` | **true** | `taobao.com,*.taobao.com,tmall.com,*.tmall.com` (10) | 3（detail/search/shop） | ✅ 3 篇（1043/2051/1987B） | ✅ 6 actions / 3 automationActions（双表合规、三段 id） | `pages[]`：9 handlers | **无缺口（完整基准包）** |

`resolveMountForUrl` 实测（`resources/platform-packages` 根）：

| URL | 结果 |
|---|---|
| `https://detail.1688.com/offer/1.html` / `https://1688.com/` / `https://s.1688.com/...` | `1688`（caps=0，docs=2） |
| `https://www.douyin.com/` / `https://creator.douyin.com/` / `https://fxg.jinritemai.com/` | `douyin`（caps=0，docs=0） |
| `http://127.0.0.1:8897/` / `http://localhost:8897/` | `ecclaw-observer-demo`（caps=0，docs=0）★ 与 writer-demo 同优先级 0，按 packageId 序 `ecclaw-observer-demo` 先胜 ⇒ writer-demo 在 localhost 上永不挂载 |
| `https://item.taobao.com/...` / `https://www.tmall.com/` | `taobao`（caps=6，docs=3） |
| `https://example.org/` | `null`（fail-closed） |

**缺口结论**：
1. **docs 缺口**（阻断 Y2 的「每个声明 docs 有实体」）：`douyin` 2 页、`ecclaw-observer-demo` 3 页、`ecclaw-writer-demo` 1 页均未声明 `docs` 且无文档实体；loader 目前只记 warning 仍 `ok=true`，但 `resolveMountForUrl` 挂载后 `docs=[]`（agent 拿不到站点知识）。
2. **actions/automationActions 缺位**：四包全部未声明；但因既有 runtime 的处理器 id 形态不合规（1688/douyin 为 tools 工具名；两 demo 为两段 id），直接写进 manifest 会产生 `capability_id_invalid` error（会把 `ok` 从 true 打成 false，**反而破坏 loader 通过**）。
3. **匹配语义观察（不改）**：observer/writer 两 demo 同匹配 `127.0.0.1`/`localhost` 且同优先级 0 ⇒ 命中集合含两包但挂载赢家固定为 `ecclaw-observer-demo`。改优先级会改变既有匹配语义 ⇒ Y2 **不动**，仅登记。
4. `taobao` 是唯一完整基准，Y2 须保证逐字节不退化；`1688` docs 已由 C56 补齐（两文件 UTF-8 实体可读）。

---

## 3. 现状核验：站点匹配只落在 host 侧调用点，未进入真实浏览器导航事件流

调用点普查（`grep` 全仓一手）：

- `resolveMountForUrl` 调用点仅 2 处，全在 `electron/main/host-service.ts`：
  - `:212` `hostResolveMount(url)` —— 由 `host-bridge.ts` `capabilitiesPayload()`（:145 `mounted: currentMountPayload()`）在**读能力目录时按当前 URL 惰性调用**（`currentMountPayload` 读 `hostStatus().info.url`）。
  - `:242` `assertMounted(url, packageId, capability)` —— `hostRunAction` 执行前闸门（显式传 url）。
- `electron/main/browser-host.ts` 的导航事件监听只在 `wireTab`：
  - `:851 wc.on('did-navigate', (_event, navUrl) => …)` —— 只做 `tab.intendedUrl = navUrl`、`emit()`、清理处罚/查找状态、`schedulePersist()`、`recordVisit()`；**无站点匹配**。
  - `:876 wc.on('did-navigate-in-page', () => …)` —— 只做 `emit()`、`schedulePersist()`；**无站点匹配**（也未带 `isMainFrame` 判断）。
  - `:1967 pushHostEvent({kind:'page', value:{action:'open',…}})` 只在 `open()` 里触发；导航本身不产任何匹配/页面事件。
  - `:2398-2399` `waitForNavigation` 的私有 `did-navigate`/`did-navigate-in-page` 监听只用于 Promise 结算。
- `electron/main/platform-packages.ts` 旧入口不参与导航；`host-bridge.ts` 另无 mount 路由（`capabilities` 是唯一挂载面）。
- 依赖方向：`host-service.ts` 已 import `browser-host.ts`（不能反向 import，否则循环依赖）。

**坐实**：真实浏览器导航（`did-navigate` / `did-navigate-in-page`）事件流目前对平台包零感知——「导航到 1688/douyin/taobao 页面自动命中对应包」没有事件驱动路径，只有「查询能力目录时按当前 URL 惰性解析」这一条拉取路径。

---

## 4. Y2 设计：按新协议补齐 1688 / douyin / 两示例包（判据草案 + 写集）

### 4.1 最小设计

- **docs 补齐（必做，全部 4 包）**：
  - `douyin`：新增 `docs/dy/douyin/creator-home.md`、`docs/dy/douyin/video-list.md`（仿 1688/taobao 文档结构：页面识别 / 页面结构 / 可执行工具 / 坑），manifest 两页各加 `"docs": "docs/dy/douyin/<page>.md"`。
  - `ecclaw-observer-demo`：新增 `docs/ecclaw/observer-demo/<page>.md`（3 篇：demo / demo-poll / demo-signal；内容写明 observe 契约、runtime 提供的 `ecclaw-observer-demo.echo` 工具与触发方式），manifest 3 页各加 `docs`。
  - `ecclaw-writer-demo`：新增 `docs/ecclaw/writer-demo/writer.md`（写明写操作契约 click/scroll/intercept/navigate、approval 链路），manifest 1 页加 `docs`。
  - `1688`：docs 已齐且实体非空（探针复核）——**无需改**；若环 2 校验发现任何 warning 再最小修。
- **actions/automationActions（最小：不制造假能力）**：
  - 规则：只有当包内 `runtime.cjs` 已存在与 `CAPABILITY_ID_RE`（点分三段）相符、且真实有处理器函数的能力 id 时，manifest 才声明（且 `automationActions ⊆ actions`）。
  - 现状四包均为「无三段能力 id 处理器」⇒ **Y2 不声明 actions，保持空数组（老包口径不拦截）**；在 `stage-2-c59-inventory.md` 逐包登记该判断与理由（含 runtime id 实测），并登记「demo 两段 id 与 1688/douyin tools 形态」为后续链外开放项（本链不改 runtime 能力 id 语义，避免打红引用它们的既有 e2e）。
  - `taobao`：逐字节不动。
- **不得**：改 `match`/`matchPriority`/`sites`（匹配语义冻结）；改 runtime 处理器 id；新增依赖。

### 4.2 Y2 判据草案（环 2 验收）

1. `node electron/main/platform-package/site-match.selftest.mjs` 与 `taobao-package.selftest.mjs` 既有断言全 PASS，且**新增断言**（并入既有自测文件，仅加断言）：
   - 4 包（1688/douyin/observer-demo/writer-demo）`loadPackageDir(...).ok === true` 且 `issues` 中**无 `page_docs_missing`**、无 `docs_missing`/`docs_empty`；
   - 每个声明 `docs` 的页面 `docsExists && docsBytes > 0`，且 `readPackageDocFromRoots(pkgId, ...)` 返回非空串；
   - `resolveMountForUrl` 对 douyin 域 / localhost 域的挂载结果 `docs.length` 与页面数一致；`example.org` 仍 `null`；
   - `taobao` 3 篇文档、6 能力、挂载结果与环 1 探针逐项等值（不退化）。
2. 新增断言数逐条登记进 `docs/relay/c46-gate-baseline.md`（增量理由：环 1 缺口清单 §2.1/§2.2）。
3. 探针（`C:\Temp`）复跑五包输出：`ok=true` 全部、无 warning 版本 `page_docs_missing` 清零。
4. 交付物 `docs/relay/stage-2-c59-inventory.md`。

### 4.3 Y2 写集（沿用计划 §5 环 2）

可写：`resources/platform-packages/{1688,douyin,ecclaw-observer-demo,ecclaw-writer-demo}/**`（建议实际只动 douyin + 两 demo 的 manifest 与新增 docs 文件、1688 视需要）· 既有 platform-package 自测（仅加断言）· `docs/relay/c46-gate-baseline.md` · `docs/relay/stage-2-c59-inventory.md`。
禁写：`taobao/**`（逐字节不动）· 其它产品目录 · 门禁阈值与白名单。

---

## 5. Y3 设计：站点匹配接进真实浏览器导航事件流（判据草案 + 写集）

### 5.1 现状与最窄接入口

- 依赖约束：`host-service.ts → browser-host.ts`（已有），`browser-host.ts` 不 import host-service（防环）。
- 最窄接入口：在 `BrowserHost` 上加一个**可注入的导航回调**（钩子），由 `host-service.ts` 在宿主初始化时注入；`browser-host.ts` 不认识 `resolveMountForUrl`（保持无循环依赖、保持浏览器宿主与平台包解耦）。
  1. `browser-host.ts`：新增 `setNavigateMountResolver(fn: (url: string) => string | null)`（或等价 interface）；在 `wireTab` 的
     - `did-navigate`（主帧导航）：取 `navUrl` 调 `fn(navUrl)`；
     - `did-navigate-in-page`（补 `isMainFrame` 参数，仅在 `isMainFrame === true` 时）：取 `url` 调 `fn(url)`；
     把结果存 `this.lastNavigateMount = { tabId, url, packageId }`（私有字段，不触碰既有事件/字段）；提供只读 `navigationMount()`。
  2. `host-service.ts`：在宿主初始化处注入 `fn = (url) => resolveMountForUrl(url, [bundled, local])?.packageId ?? null`（复用现有两行 roots 口径）；`host-bridge.ts` 的 `capabilitiesPayload()` **追加**一个 additive 字段 `navigationMount`（由 `hostStatus()`/host 只读方法透出；不改既有 `mounted`/`packages` 键、不改任何既有 rpc 方法、不加新路由 ⇒ **宿主 MCP 工具数恒 27、不新增第二个 MCP server**）。
  3. 未申报站点 ⇒ `resolveMountForUrl` 返回 `null` ⇒ `packageId: null`（fail-closed，不误报）；`about:blank` / 非法 URL / 非 http(s) 协议 ⇒ M1 直接不命中。
- 若环 3 实证 `HostStatus`/`HostPageInfo` 加字段会打红既有深比较断言，则改用「仅 `lastNavigateMount` 私有态 + `capabilities.navigationMount`」路线（不扩既有类型必填字段）。

### 5.2 Y3 判据草案（环 3 验收）

1. 自测/探针（新增断言并入 RELATED 自测，或新探针只读）：
   - 真实浏览器导航 `https://detail.1688.com/offer/1.html` ⇒ 命中包 `1688`；`https://www.douyin.com/` ⇒ `douyin`；`https://item.taobao.com/...` ⇒ `taobao`；
   - `https://example.org/` ⇒ `packageId=null`（不误报）；`did-navigate-in-page` 主帧（hash 变化如 `https://s.taobao.com/#/shop`）⇒ 重新解析命中；子帧 `isMainFrame=false` ⇒ 不触发；
   - 接前/接后对照证据（环 3 探针：接前 `navigationMount` 不存在或恒 null；接后按 URL 命中）。
2. 既有自测全绿；`pnpm typecheck` RC=0；`pnpm build` RC=0；宿主 MCP 工具数 = 27；无第二个 MCP server。
3. 新增断言逐条登记 `docs/relay/c46-gate-baseline.md`。
4. 交付物 `docs/relay/stage-3-c59-inventory.md`。

### 5.3 Y3 写集（沿用计划 §5 环 3）

可写：`electron/main/browser-host.ts` · `electron/main/host-service.ts` · `electron/main/platform-package/*.ts`（本设计要求基本不需改 package 模块；若改须台账显式登记）· 既有相关自测（仅加断言）· `docs/relay/c46-gate-baseline.md` · `docs/relay/stage-3-c59-inventory.md`。
禁写：`electron/main/mcp-bridge.ts` 工具注册面 · 其它产品目录 · 门禁阈值与白名单。

---

## 6. 回归验证方式（Y2/Y3 共用）

- 自测族：`site-match.selftest.mjs`、`taobao-package.selftest.mjs`（环 1 基线 67/67、47/47）。
- 门禁（环 4 跑）：guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12` · fixture-guard 66/0 · run-gui-suites-selftest 219/0 · regress-diff 185/0。
- 全量 L1：112 套 / 3514 断言 / SKIP 5 / **非额度型红 = 0**（额度型红 10 允许，`aliyun-maas/qwen3.8-max` 2026-12-27 重置）。
- 宿主 MCP 工具数恒 27；8897/8898 跑批前清零；门禁与 L1 不并发。

---

## 7. 已验证 / 推断 / 未验证

- **已验证**：五包 loader 状态与 issue（探针）；docs 实体与字节数；runtime.cjs 导出与处理器 id 形态；mount 命中矩阵；`resolveMountForUrl` 全部调用点（2 处 host-service）；`browser-host.ts` 导航监听无匹配；两份既有自测全绿。
- **推断**：demo 两段 action id / 1688·douyin tools 形态若改会波及引用它们的既有 e2e（未逐套件 grep 交叉验证，留环 2 动前核）；`capabilities` 载荷加 `navigationMount` 属 additive JSON 键，断言面风险低（未跑）。
- **未验证**：无真实 Electron 实例导航演示（本环仅读码 + 纯 node 探针，不出真机）；L1 未在本环跑（属环 4）。
- **范围声明**：本环零产品代码改动、零 git 写、零文件删除、零新增依赖；探针脚本落在 `C:\Temp\c59-probe-packages.mjs`。

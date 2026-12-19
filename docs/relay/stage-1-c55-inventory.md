# stage 1 · C55 链 · 平台技能包协议取证与设计（Y1）

> 环：`relay-01of04` · 会话 `1cbcfef6-675b-4ef5-a9c9-38912fbd5293` · 链 `relay-chain-20261218-231230`（tag `1218-2312`）
> 计划文：`docs/plan-relay-c55.md` §4 Y1 · 交付物：本文件 · **零产品代码改动**（本环只写本文件 + `C:\Temp\*` 探针）
> 口径三档：**已验证** = 本环一手跑出的证据（带路径/行号/字节数）；**推断** = 由证据合理外推；**未验证** = 本环无证据、不作断言。

---

## §0 结论摘要（先看这段）

1. **达笔的平台技能包协议已一手取到**（本机安装态 + 3.0.28 宿主源码），字段级清单见 §1，宿主匹配语义见 §2。
2. **计划文 §3 的前提「ecclaw 该体系为零」与仓库实际不符** —— ecclaw **已有** 1615 行的包协议层（5 个主进程文件 + 类型 + 5 个内置包），详见 §3。**本链的真实目标从「从零实现」收敛为「把已有体系补成达笔同构的最小闭环」**。
3. 真正的三个缺口：**① 站点匹配没有调用点**（`matchPackages` 定义了但全仓无人调用 ⇒ 无「打开某站点自动挂载」）；**② 包内知识文档读出来没人用**（`readPackageDoc` 无调用点）；**③ 淘宝包声明 3 个 page / 3 条 docs 指针，磁盘上只有 1 篇 md**（`search-results.md`、`shop.md` 缺失）。
4. **「不新增 MCP 工具」已天然成立**：宿主 `resources/mcp/host-server.mjs` 现有 **27** 个工具，其中 `ecclaw_list_capabilities` / `ecclaw_run_action` / `ecclaw_run_data_query` / `ecclaw_run_extract` / `ecclaw_run_observe` 就是**通用包动作执行面** ⇒ 包动作挂载**零新增工具**即可暴露。
5. **一个写集冲突必须登记**（§6）：环 2/环 3 的声明写集里**不含**要改的既有文件（`electron/main/platform-packages.ts`、`host-bridge.ts` 等），严格按写集执行**无法**完成 Y3 的「挂载驱动」。本环给默认裁决与降级路径，环 2 可按 §6 自行选定或写 `blocked`。
6. 判据草案：**Y2 / Y3 / Y4** 的量化口径见 §5（已按 §3 的前提修正重写）。

---

## §1 达笔平台包协议 · 字段级清单（已验证）

### 1.1 取证源（全部一手读取）

| 源 | 路径 | 规模 |
|---|---|---|
| 包安装态 | `C:/Users/Duanyi/AppData/Roaming/com.dabiai.desktop/platform-packages/` | 21 个包目录 · 36 个 `runtime.cjs`（18 包 × 2 版本） |
| 包注册表 | 同上 `index.json` | 12,511 B · 20 个包条目 |
| 宿主主进程 | `C:/Temp/dabi-3028/new-main.js`（达笔 3.0.28 `dist-electron` 主进程快照） | 4,333,589 B |
| 业务包（另一套协议） | `D:/Program Files/dabi/resources/taobao-launch-package/<ver>-<sha>/` | manifest 812 B · tool-contract 51,396 B |

### 1.2 目录布局（已验证）

```
<root>/
  index.json                      注册表：packages[] 含 match[] / matchPriority
  index.json.prev  retry-state.json
  <packageId>/
    current.json                  {"version":"1.0.83","channel":"stable","dir":"stable-1.0.83-<uuid>"}
    stable-<version>-<uuid>/
      manifest.json               扁平的包描述
      runtime.cjs                 打包后的运行时入口（esbuild 产物）
      node_modules/@dabi/plugins/{index.cjs,package.json}
```
- `current.json` 与「版本目录」并存 ⇒ **通道 + 版本指针**是安装态的原生概念（`stable` / `preview`）。
- `node_modules/@dabi/plugins/index.cjs` 只有 4 行：取 `globalThis[Symbol.for('com.dabiai.plugins.sdk')]`，取不到就 throw ⇒ **SDK 由宿主注入**，包不自带 SDK 实现。

### 1.3 `manifest.json` 字段（已验证：21 个包逐个读）

| 字段 | 必填性 | 值域 / 形态 | 备注 |
|---|---|---|---|
| `schemaVersion` | 20/21 有 | 恒 `1` | 灰度包无此字段 |
| `packageId` | 21/21 | `^[a-zA-Z0-9_-]+$`（宿主侧校验） | 与目录名一致 |
| `displayName` | 21/21 | 中文串（如 `淘宝/天猫`） | |
| `version` | 21/21 | 严格 semver（宿主侧 `SEMVER_RE`） | |
| `platform` | 20/21 | 家族名（如 `taobao-family`） | |
| `sites` | 21/21 | **站点种类**，非域名（`taobao`/`tmall`/`1688`/`sycm`/`dmp`/`jinritemai`/`pdd`/`amazon`/`xhs`/`jd`/`fliggy`/`bi`/`generic`…） | `dabi-publish` 一包 14 站 |
| `pages` | 21/21 | 数组，**308 条 page 全部四键齐全** | 见 1.4 |
| `minClientVersion` | 20/21 | semver 串 | 落盘版字段 |
| `runtime` | 20/21 | `"runtime.cjs"` | 灰度包无 runtime 文件 |
| `managedAnalysisProviders` | 1/21（仅 `bi`） | 数组 | 唯一可选扩展 |

**关键事实（已验证）**：**21 个 manifest 里没有一个含 `match` / `matchPriority`**（`grep '"match"' */stable-*/manifest.json` 零命中）⇒ 二者在**注册表**里，不在 manifest 里。

### 1.4 `pages[]`（已验证：308/308 四键齐全）

| 键 | 值域 / 形态 |
|---|---|
| `id` | `<命名空间>:<名字>`，命名空间实测 4 个：`builtin` / `alimama` / `dmp` / `wxt`；例 `builtin:taobao-detail` |
| `path` | 页面标识短名（`detail` / `search` / `shop`） |
| `type` | **8 值域**：`content` `creator` `live` `product` `report` `search` `seller-admin` `shop` |
| `docs` | **相对包根的 .md 路径契约**，例 `docs/tx/taobao/product-detail.md` |

### 1.5 注册表 `index.json`（已验证）

顶层：`{credentialOwner:{accountId,generation}, packages:[…]}`。
条目字段：`packageId` `displayName` `version` `channel` `match[]` `matchPriority` `packageUrl` `installedVersion` `installedChannel` `installStatus`（+`lastError?`）。

- `match[]` 形态四类（实测）：**顶级域** `taobao.com` · **通配子域** `*.taobao.com` · **精确主机** `myseller.taobao.com` · **空数组** `dabi-publish`（无站点绑定的包）。
- `matchPriority` 实测**值域 = {10, 20, 30}**（20 包分布：10×8 / 20×7 / 30×5）。与「绑定粒度」强相关：apex 家族=10、单站后台=20、更细的后台子域=30（`myseller.taobao.com`=30、`sale.taobao.com`=30、`databank.tmall.com`=30、`sycm.1688.com`=30，而 `sycm.taobao.com`=20）。
- `packageUrl` = OSS 签名直链（`.xspkg`），`Expires` 有限 ⇒ **注册表是带期的在线目录**，落盘后仍留 `installedVersion` 供离线用。

### 1.6 包运行时入口与能力注册形态（已验证）

- `runtime.cjs` = esbuild 打包产物；taobao 包导出：`{taobaoDetailPage, taobaoPlatformPackage, taobaoSearchPage, taobaoShopPage}`（918,277 B / 17,479 行 / sha256 `c247ff850a9b79137f62179be6523abeed3a70a906d45f82c5d70bf2638d72b3`）。
- `taobaoPlatformPackage = { manifest, searchResults[], checkPageAccess, pages[], canOpenSidePanel({url}), resolveSidePanelNavigation({previousUrl,url}) }`。
- **能力 id 形态** = `taobao.<域>.<动作>`（点分三段）。淘宝包实测能力数：detail 页 13 · search 页 3 · shop 页 6。例：`taobao.product.collectReviews` / `taobao.product.exportAudienceReport` / `taobao.shop.exportProfile` / `taobao.search.exportProducts`。
- **包内 manifest 是内联在 runtime.cjs 里的**（`taobaoPlatformManifest`），落盘 `manifest.json` 是它的**扁平投影**：内联版有 `clientVersion:{stable:"3.0.27",preview:"3.0.26"}`，落盘版折叠成 `minClientVersion:"3.0.27"`（取 stable 通道值）。⇒ **落盘 manifest 可由 runtime 内联 manifest 机械导出**，二者不冲突。
- **宿主对页面的消费契约**（宿主源码 `createHostStrategyFromPlatformPage`）：页面对象 = `{id, match, extract(ctx), observe(ctx), observations, shouldRebindObservations, actions{capability→handler}, automationActions{capability→prepare}}`；宿主把它包装成 `{id, strategyVersion(=manifest.version), match, extract, observe, observations, shouldRebindObservations, actions, automationActions}`。
- **动作注册 = 双表**（已验证 `resolveStrategyAutomationAction`）：capability 必须**同时**出现在 `automationActions`（prepare）与 `actions`（handler）里，否则返回 `null` ⇒ **单表登记 = 动作不生效**。
- **页面级 `match` 与包级 URL 匹配不是一层**（已验证）：淘宝 detail 页的 `match` 是 **observation id 数组**（`TAOBAO_DETAIL_READY_OBSERVATION` 等），不是域名模式 ⇒ 「URL → 包」在包级，「观测 → 页」在页级。
- SDK API 面（包内实测调用 18 个 / 131 处）：`browser` `dataResults` `evalPage` `getTheme` `logger` `matchURL` `pluginDialog` `recognizeText` `requestAPI` `resolveClientIpv4` `resourceCache` `runAutomationScript` `saveCSV` `saveImages` `saveText` `saveVideos` `saveXLSX` `updateActionStatus`。

### 1.7 站点知识文档 `docs` 的真实形态（已验证 + 诚实边界）

- **21 个包里没有任何一个在本地安装目录带 `docs/` 目录**；唯一带的是灰度包 `ecclaw-graytest/stable-1.1.0-*/docs/readme.md`（正文仅 `# gray test 1.1.0`，且**未被任何 page 引用**）。
- `manifest.pages[].docs` 共 308 条声明，**本地命中 0 条**。
- ecclaw 既有代码 `electron/main/package-skills.ts` 头部注释已记同一事实（2026-11-01 实测「真实 dabi 包不随包分发 docs/*.md，安装目录下 0 个 .md」）。
- **推断（不作断言）**：`.md` 正文要么在 `.xspkg` 归档内但安装器不落地，要么运行时按需从 OSS 拉取 ⇒ 本地证据**无法判定**。
- **对 ecclaw 的结论（可直接执行）**：ecclaw 必须**自带 `docs/` 目录**并在包内落地正文（灰度包的形态就是最小先例），且 `pages[].docs` 指针**必须指向实际存在的文件**（ecclaw 现状有 2 条悬空指针，§3.3）。

### 1.8 `tool-contract` —— 是**另一套**包协议，不要混（已验证）

达笔 3.0.28 另有 `resources/taobao-launch-package/<version>-<sha256>/`（**业务包**，非平台包）：

- `manifest.json`（812 B）：`packageId:"taobao-launch-business"` · `packageFormatVersion:1` · `hostApiVersion:2` · `runtime:"runtime.cjs"` · `files{runtime.cjs, sku-source-parser-worker.js, tool-contract.json → sha256}` · `toolContractHash`(sha256) · `requiredRuntimeFeatures[node:sqlite, sharp, fetch, FormData, Blob]` · `sourceRevision`(40 hex) · `dirty`(bool) · `packageHash`(sha256)。
- `tool-contract.json`（51,396 B）：`{version: number, tools: [32 × {name, label, description, parameters:{type, properties, additionalProperties}}]}` ⇒ **JSON-Schema 形状的工具契约**。
- 宿主校验为**清单式 fail-closed**：`files` 的键集合必须**逐字相等**于 `PACKAGE_FILES` 排序、`requiredRuntimeFeatures` 逐字相等、哈希形状逐一校验（`/^[a-f0-9]{64}$/`）、`sourceRevision` 40 hex、`dirty` 必须 bool ⇒ 任一不符即 `fail(...)`。
- **边界**：宿主**只校验清单与哈希，不校验工具语义**；「敏感字段边界」体现在 `tool-contract.json` 的 `parameters.properties` 里（哪些参数是敏感/是否需脱敏，由契约自身声明）。
- **对本链**：平台包（`platform-packages`）与业务包（`taobao-launch-package`）是**两套协议**，本链只做前者。业务包的「哈希清单 + 契约文件」是**可选加固借鉴项**，**不属本链范围**（环 2/3 不得顺手扩范围）。

---

## §2 宿主侧站点匹配与挂载语义（已验证 · 源码级）

来源：`C:/Temp/dabi-3028/new-main.js`（4,333,589 B）。以下为逐字还原的判定链：

```js
function normalizeHost(host){ return host.trim().toLowerCase().replace(/\.$/,"") }
function hostGlobToRegExp(pattern){ let s = normalizeHost(pattern).split("*").map(escapeRegExp).join(".*"); return new RegExp(`^${s}$`,"i") }
function hostMatchesGlob(hostname, pattern){
  let h = normalizeHost(hostname), g = normalizeHost(pattern);
  return (!h || !g) ? false : g.includes("*") ? hostGlobToRegExp(g).test(h) : h === g
}
function descriptorMatchesUrl(url, d){
  let p; try { p = new URL(url) } catch { return false }
  return p.protocol!=="http:" && p.protocol!=="https:" ? false
       : d.match.some(pat => hostMatchesGlob(p.hostname, pat))
}
function descriptorPriority(d){ return Number.isFinite(d.matchPriority) ? d.matchPriority : 0 }
function findRemoteSidePanelPackageDescriptorForUrl(url, index){
  if (!index?.packages.length) return null
  let m = index.packages.map((d,order)=>({d,order,priority:descriptorPriority(d)}))
                   .filter(it=>descriptorMatchesUrl(url,it.d))
  m.sort((a,b)=> b.priority-a.priority || a.order-b.order)
  return m[0]?.d ?? null
}
```

**由此得到的判定口径（环 2 必须逐条对齐）**：

| # | 口径 | 证据 |
|---|---|---|
| M1 | 只接受 `http:` / `https:`，其余协议一律不匹配 | `descriptorMatchesUrl` |
| M2 | 主机名归一：trim → 小写 → 去尾点 | `normalizeHost` |
| M3 | 无 `*` 的模式**全等匹配**；含 `*` 的模式转正则 `^…$`（大小写不敏感） | `hostMatchesGlob` |
| M4 | `*.x.com` ⇒ 正则 `^.*\.x\.com$` ⇒ **不匹配裸 `x.com`**（所以注册表里 apex 与 `*.apex` 必成对写） | `hostGlobToRegExp` |
| M5 | **多个包同时命中时：`matchPriority` 高者优先；同优先级按注册表顺序，先出现者胜** | `sort((a,b)=> b.priority-a.priority \|\| a.order-b.order)` |
| M6 | `matchPriority` 缺失/非有限数 ⇒ 视为 **0** | `descriptorPriority` |
| M7 | **无任何命中 ⇒ 返回 null，不挂任何东西（fail-closed，不猜）** | `find…ForUrl` 末尾 `?? null` |
| M8 | 注册表条目校验：`packageId` 须匹配 `^[a-zA-Z0-9_-]+$`、version 严格 semver、`channel ∈ {stable, preview}`、`packageUrl` 非空、`match[]` 为非空字符串数组；`matchPriority` 非有限数 ⇒ 该字段**置 undefined**（随后按 M6 记 0） | `validateMatch` / `validateDescriptor` |

**未验证**：宿主在「命中后」如何把包能力挂到 agent 上下文（`acquirePluginTaskPackage(packageId, url, signal)` 只见到入口名，未逐行读完）；`matchURL` SDK 函数的精确语义（包内调用 1 处，未取证）。⇒ 环 2 若要照抄这一层，须**先取证再写**，不得臆造。

---

## §3 ecclaw 现状盘点（**前提修正 · 已验证**）

> 计划文 `docs/plan-relay-c55.md` §3 写：「ecclaw 现状：**该体系为零**（`src/`、`electron/`、`resources/` 全域无 `platform-packages` 包协议实现；`tool-contract` 亦无）」。
> **实测与该前提不符**，逐条列证：

### 3.1 已有的包协议层（1615 行，全部在初始导入提交 `f5c1da4` 中）

| 文件 | 行数 | 职责 |
|---|---|---|
| `electron/main/platform-packages.ts` | 148 | 注册表 + 版本目录解析、`listPackages()`、`matchPackages(hostname)`、`readPackageDoc()` |
| `electron/main/platform-runtime.ts` | 210 | `runtimeFile` / `loadCapabilities` / `loadAllCapabilities` / `capabilityCount`（探测包能力目录） |
| `electron/main/platform-actions.ts` | 598 | `runDataQuery` / `runPageAction` / `runPageExtract` / `runPageObserve` / `startContinuousObserve` + `RunnerSpec` / `ObservationSpec` |
| `electron/main/package-skills.ts` | 200 | 把能力目录写成 openclaw **托管技能** `<stateDir>/skills/<packageId>/SKILL.md` |
| `electron/main/package-repository.ts` | 459 | 远程包安装（`<userData>/platform-packages/<pkgId>/<version-dir>/` + `current.json`） |
| `electron/shared/types.ts` | — | `PlatformPackageManifest` / `PackagePage` / `PlatformPackageRegistryEntry` / `PlatformPackageInfo` / `PackageRollout` / `RemotePackageEntry` |
| `resources/platform-packages/` | — | 5 个内置包：`1688` `douyin` `ecclaw-observer-demo` `ecclaw-writer-demo` `taobao` |
| `src/App.tsx` | — | 1040-1041 行：包协议说明 UI（对齐 dabi platform-packages 的表述） |

`electron/main/platform-packages.ts:13-27` 的注释与本环 §1 的实测**一致**（manifest 不含 match / matchPriority，二者在注册表）⇒ **ecclaw 既有实现的协议理解是对的**，不需要推翻。

### 3.2 真实缺口（三条，全仓 grep 证实）

| # | 缺口 | 证据 | 影响 |
|---|---|---|---|
| **G1** | **`matchPackages` 全仓无调用点**（只有定义处 `platform-packages.ts:124`） | `grep -rn "matchPackages" electron src resources tools` 仅命中定义行 | ⇒ 「打开某站点自动挂载对应包」**当前不存在**；目标③未实现 |
| **G2** | **`readPackageDoc` 全仓无调用点** | 同上 grep | ⇒ 包内 `.md` 知识文档**读出来没人用**；目标①的「站点知识文档」未闭环 |
| **G3** | **淘宝包声明与落地不一致**：manifest 声明 3 个 page / 3 条 docs 指针，磁盘只有 `docs/tx/taobao/product-detail.md`（`search-results.md`、`shop.md` **缺失**） | `find resources/platform-packages/taobao -type f` | ⇒ 目标②的「含包内站点知识文档」只满足 1/3 |

### 3.3 匹配语义与达笔**不等价**（逐条，已验证）

| 口径 | 达笔（§2） | ecclaw 现状（`platform-packages.ts:124-134`） | 差 |
|---|---|---|---|
| 协议 | http/https | 无协议判断（只传 hostname） | 缺 M1 |
| 归一 | trim/小写/去尾点 | 无（`p === hostname` 直等） | 缺 M2 |
| 通配 | 任意位置 `*` ⇒ 正则 | 仅支持 `*.` 前缀（`hostname.endsWith(p.slice(1))`） | 缺 M3 通用性 |
| apex 与 `*.apex` | 正则要求点号 ⇒ 二者语义不同 | `endsWith('.taobao.com')` ⇒ 同上，**行为等价** | 等价 |
| 优先级 | 高者优先 | `matchPriority` 降序 | 等价 |
| 同级次序 | 按注册表顺序 | **无兜底**（排序稳定性依赖扫描序，非显式规则） | 缺 M5 后半 |
| 未命中 | 返回 null（fail-closed） | 返回空数组（语义等价但未显式） | 弱化 |
| **模式来源** | **仅注册表 `match[]`** | `manifest.match ?? manifest.sites` ⇒ **sites 是「站点种类」不是域名**（`taobao`/`tmall`），拿它当域名匹配是**语义混用** | **语义错**（真缺陷） |

⇒ **ecclaw 的匹配实现需要按 §2 的 M1-M8 重写为纯函数**，且**模式来源只认注册表 `match[]` 与 manifest `match[]`**，`sites` 仅作展示元数据（不得参与匹配）。

### 3.4 「不新增 MCP 工具」已天然成立（已验证）

`resources/mcp/host-server.mjs` 现有 **27** 个工具（`grep -coE "name: *'[a-zA-Z0-9_.-]+'"` = **27**），其中 **5 个已是通用包执行面**：

`ecclaw_list_capabilities` · `ecclaw_run_action` · `ecclaw_run_data_query` · `ecclaw_run_extract` · `ecclaw_run_observe`

⇒ **包动作的执行入口已经存在**，挂载 = 把匹配到的包的能力送进这 5 个工具的可见集合（技能目录 / 能力清单），**不需要第 28 个工具**。环 4 的「工具数恒 27」核验命令即上面这条 grep。
**未验证**：这 5 个工具的参数模式（是否已带 url / packageId 维度）本环未逐字读完 ⇒ 环 2 接线前必须先读 `resources/mcp/host-server.mjs` 对应 schema 与 `electron/main/host-bridge.ts` 的分发逻辑（§1 提到 `host-bridge.ts:105` 处 `loadAllCapabilities()` 的用法）。

---

## §4 同构最小规范 + 与达笔的差异表

### 4.1 ecclaw 侧包协议字段表（最小同构，建议 v1）

**包目录**：`resources/platform-packages/<packageId>/`
```
manifest.json          包描述（下方字段表）
runtime.cjs            运行时入口（导出 manifest + pages[] + 能力表）
docs/<page>.md         站点知识文档正文（**ecclaw 必须自带**）
```

| 字段 | 必填 | 取值 | 与达笔的关系 |
|---|---|---|---|
| `schemaVersion` | 是 | `1` | 照抄 |
| `packageId` | 是 | `^[a-zA-Z0-9_-]+$` | 照抄 |
| `displayName` | 是 | 串 | 照抄 |
| `version` | 是 | 严格 semver | 照抄 |
| `platform` | 否 | 家族名 | 照抄 |
| `sites` | 是 | 站点**种类**（`taobao`/`tmall`…） | 照抄，**仅展示，不参与匹配** |
| `match` | 是 | 主机模式数组（apex / `*.apex` / 精确主机） | **与达笔不同**：达笔放注册表，ecclaw 放 manifest（无在线目录，单文件自洽） |
| `matchPriority` | 否 | 整数，缺省 `0`；建议沿用 10/20/30 三档 | 照抄语义，位置不同 |
| `pages[]` | 是 | `{id, path, type, docs}` 四键齐全 | **照抄**（达笔 308/308 四键齐全） |
| `minClientVersion` | 否 | semver | 照抄 |
| `runtime` | 否 | `"runtime.cjs"` | 照抄 |

**页面对象（运行时内）**：`{id, actions{capability→handler}, automationActions{capability→prepare}}`（双表，缺一即不生效 —— §1.6 的 `resolveStrategyAutomationAction` 口径）。
**能力 id 命名**：`<包命名空间>.<域>.<动作>`（对齐达笔 `taobao.product.exportSkuList` 形态）。

### 4.2 差异表（达笔 → ecclaw）

| 维度 | 达笔 | ecclaw | 处置 |
|---|---|---|---|
| `match` / `matchPriority` 位置 | 注册表 `index.json`（在线、带期 OSS 目录） | **manifest 内** | **简化**：无在线目录即无注册表；`index.json` 兼容读取保留（既有 `platform-packages.ts` 已实现，注册表优先） |
| `sites` 语义 | 站点种类 | 站点种类 | 照抄；**ecclaw 现状把它当域名匹配 ⇒ 修掉** |
| 匹配算法 | 宿主 `main.js` 内联函数 | 新目录**纯函数模块**（可单测） | 语义对齐 M1-M8，实现形态不同（ecclaw 要可测） |
| 页面级 `match` | observation id 数组 / 函数（异构） | **不做**（ecclaw 最小体系只需 URL→包） | 简化 |
| 知识文档 | 不随本地安装落地（0/21 命中） | **包内自带 `docs/`** | **反向简化**：ecclaw 让知识文档成为可离线消费的一等公民 |
| 动作执行 | 宿主策略 + `prepare`/`handler` 双表 | 复用既有 `platform-actions.ts` + 既有 5 个 MCP 工具 | 照抄双表口径，**零新增工具** |
| 通道/版本指针 | `current.json` + `<channel>-<ver>-<uuid>` 目录 | 既有 `platform-packages.ts` 已实现（直布局 + 版本化两种都支持） | 照抄，不动 |
| 分发 | OSS `.xspkg` 签名直链 + 安装队列 + 灰度 | 既有 `package-repository.ts`（远程安装）+ `PackageRollout` 灰度 | 照抄，不在本链范围 |
| 工具契约（`tool-contract.json` / 哈希清单） | 业务包专有 | **不做** | 范围外 |
| SDK 注入 | `globalThis[Symbol.for('com.dabiai.plugins.sdk')]` | **不做**：ecclaw 走既有 MCP + 技能目录 | 简化（ecclaw 铁律：不新增 MCP server / 常驻子进程） |
| 宿主工具面 | — | **恒 27**，本链零新增 | 铁律 |

### 4.3 匹配判定（ecclaw 纯函数，建议签名）

```
resolvePackagesForUrl(url, packages[]) -> { matched: PackageInfo[] }   // 按 M5 排序
matchesHost(hostname, pattern) -> boolean                              // M2/M3/M4
```
纯函数、无 IO、可单测；**失败路径一律 fail-closed（返回空）**。

---

## §5 Y2 / Y3 / Y4 判据草案（**按 §3 前提修正后重写**）

### Y2（环 2 · 协议与匹配最小实现）

| # | 判据 | 量化口径 |
|---|---|---|
| Y2-1 | 站点匹配纯函数存在且与达笔语义等价 | 单测 **≥12 条**用例，逐条对应 M1-M8：非 http 拒绝 / 大小写归一 / 尾点归一 / apex 全等 / `*.apex` 通配 / apex 不被 `*.apex` 命中 / 中间通配 / 多包竞争按优先级 / 同优先级按注册表次序 / 优先级缺省=0 / 未命中 fail-closed / `sites` 不参与匹配 |
| Y2-2 | **宿主 MCP 工具数恒 27** | `grep -coE "name: *'[a-zA-Z0-9_.-]+'" resources/mcp/host-server.mjs` **= 27**（环 2/3/4 各跑一次并登记） |
| Y2-3 | **不新增第二个 MCP server** | `resources/mcp/` 仍只有 `host-server.mjs` 与 `canvas-server.mjs`（后者是已否决方案 A：**不提交、不删、不再评估**） |
| Y2-4 | 不改既有匹配语义之外的既有行为 | `platform-packages.ts` 的 `listPackages()` / `readPackageDoc()` 行为不变（仅 `matchPackages` 的语义修正属本环范围） |
| Y2-5 | 旧断言全 PASS | 门禁四表（guard / capture / ps-decode / wiring）零红 |

### Y3（环 3 · 真实包落地 + 站点匹配驱动挂载）

| # | 判据 | 量化口径 |
|---|---|---|
| Y3-1 | 淘宝包 3 个 page 的 3 篇 docs **全部存在且非空** | 逐条登记：路径 + 字节数 + sha16；缺一条即不成立 |
| Y3-2 | 淘宝包 **≥1 个可执行动作** | 能力 id 形如 `taobao.<域>.<动作>`；**双表登记**（`actions` + `automationActions` 同时有）；建议选纯读取、无副作用者 |
| Y3-3 | **站点匹配驱动挂载（端到端正例）** | 给定淘宝后台 URL ⇒ 匹配判定命中淘宝包 ⇒ 该包动作集合出现在既有 `ecclaw_list_capabilities` 可见集合中（**不新增工具**） |
| Y3-4 | **负例同样是判据** | 给定非淘宝 URL ⇒ 命中集合为空 ⇒ **不挂载任何东西**（fail-closed） |
| Y3-5 | 工具面不变 | Y2-2 复跑 = 27 |

### Y4（环 4 · 验证与收尾）

| # | 判据 | 量化口径 |
|---|---|---|
| Y4-1 | 门禁四表旧断言全 PASS | 逐表 PASS 计数登记 |
| Y4-2 | 全量 L1 不退化 | 套件 112 · 断言总数 **≥3512**（新增断言逐条登记基线与增量理由）· SKIP **=5** · **非额度型红 = 0**（额度型红 `aliyun-maas/qwen3.8-max` 月度额度允许并标注）· 无新增红套件 |
| Y4-3 | 构建 | `pnpm typecheck` RC=0 · `pnpm build` RC=0 |
| Y4-4 | 链尾取样 | inflight-check 全 none · 8897/8898 LISTEN=0 · electron main=0 · 真实夹具进程=0 · 锁 LOCK_FREE |
| Y4-5 | 纪律 | **零 git 写**（无 commit/push/tag/stash/checkout）· **零文件删除** · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` **字节未动** |

---

## §6 淘宝包内容边界 + **写集冲突登记**

### 6.1 淘宝包内容边界（环 3 落地的内容边界）

- **知识文档写什么**：每 page 一篇（`product-detail` / `search-results` / `shop`），内容是**步骤型后台操作知识**：入口路径 → 关键控件 → 导出位置 → 常见坑与不可逆操作提醒。目的是让 agent 读完能**决定调哪个能力 id**，而不是替代动作执行。
  - 文档必须**能离线读出**（ecclaw 自带 `docs/`）⇒ G2 的闭环需要一条消费路径（技能文本引用 / 能力清单携带要点），否则写了也白写。
- **动作粒度**：达笔淘宝包共 22 个能力（detail 13 / search 3 / shop 6）。**ecclaw 最小落地 = ≥1 个**（Y3-2），建议 `taobao.shop.exportProfile` 或 `taobao.product.exportSkuList` 一类**只读、可离线断言**的动作。
- **不新增 MCP 的暴露方式（已验证可行）**：能力目录 ⇒ 既有 `ecclaw_list_capabilities`；执行 ⇒ 既有 `ecclaw_run_action` / `ecclaw_run_data_query` / `ecclaw_run_extract` / `ecclaw_run_observe`；知识 ⇒ 既有 openclaw 托管技能（`package-skills.ts` 把能力目录写进 `SKILL.md`）。

### 6.2 写集冲突（**必须登记，环 2/环 3 须知**）

| 环 | 计划文声明写集 | 实际需要的文件 | 冲突 |
|---|---|---|---|
| 2 | `electron/main/platform-package/**`（新）· `electron/shared/types.ts`（仅加包协议类型）· 既有相关单测/套件（仅加断言）· stage-2 产物 | 匹配语义要改的是**既有** `electron/main/platform-packages.ts`（`matchPackages` 在此文件） | **既有文件不在写集内** |
| 3 | `resources/platform-packages/**`（新）· 环 2 写集追加 · 既有相关 e2e 套件（仅加断言）· stage-3 产物 | 挂载触发要接的是**既有** `electron/main/host-bridge.ts` / `browser-host.ts` / `index.ts` | **既有文件不在写集内** |

⇒ 严格按写集执行 ⇒ Y3-3/Y3-4（挂载驱动）**无法实现**。

**本环给的默认裁决（环 2 可采纳或改判；链上禁提问，但可以写 `blocked` 交人工）**：

- **优先方案（推荐）**：环 2 把「站点匹配 + 挂载判定」做成**新目录里的纯函数**（`electron/main/platform-package/site-match.ts`，与 §2 的 M1-M8 逐条同构）+ 单测；环 3 完成「淘宝包补齐 + 纯函数对真实包的判定断言」；**「把纯函数接进既有挂载点」所需的既有文件改动，列为链外人工项或写集追加申请项** —— 若写集校验判红，环 2 写 `blocked` 交人工，**不得越界改既有文件**。
- **降级方案（写集不可扩时的诚实口径）**：Y3 降级为「淘宝包补齐 + 匹配纯函数对真实包的判定断言（含负例）」，**端到端挂载接线登记为链外未结项**，产物中如实写「未完成」，**不得冒充 Y3-3/Y3-4 成立**。
- 两种方案都**不新增 MCP 工具**（Y2-2/Y3-5 恒成立）。

---

## §7 待环 2 明确的两处口径（本环无法自决，给默认建议）

| # | 待定 | 本环默认建议 |
|---|---|---|
| 1 | 匹配纯函数放**新目录**（`electron/main/platform-package/`）还是**直接改**既有 `platform-packages.ts` | **放新目录**：既有文件不在写集内；新目录内导出纯函数，既有文件**暂不动**（环 2 交付物 = 新目录 + 单测）。接线时若必须改既有文件 ⇒ 走 §6.2 的 blocked 通道 |
| 2 | 匹配模式来源：注册表优先 / manifest 优先 / 两者并集 | **注册表优先 + manifest 兜底，且 `sites` 永不参与匹配**（现状 `manifest.match ?? manifest.sites` 是语义错，须改） |

> 若环 2 认为这两处口径必须由人裁决 ⇒ 按 CLAUDE.md §A.10 写 `blocked` 停下等人口径（链上各环**禁止提问**，但可以停链）。

---

## §8 证据清单（本环一手产出）

**探针脚本**（`C:\Temp\`，零依赖、只读；本环未写入仓内任何产品文件）：
`c55-probe-runtime-api.cjs` · `c55-probe-runtime-shape.cjs` · `c55-probe-protocol.cjs` · `c55-probe-host-match.cjs` · `c55-probe-host-match2.cjs` · `c55-probe-actions-docs.cjs` · `c55-probe-page-contract.cjs`

**探针产物**：`C:\Temp\c55-protocol.json`（21 包 manifest 全量字段普查 + 淘宝 runtime 契约）· `C:\Temp\c55-taobao-runtime-shape.json` · `C:\Temp\c55-taobao-runtime-api.json`

**关键哈希**：淘宝包 runtime.cjs sha256 `c247ff850a9b79137f62179be6523abeed3a70a906d45f82c5d70bf2638d72b3`（918,277 B）· 达笔 index.json 12,511 B / 20 包 · 业务包 manifest.json sha256 `ef884121c33c1dd5afa6f59df6c6b6c30e53615eec89fa26172d3c6e47f716a6` · tool-contract.json sha256 `4ad424430eb472254862217867254dbb703e63077f8ed7e225f0e49bf444a485`（51,396 B · 32 工具）

**仓内只读证据**：`electron/main/platform-packages.ts`（148 行）· `platform-runtime.ts`（210）· `platform-actions.ts`（598）· `package-skills.ts`（200）· `package-repository.ts`（459）· `electron/shared/types.ts` 包协议段 · `resources/platform-packages/`（5 包）· `resources/mcp/host-server.mjs`（27 工具）

**本环纪律自证**：零产品代码改动（写集 = `docs/relay/stage-1-c55-inventory.md` + `C:\Temp\*`）· 零 git 写 · 零文件删除 · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 未触碰。

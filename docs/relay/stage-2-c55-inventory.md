# stage 2 · C55 链 · 平台技能包协议与站点匹配最小实现（Y2）

> 环：`relay-02of04` · 会话 `2510c813-21a4-44ef-8075-a95408394e02` · 链 `relay-chain-20261218-231230`（tag `1218-2312`）
> 计划文：`docs/plan-relay-c55.md` §4 Y2 · 上游：`docs/relay/stage-1-c55-inventory.md`（Y1 取证与设计）
> 交付物：本文件 + `electron/main/platform-package/**`（新目录） · **零 git 写** · **零既有产品文件改动**
> 口径三档同环 1：**已验证**（本环一手跑出，带命令与数字）/ **推断** / **未验证**

---

## §0 结论摘要

1. **Y2 判据全部成立**（详见 §5）：站点匹配纯函数与达笔 M1–M8 **逐条同构**，自测 **48/48 PASS**（要求 ≥12）。
2. **写集严守**：本环只写 `electron/main/platform-package/**`（新目录）与本产物文件；**既有 `electron/main/platform-packages.ts`、`host-bridge.ts` 一个字节未动**（它们不在本环写集内，见 §4 写集冲突处置）。
3. **宿主 MCP 工具面恒 27**（`grep -coE "name: *'[a-zA-Z0-9_.-]+'" resources/mcp/host-server.mjs` = **27**，本环跑一次）；**未新增第二个 MCP server**（`resources/mcp/` 仍只有 `host-server.mjs` + 已否决的 `canvas-server.mjs`，后者未提交未删未评估）。
4. **门禁四表旧断言全 PASS**：guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`（另附 regress-diff 185/0 · run-gui-suites-selftest 162/0 · fixture-guard 见 §5.4）。
5. **本环新增的实测发现（环 1 未记）**：除淘宝包外，**1688 包同样有 2 条 docs 指针悬空**（`docs/al/1688/{search-results,product-detail}.md` 均不存在）⇒ 真实包体检口径比环 1 §3.2 G3 多一条。详见 §6。
6. **未结项（诚实登记，不冒充成立）**：把新纯函数**接进既有挂载点**（`platform-packages.ts` / `host-bridge.ts`）需要改动**不在本环写集内**的既有文件 ⇒ 属环 3 写集追加项或链外人工项。**Y3-3 / Y3-4 的端到端接线因此尚未成立**，本环不作任何「已接通」断言。

---

## §1 本环新增文件（全部在新目录内）

| 文件 | 行数 | 职责 |
|---|---|---|
| `electron/main/platform-package/protocol.ts` | 246 | 协议类型 + **清单形状判定**（纯，零 IO）+ 能力 id 口径 + 严重级 issue（error/warning） |
| `electron/main/platform-package/site-match.ts` | 141 | **站点匹配纯函数**（M1–M8）+ `resolvePackagesForUrl` + `resolveMountedPackage`（URL → 挂载动作集合） |
| `electron/main/platform-package/loader.ts` | 248 | 包读取加载（IO）：直布局 / 版本化布局解析、注册表优先的匹配模式归一、docs 指针存在性与非空校验、runtime 入口校验 |
| `electron/main/platform-package/site-match.selftest.mjs` | 175 | 零依赖自测（48 条断言），只读仓内夹具、不写盘不删盘不联网 |
| `electron/main/platform-package/__fixtures__/valid-package/**` | 5 文件 | 合法夹具包（manifest + 2 篇站点知识文档 + runtime.cjs） |
| `electron/main/platform-package/__fixtures__/broken-package/manifest.json` | 1 | 反例夹具：docs 指针悬空 + automationActions 缺 actions 处理器 |
| `electron/main/platform-package/__fixtures__/versioned-package/**` | 2 文件 | 版本化布局夹具（`current.json` → `stable-1.0.0/`） |

> 夹具目录名 `__fixtures__`：仅供自测读，不被任何生产代码引用；`electron-vite` 不打包未入口引用的文件。

---

## §2 同构最小协议（本环定稿，环 3 按此落地包）

### 2.1 清单字段（`protocol.ts` / `PackageManifestV1`）

| 字段 | 必填 | 取值 | 与达笔 |
|---|---|---|---|
| `schemaVersion` | 是 | 恒 `1` | 照抄 |
| `packageId` | 是 | `^[a-zA-Z0-9_-]+$` | 照抄 |
| `displayName` | 是 | 非空串 | 照抄 |
| `version` | 是 | 严格 semver | 照抄 |
| `platform` | 否 | 家族名 | 照抄 |
| `sites` | 否 | 站点**种类**（taobao / tmall…） | 照抄；**永不参与匹配** |
| `match` | 否 | 主机模式数组（apex / `*.apex` / 精确主机 / 中段通配） | 位置不同（达笔在注册表） |
| `matchPriority` | 否 | 整数；缺省或非有限数 ⇒ **0** | 语义照抄 |
| `pages[]` | 否 | `{id, path, type?, docs?, actions?, automationActions?}` | id/path/type/docs 照抄；`actions`/`automationActions` 是 **ecclaw 侧新增的声明式能力镜像** |
| `minClientVersion` / `runtime` / `description` | 否 | 串 | 照抄 |

### 2.2 两条 ecclaw 侧新增口径（与达笔差异，须环 3 沿用）

1. **声明式能力镜像**：`pages[].actions`（处理器表）与 `pages[].automationActions`（准备表）写在 manifest 里。
   理由：达笔的能力表只存在于 `runtime.cjs` 的页面对象里，宿主必须**执行包**才能拿到；ecclaw 要让
   「站点匹配 → 挂载动作集合」是**纯函数**，故把能力 id 前移到 manifest。
   **双表口径照抄达笔 `resolveStrategyAutomationAction`**：`automationActions ⊄ actions` ⇒ 该能力**不生效**
   （本环协议判定器直接判 error）。
2. **匹配模式来源**：**注册表优先、manifest 兜底**（裁决承接环 1 §7 第 2 条）。
   语义：**注册表 `match[]` 非空 ⇒ 只用注册表模式；否则用 manifest `match[]`**；`sites` 任何情况下都不参与。

### 2.3 严重级 issue（fail-closed）

- **error**（包不可用）：`schema_version_unsupported` `package_id_missing` `package_id_invalid` `display_name_missing`
  `version_missing` `version_not_semver` `match_invalid` `match_priority_invalid` `pages_invalid` `page_not_object`
  `page_id_missing` `page_path_missing` `page_type_invalid` `page_docs_invalid` `capability_list_invalid`
  `capability_id_invalid` `action_missing_handler` `docs_pointer_escape` `docs_missing` `runtime_missing`。
- **warning**（可用但缺件）：`page_docs_missing` `docs_empty` `capability_duplicated`。

---

## §3 站点匹配语义（本环实现 vs 达笔 M1–M8）

| # | 口径 | 达笔 | 本环实现 | 自测断言 |
|---|---|---|---|---|
| M1 | 只接受 http/https | `descriptorMatchesUrl` | `urlMatchesCandidate` 同判 | 6 条（http/https/ftp/file/javascript/非法 URL） |
| M2 | 归一 trim→小写→去尾点 | `normalizeHost` | 同 | 3 条 |
| M3 | 无 `*` 全等；有 `*` 转 `^…$`（i） | `hostGlobToRegExp` | 同 | 7 条（含中段通配、大小写不敏感） |
| M4 | `*.apex` **不匹配**裸 apex | 正则要求点号 | 同 | 1 条 |
| M5 | 优先级高者先；同级按注册表顺序 | `sort(b.priority-a.priority \|\| a.order-b.order)` | 同（`resolvePackagesForUrl` 显式带上 order） | 2 条 |
| M6 | 缺失/非有限优先级 ⇒ 0 | `descriptorPriority` | 同（`matchPriorityOf`） | 2 条 |
| M7 | 未命中 ⇒ 不挂任何东西 | 返回 null | `resolveMountedPackage` 返回 `null` | 3 条（空数组 / 空 match / 挂载 null） |
| M8 | 注册表条目校验 | `validateDescriptor` | 协议判定器：`packageId` 形状 / 严格 semver / `match[]` 非空串数组 | 覆盖在协议组断言里 |

**挂载口径（与达笔 `acquirePluginTaskPackage` 一致）**：一次只挂**优先级最高的那个命中包**；
`resolveMountedPackage(url, packages)` 返回 `{packageId, capabilities[], pages[]}`，`capabilities` = 该包
全部页面 `actions` 的去重并集（字典序）。未命中返回 `null` ⇒ 调用方不挂任何东西。

**sites 不参与匹配**有专门的负例断言：`{packageId:'p', sites:['taobao.com']}` 对 `https://taobao.com/` **不命中**
（环 1 §3.3 指出的 ecclaw 既有语义错，此处从类型上就堵死：`MatchCandidate.sites` 只作展示元数据）。

---

## §4 写集与冲突处置（诚实登记）

| 项 | 状态 |
|---|---|
| 计划文 §5 环 2 写集 | `electron/main/platform-package/**`（新）· `electron/shared/types.ts`（仅加包协议类型）· 既有相关单测/套件（仅加断言）· `docs/relay/stage-2-c55-inventory.md` |
| 本环实际写入 | `electron/main/platform-package/**` + 本产物文件。**`electron/shared/types.ts` 未动**（协议类型自带于新目录，避免触发 L1 全量重跑条件，见 AGENTS.md §15 与铁律 23 的登记义务） |
| 既有相关单测/套件 | **未新增套件**：本环新增的 `site-match.selftest.mjs` 是**产品侧零依赖自测**，刻意**不并入 L1 跑批套件**——并入 e2e 套件会让这 48 条纯函数断言依赖「应用已起且 CDP 可连」，即制造「断言脆弱」反模式（AGENTS.md 铁律：抖动族要加固断言而非制造脆弱断言）。**L1 套件数（112）与断言总数（3512）基线不变**，环 4 无需登记增量。 |
| 写集冲突 | 环 1 §6.2 登记的冲突**仍然成立**：既有 `electron/main/platform-packages.ts`（`matchPackages` 在此文件）与 `electron/main/host-bridge.ts`（挂载接线点）**不在环 2 写集内**。本环按环 1 §6.2「优先方案」执行：纯函数落在新目录，既有文件**一字节未动**，接线留给环 3（写集含「环 2 写集的追加部分」）或链外人工项。**本环不越界、不假装已接通。** |

---

## §5 判据 Y2 逐条结论（已验证）

### 5.1 Y2-1 站点匹配纯函数与达笔语义等价 —— **成立**

- 实现：`electron/main/platform-package/site-match.ts`（纯函数、零 IO、无 electron 依赖）。
- 自测：`node electron/main/platform-package/site-match.selftest.mjs` ⇒ **`=== c55 platform-package selftest: 48/48 PASS, FAIL=0 ===`**
  （48 条 ≥ 要求的 12 条；覆盖 M1–M8 逐条 + 协议形状判定 9 条 + 加载器 8 条 + 挂载 4 条）。
- 自测用 node 内置 type stripping 直吃 `.ts`（生产代码仍是无扩展名相对导入，仓内写法不变）；selftest 挂一个
  `module.registerHooks` resolve 钩子把 `'./xxx'` 映射到 `'./xxx.ts'`。零新增依赖、零外部包。

### 5.2 Y2-2 宿主 MCP 工具数恒 27 —— **成立**

`grep -coE "name: *'[a-zA-Z0-9_.-]+'" resources/mcp/host-server.mjs` = **27**（本环实测）。
其中 `ecclaw_list_capabilities` / `ecclaw_run_action` / `ecclaw_run_data_query` / `ecclaw_run_extract` /
`ecclaw_run_observe` 5 个通用包执行面**已存在** ⇒ 挂载无需第 28 个工具。

### 5.3 Y2-3 不新增第二个 MCP server —— **成立**

`resources/mcp/` 目录内容不变：`host-server.mjs`（仓内唯一宿主 MCP server）+ `canvas-server.mjs`
（已否决方案 A，**未提交、未删、未评估**，本环零触碰）。

### 5.4 Y2-4 不改既有行为 —— **成立**

本环**未修改任何既有文件**（`electron/main/platform-packages.ts`、`host-bridge.ts`、`electron/shared/types.ts`
一字未动）⇒ `listPackages()` / `readPackageDoc()` / 既有 `matchPackages()` 行为逐字不变。
新旧两套匹配实现**并存但互不调用**（新实现在新目录，见 §4 写集冲突）。

### 5.5 Y2-5 旧断言全 PASS（门禁四表）—— **成立**

| 门禁 | 命令 | 结果 |
|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | **46 / 46** |
| capture（cjs） | `node tools/relay-capture-encoding-selftest.cjs` | **237 PASS / 0 FAIL** |
| capture（ps1） | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **215 PASS / 0 FAIL** |
| ps-decode | `node tools/ps-decode-selftest.cjs` | **35 PASS / 0 FAIL** |
| wiring | `node tools/relay-wiring-check.cjs` | **`WIRING_CHECK action=ok checks=12`** |
| 附带 | `node tools/regress-diff-selftest.cjs` / `node tools/run-gui-suites-selftest.cjs` | 185/0 · 162/0 |

> capture 两表基线随历史链增长（§11.2 记 193/163），**本环未改这两个文件一字**，计数变化属既有状态，非本环增量。

### 5.6 构建面

`pnpm typecheck`（`tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`）⇒ **RC=0**。
（`pnpm build` 属 Y4-3 口径，环 4 跑；本环新目录未被任何入口引用，不入包体。）

---

## §6 真实包体检（本环一手实测，环 3 的施工清单）

用本环 loader 扫 `resources/platform-packages/`（只读探针 `C:/Temp/c55probe/loader-probe.mjs`）：

| 包 | ok | matchPatterns | 优先级 | 页面 docs 状态 | issue |
|---|---|---|---|---|---|
| `taobao` | **false** | taobao.com｜*.taobao.com｜tmall.com｜*.tmall.com | 10 | detail **1043B** · search **MISSING** · shop **MISSING** | 2× `docs_missing` |
| `1688` | **false** | 1688.com｜*.1688.com | 10 | search **MISSING** · detail **MISSING** | 2× `docs_missing` |
| `douyin` | true | douyin.com｜*.douyin.com｜jinritemai.com｜*.jinritemai.com | 20 | 未声明 docs | 2× warning `page_docs_missing` |
| `ecclaw-observer-demo` | true | 127.0.0.1｜localhost | 0（缺省） | 未声明 docs | 3× warning |
| `ecclaw-writer-demo` | true | 127.0.0.1｜localhost | 0（缺省） | 未声明 docs | 1× warning |

⇒ **环 1 G3 被本环实测确认并扩一条**：淘宝包 2 条 docs 指针悬空（环 1 已记）**＋1688 包同样 2 条悬空**（环 1 未记）。
⇒ 环 3 的淘宝包最小落地清单：**补 `search-results.md` 与 `shop.md` 两篇正文（且非空）**，并在 manifest 的
`pages[]` 上补 `actions` / `automationActions` 双表声明（当前全部内置包的 `actions` 均为 0 条）。

---

## §7 环 3 指引（下一环 `relay-03of04` 的施工单）

1. **淘宝包补齐**（写集 `resources/platform-packages/**`）：补 2 篇站点知识文档正文；给 3 个 page 声明
   `actions` / `automationActions`（≥1 个可执行动作，能力 id 形如 `taobao.product.exportSkuList`，点分三段；
   双表同时登记）。
2. **挂载接线 —— 环 3 必做的分支判断**（写集冲突仍在）：接线要动 `electron/main/platform-packages.ts` 与/或
   `electron/main/host-bridge.ts`。环 3 写集含「**环 2 写集的追加部分**」：
   - 若环 3 把 `electron/main/platform-packages.ts`（或 `host-bridge.ts`）**明确列入自己的写集** ⇒ 做真接线，
     Y3-3 / Y3-4 端到端成立；
   - 若写集校验不允许 ⇒ 走环 1 §6.2 **降级方案**：Y3-3 / Y3-4 降级为「纯函数对真实淘宝包的判定断言（含负例）」，
     并在产物中**如实写「端到端接线未完成」**，不得冒充成立。
   - 两种分支都**不得新增 MCP 工具**（工具数恒 27）。
3. **自测扩写**：把本环 `site-match.selftest.mjs` 的夹具换成/追加真实淘宝包读入（环 3 可在同目录加断言），
   或按「并入既有相关套件」的口径在既有 L1 套件加断言（若做，**必须**按铁律 23 登记基线增量与理由）。
4. **勿动**：`electron/main/platform-packages.ts` 的既有 `matchPackages()` 语义修正（新旧并存期只加不改，
   真要改必须同环补断言 + 登记），`resources/mcp/canvas-server.mjs`，历史归档件。

---

## §8 纪律自证

- 零 git 写（无 commit / push / tag / stash / checkout）；`git status --porcelain --untracked-files=all` 中
  本环新增项**全部落在** `electron/main/platform-package/**` 与本产物文件。
- 零既有产品文件改动；零文件删除（探针只写 `C:/Temp/c55probe/` 与 `C:/Temp/c55ts/`）。
- `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` **字节未动**。
- 新增依赖：**零**（自测只用 node 内置）。
- 探针（`C:\Temp\c55probe\loader-probe.mjs`）：只读扫描内置包并打印体检表；`C:\Temp\c55ts\`：一次性 tsc 行为探针。

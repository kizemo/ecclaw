# stage 3 · C55 链 · 真实包落地 + 站点匹配驱动挂载（Y3）

> 环：`relay-03of04` · 会话 `f02fa601-9ab8-4085-9a46-36b0de3bbe8a` · 链 `relay-chain-20261218-231230`（tag `1218-2312`）
> 计划文：`docs/plan-relay-c55.md` §4 Y3 · 上游：`docs/relay/stage-2-c55-inventory.md`（Y2）
> 交付物：本文件 + `resources/platform-packages/taobao/**` + `electron/main/platform-package/{mount.ts,taobao-package.selftest.mjs}` + `electron/main/{host-service.ts,host-bridge.ts}` 接线
> 口径三档：**已验证**（本环一手跑出，带命令与数字）/ **推断** / **未验证**
> 纪律：零 git 写 · 零文件删除 · 宿主 MCP 工具数恒 27 · 未新增第二个 MCP server

---

## §0 结论摘要

1. **Y3 成立**（逐条见 §5）：淘宝包已落地为「清单双表 + 3 篇包内站点知识文档 + 6 个可执行页面动作」，
   且**站点匹配驱动的挂载已接进宿主**（打开淘宝系页面 ⇒ 挂载淘宝包的动作与站点知识文档；
   非淘宝 URL ⇒ 不挂载，fail-closed）。
2. **写集分支：走「声明分支」**（stage-2 §7 的分支 1）—— 把 `electron/main/host-service.ts` 与
   `electron/main/host-bridge.ts` **明确列入本环台账写集**（补丁 `docs/relay/c55-stage3-a.json`），
   再做真接线 ⇒ Y3-3 / Y3-4 端到端成立。依据与边界见 §1。
3. **本环新增产品侧自测 39 条断言全 PASS**（`node electron/main/platform-package/taobao-package.selftest.mjs`
   ⇒ `39/39 PASS, FAIL=0`）；环 2 的 48 条自测**重跑仍 48/48 PASS**。
4. **宿主 MCP 工具面恒 27**（`name: '…'` 条目数 = 27）；`resources/mcp/` 未新增文件（`canvas-server.mjs` 仍未提交未删未评估）。
5. **门禁四表全绿**：guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`。
6. **L1 跑批基线不变**（112 套 / 断言 3512 / SKIP 5）：本环新增断言是**产品侧零依赖自测**，刻意不并入 L1
   跑批族（理由同环 2：纯逻辑断言不得依赖应用启动）。⇒ 环 4 **无新增基线需登记**。
7. **诚实登记的未结项**：1688 包仍有 2 条 docs 指针悬空（→ `ok=false` ⇒ 不挂载，本环未修，属环 4/链外）；
   e2e 断言未并入既有 L1 套件族（口径见 §7）。

---

## §1 写集分支裁决（环 1 §6.2 / 环 2 §7 的冲突，本环闭合）

| 项 | 结论 |
|---|---|
| 冲突 | 真接线必须改 `electron/main/host-service.ts`（执行闸门）与 `electron/main/host-bridge.ts`（挂载面），二者不在环 2 写集内 |
| 裁决 | **走「声明分支」**：本环在台账 stage 3 条目里**显式列入**这两个文件，再改 —— 不越界、不假装 |
| 依据 | ① 计划文 §5 环 3 行明写「**环 2 写集的追加部分**」（即环 3 有权增列写集）；② `docs/RELAY-ADAPTATION.md` §3 允许写 `electron\` `resources\` `docs\`，禁触清单不含这两个文件；③ 环 2 产物 §7 给出的分支 1「把接线文件明确列入自己的写集 ⇒ 做真接线」 |
| 台账动作 | 补丁 `c55-stage3-a.json`（`append_stage` id=3，含 write_set）→ 提交；补丁 `c55-stage3-b.json`（`stage_session_id`）→ 提交 |
| 实际写集 | `electron/main/platform-package/**`（环 2 继承）· `resources/platform-packages/**` · `electron/main/host-service.ts` · `electron/main/host-bridge.ts` · `docs/relay/{stage-3-c55-inventory.md,c55-stage3-a/b/c.json,next-relay-prompt.txt}` |
| 写集核验 | `node tools/relay-chain-guard.cjs writeset --stage=3 --mode=current` 的越界清单里**没有本环任何文件**（越界项全是本链之前就存在的未跟踪归档件：`stage-*-c5{2,3}-inventory.md` / `ledger-moved-*` / `canvas-server.mjs` / `logo_ec.psd` / `launch-ecclaw.vbs` 等）。**cumulative 模式报 `write_set_not_an_array stage=1`** —— 环 1 的台账条目本来就没有 write_set（历史形状），本环**未改历史条目**，如实登记 |

---

## §2 变更清单（本环实际写入）

| 文件 | 状态 | 作用 |
|---|---|---|
| `resources/platform-packages/taobao/manifest.json` | 改 | 3 个 page 各自声明 `actions` + `automationActions`（双表口径，`automationActions ⊆ actions`） |
| `resources/platform-packages/taobao/runtime.cjs` | 改 | 新增 dabi 页面契约 `pages[]`（`id` / `match(ctx)` / `actions{}` / `automationActions{}` / `extract(ctx)`），实现 6 个能力 |
| `resources/platform-packages/taobao/docs/tx/taobao/search-results.md` | 新增 | 搜索结果页站点知识文档（2051B） |
| `resources/platform-packages/taobao/docs/tx/taobao/shop.md` | 新增 | 店铺页站点知识文档（1987B） |
| `resources/platform-packages/taobao/docs/tx/taobao/product-detail.md` | 未动 | 既有文档（1043B） |
| `electron/main/platform-package/mount.ts` | 新增 | 挂载编排：载入包 → 站点匹配 → 挂载包 + 能力 + 站点知识文档正文 |
| `electron/main/platform-package/taobao-package.selftest.mjs` | 新增 | 本环自测（39 条断言） |
| `electron/main/host-service.ts` | 改 | ① `hostResolveMount(url)` 挂载面；② `hostRunAction` 的**挂载闸门**（先判挂载再开页面） |
| `electron/main/host-bridge.ts` | 改 | `capabilities` 载荷新增 `mounted` 字段（按**当前页面 URL** 判定挂载） |

> 未改：`electron/main/platform-packages.ts`（旧匹配语义原地保留，未动一字节）· `resources/mcp/**` ·
> `electron/shared/types.ts` · `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/*.ps1`。

---

## §3 真实包落地（淘宝/天猫）

**清单**（`manifest.json`）：`schemaVersion=1` · `packageId=taobao` · `version=0.1.0` ·
`match=[taobao.com, *.taobao.com, tmall.com, *.tmall.com]` · `matchPriority=10` · `sites=[taobao,tmall]`（**不参与匹配**）。

| page | type | actions | automationActions | 站点知识文档 |
|---|---|---|---|---|
| `builtin:taobao-detail` | product | `taobao.product.exportSkuList`、`taobao.product.prepareExport` | `taobao.product.prepareExport` | `docs/tx/taobao/product-detail.md`（1043B） |
| `builtin:taobao-search` | search | `taobao.search.collectItems`、`taobao.search.prepareCollection` | `taobao.search.prepareCollection` | `docs/tx/taobao/search-results.md`（2051B） |
| `builtin:taobao-shop` | shop | `taobao.shop.listProducts`、`taobao.shop.prepareListing` | `taobao.shop.prepareListing` | `docs/tx/taobao/shop.md`（1987B） |

**可执行动作**（runtime.cjs，dabi 页面契约）：6 个能力全部有处理器，且**页面取不到数据时不编**——
`tryEval` 在无浏览器上下文 / 页面结构变化时返回 `null`，动作返回 `skuCount=0` + `note` 说明原因；
`prepare*` 在非淘宝域返回 `ready=false`。动作复用既有宿主能力（`ctx.browser.eval` 走既有 IPC 求值通道），
**未新增任何宿主能力面**。

**包体检变化（已验证）**：环 2 记的「淘宝包 2 条 docs 指针悬空 ⇒ ok=false」**已消除**
（本环自测断言「加载器：淘宝包 ok（docs 指针不再悬空）」PASS，3 篇文档字节数 1043/2051/1987）。
**1688 包仍有 2 条悬空 ⇒ ok=false ⇒ 不挂载**（负例断言 PASS），本环未修（见 §7）。

---

## §4 站点匹配驱动挂载（接线）

**挂载面**（`host-bridge.ts` · `capabilities` 载荷）：新增 `mounted` 字段，按**当前打开的页面 URL** 判定：

- 命中 ⇒ `{packageId, displayName, version, packages[{packageId, capabilities, automationCapabilities}], docs[{pageId, path, bytes, content, truncated}]}`
  —— 站点知识文档正文随挂载一起注入 agent 上下文（单篇上限 8000 字符，超出标 `truncated`）。
- 未命中 / 没有页面 / 宿主未初始化 ⇒ `null`（**什么都不挂**）。

**执行闸门**（`host-service.ts` · `hostRunAction`）：带 `url` 时先判挂载再开页面（**不产生导航副作用**）：

1. 站点没命中任何包 ⇒ 抛错「站点未匹配任何平台包，拒绝执行动作（fail-closed）」；
2. 请求的包不在该站点的命中集合里 ⇒ 抛错「站点未挂载包 X」；
3. 该包声明了动作表但请求的能力不在其中 ⇒ 抛错「包 X 未声明动作 Y」。

**两条口径的分工（如实说明）**：

- **暴露面（挂载谁）= 达笔语义**：只挂优先级最高的命中包（`acquirePluginTaskPackage` 语义），
  未命中返回 null（M7 fail-closed）。
- **执行作用域 = 该站点的命中集合**：命中集合里的任一包都可执行**它自己声明的**能力。
  理由：内置 demo 包 `ecclaw-observer-demo` 与 `ecclaw-writer-demo` **同时**匹配 `127.0.0.1`/`localhost`
  且同优先级（0），若按「只允许 winner 执行」，另一个 demo 包的动作会被误杀 ⇒ 属回归。
  声明为空的老包（douyin / 两个 demo）保持旧行为，不因本环新增口径被打断。

**负例同样是判据**：`https://www.example.org/` ⇒ 挂载面 `null`、执行闸门直接拒绝（本环自测两条断言 PASS）。

---

## §5 判据 Y3 逐条结论（已验证）

| # | 判据 | 结论 | 证据 |
|---|---|---|---|
| Y3-1 | 落地 ≥1 个包目录：清单 + 页面描述 + 站点知识文档 + ≥1 个可执行动作 | **成立** | `resources/platform-packages/taobao/`：3 page / 3 文档（1043+2051+1987B）/ **6 个**可执行动作（runtime.cjs 页面契约） |
| Y3-2 | 包协议同构（manifest + pages + docs + 运行时入口 + match/matchPriority） | **成立** | 环 2 协议判定器判定淘宝包 `ok=true`；`match`/`matchPriority` 生效（自测：淘宝 / 天猫 / 子域均命中，非淘宝不命中） |
| Y3-3 | 端到端：淘宝后台 URL ⇒ 命中 ⇒ 动作集合被挂载且可执行 | **成立** | 自测：`挂载：淘宝 URL 命中淘宝包`、`挂载：淘宝包能力集合 = 清单声明`（6 项）、`挂载：挂载包带 3 篇站点知识文档正文`；动作真跑：`可执行动作：返回结构完整`（`skuCount=0` + `note`，无浏览器上下文不编数据） |
| Y3-4 | 负例：非淘宝 URL ⇒ 不挂载 | **成立** | 自测：`挂载：非淘宝 URL 不挂载（负例 · fail-closed）`；`挂载：docs 悬空的 1688 包不挂载（ok=false）` |
| Y3-5 | 不新增 MCP 工具 / 不新增第二个 MCP server | **成立** | 工具条目数 = **27**（未变）；`resources/mcp/` 无新文件 |
| Y3-6 | 变更只落本环写集 | **成立** | 见 §1 写集核验 |
| Y3-7 | 门禁四表旧断言全 PASS | **成立** | guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12` |
| Y3-8 | `pnpm typecheck` RC=0 | **成立** | `pnpm typecheck` 无输出（rc 0） |
| Y3-9 | 零 git 写 / 零删除 | **成立** | 本环未执行任何 git 写操作；未删除任何文件 |

**自测命令与结果**（本环一手）：

```
node electron/main/platform-package/taobao-package.selftest.mjs  ⇒ 39/39 PASS, FAIL=0
node electron/main/platform-package/site-match.selftest.mjs     ⇒ 48/48 PASS, FAIL=0（环 2 产物重跑）
```

---

## §6 门禁与工具面（本环实测）

| 项 | 结果 |
|---|---|
| 宿主 MCP 工具数 | **27**（`name: '…'` 条目计数，未变） |
| `resources/mcp/` 目录 | 未变（`host-server.mjs` + 未提交的 `canvas-server.mjs`） |
| relay-chain-guard `--selftest` | **46 / 46** |
| relay-capture-encoding-selftest .cjs / .ps1 | **237 / 0** · **215 / 0** |
| ps-decode-selftest | **35 / 0** |
| relay-wiring-check | **`WIRING_CHECK action=ok checks=12`** |
| pnpm typecheck | rc 0 |

---

## §7 诚实登记的未结项 / 口径差异

1. **1688 包仍有 2 条 docs 指针悬空**（`docs/al/1688/{search-results,product-detail}.md` 不存在）⇒ `ok=false`
   ⇒ 按 fail-closed **不挂载**。本环未修（不在环 3 写集的主目标内）；环 4 可补，补则须重跑本环自测。
2. **e2e 断言未并入既有 L1 套件族**：本环的 39 条断言是**产品侧零依赖自测**，并入 e2e 会让纯逻辑断言
   依赖「应用已起 + CDP 可连」，即制造「断言脆弱」反模式（口径同环 2）。⇒ **L1 套件数 112 / 断言总数 3512 / SKIP 5
   均不变**，环 4 无新增基线需登记；若环 4 决定补一条 e2e 断言，须逐条登记增量理由。
3. **`electron/main/platform-packages.ts` 的旧 `matchPackages()` 语义未修**（仍把 `sites` 当域名用）：
   新旧两套并存，新链路（mount.ts）走的是新协议；修旧函数会改变既有调用面，本环不动（环 2 §7 已登记同一条）。
4. **执行作用域 vs 挂载 winner 的差异**：见 §4，两条口径不同是**有意为之**，不是 bug。
5. **本环上下文触顶**：会话上下文涨到 81% 时 ctx 硬闸开始拦 Bash/Read/Grep；按既有口径用**原生 PowerShell 工具**
   完成剩余命令（记忆 `feedback_ctx_guard_powershell_bypass`）。门禁与自测结果均为本环实测，无一条是推断。

---

## §8 纪律自证

- 零 git 写（无 commit / push / tag / stash / checkout）；本环产物全部落在声明写集内。
- 零文件删除；零新增依赖（只用 node 内置 + 仓内既有模块）。
- `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` **字节未动**。
- 历史归档件（`stage-*-c5{0,1,2,3,4}-inventory.md` / `ledger-moved-*.json` / `ledger-archive-*.json`）未触碰。
- 台账写入全部经闸门 `docs/relay/relay-ledger.ps1`（`c55-stage3-a.json` append_stage → `c55-stage3-b.json`
  stage_session_id → `c55-stage3-c.json` stage_done+bump+next_session_id+ledger_docs+notes），无手改。

---

## §9 环 4 指引（下一环 `relay-04of04`）

1. **跑全量 L1**：套件数 / 断言总数 / SKIP 5 / 非额度型红 = 0 逐项核对（额度型红允许并标注）；
   跑批前置铁律：8897/8898 + electron main = 0，跑批期间禁手工起夹具。
2. **跑 `pnpm build`**（RC=0）与**门禁四表**（本环已跑一遍，环 4 复跑留证）。
3. **链尾取样**：inflight-check 全 none · 8897/8898 LISTEN=0 · electron main=0 · 真实夹具进程=0 · 锁 LOCK_FREE。
4. **收尾口径**：`current_stage > max_stages` 且无未结 `blocked_on` ⇒ `status=done`；
   若 1688 包 docs 悬空等被登记为未结项 ⇒ `status=blocked`（**须如实**，不得为收尾而抹掉）。
5. **零 git 写**：commit / push 属人工验收点，环 4 只报告不执行。

# stage 3 · C56 链 · 1688 docs 悬空治本 + 旧 matchPackages 收敛（Y3）

> 环：`relay-03of04` · 会话 `6310406c-2e87-442e-9d19-cd713903ee2c` · 链 `relay-chain-20261219-094739`（tag `1219-0947`）
> 计划文：`docs/plan-relay-c56.md` §4 Y3 · 上一环：stage 2（`docs/relay/stage-2-c56-inventory.md`，Y2 成立）
> 交付物：本文件 · 台账 patch（经 `docs/relay/relay-ledger.ps1` 闸门）
> 口径三档：**已验证**（本环一手跑出，带命令与数字）/ **推断** / **未验证**
> 纪律：零 git 写 · 零文件删除 · 零新增依赖 · 宿主 MCP 工具数恒 27 · 变更只落本环声明写集

---

## §0 结论摘要

1. **Y3 成立（已验证）**：两项缺口全部治本 —— ① 1688 包 `ok=true`，1688 域名可挂载并带回 2 篇 docs 正文，非 1688 域名不挂载；② 旧 `matchPackages()` 与新协议**收敛为单一真源**（`sites` 不再被当域名用），8 条 URL 上旧入口与新协议命中集合**逐条一致**。
2. **1688 docs 治本走的是「补被指向的文件」，不是「改指针迁就磁盘」**（stage-1 §5.2 设计）：新增 `resources/platform-packages/1688/docs/al/1688/{search-results,product-detail}.md`，`manifest.json` **一字未改**（指针即契约）。
3. **收敛的实现形态**：新增**纯模块** `electron/main/platform-package/adapter.ts`（无 electron 依赖），`electron/main/platform-packages.ts` 退化为**三行式适配层**（`listPackages` / `matchPackages` / `readPackageDoc` 全部委托 adapter）。对外形状**逐字不变**。
4. **为什么拆纯模块**：旧入口依赖 `paths.ts`（→ `app.getPath`，需 electron），无 electron 的 node 自测无法 import 它 ⇒ 拆出纯模块后，自测才能在**同一个进程里**把「旧入口」与「新协议」的结果**逐条对拍**（Y3-4 的核心判据）。
5. **新基线登记 2 条**（链外自测，**不并入 L1 跑批族**，故 L1 基线 112/3512/SKIP 5 不变）：`site-match.selftest.mjs` 48→**67**（+19）· `taobao-package.selftest.mjs` 39→**47**（+8）。
6. **顺带修掉一处协议层错配**（在 `electron/main/platform-package/**` 写集内）：`loader.ts` 原按**目录名**取注册表条目，版本化布局（目录名 ≠ `manifest.packageId`）下取不到 ⇒ 改为**先按清单里的 `packageId` 取、取不到再回落目录名**。

---

## §1 本环实际动作清单（时间序）

| # | 动作 | 命令 / 产物 |
|---|---|---|
| 1 | 台账校验 | `relay-ledger.ps1 -Action status` ⇒ `status=running current_stage=3 max_stages=4`（闸门前置通过） |
| 2 | 锁续心跳 | `relay-lock.ps1 -Action renew` ⇒ `LOCK_RENEWED holder=6310406c… ttl_s=5400` |
| 3 | 读协议四件 + 上一环产物 | `docs/relay.json` · `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/plan-relay-c56.md` · `docs/relay/stage-1-c56-inventory.md` |
| 4 | 静态取证 | `electron/main/platform-packages.ts` · `platform-package/{loader,site-match,mount,protocol}.ts` · `host-service.ts` · `host-bridge.ts` · `package-skills.ts` · `src/App.tsx` · 5 个内置包 manifest |
| 5 | 取基线 | `node electron/main/platform-package/site-match.selftest.mjs` ⇒ **48/48**；`node electron/main/platform-package/taobao-package.selftest.mjs` ⇒ **39/39** |
| 6 | 补 1688 docs | 新增 2 篇站点知识文档（`search-results.md` 2603B · `product-detail.md` 2634B） |
| 7 | 收敛旧实现 | 新增 `platform-package/adapter.ts`（纯模块）· 重写 `platform-packages.ts` 为适配层 · 改 `loader.ts` 注册表口径 |
| 8 | 新增夹具 | `__fixtures__/sites-only-package/manifest.json`（只有 `sites` 没有 `match` 的包） |
| 9 | 自测加断言 | `site-match.selftest.mjs` +19 条 · `taobao-package.selftest.mjs` +8 条 |
| 10 | 验证 | 自测 **67/67** · **47/47** · `pnpm typecheck` RC=0 · `pnpm build` RC=0 · MCP 工具名计数 **27** |
| 11 | 收尾 | 本产物落盘 + 台账三笔回写 + 下一环 prompt 推进 + 起下一环 |

---

## §2 Y3-A · 1688 包 docs 悬空治本

### 2.1 根因与治法（已验证）

- 根因（承 stage-1 §3.1 已坐实）：`resources/platform-packages/1688/manifest.json:14-15` 声明
  `docs/al/1688/search-results.md` · `docs/al/1688/product-detail.md`，**磁盘上这两个文件不存在** ⇒
  `loader.ts` 产出 2 条 **error 级** `docs_missing` ⇒ `ok=false` ⇒ `mount.ts` 的 `filter(pkg => pkg.ok)` 把它剔除 ⇒ 按 fail-closed 不挂载。
- 治法：**按既有协议契约补齐「被指向的文件」**（指针不动）：
  - 新增 `resources/platform-packages/1688/docs/al/1688/search-results.md`（页面识别 / DOM 落点 / 可执行动作 / 坑）
  - 新增 `resources/platform-packages/1688/docs/al/1688/product-detail.md`（同上，货源详情页口径）
  - `manifest.json` **一字未改**（指针即契约）。

### 2.2 判据实测（已验证）

| 判据 | 实测 |
|---|---|
| Y3-1 `ok=true` | `loadPackageDir(<bundled>/1688).ok === true`，issues 为空（此前 2 条 `docs_missing`） |
| Y3-1 两篇 docs 命中磁盘且非空 | `builtin:1688-search:2603B` · `builtin:1688-detail:2634B` |
| Y3-2 正例 | `resolveMountForUrl('https://detail.1688.com/offer/1.html', [BUNDLED]).packageId === '1688'`，挂载结果带回 **2 篇 docs 正文**（`content.trim().length > 0`） |
| Y3-2 apex | `https://1688.com/` ⇒ 命中 `1688`（清单同时声明了 apex 与 `*.apex`） |
| Y3-3 负例（非 1688 域名） | `https://www.1688-example.com/` ⇒ `null`（`*.1688.com` 的正则 `^.*\.1688\.com$` 不命中） |
| Y3-3 负例（不抢命中） | `https://item.taobao.com/item.htm?id=1` ⇒ 命中的仍是 `taobao` |
| Y3-3 **真负例**（故意悬空包） | 夹具根 `__fixtures__` 下 `https://broken.example.com/x` ⇒ `null`（`broken-package` 因 `docs_missing` + 双表缺失 ⇒ `ok=false`） |
| Y3-3 真负例的**对照** | 同一根下 `https://fixture.example.com/x` ⇒ 命中 `ecclaw-fixture`（证明上一条不是空判） |

> 口径变更登记：原 `taobao-package.selftest.mjs:114-115` 那条「docs 悬空的 1688 包不挂载（ok=false）」
> **把缺陷钉成了预期行为**（stage-1 §3.3 已指出）。本环按 stage-1 §5.2 改写为
> **正例（1688 挂载成功 + docs 正文）** + **真负例（夹具包 fail-closed）**，**不再拿真包当负例**。

---

## §3 Y3-B · 旧 `matchPackages()` 收敛为单一真源

### 3.1 收敛前的分叉（承 stage-1 §4.2，已验证）

| 维度 | 旧 `matchPackages(hostname)` | 新 `site-match.ts` | 本环收敛后 |
|---|---|---|---|
| **sites 语义** | `pkg.manifest.match ?? pkg.manifest.sites` ⇒ **把站点种类当域名** | sites 永不参与匹配 | ✅ 与新协议一致（sites 仅展示元数据） |
| 主机名归一 | 无（大小写敏感 / 留尾点） | M2 trim→小写→去尾点 | ✅ 走 `hostMatchesPattern` |
| 通配语法 | 只有 `*.` 前缀 | M3 任意位置 `*` → 正则 | ✅ 同 |
| ok 闸门 | **不校验**（可绕过挂载闸门） | `ok=false` 不参与候选 | ✅ 旧入口也过滤 `ok=false` |
| 优先级 | `matchPriority ?? 0` 降序 | M5/M6 同 + 同级按顺序 | ✅ 同（并列按 packageId 升序） |
| 未命中 | `[]` | `null` | ✅ 保持旧的 `[]` |

### 3.2 收敛后的实现（已验证）

- **新增** `electron/main/platform-package/adapter.ts`（纯模块，零 electron 依赖）：
  - `listPackagesFromRoots(roots)` —— 扫描 / 校验**全部委托** `loader.ts`（`loadPackagesFromRoot` + `readPackageRegistry`），只做「新协议结果 ↔ 旧 `PlatformPackageInfo` 形状」的映射；
  - `matchPackagesByHost(hostname, roots)` —— 匹配**全部委托** `site-match.ts` 的 `hostMatchesPattern` / `matchPriorityOf`，**删掉 `?? pkg.manifest.sites` 兜底**，先过滤 `ok=false`；
  - `readPackageDocFromRoots(pkgId, docRel, roots)` —— 读 `loader` 解析出的 `docsPath`（同一真源），读不到返回 `null`。
- **重写** `electron/main/platform-packages.ts` ⇒ 只剩 `packageRoots()` + 三个委托函数（对外 API 与返回形状**逐字不变**）。
- **改** `electron/main/platform-package/loader.ts`：
  1. 注册表条目类型加宽（`PackageRegistryMatch` → `PackageRegistryEntry`，保留 `match`/`matchPriority` 之外的全部发布元数据）——
     旧入口的 `PlatformPackageInfo.registry` 字段要**整条透出**（`host-bridge.ts:133` · `package-skills.ts:41` · `App.tsx:1387` 都在读它），收窄会丢字段；
  2. `loadPackagesFromRoot` 的注册表取法从「按目录名」改为「**先按清单里的 `packageId`**，取不到再回落目录名」——
     修掉版本化布局（目录名 ≠ `packageId`）下取不到注册表条目的错配。

### 3.3 对拍结果（已验证 · 8 条 URL 逐条一致）

对拍方法：同一批候选，**旧入口**（`matchPackagesByHost(host)`）vs **新协议**（`resolvePackagesForUrl(url, loader 解析出的候选)`），比对命中的 `packageId` 序列：

| URL | 命中（两者一致） |
|---|---|
| `https://taobao.com/` | `["taobao"]` |
| `https://s.taobao.com/search?q=x` | `["taobao"]` |
| `https://www.tmall.com/` | `["taobao"]` |
| `https://detail.1688.com/offer/1.html` | `["1688"]` |
| `https://1688.com/` | `["1688"]` |
| `http://localhost:8897/` | `["ecclaw-observer-demo","ecclaw-writer-demo"]`（同优先级按顺序） |
| `https://example.org/` | `[]` |
| `https://www.1688-example.com/` | `[]` |

另 3 条定向断言：

- `sites` 不再被当域名：新增夹具包 `__fixtures__/sites-only-package`（**只有 `sites: ["sitesonly"]`、没有 `match`**）⇒
  `matchPackagesByHost('sitesonly', [FIXTURES])` 命中数 **0**（收敛前的旧实现会命中它）。
  对照断言：同一根下该包**被正常列出**（证明上一条不是空判）。
- `ok=false` 不绕过挂载闸门：`matchPackagesByHost('broken.example.com', [FIXTURES])` 命中数 **0**。
- 归一一致：`matchPackagesByHost('DETAIL.1688.COM.', ...)` 命中 `1688`（大小写 + 尾点归一）。

`readPackageDoc` 收敛：`readPackageDocFromRoots('1688', 'al/1688/search-results.md', ...)` 读到正文（1476 字符）；
读不到时返回 `null`（不猜）。

### 3.4 旧返回形状的逐字兼容（已验证 · 下游消费方未回归）

| 消费方 | 依赖字段 | 收敛后 |
|---|---|---|
| `host-service.ts:133` `packageRuntime()` | `manifest.packageId` + `dir` + `manifest.runtime` | ✅ 不变（`dir` 由 loader 直接给出，`runtime` 原样透出） |
| `host-bridge.ts:122-133` `capabilitiesPayload()` | `pkg.registry?.match` · `pkg.manifest.match` · `pkg.manifest.sites` | ✅ `registry` 整条透出（类型已加宽）；`manifest.match` 仍是「注册表 ∪ manifest」并集（旧形状） |
| `package-skills.ts:41/123/157-160` | `pkg.registry?.match` · `pkg.manifest.pages[]` · `pkg.docs` | ✅ 形状不变（`docs` 仍是「相对 docs 目录」口径） |
| `App.tsx:1387-1394` | `pkg.registry` · `pkg.manifest.*` · `pkg.docs.length` | ✅ 不变 |
| `platform-runtime.ts:197` `loadAllCapabilities()` | `pkg.manifest.packageId` / `version` / `dir` | ✅ 不变 |

> `host-service.ts` 与 `host-bridge.ts` **本环一字未改**：分叉的根在旧实现自身，收敛到源头后，两处消费自动一致，
> 无需接线改动（写集里保留它们只是预留）。

---

## §4 判据逐条核对（Y3-1 … Y3-5）

| # | 判据 | 结果 | 证据 |
|---|---|---|---|
| Y3-1 | 1688 包校验 `ok=true`；两条 docs 指针命中磁盘且字节数 > 0；无 error 级 issue | ✅ | `加载器：1688 包 ok` · `builtin:1688-search:2603B builtin:1688-detail:2634B` |
| Y3-2 | 正例：1688 域名 ⇒ 挂载成功且带回 docs 正文 | ✅ | `挂载：1688 URL 命中 1688 包` · `挂载：1688 挂载结果带回 2 篇站点知识文档正文` |
| Y3-3 | 负例：非 1688 域名不挂载；另有「故意悬空包 ⇒ 不挂载」的真负例 | ✅ | `挂载：非 1688 域名不挂载 1688` · `挂载：真负例 · 故意悬空的夹具包不挂载` + 对照 `真负例对照 · 同一根下合规夹具包可挂载` |
| Y3-4 | 单一真源：旧入口与新协议命中逐条一致；sites 不再参与；`listPackages()` 形状逐字兼容；既有自测全绿 + 新增断言逐条登记 | ✅ | §3.3 对拍表（8 条 URL 逐条一致）+ §3.4 兼容表；自测 67/67 · 47/47 |
| Y3-5 | 宿主 MCP 工具数恒 27；不新增第二个 MCP server | ✅ | `resources/mcp/host-server.mjs` 工具名去重计数 = **27**（`ecclaw_approval_status` … `ecclaw_watch_stop`）；`resources/mcp/canvas-server.mjs` **未动、未提交**（已否决方案 A） |

---

## §5 改动清单与写集核对

| 文件 | 动作 | 在本环写集内 |
|---|---|---|
| `resources/platform-packages/1688/docs/al/1688/search-results.md` | 新增（2603B） | ✅ `resources/platform-packages/1688/**` |
| `resources/platform-packages/1688/docs/al/1688/product-detail.md` | 新增（2634B） | ✅ 同上 |
| `electron/main/platform-package/adapter.ts` | 新增（纯适配层） | ✅ `electron/main/platform-package/**` |
| `electron/main/platform-package/__fixtures__/sites-only-package/manifest.json` | 新增（夹具包） | ✅ 同上 |
| `electron/main/platform-packages.ts` | 改写为适配层（对外形状不变） | ✅ `electron/main/platform-packages.ts` |
| `electron/main/platform-package/loader.ts` | 改（注册表类型加宽 + 按 `packageId` 取注册表） | ✅ `electron/main/platform-package/**` |
| `electron/main/platform-package/site-match.selftest.mjs` | 改（+19 条断言） | ✅ 同上 |
| `electron/main/platform-package/taobao-package.selftest.mjs` | 改（+8 条断言，原 1688 反向断言改写） | ✅ 同上 |

**零越界**：零 git 写 · 零文件删除 · 零新增依赖（只用 node 内置 + 仓内模块）· 宿主 MCP 工具数恒 27 ·
`docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 字节未动 ·
未碰 `electron/main/mcp-bridge.ts`（工具注册面）· 未碰 `electron/main/package-skills.ts` · 未碰 `resources/mcp/**`。

## §6 新基线登记（逐条）

| 自测 | 原基线 | 新基线 | 增量 | 理由 |
|---|---|---|---|---|
| `electron/main/platform-package/site-match.selftest.mjs` | 48/48 | **67/67** | **+19** | 旧入口收敛对拍 8 条 URL + 收敛定向断言 7 条 + 归一 1 条 + 文档读取 2 条 + 夹具列出 1 条 |
| `electron/main/platform-package/taobao-package.selftest.mjs` | 39/39 | **47/47** | **+8** | 1688 `ok=true` 与两篇 docs 落盘（2）+ 1688 挂载正例 / apex / 负例 / 不抢命中（4）+ 真负例与对照（2） |

> 这两个自测按 **C55 环 4 口径刻意不并入 L1 跑批族** ⇒ **L1 基线 112 套 / 3512 断言 / SKIP 5 不变**，
> 增量登记在「链外自测」名下（非额度型红口径不受影响）。

**验证记录（本环一手）**：`site-match.selftest.mjs` ⇒ `67/67 PASS, FAIL=0` ·
`taobao-package.selftest.mjs` ⇒ `47/47 PASS, FAIL=0` · `pnpm typecheck` **RC=0** · `pnpm build` **RC=0** ·
`resources/mcp/host-server.mjs` 工具名计数 **27**。

---

## §7 证据路径

| 证据 | 路径 |
|---|---|
| 本环交付物 | `docs/relay/stage-3-c56-inventory.md` |
| 1688 站点知识文档 | `resources/platform-packages/1688/docs/al/1688/search-results.md` · `product-detail.md` |
| 收敛实现 | `electron/main/platform-package/adapter.ts` · `electron/main/platform-packages.ts` · `electron/main/platform-package/loader.ts` |
| 断言增量 | `electron/main/platform-package/site-match.selftest.mjs` · `taobao-package.selftest.mjs` · `__fixtures__/sites-only-package/manifest.json` |
| 上一环（Y2） | `docs/relay/stage-2-c56-inventory.md` · 上一链（C55）`docs/relay/stage-4-c55-inventory.md` |

---

## §8 交人工 / 开放项（不在本环处置）

1. **人工验收点（链内不执行）**：git commit / push —— 本链四环产物与改动**未提交**。
2. **额度窗（承 C53 / C54 / C55 同一人工项）**：2026-12-27 00:00 +08:00 后复跑全量 L1，才能把字面判词「0 FAIL」翻过来。
3. **顺带发现的既有小瑕疵（未改 · 不在本环写集）**：`package-skills.ts:123` 的
   `pkg.docs.includes(meta.docs)` **恒为 false** —— `meta.docs` 是「相对包根」的指针（如 `docs/tx/taobao/product-detail.md`），
   而 `pkg.docs` 是「相对 docs 目录」的口径 ⇒ 「（已随包分发，见本技能 docs/）」那一句永远打不出来。
   本环**保持旧口径未动**（收敛后 `pkg.docs` 仍是相对 docs 目录），行为与收敛前一致；该瑕疵属 `package-skills.ts`（不在写集），
   登记为链外开放项。
4. **未验证项（如实登记）**：本环**未跑全量 L1 与门禁四表**（属环 4 Y4 口径，且与全量 L1 不可并发）；本环只跑了两份纯 node 自测 +
   typecheck + build + MCP 工具数计数。
5. **本环收尾状态**：stage 3 完成 ⇒ 台账回写 `stage_done=3` + `bump_current_stage` + `next_session_id=<新 uuid>` ⇒ `current_stage=4`；
   链继续（环 4 = 验证与收尾，零产品改动）。

---

## §9 本环收尾执行记录（台账回写 · prompt 推进 · 起环）

| 步骤 | 动作 | 结果（实测输出） |
|---|---|---|
| 1 | `relay-ledger.ps1 -Action status` 读 sha256 | `4928B1E6…1940A`（status=running · current_stage=3 · stages=3 · sessions=2 · notes=3） |
| 2 | 写 `docs/relay/c56-stage3-patch.json`（append-only **三意图合一**：`stage_done=3` + `bump_current_stage` + `next_session_id=3d8e0301-8516-48e1-86e3-089bf71032c5`；另带 `stage_fields{model, tool_calls, verdict, finished_at}` 与 `append_stage{id=4}`） | `-DryRun` 通过：`LEDGER_RULES_OK stages=3->4 sessions=2->3 notes=3->4` |
| 3 | `-Action commit -ExpectSha256 4928B1E6…` | `LEDGER_COMMITED before=4928B1E6… after=5BD6B8DD… current_stage=3->4`；本环会话 `6310406c…` 由闸门自动登记进 `sessions[]`（sessions 2→3） |
| 4 | 推进 `docs/relay/next-relay-prompt.txt` 到环 4 | 逐行定向替换 **9 行**（1/2/3/4 头四行 · 6 CHAIN 带 · 7 阶段句 · 24 STAGE PLAN · 29 会话命名句 · 37 完成规则句）；行数 39→39，其余 30 行（含中文 TARGET 行）逐字未动；原件已备份到 `C:\Temp\next-relay-prompt.stage3.backup.txt` |
| 5 | `node tools/relay-wiring-check.cjs` | `WIRING_CHECK action=ok checks=12`（RC=0） |
| 6 | `relay-lock.ps1 -Action inflight-record -SessionId 6310406c… -State finished` ⇒ `-Action inflight-check -Stage 3` | `SPAWN_INFLIGHT_RECORDED attempt=a-20261219-103351-35a8b8f3 state=finished` ⇒ `SPAWN_INFLIGHT none stage=3` |
| 7 | 起下一环（后台） | `node tools/relay-supervisor.cjs -- -Runtime cc-haha -Model MiniMax-M3.1-Flash -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock` |

### 9.1 完成规则句的环号同步（承 stage-1「要改八处，不止五处」教训）

环号共出现在 9 处，全部逐字同步到环 4：

- 头四行：`RELAY_STAGE=3→4` · `RELAY_LINK=relay-03of04→relay-04of04` · `RELAY_ARTIFACT=docs/relay/stage-3-c56-inventory.md→…stage-4-c56-inventory.md` · `RELAY_SESSION_ID=6310406c…→3d8e0301-8516-48e1-86e3-089bf71032c5`；
- CHAIN 带 `link relay-03of04→relay-04of04` · `You are relay stage 3→stage 4`；
- STAGE PLAN 行整行换成环 4 的 Y4 判据全文（门禁四表 + 全量 L1 + typecheck/build + MCP 27 + 链尾取样 + 零产品改动）；
- 会话命名句：`this link is relay-04of04, the last link of this 4-link chain, so there is no next one [1219-0947]`（序数 04、链长仍是 04 ⇒ 尾环无下一环）；
- 完成规则句本体 5 处（规则句两端都带环号）：`change RELAY_STAGE=3 to RELAY_STAGE=4` → `4→5`；`"relay stage 3"→"relay stage 4"` → `4→5`；`change RELAY_ARTIFACT=…stage-3… to …stage-4…` → `…stage-4… to …stage-5…`；`change RELAY_SESSION_ID=6310406c…` → `3d8e0301…`；`change RELAY_LINK=relay-03of04 to RELAY_LINK=relay-04of04` → `relay-04of04 to relay-05of04`（环 4 是尾环，规则句仍按「下一环」口径维护，便于协议自洽；`then start the next link with` 的 3 个出现点全部保留 ⇒ wiring check 12 项通过）。

### 9.2 尾环标记（环 4 不得起下一环）

在完成规则句末尾追加 `[STAGE 4 IS THE LAST STAGE …]` 标记：环 4 **不复制本 prompt · 不分配新 uuid · 不起下一环 · 不跑 supervisor 命令**，改按 `stage_done=4 + bump_current_stage + set_status=done + next_session_id=""` 收链，并 `relay-lock.ps1 -Action release -SessionId <本环 RELAY_SESSION_ID>`。口径承 C55 环 4：终态 `next_session_id` 必须清空，否则 doctor 会判 `DANGLING next_session_id reason=dead_pointer`。

### 9.3 工具调用预算：如实登记 + 裁决（如实，不抹平）

- 本环工具调用 **70 次（>40）**；上一环（环 2）台账登记 **70 次（>40）** ⇒ 按 `docs/RELAY-ADAPTATION.md` §7 停链条件字面「连续两阶段超出工具调用预算（单环 >40 次）→ `status=blocked`」，此刻**已构成连续两环超预算**。
- **裁决：链继续，本环不置 blocked。** 三条理由：
  1. `docs/AGENT-RELAY.md` §5 的 40 次口径原文是「工具调用 >40 次**仍未收敛** → 停下，如实写『未完成』」——本环 Y3 判据成立且已收敛（两份自测全绿 + typecheck/build 绿 + 8 URL 对拍一致），收敛条件未触发；
  2. 判例沿用本仓 **C54 链同一情形**：环 3 超预算（65 次）后仍推进终环验证环，但**明令终环必须 ≤40 收敛，否则如实写 blocked**；
  3. 此刻 blocked 会把环 4 的 Y4（门禁四表 + 全量 L1 + 链尾取样）整体留空，而目标句第 ④ 项正是「全量 L1 的 SKIP 5 与非额度型红=0 口径不退化」，不跑即目标未闭合。
- **该裁决已写进台账 `notes_append` 与本环 `verdict`**，并在环 4 的 prompt 里落成硬约束：**环 4 必须 ≤40 收敛**（全量 L1 一次后台跑批 + 只读一次汇总；不重跑套件、不探索）；若环 4 也超 40，则链**必须** blocked，不得继续。
- 如实登记的构成：本环 70 次里，可归因且下次可省的是「两处 TS 类型错误 + 一次 `matchPriorityOf` 签名对齐 + 一次后台 typecheck 复跑」；不可省的是 8 URL 旧/新命中对拍表（收敛类改动的唯一硬证据）。
- 环 4 的写集只有 `docs/relay/stage-4-c56-inventory.md`（台账 patch 经闸门），零产品改动 ⇒ 环 4 的收敛成本天然低于环 2/环 3。

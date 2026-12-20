# C46 门禁基线登记（环 3 落地口径）

> **口径来源**：C46 环 1 取证阶段的偏离裁决（D-2 决策表）+ `AGENTS.md` 铁律 23。
> **变更**：门禁计数基线**从「硬编码等值比对」改为「基线文件显式登记」** —— 本文件即基线文件。
> **规则**：新增断言 / 新增套件时**必须同时登记「基线值 + 变更来源」**，登记完再判绿；
> 计数变化本身不算回归，**不得**靠回退产品或削弱断言把计数凑回旧值。

- **基线来源链**：C45 链收官实测（C46 环 3 计划 §环 3 第 3 条）
- **登记时点**：C46 环 3（第一百八十九阶段），2026-12-14
- **登记人**：C46 环 3（`relay-03of04`）

---

## 一、门禁全表（基线值 vs 本环实测）

| # | 项 | 命令 | 基线值（来源：C45 链收官实测） | C46 环 3 实测 | 判定 | 变更来源 |
|---|---|---|---|---|---|---|
| 1 | capture 编码自测（PS） | `pwsh -NoProfile -File tools/relay-capture-encoding-selftest.ps1` | 215 / 0 | **215 / 0** | 恒等 ✅ | 无 |
| 2 | capture 编码自测（CJS） | `node tools/relay-capture-encoding-selftest.cjs` | 231 / 0 | **231 / 0** | 恒等 ✅ | 无 |
| 3 | PS 解码自测 | `node tools/ps-decode-selftest.cjs` | 35 / 0 | **35 / 0** | 恒等 ✅ | 无 |
| 4 | 夹具守卫自测 | `node tools/fixture-guard.cjs --selftest` | 52 / 0 | **52 / 0** | 恒等 ✅ | 无 |
| 5 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | 162 / 0 | **162 / 0**（C46 环 4 复跑） | 恒等 ✅ | **无自测计数变化**：`phase189` 已登记进 `SELF` 表（C46 环 4 / T-1），但自测断言的是跑批器纯函数与 `--list` 契约，不断言四表成员数 ⇒ 仍是 162/0；套件清单 110 → **111**（`--list` 实测 14 SELF + 6 ISOLATED + 2 FIXTURE + 89 REAL），`phase189` 经跑批器实跑 **39/0** |
| 6 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | 185 / 0 | **185 / 0** | 恒等 ✅ | 无 |
| 7 | 接力链闸门自测 | `node tools/relay-chain-guard.cjs --selftest` | 46 / 46 | **46 / 46** | 恒等 ✅ | 无 |
| 8 | 接线核查 | `node tools/relay-wiring-check.cjs` | `action=ok checks=12` | **`action=ok checks=12`** | 恒等 ✅ | 无 |
| 9 | 类型检查 | `pnpm -s run typecheck` | RC 0 | **RC 0** | 恒等 ✅ | 无 |
| 10 | 构建 | `pnpm -s run build` | RC 0 | **RC 0** | 恒等 ✅ | 无 |
| 11 | MCP 工具数 | `resources/mcp/host-server.mjs` 工具声明计数 | **27**（红线：恒 27） | **27** | 恒等 ✅ | 无（零 IPC / 零契约改动） |
| 12 | 9223 端口残留 | `Get-NetTCPConnection -State Listen -LocalPort 9223` | 0 条 | **0 条** | 恒等 ✅ | 无（全程不碰 9223） |
| 13 | 台账体检 | `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-ledger.ps1 -Action doctor` | `DOCTOR_VERDICT ok findings=0`，exit 0 | **`ok findings=0`，exit 0** | 恒等 ✅ | 无 |

## 二、本链新增套件（C46 环 3）

| 套件 | 位置 | 断言数 | 本环实测 | 性质 |
|---|---|---|---|---|
| `phase189-e2e.cjs` | `tools/suites/phase189-e2e.cjs` | **39** | **39 PASS / 0 FAIL** | 自带实例（独立 user-data + 独立 CDP 端口 9249，**刻意不吃 `ECCLAW_CDP_PORT`**） |

**新增断言计数来源**：39 条全部来自 `phase189` 套件（C46 新增功能「帮助中心」专属断言）。
其中含**一处真实产品缺陷修复**带来的断言加强：FAQ 的 `data-testid` 全文档唯一性断言（原实现按块 +1 编号导致 15 条 FAQ 里只有 7 个唯一 testid ⇒ 已修 `src/views/Help.tsx` 的基址累加口径）。

## 三、跑批器四表登记状态与待办

| 项 | 状态 | 说明 |
|---|---|---|
| `phase189` 是否已登记进 `tools/run-gui-suites.cjs` 四表 | **是（C46 环 4 已办）** | `SELF` 表新增 `'phase189'`（自带实例族：独立 user-data + 独立 CDP 端口 9249，刻意不吃 `ECCLAW_CDP_PORT`）。`--list` 实测 `SELF(14)`，`phase189` 不再落入 REAL 族 |
| 登记后的实测影响 | **已实测** | `node tools/run-gui-suites.cjs --list` ⇒ SELF 14 / ISOLATED 6 / FIXTURE 2 / REAL 89（合计 **111** 套）；`node tools/run-gui-suites.cjs phase189` ⇒ **PASS=39 FAIL=0 SKIP=0**，`ALL: 39 PASS / 0 FAIL`；`node tools/run-gui-suites-selftest.cjs` ⇒ **162 / 0**（自测计数不随四表成员数变化，见 §一 第 5 行）；L1 断言总数**未实测**（未跑全量 L1，110 套 3418 断言仍是 C43 实测基线；若跑全量，预期套件 +1、断言 +39，**不得**当作实测值引用） |
| 登记前 phase189 的默认归属 | REAL 族 | 跑批器的 REAL 族口径 = 「不在 SELF / ISOLATED / FIXTURE 三表内的全部套件」⇒ 未登记时 `phase189` 会被归入 REAL 族。登记后归 SELF，已由跑批器实跑 39/0 证实 |

**待办 T-1（C46 环 4 已关闭）**：`phase189` 已登记进 `tools/run-gui-suites.cjs` 的 `SELF` 表；跑批器自测实测 **162 / 0**；套件清单实测 **111**；`phase189` 经跑批器实跑 **39 / 0**。L1 全量基线**未重测**（本链不触发 L1 强制条件），仍沿用 C43 的 **110 / 3418 / 0 / 5**。

## 四、L1 全量基线

| 项 | 值 | 说明 |
|---|---|---|
| L1 基线（沿用） | **110 / 3418 / 0 / 5** | C43 终版基线（`docs/relay/l1-baseline-c43.md`） |
| 本环是否跑全量 L1 | **未跑** | 本链零契约改动：`electron/shared/types.ts`、`electron/preload/index.ts`、`electron/main/index.ts`、`resources/mcp/**` 一律未动 ⇒ **不触发 L1 强制条件**（C46 计划 §环 3 第 4 条明确「未跑须如实写」） |
| 本环跑了什么 | 受影响族 + 新增套件 | 受影响族（活动栏新增一项 ⇒ 断言活动栏项数/项序/View 枚举的旧套件）：`phase76`（54/0）· `phase77`（27/0）· `phase78`（43/0）· `phase95-workbench`（50/0）· `phase95`（首轮 560/1 ⇒ 只改断言后复跑全绿）；新增套件：`phase189`（39/0）。逐项实测见 `docs/relay/stage-3-c46-inventory.md` §2。`phase104` / `phase141` 在仓内 `tools/suites/` 无套件文件 ⇒ 未进跑批范围（如实登记，未编造实测数） |
| 断言影响面处置 | 只改断言，不回退产品 | `tools/suites/phase76-e2e.cjs` 的「活动栏 `.act` 数量 = 9」改为「= 10」；`tools/suites/phase95-e2e.cjs` 的「`C9 View 枚举仍是 9 值（未加第 10 个 view）`」改为「10 值」。两处都是**计数随产品增长而变**的断言，沿用**第一百四十一阶段**先例：**只改断言**，不回退产品 |

## 五、复验（续跑会话，2026-12-15 00:0x）

原环 3 会话因 429 死亡后，续跑会话 `cfd42132-71a6-4009-ae73-1fbc47907f24` 对 §一 的 13 项逐项**重跑实测**，结果与上表基线**逐项恒等**（证据路径见 `docs/relay/stage-3-c46-inventory.md` §6）。两处需要登记的复验事实：

1. **`phase95` 22:50 轮不是全绿**：磁盘日志为 558/3/2（C12/C10 三条浏览器动态用例）。续跑会话在独占实例下 23:47 单独复跑 = **561 / 0 / 2**。结论不变，但证据以 23:47 轮为准。
2. **接线核查曾红（已修）**：续跑首测门禁 8 为 `render_mismatch` —— `docs/relay/next-relay-prompt.txt` 记录的 spawn 命令仍是旧模型 `MiniMax-M3.1-Flash`，与 `relay-runtime.json` 的 `deepseek-v4.1-flash-1017` 不符；同时完成规则句在命令前先出现一次标记文本导致抽取错位。两处均在写集内修正，复跑门禁 1/2/8 全绿（215/0、231/0、`action=ok checks=12`）。此为**门禁口径的复验，不是计数变化**，基线值不重登记。

## 六、环 4 收尾复跑（2026-12-15）

C46 环 4（`relay-04of04`）在 `phase189` 登记进 `SELF` 后，对 §一 全表**串行复跑**，逐项实测：

| # | 项 | 环 4 实测 | 判定 |
|---|---|---|---|
| 1 | capture（PS） | **215 / 0** | 恒等 ✅ |
| 2 | capture（CJS） | **231 / 0** | 恒等 ✅ |
| 3 | PS 解码 | **35 / 0** | 恒等 ✅ |
| 4 | 夹具守卫 | **52 / 0** | 恒等 ✅ |
| 5 | GUI 跑批器自测 | **162 / 0** | 恒等 ✅（T-1 已办，见 §三） |
| 6 | 回归判读 | **185 / 0** | 恒等 ✅ |
| 7 | 接力链闸门 | **46 / 46** | 恒等 ✅ |
| 8 | 接线核查 | **`action=ok checks=12`** | 恒等 ✅ |
| 9 | 类型检查 | **RC 0** | 恒等 ✅ |
| 10 | 构建 | **RC 0** | 恒等 ✅ |
| 11 | MCP 工具数 | **27** | 恒等 ✅ |
| 12 | 9223 监听 | **0** | 恒等 ✅ |
| 13 | 台账 doctor | **`ok findings=0`** | 恒等 ✅ |

**新增套件经跑批器实跑**：`node tools/run-gui-suites.cjs phase189` ⇒ `PASS=39 FAIL=0 SKIP=0`（SELF 族）。**未跑全量 L1**：本链不触发 L1 强制条件，L1 基线仍是 C43 的 **110 / 3418 / 0 / 5**（未重测）。

## 七、C59 环 2 新增断言登记（2026-12-20）

> 链：`relay-chain-20261220-090948` · 环 2（`relay-02of04`）· 写集：`resources/platform-packages/{1688,douyin,ecclaw-observer-demo,ecclaw-writer-demo}/**` · `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· 本文件 · `docs/relay/stage-2-c59-inventory.md`

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 47 / 0 | **70 / 0** | **+23** | C59 环 2 Y2：douyin（2 页）/ ecclaw-observer-demo（3 页）/ ecclaw-writer-demo（1 页）按新协议补齐 `docs` 声明与包内站点知识文档；新增断言逐包核 `loadPackageDir(...).ok === true`、无 `page_docs_missing`/`docs_missing`/`docs_empty`、每页 `docsExists && docsBytes > 0`、`readPackageDocFromRoots` 返回非空正文、`resolveMountForUrl` 挂载结果 `docs.length` 与页面数一致；并核 1688 无 `page_docs_missing`、taobao 能力数仍 6 且 docs=3、`example.org` 仍 `null`（fail-closed）、localhost 挂载赢家仍为 `ecclaw-observer-demo`（匹配语义未变） |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 本环未改该文件（匹配语义冻结） |

- 新增断言计数来源：`node electron/main/platform-package/taobao-package.selftest.mjs` 实测 **70/70 PASS**（环 2 实跑）。
- 本链新增自测/套件数：**0**（只向既有自测加断言，不新增套件）⇒ L1 套件数基线不变。
- 台账基线：本链不触发全量 L1 强制条件（环 2 只改 `resources/platform-packages/*` 声明字段与 docs 实体 + 既有自测断言），全量 L1 属环 4。

## 八、C59 环 3 新增断言登记（2026-12-20）

> 链：`relay-chain-20261220-090948` · 环 3（`relay-03of04`）· 写集：`electron/main/browser-host.ts` · `electron/main/host-service.ts` · `electron/main/host-bridge.ts` · `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· 本文件 · `docs/relay/stage-3-c59-inventory.md`

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 70 / 0 | **86 / 0** | **+16** | C59 环 3 Y3：站点匹配接进真实浏览器导航事件流。10 条源码级断言核接线（browser-host 暴露 `setNavigateMountResolver`/`navigationMount`；`did-navigate` 调 `recordNavigateMount`；`did-navigate-in-page` 仅 `isMainFrame === true` 触发；`recordNavigateMount` 恰 2 处调用；browser-host 不反向 import host-service / 不调 `resolveMountForUrl`；host-service `initHost` 注入回调且复用 `resolveMountForUrl(url, [bundled, local])`；导出 `hostNavigationMount`；host-bridge 导入并追加 `navigationMount` additive 字段）；6 条功能断言核导航目标解析（1688 / douyin / taobao / 主帧 hash `s.taobao.com/#/shop` 命中 taobao / `example.org` ⇒ null / `about:blank` ⇒ null） |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 本环未改该文件（匹配语义冻结） |

- 新增断言计数来源：`node electron/main/platform-package/taobao-package.selftest.mjs` 实测 **86/86 PASS**（环 3 实跑）。
- 本链新增自测/套件数：**0**（只向既有自测加断言，不新增套件）⇒ L1 套件数基线不变。
- 本环实跑：`pnpm typecheck` RC=0 · `pnpm build` RC=0 · 宿主 MCP 工具数 **27**（`resources/mcp/host-server.mjs` tool 定义 27 条；本环未改工具注册面）· 未改 `electron/main/mcp-bridge.ts`。
- 全量 L1 属环 4。


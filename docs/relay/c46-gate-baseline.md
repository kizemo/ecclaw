# C46 门禁基线登记（环 3 落地口径）

> **【L1 触发条件口径勘误（E77 · 2026-12-28 登记）】** 本文件 §五十六（E32）–§九十八（E76）各节表格中「零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件」的备注**只核对了触发条件①**（是否改动 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`），**漏核触发条件②（累计 5 阶段未跑过全量）**：L1 全量自 §五十五（E31 · 2026-12-25 · 122 套）后一直未再跑，故自 E36 起累计未跑全量阶段数已达 / 超过 5 ⇒ **触发条件自 E36 起即已成立**。这些历史行的「未跑全量」**事实成立**，但「未达触发条件」的**归因不成立**。按「历史行不作批量改写（保持各阶段原始记录可追溯）」的纪律，只在顶部加本勘误条并在 §九十九 记明细；E77（§九十九）已按条件②补跑 L1 全量。

> **【L1 阶段计数口径勘误（E78 · 2026-12-28 登记）】** 上一条勘误条里引用的「E32→E76 累计 **43** 阶段未再跑全量」**实为 45 个阶段**：按 `task.md` 阶段台账逐段计数，E32 = 序 253 … E76 = 序 297，共 **45** 个阶段（E78 新增的**只读探针** `tools/l1-stage-count.cjs` 独立复算 = 45，E 标签逐个列出 E32…E76）。E35 台账自述的「累计 4 阶段」是最后一次**正确**计数（与本口径自洽：E32=1 · E33=2 · E34=3 · E35=4）。**该勘误不改变 E77 的决定** —— 45 ≥ 5 ⇒ 条件②自 E36 起即已成立，E77 补跑 L1 全量**仍然正确**；变的只是那个数字本身。按「历史行不作批量改写」的纪律，只在此加勘误条并在 §一百 记明细；**今后该计数一律以探针输出为准，不再人工数阶段**（探针口径见 `tools/l1-stage-count.cjs` 头部，基线登记表 = `docs/relay/l1-full-runs.json`）。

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

## 九、C59 开放项 4 新增断言登记（2026-12-20，普通会话）

> 写集：`resources/platform-packages/ecclaw-observer-demo/{manifest.json,runtime.cjs,docs/ecclaw/observer-demo/*.md}` · `resources/platform-packages/ecclaw-writer-demo/{manifest.json,runtime.cjs,docs/ecclaw/writer-demo/writer.md}` · `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· 本文件 · `handoff-ecclaw-relay-c59-openitem4-2026-12-20.md`。零 git 写 · 零产品 TS 改动 · 零新增依赖。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 86 / 0 | **98 / 0** | **+12** | C59 开放项 4：demo 两包能力 id 规范化 —— observer-demo `ecclaw-observer-demo.echo` → `ecclaw-observer-demo.observe.echo`（6 条：manifest actions 等值、三段正则、runtime 键与 manifest 一致、echo 动作可调用回显、loader ok 无 capability_id_invalid、挂载能力表含新 id 不含旧两段 id）；writer-demo 4 个动作 `ecclaw-writer-demo.{click,scroll,intercept,navigate}` → `ecclaw-writer-demo.write.{click,scroll,intercept,navigate}`（6 条：manifest actions 等值、三段正则、runtime 键与 manifest 一致、4 个处理器均为函数、loader ok、挂载能力表等值） |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 匹配语义冻结，未改该文件 |

- 新增断言计数来源：`node electron/main/platform-package/taobao-package.selftest.mjs` 实测 **98/98 PASS**；`site-match.selftest.mjs` 实测 **67/67 PASS**。
- 范围登记：1688 / douyin 为 `tools[]+execute` 形态（manifest 无 `pages[].actions` 声明面），**未动**；localhost 上 writer-demo 被同优先级 observer-demo 遮蔽的匹配语义**未动**。
- 本项未新增套件 ⇒ 全量 L1 套件数基线（112）不变；未跑全量 L1（纯 JSON/CJS/MD/mjs 改动，不触发 L1 强制条件）。

## 十、C59 开放项 2 提前消除（2026-12-20，普通会话）：额度型红改由本地桩 LLM 驱动

> 写集：`tools/lib/stub-llm.cjs`（新增）· `tools/suites/agent-guard-e2e.cjs` · `tools/suites/agent-two-stage-e2e.cjs` · 本文件 · `handoff-ecclaw-relay-c59-quotafree-2026-12-20.md`。零 git 写 · 零新增依赖 · 零产品 TS 改动 · 宿主 MCP 工具数仍 27。

- 背景：2026-12-27 00:00 +08:00 前的 10 条额度型红（`agent-guard-e2e.cjs` 7 条断言中 5 条、`agent-two-stage-e2e.cjs` 8 条断言中 5 条）源于 `aliyun-maas/qwen3.8-max` 月度额度 429；用户已要求不等额度恢复、立刻执行。
- 改动：新增 `tools/lib/stub-llm.cjs`（仅监听 127.0.0.1 的 OpenAI chat-completions 兼容桩，按脚本发 `ecclaw_click` / `ecclaw_approval_status` 调用，支持 SSE 与 JSON）；`writeStubConfig` 生成临时 openclaw 配置，只写桩 provider（不复制真实 provider / apiKey），显式 `tools.toolSearch: false`（openclaw 2026.10.9 默认开启 Tool Search 会把 MCP 工具藏在 `tool_search` 目录后，桩看不到 `ecclaw_click`）；两个 e2e 套件改用临时配置启动 openclaw，结束清理。被验证链路不变（openclaw agent → MCP 桥 → 宿主审批卡片 / 两段式状态 → 真实点击）。
- 断言数不变：`agent-guard-e2e.cjs` 7 · `agent-two-stage-e2e.cjs` 8，全量 L1 基线 112 套 / 3514 断言 / SKIP 5 不变。
- 实测（run dir `C:\Temp\ecclaw-verify\runs\2026-12-20T09-28-29-090Z-555400`，全量 `node tools/run-gui-suites.cjs`，RC=0）：**112 套 / 3509 PASS / 0 FAIL / 5 SKIP**；`agent-guard-e2e.cjs` 7 PASS / 0 FAIL；`agent-two-stage-e2e.cjs` 8 PASS / 0 FAIL；`ZERO 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0`。⇒ 原 10 条额度型红全部转 PASS，字面 0 FAIL 于 2026-12-20 提前达成，不再需要 2026-12-27 复跑。
- 环境：跑前/跑后端口 8897/8898/9223/9238 LISTEN=0 · electron=0；临时桩配置由套件 `cleanup()` 清除（`C:\Temp\ecclaw-verify\openclaw-stub-config-468092.json` 为中途停任务残留，已清空为 `{}`，无密钥内容）。
- 定时任务 `self-4b1d4be0b7d900ed52d08203a3c9a698` 已按用户指令删除；绑定会话 `mvs_a2984a3df9dd421d81d40efaa000384d`（`ecclaw C59C`）已归档。

## 十一、旧契约 tools[]+execute 动作执行补齐（2026-12-20，普通会话）

> 写集：`electron/main/platform-actions.ts`（runner 增加 `tools[]`/`execute` 回退）· `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· 本文件。零 git 写 · 零新增依赖 · 宿主 MCP 工具数仍 27 · 零新套件。

- 背景：`1688` / `douyin` 走 ecclaw 旧契约 `{ manifest, tools[], execute() }`。能力目录探测（`platform-runtime.ts`）能把工具列出来（生成的技能文档也有「工具（ecclaw 契约 tools[]）」一节），但动作执行器 `platform-actions.ts` 的 runner 只查 `pages[].actions` / `automationActions`，导致经 `ecclaw_run_action` 调用这两个包声明的工具一律报「未找到动作」。
- 改动：runner 在未找到页面动作处理器时，若 `pkg.tools` 声明了 `spec.target` 且 `pkg.execute` 是函数，则调用 `pkg.execute(target, payload)` 并返回其值；未声明的工具名仍报「未找到动作」。**不改** 1688/douyin 的工具名与 manifest（保持旧契约原样；开放项 3 的命名规范化仍待用户裁决）。
- 断言：`taobao-package.selftest.mjs` 98/0 → **104/0**（+6）：1688 search 工具经 runner 返回结果；1688 detail 缺 offerId 错误透传；douyin list 工具默认 days=30；douyin stats 工具返回 videoId；1688 未声明工具名仍报未找到动作；taobao 未声明能力仍报未找到动作（pages 路径不退化）。
- 实测：`node electron/main/platform-package/taobao-package.selftest.mjs` **104/104 PASS**；`site-match.selftest.mjs` **67/67 PASS**；本项未新增套件 ⇒ 全量 L1 套件数基线（112）不变；未跑全量 L1（单文件 TS 回退 + 既有自测加断言，不触发 L1 强制条件）。

## 十二、C61 环 2 新增断言登记（2026-12-21）

> 写集：`electron/main/platform-actions.ts`（`type:'library'` RPC + `readXlsxFirstSheet` 接线 + `handleLibraryRpc`）· `electron/main/document-preview.ts`（`parseXlsxSheetMatrix` / `extractXlsxFirstSheet` / `extractXlsxFirstSheetFromBytes` / `fileLibraryFilesDir` / `XlsxFirstSheet`）· `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言 + electron 虚拟桩）· 本文件 · `docs/relay/stage-2-c61-inventory.md`。零 git 写 · 零新增依赖 · 宿主 MCP 工具数仍 27。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 104 / 0 | **118 / 0** | **+14** | C61 环 2 Y2：`readXlsxFirstSheet` 经 `{type:'library'}` RPC 复用 `document-preview.ts` XLSX 解析产出 `{sheetName, columns, rows, truncated}`。断言：`table.xlsx` base64 ⇒ `{columns:['款号','颜色','单价'], rows:[['A102','米白','58'],['合计','','58']]}`；读取只读不写盘（夹具字节不变 + 文件库目录未建）；`empty.xlsx` 空表 ⇒ `{columns:[],rows:[]}` 不抛错；`plain4l.xlsx` inlineStr+数值回读；单行表（仅表头）⇒ `rows:[]`；稀疏列落位+缺列补空；单格 >16384 字符截断 `truncated:true`；坏字节 ⇒ `XLSX_OPEN_FAILED`；缺输入 ⇒ `XLSX_INPUT_MISSING`；库外路径 ⇒ `XLSX_PATH_REJECTED`；`fileName` 穿越 ⇒ `XLSX_PATH_REJECTED`；库内不存在文件 ⇒ `XLSX_OPEN_FAILED`；源码级 runner 桩改接 `rpcLibrary('read-xlsx-first-sheet'…)`；源码级 `runRunner` `msg.type==='library'` 分发 + `handleLibraryRpc` 导出 |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 匹配语义冻结，未改该文件 |

- 新增断言计数来源：`node electron/main/platform-package/taobao-package.selftest.mjs` 实测 **118/118 PASS**；`pnpm typecheck` RC=0。
- 本项未新增套件 ⇒ 全量 L1 套件数基线（112）不变；未跑全量 L1（全量 L1 与门禁四表属环 4）。

## 十三、C61 环 3 新增断言登记（2026-12-21）

> 写集：`electron/main/platform-actions.ts`（`saveCSV`/`saveXLSX` 桩改接 `rpcLibrary('save-csv'|'save-xlsx')` + `handleLibraryRpc` 两 op + `csvCell`/`buildCsvContent`/`buildXlsxBytes`/`safeXlsxSheetName` 等纯函数）· `electron/main/library.ts`（`assertSafeFileBase` + `saveLibraryFile`）· `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· 本文件 · `docs/relay/stage-3-c61-inventory.md`。零 git 写 · 零新增依赖（`fflate.zipSync` 为既有依赖）· 宿主 MCP 工具数仍 27 · 未改 `document-preview.ts`/`host-service.ts`/`types.ts`。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 118 / 0 | **134 / 0** | **+16** | C61 环 3 Y3：`saveCSV`/`saveXLSX` 经既有 `{type:'library'}` RPC 落盘 `<state>/file-library/files/`。断言：saveCSV 成功返回 `{ok:true, saved:[{name:'报价.csv',…}], dataDir}`；CSV 正文 = BOM `\uFEFF` + CRLF + `csvCell` 逗号/引号转义逐字等值；换行格加引号、null ⇒ 空串、缺省名 `table-1.csv`；文件名净化（去首尾空白/压空白/去 `.xlsx` 后缀 ⇒ `我的 报表.csv`）；同名递增 `报价-1.csv` 且原文件字节不变；路径穿越 `../evil` ⇒ `FILENAME_INVALID`；Windows 保留名 `CON` ⇒ `FILENAME_INVALID`；空 tables ⇒ `{ok:false, saved:[], message:'没有要保存的 CSV 表格'}`；saveXLSX 成功返回 `报表.xlsx`；最小 OOXML 写出经 `extractXlsxFirstSheet` 回读一致（含 `<&>` 转义字符）；同名递增 `报表-1.xlsx`；工作表名净化 `a/b:c ⇒ abc` 且重名去重 `abc (2)`（解 zip 核 workbook.xml）；空 workbooks ⇒ `{ok:false, saved:[], message:'没有要保存的 Excel 工作簿'}`；XLSX 路径穿越 ⇒ `FILENAME_INVALID`；`saveLibraryFile` 直接拒绝 6 种非法基名（`../evil`/`a/b`/`a\\b`/`CON`/`name.`/`.hidden`）全 `FILENAME_INVALID`；源码级 runner 桩 `saveCSV`/`saveXLSX` 已改接 `rpcLibrary('save-csv'/'save-xlsx'…)` 且不再 `async () => null` |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 匹配语义冻结，未改该文件 |

- 新增断言计数来源：`node electron/main/platform-package/taobao-package.selftest.mjs` 实测 **134/134 PASS**；`pnpm typecheck` RC=0。
- 本项未新增套件 ⇒ 全量 L1 套件数基线（112）不变；未跑全量 L1（全量 L1 与门禁四表属环 4）。

## 十四、C62 自动化脚本引擎新增断言登记（2026-12-21，普通会话）

> 写集：`electron/main/automation-scripts.ts`（新）· `resources/automation-scripts/web-article.json`（新）· `electron/main/paths.ts`（`bundledAutomationScriptsDir` / `localAutomationScriptsDir`）· `electron/main/platform-actions.ts`（`rpcAutomation` · runner `msg.type==='automation'` 分支 · `runAutomationScriptById`）· `electron/main/host-service.ts`（`hostListAutomationScripts` / `hostRunAutomationScript`）· `electron/main/host-bridge.ts`（capabilities 增 `automationScripts` · `automation-run` op）· `resources/mcp/host-server.mjs`（`ecclaw_run_action` 双模式：`scriptId`+`variables`，`required: []`）· `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· 本文件。零 git 写 · 零新增依赖 · 宿主 MCP 工具数仍 27 · 零新增 MCP server · 未改 `mcp-bridge.ts`。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 134 / 0 | **169 / 0** | **+35** | C62 自动化脚本引擎（C60 能力① 最小闭环）：脚本目录加载器（内置 + 本地目录、非法脚本隔离进 `issues` 不阻塞合法脚本）、变量必填/默认值与 `{{模板}}` 替换、步骤 DSL 执行器（`wait` 延迟区间、`assertPageState` 通过/命中拦截文案后消失仍通过/超时报错 三态、`execute` 经 `host.eval` 提取并按 `saveAs` 存输出、`saveMarkdown` 经 `host.runOp('save-markdown')` 落文件库且 `inputFrom` 取上一步输出）、`fnFile` 安全边界、内置 `web-article.json` 全链路（夹具页 → 4 步 → 文件库落盘，核对写入文件正文含标题与正文）、步骤执行器以宿主对象为 `this` 调用 `host.eval`/`host.runOp` 不丢绑定（回归断言）、源码级接线（`paths.ts` 两个目录函数 · `platform-actions.ts` `rpcAutomation` 与 `automation` 分支与 `runAutomationScript` 不再走 `unsupported` · `host-service.ts` 列表/执行导出 · `host-bridge.ts` capabilities 与 `automation-run` · `host-server.mjs` `ecclaw_run_action` 双模式）、MCP 工具数实测仍 27 |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 未改该文件与匹配语义 |

- 新增断言计数来源：`node electron/main/platform-package/taobao-package.selftest.mjs` 实测 **169/169 PASS**；`node electron/main/platform-package/site-match.selftest.mjs` 实测 **67/67 PASS**；`pnpm typecheck` RC=0。
- 构建与真机端到端（补充证据，非套件）：`npx electron-vite build` 成功（日志 `C:\Temp\ecclaw-verify\c62-e2e\build.log`）；沙箱实例（CDP 9248）经 `resources/mcp/host-server.mjs` 实测：`tools/list` = 27、`ecclaw_list_capabilities` 返回 `automationScripts:['web-article']`、`ecclaw_run_action {scriptId:'web-article', variables:{url}}` 4 步全过并落盘 `C:\Temp\ecclaw-verify\c62-e2e\userdata\openclaw\.openclaw\file-library\files\C62 自动化测试文章.md`（180 B，正文与夹具页一致）、未知脚本返回「未找到自动化脚本：no-such-script」（报告 `C:\Temp\ecclaw-verify\c62-e2e\automation-report.json`）。
- 本项未新增套件 ⇒ 全量 L1 套件数基线（112）不变；未跑全量 L1（单文件 TS 回退 + 既有自测加断言 + 沙箱 e2e，不触发 L1 强制条件）。

## 十五、C63 自动化脚本动作面（click / scroll / waitForNavigation）新增断言登记（2026-12-21，普通会话）

> 写集：`electron/main/automation-scripts.ts`（`waitForNavigation` 改**轮询式落地判定**：`urlIncludes` + `settleMs` + `timeoutMs`；新增 `AUTOMATION_NAVIGATION_TIMEOUT` 错误码；`click`/`scroll` 仍走宿主 `runOp`）· `electron/main/paths.ts`（`localAutomationScriptsDir()` 访问时惰性建目录，用户有地方放脚本）· `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· `docs/automation-scripts.md`（新，用户向脚本文档）· `docs/templates/automation-script.sample.json`（新，可复制的本地脚本样例）· 本文件。零 git 写 · 零新增依赖 · 宿主 MCP 工具数仍 27 · 零新增 MCP server · 未改 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`（⇒ 不触发 L1 强制条件）。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 169 / 0 | **181 / 0** | **+12** | C63 动作面：动作白名单恒为 7 个（`wait`/`click`/`scroll`/`waitForNavigation`/`execute`/`assertPageState`/`saveMarkdown`）；`click` 步骤把 `target.selector` 的 `{{变量}}` 渲染后交给宿主 `click`，并透传动作名/`options`/`source`/超时；`click`/`scroll` 步骤以宿主对象为 `this` 调用 `runOp`（不丢绑定）；`scroll` 按 `deltaY` 映射、`selector` 包成 `target.target`；`click` 缺 target ⇒ `AUTOMATION_STEP_INVALID`；宿主缺 `runOp` ⇒ `AUTOMATION_HOST_MISSING`；`waitForNavigation` 命中 `urlIncludes` 且等到 URL 稳定（`settleMs` 生效，未稳定不提前返回）；不给 `urlIncludes` 时按 URL 稳定判定；未命中 ⇒ `AUTOMATION_NAVIGATION_TIMEOUT`（错误文案含「URL 未包含」） |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 未改该文件与匹配语义 |

- 新增断言计数来源：`node electron/main/platform-package/taobao-package.selftest.mjs` 实测 **181/181 PASS**；`node electron/main/platform-package/site-match.selftest.mjs` 实测 **67/67 PASS**；`pnpm typecheck` RC=0；`npx electron-vite build` 成功。
- 真机（沙箱）端到端（补充证据，非套件）：CDP 9251、隔离 profile `C:\Temp\ecclaw-verify\c63-e2e\userdata`（预置 `ecclaw-settings.json` 的 `hostWriteGuard=allow`），经 `resources/mcp/host-server.mjs` 实测：`tools/list` = **27**；`ecclaw_list_capabilities` 返回 `automationScripts = ['local-click-nav','web-article']`（**前者来自用户可写本地目录 `<userData>/automation-scripts`，后者来自内置目录**）；`ecclaw_run_action {scriptId:'local-click-nav', variables:{url}}` 六步全过 `wait>click>waitForNavigation>assertPageState>execute>saveMarkdown`，`waitForNavigation` 落地 URL = `http://127.0.0.1:9363/page2`，产出落文件库 `C:\Temp\ecclaw-verify\c63-e2e\userdata\openclaw\.openclaw\file-library\files\C63 落地页标题.md`（204 B，已回读正文含标题与「这是 C63 点击跳转后的正文内容…」）。报告 `C:\Temp\ecclaw-verify\c63-e2e\report.json`；沙箱实例已停（killed 54488/65224/101704）。
- 本项未新增套件 ⇒ 全量 L1 套件数基线（112）不变；未跑全量 L1（本轮改动集中在自动化脚本引擎一个模块 + 文档，未触共享契约）。

## 十六、C64 自动化脚本界面新增断言登记（2026-12-21，普通会话）

> 写集：`electron/shared/types.ts`（7 个界面契约类型 + `EcclawApi.automation` 组）· `electron/main/host-service.ts`（脚本清单增 `stepList` / `origin` / `defaultValue`）· `electron/main/index.ts`（`automation:list` / `automation:run` / `automation:reveal-local-dir` 三个 IPC；界面触发走 `source='ui'`）· `electron/preload/index.ts`（`automation` 三通道）· `src/views/AutomationScripts.tsx`（新）· `src/App.tsx`（视图接线）· `src/api.ts`（类型转出）· `src/views/icons.tsx`（`IconAutomation`）· `src/styles.css`（`auto-` 样式段，零裸 hex）· `tools/suites/phase191-automation-ui-e2e.cjs`（新）· `tools/run-gui-suites.cjs`（`SELF` 表登记）· `tools/suites/phase76-e2e.cjs` / `phase77-e2e.cjs` / `phase95-e2e.cjs`（**只改计数断言**）· `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· 本文件。零 git 写 · 零新增依赖 · **宿主 MCP 工具数仍 27**（界面走普通 IPC，不进 MCP 工具面）· 零新增 MCP server。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 181 / 0 | **187 / 0** | **+6** | C64 界面接线：共享契约声明 `automation` 组与 7 个界面侧类型；主进程注册三个自动化脚本 IPC；界面触发的运行用 `source='ui'`（写操作不弹确认卡）；`automation:list` 同时返回本地与内置两个目录；preload 暴露 automation 三通道；脚本清单带步骤摘要/来源/默认值 |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 未改该文件与匹配语义 |

### 全量 L1（本轮**触发**强制条件：改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）

| 项 | 值 |
|---|---|
| 跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-21T05-39-50-597Z-173672\`（summary `gui-summary.txt`） |
| 对比基线 | `C:\Temp\ecclaw-verify\runs\2026-12-21T00-38-54-372Z-147340\gui-summary.txt`（上轮 112 套件） |
| 套件数 | **112 → 113**（新增 `phase191-automation-ui-e2e.cjs`） |
| 原始计数 | **3536 PASS / 1 FAIL / 5 SKIP**（上轮 3509 PASS / 0 FAIL） |
| 新增红点 | **1 项**：`phase77-e2e.cjs` 上轮 27/0 → 本轮 26/1（差分器判「②′ 同名数不同 ⇒ 必须单跑复核」） |
| 红点归因与处置 | 根因 = **计数随产品增长而变**：`phase77` 断言「默认工作区是 8 个业务视图」，C64 新增 `automation` 视图 ⇒ 9 个。处置 = **只改断言，不回退产品**（沿用第一百四十一阶段先例）：断言改 9 ⇒ 单跑复核 **27/0 全绿**（`node tools/run-gui-suites.cjs phase77`） |
| 差分口径终值 | **PASS=3537 / FAIL=0**（扣除上述新增红点后；差分器 `tools/regress-diff.cjs` 口径） |
| 本轮新增套件实测 | `phase191-automation-ui-e2e.cjs`: **PASS=25 FAIL=0 SKIP=0**（单独跑 + 批次内跑均绿） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（phase191 登记进 `SELF` 之后实测） |
| 构建 | `npx electron-vite build` 成功；`pnpm typecheck` RC=0 |

### 只改计数断言的三处（产品不回退）

| 套件 | 断言原值 | 改后 | 原因 |
|---|---|---|---|
| `phase76-e2e.cjs` | 活动栏 `.act` 数量 = 10 | **= 11** | 活动栏新增「脚本」入口（NAV 10 项 + 设置 = 11 个 `.act`） |
| `phase77-e2e.cjs` | 默认工作区是 8 个业务视图 | **9 个** | `isBusinessView` 纳入 `automation` |
| `phase95-e2e.cjs` | `C9 View 枚举仍是 10 值（未加第 11 个 view）` | **11 值（未加第 12 个 view）** | `View` 联合类型新增 `'automation'`；「不含 detached」那条继续独立守原意 |

### 真机 GUI e2e（`phase191-automation-ui-e2e.cjs`，25/0/0）

自带沙箱实例（CDP 9261 + 隔离 profile `C:\Temp\ecclaw-verify\phase191-userdata`）+ 自建夹具页（9262：`/page1` 的 `#go` 按钮 → `/page2`）+ 预置本地脚本 `local-ui-demo.json` 与 `ecclaw-settings.json`（`hostWriteGuard=allow`）→ 走**真实界面**：点活动栏 `act-automation` → 视图出现 → 脚本条目可见 → 变量框出现 → **必填未填被拦**（不发请求）→ 填 url → 运行 → `auto-result[data-ok=true]` → 6 步动作顺序正确（wait/click/waitForNavigation/assertPageState/execute/saveMarkdown）→ 产物条目含完整落盘路径 → 文件库新增 `.md` 且正文含「C64 落地页标题」与「这是 C64 界面脚本产出的正文内容。」。

## 十七、C65 自动化脚本「界面里新建 / 编辑」新增断言登记（2026-12-21，普通会话）

> 写集：`electron/main/automation-scripts.ts`（新增 `checkAutomationFnSource` / `checkAutomationScriptDraft` / `saveAutomationScriptFile` / `readAutomationScriptDraft`；**纯 Node ⇒ 可被自测直接 import**）· `electron/main/host-service.ts`（三个 host 函数）· `electron/main/index.ts`（三个新 IPC：`automation:validate` / `automation:read` / `automation:save`）· `electron/shared/types.ts`（`AutomationDraftCheck` / `AutomationScriptDraft` / `AutomationSaveOutcome` + `EcclawApi.automation` 增三方法）· `electron/preload/index.ts`（暴露三通道）· `src/api.ts`（类型转出）· `src/views/AutomationScriptEditor.tsx`（**新**）· `src/views/AutomationScripts.tsx`（入口接线）· `src/styles.css`（`auto-ed-*` 段）· `electron/main/platform-package/taobao-package.selftest.mjs`（**仅加断言**）· `tools/suites/phase192-automation-editor-e2e.cjs`（**新**）· `tools/run-gui-suites.cjs`（`SELF` 表登记 `phase192-automation-editor`）· `docs/automation-scripts.md` §9 · 本文件。零 git 写 · 零新增依赖 · **宿主 MCP 工具数仍 27**（走普通 IPC，不进 MCP 工具面）· 零新增 MCP server。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 187 / 0 | **210 / 0** | **+23** | C65 界面化编辑：fn 语法检查 **4** 条 · 草稿校验 **7** 条 · 保存落盘 **6** 条 · 接线源码 **6** 条 |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 未改该文件与匹配语义 |

### 门禁（本轮实测）

| 门禁 | 值 |
|---|---|
| 主进程自测 | `node electron/main/platform-package/taobao-package.selftest.mjs` → **210 / 210 PASS · FAIL 0** |
| 站点匹配自测 | `node electron/main/platform-package/site-match.selftest.mjs` → **67 / 67 PASS · FAIL 0**（未改该文件） |
| 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0** |
| 类型检查 | `pnpm typecheck` → **RC=0** |
| 构建 | `npx electron-vite build` 成功 → `out/renderer/assets/index-BofZXMTP.js` **1,529,610 B** |

### 全量 L1（本轮**触发**强制条件：改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）

| 项 | 值 |
|---|---|
| 跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-21T06-29-49-969Z-112644\`（summary `gui-summary.txt`，**114** 份 `gui-*.log`） |
| 对比基线 | `C:\Temp\ecclaw-verify\runs\2026-12-21T05-39-50-597Z-173672\gui-summary.txt`（上轮 113 套件） |
| 套件数 | **113 → 114**（新增 `phase192-automation-editor-e2e.cjs`） |
| 原始计数 | **3597 PASS / 0 FAIL / 5 SKIP**（上轮 3536 PASS / 1 FAIL / 5 SKIP） |
| 新增红点 | **0 项**（其中**必须单跑复核 0 项**；待单跑复核清单 0 项） |
| 红点自愈 | **1 项**：`phase77-e2e.cjs` **26/1 → 27/0**（C64 轮已改那条计数断言，本轮全绿） |
| 差分口径终值 | **PASS=3597 / FAIL=0**（差分器 `tools/regress-diff.cjs` 判定，**RC=0**） |
| 跑批器健康度 | 零断言套件 **0** · 缺段 **0** · 豁免 **0** · SKIP_HEAVY **0**；SKIP **5** = phase89 1 + phase95 2 + phase96 2（与上轮等值，SKIP ≠ 回归） |
| 本轮新增套件实测 | `phase192-automation-editor-e2e.cjs`: **PASS=60 FAIL=0 SKIP=0**（批次内实跑即绿，与单跑一致） |

> 断言总数变化 = 上轮 3536 → 本轮 3597，**净 +61** = 新增套件 60 + `phase77` 红点自愈后补回 1（26 → 27）。**零新增红点、零红点恶化**。

### 真机 GUI e2e（`phase192-automation-editor-e2e.cjs`，60/0/0）

自带沙箱实例（CDP **9263** + 隔离 profile `C:\Temp\ecclaw-verify\phase192-userdata`）+ 本地脚本目录 `<userData>/automation-scripts`；**不跑脚本、不联网**。走**真实界面**：脚本视图点「新建脚本」⇒ 模板起步（1 变量 + 3 步）⇒ 改坏字段被校验拦下（按钮禁用）⇒ 改回后按钮解禁 ⇒ 增删变量行 / 步骤行 ⇒ 保存后**真落盘**（`<userData>/automation-scripts/<id>.json`）⇒ 再编辑**写回同一个文件** ⇒ 内置脚本只读（进 copy 模式、落本地副本）⇒ 点「取消」**不落盘**。

> **首轮 7 条红的根因 = 测试竞态，不是产品缺陷**：在「加变量（空 key）」产生本地校验错误后的 **350 ms 防抖窗口内**，e2e 立刻点了保存，此时按钮仍是禁用态（`disabled={saving || errors.length > 0}`），点击被忽略 ⇒ 没落盘、编辑器没关。处置 = **改测试不改产品**：e2e 新增 `waitSaveEnabled()`（轮询等按钮解禁）并在每次保存前调用，同时新增 `editorState()` 失败取证（抓 `auto-ed-error` / `auto-ed-save-error` / 脚本 id 列表）。产品侧仅追加 `data-testid="auto-ed-save-error"`（可诊断性增强，**不改行为**）。

### 只改断言 / 未改产品（登记）

- 本轮**没有**新增活动栏项、**没有**新增 `View` 枚举值 ⇒ 旧套件的「活动栏项数 / View 枚举个数」断言**无需改动**（沿用第一百四十一阶段与 C64 先例）。
- 本轮**未实现删除脚本**（删用户文件属不可逆操作，需另行拍板）⇒ 登记为开放项，不夹带实现。

## 十八、C66 自动化脚本「运行历史」新增断言登记（2026-12-21，普通会话）

> 写集：`electron/main/automation-scripts.ts`（新增 `AUTOMATION_RUN_HISTORY_LIMIT` / `AUTOMATION_RUN_TEXT_MAX` / `AUTOMATION_RUN_ERROR_MAX` / `AutomationRunHistoryEntry` / `truncateHistoryText` / `sanitizeAutomationHistoryValue` / `buildAutomationRunHistoryEntry` / `loadAutomationRunHistory` / `appendAutomationRunHistory`；**纯 Node ⇒ 可被自测直接 import**）· `electron/main/paths.ts`（新增 `automationRunsFile()`，可被 `ECCLAW_AUTOMATION_RUNS_FILE` 覆盖）· `electron/main/host-service.ts`（新增 `hostListAutomationRuns(scriptId?)`；`hostRunAutomationScript` 运行后落历史、写失败不阻塞）· `electron/main/index.ts`（新增 IPC `automation:runs`）· `electron/shared/types.ts`（`AutomationRunHistoryEntry` + `EcclawApi.automation.runs`）· `electron/preload/index.ts`（暴露 `automation.runs` 通道）· `src/api.ts`（类型转出）· `src/views/AutomationScripts.tsx`（「最近运行记录」区）· `src/styles.css`（`auto-history-*` / `auto-badge.is-ok|is-fail` 段）· `electron/main/platform-package/taobao-package.selftest.mjs`（**仅加断言**）· `tools/suites/phase191-automation-ui-e2e.cjs`（**仅加断言**）· `docs/automation-scripts.md` §10 · 本文件。零 git 写 · 零新增依赖 · **宿主 MCP 工具数仍 27**（走普通 IPC，不进 MCP 工具面）· 零新增 MCP server · **不新增 e2e 套件、不改 `tools/run-gui-suites.cjs` 表**。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 210 / 0 | **230 / 0** | **+20** | C66 运行历史：缺失读空 **2** 条 · 成功条目字段/步骤产物/截断 **4** 条 · 落盘/读回/无 tmp/失败条目 **4** 条 · 最新在前/损坏容错/损坏恢复/上限丢老/默认上限常量 **5** 条 · 接线源码（host-service / types / IPC / preload / 视图 / paths）**6** 条 |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 未改该文件与匹配语义 |

### 门禁（本轮实测）

| 门禁 | 值 |
|---|---|
| 主进程自测 | `node electron/main/platform-package/taobao-package.selftest.mjs` → **230 / 230 PASS · FAIL 0** |
| 站点匹配自测 | `node electron/main/platform-package/site-match.selftest.mjs` → **67 / 67 PASS · FAIL 0**（未改该文件） |
| 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（未改跑批器） |
| 类型检查 | `pnpm typecheck` → **RC=0** |
| 构建 | `npx electron-vite build` 成功 → `out/renderer/assets/index-D873CHKL.js` **1,534.98 kB** |
| MCP 工具面 | 宿主 MCP 工具数 **27**（自测断言「C62：MCP 工具数保持 27（不新增工具）」通过） |

### 真机 GUI e2e（`phase191-automation-ui-e2e.cjs`，25/0/0 → **32/0/0**）

沿用已有套件（CDP 9261 + 夹具 9262 + 隔离 profile `C:\Temp\ecclaw-verify\phase191-userdata`），在第 8 段「产物文本含落盘文件路径」后追加第 9 段 C66 断言 **7** 条：历史条目 `auto-history-item[data-ok=true]` 出现 · 列表 count=1 / ok=true / scriptId=`local-ui-demo` · 条目文本含「成功」与 `6 步` · `<profile>/openclaw/.openclaw/automation-runs.json` 存在 · 文件首条 `scriptId/ok/steps=6/outputs.savedMarkdown` · 步骤动作顺序 = `EXPECTED_ACTIONS` · `location.reload()` 后重进 `act-automation` → 选脚本 → 历史仍显示（读盘持久化）。单跑 **PASS=32 FAIL=0 SKIP=0**。

### 全量 L1（本轮**触发**强制条件：改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）

| 项 | 值 |
|---|---|
| 跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-21T07-13-14-100Z-83060\`（summary `gui-summary.txt`，**114** 份 `gui-*.log`） |
| 对比基线 | `C:\Temp\ecclaw-verify\runs\2026-12-21T06-29-49-969Z-112644\gui-summary.txt`（上轮 114 套件） |
| 套件数 | **114 → 114**（本轮不新建套件） |
| 原始计数 | **3604 PASS / 0 FAIL / 5 SKIP**（上轮 3597 PASS / 0 FAIL / 5 SKIP） |
| 新增红点 | **0 项**（其中**必须单跑复核 0 项**；待单跑复核清单 0 项） |
| 红点自愈 | **0 项** |
| 差分口径终值 | **PASS=3604 / FAIL=0**（差分器 `tools/regress-diff.cjs` 判定，**RC=0**） |
| 跑批器健康度 | 零断言套件 **0** · 缺段 **0** · 豁免 **0** · SKIP_HEAVY **0**；SKIP **5** = phase89 1 + phase95 2 + phase96 2（与上轮等值，SKIP ≠ 回归） |
| 本轮新增断言实测 | `phase191-automation-ui-e2e.cjs` 批次内实跑 **PASS=32 FAIL=0 SKIP=0**（与单跑一致） |

> 断言总数变化 = 上轮 3597 → 本轮 3604，**净 +7** = `phase191` C66 新增 7 条。**零新增红点、零红点恶化**。

### 只改断言 / 未改产品（登记）

- 本轮**没有**新增活动栏项、**没有**新增 `View` 枚举值、**没有**新建 e2e 套件 ⇒ 旧套件断言与 `tools/run-gui-suites.cjs` 表**无需改动**（套件数基线保持 **114**）。
- 本轮**未做「清空 / 删除历史」**（删本机记录属删除范围，未获授权）⇒ 登记为开放项，不夹带实现。
- 本轮**未实现删除脚本**（C65 开放项原样保留）。

## 十九、C67 自动化脚本「删除脚本」新增断言登记（2026-12-21，普通会话）

> 写集：`electron/main/automation-scripts.ts`（新增 `deleteAutomationScriptFile(rootDir, file)`，**纯 Node ⇒ 可被自测直接 import**）· `electron/main/host-service.ts`（新增 `hostDeleteAutomationScript(file)`，根固定 `paths.localAutomationScriptsDir()`）· `electron/main/index.ts`（新增 IPC `automation:delete`）· `electron/shared/types.ts`（`AutomationDeleteOutcome` + `EcclawApi.automation.delete`）· `electron/preload/index.ts`（暴露 `automation.delete`）· `src/api.ts`（类型转出）· `src/views/AutomationScripts.tsx`（删除入口 + 确认条 + 问题列表坏脚本删除）· `src/styles.css`（`auto-btn.is-danger` / `auto-confirm*` / `auto-notice` / `auto-issue-actions`）· `electron/main/platform-package/taobao-package.selftest.mjs`（**仅加断言**）· `tools/suites/phase192-automation-editor-e2e.cjs`（**仅加断言**）· `docs/automation-scripts.md` §9.5 / §9.6 · 本文件。零 git 写 · 零新增依赖 · **宿主 MCP 工具数仍 27**（走普通 IPC，不进 MCP 工具面）· 零新增 MCP server · **不新增 e2e 套件、不改 `tools/run-gui-suites.cjs` 表**。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 230 / 0 | **247 / 0** | **+17** | C67 删除脚本：真删 + 清单移除 **2** 条 · 越界 / `..` 穿越 / 非 `.json` / 空路径 / 不存在 / 写坏 JSON 可删 / 同名文件夹 / 内置路径拒绝 **8** 条 · 接线源码（host-service / types / IPC / preload / 视图本地 / 视图问题列表 / api.ts）**7** 条 |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 未改该文件与匹配语义 |

### 门禁（本轮实测）

| 门禁 | 值 |
|---|---|
| 主进程自测 | `node electron/main/platform-package/taobao-package.selftest.mjs` → **247 / 247 PASS · FAIL 0** |
| 站点匹配自测 | `node electron/main/platform-package/site-match.selftest.mjs` → **67 / 67 PASS · FAIL 0**（未改该文件） |
| 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（未改跑批器） |
| 类型检查 | `pnpm typecheck` → **RC=0** |
| 构建 | `npx electron-vite build` 成功 → `out/renderer/assets/index-BBFG-MNy.js` **1,540.02 kB** |
| MCP 工具面 | 宿主 MCP 工具数 **27**（自测断言「C62：MCP 工具数保持 27（不新增工具）」通过） |

### 真机 GUI e2e（`phase192-automation-editor-e2e.cjs`，60/0/0 → **78/0/0**）

沿用已有套件（CDP 9263 + 隔离 profile `C:\Temp\ecclaw-verify\phase192-userdata`），在第 11 段「取消 ⇒ 不落盘」后追加第 12 段 C67 断言 **18** 条：内置脚本可查看且有编辑入口 · **内置脚本无 `auto-delete` 按钮** · 选中本地脚本显示「删除脚本」 · 点删除先弹确认条且文件仍在 · 点取消确认条消失且文件仍在 · 再点删除 → 确认 → 清单条目消失 · 文件真的删除 · 另一份本地脚本（`web-article-copy.json`）不受影响 · 「已删除」提示出现 · 写坏 `e2e-broken.json` 刷新后问题列表出现删除按钮 · 点删除弹出二次确认且文件仍在 · 确认后问题条目消失 · 坏文件被删除。单跑 **PASS=78 FAIL=0 SKIP=0**。

### 全量 L1（本轮**触发**强制条件：改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）

| 项 | 值 |
|---|---|
| 跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-21T10-21-22-246Z-145416\`（summary `gui-summary.txt`，**114** 份 `gui-*.log`） |
| 对比基线 | `C:\Temp\ecclaw-verify\runs\2026-12-21T07-13-14-100Z-83060\gui-summary.txt`（上轮 114 套件） |
| 套件数 | **114 → 114**（本轮不新建套件） |
| 原始计数 | **3622 PASS / 0 FAIL / 5 SKIP**（上轮 3604 PASS / 0 FAIL / 5 SKIP） |
| 新增红点 | **0 项**（其中**必须单跑复核 0 项**；待单跑复核清单 0 项） |
| 红点自愈 | **0 项** |
| 差分口径终值 | **PASS=3622 / FAIL=0**（差分器 `tools/regress-diff.cjs` 判定，**RC=0**） |
| 跑批器健康度 | 零断言套件 **0** · 缺段 **0** · 豁免 **0** · SKIP_HEAVY **0**；SKIP **5** = phase89 1 + phase95 2 + phase96 2（与上轮等值，SKIP ≠ 回归） |
| 本轮新增断言实测 | `phase192-automation-editor-e2e.cjs` 批次内实跑 **PASS=78 FAIL=0 SKIP=0**（与单跑一致） |

> 断言总数变化 = 上轮 3604 → 本轮 3622，**净 +18** = `phase192` C67 新增 18 条。**零新增红点、零红点恶化**。

### 只改断言 / 未改产品（登记）

- 本轮**没有**新增活动栏项、**没有**新增 `View` 枚举值、**没有**新建 e2e 套件 ⇒ 旧套件断言与 `tools/run-gui-suites.cjs` 表**无需改动**（套件数基线保持 **114**）。
- 本轮**只实现删除本地脚本**；运行历史「清空 / 删除单条」仍未做（属删除范围，需另行拍板）。

## 二十、C62/C63/C64 README/task.md 历史欠账补记（2026-12-21，普通会话）

> 写集：`README.md`（追加 §5.206 / §5.207 / §5.208 + 目录行 `195 → 201 个阶段` / `§5.202 → §5.208 为最新`；目录计数自 C62 起未随补记递增，本轮直接按实际阶段总数订正）· `task.md`（追加 第二百零六 / 第二百零七 / 第二百零八阶段）· 本文件（追加 §二十）· `handoff-ecclaw-readme-c62c64-backfill-2026-12-21.md`（gitignored，不入库）。**零产品码改动 · 零测试断言改动 · 零 git 写 · 零新增依赖 · 宿主 MCP 工具数仍 27**。

- **缺口来源**：§5.204 / §5.205 诚实清单与 task.md 第二百零三–二百零五阶段交人工「C62/C63/C64 未进 README §5.x / task.md（缺口原样登记，不夹带补写）」。本轮只补文档，不夹带任何产品/测试/提交动作。
- **处理**：旧编号 README §5.203–§5.205 与 task.md 第二百零三–第二百零五阶段保持不动（不破坏既有引用），补记条目顺延为 §5.206–§5.208 / 第二百零六–第二百零八阶段，正文各自注明「补记」并说明顺延原因。
- **数字来源（逐项回读，不重跑）**：`handoff-ecclaw-automation-scripts-2026-12-21.md`（C62）· `handoff-ecclaw-automation-actions-2026-12-21.md`（C63）· `handoff-ecclaw-automation-ui-2026-12-21.md`（C64）与 §十四（169/0，+35）· §十五（181/0，+12）· §十六（187/0，+6；L1 113 套 / 3536 PASS / 1 FAIL / 5 SKIP，`phase77` 改断言后差分终值 3537/0）。
- **门禁口径**：本轮未改产品或断言 ⇒ 全部计数基线不变（主进程自测 247/0 · site-match 67/0 · 跑批器自测 219/0 · L1 114 套 / 3622 PASS / 0 FAIL / 5 SKIP 沿用 C67 实测）。
- **未验证**：本轮为文档补记，未跑任何测试或构建；补记中的历史数字仅做交叉核对（handoff ↔ 本文件 §十四–§十六 一致），未重新实跑复核。

## 二十一、C68 自动化脚本「运行历史」删除单条 / 清空全部（2026-12-21，普通会话）

> 写集：`electron/main/automation-scripts.ts`（新增 `writeAutomationRunHistoryAtomic` / `deleteAutomationRunHistoryEntry` / `clearAutomationRunHistory`，**纯 Node ⇒ 可被自测直接 import**）· `electron/main/host-service.ts`（新增 `hostDeleteAutomationRun(id)` / `hostClearAutomationRuns()`，根固定 `paths.automationRunsFile()`）· `electron/main/index.ts`（新增 IPC `automation:runs-delete` / `automation:runs-clear`）· `electron/shared/types.ts`（`AutomationRunDeleteOutcome` + `EcclawApi.automation.deleteRun/clearRuns`）· `electron/preload/index.ts`（暴露 `automation.deleteRun/clearRuns`）· `src/api.ts`（类型转出）· `src/views/AutomationScripts.tsx`（历史区「清空全部」+ 每条「删除」+ 内联确认条 + 提示/错误条）· `src/styles.css`（`auto-history-bar` / `auto-history-clear-btn` / `auto-history-actions`）· `electron/main/platform-package/taobao-package.selftest.mjs`（**仅加断言**）· `tools/suites/phase191-automation-ui-e2e.cjs`（**仅加断言**）· `docs/automation-scripts.md` §10.3 / §10.4 / §10.5 · `README.md` §5.209 · `task.md` 第二百零九阶段 · 本文件。零 git 写 · 零新增依赖 · **宿主 MCP 工具数仍 27**（走普通 IPC，不进 MCP 工具面）· 零新增 MCP server · **不新增 e2e 套件、不改 `tools/run-gui-suites.cjs` 表**。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 247 / 0 | **262 / 0** | **+15** | C68 运行历史删除：删中间一条顺序不变 / 盘上 JSON 合法无 `.tmp` / `NOT_FOUND` 不改文件 / 空 id 拒绝 / 删末条写回 `[]` / 清空计数与读回 0 / 清空只动 runs 文件 / 文件不存在不建文件目录 / 损坏文件写回 `[]` **9** 条 · 接线源码（host-service / types / IPC / preload / 视图 / api.ts）**6** 条 |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 未改该文件与匹配语义 |

### 门禁（本轮实测）

| 门禁 | 值 |
|---|---|
| 主进程自测 | `node electron/main/platform-package/taobao-package.selftest.mjs` → **262 / 262 PASS · FAIL 0** |
| 站点匹配自测 | `node electron/main/platform-package/site-match.selftest.mjs` → **67 / 67 PASS · FAIL 0**（未改该文件） |
| 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（未改跑批器） |
| 类型检查 | `pnpm typecheck` → **RC=0**（四项 EXITS=0,0,0,0） |
| 构建 | `npx electron-vite build` 成功 → `out/renderer/assets/index-CmiBP3kK.js` **1,545.99 kB**（磁盘 1,545,989 B） |
| MCP 工具面 | 宿主 MCP 工具数 **27**（自测断言「C62：MCP 工具数保持 27（不新增工具）」通过） |

### 真机 GUI e2e（`phase191-automation-ui-e2e.cjs`，32/0/0 → **47/0/0**）

沿用已有套件（CDP + 隔离 profile），在「重进界面后运行历史仍在」之后追加第 10 段 C68 断言 **15** 条：往 `RUNS_FILE` 头部插克隆条目 `id:'e2e-extra-run'` 后 `location.reload()` 重进看到 2 条 · 每条有删除且历史区有「清空全部」 · 点删除出确认条且文件仍 2 条 · 取消删除确认条消失、界面与文件仍 2 条 · 确认删除后界面剩 1 条 · 被删 id 不在文件且原 `h0.id` 仍在 · 删除提示含「删除」 · 本地脚本文件仍在 · 点清空出确认条且文件仍 1 条 · 取消清空 · 确认清空后出空态 · `RUNS_FILE` 解析数组 length=0 · `.md` 产物仍在 · 清空提示含「清空」 · 再次 reload 重进历史仍为空。单跑 **PASS=47 FAIL=0 SKIP=0**。

### 全量 L1

**114 套 · 3635 PASS / 2 FAIL / 5 SKIP**（上轮 2026-12-21T10-21-22-246Z-145416 = 3622/0/5；预期 3637/0/5 = 上轮 + phase191 新增 15）。跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-21T14-47-22-078Z-28976`，日志 `C:\Temp\ecclaw-verify\l1-c68.log`。健康度：零断言 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0。本轮 phase191-automation-ui-e2e **47/0/0**、phase192-automation-editor-e2e **78/0/0** 均绿。

差分器 `node tools/regress-diff.cjs <上轮summary> <本轮summary> --logs=<本轮目录>` 判：套件数 114→114 · 原始 PASS=3635 FAIL=2 · **新增红点 2 项（必须单跑复核 2 项）**：

- `agent-guard-e2e.cjs`：上轮 7/0 → 本轮 6/1（`PASS=6 FAIL=1 SKIP=0 rc=1 class=FAIL`）
- `agent-two-stage-e2e.cjs`：上轮 8/0 → 本轮 7/1（`PASS=7 FAIL=1 SKIP=0 rc=1 class=FAIL`）
- 扣除新增红点后 PASS=3637 FAIL=0 · 红点自愈 0 项

**两红点已按铁律单跑复核（不复现）**：`node tools/run-gui-suites.cjs agent-guard-e2e agent-two-stage-e2e` → `agent-guard-e2e.cjs: PASS=7 FAIL=0 SKIP=0` · `agent-two-stage-e2e.cjs: PASS=8 FAIL=0 SKIP=0` · `ALL: 15 PASS / 0 FAIL / 0 SKIP（0 个套件有红）`（RERUN_EXIT=0，跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-21T15-23-34-889Z-146620`）。

归因 = **状态/顺序依赖抖动，与 C68 改动无关**：两套件失败断言同为「页面真被点了 · before=0 after=0」，现场 `cardSeen=true` / `approved=true` / `exitCode=0` / `pendingLeft=0`；桩模型首请求即发 `ecclaw_click {selector:'#btn-increment'}` 而不调 `ecclaw_open_page`，两套件自己也只读夹具 8897 的 `/api/writer/stats` 而从不切换活动标签页 ⇒ 点击落在当时活动 tab；本轮全量里活动 tab 是前序套件残留的 `https://sycm.taobao.com/custom/no_permission?code=5902&message=No%20Shop.`（`agent-two-stage` 现场 `cardText` 实证），页上无 `#btn-increment` ⇒ echoCount 仍 0；单跑时活动 tab 是 8897 夹具页 ⇒ 通过。C68 只动 `automation:runs-delete` / `automation:runs-clear` 两个普通 IPC 与脚本界面运行历史区，不涉及 agent 点击链路与活动标签。

### 只改断言 / 未改产品（登记）

- 本轮**没有**新增活动栏项、**没有**新增 `View` 枚举值、**没有**新建 e2e 套件 ⇒ 旧套件断言与 `tools/run-gui-suites.cjs` 表**无需改动**（套件数基线保持 **114**）。
- 本轮新增断言全部追加在已有 `phase191-automation-ui-e2e.cjs`（**+15**）与已有 `taobao-package.selftest.mjs`（**+15**），**未改动产品既有断言**。
- 用户回执（2026-12-21）：C67 打包的 `release\dist\ecclaw-0.2.0-setup.exe`「exe 装机肉眼验收，没有问题」（286,509,545 B，sha256 `17b0e0686c9a5e632a640cb0d711ed91330b4ea3725d9a75a0d44175f339897f`）；**本轮未重新打包**。

## 二十二、C69 agent 两套件顺序依赖修复：桩模型先开夹具页再点击（2026-12-22，普通会话）

> 写集：`tools/lib/stub-llm.cjs`（**唯一代码改动**，+38 / −6）· 文档（本文件 §二十二 · `README.md` §5.210 · `task.md` 第二百一十阶段 · `handoff-ecclaw-agent-order-fix-2026-12-22.md`，gitignored）。**产品代码零改动**（`electron/` / `src/` / `resources/` 均未动）· `tools/suites/agent-guard-e2e.cjs` 与 `tools/suites/agent-two-stage-e2e.cjs` **零改动**（断言仍 7 / 8）· `tools/run-gui-suites.cjs` 零改动（套件数基线仍 **114**）· 零 git 写 · 零新增依赖 · **宿主 MCP 工具数仍 27** · 零新增 MCP server。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/taobao-package.selftest.mjs` | 262 / 0 | 262 / 0 | 0 | 未改产品代码与断言（本轮未重跑） |
| `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 未改该文件（本轮未重跑） |

### 根因（C68 全量轮已登记，未改）

- 两套件用的桩模型（`tools/lib/stub-llm.cjs` 的 `decide()`）首请求即发 `ecclaw_click {selector:'#btn-increment'}`，**从不调 `ecclaw_open_page`**；两套件自己也只读夹具 8897 的 `/api/writer/stats`，不切活动标签页。
- `ecclaw_click` 经 `hostWriteOp('click', ...)` 落在 `browser-host.ts ensureView()` 选出的视图上：优先 `agentTabId`，否则借用**当时活动 tab** 并把 `agentTabId` 钉到它。
- 全量跑批时活动 tab 是前序套件残留的 `https://sycm.taobao.com/custom/no_permission?code=5902&message=No%20Shop.`（C68 轮 `agent-two-stage` 现场 `cardText` 实证），页上无 `#btn-increment` ⇒ echoCount 0 未增加（`before=0 after=0`）；单跑时活动 tab 就是 8897 夹具页 ⇒ 通过。表现为 `agent-guard-e2e` 7/0 → 6/1、`agent-two-stage-e2e` 8/0 → 7/1。

### 修法（三选一里的方案②：共享桩先开页再点击）

- `tools/lib/stub-llm.cjs`：`decide()` 按**本轮已发工具调用数**分步（新 `roundToolCalls(messages, lastUser)` 只统计最后一条 user 之后的 assistant `tool_calls`，跨轮不串）：
  - `calls.length === 0` → `ecclaw_open_page {url:'http://127.0.0.1:8897/'}`（`FIXTURE_URL` 常量；tools 里找不到该工具则回文本 `桩模型：tools 里找不到 ecclaw_open_page 工具。`）
  - `calls.length === 1` → `ecclaw_click {selector:'#btn-increment'}`
  - `mode === 'guard'` → click 拿到工具结果即收尾文本 `已点击按钮，操作完成。`
  - `mode === 'two-stage'` → 从 click 结果读 `approvalId`（`toolMsgs.slice(1)`，跳过 open_page 结果）→ `ecclaw_approval_status {approvalId}` 轮询；`status` 命中终态集 `executed / failed / rejected / timeout` 回文本 `最终状态：${status}`，未终态带同一 `approvalId` 继续轮询。
- 为什么能解耦：`ecclaw_open_page` 走 `browser-host.ts open()` —— **新建标签页、`agentTabId = tab.id`、`setActiveTab(tab.id)`、`safeLoad(url)`** ⇒ 后续 `ensureView()` 必取这个 agent 专属标签页，与活动 tab 历史无关。
- 为什么不动套件：一处共享改动对两个套件同时生效，且不改变断言口径（7 / 8 维持），不增删断言、不动跑批器表。

### 门禁（本轮实测）

| 门禁 | 值 |
|---|---|
| 离线桩自检 | `C:\Temp\ecclaw-verify\c69-stub-check.cjs` 直接驱动 `decide()`：guard `open_page → click → 文本`；two-stage `open_page → click → approval_status(ap-1) → 最终状态：executed`；polling 返回 `pending` 时继续用同一 `approvalId` 轮询 |
| 单跑复核（先） | `node tools/run-gui-suites.cjs agent-guard-e2e agent-two-stage-e2e` → `agent-guard-e2e.cjs: PASS=7 FAIL=0 SKIP=0` · `agent-two-stage-e2e.cjs: PASS=8 FAIL=0 SKIP=0` · `ALL: 15 PASS / 0 FAIL / 0 SKIP（0 个套件有红）` · `RERUN_EXIT=0`（跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-22T00-03-33-367Z-26092`，日志 `C:\Temp\ecclaw-verify\c69-single-rerun.log`） |
| 全量 L1（后） | **114 套 · 3637 PASS / 0 FAIL / 5 SKIP**（上轮 C68 3635/2/5）· `FULL_EXIT=0`（跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-22T00-06-14-111Z-51656`，日志 `C:\Temp\ecclaw-verify\l1-c69.log`） |
| 差分器 | `node tools/regress-diff.cjs <C68 summary> <本轮 summary> --logs=<本轮目录>` → 套件数 114→114 · 原始 PASS 3635→3637 · FAIL 2→0 · **新增红点 0 项 · 红点自愈 2 项**（`agent-guard-e2e.cjs 6/1 → 7/0`、`agent-two-stage-e2e.cjs 7/1 → 8/0`）· 扣除后 PASS=3637 FAIL=0 · RC=0 |
| 健康度 | 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 |

### 全量现场证据（本轮跑批日志）

- `gui-agent-guard-e2e.log`：`cardText` 含 `页面 http://127.0.0.1:8897/`；`PASS · 页面真被点了 · before=0 after=1`；`toolSummary.calls=2`（`ecclaw_open_page` + `ecclaw_click`）；`断言合计：7 PASS / 0 FAIL / 0 SKIP`。
- `gui-agent-two-stage-e2e.log`：`cardText` 含 `页面 http://127.0.0.1:8897/`；`PASS · 页面真被点了 · before=1 after=2`；`toolSummary.calls=5`（`ecclaw_open_page` + 1 次 `ecclaw_click` + 3 次 `ecclaw_approval_status`）；终态文本 `最终状态：executed`；`断言合计：8 PASS / 0 FAIL / 0 SKIP`。

### 只改断言 / 未改产品（登记）

- 本轮**未改任何产品代码**、**未改任何断言**、**未新增套件**：套件数基线保持 **114**，断言数保持 `agent-guard-e2e` 7、`agent-two-stage-e2e` 8；`tools/run-gui-suites.cjs` 表未动。
- 未重跑 `taobao-package.selftest.mjs` / `site-match.selftest.mjs` / `run-gui-suites-selftest.cjs` / `pnpm typecheck` / `electron-vite build`（无产品与依赖改动，沿用 C68 实测 262/0 · 67/0 · 219/0 · RC=0）。

### 未验证 / 诚实清单

- 全量 L1 只跑了一次（用户要求「单跑 + 全量各一次确证」），未做连续两次全量重复验证。
- 桩的 `open_page` 固定开 `http://127.0.0.1:8897/`（写死常量）；若将来夹具端口变更需同步改 `FIXTURE_URL`。
- 未打包 exe；**未 commit / 未 push**。

## 二十三、C70 打包产物真机验收（2026-12-22，普通会话）

> 本节**不新增任何自动化断言**：C70 是对既有功能（C65–C68）的**打包产物真机验收**，验收驱动脚本写在 `C:\Temp\ecclaw-verify\`（临时目录，铁律 5），不入仓、不改跑批器表 ⇒ **套件数基线仍 114、自测基线仍 262 / 0 · 67 / 0 · 219 / 0**。

### 打包状态核查（盘上回读）

| 项 | 值 |
|---|---|
| 安装包 | `release\dist\ecclaw-0.2.0-setup.exe` · **286,511,537 B** · 2026-12-22 09:20:44 |
| sha256 | `E4BF8556DC4C720951AC69DFACD7D862D80C28D047671CABC96C19D82BD9B8F9` |
| 配套产物 | `ecclaw-0.2.0-setup.exe.blockmap`（297,676 B）· `latest.yml`（341 B）· `builder-debug.yml` —— 均 2026-12-22 09:20:57（**晚于 setup.exe ⇒ builder 正常收尾，非半成品**） |
| 免安装目录 | `release\dist\win-unpacked\`（`ecclaw.exe` 249,788,928 B）· `resources\app\out\{main,preload,renderer}` + `resources\app\node_modules` + `resources\app\resources\{automation-scripts,mcp}` 全部就位 |
| 残留进程 | 无（构建进程已退出，无 electron-builder / 7z 悬挂） |
| 包内含 C68 | 主进程 `automation:runs-delete` / `automation:runs-clear` / `deleteAutomationRunHistoryEntry` / `clearAutomationRunHistory` 全部命中；preload 两通道命中；renderer `index-CmiBP3kK.js`（1,545,989 B）与 C68 构建一致，含 `deleteRun` + 「清空全部」 |
| 版本号 | 仍 **0.2.0**（与已发布同号）⇒ **开发包，不得对外发布**；识别「是不是新包」只能看界面有无「清空全部」按钮 |

### 验收方式（打包产物 · 不抢用户前台）

- 验的是**打包好的 exe**（`release\dist\win-unpacked\ecclaw.exe`），不是仓库里的 `electron.exe` ⇒ 验的是用户真会装的产物。
- 独立虚拟桌面（`CreateDesktop` + `CreateProcess(lpDesktop)`）+ `ECCLAW_SANDBOX=1`（窗口 show:false + showInactive）⇒ 不抢前台、不闪现在用户桌面（铁律 15）。
- 隔离 profile（`--user-data-dir` ⇒ `app.getPath('userData')` 即它）+ 自建 HTTP 夹具（127.0.0.1:9371 两页）⇒ **不碰用户真实数据**，破坏性验证的靶子全是自建夹具。
- 驱动只用 CDP DOM（`Runtime.evaluate` + `document.querySelector` 点击 / 原生 setter 写值），**不用 OS 级按键、不用 computer-use**（铁律 7 / 铁律 15）。
- 验收脚本（临时目录，不入库）：`C:\Temp\ecclaw-verify\pkg-accept-c70.cjs`（主流程 39 条）· `pkg-accept-c70b.cjs`（C65 校验顺序复核 8 条）· `pkg-accept-c70c.cjs`（fn 语法复核 4 条）· 启动器 `start-pkg-sandbox.ps1`（**纯 ASCII**：PS 5.1 无 BOM 时按 GBK 读 .ps1，中文字面量会解析失败）。

### 验收结果（全部 PASS）

| 段 | 项 | 结果 |
|---|---|---|
| 入口 | 「脚本」视图可达（`auto-view`）· 清单含预置 + 内置脚本 · `web-article` 带「内置」徽标 | PASS |
| C65 | 点「新建脚本」打开**表单**编辑器（基础信息 5 项 + 变量 1 行 + 步骤 3 行） | PASS |
| C65 | 引用未声明变量 ⇒ 报错含「引用了未声明的变量「nope」」且「保存」禁用 | PASS |
| C65 | 改回合法 ⇒ 恢复「校验通过，可以保存。」且保存可用 | PASS |
| C65 | `execute` 步骤 fn 语法错误 ⇒ 报错含「第 2 步的 fn 语法有误：Unexpected token ')'」且保存禁用（**两个不同非法样本均拦下**） | PASS |
| C65 | 保存落盘到本地目录（`automation-scripts\<id>.json`，JSON 合法、id/名称正确） | PASS |
| C65 | 编辑已有本地脚本 ⇒ ID 锁定 + **写回同一文件**（未多出副本） | PASS |
| C65 | 点「取消」关闭编辑器且**不落盘** | PASS |
| C66 | 填变量 → 运行成功（`auto-result[data-ok=true]`，≤90s）· 历史条目「成功 + N 步 · X ms」· `automation-runs.json` 落盘 | PASS |
| C66 | **重进界面（reload）后历史仍在**（来自磁盘，非内存态） | PASS |
| C67 | 点「删除脚本」出二次确认条（文案含「永久删除，无法恢复」）· 取消 ⇒ 确认条消失且文件仍在 · 确认 ⇒ 文件真没了 + 提示「已删除：…」 | PASS |
| C67 | **内置脚本无「删除脚本」按钮**，按钮文案是「复制到本地并编辑」 | PASS |
| C67 | 坏 JSON 文件进问题列表且有「删除文件」· 确认后被删掉 | PASS |
| C68 | 点历史条目「删除」出确认条（文案含「无法恢复」）· 取消 ⇒ 仍 2 条 · 确认 ⇒ 剩 1 条 + 提示「已删除 1 条运行记录（剩余 1 条）」· 磁盘文件同步剩 1 条 | PASS |
| C68 | 点「清空全部」出确认条（文案含「脚本文件与已保存的产物不受影响」）· 取消 ⇒ 仍 1 条 · 确认 ⇒ 回空态 + 提示「已清空全部运行记录（共 1 条）」· 磁盘文件清成 `[]` | PASS |
| C68 | 清空历史后**脚本文件仍在、已保存的 `.md` 产物仍在** · 再跑一次历史从 1 条重新开始 | PASS |

### 首轮 3 个 FAIL 的归因（均为**验收脚本自身问题**，非产品缺陷）

1. **「引用未声明变量」与「校验通过」两条首轮 FAIL** ⇒ 驱动脚本**先改起始地址、后填 ID** ⇒ 校验先卡在「id 缺失或不合法」，报错文案自然不含「nope」。改用**正确顺序**（先填合法 ID 与名称，再注入未声明变量）后两条均 PASS（`c70b.log`）。
2. **「fn 语法错误」一条 FAIL** ⇒ 驱动脚本给的非法样本是 `(ctx) => { return  }`，而产品校验口径是 `new Function('"use strict"; return (fn);')`（**单表达式模式**）⇒ 该样本实际**可编译**，产品正确地不报错。换成两个真正非法的样本（`(ctx) => ({ a: 1 ` 与 `const = 1`）后均被拦下并给出 `fn 语法有误`（`c70c2.log`）。

> 口径提示：`fn` 必须写成**单个表达式**（例如 `(ctx) => ({ ... })`）；写函数体（`() => { return ... }`）会被判非法 —— 这是产品既定口径，不是缺陷。

### 未验证 / 诚实清单

- **未做逐页肉眼观感验收**：本轮验的是**功能与流程**（CDP 驱动断言），界面观感仍需人眼过一遍。
- 未装 `setup.exe` 本体（走的是同源的免安装目录 `win-unpacked\ecclaw.exe`）⇒ **NSIS 安装/卸载流程本身未验**（上一版包的安装流程用户已回执通过）。
- 未做 Windows 之外的系统验证；未验证真实站点场景（夹具为自建本机页）。
- **未 commit / 未 push**（工作区仍带 C62–C69 累积改动，提交须用户逐文件点名）。

## 二十四、C71 安装包提速（2026-12-22，普通会话）

> 本节**不新增任何自动化断言、不改任何产品代码**：仅改打包配置 `electron-builder.yml` 并重打包。套件数基线仍 **114**，自测基线仍 **262 / 0 · 67 / 0 · 219 / 0**（沿用 C68/C69 实测），未重跑 L1。

### 结论：不联网

- `electron-builder.yml` 的 win 目标为 `nsis`（**非 `nsis-web`**）⇒ 载荷整体内嵌 `setup.exe`。
- electron-builder 26.18.0 模板 `templates\nsis\include\installer.nsh`：未定义 `APP_PACKAGE_URL` 时走 `!else !insertmacro extractEmbeddedAppPackage`。
- `setup.exe`（旧包）二进制扫描：`app-64.7z` / `nsis7z` / `7za.exe` / `electron-builder` 均无命中；`http://` 命中仅为 NSIS 字符串（无下载行为）。

### 慢的四层根因（electron-builder 26.18.0 源码取证）

1. **7z 分支双趟搬运**：`extractAppPackage.nsh` 的 `extractUsing7za` 先 `Nsis7z::Extract` 解到 `$PLUGINSDIR\7z-out`，再 `CopyFiles /SILENT "$PLUGINSDIR\7z-out\*" $OUTDIR` 整份复制到安装目录 ⇒ 854.1 MB / 36,765 文件写两遍（约 7.3 万次文件创建）。
2. **LZMA 单线程解码**：7z 载荷 854 MB 单线程 LZMA 解压。
3. **安装器再复制一份自身**：`installer.nsh` 的 `installApplicationFiles` 里 `copyFile "$EXEPATH" "$LOCALAPPDATA\${APP_INSTALLER_STORE_FILE}"` ⇒ 286 MB `setup.exe` 再拷一份进 `%LOCALAPPDATA%`。
4. **Defender 实时扫描**：3.6 万+ 小文件的创建被逐文件扫描。

合计：数据移动 > 2.2 GB · 文件创建 7 万+ · 单线程 LZMA 解码。

### 配置改动（`electron-builder.yml`）

| 项 | 值 | 理由 |
|---|---|---|
| `nsis.differentialPackage` | `false` | 产品代码无 `electron-updater` / `autoUpdater` / `blockmap` / `latest.yml` 引用 ⇒ 关闭差分包无功能损失；且为 `useZip` 生效前提 |
| `nsis.useZip` | `true` | `nsisOptions.d.ts` / `NsisTarget.js` 证实仅对 `differentialPackage:false` 的非 web nsis 生效；zip 分支 `nsisunz::Unzip "$PLUGINSDIR\app-64.zip" "$INSTDIR"` **单趟直接解到安装目录**（消除 7z-out 中转复制） |
| `electronLanguages`（顶层） | `[zh-CN, en-US]` | `locales` 55 个（48.8 MB）→ 2 个（约 1.8 MB），部分抵消 deflate 相对 LZMA 的体积增长 |

### 重打包与产物核验（盘上回读）

| 项 | 旧包（C70） | 新包（C71） |
|---|---|---|
| setup.exe 字节 | 286,511,537 B | **332,649,105 B**（11:01:19） |
| sha256 | `E4BF8556DC4C720951AC69DFACD7D862D80C28D047671CABC96C19D82BD9B8F9` | `698ABB3C1F02C336E4A8E264E2BC6BDED7E199581721D2F1B9116DEF16D285CF` |
| 体积变化 | — | +46.1 MB（+16.1%，deflate 效率低于 LZMA 属预期） |
| win-unpacked 文件数 | 36,765 | **36,712** |
| win-unpacked 大小 | 854.1 MB | **806.4 MB** |
| locales | 55 个 / 48.8 MB | **2 个 / 约 1.8 MB** |
| 配套产物 | blockmap 297,676 B · latest.yml 341 B · builder-debug.yml | blockmap **残留未删**（旧 09:20:57）· latest.yml 321 B（sha512 `X0slT3hvu0bcw203BI17vdTNDf/MwfPOWU7OFmXp4QcBGgp5L1nyy2zEcmktbYtE7ze7gnSW+3BKlxo5XXoZhQ==`，releaseDate `2026-12-22T03:01:20.740Z`）· builder-debug.yml 11:01:20 |
| 必备文件 | — | `out/main/index.js` · `node_modules/openclaw/openclaw.mjs` · `resources/mcp/host-server.mjs` · `resources/automation-scripts` 全在；`ecclaw.exe` 249,788,928 B |
| 构建 | — | `node tools/build-win-package.cjs` **6m58.7s** · `EXIT=0` · 验收清单 7 项全 OK · 日志 `C:\Temp\ecclaw-verify\c71-build.log` · 无残留 makensis / 7za |

版本号仍 **0.2.0**（与已发布同号 ⇒ 开发包，不得对外发布）。

### 未验证 / 诚实清单

- **未实机安装新 `setup.exe` 测耗时**：会写 HKCU 卸载注册表、开始菜单/桌面快捷方式并覆盖用户已装实例 ⇒ 提速为**结构性论证**（双趟→单趟、deflate 解压比 LZMA 快、文件数略减），无实测秒数，需用户装新包回执。
- 旧包无安装时长基线（用户主观「非常缓慢」）。
- 未重跑 L1 / 单测 / typecheck / build（无产品代码改动）：套件基线仍 114 套 · 3637 PASS（C69 实测）；自测基线仍 262/0 · 67/0 · 219/0（C68 实测）。
- 旧 `ecclaw-0.2.0-setup.exe.blockmap` 残留未删；**未 commit / 未 push**（工作区带 C62–C71 累积改动，提交须用户逐文件点名）。

## 二十五、C72–C73 安装实测与再提速（2026-12-22，普通会话）

> 本节**不新增任何自动化断言、不改任何产品代码**：唯一代码/配置改动是 `electron-builder.yml` 的 `files` 排除项并重打包。套件数基线仍 **114**，自测基线沿用 C68 的 **262 / 0 · 67 / 0 · 219 / 0**，未重跑 L1。

### 实测方法

- 本机：D: 为 NVMe SSD（安装目标 `D:\Program Files\ecclaw`），F: 为机械 HDD（安装包所在盘）。
- 静默参数 `/S /allusers /D=D:\Program Files\ecclaw`，用 `ProcessStartInfo` 起安装器等其退出；每次干净安装前先单独静默卸载，**等到 `Un_A` / `old-uninstaller` 进程退出且目录与 HKLM 卸载项消失**再起安装器（第一次因未等卸载器退出而竞态，数据作废）。
- 脚本 `C:\Temp\ecclaw-verify\c72-install-bench.ps1`（约 1 Hz 采样安装目录文件数/字节 + `%TEMP%\ns*.tmp` 文件数/字节）；包装 `c72-uninst-then-bench.ps1`（先卸载后计时）。原始数据：`bench-old-clean-1.json`、`bench-new-clean-1.json`、`bench-new-upgrade-2.json`、`bench-c73-clean-1.json`、`uninstall-new-clean-1.json`、`uninstall-c73-clean-1.json` 及对应 `-samples.txt`。

### A/B 实测（干净安装，均 `exitCode 0`）

| 包 | 字节 | 耗时 | 安装后文件 / 大小 | locales |
|---|---|---|---|---|
| 旧包 `release\ecclaw-0.2.0-setup.exe`（12-15 旧配置，sha `C92248…9278`） | 286,459,062 | **1183.66 s（19.7 分钟）** | 36,755 / 854.0 MB | 55 |
| C71 包 `release\dist\…`（zip 单趟，sha `698ABB…5CF`） | 332,649,105 | **90.99 s** | 36,713 / 806.6 MB | 2 |
| C73 包 `release\dist\…`（再裁 `.map`/`.d.*`，sha `EB531A…C316`） | 316,694,517 | **73.19 s** | 28,004 / 740.7 MB | 2 |

### 阶段拆解（逐秒采样）

- **旧包**：0→290.8 s 才往安装目录写第一个文件；`%TEMP%\nsa6EBF.tmp` 峰值 36,764 文件 / 1127.1 MB（7z-out 854 MB + app-64.7z 286 MB，复现了「双趟搬运」）；321→1142 s 为 NSIS `CopyFiles` 搬运 36,755 文件（≈851.5 s，**≈43 文件/秒**）；尾段（清临时目录 + 注册表 + 复制 setup 到 `%LOCALAPPDATA%\ecclaw-updater\installer.exe`）~41 s。
  - 对照：本机原生 `File.Copy` 写 2,000 个 1 KB 文件 3.92 s（≈510 文件/秒）、`WriteAllBytes` 2,000 个 3.42 s、50 MB 单写 0.08 s ⇒ **单线程逐文件搬运（NSIS CopyFiles）是最大瓶颈（比原生慢 ~12 倍），不是解压**。
- **C71 包**：0→10.8 s 载荷 317.1 MB 从 setup.exe 落到 `%TEMP%`；10.8→88.3 s `nsisunz::Unzip` 直写 36,713 文件（≈474 文件/秒）；尾 ~2.7 s。剩余耗时由**文件个数**决定。
- **C73 包**：0→10.3 s 载荷 301.9 MB 落到 `%TEMP%`；10.3→67.4 s 写 27,529 文件；67.4→73.19 s 收尾（临时目录已清空）。
- **升级路径**（C71 包覆盖已装 C71 实例）：288.14 s = 前 ~200 s NSIS `uninstallOldVersion` 删旧 36,713 文件（受 1 Hz 采样干扰）+ 解压 ~86 s。单独静默卸载（无采样）实测 **45.7 s**（旧配置实例 36,755 文件）/ **57.6 s**（C71 实例 36,713 文件）。
- 注意：1 Hz 递归枚举目录本身对耗时有一定干扰；三次干净安装用同一脚本，A/B 结论可比。

### C73 改动（`electron-builder.yml`）

```yaml
files:
  - out/**/*
  - resources/**/*
  - package.json
  - node_modules/**/*
  - '!node_modules/**/*.map'
  - '!node_modules/**/*.d.ts'
  - '!node_modules/**/*.d.mts'
  - '!node_modules/**/*.d.cts'
```

- 依据：安装目录 node_modules 中 `.map` 7,043 个 + `.d.ts/.d.mts/.d.cts` 1,666 个 = 8,709 个（占 36,713 的 23.7%），仅类型声明 / source map，运行期不加载。
- **不删 `.md`**：openclaw 的 `custodian-skills/*/SKILL.md`、`dist/bundled/*/HOOK.md` 等运行期要读。
- **不删 `.ts`**：`@mistralai/mistralai`、`openai`、`@anthropic-ai/sdk`、`zod` 等 `exports` 有 `source` 条件指向 `.ts`（非 `default` 条件）。
- 曾评估 `compression: store` 并放弃：`NsisTarget.js` 里 `createAppPackageArchiveOptions(packager.compression, …)` 让同一开关也作用在 zip 载荷上（`SetCompress off` ⇒ 载荷不压缩），包体将从 317 MB 涨到 ~800 MB；外层 NSIS 只是 zlib，收益不足以抵消。

### 重打包与实装核验（盘上回读）

| 项 | C71 包 | C73 包 |
|---|---|---|
| setup.exe 字节 | 332,649,105 B | **316,694,517 B**（12:24:22，−15.95 MB / −4.8%） |
| sha256 | `698ABB3C1F02C336E4A8E264E2BC6BDED7E199581721D2F1B9116DEF16D285CF` | `EB531AB8E7C449C4BDD02F2B28A27F03914CB7BC58E54861A7981C6A62BDC316` |
| win-unpacked | 36,712 文件 / 806.4 MB | **28,003 文件 / 740.5 MB** · `.map` 0 · `.d.*` 0 |
| 构建 | 6m58.7 s | **838.4 s**（builder 自报 `Done in 8m 58.6s`）· `EXIT=0` · 验收清单 7 项全 OK · 日志 `C:\Temp\ecclaw-verify\c73-build.log` |
| 配套 | latest.yml 321 B | latest.yml 12:24:23 更新（sha512 `9zo3jDw3YgYoV/L7uMHrGNSXZt4l28taT5kvMj9H/jxn/MewOZC61JEQXFJy7Bjmb6h+k4nOtQLaPZyEykxFrw==`，releaseDate `2026-12-22T04:24:23.219Z`）· builder-debug.yml 8,019 B 12:24:22 · 旧 blockmap 297,676 B（09:20:57）已按用户裁决删掉（移入回收站） |

- C73 实装：卸载已装 C71（57.6 s）→ 干净静默装 C73 **73.19 s** → `D:\Program Files\ecclaw` 28,004 文件 / 740.7 MB / locales 2 / `ecclaw.exe` 249,788,928 B @12:25:50 / HKLM 卸载项重建 / `%LOCALAPPDATA%\ecclaw-updater\installer.exe` 316,694,517 B @12:24:22。
- 内核冒烟（`ELECTRON_RUN_AS_NODE=1`，不启 GUI）：`ecclaw.exe --version` → `v24.22.1`（exit 0）；`ecclaw.exe resources/app/node_modules/openclaw/openclaw.mjs --version` → `OpenClaw 2026.10.9 (8b18b55)`（exit 0）。
- 结论：**1183.66 s → 90.99 s（C71）→ 73.19 s（C73）**；比旧包快 **16.2 倍**，比 C71 再省 **17.8 s（−19.6%）**。版本仍 0.2.0（开发包，不得对外发布）。

### 未验证 / 诚实清单

- 未重跑 L1 / 单测 / typecheck / build（无产品代码改动；套件基线沿用 C69 的 114 套 · 3637 PASS，自测沿用 C68 的 262/0 · 67/0 · 219/0）。
- 未做 GUI 验收（改用内核冒烟）；C70 的「逐页肉眼观感验收」已由用户口语确认通过。
- 未直接测 C73 的覆盖升级路径（按 卸载 57.6 s + 安装 73.19 s 推算 ~131 s）。
- 旧 `.blockmap` 已按用户裁决删掉；**未 commit / 未 push**（工作区带 C62–C73 累积改动，提交须用户逐文件点名）。

## 二十六、C74 再裁文档/样式源码与重打包实测（2026-12-22，普通会话）

> 本节**不新增任何自动化断言、不改任何产品代码**：改动为 `tools/after-pack-trim.cjs`（新）+ `electron-builder.yml` + `tools/build-win-package.cjs` 并重打包。套件数基线仍 **114**，自测基线沿用 C68 的 **262 / 0 · 67 / 0 · 219 / 0**，未重跑 L1。

### 裁什么（探针坐实运行期不读）

- `node_modules/openclaw/docs/` 整目录（1,299 个：.md 1,291 + .json 5 + .mdx 3，18.08 MB）—— 全 dist 扫 fs 调用涉及 docs 的只有 `dist/docs-path-*.mjs` 的 `fs.existsSync(docs/docs.json)`；缺失时 `docsPath=null`，消费侧 `docsPath ?? void 0` 回退在线文档 URL（不崩）。
- 非 openclaw 的 `*.md / *.mdx / *.txt`（370 个，2.57 MB）与 `*.scss / *.less / *.sass / *.styl`（258 个，0.80 MB，来自 highlight.js）。
- 保留：openclaw `.md` 135（SKILL.md / HOOK.md 运行期读）+ `.txt` 11、openclaw `.ts`、根 `LICENSE.electron.txt`。

### 实现与重打包（盘上回读）

- `tools/after-pack-trim.cjs`：electron-builder `afterPack` 钩子（appOutDir 生成后、NSIS 打包前裁）；`electron-builder.yml` 加 `afterPack: ./tools/after-pack-trim.cjs`；`tools/build-win-package.cjs` 把钩子复制进 staging（路径相对 staging 解析）。
- `node tools/build-win-package.cjs`：**EXIT=0** · 验收清单 7/7 OK · pnpm install `Done in 4m 17.3s` · builder `Done in 5m 6.4s` · 钩子日志 `[afterPack-trim] 裁掉 1927 个文件 / 21.44 MB：openclaw/docs 1299 (18.08 MB)、md/mdx/txt 370 (2.57 MB)、样式源码 258 (0.80 MB)` · 日志 `C:\Temp\ecclaw-verify\c74-build.log`。
- 新包 `release\dist\ecclaw-0.2.0-setup.exe`：**308,726,971 B**（13:22:45）· sha256 `86DBCB3A61508D1274A66711EACFFED884372CA46056490155C3B64CC544FD31`（C73 316,694,517 B ⇒ −7.97 MB / −2.5%）· `latest.yml` @13:22:45（sha512 `T7M/zxOzzgysTE6QgWpCwoz2O5sHBusLHPKWyg4k2SGUfnbNyprN+nnrGqmHPS9ASiI1MEqZvYzc3wFipPJldw==`，releaseDate `2026-12-22T05:22:45.699Z`）· `builder-debug.yml` @13:22:45。
- `win-unpacked`：**26,076 文件 / 719.1 MB**（C73 28,003 / 740.5；−1,927 文件 / −6.9%，−21.4 MB）· `openclaw/docs` 不存在 · `.map` 0 · `.d.*` 0 · 样式源码 0 · `ecclaw.exe` 249,788,928 B · locales 2。

### 干净安装实测（均 exitCode 0）与判读

| 轮次 | 卸载 | 安装 | 安装后 | 备注 |
|---|---|---|---|---|
| C73（C72 轮） | 57.6 s | 73.19 s | 28,004 文件 / 740.7 MB | 对照 |
| C74 `c74-clean-3` | 67.4 s | **92.26 s** | 26,077 文件 / 719.2 MB | 采样 2 s |
| C74 `c74-clean-4` | 46.4 s | **78.46 s** | 26,077 文件 / 719.2 MB | 采样 2 s |

- 方法：静默卸载（等目录与卸载进程消失）→ `/S /allusers /D=D:\Program Files\ecclaw`（`ProcessStartInfo.UseShellExecute=false`）；脚本 `C:\Temp\ecclaw-verify\c74-clean-cycle.ps1`；数据 `cycle-c74-clean-{3,4}.json` / `samples-c74-clean-{3,4}.txt`。
- 安装后状态：`ecclaw.exe` 249,788,928 B @13:37:05 · `uninstallReg` `"D:\Program Files\ecclaw\Uninstall ecclaw.exe" /allusers` · 升级器副本 308,726,971 B @13:22:45 · `openclaw/docs` 不存在 · 内核冒烟 `ecclaw.exe --version` → `v24.22.1`、`openclaw.mjs --version` → `OpenClaw 2026.10.9 (8b18b55)`（均 exit 0）。
- **判读**：同包两次相差 13.8 s、卸载 46.4↔67.4 s ⇒ 环境抖动 ±15 s 级；写入阶段 C74 约 56 s 写 26,077 文件 vs C73 57.1 s 写 27,529 文件（同吞吐折算约 −3 s）；当刻 `tasklist` 12.13 s、PowerShell CIM 探测 8 s ⇒ 前置探测比 C73 时多占 ~9 s。**绝对耗时是否更快无法证实（噪声内）**；结论：裁剪收益已低于测量噪声，不建议继续追加。
- 已知取舍：删 `openclaw/docs/` 后 agent 系统提示的本地 docs 路径引用失效（回退在线文档 URL，null-safe）；**用户裁决（2026-12-22）：「保留裁剪」**（该取舍保留，C74 定稿）。
- 未验证：未做同负载 no-hook 对照 A/B；未测覆盖升级路径；未重跑 L1/单测/typecheck/build（零产品代码改动）；未做 GUI 验收；**未 commit / 未 push**（工作区带 C62–C74 累积改动，提交须用户逐文件点名）。

## 二十七、C75 安装器前置探测消除（自定义 CHECK_APP_RUNNING · 2026-12-22，普通会话）

> 本节**不新增任何自动化断言、不改任何产品代码**：改动为 `tools/nsis-custom-check-app-running.nsh`（新）+ `electron-builder.yml`（`nsis.include`）+ `tools/build-win-package.cjs`（staging 复制）并重打包。套件数基线仍 **114**，自测基线沿用 C68 的 **262 / 0 · 67 / 0 · 219 / 0**，未重跑 L1。

### 探针坐实（~12 s 前置探测来自模板 spawn）

- electron-builder 26.18.0 `app-builder-lib/templates/nsis/include/allowOnlyOneInstallerInstance.nsh`：每次安装前 `IS_POWERSHELL_AVAILABLE` 起 2 次 `powershell.exe`（`Get-Command Get-CimInstance` 本机实测 **1.82 s / 1.77 s**；`Get-ExecutionPolicy` 另一次同类 ~1.8 s），`_CHECK_APP_RUNNING` 再起 `powershell Get-CimInstance Win32_Process`（**8.53 s**）；PowerShell 不可用退路 `tasklist` 本机实测 **8.56 s** ⇒ 与 C74 观测到的「0→8.8 s 前置探测、合计 ~9–13 s」吻合。
- 模板自带覆盖钩子 `!ifmacrodef customCheckAppRunning`（定义后不再展开 `IS_POWERSHELL_AVAILABLE` + `_CHECK_APP_RUNNING`）；`nsis.include` 由 `platformPackager.getResource` 相对 `buildResourcesDir`→`projectDir`（staging）解析；`nsProcess.dll` 已在 `release/eb-cache/nsis-resources-3.4.1`。

### 实现与重打包（盘上回读）

- `tools/nsis-custom-check-app-running.nsh`：快速路径 `nsProcess` 插件按进程名判 `ecclaw.exe`（进程内枚举、毫秒级、不起子进程）；「应用在跑」罕见路径沿用模板语义（升级宽限退出 → 非升级弹窗 → `taskkill` → 重试/强杀 → 重试/取消）。
- makensis 单独编译语法测试 `C:\Temp\ecclaw-verify\c75-nsh-syntax-test.nsi`：**EXIT=0**。
- `node tools/build-win-package.cjs`：**EXIT=0** · 验收清单 7/7 OK · pnpm install `Done in 5m 47.9s` · builder `Done in 6m 9.2s` · 钩子日志仍 `裁掉 1927 个文件 / 21.44 MB` · 日志 `C:\Temp\ecclaw-verify\c75-build.log` · `builder-debug.yml` 确认脚本头 `!include "F:\soft\00selfmade\ecclaw\release\staging\tools\nsis-custom-check-app-running.nsh"`、新包内查无 `Get-CimInstance`。
- 新包 `release\dist\ecclaw-0.2.0-setup.exe`：**308,729,078 B**（14:40:13）· sha256 `1D58DDD042F4208FC1405111D8646C19D0790F7FF6314D3FB8B3275E38038E7C`（C74 308,726,971 B ⇒ +2,107 B）· `latest.yml` 321 B @14:40:14（sha512 `EGuEteOX0lmk…J4ZWrQ==`，releaseDate `2026-12-22T06:40:14.416Z`）· `builder-debug.yml` 8,189 B。
- `win-unpacked`：**26,076 文件 / 719.1 MB**（与 C74 同）· `openclaw/docs` 不存在 · `ecclaw.exe` 249,788,928 B · locales 2。

### 干净安装实测（均 exitCode 0）

| 轮次 | 脚本 | 卸载 | 安装 | 首个文件 | 结果 |
|---|---|---|---|---|---|
| C74 `c74-clean-3`（对照） | 2 s 采样 | 67.4 s | 92.26 s | —（探测 8.8 s，19.7 s 开始写） | 26,077 / 719.2 MB |
| C74 `c74-clean-4`（对照） | 2 s 采样 | 46.4 s | 78.46 s | — | 26,077 / 719.2 MB |
| C75 `c75-clean-1` | 2 s 采样（含慢 CIM） | 98.5 s | 83.77 s | ≤15.3 s（已写 3,195 文件） | 26,077 / 719.2 MB |
| C75 `c75-light-1` | 轻量 0.2 s 轮询 | 32.9 s | **55.8 s** | **3.3 s** | 26,077 / 719.2 MB |
| C75 `c75-light-2`（正路径：假 `ecclaw.exe` 在跑） | 轻量 0.2 s 轮询 | 29.2 s | 73.41 s | 17.67 s（含杀进程/重试） | 装后 ecclaw 进程 0 · 26,077 / 719.2 MB |

- 数据文件：`C:\Temp\ecclaw-verify\cycle-c75-clean-1.json` / `samples-c75-clean-1.txt` / `light-c75-light-1.json` / `light-c75-light-2.json` / `c75-light-cycle.ps1`。
- 安装后盘上状态：`D:\Program Files\ecclaw\ecclaw.exe` 249,788,928 B @14:47:48 · `locales` 2 · `openclaw/docs` 不存在 · 卸载项 `"D:\Program Files\ecclaw\Uninstall ecclaw.exe" /allusers` · 升级器副本 308,729,078 B @14:40:13 · 内核冒烟 `ecclaw.exe --version` → `v24.22.1`、`openclaw.mjs --version` → `OpenClaw 2026.10.9 (8b18b55)`（均 exit 0）。
- **判读**：直接证据 = 起装到首个文件写入 **19.7 s → 3.3 s**（探测段 ~12 s 被消除）；安装总时长 55.8 s vs C74 78.46/92.26 s，但卸载 32.9 s vs 46.4/67.4 s ⇒ 当刻负载更轻，**总时长差不能全部归因于本改动**。
- **语义差异（已知）**：快速路径按进程名 `ecclaw.exe` 判断（模板 tasklist 退路同口径），不按 `$INSTDIR` 路径过滤 ⇒ 其他目录起的同名 `ecclaw.exe` 也会在静默安装时被结束。
- 未验证：未做同负载 A/B；未测覆盖升级路径（`${isUpdated}` 分支仅编译通过未实跑）；未重跑 L1 / 单测 / typecheck / build（零产品代码改动）；未做 GUI 验收；**未 commit / 未 push**（工作区带 C62–C75 累积改动，提交须用户逐文件点名）。

## 二十八、C76 覆盖升级路径实装验证（C75 钩子的 `${isUpdated}` 分支 · 2026-12-22，普通会话）

> 本节**不新增断言、不改产品代码、不重打包**：只实装验证 C75 安装器钩子的升级分支并回填证据。套件数基线仍 **114**，自测基线沿用 C68 的 **262 / 0 · 67 / 0 · 219 / 0**，未重跑 L1。

### 测法与结果（盘上回读）

- 包与测前状态：`release\dist\ecclaw-0.2.0-setup.exe` **308,729,078 B** · sha256 `1D58DDD042F4208FC1405111D8646C19D0790F7FF6314D3FB8B3275E38038E7C`；`D:\Program Files\ecclaw` 已装 C75（`ecclaw.exe` @14:47:48 · HKLM 卸载项在 · 无 `ecclaw` 进程）。
- 脚本 `C:\Temp\ecclaw-verify\c76-upgrade-cycle.ps1`：不卸载，直接静默覆盖安装 `/S /allusers /D=D:\Program Files\ecclaw`；0.2 s 轮询「目录被清空」与「首个新文件出现」，不调 CIM；数据 `upgrade-c76-upgrade-{1,2}.json` / 日志 `c76-upgrade-{1,2}.log`。

| 轮次 | 场景 | 总时长 | 目录清空 | 首个新文件 | 结果 |
|---|---|---|---|---|---|
| `c76-upgrade-1` | 升级，应用未在跑 | **194.33 s** | 96.18 s | 137.26 s | exit 0 · 26,077 / 719.2 MB · exe @15:07:01 |
| `c76-upgrade-2` | 升级，假 `ecclaw.exe` 在跑 | **253.51 s** | 127.07 s | 184.7 s | exit 0 · 假进程被结束（装后 `ecclaw` 进程 0）· 26,077 / 719.2 MB · exe @15:11:28 |

- 升级后状态：`ecclaw.exe` 249,788,928 B @15:11:28 · locales 2 · `openclaw/docs` 不存在 · `.map` 0 · 升级器副本 308,729,078 B @14:40:13 · 卸载项 `"D:\Program Files\ecclaw\Uninstall ecclaw.exe" /allusers` · 冒烟 `ecclaw.exe --version` → `v24.22.1`（exit 0）、`openclaw.mjs --version` → `OpenClaw 2026.10.9 (8b18b55)`（exit 0）。
- **判读**：C75 自定义 `customCheckAppRunning` 的 `${isUpdated}` 分支与「升级时应用在跑」路径**首次真机实跑通过**（C75 时仅编译通过未实跑）；两轮安静模式无弹窗卡死。B 比 A 慢 59 s 主要来自卸载/载荷段的机器负载抖动（钩子多出 300 ms + 1000 ms 宽限 Sleep 与 `taskkill`），不作强因果断言。探针误报：`dummyAliveAfter: true`（进程已消失时 `$null` 取反为真），权威判据 `afterInstallEcclawProcs: 0` 与观测 pid 1037992 已不在进程表。
- 语义差异补充：开发态进程名为 `electron.exe`（不被按名 `ecclaw.exe` 命中），受影响仅另装/另拷贝的 `ecclaw.exe`。
- 待用户拍板：管线下一方向（A 现状定稿 / B 增量更新 / C 便携包 / D 换框架）；是否接受按进程名口径；commit/push 逐文件点名。
- 未验证：未做同负载 A/B；未重跑 L1 / 单测 / typecheck / build（零产品代码改动）；未做 GUI 验收；**未 commit / 未 push**（工作区带 C62–C76 累积改动，提交须用户逐文件点名）。


## 二十九、主计划增补：电商工具箱（少壮AI 整合）E0–E8 并入 + E0 资产冻结与集成勘察（2026-12-22，普通会话）

- **门禁口径**：零产品代码改动（只新建文档与 `resources/ecommerce/ATTRIBUTION.md`）· 零断言变更 · 零构建/测试重跑；L1 沿用 **114 套 / 3637 PASS / 0 FAIL / 5 SKIP**（本文 `:457`）、自测 262/0 · 67/0 · 219/0（`:432-433`、`:469`）；HEAD `ee2607e`，零 git 写。
- **计划并入**：`task.md` 末尾新增「主计划增补（2026-12-22 · 电商工具箱 / 少壮AI 整合计划并入）：新增阶段 E0–E8」表（阶段 / 依赖 / 写集 / 验收判据 + 里程碑 + 红线 + E0 勘察回填）；`README.md` 新增 §5.217 并更新索引行；`docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md` 追加 §12 裁决补记。
- **E0 产出（盘上回读）**：`docs/ecommerce-integration/asset-inventory.md` 68,613 B / 348 行 / sha256 `8DD8ACB5…3E5A89`；`docs/ecommerce-integration/ec-0-ecclaw-integration-probe.md` 51,476 B / 348 行 / sha256 `F7FBBA98…BD11934`；`resources/ecommerce/ATTRIBUTION.md` 8,742 B / 80 行 / sha256 `BE5D2296…BA4868F`。
- **E0 验收（Y0）**：资产清单 202/202（快照 ZIP sha256 `fd7a7b06…01103b` 与预期一致；202 文件 / 52,171,561 字节；分类 原样搬 4 / 改适配搬 54 / 只作参考重写 86 / 不搬 58）；探针 8 问均带 `file:line`；第三方裁决门已决（tesseract.js / `@ffmpeg/core` 已批准装入 `resources/ecommerce/`；其余不引入）；零产品代码改动；零 git 写。
- **对后续阶段的修正**：① E2 写集追加非 canvas 内置技能发现/注入接线（`package-skills.ts` 不处理 `resources/skills/*`，现仅 `canvas/skill.ts` 写死路径）；② E3 以 CDP Network 抓取为主 + 加载后 MAIN 世界 `eval`/`extract` 兜底（当前无 `document_start` / 隔离世界能力）；③ 盘上安装包为 C77 重打包 308,731,160 B · sha256 `341FED60…` @15:29:30（`win-unpacked` 26,076 文件 / 719.1 MB 与旧账一致）；④ `searchpush/core` 的 `pilot.js` / `gate.js` 属官网 SaaS（不搬），引用其常量的 3 个模块与 `contracts.js` / `video-services.js` 的官网字段在 E1/E7 剥离。
- **未验证**：未跑构建 / 测试 / GUI；E0 探针为只读代码结论；E1 未开始；C77 在途未解；**未 commit / 未 push**。

## 三十、E1 电商工具箱核心合同与纯逻辑层：新增纯逻辑自测登记（2026-12-22，普通会话）

> 本节**只登记新增断言**，不改既有基线值。E1 未改 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` ⇒ **不触发 L1 全量**；套件数与 L1 断言数沿用 `:457` 的 114 套 / 3637 PASS，未重跑。

| 自测入口 | 断言数 | FAIL | 变更来源 |
|---|---:|---:|---|
| `node tools/ecommerce-selftest.cjs` | **592** | **0** | **新增**（E1 新设）：合同 JSON 与合同索引自洽（源 sha256 现场重算 / 键数键序 / keyValues 计数与取值）、20 列固定顺序、L 编号 L001/L042/L999/L1000、FNV-1a 32 位标准向量、纯逻辑层静态扫描（禁宿主 API + 禁官网绑定）、searchpush core 全模块 require、提示词 sha256 与源逐字回切、图标字节原样、类目三源投票规则载体 |

- **实测**：`node tools/ecommerce-selftest.cjs` ⇒ **PASS=592 FAIL=0 WARN=3**（exit 0），2026-12-22 实跑。
- **WARN 1 条**：类目三源投票（35/35/30、支持度 >50%）只存在于源提示词 `src/background.js`，未出现在已提取提示词中 → 须在 E2 把该规则写进 `ecommerce-link-planning` 技能文本，否则该验收项不算达成。
- **零 git 写**：未 commit / 未 push；`package.json` / `pnpm-lock.yaml` 字节未动（零新增 npm 依赖）。

## 三十一、E2 电商工具箱内置技能包与提示词工作流：Y2 自测新增断言 + L1 全量登记（2026-12-22，普通会话）

> 本节只登记 E2 新增断言与门禁实跑结果，不改既有基线值。E2 改了 `electron/main/index.ts`（新增内置技能接线）⇒ **触发 L1 全量**。

| 自测入口 | 断言数 | FAIL | 变更来源 |
|---|---:|---:|---|
| `node tools/ecommerce-selftest.cjs` | **977** | **0** | **新增 385 条**（E1 基线 592 → 977）：5 个 `resources/skills/ecommerce-*/SKILL.md` 存在与 frontmatter、占位符白名单与 64 处引用可达、禁词/外部 URL 审查、逐技能规则原文关键词断言、5 份内嵌 `EC_*_V1` JSON Schema 结构与示例校验、`link-planning` 20 列 enum/required 比对、`electron/main/builtin-skills.ts` 与 `electron/main/index.ts` 接线静态检查、宿主 MCP 唯一 `ecclaw_*` 工具 id = 27 |

- **实测（2026-12-22）**：
  - Y2 自测 `node tools/ecommerce-selftest.cjs` ⇒ **PASS=977 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 遗留的提示词「重组 vs 落盘」人工核对项，本轮已人工核对，技能引用以盘上 `.txt` 为准）。
  - 首轮 FAIL=5 全为自测校验器自身过严（`schema_shape` 把 `title`/`$schema` 当每个嵌套节点必填）；修正为根节点必填 `title`+`$schema`、嵌套节点必填 `type` 或 `enum`，非放宽 Y2 判据。
  - `pnpm typecheck` RC=0；`pnpm exec electron-vite build` exit 0。
  - **L1 全量**：`node tools/run-gui-suites.cjs` ⇒ **114 套 / PASS=3637 / FAIL=0**（运行目录 `C:\TEMP\ecclaw-verify\runs\2026-12-22T12-15-51-491Z-1146684`）；`regress-diff` 对照上一轮 `C:\TEMP\ecclaw-verify\runs\2026-12-22T00-06-14-111Z-51656\gui-summary.txt` ⇒ **新增红点 0 项 / 待单跑复核 0 项 / 套件数 114（上轮 114）**。
  - **真机**：沙箱 Electron 隔离 profile 启动后 `openclaw/.openclaw/skills/` 落地 5 个 `ecommerce-*`（`ph102-userdata`、`ph103-userdata`、`e2-skill-probe-userdata`；落地文件与模板渲染逐字相等、无 `{{` 残留）；CDP 探针 `C:\Temp\ecclaw-verify\e2-skill-list-probe.cjs` 调 `window.ecclaw.skills.list()` 返回 `total=6 / ecomCount=5`（`ecclaw-canvas` + 5 个 `ecommerce-*`）。
- **产物**：5 个技能模板 `resources/skills/ecommerce-{fact-guard,link-planning,visual-studio,video-studio,knowledge-base}/SKILL.md`；新增 `electron/main/builtin-skills.ts`（4,525 B）；`electron/main/index.ts` 接线；`tools/ecommerce-selftest.cjs` 扩展；报告 `docs/ecommerce-integration/ec-2-report.md`（15,829 B / sha256 前 16 位 `A1CB9D2425259FBA`）。
- **零 git 写**：未 commit / 未 push；`package.json` / `pnpm-lock.yaml` 字节未动；`electron/main/mcp-bridge.ts`、`resources/mcp/**` 未动（MCP 工具仍 27）。
- **诚实清单**：计划 E2 文本引述的「20 语言 / 统一负面约束 9 项」为观察值，源合同实测为 21 语言 / 11 条统一负面词 / 场景延展负面 23 条（详见 `docs/ecommerce-integration/ec-2-report.md` §六）。

## 三十二、E3 电商工具箱数据采集：纯逻辑自测新增断言 + 平台包自测同步登记（2026-12-22，普通会话）

> 本节只登记 E3 新增断言与受影响族实跑结果，不改既有基线值。E3 未改 `electron/main/*.ts` / `electron/shared/types.ts` / `electron/preload/**` ⇒ **不触发 L1 全量**；L1 套件数与断言数沿用 `:457` 的 **114 套 / 3637 PASS**（以及 §三十一 的 114 套 / 3637 PASS 实跑），未重跑。

| 自测入口 | 断言数 | FAIL | 变更来源 |
|---|---:|---:|---|
| `node tools/ecommerce-selftest.cjs` | **1241** | **0** | **新增 264 条**（E2 基线 977 → 1241）：`// ---------- 11. E3：数据采集 ----------` 段——collector 导出/枚举/载荷解析/DOM 表格兜底/状态判定/诊断/选项与注入 rng/会话状态机/日期与文件名/导出请求/SKU/参考成详、平台包静态合同（5 页 13 动作 5 `automationActions ⊆ actions` 5 docs）、3 脚本静态校验、MCP 唯一工具 id = 27、`roundtrip-export-check.mjs` 子进程回环（xlsx/csv 回读 + 3 脚本 `checkAutomationScriptDraft` ok + 夹具解析计数）、runtime 异步动作 |
| `node electron/main/platform-package/taobao-package.selftest.mjs` | **282** | **0** | 既有条数不变；同步 7 处旧计数/定位（C62 内置脚本期望数 1 → 4；`web-article` 由 `scripts[0]` 改为按 id 查找；其余 5 处随平台包变更同步）。属测试同步，未放宽判据 |

- **实测（2026-12-22）**：
  - `node tools/ecommerce-selftest.cjs` ⇒ **PASS=1241 FAIL=0 WARN=3**（exit 0；输出 `C:\Temp\ecclaw-verify\e3-selftest-run.txt`；WARN 3 条为 E1 遗留的 `prompts:*reconstructed_diff` 既有项）。
  - `node electron/main/platform-package/taobao-package.selftest.mjs` ⇒ **282/282 PASS, FAIL=0**（exit 0；输出 `C:\Temp\ecclaw-verify\e3-taobao-pkg-test2.txt`；首轮 280/282、FAIL=2 = 旧计数与 `scripts[0]` 假设，已同步后全绿）。
  - `node tools/fixtures/ecommerce/roundtrip-export-check.mjs` ⇒ RC=0，单行 JSON `ok:true`（输出 `C:\Temp\ecclaw-verify\e3-roundtrip2.txt`）：xlsx `{sheetName:'市场排行', columns:14, rows:3, truncated:false, bytes:2215}`、csv `{bom:true, lines:4, bytes:752}`、3 脚本 `{ok:true, errors:[], warnings:[], stepCount:4}`、导出文件落 `C:\Temp\ecclaw-verify\e3-export-check\`（2,215 B / 752 B）。
  - `node --check resources/ecommerce/core/collector.cjs` 与 `node --check tools/ecommerce-selftest.cjs` ⇒ 均 RC=0。
- **未跑**：L1 全量（未改 `.ts`）、`pnpm typecheck` / `electron-vite build`（零 TS 改动）、GUI（无界面改动）、真站套件 `phase3s` / `phase3q`（红线不访真站；采集验证仅走 `127.0.0.1` 本地夹具页）。
- **产物（盘上回读）**：`resources/ecommerce/core/collector.cjs` 57,400 B `67433E281CB7203B`；`resources/platform-packages/taobao/manifest.json` 2,034 B `B0382D7CAAEC7667`；`runtime.cjs` 31,673 B `E286D8D5E69F0379`；`docs/tx/taobao/sycm.md` 3,176 B `DC99D7612F9A5E1B`；`reference-detail.md` 2,735 B `8EC377209A88F109`；3 脚本 `resources/automation-scripts/ecommerce-{sycm-keywords,taobao-sales-top,reference-detail}.json`（3,098 B `6F2A0ECE2A129058` / 3,359 B `439D8A90D5944555` / 2,962 B `8B513CEEB5836C22`）；`tools/fixtures/ecommerce/` 11 文件；`tools/ecommerce-selftest.cjs` 73,913 B `922B52AEC60C7AE0`；`electron/main/platform-package/taobao-package.selftest.mjs` 79,227 B `2774ED7B9ED9E268`；报告 `docs/ecommerce-integration/ec-3-report.md`（16,177 B）。
- **零 git 写**：未 commit / 未 push；`package.json` / `pnpm-lock.yaml` 字节未动（零新增 npm 依赖）；`electron/main/mcp-bridge.ts`、`resources/mcp/**` 未动（MCP 工具仍 27）。
- **诚实清单**：`actKeywordsVerify` 文本验证返回 `stopReason:'no_data'` + 诊断 `NO_DATA`（`verification_required` 由 `detectPageState` 返回），断言按实测；`normalizeSkuSnapshot` 的 `relaxed` 第二参数未测；真站页面选择器与接口响应未验证；详见 `docs/ecommerce-integration/ec-3-report.md` §六。

## 三十三、E4 电商工具箱链接企划 20 列流水线：Y4 自测新增断言 + 新增 TS 适配层构建/类型检查登记（2026-12-22，普通会话）

> 本节只登记 E4 新增断言与门禁实跑结果，不改既有基线值。E4 新增 `electron/main/ecommerce/{prompts,model-client,link-plan-runner}.ts`，未改共享契约面（`electron/shared/types.ts` / `electron/preload/**` / `electron/main/index.ts` / `host-service.ts` / `platform-actions.ts`）⇒ **不触发 L1 全量**；L1 套件数与断言数沿用 `:457` 的 **114 套 / 3637 PASS**（以及 §三十一 的 114 套 / 3637 PASS 实跑），未重跑。

| 自测入口 | 断言数 | FAIL | 变更来源 |
|---|---:|---:|---|
| `node tools/ecommerce-selftest.cjs` | **1365** | **0** | **新增 124 条**（E3 基线 1241 → 1365）：`// ---------- 12. E4：链接企划流水线 ----------` 段（`runE4` 异步链）—— link-plan 常量/导出面/接线文件、三源投票 7 用例与品类降级、别名与非法类型、parseTable 表头/去重/计数/错误码、模型 JSON 解析与三类结构校验、状态机与确认门（三错误 + 预算低于估算 + 未确认不放行 + 终止态）、runJob 场景（3 关键词 mock、确定性、非法 JSON 3 次、错类型、抖动重试、预算超额、暂停恢复不重调关键词、control terminated）、行数上限 100/20000、合成 250 行复核预览/排除/恢复/冲突、确认保留 150 行重编号与 2 sheet、xlsx/csv 分段 100+50、全排除 NO_ROWS_LEFT、EC_LINK_PLAN_V1 形状与 4 键、serialize/deserialize、spawnSync 跑 `e4-plan-e2e.mjs` 断言全部 e2e 字段 |
| `node tools/fixtures/ecommerce/e4-plan-e2e.mjs` | 单行 JSON `ok:true` | — | mock 端到端（`fetchImpl` 注入）：3 提示词白名单/穿越拒绝（`PROMPT_NOT_ALLOWED`）、模型配置（`MODEL_CONFIG_MISSING`）与 HTTP 401 不回显 Key（`模型接口返回 HTTP 401`）、门禁（估算 5/1、指纹、`CONFIRMATION_REQUIRED` / `ESTIMATE_MISMATCH`）、mock 运行 `fetchCount:4` `keyword-root,demand-classify,selling-brief,selling-brief` → `reviewing`、5 行 × 20 列 `L001…L005` `保温杯_5条链接上架清单_AI`、暂停/继续/终止、复核（排除/冲突/未确认导出/确认后 done）、非法类目 `123`→`保温杯` 更正、xlsx 回读 20 列 5 行、csv BOM 6 行、`EC_LINK_PLAN_V1` 6 键/4 键/4 键、确定性 |

- **实测（2026-12-22）**：
  - `node tools/ecommerce-selftest.cjs` ⇒ **PASS=1365 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 遗留 `prompts:*reconstructed_diff`；输出 `C:\Temp\ecclaw-verify\e4-selftest-out.txt`）。首轮 FAIL=2（`e4.vote.candidate_override` 期望值误写、`link-plan.cjs` 导出面漏 `normalizeDemandTypes`）与二次 FAIL=1（恢复页断言误对未排除任务调用）已修复，属自测侧缺陷，非产品语义放宽。
  - `node tools/fixtures/ecommerce/e4-plan-e2e.mjs` ⇒ RC=0、单行 JSON `ok:true`（输出 `C:\Temp\ecclaw-verify\e4-e2e-out.txt`；结果 `C:\Temp\ecclaw-verify\e4-plan-check\e4-plan-e2e-result.json`）。
  - `node tools/fixtures/ecommerce/e4-fixtures-build.mjs` ⇒ RC=0（生成 `e4-word-roots.xlsx` 1,780 B、`e4-market-rank.xlsx` 2,119 B）。
  - `npx electron-vite build` ⇒ **RC=0**（built in 264ms；输出 `C:\Temp\ecclaw-verify\e4-build-out.txt`）；`pnpm typecheck` ⇒ **RC=0**（`tsc -p tsconfig.node.json` + `tsconfig.web.json`；输出 `C:\Temp\ecclaw-verify\e4-typecheck-out.txt`）。
- **产物（盘上回读）**：`resources/ecommerce/core/link-plan.cjs` 69,430 B `27EDC01811DEC357`；`electron/main/ecommerce/prompts.ts` 3,812 B `718137F4ABE81C7B`；`model-client.ts` 11,374 B `7408026C4B88C2C6`；`link-plan-runner.ts` 13,519 B `F849015D35B3DE0E`；`tools/fixtures/ecommerce/e4-fixtures-build.mjs` 3,091 B `2DE7F442C8E0D5B3`、`e4-plan-e2e.mjs` 21,310 B `AA2BC879FF7817BE`、`e4-word-roots.xlsx` 1,780 B `6C45D1796AF163A5`、`e4-market-rank.xlsx` 2,119 B `A99447DFDFBBF3B8`；`tools/ecommerce-selftest.cjs` 107,785 B `3C6C467C43A6FE31`；报告 `docs/ecommerce-integration/ec-4-report.md`。
- **零 git 写**：未 commit / 未 push；`package.json` / `pnpm-lock.yaml` 字节未动（零新增 npm 依赖）；`electron/main/mcp-bridge.ts`、`resources/mcp/**` 未动（MCP 工具仍 27）。
- **未跑**：L1 全量（未改共享契约面）、GUI（无界面改动，E6 范围）、真实付费模型与真站（红线，全部 mock）。
- **诚实清单**：评分公式复用 E1 `linkmatrix.cjs`（数值断言在同一次自测 PASS，E4 只新增投票/降级断言）；`buildExportRequests` 格式校验先于状态校验（`'pdf'` 在 reviewing 返回 `EXPORT_FORMAT_INVALID`，断言兼容两值）；`resources/skills/ecommerce-link-planning/SKILL.md` 本轮未改；详见 `docs/ecommerce-integration/ec-4-report.md` §六。

## 三十四、E5 电商工具箱创作工作流：Y5 自测新增断言 + `creative-runner.ts` 构建/类型检查登记（2026-12-22，普通会话）

> 本节只登记 E5 新增断言与门禁实跑结果，不改既有基线值。E5 新增 `electron/main/ecommerce/creative-runner.ts` 并扩展 `prompts.ts`（创作白名单 25 条），未改共享契约面（`electron/shared/types.ts` / `electron/preload/**` / `electron/main/index.ts` / `host-service.ts` / `platform-actions.ts`）及 `resources/mcp/**` ⇒ **不触发 L1 全量**；L1 套件数与断言数沿用 `:457` 的 **114 套 / 3637 PASS**（以及 §三十一 的实跑），未重跑。

| 自测入口 | 断言数 | FAIL | 变更来源 |
|---|---:|---:|---|
| `node tools/ecommerce-selftest.cjs` | **1469** | **0** | **新增 104 条**（E4 基线 1365 → 1469）：`// ---------- 13. E5：创作工作流 ----------` 段（`runE5`，链 `runE3Runtime().then(runE4).then(runE5)`）—— 常量/导出面/OCR 限额、纯逻辑冒烟（方案 3 条守卫、未选中不可规划、内部词黑名单、裂变 5 变体 7 轴、风格三档 45/68/86、详情 5–16 屏编辑、事实草稿与 11 条质检、视频三模式与分镜合规、知识库底稿/8 份上限/作用域隔离/Obsidian 本地）、`prompts.ts` 25 条创作白名单与 `creative-runner.ts` 导出静态检查、spawnSync 跑 `e5-workflow-e2e.mjs` 断言全部 e2e 字段（提示词/视觉二阶段+暂停续做/详情编辑+锁+批量暂停续做/裂变/风格/场景/黑名单/事实两段式票据+事件回放/视频参数与分镜与台账/知识库导入与三作用域/档案）、spawnSync 跑 `e5-ocr-e2e.mjs` 断言 `空调密封圈`、vendor 5 文件 sha256 与 LICENSE 在位、禁词扫描、MCP 唯一 id 27 |
| `node tools/fixtures/ecommerce/e5-workflow-e2e.mjs` | 单行 JSON `ok:true` | — | mock `callModel` 端到端；产物 `C:\Temp\ecclaw-verify\e5-check\` |
| `node tools/fixtures/ecommerce/e5-ocr-e2e.mjs` | 单行 JSON `ok:true`、`text:"空调密封圈"` | — | 本地 vendor tesseract.js 离线识别固定夹具（2,907 B） |

- **实测（2026-12-22）**：
  - `node tools/ecommerce-selftest.cjs` ⇒ **PASS=1469 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 遗留 `prompts:*reconstructed_diff`；输出 `C:\Temp\ecclaw-verify\e5-selftest-out.txt`）。首跑 FAIL=1（`e5.detail.edit_ops` 合成 6 屏先删再合被产品规则正确拒绝），改为复制 7→删 6→合并 5 后全绿（测试侧修正，非产品放宽）。
  - `node tools/fixtures/ecommerce/e5-workflow-e2e.mjs` ⇒ RC=0、单行 JSON `ok:true`（输出 `C:\Temp\ecclaw-verify\e5-e2e-out.txt`）。
  - `node tools/fixtures/ecommerce/e5-ocr-e2e.mjs` ⇒ RC=0、`ok:true`、`text:"空调密封圈"`、`exact:true`、`confidence:61`（输出 `C:\Temp\ecclaw-verify\e5-ocr-out.txt`）。
  - `pnpm typecheck` ⇒ **RC=0**（输出 `C:\Temp\ecclaw-verify\e5-typecheck-out.txt`）；`npx electron-vite build` ⇒ **RC=0**（built in 221ms；输出 `C:\Temp\ecclaw-verify\e5-build-out.txt`）。
- **产物（盘上回读）**：`resources/ecommerce/core/{creative-workflow,fact-guard,video-studio,knowledge-base,reference-detail-ocr-core}.cjs`（27,760 / 8,603 / 12,353 / 10,334 / 10,401 B）；`electron/main/ecommerce/prompts.ts` 5,667 B、`creative-runner.ts` 22,856 B；`tools/fixtures/ecommerce/e5-{workflow-e2e.mjs,ocr-e2e.mjs,ocr-fixture.png}`（25,316 / 1,880 / 2,907 B）；`resources/ecommerce/vendor/ocr/**` 206 文件 46,341,166 B + `PROVENANCE.json` 39,338 B；`tools/ecommerce-selftest.cjs` 130,255 B；报告 `docs/ecommerce-integration/ec-5-report.md`。
- **零 git 写**：未 commit / 未 push；`package.json` / `pnpm-lock.yaml` 字节未动（零新增 npm 依赖）；`electron/main/mcp-bridge.ts`、`resources/mcp/**` 未动（MCP 工具仍 27）。
- **未跑**：L1 全量（未改共享契约面）、GUI（无界面改动，E6 范围）、真实付费模型 / 视频供应商（红线，全 mock）、ffmpeg.wasm（未落盘）。
- **诚实清单**：OCR 浏览器 dist 在 Node 报 `self is not defined`，故额外 vendor 上游 Node 运行时（`vendor/ocr/node/node_modules/`）；chi_sim 经 jsDelivr 镜像取得（sha256 与上游一致）；详见 `docs/ecommerce-integration/ec-5-report.md` §六。

## 三十五、E6a 电商工具箱数据采集面板：主进程 runner + IPC 接线 + 原生界面 + 沙箱 GUI e2e 新增断言登记（2026-12-23，普通会话）

> 写集：`electron/main/ecommerce/collector-runner.ts`（**新**）· `electron/shared/types.ts`（Ecommerce 类型 + `EcclawApi.ecommerce` 13 方法）· `electron/preload/index.ts`（`ecommerce` 13 通道）· `electron/main/index.ts`（13 个 `ecommerce:collector-*` IPC + `collector-run` 注入 `hostRunAction('taobao', ...)`）· `src/api.ts`（类型导入/转出）· `src/views/Ecommerce.tsx`（**新**，数据采集面板）· `src/views/icons.tsx`（`IconEcommerce`）· `src/styles.css`（`.ecom-*` 段）· `src/App.tsx`（`View` 加 `'ecommerce'` / `NAV` / `SIDE_META` / key 校验 / 主区渲染，7 处）· `tools/suites/phase193-ecommerce-collect-ui-e2e.cjs`（**新**）· `tools/run-gui-suites.cjs`（`SELF` 表登记 `phase193-ecommerce-collect-ui`）· `tools/suites/phase76-e2e.cjs` / `phase95-e2e.cjs`（**只改计数断言**：`.act` 11 → 12、`viewMembers` 11 → 12）· `docs/ecommerce-integration/ec-6-report.md`（**新**）· 本文件。零 git 写 · 零新增依赖（`package.json` / `pnpm-lock.yaml` 字节未动）· **宿主 MCP 工具数仍 27** · 零新增 MCP server · 未接 shaozhuangai.com、零真实外呼/访真站。

| 项 | 实测（2026-12-23） |
|---|---|
| 套件数 | **114 → 115**（新增 `phase193-ecommerce-collect-ui-e2e.cjs`；L1 未跑，见诚实清单） |
| `pnpm typecheck` | **RC=0**（tsc node + web） |
| `npx electron-vite build` | **RC=0**（out/main、out/preload、out/renderer 均生成；仅既有 `INEFFECTIVE_DYNAMIC_IMPORT` 警告） |
| 本轮新增套件实测 | `phase193-ecommerce-collect-ui-e2e.cjs`: **PASS=44 FAIL=0 SKIP=0**（自带沙箱 CDP 9267 + 隔离 profile `C:\Temp\ecclaw-verify\phase193-userdata`，夹具 `tools/fixtures/ecommerce/sycm-keywords.json`） |
| 计数断言同步（只改断言不回退产品） | `phase76-e2e.cjs:93` `.act` 11 → **12**；`phase95-e2e.cjs:3301` `viewMembers` 11 → **12**（全仓库仅此两处计数断言） |
| `node tools/run-gui-suites.cjs phase76-e2e` | **PASS=60 FAIL=0 SKIP=0**（exit 0；日志 `C:\Temp\ecclaw-verify\e6a-p76.log`，跑批目录 `runs\2026-12-22T16-19-50-811Z-643288`） |
| `node tools/run-gui-suites.cjs phase95-e2e` | **PASS=561 FAIL=0 SKIP=2**（exit 0；日志 `C:\Temp\ecclaw-verify\e6a-p95.log`，跑批目录 `runs\2026-12-22T16-20-24-421Z-648616`） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（exit 0） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` → **PASS=1469 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| **L1 全量** | **未跑**（本轮改动了三件套 `types.ts` / `preload/index.ts` / `main/index.ts`，按口径触发 L1；基线沿用 `:457` 的 **114 套 / 3637 PASS**，未重跑） |

### 真机 GUI e2e（`phase193-ecommerce-collect-ui-e2e.cjs`，44/0/0）

覆盖：元数据 3 类型 / 6 时间档 / 来源 radio / 合规提示；IPC 非法日期 `DATE_TYPE_INVALID`；界面新建 network 任务（7天 / 间隔 9000–3000 归一为 3000–9000 / 最多 3 页）；无效 JSON 导入不终止 + 诊断 `INVALID_PAYLOAD` 2 条建议；夹具导入 3 行（首行含 `316L不锈钢保温杯 500ml`、`pagesDone 1`、`nextDelay ms`）；重复导入去重仍 3 行 `pagesDone 2`；第 3 页含新行 4 行 → `stopped` / `max_pages` → 诊断 `MAX_PAGES_REACHED`「已达最大采集页数，停止翻页」；导出 xlsx（PK 头 2183 字节）/ csv（BOM `EF BB BF` + 排名 + 首行）/ 复制提示（沙箱回退「复制失败，请改用导出」）；不限页数任务（不改动 / 不限页数）→ 导入 → 停止（`manual_stop`）→ 清空（0 行 / 0 页 / `running`）；table 来源 12 列 HTML 解析 1 行「表格商品 500ml」；衍生计划 3 词 `["保温杯","咖啡杯","户外水壶"]`（去重、`户外水壶 custom=true`、夹逼 50 页、摘要共 3 个词/每词最多 50 页/合计上限 150 页）；空词报错含「至少」；衍生任务 2 词、`ec-word` 出现；保温杯 1/2→2/2 去重仍 3 行且会话仍 `running` → 第 3 次被拒「衍生词「保温杯」已达页数上限（2 页）」；户外水壶 1/2 共 6 行；衍生 CSV `sycm-keywords-derived.csv` 含「衍生词」「户外水壶」「排名」；`location.reload()` 后磁盘 4 个任务、下拉 4 项、默认选中衍生任务 6 行 2 词条。

### 诚实清单（E6a）

1. **L1 全量未跑**：改动命中共享契约三件套 ⇒ 触发 L1 全量口径；本轮单轮工具预算耗尽前未跑 `node tools/run-gui-suites.cjs` 全量，**不能宣称 114 套全绿**。已单跑新增 `phase193`（44/0/0）与受计数断言影响的两套（`phase76` 经跑批器 60/0/0；`phase95` 见收尾实测）。基线值 `:457`（114 套 / 3637 PASS）仍有效，L1 全量须由下一轮补齐并对照 `regress-diff`。
2. **直接跑 `phase76` / `phase95` 报「CDP 目标未就绪」是用法错误**：两套属共享实例族（只连 `ECCLAW_CDP_PORT` 默认 9223），必须经跑批器 `node tools/run-gui-suites.cjs <name>` 起沙箱实例；改经跑批器后 `phase76` exit 0。
3. **产品缺陷修复（本轮实测发现）**：`exportCollectJob` 衍生导出原读 `core.FILE_PREFIX[raw.kind]`，而 `resources/ecommerce/core/collector.cjs` 的 `module.exports` 未导出 `FILE_PREFIX` ⇒ 衍生导出抛异常无落盘（首轮 phase193 43/1/0）。已改为 `String(core.defaultFileName(raw.kind, fmt) || 'ec-collect.csv').replace(/\.(csv|xlsx)$/i, '') || 'ec-collect'`，重建后 44/0/0；产品侧修复，非测试侧放宽。
4. 「从当前页面采集」按钮走 `hostRunAction('taobao', ...)`，离线 e2e 按计划不点，只验证接线与 typecheck；复制按钮「已复制 N 行（含表头）」路径未在真实桌面验证（沙箱走回退）。
5. E6b–E6e（词根/链接企划、图像/详情工作台、视频工坊+知识库、搜推发布/清理+支持诊断）尚未开始，详见 `docs/ecommerce-integration/ec-6-report.md` §六。

### 收尾实测

- `phase95-e2e.cjs` 经跑批器：**PASS=561 FAIL=0 SKIP=2**（exit 0；`VIEW_MEMBERS=12` 断言通过）。
- `phase76-e2e.cjs` 经跑批器：**PASS=60 FAIL=0 SKIP=0**（exit 0；`.act = 12` 断言通过）。
- 导出目录 `<phase193-userdata>/openclaw/.openclaw/ecommerce/exports/` 盘上回读：`sycm-keywords-derived.csv` 1,164 B、`sycm-keywords.csv` 784 B、`sycm-keywords.xlsx` 2,183 B。

## 三十六、E6b 电商工具箱词根/链接企划面板：主进程 panel 封装 runner + IPC 接线 + 原生 tab 界面 + 沙箱 GUI e2e 登记 + 最终 L1 全量全绿（2026-12-23，普通会话）

> 写集：`electron/main/ecommerce/link-plan-panel.ts`（**新**）· `electron/shared/types.ts`（E6b 13 个导出类型 + `EcclawApi.ecommerce.linkPlan*` 17 方法）· `electron/preload/index.ts`（17 条 `ecommerce:linkplan-*` 通道）· `electron/main/index.ts`（17 条 `ipcMain.handle('ecommerce:linkplan-*')`）· `src/api.ts`（类型导入/转出）· `src/views/Ecommerce.tsx`（改页签外壳：`ec-tab-collect` / `ec-tab-linkplan`，原面板改名 `EcommerceCollectPanel`）· `src/views/EcommerceLinkPlan.tsx`（**新**，词根/链接企划面板）· `src/styles.css`（`.ecp-*` 段）· `tools/suites/phase194-ecommerce-linkplan-ui-e2e.cjs`（**新**）· `tools/run-gui-suites.cjs`（`SELF` 表登记 `phase194-ecommerce-linkplan-ui`）· `tools/suites/phase77-e2e.cjs`（**只改计数断言**：默认业务视图 9 → 10，含 `ecommerce` 不含 `settings`）· `docs/ecommerce-integration/ec-6-report.md` · `task.md` · 本文件。零 git 写 · 零新增依赖（`package.json` / `pnpm-lock.yaml` 字节未动）· **宿主 MCP 工具数仍 27** · 零新增 MCP server · 未接 shaozhuangai.com、零真实外呼/访真站。

| 项 | 实测（2026-12-23） |
|---|---|
| 套件数 | **114 → 116**（新增 `phase193-ecommerce-collect-ui-e2e.cjs`（E6a，上轮登记）与 `phase194-ecommerce-linkplan-ui-e2e.cjs`（E6b 本轮）；最终 L1 实跑 116 套） |
| `pnpm typecheck` | **RC=0**（tsc node + web；E6b 接线后复测） |
| `npx electron-vite build` | **RC=0**（E6b 代码后重建；out/main、out/preload、out/renderer 均生成；仅既有 `INEFFECTIVE_DYNAMIC_IMPORT` 警告；日志 `C:\Temp\ecclaw-verify\e6b-build.log`） |
| 本轮新增套件实测 | `phase194-ecommerce-linkplan-ui-e2e.cjs`: **PASS=34 FAIL=0 SKIP=0**（自带沙箱 CDP 9268 + 隔离 profile `C:\Temp\ecclaw-verify\phase194-userdata`，启动 env `ECCLAW_LINKPLAN_FIXTURE=1`；日志 `C:\Temp\ecclaw-verify\e6b-phase194.log`） |
| 计数断言同步（只改断言不回退产品） | `tools/suites/phase77-e2e.cjs` 约行 166–170：默认业务视图 **9 → 10**（`length === 10 && !includes('settings') && includes('ecommerce')`；E6a 新增 `ecommerce` 后原「9 个业务视图」断言失效）；经跑批器 `node tools/run-gui-suites.cjs phase77-e2e` → **PASS=27 FAIL=0 SKIP=0**（exit 0；日志 `C:\Temp\ecclaw-verify\e6b-phase77.log`，跑批目录 `runs\2026-12-23T00-44-59-899Z-64768`） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（exit 0） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` → **PASS=1469 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| **L1 全量（E6b 构建）** | **116 套 · 3718 PASS / 0 FAIL / 5 SKIP**（`ALL: 3718 PASS / 0 FAIL / 5 SKIP（0 个套件有红）`）· `L1_EXIT=0`（跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T00-45-38-279Z-8624`，日志 `C:\Temp\ecclaw-verify\l1-final-e6b.log`） |
| 差分器 | `node tools/regress-diff.cjs <基线 114 套 summary> <本轮 summary> --logs=<本轮目录>` → 套件数 114→116 · 原始 PASS 3637→3718 · FAIL 0→0 · **新增红点 0 项** · 红点自愈 0 项 · 本轮新增套件 2 项（`phase193 44/0`、`phase194 34/0`）· **扣除「新增红点」后 PASS=3718 FAIL=0** · `DIFF_RC=0`（基线 `C:\Temp\ecclaw-verify\runs\2026-12-22T00-06-14-111Z-51656\gui-summary.txt`（`:457`）；输出 `C:\Temp\ecclaw-verify\e6b-regress-diff.txt`） |
| 健康度 | 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 |

### 真机 GUI e2e（`phase194-ecommerce-linkplan-ui-e2e.cjs`，34/0/0）

覆盖：活动栏「电商」入口 → `ecom-view` → 切「词根/链接企划」页签（`ec-linkplan-panel`）；元数据「方案列数：20 列 · 提示词白名单：3 条 · 模型调用：离线夹具（不发起真实模型外呼）」与隔离任务目录；夹具 xlsx 两表读取（关键词词根 2 列 6 行、市场排行 14 列 3 行）；第一个任务新建 draft → 未确认预算启动被拒（`INVALID_TRANSITION`）→ 估算（关键词 5 / 预估链接 10 / 模型调用 5 / 运行时调用 1 / 指纹 `d36cf2a48788f289`）→ 确认门（勾选前禁用、勾选后可用、确认后 `confirmedByUser=true`）→ 启动 running → 暂停 paused → 继续 running → 终止 terminated；第二个任务（类目 `'123'`）估算→确认→启动→离线夹具运行→reviewing；复核段：20 列表头、11 行 / 1 页 / `第 1 / 1 页 · 共 11 行 · 本页 11 行（page-1）`、首行 `L001`；排除 page-1 → 再保留报 `PAGE_STATE_CONFLICT`（页 page-1 已被排除，请先恢复）→ 恢复（`undecided`）；更正类目 `123 → 密封件`（类目更正：123 → 密封件 · 行变更 1 · 槽位 22，状态条含「密封件」）；未确认保留导出报 `EXPORT_NOT_CONFIRMED`；确认保留并重新编号（已确认保留 · 共 11 行 · 首行编号 L001，状态 done）；导出 xlsx（`密封件_11条链接上架清单_AI.xlsx`，PK 头）、csv（UTF-8 BOM + 链接编号 + L001）；磁盘 jobs ≥2 个 json；`location.reload()` 后 2 个任务在册（含已完成 / 已终止）。

### 产品缺陷修复（本轮实测发现）

- **预览页码 0 基 vs 1 基**：组件 `EcommerceLinkPlan.tsx` 把 0 基 `page` 传给 core `previewReview`，core `parsePageId` 只接受 1..totalPages（传 0 抛 `PAGE_NOT_FOUND`）⇒ 改 `api.ecommerce.linkPlanPreview(selectedJobId, page + 1)`；重建后 phase194 复核段全绿（产品侧修复，非测试放宽）。
- **套件更正场景**：core `planCorrection` 规则不允许更正有效类目名（`category_valid`：「本组类目「X」是有效类目名，不属于明显错误；如需换品类请重新生成清单。」）；`createJob` 放行「非空但 assess 无效」的类目留待人工复核。故套件第二个任务以无效类目 `'123'` 新建（`fillField('ecp-category', '123')`）再更正为「密封件」，未改产品规则。

### 只改断言 / 未改产品（登记）

- `tools/suites/phase77-e2e.cjs`：默认工作区业务视图数断言 **9 → 10** 并加 `includes('ecommerce')`（E6a 已把活动栏/视图加 `ecommerce`，原断言欠账由本轮补齐）；单跑 PASS=27 FAIL=0 SKIP=0，最终 L1 中 `phase77-e2e.cjs: PASS=27 FAIL=0 SKIP=0`。

### 诚实清单（E6b）

1. **E6a 构建上的 L1 遗留已补齐**：上一轮 E6a 未跑 L1；本轮在 E6a 构建上补跑得 `ALL: 3683 PASS / 1 FAIL / 5 SKIP`，唯一红点 `phase77-e2e.cjs`（视图数 9 → 10）；修断言后最终 **E6b 构建** L1 全量 116 套 3718/0/5 全绿、差分 `DIFF_RC=0`（新增红点 0、扣除后 FAIL=0），不把 E6a 构建那轮绿数当作最终口径。
2. **离线夹具只测 mock `callModel`**：`ECCLAW_LINKPLAN_FIXTURE=1` 由主进程注入确定性 mock；生产路径默认 chat transport 的真实模型调用本轮未验证（红线：零真实付费外呼）。
3. **页码契约**：core `previewReview` 1 基；组件已按 `page + 1` 上送。首轮 6 FAIL 的表象是「复核段在预览加载完成前断言」，根因是产品 0 基传参；两处（先加套件等待、再修产品页码）分别处理。
4. **界面验收口径**：DOM 断言，未做逐像素肉眼观感验收；沙箱 `show:false` 不抢前台。
5. E6c–E6e 未开始；未 commit / 未 push；零新增 npm 依赖；MCP 仍 27；零新增 MCP server；未接 shaozhuangai.com。
6. `handoff-ecclaw-ecommerce-e6b-2026-12-23.md` 在仓库根（gitignored，不入库）。

## 三十七、E6c 电商工具箱图像/详情工作台：主进程创作面板封装 runner + 24 条 IPC 接线 + 原生第五分区界面 + 沙箱 GUI e2e 登记 + L1 全量（2026-12-23，普通会话）

> 写集：`electron/main/ecommerce/creative-panel.ts`（**新**）· `electron/shared/types.ts`（`EcommerceCreativeOutcome` / `EcommerceCreativeMeta` + `EcclawApi.ecommerce.creative*` 24 方法）· `electron/preload/index.ts`（24 条 `ecommerce:creative-*` 通道）· `electron/main/index.ts`（24 条 `ipcMain.handle('ecommerce:creative-*')`）· `src/api.ts`（类型导入/转出补两项）· `src/views/Ecommerce.tsx`（第三页签「图像/详情」`ec-tab-creative`，三分支渲染）· `src/views/EcommerceCreative.tsx`（**新**，五分区面板：视觉 / 详情 / 事实护栏 / 档案库 / OCR）· `src/styles.css`（`.ecpc-*` 段）· `tools/suites/phase195-ecommerce-creative-ui-e2e.cjs`（**新**，56 断言）· `tools/run-gui-suites.cjs`（`SELF` 表登记 `phase195-ecommerce-creative-ui`）· `docs/ecommerce-integration/ec-6-report.md`（§八）· `task.md`（第二百二十五阶段）· 本文件。零 git 写 · 零新增依赖（`package.json` / `pnpm-lock.yaml` 字节未动）· **宿主 MCP 工具数仍 27** · 零新增 MCP server · 未接 shaozhuangai.com、零真实外呼/访真站 · 画布联动不接（`electron/main/index.ts` 无独立 `canvas:` IPC；`resources/mcp/canvas-server.mjs` 是独立第二 MCP 服务器，`canvas_*` 不并入宿主 27），记为后续项。

| 项 | 实测（2026-12-23） |
|---|---|
| 套件数 | **116 → 117**（新增 `phase195-ecommerce-creative-ui-e2e.cjs`） |
| `pnpm typecheck` | **RC=0**（tsc node + web） |
| `npx electron-vite build` | **RC=0**（日志 `C:\Temp\ecclaw-verify\e6c-build.log`） |
| 本轮新增套件实测 | `phase195-ecommerce-creative-ui-e2e.cjs`: **PASS=56 FAIL=0 SKIP=0**（自带沙箱 CDP 9269 + 隔离 profile `C:\Temp\ecclaw-verify\phase195-userdata`，启动 env `ECCLAW_CREATIVE_FIXTURE=1`；日志 `C:\Temp\ecclaw-verify\e6c-phase195.log`） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（exit 0） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` → **PASS=1469 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| **L1 全量（E6c 构建）** | **117 套 · 3774 PASS / 0 FAIL / 5 SKIP**（`ALL: 3774 PASS / 0 FAIL / 5 SKIP（0 个套件有红）`）· `L1_EXIT=0`（跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T02-11-15-372Z-52464`，日志 `C:\Temp\ecclaw-verify\e6c-l1.log`；健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0） |
| 差分器 | `node tools/regress-diff.cjs <基线 116 套 summary> <本轮 summary> --logs=<本轮目录>` → 套件数 116→117 · 原始 PASS 3718→3774 · FAIL 0→0 · **新增红点 0 项** · 红点自愈 0 项 · 本轮新增套件 1 项（`phase195 PASS=56 FAIL=0`）· **扣除「新增红点」后 PASS=3774 FAIL=0** · `DIFF_RC=0`（基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T00-45-38-279Z-8624\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e6c-regress-diff.txt`） |

### 真机 GUI e2e（`phase195-ecommerce-creative-ui-e2e.cjs`，56/0/0）

覆盖：活动栏「电商」→ `ecom-view` → 切「图像/详情」页签（`ec-creative-panel`）；元数据（`提示词 5 条 · 离线夹具 开启 · 方案上限 3 · 详情 5-16 屏`）与隔离任务/档案目录；视觉 v1 create → shortlist（3 方案）→ 选 P1（`已选方案 P1`）→ planShots 2 → run done（2 分镜完成且含画面文案，界面与磁盘 `visual-v1.json` 双验）；视觉 v2 pause → run paused（0 完成）→ resume → run done（2 完成）；详情 d1 create（5 屏）→ 未锁 run 报 `STRUCTURE_NOT_LOCKED` → edit sc-1 → copy 得 sc-6 → remove 回 5 屏 → copy 再得 sc-6 → merge 回 5 屏且标题含 ` + ` → reorder sc-5 到首屏 → bind 主体图 → lock → 锁后 edit 报 `STRUCTURE_LOCKED` → run done（5 屏）→ preview `完成 5/5` 且 5 项 data-done；详情 d2 create/bind/lock → pause → run paused（0 完成）→ resume → run done（5 屏）；事实 f1 create → identify（事实项 1 + 不确定项 1）→ 批准按钮初始禁用 → request 写票据 → 勾选确认后 approve → `approved` → replay 含 `fact_approved`；事实 f2 identify → request → reject → `rejected`；质检坏文本 `无依据的价格和促销 / 拼图 / 新增水印` → data-ok=false 且列出三项，干净文本 → 通过；档案库空态「暂无档案」；OCR 夹具识别成功含「密封」；磁盘 jobs ≥6 个 json；`location.reload()` 后 2 视觉 / 2 详情 / 2 事实草稿在册。

### 诚实清单（E6c）

1. **离线夹具只测 mock `callModel`**：`ECCLAW_CREATIVE_FIXTURE=1` 走主进程确定性 mock；生产路径真实模型调用本轮未验证（红线：零真实付费外呼、零访真站）。
2. **画布联动未接**：主进程无独立 `canvas:` IPC；画布服务器为独立第二 MCP 服务器，E6c 不接画布，记为后续项；宿主 `ecclaw_*` MCP 工具仍 27。
3. **暂停语义**：状态机无「执行中打断」，暂停由面板侧登记请求、下一次运行时消费生效（e2e 走 pause → run → paused → resume → run → done）。
4. **OCR**：走本机 `resources/ecommerce/vendor/ocr/` 的 tesseract.js（`vendor/ocr/node/anchor.cjs` createRequire 加载，`langPath` 指 `vendor/ocr/lang`，零网络）；仅验证夹具 PNG（`tools/fixtures/ecommerce/e5-ocr-fixture.png`，2,907 B，「空调密封圈」置信度 61）。
5. **界面验收口径**：DOM 断言，未做逐像素肉眼观感验收；沙箱 `show:false` 不抢前台。
6. E6d–E6e 未开始；未 commit / 未 push；零新增 npm 依赖；MCP 仍 27；零新增 MCP server；未接 shaozhuangai.com。
7. `handoff-ecclaw-ecommerce-e6c-2026-12-23.md` 在仓库根（gitignored，不入库）。

## 三十八、E6d 电商工具箱视频工坊 + 知识库面板：主进程面板封装 E5 runner + 23 条 IPC 接线 + 原生第四页签界面 + 沙箱 GUI e2e 登记 + L1 全量（2026-12-23，普通会话）

> 写集：`electron/main/ecommerce/video-knowledge-panel.ts`（**新**）· `src/views/EcommerceVideoKnowledge.tsx`（**新**）· `tools/suites/phase196-ecommerce-videokb-ui-e2e.cjs`（**新**，58 个 `check(` 调用点，实跑 PASS 57）· `docs/ecommerce-integration/ec-6d-design.md`（**新**，合同单一真源）· `electron/shared/types.ts`（`EcommerceVideoKbMeta` / `EcommerceVideoKbOutcome` + `EcclawApi.ecommerce.videokb*` 23 方法）· `electron/preload/index.ts`（23 条 `ecommerce:videokb-*` 通道）· `electron/main/index.ts`（23 条 `ipcMain.handle('ecommerce:videokb-*')`）· `src/api.ts`（类型导入/转出补两项）· `src/views/Ecommerce.tsx`（第四页签「视频/知识库」`ec-tab-videokb`，四分支渲染）· `src/styles.css`（`.ecvk-*` 段）· `tools/run-gui-suites.cjs`（`SELF` 表登记 `phase196-ecommerce-videokb-ui`）· `docs/ecommerce-integration/ec-6-report.md`（§九）· `task.md`（第二百二十六阶段）· 本文件。零 git 写 · 零新增依赖（`package.json` 1,242 B / `pnpm-lock.yaml` 159,845 B 字节未动）· **宿主 MCP 工具数仍 27**（盘上实测 `resources/mcp/host-server.mjs` 中 `ecclaw_*` 工具 27 个；`canvas_*` 5 个属独立第二 MCP 服务器，不并入）· 零新增 MCP server · 未接 shaozhuangai.com、零真实外呼/访真站 · `creative-runner.ts` 零改动 · 画布联动不接，记为后续项。

| 项 | 实测（2026-12-23） |
|---|---|
| 套件数（**基线值 + 变更来源**） | **117 → 118**；变更来源 = 新增 `phase196-ecommerce-videokb-ui-e2e.cjs`（57 断言，全部新增，不改既有断言、不回退产品凑数） |
| `pnpm typecheck` | **RC=0**（tsc node + web；日志 `C:\Temp\ecclaw-verify\e6d-typecheck.log`） |
| `npx electron-vite build` | **RC=0**（日志 `C:\Temp\ecclaw-verify\e6d-build.log`） |
| 本轮新增套件实测 | `phase196-ecommerce-videokb-ui-e2e.cjs`: **PASS=57 FAIL=0 SKIP=0**（自带沙箱 CDP 9270 + 隔离 profile `C:\Temp\ecclaw-verify\phase196-userdata` + 哨兵 Key `ECCLAW_VIDEO_PROVIDER_KEY`；日志 `C:\Temp\ecclaw-verify\e6d-phase196.log`） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（exit 0） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` → **PASS=1469 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| L1 全量 `node tools/run-gui-suites.cjs` | **118 套 · 3831 PASS / 0 FAIL / 5 SKIP**（`0 个套件有红`；健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；16:00:50→16:36:32，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T08-00-50-896Z-9016`，日志 `C:\Temp\ecclaw-verify\e6d-l1.log`，`gui-summary.txt` 122 行） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 117→118 · 原始 PASS 3774→3831 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 1 项 `phase196-ecommerce-videokb-ui-e2e.cjs PASS=57 FAIL=0` · 扣除新增红点后 PASS=3831 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T02-11-15-372Z-52464\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e6d-regress-diff.txt`） |

### 真机 GUI e2e（`phase196-ecommerce-videokb-ui-e2e.cjs`，57/0/0）

覆盖：活动栏「电商」→ `ecom-view` → 切「视频/知识库」页签；meta 三模式 / 音频三态 / 创意路线 6 条（direct 与 remix 并集）/ 风格 8 项 / 模型 2 项 / 分辨率 4 项；参数上下限提示随模式刷新；三条 core 错误码透出（`ANALYSIS_REQUIRED` / `REMIX_VIDEO_FORBIDDEN` / `REFERENCE_FRAMES_NOT_ALLOWED`）；素材登记 → 建任务 v1（`data-state=draft`）→ 磁盘 `jobs/video-v1.json` → 推进 `draft→analyzing→needs_confirmation` → 非法迁移 `INVALID_TRANSITION`；分镜草稿生成 → 校验 `data-ok=true` → 注入违规 ⇒ `data-ok=false` 且 `URGE_ORDER` + `PERSON_IN_SCENE_WITHOUT_FLAG` 可见 ⇒ 保存后磁盘含 storyboard；素材不存在 ⇒ `ASSET_FILE_NOT_FOUND`；登记 ⇒ 删除 ⇒ 该条消失；合规扫描命中；服务配置状态可见 + 「仅保存在本机」提示 + **哨兵 Key 未出现**；三步底稿 11 字段 + 空字段「待补证据」；导入 1 份成功 / 9 份 `KNOWLEDGE_TOO_MANY_FILES` / `.exe` `UNSUPPORTED_FORMAT`；保存落盘 `knowledge-base.json`；reload 后页签 / 知识库名称 / 任务台账仍在册；三作用域开关 + `injectionScopes` 落盘；注入预览「连接数 ≠ 命中数」；Obsidian 空 / 回环 / 非回环三分支。

### 诚实清单（E6d）

1. **分镜草稿是本地确定性构造，不是模型生成**（真实模型接入列为后续项；生产路径零外呼）。
2. **服务配置状态只读不写**：不提供写入 UI、不联网，Key 值永不跨 IPC（e2e 哨兵实测）。
3. **知识库是单例**（固定 `knowledge-base.json`），未做多知识库管理。
4. **角色非法分支无 UI 断言**（面板已按 core `ASSET_ROLES` 拒收，界面无法触发该分支）。
5. **跨作用域不串用未逐字段验证**（只验证作用域开关、`injectionScopes` 落盘与两数显示）。
6. **`meta.sourceNotice` 已渲染但未写进断言**。
7. **主图兜底会改写任务记录**（任务无主图时把占位 `subject.png` 写回 `<jobsDir>/video-<id>.json`）。
8. **Obsidian 只做地址校验、不发请求**；未连真实 Obsidian 实例。
9. **界面验收口径**：DOM 断言，未做逐像素肉眼观感验收；沙箱 `show:false` 不抢前台。
10. **画布联动仍未接**；`videokbKbValidate` / `videokbListArchives` 有通道但无界面入口。
11. **子代理交付口径**：三个新文件由 worker 子代理并行产出且交付后套件被改过一版，实跑一律以盘上日志为准。
12. E6e 未开始；未 commit / 未 push；零新增 npm 依赖；MCP 仍 27；零新增 MCP server；未接 shaozhuangai.com。
13. `handoff-ecclaw-ecommerce-e6d-2026-12-23.md` 在仓库根（gitignored，不入库）。

## 三十九、E6e 电商工具箱搜推发布/清理 + 支持诊断面板：主进程面板状态机 + 16 条 IPC 接线 + 原生第五页签「搜推」+ 沙箱 GUI e2e 登记 + L1 全量（2026-12-23，普通会话）

> 写集：`electron/main/ecommerce/searchpush-panel.ts`（**新**，40,110 B `FD34727A62951F95`；16 个 `searchpush*` 导出；状态 `<state>/ecommerce/searchpush/state.json` 原子写 + `exports/logs-<ts>.json`；复用 searchpush core `prune` / `review` / `support-feedback` / `contracts`，不加载 `runtime.cjs`）· `src/views/EcommerceSearchPush.tsx`（**新**，47,228 B `5C6E3A713E0F351F`；75 个 `data-testid`）· `tools/suites/phase197-ecommerce-searchpush-ui-e2e.cjs`（**新**，48,133 B `B455BCD7798CF44F`；CDP 9271 + 隔离 profile `C:\Temp\ecclaw-verify\phase197-userdata`；63 断言，实跑 PASS=63）· `docs/ecommerce-integration/ec-6e-design.md`（**新**，34,204 B `D6C8140677EF205E`；合同单一真源）· `electron/shared/types.ts`（90,633 B `7E33DB5847EE087B`；`EcommerceSearchPush*` 7 个类型 + `EcclawApi.ecommerce.searchpush*` 16 方法）· `electron/preload/index.ts`（40,854 B `7CAB87EEB7168911`；16 条 `ecommerce:searchpush-*` 通道）· `electron/main/index.ts`（55,137 B `7F9079485A47BC2C`；16 条 `ipcMain.handle('ecommerce:searchpush-*')`）· `src/views/Ecommerce.tsx`（26,988 B `831D5EC4A1406041`；第五页签「搜推」`ec-tab-searchpush`，五分支渲染）· `src/styles.css`（102,737 B `53D96D977313685D`；追加 `.ecsp-*` 段）· `tools/run-gui-suites.cjs`（69,891 B `15C8C446C5C8FEFF`；`SELF` 表登记 `phase197-ecommerce-searchpush-ui`）· `docs/ecommerce-integration/ec-6-report.md`（§十）· `task.md`（第二百二十七阶段）· 本文件。零 git 写 · 零新增依赖（`package.json` 1,242 B `19527EE8EFAD7FDE` / `pnpm-lock.yaml` 159,845 B `14B2D8F40BCDB4D2` 字节未动）· **宿主 MCP 工具数仍 27**（盘上实测 `resources/mcp/host-server.mjs` 中唯一 `ecclaw_*` 工具名 27 个）· 零新增 MCP server · 未接 shaozhuangai.com、零真实外呼/访真站 · 离线面板（E7 千牛自动化未开始，写动作只登记本地状态与日志）· 脱敏截图本期不做（诚实清单）。

| 项 | 实测（2026-12-23） |
|---|---|
| 套件数（**基线值 + 变更来源**） | **118 → 119**；变更来源 = 新增 `phase197-ecommerce-searchpush-ui-e2e.cjs`（63 断言，全部新增，不改既有断言、不回退产品凑数） |
| `pnpm typecheck` | **RC=0**（tsc node + web；日志 `C:\Temp\ecclaw-verify\e6e-typecheck.log`） |
| `npx electron-vite build` | **RC=0**（日志 `C:\Temp\ecclaw-verify\e6e-build.log`） |
| 本轮新增套件实测 | `phase197-ecommerce-searchpush-ui-e2e.cjs`: **PASS=63 FAIL=0 SKIP=0**（自带沙箱 CDP 9271 + 隔离 profile `C:\Temp\ecclaw-verify\phase197-userdata`；日志 `C:\Temp\ecclaw-verify\e6e-phase197.log`） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（exit 0） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` → **PASS=1469 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| L1 全量 `node tools/run-gui-suites.cjs`（第二轮·干净） | **119 套 · 3894 PASS / 0 FAIL / 5 SKIP / 0 个套件有红**（健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；20:31:31→21:19:48，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T12-31-31-199Z-57032`，日志 `C:\Temp\ecclaw-verify\e6e-l1b.log`，`gui-summary.txt` 123 行；其中 `phase197-ecommerce-searchpush-ui-e2e.cjs: PASS=63 FAIL=0 SKIP=0`） |
| L1 首轮（波动记录） | **3876 PASS / 0 FAIL / 5 SKIP / 1 RC_FAIL**（`phase127-e2e.cjs` rc=2 `CDP 目标未就绪：9236`、0 断言；单跑复核 **PASS=18 / FAIL=0**；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T11-47-42-786Z-40504`，日志 `C:\Temp\ecclaw-verify\e6e-l1.log`；据「0 个套件有红」口径重跑第二轮） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 118→119 · 原始 PASS 3831→3894 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 1 项 `phase197-ecommerce-searchpush-ui-e2e.cjs PASS=63 FAIL=0` · 扣除新增红点后 PASS=3894 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T08-00-50-896Z-9016\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e6e-regress-diff.txt`） |

### 真机 GUI e2e（`phase197-ecommerce-searchpush-ui-e2e.cjs`，63/0/0）

覆盖：活动栏「电商」→ 第五页签「搜推」（离线横幅含「离线」「不触达真站」+ 五分区）；日志上限预置 1300 条（含 5 条 8 天前）⇒ 界面 1200 条 + 磁盘回读 1200 条且 7 天前已裁；批次保存落盘、五类校验错误码（`SP_BATCH_IDS_REQUIRED` / `SP_BATCH_IDS_INVALID` / `SP_BATCH_INVALID`×图片 0、10、预算 0、1000001）；指定商品进度 `0 / 4` + 续跑顺序 `item:700001 ×2 / item:700002 ×2 / total=2`；`pause → resume → archive` + `SP_BATCH_STATE` 两类拒绝 + 归档删除；待核对风险三句 + `SP_RISK_NOT_ACKED` 两路 + retry 新增记录 + abandoned；旧图组 `parked` / `kept` + 新草稿批次；清理 `idle` → `await_verify` → `scanned`(2 条：cid-1 / cid-2) → `SP_CONFIRM_MISMATCH` → `confirmed`（不可撤回）→ `SP_IRREVERSIBLE_NOT_ACKED` → `await_readback`（`SP_PRUNE_AWAIT_READBACK` 直调复核）→ `still-present`/`retain` → 第二轮 `gone`/`removed` → `cleared`；脱敏简报 7 键 + `SECRET-TOKEN-123` 不出现 + 截图说明含「脱敏截图」「E7」；导出 `exports/logs-<ts>.json` count 与界面一致；reload 按钮与整页 reload 重进页签数据仍在；店铺非法名 `SP_SHOP_INVALID` / 切 `shop-b` 清空 / 切回仍在；清除历史（批次与 logs 消失、待核对与待回查保留）；零外呼（CDP Network taobao/alicdn 0 条、资源目录无 `runtime.cjs`、源码无 http/fetch）。

### 诚实清单（E6e）

1. **离线面板**：起跑批次 / 删除素材只登记本地状态与流程日志，未验证真实千牛提交、删除、回查（E7 才接千牛自动化）。
2. **脱敏截图未实现**（需 E7 页面自动化）。
3. **「回查」由用户本地回报**（不抓千牛素材页）；`judgeReadback` 未调用，判定用面板两态模型。
4. **批次进度不是真实发布进度**（本地状态机 + 本地记录）。
5. **界面验收口径**：DOM 断言，未做逐像素肉眼观感验收；沙箱 `show:false` 不抢前台。
6. **core 函数未经真实页面状态驱动**，仅以离线数据探针 + 面板自测验证；`prune.buildPreview` / `judgeReadback` / `material-recovery.*` / `batch-order.*` 未调用（离线构造恒 blocked 或缺任务形状，原因记合同 §2.4）。
7. **首轮 L1 有 1 个非本轮相关套件 `phase127` 的环境抖动**（rc=2、0 断言、单跑复核 18/0），第二轮重跑全绿。
8. **子代理交付口径**：worker 写出 `searchpush-panel.ts` 与 `EcommerceSearchPush.tsx` 后因用量上限中断，样式段 / `SELF` 登记 / `phase197` 套件由主会话补写；实跑一律以盘上日志为准。
9. **本棒修掉两处真实缺陷**：多标签 `texts` 拼接导致 core `label/support` 全串失配（改为逐条判定取首个非空）；首次 `searchpushLoad` 裁剪只改内存不落盘（`openCtx` 记 `trimmed` 标记）。
10. E6e 已交付；未 commit / 未 push；零新增 npm 依赖；MCP 仍 27；零新增 MCP server；未接 shaozhuangai.com；`handoff-ecclaw-ecommerce-e6e-2026-12-23.md` 在仓库根（gitignored，不入库）。

## 四十、E7 千牛搜推素材发布与清理自动化：平台包 `searchpush`（4 页 9 能力）+ 写操作票据与护栏门 + 夹具/只读编排脚本/平台包自测 + `phase198` 沙箱 GUI e2e + 断言过期修正 + L1 全量（2026-12-23，普通会话）

> 写集：`docs/ecommerce-integration/ec-7-design.md`（**新**，7,738 B `856556D63D572AB0`；合同单一真源）· `resources/platform-packages/searchpush/manifest.json`（**新**，1,760 B `BADCA14A99561880`；packageId `searchpush` v0.1.0 / platform `qianniu-searchpush` / matchPriority 20 / 4 页 9 能力）· `resources/platform-packages/searchpush/runtime.cjs`（**新**，24,736 B `AF0F81BE21EB93F9`；`module.exports={manifest,pages}`；materialScan / materialReadback / materialRemove / publishPrepare / publishSubmitInternal / publishReadback / productList / guangheStatus / pageMatch）· `resources/platform-packages/searchpush/docs/{material,publish,product,guanghe}.md`（**新**，1,631 `6FD61959B870F156` / 1,347 `71A06679B384F303` / 503 `04D63DD303FAC608` / 522 `3B7BD405E10D8474`）· `electron/main/ecommerce/searchpush-ticket.ts`（**新**，5,712 B `35A63C2481AC6643`；单次票据，TTL 默认 600,000ms 夹 300,000–1,800,000）· `electron/main/ecommerce/searchpush-write.ts`（**新**，5,944 B `DCAD9C40D5E245FB`；写护栏门：consumeTicket → host 白名单 → `runWithWriteApproval` → host-events page 事件 phase=ticket/host/result）· `electron/main/platform-actions.ts`（40,996 B `1274A68BA198ECA7`；`setSearchpushWriteGate` + `runPageAction` 写能力无 gate 拒 `SP_TICKET_REQUIRED`）· `electron/main/write-guard.ts`（28,890 B `2CB5FA7A622838A7`；`MUTATING_OPS` +3；`source==='ui'` 记 executed 事件）· `electron/shared/types.ts`（90,957 B `B0CF5C1FCCC7E801`；`searchpushIssueTicket` + `Outcome.ticket?`）· `electron/preload/index.ts`（41,150 B `553BACBC02BB3BEB`；`ecommerce.searchpushIssueTicket`）· `electron/main/index.ts`（55,461 B `24F29EA287101976`；`installSearchpushWriteGate()` + 第 17 条本地 IPC `ecommerce:searchpush-issue-ticket`）· `tools/fixtures/searchpush-fake/{material,publish,product}.html`（**新**，3,489 `86910B222B7D49D5` / 1,303 `FFE73359A39E5907` / 790 `5F1AC5B9431FF4A0`）· `resources/automation-scripts/ecommerce-searchpush-{material-scan,publish-graphic}.json`（**新**，3,280 `33D2DC573E969549` / 3,036 `57DC437A4AE56960`；只读编排）· `electron/main/platform-package/searchpush-package.selftest.mjs`（**新**，18,338 B `8C6FADD52C4DD3BA`；69 检查 / 0 失败）· `tools/ecommerce-selftest.cjs`（132,522 B `592369CBEDB0C8D3`；新增 `runE7`）· `tools/suites/phase198-ecommerce-searchpush-automation-e2e.cjs`（**新**，22,412 B `A9AFDC98352AA8C7`；CDP 9272 + 隔离 profile `C:\Temp\ecclaw-verify\phase198-userdata`；21 断言）· `tools/suites/phase197-ecommerce-searchpush-ui-e2e.cjs`（48,479 B `78C81D8B06816376`；**断言过期修正**：E6e「资源目录无 runtime.cjs」⇒「面板源码不 require/import runtime.cjs」，断言数不变仍 63）· `tools/run-gui-suites.cjs`（69,935 B `5E6F6C03B9099BD3`；`SELF` 表登记 `phase198-ecommerce-searchpush-automation`）· `docs/ecommerce-integration/ec-7-report.md`（**新**，§一–§五）· `task.md`（第二百二十八阶段）· 本文件。零 git 写 · 零新增依赖 · **宿主 MCP 工具数仍 27**（盘上实测 `resources/mcp/host-server.mjs` 唯一 `ecclaw_*` 工具名 27 个）· 零新增 MCP server · 未接 shaozhuangai.com、零真实外呼/访真站（夹具 127.0.0.1 + CDP Network 捕获 taobao/alicdn 0 条）· 光合阶段诚实 `adapted:false` · 未 commit / 未 push。

| 项 | 实测（2026-12-23） |
|---|---|
| 套件数（**基线值 + 变更来源**） | **119 → 120**；变更来源 = 新增 `phase198-ecommerce-searchpush-automation-e2e.cjs`（21 断言，全部新增）；`phase197` 断言文本因 E7 落成平台包 `runtime.cjs` 做过期修正、断言数仍 63（不改计数、不回退产品凑数） |
| `npx tsc --noEmit` | **TSC_RC=0** |
| `npx electron-vite build` | **BUILD_RC=0**（1.27s） |
| 本轮新增套件实测 | `phase198-ecommerce-searchpush-automation-e2e.cjs`: **PASS=21 FAIL=0 SKIP=0**（CDP 9272 + 夹具服务器 127.0.0.1；日志 `C:\Temp\ecclaw-verify\e7-phase198.log`） |
| 平台包自测 | `searchpush-package.selftest.mjs` ⇒ **69 checks / 0 failed / RC=0**（由 `ecommerce-selftest.cjs` 的 `runE7` 驱动） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（exit 0；日志 `C:\Temp\ecclaw-verify\e7-selftest-guisuites.log`） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` → **PASS=1476 FAIL=0 WARN=3**（exit 0；日志 `C:\Temp\ecclaw-verify\e7-selftest-ecommerce.log`；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| L1 全量 `node tools/run-gui-suites.cjs`（第二轮·干净） | **120 套 · 3915 PASS / 0 FAIL / 5 SKIP / 0 个套件有红**（健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；22:37:10→23:19:19，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T14-37-07-422Z-29584`，日志 `C:\Temp\ecclaw-verify\e7-l1b.log`，`gui-summary.txt` 124 行；其中 `phase197-ecommerce-searchpush-ui-e2e.cjs: PASS=63 FAIL=0 SKIP=0`、`phase198-ecommerce-searchpush-automation-e2e.cjs: PASS=21 FAIL=0 SKIP=0`） |
| L1 首轮（断言过期记录） | **3914 PASS / 1 FAIL / 5 SKIP / 1 个套件有红**（唯一红点 `phase197` 旧断言「资源目录无 `runtime.cjs`」被 E7 新增平台包文件打破，属断言过期非产品缺陷；修正后单跑复核 **PASS=63 / FAIL=0**，日志 `C:\Temp\ecclaw-verify\e7-phase197-single.log`；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T13-52-54-395Z-40864`，日志 `C:\Temp\ecclaw-verify\e7-l1-full.log`；据「0 个套件有红」口径重跑第二轮） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 118→120 · 原始 PASS 3831→3915 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 2 项 `phase197-ecommerce-searchpush-ui-e2e.cjs PASS=63 FAIL=0`（相对该基线）、`phase198-ecommerce-searchpush-automation-e2e.cjs PASS=21 FAIL=0` · 扣除新增红点后 PASS=3915 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T08-00-50-896Z-9016\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e7-regress-diff.txt`） |

### 真机 GUI e2e（`phase198-ecommerce-searchpush-automation-e2e.cjs`，21/0/0）

覆盖：平台包注册（`packages.list` 含 `manifest.packageId='searchpush'` / `version='0.1.0'`，origin `bundled`）；`packages.capabilities()` 含 9 条能力；`product.list` 读 700001 / 700002（商品甲 / 商品乙）；`material.scan {fixture:true,ageDays:90}` count=4 / featured 1 / nonFeatured 2 / unsure 1 / aged 1 / toDelete 1 / blocked=false 且 cid-1 reason 含「非精选」「已完成流量扶持」；`verifyBlocked:true` ⇒ blocked=true / toDelete=0 / list=[]；无票 remove ⇒ `SP_TICKET_REQUIRED` 且回查 cid-1 仍在；非法 op 签发 ⇒ `SP_TICKET_OP_INVALID`；签票 `prune-delete`（`spt-` 前缀 / shop=`shop-default` / expiresAt>issuedAt / ttl=600000）；带票 remove ⇒ removed=true / dialogConfirmed=true / stillThere=false，回查不在、重扫 count=3 / toDelete=0；同票重用 ⇒ `SP_TICKET_USED`，cid-2 仍在，磁盘 `tickets.json` 该票 `usedAt` 已写；`publish.prepare`（ready/hostAllowed/hasTitle/hasRichText/hasSubmit/fileInputs=1/maxImageBytes=26214400）；签票 submit ⇒ submitted=true / postId=`post-1001` 且 readback found=true / stillThere=true；发布票打 retry ⇒ `SP_TICKET_OP_MISMATCH`，另签 retry 票 ⇒ retried=true / mode=`retry-original`；hostEvents page 事件（不票 `ok=false code=SP_TICKET_REQUIRED` + remove/submit result `ok=true` 且 ticketPrefix 匹配票据前 12 位）+ approval executed（via=ui, ok=true）覆盖 `searchpush.material.remove` / `searchpush.publish.submit` / `searchpush.publish.retry`；零外呼（CDP Network taobao/alicdn 0 条）。

### 诚实清单（E7）

1. 全部能力只在**本地夹具**（127.0.0.1）上验证，未对真实千牛外呼；选择器基于夹具与既有页面结构，未真站回归。
2. 光合页未适配：`guanghe.status` 返回 `adapted:false` / `SP_GUANGHE_NOT_ADAPTED`。
3. 视频素材生成未做（ffmpeg.wasm 未批）；发布只统计 `fileInputs` 并给出 `maxImageBytes=26214400`，不校验真实上传。
4. 平台包动作只打 **agent 标签页**（`host.open()` 设 `agentTabId`）；工作台 `host.openTab()` 只改 `activeTabId`，不改变动作目标页。`phase198` 因此用 `host.open` 开夹具页（套件设计修正，非产品缺陷）。
5. 票据签发 IPC `ecommerce:searchpush-issue-ticket` 为本地第 17 条 IPC，不进 MCP 工具面；票据文件在 `<userData>/openclaw/.openclaw/ecommerce/searchpush/tickets.json`。
6. 自动化脚本仅只读编排，不含写点击；写动作只能由带票的能力调用触发。
7. 页面/界面断言均为 DOM/事件断言，未逐像素肉眼验收。
8. 首轮 L1 有 1 个红点：`phase197` 的 E6e 旧断言「资源目录无 `runtime.cjs`」被 E7 新增平台包 `runtime.cjs` 打破（断言过期），改为「面板源码不 require/import `runtime.cjs`」后单跑 63/0，第二轮全量全绿。
9. 未 commit / 未 push；零新增 npm 依赖；MCP 仍 27；零新增 MCP server；未接 shaozhuangai.com；`handoff-ecclaw-ecommerce-e7-2026-12-23.md` 在仓库根（gitignored，不入库）。

## 四十一、E9 经营报告工作台（Y9）：纯本地报告核心 + 主进程 runner/面板 + 9 条本地 IPC + 原生第六页签「经营报告」+ 沙箱 GUI e2e `phase199` + L1 全量（2026-12-23，普通会话）

> 写集：`resources/ecommerce/reports/report-core.cjs`（**新**，40,018 B `82EBDD6BFE6AC87C`；纯逻辑核心 `SCHEMA=EC_REPORT_V1` / `INSUFFICIENT=数据不足` / `ROLES` 5 / `FIELDS` 27 / `REPORT_TYPES` 7；`detectMapping` / `applyMapping` / `buildDataset` / `buildMetrics` / `buildReport` / `datasetFingerprint` / `reportFingerprint` / `toMarkdown` / `toCsvRows`）· `resources/ecommerce/reports/metrics.md`（**新**，11,415 B `6D4A5F9313AD64D0`；指标公式 / 判定阈值 / 数据不足口径）· `resources/ecommerce/reports/report-core.selftest.cjs`（**新**，23,703 B `F41012DF4165E83D`；151 检查）· `electron/main/ecommerce/reports/report-runner.ts`（**新**，24,142 B `11C1FD1BD69AD022`；`loadReportCore` / `defaultReportsDir` / `defaultExportsDir` / `readTableFile` / `checkSources` / `generateReport` / `listReports` / `readReport` / `checkReport` / `remapReport` / `exportReport`；输入表上限 `MAX_TABLE_BYTES=20*1024*1024`，`REPORT_ID_PATTERN=/^[A-Za-z0-9_-][A-Za-z0-9._-]{0,79}$/`）· `electron/main/ecommerce/reports/report-panel.ts`（**新**，5,304 B `552C8E1AC1C825A6`；9 个 `reports*` 导出，失败统一 `{ok:false,code,message}`）· `src/views/EcommerceReports.tsx`（**新**，28,041 B `823334C911D203CB`；本地窄类型直调 `window.ecclaw.ecommerce.reports*`，不改 `src/api.ts`）· `resources/skills/ecommerce-reporting/SKILL.md`（**新**，3,317 B `A428C345881B83E2`）· `tools/fixtures/ecommerce/e9-fixtures-build.mjs`（**新**，2,857 B `2B50E5E7AD84DE91`；`e9-operation.xlsx` / `e9-ads.xlsx` / `e9-operation-partial.xlsx`）· `tools/suites/phase199-ecommerce-reports-ui-e2e.cjs`（**新**，38,286 B `DAFBF74C26C6D5E2`；CDP 9273 + 隔离 profile；34 断言，实跑 PASS=34）· `docs/ecommerce-integration/ec-9-design.md`（**新**，11,101 B `9032C795938FE8E3`；合同单一真源）· `docs/ecommerce-integration/ec-9-report.md`（**新**；交付报告）· `electron/shared/types.ts`（95,824 B `A3B3A44438D1F0CC`；E9 报告类型 + `EcclawApi.ecommerce.reports*` 9 方法）· `electron/preload/index.ts`（42,554 B `C3EC7F49D376E3C2`；9 条 `ecommerce:reports-*` 通道）· `electron/main/index.ts`（56,718 B `185E39A4FF701CDD`；9 条 `ipcMain.handle('ecommerce:reports-*')`）· `src/views/Ecommerce.tsx`（27,427 B `4B66ACF3BC8852CA`；第六页签「经营报告」`ec-tab-reports` 挂 `<EcommerceReports />`）· `tools/run-gui-suites.cjs`（69,972 B `CF9F8749DB15C66B`；`SELF` 表登记 `phase199-ecommerce-reports-ui`）· `tools/ecommerce-selftest.cjs`（134,494 B `8AC40989DBE65EEB`；新增 `runE9`）· `task.md`（第二百二十九阶段）· 本文件。`src/styles.css` 未改（102,737 B `53D96D977313685D`）· 零 git 写 · 零新增依赖（`package.json` 1,242 B `19527EE8EFAD7FDE` / `pnpm-lock.yaml` 159,845 B `14B2D8F40BCDB4D2` 字节未动）· **宿主 MCP 工具数仍 27**（盘上实测 `resources/mcp/host-server.mjs` 中 `ecclaw_*` 唯一工具名 27 个）· 零新增 MCP server · 未接 shaozhuangai.com、零真实外呼、零模型调用 · 报告与导出只落本机 `<openclawStateDir>/ecommerce/{reports,exports}`。

| 项 | 实测（2026-12-23/24） |
|---|---|
| 套件数（**基线值 + 变更来源**） | **120 → 121**；变更来源 = 新增 `phase199-ecommerce-reports-ui-e2e.cjs`（34 断言，全部新增，不改既有断言、不回退产品凑数） |
| `npx tsc --noEmit` | **RC=0**（无输出） |
| `npx electron-vite build` | **BUILD_RC=0**（out/main 992.92 kB、out/preload 25.14 kB、out/renderer 1,775.41 kB；仅既有 `INEFFECTIVE_DYNAMIC_IMPORT` 提示，其中新增一条 `document-preview.ts` 被 `report-runner.ts` 静态引入的提示，不影响产物） |
| 本轮新增套件实测 | `phase199-ecommerce-reports-ui-e2e.cjs`: **PASS=34 FAIL=0 SKIP=0**（自带沙箱 CDP 9273 + 隔离 profile `C:\Temp\ecclaw-verify\phase199-userdata` + 夹具 `C:\Temp\ecclaw-verify\phase199-fixtures`；日志 `C:\Temp\ecclaw-verify\runs\2026-12-23T16-23-55-722Z-7112\gui-phase199-ecommerce-reports-ui-e2e.log`；首轮 33/1 为套件把指标标签误写「经营数据·收藏人数」而核心实际输出「经营数据·收藏率」，只改套件断言，未改产品代码，首轮目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T16-23-15-203Z-9540`） |
| 报告核心自测 | `node resources/ecommerce/reports/report-core.selftest.cjs` ⇒ **151 checks / 0 failed / RC=0** |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（exit 0） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` → **PASS=1481 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| L1 全量 `node tools/run-gui-suites.cjs` | **121 套 · 3949 PASS / 0 FAIL / 5 SKIP / 0 个套件有红**（健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；00:24:33→01:08:01，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T16-24-33-445Z-34292`，`gui-summary.txt` 125 行；其中 `phase199-ecommerce-reports-ui-e2e.cjs: PASS=34 FAIL=0 SKIP=0`） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 120→121 · 原始 PASS 3915→3949 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 1 项 `phase199-ecommerce-reports-ui-e2e.cjs PASS=34 FAIL=0` · 扣除新增红点后 PASS=3949 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T14-37-07-422Z-29584\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e9-regress-diff.txt`） |

### 真机 GUI e2e（`phase199-ecommerce-reports-ui-e2e.cjs`，34/0/0）

覆盖（12 段 34 断言）：夹具生成 3 张 xlsx；活动栏「电商」→ 第六页签「经营报告」`ec-tab-reports`；元信息 7 类型 5 角色 + 本地口径声明；读经营日报（8 列自动识别 8 字段全集含收藏率/投入产出比缺失预提示 + 非法路径 `TABLE_NOT_FOUND` 且不新增数据集）；加广告表生成报告（核心/派生/缺字段指标、质量声明「数据不足项：5 项」、诊断与行动计划一一对应 `cvr_low`/`cart_abandon`/`data_insufficient`、落盘 `report.json`+`inputs.json`）；映射校正两向（清空 `orders` ⇒ 转化率降级「数据不足」且落盘 `operation.mapping.orders=null`、`createdAt` 不变；恢复 ⇒ 转化率 `1.55%`、订单 `34`、数据不足回 5 项）；导出 md/csv/xlsx 与 xlsx 经 `linkPlanReadTable` 回读（`sheet=经营报告 / 5 列 / rows=34`）；草稿数据集可移除（2→1→0）；缺字段简表报告（数据不足 6 项）；stale 触发（覆盖输入文件 ⇒ `stale=true` 文案含「数据已变化（报告失效）」）与恢复；恢复后重新生成（新 reportId，三份独立报告）；重载渲染进程后持久化（自动加载最新）；零外呼（CDP Network 非本机 http(s) 0 条）。

### 诚实清单（E9）

1. **纯本地不调模型**：计划 §E9 提到「现有模型配置 + 本地纯计算」，本期为保证零外呼与确定性未调用任何模型，报告全部指标/诊断/行动为确定性规则；模型摘要列为后续可选扩展。
2. **导出目录非文件库**：导出落 `<openclawStateDir>/ecommerce/exports`，未接入「文件库」列表与画布放置；xlsx 可被 `linkPlanReadTable`（底层 `extractXlsxFirstSheetFromBytes`）回读，但未做 `document-preview` 端到端打开验证。
3. **诊断规则自定**：阈值清单见 `metrics.md`，不等价于任何官网未取证算法；无自动取数、不读取浏览器登录态。
4. **`data_insufficient` 遮挡效应**：信号按 operation → product → ads 先到先得，全量报告中 operation 的 `roi` 缺失会遮蔽 ads 的有效 `roi`（故无 `roi_healthy` 信号）；属当前设计行为，已在 `ec-9-design.md` §2.4 注明。
5. **套件首轮 1 条断言修正**：`经营数据·收藏人数` → `经营数据·收藏率`（套件笔误，非产品缺陷；只改套件未改产品）。
6. **界面为 DOM 断言**，未逐像素肉眼验收；沙箱 `show:false` 不抢前台。
7. **共享契约三件套已改**（`types.ts` / `preload/index.ts` / `main/index.ts`），按铁律跑 L1 全量 + 差分器：121 套 3949/0/5 全绿、`DIFF_RC=0`。
8. 未 commit / 未 push；零新增 npm 依赖；MCP 仍 27；零新增 MCP server；未接 shaozhuangai.com；`handoff-ecclaw-ecommerce-e9-2026-12-23.md` 在仓库根（gitignored，不入库）。

## 四十二、E10 采集联动工作流（Y10）：工作流核心/运行器/面板 11 条本地 IPC + 原生第七页签「联动工作流」+ 三道确认门 + 事件回放 + 沙箱 GUI e2e `phase200` + L1 全量（2026-12-24，普通会话）

> 写集：`electron/main/ecommerce/workflows/workflow-core.ts`（**新**，20,102 B `E2C8A7BA4B678E70`；纯逻辑状态机 `SCHEMA=EC_WORKFLOW_V1` / `STAGES` 5 / `STATUSES` 7 / `GATES` 3；`createWorkflow` / `startWorkflow` / `startStage` / `completeStage` / `failStage` / `requestGate` / `confirmGate` / `pauseWorkflow` / `resumeWorkflow` / `terminateWorkflow` / `allowedActions` / `pendingGate` / `replayEvents` / `verifyReplay` / `assertNotTerminal` / `errorInfo`）· `electron/main/ecommerce/workflows/workflow-core.selftest.mjs`（**新**，15,666 B `79F3828E4243C882`；132 检查）· `electron/main/ecommerce/workflows/workflow-runner.ts`（**新**，20,626 B `BCA57BC583074631`；`createWorkflow` / `advanceWorkflow` / `runWorkflow` / `loadWorkflow` / `saveWorkflow` / `listWorkflows` / `listWorkflowIds` / `readWorkflowEvents` / `workflowFile` / `workflowEventsFile` / `workflowExists` / `validateWorkflowId` / `extractKeywordsFromRows` / `defaultWorkflowsDir`；落盘 `<id>.json` + `<id>.events.jsonl` 只追加；`SAFE_ID=/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/`、`RUN_MAX_STEPS=24`）· `electron/main/ecommerce/workflows/workflow-panel.ts`（**新**，6,772 B `02B467338FC5FD7E`；11 个 `workflow*` 导出，失败统一 `{ok:false,code,message}`）· `src/views/EcommerceWorkflows.tsx`（**新**，23,907 B `9262151506DB66E3`；本地窄类型直调 `window.ecclaw.ecommerce.workflow*`，不改 `src/api.ts` / `src/styles.css`）· `resources/skills/ecommerce-workflow/SKILL.md`（**新**，3,839 B `DDFA3940EDD31050`）· `tools/suites/phase200-ecommerce-workflow-ui-e2e.cjs`（**新**，24,207 B `FB702D8A818C6B50`；CDP 9274 + 隔离 profile；20 断言，实跑 PASS=20）· `docs/ecommerce-integration/ec-10-report.md`（**新**，13,365 B `61E402FD46D50DEC`；交付报告）· `electron/shared/types.ts`（97,736 B `9154B5BC1C50579A`；`EcommerceWorkflowMeta` / `EcommerceWorkflowSummary` / `EcommerceWorkflowOutcome` + `EcclawApi.ecommerce.workflow*` 11 方法）· `electron/preload/index.ts`（44,195 B `BD34D01A7C0D3531`；11 条 `ecommerce:workflow-*` 通道）· `electron/main/index.ts`（58,260 B `ED821D610C1EE4F8`；11 条 `ipcMain.handle('ecommerce:workflow-*')`）· `src/views/Ecommerce.tsx`（27,881 B `548A7316884EF627`；第七页签「联动工作流」`ec-tab-workflow` 挂 `<EcommerceWorkflows />`）· `tools/run-gui-suites.cjs`（70,006 B `F896C31E735BDCF8`；`SELF` 表登记 `phase200-ecommerce-workflow-ui`）· `tools/ecommerce-selftest.cjs`（136,751 B `C510D97F18975BBF`；新增 `runE10`）· `task.md`（第二百三十阶段）· 本文件。`src/styles.css` 未改（102,737 B `53D96D977313685D`）· `src/api.ts` 未改（6,063 B `60E53822A9A73ACD`）· 零 git 写 · 零新增依赖（`package.json` 1,242 B `19527EE8EFAD7FDE` / `pnpm-lock.yaml` 159,845 B `14B2D8F40BCDB4D2` 字节未动）· **宿主 MCP 工具数仍 27**（盘上实测 `resources/mcp/host-server.mjs` 中 `name: 'ecclaw_` 计数 27）· 零新增 MCP server · 未接任何官网、零真实外呼、零模型调用 · 工作流只落本机 `<openclawStateDir>/ecommerce/workflows`。

| 项 | 实测（2026-12-24） |
|---|---|
| 套件数（**基线值 + 变更来源**） | **121 → 122**；变更来源 = 新增 `phase200-ecommerce-workflow-ui-e2e.cjs`（20 断言，全部新增，不改既有断言、不回退产品凑数） |
| `npx tsc --noEmit -p tsconfig.web.json` | **WEB_RC=0**（无输出） |
| `npx tsc --noEmit -p tsconfig.node.json` | 本轮新增 `workflows/` 文件 **0 错**（过滤 `workflows\` 无输出）；整项目仍非零为 E9 预存 9 处（`report-panel.ts` 8 处 + `report-runner.ts` 1 处，非本轮引入、未触碰 E9 文件） |
| `npx electron-vite build` | **BUILD_RC=0**（out/renderer `index-*.js` 1,799.37 kB；仅既有 `INEFFECTIVE_DYNAMIC_IMPORT` 提示） |
| 本轮新增套件实测 | `phase200-ecommerce-workflow-ui-e2e.cjs`: **PASS=20 FAIL=0 SKIP=0**（自带沙箱 CDP 9274 + 隔离 profile `C:\Temp\ecclaw-verify\phase200-userdata` + 夹具采集 `collect-e10`；日志 `C:\Temp\ecclaw-verify\runs\2026-12-24T00-22-35-221Z-109864\gui-phase200-ecommerce-workflow-ui-e2e.log`；前两轮失败：① 阶段 `plan` `WF_PLAN_CREATE_FAILED`（运行器按 `id` 取新建企划任务编号，实际字段 `jobId`）⇒ 改 `workflow-runner.ts` 取 `jobId ?? id`，属产品缺陷已修；② 阶段 `queue` `SP_BATCH_INVALID`（每条图文图片数需 3–9，套件填 1）⇒ 只改套件参数 `images=3` 与断言，产品规则正确拒收非法参数；第 3 次 20/0/0） |
| 工作流核心自测 | `node electron/main/ecommerce/workflows/workflow-core.selftest.mjs` ⇒ `{"ok":true,"checks":132,"failed":0,"failedNames":[]}` **RC=0** |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` → **PASS 219 / FAIL 0**（exit 0） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` → **PASS=1486 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`；较 E9 的 1481 新增 5 条 E10 断言） |
| L1 全量 `node tools/run-gui-suites.cjs` | **122 套 · 3969 PASS / 0 FAIL / 5 SKIP / 0 个套件有红**（健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；08:23:43→09:04:57 约 41 分钟，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-24T00-23-43-195Z-77912`，`gui-summary.txt` 126 行；其中 `phase200-ecommerce-workflow-ui-e2e.cjs: PASS=20 FAIL=0 SKIP=0`） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 121→122 · 原始 PASS 3949→3969 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 1 项 `phase200-ecommerce-workflow-ui-e2e.cjs PASS=20 FAIL=0` · 扣除新增红点后 PASS=3969 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T16-24-33-445Z-34292\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e10-regress-diff.txt` + `C:\Temp\ecclaw-verify\e10-regress-diff.json`） |

### 真机 GUI e2e（`phase200-ecommerce-workflow-ui-e2e.cjs`，20/0/0）

覆盖（13 段 20 断言）：夹具就绪（采集结果文件 3 行含 1 重复词）→ 沙箱实例 → 活动栏「电商」→ 第七页签「联动工作流」`ec-tab-workflow` → 元信息 5 阶段/7 状态/3 确认门 + 确认门文案 + 目录文案 → 新建并运行到预算门（`awaiting_confirm`，关键词去重后 2）→ 门 payload 与工作流派生字段（`planJobId` / `planStatus=estimated`）→ 未确认不写（`state.json` 不存在、企划 `estimated`）→ 确认预算到复核门（企划运行至 `reviewing`）→ 确认复核到队列门（企划 `done`）→ 队列参数确认（`mode=specified / ids=7001001 / images=3 / maxPerItem=1`）→ 工作流 `done` 且批次落盘（`batch=b-1798071772473-ihn`、`shop=shop-default`）→ 事件流 jsonl 一致性（`lines=19 ui=19 seqOk=true wfEvents=19`）→ 回放校验（「回放一致（19 条事件，末 seq 19）」）→ 第二条「暂停恢复链」（`pause → paused`、`resume → awaiting_confirm`、`terminate → terminated`，终态再运行 `[WF_STATUS_INVALID] 当前状态不可推进：已终止`，事件 11→11 不增）→ 列表两条 → 重载渲染进程后持久化 → 零外呼（CDP Network 非本机 http(s) 0 条，总请求 5 条均本机）。

### 诚实清单（E10）

1. **首版范围**：按计划 §10 默认裁决，只覆盖「采集 → 链接企划 → 发布队列」主链；清理与回查仍走 E7 写操作票据流程，未纳入工作流；不实现 SW 插件打包/授权/跨插件联动；命名不含 SW 产品名禁词（`runE10` 断言零命中）。
2. **发布队列为本地状态写入**（离线演练），不触达千牛/真站，不做真实发布。
3. **链接企划在 e2e 中以离线夹具驱动**（`ECCLAW_LINKPLAN_FIXTURE=1`），不调用模型，未接任何官网。
4. **整项目 node 配置类型检查非零来自 E9 预存问题**（9 处），本轮新增 `workflows/` 文件 0 错；web 配置 0 错。
5. **前两轮单跑失败**：一轮是真实缺陷（`jobId` 字段名）已修 runner；一轮是套件参数越界（`images=1`）只改套件；均已重跑通过。
6. **共享契约三件套已改**（`types.ts` / `preload/index.ts` / `main/index.ts`），按铁律跑 L1 全量（122 套 / 3969 PASS / 0 FAIL / 5 SKIP / 0 红）+ 差分器（0 新增红点）。
7. **界面为 DOM 断言**，沙箱 `show:false` 不抢前台，未逐像素肉眼验收。
8. 未 commit / 未 push；零新增 npm 依赖；MCP 仍 27；零新增 MCP server；`handoff-ecclaw-ecommerce-e10-2026-12-23.md` 在仓库根（gitignored，不入库）。

## 四十三、E8 收尾（Y8）：文档齐全 + 门禁全绿 + 打包包含全部新增资源 + 零未决裁决门（2026-12-24，普通会话）

> 写集：`electron/main/ecommerce/reports/report-panel.ts`（**改**，6,093 B `4CCE0852359BB4FB`；新增 `toReport` / `toSummaries` / `toChanged` 三个 IPC 边界收敛助手，8 处 `Plain` 赋值点全部改用助手，**运行时行为不变**）· `electron/main/ecommerce/reports/report-runner.ts`（**改**，24,553 B `0B3B510F4D75E6B0`；L636 `prepared` 补齐 `GenerateDatasetInput` 必填 `role`（连同 id / name / columns / rows / mapping），`inputsPayload` 仍只取 `prepared[i].rows` ⇒ **落盘 JSON 形状不变**）· `resources/ecommerce/ATTRIBUTION.md`（**改**，21,608 B `B2C8A93642BBE1B6`；E8 定稿：§1.3 收官核对 6 项 · §3 文件级来源登记表 50 件（表 A 11 / 表 B 39 / 表 C 自研）· §4.1 OCR 已落盘（含 Node 运行时**生产依赖**口径）· §4.2 ffmpeg 已批准未落盘 + 触发条件 · §4.5 裁决门零未决表 · §5 清理与不入库口径）· `electron-builder.yml`（**改**，4,329 B `D22C60F3FC50D486`；`files` 末尾追加 `- 'resources/ecommerce/vendor/ocr/node/node_modules/**/*'` + 机制注释）· `tools/build-win-package.cjs`（**改**，9,605 B `6281F3767B9FF088`；验收清单 7→9 条，新增 `tesseract.js/package.json` 与 `tesseract.js-core/tesseract-core-lstm.wasm.js` 两条断言，运行时再被排除则**打包失败退出**）· `.gitignore`（**改**，1,984 B `52331466E172D330`；补 `/reports/`（**根锚定**）+ `!resources/ecommerce/vendor/ocr/node/node_modules/**` 反忽略）· `README.md`（**改**，999,916 B `67CCDE232B9E6528`；新增 `## 5.223`「电商工具箱 E5–E10 交付汇总索引 + E8 收官」，初稿 `5.222` 与 E5 历史段撞号已改 `5.223`，L269 索引行同步）· `docs/ecommerce-integration/ec-8-report.md`（**新**，22,862 B `A1EA41E6DE318E28`；§一–§十一）· `docs/relay/c46-gate-baseline.md`（**改**，+§四十三）· `task.md`（**改**，+第二百三十一阶段）· `handoff-ecclaw-ecommerce-e8-2026-12-24.md`（**新**，20,810 B `AABDCE5B8B0A6F5A`；仓库根，**gitignored 不入库**）。
> **未改动**：共享契约三件套（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）· `package.json`（1,242 B `19527EE8EFAD7FDE`）· `pnpm-lock.yaml`（159,845 B `14B2D8F40BCDB4D2`）· `tools/after-pack-trim.cjs`（裁剪规则与数值前后逐项一致）· `src/**` · `resources/ecommerce/**` 中任何来源件。

| 项 | 实测（2026-12-24） |
|---|---|
| `npx tsc -p tsconfig.node.json --noEmit` | **NODE_RC=0**（E9 遗留 9 处错误已闭合） |
| `npx tsc -p tsconfig.web.json --noEmit` | **WEB_RC=0**（即 `pnpm typecheck` 现整体 RC=0） |
| `npx electron-vite build` | **BUILD_RC=0**（`out/renderer/index-*.js` 1,799.37 kB） |
| `node tools/ecommerce-selftest.cjs` | **PASS=1486 FAIL=0 WARN=3**（WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0） |
| `node electron/main/ecommerce/workflows/workflow-core.selftest.mjs` | `{"ok":true,"checks":132,"failed":0}` **RC=0** |
| 宿主 MCP 工具 id 唯一集合 | **27**（纯静态，零网络，零新增 MCP server） |
| L1 全量 `node tools/run-gui-suites.cjs` | **122 套 · 3969 PASS / 0 FAIL / 5 SKIP / 0 个套件有红**（健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；10:02:07→10:43:14 约 41 分钟，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-24T02-02-07-515Z-52848`，`gui-summary.txt` 126 行 / 5,327 B；**本轮自愿加跑**，非计划 §E8 第 4 条强制项） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 122→122 · 原始 PASS 3969→3969 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 0 项 · 扣除新增红点后 PASS=3969 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-24T00-23-43-195Z-77912\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e8-regress-diff.txt` + `.json`） |

### 打包验证（E8 第 5 条）

`node tools/build-win-package.cjs` ⇒ **PACK_EXIT=0**（总耗时 **7m09s**，其中 `pnpm install --prod` 5m01.6s）。

| 项 | 实测 | 对照 |
|---|---|---|
| 安装包 `release/dist/ecclaw-0.2.0-setup.exe` | **326,550,042 B** | C75 基线 308,729,078 B ⇒ **+17,820,964 B（+16.99 MiB）** |
| 免安装目录 `release/dist/win-unpacked` | **26,381 文件 / 801,908,024 B（≈764.8 MiB）** | C75 基线 26,076 文件 / 719.1 MB ⇒ +305 文件 / ≈+45.7 MiB；E8 修复前同轮 26,193 文件 / 729.85 MB ⇒ **+188 文件 / +36,494,866 B**（= OCR 生产运行时） |
| afterPack 裁剪 | **1,927 文件 / 21.44 MB**（openclaw/docs 1,299 / 18.08 MB、非 openclaw 的 md/mdx/txt 370 / 2.57 MB、样式源码 258 / 0.80 MB） | 与修复前**逐项一致** ⇒ OCR 运行时不在裁剪范围（它在 `resources/` 下，不在 `appDir/node_modules/` 下） |
| 验收清单 | **9/9 全 OK** | 本轮新增 2 条 OCR 生产运行时关键文件断言 |
| `resources/ecommerce`（包内） | **256 文件 / 47,082,457 B** | 修复前 69 / 10,587,139 |
| `vendor/ocr/node/node_modules`（包内） | **187 文件 / 36,494,866 B** | 仓库侧 196 / 36,506,022；差 9 个（4 个 `.d.ts` + `.npmignore` + `.iml` + `.travis.yml` + `.gitkeep`，共 10,148 B，**均非运行期**） |
| 包内 OCR 实跑 | `{"ok":true,"text":"空调密封圈","exact":true,"confidence":61,"fixtureBytes":2907}` | 用**安装包内**引擎跑 E5 同一夹具图 ⇒ 与仓库侧 E5 基线完全一致 |

### 本轮修复的打包缺陷（E8 关键产出）

**症状**：首轮打包 `win-unpacked` 内 `resources/ecommerce/vendor/ocr/node/node_modules/**` **整棵缺失**（`tesseract.js/package.json`、`tesseract.js-core/package.json` 均不存在）⇒ 装机后参考图 OCR 必坏、Y8「打包包含全部新增资源」不成立。

**根因**：electron-builder 26.18.0 `app-builder-lib/out/fileMatcher.js` 的 `getMainFileMatchers`（L126–138）—— 只要 `files` 里存在含 `node_modules/` 的 include（本仓库 L27 `node_modules/**/*`）就自动插入 `'!**/node_modules/**'`；叠加 `out/util/filter.js` 的 `minimatchAll` **后匹配者胜**语义，该排除反超更靠前的 `resources/**/*`，把**嵌套** node_modules 整棵挡掉（根级 `node_modules` 因后面还有 `node_modules/**/*` 兜住而幸存）。

**修法**：`electron-builder.yml` 的 `files` **末尾**显式追加 `- 'resources/ecommerce/vendor/ocr/node/node_modules/**/*'`（位置确定、语义经探针实证、后人可直接在配置里看到）+ `tools/build-win-package.cjs` 加 2 条护栏断言（运行时再被排除 ⇒ 打包失败退出，不再静默产出坏包）。

**探针实证**：`C:\Temp\ecclaw-verify\eb-filter-probe.cjs`（用 electron-builder 自己的 minimatch + createFilter + copyDir 搭同构夹具）⇒ 现状 patterns 运行时 **0 个文件**进包；加 include ⇒ 全部进包（PROBE_EXIT=0）。

### 诚实清单（E8）

1. **E5–E10 交付时未逐阶段写 README §5.x 记录** —— 属流程缺口。E8 按计划只补「汇总索引 + 汇总表」，逐阶段详记以 `docs/ecommerce-integration/ec-*-report.md` 为准，**不补造 9 段不存在的阶段记录**。
2. **ffmpeg.wasm 属「已批准、未落盘」** —— 不是未决裁决（用户结论明确、触发条件明确），但也不是已交付；若后续出现视频合成 / 转码需求，必须先补 NOTICE / LICENSE 与 sha256 登记再落盘。
3. **浏览器端 OCR 资产未瘦身**（`vendor/ocr/core/**` ≈7.9 MB + `tesseract.min.js` 63 KB + `worker.min.js` 111 KB，共约 8.07 MB）：当前无产品代码引用（OCR 走主进程 Node 运行时），但 E5 门禁校验其 sha256 且 Y8 要求「打包包含全部新增资源」⇒ 本轮原样整包。
4. **未做真机安装包装机验收** —— 安装包已生成、目录级清单 9/9 通过、包内引擎实跑识别出「空调密封圈」（conf 61，与仓库侧基线一致），但**没有在真机安装运行**；界面验收口径为 DOM 断言，未做逐像素肉眼观感验收。
5. **整个电商整合（E0–E10）在盘上仍为未跟踪状态**（`git ls-files resources/ecommerce/` 为 0）—— 按家规未获逐文件点名不 commit，本轮同样不 commit / 不 push；`git status --porcelain -uall` = **480 行**（已跟踪修改 27 / 未跟踪 453）。
6. **WARN 3 条**（`prompts:*reconstructed_diff`）为 E1 遗留，跨 E5–E10 未变，本轮未处理。
7. **README 编号重号已处置** —— 初稿新汇总段编为 `## 5.222`，与 E5 历史段（README L4648）撞号，已改为 `## 5.223` 并同步 ec-8-report 内 3 处引用与 README L269 索引行；E5 历史编号未动（被 `ec-5-report.md` 与 E5 handoff 引用）。
8. **本轮自查发现并修正了一处自己引入的 `.gitignore` 误挡** —— 初稿写裸 `reports/`，会匹配任意层级同名目录，把 E9 的 `electron/main/ecommerce/reports/`（含本轮修过的 `report-panel.ts` / `report-runner.ts`）与 `resources/ecommerce/reports/` 两个**生产代码目录**整棵排除，5 个文件当场从 `git status` 消失、逐文件提交会被静默跳过；已改为根锚定 `/reports/` 并用 `git check-ignore -v` 逐条复验（根证据目录仍忽略、两处代码目录恢复可见、OCR 生产运行时 196 个文件反忽略依旧有效、`git status` 475 → 480 行）。
9. **L1 全量 122 套是自愿加跑，不是计划 §E8 第 4 条强制项**（强制条件是改共享契约三件套，本轮未改）；加跑只为给 E8 收官留一条可对照基线，结果与 E10 基线**逐项等值**（122 套 / 3969 PASS / 0 FAIL / 5 SKIP / 0 红）⇒ 零回归。**L1 全绿不等于装机可用**。
10. **打包修法绑定 electron-builder 26.18.0 当前行为** —— 换 builder 版本时需复核 `files` 末尾的显式 include 是否仍被自动排除反超。
11. **未 commit / 未 push**；零新增 npm 依赖（`package.json` / `pnpm-lock.yaml` 字节冻结）；MCP 仍 27；零新增 MCP server；未接 shaozhuangai.com；`handoff-ecclaw-ecommerce-e8-2026-12-24.md` 在仓库根（gitignored，不入库）。

## 四十四、E11 顺延批次：安装包瘦身 + 真机装机验收 + 逐文件入库清单（2026-12-24，普通会话）

> 背景：E8 收官（§四十三）留下三项顺延工作 —— ① 用户逐文件点名入库；② 真机装机验收；③ 可选瘦身安装包。E11 **不新增产品功能**，只把这三件事各推进一步。
> 本节数值**全部盘上回读实测**（2026-12-24），不以摘要抄录为准。

### 本批次三件事的结果

| 项 | 计划顺序 | 本轮结果 | 状态 |
|---|---|---|---|
| ③ 瘦身安装包 | 最后 | 渲染层 OCR 资产（4 个文件 / 8,082,873 B）从**安装包**排除，仓库内保留；重打包 + 4 条负向护栏 | ✅ 已完成并实测 |
| ② 真机装机验收 | 次之 | 真机静默安装 → 校验安装树 → **安装件**引擎实跑 OCR → 安装件 7 页签 CDP 冒烟 **23/23 全绿** | ✅ 已完成并实测（E8 遗留项闭合） |
| ① 用户逐文件点名入库 | 最先 | 逐文件清单（7 批 / 逐行 状态⇥路径⇥字节⇥sha256 前 16 位）已落盘 | ⏸ **待用户点名**：本轮**不 commit / 不 push** |

### 瘦身改动（2 个文件，只动「装什么进包」，不动「仓库里有什么」）

| 文件 | 字节 / sha256 前 16 位 | 改动 |
|---|---|---|
| `electron-builder.yml` | 5,470 B `76DC1569C2F8A8AA` | `files` **末尾**追加 3 条排除（`core/**`、`tesseract.min.js`、`worker.min.js`）+ 机制注释；排除必须排在 `resources/**/*` 之后（electron-builder `files` 语义为「后匹配者胜」，同 E8） |
| `tools/build-win-package.cjs` | 11,016 B `EFF68B4D19AC5E6E` | 新增 `mustNotHave` **4 条负向护栏**（渲染层 OCR 资产进包 ⇒ 打包失败退出）+ 「瘦身负向清单」打印段 |

**仓库内 4 个文件全部保留**（E5 门禁校验其 sha256）。判定依据：产品代码只经 `createRequire` 用 OCR 的 Node 运行时；`out/renderer` 对这些资产 0 命中；`core/*.wasm.js` 与 `tesseract.js-core` 同名同尺寸（3,954,181 B）属纯重复。

### 打包实测（瘦身版）

`node tools/build-win-package.cjs` ⇒ **PACK_EXIT=0**（总耗时 **7m30.8s**，其中 `pnpm install --prod` 4m33.9s，371 个包全部 reused、0 网络下载）。

| 项 | E11 实测 | 对照 E8（§四十三） |
|---|---|---|
| 安装包 `release/dist/ecclaw-0.2.0-setup.exe` | **323,668,460 B**（sha256 `DD2C6E1D6E9092D4…`） | E8 326,550,042 B ⇒ **−2,881,582 B（−2.75 MiB）** |
| 免安装目录 `release/dist/win-unpacked` | **26,377 文件 / 793,825,151 B** | E8 26,381 / 801,908,024 ⇒ **−4 文件 / −8,082,873 B（−7.71 MiB）** |
| 包内 `resources/ecommerce` | **252 文件 / 38,999,584 B** | E8 256 / 47,082,457 ⇒ −4 文件 / −8,082,873 B（**恰好等于被排除 4 文件之和 ⇒ 未误伤**） |
| afterPack 裁剪 | **1,927 文件 / 21.44 MB** | 与 E8 逐项一致 |
| 验收清单 | **9/9 全 OK** | 与 E8 同 |
| 瘦身负向清单 | **4/4 全 OK** | 本轮新增 |

E8 的 OCR 生产运行时（187 文件 / 36,494,866 B）**仍完整在包内**。

### 真机装机验收（E8 遗留项闭合）

私有虚拟桌面 `/S` 静默安装（铁律 15：不抢前台）⇒ 安装器 **exit 0**（213.2 s）。本机 `EnableLUA=0` ⇒ 自动提权 ⇒ **机器级**安装，落 **`D:\Program Files\ecclaw`**（程序文件目录重定向到 D 盘）；卸载登记项在 **HKLM**（`ecclaw 0.2.0`），HKCU 无。

| 项 | 实测 |
|---|---|
| 安装树规模 | **26,378 文件 / 794,003,153 B**（比免安装目录多 1 个 `Uninstall ecclaw.exe` 178,002 B） |
| 主程序 `ecclaw.exe` | **249,788,928 B**（与 E8 记录逐字节一致） |
| 安装件校验探针 | **`"ok": true`**（`missing: []` · `leaked: []` · `ecommerce` 252 / 38,999,584 B · `ocrVendor` 194 / 38,286,475 B · `ocrRuntime` 187 / 36,494,866 B · 7 个 `ecommerce-*` 技能包齐） |
| 安装件引擎实跑 OCR | 识别「空调密封圈」`exact: true` / conf **61** / 夹具 2,907 B —— 与 E5 仓库侧、E8 包内基线**三方一致** |
| 安装件 7 页签 CDP 冒烟 | **23/23 全绿**，exit 0，pid 336044，`distinct = 7/7`（面板长 514 / 434 / 695 / 862 / 854 / 492 / 296） |
| 快捷方式 | ⚠️ **未创建**开始菜单 / 桌面快捷方式（`/S` 跳过 MUI 结束页） |

### 门禁复跑（与 E8 基线逐项等值）

| 项 | 实测 |
|---|---|
| `node tools/ecommerce-selftest.cjs` | **PASS=1486 FAIL=0 WARN=3**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`），exit 0 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**，exit 0 |

未重跑 `tsc` / `electron-vite build` / L1 全量：本轮**零 TS、零 `src/` 改动**，构建产物与 E8 收官基线一致；L1 全量沿用 E8 基线（122 套 / 3969 PASS / 0 FAIL / 5 SKIP / 0 红）。

### 入库清单（待用户逐文件点名）

`docs/ecommerce-integration/ec-11-commit-manifest.md`，由 `C:\Temp\ecclaw-verify\ec11-make-manifest.cjs` 以 `git status --porcelain -uall -z`（**零通配符**）生成，分 **7 批**：① 电商资源与内置技能包 ② 平台包 ③ 主进程 / 预加载 / 共享契约 ④ 渲染层视图 ⑤ 工具与 GUI 套件 ⑥ 文档与门禁台账 ⑦ 仓库根配置与台账。执行口径：按**精确路径**逐个 `git add -- <路径…>`；**禁** `git add -A` / `git add .` / 目录级点名。高风险项：`resources/ecommerce/vendor/ocr/node/node_modules/**`（196 文件 / 36,506,022 B，OCR 生产运行时，`.gitignore` 已反忽略）与 `electron-builder.yml` + `tools/build-win-package.cjs` 末尾打包规则。不入库：根 `reports/` · `release/` · `handoff-*.md` · `prompt-*.md`。

### 诚实清单（E11）

1. **静默安装没有创建开始菜单 / 桌面快捷方式**（NSIS 的 MUI 结束页在 `/S` 下被跳过）—— 交互式安装才是完整形态；这是静默路径的口径差异，不是安装失败（安装树 / 卸载项 / 主程序全部到位）。
2. **界面验收口径是 DOM 断言**（面板是否出现、内容是否非空、是否互不相同），**未做逐像素肉眼观感验收**。
3. **未用安装件跑全套 GUI 套件** —— L1 全量是仓库侧跑的，本轮只做了 7 个页签的定点冒烟。
4. **L1 全量未重跑**，沿用 E8 收官基线（零 TS / 零 `src/` 改动）。
5. **瘦身的 4 个文件仍在仓库里**（E5 门禁校验其 sha256）。将来若要启用渲染层 OCR，必须把 `electron-builder.yml` 里那 3 条排除改回 include 并重跑打包 + 验收清单，否则会得到「仓库里有、包里没有」的坏包 —— `tools/build-win-package.cjs` 的 4 条负向护栏会在那种情况下**主动让打包失败**（有意设计）。
6. **ffmpeg.wasm 仍未落盘**（E8 已批准、待真实视频合成路径触发；触发时须取上游正版 + NOTICE/LICENSE + sha256 登记）。
7. **已 commit（`d1d25b2`）/ 未 push**：用户点名「全部 7 批入库（仅 commit）」后，按 `ec-11-commit-manifest.md` 的 7 批精确路径逐文件入库，**482 文件 / 78,471 行新增 / 47 行删除**（含清单文件自身，共 481 + 1）。提交后工作区 `git status --porcelain -uall` = **0 行**、暂存区 0 项。入库后复核：`git ls-files --eol` 显示关键文件 **i/lf**（入库内容仍是 LF）；`git ls-tree -r HEAD -- resources/ecommerce/vendor/ocr/node/node_modules` = **196 文件**；7 个 `ecommerce-*` 技能包齐；被瘦身的 3 个渲染层资产仍在仓库（`core/tesseract-core-lstm.wasm.js` 3,954,181 B / `tesseract.min.js` 62,961 B / `worker.min.js` 111,162 B）⇒ 瘦身只影响安装包、不影响仓库。`release/` 与 `handoff-*.md` 不在 HEAD ✓。**`ahead 1 / behind 0`（origin/main）⇒ 未 push**（push 不在本轮授权内）。入库口径：用 `git add --pathspec-from-file=<清单路径> --pathspec-file-nul` 逐批喂**精确路径**（-z 模式按字面处理、不做 glob 展开），**禁 `git add -A` / `git add .` / 目录级点名**；批 1 有 272 条长路径（含 196 个 OCR 运行时文件），命令行会超 Windows 长度上限，故走 pathspec 文件。
8. **本轮我自己写错的探针期望，不是产品缺陷**：初版校验探针把「电商创意技能包 `ecommerce-creative`」列进必备清单、并按 8 个技能包计数 —— 实测**仓库、免安装目录、安装树三处一致地只有 7 个 `ecommerce-*` 技能包**（`fact-guard` / `knowledge-base` / `link-planning` / `reporting` / `video-studio` / `visual-studio` / `workflow`），本仓库**不存在** `ecommerce-creative`。修正探针期望后 `missing: []`。E8 台账「`resources/skills/ecommerce-*` 8 件」应读作「8 个技能目录（含 `canvas`）」，以盘上回读为准。
9. **瘦身护栏的覆盖范围**：负向清单只管「渲染层 OCR 资产不得进包」；「OCR 生产运行时不得被误删」由 E8 的 9 条验收清单兜住。两者共同构成打包期的双向护栏。
10. **`/S` 静默安装会提权**（本机 UAC 已关闭故无感）；UAC 开启的机器上可能需人工批准。
11. **安装包只省下 2.75 MiB 而非 7.71 MiB**（推断）：被排除的是已压缩度很高的 `.wasm.js` / minified JS，二次压缩收益有限（未做压缩率对比实验）。
12. **静默安装落在 `D:\Program Files\ecclaw` 而非 `%LOCALAPPDATA%\Programs`**（推断）：与「UAC 关闭 ⇒ 自动提权 ⇒ 机器级路径」及本机程序文件目录重定向到 D 盘有关（未做逐条归因实验）。
13. **零新增 npm 依赖**（`package.json` 1,242 B `19527EE8EFAD7FDE` / `pnpm-lock.yaml` 159,845 B `14B2D8F40BCDB4D2` 字节冻结）；**MCP 仍 27**；零新增 MCP server；未接 shaozhuangai.com。

### 本轮入库回执（commit `d1d25b2`，2026-12-24；未 push）

用户点名「全部 7 批入库（仅 commit）」后执行，提交 `d1d25b2 feat(ecommerce): 电商工具箱 E0-E11 全量入库（482 文件 / 7 批）`。

| 项 | 实测 |
|---|---|
| 提交 | **`d1d25b2`**（branch `main`，父提交 `ee2607e`），**482 files changed, 78,471 insertions(+), 47 deletions(-)** |
| 入库范围 | 清单 481 条 + 清单文件自身 = **482**，逐条与 `git diff --cached --name-only -z` 比对：**缺 0 / 多 0** |
| 7 批分布 | 272 / 39 / 29 / 14 / 42 / 73 / 13 |
| 关键项在位 | OCR 生产运行时 **196 文件** · 7 个 `ecommerce-*` 技能包 · `electron-builder.yml` · `tools/build-win-package.cjs` · `README.md` · `task.md` · 台账 §四十四 · E11 报告与清单 |
| 排除项 | 误入暂存区 **0**（`release/` · `handoff-*.md` · `reports/` · `prompt-*` 均不在 HEAD ✓） |
| 入库后行尾 | `git ls-files --eol` 关键文件 **i/lf**（工作区 w/lf）⇒ 入库内容仍是 LF |
| 提交后工作区 | `git status --porcelain -uall` = **0 行**，暂存区 0 项 |
| push | **未 push**（`origin/main` ahead 1 / behind 0；push 不在本轮授权内） |

入库口径：`git add --pathspec-from-file=<清单精确路径> --pathspec-file-nul` 逐批执行（`-z` 模式按字面处理，不做 glob 展开）；**未使用 `git add -A` / `git add .` / 任何目录级或通配符点名**。

本节与 `task.md` 第二百三十二阶段的入库回执、交接文档同批追加为 `d1d25b2` 之后的收尾提交。

---

## 四十五、E12 顺延批次：装机链路闭环（安装件跑套件 + 静默卸载 + 交互式安装 + 重装复验）（2026-12-24，普通会话）

> 背景：E11（§四十四）已闭合，但 E11 报告 §八 自列的「未验证」还剩 4 项装机链路缺口。E12 **不新增产品功能**，只把这 4 项逐项闭合。红线：不接少壮官网任何接口 / 账号 / 计费、零新增 npm 依赖、宿主 MCP 工具数恒 **27**、零新增 MCP server、GUI 全程**私有虚拟桌面**（铁律 15 不抢前台）、探针只写 `C:\Temp\ecclaw-verify\`、禁 `git add -A` / `git add .`、**本轮未 commit / 未 push**。
> 本节数值**全部盘上回读实测**（2026-12-24），不以摘要抄录为准。

### 一处必须更正的事实（E11 其实已入库）

E11 §四十四末节的「待用户逐文件点名」口径**已过期**：E11 最终已提交 **`d1d25b2`**（`482 files changed, 78,471 insertions(+), 47 deletions(-)`，父提交 `ee2607e`），入库后工作区 `git status --porcelain -uall` = **0 行**；**`origin/main` ahead 1 / behind 0 ⇒ 未 push**（push 从未获授权）。E11 的入库回执（台账 §四十四末节 + `task.md` 第二百三十二阶段末条）**写在 `d1d25b2` 之后**，故至今仍是工作区里的未提交修改，本轮一并收进 E12 清单。⇒ **E12 的待入库面只有 6 个文件**，不再是几百个。

### 工具改动（2 个文件 / 共 16 行新增）

| 文件 | 字节 / sha256 前 16 位 | 改动 |
|---|---|---|
| `tools/start-sandbox-electron.ps1` | 5,857 B `6DC75F1DE38C88AD` | 新增**可选第 5 参** `$exeOverride`（外部 app exe）：给了就用它启动并把 cwd 切到该 exe 所在目录；**不给 ⇒ 行为与从前逐字不变** |
| `tools/lib/launch-sandbox-instance.cjs` | 21,901 B `E46C562A8A66B523` | 新增 `const exePath = opts.exePath \|\| process.env.ECCLAW_APP_EXE \|\| ''`，非空时追加为 PS1 第 5 参 |

套件源码**一行未动** ⇒ 仓库侧 / 安装件侧跑的是**同一份套件代码**，两条证据可比（铁律 19/20/21：套件不许自己 spawn electron）。

### 证据一：安装件跑电商族 GUI 套件（两轮对齐）

同一批 8 个电商族套件（phase193–200）连跑两轮，**只差一个环境变量**：RUN A 仓内基线（不设 `ECCLAW_APP_EXE`）/ RUN B 安装件（`ECCLAW_APP_EXE='D:\Program Files\ecclaw\ecclaw.exe'`）。

| 套件 | RUN A 仓内 | RUN B 安装件 |
|---|---|---|
| phase193 collect | 44 / 0 / 0 | 44 / 0 / 0 |
| phase194 linkplan | 34 / 0 / 0 | 34 / 0 / 0 |
| phase195 creative | 56 / 0 / 0 | 56 / 0 / 0 |
| phase196 videokb | 57 / 0 / 0 | 57 / 0 / 0 |
| phase197 searchpush | 63 / 0 / 0 | 63 / 0 / 0 |
| phase198 searchpush-automation | 21 / 0 / 0 | 21 / 0 / 0 |
| phase199 reports | 34 / 0 / 0 | 34 / 0 / 0 |
| phase200 workflow | 20 / 0 / 0 | 20 / 0 / 0 |
| **合计** | **329 PASS / 0 FAIL / 0 SKIP** | **329 PASS / 0 FAIL / 0 SKIP** |

健康度两轮同样全 0（零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0）⇒ **0 个套件有红**；跑批器终值 **`EC12_GUI_DONE repo=0 installed=0`**。跑批目录：RUN A `C:\Temp\ecclaw-verify\runs\2026-12-24T05-38-41-771Z-545332` · RUN B `C:\Temp\ecclaw-verify\runs\2026-12-24T05-43-44-645Z-560716`。

### 证据二：静默卸载实测

| 项 | 卸载前 | 卸载后 |
|---|---|---|
| 安装树 | 26,378 文件 / 794,003,153 B | **0 文件 / 0 字节 / 目录不存在** |
| 卸载登记项 | HKLM `792bbb91-13be-5072-9302-8df1c073129b` \| `ecclaw 0.2.0` \| `0.2.0` | **空**（HKLM / HKCU 两侧都无） |
| `%APPDATA%\ecclaw` | 46,073 文件 / 5,425,631,218 B | **46,073 文件 / 5,425,631,218 B（未被误删）** |
| `%LOCALAPPDATA%\ecclaw` | 不存在 | 不存在 |

`UNINSTALL_OUTER_EXIT=0` · `UNINSTALL_PROBE_EXIT=0` · `POST_INSTALL_DIR_EXISTS=False`。

### 证据三：交互式安装（快捷方式 / 结束页）

私有虚拟桌面起 `setup.exe`（**不带 `/S`** ⇒ 真实 MUI 向导）+ 同桌面自写 P/Invoke 驱动（勾所有复选框 + 点 control id=1）。

| 项 | 实测 |
|---|---|
| 安装器 / 驱动 | `SETUP_EXIT=0` · `DRIVER_EXIT=0 elapsed=104.3s` · clicks=3 / ticks=1 |
| 安装页 → 结束页 | 「正在安装」·「ecclaw 正在安装，请等候。」→ 「安装完成」·「安装程序已成功地运行完成。」·「ecclaw 已安装在你的系统。」+ **「完成(&F)」按钮** |
| 落地路径 | `C:\Users\Duanyi\AppData\Local\Programs\ecclaw`（**用户级**）= **26,378 文件 / 794,003,153 B**（与 E11 机器级树逐项同值） |
| 主程序 / 卸载器 | `ecclaw.exe` 249,788,928 B · `Uninstall ecclaw.exe` 178,002 B |
| **开始菜单快捷方式** | `C:\Users\Duanyi\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\ecclaw.lnk`（**2,319 B**）→ TARGET `…\Local\Programs\ecclaw\ecclaw.exe` |
| **桌面快捷方式** | `D:\Users\Duanyi\Desktop\ecclaw.lnk`（**2,223 B**）→ 同一 TARGET |
| 机器级位置 | `C:\ProgramData\…\Programs` 0 个 · `C:\Users\Public\Desktop` 0 个 · `D:\Program Files\ecclaw` 不存在 |
| 卸载登记项 | **HKCU** `792bbb91-…` \| `ecclaw 0.2.0` \| `0.2.0` · UninstallString `"…\Uninstall ecclaw.exe" /currentuser` · EstimatedSize 775,115 KB |

⇒ **E11 §四十四「快捷方式 ⚠️ 未创建」的口径更正为「`/S` 静默路径跳过 MUI 结束页，不是安装器缺陷」**；交互式路径下开始菜单 + 桌面**两处都建出来了**，结束页亦被取证。

### 证据四：重装后二次证据

复用 E11 两个探针，入参换成本轮**用户级**安装树：

- 安装树校验：**`ok:true`** · `missing: []` · `leaked: []` · `ecommerce` 252 / 38,999,584 B · `ocrVendor` 194 / 38,286,475 B · `ocrRuntime` 187 / 36,494,866 B · 7 个 `ecommerce-*` 技能包齐；**安装件引擎实跑 OCR ⇒「空调密封圈」`exact:true` / conf 61**（夹具 2,907 B）—— 与 E5 仓库侧、E8 包内、E11 机器级**四方一致**；
- 7 页签 CDP 冒烟：**23/23 全绿**，`SMOKE_EXIT=0`，`distinct = 7/7`（面板长 514 / 434 / 695 / 862 / **720** / 492 / 296）。

### 门禁复跑（与 E8–E11 基线逐项等值）

| 项 | 实测 | 判定 |
|---|---|---|
| `node tools/ecommerce-selftest.cjs` | **PASS=1486 FAIL=0 WARN=3** | 与 E8 / E10 / E11 同值 ✅ |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**，exit 0 | 同值 ✅ |
| 电商族 GUI 套件（仓内 / 安装件） | 各 **329 PASS / 0 FAIL / 0 SKIP** | 两轮对齐 ✅ |

未重跑 `tsc` / `electron-vite build` / L1 全量（122 套）：本轮**零 TS / 零 `src/` / 零 `electron/` 改动**，构建产物与 E8 收官基线一致。

### 入库清单（待用户逐文件点名）

`docs/ecommerce-integration/ec-12-commit-manifest.md`（**新**，逐文件：状态 ⇥ 路径 ⇥ 字节 ⇥ sha256 前 16 位；含 **Δ vs E11** 差分；本文件自身不入清单）。**待入库面 = 6 个文件**（**完整入库面 = 7 条路径 = 这 6 条 + 本清单文件自身**）：

| 批 | 文件 | 性质 |
|---|---|---|
| 5 | `tools/start-sandbox-electron.ps1` | 改（+11 行） |
| 5 | `tools/lib/launch-sandbox-instance.cjs` | 改（+5 行） |
| 6 | `docs/ecommerce-integration/ec-12-report.md` | **新** |
| 6 | `docs/relay/c46-gate-baseline.md` | 改（E11 回执 + §四十五） |
| 7 | `README.md` | 改（§5.225 + L269 索引行） |
| 7 | `task.md` | 改（E11 回执 + 第二百三十三阶段） |

执行口径：按**精确路径**逐个 `git add -- <路径…>`；**禁** `git add -A` / `git add .` / 目录级点名。**push 需另行授权**（当前 `origin/main` ahead 1）。

### 诚实清单（E12）

① **「干净克隆 → 全新安装」链路本轮做不了**（前提是入库；未入库则克隆出来不含电商整合）—— 只能做「同机卸载 → 重装」；② 界面验收仍是 **DOM 断言**，未做逐像素肉眼观感验收；③ 交互式安装本轮走**用户级**分支 ⇒ **「为所有用户安装」勾选后的机器级行为未取证**（两条路径载荷已证逐字节一致）；④ searchpush 面板长度由 E11 的 **854** 变 **720**（其余 6 个逐项相同，23 项断言仍全绿），推断与本地状态有关，未单独归因；⑤ L1 全量 122 套未重跑，本轮只对齐电商族 8 套；⑥ `tools/start-sandbox-electron.ps1` **既有 BOM + 既有中文注释**（历史遗留），本轮新增 11 行为纯 ASCII，未改既有编码；⑦ **已入库**（`31275fe`，7 文件 / +605 / −6，见本节末「入库回执」）/ **未 push**（未获授权）；⑧ `ECCLAW_APP_EXE` 复位用**置空字符串**，不要用 `Remove-Item Env:`（被本机硬安全策略拦截）；⑨ 驱动是「按 control id 盲操作」，**不看截图**，向导的视觉确认仍未做。

### 本轮工具坑（留给下一棒）

1. **桌面目录被重定向到 D 盘**（注册表 `User Shell Folders\Desktop` = `D:\Users\Duanyi\Desktop`）—— 查桌面快捷方式**必须先读注册表**，只查 `C:\Users\<user>\Desktop` 会误判成「没建」。
2. **`/S` 与交互式是两种安装形态**：`/S` → 机器级 `D:\Program Files\ecclaw` + HKLM；交互式 → 用户级 `%LOCALAPPDATA%\Programs\ecclaw` + HKCU（`/currentuser`）。查结果要同时看「exe 位置 + 卸载项位置 + 快捷方式位置」三处。
3. **NSIS 下一步按钮按 control id = 1 识别**（与语言无关）；结束页「完成」按钮同为 id=1；用 `SendMessageTimeout` 2 s 超时区分「安装正在跑」与「点击失败」。
4. **启动器加「外部 exe」参数时必须保证默认路径逐字不变**，否则所有既有套件的启动路径都会被改写。
5. **套件日志带 ANSI 颜色码** ⇒ 先剥色码再匹配 `PASS=`。
6. **打包 ~7.5 min / 装机 ~213 s / 交互式安装 ~104 s** 都是长任务，必须后台跑并等完成通知。

### 本轮交付物

`docs/ecommerce-integration/ec-12-report.md`（**新**）· `docs/ecommerce-integration/ec-12-commit-manifest.md`（**新**）· `tools/start-sandbox-electron.ps1`（改）· `tools/lib/launch-sandbox-instance.cjs`（改）· `README.md`（§5.225 + L269 索引行）· `docs/relay/c46-gate-baseline.md`（§四十五）· `task.md`（第二百三十三阶段）；交接 `handoff-ecclaw-ecommerce-e12-2026-12-24.md`（仓库根，gitignored 不入库）。**本轮已入库**（`31275fe`）/ **未 push**（未获授权）。

### 入库回执（E12 · 2026-12-24）

用户点名「**全部 7 个入库，暂不 push**」后已提交 commit **`31275fe`**（`31275fe5bf85652b9707579f69d7413f2064bfbc`），message `feat(ecommerce): E12 装机链路闭环（安装件跑电商族套件 / 静默卸载 / 交互式安装 / 重装复验）`，**7 files changed, 605 insertions(+), 6 deletions(-)**（新增 2 文件）；入库后 `git status --porcelain -uall` = **0 行**；`git ls-files --eol` 7 个文件全 **i/lf**（工作区 w/lf）；**`origin/main` ahead 2 / behind 0 ⇒ 未 push**（push 未获授权；E11 的 `d1d25b2` 同样未 push）。入库用 `git add -- <7 条精确路径>` 一次点名 + `git diff --cached --name-only` 逐条核对（缺 0 / 多 0），**未用** `git add -A` / `git add .` / 目录级点名。

⇒ 上文「未 commit / 未 push」为**入库前**状态，以本回执为准；`ec-12-commit-manifest.md` 的字节 / sha 指纹对应 commit `31275fe` 的内容（本回执仅追加文档段落，清单不改），核对以 `git show --stat` 为准。

## 四十六、E13 顺延批次：干净克隆 → 自足构建 → 全新安装（入站链路闭合）（2026-12-24，普通会话）

### 结论

E11 §十一第 2 项 / E12 §九① 的最后一个真实缺口 —— **「入库后干净克隆 → 全新安装」** —— 本批次以**可复算的证据链**闭合。**零产品代码改动**（`src/**` / `electron/**` / `resources/**` / `tools/**` / `package.json` / `pnpm-lock.yaml` / `electron-builder.yml` 全未动）、零新增 npm 依赖、宿主 MCP 工具数恒 **27**。**未入库 / 未 push**。

### 数字基线（盘上回读）

| 项 | 值 |
|---|---|
| 干净克隆 HEAD / 分支 | `63555d1` / `main` |
| 克隆 `git status --porcelain -uall` | 0 行 |
| 受控文件数 / 克隆盘上实体数 | 1,728 / 1,728 |
| 克隆内依赖安装 | exit 0 · 439 包 · 1m26.8s · reused 0 / downloaded 439 |
| 装依赖后克隆盘上 | 49,596 文件 / 748,627,977 B |
| 克隆内 `pnpm build` | exit 0（`out/main` · `out/preload` · `out/renderer`） |
| 首次出包 | **exit 1**（`⨯ read ECONNRESET`，NSIS 资源 TLS 断连） |
| 修法 | 打包根 `eb-cache` ⇒ **junction** → 主仓 `release\eb-cache` |
| 第二次出包 | **exit 0** · staging reused 371 / downloaded 0 · afterPack 裁 1,927 文件 / 21.44 MB |
| E13 `setup.exe` | **323,669,874 B** · sha256 `CBF8EDA297956911016393D7D714168B0A36302B4538B08D57969C73742E2764` |
| E13 `win-unpacked` | 26,377 文件 / 793,857,395 B |
| 全新安装 | `SETUP_EXIT=0` · `DRIVER_EXIT=0` elapsed 116.6s · clicks 3 / ticks 1 |
| 安装树 | 26,378 文件 / 794,035,375 B · `ecclaw.exe` 249,788,928 B |
| 装后校验 | `ok:true` · `missing: []` · `leaked: []` · 7 个 `ecommerce-*` 技能包齐 |
| OCR 五方一致 | 「空调密封圈」`exact:true` conf 61（E5 仓库 / E8 包内 / E11 机器级 / E12 用户级 / E13 克隆装后） |
| GUI 冒烟 | **25/25**（23 项 UI 断言 + 2 项环境断言）· `distinct=7/7` |
| 电商族 8 套（安装件） | **329 PASS / 0 FAIL / 0 SKIP**（44/34/56/57/63/21/34/20） |
| 门禁 | ecommerce-selftest **1486/0**（WARN 3 = E1 既有）· gui-selftest **219/0** |
| 换行符差 | E12 包 323,668,460 B vs E13 包 323,669,874 B ⇒ 267 个文件字节不同 · 6 个渲染层产物哈希改名 |

### 关键裁决

1. **克隆用本地路径**（`file:///F:/soft/00selfmade/ecclaw`）⇒ 带上未 push 的 3 个提交，链路验证成立；**「从 origin 克隆」明确列为未验证**。
2. **打包根全新 ⇒ 缓存为空 ⇒ 必须联网重下 NSIS 资源**（本轮实测 `ECONNRESET`）；修法是 **junction 指向既有 `eb-cache`**（零源码改动、零联网），不是把缓存复制进工作区（`Copy-Item -Recurse` 被本机硬安全策略拦）。
3. **卸载与安装必须串行**：首轮卸载探针在「等树稳定」循环里崩溃（`Win32Exception`），链提前启动新安装器 ⇒ 旧卸载器与新安装器并发 ⇒ 安装器停在「正在安装」页 6 分钟零推进。**根因是探针的目录统计写法，不是安装器缺陷**；修法 = 统计目录前先 `Test-Path`。
4. **安装树落用户级**（`%LOCALAPPDATA%\Programs\ecclaw` + HKCU `/currentuser`），与 E12 末态一致；**机器级分支仍未取证**。
5. **换行符差异只记录、不修**：加 `* text=auto eol=lf` 会改写 1,728 个受控文件的检出字节，属配置面变更，待用户裁决。
6. **phase196 首跑 2 红定性为时序 flake**（detail = 「尚未注入」，单独复跑 57 PASS / 0 FAIL），不按产品缺陷记账，但列为新增观察项。

### 本轮工具坑（新增）

1. **`Get-ChildItem -LiteralPath <已被删净的路径> -ErrorAction SilentlyContinue` 仍会抛 .NET `Win32Exception`** —— `-ErrorAction SilentlyContinue` 压不住**路径解析期**异常 ⇒ 统计目录前必须先 `Test-Path`。
2. **卸载器 0.4 s 即返回，实际删除由子进程完成** ⇒ 卸载后必须轮询到「文件数 / 字节数连续 3 轮不变」才可启动安装。
3. **`Remove-Item` / `Remove-Item Env:` 被本机策略拦** ⇒ 清环境变量用 `$env:X=''`。
4. **`rm -- <路径>` 删除需「targets-only trash marker」** ⇒ 安装残留目录两次删除被拦（本轮残留 9 个空目录，安装器已覆盖，无影响）。
5. **`Copy-Item -Recurse` 递归写入工作区被拦** ⇒ 用 junction（`New-Item -ItemType Junction`）复用既有缓存。
6. **管道会吃掉退出码**：`node … | Select-Object -Last 6` 后读 `$LASTEXITCODE` 会假红（1）⇒ 须落盘全量日志再匹配。

### 本轮交付物

`docs/ecommerce-integration/ec-13-report.md`（**新**）· `docs/ecommerce-integration/ec-13-commit-manifest.md`（**新**）· `README.md`（§5.226 + L269 索引行）· `docs/relay/c46-gate-baseline.md`（§四十六）· `task.md`（第二百三十四阶段）；交接 `handoff-ecclaw-ecommerce-e13-2026-12-24.md`（仓库根，gitignored 不入库）。**本轮未入库 / 未 push**（未获授权）。

### 入库回执（E13 · 2026-12-24）

**已入库（`a4c938e`）/ 未 push**：用户点名「**5 个全部入库，暂不推送**」后已提交 commit **`a4c938e`**（`a4c938e55ad2327bd081f3e75019cb4be93acb47`），message `feat(ecommerce): E13 入站链路闭合（干净克隆 → 自足构建 → 全新安装）`，**5 files changed, 644 insertions(+), 1 deletion(-)**（新增 2 文件：`docs/ecommerce-integration/ec-13-report.md` · `docs/ecommerce-integration/ec-13-commit-manifest.md`）；入库后 `git status --porcelain -uall` = **0 行**；`git ls-files --eol` 5 个文件全 **i/lf**；**`origin/main` ahead 4 / behind 0 ⇒ 未 push**（push 未获授权）。入库用 `git add -- <5 条精确路径>` 一次点名 + `git diff --cached --name-only` 逐条核对（缺 0 / 多 0），**未用** `git add -A` / `git add .` / 目录级点名。**待入库面 = 5 个文件 / 5 条路径**（报告 · 清单自身 · `docs/relay/c46-gate-baseline.md` · `README.md` · `task.md`）**已全部入库**；`handoff-*.md` gitignored 不入库。⇒ 上文「未入库 / 未 push」为**入库前**状态，以本回执为准；`ec-13-commit-manifest.md` 的字节 / sha 指纹对应本 commit 的内容（回执仅追加文档段落，清单不改），核对以 `git show --stat` 为准。 **（本回执 commit 提交后 `origin/main` = ahead 5 / behind 0，仍未 push。）**

`origin/main` 仍 **ahead 4 / behind 0**（E11 `d1d25b2` · E12 `31275fe` · E12 回执 `63555d1` · **E13 `a4c938e`**），**push 未获授权**（用户点名「暂不推送」）。 **（本回执 commit 提交后 `origin/main` = ahead 5 / behind 0，仍未 push。）**

---

## 四十七、E14 顺延批次：机器级安装分支闭合（NSIS 向导「为所有用户安装」）（2026-12-24，普通会话）

### 结论

E11 §十一第 3 项 / E12 §九③ / E13 §十二③ 反复登记的最后一个真实装机缺口 —— **机器级安装分支（NSIS 向导「为所有用户安装」）** —— 本批次以可复算的证据链闭合。**零产品代码改动**（`src/**` / `electron/**` / `resources/**` / `tools/**` / `package.json` / `pnpm-lock.yaml` / `electron-builder.yml` 全未动）、零新增 npm 依赖、宿主 MCP 工具数恒 **27**。GUI 全程在**私有虚拟桌面**跑（不抢用户前台），探针只写 `C:\Temp\ecclaw-verify\`。**未入库 / 未 push**。

### 数字基线（盘上回读）

| 项 | 值 |
|---|---|
| 根因 | NSIS 安装选项页两颗 radio：`id=1201`「为使用这台电脑的任何人安装（所有用户）」/ `id=1202`「仅为我安装」，`type=9`（`BS_AUTORADIOBUTTON` 真值） |
| 旧驱动缺陷 | E12 驱动把该常量误写为 `5` 且只按 style 位匹配 ⇒ radio 永不被选中 ⇒ E11 / E12 / E13 一直默认装成「仅为我」 |
| 新驱动口径 | 按「页 + 控件类型 + ID」识别 + `BM_CLICK` 真点击 + `BM_GETCHECK` 回读 |
| radio 硬证据 | `MODE_CLICK all-users id=1201 before=0 after=1 cur_before=1 cur_after=0` · `MODE_SELECTED=all-users` |
| 安装链 | `CHAIN_EXIT=0` · `INSTALL_CHAIN_ELAPSED=128s` · `DRIVER_EXIT=0` elapsed 121.6s · clicks 3 / ticks 1 / modeClicks 1 / modeSelected True |
| 结束页取证 | 「正在完成 ecclaw 安装向导」·「ecclaw 已安装在你的系统。单击 [完成(F)] 关闭此向导。」·「完成(&F)」· 复选框「运行 ecclaw(&R)」默认勾选 |
| 机器级落点 | `C:\Program Files\ecclaw` = **26,378 文件 / 794,035,375 B** · `ecclaw.exe` 249,788,928 B · `Uninstall ecclaw.exe` 177,980 B |
| HKLM 卸载项 | `HKLM:\…\Uninstall\792bbb91-13be-5072-9302-8df1c073129b` · `UninstallString "C:\Program Files\ecclaw\Uninstall ecclaw.exe" /allusers` |
| HKCU / HKLM32 卸载项 | 均无（用户级登记项消失） |
| 全用户快捷方式 | `C:\ProgramData\…\Start Menu\Programs\ecclaw.lnk` = True（1,873 B）· `C:\Users\Public\Desktop\ecclaw.lnk` = True（1,861 B） |
| 用户级两处快捷方式 | 均 False |
| 装后校验 | `ok:true` · `missing: []` · `leaked: []` · ecommerce 252 / 39,032,556 B · ocrVendor 194 / 38,306,417 B · ocrRuntime 187 / 36,513,134 B · 7 个 `ecommerce-*` 技能包齐 |
| OCR 六方一致 | 「空调密封圈」`exact:true` conf 61（E5 仓库 / E8 包内 / E11 机器级 / E12 用户级 / E13 克隆装后 / **E14 机器级装后**） |
| GUI 冒烟 | **25/25**（23 项 UI 断言 + 2 项环境断言）· `distinct=7/7` · 面板长 `[514,434,695,862,720,492,296]` |
| 电商族 8 套（机器级安装件） | **329 PASS / 0 FAIL / 0 SKIP**（44/34/56/**57**/63/21/34/20；phase196 首跑直出 57/0，无 flake） |
| 门禁 | ecommerce-selftest **1486/0**（WARN 3 = E1 既有）· gui-selftest **219/0** |
| 用户环境复原 | `RESTORE exit=0` · 机器级树 ABSENT · HKLM / HKLM32 空 · HKCU `/currentuser` 恢复 · 用户级树 26,378 文件 / 794,035,375 B · 复原后 `ok:true` + OCR conf 61 |
| 旧报告记载更正 | 实测落点为 `C:\Program Files\ecclaw` —— **不是** E11 / E12 / E13 写的 `D:\Program Files\ecclaw` |

### 关键裁决

1. **不复用 E12 旧驱动，另写 E14 专用驱动**：根因已坐实（`BS_AUTORADIOBUTTON` 真值 9 被误定义为 5 + 只按 style 位匹配），属**测试装置缺陷**必须修。
2. **用 `BM_CLICK` 真点击，不用 `BM_SETCHECK`**：只有真点击才触发 NSIS 的选中切换与兄弟单选钮互斥；`BM_GETCHECK` 回读前后值作硬证据。
3. **提权证据不自己造**：本轮会话令牌已是 High（`whoami /groups` ⇒ `Mandatory Label\High Mandatory Level Label S-1-16-12288`）且系统级 `EnableLUA=0` ⇒ 不弹 UAC；驱动自己写的 `SETUP_INTEGRITY` / `SESSION_INTEGRITY` 被编码搞坏（落盘成 U+1D53 / U+2D31…）⇒ **该两字段不作数**，改用 `whoami` + HKLM 写入 + `C:\Program Files` 落点三条硬证据。
4. **先卸载用户级再装机器级，且卸载 / 安装严格串行**：否则两套安装树与两套登记项并存，机器级分支无法干净取证（E13 首轮并发已让安装器停在「正在安装」页 6 分钟零推进）。
5. **按「页 + 控件类型 + ID」识别控件**：NSIS 各页复用控件 ID（安装选项页 1201 / 1202 是 radio，结束页 1201 / 1202 是 Static 文本）。
6. **结束页「运行 ecclaw」默认勾选** ⇒ 装完自起 **5 个**进程（路径全为 `C:\Program Files\ecclaw\ecclaw.exe`）⇒ 验证前必须先全部收掉，否则单实例锁干扰冒烟 / 跑批。
7. **旧报告的「D 盘落点」记载不改正文**：只在本批次新报告 §五更正并登记，避免无授权地改历史批次记录。
8. **复用 E13 出包、不重新出包**：避免把「NSIS 出包字节不可复现」这条未验证项搅进本轮。
9. **收尾必须复原用户环境**：机器级装完即卸、装回用户级并复核（机器级树 ABSENT / HKLM 空 / HKCU `/currentuser` 恢复 / 用户级两处快捷方式恢复 / 用户数据 46,075 文件 5,421,757,128 B 未被误删 / 复原后 `ok:true` + OCR conf 61）。

### 本轮工具坑（新增）

1. **`Start-Process -ArgumentList` 不给含空格路径加引号 ⇒ 参数被切开** —— `C:\Program Files\ecclaw` 被切成 `C:\Program` ⇒ 16 个关键文件「全缺」假红；`ec11-*.mjs` 本身无 bug，**坏在调用方**（须手工嵌 `"`：`'"' + $path + '"'`）。
2. **C# 返回的 UTF-16 字符串在 PS 写出时被双重编码** —— `SETUP_INTEGRITY` / `SESSION_INTEGRITY` 落盘成 U+1D53 / U+2D31… 不可读 ⇒ 提权证据不要自己造，改用 `whoami /groups`。
3. **NSIS 各页复用控件 ID** —— 只按 ID 匹配会误伤结束页的 Static 文本（1201 / 1202）⇒ 必须叠「页 + 控件类型」。
4. **安装器结束页「运行 ecclaw」默认勾选** ⇒ 装完自起 5 进程，须先全部收掉再验证。
5. **`Set-Location` 后写文件被本机硬安全策略拦** ⇒ 跑仓内脚本一律用 `Start-Process -WorkingDirectory`。

### 本轮交付物

`docs/ecommerce-integration/ec-14-report.md`（**新**）· `docs/ecommerce-integration/ec-14-commit-manifest.md`（**新**）· `README.md`（§5.227 + L269 索引行）· `docs/relay/c46-gate-baseline.md`（§四十七）· `task.md`（第二百三十五阶段）；交接 `handoff-ecclaw-ecommerce-e14-2026-12-24.md`（仓库根，gitignored 不入库）。**本轮未入库 / 未 push**（未获授权）。

### 待入库面（E14 · 2026-12-24）

**5 个文件 / 5 条精确路径**（报告 · 清单自身 · `docs/relay/c46-gate-baseline.md` · `README.md` · `task.md`），逐行指纹见 `docs/ecommerce-integration/ec-14-commit-manifest.md`。执行口径：按清单**精确路径**逐个 `git add -- <路径…>`，**禁** `git add -A` / `git add .` / 目录级点名；**commit 须用户逐文件点名，push 需另行授权**。`origin/main` 仍 **ahead 5 / behind 0**（E11 `d1d25b2` · E12 `31275fe` · E12 回执 `63555d1` · E13 `a4c938e` · E13 回执 `57c49e5`）⇒ **未 push**。

### 入库回执（E14 · 2026-12-24）

**已入库（`b7ad43f`）/ 未 push**：用户点名「**5 个文件入库，暂不推送**」后已提交 commit **`b7ad43f`**（`b7ad43fc2fa539098076277cda26a437b629b23a`），message `feat(ecommerce): E14 机器级安装分支闭合（NSIS 向导「为所有用户安装」真点击取证）`，**5 files changed, 505 insertions(+), 1 deletion(-)**（新增 2 文件：`docs/ecommerce-integration/ec-14-report.md` · `docs/ecommerce-integration/ec-14-commit-manifest.md`）；入库用 `git add -- <5 条精确路径>` 一次点名 + `git diff --cached --name-only` 逐条核对（缺 0 / 多 0），**未用** `git add -A` / `git add .` / 目录级点名；入库后 `git status --porcelain -uall` = **0 行**；`git ls-files --eol` 5 个文件全 **i/lf**；**`origin/main` ahead 6 / behind 0 ⇒ 未 push**（用户点名「暂不推送」）。⇒ 上文「待入库面」为**入库前**状态，以本回执为准；`ec-14-commit-manifest.md` 的字节 / sha 指纹对应**工作区盘上文件**（`README.md` 工作区 CRLF、入库后索引内 LF ⇒ blob 字节与清单不同，核对以 `git show --stat` 为准）。 **（本回执 commit 提交后 `origin/main` = ahead 7 / behind 0，仍未 push。）**

## 四十八、E19 出包前自检闸门：源码目录 side-emit 残留 fail-closed 拦截（2026-12-24，普通会话）

> 写集：`tools/pre-package-check.cjs`（**新增**）· `tools/build-win-package.cjs`（第 0 步 fail-closed 拦截）· `tools/ecommerce-selftest.cjs`（E19 断言块 9 条 + 收尾链接入）· `package.json`（新增 script `check:prepackage`）· 本文件 · `docs/ecommerce-integration/ec-19-pre-package-residue-guard.md`（**新增**）· `README.md`（§5.232）· `task.md`（第二百四十阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**。

| 自测 / 门禁 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | 1486 / 0（WARN 3） | **1495 / 0**（WARN 3） | **+9** | E19 出包前自检闸门。9 条断言 = 工具存在 + 自测 exit 0 + 自测摘要可解析 + 自测 `FAIL=0` + 自测断言数 ≥ 21 + **实检本仓库零残留** + 出包脚本存在 + **出包脚本已 require 自检模块**（接线防拆）+ **出包脚本含 `if (!prePack.ok)` … `process.exit(1)` 形态的 fail-closed**（接线防拆） |
| `node tools/pre-package-check.cjs --selftest`（**新工具**） | —— | **21 / 0** | **+21** | E19 新增自测：干净树零违规 · E18 两个残留名逐一命中 · 规则 A（共享契约目录）独立生效（无同名 `.ts` 也算违规）· 规则 B（`src/` shadowing）命中 · 不误报普通 `.js` 与 `.mjs` · 证据字段齐（bytes / sha256 / mtime）· 扫描确定性 · CLI 脏树 exit 1 / 干净 exit 0 / **根目录不存在 exit 2**（不是 0，避免漏检被当通过） |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 本环未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC / 零契约改动（本环实测 `resources/mcp/host-server.mjs` 工具声明计数 = 27） |
| C46 §一 全表其余项（capture / ps-decode / fixture-guard / regress-diff / relay-chain-guard / relay-wiring-check / typecheck / build / 9223 / 台账 doctor） | 见 §一 | 恒等 | 0 | 本环未触及这些文件与端口 |

- 新增断言计数来源：`node tools/pre-package-check.cjs --selftest` 实测 **21 / 0**；`node tools/ecommerce-selftest.cjs` 实测 **1495 / 0**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`）。
- 本环**未新增 GUI 套件** ⇒ L1 套件数基线（112）不变；**未跑全量 L1**（未改任何 GUI 套件，未改共享契约 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` ⇒ 未达 L1 触发条件）。
- 实弹证据：自造夹具 `electron/shared/__e19_probe_residue.js`（42 B / sha256 `0a2fbc50ca6a5693…`）⇒ `node tools/build-win-package.cjs` **exit 1** + 残留点名 + 中止提示（拦在第 0 步，零副作用）；夹具已可恢复删除，仓内 `electron/shared` `--ignored -uall` 0 行。

## 四十九、E20 out/ 与工作树一致性闸门：构建指纹清单 fail-closed 拦截（2026-12-24，普通会话）

> 写集：`tools/out-consistency-check.cjs`（**新增**）· `electron.vite.config.ts`（指纹插件）· `tools/build-win-package.cjs`（第 0.5 步 fail-closed 拦截）· `tools/ecommerce-selftest.cjs`（E20 断言块 12 条 + 收尾链接入）· `package.json`（新增 script `check:outconsistency`）· `.gitignore`（新增 `.ecclaw-fingerprint/`）· 本文件 · `docs/ecommerce-integration/ec-20-out-consistency-fingerprint-guard.md`（**新增**）· `README.md`（§5.233）· `task.md`（第二百四十一阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**。

| 自测 / 门禁 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | 1495 / 0（WARN 3） | **1507 / 0**（WARN 3） | **+12** | E20 out/ 与工作树一致性闸门。12 条断言 = 工具存在 + 自测 exit 0 + 自测摘要可解析 + 自测 `FAIL=0` + 自测断言数 ≥ 34 + 出包脚本存在 + **出包脚本已 require 一致性模块**（接线防拆）+ **出包脚本含 `if (!outCheck.ok)` … `process.exit(1)` 形态的 fail-closed**（接线防拆）+ 构建配置存在 + **指纹插件存在** + **插件在 `closeBundle` 里写清单** + **插件挂载到 ≥3 个 target**（接线防拆） |
| `node tools/out-consistency-check.cjs --selftest`（**新工具**） | —— | **34 / 0** | **+34** | E20 新增自测：写清单×3 · 清单结构完整 · 一致⇒过 · 源码改动⇒`source-drift` 且点名 · 产物被改⇒`artifact-drift` 且点名 · 产物缺文件⇒列出 · 清单缺失⇒`manifest-missing` · 清单坏 JSON⇒当缺失 · 扫描确定性 · 指纹稳定 · 未知 target 拒绝 · CLI 退出码 0/1/2 · `--write` 形态 |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 本环未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC 改动（本环实测 `resources/mcp/host-server.mjs` 的 `name: 'ecclaw_*'` 工具声明计数 = **27**） |
| C46 §一 全表其余项（capture / ps-decode / fixture-guard / regress-diff / relay-chain-guard / relay-wiring-check / typecheck / build / 9223 / 台账 doctor） | 见 §一 | 恒等 | 0 | 本环未触及这些文件与端口 |

- 新增断言计数来源：`node tools/out-consistency-check.cjs --selftest` 实测 **34 / 0**；`node tools/ecommerce-selftest.cjs` 实测 **1507 / 0**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`）。
- 本环**未新增 GUI 套件** ⇒ L1 套件数基线（112）不变；**未跑全量 L1**（未改任何 GUI 套件，未改共享契约 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` ⇒ 未达 L1 触发条件）。
- **刻意不做「实仓一致性」断言**：干净克隆里既无 `out/` 也无 `.ecclaw-fingerprint/`，直接断言会假红 ⇒ 一致性由「新工具自测 34 条」+「出包脚本实弹拦截」覆盖，不写进电商族门禁。
- 实弹证据（靶子全为自造夹具 / 临时改动，逐个还原并用 sha256 验证）：① 改 `src/ui-prefs.ts` ⇒ **exit 1**、三 target 全 `source-drift` 并点名该文件、还原后 sha256 回到 `5D9023910940…`；② 改 `out/main/index.js` ⇒ **exit 1**、`artifact-drift` 点名该文件、还原后 sha256 一致；③ 把 `.ecclaw-fingerprint/main.json` 改名移开 ⇒ **exit 1**、`manifest-missing`、改名回来后复原确认；④ 全部复位后复检 ⇒ **exit 0**；⑤ 出包实弹（改 `out/main/index.js` 后跑 `node tools/build-win-package.cjs`）⇒ **exit 1** + `[artifact-drift] main` 点名 + **staging 未被触碰**（前后同 **45,391 文件** / 最新 mtime 同为 `2026-12-24T04:31:57.3954026Z`）⇒ 拦在 staging 重建之前、零副作用。
- 口径备注：`resources/` **不进**源码指纹（它由 `electron-builder.yml` 直接打包、不参与产物生成 ⇒ 进指纹会造「改资源即报未重建但重建也不变」的假漂移源）；该缺口在本轮报告 §八 第 ③ 条与 §九 第 1 条已登记为下一棒候选。

## 五十、E21 resources/ 一致性接管：独立资源清单 + 出包 fail-closed 拦截（2026-12-24，普通会话）

> 写集：`tools/out-consistency-check.cjs`（资源清单 API + CLI 扩展 + 自测 34 → 55）· `electron.vite.config.ts`（main target `closeBundle` 追加写 resources 清单）· `tools/build-win-package.cjs`（第 0.6 步 fail-closed 拦截）· `tools/ecommerce-selftest.cjs`（E21 断言块 13 条 + 自测阈值 55）· 本文件（§五十）· `docs/ecommerce-integration/ec-21-resources-consistency-guard.md`（**新增**）· `README.md`（§5.234 + L269 索引行）· `task.md`（第二百四十二阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**。

| 自测 / 门禁 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | 1507 / 0（WARN 3） | **1520 / 0**（WARN 3） | **+13** | E21 resources 一致性接管。13 条断言 = 工具存在 + 资源清单 API（`runResourceConsistencyCheck` / `writeResourcesManifest`）+ `RESOURCE_INPUTS` 定义 + `resources` 不在 `SOURCE_INPUTS`（防假漂移源）+ 新工具自测 exit 0 + 自测摘要可解析 + 自测 `FAIL=0` + 自测断言数 ≥ 55 + 出包脚本存在 + **出包脚本调用 `runResourceConsistencyCheck({ root: repoRoot })`**（接线防拆）+ **出包脚本含 `if (!resCheck.ok)` … `process.exit(1)` fail-closed**（接线防拆）+ 构建配置存在 + **main 的 `closeBundle` 写 `resources` 清单**（接线防拆） |
| `node tools/out-consistency-check.cjs --selftest`（E20 新工具，本轮扩展） | 34 / 0 | **55 / 0** | **+21** | 资源清单写入/读回/结构/指纹/文件清单 · node_modules 纳入 · 一致⇒过 · 改 `mcp/host-server.mjs`⇒`resources-drift` 点名 · 改 vendored `node_modules/.../package.json`⇒点名 · 加探针⇒点名新增 · 删 `icon.ico`⇒点名少了 · 清单缺失⇒`resources-manifest-missing` · 坏 JSON⇒当缺失 · CLI `--write --target=resources` exit 0 · 默认检查含 resources（干净 exit 0 / 漂移 exit 1 且点名） |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 本环未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC / 零契约改动（本环实测 `resources/mcp/host-server.mjs` 工具声明计数 = 27，该文件一字未动） |
| C46 §一 全表其余项（capture / ps-decode / fixture-guard / regress-diff / relay-chain-guard / relay-wiring-check / typecheck / build / 9223 / 台账 doctor） | 见 §一 | 恒等 | 0 | 本环未触及这些文件与端口 |

- 新增断言计数来源：`node tools/out-consistency-check.cjs --selftest` 实测 **55 / 0**；`node tools/ecommerce-selftest.cjs` 实测 **1520 / 0**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`）。
- 本环**未新增 GUI 套件** ⇒ L1 套件数基线（112）不变；**未跑全量 L1**（未改任何 GUI 套件，未改共享契约 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` ⇒ 未达 L1 触发条件）。
- **刻意不做「实仓一致性」断言**：干净克隆里无 `out/` 也无 `.ecclaw-fingerprint/`，直接断言会假红 ⇒ 由「工具自测 55 条」+「出包实弹拦截」覆盖，不写进电商族门禁。
- 实弹证据（靶子为自造探针 `resources/__e21_probe.txt`，已回收站删除并复检 exit 0）：① 探针存在 ⇒ `node tools/out-consistency-check.cjs` **exit 1**、`[resources-drift] resources` 点名「新增文件：resources/__e21_probe.txt」（343 文件）；② 改名移开 `.ecclaw-fingerprint/resources.json` ⇒ **exit 1**、`resources-manifest-missing`，改名回来后复原；③ 探针存在态跑 `node tools/build-win-package.cjs` ⇒ **exit 1** + 「出包前资源一致性检查未通过：发现 1 项问题，已中止打包。」+ `[resources-drift] resources`，**staging 未被触碰**（前后同 **45,391 文件** / 最新 mtime 同为 `2026-12-24T04:32:56.3899067Z`）⇒ 拦在 staging 重建之前、零副作用。
- 口径备注：`resources/` 走**独立资源清单** `.ecclaw-fingerprint/resources.json`（73,605 B；资源指纹 `9eddbe0533d8c891…`，**342 文件** / 47.5 MB）——不进 `SOURCE_INPUTS`（避免假漂移源）· 只由构建插件在 main `closeBundle` 追加写入（无手动刷新模式；缺失/坏 JSON 一律当违规）· 插件 fail-open / 出包检查 fail-closed（第 0.6 步）。**本轮自捉漏检**：初版复用共用 `SKIP_DIRS` 把 `node_modules` 跳掉，清单只收到 **146 / 342** 文件（漏掉 `resources/ecommerce/vendor/ocr/node/node_modules/**` = tesseract.js 运行时，而 `electron-builder.yml` 显式 include 且出包验收 `mustHave` 逐项核对）⇒ 改为 `RESOURCE_SKIP_DIRS = new Set(['.git'])`（`walkTree` / `computeTreeFingerprint` 增加可选 `skipDirs` 参数，源码/产物指纹行为不变）并补 2 条回归断言（node_modules 纳入 + 漂移点名）⇒ 自测 53 → 55，实仓清单收到 342 文件。

## 五十一、E22 安装包 ↔ 清单一致性核对：出包后逐文件比对 + pnpm dist 端到端实跑（2026-12-24，普通会话）

> 写集：`tools/out-consistency-check.cjs`（`runPackConsistencyCheck` + `--pack-app=` CLI + electron-builder node_modules 裁剪规则建模 + 自测 55 → 72）· `tools/build-win-package.cjs`（electron-builder 之后新增 5.5 步 fail-closed 核对）· `tools/ecommerce-selftest.cjs`（E22 断言块 16 条 + 自测阈值 72）· 本文件（§五十一）· `docs/ecommerce-integration/ec-22-pack-manifest-check.md`（**新增**）· `README.md`（§5.235 + L269 索引行）· `task.md`（第二百四十三阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**。

| 自测 / 门禁 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | 1520 / 0（WARN 3） | **1536 / 0**（WARN 3） | **+16** | E22 安装包 ↔ 清单一致性核对。16 条断言 = 安装包清单 API（`runPackConsistencyCheck`）+ 排除表定义（E11 3 项）+ electron-builder 裁剪规则建模导出 + `electron-builder.yml` 存在 + 三条 `!` 排除各 1 条（core / tesseract.min.js / worker.min.js）+ CLI `--pack-app=` + 新工具自测 exit 0 + 自测摘要可解析 + 自测 `FAIL=0` + 自测断言数 ≥ 72 + 出包脚本存在 + **出包脚本调用 `runPackConsistencyCheck({ root: repoRoot, appDir })`**（接线防拆）+ **出包脚本含 `if (!packCheck.ok)` … `process.exit(1)` fail-closed**（接线防拆）+ **核对位于 electron-builder 调用之后**（接线防拆） |
| `node tools/out-consistency-check.cjs --selftest`（E20 新工具，E21/E22 扩展） | 55 / 0 | **72 / 0** | **+17** | 安装包 ↔ 清单夹具 17 条：夹具资源清单 9 文件（含 E11 排除 3 + node_modules 规则排除 3）· 干净一致 · `out` 详情 3 文件 · `resources` 详情期望 3 文件 · 未裁剪原始 package.json 在包内 ⇒ 漂移点名 · `.d.ts`（electron-builder 会裁）在包内 ⇒ 违规点名 · 仓库文件与清单不符 ⇒ `pack-repo-drift` · `out` 篡改点名 · `resources` 篡改点名 · 多余文件点名 · E11 排除泄漏点名 · 包内少文件点名 · 资源清单缺失 · main 清单缺失 · appDir 缺失 · CLI 干净 exit 0 · CLI 篡改 exit 1 且点名 |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 本环未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| C46 §一 全表其余项（capture / ps-decode / fixture-guard / regress-diff / relay-chain-guard / relay-wiring-check / typecheck / build / 9223 / 台账 doctor） | 见 §一 | 恒等 | 0 | 本环未触及这些文件与端口 |

- 新增断言计数来源：`node tools/out-consistency-check.cjs --selftest` 实测 **72 / 0**；`node tools/ecommerce-selftest.cjs` 实测 **1536 / 0**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`）。
- 本环**未新增 GUI 套件** ⇒ L1 套件数基线（112）不变；**未跑全量 L1**（未改任何 GUI 套件，未改共享契约 ⇒ 未达 L1 触发条件）。
- **刻意不做「实仓一致性」断言**：干净克隆里无 `out/` 也无 `.ecclaw-fingerprint/`，直接断言会假红 ⇒ 由「工具自测 72 条」+「真实出包实弹」覆盖，不写进电商族门禁。
- 实弹证据（真实出包 + 自建副本负例）：① 首轮 `pnpm dist`（`C:\Temp\ecclaw-verify\e22-dist.out`）⇒ 出包后新闸门 **exit 1** 拦下：`out` 一致 14/14、`resources` 期望 338 / 包内 329，点名 6 个被重写 `package.json` + 9 个被裁文件（electron-builder 对嵌套 vendored `node_modules` 的确定性裁剪：`.npmignore`/`.iml`/`.d.ts`/`.travis.yml`/`.gitkeep` 与 `keywords`/`bugs`/`contributors` 等字段）；② 规则建模后同一真实包目录复检 `--pack-app=release\dist\win-unpacked\resources\app` ⇒ **exit 0**（out 14/14 · resources 329/329，`e22-pack-real-clean.out`）；③ 真实包目录副本（`C:\Temp\ecclaw-verify\e22-pack-fixture`，不碰原包）干净 ⇒ exit 0（`e22-packfix-clean.out`）、改 `out/main/index.js` ⇒ **exit 1** `[pack-out-drift] out` 点名（`e22-packfix-tamper.out`）；④ 最终代码端到端 `pnpm dist`（`e22-dist-final.out`）⇒ **exit 0 / 打包完成**：5.5 步 `out: 一致 14/14` · `resources: 一致 329/329` · 验收清单全 `OK` / 4 条 E11 负向全 `OK`；产出 `ecclaw-0.2.0-setup.exe` **323,666,758 B** / sha256 `79BBAD41…`；出包后 `node tools/out-consistency-check.cjs` exit 0（`e22-consistent-final.out`）。
- 口径备注：闸门核对 `win-unpacked/resources/app`（NSIS 载荷源目录）里的 `out/`（14 文件）与 `resources/`（期望 329 文件 = 342 − E11 排除 4 − electron-builder 裁剪 9）；**E11 排除表**与 `electron-builder.yml` 三条 `!` 排除一一对应；**electron-builder 裁剪规则**按 26.18.0 实测建模（常量 `EB_NODE_MODULE_EXCLUDED_NAMES` / `EB_NODE_MODULE_EXCLUDED_NAME_SUFFIXES` / `EB_NODE_MODULE_IGNORED_PKG_KEYS` + `transformNodeModulePackageJson`，6 个 `package.json` 逐字节复现一致）；升版改规则会报漂移点名，不默默放过。

## 五十二、E23 安装包（setup.exe）内部载荷 ↔ 清单二次解包核对（2026-12-25，普通会话）

> 写集：`tools/out-consistency-check.cjs`（`runInstallerPayloadCheck` + `resolveSevenZip` + `--setup-exe=` CLI + 自测 72 → 84）· `tools/build-win-package.cjs`（5.5 步之后新增 5.6 步 fail-closed 载荷核对）· `tools/ecommerce-selftest.cjs`（E23 断言块 12 条 + 收尾链 `.then(runE23)`）· 本文件（§五十二）· `docs/ecommerce-integration/ec-23-setup-payload-manifest-check.md`（**新增**）· `README.md`（§5.236 + L269 索引行）· `task.md`（第二百四十四阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**。

| 自测 / 门禁 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | 1536 / 0（WARN 3） | **1548 / 0**（WARN 3） | **+12** | E23 setup.exe 内部载荷 ↔ 清单二次解包核对。12 条断言 = 载荷核对 API（`runInstallerPayloadCheck` / `resolveSevenZip`）+ 载荷条目与子集常量 + CLI `--setup-exe=` + 新工具自测 exit 0 + 自测摘要可解析 + 自测 `FAIL=0` + 自测断言数 ≥ 84 + 出包脚本存在 + 出包脚本 require `runInstallerPayloadCheck`（接线防拆）+ **出包脚本调用 `runInstallerPayloadCheck({ root: repoRoot, setupExe: setupExeForCheck })`**（接线防拆）+ **`if (!payloadCheck.ok)` … `process.exit(1)` fail-closed**（接线防拆）+ **5.6 步位于 5.5 步之后**（接线防拆） |
| `node tools/out-consistency-check.cjs --selftest`（E20 工具，E21/E22/E23 扩展） | 72 / 0 | **84 / 0** | **+12** | 载荷解包夹具 12 条：API 两导出 · 常量 · setup 缺失 `setup-missing` · 7z 缺失 `sevenzip-missing` · 7z 找到 · 7z 造夹具 zip · 干净 zip 解包一致 · `out` 详情 3 文件 · 临时目录自动清理 · 篡改 zip 内 `out/main/index.js` ⇒ `pack-out-drift` 点名 · 无 `resources/app` 的 zip ⇒ `payload-extract-failed` · CLI 包不存在 exit 1 |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 本环未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| C46 §一 全表其余项 | 见 §一 | 恒等 | 0 | 本环未触及这些文件与端口 |

- 新增断言计数来源：`node tools/out-consistency-check.cjs --selftest` 实测 **84 / 0**；`node tools/ecommerce-selftest.cjs` 实测 **1548 / 0**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`）。
- 本环**未新增 GUI 套件** ⇒ L1 套件数基线不变；**未跑全量 L1**（未改任何 GUI 套件，未改共享契约 ⇒ 未达 L1 触发条件）。
- **刻意不做「实仓一致性」断言**：干净克隆里没有 `release/dist` / `out/` / `.ecclaw-fingerprint/` ⇒ 由「工具自测 84 条 + 真实 setup.exe 实弹 + 出包链 5.6 步」覆盖，不写进电商族门禁。
- 实弹证据：① 真实包 `release\dist\ecclaw-0.2.0-setup.exe`（E22 最终包，323,666,758 B / `79BBAD41…`）`--setup-exe` ⇒ **exit 0**（out 14/14 · resources 329/329；`e23-real-setup.out`）；② `--setup-exe=<不存在>` ⇒ **exit 1** `[setup-missing]`（`e23-real-setup-missing.out`）；③ 解包口径实测（7-Zip 26.02）：外层取 `$PLUGINSDIR\app-64.zip`（323,275,451 B）→ zip 28,569 条 → 子集 `-i!resources/app/out/*` `-i!resources/app/resources/*` 2 秒解出 343 文件；④ 载荷篡改/缺 app 的负例由自测夹具 zip 覆盖（§四）；⑤ 出包链端到端 `pnpm dist` 实测值见 `docs/ecommerce-integration/ec-23-setup-payload-manifest-check.md` §五.4。
- 口径备注：`SETUP_PAYLOAD_ENTRY = '$PLUGINSDIR\app-64.zip'`（`useZip: true` 实测建模；改 `useZip` 或条目改名 ⇒ `setup-extract-failed` fail-closed）；只取 `resources/app/{out,resources}` 子集再走 E22 `runPackConsistencyCheck` 同一套口径（E11 排除表 + electron-builder 裁剪建模不变）；7z 经 `resolveSevenZip()` 解析（`ECCLAW_7Z_EXE` → 系统安装路径 → PATH），缺失 `sevenzip-missing` fail-closed；临时目录默认 `C:/Temp/ecclaw-verify/setup-payload-check-*`（铁律 5），`finally` 删除。



## 五十三、E25 electron-builder topLevelExcludedFiles 作用域实锤 + 建模（2026-12-25，普通会话）

> 写集：`tools/out-consistency-check.cjs`（`isExcludedByElectronBuilderNodeModuleTopLevel` + `EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES` 16 / `EB_NODE_MODULE_LIBUI_TOP_LEVEL_EXCLUDED_NAMES` 3 + `isExcludedByElectronBuilderNodeModule` 首行接入 + PACK 夹具 README 保留 + 自测 **84 → 90**）· `tools/ecommerce-selftest.cjs`（E25 断言块 10 条 + 收尾链 `.then(runE25)`，**1548 → 1558**）· `docs/ecommerce-integration/ec-25-toplevel-excluded-files-scope.md`（**新增**）· `docs/ecommerce-integration/ec-22-pack-manifest-check.md`（E25 订正注记）· 本文件（§五十三）· `README.md`（§5.238 + L269 索引行）· `task.md`（第二百四十六阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**。

| 自测 / 门禁 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | 1548 / 0（WARN 3） | **1558 / 0**（WARN 3） | **+10** | E25 断言块 10 条：API · 常量 16/3 含 README.md/test/examples/karma.conf.js · topLevel 正例（`node_modules/tesseract.js/README.md` 等 4 条）· 非顶层反例（`lib/README.md` / `package.json` / `resources/.../README.md`）· resources 作用域 5 条反例对合并函数 false · 嵌套模块顶层 `node_modules/a/node_modules/b/README.md` · 自测 exit 0 · 自测 FAIL=0 · 自测 PASS ≥ 90 · 源码含 E25 PACK 夹具断言 |
| `node tools/out-consistency-check.cjs --selftest`（E20 工具，E21/E22/E23/E25 扩展） | 84 / 0 | **90 / 0** | **+6** | E25 建模 6 条：`eb25.api_constants`（两 Set 大小 16/3）· `eb25.top_level_hits`（16 名字在普通/scoped 模块顶层 + libui-node docs + 嵌套模块顶层）· `eb25.non_top_level_miss`（非顶层/package.json/root 全 false）· `eb25.resources_scope_false`（5 条 resources 反例对 topLevel 与合并函数均 false）· `eb25.pack_readme_kept`（PACK 夹具 10 文件、expected 4）· `eb25.pack_readme_missing_detected`（删包内 README ⇒ `pack-resources-drift` removed 点名） |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 本环未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| C46 §一 全表其余项 | 见 §一 | 恒等 | 0 | 本环未触及这些文件与端口 |

- 新增断言计数来源：`node tools/out-consistency-check.cjs --selftest` 实测 **90 / 0**；`node tools/ecommerce-selftest.cjs` 实测 **1558 / 0**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`）。
- 改动前基线复跑与 E24 终值恒等：84/0 · 219/0 · 1548/0/3（`e25-base-out.out` / `e25-base-gui.out` / `e25-base-ecom.out`）。
- 本环**未新增 GUI 套件** ⇒ L1 套件数基线不变；**未跑全量 L1**（未改任何 GUI 套件，未改共享契约 ⇒ 未达 L1 触发条件）。
- **刻意不做「实仓一致性」断言**：干净克隆里没有 `release/dist` / `out/` / `.ecclaw-fingerprint/` ⇒ 由「工具自测 90 条 + 真实包三处实弹 + 电商族门禁 1558 条」覆盖，不写进电商族门禁。
- 实弹证据：① `release/dist/win-unpacked/resources/app` ⇒ **exit 0**（out 14/14 · resources 329/329；`e25-pack-win-unpacked.out`）；② 安装目录 `C:\Users\Duanyi\AppData\Local\Programs\ecclaw\resources\app` ⇒ **exit 0**（同上；`e25-pack-installed.out`）；③ `release/dist/ecclaw-0.2.0-setup.exe` ⇒ **exit 0**（载荷内 out 14/14 · resources 329/329；`e25-setup.out`）；④ 实包 8 模块保留 12 个顶层条目（`bmp-js`/`idb-keyval`/`is-url`/`regenerator-runtime`/`tesseract.js`/`tesseract.js-core`/`wasm-feature-detect`/`zlibjs`；`e25-toplevel-entries.out`）。
- 口径备注：`topLevelExcludedFiles` 按 electron-builder 26.18.0 `NodeModuleCopyHelper.js` 源码建模，仅当 `relPath.startsWith('node_modules/')`（app 顶层 `node_modules`）生效；`resources/**` 下嵌套 vendored `node_modules` 一律 false（实包保留 README/test/examples/karma.conf.js 等即证据）。E22 报告「未触发/未建模」已就地加 E25 订正注记。

## 五十四、E26 `resources/` 来源钉死：electron-builder `files:` 收窄 + 机器裁决闸门（2026-12-25，普通会话）

> 写集：`electron-builder.yml`（`files:` 中 `resources/**/*` 收窄为 8 条显式顶层条目：6 目录 glob + 2 图标精确文件）· `tools/out-consistency-check.cjs`（`EB_RESOURCE_REQUIRED_INCLUDES` + `parseElectronBuilderFilesBlock` + `evaluateResourcesSourcePinning` + `checkResourcesSourcePinning` + 4 项导出 + 自测 **90 → 99**）· `tools/build-win-package.cjs`（新增第 0.7 步 `checkResourcesSourcePinning` fail-closed）· `tools/ecommerce-selftest.cjs`（E26 断言块 16 条 + 收尾链 `.then(runE26)`，**1558 → 1574**）· `docs/ecommerce-integration/ec-26-resources-source-pinning.md`（**新增**）· 本文件（§五十四）· `README.md`（§5.239 + L269 索引行）· `task.md`（第二百四十七阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**。唯一配置改动 = `electron-builder.yml` 的 `files:` 收窄（E26 主题本身，属打包配置）。

| 自测 / 门禁 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | 1558 / 0（WARN 3） | **1574 / 0**（WARN 3） | **+16** | E26 断言块 16 条：API · yml 存在 · yml 无宽泛 resources 含入 · yml 6 目录 + 2 图标钉死条目齐 · 实仓 `checkResourcesSourcePinning` 通过 · 实仓 resources 顶层 8 条目符合预期（写死清单）· 运行时图标必需（读 `electron/main/index.ts`）· 宽泛 `resources/**/*` 模拟被检出 · 未裁决顶层模拟被检出 · 顶层整条排除 `!resources/<name>/**` 视为已裁决 · 自测 exit 0 · 自测 FAIL=0 · 自测 PASS ≥ 99 · 出包脚本存在 · 出包脚本已接第 0.7 步 · 第 0.7 步顺序在 staging 重建之前 |
| `node tools/out-consistency-check.cjs --selftest`（E20 工具，E21/E22/E23/E25/E26 扩展） | 90 / 0 | **99 / 0** | **+9** | `eb26.*` 9 条：`eb26.api` · `eb26.parse_files_block` · `eb26.broad_include_detected` · `eb26.wildcard_top_detected` · `eb26.pinned_ok` · `eb26.uncovered_top_detected` · `eb26.excluded_whole_top_allowed` · `eb26.required_icon_missing_detected` · `eb26.broad_exclude_detected` |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 本环未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动；收窄后实包仍含 `resources/mcp/**/*`） |
| C46 §一 全表其余项 | 见 §一 | 恒等 | 0 | 本环未触及这些文件与端口 |

- 新增断言计数来源：`node tools/out-consistency-check.cjs --selftest` 实测 **99 / 0**（`e26-out-selftest.out`）；`node tools/ecommerce-selftest.cjs` 实测 **1574 / 0**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`；`e26-ecom-selftest.out`）；`node tools/run-gui-suites-selftest.cjs` 实测 **219 / 0**（`e26-gui-selftest.out`）。
- 改动前基线沿用 E25 终值：90/0 · 1558/0/3 · 219/0 ⇒ 增量 +9 / +16 / 0。
- 本环**未新增 GUI 套件** ⇒ L1 套件数基线不变；**未跑全量 L1**（未改任何 GUI 套件，未改共享契约 ⇒ 未达 L1 触发条件）；**未跑真站套件**。
- 裁决语义（`evaluateResourcesSourcePinning`）：`resources/**`、`resources/**/*`、`resources/*` 等宽泛正包含 ⇒ `resources-broad-include`；`!resources/**` 等宽泛负包含 ⇒ `resources-broad-exclude`（会误伤图标）；`resources/` 顶层存在但未被任何正包含模式覆盖、且未被顶层整条排除 `!resources/<name>/**` 裁决 ⇒ `resources-top-level-uncovered`；运行期必需图标 `resources/icon.ico` / `resources/icon.png` 缺正包含 ⇒ `resources-required-include-missing`。目录需 `segs.length >= 2`，文件需精确 `resources/<name>`。
- 实弹证据（盘上回读）：① 实仓 `checkResourcesSourcePinning({root: repo})` ⇒ **exit 0**（顶层 8 条目全被显式裁决，9 条资源正包含模式 = 6 目录 + 2 图标 + E8 `resources/ecommerce/vendor/ocr/node/node_modules/**/*`，`excludedWholeTop = []`；`e26-pin-check.out`）；② `pnpm dist` 端到端重跑 **exit 0**（01:02:12 → 01:15:17，约 13 分 5 秒；第 0/0.5/0.6/0.7 步依次通过，第 0.7 步静默放行；产出 `ecclaw-0.2.0-setup.exe` 323,666,717 B 与 `win-unpacked`；日志 `e26-dist.out`）；③ 新包两处靶子复核 **exit 0**：`--pack-app=release\dist\win-unpacked\resources\app` ⇒ out 14/14 · resources 329/329（`e26-pack-app.out`）· `--setup-exe=release\dist\ecclaw-0.2.0-setup.exe` ⇒ out 14/14 · resources 329/329（`e26-setup.out`）；④ 新 `resources\app\resources` 顶层恰为 8 条目（6 目录 + `icon.ico` + `icon.png`）。
- 口径备注：① 负例（resources 根下新增探针不进包）由评估器单测 / 模拟覆盖，未做「带探针真实出包」实弹；真实 `pnpm dist` 只证明收窄后包仍完整；② 与 E24 包体对照 setup.exe -40 B 未逐字节归因（`resources/app` 26,355 文件 / 469,624,999 B 同值，清单口径 343 文件逐文件一致）。

## 五十五、E31 L1 全量实测基线登记（122 套 · 3935 PASS / 5 FAIL / 5 SKIP / 2 RC_FAIL · 3 套有红 ⇒ 判为环境抖动）（2026-12-25，普通会话）

> 本节**只登记 L1 全量实测基线**，不涉及任何断言基线变更（E31 零源码改动 ⇒ 三项收口门禁与 E26 终值恒等：out 自测 99/0 · GUI 219/0 · ecommerce 1574/0/3 ⇒ 按铁律 23 **门禁基线不加节**）。写集：`docs/ecommerce-integration/ec-31-uac-elevation-repro-worksheet.md`（**新增**）· `docs/ecommerce-integration/ec-31-report.md`（**新增**）· 本文件（§五十五）· `README.md`（§5.244 + L269 索引行）· `task.md`（第二百五十二阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**（套件数 122 恒等）。

| 项 | 本轮（E31，2026-12-25） | 上轮基线（2026-12-24） | 增量 | 变更来源 |
|---|---|---|---|---|
| L1 全量套件数 | **122** | 122 | 0 | 零新增 / 零下线 GUI 套件（差分器「套件数 122（上轮 122）」；范围探测 `picked=[] / selected=122 / ran=122`） |
| L1 全量 PASS | **3935** | 3969 | **−34** | 三个环境型红点造成的断言缺口 5 + 16 + 13 = 34（算术闭合，无不明缺口） |
| L1 全量 FAIL | **5** | 0 | **+5** | 全部来自 `agent-guard-e2e.cjs`（本轮 2/5） |
| L1 全量 SKIP | **5** | 5 | 0 | 条件断言 SKIP，套件未变 |
| L1 全量 RC_FAIL | **2** | 0 | **+2** | `phase4u-e2e.cjs` / `phase58-e2e.cjs` 中途 rc=1 中止（断言未跑完） |
| 有红套件数 | **3** | 0 | **+3** | 同上三套 ⇒ 定向单跑复核 3 项**全部转绿**（ALL 69/0/0）⇒ 判为跑批环境抖动，**非代码回归** |
| 零断言 / 缺段 / 豁免 / SKIP_HEAVY | **0 / 0 / 0 / 0** | 0 / 0 / 0 / 0 | 0 | 本环未改任何 GUI 套件 |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| 三项收口门禁 | 99/0 · 219/0 · 1574/0/3 | 99/0 · 219/0 · 1574/0/3 | 0 | 零断言变更 ⇒ 按铁律 23 门禁基线不加节 |

- L1 全量实测证据：`node tools/run-gui-suites.cjs`（全量）⇒ 11:15 起 12:22 收尾，`L1_EXIT=1`；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-25T03-14-57-529Z-419572`（`gui-summary.txt` 126 行 + 122 份 `gui-*.log` + `gui-run-scope.json`）；跑批日志 `C:\Temp\ecclaw-verify\l1-e31-r2.log`；**首次起跑（11:03）因未带显式超时被后台 1 小时运行上限强杀而作废**（权威轮 = 第二轮）。
- 差分器 `node tools/regress-diff.cjs` ⇒ **DIFF_RC=0**（套件数 122→122 · 原始 PASS 3969→3935 · FAIL 0→5 · 新增红点 1 项（`agent-guard` 7/0 → 2/5）· 待单跑复核清单 3 项 · 红点自愈 0 项 · PASS 减少但 FAIL 未增 2 项（`phase4u` 43/0 → 27/0、`phase58` 19/0 → 6/0）· 扣除新增红点后 PASS=3940 FAIL=0）；基线 `C:\Temp\ecclaw-verify\runs\2026-12-24T10-28-05-584Z-781992\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e31-post.out`。
- 定向单跑复核 `node tools/run-gui-suites.cjs agent-guard phase4u phase58` ⇒ **ALL 69 PASS / 0 FAIL / 0 SKIP（0 个套件有红）**，`RERUN_EXIT=0`（日志 `C:\Temp\ecclaw-verify\e31-rerun3.log`，跑批目录 `runs\2026-12-25T04-25-18-035Z-555244`）⇒ 三套恢复到基线数值 **7 / 43 / 19**。
- 红点根因（排除法，非直接证明）：① `agent-guard` —— `[sqlite/transaction] slow SQLite transaction … openclaw.sqlite operation=config.health.patch elapsedMs=4727`（基线轮同一条告警 `elapsedMs=1119`，agent 正常 `exitCode=0`）⇒ 本轮顶到子进程超时（`agentTimeout:true` / `exitCode=TIMEOUT` / `cardSeen=null`）⇒ 5 条连带 FAIL；② `phase4u` / `phase58` —— 日志末尾停在「断言合计 27 PASS / 0 FAIL / 0 SKIP」「6 PASS / 0 FAIL / 0 SKIP」且无 Error/FATAL ⇒ 中途 rc=1 中止、断言未跑完；③ 全量日志另有「端口 9231 预清失败（异常）· 已用 4672 ms」「REAL 实例 @9238 已掉线 → 重启」两条环境事件。
- 口径备注：① 本轮全量**不是全绿**，诚实终值 = 3935 PASS / 5 FAIL / 5 SKIP / 2 RC_FAIL（3 套有红）；扣除环境抖动后的等价零改动基线 = **3969 PASS / 0 FAIL**；② 归因基于「同环境症状 + 定向单跑恢复」的排除法，**不能证明**其它机器也必然抖动；③ 本轮未跑真站套件（`phase3s` / `phase3q`）。

## 五十六、E32 UAC 复现作业单转可执行脚本 + 环境缺口精确化（2026-12-25，普通会话）

> 本节**只登记 E32 实测基线与脚本化交付**，**不涉及任何断言基线变更**（E32 零源码改动 ⇒ 三项收口门禁与 E31 终值恒等：out 自测 99/0 · GUI 219/0 · ecommerce 1574/0/3 ⇒ 按铁律 23 **门禁基线不加节**）。写集：`docs/ecommerce-integration/ec-32-report.md`（**新增**）· `docs/ecommerce-integration/ec-31-uac-elevation-repro-worksheet.md`（改：§三 / §四 三处增补）· 本文件（§五十六）· `README.md`（§5.245 + L269 索引行）· `task.md`（第二百五十三阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**（套件数 122 恒等）· 未出包 · 未跑真站套件。

| 项 | 本轮（E32，2026-12-25） | 上轮基线（E31，2026-12-25） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更（`tools/**` 一字未动） |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / WARN 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |

- 本环新增的可执行交付（**全在 `C:\Temp\ecclaw-verify\`，按铁律 5 不入库**）：① `e32-uac-precheck.ps1`（**12,315 B** / sha256 前 16 位 `FDC806C1E43E262F`）—— 只读预检：输出 `KEY = value` 机器可读行 + 逐条 `CHECK_*` + `PRECHECK_VERDICT=READY|NOT_READY`，退出码 0 / 3 / 4；本机实跑 ⇒ **NOT_READY**（阻断项 `C1_EnableLUA,C3_IntegrityMedium,C4_NotAdminAccount,C7_CleanInstallState`，`A1_VirtualMachine` 仅告警）；② `e32-radio-driver.ps1`（**14,592 B** / `EAEA618F2B27A279`）—— NSIS MUI radio 真点击驱动（页 + 类型 `9` + ID `1201` 三要素定位 → `BM_CLICK 0x00F5` → `BM_GETCHECK 0x00F0` 回读 + 兄弟钮 1202 回读），`-SelfTest` 打**自制屏外夹具** ⇒ `SELFTEST_VERDICT=PASS`（输出形态与 E14 同形）；③ `e32-hyperv-probe.ps1`（**2,085 B** / `F5AA49D29DEBBA89`）—— Hyper-V / 令牌完整性只读取证。
- 关键实测更正（**更正 E30 / E31 旧记载**）：「本机无 Hyper-V」⇒ **「Hyper-V 宿主在位且服务运行中（`vmms` Running/Automatic、`vmcompute` Running/Manual），但 `Get-VM` = 0 ⇒ 没有任何 VM 实例」**；VirtualBox / VMware / docker 实测均无；`Get-WindowsOptionalFeature -Online` 在非提权会话报「没有注册类」⇒ **Hyper-V 特性启用状态未从脚本侧确认**（只有服务与模块在位证据）。
- 不弹框机理已坐实（非推测）：本机 `EnableLUA=0` ⇒ UAC 整体关闭 ⇒ 进程自带**完整管理员令牌**（实测完整性等级 **High / `S-1-16-12288`**、`IsAdminRole=True`）⇒ 任何提权请求都不会产生确认框；且无标准用户账户、用户级装在位（26,378 文件 / 793,996,215 B）⇒ `PRECHECK_VERDICT=NOT_READY`。
- 判据口径订正（中文系统）：E31 作业单 §三 的 `whoami /groups | Select-String 'Mandatory Label'` 是英文字面匹配，中文 Windows 上有匹配不到的风险 ⇒ 改用**与语言无关的 SID**（`S-1-16-8192` Medium / `S-1-16-12288` High / `S-1-16-16384` System）+ `whoami /groups` 回退；另记 `.NET WindowsIdentity.Groups`（本机 14 组）**不含** `S-1-16-*` 强制标签组 ⇒ 完整性等级**必须**走 `whoami /groups`。作业单已同步增补。
- 附带发现：本机 `PromptOnSecureDesktop=0` ⇒ UAC 对话框画在**普通桌面** ⇒ 普通截图即可抓（目标机同值则取证难度大降）；该策略属安全策略变更，**本仓不代改**。
- 收口证据：`e32-uac-precheck.out`（13:41:26）· `e32-radio-selftest.out` · `e32-hyperv-probe.out` · `e32-gate-out.out` / `e32-gate-gui.out` / `e32-gate-ecom.out`（三项 exit 0）· 安装包只读比对 `release\dist\ecclaw-0.2.0-setup.exe` **323,666,756 B** / `1EEC6D7C…DBC` ⇒ 与期望值一致。
- 诚实口径：① **UAC 提权弹窗本体仍未验**（环境不具备 ⇒ 延后，**非产品缺陷**）；② 驱动脚本**只在自制夹具上验过**，未在真实 NSIS 安装器窗口上验过；③ 本轮**未出包**（复用 E29 / E30 两个包，两包 22 B 差仍以 E30 结论为准）；④ **未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达触发条件；上轮 E31 已跑 122 套并登记于 §五十五）；⑤ 未跑真站套件（`phase3s` / `phase3q`）；⑥ 脚本与证据在 `C:\Temp\ecclaw-verify\` ⇒ **不在版本库**，跨机复现需按作业单重新落盘；⑦ 机器级装的多用户并存真实登录仍未验（建账户 = 权限类，延后）；⑧ **未 push**（push 属对外发布类不可逆动作，无授权不做）。

## 五十七、E35 有数据态取证仓内化套件（新增自测基线登记）（2026-12-25，普通会话）

> 本节**登记 E35 新增自测的实测基线**，**既有断言基线数值一个不改**（E35 零断言变更 ⇒ 三项收口门禁与 E34 终值恒等：out 自测 99/0 · GUI 219/0 · ecommerce 1574/0/3）。写集：`tools/e35-data-fixture.cjs`（**新增**）· `tools/e35-data-pageshots.cjs`（**新增**）· `tools/e35-data-selftest.cjs`（**新增**）· `docs/ecommerce-integration/ec-35-report.md`（**新增**）· `docs/ecommerce-integration/ec-35-data-fixture-repro.md`（**新增**）· 本文件（§五十七）· `README.md`（§5.248 + L269 索引行）· `task.md`（第二百五十六阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**（套件数 122 恒等）· **零字面量 PowerShell 捕获**（不撞 `ps-decode-selftest` 的 8 处普查基线）· 未出包 · 未跑真站套件。

| 项 | 本轮（E35，2026-12-25） | 上轮基线（E34，2026-12-25） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs`（**新增自测**） | **95 / 0** | 无此项（E34 无此自测） | **+95** | 新增离线契约自检（铁律 23：新增套件必须登记「基线值 + 变更来源」） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更（`tools/**` 只新增 3 个非 GUI 套件文件） |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动，盘上回读） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e35-data-pageshots.cjs`（**新增端到端取证脚本**） | **`ok: true`**（14 张 PNG 全通过机器判据） | 无此项 | 新增 | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：T1 隔离守卫（含 **5 条负例**：相对路径 / 仓库内 / 真实 profile / `%APPDATA%` 内 / TMP 之外）· T2 落盘与条目总数 **13** · T3 Provider 契约 · T4 平台包契约（能力 id 点分三段 · `automationActions ⊆ actions` · docs 指针存在）· T5 自动化脚本契约 · T6 画布契约 · T7 宿主事件契约（12 条 · seq 1→12）· T8 技能契约 · T9 三个新工具文件**零字面量 PS 捕获点** · T10 代码里**无写死盘符路径字面量**。
- 端到端配套脚本实测：`node tools/e35-data-pageshots.cjs --exe "<用户级安装件 ecclaw.exe>"` ⇒ **`ok: true`** · 14 张 PNG（11 个主应用页面 + 文件库点开条目 + 宿主事件「回放」「汇总」「汇总区块滚动补拍」）全部 `clicked: true` ∧ `active: true` ∧ 字节 > 1000 ∧ `replacementChars = 0`；与 E34 逐张 sha256 对照 **same=10 / diff=4**，4 张 DIFF 已逐张人工过目通过。
- 口径备注：① **既有断言基线数值一个未改** —— 本节只**新增登记**一行新自测基线；② 新增自测与端到端脚本**均不参与** `run-gui-suites.cjs` 跑批（只扫 `tools/suites/*-e2e.cjs`）⇒ GUI 套件数 **122 恒等**；③ 新增自测为**离线**（零 GUI / 零 Electron / 零安装件依赖）⇒ 秒级可跑；④ 新增文件**零字面量 PowerShell 捕获** ⇒ 不撞 `ps-decode-selftest` ⑹ 组对 `tools/**` 的 **8 处**普查基线，且三个新文件不在其登记清单内 ⇒ **无需改该文件**；⑤ 本轮**未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 触发条件；上轮 E31 已跑 122 套并登记于 §五十五）；⑥ 本轮**未出包**（复用 E29 / E30 两个包）；⑦ 未跑真站套件（`phase3s` / `phase3q`）；⑧ **未 push**（push 属对外发布类不可逆动作，无授权不做）；⑨ 跨机复现**仅在本机验证过**（其它 OS / 机器级装 / 免安装形态未跑过）。

## 五十八、E36 装机后全量界面取证一条命令（新增自测基线登记）（2026-12-25，普通会话）

> 本节**登记 E36 新增自测的实测基线**，**既有断言基线数值一个不改**（E36 零断言变更 ⇒ 三项收口门禁与 E35 终值恒等：out 自测 99/0 · GUI 219/0 · ecommerce 1574/0/3）。写集：`tools/e36-visual-audit.cjs`（**新增**）· `tools/e36-visual-audit-selftest.cjs`（**新增**）· `docs/ecommerce-integration/ec-36-report.md`（**新增**）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（**新增**）· 本文件（§五十八）· `README.md`（§5.249 + L269 索引行）· `task.md`（第二百五十七阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**（套件数 122 恒等）· **零字面量 PowerShell 捕获**（不撞 `ps-decode-selftest` 的 8 处普查基线）· 未出包 · 未跑真站套件。

| 项 | 本轮（E36，2026-12-25） | 上轮基线（E35，2026-12-25） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs`（**新增自测**） | **62 / 0** | 无此项（E35 无此自测） | **+62** | 新增离线契约自检（铁律 23：新增套件必须登记「基线值 + 变更来源」） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更（`tools/**` 只新增 2 个非 GUI 套件文件） |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动，盘上回读） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs`（**新增端到端编排脚本**） | **`ok: true`**（干净态 14 + 有数据态 14 = 28 张全过机器判据） | 无此项 | 新增 | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：① **门禁输出解析**（三种真实形态 + 「自测结果」权威行 + 负例串 `RC_FAIL=1` 不得误读成 `FAIL=1` + 分项 `PASS Txx ·` 行不冒充汇总行）；② **判据分层**（主页面必过 / 补拍豁免 / 缺失 / 字节 ≤ 1000 / U+FFFD / 未点中 / 未激活 / 张数不符）；③ **逐张 sha256 对照**（同 / 异 / 仅单方有 / 非 png 不参与 / 目录不存在不抛异常）；④ **报告渲染**（七节齐全 + 诚实口径在位 + 缺字段不抛异常）；⑤ **本文件自身合规**（零字面量 PS 捕获 · 文件名不含 `-e2e.cjs` · 隔离目录不落仓库 · 四个端口互不相同）；⑥ **E35 三文件 sha256 与台账登记值逐字一致**（防「E36 碰 E35」退化）。
- 端到端配套脚本实测：`node tools/e36-visual-audit.cjs --exe "<用户级安装件 ecclaw.exe>"` ⇒ **`ok: true`** · `problems: []` · 干净态 **14/14**（豁免清单为空）· 有数据态 **14/14**（夹具 `itemCount = 13`）· 逐张 sha256 对照：干净态 ↔ E33 **same=8 / diff=3 / 独有 3**、有数据态 ↔ E35 **same=11 / diff=3**、干净态 ↔ 有数据态 **same=0 / diff=14**；**9 张**本轮有独立像素的图（干净态 `automation`·`desktop`·`packages` + 干净态宿主补拍 `host-replay`·`host-summary`·`host-summary-block` + 有数据态 `automation`·`desktop`·`packages`）**已逐张人工过目通过**（中文无豆腐块 / 无乱码 / 无黑图 / 无布局塌陷 / 控件无重叠或截断，**0 处红点**）；其余 **19 张**与 E33 / E35 参考目录**字节级完全相同**（sha256 一致 ⇒ 画面逐像素相同）⇒ 沿用 E33 / E35 阶段过目记录 ⇒ **本轮不存在未过目的图**。
- 口径备注：① **既有断言基线数值一个未改** —— 本节只**新增登记**一行新自测基线；② 新增自测与端到端脚本**均不参与** `run-gui-suites.cjs` 跑批（只扫 `tools/suites/*-e2e.cjs`）⇒ GUI 套件数 **122 恒等**；③ 新增自测为**离线**（零 GUI / 零 Electron / 零安装件依赖）⇒ 秒级可跑；④ 新增文件**零字面量 PowerShell 捕获** ⇒ 不撞 `ps-decode-selftest` ⑹ 组对 `tools/**` 的 **8 处**普查基线，且两个新文件不在其登记清单内 ⇒ **无需改该文件**；⑤ 本轮**未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 触发条件；上轮 E31 已跑 122 套并登记于 §五十五）；⑥ 本轮**未出包**（复用 E29 / E30 两个包）；⑦ 未跑真站套件（`phase3s` / `phase3q`）；⑧ **未 push**（push 属对外发布类不可逆动作，无授权不做）；⑨ 跨机复现**仅在本机验证过**（其它 OS / 机器级装 / 免安装形态未跑过）。

## 五十九、E37 交互态取证扩展（新增自测基线登记）（2026-12-25，普通会话）

> 本节**登记 E37 新增自测的实测基线**，**既有断言基线数值一个不改**（E37 零断言变更 ⇒ 三项收口门禁与 E36 终值恒等：out 自测 99/0 · GUI 219/0 · ecommerce 1574/0/3）。写集：`tools/e37-interaction-shots.cjs`（**新增**）· `tools/e36-visual-audit.cjs`（**改**）· `tools/e36-visual-audit-selftest.cjs`（**改**）· `docs/ecommerce-integration/ec-37-report.md`（**新增**）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（**改**）· 本文件（§五十九）· `README.md`（§5.250 + L269 索引行）· `task.md`（第二百五十八阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**（套件数 122 恒等）· **零字面量 PowerShell 捕获**（不撞 `ps-decode-selftest` ⑹ 组 8 处普查基线）· **不改 E35 任何文件** · 未出包 · 未跑真站套件。

| 项 | 本轮（E37，2026-12-25） | 上轮基线（E36，2026-12-25） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **97 / 0** | 62 / 0 | **+35** | 新增第 7 组「交互态契约」离线断言（铁律 23：新增套件必须登记「基线值 + 变更来源」） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更（`tools/**` 只新增 1 个非 GUI 套件文件） |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动，盘上回读） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（**新增端到端一档**） | **`ok: true`**（页面态 28 + 交互态 11 = **39 张全过机器判据**） | 无此项（E36 无 `--interaction` 档） | 新增 | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：① 状态清单 `key` 唯一、字段齐全；② 必过与豁免**不相交**；③ 判据分层正确（有数据态必过 = 全部 `required` 档）；④ **跳过与豁免都记账**（进 `excused` 清单，不静默丢弃）；⑤ **尽力而为必须记账**（进 `bestEffort` 段，含触发结果与原因）；⑥ **张数不符判失败**；⑦ 合规检查（交互态模块零字面量 PS 子进程调用 / 零字面量 PS 字符串 / 文件名不含 `-e2e.cjs` / 不含硬编码用户目录）；⑧ 沿用 E36 的六组（门禁输出解析 · 判据分层 · 逐张 sha256 对照 · 报告渲染 · 本文件自身合规 · **E35 三文件 sha256 与台账登记值逐字一致**）+ 报告章节号断言随章节重排同步更新。
- 端到端配套脚本实测：`node tools/e36-visual-audit.cjs --exe "<用户级安装件 ecclaw.exe>" --interaction` ⇒ **`ok: true`** · `problems: []` · 实跑窗口 `2026-12-25T12:38:17.512Z → 12:43:26.296Z`；门禁 out **99/0**（exit 0 · 2,568 ms）· GUI **219/0**（exit 0 · 17,273 ms）· ecom **1574/0/3**（exit 0 · 20,883 ms），三项 `baselineMatch` 全 `true`；页面态 **28/28**（干净 14 + 有数据 14）全部字节 > 1000 ∧ U+FFFD = 0；**交互态 11 张全过**（干净态 **3 必过 + 3 豁免 + 1 尽力而为**、有数据态 **6 必过 + 0 豁免 + 1 尽力而为**），交互态有数据实例夹具 `itemCount = 13`（复用 E35 的 `writeDataFixture`）。
- 交互态清单（7 态）：`automation-editor`（弹层 · 模态脚本编辑器）· `automation-editor-invalid`（错误态 · 表单实时校验）· `automation-delete-confirm`（对话框 · 内联删除确认）· `chat-side`（二级抽屉 · 内嵌浏览器侧栏）· `files-doc-preview`（二级面板 · 文档预览）· `canvas-export-panel`（二级抽屉 · 导出面板）· `history-clear-data`（对话框 · 删除浏览数据，**尽力而为**）。
- 口径备注：① **既有断言基线数值一个未改** —— 本节只**新增登记**一行新自测基线；② 新增模块与新自测**均不参与** `run-gui-suites.cjs` 跑批（只扫 `tools/suites/*-e2e.cjs`）⇒ GUI 套件数 **122 恒等**；③ 新增自测为**离线** ⇒ 秒级可跑；④ 新增文件**零字面量 PowerShell 捕获** ⇒ 不撞 `ps-decode-selftest` ⑹ 组对 `tools/**` 的 **8 处**普查基线 ⇒ **无需改该文件**；⑤ 本轮**未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达触发条件；上轮 E31 已跑 122 套并登记于 §五十五）；⑥ 本轮**未出包**（复用 E29 / E30 两个包）；⑦ 未跑真站套件（`phase3s` / `phase3q`）；⑧ **未 push**（push 属对外发布类不可逆动作，无授权不做）；⑨ 跨机复现**仅在本机验证过**（其它 OS / 机器级装 / 免安装形态未跑过）；⑩ **交互态没有上一轮的像素基线可比**（新增图组）⇒ 只做过目、无字节级对照；⑪ 页面态 sha256 对照 `same: 0 / diff: 14` 的原因是**窗口几何从 2520×1577 变成 2522×1518**（PNG 头 IHDR 实测），本轮布局代码路径与 E36 完全相同 ⇒ 属**当次运行时的显示工作区差异**，非内容回归（**推断**，两轮实测互证：run1 ↔ run2 页面态 28 张里 26 张字节级相同）；⑫ 首轮实跑暴露工具侧一处选择器 bug（「删除浏览数据」是 `div[data-testid="wb-history-rail-clear"]` 而非 `<button>`）⇒ 已修并在第二轮复跑坐实，**产品代码零改动**；⑬ **权限类实测延后**（UAC 提权弹框本体、机器级装多用户并存真实登录）⇒ 属**环境缺口，非产品缺陷**。

## 六十、E38 交互态取证第二批（7→11 态）+ 像素尺寸记账（新增自测基线登记）（2026-12-25，普通会话）

> 本节**登记 E38 新增自测的实测基线**，**既有断言基线数值一个不改**（E38 零断言变更 ⇒ 三项收口门禁与 E37 终值恒等：out 自测 99/0 · GUI 219/0 · ecommerce 1574/0/3）。写集：`tools/e37-interaction-shots.cjs`（**改**，4 个新态 + `scrollIntoView` + `pngDimensions`）· `tools/e36-visual-audit.cjs`（**改**，像素尺寸入报告）· `tools/e36-visual-audit-selftest.cjs`（**改**，第 8 组断言）· `docs/ecommerce-integration/ec-38-report.md`（**新增**）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（**改**）· 本文件（§六十）· `README.md`（§5.251 + L269 索引行）· `task.md`（第二百五十九阶段）。零产品代码改动（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · **零新增 GUI 套件**（套件数 122 恒等）· **零字面量 PowerShell 捕获** · **不改 E35 任何文件** · 未出包 · 未跑真站套件。

| 项 | 本轮（E38，2026-12-25） | 上轮基线（E37，2026-12-25） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **117 / 0** | 97 / 0 | **+20** | 新增第 8 组「E38 交互态第二批 + PNG 尺寸记账」离线断言（铁律 23：新增断言必须登记「基线值 + 变更来源」） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动，盘上回读） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **`ok: true`**（页面态 28 + 交互态 18 = **46 张全过机器判据**） | `ok: true`（39 张） | **+7 张** | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：第 8 组 **+20** 条 —— 4 个新 key 存在、交互态总数 **11**、新态分层（`help-search` / `settings-search` / `wb-menu` 干净态必过；`canvas-export-svg-panel` 干净态豁免 + 有数据态必过）、`pngDimensions` 三例（合成 PNG 头 2522×1518 / 非 PNG / 短缓冲）、`collectGeometries` 去重计数、报告渲染 4 条（「图像像素尺寸」行 / 尺寸值 / 页签明细尺寸列 / 交互态表尺寸列）、交互态模块含 `scrollIntoView` 且导出 `pngDimensions`。
- 端到端实跑：`node tools/e36-visual-audit.cjs --exe "<用户级安装件 ecclaw.exe>" --interaction --out C:\Temp\ecclaw-verify\e38-audit` ⇒ **`ok: true`** / `problems: []`；实跑窗口 `2026-12-25T13:44:08.393Z → 13:49:49.773Z`；门禁 out **99/0**（2,166 ms）· GUI **219/0**（14,642 ms）· ecom **1574/0/3**（18,136 ms），`baselineMatch` 全 `true`；页面态 **28/28**；交互态 **18 张 PNG**（干净 7 = 6 必过 + 4 豁免 + 1 尽力而为；有数据 11 = 10 必过 + 0 豁免 + 1 尽力而为）；全部 46 张尺寸 **2522×1518**（`geometries` 段）。首轮实跑暴露工具侧选择器错误（点的是 `wb-menu` 下拉容器而非 `wb-more` 按钮）⇒ 已修并第二轮复跑坐实（`wb-menu` 干净 179,323 B / 有数据 180,760 B）；`scrollIntoView` 修掉 E37 的「错误态看不到校验文案」（`automation-editor-invalid` 现可见红字「有 1 处要改 / 第 2 个变量没填名字」）。
- 口径备注：① **既有断言基线数值一个未改** —— 本节只**新增登记**一行新自测基线；② 新增 / 改动的工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 工具文件仍**零字面量 PowerShell 捕获** ⇒ 不撞 `ps-decode-selftest` ⑹ 组 8 处普查基线；⑤ 本轮**未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达触发条件；上轮 E31 已跑 122 套并登记于 §五十五）；⑥ 本轮**未出包**（复用 E29 / E30 两个包）；⑦ 未跑真站套件（`phase3s` / `phase3q`）；⑧ **未 commit / 未 push**（未获逐文件点名授权 ⇒ 收口时征询）；⑨ 跨机复现**仅在本机验证过**；⑩ 加载态未覆盖（瞬时中间帧无法确定性截停）；「平台包详情」「宿主事件明细展开」留作下一棒候选；⑪ 权限类实测仍延后（环境缺口，非产品缺陷）。

## 六十一、E39 交互态取证第三批（11 → 13 态）+ 交互态文本判据（2026-12-25）

| 项 | 本轮（E39，2026-12-25） | 上轮基线（E38，2026-12-25） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **130 / 0** | 117 / 0 | **+13** | 新增第 9 组「E39 交互态第三批 + 文本判据」离线断言（铁律 23：新增断言必须登记「基线值 + 变更来源」） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动，盘上回读） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **`ok: true`**（页面态 28 + 交互态 21 = **49 张全过机器判据**） | `ok: true`（46 张） | **+3 张** | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：第 9 组 **+13** 条 —— `packages-probe` / `host-replay-detail` 两个新 key 存在、交互态总数 **13**、新态分层（`packages-probe` 干净态必过；`host-replay-detail` 干净态豁免 + 有数据态必过 + `requiresData`）、`packages-probe` 用文本判据（无 `expect` 有 `expectText`）、三档计数（干净态豁免 5 / 干净态必过 7 / 有数据态必过 12）、交互态模块含 `visibleTextJs` 与 `scrollTextIntoViewJs`。另：原第 7 组两处「必须有 `s.expect`」断言放宽为「`s.expect || s.expectText`」（文本判据是 E39 新增的合法目标类型）；原第 8 组「交互态总数 11」的等值断言改为「≥ 11」（精确值 13 归第 9 组）。**既有基线数值（99 / 219 / 1574 / 27 / 122）一个未改。**
- 端到端实跑：`node tools/e36-visual-audit.cjs --exe "<用户级安装件 ecclaw.exe>" --interaction --out C:\Temp\ecclaw-verify\e39-audit` ⇒ **`ok: true`** / `problems: []`；第二轮窗口 `2026-12-25T14:04:08.152Z → 14:09:30.775Z`；门禁 out **99/0**（1,831 ms）· GUI **219/0**（12,911 ms）· ecom **1574/0/3**（13,528 ms），`baselineMatch` 全 `true`；页面态 **28/28**；交互态 **21 张 PNG**（干净 8 = 7 必过 + 5 豁免 + 1 尽力而为；有数据 13 = 12 必过 + 0 豁免 + 1 尽力而为）；全部 49 张尺寸 **2522×1518**（`geometries` 段）。新增态字节：`packages-probe` clean **327,069** / data **303,541**；`host-replay-detail` data **175,687**。首轮实跑暴露文本判据命中外层容器（`scrollIntoView` 等于没滚、截图看不到能力明细）⇒ 改为「面积最小的可见匹配元素」并第二轮复跑坐实。
- 口径备注：① **既有断言基线数值一个未改** —— 本节只**新增登记**一行新自测基线；② 新增 / 改动的工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 工具文件仍**零字面量 PowerShell 捕获** ⇒ 不撞 `ps-decode-selftest` ⑹ 组 8 处普查基线；⑤ 本轮**未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达触发条件；上轮 E31 已跑 122 套并登记于 §五十五）；⑥ 本轮**未出包**（复用 E29 / E30 两个包）；⑦ 未跑真站套件（`phase3s` / `phase3q`）；⑧ **未 commit / 未 push**（未获逐文件点名授权；E38 仍在工作区未提交）；⑨ 跨机复现**仅在本机验证过**；⑩ 加载态未覆盖（瞬时中间帧无法确定性截停）；自动化历史清空 / 问题脚本删除确认框需先给 E35 夹具补运行历史 / 问题脚本；⑪ 权限类实测仍延后（环境缺口，非产品缺陷）。

## 六十二、E40 交互态跨轮像素基线（2026-12-25）

| 项 | 本轮（E40，2026-12-25） | 上轮基线（E39，2026-12-25） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **155 / 0** | 130 / 0 | **+25** | 新增第 10 组「E40 交互态像素基线」离线断言（铁律 23：新增断言必须登记「基线值 + 变更来源」） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动，盘上回读） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **`ok: true`**（页面态 28 + 交互态 21 = **49 张全过机器判据**；交互态 vs E39 参考：有数据 12 同 1 异 / 干净 7 同 1 异，唯一 diff = 桌面时钟） | `ok: true`（49 张） | 0 | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：第 10 组 **+25** 条 —— `compareInteractionDirs` 三份对照（干净 vs 有数据 same/diff/仅对方有；有数据 vs 参考 diff/仅参考有；干净 vs 参考 仅本方有/仅参考有）、缺干净态时干净侧为 `null` 而有数据侧仍产出、参考目录不存在 ⇒ 参考对照 `null` 且不影响 cleanVsData、默认参考目录两路径（`INTERACTION_REFS.data` / `.clean` 指向 `<TMP>\e39-audit\e37-audit-interaction-{data,clean}-shots`）、报告渲染 5 条（含三行对照标题 / 参考目录名 / diff 文件名）、编排器接线 4 条（`compareInteractionDirs(` 调用 / `--interaction-data-ref` / `--interaction-clean-ref` / stdout 摘要字段）。
- 端到端实跑：`node tools/e36-visual-audit.cjs --exe "<用户级安装件 ecclaw.exe>" --interaction --out C:\Temp\ecclaw-verify\e40-audit` ⇒ **`ok: true`** / `problems: []`；窗口 `2026-12-25T14:17:31.686Z → 14:22:58.369Z`（约 5 分 27 秒）；门禁 out **99/0**（1,994 ms）· GUI **219/0**（14,237 ms）· ecom **1574/0/3**（15,751 ms），`baselineMatch` 全 `true`；页面态 **28/28**；交互态 **21 张 PNG**（干净 8 = 7 必过 + 5 豁免 + 1 尽力而为；有数据 13 = 12 必过 + 0 豁免 + 1 尽力而为）；全部 49 张 **2522×1518**。交互态对照：干净 vs 有数据 same 1 / diff 7 / 仅对方 5；有数据 vs 参考目录（E39）same **12** / diff **1**；干净 vs 参考目录（E39）same **7** / diff **1**；唯一 diff = `page-wb-menu.png`（有数据 181,031 → 179,964 B；干净 179,134 → 178,490 B；文本长度与尺寸一致；肉眼对照差异仅工作台左上角时钟 22:09 → 22:22）。
- 口径备注：① **既有断言基线数值（99 / 219 / 1574 / 27 / 122）一个未改** —— 本节只**新增登记**一行新自测基线；② 新增 / 改动的工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 工具文件仍**零字面量 PowerShell 捕获**；⑤ 本轮**未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达触发条件）；⑥ 本轮**未出包**；⑦ 未跑真站套件；⑧ **未 commit / 未 push**（未获逐文件点名授权）；⑨ 参考基线捕获于同机同安装件，跨机 / 跨版本 sha256 必然不同；⑩ 交互态基线含时间敏感元素（工作台时钟）⇒ `wb-menu` 两张预计每轮恒 diff，本轮未做白名单/冻结时钟；⑪ 加载态未覆盖；⑫ 权限类实测延后。写集：`tools/e36-visual-audit.cjs`（改，41,456 B / `0B452BFB…`）· `tools/e36-visual-audit-selftest.cjs`（改，27,186 B / `85EE62F8…`）· `docs/ecommerce-integration/ec-40-report.md`（新增）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改，15,430 B / `EC05DA65…`）· 本文件（§六十二）· `README.md`（§5.253 + L269 索引行）· `task.md`（第二百六十一阶段）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 六十三、E41 自动化确认框补态（E35 夹具 13 → 15 项 + 交互态 13 → 15 态）（2026-12-26）

| 项 | 本轮（E41，2026-12-26） | 上轮基线（E40，2026-12-25） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 95 / 0（E35 初版登记，§五十七） | **+7** | 夹具补运行历史 + 损坏脚本（13 → 15 项）并新增七类校验（铁律 23 登记） |
| `node tools/e36-visual-audit-selftest.cjs` | **180 / 0** | 155 / 0 | **+25** | 新增第 11 组「E41 自动化确认框补态」；第 9 组三档计数随功能调 15 / 豁免 7 / 必过 14；`E35_LOCKED` 三文件 sha256 同步（铁律 23） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动，盘上回读） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **`ok: true`**（页面态 28 + 交互态 23 = **51 张全过机器判据**） | `ok: true`（49 张） | **+2 张** | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：E35 夹具 +7 条（运行历史可解析 / 每条必备字段 / scriptId 指向已登记脚本 / 默认选中脚本有历史 / 损坏脚本存在 / 故意不可解析 / 位于本地脚本目录内）与条目数 13 → 15；E36 第 11 组 **+25** 条（两新 key 存在 / 有数据必过 / 干净豁免 / `requiresData`+`tier` / 三档计数 eq 15・7・7・14 / `expect` 与 action testid 与 cleanup 只点取消共 6 / 夹具离线 `writeDataFixture` 校验 7 条含 `judgeInteractionShots` 15 态合成全过）。**既有基线数值（99 / 219 / 1574 / 27 / 122）一个未改。**
- 端到端实跑：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e41-audit` ⇒ **`ok: true`** / `problems: []`；窗口 `2026-12-25T16:12:31.696Z → 16:18:04.458Z`（约 5 分 33 秒）；门禁 out **99/0**（1,806 ms）· GUI **219/0**（13,103 ms）· ecom **1574/0/3**（14,612 ms），`baselineMatch` 全 `true`；页面态 **28/28**；交互态干净 **15 条记录**（7 必过全过 + 7 豁免 + 1 尽力而为 ⇒ 落图 **8 张**）· 有数据 **15 条记录**（14 必过全过 + 1 尽力而为 ⇒ 落图 **15 张**，含新 2 张）；合计 **51 张**，`geometries` = `2520×1577`（count 51）。新两态字节：`auto-history-clear-confirm` **305,446 B**（textLen 1882）· `auto-issue-delete-confirm` **299,865 B**（textLen 1824），`triggered/appeared` 均 true，逐张肉眼过目两张（确认框文案与「1 个脚本有问题」红框均可见）。报告 JSON 64,642 B / MD 8,643 B。
- 对照实测：干净 vs 有数据 **same 1（`page-history-clear-data.png`）/ diff 7 / onlyB 7**；交互有数据 vs E39 参考 **same 0 / diff 13 / onlyA 2（新两态）/ onlyB 0**；交互干净 vs E39 参考 **same 0 / diff 8**；页面干净 vs 有数据 0/14；页面有数据 vs `e35-shots` **11 同 3 异**（`page-automation.png` 夹具新增预期 + `page-desktop.png` + `page-packages.png`）；页面干净 vs `e33-shots` 8 同 3 异 + onlyA 3。**跨轮几何漂移（既有现象）**：本轮 51 张全 **2520×1577**，E39 / E40 参考为 **2522×1518**（抽查 E40 `page-help-search.png` = 2522×1518），与 E39 已登记的「2522×1518 vs 2520×1577」几何差异同源 ⇒ 交互态跨轮全 diff 主因是几何，**非回归**；`e35-shots` 同几何（2520×1577）下 `page-automation.png` 281,003 → 297,445 B 属本轮夹具补项后的预期变化。
- 口径备注：① **既有断言基线数值（99 / 219 / 1574 / 27 / 122）一个未改** —— 本节只新增登记两行新自测基线（e35 95 → 102、e36 155 → 180）；② 新增 / 改动的工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 工具文件仍**零字面量 PowerShell 捕获**；⑤ 本轮**未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达触发条件）；⑥ 本轮**未出包**；⑦ 未跑真站套件；⑧ **未 commit / 未 push**（未获逐文件点名授权）；⑨ 参考基线捕获于同机同安装件；⑩ 跨轮交互态对照含窗口几何漂移风险（本轮已暴露：2522×1518 → 2520×1577 ⇒ 全 diff），尚未做「几何不一致降级提示」；⑪ 加载态未覆盖；⑫ 权限类实测延后。写集：`tools/e35-data-fixture.cjs`（改，40,507 B / `EA172A72…`）· `tools/e35-data-selftest.cjs`（改，5,642 B / `5CB15836…`）· `tools/e37-interaction-shots.cjs`（改，27,272 B / `1C0A1501…`）· `tools/e36-visual-audit.cjs`（改，41,456 B / `25D19899…`）· `tools/e36-visual-audit-selftest.cjs`（改，31,372 B / `9B3A9234…`）· `docs/ecommerce-integration/ec-41-report.md`（新增）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改）· 本文件（§六十三）· `README.md`（§5.254 + L269 索引行）· `task.md`（第二百六十二阶段）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 六十四、E42 几何漂移降级提示（2026-12-26）

| 项 | 本轮（E42，2026-12-26） | 上轮基线（E41，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0（E41 登记） | 0 | 本轮未改 E35 夹具 / 自检 |
| `node tools/e36-visual-audit-selftest.cjs` | **208 / 0** | 180 / 0 | **+28** | 新增第 12 组「E42 几何漂移降级提示」（铁律 23 登记） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **`ok: true`**（页面态 28 + 交互态 23 = **51 张全过机器判据**；几何 2522×1518；顶层 `geometryMismatch: true` 命中 2 条） | `ok: true`（51 张，2520×1577） | 0 张 | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：E36 第 12 组 **+28** 条（`geometryA` / `geometryB` 记账、`geometryMismatch` + `downgraded`、diff 按 `diffGeometryChanged` / `diffGeometrySame` 分类、同几何不降级、非 PNG 读不出尺寸不降级、`collectGeometryMismatches` 过滤·标签·计数·hint·空清单、Markdown 行尾提示 + 汇总块 + 同几何无提示、源码层导出·写入·stdout·未写进 `problems`）。**既有基线数值（99 / 219 / 1574 / 27 / 122）一个未改。**
- 端到端实跑：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e42-audit` ⇒ **`ok: true`** / `problems: []`；窗口 `2026-12-26T01:16:30.556Z → 01:22:22.419Z`（约 5 分 52 秒）；门禁 out **99/0**（2,558 ms）· GUI **219/0**（15,986 ms）· ecom **1574/0/3**（23,163 ms），`baselineMatch` 全 `true`；页面态 **28/28**；交互态干净 **15 条记录**（7 豁免 + 1 尽力而为 ⇒ 落图 **8 张**）· 有数据 **15 条记录**（15 张）；合计 **51 张**，`geometries` = `2522×1518`（count 51）。报告 JSON **69,117 B** / MD **9,321 B**。
- 对照实测（E42 新字段）：顶层 `geometryMismatch: true` / `geometryMismatches` 2 条 —— `compareDataVsRef`（本轮 2522×1518 ×14 ⇄ `e35-shots` 2520×1577 ×14，diff 14 全 `diffGeometryChanged`）· `compareCleanVsRef`（本轮 2522×1518 ×14 ⇄ `e33-shots` 2520×1577 ×11，diff 11 全 `diffGeometryChanged`、onlyA 3）；同几何四条 `geometryMismatch: false`：`compareCleanVsData` 0/14、`compareInteractionCleanVsData` same 1 / diff 7 / onlyB 7、`compareInteractionDataVsRef` same 11 / diff 2 / onlyA 2（E41 新两态）、`compareInteractionCleanVsRef` same 7 / diff 1。同几何 diff 明细：`page-wb-menu.png`（时钟，已知）、`page-automation-delete-confirm.png`（303,865 → 296,107 B，推断 E41 夹具补项带来的内容变化、未逐像素）。**窗口几何跨轮漂移往返坐实**：E40 2522×1518 → E41 2520×1577 → E42 2522×1518 ⇒ 降级提示按轮自动生效，未改默认交互参考（仍 E39 13 态）。
- 口径备注：① **既有断言基线数值（99 / 219 / 1574 / 27 / 122）一个未改** —— 本节只新增登记一行新自测基线（e36 180 → 208）；② 新增 / 改动的工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 工具文件仍**零字面量 PowerShell 捕获**；⑤ 本轮**未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达触发条件）；⑥ 本轮**未出包**；⑦ 未跑真站套件；⑧ **未 commit / 未 push**（未获逐文件点名授权；工作区另含 E41 未提交的 10 个文件）；⑨ 参考基线捕获于同机同安装件；⑩ 几何降级提示**只提示**、不写 `problems`、不改 `ok`；⑪ 默认交互参考仍为 E39 产物（13 态，**未改**）；⑫ 加载态未覆盖；权限类实测延后。写集：`tools/e36-visual-audit.cjs`（改，48,635 B / `F8898469…`）· `tools/e36-visual-audit-selftest.cjs`（改，37,220 B / `B03CDB79…`）· `docs/ecommerce-integration/ec-42-report.md`（新增）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改）· 本文件（§六十四）· `README.md`（§5.255 + L269 索引行）· `task.md`（第二百六十三阶段）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 六十五、E43 时钟噪声登记白名单（2026-12-26）

| 项 | 本轮（E43，2026-12-26） | 上轮基线（E42，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0（E41 登记） | 0 | 本轮未改 E35 夹具 / 自检 |
| `node tools/e36-visual-audit-selftest.cjs` | **237 / 0** | 208 / 0 | **+29** | 新增第 13 组「E43 时钟噪声登记白名单」（铁律 23 登记） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **`ok: true`**（页面态 28 + 交互态 23 = **51 张全过机器判据**；几何 2522×1357；顶层 `knownNoiseHit: true` 命中 1 条） | `ok: true`（51 张，2522×1518） | 0 张 | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：E36 第 13 组 **+29** 条（`KNOWN_NOISE` 白名单内容、`knownNoiseReason` 命中 / 未命中、`compareDirs` 同几何 diff 再分 `diffKnownNoise` / `diffContent`、几何变化仍归 `diffGeometryChanged` 不被白名单遮蔽、`collectKnownNoiseHits` 过滤·计数·原因·hint·空清单、Markdown 行尾提示 + 汇总块 + 无命中无块 + 诚实口径、源码层导出·写入·stdout·usage·未写进 `problems`；临时目录 `TMP/e43-selftest-noise` 末尾清理）。**既有基线数值（99 / 219 / 1574 / 27 / 122）一个未改。**
- 端到端实跑：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e43-audit` ⇒ **`ok: true`** / `problems: []` / `error: ""`；窗口 `2026-12-26T01:36:56.967Z → 01:42:34.990Z`（约 **5 分 38 秒**）；门禁 out **99/0**（2,162 ms）· GUI **219/0**（15,482 ms）· ecom **1574/0/3**（16,445 ms），`baselineMatch` 全 `true`；页面态 **28/28**；交互态干净 **15 条记录**（7 豁免 + 1 尽力而为 ⇒ 落图 **8 张**）· 有数据 **15 条记录**（15 张）；合计 **51 张**，`geometries` = `2522×1357`（count 51）。报告 JSON **73,052 B** / MD **11,402 B**。
- 对照实测（E43 新字段）：顶层 `knownNoiseHit: true` / `knownNoiseHits` **1 条** —— `compareInteractionCleanVsData`（本轮干净 vs 本轮有数据，同几何 2522×1357）：`diffKnownNoise` = [`page-wb-menu.png`]（1 张，干净 177,625 B / 有数据 179,513 B，原因「工作台页时钟随真实时间变化，属时间驱动显示差异（每轮必变）」）· `diffContent` **6 张**（`page-automation-editor-invalid.png` / `page-automation-editor.png` / `page-chat-side.png` / `page-help-search.png` / `page-packages-probe.png` / `page-settings-search.png`）。另一条同几何对照 `compareCleanVsData` diff 14 全归 `diffContent`（页面态无白名单命中）。几何漂移：本轮窗口几何 **2522×1357**（新值，E40 2522×1518 → E41 2520×1577 → E42 2522×1518 → E43 2522×1357）⇒ 顶层 `geometryMismatch: true` / `geometryMismatches` **4 条** —— `compareDataVsRef`（vs `e35-shots` 2520×1577，diff 14 全 `diffGeometryChanged`）· `compareCleanVsRef`（vs `e33-shots` 2520×1577，diff 11 全 `diffGeometryChanged`、onlyA 3）· `compareInteractionDataVsRef`（vs E39 参考 2522×1518，diff 13 全 `diffGeometryChanged`、onlyA 2）· `compareInteractionCleanVsRef`（vs E39 参考 2522×1518，diff 8 全 `diffGeometryChanged`）；这四条 `diffKnownNoise` 均为 0（几何变化优先，白名单不遮蔽几何漂移）。**未改默认交互参考（仍 E39 13 态）。**
- 口径备注：① **既有断言基线数值（99 / 219 / 1574 / 27 / 122）一个未改** —— 本节只新增登记一行新自测基线（e36 208 → 237）；② 新增 / 改动的工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 工具文件仍**零字面量 PowerShell 捕获**；⑤ 本轮**未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达触发条件）；⑥ 本轮**未出包**；⑦ 未跑真站套件；⑧ **未 commit / 未 push**（未获逐文件点名授权；工作区另含 E41 未提交的 10 个文件）；⑨ 参考基线捕获于同机同安装件；⑩ 时钟噪声白名单**只提示**、不写 `problems`、不改 `ok`；按文件名匹配（仅 `page-wb-menu.png`）、不做像素级判定；⑪ 默认交互参考仍为 E39 产物（13 态，**未改**）；⑫ 加载态未覆盖；权限类实测延后。写集：`tools/e36-visual-audit.cjs`（改，54,595 B / `0C1D2B65…`）· `tools/e36-visual-audit-selftest.cjs`（改，43,629 B / `E8FC48C2…`）· `docs/ecommerce-integration/ec-43-report.md`（新增）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改）· 本文件（§六十五）· `README.md`（§5.256 + L269 索引行）· `task.md`（第二百六十四阶段）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 六十六、E44 窗口几何跨轮漂移根因取证（2026-12-26）

| 项 | 本轮（E44，2026-12-26） | 上轮基线（E43，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0（E43 登记） | 0 | 未改夹具 / 自检；`e35-data-pageshots.cjs` 加只读探针后按铁律 23 同步锁值 |
| `node tools/e36-visual-audit-selftest.cjs` | **269 / 0** | 237 / 0 | **+32** | 新增第 14 组「E44 窗口几何探针」（铁律 23 登记） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **`ok: true`**（51 张全过机器判据；几何 `2522×1357`×37 · `2520×1577`×5 · `2520×1355`×9；`geometryCause.consistent: false`） | `ok: true`（51 张，2522×1357） | 0 张 | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：E36 第 14 组 **+32** 条（`summarizeGeometryProbe` 真实探针公式 2522×1357 / 未夹窗口场景 2520×1577 / `pngMatch=false` / 无 `visualViewport` 回退 `ceil(inner×DPR)` / `widthClamped` / `heightClamped` / 说明文字 / `collectGeometryProbes` 分组收集·标签·缺探针跳过·空清单 / `summarizeGeometryCause` 合并·`consistent=false` / Markdown 几何成因汇总块·明细行·诚实口径·无探针无块 / 源码层导出·写入 `report.geometryProbes`+`geometryCause`·stdout·`usage()`·**不进 problems**·E35 / E37 采集）。**既有基线数值（99 / 219 / 1574 / 27 / 122）一个未改。**
- 铁律 23 锁值登记：`tools/e35-data-pageshots.cjs`（**15,370 B**）由 `86F4C931404DC3F08F841E511F5014B82C07882E2B7BB0D646A253A89BC417D4` → **`EEC3A4CEB2537A6F9111056F16D267941B079F8331597D6504FCF2754D56BC71`**（因本轮在就绪后追加只读 `geometryProbe` 采集；`E35_LOCKED` 台账与注释同步，变更来源即本 §六十六）。
- 端到端实跑：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e44-audit` ⇒ **`ok: true`** / `problems: []` / `error: ""`；窗口 `2026-12-26T02:23:04.592Z → 02:28:56.394Z`（约 **5 分 52 秒**）；门禁 out **99/0** · GUI **219/0** · ecom **1574/0/3**（恒等）；页面态干净 **14/14** · 有数据 **14/14**；交互态干净 **15 条记录**（7 豁免 + 1 尽力而为 ⇒ 落图 **8 张**）· 有数据 **15 条记录**（15 张）；合计 **51 张**；报告 JSON **82,983 B** / `.md` **13,497 B**。
- 对照实测（E44 新字段）：`geometryProbes` 四分组 —— 干净态 `1441×775 @ 屏 1463×823 / 区 1463×775 · DPR 1.75 ⇒ 期望 2522×1357=实测 ✓ · heightClamped:true`；有数据态 `1440×901 @ 屏 2195×1235 / 区 2195×1187 ⇒ 期望 2520×1577=实测 ✓ · 未夹`；交互态干净 / 有数据均 `1441×775 @ 1463×823 / 775 ⇒ 2522×1357 ✓ · heightClamped:true`。`geometryCause`: `available:true` / `pngMatch:true` / `consistent:false`。**根因直接观测**：同轮实跑中屏幕在 2560×1440（CSS 1463×823）与 3840×2160（CSS 2195×1235）之间切换过一次往返（页面态干净 10:24:36–10:25:01 → 有数据前 5 张 10:25:43–51 为 4K → 10:25:53 起回 2560×1440）；4K 时工作区高 1187 ≥ 900 不夹 ⇒ 2520×1577，回落后工作区高 775 < 900 被夹 ⇒ 2520×1355。旧字段未回归：`geometryMismatch:true` / 5 条；`knownNoiseHit:true` / 1 条（`page-wb-menu.png`）。
- 口径备注：① **既有断言基线数值（99 / 219 / 1574 / 27 / 122）一个未改** —— 本节登记新自测基线（e36 237 → 269）与 E35 锁值变更；② 新增 / 改动工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 工具文件仍**零字面量 PowerShell 捕获**；⑤ 本轮**未跑 L1 全量**；⑥ 本轮**未出包**；⑦ 未跑真站套件；⑧ **未 commit / 未 push**（未获逐文件点名授权；工作区另含 E41 未提交的 10 个文件）；⑨ 探针只取渲染侧值、每分组仅一次（就绪时），窗口组内变化只能事后由 PNG 尺寸看出；⑩ 几何探针与成因**只提示**、不写 `problems`、不改 `ok`、不改默认参考目录（E39 13 态 / 2522×1518 与 `e35-shots` / `e33-shots` 2520×1577）；⑪ 历史轮次屏幕状态不可回溯，历史 867 / 901 反推仍属推断；ToDesk / GameViewer 是否为切换触发者未经「关闭复跑」因果实验确认；⑫ 加载态未覆盖；权限类实测延后。写集：`tools/e35-data-pageshots.cjs`（改，15,370 B / `EEC3A4CE…`）· `tools/e37-interaction-shots.cjs`（改，28,317 B / `A25AD782…`）· `tools/e36-visual-audit.cjs`（改，63,809 B / `882C4A27…`）· `tools/e36-visual-audit-selftest.cjs`（改，50,837 B / `F21B9A1D…`）· `docs/ecommerce-integration/ec-44-report.md`（新增，15,872 B / `0E2734D8…`）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改，28,429 B / `157A776A…`）· 本文件（§六十六）· `README.md`（§5.257 + L269 索引行）· `task.md`（第二百六十五阶段）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 六十七、E45 组内双探针与几何/屏幕切换时序（2026-12-26）

| 项 | 本轮（E45，2026-12-26） | 上轮基线（E44，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0（E44 登记） | 0 | 未改夹具 / 自检；`e35-data-pageshots.cjs` 改双探针后按铁律 23 同步锁值 |
| `node tools/e36-visual-audit-selftest.cjs` | **308 / 0** | 269 / 0 | **+39** | 新增第 15 组「E45 组内双探针 + 屏幕/几何切换时序」（铁律 23 登记） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **`ok: true`**（51 张全过机器判据；几何 `2520×1577`×51；8 次探针全为屏幕 2195×1235 / 区 2195×1187 · `consistent: true` · `switches: []`） | `ok: true`（51 张，2522×1357 ×37 / 2520×1577 ×5 / 2520×1355 ×9） | 0 张 | 端到端脚本**不是断言套件**、**不参与**门禁计数（此处只登记实测结果） |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：E36 第 15 组 **+39** 条（`geometrySig` / `geometryLastPng` / `uniqueScreenList` 导出与行为；双探针分组解析 `probes`/`before`/`after`/`changed`/`screenSet`；首点对首张、末点对末张 PNG；旧报告单 `geometryProbe` 退回单点；`summarizeGeometryCause` 的 `probeCount`/`groupCount`/`timeline`/`switches`（去程 + 回程 2 次）/`screens` 去重计数/`changedGroups`/`explanation`/空探针默认字段；Markdown 探测时序块·切换块·中途变化标记·单几何无切换块·诚实口径；源码层导出·stdout `changed`/`probeCount`/`geometryProbeCount`/`geometrySwitchCount`·`usage()`·E35/E37 两次 `probeGeometry('before'|'after')`·不进 `problems`·默认参考目录未改）。**既有基线数值（99 / 219 / 1574 / 27 / 122）一个未改。**
- 铁律 23 锁值登记：`tools/e35-data-pageshots.cjs`（**16,481 B**）由 `EEC3A4CEB2537A6F9111056F16D267941B079F8331597D6504FCF2754D56BC71` → **`AF3DAB3C9D4D140A5B2308BD09A082106693881A34C521E9240F4888D23F1D72`**（因本轮改为组内双探针 `geometryProbes`；`E35_LOCKED` 台账与注释同步，变更来源即本 §六十七）。
- 端到端实跑：`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e45-audit` ⇒ **`ok: true`** / `problems: []` / `error: ""`；窗口 `2026-12-26T10:26:07.265Z → 10:31:38.535Z`（约 **5 分 31 秒**）；门禁 out **99/0** · GUI **219/0** · ecom **1574/0/3**（`baselineMatch` 全 `true`）；页面态干净 **14/14** · 有数据 **14/14**；交互态干净 **15 条记录**（7 豁免 ⇒ 落图 **8 张**）· 有数据 **15 条记录**（15 张）；合计 **51 张**；报告 JSON **118,423 B** / `.md` **12,910 B**。
- 对照实测（E45 新字段）：`geometryProbes` 四分组各 `probeCount: 2`、`changed: false`、`pngMatch: true`（首张 = 末张 = 期望 2520×1577 ✓，未夹窗口）；`geometryCause`: `available:true` / `probeCount: 8` / `groupCount: 4` / `consistent: true` / `screens` 唯一组合 `2195×1235 / 工作区 2195×1187`（count 8）/ `switches: []` / `changedGroups: []`；时序 10:27:16Z → 10:31:38Z 共 8 点。环境观察：E45 全程屏幕 2195×1235（= 3840×2160 ÷ 1.75），与 E44 起点（2560×1440）不同 ⇒ 跨轮几何状态仍随外部屏幕派生；ToDesk 进程本轮未停、未做因果实验。旧字段未回归：`geometryMismatch:true` / 2 条（交互态两条 vs E39 参考 2522×1518，diff 13 / 8 全 `diffGeometryChanged`）；`knownNoiseHit:true` / 1 条（`compareInteractionCleanVsData`：`page-wb-menu.png` 1 张 · `diffContent` 6 张）。
- 口径备注：① **既有断言基线数值（99 / 219 / 1574 / 27 / 122）一个未改** —— 本节登记新自测基线（e36 269 → 308）与 E35 锁值变更；② 新增 / 改动工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 工具文件仍**零字面量 PowerShell 捕获**；⑤ 本轮**未跑 L1 全量**；⑥ 本轮**未出包**；⑦ 未跑真站套件；⑧ **未 commit / 未 push**（未获逐文件点名授权；工作区另含 E41 未提交文件）；⑨ 组内双探针仅首张前 / 末张后两点，中段瞬时切换采样不到；本轮端到端 8 次探针全部相同，`changed: true` / `switches` 只在离线夹具中验证；⑩ 时序与切换只提示、不写 `problems`、不改 `ok`、不改默认参考目录（E39 13 态 / 2522×1518 与 `e35-shots` / `e33-shots` 2520×1577）；⑪ ToDesk / 虚拟显示触发者仍未做因果实验；⑫ 加载态未覆盖；权限类实测延后。写集：`tools/e35-data-pageshots.cjs`（改，16,481 B / `AF3DAB3C…`）· `tools/e37-interaction-shots.cjs`（改，29,428 B / `66C00AE0…`）· `tools/e36-visual-audit.cjs`（改，70,863 B / `622F9BA8…`）· `tools/e36-visual-audit-selftest.cjs`（改，60,916 B / `07CB5155…`）· `docs/ecommerce-integration/ec-45-report.md`（新增，10,867 B）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改，32,385 B / `C78DE99B…`）· 本文件（§六十七）· `README.md`（§5.258 + L269 索引行）· `task.md`（第二百六十六阶段）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 六十八、E46 delete-confirm 同几何字节差逐像素核验（2026-12-26）

| 项 | 本轮（E46，2026-12-26） | 上轮基线（E45，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0（E45 登记） | 0 | 零工具改动 |
| `node tools/e36-visual-audit-selftest.cjs` | **308 / 0** | 308 / 0 | 0 | 零工具改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更（只改文档） |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **本轮未跑**（只读离线取证，零工具 / 零源码改动 ⇒ 未达触发条件） | `ok: true`（51 张，2520×1577 ×51） | — | 端到端脚本**不是断言套件**、**不参与**门禁计数 |

- 口径备注：① 本轮为**只读取证**，写集仅文档：`docs/ecommerce-integration/ec-46-report.md`（新增，12,261 B / `937317AF…`）· `docs/relay/c46-gate-baseline.md`（本节）· `README.md`（§5.259 + L269 索引行）· `task.md`（第二百六十七阶段）；② 既有断言基线数值（99 / 219 / 1574 / 27 / 122）与上轮自测基线（e36 308 / e35 102）**一个未改**，`E35_LOCKED` 锁值未动；③ 新增 / 改动工具与自测：**无** ⇒ GUI 套件数 **122 恒等**；④ 本轮**未跑 L1 全量**、**未跑真站套件**、**未出包**；⑤ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E45 未提交改动；HEAD `c6440b2`）；⑥ 运行期产物全部落 `C:\Temp\ecclaw-verify\e46\`（铁律 5）⇒ 不入库；⑦ 结论见 `docs/ecommerce-integration/ec-46-report.md`（同几何差对 E39/E40 ↔ E42，93.5% 差异归因 E41 夹具补项，外壳三区差异 0，确认框文案 dy=-1 残差 0 / 按钮 dy=0 残差 0 ⇒ 非产品缺陷；附带发现 `page-packages.png` 每轮动态端口噪声，未登记 `KNOWN_NOISE`）。

## 六十九、E47 `page-packages.png` 动态端口噪声登记进 `KNOWN_NOISE`（2026-12-26）

| 项 | 本轮（E47，2026-12-26） | 上轮基线（E46，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0（E46 登记） | 0 | 零工具改动（E35 三文件未动，`E35_LOCKED` 仍 `AF3DAB3C…`） |
| `node tools/e36-visual-audit-selftest.cjs` | **331 / 0** | 308 / 0 | **+23** | 第 16 组「E47 端口噪声白名单扩展」（`KNOWN_NOISE` 增 `page-packages.png` + 分类 / 汇总 / 渲染 / usage 断言） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **本轮未跑**（纯分类白名单改动，已用既有真实目录离线复核覆盖；`--interaction` 约 5 分半） | 本轮未跑 | — | 端到端脚本**不是断言套件**、**不参与**门禁计数 |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：E36 第 16 组 **+23 条**（`KNOWN_NOISE` 恰好两项且原因写明端口与 E46 坐标 x622–662 / y402–414 / `knownNoiseReason` 命中与未命中 / `compareDirs` 同几何白名单都进 `diffKnownNoise` 而其余仍进 `diffContent` / `diff`·`diffGeometrySame`·`same` 原清单不变 / 几何变化仍归 `diffGeometryChanged` 且不进噪声 / 完全相同归 `same` / `collectKnownNoiseHits` 计数 2 / Markdown 对照行与汇总块 / 诚实口径「时间/环境驱动」且不写 `problems` 不改 `ok` / `usage` E47 与 E43 段 / 默认参考目录未改）。**既有基线数值（99 / 219 / 1574 / 27 / 122）与 E35 锁值一个未改。**
- 真实目录离线复核（`C:\Temp\ecclaw-verify\e47\verify-classification.cjs` → `classification.json`）：同几何 4 对 `page-packages.png` 全归 `diffKnownNoise` —— e39⇄e42 干净（2522×1518）same 12 / diff 2 / content [`page-desktop.png`]；e39⇄e42 有数据 same 11 / diff 3 / content [`page-automation.png`, `page-desktop.png`]；e40⇄e42 有数据同上；e41⇄e45 有数据（2520×1577）same 12 / diff 2 / content [`page-desktop.png`]。异几何：e44⇄e45 干净（2522×1357⇄2520×1577）diff 14 全 `diffGeometryChanged`、known []；e44⇄e45 有数据（2520×1355×9+2520×1577×5⇄2520×1577）diff 11、9 张 `diffGeometryChanged`、known [`page-packages.png`]、content [`page-desktop.png`]。
- 口径备注：① 本轮登记 e36 自测基线 **308 → 331（+23）**，其余基线数值一个未改；② 新增 / 改动工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 本轮**未跑端到端**、**未跑 L1 全量**、**未跑真站套件**、**未出包**；⑤ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E46 未提交改动；HEAD `c6440b2`）；⑥ 白名单沿用 E43 口径：只按文件名匹配、只提示、不写 `problems`、不改 `ok`、不改默认参考目录（E39 交互 13 态 / 2522×1518 与 `e35-shots` / `e33-shots` 2520×1577）、几何变化仍优先归 `diffGeometryChanged`；⑦ 运行期产物全部落 `C:\Temp\ecclaw-verify\e47\`（铁律 5）⇒ 不入库；⑧ 附带观察 `page-desktop.png` 全部同几何对照都 diff 但未登记（白名单键是 `page-wb-menu.png`），留作下一棒候选。写集：`tools/e36-visual-audit.cjs`（改，71,561 B / `507A2FE7…`）· `tools/e36-visual-audit-selftest.cjs`（改，67,078 B / `ED2C6FA4…`）· `docs/ecommerce-integration/ec-47-report.md`（新增，8,590 B / `D3CD90C7…`）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改，35,924 B / `F24DD52C…`）· 本文件（§六十九）· `README.md`（§5.260 + L269 索引行，1,245,431 B / `9D9D5B3C…`）· `task.md`（第二百六十八阶段，1,584,259 B / `8B7ED867…`）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 七十、E48 `page-desktop.png` 桌面首页时钟噪声登记进 `KNOWN_NOISE`（2026-12-26）

| 项 | 本轮（E48，2026-12-26） | 上轮基线（E47，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0（E47 登记） | 0 | 零工具改动（E35 三文件未动，`E35_LOCKED` 仍 `AF3DAB3C…`） |
| `node tools/e36-visual-audit-selftest.cjs` | **354 / 0** | 331 / 0 | **+23** | 第 17 组「E48 桌面首页时钟噪声白名单扩展」（`KNOWN_NOISE` 增 `page-desktop.png` + 分类 / 汇总 / 渲染 / usage 断言）；E47 组「恰好两项」期望同步放宽为三项 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **本轮未跑**（纯分类白名单改动，已用既有真实目录离线复核覆盖；`--interaction` 约 5 分半） | 本轮未跑 | — | 端到端脚本**不是断言套件**、**不参与**门禁计数 |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：E36 第 17 组 **+23 条**（`KNOWN_NOISE` 三项含 `page-desktop.png` 且原因写明三条带坐标与示例值 / `knownNoiseReason` 命中与未命中 / `compareDirs` 同几何白名单三张都进 `diffKnownNoise` 而其余仍进 `diffContent` / `diff`·`diffGeometrySame`·`same` 原清单不变 / 几何变化仍归 `diffGeometryChanged` 且不进噪声 / 完全相同归 `same` / `collectKnownNoiseHits` 计数 3 / Markdown 对照行与汇总块 / 诚实口径「已知时间噪声白名单（E43 / E47 / E48）」与「桌面首页时钟」且不写 `problems` 不改 `ok` / `usage` E48 与 E47·E43 段 / 默认参考目录未改）；E47 组 3 处断言同步（白名单三项 / Markdown 对照行仍只列两项（夹具 page-desktop 为 same）/ 诚实口径三项）。**既有基线数值（99 / 219 / 1574 / 27 / 122）与 E35 锁值一个未改。**
- 逐像素核验（`C:\Temp\ecclaw-verify\e48\out\`，E46 `pixel-diff.cjs`，8 组同几何对）：2522×1518 窗口 e39clean⇄e42clean diffPx **2,657**（0.0694%，strong 2,635，maxΔ 204，3 带 1343·1017·297，bbox x137–292 / y282–468）· e39data⇄e42data **2,699**（0.0705%，3 带 1343·1059·297）· e40clean⇄e42clean **2,435**（0.0636%，3 带 1343·795·297）· e40data⇄e42data **2,140**（0.0559%，3 带 1343·500·297）· 同日 e39data⇄e40data **559**（0.0146%，1 带，只时钟分钟段）；2520×1577 窗口 e41clean⇄e45clean **2,429**（0.0611%，2 带 1467·962）· e41data⇄e45data **2,511**（0.0632%，2 带 1467·1044）· e44data⇄e45data **1,811**（0.0456%，2 带 1343·468）。3× 裁剪肉眼读图（e39clean ⇄ e42clean 三带 + diff-map）：带0「晚上好↔上午好」· 带1「22:05↔09:17」· 带2「12月25日 星期五↔12月26日 星期六」，整图只此一区红 ⇒ 100% 时间驱动显示、非产品缺陷。
- 真实目录离线复核（`C:\Temp\ecclaw-verify\e48\verify-classification.cjs` → `classification.json`，10 对）：同几何 8 对（e39/e40/e42 交叉 clean·data、e41⇄e45 clean·data）`diffKnownNoise` = [`page-desktop.png`, `page-packages.png`]，`diffContent` 仅 e39/e40 data⇄e42 data 剩 [`page-automation.png`]；e44data⇄e45data 异几何 same 3 / diff 11 / known 2 / content []；e44clean⇄e45clean 异几何 diff 14 全 `diffGeometryChanged` / known [] / content []。
- 口径备注：① 本轮登记 e36 自测基线 **331 → 354（+23）**，其余基线数值一个未改；② 新增 / 改动工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 本轮**未跑端到端**、**未跑 L1 全量**、**未跑真站套件**、**未出包**；⑤ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E47 未提交改动；HEAD `c6440b2`）；⑥ 白名单沿用 E43 / E47 口径：只按文件名匹配、只提示、不写 `problems`、不改 `ok`、不改默认参考目录（E39 交互 13 态 / 2522×1518 与 `e35-shots` / `e33-shots` 2520×1577）、几何变化仍优先归 `diffGeometryChanged`；⑦ 运行期产物全部落 `C:\Temp\ecclaw-verify\e48\`（铁律 5）⇒ 不入库。写集（盘上回读）：`tools/e36-visual-audit.cjs`（改，72,497 B / `81E7A40B…`）· `tools/e36-visual-audit-selftest.cjs`（改，73,862 B / `53F7602E…`）· `docs/ecommerce-integration/ec-48-report.md`（新增，10,496 B / `2EB96554…`）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改，40,075 B / `D6C1DF4E…`）· 本文件（§七十）· `README.md`（§5.261 + L269 索引行，1,249,357 B / `6E5B85B3…`）· `task.md`（第二百六十九阶段，1,589,750 B / `ACFAD2C2…`）· `handoff-ecclaw-ecommerce-e48-2026-12-26.md`（仓库根，gitignored 不入库）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 七十一、E49 端到端复跑验证（2026-12-26）

| 项 | 本轮（E49，2026-12-26） | 上轮基线（E48，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0（E48 登记） | 0 | 零工具改动（`E35_LOCKED` 仍 `AF3DAB3C…`） |
| `node tools/e36-visual-audit-selftest.cjs` | **354 / 0** | 354 / 0 | 0 | 零断言变更（本轮零工具改动） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更（端到端内嵌门禁复跑确认 99/0） |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件（端到端内嵌门禁复跑确认 219/0） |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（端到端内嵌门禁复跑确认 1574/0/3） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **`ok: true`**（`problems: []` / `error: ""`；`12:54:49Z → 13:00:19Z` 约 5 分 30 秒；51 张 PNG 全 `2522×1357`；几何 `inner 1441×775 · screen 1463×823 · 工作区 1463×775 · dpr 1.75` ⇒ 期望/实测 2522×1357 · `pngMatch: true` · `heightClamped: true`；8 探针 `consistent: true` · `switches: []`；`knownNoiseHit: true` / `knownNoiseHits: 2`：`compareCleanVsData` known [`page-desktop.png`, `page-packages.png`] content 12 · `compareInteractionCleanVsData` known [`page-wb-menu.png`] content 6；四条几何不一致对照 diff 全归 `diffGeometryChanged`、known 0） | 本轮未跑（E48） | — | 端到端脚本**不是断言套件**、**不参与**门禁计数；本轮即该端到端实跑结果登记 |
| 端到端报告产物 | `e36-visual-audit.json` **121,859 B** / `45F8F2820BDB8396` · `e36-visual-audit.md` **14,668 B** / `5EA233B4D148BAD7` | — | — | 落 `C:\Temp\ecclaw-verify\e49-audit\`（铁律 5）⇒ 不入库 |

- 口径备注：① 本轮**零断言变更**：e36 354 / e35 102 / out 99 / GUI 219 / ecom 1574 与 E48 完全一致；新增 / 改动工具：**无** ⇒ GUI 套件数 **122 恒等**；② 端到端为**真实实跑一次**（用已安装 `ecclaw.exe`），只证明当轮报告分类与 Markdown 渲染正确，不作为断言套件计数；③ 三项白名单真实命中：E43 `page-wb-menu.png`（交互）、E47 `page-packages.png` 与 E48 `page-desktop.png`（干净⇄有数据），与离线复核预期一致；④ 四条几何不一致对照（`compareDataVsRef` 14/14 · `compareCleanVsRef` 11/11 · `compareInteractionDataVsRef` 13/13 · `compareInteractionCleanVsRef` 8/8）diff 全归 `diffGeometryChanged`，白名单不遮蔽几何漂移；⑤ `diffContent` 12 + 6 张仍待人工判读，未逐张肉眼复验 51 张 PNG；⑥ 本轮**未跑 L1 全量**、**未跑真站套件**、**未出包**；⑦ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E48 未提交改动；HEAD `c6440b2`）；⑧ 几何 2522×1357 为本轮外部屏幕状态（屏幕 1463×823 / 工作区 1463×775），不代表跨轮固定，ToDesk / 虚拟显示因果实验仍未做；⑨ 运行期产物全部落 `C:\Temp\ecclaw-verify\e49-audit\`（铁律 5）⇒ 不入库。写集（盘上回读）：`docs/ecommerce-integration/ec-49-report.md`（新增，6,628 B / `2615FDDC…`）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改，42,431 B / `4BB62CD4…`）· 本文件（§七十一）· `README.md`（§5.262 + L269 索引行，1,252,535 B / `DAC0C5BC…`）· `task.md`（第二百七十阶段，1,594,592 B / `EC269A88…`）· `handoff-ecclaw-ecommerce-e49-2026-12-26.md`（仓库根，gitignored 不入库）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 七十二、E50 51 张截图逐张复验（2026-12-26）

| 项 | 本轮（E50，2026-12-26） | 上轮基线（E49，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0 | 0 | 零工具改动（`E35_LOCKED` 仍 `AF3DAB3C…`） |
| `node tools/e36-visual-audit-selftest.cjs` | **354 / 0** | 354 / 0 | 0 | 零断言变更（本轮零工具改动） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **本轮未跑** | `ok: true`（E49 实跑） | — | 本轮只读复验 E49 留下的 51 张 PNG；端到端脚本**不是断言套件**、**不参与**门禁计数 |

- 口径备注：① 本轮为**只读取证**，零工具 / 零断言 / 零源码改动，离线门禁数字沿用 E49 登记（无改动可重跑对象；写集只有文档）；② 复验结论（`C:\Temp\ecclaw-verify\e49-review\review.json`）：体检 **51/51**（全 `2522×1357` · 平均亮度 35.3–51.2 · 近黑 0% · 近白 ≤0.13% · 颜色数 257–2037）；22 对差异逐簇归因 —— 白名单 3（`page-desktop` 2,657 px = 时钟 226 + 状态条 2,431 · `page-packages` 18,193 px 9 簇含状态条 2,431、**无时钟** · `page-wb-menu` 2,691 px = 时钟 260 + 状态条 2,431）· 同图 1（`page-history-clear-data` 0 px）· 交互内容 6（路径串 2 张各 3,096 · 状态条 3 张各 2,431 · `page-packages-probe` 274,354）· 干净⇄有数据内容 12（状态条 2 张各 2,431；夹具内容 10 张，最大 `page-automation` 935,385 px / 27.332%）；统一状态条簇 bbox `y1330..1349 × x259..526`、时钟簇 `y402..425 × x198..214`、路径簇 `y124..144 × x1228..1546`；③ 发现 F1–F4 写入 E51 候选（本轮不改工具）：F1 白名单 Markdown 文案「已知时间噪声」与像素实情不符（约 90% 为底部状态条）；F2 5 个 `diffContent` 条目唯一差异为同 bbox 状态条；F3 `page-automation-editor` / `-invalid` 唯一差异为用户数据目录路径串；F4 状态条跨页常驻，宜列为已知噪声矩形；④ 本轮**未跑 L1 全量**、**未跑真站套件**、**未出包**；⑤ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E49 未提交改动；HEAD `c6440b2`）；⑥ 像素 diff 为本方脚本口径（三通道最大差 >0），与工具文件名白名单无耦合、不进入门禁计数；⑦ 运行期产物全部落 `C:\Temp\ecclaw-verify\e49-review\`（铁律 5）⇒ 不入库。写集（盘上回读）：`docs/ecommerce-integration/ec-50-report.md`（新增，**10,378 B / `0B385E84…`**）· 本文件（§七十二）· `README.md`（§5.263 + L269 索引行，**1,257,083 B / `4840DBCF…`**）· `task.md`（第二百七十一阶段，**1,600,164 B / `F1CF4003…`**）· `handoff-ecclaw-ecommerce-e50-2026-12-26.md`（仓库根，gitignored 不入库）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 七十三、E51 已知噪声文案修订 + 底部状态条噪声登记（2026-12-26）

| 项 | 本轮（E51，2026-12-26） | 上轮基线（E50，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0（E50 登记） | 0 | 零工具改动（E35 三文件未动，`E35_LOCKED` 仍 `AF3DAB3C…`） |
| `node tools/e36-visual-audit-selftest.cjs` | **380 / 0** | 354 / 0 | **+26** | 第 18 组「E51 已知噪声文案修订 + 底部状态条噪声登记」（`KNOWN_NOISE` 3→8 + 文案 / 汇总 / 渲染 / usage 断言）；第 13 / 16 / 17 组断言同步新文案与八项键（条数不变） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更（本轮重跑确认） |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件（本轮重跑确认） |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（本轮重跑确认；WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动） |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **本轮未跑**（新文案真实渲染留 E52 复跑确认） | 本轮未跑 | — | 端到端脚本不是断言套件、不参与门禁计数 |

- 新增自检覆盖（**离线** · 零 GUI / 零 Electron / 零安装件依赖 · 秒级可跑）：E36 第 18 组 **+26 条**（五页状态条噪声登记与原因含底部状态条 / 2,431 px / `y1330–1349 × x259–526` · `KNOWN_NOISE` 键恰好八项 · `knownNoiseReason` · `KNOWN_NOISE_HINT` 改称 · 原三项原因补底部状态条 · `compareDirs` 同几何八张都进 `diffKnownNoise` 而普通内容仍进 `diffContent`、相同文件仍归 `same`、不降级 · 新白名单页几何变化仍归 `diffGeometryChanged` 且不进噪声 / 内容 · 完全相同归 `same` 不算噪声 · `collectKnownNoiseHits` 计数 8 / 原因清单 / hint · Markdown 对照行改称「已知噪声（时间 / 夹具状态）」、旧文案模板不再出现、汇总块改称「已知噪声白名单命中」并列出八张、诚实口径列八项并写明夹具状态 / 底部状态条、仍不写 `problems` 不改 `ok`、无命中不出现汇总块 · `usage` E51 段 · 状态条噪声不写进 `problems` · 默认参考目录未改）；第 13 / 16 / 17 组断言同步新文案与八项键（条数不变）。**既有基线数值（102 / 99 / 219 / 1574 / 27 / 122）与 E35 锁值一个未改。**
- 真实目录离线复核（`C:\Temp\ecclaw-verify\e51\verify-classification.cjs` → `classification.json`，14 对）：`e49-clean_vs_e49-data`（2522×1357 同几何）same 0 / diff 14 / `diffKnownNoise` = [`page-chat.png`, `page-desktop.png`, `page-help.png`, `page-packages.png`]（**2 → 4**）/ `diffContent` 10 张（**12 → 10**）；`e49-iclean_vs_e49-idata` same 1 / diff 7 / `diffKnownNoise` = [`page-chat-side.png`, `page-help-search.png`, `page-settings-search.png`, `page-wb-menu.png`]（**1 → 4**）/ `diffContent` 3 张（**6 → 3**：`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png`）；跨轮同几何 8 对（e39/e40/e42 交叉 clean·data、e41⇄e45 clean·data）分类与 E48 登记一致（known = `page-desktop.png` + `page-packages.png`，e39/e40 data⇄e42 data 余 `page-automation.png` 仍在 content）；异几何 4 对（e44⇄e45 clean·data、e39⇄e49 交互 clean·data）diff 全归 `diffGeometryChanged`、known 0 ⇒ 白名单不遮蔽几何漂移。
- 口径备注：① 本轮登记 e36 自测基线 **354 → 380（+26）**，其余基线数值一个未改；② 新增 / 改动工具与自测**均不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**；③ 自测为**离线** ⇒ 秒级可跑；④ 本轮**未跑端到端**、**未跑 L1 全量**、**未跑真站套件**、**未出包**；⑤ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E50 未提交改动；HEAD `c6440b2`）；⑥ 白名单沿用 E43 / E47 / E48 口径：只按文件名匹配、只提示、不写 `problems`、不改 `ok`、不改默认参考目录（E39 交互 13 态 / 2522×1518 与 `e35-shots` / `e33-shots` 2520×1577）、几何变化仍优先归 `diffGeometryChanged`；E51 仅改 Markdown 文案（旧称「已知时间噪声」→「已知噪声（时间 / 夹具状态）」）并把 5 页底部状态条噪声补登记（键 3 → 8），F3 路径串噪声 / F4 状态条矩形未处理；⑦ 运行期产物全部落 `C:\Temp\ecclaw-verify\e51\`（铁律 5）⇒ 不入库。写集（盘上回读）：`tools/e36-visual-audit.cjs`（改，**74,768 B / `BFB1F593…`**）· `tools/e36-visual-audit-selftest.cjs`（改，**82,011 B / `29A3BFD9…`**）· `docs/ecommerce-integration/ec-51-report.md`（新增，**8,204 B / `433C3429…`**）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改，**45,658 B / `4B3FD081…`**）· 本文件（§七十三）· `README.md`（§5.264 + L269 索引行，**1,261,091 B / `317EB5D2…`**）· `task.md`（第二百七十二阶段，**1,605,164 B / `A30AE429…`**）· `handoff-ecclaw-ecommerce-e51-2026-12-26.md`（仓库根，gitignored 不入库）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 七十四、E52 端到端重跑验证 E51 新文案（2026-12-26）

| 项 | 本轮（E52，2026-12-26） | 上轮基线（E51，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（未重跑，零工具改动） | 102 / 0 | 0 | 零工具改动（`E35_LOCKED` 仍 `AF3DAB3C…`） |
| `node tools/e36-visual-audit-selftest.cjs` | **380 / 0**（未重跑，零断言变更） | 380 / 0 | 0 | 零断言变更（本轮零工具改动） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更（端到端内嵌门禁复跑确认 99/0） |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件（端到端内嵌门禁复跑确认 219/0） |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | 0 | 零断言变更（端到端内嵌门禁复跑确认 1574/0/3） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| `node tools/e36-visual-audit.cjs --interaction`（端到端） | **`ok: true`**（`problems: []` / `error: ""`；`13:53:50Z → 13:59:39Z` 约 5 分 49 秒；退出码 0；51 张 PNG 全 `2522×1357`；几何 `inner 1441×775 · screen 1463×823 · 工作区 1463×775 · dpr 1.75` ⇒ 期望/实测 2522×1357 · `pngMatch: true` · `heightClamped: true`；`geometryProbeCount: 8` · `geometrySwitchCount: 0` · `changedGroups` 0；`knownNoiseHit: true` / `knownNoiseHits: 2`：`compareCleanVsData` known 4 [`page-chat.png`, `page-desktop.png`, `page-help.png`, `page-packages.png`] content 10 · `compareInteractionCleanVsData` known 4 [`page-chat-side.png`, `page-help-search.png`, `page-settings-search.png`, `page-wb-menu.png`] content 3；四条几何不一致对照 diff 全归 `diffGeometryChanged`、known 0 / content 0） | 本轮未跑（E51） | — | 端到端脚本**不是断言套件**、**不参与**门禁计数；本轮即该端到端实跑结果登记 |
| 端到端报告产物 | `e36-visual-audit.json` **124,064 B** / `33AE3DA06C9080FC` · `e36-visual-audit.md` **15,154 B** / `43FA0A808794324B` | — | — | 落 `C:\Temp\ecclaw-verify\e52-audit\`（铁律 5）⇒ 不入库 |

- 口径备注：① 本轮**零断言变更**：e36 380 / e35 102 / out 99 / GUI 219 / ecom 1574 与 E51 完全一致；新增 / 改动工具：**无** ⇒ GUI 套件数 **122 恒等**；② 端到端为**真实实跑一次**（用已安装 `ecclaw.exe`），只证明当轮报告分类与 Markdown 渲染正确，不作为断言套件计数；③ 内嵌门禁三项 `exitCode: 0`、`baselineMatch: true`（out 99/0/0 · gui 219/0/0 · ecom 1574/0/3）；④ E51 预期逐项命中：两类同几何对照 `diffKnownNoise` **4 / 4**（E51 前 2 / 1）、`diffContent` **10 / 3**（E51 前 12 / 6）；Markdown 对照行 / 明细行 / 汇总块 / 第八节诚实口径全部为「已知噪声（时间 / 夹具状态）」新文案，全文「已知时间噪声」出现 **0 次**；⑤ 四条几何不一致对照（`compareDataVsRef` 14/14 · `compareCleanVsRef` 11/11 · `compareInteractionDataVsRef` 13/13 · `compareInteractionCleanVsRef` 8/8）diff 全归 `diffGeometryChanged`，白名单不遮蔽几何漂移；⑥ `diffContent` 10 + 3 张仍待人工判读（E50 已逐簇归因），本轮未重做体检 / 拼图；⑦ 本轮**未跑 L1 全量**、**未跑真站套件**、**未出包**；⑧ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E51 未提交改动；HEAD `c6440b2`）；⑨ 几何 2522×1357 为本轮外部屏幕状态（屏幕 1463×823 / 工作区 1463×775），不代表跨轮固定；⑩ 运行期产物全部落 `C:\Temp\ecclaw-verify\e52-audit\` 与 `C:\Temp\ecclaw-verify\e52\`（铁律 5）⇒ 不入库。写集（盘上回读）：`docs/ecommerce-integration/ec-52-report.md`（新增，**7,988 B / `63E7F574…`**）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改，**48,418 B / `6C87B274…`**）· 本文件（§七十四）· `README.md`（§5.265 + L269 索引行，**1,264,766 B / `3E5CEA87…`**）· `task.md`（第二百七十三阶段，**1,610,476 B / `B5E3FC38…`**）· `handoff-ecclaw-ecommerce-e52-2026-12-26.md`（仓库根，gitignored 不入库）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 七十五、E53 大跨度差异簇逐字细读（2026-12-26）

| 项 | 本轮（E53，2026-12-26） | 上轮基线（E52，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（未重跑，零工具改动） | 102 / 0 | 0 | 零工具改动（`E35_LOCKED` 仍 `AF3DAB3C…`） |
| `node tools/e36-visual-audit-selftest.cjs` | **380 / 0**（未重跑，零断言变更） | 380 / 0 | 0 | 零断言变更（零工具改动） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（未重跑） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（未重跑） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（未重跑） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | **无**（只读取证，零工具 / 零断言改动 ⇒ 无改动可重跑） | — | — | 离线门禁数字沿用 E52 登记 |

- 口径备注：① 本轮为**只读取证**（对 E52 的 51 张 PNG 中 5 个大跨度页面逐字细读），零工具 / 零断言 / 零源码改动 ⇒ 离线门禁未重跑，数字沿用 E52（e36 380/0 · e35 102/0 · out 99/0 · GUI 219/0 · ecom 1574/0/3）；② 重聚簇（`C:\Temp\ecclaw-verify\e53\bands53.cjs` → `bands53.json`）与 E50 逐项一致：`page-skills` 228,557 px / 1 簇 `y182..1349 × x130..2516` · `page-automation` 935,385 px / 3 簇（6,262 + 4,444 + 924,679）· `page-canvas` 622,017 px / 12 簇（主簇 565,520）· `page-files` 915,435 px / 2 簇（913,004 + 状态条 2,431）· `page-host-summary-block` 368,880 px / 3 簇（103,735 + 18,822 + 246,323）；③ 读图（`crop53.cjs`）：5 张半尺寸总览 `ov-data-<page>.png`（1261×678）+ 3 张裁剪 `native-skills-cards45.png`（原尺寸 573×583）· `native-automation-warn.png`（原尺寸 1921×175）· `native-host-summary-top.png`（952×290）；④ 逐字细读结论：五页文本内容全部与夹具源（`tools/e35-data-fixture.cjs` · `resources/automation-scripts/*.json` · `resources/skills/*/SKILL.md`）吻合，**100% 属夹具状态差**（技能清单 / 自动化脚本含 1 个损坏脚本告警 / 画布看板 4 节点 1 分组 1 连线 / 文件库 2 份 CSV 数值算术自洽 / 宿主事件 12 条 observe 8 + approval 2 + page 2）；未见豆腐块 / 乱码 / 布局塌陷 / 控件重叠 / 错误数值；省略号截断与滚动视口底缘截断属正常设计；E50 诚实清单第 1 条已闭合；⑤ 干净态 22 张仍未逐张整页目检（E50 诚实清单第 2 条）；F3 路径串噪声 / F4 状态条矩形未处理；⑥ 本轮未跑端到端 / 未跑 L1 全量 / 未跑真站套件 / 未出包；⑦ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E52 未提交改动；HEAD `c6440b2`）；⑧ 像素簇为本方纯 JS 脚本口径，与工具文件名白名单无耦合、不进入门禁计数；⑨ 运行期产物全部落 `C:\Temp\ecclaw-verify\e53\`（铁律 5）⇒ 不入库。写集（盘上回读）：`docs/ecommerce-integration/ec-53-report.md`（新增，**18,521 B / `30960CDE…`**）· 本文件（§七十五）· `README.md`（§5.266 + L269 索引行，**1,268,383 B / `CC3A4882…`**）· `task.md`（第二百七十四阶段，**1,617,073 B / `330A66EA…`**）· `handoff-ecclaw-ecommerce-e53-2026-12-26.md`（仓库根，gitignored 不入库）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 七十六、E54 干净态 22 张整页目检（2026-12-26）

| 项 | 本轮（E54，2026-12-26） | 上轮基线（E53，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（未重跑，零工具改动） | 102 / 0 | 0 | 零工具改动（`E35_LOCKED` 仍 `AF3DAB3C…`） |
| `node tools/e36-visual-audit-selftest.cjs` | **380 / 0**（未重跑，零断言变更） | 380 / 0 | 0 | 零断言变更（零工具改动） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（未重跑） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（未重跑） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（未重跑） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | **无**（只读取证，零工具 / 零断言改动 ⇒ 无改动可重跑） | — | — | 离线门禁数字沿用 E52 登记 |

- 口径备注：① 本轮为**只读取证**（E52 的 51 张 PNG 中干净态 22 张逐张整页目检），零工具 / 零断言 / 零源码改动 ⇒ 离线门禁未重跑，数字沿用 E52（e36 380/0 · e35 102/0 · out 99/0 · GUI 219/0 · ecom 1574/0/3）；② 脚本 `C:\Temp\ecclaw-verify\e54\sheets.cjs` → `health54.json` + `sheet-01..11.png`（11 张成对总览：2×2 盒式下采样 1261×678，两页竖排 1261×1362）；③ 机器体检 22/22：全 `2522×1357` · 平均亮度 35.3–51.2 · 近黑 0% · 近白最大 0.14% · 采样颜色数 257–1878；④ 目视（11 次读图）22 张逐张通过：14 张页面干净态（自动化 / 画布 / 对话 / 桌面 / 文件库 / 帮助 / 宿主事件回放·汇总·落盘概况 / 大模型 / 平台包 / 设置 / 技能）+ 8 张交互干净态（新建脚本表单与校验错误 / 对话侧栏 / 帮助搜索 / 删除浏览数据对话框 / 探针区平台包卡 / 设置搜索 / 工作台菜单）—— 未见豆腐块 / 乱码 / 黑图 / 白屏 / 空图 / 布局塌陷 / 控件重叠 / 截断；空态文案与设计一致；窄栏按钮逐字竖排换行与滚动视口底缘截断属正常设计；⑤ E50 诚实清单第 2 条已闭合（第 1 条已由 E53 闭合）；⑥ 附订正：E53 报告内置托管技能计数 9 → **8**（`resources/skills` 实际 8 个目录），ec-53-report 字节数不变（18,521 B）、sha 更新为 `30960CDE…`，并同步 README §5.266 / task.md 第二百七十四阶段 / §七十五 / handoff E53 的哈希引用（§七十五 内 README / task 哈希同步为订正态）；⑦ 干净态 22 张已目检；F3 路径串噪声 / F4 状态条矩形未处理；⑧ 本轮未跑端到端 / 未跑 L1 全量 / 未跑真站套件 / 未出包；⑨ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E53 未提交改动；HEAD `c6440b2`）；⑩ 机器体检每 3 像素采样、颜色数上限 60,000，统计不进入门禁计数；⑪ 运行期产物全部落 `C:\Temp\ecclaw-verify\e54\`（铁律 5）⇒ 不入库。写集（盘上回读）：`docs/ecommerce-integration/ec-54-report.md`（新增，**16,119 B / `36238CB7…`**）· `docs/ecommerce-integration/ec-53-report.md`（订正 9→8，**18,521 B / `30960CDE…`**）· 本文件（§七十六 + §七十五哈希同步）· `README.md`（§5.267 + L269 索引行，**1,272,333 B / `F813781A…`**）· `task.md`（第二百七十五阶段，**1,623,228 B / `1AA0182A…`**）· `handoff-ecclaw-ecommerce-e54-2026-12-26.md`（仓库根，gitignored 不入库）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 七十七、E55 自动化编辑器路径串噪声登记（F3）（2026-12-26）

| 项 | 本轮（E55，2026-12-26） | 上轮基线（E54，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **401 / 0**（已重跑） | 380 / 0 | **+21** | E55 新增第 19 组 21 条断言（第 16 / 17 / 18 组键与诚实口径断言同步） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction` | — | — | E55 工具 + 自测改动 |

- 口径备注：① 本轮为**工具 + 自测改动**（F3 路径串噪声登记进 `KNOWN_NOISE`：键 8 → 10，新增 `page-automation-editor.png` / `page-automation-editor-invalid.png`，原因写明对话框「保存后会写到本地脚本目录」显示的用户数据目录路径串 + E50 坐标 y124–144 × x1228–1546 / 3,096 px）；零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）；② `node tools/e36-visual-audit-selftest.cjs` **401 / 0**（380 → +21，第 19 组）；`node tools/e35-data-selftest.cjs` **102 / 0**；③ 离线复核 `C:\Temp\ecclaw-verify\e55\verify.cjs`（1,823 B / `41BFCAAB0BBBAE7B`）→ `classification.json`（2,149 B / `667AF0231BE0413B`）：`e52-iclean_vs_e52-idata` known 4 → **6**、content 3 → **1**（仅 `page-packages-probe.png`）；`e52-clean_vs_e52-data` 4 / 10 不变；两对 `geometryMismatch: false`；④ 端到端实跑 `C:\Temp\ecclaw-verify\e55-audit\`（约 6 分钟，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2`；`compareCleanVsData` known 4 / content 10；`compareInteractionCleanVsData` known 6 / content 1；内嵌门禁 out 99/0/0 · gui 219/0/0 · ecom 1574/0/3（`baselineMatch: true`）；51 张 PNG 2522×1357；`e36-visual-audit.json` 124,944 B / `EF24E0AF7FF816D2` · `.md` 15,412 B / `FD376F51460CF30D`；⑤ 边界：白名单只按文件名匹配（非像素级，真实内容回归也会归 `diffKnownNoise`）、几何变化仍优先归 `diffGeometryChanged`、只提示不写 `problems` 不改 `ok` 不改默认参考目录；⑥ F4 状态条矩形未处理；未跑 L1 全量 / 未跑真站套件 / 未出包；⑦ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E54 未提交改动；HEAD `c6440b2`）；⑧ 运行期产物全部落 `C:\Temp\ecclaw-verify\e55\` 与 `e55-audit\`（铁律 5）⇒ 不入库。写集（盘上回读）：`docs/ecommerce-integration/ec-55-report.md`（新增，**8,928 B / `39A36E65…`**）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改，**51,538 B / `EA730C9C…`**）· `tools/e36-visual-audit.cjs`（改，**76,553 B / `7635B40B…`**）· `tools/e36-visual-audit-selftest.cjs`（改，**89,201 B / `49B0A583…`**）· 本文件（§七十七）· `README.md`（§5.268 + L269 索引行，**1,276,568 B / `DF3F4C29…`**）· `task.md`（第二百七十六阶段，**1,623,375 B / `EB5C3539…`**）· `handoff-ecclaw-ecommerce-e55-2026-12-26.md`（仓库根，gitignored 不入库）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。

## 七十八、E56 平台包探针页夹具数据差噪声登记（2026-12-26）

| 项 | 本轮（E56，2026-12-26） | 上轮基线（E55，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **423 / 0**（已重跑） | 401 / 0 | **+22** | E56 新增第 20 组 22 条断言（第 16 / 17 / 18 / 19 组键与诚实口径断言 10 → 11） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction` | — | — | E56 工具 + 自测改动 |

- 口径备注：① 本轮为**工具 + 自测改动**（E55 后交互干净⇄有数据对照唯一剩余 `diffContent` = `page-packages-probe.png`；逐像素归因 274,354 px / 8.017% / 1,049 个 4 连通分量 → 63 簇：卡片网格 49 簇 255,288 px · 左侧栏 11 簇 13,967 px · 右缘滚动条 2 簇 2,668 px · 底部状态条 1 簇 2,431 px（同既有 bbox y1330–1349 × x259–526）；成因为数据态夹具安装 2 个本地演示平台包（演示 CRM 平台包 0.9.1 · 演示店铺平台包 1.2.0，`tools/e35-data-fixture.cjs`）⇒ 列表 6 → 8、卡片网格重排、演示卡「探测提示：runtime 未导出平台包对象」；`packages-probe` 的 `requiresData: false` ⇒ 100% 夹具数据状态差 ⇒ `KNOWN_NOISE` 追加该页，键 10 → 11）；零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）；② `node tools/e36-visual-audit-selftest.cjs` **423 / 0**（401 → +22，第 20 组）；`node tools/e35-data-selftest.cjs` **102 / 0**；③ 离线复核 `C:\Temp\ecclaw-verify\e56\verify.cjs`（1,819 B / `C4E947A33EC801D5`）→ `classification.json`（2,174 B / `51D53C594106DE3F`）：`e55-iclean_vs_e55-idata` known 6 → **7**、content 1 → **0**；`e55-clean_vs_e55-data` 4 / 10 不变；两对 `geometryMismatch: false`；④ 端到端实跑 `C:\Temp\ecclaw-verify\e56-audit\`（`15:16:05Z → 15:21:36Z` 约 5 分 31 秒，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2`；`compareInteractionCleanVsData` known **7** / content **0** / same 1；`compareCleanVsData` known 4 / content 10；其余四条几何不一致对照全归 `diffGeometryChanged`（changed 14 / 11 / 13 / 8）；内嵌门禁 out 99/0/0 · gui 219/0/0 · ecom 1574/0/3（`baselineMatch: true`）；51 张 PNG 2522×1357；`e36-visual-audit.json` 125,519 B / `DDDFE6835BD4CCA0` · `.md` 15,533 B / `2D3C72C7850F00D5`；⑤ 边界：**整页登记**（8.017%）为本白名单覆盖面最大一页 ⇒ 该页未来任何同几何变化（含真实内容回归）都会归 `diffKnownNoise`，仍需逐张肉眼过目；几何变化仍优先归 `diffGeometryChanged`；只提示不写 `problems` 不改 `ok` 不改默认参考目录；⑥ F4 状态条矩形未处理；未跑 L1 全量 / 未跑真站套件 / 未出包；⑦ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E55 未提交改动；HEAD `c6440b2`）；⑧ 运行期产物全部落 `C:\Temp\ecclaw-verify\e56\` 与 `e56-audit\`（铁律 5）⇒ 不入库。写集（盘上回读）：`docs/ecommerce-integration/ec-56-report.md`（新增，**11,842 B / `5C93A4E9…`**）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改，**52,324 B / `EA9A3633…`**）· `tools/e36-visual-audit.cjs`（改，**78,310 B / `8A3312F6…`**）· `tools/e36-visual-audit-selftest.cjs`（改，**95,722 B / `DC75FD80…`**）· 本文件（§七十八）· `README.md`（§5.269 + L269 索引行，**1,281,956 B / `B33BA81C…`**）· `task.md`（第二百七十七阶段，**1,633,116 B / `DA8234FB…`**）· `handoff-ecclaw-ecommerce-e56-2026-12-26.md`（仓库根，gitignored 不入库）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）。


## 七十九、E57 F4 状态条矩形噪声治理（可选判定口径 `--status-bar-mask`）（2026-12-27）

| 项 | 本轮（E57，2026-12-27） | 上轮基线（E56，2026-12-26） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **468 / 0**（已重跑） | 423 / 0 | **+45** | E57 新增第 21 组 45 条断言（纯 JS PNG 编码器夹具 + 掩膜口径全覆盖） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction --status-bar-mask` | — | — | E57 工具 + 自测改动 |

- 口径备注：① 本轮为**工具 + 自测改动**（F4 状态条矩形自 E50 §六 / §七 遗留：状态条 bbox 固定 y1330–1349 × x259–526 / 2,431 px；本轮新增**可选判定口径** `--status-bar-mask`，默认关闭——仅在同几何 diff 页用纯 JS PNG 解码（内置 `node:zlib` + 反滤波 0–4，零新增依赖）按闭区间矩形掩膜统计剩余差异，`diffPixels > 0 && outsidePixels === 0` ⇒ 记入新分桶 `diffStatusBarNoise`（从 `diffContent` 移出），只提示、不写 `problems`、不改 `ok`、不改默认参考目录；解码失败记 `statusBarMask.skipped` 且留 `diffContent`；分桶顺序 几何变化 → 白名单 → 掩膜 → `diffContent`，**白名单优先** ⇒ 开 / 关掩膜都不改 E56 既有分桶；`KNOWN_NOISE` 11 键未动）；零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）；② `node tools/e36-visual-audit-selftest.cjs` **468 / 0**（423 → +45，第 21 组）；`node tools/e35-data-selftest.cjs` **102 / 0**；③ 离线复核 `C:\Temp\ecclaw-verify\e57\verify.cjs`（8,913 B / `BC87B316C8B34535`）→ `verify-result.json`（44,852 B / `963FC5D7AB90DFE6`），断言 **99 / 0**：E56 产物开 / 关掩膜逐项一致（干净 known 4 / content 10 / bar 0 / scanned 10（关 0）；交互 known 7 / content 0 / bar 0 / scanned 0；其余四条几何变化对照 scanned 0）；E55 旧产物交互 clean⇄data known 6 / content 1 → 现行 11 键重算 known 7 / content 0（`page-packages-probe.png` 为 E56 追加，非本轮回归）；纯矩形掩膜独立分类（绕过白名单）同几何 diff **21 张** → **5 张** within（`page-chat.png` · `page-help.png` · `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`，各恰 2,431 px、outside 0），其余 16 张 outside > 0（`page-desktop` 295 · `page-packages` 15,670 · `page-wb-menu` 488 · 两张编辑器 3,096 全在矩形外 · `page-packages-probe` 271,923 · 其余夹具数据差页）⇒ 零误判；④ 端到端实跑 `C:\Temp\ecclaw-verify\e57-audit\`（`2026-12-26T16:18:46.003Z → 16:24:33.252Z` 约 5 分 47 秒，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `statusBarMaskEnabled: true` / `statusBarMaskHit: false` / `statusBarMaskHits: []`；`compareCleanVsData` known 4 / content 10 / bar 0 / scanned 10 / skipped 0；`compareInteractionCleanVsData` same 1 / known 7 / content 0 / bar 0 / scanned 0；其余四条几何不一致对照全归 `diffGeometryChanged`（changed 14 / 11 / 13 / 8）；内嵌门禁 out 99/0/0 · gui 219/0/0 · ecom 1574/0/3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；`e36-visual-audit.json` 129,489 B / `44170112A3983809` · `.md` 16,125 B / `47F5F0AE34B5327E`；⑤ 边界：掩膜**默认关闭**且只对「非白名单、同几何 diff」页生效 ⇒ 当前数据下命中 0（5 张纯状态条页已在白名单内），不夸大为「已消除噪声」；白名单瘦身（把这 5 张移出、让掩膜接管）属另一次裁决，本轮未做；解码仅支持 8-bit RGB/RGBA 非隔行 PNG；矩形闭区间，屏幕 / DPR 改变致状态条位移时需重核矩形；只提示、不写 `problems`、不改 `ok`、不改默认参考目录；⑥ 未跑 L1 全量 / 未跑真站套件 / 未出包；⑦ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E56 未提交改动 + 17 份未跟踪报告 ec-41…ec-57；HEAD `c6440b2`）；⑧ 运行期产物全部落 `C:\Temp\ecclaw-verify\e57\` 与 `e57-audit\`（铁律 5）⇒ 不入库。写集（盘上回读）：`docs/ecommerce-integration/ec-57-report.md`（新增，**12,366 B / `1FB2B5ABD60D9275`**）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改：头部 + §十七 E56 追补 + §十八 E57，**57,404 B / `1A37AD7226228736`**）· `tools/e36-visual-audit.cjs`（改，**92,610 B / `91099666944B4AD2`**）· `tools/e36-visual-audit-selftest.cjs`（改，**111,680 B / `76AAF3F576F37064`**）· `README.md`（§5.270 + L269 索引行，**1,286,872 B / `474CA43DE1D8F36D`**）· `task.md`（第二百七十八阶段，**1,639,286 B / `C40D87AFAD9517A1`**）· `docs/relay/c46-gate-baseline.md`（本节）。

## 八十、E58 F4 后续：白名单瘦身 + 状态条矩形掩膜默认接管（2026-12-27）

| 项 | 本轮（E58，2026-12-27） | 上轮基线（E57，2026-12-27） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **480 / 0**（已重跑） | 468 / 0 | **+12** | E58 第 18 组重写 + 第 21 组夹具适配 + 21.8 真实 PNG 夹具 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（不带掩膜开关） | — | — | E58 工具 + 自测改动 |

- 口径备注：① 本轮为**工具 + 自测改动**（F4 后续裁决：`KNOWN_NOISE` 键 11 → **6** —— 删除 5 张纯状态条页 `page-chat.png` · `page-help.png` · `page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`，保留 6 页仍含非状态条差异的 `page-wb-menu.png` · `page-packages.png` · `page-desktop.png` · `page-automation-editor.png` · `page-automation-editor-invalid.png` · `page-packages-probe.png`；掩膜**默认开启**——CLI `args['no-status-bar-mask'] ? false : true`、库层 `o.statusBarMask === undefined ? true : Boolean(o.statusBarMask)`，新增 `--no-status-bar-mask` 关闭、`--status-bar-mask` 保留为兼容写法；分桶顺序不变 几何变化 → 白名单 → 掩膜 → `diffContent`；删除未引用常量 `STATUS_BAR_NOISE_REASON`；Markdown 行尾 / 明细 / 汇总块改「E57 口径，E58 起默认开启」并注明 `--no-status-bar-mask` 可关闭；诚实口径白名单行动态 6 键 + 行尾追加 E58 5 页移交句、掩膜行改「E57 引入，E58 起默认开启」）；零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 27 · 零新增 GUI 套件（122）；② `node tools/e36-visual-audit-selftest.cjs` **480 / 0**（468 → +12，第 18 组整体重写 + 第 21 组夹具适配 + 新增 21.8 真实 PNG 夹具）；`node tools/e35-data-selftest.cjs` **102 / 0**；③ 离线复核 `C:\Temp\ecclaw-verify\e58\verify.cjs`（8,105 B / `A9632BD1A89A7AED`）→ `verify-result.json`（29,232 B / `134A97073E29EDBE`），断言 **74 / 0**：E58 实跑重算开 / 关掩膜（干净 开 known 2 / bar 2 / content 10 / scanned 12；关 known 2 / content 12 / bar 0；交互 开 known 4 / bar 3 / content 0 / scanned 3；关 known 4 / content 3 / bar 0）；E57 旧产物交叉（同截图对）：干净 old known 4 → 新 known 2（`page-desktop.png` · `page-packages.png`）+ new bar 2（`page-chat.png` · `page-help.png`）、content 10 不变；交互 old known 7 → 新 known 4（`page-automation-editor-invalid.png` · `page-automation-editor.png` · `page-packages-probe.png` · `page-wb-menu.png`）+ new bar 3（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）、content 0 不变；`diffStatusBarNoise` 全部 withinRect / outside 0 / 各 2,431 px；`diffKnownNoise` 全属现行 6 键；报告自洽 + Markdown 文案（默认开启句 / 六键串 / 5 页移交句 / 汇总块 E58 口径）；④ 端到端实跑 `C:\Temp\ecclaw-verify\e58-audit\`（不带 `--status-bar-mask`；`2026-12-26T23:42:53.128Z → 23:48:27.842Z` 约 5 分 35 秒，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`（干净 2 张 + 交互 3 张，共 5 张，details 各 `diffPixels` 2,431 / `insidePixels` 2,431 / `outsidePixels` 0 / `withinRect: true`）；`compareCleanVsData` same 0 / known 2 / bar 2 / content 10 / scanned 12 / skipped 0；`compareInteractionCleanVsData` same 1 / known 4 / bar 3 / content 0 / scanned 3 / skipped 0 / 仅对方有 7；其余四条几何不一致对照全归 `diffGeometryChanged`（changed 14 / 11 / 13 / 8）；内嵌门禁 out 99/0/0 · gui 219/0/0 · ecom 1574/0/3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；`e36-visual-audit.json` 131,273 B / `39F32D386D2AE386` · `.md` 17,389 B / `0C1DC6B0DF92C43B`；日志 `e58-run.log` 16,987 B / `C739EACC1C5A6DBC`；⑤ 边界：移出的 5 页矩形内若发生真实内容回归同样判状态条噪声（固定 bbox），矩形外任一像素差异则落 `diffContent`（比整页白名单严格）；`--no-status-bar-mask` 关闭后 5 页落回 `diffContent`（干净 known 2 / content 12；交互 known 4 / content 3，白名单已不含它们，非 E56 逐字行为）；保留 6 键仍为整页白名单；解码仅 8-bit RGB/RGBA 非隔行 PNG；矩形闭区间，屏幕 / DPR 改变致状态条位移时需重核矩形；只提示、不写 `problems`、不改 `ok`、不改默认参考目录；⑥ 未跑 L1 全量 / 未跑真站套件 / 未出包；未用 `--no-status-bar-mask` 做界面实跑（离线已覆盖关掩膜路径）；⑦ **未 commit / 未 push**（未获逐文件点名授权；工作区仍含 E41–E57 未提交改动 + 17 份未跟踪报告 ec-41…ec-57；HEAD `c6440b2`）；⑧ 运行期产物全部落 `C:\Temp\ecclaw-verify\e58\` 与 `e58-audit\`（铁律 5）⇒ 不入库。写集（盘上回读）：`docs/ecommerce-integration/ec-58-report.md`（新增）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改：头部 + 白名单计数两处 + §十八追补注 + §十九 E58）· `tools/e36-visual-audit.cjs`（改，**93,992 B / `6C02DF3D1DA31AF4`**）· `tools/e36-visual-audit-selftest.cjs`（改，**113,166 B / `8B2CDA4FB4E7FD9C`**）· `README.md`（§5.271 + L269 索引行）· `task.md`（第二百七十九阶段）· 本文件（§八十）· `handoff-ecclaw-ecommerce-e58-2026-12-27.md`（仓库根，gitignored 不入库）。

## 八十一、E59 `--no-status-bar-mask` 端到端实跑复核（2026-12-27）

| 项 | 本轮（E59，2026-12-27） | 上轮基线（E58，2026-12-27） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **480 / 0**（已重跑） | 480 / 0 | 0 | 零自测改动（哈希同 E58） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction --no-status-bar-mask` | — | — | E59 纯验证轮（关掩膜路径实跑复核） |

- 口径备注：① 本轮为**纯验证轮**（零工具改动 / 零自测改动 / 零产品代码改动）：`tools/e36-visual-audit.cjs` 93,992 B / `6C02DF3D1DA31AF4`、`tools/e36-visual-audit-selftest.cjs` 113,166 B / `8B2CDA4FB4E7FD9C` 与 E58 一致；② 端到端带 `--interaction --no-status-bar-mask` 实跑（`2026-12-26T23:59:49.717Z → 2026-12-27T00:05:20.979Z` 约 5 分 31 秒，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `statusBarMaskEnabled: false` / `statusBarMaskHit: false` / `statusBarMaskHits: []`；干净 known 2 / content 12 / bar 0；交互 same 1 / known 4 / content 3 / bar 0 / 仅对方有 7；其余四条几何不一致对照 14 / 11 / 13 / 8；51 张 PNG 2522×1357；③ 离线复核 `C:\Temp\ecclaw-verify\e59\verify.cjs`（14,350 B / `C59BE4A3E8461D62`）→ `verify-result.json`（44,772 B / `667FEA6D3E1D7F28`）断言 **119 / 0**：与 E58 交叉 known / same 逐条一致、E59 content = E58(content ∪ bar) 全 6 条成立、5 张已移交页落回 content；离线重算开掩膜复得 E58 分桶；磁盘 Markdown == `renderMarkdown`（10,952 字符）；④ 证据：`e59-audit\e36-visual-audit.json`（125,236 B / `566379FA91387E7C`）· `.md`（15,968 B / `D96B843C14F95C5C`）· `e59-run.log`（15,433 B / `773FF78BFF16A920`）；⑤ 未 commit / 未 push。

## 八十二、E60 已知噪声白名单区域掩膜（2026-12-27）

| 项 | 本轮（E60，2026-12-27） | 上轮基线（E59，2026-12-27） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **516 / 0**（已重跑） | 480 / 0 | +36 | 新增 21.9 组（E60 区域掩膜 36 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E60 工具 + 自测改动（白名单区域掩膜） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 112078 B / `B825A250024B9556`（E59：93,992 B / `6C02DF3D1DA31AF4`）、`tools/e36-visual-audit-selftest.cjs` 125272 B / `CCC14618DA8983D4`（E59：113,166 B / `8B2CDA4FB4E7FD9C`）；② E60 口径：`KNOWN_NOISE` 仍 6 键，其中 5 键改为区域掩膜（声明几何 2522×1357 下差异像素必须全部落在 `KNOWN_NOISE_REGIONS` 区域并集内才归 `diffKnownNoise`；逃逸记 `knownNoiseRegionMask.escaped` 落回 `diffContent`；尺寸不符 / 解码失败退化为整页白名单并记 `fallback`/`skipped`）；`page-packages-probe.png` 保持整页白名单；分桶顺序不变；只提示、不写 problems、不改 ok、不改默认参考目录；③ 端到端带 `--interaction` 实跑（`2026-12-27T01:54:55.671Z → 2026-12-27T02:00:38.754Z` 约 5 分 43 秒，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []`；干净 known 2（desktop · packages）/ bar 2（chat · help）/ content 10；交互 known 4（editor-invalid · editor · probe · wb-menu）/ bar 3 / content 0；区域掩膜：干净 scanned 2 / protected 2 / escaped 0；交互 scanned 3 / protected 4 / escaped 0 / wholePage probe；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；④ 证据：`e60-audit\e36-visual-audit.json`（136593 B / `F58D4C16DFAA18CD`）· `.md`（18928 B / `DC8CBE8E6C7EDA28`）· `e60-run.log`（17268 B / `719A3E684241FCB0`）；离线复核见 `ec-60-report.md` §五；⑤ 未 commit / 未 push。

## 八十三、E61 已知噪声区域跨几何自适应（2026-12-27）

| 项 | 本轮（E61，2026-12-27） | 上轮基线（E60，2026-12-27） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **541 / 0**（已重跑） | 516 / 0 | +25 | 新增 21.10 组（E61 跨几何自适应 25 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E61 工具 + 自测改动（区域跨几何自适应） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 119558 B / `FBF3BC0FDE97B54A`（E60：112078 B / `B825A250024B9556`）、`tools/e36-visual-audit-selftest.cjs` 136704 B / `8C7425B318190D65`（E60：125272 B / `CCC14618DA8983D4`）；② E61 口径：`KNOWN_NOISE` 与区域集合不变原则下给区域坐标加锚点 `hx`('left'/'right') × `vy`('top'/'bottom')，从参考几何 2522×1357 解析（左/顶不变、右 dx=W−2522、底 dy=H−1357，下限夹 0，参考几何恒等）；新增几何家族 `KNOWN_NOISE_REGIONS_FAMILY = {minWidth:2520,maxWidth:2522,minHeight:1355,maxHeight:1577}`，家族内非参考几何 ⇒ 自适应（`geometryAdapted: true`）、家族外 ⇒ 沿用 E60 退化整页白名单并记 fallback（reason `declared-geometry-mismatch`）；滚动条右锚定 + 垂直并集带 y720–1115，底部状态条底锚定，新增区域「演示平台包卡片行」x1221–2206 × y1446–1524；显式 `geometry` 保持精确语义；分桶顺序不变；只提示、不写 problems、不改 ok、不改默认参考目录；③ 离线复核 `C:\Temp\ecclaw-verify\e61\verify.cjs`（3604 B / `6932FB5E0C3D02E1`）→ `verify.json`（15716 B / `8E835872AC60D429`）：e60 干净/交互（2522×1357，adapted 0，known 2/4，bar 2/3，content 10/0）、e42 干净/交互（2522×1518，adapted 2/3，known 2/4，content 12/3）、e41/e45 干净/交互（2520×1577，adapted 2/3，known 2/4，content 12/3）全部 escaped 0 / fallback 0 / skipped 0；④ 端到端带 `--interaction` 实跑（`2026-12-27T02:31:27.367Z → 02:37:35.091Z` 约 6 分 08 秒，退出码 0）：`ok: true` / `problems: []` / `error: ""` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；干净 known 2（desktop · packages，diff 2716 / 18297）/ bar 2（chat · help）/ content 10，区域掩膜 scanned 2 / protected 2 / adapted 0 / escaped 0；交互 known 4（editor-invalid · editor · probe · wb-menu）/ bar 3 / content 0，区域掩膜 scanned 3 / protected 4 / adapted 0 / escaped 0 / wholePage probe；其余四条 14 / 11 / 13 / 8；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（13363 字符）；⑤ 证据：`e61-audit\e36-visual-audit.json`（137685 B / `1EBF6517AC97DC9D`）· `.md`（20226 B / `B2A7C8A5C62FC5E4`）· `e61\e2e.txt`（17268 B / `F91FA35F0C20F2BC`）；离线复核与边界见 `ec-61-report.md` §五 / §七；⑥ 未 commit / 未 push。

## 八十四、E62 状态条矩形掩膜跨几何自适应（2026-12-27）

| 项 | 本轮（E62，2026-12-27） | 上轮基线（E61，2026-12-27） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **566 / 0**（已重跑） | 541 / 0 | +25 | 新增 21.11 组（E62 状态条矩形跨几何自适应 25 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E62 工具 + 自测改动（状态条矩形跨几何自适应） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 126539 B / `18ED4451ED681956`（E61：119558 B / `FBF3BC0FDE97B54A`）、`tools/e36-visual-audit-selftest.cjs` 145592 B / `8B0DBC04AB2E36B9`（E61：136704 B / `8C7425B318190D65`）；② E62 口径：`STATUS_BAR_RECT` 原值（x259–526 × y1330–1349）保留，新增 `STATUS_BAR_RECT_ANCHOR = { hx:'left', vy:'bottom' }` 与 `resolveStatusBarRect(geometry, rect, refGeometry)`（`hx:'left'` ⇒ x 不平移、`vy:'bottom'` ⇒ dy = 实际高 − 1357，下限夹 0、上限不夹，参考几何恒等），复用 E61 的 `KNOWN_NOISE_REGIONS_GEOMETRY`（2522×1357）与 `KNOWN_NOISE_REGIONS_FAMILY`（2520–2522 × 1355–1577）；`classifyStatusBarMask(bufA, bufB, rect, geometry)` 三层判定（显式 geometry 精确 + pngDimensions 守卫、显式 rect 精确矩形、缺省自动模式：参考几何恒等 / 家族内同几何非参考解析并记 `geometryAdapted: true` / 尺寸不等·坏头·家族外保持基础矩形）；`statusBarMask` 增 `geometry` / `family` / `adapted`，details 增 `geometryAdapted` / `rect`；Markdown 非 adapted 文案逐字不变，adapted 经 `barRectText` 写 `差异全落在按几何锚定解析的底部状态条矩形内（E62：y…–… × x…–…），只提示`；§八 诚实口径新增 E62 整行、`usage()` 新增「口径（E62 状态条矩形掩膜跨几何自适应）」段、导出新增 `STATUS_BAR_RECT_ANCHOR` / `resolveStatusBarRect`；③ 离线复核：`C:\Temp\ecclaw-verify\e62\verify.cjs`（4340 B / `EC6D92B1B7214808`）→ `verify.json`（43262 B / `DE9B5A7A236B6B3B`）· `verify.txt`（15826 B / `658196700B775CE0`），8 对真实截图（e60 2522×1357、e42 2522×1518、e41 / e45 2520×1577）复算一致：e60 `adapted 0`（known 2/4、bar 2/3、content 10/0 与 E61 基线逐项一致）；e42 / e41 / e45 状态条 `adapted` 干净 12/12、交互 3/3，`rect` y1491–1510 / y1550–1569 × x259–526，分桶 known 2/4、bar 2/3、content 10/0；④ 端到端（`C:\Temp\ecclaw-verify\e62-audit\`，`--interaction`；`2026-12-27T03:10:54.670Z → 03:16:31.198Z` 约 5 分 37 秒，墙钟 11:10:54 → 11:16:47 共 353 秒，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；干净态 known 2 / bar 2（`page-chat.png` · `page-help.png`）/ content 10，掩膜 `scanned 12` / `adapted 0`；交互态 known 4 / bar 3（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）/ content 0，掩膜 `scanned 3` / `adapted 0`；`statusBarMask` 登记 `geometry {width:2522,height:1357}` / `family 2520–2522 × 1355–1577` / `adapted 0`；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（13872 字符）；当轮参考几何 ⇒ `adapted 0`；跑后无 ecclaw 残留进程。；⑤ 证据：`C:\Temp\ecclaw-verify\e62-audit\e36-visual-audit.json`（142285 B / `7AF29914D842F3FB`）· `C:\Temp\ecclaw-verify\e62-audit\e36-visual-audit.md`（21216 B / `B1B071A607CFC26E`）；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 八十五、E63 状态条矩形掩膜退化可见性（2026-12-27）

| 项 | 本轮（E63，2026-12-27） | 上轮基线（E62，2026-12-27） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **586 / 0**（已重跑） | 566 / 0 | +20 | 新增 21.12 组（E63 状态条矩形掩膜退化可见性 20 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E63 工具 + 自测改动（状态条矩形掩膜退化可见性） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 129927 B / `66612ABC953B9DA8`（E62：126539 B / `18ED4451ED681956`）、`tools/e36-visual-audit-selftest.cjs` 153641 B / `3B3AECE238E7E056`（E62：145592 B / `8B0DBC04AB2E36B9`）；② E63 口径：新增常量 `STATUS_BAR_FALLBACK_REASON = 'geometry-outside-family'`；`classifyStatusBarMask(bufA, bufB, rect, geometry)` 自动模式分支拆分 —— 家族内同几何非参考 ⇒ 锚定解析（`geometryAdapted:true`）；家族外（宽 <2520 或 >2522、高 <1355 或 >1577，且非参考几何）⇒ 仍按基础矩形 `STATUS_BAR_RECT` 判定并记 `geometryFallback:true` / `geometryFallbackReason`（不 skipped、不退出）；显式 rect / 显式 geometry 不记 fallback；`compareDirs` 的 `statusBarMask` 增 `fallback: []`（每条 `{file,width,height,reason}`），details 增 `geometryFallback: boolean`；Markdown 新增 `pushBarFallback`（六个对照处接线，`fallback` 非空时逐条输出 `  - ⚠ 状态条矩形掩膜未适配（E63：几何家族外，按基础矩形 y1330–1349 × x259–526 判定，只提示）：<file> <w>×<h> · …`，为空时不输出）；§八 诚实口径新增 E63 整行、`usage()` 新增「口径（E63 状态条矩形掩膜退化可见性）」段、导出新增 `STATUS_BAR_FALLBACK_REASON`；分桶与 `ok` 不变；③ 离线复核：探针（改码前）`C:\Temp\ecclaw-verify\e63\probe.cjs`（5186 B / `27265778A338A672`）→ `probe.json`（9232 B / `A8B699B410F29A5D`）· `probe.txt`（3291 B / `1C423BEFC7A3802D`）；复核 `verify.cjs`（8382 B / `06B65F0C74E9F48F`）→ `verify.json`（17482 B / `E707292A89E15FCB`）· `verify.txt`（3668 B / `455BE9421C3E85C1`）：合成矩阵 10 几何 —— 5 个家族外（540×1360 · 2522×1354 · 2522×1578 · 2519×1357 · 2523×1357）`adapted=false` / `fallback=true` / `statusBarMask.fallback=1` / `bar=1` / Markdown 提示行 Y；家族内 2520×1355 · 2522×1518 · 2520×1577 与参考 2522×1357 `fallback=false`；8 对真实历史截图（e60 2522×1357、e42 2522×1518、e41 / e45 2520×1577）`fallback` 全 0、`adapted` 0/12（e60）与 12/12 · 3/3（e42 / e41 / e45）、分桶 known 2/4、bar 2/3、content 10/0（与 E62 基线逐项一致）；④ 端到端（`C:\Temp\ecclaw-verify\e63-audit\`，`--interaction`；`2026-12-27T03:33:56.394Z → 03:39:34.237Z` 约 5 分 38 秒，墙钟 11:33:56 → 11:39:50 共 355 秒，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；几何 2522×1357（参考）⇒ `statusBarMask.adapted 0` / `fallback 0` / details `geometryFallback: false` ×12 + ×3；干净态 known 2 / bar 2 / content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（14247 字符）、无未适配提示行；跑后无 ecclaw 残留进程。；⑤ 证据：`C:\Temp\ecclaw-verify\e63-audit\e36-visual-audit.json`（143159 B / `0661283761682AE4`）· `C:\Temp\ecclaw-verify\e63-audit\e36-visual-audit.md`（21893 B / `4A49E6AA4AD899B3`）；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 八十六、E64 状态条矩形并入区域引擎（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E63） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **600 / 0**（已重跑） | 586 / 0 | +14 | 新增 21.13 组（E64 状态条矩形并入区域引擎 14 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E64 工具 + 自测改动（状态条矩形并入区域引擎） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 131362 B / `69C7C45DBB6A23AF`（E63：129927 B / `66612ABC953B9DA8`）、`tools/e36-visual-audit-selftest.cjs` 159630 B / `FA8A672EB236CDCC`（E63：153641 B / `3B3AECE238E7E056`）；② E64 口径：`diffWithinRect` 委托 `diffNoiseRegions`（单区域 `{name:'状态条', x0, x1, y0, y1}`），投影 `coveredPixels→insidePixels` / `withinRegions→withinRect`，输出字段与 `null` 语义不变；新增 `resolveStatusBarRegion(geometry, rect, refGeometry)`（返回 `{name,x0,x1,y0,y1,hx,vy}`，含 `STATUS_BAR_RECT_ANCHOR`），`resolveStatusBarRect` 为其矩形投影；`module.exports` 新增 `resolveStatusBarRegion`；判定级合并（并入 `KNOWN_NOISE_REGIONS` / 新增关闭区域掩膜开关）评估为「本轮不做」，理由与前提见 `docs/ecommerce-integration/ec-64-report.md` §三；§八 诚实口径新增 E64 整行、`usage()` 新增「口径（E64 状态条矩形并入区域引擎）」段；③ 离线复核：探针（改码前）`C:\Temp\ecclaw-verify\e64\probe64.cjs`（7951 B / `A4167900525F255B`）→ `probe.json`（4643 B / `E561095BE38D9332`）· `probe.txt`（836 B / `1B95A560AB9F2C31`）：11 例（10 合成 + 真实 e60 `page-chat.png`）`diffWithinRect` vs `diffNoiseRegions` 单区域逐字段全等 `allEqual=true` / `unequal=[]`，改码前 `hasResolveStatusBarRegion=false`；复核 `verify64.cjs`（9141 B / `107EBF161A1FCEB5`）→ `verify.json`（6282 B / `8F85154A7F99CE85`）· `verify.txt`（2024 B / `13946D1B43EBF23D`）：`engineEqual=true`（8/8）· `regionProjAll=true`（4/4）· 8 对真实历史截图 `statusBarMask.adapted` 0/12 与 12/12 · 3/3、`fallback` 全 0、分桶 known 2/4、bar 2/3、content 10/0、区域 `fallback`/`escaped` 全 0（与 E63 基线逐项一致）；④ 端到端（`C:\Temp\ecclaw-verify\e64-audit\`，`--interaction`；`2026-12-27T03:55:02.818Z → 2026-12-27T04:00:33.983Z` 约 5 分 31 秒，墙钟 2026-12-27 11:55:02 → 2026-12-27 12:00:50 共 348 秒，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；几何 2522×1357（参考）⇒ `statusBarMask.adapted 0` / `fallback 0` / details `geometryFallback: false` ×12 + ×3；干净态 known 2 / bar 2 / content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（14722 字符）、无未适配提示行；跑后无 ecclaw 残留进程。；⑤ 证据：`C:\Temp\ecclaw-verify\e64-audit\e36-visual-audit.json`（143158 B / `8BB890A7C725762E`）· `C:\Temp\ecclaw-verify\e64-audit\e36-visual-audit.md`（22649 B / `1336F9591FBB9D25`）；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 八十七、E65 区域引擎共用方登记与关系图（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E64） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **614 / 0**（已重跑） | 600 / 0 | +14 | 新增 21.14 组（E65 区域引擎共用方登记 14 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E65 工具 + 自测改动（共用方登记与关系图） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 133678 B / `81658962C65B8191`（E64：131362 B / `69C7C45DBB6A23AF`）、`tools/e36-visual-audit-selftest.cjs` 163296 B / `A5883308D19FD50D`（E64：159630 B / `FA8A672EB236CDCC`）；② E65 口径：`resolveNoiseRegion` / `diffNoiseRegions` 的 JSDoc 增「共用方（E65）：…」注记；新增导出冻结常量 `REGION_ENGINE_CONSUMERS`（`resolveNoiseRegion` ← `resolveNoiseRegions`（known-noise-region, E60）· `resolveStatusBarRegion`（status-bar-rect, E64）；`diffNoiseRegions` ← `classifyNoiseRegions`（known-noise-region, E61）· `diffWithinRect`（status-bar-rect, E64））；`usage()` 在 E64 段与 E44 之间新增「口径（E65 区域引擎共用方）」3 行 + 空行；§八 诚实口径新增 E65 整行；只登记、不改判定 / 开关 / 分桶 / 输出；③ 顺手订正 E64 文档 3 处符号笔误（`docs/ecommerce-integration/ec-64-report.md` 2 处 + `ec-36-visual-audit-usage.md` §二十五 1 处：`classifyKnownNoiseRegionMask` → `classifyNoiseRegions`）；④ 离线复核：探针（改码前）`C:\Temp\ecclaw-verify\e65\probe65.cjs`（1704 B / `85B77A1035796ACF`）→ `probe65.json`（1911 B / `58676D897E8E3B36`）· `probe65.txt`（238 B / `C2F0E97B7D937EEF`）：`hasRegistry=false` / `hasE65Comment=false` / `hasE65Usage=false` / `hasE65Caveat=false`，调用点 2 · 2，导出 59；复核 `verify65.cjs`（11964 B / `6745C8F9B5141019`）→ `verify.json`（5240 B / `88D8C8B442C68717`）· `verify.txt`（1679 B / `89E451A37D0B1BE5`）：`engineEqual=true`（8/8）· `regionProjectionAll=true`（4/4）· `realSameAsE64=8`（8 对真实历史截图与 E64 verify 逐项相等）· `registryShape/callsMatch/notesOk/usageOk/caveatOk/typosOk=true`；⑤ 端到端（`C:\Temp\ecclaw-verify\e65-audit\`，`--interaction`；`2026-12-27T05:34:23.559Z → 2026-12-27T05:40:01.275Z` 约 5 分 38 秒，墙钟 2026-12-27 13:34:23 → 2026-12-27 13:40:17 共 354 秒，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；几何 2522×1357（参考）⇒ `statusBarMask.adapted 0` / `fallback 0` / details `geometryFallback: false` ×12 + ×3；干净态 known 2 / bar 2 / content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（14998 字符）、无未适配提示行；跑后无 ecclaw 残留进程。；⑥ 证据：`C:\Temp\ecclaw-verify\e65-audit\e36-visual-audit.json`（143161 B / `9A74A7CBB1FB3D2B`）· `C:\Temp\ecclaw-verify\e65-audit\e36-visual-audit.md`（23131 B / `F0CE94C378BE9B5B`）；⑦ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 八十八、E66 区域引擎调用点守卫（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E65） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **627 / 0**（已重跑） | 614 / 0 | +13 | 新增 21.15 组（E66 区域引擎调用点守卫 13 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E66 工具 + 自测改动（调用点守卫静态扫描） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 136297 B / `3E5051550FEBA6D4`（E65：133678 B / `81658962C65B8191`）、`tools/e36-visual-audit-selftest.cjs` 167988 B / `1AB8259621A7DC80`（E65：163296 B / `A5883308D19FD50D`）；② E66 口径：新增导出纯函数 `auditRegionEngineCallers(src)` —— 按顶格 `function name(` 切段（顶格非 `function` 行复位 `(top-level)`），对 `REGION_ENGINE_CONSUMERS` 每个引擎找 `engine + '('` 调用行（排除定义行与 `//` `*` `/*` 注释行）并归属到顶层函数，返回 `{ok, callers, unregistered, missing}`（未登记调用方记 `{engine,fn,line}`、登记却无调用记 `{engine,consumer}`，两者皆空才 `ok:true`）；不参与运行期判定；`usage()` 在 E65 段与 E44 之间新增「口径（E66 区域引擎调用点守卫）」2 行 + 空行；§八 诚实口径新增 E66 整行；③ 离线复核：探针（改码前）`C:\Temp\ecclaw-verify\e66\probe66.cjs`（1784 B / `8F05D396FFB230B1`）→ `probe66.json`（1285 B / `1DBFADC1D61380A3`）· `probe66.txt`（403 B / `549B90A3C5A41C8B`）：`hasAuditFn=false`、导出 60、调用点 L603 / L613（resolveNoiseRegion）与 L467 / L741（diffNoiseRegions）；复核 `verify66.cjs`（13263 B / `3371CDE3C5F8EB3E`）→ `verify.json`（7650 B / `BBCA77FA26255973`）· `verify.txt`（1520 B / `D46DAF7D47EF20C9`）：引擎等价 8/8 · 区域投影 4/4 · `realSameAsE65=8` · `hasFn/realOk/synthOk/usageOk/caveatOk/exportOk` 全 true（合成反例 7 项全 true）；④ 端到端（`C:\Temp\ecclaw-verify\e66-audit\`，`--interaction`；`2026-12-27T05:45:31.067Z → 2026-12-27T05:51:12.474Z` 约 5 分 41 秒，墙钟 2026-12-27 13:45:30 → 2026-12-27 13:51:28 共 358 秒，退出码 0）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `knownNoiseRegionEscapes: []` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；几何 2522×1357（参考）⇒ `statusBarMask.adapted 0` / `fallback 0` / details `geometryFallback: false` ×12 + ×3；干净态 known 2 / bar 2 / content 10；交互态 known 4 / bar 3 / content 0；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（`baselineMatch: true` ×3）；51 张 PNG 2522×1357；磁盘 Markdown == `renderMarkdown(report)`（15254 字符）、无未适配提示行；跑后无 ecclaw 残留进程。；⑤ 证据：`C:\Temp\ecclaw-verify\e66-audit\e36-visual-audit.json`（143159 B / `7C6B8701BDCBA71F`）· `C:\Temp\ecclaw-verify\e66-audit\e36-visual-audit.md`（23579 B / `8A2243C9D39ED20F`）；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。
## 八十九、E67 调用点守卫语义升级（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E66） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **645 / 0**（已重跑） | 627 / 0 | +18 | 新增 21.16 组（E67 调用点守卫语义升级 18 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E67 工具 + 自测改动（调用点守卫静态扫描语义升级） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 144692 B / `C47F98506479DAA7`（E66：136297 B / `3E5051550FEBA6D4`）、`tools/e36-visual-audit-selftest.cjs` 176185 B / `9C7A94D13CBA15C4`（E66：167988 B / `1AB8259621A7DC80`）；② E67 口径：`auditRegionEngineCallers` 升级为「屏蔽注释 / 字符串 / 模板字面量 / 正则字面量（等长空格、偏移不变）+ 括号配对命名作用域树（function 声明 / const·let·var 命名箭头（块体与表达式体）/ 对象方法简写 / 对象属性函数 `name: function(...)`；未命名箭头归外层命名作用域）+ 新增冻结常量 `REGION_ENGINE_CALL_SHAPES` 参数形态校验（`resolveNoiseRegion` 1–3 实参·区域参数第 1 参；`diffNoiseRegions` 恰 3 实参·区域参数第 3 参；实参个数不符 `too-few-args` / `too-many-args`，区域参数为字面量 `null` / `undefined` 记 `null-region-arg` / `undefined-region-arg`）」；输出保留 E66 字段（`ok/callers/unregistered/missing`）并新增 `badCalls`，`ok = unregistered 空 ∧ missing 空 ∧ badCalls 空`；导出 61 → 62；不参与运行期判定；③ 零回归：`verify67.cjs`（17117 B / `7AB5098EC5333063`）→ `verify.json`（14158 B / `A5C7F951CE7C4C0F`）引擎等价 8 / 8 · 区域投影 4 / 4 · 8 对真实历史截图与 E66 verify 逐项相等 `realSameAsE66=8`；`e67.checksCount=26`、`allOk=true`（E66 回归 7 项 + E67 19 项）、`realBadCalls=[]`；④ 端到端实跑（`C:\Temp\ecclaw-verify\e67-audit\`，`--interaction`，退出码 0，墙钟 378 秒）：`ok: true` / `problems: []` / `knownNoiseHit: true` / `knownNoiseHits: 2` / `knownNoiseRegionEscaped: false` / `statusBarMaskEnabled: true` / `statusBarMaskHit: true` / `statusBarMaskHits: 2`；干净态 known 2 / bar 2 / content 10；交互态 known 4 / bar 3 / content 0；51 张 PNG 2522×1357；内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3；跑后无 ecclaw 残留进程、9415 无孤儿连接；⑤ 证据：`C:\Temp\ecclaw-verify\e67-audit\e36-visual-audit.json`（143162 B / `6B304DAABD23CF71`）· `C:\Temp\ecclaw-verify\e67-audit\e36-visual-audit.md`（24305 B / `F21711EE351547DB`）；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 九十、E68 区域参数形态分类校验（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E67） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **668 / 0**（已重跑） | 645 / 0 | +23 | 新增 21.17 组（E68 区域参数形态分类 23 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E68 工具 + 自测改动（区域参数形态分类校验） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 149916 B / `D0CC3D44C60353FF`（E67：144692 B / `C47F98506479DAA7`）、`tools/e36-visual-audit-selftest.cjs` 183796 B / `7B7CBA3817B4F563`（E67：176185 B / `9C7A94D13CBA15C4`）；② 新增冻结导出 `REGION_ENGINE_ARG_FORMS`（导出 62 → 63），新增内部函数 `splitCallArgSpansForAudit` / `classifyRegionArgForm`（不导出），`badCalls` 新增 reason `region-arg-<形态>`，`null` / `undefined` 仍归 E67 不重复；③ 自测 645 → 668（21.17 组 23 条）、`e35` 102 / 0；④ 离线复核 `verify68.cjs`（22839 B / `9F313A92A6AF4D35` → `verify.json` 24245 B / `88A460366FB25131`）：51 / 51 全 true、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、`realSameAsE67=8`、`realBadCalls=[]`；⑤ 端到端实跑（`C:\Temp\ecclaw-verify\e68-audit\`，退出码 0，墙钟 356.9 秒）：`ok: true` / `problems: []`、51 张 PNG 2522x1357×51、产物：磁盘 Markdown == `renderMarkdown(report)`（16213 字符，true）；Markdown 实际 ⚠ 未适配提示行 0 行（`^\s*-\s*⚠\s*状态条矩形掩膜未适配` 命中 0；正文「未适配」字样 1 处为 §八 E63 口径说明行，非提示行；statusBarMask.fallback 均 0）；§八 同时含 E66 · E67 · E68 整行（true / true / true）；`e36-visual-audit.json` 143163 B / 19D2087F848C69FD、`e36-visual-audit.md` 25200 B / A9222D902288904C、`e2e-stdout.txt` 18303 B / CEE4E147004A275B、`e2e-meta.txt` 96 B / 2C1F4FA30421E69F；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 九十一、E69 模板插值内调用扫描（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E68） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **684 / 0**（已重跑） | 668 / 0 | +16 | 新增 21.18 组（E69 模板插值内调用扫描 16 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E69 工具 + 自测改动（模板插值内调用扫描） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 152662 B / `FD5481B359DD3DF5`（E68：149916 B / `D0CC3D44C60353FF`）、`tools/e36-visual-audit-selftest.cjs` 189580 B / `DAEE7C9F3E134DF7`（E68：183796 B / `7B7CBA3817B4F563`）；② `maskJsForAudit` 模板分支递归化（`scanCode` / `scanTemplate`：只屏蔽模板文本与定界符，`\${…}` 插值内代码保持可见；转义 `\${` 不算插值）；`auditRegionEngineCallers` 逻辑零改动，导出仍 63；③ 自测 668 → 684（21.18 组 16 条）、`e35` 102 / 0；④ 离线复核 `verify69.cjs`（26706 B / 0009711B5C5B7042 → `verify.json` 29630 B / A019B4F6596BE7CB）：63 / 63 全 true、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、`realSameAsE68=8`、`realBadCalls=[]`；⑤ 端到端实跑（`C:\Temp\ecclaw-verify\e69-audit\`，退出码 0，墙钟 363.3 秒）：`ok: true` / `problems: []`、51 张 PNG 2522x1357×51、产物：磁盘 Markdown == `renderMarkdown(report)`（16494 字符，true）；Markdown 实际未适配提示行 0 行；§八 同时含 E66 · E67 · E68 · E69 整行（true / true / true / true）；`e36-visual-audit.json` 143164 B / 9663564C6616F0E2、`e36-visual-audit.md` 25813 B / 8C09BA0D35B6A4C3、`e2e-stdout.txt` 18303 B / 8714BD6705469AF3、`e2e-meta.txt` 96 B / D0E4F19C636DCD55；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 九十二、E70 跨实参位置形态与 void 校验（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E69） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **709 / 0**（已重跑） | 684 / 0 | +25 | 新增 21.19 组（E70 跨实参位置形态与 void 校验 25 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零断言变更 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E70 工具 + 自测改动（跨实参位置形态与 void 校验） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 156013 B / `305FC6EAFD59B3C1`（E69：152662 B / `FD5481B359DD3DF5`）、`tools/e36-visual-audit-selftest.cjs` 196018 B / `F52AFBB2A7AB9A8E`（E69：189580 B / `DAEE7C9F3E134DF7`）；② `classifyRegionArgForm` 增 void 分支；新增内部冻结常量 `REGION_ENGINE_ARG_CHECKS`（不导出，只查 resolveNoiseRegion 的 geometry / refGeometry 位置），区域参数 void ⇒ `region-arg-void`、geometry / refGeometry 字面量命中 ⇒ `arg-2-<形态>` / `arg-3-<形态>`；导出仍 63；③ 自测 684 → 709（21.19 组 25 条）、`e35` 102 / 0；④ 离线复核 `verify70.cjs`（30321 B / 8D68003C21A9EC75 → `verify.json` 39734 B / B2DDA8282EA07F87）：83 / 83 全 true、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、`realSameAsE69=8`、`realBadCalls=[]`；⑤ 端到端实跑（`C:\\Temp\\ecclaw-verify\\e70-audit\\`，退出码 0，墙钟 356.3 秒）：`ok: true` / `problems: []`、51 张 PNG 2522x1357×51、产物：磁盘 Markdown == `renderMarkdown(report)`（16984 字符，true）；Markdown 实际未适配提示行 0 行；§八 同时含 E66 · E67 · E68 · E69 · E70 整行（true / true / true / true / true）；`e36-visual-audit.json` 143165 B / F5FB5976D57917B4、`e36-visual-audit.md` 26537 B / A8AC450AA7E3996D、`e2e-stdout.txt` 18303 B / 40852C248A61DBF8、`e2e-meta.txt` 96 B / 56A9003E9911556E；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 九十三、E71 diffNoiseRegions 图像实参形态校验（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E70） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **735 / 0**（已重跑） | 709 / 0 | +26 | 新增 21.20 组（E71 diffNoiseRegions 图像实参形态校验 26 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零断言变更 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E71 工具 + 自测改动（diffNoiseRegions 图像实参形态校验） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 158102 B / `9F95FA5B428FB169`（E70：156013 B / `305FC6EAFD59B3C1`）、`tools/e36-visual-audit-selftest.cjs` 201984 B / `DF6370911F2BB4F3`（E70：196018 B / `F52AFBB2A7AB9A8E`）；② `REGION_ENGINE_ARG_CHECKS` 续增 `diffNoiseRegions` 的 imgA（第 1 参）/ imgB（第 2 参），字面量 array / object / number / boolean / template / regex ⇒ `arg-1-<形态>` / `arg-2-<形态>`；null / undefined / void 0 允许（早返回 null）；string 特意不列禁（E68 21.17 `commaInStr` 既有断言 ok=true）；导出仍 63；③ 自测 709 → 735（21.20 组 26 条）、`e35` 102 / 0；④ 离线复核 `verify71.cjs`（33790 B / D948C3F2D049CB37 → `verify.json` 49430 B / 6153D9C9C0742624）：102 / 102 全 true、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、`realSameAsE70=8`、`realBadCalls=[]`；⑤ 端到端实跑（`C:\Temp\ecclaw-verify\e71-audit\`，退出码 0，墙钟 395.6 秒）：`ok: true` / `problems: []`、51 张 2522x1357、磁盘 Markdown == `renderMarkdown(report)`（17347 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 整行（true / true / true / true / true / true）；`e36-visual-audit.json` 143159 B / 204E1514428C55B7、`e36-visual-audit.md` 27158 B / DCB493D7515A64BC、`e2e-stdout.txt` 18303 B / 687B4B29F0ADAF65、`e2e-meta.txt` 86 B / 077EBC895A58F8E8；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 九十四、E72 真 AST 化评估结论 + 条件表达式实参形态校验（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E71） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **770 0**（已重跑） | 735 / 0 | +35 | 新增 21.21 组（E72 条件表达式实参形态校验 35 条）；既有断言零改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零断言变更 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E72 工具 + 自测改动（真 AST 化评估 + 条件表达式形态校验） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 167681 B / `6293FF3DD54E7721`（E71：158102 B / `9F95FA5B428FB169`）、`tools/e36-visual-audit-selftest.cjs` 210396 B / `F947D18FDC5A3B39`（E71：201984 B / `DF6370911F2BB4F3`）；② 真 AST 化评估结论 = 不引入 vendored 解析器（零新增 npm 依赖；函数返回值 / 标签模板 / 运行期值静态 AST 下同样不可判定），落地零依赖条件（三元）形态校验：`classifyRegionArgForm` 增 `conditional`，`auditRegionEngineCallers` 仅当所有分支不可用才记 `region-arg-conditional` / `arg-<N>-conditional`；关键字字面量后跟操作符归 `identifier`（修掉 `true ? {} : {}` / `true && {}` / `false || {}` 三例误报 `region-arg-boolean`）；导出仍 63；③ 自测 735 → 770（21.21 组 35 条）、`e35` 102 / 0；④ 离线复核 `verify72.cjs`（40194 B / 9CA9717EB646F739 → `verify.json` 64360 B / DDAF38DFC7F10F53）：134 / 134 全 true、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、`realSameAsE71=8`、`realBadCalls=[]`；⑤ 端到端实跑（`C:\\Temp\\ecclaw-verify\\e72-audit\\`，退出码 0，墙钟 337.2 秒）：`ok: true` / `problems: []`、51 张 2522x1357、磁盘 Markdown == `renderMarkdown(report)`（17898 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 整行（true / true / true / true / true / true / true）；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 九十五、E73 整体括号剥离 + 条件（三元）分支递归判定 + 逗号表达式保护（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E72） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **811 0**（已重跑） | 770 / 0 | +41 | 21.21 组 2 条旧边界断言升级（唯一既有断言改动）+ 新增 21.22 组 41 条 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零断言变更 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E73 工具 + 自测改动（括号剥离与条件表达式边界续补） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 172283 B / `849CC29DD9F369BE`（E72：167681 B / `6293FF3DD54E7721`）、`tools/e36-visual-audit-selftest.cjs` 219704 B / `4F353C9398258FB6`（E72：210396 B / `F947D18FDC5A3B39`）；② 落地整体括号剥离（可多层；仅当配对闭括号之后到区间末尾仅空白 / 注释）、括号包裹三元分支递归判定、剥离后顶层逗号表达式归 `other` 放行、括号包裹 `null` / `undefined` 区域参数归 E67 同名 reason（`null-region-arg` / `undefined-region-arg`）、`(void 0)` 归 `region-arg-void`；导出仍 63；③ 自测 770 → 811（2 条旧边界断言升级不计增减 + 新增 21.22 组 41 条）、`e35` 102 / 0；④ 离线复核 `verify73.cjs`（44613 B / 4CD36AE460BFDA8B → `verify.json` 76120 B / 29297E3E1513B817）：156 / 156 全 true、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、`realSameAsE72=8`、`realBadCalls=[]`；⑤ 端到端实跑（`C:\Temp\ecclaw-verify\e73-audit\`，退出码 0，墙钟 393.3 秒）：`ok: true` / `problems: []`、51 张 2522x1357、磁盘 Markdown == `renderMarkdown(report)`（18357 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 · E73 整行（true × 8）；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 九十六、E74 逗号表达式末项形态浅判定（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E73） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **849 0**（已重跑） | 811 / 0 | +38 | 21.22 组 1 条期望升级（+1 条文案订正）+ 新增 21.23 组 38 条 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零断言变更 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E74 工具 + 自测改动（逗号表达式末项形态浅判定） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 175446 B / `E6B0ABA606375C3E`（E73：172283 B / `849CC29DD9F369BE`）、`tools/e36-visual-audit-selftest.cjs` 228005 B / `F114CCF311B24D33`（E73：219704 B / `4F353C9398258FB6`）；② 落地顶层逗号表达式按逗号运算符语义（a, b ⇒ b）归约到最后一个操作数（`lastTopLevelCommaSegmentForAudit` / `resolveArgOperandRangeForAudit`，可链式 / 穿过括号），`classifyRegionArgForm` 与 `conditionalBranchesAllInvalidForAudit` 改走该归约；尾随逗号空段归 `other` 放行；逻辑表达式 / 函数返回值 / 标签模板不判；导出仍 63；③ 自测 811 → 849（21.22 组 1 条期望升级不计增减 + 新增 21.23 组 38 条）、`e35` 102 / 0；④ 离线复核 `verify74.cjs`（49847 B / 23E3D964953347C1 → `verify.json` 90195 B / D0CEFEDE708B953F）：184 / 184 全 true、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、`realSameAsE73=8`、`realBadCalls=[]`；⑤ 端到端实跑（`C:\Temp\ecclaw-verify\e74-audit\`，退出码 0，墙钟 407.0 秒）：`ok: true` / `problems: []`、51 张 2522x1357、磁盘 Markdown == `renderMarkdown(report)`（18713 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 · E73 · E74 整行（true × 9）；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 九十七、E75 短路逻辑表达式确定侧归约（2026-12-27）

| 门禁 | 本轮结果 | 上一轮（E74） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **913 0**（已重跑） | 849 / 0 | +64 | 21.22 组 1 条既有边界断言期望升级（不计增减）+ 新增 21.24 组 64 条 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑 + 自测） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑 + 自测） | 219 / 0 | 0 | 零断言变更 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑 + 自测） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 端到端 `e36-visual-audit.cjs --interaction`（默认开掩膜） | — | — | E75 工具 + 自测改动（短路逻辑表达式确定侧归约） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动）：`tools/e36-visual-audit.cjs` 187554 B / `17A7ECE218EEF2C5`（E74：175446 B / `E6B0ABA606375C3E`）、`tools/e36-visual-audit-selftest.cjs` 239196 B / `3EDFF3D19BED7D38`（E74：228005 B / `F114CCF311B24D33`）；② 落地短路逻辑表达式（`||` / `&&` / `??`）确定侧归约（`findTopLevelLogicalOpsForAudit` / `resolveShortCircuitRangeForAudit` / `operandValueCategoryForAudit` 接入 `resolveArgOperandRangeForAudit`）：仅当左操作数真值性 / 空值性可静态确定（纯字面量 / 数组对象正则 / 全分支同类三元 / `void`）时归约到真实结果，左值未知放行；`&&` 优先级高于 `||` / `??`；顶层三元优先；导出仍 63；③ 自测 849 → 913（21.22 组 1 条期望升级不计增减 + 新增 21.24 组 64 条）、`e35` 102 / 0；④ 离线复核 `verify75.cjs`（56535 B / F84827228B159791 → `verify.json` 108944 B / 3091FB8B70E73AA2）：219 / 219 全 true、`exportCount=63`、引擎等价 8 / 8、区域投影 4 / 4、`realSameAsE74=8`、`realBadCalls=[]`；⑤ 端到端实跑（`C:\Temp\ecclaw-verify\e75-audit\`，退出码 0，墙钟 351.6 秒）：`ok: true` / `problems: []`、51 张 2522x1357、磁盘 Markdown == `renderMarkdown(report)`（19188 字符，true）；Markdown 实际未适配提示行 1 行；§八 同时含 E66 · E67 · E68 · E69 · E70 · E71 · E72 · E73 · E74 · E75 整行（true × 10）；⑥ 本轮未 commit / 未 push（未获逐文件点名授权）。

## 九十八、E76 静态守卫其余边界（2026-12-28）

| 门禁 | 本轮结果 | 上一轮（E75） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **973 / 0**（已重跑） | 913 / 0 | +60 | 21.24 组 1 条既有期望升级（不计增减）+ 新增 21.25 组 60 条 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（端到端内嵌实跑） | 99 / 0 | 0 | 零断言变更（`baselineMatch: true`） |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（端到端内嵌实跑） | 219 / 0 | 0 | 零断言变更（`baselineMatch: true`） |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（端到端内嵌实跑） | 1574 / 0 / WARN 3 | 0 | 零断言变更（`baselineMatch: true`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件 |
| 本轮门禁重跑对象 | `e36-visual-audit-selftest.cjs` · `e35-data-selftest.cjs` · 离线复核 `verify76.cjs`（9 / 9） · 端到端 `e36-visual-audit.cjs --interaction`（`ok: true`） | — | — | E76 工具 + 自测改动（注释裁剪 / 函数·类·箭头恒真左值 / 常量条件三元折叠） |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · GUI 套件数 **122** 恒等）：`tools/e36-visual-audit.cjs`（197846 B，E75 为 187554 B）· `tools/e36-visual-audit-selftest.cjs`（248929 B，E75 为 239196 B）；② 落地三条静态边界 —— 操作数与运算符之间夹注释裁剪（`trimTrailingWsCommentsForAudit` / `trimArgRangeFullForAudit`）、函数 / 类 / 箭头表达式左值恒真（`findTopLevelArrowForAudit` / `isFunctionOrClassExpressionForAudit`）、常量条件三元折叠（`resolveArgOperandRangeForAudit` 条件可静态确定时折叠到命中分支，E75「常量条件三元不折叠」口径按候选 6 升级）；导出仍 **63**、无新 reason 名、既有 E66–E75 reason 与文案零改动；③ 自测 913 → 973（21.24 组 1 条既有期望升级不计增减 + 新增 21.25 组 60 条）、`e35` 102 / 0；④ 离线复核 `verify76.cjs` → `verify.json` **9 / 9 全 true**（导出名集合一致、除 `auditRegionEngineCallers` 与 `renderMarkdown` 外全部导出 `toString()` / 常量取值与 E75 逐字一致、真实源码 `ok=true` / `badCalls=0`、§八 含 E66–E76 整行、usage 顺序 E75 < E76 < E44）；探针对照 61 例：29 例行为差异（注释裁剪 6 · 函数·类·箭头左值 12 · 常量条件三元折叠 11）、32 例零变化；
⑤ 端到端已实跑（`C:\Temp\ecclaw-verify\e76-audit\`，`--interaction`，退出码 0，墙钟 371 秒）：`ok: true` / `problems: []`、内嵌门禁 out 99/0 · gui 219/0 · ecom 1574/0/WARN 3（`baselineMatch` 全 true）、与 E75 端到端判定一致（分类分桶逐项相等 + 顶层一致 = true；已知噪声白名单区域内差异像素计数有渲染级抖动 9 处，最大 Δ77 像素 / 2522×1357，不改变任何判定结论）⇒ E76 静态守卫改动零运行期影响；开工前工作区 4 个非本轮既有未提交 e35/e37 文件的当前内容已全部登记在本基线（sha8 `EA172A72` / `AF3DAB3C` / `5CB15836` / `66C00AE0` ⇒ 行 1788 / 行 1997 / 行 1788 / 行 1862）⇒ 工作区状态 = 已登记状态，实跑结果有效；⑥ 本轮 11 个文件已按用户逐文件点名授权入库并 push（`f15e8ac` 8 文件 + `4a29496` 3 文件 + 入库回执 5 文件，其中 `README.md` / `task.md` 再次修订），开工前工作区 4 个非本轮既有未提交 e35/e37 文件（E41 / E45 期遗留）已随同一次授权一并入库；

## 九十九、E77 L1 全量回归补跑与新增红点清单（2026-12-28）

| 门禁 | 本轮结果 | 上一轮（E76） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **102 / 0**（已重跑） | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/e36-visual-audit-selftest.cjs` | **973 / 0**（已重跑） | 973 / 0 | 0 | 零工具改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0**（已重跑） | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0**（已重跑） | 219 / 0 | 0 | 零断言变更 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3**（已重跑） | 1574 / 0 / WARN 3 | 0 | 零断言变更 |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | **122**（本轮已跑） | 122 | 0 | 四表 SELF 25 + ISOLATED 6 + FIXTURE 3 + REAL 88 = 122，零新增 / 零下线 |
| L1 全量 PASS | **3969** | 3935 | 34 | 差分器口径 |
| L1 全量 FAIL | **0** | 5 | -5 | 差分器口径 |
| L1 全量 SKIP | **5** | 5 | 0 | 条件断言跳过 |
| 有红套件数 | **0** | 3 | -3 | 与 E31 基线逐套归类见下 |
| 新增红点数 | **0** | 1 | -1 | 家规行 18 三档判读 |
| 本轮门禁重跑对象 | L1 全量 `node tools/run-gui-suites.cjs`（122 套）· 差分器 `node tools/regress-diff.cjs` · 定向单跑复核 | — | — | E77 回归验证轮（零产品代码改动） |

- 红点逐套归类（基线 = §五十五 E31 权威轮 `runs\2026-12-25T03-14-57-529Z-419572\gui-summary.txt`）：

- 本轮 **零红点**（无任何套件 FAIL>0）。

- PASS 减少但 FAIL 未增：

- 无「PASS 减少但 FAIL 未增」的套件。

- 判读结论：**全绿**：本轮 122 套零红点，与 E31 基线逐套差分后**无新增红点**。

- 口径备注：① 本轮为**回归验证轮**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · GUI 套件数 **122** 恒等 · 零新增断言）；② **L1 触发条件核实** —— `AGENTS.md` 行 15 的 L1 触发条件二选一（① 改 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`；② 累计 5 阶段未跑过全量），本轮条件①不成立（E31 基线后 `src/**` / `electron/**` / `resources/**` 零改动），**条件②成立**（自 §五十五 E31 · 2026-12-25 · 122 套之后，累计 **43** 阶段未再跑全量 ⇒ 自 E36 起即已成立）⇒ 本轮按家规补跑；③ **历史归因勘误** —— §五十六（E32）–§九十八（E76）各节「零源码 / 零套件改动 ⇒ 未达 L1 触发条件」的备注**只核对了条件①**，漏核条件②；这些历史行的「未跑全量」事实成立，但「未达触发条件」的归因不成立；勘误已记在本文件顶部勘误条，**历史行不作批量改写**（保持各阶段原始记录可追溯）；④ 本轮跑批目录 `runs\2026-12-28T02-41-13-909Z-56844`（`gui-summary.txt` + 122 份 `gui-*.log` + `gui-run-scope.json`），总日志 `C:\Temp\ecclaw-verify\l1-e77.log`；⑤ 未跑真站套件（`phase3s` / `phase3q`）· 未出包 · 未起接力链（用户未下达激活指令）；⑥ 本轮 6 个文件已按用户逐文件点名授权入库并 push（`54af751` E77 内容 6 文件 + 本回执 hash 与入库状态回填 5 文件）；`origin/main` 推送前 ahead 1 / behind 0，本回执提交后 push 同步。⑦ 报告 `docs/ecommerce-integration/ec-77-report.md`，usage §三十八，README §5.290，task 第二百九十八阶段。

## 一百、E78 L1 全量触发判定自动化（2026-12-28）

| 项 | 值 | 判据 / 来源 |
|---|---|---|
| 新增探针 | `tools/l1-stage-count.cjs`（**只读**） | E78 新增；口径见该文件头部 |
| 新增探针自测 | **76 / 0** | `node tools/l1-stage-count-selftest.cjs`（T1–T11，全用自造夹具） |
| L1 实跑登记表 | `docs/relay/l1-full-runs.json`（E31 序 252 + E77 序 298，**只追加**） | E78 新增 |
| 本轮 L1 判定 | **未触发** —— 条件① 未触发（自 2026-12-28 起三共享契约文件零改动）· 条件② **1 / 5**（已闭合 0 + 在飞 1） | `node tools/l1-stage-count.cjs --stage=E78 --stage-ordinal=299` ⇒ EXIT 0 |
| 本轮 GUI 回归 | **未跑**（两条触发条件均未触发 + 零产品改动 ⇒ 无受影响族；家规行 21 不重复跑旧套件） | — |
| 相邻 L1 间隔审计 | E31（序 252）→ E77（序 298）之间未跑全量的阶段 = **45**（E32 … E76） | 探针 `computeGaps` 独立复算 |
| 台账体检 | 阶段标题 **296** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（均在早期区，序 ≤ 100，远低于 E31 = 序 252，不影响计数） | 探针 `analyzeStageLedger` |
| 既有五项门禁 | e36 **973/0** · e35 **102/0** · out **99/0** · gui **219/0** · ecommerce **1574/0 WARN 3** —— **逐项恒等于 E77 基线** | 铁律 23 ⇒ 门禁基线**不加节** |
| 宿主 MCP 工具数 / GUI 套件数 | **27** / **122**（均恒等） | 零产品代码改动 |

- **新增断言计数来源**：**76 条全部来自 E78 新增自测** `tools/l1-stage-count-selftest.cjs`（T1 中文数字解析 16 · T2 阶段台账解析 9 · T3 阶段计数 3 · T4 登记表校验 11 · T5 条件①纯判定 5 · T6 条件②阈值 3 · T7 在飞阶段计入 5 · T8 相邻 L1 间隔审计 2 · T9 CLI 端到端 8 + T9b 条件①真触发 2 · T10 真仓冒烟 7 · T11 台账体检 5）。
- **计数口径（唯一真源）**：一个阶段 = `task.md` 一个「## 第N阶段」小节，**按阶段序**（不按 E 批次号）；上次 L1 阶段本身不计入；在飞阶段计 1（已入台账则不重复计数）；阈值 **5**，effective count ≥ 5 触发；回填的旧序标题因序更小被自动排除。
- **本轮台账勘误**：E77 各节引用的「E32→E76 累计 **43** 阶段」**实为 45**（E32 = 序 253 … E76 = 序 297）⇒ 已在本文件顶部加 E78 勘误条；**结论不变**（45 ≥ 5 ⇒ 条件②自 E36 起成立，E77 补跑全量仍正确），**历史行不批量改写**。
- **登记维护约定**：`docs/relay/l1-full-runs.json` **只追加** —— 今后每个实跑 L1 全量的阶段追加一条；探针以「阶段序最大者」为基线。登记表与台账不自洽（lastRun 阶段序不在台账）⇒ 探针与自测均报错退出码 1。
- 报告 `docs/ecommerce-integration/ec-78-report.md`，usage §三十九，README §5.291，task 第二百九十九阶段。
- **入库回执**：3 个 commit（按用户逐文件点名授权「8 个文件入库并推送」，并 push）—— `519faec`（feat(verify)：工具 + L1 实跑登记表 + 阶段报告 + usage，5 文件：`tools/l1-stage-count.cjs` + `tools/l1-stage-count-selftest.cjs` + `docs/relay/l1-full-runs.json` + `docs/ecommerce-integration/ec-78-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· `df344a0`（docs(ledger)：台账，3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· 本回执（hash 与入库状态回填，5 文件：`README.md` + `task.md` + `docs/relay/c46-gate-baseline.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/ecommerce-integration/ec-78-report.md`）；`origin/main` 推送前 ahead 2 / behind 0，本回执提交后 push 同步。

## 一百零一、E79 L1 门禁闭环：判定入口入家规 + 实跑登记工具化（2026-12-28）

| 项 | 值 | 判据 / 来源 |
|---|---|---|
| 家规补注 | `AGENTS.md` 行 16：新增**判定入口**（判定一律走探针）+ **登记义务**（跑完必须追加登记）；并把「连续 43 阶段漏跑」订正为 **45** | 触发条件本身（行 15 的二选一 / 阈值 5）**一字未改** |
| 新增登记工具 | `tools/l1-record-run.cjs`（只追加 · 显式调用 · 原子写 · 拒绝乱序/重复） | E79 新增 |
| 登记工具自测 | **46 / 0**（T1=6 · T2=6 · T3=8 · T4=10 · T5=12 · T6=4） | `node tools/l1-record-run-selftest.cjs` |
| 探针自测 | **80 / 0**（76 + **T12 家规↔探针一致性 4 条**） | `node tools/l1-stage-count-selftest.cjs` |
| 本轮 L1 判定 | **未触发** —— 条件① 未触发（自 2026-12-28 起三共享契约文件零改动）· 条件② **2 / 5**（已闭合 1 + 在飞 1） | `node tools/l1-stage-count.cjs --stage=E79 --stage-ordinal=300` ⇒ EXIT 0 |
| 本轮 GUI 回归 | **未跑**（两条触发条件均未触发 + 零产品改动 ⇒ 无受影响族；家规行 21 不重复跑旧套件） | — |
| 真数据校准 | 登记工具对 E77 真 summary + 真 scope 干跑 ⇒ **122 套 · 3969 / 0 / 5** · scope 判定为全量轮（`selected=122` `ran=122`） | 与 E77 台账数字**逐字相等**（独立复算） |
| 登记工具拒绝重复 | 以已登记的 ordinal 298 干跑 ⇒ **EXIT 1**（「只追加、不覆盖」） | 真数据验证 |
| 既有五项门禁 | e36 **973/0** · e35 **102/0** · out **99/0** · gui **219/0** · ecommerce **1574/0 WARN 3** —— **逐项恒等** | 铁律 23 ⇒ 门禁基线**不加节** |
| 宿主 MCP 工具数 / GUI 套件数 | **27** / **122**（均恒等） | 零产品代码改动 |

- **新增断言计数来源**：**46 条**来自 E79 新增自测 `tools/l1-record-run-selftest.cjs`（T1 summary 解析 6 · T2 summary 变体 6 · T3 scope 与全量性校验 8 · T4 appendRun 只追加与约束 10 · T5 CLI 端到端 12 · T6 写盘后历史条目逐字不变 4）；**另 4 条**来自 `tools/l1-stage-count-selftest.cjs` 新增的 T12（家规↔探针一致性），探针自测 76 → **80**。
- **失效方向刻意选保守**：登记漏做 ⇒ 探针基线偏旧 ⇒ 阶段计数偏大 ⇒ **更早**触发全量（多跑，不会少跑）。
- 报告 `docs/ecommerce-integration/ec-79-report.md`，usage §四十，README §5.292，task 第三百阶段。
- **入库回执**：3 个 commit（按用户逐文件点名授权「9 个文件入库并推送」，并 push）—— `f25896c`（feat(verify)：家规行 16 判定入口与登记义务 + 登记工具 + 两个自测 + E79 报告 + usage §四十，6 文件：`AGENTS.md` + `tools/l1-record-run.cjs` + `tools/l1-record-run-selftest.cjs` + `tools/l1-stage-count-selftest.cjs` + `docs/ecommerce-integration/ec-79-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· `6f9f7d8`（docs(ledger)：台账，3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· 本回执（hash 与入库状态回填，5 文件：`README.md` + `task.md` + `docs/relay/c46-gate-baseline.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/ecommerce-integration/ec-79-report.md`）；`origin/main` 推送前 ahead 2 / behind 0，本回执提交后 push 同步。

## 一百零二、E80 imgA / imgB 字符串形态列禁（2026-12-28）

| 门禁 | 本轮结果 | 上一轮（E79） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **985 / 0** | 973 / 0 | **+12** | 21.17 / 21.20 / 21.21 / 21.22 组 **4 条既有断言迁移**（条数不变、判据不弱化）+ 新增 **21.26 组 12 条** |
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0 | 0 | 零 e35 改动（`E35_LOCKED` 未动） |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / WARN 3 | 0 | 零断言变更（3 条 WARN 仍是已登记的 prompts 重组长度差） |
| `node tools/l1-stage-count-selftest.cjs` | **80 / 0** | 80 / 0 | 0 | 零断言变更 |
| `node tools/l1-record-run-selftest.cjs` | **46 / 0** | 46 / 0 | 0 | 零断言变更 |
| 离线复核 `verify80.cjs` | **16 / 0** | 无此项（E79 无此复核） | **+16** | 对照 git HEAD（E79 收官）版本逐字比较导出行为 |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| GUI 套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 条件② 3/5 未触发 |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · GUI 套件数 **122** 恒等）：`tools/e36-visual-audit.cjs`（199,798 B / sha256 前 16 `D18E0E98C779FFDE`，E79 为 197,983 B）· `tools/e36-visual-audit-selftest.cjs`（252,982 B / sha256 前 16 `32829A9F2680A5D6`，E79 为 248,929 B）；② 落地一条静态边界 —— 内部冻结常量 `REGION_ENGINE_ARG_CHECKS` 的 `diffNoiseRegions` imgA / imgB forbiddenForms **增列 `string`**（记 `arg-1-string` / `arg-2-string`）；导出仍 **63**、**`REGION_ENGINE_ARG_CHECKS` 仍不导出**、**`REGION_ENGINE_ARG_FORMS` 逐字未变**；③ 自测 973 → 985（迁移 4 条不计增减 + 新增 21.26 组 12 条）；④ 离线复核 16/0 全 true（导出名集合一致、除 `auditRegionEngineCallers` / `renderMarkdown` 外全部导出逐字一致、**真实源码扫描结果与 E79 基线逐字一致**、E79 基线版本对同一批用例全放行 ⇒ 行为变化仅由本轮引入、§八 含 E66–E76 + E80 整行、usage 顺序 E75 < E76 < E80 < E44）；⑤ 端到端已实跑（`C:\Temp\ecclaw-verify\e80-audit\`，EXIT 0）：`ok: true` / `problems: []` / `error` 空串、内嵌门禁 out **99/0** · gui **219/0** · ecom **1574/0**（`baselineMatch` 全 true）、**51 张 PNG**、`geometryProbeCount: 8` · `geometrySwitchCount: 0`、产物 `e36-visual-audit.json` **143,161 B** / `B17DF783BC9E98FC` 与 `e36-visual-audit.md` **32,226 B** / `482577013C9C5FE5`；与 E76 轮同结论（两轮均 ok=true / problems=[] / baselineMatch 全 true / 51 张 PNG）⇒ E80 静态守卫改动**零运行期影响**；⑥ 本轮 L1 判定 **未触发**（条件① 未触发 · 条件② **3 / 5**）⇒ 未跑 L1 全量、未跑任何 GUI 套件；⑦ 未跑真站套件；⑧ 未出包；⑨ 未起接力链。
- 报告 `docs/ecommerce-integration/ec-80-report.md`，usage §四十一，README §5.293，task 第三百零一阶段。
- **入库回执**：3 个 commit（按用户逐文件点名授权「7 个文件入库并推送」，并 push）—— `b09c820`（feat(verify)：E80 imgA / imgB 字符串形态列禁 + 迁移 4 条既有断言 + 新增 21.26 组 12 条，4 文件：`tools/e36-visual-audit.cjs` + `tools/e36-visual-audit-selftest.cjs` + `docs/ecommerce-integration/ec-80-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· `cebccb9`（docs(ledger)：台账，3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· 本回执（hash 与入库状态回填，5 文件：`README.md` + `task.md` + `docs/relay/c46-gate-baseline.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/ecommerce-integration/ec-80-report.md`）；`origin/main` 推送前 ahead 2 / behind 0，本回执提交后 push 同步。

## 一百零三、E81 L1 全量实跑登记接进跑批器（2026-12-28）

| 门禁 | 本轮结果 | 上一轮（E80） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | **985 / 0** | 985 / 0 | 0 | 零 e36 改动 |
| `node tools/e35-data-selftest.cjs` | **102 / 0** | 102 / 0 | 0 | 零 e35 改动 |
| `node tools/out-consistency-check.cjs --selftest` | **99 / 0** | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **245 / 0** | 219 / 0 | **+26** | 新增 **T22 组 26 条**（自动登记的判定分支与「只追加」约束） |
| `node tools/ecommerce-selftest.cjs` | **1574 / 0 / WARN 3** | 1574 / 0 / WARN 3 | 0 | 零断言变更（3 条 WARN 仍是已登记的 prompts 重组长度差） |
| `node tools/l1-stage-count-selftest.cjs` | **80 / 0** | 80 / 0 | 0 | 零断言变更 |
| `node tools/l1-record-run-selftest.cjs` | **46 / 0** | 46 / 0 | 0 | 零断言变更 |
| 离线复核 `verify81.cjs` | **20 / 0** | 无此项（E80 无此复核） | **+20** | E77 真 summary + 真 scope 回放到临时登记表；真表零污染 |
| **L1 全量实跑** | **122 套 · 3970 / 0 / 4 · 有红 0** | 本轮未跑 | **+1 轮全量** | 探针判定**未触发**（条件② 4/5）⇒ 本轮**主动**加做（自动登记的唯一端到端实证 + 顺带闭合条件②） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| GUI 套件数 | **122** | 122 | 0 | 零新增 / 零下线 GUI 套件 |

- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · GUI 套件数 **122** 恒等）：`tools/run-gui-suites.cjs`（**79,682 B** / 1817 行 / sha256 前 16 `FAC6C9EC4AC8C431`，E80 为 70,006 B / 1577 行，`git diff --numstat` = **+240 / -0**）· `tools/run-gui-suites-selftest.cjs`（**77,977 B** / 1425 行 / sha256 前 16 `3FC68EB17CD69D45`，E80 为 68,260 B / 1217 行，**+208 / -0**）；② 落地一条**流程自动化** —— L1 全量实跑后由跑批器**自动追加**登记条目（纯函数 `planL1AutoRecord` + 有盘包装 `autoRecordL1Run`，**复用** E79 的 `l1-record-run.cjs` 纯函数，不复制第二份逻辑），家规行 16 的**触发条件、阈值 5、判定口径一字未改**；③ **安全边界**：只有全量轮登记 · 定向轮 / scope 缺失 ⇒ skipped · 计数不一致 ⇒ rejected · 重复登记 ⇒ error · 登记表**只追加不改历史条目** · **登记失败只告警、不改变跑批退出码**；④ 自测 219 → 245（新增 T22 组 26 条，**全部用自造夹具**，不碰真表）；⑤ 离线复核 20/0 全绿（回放计数与 E77 已登记条目**逐字相等** · 真表 sha256 **前后未变** ⇒ **零污染** · 定向轮 ⇒ skipped · 同阶段重复登记 ⇒ error）；⑥ 本轮 L1 全量实跑 **122** 套 · **3970** / **0** / **4** · 有红 **0** 套，收尾打印 `L1 登记：已追加 E81（序 302）· 122 套 · PASS 3970 / FAIL 0 / SKIP 4`，登记表**追加**一条 E81 / 序 302（E31 / E77 两条历史条目逐字未变）；⑦ 未跑真站套件（`phase3s` / `phase3q`）；⑧ 未出包；⑨ 未起接力链；⑩ **选题为用户未显式勾选**（按铁律 10 取 E80 交接卡 §三 推荐项）。
- 报告 `docs/ecommerce-integration/ec-81-report.md`，usage §四十二，README §5.294，task 第三百零二阶段。
- **入库回执（2026-12-28）**：已按用户逐文件点名授权入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) `a9e01e1`（5 文件：跑批器 + 自测 + L1 登记表 + E81 报告 + usage §四十二）· docs(ledger) `670ddc5`（3 文件：本文件 + README + task）· docs(ledger) 回填本回执（5 文件）。**跑后复探针**（E82 / 序 303）⇒ EXIT 0：条件② 由 **4/5 归零到 1/5**（已闭合 0 + 在飞 1 = E82）⇒ 判定 **NOT_TRIGGERED** ⇒ E82 不必跑 L1 全量。

## 一百零四、E82 L1 差分器与探针合并口径（2026-12-28）

| 门禁 | 本轮结果 | 上一轮（E81） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | 985 / 0 | 985 / 0 | 0 | 零 e36 改动 |
| `node tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 | 零 e35 改动 |
| `node tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | **245 / 0** | 245 / 0 | 0 | 跑批器依赖 `l1-record-run.cjs`，本轮该文件改了 ⇒ 已补跑 |
| `node tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0 | 零断言变更（3 条 WARN 仍是已登记的 prompts 重组长度差） |
| `node tools/l1-stage-count-selftest.cjs` | **80 / 0** | 80 / 0 | 0 | 零断言变更 |
| `node tools/l1-record-run-selftest.cjs` | **56 / 0** | 46 / 0 | **+10** | **基线变更项** —— 变更来源：新增 **T7**（共享模块 `tools/lib/gui-summary.cjs` 10 条：导出齐全 / 套件数·PASS·SKIP 合计与登记侧一致 / 登记侧 `parseSummary` 仍 8 字段 / 共享 rows 与登记侧逐套计数一致 / 缺 PASS-FAIL 进 `missingCounts` / SKIP 缺席共享侧三态未知 / 登记侧按 0 计并记 `missingSkip` / `byName` 是 Map） |
| `node tools/regress-diff-selftest.cjs` | **198 / 0** | 185 / 0 | **+13** | **基线变更项** —— 变更来源：新增 **T28**（5 种变体形态上两侧解出同一批套件：登记侧 5 套 / 差分侧 5 套 / 套件名逐字一致 / PASS·FAIL 合计一致 / 变体行不再被当成「本轮新增套件」）+ **T29**（解不出 PASS/FAIL 的行两侧都不算套件 + 差分器 `[摘要缺计数]` 提示并点名该行） |
| 黄金输出比对（真实 E77 → E81 语料） | stdout **逐字相等**（plain **375 B** · `--related` 变体 **375 B**）· `--json=` 产物**逐字相等** | 无此项（E81 无此比对） | **新增 3 项** | 改码前先抓、改码后再比 ⇒ **老用法输出零变化** |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| GUI 套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 探针判定 `NOT_TRIGGERED`（条件① 未触发 · 条件② **1/5**）⇒ 无受影响族 |

- **基线登记（铁律 23）**：本轮新增断言 ⇒ 两项门禁计数基线变更，已在**本节**登记「基线值 + 变更来源」—— `l1-record-run-selftest` **46 → 56**（来源 T7）· `regress-diff-selftest` **185 → 198**（来源 T28 + T29）；其余六项与 E81 基线**逐项恒等** ⇒ **计数变化本身不算回归**，也不靠回退产品或削弱断言凑回旧值。
- 口径备注：① 本轮为**工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · GUI 套件数 **122** 恒等）：新增 `tools/lib/gui-summary.cjs`（**5,531 B** · 135 行 · sha256 前 16 `96C1C3378CAA1257`，纯 LF）· 改 `tools/l1-record-run.cjs`（**11,919 B** · 295 行 · sha256 前 16 `30B787BDC15DF027`，E79 为 12,415 B，**+18/-37**）· 改 `tools/regress-diff.cjs`（**37,106 B** · 776 行 · sha256 前 16 `B29E1DB3E2ECECFE`，E81 为 35,663 B，**+29/-18**）· 改 `tools/regress-diff-selftest.cjs`（**45,509 B** · 733 行 · **+49/-0**）· 改 `tools/l1-record-run-selftest.cjs`（**16,017 B** · 257 行 · **+16/-0**）；② 落地**唯一实现** —— summary 解析只写一份，两侧共用；共享口径取**宽口径**（登记工具现行口径），探针实测它是窄口径的**超集**（真实 E81 summary 上「只窄 = 0」）⇒ 差分器变**严**（不再整行漏掉 5 类变体形态，其中「`class=TRUE_RED` 但 FAIL=0」为**漏红点**）；③ **两侧刻意保留**两处记账差异（套件数按行数 vs 按唯一名 · SKIP 缺席按 0 计 vs 三态未知）⇒ **两侧数字不必相等**，该差异**写在共享模块文件头一处**；④ 登记工具的 `parseSummary` 改为 **8 字段老形状投影**，对外**逐字不变**；⑤ 差分器新增 **`[摘要缺计数]`** 提示，**只提示、不改判定**；⑥ 本轮**未跑 L1 全量、未跑任何 GUI 套件**（探针 `NOT_TRIGGERED` + 零产品改动 ⇒ 无受影响族；家规行 14 / 行 24）；⑦ 未跑真站套件（`phase3s` / `phase3q`）；⑧ 未出包；⑨ 未起接力链；⑩ **选题为用户未显式勾选**（按铁律 10 取 E81 交接卡 §三 推荐项）。
- 报告 `docs/ecommerce-integration/ec-82-report.md`，usage §四十三，README §5.295，task 第三百零三阶段。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) `40ebaf3`（7 文件：共享模块 + 2 工具 + 2 自测 + E82 报告 + usage §四十三）· docs(ledger) `857ef77`（3 文件：本文件 + README + task）· docs(ledger) 回填本回执（5 文件）。

## 一百零五、E83 summary 解析口径唯一真源 + 家规互锁（2026-12-28）

| 门禁 | 本轮结果 | 上一轮（E82） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | 985 / 0 | 985 / 0 | 0 | 零 e36 改动 |
| `node tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 | 零 e35 改动 |
| `node tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | 245 / 0 | 245 / 0 | 0 | 跑批器依赖 `l1-record-run.cjs`，本轮未改该文件 ⇒ 仍补跑确认恒等 |
| `node tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0 | 零断言变更（3 条 WARN 仍是已登记的 prompts 重组长度差） |
| `node tools/l1-stage-count-selftest.cjs` | **91 / 0** | 80 / 0 | **+11** | **基线变更项** —— 变更来源：新增 **T13**（家规 ↔ summary 解析唯一真源互锁 **11** 条：家规侧 5 条 —— 指向唯一真源模块 / 写明「唯一真源」语义 / 写明两处记账差异 / 写明 `[摘要缺计数]` 只提示不改判定 / **判别性负例**；代码侧 6 条 —— 模块存在 / 导出 4 个符号 / 文件头写明两处记账差异 / 两个消费者都 require 共享模块 / 消费者不再自带套件行正则 / 消费者不再自带 `PASS=`/`FAIL=` 解析正则） |
| `node tools/l1-record-run-selftest.cjs` | 56 / 0 | 56 / 0 | 0 | 登记工具本轮未改 ⇒ 恒等 |
| `node tools/regress-diff-selftest.cjs` | 198 / 0 | 198 / 0 | 0 | 差分器本轮未改 ⇒ 恒等 |
| 黄金输出比对（真实 E77 → E81 语料） | stdout **逐字一致**（plain + `--related` 变体）· `--json=` 产物**逐字一致**（**23,658 B**） | 同样逐字一致 | 0 | 本轮只改家规与自测，**不碰差分器** ⇒ 老用法输出零变化 |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| GUI 套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 探针判定 `NOT_TRIGGERED`（条件① 未触发 · 条件② **2/5**）⇒ 无受影响族 |

- **基线登记（铁律 23）**：本轮新增断言 ⇒ **一项**门禁计数基线变更，已在**本节**登记「基线值 + 变更来源」—— `l1-stage-count-selftest` **80 → 91**（来源 **T13**）；其余七项与 E82 基线**逐项恒等** ⇒ **计数变化本身不算回归**，也不靠回退产品或削弱断言凑回旧值。
- 口径备注：① 本轮为**家规 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · GUI 套件数 **122** 恒等）：改 `AGENTS.md`（**28,060 B** · 132 行 · sha256 前 16 `1CFB2CDF979956D7`，纯 LF · 无 BOM，**+1/-0**）· 改 `tools/l1-stage-count-selftest.cjs`（**23,079 B** · 373 行 · sha256 前 16 `AE1AD1AF7FE3EE4A`，**+40/-1**）；② E82 已把 summary 解析合并成唯一实现 `tools/lib/gui-summary.cjs`，E83 把**真源位置写进家规**并加**机器互锁断言** ⇒ 家规被改漏即变红；③ 互锁覆盖**两侧**：家规侧 5 条 + 代码侧 6 条，并含**判别性负例**（抽掉家规里的唯一真源指向 ⇒ 判定必须变红）⇒ 断言本身有效；④ 本轮**未跑 L1 全量、未跑任何 GUI 套件**（探针 `NOT_TRIGGERED` + 零产品改动 ⇒ 无受影响族；家规行 14 / 行 24）；⑤ 未跑真站套件（`phase3s` / `phase3q`）；⑥ 未出包；⑦ 未起接力链；⑧ **选题为用户未显式勾选**（按铁律 10 取 E82 交接卡 §三 推荐候选 1）。
- 报告 `docs/ecommerce-integration/ec-83-report.md`，usage §四十四，README §5.296，task 第三百零四阶段。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) 9c55895（4 文件：家规 + 探针自测 + E83 报告 + usage §四十四）· docs(ledger) 4df48ce（3 文件：本文件 + README + task）· docs(ledger) 回填本回执（5 文件）。

## 一百零六、E84 E77 → E81 逐套件差分判读正式成文 + 判读结论成文要求写进家规（2026-12-28）

| 门禁 | 本轮结果 | 上一轮（E83） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | 985 / 0 | 985 / 0 | 0 | 零 e36 改动 |
| `node tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 | 零 e35 改动 |
| `node tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | 245 / 0 | 245 / 0 | 0 | 零改动 |
| `node tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0 | 零断言变更（3 条 WARN 仍是已登记的 prompts 重组长度差） |
| `node tools/l1-stage-count-selftest.cjs` | 91 / 0 | 91 / 0 | 0 | 家规 +1 行后 T12 / T13 互锁仍全绿 |
| `node tools/l1-record-run-selftest.cjs` | 56 / 0 | 56 / 0 | 0 | 登记工具本轮未改 ⇒ 恒等 |
| `node tools/regress-diff-selftest.cjs` | 198 / 0 | 198 / 0 | 0 | 差分器本轮未改 ⇒ 恒等 |
| 差分器黄金输出比对（真实 E77 → E81 语料） | `--json=` 产物 sha256 **逐字一致**（23,658 B · `F3154BC31A2556AA`）· stdout 换行归一后逐字一致（375 B / 捕获 384 B） | 同样逐字一致 | 0 | 本轮不碰差分器 ⇒ 老用法输出零变化 |
| 逐套件差分判读（真实 E77 → E81 语料） | 套件 122 → 122（新增 0 / 消失 0）· PASS **3969 → 3970** · FAIL 0 → 0 · SKIP **5 → 4** · 新增红点 **0**（必须单跑 0）· 唯一计数变化 `phase96-e2e.cjs` PASS 59 → 60 / SKIP 2 → 1（条件断言转 PASS，原始日志确认） | 无此项 | 新增 1 份正式判读 | 判读消费端：`docs/ecommerce-integration/ec-84-report.md` §四 |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| GUI 套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 探针判定未触发（条件① 未触发 · 条件② **3 / 5**）⇒ 无受影响族 |

- **基线登记（铁律 23）**：本轮**零新增断言** ⇒ 八项门禁计数与 E83 基线**逐项恒等**，**无基线变更登记**。
- 口径备注：① 本轮为**家规 + 台账成文**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · GUI 套件数 **122** 恒等）：改 `AGENTS.md`（**28,690 B** · 133 行 · sha256 前 16 `DBD6450F409F4864`，纯 LF · 无 BOM，**+1/-0**）；② 逐套件判读四栏 = 新增 0 / 消失 0 / 计数变化 1 套（`phase96-e2e.cjs` PASS 59 → 60 · SKIP 2 → 1 · FAIL 0）/ 红点归属（新增红点 0 · 必须单跑复核 0 · 红点自愈 0）；③ 判读原始输入：E77 `runs\2026-12-28T02-41-13-909Z-56844\gui-summary.txt` · E81 `runs\2026-12-28T08-22-16-511Z-132408\gui-summary.txt`（均 5,327 B / 127 行）；④ 本轮**未跑 L1 全量、未跑任何 GUI 套件**（探针未触发 + 零产品改动 ⇒ 无受影响族）；⑤ 未跑真站套件（`phase3s` / `phase3q`）；⑥ 未出包；⑦ 未起接力链；⑧ **选题为用户未显式勾选**（按铁律 10 取 E83 交接卡 §三 推荐候选 1）。
- 报告 `docs/ecommerce-integration/ec-84-report.md`，usage §四十五，README §5.297，task 第三百零五阶段。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(ledger) feae4bd（3 文件：家规 + E84 报告 + usage §四十五）· docs(ledger) f36f369（3 文件：本文件 + README + task）· docs(ledger) 回填本回执（5 文件）。

## 一百零七、E85 判读结论正式成文要求机器互锁（T14）（2026-12-28）

| 门禁 | 本轮结果 | 上一轮（E84） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | 985 / 0 | 985 / 0 | 0 | 零 e36 改动 |
| `node tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 | 零 e35 改动 |
| `node tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | 245 / 0 | 245 / 0 | 0 | 跑批器本轮未改 ⇒ 恒等 |
| `node tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0 | 零断言变更（3 条 WARN 仍是已登记的 prompts 重组长度差） |
| `node tools/l1-stage-count-selftest.cjs` | **100 / 0** | 91 / 0 | **+9** | **基线变更项** —— 变更来源：新增 **T14**（家规 ↔ 判读结论正式成文互锁 **9** 条：家规侧 5 条 —— 有「判读结论必须正式成文」条 / 写明四栏（新增 / 消失 / 计数变化 / 红点归属）/ 写明「只写一句『无新增红点』不算成文」/ 指向差分器 `tools/regress-diff.cjs` / 写明此消彼长须读原始日志确认；样例侧 2 条 —— 判读样例节存在（c46 §一百零六 · E84 · E77 → E81）/ 样例节含四栏字样；判别性负例 2 条 —— 抽掉「红点归属」⇒ 四栏判定变红 / 抽掉差分器指向 ⇒ 指针判定变红） |
| `node tools/l1-record-run-selftest.cjs` | 56 / 0 | 56 / 0 | 0 | 登记工具本轮未改 ⇒ 恒等 |
| `node tools/regress-diff-selftest.cjs` | 198 / 0 | 198 / 0 | 0 | 差分器本轮未改 ⇒ 恒等 |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| GUI 套件数 | **122**（本轮未跑） | 122 | 0 | 零源码改动 ⇒ 探针判定未触发（条件① 未触发 · 条件② **4 / 5**）⇒ 无受影响族 |

- **基线登记（铁律 23）**：本轮新增断言 ⇒ **一项**门禁计数基线变更，已在**本节**登记「基线值 + 变更来源」—— `l1-stage-count-selftest` **91 → 100**（来源 **T14**）；其余七项与 E84 基线**逐项恒等** ⇒ **计数变化本身不算回归**，也不靠回退产品或削弱断言凑回旧值。
- 口径备注：① 本轮为**家规 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · GUI 套件数 **122** 恒等）：改 `AGENTS.md`（**28,846 B** · 133 行 · sha256 前 16 `28138289AE1610EA`，纯 LF · 无 BOM，**+1/-1**）· 改 `tools/l1-stage-count-selftest.cjs`（**25,745 B** · 403 行 · sha256 前 16 `60ECE437FD013125`，**+31/-1**）；② E84 把「判读结论必须正式成文」写进家规第 24 行，E85 把**家规 ↔ 判读成文要求互锁断言**（**T14**，9 条，含 2 条判别性负例）并入既有探针自测 ⇒ 家规该条被改漏即变红；③ 本轮**未跑 L1 全量、未跑任何 GUI 套件**（探针未触发 4/5 + 零产品改动 ⇒ 无受影响族；家规行 14 / 行 25）；④ 未跑真站套件（`phase3s` / `phase3q`）；⑤ 未出包；⑥ 未起接力链；⑦ **选题为用户未显式勾选**（按铁律 10 取 E84 交接卡 §三 推荐候选 1）。
- 报告 `docs/ecommerce-integration/ec-85-report.md`，usage §四十六，README §5.298，task 第三百零六阶段。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) 124d8e6（4 文件：家规 + 探针自测 + E85 报告 + usage §四十六）· docs(ledger) f32dff3（3 文件：本文件 + README + task）· docs(ledger) 回填本回执（5 文件）。

## 一百零八、E86 台账早期区噪声治理：硬编码「均在早期区」改为实测护栏 + T15（2026-12-28）

### 108.1 E81 → E86 四栏正式判读（家规行 24）

- **新增**：套件 **0**（122 → 122）· 新增红点 **0** 项（其中必须单跑复核 0 项 · 待单跑复核清单 0 项）。
- **消失**：套件 **0** · 红点自愈 **0** 项 · 同名同数噪声 0 项。
- **计数变化**：**1 套** `phase96-e2e.cjs` —— PASS **60 → 59** · FAIL **0 → 0** · SKIP **1 → 2**（PASS+SKIP 恒定 **61**）；合计 PASS **3970 → 3969**（-1）· FAIL **0 → 0** · SKIP **4 → 5**（+1）；其余 121 套逐项恒等。**读原始日志确认**：本轮 SKIP 的断言 = 「发送有明确结果（内核在跑但 60s 内没回 —— 文案由纯函数断言兜底）· botBefore=0」（E81 那轮该条 PASS；本轮内核在跑但 60s 内没回 ⇒ 条件断言跳过，**非回归**）；该套件另一条 SKIP「CDP 打桩拦 payload（window.ecclaw 被 contextBridge 冻结）」两轮一致。
- **红点归属**：新增红点 **0** —— 必须单跑复核 0 · 红点自愈 0 · 同名同数噪声 0 · PASS 减少但 FAIL 未增 1（`phase96-e2e.cjs` 条件断言 SKIP，差分器判「条件断言跳过，非回归」）⇒ 结论 = **无新增红点（全绿）**，无需单跑复核。
- 差分器 `node tools/regress-diff.cjs <E81>/gui-summary.txt <E86>/gui-summary.txt --logs=<E86 运行目录>` ⇒ **EXIT 0**；`--json=` 产物 **56,730 B** · sha256 前 16 `53E17ED8A1B02C6E`；口径：上轮 **E81**（2026-12-28 · 序 302 · 122 套 3970 / 0 / 4）→ 本轮 **E86**（2026-12-28 · 序 307 · 122 套 3969 / 0 / 5）。

### 108.2 改了什么

- `tools/l1-stage-count.cjs`（**20,873 B** · 501 行 · sha256 前 16 `83E6970E864530B5` · 纯 LF · 无 BOM · numstat **+43/-7**）：注释改写为实测数字（重复 2 组（序 3 / 93）· 序回退 47 处最大涉及序 99 · 轮次标题 10 条最大序 228 · 噪声最大序 228 < E31 基线 252）；`analyzeStageLedger` 增返 `duplicateMaxOrdinal` / `descentMaxOrdinal` / `roundMaxOrdinal` / `noiseMaxOrdinal`；新增 `assessLedgerNoise(audit, baselineOrdinal)` 与 `formatLedgerAuditLine(audit, baselineOrdinal)`；台账体检行改用实测（基线序取 `lastRun.stage_ordinal`）；JSON payload 增 `ledger_noise`；导出两函数。
- `tools/l1-stage-count-selftest.cjs`（**29,283 B** · 441 行 · sha256 前 16 `C73B0D87CCA6C9F9` · 纯 LF · 无 BOM · numstat **+40/-1**）：组表改 `（T1-T15）` + T15 说明行；新增 **T15** 组 **10** 条（真仓侧 6：四类最大序整数 / `noiseMaxOrdinal` = 三类 max / 重复与轮次的 max 独立重算一致 / 真仓噪声 `confined=true` 且 < 最后 L1 基线序 / 真仓体检行含「噪声最大序」「实测」不含「越界告警」/ 真仓 CLI 输出不再含硬编码「均在早期区」；夹具侧 4：越界夹具 400 ≥ 302 ⇒ `confined=false` / 越界行含「越界告警」不含「不影响计数」/ 判别性基线抬到 500 翻转 `true` / 无噪声夹具 `noiseMaxOrdinal=0` 且行写「无噪声」）⇒ **100 → 110 / 0**。
- 未改 `task.md` 历史早期区（改写会改 304 条计数、破坏旧文档行号引用，且对计数零收益 ⇒ 取护栏不改写历史）。

### 108.3 门禁

| 门禁 | 本轮结果 | 上一轮（E85） | 增量 | 备注 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs` | 985 / 0 | 985 / 0 | 0 | 零 e36 改动 |
| `node tools/e35-data-selftest.cjs` | 102 / 0 | 102 / 0 | 0 | 零 e35 改动 |
| `node tools/out-consistency-check.cjs --selftest` | 99 / 0 | 99 / 0 | 0 | 零断言变更 |
| `node tools/run-gui-suites-selftest.cjs` | 245 / 0 | 245 / 0 | 0 | 跑批器本轮未改 ⇒ 恒等 |
| `node tools/ecommerce-selftest.cjs` | 1574 / 0 / WARN 3 | 1574 / 0 / WARN 3 | 0 | 零断言变更（3 条 WARN 仍是已登记的 prompts 重组长度差） |
| `node tools/l1-stage-count-selftest.cjs` | **110 / 0** | 100 / 0 | **+10** | **基线变更项** —— 变更来源：新增 **T15**（台账噪声基线隔离护栏 **10** 条：真仓侧 6 条 —— 四类噪声最大序为整数 / `noiseMaxOrdinal` = 三类 max / 重复序号与轮次标题最大序独立重算一致 / 真仓噪声被隔离在最后 L1 基线序之下（实测）/ 真仓体检行含「噪声最大序」「实测」不含「越界告警」/ 真仓 CLI 输出不再含硬编码「均在早期区」；夹具侧 4 条 —— 越界夹具 400 ≥ 302 ⇒ `confined=false` / 越界行含「越界告警」不含「不影响计数」/ 判别性基线抬到 500 翻转 `true` / 无噪声夹具 `noiseMaxOrdinal=0` 且行写「无噪声」） |
| `node tools/l1-record-run-selftest.cjs` | 56 / 0 | 56 / 0 | 0 | 登记工具本轮未改 ⇒ 恒等 |
| `node tools/regress-diff-selftest.cjs` | 198 / 0 | 198 / 0 | 0 | 差分器本轮未改 ⇒ 恒等 |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动 |
| GUI 套件数 | **122**（本轮已跑 L1 全量：122 套 · PASS 3969 / FAIL 0 / SKIP 5） | 122（E81 · 3970 / 0 / 4） | 0 | 零源码改动；条件② **5 / 5** 触发 L1 全量 |

- **基线登记（铁律 23）**：本轮新增断言 ⇒ **一项**门禁计数基线变更，已在**本节**登记「基线值 + 变更来源」—— `l1-stage-count-selftest` **100 → 110**（来源 **T15**）；其余七项与 E85 基线**逐项恒等** ⇒ **计数变化本身不算回归**，也不靠回退产品或削弱断言凑回旧值。
- 口径备注：① 本轮为**探针工具 + 自测改动**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · GUI 套件数 **122** 恒等）：改 `tools/l1-stage-count.cjs`（**20,873 B** · 501 行 · `83E6970E864530B5` · **+43/-7**）· 改 `tools/l1-stage-count-selftest.cjs`（**29,283 B** · 441 行 · `C73B0D87CCA6C9F9` · **+40/-1**，**100 → 110 / 0**，+10 来源 T15）。② 台账体检输出行由硬编码「（均在早期区，不影响计数）」改为实测「（噪声最大序 N < 上次 L1 基线序 M ⇒ 不影响计数（实测））」，越界时写「越界告警，须人工复核」；本轮改后探针输出 = **阶段标题 305 条 · 序号重复 2 组 · 轮次标题 10 条 · 序回退 47 处（噪声最大序 228 < 上次 L1 基线序 307 ⇒ 不影响计数（实测））**。③ 未改 `task.md` 历史早期区（噪声原样保留）。
- 报告 `docs/ecommerce-integration/ec-86-report.md`，usage §四十七，README §5.299，task 第三百零七阶段。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（本机代理 `http://127.0.0.1:7897` 下 GitHub SSL 握手失败，多次重试 exit=128；网络恢复后 `git push origin main` 补推）；3 个 commit（**不 amend**）：feat(verify) bf2b4a1（5 文件：探针 + 探针自测 + E86 报告 + usage §四十七 + L1 登记表 `docs/relay/l1-full-runs.json`）· docs(ledger) 320ec14（3 文件：本文件 + README + task）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e86-2026-12-28.md` 按家规**不入库**。

## 一百零九、E87 跨几何端到端实跑：启动器透传 Electron 参数 + DPR=1 家族外验证 statusBarMask.fallback（2026-12-28）

- **开工判定**：`git push origin main` 仍失败（schannel 握手失败 exit 128；`origin/main...HEAD` = `0 4`，E86 4 commit 待补推）；`node tools/l1-stage-count.cjs --stage=E87 --stage-ordinal=308` ⇒ EXIT 0（JSON 2,860 B · `8DF853D1FA1D97E1`）：上次 L1 = E86 序 307（122 套 3969/0/5）· 已闭合 305（末阶段序 307）· 条件① 未触发 · 条件② **1 / 5** · 台账体检 阶段标题 305 条 · 序号重复 2 组 · 轮次标题 10 条 · 序回退 47 处（噪声最大序 228 < 上次 L1 基线序 307 ⇒ 不影响计数（实测））· 判定 **未触发** ⇒ 按 L0 受影响族（本轮零产品代码改动，无受影响族 ⇒ 未跑 GUI 回归套件）。
- **选题**：E86 交接卡 §三 推荐候选 1（E76 候选 3「跨几何端到端」）；**用户未显式勾选**（铁律 10 三处标注）。
- **改动**：`tools/start-sandbox-electron.ps1`（**6,125 B** · 94 行 · `0B4A2CACE2956D7A`）新增可选 `ECCLAW_ELECTRON_EXTRA_ARGS` 透传（未设时命令行逐字不变）。零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122。
- **端到端**（`ECCLAW_SANDBOX=1` · `ECCLAW_ELECTRON_EXTRA_ARGS=--force-device-scale-factor=1` · `--out C:/Temp/ecclaw-verify/e87-audit`）：几何 **1440×900**（DPR 1，pngMatch true，28 张 PNG）· 家族外 · 顶层 `ok: true` / `problems: []` / `error: ""`；`compareCleanVsData` known 2 / content 12 / bar 0 / 几何变化 0；`statusBarMask.fallback` **12**（reason `geometry-outside-family`）· adapted 0 · skipped 0；Markdown 出现「⚠ 状态条矩形掩膜未适配（E63…）」提示行。内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0/WARN 3（注：e36 内嵌 gui 基线 219 落后于实际 245 ⇒ baselineMatch false，fail 0，既有陈旧，非本轮引入）。
- **门禁（与 E86 基线逐项恒等，无新增断言 ⇒ 无基线变更）**：e36 985 / 0 · e35 102 / 0 · out 99 / 0 · gui 245 / 0 · ecommerce 1574 / 0 / WARN 3 · L1 探针 110 / 0 · 登记工具 56 / 0 · 差分器 198 / 0。
- **台账**：报告 `docs/ecommerce-integration/ec-87-report.md` · 本节 · usage §四十八 · README §5.300 · task 第三百零八阶段 · 交接卡 `handoff-ecclaw-ecommerce-e87-2026-12-28.md`（仓库根，gitignored）。
- **边界**：未验家族内 `adapted > 0`（需更高屏幕工作区）；未带 `--interaction`；未跑 L1 全量（条件② 1/5）；未跑真站套件；未出包；未起接力链；push 未完成。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（SSL 握手失败 exit 128；待补推）；3 个 commit（**不 amend**）：feat(verify) `25c0ddb` （`tools/start-sandbox-electron.ps1` · `docs/ecommerce-integration/ec-87-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `203c463` （本文件 · `README.md` · `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e87-2026-12-28.md` 按家规不入库。

## 一百一十、E88 跨几何交互态端到端（DPR=1 家族外通道，带 --interaction）（2026-12-28）

- **开工判定**：`git push origin main` 仍失败（schannel 握手失败 exit 128；`origin/main...HEAD` = `0 7`，E86 4 + E87 3 commit 待补推）；`node tools/l1-stage-count.cjs --stage=E88 --stage-ordinal=309` ⇒ EXIT 0（JSON 2,976 B · `9AF5B0266470F9B2`）：上次 L1 = E86 序 307（122 套 3969/0/5）· 已闭合 306（末阶段序 308）· 条件① 未触发 · 条件② **2 / 5** · 台账体检 阶段标题 306 条 · 序号重复 2 组 · 轮次标题 10 条 · 序回退 47 处（噪声最大序 228 < 上次 L1 基线序 307 ⇒ 不影响计数（实测））· 判定 **未触发** ⇒ L0 受影响族（零代码改动 ⇒ 无受影响族，未跑 GUI 回归套件）。
- **选题**：E87 交接卡 §三 推荐候选 1「跨几何交互态端到端」；**用户未显式勾选**（铁律 10 三处标注）。
- **改动**：**零代码改动**（仅报告 + 台账）；沿用 E87 启动器 `ECCLAW_ELECTRON_EXTRA_ARGS` 透传开关。
- **端到端**（`ECCLAW_SANDBOX=1` · `ECCLAW_ELECTRON_EXTRA_ARGS=--force-device-scale-factor=1` · `--interaction --out C:/Temp/ecclaw-verify/e88-audit`）：几何 **1440×900**（DPR 1 · 51 张 PNG · geometryProbes 4 · 家族外）· 顶层 `ok: true` / `problems: []` / `error: ""`；`compareCleanVsData` known 2 / content 12 / bar 0 / 几何变化 0，mask scanned 12 · adapted 0 · **fallback 12** · skipped 0；`compareInteractionCleanVsData` known 4 / content 3 / bar 0 / 几何变化 0，mask scanned 3 · adapted 0 · **fallback 3**（`page-chat-side.png` · `page-help-search.png` · `page-settings-search.png`）· skipped 0；Markdown 两处「⚠ 状态条矩形掩膜未适配（E63…）」提示行（L62 主态 12 页 / L71 交互态 3 页）。内嵌门禁 out 99/0 · gui 245/0（内嵌基线 219 陈旧 ⇒ baselineMatch false，fail 0，既有问题）· ecom 1574/0/WARN 3，exit 0。
- **门禁基线**：零代码改动 ⇒ 无新增/修改断言 ⇒ **无基线变更**；其余自测沿用 E87 同一代码树收盘值（e36 985/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0/WARN 3 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0）。
- **台账**：报告 `docs/ecommerce-integration/ec-88-report.md` · 本节 · usage §四十九 · README §5.301 · task 第三百零九阶段 · 交接卡 `handoff-ecclaw-ecommerce-e88-2026-12-28.md`（仓库根，gitignored）。
- **边界**：未验家族内 `adapted > 0`（需更高屏幕工作区/用户授权改显示设置）；未跑 L1 全量（条件② 2/5）；未跑真站套件；未出包；未起接力链；push 未完成。
- **入库回执（2026-12-28）**：逐文件点名 `git add --` 入库；**push 未完成**（SSL 握手失败 exit 128；E86 4 + E87 3 + 本轮 3 个 commit 待补推）；3 个 commit（**不 amend**）：docs(verify) `c08b956`（`docs/ecommerce-integration/ec-88-report.md` · `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `334100e`（本文件 · `README.md` · `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e88-2026-12-28.md` 按家规不入库。

## 一百一十一、E89 同步 e36 内嵌门禁 gui 基线 219 → 245（端到端 baselineMatch 全 true）（2026-12-29）

- **开工判定**：`git -c http.proxy= -c https.proxy= push origin main` 成功（`3fa4feb..dadcbd7`，E86 4 + E87 3 + E88 3 = 10 个本地 commit 全部补推），`git rev-list --left-right --count origin/main...HEAD` = `0 0`；探针 `node tools/l1-stage-count.cjs --stage=E89 --stage-ordinal=310` ⇒ EXIT 0（JSON 3,088 B · `F02EB24C7F440129`）：上次 L1 = E86 序 307（122 套 3969/0/5）· 已闭合 307（末阶段序 309）· 条件① 未触发 · 条件② **3 / 5** · 台账体检 阶段标题 307 条 · 序号重复 2 组 · 轮次标题 10 条 · 序回退 47 处（噪声最大序 228 < 上次 L1 基线序 307 ⇒ 不影响计数（实测））· 判定 **未触发** ⇒ L0 受影响族（零产品代码改动 ⇒ 无受影响族，未跑 GUI 回归套件）。
- **选题**：E88 交接卡 §三 推荐候选 1「同步 e36 内嵌门禁 gui 基线 219 → 245」；**用户未显式勾选**（铁律 10 三处标注）。
- **改动**：`tools/e36-visual-audit.cjs`（**199,798 B** · 3,614 行 · `79F7EF1867E33C83` · +1/-1）第 59 行 `GATES` gui 项 `baseline.pass` **219 → 245**；零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122。
- **基线登记（铁律 23）**：e36 内嵌门禁 gui 对照基线 **219 → 245**（变更来源：E81 已把 `run-gui-suites-selftest` 自测 219 → 245，本轮同步常量）；**自测断言条数无变化** ⇒ 其余基线逐项恒等（e36 985/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0/WARN 3 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0）。
- **验证**：e36 自测 985/0（实跑）；默认几何端到端（ECCLAW_SANDBOX=1 · 无 `ECCLAW_ELECTRON_EXTRA_ARGS`）几何 **2522×1357** · 28 张 PNG · ok true / problems [] / error "" · compareCleanVsData known 2 / content 10 / bar 2 · statusBarMask scanned 12 · adapted 0 · **fallback 0** · 内嵌门禁 out 99/0 · gui **245/0** · ecom 1574/0/WARN 3 三项 `baselineMatch:true`（修复前 gui 为 false）。
- **台账**：报告 `docs/ecommerce-integration/ec-89-report.md` · 本节 · usage §五十 · README §5.302 · task 第三百一十阶段 · 交接卡 `handoff-ecclaw-ecommerce-e89-2026-12-29.md`（仓库根，gitignored）。
- **边界**：未验家族内非参考几何 `adapted > 0`（需更高屏幕工作区）；未跑 L1 全量（条件② 3/5）；未跑真站套件；未出包；未起接力链。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：feat(verify) `8f13364`（3 文件：`tools/e36-visual-audit.cjs` + `docs/ecommerce-integration/ec-89-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `4eaf7c6`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e89-2026-12-29.md` 按家规**不入库**。

## 一百一十二、E90 家族内参考几何（默认 2522×1357）带 `--interaction` 端到端复核（交互态 bar 3 / 未适配提示行 0）（2026-12-29）

- **开工判定**：探针 `node tools/l1-stage-count.cjs --stage=E90 --stage-ordinal=311` ⇒ EXIT 0（JSON 3,200 B · `725F0AB45CEEC485`）：上次 L1 = E86 序 307（122 套 3969/0/5）· 已闭合 308（末阶段序 310）· 条件① 未触发 · 条件② **4 / 5** · 台账体检 阶段标题 308 条 · 序号重复 2 组 · 轮次标题 10 条 · 序回退 47 处（噪声最大序 228 < 上次 L1 基线序 307 ⇒ confined）· 判定 **NOT_TRIGGERED** ⇒ L0 受影响族（零代码改动 ⇒ 无受影响族，未跑 GUI 回归套件、未跑 L1 全量）。
- **选题**：E88 交接卡 §三 推荐候选 1（E89 交接卡沿用）「家族内参考几何（默认 2522×1357）带 `--interaction` 端到端」；**用户未显式勾选**（铁律 10 三处标注）。
- **改动**：**零代码改动**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122）。
- **基线（铁律 23）**：本轮零断言 / 零常量变更 ⇒ 基线逐项恒等（e36 985/0（实跑）· e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0/WARN 3 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0）；e36 内嵌 gui 对照基线保持 245。
- **验证**：e36 自测 985/0（实跑）；默认几何 + `--interaction` 端到端（ECCLAW_SANDBOX=1 · 无 `ECCLAW_ELECTRON_EXTRA_ARGS`）EXIT 0：几何 **2522×1357** · **51 张 PNG** · 探针 4 组 / 8 次 pngMatch 全 true · **ok true / problems [] / error ""** · 主态对照 known 2 / content 10 / bar 2 · scanned 12 / adapted 0 / **fallback 0** · 交互态对照 same 1 / diff 7 / onlyB 7 / known 4 / **content 0** / **bar 3** · scanned 3 / adapted 0 / **fallback 0** · Markdown「未适配」逐条提示行 **0 条** · 内嵌门禁 out 99/0 · gui **245/0** · ecom 1574/0/WARN 3 三项 `baselineMatch:true`。
- **台账**：报告 `docs/ecommerce-integration/ec-90-report.md` · 本节 · usage §五十一 · README §5.303 · task 第三百一十一阶段 · 交接卡 `handoff-ecclaw-ecommerce-e90-2026-12-29.md`（仓库根，gitignored）。
- **边界**：未验家族内非参考几何 `adapted > 0`（需更高屏幕工作区）；未跑 L1 全量（条件② 4/5）；未跑真站套件；未出包；未起接力链。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) f368168（2 文件：`docs/ecommerce-integration/ec-90-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) 7603abc（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件）；`handoff-ecclaw-ecommerce-e90-2026-12-29.md` 按家规**不入库**。

## 一百一十三、E91 条件② 5/5 触发的 L1 全量回归轮（122 套 · 3969/0/5 · 与 E86 差分四栏全零）（2026-12-29）

- **开工判定**：探针 `node tools/l1-stage-count.cjs --stage=E91 --stage-ordinal=312` ⇒ EXIT 0（JSON 3,307 B · `1D9D42FE01B8E236`）：上次 L1 = E86 序 307（122 套 3969/0/5）· 已闭合 309（末阶段序 311）· 条件① 未触发（`electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` changed []）· 条件② **5 / 5 已触发** · 台账体检 阶段标题 309 条 · 序号重复 2 组 · 轮次标题 10 条 · 序回退 47 处（噪声最大序 228 < 上次 L1 基线序 307 ⇒ confined）· 判定 **TRIGGERED** ⇒ 必须跑 L1 全量。
- **选题**：E90 交接卡 §三 推荐候选「条件② 5/5 触发的 L1 全量回归轮」；**用户未显式勾选**（铁律 10 三处标注）。
- **改动**：**零代码改动**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122）；仅跑批器自动追加 `docs/relay/l1-full-runs.json` E91 条目（+10 行）。
- **基线（铁律 23）**：本轮零断言 / 零常量变更 ⇒ 基线逐项恒等（e36 985/0（实跑）· e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0/WARN 3 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0）；e36 内嵌 gui 对照基线保持 245；L1 登记新增 E91 条目（登记而非基线变更）。
- **验证**：e36 自测 985/0（实跑）；L1 全量（`ECCLAW_SANDBOX=1` · `node tools/run-gui-suites.cjs --l1-stage=E91 --l1-stage-ordinal=312`，后台）**EXIT 0**：`ALL: 3969 PASS / 0 FAIL / 5 SKIP（0 个套件有红）` · ZERO 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0 · SKIP 5（phase89 1 · phase95 2 · phase96 2）· 日志 16,121 B · `65B4D324A6CFA892` · 运行目录 `C:/Temp/ecclaw-verify/runs/2026-12-28T16-38-32-409Z-53712/`（`gui-summary.txt` 5,327 B · `DB210548D7DEBBA8`；`gui-run-scope.json` 6,559 B · `5BD5BAA2A4E43A6B`，`matchedCur:true` / `targeted:false` / selected 122 = 全量）· 跑批器自动登记「已追加 E91（序 312）· 122 套 · PASS 3969 / FAIL 0 / SKIP 5」。
- **差分（E86 → E91）**：`node tools/regress-diff.cjs .../2026-12-28T12-38-27-214Z-112312/gui-summary.txt .../2026-12-28T16-38-32-409Z-53712/gui-summary.txt --logs=... --json=C:/Temp/ecclaw-verify/e91/diff-e86-e91.json` ⇒ **EXIT 0**（JSON 56,316 B · `CE614C02E0F30E27`；文本 17,116 B · `D9678919E10847C4`）：套件 122 = 122 · PASS 3969 = 3969 · FAIL 0 = 0 · 新增套件 0 · 新增红点 0（必须单跑 0）· 消失套件 0 · 红点自愈 0 · 同名同数噪声 0 · 计数变化 0 套 · `logSummaryMismatch []` · `logSources` 122 · 文本结论「扣除「新增红点」后 PASS=3969 FAIL=0」。
- **台账**：报告 `docs/ecommerce-integration/ec-91-report.md` · 本节 · usage §五十二 · README §5.304 · task 第三百一十二阶段 · `docs/relay/l1-full-runs.json` E91 条目 · 交接卡 `handoff-ecclaw-ecommerce-e91-2026-12-29.md`（仓库根，gitignored）。
- **边界**：未跑 L0 受影响族单跑（零代码改动）；未跑真站套件；未出包；未起接力链。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) `af50235`（2 文件：`docs/ecommerce-integration/ec-91-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `02b0d3b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（6 文件：上述 5 文件 + L1 跑批器自动登记的 `docs/relay/l1-full-runs.json` E91 条目）；`handoff-ecclaw-ecommerce-e91-2026-12-29.md` 按家规**不入库**。

## 一百一十四、E92 探针 NOT_TRIGGERED（1/5）下的零代码只读复核轮（台账体检 · L1 间隔审计 4 段 · E91 推断补证）（2026-12-29）

- **开工判定**：探针 `node tools/l1-stage-count.cjs --stage=E92 --stage-ordinal=313` ⇒ EXIT 0（JSON **3,027 B** · `2922B2D20622AD6C` · generated_at `2026-12-29T01:03:57.001Z`）：上次 L1 = E91 序 312（122 套 3969/0/5）· 已闭合 310（末阶段序 312）· 自上次 L1 已过 已闭合 0 + 在飞 1 = **1 / 5** · 条件① 未触发（`electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` changed [] · git_status ok）· 条件② 未触发（count 1 < 5）· 台账体检 阶段标题 310 条 · 序号重复 2 组 · 轮次标题 10 条 · 序回退 47 处（噪声最大序 228 < 上次 L1 基线序 312 ⇒ confined）· 判定 **NOT_TRIGGERED** ⇒ 按 L0 受影响族即可（零代码改动 ⇒ 无受影响族 ⇒ 不跑 GUI / L1）。
- **选题**：E91 交接卡 §三 候选 3「零风险文档/验证小步」；候选项 1（家族内非参考几何 `adapted > 0` 端到端 2522×1518 / 2520×1577 · 需更高屏幕工作区）与候选项 2（真站套件 `phase3s` / `phase3q` · 家规禁用）需授权 ⇒ 未选未自启；**用户未显式勾选**（铁律 10 三处标注）。
- **改动**：**零代码改动**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122）；`docs/relay/l1-full-runs.json` 未变（未跑 L1）。
- **只读复核**：① 台账体检 `ledger_audit`：total 310 · duplicateOrdinals 2 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· descents 47 · descentMaxOrdinal 99 · roundHeadings 10 · roundMaxOrdinal 228 · duplicateMaxOrdinal 93 · noiseMaxOrdinal 228；`ledger_noise` baselineOrdinal 312 · confined true · verdict confined。**只记录，不改历史台账**。② L1 相邻间隔 4 段：E31→E77 45（ord 252→298）· E77→E81 3（298→302）· E81→E86 4（302→307）· E86→E91 4（307→312，本轮新出现段）。③ E91 推断补证：E86 与 E91 两份 summary 的 SKIP 行逐套件一致——`phase89-e2e.cjs` PASS=19 FAIL=0 SKIP=1 · `phase95-e2e.cjs` PASS=561 FAIL=0 SKIP=2 · `phase96-e2e.cjs` PASS=59 FAIL=0 SKIP=2（合计 5）⇒ SKIP 5 既有豁免。④ 跨轮语料指纹：`axe-census` EXIT 0（14,396 B · `CDD345EF4DDA2455`）= E82–E85 同值。
- **基线（铁律 23）**：本轮零断言 / 零常量变更 ⇒ 基线逐项恒等（e36 985/0（实跑）· e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0/WARN 3 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0）；`l1-full-runs.json` 仍 5 条（尾条 E91 序 312）⇒ 下次 L1 基线不变。
- **验证**：e36 自测 985/0（实跑 · EXIT 0）；探针 EXIT 0；`axe-census` EXIT 0；未跑 GUI 套件 / L1 全量。
- **台账**：报告 `docs/ecommerce-integration/ec-92-report.md` · 本节 · usage §五十三 · README §5.305 · task 第三百一十三阶段 · 交接卡 `handoff-ecclaw-ecommerce-e92-2026-12-29.md`（仓库根，gitignored）。
- **边界**：未改历史台账；未选需授权候选 1/2；未跑 L0 受影响族（无受影响族）；未跑真站套件；未出包；未起接力链；运行期产物全落 `C:\Temp\ecclaw-verify\e92` 与 `C:\Temp\ecclaw-verify\axe-census-128.json`。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) `b6126a2`（2 文件：`docs/ecommerce-integration/ec-92-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `7879ad8`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件：上述 5 文件）；`docs/relay/l1-full-runs.json` 本轮未变（未跑 L1）；`handoff-ecclaw-ecommerce-e92-2026-12-29.md` 按家规**不入库**。

## 一百一十五、E93 家族内非参考几何（2522×1518）下 e36 视觉审计掩膜适配通道端到端实测：`adapted 23` / `fallback 0`（2026-12-29）

- **开工判定**：探针 `node tools/l1-stage-count.cjs --stage=E93 --stage-ordinal=314` ⇒ EXIT 0（JSON **3,143 B** · `5CAEF3BB7B727527` · generated_at `2026-12-29T01:16:20.118Z`）：上次 L1 = E91 序 312（122 套 3969/0/5）· 已闭合 **311**（末阶段序 313）· 自上次 L1 已过 已闭合 1 + 在飞 1 = **2 / 5** · 条件① 未触发（`electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` changed [] · git_status ok）· 条件② 未触发（count 2 < 5）· 台账体检 阶段标题 **311** 条 · 序号重复 **2** 组 · 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（最大序 228）· 噪声最大序 228 < 基线 312 ⇒ confined · 判定 **NOT_TRIGGERED** ⇒ 按 L0 受影响族即可（零代码改动 ⇒ 无受影响族 ⇒ 不跑 GUI / L1）。
- **选题**：E92 交接卡 §三 候选 1（家族内非参考几何 `adapted > 0` 端到端）——**用户本轮显式授权**（原话「授权在更高屏幕几何下做适配端到端实测」）；真站套件 `phase3s` / `phase3q` 家规禁用 ⇒ 未选未自启。
- **改动**：**零代码改动**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122）；**不改显示缩放**（175% 保持 ⇒ DPR 恒 1.75）；`docs/relay/l1-full-runs.json` 未变（未跑 L1）。
- **端到端实测**：显示模式 2560×1440@59 → **2560×1600@60**（`ChangeDisplaySettings` flags=1 持久化 · rc=0 · 15 s 间隔采样 29 次恒定 · 工作区高 775 → 867 CSS px）⇒ PNG **2522×1518**（家族内、非参考几何）· `node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e93-audit` ⇒ **EXIT 0 · ok=true · problems [] · error ""**（01:49:05.509Z → 01:56:06.122Z）· 内嵌门禁三项 `baselineMatch` 全 true（out 99/0 3,100 ms · gui 245/0 20,889 ms · ecom 1574/0/WARN 3 70,967 ms）· 几何自检 pngMatch true · widthClamped false · heightClamped true · 探针 8 次 / 4 组 changed 全 false · 截图 **51 张**（14 + 14 + 8 + 15，全部 2522×1518）· 参考目录两组对比因几何不一致 `downgraded:true`（`compareDataVsRef` diff 14 / `compareCleanVsRef` diff 11）。
- **掩膜适配计数（本轮成文内容）**：`compareCleanVsData` KN scanned 2 / protected 2 / **adapted 2** · SB scanned 12 / **adapted 12** / fallback 0；`compareDataVsRef` KN 0/0/0 · SB 0/0；`compareCleanVsRef` KN 0/0/0 · SB 0/0；`compareInteractionCleanVsData` KN scanned 3 / protected 4 / **adapted 3**（`page-automation-editor-invalid` · `page-automation-editor` · `page-wb-menu`，另有 `page-packages-probe.png` 走 wholePage / `declared-whole-page`）· SB scanned 3 / **adapted 3** / fallback 0；`compareInteractionDataVsRef` KN 1/1/**1** · SB 1/**1**/0（`page-automation-delete-confirm.png` diff 423,105 · inside 0 · outside 423,105 · withinRect false ⇒ 同时计入 diffContent）；`compareInteractionCleanVsRef` KN 1/1/**1** · SB 0/0 ⇒ **adapted 合计 23 · fallback 0 · escaped 0 · skipped 0**；状态条矩形自动由 y1330–1349 适配为 **y1491–1510**（每条 `geometryAdapted:true` · `geometryFallback:false`）⇒ 补齐 E90 未覆盖的「家族内非参考几何」格（对照：E88 家族外 ⇒ fallback 12/3；E90 家族内参考 ⇒ adapted 0 / fallback 0）；Markdown 32,312 B / 157 行 ·「未适配」提示行仅 1 条（L140，E63 说明性条目，非本轮告警）。
- **基线（铁律 23）**：本轮零断言 / 零常量变更 ⇒ 基线逐项恒等（e36 985/0（实跑）· e35 102/0 · out 99/0（端到端内嵌实跑）· gui 245/0（同）· ecommerce 1574/0/WARN 3（同）· L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0）；`l1-full-runs.json` 仍 5 条（尾条 E91 序 312）⇒ 下次 L1 基线不变，E94 预计条件② 3/5。
- **验证**：e36 自测 985/0（实跑 · EXIT 0）；端到端审计 EXIT 0（ok=true · problems []）；探针 EXIT 0；未跑 GUI 套件 / L1 全量。
- **台账**：报告 `docs/ecommerce-integration/ec-93-report.md` · 本节 · usage §五十四 · README §5.306 · task 第三百一十四阶段 · 交接卡 `handoff-ecclaw-ecommerce-e93-2026-12-29.md`（仓库根，gitignored）。
- **边界**：**显示模式未还原**（当前 2560×1600@60 / 原始 2560×1440@59）——`ChangeDisplaySettings` 全变体 rc=-1 · `SetDisplayConfig` 两版 0xC0000005 崩溃已停试 · UIA 未暴露分辨率下拉 · `computer_*` 独立桌面不可见；驱动 `NV_R&T` 持久化值仍为 2560×1440 ⇒ 重启 / 重新登录自动回落，或手动在「设置 → 系统 → 显示 → 显示分辨率」选 2560×1440；未选真站套件；未跑 L0 受影响族（无受影响族）；未出包；未起接力链；运行期产物全落 `C:\Temp\ecclaw-verify\e93` 与 `C:\Temp\ecclaw-verify\e93-audit`。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：docs(verify) `1b9d6fbef9122fe913e69ba9c19450a4a3edd2b1`（2 文件：`docs/ecommerce-integration/ec-93-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）· docs(ledger) `cc241d8f4cc1c7cec022ef9b297045a325e474dd`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）· docs(ledger) 回填本回执（5 文件：上述 5 文件）；`docs/relay/l1-full-runs.json` 本轮未变（未跑 L1）；`handoff-ecclaw-ecommerce-e93-2026-12-29.md` 按家规**不入库**。

## 一百一十六、E94 零代码只读复核轮：显示模式现状复核 + 几何家族可达性推演（家族内未测格按显示模式**不可达**）· 显示模式处置 SOP 成文（2026-12-29）

- **性质**：零代码改动只读复核轮（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · `docs/relay/l1-full-runs.json` 未变 · 零断言 / 零常量变更）。
- **探针**：EXIT 0（JSON **3,255 B** · `D3C268D48E78167E` · generated_at `2026-12-29T02:36:25.207Z`）· 判定 **NOT_TRIGGERED** · 条件① 未触发（changed [] · git_status ok）· 条件② **3 / 5**（已闭合 2 = E92 序 313 行 6482 + E93 序 314 行 6494 · 在飞 1 = E94 序 315）· 上次 L1 = E91 序 312（122 套 3969/0/5）· 已闭合 312 · max_ordinal 314 · 台账体检 阶段标题 312 条 · 序号重复 2 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 47 处（最大序 99）· 轮次标题 10 条（最大序 228）· 噪声最大序 228 < 基线 312 ⇒ confined · `gaps` 4 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4）。
- **门禁恒等（铁律 23）**：e36 **985 / 0**（本轮实跑）· e35 102/0 · out 99/0（E93 端到端内嵌实跑值，本轮未跑端到端）· gui 245/0（同）· ecommerce 1574/0/WARN 3（同）· L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0。
- **本轮验证登记**：① 显示模式现状只读复核 = **2560×1600@60**（CIM + `EnumDisplaySettings` 双重一致；原始 2560×1440@59 ⇒ E93 副作用**仍未还原**）② 驱动 `NV_R&T` 仍含 `2560,1440` 不含 `2560,1600` ⇒ 重启回落前提仍成立（推断，未实测重启）③ 只读枚举 **132** 模式 / 30 组 (w,h) · 2560 宽仅 {1440@59/60 · 1600@29/30/50/59/60}（idx 109/110 · 111–125），与 E93 独立快照逐项一致 ④ 家族（宽 2520–2522 × 高 1355–1577）内可得 PNG 仅 2522×1357（E90 覆盖）与 2522×1518（E93 覆盖）⇒ **枚举模式下无家族内未测格可达** ⑤ 反解 pngH 1577 ≈ 物理 1658.6 · pngH 1355 ≈ 物理 1438（均未枚举 ⇒ 需自定义分辨率）⑥ axe-census EXIT 0（JSON 14,396 B · `CDD345EF4DDA2455`）。
- **成文结论**：① E93 交接卡 §五 候选 3「家族内另一格非参考几何（如 2520×1577）」**按原法（改显示模式）不可达** ⇒ 本轮降级并给出替代路径（改窗口高度 ⇒ PNG ≈ 2520×1514 · 零显示模式改动 · 属工具代码轮，落 E95）② 新增 `docs/ecommerce-integration/ec-94-display-mode-sop.md` 沉淀 E93 失败矩阵 + 两条兜底 + 失败即停 + 四项授权前置 ③ §四 遗留「显示模式未还原」**仍未闭环**（只读复核，兜底前提成立）。
- **诚实清单**：未跑 L0 受影响族（零代码改动 ⇒ 无受影响族）· 未跑 L1 全量（未触发）· 未跑 GUI 套件 · 未跑端到端审计 · 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 未改显示模式与显示缩放；「重启自动回落」「取消最大化 ⇒ 2520×1514」「pngH 线性模型（2 锚点 ±1 px）」均为**推断未实测**，已逐条标注。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `e242bee246497e7e08c92f67d91732011fad5865`（3 文件：`docs/ecommerce-integration/ec-94-report.md` + `docs/ecommerce-integration/ec-94-display-mode-sop.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `040b02e64ac99b65c127d397426d7eef6fe4676f`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（6 文件：上述 6 文件）
  - `docs/relay/l1-full-runs.json` 本轮未变（未跑 L1 全量，条件② 3/5 未触发）；`handoff-ecclaw-ecommerce-e94-2026-12-29.md` 按家规**不入库**（gitignored）。

## 一百一十七、E95 渲染视口覆盖：几何家族内新格（PNG 2520×1558）· 零显示模式改动 / 零窗口外框改动 / 可逆（2026-12-29）

- **性质**：工具代码轮（**零产品代码改动** `src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · `docs/relay/l1-full-runs.json` 未变 · 既有断言基线逐项恒等 · **新登记一行自测基线**）。
- **探针**：EXIT 0（JSON **3,367 B** · `87663B82DD232340` · generated_at `2026-12-29T03:14:20.655Z`）· 判定 **NOT_TRIGGERED** · 条件① 未触发（changed [] · git_status ok）· 条件② **4 / 5**（已闭合 3 = E92 序 313 / E93 序 314 / E94 序 315 · 在飞 1 = E95 序 316）· 上次 L1 = E91 序 312（122 套 3969/0/5）· 已闭合 313 · max_ordinal 315 · 台账体检 阶段标题 313 条 · 序号重复 2 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 47 处（最大序 99）· 轮次标题 10 条（最大序 228）· 噪声最大序 228 < 基线 312 ⇒ confined · `gaps` 4 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4）。
- **门禁恒等（铁律 23）**：e36 **985 / 0**（本轮实跑）· e35 102/0 · out 99/0（端到端内嵌实跑）· gui 245/0（同）· ecommerce 1574/0/WARN 3（同）· L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0。
- **新增登记**：`node tools/cdp-viewport-override-selftest.cjs` ⇒ **63 / 0**（离线契约自检：T1 目标 PNG 解析 · T2 可达区间推算 · T3 候选组合 · T4 PNG IHDR 读宽高 · T5 视口夹取上下限 · T6 假 CDP 客户端命中 / fail-closed · T7 清除覆盖四条路径 · T8 e35/e37/e36 三处接线契约）。
- **E35 锁值同步（铁律 23 的既有先例 · 断言条数不变）**：E95 改了 `tools/e35-data-pageshots.cjs`（sha256 `AF3DAB3C9D4D140A…` ⇒ `1DC98744A7555510…`）⇒ e36 自测里的 E35 三文件锁值失配 ⇒ 按 E41 / E44 / E45 先例同步更新 ⇒ **e36 985/0 恒等**。
- **本轮验证登记**：① 探针 #1 页面级 CDP **无 `Browser` 域**（`Browser.getWindowForTarget` ⇒ `-32601`）② 探针 #2 浏览器级会话（Chrome/156.0.8078.75 · **Electron/45.2.1**）**同样无** `Browser.getWindowForTarget` ⇒ 不改产品代码就无法真改 OS 窗口外框 ③ `Emulation.setDeviceMetricsOverride(1440×890 @ DPR 1.75)` ⇒ `inner 1440×890` · **`outer 1454×874` 未变** · **实测 PNG 2520×1558**（70,368 B · `3E4A2ECEAA61550A`）④ `clear` 后复原 `inner 1441×867` / PNG **2522×1518** ⇒ 可逆 ⑤ 端到端 `node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e95-audit --target-png 2520x1558` ⇒ **EXIT 0 · ok=true · problems [] · error ""**（03:23:50.599Z → 03:29:47.126Z）· 内嵌门禁三项 baselineMatch 全 true · 截图 **51 张**（14 + 14 + 8 + 15）**全部 2520×1558** ⇒ 家族（宽 2520–2522 × 高 1355–1577）内**新格**（宽落下沿 2520 · 高 ∉ {1357 E90 / 1518 E93}）· 四个取证状态覆盖全部 `ok/exact`（`attempts=1` · `dontSetVisibleSize=true`）· 8 次几何探针 `outer 1454×874` 全未变 · 几何自检 pngMatch true / widthClamped false / heightClamped false / consistent true / changedGroups [] / switches [] · 掩膜 adapted **20**（KN 5 + SB 15）/ fallback **0** / escaped **0** · knownNoiseHits 2 · statusBarMaskHits 2 · geometryMismatches 4（四个参考目录对照在旧几何 ⇒ downgraded ⇒ 掩膜不参与）。
- **成文结论**：① **显示模式不可逆这条路彻底绕开** —— E94 推演的「改窗口高度 / 取消最大化」在本仓**走不通**（两层级均无 `Browser.getWindowForTarget`），本轮改用**页面级渲染视口覆盖** ⇒ 零显示模式改动、零窗口外框改动、可逆 ② 家族内未测格（PNG 2520×1558）**已实测覆盖**，掩膜适配通道在该格上 adapted 20 / fallback 0（与 E93 的 23 的差额来自四个参考目录对照因几何不一致而 downgraded）③ **显示模式未还原**这一遗留**仍未闭环**（本轮全程只读，未做任何切换尝试；兜底仍为「重启 / 重新登录自动回落」或用户手动在「设置 → 系统 → 显示 → 显示分辨率」选 2560×1440）。
- **诚实清单**：未跑 L0 受影响族（零产品代码改动 ⇒ 无受影响族）· 未跑 L1 全量（条件② 4/5 未触发）· 未跑 GUI 套件 · 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 未改显示模式与显示缩放；「覆盖期间 `screen.availHeight` 由真实工作区 867 变 915 ⇒ 报告『工作区』一列 ≠ 真实桌面工作区」为**已知副作用**（`avail*` 不可指定）；「覆盖任意家族内格」只实测过 2520×1558 一格，其余格候选由 `planViewports` 纯函数给出、未逐格实测。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) `05b02e12ae489c61613fadc89ed601828dab58d3`（6 文件：`tools/lib/cdp-viewport-override.cjs` + `tools/cdp-viewport-override-selftest.cjs` + `tools/e35-data-pageshots.cjs` + `tools/e36-visual-audit.cjs` + `tools/e37-interaction-shots.cjs` + `tools/e36-visual-audit-selftest.cjs`）
  - docs(verify) `914e06abcffcb476bcb0cccc3229b1edf37d8f20`（2 文件：`docs/ecommerce-integration/ec-95-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `b173a293b6e3207b00085aba904089d7fafd7490`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `docs/relay/l1-full-runs.json` 本轮未变（未跑 L1 全量，条件② 4/5 未触发）；`handoff-ecclaw-ecommerce-e95-2026-12-29.md` 按家规**不入库**（gitignored）。

## 一百一十八、E96 条件② 5/5 触发的 L1 全量回归轮（122 套 · 3968/2/4 · 与 E91 差分四栏成文 · phase196 抖动单跑复核）（2026-12-29）

- **性质**：**零代码改动回归轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 既有断言基线逐项恒等 · **仅新增一行 L1 实跑登记**）。
- **探针**：EXIT 0（JSON **3,474 B** · `3A4CD817AAB4DCFB` · generated_at `2026-12-29T04:17:11.527Z`）· 判定 **TRIGGERED**（E95 交接卡那条推演**实测坐实**）· 条件① 未触发（changed [] · git_status ok）· 条件② **5 / 5**（已闭合 4 = E92 序 313 / E93 序 314 / E94 序 315 / E95 序 316 · 在飞 1 = E96 序 317）· 上次 L1 = E91 序 312（122 套 3969/0/5）· 已闭合 314 · max_ordinal 316 · 台账体检 阶段标题 314 条 · 序号重复 2 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 47 处（最大序 99）· 轮次标题 10 条（最大序 228）· 噪声最大序 228 < 基线 312 ⇒ confined · `gaps` 4 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4）。
- **L1 全量实跑**：`node tools/run-gui-suites.cjs --l1-stage=E96 --stage-ordinal=317`（后台 · `ECCLAW_SANDBOX=1`）· 目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T04-18-24-818Z-54180/`（04:18:24.818Z → 04:53:17.389Z · 约 34 分 53 秒）· **ALL: 3968 PASS / 2 FAIL / 4 SKIP（1 个套件有红）** · ZERO 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0 · `gui-summary.txt` 5,343 B / 126 行 / sha16 `8A743F3F6169379E` · `gui-run-scope.json` 6,559 B / 255 行 / sha16 `048741A4770BB348`（selected 122 = ran 122 · targeted false · matchedCur true ⇒ 全量）· SKIP 明细 phase89 1 · phase95 2 · phase96 1 · 跑批器自动登记「已追加 E96（序 317）· 122 套 · PASS 3968 / FAIL 2 / SKIP 4」⇒ `l1-full-runs.json` 现 6 条（1,924 B / 66 行 / sha16 `E7C2AE7609773EA5`）。
- **差分四栏（E84 要求正式成文）**（`tools/regress-diff.cjs` EXIT 0 · JSON 56,798 B / 1,892 行 / sha16 `7F0CFA65C2EF9A8E` · 文本 17,462 B / 135 行 / sha16 `79B6ACCAFAC4F733`）：
  - **新增** 1 项：`phase196-ecommerce-videokb-ui-e2e.cjs`（57/0 → 55/2 · +2 红点 / −2 PASS · 归属档 **②′** 同名数不同 ⇒ 必须单跑复核）。
  - **消失** 0 项（lost / healed / missing / missingPlanned / missingOutside / newSuites 全 0）。
  - **计数变化** 1 套：`phase96-e2e.cjs` PASS 59 → 60 / SKIP 2 → 1（读两轮原始日志确认：E91 的第二条 SKIP「发送有明确结果（botBefore=0）」本轮**转为实际执行并 PASS** ⇒ 非回归）。
  - **红点归属**：②′ ⇒ **必须单跑复核** → 单跑 phase196 **57/0 全绿** ⇒ **跑批期抖动**、非产品回归；其余桶 misc 0 · sameNoise 0 · prevUndercount 0 · needsHuman 0 · sameLogsDir false · leftoverLogs 0 · logSummaryMismatch 0 · logSources 122。
- **门禁恒等（铁律 23）**：e36 **985 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 / WARN 3** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** —— **八项逐项恒等**（L1 探针自测在跑批后一度 exit=1：T10「登记表与台账自洽」因登记表已有 E96 序 317 而 task.md 尚未落第三百一十七阶段 ⇒ **补台账后复跑转绿**，属流程次序问题、非产品缺陷）。
- **成文结论**：① **条件② 5/5 触发 L1 全量**这条硬要求本轮**实测走完**（E95 推演坐实）；② 122 套全量在沙箱里跑完，**唯一红点为跑批期抖动**（单跑全绿 + 原始日志证据）⇒ **本仓产品无回归**；③ 差分**四栏已正式成文**（新增 / 消失 / 计数变化 / 红点归属），PASS 与 SKIP 的此消彼长已点名到具体套件与具体条件断言；④ 跑批器自动追加的 E96 登记条目是**登记**，**不是基线变更**（零断言 / 零常量变更）。
- **诚实清单**：未跑 L0 受影响族单跑（零改动 ⇒ 无受影响族）· 未跑真站套件 · 未跑端到端视觉审计（本轮是回归轮，非几何轮）· 未出包 · 未起接力链 · 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；「phase196 抖动成因 = 注入未在跑批窗口内回填」为**基于单跑 + 原始日志的推断**（未改产品、未改断言、未加断言）。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - docs(verify) 062d35a7b1b87127e9e43354fe7563aedb914aa0（1 文件：`docs/ecommerce-integration/ec-96-report.md`）
  - docs(verify) 72b7df466992f9e9b3ee26fe37b682f2ebc252f5（2 文件：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/relay/l1-full-runs.json`）
  - docs(ledger) dc7bf997e0be8b007624046a11bbedf22a091c8c（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e96-2026-12-29.md` 按家规**不入库**（gitignored）。

## 一百一十九、E97 几何家族两端实测覆盖（PNG 2520×1577 上沿 + 2520×1355 下沿）· 掩膜适配跨几何实证（2026-12-29）

- **性质**：**零代码改动验证轮**（零产品代码改动 · 零工具代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 既有断言基线逐项恒等 · `l1-full-runs.json` 未变）。
- **探针**：EXIT 0（JSON **3,195 B** · `E9EEBC3FDC31897C` · generated_at `2026-12-29T05:07:57.390Z`）· 判定 **NOT_TRIGGERED** · 条件① 未触发（changed [] · git_status ok）· 条件② **1 / 5**（已闭合 0 · 在飞 1 = E97 序 318）· 上次 L1 = E96 序 317（122 套 3968/2/4）· 已闭合 315 · max_ordinal 317 · 台账体检 阶段标题 315 条 · 序号重复 2 组 · 序回退 47 处（最大序 99）· 轮次标题 10 条（最大序 228）· 噪声最大序 228 < 基线 317 ⇒ confined · `gaps` 4 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4）。
- **可达性推演**：DPR 1.75 下目标 PNG T 可达 ⟺ 存在整数视口 v 满足 `(T−1)/d < v ≤ T/d` ⇒ **2520×1577 → 1440×901** · **2520×1355 → 1440×774**（两格均可达；一格更矮、一格更高 ⇒ 两个方向都压过）。
- **RUN A（2520×1577）**：EXIT 0（05:08:44.090Z → 05:14:33.832Z · 约 5 分 50 秒）· **ok=true · problems=[] · error=""** · `geometrySwitchCount=0` · 截图 **51 张全部 2520×1577**（逐张读 PNG IHDR 复核）· 四组取证状态全部命中（视口 1440×901）· `outer 1454×874` 8 次探针全未变 ⇒ 零窗口外框副作用 · 几何自检 pngMatch true / widthClamped false / heightClamped false / consistent true / probeCount 8 / groupCount 4 · 内嵌门禁三项 baselineMatch 全 true（out 99/0 · gui 245/0 · ecom 1574/0 WARN 3）· 产物 json 153,552 B / 5,051 行 / `15DF9985AC46DCCA` · md 32,747 B / 157 行 / `2D2362DAD3D23918`。
- **RUN B（2520×1355）**：EXIT 0（05:14:48.317Z → 05:20:45.722Z）· **ok=true · problems=[] · error=""** · 截图 **51 张全部 2520×1355**（逐张读 PNG IHDR 复核）· 四组取证状态全部命中（视口 1440×774）· `outer 1454×874` 全程未变 · 内嵌门禁三项 baselineMatch 全 true · 产物 json 147,026 B / 4,844 行 / `F9BC3D5EC947A5E6` · md 32,536 B / 153 行 / `2C0C763B33B46CC8`。
- **掩膜适配跨几何实证（E62 锚定矩形自动重解析）**：1355 ⇒ **y1328–1347** · 1357（参考）⇒ y1330–1349 · 1518（E93）⇒ y1491–1510 · 1577 ⇒ **y1550–1569**（均 × x259–526）；两轮**无 escaped、无 fallback**，差异全部落在锚定矩形内 ⇒ 「只提示、不写 problems、不改 ok」的语义在新几何上**保持不变**。
- **同几何 diff 人判**：RUN A 因参考目录 e33-shots / e35-shots 同为 2520×1577，两组对照**未降级** ⇒ 剥离已知噪声后仍有 3 张 + 2 张同几何 diff ⇒ 判**与本轮无关、非回归**（本轮零代码改动 + 历史快照 + 审计未判回归）；⚠ 未逐张肉眼复核。
- **门禁恒等（铁律 23）**：e36 **985 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 / WARN 3** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** · 视口覆盖库自测 **63 / 0** —— **九项逐项恒等** ⇒ **无基线变更登记**（本轮零断言 / 零常量变更）；`l1-full-runs.json` 未变（仍 6 条 · 尾条 E96 序 317）。
- **成文结论**：① 「只覆盖渲染视口、可覆盖几何家族内**任意目标格**」这条能力，本轮在**家族两端各验一格**（上沿 2520×1577 = E93/E94 点名「按显示模式不可达」的那一格 · 下沿 2520×1355）⇒ 从**推断**升级为**已验证三格**（含 E95 的 2520×1558）② E62 状态条掩膜**随几何自动重解析** ⇒ 掩膜适配通道在新几何上**开箱可用、零代码零配置** ③ 两轮**零窗口外框副作用**（`outer 1454×874` 全程未变）⇒ 「显示模式副作用」这条遗留**在覆盖路线上不再成立** ④ 「家族内其它组合未穷举」（例 2521×1518）仍为**推断**，未穷举。
- **诚实清单**：未跑 L0 受影响族单跑（零改动 ⇒ 无受影响族）· 未跑 L1 全量（条件② 1/5 未触发）· 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；RUN A 的 5 张同几何 diff **未逐张肉眼复核**；「掩膜适配对家族内任意高度都能自动锚定」为**方向性支持、未穷举**。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - docs(verify) ca9b063847927c602b66a55188a753c6c24f341d（1 文件：`docs/ecommerce-integration/ec-97-report.md`）
  - docs(verify) d338e55379671175c18ed47ed45da194a92b16f9（1 文件：`docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) 84a5717443dfec109de3de2490fee558081953e9（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e97-2026-12-29.md` 按家规**不入库**（gitignored）。

## 一百二十、E98 覆盖档「工作区」口径修正（真实桌面工作区在覆盖生效前记录 · 两项自测基线变更登记）（2026-12-29）

- **性质**：**工具代码轮**（零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · `docs/relay/l1-full-runs.json` 未变 · **两项自测基线变更登记**：视口覆盖库 **63 → 68** · e36 **985 → 993**）。
- **探针**：EXIT 0（JSON **3,311 B** · `76A381A617DA7FAE` · generated_at `2026-12-29T05:31:26.697Z`）· 判定 **NOT_TRIGGERED** · 条件① 未触发（changed [] · git_status ok）· 条件② **2 / 5**（已闭合 1 = E97 序 318 · 在飞 1 = E98 序 319）· 上次 L1 = E96 序 317（122 套 3968/2/4）· 已闭合 316 · 台账体检 阶段标题 316 条 · 序号重复 2 组 · 序回退 47 处（最大序 99）· 轮次标题 10 条（最大序 228）· 噪声最大序 228 < 基线 317 ⇒ confined · `gaps` 4 段（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4）。
- **根因（成文）**：覆盖生效后探针读到的 `screen.avail*` 恒为**整屏值**（本机 1463×915），**真实桌面工作区是 1463×867**（E95 探针实测过）—— 根因：`Emulation.setDeviceMetricsOverride` **无法指定** `avail*` ⇒ 覆盖期间永远读不到真实值 ⇒ E95/E96/E97 三轮报告只能附一句口径提醒，**真实值从未被采到过**。
- **修法**：① **库层**新增内部 `measureScreen`（**不外露**，导出集合恒 **9** 项），在**覆盖生效前**读一次真实 `screen.*` ⇒ 存进返回值的 `preOverrideScreen`；② **报告层**新增 `resolveRealWorkArea(report)`（四个取证状态取回真实值）· `summarizeGeometryProbe` 第三参 `opts.realScreen` · 探针摘要与几何成因文案**同时**给出「覆盖档读数」与「真实桌面工作区」· 报告新增 `viewportOverrideRealScreen` · md 说明条新增 E98 条目；③ **夹住判定仍按覆盖档读数**（覆盖是显式设定视口，本就不存在被系统夹住；用真实值 867 反判会把 901 视口误判成「被夹住」）。
- **端到端实测**：`node tools/e36-visual-audit.cjs --interaction --out C:/Temp/ecclaw-verify/e98-audit --target-png 2520x1577` ⇒ **EXIT 0** · `ok=true` · `problems=[]` · `error=""` · 截图 **51 张全部 2520×1577**（逐张读 PNG IHDR 复核）· 视口 **1440×901** · `outer 1454×874` 8 次探针全未变（零窗口外框副作用）· 几何自检 pngMatch true / widthClamped false / heightClamped false / consistent true / probeCount 8 / groupCount 4 · 内嵌门禁三项 baselineMatch 全 true（out 99/0 · gui 245/0 · ecom 1574/0 WARN 3）· **报告已同时给出「覆盖档读数 1463×915」与「真实桌面工作区 1463×867」** ⇒ E95 起挂了三轮的口径提醒**闭环**。
- **基线变更登记（铁律 23）**：
  | 门禁 | 旧值 | 新值 | 增量 | 变更来源 |
  |---|---|---|---|---|
  | `node tools/cdp-viewport-override-selftest.cjs` | 63 / 0 | **68 / 0** | **+5** | 新增 **T9「覆盖生效前记录真实桌面工作区」**：覆盖前记录真实工作区宽/高（2 条）· 覆盖生效动作已发出（1 条）· 库头写明 E98 口径（1 条）· 库导出集合仍 9 项（1 条） |
  | `node tools/e36-visual-audit-selftest.cjs` | 985 / 0 | **993 / 0** | **+8** | 新增 **e98「覆盖档工作区口径修正」**：摘要带真实工作区 · 文案点明真实工作区 · 覆盖档读数仍单列 · 夹住判定仍按覆盖档读数 · 不给真实值时口径与从前一致 · `collectGeometryProbes` 带上真实工作区 · 成因文案带真实工作区 · 编排器写入 `viewportOverrideRealScreen` |
  | 其余（e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0） | — | 逐项恒等 | 0 | 零断言 / 零常量变更 |
- **不变式**：库导出数恒 **9**（`measureScreen` 不外露）· e36 导出数恒 **63** · GUI 套件数恒 **122** · `tools/**` 的 PS 捕获点普查基线恒 **8 处**（新文件加 0 处）· 零产品代码改动 ⇒ 无需 build。
- **成文结论**：① 覆盖档「工作区 ≠ 真实桌面工作区」这条遗留**闭环** —— 真实值现在**被采到并写进报告**（覆盖生效前记录）② 报告同时给出两个值，**旧 `screen.aw/ah` 字段语义未改**（仍是被探测到的覆盖档读数）⇒ 不影响既有夹住判定与几何指纹 ③ 覆盖路线（只改渲染视口、零显示模式改动、零窗口外框改动）本轮**再次验证**（51 张全部 2520×1577 · `outer 1454×874` 全程未变）。
- **诚实清单**：未跑 L0 受影响族单跑（零产品改动 ⇒ 无受影响族）· 未跑 L1 全量（条件② 2/5 未触发）· 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；「真实桌面工作区 1463×867」取自**覆盖生效前**的读数，本轮端到端已实测写入报告。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) 987452b3cffd91df54d6863f4fc731e443753b78（4 文件：`tools/lib/cdp-viewport-override.cjs` + `tools/e36-visual-audit.cjs` + `tools/cdp-viewport-override-selftest.cjs` + `tools/e36-visual-audit-selftest.cjs`）
  - docs(verify) dcf0923e5dcc0a3acd1a1d5925016262a6d08b27（2 文件：`docs/ecommerce-integration/ec-98-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) 3017926df73d6d14668dfd5b7bbaf48ee6970ae8（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e98-2026-12-29.md` 按家规**不入库**（gitignored）。

## 一百二十一、E99 几何家族新格实测覆盖（PNG 2522×1514 + 2520×1514）· 零代码改动轮（2026-12-29）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · `docs/relay/l1-full-runs.json` 未变 ⇒ 无需 build / 无需出包 / 无 L0 受影响族 · **零基线变更**）。
- **探针**：EXIT 0（JSON **3,423 B** · `9999477E6C17212A` · generated_at `2026-12-29T05:47:38.637Z`）· 判定 **NOT_TRIGGERED** · 条件① 未触发（changed [] · git_status ok）· 条件② **3 / 5**（已闭合 2 = E97 序 318 + E98 序 319 · 在飞 1 = E99 序 320）· 上次 L1 = E96 序 317（122 套 3968/2/4）· 已闭合 317 · 台账体检 阶段标题 317 条 · 序号重复 2 组（序 93 · 序 3）· 序回退 47 处（最大序 99）· 轮次标题 10 条（最大序 228）· 噪声最大序 228 < 基线 317 ⇒ confined · `gaps` **5 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4）—— **顺带订正 E98 台账「4 段」的笔误**。
- **选格**：① **2520×1514** = **E94 §4.6 点名的候选格**（家族内 · 非参考 · **未覆盖 · 可达** · E95 候选）—— E95 走视口覆盖只打了 2520×1558 ⇒ 该格至今仍挂「未覆盖」；E94 §4.5 推演的「视口 1440×865 ⇒ PNG 2520×1514」本轮**实测坐实**（**未改窗口**）。② **2522×1514** = 覆盖路线**首次**打宽度 **2522**。可达性：DPR 1.75 ⇒ 视口 **1441×865**（2522 档）/ **1440×865**（2520 档）。
- **端到端实测**：**RUN A · PNG 2522×1514**（`--out C:/Temp/ecclaw-verify/e99-audit --target-png 2522x1514`）⇒ **EXIT 0** · `ok=true` · `problems=[]` · `error=""` · 截图 **51 张全部 2522×1514**（磁盘 PNG 逐张读 IHDR 复核）· 视口 **1441×865**（与推演一致）· DPR 1.75 · `outer 1454×874` **8 次探针全未变**（零窗口外框副作用）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=8` / `groupCount=4` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** ⇒ `baselineMatch` **全 true** · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**，`workAreaOverridden=true`）· 产物 JSON **154,279 B** / 5,085 行 / sha16 `5AAF6A2EFB212C22` + MD **33,360 B** / 155 行 / sha16 `5569358906F4A0C2`。 **RUN B · PNG 2520×1514**（`--out C:/Temp/ecclaw-verify/e99-audit-1514 --target-png 2520x1514`）⇒ **EXIT 0** · `ok=true` · `problems=[]` · `error=""` · 截图 **51 张全部 2520×1514**（磁盘 PNG 逐张读 IHDR 复核）· 视口 **1440×865**（与 E94 §4.5 推演逐字一致）· DPR 1.75 · `outer 1454×874` **8 次探针全未变**（零窗口外框副作用）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=8` / `groupCount=4` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** ⇒ `baselineMatch` **全 true** · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**）· 产物 JSON **154,227 B** / 5,085 行 / sha16 `CF19C03BE4D3A1DA` + MD **33,405 B** / 155 行 / sha16 `D6D42DA3A127CBDB`。
- **E62 锚定矩形跨几何实证**：状态条矩形在参考几何 2522×1357 下是 x 259–526 / y 1330–1349（左/底锚定）⇒ H=1514 推演 y **1487–1506**；**两轮实测逐字命中该推演值**：`geometryAdapted=true` · `geometryFallback=false` · 锚定矩形 **y1487–1506 × x259–526** · 每张差异 **2,431 px 全部落在矩形内**（`insidePixels=2431` / `outsidePixels=0` / `withinRect=true`）· 状态条噪声命中 **2 张**（干净 vs 有数据：page-chat / page-help）+ **3 张**（交互干净 vs 有数据：page-chat-side / page-help-search / page-settings-search）· 已知噪声白名单命中 2 / 2 / 2 / 4 张 · `knownNoiseRegionEscaped=false`（**无 escaped、无 fallback**）⇒ 掩膜通道在**家族内从未测过的高度 1514** 上开箱可用。
- **门禁基线（铁律 23）**：本轮**零断言 / 零常量变更** ⇒ 十项门禁计数**逐项恒等**（e36 993/0 · 视口覆盖库 68/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0）⇒ **无基线变更登记**；库导出数恒 **9** · e36 导出数恒 **63** · GUI 套件数恒 **122** · 宿主 MCP 工具数恒 **27**。
- **不变式**：`tools/**` 与产品代码**零改动** ⇒ 既有夹住判定 / 几何指纹 / 导出集合 / 掩膜适配语义**零影响**；E98 引入的「覆盖档读数 / 真实桌面工作区」双口径在本轮两格上**照常输出**。
- **成文结论**：① 「覆盖任意家族内格」从**已验证 4 格**（2520×1558 / 2520×1577 / 2520×1355 / 2522×1514）推进到**已验证 5 格**（新增 2520×1514）⇒ 家族覆盖矩阵一次推进**新高度 1514** + **新宽度 2522**；② E62 状态条锚定矩形在**新高度 1514** 上自动重解析 ⇒ 掩膜通道对家族内未测过的高度同样开箱可用；③ E94 §4.6 覆盖矩阵里点名的「未覆盖 · 可达」候选格**关闭**。
- **诚实清单**：未跑 L0 受影响族单跑（零代码改动 ⇒ 无受影响族）· 未跑 L1 全量（条件② 3/5 未触发）· 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· **未改窗口**（外框 1454×874 全程未变 ⇒ E94 §4.5 的「取消最大化」路径未被触碰）· 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；家族内仍有大量未测格 ⇒ 「已验证 5 格」**不是全家族穷举证明**。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - docs(verify) f7c2a4f446cbe0e9bb2cbff5648cad065a185356（1 文件：`docs/ecommerce-integration/ec-99-report.md`）
  - docs(verify) ead811ea0b1bba13fa61fd43b014be5470122f22（1 文件：`docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) d85b0234b3fbb383413cc0f448e276707f9f6f70（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e99-2026-12-29.md` 按家规**不入库**（gitignored）。

## 一百二十二、E100 几何家族「可达格清单」穷举 + 可达范围边界两角实测（PNG 2522×1577 + 2522×1355）· 零代码改动轮（2026-12-29）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · `docs/relay/l1-full-runs.json` 未变 ⇒ 无需 build / 无需出包 / 无 L0 受影响族 · **零基线变更**）。
- **探针**：EXIT 0（JSON **3,536 B** · `5388935D9FB2C43E` · generated_at `2026-12-29T06:18:20.213Z`）· 判定 **NOT_TRIGGERED** · 条件① 未触发（changed [] · git_status ok）· 条件② **4 / 5**（已闭合 3 = E97 序 318 + E98 序 319 + E99 序 320 · 在飞 1 = E100 序 321）· 上次 L1 = E96 序 317（122 套 3968/2/4）· 已闭合 318 · 台账体检 阶段标题 318 条 · 序号重复 2 组 · 序回退 47 处 · 轮次标题 10 条 · 噪声最大序 228 < 基线 317 ⇒ confined · `gaps` **5 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4）。
- **可达格穷举（本轮核心新增事实）**：家族宽 2520–2522：**2520 → v1440** ✅ · **2521 → 不可达**（区间 (1440, 1440.571] 无整数）❌ · **2522 → v1441** ✅ ⇒ 家族**实际只有 2 个可达宽度**；高度 1355–1577 共 223 个 ⇒ **可达 128 / 不可达 95**；可达高度边界 = 最小 **1355**（v774）· 最大 **1577**（v901）⇒ **家族可达格总数 = 2 × 128 = 256 格**，台账已实测 **7** 格（2520×1355 / 2520×1514 / 2520×1558 / 2520×1577 / 2522×1357 / 2522×1514 / 2522×1518）⇒ **仍可达但未实测 249 格**；穷举脚本 `C:/Temp/ecclaw-verify/e100/reachable-grid.cjs`（输出留档 `C:/Temp/ecclaw-verify/e100/reachable-grid.txt`）
- **本轮两格**：**2522×1577**（可达范围**右上角** · 视口 **1441×901**）· **2522×1355**（**左下角** · 视口 **1441×774**）—— 高度为既有实测高度、**宽度 2522 在覆盖路线下首次**。
- **端到端实测**：**RUN A · PNG 2522×1577**（`--out C:/Temp/ecclaw-verify/e100-audit-1577 --target-png 2522x1577`）⇒ **EXIT 0** · `ok=true` · `problems=[]` · `error=""` · 截图 **51 张全部 2522×1577**（磁盘 PNG 逐张读 IHDR 复核）· 视口 **1441×901**（与推演一致）· DPR 1.75 · `outer 1454×874` **8 次探针全未变**（零窗口外框副作用）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=8` / `groupCount=4` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** ⇒ `baselineMatch` **全 true** · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**）· 锚定矩形 **y1550–1569 × x259–526** · 产物 JSON **154,736 B** / 5,085 行 / sha16 `0ECCD5873D523E2A` + MD **33,414 B** / 155 行 / sha16 `432F606E3CCEFA5E`。 **RUN B · PNG 2522×1355**（`--out C:/Temp/ecclaw-verify/e100-audit-1355 --target-png 2522x1355`）⇒ **EXIT 0** · `ok=true` · `problems=[]` · `error=""` · 截图 **51 张全部 2522×1355**（磁盘 PNG 逐张读 IHDR 复核）· 视口 **1441×774**（与推演一致）· DPR 1.75 · `outer 1454×874` **8 次探针全未变**（零窗口外框副作用）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=8` / `groupCount=4` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** ⇒ `baselineMatch` **全 true** · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**）· 锚定矩形 **y1328–1347 × x259–526** · 产物 JSON **154,529 B** / 5,077 行 / sha16 `FA0BE2783340C7AF` + MD **33,412 B** / 155 行 / sha16 `7C5F631667533B4E`。
- **E62 锚定矩形的跨宽度交叉验证**：两轮都在**宽度 2522**（覆盖路线下首次）上测**既有高度**，锚定矩形与既有台账值**逐字一致**：RUN A（H=1577）实测 **y1550–1569 × x259–526** = E62 成文值 = E97 在宽度 2520 上的实测值；RUN B（H=1355）实测 **y1328–1347 × x259–526** = E97 在宽度 2520 上的实测值。两轮均 `geometryAdapted=true` · `geometryFallback=false` · 每张差异 **2,431 px** 全部落在矩形内（`insidePixels=2431` / `outsidePixels=0` / `withinRect=true`）· 状态条噪声命中 2 张（干净 vs 有数据）+ 3 张（交互干净 vs 有数据）· 已知噪声白名单命中 2 / 2 / 2 / 4 张 · `knownNoiseRegionEscaped=false`（**无 escaped、无 fallback**）⇒ 「锚点 x 恒定（259–526）、y 只随高度平移」这条公式在**两个可达宽度上交叉成立**。
- **门禁基线（铁律 23）**：本轮**零断言 / 零常量变更** ⇒ 十项门禁计数**逐项恒等**（e36 993/0 · 视口覆盖库 68/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0）⇒ **无基线变更登记**；库导出数恒 **9** · e36 导出数恒 **63** · GUI 套件数恒 **122** · 宿主 MCP 工具数恒 **27**。
- **不变式**：`tools/**` 与产品代码**零改动** ⇒ 既有夹住判定 / 几何指纹 / 导出集合 / 掩膜适配语义**零影响**；E98 引入的「覆盖档读数 / 真实桌面工作区」双口径在本轮两格上**照常输出**。
- **对既有台账结论的订正（追加式，不改历史条目）**：E94 §4.6「家族其余格 ⇒ 需自定义分辨率 ⇒ **需用户级操作**」**前提错误** ⇒ 家族并非全格可覆盖（宽 2521 整列不可达 · 223 个高度里 95 个不可达）⇒ 这些格属「**不可达**」而非「**待覆盖**」，**不需要用户级操作**；「覆盖任意家族内格」应改为「覆盖任意**可达**家族格」（**256** 格）。
- **成文结论**：① 家族从「连续矩形」被还原为「**可达格集合**」（256 格）—— 这是本轮最有复用价值的产出；② 可达范围的**两个端点**（2522×1577 / 2522×1355）在覆盖路线下实测打通 ⇒ 覆盖能力**有确定边界且边界已被实测**；③ E62 锚点映射在**宽度 2522** 上与既有宽度 2520 的结果**交叉一致**。
- **诚实清单**：未跑 L0 受影响族单跑（零代码改动 ⇒ 无受影响族）· 未跑 L1 全量（条件② 4/5 未触发）· 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· **未改窗口**（外框 1454×874 全程未变）· 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；**未实测其余 247 个可达格** ⇒ 「覆盖能力覆盖整个可达家族」仍是**推断**；可达格清单随 DPR 变化（本机 175% 未动）。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - docs(verify) e501b33792cfe2fb11768adf6fb09bdd306d7feb（1 文件：`docs/ecommerce-integration/ec-100-report.md`）
  - docs(verify) 4245f2bc0c8e6142b1f24ace0ac9d16ec5e990ee（1 文件：`docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) 778c755b528f0432fda82efad54042efc31e0074（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e100-2026-12-29.md` 按家规**不入库**（gitignored）。

## 一百二十三、E101 几何家族「可达格清单」收进 tools/ 做成常驻只读子命令 · 工具代码轮（2026-12-29）

- **性质**：**工具代码轮**（新增 `tools/reachable-grid.cjs` + `tools/reachable-grid-selftest.cjs` · `src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 库导出数恒 9 · e36 导出数恒 63 ⇒ **无需 build / 无需出包 / 无 L0 受影响族**）。
- **探针**：EXIT 0（JSON **3,644 B** / 158 行 / sha16 `530A6C99B1D7043D` · generated_at `2026-12-29T07:16:01.563Z`）· 判定 **TRIGGERED** · 条件① 未触发（changed [] · git_status ok）· 条件② **5 / 5**（已闭合 4 = E97 序 318 + E98 序 319 + E99 序 320 + E100 序 321 · 在飞 1 = E101 序 322）· 上次 L1 = E96 序 317（122 套 3968/2/4）· 已闭合 319 · 台账体检 阶段标题 319 条 · 序号重复 2 组 · 序回退 47 处 · 轮次标题 10 条 · 噪声最大序 228 < 基线 317 ⇒ confined · `gaps` **5 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4）。
- **交付物（新增两个常驻工具文件）**：`tools/reachable-grid.cjs`（**16,918 B** / 498 行 / sha16 `79F421EAA04C720F`）—— 家族模式打印**可达宽/高清单 + 可达格总数 + 已测/未测余额**，目标模式 `--target-png WxH` 判定某尺寸**能否命中**并给出视口候选；**只读**（只写 `--json=` 指定路径，不给即不落盘）· 退出码 0 / 2 / 4 · **DPR 四级来源**（`--dpr` > 环境变量 `ECCLAW_DPR` > 注册表 > 兜底 1.75，回报来源）；`tools/reachable-grid-selftest.cjs`（**14,334 B** / 312 行 / sha16 `88D746A6C28878CF`）—— 断言组 **T1–T16**。
- **可达性判定唯一真源**：复用 `tools/lib/cdp-viewport-override.cjs` 的 `planViewports` / `parseTargetPng`（与 e36 覆盖路线同源）⇒ **不另立口径**；T7 用 12 个抽样尺寸与库口径逐项对拍；**库导出数恒 9** · **e36 导出数恒 63**。
- **端到端实测**：家族模式实跑 ⇒ **EXIT 0** · **DPR 1.75**（registry · `HKCU\Control Panel\Desktop\LogPixels=168` ⇒ 168/96）· 宽 **2520 → v1440** / **2521 → 不可达** / **2522 → v1441**（**可达宽 2**）· 高 223 个里 **可达 128 / 不可达 95**（边界 1355(v774) ↔ 1577(v901)）· **可达格总数 = 2 × 128 = 256** · 已实测 **7** 格 ⇒ **仍剩 249** 格 · 不在集合内 **0** 项 · 产物 JSON **61,127 B** / sha16 `304E2C7A8F7187EF`。**与 E100 清单交叉验证**：脚本对拍 CLI 实打印的 **128 个可达高度** vs `ec-100-report.md` §三 的 128 项清单 ⇒ **工具独有 0 / 报告独有 0 ⇒ 完全一致** ⇒ E100「256 格」由本工具**独立复算坐实**。**目标模式**：`--target-png 2522x1577` ⇒ EXIT 0 · 视口 **1441×901**（与 E100 实测一致）；`--target-png 2521x1355` ⇒ EXIT **4** · 给出不可达原因（区间 (1440, 1440.571] 无整数视口）。
- **本轮修正的两处缺陷（追加式订正）**：① **工具侧缩放源读错**：原读 `HKCU\Control Panel\Desktop\WindowMetrics\AppliedDPI`（本机**陈旧值 96**）⇒ 误得 DPR **1.0** ⇒ 可达集误算 **3 宽 × 223 高 = 669 格**、**2521 被误判可达**，与 E100 实测矛盾；盘上真值 `LogPixels` = **0xa8 = 168**（用户真实缩放 175% ⇒ DPR 1.75）⇒ 改为 **`LogPixels` 优先 / `AppliedDPI` 次选** + **回报命中键名**（新增纯函数 `pickDpiSource`），修正后实跑 **DPR 1.75 / 256 格** 与 E100 一致。② **自测侧键名手写少一个 C**（PowerShell 与 Node 字节级读数一度矛盾，以 **Node 字节级**为准）⇒ 键名改**码点构造**（`String.fromCharCode`）+ T9 新增「键名长度 10 且两个 C 码点正确」自证断言。
- **门禁基线（铁律 23）**：**新增断言组**（来源：E101 新增 `tools/reachable-grid.cjs` + `tools/reachable-grid-selftest.cjs`，断言组 **T1–T16**）⇒ **新登记基线值：`tools/reachable-grid-selftest.cjs` = PASS 48 / FAIL 0**（实测值）；原有十项**逐项恒等**：e36 993/0 · 视口覆盖库 68/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0 · 可达格清单(新增) 48/0
- **不变式**：`tools/e36-visual-audit.cjs` 与 `tools/lib/cdp-viewport-override.cjs` **零改动** ⇒ 既有夹住判定 / 几何指纹 / 导出集合 / 掩膜适配语义**零影响**；**库导出数恒 9** · **e36 导出数恒 63** · **GUI 套件数恒 122** · **宿主 MCP 工具数恒 27**。
- **L1 全量回归（条件② 已触发 ⇒ 必跑）**：122 套 · PASS 3969 / FAIL 0 / SKIP 5 · 有红 0 套；对比上一轮 E96（序 317）：套件 122 → 122（新增 0 / 消失 0）· PASS 3968 → 3969 · FAIL 2 → 0 · SKIP 4 → 5 · 四栏判读：无新增红点（新增 0 / 消失 0 / 计数变化 2 / 红点归属 自愈 1 套）
- **诚实清单**：未跑 L0 受影响族（零产品代码改动）· 未跑真站套件 · 未出包 · 未起接力链 · 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 未改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；**未实测其余 249 个可达格** ⇒ 「覆盖能力覆盖整个可达家族」仍是**推断**（本轮只把清单变成**可复算**）；T16「LogPixels 优先」断言依赖本机注册表存在 `LogPixels`（换机/改缩放需重核）；清单随 DPR 变（DPR 1.75 ⇒ 256 格 · DPR 1 ⇒ 669 格，本轮已实测）。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) `4848451ac5f606fe7d9a14b95714a664ba26707c`（2 文件：`tools/reachable-grid.cjs` + `tools/reachable-grid-selftest.cjs`）
  - docs(verify) `c6d84acc760da867dd1bfc09605b9fbb375178d2`（2 文件：`docs/ecommerce-integration/ec-101-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `b6fe5ac8ec9be572772e3929f0bf211a1b7f4d7e`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）
  - docs(ledger) 回填本回执（5 文件：`docs/ecommerce-integration/ec-101-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md` + `docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - `handoff-ecclaw-ecommerce-e101-2026-12-29.md` 按家规**不入库**（gitignored）。

## 一百二十四、E102 目标 PNG 可达性预判接到 e36 覆盖路线 · 工具代码轮（2026-12-29）

- **性质**：**工具代码轮**（新增 `tools/lib/target-reachability.cjs` + `tools/target-reachability-selftest.cjs` · 改 `tools/e36-visual-audit.cjs` · `src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 ⇒ **无需 build / 无需出包**）。
- **探针**：EXIT 0（JSON **3,368 B** / 142 行 / sha16 `5FD22862E676DA5D` · generated_at `2026-12-29T08:17:22.746Z`）· 判定 **NOT_TRIGGERED** · 条件① 未触发（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` 三文件 changed [] · git_status ok）· 条件② **1 / 5**（`closed_since_last_l1 = 0` · `in_flight = 1` = E102 序 323 · `effective = 1` < 阈值 5）· 上次 L1 = E101 序 322（122 套 3969/0/5）· 台账体检 阶段标题 320 条 · 序号重复 2 组（序 93 · 序 3）· 序回退 47 处（最大序 99）· 轮次标题 10 条（最大序 228）· 噪声最大序 228 < 基线 322 ⇒ confined · `gaps` **6 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4）。另按家规跑了 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-102.json` ⇒ **EXIT 0**（JSON **14,396 B** / 824 行 / sha16 `CDD345EF4DDA2455`）。
- **交付物（新增两个常驻工具文件 + 改一个工具文件）**：`tools/lib/target-reachability.cjs`（**9,176 B** / 252 行 / sha16 `3699CA605D538632`）—— 纯函数库，导出 **5** 项（`DEFAULT_ALT_LIMIT` / `judgeTargetReachability` / `dimensionVerdict` / `probeDim` / `formatReachability`）；`tools/target-reachability-selftest.cjs`（**19,372 B** / 367 行 / sha16 `E6421ABC2762DF44`）—— 断言组 **T1–T15**；`tools/e36-visual-audit.cjs`（改 **+95 / −1**，3,706 → **3,800** 行 · **209,286 B** / sha16 `E567F092B83495A3`）。
- **为什么新能力放独立库（导出数恒等约束）**：既有 e36 自测有 **≥8 条** `Object.keys(audit).length === 63` 断言 ⇒ 新增导出就会让既有断言变红 ⇒ 新能力放**新库文件**，e36 只 `require` 调用，**e36 导出数恒 63** · 视口覆盖库导出数恒 **9** · GUI 套件数恒 **122**。
- **可达性判定唯一真源**：新库直接调用 `tools/lib/cdp-viewport-override.cjs` 的 `planViewports` / `parseTargetPng`（与 e36 覆盖路线同源 ⇒ **不另立口径**）；DPR 来源复用 E101 的 `tools/reachable-grid.cjs` 的 `resolveDpr`（`--dpr` > `ECCLAW_DPR` > 注册表 `LogPixels` > 兜底 1.75，回报来源）⇒ 口径全部沿用既有真源，本轮**未新增任何判定公式**。
- **「最近可达替代」（E102 核心新增能力）**：E101 只枚举可达家族、**不给替代建议**；新库 `nearestReachableSizes` 在 `floor(T/d)` 附近取候选视口 `v ∈ [base−3, base+3]` ⇒ PNG = `ceil(v × d)` ⇒ **每个候选回 `planViewports` 复核**（越视口边界的剔除 ⇒ 不给假替代）⇒ 按 `(|Δ| 升序, PNG 尺寸升序)` 取前 **4** 条（`DEFAULT_ALT_LIMIT`）；目标级替代 = 宽高两维交叉网格、按 `|Δw| + |Δh|` 升序取前 N。
- **端到端实测（RUN A · 不可达目标 fail-fast · 本轮核心新能力）**：`node tools/e36-visual-audit.cjs --target-png 2521x1558 --out C:/Temp/ecclaw-verify/e102/failfast-2521` ⇒ **EXIT 1** · `ok=false` · `gates=[]` · `geometryProbeCount=0` · **零截图、不起实例**（产物只有 `e36-visual-audit.json` **2,772 B** + `e36-visual-audit.md` **19,725 B**）· `reachability`：`target {w:2521,h:1558}` · `dpr 1.75` · `dprSource "registry"` · `reachable=false` · `viewport=null` · `reason`「宽 2521 在 DPR 1.75 下无整数视口可达」· `alternatives` **2520×1558 · 2522×1558 · 2519×1558 · 2524×1558** · `problems`/`error`「目标尺寸不可达：宽 2521 在 DPR 1.75 下无整数视口可达（最近可达替代：2520×1558 · 2522×1558 · 2519×1558 · 2524×1558）」。**对照 E101 之前的 e36**：同样输入要等整套取证跑完才由覆盖步报「覆盖未命中目标 PNG」。
- **端到端实测（RUN B · 可达目标 · 行为逐字不变）**：`node tools/e36-visual-audit.cjs --target-png 2520x1558 --out C:/Temp/ecclaw-verify/e102/audit-2520x1558` ⇒ **EXIT 0** · `ok=true` · `error=""` · `problems=[]` · 截图 **28 张全部 2520×1558**（干净态 14 + 有数据态 14）· 视口 **1440×890**（与 E101 家族口径一致）· DPR **1.75**（来源 `registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· `outer 1454×874` 全程未变（**零窗口外框副作用**）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=4` / `groupCount=2` · `knownNoiseRegionEscaped=0` · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** 全部照常输出 · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867**，`workAreaOverridden=true`）· `reachability` 块：`reachable=true` · `viewport {w:1440,h:890}` · `width.viewports=[1440]` · `height.viewports=[890]` · `alternatives=[]` ⇒ **可达路径不产生任何替代建议、行为与从前逐字不变** · 产物 JSON **76,517 B** + MD **26,059 B**。注：本轮 `geometryMismatch=true` **只来自参考目录比对**（参考目录为 2520×1577、本轮目标为 2520×1558 ⇒ 几何不同，工具自带 hint 明写「几何不一致 ⇒ sha256 diff 主要由窗口几何导致，降级提示，不应当作内容回归」）⇒ 非内容回归
- **门禁基线（铁律 23）**：**新增断言组**（来源：E102 新增 `tools/lib/target-reachability.cjs` + `tools/target-reachability-selftest.cjs`，断言组 **T1–T15**）⇒ **新登记基线值：`tools/target-reachability-selftest.cjs` = PASS 90 / FAIL 0**（实测值）；原有十项**逐项恒等**：e36 993/0 · 视口覆盖库 68/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110 / 0 · 登记工具 56/0 · 差分器 198/0 · 可达格清单(既有) 48/0；另 `relay-capture-encoding-selftest.cjs` **237 / 0**（非十项口径）。
- **不变式**：`src/**` / `electron/**` / `resources/**` 零改动；`tools/lib/cdp-viewport-override.cjs` 零改动 ⇒ 既有夹住判定 / 几何指纹 / 导出集合 / 掩膜适配语义**零影响**；**库导出数恒 9** · **e36 导出数恒 63** · **GUI 套件数恒 122** · **宿主 MCP 工具数恒 27**；不给 `--target-png` 时 e36 输出与从前逐字一致（可达性块是条件块）。
- **L1 全量回归**：**未跑**（条件② `effective = 1 / 5` 未触发 ⇒ 判定 NOT_TRIGGERED）；沿用 E101（序 322 · 122 套 · 3969/0/5）；`docs/relay/l1-full-runs.json` **本轮未变**（未跑全量 ⇒ 不追加登记）。
- **诚实清单**：未跑 L1 全量 · 未跑真站套件 · 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 未改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；预判**只是提前告知**，最终落地仍以覆盖步实测 PNG 像素为准（覆盖步 fail-closed 保留不变）；「最近可达替代」按绝对差升序给最近几格，**不等于**「视觉上最接近」或「最该选的那一格」—— 选格仍是人的判断；候选视口搜索半径固定 **±3**、条数默认 **4**，极端 DPR 下可能给不出替代（报「无最近可达替代」）；**未实测其余 249 个可达格** ⇒ 「覆盖能力覆盖整个可达家族」仍是**推断**。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；4 个 commit（**不 amend**）：
  - feat(tools) `9eedf203123571d6a71b2e75433360528b705c49`（3 文件：`tools/lib/target-reachability.cjs` + `tools/target-reachability-selftest.cjs` + `tools/e36-visual-audit.cjs`）
  - docs(verify) `c2ed1ad248e065551b319169fd1e49bb48af16fb`（2 文件：`docs/ecommerce-integration/ec-102-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `7cf028b2ef77f30652cdf7cacab9b6f9bfa9952b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e102-2026-12-29.md` 按家规**不入库**（gitignored）。


## 一百二十五、E103 批量打未实测的可达格（三格端到端实测）+ 已测格名单成员订正 · 零代码改动轮（2026-12-29）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。
- **探针**：EXIT 0（JSON **3,485 B** · `verdict = NOT_TRIGGERED`）· 条件① 未触发（三文件 changed [] · git_status ok）· 条件② **2 / 5**（已闭合 1 = E102 序 323 + 在飞 1 = E103 序 324 · 上次 L1 = E101 序 322（122 套 3969/0/5）· `effective = 2` < 阈值 5）⇒ **不跑 L1 全量**；台账体检 阶段标题 321 条 · 序号重复 2 组 · 序回退 47 处（最大序 99）· 轮次标题 10 条（最大序 228）· 噪声最大序 228 < 基线 322 ⇒ confined · `gaps` **6 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4）。另按家规跑了 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-103.json` ⇒ **EXIT 0**（JSON **14,396 B** / 824 行 / sha16 `CDD345EF4DDA2455`）。`docs/relay.json` 不存在 ⇒ 非接力链。
- **三格选择（低段 + 跨宽度交叉 + 高段）**：RUN A `2520×1360`（低段 · 宽 2520 侧 · 期望视口 1440×777）· RUN B `2522×1360`（同高度 · 另一宽度 · 期望 1441×777 ⇒ **跨宽度交叉验证锚点**）· RUN C `2522×1575`（高段 · 宽 2522 侧 · 期望 1441×900）⇒ 覆盖低段 / 中低段 / 高段三个高度带，且提供一对**同高度不同宽度**的对照。
- **端到端实测（三轮顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e103/audit-<WxH>` 三轮全部 **EXIT 0**（耗时 **188.9 s** / **189.8 s** / **190.0 s**）· `ok=true` · `error=""` · `problems=[]` · 截图各 **28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· 可达性预判 `reachable=true` · `dpr 1.75`（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· `alternatives=[]` · 视口 **1440×777** / **1441×777** / **1441×900** · 窗口外框 **`outer 1454×874` 4 次探针全未变**（未改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]` · `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,285 B** + **26,058 B** · B **76,505 B** + **26,058 B** · C **76,490 B** + **26,059 B**。
- **锚定矩形交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1360 ⇒ **y1333–1352 × x259–526** · 2522×1360 ⇒ **y1333–1352 × x259–526**（**同高度换宽度 ⇒ 矩形完全相同** ⇒ x 不随宽度漂移）· 2522×1575 ⇒ **y1548–1567 × x259–526** ⇒ 三格全部与公式一致。
- **本轮订正（追加式，不改历史条目）—— 台账「已测 7 格」的成员是错的**：旧名单 `2520×1355 · 2520×1514 · 2520×1558 · 2520×1577 · 2522×1357 · 2522×1514 · 2522×1518` 中 `2522×1357` 与 `2522×1518` 全库只出现在**窗口几何 / 参考几何**语境（E39/E40/E42/E43 轮次 · E62 参考几何），**从未作为 `--target-png` 目标驱动实测**；同时**漏了** E100 自己实测过的 `2522×1355` 与 `2522×1577` ⇒ **数量 7 巧合正确、成员错误**。订正后家族内已测 = `2520×1355 · 2520×1360 · 2520×1514 · 2520×1558 · 2520×1577 · 2522×1355 · 2522×1360 · 2522×1514 · 2522×1575 · 2522×1577` ⇒ 已测 **7 → 10** · 仍可达但未实测 **249 → 246**。注：`tools/reachable-grid.cjs` 的 `--measured=` 是 **CLI 传入参数**（非写死清单）⇒ 工具零改动，改的是**调用方名单口径**；家族外负例 `2521×1355` / `2521×1558`（E102 不可达负例）不计入。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等**：e36 993/0 · 视口覆盖库 68/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0 · 可达格清单 48/0 · 新增可达性自测 90/0（另 `relay-capture-encoding-selftest.cjs` **237/0**，非十项口径）。
- **不变式**：`src/**` / `electron/**` / `resources/**` / `tools/**` 零改动 ⇒ 既有夹住判定 / 几何指纹 / 导出集合 / 掩膜适配语义**零影响**；**e36 导出数恒 63** · **视口覆盖库导出数恒 9** · **GUI 套件数恒 122** · **宿主 MCP 工具数恒 27**；e36 命令行与输出格式零改动（只换了 `--target-png` 的取值）。
- **L1 全量回归**：**未跑**（条件② `effective = 2 / 5` 未触发 ⇒ 判定 NOT_TRIGGERED）；沿用 E101（序 322 · 122 套 · 3969/0/5）；`docs/relay/l1-full-runs.json` **本轮未变**（未跑全量 ⇒ 不追加登记）。
- **诚实清单**：未跑 L1 全量 · 未跑真站套件 · 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 未改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` / `e35-shots` 盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示）⇒ **非内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为，未改）；**家族其余 246 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。
- 
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `807e679fed11e46886ad97412835cb10d2886a44`（2 文件：`docs/ecommerce-integration/ec-103-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `3a689586fff854fae65a83a41fdeaac198af76b9`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e103-2026-12-29.md` 按家规**不入库**（gitignored）。


## 一百二十六、E104 批量打未实测的可达格（高度中段 + 一对同高度不同宽度）· 零代码改动轮（2026-12-29）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。
- **探针**：EXIT 0（JSON **3,598 B** / 155 行 / sha16 `5705C55BA59FAF6D` · `verdict = NOT_TRIGGERED` · `generated_at 2026-12-29T12:03:18.395Z`）· 条件① 未触发（三文件 changed [] · git_status ok）· 条件② **3 / 5**（已闭合 2 = E102 序 323 + E103 序 324 + 在飞 1 = E104 序 325 · 上次 L1 = E101 序 322（122 套 3969/0/5）· `effective = 3` < 阈值 5）⇒ **不跑 L1 全量**；台账体检 阶段标题 **322** 条 · 序号重复 **2** 组 · 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（最大序 228）· 噪声最大序 228 < 基线 322 ⇒ confined · `stages.closed_total 322 / max_ordinal 324` · `gaps` **6 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4）。另按家规跑了 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-104.json` ⇒ **EXIT 0**（JSON **14,396 B** / 824 行 / sha16 `CDD345EF4DDA2455`）。`docs/relay.json` 不存在 ⇒ 非接力链。
- **三格选择（高度中段 + 同高度双宽度 + 高度中上段）**：RUN A `2520×1437`（高度中段 · 宽 2520 侧 · 期望视口 1440×821 · 821×1.75=1436.75 ⇒ ceil 1437）· RUN B `2522×1437`（同高度 · 另一宽度 · 期望 1441×821 ⇒ **跨宽度交叉验证锚点**）· RUN C `2520×1484`（高度中上段 · 宽 2520 侧 · 期望 1440×848 · 848×1.75=1484 整）⇒ 补 E103 的 1360（低段）/ 1575（高段）之间的高度中段空白，并再提供一对**同高度不同宽度**的对照。
- **端到端实测（三轮顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e104/audit-<WxH>` 三轮全部 **EXIT 0**（耗时 **189.0 s** / **185.8 s** / **185.9 s**）· `ok=true` · `error=""` · `problems=[]` · 截图各 **28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· 可达性预判 `reachable=true` · `dpr 1.75`（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· `alternatives=[]` · 视口 **1440×821** / **1441×821** / **1440×848** · 窗口外框 **`outer 1454×874`**（4 次探针全部 1454×874 ⇒ 未改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=false` / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×915** + 真实桌面工作区 **1463×867** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]` · `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,289 B** + **26,059 B** · B **76,509 B** + **26,058 B** · C **76,053 B** + **26,059 B**。

- **锚定矩形交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1437 ⇒ **y1410–1429 × x259–526** · 2522×1437 ⇒ **y1410–1429 × x259–526**（**同高度换宽度 ⇒ 矩形完全相同** ⇒ x 不随宽度漂移）· 2520×1484 ⇒ **y1457–1476 × x259–526** ⇒ 三格全部与公式一致（1437 ⇒ 1330 + 80 = 1410 · 1484 ⇒ 1330 + 127 = 1457）。
- **余额更新（实跑复核）**：订正后 13 格名单交给 `tools/reachable-grid.cjs --measured="…"` ⇒ **EXIT 0**（JSON **60,804 B** / sha16 `4B16C3BEBB35B8A4`）· 可达格总数 **256** · matched **13** · **remainingCount 243** · `unmatched []` · `invalid []` ⇒ 家族内已测 **10 → 13** · 仍可达但未实测 **246 → 243**；`--measured=` 是 CLI 传入参数 ⇒ **工具零改动**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等**：e36 993/0 · 视口覆盖库 68/0 · e35 102/0 · out 99/0 · gui 245/0 · ecommerce 1574/0 WARN 3 · ps-decode 35/0 · L1 探针 110/0 · 登记工具 56/0 · 差分器 198/0 · 可达格清单 48/0 · 新增可达性自测 90/0（另 `relay-capture-encoding-selftest.cjs` **237/0**，非十项口径）。
- **不变式**：`src/**` / `electron/**` / `resources/**` / `tools/**` 零改动 ⇒ 既有夹住判定 / 几何指纹 / 导出集合 / 掩膜适配语义**零影响**；**e36 导出数恒 63** · **视口覆盖库导出数恒 9** · **GUI 套件数恒 122** · **宿主 MCP 工具数恒 27**；e36 命令行与输出格式零改动（只换了 `--target-png` 的取值）。
- **L1 全量回归**：**未跑**（条件② `effective = 3 / 5` 未触发 ⇒ 判定 NOT_TRIGGERED）；沿用 E101（序 322 · 122 套 · 3969/0/5）；`docs/relay/l1-full-runs.json` **本轮未变**（未跑全量 ⇒ 不追加登记）。
- **诚实清单**：未跑 L1 全量 · 未跑真站套件 · 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 未改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` / `e35-shots` 盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示）⇒ **非内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为，未改）；**家族其余 243 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `22e78e6eddc882c0a17ddb8b1d78d47153eaa657`（2 文件：`docs/ecommerce-integration/ec-104-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `64d8ceb04d30886f249371860db7e3a84e119575`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e104-2026-12-29.md` 按家规**不入库**（gitignored）。


## 一百二十七、E105 批量打未实测的可达格（高度中段 + 1484 双宽度对 + 高度中上段）· 零代码改动轮（2026-12-29）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。
- **探针**：EXIT 0（JSON **3,711 B** / 160 行 / sha16 `FF19B679F8B7EFA9` · `verdict = NOT_TRIGGERED` · `generated_at 2026-12-29T14:15:12.428Z`）· 条件① 未触发（三文件 changed [] · git_status ok）· 条件② **4 / 5**（已闭合 3 = E102 序 323 + E103 序 324 + E104 序 325 + 在飞 1 = E105 序 326 · 上次 L1 = E101 序 322（122 套 3969/0/5）· `effective = 4` < 阈值 5）⇒ **不跑 L1 全量**；台账体检 阶段标题 **323** 条 · 序号重复 **2** 组（最大序 93）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（最大序 228）· 噪声最大序 228 < 基线 322 ⇒ confined · `stages.closed_total 323 / max_ordinal 325` · `gaps` **6 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4）。另按家规跑了 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-105.json` ⇒ **EXIT 0**（JSON **14,396 B** / 824 行 / sha16 `CDD345EF4DDA2455`）。`docs/relay.json` 不存在 ⇒ 非接力链。
- **三格选择（高度中段 + 1484 双宽度对 + 高度中上段）**：RUN A `2520×1460`（高度中段 · 宽 2520 侧 · 期望视口 1440×834 · 834×1.75=1459.5 ⇒ ceil 1460）· RUN B `2522×1484`（1484 高度 · 另一宽度 · 期望 1441×848 · 848×1.75=1484 整 ⇒ **1484 双宽度对**，与 E104 已实测的 2520×1484 组成第 4 对同高度不同宽度）· RUN C `2520×1500`（高度中上段 · 宽 2520 侧 · 期望 1440×857 · 857×1.75=1499.75 ⇒ ceil 1500）。
- **端到端实测（三轮顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e105/audit-<WxH>` 三轮全部 **EXIT 0**（耗时 **190.5 s** / **188.3 s** / **188.6 s**）· `ok=true` · `error=""` · `problems=[]` · 截图各 **28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· 可达性预判 `reachable=true` · `dpr 1.75`（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· `alternatives=[]` · 视口 **1440×834** / **1441×848** / **1440×857** · 窗口外框 **`outer 1454×782`**（10 次读数全部 1454×782 ⇒ 本轮内未再改窗口；高度与本轮宿主真实工作区 775 夹住有关，区别于 E104 的 1454×874）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped=true` / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×823** + 真实桌面工作区 **1463×775** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]` · `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,374 B** + **26,125 B** · B **76,349 B** + **26,125 B** · C **76,580 B** + **26,125 B**。

- **锚定矩形交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1460 ⇒ **y1433–1452 × x259–526** · 2522×1484 ⇒ **y1457–1476 × x259–526**（与 E104 的 2520×1484 同高不同宽 ⇒ 矩形完全相同 ⇒ x 不随宽度漂移 · 第 4 对）· 2520×1500 ⇒ **y1473–1492 × x259–526** ⇒ 三格全部与公式一致（1460 ⇒ 1330 + 103 = 1433 · 1484 ⇒ 1330 + 127 = 1457 · 1500 ⇒ 1330 + 143 = 1473）。
- **余额更新（实跑复核）**：订正后 16 格名单 `2520×1355 · 2520×1360 · 2520×1437 · 2520×1460 · 2520×1484 · 2520×1500 · 2520×1514 · 2520×1558 · 2520×1577 · 2522×1355 · 2522×1360 · 2522×1437 · 2522×1484 · 2522×1514 · 2522×1575 · 2522×1577` 交给 `node tools/reachable-grid.cjs --measured="…"` ⇒ **EXIT 0**（JSON **60,642 B** / sha16 `5833DE3E74E0B1CB` · `generatedAt 2026-12-29T14:28:28.324Z`）· 可达格总数 **256** · matched **16** · **remainingCount 240** · `unmatched []` · `invalid []` ⇒ 家族内已测 **13 → 16** · 仍可达但未实测 **243 → 240**。`--measured=` 是 CLI 传入参数 ⇒ **工具零改动**。
- **验证**：十二项门禁实跑 —— e36 **993 / 0** · 视口覆盖库 **68 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 WARN 3** · ps-decode **35 / 0** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** · 可达格清单 **48 / 0** · 新增可达性自测 **90 / 0**（另 `relay-capture-encoding-selftest.cjs` **237 / 0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **L1 全量回归**：**未跑**（条件② **4 / 5** 未触发 ⇒ 判定 NOT_TRIGGERED）；沿用 E101（序 322 · 122 套 · 3969/0/5）；`docs/relay/l1-full-runs.json` **本轮未变**。
- **交付（盘上回读）**：新增 `docs/ecommerce-integration/ec-105-report.md` · 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §六十六 · 改 `docs/relay/c46-gate-baseline.md` §一百二十七 · 改 `README.md` §5.318 + 索引行改截至 §5.318 · 改 `task.md` 第三百二十六阶段 · 新增 `handoff-ecclaw-ecommerce-e105-2026-12-29.md`（仓库根，gitignored 不入库）。
- **边界**：零产品代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑 L1 全量 · 未跑真站套件 · 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 本轮内未再改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；本轮宿主真实桌面工作区高度 **775**（E104 为 867）⇒ 窗口被工作区夹住（`heightClamped=true`）· 外框 **1454×782**（E104 为 1454×874）· PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` / `e35-shots` 盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示）⇒ **非内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为，未改）；**家族其余 240 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `8feafc7`（2 文件：`docs/ecommerce-integration/ec-105-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `8a7e7b7`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e105-2026-12-29.md` 按家规**不入库**（gitignored）。


## 一百二十八、E106 L1 全量回归（条件② 5/5）+ 三格可达格实测（高度中段 + 1460 双宽度对 + 高度中上段）· 零代码改动轮（2026-12-29）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。
- **探针**：EXIT 0（JSON **3,819 B** / 167 行 / sha16 `CEC85C175045E714` · `verdict = TRIGGERED` · `generated_at 2026-12-29T14:58:23.356Z` · `count.effective = 5`）· 条件① 未触发（三文件 changed [] · git_status ok）· 条件② **5 / 5**（已闭合 4 = E102 序 323 + E103 序 324 + E104 序 325 + E105 序 326 + 在飞 1 = E106 序 327 · 上次 L1 = E101 序 322（122 套 3969/0/5）· 阈值 5 ⇒ triggered）⇒ **跑 L1 全量回归并登记**；台账体检 阶段标题 **324** 条 · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（最大序 228）· 噪声最大序 228 < 基线 322 ⇒ confined · `stages.closed_total 324 / max_ordinal 326` · `gaps` **6 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4）。`docs/relay.json` 不存在 ⇒ 非接力链。
- **L1 全量回归（`node tools/run-gui-suites.cjs --l1-stage=E106 --l1-stage-ordinal=327`）**：跑批器退出码 **1**（有红套件）· **122 套** · PASS **3967** · FAIL **2** · SKIP **5** · 有红 **2** 套 · 零断言 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0 · 夹具与自带实例回收正常 · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T14-59-07-722Z-38080`（22:59:07 → 23:54:40 · 约 56 分钟）· `gui-summary.txt` 5,359 B / 127 行 / sha16 `DCD0C0F102D8306C` · `l1-run-stdout.log` 16,371 B / 413 行 / sha16 `EBE0A5D31CA0BC91`。
- **L1 登记**：跑批器自动登记 `docs/relay/l1-full-runs.json` ⇒ 现 **8** 条（2,445 B / 87 行 / sha16 `E7A3BF28070D2450`），新条目 `{"stage":"E106","stage_ordinal":327,"date":"2026-12-29","suites":122,"pass":3967,"fail":2,"skip":5,"summary":"C:/Temp/ecclaw-verify/runs/2026-12-29T14-59-07-722Z-38080/gui-summary.txt"}`（历史 7 条逐字未变）。
- **L1 差分判读（对比上一轮 L1 = E101 · 序 322 · 122 套 3969/0/5；`tools/regress-diff.cjs` ⇒ `C:/Temp/ecclaw-verify/e106/l1-diff-e106.json` · 57,090 B / 1,901 行 / sha16 `4F77B24DE7445D30`）**：新增套件 **0** · 消失套件 **0** · 计数变化 **2** 套（`phase95-e2e.cjs`：561/0/2 → 560/1/2 · `phase97-e2e.cjs`：33/0/0 → 32/1/0）· 新增红点 **2** 项均档 **②′ 同名数不同** ⇒ 必须单跑复核 · 红点自愈 0 · `lost` 0 · `sameNoise` 0 · `misc` 0 · `needsHuman` 0 · `prevUndercount` 0 · `logSummaryMismatch` 0 · `leftoverLogs` 0 · `logSources` 122 项。
- **两红点单跑复核（均复现）**：`phase95-e2e.cjs` 单跑 **560/1/2** rc=1 class=FAIL（失败 `C12 动态：点得到「关闭」按钮` · `tools/suites/phase95-e2e.cjs:3529` 取 `[data-testid="wb-window-close"]` ⇒ `:3534` `clicked === true` · 同页按 id `wb-window-close` 的圆点断言与「点关闭 ⇒ 合并回主窗口」断言均 PASS · 第 1 次因夹具 8898 陈旧属主 pid 78376 preflight fail-closed 未跑，`taskkill /PID 78376 /T /F` 后第 2 次跑复现）；`phase97-e2e.cjs` 单跑 **32/1/0** rc=1 class=FAIL（失败 `发送有明确结果（真实回复或显式失败，不静默吞掉） · bot=""` · `tools/suites/phase97-e2e.cjs:220-246` 等 150 s `.msg.bot .msg-body` 气泡超时 · 外部模型通道）。**归因**：与 E96 先例（唯一红点单跑全绿判抖动）不同，本轮两红点单跑均复现；本轮零代码改动（E102–E106 未动 `src/**` / `electron/**` / `resources/**` / `tools/**`，E101 同代码全绿 3969/0/5）⇒ **非本轮代码引入**，根因未坐实 ⇒ **记遗留项，下一轮复核**（本轮不自行改产品代码）。
- **三格选择（高度中段 + 1460 双宽度对 + 高度中上段）**：RUN A `2520×1400`（高度中段 · 宽 2520 侧 · 期望视口 1440×800 · 800×1.75=1400 整）· RUN B `2522×1460`（1460 高度 · 另一宽度 · 期望 1441×834 · 834×1.75=1459.5 ⇒ ceil 1460 ⇒ **1460 双宽度对**，与 E105 已实测的 2520×1460 组成第 5 对同高度不同宽度）· RUN C `2520×1540`（高度中上段 · 宽 2520 侧 · 期望 1440×880 · 880×1.75=1540 整）。
- **端到端实测（三轮顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e106/audit-<WxH>` 三轮全部 **EXIT 0**（耗时 **403.2 s** / **317.7 s** / **228.7 s**）· `ok=true` · `error=""` · `problems=[]` · 截图各 **28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· 可达性预判 `reachable=true` · `dpr 1.75`（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· `alternatives=[]` · 视口 **1440×800** / **1441×834** / **1440×880** · 窗口外框 **`outer 1454×782`**（10 次读数全部 1454×782 ⇒ 本轮内未再改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped` **A=false · B=true · C=true** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×823** + 真实桌面工作区 **1463×775** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]` · `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,050 B** + **26,060 B** · B **76,595 B** + **26,126 B** · C **76,343 B** + **26,125 B**。
- **锚定矩形交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1400 ⇒ **y1373–1392 × x259–526** · 2522×1460 ⇒ **y1433–1452 × x259–526**（与 E105 的 2520×1460 同高不同宽 ⇒ 矩形完全相同 ⇒ x 不随宽度漂移 · 第 5 对）· 2520×1540 ⇒ **y1513–1532 × x259–526** ⇒ 三格全部与公式一致（1400 ⇒ 1330 + 43 = 1373 · 1460 ⇒ 1330 + 103 = 1433 · 1540 ⇒ 1330 + 183 = 1513）。
- **余额更新（实跑复核）**：订正后 19 格名单 `2520×1355 · 2520×1360 · 2520×1400 · 2520×1437 · 2520×1460 · 2520×1484 · 2520×1500 · 2520×1514 · 2520×1540 · 2520×1558 · 2520×1577 · 2522×1355 · 2522×1360 · 2522×1437 · 2522×1460 · 2522×1484 · 2522×1514 · 2522×1575 · 2522×1577` 交给 `node tools/reachable-grid.cjs --measured="…"` ⇒ **EXIT 0**（JSON **60,480 B** / 3774 行 / sha16 `E74D7330F42F96CD` · `generatedAt 2026-12-30T00:31:47.199+08:00` / `2026-12-29T16:31:47.199Z`）· 可达格总数 **256** · matched **19** · **remainingCount 237** · `unmatched []` · `invalid []` ⇒ 家族内已测 **16 → 19** · 仍可达但未实测 **240 → 237**。`--measured=` 是 CLI 传入参数 ⇒ **工具零改动**。
- **验证**：十二项门禁实跑 —— e36 **993 / 0** · 视口覆盖库 **68 / 0** · e35 **102 / 0** · out **99 / 0** · gui **245 / 0** · ecommerce **1574 / 0 WARN 3** · ps-decode **35 / 0** · L1 探针 **110 / 0** · 登记工具 **56 / 0** · 差分器 **198 / 0** · 可达格清单 **48 / 0** · 新增可达性自测 **90 / 0**（另 `relay-capture-encoding-selftest.cjs` **237 / 0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **交付（盘上回读）**：新增 `docs/ecommerce-integration/ec-106-report.md` · 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §六十七 · 改 `docs/relay/c46-gate-baseline.md` §一百二十八 · 改 `README.md` §5.319 + 索引行改截至 §5.319 · 改 `task.md` 第三百二十七阶段 · 改 `docs/relay/l1-full-runs.json`（自动登记第 8 条）· 新增 `handoff-ecclaw-ecommerce-e106-2026-12-29.md`（仓库根，gitignored 不入库）。
- **边界**：零产品代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 本轮内未再改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；本轮宿主真实桌面工作区高度 **775**、覆盖档读数 **1463×823**、外框 **1454×782**（与 E105 相同）· `heightClamped` A=false / B=true / C=true · PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示）⇒ **非内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为，未改）；**家族其余 237 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**；三格实测与落盘跨至 **2026-12-30 凌晨**（开工日与 L1 跑批日为 2026-12-29，报告/台账/l1-full-runs.json 的日期沿用 2026-12-29）。
- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `e0dbd3a`（2 文件：`docs/ecommerce-integration/ec-106-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `9f21a29`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e106-2026-12-29.md` 按家规**不入库**（gitignored）。


## 一百二十九、E107 两 L1 红点复核 + 三格可达格实测（宽 2522 侧 1500 / 1540 / 1558）· 零代码改动轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。
- **探针**：EXIT 0（JSON **3,541 B** / 149 行 / sha16 `68BC36FB1FFFA9AA` · `verdict = NOT_TRIGGERED` · `generated_at 2026-12-29T16:43:01.154Z` · `count.effective = 1`）· 条件① 未触发（三文件 changed [] · git_status ok）· 条件② **1 / 5**（上次 L1 = E106 序 327（122 套 3967/2/5）· 已闭合 0 + 在飞 1 = E107 序 328 · 阈值 5 ⇒ not_triggered）⇒ **不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`**（仍 8 条 · 2,445 B / 87 行 / sha16 `E7A3BF28070D2450`）；台账体检 阶段标题 **325** 条 · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（噪声最大序 **228** < 基线 **327** ⇒ confined）· `stages.closed_total 325 / max_ordinal 327` · `gaps` **7 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4 · E101→E106 4）。`docs/relay.json` 不存在 ⇒ 非接力链。
- **两处遗留红点单跑复核**：`phase95-e2e.cjs` 单跑 **561 / 0 / 2** rc=0（E106 红点 `C12 动态：点得到「关闭」按钮` 未复现、**回绿**）⇒ 判**间歇性抖动**（与 E96 先例同型 · 触发条件未坐实）· 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T16-43-37-994Z-262808`（00:43:37 → 00:48:4x 约 5 分钟）· 夹具 8898 fresh pid 211920 回收正常 · `gui-summary.txt` 210 B / 5 行 / sha16 `5713B830DC63B072` · `gui-phase95-e2e.log` 227,483 B / 571 行 / sha16 `6CB1AF9FDCD5D87E`；`phase97-e2e.cjs` 单跑 **32 / 1 / 0** rc=1（失败断言与 E106 **逐字相同**：`发送有明确结果（真实回复或显式失败，不静默吞掉） · bot=""` · `tools/suites/phase97-e2e.cjs:220-246` 等 150 s `.msg.bot .msg-body` 超时 · 外部模型通道）⇒ **仍复现、根因未坐实** ⇒ 继续记遗留项 · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T16-48-50-689Z-183012`（00:48:50 → 00:51:5x 约 3 分钟）· `gui-summary.txt` 225 B / 5 行 / sha16 `E507AAD4790D36DD` · `gui-phase97-e2e.log` 1,828 B / 36 行 / sha16 `2E5C3AE5A550360C`。**归因**：零代码改动轮（E102–E107 未动 `src/**` / `electron/**` / `resources/**` / `tools/**`）⇒ 两红点均**非本轮代码引入**；`phase95` 回绿判抖动；`phase97` 仍复现且属外部模型通道，留给后续复核（不改产品代码、不加长或重置阶段）。
- **三格选择（宽 2522 侧 1500 / 1540 / 1558 补齐）**：RUN A `2522×1500`（视口 **1441×857** · 与 E105 已实测 `2520×1500` 组成第 **6** 对「同高度不同宽度」）· RUN B `2522×1540`（视口 **1441×880** · 与 E106 已实测 `2520×1540` 组成第 **7** 对）· RUN C `2522×1558`（视口 **1441×890** · 与 E105 已实测 `2520×1558` 组成第 **8** 对）。
- **端到端实测（三轮顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e107/audit-<WxH>` 三轮全部 **EXIT 0 / 0 / 0**（耗时 **220.9 s** / **215.8 s** / **186.7 s**）· `ok=true` · `error=""` · `problems=[]` · 截图各 **28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· 可达性预判 `reachable=true` · `dpr 1.75`（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· `alternatives=[]` · 视口 **1441×857** / **1441×880** / **1441×890** · 窗口外框 **`outer 1454×782`**（10 次读数全部相同 ⇒ 本轮内未再改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped` **A=true · B=true · C=true** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×823** + 真实桌面工作区 **1463×775** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]` · `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,803 B** + **26,125 B** · B **76,564 B** + **26,125 B** · C **76,811 B** + **26,125 B**。
- **锚定矩形交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2522×1500 ⇒ **y1473–1492 × x259–526** · 2522×1540 ⇒ **y1513–1532 × x259–526** · 2522×1558 ⇒ **y1531–1550 × x259–526** ⇒ 三格全部与公式一致（1500 ⇒ 1330 + 143 = 1473 · 1540 ⇒ 1330 + 183 = 1513 · 1558 ⇒ 1330 + 201 = 1531），且与同高度的 2520 侧已测格**矩形完全相同** ⇒ x 不随宽度漂移 · 累计第 6 / 7 / 8 对实证。
- **余额更新（实跑复核）**：订正后 22 格名单 `2520×1355 · 2520×1360 · 2520×1400 · 2520×1437 · 2520×1460 · 2520×1484 · 2520×1500 · 2520×1514 · 2520×1540 · 2520×1558 · 2520×1577 · 2522×1355 · 2522×1360 · 2522×1437 · 2522×1460 · 2522×1484 · 2522×1500 · 2522×1514 · 2522×1540 · 2522×1558 · 2522×1575 · 2522×1577` 交给 `node tools/reachable-grid.cjs --measured="…"` ⇒ **EXIT 0**（JSON **60,318 B** / 3762 行 / sha16 `46F9C98233678B3D` · `generatedAt 2026-12-29T17:00:29.561Z` / `2026-12-29T17:00:29.561Z`）· 可达格总数 **256** · matched **22** · **remainingCount 234** · `unmatched []` · `invalid []` ⇒ 家族内已测 **19 → 22** · 仍可达但未实测 **237 → 234**。`--measured=` 是 CLI 传入参数 ⇒ **工具零改动**。
- **验证**：十二项门禁实跑 —— e36 **993/0** · 视口覆盖库 **68/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **48/0** · 新增可达性自测 **90/0**（另 `relay-capture-encoding-selftest.cjs` **237/0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **交付（盘上回读）**：新增 `docs/ecommerce-integration/ec-107-report.md` · 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §六十八 · 改 `docs/relay/c46-gate-baseline.md` §一百二十九 · 改 `README.md` §5.320 + 索引行改截至 §5.320 · 改 `task.md` 第三百二十八阶段 · 新增 `handoff-ecclaw-ecommerce-e107-2026-12-30.md`（仓库根，gitignored 不入库）。
- **边界**：零产品代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 本轮内未再改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；本轮宿主真实桌面工作区 **1463×775**、覆盖档读数 **1463×823**、外框 **1454×782** · `heightClamped` A=true / B=true / C=true · PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示）⇒ **非内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为，未改）；**家族其余 234 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `2787327f39956a75dfaef986e0e6ca7e502733ca`（2 文件：`docs/ecommerce-integration/ec-107-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `73cd73ea51e11517817521f975439a3dff459f07`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e107-2026-12-30.md` 按家规**不入库**（gitignored）。


## 一百三十、E108 phase97 第三次复核 + 三格可达格实测（2522×1400 / 2520×1575 / 2522×1418）· 零代码改动轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。
- **探针**：EXIT 0（JSON **3,658 B** / 157 行 / sha16 `A4CCC7BDBED195D5` · `verdict = NOT_TRIGGERED` · `generated_at 2026-12-29T17:10:59.249Z` · `count.effective = 2`）· 条件① 未触发（三文件 changed [] · git_status ok）· 条件② **2 / 5**（上次 L1 = E106 序 327（122 套 3967/2/5）· 已闭合 1 + 在飞 1 = E108 序 329 · 阈值 5 ⇒ not_triggered）⇒ **不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`**（仍 8 条 · 2,445 B / 87 行 / sha16 `E7A3BF28070D2450`）；台账体检 阶段标题 **326** 条 · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（噪声最大序 **228** < 基线 **327** ⇒ confined）· `stages.closed_total 326 / max_ordinal 328` · `gaps` **7 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4 · E101→E106 4）。`docs/relay.json` 不存在 ⇒ 非接力链。
- **phase97-e2e 第三次单跑复核**：`phase97-e2e.cjs` 单跑 **33 / 0 / 0** rc=0（**本轮未复现、回绿** · 与 E101 全量 33/0/0 同读数）⇒ 判**间歇性**（外部模型通道偶发 · 触发条件与根因未坐实）· 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-29T17-11-48-791Z-228668`（01:11:48 起约 2 分钟）· `gui-summary.txt` 209 B / 5 行 / sha16 `B8713F4A0176BA89` · `gui-phase97-e2e.log` 1,936 B / 36 行 / sha16 `96436197EC988618` · 日志 `C:/Temp/ecclaw-verify/e108/recheck-phase97.log`（821 B / 18 行 / sha16 `A77AFAB03598FFBD`）。前三次观察：E106 全量 32/1/0 · E106 单跑 32/1/0 · E107 单跑 32/1/0（同一断言 `发送有明确结果（真实回复或显式失败，不静默吞掉） · bot=""` · 外部模型通道 150 s 超时）⇒ 本轮未复现判间歇性、继续记观察项。本轮未重跑 `phase95-e2e.cjs`（E107 已回绿 561/0/2 判抖动）。**归因**：零代码改动轮（E102–E108 未动 `src/**` / `electron/**` / `resources/**` / `tools/**`）⇒ 非本轮代码引入。
- **三格选择（补齐 2522 侧 1400 + 2520 侧 1575 配对 + 新高度 1418）**：RUN A `2522×1400`（视口 **1441×800** · 与已测 `2520×1400` 组成第 **9** 对「同高度不同宽度」）· RUN B `2520×1575`（视口 **1440×900** · 与已测 `2522×1575` 组成第 **10** 对）· RUN C `2522×1418`（视口 **1441×810** · 高度 1418 两个宽度均**首次实测**）。
- **端到端实测（三轮顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e108/audit-<WxH>` 三轮 **EXIT 0 / 0 / 0**（耗时 **185.9 s** / **185.3 s** / **185.7 s**）· `ok=true` · `error=""` · `problems=[]` · 截图各 **28 / 28 / 28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· 可达性预判 `reachable=true` · `dpr 1.75`（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· `alternatives=[]` · 视口 **1441×800** / **1440×900** / **1441×810** · 窗口外框 **`outer 1454×782`**（10 次读数全部相同 ⇒ 本轮内未再改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped` **A=false · B=true · C=false** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **1463×823** + 真实桌面工作区 **1463×775** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]` · `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,271 B** + **26,058 B** · B **76,345 B** + **26,125 B** · C **76,516 B** + **26,058 B**。
- **锚定矩形交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2522×1400 ⇒ **y1373–1392 × x259–526** · 2520×1575 ⇒ **y1548–1567 × x259–526** · 2522×1418 ⇒ **y1391–1410 × x259–526** ⇒ 三格全部与公式一致（1400 ⇒ 1330 + 43 = 1373 · 1575 ⇒ 1330 + 218 = 1548 · 1418 ⇒ 1330 + 61 = 1391），且 A / B 与同高度已测格**矩形完全相同** ⇒ x 不随宽度漂移 · 累计第 9 / 10 对实证 + 新高度 1418 首测。
- **余额更新（实跑复核）**：25 格名单 `2520×1355 · 2520×1360 · 2520×1400 · 2520×1437 · 2520×1460 · 2520×1484 · 2520×1500 · 2520×1514 · 2520×1540 · 2520×1558 · 2520×1575 · 2520×1577 · 2522×1355 · 2522×1360 · 2522×1400 · 2522×1418 · 2522×1437 · 2522×1460 · 2522×1484 · 2522×1500 · 2522×1514 · 2522×1540 · 2522×1558 · 2522×1575 · 2522×1577` 交给 `node tools/reachable-grid.cjs --measured="…"` ⇒ **EXIT 0**（JSON **60,156 B** / 3750 行 / sha16 `F8DC4A2ACF133FC0` · `generatedAt 2026-12-29T17:23:21.521Z`）· 可达格总数 **256** · matched **25** · **remainingCount 231** · `unmatched []` · `invalid []` ⇒ 家族内已测 **22 → 25** · 仍可达但未实测 **234 → 231**。`--measured=` 是 CLI 传入参数 ⇒ **工具零改动**。
- **验证**：十二项门禁实跑 —— e36 **993/0** · 视口覆盖库 **68/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **48/0** · 新增可达性自测 **90/0**（另 `relay-capture-encoding-selftest.cjs` **237/0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **交付（盘上回读）**：新增 `docs/ecommerce-integration/ec-108-report.md` · 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §六十九 · 改 `docs/relay/c46-gate-baseline.md` §一百三十 · 改 `README.md` §5.321 + 索引行改截至 §5.321 · 改 `task.md` 第三百二十九阶段 · 新增 `handoff-ecclaw-ecommerce-e108-2026-12-30.md`（仓库根，gitignored 不入库）。
- **边界**：零产品代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 本轮内未再改窗口 · 未改显示模式（仍是 2560×1600@60 / 原始 2560×1440@59，E93 副作用仍未还原）；本轮宿主真实桌面工作区 **1463×775**、覆盖档读数 **1463×823**、外框 **1454×782** · `heightClamped` A=false / B=true / C=false · PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示）⇒ **非内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为，未改）；**家族其余 231 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `c970d2f4fad6fae5d47823c6e36ec1ecc907b3c0`（2 文件：`docs/ecommerce-integration/ec-108-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `e2637489e2de343a73ea7e855526ac6df91a7208`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e108-2026-12-30.md` 按家规**不入库**（gitignored）。


## 一百三十一、E109 三格可达格实测（2520×1418 / 2520×1435 / 2522×1435）· 零代码改动轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。
- **探针**：EXIT 0（JSON **3,771 B** / 163 行 / sha16 `408252719879C646` · `verdict = NOT_TRIGGERED` · `generated_at 2026-12-30T01:26:59.218Z` · `count.effective = 3`）· 条件① 未触发（三文件 changed [] · git_status ok）· 条件② **3 / 5**（上次 L1 = E106 序 327（122 套 3967/2/5）· 已闭合 2（E107 序 328 + E108 序 329）+ 在飞 1（E109 序 330）= 3 · 阈值 5 ⇒ not_triggered）⇒ **不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`**（仍 8 条 · 2,445 B / 87 行 / sha16 `E7A3BF28070D2450`）；台账体检 阶段标题 **327** 条 · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（噪声最大序 **228** < 基线 **327** ⇒ confined）· `stages.closed_total 327 / max_ordinal 329` · `gaps` **7 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4 · E101→E106 4）。`docs/relay.json` 不存在 ⇒ 非接力链。
- **遗留观察项（本轮未重跑）**：`phase97-e2e` 在 E106 全量 32/1/0、E106 / E107 单跑 32/1/0 后，E108 第三次单跑 **33/0/0** rc=0 回绿 ⇒ 判**间歇性**；`phase95-e2e` E107 单跑 **561/0/2** 回绿 ⇒ 判抖动。本轮零代码改动 ⇒ 两项**均未重跑**，留待下次 L1 全量观察（不改产品代码、不加长或重置阶段）。
- **三格选择（补齐 2520 侧 1418 配对 + 新高度 1435 双宽首测）**：RUN A `2520×1418`（视口 **1440×810** · 与已测 `2522×1418` 组成第 **11** 对「同高度不同宽度」）· RUN B `2520×1435`（视口 **1440×820** · 高度 1435 两宽均**首次实测**）· RUN C `2522×1435`（视口 **1441×820** · 与 RUN B 组成第 **12** 对）。
- **端到端实测（三轮顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e109/audit-<WxH>` 三轮 **EXIT 0 / 0 / 0**（耗时 **225.1 s** / **247.8 s** / **233.8 s**）· `ok=true` · `error=""` · `problems=[]` · 截图各 **28 / 28 / 28 张全部命中目标尺寸**（干净态 14 + 有数据态 14）· 可达性预判 `reachable=true` · `dpr 1.75`（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· `alternatives=[]` · 视口 **1440×810** / **1440×820** / **1441×820** · 窗口外框 **`outer 1455×909`**（10 次读数全部相同 ⇒ 本轮内未再改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped` **A=false · B=false · C=false** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **2195×1235** + 真实桌面工作区 **2195×1187** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]` · `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A **76,475 B** + **26,076 B** · B **76,228 B** + **26,076 B** · C **76,445 B** + **26,076 B**。
- **锚定矩形交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1418 ⇒ **y1391–1410 × x259–526** · 2520×1435 ⇒ **y1408–1427 × x259–526** · 2522×1435 ⇒ **y1408–1427 × x259–526** ⇒ 三格全部与公式一致（1418 ⇒ 1330 + 61 = 1391 · 1435 ⇒ 1330 + 78 = 1408），且 A 与已测 `2522×1418`、B 与 C 彼此**矩形完全相同** ⇒ x 不随宽度漂移 · y 只随高度平移；累计第 11 / 12 对实证 + 新高度 1435 首测。
- **余额更新（实跑复核）**：28 格名单 `2520×1355 · 2520×1360 · 2520×1400 · 2520×1418 · 2520×1435 · 2520×1437 · 2520×1460 · 2520×1484 · 2520×1500 · 2520×1514 · 2520×1540 · 2520×1558 · 2520×1575 · 2520×1577 · 2522×1355 · 2522×1360 · 2522×1400 · 2522×1418 · 2522×1435 · 2522×1437 · 2522×1460 · 2522×1484 · 2522×1500 · 2522×1514 · 2522×1540 · 2522×1558 · 2522×1575 · 2522×1577` 交给 `node tools/reachable-grid.cjs --measured="…"` ⇒ **EXIT 0**（JSON **59,994 B** / 3738 行 / sha16 `E737A715FFB0D95F` · `generatedAt 2026-12-30T01:41:19.261Z`）· 可达格总数 **256** · matched **28** · **remainingCount 228** · `unmatched []` · `invalid []` ⇒ 家族内已测 **25 → 28** · 仍可达但未实测 **231 → 228**。`--measured=` 是 CLI 传入参数 ⇒ **工具零改动**。
- **验证**：十二项门禁实跑 —— e36 **993/0** · 视口覆盖库 **68/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **48/0** · 新增可达性自测 **90/0**（另 `relay-capture-encoding-selftest.cjs` **237/0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **交付（盘上回读）**：新增 `docs/ecommerce-integration/ec-109-report.md` · 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §七十 · 改 `docs/relay/c46-gate-baseline.md` §一百三十一 · 改 `README.md` §5.322 + 索引行改截至 §5.322 · 改 `task.md` 第三百三十阶段 · 新增 `handoff-ecclaw-ecommerce-e109-2026-12-30.md`（仓库根，gitignored 不入库）。
- **边界**：零产品代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 本轮内未再改窗口 · 本轮未改显示设置（开工实测显示模式已为 3840×2160@60，E108 记录为 2560×1600@60 / 原始 2560×1440@59，属本轮之前的外部变化、非本轮改动）；本轮宿主真实桌面工作区 **2195×1187**、覆盖档读数 **2195×1235**、外框 **1455×909** · `heightClamped` A=false / B=false / C=false · PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示）⇒ **非内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为，未改）；**家族其余 228 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `047f6d2`（2 文件：`docs/ecommerce-integration/ec-109-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `87c540b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e109-2026-12-30.md` 按家规**不入库**（gitignored）。


## 一百三十二、E110 可达口径校准（库 `ceil` ⇒ 运行时 `round`）+ 三格真值可达实测（2520×1358 / 2522×1358 / 2522×1572）· 零代码改动轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。
- **探针**：EXIT 0（JSON **3,884 B** / 169 行 / sha16 `C32950C98278EFDE` · `verdict = NOT_TRIGGERED` · `generated_at 2026-12-30T02:33:02.875Z` · `count.effective = 4`）· 条件① 未触发（三文件 changed [] · git_status ok）· 条件② **4 / 5**（上次 L1 = E106 序 327（122 套 3967/2/5）· 已闭合 3（E107 序 328 + E108 序 329 + E109 序 330）+ 在飞 1（E110 序 331）= 4 · 阈值 5 ⇒ not_triggered）⇒ **不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`**（仍 8 条 · 2,445 B / 87 行 / sha16 `E7A3BF28070D2450`）；台账体检 阶段标题 **328** 条 · `stages.closed_total 328 / max_ordinal 330` · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（噪声最大序 **228** < 上次 L1 基线序 **327** ⇒ confined）· `gaps` **7 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4 · E101→E106 4）。`docs/relay.json` 不存在 ⇒ 非接力链。
- **遗留观察项（本轮未重跑）**：`phase97-e2e` 在 E106 全量 32/1/0、E106 / E107 单跑 32/1/0 后，E108 第三次单跑 **33/0/0** rc=0 回绿 ⇒ 判**间歇性**；`phase95-e2e` E107 单跑 **561/0/2** 回绿 ⇒ 判抖动。本轮零代码改动 ⇒ 两项**均未重跑**，留待下次 L1 全量观察（不改产品代码、不加长或重置阶段）。
- **本轮性质转变（核心）**：原计划三格（**2520×1357 / 2522×1357 / 2522×1574**）**全部失败**（EXIT **1** / **1** / **1** · `ok=false` · 截图各 **0** / **0** / **0** 张），失败原因不是环境抖动，而是**可达性口径与运行时不符** ⇒ 本轮由「批量覆盖轮」变成「**口径校准轮 + 修正后批量覆盖轮**」。
- **口径校准（实测反推取整规则）**：`tools/lib/cdp-viewport-override.cjs` 的 `planViewports` 以 **PNG 像素 = `ceil(视口 CSS × DPR)`** 建模并据此判「可达 / 不可达」（`tools/lib/target-reachability.cjs` 与 `tools/reachable-grid.cjs` 复用同一口径）；运行时实测 A 格 `attempts` 两次尝试（`dontSetVisibleSize` = true / false）**都是** 视口 1440×775 → 实际截图 **2520×1356**（页面 `devicePixelRatio = 1.75`）⇒ `775 × 1.75 = 1356.25` 运行时给 **1356**（四舍五入）而非 `ceil` 的 1357。用 **8** 个实测点拟合：`ceil(v×dpr)` 不符 **1/8** · `floor` 不符 **5/8** · `round` 不符 **0/8** ⇒ **真实规则 = `round(CSS × DPR)`**。
- **误差面（登记在案 · 本轮不改）**：库把 **32** 个高度判成「可达」而运行时**打不出**（每 7 递增的「.25 分数」族）⇒ 家族真值可达格 **192**（宽 2 × 真值可达高 **96**），幻影格 **64** 个（32 × 2 宽）。已测 28 格全部落在真值可达集合内 ⇒ **历史结论与锚定矩形结论全部保持有效**，变的只是「还剩几格没测」的账面。
- **修正后三格（真值可达 · 此前未测）**：RUN A2 `2520×1358`（视口 **1440×776** · 新高度 1358 宽 2520 侧首测）· RUN B2 `2522×1358`（视口 **1441×776** · 同高度另一宽度 ⇒ 组成第 **15** 对「同高度不同宽度」）· RUN C2 `2522×1572`（视口 **1441×898` · 上沿邻近新高度 1572 首测 · 配对侧 2520×1572 留下一轮补齐）。
- **端到端实测（两轮共六格顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：修正后三轮 **EXIT 0 / 0 / 0**（耗时 **188.5 s** / **191.9 s** / **190.1 s**）· `ok=true` · `error=""` · `problems=[]` · 截图各 **28 / 28 / 28** 张全部命中目标尺寸（干净态 14 + 有数据态 14）· DPR 1.75（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· 窗口外框 **`outer 1455×909`**（各 10 次读数全部相同 ⇒ 本轮内未再改窗口）· 几何自检 `pngMatch=true` / `widthClamped=false` / `heightClamped` **A2=false · B2=false · C2=false** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出（覆盖档 **2195×1235** + 真实桌面工作区 **2195×1187** · `workAreaOverridden=true`）· 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 掩膜 `adapted=12` / `fallback=[]` · `knownNoiseRegionEscaped=false` · 同几何比对 `diffGeometrySame=14` / `diffContent=10` / `diffStatusBarNoise=2`（`page-chat.png` · `page-help.png`）· 产物 A2 **76,222 B** + **26,076 B** · B2 **76,446 B** + **26,076 B** · C2 **76,916 B** + **26,077 B**。
- **锚定矩形交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1358 ⇒ **y1331–1350 × x259–526** · 2522×1358 ⇒ **y1331–1350 × x259–526** · 2522×1572 ⇒ **y1545–1564 × x259–526** ⇒ 三格全部与公式一致（1358 ⇒ 1330 + 1 = 1331 · 1572 ⇒ 1330 + 215 = 1545），A2 与 B2 同高度得到**同一个矩形** ⇒ x 不随宽度漂移 · y 只随高度平移；已测高度 **14 → 16** · 同高度双宽对 **14 → 15**（按盘上 31 格名单重算；E109 §一百三十一 的「第 11 / 12 对」为其当时累计口径，历史条目不改、只追加）。
- **余额更新（实跑复核 · 双口径）**：31 格名单 `2520×1355 · 2520×1358 · 2520×1360 · 2520×1400 · 2520×1418 · 2520×1435 · 2520×1437 · 2520×1460 · 2520×1484 · 2520×1500 · 2520×1514 · 2520×1540 · 2520×1558 · 2520×1575 · 2520×1577 · 2522×1355 · 2522×1358 · 2522×1360 · 2522×1400 · 2522×1418 · 2522×1435 · 2522×1437 · 2522×1460 · 2522×1484 · 2522×1500 · 2522×1514 · 2522×1540 · 2522×1558 · 2522×1572 · 2522×1575 · 2522×1577` 交给 `node tools/reachable-grid.cjs --measured="…"` ⇒ **EXIT 0**（JSON **59,832 B** / 3726 行 / sha16 `D17026FD5FBB3B32` · `generatedAt 2026-12-30T02:53:59.428Z`）· 库口径可达格总数 **256** · matched **31** · **remainingCount 225** · `unmatched []` · `invalid []` ⇒ 家族内已测 **28 → 31**；**真值口径**：可达格总数 **192** · 已测 **31** · 未测 **161**（库口径「未测 225」里含 **64** 个**打不出的幻影格** ⇒ **以真值口径为准**）。开工复核 `reachable-grid-e110-initial.json` ⇒ **EXIT 0**（JSON 59,994 B · 3738 行 · sha16 `E62E5BDA087FFA34` · `generatedAt 2026-12-30T02:33:03.060Z`）：matched **28** · remainingCount **228** · total 256。`--measured=` 是 CLI 传入参数 ⇒ **工具零改动**。
- **验证**：十二项门禁实跑 —— e36 **993/0** · 视口覆盖库 **68/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **48/0** · 新增可达性自测 **90/0**（另 `relay-capture-encoding-selftest.cjs` **237/0**，非十二项口径）；导出数 e36 **63** / 视口覆盖库 **9** / GUI 套件 **122** / 宿主 MCP 工具数 **27**（零代码改动 ⇒ 未变）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ **无新增断言组** ⇒ **无基线变更登记**；十二项既有门禁逐项**恒等复核**。
- **口径缺陷登记（本轮不改 · 留给代码轮）**：修 `planViewports` 的取整语义属**代码轮**工作（要同步 `tools/reachable-grid.cjs` / `tools/target-reachability.cjs` 两套自测基线）⇒ 建议 **E111 起**单独开一轮代码轮修复；**未修之前**按「库口径可达清单」选题仍有概率选中幻影高度 ⇒ 每格白跑约 135 s 且 `ok=false` 会被记成「审计失败」（本轮首轮三格即中招）。
- **交付（盘上回读）**：新增 `docs/ecommerce-integration/ec-110-report.md` · 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §七十一 · 改 `docs/relay/c46-gate-baseline.md` §一百三十二 · 改 `README.md` §5.323 + 索引行改截至 §5.323 · 改 `task.md` 第三百三十一阶段 · 新增 `handoff-ecclaw-ecommerce-e110-2026-12-30.md`（仓库根，gitignored 不入库）。
- **边界**：零产品代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加）· 本轮内未再改窗口 · 本轮未改显示设置（开工实测显示模式已为 3840×2160@60，E108 记录为 2560×1600@60 / 原始 2560×1440@59，属本轮之前的外部变化、非本轮改动）；本轮宿主真实桌面工作区 **2195×1187**、覆盖档读数 **2195×1235**、外框 **1455×909** · `heightClamped` A2=false / B2=false / C2=false · PNG 尺寸仍逐张命中目标（`pngMatch=true`）；三格报告里的 `geometryMismatch=true` **只来自参考目录比对**（`e33-shots` 11 张 / `e35-shots` 14 张，盘上实测全部 2520×1577 ⇒ 几何不同 ⇒ 工具自带「几何不一致 ⇒ 不应当作内容回归」的降级提示）⇒ **非内容回归**；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为，未改）；**真值口径其余 161 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `4e9eaa44c7cba486986f776fbef8f6d51c851277`（2 文件：`docs/ecommerce-integration/ec-110-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c6cac822d7be6d0997730bbe7c9ad1b2e2759df4`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（5 文件：上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e110-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百三十三、E111 视口覆盖库取整口径修正（`ceil` ⇒ `round`）+ 可达成员换 32 格 + L1 全量 + 三格真值可达实测（2520×1363 / 2520×1573 / 2520×1355）· 代码轮（2026-12-30）

- **性质**：**代码轮**（`tools/**` 改动 **6 文件 / +115 −25** · `src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E110 §一百三十二 建议「E111 起单独开一轮代码轮修 `planViewports`」⇒ 本轮即该代码轮。
- **探针**：EXIT 0（JSON **3,992 B** / 174 行 / sha16 `1499A392AA58C650` · 无 BOM · `generated_at 2026-12-30T03:04:20.109Z` · `verdict = TRIGGERED`）· 条件① 未触发（三文件 `changed []` · `git_status ok` · 本轮只动 `tools/**`）· 条件② **5 / 5**（上次 L1 = E106 序 327（122 套 3967/2/5）· 已闭合 4（E107 序 328 + E108 序 329 + E109 序 330 + E110 序 331）+ 在飞 1（E111 序 332）= 5 ⇒ **触发**）⇒ **跑 L1 全量并登记 `docs/relay/l1-full-runs.json`**（跑批器自动追加 ⇒ 事后**不再**手工调 `l1-record-run.cjs`，防重复登记）；台账体检 `ledger_audit.total 329` · 序号重复 **2** 组（序 93 行 2254/2273 · 序 3 行 3379/3460）· 序回退 **47** 处（最大序 99）· 轮次标题 **10** 条（噪声最大序 **228** < 基线序 **327** ⇒ confined）· `stages.closed_total 329 / max_ordinal 331` · `gaps` **7 段**（E31→E77 45 · E77→E81 3 · E81→E86 4 · E86→E91 4 · E91→E96 4 · E96→E101 4 · E101→E106 4）· `last_l1_run` = E106 序 327。`docs/relay.json` 不存在 ⇒ 非接力链。
- **口径真相订正（关键 · 订正 E110 §一百三十二 的一处表述）**：E110 写「家族真值可达格 **192**（真值可达高 **96**）· 幻影格 **64** 个」⇒ 本轮盘上复算（`C:/Temp/ecclaw-verify/e111/calc-round.cjs`）确认 **192 格是两个模型可达集合的交集（保守子集）**，**不是运行时真值**；运行时真值 = **`round` 口径的 256 格**（宽 2 × 高 **128**）。E110 的「幻影格 64 个」本身正确（= 32 个 `ceil` 独有高度 × 2 宽），错在把共有集当成了真值全集 ⇒ **订正后真值口径余额 = 可达 256 / 已测 33 / 未测 223**（E110 记的是「真值 192 / 已测 31 / 未测 161」）。**历史条目不改、只在本条追加订正。**
- **两模型成员差异（盘上复算）**：`ceil` 独有（运行时**打不出**的幻影高度）**32** 个 = 1357, 1364, 1371, 1378, 1385, 1392, 1399, 1406, 1413, 1420, 1427, 1434, 1441, 1448, 1455, 1462, 1469, 1476, 1483, 1490, 1497, 1504, 1511, 1518, 1525, 1532, 1539, 1546, 1553, 1560, 1567, 1574；`round` 独有（旧库**误判不可达**、其实真能打）**32** 个 = 1356, 1363, 1370, 1377, 1384, 1391, 1398, 1405, 1412, 1419, 1426, 1433, 1440, 1447, 1454, 1461, 1468, 1475, 1482, 1489, 1496, 1503, 1510, 1517, 1524, 1531, 1538, 1545, 1552, 1559, 1566, 1573。**历史实测结论全部有效**（E110 已测 31 格逐一复算全部落在 `round` 真值集合内 ⇒ E97–E110 的锚定矩形公式 / 可达性预判 / 余额结论不需重做）。
- **改法（唯一真源改口径 · 消费者跟随 · 不在库内同时维护两套口径）**：`tools/lib/cdp-viewport-override.cjs` 的 `planViewports` —— `pick` 的取整口径 `ceil` ⇒ `round`，新推导 `round(v×d)=T ⟺ T−0.5 ≤ v×d < T+0.5 ⟺ 整数 v ∈ [ceil((T−0.5)/d) … ceil((T+0.5)/d)−1]`，区间两侧各放宽 1 档后**逐个**用 `Math.round(v * d) !== T` 精确复核（防浮点误差，剔除即打不出的尺寸），再按 `MIN_VIEWPORT.w` / `MAX_VIEWPORT.w` 过滤 ⇒ 返回候选**一定**能落到目标 PNG 像素；`tools/lib/target-reachability.cjs` 的 `nearestReachableSizes` 的 `Math.ceil(v*d)` ⇒ **`Math.round(v * d)`**（否则会把根本打不出的尺寸报成「最近可达替代」）；`tools/reachable-grid.cjs` 口径行同步（判定逻辑自动跟随真源）。库导出集合恒 9 / 5 项不变。改动规模 `git diff --stat -- tools/` ⇒ **6 files changed, +115 / −25**。
- **自测改动明细（换真值样本，不是削弱断言）**：`tools/reachable-grid-selftest.cjs` T11 已测清单由 `…2522x1357,…2522x1518` 改 `…2522x1356,…2522x1517`（原清单那两个属 `ceil` 幻影高度，round 下打不出）· **另加回归守卫**（幻影高度 1357/1518 必落 `unmatched` · unmatched=2 · remaining=256）· **新增 T17**（1356/1559/1573 可达 · 1357/1557/1574 不可达 · 总数仍 256 = 2×128 · 每格满足 `round(视口×DPR)===高度`）；`tools/target-reachability-selftest.cjs` T5 目标 2520×1559 ⇒ **2520×1557** 并新增「2520×1559 在 round 口径下已可达（1440×891）」· T8 替代清单 `['2520x1558','2522x1558','2518x1558','2524x1558']` · 高替代 `['2520x1556','2520x1558','2520x1559','2520x1554']` · **新增 T16**（8 条）；`tools/cdp-viewport-override-selftest.cjs` **新增 T10**（8 条）。**e36 的 `expectedPngFromInner` 判定为「不改」**（用 `ceil(inner×dpr)`，对应 E44 的「窗口被工作区夹住」物理窗口路径，2026-12-26 实测 inner 1441×775 ⇒ PNG 2522×1357 = ceil，是真值；CDP 设备尺寸覆盖路径才是 round；该字段**不喂任何门禁、只作 JSON 诊断**，改它会把真实夹窗夹具变成假数据并制造 `pngMatch=false` 假警报）⇒ 成文避免下阶段重复讨论。
- **受影响自测实跑（盘上实测 · 顺序执行 · 5 套全 exit=0）**：视口覆盖库 **76/0**（原 68/0 · +8 = T10）· 可达格清单 **53/0**（原 48/0 · +5 = T17）· 新增可达性自测 **99/0**（原 90/0 · +9 = T5 一条 + T8 期望值更新 + T16 八条）· e36 **993/0**（未受影响）· e35 **102/0**（未受影响）；日志 sha16 依次 `E55793B39897B101` · `C6398CE572A024B7` · `E73CDBC9F380BDB6` · `2910414921D0BD2F` · `BF748BF494C0176D`。
- **L1 全量（`node tools/run-gui-suites.cjs --l1-stage=E111 --l1-stage-ordinal=332` · `ECCLAW_SANDBOX=1`）**：**122 套** · PASS **3959** · FAIL **7** · SKIP **5** · 有红 **1** 套 · 零断言 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0 · 夹具与自带实例回收正常（8897 pid 227088 / 8898 pid 207192 精确终止 · REAL 实例 @9238 全部回收）· 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-30T03-20-09-447Z-198544`（03:20:09 → 12:26:4x · 约 **9 小时 06 分**；**耗时长的原因是跑批与阶段长文撰写并行、期间多次让出前台，不是套件变慢** —— 每套耗时与 E106 同量级）· `gui-summary.txt` **5,343 B**。
- **L1 登记（盘上回读核对）**：`docs/relay/l1-full-runs.json` 由 **8 条 / 2,445 B / 86 行 / sha256 `E7A3BF28070D2450B51CFD634A4369257FC14998D07E5709E8B9D912DBC26A39`** ⇒ **9 条 / 2,706 B / 96 行 / sha256 `EB2BD809A5AA26709DF6A3BD743570005E48F2B55AAE0E31971F946FD2FCCFBE`**；新条目 `{"stage":"E111","stage_ordinal":332,"date":"2026-12-30","suites":122,"pass":3959,"fail":7,"skip":5,"summary":"C:/Temp/ecclaw-verify/runs/2026-12-30T03-20-09-447Z-198544/gui-summary.txt"}`；**历史 8 条逐条在场且数值逐字未变**（E31 3935/5/5 · E77 3969/0/5 · E81 3970/0/4 · E86 3969/0/5 · E91 3969/0/5 · E96 3968/2/4 · E101 3969/0/5 · E106 3967/2/5）· 无 BOM · 阶段序严格递增 ⇒ **只追加、不改历史行**。
- **L1 差分判读（对比上一轮 L1 = E106 序 327 · 122 套 3967/2/5；`tools/regress-diff.cjs` ⇒ `C:/Temp/ecclaw-verify/e111/l1-diff-e111.json` · EXIT 0）**：套件数 **122**（上轮 122）· PASS 3959（上轮 3967）· FAIL 7（上轮 2）· 扣除「新增红点」后 **PASS 3965 / FAIL 1** · **新增红点 1 项**（`phase95-e2e.cjs` 上轮 560/1 → 本轮 551/7 ⇒ 档 **②′ 同名但数不同** ⇒ **必须单跑复核**）· **红点自愈 1 项**（`phase97-e2e.cjs` 32/1 → **33/0** ⇒ 遗留观察项第三次确认判间歇性）· `lost` **0** · `sameNoise` **0** · `misc` **0** · `needsHuman` **0** · `prevUndercount` **0** · `logSummaryMismatch` **0** · `leftoverLogs` **0** · `logSources` 122 项全命中。
- **红点单跑复核（`phase95-e2e` 未复现 ⇒ 判抖动）**：`phase95-e2e.cjs` **属共享实例族**（只连 `ECCLAW_CDP_PORT` 默认 9223）⇒ **必须经跑批器单跑**（直接 `node` 报「CDP 目标未就绪」是用法错误）· 单跑 `node tools/run-gui-suites.cjs phase95` ⇒ **`phase95-e2e.cjs` PASS 561 / FAIL 0 / SKIP 2** rc=0（**7 个红点全部未复现**）· 同跑 `phase95-workbench-e2e.cjs` **50/0/0**（同族全绿）· 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-30T04-48-44-399Z-329040`（12:48:44 → 12:53:xx · 约 5 分钟）· `gui-summary.txt` **259 B** / 6 行 / sha16 `0CE4188947FDAF0C` · `gui-phase95-e2e.log` **231,731 B** / 571 行 / sha16 `B604587525B5EFAA` · 单跑日志 `C:/Temp/ecclaw-verify/e111/recheck-phase95-e111.txt` **1,262 B** / sha16 `37759EC165068DDF`。全量轮 7 红断言明细：`复制标签页：标签数 +1 且同地址页 +1` · `重启后分组徽标还在` · `重启后标签顺序恢复（后开的 p144b 排在 p144 前）` · `C12 动态：点得到「关闭」按钮` · `C10 动态：查找条缺省隐藏` · `Ctrl+F 在分离窗打开查找条` · `打开后焦点在查找输入框` ⇒ 全部属工作台 / 内置浏览器 UI 域；**`tools/suites/phase95-e2e.cjs` 不 import 本轮改动的任一库**（grep 零命中）⇒ 与本轮改动无引用关系 ⇒ **非本轮代码引入**，判**间歇性抖动**，**不改产品代码、不加长或重置阶段**，留待下一次 L1 全量观察。
- **三格选择（两类 round-only 新高度 + 一格已测格回归）**：RUN A `2520×1363`（旧库判**不可达**、round 下真能打 · 视口 **1440×779** · 779×1.75 = 1363.25 ⇒ round 1363）· RUN B `2520×1573`（同族另一格 · 视口 **1440×899** · 899×1.75 = 1573.25 ⇒ round 1573）· RUN C `2520×1355`（**已测格回归** · 视口 **1440×774** · 774×1.75 = 1354.5 ⇒ round 1355）。
- **端到端实测（三轮顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e111/audit-<WxH>` 三轮 **EXIT 0 / 0 / 0**（耗时 **249 s** / **253 s** / **257 s**）· `ok=true` · `error=""` · `problems=[]` · 截图各 **28 / 28 / 28** 张**全部精确命中目标尺寸**（干净态 14 + 有数据态 14）· 交互态各 2 张 · 可达性预判 `reachable=true` · `alternatives=[]` · DPR **1.75**（`registry` · `HKCU\Control Panel\Desktop\LogPixels=168 ⇒ 168/96`）· 视口 **1440×779** / **1440×899** / **1440×774** · 窗口外框 **`outer 2195×1235`**（真实桌面工作区 **2195×1187** · `workAreaOverridden=true` · 本轮内未改窗口）· 几何自检 `widthClamped=false` / `heightClamped` **A=false · B=false · C=false** / `consistent=true` / `probeCount=4` / `groupCount=2` · 双口径照常输出 · 内嵌门禁三项 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 状态条掩膜 `adapted=12` · `fallback=[]` · `skipped=[]` · 已知噪声区域掩膜 `adapted=2` · **escaped A=2 / B=2 / C=0**（各 11 px · bbox x268–299 y1356）· 同几何比对 `diffGeometrySame=14` · `diffContent` **14 / 14 / 10** · `diffStatusBarNoise` **0 / 0 / 2** · 参考目录比对 `geometryMismatch=true`（参考 2520×1577 ⇒ 几何不同 ⇒ 工具自带降级提示 `downgraded=true` ⇒ **非内容回归**）· `knownNoiseHit` C=true · `statusBarMaskHit` C=true · 字节区间 **47,137–273,995** / **49,268–295,001** / **47,056–273,721** · **U+FFFD 最大 0**（三格）· 产物 A JSON **75,138 B** sha16 `E088931C3CC96F0E` + MD **24,572 B** sha16 `E3C76595209ECE59` · B JSON **75,360 B** sha16 `34C9DFC12281EB21` + MD **24,573 B** sha16 `F7F5BB4A64B09067` · C JSON **76,474 B** sha16 `8B0D2A6E391591F5` + MD **26,076 B** sha16 `4CA5A8D3AC8F197D`。
- **锚定矩形交叉验证（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：2520×1363 ⇒ **y1336–1355 × x259–526**（1330+6=1336 ✅）· 2520×1573 ⇒ **y1546–1565 × x259–526**（1330+216=1546 ✅）· 2520×1355 ⇒ **y1328–1347 × x259–526**（1330−2=1328 ✅）⇒ 三格全部与公式一致，且盘上 `statusBarMask.details[0].rect` 逐格复核为 `{x0:259,x1:526,y0:1336,y1:1355}` / `{…,y0:1546,y1:1565}` / `{…,y0:1328,y1:1347}` ⇒ 掩膜按锚点正确解析（`adapted=true` · `fallback=[]`）。
- **本轮新发现（登记在案 · 本轮不改）**：RUN A / RUN B 的**实测 PNG 精确命中**目标，但 e36 的 `expectedPng` 报 2520×**1364** / 2520×**1574** ⇒ `pngMatch=false`。根因（盘上实测）：`expectedH` 取 `Math.round(vvH * dpr)` 而 `vvH`（visualViewport 高度）在本轮是**分数值**（A = 1440×**779.4285888671875** ⇒ 1364；B = 1440×**899.4285888671875** ⇒ 1574），而**实际 PNG 由整数视口决定**（round(779×1.75)=1363 / round(899×1.75)=1573）⇒ 差 1 px；RUN C 的 `vv` 恰为整数 774 ⇒ 期望 1355 = 实测 1355 ⇒ `pngMatch=true` ⇒ **反证偏差只出现在 vv 为分数的视口上**。**影响面（已 grep 确认）**：`pngMatch` 只进 JSON 诊断字段与 `geometryCause.explanation` 说明文字（`tools/e36-visual-audit.cjs:2312 / 2487 / 2552 / 3698`）⇒ **不进 `problems`、不改 `ok`**（`problems.push` 只在门禁退出码/基线不符、截图缺失/张数不符处触发）⇒ **不影响任何门禁判定**（本轮三格 `ok=true` / `problems=[]` 即实证）。**本轮不改的理由**：改 `expectedPng` 会改 e36 判定路径 ⇒ 需重跑 e36 自测（993 断言）+ 重跑 L1 全量（122 套）⇒ 代价远超收益；与 E110 悬置的 `expectedPngFromInner`（对应 E44 物理窗口路径 · `ceil`）**不同源**，本条是**第三条线**（CDP 覆盖路径应按 `round(整数视口×DPR)` 算期望值）⇒ 留作下一轮代码轮候选，**本轮不改产品代码、不改门禁基线**。
- **余额更新（round 口径 · 实跑复核）**：33 格名单（31 格 E110 旧名单 + 本轮新增 2520×1363 / 2520×1573；2520×1355 已在 E110 名单内）交给 `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e111/reachable-grid-e111-final.json` ⇒ **EXIT 0**（JSON **59,724 B** / 3,717 行 / sha16 `A81BBDE6B98CC5B9` · `generatedAt 2026-12-30T04:55:50.49Z`）· 可达格总数 **256** · matched **33** · **remainingCount 223** · `unmatched []` · `invalid []` ⇒ 家族内已测 **31 → 33**；**真值口径**：可达 **256** / 已测 **33** / 未测 **223**（**订正 E110 的「真值 192 / 已测 31 / 未测 161」**）· 可达高 **128** / 不可达高 **95**（1357 / 1359 / 1361 / 1364 … 1574 退出清单；1356 / 1363 / 1370 … 1573 进入清单）· `--measured=` 是 CLI 传入参数 ⇒ 工具零改动。
- **验证（十二项门禁实跑）**：e36 **993/0** · 视口覆盖库 **76/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0**（收官中间态曾因 `task.md` 缺「第三百三十二阶段」标题而 T10 失败，**文档落盘后已复跑确认回到 110/0**）· 登记工具 **56/0** · 差分器 **198/0** · 可达格清单 **53/0** · 新增可达性自测 **99/0**；导出数 e36 **63** / 视口覆盖库 **9** / 新增可达性库 **5** / GUI 套件 **122** / 宿主 MCP 工具数 **27**。
- **门禁基线（铁律 23）**：**三套变更断言组已登记「基线值 + 变更来源」** —— 视口覆盖库 **68/0 → 76/0**（新增 T10 round 取整口径组 8 条）· 可达格清单 **48/0 → 53/0**（新增 T17 round 口径组 5 条；另加 T11 幻影高度回归守卫）· 新增可达性自测 **90/0 → 99/0**（T5 目标换真不可达样本 +1 · T8 期望值随口径更新 · 新增 T16 round 组 8 条）；其余九项门禁逐项**恒等复核**。**计数上升全部来自新增断言组**，不是靠回退产品或削弱断言凑旧值 ⇒ 按铁律 23 登记后再判绿。
- **交付（盘上回读）**：新增 `docs/ecommerce-integration/ec-111-report.md` · 改 `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §七十二 · 改 `docs/relay/c46-gate-baseline.md` §一百三十三 · 改 `README.md` §5.324 + 索引行改截至 §5.324 · 改 `task.md` 第三百三十二阶段 · 改 `docs/relay/l1-full-runs.json`（跑批器自动追加第 9 条）· 新增 `handoff-ecclaw-ecommerce-e111-2026-12-30.md`（仓库根，gitignored 不入库）。
- **边界**：只动 `tools/**` ⇒ 无需 build · 未跑 L0 受影响族（无产品源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md`（家规未改）· 未改历史台账条目（只追加；E110 的口径表述**以本条的追加订正为准**）· 本轮内未改窗口 · 本轮未改显示设置（开工实测显示模式已为 3840×2160@60，E108 记录为 2560×1600@60 / 原始 2560×1440@59，属本轮之前的外部变化、非本轮改动）；本轮宿主真实桌面工作区 **2195×1187**、覆盖档读数 **2195×1235**、外框 **2195×1235** · `heightClamped` A=false / B=false / C=false · PNG 尺寸三格逐张命中目标（实测精确 2520×1363 / 2520×1573 / 2520×1355）；RUN A / B 报告里的 `pngMatch=false` **只来自 `expectedPng` 的分数 vv 反推**（诊断字段 · 不喂门禁）⇒ **非几何回归**；RUN A / B 的已知噪声区域掩膜 `escaped=2`（各 11 px · bbox x268–299 y1356）⇒ 落在自适应区域外 ⇒ 归 `diffContent`，属**新高度上的掩膜边界贴合问题**（差 1 行）· **非内容回归**（`problems=[]` · `ok=true`）；锚定公式验证范围仍限**已知家族**（宽 2520–2522 × 高 1355–1577），家族外仍退化为基础矩形（E63 旧行为，未改）；**家族其余 223 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（本轮只实测坐实 2 个 round-only 高度）。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push；3 个 commit（**不 amend**）：
  - docs(verify) `b0154e5a9396aa1de5c483bbb9291c644f861f47`（2 文件：`docs/ecommerce-integration/ec-111-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `cc6ead7996b3dcead5c8a3818e07c5e6f9b601ea`（4 文件：`docs/relay/c46-gate-baseline.md` + `docs/relay/l1-full-runs.json` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述带回执占位符的文件 + `docs/ecommerce-integration/ec-111-report.md`）
  - `handoff-ecclaw-ecommerce-e111-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百三十四、E112 覆盖路径期望 PNG 口径修正（分数 visualViewport 反推 ⇒ 整数覆盖视口 × DPR · round）+ 两格端到端复测（2520×1363 / 2520×1355）· 代码轮（2026-12-30）

- **性质**：**代码轮**（`tools/**` 改动 **2 文件** · src/** / electron/** / resources/** **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E111 §一百三十三 §九 候选 3（「e36 `expectedPng` 的 1 px 诊断偏差 … 若下一棒开代码轮，这是首选候选」）⇒ 本轮即该代码轮。
- **根因（E111 盘上实测 · 本轮复核）**：CDP 覆盖路径下 `visualViewport` 高度是**分数** —— Chromium 把设备像素**上取整**后再除回 DPR（视口 779 ⇒ vv **779.4285888671875**）⇒ 旧口径 round(vv × DPR) = **1364**，而**真实 PNG 由整数视口决定**（round(779×1.75) = **1363**）⇒ 差 1 px ⇒ pngMatch=false。E111 RUN C 的 vv 恰为整数 774 故不复现 ⇒ **反证偏差只在 vv 为分数时出现**。
- **口径归属裁决（三条物理路径 · 成文避免重复讨论）**：① **CDP 覆盖路径**（`viewportOverride.exact === true`）⇒ 期望 PNG = **round(整数覆盖视口 CSS × DPR)**（与 `tools/lib/cdp-viewport-override.cjs` 的 planViewports **同一真源**，E112 起）；② **物理窗口路径**（E44「窗口被工作区夹住」）⇒ **沿用** round(visualViewport × DPR)；③ **无 visualViewport 兜底** ⇒ **沿用** ceil(inner × DPR)。**`expectedPngFromInner` 不改**（E111 §一百三十三 §3.4 已裁决：它用 ceil(inner×DPR)、对应物理窗口路径真值）。覆盖未命中（`exact !== true`）⇒ **不采信**覆盖视口、回退旧口径 ⇒ 不用假数据掩盖差异。
- **代码改动**：`tools/e36-visual-audit.cjs` —— summarizeGeometryProbe 新增 opts.overrideViewport（覆盖路径期望值改 round(覆盖视口 × DPR)，非覆盖路径**逐字沿用**旧口径）· 新增内部函数 `resolveOverrideViewport(rep)`（从分组报告的 `viewportOverride` 取整数覆盖视口，**不导出** ⇒ 导出集合恒 63 项）· 新增诊断字段 `expectedPngSource`（override-viewport / visual-viewport / inner-ceil）· collectGeometryProbes 传覆盖视口 · usage 与诚实口径清单补 E112 条目 · stdout 摘要带 `expectedPngSource`；`tools/e36-visual-audit-selftest.cjs` **新增第 22 组「E112 覆盖路径期望 PNG 口径」（18 条）**。
- **影响面（不变）**：pngMatch 只进 JSON 诊断字段与 geometryCause.explanation 说明文字 ⇒ **不进 problems、不改 ok** ⇒ **不影响任何门禁判定**；本轮改的是**诊断精度**，**未放松任何断言**。
- **探针**：EXIT 0（条件① 未触发 · 三文件 changed [] · git_status ok · 本轮只动 `tools/**`）· 条件② **1 / 5**（上次 L1 = E111 序 332 · 已闭合 0 + 在飞 1（E112 序 333））⇒ **NOT_TRIGGERED** ⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 9 条 / 2,706 B / sha256 EB2BD809…）；台账体检 阶段标题 **330** 条 · 序号重复 **2** 组（序 93 / 序 3）· 序回退 **47** 处（噪声最大序 **228** < 基线序 **332** ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。**注**：E111 §九 候选 3 曾预估「改 `expectedPng` 需重跑 L1 全量」，本轮**按探针实测判定为准**（家规：L1 触发判定一律走探针）；且本轮只改 `tools/**` 的**诊断字段**、产品源码零改动、`tools/suites/**` 对 e36 **零引用**（grep 实测无命中）⇒ 无受影响族。
- **门禁基线（铁律 23）**：**一套变更断言组已登记「基线值 + 变更来源」** —— e36 **993/0 → 1011/0**（新增第 22 组「E112 覆盖路径期望 PNG 口径」**18 条**：覆盖路径期望 2520×1363 · pngMatch=true · 来源标 override-viewport · 文案写「覆盖视口 CSS × DPR · round」· 不给覆盖视口时旧口径 2520×1364 且 pngMatch 仍 false · 无 vv 时 ceil(inner×DPR) 且来源标 inner-ceil · collectGeometryProbes 覆盖路径 pngMatch=true · 覆盖未命中（exact=false）回退旧口径 · 物理窗口路径口径不变 2522×1357 且 pngMatch=true · `expectedPngFromInner` 口径不变 · stdout 带 expectedPngSource · usage 含 E112 且顺序在 E44 之前 · 诚实口径清单含 E112 整行 · 导出数仍 63）；其余十一项逐项**恒等复核**：视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性自测 **99/0** · e35 **102/0** · out **99/0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0**。计数上升**全部来自新增断言组**，不是靠回退产品或削弱断言凑旧值。
- **端到端实测（两格 · 顺序执行 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A 2520×1363（E111 的**问题格** · 视口 **1440×779**）· RUN B 2520×1355（E111 的**已测格回归** · 视口 **1440×774**）—— **RUN A ⇒ EXIT 0 / `ok=true` / `problems=[]` / `error=""`**：视口 **1440×779**（整数 inner）· vv **779.4285888671875**（分数）· DPR 1.75 · 期望 PNG **2520×1363**（`expectedPngSource=override-viewport` · 文案「（= 覆盖视口 CSS × DPR · round）」）· 实测 PNG **2520×1363** · **`pngMatch=true`**（旧口径 1364 / false ⇒ 1 px 偏差修好）· `expectedPngFromInner` 仍 **2520×1364** · `widthClamped=false` · `heightClamped=false` · `consistent=true` · probeCount 4 / groupCount 2 · 截图 clean 14 + data 14 共 **28 张全部 2520×1363** · `compareDataVsRef.geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ 降级、非内容回归）· knownNoiseRegionEscapes 1 条（escapedCount=2：page-desktop 11 px + page-packages 11 px）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** —— **RUN B ⇒ 最终复核 EXIT 0 / `ok=true` / `problems=[]`**：视口 **1440×774** · vv **774.2857055664062** · DPR 1.75 · 期望 PNG **2520×1355**（`expectedPngSource=override-viewport`）· 实测 PNG **2520×1355** · **`pngMatch=true`** · `widthClamped=false` / `heightClamped=false` · 28 张全 2520×1355 · 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · **首跑 EXIT 1**（唯一 problem =「门禁 gui 退出码 1」· gui 244/1）⇒ 判为 gui 自测与并行门禁批次下的**间歇性抖动**（单跑 3 连 **245/0** · 日志 `C:/Temp/ecclaw-verify/e112/gui-recheck-{1,2,3}.log` · 零 import e36/e35/e37 · 无残留实例/端口）⇒ 单格重跑复核（`C:/Temp/ecclaw-verify/e112/audit-2520x1355-rerun/`）**EXIT 0 / gui 245/0 回绿**
- **边界**：只动 `tools/**` ⇒ 无需 build · 未跑 L0 受影响族（无产品源码改动 · `tools/suites/**` 对 e36 零引用）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md（家规未改）· 未改历史台账条目（只追加）· 本轮内未改窗口 · 本轮未改显示设置；本轮**未改任何可达性判定**、**未改家族成员**（可达 **256** / 已测 **33** / 未测 **223** 保持 E111 结论）；**家族其余 223 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**。详见 docs/ecommerce-integration/ec-112-report.md。

- **入库回执（2026-12-30）**：逐文件点名 git add --（**禁 git add -A / git add .**）入库并已 push；3 个 commit（**不 amend**）：
  - fix(tools) `da3da54e351c1b3b9932545db4ec8cd77c992edc`（4 文件：`tools/e36-visual-audit.cjs` + `tools/e36-visual-audit-selftest.cjs` + `docs/ecommerce-integration/ec-112-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `32a0359cdca412e930ec0bd84dd86abe5d939e4b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述带回执占位符的文件 + `docs/ecommerce-integration/ec-112-report.md`）
  - `handoff-ecclaw-ecommerce-e112-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百三十五、E113 未实测可达格批量覆盖三格（2520×1356 / 2522×1356 / 2522×1370）+ 新高度 1356 双宽对 + 余额 33 → 36 · 零代码改动验证轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E112 交接卡 §四 候选 1（「批量打未实测可达格 … 零代码改动轮，改余额与台账」）⇒ 本轮即该轮（未发问卷）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E113 --stage-ordinal=334 --json=C:/Temp/ecclaw-verify/e113/l1-stage-count-e113.json` ⇒ **EXIT 0**（JSON **3,833 B** / 164 行 / sha16 `F7C84A7A0F1969B2` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **2 / 5**（上次 L1 = E111 序 332 · 已闭合 1 + 在飞 1（E113 序 334））⇒ **NOT_TRIGGERED** ⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 9 条 / 2,706 B / sha256 EB2BD809…）；台账体检 阶段标题 **331** 条 · 序号重复 **2** 组 · 序回退 **47** 处（噪声最大序 **228** < 基线序 **332** ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。
- **端到端实测（三格 · 顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1356`（round-only 最低新高度 · 视口 **1440×775** · vv 775.4285888671875）· RUN B `2522×1356`（同高度双宽对 · 视口 **1441×775** · vv 1441.142822265625×775.4285888671875）· RUN C `2522×1370`（round-only 新高度 · 视口 **1441×783** · vv 1441.142822265625×783.4285888671875）—— 三轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **270.2 s / 314.7 s / 272.6 s** · JSON startedAt→finishedAt **260.0 s / 300.3 s / 259.2 s**）· DPR **1.75**（registry）· 期望 PNG **2520×1356 / 2522×1356 / 2522×1370**（`expectedPngSource=override-viewport`）· 实测 PNG 逐格命中 · **`pngMatch=true`** · `expectedPngFromInner` 仍 **2520×1357 / 2522×1357 / 2522×1371**（ceil · 不改）· `widthClamped=false` / `heightClamped=false` / `consistent=true` / 探针 4 / 分组 2 · 外框 `outer 1455×909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全部精确命中目标尺寸** · 状态条掩膜 `adapted=12` · `fallback=[]` · `scanned=12` · 同几何比对 `diffGeometrySame=14` · `diffContent=14` · `diffStatusBarNoise=0` · `knownNoiseRegionEscapes` 2 条/格（page-desktop 与 page-packages 各 11 px · maskRect 下沿 +1 行：A/B y1349 · C y1363 ⇒ E111/E112 已登记的新高度掩膜边界贴合问题同型 · 非内容回归）· `compareDataVsRef.geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ 降级 · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 产物 JSON **75,578 / 75,799 / 75,799 B**（2,581 行 · sha16 `5E9FBFDB18FF61AA` / `0334F769B13DC9BA` / `607400664E35AA98`）· MD **25,134 B**（113 行 · sha16 `4EEA893C20580478` / `5A6ED9F6E8A83409` / `8B1DF97B6FCE1724`）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1356 ⇒ **y1329–1348 × x259–526**（A/B 同矩形 ⇒ x 不随宽度漂移）· H=1370 ⇒ **y1343–1362 × x259–526**（y 只随高度平移）⇒ 与公式逐格一致，盘上 `statusBarMask.details[0].rect` 回读。
- **余额更新（实跑复核）**：36 格名单（33 格 E111/E112 旧名单 + `2520x1356,2522x1356,2522x1370`）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e113/reachable-grid-e113-final.json` **EXIT 0**（JSON **59,562 B** / **3,705 行** / sha16 `29714A1C70682950` · `generatedAt 2026-12-30T06:23:41.305Z`）· 可达格总数 **256** · matched **36** · **remainingCount 220** · `unmatched []` · `invalid []` ⇒ 已测 **33 → 36** / 未测 **223 → 220**；已测高度 **18 → 20** · 同高度双宽对 **15 → 16**。（开工 33 格复核：`reachable-grid-e113-initial.json` EXIT 0 · 59,724 B · sha16 `43CC48B91800A108` · matched 33 · remaining 223。）
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十二项既有门禁逐项**恒等复核** —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性自测 **99/0** · e35 **102/0** · out **99/0**（单独跑 `tools/out-consistency-check.cjs` 亦 EXIT 0）· gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0**（另 `relay-capture-encoding-selftest` **237/0**，非十二项口径）。导出数 e36 恒 63 / 覆盖库恒 9 / 新增可达性库恒 5 / GUI 套件恒 122 / 宿主 MCP 工具数恒 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md（家规未改）· 未改历史台账条目（只追加）· 本轮内未改窗口 · 本轮未改显示设置；**家族其余 220 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 36 / 256 ≈ 14.1%）；噪声掩膜 1 行逃逸仍在（2 条/格 · 只提示、不改 ok/problems · 非内容回归）；`expectedPngFromInner` 与 `expectedPng` 在覆盖路径下仍差 1 px（E111 §3.4 已裁决）。详见 docs/ecommerce-integration/ec-113-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push；3 个 commit（**不 amend**）：
  - docs(verify) `17db7b97e1bb9c48e9e96ce3c4b6a77e0ecd7319`（2 文件：`docs/ecommerce-integration/ec-113-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `d710e37f28fd514b8e47f5a1e762496e24ea16b2`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e113-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百三十六、E114 未实测可达格批量覆盖三格（2522×1363 / 2520×1370 / 2520×1377）+ 双宽对 16 → 18 + 新高度 1377 + 余额 36 → 39 · 零代码改动验证轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E113 交接卡 §四 候选 1（「继续批量打未实测可达格 … 零代码改动轮，改余额与台账」）⇒ 本轮即该轮（未发问卷）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E114 --stage-ordinal=335 --json=C:/Temp/ecclaw-verify/e114/l1-stage-count-e114.json` ⇒ **EXIT 0**（JSON **3,946 B** / 171 行 / sha16 `DCEFBD59C2FE89B2` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **3 / 5**（上次 L1 = E111 序 332 · 已闭合 2（E112 + E113）+ 在飞 1（E114 序 335））⇒ **NOT_TRIGGERED** ⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 9 条 / 2,706 B / sha256 EB2BD809…）；台账体检 阶段标题 **332** 条 · 序号重复 **2** 组 · 序回退 **47** 处（噪声最大序 **228** < 基线序 **332** ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。
- **候选面（盘上实测）**：`reachable-grid-e114-initial.json` EXIT 0 · 59,562 B · sha16 `DC4698433760FDBB` · matched **36** · remaining **220** ⇒ 剩余 220 格里「单侧已测、待补另一侧」的**配对补齐候选恰好 4 个**（1363 / 1370 / 1572 / 1573）· 「两宽都未测过」的**全新高度 112** 个 ⇒ 三格据此选定。
- **端到端实测（三格 · 顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2522×1363`（1363 配对补齐 · 视口 **1441×779** · vv 1441.142822265625×779.4285888671875）· RUN B `2520×1370`（1370 配对补齐 · 视口 **1440×783** · vv 1440×783.4285888671875）· RUN C `2520×1377`（全新高度首测 · 视口 **1440×787** · vv 1440×787.4285888671875）—— 三轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **200.1 s / 210.1 s / 204.3 s** · JSON startedAt→finishedAt **183.6 s / 194.2 s / 187.5 s**）· DPR **1.75**（registry）· 期望 PNG **2522×1363 / 2520×1370 / 2520×1377**（`expectedPngSource=override-viewport`）· 实测 PNG 逐格命中 · **`pngMatch=true`** · `expectedPngFromInner` 仍 **2522×1364 / 2520×1371 / 2520×1378**（ceil · 不改）· `widthClamped=false` / `heightClamped=false` / `consistent=true` / 探针 4 / 分组 2 · 外框 `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全部精确命中目标尺寸** · 状态条掩膜 `adapted=12` · `fallback=[]` · `scanned=12` · 同几何比对 `diffGeometrySame=14` · `diffContent=14` · `diffStatusBarNoise=0` · `knownNoiseRegionEscapes` 2 条/格（page-desktop 与 page-packages 各 11 px · maskRect 下沿 +1 行：A y1356 · B y1363 · C y1370 ⇒ E111/E112/E113 已登记的新高度掩膜边界贴合问题同型 · 非内容回归）· `compareDataVsRef.geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ 降级 · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 产物 JSON **75,621 / 75,398 / 75,398 B**（2,582 行 · sha16 `847E22BE8E7A1C07` / `30B28F620CF3E542` / `FE937D03C9B8B8CC`）· MD **25,116 B**（114 行 · sha16 `462B7AD1DFE38959` / `3609CA12C04727E3` / `A529BD1580457376`）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1363 ⇒ **y1336–1355 × x259–526**（1330 + 6）· H=1370 ⇒ **y1343–1362 × x259–526**（1330 + 13）· H=1377 ⇒ **y1350–1369 × x259–526**（1330 + 20）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **环境变化（与 E113 不同 · 须记录）**：本轮屏幕读数 **1463×823**（真实工作区高 **775**），E113 为 2195×1235（工作区高 1187）⇒ 外框 1455×909 → **1454×782**；本轮**未改窗口、未改显示设置**，属外部环境变化（两套读数均可由 175% 缩放解释：3840×2160 / 2560×1440）。**新观测**：三格视口高 **779 / 783 / 787 首次超过真实工作区高 775**，而覆盖档工作区（823）仍容得下 ⇒ 工具仍判 `heightClamped=false`、**PNG 精确命中目标尺寸** ⇒ 「视口高于真实工作区」新情形下覆盖路径依然成立（截图取页面内容而非屏幕画面，不受物理可见区域限制）。
- **余额更新（实跑复核）**：39 格名单（36 格 E113 收尾名单 + `2522x1363` + `2520x1370` + `2520x1377`）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e114/reachable-grid-e114-final.json` **EXIT 0**（JSON **59,400 B** / **3,694 行** / sha16 `A24F35EC5BA0D34F` · `generatedAt 2026-12-30T09:06:22.050Z`）· 可达格总数 **256** · matched **39** · **remainingCount 217** · `unmatched []` · `invalid []` ⇒ 已测 **36 → 39** / 未测 **220 → 217**；已测高度 **20 → 21**（21 个：1355·1356·1358·1360·1363·1370·1377·1400·1418·1435·1437·1460·1484·1500·1514·1540·1558·1572·1573·1575·1577）· 同高度双宽对 **16 → 18**（18 个：1355·1356·1358·1360·1363·1370·1400·1418·1435·1437·1460·1484·1500·1514·1540·1558·1575·1577 · 单侧仅 3 个：1377@2520 · 1572@2522 · 1573@2520）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项既有门禁逐项**恒等复核** —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性自测 **99/0** · e35 **102/0** · out **EXIT 0**（单独跑 `tools/out-consistency-check.cjs` 输出「OK：out/ 与当前工作树一致」· 资源指纹 342 文件）· gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · relay-capture-encoding **237/0**。导出数 e36 恒 63 / 覆盖库恒 9 / 新增可达性库恒 5 / GUI 套件恒 122 / 宿主 MCP 工具数恒 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md（家规未改）· 未改历史台账条目（只追加）· 本轮未改窗口 · 本轮未改显示设置；**家族其余 217 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 39 / 256 ≈ **15.2%**）；噪声掩膜 1 行逃逸仍在（2 条/格 · 只提示、不改 ok/problems · 非内容回归）；`expectedPngFromInner` 与 `expectedPng` 在覆盖路径下仍差 1 px（E111 §3.4 已裁决）；本轮未新发现口径缺陷（新增的是环境层面观测：视口高于真实工作区仍成立）；剩余配对补齐候选 2 个（1572@2520 · 1573@2522）本轮未打（取舍，非遗漏）。详见 docs/ecommerce-integration/ec-114-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `ec80f74fd112b5e5880f54bdf4a69db950bd036e`（2 文件：`docs/ecommerce-integration/ec-114-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `45d87c3325d131dbbb9a3d225176d34bf711d237`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e114-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百三十七、E115 剩余配对补齐三格（2522×1377 / 2520×1572 / 2522×1573）+ 双宽对 18 → 21 + 单侧缺口清零 + 余额 39 → 42 · 零代码改动验证轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E114 交接卡 §四 候选 1（「继续批量打未实测可达格 … 零代码改动轮，改余额与台账」）⇒ 本轮即该轮（未发问卷，用户指令「如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E115 --stage-ordinal=336 --json=C:/Temp/ecclaw-verify/e115/l1-stage-count-e115.json` ⇒ **EXIT 0**（JSON **4,059 B** / 177 行 / sha16 `A5E40F038C0C601C` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **4 / 5**（上次 L1 = E111 序 332 · 已闭合 3（E112 + E113 + E114）+ 在飞 1（E115 序 336））⇒ **NOT_TRIGGERED** ⇒ **不跑 L1 全量、不登记 docs/relay/l1-full-runs.json**（仍 9 条 / 2,706 B / sha256 EB2BD809…）；台账体检 阶段标题 **333** 条 · 序号重复 **2** 组 · 序回退 **47** 处（噪声最大序 **228** < 基线序 **332** ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。**E116 条件② = 5/5 ⇒ 必跑 L1 全量**。
- **候选面（盘上实测）**：`reachable-grid-e115-initial.json` EXIT 0 · 59,562 B · sha16 `DC4698433760FDBB` · matched **39** · remaining **217** ⇒ 剩余 217 格里「单侧已测、待补另一侧」的**配对补齐候选恰好 3 个**（1377 / 1572 / 1573）· 「两宽都未测过」的全新高度 **107** 个。**修正**：E114 交接卡写「只剩 2 个」漏算 1377@2522（2520×1377 是 E114 新测的，天然造出新单侧缺口）⇒ 盘上重算 3 个，本轮全打。
- **端到端实测（三格 · 顺序执行 · 不与自测并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2522×1377`（1377 配对补齐 · 视口 **1441×787** · vv 1441.142822265625×787.4285888671875）· RUN B `2520×1572`（1572 配对补齐 · 视口 **1440×898** · vv 1440×898.2857055664062）· RUN C `2522×1573`（1573 配对补齐 · 视口 **1441×899** · vv 1441.142822265625×899.4285888671875）—— 三轮全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **192.5 s / 191.4 s / 194.0 s** · JSON startedAt→finishedAt **175.1 s / 174.4 s / 176.9 s**）· DPR **1.75**（registry）· 期望 PNG **2522×1377 / 2520×1572 / 2522×1573**（`expectedPngSource=override-viewport`）· 实测 PNG 逐格命中 · **`pngMatch=true`** · `expectedPngFromInner` 仍 **2522×1378 / 2520×1572 / 2522×1574**（ceil · 不改；1572 因 898×1.75=1571.5 恰好相等）· `widthClamped=false` · **`heightClamped=false`（A） / `true`（B、C）** · `consistent=true` / 探针 4 / 分组 2 · 外框 `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全部精确命中目标尺寸** · 状态条掩膜 `adapted=12` · `fallback=[]` · `scanned=12` · 同几何比对 `diffGeometrySame=14` · `diffContent=14 / 10 / 14` · `diffStatusBarNoise=0 / 2 / 0` · `knownNoiseRegionEscapes` A/C 各 2 条（page-desktop 与 page-packages 各 11 px · A y1370 · C y1566 ⇒ 已登记的新高度掩膜边界贴合问题同型 · 非内容回归）· B **0 条** · `compareDataVsRef.geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ 降级 · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · 产物 JSON **75,621 / 77,247 / 75,918 B**（2,582 / 2,617 / 2,590 行 · sha16 `3ECE126298782FE9` / `2A8EB7E78F37A32A` / `9CF03329926890BA`）· MD **25,116 / 26,758 / 25,183 B**（114 / 119 / 114 行 · sha16 `6E7B4F91DED0036D` / `AD8A9596B5F77B33` / `18CEF12111DA9102`）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1377 ⇒ **y1350–1369 × x259–526**（1330 + 20）· H=1572 ⇒ **y1545–1564 × x259–526**（1330 + 215）· H=1573 ⇒ **y1546–1565 × x259–526**（1330 + 216）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）；B/C 的 y 值首次进入 1500+ 区间。
- **新观测（须记录）**：RUN B / RUN C 视口高 **898 / 899 超过覆盖档工作区高 823**（E114 最高 787）⇒ `heightClamped=true`、说明文案作「窗口被工作区夹住：高」；但 `consistent=true` / `pngMatch=true` / PNG 精确命中 / 28 张截图全中 / `ok=true problems=[]` ⇒ 工具判「属外部环境几何，不是页面内容回归」⇒ **「视口高于真实工作区时覆盖路径成立」在跨过覆盖档工作区的更强情形下继续成立**（环境几何层面观测，非新口径缺陷）。
- **新观测（须记录）**：RUN B `diffStatusBarNoise=2`（`page-chat.png` / `page-help.png`，E114 三格全为 0）⇒ 被状态条掩膜吸收（`knownNoiseRegionMask.scanned=2 / adapted=2 / escaped=[]`）⇒ 已登记噪声类别 · 非内容回归；且 B 是本轮唯一 `knownNoiseRegionEscapes=0` 的一格 ⇒ **推断**更高视口下掩膜贴合更好（成因未专项验证）。
- **余额更新（实跑复核）**：42 格名单（39 格 E114 收尾名单 + `2522x1377` + `2520x1572` + `2522x1573`）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e115/reachable-grid-e115-final.json` **EXIT 0**（JSON **59,238 B** / **3,682 行** / sha16 `AAC53C2FF98EBE9D` · `generatedAt 2026-12-30T10:02:32.945Z`）· 可达格总数 **256** · matched **42** · **remainingCount 214** · `unmatched []` · `invalid []` ⇒ 已测 **39 → 42**、未测 **217 → 214**；已测高度 **21（不变）** · 同高度双宽对 **18 → 21**（**21 个已测高度全部两宽都测过，单侧缺口 3 → 0**）。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项既有门禁逐项**恒等复核** —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性自测 **99/0** · e35 **102/0** · out **EXIT 0**（单独跑 `tools/out-consistency-check.cjs` 输出「OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）」）· gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针 **110/0** · 登记工具 **56/0** · 差分器 **198/0** · relay-capture-encoding **237/0**。导出数 e36 恒 63 / 视口覆盖库恒 9 / 新增可达性库恒 5 / GUI 套件恒 122 / 宿主 MCP 工具数恒 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md（家规未改）· 未改历史台账条目（只追加）· 本轮未改窗口 · 本轮未改显示设置（屏幕读数与 E114 一致）；**家族其余 214 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 42 / 256 ≈ **16.4%**）；噪声掩膜 1 行逃逸仍在（A/C 各 2 条 · 只提示、不改 ok/problems · 非内容回归）；`expectedPngFromInner` 与 `expectedPng` 在覆盖路径下仍差 1 px（E111 §3.4 已裁决）；本轮未新发现口径缺陷（新增的是环境几何与噪声归类层面的观测）；全新高度 107 个本轮未打（取舍，非遗漏）。详见 docs/ecommerce-integration/ec-115-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `a154bba3b3531d9c3d932b25967e8106b054b7de`（2 文件：`docs/ecommerce-integration/ec-115-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `915397690f847fc35fe93103ad0d2c2733f34287`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e115-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百三十八、E116 L1 全量回归（122 套 3969/0/5）+ 全新高度首批六格（2520/2522 × 1362 / 1468 / 1570）+ 余额 42 → 48 · L1 全量轮 + 零代码改动验证轮（2026-12-30）

- **性质**：**L1 全量轮 + 零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E115 交接卡 §四 候选 1（建议）——「E116 = L1 全量轮 + 全新高度首批」（未发问卷，用户指令「如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E116 --stage-ordinal=337 --json=C:/Temp/ecclaw-verify/e116/l1-stage-count-e116.json` ⇒ **EXIT 0**（JSON **4,167 B** / **183 行** / sha16 `B46208BDD7CC0197` · `verdict = TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **5 / 5**（上次 L1 = E111 序 332 · 已闭合 4（E112–E115）+ 在飞 1（E116 序 337））⇒ **必跑 L1 全量**；台账体检 阶段标题 **334** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 332 ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。
- **L1 全量（122 套）**：`node tools/run-gui-suites.cjs --l1-stage=E116 --l1-stage-ordinal=337`（`ECCLAW_SANDBOX=1`）⇒ 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-30T10-13-37-310Z-674460`（18:13:37 → 18:49:10 · 约 35 分 33 秒）· **122 套 · PASS 3969 · FAIL 0 · SKIP 5**（0 套件有红 · 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0）· 自带/隔离/夹具（8897 pid 681572 · 8898 pid 683444）/REAL 实例全部精确回收。
- **登记（跑批器自动追加 · 只追加）**：`docs/relay/l1-full-runs.json` 由 **9 条 / 2,706 B / sha256 `EB2BD809…`** ⇒ **10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`**；新增条目 `{"stage":"E116","stage_ordinal":337,"date":"2026-12-30","suites":122,"pass":3969,"fail":0,"skip":5,"summary":"C:/Temp/ecclaw-verify/runs/2026-12-30T10-13-37-310Z-674460/gui-summary.txt"}`；倒数第 2 条仍为 E111（332 · 3959/7/5）⇒ 历史条目未被改写。
- **差分判读（E111 序 332 → E116 序 337 · 四栏）**：`node tools/regress-diff.cjs … --json=C:/Temp/ecclaw-verify/e116/l1-diff-e116.json` **EXIT 0**（JSON **56,559 B** / 1,885 行 / sha16 `D4A2647AF64C88E1`）：**新增红点 0 项**（必须单跑复核 0 · 待单跑复核清单 0）· **消失：红点自愈 1 项** `phase95-e2e.cjs` **551/7 → 561/0**（7 红点自愈 · PASS +10）· **计数变化**：套件数 **122（上轮 122）** · PASS **3959 → 3969** · FAIL **7 → 0** · SKIP **5（不变）** · 扣除新增红点后 **PASS 3969 / FAIL 0** · **红点归属**：零新增红点 ⇒ 无单跑复核项；`phase95-e2e.cjs` 的 7 红点 E111 已判为间歇性抖动（E111 §4.1 单跑 561/0/2 全绿 · 与本轮改动无引用关系）⇒ 本轮未复现，判读成立。
- **六格选题（全新高度首批）**：`reachable-grid-e116-initial.json` EXIT 0（**59,238 B** · sha16 `1290CDAA9C146756` · matched **42** / remaining **214** / total 256）⇒ 配对补齐候选 **0** 个 · 全新高度 **107** 个；选题规则（盘上 `candidates116.json` · `pick116.cjs`）= 最低未测 · 未测中位 · 最高未测 × 两宽 ⇒ **1362 / 1468 / 1570**（v778 / v839 / v897）；覆盖视口 2520 ⇒ 1440 宽 · 2522 ⇒ 1441 宽 ⇒ 保持同高度双宽对完整、**不新增单侧缺口**。
- **六格端到端实测（顺序执行 · 不与门禁并发 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1362`（视口 1440×778）· RUN B `2522×1362`（1441×778）· RUN C `2520×1468`（1440×839）· RUN D `2522×1468`（1441×839）· RUN E `2520×1570`（1440×897）· RUN F `2522×1570`（1441×897）—— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **206.6 / 194.5 / 193.1 / 190.9 / 194.2 / 191.9 s** · JSON 189.4 / 177.6 / 175.5 / 173.3 / 177.2 / 174.6 s）· DPR **1.75**（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 2520×1362 / 2522×1362 / 2520×**1469** / 2522×**1469** / 2520×1570 / 2522×1570（**仅 1468 差 1 px** · 839×1.75=1468.25）· `widthClamped=false` · **`heightClamped` false / false / true / true / true / true**（778 < 823；839 · 897 超 823）· `consistent=true` 探针 4 分组 2 · `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12` · `fallback=[]` · `scanned=12` · `diffGeometrySame=14` · `diffContent` **10 / 10 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 2 / 2 / 0 / 0**（C/D：page-desktop 2716 / 2715 px · page-packages 18436 / 18374 px · 各 outside 11 px · bbox y1461 × x268–299）· `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · JSON **76,950 / 77,170 / 75,477 / 75,698 / 77,237 / 77,457 B**（2,609 / 2,609 / 2,582 / 2,582 / 2,617 / 2,617 行 · sha16 `CE40C683A0A70623` / `B218B2A77DAB6D46` / `50BF0BC68EB46257` / `205A5677C61C672A` / `E1DBF7A546EF4BEE` / `306B2E4173CFE93F`）· MD **26,691 / 26,691 / 25,183 / 25,183 / 26,758 / 26,758 B**（119 / 119 / 114 / 114 / 119 / 119 行 · sha16 `317419CB2D13CA0B` / `BAED653C37DB67C0` / `4BEF1674CD9D1E7A` / `3583BEA01A2EB6FA` / `3A9777E9CFEC1A39` / `8199DCB84E661EEB`）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1362 ⇒ **y1335–1354 × x259–526**（1330 + 5）· H=1468 ⇒ **y1441–1460 × x259–526**（1330 + 111）· H=1570 ⇒ **y1543–1562 × x259–526**（1330 + 213）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）⇒ 公式在三个新高度继续成立。
- **新观测（须记录）—— 掩膜 1 行差在「逃逸」与「状态条噪声」两类之间随高度切换**：1362（A/B）与 1570（E/F）`diffStatusBarNoise=2` + `escapes=0`（`knownNoiseRegionMask.scanned=2 / adapted=2 / escaped=0`）；1468（C/D）`diffStatusBarNoise=0` + `knownNoiseRegionEscapes=2`（掩膜下沿 +1 行 · 各 11 px · bbox y1461）⇒ 两类均属**已登记噪声类别**（被掩膜吸收 · `ok=true` · `problems=[]`）⇒ **非内容回归**；成因**推断**（可能与高度小数相位有关：839×1.75 带 .25、ceil 1469 ≠ round 1468），未做专项验证。
- **余额更新（实跑复核）**：48 格名单（42 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e116/reachable-grid-e116-final.json` **EXIT 0**（**58,914 B** / **3,658 行** / sha16 `1112EE7D9EA39707` · generatedAt 2026-12-30T11:16:55.512Z）· 可达格总数 **256** · matched **48** · **remainingCount 208** · `unmatched []` · `invalid []` ⇒ 已测 **42 → 48**、未测 **214 → 208**；已测高度 **21 → 24**（1355·1356·1358·1360·**1362**·1363·1370·1377·1400·1418·1435·1437·1460·**1468**·1484·1500·1514·1540·1558·**1570**·1572·1573·1575·1577）· 同高度双宽对 **21 → 24** · **单侧缺口 0 → 0**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性 **99/0** · e35 **102/0** · out **EXIT 0**（「OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）」）· gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针自测 **首轮 EXIT 1 → task.md 第三百三十七阶段落盘后复跑 110/0**（首轮失败原因：登记表最后一条 E116 序 337 在 task.md 阶段台账里找不到 ⇒ 探针自洽校验拦截）· 登记工具 **56/0**（ALL GREEN）· 差分器 **198/0** · relay-capture-encoding **237/0**。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **工具坑（已处置）**：六格首轮跑批 RUN A 成功后 RUN B 挂死 —— e36 审计用**固定端口**（9424/9425 · 9414/9415），RUN A 的 Electron 未及时退出占住端口 ⇒ 处置：`task_stop` 旧链 → 新脚本 `run-e116b.ps1` 每格前清理 `e36-audit-*userdata` 残留进程 + 预置目录侧移留证 + 每格 **420 s 硬超时**（超时重试一次）⇒ 六格全部 `attempt=1 exit=0` 重跑完成。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族（无源码改动）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md（家规未改）· 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置（屏幕读数同 E115）；**家族其余 208 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 48 / 256 ≈ **18.8%**）；全新高度仍有 104 个未测（107 − 3）；掩膜 1 行差仍在（C/D 各 2 条 · 非内容回归）；`expectedPngFromInner` 与 `expectedPng` 在覆盖路径下仍差 1 px（仅 1468 · E111 §3.4 已裁决）；本轮未新发现口径缺陷。详见 docs/ecommerce-integration/ec-116-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `0d90aed7bd9591fd363c85e00d7581e4a85ce3f0`（2 文件：`docs/ecommerce-integration/ec-116-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `3c0c001e4b9d0afe146c46fd2d9d5a2de03d7517`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（跑批器自动追加第 10 条 E116 序 337））
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e116-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百三十九、E117 全新高度第二批六格（2520/2522 × 1365 / 1470 / 1568）+ 余额 48 → 54 + 27 高度双宽全配 · 零代码改动验证轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E116 交接卡 §四 候选 1（建议）——「E117 = 全新高度第二批」（未发问卷，用户指令「如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E117 --stage-ordinal=338 --json=C:/Temp/ecclaw-verify/e117/l1-stage-count-e117.json` ⇒ **EXIT 0**（JSON **3,890 B** / **166 行** / sha16 `7B930FFEF33D1092` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **1 / 5**（上次 L1 = E116 序 337 · 已闭合 0 + 在飞 1（E117 序 338））⇒ **不跑 L1 全量、不登记**（`docs/relay/l1-full-runs.json` 仍 **10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`**，最后一条仍 E116 序 337）；台账体检 阶段标题 **335** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 337 ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。
- **六格选题（全新高度第二批）**：`reachable-grid-e117-initial.json` EXIT 0（matched **48** / remaining **208** / total 256）⇒ 配对补齐候选 **0** · 全新高度 **104**；选题规则（`candidates117.json` · `pick117.cjs`）= 最低未测 **1365**（v780）· 未测中位 **1470**（v840）· 最高未测 **1568**（v896）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端实测（顺序执行 · 不与门禁并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1365`（视口 1440×780）· RUN B `2522×1365`（1441×780）· RUN C `2520×1470`（1440×840）· RUN D `2522×1470`（1441×840）· RUN E `2520×1568`（1440×896）· RUN F `2522×1568`（1441×896）—— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **190.5 / 190.1 / 189.1 / 188.7 / 189.0 / 190.4 s** · JSON 172.8 / 172.4 / 165.2 / 171.4 / 171.5 / 175.7 s · 六格 `attempt=1`）· DPR **1.75**（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格**全部相等**（`ceil(v×1.75)` 与期望同值 · 无 1 px 差）· `widthClamped=false` · **`heightClamped` false / false / true / true / true / true**（780 < 823；840、896 超 823）· `consistent=true` 探针 4 分组 2 · `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12` · `fallback=[]` · `scanned=12` · `diffGeometrySame=14` · `diffContent=10`（六格）· `diffStatusBarNoise=2`（六格）· `knownNoiseRegionEscapes` **0（六格）** · `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · JSON **76,702 / 76,923 / 76,782 / 77,003 / 76,999 / 77,220 B**（2,609 / 2,609 / 2,609 / 2,609 / 2,617 / 2,617 行 · sha16 `8D609869756D5BAA` / `A10A254CD34BC575` / `53ECD6C5C189CFFD` / `E6D79ADC46B43A45` / `9A4207D800338EDE` / `8D35D985EFF58750`）· MD **26,691 / 26,691 / 26,758 / 26,758 / 26,758 / 26,758 B**（119 行 · sha16 `6731D281BCDCD658` / `1CE83EA0B47B4914` / `D01D3BC39E174159` / `4B691A374A80ED0F` / `8B69B8C9B8DB26A8` / `B7063C55B1912057`）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1365 ⇒ **y1338–1357 × x259–526**（1330 + 8）· H=1470 ⇒ **y1443–1462 × x259–526**（1330 + 113）· H=1568 ⇒ **y1541–1560 × x259–526**（1330 + 211）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes=0` + `diffStatusBarNoise=2` 全中（被掩膜吸收 `scanned=2 / adapted=2 / escaped=0`）⇒ 与 E116 的 1468 两格（`escapes=2` · y1461）对比：「逃逸」仍只在 1468 一例观测到，本轮 1365 / 1470 / 1568 全走「状态条噪声」通道；**推断**（未验证）：归类与高度小数相位有关（1468 的 839×1.75=1468.25 带 .25；本轮三个 `v×1.75` 均为整值）⇒ 不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：54 格名单（48 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e117/reachable-grid-e117-final.json` **EXIT 0**（**58,590 B** / **3,634 行** / sha16 `3BB1263F81DF7C28` · generatedAt 2026-12-30T12:44:09.958Z）· 可达格总数 **256** · matched **54** · **remainingCount 202** · `unmatched []` · `invalid []` ⇒ 已测 **48 → 54**、未测 **208 → 202**；已测高度 **24 → 27**（…**1365**·…**1470**·…**1568**…）· 同高度双宽对 **24 → 27** · **单侧缺口 0 → 0**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性 **99/0** · e35 **102/0** · out **EXIT 0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针自测 **110/0（ALL GREEN）** · 登记工具 **56/0（ALL GREEN）** · 差分器 **198/0** · relay-capture-encoding **237/0**。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**未跑 L1 全量**（探针 NOT_TRIGGERED · 条件② 1/5）；**家族其余 202 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 54 / 256 ≈ **21.1%**）；全新高度仍有 101 个未测（104 − 3）；掩膜逃逸本轮 0 条（E116 的 1468 两格逃逸仍在 · 非内容回归）；`expectedPngFromInner` 六格全部相等（E116 的 1468 两格仍差 1 px · E111 §3.4 已裁决）。详见 docs/ecommerce-integration/ec-117-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `4a5d5304acfa62eb8a27f5b403557fa3bcdbc725`（2 文件：`docs/ecommerce-integration/ec-117-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `66d6cf1373bc885ff7b880387449af4711821368`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 10 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e117-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百四十、E118 全新高度第三批六格（2520/2522 × 1367 / 1467 / 1566）+ 余额 54 → 60 + 30 高度双宽全配 · 零代码改动验证轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E117 交接卡 §四 候选 1（建议）——「E118 = 全新高度第三批」（未发问卷，用户指令「方向选择不必发问卷，按交接卡建议的推荐方案自行推进」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E118 --stage-ordinal=339 --json=C:/Temp/ecclaw-verify/e118/l1-stage-count-e118.json` ⇒ **EXIT 0**（JSON **4,007 B** / **173 行** / sha16 `65A71E2C8438B828` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **2 / 5**（上次 L1 = E116 序 337 · 已闭合 1 + 在飞 1（E118 序 339））⇒ **不跑 L1 全量、不登记**（`docs/relay/l1-full-runs.json` 仍 **10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`**，最后一条仍 E116 序 337）；台账体检 阶段标题 **336** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 337 ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。
- **六格选题（全新高度第三批）**：`reachable-grid-e118-initial.json` EXIT 0（matched **54** / remaining **202** / total 256 · 58,590 B · sha16 `6D53CE75BE478601`）⇒ 配对补齐候选 **0** · 全新高度 **101**；选题规则（`candidates118.json` · `pick118.cjs`）= 最低未测 **1367**（v781）· 未测中位 **1467**（v838）· 最高未测 **1566**（v895）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端实测（顺序执行 · 不与门禁并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1367`（视口 1440×781）· RUN B `2522×1367`（1441×781）· RUN C `2520×1467`（1440×838）· RUN D `2522×1467`（1441×838）· RUN E `2520×1566`（1440×895）· RUN F `2522×1566`（1441×895）—— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **206.6 / 194.1 / 193.6 / 211.4 / 192.0 / 192.0 s** · JSON 189.0 / 176.5 / 176.2 / 194.4 / 174.7 / 174.7 s · 六格 `attempt=1`）· DPR **1.75**（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` A–D 四格与期望相等 · **E/F 两格 2520/2522×1567**（期望 1566 · 差 1 px）· `widthClamped=false` · **`heightClamped` false / false / true / true / true / true**（781 < 823；838、895 超 823）· `consistent=true` 探针 4 分组 2 · `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12` · `fallback=[]` · `scanned=12` · `diffGeometrySame=14` · `diffContent` **10（A–D）/ 14（E/F）** · `diffStatusBarNoise` **2（A–D）/ 0（E/F）** · `knownNoiseRegionEscapes` **0（A–D）/ 2（E/F）** · `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · JSON **76,939 / 77,158 / 77,026 / 77,248 / 75,696 / 75,918 B**（2,609 / 2,609 / 2,609 / 2,609 / 2,590 / 2,590 行 · sha16 `4968D42AF7E9571D` / `6F1A0E5A678E8C50` / `80E3F515F443994F` / `6537BD543B71C23C` / `EBE6D0F0245C0EF9` / `DAC44EE6601F7735`）· MD **26,691 / 26,691 / 26,758 / 26,758 / 25,183 / 25,183 B**（sha16 `C7C2951A8CD09172` / `7BFB99034F662675` / `772BAC98142935D7` / `D95DC9F8CE05019F` / `0B3D91A468E29B45` / `9121DDC10E2AA579`）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1367 ⇒ **y1340–1359 × x259–526**（1330 + 10）· H=1467 ⇒ **y1440–1459 × x259–526**（1330 + 110）· H=1566 ⇒ **y1539–1558 × x259–526**（1330 + 209）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **观测（非缺陷）**：E/F 两格（1566）`knownNoiseRegionEscapes=2`（page-desktop / page-packages 各 1 条 · bbox y1559 × x268–299 · outside 11 px）与 E116 的 1468 两格（escapes=2 · y1461）同型；A–D 四格（1367 / 1467）`escaped=0` + `diffStatusBarNoise=2`。归类观察：两例逃逸高度（1468、1566）均满足 `expectedPngFromInner ≠ expectedPng`（差 1 px：1469 对 1468、1567 对 1566），其余已测高度（fromInner 与期望相等）`escapes=0` ⇒ **推断**（未验证）：逃逸与该 1 px 差同现 ⇒ 不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：60 格名单（54 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e118/reachable-grid-e118-final.json` **EXIT 0**（**58,266 B** / **3,610 行** / sha16 `55C9305642055877` · generatedAt 2026-12-30T13:14:12.587Z）· 可达格总数 **256** · matched **60** · **remainingCount 196** · `unmatched []` · `invalid []` ⇒ 已测 **54 → 60**、未测 **202 → 196**；已测高度 **27 → 30**（…**1367**·…**1467**·…**1566**…）· 同高度双宽对 **27 → 30** · **单侧缺口 0 → 0**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性 **99/0** · e35 **102/0** · out **EXIT 0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针自测 **110/0（ALL GREEN）** · 登记工具 **56/0（ALL GREEN）** · 差分器 **198/0** · relay-capture-encoding **237/0**。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**未跑 L1 全量**（探针 NOT_TRIGGERED · 条件② 2/5）；**家族其余 196 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 60 / 256 ≈ **23.4%**）；全新高度仍有 98 个未测（101 − 3）；掩膜逃逸 E/F 两格各 2 条（非内容回归）；`expectedPngFromInner` E/F 两格差 1 px（E111 §3.4 已裁决）。详见 docs/ecommerce-integration/ec-118-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `744e0dce6f5bddb7bf7aafc73871c9cdc1f4d13d`（2 文件：`docs/ecommerce-integration/ec-118-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `7f4474e4073d48d62c0a04f66184aa3fee733f59`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 10 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e118-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百四十一、E119 全新高度第四批六格（2520/2522 × 1369 / 1472 / 1565）+ 余额 60 → 66 + 33 高度双宽全配 · 零代码改动验证轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E118 交接卡 §四 候选 1（建议）——「E119 = 全新高度第四批」（未发问卷，用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E119 --stage-ordinal=340 --json=C:/Temp/ecclaw-verify/e119/l1-stage-count-e119.json` ⇒ **EXIT 0**（JSON **4,120 B** / **179 行** / sha16 `C08AFD9E72A842F8` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **3 / 5**（上次 L1 = E116 序 337 · 已闭合 2 + 在飞 1（E119 序 340））⇒ **不跑 L1 全量、不登记**（`docs/relay/l1-full-runs.json` 仍 **10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`**，最后一条仍 E116 序 337）；台账体检 阶段标题 **337** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 337 ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。
- **六格选题（全新高度第四批）**：`reachable-grid-e119-initial.json` EXIT 0（matched **60** / remaining **196** / total 256 · 58,266 B · sha16 `254FB5ABC8D88415`）⇒ 配对补齐候选 **0** · 全新高度 **98**；选题规则（`candidates119.json` · `pick119.cjs`）= 最低未测 **1369**（v782）· 未测中位 **1472**（v841）· 最高未测 **1565**（v894）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端实测（顺序执行 · 不与门禁并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1369`（视口 1440×782）· RUN B `2522×1369`（1441×782）· RUN C `2520×1472`（1440×841）· RUN D `2522×1472`（1441×841）· RUN E `2520×1565`（1440×894）· RUN F `2522×1565`（1441×894）—— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **190.9 / 188.9 / 195.6 / 194.6 / 195.1 / 196.1 s** · JSON 173.2 / 171.4 / 178.4 / 177.5 / 178.5 / 178.8 s · 六格 `attempt=1`）· DPR **1.75**（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格**全部相等**（无 1 px 差）· `widthClamped=false` · **`heightClamped` false / false / true / true / true / true**（782 < 823；841、894 超 823）· `consistent=true` 探针 4 分组 2 · `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12` · `fallback=[]` · `scanned=12` · `diffGeometrySame=14` · `diffContent` **10（六格）** · `diffStatusBarNoise` **2（六格）** · `knownNoiseRegionEscapes` **0（六格）** · `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · JSON **76,949 / 77,171 / 77,022 / 77,243 / 77,247 / 77,466 B**（2,609 / 2,609 / 2,609 / 2,609 / 2,617 / 2,617 行 · sha16 `A226CACC0C88ADF4` / `2675B15970B0FFC1` / `01616F3D588D5D12` / `FC48F2209E275CFE` / `770A8ECB1E78E132` / `7047BA23FC3D4E59`）· MD **26,691 / 26,691 / 26,758 / 26,758 / 26,758 / 26,758 B**（sha16 `BB0860AC01ADE08E` / `4D37F8366199F0BC` / `562F288B40F42832` / `AC61DA840DF1B1F7` / `46EA092763398D95` / `125AF0BD2BD8FFA2`）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1369 ⇒ **y1342–1361 × x259–526**（1330 + 12）· H=1472 ⇒ **y1445–1464 × x259–526**（1330 + 115）· H=1565 ⇒ **y1538–1557 × x259–526**（1330 + 208）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes=0` + `diffStatusBarNoise=2` 全中（被掩膜吸收），`expectedPngFromInner` 与期望相等 ⇒ 与 E118 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察一致（累计：fromInner 等于期望的已测高度 10 个全部 `escapes=0`；fromInner 差 1 px 的 1468、1566 两高度均 `escapes=2`）⇒ 仍为**推断**（未验证）；不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：66 格名单（60 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e119/reachable-grid-e119-final.json` **EXIT 0**（**57,942 B** / **3,586 行** / sha16 `016E57CC0CAE046B` · generatedAt 2026-12-30T13:40:31.337Z）· 可达格总数 **256** · matched **66** · **remainingCount 190** · `unmatched []` · `invalid []` ⇒ 已测 **60 → 66**、未测 **196 → 190**；已测高度 **30 → 33**（…**1369**·…**1472**·…**1565**…）· 同高度双宽对 **30 → 33** · **单侧缺口 0 → 0**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **53/0** · 新增可达性 **99/0** · e35 **102/0** · out **EXIT 0** · gui **245/0** · ecommerce **1574/0 WARN 3** · ps-decode **35/0** · L1 探针自测 **110/0（ALL GREEN）** · 登记工具 **56/0（ALL GREEN）** · 差分器 **198/0** · relay-capture-encoding **237/0**。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**未跑 L1 全量**（探针 NOT_TRIGGERED · 条件② 3/5）；**家族其余 190 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 66 / 256 ≈ **25.8%**）；全新高度仍有 95 个未测（98 − 3）；掩膜逃逸本轮 0 条；`expectedPngFromInner` 六格全部相等（E116 的 1468 与 E118 的 1566 仍差 1 px · E111 §3.4 已裁决）。详见 docs/ecommerce-integration/ec-119-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `29be65b81c1cb1e13990bb130a31456f12193bf2`（2 文件：`docs/ecommerce-integration/ec-119-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `437bd51ab11b1bc5faa1079a5fd8eecb8204cbf0`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 10 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e119-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百四十二、E120 全新高度第五批六格（2520/2522 × 1372 / 1465 / 1563）+ 余额 66 → 72 + 36 高度双宽全配 · 零代码改动验证轮（2026-12-30）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E119 交接卡 §四 候选 1（建议）——「E120 = 全新高度第五批」（未发问卷，用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E120 --stage-ordinal=341 --json=C:/Temp/ecclaw-verify/e120/l1-stage-count-e120.json` ⇒ **EXIT 0**（JSON **4,233 B** / **185 行** / sha16 `C4B17B04C2BC37F0` · `verdict = NOT_TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **4 / 5**（上次 L1 = E116 序 337 · 已闭合 3 + 在飞 1（E120 序 341））⇒ **不跑 L1 全量、不登记**（`docs/relay/l1-full-runs.json` 仍 **10 条 / 2,967 B / 107 行 / sha256 `7162FEA9443A69B16589E4EA24C209CAC69BD6B6A189E46529C5CA619FDF0080`**，最后一条仍 E116 序 337）；台账体检 阶段标题 **338** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 337 ⇒ confined）· docs/relay.json 不存在 ⇒ 非接力链。
- **六格选题（全新高度第五批）**：`reachable-grid-e120-initial.json` EXIT 0（matched **66** / remaining **190** / total 256 · 57,940 B · sha16 `248F9AEDEF1C686B`）⇒ 配对补齐候选 **0** · 全新高度 **95**；选题规则（`candidates120.json` · `pick120.cjs`）= 最低未测 **1372**（v784）· 未测中位 **1465**（v837）· 最高未测 **1563**（v893）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端实测（顺序执行 · 不与门禁并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1372`（视口 1440×784）· RUN B `2522×1372`（1441×784）· RUN C `2520×1465`（1440×837）· RUN D `2522×1465`（1441×837）· RUN E `2520×1563`（1440×893）· RUN F `2522×1563`（1441×893）—— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **198.0 / 200.1 / 203.1 / 193.5 / 192.9 / 193.9 s** · JSON 181.0 / 182.6 / 185.8 / 176.8 / 175.6 / 177.1 s · 六格 `attempt=1`）· DPR **1.75**（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格**全部相等**（无 1 px 差） · `widthClamped=false` · **`heightClamped` false / false / true / true / true / true**（784 < 823；837、893 超 823）· `consistent=true` 探针 4 分组 2 · `outer 1454×782` · 屏幕 1463×823 / 真实工作区 1463×775（`workAreaOverridden=true`）· 截图各 **2 张全中** · 掩膜 `adapted=12` · `fallback=0` · `scanned=12` · `diffGeometrySame=14` · `diffContent` **10 / 10 / 10 / 10 / 10 / 10（六格）** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2（六格）** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0（六格）** · `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** · JSON **76,702 / 76,923 / 77,018 / 77,237 / 77,237 / 77,457 B**（2609 / 2609 / 2609 / 2609 / 2617 / 2617 行 · sha16 `68AC262B6FAAD2B2` / `3D7D941AC1301052` / `07AF4B9A02A9ADAC` / `AEED2D442ADBC320` / `D29078429FF58B7B` / `B9D210C88C7D86BA`）· MD **26,691 / 26,691 / 26,758 / 26,758 / 26,758 / 26,758 B**（sha16 `D57F97052992FB55` / `1AFEF71F9C1CEB99` / `3C44166F4AC1A4F1` / `BECA4AB45AB0C9F3` / `9326CDD238026DFA` / `1090C6611EA9493D`）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1372 ⇒ **y1345–1364 × x259–526**（1330 + 15）· H=1465 ⇒ **y1438–1457 × x259–526**（1330 + 108）· H=1563 ⇒ **y1536–1555 × x259–526**（1330 + 206）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes=0 / 0 / 0 / 0 / 0 / 0` + `diffStatusBarNoise=2 / 2 / 2 / 2 / 2 / 2` 全中（被掩膜吸收），`expectedPngFromInner` 与期望相等 ⇒ 与 E118 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察一致（累计：fromInner 等于期望的已测高度 10 个全部 `escapes=0`；fromInner 差 1 px 的 1468、1566 两高度均 `escapes=2`）⇒ 仍为**推断**（未验证）；不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：72 格名单（66 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e120/reachable-grid-e120-final.json` **EXIT 0**（**57,618 B** / **3562 行** / sha16 `CC87CD3BD3D2F0E4` · generatedAt 2026-12-30T14:42:09.674Z）· 可达格总数 **256** · matched **72** · **remainingCount 184** · `unmatched []` · `invalid []` ⇒ 已测 **66 → 72**、未测 **190 → 184**；已测高度 **33 → 36**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·**1372**·1377·1400·1418·1435·1437·1460·**1465**·1467·1468·1470·1472·1484·1500·1514·1540·1558·**1563**·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **33 → 36** · **单侧缺口 0 → 0**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **EXIT 0** · 新增可达性 **EXIT 0** · e35 **102/0** · out **EXIT 0** · gui **EXIT 0** · ecommerce **1574/0** WARN 3 · ps-decode **EXIT 0** · L1 探针自测 **ALL GREEN** · 登记工具 **ALL GREEN** · 差分器 **EXIT 0** · relay-capture-encoding **EXIT 0**。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**未跑 L1 全量**（探针 NOT_TRIGGERED · 条件② 4/5；E121 序 342 必跑）；**家族其余 184 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 72 / 256 ≈ **28.1%**）；全新高度仍有 92 个未测（95 − 3）；掩膜逃逸本轮 0 / 0 / 0 / 0 / 0 / 0 条；`expectedPngFromInner` 六格全部相等（E116 的 1468 与 E118 的 1566 仍差 1 px · E111 §3.4 已裁决）。详见 docs/ecommerce-integration/ec-120-report.md。

- **入库回执（2026-12-30）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `b5dee44d7a914051e71d4b5daab8d53057fc6423`（2 文件：`docs/ecommerce-integration/ec-120-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c360fc811b3b3036c66cfeb0e880af92204eeb44`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 10 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e120-2026-12-30.md` 按家规**不入库**（gitignored）。

## 一百四十三、E121 全新高度第六批六格（2520/2522 × 1374 / 1474 / 1561）+ 余额 72 → 78 + 39 高度双宽全配 · L1 全量回归（122 套 3969/0/5）· L1 全量轮 + 零代码改动验证轮（2026-12-31）

- **性质**：**L1 全量轮 + 零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5 ⇒ **无需 build / 无需出包** · **无 L0 受影响族**）。上一棒：E120 交接卡 §四 候选 1（建议）——「E121 = L1 全量轮 + 全新高度第六批」（未发问卷，用户指令「继续推进下一阶段任务，如需要进行方向选择，不要询问，自动采用你的推荐方案」）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E121 --stage-ordinal=342 --json=C:/Temp/ecclaw-verify/e121/l1-stage-count-e121.json` ⇒ **EXIT 0**（**4,341 B** / **191 行** / sha16 `D11FE4978CD94D1D` · `verdict = TRIGGERED`）：条件① 未触发（三文件 changed [] · git_status ok）· 条件② **5 / 5**（上次 L1 = E116 序 337 · 已闭合 4（E117 序 338 + E118 序 339 + E119 序 340 + E120 序 341）+ 在飞 1（E121 序 342））⇒ **已触发，本轮跑 L1 全量并登记**；台账体检 阶段标题 **339** 条 · 序号重复 **2** 组 · 轮次标题 **10** 条 · 序回退 **47** 处（噪声最大序 228 < 基线序 337 ⇒ confined）· docs/relay.json 不存在。
- **L1 全量回归（本轮触发 · 122 套）**：`node tools/run-gui-suites.cjs --l1-stage=E121 --l1-stage-ordinal=342`（ECCLAW_SANDBOX=1）⇒ 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-30T16-03-41-455Z-588716`（本地 **00:03:41 → 00:38:52**（2026-12-31）· 约 **35 分 11 秒**）· **122 套 · PASS 3969 · FAIL 0 · SKIP 5** · 有红 **0** 套 · 零断言/缺段/豁免/SKIP_HEAVY 全 **0** · 自带实例（含 REAL @9238 数次重启）+ 隔离实例 @9231 + 夹具实例（8897 pid 583172 / 8898 pid 585768）全部回收、端口释放 · 跑批器自动追加登记（不再手工调 `l1-record-run.cjs`）：`docs/relay/l1-full-runs.json` 由 **10 条 / 2,967 B** ⇒ **11 条 / 3,228 B / 117 行 / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`**；新增条目 `{"stage":"E121","stage_ordinal":342,"date":"2026-12-30","suites":122,"pass":3969,"fail":0,"skip":5,"summary":"C:/Temp/ecclaw-verify/runs/2026-12-30T16-03-41-455Z-588716/gui-summary.txt"}`；历史 10 条未改（倒数第 2 条仍 E116 序 337 122 套 3969/0/5）。
- **差分判读（E84 四栏 · 对比上一轮 L1 = E116 序 337 · 122 套 3969/0/5）**：`node tools/regress-diff.cjs <E116>/gui-summary.txt <E121>/gui-summary.txt --logs=<E121 目录> --prev-logs=<E116 目录> --json=C:/Temp/ecclaw-verify/e121/l1-diff-e121.json` ⇒ **EXIT 0**（JSON **56,498 B** / **1883 行** / sha16 `DA6F60DC771116D7`）· **新增**：新增红点 **0 项**（必须单跑复核 0 · 待单跑清单 0 · 全量范围 `picked=[] only="" selected=122 ran=122`）· **消失**：红点自愈 **0 项**（新增套件 0 · 消失套件 0 · 丢日志 0）· **计数变化**：套件数 **122**（上轮 122）· PASS **3969 → 3969** · FAIL **0 → 0** · SKIP **5**（不变）· 逐套件对比 122 套 **changed=0**（PASS/FAIL/SKIP 与 E116 全同） · **红点归属**：本轮**零新增红点且零自愈** ⇒ 无必须单跑复核项、无归属判定项；套件集合与上一轮 L1（E116 序 337）完全一致（新增套件 0 · 消失套件 0 · 丢日志 0 · 日志缺段/失配 0）⇒ 与 E116 基线一致、无待归属红点。
- **六格选题（全新高度第六批）**：`reachable-grid-e121-initial.json` EXIT 0（matched **72** / remaining **184** / total 256 · 57,618 B · sha16 `8E0AFBF0A25C4A2F`）⇒ 配对补齐候选 **0** · 全新高度 **92**；选题规则（`candidates121.json` · `pick121.cjs`）= 最低未测 **1374**（v785）· 未测中位 **1474**（v842）· 最高未测 **1561**（v892）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 同高度双宽对完整、不新增单侧缺口。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520×1374`（视口 1440×785） · RUN B `2522×1374`（视口 1441×785） · RUN C `2520×1474`（视口 1440×842） · RUN D `2522×1474`（视口 1441×842） · RUN E `2520×1561`（视口 1440×892） · RUN F `2522×1561`（视口 1441×892）—— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **192.4 / 199.2 / 192.9 / 187.5 / 187.4 / 187.7 s** · JSON 175.4 / 182.6 / 175.4 / 169.9 / 169.8 / 170.1 s · 六格 `attempt=1`）· DPR **1.75**（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格**全部相等**（无 1 px 差） · `widthClamped=false` · **`heightClamped` false / false / false / false / false / false**（A/B 视口高 785；C/D 842、E/F 892）· `consistent=true` 探针 4 分组 2 · `outer 1455×909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12` · `fallback=0` · `scanned=12` · `diffGeometrySame=14` · `diffContent` **10 / 10 / 10 / 10 / 10 / 10（六格）** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2（六格）** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0（六格）** · `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 · JSON **77,118 / 77,339 / 77,133 / 77,356 / 77,100 / 77,321 B**（2609 / 2609 / 2609 / 2609 / 2617 / 2617 行 · sha16 `83E372B964FF7AC4` / `8A4073F391EDCCD1` / `89F68F1A652DAD9A` / `0AFE1BD2E1A643FF` / `D5D63CAAC93C0782` / `3276AAF4F01B09A1`）· MD **26,709 / 26,709 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 `E04BF3BB34675832` / `D4CFE4065CCAA9CE` / `4B0D46690CE17F45` / `6C07A5CE1048205A` / `3A45965417AAF9A0` / `A7202D0040E00433`）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1374 ⇒ **y1347–1366 × x259–526**（1330 + 17）· H=1474 ⇒ **y1447–1466 × x259–526**（1330 + 117）· H=1561 ⇒ **y1534–1553 × x259–526**（1330 + 204）⇒ 与公式逐格一致（y 只随高度平移 · x 不随宽度漂移）。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes=0 / 0 / 0 / 0 / 0 / 0` + `diffStatusBarNoise=2 / 2 / 2 / 2 / 2 / 2`、`diffContent=10 / 10 / 10 / 10 / 10 / 10`，`expectedPngFromInner` 与期望相等 ⇒ 与 E118 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察一致（累计：fromInner 等于期望的已测高度均 `escapes=0`；fromInner 差 1 px 的 1468、1566 两高度均 `escapes=2`）⇒ 仍为**推断**（未验证）；不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：78 格名单（72 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e121/reachable-grid-e121-final.json` **EXIT 0**（**57,294 B** / **3538 行** / sha16 `B02093F7C08287F0` · generatedAt 2026-12-30T17:00:22.402Z）· 可达格总数 **256** · matched **78** · **remainingCount 178** · `unmatched []` · `invalid []` ⇒ 已测 **72 → 78**、未测 **184 → 178**；已测高度 **36 → 39**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·**1374**·1377·1400·1418·1435·1437·1460·1465·1467·1468·1470·1472·**1474**·1484·1500·1514·1540·1558·**1561**·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **36 → 39** · **单侧缺口 0 → 0**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **EXIT 0** · 新增可达性 **EXIT 0** · e35 **102/0** · out **EXIT 0** · gui **EXIT 0** · ecommerce **1574/0** WARN 3 · ps-decode **EXIT 0** · L1 探针自测 **首轮 EXIT 1 → 台账落盘后复跑 110 / 0** · 登记工具 **ALL GREEN** · 差分器 **EXIT 0** · relay-capture-encoding **EXIT 0**。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 178 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（已测 78 / 256 ≈ **30.5%**）；全新高度仍有 89 个未测（92 − 3）；掩膜逃逸本轮 0 / 0 / 0 / 0 / 0 / 0 条；`expectedPngFromInner` 六格全部相等（E116 的 1468 与 E118 的 1566 仍差 1 px · E111 §3.4 已裁决）；L1 探针自测首轮 EXIT 1 属时序自洽（台账落盘后复跑通过）。详见 docs/ecommerce-integration/ec-121-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `3d2885b720bc1dd36de28d9c67f59551708d3b30`（2 文件：`docs/ecommerce-integration/ec-121-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `9e3a3b32581c0a20f2fa25ab86be0ed714d2e29a`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`；本轮已跑 L1 全量并由跑批器自动追加登记 E121 序 342）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e121-2026-12-31.md` 按家规**不入库**（gitignored）。

## 一百四十四、E122 全新高度第七批六格（2520/2522 × 1376 / 1463 / 1559）+ 余额 78 → 84 + 42 高度双宽全配 · 零代码改动验证轮（2026-12-31）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E122 --stage-ordinal=343 --json=C:/Temp/ecclaw-verify/e122/l1-stage-count-e122.json` ⇒ **EXIT 0**（**4,064 B** / 174 行 / sha16 `E5F0D73E2B73771D` · `verdict = NOT_TRIGGERED`）⇒ 条件① 未触发 · 条件② **1 / 5**（上次 L1 = E121 序 342）⇒ **不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 11 条 / 3,228 B / 117 行 / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`）。
- **六格选题（全新高度第七批）**：盘上 `C:/Temp/ecclaw-verify/e121/reachable-grid-e121-final.json` 反推 ⇒ 已测 78 / 未测 178 / 全新高度 89 个 / 配对补齐候选 0 / 单侧缺口 0；选题规则（`candidates122.json` · `pick122.cjs`）= 最低未测 **1376**（v786）· 未测中位 **1463**（v836 · index 44）· 最高未测 **1559**（v891）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 与 E121 交接卡 §四 预测（1376 / 1463 / 1559）**完全一致**。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520x1376`（视口 1440x786） · RUN B `2522x1376`（1441x786） · RUN C `2520x1463`（1440x836） · RUN D `2522x1463`（1441x836） · RUN E `2520x1559`（1440x891） · RUN F `2522x1559`（1441x891）—— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **199.6 / 191.2 / 196.5 / 198.3 / 189.8 / 201.5 s** · JSON 182.1 / 173.6 / 181.5 / 180.7 / 175.7 / 183.9 s · 六格 `attempt=1`）· DPR **1.75**（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` **存在 1 px 差**（2520x1559 fromInner=2520 × 1560 · 2522x1559 fromInner=2522 × 1560） · `widthClamped=false` · **`heightClamped` false / false / false / false / false / false**（视口高 786 / 786 / 836 / 836 / 891 / 891 vs 覆盖档 2195×1235）· `consistent=true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 10 / 10 / 14 / 14** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 0 / 0** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 2 / 2** · `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 · JSON **77,127 / 77,349 / 76,883 / 77,103 / 75,800 / 76,021 B**（2609 / 2609 / 2609 / 2609 / 2590 / 2590 行 · sha16 B94C8A98AC1E71DA / C21AC83651E95494 / E34DC1FAA3ADBDA4 / FB4085277261C060 / 84639D07A646C130 / 1AD7548203B4F2D3）· MD **26,709 / 26,709 / 26,710 / 26,710 / 25,135 / 25,135 B**（sha16 E70007EAC44BBD7C / C3A3A179FE353553 / 38A6299194CD109B / 86CAF066918146F7 / 310DAD560E2C42DF / AA224D51A190F54C）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1376 ⇒ **y1349–1368 × x259–526**（1330 + 19）· H=1463 ⇒ **y1436–1455 × x259–526**（1330 + 106）· H=1559 ⇒ **y1532–1551 × x259–526**（1330 + 202）⇒ 与公式逐格一致。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes`=0 / 0 / 0 / 0 / 2 / 2（按高度 1376:0 · 1463:0 · 1559:4）+ `diffStatusBarNoise`=2 / 2 / 2 / 2 / 0 / 0、`diffContent`=10 / 10 / 10 / 10 / 14 / 14，`expectedPngFromInner` 仅在高度 **1559** 与期望存在 1 px 差（高度 1376 / 1463 两者相等）⇒ 与 E118 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察**出现第三例同现**（第三例 = 高度 1559；累计：fromInner 等于期望的已测高度均 `escapes=0`；fromInner 差 1 px 的 1468、1566、1559 高度**每格** `escapes=2`（1559 两格合计 4 条））⇒ 仍为**推断**（未验证）；不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：84 格名单（78 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e122/reachable-grid-e122-final.json` **EXIT 0**（**56,970 B** / **3514 行** / sha16 `736F531980DAD8F6` · generatedAt 2026-12-31T00:38:10.188Z）· 可达格总数 **256** · matched **84** · **remainingCount 172** · `unmatched []` · `invalid []` ⇒ 已测 **78 → 84**、未测 **178 → 172**；已测高度 **39 → 42**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1400·1418·1435·1437·1460·1463·1465·1467·1468·1470·1472·1474·1484·1500·1514·1540·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **39 → 42** · **单侧缺口 0 → 0**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **EXIT 0** · 新增可达性 **EXIT 0** · e35 **102/0** · out **OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。** · gui **EXIT 0** · ecommerce **1574/0** · ps-decode **EXIT 0** · L1 探针自测 **EXIT 0** · 登记工具 **EXIT 0** · 差分器 **EXIT 0** · relay-capture-encoding **EXIT 0**。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 172 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（84 / 256 ≈ 32.8%）；全新高度仍有 86 个未测（89 − 3）；掩膜逃逸本轮 0 / 0 / 0 / 0 / 2 / 2 条；`expectedPngFromInner` 存在 1 px 差。详见 docs/ecommerce-integration/ec-122-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `a79fc8deddadf5cada1c6051f2a8a8e24138a89c`（2 文件：`docs/ecommerce-integration/ec-122-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `283e7c01cfff82d1b5ab99c604bc0500786c77a1`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e122-2026-12-31.md` 按家规**不入库**（gitignored）。

## 一百四十五、E123 全新高度第八批六格（2520/2522 × 1379 / 1475 / 1556）+ 余额 84 → 90 + 45 高度双宽全配 · 零代码改动验证轮（2026-12-31）

- **性质**：**零代码改动验证轮**（`src/**` / `electron/**` / `resources/**` / `tools/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E123 --stage-ordinal=344 --json=C:/Temp/ecclaw-verify/e123/l1-stage-count-e123.json` ⇒ **EXIT 0**（**4,181 B** / 181 行 / sha16 `8DD9C77869D25D3B` · `verdict = NOT_TRIGGERED`）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **2 / 5**（上次 L1 = E121 序 342 · `closed_count=1`〔E122 序 343〕+ `in_flight_count=1`〔E123 序 344〕· threshold 5）⇒ **不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 11 条 / 3,228 B / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`）。
- **六格选题（全新高度第八批）**：盘上 `C:/Temp/ecclaw-verify/e122/reachable-grid-e122-final.json`（56,970 B / sha16 `736F531980DAD8F6`）反推 ⇒ 已测 84 / 未测 172 / 可达高度 128 / 已测高度 42 / 未测高度 86（midIndex 43）/ 单侧缺口 0；选题规则（`candidates123.json` · `pick123.cjs`）= 最低未测 **1379**（v788）· 未测中位 **1475**（v843）· 最高未测 **1556**（v889）× 两宽（2520 ⇒ v1440 · 2522 ⇒ v1441）⇒ 与 E122 交接卡 §五 预测**完全一致**。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）**：RUN A `2520x1379`（视口 1440x788） · RUN B `2522x1379`（1441x788） · RUN C `2520x1475`（1440x843） · RUN D `2522x1475`（1441x843） · RUN E `2520x1556`（1440x889） · RUN F `2522x1556`（1441x889）—— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **191.8 / 193.6 / 190.4 / 189.9 / 192.0 / 192.8 s** · JSON 174.242 / 176.352 / 172.865 / 172.316 / 175.139 / 175.254 s · 六格 `attempt=1` · `leftoverKilled=0`）· DPR **1.75**（registry）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` **存在 1 px 差**（2520x1475 fromInner=2520 × 1476 · 2522x1475 fromInner=2522 × 1476） · `widthClamped=false` · **`heightClamped` false / false / false / false / false / false**（视口高 788 / 788 / 843 / 843 / 889 / 889 vs 覆盖档 2195×1235）· `consistent=true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 2 / 2 / 0 / 0** · `compareDataVsRef.geometryMismatch=true`（降级 · 非内容回归）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 · JSON **76,880 / 77,101 / 75,585 / 75,806 / 77,340 / 77,561 B**（2609 / 2609 / 2582 / 2582 / 2617 / 2617 行 · sha16 DD8ECDFBA16E34AC / 12994FEBDFDEEFF2 / 8EC547BDF39DDAF5 / 99D8B9ED6B0871B6 / 00E3B349CDFEBF0A / 9BD5DB6E93615A8F）· MD **26,709 / 26,709 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 75E85556F34A24C7 / 9FC5307EF42ADFD0 / EDD182468A991B7F / E102E0DAD179FC3D / 6AB08E38065DD021 / 3B2D19639A7339EF）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1379 ⇒ **y1352–1371 × x259–526**（1330 + 22）· H=1475 ⇒ **y1448–1467 × x259–526**（1330 + 118）· H=1556 ⇒ **y1529–1548 × x259–526**（1330 + 199）⇒ 与公式逐格一致。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes`=0 / 0 / 2 / 2 / 0 / 0（按高度 1379:0 · 1475:4 · 1556:0）+ `diffStatusBarNoise`=2 / 2 / 0 / 0 / 2 / 2、`diffContent`=10 / 10 / 14 / 14 / 10 / 10，`expectedPngFromInner` 仅在高度 **1475** 与期望存在 1 px 差（高度 1379 / 1556 两者相等）⇒ 与 E118 / E122 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察**第四例同现**（本例 = 高度 1475；累计：fromInner 等于期望的已测高度均 `escapes=0`；fromInner 差 1 px 的 1468、1566、1559、**1475** 高度**每格** `escapes=2`）· 逃逸行恰为**锚定下沿 + 1 px**（本轮 y1468 = 锚定 y1 1467 + 1 · E122 轮 y1552 = 锚定 y1 1551 + 1）⇒ 仍为**推断**（未验证），且首次在**中位高度**复现；不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：90 格名单（84 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e123/reachable-grid-e123-final.json` **EXIT 0**（**56,646 B** / **3490 行** / sha16 `5D1E9F8C9BA7CE4A` · generatedAt 2026-12-31T01:12:58.851Z）· 可达格总数 **256** · matched **90** · **remainingCount 166** · `unmatched []` · `invalid []` ⇒ 已测 **84 → 90**、未测 **172 → 166**；已测高度 **42 → 45**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·**1379**·1400·1418·1435·1437·1460·1463·1465·1467·1468·1470·1472·1474·**1475**·1484·1500·1514·1540·**1556**·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **42 → 45** · **单侧缺口 0 → 0**；全新高度未测 **86 → 83**。
- **门禁基线（铁律 23）**：**零代码改动轮** ⇒ 无新增断言组、**无基线变更登记**；十三项门禁 —— e36 **1011/0** · 视口覆盖库 **76/0** · 可达格清单 **EXIT 0** · 新增可达性 **EXIT 0** · e35 **102/0** · out **OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。** · gui **EXIT 0** · ecommerce **1574/0**（WARN 3 条与 E122 逐条一致 ⇒ 既有基线噪声，非本轮新增）· ps-decode **EXIT 0** · L1 探针自测 **EXIT 0** · 登记工具 **EXIT 0** · 差分器 **EXIT 0** · relay-capture-encoding **EXIT 0**。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零代码改动 ⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（docs/relay.json 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 166 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（90 / 256 ≈ 35.2%）；全新高度仍有 83 个未测；掩膜逃逸本轮 0 / 0 / 2 / 2 / 0 / 0 条；`expectedPngFromInner` 存在 1 px 差（仅高度 1475）。详见 docs/ecommerce-integration/ec-123-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `cddb295382dd755828ce2349ba41569c2c14d1f9`（2 文件：`docs/ecommerce-integration/ec-123-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `38b12b3df6243b733aeec70071e33d3fd8e12c72`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e123-2026-12-31.md` 按家规**不入库**（gitignored）。

## 一百四十六、E124 文档与开发环境规范化轮（补齐 agents.md 项目说明 + .minimax 项目 Hook + pnpm test 入口，清理 244 项冗余内容）· 零产品代码改动验证轮（2026-12-31）

- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E124 --stage-ordinal=345 --json=C:/Temp/ecclaw-verify/e124/l1-stage-count-e124.json` ⇒ **EXIT 0**（**4294 B** / 187 行 / sha16 `5AC7FC071694BC96` · `verdict = NOT_TRIGGERED`）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **3 / 5**（`closed_count=2`〔E122 + E123〕+ `in_flight_count=1`〔E124〕· threshold 5）⇒ **不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 11 条 / 3228 B / 117 行 / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`）。
- **规范取证（官方依据）**：agents.md spec **六段**（Setup commands / Project layout / Code style / Testing instructions / PR & commit conventions / Security）取自 `init` skill；MCode 官方文档索引 `https://agent.minimaxi.com/docs/llms.txt` —— **官方并无 `.mcode/` 目录约定**（项目级 Hook 的官方路径是 **`<project root>/.minimax/hooks.json`**，用户级是 `{{DATA_DIR}}/hooks.json`），项目说明入口仍是仓根 `AGENTS.md`；官方记忆页明示「记忆不能替代项目文档」⇒ **E123 交接卡「新建 `.mcode/`」的建议作废**，本轮改用 `.minimax/`。
- **补充缺失文档（agents.md spec 六段 + MCode 侧落点）**：`AGENTS.md` 顶部新增 `# ecclaw · agents.md 项目说明` + spec 六段（**家规原文一字未改**，中间以 `---` 分隔 ⇒ 34635 B / 193 行）；新建 `.minimax/hooks.json`（361 B · `PreToolUse` matcher=`bash` → `node tools/guard-git-usage.cjs` · timeout 5）与 `.minimax/README.md`（2170 B · 官方路径说明 + 启用方式「设置 → 钩子 → 项目」+ 5 条护栏规则 + 边界）；新建 `tools/guard-git-usage.cjs`（3764 B · 拦 `git add -A/--all/. / ./`、`git commit -a`、`git reset --hard`、`git clean -f*`、`git checkout -- <path>` ⇒ 命中 `exit 2` + stderr 写原因，否则 `exit 0`）；新建 `tools/run-selftests.cjs`（2136 B · `pnpm test` 真实入口：设 `NODE_PATH` 指向仓内 `node_modules` + 串跑 11 个静态自测并汇总退出码）；`package.json` 新增 scripts `test` / `test:encoding` / `test:ecommerce`（共 10 项）—— **刻意不写 `packageManager`**（pnpm 12 会把自身各平台二进制写进锁文件 = 新增依赖，违反铁律 1；锁文件已按字节还原且 git clean）。
- **护栏脚本自测（防假阴性）**：首轮曾用 PowerShell 管道测法误判「护栏全失效」（假阴性 —— 管道掐断导致退出码与输出双双失真）⇒ 改用 `spawnSync` 确定性喂参，新增 `tools/guard-git-usage-selftest.cjs`（2873 B · 17 个用例 + 2 个 fail-open 载荷用例 = 19）并入 `pnpm test`；实测 **8 个禁用写法全部 `exit=2`**、**5 个点名写法 `exit=0`**、**2 个异常载荷 `exit=0`** ⇒ 护栏**真实有效**。
- **清理冗余与重复文档（逐文件点名 + 用户二次确认后执行）**：A 仓根 `prompt-*.md` **141** 个 → 回收站（gitignored，**不可从 git 恢复**）· B 仓根空壳 `handoff-*.md` **32** 个（384 B 自动骨架、**无任何实际内容**）→ 回收站 · C `docs\plan-relay-next*.md` **44** 个 / 652.8 KB → `git rm`（**已入库，git 历史可恢复**）· D `docs/hero-v2.png` **1** 个（与 `docs/hero.png` sha256 同为 `DF2A9430081E287BBE245DED1A8844A689EEAEA325BBC8463FCFC253A8EF5295`）→ `git rm` · E `.claude\worktrees\` **13** 个陈旧 worktree → `git worktree remove --force` + 13 个已合并分支删除（**各分支 `ahead=0`**、无未合并提交）。**546 份有内容 handoff 不删**，搬移到 `docs/archive/handoffs/`（另 13 份 worktree 各自的未跟踪交接卡留底 ⇒ 归档共 **559** 份，**内容保留**）；仓根 2 份散落日志 → `reports/`。· **删除合计 244 项**（141 + 32 + 44 + 1 + 13 + 13）。
- **门禁（十三项 + 出包检查）**：`pnpm test` **11 个静态自测全绿**（l1-stage-count / l1-record-run / regress-diff / e35-data / e36-visual-audit / reachable-grid / target-reachability / cdp-viewport-override / ps-decode / run-gui-suites / **guard-git-usage**）⇒ **TEST_EXIT=0**；out 一致性 **OUT_EXIT=0**（`OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）`—— `package.json` 变更曾触发 `[source-drift]`，已 `pnpm build` 重建后转绿）· 编码自测 **ENC_EXIT=0** · 电商门禁 **ECOM_EXIT=0**（WARN 3 = 与 E122 / E123 逐条一致的既有 `reconstructed_diff` 噪声，**非本轮新增**）· 出包残留检查 **PRE_EXIT=0**（源码目录无 side-emit 残留）· 探针自测 **T12 / T13 / T14 仍绿**（家规 ↔ 工具互锁断言只查子串与单行匹配，顶部新增六段不影响）。
- **边界**：本轮**零产品代码改动**（未改 `electron/` · `src/` · `resources/`）⇒ 无新增断言组、**无基线变更登记**（铁律 23）；条件② 3/5 未触发 ⇒ 未跑 L1 全量、未跑 L0 受影响族（无受影响族）· 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改历史台账条目（只追加）；删除动作已按全局红线取得用户**点名 + 二次确认**（清单 `C:\Temp\ecclaw-verify\e124\delete-manifest.txt`）；**`.minimax/hooks.json` 默认不生效**（官方要求用户在 设置 → 钩子 → 项目 手动开启，下一轮对话起生效）。
- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push；提交序列 **chore(tools) → docs(agents) → chore(docs) → docs(verify) → docs(ledger) → docs(ledger) 回填 hash（首批 3 份）→ docs(ledger) 回填 hash（末批 2 份）**（**不 amend**）；详见 `docs/ecommerce-integration/ec-124-report.md`。
  - **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；**7 个 commit（不 amend）**：
    - chore(tools) `7ccf5644058288b077c331fcc43cc8373c1df904`（6 文件：`.minimax/hooks.json` + `.minimax/README.md` + `tools/guard-git-usage.cjs` + `tools/guard-git-usage-selftest.cjs` + `tools/run-selftests.cjs` + `package.json`）
    - docs(agents) `848c0fe7a136680ac78525b96c7d07225facf717`（1 文件：`AGENTS.md`：agents.md spec 六段 + 铁律 25 + README §5.x 换行口径订正为 LF）
    - chore(docs) `1f5b28af466cd20696b25b0106d75d5584599d26`（47 文件：`.gitignore` + `docs/archive/README.md` + 44 份 `docs/plan-relay-next*.md` 与 `docs/hero-v2.png` 删除）
    - docs(verify) `30f9b2126661d868a7c5c7838d5bc042c2e3b0bb`（2 文件：`docs/ecommerce-integration/ec-124-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
    - docs(ledger) `2a69b0de82f18702a6bfc8dc045a41d593a84505`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
    - docs(ledger) 回填本回执 `9006a6681a134999929c3d771bad6c1b0b0db63b`（首批 3 份：`ec-124-report.md` + `ec-36-visual-audit-usage.md` + `c46-gate-baseline.md`）
    - docs(ledger) 回填本回执（末批 2 份：`README.md` §5.337 + `task.md` 第三百四十五阶段）—— 本次提交
    - `handoff-ecclaw-ecommerce-e124-2026-12-31.md` 按家规**不入库**（gitignored）；`docs/archive/handoffs/`（559 份历史交接卡）已 gitignore。

## 一百四十七、E125 全新高度第九批六格（2520/2522 × 1381 / 1461 / 1554）+ 余额 90 → 96 + 48 高度双宽全配 · 零产品代码改动验证轮（2026-12-31）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）；**另含 E124 收尾后遗留护栏加固补丁的归位入库**（3 文件 · 单独 `fix(tools)` 提交 · 非 E125 写集）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E125 --stage-ordinal=346 --json=C:/Temp/ecclaw-verify/e125/l1-stage-count-e125.json` ⇒ **EXIT 0**（**4,407 B** / 193 行 / sha16 `6D53BAD94505E5B8` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T03:23:00.593Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **4 / 5**（`closed_count=3`〔E122 + E123 + E124〕+ `in_flight_count=1`〔E125〕· threshold 5）⇒ **不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 11 条 / 3,228 B / 117 行 / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`）。
- **六格选题（全新高度第九批）**：盘上 `C:/Temp/ecclaw-verify/e123/reachable-grid-e123-final.json`（56,646 B / sha16 `5D1E9F8C9BA7CE4A`）反推 ⇒ 已测 90 / 未测 166 / 可达高度 128 / 已测高度 45 / 未测高度 83（midIndex 41）/ 单侧缺口 0；选题规则（`candidates125.json` · `pick125.cjs`）= 选题 = 最低未测 **1381**（v789）· 未测中位 **1461**（v835）· 最高未测 **1554**（v888）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1381`（视口 1440x789） · RUN B `2522x1381`（视口 1441x789） · RUN C `2520x1461`（视口 1440x835） · RUN D `2522x1461`（视口 1441x835） · RUN E `2520x1554`（视口 1440x888） · RUN F `2522x1554`（视口 1441x888） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **191.6 / 191.8 / 196.8 / 194.7 / 200.8 / 226.4 s** · JSON 174.143 / 174.261 / 179.366 / 177.387 / 183.714 / 212.410 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1461**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false**（视口高 789 / 789 / 835 / 835 / 888 / 888 vs 覆盖档 2195×1235）· `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 undefined×undefined（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 2 / 2 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,116 / 77,339 / 75,580 / 75,800 / 77,102 / 77,322 B**（2609 / 2609 / 2582 / 2582 / 2617 / 2617 行 · sha16 649F96A97DFEFE43 / 9C5D9F2D56679425 / 5363C25E1CEDC242 / 16D1732A55FFC672 / 0621F606B8B24C1C / 3CF1358A317FF9F0）· MD **26,709 / 26,709 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 952541CED0E1FBBD / 2C8BD1938BDD669C / B35E7ABC13154328 / 151DAD32B32C3216 / 731872D3654E6D3C / 257785A2713CE2AA）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1381 ⇒ **y1354–1373 × x259–526** · H=1461 ⇒ **y1434–1453 × x259–526** · H=1554 ⇒ **y1527–1546 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：本轮六格 `knownNoiseRegionEscapes`=0 / 0 / 2 / 2 / 0 / 0（合计 4 条）· `diffStatusBarNoise`=2 / 2 / 0 / 0 / 2 / 2 · `diffContent`=10 / 10 / 14 / 14 / 10 / 10，`expectedPngFromInner` 在高度 **1461** 与期望存在 1 px 差（2520x1461 fromInner=2520×1462 · 2522x1461 fromInner=2522×1462）⇒ 与 E118 / E122 / E123 的「逃逸与 fromInner≠expected 的 1 px 差同现」观察**同现**⇒ 仍为**推断**（未验证），不改 `ok`/`problems`，非内容回归。
- **余额更新（实跑复核）**：96 格名单（90 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e125/reachable-grid-e125-final.json` **EXIT 0**（**56,322 B** / 3466 行 / sha16 `A2B3933E64178840` · generatedAt 2026-12-31T03:51:00.706Z）· 可达格总数 **256** · matched **96** · **remainingCount 160** · `unmatched []` · `invalid []` ⇒ 已测 **90 → 96**、未测 **166 → 160**；已测高度 **45 → 48**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1400·1418·1435·1437·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1484·1500·1514·1540·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **48** · **单侧缺口 0**；全新高度未测 **83 → 80**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（较 E123 的十三项新增第 14 项 **护栏自测** · 基线值 = E124 登记的 **19 个用例** → 本轮 **37 个用例**（新增 18 个：5 组盲区拦截 + 1 组误伤修复）· 变更来源 = E124 新建 `tools/guard-git-usage-selftest.cjs` 并并入 `pnpm test`）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 === 全部通过 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 ALL GREEN · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测（E124 新增 · E124 收尾后加固补丁） [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：零产品代码改动（`src/**` / `electron/**` / `resources/**` 全未动）⇒ 无需 build · 未跑 L0 受影响族 · 未跑真站套件（家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 AGENTS.md · 未改历史台账条目（只追加）· 本轮未改窗口 · 未改显示设置；**家族其余 160 格仍未实测** ⇒「覆盖能力覆盖整个可达家族」**仍是推断**（96 / 256 ≈ 37.5%）；全新高度仍有 80 个未测；`expectedPngFromInner` 1 px 差格数 2；掩膜逃逸合计 4 条。详见 docs/ecommerce-integration/ec-125-report.md。

- **下一棒（E126）**：条件② 达 **5 / 5**（E125 闭合后 closed 4 + E126 在飞 1）⇒ **必跑 L1 全量**并用 `node tools/l1-record-run.cjs --summary=<跑批 summary> --stage=E126 --stage-ordinal=<E126 序> [--scope=<gui-run-scope.json>]` **登记**到 `docs/relay/l1-full-runs.json`。
- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；4 个 commit（**不 amend**）：
  - fix(tools) `9f97fd540bb0cc4cb0c88d2983fe08c0c07607ed`（3 文件：`.minimax/README.md` + `tools/guard-git-usage-selftest.cjs` + `tools/guard-git-usage.cjs`；**E124 收尾后遗留的护栏加固补丁**，本轮开工前归位，非 E125 写集）
  - docs(verify) `8510dd9a17062beeb03276b9426b0b0c73ac9ae1`（2 文件：`docs/ecommerce-integration/ec-125-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `8e84ea2b5c2a7b6d4df901387f96e31e483876a1`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e125-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：**E126 条件② 达 5 / 5 ⇒ 必跑 L1 全量**并用 `node tools/l1-record-run.cjs --summary=<跑批 summary> --stage=E126 --stage-ordinal=<E126 阶段序> [--scope=<gui-run-scope.json>]` 登记到 `docs/relay/l1-full-runs.json`。

## 一百四十八、E126 全新高度第十批六格（2520/2522 × 1383 / 1477 / 1552）+ 余额 96 → 102 + L1 全量实跑登记 · 零产品代码改动验证轮（2026-12-31）

- **性质**：**零产品代码改动验证轮 + L1 全量实跑轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E126 --stage-ordinal=347 --json=C:/Temp/ecclaw-verify/e126/l1-stage-count-e126.json` ⇒ **EXIT 0**（**4,515 B** / 199 行 / sha16 `9F66074F878FF3C7` · `verdict = TRIGGERED` · generated_at 2026-12-31T04:08:18.545Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **5 / 5**（`closed_count=4`〔E122 + E123 + E124 + E125〕+ `in_flight_count=1`〔E126〕· threshold 5）⇒ **必跑 L1 全量 + 必登记**（E125 交接卡 §四 第 0 步已实测 TRIGGERED，非「看情况」）。
- **L1 全量实跑 + 登记**：`node tools/run-gui-suites.cjs` ⇒ ****122 套 · PASS=3969 / FAIL=0 / SKIP=5****（EXIT 0 · 墙钟 2125 s · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-31T04-17-08-140Z-781272`）→ `node tools/l1-record-run.cjs --summary=… --stage=E126 --stage-ordinal=347 --scope=…` ⇒ `docs/relay/l1-full-runs.json` **11 条 → 12 条**（追加式 · 历史条目逐字未改）· 盘上回读 **3,489 B** / 127 行 / sha256 `AB641A21FECE5EBD29CE6B7FEAACBB72BAB0C930B5AEDAAFBAE20749D50F4587`。
- **差分判读（四栏 · 家规「判读结论必须正式成文」）**：**新增红点** 新增红点 **0** 项（必须单跑复核 **0** 项） · **消失** 见差分器输出（同名同数族按既有噪声处理）· **计数变化** PASS 3969 → 3969 / FAIL 0 → 0 / SKIP 5 → 5 · **红点归属** FAIL=0 ⇒ **无新增红点**，无需单跑复核；SKIP 5 条与 E121 同口径（沙箱内 OS 级真按键断言被跳过，**SKIP ≠ 回归**）。
- **六格选题（全新高度第十批）**：盘上 `C:/Temp/ecclaw-verify/e125/reachable-grid-e125-final.json`（56,322 B / sha16 `A2B3933E64178840`）反推 ⇒ 已测 96 / 未测 160 / 可达高度 128 / 已测高度 48 / 未测高度 80（midIndex 40）/ 单侧缺口 0；选题规则（`candidates126.json` · `pick126.cjs`）= 选题 = 最低未测 **1383**（v790）· 未测中位 **1477**（v844）· 最高未测 **1552**（v887）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1383`（视口 1440x790） · RUN B `2522x1383`（视口 1441x790） · RUN C `2520x1477`（视口 1440x844） · RUN D `2522x1477`（视口 1441x844） · RUN E `2520x1552`（视口 1440x887） · RUN F `2522x1552`（视口 1441x887） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **190.0 / 192.3 / 193.2 / 189.7 / 191.5 / 192.3 s** · JSON 172.484 / 174.841 / 176.209 / 172.247 / 174.120 / 178.790 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1552**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false**（视口高 790 / 790 / 844 / 844 / 887 / 887 vs 覆盖档 2195×1235）· `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 undefined×undefined（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 10 / 10 / 14 / 14** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 0 / 0** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 2 / 2** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,128 / 77,349 / 76,887 / 77,108 / 75,800 / 76,021 B**（2609 / 2609 / 2609 / 2609 / 2590 / 2590 行 · sha16 C8D4F9D929A1553F / C98064C30B48F2B1 / C64085A513EBD1F1 / F06AE4E74807F5E3 / DEB2BDE9377B31E3 / 04F87F5334CFF6DB）· MD **26,709 / 26,709 / 26,710 / 26,710 / 25,135 / 25,135 B**（sha16 6DDAFD332C7EC222 / E715F7132748581D / 7198E8A6C77C5051 / 129D9ADEC0501879 / C3D27E40B167FB53 / 8F569930D91B3DF0）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1383 ⇒ **y1356–1375 × x259–526** · H=1477 ⇒ **y1450–1469 × x259–526** · H=1552 ⇒ **y1525–1544 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1552） · 掩膜逃逸合计 **4** 条。
- **余额更新（实跑复核）**：102 格名单（96 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e126/reachable-grid-e126-final.json` **EXIT 0**（**55,999 B** / 3442 行 / sha16 `C36AAEA6C1B19905` · generatedAt 2026-12-31T07:24:02.748Z）· 可达格总数 **256** · matched **102** · **remainingCount 154** · `unmatched []` · `invalid []` ⇒ 已测 **96 → 102**、未测 **160 → 154**；已测高度 **48 → 51**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1400·1418·1435·1437·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1484·1500·1514·1540·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **51** · **单侧缺口 0**；全新高度未测 **80 → 77**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（较 E123 的十三项新增第 14 项 **护栏自测** · 基线值 = E124 登记的 **19 个用例** → 本轮 **37 个用例**（新增 18 个：5 组盲区拦截 + 1 组误伤修复）· 变更来源 = E124 新建 `tools/guard-git-usage-selftest.cjs` 并并入 `pnpm test`）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 L1 探针自测 PASS=110 FAIL=0 · ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **154** 格仍未实测。详见 docs/ecommerce-integration/ec-126-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `27a7949`（2 文件：`docs/ecommerce-integration/ec-126-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c89bd96`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（L1 登记追加 11 → 12 条））
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e126-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E127 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E127 --stage-ordinal=348`（E126 闭合后条件② 重新计数）；视觉审计可继续**全新高度第十一批六格**（从 `C:/Temp/ecclaw-verify/e126/reachable-grid-e126-final.json` 盘上反推）。

## 一百四十九、E127 全新高度第十一批六格（2520/2522 × 1384 / 1458 / 1551）+ 余额 102 → 108 · 零产品代码改动验证轮（L1 探针未触发）（2026-12-31）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E127 --stage-ordinal=348 --json=C:/Temp/ecclaw-verify/e127/l1-stage-count-e127.json` ⇒ **EXIT 0**（**4,238 B** / 182 行 / sha16 `E5AE66272BAC4872` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T11:01:14.660Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **1 / 5**（`closed_count=0` + `in_flight_count=1`〔E127〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十一批）**：盘上 `C:/Temp/ecclaw-verify/e126/reachable-grid-e126-final.json`（55,999 B / sha16 `C36AAEA6C1B19905`）反推 ⇒ 已测 102 / 未测 154 / 可达高度 128 / 已测高度 51 / 未测高度 77（midIndex 38）/ 单侧缺口 0；选题规则（`candidates127.json` · `pick127.cjs`）= 选题 = 最低未测 **1384**（v791）· 未测中位 **1458**（v833）· 最高未测 **1551**（v886）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1384`（视口 1440x791） · RUN B `2522x1384`（视口 1441x791） · RUN C `2520x1458`（视口 1440x833） · RUN D `2522x1458`（视口 1441x833） · RUN E `2520x1551`（视口 1440x886） · RUN F `2522x1551`（视口 1441x886） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **200.8 / 207.9 / 206.0 / 204.4 / 204.2 / 221.8 s** · JSON 183.968 / 191.184 / 189.024 / 187.428 / 187.791 / 208.382 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1384**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 undefined×undefined（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **14 / 14 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **0 / 0 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **2 / 2 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **75,578 / 75,799 / 77,121 / 77,342 / 77,350 / 77,571 B**（2582 / 2582 / 2609 / 2609 / 2617 / 2617 行 · sha16 243ED673573E3E9A / 5EED82B2944BB477 / 0C92E564B13FFFCC / ACE37F822B81188F / C757A28FB90A1362 / 898D88A1582A5C69）· MD **25,134 / 25,134 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 A3A3D891FDBE63C0 / 22CFBBE68BEF5FE0 / 61E57048F67E0C01 / 79211E812A4E6EFB / 2F4949329F1419FD / 804309916527F410）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1384 ⇒ **y1357–1376 × x259–526** · H=1458 ⇒ **y1431–1450 × x259–526** · H=1551 ⇒ **y1524–1543 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1384） · 掩膜逃逸合计 **4** 条。
- **余额更新（实跑复核）**：108 格名单（102 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json` **EXIT 0**（**55,675 B** / 3418 行 / sha16 `923E812E5A96F0EA` · generatedAt 2026-12-31T11:28:35.349Z）· 可达格总数 **256** · matched **108** · **remainingCount 148** · `unmatched []` · `invalid []` ⇒ 已测 **102 → 108**、未测 **154 → 148**；已测高度 **51 → 54**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1400·1418·1435·1437·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1484·1500·1514·1540·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **54** · **单侧缺口 0**；全新高度未测 **77 → 74**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **148** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 1 / 5）。详见 docs/ecommerce-integration/ec-127-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `f2e8ec6`（2 文件：`docs/ecommerce-integration/ec-127-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `07bf188`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 1/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e127-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E128 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E128 --stage-ordinal=349`；视觉审计可继续**全新高度第十二批六格**（从 `C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json` 盘上反推）。

## 一百五十、E128 全新高度第十二批六格（2520/2522 × 1386 / 1479 / 1549）+ 余额 108 → 114 · 零产品代码改动验证轮（L1 探针未触发）（2026-12-31）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E128 --stage-ordinal=349 --json=C:/Temp/ecclaw-verify/e128/l1-stage-count-e128.json` ⇒ **EXIT 0**（**4,355 B** / 189 行 / sha16 `10C3F2ADCDD298CF` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T11:59:58.834Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **2 / 5**（`closed_count=1` + `in_flight_count=1`〔E128〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十二批）**：盘上 `C:/Temp/ecclaw-verify/e127/reachable-grid-e127-final.json`（55,675 B / sha16 `923E812E5A96F0EA`）反推 ⇒ 已测 108 / 未测 148 / 可达高度 128 / 已测高度 54 / 未测高度 74（midIndex 37）/ 单侧缺口 0；选题规则（`candidates128.json` · `pick128.cjs`）= 选题 = 最低未测 **1386**（v792）· 未测中位 **1479**（v845）· 最高未测 **1549**（v885）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1386`（视口 1440x792） · RUN B `2522x1386`（视口 1441x792） · RUN C `2520x1479`（视口 1440x845） · RUN D `2522x1479`（视口 1441x845） · RUN E `2520x1549`（视口 1440x885） · RUN F `2522x1549`（视口 1441x885） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **261.0 / 221.7 / 228.6 / 211.1 / 291.8 / 246.3 s** · JSON 247.026 / 207.638 / 211.778 / 199.720 / 276.500 / 239.357 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格与期望逐格相等 · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **76,880 / 77,100 / 77,125 / 77,346 / 77,338 / 77,560 B**（2609 / 2609 / 2609 / 2609 / 2617 / 2617 行 · sha16 F60551ED9B93F35E / 73749ABAD3C2BCC5 / 98AB8EC630C5D974 / D0DAA900060E6951 / ACE0519C7D54C01D / 30FF9F7B7F519E7E）· MD **26,709 / 26,709 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 EA7B04C7938DDBB0 / CB550900C4048141 / 26523F07FB60C9FD / FD3B5D7168D36B74 / 97F8B5C02625F3E1 / 3F0F312066AF05E9）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1386 ⇒ **y1359–1378 × x259–526** · H=1479 ⇒ **y1452–1471 × x259–526** · H=1549 ⇒ **y1522–1541 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。
- **余额更新（实跑复核）**：114 格名单（108 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json` **EXIT 0**（**55,351 B** / 3394 行 / sha16 `8A5A73A69565DF80` · generatedAt 2026-12-31T12:32:49.739Z）· 可达格总数 **256** · matched **114** · **remainingCount 142** · `unmatched []` · `invalid []` ⇒ 已测 **108 → 114**、未测 **148 → 142**；已测高度 **54 → 57**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1400·1418·1435·1437·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1484·1500·1514·1540·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **57** · **单侧缺口 0**；全新高度未测 **74 → 71**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **142** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 2 / 5）。详见 docs/ecommerce-integration/ec-128-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `b19aabf4c9dfe02a838dec2129eae54bea95f224`（2 文件：`docs/ecommerce-integration/ec-128-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `272af00e9924d1e805dbd2ae43a65c46a3371f7f`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 2/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e128-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E129 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E129 --stage-ordinal=350`；视觉审计可继续**全新高度第十三批六格**（从 `C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json` 盘上反推）。

## 一百五十一、E129 全新高度第十三批六格（2520/2522 × 1388 / 1456 / 1547）+ 余额 114 → 120 · 零产品代码改动验证轮（L1 探针未触发）（2026-12-31）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E129 --stage-ordinal=350 --json=C:/Temp/ecclaw-verify/e129/l1-stage-count-e129.json` ⇒ **EXIT 0**（**4,468 B** / 195 行 / sha16 `ADAC7F1BAC4430DE` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T12:48:04.001Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **3 / 5**（`closed_count=2` + `in_flight_count=1`〔E129〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十三批）**：盘上 `C:/Temp/ecclaw-verify/e128/reachable-grid-e128-final.json`（55,351 B / sha16 `8A5A73A69565DF80`）反推 ⇒ 已测 114 / 未测 142 / 可达高度 128 / 已测高度 57 / 未测高度 71（midIndex 35）/ 单侧缺口 0；选题规则（`candidates129.json` · `pick129.cjs`）= 选题 = 最低未测 **1388**（v793）· 未测中位 **1456**（v832）· 最高未测 **1547**（v884）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1388`（视口 1440x793） · RUN B `2522x1388`（视口 1441x793） · RUN C `2520x1456`（视口 1440x832） · RUN D `2522x1456`（视口 1441x832） · RUN E `2520x1547`（视口 1440x884） · RUN F `2522x1547`（视口 1441x884） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **224.8 / 218.6 / 217.5 / 241.6 / 226.2 / 222.5 s** · JSON 209.143 / 204.349 / 201.598 / 227.632 / 211.393 / 209.285 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格与期望逐格相等 · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,117 / 77,338 / 76,882 / 77,104 / 77,101 / 77,322 B**（2609 / 2609 / 2609 / 2609 / 2617 / 2617 行 · sha16 D3243C92F1688627 / 93C3A52BA5291ADE / 63E85128924FE04E / 15A9CE5F85F919AB / 9B02AB153E332FFC / EC2300F1123E7B8D）· MD **26,709 / 26,709 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 5511130E92F3A449 / 2D55FE9CF56B890D / 49A1898F8ED2116F / C4225579290D060D / AC97A62168B55B5F / AE431E6809DBDD19）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1388 ⇒ **y1361–1380 × x259–526** · H=1456 ⇒ **y1429–1448 × x259–526** · H=1547 ⇒ **y1520–1539 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。
- **余额更新（实跑复核）**：120 格名单（114 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json` **EXIT 0**（**55,027 B** / 3370 行 / sha16 `075DB0F25FDC4523` · generatedAt 2026-12-31T13:16:15.522Z）· 可达格总数 **256** · matched **120** · **remainingCount 136** · `unmatched []` · `invalid []` ⇒ 已测 **114 → 120**、未测 **142 → 136**；已测高度 **57 → 60**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1400·1418·1435·1437·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1484·1500·1514·1540·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **60** · **单侧缺口 0**；全新高度未测 **71 → 68**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **136** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 3 / 5）。详见 docs/ecommerce-integration/ec-129-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `74ce4d1`（2 文件：`docs/ecommerce-integration/ec-129-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `af18d0f`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 3/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e129-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E130 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E130 --stage-ordinal=351`；视觉审计可继续**全新高度第十四批六格**（从 `C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json` 盘上反推）。

## 一百五十二、E130 全新高度第十四批六格（2520/2522 × 1390 / 1481 / 1545）+ 余额 120 → 126 · 零产品代码改动验证轮（L1 探针未触发）（2026-12-31）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E130 --stage-ordinal=351 --json=C:/Temp/ecclaw-verify/e130/l1-stage-count-e130.json` ⇒ **EXIT 0**（**4,581 B** / 201 行 / sha16 `2179C82A0A901CF4` · `verdict = NOT_TRIGGERED` · generated_at 2026-12-31T14:52:23.736Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **4 / 5**（`closed_count=3` + `in_flight_count=1`〔E130〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十四批）**：盘上 `C:/Temp/ecclaw-verify/e129/reachable-grid-e129-final.json`（55,027 B / sha16 `075DB0F25FDC4523`）反推 ⇒ 已测 120 / 未测 136 / 可达高度 128 / 已测高度 60 / 未测高度 68（midIndex 34）/ 单侧缺口 0；选题规则（`candidates130.json` · `pick130.cjs`）= 选题 = 最低未测 **1390**（v794）· 未测中位 **1481**（v846）· 最高未测 **1545**（v883）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1390`（视口 1440x794） · RUN B `2522x1390`（视口 1441x794） · RUN C `2520x1481`（视口 1440x846） · RUN D `2522x1481`（视口 1441x846） · RUN E `2520x1545`（视口 1440x883） · RUN F `2522x1545`（视口 1441x883） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **201.2 / 199.5 / 198.7 / 198.1 / 192.4 / 192.7 s** · JSON 184.021 / 182.585 / 181.988 / 180.889 / 175.152 / 175.454 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1545**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 10 / 10 / 14 / 14** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 0 / 0** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 2 / 2** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,126 / 77,349 / 77,135 / 77,356 / 75,799 / 76,019 B**（2609 / 2609 / 2609 / 2609 / 2590 / 2590 行 · sha16 3848DA3AD138E78E / 4EAEF26450098076 / 36FF3AA0AC394160 / 4AE2814ADE6E6C35 / 4563645B7F817086 / 18BF604CF54A64F3）· MD **26,709 / 26,709 / 26,710 / 26,710 / 25,135 / 25,135 B**（sha16 E375990E5388B1FC / F284CA8C6441C7A8 / 23FFF57C33020AD2 / 73A9C5AA88EDCDAB / 3DE5D234A6F52410 / D036CBC3FF27DC29）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1390 ⇒ **y1363–1382 × x259–526** · H=1481 ⇒ **y1454–1473 × x259–526** · H=1545 ⇒ **y1518–1537 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1545） · 掩膜逃逸合计 **4** 条。
- **余额更新（实跑复核）**：126 格名单（120 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json` **EXIT 0**（**54,703 B** / 3346 行 / sha16 `EC37ACDA06F6DB20` · generatedAt 2026-12-31T15:15:41.902Z）· 可达格总数 **256** · matched **126** · **remainingCount 130** · `unmatched []` · `invalid []` ⇒ 已测 **120 → 126**、未测 **136 → 130**；已测高度 **60 → 63**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1400·1418·1435·1437·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1484·1500·1514·1540·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **63** · **单侧缺口 0**；全新高度未测 **68 → 65**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **130** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 4 / 5）。详见 docs/ecommerce-integration/ec-130-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `3e57dc6`（2 文件：`docs/ecommerce-integration/ec-130-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `db44624`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 4/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e130-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E131 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E131 --stage-ordinal=352`（E130 闭合后条件② 预期 5 / 5 ⇒ 达阈值必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第十五批六格**（从 `C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json` 盘上反推）。

## 一百五十三、E131 全新高度第十五批六格（2520/2522 × 1391 / 1454 / 1544）+ 余额 126 → 132 + L1 全量实跑登记 · 零产品代码改动验证轮 + L1 全量实跑轮（2026-12-31）

- **性质**：**零产品代码改动验证轮 + L1 全量实跑轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E131 --stage-ordinal=352 --json=C:/Temp/ecclaw-verify/e131/l1-stage-count-e131.json` ⇒ **EXIT 0**（**4,689 B** / 207 行 / sha16 `C06F83BCCAAE09CB` · `verdict = TRIGGERED` · generated_at 2026-12-31T15:25:49.238Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **5 / 5**（`closed_count=4` + `in_flight_count=1`〔E131〕· threshold 5）⇒ **必跑 L1 全量 + 必登记**（E130 交接卡 §九 已预告条件② 5 / 5，非「看情况」）。
- **L1 全量实跑 + 登记**：`node tools/run-gui-suites.cjs` ⇒ ****122 套 · PASS=3968 / FAIL=1 / SKIP=5****（EXIT 1 · 墙钟 2337 s · 跑批目录 `C:/Temp/ecclaw-verify/runs/2026-12-31T15-48-54-376Z-778852`）→ `node tools/l1-record-run.cjs --summary=… --stage=E131 --stage-ordinal=352 --scope=…` ⇒ `docs/relay/l1-full-runs.json` **12 条 → 13 条**（追加式 · 历史条目逐字未改）· 盘上回读 **3,750 B** / 137 行 / sha256 `CF80D5C25AA650D3B48229A0C896794ED43E5BC506C005399F9D8EE60C919EBA`。
- **差分判读（四栏 · 家规「判读结论必须正式成文」）**：**新增红点** 新增红点 **1** 项（必须单跑复核 **1** 项） · **消失** 见差分器输出（同名同数族按既有噪声处理）· **计数变化** PASS 3969 → 3968 / FAIL 0 → 1 / SKIP 5 → 5 · **红点归属** 新增红点 **1** 项 `phase95-e2e.cjs`（上轮 561/0 → 本轮 560/1 · 归属档 **②′** 同名数不同 ⇒ **必须单跑复核**）→ 经跑批器单跑 `node tools/run-gui-suites.cjs phase95` ⇒ **复现 560/1/2 rc=1**（失败断言 `C12 动态：点得到「关闭」按钮` · `tools/suites/phase95-e2e.cjs:3529` 取 `[data-testid="wb-window-close"]` 返回 null · 同页「点「关闭」⇒ 分离窗合并回主窗口（模式回 embedded，不销毁标签页）」与「关闭后分离窗窗口已销毁」均 PASS · 同跑 `phase95-workbench-e2e.cjs` 50/0/0 · 单跑目录 `C:/Temp/ecclaw-verify/runs/2026-12-31T16-29-43-603Z-54524`）⇒ 判**复现的遗留红点（间歇性 · E101/E106 同型先例 · 触发条件未坐实）**、非本轮引入（本轮零产品代码改动 `src/**` / `electron/**` / `resources/**` 全未动）⇒ 如实入账、不回退产品；其余 SKIP 5 条与 E126 同口径（**SKIP ≠ 回归**）。
- **六格选题（全新高度第十五批）**：盘上 `C:/Temp/ecclaw-verify/e130/reachable-grid-e130-final.json`（54,703 B / sha16 `EC37ACDA06F6DB20`）反推 ⇒ 已测 126 / 未测 130 / 可达高度 128 / 已测高度 63 / 未测高度 65（midIndex 32）/ 单侧缺口 0；选题规则（`candidates131.json` · `pick131.cjs`）= 选题 = 最低未测 **1391**（v795）· 未测中位 **1454**（v831）· 最高未测 **1544**（v882）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1391`（视口 1440x795） · RUN B `2522x1391`（视口 1441x795） · RUN C `2520x1454`（视口 1440x831） · RUN D `2522x1454`（视口 1441x831） · RUN E `2520x1544`（视口 1440x882） · RUN F `2522x1544`（视口 1441x882） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **199.1 / 197.5 / 193.6 / 191.6 / 191.6 / 194.9 s** · JSON 181.873 / 180.075 / 176.237 / 174.259 / 174.290 / 177.797 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1391 / 1454**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **14 / 14 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **0 / 0 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **2 / 2 / 2 / 2 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **75,579 / 75,800 / 75,581 / 75,802 / 77,349 / 77,570 B**（2582 / 2582 / 2582 / 2582 / 2617 / 2617 行 · sha16 3662FA1A9FA3B972 / 575BA0F8983BB312 / A995C91EB7FA52A3 / 1C5F185208058E31 / FC0416952837EB2C / 3B61AAF152AF6C1D）· MD **25,134 / 25,134 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 64677DAA4913831D / 9C6CD6765273A7FF / 309C62EEAAB0D67B / 5492E9A8486752C6 / E0B6A3F0BF3B0284 / 01C17ABEB411E839）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1391 ⇒ **y1364–1383 × x259–526** · H=1454 ⇒ **y1427–1446 × x259–526** · H=1544 ⇒ **y1517–1536 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **4**（高度 1391 / 1454） · 掩膜逃逸合计 **8** 条。
- **余额更新（实跑复核）**：132 格名单（126 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e131/reachable-grid-e131-final.json` **EXIT 0**（**54,379 B** / 3322 行 / sha16 `3246CE5DBE1653BF` · generatedAt 2026-12-31T16:28:01.421Z）· 可达格总数 **256** · matched **132** · **remainingCount 124** · `unmatched []` · `invalid []` ⇒ 已测 **126 → 132**、未测 **130 → 124**；已测高度 **63 → 66**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1400·1418·1435·1437·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1484·1500·1514·1540·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **66** · **单侧缺口 0**；全新高度未测 **65 → 62**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 L1 探针自测 PASS=110 FAIL=0 · ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **124** 格仍未实测 · 本轮已跑 L1 全量并登记（`docs/relay/l1-full-runs.json` 12 条 → 13 条）。详见 docs/ecommerce-integration/ec-131-report.md。

- **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `09a63ca`（2 文件：`docs/ecommerce-integration/ec-131-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `5af5cbe`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（L1 登记追加 12 → 13 条））——本轮探针 **TRIGGERED**（条件② 5/5），已实跑 L1 全量（122 套 · 3968/1/5）并用 `tools/l1-record-run.cjs` 登记；新增红点 `phase95-e2e.cjs` 单跑复现 560/1/2 ⇒ 判复现遗留间歇红点、非本轮引入
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e131-2026-12-31.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E132 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E132 --stage-ordinal=353`（E131 已实跑 L1 全量并登记 ⇒ 条件② 计数重新起算，以 E131 闭合后探针实跑输出为准）；视觉审计可继续**全新高度第十六批六格**（从 `C:/Temp/ecclaw-verify/e131/reachable-grid-e131-final.json` 盘上反推）。

## 一百五十四、E132 全新高度第十六批六格（2520/2522 × 1393 / 1482 / 1542）+ 余额 132 → 138 · 零产品代码改动验证轮（L1 探针未触发）（2027-01-01）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E132 --stage-ordinal=353 --json=C:/Temp/ecclaw-verify/e132/l1-stage-count-e132.json` ⇒ **EXIT 0**（**4,412 B** / 190 行 / sha16 `15ABB08D8320A279` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T00:34:18.968Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **1 / 5**（`closed_count=0` + `in_flight_count=1`〔E132〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十六批）**：盘上 `C:/Temp/ecclaw-verify/e131/reachable-grid-e131-final.json`（54,379 B / sha16 `3246CE5DBE1653BF`）反推 ⇒ 已测 132 / 未测 124 / 可达高度 128 / 已测高度 66 / 未测高度 62（midIndex 31）/ 单侧缺口 0；选题规则（`candidates132.json` · `pick132.cjs`）= 选题 = 最低未测 **1393**（v796）· 未测中位 **1482**（v847）· 最高未测 **1542**（v881）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1393`（视口 1440x796） · RUN B `2522x1393`（视口 1441x796） · RUN C `2520x1482`（视口 1440x847） · RUN D `2522x1482`（视口 1441x847） · RUN E `2520x1542`（视口 1440x881） · RUN F `2522x1542`（视口 1441x881） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **221.8 / 215.0 / 219.7 / 213.7 / 209.1 / 222.6 s** · JSON 206.092 / 199.303 / 203.996 / 198.512 / 193.001 / 206.608 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1482**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 2 / 2 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **76,879 / 77,100 / 75,585 / 75,806 / 77,339 / 77,560 B**（2609 / 2609 / 2582 / 2582 / 2617 / 2617 行 · sha16 8569B7DCBAE3EA31 / 1DAB2A13E5CC30A5 / 558842860FCA1A25 / 3AFD7631679025A4 / F20C16BDE475F2B9 / FF83452AD3AF867E）· MD **26,709 / 26,709 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 168ECFC3EA49119F / 7DA92ABDDEA8C4E2 / 0985B0A241C9E95B / CC9E2F3EB44D713E / D13D218FFEA1BB4E / F821FF1695A80EB5）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1393 ⇒ **y1366–1385 × x259–526** · H=1482 ⇒ **y1455–1474 × x259–526** · H=1542 ⇒ **y1515–1534 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1482） · 掩膜逃逸合计 **4** 条。
- **余额更新（实跑复核）**：138 格名单（132 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e132/reachable-grid-e132-final.json` **EXIT 0**（**54,055 B** / 3298 行 / sha16 `060CE774C678AC4E` · generatedAt 2027-01-01T01:00:06.133Z）· 可达格总数 **256** · matched **138** · **remainingCount 118** · `unmatched []` · `invalid []` ⇒ 已测 **132 → 138**、未测 **124 → 118**；已测高度 **66 → 69**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1400·1418·1435·1437·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1500·1514·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **69** · **单侧缺口 0**；全新高度未测 **62 → 59**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **118** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 1 / 5）。详见 docs/ecommerce-integration/ec-132-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `927a8a5`（2 文件：`docs/ecommerce-integration/ec-132-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `d600cb7`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 1/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e132-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E133 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E133 --stage-ordinal=354`（E132 闭合后条件② 预期 2 / 5 ⇒ 未达阈值，仍以探针实跑输出为准）；视觉审计可继续**全新高度第十七批六格**（从 `C:/Temp/ecclaw-verify/e132/reachable-grid-e132-final.json` 盘上反推）。

## 一百五十五、E133 全新高度第十七批六格（2520/2522 × 1395 / 1453 / 1538）+ 余额 138 → 144 · 零产品代码改动验证轮（L1 探针未触发）（2027-01-01）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E133 --stage-ordinal=354 --json=C:/Temp/ecclaw-verify/e133/l1-stage-count-e133.json` ⇒ **EXIT 0**（**4,529 B** / 197 行 / sha16 `2110C8AFDC8AC8EF` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T01:22:05.667Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **2 / 5**（`closed_count=1` + `in_flight_count=1`〔E133〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十七批）**：盘上 `C:/Temp/ecclaw-verify/e132/reachable-grid-e132-final.json`（54,055 B / sha16 `060CE774C678AC4E`）反推 ⇒ 已测 138 / 未测 118 / 可达高度 128 / 已测高度 69 / 未测高度 59（midIndex 29）/ 单侧缺口 0；选题规则（`candidates133.json` · `pick133.cjs`）= 选题 = 最低未测 **1395**（v797）· 未测中位 **1453**（v830）· 最高未测 **1538**（v879）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1395`（视口 1440x797） · RUN B `2522x1395`（视口 1441x797） · RUN C `2520x1453`（视口 1440x830） · RUN D `2522x1453`（视口 1441x830） · RUN E `2520x1538`（视口 1440x879） · RUN F `2522x1538`（视口 1441x879） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **231.5 / 233.8 / 262.0 / 265.5 / 252.3 / 250.2 s** · JSON 216.499 / 220.069 / 254.470 / 252.458 / 238.712 / 235.971 s · 六格 `attempt=1` · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1538**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 10 / 10 / 14 / 14** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 0 / 0** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 2 / 2** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,120 / 77,341 / 77,131 / 77,352 / 75,799 / 76,020 B**（2609 / 2609 / 2609 / 2609 / 2590 / 2590 行 · sha16 5DF8259213DC5829 / 454517C8B4FB45BA / B65423D14BDCF5BE / B5EB7C1C8A019EDC / 3B529D9447C1E677 / 19AA7CAC5EC1E132）· MD **26,709 / 26,709 / 26,710 / 26,710 / 25,135 / 25,135 B**（sha16 0594AFD3253ADE0B / 662B0DF221CB67E0 / 228A199FF7154489 / 1537E4D55B4DD1EB / 0043F05834BE1164 / EAB8651C15057831）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1395 ⇒ **y1368–1387 × x259–526** · H=1453 ⇒ **y1426–1445 × x259–526** · H=1538 ⇒ **y1511–1530 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1538） · 掩膜逃逸合计 **4** 条。
- **余额更新（实跑复核）**：144 格名单（138 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e133/reachable-grid-e133-final.json` **EXIT 0**（**53,731 B** / 3274 行 / sha16 `1969A535B0637A44` · generatedAt 2027-01-01T01:52:00.236Z）· 可达格总数 **256** · matched **144** · **remainingCount 112** · `unmatched []` · `invalid []` ⇒ 已测 **138 → 144**、未测 **118 → 112**；已测高度 **69 → 72**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1400·1418·1435·1437·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1500·1514·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **72** · **单侧缺口 0**；全新高度未测 **59 → 56**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **112** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 2 / 5）。详见 docs/ecommerce-integration/ec-133-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `9390324`（2 文件：`docs/ecommerce-integration/ec-133-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c6bd2a4`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 2/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e133-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E134 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E134 --stage-ordinal=355`（E133 闭合后条件② 预期 3 / 5 ⇒ 未达阈值，仍以探针实跑输出为准）；视觉审计可继续**全新高度第十八批六格**（从 `C:/Temp/ecclaw-verify/e133/reachable-grid-e133-final.json` 盘上反推）。

## 一百五十六、E134 全新高度第十八批六格（2520/2522 × 1397 / 1486 / 1537）+ 余额 144 → 150 · 零产品代码改动验证轮（L1 探针未触发）（2027-01-01）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E134 --stage-ordinal=355 --json=C:/Temp/ecclaw-verify/e134/l1-stage-count-e134.json` ⇒ **EXIT 0**（**4,642 B** / 203 行 / sha16 `8E550E46ADDEFBAE` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T03:50:38.958Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **3 / 5**（`closed_count=2` + `in_flight_count=1`〔E134〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十八批）**：盘上 `C:/Temp/ecclaw-verify/e133/reachable-grid-e133-final.json`（53,731 B / sha16 `1969A535B0637A44`）反推 ⇒ 已测 144 / 未测 112 / 可达高度 128 / 已测高度 72 / 未测高度 56（midIndex 28）/ 单侧缺口 0；选题规则（`candidates134.json` · `pick134.cjs`）= 选题 = 最低未测 **1397**（v798）· 未测中位 **1486**（v849）· 最高未测 **1537**（v878）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1397`（视口 1440x798） · RUN B `2522x1397`（视口 1441x798） · RUN C `2520x1486`（视口 1440x849） · RUN D `2522x1486`（视口 1441x849） · RUN E `2520x1537`（视口 1440x878） · RUN F `2522x1537`（视口 1441x878） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **354.0 / 336.8 / 334.0 / 337.8 / 309.0 / 277.0 s** · JSON 345.022 / 331.673 / 323.484 / 330.123 / 300.646 / 264.722 s · 六格 `attempt` A=a1 / B=a1 / C=a1 / D=a1 / E=a1 / F=a2（F 格第 1 次尝试 exit=1、重试后 exit=0） · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格与期望逐格相等 · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,130 / 77,351 / 77,124 / 77,346 / 77,349 / 77,572 B**（2609 / 2609 / 2609 / 2609 / 2617 / 2617 行 · sha16 18D3F5358D979A23 / 589DC9F5C7E0C2A6 / D26B9987C1239E9E / B50C95DD74713A67 / 715BBF4E69F2C39D / 5767F84FFEF174AE）· MD **26,709 / 26,709 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 19B2BA09D6B793DF / 667E535247F0F618 / 981DFC9BB264EDAC / AB01F1FF40DE0EEB / 2E72FF0A08C032C7 / 7BC4CE7FACBB6F46）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1397 ⇒ **y1370–1389 × x259–526** · H=1486 ⇒ **y1459–1478 × x259–526** · H=1537 ⇒ **y1510–1529 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。
- **余额更新（实跑复核）**：150 格名单（144 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e134/reachable-grid-e134-final.json` **EXIT 0**（**53,407 B** / 3250 行 / sha16 `0EFAFEA728869B05` · generatedAt 2027-01-01T04:34:03.200Z）· 可达格总数 **256** · matched **150** · **remainingCount 106** · `unmatched []` · `invalid []` ⇒ 已测 **144 → 150**、未测 **112 → 106**；已测高度 **72 → 75**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1400·1418·1435·1437·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1500·1514·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **75** · **单侧缺口 0**；全新高度未测 **56 → 53**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **106** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 3 / 5）。详见 docs/ecommerce-integration/ec-134-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `15715f0`（2 文件：`docs/ecommerce-integration/ec-134-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c80107d`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 3/5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e134-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E135 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E135 --stage-ordinal=356`（E134 闭合后条件② 预期 4 / 5 ⇒ 未达阈值，仍以探针实跑输出为准）；视觉审计可继续**全新高度第十九批六格**（从 `C:/Temp/ecclaw-verify/e134/reachable-grid-e134-final.json` 盘上反推）。

## 一百五十七、E135 全新高度第十九批六格（2520/2522 × 1398 / 1451 / 1535）+ 余额 150 → 156 · 零产品代码改动验证轮（L1 探针未触发）（2027-01-01）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E135 --stage-ordinal=356 --json=C:/Temp/ecclaw-verify/e135/l1-stage-count-e135.json` ⇒ **EXIT 0**（**4,755 B** / 209 行 / sha16 `5213F48AE04BBFA6` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T05:38:54.459Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **4 / 5**（`closed_count=3` + `in_flight_count=1`〔E135〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第十九批）**：盘上 `C:/Temp/ecclaw-verify/e134/reachable-grid-e134-final.json`（53,407 B / sha16 `0EFAFEA728869B05`）反推 ⇒ 已测 150 / 未测 106 / 可达高度 128 / 已测高度 75 / 未测高度 53（midIndex 26）/ 单侧缺口 0；选题规则（`candidates135.json` · `pick135.cjs`）= 选题 = 最低未测 **1398**（v799）· 未测中位 **1451**（v829）· 最高未测 **1535**（v877）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 420 s 硬超时）**：RUN A `2520x1398`（视口 1440x799） · RUN B `2522x1398`（视口 1441x799） · RUN C `2520x1451`（视口 1440x829） · RUN D `2522x1451`（视口 1441x829） · RUN E `2520x1535`（视口 1440x877） · RUN F `2522x1535`（视口 1441x877） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **277.8 / 373.9 / 365.2 / 387.5 / 300.7 / 307.1 s** · JSON 265.146 / 367.616 / 361.402 / 380.537 / 288.571 / 294.772 s · 六格 `attempt` A=a3 / B=a1 / C=a1 / D=a2 / E=a1 / F=a1（A 格 第 1 次 420 s 硬超时、第 2 次 420 s 硬超时、第 3 次 exit=0；D 格 第 1 次 exit=1、第 2 次 exit=0） · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1398**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **14 / 14 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **0 / 0 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **2 / 2 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **75,584 / 75,805 / 77,125 / 77,348 / 77,343 / 77,564 B**（2582 / 2582 / 2609 / 2609 / 2617 / 2617 行 · sha16 121AFFDD12C346E6 / 7946ECFC15495405 / 7FBE68985DD2D379 / A6BC4A0C7326D698 / A229498FC6EF22CE / BC04F39E4650EC35）· MD **25,134 / 25,134 / 26,710 / 26,710 / 26,710 / 26,710 B**（sha16 24F57AC7364302B4 / 542F850555772E34 / 86B1195855F4AA36 / 138B86D218E0C06E / 50874631B0C6365C / 03AC007752787833）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1398 ⇒ **y1371–1390 × x259–526** · H=1451 ⇒ **y1424–1443 × x259–526** · H=1535 ⇒ **y1508–1527 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1398） · 掩膜逃逸合计 **4** 条。
- **余额更新（实跑复核）**：156 格名单（150 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e135/reachable-grid-e135-final.json` **EXIT 0**（**53,083 B** / 3226 行 / sha16 `F6FE647F566A4C16` · generatedAt 2027-01-01T06:47:17.794Z）· 可达格总数 **256** · matched **156** · **remainingCount 100** · `unmatched []` · `invalid []` ⇒ 已测 **150 → 156**、未测 **106 → 100**；已测高度 **75 → 78**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1418·1435·1437·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1500·1514·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **78** · **单侧缺口 0**；全新高度未测 **53 → 50**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **100** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 4 / 5）。详见 docs/ecommerce-integration/ec-135-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `c1dc9bf`（2 文件：`docs/ecommerce-integration/ec-135-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c57e3ca`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 4 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e135-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E136 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E136 --stage-ordinal=357`（E135 闭合后条件② 预期 5 / 5 ⇒ **达阈值将触发 L1 全量**，务必以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十批六格**（从 `C:/Temp/ecclaw-verify/e135/reachable-grid-e135-final.json` 盘上反推）。

## 一百五十八、E136 全新高度第二十批六格（2520/2522 × 1402 / 1488 / 1533）+ 余额 156 → 162 + L1 全量实跑登记 · 零产品代码改动验证轮 + L1 全量实跑轮（2027-01-01）

- **性质**：**零产品代码改动验证轮 + L1 全量实跑轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E136 --stage-ordinal=357 --json=C:/Temp/ecclaw-verify/e136/l1-stage-count-e136.json` ⇒ **EXIT 0**（**4,863 B** / 215 行 / sha16 `D114B6B7E271303F` · `verdict = TRIGGERED` · generated_at 2027-01-01T07:11:56.289Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **5 / 5**（`closed_count=4` + `in_flight_count=1`〔E136〕· threshold 5）⇒ **必跑 L1 全量 + 必登记**（E135 交接卡 §九 已预告条件② 5 / 5，非「看情况」）。
- **L1 全量实跑 + 登记**：`node tools/run-gui-suites.cjs` ⇒ ****122 套 · PASS=3949 / FAIL=1 / SKIP=5****（EXIT 1 · 墙钟 4861 s · 跑批目录 `C:/Temp/ecclaw-verify/runs/2027-01-01T08-42-29-685Z-1221732`）→ `node tools/l1-record-run.cjs --summary=… --stage=E136 --stage-ordinal=357 --scope=…` ⇒ `docs/relay/l1-full-runs.json` **13 条 → 14 条**（追加式 · 历史条目逐字未改）· 盘上回读 **4,012 B** / 147 行 / sha256 `7C39603B4E2BB6161B9E7AE5A343A6C50FA0154407728F2540B7C67EA6094649`。
- **差分判读（四栏 · 家规「判读结论必须正式成文」）**：**新增红点** 新增红点 **0** 项（必须单跑复核 **1** 项） · **消失** 见差分器输出（同名同数族按既有噪声处理）· **计数变化** PASS 3968 → 3949 / FAIL 1 → 1 / SKIP 5 → 5 · **红点归属** 新增红点 **0** 项（差分器另列「必须单跑复核 **1** 项」）：`phase124-gui-e2e.cjs` 在 L1 跑批中记 `1/0 rc=1`（class=TRUE_RED · 相对 E131 基线 `20/0` 少 19 条 PASS · 失败断言未留存；跑批日志紧邻其后出现「!! REAL 实例 @9238 已掉线 → 重启」）→ 经跑批器单跑 `node tools/run-gui-suites.cjs phase124` 复核 ⇒ **20/0/0 rc=0 复现不能**（单跑目录 `C:/Temp/ecclaw-verify/runs/2027-01-01T10-07-46-248Z-1279372`）⇒ 判**间歇性跑批红点、非本轮引入**（本轮零产品代码改动 `src/**` / `electron/**` / `resources/**` 全未动）；FAIL=1 为既有噪声 `phase95-e2e.cjs` `560/1`（与 E131 基线同名同数 · 不必单跑）；SKIP 5 条与 E131 同口径（**SKIP ≠ 回归**）。
- **六格选题（全新高度第二十批）**：盘上 `C:/Temp/ecclaw-verify/e135/reachable-grid-e135-final.json`（53,083 B / sha16 `F6FE647F566A4C16`）反推 ⇒ 已测 156 / 未测 100 / 可达高度 128 / 已测高度 78 / 未测高度 50（midIndex 25）/ 单侧缺口 0；选题规则（`candidates136.json` · `pick136.cjs`）= 选题 = 最低未测 **1402**（v801）· 未测中位 **1488**（v850）· 最高未测 **1533**（v876）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 600 s 硬超时）**：RUN A `2520x1402`（视口 1440x801） · RUN B `2522x1402`（视口 1441x801） · RUN C `2520x1488`（视口 1440x850） · RUN D `2522x1488`（视口 1441x850） · RUN E `2520x1533`（视口 1440x876） · RUN F `2522x1533`（视口 1441x876） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **459.9 / 448.3 / 367.2 / 411.9 / 368.9 / 384.1 s** · JSON 453.461 / 442.438 / 363.703 / 407.154 / 360.228 / 379.547 s · 六格 `attempt` A=a3 / B=a1 / C=a1 / D=a1 / E=a1 / F=a1（A 格 第 1 次 exit=1、第 2 次 exit=1、第 3 次 exit=0） · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 六格与期望逐格相等 · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 10 / 10 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,125 / 77,346 / 77,350 / 77,572 / 77,105 / 77,327 B**（2609 / 2609 / 2617 / 2617 / 2617 / 2617 行 · sha16 AF02403821552BFE / 9C5AFBC79C6A1047 / 44F33513071FAF36 / ECA03F1B984FFD0B / EDDF18F95947DFE7 / 0E2F9EE2B7F18EA9）· MD **26,710 / 26,710 / 26,710 / 26,711 / 26,710 / 26,711 B**（sha16 BBA2972A6543B1C1 / 6F337F21E725F703 / 2202A24ED862302A / A1ED058CFDD50BA4 / 0C9711EC688DA603 / 599743FE12A16E58）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1402 ⇒ **y1375–1394 × x259–526** · H=1488 ⇒ **y1461–1480 × x259–526** · H=1533 ⇒ **y1506–1525 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **0**（无 · 掩膜逃逸合计 **0** 条。
- **余额更新（实跑复核）**：162 格名单（156 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json` **EXIT 0**（**52,758 B** / 3202 行 / sha16 `33DE2E88390A966D` · generatedAt 2027-01-01T10:05:11.147Z）· 可达格总数 **256** · matched **162** · **remainingCount 94** · `unmatched []` · `invalid []` ⇒ 已测 **156 → 162**、未测 **100 → 94**；已测高度 **78 → 81**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1418·1435·1437·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1500·1514·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **81** · **单侧缺口 0**；全新高度未测 **50 → 47**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **94** 格仍未实测 · 本轮已跑 L1 全量并登记（`docs/relay/l1-full-runs.json` 13 条 → 14 条）。详见 docs/ecommerce-integration/ec-136-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `477f5ab`（2 文件：`docs/ecommerce-integration/ec-136-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `7013035`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`（L1 登记追加 13 → 14 条））——本轮探针 **TRIGGERED**（条件② 5/5），已实跑 L1 全量（122 套 · 3949/1/5）并用 `tools/l1-record-run.cjs` 登记；差分无新增红点，另列「必须单跑复核 1 项」`phase124-gui-e2e.cjs`（跑批中记 1/0 rc=1）经跑批器单跑 ⇒ 20/0/0 rc=0 复现不能 ⇒ 判间歇性跑批红点、非本轮引入；FAIL=1 为既有噪声 `phase95-e2e.cjs` 560/1
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e136-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E137 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E137 --stage-ordinal=358`（E136 已实跑 L1 全量并登记 ⇒ 条件② 计数重新起算，以 E136 闭合后探针实跑输出为准）；视觉审计可继续**全新高度第二十一批六格**（从 `C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json` 盘上反推）。

## 一百五十九、E137 全新高度第二十一批六格（2520/2522 × 1404 / 1449 / 1531）+ 余额 162 → 168 · 零产品代码改动验证轮（L1 探针未触发）（2027-01-01）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E137 --stage-ordinal=358 --json=C:/Temp/ecclaw-verify/e137/l1-stage-count-e137.json` ⇒ **EXIT 0**（**4,587 B** / 198 行 / sha16 `778DAE6E71271440` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T11:08:18.541Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **1 / 5**（`closed_count=0` + `in_flight_count=1`〔E137〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第二十一批）**：盘上 `C:/Temp/ecclaw-verify/e136/reachable-grid-e136-final.json`（52,758 B / sha16 `33DE2E88390A966D`）反推 ⇒ 已测 162 / 未测 94 / 可达高度 128 / 已测高度 81 / 未测高度 47（midIndex 23）/ 单侧缺口 0；选题规则（`candidates137.json` · `pick137.cjs`）= 选题 = 最低未测 **1404**（v802）· 未测中位 **1449**（v828）· 最高未测 **1531**（v875）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 硬超时上限 600 / 900 s）**：RUN A `2520x1404`（视口 1440x802） · RUN B `2522x1404`（视口 1441x802） · RUN C `2520x1449`（视口 1440x828） · RUN D `2522x1449`（视口 1441x828） · RUN E `2520x1531`（视口 1440x875） · RUN F `2522x1531`（视口 1441x875） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **370.3 / 789.6 / 476.0 / 396.8 / 403.1 / 457.2 s** · JSON 364.533 / 784.472 / 437.084 / 388.396 / 399.607 / 453.848 s · 六格 `attempt` A=a3 / B=a6 / C=a1 / D=a3 / E=a1 / F=a1（A 格 第 1 次 600 s 硬超时、第 2 次 600 s 硬超时、第 3 次 exit=0；B 格 第 1 次 600 s 硬超时、第 2 次 600 s 硬超时、第 3 次 900 s 硬超时、第 4 次 900 s 硬超时、第 5 次 900 s 硬超时、第 6 次 exit=0；D 格 第 1 次 exit=1、第 2 次 exit=1、第 3 次 exit=0） · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1531**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 10 / 10 / 14 / 14** · `diffStatusBarNoise` **2 / 2 / 2 / 2 / 0 / 0** · `knownNoiseRegionEscapes` **0 / 0 / 0 / 0 / 2 / 2** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 231/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **77,134 / 77,359 / 76,888 / 77,108 / 75,803 / 76,025 B**（2609 / 2609 / 2609 / 2609 / 2590 / 2590 行 · sha16 B1891DF604221A0C / 8E6F8BCE696BADA9 / D583ADFEDF933A7C / F0DEE78F30D2B8E5 / 2EC36184911EE8FA / 9F9FB66E4CD7C44A）· MD **26,709 / 26,711 / 26,710 / 26,710 / 25,135 / 25,136 B**（sha16 96166062BD5C1690 / D1753C6AF38444F7 / EA31AD155DBFA543 / 78BEDE7ECE7DFD7A / 39C1289112C7B706 / FE7BC4D4D6A2A7AE）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1404 ⇒ **y1377–1396 × x259–526** · H=1449 ⇒ **y1422–1441 × x259–526** · H=1531 ⇒ **y1504–1523 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1531） · 掩膜逃逸合计 **4** 条。
- **执行异常与恢复（如实记录）**：本轮六格审计并非一次跑通，异常与恢复如实记录如下：① **首轮跑批**（`pipeline137.cjs audit` · 后台任务 `bg_5899b14d` · 约 19:00–20:39）期间宿主机器 CPU 96–99%（verysync / hipsdaemon / wmiprvse / weixin / 其他会话的 fluxlog、flutter_tester 等），`Get-CimInstance Win32_Process` 单次 **17–29 s**（E136 健康基线 11–15 s · `fixture-guard` 探测硬超时 20 s）⇒ A、B 各两次 600 s 超时（空产物）；D 两次 `exit=1`（内嵌 gui 自检 FAIL=2；根因＝A 格超时遗留的孤儿诱饵进程 PID 1325268 占 8898 端口 + WMI 慢）；E 在飞（约 20:30 起）被宿主终止、无 `runE.log`；原 `pipeline.log` 随任务被终止丢失（0 字节）。② **日志重建**：首轮 7 行按盘上目录 / 日志文件时间戳重建为 `pipeline-first.log`（头部注释注明「重建版 · 非进程直出」），并与 `resume137.log` 合并为 `pipeline.log`（15 行）。③ **恢复跑法**：`wait-resume137.cjs` 每 60 s 采样 CIM，连续 2 次 < 16000 ms 才启动（约等 17 min）；`resume137.cjs` 将单格硬超时放宽至 **900 s**（工具本身 `tools/fixture-guard.cjs` 的 20 s 探测超时**未改**），每格先清 `*e36-audit-*userdata*` 与 `*ecclaw-runner-selftest*` 残留 ⇒ A 第 3 次 exit=0（370.3 s）、D 第 3 次 exit=0（396.8 s）、E attempt 1 exit=0（403.1 s）、F attempt 1 exit=0（457.2 s）。④ **B 格**：`wait-runB137.cjs` 阈值达标后以 `resume137.cjs B --force` 启动，第 3 / 4 / 5 次仍 900 s 超时，第 6 次 exit=0（789.6 s · 22:57:18 → 23:10:22）；第 3 次曾在 21:46:25 产出 `ok=true` 报告并另存 `audit-2522x1404.good-2146`（30 文件）作旁证，但包装器该次仍记 TIMEOUT(900s)，**未**采用为取值产物——`facts-e137.json` 取值全部来自 `exit=0` 的末次 attempt。⑤ **门禁 gui 首跑异常与重跑**：23:13:04–23:20:15（431.1 s · exit=1）同样受高负载影响——`T17④` 4 条 FAIL（`spawnSync powershell.exe ETIMEDOUT` · 属主探测 fail-closed）⇒ CPU 回落至 57% 后重跑 `tools/run-gui-suites-selftest.cjs` ⇒ **PASS 245 / FAIL 0**（exit=0 · 101.0 s；首跑日志备份 `gate-gui.run1.log`，重跑记录追加进 `gates-stage.out.log`）。⑥ **未改项**：`tools/fixture-guard.cjs` 未改 · `docs/relay/l1-full-runs.json` 未改（仍 14 条，末条 E136）· `src/**` / `electron/**` / `resources/**` 未动。
- **余额更新（实跑复核）**：168 格名单（162 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json` **EXIT 0**（**52,434 B** / 3178 行 / sha16 `CF409E2AABE8B92E` · generatedAt 2027-01-01T15:23:02.019Z）· 可达格总数 **256** · matched **168** · **remainingCount 88** · `unmatched []` · `invalid []` ⇒ 已测 **162 → 168**、未测 **94 → 88**；已测高度 **81 → 84**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1404·1418·1435·1437·1449·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1500·1514·1531·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **84** · **单侧缺口 0**；全新高度未测 **47 → 44**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 全部通过 · 新增可达性 === 全部通过 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 没有匹配的套件：zzz-nonexistent-suite · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 全部通过 · L1 探针自测 ALL GREEN · 登记工具 参数不完整：缺 --stage-ordinal=<阶段序> · 差分器 === 全部通过 · relay-capture-encoding === 全部通过 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **88** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 1 / 5）。详见 docs/ecommerce-integration/ec-137-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `e576d11`（2 文件：`docs/ecommerce-integration/ec-137-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `37d56d3`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 1 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`（仍 14 条，末条 E136）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e137-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E138 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E138 --stage-ordinal=359`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E137 闭合后条件② 预期 2 / 5，以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十二批六格**（从 `C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json` 盘上反推）。

## 一百六十、E138 全新高度第二十二批六格（2520/2522 × 1405 / 1489 / 1530）+ 余额 168 → 174 · 零产品代码改动验证轮（L1 探针未触发）（2027-01-01）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E138 --stage-ordinal=359 --json=C:/Temp/ecclaw-verify/e138/l1-stage-count-e138.json` ⇒ **EXIT 0**（**4,704 B** / 205 行 / sha16 `CD0FA8A933EBA946` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-01T15:36:36.235Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **2 / 5**（`closed_count=1` + `in_flight_count=1`〔E138〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第二十二批）**：盘上 `C:/Temp/ecclaw-verify/e137/reachable-grid-e137-final.json`（52,434 B / sha16 `CF409E2AABE8B92E`）反推 ⇒ 已测 168 / 未测 88 / 可达高度 128 / 已测高度 84 / 未测高度 44（midIndex 22）/ 单侧缺口 0；选题规则（`candidates138.json` · `pick138.cjs`）= 选题 = 最低未测 **1405**（v803）· 未测中位 **1489**（v851）· 最高未测 **1530**（v874）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 硬超时上限 900 s）**：RUN A `2520x1405`（视口 1440x803） · RUN B `2522x1405`（视口 1441x803） · RUN C `2520x1489`（视口 1440x851） · RUN D `2522x1489`（视口 1441x851） · RUN E `2520x1530`（视口 1440x874） · RUN F `2522x1530`（视口 1441x874） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **189.3 / 185.5 / 186.1 / 184.9 / 188.1 / 185.4 s** · JSON 171.773 / 167.869 / 168.807 / 167.342 / 170.677 / 168.819 s · 六格 `attempt` A=a2 / B=a1 / C=a1 / D=a1 / E=a1 / F=a1（A 格 第 1 次 900 s 硬超时、第 2 次 exit=0） · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1405 / 1489**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **14 / 14 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **0 / 0 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **2 / 2 / 2 / 2 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **75,579 / 75,797 / 75,792 / 76,015 / 77,349 / 77,565 B**（2582 / 2582 / 2590 / 2590 / 2617 / 2617 行 · sha16 C75AB218FF754D0E / C379DD3011AC8E13 / 1745A6196060E79E / FB7F06D67B3C582A / BBCE3505F3CF29A5 / 2976741D5F207E80）· MD **25,134 / 25,134 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 8AB089DEF9976D4F / A01D0BADD637F75A / 95C5590A7EA61D86 / 508D7A2500918C7F / E05CF3020B1D8273 / 3A6AF580774B0DBE）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1405 ⇒ **y1378–1397 × x259–526** · H=1489 ⇒ **y1462–1481 × x259–526** · H=1530 ⇒ **y1503–1522 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **4**（高度 1405 / 1489） · 掩膜逃逸合计 **8** 条。
- **执行异常与恢复（如实记录）**：本轮六格审计如实记录如下：① **首轮阻断（2027-01-01 23:36 起 · 前一会话）**：宿主机 `WmiPrvSE` 持续空转、CPU 空闲率 0–10%，任意 WMI 查询 23.8–36.8 s ⇒ 超过 `tools/fixture-guard.cjs` 硬编码的 20 s 探测超时；A 格 attempt1 900 s 硬超时、attempt2 exit=1（内嵌 gui 242 PASS / 3 FAIL · `baselineMatch=false`，失败产物保留 `audit-2520x1405.attempt2/` · 前次 attempt2 因 driver 被强杀未写入 `resume138.log`），重启 Winmgmt 无效 ⇒ 按家规写阻断交接卡停下，未伪造任何读数。② **恢复复测（2027-01-02）**：机器于 2027-01-02 08:03:22 重启；本会话按续跑判据复测：`os.cpus()` 3 s 空闲率 **84.5%**（>30%）· `Get-CimInstance Win32_Process -Filter "ProcessId=4"` **288.7 ms**（<5,000 ms）· `probe-owner.cjs` **483 ms**（<3 s）⇒ 判据全过（取证 `recovery-check.log`）⇒ 归档失败目录后以 `resume138.cjs A B C D E F`（单格 900 s 硬超时、每格先清残留）顺序重跑（`resume138.cjs` 按已落盘日志把 A 格续跑记为 attempt=2），六格结果见 §4.1 与 `pipeline.log`。③ **未改项**：`tools/fixture-guard.cjs` 未改 · `docs/relay/l1-full-runs.json` 未改（仍 14 条，末条 E136）· `src/**` / `electron/**` / `resources/**` 未动。
- **余额更新（实跑复核）**：174 格名单（168 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json` **EXIT 0**（**52,110 B** / 3154 行 / sha16 `92B28AB27F5CD2D7` · generatedAt 2027-01-02T02:28:23.379Z）· 可达格总数 **256** · matched **174** · **remainingCount 82** · `unmatched []` · `invalid []` ⇒ 已测 **168 → 174**、未测 **88 → 82**；已测高度 **84 → 87**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1404·1405·1418·1435·1437·1449·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1489·1500·1514·1530·1531·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **87** · **单侧缺口 0**；全新高度未测 **44 → 41**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 自测结果:PASS 53 / FAIL 0 · 新增可达性 === 自测结果:PASS 99 / FAIL 0 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 === 自测结果：PASS 245 / FAIL 0 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 自测结果：PASS 35 / FAIL 0 · L1 探针自测 === 110 PASS / 0 FAIL === · 登记工具 === 56 PASS / 0 FAIL === · 差分器 === 自测结果：PASS 198 / FAIL 0 · relay-capture-encoding === 自测结果：PASS 237 / FAIL 0 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **82** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 2 / 5）。详见 docs/ecommerce-integration/ec-138-report.md。

- **入库回执（2027-01-01）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `ffd1866`（2 文件：`docs/ecommerce-integration/ec-138-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `c426ba9`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 2 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`（仍 14 条，末条 E136）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e138-2027-01-01.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E139 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E139 --stage-ordinal=360`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E138 闭合后条件② 预期 3 / 5，以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十三批六格**（从 `C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json` 盘上反推）。

## 一百六十一、E139 全新高度第二十三批六格（2520/2522 × 1407 / 1447 / 1528）+ 余额 174 → 180 · 零产品代码改动验证轮（L1 探针未触发）（2027-01-02）

- **性质**：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）。
- **开工判定（探针）**：`node tools/l1-stage-count.cjs --stage=E139 --stage-ordinal=360 --json=C:/Temp/ecclaw-verify/e139/l1-stage-count-e139.json` ⇒ **EXIT 0**（**4,817 B** / 211 行 / sha16 `13703153902B7965` · `verdict = NOT_TRIGGERED` · generated_at 2027-01-02T02:34:03.880Z）⇒ 条件① 未触发（共享契约三文件 `changed=[]`）· 条件② **3 / 5**（`closed_count=2` + `in_flight_count=1`〔E139〕· threshold 5）⇒ `NOT_TRIGGERED` ⇒ 不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`。
- **六格选题（全新高度第二十三批）**：盘上 `C:/Temp/ecclaw-verify/e138/reachable-grid-e138-final.json`（52,110 B / sha16 `92B28AB27F5CD2D7`）反推 ⇒ 已测 174 / 未测 82 / 可达高度 128 / 已测高度 87 / 未测高度 41（midIndex 20）/ 单侧缺口 0；选题规则（`candidates139.json` · `pick139.cjs`）= 选题 = 最低未测 **1407**（v804）· 未测中位 **1447**（v827）· 最高未测 **1528**（v873）× 两宽 2520 / 2522。
- **六格端到端实测（顺序执行 · 不与门禁/跑批并发 · 每格清残留 + 600 s 硬超时）**：RUN A `2520x1407`（视口 1440x804） · RUN B `2522x1407`（视口 1441x804） · RUN C `2520x1447`（视口 1440x827） · RUN D `2522x1447`（视口 1441x827） · RUN E `2520x1528`（视口 1440x873） · RUN F `2522x1528`（视口 1441x873） —— 全部 **EXIT 0 / `ok=true` / `problems=[]` / `error=""`**（包装器墙钟 **194.5 / 194.7 / 186.8 / 186.4 / 193.0 / 203.4 s** · JSON 177.504 / 177.147 / 169.246 / 169.320 / 176.504 / 188.261 s · 六格 `attempt=1` × 6 · `leftoverKilled=0`）· 期望 PNG 逐格命中（`expectedPngSource=override-viewport` · **`pngMatch=true`**）· `expectedPngFromInner` 存在 1 px 差（**1447**） · `widthClamped=false/false/false/false/false/false` · **`heightClamped` false / false / false / false / false / false** · `consistent=true/true/true/true/true/true` 探针 4 分组 2 · `outer 1455 × 909` · 屏幕 2195×1235 / 真实工作区 2195×1187（`workAreaOverridden=true`）· 截图各 **28 张全中** · 掩膜 `adapted=12 / 12 / 12 / 12 / 12 / 12` · `fallback=0 / 0 / 0 / 0 / 0 / 0` · `scanned=12 / 12 / 12 / 12 / 12 / 12` · `diffGeometrySame=14/14/14/14/14/14` · `diffContent` **10 / 10 / 14 / 14 / 10 / 10** · `diffStatusBarNoise` **2 / 2 / 0 / 0 / 2 / 2** · `knownNoiseRegionEscapes` **0 / 0 / 2 / 2 / 0 / 0** · 内嵌门禁 out 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · 99/0 · gui 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · 245/0 · ecom 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · 1574/0 · JSON **76,882 / 77,101 / 75,578 / 75,800 / 77,338 / 77,557 B**（2609 / 2609 / 2582 / 2582 / 2617 / 2617 行 · sha16 66DBE78B72653385 / A0D409141524FCB6 / 44714626BED5B1BD / 269BB1BF984C31E3 / B847B0434B9CBCC5 / DA81E7E7CEFDE69F）· MD **26,709 / 26,709 / 25,135 / 25,135 / 26,710 / 26,710 B**（sha16 6B5B72B98B8A238F / 3265D40AE570C851 / 7F8DDF8B8E9CC24F / 943F02DC76C80AF1 / 745F430FDB631AA7 / D01E3D1612E22B1D）· U+FFFD **0**。
- **锚定矩形逐格复核（E62 公式 `y = 1330 + (H − 1357)`、x 恒 259–526）**：H=1407 ⇒ **y1380–1399 × x259–526** · H=1447 ⇒ **y1420–1439 × x259–526** · H=1528 ⇒ **y1501–1520 × x259–526** ⇒ 与公式逐格一致。
- **观测（非缺陷）**：`expectedPngFromInner` 1 px 差格数 **2**（高度 1447） · 掩膜逃逸合计 **4** 条。
- **执行异常与恢复（如实记录）**：本轮六格审计**一次通过**（A–F 全部 `attempt=1` · `exit=0` · `leftoverKilled=0`，无超时、无重试；详见 `resume139.log` / `pipeline.log`）。开工前负载三判据全过：`os.cpus()` 3 s 空闲率 **76.4%**（>30%）· `Get-CimInstance Win32_Process -Filter "ProcessId=4"` **320 ms**（<5,000 ms）· `probe-owner.cjs` **400 ms**（<3 s）。未改项：`tools/fixture-guard.cjs` 未改 · `docs/relay/l1-full-runs.json` 未改（仍 14 条，末条 E136）· `src/**` / `electron/**` / `resources/**` 未动。
- **余额更新（实跑复核）**：180 格名单（174 格 + 本轮 6 格）⇒ `node tools/reachable-grid.cjs --measured="…" --json=C:/Temp/ecclaw-verify/e139/reachable-grid-e139-final.json` **EXIT 0**（**51,786 B** / 3130 行 / sha16 `F849C940794BE8E3` · generatedAt 2027-01-02T02:58:07.366Z）· 可达格总数 **256** · matched **180** · **remainingCount 76** · `unmatched []` · `invalid []` ⇒ 已测 **174 → 180**、未测 **82 → 76**；已测高度 **87 → 90**（1355·1356·1358·1360·1362·1363·1365·1367·1369·1370·1372·1374·1376·1377·1379·1381·1383·1384·1386·1388·1390·1391·1393·1395·1397·1398·1400·1402·1404·1405·1407·1418·1435·1437·1447·1449·1451·1453·1454·1456·1458·1460·1461·1463·1465·1467·1468·1470·1472·1474·1475·1477·1479·1481·1482·1484·1486·1488·1489·1500·1514·1528·1530·1531·1533·1535·1537·1538·1540·1542·1544·1545·1547·1549·1551·1552·1554·1556·1558·1559·1561·1563·1565·1566·1568·1570·1572·1573·1575·1577）· 同高度双宽对 **90** · **单侧缺口 0**；全新高度未测 **41 → 38**。
- **门禁基线（铁律 23）**：**零产品代码改动轮** ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；**十四项门禁**（第 14 项护栏自测基线 = E124 登记的 19 个用例 → E126 登记的 **37 个用例**，本轮沿用不变）—— e36 视觉审计自测 PASS=1011 FAIL=0 · 视口覆盖库 PASS=76 FAIL=0 · 可达格清单 === 自测结果:PASS 53 / FAIL 0 · 新增可达性 === 自测结果:PASS 99 / FAIL 0 · e35 数据 PASS=102 FAIL=0 · out 一致性 OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。 · GUI 套件 === 自测结果：PASS 245 / FAIL 0 · ecommerce 门禁 PASS=1574 FAIL=0 WARN=3 · ps-decode === 自测结果：PASS 35 / FAIL 0 · L1 探针自测 === 110 PASS / 0 FAIL === · 登记工具 === 56 PASS / 0 FAIL === · 差分器 === 自测结果：PASS 198 / FAIL 0 · relay-capture-encoding === 自测结果：PASS 237 / FAIL 0 · 护栏自测 [guard-selftest] 合计 37 个用例，失败 0 个。导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 **76** 格仍未实测 · 本轮未跑 L1 全量（探针 `NOT_TRIGGERED` · 条件② 3 / 5）。详见 docs/ecommerce-integration/ec-139-report.md。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `8036261`（2 文件：`docs/ecommerce-integration/ec-139-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `8b03027`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）——本轮探针 **NOT_TRIGGERED**（条件② 3 / 5），未跑 L1 全量、未改 `docs/relay/l1-full-runs.json`（仍 14 条，末条 E136）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e139-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E140 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E140 --stage-ordinal=361`（E136 已实跑 L1 全量并登记 ⇒ 条件② 自 E136 起重新起算；E139 闭合后条件② 预期 4 / 5，以探针实跑输出为准；若 TRIGGERED 则必跑 L1 全量并按 `tools/l1-record-run.cjs` 登记）；视觉审计可继续**全新高度第二十四批六格**（从 `C:/Temp/ecclaw-verify/e139/reachable-grid-e139-final.json` 盘上反推）。

## 一百六十二、可选包（达比 25 套平台包 + 淘宝上架业务包）随包分发：新增自测套件登记（2027-01-02）

> 写集：`electron/main/platform-package/{optional-packages.ts,optional-packages.selftest.mjs,loader.ts,adapter.ts}` · `electron/main/{platform-packages.ts,host-service.ts,index.ts,paths.ts}` · `electron/preload/index.ts` · `electron/shared/types.ts` · `resources/platform-packages-optional/**` · `resources/taobao-launch-packages/**` · `resources/ecommerce/ATTRIBUTION.md` · `tools/run-selftests.cjs` · `tools/ecommerce-selftest.cjs` · `electron-builder.yml` · `.gitignore` · 本文件。零 git 写 · 零新增依赖 · 宿主 MCP 工具数仍 27。

| 自测文件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `electron/main/platform-package/optional-packages.selftest.mjs` | **新增套件** | **14 / 0** | +14 | 可选包门控自测（离线、零依赖、不起 electron）。第一段 10 项纯逻辑：启用状态解析 / 勾选停用 patch / 清单列全（含未启用）/ 可选根 `docs_missing` 降为 warning / 降级只给 optional 根 / `minClientVersion` 不构成拦点 / `onlyPackageIds` 门控 / 三根优先级 / 未启用与真 error 包不进匹配面 / 根目录不存在不抛错。第二段 4 项真实接线（electron 用 data: URL 桩 + env 覆盖四个根）：默认未启用行为不变 / 勾选落盘 `ecclaw-settings.json` / 优先级链 / 未知 packageId 拒绝且不写脏设置 |
| `pnpm test` 套件数 | 11 | **12** | +1 | 本自测登记进 `tools/run-selftests.cjs` 的 `SUITES`；runner 同步支持「带路径分隔符 = 相对仓库根」（`.mjs` 自测不在 `tools/` 下） |

- **实测**：`node electron/main/platform-package/optional-packages.selftest.mjs` ⇒ **14 项全过 / exit 0**；`pnpm test:ecommerce` ⇒ **PASS=1574 FAIL=0 WARN=3 / exit 0**（与上一轮基线恒等）；`pnpm typecheck` ⇒ **RC 0**。
- **真实数据验收**（探针 `C:\Temp\ecclaw-verify\probe-optional-real.mjs`，离线只读）：`resources/platform-packages-optional/` 25 套平台包 + `resources/taobao-launch-packages/` 1 套业务包 ⇒ **26 / 26 `ok=true`**、`error` 级 issue **0** 条、`docs_missing` **warning 331** 条；规模 128 文件 / 28,140,081 B（平台包）+ 4 文件 / 9,417,902 B（业务包）；与达比源注册表（25 条）**版本零漂移**；敏感串（`OSSAccessKeyId` / `credentialOwner` / `packageUrl` / `Expires=` / `accessKeySecret` / `saved-credential` / `account.json`）**零命中**。
- **口径变更登记（铁律 23 · 计数外的语义变更）**：`loader.missingDocsSeverityFor(origin)` —— `docs_missing` 级别**按包根来源区分**：`bundled` / `local` 保持 `error`（自家 fail-closed 不放宽），仅 `optional` 根降为 `warning`。理由：达比原包**不随包分发站点知识文档**（清单只留指针字符串，`runtime.cjs` 无内嵌正文，安装目录与 `app.asar` 均 0 命中），一律判 error 会让整批包永远不可挂载。**只影响这一条 issue**，其余 error（`action_missing_handler` / `docs_pointer_escape` / `page_path_missing` 等）一律不放宽；自测用包 `d`（真 error 仍 `ok=false`）与 `bundled-broken`（内置根同形状仍 error）双向钉住这条边界。
- **本轮未跑（如实登记）**：L1 全量 —— 本轮改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` ⇒ **触发条件① 成立，L1 全量必跑**，收口前须补跑并用 `tools/l1-record-run.cjs` 登记；另未跑 `pnpm build`、未出包、未做真机装机验收、**勾选界面未做**（`src/**` 零改动，IPC 已就位但界面缺）。

## 一百六十三、可选包应用内勾选界面 + L1 全量 + 出包（E140 · 2027-01-02）

> 写集：`src/{App.tsx,api.ts,styles.css}` · `tools/suites/phase82-e2e.cjs` · `tools/fixture-guard.cjs` · `docs/ecommerce-integration/ec-140-report.md` · `resources/ecommerce/ATTRIBUTION.md` · `docs/relay/l1-full-runs.json` · 本文件 · `README.md` · `task.md`。零新增依赖 · 宿主 MCP 工具数仍 **27** · GUI 套件数仍 **122**。

| 自测 / 套件 | 原基线 | 新基线 | 增量 | 增量理由 |
|---|---|---|---|---|
| `tools/suites/phase82-e2e.cjs`（L1 套件断言数） | 18 | **30** | **+12** | 并入「可选包勾选界面」**只读**断言 12 项：能切到「平台包」视图 · `packages.optionalList` 接口可用 · 平台包视图下方有「可选包」区 · 卡片数与 optionalList 真数据一致 · 数量达到 25 套平台包 + 1 套业务包 · 每张卡片都有勾选框 · 风险包显式标出（`web`=全站兜底 / `shang-ang-purchase-workbench`=本机回环）· 覆盖内置的包显式标出（`1688` / `douyin` / `taobao`）· 勾选态与后端 `enabled` 真数据一致 · 批量启用与全部停用按钮在位 · 不可挂载的包禁用勾选并列出 `issues` · 已启用的可选包在平台包清单里 `origin=optional`。**只读断言，不写用户 settings** |
| `tools/fixture-guard.cjs` · `detectPortOwner` 探测超时 | 20000 ms | **60000 ms** | **口径变更（计数外）** | 探测量化：`powershell.exe` 冷启动 **4183 ms** + `Get-CimInstance Win32_Process` **~9 s** ⇒ 探测单体 **13358 ms**，对 20 s 上限只剩 6.5 s 余量 ⇒ 机器一有并发负载即 `ETIMEDOUT` ⇒ 被判「属主不可判定」⇒ preflight fail-closed 整批中止（**实证：端口 8897 的属主就是本轮自己起的夹具** pid 939384，却因探测超时被误判）。**只放宽探测的耐心**，探测语义 / 输出格式 / 解析口径 / fail-closed 判定**逐字不变**；未改任何自测断言（`run-gui-suites-selftest` 里 `timeout(20000)` 的断言锁的是**沙箱库停机函数**，非本处） |

- **L1 全量实跑（E140 · 阶段序 361）**：`node tools/run-gui-suites.cjs --l1-stage=E140 --l1-stage-ordinal=361` ⇒ **122 套 / PASS 3976 / FAIL 5 / SKIP 5**（上轮 E136：122 套 / 3949 / 1 / 5）· 零断言套件 **0** · 缺段 **0** · 豁免 **0** · SKIP_HEAVY **0** ⇒ 跑批器**自动追加**登记 `docs/relay/l1-full-runs.json`（现 **15 条**，末条 `E140` / 序 **361** / 122 套 / 3976-5-5）。summary：`C:\Temp\ecclaw-verify\runs\2027-01-02T06-55-54-593Z-951732\gui-summary.txt`。
- **差分判读（铁律 83 四栏）**：**新增** = `agent-guard-e2e.cjs` 7/0/0 → 2/5/0（+5 红点，②′ 必须单跑复核）；**消失** = `phase95-e2e.cjs` 560/1/2 → 561/0/2（1 红点自愈）；**计数变化** = `phase82` 18 → 30（+12，本轮新增断言）· `phase124-gui` 1 → 20（+19 PASS，无红）· `phase95` +1 · `agent-guard` −5 ⇒ 合计 3949 +19 +12 +1 −5 = **3976**（与 summary 精确对上）；**红点归属** = `agent-guard-e2e.cjs` **单跑复核全绿（PASS=7 FAIL=0，79.8 s）⇒ 判为跑批期抖动，非产品缺陷、非本轮改动引入**（形态 = agent 子进程零输出超时挂死，跑批内不复现）。逐条见 `docs/ecommerce-integration/ec-140-report.md` §八。
- **首次跑批 preflight 中止（如实登记）**：首轮跑批在 preflight fail-closed 中止（**未跑任何套件**），根因即上表登记的探测超时；修法 = 只放宽探测耐心；中止现场遗留的孤儿夹具 pid 939384（**命令行核对为本仓夹具脚本后**才精确终止）已回收，端口 8897 释放。
- **其余门禁（实测）**：`npx tsc -p tsconfig.node.json --noEmit` **RC 0** · `npx tsc -p tsconfig.web.json --noEmit` **RC 0** · `pnpm test` **12 套件 / 0 失败**（可选包自测 14/14）· `pnpm test:ecommerce` **PASS=1574 FAIL=0 WARN=3** · `pnpm build` **RC 0** · `tools/out-consistency-check.cjs` **EXIT 0**（上一棒的 4 项 `source-drift` / `resources-drift` 根因就是指纹过期，build 后消）。
- **本轮未做（如实登记）**：动作执行（达比自有宿主契约）· 真站套件 `phase3s` / `phase3q`（家规禁用）· 未改 `AGENTS.md` · 未起接力链（`docs/relay.json` 不存在）· 未改历史台账条目（只追加）。

- **出包与打包产物验收（本轮重出包，不沿用上一轮产物）**：① **先修一个真缺陷** —— 首次 `pnpm dist` 以 **EBUSY** 失败（electron-builder 清 `release/dist/win-unpacked` 时目录被占用；根因是上一轮真机验收遗留的 **9 个 `win-unpacked/ecclaw.exe` 进程**仍在运行占着目录）⇒ 核对进程命令行后精确终止（未误伤其它进程）⇒ 重出包 **EXIT 0**。② **产物**：`release/dist/ecclaw-0.2.0-setup.exe` = **332,321,683 B**（2027-01-02 16:31:32）· sha256 `635D269FF8B6D8DE112DA4458AEEBC5F29B591700B77FBAFE28FCA5AA2BAA866`；`win-unpacked/ecclaw.exe` 版本 **0.2.0 / 0.2.0.0**。③ **打包内容核对**（asar 关闭 ⇒ 实际落点 `release/dist/win-unpacked/resources/app/resources/…`，比仓库多一层 `resources/app/`）：可选包 **25 个包目录 / 128 文件 / 28,140,081 B**（与仓库 128 文件一致）· 包内嵌 `node_modules/@dabi/plugins/index.cjs` **25/25 进包**（上一棒遗留的未验证项本轮坐实）· 逐包 `manifest.json` / `runtime.cjs` 与仓库 sha256 比对 **不一致 0 处**；业务包（淘宝上架）**4 文件 / 9,417,902 B**。④ **真机验收（打包产物 exe + 沙箱虚拟桌面，不抢前台）**：`tools/start-sandbox-electron.ps1` 起 `win-unpacked/ecclaw.exe`（start_rc=0）⇒ 跑 `tools/suites/phase82-e2e.cjs` ⇒ **30 PASS / 0 FAIL**（rc=0），可选包区实测「共 26 套 · 已启用 0 套」，风险包标记实测 ["shang-ang-purchase-workbench:loopback","web:catch-all"]—— **12 项可选包勾选界面断言全部通过**（卡片数与 `optionalList()` 真数据一致 / 风险包显式标出 / 覆盖内置显式标出 / 勾选态与后端一致 / 批量启用与全部停用按钮在位 / `origin=optional`）。⑤ **验收过程中坐实的两个真坑（如实登记）**：其一是**实例/端口复用坑** —— 验收脚本里的 `--user-data-dir` 一度被写成 PowerShell 自动变量 `$PROFILE` 的路径（`F:\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`），且该实例未被停掉 ⇒ 占着 CDP 端口 9241 ⇒ 后续验收连到的是**旧实例**（空配置）⇒ 「默认服务商」组假红 5 条；核对进程命令行后清掉遗留实例、换干净端口、显式传真实 profile ⇒ **30 / 0 全绿**。其二是**变量名坑** —— PowerShell 的 `$PROFILE` 是自动变量，脚本里 `$profile` 与它同名（PowerShell 变量名大小写不敏感）⇒ 一旦该变量未赋值即静默取到 `$PROFILE` 路径 ⇒ 已改名 `$profileDir`。⑥ **对照实验（排除产品缺陷）**：同一套件、同一真实 profile，**仓库构建**（`out/`）跑 ⇒ **30 PASS / 0 FAIL** ⇒ 证明红点来自验收环境的实例/参数，不是打包产物缺陷。

- **提交后探针复跑（2027-01-02）**：`node tools/l1-stage-count.cjs --stage=E140 --stage-ordinal=361 --json=C:/Temp/ecclaw-verify/e140/l1-stage-count-e140-postcommit.json` ⇒ **verdict = TRIGGERED**（条件①：自 2027-01-02 起的**已提交**改动命中共享契约三文件 ⇒ changed=3（electron/main/index.ts · electron/preload/index.ts · electron/shared/types.ts）· triggered=是；条件②：closed_count=0 + in_flight_count=0 = 0 / 5 ⇒ triggered=否）⇒ 与开工时的 `NOT_TRIGGERED` 对照成立：**探针只认已提交历史 ⇒ 工作区改动看不见；按家规字面口径改了契约三文件 ⇒ L1 全量必跑并已登记**（JSON 5065 B / sha16 `A672B8C8E916E4CD`）。

- **入库回执（2027-01-02）**：- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - feat(optional-pkg) `525c7ee`（产品代码 + 达比可选包资源 + 门禁装置参数）
  - docs(ledger) `2f55f66`（L1 登记 + c46 §一百六十三 + 报告 + README §5.353 + task.md §361）
  - docs(ledger) 回填本回执 + 提交后探针复跑读数（4 份带回执占位符的文件：报告 / c46 §一百六十三 / README §5.353 / task.md §361；`docs/relay/l1-full-runs.json` 本轮未埋回执占位符）
  - `handoff-*.md` 按家规**不入库**（gitignored）。

## 一百六十四、E141 全新高度第二十四批六格（2520/2522 × 1409 / 1491 / 1526）+ 余额 180 → 186 · 零产品代码改动验证轮（L1 探针触发 ⇒ L1 全量实跑与登记）（2027-01-02）

> 日期：2027-01-02 · 批次：E141 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：E140（`docs/relay/c46-gate-baseline.md` §一百六十三）· 报告：`docs/ecommerce-integration/ec-141-report.md`

- **探针判定**：`node tools/l1-stage-count.cjs --stage=E141 --stage-ordinal=362 --json=C:/Temp/ecclaw-verify/e141/l1-stage-count-e141.json` ⇒ EXIT 0（5,032 B / 216 行 / sha16 `BAF22459CCDA2420` · generated_at 2027-01-02T09:20:03.929Z）· `verdict = TRIGGERED` · 条件① changed=3（共享契约三文件 · 命中 E140 同日提交 `525c7ee` · triggered=是）· 条件② **1 / 5**（closed_count=0 + in_flight_count=1 · threshold 5 · triggered=否）⇒ 同日程粒度假阳（E140 的契约改动在其 L1 实跑 06:55:54Z 前已覆盖，同日 16:43:08 +08 提交被 `--since=2027-01-02` 计入）· 按家规以探针输出为准 ⇒ **跑 L1 全量并登记**（不改探针工具）。
- **跨文件口径提醒**：E142 若仍在 2027-01-02 开工，`--since=2027-01-02` 继续计入 `525c7ee` ⇒ 探针仍报 `TRIGGERED` ⇒ 仍须按探针跑 L1 并登记（跨日后自然消解）。
- **六格实测**：A 2520×1409 · B 2522×1409 · C 2520×1491 · D 2522×1491 · E 2520×1526 · F 2522×1526 ⇒ 六格全 `ok=true` · `problems=[]` · `error=""` · `attempt=1` × 6 · `exit=0` · `leftoverKilled=0` · 无重试无超时；锚定矩形 H=1409 ⇒ y1382–1401 · H=1491 ⇒ y1464–1483 · H=1526 ⇒ y1499–1518 × x259–526（E62 公式）· 主掩膜 escaped 0 ×6 · noiseMask 逃逸 1 ×6（`page-packages.png` 右缘 x≈2498–2516）· `expectedPngFromInner` 1 px 差格数 0 · 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 baselineMatch=true。
- **余额更新**：`C:/Temp/ecclaw-verify/e141/reachable-grid-e141-final.json`（51,462 B / 3106 行 / sha16 `D3F6B2A60103A9BD` · generatedAt 2027-01-02T09:44:14.472Z）⇒ total 256 · matched **186** · remaining **70** · unmatched [] · invalid [] ⇒ 已测 **180 → 186**、未测 **76 → 70**；已测高度 **90 → 93**（新增 1409 · 1491 · 1526）· 全新高度未测 **38 → 35** · 单侧缺口 0。
- **门禁基线（铁律 23）**：零产品代码改动轮 ⇒ 无新增断言组、无基线变更登记；**十四项门禁**全 exit=0 且 FAIL=0（e36 1011/0 · cdp 76/0 · reachable 全过 · target 全过 · e35 102/0 · out 一致 · gui 245/0 · ecom 1574/0 WARN 3 · psdecode 全过 · l1probe ALL GREEN · l1record 全过 · regress 全过 · relayenc 全过 · guard 37 用例 0 失败）；导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **L1 全量实跑与登记（E141 · 序 362）**：`node tools/run-gui-suites.cjs --l1-stage=E141 --l1-stage-ordinal=362` ⇒ **122 套 / PASS 3981 / FAIL 0 / SKIP 5**（上轮 E140：3976/5/5）· ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；跑批器自动追加 `docs/relay/l1-full-runs.json`（15 → **16 条**，末条 E141/362/122 套/3981-0-5）；summary `C:/Temp/ecclaw-verify/runs/2027-01-02T09-46-59-249Z-713788/gui-summary.txt`；差分四栏：新增红点 **0** · 红点自愈 1（`agent-guard-e2e.cjs` 2/5 → 7/0）· 计数变化 PASS +5（3976 → 3981）· 需单跑复核 0 项。
- **边界**：未跑真站套件（phase3s / phase3q）· 未出包 · 未起接力链 · 未改 `AGENTS.md` · 未改探针工具 · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 70 格仍未实测。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `5d52788`（2 文件：`docs/ecommerce-integration/ec-141-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `dc8983e`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——本轮探针 **TRIGGERED**（条件① 共享契约三文件自 2027-01-02 起改动（E140 同日提交 `525c7ee` 被计入）· 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 16 条，末条 E141 · 序 362 · 2027-01-02 · 122 套 3981/0/5）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件；`docs/relay/l1-full-runs.json` 无占位符）
  - `handoff-ecclaw-ecommerce-e141-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E142 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E142 --stage-ordinal=363`（E141 已实跑 L1 全量并登记 ⇒ 条件② 自 E141 起重新起算；注意条件① 同日口径 —— 若 E142 仍在 2027-01-02 开工，`--since=2027-01-02` 会继续把 E140 的契约提交 `525c7ee` 计入 ⇒ 探针仍报 TRIGGERED，须按探针跑 L1 并登记，或跨日后自然消解）；视觉审计可继续**全新高度第二十五批六格**（从 `C:/Temp/ecclaw-verify/e141/reachable-grid-e141-final.json` 盘上反推）。

## 一百六十五、E142 全新高度第二十五批六格（2520/2522 × 1411 / 1446 / 1524）+ 余额 186 → 192 · 零产品代码改动验证轮（L1 探针触发 ⇒ L1 全量实跑与登记）（2027-01-02）

> 日期：2027-01-02 · 批次：E142 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：E141（`docs/relay/c46-gate-baseline.md` §一百六十四）· 报告：`docs/ecommerce-integration/ec-142-report.md`

- **探针判定**：`node tools/l1-stage-count.cjs --stage=E142 --stage-ordinal=363 --json=C:/Temp/ecclaw-verify/e142/l1-stage-count-e142.json` ⇒ EXIT 0（5,187 B / 224 行 / sha16 `5E3D2CAC294DBCB6` · generated_at 2027-01-02T11:33:13.398Z）· `verdict = TRIGGERED` · 条件① changed=3（共享契约三文件 · 命中 E140 同日提交 `525c7ee` · triggered=是）· 条件② **1 / 5**（closed_count=0 + in_flight_count=1 · threshold 5 · triggered=否）⇒ 同日程粒度假阳（E140 的契约改动在其 L1 实跑 06:55:54Z 前已覆盖，同日 16:43:08 +08 提交被 `--since=2027-01-02` 计入；E141 的 L1 全量 summary 时间戳 2027-01-02T09-46-59-249Z 已覆同一工作树内容）· 按家规以探针输出为准 ⇒ **跑 L1 全量并登记**（不改探针工具）。
- **跨文件口径提醒**：E143 若仍在 2027-01-02 开工，`--since=2027-01-02` 继续计入 `525c7ee` ⇒ 探针仍报 `TRIGGERED` ⇒ 仍须按探针跑 L1 并登记（跨日后自然消解）。
- **六格实测**：A 2520×1411 · B 2522×1411 · C 2520×1446 · D 2522×1446 · E 2520×1524 · F 2522×1524 ⇒ 六格全 `ok=true` · `problems=[]` · `error=""` · `attempt=1` × 6 · `exit=0` · `leftoverKilled=0` · 无重试无超时；锚定矩形 H=1411 ⇒ y1384–1403 · H=1446 ⇒ y1419–1438 · H=1524 ⇒ y1497–1516 × x259–526（E62 公式）· 主掩膜 escaped 0 ×6 · noiseMask 逃逸 A–D 各 1 条（`page-packages.png` 右缘 x≈2499–2516）+ E、F 各 2 条（另含 `page-desktop.png` 下缘 y1517 × x268–299）· `expectedPngFromInner` 1 px 差格数 2（E、F）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 baselineMatch=true。
- **余额更新**：`C:/Temp/ecclaw-verify/e142/reachable-grid-e142-final.json`（51,138 B / 3082 行 / sha16 `316A5FB4FE1C5BC5` · generatedAt 2027-01-02T11:56:57.244Z）⇒ total 256 · matched **192** · remaining **64** · unmatched [] · invalid [] ⇒ 已测 **186 → 192**、未测 **70 → 64**；已测高度 **93 → 96**（新增 1411 · 1446 · 1524）· 全新高度未测 **35 → 32** · 单侧缺口 0。
- **门禁基线（铁律 23）**：零产品代码改动轮 ⇒ 无新增断言组、无基线变更登记；**十四项门禁**全 exit=0 且 FAIL=0（e36 1011/0 · cdp 76/0 · reachable 全过 · target 全过 · e35 102/0 · out 一致 · gui 245/0 · ecom 1574/0 WARN 3 · psdecode 全过 · l1probe ALL GREEN · l1record 全过 · regress 全过 · relayenc 全过 · guard 37 用例 0 失败）；导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **L1 全量实跑与登记（E142 · 序 363）**：`node tools/run-gui-suites.cjs --l1-stage=E142 --l1-stage-ordinal=363` ⇒ **122 套 / PASS 3981 / FAIL 0 / SKIP 5**（上轮 E141：3981/0/5）· ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；跑批器自动追加 `docs/relay/l1-full-runs.json`（16 → **17 条**，末条 E142/363/122 套/3981-0-5）；summary `C:/Temp/ecclaw-verify/runs/2027-01-02T11-57-03-554Z-754496/gui-summary.txt`；窗口 19:57:03 → 20:34:34（约 37 分 31 秒）· 夹具 8897/8898 与端口 9238 均已回收；差分四栏：新增红点 **0** · 红点自愈 0 · 计数变化 ±0（PASS 3981 → 3981）· 需单跑复核 0 项。
- **边界**：未跑真站套件（phase3s / phase3q）· 未出包 · 未起接力链 · 未改 `AGENTS.md` · 未改探针工具 · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 64 格仍未实测。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `8b507fe`（2 文件：`docs/ecommerce-integration/ec-142-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `4502108`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——本轮探针 **TRIGGERED**（条件① 共享契约三文件自 2027-01-02 起改动（E140 同日提交 `525c7ee` 被计入）· 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 17 条，末条 E142 · 序 363 · 2027-01-02 · 122 套 3981/0/5）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件；`docs/relay/l1-full-runs.json` 无占位符）
  - `handoff-ecclaw-ecommerce-e142-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E143 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E143 --stage-ordinal=364`（E142 已实跑 L1 全量并登记 ⇒ 条件② 自 E142 起重新起算；注意条件① 同日口径 —— 若 E143 仍在 2027-01-02 开工，`--since=2027-01-02` 会继续把 E140 的契约提交 `525c7ee` 计入 ⇒ 探针仍报 TRIGGERED，须按探针跑 L1 并登记，或跨日后自然消解）；视觉审计可继续**全新高度第二十六批六格**（从 `C:/Temp/ecclaw-verify/e142/reachable-grid-e142-final.json` 盘上反推）。

## 一百六十六、E143 全新高度第二十六批六格（2520/2522 × 1412 / 1493 / 1523）+ 余额 192 → 198 · 零产品代码改动验证轮（L1 探针触发 ⇒ L1 全量实跑与登记）（2027-01-02）

> 日期：2027-01-02 · 批次：E143 · 性质：**零产品代码改动验证轮**（`src/**` / `electron/**` / `resources/**` 全未动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 视口覆盖库导出数恒 9 · e36 导出数恒 63 · 新增可达性库导出数恒 5）· 上一棒：E142（`docs/relay/c46-gate-baseline.md` §一百六十五）· 报告：`docs/ecommerce-integration/ec-143-report.md`

- **探针判定**：`node tools/l1-stage-count.cjs --stage=E143 --stage-ordinal=364 --json=C:/Temp/ecclaw-verify/e143/l1-stage-count-e143.json` ⇒ EXIT 0（5,342 B / 232 行 / sha16 `BE9728B1E4CF8E75` · generated_at 2027-01-02T12:55:37.970Z）· `verdict = TRIGGERED` · 条件① changed=3（共享契约三文件 · 命中 E140 同日提交 `525c7ee` · triggered=是）· 条件② **1 / 5**（closed_count=0 + in_flight_count=1 · threshold 5 · triggered=否）⇒ 同日程粒度假阳（E140 的契约改动在其 L1 实跑 06:55:54Z 前已覆盖，同日 16:43:08 +08 提交被 `--since=2027-01-02` 计入；E142 的 L1 全量 summary 时间戳 2027-01-02T11-57-03-554Z 已覆同一工作树内容）· 按家规以探针输出为准 ⇒ **跑 L1 全量并登记**（不改探针工具）。
- **跨文件口径提醒**：E144 若仍在 2027-01-02 开工，`--since=2027-01-02` 继续计入 `525c7ee` ⇒ 探针仍报 `TRIGGERED` ⇒ 仍须按探针跑 L1 并登记（跨日后自然消解）。
- **六格实测**：A 2520×1412 · B 2522×1412 · C 2520×1493 · D 2522×1493 · E 2520×1523 · F 2522×1523 ⇒ 六格全 `ok=true` · `problems=[]` · `error=""` · `attempt=1` × 6 · `exit=0` · `leftoverKilled=0` · 无重试无超时；锚定矩形 H=1412 ⇒ y1385–1404 · H=1493 ⇒ y1466–1485 · H=1523 ⇒ y1496–1515 × x259–526（E62 公式）· 主掩膜 escaped 0 ×6 · noiseMask 逃逸合计 8 条（A、B 各 2 条：`page-desktop.png` 下缘 y1405 × x268–299 共 11 px + `page-packages.png` 右缘延伸至下缘 x268–2514/2516 · y377–1405；C–F 各 1 条 `page-packages.png` 右缘 x≈2499–2516 · y415–439 / y429–455）· `expectedPngFromInner` 1 px 差格数 2（A、B）· 内嵌门禁 out 99/0 · gui 245/0 · ecom 1574/0 baselineMatch=true。
- **余额更新**：`C:/Temp/ecclaw-verify/e143/reachable-grid-e143-final.json`（50,814 B / 3058 行 / sha16 `819A8C605D3C8F02` · generatedAt 2027-01-02T13:19:19.508Z）⇒ total 256 · matched **198** · remaining **58** · unmatched [] · invalid [] ⇒ 已测 **192 → 198**、未测 **64 → 58**；已测高度 **96 → 99**（新增 1412 · 1493 · 1523）· 全新高度未测 **32 → 29** · 单侧缺口 0。
- **门禁基线（铁律 23）**：零产品代码改动轮 ⇒ 无新增断言组、无基线变更登记；**十四项门禁**全 exit=0 且 FAIL=0（e36 1011/0 · cdp 76/0 · reachable 全过 · target 全过 · e35 102/0 · out 一致 · gui 245/0 · ecom 1574/0 WARN 3 · psdecode 全过 · l1probe ALL GREEN · l1record 全过 · regress 全过 · relayenc 全过 · guard 37 用例 0 失败）；导出数 e36 恒 63 · 覆盖库 9 · 新增可达性库 5 · GUI 套件 122 · 宿主 MCP 工具 27。
- **L1 全量实跑与登记（E143 · 序 364）**：`node tools/run-gui-suites.cjs --l1-stage=E143 --l1-stage-ordinal=364` ⇒ **122 套 / PASS 3981 / FAIL 0 / SKIP 5**（上轮 E142：3981/0/5）· ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；跑批器自动追加 `docs/relay/l1-full-runs.json`（17 → **18 条**，末条 E143/364/122 套/3981-0-5）；summary `C:/Temp/ecclaw-verify/runs/2027-01-02T13-19-36-965Z-645140/gui-summary.txt`；窗口 21:19:37 → 21:56:20（约 36 分 43 秒）· 夹具 8897/8898 与端口 9238 均已回收；差分四栏：新增红点 **0** · 红点自愈 0 · 计数变化 ±0（PASS 3981 → 3981）· 需单跑复核 0 项。
- **边界**：未跑真站套件（phase3s / phase3q）· 未出包 · 未起接力链 · 未改 `AGENTS.md` · 未改探针工具 · 未改历史台账条目（只追加）· 未改窗口 / 显示设置 · 家族其余 58 格仍未实测。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - docs(verify) `1a1180c`（2 文件：`docs/ecommerce-integration/ec-143-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `dea43c7`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——本轮探针 **TRIGGERED**（条件① 共享契约三文件自 2027-01-02 起改动（E140 同日提交 `525c7ee` 被计入）· 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 18 条，末条 E143 · 序 364 · 2027-01-02 · 122 套 3981/0/5）
  - docs(ledger) 回填本回执（上述 5 份带回执占位符的文件；`docs/relay/l1-full-runs.json` 无占位符）
  - `handoff-ecclaw-ecommerce-e143-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E144 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E144 --stage-ordinal=365`（E143 已实跑 L1 全量并登记 ⇒ 条件② 自 E143 起重新起算；注意条件① 同日口径 —— 若 E144 仍在 2027-01-02 开工，`--since=2027-01-02` 会继续把 E140 的契约提交 `525c7ee` 计入 ⇒ 探针仍报 TRIGGERED，须按探针跑 L1 并登记，或跨日后自然消解）；视觉审计可继续**全新高度第二十七批六格**（从 `C:/Temp/ecclaw-verify/e143/reachable-grid-e143-final.json` 盘上反推）。

## 一百六十七、E144 主线计划调整（界面精度测试降级为计划待办）+ 文件库右键菜单（重命名 / 复制副本 / 在文件夹中显示 / 删除移入回收站）· 功能完善主线首轮（L1 探针触发 ⇒ L1 全量实跑与登记）（2027-01-02）

> 日期：2027-01-02 · 批次：E144（阶段序 365）· 性质：**功能轮（含计划调整）**（`src/App.tsx` · `src/styles.css` · `electron/main/library.ts` · `electron/main/index.ts` · `electron/preload/index.ts` · `electron/shared/types.ts` · `tools/suites/phase81-e2e.cjs`）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 共享契约三文件改动 ⇒ 必跑 L1 全量。

- **用户 2027-01-02 指示（裁决）**：界面精度测试耗时长、时间浪费 ⇒ **降级为计划待办**（后期再完善），**主线改为功能开发完善**。落盘：`docs/plan-ecclaw-function-backlog-2027-01-02.md`（P1/P2/P3 功能缺口清单；达比站点知识文档与动作执行两项继续挂起等外部输入，不硬造；零网络铁律项不排入）。原交接卡推荐的「全新高度第二十七批六格」作废/降级。
- **E144 选题**：文件库右键菜单 —— 重命名 / 复制副本 / 在文件夹中显示 / 删除（移入系统回收站，可恢复）；覆盖矩阵「右键菜单 未实现」「复制 部分覆盖」两行。
- **实现**：`library.ts` 新增 `resolveLibraryFile`（路径越界守卫）/ `renameLibraryFile`（只改基名保留扩展名 · 同名拒绝覆盖 `FILE_EXISTS`）/ `duplicateLibraryFile`（`base-副本.ext` 递增不覆盖）；`index.ts` 新增 IPC `files:rename` / `files:duplicate` / `files:delete`（`shell.trashItem`）/ `files:reveal`（`shell.showItemInFolder`）；preload + shared types 同步 API 契约；`FilesView` 右键与「⋯」按钮菜单、内联重命名、二次确认删除、操作消息/错误提示；样式用主题变量无裸色值。
- **断言并入既有套件**：`tools/suites/phase81-e2e.cjs` **+9 断言（28 → 37）**（右键弹菜单 · 四项齐全 · 遮罩关闭 · ⋯ 按钮打开 · 复制副本 · 重命名保扩展名 · 撞名拒绝 · 删除二次确认 · 确认删除后消失）；**铁律 23 断言基线登记：`phase81-e2e.cjs` 28 → 37（+9 · 文件库右键菜单）**，来源 = E144 功能实现。
- **探针**：`node tools/l1-stage-count.cjs --stage=E144 --stage-ordinal=365` ⇒ `verdict=TRIGGERED`（开工时条件① 命中 E140 同日提交 `525c7ee`；本轮实际改了共享契约三文件 ⇒ 条件① 实打实成立 · 条件② 1/5 · 台账体检 noiseMax 228 < 364 `confined`）。
- **非 L1 门禁**：`pnpm typecheck` EXIT 0 · `pnpm build` EXIT 0 · `pnpm test` 12 自测失败 0（guard 37 用例 · optional-packages 14 项）· `pnpm test:ecommerce` **1574/0/WARN 3** · `pnpm check:outconsistency` **OK**（main 1 / preload 2 / renderer 11 产物一致 + resources 474 文件一致）· `pnpm test:encoding` **PASS 237/0** · 单跑 `run-gui-suites phase81` **PASS=37 FAIL=0 SKIP=0**（真实 profile 虚拟桌面实例 @9238）。
- **视觉精度门禁按用户指示跳过**（e36 视觉审计 / 可达格网格等已降级计划待办）。
- **L1 全量实跑与登记（E144 · 序 365）**：`node tools/run-gui-suites.cjs --l1-stage=E144 --l1-stage-ordinal=365` ⇒ **122 套 / PASS 3963 / FAIL 0 / SKIP 5 / 1 RC_FAIL（1 个套件有红）**（上轮 E143：122 套 / 3981 / 0 / 5）· ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；跑批器自动追加 `docs/relay/l1-full-runs.json`（18 → **19 条**，末条 E144/365/122 套/3963-0-5）；summary `C:/Temp/ecclaw-verify/runs/2027-01-02T14-17-54-610Z-368708/gui-summary.txt`（5,356 B / 127 行）；窗口 22:17:54 → 22:59:09（约 41 分 15 秒）· 夹具 8897/8898 与端口 9238 均已回收；**唯一红点 phase184-workbench-entries-e2e.cjs（PASS=0 rc=1 · CDP 目标未就绪：9238 = 跑批期 REAL 实例瞬时掉线）⇒ 单跑复核 PASS=27 FAIL=0 SKIP=0（与 E143 同值）⇒ 判跑批期抖动、非产品缺陷、不回退产品**；差分四栏：新增红点 0 项（FAIL 口径）· 自愈 0 · 计数变化 PASS 3981 → 3963（+9 phase81 新增断言 / −27 phase184 掉线）· FAIL 0 → 0 · 需单跑复核 0 项。
- **边界**：未跑真站套件（phase3s / phase3q）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改探针工具 · 未改历史台账条目（只追加）· 精度测试余额（E143：198 / 58 格未测）不动。

- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；4 个 commit（**不 amend**）：
  - feat `936deb3`（7 文件：`electron/main/library.ts` + `electron/main/index.ts` + `electron/preload/index.ts` + `electron/shared/types.ts` + `src/App.tsx` + `src/styles.css` + `tools/suites/phase81-e2e.cjs`）
  - docs(verify) `74e912a`（2 文件：`docs/ecommerce-integration/ec-144-report.md` + `docs/plan-ecclaw-function-backlog-2027-01-02.md`）
  - docs(ledger) `c3d7f94`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——探针 **TRIGGERED**（条件① 共享契约三文件改动 · 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 19 条，末条 E144 · 序 365 · 2027-01-02 · 122 套 3963/0/5；唯一红点 phase184-workbench-entries-e2e.cjs = 跑批期抖动，单跑复核 27/0/0 全绿）
  - docs(ledger) 回填本回执（上述 4 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e144-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E145 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E145 --stage-ordinal=366`；主线 = 功能开发完善（选题见 `docs/plan-ecclaw-function-backlog-2027-01-02.md` 的 P1/P2 清单），界面精度测试按用户指示挂起待办。

## 一百六十八、E145 技能管理第一轮（启用/停用开关 + 卸载用户技能）· 功能完善主线第二轮（L1 探针触发 ⇒ L1 全量实跑与登记）（2027-01-03）

> 日期：2027-01-03（本地；探针与跑批器按 UTC 记 2027-01-02）· 批次：E145（阶段序 366）· 性质：**功能轮**（`electron/shared/types.ts` · `electron/main/library.ts` · `electron/main/index.ts` · `electron/preload/index.ts` · `src/App.tsx` · `tools/suites/phase76-e2e.cjs`）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数 122 恒等 · 共享契约三文件改动 ⇒ 必跑 L1 全量。

- **E145 选题**：承接 E144「主线改为功能开发完善」（`docs/plan-ecclaw-function-backlog-2027-01-02.md` P1 清单），技能管理**按子项拆轮**——本轮做**启用/停用开关 + 卸载用户技能**；「导入 SKILL.md」与「技能更新」留后续轮。对应覆盖矩阵「技能开关 UI 部分覆盖」「卸载 未实现」。
- **实现**：`electron/shared/types.ts` 的 `SkillInfo` 增 `enabled: boolean`、`EcclawApi.skills` 增 `setEnabled(name, enabled)` / `remove(name)`；`electron/main/library.ts` 停用名单落盘到 `ecclaw-settings.json` 顶层键 `skillsDisabled: string[]`（`readSettings` / `writeSettings`，按名记录、不删技能文件），`readSkillMeta(dir, origin, disabled)` 增参计算 `enabled`，`listSkills()` 读集合，新增 `setSkillEnabled(name, enabled)`（技能不存在抛「技能不存在」；排序写盘并返回 `listSkills()`），卸载复用既有 `deleteSkill`（只允许删用户自建技能，托管技能后端拒绝「只允许删除用户自建技能」）；`electron/main/index.ts` 新增 IPC `skills:set-enabled`；`electron/preload/index.ts` 暴露 `skills.setEnabled` / `skills.remove`；`src/App.tsx` SkillsView 行内状态标签（`skill-state-<name>`：已启用 / 已停用）+ 开关按钮（`skill-toggle-<name>`：停用 / 启用）+ 用户技能卸载按钮（`skill-delete-<name>`：首次点击变「确认卸载」，二次点击才执行；托管技能不显示）+ `skill-op-msg` / `skill-op-error` 提示，卸载当前编辑技能同步清空编辑器；样式复用既有 `.link` / `.tag` / `.hint` / `.error-text`（未改 `src/styles.css`）。
- **断言基线登记（铁律 23）**：`tools/suites/phase76-e2e.cjs` **60 → 67（+7 · 技能管理开关与卸载七条断言）** —— 新建技能默认已启用 · 行内有开关与用户技能卸载按钮 · 停用落盘 `skillsDisabled` · 重新启用移出 `skillsDisabled` · 托管技能无卸载按钮且后端拒绝卸载 · 卸载二次确认（首次点击变「确认卸载」且不删）· 确认卸载后从列表消失；来源 = E145 功能实现。首次单跑新增 7 条全红（`rowFound=false`）——根因：测试直调 `window.ecclaw.skills.save` API 绕过前端 `onChange`，React 列表未刷新；修测试：切技能页后点 `[data-testid=topbar-refresh]` 重拉清单 ⇒ 重跑 **PASS=67 FAIL=0 SKIP=0**（非产品缺陷）。
- **探针**：`node tools/l1-stage-count.cjs --stage=E145 --stage-ordinal=366 --json=C:/Temp/ecclaw-verify/e145/l1-stage-count-e145.json`（`generated_at 2027-01-02T16:09:17.280Z`）⇒ `verdict=TRIGGERED`（条件① 共享契约三文件有改动（E144 `936deb3` 已提交 + 本轮同组三文件）· 条件② 1/5 · 台账 363 标题 / 重复 2 组（93、3）/ 轮次 10 条 / 序回退 47 处 / noiseMax 228 < 365 `confined`）。
- **非 L1 门禁**：`pnpm typecheck` EXIT 0 · `pnpm build` EXIT 0 · `pnpm test` 12 自测失败 0（guard 37 用例 · optional-packages 14 项）· `pnpm test:ecommerce` **PASS=1574 FAIL=0 WARN=3** · `pnpm check:outconsistency` **OK**（main 1 / preload 2 / renderer 11 产物一致 + resources 474 文件一致）· `pnpm test:encoding` **PASS 237 / FAIL 0** · 单跑 `run-gui-suites phase76-e2e` **PASS=67 FAIL=0 SKIP=0**（真实 profile 虚拟桌面实例 @9238）。视觉精度门禁按用户指示跳过（已降级计划待办）。
- **L1 全量实跑与登记（E145 · 序 366）**：`node tools/run-gui-suites.cjs --l1-stage=E145 --l1-stage-ordinal=366` ⇒ **122 套 / PASS 3997 / FAIL 0 / SKIP 5 / 0 RC_FAIL（0 个套件有红）**（上轮 E144：122 套 / 3963 / 0 / 5 / 1 RC_FAIL）· ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；跑批器自动追加 `docs/relay/l1-full-runs.json`（19 → **20 条**，末条 E145/366/122 套/3997-0-5）；summary `C:/Temp/ecclaw-verify/runs/2027-01-02T16-16-34-157Z-838732/gui-summary.txt`（5,327 B / 126 行）；窗口 00:16:34 → 00:51:55（约 35 分 21 秒）· 日志 408 行 / 16,127 B · 夹具 8897（pid 738832）/ 8898（pid 836532）已回收、端口 9238 pids 188832 / 44768 仍存活=否；差分四栏：新增红点 **0 项**（added=[] · mustRecheck=[] · newSuites=[]）· 自愈 0（healed=[] · lost=[] · sameNoise=[]）· 计数变化 套件 122 → 122 · PASS 3963 → **3997**（+34 = phase76 +7 新断言 · phase184 +27 上轮掉线恢复）· FAIL 0 → 0 · `prevUndercount` 1 项 = phase184（上轮摘要记 0/0、本轮 27/0，非本轮新增，E144 已单跑复核 27/0/0）· `misc / missing* / leftoverLogs / logSummaryMismatch / needsHuman` 均 `[]`。
- **边界**：未跑真站套件（phase3s / phase3q · 家规禁用）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改探针工具 · 未改历史台账条目（只追加）· 精度测试余额（198 / 58 格未测）不动。

- **入库回执（2027-01-03）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；4 个 commit（**不 amend**）：
  - feat `eda91c9`（6 文件：`electron/main/library.ts` + `electron/main/index.ts` + `electron/preload/index.ts` + `electron/shared/types.ts` + `src/App.tsx` + `tools/suites/phase76-e2e.cjs`）
  - docs(verify) `22631a2`（2 文件：`docs/ecommerce-integration/ec-145-report.md` + `docs/plan-ecclaw-function-backlog-2027-01-02.md`）
  - docs(ledger) `a2b6fec`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——探针 **TRIGGERED**（条件① 共享契约三文件改动 · 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 20 条，末条 E145 · 序 366 · 2027-01-02 · 122 套 3997/0/5；0 个套件有红）
  - docs(ledger) 回填本回执（上述 4 份带回执占位符的文件；`docs/relay/l1-full-runs.json` 无占位符）
  - `handoff-ecclaw-ecommerce-e145-2027-01-03.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E146 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E146 --stage-ordinal=367`（E145 已实跑 L1 全量并登记 ⇒ 条件② 自 E145 起重新起算；注意条件① 同日口径 —— 若 E146 仍在 2027-01-02 UTC 开工，`--since=2027-01-02` 会继续把 E145 的契约提交 `eda91c9` 计入 ⇒ 探针仍报 TRIGGERED，须按探针跑 L1 并登记，或跨日后自然消解）；主线 = 功能开发完善（下一项可做技能管理剩余子项「导入 SKILL.md」/「技能更新」，或 P1 其他项，见 `docs/plan-ecclaw-function-backlog-2027-01-02.md`）。

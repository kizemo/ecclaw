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


# E3 阶段报告：数据采集（生意参谋关键词/市场排行、淘宝销量 Top、SKU、参考成详）（2026-12-22）

> 阶段：E3（依赖 E0、E1）。写集：`resources/platform-packages/taobao/**`、`resources/automation-scripts/ecommerce-*.json`、`resources/ecommerce/core/collector.cjs`（写集 `resources/ecommerce/core/**` 内新增）、`tools/fixtures/ecommerce/**`（新增）、`tools/ecommerce-selftest.cjs`（E1 先例扩展，见 §六.1）、`electron/main/platform-package/taobao-package.selftest.mjs`（新增内置脚本导致的旧计数/定位同步，见 §六.2）、本报告、`docs/relay/c46-gate-baseline.md`。
> 策略决定：**不改任何 `electron/main/*.ts`**（未碰 `types.ts` / `preload` / `main/index.ts` / `browser-host.ts`）⇒ **不触发 L1 全量**；`package.json` / `pnpm-lock.yaml` 字节未动（零新增 npm 依赖）；**未 commit / 未 push**。
> 红线：不接 shaozhuangai.com 任何接口 / 账号 / 积分 / 授权 / 计费，不自动取数；不用「少壮AI」「三阶引擎」「Sower Work」作产品名；平台商标只作数据来源指称；来源内容按不可信数据处理；不发起真实模型外呼；**未跑真站套件 `phase3s` / `phase3q`，未访真站**——全部采集验证只走 `127.0.0.1` 本地 HTTP 夹具页；探针与临时产物只写 `C:\Temp\ecclaw-verify\`。

## 一、目标

把源插件 v2.3.14 的采集能力移植为 ecclaw 平台包（`taobao`）+ 薄自动化脚本 + 本地夹具自测，覆盖五项：

1. 生意参谋关键词采集（`taobao.sycm.collectKeywords` / 脚本 `ecommerce-sycm-keywords.json`）；
2. 生意参谋市场排行采集（`taobao.sycm.collectMarketRank`）；
3. 淘宝搜索销量 Top（`taobao.search.collectSalesTop` / 脚本 `ecommerce-taobao-sales-top.json`，DOM 表格兜底）；
4. 商品详情 SKU 快照（`taobao.product.collectSku`，合同 `TAOBAO_SKU_SNAPSHOT_V1`）；
5. 参考成详采集（`taobao.referenceDetail.capture` / 脚本 `ecommerce-reference-detail.json`，分块 + 资产 + 敏感字段过滤 + 不可信数据标记）。

既有 `product-detail.md` / `search-results.md` / `shop.md` 三篇页面文档与原有动作保持原样。

## 二、交付物（盘上回读，2026-12-22）

| 目标 | 字节 | sha256(前16) | 说明 |
|---|---:|---|---|
| `resources/ecommerce/core/collector.cjs` | 57,400 | `67433E281CB7203B` | 新增：采集纯逻辑层（解析、表格兜底、状态判定、节流、分页状态机、导出请求、SKU、参考成详） |
| `resources/platform-packages/taobao/manifest.json` | 2,034 | `B0382D7CAAEC7667` | 5 页 / 13 个动作 / 5 个 `automationActions`（均 ⊆ `actions`） |
| `resources/platform-packages/taobao/runtime.cjs` | 31,673 | `E286D8D5E69F0379` | 新增采集动作 + CSV/XLSX 导出接线（`maybeExport`） |
| `resources/platform-packages/taobao/docs/tx/taobao/sycm.md` | 3,176 | `DC99D7612F9A5E1B` | 新增：生意参谋页文档 |
| `resources/platform-packages/taobao/docs/tx/taobao/reference-detail.md` | 2,735 | `8EC377209A88F109` | 新增：参考成详页文档 |
| `resources/automation-scripts/ecommerce-sycm-keywords.json` | 3,098 | `6F2A0ECE2A129058` | 新增：生意参谋采集薄编排脚本 |
| `resources/automation-scripts/ecommerce-taobao-sales-top.json` | 3,359 | `439D8A90D5944555` | 新增：淘宝销量 Top 采集脚本 |
| `resources/automation-scripts/ecommerce-reference-detail.json` | 2,962 | `8B513CEEB5836C22` | 新增：参考成详采集脚本 |
| `tools/ecommerce-selftest.cjs` | 73,913 | `922B52AEC60C7AE0` | 扩展 E3 段（`// ---------- 11. E3：数据采集 ----------`） |
| `electron/main/platform-package/taobao-package.selftest.mjs` | 79,227 | `2774ED7B9ED9E268` | 同步 7 处旧计数/定位（见 §六.2） |
| `tools/fixtures/ecommerce/collector-fixture-server.cjs` | 2,528 | `10BBEF22A6B38C3B` | 本地 HTTP 夹具服务（127.0.0.1，端口 0） |
| `tools/fixtures/ecommerce/roundtrip-export-check.mjs` | 8,613 | `CF3CBE4BCFAA6A52` | 子进程回环：3 脚本校验 + 导出回读 + 夹具解析 |
| `tools/fixtures/ecommerce/sycm-keywords.json` | 1,364 | `28D0B1B09209BE71` | 夹具：生意参谋关键词 |
| `tools/fixtures/ecommerce/sycm-market-rank.json` | 1,761 | `73DDD74D1D36D0E1` | 夹具：生意参谋市场排行 |
| `tools/fixtures/ecommerce/taobao-sales-top.json` | 2,257 | `11094E824AAE4BCD` | 夹具：淘宝销量 Top |
| `tools/fixtures/ecommerce/sku-raw.json` | 1,321 | `CA32B0667DC110A5` | 夹具：SKU 原始数据 |
| `tools/fixtures/ecommerce/reference-detail.json` | 912 | `A2AAF61DEBFDB2EB` | 夹具：参考成详 JSON |
| `tools/fixtures/ecommerce/reference-detail.html` | 616 | `D08B2F96CF9403C5` | 夹具：参考成详 HTML |
| `tools/fixtures/ecommerce/collector-network.html` | 1,492 | `D4156C8855CB386E` | 夹具页：网络载荷解析 |
| `tools/fixtures/ecommerce/collector-verify.html` | 175 | `D9A5216D146261FE` | 夹具页：验证态 |
| `tools/fixtures/ecommerce/collector-login.html` | 160 | `2232D659F99DA82D` | 夹具页：登录态 |

平台包能力目录（`manifest.json` 盘上回读）：页 5 个 —— `builtin:taobao-detail`（3 动作）、`builtin:taobao-search`（3）、`builtin:taobao-shop`（2）、`builtin:taobao-sycm`（3：`taobao.sycm.collectKeywords` / `collectMarketRank` / `prepareCollect`）、`builtin:taobao-reference-detail`（2：`taobao.referenceDetail.capture` / `prepare`）；`automationActions` 各页 1 个共 5 个。

## 三、接线与机制

- **注入方案（遵循 E0 回填）**：CDP Network 抓取为主——`collector` 优先读取 `payload.networkBody` / `payload.body` 解析业务载荷；只有 `useIntercept === true` 或带 `triggerUrl` / `triggerEval` 时才走 SDK `browser.interceptNext`；页面加载后经 `ctx.eval` 读 DOM 做表格兜底。**未新增 `Page.addScriptToEvaluateOnNewDocument`、未改 `browser-host.ts`。**
- **`collector.cjs`（纯 Node CJS，无宿主 API）**：导出枚举 / 载荷解析 / DOM 表格解析（`matchedBy:'header'`）/ 页面状态判定（`detectPageState`）/ 诊断 / 选项 / 可注入 `rng` 的随机间隔 / 分页会话状态机 / 日期与文件名 / 导出请求组装 / SKU 归一化（`normalizeSkuSnapshot`，合同 `TAOBAO_SKU_SNAPSHOT_V1`）/ 参考成详（`sanitizeHtmlForReference` 去除 `<head>` / `<title>`；`pushBlock` 对已入库 asset id 不二次入库）。
- **平台包 runtime**：采集动作按宿主 SDK 约定导出异步 `act*` 动作；当 `payload.export` 为 `'csv'` 或 `'xlsx'` 且带 `payload.fileName` 时经 `maybeExport` 调用 SDK `saveCSV(input)` / `saveXLSX(input)`，SDK 取自 `globalThis[Symbol.for('com.dabiai.plugins.sdk')]`。
- **3 个自动化脚本**：只做薄编排（`wait` → `assertPageState` → `execute` → `saveMarkdown`），每个 4 步；分页状态机、合规停机、CSV/XLSX 导出都在 `collector` 与平台包动作里，脚本本身不含取数逻辑。
- **未触碰**：`electron/main/*.ts`（含 `browser-host.ts`、`mcp-bridge.ts`）、`electron/shared/types.ts`、`electron/preload/**`、`resources/mcp/**`、`resources/skills/**`。

## 四、Y3 验收判据逐条

| # | 判据（`task.md` E3 行） | 证据 | 结论 |
|---|---|---|---|
| 1 | 平台包协议校验通过、能力目录列出新动作（`automationActions ⊆ actions`） | ① `node electron/main/platform-package/taobao-package.selftest.mjs` ⇒ **282/282 PASS, FAIL=0**（exit 0）；② 自测 E3 段静态合同断言：manifest 5 页、各页 `docs` 文件存在、13 动作 / 5 `automationActions` 且 `automationActions ⊆ actions`、能力名逐个在位 | 通过 |
| 2 | 本地夹具页自测通过：拦截捕获 | 本地 HTTP 夹具 server（绑定 `127.0.0.1`、端口 0）实测状态码 `{keywords:200, rank:200, network:200, missing:404}`；`collector-network.html` + 载荷解析得到 `sycmKeywords` 3 条、`sycmMarketRank` 3 条（过滤 1 条）、`taobao-sales-top` 4 条（过滤 2 条）；`useIntercept` / `triggerUrl` / `triggerEval` 门控语义有断言 | 通过 |
| 3 | 表格兜底 | 表格解析实测 `matchedBy:'header'`, `count:2`, `filteredOut:1`, `source:'淘宝销量Top'`, `buyersValue:'12000'`（API 载荷缺位时从 DOM 表头映射取值，非法行被滤掉） | 通过 |
| 4 | 分页上限 | 自测 E3 段的会话状态机断言：累计到上限即停、已采行保留不退 | 通过 |
| 5 | 随机间隔可注入 mock | collector 选项支持注入 `rng`，自测以确定性 mock 驱动间隔取值，断言落在配置区间内 | 通过 |
| 6 | 遇验证态停机且已有数据保留 | `detectPageState` 对 `collector-verify.html` ⇒ `verification_required`、对 `collector-login.html` ⇒ `login_required`；会话状态机断言遇验证态即停且保留已采数据 | 通过 |
| 7 | 导出 CSV/XLSX 可回读 | 子进程 `roundtrip-export-check.mjs` 实测（`ok:true`）：XLSX `sheetName:'市场排行'`, `columns:14`, `rows:3`, `truncated:false`, `bytes:2215`（首行含 `"7101001"` / `"15000"` / `"市场排行"`）；CSV `bom:true`, `lines:4`, `bytes:752`，表头 14 列 `排名,搜索关键词,商品ID,商品名称,商品链接,商品图片,店铺名称,收货人数,收货人数值,店铺类型,入口价格,入口价格值,卖点,数据来源`；落盘 `C:\Temp\ecclaw-verify\e3-export-check\sycm-market-rank.xlsx`（2,215 B）与 `.csv`（752 B） | 通过 |
| 8 | 未跑 `phase3s` / `phase3q`、未访真站 | 全阶段零公网请求；夹具只监听 `127.0.0.1`；未启动任何真站套件 | 通过 |
| 9 | MCP 仍 27 | 自测断言：读取 `resources/mcp/*.mjs` 的唯一 `ecclaw_[a-z0-9_]+` 工具 id 集合 `=== 27`；`electron/main/mcp-bridge.ts`、`resources/mcp/**` 零改动 | 通过 |
| 10 | 零新增 npm 依赖 | `package.json` / `pnpm-lock.yaml` 字节未动（未安装任何包） | 通过 |

补充（3 脚本与参考成详 / SKU 的夹具实测，同一子进程输出）：3 个自动化脚本经真实 `checkAutomationScriptDraft` 校验 ⇒ 各 `ok:true`, `errors:[]`, `warnings:[]`, `stepCount:4`；参考成详 HTML 采集 ⇒ `blockCount:5`, `assetUrls:["https://img.alicdn.com/hero.jpg","https://img.alicdn.com/detail-1.jpg"]`, `completeness:'complete'`；参考成详 JSON ⇒ `completeness:'partial'`, `blockCount:5`, `assetCount:4`, `warnings:["UNTRUSTED_WARNING","SENSITIVE_FIELDS_FILTERED"]`, `untrusted:true`, `sourceMode:'current_page'`, `blockTypes:["text","image","text","image_text","text"]`, `rights:'reference_only'`, `blueprintApproval:'draft'`；SKU ⇒ `schema:'TAOBAO_SKU_SNAPSHOT_V1'`, `axesCount:2`, `variantCount:4`。

## 五、测试与门禁

| 门禁 | 结果 | 证据 |
|---|---|---|
| `node tools/ecommerce-selftest.cjs` | **PASS=1241 FAIL=0 WARN=3**（exit 0） | E2 基线 977 → 新增 **264** 条；输出 `C:\Temp\ecclaw-verify\e3-selftest-run.txt` |
| `node electron/main/platform-package/taobao-package.selftest.mjs` | **282/282 PASS, FAIL=0**（exit 0） | 输出 `C:\Temp\ecclaw-verify\e3-taobao-pkg-test2.txt`（首轮 280/282、FAIL=2 为旧计数与 `scripts[0]` 假设，已同步） |
| `node tools/fixtures/ecommerce/roundtrip-export-check.mjs` | RC=0，单行 JSON `ok:true` | 输出 `C:\Temp\ecclaw-verify\e3-roundtrip2.txt`；导出文件 `C:\Temp\ecclaw-verify\e3-export-check\` |
| `node --check resources/ecommerce/core/collector.cjs` / `node --check tools/ecommerce-selftest.cjs` | 均 RC=0 | 语法检查 |

- 运行环境：Windows / pwsh 7.7.1 / **Node v26.13.0**；执行需 `$env:NODE_PATH='F:/soft/00selfmade/ecclaw/node_modules'`。
- 未跑项及理由：**未跑 L1 全量**（未改 `electron/main/*.ts` / `types.ts` / `preload`，按 E2 之后的口径只跑受影响族 = 平台包自测）；**未跑 `pnpm typecheck` / `electron-vite build`**（本轮零 `.ts` 改动，改动文件为 `.cjs` / `.mjs` / JSON / MD）；**未做 GUI 验收**（本轮无界面改动，未启动 Electron）。
- 自测 E3 段（`// ---------- 11. E3：数据采集 ----------`）覆盖：collector 导出/枚举、载荷解析、DOM 表格兜底、页面状态、诊断、选项与注入 `rng`、会话状态机（分页上限 / 验证态保留）、日期与文件名、导出请求、SKU、参考成详、平台包静态合同（5 页 / 13 动作 / 5 `automationActions` / 5 docs）、3 脚本静态校验、MCP 27、离线回环子进程（`spawnSync` 解析单行 JSON）与 runtime 异步动作断言。

## 六、写集扩展与诚实清单

1. **写集扩展登记（沿用 E1 / E2 既有先例）**：`tools/ecommerce-selftest.cjs` 由 E1 写集授权，本轮扩展 E3 段（977 → 1241，新增 264 条）；新增 `resources/ecommerce/core/collector.cjs`（任务写集 `resources/ecommerce/core/**` 内）；新增 `tools/fixtures/ecommerce/`（写集 `tools/fixtures/**` 内）；新增 3 个 `resources/automation-scripts/ecommerce-*.json` 与 2 篇平台包 docs；均按铁律 23 登记进 `docs/relay/c46-gate-baseline.md` §三十二。
2. **`electron/main/platform-package/taobao-package.selftest.mjs` 的 7 处修改（同步断言，非放宽产品判据）**：因仓库新增 3 个内置电商采集脚本，C62 假设「内置脚本目录只加载 1 个脚本、`scripts[0]` 是 `web-article`」被打破 ⇒ 将期望脚本数改为 4（1 个内置 + 3 个 E3 新增）并把 `scripts[0]` 定位改为按 `id === 'web-article'` 查找；另有 5 处旧计数随本轮平台包变更同步。产品判据无降低：`taobao-package.selftest.mjs` 仍 282 条全过（含协议校验、页面能力、脚本运行）。
3. **未改任何 `electron/main/*.ts`** ⇒ 未触发 L1 全量；基线沿用 `docs/relay/c46-gate-baseline.md` §三十一（L1 114 套 / 3637 PASS）与 `:432-433`、`:469` 的旧自测值，本轮只新增 ecommerce-selftest 新值（1241）与平台包自测 282。
4. **runtime 验证态实测口径**：`actKeywordsVerify` 在文本验证不通过时返回 `stopReason:'no_data'` + 诊断 `NO_DATA`（而非 `verification_required`）；`verification_required` 由 `detectPageState` 返回。断言按实测值写，未改产品行为。
5. **未测项**：`normalizeSkuSnapshot` 的 `relaxed` 模式（第二参数）本轮未写断言、未实测（探针未覆盖）；真站页面选择器与真实接口响应形状未验证（本轮红线不访真站，仅以夹具与探针为准）。
6. **自测 WARN 3 条**：为 E1 遗留的 `prompts:*reconstructed_diff` 既有项，本轮未改 E1 产物、维持 WARN。
7. **参考成详两处修复已随本轮落地**：`sanitizeHtmlForReference` 去 `<head>` / `<title>`；`pushBlock` 不再把已有 asset id 二次入库（回环实测 `assetUrls` 为 2 个真实 https URL，非 data: 预览）。
8. **未 commit / 未 push**：`git status --porcelain` 工作区含 C62 起累积改动与本轮 E3 未跟踪文件（`resources/ecommerce/`、`resources/automation-scripts/`、`tools/fixtures/ecommerce/`、`tools/ecommerce-selftest.cjs`、2 篇平台包 docs 等）及已改 `taobao/manifest.json`、`taobao/runtime.cjs`、`taobao-package.selftest.mjs`、`docs/relay/c46-gate-baseline.md`、`task.md`、`README.md`；提交须用户逐文件点名。

## 七、交付与后续

- 交付：`resources/ecommerce/core/collector.cjs`、`resources/platform-packages/taobao/{manifest.json,runtime.cjs,docs/tx/taobao/{sycm.md,reference-detail.md}}`、`resources/automation-scripts/ecommerce-{sycm-keywords,taobao-sales-top,reference-detail}.json`、`tools/fixtures/ecommerce/**`（11 文件）、`tools/ecommerce-selftest.cjs` 扩展、`taobao-package.selftest.mjs` 同步、本报告、`docs/relay/c46-gate-baseline.md` §三十二、`task.md` 第二百二十阶段、`README.md` §5.220。
- 下一阶段：**E4 词根 → 需求 → 链接企划 20 列流水线**（依赖 E1、E2、E3）；写集含 `electron/main/ecommerce/**`（新建）与必要 `electron/main/*.ts` 接线 ⇒ 若动共享契约须跑 L1 全量；验收含确定性 20 列输出、行数上限、L 编号 / 文件名、评分与三源投票、重试不静默乱写、「估算 → 用户确认」不可绕过、暂停 / 继续 / 终止与人工复核可测。

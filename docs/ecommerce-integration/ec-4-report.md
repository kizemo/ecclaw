# E4 阶段报告：词根 → 需求 → 链接企划 20 列流水线（2026-12-22）

> 阶段：E4（依赖 E1、E2、E3，均已验收）。写集：`electron/main/ecommerce/**`（新建）、`resources/ecommerce/core/**`、`tools/fixtures/ecommerce/**`、`tools/ecommerce-selftest.cjs`（E1 先例扩展，见 §六.1）、本报告、`docs/relay/c46-gate-baseline.md`、`task.md`、`README.md`。
> 策略决定：**不接线渲染层 IPC**（属 E6），**本轮未改 `electron/main/host-service.ts` / `platform-actions.ts` / `electron/main/index.ts` / `electron/preload/**` / `electron/shared/types.ts`**；因新增 `electron/main/ecommerce/*.ts`，收尾已实跑 `npx electron-vite build`（RC=0）与 `pnpm typecheck`（RC=0）；**未触发 L1 全量**（未改共享契约面）。`package.json` / `pnpm-lock.yaml` 字节未动（零新增 npm 依赖）；**未 commit / 未 push**。
> 红线：不接 shaozhuangai.com 任何接口 / 账号 / 积分 / 授权 / 计费；不用「少壮AI」「三阶引擎」「Sower Work」作产品名；**未发起真实付费模型外呼、未访真站**——全部模型调用走 mock（`callModel` 注入 / `fetchImpl` 注入），验证只走本地夹具；探针与临时产物只写 `C:\Temp\ecclaw-verify\`。

## 一、目标

把「上传两表 → 词根 / 需求分析 → 固定 20 列链接上架清单 → 人工复核 → 导出」做成 ecclaw 内可运行的流水线：

1. 两表（词根需求表 + 市场排行表）经 `parseTable` 自动识别工作表 / 列名 / 空行 / 重复行；
2. 三阶段模型流水线（词根拆解 `linkmatrix-keyword-root` → 需求分类 `linkmatrix-demand-classify` → 售卖企划 `linkmatrix-selling-brief`），JSON 解析失败 / 结构错类型按次重试，不静默乱写；
3. 「估算 → 用户确认」硬门（估算指纹校验、预算下限校验），确认后才可开任务；
4. 任务状态机 `draft → estimated → running ⇄ paused → reviewing → done / failed / terminated`，支持暂停 / 继续 / 终止；
5. 人工复核：预览分页、更正类目、保留本页 / 排除本页 / 恢复、确认保留并重新编号（`L001…`）；
6. 导出：`save-xlsx` / `save-csv` 请求装配（每段 ≤100 行）；外层输出合同 `EC_LINK_PLAN_V1`（严格 6 顶层键）。

## 二、交付物（盘上回读，2026-12-22）

| 目标 | 字节 | sha256(前16) | 行数 | 说明 |
|---|---:|---|---:|---|
| `resources/ecommerce/core/link-plan.cjs` | 69,430 | `27EDC01811DEC357` | 1,977 | 新增：链接企划纯逻辑（无宿主 API，可直接 `require`） |
| `electron/main/ecommerce/prompts.ts` | 3,812 | `718137F4ABE81C7B` | 107 | 新增：提示词白名单加载（`index.json` + sha256 + 路径穿越防护）+ `buildMessages` |
| `electron/main/ecommerce/model-client.ts` | 11,374 | `7408026C4B88C2C6` | 313 | 新增：模型配置读取、严格 JSON 解析、`unifiedTextJson`（重试 + warnings）、HTTP 传输（OpenAI 兼容 / Anthropic） |
| `electron/main/ecommerce/link-plan-runner.ts` | 13,519 | `F849015D35B3DE0E` | 406 | 新增：任务落盘（原子写）、估算 / 确认 / 运行 / 暂停 / 恢复 / 终止 / 复核 / 导出 / 输出装配 |
| `tools/fixtures/ecommerce/e4-fixtures-build.mjs` | 3,091 | `2DE7F442C8E0D5B3` | — | 新增：自造两表夹具生成脚本 |
| `tools/fixtures/ecommerce/e4-word-roots.xlsx` | 1,780 | `6C45D1796AF163A5` | — | 夹具：工作表「关键词词根」，列 `关键词, 搜索人气` |
| `tools/fixtures/ecommerce/e4-market-rank.xlsx` | 2,119 | `A99447DFDFBBF3B8` | — | 夹具：工作表「市场排行」14 列 |
| `tools/fixtures/ecommerce/e4-plan-e2e.mjs` | 21,310 | `AA2BC879FF7817BE` | — | 新增：mock 端到端脚本（提示词 / 模型 / 门禁 / 状态机 / 复核 / 导出 / 确定性 / 夹具解析） |
| `tools/ecommerce-selftest.cjs` | 107,785 | `3C6C467C43A6FE31` | — | 新增 §12 E4 段（+124 条断言，异步链 `runE3Runtime().then(runE4).then(finish)`） |

`resources/skills/ecommerce-link-planning/SKILL.md` **本轮未改**（12,602 B / `51C849DFBC4043AD`）；E2 版本已逐字包含三源投票 35/35/30 + 支持度 >50% 与 20 列 schema，E4 运行器按该技能与 E1 提示词执行。

## 三、接线与机制

- **纯逻辑核心 `resources/ecommerce/core/link-plan.cjs`**（导出面 41 项，`Object.freeze`）：
  - 常量：`PLAN_CORE_VERSION='E4_LINK_PLAN_V1'`、`JOB_SCHEMA='EC_LINK_PLAN_JOB_V1'`、`EXPORT_SCHEMA_VERSION='EC_LINK_PLAN_V1'`、`JOB_STATUSES`（8 态）、`TRANSITIONS`、`DEMAND_TYPES`（8 类：品类/属性/人群/功能/场景/风格/品牌/定制）、`LIMITS={pageRows:100, segmentRows:100, maxRows:100, allRows:20000}`、`CATEGORY_VOTE={weights:{pageCategory:35,hotWordCategory:35,userCategory:30}, threshold:50}`、`DEFAULTS={keywordBatchSize:20, classifyBatchSize:40, briefBatchSize:4, retries:2}`、`COLUMNS`（20 列，取自 `linkmatrix.cjs`，首列 `链接编号`、末列 `数据状态`）、`PROMPT_IDS`（`linkmatrix-keyword-root` / `linkmatrix-demand-classify` / `linkmatrix-selling-brief`）。
  - 校验：`parseTable`（表头扫描 / 空行 / 重复保留搜索人气最大值 / 计数 `{total,empty,duplicate,kept}`；错误码 `TABLE_EMPTY` / `TABLE_HEADER_INVALID`）、`parseModelJson`（剥 ```json 围栏 / 提取嵌入 JSON；非法 → `MODEL_OUTPUT_INVALID`）、`normalizeDemandType(s)`（别名归一 + 去重；非法 → `DEMAND_TYPE_INVALID`）、`validateKeywordRootMap` / `validateDemandClassifyMap` / `validateSellingBriefMap`（缺键 `MODEL_MISSING_KEY`、错类型 `MODEL_WRONG_TYPE`）。
  - 三源类目投票：`resolveCategoryVote` 候选 = `candidateOverride || userCategory || pageCategory || hotWordCategory`；支持率 = 已提供来源中匹配权重和 / 已提供来源权重和 × 100；**严格 >50 才 `thresholdMet`**（正好 50 为 false）；`applyCategoryVoteToRoots` 把未获支持的「品类」根降级为「场景」并记 `downgraded`。
  - 状态机与门：`createJob`（空类目 `CATEGORY_INVALID`；非法 jobId `JOB_ID_INVALID`；非空但 assess 无效类目放行并记 `categoryAssessment`，供复核阶段更正）、`estimateJob`（生成 `estimateFingerprint` + 预计调用次数）、`confirmBudget`（错误序：状态非 `estimated` → `INVALID_TRANSITION`；未 `confirmedByUser===true` → `CONFIRMATION_REQUIRED`；指纹不符 → `ESTIMATE_MISMATCH`；预算低于估算 → `BUDGET_BELOW_ESTIMATE`；默认上限 `max(est*2, est+1)`）、`startJob` / `pauseJob` / `resumeJob` / `terminateJob` / `failJob`。
  - 运行：`runJob` 内完成批次、重试（次数 = `options.retries+1`）、预算计数（超额 → `BUDGET_EXCEEDED`）、`control.paused/terminated` 在阶段与模型调用前检查；模型 / 业务失败不抛、写 `status='failed'` 并返回 `{ok:false,outcome:'failed',error:{code,message,stage,attempts},job}`；暂停续跑以 `work.keywordRoots` 跳过已完成阶段，不重调关键词阶段；生成 20 列行由 E1 `linkmatrix.cjs` 的 `prepareDemandCandidates` / `preparePlan` / `generate` 完成（含评分与优先级），核心只做合同排序与行数上限（`enforceRowLimits`）。
  - 人工复核与导出：`previewReview`（分页每页 100）、`reviewCorrectCategory`（仅当前类目无效或已有更正记录时允许改；合法类目透传 `category_valid`）、`reviewKeepPage` / `reviewExcludePage` / `reviewRestorePage`（互斥冲突 `PAGE_STATE_CONFLICT`；未排除恢复 `PAGE_NOT_EXCLUDED`）、`reviewConfirmKeep`（保留行重编号 `L001…`、重建 `sheets`、置 `done`、`manualReview.confirmedKeep=true`；全排除 `NO_ROWS_LEFT`）、`buildExportRequests`（未 `done` 或未确认 → `EXPORT_NOT_CONFIRMED`；格式非法 → `EXPORT_FORMAT_INVALID`，**格式校验先于状态校验**；xlsx 每 100 行拆 sheet：`链接上架清单` / `链接上架清单_2`；csv 每 100 行拆表）、`toPlanOutput`（严格 6 顶层键 `schemaVersion/budget/manualReview/businessConstraints/columns/rows`，`budget` 4 键、`manualReview` 4 键，与 SKILL.md JSON Schema 一致）、`serializeJob` / `deserializeJob`（`JOB_SCHEMA_INVALID` / `JOB_JSON_INVALID`）。
- **提示词适配 `electron/main/ecommerce/prompts.ts`**：仅允许 3 个链接企划提示词 id（`isLinkPromptId` / `loadLinkPrompt`），从 `resources/ecommerce/prompts/index.json` 查文件并校验 sha256；拒绝路径穿越与未登记 id（`PROMPT_NOT_ALLOWED`）；`buildMessages` 输出 `system`（提示词原文）+ `user`（业务输入 JSON），不改 E1 提示词文件、不拼 role 文本。
- **模型适配 `electron/main/ecommerce/model-client.ts`**：`readModelConfig` 读取 `agents.defaults.model.primary` 与 `models.providers.<id>.{baseUrl,apiKey,api}`（错误码 `MODEL_CONFIG_MISSING` / `MODEL_CONFIG_INVALID` / `MODEL_CONFIG_NOT_CONFIGURED` / `PROVIDER_INVALID`），不回传 apiKey；`parseStrictJson`；`unifiedTextJson` 带重试与 warnings、耗尽抛带 `code/attempts` 的 `ModelError`；HTTP 错误仅含状态码（实测 `模型接口返回 HTTP 401`，断言不回显 Key）；`createChatTransport` 支持 OpenAI 兼容 `/chat/completions` 与 Anthropic `/v1/messages`。
- **落盘运行器 `electron/main/ecommerce/link-plan-runner.ts`**：默认任务目录 `defaultJobsDir() = <paths.openclawStateDir()>/ecommerce/jobs`（与计划 `openclaw/.openclaw/ecommerce/jobs/<jobId>.json` 一致）；`loadLinkPlanCore(ecommerceDir?)` 用 `createRequire(path.join(dir,'ecclaw-anchor.cjs'))` 按绝对路径加载核心并缓存；`jobFilePath` 校验 jobId 防穿越；`writeJobAtomic` 原子写；导出 `createPersistedJob` / `readPersistedJob` / `listPersistedJobs` / `estimatePersistedJob` / `confirmPersistedBudget(options, jobId, confirmation)`（3 参数，`now` 走 options）/ `startPersistedJob` / `runPersistedJob` / `pausePersistedJob` / `resumePersistedJob` / `terminatePersistedJob` / `previewPersistedJob` / `correctPersistedCategory` / `keepPersistedPage` / `excludePersistedPage` / `restorePersistedPage` / `confirmPersistedKeep` / `exportPersistedJob` / `planOutputOfPersistedJob`；`resolveCallModel` 优先使用注入的 `callModel`，否则走 `createChatTransport`（可注入 `fetchImpl` 供离线测试）。
- **未触碰**：`electron/main/host-service.ts`、`electron/main/platform-actions.ts`、`electron/main/index.ts`、`electron/preload/**`、`electron/shared/types.ts`、`resources/mcp/**`（均为本轮零改动；工作区中它们显示 `M` 属 C62–C77 之前累积改动）、`resources/skills/**`、`resources/ecommerce/prompts/**`。

## 四、Y4 验收判据逐条

| # | 判据（`task.md` E4 行） | 证据（实测） | 结论 |
|---|---|---|---|
| 1 | 夹具两表 → 确定性 20 列输出，列顺序 / 数量 / 字段映射正确 | 夹具 `e4-word-roots.xlsx`（sheet「关键词词根」，列 `关键词, 搜索人气`）与 `e4-market-rank.xlsx`（sheet「市场排行」14 列）由 `e4-fixtures-build.mjs` 自造并回读；e2e `parseTable` 计数 `{total:6, empty:0, duplicate:1, kept:5}`；e2e `determinism:true`（同输入两次运行输出相等）；e2e 任务 5 行 × 20 列、`rowKeysMatchColumns:true`、首行 `L001` 末行 `L005`、表头首列 `链接编号`；xlsx 回读 `20 列 / 5 行 / 首格 L001 / 末格 L005` | 通过 |
| 2 | 行数上限（前 100、每段 ≤100、单任务 ≤20,000）与 L 编号 / 文件名通过 | selftest 12.8：`enforceRowLimits` 超 100 / 超 20,000 拒绝；合成 250 行任务复核预览 3 页（100 + 100 + 50），确认保留后 150 行重编号 `L001…L150`、2 个 sheet（100 + 50）、20 列；导出请求 xlsx 2 sheet / csv 2 表各 ≤100 行；e2e `fileName:'保温杯_5条链接上架清单_AI'`、`xlsxFileName:'保温杯_5条链接上架清单_AI.xlsx'` 且盘上可回读；e2e `L001…L005` 零填充 | 通过 |
| 3 | 评分数值对照 E1 单测；三源类目投票与阈值生效 | 评分与优先级由 E1 `linkmatrix.cjs`（`prepareDemandCandidates` / `preparePlan` / `generate`）产出，E1 的评分数值断言在同一次自测中保持 PASS；生成行含 `优先级分数` 列（e2e 行键与 CSV 表头均含该列）。三源投票 selftest 12.2 共 7 用例：三源一致 100/100 true；`page='水杯', user='保温杯'` → 30/65 = 46.15 false；`page='保温杯', hot='水杯'` → 35/70 = 50 false；仅 user → 30/30 = 100 true；空源 totalWeight 0 false；`candidateOverride='水杯'` → 35/65 = 53.85 true；品类根未获支持降级为「场景」并记 `downgraded`、获支持保持「品类」 | 通过 |
| 4 | 模型输出非法 JSON / 错类型 → 重试与失败语义（不静默乱写）；mock 模型完成端到端 | selftest 12.5：`parseModelJson` 4 种非法输入均 `MODEL_OUTPUT_INVALID`；三种 `validate*` 覆盖 `MODEL_MISSING_KEY` / `MODEL_WRONG_TYPE` 与合法样例。12.7 运行：非法 JSON 3 次尝试后 `MODEL_OUTPUT_INVALID`；错类型 `MODEL_WRONG_TYPE`；抖动 1 次失败后成功（calls 4 / warnings 1）；预算超额 `BUDGET_EXCEEDED`（stage `briefs`）。e2e mock：`fetchCount:4`、`called:'keyword-root,demand-classify,selling-brief,selling-brief'`、`runOutcome:'reviewing'`、`runOk:true`、`modelCalls:4` | 通过 |
| 5 | 估算确认门不可绕过（无确认不开任务） | selftest 12.6：`draft` 直接确认 `INVALID_TRANSITION`；`confirmedByUser:false` → `CONFIRMATION_REQUIRED`；指纹错 `ESTIMATE_MISMATCH`；预算低于估算 `BUDGET_BELOW_ESTIMATE`；未确认 `startJob` / `runJob` 均 `CONFIRMATION_REQUIRED`；已确认未 start 直接 `runJob` → `INVALID_TRANSITION`；未确认不落库。e2e `gates`：`createdStatus:'draft'`、`estimateModelCalls:5`、`estimateRuntimeCalls:1`、`fingerprintPresent:true`、`startBeforeConfirm:'CONFIRMATION_REQUIRED'`、`confirmFalse:'CONFIRMATION_REQUIRED'`、`confirmFpBad:'ESTIMATE_MISMATCH'`、`runBeforeConfirm:'CONFIRMATION_REQUIRED'`、确认后 `confirmedByUser:true` → `startedStatus:'running'` | 通过 |
| 6 | 暂停 / 继续 / 终止状态流转可测 | selftest 12.7：暂停后状态 `paused`、已完成的 `work.keywordRoots` 保留；恢复后 `resumedStatus:'running'` 且只重调 `demandClassify` + `sellingBrief`、不重调关键词阶段；`control.terminated` 终止为终态。e2e `stream`：`pausedStatus:'paused'`、`resumedStatus:'running'`、`terminatedStatus:'terminated'`、`persistedStatus:'terminated'`、`persistedResultNull:true` | 通过 |
| 7 | 人工复核动作（更正类目 / 排除 / 恢复 / 重新编号）可测 | selftest 12.8：250 行任务预览 `page-2`（`totalPages:3`、`totalRows:250`、`count:100`）；排除 `page-2`、排除态下保留本页 → `PAGE_STATE_CONFLICT`；从已排除态恢复 → `excludedPages` 清空；未排除再恢复 → `PAGE_NOT_EXCLUDED`；未确认导出 → `EXPORT_NOT_CONFIRMED`；确认保留 → 重编号 `L001…L150` 且 `confirmedKeep:true`；全排除 → `NO_ROWS_LEFT`。e2e 复核：`previewPageId:'page-1'` 5 行；排除 `['page-1']`、保留冲突 `PAGE_STATE_CONFLICT`、未确认导出 `EXPORT_NOT_CONFIRMED`、确认后 `status:'done'` 且 `L001,L002,L003,L004,L005`；非法类目 `123` → 人工更正为 `保温杯`：`{"correction":{"badStatus":"reviewing","ok":true,"from":"123","to":"保温杯","persistedCategory":"保温杯","corrections":["123→保温杯"]}}`；合法类目更正透传 `category_valid` | 通过 |
| 8 | 未调用真实付费模型 / 站点；宿主 MCP 工具数仍 27；产出 `docs/ecommerce-integration/ec-4-report.md` | 测试中 `callModel` 与 `fetchImpl` 全为 mock，无网络访问；`resources/mcp/**` 与 `electron/main/mcp-bridge.ts` 本轮未改，自测沿用唯一 `ecclaw_*` 工具 id 集合 = 27 断言（PASS）；本报告已落盘 | 通过 |

## 五、测试与门禁

| 门禁 | 结果 | 证据 |
|---|---|---|
| `node tools/ecommerce-selftest.cjs` | **PASS=1365 FAIL=0 WARN=3**（exit 0） | E3 基线 1241 → 新增 **124** 条；输出 `C:\Temp\ecclaw-verify\e4-selftest-out.txt` |
| `node tools/fixtures/ecommerce/e4-plan-e2e.mjs` | RC=0，单行 JSON `ok:true` | 输出 `C:\Temp\ecclaw-verify\e4-e2e-out.txt`；结果 JSON `C:\Temp\ecclaw-verify\e4-plan-check\e4-plan-e2e-result.json`；任务 / 导出落 `C:\Temp\ecclaw-verify\e4-plan-check\` |
| `node tools/fixtures/ecommerce/e4-fixtures-build.mjs` | RC=0，生成 1,780 B / 2,119 B 夹具 xlsx | `tools/fixtures/ecommerce/e4-word-roots.xlsx`（1,780 B）、`e4-market-rank.xlsx`（2,119 B） |
| `npx electron-vite build` | **RC=0**（built in 264ms） | 新增 `electron/main/ecommerce/*.ts` 纳入构建；输出 `C:\Temp\ecclaw-verify\e4-build-out.txt` |
| `pnpm typecheck` | **RC=0**（`tsc -p tsconfig.node.json` + `tsconfig.web.json`） | 输出 `C:\Temp\ecclaw-verify\e4-typecheck-out.txt` |

- 自测 E4 段（`// ---------- 12. E4：链接企划流水线 ----------`，块 `runE4`）覆盖：12.1 常量 / 导出面 / 接线文件；12.2 三源投票 7 用例与品类降级；12.3 别名与非法类型；12.4 表格解析（表头 / 去重 / 计数 / 错误码 / 空类目 / 坏 jobId）；12.5 模型 JSON 解析与三种结构校验；12.6 状态机与确认门；12.7 运行（3 关键词 mock 跑通、确定性、非法 JSON / 错类型、抖动重试、预算超额、暂停恢复不重调关键词、终止）；12.8 行数上限、250 行合成复核预览 / 排除 / 恢复 / 冲突、确认保留 150 行重编号与 2 sheet、xlsx / csv 分段、全排除、`EC_LINK_PLAN_V1` 形状与 4 键、序列化 / 反序列化；12.9 子进程跑 `e4-plan-e2e.mjs`（`spawnSync`，timeout 120,000 ms，maxBuffer 8 MB）并断言 e2e 全部字段。
- 未跑项及理由：**未跑 L1 全量**（本轮未改 `types.ts` / `preload` / `main/index.ts` 等共享契约面，按 E2 之后口径只跑新增 TS 的 typecheck + electron-vite build）；**未做 GUI 验收**（无界面改动，E6 才接界面）；**未调真实模型、未访真站**（红线，全部 mock）。
- 运行环境：Windows / pwsh 7.7.1 / **Node v26.13.0**。

## 六、写集扩展与诚实清单

1. **写集扩展登记**：`tools/ecommerce-selftest.cjs` 由 E1 写集授权、本轮新增 §12 E4 段（1241 → 1365，+124 条）；新增 `tools/fixtures/ecommerce/e4-{fixtures-build.mjs,plan-e2e.mjs,word-roots.xlsx,market-rank.xlsx}`（写集 `tools/fixtures/**` 内）；新增 `resources/ecommerce/core/link-plan.cjs`（写集 `resources/ecommerce/core/**` 内）；新增 `electron/main/ecommerce/{prompts.ts,model-client.ts,link-plan-runner.ts}`（写集 `electron/main/ecommerce/**` 新建内）；均登记进 `docs/relay/c46-gate-baseline.md` §三十三。
2. **本轮修复的三处缺陷（均为自测 / 脚本侧，非产品语义放宽）**：
   - `link-plan.cjs` 模块导出面漏了 `normalizeDemandTypes`（函数已实现，`module.exports` 漏列）→ 已补入导出并在自测断言中使用；
   - selftest `e4.vote.candidate_override` 期望值写错：候选优先取 `user='保温杯'`、候选覆盖为 `水杯` 后匹配 `page='水杯'` 35/65 = 53.85 ⇒ `thresholdMet:true`（原断言误写为 `ok===false`）→ 已按实现订正为 `rate:53.85, thresholdMet:true`；
   - selftest `e4.review.restore_page2` / `restore_not_excluded` 误对未排除的原始任务调用 `reviewRestorePage` → 改为对已排除 `page-2` 的任务（`lpExcl2.job`）调用恢复；二次恢复才断言 `PAGE_NOT_EXCLUDED`。
   - e2e 脚本曾因末尾同时挂 `main().catch(...)` 与 `main().then(...)` 造成两个 `main()` 并发写同一任务文件（现象：`confirmBudget 需要状态 estimated，当前状态 running`）→ 已删除重复入口，只保留 `main().then(finish, errHandler)`；e2e 由此转绿。
3. **`buildExportRequests` 校验顺序说明**：实现先校验格式再校验状态，故 `reviewing` 状态传 `'pdf'` 返回 `EXPORT_FORMAT_INVALID`（`EXPORT_NOT_CONFIRMED` 的断言用 `'xlsx'` 单独验证）。selftest 的格式非法断言兼容两种取值，属记录口径而非放宽判据。
4. **评分口径说明**：E4 核心不另写评分公式，直接复用 E1 的 `linkmatrix.cjs`（评分权重与对数封顶等数值断言在 E1 段、同一次自测中 PASS）；E4 段新增的是三源投票 / 降级 / 阈值断言与生成的 20 列行（含 `优先级分数`）。
5. **`e4-plan-e2e.mjs` 与 `e4-fixtures-build.mjs` 的 Node 模块警告**：动态 import TS 时 Node 会向 stderr 打 `MODULE_TYPELESS_PACKAGE_JSON` 等 warning，不影响 stdout 单行 JSON；自测取 stdout 中最后一行以 `{` 开头的文本解析。
6. **`resources/skills/ecommerce-link-planning/SKILL.md` 未改**：E2 版本已完整包含三源投票、20 列 schema、人工复核四动作与预算确认规则；若后续需要写入 runner 命令 / 落盘目录细节可在 E6 或文档阶段补充。
7. **自测 WARN 3 条**：为 E1 遗留 `prompts:*reconstructed_diff` 既有项，本轮未改 E1 产物、维持 WARN。
8. **未 commit / 未 push**：工作区含 C62 起累积改动；本轮新增 / 改动文件 = `resources/ecommerce/core/link-plan.cjs`（新）、`electron/main/ecommerce/prompts.ts`（新）、`electron/main/ecommerce/model-client.ts`（新）、`electron/main/ecommerce/link-plan-runner.ts`（新）、`tools/fixtures/ecommerce/e4-fixtures-build.mjs`（新）、`tools/fixtures/ecommerce/e4-plan-e2e.mjs`（新）、`tools/fixtures/ecommerce/e4-word-roots.xlsx`（新）、`tools/fixtures/ecommerce/e4-market-rank.xlsx`（新）、`tools/ecommerce-selftest.cjs`、`docs/ecommerce-integration/ec-4-report.md`（新）、`docs/relay/c46-gate-baseline.md`、`task.md`、`README.md`；`handoff-ecclaw-ecommerce-e4-2026-12-22.md` gitignored 不入库；提交须逐文件点名（禁 `git add -A` / `git add .`）。

## 七、交付与后续

- 交付：`resources/ecommerce/core/link-plan.cjs`、`electron/main/ecommerce/{prompts.ts,model-client.ts,link-plan-runner.ts}`、`tools/fixtures/ecommerce/e4-*`（4 文件）、`tools/ecommerce-selftest.cjs` 扩展、本报告、`docs/relay/c46-gate-baseline.md` §三十三、`task.md` 第二百二十一阶段、`README.md` §5.221。
- 下一阶段：**E5 创作工作流**（图像 / 详情 / 视频 / 知识库 / 事实护栏 / OCR，依赖 E1、E2；OCR 与 ffmpeg.wasm 已获批落地）；或按依赖推进 **E6 电商工具箱原生界面与画布/文件库集成**（依赖 E3、E4、E5，负责把 E4 运行器接进 `electron/main/*.ts` IPC、`electron/preload`、`src/views/**` 并做沙箱 GUI e2e）。

# E10 交付报告：采集联动工作流（2026-12-24）

> 计划单一真源：`docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md` §E10 / §10（验收判据 Y10）。
> 下游台账：`docs/relay/c46-gate-baseline.md` §四十二、`task.md` 第二百三十阶段、仓库根 `handoff-ecclaw-ecommerce-e10-2026-12-23.md`（gitignored）。
> 红线：不接任何官网；零真站 / 零真实外呼；不新增 npm 依赖（`package.json` / `pnpm-lock.yaml` 字节未动）；MCP 工具仍 27；未 commit / 未 push。

## 一、交付物（盘上回读，2026-12-24）

| 文件 | 字节 | sha256(前16) | 说明 |
|---|---:|---|---|
| `electron/main/ecommerce/workflows/workflow-core.ts` | 20,102 | `E2C8A7BA4B678E70` | **新增**：纯逻辑状态机（`SCHEMA=EC_WORKFLOW_V1` / `STAGES` 5 / `STATUSES` 7 / `GATES` 3；`createWorkflow` / `startWorkflow` / `startStage` / `completeStage` / `failStage` / `requestGate` / `confirmGate` / `pauseWorkflow` / `resumeWorkflow` / `terminateWorkflow` / `allowedActions` / `pendingGate` / `replayEvents` / `verifyReplay` / `assertNotTerminal` / `errorInfo`） |
| `electron/main/ecommerce/workflows/workflow-runner.ts` | 20,626 | `BCA57BC583074631` | **新增**：主进程运行器（`createWorkflow` / `advanceWorkflow` / `runWorkflow` / `loadWorkflow` / `saveWorkflow` / `listWorkflows` / `readWorkflowEvents` / `validateWorkflowId` / `extractKeywordsFromRows` / `defaultWorkflowsDir`；落盘 `<id>.json` + `<id>.events.jsonl` 只追加） |
| `electron/main/ecommerce/workflows/workflow-panel.ts` | 6,772 | `02B467338FC5FD7E` | **新增**：面板 IPC 落地层（11 个 `workflow*` 导出，失败一律 `{ok:false,code,message}`） |
| `electron/main/ecommerce/workflows/workflow-core.selftest.mjs` | 15,666 | `79F3828E4243C882` | **新增**：纯逻辑自测 132 检查 / 0 失败 / RC=0 |
| `src/views/EcommerceWorkflows.tsx` | 23,907 | `9262151506DB66E3` | **新增**：第七页签「联动工作流」面板（本地窄类型直接调 `window.ecclaw.ecommerce.workflow*`；不改 `src/api.ts` / `src/styles.css`） |
| `src/views/Ecommerce.tsx` | 27,881 | `548A7316884EF627` | 扩展：tab union 加 `'workflow'` + 按钮 `ec-tab-workflow`「联动工作流」+ `<EcommerceWorkflows />` |
| `resources/skills/ecommerce-workflow/SKILL.md` | 3,839 | `DDFA3940EDD31050` | **新增**：Agent 入口技能文档 |
| `tools/suites/phase200-ecommerce-workflow-ui-e2e.cjs` | 24,207 | `FB702D8A818C6B50` | **新增**：沙箱 GUI e2e（CDP 9274 + 隔离 profile；20 断言，实跑 PASS=20 / FAIL=0 / SKIP=0） |
| `tools/ecommerce-selftest.cjs` | 136,751 | `C510D97F18975BBF` | 扩展：新增 `runE10`（spawn `workflow-core.selftest.mjs`；5 文件存在校验 + 禁词零命中；断言 1481→1486） |
| `tools/run-gui-suites.cjs` | 70,006 | `F896C31E735BDCF8` | 扩展：`SELF` 表登记 `phase200-ecommerce-workflow-ui` |
| `electron/shared/types.ts` | 97,736 | `9154B5BC1C50579A` | 扩展：`EcommerceWorkflowMeta` / `EcommerceWorkflowSummary` / `EcommerceWorkflowOutcome` + `EcclawApi.ecommerce.workflow*` 11 方法 |
| `electron/preload/index.ts` | 44,195 | `BD34D01A7C0D3531` | 扩展：11 条 `ipcRenderer.invoke('ecommerce:workflow-*')` |
| `electron/main/index.ts` | 58,260 | `ED821D610C1EE4F8` | 扩展：11 条 `ipcMain.handle('ecommerce:workflow-*')`（不进 MCP） |
| `docs/ecommerce-integration/ec-10-report.md` | 本文件 | — | **新增**：本报告 |

未改且字节冻结：`package.json` 1,242 B `19527EE8EFAD7FDE`、`pnpm-lock.yaml` 159,845 B `14B2D8F40BCDB4D2`；`src/styles.css` 102,737 B `53D96D977313685D`、`src/api.ts` 6,063 B `60E53822A9A73ACD` 未改（新面板复用既有 `ecom-*` 样式类/内联布局）。

## 二、机制（E10）

- **联动对象全部是 ecclaw 自己的产物与本地存储**：采集结果文件（`collect-jobs/<id>.json`）→ 链接企划清单（`ecommerce/jobs/<planJobId>.json`）→ 人工复核 → 发布队列（`ecommerce/searchpush/state.json` 的批次）。不实现 SW 插件打包/授权/跨插件联动；界面/文案不含产品名禁词。
- **状态机**：5 阶段 `ingest 采集结果接入 → organize 整理去重 → plan 生成链接企划 → review 人工复核 → queue 进入发布队列`；7 状态 `draft / running / paused / awaiting_confirm / done / failed / terminated`。
- **三道人工确认门**（落实「未确认不写」）：
  1. `budget` 确认链接企划预算：确认前企划仅落盘 `status=estimated`；确认后 `linkPlanConfirm(confirmedByUser:true)` → `linkPlanStart` → `linkPlanRun`。
  2. `review` 人工复核并确认保留：确认后调 `linkPlanConfirmKeep`，企划转 `done`。
  3. `queue` 确认写入发布队列：确认后才调 `searchpushSaveBatch`（mode/ids/images/maxPerItem），写本地发布队列 `state.json`，`artifacts` 记 `queueBatchId` / `queueShop`。
- **落盘与事件流**：`<openclawStateDir>/ecommerce/workflows/<id>.json`（`EC_WORKFLOW_V1`）+ `<id>.events.jsonl`（只追加；`seq` 严格递增；类型含 `created / started / stage-start / stage-done / stage-failed / confirm-requested / confirmed / paused / resumed / terminated / completed`）。`verifyReplay` 由事件流复算状态与阶段，界面 `ecw-replay` 展示「回放一致」。
- **断点/暂停/终止**：`paused` 可恢复；若暂停时挂着确认门，恢复为 `awaiting_confirm` 否则回 `running`；终态（done/terminated/failed）再调 run/advance 抛 `WF_STATUS_INVALID` 且事件流不增。
- **关键词整理**：从采集行按关键词列名（`商品关键词/搜索关键词/关键词/搜索词/热词/核心词` 等）提取 → 去重 → 上限 2000；空则阶段失败 `WF_KEYWORDS_EMPTY`。
- **离线确定性**：不调用模型、零外呼；采集读本地文件；链接企划在测试/演练下走 `ECCLAW_LINKPLAN_FIXTURE=1` 离线夹具驱动；发布队列只登记本地状态（不触达真站/千牛）。
- **首版范围**（计划 §10 默认裁决）：只覆盖「采集 → 链接企划 → 发布队列」主链；清理与回查仍走 E7 写操作票据流程，不纳入本工作流。

## 三、验收（Y10 对照）

| Y10 判据 | 实测落点（`phase200`） |
|---|---|
| 采集结果一键进入整理 | 新建并运行「E10联动主链」（采集任务 `collect-e10`，3 行含 1 重复）→ `ingest done` / `organize done`，关键词去重后 `keywordsCount=2`，停在预算确认门 |
| 生成链接企划 | 预算门 payload 含 `planJobId` / `planStatus=estimated` / `keywordsCount=2` / `estimate` 键；确认后企划运行至 `reviewing`（`plan done` / `review running`），工作流文件 `EC_WORKFLOW_V1` |
| 人工复核 | 复核确认后企划定稿 `status=done`（界面 `ecw-plan-status=done`），停在发布队列确认门 |
| 进入发布队列 | 队列门填 `mode=specified / ids=7001001 / images=3 / maxPerItem=1` 并确认 → 工作流 `done`，`artifacts.queueBatchId=b-1798071772473-ihn`、`queueShop=shop-default`；本地 `state.json` 对应批次 `{mode:'specified', ids:['7001001'], images:3, maxPerItem:1}`、`currentShop=shop-default` |
| 断点续跑 / 暂停 / 终止可测 | 第二条「暂停恢复链」：`pause → paused`、`resume → awaiting_confirm（回到预算门）`、`terminate → terminated`；终态再点运行提示 `[WF_STATUS_INVALID] 当前状态不可推进：已终止`，事件流行数 11→11 不增 |
| 每步事件落盘可回放 | `events.jsonl` 19 行 = UI 事件计数 19 = `wf.events` 长度 19；`seq` 1..19 严格递增；含 `created/started/stage-done/confirm-requested/confirmed/completed`，无 `stage-failed`；回放校验「回放一致（19 条事件，末 seq 19）」 |
| 未确认不写 | 预算门/复核门/队列门确认前 `searchpush/state.json` 均不存在；预算门时企划落盘 `status=estimated`；非法队列参数（首轮实测 `images=1`）被拒 `SP_BATCH_INVALID` 且不写批次（阶段失败留痕） |
| 无官网依赖 | CDP Network 捕获非本机 http(s) 请求 **0 条**（总请求 5 条均本机） |
| MCP 工具仍 27 | 未改 `resources/mcp/**` 与 `mcp-bridge.ts`；盘上 `resources/mcp/host-server.mjs` 中 `name: 'ecclaw_` 计数 27；工作流走本地 IPC `ecommerce:workflow-*` |
| 产出 `ec-10-report.md` | 本文件 |

补充验收：重载渲染进程后持久化（两条工作流均可选，第一条 `done` 且事件数仍 19，第二条 `terminated`）；列表刷新可见两条；工作流目录文案指向本地状态目录 `ecommerce/workflows`；元信息 5 阶段 / 7 状态 / 3 道确认门。

## 四、真机 GUI e2e（`phase200-ecommerce-workflow-ui-e2e.cjs`，20/0/0）

沙箱实例（CDP 9274，隔离 profile `C:\Temp\ecclaw-verify\phase200-userdata`），日志 `C:\Temp\ecclaw-verify\runs\2026-12-24T00-22-35-221Z-109864\gui-phase200-ecommerce-workflow-ui-e2e.log`（`gui-summary.txt` 同目录）。

覆盖（13 段 20 断言）：夹具就绪（采集结果文件 3 行 / 1 重复词）→ 沙箱实例 → 活动栏「电商」→ 第七页签「联动工作流」→ 元信息 5/7/3 + 确认门文案 + 目录文案 → 新建并运行到预算门（awaiting_confirm，关键词 2）→ 门 payload 与工作流派生字段 → 未确认不写 → 确认预算到复核门（reviewing）→ 确认复核到队列门（done）→ 队列参数确认 → 工作流 done + 批次落盘 → 事件流 jsonl 一致性 → 回放校验 → 暂停/恢复/终止 + 终态再运行被拒 → 列表两条 → 重载持久化 → 零外呼。

跑批过程（诚实记录）：
1. 第 1 次单跑：阶段 `plan` 失败 `WF_PLAN_CREATE_FAILED`（运行器按 `id` 取新建企划任务编号，而任务编号字段实际为 `jobId`）⇒ 修 `workflow-runner.ts` 改取 `jobId ?? id`，重建后重跑。
2. 第 2 次单跑：阶段 `queue` 失败 `SP_BATCH_INVALID`（每条图文图片数需为 3–9 整数，套件填了 1）⇒ 只改套件参数为 `images=3` 与对应断言（产品规则正确拒收非法参数），重跑。
3. 第 3 次单跑：**PASS=20 / FAIL=0 / SKIP=0**（套件自带 `resetTempDir` 每次跑前清空隔离目录）。

## 五、门禁实测

| 门禁 | 结果 |
|---|---|
| `npx tsc --noEmit -p tsconfig.web.json` | **WEB_RC=0**（无输出） |
| `npx tsc --noEmit -p tsconfig.node.json` | 本轮新增 `workflows/` 文件 **0 错**（过滤 `workflows\` 无输出）；整项目仍非零为 E9 预存 9 处（`report-panel.ts` 8 处 + `report-runner.ts` 1 处，非本轮引入、未触碰 E9 文件） |
| `npx electron-vite build` | **BUILD_RC=0**（out/renderer `index-*.js` 1,799.37 kB；仅既有 `INEFFECTIVE_DYNAMIC_IMPORT` 提示） |
| `node electron/main/ecommerce/workflows/workflow-core.selftest.mjs` | **132 checks / 0 failed / RC=0** |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0） |
| `node tools/ecommerce-selftest.cjs` | **PASS=1486 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`；较 E9 的 1481 新增 5 条 E10 断言） |
| `node tools/run-gui-suites.cjs phase200-ecommerce-workflow-ui` | **PASS=20 FAIL=0 SKIP=0**（跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-24T00-22-35-221Z-109864`） |
| L1 全量 `node tools/run-gui-suites.cjs` | **122 套 · PASS=3969 / FAIL=0 / SKIP=5 · 0 红**（`L1_RC=0`；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-24T00-23-43-195Z-77912`，08:23:43 → 09:04:57 约 41 分钟；健康度 ZERO=0 / 缺段=0 / 豁免=0 / SKIP_HEAVY=0；phase200 行 `PASS=20 FAIL=0 SKIP=0`） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（基线 `runs\2026-12-23T16-24-33-445Z-34292\gui-summary.txt` 121 套 / 3949 PASS / 0 FAIL；本轮 122 套 / 3969 PASS / 0 FAIL；新增红点 0、待单跑复核 0、红点自愈 0；本轮新增套件 1 项 `phase200-ecommerce-workflow-ui-e2e.cjs` PASS=20 FAIL=0；结论行 `扣除「新增红点」后 PASS=3969 FAIL=0`；输出 `C:\Temp\ecclaw-verify\e10-regress-diff.txt` + `.json`） |

## 六、诚实清单（E10）

1. **首版范围**：按计划 §10 默认裁决，只覆盖「采集 → 链接企划 → 发布队列」主链；清理与回查仍走 E7 写操作票据流程，未纳入工作流；不实现 SW 插件打包/授权/跨插件联动。
2. **发布队列为本地状态写入**（离线演练），不触达千牛/真站，不做真实发布；界面沿用既有离线口径。
3. **链接企划在 e2e 中以离线夹具驱动**（`ECCLAW_LINKPLAN_FIXTURE=1`），不调用模型，未接任何官网。
4. **整项目 node 配置类型检查非零来自 E9 预存问题**（9 处），本轮新增 `workflows/` 文件 0 错；web 配置 0 错。
5. **前两轮单跑失败**是真实缺陷（`jobId` 字段名）与套件参数越界（`images=1`）所致，均已修并重跑通过（见 §四）。
6. **共享契约三件套已改**（`types.ts` / `preload/index.ts` / `main/index.ts`），按铁律跑 L1 全量（122 套 / 3969 PASS / 0 FAIL / 5 SKIP / 0 红）+ 差分器（0 新增红点），结果均在 §五。
7. **界面为 DOM 断言**，沙箱 `show:false` 不抢前台，未逐像素肉眼验收。
8. 未 commit / 未 push；零新增 npm 依赖；MCP 仍 27（盘上实测 `ecclaw_*` 27 个）；零新增 MCP server；`handoff-ecclaw-ecommerce-e10-2026-12-23.md` gitignored 不入库。

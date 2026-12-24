# E6c 图像 / 详情工作台 —— 勘察结论与实现设计（2026-12-23）

> 状态：**仅勘察 + 设计，尚未写任何产品代码**（本轮工具调用预算耗尽，主动落盘）。
> 本文件是下一棒开工的唯一入口；所有行号/字节数均为本轮盘上回读所得，可直接信任。

## 1. 目标（E6c，取自 E6 计划与 E6b handoff）

在 `src/views/Ecommerce.tsx` 的页签外壳内新增第三个页签，承载：

1. 视觉二阶段：3 方案候选（`image-main-options-brief` / `image-detail-options-brief`）→ 选中一个 → 逐张规划（`image-main-role`）→ 运行/暂停/恢复。
2. 详情 5–16 屏编辑：edit / reorder / remove / copy / merge / bind / lock 七种编辑动作 + 批量运行（`image-detail-role`，须先 lock）+ 长图预览。
3. 事实护栏两段式票据：草稿 → 识别（`image-fact-identification`）→ 申请审批 → 批准/拒绝（需 `approvalId` + `confirmedByUser:true`）→ 事件回放。
4. OCR 入口（E5 已落 `resources/ecommerce/core/reference-detail-ocr-core.cjs`，**运行时依赖 vendor tesseract 的 Node 侧识别**）。
5. 图像档案浏览（`archives` 目录的 `listPersistedArchives`）。
6. 画布联动（未勘察：canvas 通道与 `host.*` 接口本轮未读，见 §5）。

红线不变：零真实付费模型外呼、零访真站、零新增 npm 依赖、MCP 恒 27、GUI 全走沙箱。

## 2. 现状事实（本轮盘上回读）

| 文件 | 大小 | 说明 |
|---|---|---|
| `electron/main/ecommerce/creative-runner.ts` | 22,856 B | E5 已交付，**本次要消费的入口** |
| `electron/main/ecommerce/link-plan-panel.ts` | 16,976 B | **E6b 模板**：outcome 风格 `{ok:true,...}` / `{ok:false,code,message}`、`errorOf`、`ECCLAW_LINKPLAN_FIXTURE` + fixtureCallModel |
| `electron/main/ecommerce/collector-runner.ts` | 37,133 B | E6a，已接线 |
| `resources/ecommerce/core/creative-workflow.cjs` | 27,760 B | 视觉/详情状态机真值 |
| `resources/ecommerce/core/fact-guard.cjs` | 8,603 B | 事实护栏真值 |
| `src/views/Ecommerce.tsx` | 25,557 B / 630 行 | 行 16 `useState<'collect' \| 'linkplan'>`；行 22 `ec-tab-collect`；行 30 `ec-tab-linkplan` |
| `src/views/EcommerceLinkPlan.tsx` | 27,081 B / 692 行 | **E6b 模板**：`Job = Record<string, any>`、`adoptJobOutcome`、`clickTestId/setField` 测试 id 命名法 |
| `src/api.ts` | 5,855 B | 顶部先 `import type`，再进 `export type` 块 |
| `electron/shared/types.ts` | 79,016 B / 2,033 行 | E6a/E6b 类型在行 1370–1686；`EcclawApi.ecommerce` 段 1770–1803 |
| `electron/preload/index.ts` | 30,895 B | `ecommerce` 对象：`ipcRenderer.invoke('ecommerce:linkplan-*')` |
| `electron/main/index.ts` | 46,410 B | `ipcMain.handle('ecommerce:collector-*')` 行 672–699；`ecommerce:linkplan-*` 行 702–729 |
| `tools/suites/phase194-ecommerce-linkplan-ui-e2e.cjs` | 22,745 B | **e2e 模板**：沙箱启动 + `waitForCdpTarget` + `check/skip` 台账 + reload 持久化断言 |

`creative-runner.ts` 导出（已逐个读过，参数形态可直接用）：

- 视觉：`createPersistedVisualJob` · `readPersistedVisualJob` · `listPersistedVisualJobs` · `writePersistedVisualJob` · `buildPersistedVisualShortlist`（读 `parsed.shortPlans ?? parsed.plans`）· `selectPersistedVisualPlan` · `planPersistedVisualShots` · `runPersistedVisualShots`（返回 `{ok, job, modelCalls}`）· `pausePersistedVisualJob` · `resumePersistedVisualJob`
- 详情：`createPersistedDetailPlan` · `readPersistedDetailPlan` · `writePersistedDetailPlan` · `editPersistedDetailPlan(action: 'edit'|'reorder'|'remove'|'copy'|'merge'|'bind'|'lock')` · `runPersistedDetailBatch`（**必须已 lock**）· `pausePersistedDetailBatch` · `resumePersistedDetailBatch` · `detailLongPreviewOf`
- 事实护栏：`createPersistedFactDraft` · `readPersistedFactDraft` · `runPersistedFactIdentification` · `requestPersistedFactApproval` · `approvePersistedFacts` · `rejectPersistedFacts` · `replayPersistedApprovalEvents` · `qualityCheckText`
- 知识库：`savePersistedKnowledge` · `loadPersistedKnowledge` · `buildPersistedKnowledgeDraft` · `importPersistedKnowledgeSources` · `injectPersistedKnowledge`
- 档案/视频：`writePersistedArchive` · `listPersistedArchives` · `createPersistedVideoTask` · `readPersistedVideoTask` · `transitionPersistedVideoTask` · `validatePersistedVideoStoryboard` · `listPersistedVideoTasks`

默认落盘目录：`<openclawStateDir>/ecommerce/{jobs,archives,knowledge}`；事件文件 `<state>/ecommerce/events.jsonl`。

核心状态机要点（来自 `e5-workflow-e2e.mjs` 夹具，取舍以此为准）：

- `createVisualJob({jobId, linkId, options:{task:'main-image', ratio:'1:1', language:'中文简体'}})`；`planShots(job, count)` 在未选方案时抛 `PLAN_NOT_SELECTED`。
- 详情最少 5 屏（4 屏被拒，上限 `DETAIL_MAX_SCREENS = 16`）；屏对象 `{id,title,purpose,layout,text}`；`lock` 之前必须先 `bind`（`subjects`/`models` 非空）。
- `approveFacts` 需要 `approvalId` + `confirmedByUser:true`；`qualityCheck` 有 11 条拒收原因。
- `qualityCheckText` 在 runner 侧，`FactGuardError` 在 core 侧。

## 3. 拟定设计（未实施，可直接照做）

### 3.1 新文件

- `electron/main/ecommerce/creative-panel.ts`：仿 `link-plan-panel.ts`，每个 IPC 返回 `{ok:true,...}` 或 `{ok:false,code,message}`；`ECCLAW_CREATIVE_FIXTURE=1` 时用 mock `callModel`（照 `fixtureCallModel` 规则集，覆盖 `image-main-options-brief` / `image-detail-options-brief` / `image-main-role` / `image-detail-role` / `image-fact-identification` 五条提示词），生产路径不动。
- `src/views/EcommerceCreative.tsx`：`data-testid="ec-creative-panel"`，分区 §1 视觉 / §2 详情 / §3 事实 / §4 档案 / §5 OCR。

### 3.2 IPC 通道（建议命名）

`ecommerce:creative-*`，至少：`listJobs` · `createVisual` · `shortlist` · `selectPlan` · `planShots` · `runVisual` · `pauseVisual` · `resumeVisual` · `createDetail` · `editDetail` · `runDetail` · `pauseDetail` · `resumeDetail` · `longPreview` · `factDraft` · `factIdentify` · `factRequestApproval` · `factApprove` · `factReject` · `factReplay` · `qualityCheck` · `listArchives` · `ocrReference`（最后一项见 §5）。

### 3.3 接线三件套

`electron/shared/types.ts`（`EcommerceCreative*` 类型 + `EcclawApi.ecommerce` 方法）→ `electron/preload/index.ts`（`ecommerce` 对象追加 invoke）→ `electron/main/index.ts`（`ipcMain.handle`，紧随行 729 之后）。三者一改即触发 L1 全量口径。

### 3.4 页签

`Ecommerce.tsx` 行 16 的联合类型扩成 `'collect' | 'linkplan' | 'creative'`，在行 30 后加 `data-testid="ec-tab-creative"` 按钮与对应面板分支。

### 3.5 新 e2e

`tools/suites/phase195-ecommerce-creative-ui-e2e.cjs`：照 phase194 结构（CDP 9269 或下一个空闲端口、独立 profile、`launchSandboxInstance` 注入 `ECCLAW_CREATIVE_FIXTURE:'1'`、`resetTempDir(USER_DATA)`、`check/skip` 台账、末尾 reload 持久化断言）。**必须**在 `tools/run-gui-suites.cjs` 的 SELF 表登记。

## 4. 待补勘察（开工前先读，勿凭猜）

1. **OCR 入口承载**：E5 vendor tesseract 在纯 Node 下会报 `self is not defined`（见 `e5-ocr-e2e.mjs` 的规避方式），主进程怎么调、是否走 worker/动态 import 需要确认，不能写死猜法。
2. **画布联动**：canvas 相关 IPC / `host.*` 接口本轮未读。需先查 `resources/mcp/canvas-server.mjs` 与 `host` 通道是否已在本次工作区存在（注意记忆里有一条「canvas-server.mjs 改动归属未复核」的历史遗留）。
3. `EcommerceLinkPlan.tsx` 行 521 之后未读（导出/重载收尾段），照抄测试工具函数前补读。

## 5. 未验证 / 未做

- 未新建 `creative-panel.ts`、`EcommerceCreative.tsx`、`phase195` 套件。
- 未改 `types.ts` / `preload/index.ts` / `main/index.ts` / `api.ts` / `Ecommerce.tsx`。
- 未跑任何门禁（本轮无代码改动，`pnpm typecheck` / `electron-vite build` / L1 全量均未重跑）。
- 未改 `ec-6-report.md`、`c46-gate-baseline.md`、`task.md`（仍需在新回合补齐 §三十七 / 第二百二十五阶段）。

## 6. 基线与回归对照口径（沿用 E6b 收尾值）

- L1 全量基线：**116 套 / 3718 PASS / 0 FAIL / 5 SKIP**，summary 位于 `C:\Temp\ecclaw-verify\runs\2026-12-23T00-45-38-279Z-8624\gui-summary.txt`。
- 差分：`node tools/regress-diff.cjs <基线summary> <本轮summary> --logs=<本轮目录>`，要求 `DIFF_RC=0`。
- 计数断言若有变，只改断言不回退产品（先例 phase76 / phase95 / phase77）。
- 自测参考：`node tools/run-gui-suites-selftest.cjs`（上轮 219/0）、`node tools/ecommerce-selftest.cjs`（上轮 1469/0/3）。
